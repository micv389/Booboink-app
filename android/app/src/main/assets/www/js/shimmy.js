// Booboink Universal Edition · micv389 · v2.8.0 — Fork von SlimeCodex/Booboink (MIT)
// Figure idle motion: gentle breathing chest rise, periodic shimmy, optional 120 BPM dance groove,
// and direct Hop / Shake impulses for instant fun on desktop & mobile.
import { impulseAll, twist } from "./physics.js";
import { OFF } from "./stage.js";

const TURN = 0.025, ARRIVAL = 0.04, BEAT_HZ = 1.8, SHAKE_S = 1.2;
const PAUSE_MIN_S = 4, PAUSE_MAX_S = 8;
const DRIFT = [[0.018, 6.3], [0.007, 10.1]];
const REDUCED = OFF.has("shimmy") || matchMedia("(prefers-reduced-motion: reduce)").matches;
const BEAT = 2 * Math.PI * BEAT_HZ, SWELL = Math.PI / SHAKE_S;
const DANCE_PERIOD_S = 0.50;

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
  impulseAll((Math.random() - 0.5) * 0.08, -0.44, 0.08);
}

export function triggerShake() {
  side = -side;
  began = performance.now() / 1000;
  reach = 0.052;
  impulseAll(side * 0.36, -0.14, 0.04);
}

export function shimmy(seconds, model, figure) {
  if (!model) return;
  if (shown && shown.model !== model) turn(shown.model, shown.axis, 0, 0, 1);
  shown = { model, axis: figure.axis };

  const breathWave = breathingOn ? Math.sin(seconds * 1.52) : 0;
  const breathY = breathingOn ? breathWave * 0.0018 : 0;
  const breathScale = breathingOn ? 1 + breathWave * 0.0055 : 1;

  let danceAngle = 0;
  let danceChange = 0;
  if (danceOn) {
    const beatIdx = Math.floor(seconds / DANCE_PERIOD_S);
    if (beatIdx !== lastDanceBeat) {
      lastDanceBeat = beatIdx;
      const dir = (beatIdx % 2 === 0) ? 1 : -1;
      impulseAll(dir * 0.14, -0.30, 0.05);
    }
    const dw = Math.PI / DANCE_PERIOD_S;
    danceAngle = 0.042 * Math.sin(dw * seconds);
    danceChange = -dw * dw * danceAngle;
  }

  let angle = danceAngle;
  let change = danceChange;

  if (enabled) {
    const t = seconds - began;
    if (t > SHAKE_S) [began, reach] = [pause(seconds), TURN];
    const on = t > 0 && t < SHAKE_S;
    const swell = Math.sin(SWELL * t) ** 2, rate = SWELL * Math.sin(2 * SWELL * t);
    const bend = 2 * SWELL ** 2 * Math.cos(2 * SWELL * t);
    const wave = Math.sin(BEAT * t), slope = Math.cos(BEAT * t);
    angle += on ? side * reach * swell * wave : 0;
    change += on ? side * reach * (bend * wave + 2 * rate * BEAT * slope - swell * BEAT ** 2 * wave) : 0;
    for (const [far, swing] of DRIFT) {
      const pace = 2 * Math.PI / swing, part = far * Math.sin(pace * seconds);
      angle += part;
      change -= pace ** 2 * part;
    }
  }

  turn(model, figure.axis, angle, breathY, breathScale);
  twist.z = figure.axis;
  twist.rate = change;
}

export function arrive() {
  if (!enabled) return;
  [began, reach, side] = [performance.now() / 1000, ARRIVAL, -side];
}
