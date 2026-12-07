// tools/audit_master.cjs — 全五幕整合版 V6.0 (706.10s) 无头 Chrome 自动化引擎/着色器/真3D防穿模/射线遮挡/音频/连续性门禁审计
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const PROJ = path.resolve(__dirname, '..');
const WORK_TMP = './dist\\audit_tmp';
fs.mkdirSync(WORK_TMP, { recursive: true });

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
  const debugPort = 9420 + Math.floor(Math.random() * 400);
  const userDataDir = fs.mkdtempSync(path.join(WORK_TMP, 'audit-'));
  const chromeProc = spawn(CHROME, [
    '--headless=new',
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${userDataDir}`,
    '--window-size=1280,720',
    '--enable-webgl', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=d3d11',
    '--disable-gpu-sandbox', '--no-first-run', '--no-default-browser-check',
    `http://127.0.0.1:${port}/index.html?render=1&act=6&w=1280&h=720`,
  ], { stdio: ['ignore', 'ignore', 'pipe'] });

  let cdp = null;
  try {
    const wsUrl = await waitForCDP(debugPort);
    cdp = new CDPClient(wsUrl);
    await cdp.connect();
    await cdp.send('Runtime.enable');

    for (let i = 0; i < 90; i++) {
      const st = await cdp.evalJS('({ ready: !!(window.MV && window.MV.ready), error: window.MV && window.MV.error })');
      if (st && st.error) throw new Error('页面启动错误: ' + st.error);
      if (st && st.ready) break;
      await sleep(120);
    }

    const meta = await cdp.evalJS('window.MV.getMeta()');
    console.log(`=== 元数据审计 ===`);
    console.log(`Act=${meta.act}, 总时长=${meta.duration.toFixed(2)}s, 分镜=${meta.shots.length}, 音效=${meta.sfx.length}, 配乐=${meta.music.length}`);

    // 1. 磁盘音频文件存在性审计
    const missingAudio = [];
    for (const s of meta.sfx) {
      const fp = path.join(PROJ, 'asset', 'sfx', `${s.key}.mp3`);
      if (!fs.existsSync(fp)) missingAudio.push(`SFX:${s.key}`);
    }
    for (const m of meta.music) {
      const fp = path.join(PROJ, m.src);
      if (!fs.existsSync(fp)) missingAudio.push(`BGM:${m.src}`);
    }
    console.log(`缺失音频数: ${missingAudio.length}` + (missingAudio.length ? ' -> ' + [...new Set(missingAudio)].join(', ') : ' (PASS)'));

    // 2. 跨幕配乐无缝衔接 + 第五幕 V7.0 爆种后单条完整无间断《雪華繚乱》零切歌审计
    console.log(`\n=== 配乐衔接与《雪華繚乱》单轨零切歌审计 ===`);
    for (const m of meta.music) {
      console.log(`  [${m.t0.toFixed(2)}s -> ${(m.t0 + m.dur).toFixed(2)}s] ${path.basename(m.src)} (off=${(m.off||0).toFixed(1)}, vol=${m.vol}, fi=${m.fadeIn||0}, fo=${m.fadeOut||0})`);
    }
    const act5BurstT = 514.10 + 8.31; // 522.41s
    const nonSnowAfterBurst = meta.music.filter((m) => (m.t0 + m.dur) > act5BurstT + 0.02 && !m.src.includes('snow_blooms_ext.mp3'));
    const snowSegs = meta.music.filter((m) => m.t0 >= act5BurstT && m.src.includes('snow_blooms_ext.mp3'));
    const leakBgm = [];
    const leakSfx = [];
    console.log(`第五幕爆种后单条无间断《雪華繚乱》检查: 杂曲/叠音=${nonSnowAfterBurst.length}, 雪華繚乱轨数=${snowSegs.length} (期望=1 单轨零切歌!) (${nonSnowAfterBurst.length === 0 && snowSegs.length === 1 ? 'PASS' : 'FAIL'})`);

    // 3. 在浏览器端全片高频渲染扫描（706.10s，每 0.5s 全着色器渲染 + 每 0.20s 真3D盒体侵入&射线遮挡Ray-AABB扫描 + 第三幕Boss POV走位核验 + 慢镜巨炮单调递增核验）
    const report = await cdp.evalJS(`(function() {
      const dur = MV.TL.duration;
      const missingTex = new Set();
      const probes = [];
      for (let t = 0; t <= dur; t += 0.5) probes.push(Number(t.toFixed(3)));
      const special = [
        41.15, 45.75, 48.60, 50.85,
        211.50, 211.60, 211.70, 246.70, 349.10, 361.90, 362.50, 363.20, 381.40,
        420.00, 420.10, 420.20, 464.00, 466.20, 514.00, 514.10, 514.20,
        526.20, 562.65, 566.20, 597.00, 603.88, 629.50, 642.60, 659.60, 667.10, 676.26, 677.90, 683.60
      ];
      for (const s of special) probes.push(s);
      probes.sort((a, b) => a - b);

      let maxSprites = 0, maxFx = 0;
      let lbViolations = 0, floatViolations = 0;
      let pillarViolations = [], sinkViolations = [], waveClipViolations = [], camLowViolations = [];
      const checks = {};
      for (const t of probes) {
        const st = MV.renderAt(t);
        if ((st.letterbox || 0) > 0.001 || (st.post && (st.post.letterbox || 0) > 0.001)) lbViolations++;
        if (st.floatTexts && st.floatTexts.length > 0) floatViolations++;
        if (st.sceneMode === 'shrine' && st.cam) {
          if (Math.abs(st.cam.x) > 565) pillarViolations.push({ t: Number(t.toFixed(2)), camX: Math.round(st.cam.x) });
          if (st.cam.y < 14) camLowViolations.push({ t: Number(t.toFixed(2)), camY: Math.round(st.cam.y) });
        }
        if (st.sprites) {
          if (st.sprites.length > maxSprites) maxSprites = st.sprites.length;
          for (const sp of st.sprites) {
            if (sp.tex && !MV.IMG[sp.tex]) missingTex.add(sp.tex);
            if ((sp.y || 0) < -4 && !sp.tex?.includes('wing')) {
              sinkViolations.push({ t: Number(t.toFixed(2)), tex: sp.tex, y: Math.round(sp.y) });
            }
          }
        }
        if (st.fx3d) {
          if (st.fx3d.length > maxFx) maxFx = st.fx3d.length;
          if (st.sceneMode === 'shrine') {
            for (const fx of st.fx3d) {
              if (fx.type === 'wave' && (Math.abs(fx.x || 0) + (fx.w || 0) * 0.5) > 610) {
                waveClipViolations.push({ t: Number(t.toFixed(2)), x: fx.x, w: fx.w });
              }
            }
          }
        }
        if (st.dramaCutin && st.dramaCutin.tex && !MV.IMG[st.dramaCutin.tex]) {
          missingTex.add('cutin:' + st.dramaCutin.tex);
        }
        if (special.includes(t)) {
          checks[t.toFixed(2)] = {
            scene: st.sceneMode,
            cam: st.cam ? [Math.round(st.cam.x), Math.round(st.cam.y), Math.round(st.cam.z)] : null,
            hero: st.hero ? [Math.round(st.hero.x), Math.round(st.hero.y || 0), Math.round(st.hero.z)] : null,
            fade: st.post ? Number((st.post.fade ?? 1).toFixed(2)) : 1,
            miasma: st.battleUI ? (st.battleUI.miasmaPct ?? null) : null,
            cinemaHide: !!(st.battleUI && st.battleUI.cinemaHide),
            dramaCutin: st.dramaCutin ? st.dramaCutin.tex : null,
          };
        }
      }

      // 3B. V6.0 全片每 0.20s 真 3D 相机盒体侵入 + Ray-AABB 视线零遮挡 + 精灵宽翼零穿柱 (±620) 强门禁！
      const shrineBoxes = [];
      const pillarZs = [80, -160, -400, -640, -880, -1120, -1360, -1600, -1840];
      for (const pz of pillarZs) {
        for (const side of [-1, 1]) {
          const px = side * 620;
          shrineBoxes.push([px - 22, px + 22, 0, 1040, pz - 22, pz + 22, 'pillar_' + side + '_' + pz]);
        }
        shrineBoxes.push([-1150, 1150, 1037, 1073, pz - 16, pz + 16, 'beam_' + pz]);
      }
      for (const side of [-1, 1]) {
        for (const lz of [40, -240, -520]) {
          shrineBoxes.push([side * 525 - 15, side * 525 + 15, 0, 34, lz - 15, lz + 15, 'lantern_' + side + '_' + lz]);
        }
      }
      const doorWallBox = [-1150, 1150, 0, 1120, 158, 174, 'front_door_wall_z165'];
      const forestTrees = [
        [-440, -90, 28], [440, -90, 28], [-370, -260, 26], [370, -260, 26],
        [-490, -450, 33], [490, -450, 33], [-340, -640, 29], [340, -640, 29],
      ].map(([x, z, r]) => [x - r, x + r, 0, 840, z - r, z + r, 'tree_' + x + '_' + z]);
      const snowBoxes = [
        [-168, -142, 0, 230, -372, -348, 'torii_L'],
        [142, 168, 0, 230, -372, -348, 'torii_R'],
        [-195, 195, 213, 237, -374, -346, 'torii_top'],
      ];
      function segIntersectsBox(ax, ay, az, bx, by, bz, box) {
        const dx = bx - ax, dy = by - ay, dz = bz - az;
        let tmin = 0.02, tmax = 0.96;
        const axes = [[ax, dx, box[0], box[1]], [ay, dy, box[2], box[3]], [az, dz, box[4], box[5]]];
        for (const [o, d, b0, b1] of axes) {
          if (Math.abs(d) < 1e-6) { if (o < b0 || o > b1) return false; }
          else {
            let t1 = (b0 - o) / d, t2 = (b1 - o) / d;
            if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
            tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
            if (tmin > tmax) return false;
          }
        }
        return true;
      }
      const clipIssues = [];
      for (let t = 0; t <= dur; t += 0.20) {
        const st = MV.evalState(t);
        const c = st.cam;
        if (!c) continue;
        const mode = st.sceneMode || 'shrine';
        const probs = [];
        if (mode === 'shrine') {
          if (c.z > 148) probs.push('camZ_past_door(' + Math.round(c.z) + ')');
          if (c.y > 960) probs.push('camY_near_beam(' + Math.round(c.y) + ')');
          if (c.y < 14) probs.push('camY_low(' + Math.round(c.y) + ')');
          if (Math.abs(c.x) > 565) probs.push('camX_near_pillar(' + Math.round(c.x) + ')');
          for (const box of shrineBoxes) {
            if (segIntersectsBox(c.x, c.y, c.z, c.tx, c.ty, c.tz, box)) probs.push('ray_target_hit_' + box[6]);
            if (st.hero && segIntersectsBox(c.x, c.y, c.z, st.hero.x, (st.hero.y || 0) + 32, st.hero.z, box)) {
              probs.push('ray_hero_hit_' + box[6]);
            }
          }
          if ((st.doorOpen || 0) < 0.2 && segIntersectsBox(c.x, c.y, c.z, c.tx, c.ty, c.tz, doorWallBox)) {
            probs.push('ray_target_hit_doorwall');
          }
          for (const sp of (st.sprites || [])) {
            const halfW = (sp.w || 0) * Math.abs(sp.scaleX || 1) * 0.5;
            if (Math.abs(sp.x || 0) + halfW > 602 && sp.tex && !sp.tex.includes('smoke') && !sp.tex.includes('fx_')) {
              probs.push('sprite_clip_pillar:' + sp.tex + '@x=' + Math.round(sp.x) + ',hw=' + Math.round(halfW));
            }
          }
        } else if (mode === 'kyoto') {
          if (c.y > 275 || c.y < 10) probs.push('kyoto_camY(' + Math.round(c.y) + ')');
          if (Math.abs(c.x) > 440) probs.push('kyoto_camX(' + Math.round(c.x) + ')');
          if (c.z > 225 || c.z < -505) probs.push('kyoto_camZ(' + Math.round(c.z) + ')');
        } else if (mode === 'forest') {
          for (const box of forestTrees) {
            if (segIntersectsBox(c.x, c.y, c.z, c.tx, c.ty, c.tz, box)) probs.push('forest_hit_' + box[6]);
          }
        } else if (mode === 'snow') {
          for (const box of snowBoxes) {
            if (segIntersectsBox(c.x, c.y, c.z, c.tx, c.ty, c.tz, box)) probs.push('snow_hit_' + box[6]);
          }
        }
        if (probs.length) {
          clipIssues.push({ t: Number(t.toFixed(2)), mode, cam: [Math.round(c.x), Math.round(c.y), Math.round(c.z)], probs: [...new Set(probs)] });
        }
      }

      // 3C. 第三幕 Boss POV 双旋风走位专项核验 (Act3 151.15..152.80s -> global 362.75..364.40s：美铃必须位于金乌右侧轰开缺口 x > +70！)
      const bpovViolations = [];
      for (let at = 151.15; at <= 152.80; at += 0.15) {
        const st = MV.evalState(211.60 + at);
        if (!st.hero || st.hero.x < 70) {
          bpovViolations.push({ at: Number(at.toFixed(2)), heroX: st.hero ? Math.round(st.hero.x) : null });
        }
      }

      // 4. V6.0 龙脉巨炮时间线单调递增零穿帮专项核验 (Act5 148.50s..162.30s -> global 662.60..676.40s)
      let prevFrontZ = -9999;
      let cannonViolations = [];
      let preCannonLeak = 0;
      for (let lt = 136.0; lt < 148.45; lt += 0.5) {
        const st = MV.evalState(514.10 + lt);
        if ((st.fx3d || []).some(f => f.type === 'dragonbeam')) preCannonLeak++;
      }
      for (let lt = 148.55; lt <= 162.30; lt += 0.25) {
        const st = MV.evalState(514.10 + lt);
        const db = (st.fx3d || []).find(f => f.type === 'dragonbeam');
        if (!db) { cannonViolations.push({ lt, err: 'missing_beam' }); continue; }
        if (db.z1 < prevFrontZ - 0.5) cannonViolations.push({ lt, prevFrontZ: Math.round(prevFrontZ), z1: Math.round(db.z1) });
        prevFrontZ = db.z1;
      }

      // 5. Boss 对白完整性与零重叠统计
      const dlgs = MV.TL.dialogues || [];
      let bossDlgCount = 0;
      let dlgOverlaps = [];
      const sortedDlgs = dlgs.slice().sort((a, b) => a.t0 - b.t0);
      for (let i = 0; i < sortedDlgs.length; i++) {
        const d = sortedDlgs[i];
        const isSfx = d.text.includes('咔嗒') || d.text.includes('——锵');
        const isGold = d.color === '#fff2cc' || d.color === '#ffe8a8';
        if (d.isBoss === true || (d.isBoss !== false && d.style === 'subtitle' && !d.speaker && !isSfx && !isGold)) bossDlgCount++;
        if (i > 0 && sortedDlgs[i - 1].t1 > d.t0 + 0.05) {
          dlgOverlaps.push({ prev: [sortedDlgs[i - 1].t0.toFixed(2), sortedDlgs[i - 1].t1.toFixed(2)], cur: [d.t0.toFixed(2), d.t1.toFixed(2)] });
        }
      }

      return {
        scanned: probes.length, maxSprites, maxFx, missingTex: [...missingTex],
        lbViolations, floatViolations, pillarViolations, camLowViolations, sinkViolations, waveClipViolations,
        clipIssues, bpovViolations,
        preCannonLeak, cannonViolations, cannonEndZ: Math.round(prevFrontZ),
        totalDlgs: dlgs.length, bossDlgCount, dlgOverlaps, checks,
      };
    })()`);

    console.log(`\n=== 逐帧渲染、着色器与 V6.0 真3D防穿模门禁审计 ===`);
    console.log(`扫描帧数: ${report.scanned}, 最大精灵数=${report.maxSprites}, 最大3D特效=${report.maxFx}`);
    console.log(`缺失纹理数: ${report.missingTex.length}` + (report.missingTex.length ? ' -> ' + report.missingTex.join(', ') : ' (PASS)'));
    console.log(`黑边违规帧数 (真16:9): ${report.lbViolations} (${report.lbViolations === 0 ? 'PASS' : 'FAIL'})`);
    console.log(`伤害数字违规帧数: ${report.floatViolations} (${report.floatViolations === 0 ? 'PASS' : 'FAIL'})`);
    console.log(`全片0.20s真3D穿模&射线遮挡检出: ${report.clipIssues.length}` + (report.clipIssues.length ? ' -> ' + JSON.stringify(report.clipIssues.slice(0, 8)) : ' (PASS — 0 穿墙 0 穿柱 0 视线遮挡！)'));
    console.log(`第三幕Boss POV双旋风绕至金乌身后走位: 违规=${report.bpovViolations.length}` + (report.bpovViolations.length ? ' -> ' + JSON.stringify(report.bpovViolations.slice(0, 5)) : ' (PASS)'));
    console.log(`相机撞红柱违规 (|camX|>565): ${report.pillarViolations.length}` + (report.pillarViolations.length ? ' -> ' + JSON.stringify(report.pillarViolations.slice(0, 5)) : ' (PASS)'));
    console.log(`相机贴地穿模违规 (camY<14): ${report.camLowViolations.length}` + (report.camLowViolations.length ? ' -> ' + JSON.stringify(report.camLowViolations.slice(0, 5)) : ' (PASS)'));
    console.log(`精灵沉地穿模违规 (y<-4): ${report.sinkViolations.length}` + (report.sinkViolations.length ? ' -> ' + JSON.stringify(report.sinkViolations.slice(0, 5)) : ' (PASS)'));
    console.log(`巨浪穿柱违规 (|x|+w/2>610): ${report.waveClipViolations.length}` + (report.waveClipViolations.length ? ' -> ' + JSON.stringify(report.waveClipViolations.slice(0, 5)) : ' (PASS)'));
    console.log(`龙脉巨炮时间线连续性: 蓄力期提前偷跑=${report.preCannonLeak}, 推进回退穿帮=${report.cannonViolations.length}, 真空定格炮首z=${report.cannonEndZ} (${report.preCannonLeak === 0 && report.cannonViolations.length === 0 && report.cannonEndZ === -245 ? 'PASS' : 'FAIL'})`);
    console.log(`全片对白完整性: 总对白=${report.totalDlgs}条, Boss神谕=${report.bossDlgCount}条, 重叠=${report.dlgOverlaps.length}` + (report.dlgOverlaps.length ? ' -> ' + JSON.stringify(report.dlgOverlaps.slice(0, 5)) : ' (PASS)'));
    console.log(`浏览器报错数: ${cdp.errors.length}` + (cdp.errors.length ? '\n  ' + cdp.errors.join('\n  ') : ' (PASS)'));
    console.log(`\n=== 关键检验点快照 ===`);
    for (const [k, v] of Object.entries(report.checks)) {
      console.log(`  t=${k}s | cam=${JSON.stringify(v.cam)} | hero=${JSON.stringify(v.hero)} | fade=${v.fade} | miasma=${v.miasma} | hideHUD=${v.cinemaHide} | cutin=${v.dramaCutin}`);
    }

    if (
      cdp.errors.length > 0 || missingAudio.length > 0 || report.missingTex.length > 0 ||
      nonSnowAfterBurst.length > 0 || snowSegs.length !== 1 ||
      leakBgm.length > 0 || leakSfx.length > 0 || report.lbViolations > 0 || report.floatViolations > 0 ||
      report.clipIssues.length > 0 || report.bpovViolations.length > 0 ||
      report.pillarViolations.length > 0 || report.camLowViolations.length > 0 || report.sinkViolations.length > 0 ||
      report.waveClipViolations.length > 0 || report.preCannonLeak > 0 || report.cannonViolations.length > 0 ||
      report.dlgOverlaps.length > 0
    ) {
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

main().catch((e) => { console.error('审计异常:', e); process.exit(1); });
