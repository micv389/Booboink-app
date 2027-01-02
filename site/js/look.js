// Booboink Universal Edition · micv389 · v2.9.10 — Fork von SlimeCodex/Booboink (MIT)
// Skin and fabric materials: realistic skin tones, 12 holiday costumes, 12 procedural patterns, 7 finishes, 16 clothing cuts.
import * as THREE from "three";
import { nearer, seeded } from "./shared.js";
import { morphUniforms } from "./morph.js";
import { pokeUniforms } from "./physics.js";
import { OFF, fade, fadeStrength } from "./stage.js";

export const SKIN_TONES = {
  porcelain: {
    label: "Porzellan",
    swatch: "#e5c2b2",
    color: 0xdfb7a7,
    roughness: 0.48,
    sheen: 0.24,
    sheenColor: 0xffd8cc,
    freckles: 1.15,
    areola: 0xb97b74,
    nipple: 0x9f605a,
    intimate: 0xb6686e,
  },
  fair: {
    label: "Hell",
    swatch: "#d2a28c",
    color: 0xc9967e,
    roughness: 0.49,
    sheen: 0.22,
    sheenColor: 0xffcdb8,
    freckles: 1.05,
    areola: 0xa2665c,
    nipple: 0x894e46,
    intimate: 0xa35a5e,
  },
  medium: {
    label: "Natur",
    swatch: "#b57b64",
    color: 0xa56a55,
    roughness: 0.50,
    sheen: 0.22,
    sheenColor: 0xffc6a7,
    freckles: 1.0,
    areola: 0x7e463b,
    nipple: 0x67342b,
    intimate: 0x854344,
  },
  olive: {
    label: "Oliv",
    swatch: "#a37050",
    color: 0x976346,
    roughness: 0.49,
    sheen: 0.20,
    sheenColor: 0xf4bc95,
    freckles: 0.72,
    areola: 0x6f3e30,
    nipple: 0x592d22,
    intimate: 0x753c38,
  },
  caramel: {
    label: "Karamell",
    swatch: "#88563c",
    color: 0x7d4c34,
    roughness: 0.47,
    sheen: 0.18,
    sheenColor: 0xdca07c,
    freckles: 0.45,
    areola: 0x593125,
    nipple: 0x46231a,
    intimate: 0x62312e,
  },
  brown: {
    label: "Braun",
    swatch: "#663c28",
    color: 0x5c3422,
    roughness: 0.45,
    sheen: 0.16,
    sheenColor: 0xb97c5b,
    freckles: 0.22,
    areola: 0x402118,
    nipple: 0x311711,
    intimate: 0x4b2423,
  },
  deep: {
    label: "Dunkel",
    swatch: "#422519",
    color: 0x3b2015,
    roughness: 0.43,
    sheen: 0.15,
    sheenColor: 0x8d5b42,
    freckles: 0.10,
    areola: 0x28130d,
    nipple: 0x1e0d09,
    intimate: 0x341818,
  },
};

export const THEMES = {
  standard: {
    label: "Standard",
    cloth: "fabric",
    key: 0xfff2ea,
    rim: 0xffded7,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "round",
    defaultColor: "red",
    defaultPattern: "solid",
    defaultSnow: false,
    defaultBg: "studio",
    defaultFx: "none",
    devilTail: false,
  },
  spring: {
    label: "Frühling",
    cloth: "fabric",
    key: 0xfff6ec,
    rim: 0xffcfe0,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "heart",
    defaultColor: "coral",
    defaultPattern: "floral",
    defaultSnow: false,
    defaultBg: "spring",
    defaultFx: "petals",
    devilTail: false,
  },
  summer: {
    label: "Sommer",
    cloth: "fabric",
    key: 0xfff1d8,
    rim: 0xffd292,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: true,
    neonRim: false,
    pastieShape: "round",
    defaultColor: "turquoise",
    defaultPattern: "stripes",
    defaultSnow: false,
    defaultBg: "beach",
    defaultFx: "sparkles",
    devilTail: false,
  },
  autumn: {
    label: "Herbst",
    cloth: "velvet",
    key: 0xffead0,
    rim: 0xffb36b,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "round",
    defaultColor: "orange",
    defaultPattern: "tartan",
    defaultSnow: false,
    defaultBg: "autumn",
    defaultFx: "leaves",
    devilTail: false,
  },
  winter: {
    label: "Winter",
    cloth: "velvet",
    key: 0xf2f7ff,
    rim: 0x9fd8ff,
    festive: false,
    bunnyTail: false,
    furOnly: true,
    wetSkin: false,
    neonRim: false,
    pastieShape: "star",
    defaultColor: "ice",
    defaultPattern: "snowflakes",
    defaultSnow: true,
    defaultBg: "winter",
    defaultFx: "none",
    devilTail: false,
  },
  christmas: {
    label: "Weihnachten",
    cloth: "velvet",
    key: 0xffead8,
    rim: 0xffd5ae,
    festive: true,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "star",
    defaultColor: "red",
    defaultPattern: "solid",
    defaultSnow: true,
    defaultBg: "christmas",
    defaultFx: "sparkles",
    devilTail: false,
  },
  newyear: {
    label: "Silvester",
    cloth: "glitter",
    key: 0xfff4dc,
    rim: 0xffdf7a,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "star",
    defaultColor: "gold",
    defaultPattern: "stars",
    defaultSnow: false,
    defaultBg: "fireworks",
    defaultFx: "sparkles",
    devilTail: false,
  },
  carnival: {
    label: "Karneval",
    cloth: "glitter",
    key: 0xfff2fa,
    rim: 0xff9de2,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "star",
    defaultColor: "purple",
    defaultPattern: "confetti",
    defaultSnow: false,
    defaultBg: "festival",
    defaultFx: "confetti",
    devilTail: false,
  },
  valentine: {
    label: "Valentinstag",
    cloth: "satin",
    key: 0xffe4ec,
    rim: 0xffb3cb,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "heart",
    defaultColor: "pink",
    defaultPattern: "hearts",
    defaultSnow: false,
    defaultBg: "valentine",
    defaultFx: "hearts",
    devilTail: false,
  },
  stpatrick: {
    label: "St. Patrick",
    cloth: "velvet",
    key: 0xf4ffe8,
    rim: 0xa6f2b2,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "clover",
    defaultColor: "emerald",
    defaultPattern: "clovers",
    defaultSnow: false,
    defaultBg: "emerald",
    defaultFx: "clovers",
    devilTail: false,
  },
  easter: {
    label: "Ostern",
    cloth: "velvet",
    key: 0xfff3f8,
    rim: 0xffcce2,
    festive: false,
    bunnyTail: true,
    furOnly: true,
    wetSkin: false,
    neonRim: false,
    pastieShape: "heart",
    defaultColor: "pink",
    defaultPattern: "dots",
    defaultSnow: false,
    defaultBg: "spring",
    defaultFx: "petals",
    devilTail: false,
  },
  flowerpower: {
    label: "Flower Power",
    cloth: "satin",
    key: 0xfff5e6,
    rim: 0xffc4ec,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "heart",
    defaultColor: "pink",
    defaultPattern: "floral",
    defaultSnow: false,
    defaultBg: "festival",
    defaultFx: "petals",
    devilTail: false,
  },
  pride: {
    label: "Pride / Fest",
    cloth: "satin",
    key: 0xfff6f2,
    rim: 0xffd2f6,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: true,
    neonRim: false,
    pastieShape: "heart",
    defaultColor: "purple",
    defaultPattern: "rainbow",
    defaultSnow: false,
    defaultBg: "festival",
    defaultFx: "confetti",
    devilTail: false,
  },
  oktoberfest: {
    label: "Oktoberfest",
    cloth: "fabric",
    key: 0xfff0d8,
    rim: 0xffd9a0,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "heart",
    defaultColor: "blue",
    defaultPattern: "gingham",
    defaultSnow: false,
    defaultBg: "oktoberfest",
    defaultFx: "sparkles",
    devilTail: false,
  },
  halloween: {
    label: "Halloween",
    cloth: "velvet",
    key: 0xffe6d2,
    rim: 0xb76bff,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "round",
    defaultColor: "black",
    defaultPattern: "cobweb",
    defaultSnow: false,
    defaultBg: "halloween",
    defaultFx: "bats",
    devilTail: true,
  },
  lunarnewyear: {
    label: "Lunar New Year",
    cloth: "satin",
    key: 0xffe8cc,
    rim: 0xffc857,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "star",
    defaultColor: "red",
    defaultPattern: "seigaiha",
    defaultSnow: false,
    defaultBg: "lanterns",
    defaultFx: "sparkles",
    devilTail: false,
  },
  sakura: {
    label: "Sakura (Japan)",
    cloth: "satin",
    key: 0xfff4f8,
    rim: 0xffc4da,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "heart",
    defaultColor: "pink",
    defaultPattern: "floral",
    defaultSnow: false,
    defaultBg: "sakura",
    defaultFx: "petals",
    devilTail: false,
  },
  cincodemayo: {
    label: "Cinco de Mayo",
    cloth: "fabric",
    key: 0xfff1d6,
    rim: 0xffc46b,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: true,
    neonRim: false,
    pastieShape: "heart",
    defaultColor: "emerald",
    defaultPattern: "fiesta",
    defaultSnow: false,
    defaultBg: "festival",
    defaultFx: "confetti",
    devilTail: false,
  },
  midsommar: {
    label: "Midsommar",
    cloth: "fabric",
    key: 0xfff8e6,
    rim: 0xbde4ff,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: true,
    neonRim: false,
    pastieShape: "heart",
    defaultColor: "ice",
    defaultPattern: "floral",
    defaultSnow: false,
    defaultBg: "spring",
    defaultFx: "petals",
    devilTail: false,
  },
  july4: {
    label: "4th of July",
    cloth: "satin",
    key: 0xf4f6ff,
    rim: 0xff8ea0,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: true,
    neonRim: false,
    pastieShape: "star",
    defaultColor: "blue",
    defaultPattern: "starsstripes",
    defaultSnow: false,
    defaultBg: "fireworks",
    defaultFx: "sparkles",
    devilTail: false,
  },
  bastille: {
    label: "Bastille Day",
    cloth: "satin",
    key: 0xf4f7ff,
    rim: 0xffa8b8,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "heart",
    defaultColor: "blue",
    defaultPattern: "tricolore",
    defaultSnow: false,
    defaultBg: "fireworks",
    defaultFx: "confetti",
    devilTail: false,
  },
  diwali: {
    label: "Diwali",
    cloth: "glitter",
    key: 0xffebd2,
    rim: 0xffc652,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "star",
    defaultColor: "purple",
    defaultPattern: "seigaiha",
    defaultSnow: false,
    defaultBg: "lanterns",
    defaultFx: "sparkles",
    devilTail: false,
  },
  diadelosmuertos: {
    label: "Día de Muertos",
    cloth: "satin",
    key: 0xffebd8,
    rim: 0xff70c8,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "heart",
    defaultColor: "black",
    defaultPattern: "floral",
    defaultSnow: false,
    defaultBg: "halloween",
    defaultFx: "petals",
    devilTail: false,
  },
  thanksgiving: {
    label: "Thanksgiving",
    cloth: "velvet",
    key: 0xffecd2,
    rim: 0xffbd72,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "round",
    defaultColor: "orange",
    defaultPattern: "tartan",
    defaultSnow: false,
    defaultBg: "autumn",
    defaultFx: "leaves",
    devilTail: false,
  },
  sailor: {
    label: "Matrose",
    cloth: "fabric",
    key: 0xf4f8ff,
    rim: 0x9ecaff,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: true,
    neonRim: false,
    pastieShape: "star",
    defaultColor: "blue",
    defaultPattern: "stripes",
    defaultSnow: false,
    defaultBg: "pool",
    defaultFx: "none",
    devilTail: false,
  },
  cowgirl: {
    label: "Cowgirl",
    cloth: "velvet",
    key: 0xfff0dc,
    rim: 0xffd4a3,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "star",
    defaultColor: "white",
    defaultPattern: "cow",
    defaultSnow: false,
    defaultBg: "sunset",
    defaultFx: "none",
    devilTail: false,
  },
  safari: {
    label: "Safari",
    cloth: "satin",
    key: 0xfff0d4,
    rim: 0xffca7a,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "round",
    defaultColor: "gold",
    defaultPattern: "leopard",
    defaultSnow: false,
    defaultBg: "sunset",
    defaultFx: "none",
    devilTail: false,
  },
  cyber: {
    label: "Cyber Neon",
    cloth: "latex",
    key: 0xe6f8ff,
    rim: 0x4df3ff,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: true,
    pastieShape: "star",
    defaultColor: "black",
    defaultPattern: "solid",
    defaultSnow: false,
    defaultBg: "neon",
    defaultFx: "sparkles",
    devilTail: false,
  },
  latex: {
    label: "Leder / Lack",
    cloth: "latex",
    key: 0xfff4f0,
    rim: 0xff9ca8,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "round",
    defaultColor: "black",
    defaultPattern: "solid",
    defaultSnow: false,
    defaultBg: "club",
    defaultFx: "none",
    devilTail: false,
  },
  disco: {
    label: "Disco",
    cloth: "glitter",
    key: 0xf4fcff,
    rim: 0xfde047,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "star",
    defaultColor: "turquoise",
    defaultTrimColor: "gold",
    defaultPattern: "sequins",
    defaultShine: 0.82,
    defaultSnow: false,
    defaultBg: "festival",
    defaultFx: "confetti",
    devilTail: false,
  },
  sunset: {
    label: "Sunset",
    cloth: "satin",
    key: 0xffdfc4,
    rim: 0xff82a9,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "heart",
    defaultColor: "coral",
    defaultTrimColor: "gold",
    defaultPattern: "ombre",
    defaultShine: 0.65,
    defaultOilGlow: true,
    defaultSnow: false,
    defaultBg: "sunset",
    defaultFx: "none",
    devilTail: false,
  },
  pool: {
    label: "Pool",
    cloth: "fabric",
    key: 0xf4fcff,
    rim: 0x67e8f9,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: true,
    neonRim: false,
    pastieShape: "round",
    defaultColor: "blue",
    defaultTrimColor: "white",
    defaultPattern: "stripes",
    defaultShine: 0.45,
    defaultWetLook: true,
    defaultSnow: false,
    defaultBg: "pool",
    defaultFx: "none",
    devilTail: false,
  },
  midnight: {
    label: "Mitternacht",
    cloth: "lace",
    key: 0xe6efff,
    rim: 0x60a5fa,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "star",
    defaultColor: "black",
    defaultTrimColor: "gold",
    defaultPattern: "solid",
    defaultShine: 0.40,
    defaultSnow: false,
    defaultBg: "nightbridge",
    defaultFx: "sparkles",
    devilTail: false,
  },
  seifuku: {
    label: "Schuluniform",
    cloth: "fabric",
    key: 0xfff0dc,
    rim: 0xffb38a,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "heart",
    defaultColor: "blue",
    defaultTrimColor: "red",
    defaultPattern: "tartan",
    defaultShine: 0.38,
    defaultSnow: false,
    defaultBg: "classroom",
    defaultFx: "petals",
    devilTail: false,
  },
  maid: {
    label: "Maid",
    cloth: "lace",
    key: 0xfff5f8,
    rim: 0xffc8dc,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "heart",
    defaultColor: "black",
    defaultTrimColor: "white",
    defaultPattern: "dots",
    defaultShine: 0.42,
    defaultSnow: false,
    defaultBg: "cafe",
    defaultFx: "hearts",
    devilTail: false,
  },
  onsen: {
    label: "Onsen",
    cloth: "satin",
    key: 0xfff0dc,
    rim: 0x7ce8e0,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: true,
    neonRim: false,
    pastieShape: "round",
    defaultColor: "white",
    defaultTrimColor: "coral",
    defaultPattern: "seigaiha",
    defaultShine: 0.55,
    defaultWetLook: true,
    defaultSnow: false,
    defaultBg: "onsen",
    defaultFx: "none",
    devilTail: false,
  },
  miko: {
    label: "Miko",
    cloth: "satin",
    key: 0xfff2ee,
    rim: 0xff8a7a,
    festive: false,
    bunnyTail: false,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "heart",
    defaultColor: "white",
    defaultTrimColor: "red",
    defaultPattern: "solid",
    defaultShine: 0.58,
    defaultSnow: false,
    defaultBg: "shrine",
    defaultFx: "petals",
    devilTail: false,
  },
  bunny: {
    label: "Bunny",
    cloth: "latex",
    key: 0xfff4f8,
    rim: 0xff6e9c,
    festive: false,
    bunnyTail: true,
    furOnly: false,
    wetSkin: false,
    neonRim: false,
    pastieShape: "heart",
    defaultColor: "black",
    defaultTrimColor: "white",
    defaultPattern: "solid",
    defaultShine: 0.90,
    defaultSnow: false,
    defaultBg: "club",
    defaultFx: "sparkles",
    devilTail: false,
  },
};

