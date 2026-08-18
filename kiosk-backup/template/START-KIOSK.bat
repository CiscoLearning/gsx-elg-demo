@echo off
setlocal EnableDelayedExpansion
title Leading Edge GSX - offline kiosk

rem ============================================================
rem  Leading Edge GSX - fully offline kiosk launcher
rem
rem  Serves the site from this folder on http://127.0.0.1 and
rem  opens it fullscreen. Needs no internet, no VPN, no install.
rem
rem  If port 4173 is already in use, change PORT below to 4174.
rem ============================================================

set "PORT=4173"

set "ROOT=%~dp0"
set "SITE=%ROOT%site"
set "CADDY=%ROOT%server\caddy.exe"
set "URL=http://127.0.0.1:%PORT%"
rem Persistent profile INSIDE the package so the thumbs-vote tally (stored in
rem the browser) survives restarts and crashes for the whole event. Do not put
rem this in %TEMP%; Windows can purge that between runs.
set "PROFILE=%ROOT%kiosk-profile"

echo.
echo   Leading Edge GSX - offline kiosk
echo   ===============================
echo.

rem ---------------------------------------------------- preflight checks
if not exist "%SITE%\index.html" (
  echo   [ERROR] Could not find "%SITE%\index.html"
  echo.
  echo   You probably copied only START-KIOSK.bat. Copy the whole
  echo   kiosk-usb folder ^(site, server, and the .bat files^).
  goto :fail
)

if not exist "%CADDY%" (
  echo   [ERROR] Could not find "%CADDY%"
  echo.
  echo   The web server is missing from this package. Re-run
  echo   build-usb.sh to rebuild it.
  goto :fail
)

rem ------------------------------------------- find a Chromium browser
rem Chrome is preferred for consistent kiosk behaviour; Edge ships with
rem every Windows 10/11 machine and is a perfectly good fallback.
set "BROWSER="
for %%P in (
  "%ProgramFiles%\Google\Chrome\Application\chrome.exe"
  "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
  "%LocalAppData%\Google\Chrome\Application\chrome.exe"
  "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
  "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
) do if not defined BROWSER if exist %%P set "BROWSER=%%~P"

if not defined BROWSER (
  echo   [ERROR] Neither Google Chrome nor Microsoft Edge was found.
  echo.
  echo   Install either browser, or edit this file and set BROWSER
  echo   to the full path of a Chromium-based browser.
  goto :fail
)

for %%N in ("%BROWSER%") do echo   Browser : %%~nxN
echo   Serving : %SITE%
echo   Address : %URL%
echo.

rem ------------------------------------------- clear any previous run
rem Only stop a stray server. The browser profile is intentionally KEPT so the
rem thumbs-vote tally persists across restarts. To clear votes, use the operator
rem tally screen's "Reset counts" button, or delete the kiosk-profile folder.
taskkill /F /IM caddy.exe >nul 2>&1

rem ------------------------------------------------ start the server
echo   Starting local web server...
start "GSX kiosk server" /min "%CADDY%" file-server --root "%SITE%" --listen 127.0.0.1:%PORT%

set "READY="
for /L %%i in (1,1,30) do (
  if not defined READY (
    netstat -ano | findstr /C:"127.0.0.1:%PORT%" | findstr /C:"LISTENING" >nul 2>&1 && set "READY=1"
    if not defined READY ping -n 2 127.0.0.1 >nul
  )
)

if not defined READY (
  echo.
  echo   [ERROR] The web server never came up on port %PORT%.
  echo.
  echo   Another program is probably using that port. Edit this
  echo   file, change PORT to 4174, save, and run it again.
  goto :fail
)

echo   Server is up.
echo.
echo   Launching the kiosk now.
echo   - Press Alt+F4 on the display to exit.
echo   - Leave THIS window open while the kiosk is running.
echo.

rem Flags are on one line on purpose: batch caret-continuations silently
rem break if a trailing space is ever introduced during editing.
rem  --kiosk / --start-fullscreen : no address bar, no window chrome
rem  --user-data-dir              : throwaway profile, so no "restore pages?"
rem  --disable-background-networking / --disable-component-update
rem                               : stops the browser stalling on network
rem                                 probes when there is no internet at all
rem  Browser zoom is intentionally NOT disabled, to preserve accessibility.
start /wait "" "%BROWSER%" --kiosk --start-fullscreen --user-data-dir="%PROFILE%" --no-first-run --no-default-browser-check --noerrdialogs --disable-infobars --disable-session-crashed-bubble --disable-features=Translate,TranslateUI --autoplay-policy=no-user-gesture-required --disable-background-networking --disable-component-update --disable-sync --check-for-update-interval=31536000 "%URL%"

echo   Kiosk closed. Stopping the web server...
taskkill /F /IM caddy.exe >nul 2>&1
echo   Done.
ping -n 3 127.0.0.1 >nul
exit /b 0

:fail
echo.
echo   Startup failed. See TROUBLESHOOTING.txt in this folder.
echo.
pause
exit /b 1
