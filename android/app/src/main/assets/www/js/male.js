// Booboink Universal Edition · micv389 · v2.7.1 — Fork von SlimeCodex/Booboink (MIT)
// Complete 3D male front anatomy & closed 3D wrapped shorts/briefs:
// - Full 3D wrapped pelvis + two separate 3D thighs with real inner-thigh gap
// - Full 3D sculpted scrotum (two rounded hanging lobes) & downward-draping penis (shaft + glans) underneath
// - Closed 3D wrapped garment with continuous underside crotch gusset & separate 3D leg sleeves (boxer/swim)
// - Perimeter-locked skinning weights: pouch & underlying anatomy move smoothly together with ZERO holes or tearing.
import * as THREE from "three";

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

// Wrapped 3D pelvis / lower abdomen surface: theta=0 is front (+Z), +-PI/2 are flanks (+-X)
function pelvisXZ(theta, y) {
  const a = 0.158 + 0.014 * Math.exp(-Math.pow((y + 0.045) / 0.085, 2)) - 0.014 * smoothstep(0.02, 0.16, y);
  const b = 0.094 + 0.006 * Math.exp(-Math.pow((y + 0.030) / 0.095, 2));
  const s = Math.sin(theta), c = Math.cos(theta);
  const p = 2.35;
  const denom = Math.pow(Math.pow(Math.abs(s), p) + Math.pow(Math.abs(c), p) + 1e-12, 1 / p);
  const x = (a * s) / denom;
  let z = (b * c) / denom;

  const frontMask = smoothstep(0.22, 0.72, c);
  const ax = Math.abs(x);
  const vX = 0.056 + 0.42 * Math.max(0, y + 0.022);
  const vLine = -0.0032 * Math.exp(-Math.pow((ax - vX) / 0.017, 2))
    * smoothstep(-0.03, 0.03, y) * (1 - smoothstep(0.08, 0.15, y)) * frontMask;
  const abMid = -0.0020 * Math.exp(-Math.pow(x / 0.015, 2)) * smoothstep(0.0, 0.09, y) * frontMask;
  const pubis = 0.0045 * Math.exp(-(Math.pow(x / 0.055, 2) + Math.pow((y + 0.030) / 0.036, 2))) * frontMask;
  z += vLine + abMid + pubis;
  return { x, z };
}

// Anatomical parameters for the underlying 3D scrotum & penis at bulgeSize (0.40 .. 1.85)
function anatomyParams(bulgeSize) {
  const s = THREE.MathUtils.clamp(Number(bulgeSize) || 1.0, 0.40, 1.85);
  const radS = 0.68 + 0.34 * s;
  const lenS = 0.58 + 0.44 * s;
  const lean = 0.13; // ~7.5 deg natural drape lean

  // Full 3D Scrotum (two soft lobes, left hangs ~3.5mm lower than right)
  const sacCy = -0.104 - (s - 1.0) * 0.014;
  const sacCz = 0.097 + (s - 1.0) * 0.014;
  const sacRx = 0.0215 * radS;
  const sacRy = 0.0265 * radS;
  const sacRz = 0.0235 * radS;
  const sacSep = 0.0155 * radS;

  // Full 3D Penis (downward-curving flaccid shaft + distinct rounded glans resting in front of scrotum)
  const shLen = 0.068 * lenS;
  const shR = 0.0185 * radS;
  const p0 = new THREE.Vector3(0.0, -0.042, 0.094);
  const p1 = new THREE.Vector3(Math.sin(lean) * shLen * 0.46, -0.042 - Math.cos(lean) * shLen * 0.42, 0.108 + 0.018 * radS);
  const p2 = new THREE.Vector3(Math.sin(lean) * shLen * 0.96, -0.042 - Math.cos(lean) * shLen * 0.94, 0.106 + 0.022 * radS);
  const glans = new THREE.Vector3(
    p2.x + Math.sin(lean) * 0.009 * radS,
    p2.y - Math.cos(lean) * 0.009 * radS,
    p2.z - 0.002 * radS,
  );
  return { s, radS, lenS, lean, sacCy, sacCz, sacRx, sacRy, sacRz, sacSep, shLen, shR, p0, p1, p2, glans };
}

