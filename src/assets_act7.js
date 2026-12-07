// src/assets_act7.js — 第七幕《归途 · 大灵树下》资源加载器 + 双模 60fps 真机实录引擎
// 开箱默认直接通过 HTML5 <video> 播放轻量 60fps MP4（asset/act7/clips_video/*.mp4），无需数千碎图；
// 若已运行 `node tools/unpack_clips.cjs` 解出帧序列缓存（asset/act7/clips_60fps/），则离线渲染模式自动提速复用帧序列。
(function () {
  const MV = (window.MV = window.MV || {});
  MV.ACT7_IMG = MV.ACT7_IMG || {};
  let loadPromise = null;

  const MANIFEST = {
    // 1. 6 位原版角色像素行走图（向左行走 3 帧 + 向右守候站立 1 帧）与清理后的大灵树
    hero_l0: 'asset/act7/sprites/hero_left_0.png',
    hero_l1: 'asset/act7/sprites/hero_left_1.png',
    hero_l2: 'asset/act7/sprites/hero_left_2.png',
    hero_r1: 'asset/act7/sprites/hero_right_1.png',

    nariha_l0: 'asset/act7/sprites/nariha_left_0.png',
    nariha_l1: 'asset/act7/sprites/nariha_left_1.png',
    nariha_l2: 'asset/act7/sprites/nariha_left_2.png',
    nariha_r1: 'asset/act7/sprites/nariha_right_1.png',

    zuietsu_l0: 'asset/act7/sprites/zuietsu_left_0.png',
    zuietsu_l1: 'asset/act7/sprites/zuietsu_left_1.png',
    zuietsu_l2: 'asset/act7/sprites/zuietsu_left_2.png',
    zuietsu_r1: 'asset/act7/sprites/zuietsu_right_1.png',

    renka_l0: 'asset/act7/sprites/renka_left_0.png',
    renka_l1: 'asset/act7/sprites/renka_left_1.png',
    renka_l2: 'asset/act7/sprites/renka_left_2.png',
    renka_r1: 'asset/act7/sprites/renka_right_1.png',

    giten_l0: 'asset/act7/sprites/giten_left_0.png',
    giten_l1: 'asset/act7/sprites/giten_left_1.png',
    giten_l2: 'asset/act7/sprites/giten_left_2.png',
    giten_r1: 'asset/act7/sprites/giten_right_1.png',

    sui_l0: 'asset/act7/sprites/sui_left_0.png',
    sui_l1: 'asset/act7/sprites/sui_left_1.png',
    sui_l2: 'asset/act7/sprites/sui_left_2.png',
    sui_r1: 'asset/act7/sprites/sui_right_1.png',

    great_tree: 'asset/act7/sprites/great_tree_clean.png',

    // 2. 8 张和风手书剧场版原画（含 GPT-Image-2.6 2560x1440 重绘 + 终章最初的家木台相框）
    sh_01_wake: 'asset/act7/shoushu/sh_01_wake.jpg',
    sh_02_snow: 'asset/act7/shoushu/sh_02_snow.jpg',
    sh_03_scroll: 'asset/act7/shoushu/sh_03_scroll.jpg',
    sh_04_tenhime: 'asset/act7/shoushu/sh_04_tenhime.jpg',
    sh_04_boss_duel: 'asset/act7/shoushu/sh_04_boss_duel.jpg',
    sh_05_zuietsu: 'asset/act7/shoushu/sh_05_zuietsu.jpg',
    sh_06_renka: 'asset/act7/shoushu/sh_06_renka.jpg',
    sh_07_forest: 'asset/act7/shoushu/sh_07_forest.jpg',
    sh_08_home_desk: 'asset/act7/shoushu/sh_08_home_desk.jpg',

    // 3. 8 张大结局重逢与全家福 2.5K 高清 CG（视觉无损 JPEG 兼顾极速首屏加载）
    cg_face_01: 'asset/act7/cgs/cg_face_01_lookup.jpg',
    cg_face_02: 'asset/act7/cgs/cg_face_02_surprise.jpg',
    cg_face_03: 'asset/act7/cgs/cg_face_03_closeeyes.jpg',
    cg_face_04: 'asset/act7/cgs/cg_face_04_smile.jpg',
    cg_run_01: 'asset/act7/cgs/cg_run_01.jpg',
    cg_run_02: 'asset/act7/cgs/cg_run_02.jpg',
    cg_run_03: 'asset/act7/cgs/cg_run_03.jpg',
    cg_family: 'asset/act7/cgs/cg_family_hug.jpg',

    // 4. 原版游戏精选透明立绘、神器道具、官方回想画面
    orig_face_hero: 'asset/act7/orig/face_hero.png',
    orig_face_hero_happy: 'asset/act7/orig/face_hero_happy.png',
    orig_face_nariha: 'asset/act7/orig/face_nariha.png',
    orig_face_nariha_2: 'asset/act7/orig/face_nariha_2.png',
    orig_face_zuietsu: 'asset/act7/orig/face_zuietsu.png',
    orig_face_renka: 'asset/act7/orig/face_renka_smile.png',
    orig_face_renka_blush: 'asset/act7/orig/face_renka_blush.png',
    orig_face_giten: 'asset/act7/orig/face_giten_smile.png',
    orig_face_sui: 'asset/act7/orig/face_sui_smile.png',

    orig_full_nariha: 'asset/act7/orig/full_nariha.png',
    orig_full_zuietsu: 'asset/act7/orig/full_zuietsu.png',
    orig_full_giten: 'asset/act7/orig/full_giten.png',

    orig_prop_akahime: 'asset/act7/orig/prop_akahime.png',
    orig_prop_tenhime: 'asset/act7/orig/prop_tenhime.png',
    orig_prop_magatama: 'asset/act7/orig/prop_magatama.png',
    orig_prop_mirror: 'asset/act7/orig/prop_mirror.png',

    orig_mem_01: 'asset/act7/orig/mem_01_shrine.png',
    orig_mem_02: 'asset/act7/orig/mem_02_tree.png',
    orig_mem_03: 'asset/act7/orig/mem_03_forest.png',
    orig_mem_04: 'asset/act7/orig/mem_04_kyoto.png',
    orig_mem_05: 'asset/act7/orig/mem_05_domain.png',
    orig_bg_mountains: 'asset/act7/orig/bg_mountains.png',
  };

  // 7 段 100% 真原版游戏 60fps 含中文对话长镜头实录元数据
  MV.ACT7_CLIP_META = {
    clip_01_rescue:       { dir: 'asset/act7/clips_60fps/clip_01_rescue',       video: 'asset/act7/clips_video/clip_01_rescue.mp4',       fps: 60, count: 900, showT0: 14.20, showT1: 27.30 },
    clip_02_shrine_dlg:   { dir: 'asset/act7/clips_60fps/clip_02_shrine_dlg',   video: 'asset/act7/clips_video/clip_02_shrine_dlg.mp4',   fps: 60, count: 960, showT0: 40.30, showT1: 54.80 },
    clip_03_shrine_watch: { dir: 'asset/act7/clips_60fps/clip_03_shrine_watch', video: 'asset/act7/clips_video/clip_03_shrine_watch.mp4', fps: 60, count: 600, showT0: 70.10, showT1: 77.60 },
    clip_04_cave_dlg:     { dir: 'asset/act7/clips_60fps/clip_04_cave_dlg',     video: 'asset/act7/clips_video/clip_04_cave_dlg.mp4',     fps: 60, count: 690, showT0: 76.50, showT1: 84.70 },
    clip_05_kyoto_dlg:    { dir: 'asset/act7/clips_60fps/clip_05_kyoto_dlg',    video: 'asset/act7/clips_video/clip_05_kyoto_dlg.mp4',    fps: 60, count: 633, showT0: 83.60, showT1: 90.90 },
    clip_06_forest_dlg:   { dir: 'asset/act7/clips_60fps/clip_06_forest_dlg',   video: 'asset/act7/clips_video/clip_06_forest_dlg.mp4',   fps: 60, count: 660, showT0: 89.80, showT1: 97.60 },
    clip_07_finale_dlg:   { dir: 'asset/act7/clips_60fps/clip_07_finale_dlg',   video: 'asset/act7/clips_video/clip_07_finale_dlg.mp4',   fps: 60, count: 720, showT0: 96.50, showT1: 105.00 },
  };

  let useFrameSequence = false;
  let isTimelinePlaying = false;
  const clipFrameCache = new Map();
  const clipActiveFrame = {};
  const clipVideos = {};
  const MAX_CACHE = 48;

  function pad4(n) {
    return String(n).padStart(4, '0');
  }

  function loadClipFrameImg(url) {
    if (clipFrameCache.has(url)) {
      const v = clipFrameCache.get(url);
      clipFrameCache.delete(url);
      clipFrameCache.set(url, v);
      return Promise.resolve(v);
    }
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        clipFrameCache.set(url, img);
        if (clipFrameCache.size > MAX_CACHE) {
          const oldest = clipFrameCache.keys().next().value;
          clipFrameCache.delete(oldest);
        }
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }

  function ensureClipVideo(key) {
    if (clipVideos[key]) return clipVideos[key];
    const meta = MV.ACT7_CLIP_META[key];
    if (!meta || !meta.video) return null;
    const vid = document.createElement('video');
    vid.src = meta.video;
    vid.muted = true;
    vid.playsInline = true;
    vid.preload = 'auto';
    vid.crossOrigin = 'anonymous';
    vid.load();
    clipVideos[key] = vid;
    return vid;
  }

  function seekVideoExact(vid, targetSec) {
    return new Promise((resolve) => {
      if (!vid) return resolve(null);
      const clamped = Math.max(0, Math.min(Math.max(0, (vid.duration || 30) - 0.02), targetSec));
      const waitReady = () => {
        if (Math.abs(vid.currentTime - clamped) < 0.008 && vid.readyState >= 2) {
          return resolve(vid);
        }
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          vid.removeEventListener('seeked', done);
          resolve(vid);
        };
        vid.addEventListener('seeked', done, { once: true });
        setTimeout(done, 450);
        try {
          vid.pause();
          vid.currentTime = clamped;
        } catch (_) {
          done();
        }
      };
      if (vid.readyState >= 1) {
        waitReady();
      } else {
        const onMeta = () => {
          vid.removeEventListener('loadedmetadata', onMeta);
          waitReady();
        };
        vid.addEventListener('loadedmetadata', onMeta, { once: true });
        setTimeout(waitReady, 800);
      }
    });
  }

  MV.setAct7ClipsPlaying = function (playing) {
    isTimelinePlaying = !!playing;
    if (!isTimelinePlaying) {
      for (const vid of Object.values(clipVideos)) {
        try { vid.pause(); } catch (_) {}
      }
    }
  };

  // 离线无头渲染时精准定位当前时间点活跃的实录帧（兼容帧序列与 MP4 视频双模）
  MV.prepareAct7Frame = async function (t) {
    const tasks = [];
    for (const [key, meta] of Object.entries(MV.ACT7_CLIP_META)) {
      if (t >= meta.showT0 - 0.15 && t <= meta.showT1 + 0.15) {
        const localT = Math.max(0, t - meta.showT0);
        if (useFrameSequence) {
          const fi = Math.min(meta.count - 1, Math.max(0, Math.floor(localT * meta.fps)));
          const url = `${meta.dir}/f_${pad4(fi)}.jpg`;
          tasks.push(
            loadClipFrameImg(url).then((img) => {
              if (img) clipActiveFrame[key] = img;
            })
          );
        } else {
          const vid = ensureClipVideo(key);
          tasks.push(seekVideoExact(vid, localT));
        }
      }
    }
    if (tasks.length > 0) {
      await Promise.all(tasks);
    }
  };

  // 实时浏览器播放同步获取当前实录画面
  MV.getAct7ClipFrame = function (key, t) {
    const meta = MV.ACT7_CLIP_META[key];
    if (!meta) return null;
    const maxSec = (meta.count - 1) / Math.max(1, meta.fps);
    const localT = Math.min(maxSec, Math.max(0, t - meta.showT0));

    if (useFrameSequence) {
      const fi = Math.min(meta.count - 1, Math.max(0, Math.floor(localT * meta.fps)));
      const url = `${meta.dir}/f_${pad4(fi)}.jpg`;
      if (clipFrameCache.has(url)) return clipFrameCache.get(url);
      loadClipFrameImg(url).then((img) => {
        if (img) clipActiveFrame[key] = img;
      });
      return clipActiveFrame[key] || null;
    }

    const vid = ensureClipVideo(key);
    if (!vid) return null;
    if (vid.readyState >= 1) {
      if (isTimelinePlaying) {
        if (Math.abs(vid.currentTime - localT) > 0.22) {
          try { vid.currentTime = localT; } catch (_) {}
        }
        if (vid.paused && localT < maxSec - 0.05) {
          vid.play().catch(() => {});
        }
      } else {
        if (!vid.paused) vid.pause();
        if (Math.abs(vid.currentTime - localT) > 0.04) {
          try { vid.currentTime = localT; } catch (_) {}
        }
      }
    }
    return vid.readyState >= 2 ? vid : null;
  };

  function loadOne(key, src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        MV.ACT7_IMG[key] = img;
        resolve(img);
      };
      img.onerror = () => {
        console.warn('[Act7] Missing optional image:', src);
        resolve(null);
      };
      img.src = src;
    });
  }

  MV.loadAct7Assets = function () {
    if (loadPromise) return loadPromise;
    const isRender = new URLSearchParams(window.location.search).get('render') === '1';
    loadPromise = Promise.all(
      Object.entries(MANIFEST).map(([k, src]) => loadOne(k, src))
    ).then(() => {
      // 普通浏览器直播零 404 直接使用内置轻量 60fps MP4；离线渲染模式下探测是否存在 unpack 后的高速帧缓存
      if (!isRender) {
        useFrameSequence = false;
        for (const key of Object.keys(MV.ACT7_CLIP_META)) {
          ensureClipVideo(key);
        }
        return MV.ACT7_IMG;
      }
      return fetch('asset/act7/clips_60fps/manifest.json')
        .then((r) => (r.ok ? r.json() : null))
        .then((m) => {
          if (m) {
            useFrameSequence = true;
            for (const [k, info] of Object.entries(m)) {
              if (MV.ACT7_CLIP_META[k] && info.count) {
                MV.ACT7_CLIP_META[k].count = info.count;
                if (info.fps) MV.ACT7_CLIP_META[k].fps = info.fps;
              }
            }
          } else {
            useFrameSequence = false;
            for (const key of Object.keys(MV.ACT7_CLIP_META)) {
              ensureClipVideo(key);
            }
          }
          return MV.ACT7_IMG;
        })
        .catch(() => {
          useFrameSequence = false;
          for (const key of Object.keys(MV.ACT7_CLIP_META)) {
            ensureClipVideo(key);
          }
          return MV.ACT7_IMG;
        });
    });
    return loadPromise;
  };
})();
