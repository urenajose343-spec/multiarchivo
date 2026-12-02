#!/bin/bash
cd "$(dirname "$0")"
echo "==================================================="
echo "    DropLink - Transferencia de Archivos P2P"
echo "==================================================="
echo ""
echo "Iniciando DropLink..."

if command -v node >/dev/null 2>&1; then
    (sleep 1 && (open "http://localhost:3000" 2>/dev/null || xdg-open "http://localhost:3000" 2>/dev/null)) &
    node server.js
elif command -v python3 >/dev/null 2>&1; then
    cd dist
    (sleep 1 && (open "http://localhost:3000" 2>/dev/null || xdg-open "http://localhost:3000" 2>/dev/null)) &
    python3 -m http.server 3000
else
    open dist/index.html 2>/dev/null || xdg-open dist/index.html 2>/dev/null
fi
