// Booboink Universal Edition · micv389 · v2.6.0 — Fork von SlimeCodex/Booboink (MIT)
// Anatomically sculpted 3D male front pelvis, thighs, two-part hanging anatomy (downward-draping penis shaft/glans
// over soft double-lobed scrotal pouch underneath), elastic fabric drape envelope, and 2-bone hanging pendulum rig.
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

function smin(a, b, k) {
  const h = THREE.MathUtils.clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
  return b + (a - b) * h - k * h * (1 - h);
}

function smax(a, b, k) {
  return -smin(-a, -b, k);
}

function capsuleDist(x, y, ax, ay, bx, by) {
  const pax = x - ax, pay = y - ay;
  const bax = bx - ax, bay = by - ay;
  const l2 = bax * bax + bay * bay + 1e-9;
  const h = THREE.MathUtils.clamp((pax * bax + pay * bay) / l2, 0, 1);
  const dx = pax - bax * h;
  const dy = pay - bay * h;
  return { d: Math.hypot(dx, dy), h };
}

function maleBodyZ(x, y) {
  const ax = Math.abs(x);
  const a = 0.162 + 0.012 * Math.exp(-Math.pow((y + 0.055) / 0.095, 2)) - 0.012 * smoothstep(0.02, 0.17, y);
  const b = 0.094 + 0.004 * Math.exp(-Math.pow((y + 0.02) / 0.12, 2));
  const u = Math.min(ax / a, 0.996);
  const torsoZ = b * Math.pow(Math.max(0, 1 - Math.pow(u, 2.3)), 1 / 2.3);

  const abMid = -0.0020 * Math.exp(-Math.pow(x / 0.015, 2)) * smoothstep(0.0, 0.09, y);
  const vX = 0.054 + 0.44 * Math.max(0, y + 0.025);
  const vLine = -0.0032 * Math.exp(-Math.pow((ax - vX) / 0.018, 2))
    * smoothstep(-0.035, 0.025, y) * (1 - smoothstep(0.085, 0.155, y));
  const pubis = 0.0040 * Math.exp(-(Math.pow(x / 0.058, 2) + Math.pow((y + 0.030) / 0.040, 2)));

  const thighT = smoothstep(-0.075, -0.175, y);
  const thCx = 0.082 + 0.008 * smoothstep(-0.08, -0.22, y);
  const thU = THREE.MathUtils.clamp((ax - thCx) / 0.084, -0.992, 0.992);
  const thighCyl = 0.095 * Math.pow(Math.max(0, 1 - thU * thU), 0.55);
  const thighValley = 0.034 * Math.exp(-Math.pow(x / 0.034, 2)) * thighT;

  const groinY = -0.122 + 0.58 * Math.max(0, ax - 0.026);
  const groinFold = -0.0030 * Math.exp(-Math.pow((y - groinY) / 0.016, 2))
    * smoothstep(0.030, 0.062, ax) * (1 - smoothstep(0.118, 0.158, ax));

  const bodyZ = torsoZ * (1 - thighT * 0.42) + thighCyl * (thighT * 0.42) - thighValley + abMid + vLine + pubis + groinFold;
  return { bodyZ, thighValley };
}

function maleAnatomyElevation(x, y, bulgeSize) {
  const s = THREE.MathUtils.clamp(bulgeSize, 0.40, 1.85);
  const ampS = Math.pow(s, 1.05);
  const radS = 0.72 + 0.30 * s;

  // (A) Hanging scrotum / testicles underneath (fuller, softly double-lobed, sitting low between thighs)
  const sacRx = 0.022 * radS;
  const sacRy = 0.027 * radS;
  const sacCy = -0.108 - (s - 1.0) * 0.015;
  const sacAmp = 0.024 * ampS;

  const dL = Math.pow((x - 0.014 * radS) / sacRx, 2) + Math.pow((y - (sacCy - 0.003)) / sacRy, 2);
  const dR = Math.pow((x + 0.014 * radS) / sacRx, 2) + Math.pow((y - (sacCy + 0.001)) / sacRy, 2);
  const lobeL = sacAmp * Math.exp(-Math.pow(Math.max(0, dL), 1.05) * 1.05);
  const lobeR = sacAmp * Math.exp(-Math.pow(Math.max(0, dR), 1.05) * 1.05);
  const sacCradle = sacAmp * 0.94 * Math.exp(-(Math.pow(x / (sacRx * 1.85), 2) + Math.pow((y - (sacCy - 0.002)) / (sacRy * 1.25), 2)));
  const dzSac = smax(smax(lobeL, lobeR, 0.009), sacCradle, 0.009);

  // (B) Penis (shaft + rounded glans) draping smoothly DOWNWARD & slightly angled (~9 deg) over upper-front scrotum
  const shaftLen = 0.056 * (0.62 + 0.42 * s);
  const shaftR = 0.019 * radS;
  const lean = 0.16;
  const axP = 0.0, ayP = -0.050;
  const bxP = axP + Math.sin(lean) * shaftLen;
  const byP = ayP - Math.cos(lean) * shaftLen;

  const { d: dSeg, h: hSeg } = capsuleDist(x, y, axP, ayP, bxP, byP);
  const rEff = shaftR * (0.92 + 0.14 * smoothstep(0.0, 0.35, hSeg) + 0.09 * Math.exp(-Math.pow((hSeg - 0.88) / 0.18, 2)));
  const uCap = dSeg / rEff;
  const shaftProf = Math.exp(-Math.pow(uCap, 2.3) * 0.85);
  const rootTaper = smoothstep(-0.024, -0.062, y);
  const shaftAmp = 0.021 * ampS;
  const dzShaft = shaftAmp * shaftProf * (0.22 + 0.78 * rootTaper);

  const dzAnat = smax(dzSac, dzShaft, 0.012) + 0.28 * Math.min(dzSac, dzShaft);
  return { dzAnat, dzShaft, dzSac, sacCy, bxP, byP };
}

