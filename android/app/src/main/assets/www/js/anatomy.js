// Booboink Universal Edition · micv389 · v2.0.0 — Fork von SlimeCodex/Booboink (MIT)
// Realistic anatomical 3D details: seamless physics-driven breast nipples and rear perineal/labia contour.
import * as THREE from "three";
import { AREOLA_RADII, FADE, SKIN_LIGHT, SKIN_TONES, THEMES, detailUniforms, isSheerFinish, noiseMap } from "./look.js";
import { seeded } from "./shared.js";
import { getFigureSize, springs } from "./physics.js";
import { fade } from "./stage.js";

export const NIPPLE_RADII = { small: 0.0042, medium: 0.0056, large: 0.0072 };
export const NIPPLE_LENGTHS = { flat: 0.0018, short: 0.0038, medium: 0.0064, long: 0.0096 };

const NIPPLE_HZ = 9.2;
const NIPPLE_DAMP = 0.24;
const NIPPLE_MAX_BEND = 0.0036;
const NIPPLE_ACCEL_GAIN = 0.00050;

const frontCache = new WeakMap();
const rearCache = new WeakMap();

let activeFront = null;
let activeRear = null;
let currentOpts = null;

function createAnatomicalMaterial(opts, kind) {
  const tone = SKIN_TONES[opts.skinTone] ?? SKIN_TONES.medium;
  const themeCfg = THEMES[opts.theme] ?? THEMES.christmas;
  const isNipple = kind === "nipple";

  const baseColor = isNipple
    ? new THREE.Color(tone.nipple)
    : new THREE.Color(tone.color);

  const mat = new THREE.MeshPhysicalMaterial({
    color: baseColor,
    roughness: isNipple
      ? (themeCfg.wetSkin ? 0.38 : 0.52)
      : 0.80,
    sheen: isNipple ? 0.16 : Math.min(0.28, tone.sheen + 0.02),
    sheenColor: new THREE.Color(tone.sheenColor),
    sheenRoughness: 0.58,
    vertexColors: !isNipple,
  });

  const uniforms = {
    uFade: fade,
    uAnimeLook: detailUniforms.uAnimeLook,
    uNoise: { value: noiseMap() },
    uAreolaColor: { value: new THREE.Color(tone.areola) },
    uNippleColor: { value: new THREE.Color(tone.nipple) },
    uSkinColor: { value: new THREE.Color(tone.color) },
    uIntimateColor: { value: new THREE.Color(tone.intimate) },
    uBend: { value: new THREE.Vector2(0, 0) },
    uStretch: { value: 0 },
    uHeight: { value: NIPPLE_LENGTHS[opts.nippleLength] ?? NIPPLE_LENGTHS.medium },
  };

  mat.userData.anatomyUniforms = uniforms;
  mat.customProgramCacheKey = () => `anatomy_v13_${kind}`;

  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    // Use the exact same soft subsurface skin lighting as look.js so skin/areola/nipple match seamlessly!
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <lights_physical_pars_fragment>",
      SKIN_LIGHT
    );

    if (isNipple) {
      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
           uniform vec2 uBend;
           uniform float uStretch;
           uniform float uHeight;
           varying vec3 vLocalPos;
           varying float vTipH;`
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
           vLocalPos = position;
           float hNorm = clamp((position.y + 0.0004) / max(uHeight, 0.0016), 0.0, 1.0);
           vTipH = hNorm;
           float bendW = hNorm * hNorm;
           transformed.x += uBend.x * bendW;
           transformed.z += uBend.y * bendW;
           if (position.y > 0.0) {
             transformed.y *= (1.0 + uStretch * hNorm);
           }`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
           uniform vec4 uFade;
           uniform float uAnimeLook;
           uniform sampler2D uNoise;
           uniform vec3 uAreolaColor;
           uniform vec3 uNippleColor;
           varying vec3 vLocalPos;
           varying float vTipH;`
        )
        .replace(
          "#include <color_fragment>",
          `vec2 nUv = vLocalPos.xz * 72.0 + vec2(vLocalPos.y * 55.0);
           float pebble = texture2D(uNoise, nUv).r - 0.5;
           float fine = texture2D(uNoise, nUv * 3.1).g - 0.5;
           // Seamless color match with the inner areola on the breast skin, deepening organically toward the tip
           vec3 baseCol = mix(uAreolaColor, uNippleColor, 0.36);
           vec3 baseTint = mix(baseCol, uNippleColor * 0.95, smoothstep(0.06, 0.72, vTipH));
           // Subtle natural crease shadow at the nipple base collar
           float collarAO = 1.0 - 0.18 * exp(-pow((vTipH - 0.08) / 0.14, 2.0));
           diffuseColor.rgb = baseTint * collarAO * (0.93 + 0.14 * pebble + 0.06 * fine);`
        )
        .replace(
          "#include <normal_fragment_maps>",
          `#include <normal_fragment_maps>
           vec2 bUv = vLocalPos.xz * 130.0 + vec2(vLocalPos.y * 95.0);
           vec3 micro = texture2D(uNoise, bUv).rgb - 0.5;
           normal = normalize(normal + 0.12 * micro * (0.35 + 0.65 * vTipH));`
        )
        .replace(
          "#include <opaque_fragment>",
          `if (uAnimeLook > 0.01) {
             vec3 aRaw = max(diffuseColor.rgb, vec3(0.012));
             vec3 aBase = mix(aRaw, pow(aRaw, vec3(0.84, 0.87, 0.88)) * vec3(1.08, 0.96, 1.00), 0.72);
             float aDirLum = dot(reflectedLight.directDiffuse / aRaw, vec3(0.299, 0.587, 0.114));
             vec3 aCol = mix(aBase * vec3(1.16, 0.86, 0.92), aBase * vec3(1.56, 1.44, 1.46), smoothstep(0.28, 0.36, aDirLum));
             vec3 aH = normalize(normalize(vec3(-0.44, 0.52, 0.73)) + geometryViewDir);
             float aTipDot = smoothstep(0.92, 0.95, max(dot(geometryNormal, aH), 0.0)) * smoothstep(0.38, 0.85, vTipH);
             aCol = mix(aCol, aBase * vec3(1.84, 1.78, 1.82), aTipDot * 0.58);
             outgoingLight = mix(outgoingLight, aCol, uAnimeLook);
           }
           #include <opaque_fragment>`
        )
        .replace(
          "#include <opaque_fragment>",
          `if (uAnimeLook > 0.01) {
             vec3 aRaw = max(diffuseColor.rgb, vec3(0.012));
             vec3 aBase = mix(aRaw, pow(aRaw, vec3(0.84, 0.87, 0.88)) * vec3(1.04, 1.00, 0.99), 0.72);
             float aDirLum = dot(reflectedLight.directDiffuse / aRaw, vec3(0.299, 0.587, 0.114));
             vec3 aCol = mix(aBase * vec3(1.20, 0.90, 0.94), aBase * vec3(1.56, 1.48, 1.44), smoothstep(0.30, 0.38, aDirLum));
             outgoingLight = mix(outgoingLight, aCol, uAnimeLook);
           }
           #include <opaque_fragment>`
        )
        .replace("#include <dithering_fragment>", "#include <dithering_fragment>\n" + FADE);
    } else {
      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
           varying vec3 vLocalPos;
           varying vec3 vAnatMask;`
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
           vLocalPos = position;
           #ifdef USE_COLOR
             vAnatMask = color.rgb;
           #else
             vAnatMask = vec3(0.0, 1.0, 0.0);
           #endif`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
           uniform vec4 uFade;
           uniform float uAnimeLook;
           uniform sampler2D uNoise;
           uniform vec3 uSkinColor;
           uniform vec3 uIntimateColor;
           varying vec3 vLocalPos;
           varying vec3 vAnatMask;`
        )
        .replace(
          "#include <color_fragment>",
          `float innerW = vAnatMask.r;
           float cleftAO = vAnatMask.g;
           vec2 sUv = vLocalPos.xy * 48.0;
           float grain = texture2D(uNoise, sUv).r - 0.5;
           vec3 col = mix(uSkinColor, uIntimateColor, innerW * 0.82);
           col *= (0.95 + 0.08 * grain);
           col *= pow(vec3(max(cleftAO, 0.008)), vec3(0.82, 1.13, 1.25));
           diffuseColor.rgb = col;`
        )
        .replace(
          "#include <roughnessmap_fragment>",
          `#include <roughnessmap_fragment>
           roughnessFactor = mix(0.86, 0.68, vAnatMask.r * 0.5);`
        )
        .replace(
          "#include <lights_fragment_end>",
          `#include <lights_fragment_end>
           float recSpec = smoothstep(0.05, 0.45, vAnatMask.g) * 0.35;
           reflectedLight.directSpecular *= recSpec;
           reflectedLight.indirectSpecular *= recSpec;
           #ifdef USE_SHEEN
             sheenSpecularDirect *= recSpec;
             sheenSpecularIndirect *= recSpec;
           #endif`
        )
        .replace(
          "#include <normal_fragment_maps>",
          `#include <normal_fragment_maps>
           vec3 pores = texture2D(uNoise, vLocalPos.xy * 95.0).rgb - 0.5;
           normal = normalize(normal + 0.07 * pores);`
        )
        .replace("#include <dithering_fragment>", "#include <dithering_fragment>\n" + FADE);
    }
  };

  return mat;
}

