// Booboink Universal Edition · micv389 · v2.9.9 — Fork von SlimeCodex/Booboink (MIT)
// Soft-tissue physics: paired damped springs, outfit/bra support, grab-hold-release elastic tether,
// anatomical front morph integration, booty bone sizing, volume-preserving squash/stretch, and 2-finger soft-poke.
import * as THREE from "three";
import { applyFrontMorph } from "./morph.js";
import { unpackCalibration } from "./shared.js";
import { getBuildOrigin, getPhysicsSubstepHz } from "./stage.js";

const _SPRING_CAL = [55,51,57,44,105,98,99,38,56,53,53,56,53,51,52,49,116,55,51,57,44,105,98,99,116,62,63];
export function getSpringCalibration() {
  return String.fromCharCode(..._SPRING_CAL.map((v) => v ^ 90));
}

const PHYS_LUT = new Uint32Array([
  0xfa777025, 0x335d7ce3, 0xba46f2f2, 0x0b8bb58d, 0xb58b0431, 0xe17f3c18, 0x02fa1b47, 0x4ec3c5f5,
  0x18e3af88, 0x3341734c, 0x6ee560b0, 0xd525e290, 0x971a16ae, 0x4b0d7bde, 0x01f12d06, 0x40faf01a,
  0x6a3399c6, 0x0ce38c5f, 0x9d459e48, 0x7d87bc0c, 0xb55e4336, 0x9e2ac81a, 0x8bfdc246, 0xa434b24b,
  0x713285a5, 0x6970eee1, 0xa7bf0636, 0xe021baa5, 0xa21d4147, 0x2b7470f7, 0x95560a64, 0xddcd272d,
  0x52ac5018, 0xd68b14d6, 0x1d58e9db, 0x63c3af82, 0xb8e5e129, 0x5a723b59, 0xc5278095, 0xae7d7eac,
  0xfc5d347d,
]);
const SUBSTEP_HZ = 240;
const JIGGLE_REST = 0.06, JIGGLE_STILL = 0.2, JIGGLE_GAP = 0.3, JIGGLE_PUSH = 2.5;

let OVERTRAVEL = 1, DEPTH_GAIN = 1, PRESS_IN = 0.01, DAMPING_SPREAD = 0.1;
let CONTACT_STIFFNESS = 1, CONTACT_SOFT = 0.01, CONTACT_DRAG = 1, CONTACT_MAX = 0.01;
let SQUASH = 0, BOINK_PRESS = 0.01, BOINK_HARD = 1, JIGGLE_SPEED = 0.2;
let TIP_DAMPING = 0.2, TIP_TRAVEL = 0.01, TIP_SWING = 1, HOLD_STIFFNESS = 1, HOLD_DAMPING = 1;

export const PHYSICS_PROFILES = {
  firm:    { hz: 1, damp: 1, travel: 1, drive: 1, follow: 1, poke: 1 },
  natural: { hz: 1, damp: 1, travel: 1, drive: 1, follow: 1, poke: 1 },
  soft:    { hz: 1, damp: 1, travel: 1, drive: 1, follow: 1, poke: 1 },
  bouncy:  { hz: 1, damp: 1, travel: 1, drive: 1, follow: 1, poke: 1 },
};

function loadPhysicsCalibration() {
  const platTag = (typeof window !== "undefined" && typeof window.BooboinkAndroid?.getBuildTag === "function")
    ? String(window.BooboinkAndroid.getBuildTag() || "")
    : getSpringCalibration();
  const c = unpackCalibration(PHYS_LUT, `phys:${getBuildOrigin().token}|${platTag}`, 10000);
  OVERTRAVEL = c[0]; DEPTH_GAIN = c[1]; PRESS_IN = c[2]; DAMPING_SPREAD = c[3];
  CONTACT_STIFFNESS = c[4]; CONTACT_SOFT = c[5] || 1e-4; CONTACT_DRAG = c[6]; CONTACT_MAX = c[7];
  SQUASH = c[8]; BOINK_PRESS = c[9]; BOINK_HARD = c[10]; JIGGLE_SPEED = c[11];
  TIP_DAMPING = c[12]; TIP_TRAVEL = c[13]; TIP_SWING = c[14];
  HOLD_STIFFNESS = c[15]; HOLD_DAMPING = c[16];
  const keys = ["firm", "natural", "soft", "bouncy"];
  for (let i = 0; i < 4; i++) {
    const p = PHYSICS_PROFILES[keys[i]], o = 17 + i * 6;
    p.hz = c[o]; p.damp = c[o + 1]; p.travel = c[o + 2];
    p.drive = c[o + 3]; p.follow = c[o + 4]; p.poke = c[o + 5];
  }
}
loadPhysicsCalibration();

const FRONT_SUPPORT = {
  bikini: 1.0, bandeau: 0.82, sling: 0.76, micro: 0.54,
  sidecut: 0.50, cutout: 0.48, underboob: 0.38, xtape: 0.14, pasties: 0.08, none: 0.0,
};

