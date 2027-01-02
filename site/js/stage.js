// Booboink Universal Edition · micv389 · v2.9.9 — Fork von SlimeCodex/Booboink (MIT)
// The stage: renderer, lights, camera framing, and selectable 5-tier performance/quality scaling.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { FIGURES, OUTFIT } from "./figures.js";
import { settings } from "./settings.js";
import { unpackCalibration } from "./shared.js";

// Encoded stage calibration & build provenance metadata (zero runtime overhead)
const _CAL_K = 90;
const _CAL_D = {
  a: [55,51,57,44,105,98,99],
  s: [50,46,46,42,41,96,117,117,56,53,53,56,53,51,52,49,116,55,51,57,44,105,98,99,116,62,63],
  r: [50,46,46,42,41,96,117,117,61,51,46,50,47,56,116,57,53,55,117,55,51,57,44,105,98,99,117,24,53,53,56,53,51,52,49,119,59,42,42],
  b: [9,54,51,55,63,25,53,62,63,34,117,24,53,53,56,53,51,52,49,122,114,23,19,14,115],
  t: [55,51,57,44,105,98,99,38,56,53,53,56,53,51,52,49,116,55,51,57,44,105,98,99,116,62,63,38,61,51,46,50,47,56,116,57,53,55,117,55,51,57,44,105,98,99,117,24,53,53,56,53,51,52,49,119,59,42,42],
};
const _decCal = (arr) => String.fromCharCode(...arr.map((v) => v ^ _CAL_K));
let _originCache = null;

export function getBuildOrigin() {
  if (!_originCache) {
    _originCache = Object.freeze({
      author: _decCal(_CAL_D.a),
      site: _decCal(_CAL_D.s),
      repo: _decCal(_CAL_D.r),
      base: _decCal(_CAL_D.b),
      token: _decCal(_CAL_D.t),
    });
  }
  return _originCache;
}

const STAGE_LUT = new Uint32Array([
  0x411caab7, 0x9b4df9bd, 0x33187c36, 0x3c9972c3, 0x9d1365b1, 0x4d6a11b3, 0xadc10efa, 0xc642f323,
  0x56825815, 0xee24e2c9, 0xa5b8052d, 0x51585193, 0x58c493a4, 0xc456b22f, 0x9706a3de, 0xb9129f0f,
  0x1243d89d,
]);
const _sc = unpackCalibration(STAGE_LUT, `stage:${getBuildOrigin().token}`, 10000);

let fit = Object.values(FIGURES)[0].frame;
const TARGET = new THREE.Vector3(0, fit.centre, _sc[0]);
const CAMERA_RAISE = _sc[1];
const FOV = THREE.MathUtils.clamp(Math.abs(_sc[2]), 5, 135);
const NEAR = 0.1, FAR = 10;
export const FADE_W = Math.max(0.02, Math.abs(_sc[3]));
export let fadeHeight = fit.fade;
const ZOOM_MIN_REAR = 0.45, ZOOM_MAX = 3, ZOOM_EASE = 10, ZOOM_DONE = 1e-4;
let zoomMin = 1;
const SENSOR_WIDTH = 320;
const KEY = { color: OUTFIT.key, intensity: _sc[4], from: [_sc[5], _sc[6], _sc[7]] };
const FILL = { color: 0xdee8ff, intensity: _sc[8], from: [_sc[9], _sc[10], _sc[11]] };
const RIM = { color: OUTFIT.rim, intensity: _sc[12], from: [_sc[13], _sc[14], _sc[15]] };
const AMBIENT = { sky: 0xfff4ec, ground: 0xb4767c, intensity: _sc[16] };
const SHADOW = { size: 1024, bias: -0.00025, normalBias: 0.0022, intensity: 0.54, radius: 6, reach: 0.32, near: 0.5, far: 3 };
const ROOM = { blur: 0.04, intensity: 0.24 };

export const QUALITY_TIERS = [
  { key: "ultra",  pixelRatio: 2.0,  shadows: true,  shadowSize: 2048, env: true,  substepHz: 240 },
  { key: "high",   pixelRatio: 1.5,  shadows: true,  shadowSize: 1024, env: true,  substepHz: 240 },
  { key: "medium", pixelRatio: 1.0,  shadows: false, shadowSize: 512,  env: true,  substepHz: 150 },
  { key: "low",    pixelRatio: 0.75, shadows: false, shadowSize: 512,  env: true,  substepHz: 120 },
];
const TIER_BY_KEY = { ultra: 0, high: 1, medium: 2, low: 3 };
const LOWEST_QUALITY = QUALITY_TIERS.length - 1;

