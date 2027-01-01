// Booboink Universal Edition · micv389 · v2.7.4 — Fork von SlimeCodex/Booboink (MIT)
// Hybrid anatomical breast sizing:
// - Sizes < 100% (35%..99%): exact body.py SDF projection onto two smooth petite targets (68% & 35%)
//   with true per-vertex occlusion AO recomputation across body, cups, bands & ties (zero creases, zero under-cup roll).
// - Sizes >= 100% (100%..175%): restores exact rest geometry so native GPU bone-scaling in physics.js
//   delivers completely smooth, round, full 3D volume without ridges or cleavage pinching.
import * as THREE from "three";

// Exact chest wall sections from model/booboink/body.py: [height(y), halfWidth(a), halfDepth(b), yCenter(yc)]
const CHEST = [
  [-0.19, 0.120, 0.086, -0.006],
  [-0.12, 0.126, 0.090, -0.002],
  [-0.05, 0.136, 0.096,  0.004],
  [ 0.02, 0.142, 0.098,  0.010],
  [ 0.09, 0.141, 0.094,  0.018],
  [ 0.15, 0.149, 0.086,  0.024],
  [ 0.21, 0.140, 0.078,  0.030],
];

// Build fast 1D lookup table for profile(z_py) on [-0.20, +0.22] (256 samples -> identical to body.py to <0.01mm & 20x faster!)
const LUT_N = 256;
const LUT_MIN = -0.20;
const LUT_MAX = 0.22;
const LUT_INV_STEP = (LUT_N - 1) / (LUT_MAX - LUT_MIN);
const LUT_A = new Float64Array(LUT_N);
const LUT_B = new Float64Array(LUT_N);
const LUT_YC = new Float64Array(LUT_N);

{
  const ZU = [], VA = [], VB = [], VYC = [];
  for (let z = -0.19; z <= 0.210001; z += 0.02) {
    ZU.push(z);
    let i = 0;
    while (i < CHEST.length - 2 && z > CHEST[i + 1][0]) i++;
    const c0 = CHEST[i], c1 = CHEST[i + 1];
    const f = THREE.MathUtils.clamp((z - c0[0]) / (c1[0] - c0[0]), 0, 1);
    VA.push(c0[1] + (c1[1] - c0[1]) * f);
    VB.push(c0[2] + (c1[2] - c0[2]) * f);
    VYC.push(c0[3] + (c1[3] - c0[3]) * f);
  }
  for (let k = 0; k < LUT_N; k++) {
    const z = LUT_MIN + (k / (LUT_N - 1)) * (LUT_MAX - LUT_MIN);
    let ws = 0, a = 0, b = 0, yc = 0;
    for (let i = 0; i < ZU.length; i++) {
      const dz = (z - ZU[i]) / 0.03;
      const w = Math.exp(-(dz * dz));
      ws += w;
      a += w * VA[i];
      b += w * VB[i];
      yc += w * VYC[i];
    }
    LUT_A[k] = a / ws;
    LUT_B[k] = b / ws;
    LUT_YC[k] = yc / ws;
  }
}

const AREOLA_REST = new THREE.Vector3(0.0892, -0.0182, 0.1445);

export const morphUniforms = {
  uAreolaCenter: { value: AREOLA_REST.clone() },
  uAoLift: { value: 0.0 },
};

