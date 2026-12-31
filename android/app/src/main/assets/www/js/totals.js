// Booboink Universal Edition · micv389 · v2.0.0 — Fork von SlimeCodex/Booboink (MIT)
// Persistent local counters (saved in localStorage) with visibility toggle, live readout, and reset.
const STORAGE_KEY = "booboink_counts_v1";
const POP_MS = 200;
const container = document.getElementById("counters");
const tags = {
  boinks: document.getElementById("boinks"),
  jiggles: document.getElementById("jiggles"),
};

function loadCounts() {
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

const counts = loadCounts();
let changeListener = null;
let saveTimer = null;

function persistNow() {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(counts));
  } catch {
    // ignore storage errors
  }
}

function schedulePersist() {
  if (saveTimer) return;
  saveTimer = setTimeout(persistNow, 300);
}

function notify() {
  changeListener?.(counts.boinks, counts.jiggles);
}

function render(name) {
  const el = tags[name];
  if (!el) return;
  el.firstElementChild.textContent = counts[name].toLocaleString("de-DE");
}

function pop(name) {
  const num = tags[name]?.firstElementChild;
  if (!num) return;
  num.animate(
    [{ transform: "scale(1.22)" }, { transform: "scale(1)" }],
    { duration: POP_MS, easing: "ease-out" }
  );
}

export function onCountsChange(fn) {
  changeListener = fn;
  notify();
}

export function getCounts() {
  return { ...counts };
}

export function addBoink() {
  counts.boinks++;
  render("boinks");
  pop("boinks");
  schedulePersist();
  notify();
}

export function addJiggle() {
  counts.jiggles++;
  render("jiggles");
  pop("jiggles");
  schedulePersist();
  notify();
}

export function resetCounts() {
  counts.boinks = 0;
  counts.jiggles = 0;
  render("boinks");
  render("jiggles");
  persistNow();
  notify();
}

export function setCountersVisible(visible) {
  if (container) container.hidden = !visible;
}

export function pendingJiggles() {
  return 0;
}

export function addButton() {}

addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") persistNow();
});
addEventListener("pagehide", persistNow);

document.documentElement.dataset.counts = "local";
for (const name of Object.keys(tags)) {
  const el = tags[name];
  if (!el) continue;
  render(name);
  el.hidden = false;
}
