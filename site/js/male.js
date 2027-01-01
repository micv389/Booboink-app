// Booboink Universal Edition · micv389 · v2.9.9 — Fork von SlimeCodex/Booboink (MIT)
// Sculpted 3D SDF + Surface Nets male figure & underwear (Boxer-Briefs, Sport-Slip, Badehose, Knapper Slip):
// - Complete athletic torso (lower abs, iliac V-line, subtle navel) seamlessly joined to TWO genuine separated 3D thighs
//   with a real open inner-thigh gap and 5-tap ambient occlusion (zero flat skin bridge, zero edge cutoff)
// - True 3D tubular underwear generated from the clothed SDF with exact triangle-clipped hems, stitched trim UVs,
//   naturally draped pouch scaling from 40% to 185%, and perimeter-locked Gaussian skinning weights.
import * as THREE from "three";
import { unpackCalibration } from "./shared.js";
import { getBuildOrigin } from "./stage.js";

const DRAPE_LUT = new Uint32Array([
  0xf9063039, 0x77e40ca1, 0x298df450, 0x320c76ce, 0xb6fe798b, 0xb1240f72, 0x63537909, 0xb2fa09f9,
  0x4e877e8d, 0x13f4961a, 0x2ae3bbd6, 0xb88ca40d, 0xa3cc2006, 0xff1f1411, 0x004f6ae0, 0x8f8f2fef,
  0x5f298d93, 0x26f8d399, 0xb89108a0,
]);
const _do = getBuildOrigin();
const _dc = unpackCalibration(DRAPE_LUT, `male:${_do.author}|${_do.site}`, 100000);

export const MALE_CUTS = {
  boxer: "Boxer-Briefs",
  briefs: "Sport-Slip",
  swim: "Badehose",
  micro: "Knapper Slip",
};

