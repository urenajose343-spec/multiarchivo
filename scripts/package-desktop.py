#!/usr/bin/env python3
import os
import shutil
import zipfile

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DIST_DIR = os.path.join(ROOT_DIR, "dist")
PUBLIC_DIR = os.path.join(ROOT_DIR, "public")
ZIP_OUTPUT = os.path.join(PUBLIC_DIR, "DropLink-Computadora.zip")
STAGE_DIR = os.path.join(ROOT_DIR, "dist-desktop", "DropLink-Desktop")

if os.path.exists(STAGE_DIR):
    shutil.rmtree(STAGE_DIR)
os.makedirs(STAGE_DIR, exist_ok=True)

# 1. Copy dist files into STAGE_DIR/dist
stage_dist = os.path.join(STAGE_DIR, "dist")
if os.path.exists(DIST_DIR):
    shutil.copytree(DIST_DIR, stage_dist)

# 2. Standalone zero-dependency Node server
standalone_server_code = """const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DIST_DIR = path.join(__dirname, 'dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.js': 'application/javascript; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.wasm': 'application/wasm'
};

// In-memory signaling for local network
const httpPeers = new Map();
const messageQueues = new Map();

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    return res.end();
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;
  const now = Date.now();

  // Clean stale peers
  for (const [id, p] of httpPeers.entries()) {
    if (now - p.lastSeen > 35000) {
      httpPeers.delete(id);
      messageQueues.delete(id);
    }
  }

  // Health check
  if (pathname === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ status: 'ok', local: true, timestamp: now }));
  }

  // Signaling Heartbeat
  if (pathname === '/api/signaling/heartbeat' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const { peerId, name, deviceType, os: deviceOs, roomCode } = JSON.parse(body || '{}');
        if (peerId) {
          httpPeers.set(peerId, {
            peerId,
            name: name || 'Dispositivo',
            deviceType: deviceType || 'desktop',
            os: deviceOs || 'other',
            roomCode: roomCode || 'global',
            lastSeen: now
          });
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true }));
      } catch (e) {
        res.writeHead(400);
        res.end('{}');
      }
    });
    return;
  }

  // Signaling Peers list
  if (pathname === '/api/signaling/peers' && req.method === 'GET') {
    const room = url.searchParams.get('room') || 'global';
    const active = [];
    for (const p of httpPeers.values()) {
      if (now - p.lastSeen < 20000 && p.roomCode === room) {
        active.push(p);
      }
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ peers: active }));
  }

  // Signaling Send
  if (pathname === '/api/signaling/send' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const { targetPeerId, message } = JSON.parse(body || '{}');
        if (targetPeerId && message) {
          if (!messageQueues.has(targetPeerId)) {
            messageQueues.set(targetPeerId, []);
          }
          messageQueues.get(targetPeerId).push(message);
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ deliveredVia: 'queue' }));
      } catch (e) {
        res.writeHead(400);
        res.end('{}');
      }
    });
    return;
  }

  // Signaling Poll
  if (pathname === '/api/signaling/poll' && req.method === 'GET') {
    const peerId = url.searchParams.get('peerId');
    if (!peerId) {
      res.writeHead(400);
      return res.end('{}');
    }
    const peer = httpPeers.get(peerId);
    if (peer) peer.lastSeen = now;

    const queue = messageQueues.get(peerId) || [];
    messageQueues.set(peerId, []);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ messages: queue }));
  }

  // Static File Serving
  let filePath = path.join(DIST_DIR, pathname === '/' ? 'index.html' : pathname);
  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      filePath = path.join(DIST_DIR, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (readErr, content) => {
      if (readErr) {
        res.writeHead(500);
        return res.end('Error cargando archivo.');
      }
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    });
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('===================================================');
  console.log(`  DropLink Desktop corriendo en http://localhost:${PORT}`);
  console.log('===================================================');
});
"""

with open(os.path.join(STAGE_DIR, "server.js"), "w", encoding="utf-8") as f:
    f.write(standalone_server_code)

