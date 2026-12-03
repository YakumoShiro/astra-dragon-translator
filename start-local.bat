@echo off
setlocal
if exist "%~dp0js\assets-data.js" goto open_page
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required to rebuild missing asset data.
  pause
  exit /b 1
)
node "%~dp0scripts\build-assets.js"
if errorlevel 1 (
  pause
  exit /b 1
)
:open_page
start "" "%~dp0index.html"
