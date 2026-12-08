// src/main.js — 完整全七幕影院级浏览器播放器 + 无头 Chrome 逐帧导出接口
(function () {
  const MV = (window.MV = window.MV || {});

  const params = new URLSearchParams(window.location.search);
  const RENDER_MODE = params.get('render') === '1';
  const OUT_W = parseInt(params.get('w') || '1920', 10);
  const OUT_H = parseInt(params.get('h') || '1080', 10);
  const SHOW_HUD_INIT = params.get('hud') === '1';
  const rawActParam = params.get('act');
  // 浏览器直接打开默认播放全七幕完整剧场版（act=9）；无头渲染传 --act=6/7/8 保持 100% 兼容
  let currentAct = rawActParam === 'all' ? 6 : (rawActParam !== null ? parseInt(rawActParam, 10) : 9);

  const ACT_META = {
    9: {
      title: '妖狐淫刀 · 淫神·四季津穗琴（全七幕完整剧场版）',
      sub: '17分35秒原生60fps一镜到底 · WebGL2伪3D终极神战 × 虚无崩域破晓 × 原创手书ED《归途 · 大灵树下》',
      build: () => MV.buildCompleteMovieTimeline(),
    },
    6: {
      title: '第一至五幕合集 · 淫神·四季津穗琴',
      sub: '11分46秒真16:9满屏 · 宏伟朱红神殿 × 《雪華繚乱》史诗终战 × 六连弹反与终极一闪斩神',
      build: () => MV.buildMasterTimeline(),
    },
    0: {
      title: '第一+二幕 · 深渊降临与天姬重铸',
      sub: '序章全实演 · 三大真3D舞台全伏笔与神刀重铸（3分32秒）',
      build: () => MV.buildFullTimeline(),
    },
    1: {
      title: '第一幕 · 暗殿孤行与巨神现身',
      sub: '伪 3D 暗殿序章演出（72.5 秒）',
      build: () => MV.buildAct1Timeline(),
    },
    2: {
      title: '第二幕 · 绝对压制与双宝觉醒',
      sub: '含原作四大伏笔与双线交叉剪辑（85.5 秒）',
      build: () => MV.buildAct2Timeline(),
    },
    3: {
      title: '第三幕 · 鏖战恶神与焰剑仙舞',
      sub: '高空俯冲、式神联手与惨烈暗算（3分28秒）',
      build: () => MV.buildAct3Timeline(),
    },
    4: {
      title: '第四幕 · 金乌焚羽与活命晓光',
      sub: '孤鸟挡浪、日轮净除与尾羽融刀青金觉醒（1分34秒）',
      build: () => MV.buildAct4Timeline(),
    },
    5: {
      title: '第五幕 · 青金爆种史诗终战',
      sub: '六连魔矛弹反、双影躲雷乱舞与最终一闪斩神（3分12秒）',
      build: () => MV.buildAct5Timeline(),
    },
    7: {
      title: '第六幕 · 虚无崩域与仙狐破界',
      sub: '神殿崩塌、断桥沉坠、业叶破界相救与纯白余韵（1分49秒）',
      build: () => MV.buildAct6Timeline(),
    },
    8: {
      title: '第七幕 · 原创手书 ED《归途 · 大灵树下》',
      sub: '原版60fps实录 × GPT-2.6 2.5K水彩原画 × 一镜到底回到最初的家 × 致敬 ColorJelly（4分00秒）',
      build: () => MV.buildAct7Timeline(),
    },
  };

  let glCanvas, ovCanvas, compCanvas, compCtx;
  let glRenderer, postProc, ovRenderer, audioEng;
  let playing = false;
  let curTime = 0;
  let lastPerf = 0;
  let debugHUD = SHOW_HUD_INIT;
  let uiHidden = RENDER_MODE;
  let lastMouseMove = 0;

  function formatTime(s) {
    const m = Math.floor(s / 60);
    const sec = (s % 60).toFixed(2).padStart(5, '0');
    return `${m}:${sec}`;
  }

  function isAct7At(t) {
    if (!MV.TL) return false;
    if (MV.TL.isAct7) return true;
    if (MV.TL.isCompleteMovie && t >= MV.TL.act7Offset) return true;
    return false;
  }

  function renderAt(t) {
    curTime = Math.max(0, Math.min(MV.TL.duration, t));
    if (isAct7At(curTime) && typeof MV.renderAct7 === 'function') {
      const localT = MV.TL.isCompleteMovie ? (curTime - MV.TL.act7Offset) : curTime;
      if (glCanvas && glCanvas.style.visibility !== 'hidden') {
        glCanvas.style.visibility = 'hidden';
      }
      const state = { t: localT, globalT: curTime, isAct7: true };
      MV.renderAct7(ovCanvas, state, debugHUD);
      if (!RENDER_MODE) updateControlsUI(curTime);
      return state;
    }

    if (glCanvas && glCanvas.style.visibility === 'hidden') {
      glCanvas.style.visibility = 'visible';
    }
    const state = MV.evalState(curTime);
    glRenderer.render(state);
    postProc.render(glRenderer.colorTex, glRenderer.emissiveTex, glCanvas.width, glCanvas.height, state.post);
    ovRenderer.render(state, debugHUD);

    if (!RENDER_MODE) updateControlsUI(curTime);
    return state;
  }

  MV.exportFrame = async function (t, fmt, quality) {
    if (isAct7At(t) && typeof MV.prepareAct7Frame === 'function') {
      const localT = MV.TL.isCompleteMovie ? (t - MV.TL.act7Offset) : t;
      await MV.prepareAct7Frame(localT);
    }
    renderAt(t);
    compCtx.clearRect(0, 0, compCanvas.width, compCanvas.height);
    if (!isAct7At(t)) {
      compCtx.drawImage(glCanvas, 0, 0, compCanvas.width, compCanvas.height);
    }
    compCtx.drawImage(ovCanvas, 0, 0, compCanvas.width, compCanvas.height);
    if (fmt === 'png') return compCanvas.toDataURL('image/png');
    return compCanvas.toDataURL('image/jpeg', quality || 0.94);
  };

  MV.renderAt = renderAt;
  MV.getMeta = function () {
    return {
      act: currentAct,
      duration: MV.TL.duration,
      sfx: MV.TL.sfx,
      music: MV.TL.music,
      shots: MV.TL.shots,
    };
  };

  let elPlayBtn, elSeek, elTime, elShot, elMuteBtn, elVolSlider, elFullBtn, elControls, elStartOverlay;
  let elStartH1, elStartP, elShotJumps;

  function updateControlsUI(t) {
    if (!elSeek) return;
    elSeek.value = String(t);
    const shot = MV.TL.shotAt(t);
    elTime.textContent = `${formatTime(t)} / ${formatTime(MV.TL.duration)}`;
    elShot.textContent = shot ? `[${shot.id}] ${shot.label}` : '';
    elPlayBtn.textContent = playing ? '暂停 (Space)' : '播放 (Space)';
  }

  async function loadAct(actNum, autoPlay) {
    if (!ACT_META[actNum]) actNum = 9;
    pausePlay();
    currentAct = actNum;
    if (MV.TL && typeof MV.TL.clear === 'function' && !MV._BASE_TL) {
      MV._BASE_TL = MV.TL;
    }
    if (MV._BASE_TL) MV.TL = MV._BASE_TL;
    if ((actNum === 8 || actNum === 9) && typeof MV.loadAct7Assets === 'function') {
      await MV.loadAct7Assets();
    }
    ACT_META[actNum].build();

    if (audioEng) {
      audioEng.stopAll();
      await audioEng.init();
    }

    if (!RENDER_MODE) {
      if (elStartH1) elStartH1.textContent = ACT_META[actNum].title;
      if (elStartP) elStartP.textContent = ACT_META[actNum].sub;
      if (elSeek) elSeek.max = String(MV.TL.duration);
      document.querySelectorAll('.act-tab').forEach((btn) => {
        btn.classList.toggle('active', parseInt(btn.dataset.act, 10) === actNum);
      });
      if (elShotJumps) {
        elShotJumps.innerHTML = '';
        const list = MV.TL.chapters || MV.TL.shots;
        for (const s of list) {
          const btn = document.createElement('button');
          btn.className = 'shot-chip';
          btn.textContent = MV.TL.chapters
            ? `${s.id} (${formatTime(s.t0).slice(0, -3)})`
            : `${s.id} (${s.t0.toFixed(0)}s)`;
          btn.title = s.label;
          btn.addEventListener('click', () => {
            if (elStartOverlay) elStartOverlay.style.display = 'none';
            seekTo(s.t0 + 0.05);
            if (!playing) startPlay();
          });
          elShotJumps.appendChild(btn);
        }
      }
    }

    curTime = 0;
    renderAt(0.0);
    if (autoPlay) startPlay();
  }

  async function startPlay() {
    if (elStartOverlay) elStartOverlay.style.display = 'none';
    if (curTime >= MV.TL.duration - 0.05) curTime = 0;
    playing = true;
    lastPerf = performance.now();
    lastMouseMove = lastPerf;
    if (typeof MV.setAct7ClipsPlaying === 'function') MV.setAct7ClipsPlaying(true);
    await audioEng.playFrom(curTime);
    updateControlsUI(curTime);
  }

  function pausePlay() {
    playing = false;
    if (typeof MV.setAct7ClipsPlaying === 'function') MV.setAct7ClipsPlaying(false);
    if (audioEng) audioEng.stopAll();
    if (elControls && !uiHidden) elControls.classList.remove('autohide');
    updateControlsUI(curTime);
  }

  function togglePlay() {
    if (playing) pausePlay();
    else startPlay();
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  function seekTo(t) {
    curTime = Math.max(0, Math.min(MV.TL.duration, t));
    renderAt(curTime);
    if (playing) audioEng.playFrom(curTime);
  }

  function animLoop(now) {
    if (playing) {
      const dt = Math.min(0.1, (now - lastPerf) / 1000);
      lastPerf = now;
      curTime += dt;
      if (curTime >= MV.TL.duration) {
        curTime = MV.TL.duration;
        pausePlay();
      } else {
        audioEng.tick(curTime);
      }
      renderAt(curTime);

      if (!RENDER_MODE && elControls && !uiHidden) {
        if (now - lastMouseMove > 3800) {
          elControls.classList.add('autohide');
        }
      }
    }
    requestAnimationFrame(animLoop);
  }

  async function boot() {
    const statusEl = document.getElementById('loading-status');
    try {
      if (statusEl) statusEl.textContent = '正在加载原版游戏精灵、3D 神殿贴图与手书原画……';
      await MV.loadAllImages();

      glCanvas = document.getElementById('gl-canvas');
      ovCanvas = document.getElementById('ov-canvas');
      glCanvas.width = OUT_W;
      glCanvas.height = OUT_H;
      ovCanvas.width = OUT_W;
      ovCanvas.height = OUT_H;

      compCanvas = document.createElement('canvas');
      compCanvas.width = OUT_W;
      compCanvas.height = OUT_H;
      compCtx = compCanvas.getContext('2d');

      const gl = glCanvas.getContext('webgl2', {
        antialias: false,
        alpha: false,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
      if (!gl) throw new Error('WebGL2 不可用，请使用现代 Chrome / Edge / Firefox 浏览器。');

      const glW = OUT_W >= 2560 ? 1920 : 960;
      const glH = OUT_H >= 1440 ? 1080 : 540;
      glRenderer = new MV.GL3DRenderer(gl, glW, glH);
      glRenderer.uploadGameImages(MV.IMG);
      postProc = new MV.PostProcessor(gl, Math.round(glW / 2), Math.round(glH / 2));
      ovRenderer = new MV.OverlayRenderer(ovCanvas);
      audioEng = new MV.AudioEngine();

      if (!RENDER_MODE) {
        elControls = document.getElementById('controls');
        elStartOverlay = document.getElementById('start-overlay');
        elStartH1 = document.getElementById('start-title');
        elStartP = document.getElementById('start-sub');
        elPlayBtn = document.getElementById('btn-play');
        elMuteBtn = document.getElementById('btn-mute');
        elVolSlider = document.getElementById('vol-slider');
        elFullBtn = document.getElementById('btn-full');
        elSeek = document.getElementById('seek-bar');
        elTime = document.getElementById('time-label');
        elShot = document.getElementById('shot-label');
        elShotJumps = document.getElementById('shot-jumps');
      }

      await loadAct(currentAct, false);
      MV.ready = true;

      if (RENDER_MODE) {
        document.body.classList.add('render-mode');
        return;
      }

      if (statusEl) statusEl.style.display = 'none';
      if (elStartOverlay) {
        elStartOverlay.classList.add('ready');
        elStartOverlay.addEventListener('click', () => startPlay());
      }

      const wakeControls = () => {
        lastMouseMove = performance.now();
        if (elControls && !uiHidden) elControls.classList.remove('autohide');
      };
      window.addEventListener('mousemove', wakeControls);
      window.addEventListener('click', wakeControls);

      elPlayBtn.addEventListener('click', togglePlay);
      elMuteBtn.addEventListener('click', () => {
        audioEng.setMuted(!audioEng.muted);
        elMuteBtn.textContent = audioEng.muted ? '取消静音 (M)' : '静音 (M)';
      });
      if (elVolSlider) {
        elVolSlider.addEventListener('input', () => {
          audioEng.setMasterVolume(parseFloat(elVolSlider.value));
          if (audioEng.muted && parseFloat(elVolSlider.value) > 0) {
            audioEng.setMuted(false);
            elMuteBtn.textContent = '静音 (M)';
          }
        });
      }
      if (elFullBtn) {
        elFullBtn.addEventListener('click', toggleFullscreen);
      }
      elSeek.addEventListener('input', () => seekTo(parseFloat(elSeek.value)));

      document.querySelectorAll('.act-tab').forEach((btn) => {
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const a = parseInt(btn.dataset.act, 10);
          if (elStartOverlay) elStartOverlay.style.display = 'none';
          loadAct(a, true);
        });
      });

      window.addEventListener('keydown', (ev) => {
        wakeControls();
        if (ev.code === 'Space') {
          ev.preventDefault();
          togglePlay();
        } else if (ev.code === 'ArrowRight') {
          ev.preventDefault();
          seekTo(curTime + (ev.shiftKey ? 0.5 : 3.0));
        } else if (ev.code === 'ArrowLeft') {
          ev.preventDefault();
          seekTo(curTime - (ev.shiftKey ? 0.5 : 3.0));
        } else if (ev.key === 'f' || ev.key === 'F') {
          toggleFullscreen();
        } else if (ev.key === 'd' || ev.key === 'D') {
          debugHUD = !debugHUD;
          renderAt(curTime);
        } else if (ev.key === 'h' || ev.key === 'H') {
          uiHidden = !uiHidden;
          elControls.style.display = uiHidden ? 'none' : '';
        } else if (ev.key === 'm' || ev.key === 'M') {
          audioEng.setMuted(!audioEng.muted);
          elMuteBtn.textContent = audioEng.muted ? '取消静音 (M)' : '静音 (M)';
        }
      });

      requestAnimationFrame(animLoop);
    } catch (err) {
      console.error(err);
      if (statusEl) statusEl.textContent = '初始化失败：' + err.message;
      MV.error = err.message;
    }
  }

  window.addEventListener('DOMContentLoaded', boot);
})();
