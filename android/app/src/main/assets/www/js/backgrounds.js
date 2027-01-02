// Booboink Universal Edition · micv389 · v2.9.20 — Fork von SlimeCodex/Booboink (MIT)
// 26 procedural atmospheric & seasonal backdrops with offscreen static base cache + lightweight live 2D animation,
// synchronized 3D key/rim lighting, and live miniature preview cards for the Scene tab.

export const BACKGROUNDS = {
  studio:      { label: "Studio",        key: null,     rim: null,     fade: 1.00 },
  fireworks:   { label: "Feuerwerk",     key: 0xfff0d6, rim: 0xffc857, fade: 1.00 },
  christmas:   { label: "Weihnachten",   key: 0xffead6, rim: 0xffc88a, fade: 1.00 },
  winter:      { label: "Nordlichter",   key: 0xeef8ff, rim: 0x67e8f9, fade: 1.00 },
  valentine:   { label: "Valentinstag",  key: 0xffe6f0, rim: 0xff85b3, fade: 1.00 },
  spring:      { label: "Frühling",      key: 0xfff7e8, rim: 0xa7f3d0, fade: 1.00 },
  sakura:      { label: "Sakura",        key: 0xfff2f7, rim: 0xf9a8d4, fade: 1.00 },
  autumn:      { label: "Herbstwald",    key: 0xffe8cc, rim: 0xfb923c, fade: 1.00 },
  halloween:   { label: "Halloween",     key: 0xffe6d4, rim: 0xc084fc, fade: 1.00 },
  lanterns:    { label: "Lichterfest",   key: 0xffeacc, rim: 0xfbbf24, fade: 1.00 },
  festival:    { label: "Festival",      key: 0xfff2fc, rim: 0xf472b6, fade: 1.00 },
  oktoberfest: { label: "Wiesn",         key: 0xfff4e0, rim: 0x93c5fd, fade: 1.00 },
  emerald:     { label: "Smaragd",       key: 0xf2ffea, rim: 0x4ade80, fade: 1.00 },
  beach:       { label: "Strand",        key: 0xfff6e4, rim: 0x9ce7ff, fade: 1.00 },
  sunset:      { label: "Sunset",        key: 0xffd2a8, rim: 0xff82a9, fade: 1.00 },
  pool:        { label: "Pool",          key: 0xf4fcff, rim: 0x67e8f9, fade: 1.00 },
  neon:        { label: "Neon-City",     key: 0xffe6f8, rim: 0x38bdf8, fade: 1.00 },
  club:        { label: "Red Club",      key: 0xffd8d8, rim: 0xff2e54, fade: 1.00 },
  nightbridge: { label: "Nachtbrücke",   key: 0xe6efff, rim: 0x60a5fa, fade: 1.00 },
  bedroom:     { label: "Schlafzimmer",  key: 0xffe7cc, rim: 0xffb36b, fade: 1.00 },
  nebula:      { label: "Nebula",        key: 0xf3e8ff, rim: 0xc084fc, fade: 1.00 },
  resort:      { label: "Resort",        key: 0xfff0dd, rim: 0x34d399, fade: 1.00 },
  classroom:   { label: "Klassenzimmer", key: 0xffecd2, rim: 0xffb38a, fade: 1.00 },
  onsen:       { label: "Onsen",         key: 0xffebd6, rim: 0x67e8f9, fade: 1.00 },
  shrine:      { label: "Schrein",       key: 0xffebe6, rim: 0xff8a7a, fade: 1.00 },
  cafe:        { label: "Maid Café",     key: 0xfff2f6, rim: 0xffa8c8, fade: 1.00 },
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

function keySeed(key) {
  return key.split("").reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 777);
}

function drawBokeh(ctx, w, h, rng, count, colors, minR, maxR, yMin = 0, yMax = 1, alphaMul = 1) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const minD = Math.min(w, h);
  for (let i = 0; i < count; i++) {
    const x = rng() * w;
    const y = (yMin + rng() * (yMax - yMin)) * h;
    const r = (minR + Math.pow(rng(), 1.6) * (maxR - minR)) * minD;
    const col = colors[Math.floor(rng() * colors.length)];
    const a = (0.14 + rng() * 0.42) * alphaMul;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col.replace("A", (a * 1.15).toFixed(3)));
    g.addColorStop(0.55, col.replace("A", (a * 0.50).toFixed(3)));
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

