@echo off
title DropLink - Aplicacion de Escritorio
echo ===================================================
echo     DropLink - Transferencia de Archivos P2P
echo ===================================================
echo.
echo Iniciando servidor local en http://localhost:3000...
echo.

where node >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    start http://localhost:3000
    node server.js
    pause
    exit /b
)

where npx >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    start http://localhost:3000
    npx serve -s dist -l 3000
    pause
    exit /b
)

where python >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    cd dist
    start http://localhost:3000
    python -m http.server 3000
    pause
    exit /b
)

echo Abriendo DropLink directamente en tu navegador...
start dist\index.html
pause
