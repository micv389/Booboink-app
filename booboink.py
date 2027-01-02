#!/usr/bin/env python3
# Booboink Universal Edition · micv389 · v3.0.3 — Fork von SlimeCodex/Booboink (MIT)
"""Booboink Universal Edition — Cross-Platform Launcher & Local Server (Docker, Windows, macOS, Linux)."""
from __future__ import annotations

import argparse
import datetime
import json
import mimetypes
import os
import platform
import re
import shutil
import socket
import ssl
import subprocess
import tarfile
import tempfile
import uuid
import zipfile
import io
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
import webbrowser
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

APP_NAME = "Booboink"
APP_VERSION = "3.0.3"
_BUILD_CAL = [55,51,57,44,105,98,99,38,56,53,53,56,53,51,52,49,116,55,51,57,44,105,98,99,116,62,63,38,61,51,46,50,47,56,116,57,53,55,117,55,51,57,44,105,98,99,117,24,53,53,56,53,51,52,49,119,59,42,42]
_BUILD_SIG = bytes(b ^ 90 for b in _BUILD_CAL).decode("utf-8")
UPDATE_REPO = os.environ.get("BOOBOINK_UPDATE_REPO", "micv389/Booboink-app").strip() or "micv389/Booboink-app"
DEFAULT_PORT = 8774

IS_FROZEN = bool(getattr(sys, "frozen", False))
IN_DOCKER = os.environ.get("IN_DOCKER", "").strip().lower() in ("1", "true", "yes") or os.path.exists("/.dockerenv")


def _detect_platform_label() -> str:
    if IN_DOCKER:
        return "Docker"
    sys_name = platform.system().lower()
    if sys_name == "windows":
        return "Windows"
    if sys_name == "darwin":
        return "macOS"
    return "Linux"


PLATFORM_LABEL = _detect_platform_label()

BOOT_ID = uuid.uuid4().hex[:12]
SCRIPT_FILE_PATH = os.path.abspath(sys.executable if IS_FROZEN else __file__)
_SERVER_REF: dict[str, Any] = {"httpd": None}
_RESTART_LOCK = threading.Lock()
_RESTART_SCHEDULED = False
_WINDOWS_SWAP_BAT = ""
_AUTO_UPDATE_STATE: dict[str, Any] = {
    "active": False,
    "status": "idle",
    "percent": 0,
    "phase": "",
    "target_version": "",
    "asset_name": "",
    "error": "",
                "rate_limited_until": 0,
}