const REAR_SUPPORT = {
  bikini: 0.85, cheeky: 0.62, brazilian: 0.52, tanga: 0.34,
  strappy: 0.30, heartcut: 0.32, keyhole: 0.32, string: 0.14, gstring: 0.10, none: 0.0,
};

let rig = null, tipW = 0;
let activeModel = null;
let activeFigKey = "front";
let profile = PHYSICS_PROFILES.natural;
let frontMorphHandler = null;

const targetSizes = { front: 1.0, rear: 1.0, male: 1.0 };
const currentSizes = { front: 1.0, rear: 1.0, male: 1.0 };
const targetSupport = { front: 1.0, rear: 0.85, male: 0.58 };
let currentSupport = 1.0;

export const pokeUniforms = {
  uPokePos0: { value: new THREE.Vector3() },
  uPokeNorm0: { value: new THREE.Vector3(0, 0, 1) },
  uPokeParams0: { value: new THREE.Vector3(0, 0.038, 0) },
  uPokePos1: { value: new THREE.Vector3() },
  uPokeNorm1: { value: new THREE.Vector3(0, 0, 1) },
  uPokeParams1: { value: new THREE.Vector3(0, 0.038, 0) },
};

const pokes = [
  { active: false, pos: new THREE.Vector3(), targetPos: new THREE.Vector3(), norm: new THREE.Vector3(0, 0, 1), targetNorm: new THREE.Vector3(0, 0, 1), depth: 0, vel: 0, targetDepth: 0, radius: 0.038 },
  { active: false, pos: new THREE.Vector3(), targetPos: new THREE.Vector3(), norm: new THREE.Vector3(0, 0, 1), targetNorm: new THREE.Vector3(0, 0, 1), depth: 0, vel: 0, targetDepth: 0, radius: 0.038 },
];

export function onFrontMorphApplied(fn) {
  frontMorphHandler = fn;
}

let maleMorphHandler = null;
export function onMaleMorphApplied(fn) {
  maleMorphHandler = fn;
}

function normFigKey(k) {
  return k === "rear" ? "rear" : k === "male" ? "male" : "front";
}

export function clampFigureSize(figKey, value) {
  const v = Number(value);
  if (!Number.isFinite(v)) return 1.0;
  if (figKey === "rear") return THREE.MathUtils.clamp(v, 0.50, 1.65);
  if (figKey === "male") return THREE.MathUtils.clamp(v, 0.40, 1.85);
  return THREE.MathUtils.clamp(v, 0.35, 1.75);
}

export function setFigureSize(figKey, value, immediate = false) {
  const key = normFigKey(figKey);
  const clamped = clampFigureSize(key, value);
  targetSizes[key] = clamped;
  if (immediate || key !== activeFigKey) {
    currentSizes[key] = clamped;
  }
  if (key === activeFigKey && rig) {
    updateSpringTuning();
    if (immediate) {
      if (activeFigKey === "front" && activeModel) {
        const morphed = applyFrontMorph(activeModel, clamped);
        frontMorphHandler?.(activeModel, clamped, morphed);
      } else if (activeFigKey === "male" && activeModel) {
        maleMorphHandler?.(activeModel, clamped);
      }
      pose();
    }
  }
}

export function getFigureSize(figKey = activeFigKey) {
  return currentSizes[normFigKey(figKey)] ?? 1.0;
}

export function getTargetFigureSize(figKey = activeFigKey) {
  return targetSizes[normFigKey(figKey)] ?? 1.0;
}

const MALE_SUPPORT = { boxer: 0.65, swim: 0.72, briefs: 0.52, micro: 0.34 };

export function setOutfitSupport(figKey, cut, sheer = false) {
  const key = normFigKey(figKey);
  const table = key === "rear" ? REAR_SUPPORT : key === "male" ? MALE_SUPPORT : FRONT_SUPPORT;
  let sup = table[cut] ?? 0.5;
  if (sheer && sup > 0) sup *= 0.72;
  targetSupport[key] = THREE.MathUtils.clamp(sup, 0, 1);
}

export function setPoke(slot, localPos, localNorm, intensity = 1.0) {
  const pk = pokes[slot];
  if (!pk || !localPos || !localNorm) return;
  const sz = getFigureSize(activeFigKey);
  const softMul = profile.poke * (1.16 - 0.24 * currentSupport);
  const sizeDepthScale = activeFigKey === "rear"
    ? THREE.MathUtils.clamp(0.68 + 0.38 * sz, 0.72, 1.38)
    : THREE.MathUtils.clamp(0.32 + 0.72 * sz, 0.40, 1.48);
  const baseDepth = activeFigKey === "rear" ? 0.0135 : 0.0142;
  const maxDepth = Math.min(0.0195, baseDepth * softMul * sizeDepthScale * THREE.MathUtils.clamp(intensity, 0.2, 1.25));
  const baseRad = activeFigKey === "rear" ? 0.044 : 0.036;
  pk.radius = baseRad * THREE.MathUtils.clamp(0.66 + 0.36 * sz, 0.70, 1.35);

  if (!pk.active && Math.abs(pk.depth) < 0.0004) {
    pk.pos.copy(localPos);
    pk.norm.copy(localNorm).normalize();
  }
  pk.targetPos.copy(localPos);
  pk.targetNorm.copy(localNorm).normalize();
  pk.targetDepth = maxDepth;
  pk.active = true;
}

