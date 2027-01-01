// Booboink Universal Edition · micv389 · v2.4.0 — Fork von SlimeCodex/Booboink (MIT)
// Seamless anatomical 3D breast size morph (35%..175%) across body, cups, bands & ties simultaneously.
// Uses the exact ribcage wall profile from model/booboink/body.py so small sizes flatten cleanly onto the chest
// without separating from the bikini cups, and large sizes expand smoothly without midline self-intersection.
import * as THREE from "three";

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

const AREOLA_REST = new THREE.Vector3(0.0892, -0.0182, 0.1445);

export const morphUniforms = {
  uAreolaCenter: { value: AREOLA_REST.clone() },
  uAoLift: { value: 0.0 },
};

function smoothstep(e0, e1, x) {
  const t = THREE.MathUtils.clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function chestWallZ(x, y) {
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
  const u = Math.min(Math.abs(x) / a, 0.9995);
  return -yc + b * Math.pow(Math.max(0, 1 - Math.pow(u, 2.4)), 1 / 2.4);
}

function computeFactors(x, y, z) {
  const ax = Math.abs(x);
  const side = x >= 0 ? 1 : -1;
  const rx = (ax - 0.082) / 0.076;
  const ry = y >= -0.008 ? (y + 0.008) / 0.095 : (y + 0.008) / 0.062;
  const r = Math.hypot(rx, ry);
  const moundMask = (1 - smoothstep(0.65, 1.25, r)) * smoothstep(0.002, 0.018, ax);
  const zw = chestWallZ(x, y);
  const flankFade = 1 - smoothstep(0.118, 0.152, ax);
  const dz = Math.max(0, z - zw) * moundMask * (0.35 + 0.65 * flankFade);
  const t = smoothstep(0.002, 0.056, dz);
  return { ax, side, dz, t };
}

export function morphFrontPoint(pt, sz, out = new THREE.Vector3()) {
  const d = sz - 1.0;
  if (Math.abs(d) < 1e-4) return out.copy(pt);
  const { x, y, z } = pt;
  const { ax, side, dz, t } = computeFactors(x, y, z);
  if (dz <= 1e-6) return out.set(x, y, z);
  if (d < 0) {
    const shrinkK = -d * 1.10;
    const dx = d * 0.10 * (ax - 0.076) * t * side;
    const dy = -d * 0.010 * Math.pow(t, 1.35);
    return out.set(x + dx, y + dy, z - dz * shrinkK);
  }
  const growK = d * 0.96;
  const radX = (ax - 0.078) * (d * 0.24 * t) + (d * 0.012 * t);
  const axNew = ax > 0.002 ? Math.max(0.002, ax + radX) : ax;
  const dy = (y + 0.006) * (d * 0.20 * t) - d * 0.014 * Math.pow(t, 1.2);
  return out.set(side * axNew, y + dy, z + dz * growK);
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
    const dzArr = new Float32Array(count);
    const tArr = new Float32Array(count);
    const activeIdx = [];

    for (let i = 0; i < count; i++) {
      const x = basePos[i * 3];
      const y = basePos[i * 3 + 1];
      const z = basePos[i * 3 + 2];
      const { dz, t } = computeFactors(x, y, z);
      dzArr[i] = dz;
      tArr[i] = t;
      if (dz > 1e-6) activeIdx.push(i);
    }

    entries.push({
      name,
      mesh,
      geo,
      basePos,
      baseNorm,
      dzArr,
      tArr,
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

  const d = clamped - 1.0;
  const isRest = Math.abs(d) < 0.0008;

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
    const dzA = e.dzArr;
    const tA = e.tArr;

    if (d < 0) {
      const shrinkK = -d * 1.10;
      const liftK = -d * 0.010;
      const narrowK = d * 0.10;
      for (let k = 0; k < act.length; k++) {
        const i = act[k];
        const i3 = i * 3;
        const x = base[i3], y = base[i3 + 1], z = base[i3 + 2];
        const ax = Math.abs(x);
        const side = x >= 0 ? 1 : -1;
        const dz = dzA[i];
        const t = tA[i];
        arr[i3] = x + narrowK * (ax - 0.076) * t * side;
        arr[i3 + 1] = y + liftK * Math.pow(t, 1.35);
        arr[i3 + 2] = z - dz * shrinkK;
      }
    } else {
      const growK = d * 0.96;
      const radK = d * 0.24;
      const outShiftK = d * 0.012;
      const yGrowK = d * 0.20;
      const dropK = d * 0.014;
      for (let k = 0; k < act.length; k++) {
        const i = act[k];
        const i3 = i * 3;
        const x = base[i3], y = base[i3 + 1], z = base[i3 + 2];
        const ax = Math.abs(x);
        const side = x >= 0 ? 1 : -1;
        const dz = dzA[i];
        const t = tA[i];
        const radX = (ax - 0.078) * (radK * t) + outShiftK * t;
        const axNew = ax > 0.002 ? Math.max(0.002, ax + radX) : ax;
        arr[i3] = side * axNew;
        arr[i3 + 1] = y + (y + 0.006) * (yGrowK * t) - dropK * Math.pow(t, 1.2);
        arr[i3 + 2] = z + dz * growK;
      }
    }

    posAttr.needsUpdate = true;
    e.geo.computeVertexNormals();
  }

  morphFrontPoint(AREOLA_REST, clamped, morphUniforms.uAreolaCenter.value);
  morphUniforms.uAoLift.value = clamped < 1.0
    ? THREE.MathUtils.clamp((1.0 - clamped) * 0.86, 0, 0.56)
    : 0.0;
  return true;
}
