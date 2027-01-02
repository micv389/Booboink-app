// Booboink Universal Edition · micv389 · v3.0.6 — Fork von SlimeCodex/Booboink (MIT)
// Entry: figures, 4-tab visual settings, 10 procedural backdrops, instant PNG screenshot,
// 8 visual quick-looks, skin micro-details (pores/freckles/moles/wet/oil), breathing/dance/hop/shake,
// 5-tier quality scaling, background-tab pause, and online 24h country race.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { attachAnatomy, pulseNipples, refreshAnatomy, syncFrontAnatomyAnchors, updateAnatomy } from "./anatomy.js";
import { BACKGROUNDS, getBackgroundConfig, initBackgroundCanvas, paintBackdrop, setBackground, setBackgroundAnimated, tickBackground } from "./backgrounds.js";
import { SEASON_EFFECTS, effectGroup, setSeasonEffect, shakeSeasonEffects, updateSeasonEffects } from "./effects.js";
import { advanceCloth, fitCloth } from "./cloth.js";
import { addBoink, addJiggle, onCountsChange, resetCounts, setCountersVisible } from "./totals.js";
import { FIGURES } from "./figures.js";
import { figureLabel, getLang, getLocale, notifyLangChange, onLangChange, optionLabel, t } from "./i18n.js";
import { countFrame, loadFailed, setFpsVisible, showLoading } from "./hud.js";
import { dragging, resetGrip, setInputModel, setSensitivity } from "./input.js";
import {
  COLORS, FINISHES, PATTERNS, SKIN_TONES, STYLE_PRESETS, THEMES,
  isSheerFinish, materialFor, syncDetailUniforms, tickLookTime,
} from "./look.js";
import { createMaleModel, updateMaleModel } from "./male.js";
import {
  advance, attach, clampFigureSize, onBoink, onFrontMorphApplied,
  onJiggle, onMaleMorphApplied, setFigureSize, setOutfitSupport, setPhysicsProfile,
} from "./physics.js";
import { closeAllPickers, initCustomPickers, refreshCustomPickers } from "./pickers.js";
import { configureOnlineRace, onOnlineStatusChange, refreshOnlineRaceNow } from "./race.js";
import { applyRearWaistSmooth } from "./rear_smooth.js";
import { captureScreenshot, captureSharePreviewBlob, showSnapToast } from "./screenshot.js";
import { detectSeasonEvent } from "./seasons.js";
import { DEFAULT_ONLINE_SERVER, HOSTED_WEB, settings, saveSettings as persistSettings } from "./settings.js";
import { arrive, setBreathingEnabled, setDanceEnabled, setShimmyEnabled, shimmy, triggerHop, triggerShake } from "./shimmy.js";
import {
  OFF, camera, easeZoom, frameModel, getActiveQualityTier, getZoom,
  quality, renderer, scene, setFadeStrength, setFrameScale, setQualityMode, setStageShift, setStudioLights, setZoom, setZoomMin,
} from "./stage.js";
import { dress, ornaments, swingBell } from "./christmas.js";
import { fall, shakeSnow, startSnow } from "./snow.js";
import { isSoundSupported, playBoink, ringBell, setDanceMusicEnabled, setSoundEnabled } from "./sound.js";
import { initUpdater } from "./updater.js";

const MAX_FRAME_S = 0.05, HAPTIC_MS = 12, LOADED_SHARE = 0.95;
const IS_REAR_SCREEN = new URLSearchParams(location.search).has("rearscreen") || Boolean(window.BooboinkAndroid?.isRearScreen?.());
let rearPaused = false;
if (IS_REAR_SCREEN) {
  document.body.classList.add("rear-screen-mode", "settings-open");
}
const BASE_ORDER = [FIGURES.front, FIGURES.rear];
const FIGURE_KEY = new Map(Object.entries(FIGURES).map(([k, v]) => [v, k]));
const turn = document.getElementById("turn");
const turnMale = document.getElementById("turn-male");
const models = new Map();
const snowGroup = new THREE.Group();
let modes = null, active = null, figure = null, lastFemaleFigure = FIGURES.front, snowInitializedFor = null;

function activeKey() {
  return FIGURE_KEY.get(figure) ?? "front";
}

function activeTheme() {
  return THEMES[settings.theme] ?? THEMES.standard;
}

function isStudio() {
  return !modes || modes.isStudioMode();
}

function isSheer() {
  return isSheerFinish(settings.finish, settings.theme);
}

function applyLightingForScene() {
  const themeCfg = activeTheme();
  const bgCfg = getBackgroundConfig(settings.background);
  const keyHex = bgCfg.key ?? themeCfg.key;
  const rimHex = bgCfg.rim ?? themeCfg.rim;
  setStudioLights(keyHex, rimHex);
  setFadeStrength(bgCfg.fade ?? 1.0);
}

function materialOpts(figKey) {
  return {
    skinTone: settings.skinTone,
    theme: settings.theme,
    color: settings.color,
    trimColor: settings.trimColor,
    pattern: settings.pattern,
    finish: settings.finish,
    fabricShine: settings.fabricShine,
    wetLook: settings.wetLook,
    oilGlow: settings.oilGlow,
    boobsCut: settings.boobsCut,
    bootyCut: settings.bootyCut,
    areolaSize: settings.areolaSize,
    nippleSize: settings.nippleSize,
    nippleLength: settings.nippleLength,
    nipplePrint: settings.nipplePrint,
    figureKey: figKey,
  };
}

function applyMeshVisibility(model, figKey) {
  if (!model) return;
  const studio = isStudio();
  const sheer = isSheer();
  const bodyMesh = model.getObjectByName("body");
  if (bodyMesh) {
    bodyMesh.castShadow = studio;
    bodyMesh.receiveShadow = studio;
  }
  if (figKey === "front") {
    const cut = settings.boobsCut;
    const showCups = cut !== "none";
    const showTies = cut === "bikini" || cut === "micro" || cut === "underboob" || cut === "cutout" || cut === "sidecut" || cut === "sling";
    const showBands = cut === "bikini" || cut === "micro" || cut === "bandeau" || cut === "cutout" || cut === "sidecut" || cut === "sling";
    const fullOpaqueCup = studio && cut === "bikini" && !sheer;
    for (const name of ["cup_left", "cup_right"]) {
      const m = model.getObjectByName(name);
      if (m) {
        m.visible = showCups;
        m.castShadow = fullOpaqueCup;
        m.receiveShadow = studio && showCups && !sheer;
      }
    }
    const ties = model.getObjectByName("ties");
    if (ties) {
      ties.visible = showTies;
      ties.castShadow = studio && showTies && !sheer;
      ties.receiveShadow = studio && showTies;
    }
    const bands = model.getObjectByName("bands");
    if (bands) {
      bands.visible = showBands;
      bands.castShadow = studio && showBands && !sheer;
      bands.receiveShadow = studio && showBands;
    }
  } else if (figKey === "rear") {
    const cut = settings.bootyCut;
    const showCloth = cut !== "none";
    const fullOpaqueBottom = studio && cut === "bikini" && !sheer;
    const bottoms = model.getObjectByName("bottoms");
    if (bottoms) {
      bottoms.visible = showCloth;
      bottoms.castShadow = fullOpaqueBottom;
      bottoms.receiveShadow = studio && showCloth && !sheer;
    }
    const bands = model.getObjectByName("bands");
    if (bands) {
      bands.visible = showCloth;
      bands.castShadow = studio && showCloth && !sheer;
      bands.receiveShadow = studio && showCloth;
    }
    applyRearWaistSmooth(model, cut === "none");
  } else if (figKey === "male") {
    const shorts = model.getObjectByName("shorts");
    if (shorts) {
      shorts.visible = true;
      shorts.castShadow = studio && !sheer;
      shorts.receiveShadow = studio;
    }
    const bands = model.getObjectByName("bands");
    if (bands) {
      bands.visible = true;
      bands.castShadow = studio && !sheer;
      bands.receiveShadow = studio;
    }
  }
}

function syncSceneDecorations() {
  if (!active || !figure) return;
  const studio = isStudio();
  const figKey = activeKey();
  const themeCfg = activeTheme();
  const sheer = isSheer();

  applyMeshVisibility(active, figKey);
  setOutfitSupport("front", settings.boobsCut, sheer);
  setOutfitSupport("rear", settings.bootyCut, sheer);
  setOutfitSupport("male", settings.maleCut, sheer);

  const clearShade = sheer
    || (figKey === "front" && settings.boobsCut !== "bikini")
    || (figKey === "rear" && settings.bootyCut !== "bikini");
  modes?.setClearShade(clearShade);

  const allowChristmas = figKey !== "male" && themeCfg.festive && (
    (figKey === "front" && settings.boobsCut === "bikini") ||
    (figKey === "rear" && settings.bootyCut !== "none")
  );
  const allowEasterFur = figKey !== "male" && themeCfg.furOnly && (
    (figKey === "front" && settings.boobsCut === "bikini") ||
    (figKey === "rear" && settings.bootyCut === "bikini")
  );

  if (allowChristmas || allowEasterFur) {
    dress(active, figure, allowChristmas);
    if (!ornaments.parent) scene.add(ornaments);
    ornaments.visible = studio;
  } else {
    ornaments.clear();
    if (ornaments.parent) scene.remove(ornaments);
    ornaments.visible = false;
  }

  if (settings.snow && !OFF.has("snow")) {
    if (snowInitializedFor !== active || !snowGroup.children.length) {
      snowGroup.clear();
      startSnow(active, snowGroup, figure.snow);
      snowInitializedFor = active;
    }
    if (!snowGroup.parent) scene.add(snowGroup);
    snowGroup.visible = studio;
  } else {
    if (snowGroup.parent) scene.remove(snowGroup);
    snowGroup.visible = false;
  }

  if (!effectGroup.parent) scene.add(effectGroup);
  setSeasonEffect(settings.seasonFx, studio);

  refreshAnatomy(settings, studio);
}

let rearSyncTimer = 0;
let rearFrontZoom = 1.0;
let rearCameraInsetFrac = 0;

function applyRearCameraShift(immediate = false) {
  if (!IS_REAR_SCREEN) return;
  const f = Math.max(0, Math.min(0.42, Number(rearCameraInsetFrac) || 0));
  const w = Math.max(1, innerWidth);
  setStageShift(f > 0.005 ? -(w * f * 0.5) : 0, immediate);
}
function applyRearDynamicZoom(figKey) {
  if (!IS_REAR_SCREEN) return;
  const k = figKey || activeKey();
  let baseZoom = 1.0;
  if (k === "front") {
    const bSz = Math.max(0.35, Math.min(1.75, Number(settings.breastSize) || 1.0));
    baseZoom = Math.max(0.74, Math.min(0.88, 0.86 - Math.max(0, bSz - 0.90) * 0.14));
  } else if (k === "rear") {
    const pSz = Math.max(0.50, Math.min(1.65, Number(settings.bootySize) || 1.0));
    baseZoom = Math.max(0.88, Math.min(0.98, 0.96 - Math.max(0, pSz - 1.0) * 0.12));
  } else {
    baseZoom = 1.0;
  }
  const fz = Math.max(0.55, Math.min(3.0, Number(rearFrontZoom) || 1.0));
  const targetZoom = Math.max(0.45, Math.min(3.0, baseZoom * fz));
  setZoomMin(0.45);
  setZoom(targetZoom);
  easeZoom(1.0);
}

function pushStateToRearDisplay(immediate = false) {
  if (IS_REAR_SCREEN) return;
  const bridge = window.BooboinkAndroid;
  if (!bridge?.syncRearState || !bridge?.hasRearDisplay?.()) return;
  if (immediate) {
    if (rearSyncTimer) { clearTimeout(rearSyncTimer); rearSyncTimer = 0; }
    try { bridge.syncRearState(JSON.stringify({ ...settings, _frontZoom: getZoom() }), activeKey()); } catch {}
    return;
  }
  if (rearSyncTimer) return;
  rearSyncTimer = setTimeout(() => {
    rearSyncTimer = 0;
    try { bridge.syncRearState(JSON.stringify({ ...settings, _frontZoom: getZoom() }), activeKey()); } catch {}
  }, 60);
}

function saveSettings() {
  persistSettings();
  pushStateToRearDisplay(false);
}