function updateMaterialColors(mat, opts, kind) {
  if (!mat) return;
  const tone = SKIN_TONES[opts.skinTone] ?? SKIN_TONES.medium;
  const themeCfg = THEMES[opts.theme] ?? THEMES.christmas;
  const u = mat.userData.anatomyUniforms;
  if (kind === "nipple") {
    mat.color.setHex(tone.nipple);
    mat.roughness = themeCfg.wetSkin ? 0.38 : 0.52;
    mat.sheenColor.setHex(tone.sheenColor);
    if (u) {
      u.uAreolaColor.value.setHex(tone.areola);
      u.uNippleColor.value.setHex(tone.nipple);
      u.uHeight.value = NIPPLE_LENGTHS[opts.nippleLength] ?? NIPPLE_LENGTHS.medium;
    }
  } else {
    mat.color.setHex(tone.color);
    mat.roughness = 0.80;
    mat.sheen = Math.min(0.28, tone.sheen + 0.02);
    mat.sheenColor.setHex(tone.sheenColor);
    if (u) {
      u.uSkinColor.value.setHex(tone.color);
      u.uIntimateColor.value.setHex(tone.intimate);
    }
  }
}

// Compact, organic revolved nipple profile whose outer rim tucks cleanly beneath the breast curvature
function buildNippleGeometry(nippleRadius, nippleLength) {
  const segs = 36;
  const breastR = 0.048; // slightly tighter than actual ~55mm curvature so outer rim ALWAYS tucks cleanly into skin
  const skirtR = nippleRadius * 1.46;

  const pts = [];
  const steps = 24;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let r, y;
    if (t < 0.28) {
      // Compact smooth flare that tucks neatly beneath the breast skin (zero protruding saucer!)
      const s = t / 0.28; // 0 = tucked rim inside skin, 1 = nipple base collar
      r = THREE.MathUtils.lerp(skirtR, nippleRadius * 1.06, s);
      const sphereDrop = -(r * r) / (2 * breastR);
      const tuck = -0.0014 * Math.pow(1 - s, 1.8);
      y = sphereDrop + tuck + 0.0002 * s;
    } else if (t < 0.76) {
      // Natural slightly tapered shaft rising from base
      const s = (t - 0.28) / 0.48;
      const baseSphere = -(nippleRadius * nippleRadius) / (2 * breastR) + 0.0002;
      r = nippleRadius * (1.06 - 0.22 * Math.pow(s, 0.85));
      y = baseSphere + nippleLength * (0.04 + 0.76 * s);
    } else {
      // Soft rounded tip dome
      const s = (t - 0.76) / 0.24;
      const ang = s * (Math.PI / 2);
      const topR = nippleRadius * 0.84;
      const baseSphere = -(nippleRadius * nippleRadius) / (2 * breastR) + 0.0002;
      r = topR * Math.cos(ang);
      const domeH = nippleLength * 0.20 + nippleRadius * 0.14;
      y = baseSphere + nippleLength * 0.80 + domeH * Math.sin(ang);
    }
    pts.push(new THREE.Vector2(Math.max(0.00001, r), y));
  }

  const geo = new THREE.LatheGeometry(pts, segs);
  geo.computeVertexNormals();
  return geo;
}

