// src/tl_act5.js — 第五幕 V7.0 终极打磨版《零切歌全程雪華繚乱 · 连续轨双影乱舞 · 慢镜破炮与终局斩神》（192.00s · 3分12秒 · 真16:9 · 0伤害数字）
// V7.0 核心打磨升级：
//   1. 【单条无间断《雪華繚乱》零切歌精准卡拍】：0.00-8.30s 延续第四幕尾 wen_kamuy.mp3；
//      8.32s 青金神域爆种炸开瞬间，单条完整不间断的 snow_blooms_ext.mp3 (off=24.30s, dur=182.08s) 一路贯通至破晓淡出！
//      全曲零切歌、零跳段、零突兀静音重启——161.62s 刚好落入原曲天然吸气低谷 (177.60s)，162.32s 终极一闪劈炮以 0.00s 误差自然撞上第四副歌 178.30s (-7.58dB) 巅峰爆发！
//   2. 【前半段（0–96s）全面 Sakuga 重铸，彻底消灭旧版硬伤】：
//      - 消灭静帧瞬移：S5-03 七连旋风斩与 S5-06 双影 12 连乱舞全部改由连续平滑 3D 贝塞尔飞行轨驱动，全程拖拽青/金双色 3D 连续剑气光带与多帧残影；
//      - 消灭 Hero POV 糊白盲屏：六连血矛极限弹反与九重真雷导剑全部改用 45° 过肩/低仰动感环拍，人物完整不裁脚、火花锐利绝不糊白；
//      - 消灭前半段空档站桩：开场即侧闪斩断先头触手，雷阵中高速疾跑闪避落雷，万念侵蚀改用真 3D 螺旋血链物理缠绕，业叶/凌华羁绊左右错位零重叠构图！
//   3. 【原汁原味保留广受好评的后半段（96–192s）】：极寒冰潮×狛犬白蛇→双边蓄力对波超新星炸开拉距→金焰融刀→12秒慢镜巨炮→无缝一闪劈炮斩神！
(function () {
  const MV = (window.MV = window.MV || {});
  const U = MV.U;

  // ===================== 0. Sakuga 运动动力学与连击辅助 =====================
  function burstU(dt, dur, k) {
    if (dt <= 0) return 0;
    if (dt >= dur) return 1;
    const x = dt / dur;
    const kk = k || 6.8;
    return (1 - Math.exp(-kk * x)) / (1 - Math.exp(-kk));
  }

  function evalCurve(t, pts) {
    if (t <= pts[0][0]) return pts[0][1];
    for (let i = 0; i < pts.length - 1; i++) {
      if (t <= pts[i + 1][0]) {
        const u = U.clamp((t - pts[i][0]) / Math.max(0.001, pts[i + 1][0] - pts[i][0]), 0, 1);
        return U.lerp(pts[i][1], pts[i + 1][1], U.easeInOutCubic(u));
      }
    }
    return pts[pts.length - 1][1];
  }

  function pushContinuousSparks(extraParticles, at, cx, cy, cz, count, spread, riseSpeed, colA, colB, seed) {
    for (let i = 0; i < count; i++) {
      const s = seed + i * 5.71;
      const period = 0.72 + U.hash(s) * 0.85;
      const phase = ((at + U.hash(s + 1.1) * period) % period) / period;
      const ang = U.hash(s + 2.3) * Math.PI * 2 + phase * 1.8;
      const r = spread * (0.16 + 0.84 * phase);
      const px = cx + Math.cos(ang) * r;
      const py = Math.max(4, cy + phase * riseSpeed);
      const pz = cz + Math.sin(ang) * r * 0.72;
      const a = Math.sin(phase * Math.PI) * 0.90;
      const c = i % 3 === 0 ? colB : colA;
      extraParticles.push([px, py, pz, c[0], c[1], c[2], a, 2.4 + U.hash(s + 3.7) * 3.0]);
    }
  }

  function pushSparkBurst(extraParticles, at, t0, dur, cx, cy, cz, count, speed, colA, colB, seed) {
    const dt = at - t0;
    if (dt < 0 || dt > dur) return;
    const u = dt / dur;
    const fade = (1 - u * u) * 0.96;
    for (let i = 0; i < count; i++) {
      const s = seed + i * 4.37;
      const theta = U.hash(s) * Math.PI * 2;
      const phi = (U.hash(s + 1.3) - 0.20) * Math.PI;
      const spd = speed * (0.45 + 0.85 * U.hash(s + 2.7));
      const vx = Math.cos(theta) * Math.cos(phi) * spd;
      const vy = Math.sin(phi) * spd + 85;
      const vz = Math.sin(theta) * Math.cos(phi) * spd * 0.72;
      const eff = dt + 0.015;
      const px = cx + vx * eff;
      const py = Math.max(3, cy + vy * eff - 220 * eff * eff);
      const pz = cz + vz * eff;
      const c = i % 3 === 0 ? colB : colA;
      extraParticles.push([px, py, pz, c[0], c[1], c[2], fade, 2.8 + U.hash(s + 3.9) * 3.8]);
    }
  }

  function pushSmokeBurst(sprites, at, t0, dur, cx, cz, count, spread, maxH, alphaScale, tint) {
    const dt = at - t0;
    if (dt < 0 || dt > dur) return;
    const u = dt / dur;
    const frame = Math.min(5, Math.floor(u * 6));
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + t0 * 1.7;
      const dist = spread * (0.18 + 0.82 * U.easeOutExpo(u));
      const sz = 24 + 34 * U.easeOutQuad(u);
      sprites.push({
        tex: 'smoke_' + frame,
        x: cx + Math.cos(ang) * dist,
        y: 2 + maxH * u * (0.35 + 0.65 * U.hash(i * 3.1 + t0)),
        z: cz + Math.sin(ang) * dist * 0.65,
        w: sz, h: sz, billboard: true, writeDepth: false,
        alpha: (1 - u * u) * alphaScale,
        tint: tint || [0.82, 0.92, 0.98], emissive: 0.08, ignoreFog: 0.30,
      });
    }
  }

  function pushRisingFeathers(fx3d, at, cx, cz, count, spreadX, spreadZ, minY, maxY, alphaScale, seed) {
    if (alphaScale <= 0.01) return;
    for (let i = 0; i < count; i++) {
      const s = seed + i * 6.13;
      const period = 3.2 + U.hash(s) * 3.6;
      const phase = ((at + U.hash(s + 1.1) * period) % period) / period;
      const bx = cx + (U.hash(s + 2.3) - 0.5) * spreadX;
      const bz = cz + (U.hash(s + 3.7) - 0.5) * spreadZ;
      const swayX = Math.sin(at * (1.2 + U.hash(s + 4.1) * 1.5) + s) * (24 + U.hash(s + 5.2) * 32);
      const y = U.lerp(minY, maxY, phase);
      const roll = Math.sin(at * (1.5 + U.hash(s + 6.3) * 1.8) + s) * 0.85 + (U.hash(s + 7.1) - 0.5) * 0.9;
      const a = Math.sin(phase * Math.PI) * alphaScale * (0.55 + 0.45 * U.hash(s + 8.3));
      const sz = 0.72 + U.hash(s + 9.2) * 0.85;
      fx3d.push({
        type: 'feather',
        x: bx + swayX, y, z: bz,
        w: 14 * sz, h: 36 * sz, roll,
        color: i % 3 === 0 ? [0.42, 0.96, 1.0] : [1.0, 0.78, 0.24],
        alpha: a, emissive: 1.18, param: s,
      });
    }
  }

  function pushAfterimages(sprites, tex, count, posFn, curU, stepU, w, h, flipX, rotZ, tint, baseAlpha) {
    for (let g = 1; g <= count; g++) {
      const gu = curU - g * stepU;
      if (gu < 0) continue;
      const p = posFn(gu);
      sprites.push({
        tex, x: p[0], y: p[1], z: p[2], w, h, flipX, rotZ,
        billboard: true, additive: true, writeDepth: false,
        alpha: baseAlpha * (1 - g / (count + 1)),
        tint, emissive: 0.65, ignoreFog: 0.55,
      });
    }
  }

  function pushTrailRibbon(fx3d, posFn, curU, tailSpan, segs, wHead, wTail, mode, color, alpha, emissive) {
    if (curU <= 0.01) return;
    const u0 = Math.max(0, curU - tailSpan);
    const pts = [];
    for (let k = 0; k <= segs; k++) {
      const f = k / segs;
      const p = posFn(U.lerp(u0, curU, f));
      pts.push([p[0], p[1], p[2], U.lerp(wTail, wHead, f)]);
    }
    fx3d.push({ type: 'ribbon', pts, mode: mode || 0, color, alpha, emissive, param: curU * 8 });
  }

  // ★ 黑墨描边高反差 Sakuga 瞬发刀光组件
  function pushSakugaSlash(fx3d, extraParticles, realT, tHit, opts) {
    const dt = realT - tHit;
    const dur = opts.dur || 0.20;
    if (dt < 0 || dt > dur) return;

    const sweepDur = opts.sweepDur || 0.042;
    const tailLag = opts.tailLag || 0.020;
    const head = burstU(dt, sweepDur, 8.2);
    const tail = dt <= tailLag ? 0.0 : U.clamp((dt - tailLag) / Math.max(0.04, dur - tailLag), 0, 1);
    const tailEased = Math.pow(tail, 1.35);

    const a = (1 - Math.pow(U.clamp(dt / dur, 0, 1), 2.1)) * (opts.alpha || 0.96);
    const emCore = 0.72 + 1.45 * Math.exp(-dt / 0.032);
    const emBlade = 0.62 + 1.15 * Math.exp(-dt / 0.028);
    const col = opts.color || [0.18, 0.90, 1.0];
    const col2 = opts.color2 || [1.0, 0.98, 0.92];

    if (opts.x0 !== undefined) {
      fx3d.push({
        type: 'rift',
        x0: opts.x0, y0: opts.y0, z0: opts.z0,
        x1: opts.x1, y1: opts.y1, z1: opts.z1,
        width: (opts.riftW || 46) * (1.22 - 0.34 * head) * (1 - tailEased * 0.45),
        sweep: [tailEased, head],
        color: col, alpha: a,
        emissive: emCore, param: opts.seed || tHit * 7.3,
      });
    }

    if (opts.slashW) {
      const cx = opts.cx !== undefined ? opts.cx : ((opts.x0 + opts.x1) * 0.5);
      const cy = opts.cy !== undefined ? opts.cy : ((opts.y0 + opts.y1) * 0.5);
      const cz = opts.cz !== undefined ? opts.cz : ((opts.z0 + opts.z1) * 0.5);
      fx3d.push({
        type: 'slash', x: cx, y: cy, z: cz,
        w: opts.slashW * (0.94 + 0.14 * head), h: (opts.slashH || 78) * (1 - tailEased * 0.35),
        tilt: opts.tilt || 0, rotY: opts.rotY || 0, billboard: opts.billboard !== false,
        blend: 'alpha', inkEdge: true,
        sweep: [tailEased, head], color: col, alpha: a * 0.96, emissive: Math.min(1.18, emBlade * 0.78), param: (opts.seed || tHit) * 3.1,
      });
      if (dt < 0.055) {
        const coreFade = Math.exp(-dt / 0.024);
        fx3d.push({
          type: 'slash', x: cx, y: cy, z: cz + 4,
          w: opts.slashW * 0.84, h: (opts.slashH || 78) * 0.22,
          tilt: opts.tilt || 0, rotY: opts.rotY || 0, billboard: opts.billboard !== false,
          sweep: [tailEased, head], color: col2, alpha: a * coreFade * 0.85, emissive: 1.35 * coreFade, param: (opts.seed || tHit) * 5.7,
        });
      }
    }

    if (opts.hitStar && dt < 0.085) {
      const hx = opts.hitX !== undefined ? opts.hitX : ((opts.x0 + opts.x1) * 0.5);
      const hy = opts.hitY !== undefined ? opts.hitY : ((opts.y0 + opts.y1) * 0.5);
      const hz = opts.hitZ !== undefined ? opts.hitZ : ((opts.z0 + opts.z1) * 0.5);
      const su = dt / 0.085;
      fx3d.push({
        type: 'star', x: hx, y: hy, z: hz + 12,
        radius: (opts.hitStar === true ? 78 : opts.hitStar) * (0.45 + 0.85 * burstU(dt, 0.038, 7.0)),
        param: (opts.tilt || 0) + su * 0.45, color: col2,
        alpha: (1 - su * su) * 0.95, emissive: 1.25 * (1 - su),
      });
    }

    if (opts.cone && dt < (opts.coneDur || 0.19)) {
      const cu = dt / (opts.coneDur || 0.19);
      const cA = (1 - cu * cu) * 0.84;
      const hx = opts.hitX !== undefined ? opts.hitX : ((opts.x0 + opts.x1) * 0.5);
      const hy = opts.hitY !== undefined ? opts.hitY : ((opts.y0 + opts.y1) * 0.5);
      const hz = opts.hitZ !== undefined ? opts.hitZ : ((opts.z0 + opts.z1) * 0.5);
      const cLen = (opts.coneLen || 280) * (0.45 + 0.78 * burstU(dt, 0.075, 7.5));
      const cDir = opts.coneDir || [0, 0.10, -1.0];
      fx3d.push({
        type: 'cone',
        x0: hx, y0: hy, z0: hz,
        x1: hx + cDir[0] * cLen, y1: hy + cDir[1] * cLen, z1: hz + cDir[2] * cLen,
        width: (opts.coneW || 165) * (0.65 + 0.50 * cu),
        param: U.easeOutQuad(cu), color: col, alpha: cA, emissive: 0.78 + 0.65 * (1 - cu),
      });
      fx3d.push({
        type: 'debris', x: hx, y: hy, z: hz + 8,
        radius: 135,
        color: col, alpha: (1 - cu * 0.85) * 0.92,
        emissive: 0.45, param: cu, sweep: [cu, (opts.seed || tHit) * 11.3],
      });
    }

    if (opts.ring && dt < 0.42) {
      const ru = dt / 0.42;
      const hx = opts.hitX !== undefined ? opts.hitX : ((opts.x0 + opts.x1) * 0.5);
      const hy = opts.hitY !== undefined ? opts.hitY : ((opts.y0 + opts.y1) * 0.5);
      const hz = opts.hitZ !== undefined ? opts.hitZ : ((opts.z0 + opts.z1) * 0.5);
      fx3d.push({
        type: 'impactring', x: hx, y: hy, z: hz + 10,
        radius: 36 + burstU(dt, 0.34, 6.2) * (opts.ringRad || 220),
        tiltX: 1.48, tiltZ: opts.tilt || 0, param: dt * 5,
        color: col, alpha: (1 - ru * ru) * 0.90, emissive: 1.35,
      });
    }

    if (opts.sparks) {
      const hx = opts.hitX !== undefined ? opts.hitX : ((opts.x0 + opts.x1) * 0.5);
      const hy = opts.hitY !== undefined ? opts.hitY : ((opts.y0 + opts.y1) * 0.5);
      const hz = opts.hitZ !== undefined ? opts.hitZ : ((opts.z0 + opts.z1) * 0.5);
      pushSparkBurst(extraParticles, realT, tHit, opts.sparkDur || 0.45, hx, hy, hz, opts.sparks, opts.sparkSpeed || 440, col, col2, (opts.seed || tHit) * 19.3);
    }
  }

  // ===================== 1. 四层立体纵深巨神（防穿柱防沉地！） =====================
  function pushDeityAct5(sprites, fx3d, extraParticles, at, realT, opts) {
    const dissolve = U.clamp(opts.dissolve || 0, 0, 1);
    if (dissolve >= 0.995) return;
    const rage = U.clamp(opts.rage || 0, 0, 1);
    const frozen = !!opts.frozen;
    const dFrame = Math.floor(at * (1.7 + rage * 1.4)) % 3;
    const x = (opts.x || 0) + (opts.recoilX || 0) + (opts.tremble ? Math.sin(realT * 52.0 * Math.PI * 2) * opts.tremble : 0);
    const z = (opts.z === undefined ? -735 : opts.z) + (opts.recoilZ || 0);
    const scMul = 1.08;
    const sx = (opts.scaleX || 1.0) * scMul;
    const sy = (opts.scaleY || 1.0) * scMul;
    const rotZ = (opts.rotZ || 0) + (opts.recoilRotZ || 0);
    const hitFlash = opts.hitFlash || 0;
    const scorch = opts.scorch || 0;
    const rightWingBurn = U.clamp(opts.rightWingBurn || 0, 0, 1);
    const splitU = U.clamp(opts.splitProgress || 0, 0, 1);
    const light = opts.light || 2.25;
    const baseW = 517 * sx;
    const baseH = 566 * sy;
    const hover = frozen ? 0 : Math.sin(at * (2.2 + rage * 1.1)) * 6.0;
    const y = Math.max(0, (opts.y === undefined ? 10 : opts.y) + (opts.recoilY || 0) + hover
      + (opts.tremble ? Math.cos(realT * 46.0 * Math.PI * 2) * opts.tremble * 0.28 : 0));

    const alphaFade = 1.0 - U.easeInQuad(dissolve);
    const ragePulse = rage * (0.55 + 0.45 * Math.sin(at * 9.5));
    const baseTint = [
      0.98 + hitFlash * 0.40 + scorch * 0.30 + ragePulse * 0.24 - dissolve * 0.14,
      0.66 + hitFlash * 0.44 - scorch * 0.18 - ragePulse * 0.18 + dissolve * 0.48,
      0.74 + hitFlash * 0.46 - scorch * 0.28 - ragePulse * 0.14 + dissolve * 0.56,
    ];

    const wingSpread = (opts.wingSpread || 0) + rage * 0.16 + (opts.wingJolt || 0);
    const wingSway = frozen ? 0 : (Math.sin(at * (2.3 + rage)) * 14 + wingSpread * 20);
    const wingRot = frozen ? 0 : (Math.sin(at * 2.0) * 0.042 + wingSpread * 0.11);

    const splitEase = U.easeOutCubic(splitU);
    const splitDX = splitEase * 108;
    const splitDY = splitEase * 48;
    const splitRotL = -splitEase * 0.14;
    const splitRotR = splitEase * 0.17;
    const rimColMain = dissolve > 0.08
      ? [0.45, 0.96, 1.0]
      : (hitFlash > 0.25 ? [0.58, 0.96, 1.0] : (scorch > 0.2 ? [1.0, 0.58, 0.18] : [1.0, 0.14 + rage * 0.06, 0.36]));

    // 双翼严守大殿朱红巨柱 (±620) 内侧，绝不穿柱且绝不沉地！
    const rBurnAlpha = (1.0 - rightWingBurn * 0.58) * alphaFade;
    if (rBurnAlpha > 0.02) {
      sprites.push({
        tex: 'deity_p2_wing_r',
        x: x + (222 + wingSpread * 24) * sx + splitDX * 0.85,
        y: Math.max(6, y + 26 + wingSway - splitDY * 0.30 - rightWingBurn * 20),
        z: z - 72,
        w: 356 * sx * (1.0 - rightWingBurn * 0.25),
        h: 510 * sy * (1.0 - rightWingBurn * 0.32),
        rotZ: rotZ + wingRot + splitRotR + rightWingBurn * 0.24,
        billboard: false, softYaw: 0.62, alpha: 0.96 * rBurnAlpha,
        tint: [
          (0.96 + hitFlash * 0.34 + ragePulse * 0.18) * (1.0 - rightWingBurn * 0.68),
          (0.62 + hitFlash * 0.36 - ragePulse * 0.18) * (1.0 - rightWingBurn * 0.80),
          (0.72 + hitFlash * 0.36 - ragePulse * 0.16) * (1.0 - rightWingBurn * 0.82),
        ],
        rimAmt: 0.52 + scorch * 0.42 + rightWingBurn * 0.48 + dissolve * 0.62,
        rimColor: rightWingBurn > 0.25 && dissolve < 0.1 ? [1.0, 0.42, 0.08] : rimColMain,
        emissive: hitFlash * 0.24 + rightWingBurn * 0.24 + dissolve * 0.72, ignoreFog: 0.22,
      });
    }

    sprites.push({
      tex: 'deity_p2_wing_l',
      x: x - (222 + wingSpread * 24) * sx - splitDX * 0.85,
      y: y + 18 - wingSway + splitDY * 0.82,
      z: z - 72,
      w: 356 * sx, h: 510 * sy,
      rotZ: rotZ - wingRot + splitRotL,
      billboard: false, softYaw: 0.62, alpha: 0.96 * alphaFade,
      tint: [0.96 + hitFlash * 0.34 + ragePulse * 0.20, 0.62 + hitFlash * 0.36 - ragePulse * 0.18, 0.72 + hitFlash * 0.36 - ragePulse * 0.16],
      rimAmt: 0.52 + scorch * 0.42 + rage * 0.32 + dissolve * 0.62,
      rimColor: rimColMain,
      emissive: hitFlash * 0.24 + ragePulse * 0.16 + dissolve * 0.72, ignoreFog: 0.22,
    });

    if (splitU > 0.004) {
      const halfW = baseW * 0.5;
      sprites.push({
        tex: 'deity_back_' + dFrame, uvRect: [0, 0, 0.5, 1],
        x: x - halfW * 0.5 - splitDX, y: y + splitDY, z: z - 34,
        w: halfW, h: baseH, rotZ: rotZ + splitRotL, billboard: false, softYaw: 0.72, alpha: 0.95 * alphaFade,
        tint: [baseTint[0] * 0.80, baseTint[1] * 0.80, baseTint[2] * 0.86],
        rimAmt: 0.92, rimColor: [0.42, 0.96, 1.0], emissive: 0.34 + dissolve * 0.75, ignoreFog: 0.30,
      });
      sprites.push({
        tex: 'deity_core_' + dFrame, uvRect: [0, 0, 0.5, 1],
        x: x - halfW * 0.5 - splitDX, y: y + splitDY, z,
        w: halfW, h: baseH, rotZ: rotZ + splitRotL, billboard: false, softYaw: 0.72, depthThick: 22, alpha: 0.98 * alphaFade,
        tint: baseTint, rimAmt: 0.98, rimColor: [0.55, 0.98, 1.0], emissive: 0.38 + dissolve * 0.82, ignoreFog: 0.34,
      });
      sprites.push({
        tex: 'deity_back_' + dFrame, uvRect: [0.5, 0, 1.0, 1],
        x: x + halfW * 0.5 + splitDX, y: Math.max(4, y + 6 - splitDY * 0.12), z: z - 34,
        w: halfW, h: baseH, rotZ: rotZ + splitRotR, billboard: false, softYaw: 0.72, alpha: 0.95 * alphaFade,
        tint: [baseTint[0] * 0.80, baseTint[1] * 0.80, baseTint[2] * 0.86],
        rimAmt: 0.92, rimColor: [1.0, 0.82, 0.32], emissive: 0.34 + dissolve * 0.75, ignoreFog: 0.30,
      });
      sprites.push({
        tex: 'deity_core_' + dFrame, uvRect: [0.5, 0, 1.0, 1],
        x: x + halfW * 0.5 + splitDX, y: Math.max(4, y + 6 - splitDY * 0.12), z,
        w: halfW, h: baseH, rotZ: rotZ + splitRotR, billboard: false, softYaw: 0.72, depthThick: 22, alpha: 0.98 * alphaFade,
        tint: baseTint, rimAmt: 0.98, rimColor: [1.0, 0.86, 0.36], emissive: 0.38 + dissolve * 0.82, ignoreFog: 0.34,
      });
      if (fx3d) {
        fx3d.push({
          type: 'rift', x0: x - 56, y0: y - 10, z0: z + 26, x1: x + 60, y1: y + baseH + 40, z1: z + 26,
          width: 48 + splitEase * 96, color: [0.35, 0.96, 1.0], alpha: alphaFade * 0.92, emissive: 1.25, param: at * 5,
        });
      }
      if (extraParticles) {
        pushContinuousSparks(extraParticles, at, x, y + baseH * 0.42, z + 18, 95, 220 + splitDX, 280, [0.36, 0.96, 1.0], [1.0, 0.84, 0.32], 5950);
      }
    } else {
      sprites.push({
        tex: 'deity_back_' + dFrame, x, y: y + (frozen ? 0 : Math.sin(at * 1.8 + 1.2) * 4.0), z: z - 34,
        w: baseW, h: baseH, rotZ, billboard: false, softYaw: 0.72, alpha: 0.95 * alphaFade,
        tint: [baseTint[0] * 0.78, baseTint[1] * 0.76, baseTint[2] * 0.82],
        rimAmt: 0.38 + scorch * 0.42 + hitFlash * 0.52 + rage * 0.34,
        rimColor: rimColMain,
        emissive: hitFlash * 0.24 + scorch * 0.16 + ragePulse * 0.16, ignoreFog: 0.20,
      });
      sprites.push({
        tex: 'deity_core_' + dFrame, x, y, z, w: baseW, h: baseH, rotZ,
        billboard: false, softYaw: 0.72, depthThick: 22, alpha: 0.98 * alphaFade, tint: baseTint,
        rimAmt: 0.52 + scorch * 0.45 + hitFlash * 0.62 + rage * 0.42,
        rimColor: rimColMain,
        emissive: hitFlash * 0.36 + scorch * 0.20 + ragePulse * 0.22, ignoreFog: 0.26,
      });
      const eyeP = 0.78 + 0.22 * Math.sin(at * (5.5 + rage * 5.0));
      sprites.push({
        tex: 'deity_p2_emi_' + dFrame, x, y, z: z + 12, w: baseW, h: baseH, rotZ,
        billboard: false, softYaw: 0.72, additive: true, writeDepth: false,
        alpha: U.clamp(light * (0.30 + rage * 0.14) * eyeP * alphaFade, 0.14, 0.82),
        tint: [1.0, 0.16 - rage * 0.06, 0.36 - rage * 0.10], emissive: 1.24 + rage * 0.28, ignoreFog: 0.68,
      });
    }

    if (rightWingBurn > 0.25 && dissolve < 0.7 && extraParticles) {
      pushContinuousSparks(extraParticles, at, x + 215, y + 180, z - 10, 26, 90, -80, [1.0, 0.44, 0.10], [0.95, 0.18, 0.08], 5570);
    }
  }

  // ===================== 2. 真 3D 妖神肉质血口吞噬触手 =====================
  function pushDeityTentacle(fx3d, sprites, at, opts) {
    const prog = U.clamp(opts.progress === undefined ? 1.0 : opts.progress, 0.02, 1.0);
    const segs = opts.segs || 24;
    const x0 = opts.x0, y0 = opts.y0, z0 = opts.z0;
    const x1 = opts.x1, y1 = opts.y1, z1 = opts.z1;
    const w0 = opts.w0 || 40;
    const w1 = opts.w1 || 16;
    const seed = opts.seed || 1.3;
    const ampX = opts.ampX === undefined ? 32 : opts.ampX;
    const ampY = opts.ampY === undefined ? 20 : opts.ampY;
    const archY = opts.archY === undefined ? 44 : opts.archY;
    const spd = opts.speed === undefined ? 5.2 : opts.speed;
    const scorch = U.clamp(opts.scorch || 0, 0, 1);
    const alpha = opts.alpha === undefined ? 0.98 : opts.alpha;

    const pts = [];
    let tipX = x0, tipY = y0, tipZ = z0;
    for (let k = 0; k <= segs; k++) {
      const s = (k / segs) * prog;
      const env = Math.sin(Math.min(1, s / Math.max(0.05, prog)) * Math.PI);
      const wiggleX = Math.sin(s * 7.8 - at * spd + seed) * ampX * env;
      const wiggleY = Math.cos(s * 6.2 - at * (spd * 0.85) + seed * 1.7) * ampY * env + Math.sin(s * Math.PI) * archY;
      const px = U.lerp(x0, x1, s) + wiggleX;
      const py = Math.max(8, U.lerp(y0, y1, s) + wiggleY);
      const pz = U.lerp(z0, z1, s);
      const pulse = 1.0 + 0.12 * Math.sin(s * 18.0 - at * 6.5 + seed);
      const hw = U.lerp(w0, w1, Math.pow(s, 0.78)) * 0.5 * pulse;
      pts.push([px, py, pz, hw]);
      tipX = px; tipY = py; tipZ = pz;
    }

    fx3d.push({
      type: 'ribbon', pts, mode: 4, blend: 'alpha',
      color: opts.color || [0.86, 0.62, 0.74],
      alpha, emissive: 0.76 + scorch * 0.72, param: scorch,
    });

    if (opts.hasMaw && prog > 0.25 && !opts.severed) {
      const mawSc = opts.mawSize || 88;
      const bitePulse = 1.0 + 0.08 * Math.sin(at * 11.0 + seed);
      const prev = pts[Math.max(0, pts.length - 3)];
      const dx = tipX - prev[0], dy = tipY - prev[1], dz = tipZ - prev[2];
      const dl = Math.hypot(dx, dy, dz) || 1;
      sprites.push({
        tex: 'serpent_maw', flipX: !!opts.flipMaw,
        x: tipX + (dx / dl) * 14,
        y: Math.max(4, tipY + (dy / dl) * 14 - mawSc * 0.46),
        z: tipZ + (dz / dl) * 14 + 5,
        w: mawSc * 1.04 * bitePulse, h: mawSc * bitePulse,
        rotZ: (opts.mawRot || 0.25) + Math.sin(at * 7.5 + seed) * 0.09,
        billboard: true, alpha: alpha * U.smoothstep(0.25, 0.45, prog),
        tint: [0.95 - scorch * 0.45, 0.72 - scorch * 0.45, 0.82 - scorch * 0.55],
        rimAmt: 0.58 + scorch * 0.55,
        rimColor: scorch > 0.2 ? [0.38, 0.94, 1.0] : [0.95, 0.14, 0.42],
        emissive: scorch * 0.55, ignoreFog: 0.45,
      });
    }
    return { tipX, tipY, tipZ };
  }

  // ===================== 3. 青金双焰「金焰现影」残影绘制 =====================
  function pushGoldShadow(sprites, extraParticles, at, opts) {
    if (!opts || opts.alpha <= 0.01) return;
    const x = opts.x, y = opts.y || 0, z = opts.z;
    const w = opts.w || 92, h = opts.h || 84;
    const tex = opts.tex || 'hero_idle_0';
    const a = opts.alpha;
    sprites.push({
      tex, x, y, z, w, h,
      scaleX: opts.sx || 1.0, scaleY: opts.sy || 1.0, rotZ: opts.rotZ || 0, flipX: !!opts.flipX,
      billboard: true, alpha: a * 0.92,
      tint: [1.14, 0.96, 0.52],
      rimAmt: 0.96, rimColor: [1.0, 0.82, 0.24], emissive: 0.55, ignoreFog: 0.62,
    });
    if (extraParticles) {
      pushContinuousSparks(extraParticles, at, x, y + 32, z, 16, 42, 85, [1.0, 0.82, 0.24], [0.34, 0.94, 1.0], 5180);
    }
  }

  // ===================== 4. 第五幕 V7.0 终极打磨时间轴主构建器 (192.00s) =====================
  MV.buildAct5Timeline = function () {
    const D = 192.00;
    const TL = {
      duration: D,
      shots: [
        { id: 'S5-01', t0: 0.00,   t1: 7.50,   label: '恶神暴怒五触狂袭 × 侧闪先斩一触仍陷围困' },
        { id: 'S5-02', t0: 7.50,   t1: 19.50,  label: '8.32s 青金爆种无缝起燃《雪華繚乱》震触伤神 → 惊骇顿悟 × 唤金焰齐冲' },
        { id: 'S5-03', t0: 19.50,  t1: 36.00,  label: '连续 3D 弧线高速双影死斗：S 形穿阵 × 旋风七连斩 × 腾空青金兜割' },
        { id: 'S5-04', t0: 36.00,  t1: 51.00,  label: '45° 过肩六连魔血神矛极限弹反 × 踏矛凌空双影大十字破军！' },
        { id: 'S5-05', t0: 51.00,  t1: 66.00,  label: '九重真雷疾走大逃杀 × 45° 侧影接雷导刃 × 螺旋紫电返十倍奉还' },
        { id: 'S5-06', t0: 66.00,  t1: 96.00,  label: '暗红神链万念侵蚀 → 暖金羁绊破链 → 本体青金剑舞 × 影子炽金剑舞双倍奥义接力！' },
        { id: 'S5-07', t0: 96.00,  t1: 110.00, label: '极寒冰矛连劈 × 百丈潮津波 × 狛犬顶浪与白蛇锁神' },
        { id: 'S5-08', t0: 110.00, t1: 136.00, label: '双边蓄力 → 同时放出中轴对撞 → 角力推挤 → 超新星炸开拉开 630 尺距离！' },
        { id: 'S5-09', t0: 136.00, t1: 162.00, label: '焦翼巨神地脉蓄力 & 金焰深情融刀 → 龙脉巨炮射出 → 12 秒电影级慢镜头迫近！' },
        { id: 'S5-10', t0: 162.00, t1: 180.00, label: '青眸凝视无缝卡拍《雪華繚乱》第四副歌 → 一闪劈炮分流 → 三段跳切终极斩神！' },
        { id: 'S5-11', t0: 180.00, t1: 192.00, label: '破晓余韵胜利微笑 × 189.60s 地底闷震伏笔（留待第六幕）' },
      ],
      dialogues: [],
      sfx: [],
      music: [],
      shakes: [],
      ripples: [],
      dustBursts: [],
      tracks: {},
    };

    const addDlg = (t0, t1, speaker, face, lines, style) => {
      const isWhisper = style === 'whisper';
      const isGoldEcho = style === 'gold';
      const arr = Array.isArray(lines) ? lines : [lines];
      const prefix = (!isWhisper && !isGoldEcho && speaker) ? `${speaker}：「` : '';
      const suffix = (!isWhisper && !isGoldEcho && speaker) ? '」' : '';
      const color = isGoldEcho ? '#ffe8a8' : (isWhisper ? '#ffd6e6' : '#e6f8ff');
      const glow = isGoldEcho ? 'rgba(245, 178, 52, 0.92)' : (isWhisper ? 'rgba(220, 24, 92, 0.90)' : 'rgba(38, 185, 255, 0.85)');
      TL.dialogues.push({
        t0, t1, speaker: speaker || '', face: face || null, isBoss: isWhisper,
        text: prefix + arr.join('\n') + suffix,
        cps: 40,
        style: 'subtitle',
        yOffset: 128,
        color,
        glow,
      });
    };
    const addSfx = (t, key, vol, rate, maxDur) => {
      TL.sfx.push({ t, key, vol: vol === undefined ? 0.85 : vol, rate: rate || 1.0, maxDur: maxDur || 0 });
    };
    const addShake = (t0, amp, dur, freq) => {
      TL.shakes.push({ t0, amp, dur, freq: freq || 34 });
    };
    const addRipple = (t, x, z, speed, strength) => {
      TL.ripples.push({ t, x, z, speed: speed || 340, strength: strength || 1.0 });
    };
    const addDust = (t, count, zMin, zMax, strength, seed) => {
      TL.dustBursts.push({ t, count, zMin, zMax, strength, seed: seed || Math.floor(t * 100) });
    };

    // 贴脸真动作连击轨道求值器（告别隔空飘空气！每斩真切切入 Boss 本体前沿 z=-625..-675，带蓄势突进→挥斩顿点→绕侧弹离三拍节奏！）
    function evalComboStrike(t, hits, isShadow) {
      const n = hits.length;
      if (t <= hits[0].t) {
        const p = hits[0];
        return { pos: isShadow ? [p.sx, p.sy, p.sz] : [p.hx, p.hy, p.hz], phase: 'dash', flipX: false, rotZ: 0, idx: 0 };
      }
      const last = hits[n - 1];
      if (t >= last.t) {
        return { pos: isShadow ? [last.sx, last.sy, last.sz] : [last.hx, last.hy, last.hz], phase: 'idle', flipX: false, rotZ: 0, idx: n - 1 };
      }
      for (let i = 0; i < n - 1; i++) {
        const a = hits[i], b = hits[i + 1];
        if (t <= b.t) {
          const span = Math.max(0.05, b.t - a.t);
          const u = U.clamp((t - a.t) / span, 0, 1);
          const ax = isShadow ? a.sx : a.hx, ay = isShadow ? a.sy : a.hy, az = isShadow ? a.sz : a.hz;
          const bx = isShadow ? b.sx : b.hx, by = isShadow ? b.sy : b.hy, bz = isShadow ? b.sz : b.hz;
          // 节奏化速度曲线：前 22% 留出斩后收势滞留，中间急速冲刺贴脸，尾段准备下一斩！
          const e = u < 0.22 ? U.easeOutQuad(u / 0.22) * 0.14 : (0.14 + U.easeInOutCubic((u - 0.22) / 0.78) * 0.86);
          const arcSign = (i % 2 === 0 ? 1 : -1) * (isShadow ? -1 : 1);
          const cx = (ax + bx) * 0.5 + arcSign * 56;
          const cy = Math.max(18, (ay + by) * 0.5 + 32);
          // 弧顶略向前拉出立体穿插，落地精准切入 Boss 身前 z=-635..-672！
          const cz = (az + bz) * 0.5 + 48;
          const om = 1 - e;
          const px = om * om * ax + 2 * om * e * cx + e * e * bx;
          const py = Math.max(0, om * om * ay + 2 * om * e * cy + e * e * by);
          const pz = om * om * az + 2 * om * e * cz + e * e * bz;
          const vx = 2 * om * (cx - ax) + 2 * e * (bx - cx);
          const vy = 2 * om * (cy - ay) + 2 * e * (by - cy);
          const phase = u < 0.26 ? 'slash' : (u > 0.84 ? 'windup' : 'dash');
          const flipX = vx < -8;
          const rotZ = U.clamp((vy / Math.max(80, Math.abs(vx) + 120)) * (flipX ? 0.34 : -0.34), -0.30, 0.30);
          return { pos: [px, py, pz], phase, flipX, rotZ, idx: i };
        }
      }
      return { pos: isShadow ? [last.sx, last.sy, last.sz] : [last.hx, last.hy, last.hz], phase: 'idle', flipX: false, rotZ: 0, idx: n - 1 };
    }

    // S5-03 贴脸立体「旋风七连斩」轨迹表 (23.50s - 31.20s，真实杀入 Boss 躯干前沿 z=-625..-668！)
    const WHIRL_HITS = [
      { t: 23.50, hx: -115, hy: 34,  hz: -628, sx: 135,  sy: 52,  sz: -632, tilt: -0.34, col: [0.22, 0.94, 1.0],  w: 390, hitX: -75,  hitY: 85  },
      { t: 24.45, hx: 122,  hy: 82,  hz: -642, sx: -125, sy: 68,  sz: -638, tilt:  0.38, col: [1.0,  0.80, 0.22], w: 415, hitX: 82,   hitY: 125 },
      { t: 25.40, hx: -135, hy: 158, hz: -650, sx: 142,  sy: 132, sz: -648, tilt: -0.46, col: [0.26, 0.96, 1.0],  w: 440, hitX: -92,  hitY: 185 },
      { t: 26.35, hx: 132,  hy: 224, hz: -658, sx: -135, sy: 196, sz: -656, tilt:  0.48, col: [1.0,  0.76, 0.20], w: 460, hitX: 90,   hitY: 235 },
      { t: 27.30, hx: -118, hy: 185, hz: -652, sx: 118,  sy: 232, sz: -654, tilt: -0.32, col: [0.24, 0.96, 1.0],  w: 480, hitX: -65,  hitY: 205 },
      { t: 28.25, hx: 112,  hy: 128, hz: -645, sx: -112, sy: 155, sz: -648, tilt:  0.42, col: [1.0,  0.84, 0.24], w: 510, hitX: 65,   hitY: 158 },
      { t: 29.40, hx: -58,  hy: 198, hz: -662, sx: 68,   sy: 192, sz: -664, tilt: -0.52, col: [0.34, 0.98, 1.0],  w: 580, hitX: 0,    hitY: 215, heavy: true },
      { t: 31.20, hx: 64,   hy: 65,  hz: -555, sx: -86,  sy: 48,  sz: -565, tilt:  0.0,  col: [0.34, 0.98, 1.0],  w: 0,   hitX: 0,    hitY: 120, exit: true },
    ];

    // ★★★ S5-06 回忆完毕双发奥义接力：本体「青金天姬 · 剑舞」(81.30-87.30s) → 影子「炽金 · 焔剣仙舞」(87.85-94.30s) ★★★
    const ENBU_DIRS = {
      L: { x0: 235,  y0: 192, z0: -608, x1: -235, y1: 148, z1: -628, pose: 'L', w: 46, slashW: 385 },
      R: { x0: -235, y0: 142, z0: -608, x1: 235,  y1: 208, z1: -628, pose: 'B', w: 46, slashW: 385 },
      U: { x0: -48,  y0: 36,  z0: -612, x1: 42,   y1: 356, z1: -632, pose: 'U', w: 48, slashW: 370 },
      D: { x0: 52,   y0: 362, z0: -612, x1: -44,  y1: 38,  z1: -632, pose: 'D', w: 50, slashW: 375 },
    };
    function buildEnbuWaves(tStart, mirror) {
      const f = (d) => (!mirror ? d : (d === 'L' ? 'R' : (d === 'R' ? 'L' : (d === 'U' ? 'D' : 'U'))));
      return [
        // Stage 1: 单影四方舒展起舞 (4波 4刀)
        { t: tStart + 0.00, active: 0.25, dur: 0.26, stage: 1, dirs: [f('L')],                      boom: false },
        { t: tStart + 0.36, active: 0.23, dur: 0.24, stage: 1, dirs: [f('R')],                      boom: false },
        { t: tStart + 0.70, active: 0.22, dur: 0.23, stage: 1, dirs: [f('U')],                      boom: true  },
        { t: tStart + 1.02, active: 0.21, dur: 0.22, stage: 1, dirs: [f('D')],                      boom: false },
        // Stage 2: 双影提速斜纵交织 (3波 6刀)
        { t: tStart + 1.34, active: 0.18, dur: 0.20, stage: 2, dirs: [f('L'), f('U')],              boom: false },
        { t: tStart + 1.62, active: 0.17, dur: 0.19, stage: 2, dirs: [f('D'), f('R')],              boom: true  },
        { t: tStart + 1.90, active: 0.17, dur: 0.19, stage: 2, dirs: [f('L'), f('R')],              boom: true  },
        // Stage 3: 三重残影极速剑网狂飙 (7波 21刀!)
        { t: tStart + 2.18, active: 0.15, dur: 0.18, stage: 3, dirs: [f('L'), f('R'), f('U')],      boom: true  },
        { t: tStart + 2.42, active: 0.15, dur: 0.18, stage: 3, dirs: [f('L'), f('R'), f('D')],      boom: false },
        { t: tStart + 2.66, active: 0.14, dur: 0.17, stage: 4, dirs: [f('L'), f('R'), f('U')],      boom: true  },
        { t: tStart + 2.88, active: 0.14, dur: 0.17, stage: 4, dirs: [f('L'), f('R'), f('D')],      boom: true  },
        { t: tStart + 3.10, active: 0.14, dur: 0.17, stage: 4, dirs: [f('L'), f('R'), f('U')],      boom: false },
        { t: tStart + 3.32, active: 0.14, dur: 0.17, stage: 4, dirs: [f('L'), f('R'), f('D')],      boom: true  },
        { t: tStart + 3.54, active: 0.16, dur: 0.20, stage: 4, dirs: [f('L'), f('R'), f('U')],      boom: true  },
      ];
    }
    const ENBU_HERO_WAVES = buildEnbuWaves(81.30, false);   // 第一发：本体青金剑舞 (81.30 - 85.15s)
    const ENBU_SHADOW_WAVES = buildEnbuWaves(87.85, true);  // 第二发：影子炽金剑舞 (87.85 - 91.85s)

    // ===================== 1. 全新升级三级脉冲打击表 (IMPACTS / SPLIT_CUTS / DEITY_RECOILS) =====================
    const IMPACTS = [
      // S5-01 先斩一条先头触手
      { t0: 3.15,   dur: 0.045, tier: 1, fovKick: -2.8, rollKick: -0.028, tint: [0.30, 0.94, 1.0] },
      // S5-02 8.32s 青金爆种震触起燃《雪華繚乱》 + 9.90s 胸口半月重斩
      { t0: 8.32,   dur: 0.088, tier: 3, fovKick: -5.8, rollKick: 0.054,  tint: [0.32, 0.94, 1.0] },
      { t0: 9.90,   dur: 0.068, tier: 2, fovKick: -4.0, rollKick: -0.042, tint: [1.0, 0.82, 0.26] },
      // S5-03 连续旋风七连斩 + 32.70s 青金兜割
      { t0: 24.45,  dur: 0.030, tier: 1, fovKick: -2.0, rollKick: 0.024,  tint: [1.0, 0.80, 0.24] },
      { t0: 26.35,  dur: 0.036, tier: 1, fovKick: -2.6, rollKick: -0.028, tint: [0.28, 0.94, 1.0] },
      { t0: 28.25,  dur: 0.042, tier: 2, fovKick: -3.2, rollKick: 0.032,  tint: [1.0, 0.84, 0.28] },
      { t0: 29.40,  dur: 0.064, tier: 2, fovKick: -4.2, rollKick: -0.040, tint: [0.34, 0.96, 1.0] },
      { t0: 32.70,  dur: 0.092, tier: 3, fovKick: -5.8, rollKick: 0.050,  tint: [0.36, 0.96, 1.0] },
      // S5-04 六连血矛极限弹反 + 44.90s 踏矛双影X大十字斩！
      { t0: 37.40,  dur: 0.022, tier: 1, fovKick: -1.8, rollKick: -0.020, tint: [0.68, 0.96, 1.0] },
      { t0: 38.25,  dur: 0.022, tier: 1, fovKick: -2.0, rollKick: 0.022,  tint: [1.0, 0.84, 0.32] },
      { t0: 39.10,  dur: 0.024, tier: 1, fovKick: -2.2, rollKick: -0.024, tint: [0.68, 0.96, 1.0] },
      { t0: 39.95,  dur: 0.024, tier: 1, fovKick: -2.4, rollKick: 0.026,  tint: [1.0, 0.84, 0.32] },
      { t0: 40.80,  dur: 0.028, tier: 1, fovKick: -2.6, rollKick: -0.028, tint: [0.68, 0.96, 1.0] },
      { t0: 41.75,  dur: 0.044, tier: 2, fovKick: -3.4, rollKick: 0.034,  tint: [1.0, 0.90, 0.42] },
      { t0: 44.90,  dur: 0.096, tier: 3, fovKick: -6.0, rollKick: -0.054, tint: [0.32, 0.96, 1.0] },
      // S5-05 60.60s 紫电返十倍奉还
      { t0: 60.60,  dur: 0.096, tier: 3, fovKick: -6.0, rollKick: 0.056,  tint: [0.78, 0.42, 1.0] },
      // S5-06 80.50s 羁绊震链爆裂 + 86.05s 本体青金剑舞终结斩 + 92.80s 影子炽金剑舞终结斩！
      { t0: 80.50,  dur: 0.068, tier: 2, fovKick: -4.6, rollKick: 0.042,  tint: [1.0, 0.88, 0.40] },
      { t0: 84.84,  dur: 0.024, tier: 1, fovKick: -2.2, rollKick: -0.024, tint: [0.24, 0.96, 1.0] },
      { t0: 86.05,  dur: 0.095, tier: 3, fovKick: -6.2, rollKick: 0.054,  tint: [0.28, 0.96, 1.0] },
      { t0: 91.39,  dur: 0.026, tier: 1, fovKick: -2.4, rollKick: 0.026,  tint: [1.0, 0.78, 0.20] },
      { t0: 92.80,  dur: 0.105, tier: 3, fovKick: -6.6, rollKick: -0.058, tint: [1.0, 0.72, 0.18] },
      // S5-07 极寒冰矛连劈
      { t0: 97.40,  dur: 0.032, tier: 1, fovKick: -2.0, rollKick: 0.024,  tint: [0.55, 0.92, 1.0] },
      { t0: 98.30,  dur: 0.032, tier: 1, fovKick: -2.2, rollKick: -0.026, tint: [0.55, 0.92, 1.0] },
      { t0: 99.20,  dur: 0.048, tier: 2, fovKick: -3.2, rollKick: 0.032,  tint: [1.0, 0.78, 0.24] },
      // S5-08 冰火双极对撞 & 超新星核爆炸开拉距
      { t0: 118.30, dur: 0.072, tier: 2, fovKick: -4.8, rollKick: 0.042,  tint: [1.0, 0.74, 0.36] },
      { t0: 128.00, dur: 0.105, tier: 3, fovKick: -6.4, rollKick: -0.054, tint: [1.0, 0.44, 0.10] },
      // S5-09 龙脉巨炮出膛轰鸣
      { t0: 148.50, dur: 0.068, tier: 2, fovKick: -4.4, rollKick: 0.036,  tint: [1.0, 0.14, 0.34] },
      // S5-10 一闪迎面劈炮开闸 & 穿身贯体 & 史诗三段跳切终极斩神
      { t0: 162.32, dur: 0.072, tier: 2, fovKick: -4.8, rollKick: 0.044,  tint: [0.36, 0.96, 1.0] },
      { t0: 165.55, dur: 0.075, tier: 2, fovKick: -4.8, rollKick: -0.044, tint: [1.0, 0.86, 0.32] },
      { t0: 168.00, dur: 0.520, tier: 3, fovKick: -7.0, rollKick: 0.052,  tint: [0.45, 0.98, 1.0] },
    ];

    const SPLIT_CUTS = [
      { t0: 8.32,   dur: 0.22, ang: 0.18,  shift: 0.088, cy: 0.50, color: [0.32, 0.96, 1.0] },
      { t0: 32.70,  dur: 0.22, ang: -0.46, shift: 0.082, cy: 0.46, color: [0.36, 0.96, 1.0] },
      { t0: 44.90,  dur: 0.24, ang: 0.42,  shift: 0.090, cy: 0.48, color: [1.0, 0.84, 0.28] },
      { t0: 60.60,  dur: 0.24, ang: 0.52,  shift: 0.092, cy: 0.48, color: [0.82, 0.46, 1.0] },
      { t0: 86.05,  dur: 0.24, ang: -0.56, shift: 0.090, cy: 0.46, color: [0.26, 0.96, 1.0] },
      { t0: 92.80,  dur: 0.28, ang: 0.56,  shift: 0.102, cy: 0.46, color: [1.0, 0.76, 0.18] },
      { t0: 118.30, dur: 0.18, ang: 0.02,  shift: 0.062, cy: 0.48, color: [1.0, 0.68, 0.24] },
      { t0: 128.00, dur: 0.26, ang: -0.32, shift: 0.095, cy: 0.48, color: [1.0, 0.42, 0.12] },
      { t0: 162.32, dur: 0.18, ang: 0.08,  shift: 0.068, cy: 0.50, color: [0.38, 0.96, 1.0] },
      { t0: 168.18, dur: 0.42, ang: -0.58, shift: 0.115, cy: 0.48, color: [0.48, 0.98, 1.0] },
    ];

    const DEITY_RECOILS = [
      { t0: 9.90,   dur: 1.15, pushZ: -92,  pushX: 34,  rot: -0.14, squash: 0.16, tremble: 24, flash: 0.92, scorch: 0.35 },
      // S5-03 旋风七连斩连绵震退
      { t0: 23.50,  dur: 0.40, pushZ: -28,  pushX: -28, rot: 0.08,  squash: 0.10, tremble: 16, flash: 0.74, scorch: 0.05 },
      { t0: 24.45,  dur: 0.40, pushZ: -36,  pushX: 32,  rot: -0.10, squash: 0.11, tremble: 18, flash: 0.80, scorch: 0.12 },
      { t0: 25.40,  dur: 0.40, pushZ: -44,  pushX: -36, rot: 0.11,  squash: 0.12, tremble: 20, flash: 0.84, scorch: 0.18 },
      { t0: 26.35,  dur: 0.42, pushZ: -52,  pushX: 40,  rot: -0.13, squash: 0.14, tremble: 22, flash: 0.88, scorch: 0.24 },
      { t0: 27.30,  dur: 0.44, pushZ: -58,  pushX: -42, rot: 0.14,  squash: 0.15, tremble: 24, flash: 0.90, scorch: 0.30 },
      { t0: 28.25,  dur: 0.46, pushZ: -68,  pushX: 44,  rot: -0.15, squash: 0.16, tremble: 26, flash: 0.92, scorch: 0.36 },
      { t0: 29.40,  dur: 0.80, pushZ: -92,  pushX: -48, rot: 0.17,  squash: 0.18, tremble: 28, flash: 0.96, scorch: 0.42 },
      { t0: 32.70,  dur: 1.10, pushZ: -120, pushX: 44,  rot: -0.19, squash: 0.21, tremble: 30, flash: 0.98, scorch: 0.48 },
      // S5-04 大十字斩 & S5-05 紫电返
      { t0: 44.90,  dur: 1.20, pushZ: -126, pushX: 48,  rot: -0.20, squash: 0.22, tremble: 30, flash: 0.98, scorch: 0.50 },
      { t0: 60.60,  dur: 1.35, pushZ: -138, pushX: -48, rot: 0.21,  squash: 0.23, tremble: 32, flash: 0.98, scorch: 0.56 },
      // S5-06 本体青金剑舞终结斩 + 影子炽金剑舞终结斩（中间 28 波连斩受击在下方自动注入！）
      { t0: 86.05,  dur: 1.05, pushZ: -122, pushX: -48, rot: 0.19,  squash: 0.22, tremble: 32, flash: 0.98, scorch: 0.62 },
      { t0: 92.80,  dur: 1.35, pushZ: -146, pushX: 54,  rot: -0.23, squash: 0.25, tremble: 35, flash: 1.00, scorch: 0.88 },
      { t0: 128.00, dur: 1.65, pushZ: -118, pushX: 52,  rot: -0.22, squash: 0.24, tremble: 34, flash: 1.00, scorch: 0.98 },
      { t0: 165.55, dur: 1.00, pushZ: -78,  pushX: -30, rot: 0.15,  squash: 0.16, tremble: 26, flash: 0.92, scorch: 0.45 },
    ];
    // 自动注入两发剑舞共 28 波四方连斩的巨神受击反馈！
    for (let i = 0; i < ENBU_HERO_WAVES.length; i++) {
      const wv = ENBU_HERO_WAVES[i];
      DEITY_RECOILS.push({
        t0: wv.t + 0.01, dur: 0.20, pushZ: -16 - wv.stage * 6,
        pushX: (i % 2 === 0 ? -1 : 1) * (16 + wv.stage * 5),
        rot: (i % 2 === 0 ? -1 : 1) * (0.06 + wv.stage * 0.016),
        squash: 0.09 + wv.stage * 0.014,
        tremble: 16 + i * 1.1, flash: 0.72 + wv.stage * 0.06, scorch: U.clamp(0.14 + i * 0.03, 0, 0.58),
      });
    }
    for (let i = 0; i < ENBU_SHADOW_WAVES.length; i++) {
      const wv = ENBU_SHADOW_WAVES[i];
      DEITY_RECOILS.push({
        t0: wv.t + 0.01, dur: 0.20, pushZ: -20 - wv.stage * 7,
        pushX: (i % 2 === 0 ? 1 : -1) * (18 + wv.stage * 5),
        rot: (i % 2 === 0 ? 1 : -1) * (0.07 + wv.stage * 0.018),
        squash: 0.10 + wv.stage * 0.016,
        tremble: 18 + i * 1.2, flash: 0.76 + wv.stage * 0.06, scorch: U.clamp(0.32 + i * 0.04, 0, 0.86),
      });
    }

    function evalImpactSystem(realT) {
      let at = realT;
      let frozen = false;
      let fovKick = 0, rollKick = 0, chromaBoost = 0, zoomBoost = 0;
      let flashAdd = 0, flashCol = null;
      for (let i = 0; i < IMPACTS.length; i++) {
        const im = IMPACTS[i];
        const dt = realT - im.t0;
        if (dt < 0) continue;
        if (im.dur > 0 && dt < im.dur) {
          at = im.t0;
          frozen = true;
          fovKick += im.fovKick * 0.85;
          rollKick += im.rollKick;
        } else {
          const da = dt - im.dur;
          if (da >= 0 && da < 0.26) {
            const damp = Math.exp(-da * 14.0);
            fovKick += im.fovKick * damp * Math.cos(da * 21.0);
            rollKick += im.rollKick * damp * 0.72;
          }
        }
        if (dt < 0.30) {
          const cPeak = im.tier === 3 ? 0.032 : (im.tier === 2 ? 0.022 : 0.012);
          chromaBoost = Math.max(chromaBoost, cPeak * Math.exp(-dt / 0.058));
        }
        if (im.tier >= 2 && dt < 0.34) {
          zoomBoost = Math.max(zoomBoost, (im.tier === 3 ? 0.68 : 0.46) * Math.exp(-dt / 0.095));
        }
        if (im.tier === 1 && dt < 0.020) {
          flashAdd = Math.max(flashAdd, 0.18);
          if (im.tint) flashCol = im.tint;
        }
      }
      return { at, frozen, fovKick, rollKick, chromaBoost, zoomBoost, flashAdd, flashCol };
    }

    function evalSplitCut(realT) {
      for (let i = 0; i < SPLIT_CUTS.length; i++) {
        const sc = SPLIT_CUTS[i];
        const dt = realT - sc.t0;
        if (dt >= 0 && dt < sc.dur) {
          const u = dt / sc.dur;
          const env = Math.sin(u * Math.PI) * (1 - u * 0.25);
          return { vec: [sc.ang, sc.shift * env, env, sc.cy], color: sc.color };
        }
      }
      return { vec: [0, 0, 0, 0], color: [0.45, 0.96, 1.0] };
    }

    function evalDeityRecoil(realT) {
      let pushZ = 0, pushX = 0, rot = 0, squash = 0, tremble = 0, flash = 0, scorch = 0;
      for (let i = 0; i < DEITY_RECOILS.length; i++) {
        const r = DEITY_RECOILS[i];
        const dt = realT - r.t0;
        if (dt < 0 || dt > r.dur) continue;
        const u = dt / r.dur;
        const env = Math.pow(1 - u, 1.85);
        pushZ += r.pushZ * env;
        pushX += r.pushX * env * Math.cos(u * Math.PI * 1.4);
        rot += r.rot * env;
        squash += r.squash * env;
        tremble = Math.max(tremble, r.tremble * env);
        flash = Math.max(flash, r.flash * Math.exp(-dt * 7.2));
        scorch = Math.max(scorch, r.scorch * env);
      }
      return { pushZ, pushX, rot, sx: 1 + squash * 0.45, sy: 1 - squash * 0.35, tremble, flash, scorch };
    }

    // ===================== 2. 顶部极简和风招式轻题 =====================
    const BANNERS = [
      { t0: 8.45,   t1: 12.60,  text: '青金神域觉醒 — 破缚爆种', enemy: false, accent: '#72f4ff' },
      { t0: 23.40,  t1: 30.80,  text: '青金双影 — 旋风七连斩', enemy: false, accent: '#ffe178' },
      { t0: 31.60,  t1: 35.20,  text: '神刀连技 — 青金兜割', enemy: false, accent: '#72f4ff' },
      { t0: 36.80,  t1: 42.60,  text: '极限见切 — 六连魔矛弹反', enemy: false, accent: '#a8f6ff' },
      { t0: 44.30,  t1: 48.20,  text: '双影合击 — 青金大十字破军', enemy: false, accent: '#ffe178' },
      { t0: 51.40,  t1: 57.60,  text: '灭世神罚 — 九重真雷 · 稲妻', enemy: true, accent: '#d870ff' },
      { t0: 59.80,  t1: 64.80,  text: '神刀反制奥义 — 紫电返', enemy: false, accent: '#ca88ff' },
      { t0: 66.40,  t1: 72.60,  text: '神域法则反扑 — 万念侵蚀', enemy: true, accent: '#ff3878' },
      { t0: 80.80,  t1: 87.10,  text: '本体奥义 — 青金天姬 · 剑舞', enemy: false, accent: '#72f4ff' },
      { t0: 87.35,  t1: 94.30,  text: '金焰接力 — 炽金残影 · 焔剣仙舞', enemy: false, accent: '#ffe066' },
      { t0: 96.40,  t1: 100.80, text: '极寒神罚 — 白魔冰潮', enemy: true, accent: '#6ec8ff' },
      { t0: 103.00, t1: 108.50, text: '式神羁绊 — 狛犬顶浪 × 白蛇锁神', enemy: false, accent: '#ffd872' },
      { t0: 110.40, t1: 116.40, text: '极寒冰瀑 × 紅蓮焦浄 — 双极极限蓄力', enemy: false, accent: '#ff9a42' },
      { t0: 117.60, t1: 130.50, text: '冰火双极对撞 — 紅蓮超新星爆裂', enemy: false, accent: '#ff7028' },
      { t0: 136.50, t1: 151.50, text: '淫神绝命神罚 — 神域 · 龙脉开放', enemy: true, accent: '#ff3858' },
      { t0: 162.32, t1: 171.00, text: '终结奥义 — 青金 · 天地一闪', enemy: false, accent: '#8ef8ff' },
    ];

    // ===================== 3. 紧凑高燃剧情与全员羁绊台词（0 系统数值词、Boss 神谕全满、0 重叠！） =====================
    // S5-01 & S5-02：触手反扑 -> 8.32s 爆种伤神 -> 惊骇顿悟 & 唤金焰
    addDlg(0.45,   3.05,   '', null, ['「区区被碾碎的蝼蚁，靠一只式神撑起来也敢口出狂言？！」'], 'whisper');
    addDlg(3.40,   6.80,   '', null, ['「竟敢斩断吾之触手？！给我乖乖被彻底吞噬吧！！」'], 'whisper');
    addDlg(7.45,   9.80,   '美铃', 'face_hero_tenhime', ['休想再碰我分毫——！！给我滚开！！']);
    addDlg(12.85,  16.45,  '', null, ['「什么……？！触手被一击震碎……胸口竟然在灼痛……！', '不可能……这丫头手中那柄刀，竟真的拥有能伤及吾之神格的力量？！」'], 'whisper');
    addDlg(16.70,  19.35,  '美铃', 'face_hero_tenhime', ['正因为大家把明天托付给了我——我一步也不会退！！跟我上吧，金焰之影！！']);

    // S5-03：连续 3D 弧线旋风七连斩 & 青金兜割
    addDlg(19.90,  23.20,  '', null, ['「……哼。既然留你不得，吾便不再有半丝大意——倾尽神威将你抹杀！！」'], 'whisper');
    addDlg(31.25,  33.60,  '美铃', 'face_hero_tenhime', ['破绽露出来了——吃我这记青金兜割！！']);
    addDlg(33.85,  36.10,  '', null, ['「唔……好快的双影连斩……别太得意忘形了，小鬼！！」'], 'whisper');

    // S5-04：45° 过肩六连血矛极限弹反 & 踏矛双影 X 大十字破军
    addDlg(36.35,  38.75,  '', null, ['「尝尝贯穿灵魂的万矛穿心吧——看你往哪躲？！」'], 'whisper');
    addDlg(39.15,  42.65,  '美铃', 'face_hero_tenhime', ['区区血矛——全给我弹回去！！趁现在，踩着矛冲上去！！']);
    addDlg(46.80,  50.40,  '', null, ['「可恶……竟踩着吾的神矛杀到眼前……！！休想再近一步！！」'], 'whisper');

    // S5-05：九重真雷疾走 & 45° 接雷导刃 & 紫电返
    addDlg(51.40,  55.60,  '', null, ['「在九重天雷下化作焦炭吧——『九重真雷 · 稲妻』！！」'], 'whisper');
    addDlg(57.40,  61.40,  '美铃', 'face_hero_tenhime', ['你引以为傲的天雷——给我连本带利吞回去吧！！『紫电返』！！']);
    addDlg(62.40,  65.70,  '', null, ['「唔啊啊——！！竟连吾之神雷都能倒卷反噬？！」'], 'whisper');

    // S5-06：真 3D 血链万念侵蚀 -> 暖金羁绊回响震链 -> 连续光带双影 12 连乱舞！
    addDlg(66.40,  72.50,  '', null, ['「看看你周围吧——神鸟已燃尽，师父远在结界外，', '孤身一人的你，究竟凭什么妄想弑神？！」'], 'whisper');
    addDlg(73.10,  75.35,  '', null, ['「记住——机会，不是靠等待得来的，是亲手制造出来的。」'], 'gold');
    addDlg(75.55,  77.85,  '', null, ['「我相信你一定会凯旋归来——大家都在等你回家！」'], 'gold');
    addDlg(78.10,  81.20,  '美铃', 'face_hero_tenhime', ['我从来都不是一个人！！业叶大人、凌华、大家，还有金乌——都在我刀锋之上！！']);
    addDlg(92.95,  95.95,  '', null, ['「咕噢噢噢——！！怎么可能……这股超越神域的气魄是从哪涌出来的？！」'], 'whisper');

    // S5-07：极寒冰潮 & 狛犬白蛇羁绊（后半段原汁原味保留！）
    addDlg(96.40,  99.60,  '', null, ['「狂妄至极！！把你和那份可笑的信念一起冻成冰雕吧！！」'], 'whisper');
    addDlg(103.20, 108.40, '美铃', 'face_hero_tenhime', ['金乌虽逝，我却从不孤单！狛犬顶住浪潮，白蛇锁死它！！']);

    // S5-08：双边蓄力 → 同时放出中轴对撞 → 角力 → 超新星核爆炸开拉距
    addDlg(110.20, 112.90, '', null, ['「蝼蚁的羁绊到此为止——在绝对零度里碎成冰渣吧，『极寒冰瀑』！！」'], 'whisper');
    addDlg(113.15, 115.95, '美铃', 'face_hero_tenhime', ['寄宿于刀锋上的炽热啊——焚尽一切吧！！『红莲焦净』！！']);
    addDlg(120.40, 124.00, '', null, ['「区区凡俗之焰也妄想与神域冰潮抗衡？！给吾压下去！！」'], 'whisper');
    addDlg(124.25, 127.70, '美铃', 'face_hero_tenhime', ['我绝不会输——把大家的信念全都烧进去，给我轰破它！！']);
    addDlg(130.40, 135.20, '', null, ['「唔啊啊啊——！！吾的右翼……竟被那爆炸彻底焚焦震开了？！」'], 'whisper');

    // S5-09：焦翼巨神地脉蓄力 & 金焰深情归刃融刀 → 巨炮射出 → 12秒电影级慢镜头
    addDlg(136.40, 142.40, '', null, ['「怎么可能……！！又要败北了吗？！又要被迫沉睡几百、几千年吗？！」'], 'whisper');
    addDlg(143.20, 148.20, '美铃', 'face_hero_tenhime', ['谢谢你一直并肩陪我走到这里，金焰……回来与天姬合二为一，斩碎它的执念吧！！']);
    addDlg(148.65, 153.60, '', null, ['「吾绝不认可！！连同这座神域的全部地脉——给吾一起化为虚无吧！！」'], 'whisper');
    addDlg(155.00, 161.20, '美铃', 'face_hero_tenhime', ['绝不后退半步……！天姬、金乌——请把最后的一瞬借给我！！', '就在这一刹那……将一切彻底斩断！！']);

    // S5-10 斩神崩解 & S5-11 破晓微笑
    addDlg(169.40, 177.50, '', null, ['「嘎……身体……崩坏了……消散……？', '身为神的吾……这样的落幕……吾不……认可……！！」'], 'whisper');
    addDlg(181.20, 188.20, '美铃', 'face_hero_tenhime_smile', ['……赢了……终于赢下来了……', '天姬、金乌……谢谢你们把力量借给我……']);

    // ===================== 4. ★ V7.0 核心：单条完整无间断《雪華繚乱》零切歌精准卡拍终极一闪！ ★ =====================
    // 0.00 - 8.30s：无缝延续第四幕尾 wen_kamuy.mp3（在 tl_master.js 中与第四幕 82.05s 合并为单条 20.25s 连续轨！）
    TL.music.push({ src: 'asset/music/wen_kamuy.mp3', t0: 0.00, dur: 8.30, off: 43.75, vol: 0.66, fadeIn: 0.05, fadeOut: 0.20 });
    // ★ 8.32 - 190.40s (182.08s 单条完整无间断《雪華繚乱》！off=24.30s -> 162.32s 一闪精准 0.00s 命中原曲 178.30s 第四副歌重拍，零切歌、零跳段！)
    TL.music.push({ src: 'asset/music/snow_blooms_ext.mp3', t0: 8.32, dur: 182.08, off: 24.30, vol: 0.66, fadeIn: 0.06, fadeOut: 3.60 });

    // ===================== 5. 毫秒级精准打击声学与震屏 =====================
    // S5-01：五触反扑 + 侧闪先斩一触
    addSfx(0.45,  'act3_phase2_roar',      0.92, 0.96, 2.8); addShake(0.50, 18, 1.20, 26); addDust(0.55, 36, -980, -240, 1.05, 501);
    addSfx(2.15,  'act4_tentacle_lunge',   0.96, 1.04, 3.2); addShake(2.20, 15, 1.60, 28);
    addSfx(3.15,  'act3_blade_slash',      0.96, 1.12); addShake(3.15, 20, 0.28, 48);
    addSfx(4.55,  'act4_tentacle_lunge',   0.94, 1.12, 3.0); addShake(4.60, 18, 2.00, 32);
    addSfx(6.10,  'miasma_surge',          0.76, 1.06, 1.5);
    // S5-02：8.32s 爆种起燃《雪華繚乱》震飞触手 + 9.90s 胸口半月斩 + 17.40s 唤金焰
    addSfx(7.55,  'blade_reborn',          0.86, 1.14, 0.9);
    addSfx(8.32,  'act5_burst_overdrive',  1.00, 1.00, 3.2); addShake(8.32, 36, 0.90, 48); addRipple(8.34, 32, -305, 520, 1.80); addDust(8.36, 56, -860, -100, 1.45, 511);
    addSfx(8.42,  'act4_tentacle_intercept', 0.96, 1.06, 1.8);
    addSfx(9.90,  'act3_armor_shatter',    0.96, 1.02); addShake(9.90, 28, 0.62, 46); addRipple(9.92, 0, -720, 500, 1.55);
    addSfx(10.25, 'deity_roar_pain',       0.92, 0.92, 2.2);
    addSfx(12.90, 'step_colossus_near',    0.86, 0.86); addShake(12.95, 18, 0.55, 24);
    addSfx(17.40, 'act3_shadow_split',     0.94, 1.08); addShake(17.42, 16, 0.30, 44);
    addSfx(18.70, 'dash_whoosh',           0.90, 1.18);
    // S5-03：S 形穿阵 + 旋风七连斩 + 32.70s 青金兜割
    addSfx(20.65, 'act3_thunder_colossal', 0.86, 1.06, 1.8); addShake(20.70, 16, 0.40, 42);
    addSfx(21.85, 'act3_blood_pierce',     0.86, 1.14, 1.0); addShake(21.88, 15, 0.28, 44);
    addSfx(22.65, 'miss_dodge',            0.84, 1.20);
    for (let wi = 0; wi < WHIRL_HITS.length - 1; wi++) {
      const wh = WHIRL_HITS[wi];
      if (wh.heavy) {
        addSfx(wh.t, 'act3_instant_cleave', 0.98, 1.04, 1.4); addShake(wh.t, 30, 0.50, 50);
      } else {
        addSfx(wh.t, wi % 2 === 0 ? 'act3_blade_slash' : 'act3_counter_double', 0.92 + wi * 0.01, 1.06 + wi * 0.04, 0.65);
        addShake(wh.t, 18 + wi * 1.4, 0.22, 50);
      }
    }
    addSfx(31.40, 'dash_whoosh',           0.92, 1.18);
    addSfx(32.70, 'act3_instant_cleave',   1.00, 0.96, 1.8); addShake(32.70, 36, 0.72, 52); addRipple(32.72, 0, -700, 520, 1.70);
    addSfx(33.25, 'deity_roar_pain',       0.84, 0.96, 1.8);
    // S5-04：45° 过肩六连血矛极限弹反 + 踏矛双影 X 大十字破军
    const parryTimes = [37.40, 38.25, 39.10, 39.95, 40.80, 41.75];
    for (let pi = 0; pi < parryTimes.length; pi++) {
      addSfx(parryTimes[pi], 'act3_parry_clang', 0.94 + pi * 0.01, 1.04 + pi * 0.06, 0.70);
      addShake(parryTimes[pi], 16 + pi * 2, 0.22, 50);
    }
    addSfx(43.25, 'dash_whoosh',           0.94, 1.24);
    addSfx(44.90, 'act3_iaido_split',      1.00, 1.02); addShake(44.90, 38, 0.85, 52); addRipple(44.92, 0, -700, 520, 1.80); addDust(44.95, 54, -980, -200, 1.40, 552);
    addSfx(45.65, 'deity_roar_pain',       0.88, 0.92, 2.0);
    addSfx(47.60, 'act3_phase2_roar',      0.86, 1.04, 2.4); addShake(47.65, 22, 1.10, 28);
    // S5-05：九重真雷疾走闪避 + 45° 接雷导刃 + 60.60s 紫电返
    addSfx(51.50, 'act3_thunder_colossal', 0.92, 0.98, 2.4); addShake(51.55, 18, 1.20, 38);
    const dodgeBolts = [52.20, 53.15, 54.05, 54.95, 55.85, 56.65];
    for (let bi = 0; bi < dodgeBolts.length; bi++) {
      addSfx(dodgeBolts[bi], 'thunder', 0.80 + bi * 0.02, 1.05 + (bi % 3) * 0.08, 0.85);
      addShake(dodgeBolts[bi], 15 + bi, 0.25, 44);
    }
    addSfx(57.25, 'act5_shiden_return',    1.00, 1.00, 5.4); addShake(57.30, 18, 2.20, 48);
    addSfx(60.60, 'act3_iaido_split',      0.98, 0.96); addShake(60.60, 38, 0.95, 52); addRipple(60.62, 0, -700, 520, 1.80); addDust(60.65, 52, -1000, -140, 1.40, 569);
    addSfx(61.80, 'deity_roar_pain',       0.86, 0.90, 2.2);
    // S5-06：真 3D 血链万念侵蚀 -> 暖金羁绊回响 -> 80.50s 震链爆裂 -> 双影 12 连超高速乱舞！
    addSfx(66.20, 'miasma_surge',          0.92, 0.90, 4.2); addShake(66.30, 18, 2.20, 26);
    addSfx(68.20, 'drain_whisper',         0.76, 0.94, 3.4);
    addSfx(73.15, 'bell_tinkle',           0.78, 1.06, 1.8);
    addSfx(75.60, 'shrine_chime',          0.76, 1.12, 1.6);
    addSfx(78.05, 'act4_kinu_defiant_cry', 0.90, 1.08, 2.0);
    addSfx(80.50, 'chain_break',           0.98, 1.10); addShake(80.50, 32, 0.72, 48); addRipple(80.52, 0, -390, 520, 1.75);
    // 第一发：本体美铃「青金天姬 · 剑舞」(81.30 - 87.30s)
    addSfx(80.85, 'dash_whoosh',           0.92, 1.24);
    addSfx(81.30, 'act3_enbu_barrage',     0.98, 1.32, 3.92);
    for (let wi = 0; wi < ENBU_HERO_WAVES.length; wi++) {
      const wv = ENBU_HERO_WAVES[wi];
      addShake(wv.t, 12 + wv.stage * 3.0, wv.active + 0.04, 44 + wv.stage * 2);
    }
    addSfx(85.20, 'act3_enbu_star',        0.96, 1.08);
    addSfx(86.05, 'act3_enbu_finish',      1.00, 1.06, 2.1);
    addShake(86.05, 38, 0.90, 52); addRipple(86.07, 0, -685, 520, 1.78); addDust(86.08, 52, -980, -240, 1.40, 5860);
    // 第二发：金焰影子接力「炽金 · 焔剣仙舞」(87.30 - 94.30s)
    addSfx(87.30, 'act3_shadow_split',     0.96, 1.18, 1.1); addShake(87.32, 18, 0.30, 44);
    addSfx(87.85, 'act3_enbu_barrage',     1.00, 1.26, 4.06);
    for (let wi = 0; wi < ENBU_SHADOW_WAVES.length; wi++) {
      const wv = ENBU_SHADOW_WAVES[wi];
      addShake(wv.t, 14 + wv.stage * 3.5, wv.active + 0.04, 46 + wv.stage * 2);
    }
    addSfx(91.92, 'act3_enbu_star',        0.98, 0.96);
    addSfx(92.80, 'act3_enbu_finish',      1.00, 0.94, 2.8);
    addShake(92.80, 42, 1.10, 54); addRipple(92.82, 0, -700, 540, 1.92); addDust(92.84, 64, -1040, -180, 1.58, 5928);
    addSfx(93.35, 'deity_roar_pain',       0.90, 0.88, 2.2);
    // S5-07：极寒冰潮 & 狛犬白蛇
    addSfx(96.20,  'act5_ice_storm',       0.92, 1.04, 3.8); addShake(96.40, 18, 1.60, 30);
    addSfx(97.40,  'act3_parry_clang',     0.95, 1.24); addShake(97.40, 18, 0.24, 50);
    addSfx(98.30,  'act3_parry_clang',     0.96, 1.32); addShake(98.30, 18, 0.24, 50);
    addSfx(99.20,  'act3_counter_double',  0.98, 1.18); addShake(99.20, 24, 0.34, 52);
    addSfx(101.20, 'act3_tsunami_wall',    0.86, 1.00, 4.2); addShake(101.40, 20, 2.20, 28);
    addSfx(103.00, 'act3_koma_roar',       0.94, 1.04, 3.0); addShake(103.10, 22, 0.65, 36); addRipple(103.10, -145, -455, 440, 1.45);
    addSfx(104.80, 'act3_snake_constrict', 0.90, 1.06, 3.2); addShake(104.90, 14, 0.65, 36);
    // S5-08：双边蓄力 → 同时放出空中对撞 → 角力 → 超新星核爆炸开拉距！
    addSfx(110.10, 'act5_ice_storm',       0.84, 0.88, 2.8); addShake(110.20, 12, 2.20, 26);
    addSfx(113.10, 'act3_solar_burst',     0.86, 1.12, 2.8); addShake(113.20, 14, 2.20, 30);
    addSfx(117.60, 'act5_guren_supernova', 1.00, 1.00, 10.6);
    addSfx(118.30, 'act3_armor_shatter',   0.96, 0.90); addShake(118.30, 30, 1.20, 44); addRipple(118.32, 0, -545, 500, 1.70);
    addShake(119.60, 22, 8.00, 38);
    addSfx(128.00, 'act3_fireball_boom',   1.00, 0.82, 4.4); addShake(128.00, 42, 1.45, 44); addRipple(128.02, 0, -615, 540, 1.95); addDust(128.05, 70, -1100, -80, 1.65, 628);
    addSfx(128.85, 'knockback_skid',       0.96, 0.96, 2.2);
    addSfx(129.60, 'deity_roar_pain',      0.92, 0.84, 2.8);
    // S5-09：焦翼地脉蓄力 & 金焰提前融刀 & 148.50s 巨炮发射 & 150-162s 12秒慢镜
    addSfx(136.20, 'act5_domain_collapse', 0.90, 0.92, 6.4); addShake(136.30, 16, 6.00, 22); addDust(136.50, 56, -1100, -120, 1.30, 636);
    addSfx(143.20, 'blade_reborn',         0.88, 1.12, 2.8);
    addSfx(146.20, 'act5_ryumyaku_charge', 0.96, 0.96, 2.4);
    addSfx(148.50, 'act3_cannon_blast',    1.00, 0.78, 3.2); addShake(148.50, 38, 1.80, 40); addRipple(148.52, 0, -720, 540, 1.88);
    addSfx(150.20, 'act5_domain_collapse', 0.64, 0.56, 8.8);
    addSfx(159.40, 'taiko_hit',            0.78, 1.00, 0.65);
    addSfx(160.70, 'taiko_hit',            0.88, 1.08, 0.70);
    addSfx(162.00, 'blade_reborn',         0.52, 1.48, 0.30); // 青眸瞬凝清脆出鞘剑吟，零断歌直入第四副歌！
    // S5-10：一闪劈炮分流（精准卡拍 178.30s 第四副歌重拍！）→ 穿身贯体 → 三段跳切终极斩神
    addSfx(162.32, 'act5_tenchi_final_cleave', 1.00, 1.00);
    addShake(162.32, 36, 1.00, 50); addRipple(162.34, 0, -245, 520, 1.90);
    addShake(165.55, 34, 0.70, 50); addRipple(165.58, 0, -780, 520, 1.85);
    addSfx(167.98, 'act3_iaido_split',     0.98, 1.04);
    addShake(168.00, 44, 1.50, 54); addRipple(168.02, 0, -790, 540, 2.00); addDust(168.05, 78, -1200, -100, 1.72, 668);
    addSfx(168.62, 'act3_armor_shatter',   0.92, 0.82);
    // S5-11：189.60s 尾声地底暗震伏笔
    addSfx(189.60, 'rumble1',              0.80, 0.76, 2.2);
    addShake(189.65, 11, 1.45, 18); addDust(189.70, 38, -900, -150, 0.95, 689);

    // ===================== 6. 无数字血刃轨迹 + 原作动态「淫气值」轨迹 =====================
    const BOSS_HP_PTS = [
      [0.00, 2180], [9.85, 2180], [10.60, 1960],
      [23.50, 1960], [30.00, 1720], [32.65, 1720], [33.60, 1560],
      [44.85, 1560], [45.90, 1360],
      [60.55, 1360], [61.80, 1140],
      [81.30, 1140], [86.00, 1020], [86.55, 940], [87.85, 940], [92.75, 845], [93.45, 780],
      [127.95, 780], [129.60, 460],
      [168.48, 460], [168.85, 0],
      [192.00, 0],
    ];
    const HERO_HP_PTS = [
      [0.00, 640], [37.40, 640], [47.80, 605], [57.20, 570], [70.50, 515], [80.50, 560], [128.80, 485], [192.00, 485],
    ];
    const HERO_MP_PTS = [
      [0.00, 360], [8.32, 330], [17.40, 300], [32.70, 265], [44.90, 230], [60.60, 185], [80.50, 210], [90.20, 150], [103.00, 110], [128.00, 60], [162.32, 0], [192.00, 0],
    ];
    const MIASMA_PTS = [
      [0.00, 0], [3.00, 6], [7.50, 24], [8.60, 0],
      [47.50, 12], [57.00, 18], [61.00, 4],
      [66.00, 8], [72.40, 62], [80.60, 10], [91.20, 4],
      [101.20, 16], [112.00, 20], [128.00, 26], [132.00, 14],
      [136.20, 20], [148.50, 40], [161.80, 54],
      [162.60, 12], [168.55, 0], [192.00, 0],
    ];

    // ===================== 7. 无状态逐帧导演求值器 (TL.evalState) =====================
    TL.evalState = function (t) {
      const realT = U.clamp(t, 0, D);
      const imp = evalImpactSystem(realT);
      const at = imp.at;
      const splitInfo = evalSplitCut(realT);
      const recoil = evalDeityRecoil(realT);

      const sh = { sx: 0, sy: 0 };
      if (imp.frozen) {
        sh.sx += Math.sin(realT * 195) * 6.5;
        sh.sy += Math.cos(realT * 215) * 4.5;
      }
      for (let i = 0; i < TL.shakes.length; i++) {
        const s = TL.shakes[i];
        const dt = realT - s.t0;
        if (dt >= 0 && dt <= s.dur) {
          const decay = Math.pow(1 - dt / s.dur, 1.75);
          sh.sx += Math.sin(realT * s.freq * Math.PI * 2 + i * 2.1) * s.amp * decay;
          sh.sy += Math.cos(realT * s.freq * 1.19 * Math.PI * 2 + i * 3.7) * s.amp * decay * 0.72;
        }
      }

      // 默认参数：严格对齐第四幕 94.00s 尾帧！
      let camX = 165, camY = 74, camZ = -78;
      let tx = 18, ty = 128, tz = -560;
      let fov = 52, roll = 0;

      let heroX = 68, heroY = 0, heroZ = -295;
      let heroW = 92, heroH = 78;
      let heroSX = 1.0, heroSY = 1.0, heroRotZ = 0, heroFlipX = false;
      let heroTex = 'hero_guard_blue_0';
      let heroGlow = 0.92;
      let heroLightColor = [0.30, 0.90, 1.0];
      let showHero = true;

      let shadow = null;

      let deityX = 0, deityY = 10, deityZ = -735;
      let deityLight = 2.30;
      let deityColor = [0.98, 0.16, 0.42];
      let deityTremble = recoil.tremble;
      let deityHitFlash = recoil.flash;
      let deityScorch = recoil.scorch;
      let deityWingSpread = 0.68, deityWingJolt = 0;
      let deityRecoilX = recoil.pushX, deityRecoilY = 0, deityRecoilZ = recoil.pushZ, deityRecoilRotZ = recoil.rot;
      let deitySX = recoil.sx, deitySY = recoil.sy;
      let deityRage = realT >= 25.00 ? U.smoothstep(25.00, 28.00, realT) : (realT < 13.45 ? U.smoothstep(0.5, 4.0, realT) * 0.55 : 0.25);
      let deityRightWingBurn = realT >= 128.00 ? U.smoothstep(128.00, 129.80, realT) : 0.0;
      let deitySplit = 0.0, deityDissolve = 0.0, deityFrozen = imp.frozen;
      let showDeity = realT < 180.00;

      let fogDensity = 0.00038;
      let fogFrontZ = 180;
      let fogPink = 0.22;
      let volFogPink = 0.16;
      let fogHeightScale = 1.0;
      let fogClear = [0, 0, 0, 0];
      let fogSlash = [0, 0, 0, 0];
      let fogColorA = [0.16, 0.05, 0.18];
      let fogColorB = [0.68, 0.14, 0.36];
      let flashLight = [0.28, 0.66, 0.80];

      let bloomAmt = 0.70, chroma = imp.chromaBoost + splitInfo.vec[1] * 0.12;
      let flash = imp.flashAdd, flashColor = imp.flashCol || [0.86, 0.98, 1.0];
      let invert = 0.0, invertTint = [0.92, 0.98, 1.0];
      let vignette = 0.54, heartPulse = 0.0, exposure = 1.05, desat = 0.0, keepGold = 0.0;
      let fade = 1.0, radialZoom = imp.zoomBoost;
      let splitCut = splitInfo.vec, splitColor = splitInfo.color;
      let whipBlur = [0, 0];
      let impactFx = [0, 0, 0, 0], impactCol = [0.42, 0.96, 1.0];
      let clashLight = [0, 120, -450, 0], clashColor = [0.42, 0.94, 1.0];
      let cinemaHide = false;

      const sprites = [];
      const fx3d = [];
      const extraParticles = [];
      const extraShadows = [];

      let heroPov = null;
      let bossPov = null;
      let dawnWash = null;
      let dramaCutin = null;

      const TENTACLES = [
        { x0: 15,   y0: 215, z0: -670, x1: 8,   y1: 102, z1: -358, w0: 50, w1: 34, ampX: 32, ampY: 20, archY: 78, seed: 1.5, hasMaw: true,  mawSize: 78, mawRot: 0.30 },
        { x0: -155, y0: 145, z0: -665, x1: -36, y1: 46,  z1: -335, w0: 42, w1: 26, ampX: 38, ampY: 16, archY: 46, seed: 3.1, hasMaw: true,  mawSize: 72, mawRot: -0.26, flipMaw: true },
        { x0: 175,  y0: 168, z0: -665, x1: 152, y1: 86,  z1: -342, w0: 42, w1: 26, ampX: 34, ampY: 18, archY: 56, seed: 4.8, hasMaw: true,  mawSize: 72, mawRot: 0.34 },
        { x0: -92,  y0: 78,  z0: -660, x1: 14,  y1: 20,  z1: -332, w0: 34, w1: 14, ampX: 36, ampY: 12, archY: 24, seed: 6.4, hasMaw: false },
        { x0: 115,  y0: 272, z0: -665, x1: 86,  y1: 148, z1: -350, w0: 36, w1: 16, ampX: 28, ampY: 20, archY: 84, seed: 8.2, hasMaw: false },
      ];

      // =========================================================================
      // S5-01 (0.00 - 7.50s)：恶神暴怒五触破空狂袭 × 低仰侧闪凌空斩触 → 四触压迫合围！
      // =========================================================================
      if (realT < 7.50) {
        deityWingSpread = 0.68 + U.smoothstep(0.35, 3.00, realT) * 0.45;
        deityTremble = Math.max(deityTremble, realT >= 0.40 && realT < 3.00 ? 8.5 * Math.sin((realT - 0.40) * 3.8) : 0);

        if (realT < 1.65) {
          // 无缝承接第四幕尾坐标，0.85s 即铺开猩红预警与先头巨触探出（绝不站桩傻等！）
          const se = U.easeInOutCubic(realT / 1.65);
          heroX = 68; heroZ = -295; heroY = 0;
          heroTex = realT < 1.10 ? 'hero_guard_blue_0' : 'hero_guard_blue_2';
          camX = U.lerp(165, 225, se); camY = U.lerp(74, 62, se); camZ = U.lerp(-78, -142, se);
          tx = U.lerp(18, 24, se); ty = U.lerp(128, 108, se); tz = U.lerp(-560, -495, se); fov = U.lerp(52, 54, se);
          if (realT >= 0.70) {
            const tu = U.clamp((realT - 0.70) / 0.95, 0, 1);
            fx3d.push({ type: 'telegraph', x0: 0, y0: 4, z0: -680, x1: 68, y1: 4, z1: -260, width: 210, color: [1.0, 0.14, 0.36], alpha: tu * 0.78, emissive: 1.25, param: realT * 7 });
            if (realT >= 1.05) {
              const p0 = U.clamp((realT - 1.05) / 1.45, 0.04, 0.45);
              pushDeityTentacle(fx3d, sprites, at, { ...TENTACLES[0], progress: U.easeOutCubic(p0), speed: 7.4 });
            }
          }
        } else if (realT < 4.40) {
          // 1.65 - 4.40s：大侧角低仰动作跟拍！美铃疾步侧闪 (68 -> -52)，3.15s 反手满月青金斩凌空劈断先头巨触！
          const u = (realT - 1.65) / 2.75;
          const dashU = U.clamp((realT - 2.35) / 0.88, 0, 1);
          const de = U.easeOutExpo(dashU);
          heroX = U.lerp(68, -52, de);
          heroZ = U.lerp(-295, -322, de);
          heroY = dashU > 0.02 && dashU < 0.96 ? Math.sin(dashU * Math.PI) * 38 : 0;
          heroTex = realT < 2.35 ? 'hero_tenchi_1' : (realT < 2.95 ? 'hero_tenchi_2' : (realT < 3.45 ? 'hero_atk_blue_5' : (realT < 3.85 ? 'hero_atk_blue_6' : 'hero_guard_blue_2')));
          heroFlipX = dashU > 0.08 && dashU < 0.88;
          heroRotZ = dashU > 0.05 && dashU < 0.88 ? 0.18 : 0;
          if (dashU > 0.05 && dashU < 0.98) {
            pushAfterimages(sprites, 'hero_tenchi_2', 3, (gu) => [U.lerp(68, -52, U.easeOutExpo(gu)), Math.sin(gu * Math.PI) * 38, U.lerp(-295, -322, U.easeOutExpo(gu))], dashU, 0.08, heroW, heroH, true, 0.18, [0.24, 0.94, 1.0], 0.46);
            pushTrailRibbon(fx3d, (s) => [U.lerp(68, -52, U.easeOutExpo(s)), Math.sin(s * Math.PI) * 38 + 24, U.lerp(-295, -322, U.easeOutExpo(s))], dashU, 0.48, 16, 12, 2, 0, [0.24, 0.96, 1.0], 0.90, 1.32);
          }
          // 第 1 条血口巨触暴扑，3.15s 被美铃迎面斩断焦黑甩飞！
          const cutDt = realT - 3.15;
          const t0Prog = U.clamp((realT - 1.05) / 1.95, 0.25, 0.98);
          if (cutDt < 1.05) {
            const cfe = cutDt > 0 ? U.easeOutExpo(cutDt / 1.05) : 0;
            pushDeityTentacle(fx3d, sprites, at, {
              ...TENTACLES[0],
              x1: TENTACLES[0].x1 + 145 * cfe, y1: TENTACLES[0].y1 + 115 * cfe, z1: U.lerp(TENTACLES[0].z1, -565, cfe),
              progress: cutDt > 0 ? Math.max(0.10, 0.96 - cfe * 0.76) : U.easeOutCubic(t0Prog),
              scorch: cutDt > 0 ? 1.0 : 0.0, severed: cutDt > 0.06, alpha: cutDt > 0 ? (1 - cfe * cfe) : 1.0, speed: 9.5,
            });
          }
          for (let ti = 1; ti < TENTACLES.length; ti++) {
            const p = U.clamp((realT - 2.65 - (ti - 1) * 0.18) / 2.15, 0.0, 0.62);
            if (p > 0.02) pushDeityTentacle(fx3d, sprites, at, { ...TENTACLES[ti], progress: U.easeOutCubic(p), speed: 6.4 + ti * 0.4 });
          }
          pushSakugaSlash(fx3d, extraParticles, realT, 3.15, { dur: 0.36, x0: -110, y0: 20, z0: -328, x1: 125, y1: 158, z1: -355, riftW: 48, slashW: 340, slashH: 78, tilt: 0.56, color: [0.22, 0.96, 1.0], color2: [1.0, 0.94, 0.54], hitStar: 82, cone: true, coneLen: 185, coneW: 120, ring: true, ringRad: 155, hitX: 8, hitY: 88, hitZ: -348, sparks: 92, sparkSpeed: 450, seed: 5031 });
          camX = U.lerp(225, -188, U.easeInOutCubic(u)); camY = U.lerp(62, 52, u); camZ = U.lerp(-142, -168, u);
          tx = U.lerp(24, -18, u); ty = U.lerp(108, 72, u); tz = U.lerp(-495, -365, u); fov = U.lerp(54, 48, u); roll = -0.028 * Math.sin(u * Math.PI);
        } else {
          // 4.40 - 7.50s：四触贴身合围逼退！低仰斜侧压迫特写，去掉糊脚大灰云，以火花震波显紧张感！
          const le = U.easeOutCubic(U.clamp((realT - 4.40) / 3.10, 0, 1));
          const stepBack = U.easeOutCubic(U.clamp((realT - 4.40) / 1.35, 0, 1));
          heroX = U.lerp(-52, 32, stepBack);
          heroZ = U.lerp(-322, -305, le); heroY = realT < 5.10 ? Math.sin(U.clamp((realT - 4.40) / 0.70, 0, 1) * Math.PI) * 16 : 0;
          heroTex = realT < 5.75 ? 'hero_guard_blue_1' : 'hero_guard_blue_2';
          if (realT >= 5.90) { heroSX = 1.06; heroSY = 0.94; heroRotZ = -0.07; }
          camX = U.lerp(-188, 142, U.easeInOutCubic(le)); camY = U.lerp(52, 46, le); camZ = U.lerp(-168, -172, le);
          tx = U.lerp(-18, 28, le); ty = U.lerp(72, 62, le); tz = U.lerp(-365, -352, le);
          fov = U.lerp(48, 45, le); roll = -0.032 * le; vignette = U.lerp(0.54, 0.74, le); heartPulse = 0.30 * le;
          for (let ti = 1; ti < TENTACLES.length; ti++) {
            const tc = TENTACLES[ti];
            const prog = U.clamp(0.48 + ((realT - 4.40 - (ti - 1) * 0.14) / 2.20) * 0.51, 0.48, 0.99);
            pushDeityTentacle(fx3d, sprites, at, { ...tc, progress: U.easeOutCubic(prog), speed: 7.2 + ti * 0.4 });
          }
          pushContinuousSparks(extraParticles, at, 32, 48, -322, 42, 135, 98, [1.0, 0.18, 0.46], [0.68, 0.08, 0.34], 5042);
          flashLight = [0.82 * le, 0.14, 0.36];
        }
        fx3d.push({ type: 'ring', x: heroX, y: 6, z: heroZ, radius: 50 + Math.sin(at * 6) * 4, color: [0.30, 0.92, 1.0], alpha: 0.54, emissive: 0.92, param: at * 3 });
        pushContinuousSparks(extraParticles, at, heroX, 34, heroZ, 32, 85, 110, [0.28, 0.94, 1.0], [1.0, 0.80, 0.22], 5001);
      }

      // =========================================================================
      // S5-02 (7.50 - 19.50s)：8.32s 青金爆种零切歌震飞触手 + 实劈巨神胸口 → 胸口灼伤特写惊骇顿悟 × 唤金焰齐冲！
      // =========================================================================
      else if (realT < 19.50) {
        if (realT < 8.32) {
          // 0.82s 低仰近景沉腰蓄爆，青金星芒在刀锋凝聚！
          const cu = (realT - 7.50) / 0.82;
          heroX = 32; heroZ = -305; heroY = 0; heroTex = cu < 0.5 ? 'hero_purify_2' : 'hero_purify_3';
          heroSX = 1.0 + cu * 0.14; heroSY = 1.0 - cu * 0.12;
          camX = U.lerp(142, 96, U.easeInQuad(cu)); camY = U.lerp(46, 40, cu); camZ = U.lerp(-172, -198, U.easeInQuad(cu));
          tx = 32; ty = 46; tz = -308; fov = U.lerp(45, 37, U.easeInQuad(cu));
          vignette = U.lerp(0.74, 0.85, cu); exposure = U.lerp(1.05, 0.88, cu);
          for (let ti = 1; ti < TENTACLES.length; ti++) {
            pushDeityTentacle(fx3d, sprites, at, { ...TENTACLES[ti], progress: 0.99, speed: 8.2 + ti * 0.5 });
          }
          fx3d.push({ type: 'ring', x: heroX, y: 8, z: heroZ, radius: U.lerp(135, 34, U.easeInQuad(cu)), color: [0.24, 0.94, 1.0], alpha: 0.88, emissive: 1.32, param: at * 6.5 });
          fx3d.push({ type: 'star', x: heroX, y: 44, z: heroZ + 8, radius: 14 + cu * 44, param: at * 8, color: [0.42, 0.98, 1.0], alpha: 0.92, emissive: 1.48 });
          clashLight = [heroX, 55, heroZ, 1.7 * cu]; clashColor = [0.34, 0.96, 1.0];
        } else if (realT < 11.80) {
          // 8.32 - 11.80s：青金爆种零切歌起燃《雪華繚乱》！删去丑陋铁丝圈，以磅礴低平冲击巨浪弹飞全部触手 + 9.90s 大斜角实劈巨神胸口！
          const bdt = realT - 8.32;
          const bu = bdt / 3.48;
          const pullE = U.easeOutExpo(U.clamp(bdt / 1.35, 0, 1));
          heroX = 32; heroZ = -305; heroY = bdt < 0.72 ? Math.sin((bdt / 0.72) * Math.PI) * 34 : 0;
          heroTex = bdt < 0.70 ? 'hero_purify_5' : (realT < 9.15 ? 'hero_tenchi_4' : 'hero_tenchi_5');
          heroGlow = 2.45;
          // 镜头拉至大殿右侧 55° 宏伟斜广角，同时把爆种弹飞触手 + 刀气横贯神殿劈中巨神胸口拍得一清二楚！
          camX = U.lerp(96, 268, pullE); camY = U.lerp(42, 128, pullE); camZ = U.lerp(-185, -135, pullE);
          tx = U.lerp(32, 0, pullE); ty = U.lerp(56, 168, pullE); tz = U.lerp(-315, -560, pullE); fov = U.lerp(44, 59, pullE);
          fogClear = [heroX, 40, heroZ, burstU(bdt, 0.80, 6.0) * 1450];
          if (bdt < 2.15) {
            const fu = bdt / 2.15; const fe = U.easeOutExpo(fu);
            for (let ti = 1; ti < TENTACLES.length; ti++) {
              const tc = TENTACLES[ti];
              pushDeityTentacle(fx3d, sprites, at, {
                ...tc, x1: tc.x1 + (ti % 2 === 0 ? 1 : -1) * (195 + ti * 32) * fe, y1: tc.y1 + (165 + ti * 28) * fe, z1: U.lerp(tc.z1, -645, fe),
                progress: Math.max(0.08, 0.98 - fe * 0.80), scorch: 1.0, severed: bdt > 0.25, alpha: (1 - fu * fu), speed: 15.0,
              });
            }
          }
          const shockU = burstU(bdt, 0.85, 5.8);
          if (bdt < 1.65) {
            const sa = 1 - bdt / 1.65;
            fx3d.push({ type: 'shock', x: heroX, y: 14, z: heroZ, radius: 55 + shockU * 450, color: [0.20, 0.94, 1.0], alpha: sa * 0.94, emissive: 1.48 });
            fx3d.push({ type: 'impactring', x: heroX, y: 68, z: heroZ, radius: 48 + shockU * 410, tiltX: 1.42, tiltZ: 0.18, param: bdt * 6, color: [1.0, 0.84, 0.26], alpha: sa * 0.86, emissive: 1.38 });
            fx3d.push({ type: 'debris', x: heroX, y: 50, z: heroZ - 70, radius: 220, color: [0.36, 0.96, 1.0], alpha: sa * 0.85, emissive: 0.60, param: Math.min(1, bdt / 1.10), sweep: [Math.min(1, bdt / 1.10), 5116] });
          }
          pushRisingFeathers(fx3d, at, heroX, heroZ, 26, 360, 290, 14, 390, (1 - bu * 0.25) * 0.88, 5120);
          pushSparkBurst(extraParticles, realT, 8.32, 1.35, heroX, 55, heroZ - 18, 135, 530, [0.28, 0.96, 1.0], [1.0, 0.84, 0.28], 5116);
          // 9.15s 挥出贯穿大殿的青金巨型月牙剑波，9.90s 实打实斩裂巨神胸膛后于 10.15s 散裂为灼伤剑痕！
          if (realT >= 9.15 && realT < 11.60) {
            const wu = U.clamp((realT - 9.15) / 0.75, 0, 1);
            if (realT < 10.18) {
              fx3d.push({ type: 'slash', x: U.lerp(heroX, 0, wu), y: U.lerp(66, 222, wu), z: U.lerp(heroZ - 30, -692, U.easeOutCubic(wu)), w: 260 + wu * 280, h: 112, tilt: 0.28, blend: 'alpha', inkEdge: true, color: [0.22, 0.94, 1.0], alpha: U.window(realT, 9.15, 10.18, 0.05, 0.22), emissive: 1.32 });
            }
            pushSakugaSlash(fx3d, extraParticles, realT, 9.90, { dur: 0.44, sweepDur: 0.044, tailLag: 0.022, x0: -255, y0: 325, z0: -655, x1: 255, y1: 115, z1: -675, riftW: 68, slashW: 540, slashH: 118, tilt: -0.38, color: [0.22, 0.94, 1.0], color2: [1.0, 0.94, 0.56], hitStar: 112, cone: true, coneDur: 0.26, coneLen: 330, coneW: 205, ring: true, ringRad: 290, hitX: deityRecoilX, hitY: 222, hitZ: -670, sparks: 145, sparkSpeed: 490, seed: 5134 });
            if (realT >= 10.05) {
              const ba2 = U.clamp((realT - 10.05) / 0.45, 0, 1);
              fx3d.push({ type: 'rift', x0: -175 + deityRecoilX * 0.4, y0: 295, z0: -685, x1: 175 + deityRecoilX * 0.4, y1: 148, z1: -685, width: 28 * ba2, sweep: [0.05, 0.95], color: [0.24, 0.96, 1.0], alpha: 0.88 * ba2, emissive: 1.45, param: at * 6 });
              pushContinuousSparks(extraParticles, at, deityRecoilX * 0.4, 222, -678, 46, 145, 120, [0.28, 0.96, 1.0], [1.0, 0.82, 0.28], 5139);
            }
          }
          clashLight = [0, 180, -520, 2.0 * Math.exp(-bdt * 1.0)]; clashColor = [0.32, 0.94, 1.0];
          flashLight = [0.52 * Math.exp(-bdt * 0.9), 1.18 * Math.exp(-bdt * 0.9), 1.38 * Math.exp(-bdt * 0.9)];
        } else if (realT < 14.35) {
          // 11.80 - 14.35s：★ 巨神胸口灼伤特写！亲眼目睹青金剑痕在神躯胸膛滋滋燃灼，真正演出“竟然真的伤到神格了”！★
          const cu = (realT - 11.80) / 2.55;
          const ce = U.easeOutCubic(cu);
          heroX = 24; heroZ = -325; heroY = 0; heroTex = 'hero_tenchi_1';
          deityTremble = Math.max(deityTremble, 7.5 * (1 - cu * 0.4));
          deityScorch = Math.max(deityScorch, 0.52 * (1 - cu * 0.25));
          deityWingSpread = 0.85 - ce * 0.20;
          camX = U.lerp(-145, -72, ce); camY = U.lerp(132, 178, ce); camZ = U.lerp(-355, -425, ce);
          tx = 0; ty = U.lerp(225, 242, ce); tz = -728; fov = U.lerp(48, 42, ce); roll = 0.025 * (1 - ce);
          // 胸口灼痛青金刀痕 + 嘶嘶燃起的蓝金神火火星！
          const burnP = 0.78 + 0.22 * Math.sin(at * 18);
          fx3d.push({ type: 'rift', x0: -175, y0: 295, z0: -685, x1: 175, y1: 148, z1: -685, width: 32 * burnP, sweep: [0.05, 0.95], color: [0.24, 0.96, 1.0], alpha: 0.92 * (1 - cu * 0.25), emissive: 1.50, param: at * 6 });
          fx3d.push({ type: 'rift', x0: -145, y0: 278, z0: -682, x1: 145, y1: 162, z1: -682, width: 14 * burnP, sweep: [0.08, 0.92], color: [1.0, 0.88, 0.36], alpha: 0.88 * (1 - cu * 0.25), emissive: 1.60, param: -at * 7 });
          sprites.push({ tex: 'fx_zankon_' + (Math.floor(at * 10) % 5), x: 0, y: 145, z: -676, w: 265, h: 165, rotZ: -0.36, billboard: true, additive: true, writeDepth: false, alpha: 0.75 * (1 - cu * 0.35), tint: [0.35, 0.96, 1.0], emissive: 0.85, ignoreFog: 0.60 });
          pushContinuousSparks(extraParticles, at, 0, 222, -678, 68, 165, 130, [0.28, 0.96, 1.0], [1.0, 0.82, 0.28], 5148);
          clashLight = [0, 222, -675, 1.8]; clashColor = [0.32, 0.96, 1.0];
        } else if (realT < 16.60) {
          // 14.35 - 16.60s：极精悍 2.25s 震撼 Boss POV 俯瞰（干掉廉价蚊香圈，纯以气场光环与漫天金羽凸显威慑！）
          const ret = U.easeOutCubic((realT - 14.35) / 2.25);
          showDeity = false;
          heroX = 22; heroZ = -325; heroY = 0; heroTex = 'hero_tenchi_1'; heroGlow = 2.30;
          camX = U.lerp(28, -22, ret); camY = U.lerp(245, 290, ret); camZ = U.lerp(-555, -665, ret);
          tx = heroX; ty = 52; tz = heroZ; fov = U.lerp(42, 50, ret);
          bossPov = { alpha: 1.0, pulse: 0.75, shock: 1.0 };
          fx3d.push({ type: 'ring', x: heroX, y: 8, z: heroZ, radius: 72 + Math.sin(at * 9) * 8, color: [0.24, 0.94, 1.0], alpha: 0.86, emissive: 1.25, param: at * 4.5 });
          fx3d.push({ type: 'ring', x: heroX, y: 12, z: heroZ, radius: 112 + Math.cos(at * 7) * 10, color: [1.0, 0.82, 0.24], alpha: 0.62, emissive: 1.15, param: -at * 3.8 });
          pushRisingFeathers(fx3d, at, heroX, heroZ, 22, 260, 220, 12, 240, 0.88, 5128);
          pushContinuousSparks(extraParticles, at, heroX, 38, heroZ, 56, 120, 150, [0.28, 0.94, 1.0], [1.0, 0.82, 0.24], 5165);
        } else {
          // 16.60 - 19.50s：45° 低仰近景英雄特写 -> 17.40s 唤金焰现影 -> 18.55s 双人俯冲极速开战！
          const su = (realT - 16.60) / 2.90;
          const sp = U.easeOutExpo(U.clamp((realT - 17.40) / 0.60, 0, 1));
          const diveU = U.clamp((realT - 18.55) / 0.95, 0, 1);
          const de = U.easeInQuad(diveU);
          heroX = U.lerp(22, 68, sp) + de * 42;
          heroZ = U.lerp(-325, -365, de);
          heroY = diveU > 0 ? Math.sin(diveU * Math.PI * 0.65) * 32 : 0;
          heroTex = diveU > 0.12 ? 'hero_tenchi_2' : (realT >= 17.20 && realT < 17.90 ? 'hero_purify_4' : 'hero_tenchi_1');
          heroRotZ = -0.18 * de;
          if (realT >= 17.40) {
            shadow = { x: U.lerp(22, -76, sp) - de * 38, y: heroY * 0.9, z: U.lerp(-328, -368, de), tex: diveU > 0.12 ? 'hero_tenchi_2' : 'hero_tenchi_1', flipX: true, rotZ: 0.18 * de, alpha: sp };
          }
          if (diveU > 0.05) {
            pushTrailRibbon(fx3d, (s) => [68 + U.easeInQuad(s) * 42, Math.sin(s * Math.PI * 0.65) * 32 + 24, U.lerp(-325, -365, U.easeInQuad(s))], diveU, 0.60, 16, 12, 2, 0, [0.22, 0.96, 1.0], 0.90, 1.32);
            pushTrailRibbon(fx3d, (s) => [-76 - U.easeInQuad(s) * 38, Math.sin(s * Math.PI * 0.65) * 28 + 24, U.lerp(-328, -368, U.easeInQuad(s))], diveU, 0.60, 16, 12, 2, 0, [1.0, 0.80, 0.22], 0.90, 1.32);
          }
          camX = U.lerp(-128, 138, U.easeInOutCubic(su)); camY = U.lerp(52, 60, su); camZ = U.lerp(-188, -172, su);
          tx = 0; ty = U.lerp(58, 92, su); tz = U.lerp(-365, -495, su); fov = U.lerp(48, 54, su);
          if (realT >= 17.40 && realT < 18.15) {
            const rdt = realT - 17.40;
            fx3d.push({ type: 'shock', x: 0, y: 12, z: -328, radius: 36 + burstU(rdt, 0.55, 6.2) * 300, color: [1.0, 0.82, 0.24], alpha: (1 - rdt / 0.75) * 0.86, emissive: 1.35 });
          }
          pushContinuousSparks(extraParticles, at, 0, 35, -335, 52, 145, 130, [0.26, 0.94, 1.0], [1.0, 0.80, 0.22], 5218);
        }
      }

      // =========================================================================
      // S5-03 (19.50 - 36.00s)：★ 侧低角极速突阵 → 贴脸三机位青刀「旋风七连斩」→ 高空俯冲「青金兜割」！★
      // =========================================================================
      else if (realT < 36.00) {
        if (realT < 23.50) {
          // 19.50 - 23.50s：大侧低角跟拍双影贴地 Z 字突进直杀 Boss 脚下 (z: -365 -> -628)，原版锯齿雷霆与双血矛紧贴脚跟炸裂！
          const u = (realT - 19.50) / 4.00;
          const runPos = (gu, sgn) => {
            const gz = U.lerp(-365, -628, U.easeInOutCubic(gu));
            const gx = sgn * (Math.cos(gu * Math.PI * 2.5) * 135);
            const gy = Math.abs(Math.sin(gu * Math.PI * 4.0)) * 46;
            return [gx, gy, gz];
          };
          const hp = runPos(u, 1), spPos = runPos(u, -1);
          const hpNext = runPos(Math.min(1, u + 0.03), 1);
          heroX = hp[0]; heroY = hp[1]; heroZ = hp[2];
          heroTex = heroY > 14 ? 'hero_tenchi_2' : 'hero_tenchi_1';
          heroFlipX = hpNext[0] < hp[0]; heroRotZ = heroFlipX ? 0.18 : -0.18;
          shadow = { x: spPos[0], y: spPos[1], z: spPos[2] - 8, tex: heroTex, flipX: !heroFlipX, rotZ: -heroRotZ, alpha: 0.95 };
          // 纤细锋锐的青/金剑气丝带（wHead=11，绝不再成粗白卫生纸！）
          pushTrailRibbon(fx3d, (s) => { const p = runPos(s, 1); return [p[0], p[1] + 22, p[2]]; }, u, 0.24, 18, 11, 2, 0, [0.20, 0.94, 1.0], 0.90, 1.28);
          pushTrailRibbon(fx3d, (s) => { const p = runPos(s, -1); return [p[0], p[1] + 22, p[2] - 8]; }, u, 0.24, 18, 11, 2, 0, [1.0, 0.78, 0.20], 0.90, 1.28);
          pushAfterimages(sprites, heroTex, 3, (gu) => runPos(gu, 1), u, 0.030, heroW, heroH, heroFlipX, heroRotZ, [0.24, 0.94, 1.0], 0.44);
          camX = U.lerp(245, 285, u); camY = U.lerp(66, 82, u); camZ = heroZ + 225;
          tx = 0; ty = 115; tz = -665; fov = 56; roll = (u - 0.5) * 0.042;
          if (realT >= 20.00 && realT < 21.65) {
            const tu = U.clamp((realT - 20.00) / 0.65, 0, 1);
            fx3d.push({ type: 'telegraph', x0: -95, y0: 4, z0: -680, x1: -95, y1: 4, z1: -320, width: 108, color: [0.88, 0.22, 1.0], alpha: tu * 0.74, emissive: 1.25, param: realT * 8 });
            if (realT >= 20.65) {
              const ba = 1 - (realT - 20.65) / 1.00;
              const tf = Math.min(2, Math.floor((realT - 20.65) * 9));
              sprites.push({ tex: 'efx_thunder_' + tf, x: -95, y: 0, z: -455, w: 195, h: 480, billboard: true, additive: true, writeDepth: false, alpha: ba * 0.96, tint: [1.05, 0.72, 1.25], emissive: 0.95, ignoreFog: 0.65 });
              fx3d.push({ type: 'bolt', x0: -95, y0: 760, z0: -455, x1: -95, y1: 0, z1: -455, width: 32, param: Math.floor(at * 24), color: [0.86, 0.34, 1.0], alpha: ba * 0.85, emissive: 1.60 });
              fx3d.push({ type: 'shock', x: -95, y: 12, z: -455, radius: 45 + (1 - ba) * 245, color: [0.88, 0.36, 1.0], alpha: ba, emissive: 1.40 });
            }
          }
          if (realT >= 21.50 && realT < 22.95) {
            const su = U.clamp((realT - 21.50) / 0.38, 0, 1);
            const sa = 1 - U.smoothstep(22.25, 22.95, realT);
            fx3d.push({ type: 'spear', x0: 215, y0: 265, z0: -660, x1: U.lerp(185, -135, su), y1: U.lerp(220, 22, su), z1: -495, width: 48, param: 21.8, color: [1.0, 0.08, 0.28], alpha: sa, emissive: 1.38 });
            fx3d.push({ type: 'spear', x0: -215, y0: 240, z0: -660, x1: U.lerp(-185, 145, su), y1: U.lerp(200, 26, su), z1: -525, width: 44, param: 22.1, color: [1.0, 0.12, 0.32], alpha: sa, emissive: 1.35 });
          }
        } else if (realT < 31.20) {
          // 23.50 - 31.20s：★ 真·贴脸三机位切镜「旋风七连斩」（纯正青刀帧 + 纤细剑气拖尾 + 刀光精准从落刀点切入巨神！）★
          const u = (realT - 23.50) / 7.70;
          const hst = evalComboStrike(at, WHIRL_HITS, false);
          const sst = evalComboStrike(at, WHIRL_HITS, true);
          heroX = hst.pos[0]; heroY = hst.pos[1]; heroZ = hst.pos[2];
          heroFlipX = hst.flipX; heroRotZ = hst.rotZ;
          // 100% 纯正青刀天姬动作循环（彻底剔除红刀 hero_enbu_*！）
          const slashTexList = ['hero_atk_blue_3', 'hero_atk_blue_5', 'hero_tenchi_5', 'hero_counter_blue_5'];
          heroTex = hst.phase === 'slash'
            ? slashTexList[hst.idx % slashTexList.length]
            : (hst.phase === 'windup' ? 'hero_tenchi_4' : 'hero_tenchi_2');
          const sTex = sst.phase === 'slash'
            ? slashTexList[(sst.idx + 1) % slashTexList.length]
            : 'hero_tenchi_2';
          shadow = { x: sst.pos[0], y: sst.pos[1], z: sst.pos[2], tex: sTex, flipX: sst.flipX, rotZ: sst.rotZ, alpha: 0.96 };

          // 锋利纤细双色 3D 剑气丝带（绝不过曝成白面条！）+ 3 重残影
          pushTrailRibbon(fx3d, (s) => { const p = evalComboStrike(23.50 + s * 7.70, WHIRL_HITS, false).pos; return [p[0], p[1] + 24, p[2]]; }, u, 0.068, 18, 11, 2, 0, [0.18, 0.94, 1.0], 0.92, 1.24);
          pushTrailRibbon(fx3d, (s) => { const p = evalComboStrike(23.50 + s * 7.70, WHIRL_HITS, true).pos; return [p[0], p[1] + 24, p[2]]; }, u, 0.068, 18, 11, 2, 0, [1.0, 0.78, 0.20], 0.92, 1.24);
          pushAfterimages(sprites, heroTex, 3, (gu) => evalComboStrike(23.50 + gu * 7.70, WHIRL_HITS, false).pos, u, 0.012, heroW, heroH, heroFlipX, heroRotZ, [0.24, 0.96, 1.0], 0.42);

          // 三段电影动作切镜：右低仰贴脸近景 -> 左高空斜俯掠拍 -> 正面广角仰拍重斩！
          if (realT < 25.35) {
            const cu = (realT - 23.50) / 1.85;
            camX = U.lerp(265, 225, cu); camY = U.lerp(68, 92, cu); camZ = U.lerp(-385, -345, cu);
            tx = deityRecoilX * 0.35; ty = U.lerp(115, 145, cu); tz = -665; fov = 52; roll = -0.025;
          } else if (realT < 28.20) {
            const cu = (realT - 25.35) / 2.85;
            camX = U.lerp(-275, -215, cu); camY = U.lerp(245, 195, cu); camZ = U.lerp(-365, -325, cu);
            tx = deityRecoilX * 0.35; ty = U.lerp(205, 185, cu); tz = -675; fov = 54; roll = 0.030;
          } else {
            const cu = (realT - 28.20) / 3.00;
            camX = U.lerp(-125, 155, U.easeInOutCubic(cu)); camY = U.lerp(82, 118, cu); camZ = U.lerp(-285, -235, cu);
            tx = deityRecoilX * 0.35; ty = 192; tz = -675; fov = U.lerp(56, 54, cu); roll = Math.sin(cu * Math.PI) * -0.028;
          }

          // 7 道贴脸锐利刀光（每斩中心精准锁在美铃落刀处切入 Boss！）
          for (let wi = 0; wi < WHIRL_HITS.length - 1; wi++) {
            const wh = WHIRL_HITS[wi];
            const sgn = wi % 2 === 0 ? 1 : -1;
            const cx = wh.hitX + deityRecoilX * 0.5;
            pushSakugaSlash(fx3d, extraParticles, realT, wh.t, {
              dur: wh.heavy ? 0.48 : 0.40,
              x0: cx - sgn * 220, y0: wh.hitY + 95, z0: -645, x1: cx + sgn * 220, y1: Math.max(24, wh.hitY - 85), z1: -685,
              riftW: wh.heavy ? 76 : (44 + wi * 3), slashW: wh.w, slashH: wh.heavy ? 128 : 88, tilt: wh.tilt,
              color: wh.col, color2: [1.0, 0.96, 0.78], hitStar: wh.heavy ? 120 : 80,
              cone: wh.heavy || wi % 2 === 1, coneDur: 0.24, coneLen: wh.heavy ? 320 : 220, coneW: wh.heavy ? 210 : 150,
              ring: wh.heavy || wi % 3 === 2, ringRad: wh.heavy ? 290 : 195,
              hitX: cx, hitY: wh.hitY, hitZ: -672, sparks: wh.heavy ? 145 : 78, sparkSpeed: 470, seed: 5235 + wi * 17,
            });
          }
          pushContinuousSparks(extraParticles, at, 0, 165, -635, 48, 220, 160, [0.24, 0.96, 1.0], [1.0, 0.82, 0.24], 5299);
        } else {
          // 31.20 - 36.00s：高空侧俯腾跃蓄力 -> 32.70s 低仰广角清晰「青金兜割」（去掉黑墨糊屏！）-> 利落后空翻落地！
          if (realT < 32.70) {
            const ju = U.clamp((realT - 31.20) / 1.50, 0, 1);
            heroX = U.lerp(64, 0, U.easeOutCubic(ju));
            heroZ = U.lerp(-555, -618, ju);
            heroY = 65 + Math.sin(ju * Math.PI * 0.78) * 235;
            heroTex = ju < 0.55 ? 'hero_tenchi_2' : 'hero_tenchi_4';
            heroRotZ = -0.24 * ju;
            shadow = { x: U.lerp(-86, -112, ju), y: 48 + Math.sin(ju * Math.PI * 0.78) * 145, z: -585, tex: 'hero_tenchi_2', flipX: true, alpha: 0.94 };
            pushTrailRibbon(fx3d, (s) => [U.lerp(64, 0, s), 65 + Math.sin(s * Math.PI * 0.78) * 235 + 24, U.lerp(-555, -618, s)], ju, 0.50, 18, 14, 3, 0, [0.22, 0.96, 1.0], 0.94, 1.40);
            fx3d.push({ type: 'ring', x: heroX, y: heroY + 26, z: heroZ, radius: U.lerp(125, 38, ju), tiltX: 1.48, tiltZ: 0.2, param: at * 9, color: [0.34, 0.98, 1.0], alpha: 0.86, emissive: 1.38 });
            camX = U.lerp(215, 255, ju); camY = U.lerp(185, 285, ju); camZ = U.lerp(-285, -355, ju);
            tx = 0; ty = U.lerp(195, 265, ju); tz = -665; fov = U.lerp(54, 46, ju);
          } else {
            const pu = U.clamp((realT - 32.70) / 3.30, 0, 1);
            const flipU = U.clamp((realT - 32.90) / 1.60, 0, 1);
            heroX = U.lerp(0, -72, U.easeOutCubic(pu));
            heroZ = U.lerp(-618, -398, U.easeOutCubic(flipU));
            heroY = Math.max(0, U.lerp(215, 0, flipU) + Math.sin(flipU * Math.PI) * 55);
            heroTex = flipU < 0.72 ? 'hero_tenchi_5' : 'hero_guard_blue_2';
            heroRotZ = flipU < 0.85 ? -flipU * 0.45 : 0;
            shadow = { x: U.lerp(-112, -148, pu), y: Math.max(0, U.lerp(130, 0, flipU)), z: U.lerp(-585, -408, U.easeOutCubic(flipU)), tex: 'hero_guard_blue_2', flipX: true, alpha: 0.94 };
            // 清晰震撼的青金兜割纵裂（告别黑墨糊块，保留空间劈裂 splitCut + 冲天剑芒！）
            pushSakugaSlash(fx3d, extraParticles, realT, 32.70, { dur: 0.50, x0: 45, y0: 490, z0: -640, x1: -45, y1: 18, z1: -680, riftW: 92, slashW: 640, slashH: 138, tilt: 1.48, color: [0.22, 0.96, 1.0], color2: [1.0, 0.96, 0.62], hitStar: 138, cone: true, coneDur: 0.28, coneLen: 380, coneW: 235, ring: true, ringRad: 345, hitX: deityRecoilX, hitY: 225, hitZ: -675, sparks: 175, sparkSpeed: 540, seed: 5378 });
            if (realT < 33.90) {
              const ba = 1 - (realT - 32.70) / 1.20;
              fx3d.push({ type: 'beam', x0: deityRecoilX, y0: 0, z0: -675, x1: deityRecoilX, y1: 680, z1: -675, width: 82 * ba, color: [0.28, 0.96, 1.0], alpha: ba * 0.72, emissive: 1.48 });
              fx3d.push({ type: 'shock', x: deityRecoilX, y: 14, z: -675, radius: 75 + (1 - ba) * 380, color: [0.30, 0.96, 1.0], alpha: ba * 0.85, emissive: 1.42 });
            }
            if (realT >= 34.45) {
              fx3d.push({ type: 'telegraph', x0: -72, y0: 4, z0: -680, x1: -72, y1: 4, z1: -340, width: 120, color: [1.0, 0.12, 0.34], alpha: U.clamp((realT - 34.45) / 1.20, 0, 1) * 0.78, emissive: 1.30, param: realT * 9 });
            }
            camX = U.lerp(225, -245, U.easeInOutCubic(pu)); camY = U.lerp(66, 76, pu); camZ = U.lerp(-255, -295, pu);
            tx = U.lerp(0, -18, pu); ty = U.lerp(215, 102, pu); tz = U.lerp(-655, -525, pu); fov = U.lerp(56, 54, pu);
          }
        }
      }

      // =========================================================================
      // S5-04 (36.00 - 51.00s)：★ 大斜角六连魔矛极限弹反 × 真·脚踏悬浮魔矛突脸 × 清晰爆裂「青金大十字破军」！★
      // =========================================================================
      else if (realT < 51.00) {
        if (realT < 42.80) {
          const parryList = [37.40, 38.25, 39.10, 39.95, 40.80, 41.75];
          const laneX = [-72, 74, -56, 66, -42, 0];
          const heroLanePts = [
            [36.00, -72], [37.10, -72], [37.95, 74], [38.80, -56], [39.65, 66], [40.50, -42], [41.45, 0], [42.80, 0],
          ];
          heroX = evalCurve(realT, heroLanePts);
          heroZ = -395;
          let activeParry = -1, stepJump = 0;
          for (let i = 0; i < parryList.length; i++) {
            const dt = realT - parryList[i];
            if (dt >= -0.14 && dt < 0.34) activeParry = i;
            if (dt >= -0.32 && dt < 0.02) stepJump = Math.max(stepJump, Math.sin(((dt + 0.32) / 0.34) * Math.PI) * 26);
          }
          heroY = stepJump;
          heroTex = activeParry >= 0
            ? (activeParry === 5 ? 'hero_guard_blue_2' : (activeParry % 3 === 0 ? 'hero_counter_blue_2' : (activeParry % 3 === 1 ? 'hero_counter_blue_5' : 'hero_counter_blue_7')))
            : 'hero_guard_blue_2';
          heroFlipX = activeParry >= 0 ? (activeParry % 2 === 1) : (heroX > 15);
          heroRotZ = activeParry >= 0 ? (activeParry % 2 === 0 ? -0.14 : 0.14) : 0;
          shadow = { x: heroX > 0 ? heroX - 108 : heroX + 108, y: stepJump * 0.7, z: -408, tex: activeParry >= 0 ? 'hero_counter_blue_5' : 'hero_guard_blue_1', flipX: !heroFlipX, alpha: 0.94 };

          if (realT < 39.40) {
            // 前 3 矛：左前 60° 大侧角动作机位！斜穿飞来的猩红血矛与美铃弹反火花纵深感拉满！
            const su = (realT - 36.00) / 3.40;
            camX = U.lerp(-255, -215, su); camY = U.lerp(76, 66, su); camZ = U.lerp(-295, -265, su);
            tx = heroX * 0.30; ty = 102; tz = -535; fov = 54; roll = -0.024 + su * 0.036;
          } else {
            // 后 3 矛：右后 45° 高过肩动感追焦，画面通透清晰不贴脸！
            const pu = (realT - 39.40) / 3.40;
            camX = U.lerp(185, 152, pu) + heroX * 0.35;
            camY = U.lerp(76, 68, pu);
            camZ = heroZ + U.lerp(185, 168, pu);
            tx = heroX * 0.25; ty = U.lerp(88, 108, pu); tz = -620;
            fov = U.lerp(54, 52, pu); roll = -0.020 + pu * 0.040;
          }

          for (let i = 0; i < parryList.length; i++) {
            const pt = parryList[i];
            const lx = laneX[i];
            const sx0 = (i % 2 === 0 ? -1 : 1) * (150 + (i % 3) * 42);
            const sy0 = 195 + (i % 3) * 50;
            const deflectEnd = i === 5 ? 42.84 : pt + 0.55;
            if (realT >= pt - 0.58 && realT < pt + 0.04) {
              const fu = U.clamp((realT - (pt - 0.58)) / 0.58, 0, 1);
              // 刚体魔矛从 Boss 手中直贯飞向美铃，首帧即具完整矛身长度绝不闪烁！
              const headU = 0.25 + 0.75 * fu;
              const tailU = Math.max(0, headU - 0.55);
              fx3d.push({
                type: 'spear',
                x0: U.lerp(sx0, lx, tailU), y0: U.lerp(sy0, 52, tailU), z0: U.lerp(-670, heroZ - 16, tailU),
                x1: U.lerp(sx0, lx, headU), y1: U.lerp(sy0, 52, headU), z1: U.lerp(-670, heroZ - 16, headU),
                width: 46, param: pt, color: [1.0, 0.10, 0.30], alpha: 0.98, emissive: 1.45,
              });
            } else if (realT >= pt + 0.04 && realT < deflectEnd) {
              const df = U.clamp((realT - pt - 0.04) / 0.51, 0, 1);
              const side = i % 2 === 0 ? 1 : -1;
              if (i === 5) {
                // 第 6 矛被美铃挑停悬浮在中轴，通体转为炽盛青金神矛直指巨神胸口（持续悬浮至 42.80s 无缝衔接踏矛冲顶，绝不闪烁消失！）
                fx3d.push({ type: 'spear', x0: 0, y0: 46, z0: -405, x1: 0, y1: 196, z1: -632, width: 48, param: pt + 2, color: [0.36, 0.96, 1.0], alpha: 0.98, emissive: 1.62 });
              } else {
                // 保持刚体长矛恒定有效长度 220 单位沿弹反方向飞出，彻底消灭 df=0 首帧零长度消失穿帮！
                const dirX = side * 0.72, dirY = 0.52, dirZ = -0.46;
                const travel = df * 290;
                const tailX = lx + dirX * travel;
                const tailY = 52 + dirY * travel;
                const tailZ = (heroZ - 16) + dirZ * travel;
                fx3d.push({
                  type: 'spear',
                  x0: tailX, y0: tailY, z0: tailZ,
                  x1: tailX + dirX * 220, y1: tailY + dirY * 220, z1: tailZ + dirZ * 220,
                  width: 36 * (1 - df * 0.62), param: pt + 1, color: [0.46, 0.96, 1.0], alpha: (1 - df) * 0.92, emissive: 1.52,
                });
              }
            }
            pushSakugaSlash(fx3d, extraParticles, realT, pt, { dur: 0.28, x0: lx - 98, y0: 94, z0: heroZ - 18, x1: lx + 98, y1: 18, z1: heroZ - 22, riftW: 34, slashW: 245, slashH: 56, tilt: i % 2 === 0 ? 0.48 : -0.48, color: i % 2 === 0 ? [0.28, 0.96, 1.0] : [1.0, 0.82, 0.24], hitStar: i === 5 ? 74 : 58, ring: true, ringRad: i === 5 ? 165 : 115, hitX: lx, hitY: 54, hitZ: heroZ - 20, sparks: 76, sparkSpeed: 430, seed: 5460 + i * 19 });
          }
        } else if (realT < 47.40) {
          // 42.80 - 47.40s：★ 真·踩着悬浮青金血矛贴身疾奔冲顶 -> 44.90s 无黑块清晰炸裂「青金大十字破军」！★
          const rushU = U.clamp((realT - 42.80) / 2.10, 0, 1);
          const re = U.easeOutCubic(rushU);
          if (realT < 44.90) {
            // 醒目发亮的双层青金悬浮魔矛踏板（从 -405 贯穿至 -632！）
            fx3d.push({ type: 'spear', x0: 0, y0: 46, z0: -405, x1: 0, y1: 196, z1: -632, width: 48 * (1 - rushU * 0.25), param: 42.8, color: [0.34, 0.96, 1.0], alpha: 0.96, emissive: 1.60 });
            fx3d.push({ type: 'beam', x0: 0, y0: 46, z0: -405, x1: 0, y1: 196, z1: -632, width: 16, color: [1.0, 0.96, 0.78], alpha: 0.82 * (1 - rushU * 0.35), emissive: 1.75 });
            // 美铃脚底严格踩在矛身中轴线奔跑向上，尾段跃起向右切入！
            const leapOut = U.smoothstep(0.76, 1.0, rushU);
            heroX = U.lerp(0, 108, leapOut);
            heroY = U.lerp(50, 198, re) + Math.sin(rushU * Math.PI * 5) * 8 + leapOut * 24;
            heroZ = U.lerp(-405, -636, re);
            heroTex = leapOut > 0.2 ? 'hero_tenchi_4' : 'hero_tenchi_2';
            heroRotZ = -0.22;
            shadow = { x: U.lerp(-96, -112, re), y: U.lerp(42, 206, re), z: U.lerp(-415, -638, re), tex: leapOut > 0.2 ? 'hero_tenchi_4' : 'hero_tenchi_2', flipX: true, rotZ: 0.22, alpha: 0.96 };
            pushTrailRibbon(fx3d, (s) => { const e = U.easeOutCubic(s); const lo = U.smoothstep(0.76, 1.0, s); return [U.lerp(0, 108, lo), U.lerp(50, 198, e) + 22, U.lerp(-405, -636, e)]; }, rushU, 0.42, 18, 12, 2, 0, [0.22, 0.96, 1.0], 0.92, 1.38);
            pushTrailRibbon(fx3d, (s) => { const e = U.easeOutCubic(s); return [U.lerp(-96, -112, e), U.lerp(42, 206, e) + 22, U.lerp(-415, -638, e)]; }, rushU, 0.42, 18, 12, 2, 0, [1.0, 0.80, 0.22], 0.92, 1.38);
            pushContinuousSparks(extraParticles, at, heroX, heroY + 6, heroZ, 38, 45, 90, [0.36, 0.98, 1.0], [1.0, 0.88, 0.36], 5428);
            // 相机沿矛身右侧低仰极速跟冲，直逼巨神面门！
            camX = U.lerp(205, 235, re); camY = U.lerp(72, 168, re); camZ = U.lerp(-265, -365, re);
            tx = 0; ty = U.lerp(122, 215, re); tz = -665; fov = U.lerp(54, 60, re); roll = -0.032 * re;
          } else {
            const bu = (realT - 44.90) / 2.50;
            const crE = U.easeOutCubic(Math.min(1, bu * 1.45));
            heroX = U.lerp(108, -128, crE); heroZ = -585; heroY = Math.max(0, U.lerp(178, 0, U.clamp(bu * 1.4, 0, 1)));
            heroTex = bu < 0.36 ? 'hero_atk_blue_5' : 'hero_tenchi_5';
            shadow = { x: U.lerp(-112, 128, crE), y: heroY, z: -588, tex: bu < 0.36 ? 'hero_atk_blue_5' : 'hero_tenchi_5', flipX: true, alpha: 0.95 };
            // ★ 彻底移除 t=45s 丑陋黄黑糊墨块 impactFx！用超级清晰锐利的双色巨型 X 十字斩 + 金红星芒 + 空间错位劈裂！★
            camX = U.lerp(85, -148, U.easeOutCubic(bu)); camY = U.lerp(112, 134, bu); camZ = U.lerp(-255, -145, U.easeOutCubic(bu));
            tx = deityRecoilX * 0.35; ty = 212; tz = -675; fov = U.lerp(60, 56, bu);
            pushSakugaSlash(fx3d, extraParticles, realT, 44.90, { dur: 0.56, x0: -340, y0: 395, z0: -635, x1: 340, y1: 68, z1: -678, riftW: 90, slashW: 650, slashH: 140, tilt: -0.44, color: [0.20, 0.96, 1.0], color2: [1.0, 1.0, 1.0], hitStar: 142, cone: true, coneDur: 0.28, coneLen: 380, coneW: 240, ring: true, ringRad: 350, hitX: deityRecoilX, hitY: 225, hitZ: -670, sparks: 170, sparkSpeed: 540, seed: 5521 });
            pushSakugaSlash(fx3d, extraParticles, realT, 44.94, { dur: 0.54, x0: 340, y0: 395, z0: -638, x1: -340, y1: 68, z1: -675, riftW: 86, slashW: 630, slashH: 134, tilt: 0.44, color: [1.0, 0.80, 0.22], color2: [1.0, 0.96, 0.76], sparks: 130, sparkSpeed: 500, seed: 5522 });
            if (bu < 0.42) {
              const sa = 1 - bu / 0.42;
              sprites.push({ tex: 'fx_enbu_star', x: deityRecoilX, y: 105, z: -652, w: 360 * (0.7 + bu * 0.9), h: 360 * (0.7 + bu * 0.9), billboard: true, additive: true, writeDepth: false, alpha: sa * 0.95, tint: [1.05, 0.95, 0.75], emissive: 1.05, ignoreFog: 0.70 });
            }
          }
        } else {
          // 47.40 - 51.00s：巨神震退气浪 + 九重天雷地阵铺场
          const u = (realT - 47.40) / 3.60;
          const ke = U.easeOutCubic(U.clamp((realT - 47.60) / 1.85, 0, 1));
          heroX = U.lerp(-128, -145, ke); heroZ = U.lerp(-585, -430, ke);
          heroY = realT >= 47.60 && realT < 48.65 ? Math.sin(((realT - 47.60) / 1.05) * Math.PI) * 34 : 0;
          heroTex = realT < 48.90 ? 'hero_dmg2' : 'hero_guard_blue_2';
          shadow = { x: U.lerp(128, 135, ke), y: heroY * 0.85, z: U.lerp(-588, -438, ke), tex: 'hero_guard_blue_2', flipX: true, alpha: 0.92 };
          camX = U.lerp(-148, 225, U.easeInOutCubic(u)); camY = U.lerp(134, 86, u); camZ = U.lerp(-145, -185, u);
          tx = 0; ty = U.lerp(195, 118, u); tz = -595; fov = 56;
          if (realT >= 47.60 && realT < 49.60) {
            const sdt = realT - 47.60;
            fx3d.push({ type: 'shock', x: 0, y: 18, z: -700, radius: 85 + burstU(sdt, 0.75, 6.0) * 440, color: [0.95, 0.16, 0.48], alpha: (1 - sdt / 2.00) * 0.90, emissive: 1.48 });
          }
          if (realT >= 49.30) {
            const tu = U.clamp((realT - 49.30) / 1.70, 0, 1);
            fx3d.push({ type: 'telegraph', x0: -155, y0: 4, z0: -680, x1: -155, y1: 4, z1: -320, width: 120, color: [0.82, 0.28, 1.0], alpha: tu * 0.82, emissive: 1.40, param: realT * 10 });
            fx3d.push({ type: 'telegraph', x0: 145, y0: 4, z0: -680, x1: 145, y1: 4, z1: -320, width: 120, color: [0.82, 0.28, 1.0], alpha: tu * 0.65, emissive: 1.35, param: realT * 10 + 2 });
          }
        }
      }

      // =========================================================================
      // S5-05 (51.00 - 66.00s)：★ 原版锯齿雷霆大逃杀 × 清爽侧特写接雷导刃 × 65° 大侧角「紫电返」横屏雷龙巨炮！★
      // =========================================================================
      else if (realT < 66.00) {
        if (realT < 57.20) {
          // 51.00 - 57.20s：双影并肩同向急停变向躲雷（彻底修复镜像分身跳进落雷底下的穿帮！双人全程远离每道活跃天雷 >=220 单位！）
          const u = (realT - 51.00) / 6.20;
          const dodgePts = [
            [51.00, -145], [51.80, -145], [52.10, 115],
            [52.80, 115],  [53.08, -115],
            [53.75, -115], [54.02, 112],
            [54.68, 112],  [54.94, -112],
            [55.60, -112], [55.86, 108],
            [56.44, 108],  [56.64, -95],
            [57.20, -45],
          ];
          const shadowDodgePts = [
            [51.00, -52],  [51.80, -52],  [52.10, 212],
            [52.80, 212],  [53.08, -212],
            [53.75, -212], [54.02, 208],
            [54.68, 208],  [54.94, -208],
            [55.60, -208], [55.86, 204],
            [56.44, 204],  [56.64, -188],
            [57.20, -125],
          ];
          heroX = evalCurve(realT, dodgePts);
          const nextX = evalCurve(Math.min(57.20, realT + 0.08), dodgePts);
          const speedX = Math.abs(nextX - heroX);
          heroY = speedX > 18 ? Math.min(34, speedX * 0.45) : 0;
          heroZ = -425 + Math.cos(u * Math.PI * 2) * 20;
          heroFlipX = nextX < heroX - 4;
          heroRotZ = speedX > 12 ? (heroFlipX ? 0.18 : -0.18) : 0;
          heroTex = speedX > 15 ? 'hero_tenchi_2' : 'hero_guard_blue_2';

          const shX = evalCurve(realT, shadowDodgePts);
          const shNextX = evalCurve(Math.min(57.20, realT + 0.08), shadowDodgePts);
          const shSpd = Math.abs(shNextX - shX);
          const shY = shSpd > 18 ? Math.min(30, shSpd * 0.40) : 0;
          const shFlip = shNextX < shX - 4;
          const shRot = shSpd > 12 ? (shFlip ? 0.16 : -0.16) : 0;
          shadow = { x: shX, y: shY, z: -440, tex: shSpd > 15 ? 'hero_tenchi_2' : 'hero_guard_blue_2', flipX: shFlip, rotZ: shRot, alpha: 0.94 };

          pushTrailRibbon(fx3d, (s) => { const tt = 51.00 + s * 6.20; return [evalCurve(tt, dodgePts), 24, -425 + Math.cos(s * Math.PI * 2) * 20]; }, u, 0.10, 16, 10, 2, 0, [0.22, 0.96, 1.0], 0.86, 1.32);
          pushTrailRibbon(fx3d, (s) => { const tt = 51.00 + s * 6.20; return [evalCurve(tt, shadowDodgePts), 22, -440]; }, u, 0.10, 14, 9, 2, 0, [1.0, 0.82, 0.28], 0.82, 1.28);
          pushAfterimages(sprites, heroTex, 3, (gu) => { const tt = 51.00 + gu * 6.20; return [evalCurve(tt, dodgePts), 14, -425 + Math.cos(gu * Math.PI * 2) * 20]; }, u, 0.018, heroW, heroH, heroFlipX, heroRotZ, [0.28, 0.96, 1.0], 0.42);

          // 低角度高速穿梭侧跟拍
          camX = U.lerp(225, -215, U.easeInOutCubic(u)); camY = U.lerp(72, 84, u); camZ = U.lerp(-205, -185, u);
          tx = heroX * 0.25; ty = 115; tz = -495; fov = 56; roll = Math.sin(u * Math.PI * 3) * 0.028;

          const bolts = [
            { t: 52.16, x: -155, z: -425 }, { t: 53.14, x: 155,  z: -435 },
            { t: 54.08, x: -152, z: -418 }, { t: 55.00, x: 152,  z: -438 },
            { t: 55.92, x: -148, z: -422 }, { t: 56.68, x: 145,  z: -430 },
          ];
          const BOLT_DUR = 0.56;
          for (let bi = 0; bi < bolts.length; bi++) {
            const b = bolts[bi];
            if (realT >= b.t - 0.56 && realT < b.t) {
              const tu = (realT - (b.t - 0.56)) / 0.56;
              fx3d.push({ type: 'telegraph', x0: b.x, y0: 4, z0: -680, x1: b.x, y1: 4, z1: -320, width: 102, color: [0.84, 0.30, 1.0], alpha: tu * 0.82, emissive: 1.38, param: realT * 10 + bi });
            } else if (realT >= b.t && realT < b.t + BOLT_DUR) {
              const bd = (realT - b.t) / BOLT_DUR;
              const ba = 1 - bd * bd;
              const tf = Math.min(2, Math.floor(bd * 5));
              sprites.push({ tex: 'efx_thunder_' + tf, x: b.x, y: 0, z: b.z, w: 205, h: 495, billboard: true, additive: true, writeDepth: false, alpha: ba * 0.96, tint: [1.05, 0.78, 1.25], emissive: 0.98, ignoreFog: 0.68 });
              fx3d.push({ type: 'bolt', x0: b.x, y0: 840, z0: b.z, x1: b.x, y1: 0, z1: b.z, width: 30 * ba + 8, param: Math.floor(at * 26) + bi * 3.1, color: [0.84, 0.36, 1.0], alpha: ba * 0.86, emissive: 1.65 });
              fx3d.push({ type: 'shock', x: b.x, y: 12, z: b.z, radius: 42 + burstU(realT - b.t, 0.52, 5.5) * 210, color: [0.86, 0.38, 1.0], alpha: ba * 0.90, emissive: 1.45 });
              pushSparkBurst(extraParticles, realT, b.t, 0.54, b.x, 22, b.z, 54, 380, [0.86, 0.42, 1.0], [0.46, 0.96, 1.0], 5520 + bi * 23);
              flashLight = [0.64 * ba, 0.28 * ba, 1.15 * ba];
            }
          }
        } else if (realT < 60.20) {
          // 57.20 - 60.20s：清爽 3/4 低仰近景接雷导刃（彻底移除糊脸粗白弹簧线，改用原版锋利锯齿紫电缠绕剑刃！）
          const pu = (realT - 57.20) / 3.00;
          heroX = U.lerp(-45, 0, U.easeOutExpo(Math.min(1, pu * 3.5))); heroZ = -430; heroY = 0;
          heroTex = pu < 0.30 ? 'hero_purify_2' : (pu < 0.72 ? 'hero_purify_4' : 'hero_tenchi_4'); heroGlow = 2.3 + pu * 1.0;
          shadow = { x: -125, y: 0, z: -438, tex: 'hero_guard_blue_2', flipX: false, alpha: 0.92 };
          camX = U.lerp(-142, 128, U.easeInOutCubic(pu)); camY = U.lerp(52, 58, pu); camZ = U.lerp(-272, -268, pu);
          tx = 0; ty = U.lerp(66, 78, pu); tz = -445; fov = U.lerp(48, 45, pu); roll = (pu - 0.5) * 0.036;
          // 原版天雷直劈剑锋 + 原版横向锯齿紫电弧在刀身跃动，完全不遮挡美铃神情！
          const tf = Math.floor(at * 12) % 3;
          sprites.push({ tex: 'efx_thunder_' + tf, x: 0, y: 62, z: -430, w: 155, h: 420, billboard: true, additive: true, writeDepth: false, alpha: 0.88, tint: [0.95, 0.72, 1.25], emissive: 0.95, ignoreFog: 0.65 });
          fx3d.push({ type: 'bolt', x0: 0, y0: 840, z0: -430, x1: 0, y1: 82, z1: -430, width: 28 + pu * 12, param: Math.floor(at * 28), color: [0.86, 0.42, 1.0], alpha: 0.92, emissive: 1.65 });
          sprites.push({ tex: 'fx_shiden_ret_' + (Math.floor(at * 14) % 2), x: 0, y: 38, z: -422, w: 185 + pu * 85, h: 52, rotZ: Math.sin(at * 18) * 0.25, billboard: true, additive: true, writeDepth: false, alpha: 0.92, tint: [1.0, 0.76, 1.25], emissive: 0.95, ignoreFog: 0.70 });
          fx3d.push({ type: 'ring', x: 0, y: 10, z: -430, radius: U.lerp(138, 48, pu), param: at * 8.5, color: [0.86, 0.46, 1.0], alpha: 0.86, emissive: 1.38 });
          pushContinuousSparks(extraParticles, at, 0, 72, -430, 68, 118, 165, [0.88, 0.46, 1.0], [0.32, 0.96, 1.0], 5572);
          clashLight = [0, 86, -430, 2.0]; clashColor = [0.84, 0.42, 1.0]; flashLight = [0.74, 0.34, 1.32];
        } else {
          // 60.20 - 66.00s：★ 65° 大侧角横屏「紫电返」雷龙巨炮！（彻底消灭正面粉白大肉虫，与后半段对波同款史诗侧角！）★
          const su = (realT - 60.20) / 5.80;
          heroX = 0; heroZ = -410;
          heroY = realT < 61.40 ? Math.sin(U.clamp((realT - 60.20) / 1.20, 0, 1) * Math.PI) * 84 : 0;
          heroTex = realT < 60.58 ? 'hero_tenchi_4' : 'hero_tenchi_5';
          shadow = { x: -85, y: 0, z: -418, tex: 'hero_tenchi_5', alpha: 0.92 };
          // 右侧 65° 大侧广角横拍整条光炮：画面左近处美铃挥刀，耀眼紫青雷龙横贯整幅屏幕轰爆右侧巨神！
          camX = U.lerp(318, 358, U.easeOutCubic(su)); camY = U.lerp(108, 134, su); camZ = U.lerp(-305, -345, su);
          tx = deityRecoilX * 0.25; ty = 165; tz = -585; fov = U.lerp(58, 61, su); roll = -0.022 * Math.sin(su * Math.PI);
          if (realT >= 60.50 && realT < 64.60) {
            const bdt = realT - 60.50; const ba = 1 - Math.pow(bdt / 4.10, 1.6);
            const launchE = U.easeOutExpo(U.clamp(bdt / 0.28, 0, 1));
            const tipZ = U.lerp(-435, -735, launchE);
            const tipY = U.lerp(88, 232, launchE);
            fx3d.push({ type: 'clashbeam', x0: 0, y0: 88, z0: -415, x1: deityRecoilX, y1: tipY, z1: tipZ, width: 92 * ba, color: [0.76, 0.30, 1.0], alpha: ba * 0.94, emissive: 1.58, param: 1.0 });
            fx3d.push({ type: 'beam', x0: 0, y0: 88, z0: -415, x1: deityRecoilX, y1: tipY, z1: tipZ, width: 28 * ba, color: [0.92, 0.98, 1.0], alpha: ba * 0.95, emissive: 1.75 });
            // 仅用 2 股纤细高速电弧缠绕炮身 + 原版锯齿横电沿光柱噼啪炸裂！
            for (let k = 0; k < 2; k++) {
              fx3d.push({ type: 'helix', x0: 0, y0: 88, z0: -415, x1: deityRecoilX, y1: tipY, z1: tipZ, r0: 26, r1: 68, turns: 3.6, segs: 52, progress: launchE, width: 8, widthEnd: 3, phase: k * Math.PI, spin: 12.0, mode: 0, color: k === 0 ? [0.28, 0.96, 1.0] : [0.88, 0.42, 1.0], alpha: ba * 0.85, emissive: 1.48 });
            }
            for (let li = 0; li < 2; li++) {
              const frac = 0.26 + li * 0.42;
              sprites.push({ tex: li === 0 ? 'fx_shiden_ret_' + (Math.floor(at * 16) % 2) : 'fx_iaido_bolt', x: deityRecoilX * frac, y: U.lerp(88, 225, frac) - 22, z: U.lerp(-435, -715, frac), w: 225, h: 48, rotZ: -0.34 + (li - 0.5) * 0.08, billboard: true, additive: true, writeDepth: false, alpha: ba * 0.88, tint: [1.0, 0.82, 1.25], emissive: 1.02, ignoreFog: 0.72 });
            }
          }
          pushSakugaSlash(fx3d, extraParticles, realT, 60.60, { dur: 0.50, x0: -320, y0: 380, z0: -645, x1: 320, y1: 85, z1: -685, riftW: 90, slashW: 640, slashH: 142, tilt: -0.46, color: [0.82, 0.40, 1.0], color2: [0.76, 0.98, 1.0], hitStar: 138, cone: true, coneDur: 0.28, coneLen: 380, coneW: 245, ring: true, ringRad: 350, hitX: deityRecoilX, hitY: 225, hitZ: -680, sparks: 180, sparkSpeed: 540, seed: 5693 });
          if (realT >= 60.60 && realT < 63.40) {
            const sdt = realT - 60.60;
            fx3d.push({ type: 'shock', x: deityRecoilX, y: 18, z: -690, radius: 85 + burstU(sdt, 0.85, 6.0) * 435, color: [0.82, 0.40, 1.0], alpha: (1 - sdt / 2.80) * 0.90, emissive: 1.45 });
            flashLight = [0.90 * Math.exp(-sdt * 1.4), 0.40 * Math.exp(-sdt * 1.4), 1.40 * Math.exp(-sdt * 1.4)];
          }
          if (realT >= 64.20) {
            const du = (realT - 64.20) / 1.80;
            fogPink = U.lerp(0.22, 0.42, du); volFogPink = U.lerp(0.16, 0.34, du);
            vignette = U.lerp(0.54, 0.70, du);
          }
        }
      }

      // =========================================================================
      // S5-06 (66.00 - 96.00s)：★ 深邃暗红束缚环锁身（0糊雾0毛线）→ 清澈羁绊破链 → 贴脸四机位「双影 12 连乱舞」！★
      // =========================================================================
      else if (realT < 96.00) {
        if (realT < 73.00) {
          // 66.00 - 73.00s：压低粉雾防止糊浆，以 4 条笔直猩红神链自高柱斜锁 + 原版束缚环 fx_bind + 妖泥侵蚀跪倒塑造清晰压迫感！
          const u = (realT - 66.00) / 7.00;
          heroX = 0; heroZ = -390; heroY = 0;
          heroTex = realT < 67.60 ? 'hero_guard_blue_2' : (realT < 70.00 ? 'hero_kneel_0' : 'hero_kneel_1');
          heroRotZ = U.shake1(realT, 24, 3.1) * 0.026;
          shadow = { x: -125, y: 0, z: -410, tex: 'hero_dmg', flipX: false, alpha: U.lerp(0.82, 0.14, u) };
          fogPink = U.lerp(0.42, 0.72, u); volFogPink = U.lerp(0.34, 0.58, u);
          fogDensity = U.lerp(0.00046, 0.00072, u);
          vignette = U.lerp(0.66, 0.86, u); desat = U.lerp(0.05, 0.28, u); heartPulse = 0.26 + u * 0.42;
          chroma += 0.007 * u;

          // 高位缓慢俯压推近，强化神域窒息压迫！
          camX = U.lerp(148, 72, u); camY = U.lerp(92, 54, u); camZ = U.lerp(-185, -245, u);
          tx = 0; ty = U.lerp(76, 42, u); tz = -392; fov = U.lerp(52, 43, u); roll = -0.036 * u;

          const chainProg = U.smoothstep(66.15, 67.65, realT);
          // 4 道笔直紧绷的暗绯锁链自神殿高空四隅斜钉锁死美铃双肩！
          const anchors = [[-320, 265, -455], [320, 265, -455], [-290, 220, -325], [290, 220, -325]];
          for (let ci = 0; ci < anchors.length; ci++) {
            const a = anchors[ci];
            const ex = U.lerp(a[0], 0, chainProg), ey = U.lerp(a[1], 32, chainProg), ez = U.lerp(a[2], -390, chainProg);
            fx3d.push({ type: 'beam', x0: a[0], y0: a[1], z0: a[2], x1: ex, y1: ey, z1: ez, width: 14, color: [0.95, 0.10, 0.42], alpha: 0.88 * chainProg, emissive: 1.38 });
            fx3d.push({ type: 'beam', x0: a[0], y0: a[1], z0: a[2], x1: ex, y1: ey, z1: ez, width: 4, color: [1.0, 0.72, 0.85], alpha: 0.85 * chainProg, emissive: 1.55 });
          }
          // 原版紧箍束缚双环（染暗绯猩红）逐层套死美铃！
          const bf = Math.min(5, Math.floor(chainProg * 5));
          sprites.push({ tex: 'fx_bind_' + bf, x: 0, y: 12, z: -386, w: 128, h: 96, billboard: true, additive: true, writeDepth: false, alpha: 0.90 * chainProg, tint: [1.18, 0.24, 0.56], emissive: 0.85, ignoreFog: 0.65 });
          fx3d.push({ type: 'ring', x: 0, y: 8, z: -390, radius: U.lerp(132, 46, u), param: -at * 4.2, color: [0.95, 0.14, 0.48], alpha: 0.84, emissive: 1.32 });
          pushContinuousSparks(extraParticles, at, 0, 38, -390, 48, 145, 90, [0.95, 0.12, 0.48], [0.58, 0.08, 0.78], 5760);
        } else if (realT < 80.50) {
          // 73.00 - 80.50s：清澈温暖全同伴羁绊破链（彻底干掉遮脸大白螺旋，改用地面星芒涟漪 + 漫天金羽 + 锁链逐根崩裂！）
          const u = (realT - 73.00) / 7.50;
          heroX = 0; heroZ = -390; heroY = 0;
          heroTex = realT < 74.40 ? 'hero_kneel_0' : (realT < 75.45 ? 'hero_purify_1' : (realT < 78.00 ? 'hero_purify_2' : 'hero_purify_5'));
          heroGlow = 1.45 + u * 2.10;
          fogPink = U.lerp(0.72, 0.18, u); volFogPink = U.lerp(0.58, 0.12, u);
          vignette = U.lerp(0.84, 0.46, u); desat = U.lerp(0.26, 0.0, u);

          if (realT < 75.45) {
            const subU = (realT - 73.00) / 2.45;
            camX = U.lerp(66, 48, subU); camY = 48; camZ = -236;
            tx = 52; ty = 50; tz = -395; fov = 44; roll = 0;
            dramaCutin = { tex: 'face_nariha_smug', side: 'right', x: 1210, y: 185, h: 460, alpha: U.window(realT, 73.05, 75.40, 0.22, 0.22) * 0.92, glow: 'rgba(176, 224, 255, 0.88)' };
            // 仅保留清晰地面星蓝光环与残存 2 根摇摇欲坠的锁链，绝不遮脸！
            fx3d.push({ type: 'ring', x: 0, y: 10, z: -390, radius: 52 + subU * 68, param: at * 5.2, color: [0.34, 0.94, 1.0], alpha: 0.84, emissive: 1.32 });
            fx3d.push({ type: 'beam', x0: -320, y0: 265, z0: -455, x1: 0, y1: 32, z1: -390, width: 10 * (1 - subU * 0.5), color: [0.95, 0.10, 0.42], alpha: 0.65 * (1 - subU * 0.6), emissive: 1.25 });
            fx3d.push({ type: 'beam', x0: 320, y0: 265, z0: -455, x1: 0, y1: 32, z1: -390, width: 10 * (1 - subU * 0.5), color: [0.95, 0.10, 0.42], alpha: 0.65 * (1 - subU * 0.6), emissive: 1.25 });
          } else if (realT < 77.95) {
            const subU = (realT - 75.45) / 2.50;
            camX = U.lerp(-48, -66, subU); camY = 48; camZ = -236;
            tx = -52; ty = 50; tz = -395; fov = 44; roll = 0;
            dramaCutin = { tex: 'face_renka_warm', side: 'left', x: 115, y: 185, h: 460, alpha: U.window(realT, 75.50, 77.90, 0.22, 0.22) * 0.92, glow: 'rgba(255, 218, 128, 0.90)' };
            fx3d.push({ type: 'ring', x: 0, y: 10, z: -390, radius: 64 + subU * 82, param: -at * 5.6, color: [1.0, 0.84, 0.28], alpha: 0.86, emissive: 1.35 });
            pushRisingFeathers(fx3d, at, 0, -390, 16, 260, 180, 12, 240, 0.78, 5788);
          } else {
            // 77.95 - 80.50s：金乌炽羽漫天再燃 × 美铃悍然拔刀起身 × 金焰现影重燃并肩而立（清透震撼不遮人！）
            const subU = (realT - 77.95) / 2.55;
            shadow = { x: U.lerp(-135, -88, U.easeOutExpo(subU)), y: 0, z: -398, tex: 'hero_tenchi_1', flipX: true, alpha: U.easeOutCubic(subU) * 0.96 };
            camX = U.lerp(-42, 0, subU); camY = U.lerp(48, 66, subU); camZ = U.lerp(-236, -195, subU);
            tx = 0; ty = U.lerp(56, 98, subU); tz = -420; fov = U.lerp(46, 54, subU);
            pushRisingFeathers(fx3d, at, 0, -390, 34, 380, 260, 12, 360, 0.94, 5856);
            fx3d.push({ type: 'ring', x: 0, y: 10, z: -390, radius: 68 + subU * 96, param: at * 7.2, color: [0.24, 0.96, 1.0], alpha: 0.88, emissive: 1.40 });
            fx3d.push({ type: 'ring', x: 0, y: 16, z: -390, radius: 48 + subU * 68, param: -at * 6.5, color: [1.0, 0.84, 0.28], alpha: 0.82, emissive: 1.38 });
          }
          pushContinuousSparks(extraParticles, at, 0, 52, -390, 58, 135, 175, [1.0, 0.86, 0.32], [0.28, 0.96, 1.0], 5820);
        } else {
          // ★★★ 80.50 - 96.00s：震链爆裂 → 本体第一发「青金天姬 · 剑舞」(81.30-87.30s) → 影子接力第二发「炽金 · 焔剣仙舞」(87.30-94.30s)！！ ★★★
          const pickHeroEnbuTex = (pose, dtLocal) => {
            if (pose === 'L') return dtLocal < 0.06 ? 'hero_atk_blue_2' : (dtLocal < 0.13 ? 'hero_atk_blue_3' : 'hero_atk_blue_5');
            if (pose === 'B') return dtLocal < 0.06 ? 'hero_counter_blue_2' : (dtLocal < 0.13 ? 'hero_counter_blue_5' : 'hero_counter_blue_7');
            if (pose === 'U') return dtLocal < 0.08 ? 'hero_tenchi_4' : 'hero_tenchi_5';
            return dtLocal < 0.08 ? 'hero_tenchi_3' : 'hero_atk_blue_5';
          };
          const pickShadowEnbuTex = (pose, dtLocal) => {
            if (pose === 'L') return dtLocal < 0.05 ? 'hero_enbu_7' : (dtLocal < 0.11 ? 'hero_enbu_9' : 'hero_enbu_11');
            if (pose === 'B') return dtLocal < 0.05 ? 'hero_enbu_13' : (dtLocal < 0.11 ? 'hero_enbu_15' : 'hero_enbu_16');
            if (pose === 'U') return 'hero_enbu_17';
            return dtLocal < 0.06 ? 'hero_enbu_3' : 'hero_enbu_5';
          };

          if (realT < 81.30) {
            // 80.50 - 81.30s：震链爆裂！美铃独自蹬地腾空起手青金剑舞，金焰影子稳立地面燃焰压阵待命！
            const bdt = realT - 80.50; const bu = bdt / 0.80;
            const leapE = U.easeOutExpo(bu);
            heroX = U.lerp(0, 88, leapE); heroZ = U.lerp(-390, -585, leapE); heroY = Math.sin(bu * Math.PI * 0.65) * 145;
            heroTex = bu < 0.55 ? 'hero_tenchi_2' : 'hero_tenchi_4'; heroRotZ = -0.22 * leapE;
            // 影子留守地面燃金焰蓄势，清晰区隔“本体先上”！
            shadow = { x: -88, y: 0, z: -425, tex: 'hero_guard_blue_2', flipX: false, alpha: 0.96 };
            pushTrailRibbon(fx3d, (s) => [U.lerp(0, 88, U.easeOutExpo(s)), Math.sin(s * Math.PI * 0.65) * 145 + 22, U.lerp(-390, -585, U.easeOutExpo(s))], bu, 0.65, 18, 12, 2, 0, [0.22, 0.96, 1.0], 0.92, 1.38);
            fx3d.push({ type: 'shock', x: 0, y: 18, z: -390, radius: 55 + burstU(bdt, 0.55, 6.2) * 430, color: [0.34, 0.96, 1.0], alpha: (1 - bu) * 0.94, emissive: 1.55 });
            fx3d.push({ type: 'shards', x: 0, y: 58, z: -390, radius: 65 + bdt * 360, param: bu, color: [1.0, 0.20, 0.52], alpha: 1 - bu, emissive: 1.45 });
            camX = U.lerp(0, 145, leapE); camY = U.lerp(66, 108, leapE); camZ = U.lerp(-195, -245, leapE);
            tx = 0; ty = 155; tz = -635; fov = 56;
          } else if (realT < 85.15) {
            // 81.30 - 85.15s：【第一发 · 本体青金剑舞】14 波四方递进青蓝剑网狂飙！金焰影子在地面 (-88, 0, -425) 燃焰压阵！
            const u = (realT - 81.30) / 3.85;
            let activeIdx = 0;
            for (let i = 0; i < ENBU_HERO_WAVES.length; i++) {
              if (at >= ENBU_HERO_WAVES[i].t) activeIdx = i;
            }
            const curW = ENBU_HERO_WAVES[activeIdx];
            const sdt = Math.max(0, at - curW.t);
            const inSlash = sdt <= curW.active;
            const csu = burstU(sdt, curW.active, 8.5);
            const mainD = ENBU_DIRS[curW.dirs[0]];

            heroX = U.lerp(mainD.x0, mainD.x1, csu);
            heroY = Math.max(12, U.lerp(mainD.y0, mainD.y1, csu) - 32);
            heroZ = U.lerp(mainD.z0, mainD.z1, csu);
            heroFlipX = mainD.x1 < mainD.x0;
            heroSX = csu < 0.35 ? 1.20 : 1.0; heroSY = csu < 0.35 ? 0.86 : 1.0;
            heroTex = pickHeroEnbuTex(mainD.pose, sdt);

            // 影子留守下方地面蓄能待发，清晰可见！
            shadow = { x: -92, y: 0, z: -428, tex: 'hero_guard_blue_2', flipX: false, alpha: 0.95 };
            fx3d.push({ type: 'ring', x: -92, y: 8, z: -428, radius: 46 + Math.sin(at * 9) * 6, color: [1.0, 0.80, 0.22], alpha: 0.72, emissive: 1.22, param: at * 5.2 });

            // 本体的高速青蓝剑舞残像（同色青冰残影，绝不混入影子！）
            for (let di = 1; di < curW.dirs.length; di++) {
              const sd = ENBU_DIRS[curW.dirs[di]];
              const shDt = Math.max(0, sdt - di * 0.016);
              const shU = burstU(shDt, curW.active, 8.5);
              sprites.push({
                tex: pickHeroEnbuTex(sd.pose, shDt),
                x: U.lerp(sd.x0, sd.x1, shU), y: Math.max(12, U.lerp(sd.y0, sd.y1, shU) - 32), z: sd.z0 - di * 8,
                w: heroW, h: heroH, flipX: sd.x1 < sd.x0, billboard: true,
                alpha: inSlash ? 0.82 : 0.38,
                tint: [0.58, 0.96, 1.24], rimAmt: 0.94, rimColor: [0.24, 0.96, 1.0], emissive: 0.56,
              });
            }

            // 3 阶段递进镜头：右低仰舒展 -> 左高俯掠 -> 正面广角仰拍狂飙！
            if (curW.stage === 1) {
              camX = 148; camY = 96 + heroY * 0.14; camZ = -248; tx = heroX * 0.20; ty = 158; tz = -645; fov = 56;
            } else if (curW.stage === 2) {
              camX = -135; camY = 165; camZ = -238; tx = 0; ty = 175; tz = -655; fov = 58;
            } else {
              camX = Math.sin(u * Math.PI * 2.5) * 62; camY = 104; camZ = U.lerp(-205, -245, u);
              tx = deityRecoilX * 0.25; ty = 192; tz = -665; fov = 62;
            }

            for (let i = 0; i < ENBU_HERO_WAVES.length; i++) {
              const wv = ENBU_HERO_WAVES[i];
              const rdt = realT - wv.t;
              if (rdt < 0 || rdt > wv.dur + 0.06) continue;
              if (i === activeIdx && sdt <= wv.active) {
                pushAfterimages(sprites, heroTex, 3, (gu) => [U.lerp(mainD.x0, mainD.x1, gu), Math.max(12, U.lerp(mainD.y0, mainD.y1, gu) - 32), U.lerp(mainD.z0, mainD.z1, gu)], csu, 0.14, heroW, heroH, heroFlipX, 0, [0.24, 0.96, 1.0], 0.46);
              }
              for (let di = 0; di < wv.dirs.length; di++) {
                const d = ENBU_DIRS[wv.dirs[di]];
                const jitterY = ((i * 37 + di * 19) % 48) - 24;
                const jitterX = ((i * 29 + di * 23) % 42) - 21;
                const col = di === 1 ? [0.68, 0.98, 1.0] : [0.18, 0.94, 1.0];
                pushSakugaSlash(fx3d, extraParticles, realT, wv.t + di * 0.012, {
                  dur: wv.dur, sweepDur: 0.036, tailLag: 0.018,
                  x0: d.x0 + jitterX, y0: d.y0 + jitterY, z0: d.z0 - 38 - di * 4,
                  x1: d.x1 + jitterX, y1: d.y1 + jitterY, z1: d.z1 - 38 - di * 4,
                  riftW: d.w * (di === 0 ? 1.0 : 0.84), slashW: d.slashW * (di === 0 ? 1.0 : 0.88), slashH: 58,
                  tilt: Math.atan2(d.y1 - d.y0, d.x1 - d.x0),
                  color: col, color2: [0.95, 1.0, 1.0], hitStar: (di === 0 && wv.boom) ? 74 : 0,
                  sparks: di === 0 ? 28 : 10, sparkDur: 0.24, sparkSpeed: 410, seed: 5813 + i * 31 + di * 13,
                });
              }
              if (wv.boom && rdt < 0.22) {
                const bu2 = rdt / 0.22;
                fx3d.push({ type: 'orb', x: deityRecoilX * 0.4 + ((i % 3) - 1) * 62, y: 185 + ((i % 2) * 52 - 24), z: -665, radius: 36 + burstU(rdt, 0.14, 7.0) * (68 + wv.stage * 12), param: i * 4.1, color: [0.22, 0.94, 1.0], alpha: (1 - bu2 * bu2) * 0.68, emissive: 1.15 + 0.60 * (1 - bu2) });
              }
            }
            flashLight = [0.24, 0.88 + 0.42 * u, 1.18 + 0.45 * u];
          } else if (realT < 86.05) {
            // 85.15 - 86.05s：【本体剑舞 · 高空青金星闪蓄力特写】(0.90s)
            const u = (realT - 85.15) / 0.90;
            heroX = 0; heroY = 355; heroZ = -575;
            heroTex = u < 0.42 ? 'hero_purify_4' : 'hero_tenchi_4';
            heroW = 104; heroH = 88;
            heroSX = 1.0 + u * 0.14; heroSY = 1.0 - u * 0.10;
            shadow = { x: -92, y: 0, z: -428, tex: 'hero_guard_blue_2', flipX: false, alpha: 0.95 };
            camX = 48; camY = 358; camZ = U.lerp(-290, -352, U.easeOutCubic(u));
            tx = 0; ty = 398; tz = -575; fov = U.lerp(50, 38, U.easeInQuad(u));
            vignette = 0.76; exposure = 0.86;
            if (realT >= 85.22 && realT < 86.02) {
              const stu = (realT - 85.22) / 0.80;
              const starScale = stu < 0.38 ? burstU(realT - 85.22, 0.22, 7.5) : (1 - U.easeInQuad((stu - 0.38) / 0.62));
              sprites.push({ tex: 'fx_enbu_star', x: -38, y: 382, z: -555, w: 96 + starScale * 96, h: 96 + starScale * 96, rotZ: stu * 0.75, billboard: true, additive: true, writeDepth: false, alpha: starScale * 0.96, tint: [0.46, 0.98, 1.18], emissive: 1.05 });
              fx3d.push({ type: 'star', x: -38, y: 422, z: -558, radius: 14 + starScale * 66, param: stu * Math.PI * 0.82, color: [0.32, 0.98, 1.0], alpha: starScale * 0.96, emissive: 1.48 });
              fx3d.push({ type: 'ring', x: 0, y: 388, z: -582, radius: 52 + stu * 124, tiltX: 1.54, tiltZ: 0, param: at * 5.8, color: [0.28, 0.96, 1.0], alpha: (1 - stu) * 0.78, emissive: 1.28 });
              flashLight = [0.24 * starScale, 0.88 * starScale, 1.12 * starScale];
            }
          } else if (realT < 87.30) {
            // 86.05 - 87.30s：【本体剑舞终结 · 青金灭世大斜斩落地】！(左上→右下贯天劈裂，重重落地收刀！)
            const dt = realT - 86.05;
            const dropU = burstU(dt, 0.085, 8.6);
            const setU = U.clamp((dt - 0.085) / 1.15, 0, 1);
            heroX = U.lerp(-112, 74, dropU);
            heroY = Math.max(0, U.lerp(355, 0, dropU));
            heroZ = U.lerp(-575, -455, dropU);
            heroTex = dt < 0.34 ? 'hero_tenchi_5' : 'hero_guard_blue_2';
            heroSX = dt < 0.09 ? 1.24 : 1.0; heroSY = dt < 0.09 ? 0.80 : 1.0;
            heroRotZ = U.lerp(0.32, 0.0, U.clamp(dt / 0.28, 0, 1));
            // 地面影子已经俯身进入起跑架势，准备下一秒立刻接力！
            shadow = { x: -92, y: 0, z: -428, tex: dt < 0.70 ? 'hero_guard_blue_2' : 'hero_enbu_2', flipX: false, alpha: 0.98 };
            camX = 138; camY = U.lerp(132, 72, U.easeOutCubic(setU)); camZ = U.lerp(-235, -178, U.easeOutCubic(setU));
            tx = U.lerp(heroX, deityRecoilX * 0.35, 0.55); ty = Math.max(82, U.lerp(205, 118, setU)); tz = -635;
            fov = U.lerp(66, 56, U.easeOutCubic(setU)); roll = U.lerp(-0.06, 0, setU);
            const fsU = U.clamp(dt / 0.72, 0, 1);
            fogSlash = [U.lerp(-400, -1180, burstU(dt, 0.55, 7.0)), 340 * burstU(dt, 0.55, 7.0), 1.45 * (1 - fsU * 0.65), 1 - U.smoothstep(0.55, 1.15, dt)];
            pushSakugaSlash(fx3d, extraParticles, realT, 86.05, {
              dur: 0.42, sweepDur: 0.046, tailLag: 0.024,
              x0: -365, y0: 475, z0: -635, x1: 365, y1: 18, z1: -678,
              riftW: 94, slashW: 700, slashH: 146, tilt: -0.60,
              color: [0.20, 0.96, 1.0], color2: [1.0, 1.0, 1.0], hitStar: 146,
              cone: true, coneDur: 0.26, coneLen: 400, coneW: 255, ring: true, ringRad: 350,
              hitX: deityRecoilX, hitY: 222, hitZ: -675, sparks: 185, sparkDur: 0.95, sparkSpeed: 550, seed: 5860,
            });
            if (dt < 0.65) {
              const bu2 = dt / 0.65;
              fx3d.push({ type: 'shock', x: deityRecoilX, y: 14, z: -675, radius: 90 + burstU(dt, 0.40, 6.8) * 485, color: [0.28, 0.96, 1.0], alpha: (1 - bu2) * 0.92, emissive: 1.45 });
            }
            pushSmokeBurst(sprites, at, 86.14, 0.95, 74, -455, 7, 56, 26, 0.72, [0.72, 0.94, 1.0]);
            flashLight = [0.35 * Math.exp(-dt * 3.2), 1.25 * Math.exp(-dt * 3.2), 1.55 * Math.exp(-dt * 3.2)];
          } else if (realT < 87.85) {
            // 87.30 - 87.85s：【无缝接力！金焰影子暴燃冲天，准备再来一发炽金剑舞！】(美铃本体稳站地面压阵！)
            const ju = (realT - 87.30) / 0.55;
            const je = U.easeOutExpo(ju);
            heroX = 74; heroY = 0; heroZ = -455; heroTex = 'hero_guard_blue_2'; heroFlipX = false;
            shadow = { x: U.lerp(-92, -65, je), y: je * 168, z: U.lerp(-428, -585, je), tex: 'hero_enbu_2', flipX: true, rotZ: 0.22 * je, alpha: 0.98 };
            pushTrailRibbon(fx3d, (s) => [U.lerp(-92, -65, U.easeOutExpo(s)), U.easeOutExpo(s) * 168 + 24, U.lerp(-428, -585, U.easeOutExpo(s))], ju, 0.72, 16, 13, 2, 0, [1.0, 0.76, 0.16], 0.94, 1.45);
            fx3d.push({ type: 'shock', x: -92, y: 12, z: -428, radius: 42 + burstU(realT - 87.30, 0.42, 6.5) * 310, color: [1.0, 0.78, 0.20], alpha: (1 - ju) * 0.92, emissive: 1.52 });
            pushSparkBurst(extraParticles, realT, 87.30, 0.50, -92, 24, -428, 72, 420, [1.0, 0.78, 0.20], [1.0, 0.42, 0.08], 5873);
            camX = U.lerp(138, -148, U.easeInOutCubic(ju)); camY = U.lerp(72, 108, ju); camZ = U.lerp(-178, -245, ju);
            tx = 0; ty = U.lerp(118, 165, ju); tz = -635; fov = U.lerp(56, 58, ju);
          } else if (realT < 91.85) {
            // 87.85 - 91.85s：【第二发 · 金焰影子「炽金 · 焔剣仙舞」】全套原版演舞 14 波炽金狂飙连斩！本体稳立下方压阵！
            const u = (realT - 87.85) / 4.00;
            let activeIdx = 0;
            for (let i = 0; i < ENBU_SHADOW_WAVES.length; i++) {
              if (at >= ENBU_SHADOW_WAVES[i].t) activeIdx = i;
            }
            const curW = ENBU_SHADOW_WAVES[activeIdx];
            const sdt = Math.max(0, at - curW.t);
            const inSlash = sdt <= curW.active;
            const csu = burstU(sdt, curW.active, 8.5);
            const mainD = ENBU_DIRS[curW.dirs[0]];

            // 美铃本体稳站地面 (74, 0, -455) 持青刀压阵观战，100% 明确这是影子独自打出的第二发剑舞！
            heroX = 74; heroY = 0; heroZ = -455; heroTex = 'hero_guard_blue_2'; heroFlipX = false;

            const shX = U.lerp(mainD.x0, mainD.x1, csu);
            const shY = Math.max(12, U.lerp(mainD.y0, mainD.y1, csu) - 32);
            const shZ = U.lerp(mainD.z0, mainD.z1, csu);
            const shTex = pickShadowEnbuTex(mainD.pose, sdt);
            shadow = {
              x: shX, y: shY, z: shZ, tex: shTex, flipX: mainD.pose === 'B',
              sx: csu < 0.35 ? 1.22 : 1.0, sy: csu < 0.35 ? 0.84 : 1.0, alpha: 0.98,
            };

            // 影子的炽金赤焰分身残像（原版演舞帧 + 炽金烈焰描边）
            for (let di = 1; di < curW.dirs.length; di++) {
              const sd = ENBU_DIRS[curW.dirs[di]];
              const shDt = Math.max(0, sdt - di * 0.016);
              const shU = burstU(shDt, curW.active, 8.5);
              sprites.push({
                tex: pickShadowEnbuTex(sd.pose, shDt),
                x: U.lerp(sd.x0, sd.x1, shU), y: Math.max(12, U.lerp(sd.y0, sd.y1, shU) - 32), z: sd.z0 - di * 8,
                w: heroW, h: heroH, flipX: sd.pose === 'B', billboard: true,
                alpha: inSlash ? 0.88 : 0.42,
                tint: di === 1 ? [1.22, 0.88, 0.36] : [1.24, 0.62, 0.24],
                rimAmt: 0.96, rimColor: di === 1 ? [1.0, 0.84, 0.24] : [1.0, 0.46, 0.10], emissive: 0.62,
              });
            }

            // 镜像递进动作切镜：左低仰舒展 -> 右高空俯掠 -> 正面震撼仰拍狂飙！
            if (curW.stage === 1) {
              camX = -152; camY = 98 + shY * 0.14; camZ = -248; tx = shX * 0.20; ty = 158; tz = -645; fov = 56;
            } else if (curW.stage === 2) {
              camX = 142; camY = 172; camZ = -238; tx = 0; ty = 178; tz = -655; fov = 58;
            } else {
              camX = -Math.sin(u * Math.PI * 2.5) * 68; camY = 108; camZ = U.lerp(-200, -242, u);
              tx = deityRecoilX * 0.25; ty = 195; tz = -665; fov = 62;
            }

            for (let i = 0; i < ENBU_SHADOW_WAVES.length; i++) {
              const wv = ENBU_SHADOW_WAVES[i];
              const rdt = realT - wv.t;
              if (rdt < 0 || rdt > wv.dur + 0.06) continue;
              if (i === activeIdx && sdt <= wv.active) {
                pushAfterimages(sprites, shTex, 3, (gu) => [U.lerp(mainD.x0, mainD.x1, gu), Math.max(12, U.lerp(mainD.y0, mainD.y1, gu) - 32), U.lerp(mainD.z0, mainD.z1, gu)], csu, 0.14, heroW, heroH, mainD.pose === 'B', 0, [1.0, 0.72, 0.16], 0.50);
              }
              for (let di = 0; di < wv.dirs.length; di++) {
                const d = ENBU_DIRS[wv.dirs[di]];
                const jitterY = ((i * 37 + di * 19) % 48) - 24;
                const jitterX = ((i * 29 + di * 23) % 42) - 21;
                const col = di === 1 ? [1.0, 0.84, 0.24] : (di === 2 ? [1.0, 0.42, 0.08] : [1.0, 0.64, 0.12]);
                pushSakugaSlash(fx3d, extraParticles, realT, wv.t + di * 0.012, {
                  dur: wv.dur, sweepDur: 0.036, tailLag: 0.018,
                  x0: d.x0 + jitterX, y0: d.y0 + jitterY, z0: d.z0 - 38 - di * 4,
                  x1: d.x1 + jitterX, y1: d.y1 + jitterY, z1: d.z1 - 38 - di * 4,
                  riftW: d.w * (di === 0 ? 1.04 : 0.86), slashW: d.slashW * (di === 0 ? 1.04 : 0.90), slashH: 60,
                  tilt: Math.atan2(d.y1 - d.y0, d.x1 - d.x0),
                  color: col, color2: [1.0, 0.98, 0.82], hitStar: (di === 0 && wv.boom) ? 78 : 0,
                  sparks: di === 0 ? 30 : 12, sparkDur: 0.25, sparkSpeed: 420, seed: 5878 + i * 31 + di * 13,
                });
              }
              if (wv.boom && rdt < 0.22) {
                const bu2 = rdt / 0.22;
                fx3d.push({ type: 'orb', x: deityRecoilX * 0.4 + ((i % 3) - 1) * 65, y: 185 + ((i % 2) * 55 - 25), z: -665, radius: 38 + burstU(rdt, 0.14, 7.0) * (74 + wv.stage * 14), param: i * 4.3, color: [1.0, 0.46, 0.08], alpha: (1 - bu2 * bu2) * 0.70, emissive: 1.10 + 0.65 * (1 - bu2) });
              }
            }
            pushRisingFeathers(fx3d, at, 0, -610, 22, 420, 280, 20, 420, 0.82, 5912);
            flashLight = [1.05 + 0.55 * u, 0.52 + 0.28 * u, 0.14];
          } else if (realT < 92.80) {
            // 91.85 - 92.80s：【影子剑舞 · 经典高空 hero_enbu_18 金红星闪特写！】(0.95s)
            const u = (realT - 91.85) / 0.95;
            heroX = 74; heroY = 0; heroZ = -455; heroTex = 'hero_guard_blue_2';
            shadow = { x: 0, y: 362, z: -572, w: 106, h: 90, sx: 1.0 + u * 0.14, sy: 1.0 - u * 0.12, tex: 'hero_enbu_18', flipX: false, alpha: 0.98 };
            camX = -48; camY = 365; camZ = U.lerp(-288, -352, U.easeOutCubic(u));
            tx = 0; ty = 404; tz = -572; fov = U.lerp(50, 38, U.easeInQuad(u));
            vignette = 0.78; exposure = 0.84;
            if (realT >= 91.92 && realT < 92.76) {
              const stu = (realT - 91.92) / 0.84;
              const starScale = stu < 0.36 ? burstU(realT - 91.92, 0.20, 7.5) : (1 - U.easeInQuad((stu - 0.36) / 0.64));
              sprites.push({ tex: 'fx_enbu_star', x: 46, y: 394, z: -552, w: 102 + starScale * 102, h: 102 + starScale * 102, rotZ: -stu * 0.72, billboard: true, additive: true, writeDepth: false, alpha: starScale * 0.98, tint: [1.20, 0.88, 0.34], emissive: 1.05 });
              fx3d.push({ type: 'star', x: 46, y: 432, z: -555, radius: 14 + starScale * 68, param: stu * Math.PI * 0.82, color: [1.0, 0.72, 0.16], alpha: starScale * 0.96, emissive: 1.50 });
              fx3d.push({ type: 'ring', x: 0, y: 394, z: -580, radius: 56 + stu * 130, tiltX: 1.54, tiltZ: 0, param: -at * 5.8, color: [1.0, 0.56, 0.12], alpha: (1 - stu) * 0.80, emissive: 1.30 });
              flashLight = [1.02 * starScale, 0.58 * starScale, 0.16 * starScale];
            }
          } else if (realT < 94.30) {
            // 92.80 - 94.30s：【影子剑舞终结 · 炽金灭世反斜大斩！(右上→左下互补绝杀，轰落并肩重聚！）】
            const dt = realT - 92.80;
            const dropU = burstU(dt, 0.082, 8.8);
            const setU = U.clamp((dt - 0.082) / 1.40, 0, 1);
            heroX = U.lerp(74, 58, U.easeOutCubic(setU)); heroY = 0; heroZ = -455; heroTex = 'hero_guard_blue_2';
            shadow = {
              x: U.lerp(116, -82, dropU), y: Math.max(0, U.lerp(362, 0, dropU)), z: U.lerp(-572, -455, dropU),
              tex: dt < 0.34 ? 'hero_enbu_5' : 'hero_guard_blue_1',
              sx: dt < 0.09 ? 1.26 : 1.0, sy: dt < 0.09 ? 0.78 : 1.0, rotZ: U.lerp(-0.34, 0.0, U.clamp(dt / 0.28, 0, 1)), alpha: 0.96,
            };
            camX = -142; camY = U.lerp(136, 108, U.easeOutCubic(setU)); camZ = U.lerp(-232, -165, U.easeOutCubic(setU));
            tx = U.lerp(shadow.x, deityRecoilX * 0.35, 0.55); ty = Math.max(92, U.lerp(215, 165, setU)); tz = -635;
            fov = U.lerp(66, 56, U.easeOutCubic(setU)); roll = U.lerp(0.06, 0, setU);

            const fsU = U.clamp(dt / 0.72, 0, 1);
            fogSlash = [U.lerp(-400, -1220, burstU(dt, 0.55, 7.0)), 360 * burstU(dt, 0.55, 7.0), 1.55 * (1 - fsU * 0.65), 1 - U.smoothstep(0.60, 1.30, dt)];
            pushSakugaSlash(fx3d, extraParticles, realT, 92.80, {
              dur: 0.48, sweepDur: 0.048, tailLag: 0.026,
              x0: 375, y0: 480, z0: -635, x1: -375, y1: 18, z1: -678,
              riftW: 98, slashW: 720, slashH: 152, tilt: 0.62,
              color: [1.0, 0.66, 0.14], color2: [1.0, 0.98, 0.80], hitStar: 155,
              cone: true, coneDur: 0.28, coneLen: 420, coneW: 265, ring: true, ringRad: 380,
              hitX: deityRecoilX, hitY: 222, hitZ: -675, sparks: 205, sparkDur: 1.05, sparkSpeed: 570, seed: 5928,
            });
            if (dt < 0.68) {
              const bu2 = dt / 0.68;
              fx3d.push({ type: 'orb', x: deityRecoilX, y: 220, z: -690, radius: 74 + burstU(dt, 0.30, 7.0) * 155, param: dt * 8, color: [1.0, 0.44, 0.08], alpha: (1 - bu2 * bu2) * 0.62, emissive: 1.10 + 0.80 * (1 - bu2) });
              fx3d.push({ type: 'shock', x: deityRecoilX, y: 14, z: -675, radius: 95 + burstU(dt, 0.40, 6.8) * 515, color: [1.0, 0.72, 0.16], alpha: (1 - bu2) * 0.92, emissive: 1.45 });
            }
            pushSmokeBurst(sprites, at, 92.89, 1.05, -82, -455, 8, 62, 28, 0.76, [1.0, 0.86, 0.56]);
            pushRisingFeathers(fx3d, at, 0, -610, 26, 460, 320, 20, 440, 0.86, 5935);
            flashLight = [1.55 * Math.exp(-dt * 3.2), 0.76 * Math.exp(-dt * 3.2), 0.20 * Math.exp(-dt * 3.2)];
          } else {
            // 94.30 - 96.00s：双影并肩滑退落位，冰蓝寒雾自然升起，一像素不差直交 S5-07！
            const pu = (realT - 94.30) / 1.70;
            const landE = U.easeOutCubic(pu);
            heroX = U.lerp(58, 52, landE); heroZ = U.lerp(-455, -420, landE); heroY = 0;
            heroTex = 'hero_guard_blue_2';
            shadow = { x: -82, y: 0, z: U.lerp(-455, -425, landE), tex: 'hero_guard_blue_1', flipX: false, alpha: 0.92 };
            camX = U.lerp(-142, 185, U.easeInOutCubic(pu)); camY = U.lerp(108, 96, pu); camZ = U.lerp(-165, -145, pu);
            tx = 0; ty = U.lerp(165, 152, pu); tz = -590; fov = 56;
            fogColorA = [U.lerp(0.16, 0.06, pu), U.lerp(0.05, 0.14, pu), U.lerp(0.18, 0.28, pu)];
            fogColorB = [U.lerp(0.68, 0.24, pu), U.lerp(0.14, 0.62, pu), U.lerp(0.36, 0.96, pu)];
          }
        }
      }

      // =========================================================================
      // S5-07 (96.00 - 110.00s)：极寒冰矛连劈 × 百丈黑青潮津波（严控波宽 <= 1040 零穿柱！）× 狛犬顶浪与白蛇锁神
      // =========================================================================
      else if (realT < 110.00) {
        if (realT < 102.50) {
          const u = (realT - 96.00) / 6.50;
          heroX = 52; heroZ = -420; heroY = (realT >= 97.30 && realT < 99.60) ? Math.abs(Math.sin((realT - 97.30) * 3.5)) * 42 : 0;
          heroTex = realT < 97.30 ? 'hero_guard_blue_2' : (realT < 98.20 ? 'hero_counter_blue_3' : (realT < 99.10 ? 'hero_counter_blue_5' : 'hero_atk_blue_6'));
          shadow = { x: -82, y: 0, z: -425, tex: 'hero_guard_blue_1', flipX: false, alpha: 0.92 };
          camX = U.lerp(185, 225, u); camY = U.lerp(96, 132, u); camZ = U.lerp(-145, -25, u);
          tx = 0; ty = 152; tz = -580; fov = U.lerp(56, 62, u);
          fogColorA = [0.06, 0.14, 0.28]; fogColorB = [0.24, 0.62, 0.96];

          const spears = [97.40, 98.30, 99.20];
          for (let i = 0; i < spears.length; i++) {
            const st = spears[i];
            if (realT >= st - 0.65 && realT < st + 0.08) {
              const fu = U.clamp((realT - (st - 0.65)) / 0.65, 0, 1);
              fx3d.push({ type: 'spear', x0: (i - 1) * 140, y0: 255, z0: -680, x1: U.lerp((i - 1) * 140, heroX, fu), y1: U.lerp(255, 48, fu), z1: U.lerp(-680, heroZ, fu), width: 46, param: st, color: [0.46, 0.88, 1.0], alpha: 0.96, emissive: 1.40 });
            }
            pushSakugaSlash(fx3d, extraParticles, realT, st, { dur: 0.22, x0: heroX - 110, y0: 95, z0: heroZ - 12, x1: heroX + 110, y1: 18, z1: heroZ - 18, riftW: 36, slashW: 250, slashH: 62, tilt: i % 2 === 0 ? 0.42 : -0.42, color: [0.48, 0.94, 1.0], hitStar: 78, cone: true, coneLen: 165, coneW: 115, sparks: 72, seed: 5974 + i * 17 });
          }
          if (realT >= 100.80) {
            const wu = U.clamp((realT - 100.80) / 1.70, 0, 1);
            fx3d.push({ type: 'wave', x: 0, y: 0, z: U.lerp(-680, -495, U.easeOutCubic(wu)), w: 1040, h: 380, rotY: 0, color: [0.18, 0.56, 0.96], alpha: 0.86, emissive: 0.72, param: at * 2.2 });
          }
        } else {
          const u = (realT - 102.50) / 7.50;
          heroX = 58; heroZ = -385; heroY = 0; heroTex = 'hero_cast_red_1';
          shadow = { x: -72, y: 0, z: -390, tex: 'hero_cast_red_1', flipX: true, alpha: 0.92 };
          camX = U.lerp(225, 275, u); camY = U.lerp(122, 110, u); camZ = U.lerp(-35, -145, u);
          tx = 0; ty = 162; tz = -590; fov = 58;
          sprites.push({ tex: 'shiki_koma_' + (Math.floor(at * 3) % 2), x: -135, y: 0, z: -455, w: 158, h: 142, billboard: true, alpha: 0.98, tint: [1.14, 1.04, 0.78], rimAmt: 0.88, rimColor: [1.0, 0.82, 0.24], emissive: 0.42 });
          fx3d.push({ type: 'beam', x0: -135, y0: 0, z0: -455, x1: -135, y1: 520, z1: -455, width: 122, color: [1.0, 0.82, 0.26], alpha: 0.58, emissive: 1.20 });
          fx3d.push({ type: 'wave', x: 0, y: 0, z: -495, w: 1040, h: 350, rotY: 0, color: [0.18, 0.54, 0.94], alpha: 0.78 * (1 - u * 0.45), emissive: 0.65, param: at * 2.6 });
          if (realT >= 104.50) {
            const su = U.clamp((realT - 104.50) / 1.00, 0, 1);
            sprites.push({ tex: 'shiki_snake_' + (Math.floor(at * 4) % 2), x: 165, y: 128, z: -645, w: 170, h: 170, billboard: true, alpha: su, tint: [1.02, 1.12, 1.16], rimAmt: 0.85, rimColor: [0.46, 0.96, 1.0], emissive: 0.35 });
            for (let k = 0; k < 2; k++) {
              fx3d.push({ type: 'helix', x: 0, y0: 45, y1: 420, z: -725, r0: 195, r1: 165, turns: 3.4, segs: 60, progress: su, phase: k * Math.PI, width: 18, widthEnd: 10, spin: 4.5, mode: 0, color: [0.52, 0.96, 1.0], alpha: 0.82, emissive: 1.10 });
            }
          }
        }
      }

      // =========================================================================
      // S5-08 (110.00 - 136.00s)：双边蓄力 → 同时发射中轴对撞 → 角力推挤 → 超新星炸开拉开 630 尺超远距离！
      // =========================================================================
      else if (realT < 136.00) {
        if (realT < 113.00) {
          const cu = (realT - 110.00) / 3.00; const ce = U.easeInQuad(cu);
          heroX = 48; heroZ = -365; heroY = 0; heroTex = 'hero_guard_blue_2';
          shadow = { x: -58, y: 0, z: -370, tex: 'hero_guard_blue_2', flipX: true, alpha: 0.92 };
          deityWingSpread = 0.75 + ce * 0.40; deityTremble = Math.max(deityTremble, 4.5 * cu);
          fogColorA = [0.05, 0.14, 0.30]; fogColorB = [0.22, 0.68, 1.0];
          camX = U.lerp(-165, -108, cu); camY = U.lerp(138, 174, cu); camZ = U.lerp(-315, -385, cu);
          tx = 0; ty = 228; tz = -720; fov = U.lerp(52, 45, ce);
          const iceR = 22 + ce * 56 + Math.sin(at * 22) * 5;
          fx3d.push({ type: 'orb', x: 0, y: 235, z: -705, radius: iceR, color: [0.30, 0.82, 1.0], alpha: 0.92, emissive: 1.26, param: at * 7 });
          fx3d.push({ type: 'ring', x: 0, y: 235, z: -698, radius: U.lerp(155, 64, ce), tiltX: 1.48, tiltZ: 0.18, param: -at * 7.5, color: [0.46, 0.88, 1.0], alpha: 0.62, emissive: 1.08 });
          for (let k = 0; k < 2; k++) {
            fx3d.push({ type: 'helix', x0: Math.cos(k * Math.PI) * 240, y0: 235 + Math.sin(k * Math.PI) * 110, z0: -610, x1: 0, y1: 235, z1: -705, r0: 54 * (1 - ce * 0.5), r1: 12, turns: 2.0, segs: 42, progress: 1.0, width: 7, widthEnd: 3, phase: k * Math.PI, spin: -8.5, mode: 0, color: [0.34, 0.84, 1.0], alpha: 0.72 * cu, emissive: 1.15 });
          }
          pushContinuousSparks(extraParticles, at, 0, 235, -700, 68, 220 * (1 - ce * 0.45), 110, [0.42, 0.88, 1.0], [0.92, 0.98, 1.0], 6110);
          clashLight = [0, 235, -700, 2.0 * cu]; clashColor = [0.36, 0.84, 1.0]; flashLight = [0.22, 0.68 * cu, 1.15 * cu];
        } else if (realT < 116.00) {
          const cu = (realT - 113.00) / 3.00; const ce = U.easeInQuad(cu);
          heroX = 48; heroZ = -365; heroY = 0; heroTex = 'hero_cast_red_1';
          heroSX = 1.0 + ce * 0.10; heroSY = 1.0 - ce * 0.08;
          shadow = { x: -58, y: 0, z: -370, tex: 'hero_cast_red_1', flipX: true, alpha: 0.94 };
          fogColorA = [0.20, 0.06, 0.05]; fogColorB = [0.85, 0.28, 0.10];
          camX = U.lerp(158, 118, cu); camY = U.lerp(68, 56, cu); camZ = U.lerp(-185, -218, cu);
          tx = 0; ty = 64; tz = -365; fov = U.lerp(50, 44, ce);
          const fireR = 20 + ce * 48 + Math.sin(at * 24) * 4;
          fx3d.push({ type: 'orb', x: 0, y: 62, z: -365, radius: fireR, color: [1.0, 0.42, 0.08], alpha: 0.94, emissive: 1.42, param: at * 8 });
          fx3d.push({ type: 'ring', x: 0, y: 62, z: -360, radius: U.lerp(168, 64, ce), tiltX: 1.46, tiltZ: -0.22, param: at * 8.2, color: [1.0, 0.72, 0.20], alpha: 0.78, emissive: 1.24 });
          for (let k = 0; k < 2; k++) {
            fx3d.push({ type: 'helix', x: 0, y0: 6, y1: 128, z: -365, r0: 128 * (1 - ce * 0.55), r1: 18, turns: 2.2, segs: 42, progress: 1.0, width: 7, widthEnd: 3, phase: k * Math.PI, spin: 8.5, mode: 0, color: k === 1 ? [1.0, 0.84, 0.24] : [1.0, 0.36, 0.08], alpha: 0.72 * cu, emissive: 1.18 });
          }
          fx3d.push({ type: 'orb', x: 0, y: 235, z: -705, radius: 92 + Math.sin(at * 24) * 6, color: [0.34, 0.84, 1.0], alpha: 0.96, emissive: 1.48, param: at * 7 });
          pushContinuousSparks(extraParticles, at, 0, 62, -365, 68, 165 * (1 - ce * 0.45), 140, [1.0, 0.48, 0.10], [1.0, 0.88, 0.32], 6113);
          clashLight = [0, 62, -365, 2.0 * cu]; clashColor = [1.0, 0.48, 0.12]; flashLight = [1.12 * cu, 0.48 * cu, 0.14];
        } else if (realT < 117.60) {
          const su = (realT - 116.00) / 1.60;
          heroX = 48; heroZ = -365; heroY = 0; heroTex = 'hero_cast_red_1';
          shadow = { x: -58, y: 0, z: -370, tex: 'hero_cast_red_1', flipX: true, alpha: 0.94 };
          camX = U.lerp(295, 316, su); camY = 122; camZ = U.lerp(-235, -252, su);
          tx = 0; ty = 148; tz = -545; fov = U.lerp(58, 56, su); vignette = U.lerp(0.54, 0.70, su);
          fx3d.push({ type: 'orb', x: 0, y: 62, z: -365, radius: 78 + Math.sin(at * 28) * 8, color: [1.0, 0.42, 0.08], alpha: 0.98, emissive: 1.72, param: at * 9 });
          fx3d.push({ type: 'ring', x: 0, y: 62, z: -360, radius: 86 + Math.sin(at * 18) * 10, tiltX: 1.48, tiltZ: 0.14, param: at * 10, color: [1.0, 0.78, 0.24], alpha: 0.88, emissive: 1.48 });
          fx3d.push({ type: 'orb', x: 0, y: 235, z: -705, radius: 102 + Math.sin(at * 28) * 9, color: [0.34, 0.84, 1.0], alpha: 0.98, emissive: 1.65, param: -at * 9 });
          fx3d.push({ type: 'ring', x: 0, y: 235, z: -698, radius: 112 + Math.sin(at * 18) * 12, tiltX: 1.48, tiltZ: -0.14, param: -at * 10, color: [0.54, 0.92, 1.0], alpha: 0.88, emissive: 1.45 });
          clashLight = [0, 148, -545, 1.8]; clashColor = [1.0, 0.62, 0.36];
        } else if (realT < 118.30) {
          const fu = (realT - 117.60) / 0.70; const fe = U.easeOutQuad(fu);
          heroX = 48; heroZ = -365; heroY = 0; heroTex = 'hero_cast_red_1';
          shadow = { x: -58, y: 0, z: -370, tex: 'hero_cast_red_1', flipX: true, alpha: 0.94 };
          camX = 316; camY = 122; camZ = -252; tx = 0; ty = 152; tz = -545; fov = 56;
          const hTipZ = U.lerp(-365, -545, fe), hTipY = U.lerp(62, 162, fe);
          const dTipZ = U.lerp(-705, -545, fe), dTipY = U.lerp(235, 162, fe);
          fx3d.push({ type: 'clashbeam', x0: 0, y0: 62, z0: -365, x1: 0, y1: hTipY, z1: hTipZ, width: 92, color: [1.0, 0.40, 0.08], alpha: 0.98, emissive: 1.62, param: 0.0 });
          fx3d.push({ type: 'orb', x: 0, y: hTipY, z: hTipZ, radius: 52, color: [1.0, 0.68, 0.20], alpha: 0.95, emissive: 1.65, param: at * 10 });
          fx3d.push({ type: 'clashbeam', x0: 0, y0: 235, z0: -705, x1: 0, y1: dTipY, z1: dTipZ, width: 96, color: [0.34, 0.80, 1.0], alpha: 0.96, emissive: 1.54, param: 1.0 });
          fx3d.push({ type: 'orb', x: 0, y: dTipY, z: dTipZ, radius: 56, color: [0.46, 0.90, 1.0], alpha: 0.95, emissive: 1.60, param: -at * 10 });
          clashLight = [0, 162, -545, 2.2]; clashColor = [1.0, 0.64, 0.28];
        } else if (realT < 128.00) {
          const cu = (realT - 118.30) / 9.70;
          const tug = Math.sin(cu * Math.PI * 2.2) * 34 * (1 - cu * 0.45);
          const pushBack = U.easeInOutCubic(U.clamp((realT - 121.50) / 6.50, 0, 1));
          const clashZ = U.lerp(-545, -628, pushBack) + tug;
          const clashY = U.lerp(162, 185, pushBack);
          heroX = 48; heroZ = -365; heroY = 0; heroTex = 'hero_cast_red_1';
          shadow = { x: -58, y: 0, z: -370, tex: 'hero_cast_red_1', flipX: true, alpha: 0.94 };
          camX = U.lerp(316, 338, cu); camY = U.lerp(122, 134, cu); camZ = U.lerp(-252, -305, cu);
          tx = 0; ty = 158; tz = U.lerp(-545, -595, pushBack); fov = U.lerp(56, 61, cu); roll = -0.022 * Math.sin(cu * Math.PI);

          fx3d.push({ type: 'clashbeam', x0: 0, y0: 62, z0: -365, x1: 0, y1: clashY, z1: clashZ, width: 94 + pushBack * 34, color: [1.0, 0.40, 0.08], alpha: 0.96, emissive: 1.60, param: 0.0 });
          fx3d.push({ type: 'clashbeam', x0: 0, y0: 235, z0: -735, x1: 0, y1: clashY, z1: clashZ, width: 96 - pushBack * 18, color: [0.34, 0.80, 1.0], alpha: 0.95, emissive: 1.50, param: 1.0 });
          const overload = U.smoothstep(125.00, 128.00, realT);
          fx3d.push({ type: 'orb', x: 0, y: clashY, z: clashZ, radius: 92 + Math.sin(at * 22) * 12 + overload * 52, color: [1.0, 0.62, 0.16], alpha: 0.96, emissive: 1.72, param: at * 7 });
          fx3d.push({ type: 'orb', x: 0, y: clashY, z: clashZ + 4, radius: 52 + Math.sin(at * 28) * 8 + overload * 28, color: [1.0, 0.96, 0.82], alpha: 0.96, emissive: 1.85, param: -at * 9 });
          fx3d.push({ type: 'impactring', x: 0, y: clashY, z: clashZ, radius: 118 + Math.sin(at * 16) * 20 + overload * 55, tiltX: 1.54, tiltZ: 0.12, param: at * 8, color: [1.0, 0.62, 0.18], alpha: 0.88, emissive: 1.45 });
          if (realT < 119.00) {
            const cdt = realT - 118.30;
            fx3d.push({ type: 'star', x: 0, y: 162, z: -545, radius: 135 * (1 - cdt / 0.70), param: cdt * 6, color: [1.0, 0.94, 0.72], alpha: 1 - cdt / 0.70, emissive: 1.8 });
          }
          const debP = (at * 1.45) % 1.0;
          fx3d.push({ type: 'debris', x: 0, y: clashY, z: clashZ, radius: 180, color: [1.0, 0.56, 0.18], alpha: (1 - debP) * 0.90, emissive: 0.75, param: debP, sweep: [debP, 6183] });
          clashLight = [0, clashY, clashZ, 2.4 + overload * 0.8]; clashColor = [1.0, 0.54, 0.18]; flashLight = [1.15, 0.52, 0.24];
          pushContinuousSparks(extraParticles, at, 0, clashY, clashZ, 82, 170, 220, [1.0, 0.50, 0.12], [0.46, 0.88, 1.0], 6183);
        } else {
          const bdt = realT - 128.00;
          const knockE = U.easeOutCubic(U.clamp(bdt / 2.60, 0, 1));
          heroX = U.lerp(48, 28, knockE); heroZ = U.lerp(-365, -165, knockE);
          heroY = bdt < 0.85 ? Math.sin((bdt / 0.85) * Math.PI) * 34 : 0;
          heroTex = bdt < 0.85 ? 'hero_dmg2' : (bdt < 2.60 ? 'hero_guard_blue_2' : 'hero_guard_blue_1');
          heroRotZ = bdt < 0.85 ? 0.26 : (bdt < 2.60 ? 0.12 * (1 - (bdt - 0.85) / 1.75) : 0);
          shadow = { x: U.lerp(-58, -42, knockE), y: heroY * 0.85, z: U.lerp(-370, -172, knockE), tex: heroTex, flipX: true, alpha: 0.90 };
          deityZ = U.lerp(-735, -795, knockE);
          if (bdt < 0.11) { impactFx = [1.0, 0.78, realT * 28, 0]; impactCol = [1.0, 0.36, 0.08]; cinemaHide = true; }
          if (bdt >= 0.85 && bdt < 2.90) {
            pushSmokeBurst(sprites, at, 128.85, 1.45, heroX, heroZ, 9, 52, 28, 0.82, [0.92, 0.72, 0.56]);
            pushSmokeBurst(sprites, at, 129.35, 1.35, shadow.x, shadow.z, 7, 46, 24, 0.72, [0.92, 0.78, 0.46]);
          }
          const pullE = U.easeOutCubic(U.clamp(bdt / 2.20, 0, 1));
          const focusWing = U.easeInOutCubic(U.clamp((bdt - 2.60) / 4.20, 0, 1));
          camX = U.lerp(185, 145, pullE) + focusWing * 45;
          camY = U.lerp(132, 168, pullE) - focusWing * 12;
          camZ = U.lerp(-145, 72, pullE) - focusWing * 235;
          tx = focusWing * 95; ty = U.lerp(205, 185, pullE) + focusWing * 38; tz = U.lerp(-580, -520, pullE) - focusWing * 185;
          fov = U.lerp(60, 64, pullE) - focusWing * 8;
          if (bdt >= 2.20) {
            pushContinuousSparks(extraParticles, at, 225, 215, -780, 56, 120, 145, [1.0, 0.44, 0.10], [1.0, 0.82, 0.24], 6310);
          }
          if (bdt < 3.40) {
            const ba = 1 - bdt / 3.40;
            fx3d.push({ type: 'sun', x: deityRecoilX * 0.4, y: 275, z: -615, radius: 105 + burstU(bdt, 0.85, 6.0) * 160, param: at * 3.8, color: [1.0, 0.44, 0.08], alpha: ba * 0.86, emissive: 1.35 });
            fx3d.push({ type: 'shock', x: 0, y: 18, z: -615, radius: 85 + burstU(bdt, 0.90, 5.8) * 435, color: [1.0, 0.54, 0.14], alpha: ba * 0.92, emissive: 1.50 });
            fx3d.push({ type: 'impactring', x: 0, y: 245, z: -615, radius: 80 + burstU(bdt, 0.72, 6.2) * 380, tiltX: 1.48, tiltZ: -0.22, param: bdt * 6, color: [0.46, 0.90, 1.0], alpha: ba * 0.86, emissive: 1.40 });
            if (bdt < 1.35) {
              const ff = 'fx_fireball_' + Math.min(6, Math.floor((bdt / 1.35) * 7));
              sprites.push({ tex: ff, x: deityRecoilX * 0.5 + 65, y: 82, z: -620, w: 420, h: 460, billboard: true, additive: true, writeDepth: false, alpha: (1 - bdt / 1.35) * 0.86, tint: [1.22, 0.58, 0.16], emissive: 0.72 });
            }
          }
          pushSparkBurst(extraParticles, realT, 128.00, 2.20, 0, 225, -615, 175, 580, [1.0, 0.48, 0.10], [0.46, 0.90, 1.0], 6280);
          clashLight = [0, 215, -615, 2.4 * Math.exp(-bdt * 0.9)]; clashColor = [1.0, 0.46, 0.10];
          flashLight = [1.65 * Math.exp(-bdt * 1.1), 0.65 * Math.exp(-bdt * 1.1), 0.22 * Math.exp(-bdt * 1.1)];
        }
      }

      // =========================================================================
      // S5-09 (136.00 - 162.00s)：零穿帮蓄力融刀 → 148.50s 巨炮射出 → 150-162s 12 秒电影级慢镜头单调迫近！
      // =========================================================================
      else if (realT < 162.00) {
        deityZ = -795;
        deityWingSpread = 0.86 + U.smoothstep(136.00, 148.50, realT) * 0.28;
        fogColorA = [0.20, 0.02, 0.08]; fogColorB = [0.74, 0.08, 0.24];
        fogPink = 0.52; volFogPink = 0.42;

        if (realT < 143.00) {
          const u = (realT - 136.00) / 7.00;
          heroX = 28; heroZ = -165; heroY = 0; heroTex = 'hero_guard_blue_2';
          shadow = { x: -42, y: 0, z: -172, tex: 'hero_guard_blue_2', flipX: true, alpha: 0.92 };
          deityTremble = Math.max(deityTremble, 5.5 + u * 6.5);
          camX = U.lerp(-148, 128, U.easeInOutCubic(u)); camY = U.lerp(136, 118, u); camZ = U.lerp(-225, -295, u);
          tx = 0; ty = U.lerp(245, 220, u); tz = -760; fov = U.lerp(60, 56, u);

          const orbRad = 38 + u * 112 + Math.sin(at * 18) * 7;
          fx3d.push({ type: 'void', x: 0, y: 225, z: -730, radius: orbRad, param: at * 5.0, color: [0.96, 0.08, 0.28], alpha: 0.98, emissive: 1.55 });
          for (let li = 0; li < 6; li++) {
            const ang = (li / 6) * Math.PI * 2 + at * 0.35;
            fx3d.push({ type: 'beam', x0: Math.cos(ang) * 330, y0: 0, z0: -600 + Math.sin(ang) * 210, x1: 0, y1: 225, z1: -730, width: 20 + u * 14, color: [0.96, 0.12, 0.32], alpha: 0.72 * u, emissive: 1.35 });
          }
          fx3d.push({ type: 'telegraph', x0: 0, y0: 4, z0: -730, x1: 0, y1: 4, z1: -145, width: 245, color: [1.0, 0.08, 0.24], alpha: u * 0.80, emissive: 1.45, param: realT * 9 });
          flashLight = [1.05 * u, 0.10, 0.24];
        } else if (realT < 148.50) {
          const u = (realT - 143.00) / 5.50;
          const mergeE = U.easeInOutCubic(U.clamp((realT - 143.80) / 3.80, 0, 1));
          heroX = U.lerp(28, 0, U.easeOutCubic(U.clamp(u * 2.0, 0, 1))); heroZ = -165; heroY = 0;
          heroTex = realT < 147.00 ? 'hero_iaido_pose' : 'hero_tenchi_1'; heroGlow = 1.65 + mergeE * 1.35;
          deityTremble = Math.max(deityTremble, 11.5);
          if (mergeE < 0.98) {
            shadow = { x: U.lerp(-42, 0, mergeE), y: U.lerp(0, 42, mergeE), z: U.lerp(-172, -165, mergeE), tex: 'hero_idle_0', flipX: false, alpha: (1 - mergeE) * 0.94 };
          }
          fx3d.push({ type: 'void', x: 0, y: 225, z: -730, radius: 152 + Math.sin(at * 28) * 12, param: at * 7.5, color: [1.0, 0.10, 0.30], alpha: 0.98, emissive: 1.72 });
          fx3d.push({ type: 'telegraph', x0: 0, y0: 4, z0: -730, x1: 0, y1: 4, z1: -145, width: 250, color: [1.0, 0.08, 0.24], alpha: 0.85, emissive: 1.55, param: realT * 12 });
          if (realT >= 143.80) {
            fx3d.push({ type: 'helix', x: 0, y0: 4, y1: 112, z: -165, r0: U.lerp(86, 20, mergeE), r1: 14, turns: 2.2, segs: 42, progress: 1.0, width: 5, widthEnd: 2, spin: 6.4, mode: 0, color: [1.0, 0.80, 0.22], alpha: 0.62, emissive: 1.18 });
            fx3d.push({ type: 'helix', x: 0, y0: 4, y1: 112, z: -165, r0: U.lerp(86, 20, mergeE), r1: 14, turns: 2.2, segs: 42, progress: 1.0, phase: Math.PI, width: 5, widthEnd: 2, spin: -6.4, mode: 0, color: [0.24, 0.94, 1.0], alpha: 0.62, emissive: 1.18 });
            fx3d.push({ type: 'ring', x: 0, y: 8, z: -165, radius: U.lerp(110, 42, mergeE), param: at * 5.5, color: [1.0, 0.84, 0.28], alpha: 0.78, emissive: 1.25 });
          }
          camX = U.lerp(132, 86, U.easeInOutCubic(u)); camY = U.lerp(66, 52, u); camZ = U.lerp(-18, -36, U.easeInOutCubic(u));
          tx = 0; ty = U.lerp(72, 68, u); tz = -265; fov = U.lerp(52, 46, u);
          pushRisingFeathers(fx3d, at, 0, -165, 22, 220, 160, 10, 240, 0.85, 6430);
          pushContinuousSparks(extraParticles, at, 0, 42, -165, 58, 110, 150, [0.26, 0.96, 1.0], [1.0, 0.82, 0.24], 6435);
          flashLight = [1.18, 0.16, 0.30];
        } else if (realT < 150.00) {
          const lu = (realT - 148.50) / 1.50; const le = U.easeOutCubic(lu);
          const beamFrontZ = U.lerp(-725, -460, le);
          const beamFrontY = U.lerp(225, 162, le);
          heroX = 0; heroZ = -165; heroY = 0; heroTex = 'hero_tenchi_1'; heroGlow = 2.6;
          camX = U.lerp(265, 295, le); camY = U.lerp(132, 118, le); camZ = U.lerp(-245, -205, le);
          tx = 0; ty = U.lerp(205, 162, le); tz = U.lerp(-660, -490, le); fov = U.lerp(62, 58, le);

          fx3d.push({ type: 'void', x: 0, y: 225, z: -730, radius: 145, param: at * 8.0, color: [1.0, 0.08, 0.28], alpha: 0.98, emissive: 1.65 });
          fx3d.push({ type: 'dragonbeam', x0: 0, y0: 225, z0: -730, x1: 0, y1: beamFrontY, z1: beamFrontZ, width: 174, sweep: [1.0, 1.0], color: [1.0, 0.10, 0.28], alpha: 0.98, emissive: 1.68, param: 0.0 });
          fx3d.push({ type: 'void', x: 0, y: beamFrontY, z: beamFrontZ, radius: 84 + Math.sin(at * 24) * 6, param: at * 7.0, color: [1.0, 0.14, 0.34], alpha: 0.96, emissive: 1.62 });
          fx3d.push({ type: 'orb', x: 0, y: beamFrontY, z: beamFrontZ + 4, radius: 98 + Math.sin(at * 18) * 8, param: -at * 6.0, color: [1.0, 0.28, 0.18], alpha: 0.72, emissive: 1.48 });
          fx3d.push({ type: 'impactring', x: 0, y: beamFrontY, z: beamFrontZ + 6, radius: 125 + Math.sin(at * 22) * 16, tiltX: 1.54, tiltZ: 0.10, param: at * 9, color: [1.0, 0.16, 0.36], alpha: 0.92, emissive: 1.55 });
          fx3d.push({ type: 'shock', x: 0, y: 18, z: -720, radius: 85 + le * 435, color: [1.0, 0.12, 0.30], alpha: (1 - lu) * 0.90, emissive: 1.45 });
          clashLight = [0, beamFrontY, beamFrontZ, 2.5]; clashColor = [1.0, 0.12, 0.28]; flashLight = [1.45, 0.14, 0.32];
        } else {
          // 150.00 - 162.00s：12 秒电影级慢镜头单调迫近 (-460 -> -245，绝不回退！)
          const slowU = (realT - 150.00) / 12.00;
          const slowT = 150.00 + (realT - 150.00) * 0.14;
          const beamFrontZ = U.lerp(-460, -245, slowU);
          const beamFrontY = U.lerp(162, 110, slowU);
          heroX = 0; heroZ = -165; heroY = 0; heroTex = realT < 157.50 ? 'hero_iaido_pose' : 'hero_tenchi_1'; heroGlow = 2.4 + slowU * 0.9;
          deityTremble = 2.0;

          if (realT < 156.00) {
            const me = U.easeInOutSine((realT - 150.00) / 6.00);
            camX = U.lerp(295, 195, me); camY = U.lerp(118, 72, me); camZ = U.lerp(-205, -62, me);
            tx = 0; ty = U.lerp(158, 128, me); tz = U.lerp(-450, -345, me); fov = U.lerp(58, 50, me); roll = U.lerp(-0.018, 0.015, me);
          } else {
            const me = U.easeInOutCubic((realT - 156.00) / 6.00);
            camX = U.lerp(195, 86, me); camY = U.lerp(72, 48, me); camZ = U.lerp(-62, -26, me);
            tx = U.lerp(0, 8, me); ty = U.lerp(128, 62, me); tz = U.lerp(-345, -205, me); fov = U.lerp(50, 42, me); roll = U.lerp(0.015, 0.0, me);
          }
          vignette = U.lerp(0.58, 0.84, slowU); exposure = U.lerp(1.04, 0.88, slowU); desat = U.lerp(0.04, 0.18, slowU); heartPulse = 0.25 + slowU * 0.45;

          fx3d.push({ type: 'void', x: 0, y: 225, z: -730, radius: 138, param: slowT * 4.0, color: [1.0, 0.08, 0.28], alpha: 0.96, emissive: 1.55 });
          fx3d.push({ type: 'dragonbeam', x0: 0, y0: 225, z0: -730, x1: 0, y1: beamFrontY, z1: beamFrontZ, width: 176, sweep: [1.0, 1.0], color: [1.0, 0.10, 0.28], alpha: 0.98, emissive: 1.62, param: 0.0 });
          fx3d.push({ type: 'void', x: 0, y: beamFrontY, z: beamFrontZ, radius: 88 + Math.sin(slowT * 8) * 5, param: slowT * 5.0, color: [1.0, 0.14, 0.34], alpha: 0.96, emissive: 1.60 });
          fx3d.push({ type: 'orb', x: 0, y: beamFrontY, z: beamFrontZ + 6, radius: 102 + Math.sin(slowT * 6) * 6, param: -slowT * 4.5, color: [1.0, 0.28, 0.16], alpha: 0.72, emissive: 1.45 });
          fx3d.push({ type: 'cone', x0: 0, y0: beamFrontY, z0: beamFrontZ + 12, x1: 0, y1: beamFrontY + 26, z1: beamFrontZ - 145, width: 220, param: (slowT * 0.8) % 1.0, color: [1.0, 0.14, 0.34], alpha: 0.78, emissive: 1.45 });
          for (let ri = 0; ri < 2; ri++) {
            const rp = ((slowT * 0.65 + ri * 0.5) % 1.0);
            fx3d.push({ type: 'impactring', x: 0, y: beamFrontY, z: beamFrontZ - ri * 28, radius: 105 + rp * 115, tiltX: 1.54, tiltZ: ri === 0 ? 0.14 : -0.14, param: slowT * 3, color: [1.0, 0.18, 0.38], alpha: (1 - rp) * 0.85, emissive: 1.40 });
          }
          for (let si = 0; si < 75; si++) {
            const ss = si * 7.31 + 6500;
            const px = (U.hash(ss) - 0.5) * 680 + Math.sin(slowT * 1.4 + ss) * 14;
            const py = 18 + U.hash(ss + 1) * 320 + Math.cos(slowT * 1.2 + ss) * 10;
            const pz = U.lerp(-660, -135, U.hash(ss + 2)) + (realT - 150.00) * 3.8;
            const isCyan = si % 4 === 0;
            extraParticles.push([px, py, pz, isCyan ? 0.32 : 1.0, isCyan ? 0.96 : 0.22, isCyan ? 1.0 : 0.38, 0.82, 2.8 + U.hash(ss + 3) * 3.2]);
          }
          pushRisingFeathers(fx3d, slowT, 0, -175, 18, 280, 180, 14, 240, 0.82, 6510);
          clashLight = [0, beamFrontY, beamFrontZ, 2.4]; clashColor = [1.0, 0.12, 0.30]; flashLight = [1.22, 0.14, 0.30];
        }
      }

      // =========================================================================
      // S5-10 (162.00 - 180.00s)：0.32s 青眸真空 → 《雪華繚乱》最高潮一闪劈炮分流 → 三段跳切终极斩神！
      // =========================================================================
      else if (realT < 180.00) {
        deityZ = -795;
        if (realT < 162.32) {
          const vu = (realT - 162.00) / 0.32;
          cinemaHide = true;
          heroX = -32; heroZ = -165; heroY = 0; heroTex = 'hero_tenchi_1';
          camX = 72; camY = 48; camZ = -22; tx = 8; ty = 56; tz = -205; fov = 42;
          vignette = 0.88; exposure = 0.84; desat = 0.26;
          fx3d.push({ type: 'dragonbeam', x0: 0, y0: 225, z0: -730, x1: 0, y1: 110, z1: -245, width: 174, sweep: [1.0, 1.0], color: [1.0, 0.10, 0.28], alpha: 0.86, emissive: 1.25, param: 0.0 });
          fx3d.push({ type: 'void', x: 0, y: 110, z: -245, radius: 86, param: 162.0, color: [1.0, 0.14, 0.34], alpha: 0.92, emissive: 1.45 });
          fx3d.push({ type: 'orb', x: 0, y: 110, z: -240, radius: 98, param: -162.0, color: [1.0, 0.26, 0.16], alpha: 0.62, emissive: 1.30 });
          fx3d.push({ type: 'star', x: -50, y: 24, z: -154, radius: 8 + Math.sin(vu * Math.PI) * 26, param: 0.22, color: [0.95, 1.0, 1.0], alpha: 0.96, emissive: 1.80 });
        } else if (realT < 165.60) {
          const du = (realT - 162.32) / 3.28; const de = U.easeInQuad(du);
          heroX = 0; heroZ = U.lerp(-165, -755, de); heroY = U.lerp(72, 218, de) - 18;
          heroTex = 'hero_tenchi_2'; heroSX = 1.22; heroSY = 0.88; heroRotZ = -0.20;
          camX = U.lerp(245, 295, du); camY = U.lerp(116, 168, du); camZ = U.lerp(-45, -455, de);
          tx = 0; ty = U.lerp(122, 208, de); tz = U.lerp(-320, -720, de); fov = U.lerp(58, 64, du);
          radialZoom = Math.max(radialZoom, 0.38 * Math.sin(du * Math.PI));

          const hitBeam = heroZ <= -245;
          const cutFrac = U.clamp(U.invLerp(-730, -245, heroZ), 0.02, 0.98);
          fx3d.push({ type: 'dragonbeam', x0: 0, y0: 225, z0: -730, x1: 0, y1: 110, z1: -245, width: 178, sweep: hitBeam ? [cutFrac, 1.0] : [1.0, 1.0], color: [1.0, 0.10, 0.28], alpha: 0.96, emissive: 1.62, param: hitBeam ? 1.0 : 0.0 });
          fx3d.push({ type: 'cone', x0: 0, y0: heroY + 26, z0: heroZ + 8, x1: 0, y1: heroY + 10, z1: heroZ + 260, width: 205, param: du, color: [0.30, 0.96, 1.0], alpha: 0.90, emissive: 1.58 });
          pushTrailRibbon(fx3d, (s) => [0, U.lerp(72, 218, U.easeInQuad(s)) + 8, U.lerp(-165, -755, U.easeInQuad(s))], du, 0.48, 24, 30, 6, 0, [0.28, 0.96, 1.0], 0.96, 1.62);
          pushTrailRibbon(fx3d, (s) => [0, U.lerp(72, 218, U.easeInQuad(s)) + 20, U.lerp(-165, -755, U.easeInQuad(s))], du, 0.44, 22, 22, 5, 0, [1.0, 0.82, 0.24], 0.92, 1.68);
          pushAfterimages(sprites, 'hero_tenchi_2', 5, (s) => [0, U.lerp(72, 218, U.easeInQuad(s)) - 18, U.lerp(-165, -755, U.easeInQuad(s))], du, 0.055, heroW, heroH, false, -0.20, [0.34, 0.96, 1.0], 0.56);
          clashLight = [0, heroY + 26, heroZ, 2.5]; clashColor = [0.34, 0.96, 1.0];
          pushContinuousSparks(extraParticles, at, 0, heroY + 26, heroZ + 16, 78, 135, 195, [0.32, 0.96, 1.0], [1.0, 0.24, 0.36], 6623);
        } else if (realT < 168.00) {
          const su = (realT - 165.60) / 2.40;
          heroX = U.lerp(0, -48, U.easeOutCubic(su)); heroZ = U.lerp(-810, -365, U.easeOutExpo(U.clamp(su * 1.4, 0, 1)));
          heroY = su < 0.35 ? U.lerp(145, 0, su / 0.35) : 0;
          heroTex = su < 0.45 ? 'hero_tenchi_5' : 'hero_iaido_pose';
          camX = U.lerp(185, 86, U.easeInOutCubic(su)); camY = U.lerp(72, 46, su); camZ = U.lerp(-245, -162, U.easeInOutCubic(su));
          tx = -8; ty = U.lerp(135, 168, su); tz = -660; fov = U.lerp(56, 52, su);
          pushSakugaSlash(fx3d, extraParticles, realT, 165.55, { dur: 0.36, x0: -320, y0: 420, z0: -735, x1: 320, y1: 60, z1: -775, riftW: 96, slashW: 660, slashH: 152, tilt: -0.52, color: [0.28, 0.96, 1.0], color2: [1.0, 0.90, 0.44], hitStar: 145, cone: true, coneLen: 380, coneW: 245, ring: true, ringRad: 340, hitX: 0, hitY: 225, hitZ: -765, sparks: 155, seed: 6655 });
          if (realT >= 166.30) pushSmokeBurst(sprites, at, 166.30, 0.70, heroX, heroZ, 8, 68, 28, 0.76, [0.58, 0.94, 1.0]);
        } else if (realT < 168.52) {
          cinemaHide = true; heroX = -48; heroZ = -365; heroY = 0; heroTex = 'hero_iaido_pose'; deityFrozen = true;
          if (realT < 168.18) {
            camX = 88; camY = 52; camZ = -128; tx = 0; ty = 175; tz = -720; fov = 56;
            impactFx = [1.0, 0.38, realT * 26, 0]; impactCol = [0.42, 0.98, 1.0];
            fx3d.push({ type: 'rift', x0: -360, y0: 540, z0: -750, x1: 360, y1: 18, z1: -750, width: 112, sweep: [0, 1], color: [0.42, 0.98, 1.0], alpha: 1.0, emissive: 1.85, param: 168.0 });
          } else if (realT < 168.34) {
            camX = -96; camY = 38; camZ = -345; tx = 0; ty = 255; tz = -795; fov = 52; roll = 0.085;
            impactFx = [0.58, 0.94, realT * 30, 0]; impactCol = [1.0, 0.84, 0.28]; deitySplit = 0.08;
            fx3d.push({ type: 'rift', x0: -380, y0: 560, z0: -750, x1: 380, y1: 12, z1: -750, width: 132, sweep: [0, 1], color: [1.0, 0.86, 0.32], alpha: 1.0, emissive: 1.95, param: 168.2 });
          } else {
            camX = 0; camY = 148; camZ = -315; tx = 0; ty = 245; tz = -795; fov = 48; roll = -0.052;
            impactFx = [0.22, 0.82, realT * 32, 0]; impactCol = [0.46, 0.98, 1.0]; deitySplit = 0.16;
            fx3d.push({ type: 'impactring', x: 0, y: 245, z: -750, radius: 185, tiltX: 1.50, tiltZ: 0.24, param: realT * 8, color: [0.44, 0.98, 1.0], alpha: 0.96, emissive: 1.75 });
            fx3d.push({ type: 'impactring', x: 0, y: 245, z: -746, radius: 295, tiltX: 1.44, tiltZ: -0.28, param: -realT * 7, color: [1.0, 0.84, 0.30], alpha: 0.92, emissive: 1.65 });
          }
        } else {
          const du = (realT - 168.52) / 11.48;
          const pullE = U.easeOutCubic(U.clamp(du * 1.45, 0, 1));
          heroX = -48; heroZ = -365; heroY = 0; heroTex = 'hero_idle_' + (Math.floor(at * 4.5) % 6);
          camX = U.lerp(115, 22, pullE); camY = U.lerp(118, 162, pullE); camZ = U.lerp(-145, 72, pullE);
          tx = 0; ty = U.lerp(240, 210, pullE); tz = -775; fov = U.lerp(56, 62, pullE);

          deitySplit = U.clamp(0.16 + du * 1.15, 0, 1);
          deityDissolve = U.clamp((realT - 170.80) / 8.60, 0, 1);
          fogPink = U.lerp(0.45, 0.0, U.easeOutCubic(du)); volFogPink = U.lerp(0.38, 0.0, U.easeOutCubic(du));
          fogDensity = U.lerp(0.00042, 0.00018, du); exposure = 1.04; bloomAmt = 0.72;
          if (realT < 171.40) {
            const sdt = realT - 168.52; const sa = 1 - sdt / 2.88;
            fx3d.push({ type: 'shock', x: 0, y: 18, z: -780, radius: 95 + burstU(sdt, 0.95, 5.5) * 445, color: [0.36, 0.96, 1.0], alpha: sa * 0.92, emissive: 1.50 });
            fx3d.push({ type: 'beam', x0: 0, y0: 0, z0: -780, x1: 0, y1: 960, z1: -780, width: 120 * sa, color: [0.42, 0.96, 1.0], alpha: sa * 0.65, emissive: 1.35 });
            fx3d.push({ type: 'debris', x: 0, y: 240, z: -760, radius: 260, color: [0.45, 0.96, 1.0], alpha: sa * 0.92, emissive: 0.75, param: Math.min(1, sdt / 2.0), sweep: [Math.min(1, sdt / 2.0), 6685] });
          }
          pushRisingFeathers(fx3d, at, 0, -680, 32, 620, 480, 12, 480, (1 - du * 0.35) * 0.88, 6690);
          pushContinuousSparks(extraParticles, at, 0, 180, -760, 95, 340, 240, [0.38, 0.96, 1.0], [1.0, 0.84, 0.34], 6695);
          flashLight = [0.62 * (1 - du * 0.6), 0.92 * (1 - du * 0.5), 1.05 * (1 - du * 0.5)];
        }
      }

      // =========================================================================
      // S5-11 (180.00 - 192.00s)：破晓余韵胜利微笑 × 189.60s 地底闷震伏笔（100% 一镜无缝承接第六幕 0.00s！）
      // =========================================================================
      else {
        const u = (realT - 180.00) / 12.00;
        const seamU = U.smoothstep(189.60, 192.00, realT);
        showDeity = false; heroX = 0; heroZ = -340; heroY = 0;
        deityX = 0; deityY = 10; deityZ = -735;
        deityLight = U.lerp(1.45, 0.95, u);
        deityColor = [1.0, 0.85, 0.58];
        heroTex = realT < 189.60 ? 'hero_win' : 'hero_guard_blue_0';
        heroW = U.lerp(92, 88, seamU); heroH = U.lerp(78, 74, seamU);
        heroGlow = U.lerp(0.62, 0.95, seamU);
        heroLightColor = [U.lerp(1.0, 0.92, seamU), U.lerp(0.90, 0.82, seamU), U.lerp(0.64, 0.72, seamU)];
        fogPink = 0.0; volFogPink = 0.0; fogDensity = U.lerp(0.00018, 0.00022, seamU);
        fogColorA = [0.16, 0.22, 0.34]; fogColorB = [0.82, 0.72, 0.54];
        vignette = U.lerp(0.38, 0.44, seamU); exposure = 1.06; desat = 0.0; bloomAmt = 0.66;

        camX = U.lerp(72, 46, U.easeInOutCubic(u)); camY = U.lerp(56, 44, U.easeInOutCubic(u)); camZ = U.lerp(-185, -212, U.easeInOutCubic(u));
        tx = 0; ty = U.lerp(56, 48, u); tz = -345; fov = U.lerp(46, 42, u);
        dawnWash = { alpha: 1.0, rayAlpha: U.lerp(0.42, 0.36, seamU), warmGlow: U.lerp(0.36, 0.32, seamU), renkaAlpha: 0.0 };
        pushRisingFeathers(fx3d, at, 0, -340, 16, 420, 320, 15, 320, 0.58 * (1 - seamU), 6800);
        if (seamU < 0.98) {
          pushContinuousSparks(extraParticles, at, 0, 28, -340, Math.round(42 * (1 - seamU)), 260, 110, [1.0, 0.90, 0.56], [0.48, 0.94, 1.0], 6810);
        }
        flashLight = [0.58, 0.50, 0.32];
      }

      // ===================== 统一实体注入 =====================
      if (showHero) {
        sprites.push({
          tex: heroTex, x: heroX, y: heroY, z: heroZ, w: heroW, h: heroH,
          scaleX: heroSX, scaleY: heroSY, rotZ: heroRotZ, flipX: heroFlipX,
          billboard: true, alpha: 1.0,
          tint: [0.98, 1.02, 1.06], rimAmt: 0.72, rimColor: heroLightColor, emissive: 0.14 + heroGlow * 0.10,
        });
        extraShadows.push([heroX, heroZ, 34, 0.62]);
      }
      if (shadow && shadow.alpha > 0.01) {
        pushGoldShadow(sprites, extraParticles, at, shadow);
        extraShadows.push([shadow.x, shadow.z, 30, 0.44 * shadow.alpha]);
      }
      if (showDeity) {
        pushDeityAct5(sprites, fx3d, extraParticles, at, realT, {
          x: deityX, y: deityY, z: deityZ, light: deityLight,
          tremble: deityTremble, hitFlash: deityHitFlash, scorch: deityScorch,
          wingSpread: deityWingSpread, wingJolt: deityWingJolt,
          recoilX: deityRecoilX, recoilY: deityRecoilY, recoilZ: deityRecoilZ, recoilRotZ: deityRecoilRotZ,
          scaleX: deitySX, scaleY: deitySY, rage: deityRage,
          rightWingBurn: deityRightWingBurn, splitProgress: deitySplit, dissolve: deityDissolve, frozen: deityFrozen,
        });
      }

      // ===================== 顶部古卷招式轻题 =====================
      let skillBanner = null;
      if (!cinemaHide) {
        for (let i = 0; i < BANNERS.length; i++) {
          const b = BANNERS[i];
          if (realT >= b.t0 && realT <= b.t1) {
            skillBanner = { text: b.text, enemy: b.enemy, accent: b.accent, inProg: U.clamp((realT - b.t0) / 0.20, 0, 1), alpha: U.window(realT, b.t0, b.t1, 0.14, 0.24) };
            break;
          }
        }
      }

      // ===================== 影院和风 HUD（顶部常驻原作淫气值 · 0 伤害数字） =====================
      const curBossHp = evalCurve(realT, BOSS_HP_PTS);
      const bossHpGhost = evalCurve(Math.max(0, realT - 0.42), BOSS_HP_PTS);
      const bossHitWhite = bossHpGhost > curBossHp + 2
        ? U.clamp((evalCurve(Math.max(0, realT - 0.16), BOSS_HP_PTS) - curBossHp) / 90, 0, 1) : 0;
      const curHeroHp = evalCurve(realT, HERO_HP_PTS);
      const heroHpGhost = evalCurve(Math.max(0, realT - 0.38), HERO_HP_PTS);
      const heroHitWhite = heroHpGhost > curHeroHp + 1
        ? U.clamp((evalCurve(Math.max(0, realT - 0.15), HERO_HP_PTS) - curHeroHp) / 30, 0, 1) : 0;
      const curMiasma = Math.round(evalCurve(realT, MIASMA_PTS));

      const bossShatter = realT >= 168.55 ? U.clamp((realT - 168.55) / 1.45, 0, 1) : 0;
      const uiFadeOut = 1.0 - U.smoothstep(177.50, 180.00, realT);

      const battleUI = (!cinemaHide && uiFadeOut > 0.01) ? {
        alpha: 0.96 * uiFadeOut,
        bossIn: 1.0, heroIn: 1.0, bannerIn: 1.0, compactTop: true,
        phase2: true,
        bossTitle: '淫神 · 四季津穂琴【真姿解放】',
        bossHp: curBossHp, bossHpGhost, bossHitWhite, bossMaxHp: 6300,
        bossShatter,
        heroHp: curHeroHp, heroHpGhost, heroHitWhite, heroMaxHp: 640,
        heroMp: evalCurve(realT, HERO_MP_PTS), heroMaxMp: 360,
        miasmaPct: curMiasma,
        shikiName: '', shikiColor: '#ffbe48', shikiCd: 0,
        kinuExhausted: true,
        awakenedBorder: 1.0,
        shakeX: sh.sx * 0.45, shakeY: sh.sy * 0.45, rot: imp.rollKick * 0.35,
        cinemaHide,
      } : { alpha: 0, cinemaHide: true };

      return {
        t: realT,
        sceneMode: 'shrine',
        cam: { x: camX, y: camY, z: camZ, tx, ty, tz, fov: fov + imp.fovKick, roll: roll + imp.rollKick },
        shakeWorldX: sh.sx, shakeWorldY: sh.sy, doorOpen: 0,
        hero: { x: heroX, y: heroY, z: heroZ }, heroGlow, heroLightColor,
        deity: { x: deityX + deityRecoilX, y: deityY, z: deityZ + deityRecoilZ }, deityLight, deityColor,
        flashLight, clashLight, clashColor,
        domainReveal: realT < 180.00 ? 1.0 : 0.0,
        fogDensity, fogFrontZ, fogPink, volFogPink, fogHeightScale, fogClear, fogSlash, fogColorA, fogColorB,
        sprites, fx3d, extraParticles, extraShadows,
        actTitleAlpha: 0, battleUI, heroPov, bossPov, dawnWash, dramaCutin, skillBanner,
        floatTexts: [], letterbox: 0.0,
        post: {
          t: realT, bloomAmt, chroma, flash, flashColor, invert, invertTint,
          vignette, heartPulse, letterbox: 0.0, fade, exposure, desat, keepGold,
          splitCut, splitColor, radialZoom, whipBlur, impactFx, impactCol,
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
