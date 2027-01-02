// Booboink Universal Edition · micv389 · v2.9.3 — Fork von SlimeCodex/Booboink (MIT)
// Motion sensor, hybrid elastic grab-hold-release + lively fast-swipe dragging, and 2-finger 3D soft-poke denting.
import * as THREE from "three";
import {
  clearPokes, drive, getFigureSize, holdSpring, nudge, pokeSpring,
  releaseAllHolds, releaseHold, releasePoke, setPoke, springs,
} from "./physics.js";
import { GRAVITY } from "./shared.js";
import { camera, metresPerPixel, view } from "./stage.js";

const SHAKE_GAIN = 1.5, TILT_GAIN = 0.35, GRAVITY_BLEND = 0.04;
const DRAG_GAIN = 5.4, DRAG_MEMORY_MS = 1000;
const UI_IGNORE = "button, a, input, select, label, dialog, summary, #settings-sheet, #settings-backdrop, #gear-btn, #btn-screenshot, #snap-toast, #season-ribbon, #stage-actions, #top-right-bar, #online-toggle-btn, #bottom-dock, #bottom-bar, #social-controls, #quick-controls, #counters, #season-ribbon, #race-bar, #race-tooltip, #update-toast, #download-banner, #btn-web-downloads, #btn-fullscreen, #btn-rear-display, #download-modal, #download-modal-backdrop, #xxx-modal, #xxx-modal-backdrop, #rear-setup-modal, #share-modal, #snap-share-bar";

let grip = { reach: 0, top: Infinity };
let activeModel = null, activeBody = null;
const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent);

export const sensor = { raw: 0, good: 0, permission: "ready", felt: new THREE.Vector3() };

const felt = sensor.felt, gravity = new THREE.Vector3(), point = new THREE.Vector3();
const raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2();
const hitLocal = new THREE.Vector3(), hitNorm = new THREE.Vector3();
const invModelMat = new THREE.Matrix4(), normalMat3 = new THREE.Matrix3();
let nativeActive = false;
let sensitivity = 1.0;

export function setSensitivity(mult) {
  sensitivity = THREE.MathUtils.clamp(Number(mult) || 1.0, 0.3, 2.5);
}

export function setInputModel(model) {
  activeModel = model;
  activeBody = model?.getObjectByName("shorts") ?? model?.getObjectByName("body") ?? null;
  if (activeBody) {
    if (!activeBody.boundingSphere) activeBody.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0.08), 0.55);
    else activeBody.boundingSphere.radius = Math.max(activeBody.boundingSphere.radius, 0.55);
    if (!activeBody.boundingBox) activeBody.boundingBox = new THREE.Box3(new THREE.Vector3(-0.45, -0.45, -0.25), new THREE.Vector3(0.45, 0.45, 0.45));
    else activeBody.boundingBox.expandByScalar(0.25);
  }
  clearPokes();
  releaseAllHolds();
}

const pull = new URLSearchParams(location.search).get("pull");
if (pull) drive.fromArray(pull.split(",").map(Number));

function applyAccel(axRaw, ayRaw, azRaw, sign) {
  sensor.raw++;
  if (axRaw === null || Number.isNaN(axRaw)) return;
  sensor.good++;
  const a = THREE.MathUtils.degToRad(screen.orientation?.angle ?? 0);
  const c = Math.cos(a), sn = Math.sin(a);
  const ax = axRaw * sign, ay = ayRaw * sign;
  felt.set(ax * c - ay * sn, ax * sn + ay * c, azRaw * sign);
  if (gravity.lengthSq() === 0) gravity.copy(felt);
  gravity.lerp(felt, GRAVITY_BLEND);
  drive.copy(gravity).sub(felt).multiplyScalar(SHAKE_GAIN * sensitivity);
  drive.x -= gravity.x * TILT_GAIN * sensitivity;
  drive.y -= (gravity.y - GRAVITY) * TILT_GAIN * sensitivity;
  drive.z -= gravity.z * TILT_GAIN * sensitivity;
}

window.__nativeAccel = (x, y, z) => {
  nativeActive = true;
  sensor.permission = "native";
  applyAccel(x, y, z, 1);
};

addEventListener("devicemotion", (e) => {
  if (nativeActive) return;
  const g = e.accelerationIncludingGravity;
  if (!g || g.x === null) {
    sensor.raw++;
    return;
  }
  applyAccel(g.x, g.y, g.z, IOS ? -1 : 1);
});

addEventListener("click", (e) => {
  if (e.target.closest?.("a")) return;
  if (!nativeActive && typeof DeviceMotionEvent !== "undefined" && DeviceMotionEvent.requestPermission) {
    DeviceMotionEvent.requestPermission().then(
      (answer) => { sensor.permission = answer; },
      (err) => { sensor.permission = "error " + err.message; });
  }
});

const held = new Map();
const slotOwner = [null, null];
let draggedAt = -Infinity, sweep;

export function resetGrip(figureGrip) {
  held.clear();
  slotOwner[0] = null;
  slotOwner[1] = null;
  clearPokes();
  releaseAllHolds();
  draggedAt = -Infinity;
  grip = figureGrip;
}

export function pullOn(target) {
  if (sensor.good) return target.copy(felt).negate();
  return target.set(drive.x, drive.y - GRAVITY, drive.z);
}

