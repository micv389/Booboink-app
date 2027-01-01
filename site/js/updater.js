import { onLangChange, t } from "./i18n.js";
import { HOSTED_WEB } from "./settings.js";
// Booboink Universal Edition · micv389 · v2.9.2 — Fork von SlimeCodex/Booboink (MIT)
// Universal GitHub Update Checker & Notification UI (works on Desktop/Docker via /api/update and natively on Android WebView).
const DEFAULT_VERSION = "2.9.2";
const UPDATE_REPO = "micv389/Booboink-app";
const CACHE_KEY = "booboink_update_cache_v1";
const DISMISS_KEY = "booboink_update_dismissed_v1";
const TOKEN_KEY = "booboink_github_token_v1";
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

function getBridge() {
  return typeof window !== "undefined" ? window.BooboinkAndroid ?? null : null;
}

function getCurrentVersion() {
  try {
    const bv = getBridge()?.getAppVersion?.();
    if (bv && typeof bv === "string" && bv.trim()) return bv.trim().replace(/^v/i, "");
  } catch {
    // ignore
  }
  return DEFAULT_VERSION;
}

function detectClientPlatform() {
  if (getBridge()) return "Android App";
  const ua = navigator.userAgent || "";
  if (/Android/i.test(ua)) return "Android";
  if (/Win/i.test(ua)) return "Windows";
  if (/Mac/i.test(ua)) return "macOS";
  if (/Linux/i.test(ua)) return "Linux";
  return "Web";
}

function parseSemver(v) {
  const nums = (String(v || "").replace(/^v/i, "").match(/\d+/g) || []).slice(0, 4).map(Number);
  return nums.length ? nums : [0];
}

function isNewerVersion(latest, current) {
  if (!latest) return false;
  const a = parseSemver(latest);
  const b = parseSemver(current);
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const av = a[i] ?? 0;
    const bv = b[i] ?? 0;
    if (av !== bv) return av > bv;
  }
  return false;
}

function pickClientAsset(assets) {
  if (!Array.isArray(assets)) return { rec: null, android: null };
  const pack = (a) => ({
    name: String(a.name || ""),
    url: String(a.browser_download_url || ""),
    size: Number(a.size || 0),
  });
  let android = null;
  let rec = null;
  const ua = navigator.userAgent || "";
  const isAndroid = Boolean(getBridge()) || /Android/i.test(ua);
  const isWin = /Win/i.test(ua);
  const isMac = /Mac/i.test(ua) && !/iPhone|iPad/i.test(ua);
  const isLinux = /Linux/i.test(ua) && !isAndroid;

  for (const a of assets) {
    const low = String(a?.name || "").toLowerCase();
    if (low.endsWith(".apk") && !android) android = pack(a);
    if (isAndroid && low.endsWith(".apk")) rec = pack(a);
    else if (isWin && low.endsWith(".exe")) rec = pack(a);
    else if (isMac && low.includes("macos") && low.endsWith(".zip")) rec = pack(a);
    else if (isLinux && low.includes("linux") && low.endsWith(".tar.gz")) rec = pack(a);
  }
  if (!rec && isAndroid && android) rec = android;
  return { rec, android };
}

function formatDateDE(iso) {
  const s = String(iso || "").slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const [y, m, d] = s.split("-");
    return `${d}.${m}.${y}`;
  }
  return s;
}

function formatNowDE() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function readLocalToken() {
  try {
    return (localStorage.getItem(TOKEN_KEY) || "").trim();
  } catch {
    return "";
  }
}

function saveLocalToken(tok) {
  try {
    if (tok) localStorage.setItem(TOKEN_KEY, tok);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}

function readCachedState() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function writeCachedState(st) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(st));
  } catch {
    // ignore
  }
}

function getDismissedVersion() {
  try {
    return (localStorage.getItem(DISMISS_KEY) || "").trim();
  } catch {
    return "";
  }
}

function setDismissedVersion(ver) {
  try {
    localStorage.setItem(DISMISS_KEY, String(ver || "").trim());
  } catch {
    // ignore
  }
}

