// tools/render.cjs — 跨平台无头 Chrome (CDP) 多进程原子分片并行渲染 + 分批无溢出 FFmpeg 混音导出（支持 1080p/4K @ 60fps）
// 用法示例：
//   node tools/render.cjs --act=9 --w=1920 --h=1080 --fps=60 --workers=3 --seg-frames=3600 --resume=1 --out=dist/complete_1080p60.mp4
//   node tools/render.cjs --act=9 --w=3840 --h=2160 --fps=60 --codec=hevc_qsv --crf=23 --jq=0.90 --workers=3 --seg-frames=3600 --resume=1 --out=dist/complete_4K60.mp4
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn, execFileSync } = require('child_process');

const getArg = (name) => {
  const a = process.argv.find((x) => x.startsWith(`--${name}=`));
  return a ? a.slice(name.length + 3) : null;
};

const rawAct = getArg('act');
const ACT = rawAct === 'all' ? 6 : (rawAct !== null ? parseInt(rawAct, 10) : 6);
const WORKERS = Math.max(1, Math.min(8, parseInt(getArg('workers') || '1', 10)));
const outArg = getArg('out');
const workArg = getArg('work');
const startArg = getArg('start');
const endArg = getArg('end');

const PROJ = path.resolve(__dirname, '..');
const WORK_DIR = workArg ? path.resolve(workArg) : path.join(PROJ, 'work');
const DIST_DIR = path.join(PROJ, 'dist');
fs.mkdirSync(WORK_DIR, { recursive: true });
fs.mkdirSync(DIST_DIR, { recursive: true });

const WIDTH = parseInt(getArg('w') || '1920', 10);
const HEIGHT = parseInt(getArg('h') || '1080', 10);
const FPS = parseInt(getArg('fps') || '60', 10);
const CRF = parseInt(getArg('crf') || '17', 10);
const PRESET = getArg('preset') || 'medium';
const CODEC = getArg('codec') || 'libx264'; // 支持 libx264 / h264_nvenc / hevc_nvenc / h264_qsv / hevc_qsv
const JPEG_Q = parseFloat(getArg('jq') || '0.94');
const SEG_FRAMES = parseInt(getArg('seg-frames') || '0', 10);
const RESUME = getArg('resume') === '1' || getArg('resume') === 'true';

