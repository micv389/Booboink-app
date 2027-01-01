// Booboink Universal Edition · micv389 · v2.1.0 — Fork von SlimeCodex/Booboink (MIT)
// Entry: loads figures, manages skin tones, 12 holiday costumes, patterns, finishes, cuts, physics profiles, smooth booty geometry, 3D anatomy & bunny tail.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { attachAnatomy, pulseNipples, refreshAnatomy, syncFrontAnatomyAnchors, updateAnatomy } from "./anatomy.js";
import { advanceCloth, fitCloth } from "./cloth.js";
import { addBoink, addJiggle, onCountsChange, resetCounts, setCountersVisible } from "./totals.js";
import { FIGURES } from "./figures.js";
import { countFrame, loadFailed, setFpsVisible, showLoading } from "./hud.js";
import { dragging, resetGrip, setInputModel, setSensitivity } from "./input.js";
import { COLORS, FINISHES, PATTERNS, SKIN_TONES, THEMES, isSheerFinish, materialFor } from "./look.js";
import { advance, attach, clampFigureSize, onBoink, onFrontMorphApplied, onJiggle, setFigureSize, setOutfitSupport, setPhysicsProfile } from "./physics.js";
import { configureOnlineRace, onOnlineStatusChange, refreshOnlineRaceNow } from "./race.js";
import { applyRearWaistSmooth } from "./rear_smooth.js";
import { detectSeasonEvent } from "./seasons.js";
import { DEFAULT_ONLINE_SERVER, HOSTED_WEB, settings, saveSettings } from "./settings.js";
import { arrive, setShimmyEnabled, shimmy } from "./shimmy.js";
import { OFF, camera, easeZoom, frameModel, getZoom, renderer, scene, setStudioLights, setZoom } from "./stage.js";
import { dress, ornaments, swingBell } from "./christmas.js";
import { fall, shakeSnow, startSnow } from "./snow.js";
import { isSoundSupported, playBoink, ringBell, setSoundEnabled } from "./sound.js";
import { initUpdater } from "./updater.js";

const MAX_FRAME_S = 0.05, HAPTIC_MS = 12, LOADED_SHARE = 0.95;
const ORDER = Object.values(FIGURES);
const FIGURE_KEY = new Map(Object.entries(FIGURES).map(([k, v]) => [v, k]));
const turn = document.getElementById("turn"), models = new Map();
const after = (one) => ORDER[(ORDER.indexOf(one) + 1) % ORDER.length];
const snowGroup = new THREE.Group();
let modes = null, active = null, figure = null, snowInitializedFor = null;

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