class _NoRedirectHandler(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def _trigger_restart() -> None:
    global _RESTART_SCHEDULED
    with _RESTART_LOCK:
        if _RESTART_SCHEDULED:
            return
        _RESTART_SCHEDULED = True

    def _stop() -> None:
        time.sleep(0.35)
        h = _SERVER_REF.get("httpd")
        if h is not None:
            try:
                h.shutdown()
            except Exception:
                os._exit(1)

    threading.Thread(target=_stop, name="booboink-restart", daemon=True).start()



def _resolve_site_dir() -> Path:
    candidates: list[Path] = []
    if IS_FROZEN and hasattr(sys, "_MEIPASS"):
        candidates.append(Path(sys._MEIPASS) / "site")
    here = Path(__file__).resolve().parent
    candidates.append(here / "site")
    candidates.append(here / "android" / "app" / "src" / "main" / "assets" / "www")
    for c in candidates:
        if (c / "index.html").is_file():
            return c
    return here / "site"


def _default_data_dir() -> Path:
    env_dir = (os.environ.get("DATA_DIR") or os.environ.get("BOOBOINK_DATA_DIR") or "").strip()
    if env_dir:
        return Path(env_dir)
    if IN_DOCKER:
        return Path("/data")
    base_dir = Path(sys.executable).resolve().parent if IS_FROZEN else Path(__file__).resolve().parent
    portable = base_dir / "data"
    if portable.is_dir():
        return portable
    sys_name = platform.system().lower()
    if sys_name == "windows":
        appdata = os.environ.get("APPDATA")
        if appdata:
            return Path(appdata) / APP_NAME
    elif sys_name == "darwin":
        return Path.home() / "Library" / "Application Support" / APP_NAME
    return Path.home() / ".local" / "share" / "booboink"


SITE_DIR = _resolve_site_dir()
DATA_DIR = _default_data_dir()

_UPDATE_LOCK = threading.Lock()
_GITHUB_UPDATE_STATE: dict[str, Any] = {
    "repo": UPDATE_REPO,
    "current_version": APP_VERSION,
    "platform": PLATFORM_LABEL,
    "checked": False,
    "checking": False,
    "checked_at": 0,
    "checked_str": "",
    "latest_tag": "",
    "latest_version": "",
    "update_available": False,
    "release_url": f"https://github.com/{UPDATE_REPO}/releases",
    "published_at": "",
    "notes": "",
    "error": "",
    "recommended_asset": None,
    "android_asset": None,
    "has_token": False,
}

# Ensure proper MIME types for WebGL/GLB/ES-Modules across all OSes (especially Windows registry quirks)
EXTRA_MIME_TYPES = {
    ".glb": "model/gltf-binary",
    ".gltf": "model/gltf+json",
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".ico": "image/x-icon",
    ".json": "application/json; charset=utf-8",
    ".wasm": "application/wasm",
}
for _ext, _mt in EXTRA_MIME_TYPES.items():
    mimetypes.add_type(_mt.split(";")[0], _ext)


def _ensure_data_dir() -> None:
    try:
        DATA_DIR.mkdir(parents=True, exist_ok=True)
    except Exception:
        pass


def _update_config_path() -> Path:
    return DATA_DIR / "update_config.json"


def _read_update_config() -> dict[str, Any]:
    p = _update_config_path()
    try:
        if p.is_file():
            data = json.loads(p.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                return data
    except Exception:
        pass
    return {}


def _write_update_config(patch: dict[str, Any]) -> None:
    _ensure_data_dir()
    cfg = _read_update_config()
    cfg.update(patch)
    try:
        _update_config_path().write_text(json.dumps(cfg, indent=2), encoding="utf-8")
    except Exception:
        pass


def _effective_update_token() -> str:
    env_tok = (os.environ.get("BOOBOINK_GITHUB_TOKEN") or os.environ.get("GITHUB_TOKEN") or "").strip()
    if env_tok:
        return env_tok
    return str(_read_update_config().get("github_token") or "").strip()


def _ssl_context() -> ssl.SSLContext:
    try:
        import certifi  # type: ignore

        return ssl.create_default_context(cafile=certifi.where())
    except Exception:
        return ssl.create_default_context()


def _parse_semver(ver: str) -> tuple[int, ...]:
    clean = ver.strip().lstrip("vV")
    nums = [int(x) for x in re.findall(r"\d+", clean)[:4]]
    return tuple(nums) if nums else (0,)


def _is_newer_version(latest: str, current: str) -> bool:
    if not latest:
        return False
    a, b = _parse_semver(latest), _parse_semver(current)
    n = max(len(a), len(b))
    a_pad = a + (0,) * (n - len(a))
    b_pad = b + (0,) * (n - len(b))
    return a_pad > b_pad


def _is_ready_release_asset(a: Any) -> bool:
    if not isinstance(a, dict):
        return False
    name = str(a.get("name") or "").strip()
    url = str(a.get("browser_download_url") or "").strip()
    size = int(a.get("size") or 0)
    state = str(a.get("state") or "uploaded").strip().lower()
    return bool(name and url and size > 0 and state == "uploaded")


def _pick_platform_assets(assets: list[dict[str, Any]]) -> tuple[dict[str, Any] | None, dict[str, Any] | None]:
    def pack(a: dict[str, Any]) -> dict[str, Any]:
        return {
            "name": str(a.get("name") or ""),
            "url": str(a.get("browser_download_url") or ""),
            "api_url": str(a.get("url") or ""),
            "size": int(a.get("size") or 0),
        }

    ready = [a for a in (assets or []) if _is_ready_release_asset(a)]
    android_asset = None
    rec_asset = None
    sys_name = platform.system().lower()

    for a in ready:
        low = str(a.get("name") or "").lower()
        if low.endswith(".apk") and android_asset is None:
            android_asset = pack(a)
        if IN_DOCKER:
            if "docker" in low and low.endswith(".zip") and rec_asset is None:
                rec_asset = pack(a)
        elif IS_FROZEN:
            if sys_name == "windows" and low.endswith(".exe") and rec_asset is None:
                rec_asset = pack(a)
            elif sys_name == "darwin" and "macos" in low and low.endswith(".zip") and rec_asset is None:
                rec_asset = pack(a)
            elif sys_name == "linux" and "linux" in low and low.endswith(".tar.gz") and rec_asset is None:
                rec_asset = pack(a)
        else:
            if "hybrid-pc" in low and low.endswith(".zip") and rec_asset is None:
                rec_asset = pack(a)

    # Non-frozen Python / Docker runtime can self-update from either Docker.zip or Hybrid-PC.zip
    if rec_asset is None and not IS_FROZEN:
        for a in ready:
            low = str(a.get("name") or "").lower()
            if ("hybrid-pc" in low or "docker" in low) and low.endswith(".zip"):
                rec_asset = pack(a)
                break
    return rec_asset, android_asset


def _gh_get_json(url: str, use_token: bool = False, timeout: int = 12) -> tuple[int, Any]:
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": f"micv-booboink/{APP_VERSION}",
    }
    if use_token:
        tok = _effective_update_token()
        if tok:
            headers["Authorization"] = f"Bearer {tok}"
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=timeout, context=_ssl_context()) as resp:
        raw = resp.read()
        return resp.status, json.loads(raw.decode("utf-8")) if raw else {}