export const COLORS = {
  red:       { label: "Rot",       fabric: 0xa00821, velvet: 0x8c0019, sheen: 0xff7686, swatch: "#c21533" },
  black:     { label: "Schwarz",   fabric: 0x1c1b22, velvet: 0x141319, sheen: 0x6f6b7d, swatch: "#262530" },
  pink:      { label: "Pink",      fabric: 0xd93b88, velvet: 0xbf2670, sheen: 0xffa8d2, swatch: "#e84a97" },
  coral:     { label: "Koralle",   fabric: 0xd94e38, velvet: 0xb83c28, sheen: 0xff9f8c, swatch: "#eb5f49" },
  orange:    { label: "Kürbis",    fabric: 0xc95a14, velvet: 0xa8470c, sheen: 0xffb36b, swatch: "#db6a1e" },
  gold:      { label: "Gold",      fabric: 0xb88422, velvet: 0x9c6d18, sheen: 0xffe08a, swatch: "#d49c32" },
  ice:       { label: "Eisblau",   fabric: 0x5ca4d8, velvet: 0x4589bd, sheen: 0xd6f0ff, swatch: "#6eb8ed" },
  blue:      { label: "Blau",      fabric: 0x164da8, velvet: 0x103d8a, sheen: 0x7cb0ff, swatch: "#2162cc" },
  turquoise: { label: "Türkis",    fabric: 0x0e8c96, velvet: 0x0a7078, sheen: 0x78f0f5, swatch: "#15a8b3" },
  emerald:   { label: "Smaragd",   fabric: 0x0f704e, velvet: 0x0a593d, sheen: 0x6fe3b5, swatch: "#158c62" },
  purple:    { label: "Lila",      fabric: 0x662899, velvet: 0x521d7d, sheen: 0xc996ff, swatch: "#7c38b8" },
  white:     { label: "Weiß",      fabric: 0xdcd8d2, velvet: 0xcfc9c0, sheen: 0xffffff, swatch: "#ece8e2" },
};

export const PATTERNS = {
  solid:      "Uni",
  floral:     "Blumen",
  snowflakes: "Eiskristall",
  stars:      "Sterne",
  tartan:     "Herbst-Karo",
  confetti:   "Konfetti",
  clovers:    "Kleeblatt",
  leopard:    "Leopard",
  zebra:      "Zebra",
  cow:        "Kuh",
  gingham:    "Dirndl-Karo",
  stripes:    "Streifen",
  dots:       "Punkte",
  hearts:     "Herzen",
  cobweb:     "Spinnennetz",
  camo:       "Camo",
  rainbow:    "Regenbogen",
  snake:        "Schlange",
  seigaiha:     "Gold-Wellen",
  starsstripes: "Stars & Stripes",
  fiesta:       "Fiesta",
  tricolore:    "Tricolore",
  sequins:      "Pailletten",
  ombre:        "Sunset-Ombré",
  checker:      "Schachbrett",
  cherry:       "Kirschen",
};

export const FINISHES = {
  auto:    "Kostüm",
  fabric:  "Stoff",
  velvet:  "Samt",
  satin:   "Satin",
  lace:    "Spitze",
  fishnet: "Netz",
  latex:   "Latex",
  glitter: "Glitzer",
  holo:    "Holo",
};

export const STYLE_PRESETS = [
  {
    id: "valentine",
    label: "Valentinstag",
    theme: "valentine",
    preview: "radial-gradient(circle at 26% 36%, #e11d48 0 11%, transparent 12%), radial-gradient(circle at 72% 66%, #e11d48 0 11%, transparent 12%), linear-gradient(135deg, #f8f5f2, #ffe4ec)",
    border: "#e11d48",
    color: "white", trimColor: "red", pattern: "hearts", finish: "satin", fabricShine: 0.55,
    background: "valentine", seasonFx: "hearts", wetLook: false, oilGlow: false,
  },
  {
    id: "disco",
    label: "Disco",
    theme: "disco",
    preview: "radial-gradient(circle at 30% 35%, #ffffff 0 8%, transparent 10%), radial-gradient(circle at 68% 60%, #fde047 0 9%, transparent 11%), linear-gradient(135deg, #0ea5b7, #0d697a)",
    border: "#fde047",
    color: "turquoise", trimColor: "gold", pattern: "sequins", finish: "glitter", fabricShine: 0.82,
    background: "festival", seasonFx: "confetti", wetLook: false, oilGlow: false,
  },
  {
    id: "sunset",
    label: "Sunset",
    theme: "sunset",
    preview: "linear-gradient(135deg, #ff7b54, #ec4899 52%, #7c3aed)",
    border: "#fbbf24",
    color: "coral", trimColor: "gold", pattern: "ombre", finish: "satin", fabricShine: 0.65,
    background: "sunset", seasonFx: "none", wetLook: false, oilGlow: true,
  },
  {
    id: "poolside",
    label: "Pool",
    theme: "pool",
    preview: "repeating-linear-gradient(135deg, #164da8 0 7px, #e8f4ff 7px 14px)",
    border: "#ffffff",
    color: "blue", trimColor: "white", pattern: "stripes", finish: "fabric", fabricShine: 0.45,
    background: "pool", seasonFx: "none", wetLook: true, oilGlow: false,
  },
  {
    id: "cyber",
    label: "Holo Cyber",
    theme: "cyber",
    preview: "linear-gradient(135deg, #38bdf8, #c084fc 48%, #f472b6 78%, #fde047)",
    border: "#f472b6",
    color: "purple", trimColor: "pink", pattern: "solid", finish: "holo", fabricShine: 0.88,
    background: "neon", seasonFx: "none", wetLook: false, oilGlow: false,
  },
  {
    id: "midnight",
    label: "Mitternacht",
    theme: "midnight",
    preview: "repeating-linear-gradient(45deg, #1c1b22 0 5px, #2f2c3a 5px 7px)",
    border: "#d49c32",
    color: "black", trimColor: "gold", pattern: "solid", finish: "lace", fabricShine: 0.40,
    background: "nightbridge", seasonFx: "sparkles", wetLook: false, oilGlow: false,
  },
  {
    id: "wild",
    label: "Wild",
    theme: "safari",
    preview: "radial-gradient(circle at 32% 40%, #3b2210 0 14%, transparent 15%), radial-gradient(circle at 70% 65%, #3b2210 0 12%, transparent 13%), linear-gradient(135deg, #d49c32, #b87c1e)",
    border: "#262530",
    color: "gold", trimColor: "black", pattern: "leopard", finish: "velvet", fabricShine: 0.35,
    background: "resort", seasonFx: "none", wetLook: false, oilGlow: false,
  },
  {
    id: "latexnoir",
    label: "Latex Noir",
    theme: "latex",
    preview: "linear-gradient(135deg, #0d0c12 0%, #383446 42%, #111018 100%)",
    border: "#c21533",
    color: "black", trimColor: "red", pattern: "solid", finish: "latex", fabricShine: 0.92,
    background: "club", seasonFx: "none", wetLook: false, oilGlow: false,
  },
  {
    id: "seifuku",
    label: "Schuluniform",
    theme: "seifuku",
    preview: "repeating-linear-gradient(90deg, rgba(220,38,38,0.45) 0 3px, transparent 3px 11px), repeating-linear-gradient(0deg, rgba(255,255,255,0.28) 0 2px, transparent 2px 10px), linear-gradient(135deg, #162b5a, #1d3c7a)",
    border: "#dc2626",
    color: "blue", trimColor: "red", pattern: "tartan", finish: "fabric", fabricShine: 0.38,
    background: "classroom", seasonFx: "petals", wetLook: false, oilGlow: false,
  },
  {
    id: "maid",
    label: "Maid",
    theme: "maid",
    preview: "radial-gradient(circle at 28% 36%, #ffffff 0 9%, transparent 10%), radial-gradient(circle at 72% 64%, #ffffff 0 9%, transparent 10%), linear-gradient(135deg, #181620, #2b2636)",
    border: "#ffffff",
    color: "black", trimColor: "white", pattern: "dots", finish: "lace", fabricShine: 0.42,
    background: "cafe", seasonFx: "hearts", wetLook: false, oilGlow: false,
  },
  {
    id: "onsen",
    label: "Onsen",
    theme: "onsen",
    preview: "radial-gradient(circle at 50% 80%, rgba(103,232,249,0.42), transparent 60%), linear-gradient(135deg, #fff8f2, #ffe5d4)",
    border: "#fb7185",
    color: "white", trimColor: "coral", pattern: "seigaiha", finish: "satin", fabricShine: 0.55,
    background: "onsen", seasonFx: "none", wetLook: true, oilGlow: false,
  },
  {
    id: "miko",
    label: "Miko",
    theme: "miko",
    preview: "linear-gradient(135deg, #ffffff 0 54%, #dc2626 54% 100%)",
    border: "#dc2626",
    color: "white", trimColor: "red", pattern: "solid", finish: "satin", fabricShine: 0.58,
    background: "shrine", seasonFx: "petals", wetLook: false, oilGlow: false,
  },
  {
    id: "bunny",
    label: "Bunny",
    theme: "bunny",
    preview: "radial-gradient(circle at 74% 30%, rgba(255,255,255,0.65) 0 11%, transparent 14%), linear-gradient(135deg, #111018 0%, #3a2335 48%, #0e0d14 100%)",
    border: "#ffffff",
    color: "black", trimColor: "white", pattern: "solid", finish: "latex", fabricShine: 0.90,
    background: "club", seasonFx: "sparkles", wetLook: false, oilGlow: false, bunnyTail: true,
  },
  {
    id: "sakura",
    label: "Sakura",
    theme: "sakura",
    preview: "radial-gradient(circle at 30% 35%, #fff1f5 0 11%, transparent 12%), radial-gradient(circle at 70% 68%, #fbcfe8 0 13%, transparent 14%), linear-gradient(135deg, #f472b6, #fda4af)",
    border: "#fff1f5",
    color: "pink", trimColor: "white", pattern: "floral", finish: "satin", fabricShine: 0.62,
    background: "sakura", seasonFx: "petals", wetLook: false, oilGlow: false,
  },
];

const CLOTH_NIPPLE_RADII = { small: 0.0042, medium: 0.0056, large: 0.0072 };
const CLOTH_NIPPLE_LENGTHS = { flat: 0.0018, short: 0.0038, medium: 0.0064, long: 0.0096 };
const CLOTH_NIPPLE_CUT_GAIN = {
  bikini: 1.00, micro: 0.96, bandeau: 1.00, underboob: 0.94,
  sidecut: 0.96, sling: 0.96, xtape: 0.72, pasties: 0.62,
  cutout: 0.00, none: 0.00,
};