function materialOpts(figKey) {
  return {
    skinTone: settings.skinTone,
    theme: settings.theme,
    color: settings.color,
    pattern: settings.pattern,
    finish: settings.finish,
    boobsCut: settings.boobsCut,
    bootyCut: settings.bootyCut,
    areolaSize: settings.areolaSize,
    nippleSize: settings.nippleSize,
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
  } else {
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
    // Smooth out the baked elastic waistband indentation whenever Booty is bare!
    applyRearWaistSmooth(model, cut === "none");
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

  const clearShade = sheer
    || (figKey === "front" && settings.boobsCut !== "bikini")
    || (figKey === "rear" && settings.bootyCut !== "bikini");
  modes?.setClearShade(clearShade);

  // Plush fur trim (+ bell for Christmas, fur-only for Easter Bunny bikini)
  const allowChristmas = themeCfg.festive && (
    (figKey === "front" && settings.boobsCut === "bikini") ||
    (figKey === "rear" && settings.bootyCut !== "none")
  );
  const allowEasterFur = themeCfg.furOnly && (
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

  // Snow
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

  // Realistic 3D anatomical details + 3D Easter Bunny Tail
  refreshAnatomy(settings, studio);
}

function applyAllAppearance() {
  const themeCfg = activeTheme();
  setStudioLights(themeCfg.key, themeCfg.rim);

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
  const { scene: model } = await new GLTFLoader().loadAsync(next.file, (progress) =>
    showLoading(progress.total ? LOADED_SHARE * progress.loaded / progress.total : 0));
  model.traverse((ob) => {
    if (!ob.isMesh || ob.userData?.isAnatomy) return;
    ob.material = materialFor(ob, mOpts);
    ob.castShadow = ob.receiveShadow = true;
    ob.frustumCulled = false;
  });
  models.set(next, model);
  return model;
}

async function show(next) {
  turn.disabled = true;
  try {
    const model = await load(next);
    if (active) {
      modes?.restoreStudio();
      scene.remove(active);
    }
    active = model;
    figure = next;
    snowInitializedFor = null;
    scene.add(active);
    frameModel(figure.frame);
    resetGrip(figure.grip);
    const figKey = activeKey();
    setFigureSize("front", settings.breastSize, true);
    setFigureSize("rear", settings.bootySize, true);
    setOutfitSupport("front", settings.boobsCut, isSheer());
    setOutfitSupport("rear", settings.bootyCut, isSheer());
    attach(active, figure.rig, figKey);
    setInputModel(active);
    fitCloth(active, figure);
    modes?.enableLooks(active, figure);
    attachAnatomy(active, activeKey(), settings);
    syncSceneDecorations();
    document.title = `Booboink: ${figure.name}`;
    turn.querySelector("path").setAttribute("d", after(figure).icon);
    turn.lastElementChild.textContent = after(figure).name;
    showLoading(1);
  } catch (error) {
    console.error(error);
    loadFailed();
  }
  turn.disabled = !active;
}

turn.addEventListener("click", () => {
  show(after(figure)).then(arrive);
});


let activeSeasonEvent = detectSeasonEvent(new Date());

function applyThemePreset(themeKey) {
  const cfg = THEMES[themeKey] ?? THEMES.standard;
  settings.theme = themeKey in THEMES ? themeKey : "standard";
  settings.snow = Boolean(cfg.defaultSnow);
  settings.bunnyTail = Boolean(cfg.bunnyTail);
  settings.finish = "auto";
  if (cfg.defaultPattern) settings.pattern = cfg.defaultPattern;
  if (cfg.defaultColor) settings.color = cfg.defaultColor;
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

// Immediately apply today's seasonal / holiday outfit before the first 3D model loads!
applyAutoSeasonIfEnabled(false);

onFrontMorphApplied((model) => {
  syncFrontAnatomyAnchors(model);
  modes?.invalidateLookGeometryCache(model);
});

// Initialize persisted settings
setPhysicsProfile(settings.physicsProfile);
setFigureSize("front", settings.breastSize, true);
setFigureSize("rear", settings.bootySize, true);
setSensitivity(settings.sensitivity);
setShimmyEnabled(settings.shimmy);
setCountersVisible(settings.showCounters);
setFpsVisible(settings.showFps);
const initTheme = activeTheme();
setStudioLights(initTheme.key, initTheme.rim);

// --- Settings Sheet UI ---
const gearBtn = document.getElementById("gear-btn");
const sheet = document.getElementById("settings-sheet");
const backdrop = document.getElementById("settings-backdrop");
const closeBtn = document.getElementById("settings-close");

const skinRow = document.getElementById("skin-row");
const themeGrid = document.getElementById("theme-grid");
const boobsButtons = [...document.querySelectorAll("[data-boobs]")];
const bootyButtons = [...document.querySelectorAll("[data-booty]")];
const patternGrid = document.getElementById("pattern-grid");
const finishGrid = document.getElementById("finish-grid");
const colorRow = document.getElementById("color-row");
const physButtons = [...document.querySelectorAll("[data-phys]")];
const areolaButtons = [...document.querySelectorAll("[data-areola]")];
const nipSizeButtons = [...document.querySelectorAll("[data-nip-size]")];
const nipLenButtons = [...document.querySelectorAll("[data-nip-len]")];
const lookGrid = document.getElementById("look-grid");
const zoomSlider = document.getElementById("zoom-slider");
const zoomLabel = document.getElementById("zoom-value");
const zoomOutBtn = document.getElementById("zoom-out");
const zoomResetBtn = document.getElementById("zoom-reset");
const zoomInBtn = document.getElementById("zoom-in");
const toggleBunnyTail = document.getElementById("opt-bunnytail");
const toggleSnow = document.getElementById("opt-snow");
const toggleSound = document.getElementById("opt-sound");
const soundRow = document.getElementById("row-sound");
const toggleVibrate = document.getElementById("opt-vibrate");
const toggleShimmy = document.getElementById("opt-shimmy");
const sensButtons = [...document.querySelectorAll("[data-sens]")];
const toggleCounters = document.getElementById("opt-counters");
const toggleFps = document.getElementById("opt-fps");
const countsSummary = document.getElementById("counts-summary");
const resetCountersBtn = document.getElementById("btn-reset-counts");

function setSheetOpen(open) {
  sheet.classList.toggle("open", open);
  backdrop.classList.toggle("open", open);
  gearBtn.classList.toggle("open", open);
  gearBtn.setAttribute("aria-expanded", String(open));
  sheet.setAttribute("aria-hidden", String(!open));
}

window.__handleBack = () => {
  if (sheet.classList.contains("open")) {
    setSheetOpen(false);
    return true;
  }
  return false;
};

gearBtn.addEventListener("click", () => setSheetOpen(!sheet.classList.contains("open")));
closeBtn.addEventListener("click", () => setSheetOpen(false));
backdrop.addEventListener("click", () => setSheetOpen(false));

// 0. Live Settings Window Transparency Slider
const opacitySlider = document.getElementById("panel-opacity-slider");
const opacityValue = document.getElementById("panel-opacity-value");
const opacityPresets = [...document.querySelectorAll("[data-panel-opacity]")];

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
    opacityValue.textContent = pct === 0 ? "Transparent" : pct === 100 ? "Deckend" : `${pct}%`;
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
for (const btn of opacityPresets) {
  btn.addEventListener("click", () => {
    settings.panelOpacity = Number(btn.dataset.panelOpacity);
    applyPanelOpacity(settings.panelOpacity);
    saveSettings();
  });
}
applyPanelOpacity(settings.panelOpacity);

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
syncSeasonBannerUI();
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

function syncSeasonBannerUI() {
  if (toggleAutoSeason) toggleAutoSeason.checked = Boolean(settings.autoSeason);
  if (autoSeasonBadge) {
    const ev = activeSeasonEvent;
    autoSeasonBadge.textContent = settings.autoSeason
      ? `Aktiv: ${ev.label} (${ev.range})`
      : `Manuell · Heute wäre: ${ev.label}`;
  }
}

if (toggleAutoSeason) {
  toggleAutoSeason.addEventListener("change", () => {
    settings.autoSeason = toggleAutoSeason.checked;
    if (settings.autoSeason) {
      applyAutoSeasonIfEnabled(false);
      if (toggleSnow) toggleSnow.checked = settings.snow;
      if (toggleBunnyTail) toggleBunnyTail.checked = settings.bunnyTail;
      syncThemeButtons();
      syncColorSwatches();
      syncPatternButtons();
      syncFinishButtons();
      applyAllAppearance();
    }
    saveSettings();
    syncSeasonBannerUI();
  });
}

// Re-check calendar automatically on tab resume or every hour (e.g. midnight Dec 27 -> Dec 28 Silvester switch!)
function checkSeasonTick() {
  const prev = activeSeasonEvent?.id;
  activeSeasonEvent = detectSeasonEvent(new Date());
  if (settings.autoSeason && activeSeasonEvent.id !== prev) {
    applyThemePreset(activeSeasonEvent.theme);
    if (toggleSnow) toggleSnow.checked = settings.snow;
    if (toggleBunnyTail) toggleBunnyTail.checked = settings.bunnyTail;
    syncThemeButtons();
    syncColorSwatches();
    syncPatternButtons();
    syncFinishButtons();
    applyAllAppearance();
  }
  syncSeasonBannerUI();
}
addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") checkSeasonTick();
});
setInterval(checkSeasonTick, 60 * 60 * 1000);

// 2. 20 Seasons, Holidays & Costumes
const themeButtons = [];
for (const [key, cfg] of Object.entries(THEMES)) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "mode-chip";
  b.dataset.theme = key;
  b.textContent = cfg.label;
  b.addEventListener("click", () => {
    settings.autoSeason = false;
    applyThemePreset(key);
    toggleSnow.checked = settings.snow;
    toggleBunnyTail.checked = settings.bunnyTail;
    saveSettings();
    syncSeasonBannerUI();
    syncThemeButtons();
    syncColorSwatches();
    syncPatternButtons();
    syncFinishButtons();
    applyAllAppearance();
  });
  themeGrid.appendChild(b);
  themeButtons.push(b);
}
function syncThemeButtons() {
  for (const b of themeButtons) b.classList.toggle("active", b.dataset.theme === settings.theme);
}

