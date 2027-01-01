// Booboink Universal Edition · micv389 · v2.7.6 — Fork von SlimeCodex/Booboink (MIT)
// High-efficiency live online sync & interactive 24-hour country race track:
// - 3.8s smart delta batching (instant local counter feedback, minimal server write load)
// - Adaptive polling with jitter (13.5s active -> 38s idle after 60s inactivity) + reset after every POST
// - ETag / 304 Not Modified revalidation + exponential backoff respecting Retry-After on 429/503.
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

const FLUSH_DEBOUNCE_MS = 3800;
const POLL_ACTIVE_MS = 13500;
const POLL_ACTIVE_JITTER_MS = 1500;
const POLL_IDLE_MS = 38000;
const POLL_IDLE_JITTER_MS = 4000;
const IDLE_AFTER_MS = 60000;
const BACKOFF_BASE_MS = 8000;
const BACKOFF_MAX_MS = 60000;
const MAX_FLAGS_TOP = 5;
const TOOLTIP_AUTO_HIDE_MS = 6500;

const raceWrap = document.getElementById("race-bar");
const tooltipEl = document.getElementById("race-tooltip");
const trackEl = document.getElementById("race-track");

let enabled = false;
let serverUrl = DEFAULT_ONLINE_SERVER;
let pollTimer = null;
let flushTimer = null;
let clockTimer = null;
let tooltipTimer = null;
let inFlight = false;
let lastState = null;
let lastEtag = "";
let resetTargetMs = 0;
let statusListener = null;
let selectedCode = null;
let pendingCheerCount = 0;
let lastActivityAt = Date.now();
let errorStreak = 0;
let backoffUntilMs = 0;
let lastPointerPingAt = 0;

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