function findBreastAnchor(bodyMesh, sideSign) {
  const pos = bodyMesh.geometry.attributes.position;
  const norm = bodyMesh.geometry.attributes.normal;
  // Exact vertex 4922 (symmetric in x) matching the areola center in look.js
  const target = new THREE.Vector3(sideSign * 0.0892, -0.0182, 0.1445);
  let bestIdx = 0;
  let bestDist = Infinity;
  const tmp = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    tmp.fromBufferAttribute(pos, i);
    if (tmp.x * sideSign < 0.04) continue;
    const d = tmp.distanceToSquared(target);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }

  const anchorPos = new THREE.Vector3().fromBufferAttribute(pos, bestIdx);
  const anchorNorm = new THREE.Vector3().fromBufferAttribute(norm, bestIdx).normalize();
  return { bestIdx, anchorPos, anchorNorm };
}

function setupFrontAnatomy(model, opts) {
  if (frontCache.has(model)) return frontCache.get(model);

  const bodyMesh = model.getObjectByName("body");
  const tipL = model.getObjectByName("tip_L");
  const tipR = model.getObjectByName("tip_R");
  if (!bodyMesh || !tipL || !tipR) return null;

  model.updateMatrixWorld(true);
  const up = new THREE.Vector3(0, 1, 0);
  const sides = [];

  for (const [sideSign, tipBone] of [[1, tipL], [-1, tipR]]) {
    const { bestIdx, anchorPos, anchorNorm } = findBreastAnchor(bodyMesh, sideSign);
    const invTipRest = tipBone.matrixWorld.clone().invert().multiply(bodyMesh.matrixWorld);
    const invTipNormMat = new THREE.Matrix3().getNormalMatrix(invTipRest);
    const localPos = anchorPos.clone().applyMatrix4(invTipRest);
    const localNorm = anchorNorm.clone().applyMatrix3(invTipNormMat).normalize();

    const pivot = new THREE.Group();
    pivot.name = sideSign > 0 ? "nipple_L_pivot" : "nipple_R_pivot";
    pivot.position.copy(localPos);
    pivot.quaternion.setFromUnitVectors(up, localNorm);
    tipBone.add(pivot);

    const nRad = NIPPLE_RADII[opts.nippleSize] ?? NIPPLE_RADII.medium;
    const nLen = NIPPLE_LENGTHS[opts.nippleLength] ?? NIPPLE_LENGTHS.medium;

    const geo = buildNippleGeometry(nRad, nLen);
    const mat = createAnatomicalMaterial(opts, "nipple");
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = sideSign > 0 ? "anatomy_nipple_L" : "anatomy_nipple_R";
    mesh.userData.isAnatomy = true;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    pivot.add(mesh);

    sides.push({
      sideSign,
      bodyMesh,
      anchorIdx: bestIdx,
      invTipRest,
      invTipNormMat,
      tipBone,
      pivot,
      mesh,
      mat,
      prevWorld: new THREE.Vector3(),
      prevVel: new THREE.Vector3(),
      initialized: false,
      bend: new THREE.Vector2(0, 0),
      bendVel: new THREE.Vector2(0, 0),
      stretch: 0,
      stretchVel: 0,
    });
  }

  const state = { sides, sizeKey: opts.nippleSize, lengthKey: opts.nippleLength };
  frontCache.set(model, state);
  return state;
}

