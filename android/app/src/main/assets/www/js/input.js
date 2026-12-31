// Booboink Universal Edition · micv389 · v2.0.0 — Fork von SlimeCodex/Booboink (MIT)
// What moves the springs: the motion sensor (native Android bridge or WebView devicemotion) and fingers dragging.
import * as THREE from "three";
import { drive, nudge, springs } from "./physics.js";
import { GRAVITY } from "./shared.js";
import { camera, metresPerPixel, view } from "./stage.js";

const SHAKE_GAIN = 1.5, TILT_GAIN = 0.35, GRAVITY_BLEND = 0.04;
const DRAG_GAIN = 6.0, DRAG_MEMORY_MS = 1000;
let grip = { reach: 0, top: Infinity };
const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent);

export const sensor = { raw: 0, good: 0, permission: "ready", felt: new THREE.Vector3() };

const felt = sensor.felt, gravity = new THREE.Vector3(), point = new THREE.Vector3();
let nativeActive = false;
let sensitivity = 1.0;

export function setSensitivity(mult) {
  sensitivity = THREE.MathUtils.clamp(Number(mult) || 1.0, 0.3, 2.5);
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
let draggedAt = -Infinity, sweep;

export function resetGrip(figureGrip) {
  held.clear();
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
  let best = null, reach = grip.reach / metresPerPixel;
  for (const s of springs) {
    s.bone.getWorldPosition(point).project(camera);
    const d = Math.hypot((point.x * 0.5 + 0.5) * innerWidth - x, (0.5 - point.y * 0.5) * innerHeight - y);
    if (d < reach) [best, reach] = [s, d];
  }
  return best;
}

addEventListener("pointerdown", (e) => {
  if (e.target.closest?.("button, a, input, label, dialog, #settings-sheet, #settings-backdrop, #gear-btn, #bottom-bar, #counters, #update-toast, summary")) return;
  held.set(e.pointerId, { spring: springAt(e.clientX, e.clientY), x: e.clientX, y: e.clientY });
});
for (const type of ["pointerup", "pointercancel"]) addEventListener(type, (e) => held.delete(e.pointerId));
addEventListener("pointermove", (e) => {
  const finger = held.get(e.pointerId);
  if (!finger) return;
  if (finger.spring) {
    draggedAt = performance.now();
    const gain = metresPerPixel * DRAG_GAIN;
    nudge(finger.spring, (e.clientX - finger.x) * gain, (finger.y - e.clientY) * gain);
  }
  sweep?.(e.pointerId, finger.x, finger.y, e.clientX, e.clientY);
  finger.x = e.clientX;
  finger.y = e.clientY;
});
