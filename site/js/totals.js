import { getLocale, onLangChange, t } from "./i18n.js";
import { HOSTED_WEB } from "./settings.js";
// Booboink Universal Edition · micv389 · v2.6.1 — Fork von SlimeCodex/Booboink (MIT)
// Dual-mode counters: personal offline counters persist forever in localStorage; online mode displays global totals.
const STORAGE_KEY = "booboink_counts_v1";
const POP_MS = 200;

const container = document.getElementById("counters");
const badge = document.getElementById("counters-mode-badge");
const tags = {
  boinks: document.getElementById("boinks"),
  jiggles: document.getElementById("jiggles"),
};

function loadLocalCounts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { boinks: 0, jiggles: 0 };
    const parsed = JSON.parse(raw);
    return {
      boinks: Math.max(0, Number(parsed?.boinks) || 0),
      jiggles: Math.max(0, Number(parsed?.jiggles) || 0),
    };
  } catch {
    return { boinks: 0, jiggles: 0 };
  }
}

const localCounts = loadLocalCounts();
const onlineCounts = { boinks: 0, jiggles: 0, synced: false };
let pendingOnline = { boinks: 0, jiggles: 0 };
let onlineMode = false;
let onlineConnected = false;
let changeListener = null;
let onlineDeltaHandler = null;
let saveTimer = null;

function persistLocalNow() {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(localCounts));
  } catch {
    // ignore storage errors
  }
}

function schedulePersistLocal() {
  if (saveTimer) return;
  saveTimer = setTimeout(persistLocalNow, 300);
}

function notify() {
  changeListener?.(localCounts.boinks, localCounts.jiggles, onlineMode, onlineCounts.boinks, onlineCounts.jiggles);
}

function displayed(name) {
  if (onlineMode && onlineCounts.synced) {
    return Math.max(0, onlineCounts[name] + pendingOnline[name]);
  }
  return localCounts[name];
}

function render(name) {
  const el = tags[name];
  if (!el) return;
  const val = displayed(name);
  el.firstElementChild.textContent = val.toLocaleString(getLocale());
}

function renderAll() {
  render("boinks");
  render("jiggles");
  if (badge) {
    badge.hidden = HOSTED_WEB || !onlineMode;
    if (!HOSTED_WEB && onlineMode) {
      badge.textContent = onlineConnected ? t("onlineGlobal") : t("connecting");
      badge.classList.toggle("connected", onlineConnected);
    }
  }
  document.documentElement.dataset.counts = onlineMode ? "online" : "local";
}

function pop(name) {
  const num = tags[name]?.firstElementChild;
  if (!num) return;
  num.animate(
    [{ transform: "scale(1.16)" }, { transform: "scale(1)" }],
    { duration: POP_MS, easing: "ease-out" }
  );
}

export function onCountsChange(fn) {
  changeListener = fn;
  notify();
}

export function onOnlineDelta(fn) {
  onlineDeltaHandler = fn;
}

export function getCounts() {
  return { ...localCounts };
}

export function setOnlineDisplayMode(enabled) {
  onlineMode = Boolean(enabled);
  if (!onlineMode) {
    onlineConnected = false;
  }
  renderAll();
onLangChange(() => { renderAll(); notify(); });
  notify();
}

export function applyServerTotals(boinks, jiggles, connected = true) {
  onlineCounts.boinks = Math.max(0, Number(boinks) || 0);
  onlineCounts.jiggles = Math.max(0, Number(jiggles) || 0);
  onlineCounts.synced = true;
  onlineConnected = Boolean(connected);
  renderAll();
  notify();
}

export function setOnlineConnectionState(connected) {
  onlineConnected = Boolean(connected);
  renderAll();
}

export function takePendingOnlineDeltas() {
  const out = { boinks: pendingOnline.boinks, jiggles: pendingOnline.jiggles };
  pendingOnline.boinks = 0;
  pendingOnline.jiggles = 0;
  return out;
}

export function restorePendingOnlineDeltas(deltas) {
  if (!deltas) return;
  pendingOnline.boinks += Math.max(0, Number(deltas.boinks) || 0);
  pendingOnline.jiggles += Math.max(0, Number(deltas.jiggles) || 0);
  renderAll();
}

export function addBoink() {
  if (onlineMode) {
    pendingOnline.boinks++;
    onlineDeltaHandler?.();
  } else {
    localCounts.boinks++;
    schedulePersistLocal();
  }
  render("boinks");
  pop("boinks");
  notify();
}

export function addJiggle() {
  if (onlineMode) {
    pendingOnline.jiggles++;
    onlineDeltaHandler?.();
  } else {
    localCounts.jiggles++;
    schedulePersistLocal();
  }
  render("jiggles");
  pop("jiggles");
  notify();
}

export function resetCounts() {
  localCounts.boinks = 0;
  localCounts.jiggles = 0;
  persistLocalNow();
  renderAll();
  notify();
}

export function setCountersVisible(visible) {
  if (container) container.hidden = !visible;
}

export function pendingJiggles() {
  return pendingOnline.jiggles;
}

export function addButton() {}

addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") persistLocalNow();
});
addEventListener("pagehide", persistLocalNow);

for (const name of Object.keys(tags)) {
  const el = tags[name];
  if (el) el.hidden = false;
}
renderAll();
