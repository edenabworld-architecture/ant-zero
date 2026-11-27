#!/usr/bin/env node
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const root = path.resolve(__dirname, '..');
const noOpen = process.argv.includes('--no-open');
const verification = noOpen && process.argv.includes('--verify');
let port = verification ? 0 : 8765; // Stable origin is essential: browser saves are port-scoped.
const entry = 'PLAY_ANT_ZERO_R03R04_REBUILD.html'; // game-only distribution
const gameUrl = () => `http://127.0.0.1:${port}/${entry}`;
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.cjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg'
};

const server = http.createServer((request, response) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url, gameUrl()).pathname); }
  catch { response.writeHead(400).end('Bad request'); return; }
  if (pathname === '/__az_build.json') {
    response.writeHead(200, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
    response.end(JSON.stringify({name:'ANT_ZERO',version:'30.66',port}));return;
  }
  if (pathname === '/') pathname = '/PLAY_ANT_ZERO_R03R04_REBUILD.html';
  const file = path.resolve(root, `.${pathname}`);
  if (file !== root && !file.startsWith(root + path.sep)) {
    response.writeHead(403).end('Forbidden'); return;
  }
  fs.stat(file, (statError, stat) => {
    if (statError || !stat.isFile()) { response.writeHead(404).end('Not found'); return; }
    response.writeHead(200, { 'Content-Type': mime[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    const stream = fs.createReadStream(file);
    stream.on('error', () => { if (!response.headersSent) response.writeHead(500); response.end(); });
    stream.pipe(response);
  });
});

function listen() { server.listen(port, '127.0.0.1'); }
server.on('listening', () => {
  if (verification) port = server.address().port;
  const url = gameUrl() + '?release=30.66';
  console.log('\nANT//ZERO v30.66 — R03/R04 REBUILD REVIEW CANDIDATE');
  console.log('Opened:', url);
  console.log('To exit: CTRL+C. Keep this window open during play.');
  if (process.platform === 'win32' && !noOpen) {
    const opener = spawn('cmd.exe', ['/d', '/s', '/c', 'start', '""', url], { detached: true, stdio: 'ignore', windowsHide: true });
    opener.unref();
  }
});

server.on('error', error => {
  if (error.code === 'EADDRINUSE') {
    console.error('ANT ZERO v30.66 cannot start: 8765 is already occupied by another server.');
    console.error('OLD GAME RISK: Close EVERY previously launched ANT ZERO command window (Ctrl+C),');
    console.error('then run RUN_R03R04_REBUILD.bat again. Do not just refresh the old browser tab.');
    console.error('Do NOT switch ports: existing browser saves are tied to 127.0.0.1:8765.');
  } else console.error('Local server error:', error.message);
  process.exitCode = 1;
});

process.on('SIGINT', () => server.close(() => process.exit(0)));
listen();
