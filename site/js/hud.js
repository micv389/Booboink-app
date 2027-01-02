// Booboink Universal Edition · micv389 · v3.0.6 — Fork von SlimeCodex/Booboink (MIT)
// Clean HUD: loading bar, persistent system-aware hint, and FPS badge.
import { onLangChange, t } from "./i18n.js";
import { sensor } from "./input.js";
import { settings } from "./settings.js";
import { LITE, OFF, lowerQuality, quality, qualityPinned, renderer, zoomBy } from "./stage.js";
import { words } from "./words.js";

const WHEEL_GAIN = 0.001;
const SLOW_FPS = 20, CRAWL_FPS = 8, SLOW_SECONDS = 3, SETTLE_MS = 3000, RELOAD_AFTER_MS = 1500;
const DEBUG = location.search.includes("debug");

const hint = document.getElementById("hint"), fps = document.getElementById("fps");
const loading = document.getElementById("loading");

let frames = 0, seenEvents = 0, judgeFrom = Infinity, slowFor = 0, lost = 0;
let interacted = false;

export function detectHintKey() {
  const ua = navigator.userAgent || "";
  const isAndroidApp = typeof window.BooboinkAndroid !== "undefined";
  const isPhone = isAndroidApp || /iPhone|iPod|Android.*Mobile/i.test(ua);
  if (isPhone) return "hint";
  const isTablet = /iPad|Android/i.test(ua) || (navigator.maxTouchPoints > 1 && /Mac/i.test(ua));
  if (isTablet) return "hintTablet";
  const coarse = typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
  return coarse ? "hint" : "hintDesktop";
}

export function updateHintText() {
  if (!hint || DEBUG) return;
  hint.textContent = t(detectHintKey());
  hint.style.opacity = interacted ? "0.58" : "0.80";
}

onLangChange(updateHintText);
updateHintText();

export function setFpsVisible(visible) {
  if (fps) fps.hidden = !(DEBUG || visible);
}
setFpsVisible(settings.showFps);

function softenHint() {
  if (DEBUG || !hint || interacted) return;
  interacted = true;
  hint.style.opacity = "0.58";
}

export function countFrame() {
  frames++;
}

export function showLoading(fraction) {
  loading.firstElementChild.style.width = `${Math.min(fraction, 1) * 100}%`;
  loading.classList.toggle("done", fraction >= 1);
  if (fraction >= 1) {
    if (!DEBUG && hint) updateHintText();
    if (judgeFrom === Infinity) judgeFrom = performance.now() + SETTLE_MS;
  }
}

export function loadFailed() {
  loading.classList.add("done");
  if (hint) {
    hint.style.opacity = "1";
    hint.textContent = words.notLoaded;
  }
}

const WHEEL_UI_IGNORE = "#settings-sheet, #download-modal, #xxx-modal, #rear-setup-modal, #share-modal";
addEventListener("wheel", (e) => {
  if (e.target?.closest?.(WHEEL_UI_IGNORE)) return;
  zoomBy(Math.exp(-e.deltaY * WHEEL_GAIN));
  window.dispatchEvent(new CustomEvent("bbk-zoom"));
}, { passive: true });
addEventListener("pointerdown", () => softenHint(), { passive: true });

function goLite(why) {
  if (qualityPinned) return false;
  if (hint) {
    hint.style.opacity = "1";
    hint.textContent = why;
  }
  const lighter = new URLSearchParams(location.search);
  lighter.set("lite", "");
  setTimeout(() => location.replace(`?${lighter}`), RELOAD_AFTER_MS);
  return true;
}

renderer.domElement.addEventListener("webglcontextlost", () => {
  lost++;
  if (goLite(words.stopped)) return;
  if (hint) {
    hint.style.opacity = "1";
    hint.textContent = words.stoppedReload;
  }
});

const gl = renderer.getContext(), named = gl.getExtension("WEBGL_debug_renderer_info");
const gpu = named ? gl.getParameter(named.UNMASKED_RENDERER_WEBGL) : "unnamed gpu";
if (gl.isContextLost()) {
  lost++;
  loading.hidden = true;
  if (hint) {
    hint.style.opacity = "1";
    hint.textContent = words.notStarted;
  }
}

setInterval(() => {
  const rate = sensor.good - seenEvents, felt = sensor.felt, shown = frames;
  seenEvents = sensor.good;
  if (fps && (DEBUG || settings.showFps)) fps.textContent = `${shown} fps`;
  frames = 0;
  if (performance.now() > judgeFrom && document.visibilityState === "visible") {
    slowFor = shown < SLOW_FPS ? slowFor + 1 : 0;
    if (slowFor >= SLOW_SECONDS) {
      slowFor = 0;
      if (!lowerQuality(shown < CRAWL_FPS) && goLite(words.tooSlow)) {
        judgeFrom = Infinity;
      }
    }
  }
  if (DEBUG && hint) {
    const canvas = renderer.domElement, drawn = renderer.info.render;
    hint.style.opacity = "1";
    hint.textContent = `https ${isSecureContext} | permission ${sensor.permission} | events ${sensor.raw} raw, `
      + `${rate}/s good | x ${felt.x.toFixed(1)} y ${felt.y.toFixed(1)} z ${felt.z.toFixed(1)} | quality ${quality}`
      + `${LITE ? " lite" : qualityPinned ? " held" : ""} | ${canvas.width}x${canvas.height} | `
      + `${drawn.triangles} triangles in ${drawn.calls} calls | graphics lost ${lost} | `
      + `off ${[...OFF].join(",") || "nothing"} | ${gpu}`;
  }
}, 1000);