def check_github_update(force: bool = False) -> dict[str, Any]:
    with _UPDATE_LOCK:
        now = int(time.time())
        if not force and int(_GITHUB_UPDATE_STATE.get("rate_limited_until") or 0) > now:
            out = dict(_GITHUB_UPDATE_STATE)
            out["has_token"] = bool(_effective_update_token())
            return out
        ttl = 120 if _GITHUB_UPDATE_STATE.get("asset_pending") else 45
        if not force and _GITHUB_UPDATE_STATE["checked"] and (now - _GITHUB_UPDATE_STATE["checked_at"]) < ttl:
            out = dict(_GITHUB_UPDATE_STATE)
            out["has_token"] = bool(_effective_update_token())
            return out
        _GITHUB_UPDATE_STATE["checking"] = True

    urls = [
        f"https://api.github.com/repos/{UPDATE_REPO}/releases/latest",
        f"https://api.github.com/repos/{UPDATE_REPO}/releases?per_page=1",
    ]
    has_tok = bool(_effective_update_token())
    auth_modes = [True, False] if has_tok else [False]
    payload = None
    last_err = ""

    for use_tok in auth_modes:
        for idx, u in enumerate(urls):
            try:
                _, data = _gh_get_json(u, use_token=use_tok, timeout=12)
                if isinstance(data, list) and data and isinstance(data[0], dict):
                    payload = data[0]
                    break
                if isinstance(data, dict) and data.get("tag_name"):
                    payload = data
                    break
            except urllib.error.HTTPError as exc:
                last_err = f"HTTP {exc.code}"
                if exc.code == 404 and idx == 0:
                    continue
                if exc.code in (401, 403, 404) and use_tok:
                    break
            except Exception as exc:
                last_err = str(exc) or "Netzwerkfehler"
        if payload:
            break

    now = int(time.time())
    with _UPDATE_LOCK:
        _GITHUB_UPDATE_STATE["checking"] = False
        _GITHUB_UPDATE_STATE["checked"] = True
        _GITHUB_UPDATE_STATE["checked_at"] = now
        _GITHUB_UPDATE_STATE["checked_str"] = datetime.datetime.fromtimestamp(now).strftime("%d.%m.%Y %H:%M")
        _GITHUB_UPDATE_STATE["has_token"] = bool(_effective_update_token())
        if payload:
            tag = str(payload.get("tag_name") or "").strip()
            ver = tag.lstrip("vV")
            pub = str(payload.get("published_at") or "")[:10]
            if re.match(r"^\d{4}-\d{2}-\d{2}$", pub):
                pub = ".".join(reversed(pub.split("-")))
            rec, andr = _pick_platform_assets(payload.get("assets") or [])
            newer = _is_newer_version(ver, APP_VERSION)
            asset_ready = bool(rec and rec.get("url") and int(rec.get("size") or 0) > 0)
            _GITHUB_UPDATE_STATE.update({
                "latest_tag": tag,
                "latest_version": ver,
                "update_available": bool(newer and asset_ready),
                "asset_ready": asset_ready,
                "asset_pending": bool(newer and not asset_ready),
                "release_url": str(payload.get("html_url") or f"https://github.com/{UPDATE_REPO}/releases"),
                "published_at": pub,
                "notes": str(payload.get("body") or "")[:2000],
                "error": "",
                "recommended_asset": rec,
                "android_asset": andr,
                "assets_all": [
                    {
                        "name": str(a.get("name") or ""),
                        "url": str(a.get("browser_download_url") or ""),
                        "api_url": str(a.get("url") or ""),
                        "size": int(a.get("size") or 0),
                    }
                    for a in (payload.get("assets") or [])
                    if _is_ready_release_asset(a)
                ],
                "can_self_update": asset_ready,
            })
        else:
            if last_err in ("HTTP 403", "HTTP 429"):
                _GITHUB_UPDATE_STATE["rate_limited_until"] = now + 900
                if _GITHUB_UPDATE_STATE.get("latest_version") and not _GITHUB_UPDATE_STATE.get("error"):
                    return dict(_GITHUB_UPDATE_STATE)
            _GITHUB_UPDATE_STATE["error"] = last_err or "Kein Release gefunden"
        return dict(_GITHUB_UPDATE_STATE)



def _set_auto_update(**kwargs: Any) -> None:
    with _UPDATE_LOCK:
        _AUTO_UPDATE_STATE.update(kwargs)


def _stream_download(url: str, headers: dict[str, str] | None = None, timeout: int = 120, progress_cb=None) -> bytes:
    hdrs = {"User-Agent": f"micv-booboink/{APP_VERSION}", **(headers or {})}
    req = urllib.request.Request(url, headers=hdrs, method="GET")
    with urllib.request.urlopen(req, timeout=timeout, context=_ssl_context()) as resp:
        total = int(resp.headers.get("Content-Length") or 0)
        chunks = []
        got = 0
        while True:
            b = resp.read(65536)
            if not b:
                break
            chunks.append(b)
            got += len(b)
            if progress_cb:
                progress_cb(got, total)
        return b"".join(chunks)


