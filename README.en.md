<div align="center">

![Booboink Banner](assets/banner-booboink-en.png)

# Booboink — Universal 3D Physics App

**[Deutsch](README.md)** · **[English](README.en.md)** · **[Live Demo (booboink.micv389.de)](https://booboink.micv389.de)**

### One Universal App for Every Platform: Web Server · Docker / ZimaOS · Windows · macOS · Ubuntu / Linux · Android
#### 3D Physics Engine, Native Motion Sensor, Auto Season Calendar, 22 Animated Scenes, 29 Costumes, 20 Cuts, 26 Patterns, 120 BPM Dance Mode, PNG Screenshots, 24h Country Race & 1-Click Updates

[![Release](https://img.shields.io/github/v/release/micv389/Booboink-app?include_prereleases&style=flat-square&color=d61a52&label=Release)](https://github.com/micv389/Booboink-app/releases)
[![Downloads](https://img.shields.io/github/downloads/micv389/Booboink-app/total?style=flat-square&color=8b5cf6&label=Downloads)](https://github.com/micv389/Booboink-app/releases)
[![License](https://img.shields.io/github/license/micv389/Booboink-app?style=flat-square&color=10b981&label=License)](LICENSE)
[![Platforms](https://img.shields.io/badge/Platforms-Web%20Server%20%7C%20Docker%20%7C%20Win%20%7C%20macOS%20%7C%20Linux%20%7C%20Android-0ea5e9?style=flat-square)](#installation--setup)
[![Docker](https://img.shields.io/badge/Docker-amd64%20%7C%20arm64-2496ed?style=flat-square&logo=docker&logoColor=white)](#2-docker--zimaos--casaos)
[![Android](https://img.shields.io/badge/Android-8.0%2B%20(API%2026%20%E2%80%A2%20Target%2035)-3ddc84?style=flat-square&logo=android&logoColor=white)](#6-android-app-apk--100-standalone)
[![Languages](https://img.shields.io/badge/Languages-Deutsch%20%7C%20English-6366f1?style=flat-square)](README.md)

<br>

[![Live Demo](https://img.shields.io/badge/Live%20Demo-booboink.micv389.de-10b981?style=for-the-badge)](https://booboink.micv389.de)
[![Download](https://img.shields.io/badge/Download-Releases%20%26%20All%20Platforms-d61a52?style=for-the-badge&logo=github&logoColor=white)](https://github.com/micv389/Booboink-app/releases/latest)

**Booboink (Universal Edition)** is a 100% offline, cross-platform evolution of the open-source adult 3D physics toy [Booboink](https://github.com/SlimeCodex/Booboink) (MIT): featuring a 4-tab glassmorphic UI with custom chip pickers, a docked right-hand desktop sidebar for large monitors, 22 animated backdrops, automatic seasonal & holiday styling, 29 costumes, 20 cuts, 26 procedural fabric patterns, 8 finishes, 7 skin tones with Wet Look & Oil Glow, 120 BPM Dance Mode with offline Web Audio synth groove, PNG screenshot export with glass watermark, 5 quality tiers, 24h Country Race, and 1-click self-updates.

![Booboink Desktop & Android Preview](assets/preview-booboink-en.png)

</div>

---

## Key Features

- **Modern 4-Tab Glass UI & Desktop Studio Sidebar:**
  - Clean main viewport with counter card, directly tappable **Calendar Auto badge**, floating **Hop / Shake / Dance** action buttons on the right edge, and split bottom dock.
  - Custom **glassmorphic inline chip pickers** (with color/pattern preview dots) replace native fullscreen dropdowns; panel transparency adjusts smoothly from `0%` to `100%`.
  - **Large Monitor & Desktop Mode (`>= 1024px`):** Full-height right-docked Settings sidebar beside the live interactive 3D stage, proportional scaling up to 4K, and keyboard shortcuts (`S` Settings, `Esc` Close, `Space` Hop).
- **22 Animated Backdrops & 3D Seasonal Effects:**
  - **12 seasonal backdrops** (*Fireworks, Christmas, Northern Lights, Valentine, Spring, Sakura, Autumn Forest, Halloween, Lanterns, Festival, Oktoberfest, Emerald*) plus **10 classic scenes** (*Studio, Beach, Sunset, Pool, Neon City, Red Club, Night Bridge, Bedroom, Nebula, Resort*) — all smoothly animated via offscreen caching (toggleable).
  - **7 jiggle-reactive 3D foreground particle effects** (*Gold Sparkles, Confetti, Hearts, Blossom Petals, Autumn Leaves, Clovers, Bats*) plus **3D Snow**, **3D Bunny Tail (Easter)**, and animated **3D Devil Tail (Halloween)**.
- **Automatic Season & International Holiday Calendar (`seasons.js`):**
  - Automatically matches costume, animated scene, and particle effect to the current season or international holiday (including movable holidays such as *Lunar New Year, Carnival, Easter, Diwali, Thanksgiving*).
- **29 Costumes, 20 Cuts, 26 Procedural Patterns, 8 Finishes & 12 Colors (+ Contrast Trim):**
  - **8 Quick Looks**, **10 Front Cuts** & **10 Rear Cuts**, **26 shader-rendered patterns**, and **8 finishes (+ Auto)**: Fabric, Velvet, Satin, Lace, Fishnet, Latex, Glitter, and Holo with contrast trim color and fabric shine controls.
- **Realistic Skin, 3D Size Morphing & Details:**
  - **7 skin tones** with adjustable **pores, freckles, and moles**, distinct **Wet Look** (crystal-clear gliding water beads) and **Oil Glow** (warm golden satin sheen), plus seamless 3D size morphing (`35%–175%` front, `50%–165%` rear).
- **Native Motion Sensor, 120 BPM Dance Melody & 9 Visual Filters:**
  - 4 physics styles (**Firm, Natural, Soft, Bounce**), elastic grab-hold-release + 2-finger poke, **Breathing**, **Idle Shimmy**, and **120 BPM Dance Mode** with an offline Web Audio Nu-Disco/Pop groove.
  - **9 Shader Modes** (*Studio, Thermal, Mesh, X-ray, Liquid Metal, Soap Bubble, Jelly, Stress Map, Touch Heat*) and **5 color-consistent Quality Tiers** (*Auto, Low, Medium, High, Ultra*).
- **PNG Screenshots, Offline/Online Modes & Website Download Hub:**
  - 1-click **PNG screenshots** (backdrop + centered 3D render + optional top & bottom glass watermark) saved via browser download or Android MediaStore gallery (`Pictures/Booboink`).
  - **100% local in Offline mode** (zero ads, accounts, or tracking) or optional **Online mode** with global counters & 24h Country Race (`site/race.php`), plus a built-in multi-platform **`Apps`** download hub on public web hosts.

---

## Platforms & Release Downloads

All prebuilt binaries, APK, and bundles are attached automatically to every [**GitHub Release**](https://github.com/micv389/Booboink-app/releases/latest):

| Platform | Release Asset | Description |
| :--- | :--- | :--- |
| **Web Server / Static Host** | `Booboink-v*-Webserver.zip` | Ready-to-upload bundle (`index.html`, `race.php`, `.htaccess`, `js/`, `vendor/`, `.glb`) with built-in multi-platform download hub |
| **Docker / ZimaOS / CasaOS** | `ghcr.io/micv389/booboink-app:latest` & `*-Docker.zip` | Multi-arch image (`amd64` + `arm64`) & Compose files |
| **Windows (64-bit)** | `Booboink-v*-Windows-x64.exe` | Standalone `.exe` — 100% offline, double-click to launch (no Python required) |
| **Ubuntu / Linux (64-bit)** | `Booboink-v*-Linux-x64.tar.gz` | Precompiled ELF binary + launcher script (no Python required) |
| **macOS (Apple Silicon)** | `Booboink-v*-macOS-arm64.zip` | Precompiled binary + `.command` launcher |
| **Hybrid PC (Any OS)** | `Booboink-v*-Hybrid-PC.zip` | `booboink.py` + `site/` + `start-windows.bat`, `start-linux.sh`, `start-macos.command` |
| **Android (8.0+ / Target API 35)** | `Booboink-v*-Android.apk` | 100% standalone offline app (`de.micv.booboink`) with native sensor, gallery export & push updates |

---

## Installation & Setup

### 1. Web Server / Static Hosting (Apache, Nginx, Shared Hosting, GitHub Pages)

1. Download `Booboink-v*-Webserver.zip` from [**GitHub Releases**](https://github.com/micv389/Booboink-app/releases/latest) (or upload the contents of `site/` directly).
2. Extract `index.html`, `race.php`, `.htaccess`, `booboink.glb`, `booty.glb`, `js/`, `vendor/`, and icons into any folder on your web server.
3. Open `https://your-domain.com/` — works immediately with HTTPS motion sensors and automatically exposes the compact **`Apps`** download hub for visitors.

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
1. Install `Booboink-v*-Android.apk` from [**GitHub Releases**](https://github.com/micv389/Booboink-app/releases/latest) (`minSdk 26` / Android 8.0+, `targetSdk 35` / Android 15).
2. **Launches standalone immediately:** All 3D assets, shaders, and animated scenes are bundled locally inside the APK with native `SensorManager` motion input, MediaStore gallery screenshot export, and automatic GitHub update push notifications.

---

## Automated Multi-Platform Releases (GitHub Actions)

Pushing any `v*` tag automatically syncs `site/` into `android/app/src/main/assets/www/`, builds **Windows `.exe`**, **Linux `.tar.gz`**, **macOS `.zip`**, **Hybrid PC `.zip`**, **Web Server Bundle `.zip`**, **Docker Bundle `.zip`**, **Android `.apk`**, pushes the **multi-arch Docker image** (`amd64` + `arm64`) to GHCR, and uploads a signed Google Play `.aab` exclusively as a GitHub Actions artifact (`play-store-android-aab`).

Optional Repository Secrets for persistent Android signing: `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS` (default `k`), and `KEY_PASSWORD`.

---

## License & Notices

- **License:** [MIT License](LICENSE) — based on [SlimeCodex/Booboink](https://github.com/SlimeCodex/Booboink).
- **Inspiration:** Selected UI & feature ideas (scenic backdrops, PNG screenshot capture, quick looks, skin details & action buttons) were inspired by [0xMiraqle/MIRAVA](https://github.com/0xMiraqle/MIRAVA), and select physics concepts (one-sided tension straps, size inertia & rotational forces) by [mino-minomushi/NatuPy](https://github.com/mino-minomushi/NatuPy) (both MIT License).
- **Third-Party Components:** Three.js, Python, PyInstaller, certifi & AndroidX — see [`THIRD_PARTY_NOTICES.txt`](THIRD_PARTY_NOTICES.txt).