function buildRearAnatomyGeometry() {
  // Sculpted to sit naturally recessed inside booty.glb's upper inner-thigh gap (y = -0.141 .. -0.107):
  // - Never protrudes in front of the closed gluteal cleft or inner thigh walls (zero floating pod!)
  // - Softly rounded organic W-arch bottom edge curving gently into the open thigh gap below
  // - Outer wings tuck smoothly behind the inner thighs so the thighs naturally frame the contour
  const cols = 48;
  const rows = 40;
  const positions = [];
  const colors = [];
  const indices = [];

  for (let j = 0; j <= rows; j++) {
    const v = j / rows; // 0 = bottom arch, 1 = top tucked behind fold
    const envY = Math.sin(Math.PI * Math.pow(v, 0.92));
    const halfWidth = 0.0145;

    const archZ = -0.006 + 0.0195 * Math.pow(envY, 0.68);
    const topTuck = -0.0075 * Math.pow(THREE.MathUtils.clamp((v - 0.62) / 0.38, 0, 1), 1.55);

    for (let i = 0; i <= cols; i++) {
      const u = (i / cols) * 2 - 1;
      const ax = Math.abs(u);
      const x = u * halfWidth;

      // Curved organic lower silhouette (rounded cushions + subtle central notch + smooth sweep into thighs)
      const cushionDrop = 0.0026 * Math.exp(-Math.pow((ax - 0.13) / 0.11, 2.0));
      const centerNotch = 0.0022 * Math.exp(-Math.pow(ax / 0.045, 2.0));
      const sideSweep = 0.014 * Math.pow(ax, 1.55);
      const yBot = -0.1395 - cushionDrop + centerNotch + sideSweep;
      const yTop = -0.1070;
      const y = THREE.MathUtils.lerp(yBot, yTop, v);

      // Soft outer cushions recessed behind inner thigh walls
      const majora = Math.exp(-Math.pow((ax - 0.21) / 0.20, 2.0)) * Math.pow(envY, 0.78);
      const majoraZ = 0.0078 * majora;

      // Crisp natural central vertical split
      const cleftDepth = 0.0046 * Math.exp(-Math.pow(ax / 0.070, 2.0)) * Math.pow(envY, 0.72);

      // Delicate inner labia folds along midline
      const minoraEnv = Math.sin(Math.PI * THREE.MathUtils.clamp((v - 0.10) / 0.72, 0, 1));
      const asym = 1.0 + 0.07 * Math.sin(v * 9.5 + (u > 0 ? 0.65 : -0.45));
      const minoraZ = 0.0026 * Math.exp(-Math.pow((ax - 0.062) / 0.036, 2.0)) * minoraEnv * asym;

      // Outer edges dive smoothly behind inner thigh walls
      const outerTuck = -0.009 * Math.pow(ax, 1.95);

      const z = archZ + topTuck + majoraZ - cleftDepth + minoraZ + outerTuck;
      positions.push(x, y, z);

      // R = subtle inner mucosal tint, G = recessed AO matching booty.glb inner-thigh shadows
      const innerTint = THREE.MathUtils.clamp(
        0.76 * Math.exp(-Math.pow(ax / 0.15, 2.0)) * Math.pow(minoraEnv, 0.60)
        + 0.22 * Math.exp(-Math.pow(ax / 0.34, 2.0)) * envY,
        0,
        1
      );
      const topAO = 1.0 - 0.68 * Math.pow(THREE.MathUtils.clamp((v - 0.48) / 0.52, 0, 1), 1.4);
      const botAO = 0.48 + 0.52 * THREE.MathUtils.clamp(v / 0.24, 0, 1);
      const cleftAO = 1.0 - 0.72 * Math.exp(-Math.pow(ax / 0.052, 2.0)) * envY;
      const ao = THREE.MathUtils.clamp(0.38 * topAO * botAO * cleftAO, 0.04, 0.42);
      colors.push(innerTint, ao, 0);
    }
  }

  const pitch = cols + 1;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = j * pitch + i;
      const b = a + 1;
      const c = a + pitch;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}


