// Snow of the festive outfit: it falls, follows tilt, shake and drags, settles on the figure and is lifted by a jiggle.
import * as THREE from "three";
import { onDrag, pullOn } from "./input.js";
import { GRAVITY, nearer } from "./shared.js";
import { FADE_W, camera, fadeHeight, metresPerPixel, quality, renderer, view } from "./stage.js";
import { carry, contact, makeSurface, poseSurface, settleOnMesh } from "./snowSurface.js";

const DENSITY = [1800, 1550, 1250, 960], MAX_FLAKES = 560;
const BACK = 0.069, FRONT = 0.305, MARGIN = 1.09, DEPTH_FADE = 0.023;
const SIZE_MIN = 0.0018, SIZE_MAX = 0.0059;
const FALL = 0.055, DRAG_S = 0.36, FLUTTER = 0.012;
const SHAKE = 12, STEADY_S = 0.32, CALM_S = 1.15, CURRENT = 0.38, EDDY = 0.068, INERTIA = 0.065;
const BRUSH = 0.057, SWEEP = 0.65, LIFT = 0.035, GRIP = 44, MAX_SPEED = 1.1;
const LAND = 0.37, SLIDE = 0.19, RELEASE = 0.16, KICK = 0.29, CLEAR_S = 0.42, CONTACT = 0.012;
const COVER = 0.16, MELT_S = 23, LAND_WITHIN = 0.76, SETTLE = 0.23, JIGGLE = 0.62, SHED = 0.52;
const BANK = 0.78, LAUNCH = 0.98, DUSTING = 0.16;
const WAKE_MIN = 0.34, WAKE_MAX = 0.88, BUILD = 0.56;
const SEGMENTS = 8, TURN_RATE = 14;
// The cap of a settled flake: the height of its peak, then the radius and height of its shoulder, in flake radii.
const CAP = { peak: 0.25, shoulder: [0.52, 0.085] };
// A flake's weight is drawn from this range, plus this much for the largest size.
const WEIGHT = [0.64, 1.16, 0.24];
// The first snow lies within this half width and height of the figure in metres, already this share of MELT_S old.
const DUST_AREA = [0.15, 0.08], DUST_AGE = 0.6;
// A brushed flake also moves this much toward the viewer.
const BRUSH_OUT = 0.36;
// A flake that leaves the skin keeps CARRY of the skin's motion and is kicked off: gently when it only slid, else by
// KICK times a draw from KICK_RANGE, with shares of the kick going up and toward the viewer.
const CARRY = 0.7, SLIP_KICK = 0.035, KICK_RANGE = [0.6, 1.5], KICK_UP = 0.55, KICK_OUT = 0.4;
const MELT_FADE_S = 2;
// Falling: how fast the flutter runs, its share and rate in depth, and how much a stir speeds the fall.
const FLUTTER_RATE = 1.3, FLUTTER_DEPTH = [0.55, 0.73], STIR_FALL = 0.6, STIR_MIN = 0.001;
// The rolling current drifts at these rates along x, y and z, and mixes this much of a second wave and of depth.
const EDDY_DRIFT = [1.7, 1.3, 1], EDDY_MIX = [0.5, 0.42];
// Sleeping snow is launched from the sides (up to the first share), top or bottom (to the second) or front and back,
// at LAUNCH times a draw from LAUNCH_RANGE, with a lift from LAUNCH_UP. A gust counts up to GUST_MAX times SHAKE.
const LAUNCH_SIDES = [0.5, 0.75], LAUNCH_RANGE = [0.48, 1], LAUNCH_UP = [0.08, 0.34], GUST_MAX = 2;
const { randFloat, smoothstep } = THREE.MathUtils;
const flakes = [], strokes = new Map();
const half = new THREE.Vector2(), pull = new THREE.Vector3(), steady = new THREE.Vector3(), gust = new THREE.Vector3();
const up = new THREE.Vector3(), motion = new THREE.Vector3(), water = new THREE.Vector3();
let time = 0, stir = 0, jolt = false, resting = 0;