function drawPineTree(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "rgba(8, 18, 14, 0.80)";
  for (let tier = 0; tier < 4; tier++) {
    const ty = -tier * 24;
    const tw = 46 - tier * 8;
    ctx.beginPath();
    ctx.moveTo(0, ty - 42);
    ctx.lineTo(-tw, ty + 6);
    ctx.lineTo(tw, ty + 6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawHeartPath(ctx, x, y, size) {
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.32);
  ctx.bezierCurveTo(x - size, y - size * 0.35, x - size * 0.55, y - size * 1.05, x, y - size * 0.42);
  ctx.bezierCurveTo(x + size * 0.55, y - size * 1.05, x + size, y - size * 0.35, x, y + size * 0.32);
  ctx.closePath();
}

function drawRoundedRectPath(ctx, x, y, rw, rh, r) {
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

function paintBaseLayer(ctx, w, h, key) {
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

  const rng = mulberry32(keySeed(key));

  if (key === "fireworks") {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#050718");
    g.addColorStop(0.55, "#121538");
    g.addColorStop(1, "#1c0e28");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.92, 0, w * 0.5, h * 0.92, w * 0.7);
    glow.addColorStop(0, "rgba(251, 191, 36, 0.22)");
    glow.addColorStop(0.6, "rgba(190, 48, 120, 0.12)");
    glow.addColorStop(1, "rgba(12, 8, 24, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(8, 7, 18, 0.78)";
    for (let i = 0; i < 18; i++) {
      const bw = w * (0.04 + rng() * 0.06);
      const bh = h * (0.08 + rng() * 0.16);
      ctx.fillRect(i * (w / 16) - w * 0.02, h - bh, bw, bh);
    }
  } else if (key === "christmas") {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#0a1226");
    g.addColorStop(0.45, "#1b2848");
    g.addColorStop(0.82, "#2f1522");
    g.addColorStop(1, "#1a0a12");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    drawPineTree(ctx, w * 0.10, h * 0.94, minD / 230);
    drawPineTree(ctx, w * 0.22, h * 0.98, minD / 290);
    drawPineTree(ctx, w * 0.90, h * 0.94, minD / 220);
    drawPineTree(ctx, w * 0.78, h * 0.98, minD / 300);
    drawBokeh(ctx, w, h, rng, 28, ["rgba(255,215,120,A)", "rgba(255,75,95,A)", "rgba(255,245,215,A)"], 0.015, 0.06, 0.06, 0.90, 0.55);
  } else if (key === "winter") {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#040b1a");
    g.addColorStop(0.55, "#0b2442");
    g.addColorStop(1, "#153b5e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(12, 28, 48, 0.84)";
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.76);
    ctx.lineTo(w * 0.22, h * 0.64);
    ctx.lineTo(w * 0.44, h * 0.75);
    ctx.lineTo(w * 0.68, h * 0.62);
    ctx.lineTo(w * 0.88, h * 0.72);
    ctx.lineTo(w, h * 0.68);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  } else if (key === "valentine") {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.42, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.82);
    g.addColorStop(0, "#5e1538");
    g.addColorStop(0.52, "#320b21");
    g.addColorStop(1, "#150510");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    drawBokeh(ctx, w, h, rng, 28, ["rgba(255,115,165,A)", "rgba(244,63,110,A)", "rgba(255,210,228,A)"], 0.02, 0.11, 0.05, 0.95, 0.55);
  } else if (key === "spring") {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#2f95c8");
    g.addColorStop(0.45, "#87d6eb");
    g.addColorStop(0.76, "#d9f5d0");
    g.addColorStop(1, "#5ba664");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const sun = ctx.createRadialGradient(w * 0.78, h * 0.18, 0, w * 0.78, h * 0.18, minD * 0.58);
    sun.addColorStop(0, "rgba(255,252,220,0.92)");
    sun.addColorStop(0.35, "rgba(255,244,180,0.38)");
    sun.addColorStop(1, "rgba(255,244,180,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);
    drawBokeh(ctx, w, h, rng, 20, ["rgba(255,255,240,A)", "rgba(255,215,230,A)"], 0.03, 0.14, 0.08, 0.85, 0.45);
  } else if (key === "sakura") {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#3a224a");
    g.addColorStop(0.42, "#9e517c");
    g.addColorStop(0.78, "#f0a6c2");
    g.addColorStop(1, "#ffdce8");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.72, 0, w * 0.5, h * 0.72, minD * 0.65);
    glow.addColorStop(0, "rgba(255, 240, 248, 0.55)");
    glow.addColorStop(1, "rgba(255, 200, 224, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    drawBokeh(ctx, w, h, rng, 24, ["rgba(255,220,238,A)", "rgba(255,165,205,A)"], 0.02, 0.10, 0.08, 0.92, 0.55);
  } else if (key === "autumn") {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#24130f");
    g.addColorStop(0.42, "#6e311a");
    g.addColorStop(0.76, "#c26a26");
    g.addColorStop(1, "#5e2a14");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const sun = ctx.createRadialGradient(w * 0.28, h * 0.24, 0, w * 0.28, h * 0.24, minD * 0.62);
    sun.addColorStop(0, "rgba(255, 225, 150, 0.72)");
    sun.addColorStop(0.45, "rgba(245, 158, 56, 0.28)");
    sun.addColorStop(1, "rgba(245, 158, 56, 0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);
    drawBokeh(ctx, w, h, rng, 26, ["rgba(255,195,95,A)", "rgba(235,108,45,A)"], 0.02, 0.10, 0.1, 0.9, 0.50);
  } else if (key === "halloween") {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#0b0518");
    g.addColorStop(0.50, "#24103e");
    g.addColorStop(0.84, "#4f1d28");
    g.addColorStop(1, "#180814");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const mx = w * 0.74, my = h * 0.22, mr = minD * 0.11;
    const halo = ctx.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * 3.8);
    halo.addColorStop(0, "rgba(255, 228, 172, 0.78)");
    halo.addColorStop(0.32, "rgba(251, 146, 60, 0.28)");
    halo.addColorStop(1, "rgba(168, 85, 247, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h * 0.65);
    ctx.fillStyle = "rgba(255, 242, 206, 0.92)";
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  } else if (key === "lanterns") {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#120612");
    g.addColorStop(0.52, "#380d18");
    g.addColorStop(1, "#5c1b12");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    drawBokeh(ctx, w, h, rng, 28, ["rgba(255,195,85,A)", "rgba(245,92,48,A)"], 0.015, 0.08, 0.12, 0.95, 0.50);
  } else if (key === "festival") {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#1e0c36");
    g.addColorStop(0.50, "#42113e");
    g.addColorStop(1, "#12244a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    drawBokeh(ctx, w, h, rng, 34, [
      "rgba(244,63,110,A)", "rgba(251,191,36,A)", "rgba(52,211,153,A)", "rgba(56,189,248,A)", "rgba(192,132,252,A)",
    ], 0.02, 0.10, 0.05, 0.95, 0.55);
  } else if (key === "oktoberfest") {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#0b2e66");
    g.addColorStop(0.52, "#1c5da8");
    g.addColorStop(1, "#0f2447");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
    const step = Math.max(26, minD * 0.11);
    for (let y = -step; y < h * 0.65; y += step) {
      for (let x = -step; x < w + step; x += step) {
        if (((Math.round(x / step) + Math.round(y / step)) & 1) === 0) {
          ctx.beginPath();
          ctx.moveTo(x, y - step * 0.48);
          ctx.lineTo(x + step * 0.52, y);
          ctx.lineTo(x, y + step * 0.48);
          ctx.lineTo(x - step * 0.52, y);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
    ctx.restore();
    drawBokeh(ctx, w, h, rng, 26, ["rgba(255,220,145,A)", "rgba(186,230,253,A)"], 0.015, 0.075, 0.08, 0.92, 0.55);
  } else if (key === "emerald") {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.42, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.80);
    g.addColorStop(0, "#0f4c35");
    g.addColorStop(0.55, "#072b20");
    g.addColorStop(1, "#03140f");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    drawBokeh(ctx, w, h, rng, 30, ["rgba(74,222,128,A)", "rgba(250,204,21,A)", "rgba(167,243,208,A)"], 0.015, 0.09, 0.06, 0.94, 0.55);
  } else if (key === "beach") {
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
    drawBokeh(ctx, w, h, rng, 16, ["rgba(255,255,255,A)"], 0.06, 0.20, 0.08, 0.42, 0.50);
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
    shimmer.addColorStop(0, "rgba(255, 190, 118, 0.34)");
    shimmer.addColorStop(0.55, "rgba(220, 96, 118, 0.14)");
    shimmer.addColorStop(1, "rgba(220, 96, 118, 0)");
    ctx.fillStyle = shimmer;
    ctx.fillRect(0, h * 0.60, w, h * 0.40);
    drawPalmSilhouette(ctx, w * 0.10, h * 0.72, minD / 320, 1);
    drawPalmSilhouette(ctx, w * 0.90, h * 0.74, minD / 340, -1);
  } else if (key === "pool") {
    const g = ctx.createLinearGradient(0, 0, w * 0.3, h);
    g.addColorStop(0, "#0b6e99");
    g.addColorStop(0.45, "#0ea5c6");
    g.addColorStop(1, "#074b6e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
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
    drawBokeh(ctx, w, h, rng, 36, [
      "rgba(255,46,158,A)", "rgba(34,211,238,A)", "rgba(168,85,247,A)", "rgba(251,191,36,A)",
    ], 0.015, 0.09, 0.08, 0.96, 0.65);
  } else if (key === "club") {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.36, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    g.addColorStop(0, "#4c0a1c");
    g.addColorStop(0.55, "#23050e");
    g.addColorStop(1, "#0c0206");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    drawBokeh(ctx, w, h, rng, 28, ["rgba(255,40,78,A)", "rgba(255,105,135,A)", "rgba(255,180,95,A)"], 0.02, 0.11, 0.05, 0.95, 0.55);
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
    drawBokeh(ctx, w, h, rng, 34, ["rgba(255,205,120,A)", "rgba(96,165,250,A)", "rgba(255,95,125,A)"], 0.012, 0.07, 0.45, 0.94, 0.65);
  } else if (key === "bedroom") {
    const g = ctx.createRadialGradient(w * 0.22, h * 0.32, 0, w * 0.48, h * 0.5, Math.max(w, h) * 0.85);
    g.addColorStop(0, "#4a271a");
    g.addColorStop(0.45, "#261214");
    g.addColorStop(1, "#12080a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    drawBokeh(ctx, w, h, rng, 28, ["rgba(255,210,138,A)", "rgba(255,152,96,A)", "rgba(255,180,196,A)"], 0.02, 0.11, 0.08, 0.92, 0.55);
  } else if (key === "nebula") {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#070415");
    g.addColorStop(0.5, "#190934");
    g.addColorStop(1, "#0b0620");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    drawBokeh(ctx, w, h, rng, 14, [
      "rgba(168,85,247,A)", "rgba(236,72,153,A)", "rgba(56,189,248,A)",
    ], 0.16, 0.42, 0.1, 0.9, 0.62);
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
    drawPalmSilhouette(ctx, w * 0.12, h * 0.68, minD / 330, 1);
    drawPalmSilhouette(ctx, w * 0.88, h * 0.70, minD / 340, -1);
  } else if (key === "classroom") {
    const sky = ctx.createLinearGradient(0, 0, w * 0.7, h);
    sky.addColorStop(0, "#4f467a");
    sky.addColorStop(0.28, "#b86b77");
    sky.addColorStop(0.58, "#f59e6c");
    sky.addColorStop(1, "#3b232a");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    const sun = ctx.createRadialGradient(w * 0.24, h * 0.26, 0, w * 0.24, h * 0.26, minD * 0.55);
    sun.addColorStop(0, "rgba(255,244,204,0.88)");
    sun.addColorStop(0.45, "rgba(255,176,112,0.34)");
    sun.addColorStop(1, "rgba(255,140,100,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);
    drawBokeh(ctx, w, h, rng, 18, ["rgba(255,200,218,A)", "rgba(255,224,200,A)"], 0.03, 0.10, 0.08, 0.56, 0.78);
    ctx.fillStyle = "rgba(42, 24, 30, 0.54)";
    ctx.fillRect(0, 0, w, h * 0.07);
    ctx.fillRect(0, h * 0.69, w, h * 0.31);
    ctx.fillStyle = "rgba(64, 36, 36, 0.58)";
    ctx.fillRect(0, h * 0.67, w, h * 0.035);
    const cols = 4;
    for (let i = 1; i < cols; i++) {
      ctx.fillRect(w * (i / cols) - minD * 0.010, h * 0.07, minD * 0.020, h * 0.62);
    }
    ctx.fillRect(0, h * 0.38, w, minD * 0.016);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let b = 0; b < 3; b++) {
      const bx = w * (0.14 + b * 0.27);
      const beam = ctx.createLinearGradient(bx, h * 0.08, bx + w * 0.22, h * 0.92);
      beam.addColorStop(0, "rgba(255,226,162,0.22)");
      beam.addColorStop(1, "rgba(255,190,120,0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(bx, h * 0.08);
      ctx.lineTo(bx + w * 0.14, h * 0.08);
      ctx.lineTo(bx + w * 0.36, h * 0.95);
      ctx.lineTo(bx + w * 0.16, h * 0.95);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  } else if (key === "onsen") {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#0b1326");
    sky.addColorStop(0.42, "#1c2541");
    sky.addColorStop(0.62, "#164e63");
    sky.addColorStop(1, "#082936");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(38, 26, 22, 0.72)";
    ctx.fillRect(0, h * 0.26, w, h * 0.32);
    ctx.strokeStyle = "rgba(92, 68, 46, 0.34)";
    ctx.lineWidth = Math.max(1.5, minD * 0.005);
    for (let x = 0; x < w; x += Math.max(14, minD * 0.042)) {
      ctx.beginPath();
      ctx.moveTo(x, h * 0.26);
      ctx.lineTo(x, h * 0.58);
      ctx.stroke();
    }
    const lx = w * 0.82, ly = h * 0.24;
    const lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, minD * 0.30);
    lg.addColorStop(0, "rgba(255,214,142,0.85)");
    lg.addColorStop(0.35, "rgba(249,115,22,0.32)");
    lg.addColorStop(1, "rgba(249,115,22,0)");
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#ffedd5";
    ctx.beginPath();
    ctx.ellipse(lx, ly, minD * 0.036, minD * 0.052, 0, 0, Math.PI * 2);
    ctx.fill();
    const water = ctx.createLinearGradient(0, h * 0.58, 0, h);
    water.addColorStop(0, "#159399");
    water.addColorStop(0.55, "#0d5d6b");
    water.addColorStop(1, "#062530");
    ctx.fillStyle = water;
    ctx.fillRect(0, h * 0.58, w, h * 0.42);
    ctx.fillStyle = "#1d222b";
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.ellipse(w * (0.04 + i * 0.12), h * (0.58 + (i % 2) * 0.015), w * 0.09, h * 0.045, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (key === "shrine") {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#1a1033");
    sky.addColorStop(0.38, "#59254c");
    sky.addColorStop(0.68, "#c24b60");
    sky.addColorStop(1, "#22101a");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    const moon = ctx.createRadialGradient(w * 0.50, h * 0.36, 0, w * 0.50, h * 0.36, minD * 0.46);
    moon.addColorStop(0, "rgba(255,224,200,0.48)");
    moon.addColorStop(0.55, "rgba(244,114,182,0.18)");
    moon.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = moon;
    ctx.fillRect(0, 0, w, h);
    const gx = w * 0.50, gw = Math.min(w * 0.72, minD * 0.84);
    ctx.fillStyle = "#a61c1c";
    ctx.fillRect(gx - gw * 0.34, h * 0.24, gw * 0.075, h * 0.76);
    ctx.fillRect(gx + gw * 0.265, h * 0.24, gw * 0.075, h * 0.76);
    ctx.fillRect(gx - gw * 0.46, h * 0.33, gw * 0.92, minD * 0.036);
    ctx.fillStyle = "#1c0d14";
    ctx.beginPath();
    ctx.moveTo(gx - gw * 0.54, h * 0.21);
    ctx.quadraticCurveTo(gx, h * 0.27, gx + gw * 0.54, h * 0.21);
    ctx.lineTo(gx + gw * 0.50, h * 0.26);
    ctx.quadraticCurveTo(gx, h * 0.30, gx - gw * 0.50, h * 0.26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#c82323";
    ctx.fillRect(gx - gw * 0.48, h * 0.25, gw * 0.96, minD * 0.032);
    drawBokeh(ctx, w, h, rng, 14, ["rgba(255,204,128,A)", "rgba(255,180,206,A)"], 0.025, 0.085, 0.50, 0.90, 0.85);
  } else if (key === "cafe") {
    const wall = ctx.createLinearGradient(0, 0, 0, h);
    wall.addColorStop(0, "#3b1b32");
    wall.addColorStop(0.45, "#6b2b4e");
    wall.addColorStop(0.80, "#4a1d39");
    wall.addColorStop(1, "#260f1e");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255, 224, 240, 0.055)";
    const sw = Math.max(18, minD * 0.065);
    for (let x = 0; x < w; x += sw * 2) {
      ctx.fillRect(x, 0, sw, h);
    }
    ctx.fillStyle = "rgba(255, 240, 248, 0.22)";
    const sc = Math.max(24, minD * 0.09);
    for (let x = 0; x <= w + sc; x += sc) {
      ctx.beginPath();
      ctx.arc(x, h * 0.06, sc * 0.52, 0, Math.PI);
      ctx.fill();
    }
    drawBokeh(ctx, w, h, rng, 26, ["rgba(255,205,228,A)", "rgba(255,236,184,A)", "rgba(255,155,198,A)"], 0.022, 0.09, 0.08, 0.92, 0.88);
  }

  const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, minD * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(6,2,8,0.42)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

function paintAnimatedLayer(ctx, w, h, key, time) {
  if (key === "studio" || !(key in BACKGROUNDS)) return;
  const minD = Math.min(w, h);
  ctx.save();

  if (key === "fireworks") {
    ctx.globalCompositeOperation = "screen";
    const palettes = [
      [255, 215, 110],
      [255, 92, 168],
      [82, 224, 255],
      [255, 138, 76],
      [196, 132, 255],
    ];
    for (let b = 0; b < 5; b++) {
      const period = 3.2 + b * 0.55;
      const age = (time + b * 1.17) % period;
      const phase = age / period;
      if (phase > 0.86) continue;
      const cycle = Math.floor((time + b * 1.17) / period);
      const h1 = Math.sin(cycle * 12.9898 + b * 78.233) * 43758.5453;
      const h2 = Math.sin(cycle * 93.9898 + b * 19.133) * 24634.6345;
      const fx = (0.14 + (h1 - Math.floor(h1)) * 0.72) * w;
      const fy = (0.14 + (h2 - Math.floor(h2)) * 0.42) * h;
      const [cr, cg, cb] = palettes[(b + cycle) % palettes.length];
      const expand = Math.pow(phase / 0.86, 0.52);
      const fadeOut = Math.sin(Math.min(1, phase / 0.86) * Math.PI);
      const maxR = minD * (0.11 + (b % 3) * 0.035);

      if (phase < 0.28) {
        const fg = ctx.createRadialGradient(fx, fy, 0, fx, fy, maxR * 0.75);
        fg.addColorStop(0, `rgba(${cr},${cg},${cb},${(0.55 * (1 - phase / 0.28)).toFixed(3)})`);
        fg.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(fx, fy, maxR * 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
      const sparks = 18;
      for (let s = 0; s < sparks; s++) {
        const ang = (s / sparks) * Math.PI * 2 + b * 0.3;
        const dist = maxR * expand * (0.82 + 0.24 * Math.sin(s * 3.7));
        const sx = fx + Math.cos(ang) * dist;
        const sy = fy + Math.sin(ang) * dist + expand * expand * minD * 0.045;
        const px = fx + Math.cos(ang) * dist * 0.78;
        const py = fy + Math.sin(ang) * dist * 0.78 + expand * expand * minD * 0.030;
        ctx.strokeStyle = `rgba(${cr},${cg},${cb},${(fadeOut * 0.65).toFixed(3)})`;
        ctx.lineWidth = Math.max(1.2, minD * 0.0032);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.stroke();
        ctx.fillStyle = `rgba(255,252,240,${(fadeOut * 0.90).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1.2, minD * 0.0034), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (key === "winter") {
    ctx.globalCompositeOperation = "screen";
    for (let rib = 0; rib < 3; rib++) {
      const yBase = h * (0.16 + rib * 0.11);
      const col = rib === 0 ? "rgba(52,211,153,0.16)" : rib === 1 ? "rgba(56,189,248,0.14)" : "rgba(168,85,247,0.11)";
      const grad = ctx.createLinearGradient(0, yBase - h * 0.12, 0, yBase + h * 0.22);
      grad.addColorStop(0, "rgba(52,211,153,0)");
      grad.addColorStop(0.45, col);
      grad.addColorStop(1, "rgba(52,211,153,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, yBase + h * 0.22);
      for (let i = 0; i <= 16; i++) {
        const px = (i / 16) * w;
        const wave = Math.sin(i * 0.45 + time * (0.45 + rib * 0.18) + rib * 2.1) * h * 0.065;
        ctx.lineTo(px, yBase + wave);
      }
      ctx.lineTo(w, yBase + h * 0.22);
      ctx.closePath();
      ctx.fill();
    }
    for (let i = 0; i < 28; i++) {
      const sx = ((i * 73.1 + time * 8) % 100) / 100 * w;
      const sy = ((i * 39.7 + time * (10 + (i % 4) * 3)) % 100) / 100 * h;
      const tw = 0.35 + 0.55 * Math.sin(time * 2.2 + i * 1.9);
      ctx.fillStyle = `rgba(220,248,255,${tw.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(1.0, minD * 0.0028), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (key === "christmas") {
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 24; i++) {
      const lx = ((i * 19.3 + 4) % 94 + 3) / 100 * w;
      const ly = (0.08 + ((i * 31.7) % 62) / 100) * h;
      const tw = 0.28 + 0.62 * (0.5 + 0.5 * Math.sin(time * (1.8 + (i % 5) * 0.4) + i * 2.3));
      const col = i % 3 === 0 ? "255,220,130" : i % 3 === 1 ? "255,95,115" : "255,248,230";
      const r = minD * (0.012 + (i % 4) * 0.005);
      const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, r);
      g.addColorStop(0, `rgba(${col},${tw.toFixed(3)})`);
      g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, ly, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 22; i++) {
      const sx = (((i * 47.3) % 100) / 100 + Math.sin(time * 0.7 + i) * 0.025) * w;
      const sy = (((i * 29.1 + time * (6 + (i % 4) * 2.5)) % 100) / 100) * h;
      ctx.fillStyle = "rgba(255,250,255,0.45)";
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(1.2, minD * (0.0022 + (i % 3) * 0.0012)), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (key === "valentine") {
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 16; i++) {
      const p = ((i * 0.067 + time * (0.032 + (i % 4) * 0.008)) % 1.15) - 0.08;
      const hy = (1 - p) * h;
      const hx = (((i * 37.7 + 9) % 88 + 6) / 100) * w + Math.sin(time * 1.1 + i * 2.1) * minD * 0.03;
      const sz = minD * (0.016 + (i % 4) * 0.007);
      const a = Math.sin(Math.max(0, Math.min(1, p)) * Math.PI) * 0.44;
      ctx.fillStyle = i % 2 === 0 ? `rgba(255,110,165,${a.toFixed(3)})` : `rgba(255,180,210,${a.toFixed(3)})`;
      drawHeartPath(ctx, hx, hy, sz);
      ctx.fill();
    }
  } else if (key === "spring" || key === "sakura") {
    const isSakura = key === "sakura";
    for (let i = 0; i < 24; i++) {
      const p = (i * 0.045 + time * (0.038 + (i % 5) * 0.009)) % 1.12;
      const py = (p - 0.06) * h;
      const px = (((i * 41.3 + time * (8 + (i % 3) * 3)) % 108) - 4) / 100 * w + Math.sin(time * 1.4 + i) * minD * 0.025;
      const r = minD * (0.0065 + (i % 3) * 0.0028);
      const a = Math.sin(Math.max(0, Math.min(1, p)) * Math.PI) * 0.68;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(time * (0.8 + (i % 3) * 0.35) + i * 1.7);
      ctx.fillStyle = isSakura
        ? (i % 2 === 0 ? `rgba(255,205,228,${a.toFixed(3)})` : `rgba(255,238,246,${a.toFixed(3)})`)
        : (i % 3 === 0 ? `rgba(255,250,210,${a.toFixed(3)})` : i % 3 === 1 ? `rgba(255,195,220,${a.toFixed(3)})` : `rgba(255,255,255,${a.toFixed(3)})`);
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.45, r * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (key === "autumn") {
    const cols = ["245,158,36", "220,88,38", "185,48,38", "251,191,36"];
    for (let i = 0; i < 20; i++) {
      const p = (i * 0.052 + time * (0.036 + (i % 4) * 0.009)) % 1.12;
      const py = (p - 0.06) * h;
      const px = (((i * 53.7 + time * (5 + (i % 3) * 2.2)) % 108) - 4) / 100 * w + Math.sin(time * 1.3 + i * 2.0) * minD * 0.035;
      const r = minD * (0.0085 + (i % 3) * 0.0032);
      const a = Math.sin(Math.max(0, Math.min(1, p)) * Math.PI) * 0.72;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(time * (0.9 + (i % 3) * 0.4) + i);
      ctx.fillStyle = `rgba(${cols[i % cols.length]},${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.5, r * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (key === "halloween") {
    ctx.globalCompositeOperation = "screen";
    for (let m = 0; m < 4; m++) {
      const mx = (((m * 32 + time * (3.5 + m)) % 130) - 15) / 100 * w;
      const my = h * (0.72 + (m % 2) * 0.14);
      const mr = minD * 0.34;
      const g = ctx.createRadialGradient(mx, my, 0, mx, my, mr);
      g.addColorStop(0, m % 2 === 0 ? "rgba(168,85,247,0.16)" : "rgba(251,146,60,0.12)");
      g.addColorStop(1, "rgba(168,85,247,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "rgba(14, 6, 22, 0.72)";
    for (let b = 0; b < 6; b++) {
      const bx = (((b * 23 + time * (9 + b * 2.2)) % 120) - 10) / 100 * w;
      const by = h * (0.16 + (b % 3) * 0.13) + Math.sin(time * 2.4 + b * 2) * minD * 0.025;
      const flap = Math.sin(time * 9.5 + b * 3.1) * 0.45;
      const sz = minD * (0.014 + (b % 2) * 0.006);
      ctx.save();
      ctx.translate(bx, by);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-sz * 0.8, -sz * (0.7 + flap), -sz * 1.5, sz * (0.1 - flap * 0.6));
      ctx.quadraticCurveTo(-sz * 0.7, sz * 0.25, 0, sz * 0.35);
      ctx.quadraticCurveTo(sz * 0.7, sz * 0.25, sz * 1.5, sz * (0.1 - flap * 0.6));
      ctx.quadraticCurveTo(sz * 0.8, -sz * (0.7 + flap), 0, 0);
      ctx.fill();
      ctx.restore();
    }
  } else if (key === "lanterns") {
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 14; i++) {
      const p = ((i * 0.075 + time * (0.022 + (i % 4) * 0.006)) % 1.16) - 0.08;
      const ly = (1 - p) * h;
      const lx = (((i * 31.3 + 8) % 86 + 7) / 100) * w + Math.sin(time * 0.8 + i * 2.4) * minD * 0.022;
      const rw = minD * (0.014 + (i % 3) * 0.006);
      const rh = rw * 1.38;
      const a = Math.sin(Math.max(0, Math.min(1, p)) * Math.PI);
      const halo = ctx.createRadialGradient(lx, ly, 0, lx, ly, rw * 3.4);
      halo.addColorStop(0, `rgba(255, 210, 108, ${(a * 0.45).toFixed(3)})`);
      halo.addColorStop(0.5, `rgba(245, 105, 42, ${(a * 0.16).toFixed(3)})`);
      halo.addColorStop(1, "rgba(245, 105, 42, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lx, ly, rw * 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 224, 140, ${(a * 0.78).toFixed(3)})`;
      drawRoundedRectPath(ctx, lx - rw * 0.5, ly - rh * 0.5, rw, rh, rw * 0.25);
      ctx.fill();
    }
  } else if (key === "festival" || key === "club") {
    ctx.globalCompositeOperation = "screen";
    const beams = key === "club"
      ? [[0.18, "255,34,74", 0.22], [0.82, "255,68,124", 0.20]]
      : [[0.16, "244,63,110", 0.18], [0.50, "56,189,248", 0.16], [0.84, "251,191,36", 0.18]];
    beams.forEach(([bx, col, al], idx) => {
      const sway = Math.sin(time * (0.65 + idx * 0.22) + idx * 2.1) * 0.26;
      const targetX = (1 - bx + sway) * w;
      const beam = ctx.createLinearGradient(w * bx, 0, targetX, h * 0.92);
      beam.addColorStop(0, `rgba(${col},${al})`);
      beam.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(w * bx - minD * 0.035, 0);
      ctx.lineTo(w * bx + minD * 0.035, 0);
      ctx.lineTo(targetX + minD * 0.34, h);
      ctx.lineTo(targetX - minD * 0.34, h);
      ctx.closePath();
      ctx.fill();
    });
  } else if (key === "pool") {
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 18; i++) {
      const cx = (((i * 29.7 + 7) % 94 + 3) / 100) * w + Math.sin(time * 0.7 + i) * minD * 0.025;
      const cy = (((i * 43.1 + 5) % 92 + 4) / 100) * h + Math.cos(time * 0.6 + i * 1.4) * minD * 0.022;
      const rx = (0.06 + (i % 5) * 0.028) * minD * (0.88 + 0.16 * Math.sin(time * 1.2 + i * 1.7));
      const ry = rx * 0.62;
      const a = 0.10 + 0.11 * (0.5 + 0.5 * Math.sin(time * 1.4 + i * 2.1));
      ctx.strokeStyle = `rgba(165,248,255,${a.toFixed(3)})`;
      ctx.lineWidth = Math.max(1.4, minD * 0.005);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, time * 0.15 + i, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (key === "beach" || key === "sunset" || key === "resort") {
    ctx.globalCompositeOperation = "screen";
    const yMin = key === "beach" ? 0.57 : 0.62;
    const ySpan = key === "beach" ? 0.21 : 0.32;
    const col = key === "sunset" ? "255,202,128" : key === "resort" ? "125,249,255" : "255,252,225";
    for (let i = 0; i < 24; i++) {
      const gx = (((i * 37.3 + 5) % 92 + 4) / 100) * w + Math.sin(time * 1.1 + i) * minD * 0.015;
      const gy = (yMin + ((i * 23.1) % 100) / 100 * ySpan) * h;
      const tw = 0.16 + 0.52 * Math.pow(0.5 + 0.5 * Math.sin(time * (2.2 + (i % 4) * 0.5) + i * 2.7), 2);
      const r = minD * (0.014 + (i % 3) * 0.009);
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, r);
      g.addColorStop(0, `rgba(${col},${tw.toFixed(3)})`);
      g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(gx, gy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (key === "nebula") {
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 85; i++) {
      const sx = (((i * 61.7 + 3) % 98 + 1) / 100) * w;
      const sy = (((i * 37.9 + 7) % 98 + 1) / 100) * h;
      const tw = 0.25 + 0.72 * (0.5 + 0.5 * Math.sin(time * (1.4 + (i % 5) * 0.55) + i * 2.1));
      const sr = (0.6 + (i % 3) * 0.55) * Math.max(1, minD / 560);
      ctx.fillStyle = `rgba(255,250,255,${tw.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (key === "bedroom") {
    ctx.globalCompositeOperation = "screen";
    const pulse = 0.88 + 0.12 * Math.sin(time * 2.6) + 0.06 * Math.sin(time * 6.1);
    const lamp = ctx.createRadialGradient(w * 0.20, h * 0.36, 0, w * 0.20, h * 0.36, minD * 0.55 * pulse);
    lamp.addColorStop(0, `rgba(255,208,132,${(0.54 * pulse).toFixed(3)})`);
    lamp.addColorStop(0.5, `rgba(232,126,64,${(0.18 * pulse).toFixed(3)})`);
    lamp.addColorStop(1, "rgba(232,126,64,0)");
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, w, h);
  } else {
    ctx.globalCompositeOperation = "screen";
    const palette = key === "emerald"
      ? ["110,250,150", "250,210,60"]
      : key === "oktoberfest"
        ? ["255,224,142", "180,225,255"]
        : key === "nightbridge"
          ? ["255,205,125", "96,165,250"]
          : ["255,58,165", "34,211,238", "192,132,252"];
    for (let i = 0; i < 20; i++) {
      const bx = (((i * 43.7 + 7) % 92 + 4) / 100) * w + Math.sin(time * (0.55 + (i % 4) * 0.18) + i) * minD * 0.025;
      const by = (((i * 29.3 + 9) % 88 + 6) / 100) * h + Math.cos(time * (0.48 + (i % 3) * 0.16) + i * 1.6) * minD * 0.022;
      const tw = 0.20 + 0.50 * (0.5 + 0.5 * Math.sin(time * (1.5 + (i % 4) * 0.45) + i * 2.2));
      const r = minD * (0.014 + (i % 4) * 0.008);
      const col = palette[i % palette.length];
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, r);
      g.addColorStop(0, `rgba(${col},${tw.toFixed(3)})`);
      g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (key === "classroom") {
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 20; i++) {
      const mx = ((i * 0.173 + time * (0.014 + (i % 4) * 0.004)) % 1.08 - 0.04) * w;
      const my = ((i * 0.241 + time * (0.022 + (i % 3) * 0.006)) % 1.08 - 0.04) * h;
      const tw = 0.22 + 0.55 * (0.5 + 0.5 * Math.sin(time * 2.0 + i * 1.9));
      const r = minD * (0.005 + (i % 3) * 0.003);
      ctx.fillStyle = i % 3 === 0 ? `rgba(255,205,222,${tw.toFixed(3)})` : `rgba(255,236,178,${tw.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(mx, my, r * (i % 3 === 0 ? 1.6 : 1.0), r, time * 0.8 + i, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (key === "onsen") {
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 12; i++) {
      const prog = ((time * (0.085 + (i % 4) * 0.022) + i * 0.19) % 1.0);
      const sx = w * (0.08 + ((i * 0.173) % 0.84)) + Math.sin(time * 0.9 + i * 1.7) * minD * 0.05;
      const sy = h * (0.86 - prog * 0.62);
      const r = minD * (0.06 + prog * 0.11);
      const alpha = Math.sin(prog * Math.PI) * 0.15;
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
      g.addColorStop(0, `rgba(224,248,255,${alpha.toFixed(3)})`);
      g.addColorStop(1, "rgba(224,248,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 10; i++) {
      const ry = h * (0.63 + i * 0.036);
      const rx = w * (0.12 + ((i * 0.23 + time * 0.025) % 0.76));
      ctx.fillStyle = "rgba(180,248,255,0.16)";
      ctx.fillRect(rx, ry, minD * (0.07 + (i % 3) * 0.04), Math.max(1.2, minD * 0.004));
    }
  } else if (key === "shrine") {
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 22; i++) {
      const px = ((i * 0.137 + time * (0.024 + (i % 3) * 0.008)) % 1.1 - 0.05) * w;
      const py = ((i * 0.219 + time * (0.038 + (i % 4) * 0.010)) % 1.1 - 0.05) * h;
      const r = minD * (0.006 + (i % 3) * 0.003);
      ctx.fillStyle = i % 4 === 0 ? "rgba(255,216,154,0.52)" : "rgba(255,192,216,0.58)";
      ctx.beginPath();
      ctx.ellipse(px, py, r * 1.5, r * 0.85, time * 1.3 + i, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (key === "cafe") {
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 18; i++) {
      const bx = w * (0.06 + (i / 17) * 0.88);
      const sag = Math.sin((i / 17) * Math.PI) * h * 0.07;
      const by = h * 0.08 + sag;
      const tw = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(time * 2.6 + i * 1.3));
      const r = minD * 0.022;
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, r);
      g.addColorStop(0, `rgba(255,236,196,${tw.toFixed(3)})`);
      g.addColorStop(1, "rgba(255,180,212,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function paintBackdrop(canvas, key = "studio", sampleTime = 2.4) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width, h = canvas.height;
  if (!w || !h) return;
  paintBaseLayer(ctx, w, h, key);
  if (key !== "studio") {
    paintAnimatedLayer(ctx, w, h, key, sampleTime);
  }
}

let activeBg = "studio";
let bgCanvas = null;
let bgCtx = null;
let baseCanvas = null;
let baseCtx = null;
let animEnabled = !matchMedia("(prefers-reduced-motion: reduce)").matches;
let bgTime = 2.4;
let accumDt = 0;

function rebuildBaseCache() {
  if (!bgCanvas || !baseCanvas) return;
  if (baseCanvas.width !== bgCanvas.width || baseCanvas.height !== bgCanvas.height) {
    baseCanvas.width = bgCanvas.width;
    baseCanvas.height = bgCanvas.height;
  }
  paintBaseLayer(baseCtx, baseCanvas.width, baseCanvas.height, activeBg);
  renderCurrentFrame();
}

function renderCurrentFrame() {
  if (!bgCanvas || !bgCtx || !baseCanvas) return;
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
  bgCtx.drawImage(baseCanvas, 0, 0);
  if (activeBg !== "studio") {
    paintAnimatedLayer(bgCtx, bgCanvas.width, bgCanvas.height, activeBg, bgTime);
  }
}

export function initBackgroundCanvas() {
  bgCanvas = document.getElementById("bg-canvas");
  bgCtx = bgCanvas?.getContext("2d") ?? null;
  baseCanvas = document.createElement("canvas");
  baseCtx = baseCanvas.getContext("2d");
  resizeBackgroundCanvas();
  addEventListener("resize", resizeBackgroundCanvas);
  return bgCanvas;
}

export function resizeBackgroundCanvas() {
  if (!bgCanvas) return;
  const dpr = Math.min(devicePixelRatio || 1, 1.35);
  const w = Math.max(1, Math.round(innerWidth * dpr));
  const h = Math.max(1, Math.round(innerHeight * dpr));
  if (bgCanvas.width !== w || bgCanvas.height !== h) {
    bgCanvas.width = w;
    bgCanvas.height = h;
  }
  rebuildBaseCache();
}

export function setBackground(key) {
  activeBg = key in BACKGROUNDS ? key : "studio";
  if (bgCanvas) {
    bgCanvas.hidden = activeBg === "studio";
    if (!bgCanvas.hidden) rebuildBaseCache();
  }
  return BACKGROUNDS[activeBg];
}

export function setBackgroundAnimated(on) {
  animEnabled = Boolean(on);
  if (!bgCanvas?.hidden) renderCurrentFrame();
}

export function tickBackground(dt, lowPower = false) {
  if (!animEnabled || !bgCanvas || bgCanvas.hidden || activeBg === "studio") return;
  bgTime += dt;
  accumDt += dt;
  const step = lowPower ? (1 / 18) : (1 / 30);
  if (accumDt < step) return;
  accumDt = 0;
  renderCurrentFrame();
}

export function getBackgroundConfig(key = activeBg) {
  return BACKGROUNDS[key] ?? BACKGROUNDS.studio;
}

export function paintCurrentBackdrop(canvas, key = activeBg) {
  paintBackdrop(canvas, key in BACKGROUNDS ? key : activeBg, bgTime);
}

export function getBackgroundCanvas() {
  return bgCanvas;
}
