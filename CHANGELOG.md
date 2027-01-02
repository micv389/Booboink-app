# Verlauf / Changelog

## v3.0.6 (02.01.2027)

### Deutsch
- **Kombinierter Screenshot- & Teilen-Ablauf (1:1 aktueller Zoom, ohne doppelten Button) (`index.html`, `main.js`, `screenshot.js`, `i18n.js`, `input.js`):**
  - Der separate Teilen-Button oben rechts wurde entfernt — es bleibt die schlanke Hauptoberfläche mit dem bestehenden Kamera-Button.
  - Nach jedem PNG-Screenshot (exakt in deiner aktuell eingestellten Zoom-Stufe) erscheint für 5,5 Sekunden eine kompakte Glas-Mini-Leiste mit Mini-Vorschau und direktem **Teilen**-Button, die von allein wieder ausblendet, wenn du sie ignorierst.
  - Ein Tipp auf **Teilen** öffnet das kompakte Glas-Modal direkt mit dem eben gespeicherten Screenshot (ohne Neu-Rendern), umschaltbar zwischen *Bild mitgeben* und *Nur Link teilen* (inkl. Link-Kopieren, Web Share API, Android-Share-Sheet sowie X/Reddit).
  - Zum reinen Teilen des App-Links ohne Screenshot steht zusätzlich ein dezenter **App teilen**-Button unter **System → Info & Lizenz** bereit.
- **Stabilitäts-Audit über alle Grafik-, Effekt- & Saison-Modi (`modes.js`, `heat.js`, `strain.js`, `christmas.js`, `snowSurface.js`):**
  - **Effekt-Filter & Geometrie-Wechsel (`modes.js`, `heat.js`, `strain.js`):** `invalidateLookGeometryCache()` aktualisiert jetzt `part.geometry` sauber auf die neue Studio-Geometrie, sodass nach Geometrie-Updates kein Wechsel in einen der 8 Effekt-Filter (*Wärmebild, Gitter, Röntgen, Metall, Blase, Wackelpudding, Spannung, Wärmespuren*) oder zurück in Studio auf eine entsorgte Geometrie zugreift. `heat.js` und `strain.js` sind zusätzlich gegen leere/gewechselte Geometrien abgesichert.
  - **3D-Schnee & Dekorationen (`snowSurface.js`, `christmas.js`):** Kollisionsgitter (`REACH = 0.32`) mit Kachel-Clamping auf `[0, SIDE - 1]` sowie zusätzliche Sicherheitsprüfungen in `christmas.js` verhindern `0 fps`-Hänger in allen Modi.
- **README-Versions-Badge (`README.md`, `README.en.md`):** `?include_prereleases&` aus dem Versions-Badge entfernt und direkt auf `/releases/latest` verlinkt, damit auf der GitHub-Startseite nur noch offizielle `Latest`-Releases angezeigt werden.

### English
- **Unified Screenshot & Share Flow (Exact Live Zoom, No Duplicate Button) (`index.html`, `main.js`, `screenshot.js`, `i18n.js`, `input.js`):**
  - Removed the separate top-right Share button to keep the main HUD clean with just the existing Camera button.
  - Taking a PNG screenshot (capturing your exact live zoom level) now displays a compact floating glass mini-bar with a live thumbnail and a 1-tap **Share** button that automatically fades out after 5.5 seconds if ignored.
  - Tapping **Share** opens the compact share modal preloaded with the exact screenshot just captured (zero re-render), toggleable between *Include cropped preview* and *Share link only* (with Copy Link, Web Share API, Android share sheet, and X/Reddit links).
  - A subtle **Share App** button under **System → Info & License** allows sharing the app link anytime without saving a screenshot first.
- **Full Stability Audit Across All Shader, Effect & Seasonal Modes (`modes.js`, `heat.js`, `strain.js`, `christmas.js`, `snowSurface.js`):**
  - **Visual Filters & Dynamic Geometry (`modes.js`, `heat.js`, `strain.js`):** `invalidateLookGeometryCache()` now refreshes `part.geometry` to the live studio geometry so switching into any of the 8 shader filters (*Thermal, Mesh, X-ray, Metal, Bubble, Jelly, Stress, Touch*) or restoring Studio never binds a disposed geometry, paired with defensive checks in `heat.js` and `strain.js`.
  - **3D Snow & Ornaments (`snowSurface.js`, `christmas.js`):** Expanded snow collision grid (`REACH = 0.32`) with `[0, SIDE - 1]` tile clamping and null-safe ornament checks in `christmas.js` eliminate `0 fps` freezes across all modes.
- **README Version Badge (`README.md`, `README.en.md`):** Removed `?include_prereleases&` from the version badge and pointed it directly to `/releases/latest` so the GitHub homepage displays official `Latest` releases only.

## v3.0.5 (02.01.2027)

### Deutsch
- **Fix Render-Absturz bei aktivem 3D-Schnee (`snowSurface.js`, `main.js`):**
  - Vergrößert den Kollisionsbereich der Schnee-Oberfläche (`REACH: 0.24 → 0.32`) und begrenzt alle Kachel-Indizes in `poseSurface()` sauber auf `[0, SIDE - 1]` — verhindert Index-Überläufe (`0 fps`-Einfrieren & Lite-Neustart), sobald bei aktivem Winter-Schnee höhere 3D-Meshes oder dynamische Geometrie-Updates aktiv sind.
- **Teilen-Dialog mit zugeschnittener Vorschau (`index.html`, `main.js`, `screenshot.js`, `stage.js`, `hud.js`, `i18n.js`, `MainActivity.java`, `file_paths.xml`):**
  - Kompakter Teilen-Button oben rechts im Glas-Design öffnet ein schlankes Modal mit live zugeschnittener Vorschau in sauberer Standard-Zoomstufe (`1.0x`) inkl. Signatur, umschaltbar zwischen *Zugeschnittenes Bild mitgeben* und *Nur Link teilen*.
  - Unterstützt Link-Kopieren (inkl. Toast-Rückmeldung), natives Teilen (Web Share API & Android-Share-Sheet per `FileProvider`) sowie Schnell-Links für X und Reddit.

### English
- **Fix Render Freeze with Active 3D Snow (`snowSurface.js`, `main.js`):**
  - Expanded the snow-surface collision grid (`REACH: 0.24 → 0.32`) and clamped all tile indices in `poseSurface()` to `[0, SIDE - 1]`, eliminating out-of-bounds bin crashes (`0 fps` freeze & lite-mode reload) on taller 3D meshes or live geometry updates during Winter snow.
- **Share Modal with Cropped Preview (`index.html`, `main.js`, `screenshot.js`, `stage.js`, `hud.js`, `i18n.js`, `MainActivity.java`, `file_paths.xml`):**
  - Compact glass top-right share button opens a clean modal with a live cropped preview framed at standard `1.0x` zoom including the signature, toggleable between *Include cropped preview* and *Share link only*.
  - Supports link copying with toast feedback, native sharing (Web Share API & Android `FileProvider` share sheet), and quick links for X and Reddit.

## v3.0.4 (02.01.2027)

### Deutsch
- **Kalender- & Release-Feinschliff (`seasons.js`, `index.html`, `updater.js`, `booboink.py`):**
  - *Silvester & Neujahr* endet ab sofort nach dem `01.01.` (ab `02.01.` greift automatisch *Winter*).
  - Versionierung und Cache-Kennungen auf `v3.0.4` (`versionCode 30004`, `?v=83`) aktualisiert.

### English
- **Calendar & Release Polish (`seasons.js`, `index.html`, `updater.js`, `booboink.py`):**
  - *New Year* now ends after `01.01.` (switching automatically to *Winter* starting `02.01.`).
  - Updated version and cache identifiers to `v3.0.4` (`versionCode 30004`, `?v=83`).

## v3.0.3 (02.01.2027)

### Deutsch
- **Interne Build-Kalibrierung & Stabilitäts-Feinschliff (`stage.js`, `shared.js`):**
  - Verbesserte Laufzeit-Konsistenz und sauberere Darstellung zwischen Web, Desktop und Android (inkl. Rückseitendisplay-Modus).

### English
- **Internal Build Calibration & Stability Polish (`stage.js`, `shared.js`):**
  - Improved runtime consistency across Web, Desktop, and Android (including Rear Display mode).

## v3.0.2 (02.01.2027)

### Deutsch
- **Automatischer Live-Update-Check direkt beim Öffnen der App (`updater.js`, `booboink.py`):**
  - Ersetzt die alte 6-Stunden-Cache-Sperre durch eine direkte, leise Hintergrundprüfung ca. 1,4 Sekunden nach jedem App-Start (mit kurzem 45-Sekunden-Schutz gegen Doppelabfragen bei schnellem Neuladen).
  - **Rückkehr aus dem Hintergrund (Android & Desktop):** Beim Wiederöffnen der App über `visibilitychange` wird automatisch im Hintergrund erneut geprüft (2-Minuten-Cooldown), plus reguläre Prüfung alle 30 Minuten im laufenden Betrieb.
  - Sobald ein neues Release inklusive passender Plattform-Datei bereitsteht, erscheinen Banner, grüner Punkt am Zahnrad und Android-Benachrichtigung sofort direkt auf dem Bildschirm — ohne erst in die Einstellungen gehen zu müssen.
  - **Rate-Limit-Schutz:** Bei GitHub-HTTP-`403`/`429` bleibt der letzte gültige Stand erhalten und der Updater wartet automatisch 15 Minuten ab.

### English
- **Automatic Live Background Update Check on App Launch & Resume (`updater.js`, `booboink.py`):**
  - Replaces the old 6-hour launch cache with an automatic background check ~1.4 seconds after every app launch (with a short 45-second anti-reload cooldown).
  - **Background Resume & Periodic Checks:** Automatically re-checks quietly when returning to the app (`visibilitychange` with 2-minute cooldown) and every 30 minutes while open.
  - As soon as a newer release with its matching platform download is ready, the update banner, gear badge, and Android notification appear immediately without manually opening Settings.
  - **Rate-Limit Resilience:** Gracefully preserves the last good state with a 15-minute backoff if GitHub returns HTTP `403`/`429`.

## v3.0.1 (02.01.2027)

### Deutsch
- **Fix Update-Prüfung wartet auf fertige Plattform-Datei (`updater.js`, `booboink.py`):**
  - Updates werden ab sofort erst dann angezeigt (inkl. grünem Punkt am Zahnrad, Update-Banner, Download-Button und Android-Push-Benachrichtigung), wenn nicht nur ein neueres GitHub-Release existiert, sondern die **passende Datei für die aktuell laufende Plattform** (z. B. `.apk` in der Android-App, `.exe` unter Windows, `linux*.tar.gz`, `macos*.zip` oder `Docker.zip`/`Hybrid-PC.zip`) auch tatsächlich vollständig hochgeladen (`size > 0`, `state === "uploaded"`) im Release vorhanden ist.
  - Verhindert zu frühe Update-Meldungen, während GitHub Actions die Plattform-Dateien noch baut — und verkürzt währenddessen automatisch das Prüf-Intervall von 6 Stunden auf 2 Minuten (`asset_pending`), damit das Update kurz nach Abschluss des Builds automatisch erscheint.
  - Entfernt den unpassenden `Hybrid-PC.zip`-Fallback für kompilierte Desktop-Binaries (`.exe`/Linux/macOS), damit kompilierte Apps ausschließlich auf ihre eigene Programmdatei aktualisieren.

### English
- **Fix Update Checker Waits for Matching Platform Asset (`updater.js`, `booboink.py`):**
  - Update alerts (gear indicator dot, update banner, download button, and Android push notifications) are now shown only once a newer GitHub Release actually contains the **uploaded download asset matching the running platform** (e.g. `.apk` on Android, `.exe` on Windows, `linux*.tar.gz`, `macos*.zip`, or `Docker.zip`/`Hybrid-PC.zip` with `size > 0` and `state === "uploaded"`).
  - Prevents premature update prompts while GitHub Actions is still building release artifacts, and temporarily shortens the cache/retry interval from 6 hours to 2 minutes (`asset_pending`) so the update appears automatically as soon as the asset finishes uploading.
  - Removes the mismatched `Hybrid-PC.zip` fallback for compiled desktop binaries so frozen builds only match their own native binary asset.

## v3.0.0 (02.01.2027) — Public Major Release

### Deutsch
- **NEU — Xiaomi Rückseitendisplay-Modus (Android-APK, ohne ADB, Shizuku oder Root) (`RearDevice.java`, `RearBrain.java`, `RearKeeperService.java`, `RearDisplayActivity.java`, `MainActivity.java`, `AndroidManifest.xml`):**
  - **Unterstützte Geräte:** Automatische Geräte- und Zweitdisplay-Erkennung für **Xiaomi 17 Pro**, **Xiaomi 17 Pro Max**, **Xiaomi 18 Pro** und **Xiaomi 18 Pro Max** (auf allen anderen Geräten, PCs und der Website vollständig ausgeblendet).
  - **Abgespeckte Live-3D-Ansicht hinten:** Zeigt auf dem Rückdisplay ausschließlich das 3D-Modell mit animierter Szene (stumm geschaltet, ohne HUD), reagiert über den eigenen Beschleunigungssensor live auf Wackeln, Schütteln und Tippen und pausiert WebGL sowie Sensor beim Abdunkeln/Ausschalten automatisch zum Akkusparen.
  - **Auch bei gesperrtem Display aktiv:** Über `miui.rear.policy`, `FLAG_SHOW_WHEN_LOCKED` und den Vordergrund-Dienst (`RearKeeperService`) bleibt Booboink auch nach dem Sperren des Hauptdisplays hinten sichtbar — inklusive Erststart-Hinweis mit Direkt-Sprung zu den 3 HyperOS-Freigaben (*Über anderen Apps einblenden*, *Fenster im Hintergrund öffnen*, *Autostart*).
  - **Kamerabereich aussparen & dynamischer Live-Zoom:** Vollflächiger animierter Hintergrund über das gesamte Rückdisplay (auch rund um die linken Kameralinsen ohne schwarzen Balken), während das 3D-Modell bei aktiver Option *Kamerabereich aussparen* per Kamera-View-Offset exakt im freien Bereich rechts neben den Linsen zentriert bleibt — inkl. dynamischem Standard-Zoom und 1:1 Live-Sync von der Vorderseite.
  - **Sauberes Beenden:** Beim Ausschalten gibt Booboink das Rückdisplay per `closeAndYield()` und `finishAndRemoveTask()` sofort wieder an die Standard-Anzeige oder deine aktive Rückdisplay-App frei.
- **Globaler Anime-Look (2D-Cel-Shading) & 4 neue Anime-Welten (`look.js`, `anatomy.js`, `backgrounds.js`):**
  - Umschaltbarer 2D-Anime-Look mit sauberer 2-Ton-Cel-Schattierung, handgezeichneten Konturlinien für Kleidung, X-Tape & Pasties sowie optimierten, lochfreien Unterbrust- und Seiten-Schatten beim Wackeln (ohne dunkle Kontur-Flecken an den Seitenflanken).
  - Erweitert die Sammlung auf **38 Kostüme**, **14 Schnell-Looks** und **26 animierte Hintergründe** (inkl. *Klassenzimmer, Onsen, Schrein* und *Maid-Café*) mit exakter Szenen- und Effekt-Synchronisation.
- **Optionaler 18+ / XXX-Modus mit Altersbestätigung (`settings.js`, `pickers.js`, `main.js`, `index.html`, `i18n.js`):**
  - Explizite Kleidungs-Schnitte (*Ohne* oben/unten und *Cutout*) sind standardmäßig deaktiviert und lassen sich unter *System → Optionen* nach 18+-Bestätigung freischalten (mit **XXX**-Badges im Picker und sofortigem Zurücksetzen beim Ausschalten).
- **Erweiterter & feiner Zoom (`stage.js`, `main.js`, `hud.js`, `index.html`):**
  - Erweiterter Zoom-Bereich (`0,55x – 3,00x`) mit `0,01`-Schieberegler, magnetischem Einrasten bei `1,00x`, `0,10`-Tastenschritten, Doppelklick/`1x`-Reset sowie sauberem Mausrad-Zoom (ignoriert Scrollen in Menüs/Dialogen und synchronisiert Slider & Rückdisplay live).
- **Physik-Feinschliff & Release-Härtung (`physics.js`, `input.js`, `MainActivity.java`, `RearDisplayActivity.java`, `README.md`, `README.en.md`):**
  - NatuPy-inspirierte einseitige Zugbänder, größenabhängige Frequenzskalierung und Rotations-Trägheitskräfte.
  - Touch-Schutz für `#rear-setup-modal` in `input.js` ergänzt, `#rear-setup-modal` in `body.rear-screen-mode` sauber ausgeblendet, Android-Versions-Fallbacks auf `3.0.0` aktualisiert und beide READMEs (DE/EN) komplett auf den `v3.0.0`-Funktionsumfang überarbeitet.

### English
- **NEW — Xiaomi Rear Display Mode (Android APK, No ADB, Shizuku, or Root) (`RearDevice.java`, `RearBrain.java`, `RearKeeperService.java`, `RearDisplayActivity.java`, `MainActivity.java`, `AndroidManifest.xml`):**
  - **Supported Devices:** Automatic hardware and secondary-screen detection for **Xiaomi 17 Pro**, **Xiaomi 17 Pro Max**, **Xiaomi 18 Pro**, and **Xiaomi 18 Pro Max** (completely hidden on all other phones, desktops, and web browsers).
  - **Clean Live Rear 3D View:** Renders only the 3D model and animated backdrop (muted, zero HUD), responds live to shaking/tilting/touch via its own accelerometer, and automatically pauses WebGL and sensors whenever the rear screen dims or turns off.
  - **Stays Active When Locked:** Uses `miui.rear.policy`, `FLAG_SHOW_WHEN_LOCKED`, and a lightweight foreground service (`RearKeeperService`) to remain visible over the lockscreen, paired with a first-time setup prompt linking directly to the 3 HyperOS permissions.
  - **Camera Cutout Avoidance & Dynamic Live Zoom:** Renders animated backdrops full-bleed edge-to-edge across the entire rear display (including around the camera lenses with no black side bar), while shifting only the 3D model via camera view-offset into the unobstructed area to the right of the lenses when *Avoid camera cutout* is enabled — plus dynamic rear framing and 1:1 live zoom sync.
  - **Clean Teardown:** Turning off the rear display yields focus immediately via `closeAndYield()` and `finishAndRemoveTask()` back to Xiaomi's default screen or any active rear-display app.