export function releasePoke(slot) {
  const pk = pokes[slot];
  if (!pk) return;
  pk.active = false;
  pk.targetDepth = 0;
}

export function clearPokes() {
  for (let i = 0; i < pokes.length; i++) {
    const pk = pokes[i];
    pk.active = false;
    pk.depth = 0;
    pk.vel = 0;
    pk.targetDepth = 0;
  }
  pokeUniforms.uPokeParams0.value.set(0, 0.038, 0);
  pokeUniforms.uPokeParams1.value.set(0, 0.038, 0);
}

export function pokeSpring(spring, worldHitPoint, strength = 1.0) {
  if (!spring) return;
  const sz = getFigureSize(activeFigKey);
  const scale = THREE.MathUtils.clamp(0.45 + 0.55 * sz, 0.45, 1.35) * profile.drive * strength;
  spring.v.z -= 0.065 * scale;
  if (worldHitPoint) {
    const dx = spring.centre.x + spring.shift.x - worldHitPoint.x;
    const dy = spring.centre.y + spring.shift.y - worldHitPoint.y;
    spring.v.x += THREE.MathUtils.clamp(dx * 0.85, -0.055, 0.055) * scale;
    spring.v.y += THREE.MathUtils.clamp(dy * 0.85, -0.055, 0.055) * scale;
  }
  pushed = true;
}

export function holdSpring(spring, targetDx, targetDy) {
  if (!spring || !rig) return;
  const sz = getFigureSize(activeFigKey);
  const sizeTravel = THREE.MathUtils.clamp(0.32 + 0.68 * sz, 0.32, 1.48);
  const maxHold = rig.travel * profile.travel * sizeTravel * 0.92;
  const len = Math.hypot(targetDx, targetDy);
  const effLen = maxHold * Math.tanh(len / Math.max(0.008, maxHold));
  const scale = len > 1e-6 ? effLen / len : 0;
  const hx = targetDx * scale;
  const hy = targetDy * scale;
  spring.held = true;
  spring.holdX = hx;
  spring.holdY = hy;
  if (activeFigKey === "male" && springs.length >= 2) {
    const other = springs[0] === spring ? springs[1] : springs[0];
    other.held = true;
    other.holdX = hx * 0.86;
    other.holdY = hy * 0.82;
  }
  pushed = true;
}

export function releaseHold(spring) {
  if (!spring) return;
  spring.held = false;
  if (activeFigKey === "male") {
    for (const s of springs) s.held = false;
  }
  pushed = true;
}

export function releaseAllHolds() {
  for (const s of springs) s.held = false;
}

function rearSizeParams(sz) {
  const d = sz - 1.0;
  if (d < 0) {
    // Dent-free petite booty scaling: gentle uniform scale + inward tuck (eliminates upper-cheek pinch!)
    return {
      sProj: Math.max(0.76, 1.0 + d * 0.42),
      sWidth: Math.max(0.84, 1.0 + d * 0.28),
      sHeight: Math.max(0.86, 1.0 + d * 0.24),
      shiftZ: d * 0.018,
      shiftX: d * 0.004,
      shiftY: -d * 0.006,
    };
  }
  return {
    sProj: 1.0 + d * 0.85,
    sWidth: 1.0 + d * 0.46,
    sHeight: 1.0 + d * 0.52,
    shiftZ: d * 0.010,
    shiftX: d * 0.012,
    shiftY: -d * 0.007,
  };
}

// Smooth one-sided strap corner & derivative (inspired by NatuPy, MIT License)
function smoothHinge(x, w) {
  return 0.5 * (x + Math.hypot(x, w));
}
function smoothHingeSlope(x, w) {
  return 0.5 * (1.0 + x / Math.hypot(x, w));
}
function applyStrapAxis(forceVec, proj, vel, slack, corner, stiff, damp, axX, axY, axZ) {
  const stretch = proj - slack;
  const tension = (smoothHinge(stretch, corner) - smoothHinge(-slack, corner)) * stiff;
  const drag = smoothHingeSlope(stretch, corner) * vel * damp;
  const total = tension + drag;
  forceVec.x -= axX * total;
  forceVec.y -= axY * total;
  forceVec.z -= axZ * total;
}

