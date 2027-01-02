// Booboink Universal Edition · micv389 · v2.9.10 — Fork von SlimeCodex/Booboink (MIT)
// Persistent app settings stored in localStorage (with session-isolated hidden mode on hosted webservers).
const STORAGE_KEY = "booboink_settings_v12";

export const DEFAULT_ONLINE_SERVER = "https://booboink.micv389.de/race.php";

export function isHostedWebserver() {
  try {
    if (typeof window.BooboinkAndroid !== "undefined" || typeof window.AndroidBridge !== "undefined") return false;
    const proto = location.protocol;
    if (proto !== "http:" && proto !== "https:") return false;
    const host = (location.hostname || "").toLowerCase();
    if (!host || host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "0.0.0.0") return false;
    if (host === "appassets.androidplatform.net") return false;
    if (/\.(local|lan|home|internal)$/.test(host)) return false;
    if (/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)) return false;
    return true;
  } catch {
    return false;
  }
}

export const HOSTED_WEB = isHostedWebserver();

export function detectAutoLanguage() {
  try {
    const q = new URLSearchParams(location.search).get("lang");
    if (q === "de" || q === "en") return q;
  } catch {
    // ignore
  }
  try {
    const langs = (typeof navigator !== "undefined" && navigator.languages?.length)
      ? navigator.languages
      : [typeof navigator !== "undefined" ? (navigator.language || "en") : "en"];
    const primary = String(langs[0] || "en").trim().toLowerCase();
    if (primary === "de" || primary.startsWith("de-")) return "de";
    if (/-(de|at|ch|li)$/.test(primary) && langs.some((l) => String(l).toLowerCase().startsWith("de"))) return "de";
    return "en";
  } catch {
    return "en";
  }
}

export const AUTO_LANG = detectAutoLanguage();

export const DEFAULTS = {
  lang: AUTO_LANG,
  autoSeason: true,
  skinTone: "medium",
  theme: "newyear",
  background: "fireworks",
  bgAnim: true,
  seasonFx: "sparkles",
  boobsCut: "bikini",
  bootyCut: "bikini",
  color: "gold",
  trimColor: "auto",
  pattern: "stars",
  finish: "auto",
  fabricShine: 0.45,
  skinPores: 0.60,
  skinFreckles: 0.35,
  skinMoles: 0.15,
  wetLook: false,
  oilGlow: false,
  animeLook: false,
  xxxMode: false,
  breathing: true,
  danceMode: false,
  qualityMode: "auto",
  physicsProfile: "natural",
  breastSize: 1.0,
  bootySize: 1.0,
  bulgeSize: 1.0,
  maleCut: "boxer",
  secretUnlocked: false,
  maleMode: false,
  areolaSize: "medium",
  nippleSize: "medium",
  nippleLength: "medium",
  nipplePrint: true,
  bunnyTail: false,
  devilTail: false,
  snow: false,
  sound: true,
  vibrate: true,
  shimmy: true,
  sensitivity: 1.0,
  showCounters: true,
  showFps: true,
  watermark: true,
  panelOpacity: 0.35,
  onlineMode: HOSTED_WEB,
  onlineServer: DEFAULT_ONLINE_SERVER,
};

function readStored() {
  try {
    const rawV12 = localStorage.getItem(STORAGE_KEY);
    if (rawV12) {
      const parsed = JSON.parse(rawV12);
      return { parsed: parsed && typeof parsed === "object" ? parsed : {}, migrated: false };
    }
    const rawOld = localStorage.getItem("booboink_settings_v11")
      || localStorage.getItem("booboink_settings_v10")
      || localStorage.getItem("booboink_settings_v5");
    if (!rawOld) return { parsed: {}, migrated: false };
    const parsed = JSON.parse(rawOld);
    return { parsed: parsed && typeof parsed === "object" ? parsed : {}, migrated: true };
  } catch {
    return { parsed: {}, migrated: false };
  }
}

const SESSION_SECRET_KEY = "booboink_session_secret_v1";

function readSessionSecret() {
  try {
    const raw = sessionStorage.getItem(SESSION_SECRET_KEY);
    if (!raw) return { secretUnlocked: false, maleMode: false };
    const p = JSON.parse(raw);
    const unlocked = Boolean(p?.secretUnlocked);
    return { secretUnlocked: unlocked, maleMode: unlocked && Boolean(p?.maleMode) };
  } catch {
    return { secretUnlocked: false, maleMode: false };
  }
}

const { parsed: stored, migrated } = readStored();
export const settings = { ...DEFAULTS, ...stored };

if (HOSTED_WEB) {
  const sec = readSessionSecret();
  settings.secretUnlocked = sec.secretUnlocked;
  settings.maleMode = sec.maleMode;
}

if (settings.theme === "party") settings.theme = "newyear";
if (!("autoSeason" in stored)) settings.autoSeason = true;
if (!("breathing" in stored)) settings.breathing = true;
if (!("bgAnim" in stored)) settings.bgAnim = true;
if (!("watermark" in stored)) settings.watermark = true;
if (!("nipplePrint" in stored)) settings.nipplePrint = true;
if (!("animeLook" in stored)) settings.animeLook = false;
if (!("xxxMode" in stored)) settings.xxxMode = false;
settings.xxxMode = Boolean(settings.xxxMode);
if (!settings.xxxMode) {
  if (settings.boobsCut === "none" || settings.boobsCut === "cutout") settings.boobsCut = "bikini";
  if (settings.bootyCut === "none") settings.bootyCut = "bikini";
}
if (settings.sheer && settings.finish === "auto") {
  settings.finish = "lace";
}
if (migrated) {
  settings.sound = true;
  settings.showFps = true;
  settings.onlineMode = HOSTED_WEB;
  settings.onlineServer = DEFAULT_ONLINE_SERVER;
}
if (HOSTED_WEB) {
  settings.onlineMode = true;
}
if (!settings.onlineServer || typeof settings.onlineServer !== "string") {
  settings.onlineServer = DEFAULT_ONLINE_SERVER;
}
const clamp01 = (v, fb) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : fb;
};
settings.breastSize = Math.min(1.75, Math.max(0.35, Number(settings.breastSize) || 1.0));
settings.bootySize = Math.min(1.65, Math.max(0.50, Number(settings.bootySize) || 1.0));
settings.bulgeSize = Math.min(1.85, Math.max(0.40, Number(settings.bulgeSize) || 1.0));
settings.fabricShine = clamp01(settings.fabricShine, 0.45);
settings.skinPores = clamp01(settings.skinPores, 0.60);
settings.skinFreckles = clamp01(settings.skinFreckles, 0.35);
settings.skinMoles = clamp01(settings.skinMoles, 0.15);
if (!["auto", "low", "medium", "high", "ultra"].includes(settings.qualityMode)) {
  settings.qualityMode = "auto";
}
if (!settings.secretUnlocked) settings.maleMode = false;
settings.lang = AUTO_LANG;

export function saveSettings() {
  try {
    if (HOSTED_WEB) {
      sessionStorage.setItem(SESSION_SECRET_KEY, JSON.stringify({
        secretUnlocked: Boolean(settings.secretUnlocked),
        maleMode: Boolean(settings.secretUnlocked && settings.maleMode),
      }));
      const cleanLocal = { ...settings, secretUnlocked: false, maleMode: false };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanLocal));
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...settings }));
    }
  } catch {
    // ignore storage errors
  }
}
