import { onLangChange, t } from "./i18n.js";
import { HOSTED_WEB } from "./settings.js";
// Booboink Universal Edition · micv389 · v3.0.2 — Fork von SlimeCodex/Booboink (MIT)
// Universal GitHub Update Checker & Notification UI (works on Desktop/Docker via /api/update and natively on Android WebView).
const DEFAULT_VERSION = "3.0.2";
export const UPDATE_REPO = "micv389/Booboink-app";
const CACHE_KEY = "booboink_update_cache_v2";
const DISMISS_KEY = "booboink_update_dismissed_v1";
const TOKEN_KEY = "booboink_github_token_v1";
const LAUNCH_COOLDOWN_MS = 45 * 1000; // 45s cooldown so opening the app always checks live without reload spam
const RESUME_COOLDOWN_MS = 2 * 60 * 1000; // 2 min cooldown when returning to the app from background
const PERIODIC_INTERVAL_MS = 30 * 60 * 1000; // 30 min periodic check while app stays open
const PENDING_CACHE_TTL_MS = 2 * 60 * 1000; // 2 min recheck while GitHub Actions is still uploading assets
const RATE_LIMIT_BACKOFF_MS = 15 * 60 * 1000; // 15 min backoff if GitHub returns HTTP 403/429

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

function isReadyReleaseAsset(a) {
  if (!a || typeof a !== "object") return false;
  const name = String(a.name || "").trim();
  const url = String(a.browser_download_url || a.url || "").trim();
  const size = Number(a.size || 0);
  const state = a.state ? String(a.state).toLowerCase() : "uploaded";
  return Boolean(name && url && size > 0 && state === "uploaded");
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
    if (!isReadyReleaseAsset(a)) continue;
    const low = String(a.name || "").toLowerCase();
    if (low.endsWith(".apk") && !android) android = pack(a);
    if (isAndroid && low.endsWith(".apk") && !rec) rec = pack(a);
    else if (isWin && low.endsWith(".exe") && !rec) rec = pack(a);
    else if (isMac && low.includes("macos") && low.endsWith(".zip") && !rec) rec = pack(a);
    else if (isLinux && low.includes("linux") && low.endsWith(".tar.gz") && !rec) rec = pack(a);
  }
  if (!rec && isAndroid && android) rec = android;
  return { rec, android };
}

function hasRequiredPlatformAsset(st) {
  if (!st || typeof st !== "object") return false;
  if (getBridge()) {
    return Boolean(st.android_asset?.url && Number(st.android_asset.size || 0) > 0);
  }
  if (st.source === "server") {
    if (typeof st.asset_ready === "boolean") return st.asset_ready;
    return Boolean(st.recommended_asset?.url && Number(st.recommended_asset.size || 0) > 0);
  }
  const ua = navigator.userAgent || "";
  if (/Android/i.test(ua)) {
    return Boolean(st.android_asset?.url && Number(st.android_asset.size || 0) > 0);
  }
  return Boolean(st.recommended_asset?.url && Number(st.recommended_asset.size || 0) > 0);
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
  const newer = isNewerVersion(ver, currentVer);
  const assetReady = Boolean(getBridge())
    ? Boolean(android?.url && android.size > 0)
    : Boolean(rec?.url && rec.size > 0);
  return {
    ...base,
    latest_tag: tag,
    latest_version: ver,
    update_available: newer && assetReady,
    asset_ready: assetReady,
    asset_pending: newer && !assetReady,
    release_url: String(payload.html_url || base.release_url),
    published_at: formatDateDE(payload.published_at),
    notes: String(payload.body || "").slice(0, 1500),
    recommended_asset: rec,
    android_asset: android,
  };
}

let serverApiAvailable = null;