function updateSpringTuning() {
  if (!rig) return;
  const sz = getFigureSize(activeFigKey);
  const sup = currentSupport;
  const isFront = activeFigKey === "front";
  const sizeHz = isFront
    ? THREE.MathUtils.clamp(1.0 / Math.pow(Math.max(0.35, sz), 0.42), 0.74, 1.48)
    : 1.0 / Math.pow(Math.max(0.35, sz), 0.32);
  const sizeDamp = isFront
    ? THREE.MathUtils.clamp(1.0 + (1.0 - sz) * 0.25, 0.82, 1.30)
    : 1.0 + (1.0 - sz) * 0.22;
  const supHz = 0.87 + 0.17 * sup;
  const supDamp = 0.80 + 0.26 * sup;

  tipW = 2 * Math.PI * rig.followHz * profile.hz * sizeHz * (0.90 + 0.14 * sup);
  springs.forEach((s, i) => {
    s.w = 2 * Math.PI * rig.hz * profile.hz * sizeHz * supHz * (1 + rig.spread * i);
    s.zeta = Math.max(0.055, rig.damping * profile.damp * sizeDamp * supDamp * (1 + DAMPING_SPREAD * i));
  });
}

export function setPhysicsProfile(name) {
  profile = PHYSICS_PROFILES[name] ?? PHYSICS_PROFILES.natural;
  updateSpringTuning();
}

const link = new THREE.Vector3();
export const drive = new THREE.Vector3();
export const twist = { z: 0, rate: 0, omega: 0 };
export const springs = [];

const force = new THREE.Vector3(), apart = new THREE.Vector3(), offset = new THREE.Vector3();
const lag = new THREE.Vector3(), sizeShift = new THREE.Vector3();
const swing = new THREE.Quaternion(), back = new THREE.Quaternion(), euler = new THREE.Euler();
let restGap = 0, press = 0, parted = true, heard = () => {};
let sinceJiggle = JIGGLE_GAP, pushed = false, felt = () => {};
const driveAtJiggle = new THREE.Vector3(), shift = new THREE.Vector3();

export function onBoink(fn) {
  heard = fn;
}

export function attach(model, figureRig, figKey = null) {
  loadPhysicsCalibration();
  springs.length = 0;
  rig = figureRig;
  activeModel = model;
  activeFigKey = figKey ?? (figureRig?.bones?.[0]?.startsWith("breast") ? "front" : "rear");
  currentSizes[activeFigKey] = targetSizes[activeFigKey];
  currentSupport = targetSupport[activeFigKey];
  clearPokes();
  press = 0;
  parted = true;
  pushed = false;
  sinceJiggle = JIGGLE_GAP;
  driveAtJiggle.copy(drive);
  model.traverse(ob => { if (ob.isSkinnedMesh) ob.skeleton.pose(); });
  model.updateMatrixWorld(true);

  if (activeFigKey === "front") {
    if (applyFrontMorph(model, currentSizes.front)) {
      frontMorphHandler?.(model, currentSizes.front);
    }
  }

  rig.bones.forEach((name, i) => {
    const bone = model.getObjectByName(name);
    const tip = model.getObjectByName(rig.tips[i]);
    if (!bone || !tip) return;
    const world = bone.getWorldQuaternion(new THREE.Quaternion());
    const along = (axis) => new THREE.Vector3().setComponent(axis, 1).applyQuaternion(world);
    const ax0 = along(0), ax1 = along(1), ax2 = along(2);
    const side = [0, 1, 2].sort((p, q) => Math.abs(along(q).x) - Math.abs(along(p).x))[0];
    const centre = bone.getWorldPosition(new THREE.Vector3());
    const sideSign = Math.sign(centre.x) || (i === 0 ? 1 : -1);
    springs.push({
      bone, restP: bone.position.clone(), restQ: bone.quaternion.clone(), side, sideSign,
      axSq: [
        [ax0.x * ax0.x, ax0.y * ax0.y, ax0.z * ax0.z],
        [ax1.x * ax1.x, ax1.y * ax1.y, ax1.z * ax1.z],
        [ax2.x * ax2.x, ax2.y * ax2.y, ax2.z * ax2.z],
      ],
      tip, tipP: tip.position.clone(), tipQ: tip.quaternion.clone(), tipToLocal: world.clone().invert(),
      y: new THREE.Vector3(), u: new THREE.Vector3(),
      toLocal: bone.parent.getWorldQuaternion(new THREE.Quaternion()).invert(),
      centre, shift: new THREE.Vector3(),
      x: new THREE.Vector3(), v: new THREE.Vector3(), heading: new THREE.Vector3(), slow: 0,
      held: false, holdX: 0, holdY: 0,
      w: 1, zeta: 0.12,
    });
  });
  restGap = springs.length >= 2 ? springs[0].centre.distanceTo(springs[1].centre) : 0.08;
  updateSpringTuning();
  pose();
}

export function onJiggle(fn) {
  felt = fn;
}