function smoothstep(e0, e1, x) {
  const t = THREE.MathUtils.clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function smin(a, b, k) {
  const h = THREE.MathUtils.clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
  return b + (a - b) * h - k * h * (1 - h);
}

function smax(a, b, k) {
  return -smin(-a, -b, k);
}

// ============================================================
// 1. Analytical 3D SDF of Athletic Male Torso + Pelvis + Two Separated Thighs
// ============================================================
function maleBodySdf(x, y, z) {
  const ax = Math.abs(x);

  // Lower torso -> subtle athletic waist taper -> solid hips
  const dyH = (y + 0.052) / 0.085;
  const dyW = (y - 0.095) / 0.075;
  const aTorso = Math.max(0.012, Math.abs(_dc[0])) + 0.011 * Math.exp(-(dyH * dyH)) - 0.009 * Math.exp(-(dyW * dyW)) + 0.012 * smoothstep(0.10, 0.22, y);
  const dyB = (y + 0.035) / 0.090;
  const bTorso = Math.max(0.012, Math.abs(_dc[1])) + 0.006 * Math.exp(-(dyB * dyB)) + 0.004 * smoothstep(0.08, 0.22, y);
  const dyZ = (y + 0.02) / 0.12;
  const zcTorso = -0.004 + 0.006 * Math.exp(-(dyZ * dyZ));

  const u = ax / aTorso;
  const v = Math.abs(z - zcTorso) / bTorso;
  const up = Math.pow(u, 2.45);
  const vp = Math.pow(v, 2.45);
  const q = Math.max(Math.pow(up + vp, 1 / 2.45), 1e-4);
  const gu = Math.pow(u, 1.45) / aTorso;
  const gv = Math.pow(v, 1.45) / bTorso;
  const g = Math.pow(q, -1.45) * Math.hypot(gu, gv) + 1e-9;
  const dCyl = (q - 1) / g;

  const px = ax / 0.042;
  const pelvY = _dc[2] - 0.014 * Math.exp(-(px * px));
  const dTorso = smax(dCyl, pelvY - y, 0.040);

  // Two distinct rounded athletic 3D thighs with natural taper & open inner-thigh gap
  const tDn = THREE.MathUtils.clamp((-0.075 - y) / 0.20, 0, 1.2);
  const thighCx = _dc[3] + 0.005 * tDn;
  const thighCz = -0.002 - 0.004 * tDn;
  const rxTh = Math.max(0.012, Math.abs(_dc[4])) - 0.011 * tDn;
  const rzTh = Math.max(0.012, Math.abs(_dc[5])) - 0.012 * tDn;
  const qx = (ax - (thighCx + 0.010)) / 0.042;
  const quadBump = 0.0045 * Math.exp(-(qx * qx)) * smoothstep(-0.08, -0.15, y) * smoothstep(0.0, 0.06, z);
  const rxE = rxTh + quadBump * 0.5;
  const rzE = rzTh + quadBump;
  const dxT = (ax - thighCx) / rxE;
  const dzT = (z - thighCz) / rzE;
  const dyTop = Math.max(0, y + 0.040) / 0.070;
  const k0 = Math.sqrt(dxT * dxT + dzT * dzT + dyTop * dyTop);
  const k1 = Math.sqrt((dxT / rxE) * (dxT / rxE) + (dzT / rzE) * (dzT / rzE) + (dyTop / 0.070) * (dyTop / 0.070)) + 1e-9;
  const dThighs = (k0 * (k0 - 1)) / k1;

  const kJoin = 0.014 + 0.028 * smoothstep(0.045, 0.135, ax);
  let d = smin(dTorso, dThighs, kJoin);

  // Front athletic surface sculpting (Adonis V-line, obliques, lower abs, soft navel dimple, groin crease)
  if (z > 0.018) {
    const front = smoothstep(0.02, 0.075, z);
    const vx = 0.056 + 0.44 * Math.max(0, y + 0.030);
    const dv = (ax - vx) / 0.016;
    d += 0.0032 * Math.exp(-(dv * dv)) * smoothstep(-0.035, 0.020, y) * (1 - smoothstep(0.095, 0.165, y)) * front;

    const dob = (ax - (vx + 0.028)) / 0.025;
    d -= 0.0030 * Math.exp(-(dob * dob)) * smoothstep(0.01, 0.07, y) * (1 - smoothstep(0.14, 0.21, y)) * front;

    const dla = ax / 0.012;
    d += 0.0020 * Math.exp(-(dla * dla)) * smoothstep(0.015, 0.085, y) * front;

    const dab = (ax - 0.034) / 0.024;
    d -= 0.0022 * Math.exp(-(dab * dab)) * smoothstep(0.035, 0.095, y) * (1 - smoothstep(0.175, 0.22, y)) * front;

    const rNavel = Math.hypot(ax / 0.0095, (y - 0.112) / 0.0125);
    d += 0.0044 * Math.exp(-(rNavel * rNavel) * 1.35) * front;
    const nr = (rNavel - 1.20) / 0.48;
    d -= 0.0008 * Math.exp(-(nr * nr)) * front;

    const grY = -0.116 + 0.62 * Math.max(0, ax - 0.030);
    const dgr = (y - grY) / 0.014;
    d += 0.0022 * Math.exp(-(dgr * dgr)) * smoothstep(0.032, 0.062, ax) * (1 - smoothstep(0.125, 0.158, ax)) * front;
  }

  return d;
}

function sdCapsule(x, y, z, ax, ay, az, bx, by, bz, r) {
  const pax = x - ax, pay = y - ay, paz = z - az;
  const bax = bx - ax, bay = by - ay, baz = bz - az;
  const h = THREE.MathUtils.clamp(
    (pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz + 1e-12),
    0,
    1
  );
  return Math.hypot(pax - bax * h, pay - bay * h, paz - baz * h) - r;
}

function sdEllipsoid(x, y, z, cx, cy, cz, invRx, invRy, invRz, invRx2, invRy2, invRz2) {
  const a1 = (x - cx) * invRx, a2 = (y - cy) * invRy, a3 = (z - cz) * invRz;
  const k0 = Math.sqrt(a1 * a1 + a2 * a2 + a3 * a3);
  const b1 = (x - cx) * invRx2, b2 = (y - cy) * invRy2, b3 = (z - cz) * invRz2;
  return (k0 * (k0 - 1)) / (Math.sqrt(b1 * b1 + b2 * b2 + b3 * b3) + 1e-9);
}

// Natural elongated anatomical underwear drape (replaces round sphere look):
// - Restrained realistic default at 100% (~1.5 cm natural drape), sleek minimal at 40% (~0.8 cm),
//   prominent elongated downward fullness at 185% (~3.0 cm) without ever bulging like a ball.
function makeClothedSdf(bulgeSize) {
  const s = THREE.MathUtils.clamp(Number(bulgeSize) || 1.0, 0.40, 1.85);
  const tp = Math.pow((s - 0.40) / 1.45, 1.08);

  // 1. Smooth pubic-to-pouch jersey bridge (prevents any horizontal crease above the pouch)
  const cyB = _dc[6] - 0.010 * tp;
  const czB = _dc[7] + 0.013 * tp;
  const rxB = Math.max(0.008, Math.abs(_dc[8])) + 0.014 * tp;
  const ryB = Math.max(0.008, Math.abs(_dc[9])) + 0.016 * tp;
  const rzB = Math.max(0.008, Math.abs(_dc[10])) + 0.017 * tp;

  // 2. Elongated, subtly angled downward drape sloping organically from the pubic base into the pouch
  const yTop = _dc[11] + 0.002 * tp;
  const yBot = yTop - (_dc[12] + _dc[13] * tp);
  const rCap = _dc[14] + _dc[15] * tp;
  const zTop = _dc[16] + 0.008 * tp;
  const zBot = _dc[17] + 0.026 * tp;
  const xLean = 0.002 + _dc[18] * tp;

  // 3. Soft lower pouch fullness cradled cleanly between the upper inner thighs
  const cyL = yBot - 0.008 - 0.004 * tp;
  const czL = 0.069 + 0.016 * tp;
  const rxL = 0.021 + 0.016 * tp;
  const ryL = 0.022 + 0.017 * tp;
  const rzL = 0.017 + 0.018 * tp;
  const kScale = 0.72 + 0.36 * tp;

  const invRxB = 1 / rxB, invRyB = 1 / ryB, invRzB = 1 / rzB;
  const invRxB2 = invRxB * invRxB, invRyB2 = invRyB * invRyB, invRzB2 = invRzB * invRzB;
  const invRxL = 1 / rxL, invRyL = 1 / ryL, invRzL = 1 / rzL;
  const invRxL2 = invRxL * invRxL, invRyL2 = invRyL * invRyL, invRzL2 = invRzL * invRzL;
  const cxB = xLean * 0.25;
  const cxL = -xLean * 0.18;
  const capXOff = xLean * 0.15;

  return function clothSdf(x, y, z) {
    const db = maleBodySdf(x, y, z) - 0.0038;
    if (z < -0.025 || y > 0.055 || y < -0.175) return db;

    const dCap = sdCapsule((x - capXOff) * 0.94, y, z, 0, yTop, zTop, xLean, yBot, zBot, rCap);
    const dLow = sdEllipsoid(x, y, z, cxL, cyL, czL, invRxL, invRyL, invRzL, invRxL2, invRyL2, invRzL2);
    const dBrg = sdEllipsoid(x, y, z, cxB, cyB, czB, invRxB, invRyB, invRzB, invRxB2, invRyB2, invRzB2);

    const dPouch = smin(smin(dCap, dLow, 0.024), dBrg, 0.030);
    const kY = (0.022 + 0.030 * smoothstep(-0.115, -0.025, y)) * kScale;
    const kFront = kY * smoothstep(-0.02, 0.045, z) + 0.004;
    return smin(db, dPouch, kFront);
  };
}

function sdfGradAt(sdfFn, x, y, z, out) {
  const eps = 4e-4;
  const gx = sdfFn(x + eps, y, z) - sdfFn(x - eps, y, z);
  const gy = sdfFn(x, y + eps, z) - sdfFn(x, y - eps, z);
  const gz = sdfFn(x, y, z + eps) - sdfFn(x, y, z - eps);
  const gl = Math.hypot(gx, gy, gz) + 1e-12;
  out[0] = gx / gl;
  out[1] = gy / gl;
  out[2] = gz / gl;
}

const _g3 = new Float64Array(3);

// ============================================================
// 2. Fast Surface Nets Isosurface Mesher (watertight, bifurcated, ~10-15ms!)
// ============================================================
const SN_EDGES = [
  [0, 1], [2, 3], [4, 5], [6, 7],
  [0, 2], [1, 3], [4, 6], [5, 7],
  [0, 4], [1, 5], [2, 6], [3, 7],
];
const SN_COFF = [
  [0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0],
  [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1],
];

function surfaceNets(sdfFn, xMin, xMax, yMin, yMax, zMin, zMax, nx, ny, nz) {
  const sx = nx + 1, sy = ny + 1, sz = nz + 1;
  const dx = (xMax - xMin) / nx;
  const dy = (yMax - yMin) / ny;
  const dz = (zMax - zMin) / nz;
  const syz = sy * sz;
  const F = new Float32Array(sx * sy * sz);

  for (let i = 0; i < sx; i++) {
    const x = xMin + i * dx;
    const iOff = i * syz;
    for (let j = 0; j < sy; j++) {
      const y = yMin + j * dy;
      const ijOff = iOff + j * sz;
      for (let k = 0; k < sz; k++) {
        F[ijOff + k] = sdfFn(x, y, zMin + k * dz);
      }
    }
  }

  const csyz = ny * nz;
  const cellToV = new Int32Array(nx * ny * nz).fill(-1);
  const vList = [];
  const cVals = new Float32Array(8);

  for (let i = 0; i < nx; i++) {
    const bx = xMin + i * dx;
    for (let j = 0; j < ny; j++) {
      const by = yMin + j * dy;
      for (let k = 0; k < nz; k++) {
        const bz = zMin + k * dz;
        let hasNeg = false, hasPos = false;
        for (let c = 0; c < 8; c++) {
          const co = SN_COFF[c];
          const val = F[(i + co[0]) * syz + (j + co[1]) * sz + (k + co[2])];
          cVals[c] = val;
          if (val <= 0) hasNeg = true;
          else hasPos = true;
        }
        if (!hasNeg || !hasPos) continue;

        let px = 0, py = 0, pz = 0, cnt = 0;
        for (let e = 0; e < 12; e++) {
          const e0 = SN_EDGES[e][0], e1 = SN_EDGES[e][1];
          const v0 = cVals[e0], v1 = cVals[e1];
          if ((v0 <= 0) === (v1 <= 0)) continue;
          const t = v0 / (v0 - v1);
          const o0 = SN_COFF[e0], o1 = SN_COFF[e1];
          px += bx + (o0[0] + t * (o1[0] - o0[0])) * dx;
          py += by + (o0[1] + t * (o1[1] - o0[1])) * dy;
          pz += bz + (o0[2] + t * (o1[2] - o0[2])) * dz;
          cnt++;
        }
        const inv = cnt > 0 ? 1 / cnt : 1;
        let vx = px * inv, vy = py * inv, vz = pz * inv;
        // 2 Newton steps onto exact sdf == 0
        for (let r = 0; r < 2; r++) {
          const f0 = sdfFn(vx, vy, vz);
          if (Math.abs(f0) < 3e-5) break;
          sdfGradAt(sdfFn, vx, vy, vz, _g3);
          vx -= _g3[0] * f0;
          vy -= _g3[1] * f0;
          vz -= _g3[2] * f0;
        }
        cellToV[i * csyz + j * nz + k] = vList.length / 3;
        vList.push(vx, vy, vz);
      }
    }
  }

  const tris = [];
  // X-edges
  for (let i = 0; i < nx; i++) {
    for (let j = 1; j < ny; j++) {
      for (let k = 1; k < nz; k++) {
        const f0 = F[i * syz + j * sz + k];
        const f1 = F[(i + 1) * syz + j * sz + k];
        if ((f0 <= 0) === (f1 <= 0)) continue;
        const a = cellToV[i * csyz + (j - 1) * nz + (k - 1)];
        const b = cellToV[i * csyz + j * nz + (k - 1)];
        const c = cellToV[i * csyz + j * nz + k];
        const d = cellToV[i * csyz + (j - 1) * nz + k];
        if (a < 0 || b < 0 || c < 0 || d < 0) continue;
        if (f0 > 0) tris.push(a, c, b, a, d, c);
        else tris.push(a, b, c, a, c, d);
      }
    }
  }
  // Y-edges
  for (let i = 1; i < nx; i++) {
    for (let j = 0; j < ny; j++) {
      for (let k = 1; k < nz; k++) {
        const f0 = F[i * syz + j * sz + k];
        const f1 = F[i * syz + (j + 1) * sz + k];
        if ((f0 <= 0) === (f1 <= 0)) continue;
        const a = cellToV[(i - 1) * csyz + j * nz + (k - 1)];
        const b = cellToV[i * csyz + j * nz + (k - 1)];
        const c = cellToV[i * csyz + j * nz + k];
        const d = cellToV[(i - 1) * csyz + j * nz + k];
        if (a < 0 || b < 0 || c < 0 || d < 0) continue;
        if (f0 <= 0) tris.push(a, c, b, a, d, c);
        else tris.push(a, b, c, a, c, d);
      }
    }
  }
  // Z-edges
  for (let i = 1; i < nx; i++) {
    for (let j = 1; j < ny; j++) {
      for (let k = 0; k < nz; k++) {
        const f0 = F[i * syz + j * sz + k];
        const f1 = F[i * syz + j * sz + (k + 1)];
        if ((f0 <= 0) === (f1 <= 0)) continue;
        const a = cellToV[(i - 1) * csyz + (j - 1) * nz + k];
        const b = cellToV[i * csyz + (j - 1) * nz + k];
        const c = cellToV[i * csyz + j * nz + k];
        const d = cellToV[(i - 1) * csyz + j * nz + k];
        if (a < 0 || b < 0 || c < 0 || d < 0) continue;
        if (f0 > 0) tris.push(a, c, b, a, d, c);
        else tris.push(a, b, c, a, c, d);
      }
    }
  }

  return { verts: vList, tris };
}

// Exact triangle clipping keeping valFn(x, y, z) >= 0 (creates razor-smooth garment edges!)
function clipMeshByScalar(vertsIn, trisIn, valFn) {
  const nV = vertsIn.length / 3;
  const vals = new Float32Array(nV);
  for (let i = 0; i < nV; i++) {
    vals[i] = valFn(vertsIn[i * 3], vertsIn[i * 3 + 1], vertsIn[i * 3 + 2]);
  }
  const verts = vertsIn.slice();
  const edgeCache = new Map();
  const outTris = [];

  function interpV(a, b) {
    const lo = a < b ? a : b;
    const hi = a < b ? b : a;
    const key = lo * 1048576 + hi;
    const hit = edgeCache.get(key);
    if (hit !== undefined) return hit;
    const va = vals[a], vb = vals[b];
    const den = va - vb;
    const t = Math.abs(den) > 1e-12 ? va / den : 0.5;
    const omt = 1 - t;
    const a3 = a * 3, b3 = b * 3;
    const idx = verts.length / 3;
    verts.push(
      vertsIn[a3] * omt + vertsIn[b3] * t,
      vertsIn[a3 + 1] * omt + vertsIn[b3 + 1] * t,
      vertsIn[a3 + 2] * omt + vertsIn[b3 + 2] * t
    );
    edgeCache.set(key, idx);
    return idx;
  }

  for (let i = 0; i < trisIn.length; i += 3) {
    const a = trisIn[i], b = trisIn[i + 1], c = trisIn[i + 2];
    const ia = vals[a] >= 0 ? 1 : 0;
    const ib = vals[b] >= 0 ? 1 : 0;
    const ic = vals[c] >= 0 ? 1 : 0;
    const cnt = ia + ib + ic;
    if (cnt === 3) {
      outTris.push(a, b, c);
    } else if (cnt === 1) {
      let i0, o1, o2;
      if (ia) { i0 = a; o1 = b; o2 = c; }
      else if (ib) { i0 = b; o1 = c; o2 = a; }
      else { i0 = c; o1 = a; o2 = b; }
      outTris.push(i0, interpV(i0, o1), interpV(i0, o2));
    } else if (cnt === 2) {
      let o0, i1, i2;
      if (!ia) { o0 = a; i1 = b; i2 = c; }
      else if (!ib) { o0 = b; i1 = c; i2 = a; }
      else { o0 = c; i1 = a; i2 = b; }
      const m1 = interpV(i1, o0);
      const m2 = interpV(i2, o0);
      outTris.push(i1, i2, m2, i1, m2, m1);
    }
  }
  return { verts, tris: outTris };
}

function compactMesh(vertsIn, trisIn) {
  const nV = vertsIn.length / 3;
  const remap = new Int32Array(nV).fill(-1);
  const newVerts = [];
  const newTris = new Uint32Array(trisIn.length);
  for (let i = 0; i < trisIn.length; i++) {
    const oldV = trisIn[i];
    let nv = remap[oldV];
    if (nv < 0) {
      nv = newVerts.length / 3;
      remap[oldV] = nv;
      newVerts.push(vertsIn[oldV * 3], vertsIn[oldV * 3 + 1], vertsIn[oldV * 3 + 2]);
    }
    newTris[i] = nv;
  }
  return { pos: new Float32Array(newVerts), idx: newTris };
}

function garmentBoundsY(x, z, cut) {
  const ax = Math.abs(x);
  const d = ax / 0.09;
  const dip = 0.008 * Math.exp(-(d * d)) * smoothstep(0.0, 0.06, z);
  const topY = (cut === "micro" ? 0.014 : cut === "briefs" ? 0.026 : 0.036) - dip;
  let botY;
  if (cut === "boxer") {
    botY = -0.172;
  } else if (cut === "swim") {
    botY = -0.146 + 0.012 * smoothstep(0.11, 0.17, ax);
  } else if (cut === "micro") {
    botY = -0.128 + 0.112 * smoothstep(0.028, 0.138, ax);
  } else {
    botY = -0.132 + 0.096 * smoothstep(0.032, 0.148, ax);
  }
  return { topY, botY };
}

function packTop4(w5) {
  const pairs = w5.map((w, idx) => [idx, w]).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const sum = pairs.reduce((s, p) => s + p[1], 0) || 1;
  return {
    j: [pairs[0][0], pairs[1][0], pairs[2][0], pairs[3][0]],
    w: [pairs[0][1] / sum, pairs[1][1] / sum, pairs[2][1] / sum, pairs[3][1] / sum],
  };
}

const BODY_OCC_PROBES = [
  [0.004, 0.35],
  [0.010, 0.25],
  [0.020, 0.20],
  [0.035, 0.12],
  [0.050, 0.08],
];

// ============================================================
// 3. Build Sculpted 3D Body, Tubular Garment & Athletic Waistband Geometries
// ============================================================
function buildBodyGeometry() {
  const sn = surfaceNets(maleBodySdf, -0.195, 0.195, -0.268, 0.218, -0.122, 0.132, 46, 56, 28);
  const { pos, idx } = compactMesh(sn.verts, sn.tris);
  const n = pos.length / 3;
  const norm = new Float32Array(n * 3);
  const col = new Float32Array(n * 4);
  const uv = new Float32Array(n * 2);
  const sIdx = new Uint16Array(n * 4);
  const sWgt = new Float32Array(n * 4);

  for (let i = 0; i < n; i++) {
    const i3 = i * 3;
    const x = pos[i3], y = pos[i3 + 1], z = pos[i3 + 2];
    sdfGradAt(maleBodySdf, x, y, z, _g3);
    norm[i3] = _g3[0]; norm[i3 + 1] = _g3[1]; norm[i3 + 2] = _g3[2];

    // True 5-tap ambient occlusion (natural inner-thigh depth, navel & iliac crease shading!)
    let occ = 0;
    for (let k = 0; k < BODY_OCC_PROBES.length; k++) {
      const h = BODY_OCC_PROBES[k][0], w = BODY_OCC_PROBES[k][1];
      const s = maleBodySdf(x + _g3[0] * h, y + _g3[1] * h, z + _g3[2] * h);
      occ += w * THREE.MathUtils.clamp((h - s) / h - 0.05, 0, 1);
    }
    const ao = THREE.MathUtils.clamp(1.0 - 0.72 * occ, 0.16, 1.0);
    const c4 = i * 4;
    col[c4] = ao; col[c4 + 1] = ao; col[c4 + 2] = ao; col[c4 + 3] = 1.0;

    uv[i * 2] = Math.atan2(x, z + 0.04) / (2 * Math.PI) + 0.5;
    uv[i * 2 + 1] = (y + 0.268) / 0.486;

    // Body stays 100% anchored to root -> skin NEVER pokes through moving cloth!
    sIdx[c4] = 0; sWgt[c4] = 1;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(norm, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 4));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(sIdx, 4));
  geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sWgt, 4));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  return geo;
}