function buildBunnyTailGeometry() {
  // Single merged organic fluffy puffball (core sphere + 96 soft randomly clustered cotton tufts)
  const rng = seeded(2026);
  const parts = [];
  const baseGeo = new THREE.SphereGeometry(0.025, 18, 14);
  parts.push({ geo: baseGeo, x: 0, y: 0, z: 0, sx: 1.0, sy: 1.04, sz: 0.94 });

  const tuftCount = 96;
  const tuftBase = new THREE.SphereGeometry(0.0085, 9, 7);
  for (let i = 0; i < tuftCount; i++) {
    // Fibonacci-ish golden-angle sphere distribution with slight organic jitter
    const y = 1 - (i / (tuftCount - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = i * 2.3999632 + (rng() - 0.5) * 0.35;
    const dist = 0.021 + rng() * 0.0075;
    const scale = 0.72 + rng() * 0.58;
    parts.push({
      geo: tuftBase,
      x: Math.cos(theta) * r * dist,
      y: y * dist * 1.04,
      z: Math.sin(theta) * r * dist * 0.92,
      sx: scale,
      sy: scale,
      sz: scale,
    });
  }

  let totalVerts = 0;
  let totalIdx = 0;
  for (const p of parts) {
    totalVerts += p.geo.attributes.position.count;
    totalIdx += p.geo.index.count;
  }

  const pos = new Float32Array(totalVerts * 3);
  const nrm = new Float32Array(totalVerts * 3);
  const idx = new Uint32Array(totalIdx);

  let vOff = 0;
  let iOff = 0;
  for (const p of parts) {
    const gPos = p.geo.attributes.position;
    const gNrm = p.geo.attributes.normal;
    const gIdx = p.geo.index;
    for (let k = 0; k < gPos.count; k++) {
      const o = (vOff + k) * 3;
      pos[o]     = gPos.getX(k) * p.sx + p.x;
      pos[o + 1] = gPos.getY(k) * p.sy + p.y;
      pos[o + 2] = gPos.getZ(k) * p.sz + p.z;
      nrm[o]     = gNrm.getX(k);
      nrm[o + 1] = gNrm.getY(k);
      nrm[o + 2] = gNrm.getZ(k);
    }
    for (let k = 0; k < gIdx.count; k++) {
      idx[iOff + k] = gIdx.getX(k) + vOff;
    }
    vOff += gPos.count;
    iOff += gIdx.count;
  }

  baseGeo.dispose();
  tuftBase.dispose();

  const merged = new THREE.BufferGeometry();
  merged.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  merged.setAttribute("normal", new THREE.BufferAttribute(nrm, 3));
  merged.setIndex(new THREE.BufferAttribute(idx, 1));
  return merged;
}

function createBunnyTailMaterial() {
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xfef8fa,
    roughness: 0.94,
    sheen: 1.0,
    sheenColor: 0xffffff,
    sheenRoughness: 0.85,
  });
  mat.customProgramCacheKey = () => "anatomy_v10_bunnytail";
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uFade = fade;
    shader.uniforms.uAnimeLook = detailUniforms.uAnimeLook;
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec4 uFade;\nuniform float uAnimeLook;")
      .replace(
        "#include <opaque_fragment>",
        `if (uAnimeLook > 0.01) {
           vec3 aBase = max(diffuseColor.rgb, vec3(0.012));
           vec3 aKey = normalize(vec3(-0.44, 0.52, 0.73));
           float aNdl = dot(geometryNormal, aKey);
           vec3 aCol = mix(aBase * vec3(0.70, 0.66, 0.86), aBase * vec3(1.48, 1.46, 1.48), smoothstep(0.20, 0.235, aNdl));
           float aNdv = clamp(dot(geometryNormal, geometryViewDir), 0.0, 1.0);
           float aFw = clamp(fwidth(aNdv), 0.006, 0.032);
           float aInk = smoothstep(0.06, 0.06 + aFw * 1.45, aNdv);
           aCol = mix(aBase * vec3(0.18, 0.12, 0.24), aCol, aInk);
           outgoingLight = mix(outgoingLight, aCol, uAnimeLook);
         }
         #include <opaque_fragment>`
      )
      .replace("#include <dithering_fragment>", "#include <dithering_fragment>\n" + FADE);
  };
  return mat;
}


function buildDevilTailGeometry() {
  const pts = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.012, -0.012, 0.022),
    new THREE.Vector3(0.036, -0.034, 0.038),
    new THREE.Vector3(0.056, -0.022, 0.048),
    new THREE.Vector3(0.068, 0.008, 0.046),
    new THREE.Vector3(0.074, 0.032, 0.040),
  ];
  const curve = new THREE.CatmullRomCurve3(pts);
  const segs = 28, radSegs = 10;
  const frames = curve.computeFrenetFrames(segs, false);
  const pos = [], nrm = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const p = curve.getPointAt(t);
    const r = 0.0052 * (1 - 0.56 * t);
    const N = frames.normals[i], B = frames.binormals[i];
    for (let j = 0; j <= radSegs; j++) {
      const a = (j / radSegs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const nx = ca * N.x + sa * B.x;
      const ny = ca * N.y + sa * B.y;
      const nz = ca * N.z + sa * B.z;
      pos.push(p.x + nx * r, p.y + ny * r, p.z + nz * r);
      nrm.push(nx, ny, nz);
    }
  }
  const stride = radSegs + 1;
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < radSegs; j++) {
      const a = i * stride + j, b = a + 1, c = a + stride, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const tipBase = pts[pts.length - 1];
  const tipGeo = new THREE.ConeGeometry(0.011, 0.024, 5);
  tipGeo.scale(1.05, 1.0, 0.42);
  tipGeo.rotateZ(-0.26);
  tipGeo.translate(tipBase.x + 0.003, tipBase.y + 0.010, tipBase.z - 0.002);
  const vOff = pos.length / 3;
  const tp = tipGeo.attributes.position, tn = tipGeo.attributes.normal, ti = tipGeo.index;
  for (let k = 0; k < tp.count; k++) {
    pos.push(tp.getX(k), tp.getY(k), tp.getZ(k));
    nrm.push(tn.getX(k), tn.getY(k), tn.getZ(k));
  }
  for (let k = 0; k < ti.count; k++) idx.push(ti.getX(k) + vOff);
  tipGeo.dispose();

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
  geo.setIndex(idx);
  return geo;
}

