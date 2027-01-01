// Booboink Universal Edition · micv389 · v2.9.1 — Fork von SlimeCodex/Booboink (MIT)
// Instant composite PNG screenshot capture (Background + Live 3D WebGL frame + optional glassmorphic
// creator & site watermark bar) with direct download on Web/Desktop and native MediaStore export on Android.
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

function roundedRectPath(ctx, x, y, rw, rh, r) {
  const rr = Math.min(r, rw * 0.5, rh * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + rw - rr, y);
  ctx.quadraticCurveTo(x + rw, y, x + rw, y + rr);
  ctx.lineTo(x + rw, y + rh - rr);
  ctx.quadraticCurveTo(x + rw, y + rh, x + rw - rr, y + rh);
  ctx.lineTo(x + rr, y + rh);
  ctx.quadraticCurveTo(x, y + rh, x, y + rh - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function drawAppBadge(ctx, x, y, size) {
  ctx.save();
  const r = size * 0.28;
  const g = ctx.createLinearGradient(x, y, x + size, y + size);
  g.addColorStop(0, "#e6315b");
  g.addColorStop(1, "#9a1436");
  roundedRectPath(ctx, x, y, size, size, r);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 206, 220, 0.42)";
  ctx.lineWidth = Math.max(1, size * 0.032);
  ctx.stroke();

  // Crisp Booboink stylized wave/w emblem centered in badge
  const cx = x + size * 0.5;
  const cy = y + size * 0.52;
  const s = size * 0.25;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = Math.max(1.6, size * 0.078);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(cx - s * 1.12, cy - s * 0.42);
  ctx.bezierCurveTo(cx - s * 1.18, cy + s * 0.72, cx - s * 0.12, cy + s * 0.74, cx, cy - s * 0.05);
  ctx.bezierCurveTo(cx + s * 0.12, cy + s * 0.74, cx + s * 1.18, cy + s * 0.72, cx + s * 1.12, cy - s * 0.42);
  ctx.stroke();
  ctx.restore();
}

function getLiveVersionTag() {
  try {
    const el = document.querySelector("[data-app-ver]");
    const txt = (el?.textContent || "").trim();
    if (txt) return txt.startsWith("v") ? txt : `v${txt}`;
  } catch {
    // ignore
  }
  return "v2.9.1";
}

function drawWatermark(ctx, w, h, { appVersion = "v2.9.1", themeLabel = "", bgLabel = "" } = {}) {
  const minD = Math.min(w, h);
  const u = Math.max(12, minD * 0.024);
  const portrait = w < h * 0.92;
  const fontStack = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

  ctx.save();

  // 1. Subtle lower edge vignette so the glass watermark stays legible on bright scenes (Beach, Pool, Spring)
  const vigH = Math.max(u * 7.2, h * 0.16);
  const vig = ctx.createLinearGradient(0, h - vigH, 0, h);
  vig.addColorStop(0, "rgba(10, 4, 10, 0)");
  vig.addColorStop(0.62, "rgba(10, 4, 10, 0.36)");
  vig.addColorStop(1, "rgba(10, 4, 10, 0.62)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, h - vigH, w, vigH);

  // 2. Centered sleek glassmorphic bottom bar
  const marginX = Math.round(u * 0.95);
  const marginB = Math.round(u * 0.95);
  const barW = portrait
    ? Math.max(220, w - marginX * 2)
    : Math.min(w - marginX * 2, Math.round(u * 40));
  const barH = Math.round(u * (portrait ? 3.95 : 3.55));
  const barX = Math.round((w - barW) * 0.5);
  const barY = Math.round(h - marginB - barH);
  const radius = Math.round(u * 0.95);

  // Soft shadow behind plaque
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.42)";
  ctx.shadowBlur = Math.round(u * 0.9);
  ctx.shadowOffsetY = Math.round(u * 0.25);
  roundedRectPath(ctx, barX, barY, barW, barH, radius);
  const bgGrad = ctx.createLinearGradient(barX, barY, barX, barY + barH);
  bgGrad.addColorStop(0, "rgba(28, 12, 24, 0.78)");
  bgGrad.addColorStop(1, "rgba(16, 7, 15, 0.84)");
  ctx.fillStyle = bgGrad;
  ctx.fill();
  ctx.restore();

  // Glass border + subtle upper rose highlight line
  roundedRectPath(ctx, barX, barY, barW, barH, radius);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
  ctx.lineWidth = Math.max(1, u * 0.05);
  ctx.stroke();

  const hlGrad = ctx.createLinearGradient(barX + radius, barY, barX + barW - radius, barY);
  hlGrad.addColorStop(0, "rgba(255, 165, 195, 0)");
  hlGrad.addColorStop(0.5, "rgba(255, 165, 195, 0.34)");
  hlGrad.addColorStop(1, "rgba(255, 165, 195, 0)");
  ctx.strokeStyle = hlGrad;
  ctx.lineWidth = Math.max(1, u * 0.055);
  ctx.beginPath();
  ctx.moveTo(barX + radius, barY + Math.max(1, u * 0.04));
  ctx.lineTo(barX + barW - radius, barY + Math.max(1, u * 0.04));
  ctx.stroke();

  // 3. Icon & Text Geometry
  const padX = Math.round(u * 0.82);
  const iconS = Math.round(u * (portrait ? 2.15 : 2.08));
  const iconX = barX + padX;
  const iconY = Math.round(barY + (barH - iconS) * 0.5);
  drawAppBadge(ctx, iconX, iconY, iconS);

  const leftX = iconX + iconS + Math.round(u * 0.62);
  const rightX = barX + barW - padX;
  const topRowY = Math.round(barY + barH * 0.36);
  const botRowY = Math.round(barY + barH * 0.72);
  const availW = Math.max(80, rightX - leftX);

  ctx.textBaseline = "middle";

  // Build subtle context tag (e.g. "Silvester · Feuerwerk") if distinct from defaults
  const tagParts = [];
  if (themeLabel && themeLabel !== "Standard") tagParts.push(themeLabel);
  if (bgLabel && bgLabel !== "Studio" && !tagParts.includes(bgLabel)) tagParts.push(bgLabel);
  const sceneTag = tagParts.join(" · ");

  // --- Top Row: Left = "Booboink" + version pill (+ optional scene tag on desktop); Right = "booboink.micv389.de" ---
  const siteUrl = "booboink.micv389.de";
  const siteFontPx = Math.round(u * (portrait ? 0.78 : 0.86));
  ctx.font = `700 ${siteFontPx}px ${fontStack}`;
  const siteW = ctx.measureText(siteUrl).width;

  ctx.textAlign = "right";
  ctx.fillStyle = "#ffd6e3";
  ctx.fillText(siteUrl, rightX, topRowY);

  const titleFontPx = Math.round(u * (portrait ? 0.94 : 0.98));
  ctx.font = `800 ${titleFontPx}px ${fontStack}`;
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  const brandTxt = "Booboink";
  const brandW = ctx.measureText(brandTxt).width;
  ctx.fillText(brandTxt, leftX, topRowY);

  // Version pill right beside "Booboink"
  const pillFontPx = Math.round(u * 0.56);
  ctx.font = `700 ${pillFontPx}px ${fontStack}`;
  const verW = ctx.measureText(appVersion).width;
  const pillPadX = Math.round(u * 0.34);
  const pillW = verW + pillPadX * 2;
  const pillH = Math.round(u * 0.96);
  const pillX = leftX + brandW + Math.round(u * 0.42);
  const pillY = Math.round(topRowY - pillH * 0.5);
  const minGap = Math.round(u * 0.6);

  if (pillX + pillW + minGap < rightX - siteW) {
    roundedRectPath(ctx, pillX, pillY, pillW, pillH, pillH * 0.5);
    ctx.fillStyle = "rgba(196, 35, 70, 0.36)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 175, 200, 0.38)";
    ctx.lineWidth = Math.max(1, u * 0.04);
    ctx.stroke();
    ctx.fillStyle = "#ffe6ef";
    ctx.textAlign = "center";
    ctx.fillText(appVersion, pillX + pillW * 0.5, topRowY + Math.round(u * 0.02));

    // On wide desktop bars, also place subtle scene/season pill next to version if space allows
    if (!portrait && sceneTag) {
      const tagX = pillX + pillW + Math.round(u * 0.45);
      ctx.font = `600 ${Math.round(u * 0.60)}px ${fontStack}`;
      const tagW = ctx.measureText(sceneTag).width;
      if (tagX + tagW + minGap < rightX - siteW) {
        ctx.textAlign = "left";
        ctx.fillStyle = "rgba(225, 206, 236, 0.78)";
        ctx.fillText(`·  ${sceneTag}`, tagX, topRowY);
      }
    }
  }

  // --- Bottom Row: Left = Creator & Socials; Right = GitHub Repo (desktop) or Scene Tag (portrait) ---
  const subFontPx = Math.round(u * (portrait ? 0.58 : 0.62));
  ctx.font = `500 ${subFontPx}px ${fontStack}`;
  const fullCreator = "by micv389 · github.com/micv389 · x.com/micv389";
  const medCreator = "by micv389 · @micv389";
  const shortCreator = "by micv389";

  const rightSub = portrait ? sceneTag : "github.com/micv389/Booboink-app";
  const rightSubW = rightSub ? ctx.measureText(rightSub).width : 0;

  let chosenLeft = fullCreator;
  if (ctx.measureText(chosenLeft).width > availW) chosenLeft = medCreator;
  if (ctx.measureText(chosenLeft).width > availW) chosenLeft = shortCreator;
  const leftSubW = ctx.measureText(chosenLeft).width;

  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(218, 198, 230, 0.86)";
  ctx.fillText(chosenLeft, leftX, botRowY);

  if (rightSub && leftSubW + minGap + rightSubW <= availW) {
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(204, 182, 220, 0.68)";
    ctx.fillText(rightSub, rightX, botRowY);
  }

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

    if (watermark) {
      drawWatermark(ctx, w, h, {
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