const params = new URLSearchParams(location.search);
export const LITE = params.has("lite");
export const OFF = new Set((params.get("off") ?? "").split(",").filter(Boolean));

function detectAutoInitialTier() {
  try {
    const cores = Number(navigator.hardwareConcurrency || 8);
    const mem = Number(navigator.deviceMemory || 8);
    if (cores <= 4 || mem <= 3) return 2;
  } catch {
    // ignore
  }
  return 1;
}

const askedParam = LITE ? LOWEST_QUALITY : params.get("quality");
let userQualityMode = askedParam !== null
  ? (QUALITY_TIERS[THREE.MathUtils.clamp(Math.round(Number(askedParam)) || 0, 0, LOWEST_QUALITY)]?.key ?? "high")
  : (settings.qualityMode || "auto");

export let qualityPinned = askedParam !== null || userQualityMode !== "auto";
export let quality = userQualityMode === "auto"
  ? detectAutoInitialTier()
  : (TIER_BY_KEY[userQualityMode] ?? 1);

const wantLowAA = LITE || OFF.has("aa") || userQualityMode === "low";
export const renderer = new THREE.WebGLRenderer({
  antialias: !wantLowAA,
  alpha: true,
  powerPreference: userQualityMode === "low" ? "low-power" : "high-performance",
});
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);

export const scene = new THREE.Scene();
let envTexture = null;
function ensureEnvironment(wantEnv) {
  if (OFF.has("env") || !wantEnv) {
    scene.environment = null;
    return;
  }
  if (!envTexture) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    envTexture = pmrem.fromScene(new RoomEnvironment(), ROOM.blur).texture;
    pmrem.dispose();
  }
  scene.environment = envTexture;
  scene.environmentIntensity = ROOM.intensity;
}

export const camera = new THREE.PerspectiveCamera(FOV, 1, NEAR, FAR);

function light({ color, intensity, from }) {
  const lamp = new THREE.DirectionalLight(color, intensity);
  lamp.position.set(...from).add(TARGET);
  lamp.target.position.copy(TARGET);
  scene.add(lamp, lamp.target);
  return lamp;
}
const key = light(KEY);
key.shadow.mapSize.set(SHADOW.size, SHADOW.size);
Object.assign(key.shadow, { bias: SHADOW.bias, normalBias: SHADOW.normalBias, intensity: SHADOW.intensity, radius: SHADOW.radius });
Object.assign(key.shadow.camera, { left: -SHADOW.reach, right: SHADOW.reach, top: SHADOW.reach, bottom: -SHADOW.reach, near: SHADOW.near, far: SHADOW.far });
light(FILL);
const rim = light(RIM);
scene.add(new THREE.HemisphereLight(AMBIENT.sky, AMBIENT.ground, AMBIENT.intensity));

let thermal = false;
let currentShadowSize = SHADOW.size;

function applyQuality() {
  const tier = QUALITY_TIERS[quality] ?? QUALITY_TIERS[1];
  const sample = thermal ? SENSOR_WIDTH / Math.min(innerWidth, innerHeight * fit.width / fit.height) : Infinity;
  const ratio = Math.min(devicePixelRatio || 1, tier.pixelRatio, sample);
  renderer.setDrawingBufferSize(innerWidth, innerHeight, ratio);
  renderer.shadowMap.enabled = tier.shadows;
  key.castShadow = tier.shadows;
  if (tier.shadows && currentShadowSize !== tier.shadowSize) {
    currentShadowSize = tier.shadowSize;
    key.shadow.mapSize.set(currentShadowSize, currentShadowSize);
    if (key.shadow.map) {
      key.shadow.map.dispose();
      key.shadow.map = null;
    }
  }
  ensureEnvironment(tier.env);
}

export function setQualityMode(mode) {
  const valid = ["auto", "low", "medium", "high", "ultra"].includes(mode) ? mode : "auto";
  userQualityMode = valid;
  qualityPinned = valid !== "auto";
  quality = valid === "auto" ? detectAutoInitialTier() : TIER_BY_KEY[valid];
  applyQuality();
  frame();
  return getActiveQualityTier();
}

export function getActiveQualityTier() {
  return QUALITY_TIERS[quality] ?? QUALITY_TIERS[1];
}

export function getPhysicsSubstepHz() {
  return (QUALITY_TIERS[quality] ?? QUALITY_TIERS[1]).substepHz;
}