- **Global Anime Look (2D Cel-Shading) & 4 New Anime Worlds (`look.js`, `anatomy.js`, `backgrounds.js`):**
  - Toggleable 2D Anime cel-shading with crisp 2-tone skin & cloth shading, hand-drawn garment/X-Tape/pastie ink borders, and smooth, hole-free underboob & lateral side shading during motion.
  - Expands the library to **38 costumes**, **14 Quick Looks**, and **26 animated backdrops** (including *Classroom, Onsen, Shrine,* and *Maid Café*) with synchronized scenes and effects.
- **Opt-In 18+ / XXX Mode with Age Verification (`settings.js`, `pickers.js`, `main.js`, `index.html`, `i18n.js`):**
  - Explicit cuts (*None* top/bottom and *Cutout*) are hidden by default and unlocked under *System → Options* after 18+ confirmation (with **XXX** picker tags and instant reset on disable).
- **Extended Precision Zoom (`stage.js`, `main.js`, `hud.js`, `index.html`):**
  - Expanded zoom range (`0.55x–3.00x`) with `0.01` slider granularity, magnetic `1.00x` snap, `0.10` button steps, double-click / `1x` reset, and overlay-safe mouse-wheel zoom syncing live to the slider and rear screen.
- **Physics Refinements & v3.0.0 Polish (`physics.js`, `input.js`, `MainActivity.java`, `RearDisplayActivity.java`, `README.md`, `README.en.md`):**
  - NatuPy-inspired one-sided tension straps, size-scaled frequency response, and rotational inertia forces.
  - Added `#rear-setup-modal` to `input.js` `UI_IGNORE` and `rear-screen-mode` CSS, updated Android fallback version strings to `3.0.0`, and overhauled both German and English READMEs for `v3.0.0`.

## v2.9.35 (02.01.2027)

### Deutsch
- **Feinere Zoom-Schritte & sauberes Zurücksetzen auf 1.00 (`main.js`, `index.html`):**
  - Zoom-Regler nutzt jetzt `step="0.01"` mit magnetischem Einrasten bei `1.00` (Toleranz `±0.025`).
  - `+`/`−`-Buttons und Schnell-Zoom arbeiten in feineren `0.10`-Schritten; Doppelklick auf den Regler sowie `1x` setzen exakt auf `1.00` zurück.

### English
- **Finer Zoom Steps & Clean Reset to 1.00 (`main.js`, `index.html`):**
  - Zoom slider uses `step="0.01"` with magnetic snap around `1.00` (`±0.025`).
  - `+`/`−` and quick-zoom buttons step by `0.10`; double-clicking the slider or pressing `1x` restores `1.00` cleanly.

## v2.9.34 (02.01.2027)

### Deutsch
- **Tieferes Rauszoomen auf Haupt- & Rückdisplay (`stage.js`, `main.js`, `index.html`):**
  - Senkt die kleinste Zoomstufe für Regler, Zoom-Buttons und Rückdisplay-Kopplung auf `0,55` (Untergrenze im Rear-Shader `0,45`), während der `1x`-Reset bei `1,0` bleibt.

### English
- **Deeper Zoom-Out on Main & Rear Display (`stage.js`, `main.js`, `index.html`):**
  - Lowers the minimum zoom level for the slider, zoom buttons, and rear-display sync to `0.55` (rear clamp `0.45`), while keeping `1x` reset at `1.0`.

## v2.9.33 (02.01.2027)

### Deutsch
- **Feinerer Standard-Zoom & Live-Zoom-Sync zwischen Vorder- und Rückdisplay (`main.js`):**
  - Zieht den dynamischen Standard-Zoom auf dem Rückseitendisplay etwas näher heran (*Brüste* jetzt `0,74–0,88`, *Po* `0,88–0,98`, *Mann* `1,0`), sodass die Figur das Display harmonischer füllt.
  - Der Zoom-Regler sowie die `+`/`−`-Buttons auf der Vorderseite werden jetzt live 1:1 als Faktor (`_frontZoom`) auf das Rückseitendisplay übertragen — bei `1,0×` vorne bleibt hinten der optimierte Standard-Ausschnitt aktiv, beim Ranzoomen vorne zoomt das Rückdisplay exakt synchron mit.

### English
- **Closer Default Framing & Live Front-to-Rear Zoom Sync (`main.js`):**
  - Brings the dynamic rear-display default zoom slightly closer (*Brüste* `0.74–0.88`, *Po* `0.88–0.98`, *Mann* `1.0`) for balanced framing.
  - Mirrors the front screen zoom slider and `+`/`−` controls live as a multiplier (`_frontZoom`) onto the rear display: at `1.0×` front zoom the tailored rear default applies, and zooming in on the front zooms the rear display in sync.

## v2.9.32 (02.01.2027)

### Deutsch
- **Fix dynamischer Rückseiten-Zoom (`stage.js`, `main.js`):**
  - `stage.js` erlaubt im Rear-Screen-Modus jetzt Zoomwerte unter `1.0` (`setZoomMin(0.55)`), sodass `applyRearDynamicZoom()` nicht mehr auf `1.0` zurückgeklemmt wird.
  - *Brüste* zoomt auf dem Rückdisplay jetzt wirklich auf `0,62–0,76` (größenabhängig), *Po* auf `0,82–0,94` und *Mann* bleibt bei `1,0`.

### English
- **Fix Dynamic Rear-Screen Zoom (`stage.js`, `main.js`):**
  - Adds `setZoomMin(0.55)` in `stage.js` so `applyRearDynamicZoom()` is no longer clamped back to `1.0` on the rear display.
  - *Brüste* now zooms to `0.62–0.76` (size-aware), *Po* to `0.82–0.94`, and *Mann* stays at `1.0`.

## v2.9.31 (02.01.2027)

### Deutsch
- **Dynamischer Rückseiten-Zoom pro Figur & Größe (`main.js`):**
  - Ersetzt den festen Einmal-Zoom auf dem Rückseitendisplay durch `applyRearDynamicZoom()`, der bei Start, Figurwechsel und Live-Sync die Kamera gezielt anpasst: *Brüste* zoomt deutlich weiter heraus (inkl. Kompensation bei `breastSize > 1.0`), *Po* bekommt einen leichten Feinschliff (`0.86–0.96`), *Mann* bleibt unverändert.

### English
- **Dynamic Per-Figure & Size-Aware Rear Zoom (`main.js`):**
  - Replaces the static rear startup zoom with `applyRearDynamicZoom()` on boot, figure switch, and live sync so *Brüste* frames with generous margin (plus `breastSize` compensation), *Po* gets a light trim, and *Mann* stays untouched.

## v2.9.30 (02.01.2027)

### Deutsch
- **Rückseitendisplay-Feinschliff (`main.js`, `index.html`, `i18n.js`):**
  - **Automatisches Rauszoomen hinten:** Beim Start im Rückseitendisplay wird die Kamera automatisch leicht herausgezoomt (`zoomBy(0.84)`), damit die Figur im freien Bereich rechts neben den Linsen sauber Platz hat.
  - **Einmaliger Berechtigungs-Hinweis beim ersten Aktivieren:** Beim erstmaligen Einschalten des Rückseitendisplays erscheint ein kurzer Hinweis auf die 3 Berechtigungen (*Über anderen Apps einblenden*, *Fenster im Hintergrund öffnen*, *Autostart*) mit Direkt-Button **Zu den Optionen**, der direkt den *System*-Tab und den Bereich *Rückseitendisplay* öffnet.

### English
- **Rear Display Polish (`main.js`, `index.html`, `i18n.js`):**
  - **Automatic rear zoom-out:** Slightly zooms out on the rear display (`zoomBy(0.84)`) so the 3D figure frames cleanly beside the camera lenses.
  - **First-time permission prompt:** Shows a concise one-time prompt explaining the 3 required permissions with a **Go to options** button that opens *System → Rear Display*.

## v2.9.29 (02.01.2027)

### Deutsch
- **Sauberes Beenden des Rückseitendisplays (`RearDisplayActivity.java`, `RearKeeperService.java`):**
  - Beim Ausschalten des Rückseitendisplays (über den Button oben rechts, den Schalter unter *System* oder *Stoppen* in der Benachrichtigung) pausiert Booboink jetzt sofort WebView & Sensor, räumt die Sperrbildschirm-/Wachhalte-Flags auf, schiebt sein Fenster per `moveTaskToBack(true)` direkt in den Hintergrund und entfernt den Task per `finishAndRemoveTask()` vollständig von Display 1.
  - Das Bild bleibt hinten nicht mehr hängen, sondern gibt das Rückseitendisplay sofort wieder an die darunterliegende Standard-Anzeige oder deine aktive Rückdisplay-App frei.

### English
- **Clean Rear Display Teardown (`RearDisplayActivity.java`, `RearKeeperService.java`):**
  - Turning off the rear display (via the top-right toggle, the System switch, or the notification Stop action) now immediately pauses the WebView & accelerometer, clears lockscreen/keep-awake flags, yields focus with `moveTaskToBack(true)`, and removes the task via `finishAndRemoveTask()`.
  - Prevents a frozen frame on the rear screen and immediately hands control back to Xiaomi's default rear display or any active rear-display app underneath.

## v2.9.28 (02.01.2027)

### Deutsch
- **Fix „Kamerabereich aussparen“ auf dem Xiaomi-Rückseitendisplay (`RearDevice.java`, `RearDisplayActivity.java`):**
  - Da HyperOS `LAYOUT_IN_DISPLAY_CUTOUT_MODE_NEVER` im Vollbild auf dem Rückdisplay ignoriert, wird das Rückseiten-WebView jetzt in einem tiefschwarzen OLED-Container exakt um die echte Breite der linken Kamera-Linsenspalte (`RearDevice.cameraInsetPx()`, z. B. `296 px` auf Xiaomi 17/18 Pro & Pro Max) nach rechts eingerückt.
  - Das 3D-Modell zentriert sich dadurch automatisch vollständig im freien Sichtbereich rechts neben den Leica-Linsen — und beim Umschalten des Schalters **Kamerabereich aussparen** auf der Vorderseite wechselt das Rückdisplay sofort live zwischen ausgesparter Ansicht und randlosem Vollbild.

### English
- **Fix “Avoid camera cutout” on Xiaomi Rear Display (`RearDevice.java`, `RearDisplayActivity.java`):**
  - Because HyperOS ignores `LAYOUT_IN_DISPLAY_CUTOUT_MODE_NEVER` in fullscreen on the rear display, the rear WebView is now hosted inside a pure-black OLED `FrameLayout` with an exact left margin matching the camera lens column (`RearDevice.cameraInsetPx()`, e.g. `296 px` on Xiaomi 17/18 Pro & Pro Max).
  - The 3D model automatically frames and centers completely in the unobstructed area to the right of the lenses, and toggling **Avoid camera cutout** on the front screen updates the rear display live without reopening it.

## v2.9.27 (02.01.2027)

### Deutsch
- **Hotfix Startfehler (`main.js`):**
  - Behebt den `ReferenceError: syncXxxModeUI is not defined` beim App-Start auf Basis von `v2.9.26` (inkl. vollständigem Xiaomi-Rückseitendisplay-Modus), indem `setXxxModalOpen()`, `syncXxxModeUI()` sowie alle Event-Handler für den 18+-Altersbestätigungs-Dialog, die Escape- und die Android-Zurück-Taste sauber ergänzt wurden.

### English
- **Startup Hotfix (`main.js`):**
  - Fixed `ReferenceError: syncXxxModeUI is not defined` on startup based on `v2.9.26` (preserving full Xiaomi Rear Display support) by restoring `setXxxModalOpen()`, `syncXxxModeUI()`, and the 18+ confirmation dialog / Escape / Android back-button handlers.

## v2.9.26 (02.01.2027)

### Deutsch
- **Xiaomi 17 Pro / 17 Pro Max & 18 Pro / 18 Pro Max Rückseitendisplay-Modus (Android-APK, ohne ADB & Shizuku) (`RearDevice.java`, `RearBrain.java`, `RearKeeperService.java`, `RearDisplayActivity.java`, `MainActivity.java`, `AndroidManifest.xml`, `index.html`, `main.js`, `i18n.js`):**
  - **Automatische Geräte-Erkennung:** Erkennt Xiaomi 17 Pro, 17 Pro Max, 18 Pro und 18 Pro Max samt echtem Zweitdisplay automatisch — auf allen anderen Geräten, PCs und der Website bleiben die Bedienelemente vollständig unsichtbar.
  - **Abgespeckte 3D-Ansicht hinten mit Live-Bewegung & Touch:** Zeigt auf dem Rückdisplay nur das 3D-Modell mit animierter Szene (ohne HUD/Buttons, stumm geschaltet), reagiert über den eigenen Beschleunigungssensor live auf Wackeln, Schütteln und Tippen und pausiert Rendering & Sensor sofort beim Abdunkeln/Ausschalten zum Akkusparen.
  - **Vorderseite als Live-Fernbedienung:** Kompakter Rückdisplay-Button oben rechts plus eigener Bereich **Rückseitendisplay** unter **System** (inkl. *Kamera-Bereich aussparen*, *Rückdisplay anlassen*, *Bei Sperrbildschirm aktiv halten* und Schnelllinks zu den 3 HyperOS-Freigaben). Jede Änderung auf der Vorderseite (Outfit, Anime-Look, Größe, Szene, Figur) wird live ans Rückdisplay gespiegelt.
  - **Weiterhin sichtbar bei gesperrtem Display:** Dank `miui.rear.policy`, `FLAG_SHOW_WHEN_LOCKED` und dem Foreground-Keeper-Dienst bleibt Booboink auch nach dem Sperren des Hauptdisplays auf dem Rückseitendisplay aktiv (inkl. Benachrichtigungs-Aktionen *Xiaomi-Anzeige* & *Stoppen* sowie Hochwisch-Geste unten für die Xiaomi-Uhr).

### English
- **Xiaomi 17 Pro / 17 Pro Max & 18 Pro / 18 Pro Max Rear Display Support (Android APK, No ADB/Shizuku) (`RearDevice.java`, `RearBrain.java`, `RearKeeperService.java`, `RearDisplayActivity.java`, `MainActivity.java`, `AndroidManifest.xml`, `index.html`, `main.js`, `i18n.js`):**
  - **Automatic device detection:** Detects Xiaomi 17 Pro, 17 Pro Max, 18 Pro, and 18 Pro Max with their secondary rear display automatically; completely hidden on all other devices, PCs, and the website.
  - **Clean rear 3D view with live motion & touch:** Renders only the 3D model and backdrop on the rear screen (muted, zero HUD), responds live to shaking/tilting/touch via its dedicated accelerometer, and automatically pauses WebGL & sensors whenever the rear display turns off or dims.
  - **Front screen as live remote:** Compact top-right rear-display toggle plus a **Rear Display** panel under **System** (*Avoid camera cutout*, *Keep awake*, *Keep active while locked*, and direct links to the 3 HyperOS permission pages), syncing every outfit, Anime look, size, scene, and figure change live.
  - **Stays active when locked:** Uses `miui.rear.policy`, `FLAG_SHOW_WHEN_LOCKED`, and a lightweight foreground keeper service to reclaim the rear display over the lockscreen clock without ADB or Shizuku.

## v2.9.25 (02.01.2027)

### Deutsch
- **Optionaler 18+ / XXX-Modus mit Altersbestätigung (`settings.js`, `pickers.js`, `main.js`, `index.html`, `i18n.js`, `input.js`):**
  - **Standardmäßig deaktiviert:** Explizite Kleidungs-Optionen (**Ohne** oben & unten sowie **Cutout**) sind ab sofort standardmäßig ausgeblendet und nicht versehentlich auswählbar.
  - **Schalter unter System → Optionen:** Neuer Schalter **XXX-Modus (Ohne / Cutout) [18+]** mit sauberem Bestätigungs-Dialog (*„Bist du mindestens 18 Jahre alt?“*).
  - **Klare XXX-Kennzeichnung & sicheres Zurücksetzen:** Bei aktiviertem XXX-Modus werden die freigeschalteten Chips in der Auswahl mit einem **XXX**-Badge gekennzeichnet; wird der Schalter wieder ausgeschaltet, springen aktive explizite Schnitte sofort sauber zurück auf *Bikini*.

### English
- **Optional 18+ / XXX Mode with Age Verification (`settings.js`, `pickers.js`, `main.js`, `index.html`, `i18n.js`, `input.js`):**
  - **Off by default:** Explicit clothing options (**None** for top & bottom and **Cutout**) are now hidden by default so they cannot be triggered accidentally.
  - **Toggle under System → Options:** Added **XXX Mode (None / Cutout) [18+]** with a clean glassmorphic 18+ age confirmation dialog before unlocking.
  - **Clear XXX tags & instant safe reset:** Unlocked explicit options display a crisp **XXX** badge in the chip picker; turning XXX Mode off immediately resets any active explicit cut back to *Bikini*.

## v2.9.24 (02.01.2027)

