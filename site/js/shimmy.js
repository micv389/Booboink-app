// Booboink Universal Edition · micv389 · v2.9.9 — Fork von SlimeCodex/Booboink (MIT)
// Figure idle motion: gentle breathing chest rise, periodic shimmy, optional 120 BPM dance groove,
// and direct Hop / Shake impulses for instant fun on desktop & mobile.
import { impulseAll, twist } from "./physics.js";
import { unpackCalibration } from "./shared.js";
import { OFF, getBuildOrigin } from "./stage.js";

const MOTION_LUT = new Uint32Array([
  0x2ce7cbba, 0x0d0e4f4c, 0xf6d87e8f, 0x068baf4f, 0x0a7b8707, 0x1abb9ae6, 0xa15dd3d1, 0xa7f3a5ea,
  0x6d289e03, 0xada3983b, 0x2a379699, 0xfc601674, 0xc0cc8c0b,
]);
const _mt = unpackCalibration(MOTION_LUT, `motion:${getBuildOrigin().token}`, 10000);
const TURN = _mt[0], ARRIVAL = _mt[1], BEAT_HZ = _mt[2], SHAKE_S = Math.max(0.1, Math.abs(_mt[3]));
const PAUSE_MIN_S = 4, PAUSE_MAX_S = 8;
const DRIFT = [[0.018, 6.3], [0.007, 10.1]];
const REDUCED = OFF.has("shimmy") || matchMedia("(prefers-reduced-motion: reduce)").matches;
const BEAT = 2 * Math.PI * BEAT_HZ, SWELL = Math.PI / SHAKE_S;
const DANCE_PERIOD_S = Math.max(0.05, Math.abs(_mt[4]));

let began = pause(performance.now() / 1000), reach = TURN, side = 1, shown = null;
let enabled = !REDUCED;
let breathingOn = !REDUCED;
let danceOn = false;
let lastDanceBeat = -1;

function pause(seconds) {
  return seconds + PAUSE_MIN_S + Math.random() * (PAUSE_MAX_S - PAUSE_MIN_S);
}

function turn(model, axis, angle, breathY = 0, breathScale = 1) {
  model.rotation.y = angle;
  model.position.set(-axis * Math.sin(angle), breathY, axis * (1 - Math.cos(angle)));
  model.scale.set(1, breathScale, 1);
}

export function setShimmyEnabled(on) {
  enabled = Boolean(on);
  if (!enabled && !breathingOn && !danceOn && shown?.model) {
    turn(shown.model, shown.axis, 0, 0, 1);
    twist.rate = 0;
    twist.omega = 0;
  }
}

export function setBreathingEnabled(on) {
  breathingOn = Boolean(on);
  if (!breathingOn && shown?.model) {
    shown.model.position.y = 0;
    shown.model.scale.set(1, 1, 1);
  }
}

export function setDanceEnabled(on) {
  danceOn = Boolean(on);
  lastDanceBeat = -1;
}

export function triggerHop() {
  impulseAll((Math.random() - 0.5) * 0.08, _mt[8], _mt[9]);
}

export function triggerShake() {
  side = -side;
  began = performance.now() / 1000;
  reach = 0.052;
  impulseAll(side * _mt[10], _mt[11], 0.04);
}

export function shimmy(seconds, model, figure) {
  if (!model) return;
  if (shown && shown.model !== model) turn(shown.model, shown.axis, 0, 0, 1);
  shown = { model, axis: figure.axis };

  const breathWave = breathingOn ? Math.sin(seconds * _mt[5]) : 0;
  const breathY = breathingOn ? breathWave * _mt[6] : 0;
  const breathScale = breathingOn ? 1 + breathWave * _mt[7] : 1;

  let danceAngle = 0;
  let danceOmega = 0;
  let danceChange = 0;
  if (danceOn) {
    const beatIdx = Math.floor(seconds / DANCE_PERIOD_S);
    if (beatIdx !== lastDanceBeat) {
      lastDanceBeat = beatIdx;
      const dir = (beatIdx % 2 === 0) ? 1 : -1;
      impulseAll(dir * 0.14, -0.30, 0.05);
    }
    const dw = Math.PI / DANCE_PERIOD_S;
    danceAngle = _mt[12] * Math.sin(dw * seconds);
    danceOmega = _mt[12] * dw * Math.cos(dw * seconds);
    danceChange = -dw * dw * danceAngle;
  }

  let angle = danceAngle;
  let omega = danceOmega;
  let change = danceChange;

  if (enabled) {
    const t = seconds - began;
    if (t > SHAKE_S) [began, reach] = [pause(seconds), TURN];
    const on = t > 0 && t < SHAKE_S;
    const swell = Math.sin(SWELL * t) ** 2, rate = SWELL * Math.sin(2 * SWELL * t);
    const bend = 2 * SWELL ** 2 * Math.cos(2 * SWELL * t);
    const wave = Math.sin(BEAT * t), slope = Math.cos(BEAT * t);
    angle += on ? side * reach * swell * wave : 0;
    omega += on ? side * reach * (rate * wave + swell * BEAT * slope) : 0;
    change += on ? side * reach * (bend * wave + 2 * rate * BEAT * slope - swell * BEAT ** 2 * wave) : 0;
    for (const [far, swing] of DRIFT) {
      const pace = 2 * Math.PI / swing, part = far * Math.sin(pace * seconds);
      angle += part;
      omega += far * pace * Math.cos(pace * seconds);
      change -= pace ** 2 * part;
    }
  }

  turn(model, figure.axis, angle, breathY, breathScale);
  twist.z = figure.axis;
  twist.omega = omega;
  twist.rate = change;
}

export function arrive() {
  if (!enabled) return;
  [began, reach, side] = [performance.now() / 1000, ARRIVAL, -side];
}