function shortsBottomY(x, cut) {
  const ax = Math.abs(x);
  if (cut === "boxer") {
    return -0.186 + 0.008 * Math.exp(-Math.pow(ax / 0.048, 2));
  }
  if (cut === "swim") {
    return -0.156 + 0.012 * Math.exp(-Math.pow(ax / 0.052, 2)) + 0.016 * smoothstep(0.08, 0.16, ax);
  }
  if (cut === "micro") {
    return -0.142 + 0.132 * smoothstep(0.024, 0.132, ax);
  }
  return -0.148 + 0.104 * smoothstep(0.028, 0.144, ax);
}

function shortsTopY(x, cut) {
  const ax = Math.abs(x);
  const dip = 0.010 * (1 - smoothstep(0.02, 0.15, ax));
  const base = cut === "micro" ? 0.010 : cut === "briefs" ? 0.024 : 0.032;
  return base - dip;
}

function hangingWeights(x, y, dzShaft, dzSac, bulgeSize) {
  const s = THREE.MathUtils.clamp(bulgeSize, 0.40, 1.85);
  const radS = 0.72 + 0.30 * s;

  const rEnv = Math.hypot(x / (0.068 * radS), (y + 0.088) / (0.082 * (0.85 + 0.18 * s)));
  const pouchEnv = (1 - smoothstep(0.45, 1.28, rEnv)) * smoothstep(0.008, -0.044, y);
  if (pouchEnv <= 1e-4) return [1, 0, 0, 0, 0];

  const splitY = -0.086 - (s - 1.0) * 0.008;
  const sacRatio = smoothstep(splitY + 0.024, splitY - 0.028, y);
  const wShaftAll = pouchEnv * (1 - sacRatio * 0.72);
  const wSacAll = pouchEnv * (sacRatio * 0.72 + (1 - sacRatio) * 0.15) * (0.55 + 0.45 * smoothstep(-0.055, -0.095, y));

  const sumAct = wShaftAll + wSacAll;
  const norm = sumAct > pouchEnv ? (pouchEnv / sumAct) : 1.0;
  const ws = wShaftAll * norm;
  const wp = wSacAll * norm;

  const shaftTipShare = smoothstep(-0.052, -0.105, y) * 0.65 * smoothstep(0.003, 0.016, dzShaft + dzSac);
  const sacTipShare = smoothstep(-0.092, -0.138, y) * 0.70;

  const wTipS = ws * shaftTipShare;
  const wBaseS = ws - wTipS;
  const wTipP = wp * sacTipShare;
  const wBaseP = wp - wTipP;
  const wRoot = Math.max(0, 1 - (wBaseS + wTipS + wBaseP + wTipP));
  return [wRoot, wBaseS, wTipS, wBaseP, wTipP];
}

function packTop4Weights(w5) {
  const pairs = w5.map((w, idx) => [idx, w]).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const sum = pairs.reduce((s, p) => s + p[1], 0) || 1;
  return {
    j: [pairs[0][0], pairs[1][0], pairs[2][0], pairs[3][0]],
    w: [pairs[0][1] / sum, pairs[1][1] / sum, pairs[2][1] / sum, pairs[3][1] / sum],
  };
}