// Exact front-facing Z surface of the underlying 3D penis + scrotum at (x, y)
function anatomyFrontZ(x, y, pr) {
  const ellZ = (cx, cy, cz, rx, ry, rz) => {
    const u2 = Math.pow((x - cx) / rx, 2) + Math.pow((y - cy) / ry, 2);
    return u2 < 1 ? cz + rz * Math.sqrt(Math.max(0, 1 - u2)) : -1;
  };
  const segZ = (pa, pb, r) => {
    const bax = pb.x - pa.x, bay = pb.y - pa.y;
    const l2 = bax * bax + bay * bay + 1e-12;
    const h = THREE.MathUtils.clamp(((x - pa.x) * bax + (y - pa.y) * bay) / l2, 0, 1);
    const cx = pa.x + bax * h, cy = pa.y + bay * h, cz = pa.z + (pb.z - pa.z) * h;
    const d2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
    return d2 < r * r ? cz + Math.sqrt(Math.max(0, r * r - d2)) : -1;
  };

  const zTL = ellZ(pr.sacSep, pr.sacCy - 0.0035, pr.sacCz, pr.sacRx, pr.sacRy, pr.sacRz);
  const zTR = ellZ(-pr.sacSep, pr.sacCy + 0.001, pr.sacCz, pr.sacRx, pr.sacRy, pr.sacRz);
  const zCradle = ellZ(0, pr.sacCy - 0.001, pr.sacCz - 0.002, pr.sacRx * 1.72, pr.sacRy * 1.15, pr.sacRz * 0.96);
  const zSac = Math.max(zTL, zTR, zCradle);

  const zS1 = segZ(pr.p0, pr.p1, pr.shR * 0.98);
  const zS2 = segZ(pr.p1, pr.p2, pr.shR * 1.03);
  const zGl = ellZ(pr.glans.x, pr.glans.y, pr.glans.z, pr.shR * 1.08, pr.shR * 1.24, pr.shR * 1.08);
  const zPen = Math.max(zS1, zS2, zGl);

  // Soft pillowing bridge between shaft and scrotum (smooths crevices for realistic elastic cloth drape)
  const bridge = (pr.sacCz + pr.sacRz * 0.55) * Math.exp(-(Math.pow(x / (pr.sacRx * 2.1), 2) + Math.pow((y - (pr.sacCy + 0.016)) / (pr.sacRy * 1.55), 2)));
  return { zMax: Math.max(zSac, zPen, bridge), zPen, zSac };
}

function packTop4(w5) {
  const pairs = w5.map((w, idx) => [idx, w]).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const sum = pairs.reduce((s, p) => s + p[1], 0) || 1;
  return {
    j: [pairs[0][0], pairs[1][0], pairs[2][0], pairs[3][0]],
    w: [pairs[0][1] / sum, pairs[1][1] / sum, pairs[2][1] / sum, pairs[3][1] / sum],
  };
}

// Perimeter-locked pouch weights: guaranteed 0.0 on waistband, flanks, leg openings & underside crotch gusset!
function pouchWeights(x, y, z, vNorm, theta, pr) {
  const perimV = smoothstep(0.20, 0.36, vNorm) * smoothstep(0.92, 0.72, vNorm);
  const perimT = smoothstep(0.36 * Math.PI, 0.19 * Math.PI, Math.abs(theta));
  const frontZ = smoothstep(0.068, 0.100, z);
  const rEnv = Math.hypot(x / (0.068 * pr.radS), (y + 0.088) / (0.078 * (0.85 + 0.18 * pr.s)));
  const env = (1 - smoothstep(0.45, 1.18, rEnv)) * perimV * perimT * frontZ;
  if (env <= 1e-4) return [1, 0, 0, 0, 0];

  const splitY = -0.084 - (pr.s - 1.0) * 0.008;
  const sacRatio = smoothstep(splitY + 0.022, splitY - 0.026, y);
  const wShaft = env * (1 - sacRatio * 0.72);
  const wSac = env * (sacRatio * 0.72);

  const tipS = wShaft * smoothstep(-0.052, -0.105, y) * 0.55;
  const tipP = wSac * smoothstep(-0.095, -0.135, y) * 0.58;
  const baseS = wShaft - tipS;
  const baseP = wSac - tipP;
  const wRoot = Math.max(0, 1 - (baseS + tipS + baseP + tipP));
  return [wRoot, baseS, tipS, baseP, tipP];
}