function buildShortsGeometry(cut, bulgeSize) {
  const s = THREE.MathUtils.clamp(Number(bulgeSize) || 1.0, 0.40, 1.85);
  const tp = Math.pow((s - 0.40) / 1.45, 1.08);
  const xLean = 0.002 + 0.008 * tp;
  const clothSdf = makeClothedSdf(s);

  const sn = surfaceNets(clothSdf, -0.195, 0.195, -0.190, 0.058, -0.120, 0.178, 46, 38, 34);
  const c1 = clipMeshByScalar(sn.verts, sn.tris, (x, y, z) => y - garmentBoundsY(x, z, cut).botY);
  const c2 = clipMeshByScalar(c1.verts, c1.tris, (x, y, z) => garmentBoundsY(x, z, cut).topY - y);
  const { pos, idx } = compactMesh(c2.verts, c2.tris);

  const n = pos.length / 3;
  const norm = new Float32Array(n * 3);
  const col = new Float32Array(n * 4);
  const uv = new Float32Array(n * 2);
  const sIdx = new Uint16Array(n * 4);
  const sWgt = new Float32Array(n * 4);

  for (let i = 0; i < n; i++) {
    const i3 = i * 3;
    let x = pos[i3], y = pos[i3 + 1], z = pos[i3 + 2];

    // Snap clipped boundary vertices tightly onto clothSdf == 0
    const f0 = clothSdf(x, y, z);
    sdfGradAt(clothSdf, x, y, z, _g3);
    if (Math.abs(f0) > 1e-4) {
      x -= _g3[0] * f0;
      z -= _g3[2] * f0;
      pos[i3] = x; pos[i3 + 2] = z;
      sdfGradAt(clothSdf, x, y, z, _g3);
    }
    norm[i3] = _g3[0]; norm[i3 + 1] = _g3[1]; norm[i3 + 2] = _g3[2];

    // Exact metric edge distance for stitched hem & contrast trim (TRIM_RANGE = [0.02, 0.04] in look.js!)
    const { topY, botY } = garmentBoundsY(x, z, cut);
    const dBot = Math.max(0, y - botY);
    const dTop = Math.max(0, topY - y);
    const dEdge = Math.min(dBot, dTop);
    const trimR = THREE.MathUtils.clamp(dEdge / 0.02, 0, 1);
    const trimG = THREE.MathUtils.clamp(dBot / 0.04, 0, 1);

    const c4 = i * 4;
    col[c4] = trimR; col[c4 + 1] = trimG; col[c4 + 2] = 0; col[c4 + 3] = 1.0;

    // Distortion-free front/side cloth UV (no center seam!)
    uv[i * 2] = Math.atan2(x, Math.max(0.01, z + 0.09)) * 0.48 + 0.5;
    uv[i * 2 + 1] = (y + 0.185) * 3.6;

    // Perimeter-locked smooth Gaussian bone weights centered on the lower-seated elongated pouch
    const frontM = smoothstep(0.02, 0.072, z);
    const perim = smoothstep(0.012, 0.044, dBot) * smoothstep(0.016, 0.052, dTop) * smoothstep(0.098, 0.038, Math.abs(x));
    const rW = Math.hypot((x - xLean * 0.35) / (0.052 + 0.018 * tp), (y + 0.084 + 0.008 * tp) / (0.058 + 0.018 * tp));
    const wEnv = THREE.MathUtils.clamp(Math.exp(-(rW * rW) * 1.18) * perim * frontM, 0, 0.88);

    if (wEnv <= 1e-4) {
      sIdx[c4] = 0; sWgt[c4] = 1;
    } else {
      const splitY = -0.086 - 0.008 * tp;
      const lowShare = smoothstep(splitY + 0.024, splitY - 0.024, y);
      const wUpper = wEnv * (1 - lowShare * 0.60);
      const wLower = wEnv * (lowShare * 0.60);
      const tipU = wUpper * smoothstep(-0.055, -0.102, y) * 0.38;
      const tipL = wLower * smoothstep(-0.082, -0.128, y) * 0.42;
      const baseU = wUpper - tipU;
      const baseL = wLower - tipL;
      const wRoot = Math.max(0, 1 - (baseU + tipU + baseL + tipL));
      const pk = packTop4([wRoot, baseU, tipU, baseL, tipL]);
      for (let k = 0; k < 4; k++) { sIdx[c4 + k] = pk.j[k]; sWgt[c4 + k] = pk.w[k]; }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(norm, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 4));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(sIdx, 4));
  geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sWgt, 4));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  return geo;
}

