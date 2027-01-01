// Booboink Universal Edition · micv389 · v2.9.0 — Fork von SlimeCodex/Booboink (MIT)
// Web Audio boink, brass bell, and synchronized 120 BPM Nu-Disco / Pop dance groove synthesizer (100% offline).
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

let context = null, spring = null, bell = null, noiseBuf = null, musicGain = null;
let nextBoink = 0, nextBell = 0;
let wanted = false;

const STEP_S = 0.125;
let danceWanted = false;
let danceTimer = null;
let danceStep = 0;
let nextStepTime = 0;

const m2f = (m) => 440 * Math.pow(2, (m - 69) / 12);

const BASS_SEQ = [
  48, 0, 60, 0,  48, 0, 60, 55,  48, 0, 60, 0,  51, 0, 55, 0,
  44, 0, 56, 0,  44, 0, 56, 51,  44, 0, 56, 0,  48, 0, 51, 0,
  46, 0, 58, 0,  46, 0, 58, 53,  46, 0, 58, 0,  50, 0, 53, 0,
  43, 0, 55, 0,  43, 0, 55, 50,  47, 0, 55, 0,  50, 53, 55, 0,
];

const LEAD_SEQ = [
  72, 0, 75, 0,  79, 0, 75, 72,  0, 75, 79, 0,  82, 0, 79, 0,
  75, 0, 72, 0,  68, 0, 72, 75,  0, 72, 75, 0,  79, 0, 75, 0,
  74, 0, 77, 0,  82, 0, 77, 74,  0, 77, 82, 0,  84, 0, 82, 0,
  79, 0, 77, 0,  74, 0, 71, 74,  0, 77, 79, 0,  75, 0, 74, 0,
];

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

function makeNoiseBuffer() {
  const len = Math.ceil(context.sampleRate * 0.25);
  const buf = context.createBuffer(1, len, context.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return buf;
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
    noiseBuf = makeNoiseBuffer();
    musicGain = audio.createGain();
    musicGain.gain.value = 0.14;
    musicGain.connect(audio.destination);
    nextBoink = nextBell = 0;
    audio.resume().catch(() => {});
    return true;
  } catch {
    return false;
  }
}

function schedKick(t) {
  const osc = context.createOscillator();
  const g = context.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(132, t);
  osc.frequency.exponentialRampToValueAtTime(42, t + 0.11);
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(0.68, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
  osc.connect(g).connect(musicGain);
  osc.start(t);
  osc.stop(t + 0.18);
}

function schedHat(t, accent = false) {
  if (!noiseBuf) return;
  const src = context.createBufferSource();
  src.buffer = noiseBuf;
  const hp = context.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 7200;
  const g = context.createGain();
  g.gain.setValueAtTime(accent ? 0.18 : 0.07, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + (accent ? 0.065 : 0.032));
  src.connect(hp).connect(g).connect(musicGain);
  src.start(t);
  src.stop(t + 0.075);
}

function schedClap(t) {
  if (!noiseBuf) return;
  const src = context.createBufferSource();
  src.buffer = noiseBuf;
  const bp = context.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 1650;
  bp.Q.value = 1.2;
  const g = context.createGain();
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(0.24, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
  src.connect(bp).connect(g).connect(musicGain);
  src.start(t);
  src.stop(t + 0.12);
}

function schedBass(t, midi) {
  const osc = context.createOscillator();
  const lp = context.createBiquadFilter();
  const g = context.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(m2f(midi), t);
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(860, t);
  lp.frequency.exponentialRampToValueAtTime(220, t + 0.14);
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(0.26, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
  osc.connect(lp).connect(g).connect(musicGain);
  osc.start(t);
  osc.stop(t + 0.18);
}

function schedLead(t, midi) {
  const osc = context.createOscillator();
  const osc2 = context.createOscillator();
  const lp = context.createBiquadFilter();
  const g = context.createGain();
  const hz = m2f(midi);
  osc.type = "triangle";
  osc2.type = "sine";
  osc.frequency.setValueAtTime(hz, t);
  osc2.frequency.setValueAtTime(hz * 2, t);
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(3200, t);
  lp.frequency.exponentialRampToValueAtTime(980, t + 0.18);
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(0.18, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.21);
  osc.connect(lp);
  osc2.connect(lp);
  lp.connect(g).connect(musicGain);
  osc.start(t);
  osc2.start(t);
  osc.stop(t + 0.22);
  osc2.stop(t + 0.22);
}

function pumpDanceGroove() {
  if (!danceWanted || !wanted || document.hidden) return;
  if (!context) ensureContext();
  if (!context || context.state !== "running" || !musicGain) return;

  const now = context.currentTime;
  if (nextStepTime < now - 0.15) {
    nextStepTime = now + 0.03;
  }
  while (nextStepTime < now + 0.16) {
    const s = danceStep % 64;
    const inBar = s % 16;
    if (inBar % 4 === 0) schedKick(nextStepTime);
    if (inBar === 4 || inBar === 12) schedClap(nextStepTime);
    if (inBar % 4 === 2) schedHat(nextStepTime, true);
    else if (inBar % 2 === 1) schedHat(nextStepTime, false);
    const bNote = BASS_SEQ[s];
    if (bNote) schedBass(nextStepTime, bNote);
    const lNote = LEAD_SEQ[s];
    if (lNote) schedLead(nextStepTime, lNote);

    nextStepTime += STEP_S;
    danceStep = (danceStep + 1) % 64;
  }
}

function syncDanceScheduler() {
  const shouldPlay = danceWanted && wanted && !document.hidden;
  if (shouldPlay) {
    ensureContext();
    if (!danceTimer) {
      danceStep = 0;
      nextStepTime = context ? context.currentTime + 0.04 : 0;
      danceTimer = setInterval(pumpDanceGroove, 45);
      pumpDanceGroove();
    }
  } else if (danceTimer) {
    clearInterval(danceTimer);
    danceTimer = null;
  }
}

export function setDanceMusicEnabled(on) {
  danceWanted = Boolean(on);
  syncDanceScheduler();
}

function unlockFromGesture() {
  if (!wanted) return;
  ensureContext();
  if (danceWanted) syncDanceScheduler();
}

for (const ev of ["pointerdown", "touchstart", "click", "keydown"]) {
  addEventListener(ev, unlockFromGesture, { passive: true, capture: true });
}
addEventListener("visibilitychange", () => syncDanceScheduler());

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
  if (!context) ensureContext();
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
    if (danceTimer) { clearInterval(danceTimer); danceTimer = null; }
    context?.close().catch(() => {});
    context = null;
    spring = null;
    bell = null;
    noiseBuf = null;
    musicGain = null;
    return false;
  }
  ensureContext();
  syncDanceScheduler();
  return true;
}
