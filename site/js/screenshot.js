// Booboink Universal Edition · micv389 · v2.8.9 — Fork von SlimeCodex/Booboink (MIT)
// Instant composite PNG screenshot capture (Background + Live 3D WebGL frame) with direct download
// on Web/Desktop and native MediaStore gallery export on Android WebView.
import { getBackgroundCanvas, paintBackdrop } from "./backgrounds.js";
import { t } from "./i18n.js";
import { withCenteredStage } from "./stage.js";

let toastTimer = null;

function showSnapToast(msg, ok = true) {
  const el = document.getElementById("snap-toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle("is-error", !ok);
  el.hidden = false;
  el.classList.add("show");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove("show");
    toastTimer = setTimeout(() => { el.hidden = true; }, 260);
  }, 2400);
}

function triggerShutterFlash() {
  const fl = document.getElementById("flash-overlay");
  if (!fl) return;
  fl.classList.remove("active");
  void fl.offsetWidth;
  fl.classList.add("active");
  setTimeout(() => fl.classList.remove("active"), 260);
}

function buildFilename(figKey) {
  const d = new Date();
  const p2 = (n) => String(n).padStart(2, "0");
  const stamp = `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}`;
  return `booboink-${figKey || "studio"}-${stamp}.png`;
}

export async function captureScreenshot({ renderer, scene, camera, backgroundKey = "studio", figureKey = "front" }) {
  try {
    triggerShutterFlash();
    withCenteredStage(() => renderer.render(scene, camera));
    const glCanvas = renderer.domElement;
    const w = glCanvas.width || innerWidth;
    const h = glCanvas.height || innerHeight;

    const out = document.createElement("canvas");
    out.width = w;
    out.height = h;
    const ctx = out.getContext("2d");
    if (!ctx) throw new Error("2D context unavailable");

    const bgCanvas = getBackgroundCanvas();
    if (backgroundKey !== "studio" && bgCanvas && !bgCanvas.hidden && bgCanvas.width > 0) {
      ctx.drawImage(bgCanvas, 0, 0, w, h);
    } else {
      paintBackdrop(out, "studio");
    }
    ctx.drawImage(glCanvas, 0, 0, w, h);

    const filename = buildFilename(figureKey);
    const dataUrl = out.toDataURL("image/png");

    const bridge = window.BooboinkAndroid;
    if (bridge?.saveScreenshot) {
      const saved = bridge.saveScreenshot(dataUrl, filename);
      if (saved) {
        showSnapToast(t("snapSaved", filename), true);
        return true;
      }
    }

    const blob = await new Promise((resolve) => out.toBlob(resolve, "image/png"));
    if (blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } else {
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }

    showSnapToast(t("snapSaved", filename), true);
    return true;
  } catch (err) {
    console.warn("Screenshot failed", err);
    showSnapToast(t("snapError"), false);
    return false;
  }
}