function createDevilTailMaterial() {
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xa80b24,
    roughness: 0.24,
    metalness: 0.08,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
    sheen: 0.45,
    sheenColor: 0xff6b82,
  });
  mat.customProgramCacheKey = () => "anatomy_v11_deviltail";
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uFade = fade;
    shader.uniforms.uAnimeLook = detailUniforms.uAnimeLook;
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec4 uFade;\nuniform float uAnimeLook;")
      .replace(
        "#include <opaque_fragment>",
        `if (uAnimeLook > 0.01) {
           vec3 aBase = max(diffuseColor.rgb, vec3(0.012));
           vec3 aKey = normalize(vec3(-0.44, 0.52, 0.73));
           float aNdl = dot(geometryNormal, aKey);
           vec3 aCol = mix(aBase * vec3(0.70, 0.66, 0.86), aBase * vec3(1.48, 1.46, 1.48), smoothstep(0.20, 0.235, aNdl));
           float aNdv = clamp(dot(geometryNormal, geometryViewDir), 0.0, 1.0);
           float aFw = clamp(fwidth(aNdv), 0.006, 0.032);
           float aInk = smoothstep(0.06, 0.06 + aFw * 1.45, aNdv);
           aCol = mix(aBase * vec3(0.18, 0.12, 0.24), aCol, aInk);
           outgoingLight = mix(outgoingLight, aCol, uAnimeLook);
         }
         #include <opaque_fragment>`
      )
      .replace("#include <dithering_fragment>", "#include <dithering_fragment>\n" + FADE);
  };
  return mat;
}

function setupRearAnatomy(model, opts) {
  if (rearCache.has(model)) return rearCache.get(model);

  const rootBone = model.getObjectByName("root") ?? model;
  const group = new THREE.Group();
  group.name = "rear_anatomy_group";
  rootBone.add(group);

  const geo = buildRearAnatomyGeometry();
  const mat = createAnatomicalMaterial(opts, "rear");
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = "anatomy_rear";
  mesh.userData.isAnatomy = true;
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  group.add(mesh);

  // Fluffy 3D Easter Bunny Tail perched naturally at the top of the gluteal cleft
  const tailPivot = new THREE.Group();
  tailPivot.name = "bunny_tail_pivot";
  tailPivot.position.set(0.0, 0.032, 0.130);
  rootBone.add(tailPivot);

  const tailGeo = buildBunnyTailGeometry();
  const tailMat = createBunnyTailMaterial();
  const tailMesh = new THREE.Mesh(tailGeo, tailMat);
  tailMesh.name = "anatomy_bunny_tail";
  tailMesh.userData.isAnatomy = true;
  tailMesh.castShadow = true;
  tailMesh.receiveShadow = true;
  tailMesh.frustumCulled = false;
  tailPivot.add(tailMesh);

  const devilPivot = new THREE.Group();
  devilPivot.name = "devil_tail_pivot";
  devilPivot.position.copy(tailPivot.position).add(new THREE.Vector3(0, 0.006, -0.010));
  rootBone.add(devilPivot);
  const devilMat = createDevilTailMaterial();
  const devilMesh = new THREE.Mesh(buildDevilTailGeometry(), devilMat);
  devilMesh.name = "devil_tail";
  devilMesh.userData.isAnatomy = true;
  devilMesh.castShadow = true;
  devilMesh.receiveShadow = true;
  devilMesh.frustumCulled = false;
  devilPivot.add(devilMesh);
  devilPivot.visible = Boolean(opts?.devilTail);

  const state = {
    group,
    mesh,
    mat,
    basePos: group.position.clone(),
    tailPivot,
    tailMesh,
    tailMat,
    devilPivot,
    devilMesh,
    devilMat,
    devilBasePos: devilPivot.position.clone(),
    tailBasePos: tailPivot.position.clone(),
    tailOff: new THREE.Vector3(),
    tailVel: new THREE.Vector3(),
  };
  rearCache.set(model, state);
  return state;
}

export function syncFrontAnatomyAnchors(model) {
  const state = frontCache.get(model);
  if (!state) return;
  const up = new THREE.Vector3(0, 1, 0);
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  for (const side of state.sides) {
    const pos = side.bodyMesh?.geometry?.attributes?.position;
    const norm = side.bodyMesh?.geometry?.attributes?.normal;
    if (!pos || !norm) continue;
    p.fromBufferAttribute(pos, side.anchorIdx).applyMatrix4(side.invTipRest);
    n.fromBufferAttribute(norm, side.anchorIdx).applyMatrix3(side.invTipNormMat).normalize();
    side.pivot.position.copy(p);
    side.pivot.quaternion.setFromUnitVectors(up, n);
  }
}

