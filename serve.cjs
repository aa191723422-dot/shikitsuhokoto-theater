#!/usr/bin/env node
// serve.cjs — 零依赖本地静态剧场服务器（支持 HTTP 206 Range 流式视频/音频拖动 + 自动打开默认浏览器）
const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const ROOT = __dirname;
const NO_OPEN = process.argv.includes('--no-open');
const portArg = process.argv.find((a) => a.startsWith('--port='));
const posPort = process.argv.slice(2).find((a) => /^\d+$/.test(a));
const BASE_PORT = portArg ? parseInt(portArg.split('=')[1], 10) : (posPort ? parseInt(posPort, 10) : 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.cjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.wav': 'audio/wav',
  '.ico': 'image/x-icon',
};

function openBrowser(url) {
  if (NO_OPEN) return;
  const cmd =
    process.platform === 'win32'
      ? `start "" "${url}"`
      : process.platform === 'darwin'
      ? `open "${url}"`
      : `xdg-open "${url}"`;
  exec(cmd, () => {});
}

function createServer() {
  return http.createServer((req, res) => {
    const cleanUrl = decodeURIComponent((req.url || '/').split('?')[0]);
    const rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
    const fp = path.resolve(ROOT, rel);

    if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    const stat = fs.statSync(fp);
    const total = stat.size;
    const ext = path.extname(fp).toLowerCase();
    const contentType = MIME[ext] || 'application/octet-stream';
    const range = req.headers.range;

    if (range) {
      const m = range.match(/bytes=(\d*)-(\d*)/);
      if (m) {
        const start = m[1] ? parseInt(m[1], 10) : 0;
        const end = m[2] ? Math.min(total - 1, parseInt(m[2], 10)) : total - 1;
        if (start >= total || start > end) {
          res.writeHead(416, { 'Content-Range': `bytes */${total}` });
          res.end();
          return;
        }
        res.writeHead(206, {
          'Content-Range': `bytes ${start}-${end}/${total}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': end - start + 1,
          'Content-Type': contentType,
          'Cache-Control': 'no-cache',
        });
        fs.createReadStream(fp, { start, end }).pipe(res);
        return;
      }
    }

    res.writeHead(200, {
      'Content-Length': total,
      'Accept-Ranges': 'bytes',
      'Content-Type': contentType,
      'Cache-Control': 'no-cache',
    });
    fs.createReadStream(fp).pipe(res);
  });
}

function listenWithFallback(port) {
  const srv = createServer();
  srv.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && port < BASE_PORT + 20) {
      listenWithFallback(port + 1);
    } else {
      console.error('服务器启动失败:', err);
      process.exit(1);
    }
  });
  srv.listen(port, '127.0.0.1', () => {
    const url = `http://127.0.0.1:${port}/`;
    console.log('==================================================================');
    console.log('  《妖狐淫刀 · 淫神·四季津穗琴》全七幕 4K60 伪 3D 剧场已启动');
    console.log(`  浏览器播放地址: ${url}`);
    console.log('  快捷键: Space 播放/暂停 | F 全屏 | ←/→ 步进 | M 静音 | H 隐藏UI');
    console.log('  按 Ctrl+C 停止本地服务器');
    console.log('==================================================================');
    openBrowser(url);
  });
}

listenWithFallback(BASE_PORT);
