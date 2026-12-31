#!/usr/bin/env bash
# Booboink Universal Edition · micv389 · v2.0.0 — Fork von SlimeCodex/Booboink (MIT)
set -euo pipefail
cd "$(dirname "$0")"

if [ -x "./Booboink-macOS-arm64" ]; then
  exec ./Booboink-macOS-arm64 --host 127.0.0.1 --port 8774 --open "$@"
fi

if ! command -v python3 >/dev/null 2>&1; then
  echo "[FEHLER] python3 wurde nicht gefunden. Bitte installiere Python 3 von https://www.python.org/downloads/"
  read -r -p "Enter druecken zum Schliessen..."
  exit 1
fi

echo "========================================================"
echo " Booboink startet lokal auf http://127.0.0.1:8774"
echo " Fenster schliessen oder Strg+C zum Beenden."
echo "========================================================"
exec python3 ./booboink.py --host 127.0.0.1 --port 8774 --open "$@"