// A shallow cap gives the snow a profile even when the slope is nearly edge-on.
function snowCap() {
  const geometry = new THREE.InstancedBufferGeometry();
  const points = [0, 0, CAP.peak], indices = [], [radius, height] = CAP.shoulder;
  for (let i = 0; i < SEGMENTS; i++) {
    const angle = 2 * Math.PI * i / SEGMENTS, x = Math.cos(angle), y = Math.sin(angle);
    points.push(x * radius, y * radius, height, x, y, 0);
    const a = 1 + i * 2, b = 1 + ((i + 1) % SEGMENTS) * 2;
    indices.push(0, a, b, a, a + 1, b, b, a + 1, b + 1);
  }
  geometry.setIndex(indices);
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  geometry.instanceCount = 0;
  return geometry;
}

const geometry = snowCap();
function attribute(name, width) {
  const data = new THREE.InstancedBufferAttribute(new Float32Array(MAX_FLAKES * width), width);
  geometry.setAttribute(name, data);
  return data.setUsage(THREE.DynamicDrawUsage);
}
const origin = attribute("origin", 3), detail = attribute("detail", 4), support = attribute("support", 4);
const uniforms = {
  pixels: { value: 1 }, clock: { value: 0 }, depth: { value: new THREE.Vector3(BACK, FRONT, DEPTH_FADE) },
};
const material = new THREE.ShaderMaterial({
  uniforms, transparent: true, depthWrite: false,
  vertexShader: `
    uniform float pixels, clock;
    uniform vec3 depth;
    attribute vec3 origin;
    attribute vec4 detail, support;
    varying vec4 shape;
    varying vec3 grainUV;
    varying float lighting;
    void main() {
      float z = origin.z, landed = detail.z;
      float focus = smoothstep(0.155, depth.y, z) * (1.0 - landed);
      float blur = focus * focus;
      float roll = clock * (1.2 + sin(detail.y) * 0.6) + detail.y;
      float angle = detail.y + (1.0 - landed) * sin(roll);
      vec3 flutter = normalize(vec3(sin(roll * 1.6), cos(roll * 1.3 + detail.y), 1.05 + blur));
      vec3 n = normalize(mix(flutter, support.xyz, landed));
      vec3 tangent = vec3(1.0, 0.0, 0.0) - n.x * vec3(n.xy / (1.0 + n.z), 1.0);
      vec3 across = cross(n, tangent);
      vec2 uv = mat2(cos(angle), sin(angle), -sin(angle), cos(angle)) * position.xy;
      float mpp = -(modelViewMatrix * vec4(origin, 1.0)).z / (projectionMatrix[1][1] * pixels);
      float width = detail.x / mpp;
      float radius = max(1.45 * mpp, detail.x * (0.9 + 1.1 * blur + 0.15 * landed));
      vec3 p = origin + radius * (uv.x * tangent + uv.y * across);
      p += n * (position.z * detail.x * landed);
      vec4 seen = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * seen;
      float lift = mix(0.002, support.w + 0.00012, landed);
      ${nearer("seen", "lift")}
      grainUV = vec3(position.xy, detail.y);
      lighting = dot(tangent * uv.x + across * uv.y, vec3(0.3, -0.6, 0.0));
      float light = mix(0.37 + 0.6 * flutter.z + 0.1 * cos(detail.y * 5.0), 1.0, landed);
      float ends = smoothstep(depth.x, depth.x + depth.z, z) * (1.0 - smoothstep(depth.y - depth.z, depth.y, z));
      float alpha = light * detail.w * mix(ends, 1.0, landed) * (1.0 - 0.73 * blur);
      shape = vec4(alpha * min(1.0, width / 1.8), blur, landed, smoothstep(2.0, 8.0, width));
    }`,
  fragmentShader: `
    varying vec4 shape;
    varying vec3 grainUV;
    varying float lighting;
    void main() {
      float blur = shape.y, landed = shape.z;
      vec2 q = grainUV.xy;
      vec2 grain = sin(11.0 * q + grainUV.z) * cos(7.0 * q.yx - grainUV.z);
      float r = length(q + 0.115 * shape.w * grain);
      float edge = mix(0.45, 0.2, shape.w);
      float powder = 1.0 - smoothstep(0.54 - edge, 0.57 + edge, r);
      float halo = 1.0 - smoothstep(0.0, 0.95, length(q));
      float mask = mix(powder, halo, 0.22 + 0.78 * blur);
      float shadow = landed * (1.0 - smoothstep(0.36, 0.88, length(q) - 0.24 * lighting));
      float shade = clamp(0.68 * r + lighting + 0.16 * grain.x, 0.0, 1.0);
      vec3 snow = mix(vec3(1.0), vec3(0.47, 0.62, 0.82), shade * (0.28 + 0.72 * landed));
      float opacity = max(mask, 0.5 * shadow);
      gl_FragColor = vec4(mix(vec3(0.09, 0.04, 0.06), snow, mask / max(opacity, 0.001)), shape.x * opacity);
      #include <colorspace_fragment>
    }`,
});
const snow = new THREE.Mesh(geometry, material);
snow.name = "snow";
snow.frustumCulled = false;
snow.renderOrder = 1;

