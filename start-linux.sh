#!/usr/bin/env bash
# Booboink Universal Edition · micv389 · v2.0.0 — Fork von SlimeCodex/Booboink (MIT)
set -euo pipefail
cd "$(dirname "$0")"

if [ -x "./Booboink-Linux-x64" ]; then
  exec ./Booboink-Linux-x64 --host 127.0.0.1 --port 8774 --open "$@"
fi

if ! command -v python3 >/dev/null 2>&1; then
  echo "[FEHLER] python3 wurde nicht gefunden. Installiere es z. B. mit: sudo apt install python3"
  exit 1
fi

echo "========================================================"
echo " Booboink startet lokal auf http://127.0.0.1:8774"
echo " Fuer LAN-Zugriff per Handy: ./start-linux.sh --lan --https"
echo " Strg+C beendet den Server."
echo "========================================================"
exec python3 ./booboink.py --host 127.0.0.1 --port 8774 --open "$@"