function buildBodyGeometry() {
  const cols = 68, rows = 72;
  const xSpan = 0.180, yMin = -0.225, yMax = 0.175;
  const pos = new Float32Array((cols + 1) * (rows + 1) * 3);
  const col = new Float32Array((cols + 1) * (rows + 1) * 4);
  const uv = new Float32Array((cols + 1) * (rows + 1) * 2);
  const sIdx = new Uint16Array((cols + 1) * (rows + 1) * 4);
  const sWgt = new Float32Array((cols + 1) * (rows + 1) * 4);
  const indices = [];

  let p = 0, c = 0, u = 0, sk = 0;
  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    const y = THREE.MathUtils.lerp(yMin, yMax, v);
    for (let i = 0; i <= cols; i++) {
      const tu = i / cols;
      const x = THREE.MathUtils.lerp(-xSpan, xSpan, tu);
      const { bodyZ } = maleBodyZ(x, y);
      pos[p++] = x;
      pos[p++] = y;
      pos[p++] = bodyZ;
      uv[u++] = tu;
      uv[u++] = v;

      const ax = Math.abs(x);
      const thighAO = 1 - 0.30 * Math.exp(-Math.pow(x / 0.032, 2)) * smoothstep(-0.08, -0.17, y);
      const groinY = -0.122 + 0.58 * Math.max(0, ax - 0.026);
      const groinAO = 1 - 0.10 * Math.exp(-Math.pow((y - groinY) / 0.018, 2)) * smoothstep(0.03, 0.07, ax);
      const flankAO = 1 - 0.16 * smoothstep(0.125, 0.180, ax);
      const ao = THREE.MathUtils.clamp(thighAO * groinAO * flankAO, 0.46, 1.0);
      col[c++] = ao;
      col[c++] = ao;
      col[c++] = ao;
      col[c++] = 1.0;

      sIdx[sk] = 0; sIdx[sk + 1] = 0; sIdx[sk + 2] = 0; sIdx[sk + 3] = 0;
      sWgt[sk] = 1; sWgt[sk + 1] = 0; sWgt[sk + 2] = 0; sWgt[sk + 3] = 0;
      sk += 4;
    }
  }

  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = j * (cols + 1) + i;
      const b = a + 1;
      const d = a + (cols + 1);
      const e = d + 1;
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
  const cols = 68, rows = 52;
  const xSpan = 0.178;
  const W = cols + 1, H = rows + 1;
  const total = W * H;

  const xs = new Float32Array(total);
  const ys = new Float32Array(total);
  const zAnat = new Float32Array(total);
  const dzShaftArr = new Float32Array(total);
  const dzSacArr = new Float32Array(total);

  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    for (let i = 0; i <= cols; i++) {
      const idx = j * W + i;
      const tu = i / cols;
      const x = THREE.MathUtils.lerp(-xSpan, xSpan, tu);
      const yBot = shortsBottomY(x, cut);
      const yTop = shortsTopY(x, cut);
      const y = THREE.MathUtils.lerp(yBot, yTop, v);
      xs[idx] = x;
      ys[idx] = y;

      const { bodyZ, thighValley } = maleBodyZ(x, y);
      const pelvisBack = bodyZ + thighValley * (0.62 * Math.exp(-Math.pow((y + 0.118) / 0.050, 2)) * Math.exp(-Math.pow(x / 0.048, 2)));
      const anat = maleAnatomyElevation(x, y, bulgeSize);
      dzShaftArr[idx] = anat.dzShaft;
      dzSacArr[idx] = anat.dzSac;
      zAnat[idx] = pelvisBack + anat.dzAnat;
    }
  }

  let zCur = new Float32Array(zAnat);
  let zTmp = new Float32Array(total);
  for (let iter = 0; iter < 5; iter++) {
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
        zTmp[idx] = Math.max(zAnat[idx] * 0.94 + blur * 0.06, blur);
      }
    }
    const swap = zCur; zCur = zTmp; zTmp = swap;
  }

  for (let j = 0; j < H; j++) {
    const jm = Math.max(0, j - 1), jp = Math.min(H - 1, j + 1);
    for (let i = 0; i < W; i++) {
      const im = Math.max(0, i - 1), ip = Math.min(W - 1, i + 1);
      const idx = j * W + i;
      zTmp[idx] = (
        4 * zCur[idx]
        + 2 * (zCur[jm * W + i] + zCur[jp * W + i] + zCur[j * W + im] + zCur[j * W + ip])
        + zCur[jm * W + im] + zCur[jm * W + ip] + zCur[jp * W + im] + zCur[jp * W + ip]
      ) / 16;
    }
  }
  const zCloth = zTmp;

  const pos = new Float32Array(total * 3);
  const col = new Float32Array(total * 4);
  const uv = new Float32Array(total * 2);
  const sIdx = new Uint16Array(total * 4);
  const sWgt = new Float32Array(total * 4);
  const indices = [];

  const radS = 0.72 + 0.30 * THREE.MathUtils.clamp(bulgeSize, 0.40, 1.85);
  const seamX = 0.044 * radS;

  let p = 0, c = 0, u = 0, sk = 0;
  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    for (let i = 0; i <= cols; i++) {
      const idx = j * W + i;
      const tu = i / cols;
      const x = xs[idx], y = ys[idx];
      const hemTuck = -0.0010 * (Math.exp(-v * 14) + Math.exp(-(1 - v) * 14));
      const z = zCloth[idx] + 0.0025 + hemTuck;

      pos[p++] = x;
      pos[p++] = y;
      pos[p++] = z;
      uv[u++] = tu * 1.15;
      uv[u++] = v * 0.78;

      const ax = Math.abs(x);
      const edgeDist = Math.min(v, 1 - v);
      const trimR = smoothstep(0.0, 0.075, edgeDist);
      const seamCurveX = seamX * (0.94 + 0.16 * smoothstep(-0.13, -0.02, y));
      const seamShadow = 1 - 0.055 * Math.exp(-Math.pow((ax - seamCurveX) / 0.0045, 2))
        * smoothstep(-0.145, -0.115, y) * (1 - smoothstep(-0.01, 0.015, y));
      const underPouchAO = 1 - 0.12 * Math.exp(-Math.pow(x / 0.05, 2)) * smoothstep(-0.11, -0.16, y);
      const ao = THREE.MathUtils.clamp(seamShadow * underPouchAO, 0.78, 1.0);
      col[c++] = trimR;
      col[c++] = ao;
      col[c++] = ao;
      col[c++] = 1.0;

      const pk = packTop4Weights(hangingWeights(x, y, dzShaftArr[idx], dzSacArr[idx], bulgeSize));
      for (let k = 0; k < 4; k++) {
        sIdx[sk + k] = pk.j[k];
        sWgt[sk + k] = pk.w[k];
      }
      sk += 4;
    }
  }

  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = j * W + i;
      const b = a + 1;
      const d = a + W;
      const e = d + 1;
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
  const cols = 68, rows = 8;
  const xSpan = 0.179;
  const bandH = 0.024;
  const pos = new Float32Array((cols + 1) * (rows + 1) * 3);
  const uv = new Float32Array((cols + 1) * (rows + 1) * 2);
  const sIdx = new Uint16Array((cols + 1) * (rows + 1) * 4);
  const sWgt = new Float32Array((cols + 1) * (rows + 1) * 4);
  const indices = [];

  let p = 0, u = 0, sk = 0;
  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    for (let i = 0; i <= cols; i++) {
      const tu = i / cols;
      const x = THREE.MathUtils.lerp(-xSpan, xSpan, tu);
      const yBase = shortsTopY(x, cut) - 0.004;
      const y = yBase + v * bandH;
      const profile = Math.sin(Math.PI * v);
      const { bodyZ } = maleBodyZ(x, y);
      const z = bodyZ + 0.0038 + 0.0018 * profile;
      pos[p++] = x;
      pos[p++] = y;
      pos[p++] = z;
      uv[u++] = tu * 4;
      uv[u++] = v;

      sIdx[sk] = 0; sIdx[sk + 1] = 0; sIdx[sk + 2] = 0; sIdx[sk + 3] = 0;
      sWgt[sk] = 1; sWgt[sk + 1] = 0; sWgt[sk + 2] = 0; sWgt[sk + 3] = 0;
      sk += 4;
    }
  }

  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = j * (cols + 1) + i;
      const b = a + 1;
      const d = a + (cols + 1);
      const e = d + 1;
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
  shaft.position.set(0.0, -0.048, 0.088);

  const tipShaft = new THREE.Bone();
  tipShaft.name = "tip_shaft";
  tipShaft.position.set(0.006, -0.044, 0.028);
  shaft.add(tipShaft);

  const sac = new THREE.Bone();
  sac.name = "bulge_sac";
  sac.position.set(0.0, -0.100, 0.078);

  const tipSac = new THREE.Bone();
  tipSac.name = "tip_sac";
  tipSac.position.set(0.0, -0.028, 0.022);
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

  group.userData.maleState = { cut, bulgeSize, shortsMesh, bandMesh };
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
