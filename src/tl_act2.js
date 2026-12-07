// src/tl_act2.js — 第二幕《绝对压制、双线伏笔揭秘与双宝觉醒》（85.5秒 · M2-01 ~ M2-08 全无状态电影级时间轴）
(function () {
  const MV = (window.MV = window.MV || {});
  const U = MV.U;
  const TL = MV.TL;
  const Track = MV.Track;

  MV.buildAct2Timeline = function () {
    TL.clear();
    TL.duration = 85.5;

    // ===================== 镜头表 =====================
    TL.addShot(0.0,  13.0, 'M2-01', '破釜险计被识破（大灵树勾玉闪回 → 粉黑海啸压熄）');
    TL.addShot(13.0, 31.0, 'M2-02', '神格绝对压制 & 同伴托付走马灯（精力抽离·绝望跪地）');
    TL.addShot(31.0, 45.0, 'M2-03', '【双线切场】外界秘绿之森：师父业叶「机会是制造出来的」');
    TL.addShot(45.0, 55.0, 'M2-04', '加雷兹雪峰暗印闭环 → 业叶金白封印从巨神体内炸裂！');
    TL.addShot(55.0, 66.5, 'M2-05', '双法宝觉醒：明翠勾玉 × 万写宝镜 3D 翻转折射净世神光');
    TL.addShot(66.5, 76.0, 'M2-06', '神刀·天姬重铸！青天光柱直刺穹顶 & 青弧斩退巨神');
    TL.addShot(76.0, 81.2, 'M2-07', '封印锁链崩断 · 恶神暴怒（青天 vs 猩红两极对峙）');
    TL.addShot(81.2, 85.5, 'M2-08', '宏伟 3D 终战主视点定格（三记太鼓砸落战斗 UI）');

    // ===================== 1. 相机主轨道（无缝承接第一幕结尾站位！） =====================
    const cam = new Track({
      x: 82, y: 46, z: -295,
      tx: -6, ty: 38, tz: -188,
      fov: 42, roll: 0,
    });

    // M2-01 (0.0 - 13.0)：前段美铃斜前近中景（面向巨神，正面持刀清晰可见！），8.4s 粉黑海啸扑来切回背后广角震撼压顶！
    cam
      .set(0.0,  { x: 96, y: 48, z: -310, tx: -6, ty: 36, tz: -188, fov: 42, roll: 0.0 })
      .to(8.35,  { x: 76, y: 42, z: -292, tx: -6, ty: 34, tz: -188, fov: 38, roll: 0.0 }, U.easeInOutSine)
      .set(8.4,  { x: 52, y: 44, z: -55,  tx: 0,  ty: 165, tz: -740, fov: 50, roll: 0.0 })
      .to(12.95, { x: 46, y: 38, z: -32,  tx: 0,  ty: 185, tz: -740, fov: 56, roll: -0.025 }, U.easeOutCubic);

    // M2-02 (13.0 - 31.0)：极致窒息垂直下压 + 失衡荷兰角，把跪地美铃压在画面下缘，高空巨神笼罩一切！
    cam
      .set(13.0, { x: -64, y: 66, z: -62,  tx: -2, ty: 88,  tz: -440, fov: 46, roll: -0.02 })
      .to(22.0,  { x: -56, y: 44, z: -78,  tx: -4, ty: 72,  tz: -480, fov: 41, roll: -0.075 }, U.easeInOutSine)
      .to(30.95, { x: -48, y: 28, z: -92,  tx: -4, ty: 60,  tz: -520, fov: 36, roll: -0.095 }, U.easeInOutSine);

    // M2-03 (31.0 - 45.0) 与 M2-04 前段 (45.0 - 49.75)：全屏双线切场期间 3D 相机静待暗殿神坛预备爆发！
    cam
      .set(49.75, { x: 36, y: 38, z: -52, tx: 0, ty: 245, tz: -740, fov: 54, roll: 0.0 })
      .to(51.8,   { x: 26, y: 44, z: -28, tx: 0, ty: 268, tz: -740, fov: 57, roll: 0.0 }, U.easeOutCubic)
      // 52.1s 反打美铃抬头重燃斗志中近景：机位在(-195,22,-218) 完美避开(-135,-240)石墩与大门，背景为深邃宏伟红柱长廊，美铃居对话框正上方！
      .set(52.1,  { x: -195, y: 22, z: -218, tx: -6, ty: 13, tz: -188, fov: 40, roll: 0.0 })
      .to(54.95,  { x: -182, y: 25, z: -208, tx: -6, ty: 15, tz: -188, fov: 38, roll: 0.0 }, U.easeInOutSine);

    // M2-05 (55.0 - 66.5)：【双法宝觉醒 宏伟殿堂弧形机位推进！】
    // 前半美铃腾空立于中右安全区（完全避开左侧勾玉特写窗与底部对话框），后半三点黄金构图：右美铃 -> 中右清晰宝镜 -> 中左净世光柱直贯封印巨神！
    cam
      .set(55.0, { x: -82,  y: 78,  z: -6,  tx: -32, ty: 92,  tz: -420, fov: 48, roll: 0.0 })
      .to(59.2,  { x: -125, y: 96,  z: -24, tx: -8,  ty: 125, tz: -480, fov: 50, roll: 0.0 }, U.easeInOutSine)
      .to(62.2,  { x: -158, y: 108, z: -68, tx: 4,   ty: 178, tz: -580, fov: 53, roll: -0.012 }, U.easeInOutCubic)
      .to(66.45, { x: -122, y: 92,  z: -48, tx: 0,   ty: 185, tz: -640, fov: 53, roll: 0.0 }, U.easeOutQuad);

    // M2-06 (66.5 - 76.0)：神刀·天姬重铸！低角仰拍青天光柱直穿 1120 穹顶 → 72.3s 右前景美铃挥出青天月牙剑虹劈退巨神！
    cam
      .set(66.5, { x: -115, y: 32, z: -78,  tx: -6,  ty: 95,  tz: -220, fov: 48, roll: 0.0 })
      .to(70.5,  { x: -102, y: 26, z: -42,  tx: -6,  ty: 245, tz: -220, fov: 56, roll: 0.012 }, U.easeInOutCubic)
      .set(72.3, { x: -118, y: 42, z: 18,   tx: -28, ty: 145, tz: -560, fov: 54, roll: 0.0 })
      .to(75.95, { x: -102, y: 48, z: 30,   tx: -22, ty: 185, tz: -660, fov: 52, roll: -0.01 }, U.easeOutCubic);

    // M2-07 (76.0 - 81.2) -> M2-08 (81.2 - 85.5)：巨神扯断封印暴怒，镜头一镜顺滑拉远至【宏伟 3D 终战主视点】！
    // 左中完整无切顶矗立 566 高巨神（顶冠低于顶部横幅），右前景美铃立于两大状态窗之间零遮挡！
    cam
      .set(76.0, { x: -42, y: 42, z: -62, tx: 0,   ty: 265, tz: -740, fov: 52, roll: -0.015 })
      .to(81.2,  { x: 235, y: 48, z: 120, tx: 175, ty: 220, tz: -650, fov: 56, roll: 0.0 }, U.easeInOutCubic)
      .to(85.5,  { x: 224, y: 50, z: 108, tx: 168, ty: 222, tz: -650, fov: 55, roll: 0.0 }, U.easeOutQuad);

    // ===================== 2. 场景光照、雾气与形态演化轨道 =====================
    const env = new Track({
      doorOpen: 0.0,
      heroX: -6,
      heroY: 0,
      heroZ: -188,
      heroGlow: 0.65,
      heroLightR: 0.45,
      heroLightG: 0.50,
      heroLightB: 0.62,
      fogPink: 0.72,
      fogFrontZ: 60,
      fogDensity: 0.0010,
      fogHeightScale: 0.85,
      deityZ: -740,
      deityReveal: 0.92,
      deityLight: 2.35,
      eyeReveal: 1.0,
      domainReveal: 0.78,
      sealedAmt: 0.0, // 0=常态巨神 1=业叶金白封印缠身态
      vignette: 0.52,
      exposure: 1.15,
      desat: 0.06,
      bloomAmt: 0.96,
      letterbox: 0.0,
      fade: 0.0,
    });

    env
      // M2-01 (0-13s)：开场柔淡入 → 怀中勾玉透出一缕翠绿微光 → 8.4s 粉黑海啸暴涨吞没！
      .set(0.0, {
        fade: 0.0, heroX: -6, heroY: 0, heroZ: -188, heroGlow: 0.72,
        heroLightR: 0.35, heroLightG: 0.85, heroLightB: 0.62,
        fogPink: 0.68, fogFrontZ: 40, fogDensity: 0.00105, fogHeightScale: 0.85,
        deityZ: -740, deityReveal: 0.92, deityLight: 2.25, eyeReveal: 1.0, domainReveal: 0.72,
        sealedAmt: 0.0, vignette: 0.50, exposure: 1.15, desat: 0.06, bloomAmt: 0.95,
      })
      .to(0.85,  { fade: 1.0 }, U.easeOutCubic)
      .to(7.8,   { heroGlow: 1.25, heroLightR: 0.25, heroLightG: 1.0, heroLightB: 0.58 }, U.easeInOutSine)
      // 8.4s 粉黑神域海啸暴涨压熄勾玉绿光！
      .to(9.2,   { heroGlow: 0.42, heroLightR: 0.85, heroLightG: 0.25, heroLightB: 0.52, fogPink: 1.18, fogFrontZ: 180, fogDensity: 0.00165, fogHeightScale: 1.35, deityLight: 3.1, vignette: 0.68 }, U.easeOutCubic)

      // M2-02 (13-31s)：窒息压制、暗角收拢、绝望压黑！
      .to(22.0,  { fogPink: 1.25, fogDensity: 0.00185, vignette: 0.84, desat: 0.22, exposure: 1.02 }, U.easeInOutSine)
      .to(30.6,  { vignette: 0.95, desat: 0.34, exposure: 0.90, fade: 1.0 }, U.easeInOutSine)
      // 30.85-31.35s 绝对静默压黑切入双线舞台！
      .to(30.98, { fade: 0.0 }, U.easeInQuad)
      .set(31.42, { fade: 1.0, vignette: 0.35, desat: 0.0, exposure: 1.12 })

      // M2-04 (49.75s) 硬切回暗殿 → 49.85s 业叶金白封印轰然炸裂！粉雾震散、巨神切为金白封印态！
      // 显式锁住 heroX/Y/Z 与压制末期灯光，彻底消灭跨段 Track 插值漂移！
      .set(49.75, {
        fade: 1.0, heroX: -6, heroY: 0, heroZ: -188, heroGlow: 0.42,
        heroLightR: 0.85, heroLightG: 0.25, heroLightB: 0.52,
        fogPink: 1.10, fogDensity: 0.0014, deityZ: -740, deityLight: 2.5,
        sealedAmt: 0.0, vignette: 0.55, desat: 0.04, exposure: 1.12, bloomAmt: 0.86,
      })
      .set(49.88, { sealedAmt: 1.0 })
      .to(51.4,   { fogPink: 0.35, fogFrontZ: -420, fogDensity: 0.00085, deityLight: 1.45, heroGlow: 1.05, heroLightR: 1.0, heroLightG: 0.88, heroLightB: 0.55, bloomAmt: 0.88 }, U.easeOutExpo)
      .set(54.95, { heroX: -6, heroY: 0, heroZ: -188 })

      // M2-05 (55-66.5s)：双法宝觉醒！美铃从地面腾空跃起，勾玉翠绿光 -> 宝镜纯白翠金十倍折射照耀千尺古殿！
      .to(56.4,  { heroX: -6, heroY: 72, heroZ: -188, heroGlow: 2.0, heroLightR: 0.20, heroLightG: 1.0, heroLightB: 0.56, fogPink: 0.25, vignette: 0.36, bloomAmt: 0.84 }, U.easeOutCubic)
      .to(60.5,  { heroX: -6, heroY: 74, heroZ: -188, heroGlow: 2.3, heroLightR: 0.35, heroLightG: 1.0, heroLightB: 0.72 }, U.easeInOutSine)
      // 60.6s 万写宝镜十倍增幅折射纯白神光（严格克制曝光与泛光，保留宝镜精致花纹与大殿纵深！）
      .to(61.5,  { heroGlow: 3.1, heroLightR: 0.75, heroLightG: 1.0, heroLightB: 0.90, fogPink: 0.06, fogDensity: 0.00065, exposure: 1.14, bloomAmt: 0.88 }, U.easeOutExpo)
      .to(66.4,  { heroX: -6, heroY: 42, heroZ: -188, heroGlow: 2.8, heroLightR: 0.55, heroLightG: 0.94, heroLightB: 1.0, exposure: 1.13, bloomAmt: 0.86 }, U.easeInOutSine)

      // M2-06 (66.5-76s)：神刀·天姬重铸！青天蓝光直冲穹顶照亮整座古神殿，72.8s 落地青弧斩退巨神！
      .to(69.5,  { heroX: -6, heroY: 22, heroZ: -188, heroGlow: 3.6, heroLightR: 0.22, heroLightG: 0.82, heroLightB: 1.0, fogPink: 0.03, exposure: 1.15, bloomAmt: 0.90 }, U.easeOutCubic)
      .to(72.6,  { heroX: -6, heroY: 0,  heroZ: -188, deityZ: -740, heroGlow: 3.0, heroLightR: 0.24, heroLightG: 0.84, heroLightB: 1.0, bloomAmt: 0.86 }, U.easeOutQuad)
      // 73.2s 青天横斩击中神坛，巨神震退一小步！
      .to(74.2,  { deityZ: -785, deityLight: 1.65 }, U.easeOutCubic)
      .to(75.95, { deityZ: -760 }, U.easeInOutSine)

      // M2-07 (76-81.2s)：76.2s 巨神扯断封印锁链暴怒回归常态，77.5s 起美铃腾挪至右前景终战阵位，青蓝 vs 猩红两极对峙！
      .set(76.25, { sealedAmt: 0.0 })
      .to(77.5,  { heroX: -6, heroZ: -188, deityZ: -740, deityLight: 2.65, fogPink: 0.42, fogFrontZ: -380, fogDensity: 0.00088, heroGlow: 2.2, heroLightR: 0.26, heroLightG: 0.85, heroLightB: 1.0, domainReveal: 0.82, bloomAmt: 0.90, vignette: 0.40 }, U.easeOutCubic)

      // M2-08 (81.2-85.5s)：美铃稳立右前景 (312, 0, -285) 处于左下BOSS条与右下状态窗之间零遮挡，三记太鼓砸落战斗 UI！
      .to(81.2,  { heroX: 312, heroZ: -285, heroY: 0, heroGlow: 2.1, exposure: 1.14, vignette: 0.36 }, U.easeInOutCubic)
      .to(85.5,  { fade: 1.0 }, U.easeInOutSine);

    // ===================== 3. 影院级声画同步排程（Pedalboard 专业音轨 + 真乐器原版配乐！） =====================
    // M2-01~02 压制期：动态低通水下窒息滤波版 yomi2_suppress.mp3（在 30.9s 陡然切断静默！）
    TL.addMusic('asset/music/yomi2_suppress.mp3', 0.0, 0.0, 31.0, 0.72, 0.6, 0.1);
    // 暗殿深渊低频底噪（仅在暗殿时段轻声铺底，30.9s 同步切断！）
    TL.addMusic('asset/music/shrine_drone.mp3', 0.0, 10.0, 30.9, 0.32, 0.6, 0.1);
    // M2-03~04 前段（外界月下秘绿之森 + 加雷兹雪峰回忆）：原版清幽狐之森真乐器配乐 mother_wood.mp3！
    TL.addMusic('asset/music/mother_wood.mp3', 31.5, 0.0, 18.2, 0.68, 1.0, 0.35);
    // M2-04 封印炸裂（49.85s）-> M2-08 终战定格：超燃和风真乐器史诗曲 akatsuki.mp3 一拍炸响直冲高潮！
    TL.addMusic('asset/music/akatsuki.mp3', 49.85, 0.0, 36.2, 0.78, 0.2, 1.4);

    // M2-01：勾玉微亮轻鸣 -> 8.4s 粉黑海啸压顶！
    TL.addSfx(2.1, 'shrine_chime', 0.38, 1.15, 2.8);
    TL.addSfx(8.35, 'miasma_surge', 0.96, 1.0);
    TL.impact(8.42, { shake: 8.5, shakeY: 5.5, freq: 22, decay: 0.75, chroma: 0.018, fovKick: -2.5 });
    TL.ripple(8.45, 0, -560, 2.0, 340);
    TL.dustBurst(8.5, -720, -40, 95, 1.3);

    // M2-02：美铃跪地压制 + 反向混响抽吸耳鸣 + 越来越慢、濒临停跳的沉重心跳！
    TL.addSfx(13.2, 'step_colossus_near', 0.75, 0.92);
    TL.impact(13.25, { shake: 4.2, shakeY: 3.0, freq: 16, decay: 0.55, chroma: 0.008 });
    TL.addSfx(15.0, 'drain_whisper', 0.72, 1.0);
    TL.addSfx(22.8, 'drain_whisper', 0.80, 0.95);
    const slowHbs = [14.2, 15.6, 17.1, 18.8, 20.6, 22.5, 24.5, 26.6, 28.8];
    for (let i = 0; i < slowHbs.length; i++) {
      TL.heartbeat(slowHbs[i], U.lerp(0.65, 1.05, i / (slowHbs.length - 1)));
      TL.addSfx(slowHbs[i], 'heartbeat', U.lerp(0.60, 0.88, i / (slowHbs.length - 1)), U.lerp(0.95, 0.84, i / (slowHbs.length - 1)));
    }

    // M2-03：0.45s 绝对静默后，31.48s 响起清越空灵巫女银铃切入月下大灵树！
    TL.addSfx(31.48, 'shrine_chime', 0.85, 1.0);
    TL.addSfx(39.8,  'shrine_chime', 0.55, 1.08);

    // M2-04：46.4s 加雷兹雪峰温柔金白封咒融入心口 -> 49.85s 业叶封印轰然从巨神体内炸裂！
    TL.addSfx(46.4, 'seal_implant', 0.78, 1.0);
    TL.addSfx(49.82, 'seal_shatter', 1.0, 1.0);
    TL.impact(49.85, {
      shake: 12.0,
      shakeY: 8.5,
      freq: 28,
      decay: 0.72,
      chroma: 0.026,
      flash: 0.58,
      flashColor: [1.0, 0.96, 0.78],
      invertDur: 0.055, // 3 帧刺目黑白反相！
      fovKick: -4.2,
    });
    TL.flash(49.85, [1.0, 0.92, 0.62], 2.2, 0.02, 0.85);
    TL.ripple(49.88, 0, -700, 2.4, 380);
    TL.dustBurst(49.9, -850, 0, 130, 1.4);

    // M2-05：明翠勾玉充能 -> 60.6s 万写宝镜 3D 翻转十倍增幅折射净世光柱！
    TL.addSfx(55.4, 'jade_charge', 0.88, 1.0);
    TL.addSfx(60.55, 'mirror_prism_beam', 1.0, 1.0);
    TL.impact(60.6, { shake: 8.0, shakeY: 5.0, freq: 24, decay: 0.62, chroma: 0.018, flash: 0.45, flashColor: [0.82, 1.0, 0.92] });
    TL.flash(60.6, [0.55, 1.0, 0.82], 2.0, 0.02, 0.85);
    TL.ripple(60.65, 0, -340, 2.2, 360);

    // M2-06：神刀·天姬重铸龙吟 -> 72.9s 青天横斩劈退巨神！
    TL.addSfx(68.9, 'blade_reborn', 1.0, 1.0);
    TL.impact(68.95, { shake: 7.5, shakeY: 6.0, freq: 26, decay: 0.58, chroma: 0.020, flash: 0.48, flashColor: [0.72, 0.96, 1.0], invertDur: 0.036 });
    TL.flash(68.95, [0.35, 0.88, 1.0], 2.2, 0.02, 0.90);
    TL.addSfx(72.85, 'sword_rattle', 0.85, 1.12);
    TL.addSfx(72.95, 'blade_reborn', 0.82, 1.15, 2.4);
    TL.impact(73.15, { shake: 8.8, shakeY: 5.2, freq: 26, decay: 0.50, chroma: 0.018 });
    TL.ripple(73.2, 0, -680, 2.0, 340);

    // M2-07：76.2s 巨神扯断封印锁链暴怒！
    TL.addSfx(76.18, 'chain_break', 0.98, 1.0);
    TL.addSfx(76.6,  'abyss_breath', 0.82, 0.86);
    TL.impact(76.22, { shake: 10.5, shakeY: 7.5, freq: 24, decay: 0.68, chroma: 0.020, flash: 0.28, flashColor: [1.0, 0.35, 0.62] });
    TL.dustBurst(76.25, -880, -40, 120, 1.4);

    // M2-08：三记和风大太鼓砸落原版战斗 UI！
    TL.addSfx(81.75, 'taiko_hit', 0.92, 0.92);
    TL.addSfx(82.40, 'taiko_hit', 0.94, 1.00);
    TL.addSfx(83.05, 'taiko_hit', 1.00, 1.08);
    TL.impact(81.78, { shake: 2.2, shakeY: 1.8, freq: 20, decay: 0.22 });
    TL.impact(82.43, { shake: 2.4, shakeY: 2.0, freq: 20, decay: 0.22 });
    TL.impact(83.08, { shake: 3.4, shakeY: 2.6, freq: 22, decay: 0.30, chroma: 0.008 });

    // ===================== 4. 原版还原与伏笔闭环全对白 =====================
    // M2-01：大灵树 3 秒闪回 + 巨神识破（避开 0.2-2.05s 章题！）
    TL.addDialogue(2.35, 5.55, {
      style: 'box',
      speaker: '木灵·翠（回想）',
      speakerColor: '#8df2c2',
      face: 'face_sui',
      text: '唯有带着未净化的赤姬才准入神域——趁它露出破绽，\n用这枚『明翠勾玉』配『万写宝镜』增幅，重铸神刀天姬！',
      cps: 22,
    });
    TL.addDialogue(5.9, 8.3, {
      style: 'box',
      speaker: '美铃',
      face: 'face_fierce',
      text: '就是现在……趁它大意，用明翠的勾玉净化赤姬——！',
      cps: 18,
    });
    TL.addDialogue(8.9, 12.6, {
      style: 'subtitle',
      text: '「天真……灵树碎片的萤火，在吾正统淫气面前毫无意义！」',
      color: '#ffbcd8',
      cps: 16,
    });

    // M2-02：压制与走马灯回响
    TL.addDialogue(13.6, 16.8, {
      style: 'box',
      speaker: '美铃',
      face: 'face_sad',
      text: '唔……！身体动弹不得……正统神格的淫气……\n等级差距……竟然这么大吗……！',
      cps: 15,
    });
    TL.addDialogue(17.4, 20.6, {
      style: 'box',
      speaker: '乐阳村婢女（回想）',
      speakerColor: '#e2a8c8',
      face: 'face_maid',
      text: '无论你怀着什么打算，在四季津穗琴大人御前都是徒劳的。',
      cps: 18,
    });
    TL.addDialogue(21.1, 24.4, {
      style: 'box',
      speaker: '穗江津 & 义天（回想）',
      speakerColor: '#f2c896',
      face: 'face_zuietsu',
      text: '拿着妖刀孤身去见淫神简直是送羊入虎口！别赌命啊美铃！',
      cps: 18,
    });
    TL.addDialogue(24.9, 27.9, {
      style: 'box',
      speaker: '京都挚友·凌华（回想）',
      speakerColor: '#a6d4ff',
      face: 'face_renka',
      text: '收下家族秘宝吧……一定要平安凯旋，我在京都等你回来！',
      cps: 18,
    });
    TL.addDialogue(28.2, 30.7, {
      style: 'box',
      speaker: '美铃',
      face: 'face_sad',
      text: '大家明明都在阻止我……对不起……我什么都做不到……',
      cps: 17,
    });

    // M2-03：外界月下秘绿之森（原作 Map 083 双线交叉剪辑！）
    TL.addDialogue(32.1, 35.8, {
      style: 'box',
      speaker: '狸妖首领·义天',
      speakerColor: '#f2c896',
      face: 'face_giten',
      text: '业叶你这老狐狸跑哪去了！？\n那丫头靠赌一个『奇迹破绽』去弑神，根本就是在送死！！',
      cps: 18,
    });
    TL.addDialogue(36.3, 40.5, {
      style: 'box',
      speaker: '白毛仙狐·业叶（师父）',
      speakerColor: '#b8e0ff',
      face: 'face_nariha',
      text: '赌博？那种破绽，靠祈祷当然不会出现……\n——机会，是亲手制造出来的。',
      cps: 15,
    });
    TL.addDialogue(40.9, 44.7, {
      style: 'box',
      speaker: '白毛仙狐·业叶（师父）',
      speakerColor: '#b8e0ff',
      face: 'face_nariha_serious',
      text: '我以『阴阳反转』秘术逆炼了针对淫神的特制封咒，\n唯有在他亲自吞噬精力的一刻，方会从体内反噬引爆！',
      cps: 17,
    });

    // M2-04：加雷兹雪峰温柔回忆 -> 暗殿封印炸裂！
    TL.addDialogue(45.5, 49.4, {
      style: 'subtitle',
      text: '「记住……无论面临多么绝望的境况都绝不要放弃——你所期望的机会，绝对会到来的。」',
      color: '#fff2cc',
      glow: 'rgba(255, 200, 95, 0.85)',
      cps: 19,
    });
    TL.addDialogue(50.2, 52.0, {
      style: 'subtitle',
      text: '「咕噢噢噢——！！何人竟在吾体内种下封咒？！」',
      color: '#ff9ec4',
      cps: 20,
    });
    TL.addDialogue(52.3, 54.9, {
      style: 'box',
      speaker: '美铃',
      face: 'face_angry',
      text: '这股温柔又清澈的妖气……从小憧憬到大的……是业叶大人！！',
      cps: 20,
    });

    // M2-05：双法宝觉醒
    TL.addDialogue(55.4, 59.3, {
      style: 'box',
      speaker: '美铃',
      face: 'face_fierce',
      text: '有大家在背后支撑着我——明翠的勾玉！翠，把力量借给我！！',
      cps: 19,
    });
    TL.addDialogue(60.0, 65.2, {
      style: 'box',
      speaker: '美铃',
      face: 'face_angry',
      text: '万写的宝镜！！将净化之光十倍增幅，照穿这片邪恶领域吧！！',
      cps: 19,
    });

    // M2-06：神刀天姬重铸
    TL.addDialogue(66.9, 71.8, {
      style: 'box',
      speaker: '美铃',
      face: 'face_hero_tenhime',
      text: '赤姬——不，『天姬』！！\n斩断纠缠你千年的污秽咒缚，绽放真正的青天之光吧！！',
      cps: 19,
    });

    // M2-07 & M2-08：封印崩断 & 战前宣言（81.60s 前收起对话框，保证 81.75s 战斗 UI 砸落时 100% 零重叠！）
    TL.addDialogue(76.4, 78.9, {
      style: 'subtitle',
      text: '「区区幼狐与堕落旧刃……竟敢坏吾仪轨！给我沉入淫气之海吧！！」',
      color: '#ff9ec4',
      cps: 20,
    });
    TL.addDialogue(79.1, 81.55, {
      style: 'box',
      speaker: '美铃',
      speakerColor: '#8ef0ff',
      face: 'face_hero_tenhime',
      text: '淫神·四季津穗琴——现在，我便与天姬一同将你彻底讨伐！！',
      cps: 22,
    });

    // ===================== 5. 无状态单帧求值 MV.evalState(t) =====================
    MV.evalState = function (t) {
      t = U.clamp(t, 0, TL.duration);

      const c = cam.at(t);
      const e = env.at(t);
      const imp = TL.evalImpacts(t);
      const heart = TL.evalHeart(t);
      const flashLight = TL.evalFlashLight(t);

      // 严格按相机方位与剧情动作选择美铃精灵（严守朝向铁律！）
      let heroTex = 'hero_idle_0';
      let heroW = 72, heroH = 60;
      let heroFlipX = false;

      if (t < 8.4) {
        // M2-01 前段：相机在美铃前方 (-Z 侧)，美铃正面迎向巨神
        heroTex = 'hero_idle_' + (Math.floor(t * 5.0) % 6);
      } else if (t < 13.0) {
        // M2-01 后段：相机在美铃身后 (+Z 侧) 拍巨浪压顶，使用背面！
        heroTex = 'hero_up_1';
        heroW = 39; heroH = 54.6;
      } else if (t < 52.1) {
        // M2-02 绝对压制跪地（原版 move敗北.png 帧 0->3 逐渐被淫气侵蚀！）
        const kIdx = Math.min(3, Math.floor(U.invLerp(13.2, 29.0, t) * 4));
        heroTex = 'hero_kneel_' + kIdx;
        heroW = 74; heroH = 62;
      } else if (t < 55.0) {
        // M2-04 结尾反打美铃抬头重燃斗志（相机在美铃前方 -Z 侧，正面持刀！）
        heroTex = 'hero_idle_' + (Math.floor(t * 6.0) % 6);
      } else if (t < 72.3) {
        // M2-05 & M2-06 前段：腾空结印举起勾玉宝镜 & 重铸神刀天姬！
        heroTex = 'hero_cast_' + (Math.floor(t * 5.0) % 2);
        heroW = 76; heroH = 64;
      } else if (t < 74.5) {
        // M2-06 72.3-74.5s：神刀天姬青天横斩（原版 move攻撃b.png 7帧！）
        const aIdx = Math.min(6, Math.floor(U.invLerp(72.4, 73.9, t) * 7));
        heroTex = 'hero_atk_blue_' + aIdx;
        heroW = 84; heroH = 70;
      } else {
        // M2-07 & M2-08：宏伟 3D 终战主视点（巨神在左深处、美铃在右前景，原版 hero_idle 天然面朝左迎敌！）
        heroTex = 'hero_idle_' + (Math.floor(t * 6.0) % 6);
        heroW = 86; heroH = 72;
      }

      const heroRimColor =
        t >= 66.5 ? [0.35, 0.92, 1.0]
        : t >= 55.0 ? [0.45, 1.0, 0.72]
        : t >= 49.85 ? [1.0, 0.92, 0.62]
        : [1.0, 0.34, 0.68];

      const sprites = [];
      const fx3d = [];
      const extraParticles = [];

      // (A) 女主美铃 3D 像素立牌
      sprites.push({
        tex: heroTex,
        x: e.heroX,
        y: e.heroY,
        z: e.heroZ,
        w: heroW,
        h: heroH,
        flipX: heroFlipX,
        billboard: true,
        alpha: 1.0,
        tint: [
          U.clamp(0.75 + e.heroLightR * 0.35 + flashLight[0] * 0.25, 0.4, 1.35),
          U.clamp(0.72 + e.heroLightG * 0.35 + flashLight[1] * 0.25, 0.38, 1.35),
          U.clamp(0.78 + e.heroLightB * 0.35 + flashLight[2] * 0.25, 0.42, 1.35),
        ],
        rimAmt: 0.28 + Math.min(0.65, e.heroGlow * 0.22),
        rimColor: heroRimColor,
        emissive: t >= 55.0 ? 0.12 : 0.03,
      });

      // (B) 唯一连续巨神 · 四季津穗琴（常态 <-> 原版 Row 3 金白封印缠身态无缝切换！）
      const deityX = 0;
      const deityZ = e.deityZ;
      const dFrame = Math.floor(t * (e.sealedAmt > 0.5 ? 5.5 : 2.1)) % 3;
      const breath = Math.sin(t * 1.1);
      // 封印僵直时伴随痛苦挣扎微颤
      const sealTremble = e.sealedAmt > 0.5 ? U.shake1(t, 28, 3.1) * 4.5 : 0;
      const coreH = 566 * (1 + breath * 0.011);
      const coreW = 517 * (1 - breath * 0.006);
      const dVis = U.clamp(e.deityReveal + flashLight[0] * 0.16, 0, 0.96);

      if (e.sealedAmt > 0.5) {
        // 原版 Row 3 金白封印缠身形态 + 独立高亮度发光封印符咒带！
        sprites.push({
          tex: 'deity_sealed_' + dFrame,
          x: deityX + sealTremble,
          y: 10,
          z: deityZ,
          w: coreW,
          h: coreH,
          billboard: false,
          alpha: 1.0,
          tint: [dVis * 0.92, dVis * 0.85, dVis * 0.92],
          rimAmt: 0.65,
          rimColor: [1.0, 0.90, 0.55],
          emissive: 0.0,
          ignoreFog: 0.45,
        });
        sprites.push({
          tex: 'deity_seal_emi_' + dFrame,
          x: deityX + sealTremble,
          y: 10,
          z: deityZ + 12,
          w: coreW,
          h: coreH,
          billboard: false,
          additive: true,
          writeDepth: false,
          alpha: 0.78 + 0.06 * Math.sin(t * 16),
          tint: [1.18, 0.92, 0.42],
          emissive: 0.72,
          ignoreFog: 0.96,
        });
      } else {
        // 常态三层立体巨神（与第一幕 100% 一致！）
        const swayBack = Math.sin(t * 0.72) * 9.0;
        const swayCore = Math.sin(t * 0.58 + 1.2) * 3.5;
        sprites.push({
          tex: 'deity_back_' + dFrame,
          x: deityX + swayBack,
          y: 8 + Math.cos(t * 0.82) * 4.0,
          z: deityZ - 76,
          w: coreW * 1.07,
          h: coreH * 1.04,
          billboard: false,
          skewX: Math.sin(t * 0.85) * 11,
          alpha: 1.0,
          tint: [dVis * 0.84, dVis * 0.74, dVis * 0.88],
          rimAmt: 0.55 + e.deityLight * 0.20,
          rimColor: [1.0, 0.22, 0.58],
          emissive: 0.0,
          ignoreFog: 0.42,
        });
        sprites.push({
          tex: 'deity_core_' + dFrame,
          x: deityX + swayCore,
          y: 10,
          z: deityZ,
          w: coreW,
          h: coreH,
          billboard: false,
          skewX: Math.sin(t * 0.60 + 0.8) * 3.8,
          alpha: 1.0,
          tint: [dVis * 0.94, dVis * 0.81, dVis * 0.90],
          rimAmt: 0.46 + e.deityLight * 0.20,
          rimColor: [1.0, 0.28, 0.62],
          emissive: 0.0,
          ignoreFog: 0.46,
        });
        sprites.push({
          tex: 'deity_emi_' + dFrame,
          x: deityX + swayCore,
          y: 10,
          z: deityZ + 10,
          w: coreW,
          h: coreH,
          billboard: false,
          additive: true,
          writeDepth: false,
          alpha: 1.0,
          tint: [1.45, 0.38, 0.82],
          emissive: 1.90,
          ignoreFog: 0.96,
        });
      }

      // (C) M2-02 精力被抽离流向巨神胸口（14.5s - 30.8s）
      if (t >= 14.5 && t <= 30.9) {
        const str = U.window(t, 14.5, 30.9, 1.5, 0.4);
        // 3 条弯曲吸扯光束（美铃跪地 -> 巨神胸口）
        for (let k = -1; k <= 1; k++) {
          fx3d.push({
            type: 'beam',
            x0: e.heroX + k * 14, y0: 26, z0: e.heroZ,
            x1: k * 55, y1: 235 + k * 24, z1: deityZ + 25,
            width: 14 + Math.sin(t * 7 + k) * 4,
            color: [1.0, 0.28, 0.64],
            alpha: 0.38 * str,
            emissive: 1.3,
          });
        }
        // 60 颗从美铃流向巨神胸口的暗粉红精力粒子！
        for (let i = 0; i < 60; i++) {
          const s = i * 5.71 + 2.3;
          const u = ((t * 0.38 + U.hash(s)) % 1.0);
          const px = U.lerp(e.heroX, (U.hash(s + 1) - 0.5) * 140, u) + Math.sin(u * 9 + s) * 28 * Math.sin(u * Math.PI);
          const py = U.lerp(24, 240 + (U.hash(s + 2) - 0.5) * 90, u) + Math.sin(u * Math.PI) * 55;
          const pz = U.lerp(e.heroZ, deityZ + 20, u);
          extraParticles.push([px, py, pz, 1.0, 0.36, 0.72, str * Math.sin(u * Math.PI) * 0.88, 3.8]);
        }
      }

      // (D) M2-04 -> M2-07 业叶 3D 旋转金白仙狐封印环（49.85s - 76.25s 死死箍住巨神！）
      if (t >= 49.85 && t <= 76.25) {
        const ringAlpha = U.smoothstep(49.85, 50.15, t) * (1 - U.smoothstep(75.8, 76.25, t));
        const ringConfigs = [
          { y: 120, rad: 275, tx: 0.14,  tz: 0.12,  spd: 0.9 },
          { y: 265, rad: 315, tx: -0.18, tz: -0.16, spd: -1.1 },
          { y: 410, rad: 245, tx: 0.22,  tz: 0.18,  spd: 1.3 },
        ];
        for (let i = 0; i < ringConfigs.length; i++) {
          const rc = ringConfigs[i];
          fx3d.push({
            type: 'ring',
            x: deityX, y: rc.y, z: deityZ + 18,
            radius: rc.rad,
            tiltX: rc.tx,
            tiltZ: rc.tz,
            param: t * rc.spd + i * 2.1,
            color: [1.0, 0.84, 0.36],
            alpha: ringAlpha * 0.68,
            emissive: 0.72,
          });
        }
        // 49.85s 封印炸裂贴地神圣冲击环
        if (t <= 52.4) {
          const su = U.invLerp(49.85, 52.2, t);
          fx3d.push({
            type: 'shock',
            x: 0, y: 14, z: deityZ,
            radius: 120 + U.easeOutExpo(su) * 950,
            color: [1.0, 0.88, 0.48],
            alpha: (1 - su) * 0.80,
            emissive: 0.95,
          });
        }
        // 环绕巨神升腾的金白仙狐符文光尘
        for (let i = 0; i < 64; i++) {
          const s = i * 6.13 + 30.1;
          const ang = t * (0.7 + U.hash(s) * 0.8) + s;
          const rad = 210 + U.hash(s + 1) * 140;
          const py = ((U.hash(s + 2) * 520 + t * 48) % 540) + 12;
          extraParticles.push([
            Math.cos(ang) * rad, py, deityZ + Math.sin(ang) * rad * 0.45,
            1.0, 0.92, 0.62, ringAlpha * 0.78, 3.6,
          ]);
        }
      }

      // (E) M2-05 双法宝觉醒：3D 悬浮万写宝镜翻转 + 明翠勾玉翠绿光束 -> 十倍纯白净世光柱！
      if (t >= 55.2 && t <= 66.5) {
        // 美铃周身翡翠螺旋灵子（明翠勾玉发动）
        const jStr = U.window(t, 55.2, 66.2, 0.6, 0.8);
        for (let i = 0; i < 72; i++) {
          const s = i * 4.91 + 70.1;
          const ang = t * 3.2 + s;
          const rad = 24 + U.hash(s) * 85;
          const py = e.heroY + ((U.hash(s + 1) * 140 + t * 75) % 150);
          extraParticles.push([
            e.heroX + Math.cos(ang) * rad, py, e.heroZ + Math.sin(ang) * rad,
            0.32, 1.0, 0.64, jStr * 0.88, 3.8,
          ]);
        }

        // 58.6s - 66.3s：真 3D 悬浮「万写的宝镜」在美铃前方 (18, 92, -335) 透视翻转增幅（克制自发光，保证宝镜金色纹样 100% 清晰可见！）
        if (t >= 58.6 && t <= 66.3) {
          const mAlpha = U.window(t, 58.6, 66.3, 0.45, 0.55);
          const flipU = U.invLerp(59.4, 60.6, t);
          const rotY = U.lerp(Math.PI * 0.42, 0.0, U.easeOutBack(U.clamp(flipU, 0, 1)));
          const isCharged = t >= 60.45;
          const mY = 92 + Math.sin(t * 2.6) * 5;
          sprites.push({
            tex: isCharged ? 'mirror_glow' : 'mirror_calm',
            x: 18,
            y: mY,
            z: -335,
            w: 104,
            h: 136,
            billboard: false,
            rotY,
            alpha: mAlpha,
            tint: isCharged ? [1.05, 1.10, 1.05] : [1.02, 1.02, 1.02],
            rimAmt: isCharged ? 0.42 : 0.30,
            rimColor: [0.55, 1.0, 0.82],
            emissive: isCharged ? 0.24 : 0.12,
            ignoreFog: 0.72,
          });

          // 59.8s -> 66.0s：明翠勾玉翡翠光束直射入万写宝镜前缘（绝不糊住镜面！）
          if (t >= 59.8) {
            const b1 = U.window(t, 59.8, 66.1, 0.25, 0.5);
            fx3d.push({
              type: 'beam',
              x0: e.heroX, y0: e.heroY + 38, z0: e.heroZ,
              x1: 18, y1: mY + 66, z1: -322,
              width: 22,
              color: [0.25, 1.0, 0.62],
              alpha: b1 * 0.78,
              emissive: 1.05,
            });
          }

          // 60.6s -> 66.1s：万写宝镜背面 (z=-352) 十倍增幅折射横贯千尺大殿的翠金净世光柱，清晰不糊镜！
          if (t >= 60.6) {
            const b2 = U.window(t, 60.6, 66.1, 0.14, 0.6);
            const grow = U.easeOutExpo(U.invLerp(60.6, 61.2, t));
            fx3d.push({
              type: 'beam',
              x0: 18, y0: mY + 66, z0: -352,
              x1: 0, y1: 265, z1: U.lerp(-352, -1250, grow),
              width: 78 + Math.sin(t * 22) * 8,
              color: [0.55, 1.0, 0.85],
              alpha: b2 * 0.82,
              emissive: 1.15,
            });
            fx3d.push({
              type: 'beam',
              x0: 18, y0: mY + 66, z0: -352,
              x1: 0, y1: 265, z1: U.lerp(-352, -1250, grow),
              width: 26,
              color: [0.95, 1.0, 0.98],
              alpha: b2 * 0.92,
              emissive: 1.35,
            });
            if (t <= 63.0) {
              const su = U.invLerp(60.6, 62.8, t);
              fx3d.push({
                type: 'shock',
                x: 18, y: 12, z: -335,
                radius: 80 + U.easeOutExpo(su) * 860,
                color: [0.58, 1.0, 0.84],
                alpha: (1 - su) * 0.78,
                emissive: 1.05,
              });
            }
          }
        }
      }

      // (F) M2-06 神刀·天姬重铸：直冲 1120 穹顶的澄澈青天光柱 + 73.0s 青天月牙剑虹劈退巨神！
      if (t >= 68.8 && t <= 72.6) {
        const pu = U.window(t, 68.85, 72.55, 0.18, 0.55);
        const hGrow = U.easeOutExpo(U.invLerp(68.85, 69.5, t));
        fx3d.push({
          type: 'beam',
          x0: e.heroX, y0: 0, z0: e.heroZ,
          x1: e.heroX, y1: 1120 * hGrow, z1: e.heroZ,
          width: 96 + Math.sin(t * 26) * 10,
          color: [0.22, 0.84, 1.0],
          alpha: pu * 0.88,
          emissive: 1.25,
        });
        fx3d.push({
          type: 'beam',
          x0: e.heroX, y0: 0, z0: e.heroZ,
          x1: e.heroX, y1: 1120 * hGrow, z1: e.heroZ,
          width: 34,
          color: [0.92, 0.99, 1.0],
          alpha: pu * 0.95,
          emissive: 1.55,
        });
        for (let i = 0; i < 80; i++) {
          const s = i * 3.77 + 120.1;
          const ang = t * 4.0 + s;
          const rad = 28 + U.hash(s) * 95;
          const py = ((U.hash(s + 1) * 900 + t * 320) % 960);
          extraParticles.push([
            e.heroX + Math.cos(ang) * rad, py, e.heroZ + Math.sin(ang) * rad,
            0.35, 0.92, 1.0, pu * 0.90, 4.2,
          ]);
        }
      }

      // 72.9s - 74.6s：美铃落地挥出长达 340 单位的 3D 青天月牙剑虹直斩巨神！
      if (t >= 72.9 && t <= 74.6) {
        const su = U.invLerp(72.9, 74.5, t);
        const sz = U.lerp(e.heroZ - 35, deityZ + 40, U.easeOutCubic(su));
        const sa = U.window(t, 72.9, 74.55, 0.06, 0.4);
        fx3d.push({
          type: 'slash',
          x: 0, y: 120 + su * 95, z: sz,
          w: 250 + su * 140,
          h: 92,
          tilt: 0.22,
          color: [0.08, 0.78, 1.0],
          alpha: sa,
          emissive: 1.25,
        });
      }

      // (G) 76.2s 封印崩断漫天飞散的金白碎片粒子
      if (t >= 76.2 && t <= 80.5) {
        const dt = t - 76.2;
        for (let i = 0; i < 90; i++) {
          const s = i * 8.11 + 200.5;
          const ang = U.hash(s) * Math.PI * 2;
          const spd = 120 + U.hash(s + 1) * 260;
          const px = Math.cos(ang) * spd * dt;
          const pz = deityZ + Math.sin(ang) * spd * 0.55 * dt;
          const py = 140 + U.hash(s + 2) * 320 + (U.hash(s + 3) - 0.35) * 180 * dt - 85 * dt * dt;
          if (py > 4) {
            extraParticles.push([px, py, pz, 1.0, 0.88, 0.45, Math.max(0, 1 - dt / 4.2) * 0.9, 4.2]);
          }
        }
      }

      // ===================== 6. 2D 舞台、双线切场、走马灯、神器特写与战斗 UI 状态 =====================
      // 章题严格在 0.20s-2.05s 淡入淡出，与 2.25s 启动的大灵树闪回角标 100% 错开零重叠！
      const actTitleAlpha = U.window(t, 0.20, 2.05, 0.40, 0.45);
      const actTitle = {
        kicker: '第 二 幕',
        title: '绝对压制 · 业叶暗印 · 双宝觉醒',
        sub: 'ACT II — SEAL OF THE NINE-TAILS & REFORGING TENHIME',
        accent: 'rgba(115, 225, 255, 0.88)',
      };

      // M2-01 大灵树 3 秒柔光闪回 & M2-02 同伴 4 幕走马灯
      let flashback = null;
      if (t >= 2.25 && t <= 5.70) {
        flashback = {
          mode: 'full',
          tex: 'flashback_2',
          alpha: U.window(t, 2.25, 5.70, 0.42, 0.50),
          progress: U.invLerp(2.25, 5.70, t),
          tag: '回想 · 秘绿之森 · 大灵树',
          sub: 'MEMORY — GIFT OF THE EMERALD MAGATAMA',
        };
      } else if (t >= 17.2 && t <= 20.8) {
        flashback = { mode: 'carousel', tex: 'flashback_1', side: -1, alpha: U.window(t, 17.2, 20.8, 0.55, 0.55) };
      } else if (t >= 21.0 && t <= 24.6) {
        flashback = { mode: 'carousel', tex: 'flashback_3', side: 1, alpha: U.window(t, 21.0, 24.6, 0.55, 0.55) };
      } else if (t >= 24.8 && t <= 28.4) {
        flashback = { mode: 'carousel', tex: t < 26.6 ? 'flashback_4' : 'flashback_5', side: 0, alpha: U.window(t, 24.8, 28.4, 0.45, 0.55) };
      }

      // M2-03 外界月下秘绿之森 & M2-04 加雷兹雪峰温柔回忆（全屏双线交叉剪辑舞台！）
      let cutScene = null;
      if (t >= 31.35 && t <= 45.1) {
        cutScene = {
          type: 'nariha_forest',
          alpha: U.window(t, 31.35, 45.1, 0.55, 0.55),
          progress: U.invLerp(31.35, 45.1, t),
          narihaIn: U.invLerp(35.8, 37.8, t),
        };
      } else if (t >= 44.8 && t <= 49.76) {
        cutScene = {
          type: 'snow_peak',
          alpha: U.window(t, 44.8, 49.76, 0.55, 0.16),
          implantProgress: U.invLerp(46.2, 48.9, t),
        };
      }

      // 多功能神器特写窗：M2-01 勾玉亮起被压熄 / M2-05 明翠勾玉发威 / M2-06 赤姬重铸神刀天姬！
      let artifactCutin = null;
      if (t >= 5.7 && t <= 8.7) {
        artifactCutin = {
          side: 'left',
          texA: 'magatama_calm',
          texB: 'magatama_glow',
          alpha: U.window(t, 5.7, 8.7, 0.35, 0.25),
          slide: U.invLerp(5.7, 6.4, t),
          mix: U.smoothstep(6.2, 7.6, t) * (1 - U.smoothstep(8.35, 8.65, t)),
          vibe: 0.15,
          accent: '#76ffb8',
          bgTint: 'rgba(10, 48, 34, 0.92)',
          label: '明翠的勾玉 【灵树净光】',
        };
      } else if (t >= 55.3 && t <= 60.6) {
        artifactCutin = {
          side: 'left',
          texA: 'magatama_calm',
          texB: 'magatama_glow',
          alpha: U.window(t, 55.3, 60.6, 0.35, 0.45),
          slide: U.invLerp(55.3, 56.0, t),
          mix: U.smoothstep(55.8, 57.5, t),
          vibe: 0.45,
          speedLines: true,
          lineColor: 'rgba(110, 255, 180, 0.35)',
          accent: '#7dffbe',
          bgTint: 'rgba(10, 56, 38, 0.92)',
          label: '明翠的勾玉 【全力解放】',
        };
      } else if (t >= 66.8 && t <= 72.4) {
        const reborn = t >= 69.0;
        artifactCutin = {
          side: 'right',
          texA: reborn ? 'sword_tenhime_glow' : 'sword_miasma',
          texB: reborn ? 'sword_tenhime' : 'sword_tenhime_glow',
          alpha: U.window(t, 66.8, 72.4, 0.35, 0.45),
          slide: U.invLerp(66.8, 67.5, t),
          mix: reborn ? U.smoothstep(70.5, 71.8, t) : U.smoothstep(68.2, 69.0, t),
          vibe: reborn ? 0.25 : 0.85,
          speedLines: true,
          lineColor: reborn ? 'rgba(95, 225, 255, 0.42)' : 'rgba(255, 75, 145, 0.35)',
          accent: reborn ? '#7aefff' : '#ff7aa8',
          bgTint: reborn ? 'rgba(10, 42, 68, 0.92)' : 'rgba(54, 10, 32, 0.92)',
          label: reborn ? '神刀·天姬 【青天重铸！】' : '妖刀·赤姬 【咒缚剥离】',
        };
      }

      // M2-08 三记大太鼓依次砸落原版战斗 UI！
      let battleUI = null;
      if (t >= 81.75) {
        battleUI = {
          alpha: U.smoothstep(81.75, 81.95, t),
          bossIn: U.invLerp(81.75, 82.25, t),
          heroIn: U.invLerp(82.40, 82.90, t),
          bannerIn: U.invLerp(83.05, 83.60, t),
        };
      }

      return {
        t,
        cam: {
          x: c.x, y: c.y, z: c.z,
          tx: c.tx, ty: c.ty, tz: c.tz,
          fov: c.fov + imp.fovKick - heart * 0.65,
          roll: c.roll,
        },
        shakeWorldX: imp.sx,
        shakeWorldY: imp.sy,
        doorOpen: 0.0,
        hero: { x: e.heroX, y: e.heroY, z: e.heroZ },
        heroGlow: e.heroGlow,
        heroLightColor: [e.heroLightR, e.heroLightG, e.heroLightB],
        deity: { x: deityX, y: 10, z: deityZ },
        deityLight: e.deityLight,
        deityColor: e.sealedAmt > 0.5 ? [1.0, 0.85, 0.45] : [1.0, 0.22, 0.54],
        flashLight,
        domainReveal: e.domainReveal,
        fogDensity: e.fogDensity,
        fogFrontZ: e.fogFrontZ,
        fogPink: e.fogPink,
        fogHeightScale: e.fogHeightScale,
        spriteFogColor: [
          U.lerp(0.015, 0.16, Math.min(1, e.fogPink)),
          U.lerp(0.012, 0.038, Math.min(1, e.fogPink)),
          U.lerp(0.024, 0.10, Math.min(1, e.fogPink)),
        ],
        sprites,
        fx3d,
        extraParticles,
        post: {
          t,
          bloomAmt: e.bloomAmt,
          chroma: imp.chroma + heart * 0.0025 + (t >= 13 && t <= 31 ? 0.0025 : 0),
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
        actTitle,
        flashback,
        cutScene,
        artifactCutin,
        battleUI,
        topShadowFrame: 0,
      };
    };
  };
})();
