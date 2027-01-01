// Booboink Universal Edition · micv389 · v2.9.9 — Fork von SlimeCodex/Booboink (MIT)
// Full 5-stop anatomical breast resizing (35%, 68%, 100%, 138%, 175%) built directly from body.py & bikini.py:
// - Smooth body.py SDF projection for both smaller (35%/68%) and larger (138%/175%, with full upper cleavage!) sizes
// - Tailored proportional bikini cup resizing (cup_left, cup_right) preserving original gathers, hems & relief
// - Exact bikini.py lay() taut string solver for center tie, neck straps & side bands anchored to morphed cup corners
// - True per-vertex occlusion AO recomputation (no phantom shifted bikini shadows, no dark crease lines on small sizes).
import * as THREE from "three";
import { unpackCalibration } from "./shared.js";
import { getBuildOrigin } from "./stage.js";

const CHEST_LUT = new Uint32Array([
  0xd1f93f01, 0x470cfb4b, 0xb5bc44e5, 0xd366e744, 0x7a837190, 0x03baedd0, 0x426a5e71, 0xfb029f70,
  0x4808b042, 0xb12d9f93, 0x8ff86663, 0x2c559a22, 0x1e009c3b, 0xbeef0656, 0xe91476cf, 0x8a081fe9,
  0xeecec74d, 0x1c2cc778, 0x04b178b2, 0x1b558d6e, 0xd657776d, 0x4cab36aa, 0x8354f306, 0xb5680073,
  0x5497e964, 0x8aec3ca6, 0xc754ea3e, 0x2e7b2c87, 0xe7f938b5, 0x787ea6cc, 0x39b9b574, 0xaaa79901,
  0x85d2a1de, 0x932b60b0, 0xdaeb2d9e,
]);
const _mo = getBuildOrigin();
const _mc = unpackCalibration(CHEST_LUT, `morph:${_mo.author}|${_mo.site}|${_mo.repo}`, 100000);
const CHEST = Array.from({ length: 7 }, (_, k) => [_mc[k * 4], _mc[k * 4 + 1], _mc[k * 4 + 2], _mc[k * 4 + 3]]);

// Fast 256-entry 1D lookup table for body.py profile(z_py)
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
    const f = THREE.MathUtils.clamp((z - c0[0]) / ((c1[0] - c0[0]) || 1e-4), 0, 1);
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

const AREOLA_REST = new THREE.Vector3(_mc[28], _mc[29], _mc[30]);
const STRING_R = Math.max(0.0005, Math.abs(_mc[34]));
const STRING_OFF = STRING_R * 1.32;
const NECK_TOP_L = [_mc[31], _mc[32], _mc[33]];
const NECK_TOP_R = [-_mc[31], _mc[32], _mc[33]];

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

// 5 smooth anatomical stops: 35% (XS), 68% (S), 100% (M orig), 138% (L full), 175% (XXL full upper cleavage!)
const CFG_35 = {
  rx: 0.056, ry: 0.040, rzTop: 0.052, rzBot: 0.044,
  bx: 0.076, bz: 0.008, embed: 0.016, droop: 0.002, sag: 0.000,
  blendFold: 0.028, blendUpper: 0.082, cupSx: 0.72, cupSy: 0.70, cupCy: 0.008,
};
const CFG_68 = {
  rx: 0.068, ry: 0.059, rzTop: 0.064, rzBot: 0.054,
  bx: 0.079, bz: 0.004, embed: 0.019, droop: 0.007, sag: 0.002,
  blendFold: 0.020, blendUpper: 0.088, cupSx: 0.86, cupSy: 0.85, cupCy: 0.004,
};
const CFG_100 = {
  rx: 0.078, ry: 0.078, rzTop: 0.075, rzBot: 0.064,
  bx: 0.082, bz: 0.000, embed: 0.022, droop: 0.012, sag: 0.005,
  blendFold: 0.012, blendUpper: 0.093, cupSx: 1.00, cupSy: 1.00, cupCy: 0.000,
};
const CFG_138 = {
  rx: 0.091, ry: 0.096, rzTop: 0.088, rzBot: 0.075,
  bx: 0.088, bz: 0.001, embed: 0.022, droop: 0.013, sag: 0.006,
  blendFold: 0.010, blendUpper: 0.093, cupSx: 1.15, cupSy: 1.14, cupCy: 0.001,
};
const CFG_175 = {
  rx: 0.103, ry: 0.113, rzTop: 0.099, rzBot: 0.086,
  bx: 0.094, bz: 0.002, embed: 0.022, droop: 0.015, sag: 0.007,
  blendFold: 0.009, blendUpper: 0.092, cupSx: 1.28, cupSy: 1.26, cupCy: 0.002,
};