export const detailUniforms = {
  uTime: { value: 0 },
  uPoreStrength: { value: 0.60 },
  uFreckleStrength: { value: 0.35 },
  uMoleStrength: { value: 0.15 },
  uWetLook: { value: 0.0 },
  uOilGlow: { value: 0.0 },
  uAnimeLook: { value: 0.0 },
  uFabricShine: { value: 0.45 },
  uTrimColor: { value: new THREE.Color(0xc21533) },
  uUseTrim: { value: 0.0 },
  uNippleShape: { value: new THREE.Vector3(0.0041, 0.0079, 0.0178) },
  uNippleCutGain: { value: 1.0 },
};

export function syncDetailUniforms(opts = {}) {
  detailUniforms.uPoreStrength.value = THREE.MathUtils.clamp(Number(opts.skinPores ?? 0.60), 0, 1);
  detailUniforms.uFreckleStrength.value = THREE.MathUtils.clamp(Number(opts.skinFreckles ?? 0.35), 0, 1);
  detailUniforms.uMoleStrength.value = THREE.MathUtils.clamp(Number(opts.skinMoles ?? 0.15), 0, 1);
  detailUniforms.uWetLook.value = opts.wetLook ? 1.0 : 0.0;
  detailUniforms.uOilGlow.value = opts.oilGlow ? 1.0 : 0.0;
  detailUniforms.uAnimeLook.value = opts.animeLook ? 1.0 : 0.0;
  detailUniforms.uFabricShine.value = THREE.MathUtils.clamp(Number(opts.fabricShine ?? 0.45), 0, 1);
  const tc = opts.trimColor;
  if (tc && tc !== "auto" && COLORS[tc]) {
    detailUniforms.uTrimColor.value.setHex(COLORS[tc].fabric);
    detailUniforms.uUseTrim.value = 1.0;
  } else {
    detailUniforms.uUseTrim.value = 0.0;
  }
  const showPrint = opts.nipplePrint !== false;
  const cutGain = CLOTH_NIPPLE_CUT_GAIN[opts.boobsCut ?? "bikini"] ?? 1.0;
  detailUniforms.uNippleCutGain.value = showPrint ? cutGain : 0.0;
  if (!showPrint) {
    detailUniforms.uNippleShape.value.set(0.0, 0.0079, 0.0178);
  } else {
    const rN = CLOTH_NIPPLE_RADII[opts.nippleSize] ?? CLOTH_NIPPLE_RADII.medium;
    const lN = CLOTH_NIPPLE_LENGTHS[opts.nippleLength] ?? CLOTH_NIPPLE_LENGTHS.medium;
    const bSz = THREE.MathUtils.clamp(Number(opts.breastSize ?? 1.0), 0.35, 1.75);
    const prop = THREE.MathUtils.lerp(0.84, 1.14, (bSz - 0.35) / 1.40);
    const wetBoost = opts.wetLook ? 1.16 : 1.0;
    const hM = (0.00035 + 0.59 * lN) * prop * wetBoost;
    const coreR = (rN * 1.24 + 0.0010) * prop * (opts.wetLook ? 0.94 : 1.0);
    const skirtR = coreR * 2.25;
    detailUniforms.uNippleShape.value.set(hM, coreR, skirtR);
  }
}

export function tickLookTime(dt) {
  detailUniforms.uTime.value = (detailUniforms.uTime.value + dt) % 3600;
}

export function isSheerFinish(finishKey, themeKey) {
  const eff = finishKey === "auto" ? (THEMES[themeKey]?.cloth ?? "fabric") : finishKey;
  return eff === "lace" || eff === "fishnet";
}

export const AREOLA_RADII = { small: 0.0155, medium: 0.022, large: 0.0295 };

const CLOTH_PROFILES = {
  fabric:  { name: "fabric", roughness: 0.61, sheen: 0.68, sheenRoughness: 0.56, metalness: 0.00 },
  velvet:  { name: "fabric", roughness: 0.76, sheen: 1.00, sheenRoughness: 0.47, metalness: 0.00 },
  satin:   { name: "fabric", roughness: 0.34, sheen: 0.92, sheenRoughness: 0.28, metalness: 0.08 },
  lace:    { name: "fabric", roughness: 0.56, sheen: 0.78, sheenRoughness: 0.44, metalness: 0.00 },
  fishnet: { name: "fabric", roughness: 0.50, sheen: 0.55, sheenRoughness: 0.42, metalness: 0.05 },
  latex:   { name: "fabric", roughness: 0.14, sheen: 0.15, sheenRoughness: 0.18, metalness: 0.12, clearcoat: 0.92, clearcoatRoughness: 0.10 },
  glitter: { name: "fabric", roughness: 0.32, sheen: 0.90, sheenRoughness: 0.30, metalness: 0.22 },
  holo:    { name: "fabric", roughness: 0.20, sheen: 1.00, sheenRoughness: 0.18, metalness: 0.36, clearcoat: 0.78, clearcoatRoughness: 0.12 },
};

const CUP_LIFT = 0.0025, CORD_LIFT = 0.008, BAND_LIFT = 0.0015;
const VELVET_RISE = 0.00105, VELVET_SPREAD = 0.0045;
const BANDS = "bands", FLAT_PANEL = "bottoms";
const TRIM_RANGE = ["0.02", "0.04"];

const NOISE_SIZE = 256, NOISE_SHIFT = "37.0, 17.0", NOISE_SEED = 12345;
function noiseTexture() {
  const data = new Uint8Array(NOISE_SIZE ** 2 * 4), random = seeded(NOISE_SEED);
  for (let i = 0; i < data.length; i++) data[i] = random() * 256;
  const texture = new THREE.DataTexture(data, NOISE_SIZE, NOISE_SIZE);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}
let noise = null;

export function noiseMap() {
  return noise ??= noiseTexture();
}

const DETAIL = `
varying vec3 vRest;
varying vec2 vCloth;
varying vec3 vTrim;
varying vec2 vChart;
uniform sampler2D uNoise;
vec4 lattice(vec3 p) {
  float layer = floor(p.z);
  vec2 here = (p.xy + layer * vec2(${NOISE_SHIFT})) / ${NOISE_SIZE}.0, next = vec2(${NOISE_SHIFT}) / ${NOISE_SIZE}.0;
  vec2 dx = dFdx(p.xy) / ${NOISE_SIZE}.0, dy = dFdy(p.xy) / ${NOISE_SIZE}.0;
  return mix(textureGrad(uNoise, here, dx, dy), textureGrad(uNoise, here + next, dx, dy), p.z - layer);
}
float hash13(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float spots(vec3 p, float keep, float radius) {
  vec3 i = floor(p), c = 0.25 + 0.5 * vec3(hash13(i + 1.7), hash13(i + 5.3), hash13(i + 9.1));
  float size = radius * (0.5 + 0.5 * hash13(i + 2.1));
  return step(keep, hash13(i + 3.3)) * (1.0 - smoothstep(0.15 * size, size, length(fract(p) - c)));
}
vec3 bumped(vec3 n, float height, float strength) {
  vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition);
  vec3 sx = normalize(px), sy = normalize(py), r1 = cross(sy, n), r2 = cross(n, sx);
  float det = dot(sx, r1);
  vec3 slope = dFdx(height) / length(px) * r1 + dFdy(height) / length(py) * r2;
  return normalize(abs(det) * n - sign(det) * strength * slope);
}`;

const CUP_COLOR = `
float edge = vTrim.r * ${TRIM_RANGE[0]}, low = vTrim.g * ${TRIM_RANGE[1]};
vec2 uv = vec2(vCloth.x, 1.0 - vCloth.y);
float aa = clamp(fwidth(edge), 0.0001, 0.0018);
float animeEdgeInk = 1.0 - smoothstep(0.0, 0.0020 + 1.15 * aa, edge);
float hem = 1.0 - smoothstep(0.0046, 0.0056, edge);
float seam = 1.0 - smoothstep(0.00015, 0.0007 + 0.4 * aa, abs(edge - 0.0053));
float along = low < edge + 0.0003 ? uv.x : uv.y * 1.1;
float dash = smoothstep(-0.8, -0.1, cos(along * 2250.0));
float thread = (1.0 - smoothstep(0.00010, 0.00036 + 0.4 * aa, abs(edge - 0.0038)))
             * mix(dash, 0.60, smoothstep(0.00065, 0.0016, fwidth(along)));
vec2 fibre = texture2D(uNoise, uv * vec2(8.0, 3.5)).rg - 0.5;
float wale = dot(uv, vec2(6400.0, 420.0));
float rib = cos(wale + fibre.g) * (1.0 - smoothstep(1.3, 2.9, fwidth(wale)));
diffuseColor.rgb *= 1.0 - 0.11 * hem - 0.22 * seam + 0.025 * rib + 0.22 * fibre.r;
diffuseColor.rgb += (diffuseColor.rgb * 0.42 + vec3(0.05)) * thread;
float groove = 1.0 - smoothstep(0.00015, 0.00085, abs(edge - 0.0053));
float clothHeight = 0.000028 * fibre.g - 0.000105 * groove;
float strength = 1.0 - smoothstep(0.0006, 0.0018, aa);
float nipPeakTaut = 0.0;`;

const VELVET = `
vec2 pile = texture2D(uNoise, uv * vec2(2.8, 1.3)).rg - 0.5;
float nap = lattice(vRest * 115.0 + pile.g * 0.18).b - 0.5;
float grain = texture2D(uNoise, uv * vec2(15.0, 8.0)).b - 0.5;
float grazing = max(0.0, 1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))));
float stroke = smoothstep(-0.4, 0.9, normalize(vNormal).y + 0.27 * nap);
float binding = 1.0 - smoothstep(0.005, 0.013, edge);
float shade = 1.0 - 0.48 * binding * smoothstep(edge, edge + 0.006, low);
diffuseColor.rgb *= (0.59 + 0.65 * stroke + 0.17 * nap + 0.17 * grain) * shade;
diffuseColor.rgb += (diffuseColor.rgb * 0.85 + vec3(0.06)) * pow(grazing, 1.85) * (1.0 + 0.27 * nap + 0.29 * grain);
clothHeight += 0.000018 * grain;`;

const CUP_RISE = `
vec2 offset = uv / ${VELVET_SPREAD};
clothHeight += ${VELVET_RISE} * exp(-dot(offset, offset));
`;

const CORD_COLOR = `
float animeEdgeInk = 0.0;
float braid = dot(vRest, vec3(3200.0, 3600.0, 1900.0)) + vCloth.y * 12.566;
float strength = 1.0 - smoothstep(1.6, 3.2, fwidth(braid));
float twist = sin(braid);
diffuseColor.rgb *= 0.89 + 0.055 * twist * strength;
float clothHeight = 0.000032 * twist;
float nipPeakTaut = 0.0;`;

// --- Front Clothing Cut Masks ---
const CUT_FRONT_MICRO = `
float tTop = clamp((uv.y + 0.052) / 0.146, 0.0, 1.0);
float microW = mix(0.036, 0.007, pow(tTop, 0.82)) - 0.012 * sin(tTop * 3.14159);
float bottomBand = -0.040 - uv.y;
float topStrap = 0.0085 - abs(uv.x);
float triMask = microW - abs(uv.x);
float cutDist = max(triMask, max(bottomBand, uv.y > 0.04 ? topStrap : -1.0));
if (cutDist < 0.0) discard;
float cutHem = 1.0 - smoothstep(0.0, 0.0045, cutDist);
diffuseColor.rgb *= 1.0 - 0.16 * cutHem;
`;

const CUT_FRONT_BANDEAU = `
float yCurve = 0.009 * (uv.x / 0.072) * (uv.x / 0.072);
float dTop = (0.031 - yCurve) - uv.y;
float dBot = uv.y - (-0.046 + 0.005 * (uv.x / 0.072) * (uv.x / 0.072));
float cutDist = min(dTop, dBot);
if (cutDist < 0.0) discard;
float cutHem = 1.0 - smoothstep(0.0, 0.0045, cutDist);
diffuseColor.rgb *= 1.0 - 0.16 * cutHem;
`;

const CUT_FRONT_UNDERBOOB = `
float uCurve = 0.008 * (uv.x / 0.068) * (uv.x / 0.068);
float cutDist = uv.y - (-0.016 - uCurve);
if (cutDist < 0.0) discard;
float cutHem = 1.0 - smoothstep(0.0, 0.0045, cutDist);
diffuseColor.rgb *= 1.0 - 0.16 * cutHem;
`;

const CUT_FRONT_CUTOUT = `
vec2 kp = vec2(uv.x / 0.020, (uv.y - 0.007) / 0.025);
float cutDist = length(kp) - 1.0;
if (cutDist < 0.0) discard;
float cutHem = 1.0 - smoothstep(0.0, 0.18, cutDist);
diffuseColor.rgb *= 1.0 - 0.18 * cutHem;
`;

const CUT_FRONT_SIDECUT = `
float tSide = clamp((uv.y + 0.052) / 0.146, 0.0, 1.0);
float sideW = mix(0.032, 0.011, tSide) + 0.008 * sin(tSide * 3.14159);
float bottomStrip = -0.042 - uv.y;
float cutDist = max(sideW - abs(uv.x), bottomStrip);
if (cutDist < 0.0) discard;
float cutHem = 1.0 - smoothstep(0.0, 0.0042, cutDist);
diffuseColor.rgb *= 1.0 - 0.16 * cutHem;
`;

const CUT_FRONT_SLING = `
float sRad = 0.025 - length(uv - vec2(0.0, -0.002));
float sStem = 0.0095 - abs(uv.x);
float sTop = uv.y >= -0.004 ? sStem : -1.0;
float sBot = -0.043 - uv.y;
float cutDist = max(sRad, max(sTop, sBot));
if (cutDist < 0.0) discard;
float cutHem = 1.0 - smoothstep(0.0, 0.0038, cutDist);
diffuseColor.rgb *= 1.0 - 0.17 * cutHem;
`;

