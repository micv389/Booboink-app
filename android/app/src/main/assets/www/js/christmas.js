// The festive outfit's ornaments: the fur trim, and a bell whose shell and clapper swing.
import * as THREE from "three";
import { KNOT_SECTIONS } from "./cloth.js";
import { fur } from "./fur.js";
import { pullOn } from "./input.js";
import { surface } from "./look.js";
import { nearestVertex } from "./shared.js";
import { OFF, camera } from "./stage.js";

const STEP_HZ = 180, MAX_FORCE = 55;
const SHELL_LENGTH = 0.012, CLAPPER_LENGTH = 0.0181, RIM_DEPTH = 0.0167, RIM_RADIUS = 0.0096;
const CONTACT = Math.cos(0.14), RELEASE = Math.cos(0.10), MIN_STRIKE = 2.2, FRICTION = 0.10;
const SHELL_DRAG = 6, CLAPPER_DRAG = 2.5;
const SEGMENTS = 36, CENTER = 0.003, CORD_RADIUS = 0.0021;
const WIRE = 0.00077, LOOP_RADIUS = CORD_RADIUS + WIRE + 0.00008, LOOP_WIDTH = 0.0028;
// One less than TAIL_RINGS in model/booboink/booty.py.
const TAIL_SEGMENTS = 27;
const BRASS = { color: 0xffbc44, vertexColors: true, metalness: 0.86, roughness: 0.26, envMapIntensity: 2.8 };
// The last points of PROFILE are the hollow underside, drawn this dark.
const HOLLOW_POINTS = 4, HOLLOW_SHADE = 0.12;
const WIRE_SEGMENTS = 16, CLAPPER_RADIUS = 0.00235, CLAPPER_SEGMENTS = [20, 12];
// A bell hanging dead straight toward the viewer gets this push to pick a side.
const DEAD_STRAIGHT = 0.99999, DEAD_STILL = 1e-8, DEAD_PUSH = 0.1;
// With the pull nearly straight into the screen the bell starts leaning down the screen by this much.
const LEVEL_PULL = 0.2, LEVEL_LEAN = 0.01;
// How far the shell may lean back into the body and forward off it, the slope of the cord it rides over and how far
// it may tip across it.
const BACK_LIMITS = [-0.7, 0.5], CORD_SLOPE = 2, CORD_LIMIT = -0.38;
// Radius and height of the flared brass shell in mm, including the rolled lip and hollow underside.
const PROFILE = [
  [0, 1.0], [0.72, 0.78], [1.03, 0.4], [1.1, 0], [1.03, -0.4], [0.78, -0.83],
  [0.77, -3.55], [0.9, -4.05], [1.3, -4.38], [1.8, -4.5], [2.3, -4.9], [2.4, -5.5], [3.8, -5.9], [5, -6.9],
  [5.8, -8.5], [6.1, -10.7], [6.5, -12.5], [7.25, -14.2], [7.8, -14.7],
  [7.5, -15.1], [8.4, -15.9], [9.2, -16.2], [9.6, -16.7], [9.4, -17.3],
  [8.8, -17.6], [8.3, -17.1], [7.8, -16.7], [4, -12], [0, -12],
];
export const ornaments = new THREE.Group();
const pivot = new THREE.Vector3(), point = new THREE.Vector3(), samples = [];
const cord = new THREE.Vector3(), front = new THREE.Vector3(0, 0, 1), side = new THREE.Vector3();
const force = new THREE.Vector3(), velocity = new THREE.Vector3(), previous = new THREE.Vector3();
const shell = new THREE.Vector3(), tongue = new THREE.Vector3();
const spin = new THREE.Vector3(), swing = new THREE.Vector3();
const normal = new THREE.Vector3(), basis = new THREE.Matrix4();
const contactPlane = new THREE.Vector3(), bounds = new THREE.Box3(), neck = [];
const trims = new WeakMap();
// tail is the loose end the bell hangs from, or 0 when it hangs from the middle of the tie between two cups.
let tie, tail, skin, support, loop, bell, clapper, lift, touching = false;

