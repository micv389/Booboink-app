// Booboink Universal Edition · micv389 · v3.0.6 — Fork von SlimeCodex/Booboink (MIT)
// Instant smart-cropped PNG screenshot capture (Background + Live 3D WebGL frame + optional minimalist
// typography watermark + invisible PNG tEXt metadata & Blue-channel LSB steganography) for Web, Desktop & Android.
import { paintCurrentBackdrop } from "./backgrounds.js";
import { t } from "./i18n.js";
import { fade, getBuildOrigin, withCenteredStage } from "./stage.js";

let toastTimer = null;

export function showSnapToast(msg, ok = true) {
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
  return "v3.0.6";
}

function computeSmartCrop(w, h, withWatermark) {
  const fadeW = Number(fade?.value?.z) || 0;
  const fadeH = Number(fade?.value?.w) || 0;
  let cropW = w;
  let cropH = h;

  if (h > w * 1.24) {
    const visH = fadeH > 20 ? Math.min(h, fadeH * 2.08) : Math.min(h, w * 0.86);
    const padFactor = withWatermark ? 1.54 : 1.26;
    const minRatio = withWatermark ? 1.24 : 1.06;
    const maxRatio = 1.50;
    const idealH = Math.max(w * minRatio, visH * padFactor);
    cropH = Math.round(Math.min(h, Math.max(visH * 1.18, Math.min(idealH, Math.max(w * maxRatio, visH * 1.32)))));
  }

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

function drawMinimalWatermark(ctx, w, h, { appVersion = "v3.0.6", themeLabel = "", bgLabel = "" } = {}) {
  const minD = Math.min(w, h);
  const cx = Math.round(w * 0.5);
  const fontStack = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  const orig = getBuildOrigin();
  const siteHost = orig.site.replace(/^https?:\/\//, "");

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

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

  const tagParts = [];
  if (themeLabel && themeLabel !== "Standard") tagParts.push(themeLabel);
  if (bgLabel && bgLabel !== "Studio" && !tagParts.includes(bgLabel)) tagParts.push(bgLabel);
  const headerSub = tagParts.length ? tagParts.join(" · ") : "3D Studio";

  const titlePx = Math.max(26, Math.round(minD * 0.068));
  const subPx   = Math.max(13, Math.round(minD * 0.026));
  const topY    = Math.round(Math.max(h * 0.062, titlePx * 0.90));

  drawCleanText("Booboink", topY, `800 ${titlePx}px ${fontStack}`, "rgba(255, 255, 255, 0.92)", 0.62);
  drawCleanText(headerSub, Math.round(topY + titlePx * 0.78), `600 ${subPx}px ${fontStack}`, "rgba(244, 232, 248, 0.74)", 0.56);

  const sitePx = Math.max(16, Math.round(minD * 0.034));
  const cr1Px  = Math.max(13, Math.round(minD * 0.0245));
  const cr2Px  = Math.max(11, Math.round(minD * 0.0195));

  const botMargin = Math.round(Math.max(h * 0.042, cr2Px * 1.45));
  const line3Y = h - botMargin;
  const line2Y = Math.round(line3Y - cr2Px * 1.55);
  const line1Y = Math.round(line2Y - cr1Px * 1.65);

  drawCleanText(siteHost, line1Y, `700 ${sitePx}px ${fontStack}`, "rgba(255, 242, 248, 0.90)", 0.64);
  drawCleanText(`Booboink · ${orig.author} · ${appVersion}`, line2Y, `600 ${cr1Px}px ${fontStack}`, "rgba(242, 232, 246, 0.72)", 0.56);
  drawCleanText(t("forkOf"), line3Y, `500 ${cr2Px}px ${fontStack}`, "rgba(242, 232, 246, 0.52)", 0.52);

  ctx.restore();
}

// Invisible 1-bit Blue-channel LSB steganography repeated across the central 60% of the PNG
// (+/- 1 out of 255 in Blue channel: 100% imperceptible, survives top/bottom cropping & disabled visible watermark)
function embedInvisiblePixelSig(ctx, w, h, payloadStr) {
  try {
    const rawLen = Math.min(200, payloadStr.length);
    const pkt = new Uint8Array(3 + rawLen + 1);
    pkt[0] = 0xB0;
    pkt[1] = 0x0B;
    pkt[2] = rawLen;
    let chk = 0;
    for (let i = 0; i < rawLen; i++) {
      const code = payloadStr.charCodeAt(i) & 0x7F;
      pkt[3 + i] = code;
      chk ^= code;
    }
    pkt[3 + rawLen] = chk & 0xFF;

    const totalBits = pkt.length * 8;
    if (w < totalBits + 8 || h < 64) return;
    const x0 = Math.floor((w - totalBits) * 0.5);
    const yStart = Math.floor(h * 0.20);
    const yEnd = Math.floor(h * 0.80);

    for (let y = yStart; y < yEnd; y += 24) {
      const imgData = ctx.getImageData(x0, y, totalBits, 1);
      const d = imgData.data;
      let bitPos = 0;
      for (let bi = 0; bi < pkt.length; bi++) {
        const byteVal = pkt[bi];
        for (let shift = 7; shift >= 0; shift--) {
          const bit = (byteVal >> shift) & 1;
          const pIdx = bitPos * 4 + 2; // Blue channel
          d[pIdx] = (d[pIdx] & 0xFE) | bit;
          bitPos++;
        }
      }
      ctx.putImageData(imgData, x0, y);
    }
  } catch {
    // ignore canvas security/memory errors
  }
}

// IEEE 802.3 CRC32 table for valid PNG tEXt chunk injection right after IHDR
let crcTable = null;
function crc32Bytes(bytes) {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      crcTable[n] = c >>> 0;
    }
  }
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) c = crcTable[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function buildPngTextChunk(key, value) {
  const kLen = key.length;
  const vLen = value.length;
  const dataLen = kLen + 1 + vLen;
  const chunk = new Uint8Array(12 + dataLen);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, dataLen, false);
  chunk[4] = 0x74; chunk[5] = 0x45; chunk[6] = 0x58; chunk[7] = 0x74; // "tEXt"
  for (let i = 0; i < kLen; i++) chunk[8 + i] = key.charCodeAt(i) & 0xFF;
  chunk[8 + kLen] = 0;
  for (let i = 0; i < vLen; i++) chunk[9 + kLen + i] = value.charCodeAt(i) & 0xFF;
  const crc = crc32Bytes(chunk.subarray(4, 8 + dataLen));
  view.setUint32(8 + dataLen, crc, false);
  return chunk;
}

