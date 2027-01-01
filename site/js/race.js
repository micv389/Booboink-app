// Booboink Universal Edition · micv389 · v2.6.0 — Fork von SlimeCodex/Booboink (MIT)
// Live online sync & 24-hour country race bar (auto-enabled on webserver, switchable in Android/Desktop app).
import { getLang, getLocale, onLangChange, t } from "./i18n.js";
import { DEFAULT_ONLINE_SERVER, HOSTED_WEB } from "./settings.js";
import {
  applyServerTotals,
  onOnlineDelta,
  restorePendingOnlineDeltas,
  setOnlineConnectionState,
  setOnlineDisplayMode,
  takePendingOnlineDeltas,
} from "./totals.js";

const POLL_MS = 8500;
const FLUSH_DEBOUNCE_MS = 1600;
const MAX_FLAGS_TOP = 5;

const raceWrap = document.getElementById("race-bar");
const myCard = document.getElementById("race-my-card");
const trackEl = document.getElementById("race-track");

let enabled = false;
let serverUrl = DEFAULT_ONLINE_SERVER;
let pollTimer = null;
let flushTimer = null;
let clockTimer = null;
let inFlight = false;
let lastState = null;
let resetTargetMs = 0;
let statusListener = null;

const regionNameCache = {};
function countryLabel(cc) {
  if (!cc) return t("raceUnknown");
  const lang = getLang();
  try {
    if (!regionNameCache[lang]) {
      regionNameCache[lang] = new Intl.DisplayNames([lang, "en"], { type: "region" });
    }
    return regionNameCache[lang].of(cc.toUpperCase()) || cc.toUpperCase();
  } catch {
    return cc.toUpperCase();
  }
}

function guessClientCountry() {
  try {
    const langs = navigator.languages?.length ? navigator.languages : [navigator.language || "de-DE"];
    for (const l of langs) {
      const m = String(l).match(/[-_]([A-Za-z]{2})\b/);
      if (m) return m[1].toUpperCase();
    }
    const base = String(langs[0] || "de").slice(0, 2).toLowerCase();
    const map = { de: "DE", en: "US", fr: "FR", es: "ES", it: "IT", nl: "NL", pl: "PL", ja: "JP", ko: "KR", tr: "TR" };
    return map[base] || "DE";
  } catch {
    return "DE";
  }
}

export function resolveRaceEndpoint(customUrl = serverUrl) {
  if (HOSTED_WEB) {
    return new URL("./race.php", location.href).toString();
  }
  const clean = String(customUrl || "").trim() || DEFAULT_ONLINE_SERVER;
  if (clean.startsWith("https://") || clean.startsWith("http://")) {
    return clean.endsWith("/") ? `${clean}race.php` : clean;
  }
  return DEFAULT_ONLINE_SERVER;
}

function flagBaseOrigin() {
  try {
    const ep = new URL(resolveRaceEndpoint());
    const idx = ep.pathname.lastIndexOf("/");
    const dir = idx >= 0 ? ep.pathname.slice(0, idx + 1) : "/";
    return `${ep.origin}${dir}vendor/flag-icons/flags/1x1/`;
  } catch {
    return "https://booboink.micv389.de/vendor/flag-icons/flags/1x1/";
  }
}

function makeFlagImg(cc) {
  const code = String(cc || "xx").toLowerCase().replace(/[^a-z]/g, "") || "xx";
  const img = document.createElement("img");
  img.alt = code.toUpperCase();
  img.className = "race-flag-img";
  img.loading = "lazy";
  img.decoding = "async";
  const localSrc = `./vendor/flag-icons/flags/1x1/${code}.svg`;
  const remoteSrc = `${flagBaseOrigin()}${code}.svg`;
  img.src = localSrc;
  img.onerror = () => {
    if (img.dataset.fb !== "1" && remoteSrc !== localSrc) {
      img.dataset.fb = "1";
      img.src = remoteSrc;
    } else {
      img.onerror = null;
      img.style.display = "none";
    }
  };
  return img;
}

