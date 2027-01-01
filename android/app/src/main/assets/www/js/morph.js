// Booboink Universal Edition · micv389 · v2.7.3 — Fork von SlimeCodex/Booboink (MIT)
// True 3D volumetric breast resizing (35%..175%) applied identically across body, cups, bands & ties.
// Uses the exact 3D chest-wall SDF & anatomical breast influence field from model/booboink/body.py so
// width (incl. sideboob), height, and depth scale proportionally in 3D without cones, dents, or cup separation.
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
const ZU = [];
const VU_A = [];
const VU_B = [];
const VU_YC = [];
for (let z = -0.19; z <= 0.210001; z += 0.02) {
  ZU.push(z);
  let i = 0;
  while (i < CHEST.length - 2 && z > CHEST[i + 1][0]) i++;
  const c0 = CHEST[i], c1 = CHEST[i + 1];
  const f = THREE.MathUtils.clamp((z - c0[0]) / (c1[0] - c0[0]), 0, 1);
  VU_A.push(c0[1] + (c1[1] - c0[1]) * f);
  VU_B.push(c0[2] + (c1[2] - c0[2]) * f);
  VU_YC.push(c0[3] + (c1[3] - c0[3]) * f);
}

// Precomputed anatomical breast axes from model/booboink/body.py (in Three.js coords: +X left, +Y up, +Z front)
const YAW = (8.0 * Math.PI) / 180;
const CYAW = Math.cos(YAW), SYAW = Math.sin(YAW);
function makeBreastFrame(side) {
  const fwd = new THREE.Vector3(side * SYAW * 0.078, -0.017, CYAW * 0.078).normalize();
  const out = new THREE.Vector3(side * CYAW, 0, -SYAW);
  const up = new THREE.Vector3().crossVectors(out, fwd).multiplyScalar(side);
  if (up.y < 0) up.negate();
  return { cx: side * 0.082, cy: 0.0, cz: 0.06689, fwd, out, up };
}
const FRAME_L = makeBreastFrame(1);
const FRAME_R = makeBreastFrame(-1);

const AREOLA_REST = new THREE.Vector3(0.0892, -0.0182, 0.1445);

export const morphUniforms = {
  uAreolaCenter: { value: AREOLA_REST.clone() },
  uAoLift: { value: 0.0 },
};