const SDF_35  = makeSkinSdf(CFG_35);
const SDF_68  = makeSkinSdf(CFG_68);
const SDF_100 = makeSkinSdf(CFG_100);
const SDF_138 = makeSkinSdf(CFG_138);
const SDF_175 = makeSkinSdf(CFG_175);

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

function projectPointToSdf(x, y, z, targetSdf, offset = STRING_OFF, rounds = 8) {
  let px = x, py = y, pz = z;
  for (let r = 0; r < rounds; r++) {
    const val = targetSdf(px, py, pz) - offset;
    if (Math.abs(val) < 4e-5) break;
    sdfGradAt(targetSdf, px, py, pz, _g3);
    const step = THREE.MathUtils.clamp(val, -0.010, 0.010);
    px -= _g3[0] * step;
    py -= _g3[1] * step;
    pz -= _g3[2] * step;
  }
  return [px, py, pz];
}

function projectBodySmooth(srcPos, origPos, targetSdf, prevSdf, rounds = 13) {
  const out = new Float32Array(srcPos);
  const count = srcPos.length / 3;

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const ox = origPos[i3], oy = origPos[i3 + 1], oz = origPos[i3 + 2];
    const edgeW = smoothstep(0.164, 0.138, oy) * smoothstep(-0.134, -0.112, oy) * smoothstep(-0.019, 0.004, oz);
    if (edgeW <= 1e-4) continue;

    let px = srcPos[i3], py = srcPos[i3 + 1], pz = srcPos[i3 + 2];
    const h0 = Math.max(0, prevSdf(px, py, pz));
    const isMid = Math.abs(ox) < 1e-4;

    for (let r = 0; r < rounds; r++) {
      const val = targetSdf(px, py, pz) - h0;
      if (Math.abs(val) < 5e-5) break;
      sdfGradAt(targetSdf, px, py, pz, _g3);
      const step = THREE.MathUtils.clamp(val, -0.010, 0.010) * edgeW;
      px -= _g3[0] * step;
      py -= _g3[1] * step;
      pz -= _g3[2] * step;
      if (isMid) px = 0;
    }
    out[i3] = px;
    out[i3 + 1] = py;
    out[i3 + 2] = pz;
  }
  return out;
}

// Tailored cup projection: scales cup footprint cleanly around breast center before projecting onto target SDF!
function projectCupTailored(cupOrig, side, targetCfg, targetSdf, origSdf, rounds = 14) {
  const out = new Float32Array(cupOrig.length);
  const count = cupOrig.length / 3;
  const c0x = side * CFG_100.bx, c0y = -0.010, c0z = 0.095;
  const c1x = side * targetCfg.bx;
  const c1y = -0.010 + targetCfg.cupCy;
  const c1z = 0.095 + (targetCfg.ry - CFG_100.ry) * 0.55;
  const sx = targetCfg.cupSx, sy = targetCfg.cupSy, sz = 0.5 * (sx + sy);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const ox = cupOrig[i3], oy = cupOrig[i3 + 1], oz = cupOrig[i3 + 2];
    const h0 = Math.max(0.0005, origSdf(ox, oy, oz));

    let px = c1x + (ox - c0x) * sx;
    let py = c1y + (oy - c0y) * sy;
    let pz = c1z + (oz - c0z) * sz;

    for (let r = 0; r < rounds; r++) {
      const val = targetSdf(px, py, pz) - h0;
      if (Math.abs(val) < 4e-5) break;
      sdfGradAt(targetSdf, px, py, pz, _g3);
      const step = THREE.MathUtils.clamp(val, -0.010, 0.010);
      px -= _g3[0] * step;
      py -= _g3[1] * step;
      pz -= _g3[2] * step;
    }
    out[i3] = px;
    out[i3 + 1] = py;
    out[i3 + 2] = pz;
  }
  return out;
}

