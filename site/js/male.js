// Booboink Universal Edition · micv389 · v2.7.5 — Fork von SlimeCodex/Booboink (MIT)
// Naturally draped 3D male shorts/briefs (boxer, athletic briefs, swim trunks, micro) over a continuous athletic torso/thighs:
// - Seamless welded 3D body & single welded 3D garment (zero overlapping leg-sleeve seams, zero skin clipping at any pose)
// - Soft, organic, non-vacuum-sealed cloth pouch drape scaling naturally from 40% to 185%
// - Wide Gaussian perimeter-locked skinning weights so soft movement shifts naturally *through* the fabric without tearing.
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

function torsoHalfWidth(y) {
  return 0.156 + 0.011 * Math.exp(-Math.pow((y + 0.055) / 0.085, 2)) - 0.012 * smoothstep(0.02, 0.16, y);
}

// Single seamless athletic male lower-torso, hips & bifurcating thighs surface
function maleBodySurface(theta, y) {
  const a = torsoHalfWidth(y);
  const b = 0.092 + 0.005 * Math.exp(-Math.pow((y + 0.035) / 0.095, 2));
  const s = Math.sin(theta), c = Math.cos(theta);
  const p = 2.35;
  const denom = Math.pow(Math.pow(Math.abs(s), p) + Math.pow(Math.abs(c), p) + 1e-12, 1 / p);
  const x = (a * s) / denom;
  const zTorso = (b * c) / denom;

  const front = smoothstep(0.15, 0.70, c);
  const ax = Math.abs(x);

  // Athletic lower abdomen & iliac V-line
  const vX = 0.056 + 0.42 * Math.max(0, y + 0.022);
  const vLine = -0.0032 * Math.exp(-Math.pow((ax - vX) / 0.017, 2))
    * smoothstep(-0.03, 0.03, y) * (1 - smoothstep(0.08, 0.15, y)) * front;
  const abMid = -0.0020 * Math.exp(-Math.pow(x / 0.015, 2)) * smoothstep(0.0, 0.09, y) * front;

  // Smooth bifurcation into two rounded thighs below y = -0.100
  const tLeg = smoothstep(-0.100, -0.175, y);
  const thU = THREE.MathUtils.clamp((ax - 0.082) / 0.077, -0.995, 0.995);
  const zThigh = 0.090 * Math.pow(Math.max(0, 1 - thU * thU), 0.56) * (c >= 0 ? 1 : -1);

  // Inner-thigh gap deepens smoothly below the crotch arch (y < -0.118)
  const gapT = smoothstep(-0.118, -0.170, y);
  const valley = 0.068 * Math.exp(-Math.pow(x / 0.024, 2)) * gapT * smoothstep(-0.1, 0.4, c);

  // Subtle inguinal crease
  const groinY = -0.122 + 0.56 * Math.max(0, ax - 0.032);
  const groin = -0.0025 * Math.exp(-Math.pow((y - groinY) / 0.016, 2))
    * smoothstep(0.032, 0.065, ax) * (1 - smoothstep(0.118, 0.156, ax)) * front;

  const z = zTorso * (1 - tLeg * 0.48) + zThigh * (tLeg * 0.48) - valley + vLine + abMid + groin;
  return { x, z, gapT };
}

function shortsTopY(theta, cut) {
  const aT = Math.abs(theta);
  const dip = 0.008 * (1 - smoothstep(0.06 * Math.PI, 0.36 * Math.PI, aT));
  const base = cut === "micro" ? 0.010 : cut === "briefs" ? 0.024 : 0.032;
  return base - dip;
}

function shortsBotY(theta, cut, bulgeSize) {
  const aT = Math.abs(theta);
  const s = THREE.MathUtils.clamp(Number(bulgeSize) || 1.0, 0.40, 1.85);
  const crotchY = -0.130 - Math.max(0, s - 1.0) * 0.010;
  if (cut === "boxer") {
    const legDrop = smoothstep(0.04 * Math.PI, 0.16 * Math.PI, aT);
    return crotchY - 0.052 * legDrop;
  }
  if (cut === "swim") {
    const legDrop = smoothstep(0.04 * Math.PI, 0.16 * Math.PI, aT);
    const outerRise = 0.014 * smoothstep(0.28 * Math.PI, 0.54 * Math.PI, aT);
    return crotchY - 0.026 * legDrop + outerRise;
  }
  if (cut === "micro") {
    return crotchY + 0.118 * smoothstep(0.07 * Math.PI, 0.34 * Math.PI, aT);
  }
  // briefs (athletic V-leg cut)
  return crotchY + 0.094 * smoothstep(0.08 * Math.PI, 0.38 * Math.PI, aT);
}