function isSameOriginEndpoint(endpoint) {
  try {
    return new URL(endpoint, location.href).origin === location.origin;
  } catch {
    return false;
  }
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

function hideTooltip() {
  selectedCode = null;
  if (tooltipTimer) {
    clearTimeout(tooltipTimer);
    tooltipTimer = null;
  }
  if (tooltipEl) tooltipEl.hidden = true;
  if (trackEl) {
    for (const el of trackEl.querySelectorAll(".race-node.is-selected")) {
      el.classList.remove("is-selected");
    }
  }
}

function positionTooltipAbove(anchorEl) {
  if (!tooltipEl || !raceWrap || !anchorEl) return;
  const wrapRect = raceWrap.getBoundingClientRect();
  const nodeRect = anchorEl.getBoundingClientRect();
  const tipWidth = tooltipEl.offsetWidth || 150;
  const rawCenter = (nodeRect.left + nodeRect.width * 0.5) - wrapRect.left;
  const minCenter = tipWidth * 0.5 + 4;
  const maxCenter = Math.max(minCenter, wrapRect.width - tipWidth * 0.5 - 4);
  const clamped = Math.min(maxCenter, Math.max(minCenter, rawCenter));
  tooltipEl.style.left = `${clamped}px`;
}

function showTooltipFor(code, anchorEl) {
  if (!tooltipEl || !lastState) return;
  const countries = Array.isArray(lastState.countries) ? lastState.countries : [];
  const myCode = String(lastState.country || guessClientCountry()).toUpperCase();
  const loc = getLocale();

  selectedCode = code;
  if (trackEl) {
    for (const el of trackEl.querySelectorAll(".race-node")) {
      el.classList.toggle("is-selected", el.dataset.code === code);
    }
  }

  tooltipEl.innerHTML = "";
  if (code === "__FINISH__") {
    const remSec = resetTargetMs
      ? Math.max(0, Math.round((resetTargetMs - Date.now()) / 1000))
      : Math.max(0, Number(lastState.reset_in) || 0);
    const line = document.createElement("div");
    line.className = "race-tip-title";
    line.textContent = t("raceResetTooltip", formatCountdown(remSec));
    tooltipEl.appendChild(line);
  } else {
    let entry = countries.find((c) => c.code === code);
    if (!entry) {
      entry = { code, score: 0, rank: countries.length + 1 };
    }
    const displayScore = Number(entry.score || 0) + (code === myCode ? pendingCheerCount : 0);
    const above = entry.rank > 1 ? countries.find((c) => c.rank === entry.rank - 1) : null;

    const titleEl = document.createElement("div");
    titleEl.className = "race-tip-title";
    titleEl.textContent = `${entry.rank}. ${countryLabel(entry.code)}`;
    tooltipEl.appendChild(titleEl);

    const scoreEl = document.createElement("div");
    scoreEl.className = "race-tip-score";
    scoreEl.textContent = displayScore.toLocaleString(loc);
    tooltipEl.appendChild(scoreEl);

    const subEl = document.createElement("div");
    subEl.className = "race-tip-sub";
    if (above) {
      const gap = Math.max(1, Number(above.score) - displayScore);
      const arrow = document.createElement("span");
      arrow.textContent = "›";
      const miniFlag = makeFlagImg(above.code);
      miniFlag.className = "race-mini-flag";
      const gapTxt = document.createElement("span");
      gapTxt.textContent = `+${gap.toLocaleString(loc)}`;
      subEl.append(arrow, miniFlag, gapTxt);
    } else if (displayScore > 0) {
      subEl.textContent = t("raceRank1");
    } else {
      subEl.textContent = t("raceActive");
    }
    tooltipEl.appendChild(subEl);
  }

  tooltipEl.hidden = false;
  requestAnimationFrame(() => positionTooltipAbove(anchorEl));

  if (tooltipTimer) clearTimeout(tooltipTimer);
  tooltipTimer = setTimeout(hideTooltip, TOOLTIP_AUTO_HIDE_MS);
}

function renderCountdownOnly() {
  const el = document.getElementById("race-countdown");
  if (!el || !resetTargetMs) return;
  const remSec = Math.max(0, Math.round((resetTargetMs - Date.now()) / 1000));
  el.textContent = formatCountdown(remSec);
}

function computeTrackPercents(items, maxScore) {
  const n = items.length;
  if (n === 0) return [];
  const leftMin = 6;
  const rightMax = 83;
  if (n === 1) return [rightMax];

  const span = rightMax - leftMin;
  const minGap = Math.min(14.5, span / Math.max(1, n - 0.35));

  const pos = items.map((item, idx) => {
    const ratio = maxScore > 0 ? Math.max(0, Math.min(1, Number(item.score || 0) / maxScore)) : (idx / Math.max(1, n - 1));
    const curved = Math.pow(ratio, 0.72);
    return leftMin + curved * span;
  });

  pos[n - 1] = rightMax;
  for (let i = 1; i < n; i++) {
    if (pos[i] < pos[i - 1] + minGap) pos[i] = pos[i - 1] + minGap;
  }
  if (pos[n - 1] > rightMax) pos[n - 1] = rightMax;
  for (let i = n - 2; i >= 0; i--) {
    if (pos[i] > pos[i + 1] - minGap) pos[i] = pos[i + 1] - minGap;
  }
  if (pos[0] < leftMin) {
    pos[0] = leftMin;
    for (let i = 1; i < n; i++) {
      if (pos[i] < pos[i - 1] + minGap) pos[i] = pos[i - 1] + minGap;
    }
  }
  return pos;
}

function renderRaceUi(data) {
  if (!raceWrap || !trackEl) return;
  if (!enabled || !data) {
    raceWrap.hidden = true;
    hideTooltip();
    return;
  }

  const countries = Array.isArray(data.countries) ? data.countries : [];
  const myCode = String(data.country || guessClientCountry()).toUpperCase();
  let myEntry = countries.find((c) => c.code === myCode);
  if (!myEntry) {
    myEntry = { code: myCode, score: 0, rank: countries.length + 1 };
  }

  const top = countries.slice(0, MAX_FLAGS_TOP);
  const items = [];
  const myInTop = top.some((c) => c.code === myEntry.code);
  if (!myInTop) {
    items.push({ ...myEntry, isMe: true });
  }
  for (let i = top.length - 1; i >= 0; i--) {
    items.push({ ...top[i], isMe: top[i].code === myEntry.code });
  }

  const maxScore = top.length > 0 ? Math.max(1, Number(top[0].score || 0)) : 1;
  const pcts = computeTrackPercents(items, maxScore);

  trackEl.innerHTML = "";

  const rail = document.createElement("div");
  rail.className = "race-rail";
  rail.setAttribute("aria-hidden", "true");
  trackEl.appendChild(rail);

  let selectedAnchor = null;

  items.forEach((item, idx) => {
    const node = document.createElement("button");
    node.type = "button";
    node.className = "race-node is-clickable"
      + (item.isMe ? " is-me" : "")
      + (item.rank === 1 ? " is-lead" : "")
      + (selectedCode === item.code ? " is-selected" : "");
    node.dataset.code = item.code;
    node.style.left = `${pcts[idx].toFixed(2)}%`;
    node.setAttribute("aria-label", `${item.rank}. ${countryLabel(item.code)}: ${Number(item.score || 0).toLocaleString(getLocale())}`);

    const ring = document.createElement("span");
    ring.className = "race-flag-ring";
    ring.appendChild(makeFlagImg(item.code));

    const rk = document.createElement("span");
    rk.className = "race-rank";
    rk.textContent = String(item.rank);

    node.append(ring, rk);

    node.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (selectedCode === item.code && tooltipEl && !tooltipEl.hidden) {
        hideTooltip();
      } else {
        showTooltipFor(item.code, node);
      }
    });
    node.addEventListener("mouseenter", () => {
      if (typeof matchMedia === "function" && matchMedia("(hover: hover)").matches) {
        showTooltipFor(item.code, node);
      }
    });

    trackEl.appendChild(node);
    if (selectedCode === item.code) selectedAnchor = node;
  });

  const fin = document.createElement("button");
  fin.type = "button";
  fin.className = "race-node race-finish is-clickable" + (selectedCode === "__FINISH__" ? " is-selected" : "");
  fin.dataset.code = "__FINISH__";
  fin.style.left = "94.5%";
  fin.innerHTML = `
    <span class="race-finish-ico" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor">
        <rect x="3" y="3" width="4.5" height="4.5"/><rect x="12" y="3" width="4.5" height="4.5"/>
        <rect x="7.5" y="7.5" width="4.5" height="4.5"/><rect x="16.5" y="7.5" width="4.5" height="4.5"/>
        <rect x="3" y="12" width="4.5" height="4.5"/><rect x="12" y="12" width="4.5" height="4.5"/>
        <rect x="7.5" y="16.5" width="4.5" height="4.5"/><rect x="16.5" y="16.5" width="4.5" height="4.5"/>
      </svg>
    </span>
    <span id="race-countdown" class="race-rank">${formatCountdown(data.reset_in ?? 0)}</span>`;
  fin.addEventListener("click", (ev) => {
    ev.stopPropagation();
    if (selectedCode === "__FINISH__" && tooltipEl && !tooltipEl.hidden) {
      hideTooltip();
    } else {
      showTooltipFor("__FINISH__", fin);
    }
  });
  trackEl.appendChild(fin);
  if (selectedCode === "__FINISH__") selectedAnchor = fin;

  raceWrap.hidden = false;
  if (selectedAnchor) {
    showTooltipFor(selectedCode, selectedAnchor);
  }
}

