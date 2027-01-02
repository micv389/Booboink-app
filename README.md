<div align="center">

![Booboink Banner](assets/banner-booboink.png)

# Booboink — Universal 3D-Physik-App

**[Deutsch](README.md)** · **[English](README.en.md)** · **[Live-Demo (booboink.micv389.de)](https://booboink.micv389.de)**

### Eine einzige App für alle Plattformen: Webserver · Docker / ZimaOS · Windows · macOS · Ubuntu / Linux · Android
#### 3D-Physik-Engine, nativer Bewegungssensor, Auto-Kalender, 22 animierte Szenen, 29 Kostüme, 20 Schnitte, 26 Muster, 120-BPM-Tanz, PNG-Screenshots, 24h-Länder-Rennen & 1-Klick-Updates

[![Version](https://img.shields.io/github/v/release/micv389/Booboink-app?include_prereleases&style=flat-square&color=d61a52&label=Version)](https://github.com/micv389/Booboink-app/releases)
[![Downloads](https://img.shields.io/github/downloads/micv389/Booboink-app/total?style=flat-square&color=8b5cf6&label=Downloads)](https://github.com/micv389/Booboink-app/releases)
[![Lizenz](https://img.shields.io/github/license/micv389/Booboink-app?style=flat-square&color=10b981&label=Lizenz)](LICENSE)
[![Plattformen](https://img.shields.io/badge/Plattformen-Webserver%20%7C%20Docker%20%7C%20Win%20%7C%20macOS%20%7C%20Linux%20%7C%20Android-0ea5e9?style=flat-square)](#installation--einrichtung)
[![Docker](https://img.shields.io/badge/Docker-amd64%20%7C%20arm64-2496ed?style=flat-square&logo=docker&logoColor=white)](#2-docker--zimaos--casaos)
[![Android](https://img.shields.io/badge/Android-8.0%2B%20(API%2026%20%E2%80%A2%20Target%2035)-3ddc84?style=flat-square&logo=android&logoColor=white)](#6-android-app-apk--100--eigenständig)
[![Sprachen](https://img.shields.io/badge/Sprachen-Deutsch%20%7C%20English-6366f1?style=flat-square)](README.en.md)

<br>

[![Live-Demo](https://img.shields.io/badge/Live--Demo-booboink.micv389.de-10b981?style=for-the-badge)](https://booboink.micv389.de)
[![Download](https://img.shields.io/badge/Download-Releases%20%26%20Alle%20Plattformen-d61a52?style=for-the-badge&logo=github&logoColor=white)](https://github.com/micv389/Booboink-app/releases/latest)

**Booboink (Universal Edition)** ist eine vollständig offline lauffähige, plattformübergreifende Weiterentwicklung des Open-Source-3D-Physik-Simulators [Booboink](https://github.com/SlimeCodex/Booboink) (MIT) für Erwachsene: Mit moderner 4-Tab-Glas-Oberfläche, angedockter Desktop-Seitenleiste für große Monitore, 22 animierten Hintergründen, automatischer Jahreszeiten- & Feiertags-Steuerung, 29 Kostümen, 20 Schnitten, 26 prozeduralen Stoff-Mustern, 8 Stoff-Finishes, 7 Hautfarben mit Wet Look & Oil Glow, 120-BPM-Tanz-Modus mit eigener Web-Audio-Melodie, PNG-Screenshot-Export mit Glas-Wasserzeichen, 5 Grafikstufen, 24h-Länder-Rennen und automatischen 1-Klick-Updates.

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

- **Moderne 4-Tab-Glas-Oberfläche & Desktop-Seitenleiste:**
  - Aufgeräumter Hauptbildschirm mit Zählerkarte oben links, direkt antippbarer **Kalender-Automatik-Plakette**, schwebenden Aktions-Buttons (**Hüpfen**, **Schütteln**, **Tanz**) am rechten Rand und getrenntem unterem Dock.
  - Eigene **Glas-Auswahlmenüs** (Pill-Chips mit Farb- und Muster-Vorschau) ersetzen native Vollbild-Dropdowns; die Fenster-Transparenz ist stufenlos von `0 %` bis `100 %` regelbar.
  - **Großbildschirm- & Desktop-Modus (`>= 1024 px`):** Angedockte Seitenleiste rechts neben der interaktiven 3D-Ansicht, proportionale Skalierung bis 4K sowie Tastenkürzel (`S` für Einstellungen, `Esc` zum Schließen, `Leertaste` zum Hüpfen).
- **22 animierte Hintergründe & 3D-Saison-Effekte:**
  - **12 Saison-Hintergründe** (*Feuerwerk, Weihnachten, Nordlichter, Valentinstag, Frühling, Sakura, Herbstwald, Halloween, Lichterfest, Festival, Wiesn, Smaragd*) plus **10 klassische Szenen** (*Studio, Strand, Sunset, Pool, Neon-City, Red Club, Nachtbrücke, Schlafzimmer, Nebula, Resort*) — alle per Offscreen-Cache stromsparend live animiert (optional abschaltbar).
  - **7 reaktive 3D-Partikeleffekte** (*Gold-Funken, Konfetti, Herzen, Blütenblätter, Herbstlaub, Kleeblätter, Fledermäuse*) plus **3D-Schnee**, **3D-Hasenschwanz (Ostern)** und animiertem **3D-Teufelsschwanz (Halloween)**.
- **Automatischer Jahreszeiten- & Feiertags-Kalender (`seasons.js`):**
  - Schaltet Kostüm, Hintergrund und Saison-Effekt automatisch passend zum Datum (inkl. beweglicher Feiertage wie *Lunar New Year, Karneval, Ostern, Diwali, Thanksgiving* sowie aller 4 Jahreszeiten) — jederzeit mit einem Tipp auf der Hauptseite pausierbar.
- **29 Kostüme, 20 Schnitte, 26 Muster, 8 Finishes & 12 Farben (+ Kontrast-Saum):**
  - **Schnell-Looks:** 8 vorkonfigurierte Komplett-Looks für 1-Klick-Wechsel.
  - **Brüste-Schnitte (10):** Bikini, Knapp (Micro), Bandeau, Underboob, Cutout, Sideboob, Sling, X-Tape, Pasties (Rund / Herz / Stern / Kleeblatt) und Ohne.
  - **Po-Schnitte (10):** Bikini, Knapp (Cheeky), Brazilian, Tanga, String, G-String, Strappy, Herz-Cut, Keyhole und Ohne (inkl. geglättetem Bund-Übergang und sauberer Haut-AO).
  - **Stoff-Muster (26):** Uni, Blumen, Eiskristall, Sterne, Herbst-Karo, Konfetti, Kleeblatt, Leopard, Zebra, Kuh, Dirndl-Karo, Streifen, Punkte, Herzen, Spinnennetz, Camo, Regenbogen, Schlange, Gold-Wellen, Stars & Stripes, Fiesta, Tricolore, Pailletten, Ombré, Schachbrett und Kirschen.
  - **Stoff-Finishes (8 + Auto):** Stoff, Samt, Satin, Spitze, Netz / Fishnet, Latex, Glitzer und Holo — inkl. frei wählbarer Kontrast-Saum-/Bänderfarbe und Stoff-Glanz-Regler.
- **Realistische Haut, Größen-Morphing & 3D-Details:**
  - **7 Hautfarben** (*Porzellan, Hell, Natur, Oliv, Karamell, Braun, Dunkel*), stufenlose Regler für **Poren**, **Sommersprossen** und **Leberflecke**, separat schaltbarer **Wet Look** (glasklare abperlende Tautropfen) und **Oil Glow** (warm-goldener Sonnenöl-Glanz).
  - Nahtloses **3D-Größen-Morphing** für Brüste (`35 % – 175 %`) und Po (`50 % – 165 %`) sowie anpassbare 3D-Details mit eigener Federphysik.
- **Nativer Bewegungssensor, Physik, 120-BPM-Tanz-Melodie & 9 Effekt-Filter:**
  - 4 Physik-Stile (**Straff, Natürlich, Weich, Bounce**), elastisches Ziehen/Halten & 2-Finger-Druck, **Atmung**, **Eigenbewegung** sowie **Tanz-Modus (120 BPM)** mit 100 % lokal über Web Audio generierter Nu-Disco-/Pop-Melodie (zusätzlich zu Boink- & Glöckchen-Sound und Vibration).
  - **9 Ansicht-/Effekt-Filter:** Studio, Wärmebild, Gitter, Röntgen, Flüssigmetall, Seifenblase, Wackelpudding, Spannung und Wärmespuren.
  - **5 Grafikstufen** (*Auto, Niedrig, Mittel, Hoch, Ultra*) bei durchgehend konsistenter Farbdarstellung und automatischer Energiespar-Pause im Hintergrund.
- **PNG-Screenshots, Online-/Offline-Modus & 24h-Länder-Rennen:**
  - 1-Klick-**PNG-Screenshot** (Hintergrund + zentrierte 3D-Ansicht + optionales Glas-Wasserzeichen oben & unten) mit direktem Download im Browser und nativem MediaStore-Galerie-Export auf Android (`Pictures/Booboink`).
  - **100 % lokal im Offline-Modus** (ohne Werbung, ohne Accounts, ohne Tracking) oder optional im **Online-Modus** mit globalen Zählern und interaktiver 24h-Länder-Rennleiste (`site/race.php`).
  - **Automatische Spracherkennung** (Deutsch / Englisch) und kompakter **Multi-Plattform-Download-Hub** (`Apps`-Button) auf der öffentlichen Website.

---

## Plattform-Übersicht & Downloads

Alle fertigen Dateien findest du bei jedem Release unter [**GitHub Releases**](https://github.com/micv389/Booboink-app/releases/latest):

| Plattform | Datei im Release | Beschreibung |
| :--- | :--- | :--- |
| **Webserver / Webspace** | `Booboink-v*-Webserver.zip` | Komplettpaket (`index.html`, `race.php`, `.htaccess`, `js/`, `vendor/`, `.glb`) inkl. automatischem Website-Download-Hub |
| **Docker / ZimaOS / CasaOS** | `ghcr.io/micv389/booboink-app:latest` & `*-Docker.zip` | Multi-Arch Image (`amd64` + `arm64`) & fertige Compose-Dateien |
| **Windows (64-Bit)** | `Booboink-v*-Windows-x64.exe` | Eigenständige `.exe` — 100 % offline, Doppelklick startet im Browser (ohne Python) |
| **Ubuntu / Linux (64-Bit)** | `Booboink-v*-Linux-x64.tar.gz` | Vorkompilierte ELF-Binary inkl. Startskript (ohne Python) |
| **macOS (Apple Silicon)** | `Booboink-v*-macOS-arm64.zip` | Vorkompilierte Binary inkl. `.command`-Starter |
| **Hybrid PC (alle OS)** | `Booboink-v*-Hybrid-PC.zip` | `booboink.py` + `site/` + `start-windows.bat`, `start-linux.sh`, `start-macos.command` |
| **Android (8.0+ / Target API 35)** | `Booboink-v*-Android.apk` | 100 % eigenständige Offline-App (`de.micv.booboink`) mit nativem Sensor, Galerie-Export & Update-Push |

---

## Installation & Einrichtung

### 1. Webserver / Webspace (Apache, Nginx, Netcup, GitHub Pages)

1. `Booboink-v*-Webserver.zip` aus den [**GitHub Releases**](https://github.com/micv389/Booboink-app/releases/latest) herunterladen (oder direkt den Inhalt des Ordners `site/` verwenden).
2. Alle Dateien (`index.html`, `race.php`, `.htaccess`, `booboink.glb`, `booty.glb`, `js/`, `vendor/`, `favicon.svg`) in einen beliebigen Ordner auf deinen Webserver hochladen.
3. Im Browser unter `https://deine-domain.de/` aufrufen:
   - Die mitgelieferte `.htaccess` setzt passende MIME-Types, schützt `race_data.json` und aktiviert Komprimierung.
   - Über **HTTPS** funktioniert der Smartphone-Bewegungssensor direkt im mobilen Browser.
   - Besucher der öffentlichen Website erhalten automatisch den kompakten **`Apps`**-Download-Hub für Android, Windows, macOS, Linux & Docker.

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
  2. Der lokale Server startet 100 % eigenständig auf `http://127.0.0.1:8774` und öffnet deinen Browser mit angedockter Desktop-Seitenleiste.
  3. **LAN-Zugriff:** Mit `--lan` (oder `--lan --https` für den Handy-Bewegungssensor im WLAN) starten.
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

1. `Booboink-v*-Android.apk` aus den [**GitHub Releases**](https://github.com/micv389/Booboink-app/releases/latest) herunterladen und installieren (`minSdk 26` / Android 8.0+, `targetSdk 35` / Android 15).
2. **Sofort eigenständig startklar:** Alle 3D-Modelle (`booboink.glb`, `booty.glb`), Shader und Hintergründe liegen direkt lokal in der APK — **kein PC, kein Docker, keine Internetpflicht**.
3. **Native Integration:** Direkter `SensorManager`-Beschleunigungssensor ab Start, atomarer Galerie-Export für Screenshots (`Pictures/Booboink`) und native Update-Push-Benachrichtigungen mit 1-Klick-In-App-APK-Update.

---

## Update-System & Push-Benachrichtigungen

- **Automatische Prüfung (Apps & Desktop):** Alle 6 Stunden sowie jederzeit manuell unter **Zahnrad → System → Jetzt nach Updates suchen**.
- **1-Klick-Direktupdate:** Lädt und installiert das passende Release-Paket direkt für deine Plattform (Android-APK über `FileProvider`, Windows `.exe`, Linux/macOS-Binary oder Python/Docker-Selbst-Update mit Versions-Schutz).
- **Hinweis-Punkt, Banner & Android Push:** Bei einer neuen Version erscheint ein grüner Punkt am Zahnrad, ein sauber positioniertes Update-Banner und auf Android eine native System-Benachrichtigung.

---

## Automatisches Release-System (GitHub Actions)

Sobald ein neues Release-Tag `v*` (z. B. `v2.9.29`) gepusht oder erstellt wird, baut `.github/workflows/build-release.yml` vollautomatisch alle Plattformen parallel und hängt die fertigen Dateien ans Release an:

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
- **Inspiration:** Ausgewählte UI- & Feature-Ideen (Hintergründe, Screenshot-Export, Schnell-Looks, Haut-Details & Aktions-Buttons) sind inspiriert von [0xMiraqle/MIRAVA](https://github.com/0xMiraqle/MIRAVA), einzelne Physik-Konzepte (einseitige Zugbänder, Größen-Trägheit & Rotationskräfte) von [mino-minomushi/NatuPy](https://github.com/mino-minomushi/NatuPy) (beide MIT License).
- **Drittanbieter-Komponenten:** Three.js, Python, PyInstaller, certifi & AndroidX — Details siehe [`THIRD_PARTY_NOTICES.txt`](THIRD_PARTY_NOTICES.txt).