function makeBell() {
  const geometry = new THREE.LatheGeometry(PROFILE.map(([r, y]) => new THREE.Vector2(r, y)).reverse(), SEGMENTS);
  const colors = [];
  for (let i = 0; i < geometry.attributes.position.count; i++) {
    const shade = i % PROFILE.length < HOLLOW_POINTS ? HOLLOW_SHADE : 1;
    colors.push(shade, shade, shade);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.scale(0.001, 0.001, 0.001);
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial(BRASS));
  mesh.name = "bell";
  mesh.castShadow = true;
  return mesh;
}

function makePendant() {
  bell = makeBell();
  const brass = bell.material.clone();
  brass.vertexColors = false;
  const ring = new THREE.TorusGeometry(LOOP_RADIUS, WIRE, WIRE_SEGMENTS, SEGMENTS).scale(1, 1, LOOP_WIDTH / (2 * WIRE));
  loop = new THREE.Mesh(ring, brass);
  loop.name = "bell_loop";
  loop.castShadow = true;
  clapper = new THREE.Mesh(new THREE.SphereGeometry(CLAPPER_RADIUS, ...CLAPPER_SEGMENTS), brass);
  clapper.name = "clapper";
}

// figure is the model's entry in figures.js: it says which pieces get fur and where the bell hangs.
export function dress(model, figure, includeBell = true) {
  if (!trims.has(model)) trims.set(model, fur(model, figure.fur));
  ornaments.clear();
  ornaments.add(...trims.get(model));
  if (!figure.bell) return;
  tie = model.getObjectByName(figure.bell.mesh);
  if (!tie?.geometry?.attributes?.position) return;
  tail = figure.bell.tail;
  lift = surface(tie).lift;
  skin = model.getObjectByName("body");
  const { position, uv1 } = tie.geometry.attributes;
  samples.length = neck.length = 0;
  for (let i = 0; i < position.count; i++) {
    if (!tail) {
      if (Math.abs(position.getX(i)) < CENTER) samples.push(i);
    } else if (uv1?.getX(i) === tail) {
      // The ring straddles the last two narrow sections before the stopper knot.
      const fromTip = Math.round((1 - uv1.getY(i)) * TAIL_SEGMENTS);
      if (fromTip === KNOT_SECTIONS + 1) samples.push(i);
      if (fromTip === KNOT_SECTIONS) neck.push(i);
    }
  }
  if (!includeBell) return;
  if (!samples.length || (tail && !neck.length)) return;
  if (!bell) makePendant();
  ornaments.add(loop, bell, clapper);
  anchor();
  support = nearestVertex(skin.geometry.attributes.position, pivot);
  contactPlane.copy(front);
  if (tail) contactPlane.fromBufferAttribute(skin.geometry.attributes.normal, support).normalize();
  swingBell(0);
}

function cordCentre(indices, target) {
  bounds.makeEmpty();
  for (const i of indices) bounds.expandByPoint(tie.getVertexPosition(i, point).applyMatrix4(tie.matrixWorld));
  return bounds.getCenter(target);
}

function anchor() {
  if (tail) {
    cordCentre(samples, pivot);
    cordCentre(neck, cord);
    pivot.lerp(cord, 0.5);
    cord.sub(pivot);
  } else {
    pivot.set(0, 0, 0);
    cord.set(0, 0, 0);
    for (const i of samples) {
      tie.getVertexPosition(i, point).applyMatrix4(tie.matrixWorld);
      pivot.add(point);
      cord.addScaledVector(point, Math.sign(tie.geometry.attributes.position.getX(i)));
    }
    pivot.multiplyScalar(1 / samples.length);
  }
  // The cord shader lifts depth alone. Move the loop along the same sightline to keep it centred.
  loop.position.copy(pivot);
  if (!OFF.has("shader")) loop.position.lerp(camera.position, lift / (camera.position.z - pivot.z));
  normal.copy(cord).normalize();
  loop.quaternion.setFromUnitVectors(front, normal);
  side.copy(front).addScaledVector(normal, -normal.z).normalize();
  bell.position.copy(loop.position).addScaledVector(side, LOOP_RADIUS);
  if (tail) {
    pivot.copy(bell.position);
    cord.copy(normal);
  } else {
    pivot.z += lift + CORD_RADIUS;
    cord.z = 0;
    cord.normalize();
    side.copy(front);
  }
}