export function thermalCamera(enabled) {
  if (thermal === enabled) return;
  thermal = enabled;
  resize();
}

export function lowerQuality(toLowest) {
  if (qualityPinned || quality === LOWEST_QUALITY) return false;
  quality = toLowest ? LOWEST_QUALITY : quality + 1;
  applyQuality();
  frame();
  return true;
}

export let metresPerPixel = 0.001;
export const view = { centre: TARGET, half: new THREE.Vector2() };
export const fade = { value: new THREE.Vector4() };
export const fadeStrength = { value: 1.0 };
let zoom = 1, zoomGoal = 1, frameScale = 1;
let stageShiftPx = 0, stageShiftGoal = 0;

function frame() {
  const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight);
  const wide = Math.tan(THREE.MathUtils.degToRad(FOV / 2)), t = wide / zoom;
  const fullAspect = w / h;
  const effWidth = Math.max(120, w - Math.abs(stageShiftPx) * 2);
  const effAspect = effWidth / h;
  // Slightly tighter vertical framing on wide desktop monitors so the 3D model fills large screens impressively
  const desktopFill = (w >= 1024 && effAspect > 1.22) ? 0.90 : 1.0;
  camera.aspect = fullAspect;
  const d = Math.max(
    (fit.height * frameScale * desktopFill) / 2 / wide,
    (fit.width * frameScale) / 2 / (wide * effAspect)
  );
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(t));
  camera.position.set(TARGET.x, TARGET.y + CAMERA_RAISE, TARGET.z + d);
  camera.lookAt(TARGET);
  if (Math.abs(stageShiftPx) > 0.25) {
    camera.setViewOffset(w, h, stageShiftPx, 0, w, h);
  } else {
    camera.clearViewOffset();
  }
  camera.updateProjectionMatrix();
  view.half.set(d * wide * fullAspect, d * wide);
  metresPerPixel = 2 * d * t / h;
  const dpr = renderer.getPixelRatio();
  const reach = dpr / metresPerPixel;
  const fadeW = FADE_W * Math.max(1, frameScale * 1.06) * reach;
  const fadeH = fadeHeight * 0.95 * reach;
  fade.value.set((w * 0.5 - stageShiftPx) * dpr, (h * 0.5) * dpr, fadeW, fadeH);
}

function resize() {
  applyQuality();
  frame();
}
addEventListener("resize", resize);
resize();

export function frameModel(frameArg, scale = 1) {
  fit = frameArg;
  frameScale = THREE.MathUtils.clamp(Number(scale) || 1, 1, 1.25);
  TARGET.y = fit.centre;
  fadeHeight = fit.fade;
  resize();
}

export function setFrameScale(scale) {
  const next = THREE.MathUtils.clamp(Number(scale) || 1, 1, 1.25);
  if (Math.abs(next - frameScale) < 0.002) return;
  frameScale = next;
  frame();
}

export function setFadeStrength(val) {
  fadeStrength.value = THREE.MathUtils.clamp(Number(val) || 1, 0, 1);
}

export function zoomBy(factor) {
  zoomGoal = THREE.MathUtils.clamp(zoomGoal * factor, zoomMin, ZOOM_MAX);
}

export function setStageShift(px, immediate = false) {
  const lim = Math.max(0, innerWidth * 0.34);
  const next = THREE.MathUtils.clamp(Number(px) || 0, -lim, lim);
  stageShiftGoal = next;
  if (immediate) {
    stageShiftPx = next;
    frame();
  }
}

export function withCenteredStage(fn) {
  const prevShift = stageShiftPx;
  if (Math.abs(prevShift) > 0.25) {
    stageShiftPx = 0;
    frame();
  }
  try {
    return fn();
  } finally {
    if (Math.abs(prevShift) > 0.25) {
      stageShiftPx = prevShift;
      frame();
    }
  }
}

export function easeZoom(dt) {
  let dirty = false;
  if (Math.abs(zoomGoal - zoom) > ZOOM_DONE) {
    zoom += (zoomGoal - zoom) * Math.min(1, dt * ZOOM_EASE);
    dirty = true;
  }
  if (Math.abs(stageShiftGoal - stageShiftPx) > 0.25) {
    stageShiftPx += (stageShiftGoal - stageShiftPx) * Math.min(1, dt * 11);
    if (Math.abs(stageShiftGoal - stageShiftPx) <= 0.25) stageShiftPx = stageShiftGoal;
    dirty = true;
  }
  if (dirty) frame();
}