function resize() {
  const scale = MARGIN * (camera.position.z - BACK) / (camera.position.z - view.centre.z);
  const w = view.half.x * scale, h = view.half.y * scale;
  const count = Math.min(MAX_FLAKES, Math.round(4 * view.half.x * view.half.y * DENSITY[quality]));
  if (w === half.x && h === half.y && count === flakes.length) return;
  const c = view.centre;
  for (const { p, face } of flakes) {
    if (face) continue;
    p.x = c.x + (p.x - c.x) * w / half.x;
    p.y = c.y + (p.y - c.y) * h / half.y;
  }
  half.set(w, h);
  while (flakes.length > count) if (flakes.pop().face) resting--;
  while (flakes.length < count) {
    const p = new THREE.Vector3(c.x + randFloat(-w, w), c.y + randFloat(-h, h), randFloat(BACK, FRONT));
    const size = SIZE_MIN + (SIZE_MAX - SIZE_MIN) * Math.random() ** 2;
    const weight = randFloat(WEIGHT[0], WEIGHT[1]) + WEIGHT[2] * size / SIZE_MAX;
    const wake = Math.random() < BANK ? randFloat(WAKE_MIN, WAKE_MAX) : 0;
    const speed = new THREE.Vector3(0, -FALL * weight, 0);
    const f = { p, size, weight, wake, speed, phase: randFloat(0, 2 * Math.PI), asleep: false,
                normal: new THREE.Vector3(0, 0, 1), lift: 0, face: null, age: 0, held: 0, alpha: 1 };
    flakes.push(f);
    if (wake && stir < SETTLE) {
      if (!time && Math.random() < DUSTING) {
        p.set(randFloat(-DUST_AREA[0], DUST_AREA[0]), randFloat(0, DUST_AREA[1]), BACK);
        land(f, true);
        f.age = randFloat(0, MELT_S * DUST_AGE);
      }
      f.asleep = !f.face;
    }
  }
}

// parts names the meshes the snow settles on.
export function startSnow(model, ornaments, parts) {
  // Settled flakes reference triangles on the previous model.
  flakes.length = resting = stir = time = geometry.instanceCount = 0;
  strokes.clear();
  jolt = false;
  makeSurface(model, parts);
  ornaments.add(snow);
  onDrag((id, x, y, endX, endY) => {
    if (!ornaments.visible) return;
    const stroke = strokes.get(id) ?? { x, y };
    stroke.endX = endX;
    stroke.endY = endY;
    strokes.set(id, stroke);
  });
}

export function shakeSnow() {
  if (snow.parent?.visible) jolt = true;
}

function free(f) {
  f.face = null;
  f.age = 0;
  resting--;
}