function applyAllAppearance() {
  applyLightingForScene();
  syncDetailUniforms(settings);

  for (const [figObj, model] of models.entries()) {
    const fKey = FIGURE_KEY.get(figObj) ?? "front";
    const mOpts = materialOpts(fKey);
    if (modes) {
      modes.updateStudioMaterials(model, (mesh) => materialFor(mesh, mOpts));
    } else {
      model.traverse((ob) => {
        if (!ob.isMesh || ob.userData?.isAnatomy) return;
        const oldMat = ob.material;
        ob.material = materialFor(ob, mOpts);
        oldMat?.dispose?.();
      });
    }
  }
  syncSceneDecorations();
}

async function load(next) {
  if (models.has(next)) return models.get(next);
  const fKey = FIGURE_KEY.get(next) ?? "front";
  const mOpts = materialOpts(fKey);
  let model;
  if (next.procedural === "male") {
    model = createMaleModel(settings.maleCut, settings.bulgeSize);
  } else {
    const loaded = await new GLTFLoader().loadAsync(next.file, (progress) =>
      showLoading(progress.total ? LOADED_SHARE * progress.loaded / progress.total : 0));
    model = loaded.scene;
  }
  model.traverse((ob) => {
    if (!ob.isMesh || ob.userData?.isAnatomy) return;
    ob.material = materialFor(ob, mOpts);
    ob.castShadow = ob.receiveShadow = true;
    ob.frustumCulled = false;
  });
  models.set(next, model);
  return model;
}

function syncBottomFigureButtons() {
  const k = activeKey();
  const nextFemaleKey = k === "front" ? "rear" : "front";
  const nextFemale = FIGURES[nextFemaleKey];
  turn.querySelector("path").setAttribute("d", nextFemale.icon);
  turn.lastElementChild.textContent = figureLabel(nextFemaleKey);
  const showMale = Boolean(settings.secretUnlocked && settings.maleMode);
  if (turnMale) {
    turnMale.hidden = !showMale;
    turnMale.classList.toggle("is-active", k === "male");
    if (turnMale.lastElementChild) turnMale.lastElementChild.textContent = figureLabel("male");
  }
  document.body.classList.toggle("has-male-btn", showMale);
  document.title = `Booboink: ${figureLabel(k)}`;
}

async function show(next) {
  turn.disabled = true;
  if (turnMale) turnMale.disabled = true;
  try {
    const model = await load(next);
    if (active) {
      modes?.restoreStudio();
      scene.remove(active);
    }
    active = model;
    figure = next;
    const figKey = activeKey();
    if (figKey === "front" || figKey === "rear") lastFemaleFigure = next;
    snowInitializedFor = null;
    scene.add(active);
    frameModel(figure.frame, figKey === "front" ? (1 + Math.max(0, settings.breastSize - 1) * 0.24) : 1);
    resetGrip(figure.grip);
    setFigureSize("front", settings.breastSize, true);
    setFigureSize("rear", settings.bootySize, true);
    setFigureSize("male", settings.bulgeSize, true);
    setOutfitSupport("front", settings.boobsCut, isSheer());
    setOutfitSupport("rear", settings.bootyCut, isSheer());
    setOutfitSupport("male", settings.maleCut, isSheer());
    if (figKey === "male") {
      if (updateMaleModel(active, settings.maleCut, settings.bulgeSize)) {
        modes?.invalidateLookGeometryCache(active);
      }
    }
    attach(active, figure.rig, figKey);
    setInputModel(active);
    fitCloth(active, figure);
    modes?.enableLooks(active, figure);
    attachAnatomy(active, figKey, settings);
    syncSceneDecorations();
    document.title = `Booboink: ${figureLabel(figKey)}`;
    syncBottomFigureButtons();
    pushStateToRearDisplay(true);
    showLoading(1);
  } catch (error) {
    console.error(error);
    loadFailed();
  }
  turn.disabled = !active;
  if (turnMale) turnMale.disabled = !active;
}

turn.addEventListener("click", () => {
  const next = activeKey() === "front" ? FIGURES.rear : FIGURES.front;
  show(next).then(arrive);
});

turnMale?.addEventListener("click", () => {
  const next = activeKey() === "male" ? lastFemaleFigure : FIGURES.male;
  show(next).then(arrive);
});

let activeSeasonEvent = detectSeasonEvent(new Date());

function applyThemePreset(themeKey) {
  const cfg = THEMES[themeKey] ?? THEMES.standard;
  settings.theme = themeKey in THEMES ? themeKey : "standard";
  settings.snow = Boolean(cfg.defaultSnow);
  settings.bunnyTail = Boolean(cfg.bunnyTail);
  settings.devilTail = Boolean(cfg.devilTail);
  settings.wetLook = Boolean(cfg.defaultWetLook);
  settings.oilGlow = Boolean(cfg.defaultOilGlow);
  settings.trimColor = cfg.defaultTrimColor ?? "auto";
  settings.fabricShine = typeof cfg.defaultShine === "number" ? cfg.defaultShine : 0.45;
  settings.finish = "auto";
  if (cfg.defaultPattern) settings.pattern = cfg.defaultPattern;
  if (cfg.defaultColor) settings.color = cfg.defaultColor;
  if (cfg.defaultBg && cfg.defaultBg in BACKGROUNDS) {
    settings.background = cfg.defaultBg;
    setBackground(settings.background);
  }
  if (cfg.defaultFx && cfg.defaultFx in SEASON_EFFECTS) {
    settings.seasonFx = cfg.defaultFx;
  }
}

function applyAutoSeasonIfEnabled(forceSyncUI = false) {
  activeSeasonEvent = detectSeasonEvent(new Date());
  if (!settings.autoSeason) return false;
  const changed = settings.theme !== activeSeasonEvent.theme;
  applyThemePreset(activeSeasonEvent.theme);
  if (forceSyncUI && typeof syncSeasonBannerUI === "function") {
    syncSeasonBannerUI();
  }
  return changed;
}

applyAutoSeasonIfEnabled(false);

onFrontMorphApplied((model, sz, morphed = true) => {
  if (morphed) {
    syncFrontAnatomyAnchors(model);
    modes?.invalidateLookGeometryCache(model);
  }
  if (activeKey() === "front") {
    setFrameScale(1 + Math.max(0, (sz ?? settings.breastSize) - 1) * 0.24);
  }
});

onMaleMorphApplied((model, sz) => {
  if (updateMaleModel(model, settings.maleCut, sz)) {
    modes?.invalidateLookGeometryCache(model);
    if (active === model && settings.snow) {
      snowInitializedFor = null;
      syncSceneDecorations();
    }
  }
});

// Initialize background canvas, detail uniforms & persisted settings
initBackgroundCanvas();
setBackground(settings.background);
setBackgroundAnimated(settings.bgAnim);
syncDetailUniforms(settings);
setPhysicsProfile(settings.physicsProfile);
setFigureSize("front", settings.breastSize, true);
setFigureSize("rear", settings.bootySize, true);
setFigureSize("male", settings.bulgeSize, true);
setSensitivity(settings.sensitivity);
setShimmyEnabled(settings.shimmy);
setBreathingEnabled(settings.breathing);
setDanceEnabled(settings.danceMode);
setDanceMusicEnabled(settings.danceMode);
setCountersVisible(settings.showCounters);
setFpsVisible(settings.showFps);
applyLightingForScene();

// --- Settings Sheet & 4-Tab Controller ---
const gearBtn = document.getElementById("gear-btn");
const screenshotBtn = document.getElementById("btn-screenshot");
const sheet = document.getElementById("settings-sheet");
const backdrop = document.getElementById("settings-backdrop");
const closeBtn = document.getElementById("settings-close");
const sheetTabs = [...document.querySelectorAll(".sheet-tab")];
const tabPanes = [...document.querySelectorAll(".tab-pane")];

function activateTab(tabKey) {
  closeAllPickers();
  for (const btn of sheetTabs) {
    const on = btn.dataset.tab === tabKey;
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-selected", String(on));
  }
  for (const pane of tabPanes) {
    pane.hidden = pane.dataset.pane !== tabKey;
  }
  const bodyEl = sheet?.querySelector(".sheet-body");
  if (bodyEl) bodyEl.scrollTop = 0;
}

for (const btn of sheetTabs) {
  btn.addEventListener("click", () => activateTab(btn.dataset.tab));
}

const fullscreenBtn = document.getElementById("btn-fullscreen");
if (fullscreenBtn && !window.BooboinkAndroid) {
  const canFs = Boolean(
    document.fullscreenEnabled
    || document.webkitFullscreenEnabled
    || document.documentElement?.requestFullscreen
    || document.documentElement?.webkitRequestFullscreen
  );
  if (canFs) {
    fullscreenBtn.hidden = false;
    const syncFsUi = () => {
      const active = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      fullscreenBtn.classList.toggle("is-fs", active);
      fullscreenBtn.setAttribute("aria-pressed", String(active));
    };
    fullscreenBtn.addEventListener("click", () => {
      const active = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      if (active) {
        (document.exitFullscreen || document.webkitExitFullscreen)?.call(document)?.catch?.(() => {});
      } else {
        const el = document.documentElement;
        (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el)?.catch?.(() => {});
      }
    });
    document.addEventListener("fullscreenchange", syncFsUi);
    document.addEventListener("webkitfullscreenchange", syncFsUi);
    syncFsUi();
  }
}

let openSnapSharePopup = null;
screenshotBtn?.addEventListener("click", async () => {
  const res = await captureScreenshot({
    renderer,
    scene,
    camera,
    backgroundKey: settings.background,
    figureKey: activeKey(),
    watermark: Boolean(settings.watermark),
    themeLabel: optionLabel("theme", settings.theme),
    bgLabel: optionLabel("background", settings.background),
    silentToast: true,
  });
  if (res?.ok) {
    if (res.blob && typeof openSnapSharePopup === "function") {
      openSnapSharePopup(res.blob, res.filename);
    } else {
      showSnapToast(t("snapSaved", res.filename || "booboink.png"), true);
    }
  }
});

const renderStyleButtons = [...document.querySelectorAll("[data-render-style]")];
const presetGrid = document.getElementById("preset-grid");
const bgGrid = document.getElementById("bg-grid");
const skinRow = document.getElementById("skin-row");
const selTheme = document.getElementById("sel-theme");
const selBoobsCut = document.getElementById("sel-boobs-cut");
const selBootyCut = document.getElementById("sel-booty-cut");
const selMaleCut = document.getElementById("sel-male-cut");
const fieldMaleCut = document.getElementById("field-male-cut");
const selPattern = document.getElementById("sel-pattern");
const selFinish = document.getElementById("sel-finish");
const colorRow = document.getElementById("color-row");
const trimColorRow = document.getElementById("trim-color-row");
const fabricShineSlider = document.getElementById("fabric-shine-slider");
const fabricShineVal = document.getElementById("fabric-shine-val");
const skinPoresSlider = document.getElementById("skin-pores-slider");
const skinPoresVal = document.getElementById("skin-pores-val");
const skinFrecklesSlider = document.getElementById("skin-freckles-slider");
const skinFrecklesVal = document.getElementById("skin-freckles-val");
const skinMolesSlider = document.getElementById("skin-moles-slider");
const skinMolesVal = document.getElementById("skin-moles-val");
const optWetLook = document.getElementById("opt-wetlook");
const optOilGlow = document.getElementById("opt-oilglow");
const optBreathing = document.getElementById("opt-breathing");
const optDance = document.getElementById("opt-dance");
const btnHop = document.getElementById("btn-hop");
const btnShake = document.getElementById("btn-shake");
const qualityButtons = [...document.querySelectorAll("[data-quality]")];
const qualityDesc = document.getElementById("quality-desc");
const physButtons = [...document.querySelectorAll("[data-phys]")];
const areolaButtons = [...document.querySelectorAll("[data-areola]")];
const nipSizeButtons = [...document.querySelectorAll("[data-nip-size]")];
const nipLenButtons = [...document.querySelectorAll("[data-nip-len]")];
const toggleNipplePrint = document.getElementById("opt-nipple-print");
const anatomySummary = document.getElementById("anatomy-summary");
const selLook = document.getElementById("sel-look");
const zoomSlider = document.getElementById("zoom-slider");
const zoomLabel = document.getElementById("zoom-value");
const zoomOutBtn = document.getElementById("zoom-out");
const zoomResetBtn = document.getElementById("zoom-reset");
const zoomInBtn = document.getElementById("zoom-in");
const selSeasonFx = document.getElementById("sel-season-fx");
const toggleBgAnim = document.getElementById("opt-bganim");
const toggleBunnyTail = document.getElementById("opt-bunnytail");
const toggleDevilTail = document.getElementById("opt-deviltail");
const toggleSnow = document.getElementById("opt-snow");
const toggleSound = document.getElementById("opt-sound");
const soundRow = document.getElementById("row-sound");
const toggleVibrate = document.getElementById("opt-vibrate");
const toggleShimmy = document.getElementById("opt-shimmy");
const sensButtons = [...document.querySelectorAll("[data-sens]")];
const toggleCounters = document.getElementById("opt-counters");
const toggleFps = document.getElementById("opt-fps");
const toggleWatermark = document.getElementById("opt-watermark");
const toggleXxxMode = document.getElementById("opt-xxx-mode");
const xxxModalBackdrop = document.getElementById("xxx-modal-backdrop");
const xxxModal = document.getElementById("xxx-modal");
const xxxBtnCancel = document.getElementById("xxx-btn-cancel");
const xxxBtnConfirm = document.getElementById("xxx-btn-confirm");
const rowMaleMode = document.getElementById("row-male-mode");
const optMaleMode = document.getElementById("opt-male-mode");
const countsSummary = document.getElementById("counts-summary");
const resetCountersBtn = document.getElementById("btn-reset-counts");
const resetConfirmBox = document.getElementById("reset-confirm-box");
const resetCancelBtn = document.getElementById("btn-reset-cancel");
const resetConfirmBtn = document.getElementById("btn-reset-confirm");