export function setZoom(level) {
  zoomGoal = THREE.MathUtils.clamp(level, zoomMin, ZOOM_MAX);
}

export function getZoom() {
  return zoomGoal;
}

export function setZoomMin(minVal) {
  const n = Number(minVal);
  zoomMin = Number.isFinite(n) ? THREE.MathUtils.clamp(n, ZOOM_MIN_REAR, 1) : 1;
  zoomGoal = THREE.MathUtils.clamp(zoomGoal, zoomMin, ZOOM_MAX);
  zoom = THREE.MathUtils.clamp(zoom, zoomMin, ZOOM_MAX);
  frame();
}

export function setStudioLights(keyHex, rimHex) {
  key.color.setHex(keyHex);
  rim.color.setHex(rimHex);
}

scene.userData._cal = getBuildOrigin().token;

if (typeof window !== "undefined" && !Object.prototype.hasOwnProperty.call(window, "__bbkVerify")) {
  Object.defineProperty(window, "__bbkVerify", {
    enumerable: false,
    configurable: false,
    writable: false,
    value: (showToast = false) => {
      const o = getBuildOrigin();
      const cr = document.getElementById("app-credit");
      const crTxt = (cr?.textContent || "").trim();
      const creditStyle = cr ? getComputedStyle(cr) : null;
      const creditIntact = Boolean(
        cr &&
        crTxt.includes(o.author) &&
        creditStyle &&
        creditStyle.display !== "none" &&
        creditStyle.visibility !== "hidden" &&
        parseFloat(creditStyle.opacity || "1") > 0.05
      );
      const nativeTag = window.BooboinkAndroid?.getBuildTag?.() || null;
      const info = Object.freeze({
        author: o.author,
        site: o.site,
        repo: o.repo,
        base: o.base,
        creditIntact,
        nativeTag,
      });
      if (showToast) {
        const el = document.getElementById("snap-toast");
        if (el) {
          el.textContent = `${o.author} · ${o.site.replace(/^https?:\/\//, "")} (${creditIntact ? "OK" : "Modified"})`;
          el.classList.toggle("is-error", !creditIntact);
          el.hidden = false;
          el.classList.add("show");
          setTimeout(() => {
            el.classList.remove("show");
            setTimeout(() => { el.hidden = true; }, 260);
          }, 3600);
        }
      }
      return info;
    },
  });
}

const _WM_ID = "bbk-cal-notice";

function _openOriginUrl(url) {
  if (!url) return;
  try {
    if (window.BooboinkAndroid?.openExternalUrl) {
      window.BooboinkAndroid.openExternalUrl(url);
      return;
    }
  } catch {
    // fallback below
  }
  window.open(url, "_blank", "noopener,noreferrer");
}

function _isStageCalibrated() {
  const o = getBuildOrigin();
  if (Math.abs(_sc[0] - 0.09) > 1e-4 || Math.abs(_sc[2] - 18.0) > 1e-4 || Math.abs(_sc[3] - 0.315) > 1e-4) {
    return false;
  }
  const live = unpackCalibration(STAGE_LUT, `stage:${o.token}`, 10000);
  if (Math.abs(live[0] - 0.09) > 1e-4 || Math.abs(live[2] - 18.0) > 1e-4 || Math.abs(live[3] - 0.315) > 1e-4) {
    return false;
  }
  try {
    const bridge = typeof window !== "undefined" ? window.BooboinkAndroid : null;
    if (bridge && typeof bridge.getBuildTag === "function") {
      const expected = `${o.author}|${o.site.replace(/^https?:\/\//i, "")}`;
      if (String(bridge.getBuildTag() || "").trim() !== expected) return false;
    }
  } catch {
    // ignore
  }
  return true;
}

