// Booboink Universal Edition · micv389 · v2.9.0 — Fork von SlimeCodex/Booboink (MIT)
// 7 lightweight 3D seasonal foreground particle effects (sparkles, confetti, hearts, petals,
// autumn leaves, clovers, bats) built with procedural canvas sprites and gentle jiggle reactivity.
import * as THREE from "three";
import { quality } from "./stage.js";

export const SEASON_EFFECTS = {
  none:     "Aus",
  sparkles: "Gold-Funken",
  confetti: "Konfetti",
  hearts:   "Herzen",
  petals:   "Blütenblätter",
  leaves:   "Herbstlaub",
  clovers:  "Kleeblätter",
  bats:     "Fledermäuse",
};

const COUNT_BY_QUALITY = [40, 36, 26, 16];
const texCache = new Map();

function makeSpriteTexture(kind) {
  if (texCache.has(kind)) return texCache.get(kind);
  const c = document.createElement("canvas");
  c.width = 64; c.height = 64;
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, 64, 64);

  if (kind === "sparkles") {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 26);
    g.addColorStop(0, "rgba(255,255,240,1)");
    g.addColorStop(0.28, "rgba(255,222,120,0.85)");
    g.addColorStop(1, "rgba(255,200,80,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(32, 8); ctx.quadraticCurveTo(34, 30, 56, 32);
    ctx.quadraticCurveTo(34, 34, 32, 56); ctx.quadraticCurveTo(30, 34, 8, 32);
    ctx.quadraticCurveTo(30, 30, 32, 8);
    ctx.fill();
  } else if (kind === "confetti") {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(19, 20); ctx.lineTo(45, 20); ctx.quadraticCurveTo(50, 20, 50, 25);
    ctx.lineTo(50, 39); ctx.quadraticCurveTo(50, 44, 45, 44);
    ctx.lineTo(19, 44); ctx.quadraticCurveTo(14, 44, 14, 39);
    ctx.lineTo(14, 25); ctx.quadraticCurveTo(14, 20, 19, 20);
    ctx.fill();
  } else if (kind === "hearts") {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(32, 50);
    ctx.bezierCurveTo(6, 34, 8, 12, 23, 14);
    ctx.bezierCurveTo(29, 15, 32, 21, 32, 23);
    ctx.bezierCurveTo(32, 21, 35, 15, 41, 14);
    ctx.bezierCurveTo(56, 12, 58, 34, 32, 50);
    ctx.fill();
  } else if (kind === "petals") {
    const g = ctx.createRadialGradient(26, 24, 2, 32, 32, 26);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.7, "rgba(255,228,240,0.95)");
    g.addColorStop(1, "rgba(255,190,218,0.65)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(32, 10);
    ctx.bezierCurveTo(52, 18, 52, 46, 32, 54);
    ctx.bezierCurveTo(12, 46, 12, 18, 32, 10);
    ctx.fill();
  } else if (kind === "leaves") {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(32, 8);
    ctx.bezierCurveTo(52, 18, 54, 42, 32, 54);
    ctx.bezierCurveTo(10, 42, 12, 18, 32, 8);
    ctx.fill();
    ctx.strokeStyle = "rgba(90,35,10,0.45)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(32, 12); ctx.lineTo(32, 56);
    ctx.stroke();
  } else if (kind === "clovers") {
    ctx.fillStyle = "#ffffff";
    for (const [cx, cy] of [[32, 20], [20, 32], [44, 32], [32, 42]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(32, 42); ctx.quadraticCurveTo(34, 54, 28, 58);
    ctx.stroke();
  } else if (kind === "bats") {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(32, 24);
    ctx.quadraticCurveTo(18, 12, 6, 30);
    ctx.quadraticCurveTo(18, 32, 24, 38);
    ctx.lineTo(32, 42);
    ctx.lineTo(40, 38);
    ctx.quadraticCurveTo(46, 32, 58, 30);
    ctx.quadraticCurveTo(46, 12, 32, 24);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(kind, tex);
  return tex;
}

const PALETTES = {
  sparkles: [0xfff4c2, 0xffd166, 0xffe08a, 0xffffff],
  confetti: [0xf43f5e, 0xfbbf24, 0x34d399, 0x38bdf8, 0xc084fc, 0xfb7185],
  hearts:   [0xff4d88, 0xff85b3, 0xf43f5e, 0xffb3cc],
  petals:   [0xffd6e8, 0xffb8d4, 0xfff0f6, 0xf9a8d4],
  leaves:   [0xf59e0b, 0xea580c, 0xdc2626, 0xfbbf24],
  clovers:  [0x22c55e, 0x4ade80, 0x16a34a, 0x86efac],
  bats:     [0x2d1646, 0x581c87, 0xf97316, 0x1e112e],
};

export const effectGroup = new THREE.Group();
effectGroup.name = "season_effects";
effectGroup.visible = false;

let activeType = "none";
let particles = [];

function clearEffects() {
  for (const p of particles) {
    p.sprite.material.dispose();
  }
  effectGroup.clear();
  particles = [];
}

function respawn(p, randomY = false) {
  const rises = activeType === "hearts" || activeType === "sparkles";
  p.x = (Math.random() - 0.5) * 0.44;
  p.y = randomY ? ((Math.random() - 0.5) * 0.38) : (rises ? -0.22 - Math.random() * 0.06 : 0.22 + Math.random() * 0.06);
  p.z = 0.14 + Math.random() * 0.11;
  p.vx = (Math.random() - 0.5) * 0.025;
  p.vy = rises ? (0.028 + Math.random() * 0.036) : -(0.032 + Math.random() * 0.042);
  p.phase = Math.random() * Math.PI * 2;
  p.spin = (Math.random() - 0.5) * 2.6;
  p.baseScale = activeType === "sparkles"
    ? (0.012 + Math.random() * 0.014)
    : activeType === "bats"
      ? (0.020 + Math.random() * 0.014)
      : (0.013 + Math.random() * 0.013);
}

export function setSeasonEffect(type = "none", visible = true) {
  const next = type in SEASON_EFFECTS ? type : "none";
  if (next === "none" || !visible) {
    if (next === "none" && activeType !== "none") {
      clearEffects();
      activeType = "none";
    }
    effectGroup.visible = false;
    return;
  }

  const targetCount = COUNT_BY_QUALITY[quality] ?? 32;
  if (next !== activeType || particles.length !== targetCount) {
    clearEffects();
    activeType = next;
    const tex = makeSpriteTexture(next);
    const pal = PALETTES[next] ?? PALETTES.sparkles;
    const additive = next === "sparkles" || next === "hearts";

    for (let i = 0; i < targetCount; i++) {
      const mat = new THREE.SpriteMaterial({
        map: tex,
        color: pal[i % pal.length],
        transparent: true,
        opacity: additive ? 0.85 : 0.88,
        depthWrite: false,
        blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.frustumCulled = false;
      effectGroup.add(sprite);
      const p = { sprite, x: 0, y: 0, z: 0.18, vx: 0, vy: 0, phase: 0, spin: 0, baseScale: 0.016 };
      respawn(p, true);
      sprite.position.set(p.x, p.y, p.z);
      sprite.scale.set(p.baseScale, p.baseScale, 1);
      particles.push(p);
    }
  }
  effectGroup.visible = true;
}

export function shakeSeasonEffects(strength = 1.0) {
  if (!effectGroup.visible || !particles.length) return;
  for (const p of particles) {
    p.vx += (Math.random() - 0.5) * 0.14 * strength;
    p.vy += (0.04 + Math.random() * 0.08) * strength;
  }
}

export function updateSeasonEffects(dt) {
  if (!effectGroup.visible || !particles.length) return;
  const rises = activeType === "hearts" || activeType === "sparkles";
  const now = performance.now() * 0.001;

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const targetVy = rises ? (0.032 + (i % 5) * 0.006) : -(0.035 + (i % 5) * 0.007);
    p.vy += (targetVy - p.vy) * Math.min(1, dt * 1.8);
    p.vx *= Math.exp(-dt * 1.5);

    const flutter = Math.sin(now * (1.8 + (i % 4) * 0.4) + p.phase) * 0.028;
    p.x += (p.vx + flutter) * dt;
    p.y += p.vy * dt;

    if ((rises && p.y > 0.24) || (!rises && p.y < -0.24) || Math.abs(p.x) > 0.27) {
      respawn(p, false);
    }

    p.sprite.position.set(p.x, p.y, p.z);
    if (activeType === "confetti" || activeType === "petals" || activeType === "leaves" || activeType === "clovers") {
      p.sprite.material.rotation += p.spin * dt;
      const flip = 0.55 + 0.45 * Math.abs(Math.cos(now * 2.6 + p.phase));
      p.sprite.scale.set(p.baseScale, p.baseScale * flip, 1);
    } else if (activeType === "bats") {
      const flap = 0.65 + 0.35 * Math.sin(now * 11.0 + p.phase);
      p.sprite.scale.set(p.baseScale * 1.35, p.baseScale * flap, 1);
    } else {
      const pulse = 0.78 + 0.28 * Math.sin(now * 3.4 + p.phase);
      p.sprite.scale.set(p.baseScale * pulse, p.baseScale * pulse, 1);
    }

    const edgeFade = 1 - Math.max(0, (Math.abs(p.y) - 0.16) / 0.08);
    p.sprite.material.opacity = Math.max(0, Math.min(0.90, edgeFade * 0.88));
  }
}