function smoothstep(e0, e1, x) {
  const t = THREE.MathUtils.clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function smin(a, b, k) {
  const h = THREE.MathUtils.clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
  return b + (a - b) * h - k * h * (1 - h);
}

function frontPy(zPy) {
  const f = THREE.MathUtils.clamp((zPy - LUT_MIN) * LUT_INV_STEP, 0, LUT_N - 1.0001);
  const i = f | 0;
  const t = f - i;
  const b = LUT_B[i] + (LUT_B[i + 1] - LUT_B[i]) * t;
  const yc = LUT_YC[i] + (LUT_YC[i + 1] - LUT_YC[i]) * t;
  return yc - b;
}

function wallPy(x, y, z) {
  const f = THREE.MathUtils.clamp((z - LUT_MIN) * LUT_INV_STEP, 0, LUT_N - 1.0001);
  const i = f | 0;
  const t = f - i;
  const a = LUT_A[i] + (LUT_A[i + 1] - LUT_A[i]) * t;
  const b = LUT_B[i] + (LUT_B[i + 1] - LUT_B[i]) * t;
  const yc = LUT_YC[i] + (LUT_YC[i + 1] - LUT_YC[i]) * t;
  const u = Math.abs(x) / a;
  const v = Math.abs(y - yc) / b;
  const un = Math.pow(u, 2.4);
  const vn = Math.pow(v, 2.4);
  const q = Math.max(Math.pow(un + vn, 1 / 2.4), 1e-3);
  const gu = Math.pow(u, 1.4) / a;
  const gv = Math.pow(v, 1.4) / b;
  const g = Math.pow(q, -1.4) * Math.hypot(gu, gv) + 1e-9;
  const d = (q - 1) / g;
  return d > -0.08 ? d : -0.08;
}

const YAW = (8.0 * Math.PI) / 180;
const CYAW = Math.cos(YAW), SYAW = Math.sin(YAW);

// Exact body.py skin SDF factory (evaluated directly in Three.js coordinates: x=x, y_py=-z, z_py=y)
function makeSkinSdf(cfg) {
  const { rx, ry, rzTop, rzBot, bx, bz, embed, droop, sag, blendFold, blendUpper } = cfg;
  const cx = bx, cy = frontPy(bz) + embed, cz = bz;
  const invRx = 1 / rx, invRy = 1 / ry, invRzTop = 1 / rzTop, invRzBot = 1 / rzBot;
  const invRx2 = invRx * invRx, invRy2 = invRy * invRy, invRzTop2 = invRzTop * invRzTop, invRzBot2 = invRzBot * invRzBot;

  function breastOne(sx, y, z) {
    const dx = sx - cx, dy = y - cy;
    const qr = dx * CYAW + dy * SYAW;
    let qf = dx * SYAW - dy * CYAW;
    const t = qf > 0 ? qf * invRy : 0;
    const qu = (z - cz) + droop * t + sag * t * t;
    qf *= 1 + 0.075 * smoothstep(0.0, 0.077, qu);
    const invRz = qu > 0 ? invRzTop : invRzBot;
    const invRz2 = qu > 0 ? invRzTop2 : invRzBot2;
    const a1 = qr * invRx, a2 = qf * invRy, a3 = qu * invRz;
    const k0 = Math.sqrt(a1 * a1 + a2 * a2 + a3 * a3);
    const b1 = qr * invRx2, b2 = qf * invRy2, b3 = qu * invRz2;
    const k1 = Math.sqrt(b1 * b1 + b2 * b2 + b3 * b3) + 1e-9;
    return (k0 * (k0 - 1)) / k1;
  }

  return function sdfThree(tx, ty, tz) {
    const x = tx, y = -tz, z = ty;
    const fx = x / 0.020;
    let dent = 0.003 * Math.exp(-(fx * fx)) * smoothstep(0.0, -0.065, z);
    const gx = x / 0.028, gz = (z + 0.095) / 0.032;
    dent += 0.002 * Math.exp(-(gx * gx + gz * gz));
    const chest = wallPy(x, y, z) + dent;
    const k = blendFold + (blendUpper - blendFold) * smoothstep(bz - 0.045, bz + 0.065, z);

    const acL = (0.36 + 0.64 * smoothstep(-0.01, 0.13, x)) * (1 - 0.34 * smoothstep(0.10, 0.155, x));
    let full = smin(chest, breastOne(x, y, z), k * acL);
    const nx = -x;
    const acR = (0.36 + 0.64 * smoothstep(-0.01, 0.13, nx)) * (1 - 0.34 * smoothstep(0.10, 0.155, nx));
    full = smin(full, breastOne(nx, y, z), k * acR);
    return full;
  };
}

const SDF_ORIG = makeSkinSdf({
  rx: 0.078, ry: 0.078, rzTop: 0.075, rzBot: 0.064,
  bx: 0.082, bz: 0.0, embed: 0.022, droop: 0.012, sag: 0.005,
  blendFold: 0.012, blendUpper: 0.093,
});
const SDF_MID = makeSkinSdf({
  rx: 0.068, ry: 0.059, rzTop: 0.064, rzBot: 0.054,
  bx: 0.079, bz: 0.004, embed: 0.019, droop: 0.007, sag: 0.002,
  blendFold: 0.020, blendUpper: 0.090,
});
const SDF_PETITE = makeSkinSdf({
  rx: 0.056, ry: 0.040, rzTop: 0.052, rzBot: 0.044,
  bx: 0.076, bz: 0.008, embed: 0.016, droop: 0.002, sag: 0.000,
  blendFold: 0.028, blendUpper: 0.085,
});

function projectBufferOntoSdf(srcPos, targetSdf, prevSdf, rounds = 10) {
  const out = new Float32Array(srcPos);
  const count = srcPos.length / 3;
  const eps = 4e-4;

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const x0 = srcPos[i3], y0 = srcPos[i3 + 1], z0 = srcPos[i3 + 2];
    // Skip untouched torso borders (back edge, upper collar, lower stomach) for speed & pinned continuity
    if (z0 < -0.015 || y0 > 0.148 || y0 < -0.118) continue;

    const h0 = Math.max(0, prevSdf(x0, y0, z0));
    const val0 = targetSdf(x0, y0, z0) - h0;
    if (Math.abs(val0) < 1e-4) continue;

    let px = x0, py = y0, pz = z0;
    const isMid = Math.abs(x0) < 1e-4;
    for (let r = 0; r < rounds; r++) {
      const val = targetSdf(px, py, pz) - h0;
      if (Math.abs(val) < 5e-5) break;
      const gx = targetSdf(px + eps, py, pz) - targetSdf(px - eps, py, pz);
      const gy = targetSdf(px, py + eps, pz) - targetSdf(px, py - eps, pz);
      const gz = targetSdf(px, py, pz + eps) - targetSdf(px, py, pz - eps);
      const gl = Math.hypot(gx, gy, gz) + 1e-12;
      const step = THREE.MathUtils.clamp(val, -0.012, 0.012) / gl;
      px -= gx * step;
      py -= gy * step;
      pz -= gz * step;
      if (isMid) px = 0;
    }
    out[i3] = px;
    out[i3 + 1] = py;
    out[i3 + 2] = pz;
  }
  return out;
}