function injectPngMetadata(pngBytes, entries) {
  if (pngBytes.length < 33) return pngBytes;
  // Verify PNG signature & IHDR at offset 8
  if (pngBytes[0] !== 0x89 || pngBytes[1] !== 0x50 || pngBytes[2] !== 0x4E || pngBytes[3] !== 0x47) return pngBytes;
  const view = new DataView(pngBytes.buffer, pngBytes.byteOffset, pngBytes.byteLength);
  const ihdrLen = view.getUint32(8, false);
  const insertPos = 8 + 12 + ihdrLen;
  if (insertPos >= pngBytes.length) return pngBytes;

  const extra = Object.entries(entries).map(([k, v]) => buildPngTextChunk(String(k), String(v)));
  const extraSize = extra.reduce((s, c) => s + c.length, 0);
  const merged = new Uint8Array(pngBytes.length + extraSize);
  merged.set(pngBytes.subarray(0, insertPos), 0);
  let off = insertPos;
  for (const ch of extra) {
    merged.set(ch, off);
    off += ch.length;
  }
  merged.set(pngBytes.subarray(insertPos), off);
  return merged;
}

function bytesToBase64(bytes) {
  let bin = "";
  const step = 0x8000;
  for (let i = 0; i < bytes.length; i += step) {
    bin += String.fromCharCode(...bytes.subarray(i, Math.min(bytes.length, i + step)));
  }
  return btoa(bin);
}