function hideResetConfirm() {
  if (resetConfirmBox) resetConfirmBox.hidden = true;
  if (resetCountersBtn) resetCountersBtn.hidden = false;
}

const DESKTOP_SIDEBAR_MQ = matchMedia("(min-width: 1024px) and (min-aspect-ratio: 11/10)");

function syncDesktopStageShift(immediate = false) {
  if (IS_REAR_SCREEN) {
    applyRearCameraShift(immediate);
    return;
  }
  const isOpen = sheet.classList.contains("open");
  if (!isOpen || !DESKTOP_SIDEBAR_MQ.matches) {
    setStageShift(0, immediate);
    return;
  }
  const rect = sheet.getBoundingClientRect();
  const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const panelW = rect.width > 120 ? rect.width : Math.min(28.5 * rootPx, Math.max(23.5 * rootPx, innerWidth * 0.26));
  const occupied = panelW + rootPx * 2.2;
  setStageShift(occupied * 0.5, immediate);
}

function setSheetOpen(open) {
  document.body.classList.toggle("settings-open", open);
  sheet.classList.toggle("open", open);
  backdrop.classList.toggle("open", open);
  gearBtn.classList.toggle("open", open);
  gearBtn.setAttribute("aria-expanded", String(open));
  sheet.setAttribute("aria-hidden", String(!open));
  if (!open) {
    closeAllPickers();
    hideResetConfirm();
  }
  syncDesktopStageShift(false);
}

addEventListener("resize", () => syncDesktopStageShift(true));

// Desktop keyboard shortcuts: Esc closes Settings, S toggles Settings, Space triggers Hop
addEventListener("keydown", (e) => {
  const tag = e.target?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target?.isContentEditable) return;
  if (e.ctrlKey && e.altKey && e.shiftKey && (e.key === "b" || e.key === "B")) {
    e.preventDefault();
    window.__bbkVerify?.(true);
    return;
  }
  if (e.key === "Escape" && xxxModal?.classList.contains("open")) {
    setXxxModalOpen(false);
  } else if (e.key === "Escape" && sheet.classList.contains("open")) {
    setSheetOpen(false);
  } else if ((e.key === "s" || e.key === "S") && !e.ctrlKey && !e.metaKey && !e.altKey) {
    setSheetOpen(!sheet.classList.contains("open"));
  } else if (e.code === "Space" && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault();
    triggerHop();
  }
});

window.__handleBack = () => {
  if (rearSetupModal?.classList.contains("open")) {
    setRearSetupModalOpen(false);
  } else if (rearSetupModal?.classList.contains("open")) {
    setRearSetupModalOpen(false);
    return true;
  }
  if (xxxModal?.classList.contains("open")) {
    setXxxModalOpen(false);
    return true;
  }
  if (sheet.classList.contains("open")) {
    setSheetOpen(false);
    return true;
  }
  return false;
};

gearBtn.addEventListener("click", () => setSheetOpen(!sheet.classList.contains("open")));
closeBtn.addEventListener("click", () => setSheetOpen(false));
backdrop.addEventListener("click", () => setSheetOpen(false));

// 0. Live Settings Window Transparency Strip
const opacitySlider = document.getElementById("panel-opacity-slider");
const opacityValue = document.getElementById("panel-opacity-value");

function applyPanelOpacity(val) {
  const op = THREE.MathUtils.clamp(Number(val), 0, 1);
  const bgAlpha = 0.02 + op * 0.92;
  const blurPx = op < 0.12 ? 0 : Math.round((op - 0.08) * 15);
  const ctrlAlpha = 0.08 + op * 0.22;
  const segAlpha = 0.12 + op * 0.28;
  const backdropAlpha = Math.max(0, (op - 0.45) * 0.48);
  const root = document.documentElement.style;
  root.setProperty("--panel-bg", `rgba(22, 10, 18, ${bgAlpha.toFixed(3)})`);
  root.setProperty("--panel-blur", `${blurPx}px`);
  root.setProperty("--panel-ctrl-bg", `rgba(24, 11, 19, ${ctrlAlpha.toFixed(3)})`);
  root.setProperty("--panel-seg-bg", `rgba(20, 9, 16, ${segAlpha.toFixed(3)})`);
  root.setProperty("--backdrop-bg", `rgba(10, 4, 8, ${backdropAlpha.toFixed(3)})`);
  if (opacitySlider) opacitySlider.value = String(Math.round(op * 100));
  if (opacityValue) {
    const pct = Math.round(op * 100);
    opacityValue.textContent = pct === 0 ? "0%" : `${pct}%`;
  }
}

if (opacitySlider) {
  opacitySlider.addEventListener("input", () => {
    settings.panelOpacity = Number(opacitySlider.value) / 100;
    applyPanelOpacity(settings.panelOpacity);
  });
  opacitySlider.addEventListener("change", () => {
    settings.panelOpacity = Number(opacitySlider.value) / 100;
    saveSettings();
  });
}
applyPanelOpacity(settings.panelOpacity);

// 0b. 8 Visual Quick-Look Style Preset Cards (Outfit Tab — synced with matching scene & clean effect reset)
const presetCards = [];
if (presetGrid) {
  for (const preset of STYLE_PRESETS) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "preset-card";
    card.dataset.preset = preset.id;
    const thumb = document.createElement("span");
    thumb.className = "preset-thumb";
    thumb.style.setProperty("--preset-bg", preset.preview);
    thumb.style.setProperty("--preset-border", preset.border);
    const lbl = document.createElement("span");
    lbl.className = "preset-card-lbl";
    lbl.textContent = optionLabel("preset", preset.id, preset.label);
    card.append(thumb, lbl);
    card.addEventListener("click", () => {
      settings.autoSeason = false;
      if (preset.theme && preset.theme in THEMES) settings.theme = preset.theme;
      settings.color = preset.color;
      settings.trimColor = preset.trimColor ?? "auto";
      settings.pattern = preset.pattern;
      settings.finish = preset.finish;
      settings.fabricShine = preset.fabricShine ?? 0.45;
      settings.wetLook = Boolean(preset.wetLook);
      settings.oilGlow = Boolean(preset.oilGlow);
      settings.snow = false;
      settings.bunnyTail = Boolean(preset.bunnyTail);
      settings.devilTail = Boolean(preset.devilTail);
      if (preset.background && preset.background in BACKGROUNDS) {
        settings.background = preset.background;
        setBackground(settings.background);
      }
      if (preset.seasonFx && preset.seasonFx in SEASON_EFFECTS) {
        settings.seasonFx = preset.seasonFx;
      }
      if (toggleSnow) toggleSnow.checked = false;
      if (toggleBunnyTail) toggleBunnyTail.checked = settings.bunnyTail;
      if (toggleDevilTail) toggleDevilTail.checked = settings.devilTail;
      saveSettings();
      syncSeasonBannerUI();
      syncAllDropdowns();
      syncColorSwatches();
      syncTrimSwatches();
      syncBackgroundCards();
      syncDetailSliders();
      syncPresetCards();
      applyAllAppearance();
    });
    presetGrid.appendChild(card);
    presetCards.push(card);
  }
}
function syncPresetCards() {
  const effFinish = settings.finish === "auto" ? (THEMES[settings.theme]?.cloth ?? "fabric") : settings.finish;
  for (const c of presetCards) {
    const p = STYLE_PRESETS.find((x) => x.id === c.dataset.preset);
    const match = Boolean(
      p
      && settings.color === p.color
      && settings.pattern === p.pattern
      && effFinish === p.finish
      && settings.trimColor === (p.trimColor ?? "auto")
      && Boolean(settings.wetLook) === Boolean(p.wetLook)
      && Boolean(settings.oilGlow) === Boolean(p.oilGlow)
    );
    c.classList.toggle("active", match);
    const lbl = c.querySelector(".preset-card-lbl");
    if (lbl && p) lbl.textContent = optionLabel("preset", p.id, p.label);
  }
}

function syncRenderStyleUI() {
  const isAnime = Boolean(settings.animeLook);
  document.body.classList.toggle("anime-look", isAnime);
  for (const b of renderStyleButtons) {
    b.classList.toggle("active", (b.dataset.renderStyle === "anime") === isAnime);
  }
}
for (const b of renderStyleButtons) {
  b.addEventListener("click", () => {
    settings.animeLook = b.dataset.renderStyle === "anime";
    saveSettings();
    syncRenderStyleUI();
    syncDetailUniforms(settings);
  });
}
syncRenderStyleUI();

// 0c. 10 Visual Procedural Background Thumbnail Cards (Scene Tab)
const bgCards = [];
if (bgGrid) {
  for (const [key, cfg] of Object.entries(BACKGROUNDS)) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "bg-card";
    card.dataset.bg = key;
    const c = document.createElement("canvas");
    c.width = 160;
    c.height = 90;
    paintBackdrop(c, key);
    const lbl = document.createElement("span");
    lbl.className = "bg-card-lbl";
    lbl.textContent = optionLabel("background", key, cfg.label);
    card.append(c, lbl);
    card.addEventListener("click", () => {
      settings.background = key;
      saveSettings();
      setBackground(key);
      applyLightingForScene();
      syncBackgroundCards();
    });
    bgGrid.appendChild(card);
    bgCards.push(card);
  }
}
function syncBackgroundCards() {
  for (const card of bgCards) {
    const key = card.dataset.bg;
    card.classList.toggle("active", key === settings.background);
    const lbl = card.querySelector(".bg-card-lbl");
    if (lbl) lbl.textContent = optionLabel("background", key, BACKGROUNDS[key]?.label ?? key);
  }
}

// 1. Skin Tone Swatches
const skinButtons = [];
for (const [key, cfg] of Object.entries(SKIN_TONES)) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "swatch skin-swatch";
  b.dataset.skin = key;
  b.title = cfg.label;
  b.setAttribute("aria-label", cfg.label);
  b.style.setProperty("--swatch", cfg.swatch);
  b.addEventListener("click", () => {
    settings.skinTone = key;
    saveSettings();
    syncSkinSwatches();
    applyAllAppearance();
  });
  skinRow.appendChild(b);
  skinButtons.push(b);
}
function syncSkinSwatches() {
  for (const b of skinButtons) b.classList.toggle("active", b.dataset.skin === settings.skinTone);
}

// 1b. Automatic Calendar Season & Holiday Outfit Switch
const toggleAutoSeason = document.getElementById("opt-auto-season");
const autoSeasonBadge = document.getElementById("auto-season-badge");
const seasonRibbon = document.getElementById("season-ribbon");
const seasonRibbonText = document.getElementById("season-ribbon-text");