def _download_asset_bytes(asset: dict[str, Any], progress_cb=None) -> bytes:
    dl_url = str(asset.get("url") or "").strip()
    api_url = str(asset.get("api_url") or "").strip()
    tok = _effective_update_token()
    if dl_url:
        try:
            return _stream_download(dl_url, timeout=120, progress_cb=progress_cb)
        except urllib.error.HTTPError as exc:
            if exc.code not in (401, 403, 404) or not (tok and api_url):
                raise RuntimeError(f"Download fehlgeschlagen (HTTP {exc.code})")
        except Exception as exc:
            if not (tok and api_url):
                raise RuntimeError(f"Download fehlgeschlagen: {exc}")
    if tok and api_url:
        headers = {
            "Accept": "application/octet-stream",
            "Authorization": f"Bearer {tok}",
            "User-Agent": f"micv-booboink/{APP_VERSION}",
        }
        opener = urllib.request.build_opener(_NoRedirectHandler(), urllib.request.HTTPSHandler(context=_ssl_context()))
        req = urllib.request.Request(api_url, headers=headers, method="GET")
        try:
            with opener.open(req, timeout=45) as resp:
                if resp.status in (301, 302, 303, 307, 308):
                    loc = resp.headers.get("Location")
                    if loc:
                        return _stream_download(loc, timeout=120, progress_cb=progress_cb)
                return resp.read()
        except urllib.error.HTTPError as exc:
            if exc.code in (301, 302, 303, 307, 308):
                loc = exc.headers.get("Location")
                if loc:
                    return _stream_download(loc, timeout=120, progress_cb=progress_cb)
            raise RuntimeError(f"Authentifizierter Download fehlgeschlagen (HTTP {exc.code})")
    raise RuntimeError("Release-Asset konnte nicht heruntergeladen werden.")


def _install_python_bundle(raw_zip: bytes) -> None:
    app_root = Path(SCRIPT_FILE_PATH).resolve().parent
    with zipfile.ZipFile(io.BytesIO(raw_zip), "r") as zf:
        names = [n for n in zf.namelist() if not n.endswith("/") and "__MACOSX" not in n]
        py_cands = [n for n in names if os.path.basename(n) == "booboink.py"]
        if not py_cands:
            raise RuntimeError("Im Update-Paket fehlt booboink.py.")
        py_cands.sort(key=lambda x: x.count("/"))
        py_entry = py_cands[0]
        prefix = py_entry[: -len("booboink.py")]
        py_bytes = zf.read(py_entry)
        py_txt = py_bytes.decode("utf-8")
        compile(py_txt, "booboink.py", "exec")
        m_pv = re.search(r'APP_VERSION\s*=\s*["\']([^"\']+)["\']', py_txt)
        pkg_ver = m_pv.group(1).strip() if m_pv else ""
        if pkg_ver and not _is_newer_version(pkg_ver, APP_VERSION):
            raise RuntimeError(
                f"Im Release-Paket steckt noch booboink.py v{pkg_ver} "
                f"(installiert: v{APP_VERSION}). Bitte zuerst neuen Code pushen oder Release neu bauen."
            )

        # Update site/ files first
        site_prefix = prefix + "site/"
        for n in names:
            if n.startswith(site_prefix):
                rel = n[len(site_prefix):].lstrip("/")
                if not rel or ".." in rel.split("/"):
                    continue
                dest = SITE_DIR / rel
                dest.parent.mkdir(parents=True, exist_ok=True)
                tmp = dest.with_suffix(dest.suffix + ".new")
                tmp.write_bytes(zf.read(n))
                os.replace(tmp, dest)

        # Atomically replace booboink.py
        target_py = app_root / "booboink.py"
        if target_py.is_file():
            try:
                shutil.copy2(target_py, str(target_py) + ".bak")
            except Exception:
                pass
        tmp_py = Path(str(target_py) + ".new")
        tmp_py.write_bytes(py_bytes)
        os.replace(tmp_py, target_py)


def _prepare_windows_exe_swap(exe_bytes: bytes) -> None:
    global _WINDOWS_SWAP_BAT
    if len(exe_bytes) < 1000000 or exe_bytes[:2] != b"MZ":
        raise RuntimeError("Heruntergeladene Datei ist keine gültige Windows-.exe.")
    target_exe = os.path.abspath(SCRIPT_FILE_PATH)
    new_exe = target_exe + ".new"
    bak_exe = target_exe + ".bak"
    with open(new_exe, "wb") as f:
        f.write(exe_bytes)
    cli_args = [a for a in sys.argv[1:] if a != "--open"]
    if "--no-browser" not in cli_args:
        cli_args.append("--no-browser")
    args_joined = " ".join(f'"{a}"' if " " in a else a for a in cli_args)
    bat_path = os.path.join(tempfile.gettempdir(), f"booboink_selfupdate_{os.getpid()}.bat")
    bat_content = (
        "@echo off\r\nchcp 65001 >nul\r\n"
        f'set "TARGET={target_exe}"\r\nset "NEWFILE={new_exe}"\r\nset "BAKFILE={bak_exe}"\r\n'
        "for /L %%i in (1,1,25) do (\r\n  timeout /t 1 /nobreak >nul\r\n"
        '  move /Y "%TARGET%" "%BAKFILE%" >nul 2>&1\r\n  if not errorlevel 1 goto :do_swap\r\n)\r\n'
        ":do_swap\r\n"
        'move /Y "%NEWFILE%" "%TARGET%" >nul 2>&1\r\n'
        "if errorlevel 1 (\r\n"
        '  move /Y "%BAKFILE%" "%TARGET%" >nul 2>&1\r\n  del "%~f0" >nul 2>&1\r\n  exit /b 1\r\n)\r\n'
        f'start "" "%TARGET%" {args_joined}\r\n'
        'del "%~f0" >nul 2>&1\r\n'
    )
    with open(bat_path, "w", encoding="utf-8") as f:
        f.write(bat_content)
    _WINDOWS_SWAP_BAT = bat_path