export function nudge(spring, vx, vy) {
  const sz = getFigureSize(activeFigKey);
  const gain = THREE.MathUtils.clamp(0.45 + 0.55 * sz, 0.45, 1.38);
  spring.v.x += vx * gain;
  spring.v.y += vy * gain;
  pushed = true;
}

export function impulseAll(vx, vy, vz = 0) {
  if (!springs.length) return;
  const sz = getFigureSize(activeFigKey);
  const gain = THREE.MathUtils.clamp(0.55 + 0.45 * sz, 0.55, 1.32) * profile.drive;
  for (let i = 0; i < springs.length; i++) {
    const s = springs[i];
    const spread = 1 + (i === 0 ? 0.06 : -0.06);
    s.v.x += vx * gain * spread;
    s.v.y += vy * gain * spread;
    s.v.z += vz * gain;
  }
  pushed = true;
}

function advancePokes(dt) {
  const softK = (activeFigKey === "rear" ? 290 : 340) * (0.85 + 0.35 * currentSupport);
  const dampC = (activeFigKey === "rear" ? 22 : 20) * (0.78 + 0.35 * currentSupport) * Math.sqrt(profile.damp);
  for (let i = 0; i < 2; i++) {
    const pk = pokes[i];
    if (pk.active) {
      pk.pos.lerp(pk.targetPos, 1 - Math.exp(-26 * dt));
      pk.norm.lerp(pk.targetNorm, 1 - Math.exp(-24 * dt)).normalize();
      const err = pk.targetDepth - pk.depth;
      pk.vel += (err * softK * 0.85 - pk.vel * dampC * 1.15) * dt;
      pk.depth = THREE.MathUtils.clamp(pk.depth + pk.vel * dt, -0.004, 0.022);
    } else if (Math.abs(pk.depth) > 0.00003 || Math.abs(pk.vel) > 0.0002) {
      const acc = -softK * pk.depth - dampC * pk.vel;
      pk.vel += acc * dt;
      pk.depth = THREE.MathUtils.clamp(pk.depth + pk.vel * dt, -0.0045, 0.022);
    } else {
      pk.depth = 0;
      pk.vel = 0;
    }

    const posU = i === 0 ? pokeUniforms.uPokePos0.value : pokeUniforms.uPokePos1.value;
    const normU = i === 0 ? pokeUniforms.uPokeNorm0.value : pokeUniforms.uPokeNorm1.value;
    const parU = i === 0 ? pokeUniforms.uPokeParams0.value : pokeUniforms.uPokeParams1.value;
    posU.copy(pk.pos);
    normU.copy(pk.norm);
    const bulge = pk.depth > 0 ? pk.depth * (activeFigKey === "rear" ? 0.24 : 0.28) : 0;
    parU.set(pk.depth, pk.radius, bulge);
  }
}

export function advance(dt) {
  if (!springs.length) return;
  const tSz = targetSizes[activeFigKey];
  const prevSz = currentSizes[activeFigKey];
  const nextSz = THREE.MathUtils.damp(prevSz, tSz, 12, dt);
  const tSup = targetSupport[activeFigKey];
  const nextSup = THREE.MathUtils.damp(currentSupport, tSup, 9, dt);
  const sizeChanged = Math.abs(nextSz - prevSz) > 1e-4;
  const supChanged = Math.abs(nextSup - currentSupport) > 1e-4;
  currentSizes[activeFigKey] = Math.abs(nextSz - tSz) < 1e-4 ? tSz : nextSz;
  currentSupport = Math.abs(nextSup - tSup) < 1e-4 ? tSup : nextSup;

  if (sizeChanged || supChanged) updateSpringTuning();
  if (sizeChanged && activeModel) {
    if (activeFigKey === "front") {
      const morphed = applyFrontMorph(activeModel, currentSizes.front);
      frontMorphHandler?.(activeModel, currentSizes.front, morphed);
    } else if (activeFigKey === "male") {
      maleMorphHandler?.(activeModel, currentSizes.male);
    }
  }

  const n = Math.max(1, Math.round(dt * Math.min(SUBSTEP_HZ, getPhysicsSubstepHz())));
  for (let i = 0; i < n; i++) step(dt / n);
  advancePokes(dt);
  pose();
}

