// Booboink Universal Edition · micv389 · v2.5.0 — Fork von SlimeCodex/Booboink (MIT)
// Procedural skinned 3D male front view (always clothed: boxer-briefs, athletic briefs, swim trunks, or micro briefs)
// with dynamic bulge sizing (40%..185%), full fabric/pattern/finish/theme compatibility, and 2-bone soft physics.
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

function maleBodyZ(x, y) {
  const ax = Math.abs(x);
  const a = 0.146 + 0.015 * Math.exp(-Math.pow((y + 0.04) / 0.09, 2)) - 0.008 * smoothstep(0.02, 0.16, y);
  const b = 0.094 + 0.008 * Math.exp(-Math.pow((y + 0.03) / 0.10, 2));
  const u = Math.min(ax / a, 0.996);
  const baseZ = b * Math.pow(Math.max(0, 1 - Math.pow(u, 2.5)), 1 / 2.5);

  const abMid = -0.0032 * Math.exp(-Math.pow(x / 0.014, 2)) * smoothstep(-0.02, 0.06, y);
  const vLineX = 0.062 + 0.42 * Math.max(0, y + 0.02);
  const vGroove = -0.0036 * Math.exp(-Math.pow((ax - vLineX) / 0.016, 2))
    * smoothstep(-0.03, 0.03, y) * (1 - smoothstep(0.08, 0.15, y));

  const thighT = smoothstep(-0.072, -0.152, y);
  const thR = THREE.MathUtils.clamp((ax - 0.078) / 0.076, -0.99, 0.99);
  const thighZ = 0.088 * Math.sqrt(Math.max(0, 1 - thR * thR));
  const gap = 0.046 * Math.exp(-Math.pow(x / 0.025, 2)) * thighT;
  return baseZ * (1 - thighT * 0.72) + thighZ * (thighT * 0.72) - gap + abMid + vGroove;
}

function bulgeOffsetZ(x, y, sz) {
  const s = THREE.MathUtils.clamp(sz, 0.40, 1.85);
  const ax = Math.abs(x);
  const rx = 0.034 * (0.76 + 0.28 * s);
  const ryUp = 0.042 * (0.78 + 0.26 * s);
  const ryDn = 0.048 * (0.74 + 0.32 * s);
  const cy = -0.060 - Math.max(0, s - 1.0) * 0.012;
  const dy = y - cy;
  const ry = dy >= 0 ? ryUp : ryDn;
  const r2 = (x / rx) * (x / rx) + (dy / ry) * (dy / ry);
  const mound = Math.exp(-r2 * 1.15);
  const lowerFull = 0.30 * Math.exp(-(Math.pow(x / (rx * 0.84), 2) + Math.pow((dy + ryDn * 0.38) / (ryDn * 0.65), 2)) * 1.38);
  const amp = 0.033 * Math.pow(s, 1.12);
  const crease = -0.0042 * (0.5 + 0.5 * s) * Math.exp(-Math.pow((ax - rx * 1.14) / 0.014, 2)) * Math.exp(-Math.pow(dy / (ryDn * 1.1), 2));
  return amp * (mound + lowerFull) + crease;
}

function shortsBottomY(x, cut) {
  const ax = Math.abs(x);
  if (cut === "boxer") {
    return -0.172 + 0.008 * Math.exp(-Math.pow(ax / 0.045, 2));
  }
  if (cut === "swim") {
    return -0.140 + 0.012 * Math.exp(-Math.pow(ax / 0.05, 2)) + 0.014 * smoothstep(0.08, 0.16, ax);
  }
  if (cut === "micro") {
    return -0.128 + 0.125 * smoothstep(0.018, 0.125, ax);
  }
  // classic athletic briefs (V-leg cut)
  return -0.132 + 0.095 * smoothstep(0.024, 0.138, ax);
}

function shortsTopY(x, cut) {
  const ax = Math.abs(x);
  const dip = 0.010 * (1 - smoothstep(0.02, 0.14, ax));
  const base = cut === "micro" ? 0.012 : cut === "briefs" ? 0.024 : 0.030;
  return base - dip;
}