export function attachAnatomy(model, figureKey, opts) {
  currentOpts = opts;
  activeFront = null;
  activeRear = null;
  if (!model) return;

  if (figureKey === "front") {
    activeFront = setupFrontAnatomy(model, opts);
    syncFrontAnatomyAnchors(model);
    refreshAnatomy(opts, true);
  } else if (figureKey === "rear") {
    activeRear = setupRearAnatomy(model, opts);
    refreshAnatomy(opts, true);
  }
}

export function refreshAnatomy(opts, isStudioMode) {
  currentOpts = opts;

  if (activeFront) {
    const sheer = isSheerFinish(opts.finish, opts.theme);
    const showNipples = isStudioMode && (opts.boobsCut === "none" || opts.boobsCut === "cutout" || sheer);
    const needRebuild =
      activeFront.sizeKey !== opts.nippleSize ||
      activeFront.lengthKey !== opts.nippleLength;

    const nRad = NIPPLE_RADII[opts.nippleSize] ?? NIPPLE_RADII.medium;
    const nLen = NIPPLE_LENGTHS[opts.nippleLength] ?? NIPPLE_LENGTHS.medium;

    for (const side of activeFront.sides) {
      side.pivot.visible = showNipples;
      // Ensure our anatomy material is always bound (never accidentally replaced)
      if (side.mesh.material !== side.mat) side.mesh.material = side.mat;
      if (needRebuild) {
        const oldGeo = side.mesh.geometry;
        side.mesh.geometry = buildNippleGeometry(nRad, nLen);
        oldGeo.dispose();
      }
      updateMaterialColors(side.mat, opts, "nipple");
    }

    if (needRebuild) {
      activeFront.sizeKey = opts.nippleSize;
      activeFront.lengthKey = opts.nippleLength;
    }
  }

  if (activeRear) {
    const sheer = isSheerFinish(opts.finish, opts.theme);
    const showRear = isStudioMode && (opts.bootyCut === "none" || sheer);
    activeRear.group.visible = showRear;
    if (activeRear.mesh.material !== activeRear.mat) activeRear.mesh.material = activeRear.mat;
    updateMaterialColors(activeRear.mat, opts, "rear");
    if (activeRear.tailPivot) {
      activeRear.tailPivot.visible = isStudioMode && Boolean(opts.bunnyTail);
      if (activeRear.tailMesh.material !== activeRear.tailMat) {
        activeRear.tailMesh.material = activeRear.tailMat;
      }
    }
    if (activeRear.devilPivot) {
      activeRear.devilPivot.visible = isStudioMode && Boolean(opts.devilTail);
      if (activeRear.devilMesh.material !== activeRear.devilMat) {
        activeRear.devilMesh.material = activeRear.devilMat;
      }
    }
  }
}

export function pulseNipples(hard, speed) {
  if (!activeFront) return;
  const strength = Math.min(1.4, speed * (hard ? 0.95 : 0.55));
  for (const side of activeFront.sides) {
    side.bendVel.x += -side.sideSign * 0.018 * strength;
    side.bendVel.y += (Math.random() - 0.5) * 0.010 * strength;
    side.stretchVel += (hard ? 1.8 : 0.9) * strength;
  }
}

const _worldPos = new THREE.Vector3();
const _vel = new THREE.Vector3();
const _accel = new THREE.Vector3();
const _localAccel = new THREE.Vector3();
const _invQuat = new THREE.Quaternion();
const _axVec = new THREE.Vector3();