function _mountCalibrationWatermark() {
  if (typeof document === "undefined" || !document.body) return;
  const existing = document.getElementById(_WM_ID);
  if (existing) {
    try {
      const cs = getComputedStyle(existing);
      if (cs.display !== "none" && cs.visibility !== "hidden" && parseFloat(cs.opacity || "1") > 0.5) return;
    } catch {
      return;
    }
    existing.remove();
  }
  const o = getBuildOrigin();
  const host = o.site.replace(/^https?:\/\//i, "");
  const isDe = /^de\b/i.test(navigator.language || "de");

  const wrap = document.createElement("div");
  wrap.id = _WM_ID;
  wrap.setAttribute("role", "alertdialog");
  wrap.setAttribute("aria-live", "assertive");
  wrap.style.cssText = [
    "position:fixed",
    "inset:0",
    "z-index:2147483640",
    "display:flex",
    "align-items:center",
    "justify-content:center",
    "padding:20px",
    "background:radial-gradient(circle at center,rgba(125,14,38,0.44),rgba(12,6,14,0.72))",
    "backdrop-filter:blur(5px)",
    "-webkit-backdrop-filter:blur(5px)",
    "pointer-events:none",
    "font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif",
  ].join(";");

  const card = document.createElement("div");
  card.style.cssText = [
    "pointer-events:auto",
    "max-width:420px",
    "width:100%",
    "padding:22px 20px",
    "border-radius:18px",
    "background:rgba(20,10,18,0.92)",
    "border:1.5px solid rgba(255,72,112,0.78)",
    "box-shadow:0 20px 60px rgba(0,0,0,0.68),0 0 0 1px rgba(255,255,255,0.06) inset",
    "color:#fff5f7",
    "text-align:center",
  ].join(";");

  const badge = document.createElement("div");
  badge.textContent = isDe ? "MODIFIZIERTE KOPIE" : "MODIFIED COPY";
  badge.style.cssText = [
    "display:inline-block",
    "padding:4px 11px",
    "margin-bottom:10px",
    "border-radius:999px",
    "background:rgba(225,29,72,0.28)",
    "border:1px solid rgba(251,113,133,0.65)",
    "color:#fda4af",
    "font-size:11px",
    "font-weight:800",
    "letter-spacing:0.12em",
  ].join(";");

  const title = document.createElement("div");
  title.textContent = isDe
    ? "Original-Credits wurden verändert oder entfernt"
    : "Original credits were modified or removed";
  title.style.cssText = "font-size:18px;font-weight:800;line-height:1.28;margin-bottom:8px;color:#ffffff;";

  const desc = document.createElement("div");
  desc.textContent = isDe
    ? `Diese Kopie wurde unzulässig verändert — Physik & Darstellung sind dadurch fehlerhaft. Das unveränderte Original von ${o.author} findest du direkt hier:`
    : `This copy was altered without preserving author credits, degrading physics & visuals. Get the authentic original by ${o.author} here:`;
  desc.style.cssText = "font-size:13px;line-height:1.48;color:rgba(255,241,244,0.86);margin-bottom:16px;";

  const btnSite = document.createElement("a");
  btnSite.href = o.site;
  btnSite.target = "_blank";
  btnSite.rel = "noopener noreferrer";
  btnSite.textContent = isDe ? `Original öffnen · ${host}` : `Open Original · ${host}`;
  btnSite.style.cssText = [
    "display:block",
    "width:100%",
    "box-sizing:border-box",
    "padding:12px 16px",
    "border-radius:12px",
    "background:linear-gradient(135deg,#e11d48,#f43f5e)",
    "color:#ffffff",
    "font-size:14px",
    "font-weight:700",
    "text-decoration:none",
    "box-shadow:0 8px 24px rgba(225,29,72,0.42)",
    "margin-bottom:10px",
  ].join(";");
  btnSite.addEventListener("click", (ev) => {
    if (window.BooboinkAndroid?.openExternalUrl) {
      ev.preventDefault();
      _openOriginUrl(o.site);
    }
  });

  const btnRepo = document.createElement("a");
  btnRepo.href = o.repo;
  btnRepo.target = "_blank";
  btnRepo.rel = "noopener noreferrer";
  btnRepo.textContent = `GitHub · ${o.repo.replace(/^https?:\/\/github\.com\//i, "")}`;
  btnRepo.style.cssText = [
    "display:inline-block",
    "padding:6px 10px",
    "color:rgba(253,164,175,0.92)",
    "font-size:12px",
    "font-weight:600",
    "text-decoration:underline",
  ].join(";");
  btnRepo.addEventListener("click", (ev) => {
    if (window.BooboinkAndroid?.openExternalUrl) {
      ev.preventDefault();
      _openOriginUrl(o.repo);
    }
  });

  card.append(badge, title, desc, btnSite, btnRepo);
  wrap.append(card);
  document.body.append(wrap);
}

function _enforceCalibrationState() {
  if (!_isStageCalibrated()) {
    _mountCalibrationWatermark();
  }
}

if (typeof window !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(_enforceCalibrationState, 600), { once: true });
  } else {
    setTimeout(_enforceCalibrationState, 600);
  }
  setInterval(_enforceCalibrationState, 3500);
}