function mergeParts(parts) {
  let vTot = 0, iTot = 0;
  for (const pt of parts) {
    vTot += pt.pos.length / 3;
    iTot += pt.indices.length;
  }
  const pos = new Float32Array(vTot * 3);
  const col = new Float32Array(vTot * 4);
  const uv = new Float32Array(vTot * 2);
  const sIdx = new Uint16Array(vTot * 4);
  const sWgt = new Float32Array(vTot * 4);
  const indices = new Uint32Array(iTot);

  let vOff = 0, iOff = 0;
  for (const pt of parts) {
    pos.set(pt.pos, vOff * 3);
    col.set(pt.col, vOff * 4);
    uv.set(pt.uv, vOff * 2);
    sIdx.set(pt.sIdx, vOff * 4);
    sWgt.set(pt.sWgt, vOff * 4);
    for (let k = 0; k < pt.indices.length; k++) {
      indices[iOff + k] = pt.indices[k] + vOff;
    }
    vOff += pt.pos.length / 3;
    iOff += pt.indices.length;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 4));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(sIdx, 4));
  geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sWgt, 4));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));
  geo.computeVertexNormals();
  return geo;
}

// --- BODY SUB-PARTS (Pelvis + 2 Separate 3D Thighs + Complete 3D Scrotum + Complete 3D Penis) ---