export function onDrag(fn) {
  sweep = fn;
}

export function dragging() {
  return performance.now() - draggedAt < DRAG_MEMORY_MS;
}

function springAt(x, y) {
  if ((innerHeight / 2 - y) * metresPerPixel + view.centre.y >= grip.top) return null;
  const sz = getFigureSize();
  const reachMult = THREE.MathUtils.clamp(0.80 + 0.28 * sz, 0.82, 1.35);
  let best = null, reach = (grip.reach * reachMult) / metresPerPixel;
  for (const s of springs) {
    s.bone.getWorldPosition(point).project(camera);
    const d = Math.hypot((point.x * 0.5 + 0.5) * innerWidth - x, (0.5 - point.y * 0.5) * innerHeight - y);
    if (d < reach) [best, reach] = [s, d];
  }
  return best;
}

function raycastBody(clientX, clientY) {
  if (!activeModel || !activeBody) return null;
  ndc.set((clientX / innerWidth) * 2 - 1, -(clientY / innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObject(activeBody, false);
  if (!hits.length) return null;
  const hit = hits[0];
  invModelMat.copy(activeModel.matrixWorld).invert();
  hitLocal.copy(hit.point).applyMatrix4(invModelMat);
  if (hit.face?.normal) {
    normalMat3.getNormalMatrix(activeBody.matrixWorld);
    hitNorm.copy(hit.face.normal).applyMatrix3(normalMat3).normalize();
    normalMat3.getNormalMatrix(invModelMat);
    hitNorm.applyMatrix3(normalMat3).normalize();
  } else {
    hitNorm.set(0, 0, 1);
  }
  return { localPos: hitLocal, localNorm: hitNorm, worldPoint: hit.point };
}

function allocSlot(pointerId) {
  for (let i = 0; i < 2; i++) {
    if (slotOwner[i] === null) {
      slotOwner[i] = pointerId;
      return i;
    }
  }
  return -1;
}

function freeSlot(pointerId) {
  for (let i = 0; i < 2; i++) {
    if (slotOwner[i] === pointerId) {
      slotOwner[i] = null;
      releasePoke(i);
    }
  }
}

addEventListener("pointerdown", (e) => {
  if (e.target.closest?.(UI_IGNORE)) return;
  const spring = springAt(e.clientX, e.clientY);
  const slot = allocSlot(e.pointerId);
  const hit = raycastBody(e.clientX, e.clientY);
  if (slot >= 0 && hit) {
    setPoke(slot, hit.localPos, hit.localNorm, 1.0);
  }
  if (spring && hit) {
    pokeSpring(spring, hit.worldPoint, 0.85);
  }
  held.set(e.pointerId, {
    spring,
    slot,
    x: e.clientX,
    y: e.clientY,
    startX: e.clientX,
    startY: e.clientY,
    baseOffX: spring ? spring.x.x : 0,
    baseOffY: spring ? spring.x.y : 0,
    lastMoveAt: performance.now(),
    isHolding: false,
  });
});

for (const type of ["pointerup", "pointercancel"]) {
  addEventListener(type, (e) => {
    const finger = held.get(e.pointerId);
    if (finger?.spring) releaseHold(finger.spring);
    held.delete(e.pointerId);
    freeSlot(e.pointerId);
  });
}

addEventListener("pointermove", (e) => {
  const finger = held.get(e.pointerId);
  if (!finger) return;
  const now = performance.now();
  const dx = e.clientX - finger.x;
  const dy = e.clientY - finger.y;
  const dtMs = Math.max(4, now - finger.lastMoveAt);
  const speedPxPerSec = (Math.hypot(dx, dy) / dtMs) * 1000;

  if (finger.spring) {
    draggedAt = now;
    const totalDx = (e.clientX - finger.startX) * metresPerPixel;
    const totalDy = (finger.startY - e.clientY) * metresPerPixel;
    const totalDist = Math.hypot(totalDx, totalDy);

    if (speedPxPerSec > 1150) {
      if (finger.isHolding) {
        releaseHold(finger.spring);
        finger.isHolding = false;
      }
      const gain = metresPerPixel * DRAG_GAIN;
      nudge(finger.spring, dx * gain, -dy * gain);
    } else {
      if (totalDist > 0.0025 || finger.isHolding) {
        finger.isHolding = true;
        holdSpring(finger.spring, finger.baseOffX + totalDx * 0.92, finger.baseOffY + totalDy * 0.92);
      }
      const gain = metresPerPixel * (DRAG_GAIN * 0.35);
      nudge(finger.spring, dx * gain, -dy * gain);
    }
  }

  if (finger.slot >= 0) {
    const hit = raycastBody(e.clientX, e.clientY);
    if (hit) {
      const speedPx = Math.hypot(dx, dy);
      const intensity = THREE.MathUtils.clamp(1.0 - speedPx * 0.014, 0.55, 1.0);
      setPoke(finger.slot, hit.localPos, hit.localNorm, intensity);
    } else {
      releasePoke(finger.slot);
    }
  }
  sweep?.(e.pointerId, finger.x, finger.y, e.clientX, e.clientY);
  finger.x = e.clientX;
  finger.y = e.clientY;
  finger.lastMoveAt = now;
});
