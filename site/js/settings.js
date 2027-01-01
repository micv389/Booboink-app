// Booboink Universal Edition · micv389 · v2.1.0 — Fork von SlimeCodex/Booboink (MIT)
// Persistent app settings stored in localStorage.
const STORAGE_KEY = "booboink_settings_v11";

export const DEFAULTS = {
  autoSeason: true,        // Automatically switch outfit/theme/color/pattern by current season & holidays
  skinTone: "medium",      // porcelain | fair | medium | olive | caramel | brown | deep
  theme: "newyear",        // auto-overridden on start when autoSeason === true
  boobsCut: "bikini",      // bikini | micro | bandeau | underboob | cutout | sidecut | sling | xtape | pasties | none
  bootyCut: "bikini",      // bikini | cheeky | brazilian | tanga | string | gstring | strappy | heartcut | keyhole | none
  color: "gold",           // red | black | pink | coral | orange | gold | ice | blue | turquoise | emerald | purple | white
  pattern: "stars",        // 18 procedural patterns
  finish: "auto",          // auto | fabric | velvet | satin | lace | fishnet | latex | glitter
  physicsProfile: "natural", // firm | natural | soft | bouncy
  breastSize: 1.0,         // 0.35 (35%) .. 1.75 (175%)
  bootySize: 1.0,          // 0.50 (50%) .. 1.65 (165%)
  areolaSize: "medium",    // small | medium | large
  nippleSize: "medium",    // small | medium | large
  nippleLength: "medium",  // flat | short | medium | long
  bunnyTail: false,        // 3D fluffy Easter bunny tail on Booty
  snow: false,             // snow particles on/off
  sound: false,            // Web Audio boink & bell sound
  vibrate: true,           // haptic feedback on boink
  shimmy: true,            // idle body sway & shake
  sensitivity: 1.0,        // 0.6 | 1.0 | 1.5
  showCounters: true,      // show Boinks / Jiggles pill
  showFps: false,          // show FPS counter
  panelOpacity: 0.35,      // 0.0 (transparent) .. 1.0 (solid)
};

function readStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("booboink_settings_v10") || localStorage.getItem("booboink_settings_v5");
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

const stored = readStored();
export const settings = { ...DEFAULTS, ...stored };
// Migrate legacy "party" theme key to "newyear"
if (settings.theme === "party") settings.theme = "newyear";
// Enable autoSeason by default for users upgrading from v10 (where autoSeason did not exist yet)
if (!("autoSeason" in stored)) settings.autoSeason = true;
settings.sound = false;
if (settings.sheer && settings.finish === "auto") {
  settings.finish = "lace";
}
settings.breastSize = Math.min(1.75, Math.max(0.35, Number(settings.breastSize) || 1.0));
settings.bootySize = Math.min(1.65, Math.max(0.50, Number(settings.bootySize) || 1.0));

export function saveSettings() {
  try {
    const toSave = { ...settings, sound: false };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch {
    // ignore storage errors
  }
}
