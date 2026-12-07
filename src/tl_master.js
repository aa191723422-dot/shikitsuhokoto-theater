// src/tl_master.js — 《妖狐淫刀 · 淫神·四季津穗琴》全五幕终极电影整合版 V6.0 (706.10s · 11分46秒 · 真16:9满屏 · 0伤害数字 · 全程零穿模 · 爆种后全程雪華繚乱)
// 无缝贯通：
//   [Act 1+2] 0.00   - 211.60s (211.60s) 序章全实演 · 正常入社→精神污染→拉入异空间→暗影Boss三段次元闪现、原版Map109台词与天姬重铸
//   [Act 3]   211.60 - 420.10s (208.50s) 鏖战恶神 · 火球与金乌朝向精修、高空零穿墙全景、Boss POV金乌破右风×美铃跃至身后穿缺口
//   [Act 4]   420.10 - 514.10s (94.00s)  金乌焚羽 · 活命的晓光全景防穿大门修复、顶栏淫气净除归0与青金觉醒无缝交棒
//   [Act 5]   514.10 - 706.10s (192.00s) 青金爆种 V6.0 史诗加长版 · 11.60s起全程《雪華繚乱》一燃到底 → 六连魔矛极限弹反×全同伴羁绊瞬闪×双影12连乱舞 → 蓄力对波拉距 → 12秒慢镜巨炮 → 0.32s真空 → 最高潮一闪斩神！
// 重点处理：
//   1. 各子幕独立快照与状态隔离，绝不互相污染 MV.TL；
//   2. 强制全局真 16:9 满屏 (letterbox=0.0) 与零伤害跳字 (floatTexts=[])；
//   3. 跨幕音画零断层精修：
//      - 211.60s：Act 1+2 尾美铃掠回中轴起跑位精确一镜衔接 Act 3 0.00s；
//      - 420.10s：Act 3 尾零压暗一像素不差衔接 Act 4 0.00s；
//      - 502.15s：Act 4 尾曲 wen_kamuy (off 31.8) 与 Act 5 首段 (0.00-11.58s) 合并为单条 23.53s 无间断长轨，525.70s 青金爆种瞬间严丝合缝炸响《雪華繚乱》贯穿终局！
(function () {
  const MV = (window.MV = window.MV || {});
  const U = MV.U;

  MV.buildMasterTimeline = function () {
    // 1. 依次构建四段已定稿/升级后的子幕时间轴，并立即快照其 evalState 与资源表
    const segSpecs = [
      {
        key: 'act12',
        tag: '第一+二幕',
        offset: 0.0,
        dur: 211.60,
        useRealT: false,
        build: () => {
          MV.buildFullTimeline();
          const base = MV.TL;
          return {
            evalState: MV.evalState,
            shots: base.shots.slice(),
            dialogues: base.dialogues.slice(),
            sfx: base.sfx.slice(),
            music: base.music.slice(),
            ripples: base.ripples.slice(),
            dustBursts: base.dustBursts.slice(),
          };
        },
      },
      {
        key: 'act3',
        tag: '第三幕',
        offset: 211.60,
        dur: 208.50,
        useRealT: false,
        build: () => {
          const tl = MV.buildAct3Timeline();
          return {
            evalState: tl.evalState,
            shots: tl.shots.slice(),
            dialogues: tl.dialogues.slice(),
            sfx: tl.sfx.slice(),
            music: tl.music.slice(),
            ripples: tl.ripples.slice(),
            dustBursts: tl.dustBursts.slice(),
          };
        },
      },
      {
        key: 'act4',
        tag: '第四幕',
        offset: 420.10,
        dur: 94.00,
        useRealT: false,
        build: () => {
          const tl = MV.buildAct4Timeline();
          return {
            evalState: tl.evalState,
            shots: tl.shots.slice(),
            dialogues: tl.dialogues.slice(),
            sfx: tl.sfx.slice(),
            music: tl.music.slice(),
            ripples: tl.ripples.slice(),
            dustBursts: tl.dustBursts.slice(),
          };
        },
      },
      {
        key: 'act5',
        tag: '第五幕',
        offset: 514.10,
        dur: 192.00,
        useRealT: true,
        build: () => {
          const tl = MV.buildAct5Timeline();
          return {
            evalState: tl.evalState,
            shots: tl.shots.slice(),
            dialogues: tl.dialogues.slice(),
            sfx: tl.sfx.slice(),
            music: tl.music.slice(),
            ripples: tl.ripples.slice(),
            dustBursts: tl.dustBursts.slice(),
          };
        },
      },
    ];

    const segs = segSpecs.map((spec) => {
      const snap = spec.build();
      return { ...spec, ...snap };
    });

    const totalDur = segs[segs.length - 1].offset + segs[segs.length - 1].dur; // 706.10s

    const TL = {
      duration: totalDur,
      shots: [],
      dialogues: [],
      sfx: [],
      music: [],
      ripples: [],
      dustBursts: [],
      tracks: {},
    };

    // 2. 统一全局时间偏移并执行跨幕音轨无缝融合
    for (let sIdx = 0; sIdx < segs.length; sIdx++) {
      const seg = segs[sIdx];
      const off = seg.offset;
      const maxLocal = seg.dur;

      // 分镜表
      for (const sh of seg.shots) {
        if (sh.t0 >= maxLocal) continue;
        TL.shots.push({
          ...sh,
          id: `${sh.id}`,
          t0: off + sh.t0,
          t1: off + Math.min(sh.t1, maxLocal),
          label: `[${seg.tag}] ${sh.label}`,
        });
      }

      // 字幕与对话（按偏移裁剪至段内，防跨幕残留）
      for (const d of seg.dialogues) {
        if (d.t0 >= maxLocal) continue;
        TL.dialogues.push({
          ...d,
          t0: off + d.t0,
          t1: off + Math.min(d.t1, maxLocal),
        });
      }

      // 音效（严守段界，避免 Act1+2 尾超过 211.6s 串音，亦避免 Act4 尾串入 Act5）
      for (const fx of seg.sfx) {
        if (fx.t >= maxLocal) continue;
        const item = { ...fx, t: off + fx.t };
        // 若音效延续超出 Act4 尾进入 Act5 0.00s，留自然尾韵但限制不溢过长
        if (seg.key === 'act12' && fx.t > maxLocal - 1.5 && (!item.maxDur || item.maxDur > 2.2)) {
          item.maxDur = Math.max(0.5, maxLocal - fx.t + 0.35);
        }
        TL.sfx.push(item);
      }

      // 地面水波纹与屋梁落灰
      for (const rp of seg.ripples) {
        if (rp.t >= maxLocal) continue;
        TL.ripples.push({ ...rp, t: off + rp.t });
      }
      for (const db of seg.dustBursts) {
        if (db.t >= maxLocal) continue;
        TL.dustBursts.push({ ...db, t: off + db.t });
      }

      // 配乐轨道智能无缝拼接
      for (let mIdx = 0; mIdx < seg.music.length; mIdx++) {
        const m = { ...seg.music[mIdx] };

        // 衔接点①：Act 1+2 尾曲 akatsuki (t0=164.0) 精准柔收于 211.90s，丝滑交接 Act 3《雪華繚乱》首拍 (211.60s)
        if (seg.key === 'act12' && m.src.indexOf('akatsuki') >= 0) {
          m.dur = 47.90;
          m.fadeOut = 0.72;
        }

        // 衔接点③：Act 4 尾曲 wen_kamuy (82.05s, off=31.8) 与 Act 5 首段 wen_kamuy (0.00-8.30s) 合并为单条 20.25s 无间断长轨！
        // 在 522.40s 干脆收尾，严丝合缝交棒 522.42s（Act 5 8.32s 青金爆种炸开瞬间）单条完整不切歌《雪華繚乱》贯穿至终局！
        if (seg.key === 'act4' && m.src.indexOf('wen_kamuy') >= 0) {
          TL.music.push({
            src: m.src,
            t0: off + m.t0,      // 502.15s
            off: m.off || 31.8,  // 从 31.8s 连续播放至 52.05s，丝滑铺完金乌觉醒对峙与触手反扑！
            dur: 20.25,          // 502.15 -> 522.40s（零叠音交棒 522.42s 单条无间断《雪華繚乱》！）
            vol: 0.67,
            fadeIn: m.fadeIn || 0.12,
            fadeOut: 0.20,
          });
          continue;
        }
        if (seg.key === 'act5' && mIdx === 0 && m.src.indexOf('wen_kamuy') >= 0) {
          continue;
        }

        TL.music.push({
          ...m,
          t0: off + m.t0,
        });
      }
    }

    // 按时间排序保障 AudioEngine / OverlayRenderer 线性扫描安全
    TL.sfx.sort((a, b) => a.t - b.t);
    TL.music.sort((a, b) => a.t0 - b.t0);
    TL.ripples.sort((a, b) => a.t - b.t);
    TL.dustBursts.sort((a, b) => a.t - b.t);

    // 3. 全局无状态逐帧导演求值器（隔离上下文 + 跨幕零闪烁平滑衔接）
    TL.evalState = function (t) {
      const globalT = U.clamp(t, 0, totalDur);
      let seg = segs[segs.length - 1];
      for (let i = 0; i < segs.length; i++) {
        if (globalT < segs[i].offset + segs[i].dur || i === segs.length - 1) {
          seg = segs[i];
          break;
        }
      }
      const localT = U.clamp(globalT - seg.offset, 0, seg.dur);
      const st = seg.evalState(localT);

      // 统一将状态时间戳、浮动盖章伤害数字和后期时间映射至全局坐标系，
      // 保证 gl3d.js (ripples/dustBursts) 与 overlay.js (dialogues/floatTexts) 100% 精准同步！
      const outT = seg.offset + (seg.useRealT ? localT : (st.t !== undefined ? st.t : localT));
      const outPost = st.post ? { ...st.post, t: seg.offset + localT, letterbox: 0.0 } : undefined;

      return {
        ...st,
        t: outT,
        letterbox: 0.0,
        floatTexts: [],
        post: outPost,
      };
    };

    TL.shotAt = function (t) {
      for (const s of TL.shots) {
        if (t >= s.t0 && t < s.t1) return s;
      }
      return TL.shots[TL.shots.length - 1];
    };

    MV.TL = TL;
    MV.evalState = TL.evalState;
    return TL;
  };
})();