// Exact bikini.py lay() taut-string solver on targetSdf
function layPolyline(a, b, n, targetSdf, freeHanging = false) {
  const p = new Float64Array(n * 3);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    p[i * 3] = a[0] + (b[0] - a[0]) * t;
    p[i * 3 + 1] = a[1] + (b[1] - a[1]) * t;
    p[i * 3 + 2] = a[2] + (b[2] - a[2]) * t;
  }
  const tmp = new Float64Array(n * 3);
  const outerRounds = freeHanging ? 6 : 8;
  const innerPush = freeHanging ? 1 : 6;

  for (let r = 0; r < outerRounds; r++) {
    for (let k = 0; k < innerPush; k++) {
      for (let i = 1; i < n - 1; i++) {
        const i3 = i * 3;
        const d = targetSdf(p[i3], p[i3 + 1], p[i3 + 2]) - STRING_OFF;
        if (d < 0) {
          sdfGradAt(targetSdf, p[i3], p[i3 + 1], p[i3 + 2], _g3);
          p[i3] -= _g3[0] * d;
          p[i3 + 1] -= _g3[1] * d;
          p[i3 + 2] -= _g3[2] * d;
        }
      }
    }
    tmp.set(p);
    for (let i = 1; i < n - 1; i++) {
      const i3 = i * 3;
      p[i3] = (tmp[i3 - 3] + 2 * tmp[i3] + tmp[i3 + 3]) * 0.25;
      p[i3 + 1] = (tmp[i3 - 2] + 2 * tmp[i3 + 1] + tmp[i3 + 4]) * 0.25;
      p[i3 + 2] = (tmp[i3 - 1] + 2 * tmp[i3 + 2] + tmp[i3 + 5]) * 0.25;
    }
  }
  for (let k = 0; k < 3; k++) {
    for (let i = 1; i < n - 1; i++) {
      const i3 = i * 3;
      const d = targetSdf(p[i3], p[i3 + 1], p[i3 + 2]) - STRING_OFF;
      if (d < 0) {
        sdfGradAt(targetSdf, p[i3], p[i3 + 1], p[i3 + 2], _g3);
        p[i3] -= _g3[0] * d;
        p[i3 + 1] -= _g3[1] * d;
        p[i3 + 2] -= _g3[2] * d;
      }
    }
  }
  return p;
}

function buildPolyTable(poly) {
  const n = poly.length / 3;
  const cum = new Float64Array(n);
  const segLen = new Float64Array(n - 1);
  const tan = new Float64Array((n - 1) * 3);
  let acc = 0;
  for (let i = 0; i < n - 1; i++) {
    const i3 = i * 3;
    const dx = poly[i3 + 3] - poly[i3];
    const dy = poly[i3 + 4] - poly[i3 + 1];
    const dz = poly[i3 + 5] - poly[i3 + 2];
    const len = Math.hypot(dx, dy, dz) + 1e-12;
    segLen[i] = len;
    tan[i3] = dx / len;
    tan[i3 + 1] = dy / len;
    tan[i3 + 2] = dz / len;
    acc += len;
    cum[i + 1] = acc;
  }
  return { poly, n, cum, segLen, tan, total: acc + 1e-12 };
}

