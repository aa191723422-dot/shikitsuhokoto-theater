// tools/review_act6.cjs — 第六幕自动化全量审计 + 36 帧高密度 GPU 联系表抽帧（全写 E 盘）
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');

const PROJ = path.resolve(__dirname, '..');
const OUT_DIR = './dist\\act6_review';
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
  '.json': 'application/json',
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
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(fp).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve({ server: srv, port: srv.address().port }));
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class CDPClient {
  constructor(wsUrl) { this.wsUrl = wsUrl; this.id = 0; this.pending = new Map(); this.errors = []; }
  connect() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.addEventListener('open', resolve);
      this.ws.addEventListener('error', reject);
      this.ws.addEventListener('message', (ev) => {
        const msg = JSON.parse(ev.data.toString());
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve, reject } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
          else resolve(msg.result);
        } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
          this.errors.push((msg.params.args || []).map((a) => a.value || a.description || '').join(' '));
        } else if (msg.method === 'Runtime.exceptionThrown') {
          const d = msg.params.exceptionDetails || {};
          this.errors.push((d.exception && d.exception.description) || d.text || 'Exception');
        }
      });
    });
  }
  send(method, params) {
    return new Promise((resolve, reject) => {
      const id = ++this.id;
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params: params || {} }));
    });
  }
  async evalJS(expression) {
    const res = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (res.exceptionDetails) {
      throw new Error((res.exceptionDetails.exception && res.exceptionDetails.exception.description) || res.exceptionDetails.text);
    }
    return res.result ? res.result.value : undefined;
  }
  close() { try { this.ws.close(); } catch (_) {} }
}