const SEASON_RIBBON_BG = {
  christmas: "linear-gradient(135deg, rgba(196, 30, 58, 0.92), rgba(148, 18, 42, 0.92))",
  newyear: "linear-gradient(135deg, rgba(186, 134, 24, 0.92), rgba(138, 88, 14, 0.92))",
  valentine: "linear-gradient(135deg, rgba(214, 46, 110, 0.92), rgba(158, 24, 78, 0.92))",
  easter: "linear-gradient(135deg, rgba(156, 86, 198, 0.90), rgba(114, 56, 158, 0.90))",
  halloween: "linear-gradient(135deg, rgba(214, 92, 22, 0.92), rgba(158, 56, 12, 0.92))",
  stpatrick: "linear-gradient(135deg, rgba(22, 148, 84, 0.92), rgba(14, 106, 60, 0.92))",
  sakura: "linear-gradient(135deg, rgba(216, 106, 148, 0.90), rgba(176, 72, 112, 0.90))",
  winter: "linear-gradient(135deg, rgba(46, 128, 196, 0.90), rgba(28, 88, 148, 0.90))",
  spring: "linear-gradient(135deg, rgba(64, 156, 98, 0.90), rgba(42, 118, 72, 0.90))",
  summer: "linear-gradient(135deg, rgba(224, 96, 68, 0.92), rgba(176, 64, 44, 0.92))",
  autumn: "linear-gradient(135deg, rgba(188, 92, 34, 0.90), rgba(142, 62, 22, 0.90))",
  oktoberfest: "linear-gradient(135deg, rgba(34, 116, 192, 0.92), rgba(22, 82, 148, 0.92))",
  pride: "linear-gradient(135deg, rgba(196, 56, 132, 0.92), rgba(92, 72, 196, 0.92))",
};

function syncSeasonBannerUI() {
  if (toggleAutoSeason) toggleAutoSeason.checked = Boolean(settings.autoSeason);
  const ev = activeSeasonEvent;
  const evLabel = optionLabel("theme", ev.theme, ev.label);
  const evRange = ev.rangeKey ? t(ev.rangeKey) : ev.range;
  if (autoSeasonBadge) {
    autoSeasonBadge.textContent = settings.autoSeason
      ? t("seasonActive", evLabel, evRange)
      : t("seasonManual", evLabel);
  }
  if (seasonRibbon && seasonRibbonText) {
    const autoOn = Boolean(settings.autoSeason);
    seasonRibbon.hidden = false;
    seasonRibbon.classList.toggle("is-manual", !autoOn);
    seasonRibbon.setAttribute("aria-pressed", String(autoOn));
    if (autoOn) {
      seasonRibbonText.textContent = t("seasonPillAuto", evLabel);
      const bg = SEASON_RIBBON_BG[ev.theme] || "linear-gradient(135deg, rgba(196, 35, 70, 0.90), rgba(148, 24, 54, 0.90))";
      seasonRibbon.style.setProperty("--ribbon-bg", bg);
    } else {
      seasonRibbonText.textContent = t("seasonPillOff");
      seasonRibbon.style.removeProperty("--ribbon-bg");
    }
  }
}

function syncAllDropdowns() {
  if (selTheme) selTheme.value = settings.theme;
  if (selBoobsCut) selBoobsCut.value = settings.boobsCut;
  if (selBootyCut) selBootyCut.value = settings.bootyCut;
  if (selMaleCut) selMaleCut.value = settings.maleCut;
  if (selPattern) selPattern.value = settings.pattern;
  if (selFinish) selFinish.value = settings.finish;
  if (selSeasonFx) selSeasonFx.value = settings.seasonFx;
  refreshCustomPickers();
}

function setAutoSeasonEnabled(nextOn) {
  settings.autoSeason = Boolean(nextOn);
  if (settings.autoSeason) {
    applyAutoSeasonIfEnabled(false);
    if (toggleSnow) toggleSnow.checked = settings.snow;
    if (toggleBunnyTail) toggleBunnyTail.checked = settings.bunnyTail;
    if (toggleDevilTail) toggleDevilTail.checked = settings.devilTail;
    syncBackgroundCards();
    syncAllDropdowns();
    syncColorSwatches();
    syncTrimSwatches();
    syncDetailSliders();
    syncPresetCards();
    applyAllAppearance();
  }
  saveSettings();
  syncSeasonBannerUI();
}

toggleAutoSeason?.addEventListener("change", () => setAutoSeasonEnabled(toggleAutoSeason.checked));
seasonRibbon?.addEventListener("click", () => setAutoSeasonEnabled(!settings.autoSeason));

function checkSeasonTick() {
  const prev = activeSeasonEvent?.id;
  activeSeasonEvent = detectSeasonEvent(new Date());
  if (settings.autoSeason && activeSeasonEvent.id !== prev) {
    applyThemePreset(activeSeasonEvent.theme);
    if (toggleSnow) toggleSnow.checked = settings.snow;
    if (toggleBunnyTail) toggleBunnyTail.checked = settings.bunnyTail;
    if (toggleDevilTail) toggleDevilTail.checked = settings.devilTail;
    syncBackgroundCards();
    syncAllDropdowns();
    syncColorSwatches();
    syncTrimSwatches();
    syncDetailSliders();
    syncPresetCards();
    applyAllAppearance();
  }
  syncSeasonBannerUI();
}
addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") checkSeasonTick();
});
setInterval(checkSeasonTick, 60 * 60 * 1000);

// 2. Dropdowns (Theme, Cuts, Pattern, Finish)
if (selTheme) {
  for (const [key, cfg] of Object.entries(THEMES)) {
    const opt = document.createElement("option");
    opt.value = key;
    opt.textContent = cfg.label;
    selTheme.appendChild(opt);
  }
  selTheme.addEventListener("change", () => {
    settings.autoSeason = false;
    applyThemePreset(selTheme.value);
    if (toggleSnow) toggleSnow.checked = settings.snow;
    if (toggleBunnyTail) toggleBunnyTail.checked = settings.bunnyTail;
    if (toggleDevilTail) toggleDevilTail.checked = settings.devilTail;
    syncBackgroundCards();
    saveSettings();
    syncSeasonBannerUI();
    syncAllDropdowns();
    syncColorSwatches();
    syncTrimSwatches();
    syncDetailSliders();
    syncPresetCards();
    applyAllAppearance();
  });
}

selBoobsCut?.addEventListener("change", () => {
  const v = selBoobsCut.value;
  if (!settings.xxxMode && (v === "none" || v === "cutout")) {
    selBoobsCut.value = settings.boobsCut;
    refreshCustomPickers();
    return;
  }
  settings.boobsCut = v;
  saveSettings();
  applyAllAppearance();
});

selBootyCut?.addEventListener("change", () => {
  const v = selBootyCut.value;
  if (!settings.xxxMode && v === "none") {
    selBootyCut.value = settings.bootyCut;
    refreshCustomPickers();
    return;
  }
  settings.bootyCut = v;
  saveSettings();
  applyAllAppearance();
});

selMaleCut?.addEventListener("change", () => {
  settings.maleCut = selMaleCut.value;
  saveSettings();
  const mModel = models.get(FIGURES.male);
  if (mModel && updateMaleModel(mModel, settings.maleCut, settings.bulgeSize)) {
    modes?.invalidateLookGeometryCache(mModel);
    if (active === mModel && settings.snow) {
      snowInitializedFor = null;
    }
  }
  applyAllAppearance();
});

if (selPattern) {
  for (const [key, label] of Object.entries(PATTERNS)) {
    const opt = document.createElement("option");
    opt.value = key;
    opt.textContent = label;
    selPattern.appendChild(opt);
  }
  selPattern.addEventListener("change", () => {
    settings.pattern = selPattern.value;
    saveSettings();
    syncPresetCards();
    applyAllAppearance();
  });
}

if (selFinish) {
  for (const [key, label] of Object.entries(FINISHES)) {
    const opt = document.createElement("option");
    opt.value = key;
    opt.textContent = label;
    selFinish.appendChild(opt);
  }
  selFinish.addEventListener("change", () => {
    settings.finish = selFinish.value;
    saveSettings();
    syncPresetCards();
    applyAllAppearance();
  });
}

// 3. Fabric Color & Contrast Trim Color Swatches
const swatchButtons = [];
for (const [key, cfg] of Object.entries(COLORS)) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "swatch";
  b.dataset.color = key;
  b.title = cfg.label;
  b.setAttribute("aria-label", cfg.label);
  b.style.setProperty("--swatch", cfg.swatch);
  b.addEventListener("click", () => {
    settings.color = key;
    saveSettings();
    syncColorSwatches();
    syncPresetCards();
    applyAllAppearance();
  });
  colorRow.appendChild(b);
  swatchButtons.push(b);
}
function syncColorSwatches() {
  for (const b of swatchButtons) b.classList.toggle("active", b.dataset.color === settings.color);
}

const trimButtons = [];
if (trimColorRow) {
  const autoBtn = document.createElement("button");
  autoBtn.type = "button";
  autoBtn.className = "swatch trim-auto";
  autoBtn.dataset.trim = "auto";
  autoBtn.textContent = t("trimAuto");
  autoBtn.addEventListener("click", () => {
    settings.trimColor = "auto";
    saveSettings();
    syncTrimSwatches();
    syncPresetCards();
    syncDetailUniforms(settings);
  });
  trimColorRow.appendChild(autoBtn);
  trimButtons.push(autoBtn);

  for (const [key, cfg] of Object.entries(COLORS)) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "swatch";
    b.dataset.trim = key;
    b.title = cfg.label;
    b.setAttribute("aria-label", cfg.label);
    b.style.setProperty("--swatch", cfg.swatch);
    b.addEventListener("click", () => {
      settings.trimColor = key;
      saveSettings();
      syncTrimSwatches();
      syncPresetCards();
      syncDetailUniforms(settings);
    });
    trimColorRow.appendChild(b);
    trimButtons.push(b);
  }
}
function syncTrimSwatches() {
  for (const b of trimButtons) {
    b.classList.toggle("active", b.dataset.trim === (settings.trimColor || "auto"));
    if (b.dataset.trim === "auto") b.textContent = t("trimAuto");
  }
}

// 3b. Live Detail Sliders (Fabric Shine, Pores, Freckles, Moles) + Wet/Oil toggles
function syncDetailSliders() {
  if (fabricShineSlider) fabricShineSlider.value = String(Math.round(settings.fabricShine * 100));
  if (fabricShineVal) fabricShineVal.textContent = `${Math.round(settings.fabricShine * 100)}%`;
  if (skinPoresSlider) skinPoresSlider.value = String(Math.round(settings.skinPores * 100));
  if (skinPoresVal) skinPoresVal.textContent = `${Math.round(settings.skinPores * 100)}%`;
  if (skinFrecklesSlider) skinFrecklesSlider.value = String(Math.round(settings.skinFreckles * 100));
  if (skinFrecklesVal) skinFrecklesVal.textContent = `${Math.round(settings.skinFreckles * 100)}%`;
  if (skinMolesSlider) skinMolesSlider.value = String(Math.round(settings.skinMoles * 100));
  if (skinMolesVal) skinMolesVal.textContent = `${Math.round(settings.skinMoles * 100)}%`;
  if (optWetLook) optWetLook.checked = Boolean(settings.wetLook);
  if (optOilGlow) optOilGlow.checked = Boolean(settings.oilGlow);
}

function bindLiveDetailSlider(slider, key) {
  if (!slider) return;
  slider.addEventListener("input", () => {
    settings[key] = Number(slider.value) / 100;
    syncDetailSliders();
    syncDetailUniforms(settings);
  });
  slider.addEventListener("change", () => {
    settings[key] = Number(slider.value) / 100;
    saveSettings();
    syncDetailUniforms(settings);
  });
}
bindLiveDetailSlider(fabricShineSlider, "fabricShine");
bindLiveDetailSlider(skinPoresSlider, "skinPores");
bindLiveDetailSlider(skinFrecklesSlider, "skinFreckles");
bindLiveDetailSlider(skinMolesSlider, "skinMoles");

optWetLook?.addEventListener("change", () => {
  settings.wetLook = optWetLook.checked;
  saveSettings();
  syncDetailUniforms(settings);
  applyAllAppearance();
});
optOilGlow?.addEventListener("change", () => {
  settings.oilGlow = optOilGlow.checked;
  saveSettings();
  syncDetailUniforms(settings);
  applyAllAppearance();
});

// 4. Physics Profile + Breathing / Dance / Hop / Shake
function syncPhysButtons() {
  for (const b of physButtons) b.classList.toggle("active", b.dataset.phys === settings.physicsProfile);
}
for (const b of physButtons) {
  b.addEventListener("click", () => {
    settings.physicsProfile = b.dataset.phys;
    saveSettings();
    setPhysicsProfile(settings.physicsProfile);
    syncPhysButtons();
  });
}

