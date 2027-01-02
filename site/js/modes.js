// Booboink Universal Edition · micv389 · v2.9.10 — Fork von SlimeCodex/Booboink (MIT)
// Shader look modes: Studio and the eight extra visual filters, directly selectable from Settings.
import * as THREE from "three";
import { swingBell } from "./christmas.js";
import { studioMap } from "./finishes.js";
import { enableHeat, heat, heatScale, updateHeat } from "./heat.js";
import { film, warmth } from "./imaging.js";
import { detailUniforms, noiseMap, surface } from "./look.js";
import { morphUniforms } from "./morph.js";
import { pokeUniforms, springs } from "./physics.js";
import { fragmentShader, vertexShader } from "./shaders.js";
import { fade, thermalCamera } from "./stage.js";
import { strainGeometry } from "./strain.js";
import { optionLabel } from "./i18n.js";

export const LOOKS = [
  ["STUDIO", ""],
  ["THERMAL", "#210f46"],
  ["MESH", "#37404b"],
  ["XRAY", "#020608"],
  ["METAL", "#454955"],
  ["BUBBLE", "#09091a"],
  ["JELLY", "#6b1225"],
  ["STRESS", "#273344"],
  ["TOUCH", "#172631"],
];
const MODE = Object.fromEntries(LOOKS.map(([name], i) => [name, i]));
const word = (mode) => LOOKS[mode][0].toLowerCase();
const HOT_SPEED = 0.45, WARM_RATE = 6, COOL_RATE = 1.2, FLASH_RATE = 5, SOFT_FLASH = 0.76;
const MM_PER_M = 1000;
const views = new WeakMap();
let view, parts, studioLights, modeChangeHandler = null;

const uniforms = {
  uFade: fade, uMode: { value: MODE.STUDIO }, uTime: { value: 0 },
  uSpeed: { value: new THREE.Vector2() }, uFlash: { value: 0 }, uMotion: { value: 0 }, uClearShade: { value: 0 },
  uHeat: { value: heat }, uHeatScale: heatScale,
  uMap: { value: null }, uNoise: { value: null }, mapScale: { value: 1 },
  uAreolaCenter: morphUniforms.uAreolaCenter,
  uNippleShape: detailUniforms.uNippleShape,
  uNippleCutGain: detailUniforms.uNippleCutGain,
  ...pokeUniforms,
};

function filter({ fabric, cup, lift }, isFront = false) {
  return new THREE.ShaderMaterial({
    vertexShader, fragmentShader, defines: MODE, toneMapped: false,
    uniforms: { ...uniforms, uCloth: { value: fabric }, uCup: { value: cup }, uLift: { value: lift }, uNippleFilter: { value: (isFront && cup) ? 1.0 : 0.0 } },
  });
}

export function setClearShade(clear) {
  uniforms.uClearShade.value = clear ? 1.0 : 0.0;
}

export function onModeChange(fn) {
  modeChangeHandler = fn;
}

export function isStudioMode() {
  return uniforms.uMode.value === MODE.STUDIO;
}

export function getLookMode() {
  return uniforms.uMode.value;
}

export function getLookLabels() {
  return LOOKS.map(([name], index) => { const key = name.toLowerCase(); return { index, key, label: optionLabel("look", key, name) }; });
}

export function enableLooks(model, figure) {
  if (!views.has(model)) {
    const meshes = [];
    model.traverse((mesh) => {
      if (!mesh.isMesh || mesh.userData?.isAnatomy) return;
      meshes.push({ mesh, surface: surface(mesh), geometry: mesh.geometry, studio: mesh.material });
    });
    views.set(model, { meshes, figure });
  }
  view = views.get(model);
  uniforms.mapScale.value = MM_PER_M / figure.film;
  parts = view.meshes;
  show(uniforms.uMode.value);
}

export function updateStudioMaterials(model, materialFactory) {
  const entry = views.get(model);
  if (!entry) return;
  const studio = uniforms.uMode.value === MODE.STUDIO;
  for (const part of entry.meshes) {
    const oldMat = part.studio;
    const nextMat = materialFactory(part.mesh);
    part.studio = nextMat;
    if (studio && entry === view) {
      part.mesh.material = nextMat;
    }
    if (oldMat && oldMat !== nextMat) oldMat.dispose?.();
  }
}