const CUT_FRONT_XTAPE = `
vec2 xp = uv - vec2(0.0, -0.001);
float dA = 0.0082 - abs(xp.x - xp.y) * 0.7071;
float dB = 0.0082 - abs(xp.x + xp.y) * 0.7071;
float dRad = 0.034 - length(xp);
float cutDist = min(max(dA, dB), dRad);
if (cutDist < 0.0) discard;
float cutHem = 1.0 - smoothstep(0.0, 0.0028, cutDist);
diffuseColor.rgb *= 1.0 - 0.16 * cutHem;
`;

const CUT_FRONT_PASTIES_ROUND = `
float cutDist = 0.0255 - length(uv - vec2(0.0, -0.001));
if (cutDist < 0.0) discard;
float cutHem = 1.0 - smoothstep(0.0, 0.0038, cutDist);
diffuseColor.rgb *= 1.0 - 0.18 * cutHem;
`;

const CUT_FRONT_PASTIES_HEART = `
vec2 hp = (uv - vec2(0.0, -0.002)) / 0.0245;
hp.x = abs(hp.x);
float hVal = pow(hp.x * hp.x + (hp.y - 0.15) * (hp.y - 0.15) - 0.62, 3.0) - hp.x * hp.x * pow(hp.y - 0.15, 3.0);
float cutDist = -hVal * 0.015;
if (hVal > 0.0) discard;
float cutHem = 1.0 - smoothstep(0.0, 0.0035, cutDist);
diffuseColor.rgb *= 1.0 - 0.18 * cutHem;
`;

const CUT_FRONT_PASTIES_STAR = `
vec2 sp = uv - vec2(0.0, -0.001);
float sAng = atan(sp.y, sp.x) + 1.5708;
float sRad = 0.021 + 0.0095 * cos(5.0 * sAng);
float cutDist = sRad - length(sp);
if (cutDist < 0.0) discard;
float cutHem = 1.0 - smoothstep(0.0, 0.0035, cutDist);
diffuseColor.rgb *= 1.0 - 0.18 * cutHem;
`;

const CUT_FRONT_PASTIES_CLOVER = `
vec2 cp2 = uv - vec2(0.0, -0.001);
float cAng = atan(cp2.y, cp2.x);
float cRad = 0.018 + 0.0095 * abs(sin(2.0 * cAng));
float cutDist = cRad - length(cp2);
if (cutDist < 0.0) discard;
float cutHem = 1.0 - smoothstep(0.0, 0.0035, cutDist);
diffuseColor.rgb *= 1.0 - 0.18 * cutHem;
`;

// --- Rear Clothing Cut Masks ---
const CUT_REAR_CHEEKY = `
float cu = abs(vChart.x - 0.5) * 2.0;
float cv = vChart.y;
float vMin = 0.46 * pow(clamp(cu / 0.66, 0.0, 1.0), 1.15) + 0.06 * (1.0 - exp(-7.5 * cu * cu));
float cutDist = max(cv - vMin, cv - 0.77);
if (cutDist < 0.0) discard;
float cutHem = 1.0 - smoothstep(0.0, 0.032, cutDist);
diffuseColor.rgb *= 1.0 - 0.16 * cutHem;
`;

const CUT_REAR_TANGA = `
float cu = abs(vChart.x - 0.5) * 2.0;
float cv = vChart.y;
float wTanga = 0.105 + 0.46 * pow(clamp((cv - 0.30) / 0.70, 0.0, 1.0), 1.35);
float cutDist = max(cv - 0.80, wTanga - cu);
if (cutDist < 0.0) discard;
float cutHem = 1.0 - smoothstep(0.0, 0.032, cutDist);
diffuseColor.rgb *= 1.0 - 0.18 * cutHem;
`;

const CUT_REAR_STRING = `
float cu = abs(vChart.x - 0.5) * 2.0;
float cv = vChart.y;
float wStr = 0.052 + 0.21 * pow(clamp((cv - 0.60) / 0.40, 0.0, 1.0), 1.55);
float cutDist = max(cv - 0.89, wStr - cu);
if (cutDist < 0.0) discard;
float cutHem = 1.0 - smoothstep(0.0, 0.025, cutDist);
diffuseColor.rgb *= 1.0 - 0.20 * cutHem;
`;

const CUT_REAR_GSTRING = `
float cu = abs(vChart.x - 0.5) * 2.0;
float cv = vChart.y;
float wG = 0.030 + 0.14 * pow(clamp((cv - 0.72) / 0.28, 0.0, 1.0), 1.50);
float cutDist = max(cv - 0.925, wG - cu);
if (cutDist < 0.0) discard;
float cutHem = 1.0 - smoothstep(0.0, 0.022, cutDist);
diffuseColor.rgb *= 1.0 - 0.22 * cutHem;
`;

const CUT_REAR_STRAPPY = `
float cu = abs(vChart.x - 0.5) * 2.0;
float cv = vChart.y;
float vMinS = 0.42 * pow(clamp(cu / 0.66, 0.0, 1.0), 1.15);
float baseKeep = max(cv - vMinS, cv - 0.78);
float s1 = max(abs(cv - 0.68) - 0.078, max(0.42 - cu, cu - 0.88));
float s2 = max(abs(cv - 0.44) - 0.070, max(0.50 - cu, cu - 0.90));
float cutDist = min(baseKeep, min(s1, s2));
if (cutDist < 0.0) discard;
float cutHem = 1.0 - smoothstep(0.0, 0.028, cutDist);
diffuseColor.rgb *= 1.0 - 0.18 * cutHem;
`;

const CUT_REAR_BRAZILIAN = `
float cu = abs(vChart.x - 0.5) * 2.0;
float cv = vChart.y;
float vMinB = 0.34 * pow(clamp(cu / 0.62, 0.0, 1.0), 1.15) + 0.08 * (1.0 - exp(-6.0 * cu * cu));
float vMaxB = 0.82 + 0.18 * smoothstep(0.0, 0.72, cu);
float cutDist = min(max(cv - vMinB, cv - 0.78), vMaxB - cv);
if (cutDist < 0.0) discard;
float cutHem = 1.0 - smoothstep(0.0, 0.030, cutDist);
diffuseColor.rgb *= 1.0 - 0.16 * cutHem;
`;

const CUT_REAR_KEYHOLE = `
float cu = abs(vChart.x - 0.5) * 2.0;
float cv = vChart.y;
float vMinK = 0.42 * pow(clamp(cu / 0.66, 0.0, 1.0), 1.15);
float baseKeep = max(cv - vMinK, cv - 0.78);
vec2 kp2 = vec2(cu / 0.22, (cv - 0.64) / 0.20);
float kDist = length(kp2) - 1.0;
float cutDist = min(baseKeep, kDist * 0.22);
if (baseKeep < 0.0 || kDist < 0.0) discard;
float cutHem = 1.0 - smoothstep(0.0, 0.028, cutDist);
diffuseColor.rgb *= 1.0 - 0.18 * cutHem;
`;

const CUT_REAR_HEARTCUT = `
float cu = abs(vChart.x - 0.5) * 2.0;
float cv = vChart.y;
float vMinH = 0.42 * pow(clamp(cu / 0.66, 0.0, 1.0), 1.15);
float baseKeep = max(cv - vMinH, cv - 0.78);
vec2 hr = vec2(cu / 0.24, (cv - 0.60) / 0.26);
float hFn = pow(hr.x * hr.x + (hr.y - 0.15) * (hr.y - 0.15) - 0.62, 3.0) - hr.x * hr.x * pow(hr.y - 0.15, 3.0);
float cutDist = min(baseKeep, hFn * 0.22);
if (baseKeep < 0.0 || hFn < 0.0) discard;
float cutHem = 1.0 - smoothstep(0.0, 0.028, cutDist);
diffuseColor.rgb *= 1.0 - 0.18 * cutHem;
`;

