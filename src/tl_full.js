// src/tl_full.js — 第一+二幕连贯全实演电影版《序章·深渊降临与天姬重铸》（212.0秒 · 14幕无缝实演 · 三大真3D舞台 · 2.5D物理动作力学）
(function () {
  const MV = (window.MV = window.MV || {});
  const U = MV.U;
  const TL = MV.TL;
  const Track = MV.Track;

  // ===================== 2.5D 物理动作与镜头生命力辅助函数 =====================
  // 自然有机呼吸手持微晃（彻底告别冰冷死板电子轨道！）
  function handheld(t, amp) {
    return {
      x: (Math.sin(t * 1.13) * 0.55 + Math.sin(t * 2.41 + 1.3) * 0.30 + Math.sin(t * 0.57) * 0.15) * amp,
      y: (Math.cos(t * 1.37 + 0.7) * 0.55 + Math.sin(t * 2.83) * 0.25 + Math.cos(t * 0.71) * 0.20) * amp * 0.72,
      roll: Math.sin(t * 0.89 + 0.4) * 0.0028 * Math.min(1.8, amp),
    };
  }

  // 角色真实步行动力学（返回行走帧索引、上下弹性步态、挤压拉伸与微倾角）
  function walkAnim(t, stepPeriod, moving) {
    if (!moving) {
      const br = Math.sin(t * 2.6);
      return {
        col: 1,
        bobY: Math.max(0, br * 0.45),
        scaleX: 1.0 - br * 0.015,
        scaleY: 1.0 + br * 0.018,
        rotZ: 0,
      };
    }
    const cyc = [0, 1, 2, 1];
    const phase = (t / stepPeriod);
    const idx = Math.floor(phase) % 4;
    const f = phase - Math.floor(phase);
    const hop = Math.sin(f * Math.PI);
    const strideSign = (Math.floor(phase) % 2 === 0) ? 1 : -1;
    return {
      col: cyc[idx],
      bobY: hop * 3.2,
      scaleX: 1.0 + (0.5 - hop) * 0.05,
      scaleY: 1.0 + (hop - 0.5) * 0.06,
      rotZ: strideSign * hop * 0.032,
    };
  }

  // 像素烟尘团辅助（落地/起跳/滑行/受击扬尘，使用原版 smoke_0..5！）
  function pushSmokeBurst(sprites, t, t0, dur, x0, z0, count, spreadX, spreadZ, scale, tint) {
    const dt = t - t0;
    if (dt < 0 || dt > dur) return;
    for (let i = 0; i < count; i++) {
      const s = i * 5.17 + t0 * 1.9;
      const delay = U.hash(s) * dur * 0.35;
      const lt = dt - delay;
      const ldur = dur * 0.65;
      if (lt <= 0 || lt >= ldur) continue;
      const u = lt / ldur;
      const fIdx = Math.min(5, Math.floor(u * 6));
      const sx = x0 + (U.hash(s + 1) - 0.5) * spreadX + (U.hash(s + 2) - 0.5) * spreadX * u * 0.7;
      const sz = z0 + (U.hash(s + 3) - 0.5) * spreadZ + u * spreadZ * 0.4;
      const sy = 2 + u * (16 + U.hash(s + 4) * 18);
      const szW = (42 + U.hash(s + 5) * 26) * (scale || 1.0) * (0.7 + u * 0.65);
      sprites.push({
        tex: 'smoke_' + fIdx,
        x: sx, y: sy, z: sz,
        w: szW, h: szW * 0.83,
        billboard: true,
        writeDepth: false,
        alpha: (1 - u) * 0.78,
        tint: tint || [0.85, 0.78, 0.88],
        ignoreFog: 0.25,
      });
    }
  }

  MV.buildFullTimeline = function () {
    MV.TL = TL;
    TL.clear();
    TL.duration = 212.0;

    // ===================== 14 大连续演出分镜表 =====================
    TL.addShot(0.0,   12.0,  'S01', '孤身踏入正常古社（清冷静谧·古门闭死·美铃回首）');
    TL.addShot(12.0,  28.0,  'S02', '精神污染渐深（幻视妖瞳闪切·空间微畸·赤姬异鸣）');
    TL.addShot(28.0,  40.3,  'S03', '认知崩塌 × 次元旋涡强行拖入淫神异空间！');
    TL.addShot(40.3,  52.0,  'S04', 'Boss 三段式次元闪现降临（撕裂虚空·逼格拉满！）');
    TL.addShot(52.0,  66.5,  'S05', '14.5秒贴地仰拍揭示神域真身（希区柯克广角·铭牌砸落）');
    TL.addShot(66.5,  74.5,  'S06', '巨神冠顶俯视交锋（暗生破釜险计）');
    TL.addShot(74.5,  88.0,  'S07', '【真3D闪回】秘绿之森大灵树：翠托付勾玉 & 同伴劝阻送行');
    TL.addShot(88.0,  99.0,  'S08', '举起勾玉尝试净化 → 被识破，持剑格挡崩碎轰飞滑行！');
    TL.addShot(99.0,  115.8, 'S09', '神格压制·精力抽离·绝望跪地与神秘温柔回音');
    TL.addShot(115.8, 132.5, 'S10', '【真3D双线一】外界月下秘绿之森：业叶登场「机会是制造出来的」');
    TL.addShot(132.5, 142.0, 'S11', '【暗殿逆转】业叶金白封咒自巨神体内轰然炸裂！');
    TL.addShot(142.0, 164.0, 'S12', '【真3D双线二】阴阳反转真相 & 加雷兹雪峰青年暗印实演');
    TL.addShot(164.0, 184.0, 'S13', '起跳解放明翠勾玉 × 真3D万写宝镜翻转十倍净世神光！');
    TL.addShot(184.0, 212.0, 'S14', '神刀天姬7帧重铸·天地一闪残影斩退·封印崩断·终战定格！');

    // ===================== 1. 全片影院级多轨音乐与 Foley 动作音效排程（含电影级 J-Cut / L-Cut 提前声引！） =====================
    // Part 1 暗殿底噪 + 原版诡谲神域曲 yomi2（73.5s 起柔淡出无缝溶入回忆！）
    TL.addMusic('asset/music/shrine_drone.mp3', 0.0, 0.0, 74.4, 0.34, 1.5, 1.1);
    TL.addMusic('asset/music/yomi2.mp3', 48.8, 0.0, 25.9, 0.62, 3.0, 1.4);
    // S07 大灵树温暖回忆：73.8s J-Cut 轻柔先声渗入，88.6s 柔淡出无缝回归暗殿！
    TL.addMusic('asset/music/kohannomura.mp3', 73.8, 0.0, 14.8, 0.62, 1.2, 1.2);
    // S08-S09 回归暗殿压制期：87.6s 暗殿底噪提前潜入，115.2s 骤然切断进入真空静默！
    TL.addMusic('asset/music/shrine_drone.mp3', 87.6, 10.0, 27.6, 0.30, 0.9, 0.14);
    TL.addMusic('asset/music/yomi2_suppress.mp3', 87.8, 3.4, 27.4, 0.70, 0.8, 0.14);
    // S10 外界月下秘绿之森：115.8s 随银铃轻柔淡入，132.9s 丝滑收尾
    TL.addMusic('asset/music/mother_wood.mp3', 115.8, 0.0, 17.2, 0.68, 1.1, 1.0);
    // S11 暗殿封印炸裂震撼桥段：135.0s 切入，142.2s 柔淡出
    TL.addMusic('asset/music/shinobi.mp3', 135.0, 0.0, 7.3, 0.62, 0.15, 1.1);
    // S12 业叶揭秘 + 加雷兹雪峰温柔回忆：141.7s 随金铃 J-Cut 提前涌入，164.4s 丝滑交接给燃曲！
    TL.addMusic('asset/music/kohannomura.mp3', 141.7, 14.0, 22.8, 0.66, 1.2, 1.1);
    // S13-S14 终极反击总爆发（164.0s -> 212.0s）：原版超燃和风史诗真乐器 akatsuki 一气呵成直冲终幕！！
    TL.addMusic('asset/music/akatsuki.mp3', 164.0, 0.0, 48.6, 0.78, 0.45, 1.6);

    // --- S01-S06 第一幕精雕 Foley & 压迫感音效 ---
    TL.addSfx(4.15, 'door_close', 0.95, 1.0);
    TL.impact(4.28, { shake: 2.3, shakeY: 1.7, freq: 16, decay: 0.42, chroma: 0.003 });
    TL.dustBurst(4.30, -180, 140, 26, 0.58);

    const stepTimes1 = [0.75, 1.60, 2.45, 3.30, 4.15, 5.55, 6.40, 7.25, 8.10, 8.95, 9.80, 10.65, 11.45];
    for (let i = 0; i < stepTimes1.length; i++) {
      TL.addSfx(stepTimes1[i], i % 2 === 0 ? 'step_wood' : 'step_wood_alt', 0.56, 0.98 + U.hash(i * 3.1) * 0.04);
    }
    TL.addSfx(6.25, 'wood_creak', 0.55, 1.0);
    TL.addSfx(12.2, 'miasma', 0.62, 1.0, 10.0);
    TL.addSfx(16.2, 'sword_rattle', 0.78, 1.0);
    // 精神污染幻视闪切音效①②③（毛骨悚然的低语+空间瞬撕）
    TL.addSfx(16.18, 'drain_whisper', 0.56, 1.18, 1.2);
    TL.addSfx(17.9, 'sword_vibe', 0.78, 1.0, 5.3);
    TL.addSfx(21.38, 'drain_whisper', 0.68, 0.92, 1.5);
    TL.addSfx(21.4, 'sword_rattle', 0.65, 1.03);
    TL.addSfx(26.18, 'act3_iaido_split', 0.52, 0.76, 0.9);
    // 32.5 - 39.6s：空间塌陷漩涡强行拖拽堕入淫神异空间！
    TL.addSfx(32.60, 'miasma_surge', 0.88, 0.86, 6.8);
    TL.addSfx(35.80, 'act5_domain_collapse', 0.78, 0.82, 3.8);
    // 40.6 / 45.2 / 50.2s：Boss 三段式次元闪现降临裂空音爆！
    TL.addSfx(40.58, 'act3_iaido_split', 0.82, 0.72, 1.2);
    TL.addSfx(45.18, 'act3_iaido_split', 0.92, 0.66, 1.3);
    TL.addSfx(50.18, 'boss_impact', 0.98, 0.84, 2.6);
    TL.addSfx(50.25, 'act3_iaido_split', 0.95, 0.62, 1.6);

    const colossusSteps = [
      [28.6, 'step_colossus_far',  0.82, 3.2, 2.2, 0.005, -860, 1.05, 48, -0.8],
      [34.4, 'step_colossus_mid',  0.94, 6.4, 4.6, 0.012, -680, 1.65, 85, -1.8],
      [40.6, 'step_colossus_near', 0.92, 7.2, 5.2, 0.015, -1080, 1.80, 90, -2.0],
      [45.2, 'step_colossus_near', 0.98, 8.8, 6.4, 0.018, -860, 2.05, 110, -2.5],
      [50.2, 'step_colossus_near', 1.00, 11.2, 8.2, 0.024, -720, 2.45, 135, -3.4],
    ];
    for (const [st, key, vol, sh, shY, ch, rz, rStr, dCnt, fk] of colossusSteps) {
      TL.addSfx(st, key, vol, 1.0);
      TL.impact(st + 0.04, { shake: sh, shakeY: shY, freq: 18, decay: 0.72, chroma: ch, fovKick: fk });
      TL.ripple(st + 0.06, 0, rz, rStr, 290);
      TL.dustBurst(st + 0.14, -900, -40, dCnt, 1.2);
    }
    // 34.8s 次元引力猛拽，美铃踉跄抵抗的木板急步声！
    TL.addSfx(34.75, 'step_wood_alt', 0.65, 1.08);
    TL.addSfx(35.15, 'step_wood', 0.58, 1.04);

    TL.addSfx(33.8, 'abyss_breath', 0.76, 1.0);
    TL.addSfx(41.8, 'abyss_breath', 0.82, 0.94);

    const hb1 = [27.2, 28.6, 31.4, 32.7, 33.8, 36.0, 37.0, 37.9, 38.7, 39.4, 42.2, 43.2, 44.1, 46.8, 47.7];
    for (let i = 0; i < hb1.length; i++) {
      const r = i / (hb1.length - 1);
      TL.heartbeat(hb1[i], U.lerp(0.38, 1.05, r));
      TL.addSfx(hb1[i], 'heartbeat', U.lerp(0.45, 0.90, r), 1.0);
    }

    TL.addSfx(52.35, 'tension_riser', 0.86, 1.0);
    TL.addSfx(63.95, 'boss_impact', 1.0, 1.0);
    TL.impact(63.95, {
      shake: 11.5, shakeY: 8.2, freq: 26, decay: 0.68, chroma: 0.024,
      flash: 0.42, flashColor: [1.0, 0.72, 0.86], invertDur: 0.055, fovKick: -4.0,
    });
    TL.flash(63.95, [1.0, 0.26, 0.54], 1.55, 0.02, 0.75);
    TL.ripple(63.95, 0, -580, 2.2, 340);
    TL.dustBurst(64.0, -820, 0, 140, 1.5);
    TL.addSfx(66.6, 'abyss_breath', 0.70, 0.88);

    // --- S07 大灵树 3D 实演回忆音效（73.9s 树叶微风 J-Cut 提前入画引出回忆！） ---
    TL.addSfx(73.95, 'forest_rustle', 0.58, 1.0);
    TL.addSfx(74.35, 'shrine_chime', 0.52, 1.12, 2.8);
    TL.addSfx(85.2, 'forest_rustle', 0.45, 1.05);

    // --- S08 举勾玉 -> 被识破 -> 持剑格挡 -> 轰飞撞地滑行！ ---
    TL.addSfx(88.6, 'step_wood', 0.68, 1.05);
    TL.addSfx(89.2, 'jade_charge', 0.72, 1.08, 3.0);
    TL.addSfx(94.65, 'miasma_surge', 0.98, 1.0);
    TL.addSfx(94.88, 'guard_brace', 0.92, 1.0);
    TL.impact(94.90, { shake: 8.5, shakeY: 5.5, freq: 24, decay: 0.75, chroma: 0.018, fovKick: -2.8 });
    TL.ripple(94.92, 0, -560, 2.2, 360);
    TL.dustBurst(94.95, -760, -40, 105, 1.35);
    // 95.9s 格挡崩碎！美铃被轰飞撞地滑行！
    TL.addSfx(95.90, 'knockback_skid', 0.98, 1.0);
    TL.impact(95.95, { shake: 10.0, shakeY: 7.2, freq: 26, decay: 0.60, chroma: 0.022, flash: 0.25, flashColor: [1.0, 0.45, 0.75] });

    // --- S09 神格压制 & 精力抽离 & 濒停心跳 ---
    TL.addSfx(99.8, 'drain_whisper', 0.72, 1.0);
    TL.addSfx(106.8, 'drain_whisper', 0.78, 0.94);
    const hb2 = [100.2, 101.6, 103.2, 104.9, 106.7, 108.6, 110.6, 112.8];
    for (let i = 0; i < hb2.length; i++) {
      const r = i / (hb2.length - 1);
      TL.heartbeat(hb2[i], U.lerp(0.55, 1.02, r));
      TL.addSfx(hb2[i], 'heartbeat', U.lerp(0.55, 0.86, r), U.lerp(0.95, 0.82, r));
    }
    TL.addSfx(112.0, 'bell_tinkle', 0.48, 1.0);

    // --- S10 外界秘绿之森双线一：0.5s 静默后银铃先声入画，业叶踏出 ---
    TL.addSfx(115.65, 'shrine_chime', 0.78, 1.0);
    TL.addSfx(115.95, 'forest_rustle', 0.58, 1.0);
    TL.addSfx(120.5, 'bell_tinkle', 0.88, 1.0);
    TL.addSfx(126.2, 'forest_rustle', 0.52, 0.96);

    // --- S11 暗殿封印炸裂惊天逆转！ ---
    TL.addSfx(132.5, 'abyss_breath', 0.76, 0.90);
    TL.addSfx(134.96, 'seal_shatter', 1.0, 1.0);
    TL.addSfx(135.25, 'deity_roar_pain', 0.92, 1.0);
    TL.impact(135.0, {
      shake: 13.0, shakeY: 9.2, freq: 28, decay: 0.78, chroma: 0.028,
      flash: 0.62, flashColor: [1.0, 0.96, 0.78], invertDur: 0.055, fovKick: -4.5,
    });
    TL.flash(135.0, [1.0, 0.92, 0.62], 2.2, 0.02, 0.85);
    TL.ripple(135.02, 0, -700, 2.5, 390);
    TL.dustBurst(135.05, -860, 0, 140, 1.45);
    TL.addSfx(139.2, 'step_wood', 0.55, 0.96);

    // --- S12 阴阳反转真相 & 加雷兹雪峰实演（金铃与雪风 J-Cut 提前 0.5s 丝滑引路！） ---
    TL.addSfx(141.65, 'bell_tinkle', 0.72, 1.05);
    TL.addSfx(147.60, 'snow_wind', 0.76, 1.0);
    TL.addSfx(150.8, 'bell_tinkle', 0.82, 0.98);
    TL.addSfx(153.2, 'seal_implant', 0.82, 1.0);
    TL.addSfx(158.65, 'forest_rustle', 0.52, 1.0);

    // --- S13 双宝觉醒 3D 动作爆发！ ---
    TL.addSfx(167.45, 'hero_leap', 0.92, 1.0);
    TL.addSfx(167.9,  'jade_charge', 0.88, 1.0);
    TL.addSfx(176.75, 'mirror_prism_beam', 1.0, 1.0);
    TL.addSfx(177.2,  'deity_roar_pain', 0.75, 1.06);
    TL.impact(176.8, { shake: 8.8, shakeY: 5.8, freq: 24, decay: 0.68, chroma: 0.018, flash: 0.42, flashColor: [0.82, 1.0, 0.92] });
    TL.flash(176.8, [0.55, 1.0, 0.82], 2.0, 0.02, 0.85);
    TL.ripple(176.85, 0, -340, 2.2, 360);

    // --- S14 天姬重铸 · 天地一闪残影斩退 · 封印崩断 · 三记太鼓！ ---
    TL.addSfx(184.35, 'hero_land', 0.88, 1.0);
    TL.addSfx(187.75, 'blade_reborn', 1.0, 1.0);
    TL.impact(187.80, { shake: 8.0, shakeY: 6.2, freq: 26, decay: 0.60, chroma: 0.020, flash: 0.46, flashColor: [0.72, 0.96, 1.0], invertDur: 0.036 });
    TL.flash(187.80, [0.35, 0.88, 1.0], 2.2, 0.02, 0.90);
    // 194.2s 拔刀疾冲 -> 194.7s 天地一闪！
    TL.addSfx(194.15, 'dash_whoosh', 0.95, 1.0);
    TL.addSfx(194.68, 'tenchi_slash', 1.0, 1.0);
    TL.impact(194.95, { shake: 10.2, shakeY: 6.5, freq: 28, decay: 0.56, chroma: 0.022, flash: 0.34, flashColor: [0.55, 0.95, 1.0], fovKick: -3.2 });
    TL.ripple(195.0, 0, -700, 2.2, 360);
    // 198.5s 巨神暴怒挣断封印！
    TL.addSfx(198.48, 'chain_break', 0.98, 1.0);
    TL.addSfx(198.9,  'deity_roar_pain', 0.82, 0.84);
    TL.impact(198.52, { shake: 11.2, shakeY: 7.8, freq: 24, decay: 0.70, chroma: 0.022, flash: 0.30, flashColor: [1.0, 0.35, 0.62] });
    TL.dustBurst(198.55, -880, -40, 130, 1.45);
    TL.addSfx(201.4,  'hero_land', 0.72, 1.08);
    TL.addSfx(201.9,  'guard_brace', 0.80, 1.12);
    // 206.4 / 207.1 / 207.8s 三记和风大太鼓砸落原版战斗 UI！
    TL.addSfx(206.40, 'taiko_hit', 0.92, 0.92);
    TL.addSfx(207.10, 'taiko_hit', 0.94, 1.00);
    TL.addSfx(207.80, 'taiko_hit', 1.00, 1.08);
    TL.impact(206.42, { shake: 2.2, shakeY: 1.8, freq: 20, decay: 0.22 });
    TL.impact(207.12, { shake: 2.4, shakeY: 2.0, freq: 20, decay: 0.22 });
    TL.impact(207.82, { shake: 3.4, shakeY: 2.6, freq: 22, decay: 0.30, chroma: 0.008 });

    // ===================== 2. 完整忠于原作的全剧对白排程（从容留白，零赶戏！） =====================
    // Part 1 暗殿初遇：正常入殿 -> 精神污染幻视 -> 拉入异空间 -> Boss 次元闪现降临！
    TL.addDialogue(16.5, 22.8, {
      style: 'box', speaker: '美铃', face: 'face_alert',
      text: '……不对，头好晕……空气突然变得又甜又冷，刚刚那道影子是幻觉吗？\n连赤姬都在鞘里疯狂鸣颤……！', cps: 15,
    });
    TL.addDialogue(30.4, 34.4, {
      style: 'box', speaker: '美铃', face: 'face_uneasy',
      text: '怎么回事……视野正在扭曲崩塌……！？\n脚下的古社消失了——有什么东西在把我强行拉进异空间……！', cps: 16,
    });
    TL.addDialogue(43.2, 47.2, {
      style: 'box', speaker: '美铃', face: 'face_shock',
      text: '刚才那一瞬……黑暗里闪过猩红的眼睛！？\n它不是走过来的——是在一次次撕裂虚空逼近过来……！！', cps: 24,
    });
    TL.addDialogue(47.45, 50.10, {
      style: 'subtitle', isBoss: true,
      text: '「……区区蝼蚁，竟敢孤身踏足吾之神域。逃吧，挣扎吧——你早已落入吾之掌心。」',
      color: '#ffd0e2', cps: 34,
    });
    TL.addDialogue(66.9, 70.4, {
      style: 'subtitle', isBoss: true,
      text: '「……漫长岁月，你可真是让我好等啊。吾力量之源的持有者哟——见识众神之母的威光吧。」',
      color: '#ffd6e6', cps: 32,
    });
    TL.addDialogue(70.6, 74.2, {
      style: 'box', speaker: '美铃', face: 'face_fierce',
      text: '（怪物……不，已经是异形的姿态了……！\n只能趁它大意，现在就完成赤姬的净化……！）', cps: 24,
    });

    // S07 真 3D 大灵树伏笔实演
    TL.addDialogue(75.4, 80.5, {
      style: 'box', speaker: '木灵·翠（回想）', speakerColor: '#8df2c2', face: 'face_sui',
      text: '唯有带着未净化的赤姬才准入神域——我已将净化之力极限压缩进这枚\n『明翠勾玉』，再借乐阳村的『万写宝镜』增幅，方有一线生机重铸天姬！', cps: 24,
    });
    TL.addDialogue(80.8, 84.3, {
      style: 'box', speaker: '狸妖首领·义天（回想）', speakerColor: '#f2c896', face: 'face_giten',
      text: '可对手是神啊！靠赌一个奇迹破绽去弑神简直在送命！\n美铃酱，现在就在这里净化赤姬安稳度日还不晚啊！', cps: 24,
    });
    TL.addDialogue(84.6, 87.8, {
      style: 'box', speaker: '美铃（回想）', face: 'face_smile',
      text: '一路遇见了这么多珍视的同伴，我绝不会只顾自己逃走。\n谢谢大家——我一定会用这枚勾玉，带着天姬平安回来的！', cps: 24,
    });

    // S08 尝试净化 -> 识破轰飞（补全原版 Map 109「九牛一毛」经典压制台词！）
    TL.addDialogue(88.8, 92.1, {
      style: 'box', speaker: '美铃', face: 'face_fierce',
      text: '不管你说什么我都要试一试——就是现在！明翠的勾玉！！', cps: 24,
    });
    TL.addDialogue(92.4, 95.5, {
      style: 'subtitle', isBoss: true,
      text: '「天真……在吾之领域内一切心思无所遁形。灵树碎片的萤火毫无意义！」',
      color: '#ffbcd8', cps: 32,
    });
    TL.addDialogue(96.0, 99.1, {
      style: 'subtitle', isBoss: true,
      text: '「这便是正统神格的淫气——赤姬所携之物，不过是吾之力量的九牛一毛罢了！」',
      color: '#ffc6de', cps: 34,
    });

    // S09 绝对压制 & 走马灯 & 温柔回音（补全原版「为何要悲伤，与吾君临世界」！）
    TL.addDialogue(99.3, 102.25, {
      style: 'box', speaker: '美铃', face: 'face_sad',
      text: '唔……！身体完全动弹不得……这就是正统神格的淫气吗……\n跟赤姬的完全不是一个次元……等级差距竟然这么大……！', cps: 24,
    });
    TL.addDialogue(102.40, 105.05, {
      style: 'subtitle', isBoss: true,
      text: '「为何要如此悲伤呢？放弃徒劳的抵抗吧——从今往后，与吾一同君临此世啊……」',
      color: '#ffd2e4', cps: 34,
    });
    TL.addDialogue(105.20, 107.80, {
      style: 'box', speaker: '乐阳村婢女 & 穗江津（回想）', speakerColor: '#e6b2cc', face: 'face_maid',
      text: '「在四季津穗琴大人御前一切皆是徒劳」「别孤身赌命啊美铃！」', cps: 24,
    });
    TL.addDialogue(108.00, 111.50, {
      style: 'box', speaker: '美铃', face: 'face_sad',
      text: '大家明明都在拼命阻止我……京都的凌华也在等我凯旋……\n对不起……对不起……我什么都做不到……', cps: 24,
    });
    TL.addDialogue(111.85, 115.05, {
      style: 'subtitle', isBoss: false,
      text: '「记住……无论面临多么绝望的境况——你所期望的机会，绝对会到来的……」',
      color: '#fff2cc', glow: 'rgba(255, 200, 95, 0.85)', cps: 28,
    });

    // S10 真 3D 外界秘绿之森双线一
    TL.addDialogue(116.5, 120.2, {
      style: 'box', speaker: '狸妖首领·义天', speakerColor: '#f2c896', face: 'face_giten',
      text: '喂！翠！！美铃酱已经进入淫神的神域了吧！？\n怎么气息一下子全断了，不会出事吧！？', cps: 18,
    });
    TL.addDialogue(122.0, 125.6, {
      style: 'box', speaker: '穗江津 & 义天', speakerColor: '#f2c896', face: 'face_zuietsu',
      text: '业叶你这老狐狸跑哪去了！？\n你徒弟正孤身靠赌一个奇迹去弑神，你就这样袖手旁观吗！！', cps: 19,
    });
    TL.addDialogue(126.0, 132.2, {
      style: 'box', speaker: '白毛仙狐·业叶（师父）', speakerColor: '#b8e0ff', face: 'face_nariha',
      text: '赌博？指望淫神自己露出破绽——那种奇迹靠祈祷当然不会出现。\n别会错意了……机会，不是靠等待得来的，是亲手制造出来的。', cps: 17,
    });

    // S11 暗殿封印炸裂
    TL.addDialogue(132.7, 134.8, {
      style: 'subtitle', isBoss: true,
      text: '「充满了……充满了力量……哈哈哈哈——嗯？！力量……嘎？！」',
      color: '#ffbcd8', cps: 34,
    });
    TL.addDialogue(135.4, 138.3, {
      style: 'subtitle', isBoss: true,
      text: '「咕噢噢噢——！！何人竟在吾体内打入封印术式？！你这家伙做了什么？！」',
      color: '#ff9ec4', cps: 34,
    });
    TL.addDialogue(138.6, 141.8, {
      style: 'box', speaker: '美铃', face: 'face_shock',
      text: '四季津穗琴被术式锁住了！？\n这股温柔又清澈的妖气……从小憧憬到大的……是业叶大人！！', cps: 24,
    });

    // S12 双线二：业叶阴阳反转揭秘 + 3D 加雷兹雪峰青年暗印 + 托付
    TL.addDialogue(142.4, 147.8, {
      style: 'box', speaker: '白毛仙狐·业叶（师父）', speakerColor: '#b8e0ff', face: 'face_nariha_serious',
      text: '以我仙术，『阴阳反转』变换身形易如反掌——我已将特制封咒伪装成\n精气暗中留在美铃体内，唯有在他亲自吞噬精力的一刻，由内反噬引爆！', cps: 24,
    });
    TL.addDialogue(149.2, 154.0, {
      style: 'box', speaker: '雪顶神秘青年（业叶化身）', speakerColor: '#ffe4a8', face: 'face_youth',
      text: '你真的太勉强自己了……现在就好好睡一觉吧。\n把这道守护的暗印，悄悄托付给你……', cps: 24,
    });
    TL.addDialogue(154.3, 158.6, {
      style: 'subtitle', isBoss: false,
      text: '「记住……无论旅途终点有何等绝望等着你都绝不要放弃——你所期望的机会，绝对会到来的。」',
      color: '#fff2cc', glow: 'rgba(255, 200, 95, 0.88)', cps: 28,
    });
    TL.addDialogue(159.3, 163.6, {
      style: 'box', speaker: '白毛仙狐·业叶（师父）', speakerColor: '#b8e0ff', face: 'face_nariha_smug',
      text: '我的封印顶多撑住几秒……但千载难逢的破绽就在眼前。\n后面就看你的造化了，美铃——我相信你哦。', cps: 24,
    });

    // S13 双宝觉醒
    TL.addDialogue(164.3, 167.4, {
      style: 'box', speaker: '美铃', face: 'face_fierce',
      text: '虽然我一人还不够成熟……但我背后有支撑着我、信任着我的人！！', cps: 24,
    });
    TL.addDialogue(168.0, 173.4, {
      style: 'box', speaker: '美铃', face: 'face_angry',
      text: '为了回应大家的心意——明翠的勾玉！！翠，把力量借给我！！', cps: 24,
    });
    TL.addDialogue(174.6, 179.8, {
      style: 'box', speaker: '美铃', face: 'face_angry',
      text: '万写的宝镜！！将净化之光十倍增幅，照穿这片邪恶领域吧！！', cps: 24,
    });
    TL.addDialogue(180.2, 183.6, {
      style: 'subtitle', isBoss: true,
      text: '「嘎啊啊啊——！！怎么可能……这股净化的神光竟能灼伤吾身？！」',
      color: '#ff9ec4', cps: 34,
    });

    // S14 天姬重铸 -> 天地一闪 -> 封印崩断 -> 共鸣宣言（206.0s 前清场给战斗 UI！）
    TL.addDialogue(185.0, 192.4, {
      style: 'box', speaker: '美铃', speakerColor: '#8ef0ff', face: 'face_hero_tenhime',
      text: '赤姬——不，『天姬』！！\n斩断纠缠你千年的污秽咒缚，绽放你真正的青天之光吧！！', cps: 24,
    });
    TL.addDialogue(198.7, 201.4, {
      style: 'subtitle', isBoss: true,
      text: '「徒劳徒劳徒劳！！区区幼狐与被吾支配过的旧刃，给我沉入淫气之海吧！！」',
      color: '#ff9ec4', cps: 36,
    });
    TL.addDialogue(201.7, 205.85, {
      style: 'box', speaker: '美铃', speakerColor: '#8ef0ff', face: 'face_hero_tenhime',
      text: '天姬的意志传来了……既然你选择了我，我便回应这份心意！\n淫神·四季津穗琴——现在，我便与天姬一同将你彻底讨伐！！', cps: 26,
    });

    // ===================== 3. 第一章（0-74.5s）精密轨道（正常入殿 -> 精神污染 -> 拉入异空间 -> Boss三段暗影次元闪现！） =====================
    const cam1 = new Track({ x: 28, y: 52, z: 138, tx: 0, ty: 38, tz: -240, fov: 50, roll: 0 });
    cam1
      .set(0.0,  { x: 28, y: 52, z: 138, tx: 0,  ty: 38, tz: -220, fov: 50, roll: 0 })
      .to(4.6,   { x: 24, y: 49, z: 76,  tx: -2, ty: 40, tz: -320, fov: 49, roll: 0 }, U.easeInOutSine)
      .to(12.0,  { x: 22, y: 46, z: -62, tx: -4, ty: 42, tz: -520, fov: 48, roll: 0 }, U.easeInOutSine)
      // S02 (12-28s) 精神污染渐起：荷兰角隐隐倾斜，贴近美铃侧身与长廊深处
      .to(16.0,  { x: 88, y: 45, z: -64, tx: -16, ty: 38, tz: -420, fov: 46, roll: -0.028 }, U.easeInOutCubic)
      .to(23.95, { x: 94, y: 42, z: -72, tx: -18, ty: 38, tz: -480, fov: 45, roll: 0.036 }, U.easeInOutSine)
      .set(24.0, { x: -72, y: 36, z: -72, tx: 10, ty: 46, tz: -780, fov: 47, roll: -0.042 })
      .to(28.0,  { x: -64, y: 34, z: -76, tx: 6,  ty: 54, tz: -840, fov: 46, roll: 0.048 }, U.easeInOutSine)
      // S03 (28-40.25s) 空间崩塌强行拉入异空间：强烈希区柯克扭曲吸入！
      .to(34.5,  { x: -48, y: 38, z: -88, tx: 0,  ty: 118, tz: -880, fov: 58, roll: -0.095 }, U.easeInOutCubic)
      .to(39.45, { x: -16, y: 54, z: -135, tx: 0, ty: 165, tz: -860, fov: 74, roll: -0.145 }, U.easeInCubic)
      .to(40.24, { x: 0,   y: 52, z: -120, tx: 0, ty: 155, tz: -860, fov: 66, roll: -0.080 }, U.easeOutQuad)
      // S04 (40.25-52.0s) 跌入淫神异空间 -> Boss 三段式次元闪现降临！
      .set(40.25,{ x: 46, y: 44, z: -60, tx: 0, ty: 120, tz: -1020, fov: 48, roll: 0.015 })
      .to(44.8,  { x: 34, y: 42, z: -56, tx: 0, ty: 152, tz: -920,  fov: 46, roll: -0.012 }, U.easeInOutSine)
      .to(49.8,  { x: 24, y: 44, z: -52, tx: 0, ty: 205, tz: -780,  fov: 45, roll: 0.008 }, U.easeInOutSine)
      .to(51.95, { x: 18, y: 48, z: -48, tx: 0, ty: 248, tz: -740,  fov: 44, roll: 0.0 }, U.easeOutCubic)
      // S05 (52.0-66.5s) 贴地大仰角震撼揭示神域真身 + 铭牌砸落
      .set(52.0, { x: -42, y: 18, z: -265, tx: 0,  ty: 88,  tz: -740, fov: 26, roll: 0.0 })
      .to(56.2,  { x: -46, y: 17, z: -205, tx: 0,  ty: 248, tz: -740, fov: 29, roll: 0.010 }, U.easeInOutSine)
      .to(60.2,  { x: -46, y: 18, z: -135, tx: 0,  ty: 465, tz: -740, fov: 33, roll: -0.008 }, U.easeInOutSine)
      .to(63.95, { x: -56, y: 24, z: -38,  tx: 10, ty: 278, tz: -740, fov: 56, roll: 0.0 }, U.easeInOutCubic)
      .to(66.45, { x: -52, y: 26, z: -24,  tx: 10, ty: 274, tz: -740, fov: 57, roll: 0.0 }, U.easeOutQuad)
      .set(66.5, { x: -84, y: 510, z: -560, tx: -6, ty: 22, tz: -188, fov: 46, roll: 0.022 })
      .to(74.5,  { x: -58, y: 472, z: -502, tx: -6, ty: 20, tz: -188, fov: 36, roll: 0.005 }, U.easeInOutSine);

    const env1 = new Track({
      doorOpen: 0.94, heroZ: 42, heroX: 0, heroGlow: 0.58,
      fogPink: 0.0, fogFrontZ: -1550, fogDensity: 0.00145, fogHeightScale: 0.45,
      deityZ: -1580, deityReveal: 0.0, deityEmergeY: 0.0, deityLight: 0.0, eyeReveal: 0.0, domainReveal: 0.0,
      vignette: 0.44, exposure: 1.16, desat: 0.08, bloomAmt: 0.80, topShadowFrame: 0.0,
    });
    env1
      // 0 - 12s：完全正常、清冷静谧的古社大殿（零粉雾零异常！）
      .set(0.0,  { doorOpen: 0.94, heroZ: 42, heroX: 0, heroGlow: 0.58, fogPink: 0.0, fogFrontZ: -1550, fogDensity: 0.00135, deityZ: -1580, deityReveal: 0.0, deityEmergeY: 0.0, deityLight: 0.0, eyeReveal: 0.0, domainReveal: 0.0, topShadowFrame: 0.0, vignette: 0.42, exposure: 1.18, desat: 0.06, bloomAmt: 0.78 })
      .to(4.35,  { doorOpen: 0.0, heroZ: -38, heroX: -2 }, U.easeInQuad)
      .to(5.35,  { heroZ: -38, heroX: -2 }, U.easeInOutSine)
      .to(12.0,  { heroZ: -205, heroX: -8, heroGlow: 0.62, fogDensity: 0.00145, fogPink: 0.0, desat: 0.06 }, U.easeInOutSine)
      // 12 - 28s：精神污染渐进渗透（微粉紫诡雾爬升、暗角加深、色温异化）
      .to(16.0,  { fogPink: 0.24, fogFrontZ: -740, fogHeightScale: 0.52, desat: 0.14, vignette: 0.52 }, U.easeInOutSine)
      .to(23.9,  { fogPink: 0.46, fogFrontZ: -260, fogHeightScale: 0.64, deityLight: 0.28, vignette: 0.62, desat: 0.20 }, U.easeInOutCubic)
      .to(28.0,  { fogPink: 0.58, fogFrontZ: -120, fogHeightScale: 0.72, deityLight: 0.42, vignette: 0.68, desat: 0.26 }, U.easeInOutSine)
      // 28 - 40.25s：次元旋涡塌陷，美铃踉跄抵抗，被强行拉进淫神异空间！
      .to(34.4,  { fogPink: 0.72, fogFrontZ: -60, deityLight: 0.78, vignette: 0.76, desat: 0.32, heroZ: -205, bloomAmt: 0.92 }, U.easeInOutCubic)
      .to(39.4,  { fogPink: 0.86, fogFrontZ: 60, deityLight: 1.18, vignette: 0.88, desat: 0.42, heroZ: -188, bloomAmt: 1.05, domainReveal: 0.35 }, U.easeInCubic)
      // 40.25s 异空间降临落地：整座殿堂已彻底沦为深暗紫绯淫神异界领域！
      .set(40.25,{ deityZ: -1160, deityReveal: 0.0, deityEmergeY: 960, deityLight: 0.85, eyeReveal: 0.0, domainReveal: 0.58, fogPink: 0.68, fogDensity: 0.00124, fogFrontZ: -80, vignette: 0.72, desat: 0.18, bloomAmt: 0.86, heroZ: -188 })
      .to(50.15, { deityZ: -900, deityReveal: 0.0, deityEmergeY: 960, deityLight: 1.25, domainReveal: 0.70, fogPink: 0.64, fogDensity: 0.00108 }, U.easeInOutSine)
      // 50.20s Boss 第三次次元闪现·由漆黑剪影自暗入明实体化降临！
      .set(50.20,{ deityZ: -740, deityReveal: 0.14, deityEmergeY: 960, deityLight: 2.15, eyeReveal: 1.0, domainReveal: 0.80, fogDensity: 0.00094, bloomAmt: 0.90 })
      .to(51.95, { deityZ: -740, deityReveal: 0.88, deityEmergeY: 960, deityLight: 2.48, eyeReveal: 1.0, domainReveal: 0.82 }, U.easeOutCubic)
      .set(52.0, { heroX: 46, heroZ: -188, fogDensity: 0.00088, vignette: 0.52, topShadowFrame: 0.0 })
      .to(56.2,  { deityReveal: 0.90, deityEmergeY: 960, deityLight: 2.55, eyeReveal: 1.0, domainReveal: 0.84, fogPink: 0.68, exposure: 1.14 }, U.easeInOutSine)
      .to(60.2,  { deityReveal: 0.92, deityEmergeY: 960, deityLight: 2.70, domainReveal: 0.86, exposure: 1.16, bloomAmt: 0.92 }, U.easeInOutSine)
      .to(63.95, { deityReveal: 0.94, deityEmergeY: 960, deityLight: 2.85, domainReveal: 0.88, fogPink: 0.62, exposure: 1.18, vignette: 0.46, desat: 0.04 }, U.easeOutCubic)
      .to(66.45, { deityReveal: 0.92, deityLight: 2.65, domainReveal: 0.84, topShadowFrame: 0.0 }, U.easeInOutSine)
      .set(66.5, { heroX: -6, heroZ: -188, topShadowFrame: 1.0, fogDensity: 0.00105, fogPink: 0.74, vignette: 0.64, desat: 0.12, exposure: 1.14 })
      .to(74.5,  { topShadowFrame: 1.0, fogPink: 0.78, vignette: 0.68 }, U.easeInOutSine);

    function evalDeityStepBob(t) {
      const ss = [24.9, 29.5, 34.3, 39.4, 44.4, 48.6];
      let bob = 0;
      for (let i = 0; i < ss.length; i++) {
        const dt = t - ss[i];
        if (dt >= 0 && dt <= 1.7) {
          const u = dt / 1.7;
          bob += Math.sin(u * Math.PI) * 18.0 * (1 - u * 0.3);
        }
      }
      return bob;
    }

    // 通用巨神压迫绘制器（支持常态/封印态 + 痉挛抖动/前倾威压/后仰受击拉伸！）
    function pushDeity(sprites, t, cfg) {
      const dx = cfg.x || 0;
      const dz = cfg.z;
      const dVis = cfg.vis === undefined ? 0.92 : cfg.vis;
      const sealed = !!cfg.sealed;
      const dFrame = Math.floor(t * (sealed ? 5.5 : 2.1)) % 3;
      const breath = Math.sin(t * 1.1);
      const sx = (cfg.scaleX || 1.0) * (1 - breath * 0.006);
      const sy = (cfg.scaleY || 1.0) * (1 + breath * 0.011);
      const trembleX = cfg.tremble ? U.shake1(t, 32, 3.1) * cfg.tremble : 0;
      const rotZ = cfg.rotZ || 0;
      const stepBob = cfg.bobY || 0;
      const coreW = 517, coreH = 566;
      const emergeCfg = cfg.emergeY !== undefined && cfg.emergeY < 900 ? [cfg.emergeY, 95.0, 1.0, 1.0] : [9999, 100, 0, 0];

      if (sealed) {
        sprites.push({
          tex: 'deity_sealed_' + dFrame,
          x: dx + trembleX, y: 10 + stepBob, z: dz,
          w: coreW, h: coreH, scaleX: sx, scaleY: sy, rotZ,
          billboard: false, alpha: 1.0,
          tint: [dVis * 0.92, dVis * 0.85, dVis * 0.92],
          rimAmt: 0.62, rimColor: [1.0, 0.90, 0.55],
          emissive: 0.0, ignoreFog: 0.45,
        });
        sprites.push({
          tex: 'deity_seal_emi_' + dFrame,
          x: dx + trembleX, y: 10 + stepBob, z: dz + 12,
          w: coreW, h: coreH, scaleX: sx, scaleY: sy, rotZ,
          billboard: false, additive: true, writeDepth: false,
          alpha: 0.78 + 0.06 * Math.sin(t * 16),
          tint: [1.18, 0.92, 0.42], emissive: 0.72, ignoreFog: 0.96,
        });
      } else {
        const swayBack = Math.sin(t * 0.72) * 9.0;
        const swayCore = Math.sin(t * 0.58 + 1.2) * 3.5;
        if (dVis > 0.01) {
          sprites.push({
            tex: 'deity_back_' + dFrame,
            x: dx + swayBack + trembleX * 0.7, y: 8 + stepBob * 0.85 + Math.cos(t * 0.82) * 4.0, z: dz - 76,
            w: coreW * 1.07, h: coreH * 1.04, scaleX: sx, scaleY: sy, rotZ: rotZ * 0.8,
            billboard: false, skewX: Math.sin(t * 0.85) * 11, alpha: 1.0,
            tint: [dVis * 0.84, dVis * 0.74, dVis * 0.88],
            rimAmt: (0.55 + (cfg.light || 2.0) * 0.20) * dVis, rimColor: [1.0, 0.22, 0.58],
            emissive: 0.0, ignoreFog: 0.42, emerge: emergeCfg,
          });
          sprites.push({
            tex: 'deity_core_' + dFrame,
            x: dx + swayCore + trembleX, y: 10 + stepBob, z: dz,
            w: coreW, h: coreH, scaleX: sx, scaleY: sy, rotZ,
            billboard: false, skewX: Math.sin(t * 0.60 + 0.8) * 3.8, alpha: 1.0,
            tint: [dVis * 0.94, dVis * 0.81, dVis * 0.90],
            rimAmt: (0.46 + (cfg.light || 2.0) * 0.20) * dVis, rimColor: [1.0, 0.28, 0.62],
            emissive: 0.0, ignoreFog: 0.46, emerge: emergeCfg,
          });
        }
        if ((cfg.eyeReveal === undefined ? 1.0 : cfg.eyeReveal) > 0.005) {
          const er = cfg.eyeReveal === undefined ? 1.0 : cfg.eyeReveal;
          const ep = 0.88 + 0.18 * Math.sin(t * 4.2);
          sprites.push({
            tex: 'deity_emi_' + dFrame,
            x: dx + swayCore + trembleX, y: 10 + stepBob, z: dz + 10,
            w: coreW, h: coreH, scaleX: sx, scaleY: sy, rotZ,
            billboard: false, additive: true, writeDepth: false,
            alpha: U.clamp(er * 1.15, 0, 1),
            tint: [1.42 * ep, 0.38 * ep, 0.80 * ep], emissive: 1.80 * ep,
            eyeReveal: er, ignoreFog: 0.96,
          });
        }
      }
    }

    // 通用秘绿之森 3D 场景基础精灵（参天大灵树 + 森林萤火虫）
    function pushForestStageBase(sprites, extraParticles, t, greenGlow) {
      // 原版净化后参天大灵树 (314x306 黄金比例 -> 435x424 耸立在 z = -470，y=0 贴地零穿模！)
      sprites.push({
        tex: 'great_tree',
        x: 0, y: 0, z: -470,
        w: 435, h: 424,
        billboard: false,
        alpha: 1.0,
        tint: [0.85, 0.96, 0.90],
        rimAmt: 0.32 + (greenGlow || 0) * 0.35,
        rimColor: [0.45, 1.0, 0.78],
        emissive: 0.06 + (greenGlow || 0) * 0.10,
        ignoreFog: 0.25,
      });
      // 72 颗 3D 秘绿之森萤火虫与灵树孢子
      for (let i = 0; i < 72; i++) {
        const s = i * 6.31 + 11.4;
        const px = (U.hash(s) - 0.5) * 780 + Math.sin(t * 0.8 + s) * 24;
        const pz = -560 + U.hash(s + 1) * 620;
        const py = ((U.hash(s + 2) * 260 + t * (10 + U.hash(s + 3) * 16)) % 270) + 6;
        const tw = 0.35 + 0.65 * Math.sin(t * (2.2 + U.hash(s + 4) * 2.5) + s);
        const isEmerald = i % 3 !== 0;
        extraParticles.push([
          px, py, pz,
          isEmerald ? 0.45 : 0.75,
          isEmerald ? 1.0 : 0.92,
          isEmerald ? 0.74 : 1.0,
          tw * 0.78, 3.4,
        ]);
      }
    }

    // ===================== 4. 无状态单帧总求值 MV.evalState(t) =====================
    MV.evalState = function (t) {
      t = U.clamp(t, 0, TL.duration);
      const imp = TL.evalImpacts(t);
      const heart = TL.evalHeart(t);
      const flashLight = TL.evalFlashLight(t);

      // 电影级统一柔光/沉暗慢溶转场表（彻底消除所有回想与双线切换的突兀硬切与刺眼闪白！）
      function evalSoftDissolve(now) {
        const seams = [
          { c: 74.50, hw: 0.80, col: [224, 244, 232] }, // 暗殿 -> 3D大灵树回想（淡翠柔雾慢溶）
          { c: 88.00, hw: 0.72, col: [224, 244, 232] }, // 3D大灵树回想 -> 暗殿举勾玉（淡翠柔雾匹配切）
          { c: 132.50, hw: 0.68, col: [10, 8, 18] },    // 3D月下业叶 -> 暗殿封印炸裂前夕（深暗夜幕慢溶）
          { c: 142.00, hw: 0.70, col: [18, 15, 10] },   // 暗殿美铃认出业叶 -> 3D月下业叶揭秘（暖暗金慢溶）
          { c: 148.20, hw: 0.80, col: [244, 238, 224] },// 3D业叶施法 -> 3D加雷兹雪峰回忆（暖雪柔雾慢溶）
          { c: 159.00, hw: 0.78, col: [244, 238, 224] },// 3D加雷兹雪峰 -> 3D月下业叶托付（暖雪柔雾慢溶）
          { c: 164.00, hw: 0.68, col: [248, 236, 204] },// 3D业叶托付 -> 暗殿美铃觉醒反击（金辉柔雾慢溶）
        ];
        for (let i = 0; i < seams.length; i++) {
          const s = seams[i];
          const d = Math.abs(now - s.c);
          if (d < s.hw) {
            const k = 1 - d / s.hw;
            const alpha = k * k * (3 - 2 * k); // 丝滑 smoothstep 钟形慢溶曲线！
            return { alpha, color: s.col };
          }
        }
        return null;
      }
      const softDissolve = evalSoftDissolve(t);

      const sprites = [];
      const fx3d = [];
      const extraParticles = [];

      // =========================================================================
      // 【第一段】0.0s - 74.5s：第一幕《正常入社 → 精神污染幻视 → 拖入异空间 → Boss三段次元闪现降临！》
      // =========================================================================
      if (t < 74.5) {
        const c = cam1.at(t);
        const e = env1.at(t);
        const hh = handheld(t, t >= 52 && t < 66.5 ? 1.2 : (t >= 28 && t < 40.25 ? 3.2 : 1.7));

        let heroTex = 'hero_up_1';
        let heroW = 39, heroH = 54.6;
        let heroBobY = 0, heroSX = 1.0, heroSY = 1.0, heroRotZ = 0;

        if (t >= 66.5) {
          heroTex = 'hero_idle_' + (Math.floor(t * 5.0) % 6);
          heroW = 72; heroH = 60;
          const br = Math.sin(t * 3.0);
          heroSY = 1.0 + br * 0.02;
          heroSX = 1.0 - br * 0.015;
        } else if (t < 4.35 || (t >= 5.35 && t < 11.8)) {
          const wa = walkAnim(t, 0.425, true);
          heroTex = 'hero_up_' + wa.col;
          heroBobY = wa.bobY; heroSX = wa.scaleX; heroSY = wa.scaleY; heroRotZ = wa.rotZ;
        } else if (t >= 4.35 && t < 5.35) {
          const du = U.invLerp(4.35, 5.35, t);
          if (du < 0.22) {
            heroTex = 'hero_left_1';
            heroSY = 0.92; heroSX = 1.08; heroRotZ = 0.08;
          } else if (du < 0.72) {
            heroTex = 'hero_down_1';
            heroSY = 1.0 + Math.sin(du * Math.PI) * 0.03;
          } else {
            heroTex = 'hero_right_1';
          }
        } else if (t >= 12.0 && t < 16.0) {
          const lu = U.invLerp(12.0, 16.0, t);
          if (lu < 0.28) { heroTex = 'hero_left_1'; heroRotZ = -0.025; }
          else if (lu < 0.56) { heroTex = 'hero_right_1'; heroRotZ = 0.025; }
          else { heroTex = 'hero_up_1'; }
          heroSY = 1.0 + Math.sin(t * 3.2) * 0.018;
        } else if (t >= 34.4 && t < 39.5) {
          // 空间旋涡强力拖拽：美铃踉跄抵抗，脚步扬尘、重心剧烈前倾微颤！
          const wa = walkAnim(t, 0.28, t < 35.8);
          heroTex = 'hero_up_' + wa.col;
          heroBobY = wa.bobY * 1.1; heroSX = 1.08; heroSY = 0.92;
          heroRotZ = 0.08 + U.shake1(t, 28, 1.9) * 0.035;
          pushSmokeBurst(sprites, t, 34.55, 0.95, e.heroX, e.heroZ, 4, 22, 14, 0.34);
        } else {
          const wa = walkAnim(t, 0.4, false);
          heroTex = 'hero_up_1';
          heroBobY = wa.bobY; heroSX = wa.scaleX; heroSY = wa.scaleY;
          if (t >= 28.55 && t < 29.25) { heroSY = 0.88; heroSX = 1.12; }
          if (t >= 40.25 && t < 52.0) { heroRotZ = U.shake1(t, 24, 1.7) * 0.024; }
        }

        // ---- 1) 精神污染渐进畸变 & 三发幻视闪切 (12.0 - 28.0s) ----
        let psychChroma = 0;
        let psychRadial = 0;
        let psychInvert = imp.invert;
        let splitCut = [0, 0, 0, 0];
        let splitColor = [0.95, 0.20, 0.72];
        let impactFx = [0, 0, 0, 0];
        let impactCol = [0.95, 0.14, 0.58];
        let warpFade = 1.0;

        if (t >= 12.0 && t < 40.25) {
          const psychU = U.clamp((t - 12.0) / 16.0, 0, 1);
          psychChroma = psychU * 0.0055 + Math.max(0, Math.sin(t * 2.6)) * psychU * 0.003;
          // 殿堂两侧浮起零星诡异粉紫精神杂波浮尘
          const pCnt = Math.floor(14 + psychU * 38);
          for (let i = 0; i < pCnt; i++) {
            const s = i * 7.19 + 41.3;
            const px = (U.hash(s) - 0.5) * 620;
            const pz = -950 + ((U.hash(s + 1) * 900 + t * 55) % 900);
            const py = 14 + U.hash(s + 2) * 260 + Math.sin(t * 3.1 + s) * 24;
            extraParticles.push([px, py, pz, 0.96, 0.18, 0.68, psychU * 0.72, 2.6 + U.hash(s + 3) * 2.6]);
          }
          // 三发 0.11-0.14s 精神污染幻视闪切（巨眸瞬闪 + 画面横/斜撕裂！）
          const glitches = [
            { t0: 16.18, dur: 0.12, ang: 0.08,  shift: 0.055, cy: 0.42, sil: 0.65, z: -1020 },
            { t0: 21.38, dur: 0.14, ang: -0.26, shift: 0.075, cy: 0.52, sil: 0.85, z: -880  },
            { t0: 26.18, dur: 0.15, ang: 0.34,  shift: 0.092, cy: 0.48, sil: 0.92, z: -780  },
          ];
          for (let gi = 0; gi < glitches.length; gi++) {
            const g = glitches[gi];
            const gdt = t - g.t0;
            if (gdt >= 0 && gdt < g.dur) {
              const gu = gdt / g.dur;
              const envG = Math.sin(gu * Math.PI);
              splitCut = [g.ang, g.shift * envG, 0.85 * envG, g.cy];
              splitColor = [1.0, 0.14, 0.62];
              impactFx = [g.sil * envG, 0.45 * envG, t * 24, 0];
              impactCol = [0.95, 0.12, 0.52];
              psychChroma += 0.022 * envG;
              if (gi >= 1 && gdt < 0.045) psychInvert = 1.0;
              // 极远处幻觉瞬闪巨神虚影与绯红妖瞳！
              pushDeity(sprites, t, {
                x: (gi % 2 === 0 ? -24 : 24), z: g.z,
                vis: 0.45 * envG, eyeReveal: 1.0 * envG, emergeY: 960, light: 2.2,
              });
            }
          }
        }

        // ---- 2) 28.0 - 40.25s：空间塌陷次元旋涡强行把美铃拉进异空间！（中心抬高至 y=268 半径<=235，彻底悬空零切地！） ----
        if (t >= 28.0 && t < 40.25) {
          const pullU = U.clamp((t - 28.0) / 11.4, 0, 1);
          const pullE = U.easeInQuad(pullU);
          psychChroma += 0.006 + pullE * 0.016;
          psychRadial = pullE * 0.56;
          const vRad = 22 + pullE * 210;
          // 深处撕开的漆黑深暗紫次元黑洞旋涡 + 逆向吸扯紫红光环（绝不沉入地板！）
          fx3d.push({
            type: 'void', x: 0, y: 268, z: -875, radius: vRad, param: t * 3.4,
            color: [0.46, 0.05, 0.42], alpha: U.smoothstep(28.0, 30.2, t) * 0.94, emissive: 1.05,
          });
          fx3d.push({
            type: 'ring', x: 0, y: 268, z: -866, radius: vRad * 1.15, tiltX: 1.46, tiltZ: 0.22 * Math.sin(t * 2.2),
            param: -t * 4.6, color: [0.78, 0.12, 0.48], alpha: pullU * 0.72, emissive: 0.95,
          });
          // 3 道自前景向深渊黑洞倒流吸扯的螺旋空间气流
          for (let k = 0; k < 3; k++) {
            fx3d.push({
              type: 'helix', x0: 0, y0: 45, z0: -140, x1: 0, y1: 268, z1: -865,
              r0: 255 * (1 - pullE * 0.25), r1: 22, turns: 3.4, segs: 68, progress: U.clamp(pullU * 1.35, 0.05, 1.0),
              width: 12, widthEnd: 3.5, phase: k * 2.094, spin: -6.2, mode: 3,
              color: k === 1 ? [0.85, 0.14, 0.52] : [0.46, 0.10, 0.78], alpha: pullU * 0.68, emissive: 0.92,
            });
          }
          // 35.8 - 39.5s 空间崩裂错位脉冲
          if (t >= 35.8 && t < 39.5) {
            const sp = Math.max(0, Math.sin((t - 35.8) * 14.0));
            if (sp > 0.72) {
              splitCut = [-0.22, (sp - 0.72) * 0.20, 0.70, 0.50];
              splitColor = [0.72, 0.12, 0.85];
            }
          }
          // 39.45 - 40.25s：0.80s 次元跃迁黑洞断电 -> 坠入异空间睁眼！
          if (t >= 39.45) {
            const vu = (t - 39.45) / 0.80;
            warpFade = vu < 0.55 ? U.lerp(1.0, 0.04, U.easeInQuad(vu / 0.55)) : U.lerp(0.04, 1.0, U.easeOutQuad((vu - 0.55) / 0.45));
          }
        }

        // ---- 3) 40.25 - 52.00s：V5.0 深渊暗影三段次元闪现降临（零糊脸亮粉X与大粉圈，暗黑剪影+猩红妖瞳压迫逼格拉满！） ----
        let dimDeity = null;
        if (t >= 40.25 && t < 52.0) {
          // 异空间背景飘升的深暗绯红余烬粒子
          for (let i = 0; i < 46; i++) {
            const s = i * 5.47 + 91.2;
            const px = (U.hash(s) - 0.5) * 920;
            const pz = -1180 + U.hash(s + 1) * 1000;
            const py = ((U.hash(s + 2) * 440 + t * 24) % 450) + 12;
            const isDarkRed = i % 3 !== 0;
            extraParticles.push([px, py, pz, isDarkRed ? 0.88 : 0.58, 0.10, isDarkRed ? 0.34 : 0.72, 0.58, 2.4 + U.hash(s + 3) * 2.2]);
          }
          // 第一闪 (40.58 - 42.45s @ z=-1160)：极深暗影无声纵裂！仅闪现近漆黑剪影 + 一对冰冷猩红妖瞳，随即瞬隐！
          if (t >= 40.58 && t < 42.45) {
            const fdt = t - 40.58;
            const pop = U.window(t, 40.58, 42.45, 0.06, 0.24);
            // 极窄深暗紫空间缝隙在巨神后方，绝不糊脸挡眼！
            fx3d.push({
              type: 'rift', x0: -6, y0: 42, z0: -1205, x1: 6, y1: 580, z1: -1205,
              width: 28 * pop, sweep: [0, 1], color: [0.52, 0.05, 0.36], alpha: pop * 0.78, emissive: 0.85, param: 40.6,
            });
            if (fdt < 0.15) {
              const p = 1 - fdt / 0.15;
              splitCut = [1.46, 0.055 * p, 0.85 * p, 0.48];
              splitColor = [0.85, 0.08, 0.38];
              psychChroma += 0.018 * p;
            }
            dimDeity = { x: 0, z: -1160, vis: 0.06 * pop, eyeReveal: 1.0 * pop, emergeY: 960, light: 2.2, tremble: fdt < 0.14 ? 8 : 1.5 };
          }
          // 第二闪 (45.18 - 47.25s @ z=-900)：骤然逼近中景！极暗背光魔影从深渊雾墙上方探出巨爪与猩红多眸，随即再瞬隐！
          else if (t >= 45.18 && t < 47.25) {
            const fdt = t - 45.18;
            const pop = U.window(t, 45.18, 47.25, 0.06, 0.24);
            // 左右外侧细锐空间撕痕（构图包夹巨神两侧，主体面部 100% 干净压迫！）
            fx3d.push({
              type: 'rift', x0: -320, y0: 140, z0: -938, x1: -255, y1: 540, z1: -938,
              width: 22 * pop, sweep: [0, 1], color: [0.64, 0.08, 0.42], alpha: pop * 0.72, emissive: 0.92, param: 45.2,
            });
            fx3d.push({
              type: 'rift', x0: 320, y0: 140, z0: -938, x1: 255, y1: 540, z1: -938,
              width: 22 * pop, sweep: [0, 1], color: [0.54, 0.08, 0.56], alpha: pop * 0.72, emissive: 0.92, param: 45.5,
            });
            if (fdt < 0.16) {
              const p = 1 - fdt / 0.16;
              splitCut = [-0.36, 0.072 * p, 0.90 * p, 0.46];
              splitColor = [0.92, 0.10, 0.40];
              if (fdt < 0.065) {
                impactFx = [0.78, 0.32, t * 20, 0];
                impactCol = [0.78, 0.06, 0.30];
              }
              psychChroma += 0.022 * p;
            }
            // emergeY=420 + 低 vis=0.18 + 高背光 light=3.4 塑造毛骨悚然的“漆黑巨影红边勾勒探出上半身”！
            dimDeity = { x: 0, z: -900, vis: 0.18 * pop, eyeReveal: 1.0 * pop, emergeY: 420, light: 3.4, tremble: fdt < 0.18 ? 10 : 1.5 };
          }
          // 第三闪·真身自暗入明实体降临 (50.18 - 52.00s @ z=-740)：干脆利落空间横撕 + 贴地暗红气浪 + 漆黑剪影实体化！
          else if (t >= 50.18) {
            const fdt = t - 50.18;
            const fu = U.clamp(fdt / 1.82, 0, 1);
            // 仅保留地面贴地暗红威压波，绝不在巨神脸上糊大粉圈或大X条！
            fx3d.push({
              type: 'shock', x: 0, y: 8, z: -735, radius: 85 + U.easeOutExpo(U.clamp(fdt / 0.78, 0, 1)) * 450,
              color: [0.92, 0.12, 0.42], alpha: (1 - fu) * 0.88, emissive: 1.15,
            });
            // 巨神背后深渊涌起滚滚上升暗红黑雾微粒墙
            for (let wi = 0; wi < 36; wi++) {
              const ws = wi * 4.31 + 50.2;
              const wx = (U.hash(ws) - 0.5) * 640;
              const wy = 24 + ((U.hash(ws + 1) * 480 + fdt * 190) % 520);
              extraParticles.push([wx, wy, -830 + (U.hash(ws + 2) - 0.5) * 60, 0.78, 0.08, 0.34, (1 - fu * 0.35) * 0.75, 4.2 + U.hash(ws + 3) * 3.0]);
            }
            if (fdt < 0.20) {
              const p = 1 - fdt / 0.20;
              splitCut = [0.22, 0.095 * p, 0.96 * p, 0.48];
              splitColor = [0.96, 0.10, 0.40];
              psychChroma += 0.024 * p;
              psychRadial = Math.max(psychRadial, 0.40 * p);
              if (fdt < 0.085) {
                impactFx = [0.88, 0.42, t * 24, 0];
                impactCol = [0.76, 0.06, 0.28];
              }
            }
          }
        }

        const heroRimColor = e.doorOpen > 0.15 ? [0.60, 0.80, 1.0] : [1.0, 0.36, 0.70];
        const heroLit = 0.54 + e.doorOpen * 0.50 + e.heroGlow * 0.22 + e.deityLight * 0.14;
        sprites.push({
          tex: heroTex, x: e.heroX, y: heroBobY, z: e.heroZ,
          w: heroW, h: heroH, scaleX: heroSX, scaleY: heroSY, rotZ: heroRotZ,
          billboard: true, alpha: 1.0,
          tint: [
            U.clamp(heroLit * (1.0 + e.fogPink * 0.14 + flashLight[0] * 0.35), 0.38, 1.25),
            U.clamp(heroLit * (0.96 - e.fogPink * 0.08 + flashLight[1] * 0.18), 0.34, 1.20),
            U.clamp(heroLit * (1.08 + e.doorOpen * 0.20 + flashLight[2] * 0.22), 0.40, 1.28),
          ],
          rimAmt: e.doorOpen > 0.15 ? 0.38 * e.doorOpen + 0.08 : 0.16 + e.fogPink * 0.28 + e.deityLight * 0.16,
          rimColor: heroRimColor, emissive: 0.03,
        });

        if (dimDeity) {
          pushDeity(sprites, t, dimDeity);
        } else if (e.deityReveal > 0.005 || e.eyeReveal > 0.005) {
          pushDeity(sprites, t, {
            x: 0, z: e.deityZ,
            vis: e.deityReveal > 0.01 ? U.clamp(e.deityReveal + flashLight[0] * 0.18, 0, 0.94) : 0,
            eyeReveal: e.eyeReveal, emergeY: e.deityEmergeY,
            light: e.deityLight, bobY: 0,
          });
        }

        const fadeIn = U.smoothstep(0.0, 1.1, t) * warpFade;

        return {
          t, sceneMode: 'shrine',
          cam: {
            x: c.x + hh.x, y: c.y + hh.y, z: c.z,
            tx: c.tx + hh.x * 0.35, ty: c.ty + hh.y * 0.35, tz: c.tz,
            fov: c.fov + imp.fovKick - heart * 0.65, roll: c.roll + hh.roll,
          },
          shakeWorldX: imp.sx, shakeWorldY: imp.sy,
          doorOpen: e.doorOpen,
          hero: { x: e.heroX, y: 0, z: e.heroZ }, heroGlow: e.heroGlow,
          heroLightColor: [0.38, 0.46, 0.62],
          deity: { x: 0, y: 10, z: dimDeity ? dimDeity.z : e.deityZ }, deityLight: e.deityLight, deityColor: [1.0, 0.22, 0.54],
          flashLight, domainReveal: e.domainReveal,
          fogDensity: e.fogDensity, fogFrontZ: e.fogFrontZ, fogPink: e.fogPink, fogHeightScale: e.fogHeightScale,
          spriteFogColor: [U.lerp(0.012, 0.16, e.fogPink), U.lerp(0.009, 0.038, e.fogPink), U.lerp(0.020, 0.10, e.fogPink)],
          sprites, fx3d, extraParticles,
          post: {
            t, bloomAmt: e.bloomAmt, chroma: imp.chroma + psychChroma + heart * 0.003,
            flash: imp.flash,
            flashColor: imp.flashColor,
            invert: psychInvert, vignette: e.vignette, heartPulse: heart,
            letterbox: 0.0, fade: fadeIn, exposure: e.exposure, desat: e.desat,
            splitCut, splitColor, impactFx, impactCol, radialZoom: psychRadial,
          },
          letterbox: 0.0,
          softDissolve,
          actTitleAlpha: 0,
          openingCredits: (t >= 1.0 && t <= 30.0) ? { enabled: true } : null,
          swordCutin: (t >= 15.4 && t <= 23.4) ? {
            alpha: U.window(t, 15.45, 23.35, 0.45, 0.55),
            slide: U.invLerp(15.45, 16.35, t),
            vibe: 0.16 + 0.84 * U.smoothstep(16.2, 18.8, t),
            mix: U.smoothstep(17.7, 19.3, t),
          } : null,
          bossPlate: (t >= 63.95 && t <= 66.5) ? {
            alpha: U.window(t, 63.95, 66.5, 0.08, 0.35),
            progress: U.invLerp(63.95, 65.2, t),
          } : null,
          topShadowFrame: e.topShadowFrame,
        };
      }

      // =========================================================================
      // 【第二段】74.5s - 88.0s：S07【真 3D 秘绿之森 · 大灵树前翠托付勾玉实演闪回！】
      // 4 名原版角色在真 3D 月下大灵树空地走动、转身、对话、交付真 3D 发光明翠勾玉！
      // =========================================================================
      if (t < 88.0) {
        const lt = t - 74.5; // 0 .. 13.5s
        const u = lt / 13.5;
        const hh = handheld(t, 1.4);

        // 丝滑 3D 运镜：压低瞄准点 ty 使四位 3D 角色全部清晰立于底部对话框正上方安全区！
        let camX, camY, camZ, tx, ty, tz, fov;
        if (lt < 6.0) {
          const p = U.easeInOutSine(lt / 6.0);
          camX = U.lerp(42, 16, p); camY = U.lerp(56, 44, p); camZ = U.lerp(56, 18, p);
          tx = 0; ty = U.lerp(42, 32, p); tz = -260; fov = U.lerp(48, 44, p);
        } else if (lt < 10.0) {
          const p = U.easeInOutSine((lt - 6.0) / 4.0);
          camX = U.lerp(16, -54, p); camY = U.lerp(44, 42, p); camZ = U.lerp(18, 28, p);
          tx = U.lerp(0, 12, p); ty = 30; tz = -220; fov = 45;
        } else {
          const p = U.easeInOutSine((lt - 10.0) / 3.5);
          camX = U.lerp(-54, 26, p); camY = U.lerp(42, 38, p); camZ = U.lerp(28, -12, p);
          tx = U.lerp(12, 0, p); ty = 32; tz = -210; fov = U.lerp(45, 40, p);
        }

        pushForestStageBase(sprites, extraParticles, t, 0.85);

        // 1. 木灵·翠（悬浮在大灵树前，缓缓向前飘近交付勾玉！）
        const suiZ = U.lerp(-295, -262, U.easeInOutSine(U.clamp(lt / 4.0, 0, 1)));
        const suiY = 14 + Math.sin(t * 2.4) * 5.5;
        sprites.push({
          tex: 'sui_down_' + (Math.floor(t * 3.0) % 3),
          x: 0, y: suiY, z: suiZ, w: 42, h: 58,
          billboard: true, alpha: 1.0,
          tint: [0.95, 1.10, 1.0], rimAmt: 0.55, rimColor: [0.42, 1.0, 0.72], emissive: 0.14,
        });

        // 2. 美铃（先面朝翠接收勾玉 -> 80.8s 转身倾听同伴劝阻 -> 84.5s 微笑踏前一步坚定表态！）
        const heroZ = lt < 10.2 ? -170 : U.lerp(-170, -192, U.easeOutCubic(U.clamp((lt - 10.2) / 1.4, 0, 1)));
        const heroMoving = lt >= 10.2 && lt < 11.6;
        const hwa = walkAnim(t, 0.36, heroMoving);
        let heroDir = 'up';
        if (lt >= 6.4 && lt < 9.9) heroDir = 'right'; // 转头看向劝阻的义天！
        else if (lt >= 9.9 && lt < 10.6) heroDir = 'down'; // 微微转面微笑
        sprites.push({
          tex: `hero_${heroDir}_${hwa.col}`,
          x: 0, y: hwa.bobY, z: heroZ, w: 41, h: 57,
          scaleX: hwa.scaleX, scaleY: hwa.scaleY, rotZ: hwa.rotZ,
          billboard: true, alpha: 1.0,
          tint: [1.0, 1.05, 1.0], rimAmt: 0.38, rimColor: [0.55, 1.0, 0.78],
        });

        // 3. 穗江津（立于左后侧抱刀沉重守护，6.3s 面向美铃微步前踏！）
        const zX = lt < 6.4 ? -86 : U.lerp(-86, -68, U.easeOutCubic(U.clamp((lt - 6.4) / 1.2, 0, 1)));
        const zwa = walkAnim(t, 0.42, lt >= 6.4 && lt < 7.6);
        sprites.push({
          tex: `zuietsu_${lt >= 6.2 ? 'right' : 'up'}_${zwa.col}`,
          x: zX, y: zwa.bobY, z: -158, w: 62, h: 58,
          scaleX: zwa.scaleX, scaleY: zwa.scaleY, rotZ: zwa.rotZ,
          billboard: true, alpha: 1.0, tint: [0.95, 0.98, 0.95], rimAmt: 0.28, rimColor: [0.55, 0.95, 0.78],
        });

        // 4. 狸妖首领·义天（焦急来回小步踱步劝阻，完全演活！）
        const gPace = lt >= 6.0 && lt < 10.0;
        const gX = gPace ? 78 + Math.sin((lt - 6.0) * 3.8) * 18 : 84;
        const gwa = walkAnim(t, 0.28, gPace);
        const gDir = gPace ? (Math.cos((lt - 6.0) * 3.8) > 0 ? 'right' : 'left') : 'up';
        sprites.push({
          tex: `giten_${gDir}_${gwa.col}`,
          x: gX, y: gwa.bobY, z: -155, w: 62, h: 58,
          scaleX: gwa.scaleX, scaleY: gwa.scaleY, rotZ: gwa.rotZ,
          billboard: true, alpha: 1.0, tint: [0.96, 1.0, 0.95], rimAmt: 0.28, rimColor: [0.55, 0.95, 0.78],
        });

        // 5. 真 3D 发光「明翠勾玉」自木灵翠掌心飘飞交到美铃怀中！
        if (lt >= 1.2 && lt <= 11.4) {
          const flyU = U.easeInOutCubic(U.clamp((lt - 2.0) / 3.8, 0, 1));
          const mx = Math.sin(flyU * Math.PI) * 14;
          const my = U.lerp(56, 38, flyU) + Math.sin(flyU * Math.PI) * 28 + Math.sin(t * 4.0) * 3;
          const mz = U.lerp(suiZ + 12, heroZ - 14, flyU);
          const ma = U.window(lt, 1.2, 11.4, 0.5, 0.6);
          sprites.push({
            tex: 'magatama_glow', x: mx, y: my, z: mz, w: 26, h: 34,
            billboard: true, alpha: ma,
            tint: [0.95, 1.15, 1.0], rimAmt: 0.5, rimColor: [0.4, 1.0, 0.72], emissive: 0.45, ignoreFog: 0.8,
          });
          // 勾玉周身螺旋翡翠微光
          for (let i = 0; i < 18; i++) {
            const a = t * 3.6 + i * 0.35;
            extraParticles.push([mx + Math.cos(a) * 16, my + 16 + Math.sin(a * 1.5) * 12, mz + Math.sin(a) * 16, 0.38, 1.0, 0.70, ma * 0.85, 3.6]);
          }
        }

        return {
          t, sceneMode: 'forest',
          cam: { x: camX + hh.x, y: camY + hh.y, z: camZ, tx, ty, tz, fov, roll: hh.roll },
          shakeWorldX: 0, shakeWorldY: 0, doorOpen: 0,
          hero: { x: 0, y: 20, z: heroZ }, heroGlow: 1.65, heroLightColor: [0.32, 1.0, 0.68],
          deity: { x: 0, y: 40, z: -470 }, deityLight: 1.45, deityColor: [0.32, 0.92, 0.65],
          flashLight: [0, 0, 0], domainReveal: 0,
          fogDensity: 0.00085, fogFrontZ: 120, fogPink: 0.16, fogHeightScale: 0.45,
          fogColorA: [0.14, 0.42, 0.34], fogColorB: [0.42, 0.86, 0.72],
          spriteFogColor: [0.032, 0.088, 0.085],
          sprites, fx3d, extraParticles,
          post: {
            t, bloomAmt: 0.82, chroma: 0, flash: 0, flashColor: [1, 1, 1],
            invert: 0, vignette: 0.32, heartPulse: 0, letterbox: 0.0, fade: 1.0, exposure: 1.12, desat: 0.06,
          },
          letterbox: 0.0,
          softDissolve,
          memoryFrame: { alpha: U.window(lt, 0.3, 13.2, 0.5, 0.5), tint: 'rgba(130, 245, 190, 0.22)', borderColor: 'rgba(145, 248, 200, 0.38)' },
          sceneTag: { zh: '回想 · 秘绿之森 · 大灵树', en: 'MEMORY — GIFT OF THE EMERALD MAGATAMA', accent: '#8df2c2', alpha: U.window(lt, 0.45, 12.8, 0.5, 0.5) },
        };
      }

      // =========================================================================
      // 【第三段】88.0s - 115.8s：S08-S09【举勾玉净化被识破 → 持剑格挡轰飞滑行 → 绝望压制！】
      // =========================================================================
      if (t < 115.8) {
        const hh = handheld(t, t < 99.0 ? 1.8 : 1.2);
        let camX, camY, camZ, tx, ty, tz, fov, roll = 0;
        let heroX = -6, heroY = 0, heroZ = -188;
        let heroTex = 'hero_idle_0', heroW = 74, heroH = 62, heroSX = 1, heroSY = 1, heroRotZ = 0;
        let heroGlow = 1.0, heroLightColor = [0.28, 1.0, 0.62];
        let deityZ = -740, deitySX = 1, deitySY = 1, deityLight = 2.4, fogPink = 0.72, fogDensity = 0.0011;
        let vignette = 0.52, desat = 0.06, exposure = 1.14, fade = 1.0;

        if (t < 92.4) {
          // S08 前半：美铃疾步前冲一步高举明翠勾玉尝试净化！（机位在 (-196,24,-214) 避开石墩，瞄准偏向左令美铃落于画面中右避开左侧勾玉窗！）
          const u = (t - 88.0) / 4.4;
          camX = U.lerp(-198, -182, u); camY = U.lerp(24, 28, u); camZ = U.lerp(-214, -206, u);
          tx = -22; ty = 18; tz = -240; fov = U.lerp(43, 40, u);
          if (t < 89.0) {
            const su = U.easeOutCubic((t - 88.0) / 1.0);
            heroZ = U.lerp(-188, -214, su);
            const wa = walkAnim(t, 0.25, true);
            heroTex = 'hero_up_' + wa.col; heroW = 40; heroH = 56;
            heroY = wa.bobY; heroSX = wa.scaleX; heroSY = wa.scaleY; heroRotZ = -0.10;
            pushSmokeBurst(sprites, t, 88.2, 0.7, -6, -188, 3, 18, 14, 0.45);
          } else {
            heroZ = -214;
            heroTex = t < 89.8 ? 'hero_useitem' : ('hero_cast_green_' + (Math.floor(t * 7.0) % 2));
            heroW = 78; heroH = 65;
            const pulse = Math.sin(t * 14) * 0.03;
            heroSY = 1.04 + pulse; heroSX = 0.96 - pulse;
            heroGlow = 2.1;
            // 真 3D 发光明翠勾玉在美铃举起的手掌上方旋转亮起！
            sprites.push({
              tex: 'magatama_glow', x: heroX - 10, y: 66 + Math.sin(t * 9) * 3, z: heroZ - 6,
              w: 24, h: 32, billboard: true, alpha: 0.96,
              tint: [0.95, 1.25, 1.0], rimAmt: 0.65, rimColor: [0.35, 1.0, 0.68], emissive: 0.55, ignoreFog: 0.85,
            });
            fx3d.push({
              type: 'ring', x: heroX, y: 42, z: heroZ, radius: 52 + Math.sin(t * 8) * 6,
              tiltX: 0.08, tiltZ: 0.05, param: t * 2.4, color: [0.32, 1.0, 0.68], alpha: 0.75, emissive: 0.95,
            });
          }
        } else if (t < 99.0) {
          // S08 后半：巨神冷笑前压 -> 94.85s 粉黑海啸扑来 -> 美铃举剑格挡(hero_guard) -> 95.9s 轰飞抛物线撞地滑行！
          const u = (t - 92.4) / 6.6;
          camX = U.lerp(110, 138, u); camY = U.lerp(42, 34, u); camZ = U.lerp(-35, 12, u);
          tx = -8; ty = U.lerp(185, 125, u); tz = U.lerp(-580, -420, u);
          fov = U.lerp(50, 54, u); roll = U.lerp(0, -0.032, u);
          deityZ = U.lerp(-740, -670, U.easeOutCubic(U.clamp((t - 92.4) / 2.6, 0, 1)));
          deitySY = 1.0 + U.smoothstep(93.8, 95.2, t) * 0.06;
          deityLight = U.lerp(2.5, 3.3, U.smoothstep(94.2, 95.5, t));
          fogPink = U.lerp(0.75, 1.22, U.smoothstep(94.4, 95.8, t));
          fogDensity = U.lerp(0.0011, 0.0016, U.smoothstep(94.4, 96.0, t));
          heroGlow = 0.55; heroLightColor = [0.95, 0.28, 0.62];

          if (t < 94.85) {
            heroZ = -214; heroTex = 'hero_cast_green_0'; heroW = 76; heroH = 64;
          } else if (t < 95.92) {
            // 举赤姬交叉死命格挡！身体压低颤抖微滑，脚底迸烟尘！
            const gu = (t - 94.85) / 1.07;
            heroZ = U.lerp(-214, -196, gu);
            heroTex = 'hero_guard_' + (Math.floor(t * 10) % 3);
            heroW = 78; heroH = 65;
            heroSX = 1.12; heroSY = 0.88;
            heroRotZ = 0.14 + U.shake1(t, 45, 2.1) * 0.06;
            pushSmokeBurst(sprites, t, 94.9, 1.1, heroX, heroZ, 6, 36, 28, 0.72, [0.96, 0.55, 0.82]);
          } else if (t < 97.45) {
            // 格挡崩碎！物理轰飞抛物线 + 落地滑行翻滚扬尘（落定在 (32, 0, -168) 完美衔接 S09 压制构图！）
            const ku = (t - 95.92) / 1.53;
            heroZ = U.lerp(-196, -168, U.easeOutCubic(ku));
            heroX = U.lerp(-6, 32, U.easeOutCubic(ku));
            if (ku < 0.45) {
              // 腾空受击抛飞！
              const airU = ku / 0.45;
              heroY = Math.sin(airU * Math.PI) * 34;
              heroTex = 'hero_dmg2'; heroW = 78; heroH = 65;
              heroSX = 0.90; heroSY = 1.12; heroRotZ = 0.34 * airU + 0.12;
            } else {
              // 砸地滑行减速 + 大片滑行烟尘！
              const skU = (ku - 0.45) / 0.55;
              heroY = 0;
              heroTex = skU < 0.4 ? 'hero_dmg' : 'hero_kneel_0';
              heroW = 78; heroH = 65;
              heroSX = U.lerp(1.25, 1.0, skU); heroSY = U.lerp(0.75, 1.0, skU);
              heroRotZ = U.lerp(0.18, 0, skU);
              pushSmokeBurst(sprites, t, 96.60, 1.25, heroX, heroZ, 9, 44, 52, 0.82, [0.92, 0.60, 0.80]);
            }
          } else {
            // 跌跪喘息
            heroX = 32; heroZ = -168; heroTex = 'hero_kneel_0'; heroW = 78; heroH = 65;
            heroSY = 1.0 + Math.sin(t * 5.0) * 0.03;
          }

          // 94.85-97.5s 粉黑海啸冲击波横扫大殿！
          if (t >= 94.85 && t <= 97.6) {
            const su = U.invLerp(94.85, 97.4, t);
            fx3d.push({
              type: 'shock', x: 0, y: 18, z: deityZ + 40,
              radius: 140 + U.easeOutExpo(su) * 980,
              color: [1.0, 0.22, 0.62], alpha: (1 - su) * 0.92, emissive: 1.45,
            });
            fx3d.push({
              type: 'beam', x0: 0, y0: 210, z0: deityZ + 20, x1: heroX, y1: 30, z1: heroZ,
              width: 82 * (1 - su * 0.6), color: [1.0, 0.18, 0.58], alpha: (1 - su) * 0.72, emissive: 1.35,
            });
          }
        } else {
          // S09 (99.0-115.8s)：重构经典同框压制构图！
          // 跪地喘息的美铃 (32,0,-168) 100% 清晰完整立于中右、对话框正上方，左中深处巨神俯压笼罩全殿！
          // 彻底移除尴尬大红球与僵硬激光棒，改用如烟似缕的 150 颗 3D 双螺旋暗粉红妖气丝带微粒与贴地轻柔压迫咒环！
          const u = (t - 99.0) / 16.8;
          camX = U.lerp(-86, -70, u); camY = U.lerp(24, 20, u); camZ = U.lerp(62, 30, u);
          tx = U.lerp(14, 18, u); ty = U.lerp(42, 38, u); tz = U.lerp(-460, -480, u);
          fov = U.lerp(50, 43, u); roll = U.lerp(-0.022, -0.068, u);

          deityZ = -670; deityLight = 2.75;
          // 窘迫期雾气步步暴涨、越涌越浓，从地面直翻半空几乎吞没整座神殿！
          fogPink = U.lerp(1.25, 2.35, U.easeInOutSine(u));
          const volFogPink = U.lerp(1.38, 2.95, U.easeInQuad(u));
          const s09FogFrontZ = U.lerp(110, 260, U.easeInOutSine(u));
          const s09FogHeight = U.lerp(1.35, 2.65, U.easeInOutSine(u));
          fogDensity = U.lerp(0.00145, 0.00225, u);
          vignette = U.lerp(0.62, 0.94, u); desat = U.lerp(0.10, 0.34, u); exposure = U.lerp(1.08, 0.90, u);
          fade = 1.0 - U.smoothstep(114.85, 115.32, t); // 114.85-115.32s 柔和沉黑进入 0.5s 真空静默！

          // 挂到外层局部状态用于返回
          this._s09Vol = volFogPink;
          this._s09Front = s09FogFrontZ;
          this._s09Height = s09FogHeight;

          heroX = 32; heroZ = -168; heroGlow = 0.52; heroLightColor = [1.0, 0.32, 0.65];
          const kIdx = Math.min(9, Math.floor(U.clamp((t - 99.0) / 14.5, 0, 0.999) * 10));
          heroTex = 'hero_kneel_' + kIdx; heroW = 78; heroH = 65;
          // 真实的窒息喘息起伏与挣扎微颤
          const gasp = Math.sin(t * 4.2);
          heroSY = 1.0 + gasp * 0.04; heroSX = 1.0 - gasp * 0.03;
          heroRotZ = U.shake1(t, 22, 4.1) * 0.022;

          // 有机、阴森如烟似缕的精力抽离丝带（150 颗 3 条蜿蜒丝绸螺旋粒子，从跪地美铃周身袅袅升腾汇入巨神！）
          const str = U.window(t, 99.2, 115.0, 1.0, 0.45);
          // 贴地极轻柔压迫咒环（仅勾勒膝下神域束缚感，绝不挡主体！）
          fx3d.push({
            type: 'ring', x: heroX, y: 3, z: heroZ,
            radius: 64 - Math.sin(t * 1.8) * 8,
            tiltX: 0.0, tiltZ: 0.0, param: -t * 1.1,
            color: [0.95, 0.24, 0.58], alpha: str * 0.34, emissive: 0.45,
          });
          for (let i = 0; i < 150; i++) {
            const ribbon = i % 3; // 3 条错落蜿蜒的妖气丝带
            const s = i * 4.19 + ribbon * 13.7;
            const pu = ((t * (0.28 + ribbon * 0.04) + (i / 150)) % 1.0);
            const curveAmp = Math.sin(pu * Math.PI);
            const angle = pu * 9.5 + ribbon * 2.094 - t * 2.2;
            const rad = (12 + 34 * curveAmp) * (0.7 + 0.5 * U.hash(s));
            const baseX = U.lerp(heroX, (ribbon - 1) * 56, U.easeInOutSine(pu));
            const baseY = U.lerp(22, 235 + (ribbon - 1) * 26, Math.pow(pu, 0.88)) + curveAmp * 32;
            const baseZ = U.lerp(heroZ, deityZ + 28, pu);
            const px = baseX + Math.cos(angle) * rad;
            const py = baseY + Math.sin(angle) * rad * 0.45;
            const pz = baseZ + Math.sin(angle) * rad * 0.35;
            const isPale = i % 4 === 0;
            extraParticles.push([
              px, py, pz,
              1.0,
              isPale ? 0.65 : 0.32,
              isPale ? 0.86 : 0.68,
              str * curveAmp * (0.45 + 0.45 * U.hash(s + 2)),
              2.2 + U.hash(s + 3) * 2.4,
            ]);
          }
        }

        sprites.push({
          tex: heroTex, x: heroX, y: heroY, z: heroZ, w: heroW, h: heroH,
          scaleX: heroSX, scaleY: heroSY, rotZ: heroRotZ,
          billboard: true, alpha: 1.0,
          tint: [0.98, 0.90, 0.95], rimAmt: 0.48, rimColor: heroLightColor, emissive: 0.05,
        });
        pushDeity(sprites, t, { x: 0, z: deityZ, vis: 0.92, scaleX: deitySX, scaleY: deitySY, light: deityLight });

        // 同伴担忧回响怀旧双曝（104.6-111.2s，放在左侧偏上绝不遮挡中右跪地美铃！）
        let flashback = null;
        if (t >= 104.6 && t <= 107.7) {
          flashback = { mode: 'carousel', tex: t < 106.1 ? 'flashback_1' : 'flashback_3', side: -1, alpha: U.window(t, 104.6, 107.7, 0.5, 0.5) };
        } else if (t >= 107.9 && t <= 111.2) {
          flashback = { mode: 'carousel', tex: t < 109.6 ? 'flashback_4' : 'flashback_5', side: -1, alpha: U.window(t, 107.9, 111.2, 0.5, 0.5) };
        }

        return {
          t, sceneMode: 'shrine',
          cam: {
            x: camX + hh.x, y: camY + hh.y, z: camZ,
            tx: tx + hh.x * 0.3, ty: ty + hh.y * 0.3, tz,
            fov: fov + imp.fovKick - heart * 0.65, roll: roll + hh.roll,
          },
          shakeWorldX: imp.sx, shakeWorldY: imp.sy, doorOpen: 0,
          hero: { x: heroX, y: heroY, z: heroZ }, heroGlow, heroLightColor,
          deity: { x: 0, y: 10, z: deityZ }, deityLight, deityColor: [1.0, 0.22, 0.54],
          flashLight, domainReveal: 0.78,
          fogDensity,
          fogFrontZ: t >= 99.0 ? this._s09Front : 140,
          fogPink,
          volFogPink: t >= 99.0 ? this._s09Vol : fogPink,
          fogHeightScale: t >= 99.0 ? this._s09Height : 1.35,
          spriteFogColor: [0.18, 0.042, 0.11],
          sprites, fx3d, extraParticles,
          post: {
            t, bloomAmt: 0.86, chroma: imp.chroma + heart * 0.003 + (t >= 99 ? 0.0022 : 0),
            flash: imp.flash, flashColor: imp.flashColor,
            invert: imp.invert, vignette, heartPulse: heart,
            letterbox: 0.0, fade, exposure, desat,
          },
          letterbox: 0.0,
          softDissolve,
          flashback,
          artifactCutin: (t >= 88.9 && t <= 95.3) ? {
            side: 'left', texA: 'magatama_calm', texB: 'magatama_glow',
            alpha: U.window(t, 88.9, 95.3, 0.3, 0.25), slide: U.invLerp(88.9, 89.5, t),
            mix: U.smoothstep(89.3, 90.6, t) * (1 - U.smoothstep(94.8, 95.25, t)),
            vibe: 0.25, accent: '#76ffb8', bgTint: 'rgba(10, 48, 34, 0.92)', label: '明翠的勾玉 【灵树净光】',
          } : null,
        };
      }

      // =========================================================================
      // 【第四段】115.8s - 132.5s：S10【真 3D 双线一 · 外界月下秘绿之森：业叶登场飙戏！】
      // 全员真 3D 走位表演：义天焦急踱步、银铃响起白毛九尾仙狐业叶踱步走出树影、众人惊转质问、业叶冷峻宣言！
      // =========================================================================
      if (t < 132.5) {
        const lt = t - 115.8; // 0 .. 16.7s
        const hh = handheld(t, 1.3);

        let camX, camY, camZ, tx, ty, tz, fov;
        if (lt < 5.0) {
          // 开场对准树下焦急踱步的义天、翠与穗江津
          const p = U.easeInOutSine(lt / 5.0);
          camX = U.lerp(-58, -18, p); camY = U.lerp(58, 50, p); camZ = U.lerp(56, 28, p);
          tx = U.lerp(-18, 10, p); ty = 48; tz = -220; fov = 46;
        } else if (lt < 10.2) {
          // 业叶自右侧树影走入，镜头随业叶步伐平滑横摇带入全员对峙！
          const p = U.easeInOutCubic((lt - 5.0) / 5.2);
          camX = U.lerp(-18, 62, p); camY = U.lerp(50, 44, p); camZ = U.lerp(28, -2, p);
          tx = U.lerp(10, 42, p); ty = U.lerp(48, 44, p); tz = -200; fov = U.lerp(46, 42, p);
        } else {
          // 业叶「机会，是亲手制造出来的」稳重中景（保持合适景别令右侧 3D 业叶完整立于对话框上方，左侧留足空间给全身立绘！）
          const p = U.easeInOutSine((lt - 10.2) / 6.5);
          camX = U.lerp(62, 68, p); camY = U.lerp(44, 40, p); camZ = U.lerp(-2, -14, p);
          tx = U.lerp(42, 48, p); ty = U.lerp(40, 34, p); tz = -188; fov = U.lerp(42, 40, p);
        }

        pushForestStageBase(sprites, extraParticles, t, 0.35);

        // 1. 木灵·翠（树下感应美铃断联，微颤忧心）
        sprites.push({
          tex: 'sui_down_' + (Math.floor(t * 2.5) % 3),
          x: -24, y: 12 + Math.sin(t * 2.2) * 4, z: -285, w: 42, h: 58,
          billboard: true, alpha: 1.0, tint: [0.85, 1.0, 0.96], rimAmt: 0.42, rimColor: [0.55, 0.92, 1.0],
        });

        // 2. 狸妖首领·义天（0-5.8s 焦急左右来回踱步 -> 6.0s 听到银铃猛然转身冲向右侧业叶质问！）
        let gX, gDir, gMov;
        if (lt < 5.6) {
          gX = -46 + Math.sin(lt * 3.4) * 28;
          gDir = Math.cos(lt * 3.4) > 0 ? 'right' : 'left';
          gMov = true;
        } else if (lt < 7.0) {
          const pu = U.easeOutCubic((lt - 5.6) / 1.4);
          gX = U.lerp(-22, 12, pu); gDir = 'right'; gMov = true;
        } else {
          gX = 12; gDir = 'right'; gMov = false;
        }
        const gwa = walkAnim(t, 0.28, gMov);
        sprites.push({
          tex: `giten_${gDir}_${gwa.col}`, x: gX, y: gwa.bobY, z: -182, w: 62, h: 58,
          scaleX: gwa.scaleX, scaleY: gwa.scaleY, rotZ: gwa.rotZ,
          billboard: true, alpha: 1.0, tint: [0.92, 0.96, 1.0], rimAmt: 0.32, rimColor: [0.65, 0.86, 1.0],
        });

        // 3. 穗江津（护在左侧，6.0s 闻声疾步向前半步持刀质问业叶！）
        const zMov = lt >= 6.1 && lt < 7.3;
        const zX = lt < 6.1 ? -96 : U.lerp(-96, -54, U.easeOutCubic(U.clamp((lt - 6.1) / 1.2, 0, 1)));
        const zwa = walkAnim(t, 0.34, zMov);
        sprites.push({
          tex: `zuietsu_${lt >= 5.5 ? 'right' : 'up'}_${zwa.col}`, x: zX, y: zwa.bobY, z: -195, w: 62, h: 58,
          scaleX: zwa.scaleX, scaleY: zwa.scaleY, rotZ: zwa.rotZ,
          billboard: true, alpha: 1.0, tint: [0.90, 0.95, 1.0], rimAmt: 0.32, rimColor: [0.65, 0.86, 1.0],
        });

        // 4. 白毛九尾仙狐·业叶（4.7s 随金铃声优雅踏出右侧树影，九尾轻摇走到空地中央右侧定步转身！）
        if (lt >= 4.4) {
          const nWalkU = U.clamp((lt - 4.7) / 4.2, 0, 1);
          const nX = U.lerp(245, 92, U.easeOutCubic(nWalkU));
          const nMov = lt >= 4.7 && lt < 8.9;
          const nwa = walkAnim(t, 0.44, nMov);
          const nDir = nMov ? 'left' : (lt >= 10.6 ? 'down' : 'left');
          sprites.push({
            tex: `nariha_${nDir}_${nwa.col}`, x: nX, y: nwa.bobY, z: -185, w: 66, h: 62,
            scaleX: nwa.scaleX, scaleY: nwa.scaleY, rotZ: nwa.rotZ,
            billboard: true, alpha: U.smoothstep(4.4, 5.1, lt),
            tint: [1.05, 1.08, 1.15], rimAmt: 0.62, rimColor: [0.72, 0.92, 1.0], emissive: 0.10,
          });
          // 业叶周身冷银仙狐灵尘
          for (let i = 0; i < 20; i++) {
            const a = t * 1.8 + i * 0.31;
            extraParticles.push([nX + Math.cos(a) * 34, 10 + ((i * 17 + t * 22) % 68), -185 + Math.sin(a) * 28, 0.78, 0.94, 1.0, 0.65, 3.2]);
          }
        }

        const fade = U.smoothstep(0.0, 0.85, lt);
        return {
          t, sceneMode: 'forest',
          cam: { x: camX + hh.x, y: camY + hh.y, z: camZ, tx, ty, tz, fov, roll: hh.roll },
          shakeWorldX: 0, shakeWorldY: 0, doorOpen: 0,
          hero: { x: 92, y: 20, z: -185 }, heroGlow: 1.5, heroLightColor: [0.68, 0.88, 1.0],
          deity: { x: 0, y: 40, z: -470 }, deityLight: 1.15, deityColor: [0.35, 0.82, 0.95],
          flashLight: [0, 0, 0], domainReveal: 0,
          fogDensity: 0.00088, fogFrontZ: 140, fogPink: 0.14, fogHeightScale: 0.45,
          fogColorA: [0.10, 0.25, 0.38], fogColorB: [0.46, 0.78, 0.98],
          spriteFogColor: [0.025, 0.068, 0.088],
          sprites, fx3d, extraParticles,
          post: {
            t, bloomAmt: 0.84, chroma: 0, flash: 0, flashColor: [1, 1, 1], invert: 0,
            vignette: 0.36, heartPulse: 0, letterbox: 0.0, fade, exposure: 1.14, desat: 0.04,
          },
          letterbox: 0.0,
          softDissolve,
          sceneTag: { zh: '外界 · 秘绿之森 · 大灵树前', en: 'OUTSIDE — THE GREAT SPIRIT TREE', accent: '#b6dcff', alpha: U.window(lt, 0.55, 9.7, 0.5, 0.5) },
          // 10.2s 业叶宣言「机会是亲手制造出来的」时，在左侧柔和叠加原版白毛九尾仙狐大立绘彰显气场（标牌已提前淡出，100%零重叠！）
          dramaCutin: (lt >= 10.2) ? {
            tex: 'nariha_full', side: 'left', x: 76, y: 122, h: 660,
            alpha: U.window(lt, 10.2, 16.5, 0.65, 0.45) * 0.94,
            slide: U.invLerp(10.2, 11.4, lt),
            glow: 'rgba(175, 224, 255, 0.78)', featherBottom: false,
          } : null,
        };
      }

      // =========================================================================
      // 【第五段】132.5s - 142.0s：S11【暗殿逆转 · 业叶金白封印自巨神体内轰然炸裂！】
      // =========================================================================
      if (t < 142.0) {
        const lt = t - 132.5;
        const hh = handheld(t, 1.8);
        const sealed = t >= 135.0;

        let camX, camY, camZ, tx, ty, tz, fov;
        if (t < 138.4) {
          const p = U.clamp(lt / 5.9, 0, 1);
          camX = U.lerp(36, 22, p); camY = U.lerp(38, 46, p); camZ = U.lerp(-42, -16, p);
          tx = 0; ty = U.lerp(225, 268, p); tz = -740; fov = U.lerp(52, 57, p);
        } else {
          // 138.4s 反打美铃震惊抬头、双手撑地颤抖起身的英雄镜头（机位 (-195,22,-218) 已验证零遮挡完美构图！）
          const p = U.easeInOutSine((t - 138.4) / 3.6);
          camX = U.lerp(-195, -180, p); camY = U.lerp(22, 26, p); camZ = U.lerp(-218, -206, p);
          tx = -6; ty = U.lerp(11, 16, p); tz = -188; fov = U.lerp(40, 37, p);
        }

        // 巨神爆炸痉挛 + 被炸退！
        const expU = sealed ? U.clamp((t - 135.0) / 1.8, 0, 1) : 0;
        const deityZ = sealed ? U.lerp(-670, -750, U.easeOutExpo(expU)) : -670;
        const deityTremble = sealed ? U.lerp(18, 5, expU) : 0;
        const deityRotZ = sealed ? Math.sin((t - 135.0) * 26) * 0.055 * (1 - expU * 0.7) : 0;
        const deitySX = sealed ? 1.0 + Math.sin((t - 135.0) * 32) * 0.06 * (1 - expU * 0.6) : 1.04;
        const deitySY = sealed ? 1.0 - Math.sin((t - 135.0) * 32) * 0.05 * (1 - expU * 0.6) : 1.04;

        pushDeity(sprites, t, {
          x: 0, z: deityZ, vis: 0.94, sealed,
          tremble: deityTremble, rotZ: deityRotZ, scaleX: deitySX, scaleY: deitySY,
          light: sealed ? 1.6 : 3.0,
        });

        // 美铃在 138.4-142.0s 真实演活：从跪地 -> 撑膝颤抖 -> 咬牙站定 (hero_kneel -> hero_dmg -> hero_win)！
        let heroTex = 'hero_kneel_1', heroSX = 1, heroSY = 1, heroRotZ = 0;
        if (t >= 138.4) {
          const ru = (t - 138.4) / 3.6;
          if (ru < 0.28) {
            heroTex = 'hero_kneel_0';
            heroSY = U.lerp(0.92, 1.04, ru / 0.28);
            heroRotZ = U.shake1(t, 32, 1.2) * 0.03;
          } else if (ru < 0.52) {
            heroTex = 'hero_dmg';
            const u2 = (ru - 0.28) / 0.24;
            heroSY = U.lerp(0.84, 1.08, u2); heroSX = U.lerp(1.14, 0.95, u2);
            pushSmokeBurst(sprites, t, 139.2, 0.7, -6, -188, 3, 20, 14, 0.45);
          } else {
            heroTex = 'hero_win';
            const u3 = (ru - 0.52) / 0.48;
            heroSY = 1.0 + Math.sin(u3 * Math.PI) * 0.04;
          }
        }
        sprites.push({
          tex: heroTex, x: -6, y: 0, z: -188, w: 74, h: 62,
          scaleX: heroSX, scaleY: heroSY, rotZ: heroRotZ,
          billboard: true, alpha: 1.0,
          tint: [1.05, 0.98, 0.90], rimAmt: 0.58, rimColor: [1.0, 0.90, 0.55], emissive: 0.06,
        });

        // 135.0s 业叶三道纤细锐利 3D 旋转金色符文封印环轰然展开！
        if (sealed) {
          const ra = U.smoothstep(135.0, 135.25, t);
          const rings = [
            { y: 120, rad: 275, tx: 0.14,  tz: 0.12,  spd: 1.1 },
            { y: 265, rad: 315, tx: -0.18, tz: -0.16, spd: -1.3 },
            { y: 410, rad: 245, tx: 0.22,  tz: 0.18,  spd: 1.5 },
          ];
          for (let i = 0; i < rings.length; i++) {
            const rc = rings[i];
            fx3d.push({
              type: 'ring', x: 0, y: rc.y, z: deityZ + 18,
              radius: rc.rad * U.lerp(1.35, 1.0, U.easeOutExpo(expU)),
              tiltX: rc.tx, tiltZ: rc.tz, param: t * rc.spd + i * 2.1,
              color: [1.0, 0.84, 0.36], alpha: ra * 0.72, emissive: 0.72,
            });
          }
          if (t <= 137.8) {
            const su = U.invLerp(135.0, 137.6, t);
            fx3d.push({
              type: 'shock', x: 0, y: 14, z: deityZ,
              radius: 120 + U.easeOutExpo(su) * 980,
              color: [1.0, 0.88, 0.48], alpha: (1 - su) * 0.85, emissive: 0.95,
            });
          }
          for (let i = 0; i < 64; i++) {
            const s = i * 6.13 + 30.1;
            const ang = t * (0.8 + U.hash(s) * 0.8) + s;
            const rad = 210 + U.hash(s + 1) * 145;
            const py = ((U.hash(s + 2) * 520 + t * 55) % 540) + 12;
            extraParticles.push([Math.cos(ang) * rad, py, deityZ + Math.sin(ang) * rad * 0.45, 1.0, 0.90, 0.56, ra * 0.82, 3.6]);
          }
        }

        const fogPink = sealed ? U.lerp(1.10, 0.32, U.easeOutExpo(expU)) : 1.12;
        return {
          t, sceneMode: 'shrine',
          cam: {
            x: camX + hh.x, y: camY + hh.y, z: camZ,
            tx: tx + hh.x * 0.3, ty: ty + hh.y * 0.3, tz,
            fov: fov + imp.fovKick, roll: hh.roll,
          },
          shakeWorldX: imp.sx, shakeWorldY: imp.sy, doorOpen: 0,
          hero: { x: -6, y: 0, z: -188 }, heroGlow: sealed ? 1.25 : 0.45,
          heroLightColor: sealed ? [1.0, 0.88, 0.52] : [0.85, 0.25, 0.52],
          deity: { x: 0, y: 10, z: deityZ }, deityLight: sealed ? 1.55 : 2.8,
          deityColor: sealed ? [1.0, 0.85, 0.45] : [1.0, 0.22, 0.54],
          flashLight, domainReveal: 0.72,
          fogDensity: sealed ? 0.00085 : 0.0014, fogFrontZ: sealed ? -420 : 120, fogPink, fogHeightScale: 0.85,
          spriteFogColor: [U.lerp(0.015, 0.16, fogPink), U.lerp(0.012, 0.038, fogPink), U.lerp(0.024, 0.10, fogPink)],
          sprites, fx3d, extraParticles,
          post: {
            t, bloomAmt: 0.88, chroma: imp.chroma, flash: imp.flash, flashColor: imp.flashColor,
            invert: imp.invert, vignette: sealed ? 0.44 : 0.58, heartPulse: 0,
            letterbox: 0.0, fade: 1.0, exposure: 1.14, desat: 0.03,
          },
          letterbox: 0.0,
          softDissolve,
        };
      }

      // =========================================================================
      // 【第六段】142.0s - 164.0s：S12【双线二 · 业叶阴阳反转真相 & 真 3D 加雷兹雪峰实演！】
      // 142.0-148.2s 秘绿之森业叶绽放金白仙光揭秘 -> 148.2-159.0s 真 3D 雪峰青年踏雪走近植入暗印 -> 159.0-164.0s 业叶托付！
      // =========================================================================
      if (t < 164.0) {
        const hh = handheld(t, 1.3);

        if (t < 148.2 || t >= 159.0) {
          // 秘绿之森 3D 实演：业叶施展金白仙术流光揭秘 / 结尾望天微笑托付
          const isOutro = t >= 159.0;
          const lt = isOutro ? (t - 159.0) : (t - 142.0);
          const camX = isOutro ? U.lerp(66, 84, lt / 5.0) : U.lerp(54, 72, lt / 6.2);
          const camY = isOutro ? 40 : 44;
          const camZ = isOutro ? U.lerp(-36, -64, lt / 5.0) : U.lerp(-14, -44, lt / 6.2);
          const tx = isOutro ? 88 : 54;
          const ty = isOutro ? 48 : 42;
          const tz = -188;

          pushForestStageBase(sprites, extraParticles, t, 0.45);
          sprites.push({ tex: 'sui_down_1', x: -24, y: 12 + Math.sin(t * 2.2) * 4, z: -285, w: 42, h: 58, billboard: true, alpha: 1.0, tint: [0.88, 1.0, 0.96] });
          sprites.push({ tex: 'giten_right_1', x: 12, y: 0, z: -182, w: 62, h: 58, billboard: true, alpha: 1.0, tint: [0.92, 0.96, 1.0] });
          sprites.push({ tex: 'zuietsu_right_1', x: -54, y: 0, z: -195, w: 62, h: 58, billboard: true, alpha: 1.0, tint: [0.92, 0.96, 1.0] });

          const nwa = walkAnim(t, 0.45, false);
          sprites.push({
            tex: isOutro ? 'nariha_up_1' : 'nariha_down_' + (Math.floor(t * 2.5) % 3),
            x: 92, y: nwa.bobY, z: -185, w: 66, h: 62, scaleX: nwa.scaleX, scaleY: nwa.scaleY,
            billboard: true, alpha: 1.0,
            tint: [1.08, 1.08, 1.12], rimAmt: 0.72, rimColor: [1.0, 0.92, 0.65], emissive: 0.14,
          });
          // 业叶指尖升起金白仙狐术式环呼应暗殿封印！
          if (!isOutro) {
            fx3d.push({
              type: 'ring', x: 92, y: 46, z: -185, radius: 56, tiltX: 0.25, tiltZ: -0.15,
              param: t * 2.2, color: [1.0, 0.88, 0.48], alpha: 0.78, emissive: 0.95,
            });
          }

          return {
            t, sceneMode: 'forest',
            cam: { x: camX + hh.x, y: camY + hh.y, z: camZ, tx, ty, tz, fov: isOutro ? 36 : 40, roll: hh.roll },
            shakeWorldX: 0, shakeWorldY: 0, doorOpen: 0,
            hero: { x: 92, y: 20, z: -185 }, heroGlow: 1.85, heroLightColor: [1.0, 0.92, 0.68],
            deity: { x: 0, y: 40, z: -470 }, deityLight: 1.1, deityColor: [0.35, 0.82, 0.95],
            flashLight: [0, 0, 0], domainReveal: 0,
            fogDensity: 0.00085, fogFrontZ: 140, fogPink: 0.14, fogHeightScale: 0.45,
            fogColorA: [0.10, 0.25, 0.38], fogColorB: [0.46, 0.78, 0.98],
            spriteFogColor: [0.025, 0.068, 0.088],
            sprites, fx3d, extraParticles,
            post: {
              t, bloomAmt: 0.84, chroma: 0, flash: 0, flashColor: [1, 1, 1],
              invert: 0, vignette: 0.36, heartPulse: 0, letterbox: 0.0, fade: 1.0, exposure: 1.14, desat: 0.03,
            },
            letterbox: 0.0,
            softDissolve,
            sceneTag: isOutro ? null : { zh: '外界 · 秘绿之森 · 大灵树前', en: 'OUTSIDE — THE GREAT SPIRIT TREE', accent: '#ffe5a8', alpha: U.window(lt, 0.35, 5.6, 0.45, 0.45) },
            dramaCutin: isOutro ? {
              tex: 'nariha_full', side: 'left', x: 76, y: 122, h: 660,
              alpha: U.window(lt, 0.2, 4.8, 0.4, 0.4) * 0.92, slide: U.invLerp(0.1, 1.0, lt),
              glow: 'rgba(255, 232, 165, 0.72)', featherBottom: false,
            } : null,
          };
        } else {
          // === 真 3D 加雷兹山脉雪峰石庙实演回忆（148.2 - 159.0s）！！！===
          // 皑皑雪原、古老石庙鸟居、3D 漫天暴风雪、熟睡美铃、发梢系金铃的白发青年踏雪走近并亲手将金白九尾暗印送入美铃心口！
          const lt = t - 148.2; // 0 .. 10.8s
          const p = U.easeInOutSine(lt / 10.8);
          const camX = U.lerp(42, -18, p);
          const camY = U.lerp(56, 36, p);
          const camZ = U.lerp(44, -22, p);
          const tx = U.lerp(18, -8, p);
          const ty = U.lerp(36, 26, p);
          const tz = -215;
          const fov = U.lerp(46, 38, p);

          // 1. 熟睡在雪庙石阶前的美铃（温暖微弱呼吸起伏）
          const sleepBr = Math.sin(t * 2.1);
          sprites.push({
            tex: 'hero_kneel_0', x: -34, y: 0, z: -215, w: 72, h: 60,
            scaleX: 1.0 - sleepBr * 0.02, scaleY: 1.0 + sleepBr * 0.025,
            billboard: true, alpha: 1.0,
            tint: [1.02, 0.98, 0.96], rimAmt: 0.48, rimColor: [1.0, 0.92, 0.72], emissive: 0.04,
          });

          // 2. 发梢系金铃的白发青年（0-4.2s 踏雪一步步走近 -> 停步面向左侧沉睡的美铃温柔俯身施法！）
          const yWalkU = U.clamp(lt / 4.2, 0, 1);
          const yX = U.lerp(158, 26, U.easeOutCubic(yWalkU));
          const yZ = U.lerp(-180, -212, U.easeOutCubic(yWalkU));
          const yMov = lt < 4.2;
          const ywa = walkAnim(t, 0.46, yMov);
          const yDir = 'left'; // 始终温柔望向左侧沉睡的美铃！
          const yLean = !yMov ? -0.07 * U.smoothstep(4.2, 5.2, lt) : ywa.rotZ;
          sprites.push({
            tex: `youth_${yDir}_${ywa.col}`, x: yX, y: ywa.bobY, z: yZ, w: 42, h: 58,
            scaleX: ywa.scaleX, scaleY: ywa.scaleY, rotZ: yLean,
            billboard: true, alpha: 1.0,
            tint: [1.05, 1.04, 1.08], rimAmt: 0.62, rimColor: [1.0, 0.94, 0.72], emissive: 0.08,
          });

          // 3. 4.8s -> 9.8s：丝滑温柔的真 3D 金白九尾封咒弧光 + 星芒微尘飘落融入沉睡美铃心口！
          if (lt >= 4.8) {
            const iu = U.clamp((lt - 4.8) / 4.4, 0, 1);
            const eu = U.easeInOutCubic(iu);
            const bez = (s, a, b, c) => (1 - s) * (1 - s) * a + 2 * (1 - s) * s * b + s * s * c;
            // 柔和连续的二次贝塞尔星辉流（丝滑无尖角！）
            for (let i = 0; i < 48; i++) {
              const frac = i / 47;
              const s = frac * eu;
              const px = bez(s, 14, -10, -34) + (U.hash(i * 3.1) - 0.5) * 3.5;
              const py = bez(s, 32, 64, 18) + (U.hash(i * 5.7) - 0.5) * 3.5;
              const pz = bez(s, -212, -214, -215) + (U.hash(i * 7.3) - 0.5) * 3.0;
              const headBoost = frac > 0.92 ? 1.8 : 1.0;
              extraParticles.push([px, py, pz, 1.0, 0.93, 0.64, (0.25 + 0.75 * frac) * 0.90, (2.6 + frac * 2.8) * headBoost]);
            }
            // 融入美铃心口后的同心 3D 金白仙狐封印环！
            if (iu > 0.68) {
              const ru = U.invLerp(0.68, 1.0, iu);
              fx3d.push({
                type: 'ring', x: -34, y: 12, z: -215,
                radius: 26 + U.easeOutCubic(ru) * 115,
                tiltX: 0.0, tiltZ: 0.0, param: t * 1.8,
                color: [1.0, 0.90, 0.56], alpha: (1 - ru * 0.5) * 0.85, emissive: 0.95,
              });
            }
          }

          // 4. 130 颗真 3D 漫天斜吹暴风雪粒子！
          for (let i = 0; i < 130; i++) {
            const s = i * 7.13 + 42.1;
            const px = (((U.hash(s) * 900 - t * (55 + U.hash(s + 1) * 45)) % 900) + 900) % 900 - 450;
            const py = (((U.hash(s + 2) * 340 - t * (32 + U.hash(s + 3) * 28)) % 340) + 340) % 340 + 4;
            const pz = -520 + U.hash(s + 4) * 580;
            extraParticles.push([px, py, pz, 0.95, 0.98, 1.0, 0.45 + 0.45 * U.hash(s + 5), 2.8 + U.hash(s + 6) * 2.4]);
          }

          return {
            t, sceneMode: 'snow',
            cam: { x: camX + hh.x, y: camY + hh.y, z: camZ, tx, ty, tz, fov, roll: hh.roll },
            shakeWorldX: 0, shakeWorldY: 0, doorOpen: 0,
            hero: { x: -10, y: 20, z: -215 }, heroGlow: 1.9, heroLightColor: [1.0, 0.90, 0.62],
            deity: { x: 0, y: 80, z: -420 }, deityLight: 0.95, deityColor: [0.75, 0.86, 1.0],
            flashLight: [0, 0, 0], domainReveal: 0,
            fogDensity: 0.00095, fogFrontZ: 180, fogPink: 0.14, fogHeightScale: 0.48,
            fogColorA: [0.42, 0.50, 0.66], fogColorB: [0.85, 0.90, 0.98],
            spriteFogColor: [0.14, 0.19, 0.28],
            sprites, fx3d, extraParticles,
            post: {
              t, bloomAmt: 0.84, chroma: 0, flash: 0, flashColor: [1, 1, 1],
              invert: 0, vignette: 0.30, heartPulse: 0, letterbox: 0.0, fade: 1.0, exposure: 1.12, desat: 0.04,
            },
            letterbox: 0.0,
            softDissolve,
            memoryFrame: { alpha: U.window(lt, 0.35, 10.45, 0.5, 0.5), tint: 'rgba(255, 240, 206, 0.28)', borderColor: 'rgba(255, 236, 192, 0.42)' },
            sceneTag: { zh: '回想 · 加雷兹山脉雪顶', en: 'MEMORY — MT. GALEZ SUMMIT', accent: '#ffe8b8', alpha: U.window(lt, 0.45, 10.2, 0.5, 0.5) },
            // 4.5s 起在右侧优雅羽化显现发梢系铃青年立绘，让观众一眼认出与师父业叶一模一样的金铃铛！
            dramaCutin: (lt >= 4.5) ? {
              tex: 'face_youth', side: 'right', x: 1320, y: 155, h: 490,
              alpha: U.window(lt, 4.5, 10.5, 0.65, 0.45) * 0.92, slide: U.invLerp(4.5, 5.6, lt),
              glow: 'rgba(255, 240, 198, 0.72)', featherBottom: true,
            } : null,
          };
        }
      }

      // =========================================================================
      // 【第七段】164.0s - 212.0s：S13-S14【双宝 3D 实演觉醒 · 天姬 7 帧重铸 · 天地一闪残影斩退 · 终战定格！】
      // =========================================================================
      const hh = handheld(t, t >= 206.0 ? 0.6 : 1.5);
      const sealed = t < 198.52;
      let camX, camY, camZ, tx, ty, tz, fov, roll = 0;
      let heroX = -6, heroY = 0, heroZ = -188;
      let heroTex = 'hero_idle_0', heroW = 76, heroH = 64, heroSX = 1, heroSY = 1, heroRotZ = 0;
      let heroGlow = 2.0, heroLightColor = [0.25, 1.0, 0.60];
      let deityZ = -750, deityTremble = sealed ? 4.5 : 0, deityRotZ = 0, deitySX = 1, deitySY = 1;
      let deityLight = sealed ? 1.5 : 2.75, fogPink = 0.78, volFogPink = 1.25, fogFrontZ = 140, fogHeightScale = 1.65;
      let fogDensity = 0.00095, exposure = 1.14, bloomAmt = 0.88;
      let fogClear = [0, 0, 0, 0];
      let fogSlash = [0, 0, 0, 0];

      if (t < 167.2) {
        // S13-A 起身振袖蓄势！（机位在左前红柱长廊，美铃立于对话框上方安全区！）
        const u = (t - 164.0) / 3.2;
        camX = U.lerp(-180, -155, u); camY = U.lerp(24, 28, u); camZ = U.lerp(-215, -200, u);
        tx = -6; ty = 16; tz = -188; fov = U.lerp(39, 37, u);
        heroTex = t < 165.8 ? 'hero_win' : ('hero_idle_' + (Math.floor(t * 6) % 6));
        heroSY = 1.0 + Math.sin(t * 5) * 0.02;
        heroGlow = 1.6; heroLightColor = [0.45, 1.0, 0.72];
      } else if (t < 174.4) {
        // S13-B 蓄力下蹲 -> 轰然弹跳腾空 + 翠绿残影 + 真 3D 明翠勾玉全力解放！
        const u = (t - 167.2) / 7.2;
        camX = U.lerp(-82, -124, u); camY = U.lerp(76, 94, u); camZ = U.lerp(-6, -24, u);
        tx = U.lerp(-32, -8, u); ty = U.lerp(90, 126, u); tz = U.lerp(-420, -480, u);
        fov = U.lerp(48, 50, u);

        if (t < 167.5) {
          // 0.3s 下蹲蓄力预备动作（Squash！）
          const cu = (t - 167.2) / 0.3;
          heroY = 0; heroTex = 'hero_useitem';
          heroSX = U.lerp(1.0, 1.24, cu); heroSY = U.lerp(1.0, 0.76, cu); heroRotZ = -0.08 * cu;
        } else if (t < 168.45) {
          // 弹射起跳拉伸（Stretch + 地面尘浪 + 4 道翠绿残影！）
          const ju = (t - 167.5) / 0.95;
          heroY = U.easeOutExpo(ju) * 76;
          heroTex = 'hero_useitem';
          heroSX = U.lerp(0.80, 1.0, ju); heroSY = U.lerp(1.25, 1.0, ju);
          pushSmokeBurst(sprites, t, 167.52, 0.9, heroX, heroZ, 6, 36, 30, 0.65, [0.55, 1.0, 0.78]);
          for (let g = 1; g <= 4; g++) {
            const gu = Math.max(0, ju - g * 0.09);
            sprites.push({
              tex: 'hero_useitem', x: heroX, y: U.easeOutExpo(gu) * 76, z: heroZ + g * 2,
              w: heroW, h: heroH, scaleX: 0.92, scaleY: 1.12,
              billboard: true, additive: true, writeDepth: false,
              alpha: (1 - g * 0.22) * 0.52 * (1 - ju * 0.5), tint: [0.30, 1.0, 0.65], emissive: 0.55,
            });
          }
        } else {
          // 凌空稳定悬停，切换原版翡翠施法帧 hero_cast_green_0..1！
          heroY = 76 + Math.sin(t * 3.8) * 4.5;
          heroTex = 'hero_cast_green_' + (Math.floor(t * 6) % 2);
          heroSY = 1.02 + Math.sin(t * 8) * 0.025;
        }
        heroGlow = 2.4; heroLightColor = [0.22, 1.0, 0.58];
        // 真 3D 发光明翠勾玉在腾空美铃掌心上方盘旋闪耀！
        if (t >= 167.8) {
          sprites.push({
            tex: 'magatama_glow', x: heroX - 14, y: heroY + 62 + Math.sin(t * 8) * 4, z: heroZ - 8,
            w: 28, h: 38, billboard: true, alpha: 0.96,
            tint: [0.95, 1.25, 1.0], rimAmt: 0.65, rimColor: [0.32, 1.0, 0.68], emissive: 0.55, ignoreFog: 0.85,
          });
        }
      } else if (t < 184.0) {
        // S13-C 万写宝镜 3D 翻转十倍折射净世神光！（三点黄金构图：右美铃 -> 中右清晰宝镜 -> 左封印巨神震退！）
        const u = (t - 174.4) / 9.6;
        camX = U.lerp(-124, -158, U.clamp(u * 2.2, 0, 1));
        camY = U.lerp(94, 108, U.clamp(u * 2.2, 0, 1));
        camZ = U.lerp(-24, -68, U.clamp(u * 2.2, 0, 1));
        tx = U.lerp(-8, 4, U.clamp(u * 2.2, 0, 1));
        ty = U.lerp(126, 178, U.clamp(u * 2.2, 0, 1));
        tz = U.lerp(-480, -580, U.clamp(u * 2.2, 0, 1));
        fov = U.lerp(50, 53, U.clamp(u * 2.2, 0, 1));
        roll = -0.012 * Math.sin(u * Math.PI);

        heroY = 74 + Math.sin(t * 3.6) * 4;
        heroTex = 'hero_cast_green_' + (Math.floor(t * 7) % 2);
        heroGlow = t >= 176.8 ? 3.2 : 2.6;
        heroLightColor = t >= 176.8 ? [0.68, 1.0, 0.90] : [0.32, 1.0, 0.68];
        // 万写宝镜先冲开巨神正面，但大殿四周仍翻涌着厚重淫雾，留给下一幕神刀·天姬以刀排散与一刀斩碎！
        fogPink = t >= 176.8 ? 0.52 : 0.72;
        volFogPink = t >= 176.8 ? 1.15 : 1.32;
        fogHeightScale = 1.65;
        fogDensity = 0.00082;

        // 巨神被十倍净世神光轰得剧烈后仰痉挛震退！
        if (t >= 176.8) {
          const hitU = U.clamp((t - 176.8) / 2.6, 0, 1);
          deityZ = U.lerp(-750, -810, U.easeOutExpo(hitU));
          deityTremble = 14 * (1 - hitU * 0.45);
          deityRotZ = Math.sin(t * 34) * 0.045;
          deitySX = 1.0 + Math.sin(t * 28) * 0.04;
          deitySY = 0.96;
        }
      } else if (t < 193.5) {
        // S14-A 美铃落地 -> 7帧神圣净化 -> 187.75s 天姬解放！
        // 压低初期瞄准高度令手举天姬的美铃 100% 清晰立于对话框上方，亲眼看见四周浓雾以她手中刀锋为球心轰然向四周炸散！
        const u = (t - 184.0) / 9.5;
        const tiltUp = U.easeInOutCubic(U.clamp((t - 189.4) / 4.0, 0, 1));
        camX = U.lerp(-124, -110, u); camY = U.lerp(24, 34, u); camZ = U.lerp(14, 32, u);
        tx = U.lerp(-34, -22, u); ty = U.lerp(42, 148, tiltUp); tz = -260;
        fov = U.lerp(52, 58, u);
        deityZ = -810; heroLightColor = [0.22, 0.84, 1.0]; heroGlow = 3.6;

        // 187.75s 前四周粉雾极度浓稠包裹美铃 -> 187.75s 天姬解放以高举的刀锋为中心球面排雾半径轰然炸开至 560！
        volFogPink = 2.25;
        fogFrontZ = 185;
        fogHeightScale = 2.35;
        if (t >= 187.75) {
          const cu = U.clamp((t - 187.75) / 3.6, 0, 1);
          const clearRad = U.easeOutCubic(cu) * 560;
          fogClear = [heroX - 14, heroY + 48, heroZ, clearRad];
          fogPink = U.lerp(1.02, 0.34, U.easeOutCubic(cu));
          fogDensity = U.lerp(0.00120, 0.00076, cu);
        } else {
          fogPink = 1.02;
          fogDensity = 0.00120;
        }

        if (t < 184.45) {
          // 凌空落地
          const lu = (t - 184.0) / 0.45;
          heroY = U.lerp(68, 0, lu * lu);
          heroTex = 'hero_cast_blue_0'; heroSX = 0.88; heroSY = 1.14;
        } else if (t < 184.85) {
          // 落地弹性压缩缓冲 + 地面尘浪！
          const su = (t - 184.45) / 0.40;
          heroY = 0; heroTex = 'hero_purify_0';
          heroSX = U.lerp(1.26, 1.0, U.easeOutCubic(su)); heroSY = U.lerp(0.74, 1.0, U.easeOutCubic(su));
          pushSmokeBurst(sprites, t, 184.42, 0.85, heroX, heroZ, 6, 38, 28, 0.68, [0.65, 0.92, 1.0]);
        } else if (t < 186.65) {
          // 184.85-186.65s：捏诀唤起青蓝灵珠净化妖刀！
          heroTex = 'hero_cast_blue_' + (Math.floor(t * 5) % 2);
          heroW = 92; heroH = 76;
          heroSY = 1.0 + Math.sin(t * 7) * 0.025;
        } else if (t < 187.75) {
          // 186.65-187.75s：手按刀柄蓄势待拔！
          heroTex = t < 187.2 ? 'hero_purify_0' : 'hero_purify_1';
          heroW = 92; heroH = 76;
          heroSX = 1.05; heroSY = 0.95;
        } else {
          // 187.75-193.5s：精确在解放瞬间锵然拔出神刀·天姬（hero_purify_2 -> 3 -> 4/5 稳举青蓝神刀，避开空白第7格！）
          if (t < 188.05) heroTex = 'hero_purify_2';
          else if (t < 188.35) heroTex = 'hero_purify_3';
          else heroTex = 'hero_purify_' + (4 + (Math.floor(t * 5) % 2));
          heroW = 96; heroH = 80;
          heroSY = 1.0 + Math.sin(t * 7) * 0.025;
        }
      } else if (t < 198.2) {
        // S14-B 居合蓄势 -> 疾冲残影 -> 194.75s 最后一刀天地一闪挥出，彻底将大殿漫天高耸淫雾壁垒一刀劈成两半、雾散天明！！
        const u = (t - 193.5) / 4.7;
        camX = U.lerp(-124, -104, u); camY = U.lerp(42, 48, u); camZ = U.lerp(22, 38, u);
        tx = U.lerp(-24, -16, u); ty = U.lerp(135, 190, u); tz = U.lerp(-540, -680, u);
        fov = U.lerp(54, 55, u);
        heroLightColor = [0.22, 0.86, 1.0]; heroGlow = 3.4;

        // 194.75s 挥刀前，远方巨神前依然翻涌着高耸厚重的粉红淫雾壁垒；194.75s 一刀挥出彻底从正中燃着青蓝圣焰向两翼狂卷劈开清空！
        fogFrontZ = 150;
        fogHeightScale = 2.38;
        fogClear = [heroX, 42, heroZ, 340];
        if (t < 194.75) {
          volFogPink = 2.05;
          fogPink = 0.56;
          fogDensity = 0.00095;
        } else {
          const su = U.clamp((t - 194.75) / 2.05, 0, 1);
          const slashFrontZ = U.lerp(-200, -1760, U.easeOutCubic(U.clamp((t - 194.75) / 1.45, 0, 1)));
          const cleaveHalfW = U.lerp(90, 1260, U.easeInOutCubic(su));
          const edgeGlow = U.lerp(1.90, 0.30, su);
          fogSlash = [slashFrontZ, cleaveHalfW, edgeGlow, 1.0];
          volFogPink = U.lerp(2.15, 0.04, U.smoothstep(195.8, 197.9, t));
          fogPink = U.lerp(0.56, 0.02, U.smoothstep(195.1, 197.2, t));
          fogDensity = U.lerp(0.00095, 0.00062, su);
        }

        if (t < 194.15) {
          // 居合压低蓄势（Squash + 前倾！）
          const cu = (t - 193.5) / 0.65;
          heroTex = 'hero_tenchi_' + (cu < 0.5 ? 0 : 1); heroW = 84; heroH = 70;
          heroSX = 1.18; heroSY = 0.82; heroRotZ = -0.16;
        } else if (t < 194.75) {
          // 极速前冲 90 单位 + 5 道青蓝幻影残影！！
          const du = U.easeOutExpo((t - 194.15) / 0.60);
          heroZ = U.lerp(-188, -278, du);
          heroTex = 'hero_tenchi_' + (du < 0.5 ? 2 : 3); heroW = 88; heroH = 74;
          heroSX = 1.12; heroSY = 0.90; heroRotZ = -0.22;
          pushSmokeBurst(sprites, t, 194.15, 0.75, -6, -188, 6, 36, 32, 0.65, [0.45, 0.92, 1.0]);
          for (let g = 1; g <= 5; g++) {
            const gu = Math.max(0, du - g * 0.13);
            sprites.push({
              tex: 'hero_tenchi_2', x: heroX, y: 0, z: U.lerp(-188, -278, gu),
              w: 86, h: 72, rotZ: -0.20,
              billboard: true, additive: true, writeDepth: false,
              alpha: (1 - g * 0.17) * 0.62, tint: [0.22, 0.88, 1.0], emissive: 0.75,
            });
          }
        } else {
          // 194.75-198.2s：拔刀横斩收势 hero_tenchi_4..6（含 0.06s 顿帧 + 青天月牙剑虹劈退巨神！）
          heroZ = -278;
          const su = U.clamp((t - 194.75) / 1.4, 0, 1);
          const fIdx = Math.min(6, 4 + Math.floor(su * 3));
          heroTex = 'hero_tenchi_' + fIdx; heroW = 88; heroH = 74;
          heroRotZ = U.lerp(-0.14, 0.04, su);
          heroSX = U.lerp(1.14, 1.0, su); heroSY = U.lerp(0.92, 1.0, su);
        }

        if (t >= 194.95) {
          const ku = U.clamp((t - 194.95) / 1.4, 0, 1);
          deityZ = U.lerp(-810, -865, U.easeOutExpo(ku));
          deityTremble = 16 * (1 - ku * 0.65);
          deityRotZ = Math.sin((t - 194.95) * 32) * 0.05 * (1 - ku);
        } else {
          deityZ = -810;
        }
      } else {
        // S14-C (198.2 - 212.0s)：封印锁链崩断暴怒 -> 三记太鼓定格 -> 209.0-211.6s 顺势掠回中轴蓄势起跑无缝交棒第三幕！
        const pullU = U.easeInOutCubic(U.clamp((t - 198.2) / 6.2, 0, 1));
        const holdU = U.easeOutQuad(U.clamp((t - 204.4) / 4.6, 0, 1));
        const bridgeU = U.easeInOutCubic(U.clamp((t - 209.0) / 2.6, 0, 1));
        const baseCamX = U.lerp(-42, 235, pullU) - holdU * 11;
        const baseCamY = U.lerp(42, 48, pullU) + holdU * 2;
        const baseCamZ = U.lerp(-58, 120, pullU) - holdU * 12;
        const baseTx = U.lerp(0, 175, pullU) - holdU * 7;
        const baseTy = U.lerp(265, 220, pullU) + holdU * 2;
        const baseTz = U.lerp(-740, -650, pullU);
        const baseFov = U.lerp(52, 56, pullU) - holdU * 1.0;

        // 209.0 - 211.6s 镜头无缝滑入第三幕 0.00s 精确起始机位 (36, 30, -291) 瞄准美铃起跑点 (0, 46, -145)！
        camX = U.lerp(baseCamX, 36, bridgeU);
        camY = U.lerp(baseCamY, 30, bridgeU);
        camZ = U.lerp(baseCamZ, -291, bridgeU);
        tx = U.lerp(baseTx, 0, bridgeU);
        ty = U.lerp(baseTy, 46, bridgeU);
        tz = U.lerp(baseTz, -145, bridgeU);
        fov = U.lerp(baseFov, 60, bridgeU);
        roll = U.lerp(0, -0.032, bridgeU);

        deityZ = U.lerp(-865, -740, U.easeOutCubic(U.clamp((t - 198.5) / 2.2, 0, 1)));
        deityLight = U.lerp(1.8, 2.35, U.smoothstep(198.5, 200.5, t));
        fogPink = U.lerp(0.02, 0.14, U.smoothstep(199.0, 202.0, t));
        volFogPink = U.lerp(0.02, 0.14, U.smoothstep(199.0, 202.0, t));
        fogFrontZ = -260;
        fogHeightScale = 0.72;
        fogDensity = U.lerp(0.00078, 0.00055, bridgeU);
        heroLightColor = [0.22, 0.86, 1.0]; heroGlow = U.lerp(2.15, 1.65, bridgeU);

        if (t < 199.8) {
          heroX = -6; heroZ = -278; heroTex = 'hero_guard_blue_1'; heroW = 84; heroH = 70;
        } else if (t < 201.5) {
          const ju = (t - 199.8) / 1.7;
          heroX = U.lerp(-6, 312, U.easeInOutCubic(ju));
          heroZ = U.lerp(-278, -285, ju);
          heroY = Math.sin(ju * Math.PI) * 52;
          heroTex = 'hero_guard_blue_2'; heroW = 86; heroH = 72;
          heroSX = 0.92; heroSY = 1.10; heroRotZ = 0.14 * Math.sin(ju * Math.PI);
          for (let g = 1; g <= 3; g++) {
            const gu = Math.max(0, ju - g * 0.08);
            sprites.push({
              tex: 'hero_guard_blue_2', x: U.lerp(-6, 312, U.easeInOutCubic(gu)), y: Math.sin(gu * Math.PI) * 52, z: -282,
              w: 84, h: 70, billboard: true, additive: true, writeDepth: false,
              alpha: (1 - g * 0.25) * 0.45, tint: [0.30, 0.90, 1.0], emissive: 0.55,
            });
          }
        } else if (t < 209.0) {
          heroX = 312; heroZ = -285;
          const lu = U.clamp((t - 201.5) / 0.35, 0, 1);
          heroSX = U.lerp(1.20, 1.0, lu); heroSY = U.lerp(0.82, 1.0, lu);
          pushSmokeBurst(sprites, t, 201.48, 0.7, 312, -285, 5, 34, 24, 0.58, [0.55, 0.90, 1.0]);
          heroTex = t < 204.2 ? ('hero_guard_blue_' + (Math.floor(t * 5) % 3)) : ('hero_idle_' + (Math.floor(t * 6) % 6));
          heroW = 86; heroH = 72;
        } else {
          // 209.0 - 211.6s：美铃纵步疾掠归位中轴 (0, 0, -145)，顺势压低蓄势起跑无缝衔接第三幕 0.00s！
          const ru = U.clamp((t - 209.0) / 1.9, 0, 1);
          const re = U.easeInOutCubic(ru);
          heroX = U.lerp(312, 0, re);
          heroZ = U.lerp(-285, -145, re);
          heroY = ru < 1 ? Math.sin(ru * Math.PI) * 34 : 0;
          heroTex = ru < 0.85 ? 'hero_tenchi_2' : 'hero_tenchi_1';
          heroW = 88; heroH = 74;
          heroSX = U.lerp(1.04, 1.12, bridgeU);
          heroSY = U.lerp(0.96, 0.90, bridgeU);
          heroRotZ = U.lerp(0.06, -0.14, bridgeU);
          if (ru < 0.95) {
            for (let g = 1; g <= 3; g++) {
              const gu = Math.max(0, ru - g * 0.07);
              const ge = U.easeInOutCubic(gu);
              sprites.push({
                tex: 'hero_tenchi_2', x: U.lerp(312, 0, ge), y: Math.sin(gu * Math.PI) * 34, z: U.lerp(-285, -145, ge),
                w: 86, h: 72, billboard: true, additive: true, writeDepth: false,
                alpha: (1 - g * 0.25) * 0.42, tint: [0.22, 0.90, 1.0], emissive: 0.58,
              });
            }
          }
        }
      }

      // (1) 美铃 3D 主角立牌
      sprites.push({
        tex: heroTex, x: heroX, y: heroY, z: heroZ, w: heroW, h: heroH,
        scaleX: heroSX, scaleY: heroSY, rotZ: heroRotZ,
        billboard: true, alpha: 1.0,
        tint: [0.98, 1.02, 1.06], rimAmt: 0.62, rimColor: heroLightColor, emissive: 0.12,
      });

      // (2) 巨神本体（封印态 -> 198.52s 挣断封印回归常态！）
      pushDeity(sprites, t, {
        x: 0, z: deityZ, vis: 0.94, sealed,
        tremble: deityTremble, rotZ: deityRotZ, scaleX: deitySX, scaleY: deitySY, light: deityLight,
      });

      // (3) 业叶 3D 旋转金色封印环（持续箍住巨神直至 198.52s 崩断！）
      if (sealed) {
        const ra = 1 - U.smoothstep(198.1, 198.52, t);
        const rings = [
          { y: 120, rad: 275, tx: 0.14,  tz: 0.12,  spd: 0.95 },
          { y: 265, rad: 315, tx: -0.18, tz: -0.16, spd: -1.15 },
          { y: 410, rad: 245, tx: 0.22,  tz: 0.18,  spd: 1.35 },
        ];
        for (let i = 0; i < rings.length; i++) {
          const rc = rings[i];
          fx3d.push({
            type: 'ring', x: 0, y: rc.y, z: deityZ + 18, radius: rc.rad,
            tiltX: rc.tx, tiltZ: rc.tz, param: t * rc.spd + i * 2.1,
            color: [1.0, 0.84, 0.36], alpha: ra * 0.68, emissive: 0.72,
          });
        }
      }

      // (4) S13 翡翠灵子 + 真 3D 悬浮翻转「万写宝镜」+ 清晰十倍净世光柱！
      if (t >= 167.5 && t <= 183.8) {
        const jStr = U.window(t, 167.5, 183.6, 0.5, 0.6);
        for (let i = 0; i < 68; i++) {
          const s = i * 4.91 + 70.1;
          const ang = t * 3.2 + s;
          const rad = 24 + U.hash(s) * 85;
          const py = heroY + ((U.hash(s + 1) * 140 + t * 75) % 150);
          extraParticles.push([heroX + Math.cos(ang) * rad, py, heroZ + Math.sin(ang) * rad, 0.32, 1.0, 0.64, jStr * 0.86, 3.8]);
        }
        if (t >= 174.6 && t <= 183.6) {
          const ma = U.window(t, 174.6, 183.6, 0.45, 0.55);
          const flipU = U.invLerp(175.2, 176.6, t);
          const rotY = U.lerp(Math.PI * 0.46, 0.0, U.easeOutBack(U.clamp(flipU, 0, 1)));
          const isCh = t >= 176.6;
          const mY = 92 + Math.sin(t * 2.6) * 5;
          sprites.push({
            tex: isCh ? 'mirror_glow' : 'mirror_calm', x: 18, y: mY, z: -335, w: 104, h: 136,
            billboard: false, rotY, alpha: ma,
            tint: isCh ? [1.05, 1.10, 1.05] : [1.02, 1.02, 1.02],
            rimAmt: isCh ? 0.42 : 0.30, rimColor: [0.55, 1.0, 0.82],
            emissive: isCh ? 0.24 : 0.12, ignoreFog: 0.72,
          });
          if (t >= 175.6) {
            const b1 = U.window(t, 175.6, 183.4, 0.25, 0.5);
            fx3d.push({
              type: 'beam', x0: heroX, y0: heroY + 38, z0: heroZ, x1: 18, y1: mY + 66, z1: -322,
              width: 22, color: [0.25, 1.0, 0.62], alpha: b1 * 0.78, emissive: 1.05,
            });
          }
          if (t >= 176.8) {
            const b2 = U.window(t, 176.8, 183.4, 0.14, 0.55);
            const grow = U.easeOutExpo(U.invLerp(176.8, 177.4, t));
            fx3d.push({
              type: 'beam', x0: 18, y0: mY + 66, z0: -352, x1: 0, y1: 265, z1: U.lerp(-352, -1250, grow),
              width: 78 + Math.sin(t * 22) * 8, color: [0.55, 1.0, 0.85], alpha: b2 * 0.82, emissive: 1.15,
            });
            fx3d.push({
              type: 'beam', x0: 18, y0: mY + 66, z0: -352, x1: 0, y1: 265, z1: U.lerp(-352, -1250, grow),
              width: 26, color: [0.95, 1.0, 0.98], alpha: b2 * 0.92, emissive: 1.35,
            });
            if (t <= 179.4) {
              const su = U.invLerp(176.8, 179.2, t);
              fx3d.push({
                type: 'shock', x: 18, y: 12, z: -335, radius: 80 + U.easeOutExpo(su) * 860,
                color: [0.58, 1.0, 0.84], alpha: (1 - su) * 0.78, emissive: 1.05,
              });
            }
          }
        }
      }

      // (5) S14-A 神刀·天姬重铸青天光柱（从美铃高举的刀锋直冲 1120 穹顶，绝不遮挡人物主体！）+ 以刀为中心的球面排雾冲击气浪与飞散残雾粒子！
      if (t >= 187.7 && t <= 193.2) {
        const pu = U.window(t, 187.75, 193.15, 0.18, 0.6);
        const hGrow = U.easeOutExpo(U.invLerp(187.75, 188.45, t));
        const bladeX = heroX - 18;
        const bladeY = heroY + 58;
        // 从美铃左手方向高举的青蓝刀锋 (bladeX, bladeY, heroZ) 破空冲向穹顶，人物 100% 清晰立于光柱右侧脚下！
        fx3d.push({
          type: 'beam', x0: bladeX, y0: bladeY, z0: heroZ, x1: bladeX, y1: bladeY + 1060 * hGrow, z1: heroZ,
          width: 54 + Math.sin(t * 26) * 7, color: [0.22, 0.86, 1.0], alpha: pu * 0.68, emissive: 1.02,
        });
        fx3d.push({
          type: 'beam', x0: bladeX, y0: bladeY - 4, z0: heroZ, x1: bladeX, y1: bladeY + 1064 * hGrow, z1: heroZ,
          width: 16, color: [0.92, 0.99, 1.0], alpha: pu * 0.84, emissive: 1.28,
        });
        // 以天姬刀锋为球心向外炸开的 3D 排雾冲击气浪环（双层立体扩张！）
        if (t <= 191.5) {
          const wu = U.invLerp(187.75, 191.2, t);
          const rad = 45 + U.easeOutCubic(wu) * 680;
          fx3d.push({
            type: 'shock', x: bladeX, y: 12, z: heroZ, radius: rad,
            color: [0.26, 0.90, 1.0], alpha: (1 - wu) * 0.86, emissive: 1.25,
          });
          fx3d.push({
            type: 'ring', x: bladeX, y: bladeY, z: heroZ, radius: rad * 0.82,
            tiltX: 0.16, tiltZ: -0.08, param: t * 2.2,
            color: [0.42, 0.94, 1.0], alpha: (1 - wu) * 0.68, emissive: 1.02,
          });
        }
        // 85 颗以刀为中心向四周 360° 高速震散飞离的粉红×青蓝净化雾粒！
        const dtB = t - 187.75;
        for (let i = 0; i < 85; i++) {
          const s = i * 4.31 + 150.2;
          const ang = U.hash(s) * Math.PI * 2;
          const spd = 150 + U.hash(s + 1) * 280;
          const r = 24 + spd * U.easeOutCubic(U.clamp(dtB / 2.2, 0, 1));
          const py = 12 + U.hash(s + 2) * 240 + dtB * 28;
          const isCyan = i % 2 === 0;
          extraParticles.push([
            heroX + Math.cos(ang) * r, py, heroZ + Math.sin(ang) * r,
            isCyan ? 0.32 : 1.0, isCyan ? 0.92 : 0.45, isCyan ? 1.0 : 0.76,
            pu * Math.max(0, 1 - dtB / 4.2) * 0.85, 3.6,
          ]);
        }
        for (let i = 0; i < 70; i++) {
          const s = i * 3.77 + 120.1;
          const ang = t * 4.0 + s;
          const rad = 28 + U.hash(s) * 95;
          const py = ((U.hash(s + 1) * 900 + t * 320) % 960);
          extraParticles.push([heroX + Math.cos(ang) * rad, py, heroZ + Math.sin(ang) * rad, 0.35, 0.92, 1.0, pu * 0.90, 4.2]);
        }
      }

      // (6) S14-B 最后一刀天地一闪：巨型双层 3D 青天月牙剑虹 + 两翼狂卷崩解的漫天粉蓝雾尘！
      if (t >= 194.75 && t <= 197.4) {
        const su = U.invLerp(194.75, 196.65, t);
        const sz = U.lerp(heroZ - 35, deityZ - 120, U.easeOutCubic(U.clamp(su, 0, 1)));
        const sa = U.window(t, 194.75, 196.85, 0.04, 0.48);
        if (sa > 0.01) {
          // 主巨型青天剑虹（横贯整座神殿的震撼尺度！）
          fx3d.push({
            type: 'slash', x: 0, y: 122 + su * 115, z: sz,
            w: 320 + su * 240, h: 124, tilt: 0.20,
            color: [0.08, 0.78, 1.0], alpha: sa, emissive: 1.45,
          });
          // 内核锋锐白青副剑虹
          fx3d.push({
            type: 'slash', x: 0, y: 122 + su * 115, z: sz + 18,
            w: 240 + su * 180, h: 62, tilt: 0.20,
            color: [0.75, 0.98, 1.0], alpha: sa * 0.95, emissive: 1.65,
          });
        }
        // 被一刀劈成两半向左右两翼狂卷崩解飞散的 110 颗粉红×青天残雾微粒！
        const dtS = t - 194.75;
        for (let i = 0; i < 110; i++) {
          const s = i * 6.73 + 310.4;
          const side = (i % 2 === 0) ? 1 : -1;
          const pz = U.lerp(-240, -1100, U.hash(s));
          const passDelay = U.invLerp(-240, -1100, pz) * 0.65;
          const lt = dtS - passDelay;
          if (lt <= 0 || lt > 2.2) continue;
          const px = side * (75 + (240 + U.hash(s + 1) * 380) * U.easeOutCubic(lt / 2.2));
          const py = 30 + U.hash(s + 2) * 320 + (U.hash(s + 3) - 0.35) * 140 * lt;
          const isCyan = U.hash(s + 4) > 0.42;
          extraParticles.push([
            px, py, pz,
            isCyan ? 0.26 : 1.0, isCyan ? 0.90 : 0.38, isCyan ? 1.0 : 0.72,
            Math.max(0, 1 - lt / 2.2) * 0.90, 3.8 + U.hash(s + 5) * 2.4,
          ]);
        }
      }

      // (7) 198.52s 封印锁链崩断漫天飞散金屑！
      if (t >= 198.52 && t <= 203.2) {
        const dt = t - 198.52;
        for (let i = 0; i < 95; i++) {
          const s = i * 8.11 + 200.5;
          const ang = U.hash(s) * Math.PI * 2;
          const spd = 120 + U.hash(s + 1) * 260;
          const px = Math.cos(ang) * spd * dt;
          const pz = deityZ + Math.sin(ang) * spd * 0.55 * dt;
          const py = 140 + U.hash(s + 2) * 320 + (U.hash(s + 3) - 0.35) * 180 * dt - 85 * dt * dt;
          if (py > 4) extraParticles.push([px, py, pz, 1.0, 0.88, 0.45, Math.max(0, 1 - dt / 4.5) * 0.9, 4.2]);
        }
      }

      // 神器特写窗：S13 明翠勾玉全力解放 & S14 神刀天姬青天重铸
      let artifactCutin = null;
      if (t >= 167.8 && t <= 174.0) {
        artifactCutin = {
          side: 'left', texA: 'magatama_calm', texB: 'magatama_glow',
          alpha: U.window(t, 167.8, 174.0, 0.35, 0.45), slide: U.invLerp(167.8, 168.5, t),
          mix: U.smoothstep(168.2, 169.8, t), vibe: 0.45, speedLines: true,
          lineColor: 'rgba(110, 255, 180, 0.35)', accent: '#7dffbe',
          bgTint: 'rgba(10, 56, 38, 0.92)', label: '明翠的勾玉 【全力解放】',
        };
      } else if (t >= 185.4 && t <= 192.8) {
        const reborn = t >= 187.8;
        artifactCutin = {
          side: 'right',
          texA: reborn ? 'sword_tenhime_glow' : 'sword_miasma',
          texB: reborn ? 'sword_tenhime' : 'sword_tenhime_glow',
          alpha: U.window(t, 185.4, 192.8, 0.35, 0.45), slide: U.invLerp(185.4, 186.1, t),
          mix: reborn ? U.smoothstep(189.8, 191.6, t) : U.smoothstep(187.0, 187.8, t),
          vibe: reborn ? 0.25 : 0.85, speedLines: true,
          lineColor: reborn ? 'rgba(95, 225, 255, 0.42)' : 'rgba(255, 75, 145, 0.35)',
          accent: reborn ? '#7aefff' : '#ff7aa8',
          bgTint: reborn ? 'rgba(10, 42, 68, 0.92)' : 'rgba(54, 10, 32, 0.92)',
          label: reborn ? '神刀·天姬 【青天重铸！】' : '妖刀·赤姬 【咒缚剥离】',
        };
      }

      // 三记大太鼓砸落原版战斗 UI（206.40s 起，对话框已在 205.85s 清场，100% 零重叠！天姬刚劈散淫雾，原作淫气值初始 0%！）
      let battleUI = null;
      if (t >= 206.40) {
        battleUI = {
          alpha: U.smoothstep(206.40, 206.60, t),
          bossIn: U.invLerp(206.40, 206.90, t),
          heroIn: U.invLerp(207.10, 207.60, t),
          bannerIn: U.invLerp(207.80, 208.35, t),
          miasmaPct: 0,
        };
      }

      return {
        t, sceneMode: 'shrine',
        cam: {
          x: camX + hh.x, y: camY + hh.y, z: camZ,
          tx: tx + hh.x * 0.3, ty: ty + hh.y * 0.3, tz,
          fov: fov + imp.fovKick, roll: roll + hh.roll,
        },
        shakeWorldX: imp.sx, shakeWorldY: imp.sy, doorOpen: 0,
        hero: { x: heroX, y: heroY, z: heroZ }, heroGlow, heroLightColor,
        deity: { x: 0, y: 10, z: deityZ }, deityLight,
        deityColor: sealed ? [1.0, 0.85, 0.45] : [1.0, 0.22, 0.54],
        flashLight, domainReveal: sealed ? 0.65 : 0.84,
        fogDensity, fogFrontZ, fogPink, volFogPink, fogHeightScale,
        fogClear, fogSlash,
        spriteFogColor: [U.lerp(0.015, 0.16, fogPink), U.lerp(0.012, 0.038, fogPink), U.lerp(0.024, 0.10, fogPink)],
        sprites, fx3d, extraParticles,
        post: {
          t, bloomAmt, chroma: imp.chroma,
          flash: imp.flash,
          flashColor: imp.flashColor,
          invert: imp.invert, vignette: 0.36, heartPulse: 0,
          letterbox: 0.0, fade: 1.0, exposure, desat: 0.02,
        },
        letterbox: 0.0,
        softDissolve,
        artifactCutin,
        battleUI,
      };
    };
  };
})();