function makePelvisPart() {
  const cols = 52, rows = 44;
  const W = cols + 1, H = rows + 1, total = W * H;
  const pos = new Float32Array(total * 3);
  const col = new Float32Array(total * 4);
  const uv = new Float32Array(total * 2);
  const sIdx = new Uint16Array(total * 4);
  const sWgt = new Float32Array(total * 4);
  const indices = [];

  let p = 0, c = 0, u = 0, sk = 0;
  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    for (let i = 0; i <= cols; i++) {
      const tu = i / cols;
      const theta = THREE.MathUtils.lerp(-0.62 * Math.PI, 0.62 * Math.PI, tu);
      let x, y, z;
      if (v >= 0.14) {
        const vn = (v - 0.14) / 0.86;
        const archY = -0.106 - 0.018 * smoothstep(0.08 * Math.PI, 0.42 * Math.PI, Math.abs(theta));
        y = THREE.MathUtils.lerp(archY, 0.180, vn);
        const pt = pelvisXZ(theta, y);
        x = pt.x;
        z = pt.z;
      } else {
        const gT = v / 0.14;
        const archY = -0.106 - 0.018 * smoothstep(0.08 * Math.PI, 0.42 * Math.PI, Math.abs(theta));
        const pt = pelvisXZ(theta, archY);
        x = pt.x * (0.45 + 0.55 * gT);
        y = archY - 0.010 * Math.sin(Math.PI * gT);
        z = THREE.MathUtils.lerp(-0.055, pt.z, gT);
      }

      pos[p++] = x; pos[p++] = y; pos[p++] = z;
      uv[u++] = tu; uv[u++] = v;

      const flankAO = 1 - 0.18 * smoothstep(0.38 * Math.PI, 0.62 * Math.PI, Math.abs(theta));
      const perinAO = 0.62 + 0.38 * smoothstep(0.0, 0.22, v);
      const ao = THREE.MathUtils.clamp(flankAO * perinAO, 0.48, 1.0);
      col[c++] = ao; col[c++] = ao; col[c++] = ao; col[c++] = 1.0;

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
  return { pos, col, uv, sIdx, sWgt, indices };
}

function makeThighPart(side) {
  const cols = 32, rows = 28;
  const W = cols + 1, H = rows + 1, total = W * H;
  const pos = new Float32Array(total * 3);
  const col = new Float32Array(total * 4);
  const uv = new Float32Array(total * 2);
  const sIdx = new Uint16Array(total * 4);
  const sWgt = new Float32Array(total * 4);
  const indices = [];

  let p = 0, c = 0, u = 0, sk = 0;
  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    const y = THREE.MathUtils.lerp(-0.235, -0.045, v);
    const cx = side * (0.084 + 0.005 * (1 - v));
    const cz = -0.002 + 0.006 * v;
    const rx = 0.070 + 0.007 * v;
    const rz = 0.080 + 0.008 * v;

    for (let i = 0; i <= cols; i++) {
      const tu = i / cols;
      const phi = THREE.MathUtils.lerp(-0.78 * Math.PI, 0.78 * Math.PI, tu);
      const x = cx + rx * Math.sin(phi);
      const z = cz + rz * Math.cos(phi);
      pos[p++] = x; pos[p++] = y; pos[p++] = z;
      uv[u++] = tu; uv[u++] = v;

      const innerDist = Math.abs(x);
      const innerAO = 0.64 + 0.36 * smoothstep(0.008, 0.042, innerDist);
      const topAO = 0.84 + 0.16 * smoothstep(0.95, 0.65, v);
      const ao = THREE.MathUtils.clamp(innerAO * topAO, 0.52, 1.0);
      col[c++] = ao; col[c++] = ao; col[c++] = ao; col[c++] = 1.0;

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
  return { pos, col, uv, sIdx, sWgt, indices };
}

function makeScrotumPart(pr) {
  const cols = 34, rows = 26;
  const W = cols + 1, H = rows + 1, total = W * H;
  const pos = new Float32Array(total * 3);
  const col = new Float32Array(total * 4);
  const uv = new Float32Array(total * 2);
  const sIdx = new Uint16Array(total * 4);
  const sWgt = new Float32Array(total * 4);
  const indices = [];

  let p = 0, c = 0, u = 0, sk = 0;
  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    const elev = THREE.MathUtils.lerp(-Math.PI * 0.5, Math.PI * 0.5, v);
    const cosE = Math.cos(elev), sinE = Math.sin(elev);

    for (let i = 0; i <= cols; i++) {
      const tu = i / cols;
      const az = THREE.MathUtils.lerp(-Math.PI, Math.PI, tu);
      const dx = Math.sin(az) * cosE;
      const dy = sinE;
      const dz = Math.cos(az) * cosE;

      const lobeFactor = 1 + 0.16 * Math.pow(Math.abs(dx), 1.4) * (1 - 0.5 * Math.abs(dy)) - 0.08 * Math.exp(-Math.pow(dx / 0.18, 2)) * smoothstep(0.3, -0.5, dy);
      const topNeck = 1 - 0.24 * smoothstep(0.35, 1.0, dy);
      const leftDrop = dx > 0 ? -0.0032 * dx * pr.radS : 0;

      const x = dx * (pr.sacRx * 1.72) * lobeFactor * topNeck;
      const y = pr.sacCy + dy * (pr.sacRy * 1.12) + leftDrop;
      const z = pr.sacCz + dz * (pr.sacRz * 1.04) * lobeFactor;

      pos[p++] = x; pos[p++] = y; pos[p++] = z;
      uv[u++] = tu; uv[u++] = v;

      const ao = THREE.MathUtils.clamp(0.70 + 0.26 * smoothstep(-0.7, 0.4, dz) * (0.85 + 0.15 * smoothstep(-0.9, 0.2, dy)), 0.52, 0.96);
      col[c++] = ao; col[c++] = ao; col[c++] = ao; col[c++] = 1.0;

      const free = smoothstep(0.88, 0.20, v);
      const tipShare = smoothstep(0.55, 0.08, v) * 0.62;
      const wTipP = free * tipShare;
      const wBaseP = free - wTipP;
      const pk = packTop4([1 - free, 0, 0, wBaseP, wTipP]);
      for (let k = 0; k < 4; k++) { sIdx[sk + k] = pk.j[k]; sWgt[sk + k] = pk.w[k]; }
      sk += 4;
    }
  }
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = j * W + i, b = a + 1, d = a + W, e = d + 1;
      indices.push(a, b, e, a, e, d);
    }
  }
  return { pos, col, uv, sIdx, sWgt, indices };
}

