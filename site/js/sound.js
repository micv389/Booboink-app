// Booboink Universal Edition · micv389 · v2.4.0 — Fork von SlimeCodex/Booboink (MIT)
// Web Audio boink and bell effects — enabled by default with silent first-gesture AudioContext unlock.
const TAU = 2 * Math.PI, BOINK_GAP = 0.10, BELL_GAP = 0.36;
const BOINK_HZ = 259, BELL_HZ = 1850, FULL_HIT = 1.1, FULL_SWING = 15;
const BOINK_LEVEL = [0.08, 0.20, 0.12], BELL_LEVEL = [0.025, 0.037, 0.014];
const FADE_IN = 0.002, FADE_OUT = 0.012;
const RUBBER = {
  seconds: 0.54, wobble: [7, 4, 1.25, 6.1], rise: 17, dip: 84, bend: 118, twang: [2.28, 309, 0.41],
  body: [0.85, 0.35], attack: 163, decay: 5.2,
};
const BRASS_SECONDS = 0.61;
const BRASS = [[1, 1, 8], [1.006, 0.38, 8], [2.65, 0.47, 20], [4.46, 0.33, 20], [1.52, 0.46, 13]];

let context = null, spring = null, bell = null, nextBoink = 0, nextBell = 0;
let wanted = false;

function sample(seconds, wave) {
  const rate = context.sampleRate;
  const buffer = context.createBuffer(1, Math.ceil(rate * seconds), rate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    const t = i / rate;
    data[i] = wave(t) * Math.min(1, t / FADE_IN, (seconds - t) / FADE_OUT);
  }
  return buffer;
}

function rubber() {
  const step = TAU / context.sampleRate, R = RUBBER;
  const [rate, speedUp, phase, fade] = R.wobble, [ratio, pull, bright] = R.twang, [level, overtone] = R.body;
  let body = 0, twang = 0;
  return sample(R.seconds, (t) => {
    const bounce = Math.cos(TAU * (rate * t + speedUp * t * t) + phase) * Math.exp(-fade * t);
    const rise = 1 - Math.exp(-R.rise * t);
    const hz = BOINK_HZ - R.dip * (1 - rise) + R.bend * bounce;
    body += step * hz;
    twang += step * (ratio * hz + pull * bounce);
    const note = level * Math.sin(body + overtone * Math.sin(body)) + bright * rise * Math.sin(twang);
    return note * (1 - Math.exp(-R.attack * t)) * Math.exp(-R.decay * t);
  });
}

function brass(t) {
  const phase = TAU * BELL_HZ * t;
  let note = 0;
  for (const [ratio, level, decay] of BRASS) note += level * Math.sin(phase * ratio) * Math.exp(-decay * t);
  return note;
}

function ensureContext() {
  if (!wanted || !isSoundSupported()) return false;
  if (context) {
    if (context.state === "suspended") {
      context.resume().catch(() => {});
    }
    return true;
  }
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const audio = new Ctx();
    context = audio;
    spring = rubber();
    bell = sample(BRASS_SECONDS, brass);
    nextBoink = nextBell = 0;
    audio.resume().catch(() => {});
    return true;
  } catch {
    return false;
  }
}

function unlockFromGesture() {
  if (!wanted) return;
  ensureContext();
}

for (const ev of ["pointerdown", "touchstart", "click", "keydown"]) {
  addEventListener(ev, unlockFromGesture, { passive: true, capture: true });
}

function play(buffer, gain, variation) {
  const voice = context.createBufferSource(), level = context.createGain();
  voice.buffer = buffer;
  voice.playbackRate.value = 1 + (Math.random() - 0.5) * variation;
  level.gain.value = gain;
  voice.connect(level).connect(context.destination);
  voice.start();
}

export function playBoink(speed) {
  if (!wanted || document.hidden) return;
  if (!context) ensureContext();
  if (context?.state !== "running" || context.currentTime < nextBoink) return;
  nextBoink = context.currentTime + BOINK_GAP;
  play(spring, BOINK_LEVEL[0] + BOINK_LEVEL[1] * Math.min(1, speed / FULL_HIT), BOINK_LEVEL[2]);
}

export function ringBell(spin) {
  if (!wanted || document.hidden) return;
  if (context?.state !== "running" || context.currentTime < nextBell) return;
  nextBell = context.currentTime + BELL_GAP;
  play(bell, BELL_LEVEL[0] + BELL_LEVEL[1] * Math.min(1, spin / FULL_SWING), BELL_LEVEL[2]);
}

export function isSoundSupported() {
  return Boolean(window.AudioContext || window.webkitAudioContext);
}

export function isSoundEnabled() {
  return wanted;
}

export function setSoundEnabled(enabled) {
  wanted = Boolean(enabled) && isSoundSupported();
  if (!wanted) {
    context?.close().catch(() => {});
    context = null;
    spring = null;
    bell = null;
    return false;
  }
  ensureContext();
  return true;
}
