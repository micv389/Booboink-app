<div align="center">

![Booboink Banner](assets/banner-booboink.png)

# Booboink — Universal 3D-Physik-App

**[Deutsch](README.md)** · **[English](README.en.md)** · **[Live-Demo (booboink.micv389.de)](https://booboink.micv389.de)**

### Eine einzige App für alle Plattformen: Webserver · Docker / ZimaOS · Windows · macOS · Ubuntu / Linux · Android
#### 3D-Physik-Engine, Xiaomi Rückseitendisplay-Modus (17/18 Pro & Pro Max), Globaler Anime-Look (Cel-Shading), 26 animierte Szenen, 38 Kostüme, 14 Schnell-Looks, 20 Schnitte (inkl. 18+ / XXX-Modus), 26 Muster, 120-BPM-Tanz, PNG-Screenshots & 24h-Länder-Rennen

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

**Booboink v3.0.4 (Universal Edition)** ist eine vollständig offline lauffähige, plattformübergreifende Weiterentwicklung des Open-Source-3D-Physik-Simulators [Booboink](https://github.com/SlimeCodex/Booboink) (MIT) für Erwachsene: mit **Xiaomi Rückseitendisplay-Modus** für das **Xiaomi 17 Pro, 17 Pro Max, 18 Pro & 18 Pro Max** (komplett ohne ADB, Shizuku oder Root), globalem **Anime-Look (Cel-Shading)**, moderner 4-Tab-Glas-Oberfläche samt Desktop-Seitenleiste, **26 animierten Szenen**, **38 Kostümen**, **14 Schnell-Looks**, **20 Schnitten** inklusive optionalem **18+ / XXX-Modus**, **26 Stoff-Mustern**, **9 Finishes**, feinem Zoom (`0,55x–3,00x`), 120-BPM-Tanz-Modus, PNG-Screenshots, 5 Grafikstufen, 24h-Länder-Rennen und automatischen 1-Klick-Updates.

![Booboink Desktop & Android Vorschau](assets/preview-booboink.png)

</div>

---

## Inhaltsverzeichnis

- [Highlights in v3.0.0](#highlights-in-v300)
- [Funktionsumfang & Einstellungen](#funktionsumfang--einstellungen)
  - [Tab 1: Stil (Looks, Outfits, Farben & Materialien)](#tab-1-stil-looks-outfits-farben--materialien)
  - [Tab 2: Szene (Saison-Automatik, Hintergründe & Effekte)](#tab-2-szene-saison-automatik-hintergründe--effekte)
  - [Tab 3: Figur (Physik, Größen-Morphing, Haut-Details & Zoom)](#tab-3-figur-physik-größen-morphing-haut-details--zoom)
  - [Tab 4: System (Grafik, Sensor, 18+ / XXX-Modus, Rückdisplay, Online & Updates)](#tab-4-system-grafik-sensor-18--xxx-modus-rückdisplay-online--updates)
- [Xiaomi Rückseitendisplay-Modus (Android-APK)](#xiaomi-rückseitendisplay-modus-android-apk)
- [Plattform-Übersicht & Downloads](#plattform-übersicht--downloads)
- [Installation & Einrichtung](#installation--einrichtung)
- [Update-System & Push-Benachrichtigungen](#update-system--push-benachrichtigungen)
- [Automatisches Release-System (GitHub Actions)](#automatisches-release-system-github-actions)
- [Lizenz & Hinweise](#lizenz--hinweise)

---

## Highlights in v3.0.0

- **Xiaomi Rückseitendisplay-Modus (Android-APK, ohne ADB & Shizuku):** Automatische Erkennung für **Xiaomi 17 Pro, Xiaomi 17 Pro Max, Xiaomi 18 Pro & Xiaomi 18 Pro Max** mit abgespeckter 3D-Ansicht auf dem Zweitdisplay, Live-Bewegung & Touch, aktiver Anzeige auch bei gesperrtem Hauptdisplay, echter Kamera-Aussparung, Live-Fernbedienung & Zoom-Sync von vorne sowie sauberem Zurückschalten beim Ausschalten.
- **Globaler Anime-Look (2D-Cel-Shading):** Handgezeichnete 2-Ton-Cel-Schattierung für Haut, Outfits, X-Tape, Pasties und 3D-Details — kombinierbar mit allen Kostümen, Farben, Mustern und Szenen.
- **Optionaler 18+ / XXX-Modus:** Explizite Kleidungs-Schnitte (*Ohne* oben/unten und *Cutout*) sind standardmäßig ausgeblendet und lassen sich unter **System → Optionen** nach 18+-Altersbestätigung gezielt freischalten oder wieder deaktivieren.
- **Erweiterter & feiner Zoom (`0,55x – 3,00x`):** Präziser `0,01`-Schieberegler mit magnetischem Einrasten bei `1,00x`, feinen `0,10`-Schritten, Doppelklick/`1x`-Reset, Mausrad-Unterstützung und Live-Kopplung ans Rückseitendisplay.
- **38 Kostüme, 14 Schnell-Looks & 26 animierte Szenen:** Darunter 4 neue Anime-Welten (*Klassenzimmer, Onsen, Schrein, Maid-Café*) sowie passende Themen (*Schuluniform, Maid, Onsen, Miko, Bunny, Sakura*).
- **Verstecktes Easter Egg:** Für aufmerksame Entdecker ist außerdem ein kleines Easter Egg direkt in der App versteckt.

---

## Funktionsumfang & Einstellungen

### Oberfläche & Bedienung
- **4-Tab-Glas-Oberfläche:** Aufgeräumter Hauptbildschirm mit optionaler Zählerkarte, direkt antippbarer **Kalender-Automatik-Plakette**, schwebenden Aktions-Buttons (**Hüpfen**, **Schütteln**, **Tanz**) am rechten Rand und getrenntem unterem Dock.
- **Eigene Glas-Auswahlmenüs:** Pill-Chip-Auswahl mit Farb- und Muster-Vorschau ersetzt native Vollbild-Dropdowns; die Fenster-Transparenz lässt sich stufenlos von `0 %` bis `100 %` anpassen.
- **Desktop- & Großbildschirm-Modus (`>= 1024 px`):** Angedockte Seitenleiste rechts neben der interaktiven 3D-Bühne, saubere Zentrierung im Querformat, proportionale Skalierung bis 4K und Tastenkürzel (`S` Einstellungen, `Esc` Schließen, `Leertaste` Hüpfen, Mausrad Zoom).
- **Automatische Sprache:** Erkennt automatisch Deutsch oder Englisch (inkl. aller Menüs, Optionen und Hinweise).

### Tab 1: Stil (Looks, Outfits, Farben & Materialien)
- **Globaler Anime-Look:** Schaltet jederzeit zwischen realistischem Studio-Rendering und 2D-Anime-Cel-Shading um.
- **14 Schnell-Looks (1-Klick-Presets):** *Valentinstag, Disco, Sunset, Pool, Holo Cyber, Mitternacht, Wild, Latex Noir, Schuluniform, Maid, Onsen, Miko, Bunny* und *Sakura* — synchronisieren automatisch Kostüm, Farben, Finish, Hintergrund und Effekte.
- **38 Kostüme / Themen:** Alle Jahreszeiten, internationale Feiertage (*Weihnachten, Silvester, Karneval, Valentinstag, St. Patrick, Ostern, Flower Power, Pride, Oktoberfest, Halloween, Lunar New Year, Sakura, Cinco de Mayo, Midsommar, 4th of July, Bastille Day, Diwali, Día de Muertos, Thanksgiving*) sowie Themen-Outfits (*Matrose, Cowgirl, Safari, Cyber Neon, Leder/Lack, Disco, Sunset, Pool, Mitternacht, Schuluniform, Maid, Onsen, Miko, Bunny*).
- **20 Kleidungs-Schnitte:**
  - **Brüste (10):** Bikini, Knapp (Micro), Bandeau, Underboob, Sideboob, Sling, X-Tape, Pasties (Rund / Herz / Stern / Kleeblatt) sowie im 18+-Modus **Cutout** und **Ohne**.
  - **Po (10):** Bikini, Knapp (Cheeky), Brazilian, Tanga, String, G-String, Strappy, Herz-Cut, Keyhole sowie im 18+-Modus **Ohne**.
- **26 prozedurale Stoff-Muster:** Uni, Blumen, Eiskristall, Sterne, Herbst-Karo, Konfetti, Kleeblatt, Leopard, Zebra, Kuh, Dirndl-Karo, Streifen, Punkte, Herzen, Spinnennetz, Camo, Regenbogen, Schlange, Gold-Wellen, Stars & Stripes, Fiesta, Tricolore, Pailletten, Ombré, Schachbrett und Kirschen.
- **9 Stoff-Finishes & 12 Farben (+ Kontrast-Saum):** Auto, Stoff, Samt, Satin, Spitze, Netz / Fishnet, Latex, Glitzer und Holo mit frei wählbarer Hauptfarbe, Kontrast-Saum-/Bänderfarbe und Stoff-Glanz-Regler.
- **9 Effekt-Filter:** Studio, Wärmebild, Gitter, Röntgen, Flüssigmetall, Seifenblase, Wackelpudding, Spannung und Wärmespuren.

### Tab 2: Szene (Saison-Automatik, Hintergründe & Effekte)
- **Automatischer Jahreszeiten- & Feiertags-Kalender (`seasons.js`):** Wählt Kostüm, animierte Szene und Partikel automatisch passend zum aktuellen Datum (inkl. beweglicher Feiertage) — jederzeit mit einem Tipp pausierbar.
- **26 animierte Hintergründe:**
  - **12 Saison-Szenen:** Feuerwerk, Weihnachten, Nordlichter, Valentinstag, Frühling, Sakura, Herbstwald, Halloween, Lichterfest, Festival, Wiesn, Smaragd.
  - **10 klassische Szenen:** Studio, Strand, Sunset, Pool, Neon-City, Red Club, Nachtbrücke, Schlafzimmer, Nebula, Resort.
  - **4 Anime-Szenen:** Klassenzimmer, Onsen, Schrein, Maid-Café.
  - Alle Hintergründe laufen per Offscreen-Cache stromsparend live animiert (Animation optional abschaltbar).
- **8 Saison-Effekte & 3D-Accessoires:** *Ohne, Gold-Funken, Konfetti, Herzen, Blütenblätter, Herbstlaub, Kleeblätter, Fledermäuse* plus separat schaltbarer **3D-Schnee**, **3D-Hasenschwanz** und animierter **3D-Teufelsschwanz**.

### Tab 3: Figur (Physik, Größen-Morphing, Haut-Details & Zoom)
- **4 Physik-Profile:** **Straff**, **Natürlich**, **Weich** und **Bounce** — mit einseitigen Zugbändern, größenabhängiger Trägheit, Rotationskräften, elastischem Ziehen/Halten und 2-Finger-Druck (Soft-Poke).
- **Bewegungsmodi:** Sanfte **Atmung**, **Eigenbewegung (Shimmy)** und **120-BPM-Tanz-Modus** mit 100 % lokal per Web Audio generierter Nu-Disco-/Pop-Melodie.
- **3D-Größen-Morphing & Details:** Stufenlose Größen-Regler + Presets für **Brüste** (`35 % – 175 %`) und **Po** (`50 % – 165 %`) sowie anpassbare Vorhof- und Nippel-Größe.
- **Hautfarben & Mikrodetails:** **7 Hauttöne** (*Porzellan, Hell, Natur, Oliv, Karamell, Braun, Dunkel*), Regler für **Poren**, **Sommersprossen** und **Muttermale**, separat schaltbarer **Wet Look** (abperlende Tautropfen) und **Oil Glow** (Sonnenöl-Glanz).
- **Feiner Zoom (`0,55x – 3,00x`):** Schieberegler in `0,01`-Schritten mit Einrasten bei `1,00x`, `+`/`-`-Buttons in `0,10`-Schritten sowie Doppelklick oder `1x` für den exakten Standard-Ausschnitt.

### Tab 4: System (Grafik, Sensor, 18+ / XXX-Modus, Rückdisplay, Online & Updates)
- **5 Grafikstufen:** *Auto, Niedrig, Mittel, Hoch, Ultra* bei konsistenter Farbdarstellung und automatischer Energiespar-Pause im Hintergrund.
- **Bewegungssensor:** 3 Empfindlichkeitsstufen (**Sanft, Normal, Stark**).
- **Optionen:** **Ton** (Boink, Glöckchen & Tanz-Melodie), **Vibration**, **Zähler anzeigen**, **FPS anzeigen**, **Screenshot-Wasserzeichen** sowie **XXX-Modus (18+)** mit Altersbestätigung.
- **PNG-Screenshots:** 1-Klick-Export (Hintergrund + zentrierte 3D-Ansicht + optionales Glas-Wasserzeichen) als Browser-Download oder direkt in die Android-Galerie (`Pictures/Booboink`).
- **Online- & Offline-Modus (24h-Länder-Rennen):** Standardmäßig 100 % lokal & offline (ohne Werbung, Accounts oder Tracking); optional zuschaltbarer Online-Modus mit globalen Zählern, 24h-Länder-Rennleiste (`site/race.php`) und frei konfigurierbarer Server-URL.
- **Rückseitendisplay-Bereich:** Erscheint automatisch ausschließlich auf unterstützten Xiaomi-Pro-Geräten (siehe nächster Abschnitt).
- **Update-Prüfung & Multi-Plattform-Download-Hub:** Manuelle und automatische Update-Suche sowie kompakter `Apps`-Download-Hub auf öffentlichen Webservern.

---

## Xiaomi Rückseitendisplay-Modus (Android-APK)

Die Android-APK erkennt automatisch die folgenden vier Geräte mit eingebautem Rückseitendisplay — auf allen anderen Smartphones, Desktops und im Browser bleibt die Funktion komplett ausgeblendet:

- **Xiaomi 17 Pro**
- **Xiaomi 17 Pro Max**
- **Xiaomi 18 Pro**
- **Xiaomi 18 Pro Max**

### Funktionsweise (100 % ohne ADB, Shizuku oder Root)
- **Schnellstart & Live-Fernbedienung:** Über den Rückdisplay-Button oben rechts oder unter **System → Rückseitendisplay** lässt sich das Zweitdisplay ein- und ausschalten. Jede Änderung auf der Vorderseite (Figur, Outfit, Anime-Look, Größe, Szene, Effekte und Zoom) wird live nach hinten synchronisiert.
- **Abgespeckte 3D-Ansicht hinten:** Auf dem Rückdisplay laufen ausschließlich 3D-Modell und animierter Hintergrund (ohne HUD, stumm geschaltet) inklusive eigenem Beschleunigungssensor zum Live-Wackeln und direkter Touch-Interaktion.
- **Dynamischer Zoom & Kamera-Aussparung:** *Kamerabereich aussparen* ist standardmäßig aktiv: Der animierte Hintergrund läuft vollflächig über das gesamte Rückdisplay (ohne schwarzen Kasten links), während das 3D-Modell sauber im freien Bereich rechts neben den Kameralinsen zentriert bleibt. Der Grund-Zoom passt sich dynamisch an Figur und Größe an und folgt gleichzeitig live dem Zoom der Vorderseite.
- **Bleibt auch bei gesperrtem Display aktiv:** Über den integrierten Vordergrund-Dienst (`RearKeeperService`) und die 3 HyperOS-Freigaben (*Über anderen Apps einblenden*, *Fenster im Hintergrund öffnen*, *Autostart* — beim ersten Einschalten mit Hinweis und Direkt-Sprung verlinkt) bleibt die Anzeige auch nach dem Sperren des Hauptdisplays sichtbar.
- **Akkuschonend & sauberes Beenden:** Sobald das Rückdisplay dunkel wird, pausieren WebGL und Sensor automatisch. Beim Ausschalten gibt Booboink das Rückdisplay sofort sauber an die Standard-Anzeige oder deine aktive Rückdisplay-App frei. Über die laufende Benachrichtigung (oder Hochwischen am unteren Rand) lässt sich zudem jederzeit kurz die Xiaomi-Uhr einblenden oder der Modus stoppen.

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
| **Android (8.0+ / Target API 35)** | `Booboink-v*-Android.apk` | 100 % eigenständige Offline-App (`de.micv.booboink`) mit nativem Sensor, Xiaomi-Rückdisplay, Galerie-Export & Update-Push |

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
3. **Native Integration:** Direkter `SensorManager`-Beschleunigungssensor ab Start, Xiaomi Rückseitendisplay-Modus (17/18 Pro & Pro Max), atomarer Galerie-Export für Screenshots (`Pictures/Booboink`) und native Update-Push-Benachrichtigungen mit 1-Klick-In-App-APK-Update.

---

## Update-System & Push-Benachrichtigungen

- **Automatische Prüfung (Apps & Desktop):** Direkt beim Öffnen der App im Hintergrund, bei Rückkehr aus dem Hintergrund sowie alle 30 Minuten im laufenden Betrieb (und jederzeit manuell unter **Zahnrad → System → Jetzt nach Updates suchen**).
- **1-Klick-Direktupdate:** Lädt und installiert das passende Release-Paket direkt für deine Plattform (Android-APK über `FileProvider`, Windows `.exe`, Linux/macOS-Binary oder Python/Docker-Selbst-Update mit Versions-Schutz).
- **Hinweis-Punkt, Banner & Android Push:** Bei einer neuen Version erscheint ein grüner Punkt am Zahnrad, ein sauber positioniertes Update-Banner und auf Android eine native System-Benachrichtigung.

---

## Automatisches Release-System (GitHub Actions)

Sobald ein neues Release-Tag `v*` (z. B. `v3.0.0`) gepusht oder erstellt wird, baut `.github/workflows/build-release.yml` vollautomatisch alle Plattformen parallel und hängt die fertigen Dateien ans Release an:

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
- **Inspiration:** Ausgewählte UI- & Feature-Ideen (Hintergründe, Screenshot-Export, Schnell-Looks, Haut-Details & Aktions-Buttons) sind inspiriert von [0xMiraqle/MIRAVA](https://github.com/0xMiraqle/MIRAVA), einzelne Physik-Konzepte (einseitige Zugbänder, Größen-Trägheit & Rotationskräfte) von [mino-minomushi/NatuPy](https://github.com/mino-minomushi/NatuPy) und die Rückseitendisplay-Architektur von [micv389/Rueckdisplay-Mod](https://github.com/micv389/Rueckdisplay-Mod) (alle MIT License).
- **Drittanbieter-Komponenten:** Three.js, Python, PyInstaller, certifi & AndroidX — Details siehe [`THIRD_PARTY_NOTICES.txt`](THIRD_PARTY_NOTICES.txt).