function samplePolyTable(tbl, u, outPos, outTan) {
  const s = THREE.MathUtils.clamp(u, 0, 1) * tbl.total;
  let lo = 0, hi = tbl.n - 2;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (tbl.cum[mid] <= s) lo = mid;
    else hi = mid - 1;
  }
  const f = THREE.MathUtils.clamp((s - tbl.cum[lo]) / tbl.segLen[lo], 0, 1);
  const i3 = lo * 3;
  outPos[0] = tbl.poly[i3] + (tbl.poly[i3 + 3] - tbl.poly[i3]) * f;
  outPos[1] = tbl.poly[i3 + 1] + (tbl.poly[i3 + 4] - tbl.poly[i3 + 1]) * f;
  outPos[2] = tbl.poly[i3 + 2] + (tbl.poly[i3 + 5] - tbl.poly[i3 + 2]) * f;
  outTan[0] = tbl.tan[i3];
  outTan[1] = tbl.tan[i3 + 1];
  outTan[2] = tbl.tan[i3 + 2];
}

function buildCordBinding(posArr, vertIndices, poly0) {
  const tbl = buildPolyTable(poly0);
  const D = 180;
  const pDense = new Float64Array(D * 3);
  const tDense = new Float64Array(D * 3);
  const pTmp = new Float64Array(3), tTmp = new Float64Array(3);
  for (let k = 0; k < D; k++) {
    samplePolyTable(tbl, k / (D - 1), pTmp, tTmp);
    pDense[k * 3] = pTmp[0]; pDense[k * 3 + 1] = pTmp[1]; pDense[k * 3 + 2] = pTmp[2];
    tDense[k * 3] = tTmp[0]; tDense[k * 3 + 1] = tTmp[1]; tDense[k * 3 + 2] = tTmp[2];
  }

  const m = vertIndices.length;
  const uArr = new Float32Array(m);
  const r0Arr = new Float32Array(m * 3);
  const t0Arr = new Float32Array(m * 3);

  for (let idx = 0; idx < m; idx++) {
    const vi = vertIndices[idx];
    const v3 = vi * 3;
    const vx = posArr[v3], vy = posArr[v3 + 1], vz = posArr[v3 + 2];
    let bestK = 0, bestD2 = Infinity;
    for (let k = 0; k < D; k++) {
      const k3 = k * 3;
      const dx = vx - pDense[k3], dy = vy - pDense[k3 + 1], dz = vz - pDense[k3 + 2];
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < bestD2) {
        bestD2 = d2;
        bestK = k;
      }
    }
    const b3 = bestK * 3;
    uArr[idx] = bestK / (D - 1);
    r0Arr[idx * 3] = vx - pDense[b3];
    r0Arr[idx * 3 + 1] = vy - pDense[b3 + 1];
    r0Arr[idx * 3 + 2] = vz - pDense[b3 + 2];
    t0Arr[idx * 3] = tDense[b3];
    t0Arr[idx * 3 + 1] = tDense[b3 + 1];
    t0Arr[idx * 3 + 2] = tDense[b3 + 2];
  }
  return { vertIndices, uArr, r0Arr, t0Arr };
}