if (optBreathing) {
  optBreathing.checked = Boolean(settings.breathing);
  optBreathing.addEventListener("change", () => {
    settings.breathing = optBreathing.checked;
    saveSettings();
    setBreathingEnabled(settings.breathing);
  });
}
const btnDanceQuick = document.getElementById("btn-dance-quick");
function syncDanceUI() {
  const on = Boolean(settings.danceMode);
  if (optDance) optDance.checked = on;
  if (btnDanceQuick) {
    btnDanceQuick.classList.toggle("is-active", on);
    btnDanceQuick.setAttribute("aria-pressed", String(on));
  }
}
syncDanceUI();
optDance?.addEventListener("change", () => {
  settings.danceMode = optDance.checked;
  saveSettings();
  setDanceEnabled(settings.danceMode);
  setDanceMusicEnabled(settings.danceMode);
  syncDanceUI();
});
btnDanceQuick?.addEventListener("click", () => {
  settings.danceMode = !settings.danceMode;
  saveSettings();
  setDanceEnabled(settings.danceMode);
  setDanceMusicEnabled(settings.danceMode);
  syncDanceUI();
});
btnHop?.addEventListener("click", () => triggerHop());
btnShake?.addEventListener("click", () => triggerShake());

// 4b. 5-Tier Graphics Quality Selector (System Tab)
function syncQualityUI() {
  for (const b of qualityButtons) {
    b.classList.toggle("active", b.dataset.quality === settings.qualityMode);
  }
  if (qualityDesc) {
    const mode = settings.qualityMode || "auto";
    if (mode === "auto") {
      const tier = getActiveQualityTier();
      qualityDesc.textContent = t("qualDesc_auto", t(`qual_${tier.key}`));
    } else {
      qualityDesc.textContent = t(`qualDesc_${mode}`);
    }
  }
}
for (const b of qualityButtons) {
  b.addEventListener("click", () => {
    settings.qualityMode = b.dataset.quality;
    saveSettings();
    setQualityMode(settings.qualityMode);
    syncQualityUI();
    syncSceneDecorations();
  });
}

// 5. Dynamic Breast, Booty & Bulge Size Sliders
const breastSizeSlider = document.getElementById("breast-size-slider");
const breastSizeValue = document.getElementById("breast-size-value");
const breastSizeDec = document.getElementById("breast-size-dec");
const breastSizeInc = document.getElementById("breast-size-inc");
const breastSizeReset = document.getElementById("breast-size-reset");
const breastSizePresets = [...document.querySelectorAll("[data-breast-size]")];

const bootySizeSlider = document.getElementById("booty-size-slider");
const bootySizeValue = document.getElementById("booty-size-value");
const bootySizeDec = document.getElementById("booty-size-dec");
const bootySizeInc = document.getElementById("booty-size-inc");
const bootySizeReset = document.getElementById("booty-size-reset");
const bootySizePresets = [...document.querySelectorAll("[data-booty-size]")];

const bulgeSizeWrap = document.getElementById("bulge-size-wrap");
const bulgeSizeSlider = document.getElementById("bulge-size-slider");
const bulgeSizeValue = document.getElementById("bulge-size-value");
const bulgeSizeDec = document.getElementById("bulge-size-dec");
const bulgeSizeInc = document.getElementById("bulge-size-inc");
const bulgeSizeReset = document.getElementById("bulge-size-reset");
const bulgeSizePresets = [...document.querySelectorAll("[data-bulge-size]")];

function syncSizeUI() {
  const bPct = Math.round(settings.breastSize * 100);
  if (breastSizeSlider) breastSizeSlider.value = String(bPct);
  if (breastSizeValue) breastSizeValue.textContent = `${bPct}%`;
  const rPct = Math.round(settings.bootySize * 100);
  if (bootySizeSlider) bootySizeSlider.value = String(rPct);
  if (bootySizeValue) bootySizeValue.textContent = `${rPct}%`;
  const mPct = Math.round(settings.bulgeSize * 100);
  if (bulgeSizeSlider) bulgeSizeSlider.value = String(mPct);
  if (bulgeSizeValue) bulgeSizeValue.textContent = `${mPct}%`;
}

function applyBreastSize(val, persist = false) {
  settings.breastSize = clampFigureSize("front", val);
  setFigureSize("front", settings.breastSize, persist);
  syncDetailUniforms(settings);
  syncSizeUI();
  if (persist) {
    saveSettings();
    if (activeKey() === "front") syncSceneDecorations();
  }
}

function applyBootySize(val, persist = false) {
  settings.bootySize = clampFigureSize("rear", val);
  setFigureSize("rear", settings.bootySize, false);
  syncSizeUI();
  if (persist) saveSettings();
}

function applyBulgeSize(val, persist = false) {
  settings.bulgeSize = clampFigureSize("male", val);
  setFigureSize("male", settings.bulgeSize, persist);
  syncSizeUI();
  if (persist) saveSettings();
}

if (breastSizeSlider) {
  breastSizeSlider.addEventListener("input", () => applyBreastSize(Number(breastSizeSlider.value) / 100, false));
  breastSizeSlider.addEventListener("change", () => applyBreastSize(Number(breastSizeSlider.value) / 100, true));
}
breastSizeDec?.addEventListener("click", () => applyBreastSize(settings.breastSize - 0.10, true));
breastSizeInc?.addEventListener("click", () => applyBreastSize(settings.breastSize + 0.10, true));
breastSizeReset?.addEventListener("click", () => applyBreastSize(1.0, true));
for (const btn of breastSizePresets) {
  btn.addEventListener("click", () => applyBreastSize(Number(btn.dataset.breastSize), true));
}

if (bootySizeSlider) {
  bootySizeSlider.addEventListener("input", () => applyBootySize(Number(bootySizeSlider.value) / 100, false));
  bootySizeSlider.addEventListener("change", () => applyBootySize(Number(bootySizeSlider.value) / 100, true));
}
bootySizeDec?.addEventListener("click", () => applyBootySize(settings.bootySize - 0.10, true));
bootySizeInc?.addEventListener("click", () => applyBootySize(settings.bootySize + 0.10, true));
bootySizeReset?.addEventListener("click", () => applyBootySize(1.0, true));
for (const btn of bootySizePresets) {
  btn.addEventListener("click", () => applyBootySize(Number(btn.dataset.bootySize), true));
}

if (bulgeSizeSlider) {
  bulgeSizeSlider.addEventListener("input", () => applyBulgeSize(Number(bulgeSizeSlider.value) / 100, false));
  bulgeSizeSlider.addEventListener("change", () => applyBulgeSize(Number(bulgeSizeSlider.value) / 100, true));
}
bulgeSizeDec?.addEventListener("click", () => applyBulgeSize(settings.bulgeSize - 0.10, true));
bulgeSizeInc?.addEventListener("click", () => applyBulgeSize(settings.bulgeSize + 0.10, true));
bulgeSizeReset?.addEventListener("click", () => applyBulgeSize(1.0, true));
for (const btn of bulgeSizePresets) {
  btn.addEventListener("click", () => applyBulgeSize(Number(btn.dataset.bulgeSize), true));
}

// 6. Breast / Nipple Anatomy Customization
function syncAnatomyButtons() {
  for (const b of areolaButtons) b.classList.toggle("active", b.dataset.areola === settings.areolaSize);
  for (const b of nipSizeButtons) b.classList.toggle("active", b.dataset.nipSize === settings.nippleSize);
  for (const b of nipLenButtons) b.classList.toggle("active", b.dataset.nipLen === settings.nippleLength);
  if (anatomySummary) {
    anatomySummary.textContent = `${t("sz_" + settings.areolaSize)} · ${t("sz_" + settings.nippleSize)} · ${t("sz_" + settings.nippleLength)}`;
  }
}
for (const b of areolaButtons) {
  b.addEventListener("click", () => {
    settings.areolaSize = b.dataset.areola;
    saveSettings();
    syncAnatomyButtons();
    applyAllAppearance();
  });
}
for (const b of nipSizeButtons) {
  b.addEventListener("click", () => {
    settings.nippleSize = b.dataset.nipSize;
    saveSettings();
    syncAnatomyButtons();
    applyAllAppearance();
  });
}
for (const b of nipLenButtons) {
  b.addEventListener("click", () => {
    settings.nippleLength = b.dataset.nipLen;
    saveSettings();
    syncAnatomyButtons();
    syncDetailUniforms(settings);
    refreshAnatomy(settings, isStudio());
  });
}
if (toggleNipplePrint) {
  toggleNipplePrint.checked = settings.nipplePrint !== false;
  toggleNipplePrint.addEventListener("change", () => {
    settings.nipplePrint = toggleNipplePrint.checked;
    saveSettings();
    syncDetailUniforms(settings);
  });
}

// 7. Extra Shader Looks Dropdown
function buildLookSelect() {
  if (!modes || !selLook) return;
  selLook.innerHTML = "";
  for (const item of modes.getLookLabels()) {
    const opt = document.createElement("option");
    opt.value = String(item.index);
    opt.textContent = item.label;
    selLook.appendChild(opt);
  }
  syncLookUI(modes.getLookMode());
}
function syncLookUI(activeMode) {
  if (selLook) {
    selLook.value = String(activeMode);
    refreshCustomPickers(selLook);
  }
}
selLook?.addEventListener("change", () => {
  modes?.setLookMode(Number(selLook.value));
});

// 8. Zoom & Bottom-Right Quick Controls
const quickSoundBtn = document.getElementById("quick-sound-btn");
const quickSoundIcoOn = document.getElementById("quick-sound-ico-on");
const quickSoundIcoOff = document.getElementById("quick-sound-ico-off");
const quickZoomOutBtn = document.getElementById("quick-zoom-out");
const quickZoomInBtn = document.getElementById("quick-zoom-in");

function syncZoomUI(val) {
  zoomSlider.value = String(val.toFixed(2));
  zoomLabel.textContent = `${Math.round(val * 100)}%`;
}
setZoomMin(0.55);
function applyFineZoomStep(delta) {
  const cur = getZoom();
  let next = cur + delta;
  if (Math.abs(next - 1.0) <= 0.03) next = 1.0;
  setZoom(next);
  syncZoomUI(getZoom());
  pushStateToRearDisplay(false);
}
function resetZoomToDefault() {
  setZoom(1.0);
  syncZoomUI(getZoom());
  pushStateToRearDisplay(false);
}
zoomSlider.addEventListener("input", () => {
  let v = Number(zoomSlider.value);
  if (Math.abs(v - 1.0) <= 0.025) v = 1.0;
  setZoom(v);
  syncZoomUI(getZoom());
  pushStateToRearDisplay(false);
});
zoomSlider.addEventListener("dblclick", resetZoomToDefault);
zoomOutBtn.addEventListener("click", () => applyFineZoomStep(-0.10));
zoomResetBtn.addEventListener("click", resetZoomToDefault);
zoomInBtn.addEventListener("click", () => applyFineZoomStep(0.10));
quickZoomOutBtn?.addEventListener("click", () => applyFineZoomStep(-0.10));
quickZoomInBtn?.addEventListener("click", () => applyFineZoomStep(0.10));
window.addEventListener("bbk-zoom", () => {
  syncZoomUI(getZoom());
  pushStateToRearDisplay(false);
});

// 9. Options & Sensor
if (selSeasonFx) {
  for (const [key, label] of Object.entries(SEASON_EFFECTS)) {
    const opt = document.createElement("option");
    opt.value = key;
    opt.textContent = label;
    selSeasonFx.appendChild(opt);
  }
  selSeasonFx.value = settings.seasonFx || "none";
  selSeasonFx.addEventListener("change", () => {
    settings.seasonFx = selSeasonFx.value;
    saveSettings();
    syncSceneDecorations();
  });
}

if (toggleBgAnim) {
  toggleBgAnim.checked = Boolean(settings.bgAnim);
  toggleBgAnim.addEventListener("change", () => {
    settings.bgAnim = toggleBgAnim.checked;
    saveSettings();
    setBackgroundAnimated(settings.bgAnim);
  });
}

toggleBunnyTail.checked = settings.bunnyTail;
toggleBunnyTail.addEventListener("change", () => {
  settings.bunnyTail = toggleBunnyTail.checked;
  if (settings.bunnyTail && settings.devilTail) {
    settings.devilTail = false;
    if (toggleDevilTail) toggleDevilTail.checked = false;
  }
  saveSettings();
  refreshAnatomy(settings, isStudio());
});