function openExternal(url) {
  if (!url) return;
  const bridge = getBridge();
  if (bridge?.openExternalUrl) {
    try {
      bridge.openExternalUrl(url);
      return;
    } catch {
      // fallback below
    }
  }
  window.open(url, "_blank", "noopener,noreferrer");
}

async function fetchDirectGithub(currentVer) {
  const urls = [
    `https://api.github.com/repos/${UPDATE_REPO}/releases/latest`,
    `https://api.github.com/repos/${UPDATE_REPO}/releases?per_page=1`,
  ];
  const tok = readLocalToken();
  const authModes = tok ? [true, false] : [false];
  let payload = null;
  let lastErr = "";

  for (const useTok of authModes) {
    for (let i = 0; i < urls.length; i++) {
      try {
        const headers = { Accept: "application/vnd.github+json" };
        if (useTok && tok) headers.Authorization = `Bearer ${tok}`;
        const resp = await fetch(urls[i], { headers, cache: "no-store" });
        if (!resp.ok) {
          lastErr = `HTTP ${resp.status}`;
          if (resp.status === 404 && i === 0) continue;
          if ((resp.status === 401 || resp.status === 403 || resp.status === 404) && useTok) break;
          continue;
        }
        const data = await resp.json();
        if (Array.isArray(data) && data.length && data[0]?.tag_name) {
          payload = data[0];
          break;
        }
        if (data && typeof data === "object" && data.tag_name) {
          payload = data;
          break;
        }
      } catch (err) {
        lastErr = err?.message || "Netzwerkfehler";
      }
    }
    if (payload) break;
  }

  const now = Date.now();
  const base = {
    source: "direct",
    repo: UPDATE_REPO,
    current_version: currentVer,
    platform: detectClientPlatform(),
    checked: true,
    checked_at: now,
    checked_str: formatNowDE(),
    has_token: Boolean(tok),
    release_url: `https://github.com/${UPDATE_REPO}/releases`,
    latest_tag: "",
    latest_version: "",
    update_available: false,
    published_at: "",
    notes: "",
    error: "",
    recommended_asset: null,
    android_asset: null,
  };

  if (!payload) {
    base.error = lastErr || "Kein Release gefunden";
    return base;
  }

  const tag = String(payload.tag_name || "").trim();
  const ver = tag.replace(/^v/i, "");
  const { rec, android } = pickClientAsset(payload.assets || []);
  return {
    ...base,
    latest_tag: tag,
    latest_version: ver,
    update_available: isNewerVersion(ver, currentVer),
    release_url: String(payload.html_url || base.release_url),
    published_at: formatDateDE(payload.published_at),
    notes: String(payload.body || "").slice(0, 1500),
    recommended_asset: rec,
    android_asset: android,
  };
}

let serverApiAvailable = null;

async function queryUpdateState(force = false) {
  const currentVer = getCurrentVersion();

  // On Desktop / Docker (booboink.py), use /api/update first
  if (!getBridge() && serverApiAvailable !== false) {
    try {
      const resp = await fetch(`/api/update${force ? "?force=1" : ""}`, { cache: "no-store" });
      if (resp.ok) {
        const data = await resp.json();
        if (data && typeof data === "object" && "current_version" in data) {
          serverApiAvailable = true;
          return { ...data, source: "server" };
        }
      } else if (resp.status === 404) {
        serverApiAvailable = false;
      }
    } catch {
      serverApiAvailable = false;
    }
  }

  // Direct client-side check (Android WebView or static hosting) with 6h localStorage cache
  if (!force) {
    const cached = readCachedState();
    if (cached && cached.current_version === currentVer && (Date.now() - Number(cached.checked_at || 0)) < CACHE_TTL_MS) {
      return cached;
    }
  }

  const fresh = await fetchDirectGithub(currentVer);
  writeCachedState(fresh);
  return fresh;
}