function formatCountdown(sec) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
  const remS = s % 60;
  return `${m}m ${String(remS).padStart(2, "0")}s`;
}

function emitStatus(state, message) {
  statusListener?.({ state, message, endpoint: resolveRaceEndpoint() });
}

export function onOnlineStatusChange(fn) {
  statusListener = fn;
}

function renderCountdownOnly() {
  const el = document.getElementById("race-countdown");
  if (!el || !resetTargetMs) return;
  const remSec = Math.max(0, Math.round((resetTargetMs - Date.now()) / 1000));
  el.textContent = formatCountdown(remSec);
}

function renderRaceUi(data) {
  if (!raceWrap || !myCard || !trackEl) return;
  if (!enabled || !data) {
    raceWrap.hidden = true;
    return;
  }

  const countries = Array.isArray(data.countries) ? data.countries : [];
  const myCode = String(data.country || guessClientCountry()).toUpperCase();
  let myEntry = countries.find((c) => c.code === myCode);
  if (!myEntry) {
    myEntry = { code: myCode, score: 0, rank: countries.length + 1 };
  }

  const above = myEntry.rank > 1 ? countries.find((c) => c.rank === myEntry.rank - 1) : null;
  myCard.innerHTML = "";
  const titleEl = document.createElement("div");
  titleEl.className = "race-my-title";
  titleEl.textContent = `${myEntry.rank}. ${countryLabel(myEntry.code)}`;
  myCard.appendChild(titleEl);

  const scoreEl = document.createElement("div");
  scoreEl.className = "race-my-score";
  scoreEl.textContent = Number(myEntry.score || 0).toLocaleString(getLocale());
  myCard.appendChild(scoreEl);

  const subEl = document.createElement("div");
  subEl.className = "race-my-sub";
  if (above) {
    const gap = Math.max(1, Number(above.score) - Number(myEntry.score));
    const arrow = document.createElement("span");
    arrow.textContent = "›";
    const miniFlag = makeFlagImg(above.code);
    miniFlag.className = "race-mini-flag";
    const gapTxt = document.createElement("span");
    gapTxt.textContent = `+${gap.toLocaleString(getLocale())}`;
    subEl.append(arrow, miniFlag, gapTxt);
  } else if (myEntry.score > 0) {
    subEl.textContent = t("raceRank1");
  } else {
    subEl.textContent = t("raceActive");
  }
  myCard.appendChild(subEl);

  trackEl.innerHTML = "";
  const top = countries.slice(0, MAX_FLAGS_TOP);
  const items = [];
  const myInTop = top.some((c) => c.code === myEntry.code);
  if (!myInTop) {
    items.push({ ...myEntry, isMe: true });
  }
  for (let i = top.length - 1; i >= 0; i--) {
    items.push({ ...top[i], isMe: top[i].code === myEntry.code });
  }

  for (const item of items) {
    const node = document.createElement("div");
    node.className = "race-node" + (item.isMe ? " is-me" : "") + (item.rank === 1 ? " is-lead" : "");
    node.title = `${item.rank}. ${countryLabel(item.code)} · ${Number(item.score).toLocaleString(getLocale())}`;
    const ring = document.createElement("div");
    ring.className = "race-flag-ring";
    ring.appendChild(makeFlagImg(item.code));
    const rk = document.createElement("span");
    rk.className = "race-rank";
    rk.textContent = String(item.rank);
    node.append(ring, rk);
    trackEl.appendChild(node);
  }

  const fin = document.createElement("div");
  fin.className = "race-node race-finish";
  fin.innerHTML = `
    <div class="race-finish-ico" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
        <rect x="3" y="3" width="4.5" height="4.5"/><rect x="12" y="3" width="4.5" height="4.5"/>
        <rect x="7.5" y="7.5" width="4.5" height="4.5"/><rect x="16.5" y="7.5" width="4.5" height="4.5"/>
        <rect x="3" y="12" width="4.5" height="4.5"/><rect x="12" y="12" width="4.5" height="4.5"/>
        <rect x="7.5" y="16.5" width="4.5" height="4.5"/><rect x="16.5" y="16.5" width="4.5" height="4.5"/>
      </svg>
    </div>
    <span id="race-countdown" class="race-rank">${formatCountdown(data.reset_in ?? 0)}</span>`;
  trackEl.appendChild(fin);

  raceWrap.hidden = false;
}