// 3. Boobs & Booty Cuts (8 each!)
function syncCutButtons() {
  for (const b of boobsButtons) b.classList.toggle("active", b.dataset.boobs === settings.boobsCut);
  for (const b of bootyButtons) b.classList.toggle("active", b.dataset.booty === settings.bootyCut);
}
for (const b of boobsButtons) {
  b.addEventListener("click", () => {
    settings.boobsCut = b.dataset.boobs;
    saveSettings();
    syncCutButtons();
    applyAllAppearance();
  });
}
for (const b of bootyButtons) {
  b.addEventListener("click", () => {
    settings.bootyCut = b.dataset.booty;
    saveSettings();
    syncCutButtons();
    applyAllAppearance();
  });
}

// 4. 12 Procedural Patterns
const patternButtons = [];
for (const [key, label] of Object.entries(PATTERNS)) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "mode-chip";
  b.dataset.pattern = key;
  b.textContent = label;
  b.addEventListener("click", () => {
    settings.pattern = key;
    saveSettings();
    syncPatternButtons();
    applyAllAppearance();
  });
  patternGrid.appendChild(b);
  patternButtons.push(b);
}
function syncPatternButtons() {
  for (const b of patternButtons) b.classList.toggle("active", b.dataset.pattern === settings.pattern);
}