if (toggleDevilTail) {
  toggleDevilTail.checked = Boolean(settings.devilTail);
  toggleDevilTail.addEventListener("change", () => {
    settings.devilTail = toggleDevilTail.checked;
    if (settings.devilTail && settings.bunnyTail) {
      settings.bunnyTail = false;
      if (toggleBunnyTail) toggleBunnyTail.checked = false;
    }
    saveSettings();
    refreshAnatomy(settings, isStudio());
  });
}

toggleSnow.checked = settings.snow;
toggleSnow.addEventListener("change", () => {
  settings.snow = toggleSnow.checked;
  saveSettings();
  syncSceneDecorations();
});

function syncSoundUI(on) {
  if (toggleSound) toggleSound.checked = Boolean(on);
  if (quickSoundBtn) {
    quickSoundBtn.classList.toggle("is-muted", !on);
    quickSoundBtn.setAttribute("aria-pressed", String(Boolean(on)));
    quickSoundBtn.title = on ? t("soundOnTitle") : t("soundOffTitle");
  }
  if (quickSoundIcoOn) quickSoundIcoOn.hidden = !on;
  if (quickSoundIcoOff) quickSoundIcoOff.hidden = Boolean(on);
}

if (!isSoundSupported()) {
  if (soundRow) soundRow.hidden = true;
  if (quickSoundBtn) quickSoundBtn.hidden = true;
} else {
  const initSoundOk = setSoundEnabled(Boolean(settings.sound));
  settings.sound = initSoundOk;
  syncSoundUI(initSoundOk);
  toggleSound.addEventListener("change", () => {
    const ok = setSoundEnabled(toggleSound.checked);
    settings.sound = ok;
    saveSettings();
    syncSoundUI(ok);
  });
  quickSoundBtn?.addEventListener("click", () => {
    const ok = setSoundEnabled(!settings.sound);
    settings.sound = ok;
    saveSettings();
    syncSoundUI(ok);
  });
}

toggleVibrate.checked = settings.vibrate;
toggleVibrate.addEventListener("change", () => {
  settings.vibrate = toggleVibrate.checked;
  saveSettings();
});

toggleShimmy.checked = settings.shimmy;
toggleShimmy.addEventListener("change", () => {
  settings.shimmy = toggleShimmy.checked;
  saveSettings();
  setShimmyEnabled(settings.shimmy);
});

function syncSensButtons() {
  for (const b of sensButtons) {
    b.classList.toggle("active", Math.abs(Number(b.dataset.sens) - settings.sensitivity) < 0.05);
  }
}
for (const b of sensButtons) {
  b.addEventListener("click", () => {
    settings.sensitivity = Number(b.dataset.sens);
    saveSettings();
    setSensitivity(settings.sensitivity);
    syncSensButtons();
  });
}

document.body.classList.toggle("counters-hidden", !settings.showCounters);
toggleCounters.checked = settings.showCounters;
toggleCounters.addEventListener("change", () => {
  settings.showCounters = toggleCounters.checked;
  saveSettings();
  setCountersVisible(settings.showCounters);
  document.body.classList.toggle("counters-hidden", !settings.showCounters);
});

toggleFps.checked = settings.showFps;
toggleFps.addEventListener("change", () => {
  settings.showFps = toggleFps.checked;
  saveSettings();
  setFpsVisible(settings.showFps);
});

if (toggleWatermark) {
  toggleWatermark.checked = Boolean(settings.watermark);
  toggleWatermark.addEventListener("change", () => {
    settings.watermark = toggleWatermark.checked;
    saveSettings();
  });
}

function setXxxModalOpen(open) {
  const showModal = Boolean(open);
  xxxModalBackdrop?.classList.toggle("open", showModal);
  xxxModal?.classList.toggle("open", showModal);
  xxxModal?.setAttribute("aria-hidden", String(!showModal));
}

function syncXxxModeUI(applyNow = false) {
  const on = Boolean(settings.xxxMode);
  let reverted = false;
  if (!on) {
    if (settings.boobsCut === "none" || settings.boobsCut === "cutout") {
      settings.boobsCut = "bikini";
      reverted = true;
    }
    if (settings.bootyCut === "none") {
      settings.bootyCut = "bikini";
      reverted = true;
    }
  }
  for (const sel of [selBoobsCut, selBootyCut]) {
    if (!sel) continue;
    for (const opt of sel.options) {
      if (opt.dataset.xxx === "1") {
        opt.hidden = !on;
        opt.disabled = !on;
      }
    }
  }
  if (toggleXxxMode) toggleXxxMode.checked = on;
  if (selBoobsCut) selBoobsCut.value = settings.boobsCut;
  if (selBootyCut) selBootyCut.value = settings.bootyCut;
  refreshCustomPickers();
  if (reverted) saveSettings();
  if (applyNow && reverted) applyAllAppearance();
}

toggleXxxMode?.addEventListener("change", () => {
  if (toggleXxxMode.checked) {
    toggleXxxMode.checked = false;
    setXxxModalOpen(true);
  } else {
    settings.xxxMode = false;
    saveSettings();
    syncXxxModeUI(true);
  }
});

xxxBtnCancel?.addEventListener("click", () => setXxxModalOpen(false));
xxxModalBackdrop?.addEventListener("click", () => {
  setXxxModalOpen(false);
  setRearSetupModalOpen(false);
});
xxxBtnConfirm?.addEventListener("click", () => {
  settings.xxxMode = true;
  saveSettings();
  setXxxModalOpen(false);
  syncXxxModeUI(false);
});

// 10. Secret 7-Tap Unlock (Info & Lizenz Header) & Mann-Modus Toggle
const infoCreditHead = document.getElementById("info-credit-head");
const secretTapHint = document.getElementById("secret-tap-hint");
let secretTaps = 0;
let secretResetTimer = null;

function syncSecretModeUI() {
  const unlocked = Boolean(settings.secretUnlocked);
  const maleOn = unlocked && Boolean(settings.maleMode);
  if (rowMaleMode) rowMaleMode.hidden = !unlocked;
  if (optMaleMode) optMaleMode.checked = maleOn;
  if (fieldMaleCut) fieldMaleCut.hidden = !maleOn;
  if (bulgeSizeWrap) bulgeSizeWrap.hidden = !maleOn;
  syncBottomFigureButtons();
  syncRearDisplayUI();
}

optMaleMode?.addEventListener("change", () => {
  if (!optMaleMode.checked) {
    settings.maleMode = false;
    settings.secretUnlocked = false;
    secretTaps = 0;
    if (secretTapHint) { secretTapHint.hidden = true; secretTapHint.textContent = ""; }
    saveSettings();
    syncSecretModeUI();
    if (activeKey() === "male") {
      show(lastFemaleFigure).then(arrive);
    }
    return;
  }
  settings.maleMode = Boolean(settings.secretUnlocked);
  saveSettings();
  syncSecretModeUI();
});

infoCreditHead?.addEventListener("click", () => {
  if (settings.secretUnlocked) {
    if (secretTapHint) {
      secretTapHint.hidden = false;
      secretTapHint.textContent = t("secretAlready");
    }
    return;
  }
  secretTaps++;
  clearTimeout(secretResetTimer);
  secretResetTimer = setTimeout(() => {
    secretTaps = 0;
    if (secretTapHint && !settings.secretUnlocked) secretTapHint.hidden = true;
  }, 2600);

  const rem = 7 - secretTaps;
  if (rem > 0 && rem <= 4 && secretTapHint) {
    secretTapHint.hidden = false;
    secretTapHint.textContent = t("secretCountdown", rem);
  } else if (rem <= 0) {
    settings.secretUnlocked = true;
    saveSettings();
    syncSecretModeUI();
    if (secretTapHint) {
      secretTapHint.hidden = false;
      secretTapHint.textContent = t("secretUnlockedMsg");
    }
    if (settings.vibrate) navigator.vibrate?.([20, 40, 20]);
  }
});

// 11. Online / Offline Mode & 24h Country Race
const onlineToggleBtn = document.getElementById("online-toggle-btn");
const onlineToggleLabel = document.getElementById("online-toggle-label");
const optOnline = document.getElementById("opt-online");
const onlineStatusTxt = document.getElementById("online-status-txt");
const onlineServerInput = document.getElementById("online-server-input");
const btnSaveOnlineServer = document.getElementById("btn-save-online-server");
const btnResetOnlineServer = document.getElementById("btn-reset-online-server");
const onlineServerDetails = document.getElementById("online-server-details");

function syncOnlineControls(connState = null, msg = "") {
  const on = Boolean(settings.onlineMode);
  if (optOnline) optOnline.checked = on;
  if (onlineToggleBtn) {
    onlineToggleBtn.setAttribute("aria-pressed", String(on));
    onlineToggleBtn.classList.toggle("is-online", on && connState !== "error");
    onlineToggleBtn.classList.toggle("is-error", on && connState === "error");
  }
  if (onlineToggleLabel) {
    onlineToggleLabel.textContent = on ? (connState === "error" ? t("offlineErr") : t("online")) : t("offline");
  }
  if (onlineStatusTxt && msg) {
    onlineStatusTxt.textContent = msg;
  }
  const onlineSummaryEl = document.getElementById("online-summary");
  if (onlineSummaryEl) {
    onlineSummaryEl.textContent = on ? (connState === "error" ? t("offlineErr") : t("online")) : t("offline");
  }
  if (onlineServerInput && document.activeElement !== onlineServerInput) {
    const pIdx = location.pathname.lastIndexOf("/");
    const baseDir = pIdx >= 0 ? location.pathname.slice(0, pIdx + 1) : "/";
    onlineServerInput.value = HOSTED_WEB ? `${location.origin}${baseDir}race.php` : (settings.onlineServer || DEFAULT_ONLINE_SERVER);
  }
  if (HOSTED_WEB) {
    if (onlineToggleBtn) onlineToggleBtn.hidden = true;
    const secOnline = document.getElementById("section-online");
    const secCounts = document.getElementById("section-counts");
    const secUpdates = document.getElementById("section-updates");
    if (secOnline) secOnline.hidden = true;
    if (secCounts) secCounts.hidden = true;
    if (secUpdates) secUpdates.hidden = true;
    if (onlineServerDetails) onlineServerDetails.hidden = true;
  }
}

onOnlineStatusChange(({ state, message }) => {
  syncOnlineControls(state, message);
});

function setOnlineMode(nextOn) {
  settings.onlineMode = HOSTED_WEB ? true : Boolean(nextOn);
  saveSettings();
  syncOnlineControls(settings.onlineMode ? "connecting" : "offline");
  configureOnlineRace({ active: settings.onlineMode, url: settings.onlineServer });
}

onlineToggleBtn?.addEventListener("click", () => setOnlineMode(!settings.onlineMode));
optOnline?.addEventListener("change", () => setOnlineMode(optOnline.checked));

btnSaveOnlineServer?.addEventListener("click", () => {
  const val = (onlineServerInput?.value || "").trim() || DEFAULT_ONLINE_SERVER;
  settings.onlineServer = val;
  saveSettings();
  syncOnlineControls();
  if (settings.onlineMode) {
    configureOnlineRace({ active: true, url: settings.onlineServer });
    refreshOnlineRaceNow();
  }
});

btnResetOnlineServer?.addEventListener("click", () => {
  settings.onlineServer = DEFAULT_ONLINE_SERVER;
  saveSettings();
  syncOnlineControls();
  if (settings.onlineMode) {
    configureOnlineRace({ active: true, url: settings.onlineServer });
  }
});

// 12. Local Counters Summary & Safe 2-Step Reset Confirmation
let lastLocalCounts = { b: 0, j: 0 };
onCountsChange((localB, localJ) => {
  lastLocalCounts = { b: localB, j: localJ };
  if (countsSummary) {
    const loc = getLocale();
    countsSummary.textContent = t("countsLocalSummary", localB.toLocaleString(loc), localJ.toLocaleString(loc));
  }
});

resetCountersBtn?.addEventListener("click", () => {
  if (resetConfirmBox) {
    resetConfirmBox.hidden = false;
    resetCountersBtn.hidden = true;
  }
});
resetCancelBtn?.addEventListener("click", hideResetConfirm);
resetConfirmBtn?.addEventListener("click", () => {
  resetCounts();
  hideResetConfirm();
});

// 13. Localized Option & UI Sync
function relabelSelectOptions(sel, group) {
  if (!sel) return;
  for (const opt of sel.options) {
    opt.textContent = optionLabel(group, opt.value, opt.textContent);
  }
}