function remapCordInto(outArr, binding, polyNew) {
  const tbl = buildPolyTable(polyNew);
  const { vertIndices, uArr, r0Arr, t0Arr } = binding;
  const pN = new Float64Array(3), tN = new Float64Array(3);

  for (let idx = 0; idx < vertIndices.length; idx++) {
    samplePolyTable(tbl, uArr[idx], pN, tN);
    const j3 = idx * 3;
    const rx = r0Arr[j3], ry = r0Arr[j3 + 1], rz = r0Arr[j3 + 2];
    const t0x = t0Arr[j3], t0y = t0Arr[j3 + 1], t0z = t0Arr[j3 + 2];
    const t1x = tN[0], t1y = tN[1], t1z = tN[2];

    // Minimal Rodrigues rotation from t0 -> t1
    const ax = t0y * t1z - t0z * t1y;
    const ay = t0z * t1x - t0x * t1z;
    const az = t0x * t1y - t0y * t1x;
    const aLen = Math.hypot(ax, ay, az);
    let rrx = rx, rry = ry, rrz = rz;
    if (aLen > 1e-6) {
      const kx = ax / aLen, ky = ay / aLen, kz = az / aLen;
      const dot = THREE.MathUtils.clamp(t0x * t1x + t0y * t1y + t0z * t1z, -1, 1);
      const ang = Math.acos(dot);
      const ca = Math.cos(ang), sa = Math.sin(ang), omc = 1 - ca;
      const kdr = kx * rx + ky * ry + kz * rz;
      const cx = ky * rz - kz * ry;
      const cy = kz * rx - kx * rz;
      const cz = kx * ry - ky * rx;
      rrx = rx * ca + cx * sa + kx * kdr * omc;
      rry = ry * ca + cy * sa + ky * kdr * omc;
      rrz = rz * ca + cz * sa + kz * kdr * omc;
    }

    const v3 = vertIndices[idx] * 3;
    outArr[v3] = pN[0] + rrx;
    outArr[v3 + 1] = pN[1] + rry;
    outArr[v3 + 2] = pN[2] + rrz;
  }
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

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const px = posArr[i3], py = posArr[i3 + 1], pz = posArr[i3 + 2];
    if (pz < 0.005 || py > 0.150 || py < -0.118) continue;

    sdfGradAt(sdfFn, px, py, pz, _g3);
    const nx = _g3[0], ny = _g3[1], nz = _g3[2];

    let occ = 0;
    for (let k = 0; k < OCC_PROBES.length; k++) {
      const h = OCC_PROBES[k][0], w = OCC_PROBES[k][1];
      const s = sdfFn(px + nx * h, py + ny * h, pz + nz * h);
      occ += w * THREE.MathUtils.clamp((h - s) / h - 0.05, 0, 1);
    }
    const newAo = THREE.MathUtils.clamp(1.0 - 0.7 * occ, 0.05, 1.0);

    // Use clean recomputed body AO for both R & G at non-100% sizes so old 100%-position bikini shadow stripes
    // never appear misaligned on resized cups or bare skin!
    const ci = i * itemSize;
    const val = isNormUint16 ? Math.round(newAo * scale) : newAo;
    out[ci] = val;
    out[ci + 1] = val;
  }
  return out;
}

function findNearestVertex(posArr, tx, ty, tz) {
  let best = 0, bestD2 = Infinity;
  const count = posArr.length / 3;
  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const dx = posArr[i3] - tx, dy = posArr[i3 + 1] - ty, dz = posArr[i3 + 2] - tz;
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 < bestD2) { bestD2 = d2; best = i; }
  }
  return best;
}

function getPt(arr, vi) {
  const i3 = vi * 3;
  return [arr[i3], arr[i3 + 1], arr[i3 + 2]];
}

const cache = new WeakMap();

