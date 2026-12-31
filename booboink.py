#!/usr/bin/env python3
# Booboink Universal Edition · micv389 · v2.0.0 — Fork von SlimeCodex/Booboink (MIT)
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
APP_VERSION = "2.0.0"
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


def _pick_platform_assets(assets: list[dict[str, Any]]) -> tuple[dict[str, Any] | None, dict[str, Any] | None]:
    def pack(a: dict[str, Any]) -> dict[str, Any]:
        return {
            "name": str(a.get("name") or ""),
            "url": str(a.get("browser_download_url") or ""),
            "size": int(a.get("size") or 0),
        }

    android_asset = None
    rec_asset = None
    sys_name = platform.system().lower()

    for a in assets:
        name = str(a.get("name") or "")
        low = name.lower()
        if low.endswith(".apk") and android_asset is None:
            android_asset = pack(a)
        if IN_DOCKER and "docker" in low and low.endswith(".zip"):
            rec_asset = pack(a)
        elif not IN_DOCKER and sys_name == "windows" and low.endswith(".exe"):
            rec_asset = pack(a)
        elif not IN_DOCKER and sys_name == "darwin" and "macos" in low and low.endswith(".zip"):
            rec_asset = pack(a)
        elif not IN_DOCKER and sys_name == "linux" and "linux" in low and low.endswith(".tar.gz"):
            rec_asset = pack(a)

    if rec_asset is None:
        for a in assets:
            low = str(a.get("name") or "").lower()
            if "hybrid-pc" in low and low.endswith(".zip"):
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
        if not force and _GITHUB_UPDATE_STATE["checked"] and (now - _GITHUB_UPDATE_STATE["checked_at"]) < 6 * 3600:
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
            _GITHUB_UPDATE_STATE.update({
                "latest_tag": tag,
                "latest_version": ver,
                "update_available": _is_newer_version(ver, APP_VERSION),
                "release_url": str(payload.get("html_url") or f"https://github.com/{UPDATE_REPO}/releases"),
                "published_at": pub,
                "notes": str(payload.get("body") or "")[:2000],
                "error": "",
                "recommended_asset": rec,
                "android_asset": andr,
            })
        else:
            _GITHUB_UPDATE_STATE["error"] = last_err or "Kein Release gefunden"
        return dict(_GITHUB_UPDATE_STATE)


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
        super().end_headers()

    def _send_json(self, obj: Any, status: int = 200) -> None:
        raw = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/health":
            with _UPDATE_LOCK:
                gu = dict(_GITHUB_UPDATE_STATE)
                gu["has_token"] = bool(_effective_update_token())
            self._send_json({
                "ok": True,
                "app": APP_NAME,
                "version": APP_VERSION,
                "platform": PLATFORM_LABEL,
                "repo": UPDATE_REPO,
                "github_update": gu,
            })
            return

        if path == "/api/update":
            qs = urllib.parse.parse_qs(parsed.query)
            force = qs.get("force", ["0"])[0] in ("1", "true", "yes")
            self._send_json(check_github_update(force=force))
            return

        if path.startswith("/api/"):
            self.send_error(HTTPStatus.NOT_FOUND, "Not Found")
            return

        super().do_GET()

    def do_POST(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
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

    try:
        httpd.serve_forever(poll_interval=0.2)
    except KeyboardInterrupt:
        print("\nBeendet.", flush=True)
    finally:
        httpd.server_close()


if __name__ == "__main__":
    main()