function brush({ x, y, endX, endY }, dt) {
  const dx = endX - x, dy = endY - y, length = Math.hypot(dx, dy);
  if (!length) return;
  const speed = Math.min(MAX_SPEED, length * metresPerPixel / dt);
  const eye = camera.position;
  const grip = dt * GRIP;
  for (const f of flakes) {
    if (f.asleep) continue;
    const scale = metresPerPixel * (eye.z - f.p.z) / (eye.z - view.centre.z);
    const px = (f.p.x - view.centre.x) / scale + innerWidth / 2 - x;
    const py = (view.centre.y - f.p.y) / scale + innerHeight / 2 - y;
    const t = THREE.MathUtils.clamp((px * dx + py * dy) / (length * length), 0, 1);
    const near = 1 - Math.hypot(px - t * dx, py - t * dy) * scale / BRUSH;
    if (near <= 0) continue;
    const push = near * speed * SWEEP;
    if (f.face) {
      if (push <= LIFT) continue;
      free(f);
    }
    water.set(dx / length, -dy / length, BRUSH_OUT).multiplyScalar(push);
    f.speed.lerp(water, 1 - Math.exp(-grip * near));
  }
}

function ride(f, dt) {
  const n = f.face.normal;
  motion.copy(f.p);
  carry(f);
  motion.subVectors(f.p, motion).divideScalar(dt);
  const slipped = n.dot(up) < SLIDE;
  if (jolt || stir > SHED || slipped || motion.length() > RELEASE * f.weight) {
    const kick = slipped && !jolt ? SLIP_KICK : KICK * randFloat(...KICK_RANGE);
    f.speed.copy(motion).multiplyScalar(CARRY).addScaledVector(n, kick).addScaledVector(up, kick * KICK_UP);
    f.speed.x += kick * Math.cos(f.phase);
    f.speed.z += kick * KICK_OUT;
    free(f);
    return;
  }
  f.alpha = 1 - smoothstep(f.age, MELT_S * f.weight, MELT_S * f.weight + MELT_FADE_S);
  if (f.alpha === 0) {
    free(f);
    f.held = 0;
    const axis = Math.abs(up.x) > Math.abs(up.y) ? "x" : "y";
    const top = Math.abs(up.z) > Math.abs(up[axis]) ? "z" : axis;
    refill(f, top, Math.sign(up[top]) || 1);
    f.speed.copy(steady).multiplyScalar(FALL * f.weight / GRAVITY);
  }
}

function flow(f, dt) {
  const { p, phase, weight, speed } = f;
  const flutter = phase + time * (FLUTTER_RATE + weight);
  water.copy(steady).multiplyScalar(FALL * (1 + STIR_FALL * stir) * weight / GRAVITY);
  water.x += FLUTTER * Math.sin(flutter);
  water.z += FLUTTER * FLUTTER_DEPTH[0] * Math.cos(flutter * FLUTTER_DEPTH[1]);
  // Neighbours turn together in a rolling current. Lighter flakes take longer to fall out of it.
  if (stir > STIR_MIN) {
    const [driftX, driftY, driftZ] = EDDY_DRIFT, [second, depth] = EDDY_MIX;
    const x = p.x / EDDY + time * driftX, y = p.y / EDDY - time * driftY, z = p.z / EDDY + time * driftZ;
    const swirl = CURRENT * stir / weight;
    water.x += swirl * (Math.sin(y) + second * Math.cos(z));
    water.y += swirl * (Math.cos(x) + second * Math.sin(z));
    water.z += swirl * depth * Math.sin(x - y);
  }
  speed.lerp(water, 1 - Math.exp(-dt * (1 + stir) / DRAG_S));
  speed.addScaledVector(gust, dt * INERTIA / weight).clampLength(0, MAX_SPEED);
  p.addScaledVector(speed, dt);
}

// Lift snow from several sides of the globe so a shake never sends up a single line.
function launch(f) {
  const source = Math.random();
  const axis = source < LAUNCH_SIDES[0] ? "x" : source < LAUNCH_SIDES[1] ? "y" : "z";
  let sign = 1;
  if (axis === "x") sign = Math.cos(f.phase) > 0 ? 1 : -1;
  if (axis === "y") sign = up.y < 0 ? 1 : -1;
  refill(f, axis, sign);
  f.asleep = false;
  f.held = 0;
  f.speed.set(0, 0, 0);
  f.speed[axis] = -sign * LAUNCH * randFloat(...LAUNCH_RANGE);
  f.speed.addScaledVector(up, randFloat(...LAUNCH_UP));
}