// Smooth, natural, rounded jersey drape over the groin (never vacuum-sealed, never sharp-edged!)
function drapedPouchDz(x, y, vNorm, bulgeSize, cut) {
  const s = THREE.MathUtils.clamp(Number(bulgeSize) || 1.0, 0.40, 1.85);
  const amp = 0.0085 + 0.0195 * Math.pow((s - 0.30) / 0.70, 1.05);
  const rad = 0.80 + 0.22 * s;

  const cy = -0.068 - (s - 1.0) * 0.008;
  const rx = 0.058 * rad;
  const ryUp = 0.056 * (0.86 + 0.16 * s);
  const ryDn = 0.056 * (0.86 + 0.18 * s);
  const dy = y - cy;
  const ry = dy >= 0 ? ryUp : ryDn;

  const r2 = (x / rx) * (x / rx) + (dy / ry) * (dy / ry);
  const mainDome = Math.exp(-r2 * 1.12);

  // Soft lower-front fullness (subtle +4mm organic drape offset for natural fabric fall)
  const cxW = 0.004 * rad;
  const cyW = cy - 0.016 * (0.85 + 0.18 * s);
  const r2W = Math.pow((x - cxW) / (0.042 * rad), 2) + Math.pow((y - cyW) / (0.044 * rad), 2);
  const weightDome = Math.exp(-r2W * 1.25);

  const cutMul = (cut === "briefs" || cut === "micro") ? 1.06 : 1.00;
  const botCurve = smoothstep(0.0, 0.26, vNorm);
  const topCurve = smoothstep(0.018, -0.020, y);
  return amp * (0.68 * mainDome + 0.36 * weightDome) * cutMul * topCurve * (0.18 + 0.82 * botCurve);
}

function packTop4(w5) {
  const pairs = w5.map((w, idx) => [idx, w]).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const sum = pairs.reduce((s, p) => s + p[1], 0) || 1;
  return {
    j: [pairs[0][0], pairs[1][0], pairs[2][0], pairs[3][0]],
    w: [pairs[0][1] / sum, pairs[1][1] / sum, pairs[2][1] / sum, pairs[3][1] / sum],
  };
}