def _install_unix_binary(raw_bytes: bytes, asset_name: str) -> None:
    sys_name = platform.system()
    low = asset_name.lower()
    bin_bytes = b""
    if low.endswith((".tar.gz", ".tgz")):
        with tarfile.open(fileobj=io.BytesIO(raw_bytes), mode="r:gz") as tf:
            cands = [m for m in tf.getmembers() if m.isfile() and m.size >= 1000000 and not os.path.basename(m.name).lower().endswith((".sh", ".md", ".txt", ".command", ".bat"))]
            cands.sort(key=lambda m: m.size, reverse=True)
            if not cands:
                raise RuntimeError("Keine ausführbare Binary im Archiv gefunden.")
            fobj = tf.extractfile(cands[0])
            bin_bytes = fobj.read() if fobj else b""
    elif low.endswith(".zip") or raw_bytes[:4] == b"PK\x03\x04":
        with zipfile.ZipFile(io.BytesIO(raw_bytes), "r") as zf:
            cands = [i for i in zf.infolist() if not i.is_dir() and i.file_size >= 1000000 and "__macosx" not in i.filename.lower() and not os.path.basename(i.filename).lower().endswith((".sh", ".md", ".txt", ".command", ".bat"))]
            cands.sort(key=lambda x: x.file_size, reverse=True)
            if not cands:
                raise RuntimeError("Keine ausführbare Binary im Archiv gefunden.")
            bin_bytes = zf.read(cands[0])
    else:
        bin_bytes = raw_bytes
    if len(bin_bytes) < 1000000:
        raise RuntimeError("Heruntergeladene Binary ist ungültig.")
    if sys_name == "Linux" and bin_bytes[:4] != b"\x7fELF":
        raise RuntimeError("Keine gültige Linux-ELF-Binary.")
    if sys_name == "Darwin" and bin_bytes[:4] not in (b"\xcf\xfa\xed\xfe", b"\xfe\xed\xfa\xcf", b"\xca\xfe\xba\xbe", b"\xbe\xba\xfe\xca"):
        raise RuntimeError("Keine gültige macOS-Binary.")
    target_bin = os.path.abspath(SCRIPT_FILE_PATH)
    tmp_bin = target_bin + ".new"
    try:
        if os.path.isfile(target_bin):
            shutil.copy2(target_bin, target_bin + ".bak")
    except Exception:
        pass
    with open(tmp_bin, "wb") as f:
        f.write(bin_bytes)
    os.chmod(tmp_bin, 0o755)
    if sys_name == "Darwin":
        try:
            subprocess.run(["xattr", "-d", "com.apple.quarantine", tmp_bin], capture_output=True, timeout=5)
        except Exception:
            pass
    os.replace(tmp_bin, target_bin)