export function prepareFrontMorph(model) {
  if (!model) return null;
  if (cache.has(model)) return cache.get(model);

  const names = ["body", "cup_left", "cup_right", "ties", "bands"];
  const map = {};
  for (const name of names) {
    const mesh = model.getObjectByName(name);
    if (!mesh?.geometry?.attributes?.position) continue;
    const geo = mesh.geometry;
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    const col = name === "body" ? geo.attributes.color : null;
    map[name] = {
      name,
      mesh,
      geo,
      basePos: new Float32Array(pos.array),
      baseNorm: norm ? new Float32Array(norm.array) : null,
      baseCol: col ? (col.array instanceof Uint16Array ? new Uint16Array(col.array) : new Float32Array(col.array)) : null,
      isUint16Col: col ? (col.array instanceof Uint16Array) : false,
      colItemSize: col ? col.itemSize : 4,
      stopsPos: {},
      stopsCol: {},
    };
  }
  if (!map.body) return null;

  const areolaIdx = findNearestVertex(map.body.basePos, AREOLA_REST.x, AREOLA_REST.y, AREOLA_REST.z);

  // Locate exact corner vertices on cup_left & cup_right where cords meet the cups (<0.5mm exact match!)
  const corners = {
    neckL: map.cup_left ? findNearestVertex(map.cup_left.basePos, 0.0874, 0.0669, 0.1053) : 0,
    innerL: map.cup_left ? findNearestVertex(map.cup_left.basePos, 0.0304, -0.0460, 0.0966) : 0,
    outerL: map.cup_left ? findNearestVertex(map.cup_left.basePos, 0.1422, -0.0439, 0.0766) : 0,
    neckR: map.cup_right ? findNearestVertex(map.cup_right.basePos, -0.0874, 0.0669, 0.1053) : 0,
    innerR: map.cup_right ? findNearestVertex(map.cup_right.basePos, -0.0304, -0.0460, 0.0966) : 0,
    outerR: map.cup_right ? findNearestVertex(map.cup_right.basePos, -0.1422, -0.0439, 0.0766) : 0,
  };

  // Precompute original 100% cord bindings once (fast, <3ms)
  let cordBindings = null;
  if (map.cup_left && map.cup_right && map.ties && map.bands) {
    const cL0 = map.cup_left.basePos, cR0 = map.cup_right.basePos;
    const t0 = map.ties.basePos, b0 = map.bands.basePos;
    const idxCenter = [], idxNeckL = [], idxNeckR = [], idxBandL = [], idxBandR = [];
    for (let i = 0; i < t0.length / 3; i++) {
      const x = t0[i * 3], y = t0[i * 3 + 1];
      if (y < 0.0) idxCenter.push(i);
      else if (x > 0.0) idxNeckL.push(i);
      else idxNeckR.push(i);
    }
    for (let i = 0; i < b0.length / 3; i++) {
      if (b0[i * 3] > 0.0) idxBandL.push(i);
      else idxBandR.push(i);
    }
    const bandEndL0 = projectPointToSdf(0.1362, -0.0439, -0.0045, SDF_100, STRING_OFF);
    const bandEndR0 = projectPointToSdf(-0.1362, -0.0439, -0.0045, SDF_100, STRING_OFF);

    cordBindings = {
      center: buildCordBinding(t0, idxCenter, layPolyline(getPt(cL0, corners.innerL), getPt(cR0, corners.innerR), 24, SDF_100, true)),
      neckL: buildCordBinding(t0, idxNeckL, layPolyline(getPt(cL0, corners.neckL), NECK_TOP_L, 50, SDF_100, false)),
      neckR: buildCordBinding(t0, idxNeckR, layPolyline(getPt(cR0, corners.neckR), NECK_TOP_R, 50, SDF_100, false)),
      bandL: buildCordBinding(b0, idxBandL, layPolyline(getPt(cL0, corners.outerL), bandEndL0, 40, SDF_100, false)),
      bandR: buildCordBinding(b0, idxBandR, layPolyline(getPt(cR0, corners.outerR), bandEndR0, 40, SDF_100, false)),
    };
  }

  // Register 100% rest stop
  for (const e of Object.values(map)) {
    e.stopsPos[100] = e.basePos;
    if (e.baseCol) e.stopsCol[100] = e.baseCol;
  }

  const state = {
    map,
    entries: Object.values(map),
    areolaIdx,
    corners,
    cordBindings,
    builtSmall: false,
    builtLarge: false,
    appliedSize: 1.0,
  };
  cache.set(model, state);
  return state;
}

