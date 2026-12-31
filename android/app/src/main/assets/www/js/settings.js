// Booboink Universal Edition · micv389 · v2.0.0 — Fork von SlimeCodex/Booboink (MIT)
// Persistent app settings stored in localStorage.
const STORAGE_KEY = "booboink_settings_v10";

export const DEFAULTS = {
  skinTone: "medium",      // porcelain | fair | medium | olive | caramel | brown | deep
  theme: "christmas",      // standard | christmas | easter | valentine | summer | oktoberfest | halloween | party | carnival | stpatrick | cyber | latex
  boobsCut: "bikini",      // bikini | micro | bandeau | underboob | cutout | xtape | pasties | none
  bootyCut: "bikini",      // bikini | cheeky | tanga | string | gstring | strappy | heartcut | none
  color: "red",            // red | black | pink | blue | emerald | purple | white | gold | coral | turquoise
  pattern: "solid",        // solid | leopard | zebra | cow | gingham | stripes | dots | hearts | cobweb | camo | rainbow | snake
  finish: "auto",          // auto | fabric | velvet | satin | lace | fishnet | latex | glitter
  physicsProfile: "natural", // firm | natural | soft | bouncy
  areolaSize: "medium",    // small | medium | large
  nippleSize: "medium",    // small | medium | large
  nippleLength: "medium",  // flat | short | medium | long
  bunnyTail: false,        // 3D fluffy Easter bunny tail on Booty
  snow: true,              // snow particles on/off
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
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("booboink_settings_v5");
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export const settings = { ...DEFAULTS, ...readStored() };
settings.sound = false;
// Migrate old sheer boolean cleanly if loaded from v5 storage
if (settings.sheer && settings.finish === "auto") {
  settings.finish = "lace";
}

export function saveSettings() {
  try {
    const toSave = { ...settings, sound: false };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch {
    // ignore storage errors
  }
}
