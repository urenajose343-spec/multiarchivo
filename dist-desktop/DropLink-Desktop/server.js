const http = require('http');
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
