// src/tl_act6.js — 第六幕《虚无崩域、断桥沉坠与仙狐破界》（104.00s · 真16:9零HUD影院模式）
// 100% 忠实还原原版 Map 109 Ev36 -> Map 111 -> Map 112 -> Map 113 递进式绝望：
// S6-01 崩域遁地失败 -> S6-02 悬空长廊微光 -> S6-03 第一人称神庙逃亡（前路断裂 + 180°回头目睹后路同步截断！）
// -> S6-04/05 前后无路孤桥上眼睁睁看着木道一节节崩落消失、力竭认命抱紧天姬
// -> S6-06 最后残段碎裂坠入无底深渊、边下落边告别、第一人称仰望天光绝望闭眼昏迷
// -> S6-07 昏迷下坠中被师父业叶破界半空接住，以「仙术！遁地·经界！！」圣白光幕带回！
(function () {
  const MV = (window.MV = window.MV || {});
  const U = MV.U;

  function evalCurve(t, pts) {
    if (t <= pts[0][0]) return pts[0][1];
    const last = pts[pts.length - 1];
    if (t >= last[0]) return last[1];
    for (let i = 1; i < pts.length; i++) {
      if (t <= pts[i][0]) {
        const a = pts[i - 1], b = pts[i];
        const u = U.invLerp(a[0], b[0], t);
        return U.lerp(a[1], b[1], b[2] ? b[2](u) : u);
      }
    }
    return last[1];
  }

  function pushSmokeBurst(sprites, t, t0, dur, cx, cy, cz, count, spread, sizeBase, tint, seed) {
    const dt = t - t0;
    if (dt < 0 || dt > dur) return;
    const u = dt / dur;
    for (let i = 0; i < count; i++) {
      const s = seed + i * 7.13;
      const ang = (i / count) * Math.PI * 2 + U.hash(s) * 0.7;
      const dist = (0.25 + 0.75 * U.hash(s + 1)) * spread * U.easeOutCubic(u);
      const lift = (18 + U.hash(s + 2) * 58) * U.easeOutCubic(u);
      const sz = sizeBase * (0.7 + 0.75 * u) * (0.8 + 0.4 * U.hash(s + 3));
      const frame = Math.min(5, Math.floor(u * 6));
      sprites.push({
        tex: 'smoke_' + frame,
        x: cx + Math.cos(ang) * dist,
        y: cy + lift,
        z: cz + Math.sin(ang) * dist * 0.65,
        w: sz,
        h: sz * 0.85,
        billboard: true,
        writeDepth: false,
        alpha: (1 - u * u) * 0.68,
        tint: tint || [0.58, 0.56, 0.68],
        emissive: 0.08,
        ignoreFog: 0.25,
      });
    }
  }

  function pushFallingDebris(extraParticles, t, t0, dur, cx, cy, cz, count, speed, colA, colB, seed) {
    const dt = t - t0;
    if (dt < 0 || dt > dur) return;
    const u = dt / dur;
    for (let i = 0; i < count; i++) {
      const s = seed + i * 5.71;
      const ang = U.hash(s) * Math.PI * 2;
      const spd = speed * (0.32 + 0.68 * U.hash(s + 1));
      const vy0 = 45 + U.hash(s + 2) * 145;
      const px = cx + Math.cos(ang) * spd * dt;
      const py = cy + vy0 * dt - 195 * dt * dt;
      const pz = cz + Math.sin(ang) * spd * dt;
      if (py < -280) continue;
      const c = i % 2 === 0 ? colA : colB;
      extraParticles.push([px, py, pz, c[0], c[1], c[2], (1 - u) * 0.88, 2.4 + U.hash(s + 3) * 3.8]);
    }
  }

  function pushVoidMotes(extraParticles, t, cx, cz, count, spreadX, spreadZ, yMax, colA, colB, alpha, seed) {
    if (alpha <= 0.01) return;
    for (let i = 0; i < count; i++) {
      const s = seed + i * 6.41;
      const px = cx + (U.hash(s) - 0.5) * spreadX + Math.sin(t * 0.55 + s) * 16;
      const pz = cz + (U.hash(s + 1) - 0.5) * spreadZ + Math.cos(t * 0.45 + s) * 16;
      const py = ((U.hash(s + 2) * yMax + t * (6 + U.hash(s + 3) * 14)) % yMax) - 40;
      const tw = 0.35 + 0.65 * Math.sin(t * (1.8 + U.hash(s + 4) * 2.2) + s);
      const c = i % 3 === 0 ? colB : colA;
      extraParticles.push([px, py, pz, c[0], c[1], c[2], alpha * tw, 1.8 + U.hash(s + 5) * 2.8]);
    }
  }

  // 一节节断裂坠落的大块木道整板生成器（模拟一段桥面轰然掰断倾斜坠黑！）
  function pushBridgeSectionFall(pieces, extraParticles, t, t0, zCenter, zSpan, halfW, count, dirZ, seed) {
    const dt = t - t0;
    if (dt < 0 || dt > 4.2) return;
    for (let i = 0; i < count; i++) {
      const s = seed + i * 6.17;
      const delay = U.hash(s) * 0.24;
      const dlt = dt - delay;
      if (dlt <= 0) continue;
      const fracX = count > 1 ? (i / (count - 1)) * 2 - 1 : 0;
      const px = fracX * halfW * 0.86 + (U.hash(s + 1) - 0.5) * 18;
      const pz = zCenter + (U.hash(s + 2) - 0.5) * zSpan * 0.65 + dirZ * dlt * 24;
      const py = -6 - 145 * dlt * dlt;
      if (py < -460) continue;
      pieces.push({
        mesh: 'plank',
        tex: '_floor',
        mode: 0,
        x: px,
        y: py,
        z: pz,
        rx: dirZ * (0.45 + dlt * (1.45 + U.hash(s + 3) * 1.1)),
        ry: (U.hash(s + 4) - 0.5) * dlt * 1.2,
        rz: fracX * dlt * 1.15,
        sx: Math.max(26, (halfW * 2) / Math.max(2.6, count * 0.65)),
        sy: 9,
        sz: Math.max(38, zSpan * 0.92),
      });
    }
    if (dt < 1.35) {
      pushFallingDebris(extraParticles, t, t0, 1.35, 0, -4, zCenter, 36, 155, [0.58, 0.48, 0.72], [0.42, 0.86, 1.0], seed + 99);
    }
  }

  MV.buildAct6Timeline = function () {
    const TL = MV.TL;
    TL.clear();
    TL.duration = 109.2;

    // ===================== 1. 分镜标记 =====================
    TL.addShot(0.0, 11.8, 'S6-01', '崩域骤起 · 遁地卷轴初试');
    TL.addShot(11.8, 21.8, 'S6-02', '遁地失效 · 空间歪曲与一线生机');
    TL.addShot(21.8, 38.8, 'S6-03', '第一人称神庙逃亡 · 前后路双双截断');
    TL.addShot(38.8, 47.6, 'S6-04', '前后绝路孤桥 · 第一节木道崩落');
    TL.addShot(47.6, 73.4, 'S6-05', '路一节节消失 · 力竭认命抱紧天姬');
    TL.addShot(73.4, 87.4, 'S6-06', '终段碎裂坠渊 · 下落告别与绝望闭眼');
    TL.addShot(87.4, 109.2, 'S6-07', '昏迷中被接住 · 仙狐遁地经界带回');

    // ===================== 2. 配乐排程 =====================
    // S6-01..S6-04 崩塌低频暗涌（至 48.2s 退去，让位于孤寂钢琴）
    TL.addMusic('asset/music/shrine_drone.mp3', 0.20, 0.0, 48.40, 0.56, 0.8, 2.8);
    // S6-05..S6-06 原作孤独钢琴（47.80s 看着路一节节消失起音 -> 85.20s 随绝望闭眼陷入彻底昏迷轻柔收寂！）
    TL.addMusic('asset/music/lonely_song.mp3', 47.80, 0.0, 37.40, 0.80, 2.2, 2.8);
    // S6-07 师父破界接住美铃后推起《狐・ラストev》(kohannomura.mp3)，完整走完首个 15.8s 乐句在 -17dB 自然落拍处柔缓收尾，再留 1.2s 纯白静谧余韵接入 ED！
    TL.addMusic('asset/music/kohannomura.mp3', 92.20, 0.0, 15.80, 0.66, 1.8, 2.6);

    // ===================== 3. 原版逐字台词（零重叠，严格贴合前后截断 -> 一节节消失认命 -> 坠渊闭眼 -> 昏迷带回！） =====================
    // S6-01
    TL.addDialogue(0.60, 2.20, { style: 'box', speaker: '美铃', speakerColor: '#98e8ff', face: 'face_alert', text: '「！！！」', cps: 42 });
    TL.addDialogue(2.50, 7.40, { style: 'box', speaker: '美铃', speakerColor: '#98e8ff', face: 'face_shock', text: '「失去主人后，这个领域开始自我毁灭了……！？\n糟了、不快点逃出去的话！！」', cps: 44 });
    TL.addDialogue(8.20, 10.60, { style: 'box', speaker: '美铃', speakerColor: '#98e8ff', face: 'face_hero_tenhime_alert', text: '「遁地卷轴！！」', cps: 44 });

    // S6-02
    TL.addDialogue(12.30, 17.20, { style: 'box', speaker: '美铃', speakerColor: '#98e8ff', face: 'face_uneasy', text: '「这里……还在神域里面……？虽然进行了遁地，但没有效果……\n空间开始歪曲了……？」', cps: 42 });
    TL.addDialogue(17.60, 21.50, { style: 'box', speaker: '美铃', speakerColor: '#98e8ff', face: 'face_shock', text: '「再不快点的话……！出口就要封闭了……！」', cps: 44 });

    // S6-03（第一人称神庙逃亡 · 躲倒柱 & 跃黑渊 -> 前后路双双截断！）
    TL.addDialogue(25.60, 27.20, { style: 'box', speaker: '美铃', speakerColor: '#98e8ff', face: 'face_shock', text: '「……危险！！！」', cps: 48 });
    TL.addDialogue(29.20, 31.10, { style: 'box', speaker: '美铃', speakerColor: '#98e8ff', face: 'face_alert', text: '「走其他的路！！」', cps: 48 });

    // S6-04（前后路全部被截断，困在孤桥中央看着第一节木道断裂！）
    TL.addDialogue(39.40, 42.80, { style: 'box', speaker: '美铃', speakerColor: '#98e8ff', face: 'face_shock', text: '「怎……怎么会……！」', cps: 38 });

    // S6-05（看着脚下的路一节节断裂消失，彻底力竭认命！）
    TL.addDialogue(48.60, 54.40, { style: 'box', speaker: '美铃', speakerColor: '#a8d8f0', face: 'face_uneasy', text: '「这个空间……已经……\n不……反正……身体也……动不了了……」', cps: 34 });
    TL.addDialogue(54.90, 60.40, { style: 'box', speaker: '美铃', speakerColor: '#a8d8f0', face: 'face_sad', text: '「体力……消耗得太多了……\n就算有出口……也……」', cps: 34 });
    TL.addDialogue(61.00, 67.20, { style: 'box', speaker: '美铃', speakerColor: '#a8d8f0', face: 'face_sad', text: '「对不起……天姬……好不容易变回原样的……\n我本想，再一次……把你带到外面的世界去……」', cps: 34 });
    TL.addDialogue(67.80, 73.20, { style: 'box', speaker: '美铃', speakerColor: '#a8d8f0', face: 'face_sad', text: '「淫神被打倒的事情……翠和业叶大人她们……一定……能察觉到……才对……\n要做的事情……虽然完成了……」', cps: 36 });

    // S6-06（脚下最后残木崩碎失重下坠 -> 边下落边低语告别 -> 第一人称绝望闭眼陷入彻底昏迷！）
    TL.addDialogue(78.60, 84.40, { style: 'box', speaker: '美铃', speakerColor: '#a8d8f0', face: 'face_sad', text: '「不过…………与这片黑暗共同消失什么的……\n还真是……寂寞……呢……」', cps: 30 });
    TL.addDialogue(85.50, 87.20, { style: 'subtitle', isBoss: false, color: '#8e9cb4', glow: 'rgba(60,72,96,0.4)', text: '「………………」', cps: 24 });

    // S6-07（昏迷状态下无回应 -> 业叶撕裂虚无半空接住昏迷美铃 -> 仙术·遁地·经界带回！）
    TL.addDialogue(87.80, 89.40, { style: 'subtitle', isBoss: false, color: '#d4e8ff', glow: 'rgba(180,225,255,0.65)', text: '「…………美铃！」', cps: 38 });
    TL.addDialogue(89.80, 91.40, { style: 'subtitle', isBoss: false, color: '#ffffff', glow: 'rgba(220,245,255,0.92)', text: '「美铃！！！」', cps: 48 });
    TL.addDialogue(92.80, 95.20, { style: 'box', speaker: '业叶', speakerColor: '#fff0c8', face: 'face_nariha_serious', text: '「抱歉！美铃！！我来迟了……！」', cps: 44 });
    TL.addDialogue(95.60, 98.20, { style: 'box', speaker: '业叶', speakerColor: '#fff0c8', face: 'face_nariha', text: '「辛苦你了……已经没事了，好好睡吧。」', cps: 38 });
    TL.addDialogue(98.50, 101.60, { style: 'box', speaker: '业叶', speakerColor: '#fff0c8', face: 'face_nariha_serious', text: '「领域正在彻底消失！我这就带你回去——\n仙术！遁地·经界！！」', cps: 48 });

    // ===================== 4. 影院级音效、震屏与冲击事件 =====================
    // S6-01
    TL.addSfx(0.35, 'act5_domain_collapse', 0.92, 0.96, 6.5);
    TL.addSfx(1.20, 'rumble1', 0.72, 0.92, 4.5);
    TL.addSfx(3.40, 'act6_pillar_crash', 0.88, 0.96, 3.2);
    TL.addSfx(5.60, 'act6_ground_collapse', 0.84, 0.98, 3.8);
    TL.addSfx(8.35, 'act5_nariha_warp', 0.80, 1.05, 2.2);
    TL.addSfx(10.45, 'act6_shukuchi_fail', 0.95, 1.0, 2.8);

    TL.impact(0.40, { shake: 12, shakeY: 10, decay: 1.2, chroma: 0.008, fovKick: 3 });
    TL.impact(3.45, { shake: 18, shakeY: 16, decay: 0.85, chroma: 0.012, fovKick: 4 });
    TL.impact(5.65, { shake: 15, shakeY: 14, decay: 0.9, chroma: 0.010 });
    TL.impact(10.50, { shake: 16, shakeY: 10, decay: 0.65, chroma: 0.024, flash: 0.45, flashColor: [0.95, 0.98, 1.0] });
    TL.dustBurst(0.5, -1200, -100, 65, 1.1);
    TL.dustBurst(3.5, -1000, -150, 75, 1.25);
    TL.dustBurst(5.7, -900, -100, 70, 1.15);

    // S6-02
    TL.addSfx(12.10, 'wood_creak', 0.62, 0.88, 2.2);
    TL.addSfx(15.20, 'act5_quake_surge', 0.72, 0.94, 4.0);
    TL.addSfx(18.60, 'rumble2', 0.68, 0.90, 3.5);
    TL.impact(15.25, { shake: 10, shakeY: 8, decay: 0.9, chroma: 0.011 });
    TL.dustBurst(15.3, -1250, -300, 65, 1.0);

    // S6-03 第一人称神庙逃亡（脚步 + 心跳 + 障碍1/2/3 + 前路断裂急停 + 回头目睹后路断裂！）
    for (let st = 22.05; st <= 35.95; st += 0.34) {
      if ((st > 29.60 && st < 30.80) || (st > 32.55 && st < 33.85)) continue;
      const idx = Math.round(st * 3);
      TL.addSfx(st, idx % 2 === 0 ? 'step_wood' : 'step_wood_alt', 0.56, 1.12 + (idx % 3) * 0.04, 0.32);
    }
    for (let ht = 22.80; ht <= 36.20; ht += 0.95) {
      TL.addSfx(ht, 'heartbeat', 0.44, 1.12, 0.65);
      TL.heartbeat(ht, 0.65);
    }
    // 障碍 1：迎面红柱横砸
    TL.addSfx(25.10, 'wood_creak', 0.78, 0.82, 1.2);
    TL.addSfx(25.95, 'act6_pillar_crash', 0.96, 1.02, 2.8);
    TL.impact(26.05, { shake: 20, shakeY: 18, decay: 0.62, chroma: 0.016, fovKick: 5 });
    TL.dustBurst(26.0, -900, -680, 85, 1.35);

    // 障碍 2：黑坑塌陷 + 飞跃落地
    TL.addSfx(28.35, 'act6_ground_collapse', 0.94, 1.04, 3.0);
    TL.impact(28.45, { shake: 18, shakeY: 15, decay: 0.68, chroma: 0.015, fovKick: 4 });
    TL.addSfx(30.82, 'heavy_step', 0.78, 1.05, 0.6);
    TL.impact(30.82, { shake: 9, shakeY: 12, decay: 0.28, fovKick: -3 });

    // 障碍 3：断梁压顶低滑
    TL.addSfx(31.75, 'act6_pillar_crash', 0.90, 1.08, 2.2);
    TL.impact(32.15, { shake: 16, shakeY: 14, decay: 0.45, chroma: 0.014 });
    TL.addSfx(32.55, 'knockback_skid', 0.82, 1.08, 1.25);

    // 36.15s 前路大门整片断落截断 + 急刹！
    TL.addSfx(36.10, 'act6_ground_collapse', 1.0, 0.94, 3.6);
    TL.addSfx(36.25, 'act6_pillar_crash', 0.94, 0.90, 3.2);
    TL.addSfx(36.40, 'knockback_skid', 0.84, 0.92, 0.9);
    TL.impact(36.20, { shake: 22, shakeY: 20, decay: 0.72, chroma: 0.018, fovKick: 6 });

    // 37.60s 猛然 180° 回头 -> 轰！！后路也整片截断坠黑！
    TL.addSfx(37.55, 'wood_creak', 0.80, 0.78, 1.1);
    TL.addSfx(37.75, 'act6_ground_collapse', 0.98, 0.88, 3.8);
    TL.impact(37.80, { shake: 20, shakeY: 18, decay: 0.68, chroma: 0.016, fovKick: 5 });

    // S6-04..S6-05 四轮清晰可辨的“脚下的路一节节崩落消失”地裂音效 + 天姬滑落 + 虚无冷风！
    // 第 1 节崩落 (43.20s) -> 震跪美铃，天姬滑出半尺！
    TL.addSfx(43.00, 'wood_creak', 0.78, 0.80, 1.2);
    TL.addSfx(43.20, 'act6_ground_collapse', 0.94, 0.92, 3.4);
    TL.addSfx(43.75, 'act3_blade_drop', 0.86, 1.0, 1.6);
    TL.addSfx(43.92, 'blade_drop_echo', 0.72, 0.96, 2.6);
    TL.impact(43.22, { shake: 16, shakeY: 18, decay: 0.62, chroma: 0.012 });

    // 第 2 节崩落 (50.60s)
    TL.addSfx(50.35, 'wood_creak', 0.68, 0.76, 1.2);
    TL.addSfx(50.60, 'act6_ground_collapse', 0.84, 0.88, 3.0);
    TL.impact(50.62, { shake: 11, shakeY: 12, decay: 0.55 });
    TL.addSfx(48.00, 'act6_void_wind', 0.64, 1.0, 12.0);

    // 第 3 节崩落 (57.40s)
    TL.addSfx(57.15, 'wood_creak', 0.66, 0.72, 1.2);
    TL.addSfx(57.40, 'act6_ground_collapse', 0.80, 0.84, 2.8);
    TL.impact(57.42, { shake: 10, shakeY: 11, decay: 0.50 });
    TL.addSfx(59.20, 'act6_void_wind', 0.62, 0.96, 12.0);

    // 第 4 节崩落 (66.20s -> 仅剩身下最后一小截木板，彻底认命抱紧天姬！)
    TL.addSfx(65.95, 'wood_creak', 0.62, 0.70, 1.2);
    TL.addSfx(66.20, 'act6_ground_collapse', 0.72, 0.80, 2.6);
    TL.impact(66.22, { shake: 8, shakeY: 9, decay: 0.48 });

    // 第 5 节（最后一节）彻底碎裂坠入无底深渊 (73.40s)！
    TL.addSfx(73.15, 'wood_creak', 0.82, 0.68, 1.2);
    TL.addSfx(73.40, 'act6_ground_collapse', 0.92, 0.82, 3.8);
    TL.impact(73.42, { shake: 18, shakeY: 20, decay: 0.70, chroma: 0.014, fovKick: 5 });
    TL.addSfx(74.20, 'act6_void_wind', 0.82, 1.04, 12.0);
    TL.addSfx(81.00, 'heartbeat', 0.42, 0.82, 1.0);
    TL.addSfx(82.60, 'heartbeat', 0.30, 0.76, 1.0);

    // S6-07 昏迷下坠中被业叶破界接住 -> 仙术！遁地·经界！！圣白带回！
    TL.addSfx(89.60, 'shrine_chime', 0.56, 1.08, 3.0);
    TL.addSfx(91.75, 'act6_rift_keikai', 0.98, 1.0, 5.2);
    TL.addSfx(91.85, 'act5_nariha_warp', 0.88, 1.02, 3.4);
    TL.addSfx(92.80, 'bell_tinkle', 0.68, 1.06, 2.2);
    TL.addSfx(98.80, 'act6_rift_keikai', 1.0, 1.05, 4.8);
    TL.addSfx(99.40, 'shrine_chime', 0.78, 1.12, 4.0);
    TL.addSfx(100.00, 'bell_tinkle', 0.76, 1.15, 3.2);
    TL.impact(91.80, { shake: 18, shakeY: 16, decay: 0.72, chroma: 0.020, flash: 0.78, flashColor: [0.96, 0.99, 1.0], fovKick: -6 });
    TL.impact(99.10, { shake: 12, shakeY: 8, decay: 0.85, chroma: 0.012, flash: 0.52, flashColor: [0.98, 0.99, 1.0], fovKick: 5 });

    // ===================== 5. 预计算固定建筑配置 =====================
    const MAIN_PILLAR_ZS = [80, -160, -400, -640, -880, -1120, -1360, -1600, -1840];
    const CORRIDOR_ZS = [-1180, -1065, -950, -835, -720, -605, -490, -375, -260, -145, -30, 85];

    // S6-03 第一人称神庙逃亡精准路径曲线（36.15s 前路断裂急停在 z=-135 -> 37.35s 180°猛回头目睹后路同步断裂！）
    const RUN_Z_PTS = [
      [21.80, -1240],
      [25.20, -960],
      [27.30, -790], // 擦过障碍1倒塌红柱 (z=-790)
      [29.10, -645],
      [30.15, -545], // 飞跃障碍2塌陷黑坑 (z=-545)
      [31.50, -435],
      [33.15, -305], // 低滑穿过障碍3迎面压顶断梁 (z=-305)
      [34.55, -210],
      [36.15, -138], // 眼看出口大门近在咫尺 -> 前路轰然断落，紧急急停在断崖边！
      [36.75, -126, U.easeOutCubic],
      [38.80, -146], // 略退半步回头目睹后路也轰然截断！
    ];
    const RUN_X_PTS = [
      [21.80, 0],
      [25.55, 0],
      [26.65, -124, U.easeInOutCubic],
      [27.85, -132],
      [28.95, -122],
      [30.15, 62, U.easeInOutCubic],
      [31.15, 114, U.easeOutCubic],
      [32.50, 72],
      [33.85, 36],
      [35.25, 0, U.easeInOutCubic],
      [38.80, 0],
    ];

    // ===================== 6. 无状态逐帧状态评估 =====================
    TL.evalState = function (t) {
      const imp = TL.evalImpacts(t);
      const heartPulse = TL.evalHeart(t);
      const fl = TL.evalFlashLight(t);

      const sprites = [];
      const fx3d = [];
      const extraParticles = [];
      const extraShadows = [];
      const pieces = [];

      let camX = 46, camY = 44, camZ = -212;
      let tx = 0, ty = 48, tz = -345;
      let fov = 44, roll = 0;

      let heroX = 0, heroY = 0, heroZ = -340;
      let heroTex = 'hero_guard_blue_0';
      let heroW = 88, heroH = 74;
      let heroSX = 1, heroSY = 1, heroRotZ = 0, heroFlipX = false;
      let showHero = true;

      let heroGlow = 0.72;
      let heroLightColor = [0.64, 0.86, 1.0];
      let doorOpen = 0.0;
      let domainReveal = 0.0;
      let fogDensity = 0.00038;
      let fogFrontZ = -1800;
      let fogPink = 0.0;
      let volFogPink = 0.0;
      let fogColorA = null;
      let fogColorB = null;
      let deityLightVal = 0;
      let deityColorVal = [1.0, 0.85, 0.58];
      let deityPosZ = -2400;
      let flashLight = [fl[0], fl[1], fl[2]];
      let clashLight = [0, 120, -340, 0];
      let clashColor = [0.75, 0.88, 1.0];

      let bloomAmt = 0.66;
      let chroma = imp.chroma;
      let flash = imp.flash;
      let flashColor = imp.flashColor;
      let vignette = 0.48;
      let exposure = 1.04;
      let desat = 0.08;
      let fade = 1.0;
      let radialZoom = 0.0;
      let splitCut = [0, 0, 0, 0];
      let splitColor = [0.82, 0.95, 1.0];

      let heroPov = null;
      let dawnWash = null;
      let endingCard = null;

      const collapse = {
        active: true,
        voidDark: 0.0,
        backClipZ: -99999.0,
        frontClipZ: 99999.0,
        corridorHalfW: 0.0,
        edgeGlow: 0.45,
        island: [0, 0, 0, 0],
        pits: [],
        doorFall: 0.0,
        hideFloor: false,
        hideAltar: false,
        hideStaticPillars: true,
        hideShell: false,
        hideMoon: false,
        hideDomain: false,
        hideDoors: false,
        pieces,
      };

      // -----------------------------------------------------------------------
      // S6-01 (0.00 - 11.80s)：100% 零跳变无缝承接第五幕 192.00s 尾帧 -> 崩域骤起 -> 遁地卷轴白光撕裂
      // -----------------------------------------------------------------------
      if (t < 11.80) {
        const u = t / 11.80;
        const dawnDie = 1.0 - U.smoothstep(0.0, 2.8, t);
        const crackRamp = U.smoothstep(0.0, 1.8, t);
        collapse.voidDark = U.smoothstep(2.2, 9.8, t) * 0.52;
        collapse.backClipZ = U.lerp(-1800, -680, U.easeInQuad(U.clamp((t - 1.0) / 8.2, 0, 1)));
        collapse.edgeGlow = 0.85 * crackRamp;

        dawnWash = dawnDie > 0.01 ? { alpha: dawnDie, rayAlpha: 0.36 * dawnDie, warmGlow: 0.32 * dawnDie, renkaAlpha: 0 } : null;
        deityPosZ = -735;
        deityLightVal = 0.95 * dawnDie;
        deityColorVal = [1.0, 0.85, 0.58];
        heroX = 0; heroY = 0; heroZ = -340;
        heroGlow = U.lerp(0.95, 1.65, U.smoothstep(7.8, 10.2, t));
        heroLightColor = t < 7.6 ? [0.92 * dawnDie + 0.56 * (1 - dawnDie), 0.82, 0.72 + 0.25 * (1 - dawnDie)] : [0.85, 0.96, 1.0];
        domainReveal = crackRamp * 0.68 * (1 - U.smoothstep(2.5, 9.2, t));
        fogDensity = U.lerp(0.00022, 0.00036, u);
        fogColorA = [U.lerp(0.16, 0.52, 1 - dawnDie), U.lerp(0.22, 0.12, 1 - dawnDie), U.lerp(0.34, 0.30, 1 - dawnDie)];
        fogColorB = [U.lerp(0.82, 0.92, 1 - dawnDie), U.lerp(0.72, 0.40, 1 - dawnDie), U.lerp(0.54, 0.68, 1 - dawnDie)];
        flashLight = [fl[0] + 0.58 * dawnDie, fl[1] + 0.50 * dawnDie, fl[2] + 0.32 * dawnDie];
        exposure = U.lerp(1.06, 0.96, U.smoothstep(0.4, 4.5, t));
        desat = U.lerp(0.0, 0.18, U.smoothstep(0.5, 6.0, t));
        vignette = U.lerp(0.44, 0.58, u);

        if (t < 7.60) {
          clashLight = [0, 185, -620, crackRamp * 1.65 * (1 - u * 0.25)];
          clashColor = [0.76, 0.58, 0.88];
        }

        // 外排 9 对真实红柱位置（x=±620）与第五幕静态大厅完全重合，零突兀凭空生柱！
        for (let i = 0; i < MAIN_PILLAR_ZS.length; i++) {
          const pz = MAIN_PILLAR_ZS[i];
          const fallStart = 0.65 + (MAIN_PILLAR_ZS.length - 1 - i) * 0.82;
          const fu = U.clamp((t - fallStart) / 3.4, 0, 1);
          const fe = U.easeInQuad(fu);
          for (const side of [-1, 1]) {
            const px = side * 620;
            const tiltZ = -side * fe * (0.48 + (i % 3) * 0.14);
            const tiltX = fe * (side > 0 ? 0.22 : -0.18);
            const yDrop = -fe * fe * 540;
            pieces.push({ mesh: 'pillar', tex: '_pillar', mode: 1, x: px, y: yDrop, z: pz, rx: tiltX, ry: 0, rz: tiltZ, sx: 38, sy: 1020, sz: 38 });
          }
          if (fu < 0.85) {
            pieces.push({ mesh: 'beam', tex: '_pillar', mode: 1, x: 0, y: 1055 - fe * fe * 720, z: pz, rx: fe * 0.25, ry: 0, rz: (i % 2 === 0 ? 1 : -1) * fe * 0.28, sx: 1320, sy: 34, sz: 32 });
          }
        }
        for (let ri = 0; ri < 14; ri++) {
          const s = 101 + ri * 7.7;
          const rt0 = 1.2 + U.hash(s) * 6.5;
          const rdt = t - rt0;
          if (rdt > 0 && rdt < 3.6) {
            const rxp = (U.hash(s + 1) - 0.5) * 740;
            const rzp = -420 - U.hash(s + 2) * 860;
            const ryp = 620 - 155 * rdt * rdt;
            if (ryp > -180) {
              pieces.push({
                mesh: ri % 2 === 0 ? 'rock' : 'plank',
                x: rxp, y: ryp, z: rzp,
                rx: rdt * 2.1 + s, ry: rdt * 1.4, rz: rdt * 2.6,
                sx: ri % 2 === 0 ? 34 + U.hash(s + 3) * 32 : 24,
                sy: ri % 2 === 0 ? 28 + U.hash(s + 4) * 24 : 8,
                sz: ri % 2 === 0 ? 32 + U.hash(s + 5) * 26 : 86,
              });
            }
          }
        }
        if (t >= 3.30 && t < 5.60) {
          const qu = (t - 3.30) / 2.30;
          sprites.push({
            tex: 'fx_quake_rock_' + Math.min(2, Math.floor(qu * 3)),
            x: -140, y: 0, z: -760, w: 340, h: 95, billboard: true, alpha: (1 - qu * qu) * 0.92,
            tint: [0.76, 0.72, 0.86], emissive: 0.12,
          });
          pushSmokeBurst(sprites, t, 3.35, 2.2, -140, 12, -740, 8, 175, 110, [0.52, 0.48, 0.62], 6102);
        }
        if (t >= 5.55 && t < 7.80) {
          const qu = (t - 5.55) / 2.25;
          sprites.push({
            tex: 'fx_quake_rock_' + Math.min(2, Math.floor(qu * 3)),
            x: 165, y: 0, z: -690, w: 320, h: 90, billboard: true, alpha: (1 - qu * qu) * 0.92,
            tint: [0.76, 0.72, 0.86], emissive: 0.12,
          });
          pushSmokeBurst(sprites, t, 5.60, 2.1, 165, 12, -670, 8, 165, 105, [0.52, 0.48, 0.62], 6108);
        }

        if (t < 2.40) {
          const su = t / 2.40;
          heroTex = t < 0.70 ? 'hero_guard_blue_0' : 'hero_guard_blue_1';
          camX = U.lerp(46, 62, su); camY = U.lerp(44, 52, su); camZ = U.lerp(-212, -172, su);
          tx = 0; ty = U.lerp(48, 62, su); tz = U.lerp(-345, -420, su); fov = U.lerp(42, 48, su);
        } else if (t < 7.60) {
          const su = (t - 2.40) / 5.20;
          heroTex = t < 3.60 ? 'hero_guard_blue_2' : (t < 4.40 ? 'hero_dmg' : 'hero_guard_blue_1');
          heroFlipX = t > 4.40 && t < 6.20;
          camX = U.lerp(62, -108, U.easeInOutCubic(su));
          camY = U.lerp(52, 74, su);
          camZ = U.lerp(-172, -135, su);
          tx = 0; ty = U.lerp(62, 118, su); tz = U.lerp(-420, -680, su);
          fov = U.lerp(48, 58, su);
          roll = Math.sin(t * 2.2) * 0.025;
        } else {
          const su = (t - 7.60) / 4.20;
          heroTex = 'hero_useitem';
          camX = U.lerp(-108, 48, U.easeOutCubic(Math.min(1, su * 1.4)));
          camY = U.lerp(74, 46, U.easeOutCubic(Math.min(1, su * 1.4)));
          camZ = U.lerp(-135, -218, U.easeOutCubic(Math.min(1, su * 1.4)));
          tx = 0; ty = 44; tz = -340; fov = U.lerp(58, 44, Math.min(1, su * 1.3));

          const castU = U.clamp((t - 8.15) / 2.20, 0, 1);
          if (castU > 0.01) {
            const failGlitch = t >= 10.45 ? U.clamp((t - 10.45) / 1.15, 0, 1) : 0;
            const ringCol = failGlitch > 0.05 ? [0.82, 0.42, 1.0] : [0.86, 0.96, 1.0];
            const ringA = castU * (1 - failGlitch * 0.85);
            fx3d.push({ type: 'ring', x: 0, y: 6, z: -340, radius: 52 + castU * 48, param: t * 6.5, color: ringCol, alpha: ringA * 0.92, emissive: 1.55 });
            fx3d.push({ type: 'ring', x: 0, y: 12 + castU * 42, z: -340, radius: 74 - castU * 14, param: -t * 5.2, color: [1.0, 0.98, 1.0], alpha: ringA * 0.78, emissive: 1.45 });
            fx3d.push({ type: 'beam', x0: 0, y0: 0, z0: -340, x1: 0, y1: 380 * castU, z1: -340, width: 78 * (0.4 + 0.6 * castU), color: ringCol, alpha: ringA * 0.58, emissive: 1.45 });
            clashLight = [0, 68, -340, 2.2 * ringA];
            clashColor = ringCol;
          }
          if (t >= 10.05) {
            const wIn = U.smoothstep(10.05, 10.55, t);
            const wOut = 1.0 - U.smoothstep(10.85, 11.75, t);
            const warpA = wIn * wOut;
            endingCard = { alpha: 1.0, warpAlpha: warpA * 0.92, onsenAlpha: 0, titleAlpha: 0 };
            if (t >= 10.45 && t < 11.30) {
              const gu = 1.0 - (t - 10.45) / 0.85;
              chroma = Math.max(chroma, 0.032 * gu);
              splitCut = [0.18 + Math.sin(t * 48) * 0.35, 0.038 * gu, 1.15 * gu, Math.sin(t * 32) * 0.14];
              splitColor = [0.76, 0.38, 1.0];
            }
          }
        }
        pushVoidMotes(extraParticles, t, 0, -420, 75, 760, 720, 260, [0.72, 0.68, 0.82], [0.42, 0.86, 1.0], 0.52, 6110);
      }

      // -----------------------------------------------------------------------
      // S6-02 (11.80 - 21.80s)：遁地失效 -> 悬空扭曲红柱长廊 -> 望见远门正中一线微光 -> 镜头俯冲切入第一人称！
      // -----------------------------------------------------------------------
      else if (t < 21.80) {
        const u = (t - 11.80) / 10.00;
        collapse.voidDark = 0.78;
        collapse.corridorHalfW = 215;
        collapse.edgeGlow = 0.75;
        collapse.backClipZ = -1420;
        collapse.hideAltar = true;
        collapse.hideShell = true;
        collapse.hideDomain = true;
        doorOpen = U.lerp(0.50, 0.32, u);

        heroX = 0; heroY = 0; heroZ = -1240;
        heroGlow = 1.15;
        heroLightColor = [0.46, 0.88, 1.0];
        fogDensity = 0.00052;
        exposure = 0.96;
        desat = 0.24;
        vignette = 0.62;
        chroma = Math.max(chroma, 0.0055 + 0.004 * Math.sin(t * 3.8));

        for (let i = 0; i < CORRIDOR_ZS.length; i++) {
          const cz = CORRIDOR_ZS[i];
          const wobble = Math.sin(t * 1.8 + i * 1.1) * 0.014;
          for (const side of [-1, 1]) {
            pieces.push({ mesh: 'pillar', tex: '_pillar', mode: 1, x: side * 205, y: 0, z: cz, rx: 0, ry: 0, rz: wobble, sx: 28, sy: 255, sz: 28 });
          }
          pieces.push({ mesh: 'beam', tex: '_pillar', mode: 1, x: 0, y: 242, z: cz, rx: 0, ry: 0, rz: wobble * 0.5, sx: 455, sy: 24, sz: 26 });
        }
        pieces.push({ mesh: 'pillar', tex: '_pillar', mode: 1, x: -98, y: 0, z: 165, sx: 24, sy: 265, sz: 26 });
        pieces.push({ mesh: 'pillar', tex: '_pillar', mode: 1, x: 98, y: 0, z: 165, sx: 24, sy: 265, sz: 26 });
        pieces.push({ mesh: 'beam', tex: '_pillar', mode: 1, x: 0, y: 268, z: 165, sx: 460, sy: 44, sz: 32 });
        pieces.push({ mesh: 'beam', tex: '_pillar', mode: 4, x: -162, y: 135, z: 168, sx: 130, sy: 290, sz: 18 });
        pieces.push({ mesh: 'beam', tex: '_pillar', mode: 4, x: 162, y: 135, z: 168, sx: 130, sy: 290, sz: 18 });

        for (let oi = 0; oi < 8; oi++) {
          const s = 220 + oi * 5.9;
          const side = oi % 2 === 0 ? -1 : 1;
          const oz = -1100 + oi * 155;
          const drop = ((t * 38 + U.hash(s) * 420) % 520) - 240;
          pieces.push({ mesh: 'plank', tex: '_floor', mode: 0, x: side * (295 + U.hash(s + 1) * 140), y: -drop, z: oz, rx: t * 0.8 + s, ry: s, rz: t * 1.1, sx: 34, sy: 8, sz: 105 });
        }

        clashLight = [0, 130, -960 + u * 420, 1.35];
        clashColor = [0.68, 0.82, 1.0];

        if (t < 16.80) {
          const su = (t - 11.80) / 5.00;
          heroTex = t < 13.60 ? 'hero_guard_blue_0' : (t < 15.30 ? 'hero_guard_blue_1' : 'hero_guard_blue_2');
          heroFlipX = t >= 13.60 && t < 15.30;
          camX = U.lerp(-58, 64, U.easeInOutSine(su));
          camY = U.lerp(42, 48, su);
          camZ = U.lerp(-1115, -1128, su);
          tx = 0; ty = 42; tz = -1240;
          fov = U.lerp(48, 42, su);
          roll = Math.sin(t * 2.1) * 0.035;
        } else if (t < 20.80) {
          const su = (t - 16.80) / 4.00;
          heroTex = 'hero_guard_blue_1';
          heroW = 78; heroH = 66;
          camX = U.lerp(56, 26, U.easeInOutCubic(su));
          camY = U.lerp(62, 50, su);
          camZ = U.lerp(-1368, -1322, su);
          tx = 0; ty = U.lerp(62, 82, su); tz = 165;
          fov = U.lerp(56, 48, U.easeInOutCubic(su));
          roll = Math.sin(t * 2.6) * 0.02;
        } else {
          const du = U.easeInCubic((t - 20.80) / 1.00);
          heroTex = 'hero_tenchi_2';
          heroW = 78; heroH = 66;
          showHero = du < 0.62;
          camX = U.lerp(26, 0, du);
          camY = U.lerp(50, 40, du);
          camZ = U.lerp(-1322, -1240, du);
          tx = 0; ty = U.lerp(82, 54, du); tz = 165;
          fov = U.lerp(48, 68, du);
          radialZoom = du * 0.28;
        }

        fx3d.push({ type: 'beam', x0: 0, y0: 115, z0: 175, x1: 0, y1: 42, z1: -180, width: 85 * doorOpen, color: [0.84, 0.92, 1.0], alpha: 0.42 * doorOpen, emissive: 1.2 });
        pushVoidMotes(extraParticles, t, 0, -820, 85, 520, 1200, 220, [0.76, 0.84, 0.98], [0.42, 0.88, 1.0], 0.56, 6200);
      }

      // -----------------------------------------------------------------------
      // S6-03 (21.80 - 38.80s)：★ 第一人称神庙逃亡 -> 36.15s 前路截断急停 -> 37.25s 180°猛回头目睹后路同步截断！★
      // -----------------------------------------------------------------------
      else if (t < 38.80) {
        const u = (t - 21.80) / 17.00;
        showHero = false;

        const runZ = evalCurve(t, RUN_Z_PTS);
        const runX = evalCurve(t, RUN_X_PTS);
        const nextX = evalCurve(Math.min(36.15, t + 0.12), RUN_X_PTS);
        const velX = t < 36.15 ? (nextX - runX) / 0.12 : 0;

        let jumpY = 0;
        if (t >= 29.55 && t <= 30.85) {
          const ju = (t - 29.55) / 1.30;
          jumpY = Math.sin(ju * Math.PI) * 36;
        }
        let duckY = 0;
        if (t >= 32.35 && t <= 34.15) {
          const du = U.window(t, 32.35, 34.15, 0.28, 0.35);
          duckY = -20 * du;
        }

        // 36.15s 前路塌毁急停微颤 -> 37.25s 180° 猛回头望向后方 -> 37.75s 亲眼目睹后路整片断落黑渊！
        const isStopped = t >= 36.15;
        const turnBackU = t >= 37.15 ? U.easeInOutCubic(U.clamp((t - 37.15) / 0.55, 0, 1)) : 0;

        const runWeight = (1 - (jumpY > 6 ? 0.85 : 0)) * (1 - (duckY < -5 ? 0.85 : 0)) * (isStopped ? 0 : 1);
        const stride = (t - 21.80) * 9.2;
        const bobX = Math.sin(stride) * 2.6 * runWeight;
        const bobY = Math.abs(Math.sin(stride)) * 3.8 * runWeight;
        const bankRoll = U.clamp(-velX * 0.00095, -0.22, 0.22) * (isStopped ? 0 : 1);

        roll = bankRoll + (turnBackU > 0.05 && turnBackU < 0.95 ? Math.sin(turnBackU * Math.PI) * 0.10 : 0);
        camX = runX + bobX;
        camY = Math.max(18, 40 + bobY + jumpY + duckY);
        camZ = runZ;

        // 视线：前段直望前方出口 -> 36.15-37.15s 惊恐俯视眼前断崖黑渊 -> 37.15-37.70s 180°平滑甩头转向 -Z 后方 -> 亲眼目睹后路断裂！
        const lookYaw = turnBackU * Math.PI; // 0 = 朝向 +Z 前门, PI = 朝向 -Z 后路！
        const lookDist = 250;
        const baseLookX = t < 36.15 ? evalCurve(Math.min(36.15, t + 0.55), RUN_X_PTS) * 0.55 : 0;
        tx = camX + Math.sin(lookYaw) * lookDist + baseLookX * (1 - turnBackU);
        tz = camZ + Math.cos(lookYaw) * lookDist;
        const cliffStare = t >= 36.15 && t < 37.15 ? U.smoothstep(36.15, 36.65, t) * 24 : 0;
        const rearCliffStare = t >= 37.70 ? U.smoothstep(37.70, 38.30, t) * 26 : 0;
        ty = 46 + (duckY < -5 ? 18 * (-duckY / 20) : 0) + jumpY * 0.35 - cliffStare - rearCliffStare;

        const slideFovBoost = duckY < -5 ? 6.5 * (-duckY / 20) : 0;
        const dodgeBoost = Math.min(5.0, Math.abs(velX) * 0.018);
        fov = 68 + slideFovBoost + dodgeBoost - (isStopped ? 6 : 0);

        heroX = runX; heroY = Math.max(0, jumpY); heroZ = runZ;
        heroGlow = 1.78;
        heroLightColor = [0.46, 0.88, 1.0];

        collapse.voidDark = U.lerp(0.78, 0.94, u);
        collapse.corridorHalfW = 210;
        collapse.edgeGlow = 0.88;
        collapse.hideAltar = true;
        collapse.hideShell = true;
        collapse.hideDomain = true;

        // 身后地板随奔跑持续剥落，37.70s 回头瞬间直接在 z = -310 轰然截断后路！
        if (t < 37.70) {
          collapse.backClipZ = Math.min(-380, runZ - 145);
        } else {
          const rbu = U.easeOutExpo(U.clamp((t - 37.70) / 0.55, 0, 1));
          collapse.backClipZ = U.lerp(-380, -308, rbu);
        }

        // 前路大门与出口前地板：36.15s 轰然断落在 z = -45！
        if (t < 36.15) {
          doorOpen = U.lerp(0.32, 0.16, U.clamp((t - 21.80) / 14.35, 0, 1));
          collapse.doorFall = 0;
          collapse.frontClipZ = 220;
        } else {
          const fu = U.clamp((t - 36.15) / 0.95, 0, 1);
          doorOpen = Math.max(0, 0.16 * (1 - fu * 1.55));
          collapse.doorFall = U.easeInQuad(fu);
          collapse.frontClipZ = U.lerp(220, -45, U.easeOutExpo(fu));
          if (fu > 0.72) collapse.hideMoon = true;
        }

        if (t >= 28.15 && t < 36.80) {
          const pu = U.easeOutExpo(U.clamp((t - 28.15) / 0.55, 0, 1));
          collapse.pits.push([-90, -545, 128 * pu, 122 * pu]);
        }

        // 内殿 12 对朱红长柱与高梁
        for (let i = 0; i < CORRIDOR_ZS.length; i++) {
          const cz = CORRIDOR_ZS[i];
          if (cz < collapse.backClipZ - 120) continue;
          const distAhead = cz - runZ;
          const sway = Math.sin(t * 2.8 + i * 1.3) * 0.018;
          const frontCut = (t >= 36.15 && cz >= -40) ? U.easeInQuad(U.clamp((t - 36.15) / 1.15, 0, 1)) : 0;
          const backCut = (t >= 37.70 && cz <= -310) ? U.easeInQuad(U.clamp((t - 37.70) / 1.05, 0, 1)) : 0;
          const cCut = Math.max(frontCut, backCut);

          for (const side of [-1, 1]) {
            const lean = distAhead < 220 && distAhead > -80 ? -side * 0.06 * U.smoothstep(220, 0, distAhead) : 0;
            pieces.push({
              mesh: 'pillar', tex: '_pillar', mode: 1,
              x: side * 205, y: -cCut * cCut * 440, z: cz,
              rx: (frontCut ? 0.34 : -0.34) * cCut, ry: 0, rz: sway + lean + cCut * (-side * 0.65),
              sx: 28, sy: 255, sz: 28,
            });
          }
          if (cCut < 0.85) {
            pieces.push({
              mesh: 'beam', tex: '_pillar', mode: 1,
              x: 0, y: 242 - cCut * cCut * 380, z: cz,
              rx: cCut * 0.25, ry: 0, rz: sway * 0.5 + cCut * 0.22,
              sx: 455, sy: 24, sz: 26,
            });
          }
        }

        // 障碍 1：迎面红柱横砸 (z = -790)
        if (t < 33.50) {
          const fu = U.easeInQuad(U.clamp((t - 24.90) / 1.15, 0, 1));
          const bounce = t > 26.05 && t < 26.45 ? Math.sin(((t - 26.05) / 0.40) * Math.PI) * 0.045 : 0;
          pieces.push({
            mesh: 'pillar', tex: '_pillar', mode: 1,
            x: 195, y: 0, z: -790,
            rx: 0.03 * fu, ry: 0, rz: fu * 1.46 - bounce,
            sx: 34, sy: 270, sz: 34,
          });
          if (t >= 25.95 && t < 27.60) {
            const qu = (t - 25.95) / 1.65;
            sprites.push({
              tex: 'fx_quake_rock_' + Math.min(2, Math.floor(qu * 3)),
              x: 45, y: 0, z: -788, w: 190, h: 52, billboard: true, alpha: (1 - qu * qu) * 0.85,
              tint: [0.85, 0.78, 0.92], emissive: 0.14,
            });
            pushSmokeBurst(sprites, t, 26.00, 1.35, 58, 4, -782, 4, 65, 52, [0.58, 0.52, 0.66], 6310);
            pushFallingDebris(extraParticles, t, 26.00, 1.6, 20, 24, -785, 72, 210, [0.82, 0.36, 0.32], [0.88, 0.84, 0.95], 6311);
          }
        }

        // 障碍 2：黑坑翻滚木板 (-90, -545)
        if (t >= 28.15 && t < 32.50) {
          const dt = t - 28.15;
          for (let pi = 0; pi < 8; pi++) {
            const s = 6320 + pi * 4.7;
            const dlt = Math.max(0, dt - U.hash(s) * 0.35);
            const py = -12 - 165 * dlt * dlt;
            if (py > -360) {
              pieces.push({
                mesh: 'plank', tex: '_floor', mode: 0,
                x: -90 + (U.hash(s + 1) - 0.5) * 165, y: py, z: -545 + (U.hash(s + 2) - 0.5) * 145,
                rx: dlt * (2.6 + U.hash(s + 3) * 2.2), ry: s, rz: dlt * (1.8 + U.hash(s + 4) * 2.0),
                sx: 38, sy: 8, sz: 92,
              });
            }
          }
          pushSmokeBurst(sprites, t, 28.25, 1.4, -95, 2, -545, 4, 85, 54, [0.46, 0.44, 0.58], 6325);
        }

        // 障碍 3：迎面砸落的粗壮朱红断梁 (z = -305，37.70s 后路截断时随之一同坠入黑渊！)
        {
          const bu = U.easeInQuad(U.clamp((t - 31.55) / 0.85, 0, 1));
          const rearDrop = t >= 37.70 ? U.easeInQuad(U.clamp((t - 37.70) / 1.0, 0, 1)) : 0;
          const bY = U.lerp(240, 54, bu) - rearDrop * 360;
          pieces.push({
            mesh: 'beam', tex: '_pillar', mode: 1,
            x: 0, y: bY, z: -305,
            rx: -rearDrop * 0.85, ry: 0, rz: bu * 0.048 + rearDrop * 0.35,
            sx: 435, sy: 38, sz: 36,
          });
          if (bu > 0.45 && rearDrop < 0.7) {
            pieces.push({ mesh: 'rock', tex: '_stone', mode: 6, x: -185, y: 24 - rearDrop * 320, z: -305, rx: 0.2, ry: 0.5, rz: 0.15, sx: 58, sy: 54, sz: 54 });
            pieces.push({ mesh: 'rock', tex: '_stone', mode: 6, x: 185, y: 24 - rearDrop * 320, z: -305, rx: -0.18, ry: 0.3, rz: -0.14, sx: 58, sy: 54, sz: 54 });
          }
          if (t >= 32.25 && t < 34.00) {
            pushSmokeBurst(sprites, t, 32.30, 1.3, 140, 38, -305, 3, 60, 48, [0.64, 0.58, 0.72], 6330);
            pushFallingDebris(extraParticles, t, 32.30, 1.4, 15, 58, -305, 65, 175, [0.86, 0.36, 0.30], [0.92, 0.86, 0.96], 6332);
          }
        }

        // 障碍 4A：36.15s 前路大门连同门前整段桥面轰然断落黑渊！
        {
          const df = collapse.doorFall;
          const dropD = -df * df * 460;
          pieces.push({ mesh: 'pillar', tex: '_pillar', mode: 1, x: -98 - df * 25, y: dropD, z: 165 + df * 40, rx: df * 0.95, ry: 0, rz: -df * 0.55, sx: 24, sy: 265, sz: 26 });
          pieces.push({ mesh: 'pillar', tex: '_pillar', mode: 1, x: 98 + df * 25, y: dropD, z: 165 + df * 40, rx: df * 1.05, ry: 0, rz: df * 0.52, sx: 24, sy: 265, sz: 26 });
          pieces.push({ mesh: 'beam', tex: '_pillar', mode: 1, x: 0, y: 268 + dropD * 1.15, z: 165 + df * 45, rx: df * 1.1, ry: 0, rz: df * 0.35, sx: 460, sy: 44, sz: 32 });
          pieces.push({ mesh: 'beam', tex: '_pillar', mode: 4, x: -162 - df * 38, y: 135 + dropD, z: 168 + df * 45, rx: df * 1.05, ry: 0, rz: -df * 0.45, sx: 130, sy: 290, sz: 18 });
          pieces.push({ mesh: 'beam', tex: '_pillar', mode: 4, x: 162 + df * 38, y: 135 + dropD, z: 168 + df * 45, rx: df * 1.12, ry: 0, rz: df * 0.45, sx: 130, sy: 290, sz: 18 });
          if (t >= 36.15) {
            pushBridgeSectionFall(pieces, extraParticles, t, 36.15, 45, 160, 195, 8, 1, 6360);
          }
          // 障碍 4B：37.70s 180°回头瞬间，后路整段桥面也在眼前轰然断落坠黑！
          if (t >= 37.70) {
            pushBridgeSectionFall(pieces, extraParticles, t, 37.70, -355, 110, 195, 8, -1, 6380);
            pushSmokeBurst(sprites, t, 37.72, 1.2, 0, 8, -315, 6, 150, 82, [0.54, 0.50, 0.66], 6385);
          }
        }

        // 动态视线前方照明灯（180°回头时自动跟随照亮后方断裂的桥面！）
        clashLight = [runX * 0.35, 138, camZ + Math.cos(lookYaw) * 235, 1.58];
        clashColor = [0.72, 0.84, 1.0];
        if (doorOpen > 0.02) {
          fx3d.push({ type: 'beam', x0: 0, y0: 112, z0: 175, x1: 0, y1: 42, z1: Math.max(-180, runZ + 65), width: 78 * doorOpen, color: [0.86, 0.93, 1.0], alpha: 0.44 * doorOpen, emissive: 1.25 });
        }

        heroPov = {
          mode: 'temple_run',
          alpha: 1.0,
          speed: isStopped ? 0.12 : U.clamp(0.76 + dodgeBoost * 0.06 + (duckY < -5 ? 0.18 : 0), 0, 1),
          exhaust: U.lerp(0.18, 0.72, u),
          bobX: bobX * 0.5,
          bobY: bobY * 0.5,
          bank: bankRoll,
          swordAlpha: 1.0,
          swordFly: 0,
          crash: 0,
        };

        fogDensity = 0.00050;
        exposure = U.lerp(1.00, 0.92, u);
        desat = U.lerp(0.20, 0.32, u);
        vignette = U.lerp(0.54, 0.68, u);
        radialZoom = isStopped ? 0 : U.clamp(0.08 + dodgeBoost * 0.045 + (duckY < -5 ? 0.16 : 0), 0, 0.36);
        chroma = Math.max(chroma, 0.004 + dodgeBoost * 0.002 + (isStopped ? 0.010 : 0));
        pushVoidMotes(extraParticles, t, runX, runZ + Math.cos(lookYaw) * 160, 88, 480, 680, 220, [0.80, 0.84, 0.96], [0.40, 0.88, 1.0], 0.56, 6390);
      }

      // -----------------------------------------------------------------------
      // S6-04 (38.80 - 47.60s)：★ 切回大远景展示“前后路全部被截断的孤立断桥” -> 43.20s 第 1 节断桥崩落震跪美铃！★
      // -----------------------------------------------------------------------
      else if (t < 47.60) {
        const u = (t - 38.80) / 8.80;
        const w1 = U.easeOutExpo(U.clamp((t - 43.20) / 0.50, 0, 1));

        collapse.voidDark = 1.0;
        collapse.hideAltar = true;
        collapse.hideShell = true;
        collapse.hideMoon = true;
        collapse.hideDomain = true;
        collapse.hideDoors = true;
        // 清晰可见的一整条悬空孤立断桥（前后全被截断！43.20s 第 1 节自前后两头同时断落！）
        collapse.backClipZ = U.lerp(-308, -252, w1);
        collapse.frontClipZ = U.lerp(-46, -104, w1);
        collapse.corridorHalfW = U.lerp(195, 162, w1);
        collapse.edgeGlow = 0.88;

        // 43.20s 前惊惶左右张望前后绝路 -> 43.20s 第一节崩落震浪让力竭的美铃踉跄跪倒、天姬脱手滑出半尺！
        heroX = 0;
        heroY = t >= 43.20 && t < 43.65 ? Math.sin(((t - 43.20) / 0.45) * Math.PI) * 10 : 0;
        heroZ = -178;
        if (t < 43.20) {
          heroTex = t < 40.90 ? 'hero_guard_blue_1' : 'hero_guard_blue_2';
          heroFlipX = t >= 40.90; // 先望前路断崖，再望后路断崖！
        } else if (t < 44.10) {
          heroTex = 'hero_dmg2';
        } else {
          heroTex = 'hero_kneel_0';
        }
        heroGlow = 1.38;
        heroLightColor = [0.46, 0.88, 1.0];

        // 43.65s 跪倒瞬间天姬脱手滑出半尺（稳稳落在断桥边缘木板上，第 3 节崩落时紧贴断崖边绝不悬空！）
        if (t >= 43.65) {
          const slU = U.easeOutCubic(U.clamp((t - 43.65) / 0.90, 0, 1));
          const swX = U.lerp(16, 44, slU);
          const swZ = U.lerp(-172, -158, slU);
          sprites.push({
            tex: 'sword_tenhime',
            x: swX, y: 6, z: swZ, w: 36, h: 48, rotZ: U.lerp(-0.98, -1.36, slU),
            billboard: true, alpha: 0.96, tint: [0.96, 1.0, 1.06],
            rimAmt: 0.80, rimColor: [0.38, 0.92, 1.0], emissive: 0.44, ignoreFog: 0.55,
          });
          fx3d.push({ type: 'orb', x: swX, y: 14, z: swZ - 2, radius: 26, param: t * 1.2, color: [0.34, 0.88, 1.0], alpha: 0.24, emissive: 0.92 });
        }

        // 孤桥两旁残存的 2 根摇摇欲坠红柱在 43.20s 第 1 节崩落时随之一并倾倒坠黑！
        const pDrop = U.easeInQuad(U.clamp((t - 43.20) / 1.45, 0, 1));
        for (const pz of [-265, -88]) {
          for (const side of [-1, 1]) {
            pieces.push({
              mesh: 'pillar', tex: '_pillar', mode: 1,
              x: side * 185, y: -pDrop * pDrop * 420, z: pz,
              rx: (pz > -178 ? 0.65 : -0.65) * pDrop, ry: 0, rz: -side * pDrop * 0.52,
              sx: 26, sy: 225, sz: 26,
            });
          }
        }
        // 第 1 节崩落：前后两截巨大木板桥面实体齐齐掰断翻转下坠！
        if (t >= 43.20) {
          pushBridgeSectionFall(pieces, extraParticles, t, 43.20, -72, 60, 185, 6, 1, 6430);
          pushBridgeSectionFall(pieces, extraParticles, t, 43.20, -282, 60, 185, 6, -1, 6440);
          pushSmokeBurst(sprites, t, 43.22, 1.4, 0, 4, -95, 5, 110, 62, [0.52, 0.48, 0.66], 6445);
          pushSmokeBurst(sprites, t, 43.22, 1.4, 0, 4, -260, 5, 110, 62, [0.52, 0.48, 0.66], 6446);
        }

        // 清晰照亮整座前后截断的悬空木桥，一眼看透“前无出口、后无退路”！
        clashLight = [0, 155, -178, 1.55];
        clashColor = [0.64, 0.78, 1.0];
        flashLight = [0.10, 0.12, 0.22];

        // 镜头：大侧高角全景扫拍整条前后断裂的悬空断桥 -> 43.2s 随第一节崩落缓推向跪倒的美铃！
        camX = U.lerp(245, 195, U.easeInOutSine(u));
        camY = U.lerp(132, 112, u);
        camZ = U.lerp(-148, -96, u);
        tx = 0; ty = U.lerp(24, 18, u); tz = -178;
        fov = U.lerp(56, 52, u);

        fogDensity = 0.00024;
        exposure = 0.96;
        desat = U.lerp(0.32, 0.40, u);
        vignette = U.lerp(0.62, 0.70, u);
        pushVoidMotes(extraParticles, t, 0, -178, 72, 540, 540, 220, [0.58, 0.66, 0.84], [0.38, 0.88, 1.0], 0.48, 6420);
      }

      // -----------------------------------------------------------------------
      // S6-05 (47.60 - 73.40s)：★ 看着脚下的路一节节断裂消失（第2/3/4节连环崩落）-> 彻底认命抱紧天姬！★
      // -----------------------------------------------------------------------
      else if (t < 73.40) {
        const u = (t - 47.60) / 25.80;
        const w2 = U.easeOutExpo(U.clamp((t - 50.60) / 0.48, 0, 1)); // 第2节崩落
        const w3 = U.easeOutExpo(U.clamp((t - 57.40) / 0.48, 0, 1)); // 第3节崩落
        const w4 = U.easeOutExpo(U.clamp((t - 66.20) / 0.48, 0, 1)); // 第4节崩落（只剩最后贴身一小截！）

        collapse.voidDark = 1.0;
        collapse.hideAltar = true;
        collapse.hideShell = true;
        collapse.hideMoon = true;
        collapse.hideDomain = true;
        collapse.hideDoors = true;

        // 阶梯式分段截断：每声地裂，桥面肉眼可见地狠狠短一截、窄一圈！
        collapse.backClipZ = -252 + w2 * 26 + w3 * 20 + w4 * 8;      // -252 -> -226 -> -206 -> -198
        collapse.frontClipZ = -104 - w2 * 24 - w3 * 20 - w4 * 8;     // -104 -> -128 -> -148 -> -156
        collapse.corridorHalfW = 162 - w2 * 34 - w3 * 42 - w4 * 32;  //  162 ->  128 ->   86 ->   54
        collapse.edgeGlow = 0.82;

        // 48.8-50.2s & 54.0-55.4s 力竭挣扎两下终究起不来 -> 61.0s 彻底认命，轻柔抱回天姬贴在胸前等待终末！
        let tryLift = 0, trembleX = 0;
        if (t >= 48.80 && t < 50.30) {
          const tu = (t - 48.80) / 1.50;
          tryLift = Math.sin(tu * Math.PI) * 4.5;
          trembleX = Math.sin(t * 42) * 1.4 * Math.sin(tu * Math.PI);
        } else if (t >= 54.00 && t < 55.40) {
          const tu = (t - 54.00) / 1.40;
          tryLift = Math.sin(tu * Math.PI) * 3.0;
          trembleX = Math.sin(t * 46) * 1.2 * Math.sin(tu * Math.PI);
        }

        const hugU = U.easeInOutCubic(U.clamp((t - 61.00) / 2.60, 0, 1));
        heroX = U.lerp(0, 8, hugU) + trembleX;
        heroY = tryLift;
        heroZ = -178;
        heroTex = 'hero_kneel_0';
        heroGlow = U.lerp(1.24, 1.05, u);
        heroLightColor = [0.40, 0.88, 1.0];

        // 神刀·天姬：先孤零零躺在木道边缘，第3节崩落紧贴断崖差点吞噬它后，美铃认命地将它轻轻揽回怀侧！
        const swX = U.lerp(44, 24, hugU);
        const swY = U.lerp(6, 9, hugU);
        const swZ = U.lerp(-158, -168, hugU);
        sprites.push({
          tex: 'sword_tenhime',
          x: swX, y: swY, z: swZ, w: U.lerp(36, 30, hugU), h: U.lerp(48, 40, hugU),
          rotZ: U.lerp(-1.36, -0.84, hugU),
          billboard: true, alpha: 0.96, tint: [0.96, 1.0, 1.06],
          rimAmt: 0.82, rimColor: [0.42, 0.94, 1.0], emissive: 0.46 + 0.12 * Math.sin(t * 2.1), ignoreFog: 0.65,
        });
        fx3d.push({
          type: 'orb', x: swX - 4, y: 18, z: swZ - 2, radius: 30 + Math.sin(t * 2.0) * 3,
          param: t * 0.9, color: [0.34, 0.88, 1.0], alpha: 0.25, emissive: 0.95,
        });

        // ★ 第 2 / 3 / 4 节木道一节节断裂翻转坠入漆黑深渊的实体大板动画！★
        if (t >= 50.60) {
          pushBridgeSectionFall(pieces, extraParticles, t, 50.60, -116, 28, 145, 5, 1, 6520);
          pushBridgeSectionFall(pieces, extraParticles, t, 50.60, -239, 28, 145, 5, -1, 6525);
        }
        if (t >= 57.40) {
          pushBridgeSectionFall(pieces, extraParticles, t, 57.40, -138, 22, 108, 4, 1, 6530);
          pushBridgeSectionFall(pieces, extraParticles, t, 57.40, -216, 22, 108, 4, -1, 6535);
          // 两侧翼板同步剥落
          pushBridgeSectionFall(pieces, extraParticles, t, 57.45, -178, 56, 118, 4, 0, 6538);
        }
        if (t >= 66.20) {
          pushBridgeSectionFall(pieces, extraParticles, t, 66.20, -152, 16, 72, 3, 1, 6540);
          pushBridgeSectionFall(pieces, extraParticles, t, 66.20, -202, 16, 72, 3, -1, 6545);
        }

        clashLight = [heroX + 8, 55, heroZ + 12, U.lerp(1.38, 1.08, u)];
        clashColor = [0.46, 0.86, 1.0];
        flashLight = [0.08 * (1 - u * 0.6), 0.10 * (1 - u * 0.6), 0.18 * (1 - u * 0.5)];

        // 镜头设计：
        // 47.6-59.5s 保持清晰的斜俯中全景，让观众亲眼看着前后两头的木道“一节一节”断落消失逼近她膝前！
        // 59.5-67.4s 缓慢推近拍她认命抱紧天姬的温柔心碎近景 -> 67.4-73.4s 缓缓抬高拍她蜷在最后巴掌大孤木上等待终末！
        if (t < 59.50) {
          const cu = U.easeInOutSine((t - 47.60) / 11.90);
          camX = U.lerp(195, -138, cu);
          camY = U.lerp(112, 82, cu);
          camZ = U.lerp(-96, -54, cu);
          tx = 4; ty = 18; tz = -178;
          fov = U.lerp(52, 46, cu);
        } else if (t < 67.40) {
          const cu = U.easeInOutSine((t - 59.50) / 7.90);
          camX = U.lerp(-138, 66, cu);
          camY = U.lerp(82, 46, cu);
          camZ = U.lerp(-54, -92, cu);
          tx = 8; ty = 18; tz = -176;
          fov = U.lerp(46, 38, cu);
        } else {
          const cu = U.easeInOutSine((t - 67.40) / 6.00);
          camX = U.lerp(66, 92, cu);
          camY = U.lerp(46, 108, cu);
          camZ = U.lerp(-92, -32, cu);
          tx = 8; ty = 16; tz = -176;
          fov = U.lerp(38, 48, cu);
        }

        fogDensity = 0.00022;
        exposure = U.lerp(0.95, 0.88, u);
        desat = 0.42;
        vignette = U.lerp(0.70, 0.80, u);
        pushVoidMotes(extraParticles, t, 0, -178, 62, 420, 420, 180, [0.54, 0.64, 0.82], [0.38, 0.90, 1.0], 0.44, 6550);
      }

      // -----------------------------------------------------------------------
      // S6-06 (73.40 - 87.40s)：★ 最后那一节木板彻底碎裂 -> 失重坠入无底深渊 -> 第一人称仰望天光绝望闭眼昏迷！★
      // -----------------------------------------------------------------------
      else if (t < 87.40) {
        const dt = t - 73.40;
        collapse.voidDark = 1.0;
        collapse.hideFloor = true;
        collapse.hideAltar = true;
        collapse.hideShell = true;
        collapse.hideMoon = true;
        collapse.hideDomain = true;
        collapse.hideDoors = true;

        if (t < 79.40) {
          // 73.40 - 79.40s：脚下最后残木轰然爆散，认命抱紧天姬的美铃失重坠入无底深渊（残木与冷风丝高速向上倒飞！）
          const fu = dt / 6.00;
          const swayX = Math.sin(dt * 0.85) * 10;
          const swayY = Math.cos(dt * 0.65) * 7;
          heroX = 8 + swayX;
          heroY = 22 + swayY;
          heroZ = -178;
          heroTex = 'hero_kneel_0';
          heroRotZ = -0.10 - U.easeOutCubic(Math.min(1, dt / 1.5)) * 0.08 + Math.sin(dt * 0.7) * 0.10;
          heroGlow = 1.16;
          heroLightColor = [0.40, 0.88, 1.0];

          // 紧紧抱在怀中的神刀天姬
          sprites.push({
            tex: 'sword_tenhime',
            x: heroX + 18, y: heroY + 6, z: heroZ + 8, w: 30, h: 40, rotZ: heroRotZ - 0.76,
            billboard: true, alpha: 0.96, tint: [0.96, 1.0, 1.06],
            rimAmt: 0.84, rimColor: [0.42, 0.94, 1.0], emissive: 0.48, ignoreFog: 0.70,
          });
          fx3d.push({
            type: 'orb', x: heroX + 8, y: heroY + 18, z: heroZ - 4, radius: 34 + Math.sin(t * 2.0) * 4,
            param: t * 1.0, color: [0.34, 0.88, 1.0], alpha: 0.25, emissive: 0.96,
          });
          clashLight = [heroX + 8, heroY + 28, heroZ + 22, 1.22];
          clashColor = [0.42, 0.88, 1.0];
          flashLight = [0.22 * (1 - fu * 0.45), 0.26 * (1 - fu * 0.40), 0.44 * (1 - fu * 0.35)];

          // 脚下碎裂的最后一批残木 + 崩塌神殿红柱高速向上倒飞掠过！
          for (let di = 0; di < 24; di++) {
            const s = 6610 + di * 7.31;
            const ang = (di / 24) * Math.PI * 2 + U.hash(s) * 0.45;
            const rad = di < 10 ? (62 + U.hash(s + 1) * 125) : (155 + U.hash(s + 1) * 240);
            const spd = 165 + U.hash(s + 2) * 165;
            const py = ((U.hash(s + 3) * 780 + dt * spd) % 780) - 240;
            const kind = di % 4 === 0 ? 'pillar' : 'plank';
            pieces.push({
              mesh: kind,
              tex: kind === 'pillar' ? '_pillar' : '_floor',
              mode: kind === 'pillar' ? 1 : 0,
              x: Math.cos(ang) * rad, y: py, z: -178 + Math.sin(ang) * rad,
              rx: dt * (1.0 + U.hash(s + 4) * 1.4) + s, ry: s, rz: dt * (1.2 + U.hash(s + 5) * 1.2),
              sx: kind === 'pillar' ? 24 : 28, sy: kind === 'pillar' ? 145 : 7, sz: kind === 'pillar' ? 24 : 74,
            });
          }
          // 24 条高速向上掠过的冰冷深渊气流丝
          for (let wi = 0; wi < 24; wi++) {
            const s = 6640 + wi * 5.17;
            const ang = (wi / 24) * Math.PI * 2 + U.hash(s) * 0.3;
            const rad = 52 + U.hash(s + 1) * 220;
            const wy = ((U.hash(s + 2) * 640 + dt * (340 + U.hash(s + 3) * 190)) % 640) - 210;
            const isCyan = wi % 4 === 0;
            fx3d.push({
              type: 'beam', x0: Math.cos(ang) * rad, y0: wy, z0: -178 + Math.sin(ang) * rad,
              x1: Math.cos(ang) * rad, y1: wy + 135, z1: -178 + Math.sin(ang) * rad,
              width: 5.5 + U.hash(s + 4) * 4.0, color: isCyan ? [0.46, 0.90, 1.0] : [0.72, 0.82, 1.0],
              alpha: 0.46 + U.hash(s + 5) * 0.26, emissive: 1.28,
            });
          }
          for (let pi = 0; pi < 120; pi++) {
            const s = 6660 + pi * 6.13;
            const px = (U.hash(s) - 0.5) * 560;
            const pz = -178 + (U.hash(s + 1) - 0.5) * 560;
            const py = ((U.hash(s + 2) * 620 + dt * (240 + U.hash(s + 3) * 180)) % 620) - 200;
            const isCyan = pi % 4 === 0;
            extraParticles.push([px, py, pz, isCyan ? 0.46 : 0.72, isCyan ? 0.94 : 0.80, isCyan ? 1.0 : 0.96, 0.70, 2.2 + U.hash(s + 4) * 2.8]);
          }

          // 镜头：先从上方俯拍她落入黑渊，再环绕拉远凸显浩瀚孤坠！
          const cu = U.easeInOutSine(fu);
          camX = U.lerp(92, -62, cu);
          camY = U.lerp(116, 48, cu);
          camZ = U.lerp(-32, 34, cu);
          tx = heroX * 0.6; ty = heroY + 14; tz = heroZ;
          fov = U.lerp(48, 54, cu);
          roll = Math.sin(dt * 0.6) * 0.06;

          fogDensity = 0.00022;
          exposure = 0.92;
          desat = 0.38;
          vignette = U.lerp(0.76, 0.84, fu);
        } else if (t < 85.20) {
          // 79.40 - 85.20s：★ 第一人称仰望深渊绝望闭眼！仰望正上方远去失焦的微弱天光，沉重眼睑在寂寞低语中缓缓合上！★
          showHero = false;
          const cu = (t - 79.40) / 5.80;
          camX = Math.sin(t * 0.7) * 5;
          camY = 0;
          camZ = -180;
          tx = Math.sin(t * 0.5) * 4;
          ty = 460;
          tz = -245;
          fov = U.lerp(64, 52, cu);
          roll = Math.sin(t * 0.45) * 0.05;
          flashLight = [0.18 * (1 - cu), 0.22 * (1 - cu), 0.38 * (1 - cu)];

          const topFade = Math.max(0.06, 1.0 - cu * 0.92);
          for (let si = 0; si < 10; si++) {
            const s = 6670 + si * 5.9;
            const ang = (si / 10) * Math.PI * 2 + cu * 0.35;
            const rad = 115 + U.hash(s) * 95;
            const sy = 150 + ((U.hash(s + 1) * 340 + (t - 79.40) * 145) % 340);
            pieces.push({
              mesh: si % 2 === 0 ? 'pillar' : 'plank',
              tex: si % 2 === 0 ? '_pillar' : '_floor',
              mode: si % 2 === 0 ? 1 : 0,
              x: Math.cos(ang) * rad, y: sy, z: -215 + Math.sin(ang) * rad,
              rx: cu * 2.2 + s, ry: s, rz: cu * 1.8,
              sx: si % 2 === 0 ? 22 : 30, sy: si % 2 === 0 ? 115 : 8, sz: si % 2 === 0 ? 22 : 76,
            });
          }
          for (let wi = 0; wi < 20; wi++) {
            const s = 6680 + wi * 6.7;
            const ang = (wi / 20) * Math.PI * 2 + U.hash(s) * 0.4;
            const rad = 45 + U.hash(s + 1) * 190;
            const wy = ((U.hash(s + 2) * 460 + (t - 79.40) * 230) % 460) + 35;
            fx3d.push({
              type: 'beam', x0: Math.cos(ang) * rad, y0: wy, z0: -210 + Math.sin(ang) * rad,
              x1: Math.cos(ang) * rad * 0.86, y1: wy + 95, z1: -210 + Math.sin(ang) * rad * 0.86,
              width: 4.5, color: [0.68, 0.86, 1.0], alpha: 0.46 * topFade, emissive: 1.25,
            });
          }
          for (let pi = 0; pi < 95; pi++) {
            const s = 6695 + pi * 5.3;
            const px = (U.hash(s) - 0.5) * 360;
            const pz = -210 + (U.hash(s + 1) - 0.5) * 360;
            const py = ((U.hash(s + 2) * 460 + (t - 79.40) * (185 + U.hash(s + 3) * 140)) % 460) + 30;
            extraParticles.push([px, py, pz, 0.62, 0.88, 1.0, 0.70 * (1 - cu * 0.45), 2.2 + U.hash(s + 4) * 2.8]);
          }

          let closeProg;
          if (cu < 0.44) {
            closeProg = U.easeInOutSine(cu / 0.44) * 0.48;
          } else if (cu < 0.60) {
            const fu = (cu - 0.44) / 0.16;
            closeProg = 0.48 - Math.sin(fu * Math.PI) * 0.10 + fu * 0.14;
          } else {
            closeProg = U.lerp(0.62, 1.0, U.easeInCubic(U.clamp((cu - 0.60) / 0.35, 0, 1)));
          }
          heroPov = { mode: 'despair_close', alpha: 1.0, close: closeProg };
          vignette = U.lerp(0.62, 0.94, cu);
          exposure = U.lerp(1.02, 0.72, cu);
          desat = 0.32;
          fade = 1.0 - U.smoothstep(84.75, 85.18, t);
        } else {
          // 85.20 - 87.40s：2.20 秒彻底昏迷的绝对纯黑死寂真空！
          showHero = false;
          fade = 0.0;
        }
      }

      // -----------------------------------------------------------------------
      // S6-07 (87.40 - 104.00s)：★ 昏迷下坠中被业叶破界半空接住 -> 「仙术！遁地·经界！！」带回！★
      // -----------------------------------------------------------------------
      else {
        collapse.voidDark = 1.0;
        collapse.hideFloor = true;
        collapse.hideAltar = true;
        collapse.hideShell = true;
        collapse.hideMoon = true;
        collapse.hideDomain = true;
        collapse.hideDoors = true;

        if (t < 91.80) {
          const wakeRift = U.smoothstep(89.50, 91.75, t);
          fade = U.smoothstep(87.45, 88.25, t);
          showHero = true;
          heroX = -10 + Math.sin(t * 0.6) * 4;
          heroY = 8 + Math.cos(t * 0.5) * 4;
          heroZ = -176;
          heroTex = 'hero_kneel_0';
          heroRotZ = -0.12;
          heroGlow = 0.48 + wakeRift * 0.65;
          heroLightColor = [0.58, 0.90, 1.0];

          sprites.push({
            tex: 'sword_tenhime',
            x: heroX + 18, y: heroY + 6, z: heroZ + 6, w: 28, h: 38, rotZ: -0.84,
            billboard: true, alpha: 0.90, tint: [0.96, 1.0, 1.06],
            rimAmt: 0.78, rimColor: [0.42, 0.94, 1.0], emissive: 0.44, ignoreFog: 0.68,
          });
          fx3d.push({
            type: 'orb', x: heroX + 4, y: heroY + 18, z: heroZ - 4, radius: 26 + Math.sin(t * 2.5) * 3,
            param: t * 1.0, color: [0.46, 0.88, 1.0], alpha: 0.28 + wakeRift * 0.25, emissive: 1.05,
          });

          for (let pi = 0; pi < 55; pi++) {
            const s = 6700 + pi * 5.7;
            const px = (U.hash(s) - 0.5) * 360;
            const pz = -176 + (U.hash(s + 1) - 0.5) * 320;
            const py = ((U.hash(s + 2) * 360 + (t - 87.40) * 110) % 360) - 80;
            extraParticles.push([px, py, pz, 0.72, 0.88, 1.0, 0.36 + wakeRift * 0.32, 1.8 + U.hash(s + 3) * 2.2]);
          }

          camX = 0; camY = 46; camZ = -26;
          tx = 0; ty = U.lerp(36, 82, wakeRift); tz = -178;
          fov = 46;
          vignette = U.lerp(0.92, 0.70, wakeRift);
          exposure = 0.92;
          desat = 0.28 * (1 - wakeRift);

          if (t >= 89.65) {
            const cu = U.easeOutCubic(U.clamp((t - 89.65) / 2.15, 0, 1));
            fx3d.push({
              type: 'rift', x0: 0, y0: 270, z0: -205, x1: 0, y1: U.lerp(155, 52, cu), z1: -205,
              width: 14 + cu * 38, sweep: [0, 1], color: [0.94, 0.98, 1.0], alpha: cu * 0.98, emissive: 1.85, param: t * 5,
            });
            fx3d.push({
              type: 'godray', x0: 0, y0: 260, z0: -205, x1: 0, y1: 10, z1: -176,
              width: 38 + cu * 110, color: [0.90, 0.96, 1.0], alpha: cu * 0.46, emissive: 1.48, param: t * 2,
            });
          }
        } else {
          const dt = t - 91.80;
          const diveU = U.easeOutExpo(U.clamp(dt / 0.85, 0, 1));
          const keikaiU = U.clamp((t - 97.60) / 4.40, 0, 1);

          if (dt < 0.24) {
            const su = 1.0 - dt / 0.24;
            splitCut = [Math.PI * 0.5, 0.028 * su, 1.35 * su, 0];
            splitColor = [0.94, 0.98, 1.0];
          }

          const hoverY = 18 + Math.sin(t * 1.9) * 3.5 + keikaiU * 18;
          heroX = U.lerp(-14, -18, diveU);
          heroY = U.lerp(8, hoverY + 4, diveU);
          heroZ = -172;
          heroTex = 'hero_kneel_0';
          heroRotZ = U.lerp(-0.12, -0.04, diveU);
          heroGlow = 1.55 + keikaiU * 1.4;
          heroLightColor = [0.92, 0.97, 1.0];

          const nariX = 18;
          const nariY = U.lerp(175, hoverY - 4, diveU);
          const nariZ = U.lerp(-235, -178, diveU);
          sprites.push({
            tex: 'nariha_full',
            x: nariX, y: nariY, z: nariZ, w: 114, h: 122,
            billboard: true, alpha: U.clamp(dt / 0.14, 0, 1),
            tint: [1.04, 1.04, 1.06], rimAmt: 0.92, rimColor: [0.96, 0.99, 1.0],
            emissive: 0.32 + keikaiU * 0.42, ignoreFog: 0.72,
          });
          sprites.push({
            tex: 'sword_tenhime',
            x: heroX - 18, y: heroY + 8, z: heroZ + 6, w: 28, h: 38, rotZ: -0.68,
            billboard: true, alpha: 0.92, tint: [0.96, 1.0, 1.06],
            rimAmt: 0.78, rimColor: [0.46, 0.95, 1.0], emissive: 0.48, ignoreFog: 0.70,
          });

          const riftStay = 1.0 - U.smoothstep(98.0, 101.0, t) * 0.32;
          fx3d.push({
            type: 'rift', x0: 0, y0: 540, z0: -225, x1: 0, y1: -30, z1: -225,
            width: U.lerp(115, 68, U.clamp(dt / 1.8, 0, 1)) + keikaiU * 95,
            sweep: [0, 1], color: [0.96, 0.99, 1.0], alpha: 0.96 * riftStay, emissive: 1.85, param: t * 6.5,
          });
          fx3d.push({
            type: 'godray', x0: 0, y0: 520, z0: -210, x1: 0, y1: -10, z1: -172,
            width: 220 + keikaiU * 260, color: [0.92, 0.97, 1.0], alpha: 0.52 + keikaiU * 0.38, emissive: 1.45, param: t * 2.0,
          });
          if (dt < 1.95) {
            const su = dt / 1.95;
            fx3d.push({
              type: 'shock', x: 0, y: hoverY + 8, z: -176, radius: 52 + U.easeOutExpo(su) * 410,
              color: [0.95, 0.98, 1.0], alpha: (1 - su) * 0.95, emissive: 1.68,
            });
          }

          const arrayR = 92 + keikaiU * 265;
          fx3d.push({ type: 'ring', x: 2, y: hoverY - 8, z: -174, radius: arrayR, param: t * 3.2, color: [0.95, 0.99, 1.0], alpha: 0.92, emissive: 1.55 });
          fx3d.push({ type: 'ring', x: 2, y: hoverY, z: -174, radius: arrayR * 0.68, param: -t * 4.4, color: [1.0, 0.92, 0.72], alpha: 0.82, emissive: 1.48 });
          fx3d.push({
            type: 'helix', mode: 0, x: 2, z: -174, y0: hoverY - 18, y1: hoverY + 210 + keikaiU * 220,
            r0: 88 + keikaiU * 55, r1: 58 + keikaiU * 140, turns: 3.2, spin: 3.4,
            width: 14 + keikaiU * 14, widthEnd: 5, color: [0.94, 0.98, 1.0], alpha: 0.88, emissive: 1.52, segs: 84,
          });
          fx3d.push({
            type: 'helix', mode: 0, x: 2, z: -174, y0: hoverY - 8, y1: hoverY + 190 + keikaiU * 240,
            r0: 100 + keikaiU * 70, r1: 72 + keikaiU * 160, turns: 2.8, phase: Math.PI, spin: -2.8,
            width: 12 + keikaiU * 12, widthEnd: 4, color: [1.0, 0.90, 0.66], alpha: 0.78, emissive: 1.45, segs: 84,
          });

          if (t >= 98.75) {
            const ku = U.clamp((t - 98.75) / 2.80, 0, 1);
            fx3d.push({
              type: 'beam', x0: 2, y0: -40, z0: -174, x1: 2, y1: 660, z1: -174,
              width: 115 + U.easeInQuad(ku) * 380, color: [0.98, 0.99, 1.0], alpha: 0.88, emissive: 1.88,
            });
            fx3d.push({
              type: 'shock', x: 2, y: hoverY + 14, z: -174, radius: 60 + U.easeOutExpo(ku) * 540,
              color: [0.96, 0.99, 1.0], alpha: (1 - ku * 0.45) * 0.95, emissive: 1.75,
            });
          }

          for (let di = 0; di < 8; di++) {
            const s = 6740 + di * 5.9;
            const ang = (di / 8) * Math.PI * 2 + dt * 0.25;
            const rad = 195 + dt * 28 + U.hash(s) * 90;
            pieces.push({
              mesh: 'plank', tex: '_floor', mode: 0,
              x: Math.cos(ang) * rad, y: hoverY + (U.hash(s + 1) - 0.5) * 140 - dt * 16, z: -174 + Math.sin(ang) * rad,
              rx: dt * 1.4 + s, ry: s, rz: dt * 1.8, sx: 22, sy: 6, sz: 56,
            });
          }

          const orbitU = U.easeInOutSine(U.clamp((t - 92.60) / 9.40, 0, 1));
          camX = U.lerp(-58, 56, orbitU);
          camY = U.lerp(48, 82, orbitU);
          camZ = U.lerp(-30, -4, orbitU);
          tx = 0; ty = U.lerp(52, 66, orbitU); tz = -174;
          fov = U.lerp(48, 52, orbitU);

          clashLight = [2, hoverY + 65, -174, 2.2 + keikaiU * 1.5];
          clashColor = [0.96, 0.99, 1.0];
          flashLight = [0.42 + keikaiU * 0.55, 0.46 + keikaiU * 0.55, 0.54 + keikaiU * 0.55];
          bloomAmt = 0.78 + keikaiU * 0.26;
          exposure = 1.06 + keikaiU * 0.14;
          desat = 0.0;
          vignette = Math.max(0.12, 0.42 * (1 - keikaiU));

          pushVoidMotes(extraParticles, t, 2, -174, 115, 420, 420, 320, [0.96, 0.99, 1.0], [1.0, 0.92, 0.68], 0.85, 6760);

          if (t >= 100.15) {
            const wa = U.easeInOutCubic(U.clamp((t - 100.15) / 2.45, 0, 1));
            endingCard = { alpha: 1.0, warpAlpha: wa, onsenAlpha: 0, titleAlpha: 0 };
          }
        }
      }

      // ===================== 统一主角注入 =====================
      if (showHero) {
        sprites.push({
          tex: heroTex, x: heroX, y: heroY, z: heroZ, w: heroW, h: heroH,
          scaleX: heroSX, scaleY: heroSY, rotZ: heroRotZ, flipX: heroFlipX,
          billboard: true, alpha: 1.0,
          tint: [0.96, 0.99, 1.04], rimAmt: 0.72, rimColor: heroLightColor,
          emissive: 0.10 + heroGlow * 0.10, ignoreFog: t >= 38.80 ? 0.55 : 0.25,
        });
        if (!collapse.hideFloor) {
          extraShadows.push([heroX, heroZ, 32, 0.58]);
        }
      }

      return {
        t,
        sceneMode: 'shrine',
        collapse,
        cam: { x: camX, y: camY, z: camZ, tx, ty, tz, fov: fov + imp.fovKick, roll },
        shakeWorldX: imp.sx,
        shakeWorldY: imp.sy,
        doorOpen,
        hero: { x: heroX, y: heroY, z: heroZ },
        heroGlow,
        heroLightColor,
        deity: { x: 0, y: 10, z: deityPosZ },
        deityLight: deityLightVal,
        deityColor: deityColorVal,
        flashLight,
        clashLight,
        clashColor,
        domainReveal,
        fogDensity,
        fogFrontZ,
        fogPink,
        volFogPink,
        fogColorA,
        fogColorB,
        fogHeightScale: 1.0,
        sprites,
        fx3d,
        extraParticles,
        extraShadows,
        actTitleAlpha: 0,
        battleUI: { alpha: 0, cinemaHide: true },
        heroPov,
        bossPov: null,
        dawnWash,
        endingCard,
        dramaCutin: null,
        skillBanner: null,
        floatTexts: [],
        letterbox: 0.0,
        post: {
          t,
          bloomAmt,
          chroma,
          flash,
          flashColor,
          invert: imp.invert,
          invertTint: [0.96, 0.96, 1.0],
          vignette,
          heartPulse,
          letterbox: 0.0,
          fade,
          exposure,
          desat,
          keepGold: 0,
          splitCut,
          splitColor,
          radialZoom,
          whipBlur: [0, 0],
          impactFx: [0, 0, 0, 0],
          impactCol: [0.9, 0.96, 1.0],
        },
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
