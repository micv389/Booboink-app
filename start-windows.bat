@echo off
rem Booboink Universal Edition · micv389 · v2.0.0 — Fork von SlimeCodex/Booboink (MIT)
chcp 65001 >nul
title Booboink (Universal PC)
cd /d "%~dp0"

set "PY_CMD="
where py >nul 2>&1 && (
    py -3 --version >nul 2>&1 && set "PY_CMD=py -3"
)
if "%PY_CMD%"=="" (
    where python >nul 2>&1 && (
        python --version >nul 2>&1 && set "PY_CMD=python"
    )
)
if "%PY_CMD%"=="" (
    where python3 >nul 2>&1 && (
        python3 --version >nul 2>&1 && set "PY_CMD=python3"
    )
)

if "%PY_CMD%"=="" (
    echo.
    echo [FEHLER] Python 3 wurde nicht gefunden!
    echo Bitte installiere Python 3 von https://www.python.org/downloads/
    echo ^(Haken bei "Add Python to PATH" setzen^) oder nutze die fertige .exe aus den Releases.
    echo.
    pause
    exit /b 1
)

echo ========================================================
echo  Booboink startet lokal auf http://127.0.0.1:8774
echo  Fuer LAN-Zugriff per Handy: --lan --https anhaengen
echo  Dieses Fenster einfach geoeffnet lassen ^(Strg+C beendet^)
echo ========================================================
echo.
%PY_CMD% "%~dp0booboink.py" --host 127.0.0.1 --port 8774 --open %*
pause