function makePenisPart(pr) {
  const radSegs = 28, lenSegs = 28;
  const W = radSegs + 1, H = lenSegs + 1, total = W * H;
  const pos = new Float32Array(total * 3);
  const col = new Float32Array(total * 4);
  const uv = new Float32Array(total * 2);
  const sIdx = new Uint16Array(total * 4);
  const sWgt = new Float32Array(total * 4);
  const indices = [];

  const curve = new THREE.QuadraticBezierCurve3(pr.p0, pr.p1, pr.glans);
  const pt = new THREE.Vector3(), tan = new THREE.Vector3();
  const sideV = new THREE.Vector3(), normV = new THREE.Vector3();
  const worldZ = new THREE.Vector3(0, 0, 1);

  let p = 0, c = 0, u = 0, sk = 0;
  for (let j = 0; j <= lenSegs; j++) {
    const t = j / lenSegs;
    curve.getPoint(t, pt);
    curve.getTangent(t, tan).normalize();
    sideV.crossVectors(worldZ, tan);
    if (sideV.lengthSq() < 1e-6) sideV.set(1, 0, 0);
    else sideV.normalize();
    normV.crossVectors(tan, sideV).normalize();

    let r = pr.shR;
    if (t < 0.14) {
      r *= 1.12 - 0.12 * smoothstep(0.0, 0.14, t);
    } else if (t < 0.72) {
      r *= 0.98 + 0.04 * Math.sin(Math.PI * ((t - 0.14) / 0.58));
    } else if (t < 0.80) {
      r *= 0.95 + 0.13 * Math.sin(Math.PI * ((t - 0.72) / 0.08));
    } else {
      const gt = (t - 0.80) / 0.20;
      r *= 1.04 * Math.sqrt(Math.max(0, 1 - gt * gt));
    }

    const free = smoothstep(0.04, 0.36, t);
    const tipShare = smoothstep(0.35, 0.88, t) * 0.65;
    const wTipS = free * tipShare;
    const wBaseS = free - wTipS;
    const pk = packTop4([1 - free, wBaseS, wTipS, 0, 0]);

    for (let i = 0; i <= radSegs; i++) {
      const tu = i / radSegs;
      const phi = tu * Math.PI * 2;
      const ca = Math.cos(phi), sa = Math.sin(phi);
      const x = pt.x + (sideV.x * sa + normV.x * ca) * r;
      const y = pt.y + (sideV.y * sa + normV.y * ca) * r;
      const z = pt.z + (sideV.z * sa + normV.z * ca) * r;

      pos[p++] = x; pos[p++] = y; pos[p++] = z;
      uv[u++] = tu; uv[u++] = t;

      const ao = THREE.MathUtils.clamp(0.76 + 0.22 * smoothstep(-0.5, 0.6, ca), 0.58, 0.98);
      col[c++] = ao; col[c++] = ao; col[c++] = ao; col[c++] = 1.0;

      for (let k = 0; k < 4; k++) { sIdx[sk + k] = pk.j[k]; sWgt[sk + k] = pk.w[k]; }
      sk += 4;
    }
  }
  for (let j = 0; j < lenSegs; j++) {
    for (let i = 0; i < radSegs; i++) {
      const a = j * W + i, b = a + 1, d = a + W, e = d + 1;
      indices.push(a, d, e, a, e, b);
    }
  }
  return { pos, col, uv, sIdx, sWgt, indices };
}