// 5. 8 Fabric Finishes (including translucent Lace & Fishnet, Latex, Glitter)
const finishButtons = [];
for (const [key, label] of Object.entries(FINISHES)) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "mode-chip";
  b.dataset.finish = key;
  b.textContent = label;
  b.addEventListener("click", () => {
    settings.finish = key;
    saveSettings();
    syncFinishButtons();
    applyAllAppearance();
  });
  finishGrid.appendChild(b);
  finishButtons.push(b);
}
function syncFinishButtons() {
  for (const b of finishButtons) b.classList.toggle("active", b.dataset.finish === settings.finish);
}

// 6. 10 Fabric Color Swatches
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
    applyAllAppearance();
  });
  colorRow.appendChild(b);
  swatchButtons.push(b);
}
function syncColorSwatches() {
  for (const b of swatchButtons) b.classList.toggle("active", b.dataset.color === settings.color);
}

// 7. Physics Profile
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

// 7b. Dynamic Breast & Booty Size Sliders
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

function syncSizeUI() {
  const bPct = Math.round(settings.breastSize * 100);
  if (breastSizeSlider) breastSizeSlider.value = String(bPct);
  if (breastSizeValue) breastSizeValue.textContent = `${bPct}%`;
  const rPct = Math.round(settings.bootySize * 100);
  if (bootySizeSlider) bootySizeSlider.value = String(rPct);
  if (bootySizeValue) bootySizeValue.textContent = `${rPct}%`;
}

function applyBreastSize(val, persist = false) {
  settings.breastSize = clampFigureSize("front", val);
  setFigureSize("front", settings.breastSize, persist);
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

// 8. Breast / Nipple Anatomy Customization
function syncAnatomyButtons() {
  for (const b of areolaButtons) b.classList.toggle("active", b.dataset.areola === settings.areolaSize);
  for (const b of nipSizeButtons) b.classList.toggle("active", b.dataset.nipSize === settings.nippleSize);
  for (const b of nipLenButtons) b.classList.toggle("active", b.dataset.nipLen === settings.nippleLength);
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
    refreshAnatomy(settings, isStudio());
  });
}

// 9. Extra Shader Looks
let lookButtons = [];
function buildLookGrid() {
  if (!modes || !lookGrid) return;
  lookGrid.innerHTML = "";
  lookButtons = [];
  for (const item of modes.getLookLabels()) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "mode-chip";
    b.textContent = item.label;
    b.dataset.mode = String(item.index);
    b.addEventListener("click", () => modes.setLookMode(item.index));
    lookGrid.appendChild(b);
    lookButtons.push(b);
  }
  syncLookButtons(modes.getLookMode());
}
function syncLookButtons(activeMode) {
  for (const b of lookButtons) b.classList.toggle("active", Number(b.dataset.mode) === activeMode);
}

// 10. Zoom & Quick HUD Controls (Bottom-Right Sound / Zoom - / Zoom +)
const quickSoundBtn = document.getElementById("quick-sound-btn");
const quickSoundIcoOn = document.getElementById("quick-sound-ico-on");
const quickSoundIcoOff = document.getElementById("quick-sound-ico-off");
const quickZoomOutBtn = document.getElementById("quick-zoom-out");
const quickZoomInBtn = document.getElementById("quick-zoom-in");

