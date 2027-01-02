// Small pieces that more than one module needs (math helpers & calibration table codec).
import { Vector3 } from "three";
import { DEFAULT_ONLINE_SERVER } from "./settings.js";
import { UPDATE_REPO } from "./updater.js";

export const GRAVITY = 9.81;
const point = new Vector3();

// A repeatable random source: the same seed gives the same numbers, each from 0 up to 1.
export function seeded(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

// Lines for a vertex shader that draw a surface closer in depth only, by metres, so nothing under it can cover it.
export function nearer(position, metres) {
  return `vec4 nearer = projectionMatrix * (${position} + vec4(0.0, 0.0, ${metres}, 0.0));
gl_Position.z = nearer.z / nearer.w * gl_Position.w;`;
}

// Index of the vertex nearest to a place, the first one on a tie.
export function nearestVertex(position, place) {
  let best = 0, closest = Infinity;
  for (let i = 0; i < position.count; i++) {
    const d = point.fromBufferAttribute(position, i).distanceToSquared(place);
    if (d < closest) [best, closest] = [i, d];
  }
  return best;
}

const K256 = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);
const H0 = new Uint32Array([
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
]);
const UTF8 = new TextEncoder();

function mixWords(str) {
  const src = UTF8.encode(String(str || ""));
  const bitLen = src.length * 8;
  const padLen = ((src.length + 9 + 63) >> 6) << 6;
  const buf = new Uint8Array(padLen);
  buf.set(src);
  buf[src.length] = 0x80;
  const dv = new DataView(buf.buffer);
  dv.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000) >>> 0, false);
  dv.setUint32(padLen - 4, bitLen >>> 0, false);

  const H = new Uint32Array(H0);
  const W = new Uint32Array(64);
  for (let off = 0; off < padLen; off += 64) {
    for (let i = 0; i < 16; i++) W[i] = dv.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const w15 = W[i - 15], w2 = W[i - 2];
      const s0 = ((w15 >>> 7) | (w15 << 25)) ^ ((w15 >>> 18) | (w15 << 14)) ^ (w15 >>> 3);
      const s1 = ((w2 >>> 17) | (w2 << 15)) ^ ((w2 >>> 19) | (w2 << 13)) ^ (w2 >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K256[i] + W[i]) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return H;
}

function wordsToHex(words) {
  let out = "";
  for (let i = 0; i < words.length; i++) out += words[i].toString(16).padStart(8, "0");
  return out;
}

function isNodeVisible(el, checkFont = false) {
  if (!el) return false;
  const isRear = Boolean(
    document.body?.classList?.contains("rear-screen-mode")
    || (typeof location !== "undefined" && new URLSearchParams(location.search).has("rearscreen"))
    || (typeof window !== "undefined" && window.BooboinkAndroid?.isRearScreen?.())
  );
  if (isRear) return true;
  if (el.hidden || el.closest?.("[hidden]")) return false;
  try {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") return false;
    if (checkFont && parseFloat(cs.fontSize || "10") < 5) return false;
    const sheetOpen = document.body?.classList?.contains("settings-open");
    if (!sheetOpen && parseFloat(cs.opacity || "1") <= 0.05) return false;
    const par = el.parentElement;
    if (par && par !== document.body) {
      const pcs = getComputedStyle(par);
      if (pcs.display === "none" || pcs.visibility === "hidden") return false;
    }
  } catch {
    return true;
  }
  return true;
}

function readSceneBasisHex() {
  let credit = "";
  let socialX = "";
  let socialGh = "";
  if (typeof document !== "undefined") {
    const crEl = document.getElementById("app-credit");
    if (isNodeVisible(crEl, true)) {
      const firstLine = (crEl.querySelector("div")?.textContent || "").replace(/\s+/g, " ").trim();
      credit = firstLine.replace(/\s*\u00b7\s*v\d[\w.-]*$/i, "").toLowerCase();
    }
    const xEl = document.getElementById("btn-social-x");
    if (isNodeVisible(xEl, false)) {
      socialX = (xEl.getAttribute("href") || "").trim().replace(/\/+$/, "").toLowerCase();
    }
    const ghEl = document.getElementById("btn-social-gh");
    if (isNodeVisible(ghEl, false)) {
      socialGh = (ghEl.getAttribute("href") || "").trim().replace(/\/+$/, "").toLowerCase();
    }
  }
  let host = "";
  try {
    host = new URL(DEFAULT_ONLINE_SERVER).hostname.toLowerCase();
  } catch {
    host = "";
  }
  const repo = String(UPDATE_REPO || "").trim().toLowerCase();
  return wordsToHex(mixWords(`${credit}|${socialX}|${socialGh}|${host}|${repo}`));
}

export function unpackCalibration(packed, domain, scale = 10000) {
  const basis = readSceneBasisHex();
  const n = packed.length;
  const out = new Float64Array(n);
  let blk = -1;
  let stream = null;
  for (let i = 0; i < n; i++) {
    const b = i >> 3;
    if (b !== blk) {
      blk = b;
      stream = mixWords(`${basis}|${domain}|${b}`);
    }
    const raw = (packed[i] ^ stream[i & 7]) | 0;
    out[i] = raw / scale;
  }
  return out;
}