function wall(f, axis, centre, span) {
  const offset = f.p[axis] - centre;
  if (Math.abs(offset) <= span) return;
  const sign = Math.sign(offset);
  f.p[axis] = centre + sign * span;
  const rebound = LAUNCH * randFloat(...LAUNCH_RANGE) * Math.sqrt(stir);
  f.speed[axis] = -sign * rebound;
}

function refill(f, axis, sign) {
  const c = view.centre;
  f.p.x = c.x + (axis === "x" ? sign * half.x : randFloat(-half.x, half.x));
  f.p.y = c.y + (axis === "y" ? sign * half.y : randFloat(-half.y, half.y));
  f.p.z = axis === "z" ? (sign > 0 ? FRONT : BACK) : randFloat(BACK, FRONT);
  f.age = 0;
}

function wrap(f) {
  const { p } = f, c = view.centre;
  const x = p.x - c.x, y = p.y - c.y;
  if (Math.abs(x) <= half.x && Math.abs(y) <= half.y && p.z >= BACK && p.z <= FRONT) return false;
  if (f.wake && stir < SETTLE) f.asleep = true;
  else if (f.wake) {
    wall(f, "x", c.x, half.x);
    wall(f, "y", c.y, half.y);
    wall(f, "z", (BACK + FRONT) / 2, (FRONT - BACK) / 2);
    return false;
  } else if (Math.abs(x) > half.x) refill(f, "x", -Math.sign(x));
  else if (Math.abs(y) > half.y) refill(f, "y", -Math.sign(y));
  else refill(f, "z", p.z < BACK ? 1 : -1);
  return true;
}

function land(f, initial = false) {
  const { p, speed } = f, z = p.z;
  if (!contact(f)) return;
  const n = f.face.normal, level = n.dot(up), hit = -n.dot(speed);
  const reach = Math.hypot((p.x - view.centre.x) / FADE_W, (p.y - view.centre.y) / fadeHeight);
  const front = p.z;
  const arrived = initial || (f.age > CLEAR_S && hit > 0 && front - z < CONTACT && resting < flakes.length * COVER);
  if (arrived && stir < SETTLE && level > LAND && reach < LAND_WITHIN
      && settleOnMesh(f) && f.face.normal.dot(up) > LAND) {
    f.age = 0;
    resting++;
    speed.set(0, 0, 0);
  } else {
    p.z = front;
    if (hit > 0) speed.addScaledVector(n, hit);
    f.face = null;
  }
}

export function fall(dt) {
  if (!snow.parent || dt <= 0) return;
  pullOn(pull);
  if (!time) steady.copy(pull);
  steady.lerp(pull, 1 - Math.exp(-dt / STEADY_S));
  gust.subVectors(pull, steady).clampLength(0, SHAKE * GUST_MAX);
  up.copy(steady).negate().normalize();
  const impulse = jolt ? JIGGLE + BUILD * stir : 0;
  stir = Math.min(1, Math.max(stir * Math.exp(-dt / CALM_S), gust.length() / SHAKE, impulse));
  poseSurface();
  resize();
  for (const stroke of strokes.values()) brush(stroke, dt);
  strokes.clear();
  const turn = Math.exp(-TURN_RATE * dt);
  let count = 0;
  for (const f of flakes) {
    if (f.asleep) {
      if (stir < f.wake) continue;
      launch(f);
    }
    f.age += dt;
    if (f.face) ride(f, dt);
    if (!f.face) {
      f.alpha = 1;
      flow(f, dt);
      if (!wrap(f)) land(f);
      if (f.asleep) continue;
    }
    if (f.face) {
      f.normal.copy(f.face.normal);
      f.lift = f.face.lift;
      f.held = 1;
    } else f.held *= turn;
    origin.setXYZ(count, f.p.x, f.p.y, f.p.z);
    support.setXYZW(count, f.normal.x, f.normal.y, f.normal.z, f.lift);
    detail.setXYZW(count, f.size, f.phase, f.held, f.alpha);
    count++;
  }
  geometry.instanceCount = count;
  jolt = false;
  origin.needsUpdate = detail.needsUpdate = support.needsUpdate = true;
  uniforms.pixels.value = renderer.domElement.height / 2;
  time += dt;
  uniforms.clock.value = time;
}
