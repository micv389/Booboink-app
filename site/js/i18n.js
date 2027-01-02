// Booboink Universal Edition · micv389 · v2.8.7 — Fork von SlimeCodex/Booboink (MIT)
// Complete German & English localization with live switching and zero mixed strings.
import { settings } from "./settings.js";

const listeners = new Set();

export function getLang() {
  return settings.lang === "en" ? "en" : "de";
}

export function getLocale() {
  return getLang() === "en" ? "en-US" : "de-DE";
}

export function onLangChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function notifyLangChange() {
  const lang = getLang();
  document.documentElement.lang = lang;
  applyDomI18n();
  for (const fn of listeners) {
    try { fn(lang); } catch {}
  }
}

export const STRINGS = {
  de: {
    // Main HUD
    boinks: "Boinks",
    jiggles: "Wackler",
    online: "Online",
    offline: "Offline",
    offlineErr: "Offline!",
    onlineGlobal: "ONLINE · GLOBAL",
    connecting: "VERBINDE…",
    hint: "Schüttle das Handy oder zieh daran",
    hintTablet: "Kippe das Gerät oder zieh daran",
    hintDesktop: "Mit der Maus ziehen, halten oder anklicken",
    socialXTitle: "Auf X folgen (@micv389)",
    socialGhTitle: "GitHub-Profil (micv389)",
    raceResetTooltip: (tStr) => `24h-Rennen · Reset in ${tStr}`,
    raceAheadTooltip: (gap) => `+${gap} bis zum nächsten Platz`,
    racePointsLabel: "Punkte heute",
    forkOf: "Fork von SlimeCodex/Booboink (MIT)",
    settings: "Einstellungen",
    close: "Schließen",
    language: "Sprache",
    switchLangTitle: "Sprache wechseln (Deutsch / Englisch)",
    onlineToggleTitle: "Online / Offline umschalten",
    soundOnTitle: "Ton ausschalten",
    soundOffTitle: "Ton einschalten",
    zoomOutTitle: "Herauszoomen",
    zoomInTitle: "Hineinzoomen",
    zoomResetTitle: "Zurücksetzen",
    sizeDefaultTitle: "Standard (100%)",
    smaller: "Kleiner",
    bigger: "Größer",

    // v2.8.0 UI Tabs, Screenshot, BuyMeACoffee, Backgrounds, Skin Details, Motion & Quality
    socialBmcTitle: "Buy Me a Coffee (micv389)",
    tabOutfit: "Outfit",
    tabBody: "Körper",
    tabScene: "Szene",
    tabSystem: "System",
    btnScreenshotTitle: "Screenshot speichern (PNG)",
    btnFullscreenTitle: "Vollbild ein-/ausschalten",
    snapSaved: (f) => `Gespeichert: ${f}`,
    snapError: "Screenshot fehlgeschlagen",
    lblStylePresets: "Schnell-Looks",
    lblTrimColor: "Kontrast-Saum & Bänder",
    trimAuto: "Passend",
    lblFabricShine: "Stoff-Glanz",
    lblSkinDetails: "Haut-Details",
    lblPores: "Poren-Detail",
    lblFreckles: "Sommersprossen",
    lblMoles: "Leberflecke",
    optWetLook: "Wet Look (Wassertropfen)",
    optOilGlow: "Oil Glow (Sonnenöl-Glanz)",
    optBreathing: "Atmung (Sanfte Brustbewegung)",
    optDanceMode: "Tanz-Modus (120 BPM)",
    btnHop: "Hüpfen",
    btnShake: "Schütteln",
    btnDanceTitle: "Tanz-Modus (120 BPM)",
    seasonPillAuto: (lbl) => `Auto · ${lbl}`,
    seasonPillOff: "Saison-Auto",
    seasonPillTitle: "Kalender-Automatik ein-/ausschalten",
    lblBackground: "Hintergrund-Szene",
    lblQuality: "Grafik & Leistung",
    qual_auto: "Auto",
    qual_low: "Niedrig",
    qual_medium: "Mittel",
    qual_high: "Hoch",
    qual_ultra: "Ultra",
    qualDesc_auto: (tier) => `Automatisch (aktiv: ${tier}) · Passt sich dem Gerät an`,
    qualDesc_low: "Energiesparmodus · 0,75× Auflösung, ohne Schatten, 120 Hz Physik (volle Farbtreue)",
    lblSeasonFx: "Saison-Effekt (3D-Partikel)",
    optBgAnim: "Animierte Hintergründe",
    optDevilTail: "Teufelsschwanz (3D-Halloween)",
    qualDesc_medium: "Ausgewogen · 1,0× Auflösung, ohne Schatten, volle Haut- & Stoff-Shader",
    qualDesc_high: "Hoch (Standard) · 1,5× Auflösung, 1024px Schatten, volle PBR-Spiegelung",
    qualDesc_ultra: "Maximal · 2,0× HiDPI, 2048px Schatten, maximale Details",

    // Figures
    fig_front: "Brüste",
    fig_rear: "Po",
    fig_male: "Mann",

    // Window Opacity
    winOpacity: "Fenster-Transparenz",
    opTransparent: "Transparent",
    opMedium: "Mittel",
    opSolid: "Deckend",

    // Groups
    grpAppearance: "Aussehen & Kleidung",
    grpPhysics: "Physik & Größen",
    grpDetails: "Brust-Details",
    grpView: "Ansicht, Zoom & Sensor",
    grpOptions: "Optionen",
    grpOnline: "Online & 24h-Länder-Rennen",
    grpSystem: "System & GitHub-Updates",
    grpCounts: "Gespeicherter Zählerstand",
    grpInfo: "Info & Lizenz",

    // Appearance controls
    autoSeason: "Kalender-Automatik (Saison & Feiertage)",
    seasonActive: (label, range) => `Aktiv: ${label} (${range})`,
    seasonManual: (label) => `Manuell · Heute wäre: ${label}`,
    lblTheme: "Saison / Kostüm",
    lblBoobsCut: "Brüste-Kleidung",
    lblBootyCut: "Po-Kleidung",
    lblMaleCut: "Mann-Hose (Gag)",
    lblPattern: "Stoff-Muster",
    lblFinish: "Stoff-Finish",
    lblSkin: "Hautfarbe",
    lblColor: "Stoff-Farbe",

    // Physics & Sizes
    lblPhysStyle: "Physik-Stil",
    phys_firm: "Straff",
    phys_natural: "Natürlich",
    phys_soft: "Weich",
    phys_bouncy: "Bounce",
    lblBreastSize: "Brustgröße",
    lblBootySize: "Po-Größe",
    lblBulgeSize: "Beulen-Größe (Mann-Modus)",

    // Chest details
    lblAreola: "Vorhof-Größe",
    lblNipSize: "Nippel-Größe",
    lblNipLen: "Nippel-Länge",
    optNipplePrint: "Nippel durch Kleidung",
    sz_small: "Klein",
    sz_medium: "Mittel",
    sz_large: "Groß",
    sz_flat: "Flach",
    sz_short: "Kurz",
    sz_long: "Lang",

    // View, Zoom, Sensor
    lblLook: "Ansicht / Effekt-Filter",
    lblZoom: "Zoom",
    lblSensor: "Bewegungssensor",
    sens_gentle: "Sanft",
    sens_normal: "Normal",
    sens_strong: "Stark",

    // Options
    optBunnyTail: "Hasenschwanz (3D-Ostern)",
    optSnow: "Schnee",
    optSound: "Ton (Boink & Glöckchen)",
    optVibrate: "Vibration",
    optShimmy: "Eigenbewegung",
    optCounters: "Zähler anzeigen",
    optFps: "FPS anzeigen",
    optWatermark: "Screenshot-Wasserzeichen",
    grpDownloads: "App & Desktop-Software",
    webDlTopBtn: "Apps",
    webDlTopTitle: "Apps & PC-Software direkt herunterladen",
    webDlBannerTitle: "Apps für Mobil & PC verfügbar",
    webDlBannerSub: "Android (APK), Windows, macOS, Linux & Docker · 100 % offline",
    webDlBannerBtn: "Downloads",
    dlModalTitle: "Apps & PC",
    dlModalDesc: "Offline & eigenständig — verfügbare Dateien im aktuellen Release:",
    dlRecommended: "Dein Gerät",
    dlChecking: "Prüfe…",
    dlCheckingHint: "Prüfe verfügbare Dateien im aktuellen GitHub-Release…",
    dlNotInRelease: "Nicht im Release",
    dlCheckFailed: "Release-Liste gerade nicht abrufbar — bitte direkt über GitHub öffnen.",
    dlPlat_android: "Android",
    dlSub_android: "APK · Vollbild & Sensor",
    dlPlat_windows: "Windows",
    dlSub_windows: "64-Bit .exe",
    dlPlat_macos: "macOS",
    dlSub_macos: "Apple Silicon .zip",
    dlPlat_linux: "Linux",
    dlSub_linux: "64-Bit .tar.gz",
    dlPlat_hybrid: "Hybrid PC",
    dlSub_hybrid: "Win / Mac / Linux",
    dlPlat_docker: "Docker",
    dlSub_docker: "ZimaOS / Compose",
    dlIosTip: "<strong>iOS:</strong> Safari → <strong>Teilen → Zum Home-Bildschirm</strong>",
    dlWebserverZip: "Webserver (.zip)",
    webDlCardDesc: "Auch als eigenständige Offline-App für Android (APK mit Bewegungssensor) sowie als Standalone-Software für Windows (.exe), macOS, Linux & Docker verfügbar.",
    webDlAllBtn: "Alle Downloads (GitHub)",
    webDlTitle_android: "Android-App verfügbar (APK)",
    webDlSub_android: "Vollbild, Bewegungssensor & 100 % offline nutzbar",
    webDlBtn_android: "APK laden",
    webDlTitle_ios: "Booboink als App nutzen",
    webDlSub_ios: "Teilen → Zum Home-Bildschirm · oder PC/Android-Downloads",
    webDlBtn_ios: "Downloads",
    webDlTitle_windows: "Windows-Software verfügbar",
    webDlSub_windows: "Eigenständige .exe · 100 % offline & Auto-Updates",
    webDlBtn_windows: "Windows .exe",
    webDlTitle_macos: "macOS-Software verfügbar",
    webDlSub_macos: "Eigenständige Desktop-App · 100 % offline",
    webDlBtn_macos: "macOS laden",
    webDlTitle_linux: "Linux-Software & Docker",
    webDlSub_linux: "Eigenständige Binary & Docker-Image · 100 % offline",
    webDlBtn_linux: "Downloads",
    optMaleMode: "Mann-Modus (Gag-Button)",

    // Online & Race
    optOnline: "Online-Modus (Globale Zahlen & 24h-Rennen)",
    onlineOffMsg: "Offline · Lokale Zähler aktiv",
    onlineConnMsg: "Verbinde mit Server…",
    onlineConnected: (country) => `Verbunden (${country})`,
    onlineErrMsg: (err) => `Server nicht erreichbar (${err || "Offline"})`,
    onlineServerSummary: "Online-Server URL (Standard: booboink.micv389.de)",
    onlineServerResetTitle: "Standard-Server",
    raceRank1: "Platz 1 heute!",
    raceActive: "24h-Rennen aktiv",
    raceUnknown: "Unbekannt",

    // Updater
    updAvailable: "Update verfügbar",
    updDownload: "Laden",
    updInstalledVer: "Installierte Version",
    updChecking: "Prüfe GitHub-Releases…",
    updSearching: "Suche nach Updates…",
    updDirectBtn: "Jetzt direkt updaten",
    updCheckBtn: "Jetzt nach Updates suchen",
    updReleasesBtn: "GitHub Releases",
    updTokenSummary: "Privat-Repo Token (optional)",
    updTokenPlaceholder: "ghp_... (optional)",
    updTokenSaved: "Token gespeichert",
    updTokenSavedChange: "Token gespeichert (neu eingeben zum Ändern)",
    updSave: "Speichern",
    updClearTokenTitle: "Token löschen",
    updRunning: "Update läuft…",
    updLoading: "Lädt…",
    updUpdateShort: "Updaten",
    updAndroidBtn: "Android-App direkt updaten",
    updNewAvail: (v, pub) => `Neu verfügbar: v${v}${pub}`,
    updUpToDate: (cur, when) => `Aktuell (v${cur}) · Geprüft: ${when || "gerade eben"}`,
    updToastTitle: (v) => `Update v${v} verfügbar`,
    updToastSub: (cur, v) => `Installiert: v${cur} → v${v}`,
    updErrorPrefix: "Fehler",
    updFailed: "Update fehlgeschlagen",
    updConnErr: "Verbindungsfehler beim Starten des Updates",
    updRestarting: "Server startet mit neuer Version neu…",
    updStartAuto: (v) => `Starte automatisches Update auf v${v}…`,
    updDlVer: (v) => `Lade Booboink v${v} herunter…`,
    updNoRelease404: "Kein öffentliches Release gefunden (bei privatem Repo Token hinterlegen)",
    updErrGeneric: (e) => `Update-Prüfung: ${e}`,

    // Saved counts & reset confirm
    countsLocalSummary: (b, j) => `Lokal gespeichert: ${b} Boinks · ${j} Wackler`,
    btnResetCounts: "Zähler auf 0 zurücksetzen",
    resetConfirmTxt: "Wirklich alle lokalen Zähler auf 0 setzen?",
    btnCancel: "Abbrechen",
    btnResetConfirm: "Ja, auf 0 setzen",

    // Info & Secret
    infoSummary: "Lizenz, Herkunft & Komponenten",
    infoP1: "<strong>Universal Edition (Webserver, Docker, PC &amp; Android):</strong> Entwickelt von <strong>micv389</strong> unter der <strong>MIT-Lizenz</strong>.",
    infoP2: "<strong>Original-Projekt:</strong> Basiert auf den 3D-Basismodellen (<code>booboink.glb</code>, <code>booty.glb</code>) und der Feder-Physik von <strong>SlimeCodex/Booboink</strong> (MIT-Lizenz).",
    infoInspiration: "<strong>Inspiration:</strong> Ausgewählte UI- und Feature-Ideen (Hintergründe, Screenshot-Export, Schnell-Looks, Haut-Details &amp; Aktions-Buttons) sind inspiriert von <strong>0xMiraqle/MIRAVA</strong> (MIT-Lizenz).",
    infoPrivacy: "<strong>Datenschutz:</strong> Im Offline-Modus 100 % lokal; im Online-Modus werden nur anonyme Zähler und der Ländercode an den konfigurierten Server übertragen.",
    btnFork: "Fork (micv389)",
    btnUpstream: "Original (MIT)",
    btnMirava: "MIRAVA",
    secretAlready: "Geheimer Modus ist unter „Optionen“ freigeschaltet.",
    secretCountdown: (rem) => `Noch ${rem}× tippen…`,
    secretUnlockedMsg: "Geheimer Schalter „Mann-Modus (Gag)“ unter „Optionen“ freigeschaltet!",
  },

  en: {
    // Main HUD
    boinks: "Boinks",
    jiggles: "Jiggles",
    online: "Online",
    offline: "Offline",
    offlineErr: "Offline!",
    onlineGlobal: "ONLINE · GLOBAL",
    connecting: "CONNECTING…",
    hint: "Shake the phone, or drag",
    hintTablet: "Tilt the device, or drag",
    hintDesktop: "Drag, hold, or click with the mouse",
    socialXTitle: "Follow on X (@micv389)",
    socialGhTitle: "GitHub profile (micv389)",
    raceResetTooltip: (tStr) => `24h Race · Resets in ${tStr}`,
    raceAheadTooltip: (gap) => `+${gap} to overtake`,
    racePointsLabel: "points today",
    forkOf: "Fork of SlimeCodex/Booboink (MIT)",
    settings: "Settings",
    close: "Close",
    language: "Language",
    switchLangTitle: "Switch language (German / English)",
    onlineToggleTitle: "Toggle Online / Offline",
    soundOnTitle: "Mute sound",
    soundOffTitle: "Enable sound",
    zoomOutTitle: "Zoom out",
    zoomInTitle: "Zoom in",
    zoomResetTitle: "Reset",
    sizeDefaultTitle: "Default (100%)",
    smaller: "Smaller",
    bigger: "Larger",

    // v2.8.0 UI Tabs, Screenshot, BuyMeACoffee, Backgrounds, Skin Details, Motion & Quality
    socialBmcTitle: "Buy Me a Coffee (micv389)",
    tabOutfit: "Outfit",
    tabBody: "Body",
    tabScene: "Scene",
    tabSystem: "System",
    btnScreenshotTitle: "Save screenshot (PNG)",
    btnFullscreenTitle: "Toggle Fullscreen",
    snapSaved: (f) => `Saved: ${f}`,
    snapError: "Screenshot failed",
    lblStylePresets: "Quick Looks",
    lblTrimColor: "Contrast Trim & Straps",
    trimAuto: "Match",
    lblFabricShine: "Fabric Shine",
    lblSkinDetails: "Skin Details",
    lblPores: "Pore Detail",
    lblFreckles: "Freckles",
    lblMoles: "Beauty Marks",
    optWetLook: "Wet Look (Water Droplets)",
    optOilGlow: "Oil Glow (Glossy Sheen)",
    optBreathing: "Breathing (Idle Chest Rise)",
    optDanceMode: "Dance Mode (120 BPM)",
    btnHop: "Hop",
    btnShake: "Shake",
    btnDanceTitle: "Dance Mode (120 BPM)",
    seasonPillAuto: (lbl) => `Auto · ${lbl}`,
    seasonPillOff: "Season Auto",
    seasonPillTitle: "Toggle automatic seasonal outfits",
    lblBackground: "Scene Background",
    lblQuality: "Graphics & Performance",
    qual_auto: "Auto",
    qual_low: "Low",
    qual_medium: "Medium",
    qual_high: "High",
    qual_ultra: "Ultra",
    qualDesc_auto: (tier) => `Automatic (active: ${tier}) · Adapts to your device`,
    qualDesc_low: "Power Saver · 0.75× scale, shadows off, 120 Hz physics (full color accuracy)",
    lblSeasonFx: "Seasonal Effect (3D Particles)",
    optBgAnim: "Animated Backgrounds",
    optDevilTail: "Devil Tail (3D Halloween)",
    qualDesc_medium: "Balanced · 1.0× scale, shadows off, full skin & cloth shaders",
    qualDesc_high: "High (Default) · 1.5× scale, 1024px shadows, full PBR reflections",
    qualDesc_ultra: "Maximum · 2.0× HiDPI, 2048px shadows, maximum fidelity",

    // Figures
    fig_front: "Boobies",
    fig_rear: "Booty",
    fig_male: "Man",

    // Window Opacity
    winOpacity: "Window Transparency",
    opTransparent: "Transparent",
    opMedium: "Medium",
    opSolid: "Solid",

    // Groups
    grpAppearance: "Appearance & Clothing",
    grpPhysics: "Physics & Sizes",
    grpDetails: "Chest Details",
    grpView: "View, Zoom & Sensor",
    grpOptions: "Options",
    grpOnline: "Online & 24h Country Race",
    grpSystem: "System & GitHub Updates",
    grpCounts: "Saved Counters",
    grpInfo: "Info & License",

    // Appearance controls
    autoSeason: "Calendar Auto-Switch (Seasons & Holidays)",
    seasonActive: (label, range) => `Active: ${label} (${range})`,
    seasonManual: (label) => `Manual · Today would be: ${label}`,
    lblTheme: "Season / Costume",
    lblBoobsCut: "Boobies Outfit",
    lblBootyCut: "Booty Outfit",
    lblMaleCut: "Man Shorts (Gag)",
    lblPattern: "Fabric Pattern",
    lblFinish: "Fabric Finish",
    lblSkin: "Skin Tone",
    lblColor: "Fabric Color",

    // Physics & Sizes
    lblPhysStyle: "Physics Style",
    phys_firm: "Firm",
    phys_natural: "Natural",
    phys_soft: "Soft",
    phys_bouncy: "Bouncy",
    lblBreastSize: "Breast Size",
    lblBootySize: "Booty Size",
    lblBulgeSize: "Bulge Size (Man Mode)",

    // Chest details
    lblAreola: "Areola Size",
    lblNipSize: "Nipple Size",
    lblNipLen: "Nipple Length",
    optNipplePrint: "Visible Nipples Through Clothing",
    sz_small: "Small",
    sz_medium: "Medium",
    sz_large: "Large",
    sz_flat: "Flat",
    sz_short: "Short",
    sz_long: "Long",

    // View, Zoom, Sensor
    lblLook: "View / Visual Filter",
    lblZoom: "Zoom",
    lblSensor: "Motion Sensor",
    sens_gentle: "Gentle",
    sens_normal: "Normal",
    sens_strong: "Strong",

    // Options
    optBunnyTail: "Bunny Tail (3D Easter)",
    optSnow: "Snow",
    optSound: "Sound (Boink & Bell)",
    optVibrate: "Vibration",
    optShimmy: "Idle Motion",
    optCounters: "Show Counters",
    optFps: "Show FPS",
    optWatermark: "Screenshot Watermark",
    grpDownloads: "App & Desktop Software",
    webDlTopBtn: "Apps",
    webDlTopTitle: "Download Apps & Desktop Software",
    webDlBannerTitle: "Mobile & PC Apps Available",
    webDlBannerSub: "Android (APK), Windows, macOS, Linux & Docker · 100% offline",
    webDlBannerBtn: "Downloads",
    dlModalTitle: "Apps & PC",
    dlModalDesc: "Standalone & offline — available files in the latest release:",
    dlRecommended: "Your Device",
    dlChecking: "Checking…",
    dlCheckingHint: "Checking available files in the latest GitHub release…",
    dlNotInRelease: "Not in release",
    dlCheckFailed: "Could not load release files right now — open GitHub Releases below.",
    dlPlat_android: "Android",
    dlSub_android: "APK · Fullscreen & Sensor",
    dlPlat_windows: "Windows",
    dlSub_windows: "64-bit .exe",
    dlPlat_macos: "macOS",
    dlSub_macos: "Apple Silicon .zip",
    dlPlat_linux: "Linux",
    dlSub_linux: "64-bit .tar.gz",
    dlPlat_hybrid: "Hybrid PC",
    dlSub_hybrid: "Win / Mac / Linux",
    dlPlat_docker: "Docker",
    dlSub_docker: "ZimaOS / Compose",
    dlIosTip: "<strong>iOS:</strong> Safari → <strong>Share → Add to Home Screen</strong>",
    dlWebserverZip: "Webserver (.zip)",
    webDlCardDesc: "Also available as a standalone offline Android App (APK with motion sensor) and desktop software for Windows (.exe), macOS, Linux & Docker.",
    webDlAllBtn: "All Downloads (GitHub)",
    webDlTitle_android: "Android App Available (APK)",
    webDlSub_android: "Fullscreen, native motion sensor & 100% offline",
    webDlBtn_android: "Get APK",
    webDlTitle_ios: "Use Booboink as an App",
    webDlSub_ios: "Share → Add to Home Screen · or get PC/Android builds",
    webDlBtn_ios: "Downloads",
    webDlTitle_windows: "Windows Desktop Software",
    webDlSub_windows: "Standalone .exe · 100% offline & auto-updates",
    webDlBtn_windows: "Windows .exe",
    webDlTitle_macos: "macOS Desktop Software",
    webDlSub_macos: "Standalone desktop build · 100% offline",
    webDlBtn_macos: "Get macOS",
    webDlTitle_linux: "Linux Software & Docker",
    webDlSub_linux: "Standalone binary & Docker image · 100% offline",
    webDlBtn_linux: "Downloads",
    optMaleMode: "Man Mode (Gag Button)",

    // Online & Race
    optOnline: "Online Mode (Global Totals & 24h Race)",
    onlineOffMsg: "Offline · Local counters active",
    onlineConnMsg: "Connecting to server…",
    onlineConnected: (country) => `Connected (${country})`,
    onlineErrMsg: (err) => `Server unreachable (${err || "Offline"})`,
    onlineServerSummary: "Online Server URL (Default: booboink.micv389.de)",
    onlineServerResetTitle: "Default server",
    raceRank1: "#1 today!",
    raceActive: "24h race active",
    raceUnknown: "Unknown",

    // Updater
    updAvailable: "Update available",
    updDownload: "Update",
    updInstalledVer: "Installed Version",
    updChecking: "Checking GitHub releases…",
    updSearching: "Checking for updates…",
    updDirectBtn: "Update now",
    updCheckBtn: "Check for updates",
    updReleasesBtn: "GitHub Releases",
    updTokenSummary: "Private Repo Token (optional)",
    updTokenPlaceholder: "ghp_... (optional)",
    updTokenSaved: "Token saved",
    updTokenSavedChange: "Token saved (re-enter to change)",
    updSave: "Save",
    updClearTokenTitle: "Clear token",
    updRunning: "Updating…",
    updLoading: "Loading…",
    updUpdateShort: "Update",
    updAndroidBtn: "Update Android app now",
    updNewAvail: (v, pub) => `New version: v${v}${pub}`,
    updUpToDate: (cur, when) => `Up to date (v${cur}) · Checked: ${when || "just now"}`,
    updToastTitle: (v) => `Update v${v} available`,
    updToastSub: (cur, v) => `Installed: v${cur} → v${v}`,
    updErrorPrefix: "Error",
    updFailed: "Update failed",
    updConnErr: "Connection error starting update",
    updRestarting: "Server restarting with new version…",
    updStartAuto: (v) => `Starting automatic update to v${v}…`,
    updDlVer: (v) => `Downloading Booboink v${v}…`,
    updNoRelease404: "No public release found (add token for private repo)",
    updErrGeneric: (e) => `Update check: ${e}`,

    // Saved counts & reset confirm
    countsLocalSummary: (b, j) => `Saved locally: ${b} Boinks · ${j} Jiggles`,
    btnResetCounts: "Reset counters to 0",
    resetConfirmTxt: "Really reset all local counters to 0?",
    btnCancel: "Cancel",
    btnResetConfirm: "Yes, reset to 0",

    // Info & Secret
    infoSummary: "License, Origin & Components",
    infoP1: "<strong>Universal Edition (Webserver, Docker, PC &amp; Android):</strong> Developed by <strong>micv389</strong> under the <strong>MIT License</strong>.",
    infoP2: "<strong>Original Project:</strong> Based on the 3D base models (<code>booboink.glb</code>, <code>booty.glb</code>) and spring physics by <strong>SlimeCodex/Booboink</strong> (MIT License).",
    infoInspiration: "<strong>Inspiration:</strong> Selected UI and feature ideas (scenic backdrops, PNG screenshot capture, quick looks, skin details &amp; action buttons) were inspired by <strong>0xMiraqle/MIRAVA</strong> (MIT License).",
    infoPrivacy: "<strong>Privacy:</strong> 100% local in Offline mode; Online mode only sends anonymous counter deltas and country code to your configured server.",
    btnFork: "Fork (micv389)",
    btnUpstream: "Original (MIT)",
    btnMirava: "MIRAVA",
    secretAlready: "Secret mode is unlocked under “Options”.",
    secretCountdown: (rem) => `${rem} more taps…`,
    secretUnlockedMsg: "Secret toggle “Man Mode (Gag)” unlocked under “Options”!",
  },
};