const CHROME_PATHS = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);
const CHROME = CHROME_PATHS.find((p) => fs.existsSync(p));
if (!CHROME) {
  console.error('未找到 Chrome/Edge/Chromium 可执行文件，可通过环境变量 CHROME_PATH 指定路径。');
  process.exit(1);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.json': 'application/json',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      const fp = path.join(PROJ, rel);
      if (!fp.startsWith(PROJ) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const stat = fs.statSync(fp);
      const total = stat.size;
      const ext = path.extname(fp).toLowerCase();
      const ct = MIME[ext] || 'application/octet-stream';
      const range = req.headers.range;
      if (range) {
        const m = range.match(/bytes=(\d*)-(\d*)/);
        if (m) {
          const s = m[1] ? parseInt(m[1], 10) : 0;
          const e = m[2] ? Math.min(total - 1, parseInt(m[2], 10)) : total - 1;
          res.writeHead(206, {
            'Content-Range': `bytes ${s}-${e}/${total}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': e - s + 1,
            'Content-Type': ct,
            'Cache-Control': 'no-store',
          });
          fs.createReadStream(fp, { start: s, end: e }).pipe(res);
          return;
        }
      }
      res.writeHead(200, {
        'Content-Length': total,
        'Accept-Ranges': 'bytes',
        'Content-Type': ct,
        'Cache-Control': 'no-store',
      });
      fs.createReadStream(fp).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve({ server: srv, port: srv.address().port }));
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 0;
    this.pending = new Map();
  }
  connect() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.addEventListener('open', () => resolve());
      this.ws.addEventListener('error', (e) => reject(e));
      this.ws.addEventListener('message', (ev) => {
        const msg = JSON.parse(ev.data.toString());
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve, reject } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
          else resolve(msg.result);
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
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      throw new Error(
        (res.exceptionDetails.exception && res.exceptionDetails.exception.description) ||
          res.exceptionDetails.text
      );
    }
    return res.result ? res.result.value : undefined;
  }
  close() {
    try { this.ws.close(); } catch (_) {}
  }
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

// ★ 工业级分批分层混音：兼容 FFmpeg 9.0（无 -filter_complex_script）且永不触发 Windows 32KB 命令行溢出！
function buildAudioMix(meta, outAudioPath, tStart, tEnd) {
  const segStart = tStart || 0;
  const segEnd = tEnd || meta.duration;
  const segDur = Math.max(0.1, segEnd - segStart);

  // 收集全部有效音轨描述符（统一为绝对起始偏移相对 segStart）
  const items = [];
  for (const s of meta.sfx) {
    if (s.t >= segEnd || (s.maxDur && s.t + s.maxDur < segStart)) continue;
    if (s.t + 12.0 < segStart) continue;
    const fp = path.join(PROJ, 'asset', 'sfx', `${s.key}.mp3`);
    if (!fs.existsSync(fp)) continue;
    const relT = s.t - segStart;
    if (relT < -0.02) continue; // 局部裁切时跳过起点之前触发的短音效
    items.push({ kind: 'sfx', fp, relT: Math.max(0, relT), s });
  }
  for (const m of meta.music) {
    const mEnd = m.t0 + m.dur;
    if (m.t0 >= segEnd || mEnd <= segStart) continue;
    const fp = path.join(PROJ, m.src);
    if (!fs.existsSync(fp)) continue;
    const clipStart = Math.max(segStart, m.t0);
    const clipEnd = Math.min(segEnd + 0.5, mEnd);
    const clipDur = clipEnd - clipStart;
    if (clipDur <= 0.05) continue;
    const extraOff = clipStart - m.t0;
    items.push({
      kind: 'music',
      fp,
      relT: Math.max(0, clipStart - segStart),
      off: (m.off || 0) + extraOff,
      dur: clipDur,
      fadeIn: extraOff > 0.05 ? 0.05 : (m.fadeIn || 1.5),
      fadeOut: clipEnd < mEnd - 0.1 ? 0.05 : (m.fadeOut || 1.5),
      vol: m.vol,
    });
  }

  console.log(`正在分批混音音频轨（共 ${items.length} 条有效轨道，时长 ${segDur.toFixed(2)}s）...`);

  const BATCH_SIZE = 38;
  const subWavPaths = [];
  const mixBatch = (batchItems, outPath, isFinalSingle) => {
    const inputs = ['-f', 'lavfi', '-t', segDur.toFixed(3), '-i', 'anullsrc=r=44100:cl=stereo'];
    const filters = ['[0:a]volume=0[base]'];
    const mixLabels = ['[base]'];
    let idx = 1;

    for (const it of batchItems) {
      inputs.push('-i', it.fp);
      const delayMs = Math.max(0, Math.round(it.relT * 1000));
      if (it.kind === 'sfx') {
        const s = it.s;
        const chain = [];
        if (s.rate && Math.abs(s.rate - 1.0) > 0.01) {
          const sr = Math.round(44100 * s.rate);
          chain.push(`asetrate=${sr},aresample=44100`);
        } else {
          chain.push('aresample=44100');
        }
        if (s.maxDur && s.maxDur > 0) {
          const fadeSt = Math.max(0, s.maxDur - 0.18);
          chain.push(`atrim=0:${s.maxDur.toFixed(3)},afade=t=out:st=${fadeSt.toFixed(3)}:d=0.18`);
        }
        chain.push(`volume=${(s.vol * 0.9).toFixed(3)}`);
        chain.push(`adelay=${delayMs}|${delayMs}`);
        const lbl = `[s${idx}]`;
        filters.push(`[${idx}:a]${chain.join(',')}${lbl}`);
        mixLabels.push(lbl);
      } else {
        const fadeOutSt = Math.max(0, it.dur - it.fadeOut);
        const lbl = `[m${idx}]`;
        filters.push(
          `[${idx}:a]aresample=44100,atrim=start=${it.off.toFixed(3)}:duration=${it.dur.toFixed(3)},asetpts=PTS-STARTPTS,` +
            `afade=t=in:st=0:d=${it.fadeIn.toFixed(3)},afade=t=out:st=${fadeOutSt.toFixed(3)}:d=${it.fadeOut.toFixed(3)},` +
            `volume=${(it.vol * 0.9).toFixed(3)},adelay=${delayMs}|${delayMs}${lbl}`
        );
        mixLabels.push(lbl);
      }
      idx++;
    }

    const tail = isFinalSingle
      ? `volume=0.65,alimiter=limit=0.88:attack=5:release=70:level=false,atrim=0:${segDur.toFixed(3)}[aout]`
      : `atrim=0:${segDur.toFixed(3)}[aout]`;

    const fc = `${filters.join(';')};${mixLabels.join('')}amix=inputs=${mixLabels.length}:duration=first:dropout_transition=0:normalize=0,${tail}`;

    const codecArgs = isFinalSingle
      ? ['-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-ac', '2', outPath]
      : ['-c:a', 'pcm_f32le', '-ar', '44100', '-ac', '2', outPath];

    execFileSync(
      'ffmpeg',
      ['-y', '-hide_banner', '-loglevel', 'warning', ...inputs, '-filter_complex', fc, '-map', '[aout]', ...codecArgs],
      { stdio: 'inherit' }
    );
  };

  if (items.length <= BATCH_SIZE) {
    mixBatch(items, outAudioPath, true);
    return;
  }

  // 多批浮点 PCM (pcm_f32le) 零削波零损子混音 -> 最终合流限幅输出 AAC 192k
  const totalBatches = Math.ceil(items.length / BATCH_SIZE);
  try {
    for (let b = 0; b < totalBatches; b++) {
      const slice = items.slice(b * BATCH_SIZE, (b + 1) * BATCH_SIZE);
      const subPath = path.join(WORK_DIR, `_submix_${ACT}_${b}.wav`);
      console.log(`  子混音批次 ${b + 1}/${totalBatches} (${slice.length} 轨)...`);
      mixBatch(slice, subPath, false);
      subWavPaths.push(subPath);
    }

    const finalInputs = [];
    const labels = [];
    for (let i = 0; i < subWavPaths.length; i++) {
      finalInputs.push('-i', subWavPaths[i]);
      labels.push(`[${i}:a]`);
    }
    const finalFc = `${labels.join('')}amix=inputs=${subWavPaths.length}:duration=first:dropout_transition=0:normalize=0,volume=0.65,alimiter=limit=0.88:attack=5:release=70:level=false,atrim=0:${segDur.toFixed(3)}[aout]`;
    execFileSync(
      'ffmpeg',
      [
        '-y', '-hide_banner', '-loglevel', 'warning',
        ...finalInputs,
        '-filter_complex', finalFc,
        '-map', '[aout]',
        '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-ac', '2',
        outAudioPath,
      ],
      { stdio: 'inherit' }
    );
  } finally {
    for (const p of subWavPaths) {
      try { if (fs.existsSync(p)) fs.unlinkSync(p); } catch (_) {}
    }
  }
}

async function launchChromePage(port, workerIdx) {
  const debugPort = 9300 + workerIdx * 7 + Math.floor(Math.random() * 400);
  const tmpBase = workArg ? WORK_DIR : os.tmpdir();
  const userDataDir = fs.mkdtempSync(path.join(tmpBase, `mv-w${workerIdx}-`));
  const targetUrl = `http://127.0.0.1:${port}/index.html?render=1&act=${ACT}&w=${WIDTH}&h=${HEIGHT}`;

  const chromeProc = spawn(
    CHROME,
    [
      '--headless=new',
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${userDataDir}`,
      `--window-size=${WIDTH},${HEIGHT}`,
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--use-gl=angle',
      '--use-angle=d3d11',
      '--disable-gpu-sandbox',
      '--no-first-run',
      '--no-default-browser-check',
      targetUrl,
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] }
  );

  const wsUrl = await waitForCDP(debugPort);
  const cdp = new CDPClient(wsUrl);
  await cdp.connect();
  await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: WIDTH,
    height: HEIGHT,
    deviceScaleFactor: 1,
    mobile: false,
  });

  for (let i = 0; i < 90; i++) {
    const st = await cdp.evalJS('({ ready: !!(window.MV && window.MV.ready), error: window.MV && window.MV.error })');
    if (st && st.error) throw new Error(`Worker ${workerIdx} 页面错误: ${st.error}`);
    if (st && st.ready) break;
    await sleep(120);
  }

  return {
    cdp,
    chromeProc,
    userDataDir,
    async dispose() {
      try { cdp.close(); } catch (_) {}
      try { chromeProc.kill(); } catch (_) {}
      await sleep(250);
      try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
    },
  };
}

async function encodeSegmentWithHandle(handle, workerIdx, startFrame, endFrame, segPath, onFrameBatch) {
  const encThreads = Math.max(2, Math.min(6, Math.floor((os.cpus().length || 8) / Math.max(1, WORKERS))));
  const encArgs = CODEC === 'h264_qsv'
    ? ['-c:v', 'h264_qsv', '-preset', 'medium', '-global_quality', String(CRF), '-look_ahead', '0', '-pix_fmt', 'nv12']
    : (CODEC === 'hevc_qsv'
      ? ['-c:v', 'hevc_qsv', '-preset', 'medium', '-global_quality', String(CRF), '-async_depth', '2', '-tag:v', 'hvc1', '-pix_fmt', 'nv12']
      : (CODEC === 'h264_nvenc'
        ? ['-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', String(CRF), '-b:v', '0', '-maxrate', '60M', '-bufsize', '120M', '-pix_fmt', 'yuv420p']
        : (CODEC === 'hevc_nvenc'
          ? ['-c:v', 'hevc_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', String(CRF), '-b:v', '0', '-maxrate', '48M', '-bufsize', '96M', '-tag:v', 'hvc1', '-pix_fmt', 'yuv420p']
          : ['-c:v', 'libx264', '-preset', PRESET, '-crf', String(CRF), '-threads', String(encThreads), '-x264-params', 'rc-lookahead=24:sync-lookahead=8', '-pix_fmt', 'yuv420p'])));
  const tmpPath = segPath.replace(/\.mp4$/i, '.tmp.mp4');
  try { if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath); } catch (_) {}
  const ff = spawn(
    'ffmpeg',
    [
      '-y', '-hide_banner', '-loglevel', 'warning',
      '-f', 'image2pipe',
      '-vcodec', 'mjpeg',
      '-r', String(FPS),
      '-i', '-',
      ...encArgs,
      '-an',
      tmpPath,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] }
  );
  ff.stdin.on('error', () => {});
  const ffDone = new Promise((resolve, reject) => {
    ff.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`Worker ${workerIdx} FFmpeg 退出码 ${code}`))));
  });

  const count = endFrame - startFrame;
  let lastReported = 0;
  for (let i = 0; i < count; i++) {
    const f = startFrame + i;
    const t = f / FPS;
    const dataUrl = await handle.cdp.evalJS(`window.MV.exportFrame(${t.toFixed(6)}, 'jpeg', ${JPEG_Q})`);
    const buf = Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
    if (!ff.stdin.write(buf)) {
      await new Promise((r) => ff.stdin.once('drain', r));
    }
    if ((i + 1) % 120 === 0 || i === count - 1) {
      const delta = (i + 1) - lastReported;
      lastReported = i + 1;
      onFrameBatch(delta);
    }
  }

  ff.stdin.end();
  await ffDone;
  fs.renameSync(tmpPath, segPath);
}

async function renderVideoChunk(port, workerIdx, startFrame, endFrame, chunkPath, onProgress) {
  const handle = await launchChromePage(port, workerIdx);
  try {
    let acc = 0;
    const count = endFrame - startFrame;
    await encodeSegmentWithHandle(handle, workerIdx, startFrame, endFrame, chunkPath, (delta) => {
      acc += delta;
      onProgress(workerIdx, acc, count);
    });
  } finally {
    await handle.dispose();
  }
}

async function main() {
  const tStart = Date.now();
  const { server, port } = await startStaticServer();

  const tag = ACT === 9 ? 'complete_movie' : (ACT === 6 ? 'master_v3' : (ACT === 0 ? 'act1_2_full' : `act${ACT}`));
  const audioOnlyPath = path.join(WORK_DIR, `${tag}_audio.m4a`);
  const finalOutPath = outArg
    ? path.resolve(outArg)
    : path.join(DIST_DIR, ACT === 9 ? 'shikitsuhokoto_complete.mp4' : (ACT === 6 ? 'shikitsuhokoto_master_v3.mp4' : (ACT === 0 ? 'act1_2_full.mp4' : `act${ACT}_preview.mp4`)));
  fs.mkdirSync(path.dirname(finalOutPath), { recursive: true });

  const chunkPaths = [];
  const concatListPath = path.join(WORK_DIR, `${tag}_concat.txt`);
  let succeeded = false;

  try {
    // 1. 先用探针实例拉取元数据（并顺便复用为单 worker 或关闭启动并行）
    const probe = await launchChromePage(port, 0);
    let meta;
    try {
      meta = await probe.cdp.evalJS('window.MV.getMeta()');
    } finally {
      await probe.dispose();
    }

    const segStart = startArg !== null ? Math.max(0, parseFloat(startArg)) : 0;
    const segEnd = endArg !== null ? Math.min(meta.duration, parseFloat(endArg)) : meta.duration;
    const startFrame = Math.round(segStart * FPS);
    const endFrame = Math.round(segEnd * FPS);
    const totalFrames = Math.max(1, endFrame - startFrame);

    console.log(
      `启动 Act ${ACT} (${tag}) ${WIDTH}x${HEIGHT} @ ${FPS}fps 渲染 | 区间 ${segStart.toFixed(2)}s..${segEnd.toFixed(2)}s (${totalFrames} 帧) | 并行度=${WORKERS}${SEG_FRAMES > 0 ? ` | 分片=${SEG_FRAMES}帧` : ''}${RESUME ? ' | 断点续传' : ''}`
    );

    // 2. 先完成音频混音（支持断点续传复用已生成音轨）
    let audioReady = false;
    if (RESUME && fs.existsSync(audioOnlyPath) && fs.statSync(audioOnlyPath).size > 100000) {
      try {
        const durOut = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', audioOnlyPath], { encoding: 'utf8' }).trim();
        const durVal = parseFloat(durOut);
        if (Math.abs(durVal - (segEnd - segStart)) < 1.0) {
          console.log(`复用已有音轨: ${audioOnlyPath} (${durVal.toFixed(2)}s)`);
          audioReady = true;
        }
      } catch (_) {}
    }
    if (!audioReady) {
      buildAudioMix(meta, audioOnlyPath, segStart, segEnd);
    }
    try { if (fs.existsSync(finalOutPath)) fs.unlinkSync(finalOutPath); } catch (_) {}

    // 3. 多进程分片并行渲染视频帧
    const actualWorkers = Math.min(WORKERS, Math.max(1, Math.floor(totalFrames / 120)));
    let lastLogMs = 0;

    if (SEG_FRAMES > 0) {
      // 小分片队列模式：每片原子封箱落盘，支持任意断点续传与动态负载均衡
      const jobs = [];
      let segIdx = 0;
      for (let f0 = startFrame; f0 < endFrame; f0 += SEG_FRAMES) {
        const f1 = Math.min(endFrame, f0 + SEG_FRAMES);
        const cp = path.join(WORK_DIR, `${tag}_seg_${String(segIdx).padStart(3, '0')}.mp4`);
        chunkPaths.push(cp);
        let skip = false;
        if (RESUME && fs.existsSync(cp) && fs.statSync(cp).size > 10000) {
          try {
            const nbStr = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'default=nw=1:nk=1', cp], { encoding: 'utf8' }).trim();
            if (parseInt(nbStr, 10) === (f1 - f0)) skip = true;
          } catch (_) {}
        }
        jobs.push({ segIdx, f0, f1, cp, skip });
        segIdx++;
      }

      const skippedFrames = jobs.filter((j) => j.skip).reduce((a, j) => a + (j.f1 - j.f0), 0);
      const pendingJobs = jobs.filter((j) => !j.skip);
      if (skippedFrames > 0) {
        console.log(`断点续传: 已跳过 ${jobs.length - pendingJobs.length}/${jobs.length} 个已完成分片 (${skippedFrames}/${totalFrames} 帧)`);
      }

      let renderedNow = 0;
      const tRenderStart = Date.now();
      const onDelta = (delta) => {
        renderedNow += delta;
        const totalDone = skippedFrames + renderedNow;
        const now = Date.now();
        if (now - lastLogMs > 4000 || totalDone >= totalFrames) {
          lastLogMs = now;
          const pct = ((totalDone / totalFrames) * 100).toFixed(1);
          const sec = ((now - tRenderStart) / 1000).toFixed(1);
          const fpsEff = (renderedNow / Math.max(0.1, (now - tRenderStart) / 1000)).toFixed(1);
          const eta = ((totalFrames - totalDone) / Math.max(0.1, renderedNow / ((now - tRenderStart) / 1000))).toFixed(0);
          console.log(`视频进度: ${totalDone}/${totalFrames} (${pct}%) | 速度 ${fpsEff} fps | 已耗时 ${sec}s | 预计剩余 ${eta}s`);
        }
      };

      let cursor = 0;
      const runWorker = async (wIdx) => {
        if (cursor >= pendingJobs.length) return;
        const handle = await launchChromePage(port, wIdx);
        try {
          while (true) {
            const idx = cursor++;
            if (idx >= pendingJobs.length) break;
            const job = pendingJobs[idx];
            await encodeSegmentWithHandle(handle, wIdx, job.f0, job.f1, job.cp, onDelta);
            console.log(`  [W${wIdx}] 分片 #${String(job.segIdx).padStart(3, '0')} (${job.f0}..${job.f1}) 完成落盘`);
          }
        } finally {
          await handle.dispose();
        }
      };

      const workerCount = Math.min(actualWorkers, pendingJobs.length);
      const workerTasks = [];
      for (let w = 0; w < workerCount; w++) workerTasks.push(runWorker(w + 1));
      await Promise.all(workerTasks);
    } else {
      const progressMap = new Array(actualWorkers).fill(0);
      const onProgress = (wIdx, doneInChunk) => {
        progressMap[Math.max(0, wIdx - 1)] = doneInChunk;
        const now = Date.now();
        const totalDone = progressMap.reduce((a, b) => a + b, 0);
        if (now - lastLogMs > 4000 || totalDone >= totalFrames) {
          lastLogMs = now;
          const pct = ((totalDone / totalFrames) * 100).toFixed(1);
          const sec = ((now - tStart) / 1000).toFixed(1);
          const fpsEff = (totalDone / Math.max(0.1, (now - tStart) / 1000)).toFixed(1);
          const eta = ((totalFrames - totalDone) / Math.max(0.1, totalDone / ((now - tStart) / 1000))).toFixed(0);
          console.log(`视频进度: ${totalDone}/${totalFrames} (${pct}%) | 速度 ${fpsEff} fps | 已耗时 ${sec}s | 预计剩余 ${eta}s`);
        }
      };

      const tasks = [];
      for (let w = 0; w < actualWorkers; w++) {
        const f0 = startFrame + Math.floor((totalFrames * w) / actualWorkers);
        const f1 = startFrame + Math.floor((totalFrames * (w + 1)) / actualWorkers);
        if (f1 <= f0) continue;
        const cp = path.join(WORK_DIR, `${tag}_chunk_${w}.mp4`);
        chunkPaths.push(cp);
        tasks.push(renderVideoChunk(port, w + 1, f0, f1, cp, onProgress));
      }

      await Promise.all(tasks);
    }

    // 4. 零重编码极速拼接视频分片 + 封装预混音轨
    if (chunkPaths.length === 1) {
      execFileSync(
        'ffmpeg',
        [
          '-y', '-hide_banner', '-loglevel', 'warning',
          '-i', chunkPaths[0],
          '-i', audioOnlyPath,
          '-map', '0:v:0', '-map', '1:a:0',
          '-c:v', 'copy', '-c:a', 'copy',
          '-shortest', '-movflags', '+faststart',
          finalOutPath,
        ],
        { stdio: 'inherit' }
      );
    } else {
      const lines = chunkPaths.map((p) => `file '${p.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`);
      fs.writeFileSync(concatListPath, lines.join('\n') + '\n', 'utf8');
      execFileSync(
        'ffmpeg',
        [
          '-y', '-hide_banner', '-loglevel', 'warning',
          '-f', 'concat', '-safe', '0', '-i', concatListPath,
          '-i', audioOnlyPath,
          '-map', '0:v:0', '-map', '1:a:0',
          '-c:v', 'copy', '-c:a', 'copy',
          '-shortest', '-movflags', '+faststart',
          finalOutPath,
        ],
        { stdio: 'inherit' }
      );
    }

    succeeded = true;
    const mb = (fs.statSync(finalOutPath).size / (1024 * 1024)).toFixed(2);
    const elapsed = ((Date.now() - tStart) / 1000).toFixed(1);
    console.log(`\n成片导出成功！\n文件: ${finalOutPath} (${mb} MB, 总耗时 ${elapsed}s)`);
  } finally {
    server.close();
    if (succeeded || !RESUME) {
      for (const cp of chunkPaths) {
        try { if (fs.existsSync(cp)) fs.unlinkSync(cp); } catch (_) {}
      }
      try { if (fs.existsSync(concatListPath)) fs.unlinkSync(concatListPath); } catch (_) {}
      try { if (fs.existsSync(audioOnlyPath)) fs.unlinkSync(audioOnlyPath); } catch (_) {}
    }
  }
}

main().catch((err) => {
  console.error('导出视频失败:', err);
  process.exit(1);
});