async function syncWithServer(sendDeltas = false) {
  if (!enabled || inFlight) return;
  inFlight = true;
  const endpoint = resolveRaceEndpoint();
  const cc = guessClientCountry();
  let deltas = { boinks: 0, jiggles: 0 };

  try {
    let resp;
    if (sendDeltas) {
      deltas = takePendingOnlineDeltas();
    }
    if (deltas.boinks > 0 || deltas.jiggles > 0) {
      resp = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ boinks: deltas.boinks, jiggles: deltas.jiggles, country: cc }),
        cache: "no-store",
      });
    } else {
      const sep = endpoint.includes("?") ? "&" : "?";
      resp = await fetch(`${endpoint}${sep}country=${encodeURIComponent(cc)}&t=${Date.now()}`, {
        method: "GET",
        cache: "no-store",
      });
    }

    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    if (!data || data.ok === false) throw new Error(data?.error || "Ungültige Antwort");

    lastState = data;
    resetTargetMs = Date.now() + Math.max(0, Number(data.reset_in) || 0) * 1000;
    applyServerTotals(data.boinks, data.jiggles, true);
    renderRaceUi(data);
    emitStatus("connected", t("onlineConnected", countryLabel(data.country)));
  } catch (err) {
    if (deltas.boinks > 0 || deltas.jiggles > 0) {
      restorePendingOnlineDeltas(deltas);
    }
    setOnlineConnectionState(false);
    if (!lastState && raceWrap) raceWrap.hidden = true;
    emitStatus("error", t("onlineErrMsg", err?.message || t("offline")));
  } finally {
    inFlight = false;
  }
}

function scheduleFlush() {
  if (!enabled || flushTimer) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    syncWithServer(true);
  }, FLUSH_DEBOUNCE_MS);
}

onOnlineDelta(scheduleFlush);

export function configureOnlineRace({ active, url }) {
  const prevUrl = serverUrl;
  if (typeof url === "string" && url.trim()) {
    serverUrl = url.trim();
  }
  const want = Boolean(active);
  enabled = want;
  setOnlineDisplayMode(want);

  if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
  if (flushTimer) { clearTimeout(flushTimer); flushTimer = null; }
  if (clockTimer) { clearInterval(clockTimer); clockTimer = null; }

  if (!want) {
    if (raceWrap) raceWrap.hidden = true;
    emitStatus("offline", t("onlineOffMsg"));
    return;
  }

  if (prevUrl !== serverUrl) lastState = null;
  emitStatus("connecting", t("onlineConnMsg"));
  syncWithServer(false);
  pollTimer = setInterval(() => {
    if (!document.hidden) syncWithServer(true);
  }, POLL_MS);
  clockTimer = setInterval(renderCountdownOnly, 15000);
}

export function refreshOnlineRaceNow() {
  if (enabled) syncWithServer(true);
}

export function cheer() {}

addEventListener("visibilitychange", () => {
  if (!enabled) return;
  if (document.visibilityState === "hidden") {
    const d = takePendingOnlineDeltas();
    if (d.boinks > 0 || d.jiggles > 0) {
      try {
        const blob = new Blob([JSON.stringify({ ...d, country: guessClientCountry() })], { type: "application/json" });
        if (!navigator.sendBeacon?.(resolveRaceEndpoint(), blob)) {
          restorePendingOnlineDeltas(d);
        }
      } catch {
        restorePendingOnlineDeltas(d);
      }
    }
  } else {
    syncWithServer(false);
  }
});

onLangChange(() => {
  if (enabled && lastState) {
    renderRaceUi(lastState);
    emitStatus("connected", t("onlineConnected", countryLabel(lastState.country)));
  } else if (!enabled) {
    emitStatus("offline", t("onlineOffMsg"));
  }
});