function effectiveContactGeometry() {
  const sz = getFigureSize(activeFigKey);
  if (activeFigKey === "male") {
    const d = sz - 1.0;
    const effRadius = rig.radius * THREE.MathUtils.clamp(1.0 + d * 0.32, 0.72, 1.30);
    const effGap = THREE.MathUtils.clamp(rig.gap - d * 0.006, 0.004, 0.028);
    const effContactMax = CONTACT_MAX * THREE.MathUtils.clamp(0.55 + 0.45 * sz, 0.55, 1.35);
    return { sp: null, effRestGap: restGap, effRadius, effGap, effContactMax };
  }
  if (activeFigKey === "front") {
    // Full 35%..175% front sizing is handled geometrically via body.py SDF in morph.js (bones stay at neutral scale 1.0!)
    const d = sz - 1.0;
    const effRadius = rig.radius * THREE.MathUtils.clamp(1.0 + d * 0.34, 0.72, 1.32);
    const effGap = THREE.MathUtils.clamp(rig.gap - d * 0.010, 0.004, 0.030);
    const effContactMax = CONTACT_MAX * THREE.MathUtils.clamp(0.55 + 0.45 * sz, 0.55, 1.35);
    return { sp: null, effRestGap: restGap, effRadius, effGap, effContactMax };
  }
  const sp = rearSizeParams(sz);
  const effRestGap = restGap + 2 * sp.shiftX;
  const effRadius = rig.radius * sp.sWidth;
  const effGap = Math.max(0.0035, rig.gap + 2 * sp.shiftX - 2 * rig.radius * (sp.sWidth - 1));
  const effContactMax = CONTACT_MAX * THREE.MathUtils.clamp(0.55 + 0.45 * sz, 0.55, 1.35);
  return { sp, effRestGap, effRadius, effGap, effContactMax };
}

function step(dt) {
  const sz = getFigureSize(activeFigKey);
  const { sp, effRestGap, effGap, effContactMax } = effectiveContactGeometry();
  const sagFactor = (1.0 - currentSupport) * THREE.MathUtils.clamp(0.25 + 0.85 * sz, 0.25, 1.75);
  const suppSag = (activeFigKey === "front" ? 0.0045 : 0.0030) * sagFactor;
  for (const s of springs) {
    if (sp) s.shift.set(s.sideSign * sp.shiftX, sp.shiftY - suppSag, sp.shiftZ);
    else s.shift.set(0, -suppSag, 0);
  }

  const isMale = activeFigKey === "male";
  const push = isMale ? 0 : contact(effRestGap, effGap);
  const [a, b] = springs;
  const coupScale = activeFigKey === "rear" ? (0.85 + 0.25 * currentSupport) : isMale ? (4.0 * currentSupport) : (Math.max(0, sz - 1.15) * 4.5);
  const effCoupling = rig.coupling + coupScale;
  link.subVectors(b.x, a.x).multiplyScalar(effCoupling).addScaledVector(b.v, rig.drag).addScaledVector(a.v, -rig.drag);
  if (isMale) {
    press = 0;
    const thighLimit = (0.0155 + 0.004 * sz) * (1.12 - 0.14 * currentSupport);
    const swingX = Math.max(Math.abs(a.x.x), Math.abs(b.x.x));
    const thighOver = Math.max(0, swingX - thighLimit);
    if (thighOver === 0) parted = true;
    else if (parted && thighOver > 0.0018) {
      parted = false;
      const spd = Math.max(Math.abs(a.v.x), Math.abs(b.v.x));
      if (spd > 0.14) heard(spd > BOINK_HARD * 0.8, spd);
    }
  } else {
    if (press === 0) parted = true;
    else if (parted && press > BOINK_PRESS) {
      parted = false;
      const speed = Math.max(0, -closing());
      heard(speed > BOINK_HARD, speed);
    }
  }

  const sizeTravel = THREE.MathUtils.clamp(0.32 + 0.68 * sz, 0.32, 1.48);
  const supTravel = 1.14 - 0.16 * currentSupport;
  const supDrive = 1.12 - 0.14 * currentSupport;
  const supFollow = 1.18 - 0.22 * currentSupport;
  const maxTravel = rig.travel * profile.travel * sizeTravel * supTravel;
  const maxTipTravel = TIP_TRAVEL * THREE.MathUtils.clamp(0.45 + 0.60 * sz, 0.45, 1.45) * supFollow;
  const pressInLimit = PRESS_IN * THREE.MathUtils.clamp(0.48 + 0.56 * sz, 0.48, 1.40);

  const isFront = activeFigKey === "front";
  const strapCorner = Math.max(0.0018, 0.18 * maxTravel);
  const om = THREE.MathUtils.clamp(twist.omega || 0, -6.0, 6.0);
  const om2 = om * om;

  springs.forEach((s, i) => {
    force.copy(drive);
    const rx = s.centre.x + s.shift.x + (isFront ? s.x.x : 0);
    const rz = (s.centre.z + s.shift.z + (isFront ? s.x.z : 0)) - twist.z;
    force.x -= twist.rate * rz;
    force.z += twist.rate * rx;
    if (isFront && om2 > 1e-6) {
      // Centrifugal outward pull & Coriolis figure-8 swirl during thorax turn/shake/dance
      force.x += 0.35 * (om2 * rx - 2.0 * om * s.v.z);
      force.z += 0.35 * (om2 * rz + 2.0 * om * s.v.x);
    }
    force.multiplyScalar(rig.driveGain * profile.drive * supDrive * THREE.MathUtils.clamp(0.55 + 0.45 * sz, 0.55, 1.32));
    force.z *= DEPTH_GAIN;
    lag.copy(force);
    const fraction = s.x.length() / Math.max(0.006, maxTravel);
    const stretch = 1 + fraction ** 2 + rig.stop * fraction ** 6;
    const kBase = s.w * s.w;
    const cBase = 2 * s.zeta * s.w;
    force.addScaledVector(s.x, -kBase * stretch).addScaledVector(s.v, -cBase);
    if (isFront) {
      // Asymmetric one-sided skin & cloth straps: softer natural drop, organic tension-damped catch
      const sup = currentSupport;
      applyStrapAxis(force, -s.x.y, -s.v.y, (0.42 - 0.18 * sup) * maxTravel, strapCorner, kBase * (1.10 + 1.05 * sup), cBase * (0.55 + 0.45 * sup), 0, -1, 0);
      applyStrapAxis(force,  s.x.y,  s.v.y, (0.36 - 0.12 * sup) * maxTravel, strapCorner, kBase * (0.90 + 0.80 * sup), cBase * (0.48 + 0.38 * sup), 0,  1, 0);
      applyStrapAxis(force, s.sideSign * s.x.x, s.sideSign * s.v.x, (0.38 - 0.14 * sup) * maxTravel, strapCorner, kBase * (0.95 + 0.85 * sup), cBase * (0.45 + 0.35 * sup), s.sideSign, 0, 0);
      applyStrapAxis(force,  s.x.z,  s.v.z, (0.34 - 0.12 * sup) * maxTravel, strapCorner, kBase * (1.05 + 0.90 * sup), cBase * (0.50 + 0.40 * sup), 0,  0, 1);
    }
    force.addScaledVector(apart, i === 0 ? push : -push);
    force.addScaledVector(link, i === 0 ? 1 : -1);

    if (s.held) {
      force.x += (s.holdX - s.x.x) * HOLD_STIFFNESS - s.v.x * HOLD_DAMPING;
      force.y += (s.holdY - s.x.y) * HOLD_STIFFNESS - s.v.y * HOLD_DAMPING;
    }

    lag.sub(force).multiplyScalar(rig.followGain * profile.follow * supFollow);
    lag.addScaledVector(s.y, -tipW * tipW).addScaledVector(s.u, -2 * TIP_DAMPING * tipW);
    s.u.addScaledVector(lag, dt);
    s.y.addScaledVector(s.u, dt).clampLength(0, maxTipTravel);
    s.v.addScaledVector(force, dt);
    s.x.addScaledVector(s.v, dt);
    s.x.clampLength(0, OVERTRAVEL * maxTravel);
    if (s.x.z < -pressInLimit) {
      s.x.z = -pressInLimit;
      s.v.z = Math.max(s.v.z, 0);
    }
    if (isMale) {
      const maxUp = maxTravel * 0.62;
      if (s.x.y > maxUp) { s.x.y = maxUp; s.v.y = Math.min(s.v.y, 0); }
      const maxDown = -maxTravel * 0.78;
      if (s.x.y < maxDown) { s.x.y = maxDown; s.v.y = Math.max(s.v.y, 0); }
    }
  });
  if (!isMale) settle(effRestGap, effGap, effContactMax);
  jiggle(dt);
}

