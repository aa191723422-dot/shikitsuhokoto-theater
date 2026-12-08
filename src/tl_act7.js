// src/tl_act7.js — 第七幕《归途 · 大灵树下》和风手书剧场版 V2（act=8，全长 239.50 秒）
// 全 16 镜与全 26 句歌词严格按 Faster-Whisper 逐字时间戳（±0.05s）精准对齐美铃独唱 Solo-1！
(function () {
  const MV = (window.MV = window.MV || {});

  MV.buildAct7Timeline = function () {
    const tl = {
      duration: 239.50,
      isAct7: true,
      shots: [],
      music: [],
      sfx: [],
    };

    // 每一镜起止时间严格锁定 Faster-Whisper 实测美铃真实开嗓与换气节点！
    tl.shots = [
      { id: 'M01', t0: 0.00,   t1: 12.90,  label: '手书启卷 · 白光散尽与天姬苏醒' },
      { id: 'M02', t0: 12.90,  t1: 26.62,  label: '掌心余温 · 醒来时师父的金光回眸与原版破界相救' },
      { id: 'M03', t0: 26.62,  t1: 40.30,  label: '西山风雪 · 握紧赤姬踏入陌生远方' },
      { id: 'M04', t0: 40.30,  t1: 54.10,  label: '童年旧字 · 仙狐神社原版委托对话与翻皱旧纸' },
      { id: 'M05', t0: 54.10,  t1: 70.60,  label: '重铸天姬 · 劈开阴云走回温暖阳光' },
      { id: 'M06', t0: 70.60,  t1: 76.96,  label: '人间灯火一 · 仙狐之社守望灯火（业叶）' },
      { id: 'M07', t0: 76.96,  t1: 84.10,  label: '人间灯火二 · 杉成洞窟原版对话与狂猿护盾（穗江津）' },
      { id: 'M08', t0: 84.10,  t1: 90.26,  label: '人间灯火三 · 古都京都原版惜别与月下唤名（凌华）' },
      { id: 'M09', t0: 90.26,  t1: 97.00,  label: '人间灯火四 · 秘绿大灵树原版聚首与勾玉清光（翠·义天）' },
      { id: 'M10', t0: 97.00,  t1: 112.40, label: '人间灯火五 · 原版终战觉醒宣言与整片人间灯火' },
      { id: 'M11', t0: 112.40, t1: 131.80, label: '间奏手书长卷 · 六人像素同行与抵达大灵树下' },
      { id: 'M12', t0: 131.80, t1: 165.40, label: '晨光四重眸光 · 抬头、惊讶、含泪闭眼与释怀一笑' },
      { id: 'M13', t0: 165.40, t1: 184.62, label: '归途奔赴 · 侧跑→越肩飞奔大灵树→站姿守候→旧纸闪回' },
      { id: 'M14', t0: 184.62, t1: 201.00, label: '我回来了 · 大灵树下全员相拥全家福' },
      { id: 'M15', t0: 201.00, t1: 217.20, label: '狐火微风 · 绘本合卷与六人笑颜印记' },
      { id: 'M16', t0: 217.20, t1: 239.50, label: '白光落幕 · 妖狐淫刀 Fin 与致敬 ColorJelly' },
    ];

    tl.music = [
      {
        src: 'asset/music/guitu_solo1.mp3',
        t0: 0.0,
        dur: 239.08,
        off: 0.0,
        vol: 1.40,
        fadeIn: 0.20,
        fadeOut: 0.65,
      },
    ];

    tl.sfx = [
      { key: 'act7_memory_chime',  t: 0.30,   vol: 0.16 },
      { key: 'act7_leaves_breeze', t: 131.60, vol: 0.24 },
      { key: 'act7_leaves_breeze', t: 165.20, vol: 0.22 },
      { key: 'act7_fin_bloom',     t: 217.20, vol: 0.32 },
    ];

    tl.shotAt = function (t) {
      for (const s of tl.shots) {
        if (t >= s.t0 && t < s.t1) return s;
      }
      return tl.shots[tl.shots.length - 1];
    };

    tl.evalState = function (t) {
      return { t, isAct7: true };
    };

    MV.TL = tl;
    MV.evalState = tl.evalState;
    return tl;
  };
})();