function buildBodyGeometry(bulgeSize) {
  const pr = anatomyParams(bulgeSize);
  return mergeParts([
    makePelvisPart(),
    makeThighPart(1),
    makeThighPart(-1),
    makeScrotumPart(pr),
    makePenisPart(pr),
  ]);
}

// --- CLOSED 3D SHORTS / BRIEFS ---

function shortsTopY(theta, cut) {
  const aT = Math.abs(theta);
  const dip = 0.010 * (1 - smoothstep(0.06 * Math.PI, 0.36 * Math.PI, aT));
  const base = cut === "micro" ? 0.010 : cut === "briefs" ? 0.024 : 0.032;
  return base - dip;
}

function shortsArchY(theta, cut, pr) {
  const aT = Math.abs(theta);
  const crotchLow = Math.min(-0.136, pr.sacCy - pr.sacRy - 0.008);
  if (cut === "micro") {
    return crotchLow + 0.128 * smoothstep(0.07 * Math.PI, 0.34 * Math.PI, aT);
  }
  if (cut === "briefs") {
    return crotchLow + 0.102 * smoothstep(0.08 * Math.PI, 0.38 * Math.PI, aT);
  }
  const legJoin = cut === "boxer" ? -0.118 : -0.116;
  return THREE.MathUtils.lerp(crotchLow, legJoin, smoothstep(0.08 * Math.PI, 0.28 * Math.PI, aT));
}