function buildWaistbandGeometry(cut) {
  const cols = 72, rows = 8;
  const W = cols + 1, H = rows + 1, total = W * H;
  const bandH = 0.026;
  const pos = new Float32Array(total * 3);
  const uv = new Float32Array(total * 2);
  const sIdx = new Uint16Array(total * 4);
  const sWgt = new Float32Array(total * 4);
  const indices = [];

  const baseY = cut === "micro" ? 0.014 : cut === "briefs" ? 0.026 : 0.036;
  let p = 0, u = 0, sk = 0;
  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    const off = 0.0052 + 0.0016 * Math.sin(Math.PI * v);
    for (let i = 0; i <= cols; i++) {
      const tu = i / cols;
      const theta = THREE.MathUtils.lerp(-Math.PI, Math.PI, tu);
      const st = Math.sin(theta), ct = Math.cos(theta);
      const d = (0.15 * st) / 0.09;
      const y = baseY - 0.008 * Math.exp(-(d * d)) * smoothstep(0.0, 0.4, ct) - 0.004 + v * bandH;
      let x = 0.165 * st, z = 0.105 * ct;
      for (let r = 0; r < 8; r++) {
        const f0 = maleBodySdf(x, y, z) - off;
        if (Math.abs(f0) < 4e-5) break;
        sdfGradAt(maleBodySdf, x, y, z, _g3);
        const step = THREE.MathUtils.clamp(f0, -0.012, 0.012);
        x -= _g3[0] * step;
        z -= _g3[2] * step;
      }
      pos[p++] = x; pos[p++] = y; pos[p++] = z;
      uv[u++] = tu * 4; uv[u++] = v;
      sIdx[sk] = 0; sWgt[sk] = 1;
      sk += 4;
    }
  }
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = j * W + i, b = a + 1, d = a + W, e = d + 1;
      indices.push(a, b, e, a, e, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(sIdx, 4));
  geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sWgt, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function createMaleModel(cut = "boxer", bulgeSize = 1.0) {
  const group = new THREE.Group();
  group.name = "male_rig";

  const root = new THREE.Bone();
  root.name = "root";
  root.position.set(0, 0, 0);

  const shaft = new THREE.Bone();
  shaft.name = "bulge_shaft";
  shaft.position.set(0.002, -0.066, 0.096);

  const tipShaft = new THREE.Bone();
  tipShaft.name = "tip_shaft";
  tipShaft.position.set(0.004, -0.026, 0.014);
  shaft.add(tipShaft);

  const sac = new THREE.Bone();
  sac.name = "bulge_sac";
  sac.position.set(0.0, -0.102, 0.094);

  const tipSac = new THREE.Bone();
  tipSac.name = "tip_sac";
  tipSac.position.set(0.0, -0.016, 0.012);
  sac.add(tipSac);

  root.add(shaft);
  root.add(sac);
  group.add(root);

  const bones = [root, shaft, tipShaft, sac, tipSac];
  const skeleton = new THREE.Skeleton(bones);

  const skinMat = new THREE.MeshStandardMaterial({ name: "skin" });
  const fabricMat = new THREE.MeshStandardMaterial({ name: "fabric" });
  const bandMat = new THREE.MeshStandardMaterial({ name: "fabric" });

  const bodyMesh = new THREE.SkinnedMesh(buildBodyGeometry(), skinMat);
  bodyMesh.name = "body";
  bodyMesh.userData.booboinkSurface = { fabric: false, cup: false, lift: 0 };
  bodyMesh.frustumCulled = false;
  bodyMesh.castShadow = bodyMesh.receiveShadow = true;

  const shortsMesh = new THREE.SkinnedMesh(buildShortsGeometry(cut, bulgeSize), fabricMat);
  shortsMesh.name = "shorts";
  shortsMesh.userData.booboinkSurface = { fabric: true, cup: true, lift: 0.0018 };
  shortsMesh.frustumCulled = false;
  shortsMesh.castShadow = shortsMesh.receiveShadow = true;

  const bandMesh = new THREE.SkinnedMesh(buildWaistbandGeometry(cut), bandMat);
  bandMesh.name = "bands";
  bandMesh.userData.booboinkSurface = { fabric: true, cup: false, lift: 0.0028 };
  bandMesh.frustumCulled = false;
  bandMesh.castShadow = bandMesh.receiveShadow = true;

  group.add(bodyMesh, shortsMesh, bandMesh);
  group.updateMatrixWorld(true);

  bodyMesh.bind(skeleton, new THREE.Matrix4());
  shortsMesh.bind(skeleton, new THREE.Matrix4());
  bandMesh.bind(skeleton, new THREE.Matrix4());

  group.userData.maleState = { cut, bulgeSize, bodyMesh, shortsMesh, bandMesh };
  return group;
}

export function updateMaleModel(model, cut, bulgeSize) {
  const st = model?.userData?.maleState;
  if (!st) return false;
  const nextCut = cut in MALE_CUTS ? cut : "boxer";
  const nextSize = THREE.MathUtils.clamp(Number(bulgeSize) || 1.0, 0.40, 1.85);
  const cutChanged = st.cut !== nextCut;
  const sizeChanged = Math.abs(st.bulgeSize - nextSize) > 0.002;
  if (!cutChanged && !sizeChanged) return false;

  st.cut = nextCut;
  st.bulgeSize = nextSize;

  const oldShorts = st.shortsMesh.geometry;
  st.shortsMesh.geometry = buildShortsGeometry(nextCut, nextSize);
  oldShorts.dispose();

  if (cutChanged) {
    const oldBand = st.bandMesh.geometry;
    st.bandMesh.geometry = buildWaistbandGeometry(nextCut);
    oldBand.dispose();
  }
  return true;
}
