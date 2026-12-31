# Verlauf / Changelog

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