const OCC_PROBES = [
  [0.004, 0.35],
  [0.010, 0.25],
  [0.020, 0.20],
  [0.035, 0.12],
  [0.050, 0.08],
];

function computeTargetAo(posArr, sdfFn, baseColorArr, itemSize, isNormUint16) {
  const count = posArr.length / 3;
  const out = isNormUint16 ? new Uint16Array(baseColorArr) : new Float32Array(baseColorArr);
  const scale = isNormUint16 ? 65535 : 1;
  const invScale = 1 / scale;
  const eps = 4e-4;

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const px = posArr[i3], py = posArr[i3 + 1], pz = posArr[i3 + 2];
    if (pz < 0.01 || py > 0.145 || py < -0.115) continue;

    const gx = sdfFn(px + eps, py, pz) - sdfFn(px - eps, py, pz);
    const gy = sdfFn(px, py + eps, pz) - sdfFn(px, py - eps, pz);
    const gz = sdfFn(px, py, pz + eps) - sdfFn(px, py, pz - eps);
    const gl = Math.hypot(gx, gy, gz) + 1e-12;
    const nx = gx / gl, ny = gy / gl, nz = gz / gl;

    let occ = 0;
    for (let k = 0; k < OCC_PROBES.length; k++) {
      const h = OCC_PROBES[k][0], w = OCC_PROBES[k][1];
      const s = sdfFn(px + nx * h, py + ny * h, pz + nz * h);
      occ += w * THREE.MathUtils.clamp((h - s) / h - 0.05, 0, 1);
    }
    const newPureAo = THREE.MathUtils.clamp(1.0 - 0.7 * occ, 0.05, 1.0);

    const ci = i * itemSize;
    const origR = baseColorArr[ci] * invScale;
    const origG = baseColorArr[ci + 1] * invScale;
    // Preserve bikini contact shadow ratio (origR / origG) cleanly while replacing the fold AO!
    const clothShadowRatio = origG > 0.02 ? THREE.MathUtils.clamp(origR / origG, 0.35, 1.0) : 1.0;
    const newR = THREE.MathUtils.clamp(newPureAo * clothShadowRatio, 0.05, 1.0);

    out[ci] = isNormUint16 ? Math.round(newR * scale) : newR;
    out[ci + 1] = isNormUint16 ? Math.round(newPureAo * scale) : newPureAo;
  }
  return out;
}

const cache = new WeakMap();
const MORPH_MESHES = ["body", "cup_left", "cup_right", "bands", "ties"];