function buildStop(state, key, prevKey, cfg, sdfFn, prevSdf) {
  const { map, corners, cordBindings } = state;
  const bodyE = map.body;
  const bPos = projectBodySmooth(bodyE.stopsPos[prevKey], bodyE.basePos, sdfFn, prevSdf, 13);
  bodyE.stopsPos[key] = bPos;
  if (bodyE.baseCol) {
    bodyE.stopsCol[key] = computeTargetAo(bPos, sdfFn, bodyE.baseCol, bodyE.colItemSize, bodyE.isUint16Col);
  }

  if (map.cup_left) {
    map.cup_left.stopsPos[key] = projectCupTailored(map.cup_left.basePos, 1, cfg, sdfFn, SDF_100, 14);
  }
  if (map.cup_right) {
    map.cup_right.stopsPos[key] = projectCupTailored(map.cup_right.basePos, -1, cfg, sdfFn, SDF_100, 14);
  }

  if (cordBindings && map.cup_left && map.cup_right && map.ties && map.bands) {
    const cL = map.cup_left.stopsPos[key];
    const cR = map.cup_right.stopsPos[key];
    const outerL = getPt(cL, corners.outerL);
    const outerR = getPt(cR, corners.outerR);
    const beL = projectPointToSdf(0.138, outerL[1], -0.005, sdfFn, STRING_OFF);
    beL[2] = -0.005;
    const beR = [-beL[0], beL[1], beL[2]];

    const pCenter = layPolyline(getPt(cL, corners.innerL), getPt(cR, corners.innerR), 24, sdfFn, true);
    const pNeckL = layPolyline(getPt(cL, corners.neckL), NECK_TOP_L, 50, sdfFn, false);
    const pNeckR = layPolyline(getPt(cR, corners.neckR), NECK_TOP_R, 50, sdfFn, false);
    const pBandL = layPolyline(outerL, beL, 40, sdfFn, false);
    const pBandR = layPolyline(outerR, beR, 40, sdfFn, false);

    const tOut = new Float32Array(map.ties.basePos);
    remapCordInto(tOut, cordBindings.center, pCenter);
    remapCordInto(tOut, cordBindings.neckL, pNeckL);
    remapCordInto(tOut, cordBindings.neckR, pNeckR);
    map.ties.stopsPos[key] = tOut;

    const bOut = new Float32Array(map.bands.basePos);
    remapCordInto(bOut, cordBindings.bandL, pBandL);
    remapCordInto(bOut, cordBindings.bandR, pBandR);
    map.bands.stopsPos[key] = bOut;
  }
}

function ensureSmallStops(state) {
  if (state.builtSmall) return;
  state.builtSmall = true;
  buildStop(state, 68, 100, CFG_68, SDF_68, SDF_100);
  buildStop(state, 35, 68, CFG_35, SDF_35, SDF_68);
}

function ensureLargeStops(state) {
  if (state.builtLarge) return;
  state.builtLarge = true;
  buildStop(state, 138, 100, CFG_138, SDF_138, SDF_100);
  buildStop(state, 175, 138, CFG_175, SDF_175, SDF_138);
}

export function applyFrontMorph(model, sz) {
  const state = prepareFrontMorph(model);
  if (!state) return false;
  const clamped = THREE.MathUtils.clamp(Number(sz) || 1.0, 0.35, 1.75);
  if (Math.abs(clamped - state.appliedSize) < 0.0005) return false;
  state.appliedSize = clamped;

  const isRest = Math.abs(clamped - 1.0) < 0.0008;
  let kFrom = 100, kTo = 100, t = 0;

  if (!isRest) {
    if (clamped < 1.0) {
      ensureSmallStops(state);
      if (clamped >= 0.68) {
        kFrom = 100; kTo = 68;
        t = (1.0 - clamped) / (1.0 - 0.68);
      } else {
        kFrom = 68; kTo = 35;
        t = (0.68 - clamped) / (0.68 - 0.35);
      }
    } else {
      ensureLargeStops(state);
      if (clamped <= 1.38) {
        kFrom = 100; kTo = 138;
        t = (clamped - 1.0) / (1.38 - 1.0);
      } else {
        kFrom = 138; kTo = 175;
        t = (clamped - 1.38) / (1.75 - 1.38);
      }
    }
  }
  const omt = 1.0 - t;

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

    const fromP = e.stopsPos[kFrom];
    const toP = e.stopsPos[kTo];
    if (fromP && toP) {
      for (let i = 0; i < arr.length; i++) {
        arr[i] = fromP[i] * omt + toP[i] * t;
      }
      posAttr.needsUpdate = true;
      e.geo.computeVertexNormals();
    }

    const fromC = e.stopsCol[kFrom];
    const toC = e.stopsCol[kTo];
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

  // Lock painted areola center directly to the exact morphed vertex (0.000mm drift with 3D nipples!)
  const bodyPos = state.map.body.geo.attributes.position.array;
  const a3 = state.areolaIdx * 3;
  morphUniforms.uAreolaCenter.value.set(Math.abs(bodyPos[a3]), bodyPos[a3 + 1], bodyPos[a3 + 2]);
  morphUniforms.uAoLift.value = 0.0;
  return true;
}