function syncLangUI() {
  relabelSelectOptions(selTheme, "theme");
  relabelSelectOptions(selBoobsCut, "boobsCut");
  relabelSelectOptions(selBootyCut, "bootyCut");
  relabelSelectOptions(selMaleCut, "maleCut");
  relabelSelectOptions(selPattern, "pattern");
  relabelSelectOptions(selFinish, "finish");
  relabelSelectOptions(selSeasonFx, "seasonFx");
  refreshCustomPickers();
  for (const b of skinButtons) {
    const lbl = optionLabel("skinTone", b.dataset.skin, b.title);
    b.title = lbl; b.setAttribute("aria-label", lbl);
  }
  for (const b of swatchButtons) {
    const lbl = optionLabel("color", b.dataset.color, b.title);
    b.title = lbl; b.setAttribute("aria-label", lbl);
  }
  for (const b of trimButtons) {
    if (b.dataset.trim === "auto") {
      b.textContent = t("trimAuto");
    } else {
      const lbl = optionLabel("color", b.dataset.trim, b.title);
      b.title = lbl; b.setAttribute("aria-label", lbl);
    }
  }
  if (modes && selLook) buildLookSelect();
  if (countsSummary) {
    const loc = getLocale();
    countsSummary.textContent = t("countsLocalSummary", lastLocalCounts.b.toLocaleString(loc), lastLocalCounts.j.toLocaleString(loc));
  }
  if (gearBtn) { gearBtn.title = t("settings"); gearBtn.setAttribute("aria-label", t("settings")); }
  if (closeBtn) { closeBtn.setAttribute("aria-label", t("close")); }
  if (onlineToggleBtn) { onlineToggleBtn.title = t("onlineToggleTitle"); }
  if (quickZoomOutBtn) { quickZoomOutBtn.title = t("zoomOutTitle"); quickZoomOutBtn.setAttribute("aria-label", t("zoomOutTitle")); }
  if (quickZoomInBtn) { quickZoomInBtn.title = t("zoomInTitle"); quickZoomInBtn.setAttribute("aria-label", t("zoomInTitle")); }
  if (zoomOutBtn) zoomOutBtn.setAttribute("aria-label", t("zoomOutTitle"));
  if (zoomInBtn) zoomInBtn.setAttribute("aria-label", t("zoomInTitle"));
  if (zoomResetBtn) zoomResetBtn.title = t("zoomResetTitle");
  syncSeasonBannerUI();
  syncAnatomyButtons();
  syncPresetCards();
  syncBackgroundCards();
  syncQualityUI();
  applyPanelOpacity(settings.panelOpacity);
  syncSoundUI(settings.sound);
  syncOnlineControls();
  syncBottomFigureButtons();
}

onLangChange(syncLangUI);

// Ensure X, GitHub & Buy Me a Coffee open natively in external browser on Android WebView
for (const sid of ["btn-social-x", "btn-social-gh", "btn-social-bmc"]) {
  const linkEl = document.getElementById(sid);
  linkEl?.addEventListener("click", (e) => {
    const bridge = window.BooboinkAndroid;
    if (bridge?.openExternalUrl) {
      e.preventDefault();
      try { bridge.openExternalUrl(linkEl.href); } catch {}
    }
  });
}

// Xiaomi 17/18 Pro Rear Display Controls (visible ONLY on supported Xiaomi Android devices)
const btnRearDisplay = document.getElementById("btn-rear-display");
const secRearDisplay = document.getElementById("section-rear-display");
const rearSummary = document.getElementById("rear-summary");
const rearDeviceBadge = document.getElementById("rear-device-badge");
const optRearEnabled = document.getElementById("opt-rear-enabled");
const optRearAvoidCam = document.getElementById("opt-rear-avoid-cam");
const optRearKeepLit = document.getElementById("opt-rear-keep-lit");
const optRearPinLock = document.getElementById("opt-rear-pin-lock");
const rearPermBtns = [0, 1, 2].map((idx) => document.getElementById(`btn-rear-perm-${idx}`));
const rearSetupModal = document.getElementById("rear-setup-modal");
const rearSetupCancel = document.getElementById("rear-setup-cancel");
const rearSetupConfirm = document.getElementById("rear-setup-confirm");
const REAR_HINT_SHOWN_KEY = "booboink_rear_hint_shown_v1";

function setRearSetupModalOpen(open) {
  const showModal = Boolean(open);
  xxxModalBackdrop?.classList.toggle("open", showModal);
  rearSetupModal?.classList.toggle("open", showModal);
  rearSetupModal?.setAttribute("aria-hidden", String(!showModal));
}