// --- 11 Procedural Fabric Patterns (solid = empty) ---
const PATTERN_GLSL = {
  solid: "",
  sequins: `
vec2 sqp = vRest.xy * 128.0;
sqp.x += 0.5 * mod(floor(sqp.y), 2.0);
vec2 sqCell = floor(sqp);
vec2 sqf = fract(sqp) - 0.5;
float sqR = length(sqf);
float sqDisc = 1.0 - smoothstep(0.36, 0.44, sqR);
float sqRim = smoothstep(0.28, 0.40, sqR) * sqDisc;
float sqSeed = hash13(vec3(sqCell, 3.1));
float sqAngle = dot(normalize(vNormal), normalize(vViewPosition));
float sqTwinkle = pow(0.5 + 0.5 * sin(sqSeed * 62.8 + sqAngle * 14.0 + uTime * 2.4), 7.0);
vec3 sqBase = mix(diffuseColor.rgb * 0.72, diffuseColor.rgb * 1.42 + vec3(0.18), sqDisc * (0.45 + 0.55 * sqSeed));
diffuseColor.rgb = mix(diffuseColor.rgb * 0.55, sqBase, sqDisc);
diffuseColor.rgb += (diffuseColor.rgb * 0.65 + vec3(0.75, 0.85, 1.0)) * sqTwinkle * sqDisc * 1.35;
diffuseColor.rgb *= 1.0 - 0.25 * sqRim;
clothHeight += 0.000085 * sqDisc;
`,
  ombre: `
float omT = clamp((vRest.y + 0.075) / 0.155, 0.0, 1.0);
vec3 omBot = mix(diffuseColor.rgb, vec3(0.98, 0.42, 0.28), 0.55);
vec3 omMid = vec3(0.92, 0.24, 0.56);
vec3 omTop = vec3(0.38, 0.18, 0.76);
vec3 omCol = omT < 0.5 ? mix(omBot, omMid, omT * 2.0) : mix(omMid, omTop, (omT - 0.5) * 2.0);
diffuseColor.rgb = mix(diffuseColor.rgb, omCol, 0.88);
`,
  checker: `
vec2 ckp = floor(vRest.xy * 62.0);
float ck = mod(ckp.x + ckp.y, 2.0);
diffuseColor.rgb = mix(diffuseColor.rgb * 0.16 + vec3(0.03), mix(diffuseColor.rgb, vec3(0.96), 0.82), ck);
`,
  cherry: `
vec2 chp = vRest.xy * 52.0;
chp.x += 0.5 * mod(floor(chp.y), 2.0);
vec2 chf = fract(chp) - 0.5;
float chA = 1.0 - smoothstep(0.12, 0.15, length(chf - vec2(-0.11, -0.10)));
float chB = 1.0 - smoothstep(0.12, 0.15, length(chf - vec2( 0.11, -0.12)));
float chBerry = clamp(chA + chB, 0.0, 1.0);
float chStemA = (1.0 - smoothstep(0.02, 0.04, abs(chf.x + 0.05 - chf.y * 0.45))) * step(-0.04, chf.y) * step(chf.y, 0.24);
float chStemB = (1.0 - smoothstep(0.02, 0.04, abs(chf.x - 0.05 + chf.y * 0.45))) * step(-0.04, chf.y) * step(chf.y, 0.24);
float chStem = clamp(chStemA + chStemB, 0.0, 1.0);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.58, 0.24), chStem * 0.90);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.07, 0.18), chBerry * 0.95);
float chGlint = 1.0 - smoothstep(0.02, 0.05, length(chf - vec2(-0.14, -0.06)));
diffuseColor.rgb += vec3(0.7) * chGlint * chBerry;
`,
  seigaiha: `
vec2 sgp = vRest.xy * 56.0;
sgp.x += 0.5 * mod(floor(sgp.y), 2.0);
vec2 sgf = fract(sgp) - vec2(0.5, 0.0);
float sgr = length(sgf);
float sgArc = smoothstep(0.10, 0.14, abs(fract(sgr * 3.8) - 0.5));
float sgMask = (1.0 - sgArc) * step(sgr, 0.56);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.98, 0.80, 0.28), sgMask * 0.88);
`,
  starsstripes: `
float usSide = smoothstep(-0.004, 0.004, vRest.x);
float usStripe = smoothstep(-0.08, 0.08, sin(vRest.y * 235.0));
vec3 usRedWhite = mix(vec3(0.76, 0.06, 0.12), vec3(0.94, 0.94, 0.96), usStripe);
vec2 usSp = vRest.xy * 72.0;
usSp.x += 0.5 * mod(floor(usSp.y), 2.0);
vec2 usSf = fract(usSp) - 0.5;
float usAng = atan(usSf.y, usSf.x);
float usStar = 1.0 - smoothstep(0.14 + 0.08 * cos(5.0 * usAng) - 0.025, 0.14 + 0.08 * cos(5.0 * usAng) + 0.025, length(usSf));
vec3 usBlueStar = mix(vec3(0.05, 0.14, 0.44), vec3(0.98, 0.98, 1.0), usStar * 0.95);
diffuseColor.rgb = mix(usRedWhite, usBlueStar, usSide);
`,
  fiesta: `
float fBand = fract(vRest.y * 22.0 + 0.12 * sin(vRest.x * 160.0));
vec3 fCol = fBand < 0.25 ? vec3(0.08, 0.58, 0.28)
          : (fBand < 0.50 ? vec3(0.92, 0.14, 0.26)
          : (fBand < 0.75 ? vec3(0.96, 0.74, 0.14) : vec3(0.96, 0.94, 0.90)));
diffuseColor.rgb = fCol * 0.92;
`,
  tricolore: `
float tBand = fract(vRest.x * 10.5 + 0.5);
vec3 frCol = tBand < 0.333 ? vec3(0.06, 0.16, 0.52)
           : (tBand < 0.666 ? vec3(0.94, 0.94, 0.96) : vec3(0.80, 0.08, 0.16));
diffuseColor.rgb = frCol * 0.92;
`,
  floral: `
vec2 flp = vRest.xy * 46.0;
flp.x += 0.5 * mod(floor(flp.y), 2.0);
vec2 flCell = floor(flp);
vec2 flf = fract(flp) - 0.5;
float flAng = atan(flf.y, flf.x) + hash13(vec3(flCell, 1.0)) * 6.28318;
float flR = length(flf);
float petalR = 0.20 + 0.10 * cos(5.0 * flAng);
float petalMask = 1.0 - smoothstep(petalR - 0.03, petalR + 0.03, flR);
float centerMask = 1.0 - smoothstep(0.06, 0.095, flR);
float flPick = hash13(vec3(flCell, 4.7));
vec3 flCol = flPick < 0.34 ? vec3(0.98, 0.88, 0.94) : (flPick < 0.67 ? vec3(0.98, 0.48, 0.66) : vec3(0.96, 0.78, 0.38));
diffuseColor.rgb = mix(diffuseColor.rgb, flCol, petalMask * 0.86);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.98, 0.82, 0.18), centerMask * 0.95);
`,
  snowflakes: `
vec2 sfp = vRest.xy * 48.0;
sfp.x += 0.5 * mod(floor(sfp.y), 2.0);
vec2 sff = fract(sfp) - 0.5;
float sfAng = atan(sff.y, sff.x);
float sfR = length(sff);
float sfSpoke = 1.0 - smoothstep(0.025, 0.055, abs(sin(sfAng * 3.0)) * sfR);
float sfStar = (1.0 - smoothstep(0.24, 0.29, sfR)) * sfSpoke;
float sfHex = 1.0 - smoothstep(0.075, 0.10, sfR);
float sfRing = smoothstep(0.14, 0.16, sfR) * (1.0 - smoothstep(0.18, 0.21, sfR)) * (0.5 + 0.5 * cos(sfAng * 6.0));
float sfMask = clamp(max(sfStar, max(sfHex, sfRing)), 0.0, 1.0);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.96, 0.98, 1.0), sfMask * 0.88);
`,
  stars: `
vec2 stp = vRest.xy * 52.0;
stp.x += 0.5 * mod(floor(stp.y), 2.0);
vec2 stCell = floor(stp);
vec2 stf = fract(stp) - 0.5;
float stAng = atan(stf.y, stf.x) + hash13(vec3(stCell, 2.3)) * 3.14;
float stRad = 0.15 + 0.11 * cos(5.0 * stAng);
float stMask = 1.0 - smoothstep(stRad - 0.025, stRad + 0.025, length(stf));
vec3 stCol = mix(vec3(1.0, 0.92, 0.56), vec3(1.0, 0.98, 0.90), hash13(vec3(stCell, 8.1)));
diffuseColor.rgb = mix(diffuseColor.rgb, stCol, stMask * 0.90);
`,
  tartan: `
vec2 tp = fract(vRest.xy * 30.0);
float bandX1 = smoothstep(0.16, 0.19, tp.x) * (1.0 - smoothstep(0.46, 0.49, tp.x));
float bandY1 = smoothstep(0.16, 0.19, tp.y) * (1.0 - smoothstep(0.46, 0.49, tp.y));
float thinX = 1.0 - smoothstep(0.015, 0.032, abs(tp.x - 0.75));
float thinY = 1.0 - smoothstep(0.015, 0.032, abs(tp.y - 0.75));
vec3 tDark = diffuseColor.rgb * 0.24;
vec3 tMid = mix(diffuseColor.rgb, vec3(0.45, 0.10, 0.05), 0.35);
vec3 tCol = mix(tMid, tDark, clamp(0.55 * (bandX1 + bandY1), 0.0, 0.85));
tCol = mix(tCol, vec3(0.92, 0.74, 0.26), clamp(thinX + thinY, 0.0, 1.0) * 0.82);
diffuseColor.rgb = tCol;
`,
  confetti: `
vec2 cfp = vRest.xy * 66.0;
vec2 cfCell = floor(cfp);
vec2 cff = fract(cfp) - 0.5;
vec2 cfJit = vec2(hash13(vec3(cfCell, 1.1)), hash13(vec3(cfCell, 3.7))) - 0.5;
float cfD = length(cff - cfJit * 0.45);
float cfDot = (1.0 - smoothstep(0.14, 0.20, cfD)) * step(0.32, hash13(vec3(cfCell, 6.2)));
float cfHue = hash13(vec3(cfCell, 9.4));
vec3 cfCol = 0.5 + 0.5 * cos(6.28318 * (cfHue + vec3(0.0, 0.33, 0.67)));
diffuseColor.rgb = mix(diffuseColor.rgb, cfCol * 0.95 + 0.05, cfDot * 0.92);
`,
  clovers: `
vec2 clp = vRest.xy * 48.0;
clp.x += 0.5 * mod(floor(clp.y), 2.0);
vec2 clf = fract(clp) - 0.5;
float clAng = atan(clf.y, clf.x);
float clRad = 0.14 + 0.11 * abs(sin(2.0 * clAng));
float clMask = 1.0 - smoothstep(clRad - 0.025, clRad + 0.025, length(clf));
vec3 clCol = mix(vec3(0.18, 0.78, 0.34), vec3(0.94, 0.80, 0.24), smoothstep(0.28, 0.55, diffuseColor.g));
diffuseColor.rgb = mix(diffuseColor.rgb, clCol, clMask * 0.86);
`,
  leopard: `
vec3 lp3 = vRest * 92.0;
vec3 lCell = floor(lp3);
vec3 lF = fract(lp3) - 0.5;
vec2 lJit = vec2(hash13(lCell + 1.3), hash13(lCell + 5.7)) - 0.5;
float lD = length(lF.xy - lJit * 0.36);
float lN = (lattice(vRest * 210.0).r - 0.5) * 0.14;
float lRing = smoothstep(0.16, 0.23, lD + lN) * (1.0 - smoothstep(0.32, 0.40, lD + lN));
float lCore = 1.0 - smoothstep(0.14, 0.22, lD + lN);
float lBreak = smoothstep(-0.15, 0.25, sin(atan(lF.y, lF.x) * 2.0 + hash13(lCell) * 6.28));
vec3 leoBg = mix(vec3(0.55, 0.36, 0.16), diffuseColor.rgb * 1.15, 0.45);
diffuseColor.rgb = mix(leoBg, vec3(0.24, 0.11, 0.04), lCore * 0.72);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03, 0.02, 0.015), lRing * (0.45 + 0.55 * lBreak));
`,
  zebra: `
float zWarp = (lattice(vRest * 42.0).r - 0.5) * 0.026 + (lattice(vRest * 95.0).g - 0.5) * 0.008;
float zStripe = smoothstep(-0.12, 0.14, sin((vRest.y * 1.15 + vRest.x * 0.38 + zWarp) * 195.0));
diffuseColor.rgb = mix(vec3(0.03, 0.025, 0.03), mix(vec3(0.92, 0.90, 0.88), diffuseColor.rgb * 1.4, 0.25), zStripe);
`,
  cow: `
float cField = 0.65 * lattice(vRest * 52.0).r + 0.35 * lattice(vRest * 115.0 + 4.0).g;
float cSpot = smoothstep(0.54, 0.59, cField);
vec3 cowLight = mix(vec3(0.93, 0.91, 0.87), diffuseColor.rgb * 1.35, 0.22);
vec3 cowDark = mix(vec3(0.035, 0.028, 0.024), diffuseColor.rgb * 0.18, 0.35);
diffuseColor.rgb = mix(cowLight, cowDark, cSpot);
`,
  gingham: `
vec2 gp = vRest.xy * 68.0;
float gx = smoothstep(0.45, 0.55, fract(gp.x));
float gy = smoothstep(0.45, 0.55, fract(gp.y));
vec3 gWhite = vec3(0.92, 0.91, 0.90);
vec3 gMid = mix(gWhite, diffuseColor.rgb, 0.58);
vec3 gDark = diffuseColor.rgb * 0.82;
diffuseColor.rgb = mix(mix(gWhite, gMid, gx), mix(gMid, gDark, gx), gy);
`,
  stripes: `
float st = smoothstep(-0.08, 0.08, sin(vRest.y * 230.0));
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.92, 0.90), st * 0.86);
`,
  dots: `
vec2 dp = vRest.xy * 62.0;
dp.x += 0.5 * mod(floor(dp.y), 2.0);
float dRad = length(fract(dp) - 0.5);
float dotMask = 1.0 - smoothstep(0.18, 0.23, dRad);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.96, 0.95, 0.94), dotMask * 0.88);
`,
  hearts: `
vec2 htp = vRest.xy * 56.0;
htp.x += 0.5 * mod(floor(htp.y), 2.0);
vec2 hf = (fract(htp) - 0.5) * 2.6;
hf.x = abs(hf.x);
float hEq = pow(hf.x * hf.x + (hf.y - 0.15) * (hf.y - 0.15) - 0.52, 3.0) - hf.x * hf.x * pow(hf.y - 0.15, 3.0);
float hMask = 1.0 - smoothstep(-0.04, 0.04, hEq);
vec3 hCol = mix(vec3(0.96, 0.16, 0.34), vec3(0.98, 0.88, 0.92), smoothstep(0.15, 0.55, diffuseColor.r));
diffuseColor.rgb = mix(diffuseColor.rgb, hCol, hMask * 0.88);
`,
  cobweb: `
vec2 wp = vRest.xy * 52.0;
float ang = atan(wp.y, wp.x);
float rad = length(wp);
float spoke = 1.0 - smoothstep(0.03, 0.09, abs(sin(ang * 6.0)));
float ring = 1.0 - smoothstep(0.03, 0.09, abs(sin(rad * 4.5 + 0.35 * sin(ang * 12.0))));
float web = max(spoke, ring) * 0.50;
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.84, 0.76, 0.95), web);
`,
  camo: `
float cm1 = lattice(vRest * 46.0).r;
float cm2 = lattice(vRest * 64.0 + 7.3).g;
vec3 cA = vec3(0.16, 0.21, 0.11);
vec3 cB = vec3(0.32, 0.36, 0.19);
vec3 cC = vec3(0.24, 0.18, 0.11);
vec3 cD = vec3(0.07, 0.08, 0.06);
vec3 cmCol = mix(cA, cB, smoothstep(0.45, 0.52, cm1));
cmCol = mix(cmCol, cC, smoothstep(0.56, 0.62, cm2));
cmCol = mix(cmCol, cD, smoothstep(0.68, 0.74, cm1 * 0.6 + cm2 * 0.5));
diffuseColor.rgb = mix(cmCol, cmCol * (0.65 + diffuseColor.rgb * 1.4), 0.28);
`,
  rainbow: `
float rbT = vRest.x * 5.2 + vRest.y * 3.8 + (lattice(vRest * 36.0).r - 0.5) * 0.35;
vec3 rb = 0.5 + 0.5 * cos(6.28318 * (rbT + vec3(0.0, 0.33, 0.67)));
diffuseColor.rgb = rb * rb * 0.92 + 0.04;
`,
  snake: `
vec2 sk = vRest.xy * 115.0;
sk.x += 0.5 * mod(floor(sk.y), 2.0);
vec2 skf = fract(sk) - 0.5;
float sc = length(skf * vec2(1.0, 1.35));
float scEdge = 1.0 - smoothstep(0.36, 0.48, sc);
float scHigh = 1.0 - smoothstep(0.0, 0.32, sc);
diffuseColor.rgb *= (0.48 + 0.68 * scEdge + 0.22 * scHigh);
clothHeight += 0.000045 * scEdge;
`,
};

// --- Finish FX ---
const FX_HOLO = `
float hView = clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0);
float hPhase = (1.0 - hView) * 5.2 + vRest.x * 9.0 + vRest.y * 7.0 + uTime * 0.45;
vec3 hSpec = 0.54 + 0.46 * cos(6.28318 * (hPhase + vec3(0.0, 0.33, 0.67)));
diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.45 + hSpec * 0.85, 0.62 + 0.28 * (1.0 - hView));
`;

const FX_TRIM_CUP = `
if (uUseTrim > 0.5) {
  float trimBand = clamp(hem * 0.95 + seam * 0.85, 0.0, 1.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, uTrimColor * (0.94 + 0.12 * fibre.r), trimBand);
}
`;

const FX_TRIM_CORD = `
if (uUseTrim > 0.5) {
  diffuseColor.rgb = mix(diffuseColor.rgb, uTrimColor * (0.89 + 0.055 * twist * strength), 0.96);
}
`;

const CLOTH_NIPPLE_FX = `
if (uNippleCloth.x > 0.0001 && uNippleShape.x > 0.00005 && uNippleCutGain > 0.001) {
  float nipH = uNippleShape.x * uNippleCloth.x * uNippleCutGain;
  float nipRc = max(0.0035, uNippleShape.y * uNippleCloth.y);
  float nipRs = max(0.0080, uNippleShape.z * uNippleCloth.y);
  vec3 nipApex = vec3(vRest.x < 0.0 ? -uAreolaCenter.x : uAreolaCenter.x, uAreolaCenter.y, uAreolaCenter.z);
  vec3 nipD = vRest - nipApex;
  float nipR2 = dot(nipD, nipD);
  float nipEdgeMask = smoothstep(0.08, 0.34, vTrim.r) * smoothstep(0.055, 0.105, vRest.z);
  if (nipR2 < nipRs * nipRs * 9.0 && nipEdgeMask > 0.001) {
    float nipU1 = nipR2 / (nipRc * nipRc);
    float nipU2 = nipR2 / (nipRs * nipRs);
    float nipG1 = exp(-pow(nipU1 + 0.0001, 1.42));
    float nipG2 = exp(-nipU2);
    float nipRel = (0.62 * nipG1 + 0.38 * nipG2) * nipEdgeMask;
    clothHeight += nipH * 0.34 * nipRel;
    float nipStrength = clamp(nipH / 0.0045, 0.0, 1.45);
    float nipRing = clamp(nipG2 - nipG1, 0.0, 1.0) * nipEdgeMask;
    diffuseColor.rgb *= 1.0 - 0.055 * nipRing * nipStrength + 0.028 * nipG1 * nipEdgeMask * nipStrength;
    nipPeakTaut = nipG1 * nipEdgeMask * nipStrength;
  }
}
`;