### Deutsch
- **Anime-Look Fix für Unterbrust-Schatten beim Wackeln (`look.js`, `anatomy.js`):**
  - **Keine dunklen „Löcher“ mehr unter den Brüsten beim Hüpfen & Wackeln:** Blendet die dunkle Konturlinie auf nach unten gerichteten Unterbrust-Flächen (`geometryNormal.y < -0.32`) vollständig aus und hellt den Unterbrust-Schatten zu einem weichen, warmen Rosé-Pfirsich-Ton mit dezentem Brustkorb-Streulicht auf.
  - **Echter mitlaufender Anime-Schatten auf dem Brustkorb:** Nutzt das reale schattierte Diffuslicht (`reflectedLight.directDiffuse`, komplett ohne PBR-Ölglanz) für die 2-Ton-Cel-Stufe — dadurch werfen die Brüste auch im Anime-Modus einen weichen, dynamisch mitwackelnden Cel-Schatten auf den Brustkorb darunter, statt dunkel gegen hell abzukanten.
  - **Feinere Dekolleté- & Konturlinie:** Kalibriert die feine Anime-Mittelkontur exakt auf die realen AO-Werte des 3D-Modells und nutzt ein weicheres warmes Rosé-Braun als Linienfarbe.

### English
- **Anime Look Fix for Underboob Shading During Bounce (`look.js`, `anatomy.js`):**
  - **Eliminated dark “holes” underneath the breasts while bouncing:** Prevents silhouette ink from flooding downward-facing breast undersides (`geometryNormal.y < -0.32`) and lifts underside cel shading to a soft, warm rose-peach tone with subtle upward torso bounce light.
  - **Live moving anime cast shadow on the torso:** Drives the 2-tone cel field from real shadowed `reflectedLight.directDiffuse` (with zero PBR specular oil) so bouncing breasts cast a dynamic, cohesive anime cel-shadow onto the ribcage below.
  - **Refined cleavage & silhouette ink:** Calibrated the delicate anime cleavage line to the actual mesh AO range using a softer warm rose-terracotta ink tone.

## v2.9.23 (02.01.2027)

### Deutsch
- **Anime-Look Feinschliff (`look.js`, `anatomy.js`):**
  - **Ruhige 2D-Anime-Haut ohne Brustbein-Reflex & Seitenbalken:** Entfernt das breite Glanzband über dem oberen Brustkorb sowie die zu dicke dunkle Seitenkontur am Torso und ersetzt sie durch eine hellere, cremige 2-Ton-Cel-Haut, feine Anime-Konturlinien gezielt an den Brustkonturen und der Mitte (Dekolleté-Linie) sowie ein dezentes mattes Anime-Highlight ausschließlich auf der oberen Brustrundung.
  - **Sauberes Sunset/Ölglanz-Verhalten im Anime-Modus:** Dämpft den dunklen Bronze-Ölstich im Anime-Look und zeigt stattdessen feine, scharfkantige Anime-Glanzstreifen gezielt auf den Kurven.
  - **Gezeichnete Tusche-Ränder an X-Tape, Pasties & Kleidung (`animeEdgeInk`):** Alle Kleidungs-Säume und Ausschnitte (Bikini, X-Tape, Pasties, Cutouts, Träger) erhalten im Anime-Modus jetzt eine hauchdünne dunkle 2D-Konturlinie und scharfe 2-Ton-Cel-Schatten, sodass Outfits und Haut wie aus einem Guss wirken.

### English
- **Anime Look Visual Polish (`look.js`, `anatomy.js`):**
  - **Clean 2D anime skin without sternum glare or thick torso borders:** Removed the broad upper-chest reflection band and thick torso flank line, replacing them with a cleaner pastel 2-tone cel skin ramp, crisp thin ink outlines focused on the breast contours and cleavage valley, and a subtle matte anime highlight localized to the upper breast domes.
  - **Refined Sunset/Oil Glow in Anime mode:** Toned down bronze-orange tinting in Anime mode in favor of small, crisp stylized anime gloss slivers on the curves.
  - **Hand-drawn ink outlines on X-Tape, Pasties & outfits (`animeEdgeInk`):** Added razor-thin dark 2D pen borders along all garment hems and cutout edges (bikini, X-Tape, pasties, cutouts, straps) with clean 2-tone cel cloth shading so outfits blend seamlessly with the anime skin.

## v2.9.22 (02.01.2027)

### Deutsch
- **Überarbeiteter 2D-Anime-Look ohne Ölglanz (`look.js`, `anatomy.js`):**
  - **Echtes mattes 2D-Cel-Shading statt öligem Glanz:** Trennt den Anime-Shader komplett vom PBR-Glanzlicht und nutzt eine eigene gerichtete Anime-Lichtquelle mit gestochen scharfen 3-Stufen-Cel-Kanten, warmen rosé-pfirsichfarbenen Hautschatten, zartem Anime-Blush und einem dezenten matten Pastell-Highlight (glänzende Anime-Spiegelpunkte erscheinen nur noch, wenn *Wetlook* oder *Ölglanz* aktiv eingeschaltet sind).
  - **Seidig glatte 2D-Flächen & hauchdünne Ink-Konturen:** Blendet realistische Hautporen, Hautkörnung, braune AO-Schatten und Stoff-Mikrostruktur im Anime-Modus aus und ersetzt breite dunkle Ränder durch eine feine, bildschirmabhängige (`fwidth`) Tusche-Linie an den Konturen und Brustfalten.
  - **Kräftiger 2-Ton-Anime-Look für Kleidung & 3D-Details:** Outfits (X-Tape, Bikini, Schuluniform, Maid, Latex) erhalten kühle violett getönte Cel-Schatten, und 3D-Nippel sowie Hasen-/Teufelsschwanz passen sich exakt derselben Lichtkante an.

### English
- **Overhauled Matte 2D Anime Cel-Shading (`look.js`, `anatomy.js`):**
  - **True 2D illustration cel-shading without oily sheen:** Decoupled the Anime shader from PBR specular highlights, switching to a dedicated directional anime key light with razor-crisp 3-tone cel steps, warm rose-peach skin shadows, delicate anime curve blush, and a subtle matte pastel highlight band (glossy anime pills now appear only when *Wet Look* or *Oil Glow* is explicitly enabled).
  - **Silky-smooth 2D surfaces & crisp ink lineart:** Suppresses realistic skin pores, skin grain, muddy brown AO, and cloth micro-bumps in Anime mode, replacing blurry dark rims with screen-space (`fwidth`) razor-thin dark-rose ink outlines along silhouettes and creases.
  - **Vibrant 2-tone cel shading for outfits & 3D details:** Clothing gets crisp cool-violet anime fabric shadows, and 3D nipples plus Bunny/Devil tails share the exact same cel light terminator.

## v2.9.21 (02.01.2027)

### Deutsch
- **Hotfix Startfehler (`backgrounds.js`):**
  - Behebt den `SyntaxError: Unexpected token 'else'` beim Laden der 4 neuen animierten Japan-/Anime-Szenen (`classroom`, `onsen`, `shrine`, `cafe`), indem deren `else if`-Zweige in `paintAnimatedLayer()` sauber vor den abschließenden `else`-Fallback verschoben wurden.

### English
- **Startup Hotfix (`backgrounds.js`):**
  - Fixed `SyntaxError: Unexpected token 'else'` in `paintAnimatedLayer()` by placing the 4 new animated scene branches (`classroom`, `onsen`, `shrine`, `cafe`) cleanly before the final `else` fallback block.

## v2.9.20 (02.01.2027)

### Deutsch
- **Globaler Anime-Look (Cel-Shading) für die gesamte App (`look.js`, `anatomy.js`, `settings.js`, `main.js`, `screenshot.js`, `index.html`, `i18n.js`):**
  - Neuer 1-Klick-Umschalter **Darstellungs-Stil: Realistisch | Anime** direkt oben im **Outfit**-Tab.
  - Schaltet das komplette Aussehen (Haut, Kleidung, Muster, 3D-Details, Hasen-/Teufelsschwanz & Hintergrund-Kontrast) live ohne Neuladen in einen echten japanischen **Anime-/Cel-Shading-Look** um — mit glatter Anime-Haut, zartem Blush, warmen Cel-Schatten, typischem glänzendem Anime-Highlight, feiner Tusche-Außenkontur (Ink-Outline) und passenden PNG-Screenshots. Funktioniert mit jedem Outfit, Schnitt, Effekt (Wetlook, Ölglanz) und jeder Szene.
- **6 neue Schnell-Looks (insgesamt 14) & 5 neue Kostüm-Themen (`look.js`, `main.js`, `pickers.js`, `i18n.js`):**
  - Neu dabei: **Schuluniform** (*Navy-Karo + Klassenzimmer*), **Maid** (*Schwarz/Weiß Spitze + Maid Café*), **Onsen** (*Seigaiha Satin + Wetlook + Onsen*), **Miko** (*Weiß/Rot Satin + Schrein*), **Bunny** (*Schwarz/Weiß Latex + Hasenschwanz + Roter Club*) und **Sakura** (*Rosa Blüten + Sakura*). Alle 14 Schnell-Looks sitzen übersichtlich im scrollbaren 4er-Raster und synchronisieren **Saison / Kostüm**, Szene und Effekte vollständig.
- **4 neue animierte Japan-/Anime-Szenen (insgesamt 26 Hintergründe) (`backgrounds.js`, `i18n.js`):**
  - **Klassenzimmer** (*Golden-Hour-Fenster mit Sonnenstrahlen & schwebenden Blüten*), **Onsen** (*heißes Quellbad bei Nacht mit Papierlaterne & aufsteigendem Dampf*), **Schrein** (*rotes Torii-Tor in der Abenddämmerung mit Kirschblüten*) und **Maid Café** (*Pastell-Café mit Lichterketten & Bokeh*).

### English
- **Global Anime Cel-Shading Look (`look.js`, `anatomy.js`, `settings.js`, `main.js`, `screenshot.js`, `index.html`, `i18n.js`):**
  - New 1-tap **Visual Style: Realistic | Anime** switch at the top of the **Outfit** tab.
  - Live-transforms the entire look (skin, outfits, patterns, 3D details, tails & backdrop vibrancy) into crisp Japanese **Anime Cel-Shading** with smooth cel skin, subtle blush, warm rose cel shadows, glossy anime highlight pills, dark ink silhouette outlines, and matching PNG screenshots. Works with every outfit, cut, effect, and scene.
- **6 New Quick-Looks (14 Total) & 5 New Themes (`look.js`, `main.js`, `pickers.js`, `i18n.js`):**
  - Added **School Uniform**, **Maid Café**, **Onsen**, **Shrine Maiden**, **Bunny Girl**, and **Sakura** inside a compact scrollable 4-column grid, syncing theme, scene, and effects cleanly.
- **4 New Animated Japanese/Anime Scenes (26 Backdrops Total) (`backgrounds.js`, `i18n.js`):**
  - Added **Classroom** (golden-hour sunlit windows & drifting petals), **Onsen** (night hot-spring bath with lantern & rising steam), **Shrine** (vermilion Torii gate & sakura twilight), and **Maid Café** (pastel café with twinkling fairy lights).

## v2.9.19 (02.01.2027)

### Deutsch
- **Einheitliche Inspirations-Hinweise (`README.md`, `README.en.md`, `index.html`, `i18n.js`, `updater.js`):**
  - Nennt jetzt auch **mino-minomushi/NatuPy** (MIT License) für die übernommenen Physik-Konzepte direkt neben **0xMiraqle/MIRAVA** in beiden READMEs sowie im Bereich **Info & Lizenz** der App inkl. eigenem Link-Button (symmetrisches 2×2-Raster).

### English
- **Unified Inspiration Credits (`README.md`, `README.en.md`, `index.html`, `i18n.js`, `updater.js`):**
  - Added **mino-minomushi/NatuPy** (MIT License) for the inspired physics concepts right alongside **0xMiraqle/MIRAVA** in both READMEs and in the in-app **Info & License** section with a matching quick-link button (clean 2×2 grid).

## v2.9.18 (02.01.2027)

### Deutsch
- **Schnell-Looks & „Saison / Kostüm“ 100 % synchron (`look.js`, `main.js`, `pickers.js`, `i18n.js`):**
  - Jeder der 8 Schnell-Looks aktualisiert ab sofort direkt auch das Feld **Saison / Kostüm** (*Valentinstag*, *Disco*, *Sunset*, *Pool*, *Cyber Neon*, *Mitternacht*, *Safari*, *Leder / Lack*), sodass dort kein alter Eintrag (z. B. *Sommer* oder *Silvester*) mehr stehen bleibt.
  - **Keine hängenbleibenden Kostüm-Effekte mehr:** Alte Themen-Effekte (wie Sommer-Hautglanz, Weihnachts-Fellbesatz/Glöckchen oder Cyber-Neonrand) werden beim Wechsel auf einen Schnell-Look sofort sauber abgelöst — und umgekehrt setzt ein Wechsel über **Saison / Kostüm** Kontrast-Saum, Stoff-Glanz, Wetlook und Ölglanz wieder sauber auf das gewählte Thema zurück.

