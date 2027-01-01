<div align="center">

![Booboink Banner](assets/banner-booboink-en.png)

# Booboink — Universal 3D Physics App

**[Deutsch](README.md)** · **[English](README.en.md)**

### One Universal App for Every Platform: Web Server · Docker / ZimaOS · Windows · macOS · Ubuntu / Linux · Android
#### 3D Physics Engine, Native Motion Sensor, Auto Season Calendar, 29 Costumes, 20 Cuts, 22 Patterns, 9 Visual Modes & Auto GitHub Updates

[![Release](https://img.shields.io/github/v/release/micv389/Booboink-app?include_prereleases&style=flat-square&color=d61a52&label=Release)](https://github.com/micv389/Booboink-app/releases)
[![Downloads](https://img.shields.io/github/downloads/micv389/Booboink-app/total?style=flat-square&color=8b5cf6&label=Downloads)](https://github.com/micv389/Booboink-app/releases)
[![License](https://img.shields.io/github/license/micv389/Booboink-app?style=flat-square&color=10b981&label=License)](LICENSE)
[![Platforms](https://img.shields.io/badge/Platforms-Web%20Server%20%7C%20Docker%20%7C%20Win%20%7C%20macOS%20%7C%20Linux%20%7C%20Android-0ea5e9?style=flat-square)](#installation--setup)
[![Docker](https://img.shields.io/badge/Docker-amd64%20%7C%20arm64-2496ed?style=flat-square&logo=docker&logoColor=white)](#2-docker--zimaos--casaos)
[![Android](https://img.shields.io/badge/Android-8.0%2B%20APK-3ddc84?style=flat-square&logo=android&logoColor=white)](#6-android-app-apk--100-standalone)
[![Languages](https://img.shields.io/badge/Languages-Deutsch%20%7C%20English-6366f1?style=flat-square)](README.md)

<br>

[![Download](https://img.shields.io/badge/Download-Releases%20%26%20All%20Platforms-d61a52?style=for-the-badge&logo=github&logoColor=white)](https://github.com/micv389/Booboink-app/releases)

**Booboink (Universal Edition)** is a 100% offline, cross-platform evolution of the open-source adult 3D physics toy [Booboink](https://github.com/SlimeCodex/Booboink) (MIT): featuring a clean mobile & desktop interface, adjustable translucent settings sheet behind the corner gear button, native Android accelerometer bridge, automatic seasonal & holiday outfits, 29 international holiday & seasonal costumes, 20 clothing cuts, 22 procedural patterns, 7 realistic skin tones, 4 physics profiles, persistent local counters, and automatic GitHub release checks with Android push notifications.

![Booboink Desktop & Android Preview](assets/preview-booboink-en.png)

</div>

---

## Key Features

- **Clean UI & Adjustable Translucent Settings:** Minimal main viewport with persistent `Boinks` / `Jiggles` counters, corner gear button, and quick `Boobies` / `Booty` toggle. Adjust the settings sheet opacity smoothly from `0%` (crystal clear) to `100%` (solid) to preview every change live.
- **Native Motion Sensor & 4 Physics Profiles:** Shake, tilt, or drag with mouse or multi-touch. On Android, `MainActivity.java` streams native `SensorManager` (`TYPE_ACCELEROMETER`) readings immediately on launch with zero tap required. Choose between **Firm**, **Natural**, **Soft**, and **Bounce** physics.
- **Automatic Season & International Holiday Calendar (`seasons.js`):** Starts automatically dressed for the current season or international holiday with natural buffer windows: **Christmas & Advent**, **New Year's Eve**, **Winter**, **Lunar New Year** (movable), **Carnival** (movable), **Valentine's Day**, **St. Patrick's Day**, **Easter** (movable + 3D Bunny Tail), **Sakura / Cherry Blossom** (Japan), **Spring**, **May Day**, **Cinco de Mayo** (Mexico), **Midsommar** (Scandinavia), **Pride**, **4th of July** (USA), **Bastille Day** (France), **Summer**, **Oktoberfest**, **Halloween**, **Día de los Muertos** (Mexico), **Diwali** (India, movable), **Autumn**, and **Thanksgiving** (USA, movable).
- **29 Costumes & Themes:** All 4 seasons, 19 international holidays & festivals, plus 6 bonus styles (Standard, Sailor, Cowgirl, Safari, Cyber Neon, Leather / Latex).
- **20 Clothing Cuts, 22 Procedural Patterns, 7 Finishes & 12 Colors:** Independent front & rear cuts (Bikini, Micro, Bandeau, Underboob, Cutout, X-Tape, Pasties, Cheeky, Tanga, String, G-String, Strappy, Heart Cutout, None), 12 crisp shader patterns (Solid, Leopard, Zebra, Cow, Gingham, Stripes, Polka Dots, Hearts, Cobweb, Camo, Rainbow, Snake), and 7 finishes (Fabric, Velvet, Satin, Lace, Fishnet, Latex, Glitter).
- **7 Skin Tones & 9 Visual Modes:** Porcelain, Fair, Natural, Olive, Caramel, Brown, and Deep skin tones with matched shading, plus direct access to Studio, Thermal, Mesh, X-ray, Liquid Metal, Soap Bubble, Jelly, Stress Map, and Touch Heat shaders.
- **1-Click Self-Updater (with Version Guard) & Push Notifications (All Platforms):** Checks GitHub Releases every 6 hours and on demand under *Gear → System & GitHub-Updates*, supports optional private-repo tokens (`BOOBOINK_GITHUB_TOKEN`), sends native Android push notifications, and updates directly in 1 click (Docker/Python, Windows `.exe`, Linux/macOS binary, and native Android in-app APK installer via `FileProvider`).

---

## Platforms & Release Downloads

All prebuilt binaries, APK, and bundles are attached automatically to every [**GitHub Release**](https://github.com/micv389/Booboink-app/releases):

| Platform | Release Asset | Description |
| :--- | :--- | :--- |
| **Web Server / Static Host** | `Booboink-v*-Webserver.zip` | Ready-to-upload static bundle (`index.html`, `.htaccess`, `js/`, `vendor/`, `.glb`) — unzip to any web folder & play |
| **Docker / ZimaOS / CasaOS** | `ghcr.io/micv389/booboink-app:latest` & `*-Docker.zip` | Multi-arch image (`amd64` + `arm64`) & Compose files |
| **Windows (64-bit)** | `Booboink-v*-Windows-x64.exe` | Standalone `.exe` — double-click to launch (no Python required) |
| **Ubuntu / Linux (64-bit)** | `Booboink-v*-Linux-x64.tar.gz` | Precompiled ELF binary + launcher script (no Python required) |
| **macOS (Apple Silicon)** | `Booboink-v*-macOS-arm64.zip` | Precompiled binary + `.command` launcher |
| **Hybrid PC (Any OS)** | `Booboink-v*-Hybrid-PC.zip` | `booboink.py` + `site/` + `start-windows.bat`, `start-linux.sh`, `start-macos.command` |
| **Android (8.0+)** | `Booboink-v*-Android.apk` | 100% standalone offline app (`de.micv.booboink`) with native sensor & push updates |

---

## Installation & Setup

### 1. Web Server / Static Hosting (Apache, Nginx, Shared Hosting, GitHub Pages)

1. Download `Booboink-v*-Webserver.zip` from [**GitHub Releases**](https://github.com/micv389/Booboink-app/releases) (or upload the contents of `site/` directly).
2. Extract `index.html`, `.htaccess`, `booboink.glb`, `booty.glb`, `js/`, `vendor/`, and icons into any folder on your web server (e.g. `/booboink/`).
3. Open `https://your-domain.com/booboink/` — works with zero backend (Apache MIME types & compression are preconfigured in `.htaccess`, and HTTPS enables mobile browser motion sensors).

### 2. Docker / ZimaOS / CasaOS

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

Run & update:
```bash
docker compose pull && docker compose up -d
```
Open **`http://<SERVER-IP>:8774`** in your browser.

### 3. Windows (`.exe` or Hybrid `.bat`)
- **Standalone `.exe`:** Download and double-click `Booboink-v*-Windows-x64.exe`. Starts locally on `http://127.0.0.1:8774` and opens your browser. Pass `--lan --https` to test motion input from a phone on your LAN.
- **Hybrid `.bat`:** Extract `Booboink-v*-Hybrid-PC.zip` (requires Python 3) and double-click `start-windows.bat`.

### 4. Ubuntu / Linux
```bash
tar -xzf Booboink-v*-Linux-x64.tar.gz
chmod +x Booboink-Linux-x64
./Booboink-Linux-x64
```
Or run `./start-linux.sh` from the Hybrid PC archive with Python 3.

### 5. macOS
Extract `Booboink-v*-macOS-arm64.zip` and run `start-macos.command` (first launch: Right-click → **Open**, or `xattr -dr com.apple.quarantine .`). Intel Macs can run `Booboink-v*-Hybrid-PC.zip` with Python 3.

### 6. Android App (APK — 100% Standalone)
1. Install `Booboink-v*-Android.apk` from [**GitHub Releases**](https://github.com/micv389/Booboink-app/releases).
2. **Launches standalone immediately:** All 3D assets and shaders are bundled locally inside the APK with native `SensorManager` motion input and automatic GitHub update push notifications.

---

## Automated Multi-Platform Releases (GitHub Actions)

Pushing any `v*` tag automatically syncs `site/` into `android/app/src/main/assets/www/`, builds **Windows `.exe`**, **Linux `.tar.gz`**, **macOS `.zip`**, **Hybrid PC `.zip`**, **Web Server Bundle `.zip`**, **Docker Bundle `.zip`**, **Android `.apk`**, pushes the **multi-arch Docker image** (`amd64` + `arm64`) to GHCR, and uploads a signed Google Play `.aab` exclusively as a GitHub Actions artifact (`play-store-android-aab`).

Optional Repository Secrets for persistent Android signing: `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS` (default `k`), and `KEY_PASSWORD`.

---

## License & Notices

- **License:** [MIT License](LICENSE) — based on [SlimeCodex/Booboink](https://github.com/SlimeCodex/Booboink).
- **Inspiration:** Selected ideas for scenic backdrops, PNG screenshot capture, quick looks, skin details, and action buttons were inspired by [0xMiraqle/MIRAVA](https://github.com/0xMiraqle/MIRAVA) (MIT License).
- **Third-Party Components:** Three.js, Python, PyInstaller, certifi & AndroidX — see [`THIRD_PARTY_NOTICES.txt`](THIRD_PARTY_NOTICES.txt).