const CLOTH_ROUGHNESS = `
roughnessFactor = clamp(roughnessFactor + (0.45 - uFabricShine) * 0.42 - 0.06 * nipPeakTaut, 0.08, 0.95);
`;

const FX_GLITTER = `
vec3 gCell = floor(vRest * 780.0);
float gRand = hash13(gCell);
float gView = abs(dot(normalize(vNormal), normalize(vViewPosition)));
float gSpark = step(0.945, gRand) * pow(0.5 + 0.5 * sin(gRand * 90.0 + gView * 14.0), 5.0);
diffuseColor.rgb += vec3(1.25, 1.05, 0.72) * gSpark * 1.15;
`;

const FX_NEON_RIM = `
float nEdge = clamp(hem + 0.6 * seam, 0.0, 1.0);
vec3 neonCol = mix(vec3(0.05, 0.92, 1.0), vec3(1.0, 0.12, 0.68), smoothstep(-0.12, 0.12, vRest.x));
diffuseColor.rgb = mix(diffuseColor.rgb, neonCol * 1.35, nEdge * 0.85);
`;

const FX_SHEER_LACE = `
vec2 lp = vRest.xy * 210.0;
float meshA = abs(sin(lp.x + lp.y)) * abs(sin(lp.x - lp.y));
float lace = smoothstep(0.18, 0.62, meshA);
float borderKeep = clamp(hem + 0.45 * seam, 0.0, 1.0);
diffuseColor.a = mix(0.26, 0.82, max(1.0 - lace, borderKeep));
`;

const FX_SHEER_FISHNET = `
vec2 fnP = vRest.xy * 135.0;
float d1 = abs(fract(fnP.x + fnP.y) - 0.5);
float d2 = abs(fract(fnP.x - fnP.y) - 0.5);
float strand = 1.0 - smoothstep(0.06, 0.13, min(d1, d2));
float borderKeep = clamp(hem + 0.55 * seam, 0.0, 1.0);
diffuseColor.a = mix(0.12, 0.92, max(strand, borderKeep));
`;

// --- Skin Shader (with refined natural Booty skin blush, zero waistband shadow, zero cleft glare, organic areola) ---
const SKIN_COLOR = `
float tone = 0.58 * lattice(vRest * 34.0).r + 0.42 * lattice(vRest.yzx * 96.0 + 5.0).g;
float grain = 0.55 * lattice(vRest.yzx * 280.0 + 11.0).r + 0.45 * lattice(vRest.zxy * 640.0 + 23.0).g;
float freckleZone = smoothstep(-0.08, 0.12, vRest.y);
float freckles = (0.38 * spots(vRest * 140.0, 0.66, 0.22) + 0.68 * spots(vRest * 56.0, 0.82, 0.13))
               * uFreckleGain * (uFreckleStrength * 2.4) * (0.45 + 0.55 * freckleZone);
float moles = spots(vRest * 24.0 + vec3(3.7, 1.9, 5.1), 0.952, 0.032) * (uMoleStrength * 1.45);
// Refined natural Wet Look: sparse crystal-clear water beads & soft dewy sheen (light-gated, zero grit!)
float wetBead = 0.0;
float wetRim = 0.0;
float wetGlint = 0.0;
float wetTrail = 0.0;
if (uWetLook > 0.01) {
  vec3 vnWet = normalize(vNormal);
  float wetLight = smoothstep(0.08, 0.86, dot(vnWet, normalize(vec3(-0.55, 0.55, 0.62))));
  float curveFade = 0.42 + 0.58 * smoothstep(-0.25, 0.48, vnWet.y + 0.30);

  // Layer 1: Sparse delicate teardrop beads slowly gliding down (~14% of cells)
  vec2 wg1 = vRest.xy * vec2(34.0, 22.0);
  float colSeed = hash13(vec3(floor(wg1.x), 7.0, 1.0));
  wg1.y += uTime * (0.14 + 0.16 * colSeed) + colSeed * 9.0;
  vec2 wc1 = floor(wg1);
  vec2 wf1 = fract(wg1) - vec2(0.5, 0.38);
  float hasDrop1 = step(0.85, hash13(vec3(wc1, 2.3)));
  vec2 jitter1 = vec2(hash13(vec3(wc1, 5.1)) - 0.5, hash13(vec3(wc1, 8.7)) - 0.5) * vec2(0.42, 0.32);
  vec2 dp1 = (wf1 - jitter1) * vec2(1.05, 1.28);
  float r1 = length(dp1);
  float rad1 = 0.090 + 0.060 * hash13(vec3(wc1, 11.4));
  float dome1 = sqrt(clamp(1.0 - (r1 / rad1) * (r1 / rad1), 0.0, 1.0)) * hasDrop1;
  float rim1 = smoothstep(rad1 * 0.64, rad1 * 0.96, r1) * (1.0 - smoothstep(rad1 * 0.96, rad1 * 1.15, r1)) * hasDrop1;
  float glint1 = (1.0 - smoothstep(0.0, rad1 * 0.34, length(dp1 - vec2(-rad1 * 0.25, rad1 * 0.26)))) * hasDrop1;
  float trail1 = (1.0 - smoothstep(0.012, 0.036, abs(wf1.x - jitter1.x)))
               * smoothstep(0.0, 0.07, wf1.y - jitter1.y) * (1.0 - smoothstep(0.18, 0.52, wf1.y - jitter1.y)) * hasDrop1;

  // Layer 2: Sparse tiny resting dew pearls (~13% of cells)
  vec2 wg2 = vRest.xy * vec2(82.0, 82.0) + vec2(3.7, 1.9);
  vec2 wc2 = floor(wg2);
  vec2 wf2 = fract(wg2) - 0.5;
  float hasDrop2 = step(0.86, hash13(vec3(wc2, 4.1)));
  vec2 jitter2 = vec2(hash13(vec3(wc2, 6.2)) - 0.5, hash13(vec3(wc2, 9.4)) - 0.5) * 0.48;
  vec2 dp2 = wf2 - jitter2;
  float r2 = length(dp2);
  float rad2 = 0.072 + 0.048 * hash13(vec3(wc2, 13.7));
  float dome2 = sqrt(clamp(1.0 - (r2 / rad2) * (r2 / rad2), 0.0, 1.0)) * hasDrop2;
  float rim2 = smoothstep(rad2 * 0.66, rad2 * 0.96, r2) * (1.0 - smoothstep(rad2 * 0.96, rad2 * 1.16, r2)) * hasDrop2;
  float glint2 = (1.0 - smoothstep(0.0, rad2 * 0.34, length(dp2 - vec2(-rad2 * 0.24, rad2 * 0.25)))) * hasDrop2;

  wetBead = clamp(dome1 + dome2 * 0.62, 0.0, 1.0) * curveFade * uWetLook;
  wetRim = clamp(rim1 + rim2 * 0.55, 0.0, 1.0) * curveFade * uWetLook;
  wetGlint = clamp(glint1 + glint2 * 0.55, 0.0, 1.0) * wetLight * uWetLook;
  wetTrail = clamp(trail1 * 0.60, 0.0, 1.0) * curveFade * uWetLook;
}
vec3 skinTexVar = mix(vec3(1.05, 0.88, 0.85), vec3(0.96, 1.08, 1.09), tone) * (0.93 + 0.14 * grain);
diffuseColor.rgb *= mix(skinTexVar, vec3(1.0), 0.96 * uAnimeLook);
diffuseColor.rgb *= 1.0 - vec3(0.58, 0.75, 0.82) * clamp(freckles * (1.0 - 0.55 * uAnimeLook), 0.0, 0.95);
diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.26, 0.18, 0.14), clamp(moles * (1.0 - 0.55 * uAnimeLook), 0.0, 0.88));
// Oil Glow: warm bronzed golden-satin sun-oil tint (smooth, zero droplets!)
diffuseColor.rgb *= mix(vec3(1.0), vec3(1.10, 0.96, 0.83), uOilGlow * 0.72 * (1.0 - 0.75 * uAnimeLook));
// Wet Look: subtle cool dewy freshness + translucent drop rim & lit pinpoint sparkle
diffuseColor.rgb *= mix(vec3(1.0), vec3(0.965, 0.978, 1.005), uWetLook * 0.55);
diffuseColor.rgb *= 1.0 - 0.075 * wetRim;
diffuseColor.rgb += vec3(0.20, 0.22, 0.24) * wetGlint;
float skinOcc = 1.0;
#if defined( USE_COLOR_ALPHA ) || defined( USE_COLOR )
  // vColor.r = body AO * bikini contact shadow; vColor.g = exact pure body AO (zero bikini shadow)
  skinOcc = mix(vColor.r, vColor.g, uClearShade);
  if (uFigureType > 0.5 && uFigureType < 1.5 && uAoLift > 0.001) {
    float foldMask = smoothstep(-0.085, -0.054, vRest.y) * (1.0 - smoothstep(-0.022, 0.022, vRest.y));
    float cleaveMask = (1.0 - smoothstep(0.010, 0.052, abs(vRest.x)))
                     * smoothstep(-0.072, -0.012, vRest.y) * (1.0 - smoothstep(0.032, 0.085, vRest.y));
    float liftZone = clamp(0.38 + 0.62 * max(foldMask, cleaveMask), 0.0, 1.0);
    skinOcc = mix(skinOcc, 1.0, uAoLift * liftZone);
  }
  diffuseColor.rgb *= pow(vec3(max(skinOcc, 0.001)), vec3(0.82, 1.13, 1.25) * (1.0 - 0.88 * uAnimeLook));
#endif
float areolaMask = 0.0;
float montgomery = 0.0;
if (uFigureType > 0.5 && uFigureType < 1.5) {
  vec3 ap = vec3(abs(vRest.x), vRest.y, vRest.z) - uAreolaCenter;
  float rAp = length(ap);
  float wobble = (lattice(vRest * 78.0).r - 0.5) * 0.0030 + (lattice(vRest * 185.0).g - 0.5) * 0.0013;
  float rEff = rAp + wobble;
  areolaMask = 1.0 - smoothstep(uAreolaRadius * 0.62, uAreolaRadius * 1.18, rEff);
  float innerCore = 1.0 - smoothstep(0.002, uAreolaRadius * 0.52, rEff);
  vec3 targetAreola = mix(uAreolaColor, uNippleColor, innerCore * 0.55);
  float arVar = mix(0.91 + 0.18 * lattice(vRest * 155.0).b, 1.0, 0.90 * uAnimeLook);
  vec3 animeAreola = mix(targetAreola, targetAreola * vec3(1.10, 0.93, 0.99), uAnimeLook);
  diffuseColor.rgb = mix(diffuseColor.rgb, animeAreola * arVar, areolaMask * 0.82);
  float ringZone = smoothstep(uNippleRadius * 1.15, uNippleRadius * 1.65, rAp)
                 * (1.0 - smoothstep(uAreolaRadius * 0.68, uAreolaRadius * 0.95, rAp));
  montgomery = spots(vRest * 310.0, 0.76, 0.24) * ringZone;
  diffuseColor.rgb *= 1.0 + 0.06 * montgomery;
  if (uShowNippleAO > 0.5) {
    float baseShadow = exp(-pow((rAp - uNippleRadius * 1.08) / (uNippleRadius * 0.62), 2.0));
    float dirBias = 0.72 + 0.35 * smoothstep(0.004, -0.008, ap.y);
    diffuseColor.rgb *= 1.0 - 0.28 * baseShadow * dirBias;
  }
} else if (uFigureType < 0.5) {
  // Subtle organic skin warmth across the fuller cheeks and soft natural lower-back transition
  float cheekWarm = exp(-pow((abs(vRest.x) - 0.078) / 0.065, 2.0)) * exp(-pow((vRest.y + 0.028) / 0.068, 2.0));
  diffuseColor.rgb *= mix(vec3(1.0), vec3(1.035, 0.985, 0.97), cheekWarm * 0.65);
  float cleftMask = (1.0 - smoothstep(0.006, 0.022, abs(vRest.x)))
                  * smoothstep(-0.158, -0.128, vRest.y)
                  * (1.0 - smoothstep(-0.096, -0.072, vRest.y));
  diffuseColor.rgb = mix(diffuseColor.rgb, uIntimateColor * 0.92, cleftMask * 0.42);
}
`;

const SKIN_ROUGHNESS = `
roughnessFactor += 0.15 * (grain - 0.5) + 0.06 * (tone - 0.5);
roughnessFactor = mix(roughnessFactor, clamp(roughnessFactor + 0.06, 0.36, 0.64), areolaMask * 0.72);
// Oil Glow: smooth silky-glossy all-over satin sheen; Wet Look: damp matte base with mirror-sharp wet beads & trails!
roughnessFactor = mix(roughnessFactor, 0.16, uOilGlow * 0.92);
roughnessFactor = mix(roughnessFactor, max(0.28, roughnessFactor * 0.74), uWetLook * (1.0 - uOilGlow));
roughnessFactor = mix(roughnessFactor, 0.11, wetTrail * 0.78);
roughnessFactor = mix(roughnessFactor, 0.04, wetBead * 0.92);
if (uFigureType < 0.5) {
  float cleftMatte = smoothstep(0.06, 0.46, skinOcc);
  roughnessFactor = mix(0.95, roughnessFactor + 0.04, cleftMatte);
}
`;