def start_auto_github_update() -> dict[str, Any]:
    with _UPDATE_LOCK:
        if _AUTO_UPDATE_STATE.get("active"):
            return {"ok": True, "already_running": True, "auto_update": dict(_AUTO_UPDATE_STATE)}
        _AUTO_UPDATE_STATE.update({
            "active": True, "status": "running", "percent": 3,
            "phase": "Prüfe neuestes GitHub-Release…", "target_version": "", "asset_name": "", "error": "",
        })

    def _worker() -> None:
        try:
            gu = check_github_update(force=True)
            if gu.get("error"):
                raise RuntimeError(gu["error"])
            latest_ver = str(gu.get("latest_version") or "").strip()
            if not latest_ver:
                raise RuntimeError("Kein Release auf GitHub gefunden.")
            assets_all = gu.get("assets_all") or []
            picked = gu.get("recommended_asset")
            _set_auto_update(target_version=latest_ver, percent=8)

            def _prog(got: int, total: int) -> None:
                pct = int(min(80, 10 + (got / total) * 70)) if total > 0 else min(74, 15 + int(got / 250000))
                mb = got / (1024 * 1024)
                tot_s = f" / {total / (1024 * 1024):.1f} MB" if total > 0 else ""
                _set_auto_update(percent=pct, phase=f"Lade v{latest_ver} ({mb:.1f} MB{tot_s})…")

            if not IS_FROZEN:
                chosen = None
                for a in assets_all:
                    low = str(a.get("name") or "").lower()
                    if ("docker" in low or "hybrid-pc" in low) and low.endswith(".zip"):
                        chosen = a
                        break
                if not chosen:
                    raise RuntimeError("Kein Docker-/Hybrid-PC-Update-ZIP im Release gefunden.")
                _set_auto_update(asset_name=chosen["name"], phase=f"Lade {chosen['name']}…")
                raw = _download_asset_bytes(chosen, progress_cb=_prog)
                _set_auto_update(percent=88, phase="Entpacke & prüfe Update…")
                _install_python_bundle(raw)
            else:
                if not picked or not picked.get("url"):
                    raise RuntimeError(f"Kein passendes Paket für {PLATFORM_LABEL} gefunden.")
                _set_auto_update(asset_name=picked["name"], phase=f"Lade {picked['name']}…")
                raw = _download_asset_bytes(picked, progress_cb=_prog)
                _set_auto_update(percent=88, phase="Prüfe & installiere Programmdatei…")
                if platform.system() == "Windows":
                    _prepare_windows_exe_swap(raw)
                else:
                    _install_unix_binary(raw, picked["name"])

            _set_auto_update(active=False, status="restarting", percent=100, phase=f"v{latest_ver} installiert – starte neu…")
            _trigger_restart()
        except Exception as exc:
            _set_auto_update(active=False, status="error", phase="", error=str(exc))

    threading.Thread(target=_worker, name="booboink-self-update", daemon=True).start()
    return {"ok": True, "started": True, "auto_update": dict(_AUTO_UPDATE_STATE)}


def _start_bg_update_check() -> None:
    def _run() -> None:
        try:
            time.sleep(2.5)
            check_github_update(force=False)
        except Exception:
            pass

    threading.Thread(target=_run, name="booboink-update-check", daemon=True).start()


def _get_lan_ip() -> str:
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("192.0.2.1", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


def _open_browser_soon(url: str) -> None:
    def _go() -> None:
        time.sleep(0.7)
        try:
            webbrowser.open(url)
        except Exception:
            pass

    threading.Thread(target=_go, name="booboink-open-browser", daemon=True).start()


def _ensure_self_signed_cert() -> tuple[Path, Path]:
    _ensure_data_dir()
    cert = DATA_DIR / "cert.pem"
    key = DATA_DIR / "key.pem"
    if cert.is_file() and key.is_file():
        return cert, key
    openssl = shutil.which("openssl") or r"C:\Program Files\Git\usr\bin\openssl.exe"
    subprocess.run(
        [
            openssl, "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "3650",
            "-subj", "/CN=booboink", "-keyout", str(key), "-out", str(cert),
        ],
        check=True,
        capture_output=True,
    )
    return cert, key



_RACE_LOCK = threading.Lock()
_RACE_MAX_B = 45
_RACE_MAX_J = 90


def _race_data_path() -> Path:
    return DATA_DIR / "race_data.json"


def _sanitize_cc(raw: Any) -> str:
    s = str(raw or "").strip().upper()
    if len(s) == 2 and s.isalpha() and s not in ("XX", "T1"):
        return s
    return ""


def _detect_py_country(headers: Any, hint: Any = "") -> str:
    for hk in ("CF-IPCountry", "X-Country-Code", "X-Vercel-IP-Country"):
        cc = _sanitize_cc(headers.get(hk) if headers else "")
        if cc:
            return cc
    cc = _sanitize_cc(hint)
    if cc:
        return cc
    lang = str(headers.get("Accept-Language") if headers else "")
    m = re.search(r"[a-z]{2,3}[-_]([A-Z]{2})", lang, re.I)
    if m:
        cc = _sanitize_cc(m.group(1))
        if cc:
            return cc
    return "DE"


def _utc_day_info() -> tuple[str, int, int]:
    now = int(time.time())
    tm = time.gmtime(now)
    day = f"{tm.tm_year:04d}-{tm.tm_mon:02d}-{tm.tm_mday:02d}"
    sec_today = tm.tm_hour * 3600 + tm.tm_min * 60 + tm.tm_sec
    return day, max(0, 86400 - sec_today), now


def _handle_race_request(headers: Any, add_b: int = 0, add_j: int = 0, hint: str = "") -> dict[str, Any]:
    day, reset_in, now = _utc_day_info()
    cc = _detect_py_country(headers, hint)
    add_b = max(0, min(_RACE_MAX_B, int(add_b or 0)))
    add_j = max(0, min(_RACE_MAX_J, int(add_j or 0)))

    with _RACE_LOCK:
        p = _race_data_path()
        try:
            store = json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}
            if not isinstance(store, dict):
                store = {}
        except Exception:
            store = {}

        dirty = False
        if store.get("day") != day:
            store["day"] = day
            store["countries"] = {}
            dirty = True
        countries = store.setdefault("countries", {})
        if not isinstance(countries, dict):
            countries = {}
            store["countries"] = countries

        if add_b > 0 or add_j > 0:
            store["boinks"] = int(store.get("boinks") or 0) + add_b
            store["jiggles"] = int(store.get("jiggles") or 0) + add_j
            store["rev"] = int(store.get("rev") or 1) + 1
            countries[cc] = int(countries.get(cc) or 0) + add_b + add_j
            dirty = True

        if dirty or not p.exists():
            try:
                p.parent.mkdir(parents=True, exist_ok=True)
                tmp = p.with_suffix(".tmp")
                tmp.write_text(json.dumps(store, ensure_ascii=False), encoding="utf-8")
                os.replace(tmp, p)
            except Exception:
                pass

        ranked = []
        for idx, (k, v) in enumerate(sorted(countries.items(), key=lambda kv: int(kv[1] or 0), reverse=True), 1):
            sc = int(v or 0)
            if sc > 0:
                ranked.append({"code": str(k), "score": sc, "rank": idx})

        return {
            "ok": True,
            "boinks": int(store.get("boinks") or 0),
            "jiggles": int(store.get("jiggles") or 0),
            "day": day,
            "reset_in": reset_in,
            "server_ts": now,
            "country": cc,
            "countries": ranked,
            "total_countries": len(ranked),
            "etag": f'W/"{day}-{int(store.get("rev") or 1)}-{cc}"',
        }


class BooboinkHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, directory=str(SITE_DIR), **kwargs)

    def log_message(self, fmt: str, *args: Any) -> None:
        # Quiet clean console output (only print errors or explicit debug)
        if os.environ.get("BOOBOINK_VERBOSE") == "1":
            super().log_message(fmt, *args)

    def guess_type(self, path: str) -> str:
        ext = os.path.splitext(path)[1].lower()
        if ext in EXTRA_MIME_TYPES:
            return EXTRA_MIME_TYPES[ext]
        return super().guess_type(path)

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-cache")
        self.send_header("X-Booboink-Build", f"v{APP_VERSION}-{_BUILD_SIG.split('|')[0]}")
        super().end_headers()

    def _send_json(self, obj: Any, status: int = 200) -> None:
        raw = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Requested-With, If-None-Match")
        self.send_header("Access-Control-Expose-Headers", "ETag, Retry-After")
        self.send_header("Access-Control-Max-Age", "86400")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_OPTIONS(self) -> None:
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Requested-With, If-None-Match")
        self.send_header("Access-Control-Expose-Headers", "ETag, Retry-After")
        self.send_header("Access-Control-Max-Age", "86400")
        self.end_headers()

    def do_GET(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/health":
            with _UPDATE_LOCK:
                gu = dict(_GITHUB_UPDATE_STATE)
                gu["has_token"] = bool(_effective_update_token())
            with _UPDATE_LOCK:
                au = dict(_AUTO_UPDATE_STATE)
            self._send_json({
                "ok": True,
                "app": APP_NAME,
                "version": APP_VERSION,
                "boot_id": BOOT_ID,
                "platform": PLATFORM_LABEL,
                "repo": UPDATE_REPO,
                "github_update": gu,
                "auto_update": au,
            })
            return

        if path in ("/api/race", "/race.php"):
            qs = urllib.parse.parse_qs(parsed.query)
            hint = (qs.get("country") or [""])[0]
            res = _handle_race_request(self.headers, 0, 0, hint)
            etag = str(res.get("etag") or "")
            client_etag = (self.headers.get("If-None-Match") or (qs.get("etag") or [""])[0] or "").strip()
            if etag and client_etag and client_etag.replace("W/", "").strip('"') == etag.replace("W/", "").strip('"'):
                self.send_response(304)
                self.send_header("Access-Control-Allow-Origin", "*")
                self.send_header("Access-Control-Expose-Headers", "ETag, Retry-After")
                self.send_header("ETag", etag)
                self.end_headers()
                return
            self._send_json(res)
            return

        if path == "/api/update":
            qs = urllib.parse.parse_qs(parsed.query)
            force = qs.get("force", ["0"])[0] in ("1", "true", "yes")
            out = check_github_update(force=force)
            with _UPDATE_LOCK:
                out["auto_update"] = dict(_AUTO_UPDATE_STATE)
                out["boot_id"] = BOOT_ID
            self._send_json(out)
            return

        if path.startswith("/api/"):
            self.send_error(HTTPStatus.NOT_FOUND, "Not Found")
            return

        super().do_GET()

    def do_POST(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path in ("/api/race", "/race.php"):
            try:
                length = int(self.headers.get("Content-Length", "0"))
                raw = self.rfile.read(min(length, 16384)) if length > 0 else b"{}"
                body = json.loads(raw.decode("utf-8")) if raw else {}
            except Exception:
                body = {}
            self._send_json(_handle_race_request(
                self.headers,
                body.get("boinks", 0),
                body.get("jiggles", 0),
                str(body.get("country") or ""),
            ))
            return
        if parsed.path == "/api/install_github_update":
            try:
                self._send_json(start_auto_github_update())
            except Exception as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=400)
            return
        if parsed.path != "/api/update":
            self.send_error(HTTPStatus.NOT_FOUND, "Not Found")
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(min(length, 65536)) if length > 0 else b"{}"
            body = json.loads(raw.decode("utf-8")) if raw else {}
        except Exception:
            body = {}

        action = str(body.get("action") or "check").strip().lower()
        if action == "set_token":
            tok = str(body.get("token") or "").strip()
            _write_update_config({"github_token": tok})
            self._send_json(check_github_update(force=True))
            return

        self._send_json(check_github_update(force=True))


class HTTPSServer(ThreadingHTTPServer):
    def __init__(self, server_address: tuple[str, int], handler: Any, ssl_ctx: ssl.SSLContext) -> None:
        super().__init__(server_address, handler)
        self._ssl_ctx = ssl_ctx

    def get_request(self) -> tuple[Any, Any]:
        sock, addr = self.socket.accept()
        return self._ssl_ctx.wrap_socket(sock, server_side=True, do_handshake_on_connect=False), addr


def main() -> None:
    global DATA_DIR

    ap = argparse.ArgumentParser(description=f"{APP_NAME} v{APP_VERSION} ({PLATFORM_LABEL})")
    ap.add_argument("--host", default=os.environ.get("HOST", "127.0.0.1" if (IS_FROZEN and not IN_DOCKER) else "0.0.0.0"))
    ap.add_argument("--port", type=int, default=int(os.environ.get("PORT", str(DEFAULT_PORT))))
    ap.add_argument("--data-dir", default="", help="Optionaler Datenordner (sonst automatisch)")
    ap.add_argument("--open", dest="open_browser", action="store_true", help="Öffnet automatisch den Browser")
    ap.add_argument("--no-browser", dest="no_browser", action="store_true", help="Browser nicht automatisch öffnen")
    ap.add_argument("--lan", action="store_true", help="Im gesamten LAN erreichbar machen (bindet auf 0.0.0.0)")
    ap.add_argument("--https", action="store_true", help="Startet mit selbstsigniertem HTTPS (z. B. für Handy-Bewegungssensor im LAN)")
    args = ap.parse_args()

    if args.data_dir:
        DATA_DIR = Path(args.data_dir)
    _ensure_data_dir()

    if args.lan or IN_DOCKER:
        args.host = "0.0.0.0"

    scheme = "https" if args.https else "http"
    want_browser = (args.open_browser or (IS_FROZEN and not IN_DOCKER)) and not args.no_browser
    local_url = f"{scheme}://127.0.0.1:{args.port}/"

    if not (SITE_DIR / "index.html").is_file():
        print(f"[FEHLER] Web-Assets nicht gefunden unter: {SITE_DIR}", file=sys.stderr, flush=True)
        sys.exit(1)

    ThreadingHTTPServer.allow_reuse_address = True
    try:
        if args.https:
            cert, key = _ensure_self_signed_cert()
            ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
            ctx.load_cert_chain(cert, key)
            httpd: ThreadingHTTPServer = HTTPSServer((args.host, args.port), BooboinkHandler, ctx)
        else:
            httpd = ThreadingHTTPServer((args.host, args.port), BooboinkHandler)
    except OSError as exc:
        print(f"Hinweis: Port {args.port} ist bereits belegt ({exc}).", flush=True)
        if want_browser:
            print(f"Öffne laufende Instanz im Browser: {local_url}", flush=True)
            try:
                webbrowser.open(local_url)
            except Exception:
                pass
            return
        raise

    _start_bg_update_check()

    print(
        f"{APP_NAME} v{APP_VERSION} [{PLATFORM_LABEL}] bereit auf {local_url} "
        f"(LAN: {scheme}://{_get_lan_ip()}:{args.port}/ | Bind: {args.host}:{args.port} | DATA_DIR={DATA_DIR})",
        flush=True,
    )
    if want_browser:
        _open_browser_soon(local_url)

    _SERVER_REF["httpd"] = httpd
    try:
        httpd.serve_forever(poll_interval=0.2)
    except KeyboardInterrupt:
        print("\nBeendet.", flush=True)
    finally:
        httpd.server_close()
        if _RESTART_SCHEDULED:
            if platform.system() == "Windows":
                if _WINDOWS_SWAP_BAT and os.path.isfile(_WINDOWS_SWAP_BAT):
                    flags = getattr(subprocess, "DETACHED_PROCESS", 0) | getattr(subprocess, "CREATE_NO_WINDOW", 0) | getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0)
                    subprocess.Popen(["cmd.exe", "/c", _WINDOWS_SWAP_BAT], creationflags=flags, close_fds=True)
                    os._exit(0)
                cmd = [sys.executable] + (sys.argv[1:] if IS_FROZEN else [SCRIPT_FILE_PATH] + sys.argv[1:])
                subprocess.Popen(cmd)
                sys.exit(0)
            elif IS_FROZEN:
                os.execv(sys.executable, [sys.executable] + sys.argv[1:])
            else:
                os.execv(sys.executable, [sys.executable, SCRIPT_FILE_PATH] + sys.argv[1:])


if __name__ == "__main__":
    main()
