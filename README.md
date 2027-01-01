<div align="center">

![Booboink Banner](assets/banner-booboink.png)

# Booboink — Universal 3D-Physik-App

**[Deutsch](README.md)** · **[English](README.en.md)**

### Eine einzige App für alle Plattformen: Webserver · Docker / ZimaOS · Windows · macOS · Ubuntu / Linux · Android
#### 3D-Physik-Engine, nativer Bewegungssensor, Auto-Kalender (Jahreszeiten & Feiertage), 29 Kostüme, 20 Schnitte, 22 Muster, 9 Grafik-Modi & automatische GitHub-Updates

[![Version](https://img.shields.io/github/v/release/micv389/Booboink-app?include_prereleases&style=flat-square&color=d61a52&label=Version)](https://github.com/micv389/Booboink-app/releases)
[![Downloads](https://img.shields.io/github/downloads/micv389/Booboink-app/total?style=flat-square&color=8b5cf6&label=Downloads)](https://github.com/micv389/Booboink-app/releases)
[![Lizenz](https://img.shields.io/github/license/micv389/Booboink-app?style=flat-square&color=10b981&label=Lizenz)](LICENSE)
[![Plattformen](https://img.shields.io/badge/Plattformen-Webserver%20%7C%20Docker%20%7C%20Win%20%7C%20macOS%20%7C%20Linux%20%7C%20Android-0ea5e9?style=flat-square)](#installation--einrichtung)
[![Docker](https://img.shields.io/badge/Docker-amd64%20%7C%20arm64-2496ed?style=flat-square&logo=docker&logoColor=white)](#2-docker--zimaos--casaos)
[![Android](https://img.shields.io/badge/Android-8.0%2B%20APK-3ddc84?style=flat-square&logo=android&logoColor=white)](#6-android-app-apk--100--eigenständig)
[![Sprachen](https://img.shields.io/badge/Sprachen-Deutsch%20%7C%20English-6366f1?style=flat-square)](README.en.md)

<br>

[![Download](https://img.shields.io/badge/Download-Releases%20%26%20Alle%20Plattformen-d61a52?style=for-the-badge&logo=github&logoColor=white)](https://github.com/micv389/Booboink-app/releases)

**Booboink (Universal Edition)** ist eine vollständig offline lauffähige, plattformübergreifende Weiterentwicklung des Open-Source-3D-Physik-Simulators [Booboink](https://github.com/SlimeCodex/Booboink) (MIT) für Erwachsene: Mit aufgeräumter Mobile- und Desktop-Oberfläche, stufenlos transparentem Einstellungs-Menü hinter dem Zahnrad, nativem Android-Bewegungssensor, automatischer Jahreszeiten- & Feiertags-Kleidung, 29 internationalen Feiertags- & Saison-Kostümen, 20 Kleidungs-Schnitten, 22 prozeduralen Stoff-Mustern, 7 Hautfarben, 4 Physik-Stilen, dauerhaft gespeicherten Zählern und automatischem GitHub-Update-Check inklusive Push-Meldung.

![Booboink Desktop & Android Vorschau](assets/preview-booboink.png)

</div>

---

## Inhaltsverzeichnis

- [Funktionsumfang](#funktionsumfang)
- [Plattform-Übersicht & Downloads](#plattform-übersicht--downloads)
- [Installation & Einrichtung](#installation--einrichtung)
  - [1. Webserver / Webspace (Apache, Nginx, Netcup, GitHub Pages)](#1-webserver--webspace-apache-nginx-netcup-github-pages)
  - [2. Docker / ZimaOS / CasaOS](#2-docker--zimaos--casaos)
  - [3. Windows (.exe oder Hybrid .bat)](#3-windows-exe-oder-hybrid-bat)
  - [4. Ubuntu / Linux (Binary oder Startskript)](#4-ubuntu--linux-binary-oder-startskript)
  - [5. macOS (Apple Silicon & Intel)](#5-macos-apple-silicon--intel)
  - [6. Android App (APK — 100 % eigenständig)](#6-android-app-apk--100--eigenständig)
- [Update-System & Push-Benachrichtigungen](#update-system--push-benachrichtigungen)
- [Automatisches Release-System (GitHub Actions)](#automatisches-release-system-github-actions)
- [Lizenz & Hinweise](#lizenz--hinweise)

---

## Funktionsumfang

- **Aufgeräumte Oberfläche & Transparentes Einstellungs-Menü:** Minimalistischer Hauptbildschirm mit Zähler-Kapsel oben links, Einstellungs-Zahnrad oben rechts und schnellem Ansichts-Wechsel (`Boobies` / `Booty`) unten. Die Fenster-Transparenz des Einstellungs-Menüs ist per Balken von `0 %` (glasklar) bis `100 %` (deckend) einstellbar, damit jede Änderung live dahinter sichtbar bleibt.
- **Nativer Bewegungssensor & 4 Physik-Stile:** Schütteln, Neigen oder Ziehen mit einem/zwei Fingern bzw. der Maus. Auf Android liest `MainActivity.java` direkt den nativen `SensorManager` (`TYPE_ACCELEROMETER`) ab App-Start ohne vorherigen Klick aus. Wählbare Physik-Profile: **Straff**, **Natürlich**, **Weich** und **Bounce**.
- **Automatischer Jahreszeiten- & Internationaler Feiertags-Kalender (`seasons.js`):** Startet standardmäßig automatisch im passenden Outfit zur aktuellen Jahreszeit oder zu internationalen Feiertagen inkl. Vor- und Nachlauf-Puffer: **Weihnachten & Advent** (01.12.–27.12.), **Silvester & Neujahr** (28.12.–04.01.), **Winter**, **Chinesisches Neujahr / Lunar New Year** (beweglich), **Karneval & Fasching** (beweglich), **Valentinstag**, **St. Patrick's Day** (Irland), **Ostern** (beweglich inkl. 3D-Hasenschwanz), **Sakura / Kirschblüte** (Japan), **Frühling**, **Tanz in den Mai**, **Cinco de Mayo** (Mexiko), **Midsommar** (Skandinavien), **Pride**, **4th of July** (USA), **Bastille Day** (Frankreich), **Sommer**, **Oktoberfest**, **Halloween**, **Día de los Muertos** (Mexiko), **Diwali / Lichterfest** (Indien, beweglich), **Herbst** und **Thanksgiving** (USA, beweglich) — jederzeit in den Einstellungen umschaltbar.
- **29 Kostüme, Jahreszeiten & Themen:** Alle 4 Jahreszeiten, 19 internationale Feiertage & Feste sowie 6 Bonus-Themen (Standard, Matrose, Cowgirl, Safari, Cyber Neon, Leder / Lack).
- **20 Kleidungs-Schnitte, 22 Muster, 7 Finishes & 12 Farben:**
  - **Boobs-Kleidung (10):** Bikini, Knapp (Micro), Bandeau, Underboob, Cutout, Sideboob, Sling, X-Tape, Pasties (Rund / Herz / Stern / Kleeblatt) und Ohne.
  - **Booty-Kleidung (10):** Bikini, Knapp (Cheeky), Brazilian, Tanga, String, G-String, Strappy, Herz-Cut, Keyhole und Ohne (inkl. automatischer Glättung der Bikinibund-Vertiefung und schattenfreier Haut-AO).
  - **Stoff-Muster (18):** Uni, Blumen, Eiskristall, Sterne, Herbst-Karo, Konfetti, Kleeblatt, Leopard, Zebra, Kuh, Dirndl-Karo, Streifen, Punkte, Herzen, Spinnennetz, Camo, Regenbogen, Schlange, Gold-Wellen, Stars & Stripes, Fiesta und Tricolore — direkt im Shader gerendert.
  - **Stoff-Finishes:** Kostüm (Auto), Stoff, Samt, Satin, Spitze (halbtransparent), Netz / Fishnet (halbtransparent), Latex (Clearcoat) und Glitzer.
- **7 Hautfarben & feine 3D-Details:** Porzellan, Hell, Natur, Oliv, Karamell, Braun und Dunkel mit abgestimmten Hauttönen sowie anpassbaren 3D-Details mit eigener Federphysik.
- **9 Grafik-Modi & Web-Audio-Sound:** Direktauswahl für Studio, Wärmebild, Gitter, Röntgen, Flüssigmetall, Seifenblase, Wackelpudding, Spannung und Wärmespuren — plus optionalem Boink-/Glöckchen-Sound und haptischem Vibrations-Feedback.
- **Dauerhafte Zähler & 100 % lokal:** `Boinks`, `Jiggles` und alle Einstellungen werden lokal gespeichert (jederzeit in den Einstellungen auf `0` zurücksetzbar) — ohne Werbung, ohne Accounts und ohne Tracking.
- **1-Klick-Selbst-Update (mit Versions-Schutz) & Push-Meldung (alle Plattformen):** Prüft alle 6 Stunden sowie manuell unter *Zahnrad → System & GitHub-Updates* auf neue Releases, meldet Updates auf Android per Push und lädt & installiert Updates direkt per Klick auf **Jetzt direkt updaten** (Docker/Python, Windows `.exe`, Linux/macOS-Binary und nativer Android-APK-Installer über `FileProvider`).

---

## Plattform-Übersicht & Downloads

Alle fertigen Dateien findest du bei jedem Release unter [**GitHub Releases**](https://github.com/micv389/Booboink-app/releases):

| Plattform | Datei im Release | Beschreibung |
| :--- | :--- | :--- |
| **Webserver / Webspace** | `Booboink-v*-Webserver.zip` | Statisches Komplettpaket (`index.html`, `.htaccess`, `js/`, `vendor/`, `.glb`) — einfach hochladen & sofort im Browser nutzbar |
| **Docker / ZimaOS / CasaOS** | `ghcr.io/micv389/booboink-app:latest` & `*-Docker.zip` | Multi-Arch Image (`amd64` + `arm64`) & fertige Compose-Dateien |
| **Windows (64-Bit)** | `Booboink-v*-Windows-x64.exe` | Eigenständige `.exe` — Doppelklick startet direkt im Browser (ohne Python) |
| **Ubuntu / Linux (64-Bit)** | `Booboink-v*-Linux-x64.tar.gz` | Vorkompilierte ELF-Binary inkl. Startskript (ohne Python) |
| **macOS (Apple Silicon)** | `Booboink-v*-macOS-arm64.zip` | Vorkompilierte Binary inkl. `.command`-Starter |
| **Hybrid PC (alle OS)** | `Booboink-v*-Hybrid-PC.zip` | `booboink.py` + `site/` + `start-windows.bat`, `start-linux.sh`, `start-macos.command` |
| **Android (ab Android 8)** | `Booboink-v*-Android.apk` | 100 % eigenständige Offline-App (`de.micv.booboink`) mit nativem Sensor & Update-Push |

---

## Installation & Einrichtung

### 1. Webserver / Webspace (Apache, Nginx, Netcup, GitHub Pages)

Du willst **Booboink** direkt als Webseite auf deinem eigenen Webspace (z. B. Netcup, Apache, Nginx oder GitHub Pages) bereitstellen — ganz ohne Python oder Docker?

1. `Booboink-v*-Webserver.zip` aus den [**GitHub Releases**](https://github.com/micv389/Booboink-app/releases) herunterladen (oder direkt den Inhalt des Ordners `site/` aus diesem Repository verwenden).
2. Alle Dateien (`index.html`, `.htaccess`, `booboink.glb`, `booty.glb`, `js/`, `vendor/`, `favicon.svg`) in einen beliebigen Ordner auf deinen Webserver hochladen (z. B. `/booboink/` oder direkt ins Webroot).
3. Fertig — im Browser unter `https://deine-domain.de/booboink/` aufrufen.
   - Die mitgelieferte `.htaccess` setzt automatisch die passenden MIME-Types (`.glb`, `.js`, `.svg`) sowie Komprimierung für Apache/Shared-Hosting.
   - Über **HTTPS** funktioniert auch der Smartphone-Bewegungssensor direkt im mobilen Browser.
   - Auch der GitHub-Update-Check im Zahnrad-Menü läuft im statischen Webserver-Betrieb vollautomatisch.

---

### 2. Docker / ZimaOS / CasaOS

#### Variante A — Fertiges Image von GitHub Container Registry (am schnellsten)
Erstelle eine `docker-compose.yml` (z. B. unter `/DATA/AppData/booboink` auf ZimaOS):

```yaml
services:
  booboink:
    image: ghcr.io/micv389/booboink-app:latest
    container_name: booboink
    restart: unless-stopped
    ports:
      - "8774:8774"
    volumes:
      - ./data:/data
    environment:
      - TZ=Europe/Berlin
      - DATA_DIR=/data
      - IN_DOCKER=1
```

Starten & aktualisieren:
```bash
docker compose pull && docker compose up -d
```
Danach erreichbar unter **`http://<SERVER-IP>:8774`**.

#### Variante B — Lokal aus dem `*-Docker.zip` bauen
1. `Booboink-v*-Docker.zip` entpacken (z. B. nach `/DATA/AppData/booboink`).
2. Container bauen und starten:
   ```bash
   cd /DATA/AppData/booboink
   docker compose build --no-cache && docker compose up -d --force-recreate
   ```

---

### 3. Windows (.exe oder Hybrid .bat)

- **Ohne Python (`.exe`):**
  1. `Booboink-v*-Windows-x64.exe` aus den Releases laden und per Doppelklick starten.
  2. Der lokale Server startet automatisch auf `http://127.0.0.1:8774` und öffnet deinen Browser.
  3. **LAN-Zugriff:** Für den Zugriff per Smartphone im WLAN einfach mit `--lan` (oder `--lan --https` für den Handy-Bewegungssensor im Browser) starten.
- **Hybrid per Batch (`start-windows.bat`):**
  1. `Booboink-v*-Hybrid-PC.zip` entpacken (benötigt [Python 3](https://www.python.org/downloads/)).
  2. Doppelklick auf **`start-windows.bat`** — startet die App und öffnet den Browser.

---

### 4. Ubuntu / Linux (Binary oder Startskript)

- **Fertige Binary (ohne Python):**
  ```bash
  tar -xzf Booboink-v*-Linux-x64.tar.gz
  chmod +x Booboink-Linux-x64
  ./Booboink-Linux-x64
  ```
- **Hybrid per Skript (mit Python 3):**
  ```bash
  chmod +x start-linux.sh
  ./start-linux.sh
  ```

---

### 5. macOS (Apple Silicon & Intel)

- **Apple Silicon (M1–M4):** `Booboink-v*-macOS-arm64.zip` entpacken und **`start-macos.command`** starten.
  > **Hinweis zu macOS Gatekeeper:** Beim ersten Start ggf. Rechtsklick → **Öffnen** (oder im Terminal `xattr -dr com.apple.quarantine .` im Ordner ausführen).
- **Intel Mac (oder via Python 3):** `Booboink-v*-Hybrid-PC.zip` entpacken und **`start-macos.command`** (oder `python3 booboink.py --open`) ausführen.

---

### 6. Android App (APK — 100 % eigenständig)

1. `Booboink-v*-Android.apk` aus den [**GitHub Releases**](https://github.com/micv389/Booboink-app/releases) herunterladen und installieren.
2. **Sofort eigenständig startklar:** Alle 3D-Modelle (`booboink.glb`, `booty.glb`) und Shader liegen direkt lokal in der APK — **kein PC, kein Docker, keine Internetpflicht**.
3. **Nativer Bewegungssensor & Push-Updates:** Der Beschleunigungssensor funktioniert direkt ab App-Start ohne vorheriges Antippen. Bei erteilter Benachrichtigungs-Freigabe meldet sich die App per Push-Benachrichtigung, sobald ein neues GitHub-Release verfügbar ist.

---

## Update-System & Push-Benachrichtigungen

- **Automatische Prüfung:** Alle 6 Stunden sowie jederzeit manuell unter **Zahnrad → System & GitHub-Updates → Jetzt nach Updates suchen**.
- **Plattform-Erkennung:** Bietet direkt den passenden Download für dein Gerät (`Android APK`, `Windows .exe`, `Linux .tar.gz`, `macOS .zip` oder GitHub Release).
- **Hinweis-Punkt, Banner & Android Push:** Bei einer neuen Version erscheint ein grüner Punkt am Zahnrad, ein ausblendbares Update-Popup oben im Bild und auf Android eine native System-Benachrichtigung mit direktem **APK laden**-Button.
- **Privat-Repo Unterstützung:** Solange ein Fork privat ist, kann ein GitHub Personal Access Token optional unter *System & GitHub-Updates → Privat-Repo Token* oder per Umgebungsvariable `BOOBOINK_GITHUB_TOKEN` hinterlegt werden.

---

## Automatisches Release-System (GitHub Actions)

Sobald du ein neues Release-Tag `v*` (z. B. `v2.8.10`) pushst oder ein Release erstellst, startet `.github/workflows/build-release.yml` vollautomatisch alle Builds parallel und hängt alle Dateien ans Release an:

- `Booboink-v*-Android.apk` *(plus signiertes `.aab` ausschließlich als Actions-Artifact `play-store-android-aab`)*
- `Booboink-v*-Windows-x64.exe`
- `Booboink-v*-Linux-x64.tar.gz`
- `Booboink-v*-macOS-arm64.zip`
- `Booboink-v*-Hybrid-PC.zip`
- `Booboink-v*-Webserver.zip`
- `Booboink-v*-Docker.zip`
- Multi-Arch Docker-Image (`linux/amd64` + `linux/arm64`) auf `ghcr.io/<owner>/booboink-app`

### Optionale GitHub Secrets für feste APK-Signatur
Für nahtlose Android-Updates (Drüberinstallieren ohne Deinstallation) hinterlege unter **Settings → Secrets and variables → Actions**:
- `KEYSTORE_BASE64` — Base64-kodierte `.jks`-Keystore-Datei
- `KEYSTORE_PASSWORD` — Keystore-Passwort
- `KEY_ALIAS` — Schlüssel-Alias *(Standard: `k`)*
- `KEY_PASSWORD` — Schlüssel-Passwort *(optional, falls identisch zu `KEYSTORE_PASSWORD`)*

*(Sind beim ersten Test noch keine Secrets gesetzt, erzeugt der Workflow automatisch einen temporären Test-Keystore, damit die Test-APK sofort installierbar ist.)*

---

## Lizenz & Hinweise

- **Code-Lizenz:** [MIT License](LICENSE) — basiert auf dem Open-Source-Projekt [SlimeCodex/Booboink](https://github.com/SlimeCodex/Booboink).
- **Inspiration:** Ausgewählte Ideen für Hintergründe, Screenshot-Export, Schnell-Looks, Haut-Details und Aktions-Buttons sind inspiriert von [0xMiraqle/MIRAVA](https://github.com/0xMiraqle/MIRAVA) (MIT License).
- **Drittanbieter-Komponenten:** Three.js, Python, PyInstaller, certifi & AndroidX — Details siehe [`THIRD_PARTY_NOTICES.txt`](THIRD_PARTY_NOTICES.txt).