export function restoreStudio() {
  if (!parts) return;
  for (const { mesh, geometry, studio } of parts) {
    mesh.geometry = geometry;
    mesh.material = studio;
    mesh.castShadow = mesh.receiveShadow = true;
  }
}

export function setLookMode(mode) {
  if (!view || !parts) return;
  const clamped = ((mode % LOOKS.length) + LOOKS.length) % LOOKS.length;
  show(clamped);
}

function show(mode) {
  const glow = LOOKS[mode][1];
  const studio = mode === MODE.STUDIO;
  uniforms.uMode.value = mode;
  uniforms.uFlash.value = 0;
  uniforms.uMotion.value = 0;
  uniforms.uSpeed.value.set(0, 0);
  const thermal = mode === MODE.THERMAL;
  thermalCamera(thermal);
  enableHeat(thermal || mode === MODE.TOUCH, thermal, view.figure.heat);
  if (!studio) uniforms.uNoise.value = noiseMap();
  if (thermal || mode === MODE.XRAY) {
    const { figure } = view;
    uniforms.uMap.value = thermal ? (view.temperature ??= warmth(figure)) : (view.radiograph ??= film(figure));
  } else if (mode === MODE.METAL || mode === MODE.BUBBLE || mode === MODE.JELLY) {
    uniforms.uMap.value = studioLights ??= studioMap();
  }
  if (studio) {
    restoreStudio();
    swingBell(0);
  } else for (const part of parts) {
    const { mesh, geometry } = part;
    if (mode === MODE.MESH) mesh.geometry = part.triangles ??= geometry.toNonIndexed();
    else if (mode === MODE.STRESS) mesh.geometry = part.strain ??= strainGeometry(geometry);
    else mesh.geometry = geometry;
    mesh.material = part.filter ??= filter(part.surface, view?.figure?.anatomy === "chest");
    mesh.castShadow = mesh.receiveShadow = false;
  }
  document.body.style.setProperty("--glow", glow);
  document.body.classList.toggle("filtered", !studio);
  modeChangeHandler?.(mode, studio);
}

export function invalidateLookGeometryCache(model) {
  const entry = views.get(model);
  if (!entry) return;
  for (const part of entry.meshes) {
    const curGeo = part.mesh?.geometry;
    if (curGeo && curGeo !== part.triangles && curGeo !== part.strain && curGeo !== part.geometry) {
      part.geometry = curGeo;
    }
    if (part.triangles) { part.triangles.dispose?.(); part.triangles = null; }
    if (part.strain) { part.strain.dispose?.(); part.strain = null; }
  }
  if (entry === view && uniforms.uMode.value !== MODE.STUDIO) {
    show(uniforms.uMode.value);
  }
}

export function flash(hard) {
  if (uniforms.uMode.value === MODE.THERMAL) uniforms.uFlash.value = hard ? 1 : SOFT_FLASH;
}

export function updateLook(dt) {
  const mode = uniforms.uMode.value;
  if (mode === MODE.STUDIO || !parts?.length) return;
  uniforms.uTime.value += dt;
  if (mode === MODE.METAL && springs.length >= 2) {
    const moving = Math.min(1, (springs[0].v.length() + springs[1].v.length()) / HOT_SPEED);
    uniforms.uMotion.value = THREE.MathUtils.damp(uniforms.uMotion.value, moving, WARM_RATE, dt);
  }
  if (mode === MODE.THERMAL) {
    uniforms.uFlash.value *= Math.exp(-FLASH_RATE * dt);
    const speed = uniforms.uSpeed.value;
    for (let i = 0; i < springs.length; i++) {
      const current = speed.getComponent(i), target = Math.min(1, springs[i].v.length() / HOT_SPEED);
      speed.setComponent(i, THREE.MathUtils.damp(current, target, target > current ? WARM_RATE : COOL_RATE, dt));
    }
  }
  updateHeat(dt, parts);
}