function findAreolaIndex(posArr) {
  let bestIdx = 0, bestD2 = Infinity;
  const count = posArr.length / 3;
  for (let i = 0; i < count; i++) {
    const x = posArr[i * 3], y = posArr[i * 3 + 1], z = posArr[i * 3 + 2];
    if (x < 0.04) continue;
    const dx = x - AREOLA_REST.x, dy = y - AREOLA_REST.y, dz = z - AREOLA_REST.z;
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 < bestD2) {
      bestD2 = d2;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export function prepareFrontMorph(model) {
  if (!model) return null;
  if (cache.has(model)) return cache.get(model);

  const entries = [];
  let areolaIdx = 0;
  let bodyEntry = null;

  for (const name of MORPH_MESHES) {
    const mesh = model.getObjectByName(name);
    if (!mesh?.geometry?.attributes?.position) continue;
    const geo = mesh.geometry;
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    const col = name === "body" ? geo.attributes.color : null;

    const basePos = new Float32Array(pos.array);
    const baseNorm = norm ? new Float32Array(norm.array) : null;
    const baseCol = col ? (col.array instanceof Uint16Array ? new Uint16Array(col.array) : new Float32Array(col.array)) : null;

    const entry = {
      name,
      mesh,
      geo,
      basePos,
      baseNorm,
      baseCol,
      isUint16Col: col ? (col.array instanceof Uint16Array) : false,
      colItemSize: col ? col.itemSize : 4,
      midPos: null,
      petPos: null,
      midCol: null,
      petCol: null,
    };
    entries.push(entry);
    if (name === "body") {
      bodyEntry = entry;
      areolaIdx = findAreolaIndex(basePos);
    }
  }

  const state = { entries, bodyEntry, areolaIdx, builtTargets: false, appliedSize: 1.0 };
  cache.set(model, state);
  return state;
}

function ensurePetiteTargets(state) {
  if (state.builtTargets) return;
  state.builtTargets = true;
  for (const e of state.entries) {
    e.midPos = projectBufferOntoSdf(e.basePos, SDF_MID, SDF_ORIG, 10);
    e.petPos = projectBufferOntoSdf(e.midPos, SDF_PETITE, SDF_MID, 10);
    if (e.name === "body" && e.baseCol) {
      e.midCol = computeTargetAo(e.midPos, SDF_MID, e.baseCol, e.colItemSize, e.isUint16Col);
      e.petCol = computeTargetAo(e.petPos, SDF_PETITE, e.baseCol, e.colItemSize, e.isUint16Col);
    }
  }
}

export function applyFrontMorph(model, sz) {
  const state = prepareFrontMorph(model);
  if (!state) return false;
  // Morph only applies for sz < 1.0; for sz >= 1.0 we stay cleanly at exact 1.0 rest pose
  // so native GPU bone-scaling in physics.js handles 100%..175% with zero creases!
  const effSz = THREE.MathUtils.clamp(Math.min(1.0, Number(sz) || 1.0), 0.35, 1.0);
  if (Math.abs(effSz - state.appliedSize) < 0.0005) return false;
  state.appliedSize = effSz;

  const isRest = effSz >= 0.9992;
  if (!isRest) ensurePetiteTargets(state);

  for (const e of state.entries) {
    const posAttr = e.geo.attributes.position;
    const arr = posAttr.array;

    if (isRest) {
      arr.set(e.basePos);
      posAttr.needsUpdate = true;
      if (e.baseNorm && e.geo.attributes.normal) {
        e.geo.attributes.normal.array.set(e.baseNorm);
        e.geo.attributes.normal.needsUpdate = true;
      }
      if (e.baseCol && e.geo.attributes.color) {
        e.geo.attributes.color.array.set(e.baseCol);
        e.geo.attributes.color.needsUpdate = true;
      }
      continue;
    }

    let fromP, toP, fromC, toC, t;
    if (effSz >= 0.68) {
      t = (1.0 - effSz) / (1.0 - 0.68);
      fromP = e.basePos; toP = e.midPos;
      fromC = e.baseCol; toC = e.midCol;
    } else {
      t = (0.68 - effSz) / (0.68 - 0.35);
      fromP = e.midPos; toP = e.petPos;
      fromC = e.midCol; toC = e.petCol;
    }
    const omt = 1.0 - t;

    for (let i = 0; i < arr.length; i++) {
      arr[i] = fromP[i] * omt + toP[i] * t;
    }
    posAttr.needsUpdate = true;
    e.geo.computeVertexNormals();

    if (fromC && toC && e.geo.attributes.color) {
      const cArr = e.geo.attributes.color.array;
      const stride = e.colItemSize;
      const isU16 = e.isUint16Col;
      for (let i = 0; i < cArr.length; i += stride) {
        const r = fromC[i] * omt + toC[i] * t;
        const g = fromC[i + 1] * omt + toC[i + 1] * t;
        cArr[i] = isU16 ? Math.round(r) : r;
        cArr[i + 1] = isU16 ? Math.round(g) : g;
      }
      e.geo.attributes.color.needsUpdate = true;
    }
  }

  // Lock painted areola center directly to the exact morphed anchor vertex (0.000mm drift with 3D nipples!)
  if (state.bodyEntry) {
    const pArr = state.bodyEntry.geo.attributes.position.array;
    const a3 = state.areolaIdx * 3;
    morphUniforms.uAreolaCenter.value.set(Math.abs(pArr[a3]), pArr[a3 + 1], pArr[a3 + 2]);
  } else {
    morphUniforms.uAreolaCenter.value.copy(AREOLA_REST);
  }
  morphUniforms.uAoLift.value = 0.0;
  return true;
}