### English
- **Full Sync Between Quick-Looks & “Season / Costume” (`look.js`, `main.js`, `pickers.js`, `i18n.js`):**
  - Tapping any of the 8 Quick-Look presets now immediately updates the **Season / Costume** selector to its matching theme (*Valentine's Day*, *Disco*, *Sunset*, *Pool*, *Cyber Neon*, *Midnight*, *Safari*, *Leather / Latex*) instead of leaving the previous theme stuck.
  - **Clean theme transitions:** Prevents previous theme effects (such as Summer skin sheen, Christmas fur/bell trim, or Cyber neon rims) from leaking into Quick-Looks, and cleanly resets contrast trim, fabric shine, Wet Look, and Oil Glow when switching via **Season / Costume**.

## v2.9.17 (02.01.2027)

### Deutsch
- **Organischere Brust-Physik (`physics.js`, `shimmy.js`, `THIRD_PARTY_NOTICES.txt`):**
  - **Einseitige Haut- & Stoff-Zugbänder:** Ergänzt eine weiche, asymmetrische Zugband-Bremse mit Spannungsdämpfung (inspiriert von *NatuPy*, MIT-Lizenz), die sich dynamisch an den gewählten Kleidungs-Halt anpasst — freier und schwerer im Fallen, aber organisch abgefangen statt gummiartig zurückzuschnalzen, bei exakt unveränderter Ruhelage.
  - **Natürlichere Größen-Trägheit:** Schärfere Frequenz- und Dämpfungskurve über den gesamten Größenbereich (`35 %–175 %`), sodass kleine Größen knackiger reagieren und große Größen spürbar schwerer und tiefer nachschwingen.
  - **Fliehkraft & Coriolis beim Drehen/Tanzen:** `shimmy.js` liefert ab sofort zusätzlich die exakte Winkelgeschwindigkeit (`twist.omega`), sodass beim Schütteln und im Tanz-Modus eine leichte natürliche Auswärts-Fliehkraft und organische 8er-Bewegung entsteht.

### English
- **More Organic Breast Physics (`physics.js`, `shimmy.js`, `THIRD_PARTY_NOTICES.txt`):**
  - **One-sided skin & cloth straps:** Added smooth asymmetric tension straps with velocity-dependent strain damping (inspired by *NatuPy*, MIT License), adapting to outfit support for heavier natural drop and organic catch without rubbery rebound, keeping zero rest-position drift.
  - **Refined size inertia curve:** Steeper frequency and damping scaling across `35%–175%` so smaller sizes respond crisply while larger sizes carry heavier, deeper sway.
  - **Centrifugal & Coriolis rotational coupling:** `shimmy.js` now provides exact angular velocity (`twist.omega`) so shakes and Dance Mode produce subtle outward centrifugal pull and fluid figure-8 motion.

## v2.9.16 (02.01.2027)

### Deutsch
- **Exakte Zentrierung im Querformat & Vollbild-Icon-Fix (`index.html`, `main.js`):**
  - **Figuren-Buttons unten exakt mittig im Querformat:** `#bottom-bar` wird im Querformat direkt an `left: 50%` der echten Display-Mitte verankert (statt vom seitlichen Kamera-Punch-Hole nach rechts verschoben zu werden) — damit sitzen die unteren Umschalt-Buttons exakt mittig über der Fußzeile und auf gleicher Höhe mit den äußeren Leisten.
  - **Vollbild-Icon im Browser korrigiert:** Behebt die doppelte Anzeige von Ein-/Aus-Pfeilen im Browser-Vollbild-Button durch saubere CSS-Steuerung über `.is-fs` (funktioniert zuverlässig auf allen mobilen & Desktop-Browsern).
  - **Zusätzlicher Sicherheitsabstand im Browser-Hochformat:** Verfeinerte Kompakt-Breiten (`2.42rem` Buttons, `calc(100vw - 14.3rem)` Zähler-Limit) für noch mehr Luft zwischen `BOINKS` und `↓ Apps` auf schmalen Displays.

### English
- **Exact Landscape Centering & Fullscreen Icon Fix (`index.html`, `main.js`):**
  - **True 50vw bottom button centering in landscape:** Anchored `#bottom-bar` directly to `left: 50%` in landscape so asymmetric left/right camera cutouts never push the bottom figure buttons off-center relative to the footer or 3D model.
  - **Fixed Browser Fullscreen Icon:** Replaced SVG `.hidden` toggling with pure CSS `.is-fs` icon switching so enter/exit arrows never overlap simultaneously.
  - **Extra Portrait Top-Bar Clearance:** Slightly tightened mobile portrait top-bar sizing (`2.42rem` buttons, `calc(100vw - 14.3rem)` counter limit) for extra breathing room between `BOINKS` and the `Apps` download button.

## v2.9.15 (02.01.2027)

### Deutsch
- **Schnell-Looks mit passender Szene & sauberem Effekt-Reset (`look.js`, `main.js`):**
  - Jeder der 8 Schnell-Looks schaltet ab sofort direkt seine passende Hintergrund-Szene und passende Partikel-Stimmung mit (*Valentinstag → Valentinstag + Herzen*, *Disco → Festival + Konfetti*, *Sunset → Sunset + Ölglanz*, *Pool → Pool + Wetlook*, *Holo Cyber → Neon*, *Mitternacht → Nachtbrücke + Funken*, *Wild → Resort*, *Latex Noir → Roter Club*).
  - **Kein Hängenbleiben von Wetlook/Ölglanz mehr:** Beim Wechsel auf einen anderen Schnell-Look oder ein anderes Kostüm/Saison-Thema werden *Wetlook* und *Ölglanz* sauber zurückgesetzt statt hängen zu bleiben.
- **Website-Layout im Hoch- & Querformat gefixt (`index.html`):**
  - **Kein Überlappen mehr im Website-Header auf Handys (`max-width: 480px`):** Kompaktere obere Leiste (`↓ Apps`, Kamera, Vollbild, Zahnrad) und schlankere Zählerkarte, sodass `↓ Apps` nicht mehr über `BOINKS` rutscht.
  - **Mehr Luft über der Fußzeile im Querformat:** `#bottom-dock` sitzt im Vollbild-Querformat (`bottom: 2.25rem`) und im sehr flachen Browser-Querformat (`bottom: 2.05rem` / `#stage-actions` bei `4.40rem`) sauber getrennt über der Fußzeile ohne Überlappungen; zudem passt sich `#settings-sheet` im Querformat besser an die geringere Höhe an.
- **Übersetzungen komplett geprüft (Deutsch & Englisch) (`i18n.js`, `seasons.js`, `updater.js`, `pickers.js`, `main.js`, `index.html`):**
  - Alle 8 Schnell-Looks sind jetzt mehrsprachig, gängige kurze Begriffe bleiben im Deutschen erhalten (*Wetlook*, *Neon*, *Sunset*, *Camo*, *Underboob*, Original-Feiertage), holprige Mischformen wurden geglättet (*Ölglanz (Sonnenöl)*, *Material*, *Leberflecken*, *Federnd*, *Roter Club*, *Boxershorts*), und alle letzten deutschen Reste im englischen Modus (Saison-Zeiträume in `seasons.js`, Update-Buttons/Fehlermeldungen in `updater.js`, Picker-Schließen in `pickers.js`) wurden sauber übersetzt.

### English
- **Quick-Look Presets with Matching Scenes & Clean Effect Reset (`look.js`, `main.js`):**
  - Each of the 8 Quick-Look presets now switches directly to its matching animated background scene and particle mood while explicitly resetting *Wet Look* and *Oil Glow* when switching to another preset or theme so droplets/oil never stay stuck.
- **Website Mobile Portrait & Landscape Layout Fixes (`index.html`):**
  - Compacted top-bar buttons and counter card on mobile portrait (`max-width: 480px`) so the `Apps` download pill never overlaps the `BOINKS` counter.
  - Raised `#bottom-dock` cleanly above the 2-line footer in fullscreen landscape (`2.25rem`) and ultra-short browser landscape (`2.05rem` / `#stage-actions` at `4.40rem`) and optimized `#settings-sheet` vertical space in landscape.
- **Complete DE & EN Translation Audit (`i18n.js`, `seasons.js`, `updater.js`, `pickers.js`, `main.js`, `index.html`):**
  - Localized all 8 Quick-Look preset names, all seasonal/holiday date ranges in `seasons.js`, all update download/status labels in `updater.js`, and the inline picker close label in `pickers.js`, while refining German wording without bloated labels.

## v2.9.14 (02.01.2027)

### Deutsch
- **Querformat-Feinschliff für Figuren-Buttons & Saison-Plakette (`index.html`):**
  - **Figuren-Umschalter unten in einer sauberen Reihe:** Setzt die schwebende Hochformat-Positionierung der Figuren-Leiste im Querformat (`max-height: 560px`) zurück, sodass alle unteren Buttons auf einer gemeinsamen Linie zwischen Social-Links und Audio/Zoom-Leiste sitzen und das 3D-Modell komplett frei bleibt.
  - **Überlappungsfreier Zähler- & Saison-Stack (`#top-left-stack`):** Zählerkarte und Saison-Plakette teilen sich jetzt einen gemeinsamen Flex-Container oben links — egal ob im Online-Modus (mit `ONLINE · GLOBAL`-Badge), im Offline-Modus, im Hoch- oder Querformat oder bei ausgeblendetem Zähler, die Saison-Plakette sitzt immer sauber direkt darunter. Zudem greift die kompakte Zahlengröße im Querformat nun korrekt auf die Zählerwerte.

### English
- **Landscape Polish for Figure Controls & Seasonal Ribbon (`index.html`):**
  - **Single-row bottom dock in landscape:** Resets the stacked portrait bar positioning inside landscape (`max-height: 560px`) so the figure switch buttons sit cleanly centered in the single bottom row between social links and audio/zoom controls, leaving the 3D model unobstructed.
  - **Overlap-free top-left HUD stack (`#top-left-stack`):** Grouped the counter card and seasonal ribbon into a flex column so the ribbon always sits cleanly beneath the counter card regardless of Online (`ONLINE · GLOBAL` badge) vs. Offline mode, portrait vs. landscape, or hidden counters, and fixed compact counter digit sizing in landscape.

## v2.9.13 (02.01.2027)

### Deutsch
- **Weichere, natürlichere Studio-Schatten (`stage.js`):**
  - Wechsel auf `THREE.PCFSoftShadowMap` mit feiner abgestimmter Schatten-Intensität (`0.54`), größerem Weichzeichner-Radius (`6`) und optimiertem Bias, sodass die Schatten unter den Brüsten und Bikini-Trägern (Hauptlicht von oben links) deutlich weicher und natürlicher auslaufen.
- **Vollbild-Button für Browser (`index.html`, `main.js`, `i18n.js`, `input.js`):**
  - Neuer kompakter Vollbild-Umschalter direkt neben dem Kamera-Symbol in der oberen Leiste (erscheint automatisch im mobilen & Desktop-Browser, bleibt in der nativen Android-App ausgeblendet).
- **Optimierter Querformat-/Breitbild-Modus auf Handys (`index.html`):**
  - Komplett aufgeräumtes Layout beim Kippen des Smartphones (sowohl in der App als auch im mobilen Browser mit Adressleiste): kompakte Ecken-Steuerung, Figuren-Umschalter sauber am unteren Rand statt über dem 3D-Modell, keine Überlappungen mehr zwischen Rennleiste, Saison-Plakette, FPS, Social-Icons und Aktions-Buttons.

### English
- **Softer, More Natural Studio Shadows (`stage.js`):**
  - Switched to `THREE.PCFSoftShadowMap` with refined shadow intensity (`0.54`), wider softness radius (`6`), and tuned bias so shadows cast from the top-left key light blend smoothly and naturally.
- **Browser Fullscreen Toggle (`index.html`, `main.js`, `i18n.js`, `input.js`):**
  - Added a compact fullscreen toggle button next to the camera button in the top bar for mobile and desktop browsers (automatically hidden inside the native Android app).
- **Optimized Mobile Landscape Layout (`index.html`):**
  - Clean, overlap-free landscape layout when rotating phones in both the native app and mobile browsers: compact corner controls, figure switcher anchored cleanly at the bottom instead of covering the 3D model, and zero collisions between HUD elements.

## v2.9.12 (02.01.2027)

### Deutsch
- **Kompakterer oberer Display-Abstand auf Mobilgeräten (`MainActivity.java`, `index.html`):**
  - Reduziert den zusätzlichen Sicherheits-Puffer oberhalb von Zählerkarte, Buttons, Saison-Plakette und Bannern von `+10 px` (Minimum `24–28 px`) auf kompakte **`+2 px`** (Minimum **`14 px`**) unterhalb der dynamisch erkannten Kamera-Aussparung (Punch-Hole / Notch). Dadurch rutscht die gesamte obere HUD-Leiste sauber nach oben und nutzt die Displayfläche besser aus, bleibt aber auf allen Geräten frei von der Frontkamera und abgerundeten Display-Ecken.

### English
- **Tighter Top Display Spacing on Mobile (`MainActivity.java`, `index.html`):**
  - Reduced the extra top safe-area padding above the HUD counters, action buttons, seasonal ribbon, and banners from `+10 px` (min `24–28 px`) to a crisp **`+2 px`** (min **`14 px`**) below the dynamically detected display cutout (punch-hole / notch), reclaiming top screen space while staying clear of front cameras and rounded corners across all devices.

## v2.9.11 (02.01.2027)

### Deutsch
- **Kompakterer Website-Download-Hub & echte Release-Dateiprüfung (`updater.js`, `index.html`, `i18n.js`):**
  - **Deutlich kompakteres Layout ohne abgeschnittene Namen:** Schlanke 2-Zeilen-Kacheln mit Dateigröße direkt rechts neben dem Plattformnamen (`Android`, `Windows`, `macOS`, `Linux`, `Hybrid PC`, `Docker`) und sauber platziertem *Dein Gerät*-Badge in der Unterzeile (kein `Androi...` mehr auf schmalen Handys) sowie kompakterem iOS- und Fußzeilen-Bereich.
  - **Nur wirklich vorhandene Release-Dateien anklickbar:** Prüft die tatsächlichen Assets des aktuellsten GitHub-Releases live (10-Minuten-Cache + Abgleich beim Öffnen). Wurde eine Plattform in einem Release übersprungen oder fehlt eine Datei, wird sie ausgegraut als *Nicht im Release* ohne Download-Link angezeigt; ebenso erscheint *Webserver (.zip)* nur dann, wenn die Datei tatsächlich im Release vorhanden ist.

### English
- **More Compact Website Download Hub & Live Release Asset Verification (`updater.js`, `index.html`, `i18n.js`):**
  - **Tighter mobile-friendly layout without truncated labels:** Compact 2-line platform tiles displaying the file size next to clean short names (`Android`, `Windows`, `macOS`, `Linux`, `Hybrid PC`, `Docker`) with the *Your Device* tag cleanly placed on the second line, plus a slimmer iOS tip and footer row.
  - **Verified release files only:** Checks the actual assets attached to the latest GitHub Release (10-minute cache + refresh on open). Skipped or missing platform builds are shown dimmed as *Not in release* with no broken download link, and the *Webserver (.zip)* button only appears when present in the release.

## v2.9.10 (02.01.2027)

### Deutsch
- **Realistische Nippel-Kontur durch Kleidung (`look.js`, `shaders.js`, `modes.js`, `settings.js`, `main.js`, `index.html`, `i18n.js`):**
  - **Hybride 3D-Stoffwölbung & Per-Pixel-Feinrelief:** Der Bikini-/Cup-Stoff wölbt sich jetzt physikalisch sauber vor dem Bone-Skinning in einer abgerundeten Super-Gauß-Kuppelform über die Brustspitze — synchron zur gesamten Brustphysik, inklusive weichem Stoffspannungs-Verlauf, feiner Basis-Schattierung und Glanzlicht.
  - **Passend zu Größe, Länge, Material & Schnitt:** Reagiert live auf **Nippel-Größe** (*Klein / Mittel / Groß*), **Nippel-Länge** (*Flach / Kurz / Mittel / Lang*), **Brustgröße** (`35 %–175 %`), **Wet Look** sowie das gewählte Material (konturierter bei *Latex / Satin / Holo*, ausgewogen bei *Stoff*, weicher bei *Samt*, dezent bei *X-Tape / Pasties*, sauber über den 3D-Nippeln gewölbt bei *Spitze / Netz*, automatisch aus bei *Cutout*). Funktioniert im Studio-Modus und in den 8 Effekt-Ansichten.
  - **Optional schaltbar:** Standardmäßig aktiv und jederzeit unter **Körper → Brust-Details → Nippel durch Kleidung** ein- oder ausschaltbar.

### English
- **Realistic Visible Nipples Through Clothing (`look.js`, `shaders.js`, `modes.js`, `settings.js`, `main.js`, `index.html`, `i18n.js`):**
  - **Hybrid 3D Vertex Tenting & Per-Pixel Relief:** Breast cups now gently tent over the nipple apex pre-skinning using a smooth rounded Super-Gaussian dome profile, moving, bouncing, and casting shadows 100% synced with breast physics alongside subtle fabric tension shading.
  - **Responsive to Size, Length, Material & Cut:** Dynamically adapts to **Nipple Size** (*Small / Medium / Large*), **Nipple Length** (*Flat / Short / Medium / Long*), **Breast Size** (`35%–175%`), **Wet Look**, and finish/cut (sharper on *Latex / Satin / Holo*, balanced on *Fabric*, softer on *Velvet*, subtle under *X-Tape / Pasties*, cleanly draped over 3D nipples on *Lace / Fishnet*, disabled inside *Cutout*). Works across Studio and all 8 shader filter views.
  - **Toggleable:** Enabled by default and toggleable under *Body → Chest Details → Visible Nipples Through Clothing*.

## v2.9.9 (02.01.2027)

### Deutsch
- **Interne Physik-, Geometrie- & Kamera-Kalibrierung konsolidiert (`shared.js`, `stage.js`, `morph.js`, `physics.js`, `shimmy.js`, `updater.js`):**
  - Zentrale, kompakt gepackte Kalibrierungstabellen für Feder-Physik, anatomisches Morphing, Beleuchtung und Bewegungsprofile für konsistentes Verhalten über Web, Android und Desktop.

### English
- **Consolidated Internal Physics, Geometry & Camera Calibration (`shared.js`, `stage.js`, `morph.js`, `physics.js`, `shimmy.js`, `updater.js`):**
  - Unified compact calibration lookup tables for soft-body springs, anatomical morphing, lighting, and idle/dance motion profiles across Web, Android, and Desktop builds.

## v2.9.8 (02.01.2027)

### Deutsch
- **PNG-Metadaten & Build-Integrität (`screenshot.js`, `stage.js`, `booboink.py`, `MainActivity.java`):**
  - Exportierte PNG-Screenshots enthalten ab sofort standardkonforme PNG-`tEXt`-Metadaten (*Software, Author, Source, URL, Copyright*) sowie eine nahtlose Build-Zuordnung über Web, Desktop und Android hinweg — ohne sichtbare Änderungen an der Oberfläche oder der Bildqualität.

### English
- **PNG Metadata & Build Integrity (`screenshot.js`, `stage.js`, `booboink.py`, `MainActivity.java`):**
  - Exported PNG screenshots now include standards-compliant PNG `tEXt` metadata (*Software, Author, Source, URL, Copyright*) alongside consistent cross-platform build metadata across Web, Desktop, and Android with zero visual or performance impact.

## v2.9.7 (02.01.2027)

### Deutsch
- **Minimalistisches Screenshot-Signatur & automatischer Bildzuschnitt (`screenshot.js`, `backgrounds.js`):**
  - **Kein Kasten & keine Icons mehr:** Ersetzt die bisherigen Glas-Plaketten durch reine, großzügig skalierte, zentrierte Typografie im Stil der App-Fußzeile — oben groß **`Booboink`** samt aktuellem Saison-/Szenen-Titel, unten klar lesbar **`booboink.micv389.de`**, **`Booboink · micv389 · v2.9.7`** und **`Fork von SlimeCodex/Booboink (MIT)`**.
  - **Intelligenter Zuschnitt (Smart Crop):** Schneidet große leere Bereiche oben und unten auf hohen Smartphone-Bildschirmen (sowie breite Ränder auf Ultrawide-Monitoren) anhand der exakten 3D-Figurgröße sauber zu einem ausgewogenen, teilfertigen Bildformat zu und rendert den aktuellen animierten Hintergrund nativ in voller Schärfe.

### English
- **Minimalist Screenshot signature & Smart Auto-Crop (`screenshot.js`, `backgrounds.js`):**
  - **Box-free & icon-free typography:** Replaced boxed signature plaques with clean, generously scaled centered typography matching the app footer — bold **`Booboink`** with active season/scene subtitle at the top, and **`booboink.micv389.de`**, **`Booboink · micv389 · v2.9.7`**, and **`Fork of SlimeCodex/Booboink (MIT)`** at the bottom.
  - **Smart Auto-Crop:** Automatically trims excessive empty top/bottom space on tall phone screens (and ultrawide margins on desktop) around the exact 3D model bounds while rendering the current animated backdrop cleanly at native resolution.

## v2.9.6 (02.01.2027)

### Deutsch
- **READMEs komplett aktualisiert (`README.md`, `README.en.md`):**
  - Alle Funktionsangaben, Zähler und Badges auf den Stand von `v2.9.x` gebracht (22 animierte Hintergründe, 29 Kostüme, 20 Schnitte, 26 Muster, 8 Finishes, 7 3D-Saison-Partikeleffekte + Teufelsschwanz, 120-BPM-Tanz-Melodie, Wet Look / Oil Glow, PNG-Screenshots mit Signatur, Desktop-Seitenleiste, 24h-Länder-Rennen, Website-Download-Hub, Live-Demo-Link sowie transparentes Android-Badge `8.0+ (API 26 · Target 35)`) und veraltete Hinweise entfernt.
- **Neue 3D-Vorschaubilder & Banner (`assets/banner-booboink*.png`, `assets/preview-booboink*.png`):**
  - Komplett neu gestaltete deutsche und englische Banner sowie Desktop-+Android-Vorschaubilder mit direkt aus den echten `.glb`-Modellen gerenderten 3D-Ansichten, angedockter Desktop-Seitenleiste, Glas-Auswahlmenüs, 24h-Rennleiste und aktuellem HUD.

### English
- **Fully Updated Documentation (`README.md`, `README.en.md`):**
  - Updated all feature counts, sections, and badges to `v2.9.x` (22 animated backdrops, 29 costumes, 20 cuts, 26 patterns, 8 finishes, 7 3D seasonal effects + Devil Tail, 120 BPM dance melody, Wet Look / Oil Glow, signatureed PNG screenshots, desktop sidebar, 24h Country Race, Website Download Hub, live demo badge, and clear `Android 8.0+ (API 26 · Target 35)` badge) and removed obsolete references.
- **Brand-New Real 3D Showcase Banners & Previews (`assets/banner-booboink*.png`, `assets/preview-booboink*.png`):**
  - Replaced all four DE/EN hero banners and Desktop + Android preview graphics with fresh showcase renders featuring the actual `.glb` 3D models, docked desktop sidebar, glass chip pickers, 24h race bar, and current HUD.

## v2.9.5 (01.01.2027)

### Deutsch
- **Screenshot-Button repariert (`main.js`, `MainActivity.java`):**
  - Behob einen Tippfehler beim Aufruf des Screenshot-Handlers (`optionLabel` statt `optLabel`), wodurch das Antippen des Kamera-Symbols auf Android, Desktop und Webserver ab sofort wieder sofort auslöst und das Bild inkl. Signatur speichert.
  - Optimierter Android-MediaStore-Export (`IS_PENDING`-Freigabe nach Schreibabschluss), damit gespeicherte Screenshots in der Galerie sofort vollständig sichtbar sind.

### English
- **Fixed Screenshot Capture (`main.js`, `MainActivity.java`):**
  - Fixed a typo in the screenshot click handler (`optionLabel` instead of `optLabel`) that prevented the camera button from triggering captures across Android, Desktop, and Web.
  - Hardened Android MediaStore PNG export using `IS_PENDING` atomic publishing so captured images appear immediately in the system gallery.

## v2.9.4 (01.01.2027)

### Deutsch
- **Kritischer Start-Fix (`anatomy.js`):** Behob einen `SyntaxError: Invalid or unexpected token` in `createDevilTailMaterial()` (zwei nicht maskierte Zeilenumbrüche in den GLSL-Ersetzungsstrings seit `v2.9.0`), sodass die App auf Android, Desktop und Webserver wieder sofort fehlerfrei startet.

### English
- **Critical Startup Fix (`anatomy.js`):** Fixed an `Uncaught SyntaxError: Invalid or unexpected token` in `createDevilTailMaterial()` caused by two unescaped newlines inside GLSL shader replacement strings introduced in `v2.9.0`, restoring instant clean startup across Android, Desktop, and Web.

## v2.9.3 (01.01.2027)

### Deutsch
- **Kompakter Multi-Plattform-Download-Hub auf der Website (`updater.js`, `index.html`, `i18n.js`, `input.js`):**
  - Neuer kompakter **`Apps`**-Button in der oberen rechten Leiste (ausschließlich auf der gehosteten Website sichtbar, wo der Online-/Offline-Switch ausgeblendet ist) sowie ein schlanker, ausblendbarer Hinweis für Mobil- & PC-Apps.
  - Öffnet eine übersichtliche, 2-spaltige Glas-Übersicht (auch dauerhaft im *System*-Tab) mit **1-Klick-Direktdownloads** zu den aktuellen Dateien für **Android (`.apk`)**, **Windows (`.exe`)**, **macOS (`.zip`)**, **Linux (`.tar.gz`)**, **Hybrid PC (`.zip`)**, **Docker (`.zip`)** und **Webserver (`.zip`)** samt Live-Dateigröße aus dem neuesten GitHub-Release, Hervorhebung des eigenen Geräts (*Dein Gerät*) und iOS-PWA-Hinweis.

### English
- **Compact Multi-Platform Download Hub on Hosted Website (`updater.js`, `index.html`, `i18n.js`, `input.js`):**
  - Added a sleek **`Apps`** button in the top-right bar (visible exclusively on the hosted web edition) alongside a compact dismissible banner.
  - Opens a tidy 2-column glass hub (also embedded in the *System* tab) with **1-click direct file downloads** for **Android (`.apk`)**, **Windows (`.exe`)**, **macOS (`.zip`)**, **Linux (`.tar.gz`)**, **Hybrid PC (`.zip`)**, **Docker (`.zip`)**, and **Webserver (`.zip`)** with live file sizes pulled from the latest GitHub Release, automatic highlight for the visitor's platform, and an iOS home-screen tip.

## v2.9.2 (01.01.2027)

### Deutsch
- **Website-Download-Hinweis für Mobil & Desktop (`updater.js`, `index.html`, `i18n.js`, `input.js`):**
  - Erkennt auf der gehosteten Website (`booboink.micv389.de`) automatisch das Betriebssystem des Besuchers (Android, iOS, Windows, macOS, Linux) und zeigt einen dezenten, ausblendbaren Glas-Hinweis mit direktem Link zum passenden App-/Software-Download (14 Tage Merkfunktion beim Schließen).
  - Ergänzt im System-Tab der Website zusätzlich eine kompakte Box **App & Desktop-Software** mit direktem Download-Link (in der Android-App und den Desktop-Builds komplett ausgeblendet).
- **Ausbalanciertes Signatur oben & unten im Screenshot (`screenshot.js`):**
  - Ergänzt am oberen Bildrand jedes Screenshots eine schlanke, zentrierte Glas-Kopfzeile mit aktivem Saison-/Szenen-Titel und Datum (`BOOBOINK · SILVESTER · FEUERWERK | 01.01.2027`), passend zur unteren Creator- & Website-Plakette (`booboink.micv389.de`, `by micv389`, GitHub & X).

### English
- **Website App & Desktop Download Banner (`updater.js`, `index.html`, `i18n.js`, `input.js`):**
  - Automatically detects the visitor's OS (Android, iOS, Windows, macOS, Linux) on the hosted web edition and displays a subtle, dismissible glass banner (14-day cooldown) plus a permanent *App & Desktop Software* card in the System tab pointing to the matching standalone builds (hidden inside native Android/Desktop apps).
- **Balanced Top & Bottom Screenshot signatures (`screenshot.js`):**
  - Added a sleek centered glass header pill at the top of captured PNGs showing the active season/scene title and date alongside the bottom creator and website plaque (`booboink.micv389.de`, `by micv389`, GitHub & X).

## v2.9.1 (01.01.2027)

### Deutsch
- **Edles Glas-Signatur für PNG-Screenshots (`screenshot.js`, `settings.js`, `main.js`, `index.html`, `i18n.js`):**
  - Fügt am unteren Bildrand jedes gespeicherten Screenshots eine halbtransparente, kontrastreiche Glas-Infoleiste ein — mit gezeichnetem Booboink-Icon, App-Version, aktiver Saison/Szene sowie **`booboink.micv389.de`**, **`by micv389`**, **`github.com/micv389`** und **`x.com/micv389`**.
  - Skaliert sauber und proportional auf Hochformat-Smartphones bis 4K-Monitoren (mit weicher unterer Vignette für perfekte Lesbarkeit auch auf hellen Szenen).
  - Standardmäßig aktiv und optional im System-Tab unter **Optionen → Screenshot-Signatur** ein-/ausschaltbar.

### English
- **Sleek Glassmorphic signature Bar for PNG Screenshots (`screenshot.js`, `settings.js`, `main.js`, `index.html`, `i18n.js`):**
  - Adds a clean translucent glass footer plaque to captured PNGs featuring the Booboink emblem, live app version, active season/scene, **`booboink.micv389.de`**, and creator links (**`by micv389`**, **`github.com/micv389`**, **`x.com/micv389`**).
  - Scales proportionally from portrait phones to 4K monitors with a subtle bottom vignette for crisp legibility over bright scenes.
  - Enabled by default and toggleable under *System → Options → Screenshot signature*.

## v2.9.0 (01.01.2027)

### Deutsch
- **12 neue Saison-Hintergründe & Live-Animation für alle 22 Szenen (`backgrounds.js`, `look.js`, `main.js`):**
  - Neue atmosphärische Hintergründe passend zum Jahreskalender: *Feuerwerk* (Silvester / 4th of July / Bastille Day), *Weihnachten*, *Nordlichter* (Winter), *Valentinstag*, *Frühling*, *Sakura*, *Herbstwald*, *Halloween*, *Lichterfest* (Lunar New Year / Diwali), *Festival* (Karneval / Pride / Flower Power), *Wiesn* (Oktoberfest) und *Smaragd* (St. Patrick's Day).
  - Bei aktiver **Kalender-Automatik** wechseln Hintergrund und passender Saison-Effekt ab sofort automatisch mit der Saison.
  - **Sanfte Live-Animation:** Alle Szenen-Hintergründe sind jetzt per Offscreen-Basis-Cache flüssig und stromsparend animiert (Feuerwerks-Bursts, fließende Nordlichter, schwebende Herzen/Laternen/Blüten/Blätter, schwenkende Spotlights, Wasser-Kaustiken, funkelnde Sterne — optional unter *Szene → Animierte Hintergründe* schaltbar).
- **120-BPM-Tanz-Melodie (`sound.js`, `main.js`):**
  - Aktiviert man den **Tanz-Modus (120 BPM)** bei eingeschaltetem Ton, spielt ein 100 % lokal über Web Audio generierter Nu-Disco-/Pop-Groove (Kick, Clap, Hi-Hat, Oktav-Bassline & Synth-Melodie) exakt im 120-BPM-Takt mit und pausiert sauber beim Stummschalten oder im Hintergrund.
- **Neue 3D-Saison-Effekte & Zubehör (`effects.js`, `anatomy.js`, `pickers.js`):**
  - **7 neue 3D-Partikeleffekte** im Vordergrund (*Gold-Funken, Konfetti, Herzen, Blütenblätter, Herbstlaub, Kleeblätter, Fledermäuse*), die sanft auf Schütteln & Wackeln reagieren und sich automatisch an die Grafikstufe anpassen.
  - **Neues 3D-Zubehör:** Animierter, glänzender **3D-Teufelsschwanz** (automatisch zu Halloween, jederzeit im Tab *Szene* schaltbar).
- **Hautfarb-Fix bei Grafikstufe „Niedrig“ (`stage.js`, `i18n.js`):**
  - Behält die vorgebackene PBR-Studio-Umgebung (`RoomEnvironment`) jetzt auch auf *Niedrig* bei — dadurch bleibt die Hautfarbe auf allen 5 Qualitätsstufen zu 100 % identisch (kein dunkles/rotstichiges Umspringen mehr).
- **Aufgeräumter System-Tab (`index.html`, `updater.js`):**
  - Entfernt das unnötige *Privat-Repo Token*-Feld aus den Einstellungen (Repo ist öffentlich).
  - Der Bereich **Online & 24h-Länder-Rennen / Server** ist jetzt kompakt einklappbar inkl. Live-Status in der Kopfzeile.

### English
- **12 New Seasonal Backdrops & Live Animation Across All 22 Scenes (`backgrounds.js`, `look.js`, `main.js`):**
  - Added 12 seasonal backdrops (*Fireworks, Christmas, Northern Lights, Valentine, Spring, Sakura, Autumn Forest, Halloween, Lanterns, Festival, Oktoberfest, Emerald*) automatically synced whenever Calendar Auto is active.
  - Added smooth, battery-friendly offscreen-cached 2D animation to every scenic backdrop (firework bursts, flowing aurora, rising hearts/lanterns, drifting petals/leaves, sweeping spotlights, aquatic caustics, twinkling stars; toggleable under *Scene*).
- **Synchronized 120 BPM Dance Mode Melody (`sound.js`, `main.js`):**
  - Enabling **Dance Mode (120 BPM)** with sound active now plays an offline Web Audio Nu-Disco/Pop synth groove locked to the 120 BPM beat (auto-mutes with sound toggle or backgrounded tab).
- **New 3D Seasonal Effects & Accessories (`effects.js`, `anatomy.js`, `pickers.js`):**
  - Added **7 jiggle-reactive 3D foreground particle effects** (*Gold Sparkles, Confetti, Hearts, Blossom Petals, Autumn Leaves, Clovers, Bats*) plus an animated glossy **3D Devil Tail** accessory for Halloween.
- **Fixed Skin Color Shift on "Low" Graphics Quality (`stage.js`, `i18n.js`):**
  - Kept the pre-baked PBR `RoomEnvironment` active on *Low* quality so skin tone and fabric highlights stay 100% color-consistent across all 5 quality levels.
- **Cleaner System Tab (`index.html`, `updater.js`):**
  - Removed the obsolete *Private Repo Token* field and made the **Online & 24h Country Race / Server** section cleanly collapsible with a live status summary.

## v2.8.10 (01.01.2027)

### Deutsch
- **Realistischere 3D-Stoff-Proportionen & sanftere Größen-Skalierung:**
  - Ersetzt die zu runde, kugelförmige vordere Stoff-Wölbung durch eine natürlich langgezogene, dezenter proportionierte 3D-Kontur mit glattem Übergang vom unteren Bauchansatz bis zum Schritt.
  - Zurückhaltendere, stimmige Standardgröße (`100 %`) sowie harmonischere Abstufung von `40 %` (flach & sportlich) bis `185 %` (spürbar voller ohne unnatürliches Ausbeulen) samt nachjustierten Bewegungs-Ankern.

### English
- **More Realistic 3D Garment Proportions & Smoother Size Scaling:**
  - Replaced the overly round front cloth contour with a naturally elongated, smoothly draped 3D silhouette transitioning seamlessly from the lower abdomen into the pouch.
  - More understated, natural default sizing (`100%`) and well-proportioned progression from `40%` (sleek minimal) to `185%` (fuller without unnatural ballooning) with re-aligned motion anchors.

## v2.8.9 (01.01.2027)

### Deutsch
- **Großbildschirm- & Desktop-Modus (`index.html`, `stage.js`, `main.js`, `screenshot.js`):**
  - **Angedockte Seitenleiste rechts neben der 3D-Ansicht (`>= 1024 px`):** Das Einstellungsmenü öffnet sich auf Monitoren über die volle Höhe am rechten Rand ohne dunklen Sperr-Hintergrund — die 3D-Figur gleitet automatisch sauber in die Mitte des linken Sichtfelds (`camera.setViewOffset` inkl. exaktem Raycasting & Rand-Vignette) und bleibt während des Anpassens voll interaktiv.
  - **Proportionale Skalierung für große Monitore:** Stufenweise vergrößerte Basis-Skalierung für Laptops (`17 px`), Full-HD (`18,5 px`), WQHD (`20,5 px`) und 4K (`22 px`), großzügigere 3D-Darstellung auf breiten Bildschirmen (`desktopFill: 0,90`), zentrierte Maximalbreiten für Rennleiste und unteres Dock sowie Maus-Hover-Effekte.
  - **Desktop-Tastenkürzel & zentrierte Screenshots:** `S` öffnet/schließt die Seitenleiste, `Esc` schließt sie, `Leertaste` löst *Hüpfen* aus; Screenshots zentrieren die Figur automatisch auch bei geöffneter Seitenleiste.

### English
- **Large Monitor & Desktop Studio Layout (`index.html`, `stage.js`, `main.js`, `screenshot.js`):**
  - **Right-Docked Side Panel (`>= 1024px`):** Opens full-height on the right without a blocking backdrop while smoothly shifting the 3D camera (`camera.setViewOffset` with aligned raycasting & edge fade) and left-stage HUD into the center of the remaining viewport for live side-by-side interaction.
  - **Proportional Big-Screen Scaling:** Stepped root scaling across Laptop (`17px`), Full-HD (`18.5px`), WQHD (`20.5px`), and 4K (`22px`) monitors, larger 3D desktop framing (`0.90`), bounded widths for race track and bottom dock, and crisp mouse hover feedback.
  - **Desktop Shortcuts & Centered Captures:** `S` toggles Settings, `Esc` closes it, `Space` hops; PNG screenshots automatically center the figure even while the sidebar is open.

## v2.8.8 (01.01.2027)

### Deutsch
- **Update- & Screenshot-Banner sauber positioniert (`index.html`):**
  - Verschiebt `#update-toast` und `#snap-toast` sauber unterhalb von Zählerkarte und Saison-Plakette (`+8,15 rem`, bzw. `+3,9 rem` bei ausgeblendeten Zählern), sodass das Update-Banner nichts mehr überlappt und beim Öffnen der Einstellungen automatisch ausgeblendet wird.

### English
- **Clean Positioning for Update & Screenshot Toasts (`index.html`):**
  - Positioned `#update-toast` and `#snap-toast` cleanly below the counter card and season badge (`+8.15rem`, or `+3.9rem` when counters are hidden) with automatic hiding while Settings is open so banners never overlap HUD elements.

## v2.8.7 (01.01.2027)

### Deutsch
- **Unteres Dock sauber getrennt (`index.html`):** Explizite Spalten- und Flex-Ausrichtung im unteren Bedienbereich sorgt dafür, dass die Social-Links (*X, GitHub, Buy Me a Coffee*) immer links und die Schnellsteuerung (*Ton, Zoom − / +*) immer ganz rechts liegen — auch bei zweizeiliger Umschalt-Leiste.
- **MIRAVA-Inspiration ergänzt (`index.html`, `i18n.js`, `updater.js`, `README.md`, `README.en.md`, `THIRD_PARTY_NOTICES.txt`):** Verweist in *Info & Lizenz*, den READMEs und den Drittanbieter-Hinweisen sauber mit direktem Link auf [0xMiraqle/MIRAVA](https://github.com/0xMiraqle/MIRAVA) als Inspiration für ausgewählte UI- und Feature-Ideen.

### English
- **Clean Left/Right Split in Bottom Dock (`index.html`):** Fixed grid/flex alignment in `#bottom-dock` so social links (*X, GitHub, Buy Me a Coffee*) stay anchored to the left edge and quick controls (*Sound, Zoom − / +*) stay anchored to the right edge across all layouts.
- **MIRAVA Inspiration Credit (`index.html`, `i18n.js`, `updater.js`, `README.md`, `README.en.md`, `THIRD_PARTY_NOTICES.txt`):** Added clear credit and direct link to [0xMiraqle/MIRAVA](https://github.com/0xMiraqle/MIRAVA) in *Info & License*, READMEs, and third-party notices.

## v2.8.6 (01.01.2027)

### Deutsch
- **Vollständige 3D-Anatomie- & Stoff-Überarbeitung (SDF + Surface Nets, `figures.js`):**
  - Komplett neu aufgebautes, 48 cm hohes 3D-Körper-SDF mit realistischer unterer Bauch-/Hüft-Kontur, getrennt ausgeformten 3D-Oberschenkeln (echter offener Bein-Spalt ohne verbindende Hautwand) sowie echter 5-Tap-Umgebungsverdeckung (AO).
  - Nahtlos rund um beide Beine anliegende 3D-Hosen-Geometrie mit sauber geclippten Säumen, passender Ziernaht- und Kontrast-Saum-Unterstützung sowie erweitertem Kamera-Ausschnitt (`fade: 0,228`), sodass oberer Bauch und Beinansatz vollständig sichtbar bleiben.

### English
- **Complete 3D Anatomy & Garment Rebuild (SDF + Surface Nets, `figures.js`):**
  - Rebuilt procedural 3D body using a full 48 cm analytical SDF with sculpted lower abdomen, iliac contour, genuinely separated 3D thighs (real open thigh gap), and 5-tap ambient occlusion.
  - True 3D tubular garment mesh with exact edge-clipped hems, full stitched-hem and contrast-trim shader support, and expanded camera framing (`fade: 0.228`) so torso and upper legs stay clearly visible.

## v2.8.5 (01.01.2027)

### Deutsch
- **Wet Look natürlich & edel feinjustiert (`look.js`):**
  - Deutlich reduzierte, organische Tropfendichte (~75 % weniger Tropfen) mit glatter Halbkugel-Wölbung statt grobem Griesel-Bump (`0,00042` statt `0,00145`).
  - Glasklare, transparente Wasserperlen ohne milchig-weiße Flecken im Schatten: Der feine Lichtreflex erscheint jetzt gezielt nur auf lichtzugewandten Rundungen, kombiniert mit frischem, leicht feuchtem Tau-Schimmer (`clearcoat: 0,34`) und gemächlich abperlenden Spuren — klar getrennt vom warm-goldenen, komplett glatten **Oil Glow**.

### English
- **Refined, Natural Wet Look (`look.js`):**
  - Reduced droplet density by ~75% with smooth spherical micro-dome relief (`0.00042` instead of `0.00145`) to remove visual grit.
  - Crystal-clear translucent water beads with light-gated pinpoint glints (no pale dots in shadowed areas), gentle slow-gliding trails, and a fresh dewy sheen (`clearcoat: 0.34`) clearly distinct from warm, completely smooth **Oil Glow**.

## v2.8.4 (01.01.2027)

### Deutsch
- **Eigene Glas-Auswahlmenüs statt nativer Vollbild-Dropdowns (`pickers.js`, `index.html`, `main.js`):**
  - Alle Auswahlfelder (*Saison/Kostüm, Brüste-Kleidung, Po-Kleidung, Stoff-Muster, Stoff-Finish, Effekt-Filter*) öffnen auf Android & Mobilgeräten kein graues Vollbild-Systemmenü mehr, sondern ein kompaktes, exakt zum App-Design passendes Glas-Chip-Panel direkt innerhalb der Einstellungen.
  - **Sofortige 1-Tipp-Live-Vorschau:** Durch Tippen auf die kompakten Pill-Chips (inkl. kleiner Farb-/Muster-Vorschaupunkte für Saisons, Muster, Finishes und Filter) siehst du jede Änderung live am 3D-Modell, ohne das Menü nach jedem Klick neu öffnen zu müssen.

### English
- **Custom Glassmorphic Inline Chip Pickers Replacing Fullscreen Native Dropdowns (`pickers.js`, `index.html`, `main.js`):**
  - Replaced all native OS `<select>` modals (*Theme, Cuts, Pattern, Finish, Shader Look*) with compact inline glassmorphic pill-chip trays matching the Booboink UI, complete with visual preview dots for themes, patterns, finishes, and filters.
  - **Instant 1-Tap Live Switching:** Tap through options directly inside the compact drawer while watching live 3D updates behind the translucent settings sheet.

## v2.8.3 (01.01.2027)

### Deutsch
- **Übersetzungs-Fix im System-Tab (`main.js`):** Korrigierte i18n-Schlüssel (`countsLocalSummary` statt `countsSaved`), sodass unter *Gespeicherter Zählerstand* wieder sauber „Lokal gespeichert: X Boinks · Y Wackler“ angezeigt wird.
- **Klar unterscheidbarer Wet Look vs. Oil Glow (`look.js`):**
  - **Wet Look:** Kühle, leicht feuchte Haut mit deutlich sichtbaren, plastischen 3D-Wassertropfen (dunkler Brechungsrand, heller Lichtreflex-Punkt, starke Tropfen-Normalmap) und langsam herablaufenden Wasser-Spuren.
  - **Oil Glow:** Komplett tropfenfreier, seidenweicher Sonnenöl-Hochglanz mit warmem Bronze-Gold-Ton und breiten Studio-Spiegelungen (`clearcoat: 0,90`) über die gesamte Haut.

### English
- **Localization Fix in System Tab (`main.js`):** Fixed mismatched i18n keys (`countsLocalSummary` instead of `countsSaved`) so the saved counter summary displays properly again.
- **Clearly Distinct Wet Look vs. Oil Glow (`look.js`):**
  - **Wet Look:** Cool damp skin with crisp 3D spherical water beads (refractive dark rims, bright specular glints, high droplet normal relief) and slowly sliding vertical drip trails.
  - **Oil Glow:** Completely smooth, droplet-free liquid-bronze satin oil finish with warm golden sheen and wide high-gloss studio highlights (`clearcoat: 0.90`).

## v2.8.2 (01.01.2027)

### Deutsch
- **Bikini-Träger, Mittelband, Seitenbänder & Schleifen wiederhergestellt (`look.js`):**
  - Behobener GLSL-Shader-Fehler in `FX_TRIM_CORD` (nicht deklariertes `fibre` im Kordel-Shader führte zum Ausblenden aller Träger, Bänder und Schleifen) — alle Halterungen oben, in der Mitte, seitlich und am Po sitzen jetzt wieder gestochen scharf inkl. Kontrast-Farbunterstützung.
- **Saubere Rand-Ausblendung & Schatten-Fix (`look.js`, `stage.js`, `backgrounds.js`, `figures.js`):**
  - Behebt die harte rechteckige Kante und Rand-Schatten oben/unten/seitlich auf Hintergrund-Szenen sowie bei großen Brustgrößen: Der Rand-Fade blendet jetzt immer vollständig auf `0 %` aus, bleibt strikt innerhalb der Torso-Grenzen (unabhängig vom Kamera-Zoom/Skalierungsfaktor) und erhält größere Brüste komplett scharf.
  - Vergrößertes Schatten-Frustum (`SHADOW.reach = 0,32`) sowie weichgezeichnete Bokeh-Verläufe für *Sunset* und *Nachtbrücke* ohne harte Balken hinter dem Modell.
- **Direkt erreichbare Hauptbildschirm-Steuerung & aufgeräumte Bedienung (`index.html`, `main.js`, `i18n.js`):**
  - **Kalender-Automatik auf der Hauptseite:** Die Saison-Plakette oben links unter dem Zähler ist jetzt direkt antippbar, um die Automatik jederzeit mit einem Tipp ein- oder auszuschalten (und liegt zusätzlich ganz oben im *Outfit*-Tab).
  - **Hüpfen, Schütteln & Tanz direkt auf der Hauptseite:** Als dezente schwebende Buttons am rechten Bildschirmrand platziert, damit die volle 3D-Animation ohne verdeckendes Menü sichtbar bleibt.
  - **Physik-Stil & Bewegung** stehen jetzt ganz oben im *Körper*-Tab; beim Öffnen der Einstellungen blenden die unteren HUD-Elemente sauber aus, sodass bei `0 %` Transparenz nichts mehr kollidiert.

### English
- **Restored All Bikini Straps, Center Tie, Side Bands & Bows (`look.js`):**
  - Fixed a GLSL compilation error in `FX_TRIM_CORD` (`fibre` undefined in cord shaders) that hid all neck straps, center ties, side bands, and rear bows across the models; contrast trim coloring now works cleanly on every cord.
- **Seamless Edge Feathering & Shadow Fix (`look.js`, `stage.js`, `backgrounds.js`, `figures.js`):**
  - Eliminated hard rectangular torso cutout edges and edge shadow artifacts on scenic backgrounds and large sizes by always fading edges cleanly to zero alpha strictly inside the mesh borders, expanding the shadow frustum (`0.32`), and softening *Sunset* and *Night Bridge* backdrops.
- **Direct Main-Screen Controls & Cleaner Settings Overlay (`index.html`, `main.js`, `i18n.js`):**
  - Made the top-left seasonal badge directly tappable to toggle Calendar Auto on/off from the main screen (also moved to the top of the *Outfit* tab).
  - Moved **Hop**, **Shake**, and **Dance (120 BPM)** to subtle floating buttons on the right edge of the main screen so animations play unobstructed; moved **Physics Style** to the top of the *Body* tab and auto-hid lower HUD elements while Settings is open.

## v2.8.1 (01.01.2027)

### Deutsch
- **Android-Build-Fix (`MainActivity.java`):** Fehlendes `import android.os.Environment;` für den nativen Screenshot-Galerie-Export ergänzt.

### English
- **Android Build Fix (`MainActivity.java`):** Added missing `import android.os.Environment;` required for native MediaStore screenshot export.

## v2.8.0 (01.01.2027)

### Deutsch
- **4-Tab-Einstellungen mit visuellen Vorschaukarten (`index.html`, `main.js`, `i18n.js`):**
  - Kompakt gegliedert in **Outfit**, **Körper**, **Szene** und **System** samt durchgängiger Fenster-Transparenz-Leiste am oberen Rand.
  - **8 visuelle Schnell-Looks:** *Valentine, Disco, Sunset, Poolside, Holo Cyber, Midnight, Wild* und *Latex Noir* mit direkter Muster-Vorschau.
- **10 prozedurale Hintergrund-Szenen (`backgrounds.js`, `stage.js`, `look.js`):**
  - *Studio, Strand, Sunset, Pool, Neon-City, Red Club, Nachtbrücke, Schlafzimmer, Nebula* und *Resort* inkl. Live-Miniaturvorschau und automatisch angepasstem 3D-Key-/Rim-Licht.
- **Direkter Screenshot-Export (`screenshot.js`, `MainActivity.java`):**
  - Neuer Kamera-Button oben rechts im HUD: erstellt ohne laufenden GPU-Overhead ein scharfes Komposit-PNG aus Hintergrund + 3D-Szene mit Auslöser-Blitz — direkter Download im Browser/PC und nativer Galerie-Export (`Pictures/Booboink` via MediaStore) in der Android-App.
- **Detailreichere Outfits, Haut & Bewegung (`look.js`, `shimmy.js`, `physics.js`):**
  - **Neue Muster & Finishes:** *Pailletten*, *Sunset-Ombré*, *Schachbrett*, *Kirschen*, *Holo*-Finish, separater **Kontrast-Saum & Bänder**-Farbwähler sowie Live-**Stoff-Glanz**-Regler.
  - **Haut-Details (Live ohne Shader-Ruckler):** Regler für **Poren-Detail**, **Sommersprossen** und **Leberflecke** sowie **Wet Look** (animierte Wassertropfen + Nassglanz) und **Oil Glow**.
  - **Lebendige Bewegung:** Sanfte **Atmung**, **Tanz-Modus (120 BPM)** sowie direkte **Hüpfen**- und **Schütteln**-Buttons.
- **5-Stufen Grafik- & Leistungssteuerung (`stage.js`, `physics.js`, `main.js`):**
  - Wählbar unter *System*: **Auto**, **Niedrig** (`0,75×`, ohne Schatten/Umgebung, `120 Hz` Physik), **Mittel** (`1,0×`, ohne Schatten, `150 Hz`), **Hoch** (`1,5×`, `1024 px` Schatten, `240 Hz`) und **Ultra** (`2,0×` HiDPI, `2048 px` Schatten) plus automatische Render-Pause in Hintergrund-Tabs.
- **Buy Me a Coffee Support-Link (`index.html`, `main.js`):**
  - Neuer Kaffeetassen-Button links im unteren Dock neben X und GitHub (`buymeacoffee.com/micv389`, inkl. nativem Öffnen in der Android-App).

### English
- **4-Tab Visual Settings UI (`index.html`, `main.js`, `i18n.js`):**
  - Organized into **Outfit**, **Body**, **Scene**, and **System** tabs with a persistent top window-opacity strip and **8 visual Quick-Look preset cards**.
- **10 Procedural Scenic Backgrounds (`backgrounds.js`, `stage.js`, `look.js`):**
  - *Studio, Beach, Sunset, Pool, Neon City, Red Club, Night Bridge, Bedroom, Nebula*, and *Resort* with live miniature preview canvases and synchronized 3D key/rim lighting.
- **One-Tap PNG Screenshot (`screenshot.js`, `MainActivity.java`):**
  - Camera button in the top-right HUD captures a crisp composite PNG (backdrop + 3D frame) with shutter flash — direct download on Web/Desktop and native MediaStore gallery export (`Pictures/Booboink`) on Android.
- **Upgraded Outfits, Skin Micro-Details & Motion (`look.js`, `shimmy.js`, `physics.js`):**
  - Added *Sequins*, *Sunset Ombré*, *Checker*, *Cherry* patterns, *Holo* iridescent finish, selectable **Contrast Trim & Straps** color, live **Fabric Shine**, **Pores / Freckles / Beauty Marks** sliders, **Wet Look** droplets, **Oil Glow**, **Breathing**, **120 BPM Dance Mode**, and **Hop / Shake** action buttons.
- **5-Tier Graphics & Performance Scaling (`stage.js`, `physics.js`, `main.js`):**
  - Selectable **Auto / Low / Medium / High / Ultra** quality presets scaling pixel ratio, shadow map resolution, PBR environment, and physics substeps, plus automatic idle pause when backgrounded.
- **Support Link (`index.html`, `main.js`):**
  - Added a Buy Me a Coffee button (`buymeacoffee.com/micv389`) alongside X and GitHub in the bottom dock.

## v2.7.7 (01.01.2027)

### Deutsch
- **Maßgeschneiderte Bikini-Passform, straffe Bänder & vollere Oberbrust über alle Größen (`morph.js`, `physics.js`):**
  - **5-Stufen-Anatomie-SDF (`35 %`, `68 %`, `100 %`, `138 %`, `175 %`):** Auch große Größen werden jetzt über das exakte `body.py`-SDF mit vollerer oberer Brustrundung (*Ausschnitt weiter oben*) statt reinem Durchhängen aufgebaut — weiche Übergänge ohne Kanten und mit neu berechneter echter Umgebungsverdeckung (AO) ohne Geister-Schatten.
  - **Größenangepasste Bikini-Cups (`cup_left`, `cup_right`):** Cups skalieren jetzt proportional mit der Brustgröße (kleiner & passgenau bei `35 %`, großzügig & bedeckend bei `175 %`) unter Erhalt aller originalen Raffungen und Säume.
  - **Straff neu gelegte Träger & Bänder (`ties`, `bands`):** Nackenträger, Mittelband und Seitenbänder werden über den exakten `bikini.py`-Taut-Solver direkt an die neuen Cup-Ecken angebunden und über die jeweilige Brustoberfläche gespannt — kein Einsinken in die Haut bei `175 %` und kein Abstehen bei `35 %`.
- **Po-Verkleinerung (`50 % – 95 %`) geglättet (`physics.js`):**
  - Korrigierte `rearSizeParams` entfernen die horizontale Einbuchtung bei kleinen Po-Größen (`50 %`) für eine glatte, straffe Form samt sauber anliegendem Bikini.

### English
- **Tailored Bikini Fit, Taut Straps & Fuller Upper Bust Across All Sizes (`morph.js`, `physics.js`):**
  - **Full 5-Stop `body.py` SDF (`35%`, `68%`, `100%`, `138%`, `175%`):** Large sizes now use the analytical `body.py` SDF with fuller, rounder upper cleavage instead of bottom-heavy sag, paired with recomputed true per-vertex occlusion AO.
  - **Proportionally Tailored Cups & Taut Re-Laid Straps (`ties`, `bands`):** Triangle cups scale proportionally with breast size while preserving gathers/hems, and neck straps, center tie, and side bands are re-laid tautly from the exact morphed cup corners over the target SDF so they never clip at `175%` or float at `35%`.
- **Smoothed Small Booty Scaling (`physics.js`):**
  - Tuned `rearSizeParams` below `100%` to eliminate the horizontal dimple at `50%` while keeping bikini fit clean across `50% – 165%`.

## v2.7.6 (01.01.2027)

### Deutsch
- **High-Concurrency Performance-Upgrade für Online-Server & 24h-Rennen (`race.php`, `race.js`, `.htaccess`, `booboink.py`):**
  - **SQLite im WAL-Modus (`race.php`):** Nutzt auf Webservern automatisch SQLite mit `journal_mode = WAL` (`race.sqlite`, null Konfiguration) für hunderte parallele Lesezugriffe ohne Lock-Stau und sichere `BEGIN IMMEDIATE`-Schreibtransaktionen — inklusive automatischer einmaliger Übernahme bestehender Werte aus `race_data.json`.
  - **Gehärteter atomarer JSON-Fallback:** Falls `pdo_sqlite` nicht verfügbar ist, schreibt das Backend über eine separate Lock-Datei (`race.lock`) atomar via `.tmp` + `rename()`, lagert Rate-Limits in `race_rates.json` aus und bedient `GET`-Abfragen lock-frei über einen 2-Sekunden-Snapshot (`race_public.json`). `.htaccess` sperrt alle Datenbank-, Cache- und Lock-Dateien vor direktem Browser-Zugriff.
  - **`ETag` / `304 Not Modified`:** Unveränderte Stände beantworten `race.php` und `booboink.py` ohne JSON-Neuberechnung und ohne unnötigen DOM-Neuaufbau (via `If-None-Match` bzw. preflight-freiem `?etag=`-Parameter bei Cross-Origin-Apps).
  - **Smartes Batching, adaptives Polling & Backoff (`race.js`):** Sammelt lokale Deltas über 3,8 Sekunden (sofortige lokale Anzeige, über 60 % weniger Schreiblast), pollt adaptiv mit zufälligem Jitter (`13,5 s` aktiv → `38 s` nach 60 s Inaktivität), setzt den Timer nach jedem `POST` zurück und drosselt bei `429`/`503` automatisch per exponentiellem Backoff (`Retry-After`).

### English
- **High-Concurrency Performance Upgrade for Online Server & 24h Race (`race.php`, `race.js`, `.htaccess`, `booboink.py`):**
  - **Automatic SQLite WAL Backend (`race.php`):** Uses SQLite in `WAL` mode (`race.sqlite`, zero setup) for parallel lock-free reads and safe `BEGIN IMMEDIATE` writes, automatically migrating existing counters from `race_data.json` on first run.
  - **Hardened Atomic JSON Fallback:** Falls back cleanly to atomic `.tmp` + `rename()` writes with dedicated lock (`race.lock`), separated rate-limit store (`race_rates.json`), and a 2-second lock-free public read snapshot (`race_public.json`); `.htaccess` blocks direct HTTP access to all data/lock/SQLite files.
  - **`ETag` / `304 Not Modified`:** Skips redundant JSON serialization and DOM rebuilds when totals are unchanged (using `If-None-Match` on same-origin and preflight-free `?etag=` on cross-origin clients).
  - **Smart Batching, Adaptive Polling & Backoff (`race.js`):** Batches deltas every 3.8s (~60% fewer writes), adapts polling with jitter (`13.5s` active -> `38s` idle), resets poll timer after every `POST`, and applies exponential backoff respecting `Retry-After` on `429`/`503`.

## v2.7.5 (01.01.2027)

### Deutsch
- **3D-Stoffdraperie, Clipping-Schutz & weichere Stoffbewegung (`physics.js`, `figures.js`):**
  - Nahtlos verschweißte 3D-Stoffgeometrie ohne getrennte Nahtkanten und mit gleichmäßigem radialem Abstand rund um Hüften und Oberschenkel — verhindert zuverlässig jedes Durchscheinen oder Clipping der Haut bei starken Bewegungen.
  - Natürlicher, weich fallender Stoff-Sitz statt hautenger Konturierung sowie ruhigere, gekoppelte Gewichts- und Schwingphysik direkt durch den Stoff.

### English
- **Natural 3D Cloth Draping, Anti-Clipping & Smooth Fabric Motion (`physics.js`, `figures.js`):**
  - Unified seamless welded 3D garment surface with uniform radial clearance across front and flanks, completely preventing skin poke-through during vigorous dragging or shaking.
  - Soft, naturally draped cloth contour with smoother, well-damped internal weight motion visible through the fabric.

## v2.7.4 (01.01.2027)

### Deutsch
- **Brustgrößen-Skalierung komplett überarbeitet — Hybrid aus nativer Bone-Skalierung & exakter `body.py`-SDF-Geometrie (`morph.js`, `physics.js`, `main.js`):**
  - **Größer (`100 % – 175 %`):** Nutzt wieder die weiche, nahtlose GPU-Bone-Skalierung aus `v2.3.0` — garantiert runde, volle 3D-Formen nach allen Seiten ohne Kanten, ohne Quetschfalten im Dekolleté und ohne Absätze am oberen Ansatz (inkl. sanft mitziehender Kamera/Vignette).
  - **Kleiner (`35 % – 99 %`):** Projiziert `body`, Bikini-Cups und Träger zweistufig (`68 %` & `35 %`) exakt auf das analytische `body.py`-SDF mit kleinerer Brustgeometrie und neu berechneter echter Per-Vertex-Umgebungsverdeckung (AO) — komplett ohne Doppel-Falte unter dem Bikini, ohne harte Kanten oben und mit perfekt bündig sitzender Kleidung.

### English
- **Overhauled Breast Resizing — Hybrid Native Bone Scaling & Exact `body.py` SDF Projection (`morph.js`, `physics.js`, `main.js`):**
  - **Larger sizes (`100% – 175%`):** Restored the smooth native GPU bone scaling from `v2.3.0` for natural, round, volumetric growth across all axes with zero upper-chest ridges or cleavage pinching, paired with gentle automatic camera framing.
  - **Smaller sizes (`35% – 99%`):** Two-stage exact `body.py` SDF surface projection (`68%` & `35%`) with recomputed per-vertex occlusion AO across skin, cups, bands, and ties — completely eliminating under-cup folds, upper ledges, and dark crease artifacts.

## v2.7.3 (01.01.2027)

### Deutsch
- **Brustfalten-Anker bei kleinen Größen (`morph.js`):**
  - Verankert die vertikale 3D-Verkleinerung (`35 % – 95 %`) direkt an der Unterbrustfalte (`cy = -0,042 m`), sodass Bikini-Cups bei sehr kleinen Größen bündig an der Falte sitzen bleiben und kein Hautwulst mehr unter dem Cup hervorschaut — bei 0 invertierten Körper-Dreiecken und weicher, runder Form in allen Ansichten.

### English
- **Inframammary Crease Anchor for Small Sizes (`morph.js`):**
  - Anchored vertical contraction (`35% – 95%`) near the inframammary crease (`cy = -0.042 m`) so bikini cups remain flush with the lower fold without leaving exposed skin below the cup rim, preserving smooth round 3D proportions with zero inverted body triangles.

## v2.7.2 (01.01.2027)

### Deutsch
- **Echte volumetrische 3D-Brustgrößen-Skalierung (`morph.js`, `look.js`, `stage.js`, `physics.js`, `main.js`):**
  - **Komplett neu berechnet über das echte 3D-Brustwand-SDF:** Ersetzt die alte Z-Achsen-Verzerrung durch eine echte, gleichmäßige 3D-Volumenskalierung in **Breite (inkl. seitlicher Rundung/Sideboob), Höhe und Tiefe gleichzeitig**.
  - **Natürlich bei Groß (`105 % – 175 %`):** Statt spitzer Kegel nach vorne wächst die gesamte Brust voll, rund und proportional nach außen, unten und vorne — inkl. sanfter Kamera-/Vignetten-Anpassung (`stage.js`), damit auch große Größen vollständig im Bild bleiben.
  - **Natürlich bei Klein (`35 % – 95 %`):** Statt flachgedrückter Formen mit Dellen an der Außenseite schrumpfen Brust, Bikini-Cups und Träger gleichmäßig in allen 3 Dimensionen zu einer runden, straffen kleinen Form; der eingebrannte Falten- und Dekolleté-Schatten wird weich aufgehellt (`look.js`).

### English
- **True 3D Volumetric Breast Size Morphing (`morph.js`, `look.js`, `stage.js`, `physics.js`, `main.js`):**
  - Replaced the previous Z-axis projection warp with a true isotropic 3D volumetric scale based on the exact 3D ribcage wall SDF from `body.py` — scaling width (including outer fullness), height, and depth proportionally together.
  - Large sizes (`105% – 175%`) grow round and full without pointy cones, with automatic gentle camera/vignette framing (`stage.js`); small sizes (`35% – 95%`) shrink proportionally without flat areas, side dents, or phantom crease shadows (`look.js`).

## v2.7.1 (01.01.2027)

### Deutsch
- **Webserver-Caching & Modul-Loader gehärtet (`index.html`, `.htaccess`, `physics.js`):**
  - Alle 33 JavaScript-Module sind jetzt vollständig mit Versionierungs-Parametern (`?v=21`) in der `importmap` hinterlegt und `.htaccess` setzt `Cache-Control: no-cache, must-revalidate` für `.js`-Dateien — verhindert veraltete Browser-Cache-Stände nach Webserver-Updates.
- **Sitzungsbasierte Web-Optionen & 3D-/Physik-Feinschliff (`settings.js`, `physics.js`, `input.js`, `figures.js`):**
  - Erweiterte Web-Optionen laufen auf öffentlichen Webservern jetzt strikt pro Browser-Sitzung (`sessionStorage`) und werden beim Schließen des Tabs automatisch zurückgesetzt.
  - Verbesserte geschlossene 3D-Geometrie und Stoff-Draperie ohne Lücken bei starkem Ziehen, optimierte Pendel-Physik und genaueres Soft-Poke-Raycasting.

### English
- **Hardened Webserver Caching & Module Loading (`index.html`, `.htaccess`, `physics.js`):**
  - Added all 33 JS modules with cache-busting query versions (`?v=21`) to the import map and switched `.htaccess` JS headers to `no-cache, must-revalidate` so updates take effect immediately without stale browser caches.
- **Session-Scoped Web State & 3D/Physics Polish (`settings.js`, `physics.js`, `input.js`, `figures.js`):**
  - Session-isolated state via `sessionStorage` on public web hosts plus improved closed 3D mesh draping, tear-free perimeter weight locking, refined pendulum physics, and accurate soft-poke raycasting.

## v2.7.0 (01.01.2027)

### Deutsch
- **Interaktive 24h-Länder-Rennleiste überarbeitet (`race.js`, `index.html`):**
  - Kein fest eingeblendeter Kasten mehr über der Figur: unten läuft eine saubere, punktproportionale Flaggen-Rennstrecke bis zur Zielflagge mit Countdown.
  - Ein Tipp (oder Hover am PC) auf beliebige Länderflaggen öffnet ein kompaktes Tooltip direkt über der Flagge mit Rang, Ländernamen, aktuellem Punktestand und Abstand zum nächsten Platz.
- **Automatische Spracherkennung ohne manuelle Umschalter (`settings.js`, `i18n.js`, `main.js`, `index.html`):**
  - Erkennt automatisch Deutsch für deutschsprachige Systeme (Deutschland, Österreich, Schweiz u. a., `de-*`) und schaltet weltweit ansonsten auf Englisch — die manuellen Sprach-Buttons auf dem Hauptbildschirm und in den Einstellungen wurden entfernt.
- **Neues unteres HUD-Layout, Social-Buttons & dauerhafter System-Hinweis (`index.html`, `hud.js`, `main.js`, `input.js`):**
  - **Zentrierte untere Leiste:** Links dezente runde Glas-Buttons zu **X (`x.com/micv389`)** und **GitHub (`github.com/micv389`)**, exakt in der Mitte der Figuren-Umschalter (**Po / Brüste** bzw. **Booty / Boobies**) und rechts **Ton**, **Zoom −** und **Zoom +**.
  - **Dauerhafter, systemabhängiger Hinweis:** Der Hinweis-Text sitzt jetzt sauber mit freiem Abstand zwischen Rennleiste und unterer Button-Zeile ohne Quetschen und passt sich automatisch an Handy, Tablet oder Desktop-Maus an.
- **Automatisches Saison-Banner oben links (`index.html`, `main.js`):**
  - Zeigt unter den Zählern dezent als schräges Banner an, welches Saison-/Feiertagsthema gerade über die Kalender-Automatik aktiv ist (wird bei manueller Themenwahl automatisch ausgeblendet).

### English
- **Redesigned Interactive 24h Country Race Track (`race.js`, `index.html`):**
  - Removed the permanently overlapping left score card in favor of a clean, score-proportional horizontal flag track toward the checkered finish flag & countdown.
  - Tapping (or hovering on desktop) any flag reveals a compact glass tooltip directly above that flag with rank, country name, live score, and gap to the next rank.
- **Automatic Language Detection (`settings.js`, `i18n.js`, `main.js`, `index.html`):**
  - Automatically serves German for German-language devices/browsers (Germany, Austria, Switzerland, etc.) and English everywhere else, removing the manual language toggles from both the HUD and Settings.
- **Unified Bottom HUD Dock, Social Buttons & Persistent System-Aware Hint (`index.html`, `hud.js`, `main.js`, `input.js`):**
  - Single bottom control dock with subtle **X** & **GitHub** buttons on the left, centered figure switcher in the middle, and **Sound / Zoom `−` / `+`** on the right.
  - Device-aware hint text stays cleanly visible in its own lane between the race track and bottom dock with zero overlap.
- **Automatic Seasonal Ribbon Badge (`index.html`, `main.js`):**
  - Displays a subtle angled ribbon below the counters indicating the active calendar-automatic season/holiday theme (automatically hidden when using a manual theme).

## v2.6.1 (01.01.2027)

### Deutsch
- **Öffentlicher Webserver aufgeräumt (`updater.js`, `settings.js`, `totals.js`, `main.js`, `index.html`):**
  - **Kein Update-Check mehr im öffentlichen Webserver-Betrieb:** Auf öffentlich gehosteten Websites (z. B. `booboink.micv389.de`) werden GitHub-Update-Prüfung, Update-Banner, Zahnrad-Punkt, APK-Download-Button und das Privat-Repo-Token-Feld vollständig ausgeblendet und nicht mehr ausgeführt.
  - **Schlankere Web-Oberfläche:** Online-/Offline-Umschalter, Server-URL-Feld, `ONLINE · GLOBAL`-Badge und der lokale Offline-Zähler-Reset-Block erscheinen nur noch in den Apps (Android, Desktop, Docker/LAN); im öffentlichen Webserver läuft das globale Zählen + 24h-Rennen nahtlos im Hintergrund.

### English
- **Public Webserver Cleanup (`updater.js`, `settings.js`, `totals.js`, `main.js`, `index.html`):**
  - **Disabled update checker on public webservers:** When served from a public web host, the GitHub update check, update toast, gear indicator dot, APK download prompt, and private-repo token UI are completely hidden and skipped.
  - **Cleaner web UI:** Online/Offline toggle, custom server URL, and local counter reset block are shown only in standalone/app environments (Android, Desktop, Docker/LAN), while public web visitors get a clean automatic online experience.

## v2.6.0 (01.01.2027)

### Deutsch
- **Vollständige Zweisprachigkeit Deutsch / Englisch ohne Sprachmix (`i18n.js`, `index.html`, `main.js`, `totals.js`, `race.js`, `modes.js`, `updater.js`):**
  - Neuer kompakter **`DE | EN`**-Umschalter unten links auf der Hauptseite sowie Sprachwahl in den Einstellungen.
  - 100 % getrennte deutsche (*Brüste*, *Po*, *Wackler*, alle Dropdowns, Filter, Länder-Rennen, Updater & Info) und englische (*Boobies*, *Booty*, *Jiggles*, alle Optionen) Oberfläche mit sofortigem Live-Wechsel ohne Neustart.

### English
- **Complete German & English Localization (`i18n.js`, `index.html`, `main.js`, `totals.js`, `race.js`, `modes.js`, `updater.js`):**
  - Added a compact **`DE | EN`** switch button on the bottom-left HUD plus language selector in Settings.
  - Live instant switching across all figure buttons (*Brüste/Po* vs *Boobies/Booty*), counters, dropdowns, shader filters, 24h race bar, updater, and dialogs with zero mixed language strings.

## v2.5.0 (01.01.2027)

### Deutsch
- **Aufgeräumte Einstellungen mit Dropdowns & Klapp-Bereichen (`index.html`, `main.js`):**
  - Lange Button-Listen (*Saison / Kostüm*, *Boobs-Kleidung*, *Booty-Kleidung*, *Stoff-Muster*, *Stoff-Finish* und *Ansicht / Effekte*) wurden auf übersichtliche, mobile-optimierte Dropdowns umgestellt; *Brust-Details* und *Ansicht, Zoom & Sensor* sind als kompakte Klapp-Bereiche organisiert (Haut- und Stofffarben bleiben direkt als Farbpunkte tippbar).
- **Sicherheitsabfrage beim Zurücksetzen der Zähler (`index.html`, `main.js`):**
  - Ein Klick auf *„Zähler auf 0 zurücksetzen“* fragt jetzt inline mit **Abbrechen** / **Ja, auf 0 setzen** nach, damit gespeicherte Zähler nicht versehentlich gelöscht werden.
- **Hauptbildschirm-Layout verbessert (`index.html`):**
  - **Booty/Boobies-Button wieder mittig zentriert** (statt in der linken Ecke).
  - **Vergrößerte, gut lesbare Kopfzeile:** Größere Zählerkarte oben links, symmetrisch vergrößerter Online-/Offline-Switch und Zahnrad oben rechts (`3.1rem`) sowie besser lesbares FPS-Badge.
  - **Klares Einzel-Lautsprechersymbol unten rechts:** Eindeutiges Standardsymbol (Lautsprecher an vs. durchgestrichen lautlos) neben `−` / `+` Zoom.

### English
- **Tidier Settings with Dropdowns & Collapsible Groups (`index.html`, `main.js`):**
  - Replaced long button grids (Season/Costume, Cuts, Patterns, Finishes, Look Filters) with compact styled dropdowns and collapsible sections, cutting scroll height by over 60% while keeping visual skin and fabric color swatches.
- **2-Step Reset Confirmation (`index.html`, `main.js`):**
  - Added an inline *Cancel / Confirm* prompt before zeroing local counters to prevent accidental resets.
- **Improved Main HUD Layout (`index.html`):**
  - Re-centered the bottom figure switcher button, enlarged top counters/Online switch/Gear/FPS pills, and ensured the bottom-right speaker mute icon renders strictly as a single standard icon.

## v2.4.0 (01.01.2027)

### Deutsch
- **Online-/Offline-Modus & 24h-Länder-Rennen (`race.php`, `booboink.py`, `race.js`, `totals.js`):**
  - **Webserver-Automatik (`site/race.php`):** Datenbankfreies PHP-Backend mit `flock`-Dateisperre, automatischem 24h-UTC-Reset, Ländererkennung, Anti-Spam-Limit und CORS-Headern (`site/.htaccess` schützt `race_data.json`). Beim Hosten auf einem Webserver (z. B. `https://booboink.micv389.de`) läuft das globale Zählen + 24h-Länder-Rennen sofort automatisch.
  - **App-Umschalter direkt neben dem Zahnrad:** Android- & Desktop-App starten mit einem kompakten **Online / Offline**-Switch links neben dem Zahnrad (vorkonfiguriert auf `https://booboink.micv389.de/race.php`, in den Einstellungen anpassbar).
  - **Strikte Zähler-Trennung:** Im Online-Modus werden globale Gesamtzahlen und die 24h-Länderleiste angezeigt; im Offline-Modus sofort wieder die eigenen, dauerhaft gespeicherten lokalen Zähler (Reset nur über die Einstellungen).
- **Optimierte Brustgrößen-Morphing-Geometrie (`morph.js`, `look.js`, `anatomy.js`):**
  - Ersetzt die alte Bone-Stauchung bei `booboink.glb` durch ein nahtloses anatomisches 3D-Morphing entlang der Brustwand-Geometrie (`body`, `cup_left`, `cup_right`, `bands`, `ties` synchron) — dadurch liegen sehr kleine Größen (`35 %`) absolut sauber ohne Hautwulst unter dem Bikini-Cup, inkl. weicher Aufhellung des Unterbrust-Schattens und exakt nachgeführten 3D-Nippeln & Warzenhöfen.
- **Ziehen, Halten & Loslassen (`input.js`, `physics.js`):**
  - Neue hybride Finger-Haltekraft: Drücken, zur Seite ziehen und halten spannt das Gewebe elastisch und lässt es beim Loslassen realistisch zurückschwingen — schnelles Drüberwischen löst weiterhin den gewohnten Schwung aus.
- **Aufgeräumtes HUD, Standard-Ton, Standard-FPS & Schnell-Buttons (`index.html`, `sound.js`, `main.js`):**
  - **Ton & FPS standardmäßig aktiv:** Automatische stille Audio-Freigabe beim ersten Antippen; FPS-Badge dezent rechts unter dem Online-/Zahnrad-Block.
  - **Überlauf-sichere Zählerkarte oben links:** Kompakt zweizeilig gestapelt, sodass auch 9-stellige globale Zahlen sauber reinpassen.
  - **Dezente Schnell-Buttons unten rechts:** Halbtransparente runde Glas-Buttons für **Ton an/aus**, **Zoom −** und **Zoom +**.

### English
- **Online/Offline Mode & 24h Country Race (`race.php`, `booboink.py`, `race.js`, `totals.js`):**
  - Zero-database PHP backend (`site/race.php`) + Python `/api/race` fallback with atomic file locking, 24h UTC daily reset, CORS, and anti-spam limits. Auto-enabled on public webservers; switchable via the Online/Offline toggle next to the gear icon in Android/Desktop apps (default endpoint `https://booboink.micv389.de/race.php`).
  - Personal offline counters remain strictly persisted in `localStorage` and are never overwritten by online totals.
- **Anatomical 3D Breast Size Morph (`morph.js`, `look.js`, `anatomy.js`):**
  - Unified chest-wall vertex morph across body, bikini cups, bands, and ties eliminates under-cup skin bulges at very small sizes (`35%`), lifts baked crease shadows smoothly, and keeps 3D nipples and areolas locked to the apex.
- **Grab-Hold-Release + Fast Swipe (`input.js`, `physics.js`):**
  - Dragging and holding stretches softly on an elastic tether and snaps back on release, while fast swipes keep immediate bounce feel.
- **Refined HUD & Defaults (`index.html`, `sound.js`, `main.js`):**
  - Sound and FPS enabled by default; overflow-safe two-row counter card; subtle bottom-right circular quick buttons for Sound Mute and Zoom `−`/`+`.

## v2.3.0 (01.01.2027)

### Deutsch
- **Soft-Tissue-Physik-Upgrade & lokale 3D-Touch-Delle für Boobies & Booty (`physics.js`, `input.js`, `look.js`, `shaders.js`, `modes.js`):**
  - **2-Finger Soft-Poke-Delle:** Antippen und Halten drückt das Gewebe direkt an der 3D-Berührungsstelle elastisch ein (inkl. leichtem Volumen-Randwulst, analytischer 3D-Normalen-Schattierung und federndem Rückprall beim Loslassen) — funktioniert synchron für Haut & Bikini-Stoff sowohl im Studio-Look als auch in allen 8 Effekt-Looks.
  - **Outfit- & BH-abhängiger Halt:** Volle Bikinis stützen straffer mit weniger Durchhängen; knappe Schnitte, *Pasties* und *Ohne* schwingen freier, weicher und reagieren realistischer auf Schwerkraft und Neigung.
  - **Volumen-erhaltendes Squash & Stretch:** Verbesserte Gewebe-Elastizität beim Zusammenprall (*Boink*) und sanfte Sekundär-Welle beim Nachschwingen.
- **Dynamische Brustgröße (`35 % – 175 %`) & Po-Größe (`50 % – 165 %`) (`index.html`, `main.js`, `physics.js`, `anatomy.js`, `settings.js`):**
  - Neue Live-Schieberegler mit `−` / `+` / `1x`-Reset und Schnell-Presets (`XS` bis `XXL`) direkt in den Einstellungen, dauerhaft gespeichert.
  - Richtungsabhängige Bone-Skalierung bewegt Haut, alle Kleidungsschnitte, Pelzbesatz und Schnee nahtlos mit — ohne Überlappung an der Mittelachse.
  - **Größen-gekoppelte Physik & 3D-Nippel-Kompensation:** Größere Größen schwingen spürbar schwerer und kollidieren realistischer; sehr kleine Größen bleiben straff und kontrolliert. Die 3D-Nippel werden vom Bone-Scale entkoppelt und bleiben bei jeder Größe rund und exakt zentriert.

### English
- **Soft-Tissue Physics Upgrade & Local 3D Soft-Poke Indentation for Boobies & Booty (`physics.js`, `input.js`, `look.js`, `shaders.js`, `modes.js`):**
  - **2-Finger Viscoelastic Soft-Poke:** Pressing on the surface softly indents both skin and cloth with a volume-preserving rim bulge, analytical 3D normal shading, and elastic rebound across Studio and all 8 shader looks.
  - **Outfit & Bra Support Physics:** Full bikinis provide firmer support and less sag; minimal cuts and bare mode swing more freely with natural gravity response.
  - **Volume-Preserving Squash & Stretch:** Enhanced recoil and secondary ripple on bounces and impacts.
- **Dynamic Breast Size (`35% – 175%`) & Booty Size (`50% – 165%`) (`index.html`, `main.js`, `physics.js`, `anatomy.js`, `settings.js`):**
  - Added live sliders with `−` / `+` / `1x` reset and `XS`–`XXL` presets in Settings (persisted in `localStorage`).
  - Physics mass, frequency, travel, and collision gap automatically scale with size, while 3D nipples stay round and flush across the full range.

## v2.2.1 (31.12.2026)

### Deutsch
- **Selbst-Updater Versions-Schutz (`booboink.py`):** Prüft vor dem Installieren eines Release-Pakets die echte `APP_VERSION` in `booboink.py`, um Endlosschleifen bei veralteten Release-ZIPs auszuschließen.
- **READMEs & Vorschaugrafiken (DE + EN):** Neue deutsche und englische Banner & Desktop/Android-Vorschauen integriert (`README.md`, `README.en.md`).

### English
- **Self-Updater Version Guard (`booboink.py`):** Validates `APP_VERSION` inside downloaded release archives before applying to prevent update loops on stale bundles.
- **Localized READMEs & Artwork (DE + EN):** Refreshed both German and English READMEs with dedicated localized banners and Desktop/Android preview graphics.

## v2.2.0 (31.12.2026)

### Deutsch
- **Echtes 1-Klick-Selbst-Update für alle Plattformen (`booboink.py`, `updater.js`, `MainActivity.java`, `AndroidManifest.xml`):**
  - Ein Klick auf **Jetzt direkt updaten** im Update-Banner oder unter *Zahnrad → System & GitHub-Updates* lädt das passende Release-Paket direkt herunter und führt das Update automatisch aus (Docker/Python-Paket-Swap, Windows `.exe`-Swap, Linux/macOS-Binary-Swap und nativer Android-APK-Installer via `FileProvider` + `REQUEST_INSTALL_PACKAGES` inkl. Push-Aktion **Jetzt updaten**).
- **Ausfallsicherer Multi-Plattform-Workflow (`.github/workflows/build-release.yml`):**
  - Eigene Timeouts pro Build-Job, `actions/setup-java@v5`, nicht-blockierender Release-Publish (`(success() || failure())`) und Status-Tabelle in der Job Summary — ein hängender Runner blockiert keine anderen Plattformen mehr.
- **Aufgeräumte Web-Assets:** Ungenutzte `flag-icons`-Altdateien aus `site/vendor/` entfernt.

### English
- **True 1-Click Self-Updater for Every Platform (`booboink.py`, `updater.js`, `MainActivity.java`, `AndroidManifest.xml`):**
  - Clicking **Jetzt direkt updaten** downloads and installs the matching release asset directly across Docker/Python, Windows `.exe`, Linux/macOS binaries, and native Android APK (`FileProvider` + `REQUEST_INSTALL_PACKAGES`, also triggered straight from push notifications).
- **Resilient Multi-Platform CI/CD Workflow (`.github/workflows/build-release.yml`):**
  - Per-job timeouts, `actions/setup-java@v5`, and non-blocking release publishing so a stalled runner never blocks other platform builds.

## v2.1.0 (31.12.2026)

### Deutsch
- **Automatische Jahreszeiten- & Feiertags-Kleidung (`seasons.js`, `main.js`, `settings.js`):**
  - Startet standardmäßig mit **Kalender-Automatik** im passenden Outfit für den aktuellen Tag inkl. Vor- und Nachlauf-Puffer:
    - **Weihnachten & Advent** (01.12. – 27.12.) · **Silvester & Neujahr** (28.12. – 04.01.)
    - **Winter** (05.01. – Ende Feb & 15.11. – 30.11.) · **Frühling** (März – Mai) · **Sommer** (Juni – Aug) · **Herbst** (Sep – 14.11.)
    - **Internationale & bewegliche Feiertage:** Chinesisches Neujahr / Lunar New Year (beweglich 2025–2040), Karneval & Fasching (beweglich), Valentinstag (10.–16.02.), St. Patrick's Day (14.–19.03.), Ostern (beweglich inkl. 3D-Hasenschwanz), Sakura / Kirschblüte (22.03.–10.04.), Tanz in den Mai (28.04.–03.05.), Cinco de Mayo (04.–06.05.), Midsommar (19.–23.06.), Pride & Festival (24.–30.06.), 4th of July (02.–06.07.), Bastille Day (12.–15.07.), Oktoberfest (16.09.–06.10.), Halloween (21.–31.10.), Día de los Muertos (01.–03.11.), Diwali / Lichterfest (beweglich 2025–2040) und Thanksgiving (4. Do. im Nov.).
  - Jederzeit in den Einstellungen per Schalter **Kalender-Automatik** ein- oder ausschaltbar; wechselt auch automatisch um Mitternacht.
- **Stark erweiterte Garderobe (`look.js`, `index.html`):**
  - **29 Kostüme & Themen:** Alle 4 Jahreszeiten + 19 internationale Feiertage & Feste (inkl. Lunar New Year, Sakura, Cinco de Mayo, Midsommar, 4th of July, Bastille Day, Diwali, Día de los Muertos, Thanksgiving) + 6 Bonus-Themen.
  - **20 Kleidungs-Schnitte:** Neu für Boobs: `Sideboob` & `Sling`; neu für Booty: `Brazilian` & `Keyhole`.
  - **22 prozedurale Muster & 12 Farben:** Neu: `Blumen`, `Eiskristall`, `Sterne`, `Herbst-Karo`, `Konfetti`, `Kleeblatt`, `Gold-Wellen`, `Stars & Stripes`, `Fiesta` und `Tricolore` plus die Farben `Kürbis` und `Eisblau`.

### English
- **Automatic Seasonal & Holiday Outfits (`seasons.js`, `main.js`, `settings.js`):**
  - Launches with **Calendar Auto-Outfit** enabled by default, automatically selecting matching seasonal/holiday themes with lead & trailing buffers (Christmas, New Year's Eve, Winter, Spring, Summer, Autumn, movable Carnival & Easter, Valentine's Day, St. Patrick's Day, May Day, Pride, Oktoberfest, and Halloween).
- **Expanded Wardrobe (`look.js`, `index.html`):**
  - **29 costumes** (incl. Lunar New Year, Sakura, Cinco de Mayo, Midsommar, 4th of July, Bastille Day, Diwali, Día de los Muertos, Thanksgiving), **20 front/rear cuts**, **22 procedural patterns** (added `Gold Waves`, `Stars & Stripes`, `Fiesta`, `Tricolore`), and **12 fabric colors** (added `Pumpkin Orange` & `Ice Blue`).

## v2.0.0 (31.12.2026)

### Deutsch
- **Universal Edition für alle Plattformen (`booboink.py`, `Dockerfile`, `docker-compose.yml`, GitHub Actions):**
  - Eine gemeinsame Codebasis (`site/`) für **statische Webserver (`index.html` + `.htaccess` / `Booboink-v*-Webserver.zip`)**, **Docker / ZimaOS (amd64 + arm64)**, **Windows (`.exe`)**, **Linux (`.tar.gz`)**, **macOS (`arm64 .zip`)**, **Hybrid-PC** und **Android (`.apk` / `.aab`)**.
  - Automatischer Multi-Plattform-Build & Release-Upload über `.github/workflows/build-release.yml` bei jedem `v*`-Tag (Standard-Port `8774`, `/health`-Endpunkt für Docker Healthcheck).
- **Integriertes GitHub-Update-System & Android Push-Benachrichtigungen (`updater.js`, `booboink.py`, `MainActivity.java`):**
  - Prüft automatisch alle 6 Stunden sowie manuell unter **Zahnrad → System & GitHub-Updates** gegen `micv389/Booboink-app` (inkl. optionalem Privat-Repo-Token).
  - Zeigt bei neuen Versionen einen grünen Punkt am Zahnrad, ein ausblendbares Update-Banner mit plattformgerechtem Direkt-Download und löst auf Android eine native System-Push-Benachrichtigung (`APK laden` / `App öffnen`) aus.
- **Erweiterte 3D-Anpassung, Kostüme, Physik & Realismus (`look.js`, `anatomy.js`, `rear_smooth.js`, `physics.js`):**
  - **12 Kostüme & Feiertage:** Standard, Weihnachten, Ostern (inkl. flauschigem **3D-Hasenschwanz mit eigener Federphysik**), Valentinstag, Sommer, Oktoberfest, Halloween, Silvester, Karneval, St. Patrick's, Cyber Neon und Leder / Lack.
  - **16 Kleidungs-Schnitte, 12 prozedurale Muster, 7 Stoff-Finishes & 10 Farben** sowie **7 realistische Hautfarben**.
  - **4 wählbare Physik-Stile** (`Straff`, `Natürlich`, `Weich`, `Bounce`), verfeinerte Booty-Physik, geglättete Bikinibund-Vertiefung bei `Ohne` und vollständig entfernte Bikini-Kontaktschatten bei Schnittwechsel.
  - **Info & Lizenz-Ansicht + dezente Attribution:** Transparenter Credits-Hinweis am unteren Rand (`Booboink · micv389 · v2.0.0 / Fork von SlimeCodex/Booboink (MIT)`) sowie eigener Bereich **Info & Lizenz** im Einstellungs-Menü.
  - **Stufenlos transparentes Einstellungsfenster** (0 % bis 100 %), dauerhaft gespeicherte Zähler (`Boinks` & `Jiggles`) mit Reset-Button und neues Booboink App-Icon (inkl. Android Adaptive Icon).

### English
- **Universal Edition for all platforms (`booboink.py`, `Dockerfile`, `docker-compose.yml`, GitHub Actions):**
  - Single shared web codebase (`site/`) deployed across **Docker / ZimaOS (amd64 + arm64)**, **Windows (`.exe`)**, **Linux (`.tar.gz`)**, **macOS (`arm64 .zip`)**, **Hybrid PC**, and **Android (`.apk` / `.aab`)**.
  - Automated multi-platform CI/CD workflow via `.github/workflows/build-release.yml` on every `v*` tag (default port `8774`, `/health` endpoint for Docker healthchecks).
- **Built-in GitHub Update Checker & Android Push Notifications (`updater.js`, `booboink.py`, `MainActivity.java`):**
  - Automatically checks `micv389/Booboink-app` every 6 hours and on demand under **Gear → System & GitHub-Updates** (with optional private-repo token support).
  - Displays a glowing badge dot on the gear icon, a dismissible floating update banner with platform-matched download links, and native Android push notifications (`APK laden` / `App öffnen`).
- **Expanded 3D Customization, Costumes, Physics & Realism (`look.js`, `anatomy.js`, `rear_smooth.js`, `physics.js`):**
  - **12 holiday & occasion costumes** (including Easter with a spring-animated **3D Bunny Tail**), **16 front & rear cuts**, **12 procedural shader patterns**, **7 fabric finishes**, **10 colors**, and **7 skin tones**.
  - **4 selectable physics profiles** (Firm, Natural, Soft, Bounce), refined rear physics, smooth waistband geometry patch when bare, and clean removal of baked bikini contact shadows.
  - **Adjustable settings window transparency** (`0%`–`100%`), persistent local `Boinks` & `Jiggles` counters with reset, and custom Booboink adaptive launcher icon.