export function initUpdater() {
  const gearDot = document.getElementById("gear-dot");
  const toast = document.getElementById("update-toast");
  const toastTitle = document.getElementById("update-toast-title");
  const toastSub = document.getElementById("update-toast-sub");
  const toastDownload = document.getElementById("update-toast-dl");
  const toastClose = document.getElementById("update-toast-close");

  const verEl = document.getElementById("sys-version");
  const statusEl = document.getElementById("sys-update-status");
  const checkBtn = document.getElementById("btn-check-update");
  const dlBtn = document.getElementById("btn-download-update");
  const releaseBtn = document.getElementById("btn-open-releases");


  let latestState = null;

  const progWrap = document.getElementById("sys-update-prog");
  const progFill = document.getElementById("sys-update-prog-fill");
  const progTxt = document.getElementById("sys-update-prog-txt");
  let serverBootId = "";
  let selfUpdatePoll = null;

  function showUpdateProgress(pct, msg, isErr = false) {
    if (progWrap) progWrap.classList.add("show");
    if (progFill) {
      progFill.style.width = `${Math.max(0, Math.min(100, Number(pct) || 0))}%`;
      progFill.classList.toggle("err", Boolean(isErr));
    }
    if (progTxt) progTxt.textContent = msg || "";
    if (toastSub && msg) toastSub.textContent = msg;
  }

  window.onAndroidApkUpdateProgress = (pct, msg, done, err) => {
    showUpdateProgress(pct, err ? `${t("updErrorPrefix")}: ${err}` : msg, Boolean(err));
    const busy = !done && !err;
    if (dlBtn) dlBtn.disabled = busy;
    if (toastDownload) toastDownload.disabled = busy;
  };

  function canDirectUpdate(st) {
    if (getBridge()?.installApkUpdate && st?.android_asset?.url) return "android";
    if (st?.source === "server" && st?.can_self_update) return "server";
    return "link";
  }

  function primaryDownload(st) {
    const mode = canDirectUpdate(st);
    const isAndr = Boolean(getBridge()) || /Android/i.test(navigator.userAgent || "");
    if (mode === "android") return { url: st.android_asset.url, label: t("updDirectBtn"), mode };
    if (mode === "server") return { url: st.recommended_asset?.url || st.release_url, label: t("updDirectBtn"), mode };
    if (isAndr && st?.android_asset?.url) return { url: st.android_asset.url, label: "APK laden", mode: "link" };
    if (st?.recommended_asset?.url) {
      const n = st.recommended_asset.name || "";
      const lbl = n.endsWith(".exe") ? "Windows .exe laden"
        : n.endsWith(".apk") ? "APK laden"
        : n.endsWith(".tar.gz") ? "Linux-Paket laden"
        : t("updDownload");
      return { url: st.recommended_asset.url, label: lbl, mode: "link" };
    }
    return { url: st?.release_url || `https://github.com/${UPDATE_REPO}/releases`, label: "Release öffnen", mode: "link" };
  }

  async function triggerOneClickUpdate() {
    const st = latestState;
    const dl = primaryDownload(st);
    if (dl.mode === "android") {
      try {
        if (dlBtn) dlBtn.disabled = true;
        if (toastDownload) toastDownload.disabled = true;
        showUpdateProgress(5, t("updDlVer", st.latest_version || ""));
        getBridge().installApkUpdate(String(dl.url), String(st.latest_version || ""));
        return;
      } catch (e) {
        showUpdateProgress(0, `${t("updErrorPrefix")}: ${e?.message || e}`, true);
      }
    }
    if (dl.mode === "server") {
      if (dlBtn) { dlBtn.disabled = true; dlBtn.textContent = t("updRunning"); }
      if (toastDownload) { toastDownload.disabled = true; toastDownload.textContent = t("updLoading"); }
      showUpdateProgress(6, t("updStartAuto", st.latest_version || ""));
      try {
        const resp = await fetch("/api/install_github_update", { method: "POST" });
        const d = await resp.json();
        if (!d.ok) {
          showUpdateProgress(0, `${t("updErrorPrefix")}: ${d.error || t("updFailed")}`, true);
          if (dlBtn) { dlBtn.disabled = false; dlBtn.textContent = t("updDirectBtn"); }
          if (toastDownload) { toastDownload.disabled = false; toastDownload.textContent = t("updUpdateShort"); }
          return;
        }
        if (selfUpdatePoll) clearInterval(selfUpdatePoll);
        selfUpdatePoll = setInterval(async () => {
          try {
            const hr = await fetch("/health?t=" + Date.now(), { cache: "no-store" });
            if (!hr.ok) return;
            const hd = await hr.json();
            if (serverBootId && hd.boot_id && hd.boot_id !== serverBootId) {
              clearInterval(selfUpdatePoll);
              location.reload();
              return;
            }
            const au = hd.auto_update;
            if (au && au.status !== "idle") {
              showUpdateProgress(au.percent || 0, au.status === "error" ? `${t("updErrorPrefix")}: ${au.error}` : au.phase, au.status === "error");
              if (au.status === "error") {
                clearInterval(selfUpdatePoll);
                if (dlBtn) { dlBtn.disabled = false; dlBtn.textContent = t("updDirectBtn"); }
                if (toastDownload) { toastDownload.disabled = false; toastDownload.textContent = t("updUpdateShort"); }
              }
            }
          } catch {
            showUpdateProgress(100, t("updRestarting"));
          }
        }, 900);
        return;
      } catch (e) {
        showUpdateProgress(0, t("updConnErr"), true);
        if (dlBtn) { dlBtn.disabled = false; dlBtn.textContent = t("updDirectBtn"); }
        if (toastDownload) { toastDownload.disabled = false; toastDownload.textContent = t("updUpdateShort"); }
        return;
      }
    }
    openExternal(dl.url);
  }

  function renderState(st, showToastEvenIfDismissed = false) {
    latestState = st;
    if (st?.boot_id && !serverBootId) serverBootId = st.boot_id;
    const cur = st?.current_version || getCurrentVersion();
    const plat = st?.platform || detectClientPlatform();
    syncVerTags(cur);
    if (verEl) verEl.textContent = `v${cur} · ${plat}`;

    const hasUpdate = Boolean(st?.update_available && st?.latest_version);
    if (gearDot) gearDot.hidden = !hasUpdate;

    const dl = primaryDownload(st);

    if (statusEl) {
      if (!st || !st.checked) {
        statusEl.textContent = t("updChecking");
        statusEl.className = "update-status";
      } else if (st.error) {
        statusEl.textContent = st.error === "HTTP 404"
          ? `Noch kein Release auf GitHub (${st.checked_str})`
          : `Prüfung fehlgeschlagen: ${st.error}`;
        statusEl.className = "update-status warn";
      } else if (hasUpdate) {
        const pub = st.published_at ? ` (${st.published_at})` : "";
        statusEl.textContent = t("updNewAvail", st.latest_version, pub);
        statusEl.className = "update-status avail";
      } else {
        statusEl.textContent = t("updUpToDate", cur, st.checked_str);
        statusEl.className = "update-status ok";
      }
    }

    if (dlBtn) {
      dlBtn.hidden = !hasUpdate;
      dlBtn.textContent = `${dl.label} (v${st?.latest_version || ""})`;
    }

    if (toast) {
      const dismissed = getDismissedVersion();
      const shouldShow = hasUpdate && (showToastEvenIfDismissed || dismissed !== st.latest_version);
      toast.hidden = !shouldShow;
      if (shouldShow) {
        if (toastTitle) toastTitle.textContent = t("updToastTitle", st.latest_version);
        if (toastSub) toastSub.textContent = t("updToastSub", cur, st.latest_version);
        if (toastDownload) toastDownload.textContent = dl.label;
      }
    }

    // Trigger native Android Push Notification once per new version!
    if (hasUpdate) {
      try {
        getBridge()?.notifyUpdate?.(
          String(st.latest_version || ""),
          String(cur),
          String(dl.url || ""),
          String(st.release_url || "")
        );
      } catch {
        // ignore
      }
    }
  }

  async function runCheck(force = false) {
    if (checkBtn) {
      checkBtn.disabled = true;
      checkBtn.textContent = t("updSearching");
    }
    try {
      const st = await queryUpdateState(force);
      renderState(st, force);
    } finally {
      if (checkBtn) {
        checkBtn.disabled = false;
        checkBtn.textContent = t("updCheckBtn");
      }
    }
  }

  const syncVerTags = (v) => { for (const el of document.querySelectorAll("[data-app-ver]")) el.textContent = `v${v}`; };
  syncVerTags(getCurrentVersion());
  document.getElementById("btn-open-fork")?.addEventListener("click", () => {
    openExternal(`https://github.com/${UPDATE_REPO}`);
  });
  document.getElementById("btn-open-upstream")?.addEventListener("click", () => {
    openExternal("https://github.com/SlimeCodex/Booboink");
  });
  document.getElementById("btn-open-mirava")?.addEventListener("click", () => {
    openExternal("https://github.com/0xMiraqle/MIRAVA");
  });

  // Public webserver visitors never self-update the server, but get a tailored App / Desktop download hint:
  const dlSec = document.getElementById("section-downloads");
  const dlBanner = document.getElementById("download-banner");
  if (HOSTED_WEB) {
    const updSec = document.getElementById("section-updates");
    if (updSec) updSec.hidden = true;
    if (toast) toast.hidden = true;
    if (gearDot) gearDot.hidden = true;

    const releasesUrl = `https://github.com/${UPDATE_REPO}/releases/latest`;
    const ua = navigator.userAgent || "";
    const platKey = /Android/i.test(ua) ? "android"
      : /iPhone|iPad|iPod/i.test(ua) ? "ios"
      : /Win/i.test(ua) ? "windows"
      : /Mac/i.test(ua) ? "macos"
      : "linux";

    const bTitle = document.getElementById("dl-banner-title");
    const bSub = document.getElementById("dl-banner-sub");
    const bBtn = document.getElementById("dl-banner-btn");
    const bClose = document.getElementById("dl-banner-close");
    const dlCardBtn = document.getElementById("btn-web-dl-primary");
    const dlAllBtn = document.getElementById("btn-web-dl-all");
    const dlCardDesc = document.getElementById("web-dl-desc");

    const titleKey = `webDlTitle_${platKey}`;
    const subKey = `webDlSub_${platKey}`;
    const btnKey = `webDlBtn_${platKey}`;

    if (bTitle) bTitle.textContent = t(titleKey);
    if (bSub) bSub.textContent = t(subKey);
    if (bBtn) {
      bBtn.textContent = t(btnKey);
      bBtn.addEventListener("click", () => openExternal(releasesUrl));
    }
    if (dlSec) dlSec.hidden = false;
    if (dlCardDesc) dlCardDesc.textContent = t("webDlCardDesc");
    if (dlCardBtn) {
      dlCardBtn.textContent = t(btnKey);
      dlCardBtn.addEventListener("click", () => openExternal(releasesUrl));
    }
    dlAllBtn?.addEventListener("click", () => openExternal(releasesUrl));

    const DL_DISMISS_KEY = "booboink_web_dl_dismissed_v1";
    const DISMISS_TTL_MS = 14 * 24 * 60 * 60 * 1000;
    let dismissedUntil = 0;
    try { dismissedUntil = Number(localStorage.getItem(DL_DISMISS_KEY) || "0"); } catch { /* ignore */ }

    bClose?.addEventListener("click", () => {
      if (dlBanner) dlBanner.hidden = true;
      try { localStorage.setItem(DL_DISMISS_KEY, String(Date.now() + DISMISS_TTL_MS)); } catch { /* ignore */ }
    });

    if (dlBanner && Date.now() > dismissedUntil) {
      setTimeout(() => {
        if (dlBanner) dlBanner.hidden = false;
      }, 2200);
    }
    return;
  } else {
    if (dlSec) dlSec.hidden = true;
    if (dlBanner) dlBanner.hidden = true;
  }

  if (verEl) verEl.textContent = `v${getCurrentVersion()} · ${detectClientPlatform()}`;

  checkBtn?.addEventListener("click", () => runCheck(true));
  dlBtn?.addEventListener("click", () => triggerOneClickUpdate());
  releaseBtn?.addEventListener("click", () => {
    openExternal(latestState?.release_url || `https://github.com/${UPDATE_REPO}/releases`);
  });
  toastDownload?.addEventListener("click", () => triggerOneClickUpdate());
  toastClose?.addEventListener("click", () => {
    if (latestState?.latest_version) setDismissedVersion(latestState.latest_version);
    if (toast) toast.hidden = true;
  });



  // Gentle automatic check shortly after launch + every 6 hours while open
  setTimeout(() => runCheck(false), 2600);
  setInterval(() => runCheck(false), CACHE_TTL_MS);
}