export const OPTION_LABELS = {
  boobsCut: {
    de: { bikini: "Bikini", micro: "Knapp", bandeau: "Bandeau", underboob: "Underboob", cutout: "Cutout", sidecut: "Sideboob", sling: "Sling", xtape: "X-Tape", pasties: "Pasties", none: "Ohne" },
    en: { bikini: "Bikini", micro: "Micro", bandeau: "Bandeau", underboob: "Underboob", cutout: "Cutout", sidecut: "Sideboob", sling: "Sling", xtape: "X-Tape", pasties: "Pasties", none: "None" },
  },
  bootyCut: {
    de: { bikini: "Bikini", cheeky: "Knapp", brazilian: "Brazilian", tanga: "Tanga", string: "String", gstring: "G-String", strappy: "Strappy", heartcut: "Herz-Cut", keyhole: "Keyhole", none: "Ohne" },
    en: { bikini: "Bikini", cheeky: "Cheeky", brazilian: "Brazilian", tanga: "Tanga", string: "String", gstring: "G-String", strappy: "Strappy", heartcut: "Heart Cut", keyhole: "Keyhole", none: "None" },
  },
  maleCut: {
    de: { boxer: "Boxer-Briefs", briefs: "Sport-Slip", swim: "Badehose", micro: "Knapper Slip" },
    en: { boxer: "Boxer Briefs", briefs: "Athletic Briefs", swim: "Swim Trunks", micro: "Micro Briefs" },
  },
  theme: {
    de: {
      standard: "Standard", spring: "Frühling", summer: "Sommer", autumn: "Herbst", winter: "Winter",
      christmas: "Weihnachten", newyear: "Silvester", carnival: "Karneval", valentine: "Valentinstag",
      stpatrick: "St. Patrick", easter: "Ostern", flowerpower: "Flower Power", pride: "Pride / Fest",
      oktoberfest: "Oktoberfest", halloween: "Halloween", lunarnewyear: "Lunar New Year",
      sakura: "Sakura (Japan)", cincodemayo: "Cinco de Mayo", midsommar: "Midsommar", july4: "4th of July",
      bastille: "Bastille Day", diwali: "Diwali", diadelosmuertos: "Día de Muertos",
      thanksgiving: "Thanksgiving", sailor: "Matrose", cowgirl: "Cowgirl", safari: "Safari",
      cyber: "Cyber Neon", latex: "Leder / Lack",
    },
    en: {
      standard: "Standard", spring: "Spring", summer: "Summer", autumn: "Autumn", winter: "Winter",
      christmas: "Christmas", newyear: "New Year", carnival: "Carnival", valentine: "Valentine's Day",
      stpatrick: "St. Patrick's", easter: "Easter", flowerpower: "Flower Power", pride: "Pride / Festival",
      oktoberfest: "Oktoberfest", halloween: "Halloween", lunarnewyear: "Lunar New Year",
      sakura: "Sakura (Japan)", cincodemayo: "Cinco de Mayo", midsommar: "Midsummer", july4: "4th of July",
      bastille: "Bastille Day", diwali: "Diwali", diadelosmuertos: "Día de Muertos",
      thanksgiving: "Thanksgiving", sailor: "Sailor", cowgirl: "Cowgirl", safari: "Safari",
      cyber: "Cyber Neon", latex: "Leather / Latex",
    },
  },
  pattern: {
    de: {
      solid: "Uni", floral: "Blumen", snowflakes: "Eiskristall", stars: "Sterne", tartan: "Herbst-Karo",
      confetti: "Konfetti", clovers: "Kleeblatt", leopard: "Leopard", zebra: "Zebra", cow: "Kuh",
      gingham: "Dirndl-Karo", stripes: "Streifen", dots: "Punkte", hearts: "Herzen", cobweb: "Spinnennetz",
      camo: "Camo", rainbow: "Regenbogen", snake: "Schlange", seigaiha: "Gold-Wellen",
      starsstripes: "Stars & Stripes", fiesta: "Fiesta", tricolore: "Tricolore",
      sequins: "Pailletten", ombre: "Sunset-Ombré", checker: "Schachbrett", cherry: "Kirschen",
    },
    en: {
      solid: "Solid", floral: "Floral", snowflakes: "Snowflakes", stars: "Stars", tartan: "Autumn Tartan",
      confetti: "Confetti", clovers: "Clovers", leopard: "Leopard", zebra: "Zebra", cow: "Cow Print",
      gingham: "Gingham", stripes: "Stripes", dots: "Polka Dots", hearts: "Hearts", cobweb: "Cobweb",
      camo: "Camo", rainbow: "Rainbow", snake: "Snakeskin", seigaiha: "Gold Waves",
      starsstripes: "Stars & Stripes", fiesta: "Fiesta", tricolore: "Tricolore",
      sequins: "Sequins", ombre: "Sunset Ombré", checker: "Checker", cherry: "Cherry",
    },
  },
  finish: {
    de: { auto: "Kostüm", fabric: "Stoff", velvet: "Samt", satin: "Satin", lace: "Spitze", fishnet: "Netz", latex: "Latex", glitter: "Glitzer", holo: "Holo" },
    en: { auto: "Theme Auto", fabric: "Fabric", velvet: "Velvet", satin: "Satin", lace: "Lace", fishnet: "Fishnet", latex: "Latex", glitter: "Glitter", holo: "Holo" },
  },
  skinTone: {
    de: { porcelain: "Porzellan", fair: "Hell", medium: "Natur", olive: "Oliv", caramel: "Karamell", brown: "Braun", deep: "Dunkel" },
    en: { porcelain: "Porcelain", fair: "Fair", medium: "Natural", olive: "Olive", caramel: "Caramel", brown: "Brown", deep: "Deep" },
  },
  color: {
    de: { red: "Rot", black: "Schwarz", pink: "Pink", coral: "Koralle", orange: "Kürbis", gold: "Gold", ice: "Eisblau", blue: "Blau", turquoise: "Türkis", emerald: "Smaragd", purple: "Lila", white: "Weiß" },
    en: { red: "Red", black: "Black", pink: "Pink", coral: "Coral", orange: "Orange", gold: "Gold", ice: "Ice Blue", blue: "Blue", turquoise: "Turquoise", emerald: "Emerald", purple: "Purple", white: "White" },
  },
  background: {
    de: {
      studio: "Studio", fireworks: "Feuerwerk", christmas: "Weihnachten", winter: "Nordlichter",
      valentine: "Valentinstag", spring: "Frühling", sakura: "Sakura", autumn: "Herbstwald",
      halloween: "Halloween", lanterns: "Lichterfest", festival: "Festival", oktoberfest: "Wiesn",
      emerald: "Smaragd", beach: "Strand", sunset: "Sunset", pool: "Pool",
      neon: "Neon-City", club: "Red Club", nightbridge: "Nachtbrücke",
      bedroom: "Schlafzimmer", nebula: "Nebula", resort: "Resort",
    },
    en: {
      studio: "Studio", fireworks: "Fireworks", christmas: "Christmas", winter: "Northern Lights",
      valentine: "Valentine", spring: "Spring", sakura: "Sakura", autumn: "Autumn Forest",
      halloween: "Halloween", lanterns: "Lanterns", festival: "Festival", oktoberfest: "Oktoberfest",
      emerald: "Emerald", beach: "Beach", sunset: "Sunset", pool: "Pool",
      neon: "Neon City", club: "Red Club", nightbridge: "Night Bridge",
      bedroom: "Bedroom", nebula: "Nebula", resort: "Resort",
    },
  },
  seasonFx: {
    de: {
      none: "Aus", sparkles: "Gold-Funken", confetti: "Konfetti", hearts: "Herzen",
      petals: "Blütenblätter", leaves: "Herbstlaub", clovers: "Kleeblätter", bats: "Fledermäuse",
    },
    en: {
      none: "Off", sparkles: "Gold Sparkles", confetti: "Confetti", hearts: "Hearts",
      petals: "Blossom Petals", leaves: "Autumn Leaves", clovers: "Clovers", bats: "Bats",
    },
  },
  look: {
    de: { studio: "Studio", thermal: "Wärmebild", mesh: "Gitter", xray: "Röntgen", metal: "Flüssigmetall", bubble: "Seifenblase", jelly: "Gelee", stress: "Spannung", touch: "Berührung" },
    en: { studio: "Studio", thermal: "Thermal", mesh: "Mesh", xray: "X-ray", metal: "Liquid metal", bubble: "Soap bubble", jelly: "Jelly", stress: "Stress map", touch: "Touch heat" },
  },
};

export function t(key, ...args) {
  const dict = STRINGS[getLang()] ?? STRINGS.de;
  const val = dict[key] ?? STRINGS.de[key] ?? key;
  return typeof val === "function" ? val(...args) : val;
}

export function optionLabel(group, key, fallback = key) {
  const lang = getLang();
  return OPTION_LABELS[group]?.[lang]?.[key] ?? OPTION_LABELS[group]?.de?.[key] ?? fallback;
}

export function figureLabel(figKey) {
  return t(`fig_${figKey}`);
}

export function applyDomI18n() {
  for (const el of document.querySelectorAll("[data-i18n]")) {
    el.textContent = t(el.dataset.i18n);
  }
  for (const el of document.querySelectorAll("[data-i18n-html]")) {
    el.innerHTML = t(el.dataset.i18nHtml);
  }
  for (const el of document.querySelectorAll("[data-i18n-title]")) {
    el.title = t(el.dataset.i18nTitle);
  }
  for (const el of document.querySelectorAll("[data-i18n-aria]")) {
    el.setAttribute("aria-label", t(el.dataset.i18nAria));
  }
}
