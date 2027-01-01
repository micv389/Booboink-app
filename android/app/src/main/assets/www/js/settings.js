// Booboink Universal Edition · micv389 · v2.6.1 — Fork von SlimeCodex/Booboink (MIT)
// Persistent app settings stored in localStorage.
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

export const DEFAULTS = {
  lang: (typeof navigator !== "undefined" && String(navigator.language || "").toLowerCase().startsWith("en")) ? "en" : "de",
  autoSeason: true,
  skinTone: "medium",
  theme: "newyear",
  boobsCut: "bikini",
  bootyCut: "bikini",
  color: "gold",
  pattern: "stars",
  finish: "auto",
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
  bunnyTail: false,
  snow: false,
  sound: true,
  vibrate: true,
  shimmy: true,
  sensitivity: 1.0,
  showCounters: true,
  showFps: true,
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

const { parsed: stored, migrated } = readStored();
export const settings = { ...DEFAULTS, ...stored };

if (settings.theme === "party") settings.theme = "newyear";
if (!("autoSeason" in stored)) settings.autoSeason = true;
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
settings.breastSize = Math.min(1.75, Math.max(0.35, Number(settings.breastSize) || 1.0));
settings.bootySize = Math.min(1.65, Math.max(0.50, Number(settings.bootySize) || 1.0));
settings.bulgeSize = Math.min(1.85, Math.max(0.40, Number(settings.bulgeSize) || 1.0));
if (!settings.secretUnlocked) settings.maleMode = false;
settings.lang = settings.lang === "en" ? "en" : "de";

export function saveSettings() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...settings }));
  } catch {
    // ignore storage errors
  }
}