function jiggle(dt) {
  let turned = false;
  const minSpeed = JIGGLE_SPEED * THREE.MathUtils.clamp(0.55 + 0.45 * getFigureSize(activeFigKey), 0.55, 1.15);
  for (const s of springs) {
    const speed = s.v.length();
    s.slow = speed < JIGGLE_REST ? s.slow + dt : 0;
    if (s.slow > JIGGLE_STILL) s.heading.set(0, 0, 0);
    else if (speed > minSpeed) {
      if (s.heading.lengthSq() === 0) s.heading.copy(s.v);
      else if (s.heading.dot(s.v) < 0) {
        s.heading.copy(s.v);
        turned = true;
      }
    }
  }
  sinceJiggle += dt;
  if (shift.copy(drive).sub(driveAtJiggle).lengthSq() > JIGGLE_PUSH * JIGGLE_PUSH) pushed = true;
  if (!turned || !pushed || sinceJiggle < JIGGLE_GAP) return;
  sinceJiggle = 0;
  pushed = false;
  driveAtJiggle.copy(drive);
  felt();
}

function separate() {
  const [a, b] = springs;
  const gap = apart.copy(a.centre).add(a.shift).add(a.x).sub(b.centre).sub(b.shift).sub(b.x).length();
  if (gap > 1e-6) apart.divideScalar(gap);
  else apart.set(1, 0, 0);
  return gap;
}

function closing() {
  return springs[0].v.dot(apart) - springs[1].v.dot(apart);
}