const SKIN_PORES = `
vec3 poresFine = lattice(vRest * 1950.0).rgb - 0.5;
vec3 poresMid = lattice(vRest * 760.0 + 7.3).rgb - 0.5;
float poreAmt = (0.025 + 0.125 * uPoreStrength) * (1.0 - 0.96 * uAnimeLook);
normal = normalize(normal + poreAmt * (0.68 * poresFine + 0.32 * poresMid));
// Smooth pores slightly under Oil Glow; pop crisp 3D droplet lenses & drip ridges under Wet Look!
normal = bumped(normal, (montgomery * 0.00018) * (1.0 - 0.72 * uAnimeLook) + wetBead * 0.00042 + wetTrail * 0.00008, 1.0);
`;

export const SKIN_LIGHT = THREE.ShaderChunk.lights_physical_pars_fragment.replace(
  "reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );",
  `vec3 width = vec3(0.54, 0.32, 0.26);
   vec3 falloff = max(width - abs(dot(geometryNormal, directLight.direction)), 0.0);
   vec3 soft = dotNL + 0.25 * falloff * falloff / width;
   reflectedLight.directDiffuse += directLight.color * soft * BRDF_Lambert(material.diffuseColor);`);

const CLOTH_BUMP = "normal = bumped(normal, clothHeight, strength * (1.0 - 0.85 * uAnimeLook));";

export const FADE = OFF.has("fade") ? "" :
  "gl_FragColor *= 1.0 - smoothstep(0.66, 0.99, length((gl_FragCoord.xy - uFade.xy) / uFade.zw));";

const ANIME_CEL_SKIN = `
if (uAnimeLook > 0.01) {
  // Clean creamy-pastel anime skin base (preserving all 7 skin tones smoothly)
  vec3 aRaw = max(diffuseColor.rgb, vec3(0.012));
  vec3 aBase = mix(aRaw, pow(aRaw, vec3(0.84, 0.87, 0.88)) * vec3(1.04, 1.00, 0.99), 0.72);

  // Use real-time shadowed directDiffuse (zero PBR specular/oil!) so bouncing breasts cast a live moving anime cel-shadow onto the ribcage!
  float aDirLum = dot(reflectedLight.directDiffuse / aRaw, vec3(0.299, 0.587, 0.114));
  vec3 aKey = normalize(vec3(-0.44, 0.52, 0.73));
  float aNdl = dot(geometryNormal, aKey);

  // Smoothly combine real shadowed diffuse with subtle AO; avoids hard black drop-offs on stretched folds
  float aCelField = aDirLum + (skinOcc - 0.88) * 0.36;

  // Soft, luminous 2-tone Japanese anime cel skin (warm rose-peach shadow, bright matte lit skin — NO dark hole!)
  float aBandMain  = smoothstep(0.32, 0.39, aCelField);
  float aBandUnder = smoothstep(0.06, 0.18, aCelField);
  vec3 aShadUnder  = aBase * vec3(1.06, 0.77, 0.83);
  vec3 aShadMain   = aBase * vec3(1.22, 0.93, 0.96);
  vec3 aLit        = aBase * vec3(1.56, 1.48, 1.44);
  vec3 aCol        = mix(aShadUnder, aShadMain, aBandUnder);
  aCol             = mix(aCol, aLit, aBandMain);

  // Warm chest-wall bounce fill on the downward-facing underside of the breasts so bouncing upward NEVER looks like dark holes!
  float aUnderBounce = smoothstep(-0.28, -0.88, geometryNormal.y);
  aCol += aBase * vec3(0.16, 0.11, 0.13) * aUnderBounce;

  // Soft Japanese CG rose-peach blush across breast curves & cleavage
  float aBlush = exp(-pow((abs(vRest.x) - 0.076) / 0.068, 2.0)) * exp(-pow((vRest.y + 0.016) / 0.058, 2.0));
  aCol *= mix(vec3(1.0), vec3(1.045, 0.910, 0.942), aBlush * 0.42);

  // Localized, delicate matte-pastel anime highlight STRICTLY on the upper-front breast domes (never across sternum!)
  float aDomeMask = 1.0;
  if (uFigureType > 0.5 && uFigureType < 1.5) {
    float domeX = exp(-pow((abs(vRest.x) - 0.084) / 0.052, 2.0));
    float domeY = exp(-pow((vRest.y - 0.008) / 0.042, 2.0));
    aDomeMask = smoothstep(0.18, 0.62, domeX * domeY);
    float aSoftSpot = smoothstep(0.84, 0.88, aNdl) * aDomeMask * aBandMain;
    aCol = mix(aCol, aBase * vec3(1.72, 1.66, 1.63), aSoftSpot * 0.65);
  }

  // Stylized small crisp anime gloss slivers ONLY when Wetlook or Oil Glow is explicitly ON
  if (uOilGlow > 0.01 || uWetLook > 0.01) {
    vec3 aH = normalize(aKey + geometryViewDir);
    float aNdh = max(dot(geometryNormal, aH), 0.0);
    float aSliver = smoothstep(0.955, 0.972, pow(aNdh, 14.0)) * aDomeMask * (0.36 * uOilGlow + 0.22 * uWetLook);
    aCol += vec3(1.0, 0.97, 0.99) * aSliver;
  }

  // Clean, hole-free 2D anime ink contour:
  // 1. NEVER flood downward-facing breast undersides (geometryNormal.y < -0.32) with dark ink when bouncing!
  // 2. Keep thin pen line strictly on outer breast side silhouettes & a delicate cleavage center accent.
  float aNdv = clamp(dot(geometryNormal, geometryViewDir), 0.0, 1.0);
  float aFw = clamp(fwidth(aNdv), 0.006, 0.028);
  float aSilRaw = smoothstep(0.055, 0.055 + aFw * 1.4, aNdv);
  float aNoUnderFlood = smoothstep(-0.34, -0.06, geometryNormal.y);
  float aSilMask = mix(1.0, aSilRaw, aNoUnderFlood);
  if (uFigureType > 0.5 && uFigureType < 1.5) {
    float aBreastZone = smoothstep(-0.105, -0.062, vRest.y) * (1.0 - smoothstep(0.048, 0.092, vRest.y));
    aSilMask = mix(1.0, aSilMask, aBreastZone);
  }

  // Delicate thin anime cleavage line (calibrated to real body mesh AO range 0.69..0.95)
  float aCleaveInk = 1.0;
  if (uFigureType > 0.5 && uFigureType < 1.5) {
    float cMid = 1.0 - smoothstep(0.0018, 0.0055, abs(vRest.x));
    float cVert = smoothstep(-0.062, -0.032, vRest.y) * (1.0 - smoothstep(0.002, 0.032, vRest.y));
    float cDepth = 1.0 - smoothstep(0.84, 0.96, skinOcc);
    aCleaveInk = 1.0 - cMid * cVert * cDepth * 0.42;
  }
  float aInkMask = min(aSilMask, aCleaveInk);

  // Soft warm rose-terracotta anime pen line (refined, never harsh black gashes)
  vec3 aInkCol = aBase * vec3(0.52, 0.25, 0.30);
  aCol = mix(aInkCol, aCol, aInkMask);

  float aGray = dot(aCol, vec3(0.299, 0.587, 0.114));
  aCol = mix(vec3(aGray), aCol, 1.07);
  outgoingLight = mix(outgoingLight, aCol, uAnimeLook);
}
`;

const ANIME_CEL_CLOTH = `
if (uAnimeLook > 0.01) {
  vec3 aBase = max(diffuseColor.rgb, vec3(0.010));
  vec3 aKey = normalize(vec3(-0.44, 0.52, 0.73));
  float aNdl = dot(geometryNormal, aKey);

  // Clean 2-tone anime cloth cel shading (vibrant flat lit tone + crisp cool-lavender shadow)
  float aBand1 = smoothstep(0.18, 0.23, aNdl);
  vec3 aShad = aBase * vec3(0.72, 0.69, 0.88);
  vec3 aMid  = aBase * vec3(1.48, 1.46, 1.48);
  vec3 aCol  = mix(aShad, aMid, aBand1);

  // Crisp narrow anime shine slash ONLY on glossy finishes (latex/satin/glitter when fabricShine > 0.55)
  if (uFabricShine > 0.55) {
    vec3 aH = normalize(aKey + geometryViewDir);
    float aNdh = max(dot(geometryNormal, aH), 0.0);
    float aShine = smoothstep(0.92, 0.945, pow(aNdh, 11.0)) * (uFabricShine - 0.55) * 0.95;
    aCol += vec3(1.0, 0.98, 1.0) * aShine;
  }

  // Razor-thin 2D anime ink contour on outer garment edges & exact cut borders (X-Tape, Pasties, Bikini)
  // Gate grazing silhouette off downward-facing underside straps so they stay crisp too
  float aNdv = clamp(dot(geometryNormal, geometryViewDir), 0.0, 1.0);
  float aFw = clamp(fwidth(aNdv), 0.006, 0.028);
  float aSilInk = mix(1.0, smoothstep(0.055, 0.055 + aFw * 1.4, aNdv), smoothstep(-0.35, -0.05, geometryNormal.y));
  float aBorderInk = 1.0 - animeEdgeInk * 0.82;
  float aInk = mix(1.0, min(aSilInk, aBorderInk), smoothstep(0.45, 0.85, diffuseColor.a));
  vec3 aInkCol = max(aBase * vec3(0.22, 0.14, 0.28), vec3(0.045, 0.025, 0.055));
  aCol = mix(aInkCol, aCol, aInk);

  float aGray = dot(aCol, vec3(0.299, 0.587, 0.114));
  aCol = mix(vec3(aGray), aCol, 1.10);
  outgoingLight = mix(outgoingLight, aCol, uAnimeLook);
}
`;