function bulgeWeights(x, y, z) {
  // Smooth skin weights across [root, bulge_L, tip_L, bulge_R, tip_R]
  const ax = Math.abs(x);
  const r = Math.hypot(x / 0.068, (y + 0.064) / 0.072);
  const total = (1 - smoothstep(0.45, 1.18, r)) * smoothstep(0.072, 0.105, z);
  const leftShare = smoothstep(-0.014, 0.014, x);
  const tipShare = smoothstep(0.102, 0.135, z) * 0.72;
  const wL = total * leftShare;
  const wR = total * (1 - leftShare);
  const wTipL = wL * tipShare;
  const wTipR = wR * tipShare;
  const wBaseL = wL - wTipL;
  const wBaseR = wR - wTipR;
  const wRoot = Math.max(0, 1 - (wBaseL + wTipL + wBaseR + wTipR));
  return [wRoot, wBaseL, wTipL, wBaseR, wTipR];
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
  const cols = 64, rows = 68;
  const xSpan = 0.168, yMin = -0.210, yMax = 0.180;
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
      const z = maleBodyZ(x, y);
      pos[p++] = x;
      pos[p++] = y;
      pos[p++] = z;
      uv[u++] = tu;
      uv[u++] = v;

      // Subtle natural AO in inner-thigh gap and waist shadow
      const thighAO = 1 - 0.34 * Math.exp(-Math.pow(x / 0.028, 2)) * smoothstep(-0.08, -0.16, y);
      const flankAO = 1 - 0.14 * smoothstep(0.115, 0.168, Math.abs(x));
      const ao = THREE.MathUtils.clamp(thighAO * flankAO, 0.45, 1.0);
      col[c++] = ao;
      col[c++] = ao;
      col[c++] = ao;
      col[c++] = 1.0;

      const pk = packTop4Weights(bulgeWeights(x, y, z));
      for (let k = 0; k < 4; k++) {
        sIdx[sk + k] = pk.j[k];
        sWgt[sk + k] = pk.w[k];
      }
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
  const cols = 64, rows = 44;
  const xSpan = 0.166;
  const pos = new Float32Array((cols + 1) * (rows + 1) * 3);
  const col = new Float32Array((cols + 1) * (rows + 1) * 4);
  const uv = new Float32Array((cols + 1) * (rows + 1) * 2);
  const sIdx = new Uint16Array((cols + 1) * (rows + 1) * 4);
  const sWgt = new Float32Array((cols + 1) * (rows + 1) * 4);
  const indices = [];

  let p = 0, c = 0, u = 0, sk = 0;
  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    for (let i = 0; i <= cols; i++) {
      const tu = i / cols;
      const x = THREE.MathUtils.lerp(-xSpan, xSpan, tu);
      const yBot = shortsBottomY(x, cut);
      const yTop = shortsTopY(x, cut);
      const y = THREE.MathUtils.lerp(yBot, yTop, v);

      const baseZ = maleBodyZ(x, y);
      const dz = bulgeOffsetZ(x, y, bulgeSize);
      // Fabric sits cleanly 2.4mm in front of skin + sculpted bulge volume + subtle edge tuck at hems
      const hemTuck = -0.0012 * (Math.exp(-v * 14) + Math.exp(-(1 - v) * 14));
      const z = baseZ + 0.0026 + dz + hemTuck;

      pos[p++] = x;
      pos[p++] = y;
      pos[p++] = z;
      uv[u++] = tu;
      uv[u++] = v;

      // Trim/hem AO encoding matching look.js cup color channel (r = edge proximity, g/b = shading)
      const edgeDist = Math.min(v, 1 - v);
      const trimR = smoothstep(0.0, 0.08, edgeDist);
      const bulgeAO = 1 - 0.14 * Math.exp(-Math.pow((Math.abs(x) - 0.042) / 0.015, 2)) * smoothstep(0.15, 0.55, v) * (1 - smoothstep(0.65, 0.92, v));
      col[c++] = trimR;
      col[c++] = bulgeAO;
      col[c++] = bulgeAO;
      col[c++] = 1.0;

      const pk = packTop4Weights(bulgeWeights(x, y, z));
      for (let k = 0; k < 4; k++) {
        sIdx[sk + k] = pk.j[k];
        sWgt[sk + k] = pk.w[k];
      }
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

function buildWaistbandGeometry(cut) {
  const cols = 64, rows = 8;
  const xSpan = 0.167;
  const bandH = 0.022;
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
      const yBase = shortsTopY(x, cut) - 0.003;
      const y = yBase + v * bandH;
      const profile = Math.sin(Math.PI * v);
      const z = maleBodyZ(x, y) + 0.0036 + 0.0014 * profile;
      pos[p++] = x;
      pos[p++] = y;
      pos[p++] = z;
      uv[u++] = tu * 4;
      uv[u++] = v;

      // Waistband stays anchored to root bone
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

  const bulgeL = new THREE.Bone();
  bulgeL.name = "bulge_L";
  bulgeL.position.set(0.022, -0.062, 0.098);

  const tipL = new THREE.Bone();
  tipL.name = "bulge_tip_L";
  tipL.position.set(0, -0.004, 0.032);
  bulgeL.add(tipL);

  const bulgeR = new THREE.Bone();
  bulgeR.name = "bulge_R";
  bulgeR.position.set(-0.022, -0.062, 0.098);

  const tipR = new THREE.Bone();
  tipR.name = "bulge_tip_R";
  tipR.position.set(0, -0.004, 0.032);
  bulgeR.add(tipR);

  root.add(bulgeL);
  root.add(bulgeR);
  group.add(root);

  const bones = [root, bulgeL, tipL, bulgeR, tipR];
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