function noteActivity() {
  const now = Date.now();
  const wasIdle = (now - lastActivityAt) >= IDLE_AFTER_MS;
  lastActivityAt = now;
  if (enabled && wasIdle && !document.hidden && errorStreak === 0) {
    scheduleNextPoll(2500);
  }
}

addEventListener("pointerdown", (e) => {
  const now = Date.now();
  if (now - lastPointerPingAt > 5000) {
    lastPointerPingAt = now;
    noteActivity();
  }
  if (!selectedCode) return;
  if (e.target?.closest?.("#race-bar")) return;
  hideTooltip();
}, { passive: true });

function computeNextPollDelay() {
  const now = Date.now();
  if (backoffUntilMs > now) {
    return Math.max(2500, backoffUntilMs - now);
  }
  const idle = (now - lastActivityAt) >= IDLE_AFTER_MS;
  const base = idle ? POLL_IDLE_MS : POLL_ACTIVE_MS;
  const jitter = idle ? POLL_IDLE_JITTER_MS : POLL_ACTIVE_JITTER_MS;
  return Math.round(base + (Math.random() * 2 - 1) * jitter);
}

function scheduleNextPoll(overrideMs = null) {
  if (pollTimer) {
    clearTimeout(pollTimer);
    pollTimer = null;
  }
  if (!enabled) return;
  const delay = typeof overrideMs === "number" ? Math.max(1000, overrideMs) : computeNextPollDelay();
  pollTimer = setTimeout(() => {
    pollTimer = null;
    if (!enabled) return;
    if (document.hidden) {
      scheduleNextPoll(POLL_IDLE_MS);
      return;
    }
    syncWithServer(true);
  }, delay);
}