function buildBodyGeometry() {
  const cols = 68, rows = 72;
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
    const y = THREE.MathUtils.lerp(-0.225, 0.175, v);
    for (let i = 0; i <= cols; i++) {
      const tu = i / cols;
      const theta = THREE.MathUtils.lerp(-0.58 * Math.PI, 0.58 * Math.PI, tu);
      const { x, z, gapT } = maleBodySurface(theta, y);

      pos[p++] = x; pos[p++] = y; pos[p++] = z;
      uv[u++] = tu; uv[u++] = v;

      const thighAO = 1 - 0.42 * Math.exp(-Math.pow(x / 0.028, 2)) * gapT;
      const flankAO = 1 - 0.16 * smoothstep(0.36 * Math.PI, 0.58 * Math.PI, Math.abs(theta));
      const ao = THREE.MathUtils.clamp(thighAO * flankAO, 0.42, 1.0);
      col[c++] = ao; col[c++] = ao; col[c++] = ao; col[c++] = 1.0;

      // Body torso/thighs stay 100% anchored to root -> skin can NEVER poke through moving fabric!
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
  geo.setAttribute("color", new THREE.BufferAttribute(col, 4));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(sIdx, 4));
  geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sWgt, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildShortsGeometry(cut, bulgeSize) {
  const cols = 76, rows = 60;
  const W = cols + 1, H = rows + 1, total = W * H;
  const s = THREE.MathUtils.clamp(Number(bulgeSize) || 1.0, 0.40, 1.85);
  const rad = 0.80 + 0.22 * s;

  const xs = new Float32Array(total);
  const ys = new Float32Array(total);
  const zs = new Float32Array(total);
  const zsMin = new Float32Array(total);
  const thetas = new Float32Array(total);
  const frontMs = new Float32Array(total);

  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    for (let i = 0; i <= cols; i++) {
      const idx = j * W + i;
      const tu = i / cols;
      const theta = THREE.MathUtils.lerp(-0.58 * Math.PI, 0.58 * Math.PI, tu);
      const yTop = shortsTopY(theta, cut);
      const yBot = shortsBotY(theta, cut, s);
      const y = yBot + (yTop - yBot) * v;

      const { x: bx, z: bz } = maleBodySurface(theta, y);
      const st = Math.sin(theta), ct = Math.cos(theta);
      const frontM = smoothstep(0.05, 0.45, ct);
      const dzPouch = drapedPouchDz(bx, y, v, s, cut);

      // Uniform radial outward thickness (+3.6mm) all around front AND flanks -> zero flank z-fighting!
      const hemTuck = -0.0010 * (Math.exp(-v * 20) + Math.exp(-(1 - v) * 20));
      const thick = 0.0036 + hemTuck;
      const xCloth = bx + st * thick;
      const zMin = bz + ct * 0.0028;
      // Smoothly round the underside crotch edge backward
      const crotchUnder = -0.009 * Math.exp(-Math.pow(theta / (0.14 * Math.PI), 2)) * Math.exp(-v * 10) * frontM;
      const zCloth = Math.max(zMin, bz + ct * thick + dzPouch * frontM + crotchUnder);

      xs[idx] = xCloth;
      ys[idx] = y;
      zs[idx] = zCloth;
      zsMin[idx] = zMin;
      thetas[idx] = theta;
      frontMs[idx] = frontM;
    }
  }

  // 4-pass jersey cloth relaxation for ultra-smooth natural fabric drape
  let zCur = zs;
  let zTmp = new Float32Array(total);
  for (let iter = 0; iter < 4; iter++) {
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
        zTmp[idx] = Math.max(zsMin[idx], zCur[idx] * 0.50 + blur * 0.50);
      }
    }
    const sw = zCur; zCur = zTmp; zTmp = sw;
  }

  const pos = new Float32Array(total * 3);
  const col = new Float32Array(total * 4);
  const uv = new Float32Array(total * 2);
  const sIdx = new Uint16Array(total * 4);
  const sWgt = new Float32Array(total * 4);
  const indices = [];

  const seamX = 0.052 * rad;
  let p = 0, c = 0, u = 0, sk = 0;
  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    for (let i = 0; i <= cols; i++) {
      const idx = j * W + i;
      const tu = i / cols;
      const x = xs[idx], y = ys[idx], z = zCur[idx], theta = thetas[idx], frontM = frontMs[idx];

      pos[p++] = x; pos[p++] = y; pos[p++] = z;
      uv[u++] = tu * 1.25;
      uv[u++] = v * 0.85;

      const ax = Math.abs(x);
      const edgeDist = Math.min(v, 1 - v);
      const trimR = smoothstep(0.0, 0.075, edgeDist);
      const seamAO = 1 - 0.055 * Math.exp(-Math.pow((ax - seamX) / 0.005, 2))
        * smoothstep(-0.13, -0.09, y) * (1 - smoothstep(-0.01, 0.015, y)) * frontM;
      const underAO = 1 - 0.16 * Math.exp(-Math.pow(theta / (0.18 * Math.PI), 2)) * Math.exp(-v * 7.5) * frontM;
      const flankAO = 1 - 0.14 * smoothstep(0.38 * Math.PI, 0.58 * Math.PI, Math.abs(theta));
      const ao = THREE.MathUtils.clamp(seamAO * underAO * flankAO, 0.65, 1.0);
      col[c++] = trimR; col[c++] = ao; col[c++] = ao; col[c++] = 1.0;

      // Wide, ultra-smooth Gaussian bone weights (strictly 0 on waistband, bottom hem & outer legs/hips!)
      const perim = smoothstep(0.14, 0.36, v) * smoothstep(0.92, 0.68, v) * smoothstep(0.36 * Math.PI, 0.14 * Math.PI, Math.abs(theta));
      const rW = Math.hypot(x / (0.068 * rad), (y + 0.074) / (0.068 * (0.85 + 0.18 * s)));
      const wEnv = THREE.MathUtils.clamp(Math.exp(-(rW * rW) * 1.15) * perim * frontM, 0, 0.90);

      if (wEnv <= 1e-4) {
        sIdx[sk] = 0; sWgt[sk] = 1;
      } else {
        // Upper-mid pouch driven smoothly by bulge_shaft, lower fullness gently lagging on bulge_sac
        const splitY = -0.078 - (s - 1.0) * 0.006;
        const lowShare = smoothstep(splitY + 0.026, splitY - 0.026, y);
        const wUpper = wEnv * (1 - lowShare * 0.62);
        const wLower = wEnv * (lowShare * 0.62);
        const tipU = wUpper * smoothstep(-0.045, -0.095, y) * 0.38;
        const tipL = wLower * smoothstep(-0.075, -0.125, y) * 0.42;
        const baseU = wUpper - tipU;
        const baseL = wLower - tipL;
        const wRoot = Math.max(0, 1 - (baseU + tipU + baseL + tipL));
        const pk = packTop4([wRoot, baseU, tipU, baseL, tipL]);
        for (let k = 0; k < 4; k++) { sIdx[sk + k] = pk.j[k]; sWgt[sk + k] = pk.w[k]; }
      }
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
  geo.setAttribute("color", new THREE.BufferAttribute(col, 4));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(sIdx, 4));
  geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sWgt, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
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
      const theta = THREE.MathUtils.lerp(-0.58 * Math.PI, 0.58 * Math.PI, tu);
      const y = shortsTopY(theta, cut) - 0.004 + v * bandH;
      const { x: bx, z: bz } = maleBodySurface(theta, y);
      const thick = 0.0048 + 0.0018 * Math.sin(Math.PI * v);
      const x = bx + Math.sin(theta) * thick;
      const z = bz + Math.cos(theta) * thick;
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
  shaft.position.set(0.0, -0.056, 0.098);

  const tipShaft = new THREE.Bone();
  tipShaft.name = "tip_shaft";
  tipShaft.position.set(0.004, -0.024, 0.016);
  shaft.add(tipShaft);

  const sac = new THREE.Bone();
  sac.name = "bulge_sac";
  sac.position.set(0.0, -0.090, 0.096);

  const tipSac = new THREE.Bone();
  tipSac.name = "tip_sac";
  tipSac.position.set(0.0, -0.018, 0.014);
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