async function waitForCDP(debugPort) {
  for (let i = 0; i < 80; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
      if (r.ok) {
        const list = await r.json();
        const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch (_) {}
    await sleep(150);
  }
  throw new Error('等待 Chrome CDP 超时');
}

async function main() {
  const { server, port } = await startServer();
  const debugPort = 9550 + Math.floor(Math.random() * 300);
  const userDataDir = fs.mkdtempSync(path.join(OUT_DIR, 'prof-'));
  const chromeProc = spawn(CHROME, [
    '--headless=new',
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${userDataDir}`,
    '--window-size=1280,720',
    '--enable-webgl', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=d3d11',
    '--disable-gpu-sandbox', '--no-first-run', '--no-default-browser-check',
    `http://127.0.0.1:${port}/index.html?render=1&act=7&w=1280&h=720`,
  ], { stdio: ['ignore', 'ignore', 'pipe'] });

  let cdp = null;
  try {
    const wsUrl = await waitForCDP(debugPort);
    cdp = new CDPClient(wsUrl);
    await cdp.connect();
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });

    for (let i = 0; i < 90; i++) {
      const st = await cdp.evalJS('({ ready: !!(window.MV && window.MV.ready), error: window.MV && window.MV.error })');
      if (st && st.error) throw new Error('Act 6 启动错误: ' + st.error);
      if (st && st.ready) break;
      await sleep(120);
    }

    const meta = await cdp.evalJS('window.MV.getMeta()');
    console.log(`=== 第六幕元数据 ===`);
    console.log(`Act=${meta.act}, 总时长=${meta.duration.toFixed(2)}s, 分镜=${meta.shots.length}, 音效=${meta.sfx.length}, 配乐=${meta.music.length}`);

    const missingAudio = [];
    for (const s of meta.sfx) {
      if (!fs.existsSync(path.join(PROJ, 'asset', 'sfx', `${s.key}.mp3`))) missingAudio.push('SFX:' + s.key);
    }
    for (const m of meta.music) {
      if (!fs.existsSync(path.join(PROJ, m.src))) missingAudio.push('BGM:' + m.src);
    }
    console.log(`缺失音频: ${missingAudio.length}` + (missingAudio.length ? ' -> ' + [...new Set(missingAudio)].join(', ') : ' (PASS)'));

    const audit = await cdp.evalJS(`(function(){
      const dur = MV.TL.duration;
      const missingTex = new Set();
      let nanCount = 0, lbViol = 0, maxPieces = 0, maxSprites = 0;
      for (let t = 0; t <= dur; t += 0.25) {
        const st = MV.renderAt(t);
        if ((st.letterbox || 0) > 0.001 || (st.post && (st.post.letterbox || 0) > 0.001)) lbViol++;
        const c = st.cam;
        if (!c || [c.x, c.y, c.z, c.tx, c.ty, c.tz, c.fov, c.roll].some(v => !Number.isFinite(v))) nanCount++;
        if (st.sprites) {
          if (st.sprites.length > maxSprites) maxSprites = st.sprites.length;
          for (const sp of st.sprites) { if (sp.tex && !MV.IMG[sp.tex]) missingTex.add(sp.tex); }
        }
        if (st.collapse && st.collapse.pieces && st.collapse.pieces.length > maxPieces) {
          maxPieces = st.collapse.pieces.length;
        }
      }
      const dlgs = (MV.TL.dialogues || []).slice().sort((a,b) => a.t0 - b.t0);
      const overlaps = [];
      for (let i = 1; i < dlgs.length; i++) {
        if (dlgs[i-1].t1 > dlgs[i].t0 + 0.02) overlaps.push([dlgs[i-1].t0, dlgs[i-1].t1, dlgs[i].t0, dlgs[i].t1]);
      }
      return { missingTex: [...missingTex], nanCount, lbViol, maxPieces, maxSprites, dlgs: dlgs.length, overlaps };
    })()`);

    console.log(`缺失纹理: ${audit.missingTex.length} | NaN: ${audit.nanCount} | 黑边违规: ${audit.lbViol} | 对白数: ${audit.dlgs} | 重叠: ${audit.overlaps.length}`);
    console.log(`最大动态建筑件=${audit.maxPieces}, 最大精灵=${audit.maxSprites}, 浏览器报错=${cdp.errors.length}`);
    if (cdp.errors.length) console.log('Errors:', cdp.errors);

    // 3 组高密度 12 帧（4x3）抽帧表，重点覆盖崩域、第一人称神庙逃亡全套动作、孤岛无力感与师父破界救走！
    const sheets = [
      {
        name: 'sheet1_collapse_corridor.jpg',
        times: [0.30, 1.50, 3.80, 6.20, 8.60, 10.60, 12.60, 14.80, 17.60, 19.60, 21.15, 21.70],
      },
      {
        name: 'sheet2_temple_run_pov.jpg',
        times: [22.40, 25.80, 26.60, 28.60, 29.75, 32.55, 35.80, 36.55, 37.55, 38.05, 40.20, 43.55],
      },
      {
        name: 'sheet3_island_and_rescue.jpg',
        times: [46.20, 51.00, 57.80, 62.60, 66.65, 71.20, 75.20, 80.80, 83.60, 90.60, 96.40, 101.20],
      },
    ];

    for (const sh of sheets) {
      const fpaths = [];
      for (let i = 0; i < sh.times.length; i++) {
        const t = sh.times[i];
        const dataUrl = await cdp.evalJS(`window.MV.exportFrame(${t.toFixed(3)}, 'jpeg', 0.90)`);
        const fp = path.join(OUT_DIR, `_f_${i}.jpg`);
        fs.writeFileSync(fp, Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64'));
        fpaths.push({ fp, t });
      }
      // 使用 Python PIL 拼出带时间戳标牌的高清 4x3 联系表
      const pyScript = `
import sys
from PIL import Image, ImageDraw
items = ${JSON.stringify(fpaths)}
tw, th = 640, 360
canvas = Image.new('RGB', (tw * 4, th * 3), (8, 8, 12))
draw = ImageDraw.Draw(canvas)
for idx, it in enumerate(items):
    im = Image.open(it['fp']).resize((tw, th), Image.LANCZOS)
    x = (idx % 4) * tw
    y = (idx // 4) * th
    canvas.paste(im, (x, y))
    draw.rectangle([x + 6, y + 6, x + 104, y + 30], fill=(0, 0, 0))
    draw.text((x + 12, y + 12), f"t={it['t']:.2f}s", fill=(255, 240, 120))
canvas.save(${JSON.stringify(path.join(OUT_DIR, sh.name))}, quality=90)
`;
      execFileSync('python', ['-c', pyScript], { stdio: 'inherit' });
      for (const it of fpaths) { try { fs.unlinkSync(it.fp); } catch (_) {} }
      console.log('已生成联系表:', path.join(OUT_DIR, sh.name));
    }

    if (missingAudio.length || audit.missingTex.length || audit.nanCount || audit.lbViol || audit.overlaps.length || cdp.errors.length) {
      process.exitCode = 1;
    }
  } finally {
    if (cdp) cdp.close();
    try { chromeProc.kill(); } catch (_) {}
    server.close();
    await sleep(250);
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