# 3. Windows Batch Launcher
win_bat = """@echo off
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
start dist\\index.html
pause
"""

with open(os.path.join(STAGE_DIR, "Iniciar-Windows.bat"), "w", encoding="utf-8") as f:
    f.write(win_bat)

# 4. Mac / Linux Command & Shell Script
mac_command = """#!/bin/bash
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
"""

mac_path = os.path.join(STAGE_DIR, "Iniciar-Mac.command")
linux_path = os.path.join(STAGE_DIR, "Iniciar-Mac-Linux.sh")

with open(mac_path, "w", encoding="utf-8") as f:
    f.write(mac_command)
os.chmod(mac_path, 0o755)

with open(linux_path, "w", encoding="utf-8") as f:
    f.write(mac_command)
os.chmod(linux_path, 0o755)

# 5. Direct Desktop HTML Shortcut
shortcut_html = """<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>DropLink</title>
  <meta http-equiv="refresh" content="0; url=http://localhost:3000/">
  <script>
    window.location.href = "http://localhost:3000/";
    setTimeout(() => {
      window.location.href = "./dist/index.html";
    }, 1500);
  </script>
</head>
<body style="background:#0a0a0a;color:#fff;font-family:sans-serif;text-align:center;padding:50px;">
  <h2>Abriendo DropLink...</h2>
  <p>Si no abre automaticamente, haz clic en <a href="./dist/index.html" style="color:#06b6d4;">Abrir DropLink</a></p>
</body>
</html>
"""

with open(os.path.join(STAGE_DIR, "DropLink-AccesoDirecto.html"), "w", encoding="utf-8") as f:
    f.write(shortcut_html)

# 6. Readme
readme_txt = """===================================================
      DROPLINK - INSTALACION EN COMPUTADORA
===================================================

¡Gracias por descargar DropLink!
Esta aplicacion te permite enviar y recibir archivos de gran tamano
directamente entre tu computadora, iPhone, Android u otras computadoras
sin limites de tamano ni cuentas.

---------------------------------------------------
OPCION 1: INSTALACION EN 1 CLIC COMO APP DE ESCRITORIO (RECOMENDADA)
---------------------------------------------------
1. Abre tu navegador (Google Chrome, Microsoft Edge, Brave o Safari).
2. Entra a DropLink.
3. En la barra de direcciones veras un icono de computadora/pantalla
   con una flecha ("Instalar DropLink").
4. Haz clic en "Instalar".
5. ¡Listo! Se creara un icono en tu Escritorio y en tu menu de aplicaciones,
   abriendose en su propia ventana independiente como un programa nativo.

---------------------------------------------------
OPCION 2: EJECUTAR ESTE PAQUETE PORTABLE EN TU EQUIPO
---------------------------------------------------
* En Windows:
  Haz doble clic sobre el archivo "Iniciar-Windows.bat".

* En macOS (Mac):
  Haz doble clic sobre el archivo "Iniciar-Mac.command".

* En Linux:
  Ejecuta "./Iniciar-Mac-Linux.sh" en la terminal.

DropLink se abrira inmediatamente en tu navegador y podras conectarte
con tu iPhone enfocando el codigo QR o con otros dispositivos en la red.
"""

with open(os.path.join(STAGE_DIR, "LEEME-INSTALACION.txt"), "w", encoding="utf-8") as f:
    f.write(readme_txt)

# 7. Create ZIP archive
os.makedirs(PUBLIC_DIR, exist_ok=True)
with zipfile.ZipFile(ZIP_OUTPUT, "w", zipfile.ZIP_DEFLATED) as zipf:
    for root, dirs, files in os.walk(STAGE_DIR):
        for file in files:
            full_path = os.path.join(root, file)
            rel_path = os.path.relpath(full_path, os.path.dirname(STAGE_DIR))
            zipf.write(full_path, rel_path)

print(f"Paquete desktop creado exitosamente en: {ZIP_OUTPUT}")
print(f"Tamano del archivo ZIP: {os.path.getsize(ZIP_OUTPUT)} bytes")