function advance(axis, rate, length, drag, h) {
  rate.addScaledVector(force, h / length).multiplyScalar(1 - drag * h);
  // If gravity reverses, the loop rolls over the cord on the free side of the fabric.
  const pull = axis.x * force.x + axis.y * force.y;
  if (pull < 0 && axis.z <= 0) rate.z -= pull * (1 - axis.z) * h / length;
  rate.addScaledVector(axis, -rate.dot(axis));
  if (axis.z > DEAD_STRAIGHT && force.z < 0 && rate.lengthSq() < DEAD_STILL) rate.y -= DEAD_PUSH;
  axis.addScaledVector(rate, h).normalize();
  rate.addScaledVector(axis, -rate.dot(axis));
}

// Keep the bob on its sphere and cancel only the speed into the moving contact.
function constrain(axis, rate, plane, limit, motion = null) {
  const dot = axis.dot(plane);
  if (dot >= limit) return 0;
  axis.addScaledVector(plane, -dot);
  if (axis.lengthSq() < 1e-10) axis.set(0, -1, 0);
  const radius = Math.sqrt(1 - limit * limit);
  axis.setLength(radius).addScaledVector(plane, limit);
  normal.copy(plane).addScaledVector(axis, -limit).divideScalar(radius);
  rate.addScaledVector(axis, -rate.dot(axis));
  const impact = -rate.dot(normal) - (motion ? axis.dot(motion) / radius : 0);
  if (impact > 0) rate.addScaledVector(normal, impact);
  return impact;
}

export function swingBell(dt) {
  if (!bell?.parent) return 0;
  anchor();
  pullOn(force);
  if (dt > 0) {
    point.subVectors(pivot, previous).divideScalar(dt);
    force.addScaledVector(velocity, 1 / dt).addScaledVector(point, -1 / dt).clampLength(0, MAX_FORCE);
    velocity.copy(point);
  } else {
    velocity.set(0, 0, 0);
    spin.set(0, 0, 0);
    swing.set(0, 0, 0);
    shell.copy(force);
    if (Math.hypot(shell.x, shell.y) < LEVEL_PULL && shell.z <= 0) shell.set(0, -LEVEL_LEAN, shell.z);
    shell.normalize();
    tongue.copy(shell);
    touching = true;
  }
  previous.copy(pivot);
  skin.getVertexPosition(support, point).applyMatrix4(skin.matrixWorld);
  const distance = point.sub(pivot).dot(contactPlane);
  const back = THREE.MathUtils.clamp((distance + RIM_RADIUS) / RIM_DEPTH, ...BACK_LIMITS);
  const steps = Math.max(1, Math.ceil(dt * STEP_HZ)), h = dt / steps;
  let strike = 0;
  for (let i = 0; i < steps; i++) {
    advance(shell, spin, SHELL_LENGTH, SHELL_DRAG, h);
    advance(tongue, swing, CLAPPER_LENGTH, CLAPPER_DRAG, h);
    const pressure = constrain(shell, spin, contactPlane, back);
    if (pressure > 0) spin.setLength(Math.max(0, spin.length() - FRICTION * pressure));
    // The rim rides over the cord on either side of the hanging loop.
    point.copy(side).addScaledVector(cord, shell.dot(cord) > 0 ? -CORD_SLOPE : CORD_SLOPE);
    constrain(shell, spin, point.normalize(), CORD_LIMIT);
    if (tail) constrain(shell, spin, side, 0);
    // Pressure against the rim is one contact until the clapper pulls away.
    const hit = constrain(tongue, swing, shell, CONTACT, spin);
    if (hit > 0) {
      if (!touching) strike = Math.max(strike, hit);
      touching = true;
    } else if (tongue.dot(shell) > RELEASE) touching = false;
  }
  clapper.position.copy(bell.position).addScaledVector(tongue, CLAPPER_LENGTH);
  normal.crossVectors(shell, cord).normalize();
  point.crossVectors(normal, shell);
  bell.quaternion.setFromRotationMatrix(basis.makeBasis(point, side.copy(shell).negate(), normal));
  return dt && strike > MIN_STRIKE ? strike : 0;
}
