// src/tl_act1.js — 第一幕 V2《暗殿孤行与巨神现身》（72.5秒电影级慢节奏 · 宏伟深渊神殿 · 巨神一步步走出黑暗 · 修正女主朝向）
(function () {
  const MV = (window.MV = window.MV || {});
  const U = MV.U;
  const TL = MV.TL;
  const Track = MV.Track;

  MV.buildAct1Timeline = function () {
    TL.clear();
    TL.duration = 72.5;

    // ===================== 镜头表 =====================
    TL.addShot(0.0,  12.0, 'M1-01', '孤身踏入无尽暗殿（宏伟古门合拢·冷光渐熄）');
    TL.addShot(12.0, 24.0, 'M1-02', '妖异粉雾贴地蔓延 & 妖刀赤姬鞘中嗡鸣');
    TL.addShot(24.0, 40.0, 'M1-03', '黑暗深处巨步步步逼近（水波·落灰·死寂留白）');
    TL.addShot(40.0, 52.0, 'M1-04', '巨神一步步走出黑暗（逐寸暴露庞大躯体·深渊睁眼）');
    TL.addShot(52.0, 66.5, 'M1-05', '极低贴地漫长仰拍揭示全貌（希区柯克广角·铭牌砸落）');
    TL.addShot(66.5, 72.5, 'M1-06', '巨神第一人称极高空俯视（美铃正面仰视直面深渊）');

    // ===================== 1. 相机主轨道 =====================
    const cam = new Track({
      x: 28, y: 52, z: 156,
      tx: 0, ty: 38, tz: -240,
      fov: 50, roll: 0,
    });

    // M1-01 (0.0 - 12.0): 宏伟神殿低中机位背影跟拍，展现 ±420 参天巨柱与无边黑暗空间感！
    cam
      .set(0.0,  { x: 28, y: 52, z: 156, tx: 0,  ty: 38, tz: -220, fov: 50, roll: 0 })
      .to(4.6,   { x: 24, y: 49, z: 76,  tx: -2, ty: 40, tz: -320, fov: 49 }, U.easeInOutSine)
      .to(12.0,  { x: 22, y: 46, z: -62, tx: -4, ty: 42, tz: -520, fov: 48 }, U.easeInOutSine);

    // M1-02 (12.0 - 24.0): 美铃停步警觉，相机轻绕至右后侧 3/4，左侧完整呈现美铃与漫来的粉雾，右侧留给赤姬刀鞘
    cam
      .to(15.8,  { x: 92, y: 45, z: -64, tx: -18, ty: 36, tz: -400, fov: 45 }, U.easeInOutCubic)
      .to(23.95, { x: 98, y: 42, z: -72, tx: -20, ty: 35, tz: -440, fov: 44 }, U.easeInOutSine);

    // M1-03 (24.0 - 40.0): 硬切左后方极低悬疑机位，直视辽阔无尽的黑暗深渊，16秒极致压迫拉满！
    cam
      .set(24.0, { x: -72, y: 34, z: -72, tx: 14, ty: 44, tz: -780, fov: 47, roll: -0.010 })
      .to(31.5,  { x: -66, y: 31, z: -80, tx: 12, ty: 50, tz: -860, fov: 43, roll: 0.008 }, U.easeInOutSine)
      .to(39.95, { x: -58, y: 29, z: -86, tx: 8,  ty: 62, tz: -940, fov: 40, roll: -0.008 }, U.easeInOutSine);

    // M1-04 (40.0 - 52.0): 【巨神一步步走出黑暗】正面微偏右中低机位，亲眼看着庞大躯体一步步挣脱漆黑逼近神坛！
    cam
      .set(40.0, { x: 38, y: 42, z: -64, tx: 0, ty: 92,  tz: -920, fov: 45, roll: 0.0 })
      .to(45.0,  { x: 32, y: 40, z: -56, tx: 0, ty: 132, tz: -840, fov: 44, roll: -0.008 }, U.easeInOutSine)
      .to(49.2,  { x: 24, y: 42, z: -50, tx: 0, ty: 195, tz: -760, fov: 42, roll: 0.0 }, U.easeInOutSine)
      .to(51.95, { x: 18, y: 46, z: -48, tx: 0, ty: 245, tz: -740, fov: 40, roll: 0.0 }, U.easeInOutSine);

    // M1-05 (52.0 - 66.5): 【14.5秒窒息贴地慢摇仰拍 → 宏伟大殿广角定格全貌】
    // 52.0-60.2：极窄长焦贴地仰拍（FOV 26°→33°），从脚下底座一寸寸上移过巨爪、眼列，直至触及高耸暗穹的三首怪蛇冠！
    // 60.2-63.95：希区柯克后拉广角（FOV 33°→56°），右下角纳入渺小美铃，正中屹立顶天立地巨神（四周辽阔宏伟绝不挤迫！），左下角砸落铭牌！
    cam
      .set(52.0, { x: -42, y: 18, z: -265, tx: 0,  ty: 88,  tz: -740, fov: 26, roll: 0.0 })
      .to(56.2,  { x: -46, y: 17, z: -205, tx: 0,  ty: 248, tz: -740, fov: 29, roll: 0.010 }, U.easeInOutSine)
      .to(60.2,  { x: -46, y: 18, z: -135, tx: 0,  ty: 465, tz: -740, fov: 33, roll: -0.008 }, U.easeInOutSine)
      .to(63.95, { x: -56, y: 24, z: -38,  tx: 10, ty: 278, tz: -740, fov: 56, roll: 0.0 }, U.easeInOutCubic)
      .to(66.45, { x: -52, y: 26, z: -24,  tx: 10, ty: 274, tz: -740, fov: 57, roll: 0.0 }, U.easeOutQuad);

    // M1-06 (66.5 - 72.5): 【BOSS 第一人称冠顶极高空俯视】居高临下俯视正面仰望自己的渺小美铃！
    cam
      .set(66.5, { x: -84, y: 510, z: -560, tx: -6, ty: 22, tz: -188, fov: 46, roll: 0.022 })
      .to(72.5,  { x: -64, y: 486, z: -515, tx: -8, ty: 20, tz: -188, fov: 37, roll: 0.006 }, U.easeInOutSine);

    // ===================== 2. 场景光照、巨神步进位移与暗影渐出轨道 =====================
    const env = new Track({
      doorOpen: 0.94,
      heroZ: 42,
      heroX: 0,
      heroGlow: 0.56,
      fogPink: 0.0,
      fogFrontZ: -1550,
      fogDensity: 0.00145,
      fogHeightScale: 0.45,
      // 巨神真实 3D 位置与暗影幕渐出高度（从极深黑暗 z=-1580 一步步走到 z=-740！）
      deityZ: -1580,
      deityReveal: 0.0,
      deityEmergeY: 0.0,
      deityLight: 0.0,
      eyeReveal: 0.0,
      domainReveal: 0.0,
      vignette: 0.44,
      exposure: 1.15,
      desat: 0.12,
      bloomAmt: 0.85,
      letterbox: 0.0,
      fade: 0.0,
      topShadowFrame: 0.0,
    });

    env
      // M1-01 (0-12s)：宏伟入口冷蓝月光长廊，门缓缓合拢至 4.35s 彻底闭死，美铃孤身走至 z=-205
      .set(0.0, {
        fade: 0.0, doorOpen: 0.94, heroZ: 42, heroX: 0, heroGlow: 0.58,
        fogPink: 0.0, fogFrontZ: -1550, fogDensity: 0.00145, fogHeightScale: 0.45,
        deityZ: -1580, deityReveal: 0.0, deityEmergeY: 0.0, deityLight: 0.0, eyeReveal: 0.0, domainReveal: 0.0,
        topShadowFrame: 0.0, vignette: 0.46, exposure: 1.18, desat: 0.14, bloomAmt: 0.82,
      })
      .to(1.2,   { fade: 1.0 }, U.easeOutCubic)
      .to(4.35,  { doorOpen: 0.0 }, U.easeInQuad)
      .to(11.8,  { heroZ: -205, heroX: -8, heroGlow: 0.62, fogDensity: 0.00165 }, U.easeInOutSine)

      // M1-02 (12-24s)：妖异粉雾极其缓慢地从深渊爬出漫过美铃脚踝
      .to(15.8,  { fogPink: 0.28, fogFrontZ: -680, fogHeightScale: 0.52, desat: 0.08 }, U.easeInOutSine)
      .to(23.9,  { fogPink: 0.62, fogFrontZ: -110, fogHeightScale: 0.68, deityLight: 0.24, vignette: 0.56 }, U.easeInOutCubic)

      // M1-03 (24-40s)：严格纯黑不露脸！巨神在漆黑深处迈出前 3 步真实向前移动（-1580 -> -1420 -> -1280 -> -1150）
      .set(24.9, { deityZ: -1580, deityReveal: 0.0, deityEmergeY: 0.0, eyeReveal: 0.0, domainReveal: 0.0 })
      .to(26.1,  { deityZ: -1420, deityLight: 0.34, fogPink: 0.66, fogFrontZ: -70 }, U.easeInOutCubic)
      .set(29.5, { deityZ: -1420 })
      .to(30.8,  { deityZ: -1280, deityLight: 0.48, vignette: 0.64 }, U.easeInOutCubic)
      .set(34.3, { deityZ: -1280, heroZ: -205 })
      .to(35.6,  { deityZ: -1150, deityLight: 0.64, vignette: 0.72, heroZ: -188 }, U.easeInOutCubic)
      .to(39.3,  { deityZ: -1150, deityReveal: 0.0, deityEmergeY: 0.0, eyeReveal: 0.0, domainReveal: 0.0 }, U.easeInOutSine)

      // M1-04 (40-52s)：【巨神一步步走出黑暗！】
      // 第 4 步 (39.4-41.2s)：踏至 z=-985，雾幕最底部缓缓挤出山岳般的盘踞肉躯底座（emergeY -> 175）！
      .to(41.2,  { deityZ: -985, deityReveal: 0.46, deityEmergeY: 175, deityLight: 0.95, fogDensity: 0.00125, domainReveal: 0.05 }, U.easeInOutCubic)
      .to(44.3,  { deityZ: -985, deityReveal: 0.50, deityEmergeY: 195 }, U.easeInOutSine)
      // 第 5 步 (44.4-46.2s)：踏至 z=-840，苍白巨爪与高耸扭曲肉躯缓缓挣脱黑暗（emergeY -> 335）！
      .to(46.2,  { deityZ: -840, deityReveal: 0.66, deityEmergeY: 335, deityLight: 1.45, fogDensity: 0.00105, domainReveal: 0.14 }, U.easeInOutCubic)
      .to(48.5,  { deityZ: -840, deityReveal: 0.68, deityEmergeY: 360, eyeReveal: 0.0 }, U.easeInOutSine)
      // 第 6 步 (48.6-51.8s)：踏定神坛前沿 z=-740，高耸暗影裂缝中一双双猩红粉眼缓缓睁开，yomi2 诡谲压入！
      .to(50.3,  { deityZ: -740, deityReveal: 0.74, deityEmergeY: 445, deityLight: 1.85, eyeReveal: 0.72, domainReveal: 0.24 }, U.easeInOutCubic)
      .to(51.95, { deityZ: -740, deityReveal: 0.78, deityEmergeY: 480, eyeReveal: 0.96, bloomAmt: 1.02 }, U.easeInOutSine)

      // M1-05 (52-66.5s)：极低贴地漫长仰拍，黑暗随视线一路褪尽（emergeY -> 850），展现宏伟深渊神殿全貌！
      .set(52.0, { heroX: 46, heroZ: -188, fogDensity: 0.00088, vignette: 0.52, topShadowFrame: 0.0 })
      .to(56.2,  { deityReveal: 0.84, deityEmergeY: 620, deityLight: 2.25, eyeReveal: 1.0, domainReveal: 0.48, fogPink: 0.68, exposure: 1.14 }, U.easeInOutSine)
      .to(60.2,  { deityReveal: 0.90, deityEmergeY: 860, deityLight: 2.55, domainReveal: 0.72, exposure: 1.16, bloomAmt: 0.96 }, U.easeInOutSine)
      .to(63.95, { deityReveal: 0.94, deityEmergeY: 960, deityLight: 2.85, domainReveal: 0.84, fogPink: 0.62, exposure: 1.18, vignette: 0.46, desat: 0.04 }, U.easeOutCubic)
      .to(66.45, { deityReveal: 0.92, deityLight: 2.65, domainReveal: 0.80, topShadowFrame: 0.0 }, U.easeInOutSine)

      // M1-06 (66.5-72.5s)：BOSS 冠顶第一人称高空俯视（美铃正面迎向深渊！）
      .set(66.5, { heroX: -6, heroZ: -188, topShadowFrame: 1.0, fogDensity: 0.00105, fogPink: 0.74, vignette: 0.64, desat: 0.14, exposure: 1.14 })
      .to(71.4,  { topShadowFrame: 1.0, fogPink: 0.78, vignette: 0.74, fade: 1.0 }, U.easeInOutSine)
      .to(72.5,  { fade: 0.0 }, U.easeInCubic);

    // ===================== 3. 影院级声画同步排程（全 Pedalboard 专业母带音效！） =====================
    // 全程宏伟暗殿深渊低频铺底音场（克制音量 0.36，留出死寂悬疑动态空间！）
    TL.addMusic('asset/music/shrine_drone.mp3', 0.0, 0.0, 72.5, 0.36, 1.5, 2.0);
    // 48.8s 巨神踏定睁眼时，原版终战神域配乐 yomi2.mp3 低沉压入！
    TL.addMusic('asset/music/yomi2.mp3', 48.8, 0.0, 24.0, 0.64, 3.0, 1.8);

    // M1-01：宏伟古门缓缓合拢沉重回声 + 13 步交替真人录制空殿脚步回声
    TL.addSfx(4.15, 'door_close', 0.95, 1.0);
    TL.impact(4.28, { shake: 2.2, shakeY: 1.6, freq: 16, decay: 0.42, chroma: 0.003 });
    TL.dustBurst(4.30, -180, 140, 24, 0.55);

    const stepTimes = [0.75, 1.60, 2.45, 3.30, 4.15, 5.00, 5.85, 6.70, 7.55, 8.40, 9.25, 10.10, 10.95];
    for (let i = 0; i < stepTimes.length; i++) {
      const k = i % 2 === 0 ? 'step_wood' : 'step_wood_alt';
      TL.addSfx(stepTimes[i], k, 0.56 + (i % 2) * 0.06, 0.98 + U.hash(i * 3.1) * 0.04);
    }
    TL.addSfx(6.25, 'wood_creak', 0.58, 1.0);

    // M1-02：粉雾阴冷涌动 + 妖刀赤姬精钢鞘鸣
    TL.addSfx(12.2, 'miasma', 0.72, 1.0, 10.0);
    TL.addSfx(16.2, 'sword_rattle', 0.78, 1.0);
    TL.addSfx(17.9, 'sword_vibe', 0.80, 1.0, 5.3);
    TL.addSfx(21.4, 'sword_rattle', 0.65, 1.03);

    // M1-03 & M1-04：六步步步逼近的影院级次声波巨步（配死寂停顿 + 渐急心跳 + 水波涟漪 + 高空落灰！）
    const colossusSteps = [
      // (t, sfxKey, vol, shake, shakeY, chroma, ripZ, ripStr, dustCnt, fovKick)
      [25.0, 'step_colossus_far',  0.80, 2.2, 1.6, 0.003, -920, 0.85, 38, 0.0],
      [29.6, 'step_colossus_mid',  0.88, 4.4, 3.2, 0.006, -780, 1.25, 65, -1.0],
      [34.4, 'step_colossus_mid',  0.96, 6.2, 4.6, 0.010, -640, 1.65, 85, -1.6],
      [39.5, 'step_colossus_near', 0.94, 7.6, 5.5, 0.013, -580, 1.85, 95, -2.0],
      [44.5, 'step_colossus_near', 1.00, 8.8, 6.4, 0.016, -500, 2.05, 110, -2.4],
      [48.7, 'step_colossus_near', 1.00, 9.6, 7.0, 0.018, -460, 2.20, 120, -2.6],
    ];
    for (const [st, key, vol, sh, shY, ch, rz, rStr, dCnt, fk] of colossusSteps) {
      TL.addSfx(st, key, vol, 1.0);
      TL.impact(st + 0.04, { shake: sh, shakeY: shY, freq: 18, decay: 0.72, chroma: ch, fovKick: fk });
      TL.ripple(st + 0.06, 0, rz, rStr, 290);
      TL.dustBurst(st + 0.14, -900, -40, dCnt, 1.2);
    }

    // 巨神在黑暗边缘移动时的非人深渊低频吐息
    TL.addSfx(33.8, 'abyss_breath', 0.76, 1.0);
    TL.addSfx(41.8, 'abyss_breath', 0.82, 0.94);

    // 影院级低沉闷重胸腔心跳（从第 1 步后的死寂里悄然响起，一路压迫加速到巨神走出黑暗！）
    const hbTimes = [27.2, 28.6, 31.4, 32.7, 33.8, 36.0, 37.0, 37.9, 38.7, 39.4, 42.2, 43.2, 44.1, 46.8, 47.7];
    for (let i = 0; i < hbTimes.length; i++) {
      const ratio = i / (hbTimes.length - 1);
      const amp = U.lerp(0.38, 1.05, ratio);
      TL.heartbeat(hbTimes[i], amp);
      TL.addSfx(hbTimes[i], 'heartbeat', U.lerp(0.45, 0.92, ratio), 1.0);
    }

    // M1-05：11.5s 影院级恐怖弓弦拉升 Tension Riser (52.35s -> 63.85s，随后留 0.10s 真空断音！)
    TL.addSfx(52.35, 'tension_riser', 0.86, 1.0);

    // 63.95s 巨神顶天立地全貌定格：史诗暗黑铜管震鸣 Abyssal Braaam + 反相冲击帧 + 铭牌砸落！
    TL.addSfx(63.95, 'boss_impact', 1.0, 1.0);
    TL.impact(63.95, {
      shake: 11.5,
      shakeY: 8.2,
      freq: 26,
      decay: 0.68,
      chroma: 0.024,
      flash: 0.42,
      flashColor: [1.0, 0.72, 0.86],
      invertDur: 0.055,
      fovKick: -4.0,
    });
    TL.flash(63.95, [1.0, 0.26, 0.54], 1.55, 0.02, 0.75);
    TL.ripple(63.95, 0, -580, 2.2, 340);
    TL.dustBurst(64.0, -820, 0, 140, 1.5);

    // M1-06：巨神冠顶俯视时的深渊回荡低息
    TL.addSfx(66.6, 'abyss_breath', 0.72, 0.88);

    // ===================== 4. 原版和风对白 & 神语字幕 =====================
    TL.addDialogue(16.5, 22.8, {
      style: 'box',
      speaker: '美铃',
      face: 'face_alert',
      text: '……好深、好冷的殿堂……这股甜腻的粉雾是怎么回事？\n连赤姬都在鞘里不停鸣颤……！',
      cps: 13,
    });

    TL.addDialogue(30.4, 34.2, {
      style: 'box',
      speaker: '美铃',
      face: 'face_uneasy',
      text: '有什么东西……在黑暗最深处走动……\n每一步……都在越走越近……！',
      cps: 13,
    });

    TL.addDialogue(45.2, 48.6, {
      style: 'box',
      speaker: '美铃',
      face: 'face_shock',
      text: '不可能……这么庞大的身躯……\n它正在从黑暗里走出来……！？',
      cps: 14,
    });

    TL.addDialogue(67.1, 69.5, {
      style: 'subtitle',
      text: '「……漫长岁月，你可真是让我好等啊。」',
      color: '#ffd6e6',
      cps: 13,
    });

    TL.addDialogue(69.65, 72.15, {
      style: 'subtitle',
      text: '「携赤姬踏入此殿之人——你可看清，自己正立于怎样的深渊之前？」',
      color: '#ffbcd6',
      cps: 17,
    });

    // ===================== 5. 无状态单帧完整求值 MV.evalState(t) =====================
    // 计算巨神迈步瞬间的沉重身体上下起伏（配合每一步踏出黑暗！）
    function evalDeityStepBob(t) {
      const stepStarts = [24.9, 29.5, 34.3, 39.4, 44.4, 48.6];
      let bob = 0;
      for (let i = 0; i < stepStarts.length; i++) {
        const dt = t - stepStarts[i];
        if (dt >= 0 && dt <= 1.7) {
          // 抬躯 -> 重重顿落
          const u = dt / 1.7;
          bob += Math.sin(u * Math.PI) * 18.0 * (1 - u * 0.3);
        }
      }
      return bob;
    }

    MV.evalState = function (t) {
      t = U.clamp(t, 0, TL.duration);

      const c = cam.at(t);
      const e = env.at(t);
      const imp = TL.evalImpacts(t);
      const heart = TL.evalHeart(t);
      const flashLight = TL.evalFlashLight(t);

      // 女主美铃动画与朝向判定（严格匹配相机方位！）
      const isBossPOV = t >= 66.5; // M1-06 巨神冠顶第一人称俯视！
      const isWalking = t < 11.82;
      let heroTex = 'hero_up_1';
      let heroW = 39;
      let heroH = 54.6;
      let heroBobY = 0;

      if (isBossPOV) {
        // 【核心修正】在 BOSS 第一人称俯视视角中，美铃面对着 BOSS（即面对镜头！），使用原版精致正面持刀立绘 hero_idle_0..5！
        const idleIdx = Math.floor(t * 5.0) % 6;
        heroTex = 'hero_idle_' + idleIdx;
        heroW = 72;   // 保持 120:100 原图比例，脚底居中与人物本体高约 56 匹配！
        heroH = 60;
        heroBobY = 0;
      } else if (isWalking) {
        const walkCycle = [0, 1, 2, 1];
        const stepIdx = Math.floor(t / 0.425) % 4;
        heroTex = 'hero_up_' + walkCycle[stepIdx];
        heroBobY = Math.abs(Math.sin((t / 0.425) * Math.PI)) * 1.6;
      } else {
        // 面对深渊戒备站立（背对身后相机）
        heroTex = 'hero_up_1';
        heroBobY = Math.sin(t * 2.2) * 0.4;
      }

      const heroRimColor = e.doorOpen > 0.15 ? [0.60, 0.80, 1.0] : [1.0, 0.36, 0.70];
      const heroRimAmt = e.doorOpen > 0.15 ? 0.38 * e.doorOpen + 0.08 : 0.16 + e.fogPink * 0.28 + e.deityLight * 0.16;
      const heroLit = 0.54 + e.doorOpen * 0.50 + e.heroGlow * 0.22 + e.deityLight * 0.14;
      const heroTint = [
        U.clamp(heroLit * (1.0 + e.fogPink * 0.14 + flashLight[0] * 0.35), 0.38, 1.25),
        U.clamp(heroLit * (0.96 - e.fogPink * 0.08 + flashLight[1] * 0.18), 0.34, 1.20),
        U.clamp(heroLit * (1.08 + e.doorOpen * 0.20 + flashLight[2] * 0.22), 0.40, 1.28),
      ];

      const sprites = [];

      // (A) 女主美铃 3D 像素立牌
      sprites.push({
        tex: heroTex,
        x: e.heroX,
        y: heroBobY,
        z: e.heroZ,
        w: heroW,
        h: heroH,
        billboard: true,
        alpha: 1.0,
        tint: heroTint,
        rimAmt: heroRimAmt,
        rimColor: heroRimColor,
        emissive: 0.03,
      });

      // (B) 唯一连续真实的 淫神 · 四季津穗琴 —— 从漆黑深渊 z=-1580 一步步走出至 z=-740，逐寸脱离暗影幕！
      // 总高 565 x 宽 516（美铃身高的 10.3 倍！在 ±420 宽 x 1120 高的宏伟神殿中丝毫不挤！）
      const deityX = 0;
      const deityZ = e.deityZ;
      const stepBob = evalDeityStepBob(t);

      if (e.deityReveal > 0.005 || e.eyeReveal > 0.005) {
        const dFrame = Math.floor(t * 2.0) % 3;
        const breath = Math.sin(t * 1.05);
        const swayBack = Math.sin(t * 0.72) * 9.0;
        const swayCore = Math.sin(t * 0.58 + 1.2) * 3.5;

        const dVis = e.deityReveal > 0.01 ? U.clamp(e.deityReveal + flashLight[0] * 0.18, 0, 0.94) : 0;
        const coreH = 566 * (1 + breath * 0.011);
        const coreW = 517 * (1 - breath * 0.006);
        // 真实暗影幕渐出参数：[已显露高度Y, 柔和噪波过渡带宽度, 是否启用(1), 暗影系数]
        const emergeCfg = e.deityEmergeY < 900 ? [e.deityEmergeY, 95.0, 1.0, 1.0] : [9999.0, 100.0, 0.0, 0.0];

        // 层 1（更深 Z 层：左右外展巨型暗灰蛇颈，独立视差错动）
        if (dVis > 0.01) {
          sprites.push({
            tex: 'deity_back_' + dFrame,
            x: deityX + swayBack,
            y: 8 + stepBob * 0.85 + Math.cos(t * 0.82) * 4.0,
            z: deityZ - 76,
            w: coreW * 1.07,
            h: coreH * 1.04,
            billboard: false,
            skewX: Math.sin(t * 0.85) * 11,
            alpha: 1.0,
            tint: [dVis * 0.84, dVis * 0.74, dVis * 0.88],
            rimAmt: (0.55 + e.deityLight * 0.22) * dVis,
            rimColor: [1.0, 0.22, 0.58],
            emissive: 0.0,
            ignoreFog: 0.42,
            emerge: emergeCfg,
          });
        }

        // 层 2（核心主躯：肉质盘踞躯座 + 苍白巨爪 + 垂直眼裂 + 中央怪首）
        if (dVis > 0.01) {
          sprites.push({
            tex: 'deity_core_' + dFrame,
            x: deityX + swayCore,
            y: 10 + stepBob,
            z: deityZ,
            w: coreW,
            h: coreH,
            billboard: false,
            skewX: Math.sin(t * 0.60 + 0.8) * 3.8,
            alpha: 1.0,
            tint: [dVis * 0.94, dVis * 0.81, dVis * 0.90],
            rimAmt: (0.46 + e.deityLight * 0.22) * dVis,
            rimColor: [1.0, 0.28, 0.62],
            emissive: 0.0,
            ignoreFog: 0.46,
            emerge: emergeCfg,
          });
        }

        // 层 3（独立自发光猩红粉眼与利齿冷光——穿透黑暗率先睁开！）
        if (e.eyeReveal > 0.005) {
          const eyePulse = 0.88 + 0.18 * Math.sin(t * 4.2);
          sprites.push({
            tex: 'deity_emi_' + dFrame,
            x: deityX + swayCore,
            y: 10 + stepBob,
            z: deityZ + 10,
            w: coreW,
            h: coreH,
            billboard: false,
            additive: true,
            writeDepth: false,
            alpha: U.clamp(e.eyeReveal * 1.15, 0, 1),
            tint: [1.45 * eyePulse, 0.38 * eyePulse, 0.82 * eyePulse],
            emissive: 1.95 * eyePulse,
            eyeReveal: e.eyeReveal,
            ignoreFog: 0.96,
          });
        }
      }

      // ===================== HUD 叠加状态 =====================
      const actTitleAlpha = U.window(t, 1.0, 5.4, 0.9, 1.1);

      let swordCutin = null;
      if (t >= 15.4 && t <= 23.4) {
        const alpha = U.window(t, 15.45, 23.35, 0.45, 0.55);
        const slide = U.invLerp(15.45, 16.35, t);
        const mix = U.smoothstep(17.7, 19.3, t);
        const vibe = 0.16 + 0.84 * U.smoothstep(16.2, 18.8, t);
        swordCutin = { alpha, slide, mix, vibe };
      }

      let bossPlate = null;
      if (t >= 63.95 && t <= 66.48) {
        const progress = U.invLerp(63.95, 64.48, t);
        const alpha = U.window(t, 63.95, 66.48, 0.04, 0.30);
        bossPlate = { progress, alpha };
      }

      return {
        t,
        cam: {
          x: c.x,
          y: c.y,
          z: c.z,
          tx: c.tx,
          ty: c.ty,
          tz: c.tz,
          fov: c.fov + imp.fovKick - heart * 0.65,
          roll: c.roll,
        },
        shakeWorldX: imp.sx,
        shakeWorldY: imp.sy,
        doorOpen: e.doorOpen,
        hero: { x: e.heroX, y: heroBobY, z: e.heroZ },
        heroGlow: e.heroGlow,
        deity: { x: deityX, y: 10 + stepBob, z: deityZ },
        deityLight: e.deityLight,
        deityColor: [1.0, 0.22, 0.54],
        flashLight,
        domainReveal: e.domainReveal,
        fogDensity: e.fogDensity,
        fogFrontZ: e.fogFrontZ,
        fogPink: e.fogPink,
        fogHeightScale: e.fogHeightScale,
        spriteFogColor: [
          U.lerp(0.012, 0.15, e.fogPink),
          U.lerp(0.008, 0.036, e.fogPink),
          U.lerp(0.018, 0.095, e.fogPink),
        ],
        sprites,
        post: {
          t,
          bloomAmt: e.bloomAmt,
          chroma: imp.chroma + heart * 0.0022,
          flash: imp.flash,
          flashColor: imp.flashColor,
          invert: imp.invert,
          vignette: e.vignette,
          heartPulse: heart,
          letterbox: e.letterbox,
          fade: e.fade,
          exposure: e.exposure,
          desat: e.desat,
        },
        letterbox: e.letterbox,
        actTitleAlpha,
        openingCredits: (t >= 6.0 && t <= 30.0) ? { enabled: true } : null,
        swordCutin,
        bossPlate,
        topShadowFrame: e.topShadowFrame,
      };
    };
  };
})();