function syncZoomUI(val) {
  zoomSlider.value = String(val.toFixed(2));
  zoomLabel.textContent = `${Math.round(val * 100)}%`;
}
zoomSlider.addEventListener("input", () => { setZoom(Number(zoomSlider.value)); syncZoomUI(getZoom()); });
zoomOutBtn.addEventListener("click", () => { setZoom(getZoom() - 0.3); syncZoomUI(getZoom()); });
zoomResetBtn.addEventListener("click", () => { setZoom(1); syncZoomUI(getZoom()); });
zoomInBtn.addEventListener("click", () => { setZoom(getZoom() + 0.3); syncZoomUI(getZoom()); });
quickZoomOutBtn?.addEventListener("click", () => { setZoom(getZoom() - 0.28); syncZoomUI(getZoom()); });
quickZoomInBtn?.addEventListener("click", () => { setZoom(getZoom() + 0.28); syncZoomUI(getZoom()); });

// 11. Options & Sensor
toggleBunnyTail.checked = settings.bunnyTail;
toggleBunnyTail.addEventListener("change", () => {
  settings.bunnyTail = toggleBunnyTail.checked;
  saveSettings();
  refreshAnatomy(settings, isStudio());
});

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
    quickSoundBtn.title = on ? "Ton ausschalten" : "Ton einschalten";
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

// 12. Online / Offline Mode & 24h Country Race (Switch left of Gear + Settings Box)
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
    onlineToggleLabel.textContent = on ? (connState === "error" ? "Offline!" : "Online") : "Offline";
  }
  if (onlineStatusTxt && msg) {
    onlineStatusTxt.textContent = msg;
  }
  if (onlineServerInput && document.activeElement !== onlineServerInput) {
    const pIdx = location.pathname.lastIndexOf("/");
    const baseDir = pIdx >= 0 ? location.pathname.slice(0, pIdx + 1) : "/";
    onlineServerInput.value = HOSTED_WEB ? `${location.origin}${baseDir}race.php` : (settings.onlineServer || DEFAULT_ONLINE_SERVER);
  }
  if (onlineServerDetails && HOSTED_WEB) {
    onlineServerDetails.hidden = true;
  }
}

onOnlineStatusChange(({ state, message }) => {
  syncOnlineControls(state, message);
});

function setOnlineMode(nextOn) {
  settings.onlineMode = Boolean(nextOn);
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

syncOnlineControls();
configureOnlineRace({ active: settings.onlineMode, url: settings.onlineServer });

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

toggleCounters.checked = settings.showCounters;
toggleCounters.addEventListener("change", () => {
  settings.showCounters = toggleCounters.checked;
  saveSettings();
  setCountersVisible(settings.showCounters);
});

toggleFps.checked = settings.showFps;
toggleFps.addEventListener("change", () => {
  settings.showFps = toggleFps.checked;
  saveSettings();
  setFpsVisible(settings.showFps);
});

onCountsChange((localB, localJ) => {
  if (countsSummary) {
    countsSummary.textContent = `Lokal gespeichert: ${localB.toLocaleString("de-DE")} Boinks · ${localJ.toLocaleString("de-DE")} Jiggles`;
  }
});

resetCountersBtn.addEventListener("click", () => {
  resetCounts();
});

syncSkinSwatches();
syncSeasonBannerUI();
syncThemeButtons();
syncCutButtons();
syncPatternButtons();
syncFinishButtons();
syncColorSwatches();
syncPhysButtons();
syncSizeUI();
syncAnatomyButtons();
syncSensButtons();
syncZoomUI(getZoom());
initUpdater();

// Load initial figure and extra shader looks
const params = new URLSearchParams(location.search);
show(ORDER.find((entry) => entry.query && params.has(entry.query)) ?? ORDER[0]);

import("./modes.js").then((module) => {
  modes = module;
  modes.onModeChange((modeIndex) => {
    syncLookButtons(modeIndex);
    syncSceneDecorations();
  });
  buildLookGrid();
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
});

let last = performance.now();
renderer.setAnimationLoop((now) => {
  const elapsed = Math.max(0, (now - last) / 1000), dt = Math.min(elapsed, MAX_FRAME_S);
  last = now;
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
    fall(dt);
  }
  modes?.updateLook(elapsed);
  renderer.render(scene, camera);
  countFrame();
});