function smoothstep(e0, e1, x) {
  const t = THREE.MathUtils.clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function smax(a, b, k) {
  const h = THREE.MathUtils.clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
  return a + (b - a) * h + k * h * (1 - h);
}

// Exact 3D Euclidean signed distance to the superellipse ribcage wall (matches body.py wall())
function chestWallSdf(x, y, z) {
  let ws = 0, a = 0, b = 0, yc = 0;
  for (let i = 0; i < ZU.length; i++) {
    const dy = (y - ZU[i]) / 0.03;
    const w = Math.exp(-(dy * dy));
    ws += w;
    a += w * VU_A[i];
    b += w * VU_B[i];
    yc += w * VU_YC[i];
  }
  a /= ws;
  b /= ws;
  yc /= ws;
  const n = 2.4;
  const u = Math.abs(x) / a;
  const v = Math.abs((-z) - yc) / b;
  const q = Math.max(Math.pow(Math.pow(u, n) + Math.pow(v, n), 1 / n), 1e-3);
  const gu = Math.pow(u, n - 1) / a;
  const gv = Math.pow(v, n - 1) / b;
  const g = Math.pow(q, 1 - n) * Math.hypot(gu, gv) + 1e-9;
  return Math.max((q - 1) / g, -0.08);
}

function chestWallGrad(x, y, z, out) {
  const eps = 5e-4;
  const gx = chestWallSdf(x + eps, y, z) - chestWallSdf(x - eps, y, z);
  const gy = chestWallSdf(x, y + eps, z) - chestWallSdf(x, y - eps, z);
  const gz = chestWallSdf(x, y, z + eps) - chestWallSdf(x, y, z - eps);
  const len = Math.hypot(gx, gy, gz) + 1e-12;
  out[0] = gx / len;
  out[1] = gy / len;
  out[2] = gz / len;
}

// Exact anatomical breast influence weight from body.py jiggle_weight()
function breastWeight(x, y, z, fr) {
  const dx = x - fr.cx, dy = y - fr.cy, dz = z - fr.cz;
  const qr = dx * fr.out.x + dy * fr.out.y + dz * fr.out.z;
  const qf = dx * fr.fwd.x + dy * fr.fwd.y + dz * fr.fwd.z;
  const qu = dx * fr.up.x + dy * fr.up.y + dz * fr.up.z;
  const across = qr / 0.078;
  const along = qu / (qu > 0 ? 0.075 : 0.064);
  const rho = Math.hypot(across, along);
  const wide = smoothstep(-0.8, -0.2, along / Math.max(rho, 1e-9));
  const none = 1.05 + (1.45 - 1.05) * wide;
  return smoothstep(none, 0.75, rho) * smoothstep(-0.07, -0.02, qf);
}

function computeInfluence(x, y, z) {
  const dWall = Math.max(0, chestWallSdf(x, y, z));
  if (dWall <= 1e-6) return { w: 0, wWall: 0 };
  const wAnat = breastWeight(x, y, z, x >= 0 ? FRAME_L : FRAME_R);
  const wWall = smoothstep(0.0, 0.022, dWall);
  const w = wWall * smoothstep(0.0, 0.55, wAnat);
  return { w, wWall };
}

const _gradTmp = new Float64Array(3);

function evalMorphPoint(x, y, z, w, wWall, sz, outArr, o3) {
  const d = sz - 1.0;
  const ax = Math.abs(x);
  const side = x >= 0 ? 1 : -1;

  let kx, ky, kz, cx, cy, cz, shiftX, shiftY, shiftZ;
  if (d > 0) {
    // True 3D volumetric expansion: width (incl. sideboob), height, and depth grow together!
    kx = 1.0 + d * 0.45;
    ky = 1.0 + d * 0.50;
    kz = 1.0 + d * 0.48;
    cx = side * 0.079;
    cy = 0.002;
    cz = 0.066;
    shiftX = side * (d * 0.011);
    shiftY = -d * 0.011;
    shiftZ = d * 0.003;
  } else {
    // Crease-anchored 3D volumetric contraction: anchors vertical scaling near the inframammary fold (cy = -0.042)
    // so bikini cups stay flush with the breast crease (zero protruding under-cup skin roll!) while width,
    // upper slope, and projection shrink smoothly in 3D into a round petite shape.
    kx = 1.0 + d * 0.45;
    ky = 1.0 + d * 0.34;
    kz = 1.0 + d * 0.68;
    cx = side * 0.079;
    cy = -0.042;
    cz = 0.076;
    shiftX = side * (d * 0.002);
    shiftY = 0.0;
    shiftZ = 0.0;
  }

  const dx = (x - cx) * (kx - 1.0) + shiftX;
  const dy = (y - cy) * (ky - 1.0) + shiftY;
  const dz = (z - cz) * (kz - 1.0) + shiftZ;

  let nx = x + w * dx;
  if (d > 0 && ax > 0.002) {
    const axRaw = side * nx;
    nx = side * smax(axRaw, 0.0022, 0.014);
  }
  let ny = y + w * dy;
  let nz = z + w * dz;

  // Smooth non-penetration safety against the exact 3D ribcage wall when shrinking
  if (d < 0 && wWall > 1e-4) {
    const dNew = chestWallSdf(nx, ny, nz);
    const pen = Math.max(0, 0.0012 * wWall - dNew) * wWall;
    if (pen > 1e-6) {
      chestWallGrad(nx, ny, nz, _gradTmp);
      nx += _gradTmp[0] * pen;
      ny += _gradTmp[1] * pen;
      nz += _gradTmp[2] * pen;
    }
  }

  outArr[o3] = nx;
  outArr[o3 + 1] = ny;
  outArr[o3 + 2] = nz;
}

const _ptTmp = new Float64Array(3);

export function morphFrontPoint(pt, sz, out = new THREE.Vector3()) {
  const d = sz - 1.0;
  if (Math.abs(d) < 1e-4) return out.copy(pt);
  const { w, wWall } = computeInfluence(pt.x, pt.y, pt.z);
  if (w <= 1e-6) return out.copy(pt);
  evalMorphPoint(pt.x, pt.y, pt.z, w, wWall, sz, _ptTmp, 0);
  return out.set(_ptTmp[0], _ptTmp[1], _ptTmp[2]);
}

const cache = new WeakMap();
const MORPH_MESHES = ["body", "cup_left", "cup_right", "bands", "ties"];

export function prepareFrontMorph(model) {
  if (!model) return null;
  if (cache.has(model)) return cache.get(model);

  const entries = [];
  for (const name of MORPH_MESHES) {
    const mesh = model.getObjectByName(name);
    if (!mesh?.geometry?.attributes?.position) continue;
    const geo = mesh.geometry;
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    const count = pos.count;
    const basePos = new Float32Array(pos.array);
    const baseNorm = norm ? new Float32Array(norm.array) : null;
    const wArr = new Float32Array(count);
    const wWallArr = new Float32Array(count);
    const activeIdx = [];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const { w, wWall } = computeInfluence(basePos[i3], basePos[i3 + 1], basePos[i3 + 2]);
      wArr[i] = w;
      wWallArr[i] = wWall;
      if (w > 1e-5) activeIdx.push(i);
    }

    entries.push({
      name,
      mesh,
      geo,
      basePos,
      baseNorm,
      wArr,
      wWallArr,
      activeIdx: new Uint32Array(activeIdx),
    });
  }

  const state = { entries, appliedSize: 1.0 };
  cache.set(model, state);
  return state;
}

export function applyFrontMorph(model, sz) {
  const state = prepareFrontMorph(model);
  if (!state) return false;
  const clamped = THREE.MathUtils.clamp(Number(sz) || 1.0, 0.35, 1.75);
  if (Math.abs(clamped - state.appliedSize) < 0.0005) return false;
  state.appliedSize = clamped;

  const isRest = Math.abs(clamped - 1.0) < 0.0008;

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
      continue;
    }

    arr.set(e.basePos);
    const act = e.activeIdx;
    const base = e.basePos;
    const wA = e.wArr;
    const wWA = e.wWallArr;

    for (let k = 0; k < act.length; k++) {
      const i = act[k];
      const i3 = i * 3;
      evalMorphPoint(base[i3], base[i3 + 1], base[i3 + 2], wA[i], wWA[i], clamped, arr, i3);
    }

    posAttr.needsUpdate = true;
    e.geo.computeVertexNormals();
  }

  morphFrontPoint(AREOLA_REST, clamped, morphUniforms.uAreolaCenter.value);
  morphUniforms.uAoLift.value = clamped < 1.0
    ? THREE.MathUtils.clamp((1.0 - clamped) * 0.92, 0, 0.62)
    : 0.0;
  return true;
}
