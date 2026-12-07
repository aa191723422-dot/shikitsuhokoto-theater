// tools/review_act7.cjs — 无头 Chrome 抽取第七幕（act=8）24 个关键时刻拼图审片联系表
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');

const PROJ = path.resolve(__dirname, '..');
const OUT_DIR = './dist\\review_act7';
fs.mkdirSync(OUT_DIR, { recursive: true });

const CHROME = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].find((p) => fs.existsSync(p));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.mp3': 'audio/mpeg',
};

function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      const fp = path.join(PROJ, rel);
      if (!fp.startsWith(PROJ) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.writeHead(404); res.end('Not found'); return;
      }
      const ext = path.extname(fp).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(fp).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const { srv, port } = await startServer();
  const debugPort = 9348;
  const userDataDir = path.join(OUT_DIR, '_chrome_profile');
  fs.mkdirSync(userDataDir, { recursive: true });

  const chrome = spawn(CHROME, [
    '--headless=new',
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${userDataDir}`,
    '--window-size=1920,1080',
    '--autoplay-policy=no-user-gesture-required',
    '--disable-gpu-sandbox',
    `http://127.0.0.1:${port}/index.html?act=8&render=1&w=1920&h=1080`,
  ], { stdio: 'ignore' });

  try {
    let wsUrl = null;
    for (let i = 0; i < 60; i++) {
      try {
        const resp = await fetch(`http://127.0.0.1:${debugPort}/json`);
        const arr = await resp.json();
        const page = arr.find((x) => x.type === 'page' && x.webSocketDebuggerUrl);
        if (page) { wsUrl = page.webSocketDebuggerUrl; break; }
      } catch (_) {}
      await sleep(150);
    }
    if (!wsUrl) throw new Error('CDP connect timeout');

    const ws = new WebSocket(wsUrl);
    await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
    let mid = 0;
    const pending = new Map();
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data.toString());
      if (m.id && pending.has(m.id)) {
        const { r, j } = pending.get(m.id);
        pending.delete(m.id);
        if (m.error) j(new Error(m.error.message));
        else r(m.result);
      }
    };
    const send = (method, params = {}) => new Promise((r, j) => {
      const id = ++mid;
      pending.set(id, { r, j });
      ws.send(JSON.stringify({ id, method, params }));
    });
    const evalJS = async (expr) => {
      const res = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
      if (res.exceptionDetails) throw new Error(JSON.stringify(res.exceptionDetails));
      return res.result ? res.result.value : undefined;
    };

    await send('Runtime.enable');
    for (let i = 0; i < 120; i++) {
      const st = await evalJS('({ ready: !!(window.MV && window.MV.ready), error: window.MV && window.MV.error })');
      if (st && st.error) throw new Error('Page error: ' + st.error);
      if (st && st.ready) break;
      await sleep(120);
    }

    // 24 critical timestamps spanning the entire 118.5s finale!
    const times = [
      // Sheet 1: Walk + 6 dynamic memory videos + 6 companions + Dawn + Great Tree reunion (12 frames)
      2.0,   7.5,  11.5,  20.5,
      32.0,  43.5, 55.0,  66.5,
      70.5,  73.5, 76.2,  78.5,
      // Sheet 2: 8 theatrical CGs + White flash + Fin tribute screen (12 frames)
      80.5,  83.6, 86.7,  90.0,
      92.8,  95.4, 98.2,  102.5,
      107.5, 110.6, 113.5, 116.8,
    ];

    const files = [];
    for (let i = 0; i < times.length; i++) {
      const t = times[i];
      const dataUrl = await evalJS(`window.MV.exportFrame(${t.toFixed(3)}, 'jpeg', 0.92)`);
      const buf = Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
      const fp = path.join(OUT_DIR, `f_${String(i).padStart(2, '0')}_${t.toFixed(1)}s.jpg`);
      fs.writeFileSync(fp, buf);
      files.push({ fp, t });
    }
    ws.close();

    // Build two crisp 4x3 contact sheets (1920x1080 each) via Python PIL
    const py = `
from PIL import Image, ImageDraw
import os
out_dir = r'${OUT_DIR}'
items = ${JSON.stringify(files)}
for si, chunk in enumerate([items[:12], items[12:]]):
    sheet = Image.new('RGB', (1920, 1080), (8, 8, 12))
    draw = ImageDraw.Draw(sheet)
    cw, ch = 480, 360
    for idx, it in enumerate(chunk):
        im = Image.open(it['fp']).resize((cw, ch), Image.LANCZOS)
        x, y = (idx % 4) * cw, (idx // 4) * ch
        sheet.paste(im, (x, y))
        draw.rectangle([x+4, y+4, x+98, y+28], fill=(0, 0, 0))
        draw.text((x+10, y+8), f"t={it['t']:.1f}s", fill=(255, 232, 160))
    sp = os.path.join(out_dir, f'sheet_{si+1}.jpg')
    sheet.save(sp, 'JPEG', quality=90)
    print('Saved:', sp)
`;
    execFileSync('python', ['-c', py], { stdio: 'inherit' });
  } finally {
    try { chrome.kill(); } catch (_) {}
    await sleep(300);
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
    srv.close();
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
