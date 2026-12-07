// src/tl_complete.js — 《妖狐淫刀 · 淫神·四季津穗琴》完整全七幕一镜到底连播总时间轴（17分34.8秒 / 1054.80s）
// 无缝贯通：
//   [Part 1]   0.00 - 706.10s   第一至五幕 Master（暗殿初遇 → 天姬重铸 → 鏖战恶神 → 金乌焚羽 → 青金爆种斩神）
//   [Part 2] 706.10 - 815.30s   第六幕（虚无崩域、断桥沉坠与业叶破界相救，无缝承接第五幕末帧）
//   [Part 3] 815.30 - 1054.80s  第七幕（原创手书 ED《归途 · 大灵树下》× 一镜到底回到最初的家 × 致敬 Colorjerry）
(function () {
  const MV = (window.MV = window.MV || {});

  MV.buildCompleteMovieTimeline = function () {
    // 保留原装 Timeline 单例引用（防止后续从 act=9/6 切换回单幕时丢失 TL.clear 方法）
    if (MV.TL && typeof MV.TL.clear === 'function' && !MV._BASE_TL) {
      MV._BASE_TL = MV.TL;
    }
    const restoreBaseTL = () => {
      if (MV._BASE_TL) MV.TL = MV._BASE_TL;
    };

    // 1. 先构建第六幕（使用带 .clear() 的原生 Timeline）并快照
    restoreBaseTL();
    const p2TL = MV.buildAct6Timeline() || MV.TL;
    const p2 = {
      offset: 0.0,
      dur: p2TL.duration, // 109.20
      evalState: p2TL.evalState || MV.evalState,
      shots: p2TL.shots.slice(),
      dialogues: (p2TL.dialogues || []).slice(),
      sfx: (p2TL.sfx || []).slice(),
      music: (p2TL.music || []).slice(),
      ripples: (p2TL.ripples || []).slice(),
      dustBursts: (p2TL.dustBursts || []).slice(),
    };

    // 2. 构建第一至五幕 Master 并快照
    restoreBaseTL();
    const p1TL = MV.buildMasterTimeline() || MV.TL;
    const p1 = {
      offset: 0.0,
      dur: p1TL.duration, // 706.10
      evalState: p1TL.evalState || MV.evalState,
      shots: p1TL.shots.slice(),
      dialogues: (p1TL.dialogues || []).slice(),
      sfx: (p1TL.sfx || []).slice(),
      music: (p1TL.music || []).slice(),
      ripples: (p1TL.ripples || []).slice(),
      dustBursts: (p1TL.dustBursts || []).slice(),
    };
    p2.offset = p1.dur; // 706.10

    // 3. 构建第七幕手书 ED 并快照
    const p3TL = MV.buildAct7Timeline() || MV.TL;
    const p3 = {
      offset: p1.dur + p2.dur, // 815.30
      dur: p3TL.duration, // 239.50
      evalState: p3TL.evalState || MV.evalState,
      shots: p3TL.shots.slice(),
      dialogues: [],
      sfx: (p3TL.sfx || []).slice(),
      music: (p3TL.music || []).slice(),
      ripples: [],
      dustBursts: [],
    };

    const totalDur = p1.dur + p2.dur + p3.dur; // 1054.80s
    const allShots = [];
    const allDialogues = [];
    const allSfx = [];
    const allMusic = [];
    const allRipples = [];
    const allDustBursts = [];

    for (const part of [p1, p2, p3]) {
      const off = part.offset;
      for (const s of part.shots) {
        allShots.push(Object.assign({}, s, { t0: s.t0 + off, t1: s.t1 + off }));
      }
      for (const d of part.dialogues) {
        allDialogues.push(Object.assign({}, d, { t0: d.t0 + off, t1: d.t1 + off }));
      }
      for (const sf of part.sfx) {
        allSfx.push(Object.assign({}, sf, { t: sf.t + off }));
      }
      for (const m of part.music) {
        allMusic.push(Object.assign({}, m, { t0: m.t0 + off }));
      }
      for (const rp of part.ripples) {
        allRipples.push(Object.assign({}, rp, { t: rp.t + off }));
      }
      for (const db of part.dustBursts) {
        allDustBursts.push(Object.assign({}, db, { t: db.t + off }));
      }
    }

    allSfx.sort((a, b) => a.t - b.t);
    allMusic.sort((a, b) => a.t0 - b.t0);
    allRipples.sort((a, b) => a.t - b.t);
    allDustBursts.sort((a, b) => a.t - b.t);

    const chapters = [
      { id: '第一·二幕', t0: 0.0,     label: '误入神殿与天姬重铸' },
      { id: '第三幕',   t0: 211.60,  label: '鏖战恶神与式神死斗' },
      { id: '第四幕',   t0: 420.10,  label: '金乌焚羽与晓光初现' },
      { id: '第五幕',   t0: 514.10,  label: '青金爆种与最终一闪' },
      { id: '第六幕',   t0: 706.10,  label: '虚无崩域与仙狐破界' },
      { id: '第七幕 ED', t0: 815.30,  label: '原创手书《归途》' },
      { id: '终章彩蛋', t0: 1016.10, label: '一镜到底回到最初的家' },
    ];

    const tl = {
      duration: totalDur,
      isCompleteMovie: true,
      act7Offset: p3.offset,
      shots: allShots,
      chapters,
      dialogues: allDialogues,
      sfx: allSfx,
      music: allMusic,
      ripples: allRipples,
      dustBursts: allDustBursts,
      tracks: {},
      shotAt(t) {
        for (let i = 0; i < allShots.length; i++) {
          if (t >= allShots[i].t0 && t < allShots[i].t1) return allShots[i];
        }
        return allShots[allShots.length - 1];
      },
      evalState(t) {
        if (t < p2.offset) {
          const st = p1.evalState(t);
          return Object.assign({}, st, { t, isAct7: false });
        }
        if (t < p3.offset) {
          const localT = t - p2.offset;
          const st = p2.evalState(localT);
          const outPost = st.post ? Object.assign({}, st.post, { t }) : st.post;
          return Object.assign({}, st, { t, post: outPost, isAct7: false });
        }
        return {
          t: t - p3.offset,
          globalT: t,
          isAct7: true,
        };
      },
    };

    MV.TL = tl;
    MV.evalState = tl.evalState;
    return tl;
  };
})();