function openRearDisplayOptions() {
  setRearSetupModalOpen(false);
  const sysTab = document.querySelector('.sheet-tab[data-tab="system"]');
  sysTab?.click();
  setSheetOpen(true);
  if (secRearDisplay) {
    secRearDisplay.open = true;
    requestAnimationFrame(() => secRearDisplay.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  }
}

function maybePromptRearPermissions(onContinue) {
  let already = false;
  try { already = localStorage.getItem(REAR_HINT_SHOWN_KEY) === "1"; } catch {}
  if (already) {
    onContinue?.();
    return;
  }
  try { localStorage.setItem(REAR_HINT_SHOWN_KEY, "1"); } catch {}
  setRearSetupModalOpen(true);
}

function syncRearDisplayUI() {
  if (IS_REAR_SCREEN) return;
  const bridge = window.BooboinkAndroid;
  let info = null;
  if (bridge?.hasRearDisplay?.() && bridge?.getRearDisplayInfo) {
    try { info = JSON.parse(bridge.getRearDisplayInfo()); } catch {}
  }
  const supported = Boolean(info?.supported);
  if (btnRearDisplay) btnRearDisplay.hidden = !supported;
  if (secRearDisplay) secRearDisplay.hidden = !supported;
  if (!supported) return;
  const on = Boolean(info.active);
  btnRearDisplay?.classList.toggle("is-active", on);
  btnRearDisplay?.setAttribute("aria-pressed", String(on));
  if (rearSummary) rearSummary.textContent = on ? t("rearStatusActive") : t("rearStatusOff");
  if (rearDeviceBadge && info.modelName) rearDeviceBadge.textContent = info.modelName;
  if (optRearEnabled) optRearEnabled.checked = on;
  if (optRearAvoidCam) optRearAvoidCam.checked = Boolean(info.avoidCamera);
  if (optRearKeepLit) optRearKeepLit.checked = Boolean(info.keepLit);
  if (optRearPinLock) optRearPinLock.checked = Boolean(info.pinOnLock);
  const perms = [Boolean(info.permOverlay), Boolean(info.permBgWindow), Boolean(info.permAutostart)];
  rearPermBtns.forEach((b, idx) => b?.classList.toggle("granted", perms[idx]));
}

function activateRearDisplayNow() {
  const bridge = window.BooboinkAndroid;
  if (!bridge?.setRearDisplayEnabled) return;
  pushStateToRearDisplay(true);
  try { bridge.setRearDisplayEnabled(true); } catch {}
  setTimeout(syncRearDisplayUI, 180);
}

btnRearDisplay?.addEventListener("click", () => {
  const bridge = window.BooboinkAndroid;
  if (!bridge?.setRearDisplayEnabled) return;
  const next = !btnRearDisplay.classList.contains("is-active");
  if (!next) {
    try { bridge.setRearDisplayEnabled(false); } catch {}
    setTimeout(syncRearDisplayUI, 180);
    return;
  }
  activateRearDisplayNow();
  maybePromptRearPermissions(null);
});

optRearEnabled?.addEventListener("change", () => {
  const bridge = window.BooboinkAndroid;
  if (!bridge?.setRearDisplayEnabled) return;
  if (optRearEnabled.checked) {
    activateRearDisplayNow();
    maybePromptRearPermissions(null);
  } else {
    try { bridge.setRearDisplayEnabled(false); } catch {}
    setTimeout(syncRearDisplayUI, 180);
  }
});

rearSetupCancel?.addEventListener("click", () => setRearSetupModalOpen(false));
rearSetupConfirm?.addEventListener("click", () => openRearDisplayOptions());

optRearAvoidCam?.addEventListener("change", () => {
  try { window.BooboinkAndroid?.setRearDisplayOption?.("avoidCamera", optRearAvoidCam.checked); } catch {}
});
optRearKeepLit?.addEventListener("change", () => {
  try { window.BooboinkAndroid?.setRearDisplayOption?.("keepLit", optRearKeepLit.checked); } catch {}
});
optRearPinLock?.addEventListener("change", () => {
  try { window.BooboinkAndroid?.setRearDisplayOption?.("pinOnLock", optRearPinLock.checked); } catch {}
});
rearPermBtns.forEach((b, idx) => {
  b?.addEventListener("click", () => {
    try { window.BooboinkAndroid?.openRearPermission?.(idx); } catch {}
  });
});

window.__bbkRearStateChanged = () => syncRearDisplayUI();

// Live sync receiver & power-saving pause hook when running inside RearDisplayActivity (?rearscreen=1)
window.__bbkSetRearCameraInset = (frac) => {
  if (!IS_REAR_SCREEN) return;
  const n = Number(frac);
  rearCameraInsetFrac = Number.isFinite(n) ? Math.max(0, Math.min(0.42, n)) : 0;
  applyRearCameraShift(false);
};

window.__bbkSetRearPaused = (paused) => {
  rearPaused = Boolean(paused);
};

window.__bbkSyncFromFront = (jsonStr, figKey) => {
  if (!IS_REAR_SCREEN) return;
  try {
    if (jsonStr && typeof jsonStr === "string" && jsonStr.trim().startsWith("{")) {
      const incoming = JSON.parse(jsonStr);
      if (incoming && typeof incoming === "object") {
        if (typeof incoming._frontZoom === "number" && Number.isFinite(incoming._frontZoom)) {
          rearFrontZoom = Math.max(0.55, Math.min(3.0, incoming._frontZoom));
        }
        delete incoming._frontZoom;
        Object.assign(settings, incoming);
        settings.onlineMode = false;
        settings.sound = false;
      }
    }
    syncRenderStyleUI();
    setBackground(settings.background);
    setBackgroundAnimated(Boolean(settings.bgAnim));
    setPhysicsProfile(settings.physicsProfile);
    setSensitivity(settings.sensitivity);
    setBreathingEnabled(Boolean(settings.breathing));
    setDanceEnabled(Boolean(settings.danceMode));
    setDanceMusicEnabled(false);
    setShimmyEnabled(Boolean(settings.shimmy));
    setFigureSize("front", settings.breastSize, false);
    setFigureSize("rear", settings.bootySize, false);
    setFigureSize("male", settings.bulgeSize, false);
    setOutfitSupport("front", settings.boobsCut, isSheer());
    setOutfitSupport("rear", settings.bootyCut, isSheer());
    setOutfitSupport("male", settings.maleCut, isSheer());
    refreshAnatomy(settings, isStudio());
    const targetFig = figKey && FIGURES[figKey] ? FIGURES[figKey] : null;
    if (targetFig && targetFig !== figure) {
      show(targetFig).then(() => {
        applyRearDynamicZoom(figKey);
      });
    } else {
      applyAllAppearance();
      applyRearDynamicZoom(figKey || activeKey());
    }
  } catch {}
};

// Initial UI Sync
syncXxxModeUI(false);
initCustomPickers();
syncSkinSwatches();
syncSeasonBannerUI();
syncAllDropdowns();
syncColorSwatches();
syncTrimSwatches();
syncPresetCards();
syncBackgroundCards();
syncDetailSliders();
syncPhysButtons();
syncQualityUI();
syncSizeUI();
syncAnatomyButtons();
syncSensButtons();
syncZoomUI(getZoom());
syncSecretModeUI();
notifyLangChange();
syncOnlineControls();
syncRearDisplayUI();
if (IS_REAR_SCREEN) {
  setSoundEnabled(false);
  setDanceMusicEnabled(false);
  if (settings.qualityMode === "auto") setQualityMode("medium");
  let startFig = BASE_ORDER[0];
  try {
    const rawInit = window.BooboinkAndroid?.getRearInitialState?.();
    if (rawInit) {
      const parsedInit = JSON.parse(rawInit);
      if (parsedInit?.settingsJson) {
        const inc = JSON.parse(parsedInit.settingsJson);
        if (inc && typeof inc === "object") {
          if (typeof inc._frontZoom === "number" && Number.isFinite(inc._frontZoom)) {
            rearFrontZoom = Math.max(0.55, Math.min(3.0, inc._frontZoom));
          }
          delete inc._frontZoom;
          Object.assign(settings, inc);
          settings.onlineMode = false;
          settings.sound = false;
          syncRenderStyleUI();
          setBackground(settings.background);
          setBackgroundAnimated(Boolean(settings.bgAnim));
          setPhysicsProfile(settings.physicsProfile);
          setSensitivity(settings.sensitivity);
          setBreathingEnabled(Boolean(settings.breathing));
          setDanceEnabled(Boolean(settings.danceMode));
          setShimmyEnabled(Boolean(settings.shimmy));
        }
      }
      if (parsedInit?.figure && FIGURES[parsedInit.figure]) {
        startFig = FIGURES[parsedInit.figure];
      }
      if (typeof parsedInit?.cameraInsetFrac === "number" && Number.isFinite(parsedInit.cameraInsetFrac)) {
        rearCameraInsetFrac = Math.max(0, Math.min(0.42, parsedInit.cameraInsetFrac));
      }
    }
  } catch {}
  applyRearCameraShift(true);
  show(startFig).then(() => {
    applyRearCameraShift(true);
    applyRearDynamicZoom(FIGURE_KEY.get(startFig) ?? "front");
  });
} else {
  configureOnlineRace({ active: settings.onlineMode, url: settings.onlineServer });
  initUpdater();

  const sysShareBtn = document.getElementById("btn-sys-share");
  const snapShareBar = document.getElementById("snap-share-bar");
  const snapShareThumb = document.getElementById("snap-share-thumb");
  const snapShareFile = document.getElementById("snap-share-file");
  const snapShareOpenBtn = document.getElementById("snap-share-btn");
  const snapShareCloseBtn = document.getElementById("snap-share-close");

  const shareModal = document.getElementById("share-modal");
  const shareBackdrop = document.getElementById("share-modal-backdrop");
  const shareClose = document.getElementById("share-modal-close");
  const sharePreviewBox = document.getElementById("share-preview-box");
  const sharePreviewImg = document.getElementById("share-preview-img");
  const sharePreviewStatus = document.getElementById("share-preview-status");
  const shareIncludeImg = document.getElementById("share-include-img");
  const shareCopyBtn = document.getElementById("share-copy-btn");
  const shareNativeBtn = document.getElementById("share-native-btn");
  const shareXLink = document.getElementById("share-x-link");
  const shareRedditLink = document.getElementById("share-reddit-link");

  let lastShotBlob = null;
  let lastShotThumbUrl = "";
  let snapBarTimer = null;

  let shareBlob = null;
  let shareUrl = "";
  let sharePreviewUrl = "";

  function resolveShareUrl() {
    const origin = location.origin && location.origin !== "null" ? location.origin : "";
    if (origin && !origin.includes("appassets.androidplatform.net") && !origin.includes("127.0.0.1") && !origin.includes("localhost")) {
      return `${origin}${location.pathname || "/"}`;
    }
    return "https://booboink.micv389.de/";
  }

  function updateShareSocialLinks(url) {
    const text = encodeURIComponent("Booboink — 3D Physics");
    const encUrl = encodeURIComponent(url);
    if (shareXLink) shareXLink.href = `https://x.com/intent/tweet?text=${text}&url=${encUrl}`;
    if (shareRedditLink) shareRedditLink.href = `https://www.reddit.com/submit?url=${encUrl}&title=${text}`;
  }

  function hideSnapShareBar(clearShot = false) {
    if (snapBarTimer) { clearTimeout(snapBarTimer); snapBarTimer = null; }
    if (snapShareBar) {
      snapShareBar.classList.remove("show");
      setTimeout(() => {
        if (!snapShareBar.classList.contains("show")) snapShareBar.hidden = true;
      }, 240);
    }
    if (clearShot) {
      lastShotBlob = null;
      if (lastShotThumbUrl) {
        try { URL.revokeObjectURL(lastShotThumbUrl); } catch {}
        lastShotThumbUrl = "";
      }
    }
  }

  function scheduleSnapShareBarHide() {
    if (snapBarTimer) clearTimeout(snapBarTimer);
    snapBarTimer = setTimeout(() => hideSnapShareBar(false), 5500);
  }

  function showSnapShareBar(blob, filename = "") {
    if (!snapShareBar || !blob) return;
    lastShotBlob = blob;
    if (lastShotThumbUrl) {
      try { URL.revokeObjectURL(lastShotThumbUrl); } catch {}
    }
    lastShotThumbUrl = URL.createObjectURL(blob);
    if (snapShareThumb) snapShareThumb.src = lastShotThumbUrl;
    if (snapShareFile) snapShareFile.textContent = filename || "PNG";
    snapShareBar.hidden = false;
    requestAnimationFrame(() => snapShareBar.classList.add("show"));
    scheduleSnapShareBarHide();
  }

  snapShareBar?.addEventListener("pointerenter", () => {
    if (snapBarTimer) { clearTimeout(snapBarTimer); snapBarTimer = null; }
  });
  snapShareBar?.addEventListener("pointerleave", () => {
    if (snapShareBar.classList.contains("show")) scheduleSnapShareBarHide();
  });
  snapShareCloseBtn?.addEventListener("click", () => hideSnapShareBar(false));

  function clearSharePreviewUrl() {
    if (sharePreviewImg) {
      sharePreviewImg.hidden = true;
      sharePreviewImg.removeAttribute("src");
    }
    if (sharePreviewUrl) {
      try { URL.revokeObjectURL(sharePreviewUrl); } catch {}
      sharePreviewUrl = "";
    }
  }

  function applySharePreviewBlob(blob) {
    shareBlob = blob || null;
    clearSharePreviewUrl();
    if (shareBlob && sharePreviewImg) {
      sharePreviewUrl = URL.createObjectURL(shareBlob);
      sharePreviewImg.src = sharePreviewUrl;
      sharePreviewImg.hidden = false;
      if (sharePreviewStatus) {
        sharePreviewStatus.hidden = true;
        sharePreviewStatus.textContent = "";
      }
    }
  }

  async function refreshSharePreview(preloadedBlob = null) {
    const wantImg = Boolean(shareIncludeImg?.checked);
    if (sharePreviewBox) sharePreviewBox.classList.toggle("is-hidden", !wantImg);
    if (!wantImg) {
      clearSharePreviewUrl();
      shareBlob = null;
      return;
    }
    if (preloadedBlob) {
      applySharePreviewBlob(preloadedBlob);
      return;
    }
    if (shareBlob) {
      applySharePreviewBlob(shareBlob);
      return;
    }
    clearSharePreviewUrl();
    if (sharePreviewStatus) {
      sharePreviewStatus.hidden = false;
      sharePreviewStatus.textContent = t("sharePreparing");
    }
    try {
      const themeLabel = optionLabel("theme", settings.theme);
      const bgLabel = optionLabel("background", settings.background);
      const blob = await captureSharePreviewBlob({
        renderer,
        scene,
        camera,
        backgroundKey: settings.background,
        figureKey: activeKey(),
        watermark: Boolean(settings.watermark),
        themeLabel,
        bgLabel,
      });
      if (blob) {
        applySharePreviewBlob(blob);
      } else if (sharePreviewStatus) {
        sharePreviewStatus.hidden = false;
        sharePreviewStatus.textContent = t("snapError");
      }
    } catch (err) {
      console.warn("Share preview failed", err);
      if (sharePreviewStatus) {
        sharePreviewStatus.hidden = false;
        sharePreviewStatus.textContent = t("snapError");
      }
    }
  }

  function setShareModalOpen(open, { preloadedBlob = null, defaultIncludeImage = true } = {}) {
    const want = Boolean(open);
    if (want) hideSnapShareBar(false);
    shareModal?.classList.toggle("open", want);
    shareBackdrop?.classList.toggle("open", want);
    shareModal?.setAttribute("aria-hidden", String(!want));
    if (want) {
      shareUrl = resolveShareUrl();
      updateShareSocialLinks(shareUrl);
      if (shareIncludeImg) shareIncludeImg.checked = Boolean(defaultIncludeImage);
      shareBlob = preloadedBlob || null;
      refreshSharePreview(preloadedBlob);
    } else {
      clearSharePreviewUrl();
      shareBlob = null;
    }
  }

  snapShareOpenBtn?.addEventListener("click", () => {
    setShareModalOpen(true, { preloadedBlob: lastShotBlob, defaultIncludeImage: true });
  });
  snapShareThumb?.addEventListener("click", () => {
    setShareModalOpen(true, { preloadedBlob: lastShotBlob, defaultIncludeImage: true });
  });
  sysShareBtn?.addEventListener("click", () => {
    setSheetOpen(false);
    setShareModalOpen(true, { preloadedBlob: null, defaultIncludeImage: false });
  });

  shareClose?.addEventListener("click", () => setShareModalOpen(false));
  shareBackdrop?.addEventListener("click", () => setShareModalOpen(false));
  shareIncludeImg?.addEventListener("change", () => refreshSharePreview(shareIncludeImg.checked ? (shareBlob || lastShotBlob) : null));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && shareModal?.classList.contains("open")) setShareModalOpen(false);
  });

  shareCopyBtn?.addEventListener("click", async () => {
    const url = shareUrl || resolveShareUrl();
    try {
      await navigator.clipboard?.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.append(ta);
      ta.select();
      try { document.execCommand("copy"); } catch {}
      ta.remove();
    }
    showSnapToast(t("shareCopied"), true);
  });

  shareNativeBtn?.addEventListener("click", async () => {
    const url = shareUrl || resolveShareUrl();
    const wantImg = Boolean(shareIncludeImg?.checked);
    const bridge = window.BooboinkAndroid;
    if (wantImg && shareBlob && bridge?.sharePngBase64) {
      try {
        const buf = await shareBlob.arrayBuffer();
        const bytes = new Uint8Array(buf);
        let bin = "";
        for (let i = 0; i < bytes.length; i += 0x8000) {
          bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
        }
        bridge.sharePngBase64(btoa(bin), "Booboink", url);
        return;
      } catch {}
    }
    if (wantImg && shareBlob && navigator.canShare && navigator.share) {
      try {
        const file = new File([shareBlob], "booboink-share.png", { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ title: "Booboink", text: "Booboink", url, files: [file] });
          return;
        }
      } catch {}
    }
    if (navigator.share) {
      try {
        await navigator.share({ title: "Booboink", text: "Booboink", url });
        return;
      } catch {}
    }
    try { await navigator.clipboard?.writeText(url); } catch {}
    showSnapToast(t("shareCopied"), true);
  });

  openSnapSharePopup = showSnapShareBar;

  const params = new URLSearchParams(location.search);
  show(BASE_ORDER.find((entry) => entry.query && params.has(entry.query)) ?? BASE_ORDER[0]);
}

import("./modes.js").then((module) => {
  modes = module;
  modes.onModeChange((modeIndex) => {
    syncLookUI(modeIndex);
    syncSceneDecorations();
  });
  buildLookSelect();
  if (active) {
    modes.enableLooks(active, figure);
    syncSceneDecorations();
  }
}).catch((error) => console.warn("Extra looks unavailable", error));

onBoink((hard, speed) => {
  modes?.flash(hard);
  pulseNipples(hard, speed);
  addBoink(hard, dragging());
  playBoink(speed);
  if (settings.vibrate && navigator.userActivation?.hasBeenActive) {
    navigator.vibrate?.(HAPTIC_MS);
  }
});

onJiggle(() => {
  addJiggle();
  if (settings.snow) shakeSnow();
  shakeSeasonEffects(0.85);
});

let last = performance.now();
renderer.setAnimationLoop((now) => {
  // Pause physics & 3D rendering when tab/app is hidden or rear display is dimmed/off
  if (document.hidden || rearPaused) {
    last = now;
    return;
  }
  const elapsed = Math.max(0, (now - last) / 1000), dt = Math.min(elapsed, MAX_FRAME_S);
  last = now;
  tickLookTime(dt);
  shimmy(now / 1000, active, figure);
  advance(dt);
  advanceCloth(dt);
  easeZoom(dt);

  if (active) {
    active.updateMatrixWorld(true);
  }
  updateAnatomy(dt);

  if (ornaments.parent && ornaments.visible && activeTheme().festive) {
    const strike = swingBell(dt);
    if (strike) ringBell(strike);
  }
  if (snowGroup.parent && snowGroup.visible) {
    try { fall(dt); } catch (e) { console.warn("Snow update skipped", e); }
  }
  updateSeasonEffects(dt);
  tickBackground(dt, quality >= 3);
  modes?.updateLook(elapsed);
  renderer.render(scene, camera);
  countFrame();
});