async function queryUpdateState(force = false, maxAgeMs = LAUNCH_COOLDOWN_MS) {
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

  // Direct client-side check (Android WebView or static hosting) with short launch/resume cooldown
  const cached = readCachedState();
  const now = Date.now();
  if (!force && cached && cached.current_version === currentVer) {
    if (Number(cached.rate_limited_until || 0) > now) {
      return cached;
    }
    const age = now - Number(cached.checked_at || 0);
    const effTtl = cached.asset_pending ? Math.min(maxAgeMs, PENDING_CACHE_TTL_MS) : maxAgeMs;
    if (age >= 0 && age < effTtl) {
      return cached;
    }
  }

  const fresh = await fetchDirectGithub(currentVer);
  const isRateLimited = fresh.error === "HTTP 403" || fresh.error === "HTTP 429";
  if (isRateLimited) {
    const backoffUntil = Date.now() + RATE_LIMIT_BACKOFF_MS;
    if (!force && cached && cached.current_version === currentVer && !cached.error) {
      const kept = { ...cached, rate_limited_until: backoffUntil };
      writeCachedState(kept);
      return kept;
    }
    fresh.rate_limited_until = backoffUntil;
  }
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
      const lbl = n.endsWith(".exe") ? t("updDlWin")
        : n.endsWith(".apk") ? t("updDlApk")
        : n.endsWith(".tar.gz") ? t("updDlLinux")
        : t("updDownload");
      return { url: st.recommended_asset.url, label: lbl, mode: "link" };
    }
    return { url: st?.release_url || `https://github.com/${UPDATE_REPO}/releases`, label: t("updOpenRelease"), mode: "link" };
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

    const hasUpdate = Boolean(st?.update_available && st?.latest_version && hasRequiredPlatformAsset(st));
    if (gearDot) gearDot.hidden = !hasUpdate;

    const dl = primaryDownload(st);

    if (statusEl) {
      if (!st || !st.checked) {
        statusEl.textContent = t("updChecking");
        statusEl.className = "update-status";
      } else if (st.error) {
        statusEl.textContent = st.error === "HTTP 404"
          ? t("updNoReleaseYet", st.checked_str)
          : t("updCheckFailed", st.error);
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

  let pendingRetryTimer = null;
  let checkInFlight = false;

  async function runCheck(force = false, maxAgeMs = LAUNCH_COOLDOWN_MS) {
    if (checkInFlight) return;
    checkInFlight = true;
    if (checkBtn) {
      checkBtn.disabled = true;
      checkBtn.textContent = t("updSearching");
    }
    try {
      const st = await queryUpdateState(force, maxAgeMs);
      renderState(st, force);
      if (pendingRetryTimer) {
        clearTimeout(pendingRetryTimer);
        pendingRetryTimer = null;
      }
      if (st?.asset_pending) {
        pendingRetryTimer = setTimeout(() => runCheck(false, PENDING_CACHE_TTL_MS), PENDING_CACHE_TTL_MS + 10000);
      }
    } finally {
      checkInFlight = false;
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
  document.getElementById("btn-open-natupy")?.addEventListener("click", () => {
    openExternal("https://github.com/mino-minomushi/NatuPy");
  });

  // Public webserver visitors never self-update the server, but get a compact multi-platform
  // Download Hub that strictly verifies which files actually exist in the latest GitHub Release.
  const dlSec = document.getElementById("section-downloads");
  const dlBanner = document.getElementById("download-banner");
  const dlTopBtn = document.getElementById("btn-web-downloads");
  const dlModal = document.getElementById("download-modal");
  const dlModalBackdrop = document.getElementById("download-modal-backdrop");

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

    const PLATFORM_SPECS = [
      {
        id: "android",
        nameKey: "dlPlat_android",
        subKey: "dlSub_android",
        ext: "APK",
        match: (n) => /android.*\.apk$/i.test(n) || /\.apk$/i.test(n),
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M10 18h4"/></svg>',
      },
      {
        id: "windows",
        nameKey: "dlPlat_windows",
        subKey: "dlSub_windows",
        ext: "EXE",
        match: (n) => /windows.*\.exe$/i.test(n) || /\.exe$/i.test(n),
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
      },
      {
        id: "macos",
        nameKey: "dlPlat_macos",
        subKey: "dlSub_macos",
        ext: "ZIP",
        match: (n) => /macos.*\.(zip|dmg|tar\.gz)$/i.test(n),
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="12" rx="2"/><path d="M2 19h20"/></svg>',
      },
      {
        id: "linux",
        nameKey: "dlPlat_linux",
        subKey: "dlSub_linux",
        ext: "TAR.GZ",
        match: (n) => /linux.*\.(tar\.gz|appimage|deb|zip)$/i.test(n),
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/></svg>',
      },
      {
        id: "hybrid",
        nameKey: "dlPlat_hybrid",
        subKey: "dlSub_hybrid",
        ext: "ZIP",
        match: (n) => /hybrid.*\.zip$/i.test(n),
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3z"/><path d="M12 12 4 7.5M12 12l8-4.5M12 12v9"/></svg>',
      },
      {
        id: "docker",
        nameKey: "dlPlat_docker",
        subKey: "dlSub_docker",
        ext: "ZIP",
        match: (n) => /docker.*\.zip$/i.test(n),
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><circle cx="7" cy="7.5" r="0.8" fill="currentColor"/><circle cx="7" cy="16.5" r="0.8" fill="currentColor"/></svg>',
      },
    ];

    const fmtMb = (bytes) => {
      const n = Number(bytes) || 0;
      if (n <= 0) return "";
      const mb = n / (1024 * 1024);
      return `${mb >= 10 ? mb.toFixed(1) : mb.toFixed(2)} MB`;
    };

    const REL_CACHE_KEY = "booboink_web_releases_v2";
    const WEB_REL_TTL_MS = 10 * 60 * 1000; // 10 min cache so newly built or skipped release assets update quickly
    let releaseData = null;
    let relState = "loading"; // "loading" | "ready" | "error"

    try {
      const raw = localStorage.getItem(REL_CACHE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && p.version && Array.isArray(p.assets)) {
          releaseData = p;
          relState = "ready";
        }
      }
    } catch {
      // ignore
    }

    function findAsset(matchFn) {
      if (relState !== "ready" || !releaseData || !Array.isArray(releaseData.assets)) return null;
      const hit = releaseData.assets.find((a) => a?.name && a?.url && Number(a.size || 0) > 0 && matchFn(a.name));
      return hit ? { url: hit.url, sizeTxt: fmtMb(hit.size), filename: hit.name } : null;
    }

    const modalGrid = document.getElementById("dl-modal-grid");
    const sysGrid = document.getElementById("web-dl-grid");
    const modalVer = document.getElementById("dl-modal-ver");
    const modalStatus = document.getElementById("dl-modal-status");
    const sysStatus = document.getElementById("web-dl-status");
    const modalIos = document.getElementById("dl-modal-ios");
    const modalWebLink = document.getElementById("dl-modal-webserver");
    const modalAllLink = document.getElementById("dl-modal-all");
    const sysWebLink = document.getElementById("btn-web-dl-webserver");
    const sysAllLink = document.getElementById("btn-web-dl-all");

    function renderGridInto(container) {
      if (!container) return;
      container.innerHTML = "";
      for (const spec of PLATFORM_SPECS) {
        const hit = findAsset(spec.match);
        const isRec = spec.id === platKey;
        const avail = Boolean(hit);
        const el = document.createElement(avail ? "a" : "div");
        el.className = "dl-plat-card"
          + (avail && isRec ? " is-rec" : "")
          + (relState === "loading" ? " is-loading" : !avail ? " is-unavail" : "");

        if (avail) {
          el.href = hit.url;
          el.target = "_blank";
          el.rel = "noopener noreferrer";
          el.setAttribute("download", hit.filename);
        } else {
          el.setAttribute("aria-disabled", "true");
        }

        const rightTag = avail
          ? `<span class="dl-plat-go" aria-hidden="true">&#8595; ${hit.sizeTxt || spec.ext}</span>`
          : `<span class="dl-plat-na" aria-hidden="true">${relState === "loading" ? "…" : "&mdash;"}</span>`;

        const subLine = avail
          ? (isRec
            ? `<span class="dl-plat-sub">${spec.ext}</span><span class="dl-rec-dot">${t("dlRecommended")}</span>`
            : `<span class="dl-plat-sub">${t(spec.subKey)}</span>`)
          : `<span class="dl-plat-sub">${relState === "loading" ? t("dlChecking") : t("dlNotInRelease")}</span>`;

        el.innerHTML = `
          <div class="dl-plat-top">
            <span class="dl-plat-ico" aria-hidden="true">${spec.icon}</span>
            <span class="dl-plat-name">${t(spec.nameKey)}</span>
            ${rightTag}
          </div>
          <div class="dl-plat-bot">${subLine}</div>
        `;
        container.appendChild(el);
      }
    }

    function updateStatusLine(el) {
      if (!el) return;
      if (relState === "loading") {
        el.hidden = false;
        el.textContent = t("dlCheckingHint");
      } else if (relState === "error") {
        el.hidden = false;
        el.textContent = t("dlCheckFailed");
      } else {
        el.hidden = true;
        el.textContent = "";
      }
    }

    function renderAllDownloadViews() {
      const ver = releaseData?.version || getCurrentVersion();
      if (modalVer) modalVer.textContent = `v${ver}`;
      updateStatusLine(modalStatus);
      updateStatusLine(sysStatus);
      renderGridInto(modalGrid);
      renderGridInto(sysGrid);
      if (modalIos) modalIos.classList.toggle("is-rec", platKey === "ios");

      const webHit = findAsset((n) => /webserver.*\.zip$/i.test(n));
      const webLbl = webHit?.sizeTxt ? `${t("dlWebserverZip")} (${webHit.sizeTxt})` : t("dlWebserverZip");
      for (const linkEl of [modalWebLink, sysWebLink]) {
        if (!linkEl) continue;
        if (webHit) {
          linkEl.hidden = false;
          linkEl.href = webHit.url;
          linkEl.setAttribute("download", webHit.filename);
          linkEl.textContent = webLbl;
        } else {
          linkEl.hidden = true;
          linkEl.removeAttribute("href");
        }
      }
      const relUrl = releaseData?.releaseUrl || releasesUrl;
      if (modalAllLink) modalAllLink.href = relUrl;
      if (sysAllLink) sysAllLink.href = relUrl;
    }

    let fetchingRel = false;
    async function refreshPublicReleaseAssets(force = false) {
      if (fetchingRel) return;
      const cacheFresh = releaseData && (Date.now() - (releaseData.fetchedAt || 0) < WEB_REL_TTL_MS);
      if (!force && cacheFresh) return;
      fetchingRel = true;
      if (!releaseData) {
        relState = "loading";
        renderAllDownloadViews();
      }
      try {
        const resp = await fetch(`https://api.github.com/repos/${UPDATE_REPO}/releases/latest`, {
          headers: { Accept: "application/vnd.github+json" },
          cache: "no-store",
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = await resp.json();
        const tag = String(data.tag_name || "").replace(/^v/i, "").trim();
        const assets = (Array.isArray(data.assets) ? data.assets : [])
          .filter((a) => isReadyReleaseAsset(a))
          .map((a) => ({ name: String(a.name), url: String(a.browser_download_url), size: Number(a.size || 0) }));
        if (tag) {
          releaseData = {
            version: tag,
            releaseUrl: String(data.html_url || releasesUrl),
            assets,
            fetchedAt: Date.now(),
          };
          relState = "ready";
          try { localStorage.setItem(REL_CACHE_KEY, JSON.stringify(releaseData)); } catch { /* ignore */ }
          renderAllDownloadViews();
        } else if (!releaseData) {
          relState = "error";
          renderAllDownloadViews();
        }
      } catch {
        if (!releaseData) {
          relState = "error";
          renderAllDownloadViews();
        }
      } finally {
        fetchingRel = false;
      }
    }

    function setDlModalOpen(open) {
      const want = Boolean(open);
      if (dlModal) {
        dlModal.classList.toggle("open", want);
        dlModal.setAttribute("aria-hidden", String(!want));
      }
      if (dlModalBackdrop) dlModalBackdrop.classList.toggle("open", want);
      if (dlTopBtn) dlTopBtn.setAttribute("aria-expanded", String(want));
      if (want) {
        if (dlBanner) dlBanner.hidden = true;
        renderAllDownloadViews();
        refreshPublicReleaseAssets(false);
      }
    }

    if (dlTopBtn) {
      dlTopBtn.hidden = false;
      dlTopBtn.addEventListener("click", () => setDlModalOpen(!dlModal?.classList.contains("open")));
    }
    if (dlSec) dlSec.hidden = false;
    document.getElementById("dl-modal-close")?.addEventListener("click", () => setDlModalOpen(false));
    dlModalBackdrop?.addEventListener("click", () => setDlModalOpen(false));
    addEventListener("keydown", (e) => {
      if (e.key === "Escape" && dlModal?.classList.contains("open")) setDlModalOpen(false);
    });
    onLangChange(() => renderAllDownloadViews());

    const bTitle = document.getElementById("dl-banner-title");
    const bSub = document.getElementById("dl-banner-sub");
    const bBtn = document.getElementById("dl-banner-btn");
    const bClose = document.getElementById("dl-banner-close");
    if (bTitle) bTitle.textContent = t("webDlBannerTitle");
    if (bSub) bSub.textContent = t("webDlBannerSub");
    if (bBtn) {
      bBtn.textContent = t("webDlBannerBtn");
      bBtn.addEventListener("click", () => setDlModalOpen(true));
    }

    const DL_DISMISS_KEY = "booboink_web_dl_dismissed_v1";
    const DISMISS_TTL_MS = 14 * 24 * 60 * 60 * 1000;
    let dismissedUntil = 0;
    try { dismissedUntil = Number(localStorage.getItem(DL_DISMISS_KEY) || "0"); } catch { /* ignore */ }

    bClose?.addEventListener("click", () => {
      if (dlBanner) dlBanner.hidden = true;
      try { localStorage.setItem(DL_DISMISS_KEY, String(Date.now() + DISMISS_TTL_MS)); } catch { /* ignore */ }
    });

    renderAllDownloadViews();
    setTimeout(() => refreshPublicReleaseAssets(false), 1200);

    if (dlBanner && Date.now() > dismissedUntil) {
      setTimeout(() => {
        if (dlBanner && !dlModal?.classList.contains("open")) dlBanner.hidden = false;
      }, 2400);
    }
    return;
  } else {
    if (dlSec) dlSec.hidden = true;
    if (dlBanner) dlBanner.hidden = true;
    if (dlTopBtn) dlTopBtn.hidden = true;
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



  // Quick automatic background check on every app launch, on resume from background, and every 30 min while open
  const cachedInit = readCachedState();
  if (cachedInit && cachedInit.current_version === getCurrentVersion() && !cachedInit.error) {
    renderState(cachedInit, false);
  }
  setTimeout(() => runCheck(false, LAUNCH_COOLDOWN_MS), 1400);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      setTimeout(() => runCheck(false, RESUME_COOLDOWN_MS), 700);
    }
  });
  setInterval(() => {
    if (document.visibilityState === "visible") {
      runCheck(false, PERIODIC_INTERVAL_MS);
    }
  }, PERIODIC_INTERVAL_MS);
}