export function updateAnatomy(dt) {
  if (dt <= 0) return;

  if (activeFront && activeFront.sides[0]?.pivot.visible) {
    const lenScale = (NIPPLE_LENGTHS[currentOpts?.nippleLength] ?? NIPPLE_LENGTHS.medium) / 0.0064;
    const bSize = getFigureSize("front");
    const nipProp = THREE.MathUtils.lerp(0.82, 1.14, THREE.MathUtils.clamp((bSize - 0.35) / 1.40, 0, 1));
    const w = 2 * Math.PI * NIPPLE_HZ;
    const w2 = w * w;
    const damp = 2 * NIPPLE_DAMP * w;

    for (const side of activeFront.sides) {
      // Compensate non-uniform breast bone scale so 3D nipples stay round & flush at every breast size (35%..175%)
      const parentScale = side.tipBone?.parent?.scale;
      if (parentScale) {
        const pq = side.pivot.quaternion;
        _axVec.set(1, 0, 0).applyQuaternion(pq);
        const lenX = Math.max(0.25, Math.hypot(_axVec.x * parentScale.x, _axVec.y * parentScale.y, _axVec.z * parentScale.z));
        _axVec.set(0, 1, 0).applyQuaternion(pq);
        const lenY = Math.max(0.25, Math.hypot(_axVec.x * parentScale.x, _axVec.y * parentScale.y, _axVec.z * parentScale.z));
        _axVec.set(0, 0, 1).applyQuaternion(pq);
        const lenZ = Math.max(0.25, Math.hypot(_axVec.x * parentScale.x, _axVec.y * parentScale.y, _axVec.z * parentScale.z));
        side.mesh.scale.set(nipProp / lenX, nipProp / lenY, nipProp / lenZ);
      }

      side.pivot.getWorldPosition(_worldPos);
      if (!side.initialized) {
        side.prevWorld.copy(_worldPos);
        side.prevVel.set(0, 0, 0);
        side.initialized = true;
        continue;
      }

      _vel.subVectors(_worldPos, side.prevWorld).divideScalar(dt);
      _accel.subVectors(_vel, side.prevVel).divideScalar(dt).clampLength(0, 45);
      side.prevWorld.copy(_worldPos);
      side.prevVel.copy(_vel);

      side.pivot.getWorldQuaternion(_invQuat).invert();
      _localAccel.copy(_accel).applyQuaternion(_invQuat);

      const gain = NIPPLE_ACCEL_GAIN * (0.55 + 0.55 * lenScale);
      const ax = -_localAccel.x * gain * w2 - w2 * side.bend.x - damp * side.bendVel.x;
      const az = -_localAccel.z * gain * w2 - w2 * side.bend.y - damp * side.bendVel.y;
      side.bendVel.x += ax * dt;
      side.bendVel.y += az * dt;
      side.bend.x += side.bendVel.x * dt;
      side.bend.y += side.bendVel.y * dt;

      const maxB = NIPPLE_MAX_BEND * (0.5 + 0.65 * lenScale);
      const bLen = side.bend.length();
      if (bLen > maxB) {
        side.bend.multiplyScalar(maxB / bLen);
        side.bendVel.multiplyScalar(0.5);
      }

      const aStretch = -_localAccel.y * 0.012 * w2 - (w2 * 1.4) * side.stretch - (damp * 1.3) * side.stretchVel;
      side.stretchVel += aStretch * dt;
      side.stretch = THREE.MathUtils.clamp(side.stretch + side.stretchVel * dt, -0.14, 0.18);

      const u = side.mat.userData.anatomyUniforms;
      if (u) {
        u.uBend.value.copy(side.bend);
        u.uStretch.value = side.stretch;
      }
    }
  }

  if (activeRear && springs.length >= 2) {
    const avgY = (springs[0].x.y + springs[1].x.y) * 0.5;
    const avgX = (springs[0].x.x + springs[1].x.x) * 0.5;
    const avgVy = (springs[0].v.y + springs[1].v.y) * 0.5;
    const avgVx = (springs[0].v.x + springs[1].v.x) * 0.5;

    if (activeRear.group.visible) {
      const spread = Math.max(0, (springs[0].x.x - springs[1].x.x) * 0.5);
      activeRear.group.position.set(
        activeRear.basePos.x + avgX * 0.16,
        activeRear.basePos.y + avgY * 0.18,
        activeRear.basePos.z
      );
      activeRear.group.scale.set(1.0 + THREE.MathUtils.clamp(spread * 3.5, -0.05, 0.12), 1.0, 1.0);
    }

    if (activeRear.tailPivot?.visible || activeRear.devilPivot?.visible) {
      const tw = 2 * Math.PI * 5.8;
      const tw2 = tw * tw;
      const tdamp = 2 * 0.22 * tw;
      const tx = avgX * 1.15;
      const ty = avgY * 1.15;
      const ax = (tx - activeRear.tailOff.x) * tw2 + avgVx * 14.0 - tdamp * activeRear.tailVel.x;
      const ay = (ty - activeRear.tailOff.y) * tw2 + avgVy * 14.0 - tdamp * activeRear.tailVel.y;
      activeRear.tailVel.x += ax * dt;
      activeRear.tailVel.y += ay * dt;
      activeRear.tailOff.x = THREE.MathUtils.clamp(activeRear.tailOff.x + activeRear.tailVel.x * dt, -0.024, 0.024);
      activeRear.tailOff.y = THREE.MathUtils.clamp(activeRear.tailOff.y + activeRear.tailVel.y * dt, -0.024, 0.024);
      if (activeRear.tailPivot?.visible) {
        activeRear.tailPivot.position.set(
          activeRear.tailBasePos.x + activeRear.tailOff.x,
          activeRear.tailBasePos.y + activeRear.tailOff.y,
          activeRear.tailBasePos.z
        );
        activeRear.tailPivot.rotation.set(
          -activeRear.tailOff.y * 12.0,
          activeRear.tailOff.x * 12.0,
          0
        );
      }
      if (activeRear.devilPivot?.visible) {
        const swish = Math.sin(performance.now() * 0.0026) * 0.18;
        activeRear.devilPivot.position.set(
          activeRear.devilBasePos.x + activeRear.tailOff.x * 0.9,
          activeRear.devilBasePos.y + activeRear.tailOff.y * 0.9,
          activeRear.devilBasePos.z
        );
        activeRear.devilPivot.rotation.set(
          -activeRear.tailOff.y * 10.0,
          activeRear.tailOff.x * 14.0 + swish,
          swish * 0.65
        );
      }
    }
  }
}