function makeShortsMainPart(cut, pr) {
  const cols = 68, rows = 54;
  const W = cols + 1, H = rows + 1, total = W * H;
  const xs = new Float32Array(total);
  const ys = new Float32Array(total);
  const zsBase = new Float32Array(total);
  const thetas = new Float32Array(total);

  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    for (let i = 0; i <= cols; i++) {
      const idx = j * W + i;
      const tu = i / cols;
      const theta = THREE.MathUtils.lerp(-0.62 * Math.PI, 0.62 * Math.PI, tu);
      thetas[idx] = theta;

      const yTop = shortsTopY(theta, cut);
      const yArch = shortsArchY(theta, cut, pr);

      if (v >= 0.18) {
        const vn = (v - 0.18) / 0.82;
        const y = THREE.MathUtils.lerp(yArch, yTop, vn);
        const pt = pelvisXZ(theta, y);
        let z = pt.z + 0.0030;
        if (Math.abs(theta) < 0.36 * Math.PI && y < 0.005) {
          const { zMax } = anatomyFrontZ(pt.x, y, pr);
          if (zMax > 0) {
            z = Math.max(z, zMax + 0.0040);
          }
        }
        xs[idx] = pt.x;
        ys[idx] = y;
        zsBase[idx] = z;
      } else {
        const gT = v / 0.18;
        const pt = pelvisXZ(theta, yArch);
        const { zMax } = Math.abs(theta) < 0.36 * Math.PI ? anatomyFrontZ(pt.x, yArch, pr) : { zMax: -1 };
        const frontZ = Math.max(pt.z + 0.0030, zMax > 0 ? zMax + 0.0040 : -1);
        const centerGusset = 1 - smoothstep(0.10 * Math.PI, 0.30 * Math.PI, Math.abs(theta));
        const x = pt.x * (1 - centerGusset * (1 - gT) * 0.45);
        const y = yArch - 0.008 * Math.sin(Math.PI * gT) * centerGusset;
        const backZ = THREE.MathUtils.lerp(pt.z + 0.0022, -0.052, centerGusset);
        const z = THREE.MathUtils.lerp(backZ, frontZ, gT);
        xs[idx] = x;
        ys[idx] = y;
        zsBase[idx] = z;
      }
    }
  }

  let zCur = new Float32Array(zsBase);
  let zTmp = new Float32Array(total);
  for (let iter = 0; iter < 2; iter++) {
    for (let j = 0; j < H; j++) {
      const jm = Math.max(0, j - 1), jp = Math.min(H - 1, j + 1);
      for (let i = 0; i < W; i++) {
        const im = Math.max(0, i - 1), ip = Math.min(W - 1, i + 1);
        const idx = j * W + i;
        const blur = (
          4 * zCur[idx]
          + 2 * (zCur[jm * W + i] + zCur[jp * W + i] + zCur[j * W + im] + zCur[j * W + ip])
          + zCur[jm * W + im] + zCur[jm * W + ip] + zCur[jp * W + im] + zCur[jp * W + ip]
        ) / 16;
        zTmp[idx] = Math.max(zsBase[idx], blur);
      }
    }
    const swap = zCur; zCur = zTmp; zTmp = swap;
  }

  const pos = new Float32Array(total * 3);
  const col = new Float32Array(total * 4);
  const uv = new Float32Array(total * 2);
  const sIdx = new Uint16Array(total * 4);
  const sWgt = new Float32Array(total * 4);
  const indices = [];

  const seamX = 0.044 * pr.radS;
  let p = 0, c = 0, u = 0, sk = 0;
  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    for (let i = 0; i <= cols; i++) {
      const idx = j * W + i;
      const tu = i / cols;
      const x = xs[idx], y = ys[idx], z = zCur[idx], theta = thetas[idx];

      pos[p++] = x; pos[p++] = y; pos[p++] = z;
      uv[u++] = tu * 1.2;
      uv[u++] = v * 0.85;

      const ax = Math.abs(x);
      const edgeDist = Math.min(Math.max(0, (v - 0.16) / 0.84), 1 - v);
      const trimR = smoothstep(0.0, 0.07, edgeDist);
      const seamCurve = seamX * (0.94 + 0.15 * smoothstep(-0.13, -0.02, y));
      const seamAO = 1 - 0.09 * Math.exp(-Math.pow((ax - seamCurve) / 0.0045, 2))
        * smoothstep(-0.14, -0.10, y) * (1 - smoothstep(-0.01, 0.018, y)) * smoothstep(0.07, 0.10, z);
      const underAO = 0.72 + 0.28 * smoothstep(0.02, 0.28, v);
      const ao = THREE.MathUtils.clamp(seamAO * underAO, 0.65, 1.0);
      col[c++] = trimR; col[c++] = ao; col[c++] = ao; col[c++] = 1.0;

      const pk = packTop4(pouchWeights(x, y, z, v, theta, pr));
      for (let k = 0; k < 4; k++) { sIdx[sk + k] = pk.j[k]; sWgt[sk + k] = pk.w[k]; }
      sk += 4;
    }
  }
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = j * W + i, b = a + 1, d = a + W, e = d + 1;
      indices.push(a, b, e, a, e, d);
    }
  }
  return { pos, col, uv, sIdx, sWgt, indices };
}

