// Booboink Universal Edition · micv389 · v2.9.7 — Fork von SlimeCodex/Booboink (MIT)
// Instant smart-cropped PNG screenshot capture (Background + Live 3D WebGL frame + minimalist
// box-free typography watermark matching the app's footer) for Web, Desktop & Android MediaStore.
import { paintCurrentBackdrop } from "./backgrounds.js";
import { t } from "./i18n.js";
import { fade, withCenteredStage } from "./stage.js";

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

function getLiveVersionTag() {
  try {
    const el = document.querySelector("[data-app-ver]");
    const txt = (el?.textContent || "").trim();
    if (txt) return txt.startsWith("v") ? txt : `v${txt}`;
  } catch {
    // ignore
  }
  return "v2.9.7";
}

function computeSmartCrop(w, h, withWatermark) {
  const fadeW = Number(fade?.value?.z) || 0;
  const fadeH = Number(fade?.value?.w) || 0;
  let cropW = w;
  let cropH = h;

  // Trim excessive vertical empty space on tall phones (e.g. 9:20 -> clean ~4:5 / 3:4 portrait card)
  if (h > w * 1.24) {
    const visH = fadeH > 20 ? Math.min(h, fadeH * 2.08) : Math.min(h, w * 0.86);
    const padFactor = withWatermark ? 1.54 : 1.26;
    const minRatio = withWatermark ? 1.24 : 1.06;
    const maxRatio = 1.50;
    const idealH = Math.max(w * minRatio, visH * padFactor);
    cropH = Math.round(Math.min(h, Math.max(visH * 1.18, Math.min(idealH, Math.max(w * maxRatio, visH * 1.32)))));
  }

  // Trim excessive horizontal empty space on ultrawide monitors while keeping generous cinematic framing
  if (cropW > cropH * 1.65) {
    const visW = fadeW > 20 ? Math.min(cropW, fadeW * 2.15) : Math.min(cropW, cropH * 1.10);
    const idealW = Math.max(cropH * 1.38, visW * 1.35);
    cropW = Math.round(Math.min(cropW, idealW));
  }

  cropW = Math.max(200, Math.min(w, cropW));
  cropH = Math.max(200, Math.min(h, cropH));
  const srcX = Math.round((w - cropW) * 0.5);
  const srcY = Math.round((h - cropH) * 0.5);
  return { srcX, srcY, cropW, cropH };
}

function drawMinimalWatermark(ctx, w, h, { appVersion = "v2.9.7", themeLabel = "", bgLabel = "" } = {}) {
  const minD = Math.min(w, h);
  const cx = Math.round(w * 0.5);
  const fontStack = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Ultra-soft edge feathering (NO boxes, NO borders, NO icons) for crisp legibility over bright scenes
  const topVigH = Math.round(h * 0.19);
  const topVig = ctx.createLinearGradient(0, 0, 0, topVigH);
  topVig.addColorStop(0, "rgba(8, 3, 10, 0.42)");
  topVig.addColorStop(0.55, "rgba(8, 3, 10, 0.14)");
  topVig.addColorStop(1, "rgba(8, 3, 10, 0)");
  ctx.fillStyle = topVig;
  ctx.fillRect(0, 0, w, topVigH);

  const botVigH = Math.round(h * 0.21);
  const botVig = ctx.createLinearGradient(0, h - botVigH, 0, h);
  botVig.addColorStop(0, "rgba(8, 3, 10, 0)");
  botVig.addColorStop(0.45, "rgba(8, 3, 10, 0.18)");
  botVig.addColorStop(1, "rgba(8, 3, 10, 0.50)");
  ctx.fillStyle = botVig;
  ctx.fillRect(0, h - botVigH, w, botVigH);

  function drawCleanText(text, y, font, fillStyle, shadowAlpha = 0.62) {
    ctx.save();
    ctx.font = font;
    ctx.fillStyle = fillStyle;
    ctx.shadowColor = `rgba(0, 0, 0, ${shadowAlpha})`;
    ctx.shadowBlur = Math.max(4, Math.round(minD * 0.014));
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = Math.max(1, Math.round(minD * 0.003));
    ctx.fillText(text, cx, y, Math.round(w * 0.90));
    ctx.restore();
  }

  // Build clean header subtitle (active season / backdrop)
  const tagParts = [];
  if (themeLabel && themeLabel !== "Standard") tagParts.push(themeLabel);
  if (bgLabel && bgLabel !== "Studio" && !tagParts.includes(bgLabel)) tagParts.push(bgLabel);
  const headerSub = tagParts.length ? tagParts.join(" · ") : "3D Studio";

  // TOP: Large centered App Name + airy Header subtitle (zero boxes/icons!)
  const titlePx = Math.max(26, Math.round(minD * 0.068));
  const subPx   = Math.max(13, Math.round(minD * 0.026));
  const topY    = Math.round(Math.max(h * 0.062, titlePx * 0.90));

  drawCleanText("Booboink", topY, `800 ${titlePx}px ${fontStack}`, "rgba(255, 255, 255, 0.92)", 0.62);
  drawCleanText(headerSub, Math.round(topY + titlePx * 0.78), `600 ${subPx}px ${fontStack}`, "rgba(244, 232, 248, 0.74)", 0.56);

  // BOTTOM: Website link + larger subtle app footer credits (matching #app-credit)
  const sitePx = Math.max(16, Math.round(minD * 0.034));
  const cr1Px  = Math.max(13, Math.round(minD * 0.0245));
  const cr2Px  = Math.max(11, Math.round(minD * 0.0195));

  const botMargin = Math.round(Math.max(h * 0.042, cr2Px * 1.45));
  const line3Y = h - botMargin;
  const line2Y = Math.round(line3Y - cr2Px * 1.55);
  const line1Y = Math.round(line2Y - cr1Px * 1.65);

  drawCleanText("booboink.micv389.de", line1Y, `700 ${sitePx}px ${fontStack}`, "rgba(255, 242, 248, 0.90)", 0.64);
  drawCleanText(`Booboink · micv389 · ${appVersion}`, line2Y, `600 ${cr1Px}px ${fontStack}`, "rgba(242, 232, 246, 0.72)", 0.56);
  drawCleanText(t("forkOf"), line3Y, `500 ${cr2Px}px ${fontStack}`, "rgba(242, 232, 246, 0.52)", 0.52);

  ctx.restore();
}

export async function captureScreenshot({
  renderer,
  scene,
  camera,
  backgroundKey = "studio",
  figureKey = "front",
  watermark = true,
  themeLabel = "",
  bgLabel = "",
}) {
  try {
    triggerShutterFlash();
    withCenteredStage(() => renderer.render(scene, camera));
    const glCanvas = renderer.domElement;
    const w = glCanvas.width || innerWidth;
    const h = glCanvas.height || innerHeight;

    const { srcX, srcY, cropW, cropH } = computeSmartCrop(w, h, Boolean(watermark));

    const out = document.createElement("canvas");
    out.width = cropW;
    out.height = cropH;
    const ctx = out.getContext("2d");
    if (!ctx) throw new Error("2D context unavailable");

    paintCurrentBackdrop(out, backgroundKey || "studio");
    ctx.drawImage(glCanvas, srcX, srcY, cropW, cropH, 0, 0, cropW, cropH);

    if (watermark) {
      drawMinimalWatermark(ctx, cropW, cropH, {
        appVersion: getLiveVersionTag(),
        themeLabel,
        bgLabel,
      });
    }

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