function finished(material, detail, extraUniforms = {}) {
  const {
    color = "",
    roughness = "",
    normal = "",
    trim = false,
    chart = false,
    lift = 0,
    nippleCloth = [0, 1],
    cacheTag = "",
  } = detail ?? {};

  const uNippleCloth = { value: new THREE.Vector2(nippleCloth[0] || 0, nippleCloth[1] || 1) };

  material.customProgramCacheKey = () =>
    detail ? [color, roughness, normal, trim, chart, lift, cacheTag].join("|") : "plain";

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uFade = fade;
    shader.uniforms.uFadeSoft = fadeStrength;
    shader.uniforms.uAreolaCenter = morphUniforms.uAreolaCenter;
    shader.uniforms.uNippleCloth = uNippleCloth;
    for (const [dk, du] of Object.entries(detailUniforms)) {
      shader.uniforms[dk] = du;
    }
    for (const [k, u] of Object.entries(extraUniforms)) {
      shader.uniforms[k] = u;
    }

    const uniformDecls = Object.keys(extraUniforms).map((k) => {
      const val = extraUniforms[k].value;
      const glType = val instanceof THREE.Color || val instanceof THREE.Vector3 ? "vec3"
        : val instanceof THREE.Vector2 ? "vec2" : "float";
      return `uniform ${glType} ${k};`;
    }).join("\n");

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform vec4 uFade;\nuniform float uFadeSoft;\nuniform float uTime, uPoreStrength, uFreckleStrength, uMoleStrength, uWetLook, uOilGlow, uAnimeLook, uFabricShine, uUseTrim, uNippleCutGain;\nuniform vec3 uTrimColor, uNippleShape, uAreolaCenter;\nuniform vec2 uNippleCloth;\n" + uniformDecls + (detail ? "\n" + DETAIL : "")
      )
      .replace("#include <dithering_fragment>", "#include <dithering_fragment>\n" + FADE);

    if (!detail) return;
    if (color === SKIN_COLOR) {
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <lights_physical_pars_fragment>", SKIN_LIGHT)
        .replace(
          "#include <lights_fragment_end>",
          `#include <lights_fragment_end>
           if (uFigureType < 0.5) {
             float cleftSpec = smoothstep(0.08, 0.44, skinOcc);
             reflectedLight.directSpecular *= cleftSpec;
             reflectedLight.indirectSpecular *= cleftSpec;
             #ifdef USE_SHEEN
               sheenSpecularDirect *= cleftSpec;
               sheenSpecularIndirect *= cleftSpec;
             #endif
           }`
        );
    }
    shader.uniforms.uNoise = { value: noiseMap() };
    for (const [pk, pu] of Object.entries(pokeUniforms)) {
      shader.uniforms[pk] = pu;
    }
    const pokeVertPars = `
uniform vec3 uPokePos0, uPokeNorm0, uPokeParams0;
uniform vec3 uPokePos1, uPokeNorm1, uPokeParams1;
void applySoftPoke(inout vec3 pos, inout vec3 nrm, vec3 pPos, vec3 pNorm, vec3 pPar) {
  float D = pPar.x;
  if (abs(D) < 0.00004) return;
  float R = max(pPar.y, 0.012);
  float B = pPar.z;
  vec3 dVec = pos - pPos;
  float projN = dot(dVec, pNorm);
  float frontMask = smoothstep(-0.065, -0.004, projN);
  if (frontMask <= 0.0001) return;
  vec3 tVec = dVec - projN * pNorm;
  float invR2 = 1.0 / (R * R);
  float u = dot(tVec, tVec) * invR2;
  if (u > 11.0) return;
  float g1 = exp(-u);
  float g2 = exp(-u * 0.34);
  float disp = clamp((-D * g1 + B * (g2 - g1)) * frontMask, -0.022, 0.010);
  pos += pNorm * disp;
  vec3 grad = ((2.0 * (D + B) * g1 - 0.68 * B * g2) * invR2 * frontMask) * tVec;
  nrm = normalize(nrm - grad * 0.82);
}`;
    const pokeVertApply = `#include <skinning_vertex>
if (abs(uPokeParams0.x) > 0.00004 || abs(uPokeParams1.x) > 0.00004) {
  vec3 pokeNrm = objectNormal;
  applySoftPoke(transformed, pokeNrm, uPokePos0, uPokeNorm0, uPokeParams0);
  applySoftPoke(transformed, pokeNrm, uPokePos1, uPokeNorm1, uPokeParams1);
  #ifndef FLAT_SHADED
    vec3 pokeTransNrm = normalMatrix * pokeNrm;
    #ifdef FLIP_SIDED
      pokeTransNrm = -pokeTransNrm;
    #endif
    vNormal = normalize(pokeTransNrm);
  #endif
}`;
    const nippleVertPars = `
uniform vec3 uAreolaCenter, uNippleShape;
uniform vec2 uNippleCloth;
uniform float uNippleCutGain;
void evalNippleTent(vec3 pRest, vec3 nRest, float edgeMask, out float outH, out vec3 outGrad) {
  outH = 0.0;
  outGrad = vec3(0.0);
  if (uNippleCloth.x <= 0.0001 || uNippleShape.x <= 0.00005 || uNippleCutGain <= 0.001 || edgeMask <= 0.001) return;
  float frontM = smoothstep(0.055, 0.105, pRest.z);
  if (frontM <= 0.001) return;
  float H = uNippleShape.x * uNippleCloth.x * uNippleCutGain;
  float Rc = max(0.0035, uNippleShape.y * uNippleCloth.y);
  float Rs = max(0.0080, uNippleShape.z * uNippleCloth.y);
  vec3 apex = vec3(pRest.x < 0.0 ? -uAreolaCenter.x : uAreolaCenter.x, uAreolaCenter.y, uAreolaCenter.z);
  vec3 dVec = pRest - apex;
  vec3 tVec = dVec - dot(dVec, nRest) * nRest;
  float r2 = dot(tVec, tVec);
  if (r2 > Rs * Rs * 9.5) return;
  float invC2 = 1.0 / (Rc * Rc);
  float invS2 = 1.0 / (Rs * Rs);
  float u1 = r2 * invC2;
  float u2 = r2 * invS2;
  float g1 = exp(-pow(u1 + 0.0001, 1.42));
  float g2 = exp(-u2);
  float m = edgeMask * frontM;
  outH = H * (0.62 * g1 + 0.38 * g2) * m;
  float dhdr2 = -H * (0.62 * 1.42 * pow(u1 + 0.0001, 0.42) * g1 * invC2 + 0.38 * g2 * invS2) * m;
  outGrad = (2.0 * dhdr2) * tVec;
}`;
    const nipEdgeExpr = trim ? "smoothstep(0.08, 0.34, color.r)" : "0.0";

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vRest;\nvarying vec2 vCloth;\nvarying vec3 vTrim;\nvarying vec2 vChart;"
          + pokeVertPars
          + nippleVertPars
          + (trim ? "\nattribute vec4 color;" : "")
          + (chart ? "\n#ifndef USE_UV1\nattribute vec2 uv1;\n#endif" : "")
      )
      .replace(
        "#include <beginnormal_vertex>",
        `#include <beginnormal_vertex>
if (uNippleCloth.x > 0.0001 && uNippleShape.x > 0.00005 && uNippleCutGain > 0.001) {
  float _nH0; vec3 _nG0;
  evalNippleTent(position, objectNormal, ${nipEdgeExpr}, _nH0, _nG0);
  if (_nH0 > 0.000005) objectNormal = normalize(objectNormal - _nG0 * 0.72);
}`
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
vRest = position;
vCloth = uv;
vTrim = ${trim ? "color.rgb;" : "vec3(0.0);"}
vChart = ${chart ? "uv1;" : "vec2(0.0);"}
if (uNippleCloth.x > 0.0001 && uNippleShape.x > 0.00005 && uNippleCutGain > 0.001) {
  float _nH1; vec3 _nG1;
  evalNippleTent(position, normal, ${nipEdgeExpr}, _nH1, _nG1);
  if (_nH1 > 0.000005) transformed += normal * (_nH1 * 0.80);
}`
      )
      .replace("#include <skinning_vertex>", pokeVertApply)
      .replace("#include <project_vertex>", "#include <project_vertex>\n" + nearer("mvPosition", lift.toFixed(4)));

    const colorTarget = color === SKIN_COLOR ? color : ("#include <color_fragment>\n" + color);
    const animePass = color === SKIN_COLOR ? ANIME_CEL_SKIN : ANIME_CEL_CLOTH;
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <color_fragment>", colorTarget)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n" + roughness)
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n" + normal)
      .replace("#include <opaque_fragment>", animePass + "\n#include <opaque_fragment>");
  };
  return material;
}

function base(look, more) {
  if (!OFF.has("sheen")) return new THREE.MeshPhysicalMaterial({ ...look, ...more });
  const { sheen, sheenColor, sheenRoughness, clearcoat, clearcoatRoughness, ...rest } = look;
  return new THREE.MeshStandardMaterial({ ...rest, ...more });
}

export function surface(mesh) {
  if (mesh.userData?.booboinkSurface) return mesh.userData.booboinkSurface;
  const info = mesh.material?.name !== "fabric"
    ? { fabric: false, cup: false, lift: 0 }
    : (() => {
        const cup = Boolean(mesh.geometry.attributes.color);
        return { fabric: true, cup, lift: cup ? CUP_LIFT : mesh.name === BANDS ? BAND_LIFT : CORD_LIFT };
      })();
  mesh.userData.booboinkSurface = info;
  return info;
}

export function materialFor(mesh, opts = {}) {
  const {
    skinTone = "medium",
    theme = "christmas",
    color = "red",
    pattern = "solid",
    finish = "auto",
    boobsCut = "bikini",
    bootyCut = "bikini",
    areolaSize = "medium",
    nippleSize = "medium",
    figureKey = "front",
  } = opts;

  const { fabric, cup, lift } = surface(mesh);
  const attributes = mesh.geometry.attributes;
  const plain = OFF.has("shader");
  const toneCfg = SKIN_TONES[skinTone] ?? SKIN_TONES.medium;
  const themeCfg = THEMES[theme] ?? THEMES.christmas;
  const effFinish = finish === "auto" ? (themeCfg.cloth ?? "fabric") : finish;
  const sheer = effFinish === "lace" || effFinish === "fishnet";

  if (!fabric) {
    const clearShade = sheer
      || (figureKey === "front" && boobsCut !== "bikini")
      || (figureKey === "rear" && bootyCut !== "bikini");
    // Natural sun-kissed satin glow for Summer instead of overly glossy plastic hotspots!
    const glossyWet = Boolean(opts.wetLook || themeCfg.wetSkin);
    const glossyOil = Boolean(opts.oilGlow);
    const skinMatCfg = {
      color: toneCfg.color,
      roughness: glossyOil ? Math.max(0.20, toneCfg.roughness - 0.26) : glossyWet ? Math.max(0.32, toneCfg.roughness - 0.12) : toneCfg.roughness,
      sheen: glossyOil ? 0.52 : glossyWet ? Math.min(0.34, toneCfg.sheen + 0.10) : toneCfg.sheen,
      sheenColor: glossyOil ? 0xffd59e : glossyWet ? 0xe6f4ff : toneCfg.sheenColor,
      sheenRoughness: glossyOil ? 0.26 : glossyWet ? 0.42 : 0.62,
      clearcoat: glossyOil ? 0.90 : glossyWet ? 0.34 : 0.0,
      clearcoatRoughness: glossyOil ? 0.09 : 0.18,
      vertexColors: Boolean(attributes.color) && !plain,
    };
    const showNippleAO = figureKey === "front"
      && (boobsCut === "none" || boobsCut === "cutout" || sheer);
    const extraUniforms = {
      uFigureType: { value: figureKey === "front" ? 1.0 : figureKey === "male" ? 2.0 : 0.0 },
      uClearShade: { value: clearShade ? 1.0 : 0.0 },
      uFreckleGain: { value: toneCfg.freckles },
      uAreolaRadius: { value: AREOLA_RADII[areolaSize] ?? AREOLA_RADII.medium },
      uNippleRadius: { value: ({ small: 0.0042, medium: 0.0056, large: 0.0072 }[nippleSize] ?? 0.0056) },
      uShowNippleAO: { value: showNippleAO ? 1.0 : 0.0 },
      uAreolaColor: { value: new THREE.Color(toneCfg.areola) },
      uNippleColor: { value: new THREE.Color(toneCfg.nipple) },
      uIntimateColor: { value: new THREE.Color(toneCfg.intimate) },
      uAoLift: morphUniforms.uAoLift,
    };
    return finished(
      base(skinMatCfg, {}),
      plain ? null : {
        color: SKIN_COLOR,
        roughness: SKIN_ROUGHNESS,
        normal: SKIN_PORES,
        cacheTag: `skin_v23_${figureKey}`,
      },
      extraUniforms
    );
  }

  const palette = COLORS[color] ?? COLORS.red;
  const profile = CLOTH_PROFILES[effFinish] ?? CLOTH_PROFILES.fabric;
  const velvet = effFinish === "velvet";

  let clothCode = cup ? CUP_COLOR : CORD_COLOR;
  if (cup && velvet) {
    clothCode += VELVET + (mesh.name === FLAT_PANEL ? "" : CUP_RISE);
  }

  // Apply front/rear cut masks
  let needsChart = false;
  if (cup && figureKey === "front") {
    if (boobsCut === "micro") clothCode += CUT_FRONT_MICRO;
    else if (boobsCut === "bandeau") clothCode += CUT_FRONT_BANDEAU;
    else if (boobsCut === "underboob") clothCode += CUT_FRONT_UNDERBOOB;
    else if (boobsCut === "cutout") clothCode += CUT_FRONT_CUTOUT;
    else if (boobsCut === "sidecut") clothCode += CUT_FRONT_SIDECUT;
    else if (boobsCut === "sling") clothCode += CUT_FRONT_SLING;
    else if (boobsCut === "xtape") clothCode += CUT_FRONT_XTAPE;
    else if (boobsCut === "pasties") {
      const sh = themeCfg.pastieShape ?? "round";
      if (sh === "heart") clothCode += CUT_FRONT_PASTIES_HEART;
      else if (sh === "star") clothCode += CUT_FRONT_PASTIES_STAR;
      else if (sh === "clover") clothCode += CUT_FRONT_PASTIES_CLOVER;
      else clothCode += CUT_FRONT_PASTIES_ROUND;
    }
  } else if (cup && figureKey === "rear" && mesh.name === FLAT_PANEL) {
    if (bootyCut === "cheeky") { clothCode += CUT_REAR_CHEEKY; needsChart = true; }
    else if (bootyCut === "brazilian") { clothCode += CUT_REAR_BRAZILIAN; needsChart = true; }
    else if (bootyCut === "tanga") { clothCode += CUT_REAR_TANGA; needsChart = true; }
    else if (bootyCut === "string") { clothCode += CUT_REAR_STRING; needsChart = true; }
    else if (bootyCut === "gstring") { clothCode += CUT_REAR_GSTRING; needsChart = true; }
    else if (bootyCut === "strappy") { clothCode += CUT_REAR_STRAPPY; needsChart = true; }
    else if (bootyCut === "heartcut") { clothCode += CUT_REAR_HEARTCUT; needsChart = true; }
    else if (bootyCut === "keyhole") { clothCode += CUT_REAR_KEYHOLE; needsChart = true; }
  }
  if (clothCode.includes("cutDist")) {
    clothCode += "\nanimeEdgeInk = max(animeEdgeInk, 1.0 - smoothstep(0.0, max(0.0016, fwidth(cutDist) * 1.45), cutDist));\n";
  }

  // Apply procedural pattern (on cloth panels & cups)
  const patCode = PATTERN_GLSL[pattern] ?? "";
  if (patCode && cup) clothCode += patCode;

  // Apply realistic clothed nipple contour on front breast cups (scaled by material & cut)
  let nippleCloth = [0, 1];
  if (cup && figureKey === "front" && boobsCut !== "cutout" && boobsCut !== "none") {
    const matProfile = {
      latex:   [1.15, 0.94],
      satin:   [1.08, 0.98],
      holo:    [1.08, 0.98],
      fabric:  [1.00, 1.00],
      glitter: [0.95, 1.02],
      lace:    [0.92, 1.06],
      fishnet: [0.92, 1.06],
      velvet:  [0.78, 1.16],
    }[effFinish] ?? [1.00, 1.00];
    nippleCloth = matProfile;
    clothCode += CLOTH_NIPPLE_FX;
  }

  // Apply finish FX & optional contrast trim color
  if (effFinish === "holo") clothCode += FX_HOLO;
  if (effFinish === "glitter") clothCode += FX_GLITTER;
  if (cup) clothCode += FX_TRIM_CUP;
  else clothCode += FX_TRIM_CORD;
  if (themeCfg.neonRim && cup) clothCode += FX_NEON_RIM;
  if (effFinish === "lace" && cup) clothCode += FX_SHEER_LACE;
  if (effFinish === "fishnet" && cup) clothCode += FX_SHEER_FISHNET;

  const lookDef = {
    ...profile,
    color: velvet ? palette.velvet : palette.fabric,
    sheenColor: palette.sheen,
  };
  const extraProps = {
    ...(cup ? { shadowSide: THREE.DoubleSide } : {}),
    ...(sheer && cup ? { transparent: true, depthWrite: false, side: THREE.DoubleSide } : {}),
  };

  return finished(
    base(lookDef, extraProps),
    plain ? null : {
      color: clothCode,
      roughness: CLOTH_ROUGHNESS,
      normal: CLOTH_BUMP,
      trim: cup,
      chart: needsChart && Boolean(attributes.uv1),
      lift,
      nippleCloth,
      cacheTag: `v22_${theme}_${effFinish}_${pattern}_${figureKey}_${boobsCut}_${bootyCut}`,
    }
  );
}