async function syncWithServer(sendDeltas = false) {
  if (!enabled || inFlight) return;
  const now = Date.now();
  if (backoffUntilMs > now) {
    scheduleNextPoll(backoffUntilMs - now);
    return;
  }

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
      const sameOrigin = isSameOriginEndpoint(endpoint);
      let url = `${endpoint}${sep}country=${encodeURIComponent(cc)}`;
      const hdrs = {};
      if (lastEtag) {
        if (sameOrigin) {
          hdrs["If-None-Match"] = lastEtag;
        } else {
          // Cross-origin: pass ETag as query param to avoid CORS OPTIONS preflight overhead!
          url += `&etag=${encodeURIComponent(lastEtag)}`;
        }
      }
      resp = await fetch(url, {
        method: "GET",
        headers: hdrs,
        cache: "no-cache",
      });
    }

    // 304 Not Modified: nothing changed on server — zero JSON parsing & zero DOM rebuild!
    if (resp.status === 304) {
      errorStreak = 0;
      backoffUntilMs = 0;
      const hdrTag = resp.headers?.get?.("ETag");
      if (hdrTag) lastEtag = hdrTag;
      setOnlineConnectionState(true);
      renderCountdownOnly();
      if (lastState) {
        emitStatus("connected", t("onlineConnected", countryLabel(lastState.country)));
      }
      return;
    }

    // Backoff cleanly on server overload (429 / 503) respecting Retry-After
    if (resp.status === 429 || resp.status === 503) {
      const retrySec = Math.min(60, Math.max(3, parseInt(resp.headers?.get?.("Retry-After") || "0", 10) || 0));
      errorStreak = Math.min(5, errorStreak + 1);
      const waitMs = retrySec > 0
        ? retrySec * 1000 + Math.round(Math.random() * 1500)
        : Math.min(BACKOFF_MAX_MS, BACKOFF_BASE_MS * Math.pow(2, errorStreak - 1)) + Math.round(Math.random() * 2000);
      backoffUntilMs = Date.now() + waitMs;
      throw new Error(`HTTP ${resp.status}`);
    }

    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    if (!data || data.ok === false) throw new Error(data?.error || "Invalid response");

    errorStreak = 0;
    backoffUntilMs = 0;
    pendingCheerCount = 0;
    const newEtag = resp.headers?.get?.("ETag") || data.etag || "";
    if (newEtag) lastEtag = String(newEtag);

    lastState = data;
    resetTargetMs = Date.now() + Math.max(0, Number(data.reset_in) || 0) * 1000;
    applyServerTotals(data.boinks, data.jiggles, true);
    renderRaceUi(data);
    emitStatus("connected", t("onlineConnected", countryLabel(data.country)));
  } catch (err) {
    if (deltas.boinks > 0 || deltas.jiggles > 0) {
      restorePendingOnlineDeltas(deltas);
    }
    if (backoffUntilMs <= Date.now()) {
      errorStreak = Math.min(5, errorStreak + 1);
      const waitMs = Math.min(BACKOFF_MAX_MS, BACKOFF_BASE_MS * Math.pow(2, errorStreak - 1)) + Math.round(Math.random() * 1500);
      backoffUntilMs = Date.now() + waitMs;
    }
    setOnlineConnectionState(false);
    if (!lastState && raceWrap) raceWrap.hidden = true;
    emitStatus("error", t("onlineErrMsg", err?.message || t("offline")));
  } finally {
    inFlight = false;
    // Always reset next poll cleanly after every POST or GET (no redundant immediate GET!)
    scheduleNextPoll();
  }
}

function scheduleFlush() {
  if (!enabled) return;
  lastActivityAt = Date.now();
  pendingCheerCount++;
  const meNode = trackEl?.querySelector(".race-node.is-me .race-flag-ring");
  if (meNode) {
    meNode.animate([{ transform: "scale(1.18)" }, { transform: "scale(1)" }], { duration: 190, easing: "ease-out" });
  }
  if (flushTimer) return;
  const waitMs = Math.max(FLUSH_DEBOUNCE_MS, backoffUntilMs - Date.now());
  flushTimer = setTimeout(() => {
    flushTimer = null;
    syncWithServer(true);
  }, waitMs);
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

  if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; }
  if (flushTimer) { clearTimeout(flushTimer); flushTimer = null; }
  if (clockTimer) { clearInterval(clockTimer); clockTimer = null; }

  if (!want) {
    lastEtag = "";
    errorStreak = 0;
    backoffUntilMs = 0;
    hideTooltip();
    if (raceWrap) raceWrap.hidden = true;
    emitStatus("offline", t("onlineOffMsg"));
    return;
  }

  if (prevUrl !== serverUrl) {
    lastState = null;
    lastEtag = "";
  }
  errorStreak = 0;
  backoffUntilMs = 0;
  lastActivityAt = Date.now();
  emitStatus("connecting", t("onlineConnMsg"));
  syncWithServer(false);
  clockTimer = setInterval(renderCountdownOnly, 15000);
}

export function refreshOnlineRaceNow() {
  if (!enabled) return;
  errorStreak = 0;
  backoffUntilMs = 0;
  syncWithServer(true);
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
    lastActivityAt = Date.now();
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