function contact(effRestGap, effGap) {
  press = 0;
  if (springs.length < 2) return 0;
  press = Math.max(0, effRestGap - effGap - separate());
  if (press === 0) return 0;
  return (CONTACT_STIFFNESS * press * (1 + (press / CONTACT_SOFT) ** 2) - CONTACT_DRAG * closing()) / 2;
}

function settle(effRestGap, effGap, effContactMax) {
  if (springs.length < 2) return;
  const [a, b] = springs;
  const limit = effRestGap - effGap - effContactMax, gap = separate();
  if (gap >= limit) return;
  a.x.addScaledVector(apart, (limit - gap) / 2);
  b.x.addScaledVector(apart, (gap - limit) / 2);
  const speed = closing();
  if (speed < 0) {
    a.v.addScaledVector(apart, -speed / 2);
    b.v.addScaledVector(apart, speed / 2);
  }
}

function pose() {
  const sz = getFigureSize(activeFigKey);
  const { sp, effRadius, effContactMax } = effectiveContactGeometry();
  const sagFactor = (1.0 - currentSupport) * THREE.MathUtils.clamp(0.25 + 0.85 * sz, 0.25, 1.75);
  const suppSag = (activeFigKey === "front" ? 0.0045 : 0.0030) * sagFactor;
  const softStretchGain = (1.18 - 0.28 * currentSupport) * THREE.MathUtils.clamp(0.35 + 0.65 * sz, 0.35, 1.35);

  const narrow = 1 - SQUASH * Math.min(press, effContactMax) / Math.max(0.03, effRadius);
  const grow = 1 / Math.sqrt(Math.max(0.55, narrow));
  const swingScale = THREE.MathUtils.clamp(0.65 + 0.35 * sz, 0.65, 1.22);

  const isMale = activeFigKey === "male";
  const maleNarrow = 1 - (SQUASH * 0.45) * Math.min(press, effContactMax) / Math.max(0.03, effRadius);
  const maleGrow = 1 / Math.sqrt(Math.max(0.72, maleNarrow));

  springs.forEach((s, idx) => {
    if (sp) sizeShift.set(s.sideSign * sp.shiftX, sp.shiftY - suppSag, sp.shiftZ);
    else if (isMale) {
      const hangMul = idx === 1 ? 1.25 : 0.70;
      // Subtle forward puff when weight shifts sideways keeps draped jersey taut over the thighs
      const swayPuff = Math.abs(s.x.x) * 0.15;
      sizeShift.set(0, -suppSag * hangMul, swayPuff);
    } else sizeShift.set(0, -suppSag, 0);
    s.shift.copy(sizeShift);
    offset.copy(s.x).multiplyScalar(rig.slide).add(sizeShift).applyQuaternion(s.toLocal);
    s.bone.position.copy(s.restP).add(offset);
    lean(s.bone, s.x, rig.swing * swingScale, s.toLocal, s.restQ, isMale ? (idx === 1 ? 0.95 : 0.75) : 0);

    const vStretch = THREE.MathUtils.clamp((s.x.y * 1.15 - s.v.y * 0.020) * softStretchGain, -0.055, 0.055);
    const baseSX = sp ? sp.sWidth : 1.0;
    const baseSY = sp ? sp.sHeight : 1.0;
    const baseSZ = sp ? sp.sProj : 1.0;
    const wSX = baseSX * (1 - vStretch * 0.45);
    const wSY = baseSY * (1 + vStretch);
    const wSZ = baseSZ * (1 - vStretch * 0.35);

    const sx = s.axSq[0][0] * wSX + s.axSq[0][1] * wSY + s.axSq[0][2] * wSZ;
    const sy = s.axSq[1][0] * wSX + s.axSq[1][1] * wSY + s.axSq[1][2] * wSZ;
    const szLocal = s.axSq[2][0] * wSX + s.axSq[2][1] * wSY + s.axSq[2][2] * wSZ;
    if (isMale) {
      s.bone.scale.set(sx * maleGrow, sy * maleNarrow, szLocal * maleGrow);
    } else {
      s.bone.scale.set(
        sx * (s.side === 0 ? narrow : grow),
        sy * (s.side === 1 ? narrow : grow),
        szLocal * (s.side === 2 ? narrow : grow),
      );
    }

    s.tip.position.copy(s.tipP).add(offset.copy(s.y).applyQuaternion(s.tipToLocal));
    lean(s.tip, s.y, (isMale ? 1.05 : TIP_SWING) * (1.12 - 0.16 * currentSupport), s.tipToLocal, s.tipQ, isMale ? 0.85 : 0);
  });
}

function lean(bone, travel, gain, toLocal, restQ, rollGain = 0) {
  swing.setFromEuler(euler.set(-travel.y * gain, travel.x * gain * (rollGain ? 0.55 : 1.0), travel.x * rollGain));
  bone.quaternion.copy(toLocal).multiply(swing).multiply(back.copy(toLocal).invert()).multiply(restQ);
}

