// Booboink Universal Edition · micv389 · v2.1.0 — Fork von SlimeCodex/Booboink (MIT)
// Universal GitHub Update Checker & Notification UI (works on Desktop/Docker via /api/update and natively on Android WebView).
const DEFAULT_VERSION = "2.1.0";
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
  const tokenDetails = document.getElementById("update-token-details");
  const tokenInput = document.getElementById("update-token-input");
  const tokenSaveBtn = document.getElementById("btn-save-token");
  const tokenClearBtn = document.getElementById("btn-clear-token");

  let latestState = null;

  function primaryDownload(st) {
    const isAndr = Boolean(getBridge()) || /Android/i.test(navigator.userAgent || "");
    if (isAndr && st?.android_asset?.url) return { url: st.android_asset.url, label: "APK laden" };
    if (st?.recommended_asset?.url) {
      const n = st.recommended_asset.name || "";
      const lbl = n.endsWith(".exe") ? "Windows .exe laden"
        : n.endsWith(".apk") ? "APK laden"
        : n.endsWith(".tar.gz") ? "Linux-Paket laden"
        : "Update laden";
      return { url: st.recommended_asset.url, label: lbl };
    }
    return { url: st?.release_url || `https://github.com/${UPDATE_REPO}/releases`, label: "Release öffnen" };
  }

  function renderState(st, showToastEvenIfDismissed = false) {
    latestState = st;
    const cur = st?.current_version || getCurrentVersion();
    const plat = st?.platform || detectClientPlatform();
    syncVerTags(cur);
    if (verEl) verEl.textContent = `v${cur} · ${plat}`;

    const hasUpdate = Boolean(st?.update_available && st?.latest_version);
    if (gearDot) gearDot.hidden = !hasUpdate;

    const dl = primaryDownload(st);

    if (statusEl) {
      if (!st || !st.checked) {
        statusEl.textContent = "Prüfe GitHub-Releases…";
        statusEl.className = "update-status";
      } else if (st.error) {
        statusEl.textContent = st.error === "HTTP 404"
          ? `Noch kein Release auf GitHub (${st.checked_str})`
          : `Prüfung fehlgeschlagen: ${st.error}`;
        statusEl.className = "update-status warn";
      } else if (hasUpdate) {
        const pub = st.published_at ? ` (${st.published_at})` : "";
        statusEl.textContent = `Neu verfügbar: v${st.latest_version}${pub}`;
        statusEl.className = "update-status avail";
      } else {
        statusEl.textContent = `Aktuell (v${cur}) · Geprüft: ${st.checked_str || "gerade eben"}`;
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
        if (toastTitle) toastTitle.textContent = `Update v${st.latest_version} verfügbar`;
        if (toastSub) toastSub.textContent = `Installiert: v${cur} → v${st.latest_version}`;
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
      checkBtn.textContent = "Suche nach Updates…";
    }
    try {
      const st = await queryUpdateState(force);
      renderState(st, force);
    } finally {
      if (checkBtn) {
        checkBtn.disabled = false;
        checkBtn.textContent = "Jetzt nach Updates suchen";
      }
    }
  }

  const syncVerTags = (v) => { for (const el of document.querySelectorAll("[data-app-ver]")) el.textContent = `v${v}`; };
  syncVerTags(getCurrentVersion());
  if (verEl) verEl.textContent = `v${getCurrentVersion()} · ${detectClientPlatform()}`;

  checkBtn?.addEventListener("click", () => runCheck(true));
  dlBtn?.addEventListener("click", () => {
    const dl = primaryDownload(latestState);
    openExternal(dl.url);
  });
  releaseBtn?.addEventListener("click", () => {
    openExternal(latestState?.release_url || `https://github.com/${UPDATE_REPO}/releases`);
  });
  document.getElementById("btn-open-fork")?.addEventListener("click", () => {
    openExternal(`https://github.com/${UPDATE_REPO}`);
  });
  document.getElementById("btn-open-upstream")?.addEventListener("click", () => {
    openExternal("https://github.com/SlimeCodex/Booboink");
  });
  toastDownload?.addEventListener("click", () => {
    const dl = primaryDownload(latestState);
    openExternal(dl.url);
  });
  toastClose?.addEventListener("click", () => {
    if (latestState?.latest_version) setDismissedVersion(latestState.latest_version);
    if (toast) toast.hidden = true;
  });

  if (tokenInput) {
    const existing = readLocalToken();
    if (existing) tokenInput.placeholder = "Token gespeichert (neu eingeben zum Ändern)";
  }

  async function saveToken(tok) {
    saveLocalToken(tok);
    if (!getBridge() && serverApiAvailable !== false) {
      try {
        const resp = await fetch("/api/update", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "set_token", token: tok }),
        });
        if (resp.ok) {
          const st = await resp.json();
          renderState(st, true);
          return;
        }
      } catch {
        // fallback to client check
      }
    }
    await runCheck(true);
  }

  tokenSaveBtn?.addEventListener("click", () => {
    const val = (tokenInput?.value || "").trim();
    if (tokenInput) {
      tokenInput.value = "";
      tokenInput.placeholder = val ? "Token gespeichert" : "ghp_... (nur bei privatem Repo)";
    }
    if (tokenDetails) tokenDetails.open = false;
    saveToken(val);
  });

  tokenClearBtn?.addEventListener("click", () => {
    if (tokenInput) {
      tokenInput.value = "";
      tokenInput.placeholder = "ghp_... (nur bei privatem Repo)";
    }
    saveToken("");
  });

  // Gentle automatic check shortly after launch + every 6 hours while open
  setTimeout(() => runCheck(false), 2600);
  setInterval(() => runCheck(false), CACHE_TTL_MS);
}