function makeLegSleevePart(side, cut) {
  const cols = 32, rows = 18;
  const W = cols + 1, H = rows + 1, total = W * H;
  const pos = new Float32Array(total * 3);
  const col = new Float32Array(total * 4);
  const uv = new Float32Array(total * 2);
  const sIdx = new Uint16Array(total * 4);
  const sWgt = new Float32Array(total * 4);
  const indices = [];

  const yBot = cut === "boxer" ? -0.188 : -0.156;
  const yTop = -0.102;

  let p = 0, c = 0, u = 0, sk = 0;
  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    const y = THREE.MathUtils.lerp(yBot, yTop, v);
    const vLeg = THREE.MathUtils.clamp((y - (-0.235)) / ((-0.045) - (-0.235)), 0, 1);
    const cx = side * (0.084 + 0.005 * (1 - vLeg));
    const cz = -0.002 + 0.006 * vLeg;
    const cuffTuck = -0.0012 * Math.exp(-v * 14);
    const rx = (0.070 + 0.007 * vLeg) + 0.0034 + cuffTuck;
    const rz = (0.080 + 0.008 * vLeg) + 0.0034 + cuffTuck;

    for (let i = 0; i <= cols; i++) {
      const tu = i / cols;
      const phi = THREE.MathUtils.lerp(-0.76 * Math.PI, 0.76 * Math.PI, tu);
      const x = cx + rx * Math.sin(phi);
      const z = cz + rz * Math.cos(phi);
      pos[p++] = x; pos[p++] = y; pos[p++] = z;
      uv[u++] = 0.5 + side * 0.25 + (tu - 0.5) * 0.45;
      uv[u++] = v * 0.34;

      const trimR = smoothstep(0.0, 0.14, v);
      const innerAO = 0.76 + 0.24 * smoothstep(0.008, 0.042, Math.abs(x));
      col[c++] = trimR; col[c++] = innerAO; col[c++] = innerAO; col[c++] = 1.0;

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
  return { pos, col, uv, sIdx, sWgt, indices };
}

function buildShortsGeometry(cut, bulgeSize) {
  const pr = anatomyParams(bulgeSize);
  const parts = [makeShortsMainPart(cut, pr)];
  if (cut === "boxer" || cut === "swim") {
    parts.push(makeLegSleevePart(1, cut), makeLegSleevePart(-1, cut));
  }
  return mergeParts(parts);
}

function buildWaistbandGeometry(cut) {
  const cols = 64, rows = 8;
  const W = cols + 1, H = rows + 1, total = W * H;
  const bandH = 0.024;
  const pos = new Float32Array(total * 3);
  const uv = new Float32Array(total * 2);
  const sIdx = new Uint16Array(total * 4);
  const sWgt = new Float32Array(total * 4);
  const indices = [];

  let p = 0, u = 0, sk = 0;
  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    for (let i = 0; i <= cols; i++) {
      const tu = i / cols;
      const theta = THREE.MathUtils.lerp(-0.62 * Math.PI, 0.62 * Math.PI, tu);
      const y = shortsTopY(theta, cut) - 0.004 + v * bandH;
      const pt = pelvisXZ(theta, y);
      const thick = 0.0044 + 0.0018 * Math.sin(Math.PI * v);
      const rLen = Math.hypot(pt.x, pt.z) + 1e-6;
      const x = pt.x + (pt.x / rLen) * thick;
      const z = pt.z + (pt.z / rLen) * thick;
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
  shaft.position.set(0.0, -0.044, 0.094);

  const tipShaft = new THREE.Bone();
  tipShaft.name = "tip_shaft";
  tipShaft.position.set(0.006, -0.042, 0.022);
  shaft.add(tipShaft);

  const sac = new THREE.Bone();
  sac.name = "bulge_sac";
  sac.position.set(0.0, -0.096, 0.088);

  const tipSac = new THREE.Bone();
  tipSac.name = "tip_sac";
  tipSac.position.set(0.0, -0.026, 0.018);
  sac.add(tipSac);

  root.add(shaft);
  root.add(sac);
  group.add(root);

  const bones = [root, shaft, tipShaft, sac, tipSac];
  const skeleton = new THREE.Skeleton(bones);

  const skinMat = new THREE.MeshStandardMaterial({ name: "skin" });
  const fabricMat = new THREE.MeshStandardMaterial({ name: "fabric" });
  const bandMat = new THREE.MeshStandardMaterial({ name: "fabric" });

  const bodyMesh = new THREE.SkinnedMesh(buildBodyGeometry(bulgeSize), skinMat);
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

  if (sizeChanged && st.bodyMesh) {
    const oldBody = st.bodyMesh.geometry;
    st.bodyMesh.geometry = buildBodyGeometry(nextSize);
    oldBody.dispose();
  }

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