async function renderCroppedPng({
  renderer,
  scene,
  camera,
  backgroundKey = "studio",
  watermark = true,
  themeLabel = "",
  bgLabel = "",
  targetZoom = null,
}) {
  withCenteredStage(() => renderer.render(scene, camera), targetZoom);
  const glCanvas = renderer.domElement;
  const w = glCanvas.width || innerWidth;
  const h = glCanvas.height || innerHeight;

  const { srcX, srcY, cropW, cropH } = computeSmartCrop(w, h, Boolean(watermark));

  const out = document.createElement("canvas");
  out.width = cropW;
  out.height = cropH;
  const ctx = out.getContext("2d");
  if (!ctx) throw new Error("2D context unavailable");

  const animeActive = document.body.classList.contains("anime-look");
  if (animeActive && "filter" in ctx) ctx.filter = "saturate(1.22) contrast(1.07)";
  paintCurrentBackdrop(out, backgroundKey || "studio");
  if (animeActive && "filter" in ctx) ctx.filter = "none";
  ctx.drawImage(glCanvas, srcX, srcY, cropW, cropH, 0, 0, cropW, cropH);

  const appVersion = getLiveVersionTag();
  if (watermark) {
    drawMinimalWatermark(ctx, cropW, cropH, {
      appVersion,
      themeLabel,
      bgLabel,
    });
  }

  // Always embed invisible pixel signature + standard PNG tEXt metadata chunks
  const orig = getBuildOrigin();
  embedInvisiblePixelSig(ctx, cropW, cropH, orig.token);

  const rawBlob = await new Promise((resolve) => out.toBlob(resolve, "image/png"));
  let finalBytes = null;
  if (rawBlob) {
    const ab = await rawBlob.arrayBuffer();
    finalBytes = injectPngMetadata(new Uint8Array(ab), {
      Software: `Booboink Universal Edition ${appVersion}`,
      Author: orig.author,
      Source: orig.site,
      URL: orig.repo,
      Copyright: `MIT License - ${orig.author} / ${orig.base}`,
    });
  }

  const finalBlob = finalBytes ? new Blob([finalBytes], { type: "image/png" }) : rawBlob;
  const dataUrl = finalBytes ? `data:image/png;base64,${bytesToBase64(finalBytes)}` : out.toDataURL("image/png");
  return { blob: finalBlob, dataUrl };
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
  silentToast = false,
}) {
  try {
    triggerShutterFlash();
    const { blob: finalBlob, dataUrl } = await renderCroppedPng({
      renderer,
      scene,
      camera,
      backgroundKey,
      watermark,
      themeLabel,
      bgLabel,
      targetZoom: null,
    });

    const filename = buildFilename(figureKey);
    const bridge = window.BooboinkAndroid;
    if (bridge?.saveScreenshot) {
      const saved = bridge.saveScreenshot(dataUrl, filename);
      if (saved) {
        if (!silentToast) showSnapToast(t("snapSaved", filename), true);
        return { ok: true, blob: finalBlob, dataUrl, filename };
      }
    }

    if (finalBlob) {
      const url = URL.createObjectURL(finalBlob);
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

    if (!silentToast) showSnapToast(t("snapSaved", filename), true);
    return { ok: true, blob: finalBlob, dataUrl, filename };
  } catch (err) {
    console.warn("Screenshot failed", err);
    showSnapToast(t("snapError"), false);
    return { ok: false, blob: null, dataUrl: "", filename: "" };
  }
}

export async function captureSharePreviewBlob(opts = {}) {
  const { blob, dataUrl } = await renderCroppedPng({
    renderer: opts.renderer,
    scene: opts.scene,
    camera: opts.camera,
    backgroundKey: opts.backgroundKey || "studio",
    watermark: opts.watermark !== false,
    themeLabel: opts.themeLabel || "",
    bgLabel: opts.bgLabel || "",
    targetZoom: null,
  });
  let outBlob = blob;
  if (!outBlob && dataUrl) {
    const res = await fetch(dataUrl);
    outBlob = await res.blob();
  }
  return outBlob;
}
