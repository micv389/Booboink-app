// Booboink Universal Edition · micv389 · v2.8.2 — Fork von SlimeCodex/Booboink (MIT)
// 10 crisp procedural atmospheric backdrops rendered onto #bg-canvas (zero image bloat, zero per-frame GPU cost)
// with matching 3D key/rim light tints and live miniature preview cards for the Scene settings tab.

export const BACKGROUNDS = {
  studio:      { label: "Studio",        key: null,     rim: null,     fade: 1.00 },
  beach:       { label: "Strand",        key: 0xfff6e4, rim: 0x9ce7ff, fade: 1.00 },
  sunset:      { label: "Sunset",        key: 0xffd2a8, rim: 0xff82a9, fade: 1.00 },
  pool:        { label: "Pool",          key: 0xf4fcff, rim: 0x67e8f9, fade: 1.00 },
  neon:        { label: "Neon-City",     key: 0xffe6f8, rim: 0x38bdf8, fade: 1.00 },
  club:        { label: "Red Club",      key: 0xffd8d8, rim: 0xff2e54, fade: 1.00 },
  nightbridge: { label: "Nachtbrücke",   key: 0xe6efff, rim: 0x60a5fa, fade: 1.00 },
  bedroom:     { label: "Schlafzimmer",  key: 0xffe7cc, rim: 0xffb36b, fade: 1.00 },
  nebula:      { label: "Nebula",        key: 0xf3e8ff, rim: 0xc084fc, fade: 1.00 },
  resort:      { label: "Resort",        key: 0xfff0dd, rim: 0x34d399, fade: 1.00 },
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawBokeh(ctx, w, h, rng, count, colors, minR, maxR, yMin = 0, yMax = 1, alphaMul = 1) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < count; i++) {
    const x = rng() * w;
    const y = (yMin + rng() * (yMax - yMin)) * h;
    const r = (minR + Math.pow(rng(), 1.6) * (maxR - minR)) * Math.min(w, h);
    const col = colors[Math.floor(rng() * colors.length)];
    const a = (0.14 + rng() * 0.44) * alphaMul;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col.replace("A", (a * 1.15).toFixed(3)));
    g.addColorStop(0.55, col.replace("A", (a * 0.52).toFixed(3)));
    g.addColorStop(1, col.replace("A", "0"));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPalmSilhouette(ctx, x, y, scale, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * scale, scale);
  ctx.fillStyle = "rgba(18, 8, 22, 0.72)";
  ctx.beginPath();
  ctx.moveTo(-6, 120);
  ctx.quadraticCurveTo(-10, 45, 0, 0);
  ctx.quadraticCurveTo(8, 45, 6, 120);
  ctx.closePath();
  ctx.fill();
  const fronds = [-2.4, -1.9, -1.35, -0.75, -0.25, 0.35, 0.9];
  for (const ang of fronds) {
    ctx.save();
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(38, -18, 76, 8);
    ctx.quadraticCurveTo(36, -4, 0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function paintBackdrop(canvas, key = "studio") {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width, h = canvas.height;
  if (!w || !h) return;
  const minD = Math.min(w, h);
  ctx.clearRect(0, 0, w, h);

  if (key === "studio" || !(key in BACKGROUNDS)) {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.44, minD * 0.05, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    g.addColorStop(0, "#2c1420");
    g.addColorStop(0.55, "#190a13");
    g.addColorStop(1, "#0d050a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    return;
  }

  const rng = mulberry32(key.split("").reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 777));

  if (key === "beach") {
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.58);
    sky.addColorStop(0, "#1d7ec2");
    sky.addColorStop(0.55, "#5cc3eb");
    sky.addColorStop(1, "#cbeeff");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.58);

    const sun = ctx.createRadialGradient(w * 0.74, h * 0.22, 0, w * 0.74, h * 0.22, minD * 0.52);
    sun.addColorStop(0, "rgba(255,252,230,0.95)");
    sun.addColorStop(0.25, "rgba(255,240,185,0.45)");
    sun.addColorStop(1, "rgba(255,240,185,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h * 0.65);

    drawBokeh(ctx, w, h, rng, 18, ["rgba(255,255,255,A)"], 0.06, 0.20, 0.08, 0.42, 0.55);

    const sea = ctx.createLinearGradient(0, h * 0.55, 0, h * 0.80);
    sea.addColorStop(0, "#0b8eb0");
    sea.addColorStop(0.45, "#19b5c9");
    sea.addColorStop(1, "#62dce0");
    ctx.fillStyle = sea;
    ctx.fillRect(0, h * 0.55, w, h * 0.26);

    const sand = ctx.createLinearGradient(0, h * 0.78, 0, h);
    sand.addColorStop(0, "#e9cf9f");
    sand.addColorStop(1, "#cfa56b");
    ctx.fillStyle = sand;
    ctx.fillRect(0, h * 0.78, w, h * 0.22);

    drawBokeh(ctx, w, h, rng, 34, ["rgba(255,252,225,A)", "rgba(180,250,255,A)"], 0.015, 0.055, 0.57, 0.78, 0.8);
    drawPalmSilhouette(ctx, w * 0.08, h * 0.68, minD / 360, 1);
  } else if (key === "sunset") {
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.64);
    sky.addColorStop(0, "#1c1338");
    sky.addColorStop(0.32, "#6d2859");
    sky.addColorStop(0.68, "#d95b43");
    sky.addColorStop(1, "#ffb969");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.64);

    const sx = w * 0.52, sy = h * 0.54;
    const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, minD * 0.56);
    glow.addColorStop(0, "rgba(255,244,205,0.95)");
    glow.addColorStop(0.22, "rgba(255,176,92,0.68)");
    glow.addColorStop(0.55, "rgba(232,76,112,0.28)");
    glow.addColorStop(1, "rgba(232,76,112,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h * 0.85);

    const sea = ctx.createLinearGradient(0, h * 0.60, 0, h);
    sea.addColorStop(0, "#7c2a4d");
    sea.addColorStop(0.42, "#391736");
    sea.addColorStop(1, "#160a1c");
    ctx.fillStyle = sea;
    ctx.fillRect(0, h * 0.60, w, h * 0.40);

    const shimmer = ctx.createRadialGradient(sx, h * 0.72, 0, sx, h * 0.76, minD * 0.48);
    shimmer.addColorStop(0, "rgba(255, 190, 118, 0.38)");
    shimmer.addColorStop(0.55, "rgba(220, 96, 118, 0.16)");
    shimmer.addColorStop(1, "rgba(220, 96, 118, 0)");
    ctx.fillStyle = shimmer;
    ctx.fillRect(0, h * 0.60, w, h * 0.40);
    drawBokeh(ctx, w, h, rng, 28, ["rgba(255,198,122,A)", "rgba(255,126,148,A)"], 0.015, 0.065, 0.62, 0.94, 0.55);
    drawPalmSilhouette(ctx, w * 0.10, h * 0.72, minD / 320, 1);
    drawPalmSilhouette(ctx, w * 0.90, h * 0.74, minD / 340, -1);
  } else if (key === "pool") {
    const g = ctx.createLinearGradient(0, 0, w * 0.3, h);
    g.addColorStop(0, "#0b6e99");
    g.addColorStop(0.45, "#0ea5c6");
    g.addColorStop(1, "#074b6e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 26; i++) {
      const cx = rng() * w, cy = rng() * h;
      const rx = (0.08 + rng() * 0.22) * minD;
      const ry = rx * (0.45 + rng() * 0.45);
      ctx.strokeStyle = `rgba(145, 245, 255, ${(0.12 + rng() * 0.16).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.5, minD * 0.006);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, rng() * Math.PI, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    drawBokeh(ctx, w, h, rng, 42, ["rgba(186,252,255,A)", "rgba(255,255,255,A)", "rgba(72,218,245,A)"], 0.02, 0.11, 0, 1, 0.85);
  } else if (key === "neon") {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#09061a");
    g.addColorStop(0.55, "#190c33");
    g.addColorStop(1, "#0d091f");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "rgba(8, 5, 18, 0.72)";
    for (let i = 0; i < 16; i++) {
      const bw = w * (0.04 + rng() * 0.08);
      const bh = h * (0.25 + rng() * 0.48);
      ctx.fillRect(i * (w / 14) - w * 0.04, h - bh, bw, bh);
    }
    drawBokeh(ctx, w, h, rng, 58, [
      "rgba(255,46,158,A)", "rgba(34,211,238,A)", "rgba(168,85,247,A)", "rgba(251,191,36,A)",
    ], 0.015, 0.11, 0.08, 0.96, 0.95);
  } else if (key === "club") {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.36, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    g.addColorStop(0, "#4c0a1c");
    g.addColorStop(0.55, "#23050e");
    g.addColorStop(1, "#0c0206");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const [bx, col] of [[0.18, "rgba(255,34,74,0.22)"], [0.82, "rgba(255,68,124,0.20)"]]) {
      const beam = ctx.createLinearGradient(w * bx, 0, w * (1 - bx), h * 0.9);
      beam.addColorStop(0, col);
      beam.addColorStop(1, "rgba(255,34,74,0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(w * bx - minD * 0.04, 0);
      ctx.lineTo(w * bx + minD * 0.04, 0);
      ctx.lineTo(w * (1 - bx) + minD * 0.36, h);
      ctx.lineTo(w * (1 - bx) - minD * 0.36, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    drawBokeh(ctx, w, h, rng, 46, ["rgba(255,40,78,A)", "rgba(255,105,135,A)", "rgba(255,180,95,A)"], 0.02, 0.12, 0.05, 0.95, 0.85);
  } else if (key === "nightbridge") {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#050b1c");
    g.addColorStop(0.55, "#0d1f44");
    g.addColorStop(1, "#061024");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const horizon = ctx.createRadialGradient(w * 0.5, h * 0.64, 0, w * 0.5, h * 0.64, Math.max(w, h) * 0.62);
    horizon.addColorStop(0, "rgba(56, 130, 246, 0.28)");
    horizon.addColorStop(0.5, "rgba(30, 64, 145, 0.14)");
    horizon.addColorStop(1, "rgba(6, 16, 36, 0)");
    ctx.fillStyle = horizon;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.strokeStyle = "rgba(147, 197, 253, 0.18)";
    ctx.lineWidth = Math.max(1.2, minD * 0.003);
    ctx.beginPath();
    ctx.moveTo(0, h * 0.68);
    ctx.quadraticCurveTo(w * 0.25, h * 0.44, w * 0.50, h * 0.64);
    ctx.quadraticCurveTo(w * 0.75, h * 0.44, w, h * 0.68);
    ctx.stroke();
    ctx.restore();

    drawBokeh(ctx, w, h, rng, 52, ["rgba(255,205,120,A)", "rgba(96,165,250,A)", "rgba(255,95,125,A)"], 0.012, 0.075, 0.45, 0.94, 0.85);
  } else if (key === "bedroom") {
    const g = ctx.createRadialGradient(w * 0.22, h * 0.32, 0, w * 0.48, h * 0.5, Math.max(w, h) * 0.85);
    g.addColorStop(0, "#4a271a");
    g.addColorStop(0.45, "#261214");
    g.addColorStop(1, "#12080a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const lamp = ctx.createRadialGradient(w * 0.20, h * 0.36, 0, w * 0.20, h * 0.36, minD * 0.55);
    lamp.addColorStop(0, "rgba(255,208,132,0.58)");
    lamp.addColorStop(0.5, "rgba(232,126,64,0.18)");
    lamp.addColorStop(1, "rgba(232,126,64,0)");
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, w, h);
    drawBokeh(ctx, w, h, rng, 38, ["rgba(255,210,138,A)", "rgba(255,152,96,A)", "rgba(255,180,196,A)"], 0.02, 0.12, 0.08, 0.92, 0.72);
  } else if (key === "nebula") {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#070415");
    g.addColorStop(0.5, "#190934");
    g.addColorStop(1, "#0b0620");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    drawBokeh(ctx, w, h, rng, 14, [
      "rgba(168,85,247,A)", "rgba(236,72,153,A)", "rgba(56,189,248,A)",
    ], 0.16, 0.42, 0.1, 0.9, 0.65);

    ctx.save();
    for (let i = 0; i < 110; i++) {
      const sx = rng() * w, sy = rng() * h;
      const sr = (0.5 + rng() * 1.6) * Math.max(1, minD / 540);
      ctx.fillStyle = `rgba(255, 250, 255, ${(0.35 + rng() * 0.65).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (key === "resort") {
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
    sky.addColorStop(0, "#0b1a36");
    sky.addColorStop(0.55, "#1b4066");
    sky.addColorStop(1, "#336d78");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.62);

    const pool = ctx.createLinearGradient(0, h * 0.60, 0, h);
    pool.addColorStop(0, "#0f8c8f");
    pool.addColorStop(0.5, "#0a5763");
    pool.addColorStop(1, "#082936");
    ctx.fillStyle = pool;
    ctx.fillRect(0, h * 0.60, w, h * 0.40);

    drawBokeh(ctx, w, h, rng, 42, ["rgba(255,216,138,A)", "rgba(52,211,153,A)", "rgba(125,249,255,A)"], 0.018, 0.10, 0.35, 0.94, 0.85);
    drawPalmSilhouette(ctx, w * 0.12, h * 0.68, minD / 330, 1);
    drawPalmSilhouette(ctx, w * 0.88, h * 0.70, minD / 340, -1);
  }

  const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, minD * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(6,2,8,0.44)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

let activeBg = "studio";
let bgCanvas = null;

export function initBackgroundCanvas() {
  bgCanvas = document.getElementById("bg-canvas");
  resizeBackgroundCanvas();
  addEventListener("resize", resizeBackgroundCanvas);
  return bgCanvas;
}

export function resizeBackgroundCanvas() {
  if (!bgCanvas) return;
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  const w = Math.max(1, Math.round(innerWidth * dpr));
  const h = Math.max(1, Math.round(innerHeight * dpr));
  if (bgCanvas.width !== w || bgCanvas.height !== h) {
    bgCanvas.width = w;
    bgCanvas.height = h;
  }
  paintBackdrop(bgCanvas, activeBg);
}

export function setBackground(key) {
  activeBg = key in BACKGROUNDS ? key : "studio";
  if (bgCanvas) {
    bgCanvas.hidden = activeBg === "studio";
    if (!bgCanvas.hidden) paintBackdrop(bgCanvas, activeBg);
  }
  return BACKGROUNDS[activeBg];
}

export function getBackgroundConfig(key = activeBg) {
  return BACKGROUNDS[key] ?? BACKGROUNDS.studio;
}

export function getBackgroundCanvas() {
  return bgCanvas;
}
