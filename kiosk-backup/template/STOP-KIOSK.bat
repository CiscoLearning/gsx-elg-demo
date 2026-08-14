@echo off
title Stop GSX kiosk

rem ============================================================
rem  Emergency cleanup.
rem
rem  Only needed if START-KIOSK.bat was closed the hard way and
rem  left the web server running in the background.
rem ============================================================

echo.
echo   Stopping the GSX kiosk web server...

taskkill /F /IM caddy.exe >nul 2>&1
if errorlevel 1 (
  echo   No server was running. Nothing to do.
) else (
  echo   Server stopped.
)

echo.
echo   To close the kiosk display itself, press Alt+F4 on it.
echo.
echo   This script deliberately does NOT close all browser windows,
echo   so it cannot destroy unsaved work in your other tabs.
echo.
ping -n 4 127.0.0.1 >nul
