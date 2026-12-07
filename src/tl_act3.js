// src/tl_act3.js — 第三幕 V12.0《舒展从容电影定剪版：208.50s全时长解放 × 怪物POV拦截 × 血腥6连 × 第一人称击飞撞地》（208.50s）
// 全面落实用户最新 8 项导演定剪精修指令（保留全部第一/二幕与既有精修基线）：
// 1. 【时长解放告别强行加速】无缝延展《雪華繚乱》32 Bars 至 208.50s (3分28秒)，每招每段留足从容节奏与喘息余韵；
// 2. 【图1 天炎球镜头大幅拉远】侧后高角广域跟拍 1.20s 高空陨石球砸落，完整看清燃烧球体、熔岩彗尾与正下方巨神全貌；
// 3. 【图2 狛犬护咆艰难抵抗压低居中】机位下压至 camY=40/ty=36，让美铃完整持刀全身与狛犬稳居画面中下部黄金中心；
// 4. 【图3 去除玩家视角数值台词】护咆崩碎后严禁说出“88%”，改为沉浸体感台词，且全片排查杜绝任何系统数值词；
// 5. 【图4 参照图5宏伟远景金乌降临】拉远全景呈现左下仰望美铃、远景巍峨巨神与上方无影无金轮展翼金乌的四层纵深空间；
// 6. 【图6 重构双雄冲锋为怪物第一人称视角(Boss POV)放技能拦截×主角躲避前进，且0秒直接无缝接上攻击】废除断层停顿与假跑步；
// 7. 【图7 血腥暗红滤镜 × 6重血矛惨烈多重连击】黑洞反噬后叠加电影级深血红滤镜与累加外缘溅血，对悬空美铃狂轰6连贯刺；
// 8. 【图7 尾段第一人称视角被击飞倒飞翻滚撞地】三连穿心断电后继续保持第一人称惨烈倒飞、视角滚转砸落地板，再切出最终战败定格！
(function () {
  const MV = (window.MV = window.MV || {});
  const U = MV.U;

  // ===================== Sakuga 瞬发动力学工具函数 =====================
  function burstU(dt, dur, k) {
    const kk = k === undefined ? 7.5 : k;
    const u = U.clamp(dt / Math.max(0.001, dur), 0, 1);
    return (1 - Math.exp(-kk * u)) / (1 - Math.exp(-kk));
  }

  function overshootU(dt, dur, over) {
    const u = U.clamp(dt / Math.max(0.001, dur), 0, 1);
    const ov = over === undefined ? 0.14 : over;
    const b = burstU(dt, dur * 0.55, 7.2);
    const settle = Math.sin(u * Math.PI) * ov * Math.exp(-u * 4.2);
    return b + settle;
  }

  function keyTimeline(stops, dt) {
    let tex = stops[0][1];
    for (let i = 0; i < stops.length; i++) {
      if (dt >= stops[i][0]) tex = stops[i][1];
      else break;
    }
    return tex;
  }

  function playRangeOnce(prefix, startIdx, endIdx, u) {
    const span = endIdx - startIdx + 1;
    const idx = startIdx + Math.min(span - 1, Math.max(0, Math.floor(U.clamp(u, 0, 0.9999) * span)));
    return prefix + idx;
  }

  // 单次命中/急刹/破土烟尘扩散
  function pushSmokeBurst(sprites, at, t0, dur, cx, cz, count, spread, maxH, alphaScale, tint) {
    const dt = at - t0;
    if (dt < 0 || dt > dur) return;
    const u = dt / dur;
    const frame = Math.min(5, Math.floor(u * 6));
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + t0 * 1.9;
      const dist = spread * (0.18 + 0.82 * U.easeOutExpo(u));
      const sz = 24 + 34 * U.easeOutQuad(u);
      sprites.push({
        tex: 'smoke_' + frame,
        x: cx + Math.cos(ang) * dist,
        y: 2 + maxH * u * (0.35 + 0.65 * U.hash(i * 3.1 + t0)),
        z: cz + Math.sin(ang) * dist * 0.65,
        w: sz, h: sz, billboard: true, writeDepth: false,
        alpha: (1 - u * u) * alphaScale,
        tint: tint || [0.85, 0.80, 0.92], emissive: 0.06, ignoreFog: 0.30,
      });
    }
  }

  // 持续冲刺脚下拖尾尘烟
  function pushDashDust(sprites, at, cx, cz, count, tint) {
    for (let i = 0; i < count; i++) {
      const period = 0.32 + U.hash(i * 7.3) * 0.18;
      const phase = ((at + U.hash(i * 11.1) * period) % period) / period;
      const f = Math.min(5, Math.floor(phase * 6));
      const sz = 18 + phase * 32;
      sprites.push({
        tex: 'smoke_' + f,
        x: cx + (U.hash(i * 5.7) - 0.5) * 48,
        y: 3 + phase * 22,
        z: cz + 18 + phase * 76,
        w: sz, h: sz, billboard: true, writeDepth: false,
        alpha: (1 - phase) * 0.62,
        tint: tint || [0.76, 0.86, 0.96], emissive: 0.08, ignoreFog: 0.30,
      });
    }
  }

  // 单次命中火星/血花爆射（吃 realT，Hitstop 期间已初爆飞溅！）
  function pushSparkBurst(extraParticles, realT, t0, dur, cx, cy, cz, count, speed, colA, colB, seed) {
    const dt = realT - t0;
    if (dt < 0 || dt > dur) return;
    const u = dt / dur;
    const fade = (1 - u * u) * 0.98;
    for (let i = 0; i < count; i++) {
      const s = seed + i * 4.37;
      const theta = U.hash(s) * Math.PI * 2;
      const phi = (U.hash(s + 1.3) - 0.25) * Math.PI;
      const spd = speed * (0.48 + 0.88 * U.hash(s + 2.7));
      const vx = Math.cos(theta) * Math.cos(phi) * spd;
      const vy = Math.sin(phi) * spd + 66;
      const vz = Math.sin(theta) * Math.cos(phi) * spd * 0.72;
      const effDt = dt + 0.018;
      const px = cx + vx * effDt;
      const py = Math.max(3, cy + vy * effDt - 240 * effDt * effDt);
      const pz = cz + vz * effDt;
      const c = i % 3 === 0 ? colB : colA;
      extraParticles.push([px, py, pz, c[0], c[1], c[2], fade, 2.8 + U.hash(s + 3.9) * 4.0]);
    }
  }

  // 连续自然微粒
  function pushContinuousSparks(extraParticles, at, cx, cy, cz, count, spread, riseSpeed, colA, colB, seed) {
    for (let i = 0; i < count; i++) {
      const s = seed + i * 5.71;
      const period = 0.80 + U.hash(s) * 0.80;
      const phase = ((at + U.hash(s + 1.1) * period) % period) / period;
      const ang = U.hash(s + 2.3) * Math.PI * 2 + phase * 1.6;
      const r = spread * (0.22 + 0.78 * phase);
      const px = cx + Math.cos(ang) * r;
      const py = Math.max(4, cy + phase * riseSpeed - 36 * phase * phase);
      const pz = cz + Math.sin(ang) * r * 0.72;
      const a = Math.sin(phase * Math.PI) * 0.88;
      const c = i % 3 === 0 ? colB : colA;
      extraParticles.push([px, py, pz, c[0], c[1], c[2], a, 2.4 + U.hash(s + 3.7) * 2.8]);
    }
  }

  function pushAfterimages(sprites, tex, count, pathFn, uNow, step, w, h, flipX, rotZ, tint, alphaScale) {
    const aMul = alphaScale === undefined ? 0.48 : alphaScale;
    for (let g = 1; g <= count; g++) {
      const gu = Math.max(0, uNow - g * step);
      if (gu <= 0.002) continue;
      const pos = pathFn(gu);
      sprites.push({
        tex, x: pos[0], y: pos[1], z: pos[2],
        w, h, flipX, rotZ,
        billboard: true, additive: true, writeDepth: false,
        alpha: (1 - g / (count + 1)) * aMul,
        tint: tint || [0.18, 0.84, 1.0], emissive: 0.56,
      });
    }
  }

  function pushTrailRibbon(fx3d, pathFn, uNow, span, segs, wHead, wTail, yOff, mode, color, alpha, emissive, blend) {
    const u0 = Math.max(0, uNow - span);
    if (uNow - u0 < 0.01) return;
    const pts = [];
    for (let k = 0; k <= segs; k++) {
      const s = U.lerp(u0, uNow, k / segs);
      const p = pathFn(s);
      const hw = U.lerp(wTail, wHead, k / segs) * 0.5;
      pts.push([p[0], p[1] + yOff, p[2], hw]);
    }
    fx3d.push({
      type: 'ribbon', pts, mode, color, alpha, emissive,
      blend: blend || 'add', param: uNow * 6.0,
    });
  }

  // 高级电影级双印贴身灵压
  function pushDualBuffAura(extraParticles, fx3d, at, hx, hy, hz, alpha) {
    if (alpha <= 0.01) return;
    if (hy < 20) {
      fx3d.push({
        type: 'ring', x: hx, y: 4, z: hz, radius: 42,
        tiltX: 0, tiltZ: 0, param: at * 2.2, color: [0.22, 0.96, 0.62], alpha: alpha * 0.38, emissive: 0.85,
      });
    }
    for (let i = 0; i < 22; i++) {
      const s = 6040 + i * 4.91;
      const period = 0.72 + U.hash(s) * 0.55;
      const phase = ((at + U.hash(s + 1.3) * period) % period) / period;
      const ang = U.hash(s + 2.1) * Math.PI * 2 + phase * 3.8 * (i % 2 === 0 ? 1 : -1);
      const rad = 24 + (1 - phase * 0.45) * 20;
      const px = hx + Math.cos(ang) * rad;
      const py = hy + 8 + phase * 82;
      const pz = hz + Math.sin(ang) * rad * 0.65;
      const a = Math.sin(phase * Math.PI) * 0.88 * alpha;
      const isPower = i % 2 === 0;
      extraParticles.push([
        px, py, pz,
        isPower ? 1.0 : 0.24,
        isPower ? 0.26 : 0.96,
        isPower ? 0.34 : 0.60,
        a,
        2.2 + U.hash(s + 3.7) * 2.4,
      ]);
    }
  }

  // 零糊白 Sakuga 致命瞬发刀光组件
  function pushSakugaSlash(fx3d, extraParticles, realT, tHit, opts) {
    const dt = realT - tHit;
    const dur = opts.dur || 0.17;
    if (dt < 0 || dt > dur) return;

    const sweepDur = opts.sweepDur || 0.042;
    const tailLag = opts.tailLag || 0.020;
    const head = burstU(dt, sweepDur, 8.2);
    const tail = dt <= tailLag ? 0.0 : U.clamp((dt - tailLag) / Math.max(0.04, dur - tailLag), 0, 1);
    const tailEased = Math.pow(tail, 1.35);

    const a = (1 - Math.pow(U.clamp(dt / dur, 0, 1), 2.1)) * (opts.alpha || 0.96);
    const emCore = 0.70 + 1.45 * Math.exp(-dt / 0.030);
    const emBlade = 0.60 + 1.12 * Math.exp(-dt / 0.028);
    const col = opts.color || [0.16, 0.88, 1.0];
    const col2 = opts.color2 || [1.0, 0.98, 0.92];

    if (opts.x0 !== undefined) {
      fx3d.push({
        type: 'rift',
        x0: opts.x0, y0: opts.y0, z0: opts.z0,
        x1: opts.x1, y1: opts.y1, z1: opts.z1,
        width: (opts.riftW || 44) * (1.22 - 0.34 * head) * (1 - tailEased * 0.45),
        sweep: [tailEased, head],
        color: col, alpha: a,
        emissive: emCore, param: opts.seed || tHit * 7.3,
      });
    }

    if (opts.slashW) {
      const cx = opts.cx !== undefined ? opts.cx : ((opts.x0 + opts.x1) * 0.5);
      const cy = opts.cy !== undefined ? opts.cy : ((opts.y0 + opts.y1) * 0.5);
      const cz = opts.cz !== undefined ? opts.cz : ((opts.z0 + opts.z1) * 0.5);
      // 借鉴《Muffet / Asgore》黑墨描边高反差刀光：暗黑硬边+纯色弧身+锐白刃脊，在粉白巨神前绝不泛白！
      fx3d.push({
        type: 'slash', x: cx, y: cy, z: cz,
        w: opts.slashW * (0.94 + 0.14 * head), h: (opts.slashH || 72) * (1 - tailEased * 0.35),
        tilt: opts.tilt || 0, rotY: opts.rotY || 0, billboard: opts.billboard !== false,
        blend: 'alpha', inkEdge: true,
        sweep: [tailEased, head], color: col, alpha: a * 0.96, emissive: Math.min(1.18, emBlade * 0.78), param: (opts.seed || tHit) * 3.1,
      });
      if (dt < 0.055) {
        const coreFade = Math.exp(-dt / 0.024);
        fx3d.push({
          type: 'slash', x: cx, y: cy, z: cz + 4,
          w: opts.slashW * 0.84, h: (opts.slashH || 72) * 0.22,
          tilt: opts.tilt || 0, rotY: opts.rotY || 0, billboard: opts.billboard !== false,
          sweep: [tailEased, head], color: col2, alpha: a * coreFade * 0.85, emissive: 1.35 * coreFade, param: (opts.seed || tHit) * 5.7,
        });
      }
    }

    if (opts.hitStar && dt < 0.080) {
      const hx = opts.hitX !== undefined ? opts.hitX : ((opts.x0 + opts.x1) * 0.5);
      const hy = opts.hitY !== undefined ? opts.hitY : ((opts.y0 + opts.y1) * 0.5);
      const hz = opts.hitZ !== undefined ? opts.hitZ : ((opts.z0 + opts.z1) * 0.5);
      const su = dt / 0.080;
      fx3d.push({
        type: 'star', x: hx, y: hy, z: hz + 12,
        radius: (opts.hitStar === true ? 74 : opts.hitStar) * (0.45 + 0.85 * burstU(dt, 0.038, 7.0)),
        param: (opts.tilt || 0) + su * 0.45, color: col2,
        alpha: (1 - su * su) * 0.95, emissive: 1.25 * (1 - su),
      });
    }

    if (opts.cone && dt < (opts.coneDur || 0.17)) {
      const cu = dt / (opts.coneDur || 0.17);
      const cA = (1 - cu * cu) * 0.82;
      const hx = opts.hitX !== undefined ? opts.hitX : ((opts.x0 + opts.x1) * 0.5);
      const hy = opts.hitY !== undefined ? opts.hitY : ((opts.y0 + opts.y1) * 0.5);
      const hz = opts.hitZ !== undefined ? opts.hitZ : ((opts.z0 + opts.z1) * 0.5);
      const cLen = (opts.coneLen || 255) * (0.45 + 0.78 * burstU(dt, 0.075, 7.5));
      const cDir = opts.coneDir || [0, 0.10, -1.0];
      fx3d.push({
        type: 'cone',
        x0: hx, y0: hy, z0: hz,
        x1: hx + cDir[0] * cLen, y1: hy + cDir[1] * cLen, z1: hz + cDir[2] * cLen,
        width: (opts.coneW || 150) * (0.65 + 0.50 * cu),
        param: U.easeOutQuad(cu), color: col, alpha: cA, emissive: 0.78 + 0.65 * (1 - cu),
      });
      // 重击同步迸发物理碎木/结晶碎屑（他不动，世界替他动！）
      fx3d.push({
        type: 'debris', x: hx, y: hy, z: hz + 8,
        radius: 120,
        color: col, alpha: (1 - cu * 0.85) * 0.92,
        emissive: 0.45, param: cu, sweep: [cu, (opts.seed || tHit) * 11.3],
      });
    }

    if (opts.sparks) {
      const hx = opts.hitX !== undefined ? opts.hitX : ((opts.x0 + opts.x1) * 0.5);
      const hy = opts.hitY !== undefined ? opts.hitY : ((opts.y0 + opts.y1) * 0.5);
      const hz = opts.hitZ !== undefined ? opts.hitZ : ((opts.z0 + opts.z1) * 0.5);
      pushSparkBurst(extraParticles, realT, tHit, opts.sparkDur || 0.42, hx, hy, hz, opts.sparks, opts.sparkSpeed || 430, col, col2, (opts.seed || tHit) * 19.3);
    }
  }

  // 真 3D 式神召唤咏唱符阵
  function pushSummonChantFx(sprites, fx3d, extraParticles, at, hx, hz, progress, isGold) {
    const p = U.clamp(progress, 0, 1);
    const col = isGold ? [1.0, 0.80, 0.24] : [1.0, 0.38, 0.26];
    const sealTex = p < 0.5 ? 'shiki_seal_0' : 'shiki_seal_1';
    fx3d.push({
      type: 'ring', x: hx, y: 6, z: hz, radius: U.lerp(112, 42, U.easeInOutCubic(p)),
      tiltX: 0, tiltZ: 0, param: at * (isGold ? 2.6 : 2.2), color: col, alpha: 0.90, emissive: 1.10,
    });
    fx3d.push({
      type: 'helix', x: hx, y0: 4, y1: 112 * (0.35 + 0.65 * p), z: hz,
      r0: U.lerp(66, 30, p), r1: U.lerp(50, 18, p), turns: 2.2, segs: 48, progress: Math.max(0.18, p),
      width: 10, widthEnd: 4, spin: isGold ? 3.2 : 2.6, mode: 0, color: col, alpha: 0.86, emissive: 1.05,
    });
    const sz = U.lerp(102, 56, U.easeInOutCubic(p));
    sprites.push({
      tex: sealTex, x: hx, y: 18 + p * 14, z: hz - 10,
      w: sz, h: sz, rotZ: p * Math.PI * 0.85,
      billboard: true, additive: true, writeDepth: false,
      alpha: U.smoothstep(0, 0.14, p) * 0.68,
      tint: isGold ? [1.12, 0.90, 0.36] : [1.12, 0.54, 0.44],
      emissive: 0.72, ignoreFog: 0.85,
    });
    pushContinuousSparks(extraParticles, at, hx, 16, hz, 22, U.lerp(80, 24, p), 98, col, [1.0, 0.96, 0.82], isGold ? 911 : 411);
  }

  // 巨神渲染
  function pushDeityAct3(sprites, at, realT, opts) {
    const dFrame = Math.floor(at * 1.6) % 3;
    const x = (opts.x || 0) + (opts.tremble ? Math.sin(realT * 48.0 * Math.PI * 2) * opts.tremble : 0);
    const z = opts.z === undefined ? -740 : opts.z;
    const phase2 = !!opts.phase2;
    const scMul = phase2 ? 1.12 : 1.0;
    const sx = (opts.scaleX || 1.0) * scMul;
    const sy = (opts.scaleY || 1.0) * scMul;
    const rotZ = opts.rotZ || 0;
    const hitFlash = opts.hitFlash || 0;
    const scorch = opts.scorch || 0;
    const light = opts.light || 2.5;
    const baseW = 517 * sx;
    const baseH = 566 * sy;
    const y = (opts.y === undefined ? 10 : opts.y) + Math.sin(at * (phase2 ? 2.2 : 1.3)) * (phase2 ? 6.5 : 4.0)
      + (opts.tremble ? Math.cos(realT * 42.0 * Math.PI * 2) * opts.tremble * 0.28 : 0);

    const baseTint = phase2
      ? [1.06 + hitFlash * 0.42 + scorch * 0.42, 0.72 + hitFlash * 0.38 - scorch * 0.22, 0.80 + hitFlash * 0.36 - scorch * 0.34]
      : [0.98 + hitFlash * 0.42 + scorch * 0.48, 0.94 + hitFlash * 0.38 - scorch * 0.24, 1.00 + hitFlash * 0.36 - scorch * 0.38];

    if (phase2) {
      const wingVis = opts.wingVis === undefined ? 1.0 : opts.wingVis;
      const wingSway = Math.sin(at * 2.2) * 14;
      const wingRot = Math.sin(at * 1.9) * 0.045;
      sprites.push({
        tex: 'deity_p2_wing_r', x: x + 235 * sx, y: y + 18 + wingSway, z: z - 70,
        w: 380 * sx * wingVis, h: 520 * sy * wingVis, rotZ: rotZ + wingRot,
        billboard: false, alpha: 0.96 * wingVis,
        tint: [1.04 + hitFlash * 0.32, 0.68 + hitFlash * 0.32, 0.78 + hitFlash * 0.32],
        rimAmt: 0.55, rimColor: [1.0, 0.16, 0.42], emissive: hitFlash * 0.22, ignoreFog: 0.24,
      });
      sprites.push({
        tex: 'deity_p2_wing_l', x: x - 235 * sx, y: y + 18 - wingSway, z: z - 70,
        w: 380 * sx * wingVis, h: 520 * sy * wingVis, rotZ: rotZ - wingRot,
        billboard: false, alpha: 0.96 * wingVis,
        tint: [1.04 + hitFlash * 0.32, 0.68 + hitFlash * 0.32, 0.78 + hitFlash * 0.32],
        rimAmt: 0.55, rimColor: [1.0, 0.16, 0.42], emissive: hitFlash * 0.22, ignoreFog: 0.24,
      });
    }

    sprites.push({
      tex: 'deity_back_' + dFrame, x, y: y + Math.sin(at * 1.8 + 1.2) * 4.0, z: z - 34,
      w: baseW, h: baseH, rotZ, billboard: false, alpha: 0.95,
      tint: [baseTint[0] * 0.80, baseTint[1] * 0.78, baseTint[2] * 0.84],
      rimAmt: 0.38 + scorch * 0.40 + hitFlash * 0.38,
      rimColor: hitFlash > 0.35 ? [0.76, 0.98, 1.0] : (scorch > 0.15 ? [1.0, 0.42, 0.12] : (phase2 ? [1.0, 0.14, 0.38] : [0.95, 0.24, 0.58])),
      emissive: hitFlash * 0.20 + scorch * 0.16, ignoreFog: 0.22,
    });
    sprites.push({
      tex: 'deity_core_' + dFrame, x, y, z, w: baseW, h: baseH, rotZ,
      billboard: false, depthThick: 20, alpha: 0.98, tint: baseTint,
      rimAmt: (phase2 ? 0.52 : 0.42) + scorch * 0.44 + hitFlash * 0.48,
      rimColor: hitFlash > 0.35 ? [0.80, 0.98, 1.0] : (scorch > 0.15 ? [1.0, 0.52, 0.14] : (phase2 ? [1.0, 0.18, 0.45] : [1.0, 0.30, 0.62])),
      emissive: hitFlash * 0.28 + scorch * 0.18, ignoreFog: 0.28,
    });
    const eyeP = 0.78 + 0.22 * Math.sin(at * (phase2 ? 5.5 : 2.8));
    sprites.push({
      tex: (phase2 ? 'deity_p2_emi_' : 'deity_emi_') + dFrame, x, y, z: z + 12, w: baseW, h: baseH, rotZ,
      billboard: false, additive: true, writeDepth: false,
      alpha: U.clamp(light * 0.34 * eyeP, 0.20, 0.82),
      tint: phase2 ? [1.0, 0.22, 0.42] : [1.0, 0.35, 0.68],
      emissive: phase2 ? 1.15 : 0.85, ignoreFog: 0.72,
    });
  }

  function evalCurve(t, pts) {
    if (t <= pts[0][0]) return pts[0][1];
    for (let i = 0; i < pts.length - 1; i++) {
      if (t <= pts[i + 1][0]) {
        const u = U.clamp((t - pts[i][0]) / Math.max(0.001, pts[i + 1][0] - pts[i][0]), 0, 1);
        return U.lerp(pts[i][1], pts[i + 1][1], U.easeOutExpo(u));
      }
    }
    return pts[pts.length - 1][1];
  }

  MV.buildAct3Timeline = function () {
    const D = 208.50;
    const TL = {
      duration: D,
      shots: [
        { id: 'S15', t0: 0.00,   t1: 17.14,  label: '从容跨步狂飙→L3天地重劈→双反砍→原版破铠斩→狐火炎龙调息' },
        { id: 'S16', t0: 17.14,  t1: 48.00,  label: '落雷瞬步→拔刀硬架劈风→大杭突×白蛇特写→拉远天炎球俯冲→压低居中狛犬护咆抵抗' },
        { id: 'S17', t0: 48.00,  t1: 68.57,  label: '护咆崩碎无粉倒地→京都和室回想→圣石咏唱→宏伟远景无金轮金乌降临！' },
        { id: 'S18', t0: 68.57,  t1: 106.29, label: '破邪日轮→清雾广角→双印×现影×协同→从容窒息雷暴拔刀紫电→不加速原版41刀焰剑仙舞！' },
        { id: 'S19', t0: 106.29, t1: 133.71, label: '二阶段双翼仰拍→苍蓝潮津波×POV2→无粉落地×3段从容起身→仙界桃×灵命光' },
        { id: 'S20', t0: 133.71, t1: 181.71, label: '四连斩×金乌俯冲→【Boss POV 怪物第一人称4波技能拦截×主角躲避突进】→0秒无缝直切重劈狂连→终结奥义待劈' },
        { id: 'S21', t0: 181.71, t1: 208.50, label: '黑洞暗算吞碎→【血腥滤镜6重血矛惨烈连击】→POV三连穿心断电→【第一人称击飞翻滚撞地】→最终战败定格' },
      ],
      dialogues: [],
      sfx: [],
      music: [],
      shakes: [],
      ripples: [],
      dustBursts: [],
      tracks: {},
    };

    const addDlg = (t0, t1, name, portrait, lines, style) => {
      const isKyoto = t0 >= 52.0 && t1 <= 62.0;
      const isWhisper = style === 'whisper';
      if (isKyoto) {
        TL.dialogues.push({ t0, t1, speaker: name, face: portrait, text: lines.join('\n'), cps: 28, style: 'box' });
      } else {
        const prefix = (!isWhisper && name) ? `${name}：「` : '';
        const suffix = (!isWhisper && name) ? '」' : '';
        TL.dialogues.push({
          t0, t1, speaker: name, face: portrait, text: prefix + lines.join('\n') + suffix, cps: 32, style: 'subtitle',
          yOffset: 128,
          color: isWhisper ? '#ffb4d2' : '#e6f8ff',
          glow: isWhisper ? 'rgba(235, 24, 96, 0.90)' : 'rgba(38, 185, 255, 0.85)',
        });
      }
    };
    const addSfx = (t, key, vol, rate, maxDur) =>
      TL.sfx.push({ t, key, vol: vol || 0.78, rate: rate || 1.0, maxDur: maxDur || 0 });
    const addShake = (t, amp, dur, freq) =>
      TL.shakes.push({ t, amp, dur, freq: freq || 36 });
    const addRipple = (t, x, z, speed, strength) =>
      TL.ripples.push({ t, x, z, speed: speed || 260, strength: strength || 1.0 });
    const addDust = (t, count, zMin, zMax, strength, seed) =>
      TL.dustBursts.push({ t, count, zMin, zMax, strength, seed: seed || t * 13 });

    // ===================== 0. V12.0 精控打击脉冲系统（208.50s 舒展节拍精准对齐！） =====================
    const IMPACTS = [
      // S15
      { t0: 3.43,   dur: 0.120, tier: 3, tint: [0.68, 0.96, 1.0],  fovKick: -13, rollKick: 0.065  }, // L3 天地重劈
      { t0: 6.40,   dur: 0.000, tier: 1, tint: null,               fovKick: -5,  rollKick: -0.025 }, // 双反砍1
      { t0: 6.60,   dur: 0.042, tier: 1, tint: null,               fovKick: -8,  rollKick: 0.036  }, // 双反砍2
      { t0: 10.29,  dur: 0.082, tier: 2, tint: [0.88, 0.76, 1.0],  fovKick: -11, rollKick: -0.048 }, // L2 原版破铠斩
      // S16
      { t0: 24.62,  dur: 0.000, tier: 1, tint: null,               fovKick: -6,  rollKick: -0.028 }, // 拔刀斜撩破风1
      { t0: 24.82,  dur: 0.078, tier: 2, tint: [0.76, 1.0, 0.94],  fovKick: -10, rollKick: 0.042  }, // L2 横斩腰斩飓风
      { t0: 36.00,  dur: 0.080, tier: 2, tint: [1.0, 0.78, 0.45],  fovKick: -11, rollKick: -0.045 }, // L2 天炎球高空砸爆
      { t0: 42.20,  dur: 0.046, tier: 1, tint: [1.0, 0.88, 0.36],  fovKick: -10, rollKick: -0.036 }, // 狛犬兽吼护咆音爆
      // S18
      { t0: 69.25,  dur: 0.076, tier: 2, tint: [1.0, 0.92, 0.56],  fovKick: -10, rollKick: 0.038  }, // L2 破邪日轮
      { t0: 73.55,  dur: 0.045, tier: 1, tint: null,               fovKick: -8,  rollKick: 0.030  }, // 天姬清雾横扫
      { t0: 79.35,  dur: 0.000, tier: 1, tint: null,               fovKick: -4,  rollKick: -0.020 }, // 现影×2协同1
      { t0: 79.48,  dur: 0.000, tier: 1, tint: null,               fovKick: -5,  rollKick: 0.022  }, // 现影×2协同2
      { t0: 79.88,  dur: 0.000, tier: 1, tint: null,               fovKick: -5,  rollKick: -0.024 }, // 现影×2协同3
      { t0: 80.00,  dur: 0.042, tier: 1, tint: null,               fovKick: -8,  rollKick: 0.032  }, // 现影×2协同4
      { t0: 85.18,  dur: 0.132, tier: 3, tint: [0.90, 0.54, 1.0],  fovKick: -15, rollKick: -0.072 }, // L3 拔刀紫电雷暴裂空滞后爆裂
      { t0: 93.36,  dur: 0.000, tier: 1, tint: null,               fovKick: -5,  rollKick: -0.020 }, // 焰剑 Stage 2 首波
      { t0: 94.34,  dur: 0.000, tier: 1, tint: null,               fovKick: -6,  rollKick: 0.024  }, // 焰剑 Stage 3 首波
      { t0: 94.92,  dur: 0.000, tier: 1, tint: null,               fovKick: -7,  rollKick: -0.026 }, // 焰剑 Stage 4 LOOP×4 起爆
      { t0: 95.76,  dur: 0.000, tier: 1, tint: null,               fovKick: -7,  rollKick: 0.028  }, // 焰剑 LOOP 3 高潮
      { t0: 98.00,  dur: 0.136, tier: 3, tint: [1.0, 0.62, 0.24],  fovKick: -15, rollKick: 0.074  }, // L3 焰剑第41刀终结大斜斩
      // S20
      { t0: 134.15, dur: 0.000, tier: 1, tint: null,               fovKick: -5,  rollKick: -0.022 },
      { t0: 134.40, dur: 0.000, tier: 1, tint: null,               fovKick: -6,  rollKick: 0.025  },
      { t0: 134.85, dur: 0.000, tier: 1, tint: null,               fovKick: -6,  rollKick: -0.026 },
      { t0: 135.35, dur: 0.045, tier: 1, tint: null,               fovKick: -9,  rollKick: 0.036  }, // 4连收尾重劈
      { t0: 138.60, dur: 0.078, tier: 2, tint: [1.0, 0.80, 0.36],  fovKick: -11, rollKick: 0.044  }, // L2 金乌中央高空俯冲
      // ★ Boss POV 冲锋 0秒无缝接上攻击！
      { t0: 161.14, dur: 0.084, tier: 2, tint: [0.64, 0.96, 1.0],  fovKick: -12, rollKick: -0.050 }, // L2 0秒直切天降重劈！
      { t0: 163.10, dur: 0.000, tier: 1, tint: null,               fovKick: -5,  rollKick: 0.022  },
      { t0: 163.28, dur: 0.000, tier: 1, tint: null,               fovKick: -5,  rollKick: -0.022 },
      { t0: 164.60, dur: 0.000, tier: 1, tint: null,               fovKick: -6,  rollKick: 0.026  },
      { t0: 164.78, dur: 0.000, tier: 1, tint: null,               fovKick: -6,  rollKick: -0.026 },
      { t0: 166.10, dur: 0.000, tier: 1, tint: null,               fovKick: -7,  rollKick: 0.028  },
      { t0: 166.28, dur: 0.040, tier: 1, tint: null,               fovKick: -8,  rollKick: -0.030 },
      { t0: 171.20, dur: 0.082, tier: 2, tint: [1.0, 0.72, 0.24],  fovKick: -12, rollKick: 0.046  }, // L2 金乌火流星四连爆压至残血
      // S21 暗算吞碎 + 血腥6重血矛连击 + 三连终结穿心 + 第一人称砸地！
      { t0: 181.71, dur: 0.085, tier: 2, tint: [0.68, 0.28, 1.0],  fovKick: -12, rollKick: 0.052  }, // L2 终结一击被黑洞暗算吞碎
      { t0: 189.55, dur: 0.000, tier: 1, tint: [1.0, 0.08, 0.16],  fovKick: -6,  rollKick: -0.032 }, // 血腥连击 1
      { t0: 190.70, dur: 0.000, tier: 1, tint: [1.0, 0.08, 0.16],  fovKick: -6,  rollKick: 0.034  }, // 血腥连击 2
      { t0: 191.85, dur: 0.000, tier: 1, tint: [1.0, 0.08, 0.16],  fovKick: -7,  rollKick: -0.036 }, // 血腥连击 3
      { t0: 192.90, dur: 0.000, tier: 1, tint: [1.0, 0.08, 0.16],  fovKick: -7,  rollKick: 0.038  }, // 血腥连击 4
      { t0: 194.00, dur: 0.000, tier: 1, tint: [1.0, 0.06, 0.14],  fovKick: -8,  rollKick: -0.042 }, // 血腥连击 5
      { t0: 195.25, dur: 0.052, tier: 1, tint: [1.0, 0.06, 0.14],  fovKick: -10, rollKick: 0.048  }, // 血腥连击 6 重贯
      { t0: 201.82, dur: 0.000, tier: 1, tint: [1.0, 0.10, 0.20],  fovKick: -7,  rollKick: -0.042 }, // POV 左矛3f穿刺
      { t0: 201.875,dur: 0.000, tier: 1, tint: [1.0, 0.10, 0.20],  fovKick: -8,  rollKick: 0.046  }, // POV 右矛3f穿刺
      { t0: 201.93, dur: 0.115, tier: 3, tint: [1.0, 0.08, 0.14],  fovKick: -16, rollKick: -0.075 }, // L3 POV 正中双矛贯屏穿心 + 0.02s断电！
    ];

    const SPLIT_CUTS = [
      { t0: 3.485,  dur: 0.22, angle: -0.52, shift: 0.038, glow: 1.75, cy: 0.02, color: [0.28, 0.94, 1.0] },
      { t0: 10.32,  dur: 0.18, angle: 0.42,  shift: 0.028, glow: 1.45, cy: 0.02, color: [0.76, 0.48, 1.0] },
      { t0: 24.84,  dur: 0.16, angle: 0.04,  shift: 0.024, glow: 1.35, cy: 0.00, color: [0.36, 1.0, 0.82] },
      { t0: 73.56,  dur: 0.16, angle: 0.00,  shift: 0.020, glow: 1.30, cy: 0.00, color: [0.32, 0.95, 1.0] },
      { t0: 85.235, dur: 0.36, angle: 0.00,  shift: 0.046, glow: 2.10, cy: 0.00, color: [0.86, 0.32, 1.0] },
      { t0: 98.055, dur: 0.34, angle: -0.60, shift: 0.044, glow: 2.00, cy: 0.00, color: [1.0, 0.52, 0.14] },
      { t0: 161.17, dur: 0.20, angle: -0.45, shift: 0.032, glow: 1.65, cy: 0.01, color: [0.34, 0.96, 1.0] },
      { t0: 201.985,dur: 0.26, angle: -0.72, shift: 0.040, glow: 1.90, cy: 0.02, color: [1.0, 0.08, 0.20] },
    ];

    const RADIAL_ZOOMS = [
      { t0: 0.10,   t1: 2.45,   amp: 0.36 },
      { t0: 34.80,  t1: 36.05,  amp: 0.52 },
      { t0: 85.18,  t1: 85.72,  amp: 0.72 },
      { t0: 98.00,  t1: 98.50,  amp: 0.70 },
      { t0: 137.70, t1: 138.65, amp: 0.54 },
      { t0: 159.20, t1: 161.14, amp: 0.56 },
      { t0: 170.30, t1: 171.25, amp: 0.56 },
      { t0: 202.05, t1: 203.50, amp: 0.68 },
    ];

    const DEITY_RECOILS = [
      { t0: 3.43,   dur: 0.85, pushZ: -115, pushX: 48,  rot: -0.18, squash: 0.20, tremble: 26, flash: 1.00, scorch: 0.0  },
      { t0: 6.40,   dur: 0.32, pushZ: -44,  pushX: -42, rot: 0.12,  squash: 0.13, tremble: 18, flash: 0.82, scorch: 0.0  },
      { t0: 6.60,   dur: 0.50, pushZ: -74,  pushX: 52,  rot: -0.16, squash: 0.16, tremble: 22, flash: 0.94, scorch: 0.0  },
      { t0: 10.29,  dur: 0.82, pushZ: -108, pushX: -48, rot: 0.17,  squash: 0.19, tremble: 26, flash: 0.98, scorch: 0.0  },
      // 白蛇 3 连绞杀
      { t0: 30.30,  dur: 0.45, pushZ: -14,  pushX: -18, rot: -0.07, squash: -0.17,tremble: 16, flash: 0.60, scorch: 0.0  },
      { t0: 31.05,  dur: 0.45, pushZ: -20,  pushX: 20,  rot: 0.08,  squash: -0.20,tremble: 19, flash: 0.72, scorch: 0.0  },
      { t0: 31.80,  dur: 0.55, pushZ: -28,  pushX: -22, rot: -0.09, squash: -0.24,tremble: 22, flash: 0.82, scorch: 0.0  },
      // 天炎球四连环爆燃
      { t0: 36.00,  dur: 0.45, pushZ: -64,  pushX: -28, rot: -0.12, squash: 0.16, tremble: 24, flash: 0.95, scorch: 0.55 },
      { t0: 36.08,  dur: 0.45, pushZ: -38,  pushX: 32,  rot: 0.11,  squash: 0.14, tremble: 25, flash: 0.95, scorch: 0.70 },
      { t0: 36.18,  dur: 0.55, pushZ: -44,  pushX: -36, rot: -0.14, squash: 0.16, tremble: 28, flash: 0.98, scorch: 0.85 },
      { t0: 36.30,  dur: 1.05, pushZ: -115, pushX: 16,  rot: 0.16,  squash: 0.22, tremble: 30, flash: 1.00, scorch: 0.92 },
      // 破邪日轮
      { t0: 69.25,  dur: 0.95, pushZ: -98,  pushX: -24, rot: 0.14,  squash: 0.18, tremble: 25, flash: 0.98, scorch: 0.78 },
      // 现影双身 4 连协同
      { t0: 79.35,  dur: 0.24, pushZ: -34,  pushX: -36, rot: -0.10, squash: 0.11, tremble: 16, flash: 0.78, scorch: 0.0  },
      { t0: 79.48,  dur: 0.26, pushZ: -42,  pushX: 40,  rot: 0.11,  squash: 0.13, tremble: 18, flash: 0.84, scorch: 0.0  },
      { t0: 79.88,  dur: 0.26, pushZ: -48,  pushX: -44, rot: -0.12, squash: 0.14, tremble: 20, flash: 0.88, scorch: 0.0  },
      { t0: 80.00,  dur: 0.50, pushZ: -76,  pushX: 50,  rot: 0.15,  squash: 0.17, tremble: 24, flash: 0.94, scorch: 0.0  },
      // 拔刀紫电滞后爆裂
      { t0: 85.18,  dur: 1.30, pushZ: -150, pushX: -58, rot: -0.22, squash: 0.24, tremble: 35, flash: 1.00, scorch: 0.0  },
      // 焰剑仙舞第41刀终结大斜斩
      { t0: 98.00,  dur: 1.35, pushZ: -148, pushX: 60,  rot: 0.22,  squash: 0.24, tremble: 35, flash: 1.00, scorch: 0.98 },
      // S20 稳镜四连斩 + 金乌俯冲
      { t0: 134.15, dur: 0.24, pushZ: -38,  pushX: -36, rot: -0.10, squash: 0.12, tremble: 18, flash: 0.80, scorch: 0.0  },
      { t0: 134.40, dur: 0.28, pushZ: -48,  pushX: 42,  rot: 0.12,  squash: 0.14, tremble: 20, flash: 0.86, scorch: 0.0  },
      { t0: 134.85, dur: 0.30, pushZ: -56,  pushX: -46, rot: -0.13, squash: 0.15, tremble: 22, flash: 0.90, scorch: 0.25 },
      { t0: 135.35, dur: 0.52, pushZ: -86,  pushX: 52,  rot: 0.16,  squash: 0.18, tremble: 25, flash: 0.96, scorch: 0.55 },
      { t0: 138.60, dur: 0.95, pushZ: -115, pushX: -44, rot: -0.17, squash: 0.20, tremble: 28, flash: 0.98, scorch: 0.90 },
      // ★ 0 秒无缝天降重劈 + 双影6连 + 金乌火流星！
      { t0: 161.14, dur: 0.65, pushZ: -118, pushX: -48, rot: -0.18, squash: 0.20, tremble: 28, flash: 1.00, scorch: 0.0  },
      { t0: 163.10, dur: 0.24, pushZ: -36,  pushX: 38,  rot: 0.10,  squash: 0.11, tremble: 18, flash: 0.82, scorch: 0.0  },
      { t0: 163.28, dur: 0.24, pushZ: -44,  pushX: -40, rot: -0.11, squash: 0.12, tremble: 19, flash: 0.86, scorch: 0.0  },
      { t0: 164.60, dur: 0.24, pushZ: -48,  pushX: 44,  rot: 0.12,  squash: 0.13, tremble: 20, flash: 0.88, scorch: 0.20 },
      { t0: 164.78, dur: 0.24, pushZ: -54,  pushX: -46, rot: -0.13, squash: 0.14, tremble: 22, flash: 0.90, scorch: 0.35 },
      { t0: 166.10, dur: 0.26, pushZ: -58,  pushX: 48,  rot: 0.14,  squash: 0.15, tremble: 24, flash: 0.92, scorch: 0.50 },
      { t0: 166.28, dur: 0.38, pushZ: -78,  pushX: -50, rot: -0.16, squash: 0.17, tremble: 26, flash: 0.95, scorch: 0.65 },
      { t0: 171.20, dur: 1.00, pushZ: -125, pushX: 42,  rot: 0.18,  squash: 0.22, tremble: 32, flash: 1.00, scorch: 0.95 },
    ];

    // ★★★ V12.0 不加速原版真实舒展节奏「焔剣仙舞」17波 40刀 + 第41刀终结大斜斩 (91.50 - 96.65s) ★★★
    // 与 build_act3_audio.py 中新版 act3_enbu_barrage 偏移 1:1 毫秒精准同步！
    const ENBU_DIRS = {
      L: { x0: 245,  y0: 185, z0: -565, x1: -245, y1: 145, z1: -580, pose: 'L', w: 48, slashW: 390 },
      R: { x0: -245, y0: 140, z0: -565, x1: 245,  y1: 205, z1: -580, pose: 'B', w: 48, slashW: 390 },
      U: { x0: -48,  y0: 28,  z0: -568, x1: 42,   y1: 358, z1: -584, pose: 'U', w: 50, slashW: 375 },
      D: { x0: 54,   y0: 365, z0: -568, x1: -44,  y1: 32,  z1: -584, pose: 'D', w: 52, slashW: 380 },
    };
    const ENBU_WAVES = [
      // Stage 1: 单影四方 (4刀, 舒展清晰!)
      { t: 91.50, active: 0.30, dur: 0.30, stage: 1, dirs: ['L'],           boom: false },
      { t: 92.00, active: 0.26, dur: 0.26, stage: 1, dirs: ['R'],           boom: false },
      { t: 92.46, active: 0.24, dur: 0.24, stage: 1, dirs: ['U'],           boom: true  },
      { t: 92.92, active: 0.24, dur: 0.24, stage: 1, dirs: ['D'],           boom: false },
      // Stage 2: 双影提速 (3波 = 6刀)
      { t: 93.36, active: 0.20, dur: 0.22, stage: 2, dirs: ['L', 'U'],      boom: false },
      { t: 93.70, active: 0.18, dur: 0.21, stage: 2, dirs: ['D', 'R'],      boom: true  },
      { t: 94.02, active: 0.18, dur: 0.20, stage: 2, dirs: ['L', 'R'],      boom: true  },
      // Stage 3: 三影合围 (2波 = 6刀)
      { t: 94.34, active: 0.17, dur: 0.19, stage: 3, dirs: ['L', 'R', 'U'], boom: true  },
      { t: 94.64, active: 0.17, dur: 0.19, stage: 3, dirs: ['L', 'R', 'D'], boom: true  },
      // Stage 4: 原作 LOOP(4) × 2波三影 = 8波 24刀极限狂飙！
      { t: 94.92, active: 0.14, dur: 0.17, stage: 4, dirs: ['L', 'R', 'U'], boom: false },
      { t: 95.13, active: 0.14, dur: 0.17, stage: 4, dirs: ['L', 'R', 'D'], boom: true  },
      { t: 95.34, active: 0.14, dur: 0.17, stage: 4, dirs: ['L', 'R', 'U'], boom: false },
      { t: 95.55, active: 0.14, dur: 0.17, stage: 4, dirs: ['L', 'R', 'D'], boom: true  },
      { t: 95.76, active: 0.14, dur: 0.17, stage: 4, dirs: ['L', 'R', 'U'], boom: false },
      { t: 95.97, active: 0.14, dur: 0.17, stage: 4, dirs: ['L', 'R', 'D'], boom: true  },
      { t: 96.18, active: 0.14, dur: 0.17, stage: 4, dirs: ['L', 'R', 'U'], boom: true  },
      { t: 96.39, active: 0.16, dur: 0.20, stage: 4, dirs: ['L', 'R', 'D'], boom: true  },
    ];
    for (let i = 0; i < ENBU_WAVES.length; i++) {
      const wv = ENBU_WAVES[i];
      DEITY_RECOILS.push({
        t0: wv.t + 0.010, dur: 0.20, pushZ: -18 - wv.stage * 7,
        pushX: (i % 2 === 0 ? -1 : 1) * (18 + wv.stage * 5),
        rot: (i % 2 === 0 ? -1 : 1) * (0.07 + wv.stage * 0.018),
        squash: (i % 2 === 0 ? -1 : 1) * (0.09 + wv.stage * 0.015),
        tremble: 16 + i * 1.1, flash: 0.72 + wv.stage * 0.06, scorch: U.clamp(0.18 + i * 0.05, 0, 0.96),
      });
    }

    function evalImpactSystem(realT) {
      let at = realT;
      let frozen = false;
      let hsDt = 0;
      let fovKick = 0;
      let rollKick = 0;
      let chromaBoost = 0;
      let zoomBoost = 0;
      let flashAdd = 0;
      let flashCol = null;
      let expMul = 1.0;
      let vigAdd = 0;
      let invert = 0;
      let invertTint = null;

      for (let i = 0; i < IMPACTS.length; i++) {
        const im = IMPACTS[i];
        const dt = realT - im.t0;
        if (dt < 0) continue;

        if (im.dur > 0 && dt < im.dur) {
          at = im.t0;
          frozen = true;
          hsDt = dt;
          fovKick += im.fovKick * 0.85;
          rollKick += im.rollKick;
        } else {
          const dtAfter = dt - im.dur;
          if (dtAfter >= 0 && dtAfter < 0.24) {
            const damp = Math.exp(-dtAfter * 14.5);
            const spring = Math.cos(dtAfter * 22.0);
            fovKick += im.fovKick * damp * spring;
            rollKick += im.rollKick * damp * 0.72;
          }
        }

        if (dt < 0.30) {
          const cPeak = im.tier === 3 ? 0.038 : (im.tier === 2 ? 0.025 : 0.013);
          const cTau = im.tier === 3 ? 0.062 : (im.tier === 2 ? 0.052 : 0.038);
          chromaBoost = Math.max(chromaBoost, cPeak * Math.exp(-dt / cTau));
        }

        if (im.tier >= 2 && dt < 0.32) {
          const zPeak = im.tier === 3 ? 0.78 : 0.54;
          zoomBoost = Math.max(zoomBoost, zPeak * Math.exp(-dt / 0.090));
        }

        if (im.tier === 1) {
          if (dt < 0.018) {
            flashAdd = Math.max(flashAdd, im.tint ? 0.24 : 0.30);
            if (im.tint) flashCol = im.tint;
            expMul = Math.max(expMul, im.tint ? 1.22 : 1.36);
          }
        } else if (im.tier === 2) {
          if (dt < 0.018) {
            flashAdd = Math.max(flashAdd, 0.56);
            expMul = Math.max(expMul, 1.58);
          } else if (dt < 0.036) {
            invert = 1;
            invertTint = im.tint || [0.95, 0.98, 1.0];
          } else if (dt < 0.054) {
            expMul = Math.min(expMul, 0.54);
            vigAdd = Math.max(vigAdd, 0.24);
          }
        } else if (im.tier === 3) {
          if (dt < 0.018) {
            expMul = 0.16;
            vigAdd = 0.45;
          } else if (dt < 0.036) {
            invert = 1;
            invertTint = [0.96, 0.99, 1.0];
          } else if (dt < 0.058) {
            invert = 1;
            invertTint = im.tint || [0.75, 0.96, 1.0];
          } else if (dt < 0.095) {
            flashAdd = Math.max(flashAdd, 0.50 * (1 - (dt - 0.058) / 0.037));
            flashCol = im.tint || [1, 1, 1];
          }
        }
      }

      return { at, frozen, hsDt, fovKick, rollKick, chromaBoost, zoomBoost, flashAdd, flashCol, expMul, vigAdd, invert, invertTint };
    }

    function evalSplitCut(realT) {
      for (let i = SPLIT_CUTS.length - 1; i >= 0; i--) {
        const sc = SPLIT_CUTS[i];
        const dt = realT - sc.t0;
        if (dt >= 0 && dt <= sc.dur) {
          const u = dt / sc.dur;
          const env = (1 - Math.exp(-dt * 120)) * Math.pow(1 - u, 1.85);
          const seam = Math.pow(1 - u, 1.35);
          return {
            vec: [sc.angle, sc.shift * env, sc.glow * seam, sc.cy || 0],
            color: sc.color,
          };
        }
      }
      return { vec: [0, 0, 0, 0], color: [0.55, 0.94, 1.0] };
    }

    function evalRadialZoom(realT) {
      let z = 0;
      for (let i = 0; i < RADIAL_ZOOMS.length; i++) {
        const rz = RADIAL_ZOOMS[i];
        if (realT >= rz.t0 && realT <= rz.t1) {
          const w = U.window(realT, rz.t0, rz.t1, 0.04, 0.14);
          z = Math.max(z, rz.amp * w);
        }
      }
      return z;
    }

    function evalDeityRecoil(realT) {
      let pushZ = 0, pushX = 0, rot = 0, squashSum = 0, tremble = 0, flash = 0, scorch = 0;
      for (let i = 0; i < DEITY_RECOILS.length; i++) {
        const r = DEITY_RECOILS[i];
        const dt = realT - r.t0;
        if (dt < 0 || dt > r.dur) continue;
        const u = dt / r.dur;
        const instant = 1 - Math.exp(-dt * 95.0);
        const punch = instant * Math.exp(-u * 3.4);
        pushZ += r.pushZ * punch;
        pushX += (r.pushX || 0) * punch;
        rot += r.rot * punch * Math.cos(u * Math.PI * 1.4);
        squashSum += (r.squash || 0) * instant * Math.exp(-7.5 * dt) * Math.cos(38.0 * dt);
        tremble = Math.max(tremble, r.tremble * Math.pow(1 - u, 1.25));
        flash = Math.max(flash, r.flash * Math.exp(-dt * 16.0));
        scorch = Math.max(scorch, r.scorch * (1 - u * 0.50));
      }
      const sq = U.clamp(squashSum, -0.26, 0.28);
      return { pushZ, pushX, rot, sx: 1 + sq, sy: 1 / (1 + sq), tremble, flash, scorch };
    }

    const BANNERS = [
      { t0: 6.00,   t1: 7.75,   text: '青天刀技 · 瞬闪双反砍', enemy: false, accent: '#78f4ff' },
      { t0: 9.75,   t1: 11.80,  text: '神刀技 · 破铠斩', enemy: false, accent: '#a478ff' },
      { t0: 29.30,  t1: 32.80,  text: '式神·白蛇 — 缠绕绞杀', enemy: false, accent: '#80e8ff' },
      { t0: 34.40,  t1: 37.80,  text: '炎术 · 天炎球', enemy: false, accent: '#ff8a3d' },
      { t0: 41.90,  t1: 45.20,  text: '式神·狛犬 — 卫兽之护咆', enemy: false, accent: '#ffe066' },
      { t0: 68.65,  t1: 71.80,  text: '至高式神·金乌 — 破邪救君的日轮', enemy: false, accent: '#ffe068' },
      { t0: 73.10,  t1: 75.80,  text: '神刀·天姬 — 淫气祛除', enemy: false, accent: '#62efff' },
      { t0: 76.40,  t1: 78.80,  text: '硬化之纹 × 豪气之印 × 秘术·现影', enemy: false, accent: '#58ffb0' },
      { t0: 83.00,  t1: 87.20,  text: '双影居合 · 拔刀紫电', enemy: false, accent: '#d278ff' },
      { t0: 90.80,  t1: 99.60,  text: '超高速剑技 · 焰剑仙舞（41连斩）', enemy: false, accent: '#ff7028' },
      { t0: 111.50, t1: 116.20, text: '二阶段神罚 · 神门·潮津波', enemy: true, accent: '#64d8ff' },
      { t0: 124.50, t1: 130.50, text: '仙界桃 × 治愈秘术 · 灵命光', enemy: false, accent: '#68ffba' },
      { t0: 145.10, t1: 149.80, text: '淫神视角 · 全力截杀迎击', enemy: true, accent: '#ff487a' },
      { t0: 161.14, t1: 172.80, text: '双影×金乌 — 三位一体决死连斩', enemy: false, accent: '#6ceeff' },
      { t0: 177.20, t1: 181.68, text: '终结奥义 · 天地一闪', enemy: false, accent: '#72f4ff' },
      { t0: 181.72, t1: 187.00, text: '禁忌神咒 · 歪曲的平等', enemy: true, accent: '#b894ff' },
      { t0: 189.20, t1: 201.40, text: '绝命贯杀 · 神矛·崩宫冲', enemy: true, accent: '#ff2846' },
    ];

    // ===================== 1. 沉浸电影级对白（补齐激战Boss互动神谕台词，严禁出现任何玩家系统数值词！） =====================
    addDlg(0.35,  2.40,  '美铃', 'face_hero_tenhime', ['一口气贴近——劈碎你的妖壳！！'], 'box');
    addDlg(10.50, 13.30, '', null, ['「哼，不过是划伤了一层外皮——竟敢对吾如此放肆！」'], 'whisper');
    addDlg(17.30, 20.40, '', null, ['「区区幼狐……接得住吾之天雷与恶风旋镰吗！」'], 'whisper');
    addDlg(22.20, 24.90, '美铃', 'face_hero_tenhime', ['区区妖风——天姬，一刀给我斩碎它！！'], 'box');
    addDlg(26.70, 28.90, '美铃', 'face_hero_tenhime', ['躲开大杭突，左柱咏唱召唤式神！！'], 'box');
    addDlg(29.40, 32.80, '美铃', 'face_hero_tenhime', ['白蛇，死死绞住它！！紧接着吃我『天炎球』！！'], 'box');
    addDlg(36.45, 39.80, '', null, ['「区区凡火竟敢烧灼吾身……那就让你尝尝被淫气彻底吞没的滋味吧！！」'], 'whisper');
    addDlg(41.20, 44.60, '美铃', 'face_hero_tenhime', ['狛犬——『卫兽之护咆』金柱壁障，硬扛白浊炮！！'], 'box');
    addDlg(45.15, 47.80, '美铃', 'face_uneasy', ['撑住啊狛犬……！唔——金柱要被压碎了……！！'], 'box');
    addDlg(48.10, 50.25, '', null, ['「毫无意义的挣扎……护壁已碎，沉溺在吾之淫气之中吧！」'], 'whisper');
    // ★ 图3 精修：主角只感知浓度变重窒息，绝不出现“88%”玩家系统数值！
    addDlg(50.35, 52.20, '美铃', 'face_uneasy', ['唔……护咆被劈碎了……好浓的淫气……快要喘不过气了……！'], 'box');

    // 京都领主宅邸和室回想 (52.29 - 61.71s)
    addDlg(53.10, 57.40, '凌华（回想）', 'face_renka_warm', ['这块『天兽的圣石』是远古圣兽力量的结晶，是我家代代相传的宝物。', '作为我对你信赖的证明，托付给你！'], 'box');
    addDlg(57.70, 61.20, '凌华（回想）', 'face_renka_warm', ['我相信你一定会凯旋归来——我会在京都等着你的！'], 'box');

    addDlg(62.10, 67.10, '美铃', 'face_hero_tenhime', ['圣石咏唱——回应大家的信赖吧，至高式神『金乌』！！'], 'box');
    addDlg(67.30, 70.20, '', null, ['「嗯……？那只金鸟的火焰，竟带着一丝令人不悦的圣息……」'], 'whisper');
    addDlg(73.10, 75.80, '美铃', 'face_hero_tenhime', ['天姬——『淫气祛除』！！将漫天毒瘴一刀两断！！'], 'box');
    addDlg(76.40, 79.10, '美铃', 'face_hero_tenhime', ['硬化之纹、豪气之印、秘术『现影』——双倍剑影全开！！'], 'box');
    addDlg(82.80, 84.45, '美铃', 'face_hero_tenhime', ['双身居合——『拔刀紫电』！！'], 'box');
    addDlg(89.50, 91.60, '美铃', 'face_hero_tenhime', ['接招吧，绝技连舞——『焰剑仙舞』！！'], 'box');
    addDlg(98.20, 102.40, '', null, ['「咕啊啊啊——！！区区幼狐竟敢将吾逼至如此境地……！！」'], 'whisper');

    addDlg(106.80, 111.00, '', null, ['「居然逼出了吾之真姿……沉没在『神门·潮津波』之下吧！！」'], 'whisper');
    addDlg(122.00, 124.10, '美铃', 'face_uneasy', ['咳……撑住……绝不能在这里倒下……！'], 'box');
    addDlg(124.80, 130.80, '美铃', 'face_hero_tenhime_alert', ['仙界桃化灵……再以『灵命光』重整阵脚，还能继续砍！！'], 'box');
    addDlg(139.20, 142.80, '', null, ['「烦人的飞禽与臭虫……别以为能近得了吾的身！」'], 'whisper');
    // ★ 图6 Boss POV 拦截战沉浸对白
    addDlg(145.30, 148.80, '', null, ['「妄想冲到吾的眼前？天雷、妖风、巨刺——全都给吾拦下！！」'], 'whisper');
    addDlg(151.00, 154.80, '美铃', 'face_hero_tenhime', ['金乌帮我轰开妖风！！这种程度的截杀——挡不住我的！！'], 'box');
    addDlg(158.60, 161.00, '美铃', 'face_hero_tenhime', ['冲到你眼前了——接我这一刀！！'], 'box');
    addDlg(171.60, 175.60, '', null, ['「可恶……可恶的小虫子……既然如此，便让你见识神域真正的绝望！！」'], 'whisper');
    // ★ 终结大招与反转惨烈终局
    addDlg(177.20, 181.55, '美铃', 'face_hero_tenhime', ['就是现在——用这最后一记『天地一闪』，彻底终结你……！！'], 'box');
    addDlg(182.10, 186.20, '', null, ['「蠢货……正中下怀。禁忌神咒——『歪曲的平等』！」'], 'whisper');
    addDlg(186.40, 188.90, '美铃', 'face_shock', ['终结一击被吞碎、强化也全反噬了？！金乌……哪怕被震飞你也不肯丢下我吗……！'], 'box');
    addDlg(190.20, 194.20, '', null, ['「就让你尝尝被万矛贯身、粉身碎骨的绝望吧！！」'], 'whisper');
    addDlg(204.50, 208.10, '美铃', 'face_sad', ['意识……正在消散……对不起……大家……'], 'box');

    // ===================== 2. 无损延展版《雪華繚乱》32-Bar Loop (211.91s) + 202.00s 0.02s精准断电！ =====================
    TL.music.push({ src: 'asset/music/snow_blooms_ext.mp3', t0: 0.0, dur: 202.00, off: 1.78, vol: 0.56, fadeIn: 0.08, fadeOut: 0.02 });
    TL.music.push({ src: 'asset/music/snow_blooms_orgel.mp3', t0: 52.35, dur: 9.40, off: 0.0, vol: 0.24, fadeIn: 0.9, fadeOut: 1.1 });

    // ===================== 3. V12.0 毫秒精准对齐声学与震屏排程 =====================
    // S15
    addSfx(0.28,  'act3_shadow_split',   0.80, 1.12);
    addSfx(2.52,  'act3_shadow_split',   0.85, 1.22);
    addSfx(3.43,  'act3_instant_cleave', 1.00, 1.04); addShake(3.43, 30, 0.54, 46); addRipple(3.44, 0, -640, 390, 1.35); addDust(3.45, 42, -740, -400, 1.25, 34);
    addSfx(6.40,  'act3_counter_double', 0.98, 1.00); addShake(6.40, 18, 0.22, 42); addShake(6.60, 24, 0.36, 46); addRipple(6.62, 0, -680, 310, 1.12);
    addSfx(10.29, 'act3_armor_shatter',  1.00, 1.02); addShake(10.29, 28, 0.50, 46); addRipple(10.30, 0, -680, 360, 1.25); addDust(10.32, 36, -760, -450, 1.18, 103);
    addSfx(13.45, 'act3_foxfire',        0.86, 1.04);

    // S16
    addSfx(17.50, 'act3_thunder_colossal', 0.90, 1.06, 1.1); addShake(17.50, 18, 0.34, 40); addRipple(17.52, 88, -425, 280, 1.00);
    addSfx(18.55, 'act3_thunder_colossal', 0.92, 1.14, 1.1); addShake(18.55, 20, 0.34, 42); addRipple(18.57, -112, -395, 280, 1.00);
    addSfx(19.50, 'act3_thunder_colossal', 0.95, 1.02, 1.3); addShake(19.50, 24, 0.45, 44);
    addSfx(19.95, 'act3_thunder_colossal', 0.96, 1.18, 1.2); addShake(19.95, 24, 0.45, 46);
    addSfx(21.75, 'act3_wind_scythe',      0.94, 1.12, 1.6);
    addSfx(22.10, 'act3_parry_clang',      0.96, 1.02, 1.8); addShake(22.10, 14, 1.65, 38);
    addSfx(24.62, 'act3_counter_double',   0.98, 1.06); addShake(24.62, 18, 0.20, 42);
    addSfx(24.82, 'act3_instant_cleave',   1.00, 1.12, 1.3); addShake(24.82, 26, 0.44, 46); addRipple(24.84, -40, -390, 320, 1.18);
    addSfx(27.35, 'act3_stake_pierce',     0.92, 1.15, 0.8); addShake(27.35, 16, 0.24, 42);
    addSfx(27.58, 'act3_stake_pierce',     0.95, 1.06, 0.9); addShake(27.58, 18, 0.26, 44);
    addSfx(27.82, 'act3_stake_pierce',     0.98, 0.96, 1.1); addShake(27.82, 22, 0.34, 46);
    addSfx(29.20, 'act3_shiki_summon',     0.88, 1.06, 1.4);
    addSfx(30.30, 'act3_snake_constrict',  0.96, 1.00); addShake(30.30, 16, 0.30, 36); addShake(31.05, 18, 0.30, 38); addShake(31.80, 22, 0.38, 40);
    addSfx(36.00, 'act3_fireball_quad',    1.00, 1.00); addShake(36.00, 24, 0.22, 42); addShake(36.30, 34, 0.85, 44); addRipple(36.30, 0, -680, 420, 1.35); addDust(36.32, 44, -760, -440, 1.25, 363);
    addSfx(40.40, 'act3_cannon_blast',     0.92, 1.00, 2.8); addShake(41.20, 18, 1.4, 34);
    addSfx(42.20, 'act3_koma_roar',        1.00, 1.00); addShake(42.20, 26, 0.90, 42); addRipple(42.20, 55, -385, 420, 1.35);
    addSfx(45.20, 'act3_cannon_blast',     0.72, 0.92, 2.8); addShake(45.20, 14, 2.60, 36);

    // S17
    addSfx(48.00, 'act3_thunder_colossal', 0.98, 0.90, 2.0); addShake(48.04, 28, 0.85, 44); addDust(48.10, 44, -440, -140, 1.30, 48);
    addSfx(52.60, 'shrine_chime',          0.62, 1.12);
    addSfx(63.80, 'act3_kinu_cry',         1.00, 1.00); addShake(63.85, 18, 0.72, 34);

    // S18
    addSfx(68.60, 'act3_solar_burst',      0.98, 1.00); addShake(69.25, 26, 0.75, 38); addRipple(69.26, 0, -640, 400, 1.30);
    addSfx(73.55, 'act3_purify_wave',      0.98, 1.04); addShake(73.56, 24, 0.65, 40); addRipple(73.56, 20, -370, 460, 1.38);
    addSfx(76.35, 'act3_shiki_summon',     0.74, 1.24, 0.8);
    addSfx(77.05, 'act3_shiki_summon',     0.78, 1.12, 0.8);
    addSfx(77.75, 'act3_shadow_split',     0.94, 1.04);
    addSfx(79.35, 'act3_counter_double',   0.96, 1.15); addShake(79.35, 14, 0.16, 42); addShake(79.48, 16, 0.18, 44);
    addSfx(79.88, 'act3_counter_double',   0.98, 1.08); addShake(79.88, 16, 0.18, 44); addShake(80.00, 22, 0.30, 46);
    // 拔刀紫电：84.56s 劈锋 -> 85.10s (0.54s) 纳刀咔哒 -> 85.18s (0.62s) 雷暴裂空爆裂！
    addSfx(84.56, 'act3_iaido_split',      1.00, 1.00); addShake(84.56, 20, 0.14, 48); addShake(85.18, 38, 1.15, 48); addRipple(85.18, 0, -660, 500, 1.55); addDust(85.20, 48, -820, -400, 1.35, 852);
    // 不加速原版 17 波 40 刀焰剑仙舞 + 97.35s 星闪 + 98.00s 第41刀终结大斜斩！
    addSfx(91.50, 'act3_enbu_barrage',     1.00, 1.00);
    for (let wi = 0; wi < ENBU_WAVES.length; wi++) {
      const wv = ENBU_WAVES[wi];
      addShake(wv.t, 12 + wv.stage * 3.5, wv.active + 0.04, 42 + wv.stage * 2);
    }
    addSfx(97.35, 'act3_enbu_star',        0.96, 1.02);
    addSfx(98.00, 'act3_enbu_finish',      1.00, 1.00); addShake(98.00, 38, 1.08, 48); addRipple(98.02, 0, -680, 510, 1.55); addDust(98.05, 54, -820, -380, 1.45, 980);

    // S19
    addSfx(106.30,'act3_phase2_roar',      0.98, 1.00); addShake(106.35, 24, 3.2, 32); addDust(106.4, 54, -900, -150, 1.40, 106);
    addSfx(108.80,'act3_thunder_colossal', 0.96, 0.88, 2.0); addShake(108.85, 26, 0.9, 38); addRipple(108.9, 0, -740, 380, 1.30);
    addSfx(111.50,'act3_tsunami_wall',     0.98, 1.02, 4.2); addShake(111.60, 20, 3.8, 28);
    addSfx(116.80,'act3_tsunami_wall',     0.96, 0.94, 3.2); addShake(117.10, 26, 2.0, 34);
    addSfx(125.50,'shrine_chime',          0.66, 1.28);
    addSfx(127.00,'act3_purify_wave',      0.84, 1.14, 2.8);

    // S20
    addSfx(134.15,'act3_counter_double',   0.98, 1.02); addShake(134.15, 16, 0.18, 42); addShake(134.40, 18, 0.22, 44);
    addSfx(134.85,'act3_flame_dance',      0.98, 1.12, 1.2); addShake(134.85, 18, 0.22, 44); addShake(135.35, 24, 0.36, 46);
    addSfx(137.70,'act3_kinu_cry',         0.96, 1.10, 1.4);
    addSfx(138.60,'act3_fireball_boom',    1.00, 1.05, 2.0); addShake(138.60, 28, 0.65, 44); addRipple(138.62, 0, -680, 420, 1.35);
    // ★ Boss POV 4 波技能拦截音效排程！
    addSfx(145.10,'act3_phase2_roar',      0.88, 1.08, 2.2); addShake(145.10, 14, 0.55, 32);
    addSfx(146.10,'act3_thunder_colossal', 0.90, 1.08, 1.0); addShake(146.10, 18, 0.28, 42);
    addSfx(147.05,'act3_thunder_colossal', 0.92, 1.14, 1.0); addShake(147.05, 18, 0.28, 44);
    addSfx(148.00,'act3_thunder_colossal', 0.94, 1.02, 1.1); addShake(148.00, 20, 0.32, 44);
    addSfx(149.60,'act3_wind_scythe',      0.94, 1.08, 2.4); addShake(149.60, 12, 0.80, 36);
    addSfx(150.65,'act3_fireball_boom',    0.96, 1.12, 1.6); addShake(150.65, 24, 0.48, 42); // 金乌反炸破风！
    addSfx(153.80,'act3_stake_pierce',     0.90, 1.16, 0.7); addShake(153.80, 16, 0.22, 42);
    addSfx(154.55,'act3_stake_pierce',     0.92, 1.10, 0.7); addShake(154.55, 16, 0.22, 44);
    addSfx(155.30,'act3_stake_pierce',     0.94, 1.04, 0.8); addShake(155.30, 18, 0.24, 44);
    addSfx(156.05,'act3_stake_pierce',     0.96, 0.98, 0.9); addShake(156.05, 20, 0.28, 46);
    addSfx(158.10,'act3_blood_pierce',     0.96, 1.06, 0.9); addShake(158.10, 20, 0.32, 44); // 交叉双血矛迎面刺出
    addSfx(159.40,'act3_shadow_split',     0.92, 1.24); // 美铃蹬空爆发冲脸！
    // ★ 0 秒无缝天降重劈 + 双影6连 + 金乌火流星！
    addSfx(161.14,'act3_instant_cleave',   1.00, 1.04); addShake(161.14, 30, 0.50, 46); addRipple(161.16, 0, -660, 420, 1.38); addDust(161.18, 42, -760, -400, 1.28, 1611);
    addSfx(162.50,'act3_shadow_split',     0.86, 1.14);
    addSfx(163.10,'act3_counter_double',   0.96, 1.16); addShake(163.10, 15, 0.16, 44); addShake(163.28, 16, 0.16, 44);
    addSfx(164.60,'act3_counter_double',   0.98, 1.20); addShake(164.60, 16, 0.16, 46); addShake(164.78, 18, 0.18, 46);
    addSfx(166.10,'act3_flame_dance',      1.00, 1.18, 1.1); addShake(166.10, 20, 0.24, 46); addShake(166.28, 22, 0.28, 46);
    addSfx(170.30,'act3_kinu_cry',         0.96, 1.14, 1.2);
    addSfx(171.20,'act3_fireball_quad',    1.00, 1.04, 2.0); addShake(171.20, 32, 0.72, 46); addRipple(171.22, 0, -680, 440, 1.40);

    // S21: 终结大招星鸣 -> 黑洞暗算吞碎 -> 血腥6重血矛连击 -> POV三连穿心断电 -> 第一人称击飞撞地 -> 天姬脱手
    addSfx(177.20,'act3_enbu_star',        0.88, 0.88);
    addSfx(181.71,'act3_equality_shatter', 1.00, 1.00); addShake(181.71, 30, 1.6, 44); addRipple(181.73, 0, -550, 420, 1.35);
    // ★ 血腥滤镜 6 重惨烈血矛贯肉连击！
    addSfx(189.55,'act3_blood_pierce',     0.94, 1.08); addShake(189.55, 18, 0.24, 44);
    addSfx(190.70,'act3_blood_pierce',     0.96, 1.02); addShake(190.70, 20, 0.26, 44);
    addSfx(191.85,'act3_blood_pierce',     0.98, 0.98); addShake(191.85, 22, 0.28, 46);
    addSfx(192.90,'act3_blood_pierce',     0.98, 1.04); addShake(192.90, 22, 0.28, 46);
    addSfx(194.00,'act3_blood_pierce',     1.00, 0.94); addShake(194.00, 26, 0.34, 48);
    addSfx(195.25,'act3_blood_pierce',     1.00, 0.88); addShake(195.25, 30, 0.45, 48);
    // ★ POV 三连终结穿心 (201.82/201.875/201.93s) + 201.98s 断电真空耳鸣！
    addSfx(201.82,'act3_three_spears_rapid', 1.00, 1.00);
    addShake(201.82, 24, 0.12, 48); addShake(201.875, 26, 0.12, 48); addShake(201.93, 38, 1.2, 50);
    // ★ 第一人称被击飞呼啸倒飞 -> 203.50s (202.05+1.45) 轰然砸地巨响！
    addSfx(202.05,'act3_pov_crash',        0.96, 1.00);
    addShake(203.50, 38, 0.72, 42); addDust(203.50, 44, -360, -140, 1.30, 2035);
    addSfx(205.20,'act3_blade_drop',       0.94, 1.00);

    // ===================== 4. 严格阶梯跳变战斗数值轨迹 (208.50s) =====================
    const BOSS_HP_PTS = [
      [0.00, 6300],
      [3.42, 6300],   [3.52, 5820],
      [6.39, 5820],   [6.48, 5620],
      [6.59, 5620],   [6.70, 5380],
      [10.28, 5380],  [10.42, 4960],
      [13.90, 4960],  [14.60, 4740],
      [30.28, 4740],  [32.10, 4480],
      [35.99, 4480],  [36.48, 3960],
      [69.24, 3960],  [69.48, 3380],
      [79.34, 3380],  [80.15, 3120],
      [85.17, 3120],  [85.36, 2840],
      [91.50, 2840],  [96.60, 2640],
      [97.99, 2640],  [98.20, 2440],
      [134.14, 2440], [135.55, 2120],
      [138.59, 2120], [138.88, 1890],
      [161.13, 1890], [161.35, 1740],
      [163.09, 1740], [166.50, 1550],
      [171.19, 1550], [171.60, 1420],
      [183.00, 1420], [186.20, 2180],
      [208.50, 2180],
    ];

    const HERO_HP_PTS = [
      [0.00, 640],
      [22.40, 640],   [24.30, 595],
      [48.01, 595],   [48.35, 210],
      [69.40, 210],   [70.80, 640],
      [118.40, 640],  [119.30, 185],
      [125.50, 185],  [126.80, 380],
      [127.20, 380],  [130.60, 560],
      [183.00, 560],  [185.50, 240],
      // ★ 血腥 6 重血矛连击逐击惨烈削血至 24！
      [189.54, 240],  [189.70, 204],
      [190.69, 204],  [190.85, 168],
      [191.84, 168],  [192.00, 132],
      [192.89, 132],  [193.05, 96],
      [193.99, 96],   [194.15, 60],
      [195.24, 60],   [195.45, 24],
      // ★ POV 三连终结穿心清零！
      [201.81, 24],   [201.88, 10],
      [201.92, 10],   [201.98, 0],
      [208.50, 0],
    ];

    const HERO_MP_PTS = [
      [0.00, 360],
      [3.43, 336],    [10.29, 304],  [13.45, 282],  [29.20, 240],
      [36.00, 210],   [42.20, 175],  [63.80, 130],  [73.55, 110],
      [77.00, 72],    [84.56, 52],   [91.50, 24],   [125.40, 24],
      [127.00, 165],  [134.10, 165], [134.15, 136], [148.00, 108],
      [161.14, 64],   [171.20, 22],  [201.80, 22],  [201.95, 0], [208.50, 0],
    ];

    const MIASMA_PTS = [
      [0.00, 0],      [8.50, 8],     [17.14, 18],   [28.00, 30],   [40.20, 48],
      [47.98, 58],    [48.50, 88],   [52.20, 88],   [73.50, 86],
      [73.90, 0],     [106.30, 12],  [113.00, 32],  [119.50, 46],
      [181.70, 54],   [187.50, 76],  [195.50, 92],  [201.93, 96], [208.50, 96],
    ];

    function evalShake(t) {
      let sx = 0, sy = 0;
      for (let i = 0; i < TL.shakes.length; i++) {
        const s = TL.shakes[i];
        const dt = t - s.t;
        if (dt < 0 || dt > s.dur) continue;
        const env = Math.pow(1 - dt / s.dur, 2.2);
        sx += Math.sin(dt * s.freq * Math.PI * 2 + s.t * 17) * s.amp * env;
        sy += Math.cos(dt * s.freq * Math.PI * 1.6 + s.t * 23) * s.amp * env * 0.72;
      }
      return { sx, sy };
    }

    TL.evalState = function (t) {
      const imp = evalImpactSystem(t);
      const at = imp.at;
      const realT = t;
      const sh = evalShake(realT);
      const splitInfo = evalSplitCut(realT);
      const radialZoom = Math.max(evalRadialZoom(realT), imp.zoomBoost);
      const recoil = evalDeityRecoil(realT);

      let camX = 0, camY = 58, camZ = -180, tx = 0, ty = 130, tz = -650, fov = 56, roll = 0;
      let sceneMode = 'shrine';
      let heroX = 0, heroY = 0, heroZ = -320, heroW = 82, heroH = 70, heroSX = 1, heroSY = 1, heroRotZ = 0;
      let heroFlipX = false;
      let heroTex = 'hero_idle_' + (Math.floor(at * 5.2) % 6);
      let heroSilhouette = 0;
      let showHero = true;
      let showDeity = true;
      let heroGlow = 1.65;
      let heroLightColor = [0.22, 0.86, 1.0];

      const deityPhase2 = at >= 106.80;
      let deityX = recoil.pushX;
      let deityZ = -740 + recoil.pushZ;
      let deityLight = deityPhase2 ? 2.95 : 2.35;
      let deityColor = deityPhase2 ? [1.0, 0.16, 0.42] : [1.0, 0.24, 0.56];
      let deityWingVis = deityPhase2 ? U.smoothstep(106.80, 108.60, at) : 0;
      let deityTremble = recoil.tremble;
      let deityRotZ = recoil.rot;
      let deitySX = recoil.sx;
      let deitySY = recoil.sy;
      let deityHitFlash = recoil.flash;
      let deityScorch = recoil.scorch;

      let flashLight = [0, 0, 0];
      let fogDensity = 0.00055;
      let fogFrontZ = -260;
      let miasmaPct = Math.round(evalCurve(at, MIASMA_PTS));
      let fogPink = U.clamp(0.14 + (miasmaPct / 100) * 0.56, 0.05, 0.84);
      let volFogPink = fogPink;
      let fogHeightScale = 0.70 + (miasmaPct / 100) * 0.52;
      let fogClear = [0, 0, 0, 0];
      let fogSlash = [0, 0, 0, 0];

      let bloomAmt = 0.45;
      let chroma = 0.0005 + imp.chromaBoost + splitInfo.vec[1] * 0.14;
      let flash = imp.flashAdd;
      let flashColor = imp.flashCol || [1, 1, 1];
      let invert = imp.invert;
      let invertTint = imp.invertTint || [1.0, 0.94, 0.98];
      let vignette = 0.42 + imp.vigAdd;
      let heartPulse = miasmaPct >= 75 ? (0.38 + 0.28 * Math.sin(at * 6.5)) : 0;
      let fade = 1.0;
      let exposure = 1.12;
      let desat = 0;

      let uiAlpha = 1.0;
      let uiShakeX = sh.sx * 0.60, uiShakeY = sh.sy * 0.60, uiRot = imp.rollKick * 0.42;
      let heroShatter = 0;
      let shikiName = '无式神', shikiColor = '#8ec5e0', shikiCast = null, shikiCd = 0;
      if (at >= 29.20 && at < 40.29) {
        shikiCd = Math.max(0, 11.0 - (at - 29.20));
      } else if (at >= 42.20 && at < 52.29) {
        shikiCd = Math.max(0, 12.0 - (at - 42.20));
      }

      let heroPov = null;
      let bossPov = null;
      let bloodFilter = null;
      let iaidoFlash = null;
      let solarBurst = null;
      let memoryFrame = null;
      let sceneTag = null;
      let dramaCutin = null;
      let softDissolve = null;

      const sprites = [];
      const fx3d = [];
      const extraParticles = [];

      // =========================================================================
      // S15 (0.00 - 17.14s): 从容跨步狂飙 -> L3天地重劈 -> 左侧双反砍 -> 原版破铠斩 -> 狐火炎龙调息
      // =========================================================================
      if (at < 17.14) {
        if (at < 2.50) {
          const u = at / 2.50;
          const runZ = U.lerp(-145, -455, U.easeInQuad(u));
          const stride = (at * 3.0) % 1.0;
          heroX = 0; heroZ = runZ;
          heroY = at < 0.30 ? 0 : Math.sin(stride * Math.PI) * 24;
          heroTex = (at < 0.30 || stride < 0.32) ? 'hero_tenchi_1' : 'hero_tenchi_2';
          heroW = 88; heroH = 74;
          heroSX = stride < 0.32 ? 1.12 : 1.06;
          heroSY = stride < 0.32 ? 0.90 : 0.96;
          heroRotZ = -0.14;
          camX = 36; camY = U.lerp(30, 38, u); camZ = runZ - 146;
          tx = 0; ty = 46 + u * 10; tz = runZ;
          fov = U.lerp(60, 70, u); roll = -0.032;
          pushAfterimages(sprites, heroTex, 4, (s) => [0, 14, U.lerp(-145, -455, U.easeInQuad(s))], u, 0.038, heroW, heroH, false, heroRotZ, [0.18, 0.88, 1.0], 0.45);
          pushTrailRibbon(fx3d, (s) => [-16, 28, U.lerp(-145, -455, U.easeInQuad(s))], u, 0.28, 22, 18, 2, 0, 0, [0.22, 0.92, 1.0], 0.82, 1.15);
          pushDashDust(sprites, at, heroX, heroZ, 6, [0.78, 0.88, 0.98]);
          pushContinuousSparks(extraParticles, at, heroX, 18, heroZ + 12, 22, 46, 52, [0.32, 0.94, 1.0], [1.0, 0.95, 0.80], 101);
        } else if (at < 3.43) {
          const u = (at - 2.50) / 0.93;
          const jumpU = burstU(at - 2.50, 0.54, 4.5);
          const holdU = U.clamp((at - 3.04) / 0.39, 0, 1);
          heroX = U.lerp(0, -72, jumpU);
          heroZ = U.lerp(-455, -525, jumpU);
          heroY = Math.sin(jumpU * Math.PI * 0.54) * 136 + holdU * 4;
          heroTex = holdU > 0.02 ? 'hero_tenchi_2' : 'hero_tenchi_3';
          heroSX = 1.0 + holdU * 0.20; heroSY = 1.0 - holdU * 0.16;
          heroRotZ = -0.14 - holdU * 0.14;
          camX = 115; camY = U.lerp(56, 98, jumpU); camZ = U.lerp(-355, -315, jumpU);
          tx = U.lerp(heroX, -10, 0.40); ty = U.lerp(110, 148, u); tz = -620;
          fov = U.lerp(60, 42, U.easeInQuad(u)); roll = U.lerp(-0.02, 0.04, u);
          vignette += holdU * 0.24; exposure = U.lerp(1.12, 0.88, holdU);
          fx3d.push({ type: 'star', x: heroX + 24, y: heroY + 46, z: heroZ - 10, radius: 14 + holdU * 48, param: at * 7.5, color: [0.40, 0.96, 1.0], alpha: 0.40 + holdU * 0.60, emissive: 1.50 });
          flashLight = [0.22 * holdU, 0.72 * holdU, 0.95 * holdU];
        } else if (at < 5.60) {
          const dt = at - 3.43;
          const strikeU = burstU(dt, 0.08, 8.5);
          const brakeU = burstU(Math.max(0, dt - 0.08), 0.18, 7.5);
          heroX = U.lerp(-72, 96, strikeU) + brakeU * 16;
          heroZ = U.lerp(-525, -535, strikeU) + brakeU * 20;
          heroY = U.lerp(138, 0, strikeU);
          heroTex = keyTimeline([[0.0, 'hero_tenchi_5'], [0.26, 'hero_tenchi_6']], dt);
          heroSX = dt < 0.08 ? 1.24 : (dt < 0.20 ? 0.92 : 1.0);
          heroSY = dt < 0.08 ? 0.80 : (dt < 0.20 ? 1.10 : 1.0);
          heroRotZ = U.lerp(0.30, 0.0, U.clamp(dt / 0.26, 0, 1));
          camX = 148; camY = U.lerp(62, 52, U.clamp(dt / 1.4, 0, 1));
          camZ = U.lerp(-300, -236, U.easeOutCubic(U.clamp(dt / 1.6, 0, 1)));
          tx = U.lerp(heroX, 12, 0.42); ty = Math.max(78, heroY * 0.48 + 56); tz = -630;
          fov = U.lerp(64, 54, U.easeOutCubic(U.clamp(dt / 1.4, 0, 1))); roll = U.lerp(0.05, 0, U.clamp(dt / 0.5, 0, 1));

          const fsU = U.clamp((realT - 3.43) / 0.65, 0, 1);
          fogSlash = [U.lerp(-420, -1120, burstU(realT - 3.43, 0.55, 6.5)), 280 * burstU(realT - 3.43, 0.55, 6.5), 1.40 * (1 - fsU * 0.65), 1 - U.smoothstep(0.55, 1.10, realT - 3.43)];
          pushSakugaSlash(fx3d, extraParticles, realT, 3.43, {
            dur: 0.25, sweepDur: 0.044, tailLag: 0.024,
            x0: -255, y0: 410, z0: -630, x1: 265, y1: 32, z1: -665,
            riftW: 68, slashW: 520, slashH: 118, tilt: -0.60,
            color: [0.14, 0.88, 1.0], color2: [1.0, 1.0, 1.0], hitStar: 110,
            cone: true, coneDur: 0.20, coneLen: 330, coneW: 205, coneDir: [0.16, -0.06, -1.0],
            hitX: 0, hitY: 205, hitZ: -670, sparks: 125, sparkSpeed: 490, seed: 343,
          });
          flashLight = [0.42 * Math.exp(-Math.max(0, realT - 3.43) * 5.2), 1.45 * Math.exp(-Math.max(0, realT - 3.43) * 5.2), 1.85 * Math.exp(-Math.max(0, realT - 3.43) * 5.2)];
          pushSmokeBurst(sprites, at, 3.51, 0.85, 112, -515, 10, 92, 38, 0.84);
        } else if (at < 8.57) {
          if (at < 6.40) {
            const hopU = U.clamp((at - 5.60) / 0.36, 0, 1);
            const holdU = U.clamp((at - 5.96) / 0.44, 0, 1);
            heroX = U.lerp(112, -76, U.easeOutCubic(hopU));
            heroZ = U.lerp(-515, -542, U.easeOutCubic(hopU));
            heroY = hopU < 1 ? Math.sin(hopU * Math.PI) * 56 : 0;
            heroTex = hopU < 1 ? 'hero_tenchi_2' : (holdU < 0.45 ? 'hero_counter_blue_0' : 'hero_counter_blue_1');
            heroSX = 1.0 + holdU * 0.18; heroSY = 1.0 - holdU * 0.14;
            camX = -155; camY = 48; camZ = U.lerp(-295, -320, holdU);
            tx = U.lerp(heroX, 0, 0.40); ty = 92; tz = -635; fov = U.lerp(54, 46, U.easeInQuad(holdU));
            pushSmokeBurst(sprites, at, 5.96, 0.45, -76, -542, 6, 48, 22, 0.65);
          } else {
            const dt = at - 6.40;
            if (at < 6.60) {
              const s1 = burstU(dt, 0.08, 8.2);
              heroX = U.lerp(-76, 36, s1); heroZ = -542; heroY = Math.sin(U.clamp(dt / 0.20, 0, 1) * Math.PI) * 34;
              heroTex = keyTimeline([[0.0, 'hero_counter_blue_3'], [0.06, 'hero_counter_blue_4']], dt);
            } else {
              const dt2 = at - 6.60;
              const s2 = burstU(dt2, 0.14, 7.8);
              heroX = U.lerp(36, -54, s2); heroZ = -538; heroY = dt2 < 0.14 ? Math.sin((dt2 / 0.14) * Math.PI) * 36 : 0;
              heroTex = keyTimeline([[0.0, 'hero_counter_blue_5'], [0.12, 'hero_counter_blue_7'], [0.30, 'hero_counter_blue_8'], [0.60, 'hero_counter_blue_9']], dt2);
              heroFlipX = dt2 < 0.44;
              pushSmokeBurst(sprites, at, 6.74, 0.50, -54, -538, 6, 52, 24, 0.68);
            }
            camX = -155; camY = 50; camZ = U.lerp(-320, -285, U.clamp(dt / 1.1, 0, 1));
            tx = U.lerp(heroX, deityX * 0.45, 0.45); ty = 98; tz = -640; fov = 56;
          }
          pushSakugaSlash(fx3d, extraParticles, realT, 6.40, {
            dur: 0.17, sweepDur: 0.040, tailLag: 0.020,
            x0: 215, y0: 265, z0: -645, x1: -225, y1: 125, z1: -668,
            riftW: 52, slashW: 390, slashH: 82, tilt: 0.30,
            color: [0.18, 0.94, 1.0], hitStar: 82, cone: true, coneDur: 0.15, coneLen: 215, coneW: 135,
            hitX: -12, hitY: 198, hitZ: -665, sparks: 72, sparkSpeed: 410, seed: 640,
          });
          pushSakugaSlash(fx3d, extraParticles, realT, 6.60, {
            dur: 0.21, sweepDur: 0.042, tailLag: 0.022,
            x0: -250, y0: 295, z0: -645, x1: 250, y1: 100, z1: -672,
            riftW: 60, slashW: 455, slashH: 98, tilt: -0.38,
            color: [0.30, 0.96, 1.0], hitStar: 96, cone: true, coneDur: 0.18, coneLen: 265, coneW: 165,
            hitX: 12, hitY: 198, hitZ: -668, sparks: 95, sparkSpeed: 450, seed: 660,
          });
          if (realT >= 6.40 && realT < 7.10) {
            const p = Math.max(Math.exp(-(realT - 6.40) * 9), realT >= 6.60 ? Math.exp(-(realT - 6.60) * 7.5) : 0);
            flashLight = [0.30 * p, 1.12 * p, 1.45 * p];
          }
        } else if (at < 12.86) {
          if (at < 10.29) {
            const u = (at - 8.57) / 1.72;
            const hopBack = U.clamp((at - 8.57) / 0.38, 0, 1);
            const crouchU = U.clamp((at - 9.75) / 0.44, 0, 1);
            const lungeU = burstU(Math.max(0, at - 10.19), 0.10, 8.2);
            heroX = U.lerp(-54, -108, U.easeOutCubic(hopBack)) + lungeU * 112;
            heroZ = U.lerp(-538, -502, U.easeOutCubic(hopBack)) - lungeU * 58;
            heroY = hopBack < 1 ? Math.sin(hopBack * Math.PI) * 38 : (lungeU * 48);
            heroTex = lungeU > 0.05 ? 'hero_atk_blue_3' : 'hero_tenchi_1';
            heroSX = lungeU > 0.05 ? 1.24 : (1.0 + crouchU * 0.22);
            heroSY = lungeU > 0.05 ? 0.84 : (1.0 - crouchU * 0.18);
            heroRotZ = lungeU > 0.05 ? 0.24 : (-0.12 - crouchU * 0.12);
            camX = -155; camY = 48; camZ = U.lerp(-280, -315, u);
            tx = U.lerp(heroX, 0, 0.46); ty = 112; tz = -635; fov = U.lerp(54, 42, U.easeInQuad(u));
            exposure = U.lerp(1.10, 0.90, crouchU);
            sprites.push({
              tex: 'fx_armor_0', x: 0, y: 120, z: -640, w: 185, h: 185,
              billboard: true, alpha: U.smoothstep(8.75, 9.20, at) * 0.86,
              tint: [1.05, 0.78, 1.20], rimAmt: 0.70, rimColor: [0.78, 0.38, 1.0], emissive: 0.35,
            });
            fx3d.push({ type: 'ring', x: 0, y: 200, z: -655, radius: 136 * U.easeOutExpo(U.clamp(u * 1.5, 0, 1)), tiltX: 1.54, tiltZ: 0.08, param: at * 3.0, color: [0.68, 0.28, 1.0], alpha: 0.88, emissive: 1.15 });
          } else {
            const dt = at - 10.29;
            const cutU = burstU(dt, 0.16, 7.5);
            const hopBack = U.clamp((dt - 0.72) / 0.62, 0, 1);
            heroX = U.lerp(4, 78, cutU) + U.easeOutCubic(hopBack) * 18;
            heroZ = U.lerp(-560, -530, cutU) + U.easeOutCubic(hopBack) * 110;
            heroY = dt < 0.16 ? U.lerp(48, 0, cutU) : (hopBack > 0 && hopBack < 1 ? Math.sin(hopBack * Math.PI) * 66 : 0);
            heroTex = keyTimeline([[0.0, 'hero_atk_blue_5'], [0.38, 'hero_atk_blue_6'], [0.72, 'hero_guard_blue_1']], dt);
            camX = 110; camY = 56; camZ = U.lerp(-270, -228, U.easeOutCubic(U.clamp(dt / 1.5, 0, 1)));
            tx = U.lerp(heroX, deityX * 0.4, 0.48); ty = 116; tz = -635; fov = 56;
            pushSmokeBurst(sprites, at, 11.63, 0.55, 96, -420, 7, 54, 24, 0.72);

            const rdt = realT - 10.29;
            if (rdt >= 0 && rdt < 0.72) {
              const af = playRangeOnce('fx_armor_', 1, 6, rdt / 0.72);
              sprites.push({
                tex: af, x: deityX, y: 115, z: -635, w: 225, h: 225,
                billboard: true, alpha: 1 - U.smoothstep(0.50, 0.72, rdt),
                tint: [1.10, 0.86, 1.25], rimAmt: 0.85, rimColor: [0.55, 0.94, 1.0], emissive: 0.65,
              });
            }
            pushSakugaSlash(fx3d, extraParticles, realT, 10.29, {
              dur: 0.24, sweepDur: 0.044, tailLag: 0.022,
              x0: -255, y0: 90, z0: -638, x1: 265, y1: 355, z1: -670,
              riftW: 64, slashW: 495, slashH: 112, tilt: 0.46,
              color: [0.34, 0.92, 1.0], color2: [0.96, 0.76, 1.0], hitStar: 105,
              cone: true, coneDur: 0.19, coneLen: 300, coneW: 190, coneDir: [0.20, 0.16, -1.0],
              hitX: 0, hitY: 205, hitZ: -660, sparks: 120, sparkSpeed: 470, seed: 1029,
            });
            if (rdt >= 0 && rdt < 0.88) {
              const su = rdt / 0.88;
              fx3d.push({ type: 'shards', x: deityX, y: 205, z: -642, radius: 130 + burstU(rdt, 0.55, 6.5) * 245, param: U.easeOutQuad(su), color: [0.76, 0.44, 1.0], alpha: (1 - su * su) * 0.96, emissive: 1.40 * (1 - su * 0.5) });
            }
            flashLight = [0.92 * Math.exp(-Math.max(0, rdt) * 5.0), 0.74 * Math.exp(-Math.max(0, rdt) * 5.0), 1.65 * Math.exp(-Math.max(0, rdt) * 5.0)];
          }
        } else {
          // 12.86 - 17.14s：从容呼吸调息 + 狐火炎龙
          const fu = (at - 12.86) / 4.28;
          heroX = 96; heroZ = -420; heroY = 0;
          heroTex = fu < 0.18 ? 'hero_cast_red_0' : (fu < 0.72 ? 'hero_cast_red_1' : 'hero_idle_' + (Math.floor(at * 4.5) % 6));
          camX = 148; camY = 58; camZ = U.lerp(-228, -268, U.easeInOutCubic(fu));
          tx = U.lerp(heroX, 0, 0.50); ty = 112; tz = -630; fov = 56;
          if (at >= 13.40) {
            const progU = U.clamp((at - 13.40) / 2.25, 0, 1);
            for (let k = 0; k < 2; k++) {
              fx3d.push({
                type: 'helix', x0: heroX - 18, y0: 54, z0: heroZ - 20, x1: (k === 0 ? -45 : 45), y1: 225, z1: -690,
                r0: 16, r1: 92, turns: 2.6, segs: 64, progress: U.easeOutExpo(U.clamp(progU * 1.35, 0, 1)),
                width: 24, widthEnd: 12, phase: k * Math.PI, spin: 5.5, mode: 2,
                color: [1.0, 0.44, 0.14], alpha: (1 - U.smoothstep(0.68, 1.0, progU)) * 0.92, emissive: 1.25,
              });
            }
            pushSparkBurst(extraParticles, realT, 13.90, 0.90, 0, 220, -685, 65, 300, [1.0, 0.54, 0.16], [1.0, 0.92, 0.45], 1390);
          }
        }
      }

      // =========================================================================
      // S16 (17.14 - 48.00s): 落雷瞬步 -> 拔刀硬架＆劈碎飓风 -> 大杭突×白蛇特写 -> 【图1拉远天炎球】 -> 【图2压低居中狛犬护咆抵抗】
      // =========================================================================
      else if (at < 48.00) {
        if (at < 21.43) {
          const hops = [
            { t: 17.30, x0: 96,   x1: -118, z0: -420, z1: -390 },
            { t: 18.35, x0: -118, x1: 126,  z0: -390, z1: -375 },
            { t: 19.30, x0: 126,  x1: -116, z0: -375, z1: -362 },
            { t: 19.82, x0: -116, x1: -42,  z0: -362, z1: -355 },
          ];
          heroX = 96; heroZ = -420; heroY = 0; heroTex = 'hero_guard_blue_1';
          for (let h = 0; h < hops.length; h++) {
            const hp = hops[h];
            if (at >= hp.t) {
              const hdt = at - hp.t;
              const flyDur = 0.18;
              const hu = burstU(hdt, flyDur, 6.8);
              heroX = U.lerp(hp.x0, hp.x1, hu);
              heroZ = U.lerp(hp.z0, hp.z1, hu);
              heroY = hdt < flyDur ? Math.sin((hdt / flyDur) * Math.PI) * 44 : 0;
              if (hdt < flyDur) {
                heroTex = 'hero_tenchi_2';
                heroFlipX = hp.x1 > hp.x0;
                heroSX = 1.18; heroSY = 0.88;
                heroRotZ = hp.x1 > hp.x0 ? -0.22 : 0.22;
                pushAfterimages(sprites, heroTex, 4, (gu) => [U.lerp(hp.x0, hp.x1, gu), Math.sin(gu * Math.PI) * 44, U.lerp(hp.z0, hp.z1, gu)], hu, 0.16, heroW, heroH, heroFlipX, heroRotZ, [0.36, 0.90, 1.0], 0.56);
              } else {
                heroTex = 'hero_guard_blue_1'; heroFlipX = false; heroSX = 1; heroSY = 1; heroRotZ = 0;
                pushSmokeBurst(sprites, at, hp.t + flyDur, 0.35, hp.x1, hp.z1, 5, 42, 18, 0.58);
              }
            }
          }
          camX = heroX * 0.22; camY = 58; camZ = -165;
          tx = heroX * 0.35; ty = 98; tz = -620; fov = 58;

          const bolts = [
            { t: 17.50, x: 88,   z: -425 },
            { t: 18.55, x: -112, z: -395 },
            { t: 19.50, x: 118,  z: -380 },
            { t: 19.72, x: -10,  z: -430 },
            { t: 19.95, x: -125, z: -368 },
          ];
          for (let i = 0; i < bolts.length; i++) {
            const b = bolts[i];
            const bdt = realT - b.t;
            if (bdt >= 0 && bdt < 0.38) {
              const ba = 1 - Math.pow(bdt / 0.38, 1.6);
              fx3d.push({ type: 'bolt', x0: b.x, y0: 0, z0: b.z, x1: b.x + (i % 2 ? 36 : -36), y1: 680, z1: b.z - 55, width: 64 * ba + 20, param: i * 3.7, color: [0.76, 0.44, 1.0], alpha: ba, emissive: 0.9 + 1.4 * Math.exp(-bdt / 0.04) });
              fx3d.push({ type: 'shock', x: b.x, y: 8, z: b.z, radius: 36 + burstU(bdt, 0.24, 7.0) * 148, param: 0, color: [0.85, 0.58, 1.0], alpha: ba * 0.90, emissive: 1.3 });
              pushSparkBurst(extraParticles, realT, b.t, 0.44, b.x, 12, b.z, 44, 310, [0.88, 0.68, 1.0], [1.0, 1.0, 1.0], b.t * 21);
              flashLight = [Math.max(flashLight[0], 0.85 * ba), Math.max(flashLight[1], 0.56 * ba), Math.max(flashLight[2], 1.35 * ba)];
            }
          }
        } else if (at < 23.60) {
          // 旋风镰横刀硬撼对抗特写
          heroX = -42; heroZ = -355; heroY = 0;
          const hitWind = at >= 22.05;
          heroTex = !hitWind ? 'hero_guard_blue_0' : ('hero_guard_blue_' + (1 + (Math.floor(at * 14) % 2)));
          heroSX = hitWind ? 1.08 : 1.0; heroSY = hitWind ? 0.94 : 1.0;
          heroRotZ = hitWind ? -0.10 : 0;
          const u = (at - 21.43) / 2.17;
          camX = 48; camY = 44; camZ = U.lerp(-195, -238, U.easeOutCubic(u));
          tx = -36; ty = 62; tz = -425; fov = U.lerp(56, 48, u);
          const wz = at < 21.75 ? -665 : U.lerp(-665, -405, burstU(at - 21.75, 0.30, 7.2));
          for (let k = 0; k < 3; k++) {
            fx3d.push({
              type: 'helix', x: -35, y0: 8, y1: 350, z: wz,
              r0: 44 + k * 24, r1: 152 + k * 38, turns: 3.4, segs: 68, progress: 1.0,
              width: 28 - k * 4, widthEnd: 14, phase: k * 2.094, spin: 13.0, mode: 1, blend: 'alpha',
              color: [0.18, 0.92, 0.52], alpha: 0.88, emissive: 1.10,
            });
          }
          if (hitWind) {
            fx3d.push({
              type: 'cone', x0: -42, y0: 46, z0: -368, x1: -36, y1: 72, z1: -485,
              width: 135, param: (at * 3.5) % 1.0, color: [0.28, 0.94, 1.0], alpha: 0.72, emissive: 1.35,
            });
            pushContinuousSparks(extraParticles, at, -40, 48, -372, 34, 65, 95, [0.34, 0.96, 1.0], [0.55, 1.0, 0.65], 2205);
            pushDashDust(sprites, at, -42, -350, 4, [0.76, 0.92, 0.86]);
            flashLight = [0.22, 0.78, 0.66];
          }
        } else if (at < 24.50) {
          // POV-1 贴刀蓄意
          showHero = false;
          const pU = (at - 23.60) / 0.90;
          camX = -42 + Math.sin(at * 20) * 2.5; camY = 54; camZ = -345;
          tx = -25; ty = 135; tz = -720; fov = U.lerp(60, 48, pU); roll = Math.sin(at * 14) * 0.024;
          heroPov = { alpha: 1.0, mode: 'parry', progress: pU, speedLines: 0.82 };
          for (let k = 0; k < 3; k++) {
            fx3d.push({
              type: 'helix', x: -40, y0: 4, y1: 295, z: -435 - k * 28,
              r0: 66 + k * 24, r1: 150 + k * 32, turns: 3.2, segs: 64, progress: 1.0,
              width: 26, widthEnd: 12, phase: k * 2.1, spin: 14.0, mode: 1, blend: 'alpha',
              color: [0.18, 0.88, 0.50], alpha: 0.82, emissive: 0.92,
            });
          }
          flashLight = [0.16, 0.72, 0.48];
        } else if (at < 26.57) {
          // 拔刀二连劈碎飓风
          const dt = at - 24.50;
          const stepU = burstU(dt, 0.24, 7.2);
          heroX = -42; heroZ = U.lerp(-355, -392, stepU);
          heroY = dt < 0.26 ? Math.sin((dt / 0.26) * Math.PI) * 32 : 0;
          heroTex = keyTimeline([[0.0, 'hero_atk_blue_2'], [0.08, 'hero_atk_blue_3'], [0.28, 'hero_atk_blue_5'], [0.65, 'hero_atk_blue_6']], dt);
          camX = 56; camY = 50; camZ = U.lerp(-228, -196, U.easeOutCubic(U.clamp(dt / 1.3, 0, 1)));
          tx = -34; ty = 86; tz = -490; fov = 56;
          if (realT < 25.15) {
            const breakU = U.clamp((realT - 24.82) / 0.33, 0, 1);
            for (let k = 0; k < 3; k++) {
              fx3d.push({
                type: 'helix', x: -35 + (k - 1) * breakU * 220, y0: 8 + breakU * 60, y1: 340, z: -425,
                r0: 55 + breakU * 140, r1: 155 + breakU * 180, turns: 3.0, segs: 52, progress: 1.0,
                width: 24 * (1 - breakU), widthEnd: 8, phase: k * 2.1, spin: 14.0, mode: 1, blend: 'alpha',
                color: [0.22, 0.94, 0.56], alpha: (1 - breakU) * 0.85, emissive: 1.15,
              });
            }
          }
          pushSakugaSlash(fx3d, extraParticles, realT, 24.62, {
            dur: 0.16, sweepDur: 0.038, tailLag: 0.018,
            x0: -210, y0: 42, z0: -412, x1: 185, y1: 225, z1: -420,
            riftW: 52, slashW: 390, slashH: 82, tilt: 0.44,
            color: [0.22, 0.96, 1.0], color2: [1.0, 1.0, 1.0], hitStar: 82, sparks: 68, sparkSpeed: 420, seed: 2462,
          });
          pushSakugaSlash(fx3d, extraParticles, realT, 24.82, {
            dur: 0.22, sweepDur: 0.042, tailLag: 0.022,
            x0: 255, y0: 115, z0: -415, x1: -275, y1: 85, z1: -425,
            riftW: 68, slashW: 500, slashH: 106, tilt: -0.05,
            color: [0.30, 1.0, 0.90], color2: [1.0, 1.0, 1.0], hitStar: 108,
            cone: true, coneDur: 0.18, coneLen: 310, coneW: 210, coneDir: [0, 0.10, -1.0],
            hitX: -20, hitY: 98, hitZ: -420, sparks: 125, sparkSpeed: 490, seed: 2482,
          });
          flashLight = [0.38 * Math.exp(-Math.max(0, realT - 24.82) * 5.5), 1.38 * Math.exp(-Math.max(0, realT - 24.82) * 5.5), 1.25 * Math.exp(-Math.max(0, realT - 24.82) * 5.5)];
        } else if (at < 33.43) {
          // 大杭突 + 咏唱白蛇 -> 白蛇绕神特写
          if (at < 29.20) {
            const hopDur = 0.40;
            const hdt = at - 26.57;
            const hopU = U.clamp(hdt / hopDur, 0, 1);
            heroX = U.lerp(-42, -255, burstU(hdt, hopDur, 5.5));
            heroZ = -395;
            heroY = hopU < 1 ? Math.sin(hopU * Math.PI) * 52 : 0;
            heroTex = hopU < 1 ? 'hero_tenchi_2' : (Math.floor(at * 3.0) % 2 === 0 ? 'hero_cast_0' : 'hero_cast_1');
            pushSmokeBurst(sprites, at, 26.97, 0.45, -255, -395, 6, 48, 22, 0.65);

            const castP = U.clamp((at - 27.10) / 2.10, 0, 1);
            if (at >= 27.10) {
              shikiName = '咏唱 · 白蛇'; shikiColor = '#80e8ff';
              shikiCast = { name: '白蛇', progress: castP };
              pushSummonChantFx(sprites, fx3d, extraParticles, at, heroX, heroZ, castP, false);
            }
            const u = (at - 26.57) / 2.63;
            camX = -155; camY = 56; camZ = U.lerp(-180, -222, U.easeOutCubic(u));
            tx = U.lerp(heroX, -75, 0.42); ty = 88; tz = -520; fov = 56;

            const stakes = [
              { t: 27.35, x: 145,  dx: -55, z: -545, h: 215, w: 86 },
              { t: 27.58, x: -18,  dx: -42, z: -475, h: 228, w: 96 },
              { t: 27.82, x: -148, dx: -38, z: -395, h: 205, w: 104 },
            ];
            for (let k = 0; k < stakes.length; k++) {
              const sk = stakes[k];
              if (at >= sk.t - 0.24 && at < sk.t) {
                const wu = (at - (sk.t - 0.24)) / 0.24;
                fx3d.push({ type: 'ring', x: sk.x, y: 6, z: sk.z, radius: 34 + wu * 62, param: at * 6, color: [0.88, 0.36, 1.0], alpha: 0.88, emissive: 1.4 });
              }
              const sdt = realT - sk.t;
              if (sdt >= 0 && sdt < 0.58) {
                const su = burstU(sdt, 0.08, 8.5);
                const sA = 1 - U.smoothstep(0.30, 0.58, sdt);
                fx3d.push({ type: 'spear', x0: sk.x, y0: -18, z0: sk.z, x1: sk.x + sk.dx * su, y1: -18 + sk.h * su, z1: sk.z + 28 * su, width: sk.w, param: 3.1 + k * 2.1, color: [0.78, 0.42, 0.98], alpha: sA, emissive: 1.25 });
                fx3d.push({ type: 'shock', x: sk.x, y: 8, z: sk.z, radius: 38 + burstU(sdt, 0.22, 6.5) * 145, param: 0, color: [0.85, 0.65, 1.0], alpha: sA * 0.90, emissive: 1.35 });
                pushSmokeBurst(sprites, at, sk.t, 0.55, sk.x, sk.z, 5, 48, 36, 0.68, [0.78, 0.66, 0.88]);
                pushSparkBurst(extraParticles, realT, sk.t, 0.42, sk.x, 22, sk.z, 42, 340, [0.95, 0.82, 0.55], [0.85, 0.65, 1.0], sk.t * 100 + k);
              }
            }
          } else {
            shikiName = '式神 · 白蛇'; shikiColor = '#80e8ff';
            heroX = -255; heroZ = -395; heroY = 0; heroTex = 'hero_cast_blue_1';
            const prog = burstU(at - 29.20, 0.65, 6.0);
            let squeeze = 0;
            for (const ct of [30.30, 31.05, 31.80]) {
              if (realT >= ct && realT < ct + 0.35) {
                squeeze = Math.max(squeeze, Math.sin(((realT - ct) / 0.35) * Math.PI));
              }
            }
            if (at < 30.05) {
              camX = -245; camY = 58; camZ = -195;
              tx = -110; ty = 104; tz = -590; fov = 56;
            } else {
              const cu = (at - 30.05) / 3.38;
              camX = -24; camY = U.lerp(122, 168, U.easeOutCubic(cu)); camZ = U.lerp(-275, -345, U.easeInOutCubic(cu));
              tx = deityX * 0.5; ty = U.lerp(195, 228, cu); tz = deityZ; fov = U.lerp(54, 44, cu);
            }
            const rBase = 178 - squeeze * 54;
            for (let k = 0; k < 2; k++) {
              fx3d.push({
                type: 'helix', x: deityX, y0: 35, y1: 395, z: deityZ,
                r0: rBase + k * 14, r1: rBase * 0.72 + k * 12, rzScale: 1.08,
                turns: 3.6, segs: 92, progress: prog,
                width: 24 + squeeze * 10, widthEnd: 12, phase: k * Math.PI, spin: 4.8 + squeeze * 5.0,
                mode: 0, color: [0.58, 0.94, 1.0], alpha: 0.95, emissive: 1.15 + squeeze * 0.85,
              });
            }
            const sTex = squeeze > 0.25 ? 'shiki_snake_3' : (Math.floor(at * 2.4) % 2 === 0 ? 'shiki_snake_0' : 'shiki_snake_1');
            sprites.push({
              tex: sTex, x: -162 + Math.sin(at * 2.2) * 18, y: 155 + Math.sin(at * 2.8) * 16, z: -565,
              w: 175, h: 175, billboard: true, alpha: 0.98,
              tint: [0.95, 1.04, 1.12], rimAmt: 0.72, rimColor: [0.45, 0.95, 1.0], emissive: 0.34 + squeeze * 0.38,
            });
            for (const ct of [30.30, 31.05, 31.80]) {
              pushSparkBurst(extraParticles, realT, ct, 0.42, deityX, 210, deityZ + 65, 44, 300, [0.55, 0.96, 1.0], [1.0, 0.95, 1.0], ct * 13);
            }
            flashLight = [0.24 * squeeze, 0.78 * squeeze, 1.10 * squeeze];
          }
        } else if (at < 40.29) {
          // ★★★★ V12.0 图1精修：天炎球大幅拉远侧后高角跟拍 1.20s！看清整颗天炎陨石、熔岩彗尾与正下方巨神全貌！★★★★
          shikiName = '式神 · 白蛇'; shikiColor = '#80e8ff';
          if (at < 34.80) {
            const u = (at - 33.43) / 1.37;
            heroX = -110; heroZ = -410; heroY = 0;
            heroTex = u < 0.42 ? 'hero_cast_red_0' : 'hero_cast_red_1';
            camX = -48; camY = U.lerp(36, 50, u); camZ = -242;
            tx = -96; ty = U.lerp(56, 132, U.easeInQuad(u)); tz = -425; fov = U.lerp(50, 44, u);
            exposure = U.lerp(1.10, 0.88, u);
            fx3d.push({ type: 'ring', x: heroX, y: 6, z: heroZ, radius: U.lerp(88, 42, u), param: at * 3.8, color: [1.0, 0.36, 0.10], alpha: 0.88, emissive: 1.30 });
            fx3d.push({ type: 'orb', x: -24, y: 710, z: -415, radius: 56 + u * 44, param: at * 5.0, color: [1.0, 0.34, 0.06], alpha: u * 0.92, emissive: 1.55 });
            pushContinuousSparks(extraParticles, at, heroX, 34, heroZ, 24, 52, 115, [1.0, 0.46, 0.12], [1.0, 0.90, 0.42], 3343);
            flashLight = [0.95 * u, 0.32 * u, 0.08 * u];
          } else if (at < 36.00) {
            // ★ V6.0 防穿门墙修正：火球起点 z=-415，camZ 严格封顶在 <= 112（离 z=+165 入口高墙留足 53 尺净空，零穿墙！）
            const rawU = (at - 34.80) / 1.20;
            const diveU = U.easeInQuad(rawU);
            showHero = false;
            const mx = U.lerp(135, 0, diveU);
            const my = U.lerp(680, 215, diveU);
            const mz = U.lerp(-415, -675, diveU);
            camX = mx - 185;
            camY = Math.min(820, my + U.lerp(118, 102, diveU));
            camZ = Math.min(112, mz + U.lerp(510, 445, diveU));
            tx = U.lerp(mx - 15, 0, 0.42);
            ty = U.lerp(my - 36, 222, diveU);
            tz = U.lerp(mz - 60, -700, diveU);
            fov = U.lerp(60, 64, diveU); roll = 0.020 * diveU;
            const mTex = 'fx_meteor_' + (Math.floor(at * 14) % 3);
            sprites.push({
              tex: mTex, x: mx, y: my - 56, z: mz + 14, w: 185 + diveU * 55, h: 185 + diveU * 55,
              rotZ: 0.08,
              billboard: true, alpha: 0.98, tint: [1.18, 0.88, 0.56], rimAmt: 0.88, rimColor: [1.0, 0.55, 0.12], emissive: 0.70,
            });
            fx3d.push({ type: 'orb', x: mx, y: my, z: mz, radius: 58 + diveU * 38, param: at * 6.0, color: [1.0, 0.34, 0.08], alpha: 0.90, emissive: 1.48 });
            fx3d.push({
              type: 'helix', x0: mx + 105, y0: my + 245, z0: mz + 125, x1: mx, y1: my, z1: mz,
              r0: 14, r1: 72, turns: 2.8, segs: 52, progress: 1.0, width: 30, widthEnd: 12, spin: 10.2,
              mode: 2, color: [1.0, 0.52, 0.12], alpha: 0.94, emissive: 1.40,
            });
            pushContinuousSparks(extraParticles, at, mx + 32, my + 58, mz + 30, 38, 95, 140, [1.0, 0.52, 0.12], [1.0, 0.94, 0.45], 3480);
            flashLight = [1.22, 0.48, 0.14];
          } else {
            // ★ V4.0 大面积四连核爆大幅拉远全景展现整座暗殿烈焰翻腾！
            heroX = -110; heroZ = -410; heroY = 0; heroTex = 'hero_idle_' + (Math.floor(at * 4.5) % 6);
            if (at < 38.65) {
              const bu = (at - 36.00) / 2.65;
              camX = -32; camY = U.lerp(148, 180, U.easeOutCubic(bu)); camZ = U.lerp(-115, -38, U.easeOutCubic(bu));
              tx = deityX * 0.35; ty = 225; tz = -700; fov = U.lerp(62, 56, U.easeOutCubic(bu));
            } else {
              camX = -165; camY = 58; camZ = -210;
              tx = -55; ty = 112; tz = -610; fov = 54;
            }
            const booms = [
              { t: 36.00, x: -75, y: 205, rad: 155, dur: 0.52 },
              { t: 36.08, x: 85,  y: 235, rad: 185, dur: 0.58 },
              { t: 36.18, x: -40, y: 170, rad: 225, dur: 0.70 },
              { t: 36.30, x: 0,   y: 220, rad: 325, dur: 1.30 },
            ];
            for (let b = 0; b < booms.length; b++) {
              const bm = booms[b];
              const bdt = realT - bm.t;
              if (bdt >= 0 && bdt < bm.dur) {
                const bu = bdt / bm.dur;
                const bA = 1 - bu * bu;
                fx3d.push({ type: 'orb', x: bm.x + deityX * 0.5, y: bm.y, z: -660 + b * 4, radius: 52 + burstU(bdt, bm.dur * 0.45, 7.0) * bm.rad, param: bdt * 7 + b * 2, color: [1.0, 0.32, 0.06], alpha: bA * 0.68, emissive: 0.72 + 0.65 * Math.exp(-bdt / 0.08) });
                if (b === 3) {
                  const ff = playRangeOnce('fx_fireball_', 0, 6, bu);
                  sprites.push({ tex: ff, x: deityX, y: 40, z: -640, w: 340, h: 400, billboard: true, additive: true, writeDepth: false, alpha: bA * 0.78, tint: [1.18, 0.52, 0.14], emissive: 0.58 });
                  fx3d.push({ type: 'cone', x0: deityX, y0: 220, z0: -670, x1: deityX, y1: 245, z1: -980, width: 290 * (0.6 + 0.5 * bu), param: bu, color: [1.0, 0.46, 0.10], alpha: bA * 0.72, emissive: 1.05 * (1 - bu * 0.4) });
                  fx3d.push({ type: 'shock', x: deityX, y: 12, z: -675, radius: 75 + burstU(bdt, 0.55, 6.5) * 440, param: 0, color: [1.0, 0.48, 0.10], alpha: bA * 0.84, emissive: 1.15 });
                }
                pushSparkBurst(extraParticles, realT, bm.t, 0.90, bm.x, bm.y, -670, 56 + b * 22, 430 + b * 35, [1.0, 0.52, 0.12], [1.0, 0.92, 0.45], 3600 + b * 31);
              }
            }
            const flDecay = Math.exp(-Math.max(0, realT - 36.30) * 3.4);
            flashLight = [1.65 * flDecay, 0.68 * flDecay, 0.18 * flDecay];
          }
        } else {
          // ★★★★ V12.0 图2精修：40.29 - 48.00s 狛犬·卫兽之护咆 + 45.00s起压低居中艰难抵抗特写（美铃全身含刀与狛犬稳居黄金中心！）★★★★
          heroX = 55; heroZ = -345; heroY = 0;
          const summoned = at >= 42.20;
          const resistPhase = at >= 45.00;
          const resistU = resistPhase ? U.clamp((at - 45.00) / 3.00, 0, 1) : 0;
          shikiName = summoned ? '式神 · 狛犬' : '咏唱 · 狛犬';
          shikiColor = '#ffe066';
          if (!summoned) {
            const cp = U.clamp((at - 40.29) / 1.91, 0, 1);
            shikiCast = { name: '狛犬', progress: cp };
            pushSummonChantFx(sprites, fx3d, extraParticles, at, heroX, heroZ, cp, true);
          }
          if (!summoned) {
            heroTex = Math.floor(at * 3.0) % 2 === 0 ? 'hero_cast_0' : 'hero_cast_1';
          } else if (!resistPhase) {
            heroTex = 'hero_guard_blue_2';
          } else {
            heroTex = Math.floor(at * 16) % 2 === 0 ? 'hero_guard_blue_1' : 'hero_guard_blue_2';
            heroSX = 1.08 + resistU * 0.06;
            heroSY = 0.93 - resistU * 0.05;
            heroRotZ = -0.10 - resistU * 0.06 + Math.sin(at * 42) * 0.025;
          }

          if (!summoned) {
            const u0 = (at - 40.29) / 1.91;
            camX = 165; camY = 64; camZ = U.lerp(-185, -205, u0);
            tx = 25; ty = 112; tz = -580; fov = 56;
          } else if (!resistPhase) {
            const u1 = (at - 42.20) / 2.80;
            camX = 152; camY = 58; camZ = U.lerp(-235, -182, U.easeOutCubic(u1));
            tx = 24; ty = 98; tz = -525; fov = U.lerp(60, 54, u1);
          } else {
            // ★ 图2核心精修：机位与视点全面下压至 camY=40/ty=36，让咬牙横刀的美铃完整全身（含神刀天姬！）与狛犬稳居中下部黄金位，绝不切底！
            camX = 116; camY = U.lerp(42, 38, resistU); camZ = U.lerp(-205, -225, U.easeInOutCubic(resistU));
            tx = 42; ty = 36; tz = -385;
            fov = U.lerp(52, 46, U.easeInQuad(resistU));
            vignette = U.lerp(0.46, 0.72, resistU);
          }

          const chargeU = U.clamp((at - 40.29) / 0.91, 0, 1);
          const pulseScale = 0.84 + 0.24 * Math.abs(Math.sin(chargeU * Math.PI * 3.0));
          fx3d.push({ type: 'orb', x: 0, y: 205, z: -670, radius: (at < 41.20 ? 74 * pulseScale : 94 + resistU * 26), param: at * 4.8, color: [0.90, 0.72, 0.96], alpha: 0.90, emissive: 1.25 + resistU * 0.4 });
          if (at >= 41.20) {
            const beamProg = burstU(at - 41.20, 0.28, 7.2);
            const stopZ = !summoned ? U.lerp(-665, -355, beamProg) : (resistPhase ? U.lerp(-445, -385, U.easeInQuad(resistU)) : -448);
            const beamW = 44 + resistU * 24;
            // 抬高冲击交锋点至 y=92，让上方清晰展现声波顶炮、不遮挡下方美铃与狛犬脸部！
            const clashY = resistPhase ? 92 : 76;
            fx3d.push({ type: 'beam', x0: 0, y0: 205, z0: -670, x1: 48, y1: clashY, z1: stopZ, width: beamW, color: [0.86, 0.52, 0.92], alpha: 0.72, emissive: 0.72 + resistU * 0.22 });
            fx3d.push({
              type: 'helix', x0: 0, y0: 205, z0: -670, x1: 48, y1: clashY, z1: stopZ,
              r0: 32, r1: 44 + resistU * 14, turns: 4.4, segs: 68, progress: beamProg, width: 16 + resistU * 4, widthEnd: 10, spin: 10.5,
              mode: 3, blend: 'alpha', color: [0.88, 0.56, 0.92], alpha: 0.74, emissive: 0.62,
            });
            if (summoned) {
              fx3d.push({ type: 'star', x: 48, y: clashY + 6, z: stopZ + 6, radius: 34 + Math.sin(at * 32) * 8 + resistU * 16, param: at * 7, color: [1.0, 0.84, 0.38], alpha: 0.72, emissive: 0.82 });
            }
          }
          if (summoned) {
            const rdt = at - 42.20;
            const ku = burstU(rdt, 0.28, 7.2);
            const kTex = rdt < 0.28 ? playRangeOnce('shiki_koma_', 0, 2, rdt / 0.28) : 'shiki_koma_2';
            const kJitX = resistPhase ? Math.sin(at * 50) * (3 + resistU * 4) : (rdt < 0.6 ? Math.sin(at * 44) * 4 : 0);
            sprites.push({
              tex: kTex, x: 48 + kJitX, y: 0, z: -392, w: 124, h: 110,
              billboard: true, alpha: 0.99, tint: [1.06, 1.00, 0.86], rimAmt: 0.78, rimColor: [1.0, 0.82, 0.22], emissive: 0.22,
            });
            for (let rw = 0; rw < 3; rw++) {
              const period = 0.68;
              const phase = ((rdt + rw * (period / 3)) % period) / period;
              const fadeW = Math.sin(phase * Math.PI) * (resistPhase ? (0.42 - resistU * 0.10) : 0.62);
              const rz = U.lerp(-405, -575, U.easeOutCubic(phase));
              const ry = U.lerp(86, 154, phase);
              const rx = U.lerp(48, 20, phase);
              fx3d.push({
                type: 'ring', x: rx, y: ry, z: rz,
                radius: 24 + U.easeOutExpo(phase) * 162,
                tiltX: Math.PI * 0.46, tiltZ: 0.08 * (rw - 1),
                param: at * 6.5 + rw * 2.1, color: [1.0, 0.70, 0.14], alpha: fadeW, emissive: 0.72,
              });
              fx3d.push({
                type: 'shock', x: rx, y: ry, z: rz + 4,
                radius: 30 + U.easeOutExpo(phase) * 176,
                tiltX: Math.PI * 0.46, tiltZ: 0,
                param: phase, color: [1.0, 0.80, 0.22], alpha: fadeW * 0.36, emissive: 0.66,
              });
            }
            fx3d.push({
              type: 'cone', x0: 48, y0: 84, z0: -396, x1: 26, y1: 138, z1: resistPhase ? -490 : -585,
              width: resistPhase ? 132 : 175, param: (at * 4.8) % 1.0,
              color: [1.0, 0.64, 0.10], alpha: resistPhase ? 0.26 : 0.40, emissive: 0.68,
            });
            if (rdt < 2.2) {
              const rp = (rdt * 2.6) % 1.0;
              sprites.push({
                tex: 'fx_roar', x: 48, y: 42 + rp * 22, z: -412 - rp * 55,
                w: 105 + rp * 95, h: 112 + rp * 100,
                billboard: true, additive: true, writeDepth: false,
                alpha: (1 - rp) * 0.46, tint: [1.08, 0.78, 0.22], emissive: 0.44,
              });
            }
            if (rdt < 0.75) {
              const su = rdt / 0.75;
              fx3d.push({ type: 'shock', x: 55, y: 8, z: -385, radius: 48 + burstU(rdt, 0.45, 7.0) * 340, param: 0, color: [1.0, 0.76, 0.18], alpha: (1 - su) * 0.68, emissive: 0.82 });
            }
            for (let p = 0; p < 7; p++) {
              const ang = (p / 7) * Math.PI * 2 + at * 0.52;
              const px = 55 + Math.cos(ang) * 106;
              const pz = -355 + Math.sin(ang) * 86;
              const flicker = resistPhase ? (0.55 + 0.45 * Math.sin(at * (28 + p * 7))) : 1.0;
              // 降低前景金柱透光雾度，让中心美铃与狛犬清晰立体、彻底消除白黄眩光洗脸！
              const frontFade = pz > -340 ? 0.34 : 0.52;
              fx3d.push({ type: 'pillar', x: px, y: 0, z: pz, width: 26 * (resistPhase ? (0.82 + 0.18 * flicker) : 1), height: 240 * ku, param: p * 1.9, blend: 'alpha', color: [1.0, 0.72, 0.14], alpha: frontFade * flicker, emissive: 0.52 });
            }
            if (resistPhase) {
              const arcA = 0.55 + 0.45 * Math.sin(at * 38);
              fx3d.push({ type: 'bolt', x0: 15, y0: 25, z0: -415, x1: 95, y1: 165, z1: -390, width: 20 + resistU * 22, param: Math.floor(at * 18) * 1.7, color: [1.0, 0.62, 0.96], alpha: arcA * (0.4 + resistU * 0.6), emissive: 1.25 });
              fx3d.push({ type: 'bolt', x0: 105, y0: 18, z0: -405, x1: 12, y1: 155, z1: -418, width: 16 + resistU * 20, param: Math.floor(at * 21) * 2.3, color: [1.0, 0.80, 0.22], alpha: arcA * (0.4 + resistU * 0.6), emissive: 1.20 });
            }
            fx3d.push({ type: 'ring', x: 55, y: 12, z: -355, radius: 116 * ku, param: at * 3.0, color: [1.0, 0.80, 0.22], alpha: 0.80, emissive: 1.00 });
            pushContinuousSparks(extraParticles, at, 48, 92, -412, resistPhase ? 44 : 32, 85, 96, [1.0, 0.80, 0.22], [0.96, 0.56, 1.0], 4220);
            flashLight = [0.64, 0.48, 0.14];
          }
        }
      }

      // =========================================================================
      // S17 (48.00 - 68.57s): 【图3无粉倒地+沉浸台词】 -> 京都和室回想 -> 圣石咏唱 -> 【图4参照图5宏伟远景无金轮金乌降临！】
      // =========================================================================
      else if (at < 68.57) {
        if (at < 52.29) {
          const dt = at - 48.00;
          const flyU = U.clamp(dt / 0.65, 0, 1);
          heroX = U.lerp(55, -85, U.easeOutCubic(flyU)); heroZ = U.lerp(-345, -225, U.easeOutCubic(flyU));
          heroY = dt < 0.65 ? Math.sin(flyU * Math.PI) * 94 : 0;
          heroTex = dt < 0.65 ? 'hero_dmg2' : 'hero_kneel_0'; // 严禁粉色战败帧！
          heroRotZ = dt < 0.65 ? -flyU * 0.78 : 0;
          if (dt < 0.65) {
            camX = 110; camY = 62; camZ = -145;
            tx = heroX; ty = 42 + heroY * 0.72; tz = heroZ; fov = 56;
          } else {
            const du = U.clamp((dt - 0.65) / 3.2, 0, 1);
            camX = -22; camY = U.lerp(44, 32, U.easeOutCubic(du)); camZ = U.lerp(-65, -110, U.easeOutCubic(du));
            tx = heroX; ty = 32; tz = heroZ; fov = U.lerp(52, 44, du);
          }
          vignette = 0.66;
          if (dt < 0.42) {
            const ba = 1 - dt / 0.42;
            fx3d.push({ type: 'bolt', x0: 35, y0: 0, z0: -355, x1: -10, y1: 680, z1: -395, width: 78, param: 7.1, color: [0.85, 0.32, 1.0], alpha: ba, emissive: 1.8 });
            fx3d.push({ type: 'bolt', x0: 85, y0: 0, z0: -345, x1: 120, y1: 680, z1: -385, width: 72, param: 2.4, color: [0.95, 0.38, 1.0], alpha: ba, emissive: 1.8 });
            fx3d.push({ type: 'shards', x: 55, y: 110, z: -355, radius: 110 + burstU(dt, 0.35, 6.5) * 235, param: dt / 0.42, color: [1.0, 0.84, 0.28], alpha: ba, emissive: 1.5 });
            flash = Math.max(flash, ba * 0.46); flashColor = [0.96, 0.78, 1.0];
          }
          if (dt >= 0.62) pushSmokeBurst(sprites, at, 48.65, 1.1, -85, -225, 10, 74, 34, 0.78);
          if (at > 51.45) softDissolve = { alpha: U.smoothstep(51.45, 52.29, at), color: [248, 232, 198] };
        } else if (at < 61.71) {
          // 京都领主宅邸和室回想 (9.42s 从容情感蓄积)
          sceneMode = 'kyoto';
          uiAlpha = 0.0;
          showHero = false;
          const u = (at - 52.29) / 9.42;
          camX = -6; camY = 52; camZ = U.lerp(-112, -162, U.easeInOutSine(u));
          tx = -2; ty = 56; tz = -330; fov = 38;
          vignette = 0.36; exposure = 1.14; fogPink = 0; volFogPink = 0; fogDensity = 0.0002;
          memoryFrame = { alpha: 0.90, tint: 'rgba(255, 224, 168, 0.28)' };
          sceneTag = { zh: '京都 · 领主宅邸和室（回想）', en: 'KYOTO — LORD RENKA\'S RESIDENCE', accent: '#ffcf78', alpha: U.window(at, 52.8, 61.0, 0.4, 0.5) };
          sprites.push({ tex: 'renka_down_1', x: 42, y: 0, z: -315, w: 68, h: 94, billboard: true, alpha: 0.98, tint: [1.08, 1.00, 0.90], rimAmt: 0.45, rimColor: [1.0, 0.82, 0.45] });
          sprites.push({ tex: 'hero_up_1', x: -48, y: 0, z: -275, w: 66, h: 92, billboard: true, alpha: 0.98, tint: [1.04, 0.98, 0.90], rimAmt: 0.40, rimColor: [1.0, 0.80, 0.45] });
          const giftU = U.clamp((at - 54.0) / 4.2, 0, 1);
          const gx = U.lerp(40, -38, U.easeInOutCubic(giftU));
          const gz = U.lerp(-312, -280, U.easeInOutCubic(giftU));
          fx3d.push({ type: 'orb', x: gx, y: 54 + Math.sin(at * 2.5) * 3.5, z: gz, radius: 18 + Math.sin(at * 4) * 2.5, param: at * 2.6, color: [1.0, 0.82, 0.30], alpha: 0.95, emissive: 1.55 });
          fx3d.push({ type: 'ring', x: gx, y: 54, z: gz, radius: 34, tiltX: 0.65, tiltZ: 0.32, param: at * 2.4, color: [1.0, 0.88, 0.42], alpha: 0.85, emissive: 1.35 });
          if (at < 53.10) softDissolve = { alpha: 1 - U.smoothstep(52.29, 53.10, at), color: [248, 232, 198] };
          if (at > 60.95) softDissolve = { alpha: U.smoothstep(60.95, 61.71, at), color: [255, 224, 152] };
        } else {
          // ★★★★ V12.0 图4参照图5宏伟全景精修：61.71 - 63.80s 圣石咏唱 -> 63.80 - 68.57s 宏伟拉远全景降临（无金轮！无底影！四层纵深！）★★★★
          const summoned = at >= 63.80;
          shikiName = summoned ? '至高式神 · 金乌' : '圣石咏唱 · 金乌';
          shikiColor = '#ffe066';
          if (!summoned) {
            const u = (at - 61.71) / 2.09;
            heroX = -82; heroZ = -265; heroY = 0;
            heroTex = Math.floor(at * 3.0) % 2 === 0 ? 'hero_cast_0' : 'hero_cast_1';
            shikiCast = { name: '金乌', progress: U.clamp(u, 0, 1) };
            camX = -48; camY = U.lerp(42, 54, u); camZ = U.lerp(-105, -148, U.easeOutCubic(u));
            tx = heroX; ty = 48; tz = heroZ; fov = U.lerp(48, 40, u);
            fx3d.push({ type: 'orb', x: heroX + 8, y: 58, z: heroZ - 14, radius: 14 + u * 20, param: at * 5, color: [1.0, 0.84, 0.28], alpha: 0.96, emissive: 1.75 });
            pushSummonChantFx(sprites, fx3d, extraParticles, at, heroX, heroZ, u, true);
            if (at < 62.30) softDissolve = { alpha: 1 - U.smoothstep(61.71, 62.30, at), color: [255, 224, 152] };
          } else {
            // ★ 参照图5宏伟中远景全景构图（精确几何投影防裁边！）：
            // 左下完整立着仰望召唤的美铃 (-108, 0, -395)、正中深处巍峨巨神 (0, 10, -740)、右上方黄金区完整舒展无影无金轮金乌 (128, 205, -600)！
            const dtK = at - 63.80;
            const pU = U.clamp(dtK / 4.77, 0, 1);
            const riseU = burstU(dtK, 1.55, 4.4);
            heroX = -108; heroZ = -395; heroY = 0;
            heroTex = 'hero_cast_blue_1';
            const kx = U.lerp(56, 128, riseU);
            const ky = dtK < 1.70 ? U.lerp(115, 208, riseU) : (208 + Math.sin((dtK - 1.70) * 3.4) * 8);
            const kz = U.lerp(-555, -600, riseU);

            camX = 0;
            camY = U.lerp(82, 88, U.easeOutCubic(pU));
            camZ = U.lerp(10, -45, U.easeInOutCubic(pU));
            tx = 0; ty = U.lerp(205, 214, U.easeOutCubic(pU)); tz = -740;
            fov = 58;

            const kTex = dtK < 1.35 ? 'shiki_kinu_2' : ('shiki_kinu_' + (Math.floor(at * 4.5) % 2));
            sprites.push({
              tex: kTex, x: kx, y: ky, z: kz, w: 225, h: 194,
              billboard: true, alpha: 0.99, tint: [1.18, 1.08, 0.84], rimAmt: 0.94, rimColor: [1.0, 0.86, 0.28], emissive: 0.62,
            });
            // 仅在最初 1.8s 留一道圣金通天光柱劈开紫暗迷雾与地上冲击金波（绝对不带大金轮！金轮严格留给紧接的破邪日轮攻击！）
            if (dtK < 1.80) {
              const ba = 1 - dtK / 1.80;
              fx3d.push({ type: 'beam', x0: kx, y0: 0, z0: kz, x1: kx, y1: 720, z1: kz, width: 105 * ba, color: [1.0, 0.84, 0.28], alpha: ba * 0.68, emissive: 1.40 });
              fx3d.push({ type: 'shock', x: kx, y: 12, z: kz, radius: 55 + burstU(dtK, 0.85, 6.0) * 410, param: 0, color: [1.0, 0.84, 0.26], alpha: ba * 0.82, emissive: 1.30 });
            }
            pushContinuousSparks(extraParticles, at, kx, ky + 62, kz, 40, 155, 118, [1.0, 0.84, 0.26], [1.0, 0.54, 0.14], 6380);
            flashLight = [1.05, 0.72, 0.20];
          }
        }
      }

      // =========================================================================
      // S18 (68.57 - 106.29s): 破邪日轮 -> 清雾广角 -> 双印×现影×协同 -> 雷暴拔刀紫电 -> 不加速原版41刀焰剑仙舞！
      // =========================================================================
      else if (at < 106.29) {
        shikiName = '至高式神 · 金乌'; shikiColor = '#ffe066';
        if (at < 72.86) {
          // 破邪救君的日轮：此时才正式亮出大太阳金轮轰爆！
          heroX = -115; heroZ = -345; heroY = 0; heroTex = 'hero_cast_blue_1';
          const hitDt = realT - 69.25;
          if (at < 71.30) {
            const u = (at - 68.57) / 2.73;
            // ★ V4.0 破邪日轮大幅拉远全景展现整殿太阳金轮！
            camX = 56; camY = U.lerp(198, 170, U.easeOutCubic(u)); camZ = U.lerp(-62, -116, U.easeOutCubic(u));
            tx = deityX * 0.35; ty = 240; tz = -680; fov = U.lerp(60, 64, U.clamp(hitDt / 0.45, 0, 1));
          } else {
            const hu = (at - 71.30) / 1.56;
            camX = -155; camY = 54; camZ = U.lerp(-195, -225, hu); tx = heroX; ty = 56; tz = heroZ; fov = 46;
            sprites.push({ tex: 'fx_heal_spark', x: heroX, y: 46 + (at - 71.30) * 28, z: heroZ + 12, w: 72, h: 72, billboard: true, additive: true, writeDepth: false, alpha: 0.92, tint: [1.0, 0.94, 0.52], emissive: 0.85 });
          }
          const sunRad = hitDt < 0 ? U.lerp(72, 175, U.clamp((at - 68.57) / 0.68, 0, 1)) : (175 + burstU(hitDt, 0.50, 6.5) * 145);
          const sunA = hitDt < 0 ? 0.94 : (1 - U.smoothstep(0.75, 2.05, hitDt));
          if (sunA > 0.01) {
            fx3d.push({ type: 'sun', x: deityX * 0.6, y: 282, z: -640, radius: sunRad, param: at * 3.4, color: [1.0, 0.56, 0.10], alpha: sunA * 0.78, emissive: 1.02 });
          }
          if (hitDt >= 0 && hitDt < 1.35) {
            solarBurst = { alpha: (1 - hitDt / 1.35) * 0.48, progress: hitDt / 1.35 };
            fx3d.push({ type: 'shock', x: deityX, y: 12, z: -660, radius: 95 + burstU(hitDt, 0.70, 6.5) * 460, param: 0, color: [1.0, 0.78, 0.22], alpha: (1 - hitDt / 1.35), emissive: 1.35 });
            pushSparkBurst(extraParticles, realT, 69.25, 1.25, deityX, 235, -660, 125, 450, [1.0, 0.80, 0.22], [1.0, 0.95, 0.78], 6925);
          }
          sprites.push({ tex: 'shiki_kinu_' + (Math.floor(at * 4.5) % 2), x: 145, y: 310, z: -545, w: 185, h: 160, billboard: true, alpha: 0.98, tint: [1.14, 1.04, 0.82], rimAmt: 0.82, rimColor: [1.0, 0.85, 0.28], emissive: 0.50 });
          flashLight = [1.00, 0.68, 0.18];
        } else if (at < 76.29) {
          // 淫气祛除大广角拉远
          heroX = 18; heroZ = -370; heroY = 0;
          heroTex = keyTimeline([[0.0, 'hero_purify_0'], [0.26, 'hero_purify_1'], [0.50, 'hero_purify_2'], [0.69, 'hero_purify_4'], [1.05, 'hero_purify_5']], at - 72.86);
          if (at < 73.55) {
            const pu = (at - 72.86) / 0.69;
            camX = 18; camY = 52; camZ = U.lerp(-185, -228, U.easeInQuad(pu));
            tx = 18; ty = 58; tz = -420; fov = U.lerp(50, 44, pu);
          } else {
            const cu = U.clamp((at - 73.55) / 2.20, 0, 1);
            camX = 18; camY = U.lerp(52, 82, U.easeOutCubic(cu)); camZ = U.lerp(-228, -115, U.easeOutCubic(cu));
            tx = 18; ty = 78; tz = -520; fov = U.lerp(52, 66, U.easeOutCubic(cu));
          }
          if (realT >= 73.55) {
            const cdt = realT - 73.55;
            const cu = burstU(cdt, 0.55, 6.5);
            fogClear = [18, 60, -370, cu * 1500];
            pushSakugaSlash(fx3d, extraParticles, realT, 73.55, {
              dur: 0.24, sweepDur: 0.045, tailLag: 0.022,
              x0: -340, y0: 66, z0: -380, x1: 380, y1: 66, z1: -380,
              riftW: 48, slashW: 560, slashH: 72, tilt: 0.0,
              color: [0.20, 0.92, 1.0], color2: [0.95, 1.0, 1.0], hitStar: 88, sparks: 115, sparkSpeed: 430, seed: 7355,
            });
            fx3d.push({ type: 'shock', x: 18, y: 12, z: -370, radius: 60 + cu * 480, param: 0, color: [0.34, 0.96, 1.0], alpha: (1 - cu) * 0.90, emissive: 1.50 });
            flashLight = [0.40 * (1 - cu), 1.40 * (1 - cu), 1.80 * (1 - cu)];
          }
        } else if (at < 82.29) {
          // 硬化/豪气/现影 + 双影×2四连协同
          if (at < 78.85) {
            heroX = 28; heroZ = -370; heroY = 0;
            const pullOut = U.smoothstep(77.70, 78.60, at);
            camX = U.lerp(28, -22, pullOut); camY = 52; camZ = U.lerp(-235, -182, pullOut);
            tx = U.lerp(28, -22, pullOut); ty = 52; tz = -375; fov = U.lerp(44, 52, pullOut);
            if (at < 77.05) {
              const bu = (at - 76.29) / 0.76;
              heroTex = bu < 0.45 ? 'hero_cast_green_0' : 'hero_cast_green_1';
              const sc = 26 + burstU(at - 76.29, 0.30, 6.5) * 28;
              sprites.push({
                tex: 'fx_buff_armor', x: heroX, y: 26 + bu * 16, z: heroZ + 14, w: sc, h: sc, rotZ: bu * 0.78,
                billboard: true, additive: true, writeDepth: false, alpha: Math.sin(bu * Math.PI) * 0.96, tint: [0.60, 1.15, 0.82], emissive: 0.75,
              });
              fx3d.push({ type: 'shock', x: heroX, y: 8, z: heroZ, radius: 18 + burstU(at - 76.29, 0.45, 6.0) * 95, param: 0, color: [0.22, 0.98, 0.60], alpha: (1 - bu) * 0.85, emissive: 1.25 });
              pushContinuousSparks(extraParticles, at, heroX, 34, heroZ, 26, 52, 85, [0.24, 0.98, 0.60], [0.85, 1.0, 0.92], 7629);
            } else if (at < 77.75) {
              const bu = (at - 77.05) / 0.70;
              heroTex = bu < 0.45 ? 'hero_cast_red_0' : 'hero_cast_red_1';
              const sc = 26 + burstU(at - 77.05, 0.30, 6.5) * 30;
              sprites.push({
                tex: 'fx_buff_power', x: heroX, y: 26 + bu * 16, z: heroZ + 14, w: sc, h: sc, rotZ: -bu * 0.78,
                billboard: true, additive: true, writeDepth: false, alpha: Math.sin(bu * Math.PI) * 0.96, tint: [1.18, 0.52, 0.58], emissive: 0.80,
              });
              fx3d.push({ type: 'shock', x: heroX, y: 8, z: heroZ, radius: 18 + burstU(at - 77.05, 0.45, 6.0) * 102, param: 0, color: [1.0, 0.24, 0.34], alpha: (1 - bu) * 0.85, emissive: 1.25 });
              pushDualBuffAura(extraParticles, fx3d, at, heroX, heroY, heroZ, 0.75);
            } else {
              const su = U.clamp((at - 77.75) / 0.65, 0, 1);
              heroTex = 'hero_tenchi_1';
              pushDualBuffAura(extraParticles, fx3d, at, heroX, heroY, heroZ, 1.0);
              const sTex = su < 0.98 ? playRangeOnce('hero_shadow_', 1, 10, su) : 'hero_shadow_10';
              sprites.push({
                tex: sTex, x: U.lerp(28, -82, burstU(at - 77.75, 0.50, 6.0)), y: 0, z: -375, w: heroW, h: heroH,
                billboard: true, alpha: 0.94, tint: [0.58, 0.96, 1.20], rimAmt: 0.88, rimColor: [0.36, 0.92, 1.0], emissive: 0.44,
              });
            }
          } else {
            const u = (at - 78.85) / 3.44;
            const dashU = burstU(at - 78.85, 0.45, 7.2);
            const secondWave = at >= 79.75;
            const w2U = secondWave ? burstU(at - 79.75, 0.22, 7.5) : 0;

            heroX = !secondWave ? U.lerp(28, 132, dashU) : U.lerp(132, -96, w2U);
            heroZ = U.lerp(-370, -535, dashU);
            heroY = at < 80.35 ? Math.sin(U.clamp((at - 78.85) / 1.50, 0, 1) * Math.PI) * 64 : 0;
            heroTex = at < 79.30 ? 'hero_tenchi_2' : (at < 79.84 ? 'hero_atk_blue_3' : keyTimeline([[0.0, 'hero_atk_blue_5'], [0.32, 'hero_atk_blue_6']], at - 79.84));
            heroFlipX = secondWave;

            const shX = !secondWave ? U.lerp(-82, -132, dashU) : U.lerp(-132, 96, w2U);
            const shTex = at < 79.44 ? 'hero_tenchi_2' : (at < 79.96 ? 'hero_atk_blue_3' : keyTimeline([[0.0, 'hero_atk_blue_5'], [0.32, 'hero_atk_blue_6']], at - 79.96));
            sprites.push({
              tex: shTex, x: shX, y: heroY, z: heroZ - 4, w: heroW, h: heroH, flipX: !secondWave,
              billboard: true, alpha: 0.90, tint: [0.58, 0.94, 1.22], rimAmt: 0.88, rimColor: [0.42, 0.96, 1.0], emissive: 0.46,
            });
            pushDualBuffAura(extraParticles, fx3d, at, heroX, heroY, heroZ, 0.90);

            camX = 0; camY = U.lerp(56, 72, U.easeOutCubic(u)); camZ = U.lerp(-195, -268, U.easeOutCubic(u));
            tx = deityX * 0.25; ty = 114; tz = -625; fov = 58;
            pushSakugaSlash(fx3d, extraParticles, realT, 79.35, { dur: 0.17, sweepDur: 0.038, tailLag: 0.018, x0: 245, y0: 285, z0: -645, x1: -215, y1: 115, z1: -668, riftW: 52, slashW: 390, slashH: 82, tilt: 0.36, color: [0.20, 0.92, 1.0], hitStar: 82, sparks: 60, sparkSpeed: 420, seed: 7935 });
            pushSakugaSlash(fx3d, extraParticles, realT, 79.48, { dur: 0.17, sweepDur: 0.038, tailLag: 0.018, x0: -245, y0: 285, z0: -645, x1: 215, y1: 115, z1: -668, riftW: 52, slashW: 390, slashH: 82, tilt: -0.36, color: [0.58, 0.56, 1.0], hitStar: 86, sparks: 68, sparkSpeed: 430, seed: 7948 });
            pushSakugaSlash(fx3d, extraParticles, realT, 79.88, { dur: 0.18, sweepDur: 0.040, tailLag: 0.020, x0: -255, y0: 120, z0: -645, x1: 235, y1: 300, z1: -670, riftW: 56, slashW: 425, slashH: 88, tilt: 0.38, color: [0.24, 0.96, 1.0], hitStar: 92, sparks: 72, sparkSpeed: 440, seed: 7988 });
            pushSakugaSlash(fx3d, extraParticles, realT, 80.00, { dur: 0.22, sweepDur: 0.042, tailLag: 0.022, x0: 255, y0: 120, z0: -645, x1: -235, y1: 300, z1: -670, riftW: 62, slashW: 455, slashH: 96, tilt: -0.38, color: [0.68, 0.50, 1.0], hitStar: 100, cone: true, coneDur: 0.18, coneLen: 265, coneW: 170, hitX: 0, hitY: 198, hitZ: -665, sparks: 95, sparkSpeed: 460, seed: 8000 });
          }
        } else if (at < 89.14) {
          // 从容窒息雷暴拔刀紫电 (82.29 - 89.14s)
          if (at < 84.56) {
            const u = (at - 82.29) / 2.27;
            const tight = U.clamp((at - 83.75) / 0.81, 0, 1);
            heroX = 76; heroZ = -540; heroY = 0; heroTex = 'hero_iaido_pose';
            heroSX = 1.06 + tight * 0.16; heroSY = 0.94 - tight * 0.14;
            sprites.push({
              tex: 'hero_iaido_pose', x: -76, y: 0, z: -540, w: heroW * heroSX, h: heroH * heroSY, flipX: true,
              billboard: true, alpha: 0.92, tint: [0.76, 0.58, 1.18], rimAmt: 0.92, rimColor: [0.86, 0.36, 1.0], emissive: 0.50,
            });
            camX = 0; camY = U.lerp(56, 44, u); camZ = U.lerp(-275, -352, U.easeInQuad(u));
            tx = 0; ty = 44; tz = -550; fov = U.lerp(54, 38, U.easeInQuad(u));
            vignette = U.lerp(0.44, 0.80, tight); exposure = U.lerp(1.10, 0.74, tight);
            fx3d.push({ type: 'star', x: 74, y: 34, z: -530, radius: 12 + tight * 52, param: at * 9.5, color: [0.88, 0.38, 1.0], alpha: 0.40 + tight * 0.60, emissive: 1.75 });
            fx3d.push({ type: 'star', x: -74, y: 34, z: -530, radius: 12 + tight * 52, param: -at * 9.5, color: [0.88, 0.38, 1.0], alpha: 0.40 + tight * 0.60, emissive: 1.75 });
            if (tight > 0.35) {
              fx3d.push({ type: 'bolt', x0: -78, y0: 36, z0: -535, x1: 78, y1: 36, z1: -535, width: 16 + tight * 18, param: Math.floor(at * 24) * 1.9, color: [0.88, 0.44, 1.0], alpha: tight * 0.90, emissive: 1.85 });
            }
          } else if (at < 84.625) {
            const bdt = at - 84.56;
            showHero = false;
            camX = 0; camY = 125; camZ = -340; tx = 0; ty = 195; tz = -740; fov = 48;
            iaidoFlash = { alpha: 1.0, splitAlpha: 0.98, boltAlpha: 1.0, swipe: burstU(bdt, 0.045, 9.0) };
            fx3d.push({ type: 'bolt', x0: -380, y0: 210, z0: -610, x1: 380, y1: 195, z1: -620, width: 88, param: 84.5, color: [0.90, 0.45, 1.0], alpha: 1.0, emissive: 2.0 });
            flashLight = [1.55, 0.46, 2.25];
          } else if (at < 85.18) {
            // 0.555s 从容窒息死寂滞后 -> 85.10s 纳刀咔哒星闪 -> 85.18s 炸裂！
            const sdt = at - 84.625;
            heroX = -188; heroZ = -540; heroY = 0;
            heroTex = at < 85.05 ? 'hero_atk_blue_5' : 'hero_atk_blue_6';
            heroFlipX = true;
            sprites.push({
              tex: heroTex, x: 188, y: 0, z: -540, w: heroW, h: heroH,
              billboard: true, alpha: 0.92, tint: [0.76, 0.56, 1.2], rimAmt: 0.90, rimColor: [0.86, 0.36, 1.0], emissive: 0.48,
            });
            camX = 0; camY = 58; camZ = -225; tx = 0; ty = 112; tz = -650; fov = U.lerp(56, 51, sdt / 0.555);
            vignette = 0.68; exposure = 0.90;
            fx3d.push({ type: 'rift', x0: -395, y0: 205, z0: -645, x1: 395, y1: 205, z1: -645, width: 14, sweep: [0, 1], color: [0.88, 0.36, 1.0], alpha: 0.92, emissive: 1.50, param: 84.6 });
            fx3d.push({ type: 'bolt', x0: -360, y0: 205, z0: -640, x1: 360, y1: 205, z1: -640, width: 16, param: Math.floor(at * 30) * 2.1, color: [0.94, 0.72, 1.0], alpha: 0.78, emissive: 1.75 });
            if (at >= 85.04 && at < 85.18) {
              const cu = (at - 85.04) / 0.14;
              const cs = Math.sin(cu * Math.PI);
              fx3d.push({ type: 'star', x: -182, y: 34, z: -530, radius: 44 * cs, param: cu * 2.2, color: [1.0, 0.94, 1.0], alpha: cs, emissive: 1.95 });
              fx3d.push({ type: 'star', x: 182,  y: 34, z: -530, radius: 44 * cs, param: -cu * 2.2, color: [1.0, 0.94, 1.0], alpha: cs, emissive: 1.95 });
            }
          } else {
            const dt = at - 85.18;
            const u = dt / 3.96;
            heroX = -188; heroZ = -540; heroY = 0; heroTex = 'hero_atk_blue_6'; heroFlipX = true;
            sprites.push({
              tex: 'hero_atk_blue_6', x: 188, y: 0, z: -540, w: heroW, h: heroH,
              billboard: true, alpha: 0.90, tint: [0.74, 0.56, 1.18], rimAmt: 0.86, rimColor: [0.84, 0.36, 1.0], emissive: 0.46,
            });
            camX = 0; camY = U.lerp(64, 72, U.easeOutCubic(u)); camZ = U.lerp(-235, -162, U.easeOutCubic(u));
            tx = deityX * 0.25; ty = 132; tz = -650; fov = U.lerp(66, 56, U.easeOutCubic(u));
            const rdt = realT - 85.18;
            const fsU = U.clamp(rdt / 0.65, 0, 1);
            fogSlash = [U.lerp(-450, -1180, burstU(rdt, 0.52, 6.8)), 340 * burstU(rdt, 0.52, 6.8), 1.55 * (1 - fsU * 0.68), 1 - U.smoothstep(0.55, 1.25, rdt)];

            if (rdt >= 0 && rdt < 0.85) {
              const ba = Math.pow(1 - rdt / 0.85, 1.35);
              const lightningDefs = [
                { x0: -180, y0: 0, z0: -655, x1: -240, y1: 720, z1: -690, w: 92, col: [0.86, 0.34, 1.0] },
                { x0: 180,  y0: 0, z0: -655, x1: 240,  y1: 720, z1: -690, w: 92, col: [0.86, 0.34, 1.0] },
                { x0: 0,    y0: 0, z0: -660, x1: 22,   y1: 740, z1: -680, w: 112,col: [0.96, 0.78, 1.0] },
                { x0: -380, y0: 390, z0: -635, x1: 380, y1: 50, z1: -675, w: 72, col: [0.62, 0.82, 1.0] },
                { x0: 380,  y0: 390, z0: -635, x1: -380, y1: 50, z1: -675, w: 72, col: [0.88, 0.36, 1.0] },
                { x0: -430, y0: 205, z0: -638, x1: 430, y1: 205, z1: -648, w: 84, col: [1.0, 0.92, 1.0] },
              ];
              for (let li = 0; li < lightningDefs.length; li++) {
                const L = lightningDefs[li];
                const jitter = Math.floor(realT * 26) * 1.3 + li * 4.7;
                fx3d.push({
                  type: 'bolt', x0: L.x0, y0: L.y0, z0: L.z0, x1: L.x1, y1: L.y1, z1: L.z1,
                  width: L.w * (0.45 + 0.55 * ba), param: jitter,
                  color: L.col, alpha: ba * 0.98, emissive: 1.35 + 1.25 * Math.exp(-rdt / 0.12),
                });
              }
              const shR = burstU(rdt, 0.42, 6.8);
              fx3d.push({ type: 'shock', x: deityX, y: 12,  z: -665, radius: 85 + shR * 560, param: 0, color: [0.84, 0.36, 1.0], alpha: ba * 0.95, emissive: 1.65 });
              fx3d.push({ type: 'shock', x: deityX, y: 205, z: -655, radius: 75 + shR * 480, tiltX: 0.12, tiltZ: 0.05, param: 0, color: [0.58, 0.90, 1.0], alpha: ba * 0.92, emissive: 1.70 });
              sprites.push({
                tex: 'fx_iaido_bolt', x: deityX, y: 155, z: -632, w: 460 + shR * 120, h: 360 + shR * 90,
                billboard: true, additive: true, writeDepth: false,
                alpha: ba * 0.88, tint: [1.08, 0.72, 1.25], emissive: 0.95,
              });
            }
            pushSakugaSlash(fx3d, extraParticles, realT, 85.18, {
              dur: 0.36, sweepDur: 0.044, tailLag: 0.024,
              x0: -455, y0: 235, z0: -638, x1: 455, y1: 175, z1: -662,
              riftW: 96, slashW: 760, slashH: 146, tilt: -0.07,
              color: [0.84, 0.28, 1.0], color2: [1.0, 0.98, 1.0], hitStar: 152,
              cone: true, coneDur: 0.26, coneLen: 440, coneW: 295, coneDir: [0, 0.06, -1.0],
              hitX: deityX, hitY: 205, hitZ: -670, sparks: 220, sparkDur: 0.85, sparkSpeed: 580, seed: 8518,
            });
            pushSakugaSlash(fx3d, extraParticles, realT, 85.205, {
              dur: 0.30, sweepDur: 0.040, tailLag: 0.022,
              x0: -380, y0: 365, z0: -636, x1: 380, y1: 68, z1: -665,
              riftW: 72, slashW: 600, slashH: 110, tilt: -0.38,
              color: [0.56, 0.88, 1.0], color2: [1.0, 1.0, 1.0], seed: 8520,
            });
            pushSakugaSlash(fx3d, extraParticles, realT, 85.23, {
              dur: 0.30, sweepDur: 0.040, tailLag: 0.022,
              x0: 380, y0: 365, z0: -636, x1: -380, y1: 68, z1: -665,
              riftW: 72, slashW: 600, slashH: 110, tilt: 0.38,
              color: [0.92, 0.38, 1.0], color2: [1.0, 1.0, 1.0], seed: 8523,
            });
            flashLight = [1.55 * Math.exp(-Math.max(0, rdt) * 3.8), 0.54 * Math.exp(-Math.max(0, rdt) * 3.8), 2.25 * Math.exp(-Math.max(0, rdt) * 3.8)];
          }
        } else if (at < 91.20) {
          // 双影燃焰蓄势 (2.06s)
          const u = (at - 89.14) / 2.06;
          heroLightColor = [1.0, 0.56, 0.16];
          heroX = -46; heroZ = -552; heroY = 0;
          heroTex = keyTimeline([[0.0, 'hero_enbu_0'], [0.75, 'hero_enbu_1'], [1.50, 'hero_enbu_2']], at - 89.14);
          heroSX = 1.0 + U.clamp((u - 0.65) / 0.35, 0, 1) * 0.20;
          heroSY = 1.0 - U.clamp((u - 0.65) / 0.35, 0, 1) * 0.16;
          sprites.push({
            tex: heroTex, x: 46, y: 0, z: -552, w: heroW * heroSX, h: heroH * heroSY, flipX: true,
            billboard: true, alpha: 0.90, tint: [0.62, 0.92, 1.22], rimAmt: 0.90, rimColor: [0.42, 0.96, 1.0], emissive: 0.48,
          });
          camX = 0; camY = 52; camZ = U.lerp(-225, -310, U.easeInOutCubic(u));
          tx = 0; ty = 74; tz = -575; fov = U.lerp(54, 44, U.easeInQuad(u));
          pushContinuousSparks(extraParticles, at, 0, 32, -552, 30, 82, 108, [1.0, 0.46, 0.10], [0.40, 0.95, 1.0], 8914);
          flashLight = [0.65 * u, 0.26 * u, 0.08 * u];
        } else {
          // 不加速原版 41 刀焰剑仙舞 (91.20 - 106.29s)
          heroLightColor = [1.0, 0.56, 0.16];
          if (at < 91.50) {
            const ju = burstU(at - 91.20, 0.30, 6.5);
            heroX = -46; heroZ = -552; heroY = ju * 125;
            heroTex = 'hero_enbu_2'; heroSX = 0.84; heroSY = 1.24;
            heroSilhouette = U.smoothstep(0.14, 0.28, at - 91.20) * 0.85;
            sprites.push({
              tex: 'hero_enbu_2', x: 46, y: ju * 125, z: -552, w: heroW * 0.84, h: heroH * 1.24, flipX: true,
              silhouette: heroSilhouette, billboard: true, alpha: 0.88, tint: [0.60, 0.92, 1.22], rimAmt: 0.88, rimColor: [0.42, 0.96, 1.0], emissive: 0.50,
            });
            camX = 0; camY = 58 + ju * 46; camZ = -270; tx = 0; ty = 140; tz = -620; fov = U.lerp(44, 60, ju);
            pushSparkBurst(extraParticles, realT, 91.20, 0.35, 0, 18, -552, 54, 350, [1.0, 0.48, 0.12], [0.42, 0.96, 1.0], 9120);
          } else if (at < 96.65) {
            const u = (at - 91.50) / 5.15;
            let activeIdx = 0;
            for (let i = 0; i < ENBU_WAVES.length; i++) {
              if (at >= ENBU_WAVES[i].t) activeIdx = i;
            }
            const curW = ENBU_WAVES[activeIdx];
            const sdt = at - curW.t;
            const inSlash = sdt <= curW.active;
            const csu = burstU(sdt, curW.active, 8.5);
            const mainD = ENBU_DIRS[curW.dirs[0]];

            heroX = U.lerp(mainD.x0, mainD.x1, csu);
            heroY = Math.max(0, U.lerp(mainD.y0, mainD.y1, csu) - 34);
            heroZ = U.lerp(mainD.z0, mainD.z1, csu);
            heroW = 92; heroH = 78;
            if (!inSlash) { heroSilhouette = 0.82; heroSX = 1.26; heroSY = 0.80; }
            else { heroSX = csu < 0.35 ? 1.22 : 1.0; heroSY = csu < 0.35 ? 0.85 : 1.0; }

            const pickEnbuTex = (pose, dtLocal) => {
              if (pose === 'L') return keyTimeline([[0.0, 'hero_enbu_7'], [0.05, 'hero_enbu_9'], [0.11, 'hero_enbu_11']], dtLocal);
              if (pose === 'B') return keyTimeline([[0.0, 'hero_enbu_13'], [0.05, 'hero_enbu_15'], [0.11, 'hero_enbu_16']], dtLocal);
              if (pose === 'U') return 'hero_enbu_17';
              return keyTimeline([[0.0, 'hero_enbu_3'], [0.06, 'hero_enbu_5']], dtLocal);
            };
            heroTex = pickEnbuTex(mainD.pose, sdt);

            for (let di = 1; di < curW.dirs.length; di++) {
              const sd = ENBU_DIRS[curW.dirs[di]];
              const shDt = Math.max(0, sdt - di * 0.016);
              const shU = burstU(shDt, curW.active, 8.5);
              const isCyanShadow = di === 1;
              sprites.push({
                tex: pickEnbuTex(sd.pose, shDt),
                x: U.lerp(sd.x0, sd.x1, shU),
                y: Math.max(0, U.lerp(sd.y0, sd.y1, shU) - 34),
                z: sd.z0 - di * 8,
                w: heroW, h: heroH, flipX: sd.pose === 'B', billboard: true,
                alpha: inSlash ? 0.92 : 0.45,
                tint: isCyanShadow ? [0.62, 0.92, 1.24] : [1.20, 0.72, 0.42],
                rimAmt: 0.94, rimColor: isCyanShadow ? [0.40, 0.96, 1.0] : [1.0, 0.56, 0.14],
                emissive: 0.56,
              });
            }

            if (curW.stage === 1) {
              camX = -95; camY = 98 + heroY * 0.18; camZ = -245;
              tx = heroX * 0.22; ty = 152; tz = -635; fov = 56;
            } else if (curW.stage === 2) {
              camX = 72; camY = 112; camZ = -215;
              tx = 0; ty = 168; tz = -640; fov = 60;
            } else if (curW.stage === 3) {
              camX = 0; camY = 84; camZ = -195;
              tx = 0; ty = 186; tz = -645; fov = 64;
            } else {
              const l4u = U.clamp((at - 94.92) / 1.73, 0, 1);
              camX = 0; camY = 122; camZ = U.lerp(-180, -225, l4u);
              tx = deityX * 0.25; ty = 192; tz = -650; fov = U.lerp(66, 62, l4u);
            }
            bloomAmt = 0.45;

            for (let i = 0; i < ENBU_WAVES.length; i++) {
              const wv = ENBU_WAVES[i];
              const rdt = realT - wv.t;
              if (rdt < 0 || rdt > wv.dur + 0.06) continue;
              if (i === activeIdx && sdt <= wv.active) {
                pushAfterimages(sprites, heroTex, 3, (gu) => [
                  U.lerp(mainD.x0, mainD.x1, gu),
                  Math.max(0, U.lerp(mainD.y0, mainD.y1, gu) - 34),
                  U.lerp(mainD.z0, mainD.z1, gu),
                ], csu, 0.14, heroW, heroH, false, 0, [1.0, 0.52, 0.14], 0.48);
              }
              for (let di = 0; di < wv.dirs.length; di++) {
                const d = ENBU_DIRS[wv.dirs[di]];
                const jitterY = ((i * 37 + di * 19) % 52) - 26;
                const jitterX = ((i * 29 + di * 23) % 44) - 22;
                const col = di === 1 ? [0.34, 0.90, 1.0] : (di === 2 ? [1.0, 0.74, 0.16] : [1.0, 0.36, 0.06]);
                pushSakugaSlash(fx3d, extraParticles, realT, wv.t + di * 0.012, {
                  dur: wv.dur, sweepDur: 0.036, tailLag: 0.018,
                  x0: d.x0 + jitterX, y0: d.y0 + jitterY, z0: d.z0 - 45 - di * 4,
                  x1: d.x1 + jitterX, y1: d.y1 + jitterY, z1: d.z1 - 45 - di * 4,
                  riftW: d.w * (di === 0 ? 1.0 : 0.86), slashW: d.slashW * (di === 0 ? 1.0 : 0.90), slashH: 60,
                  tilt: Math.atan2(d.y1 - d.y0, d.x1 - d.x0),
                  color: col, color2: [1.0, 0.98, 0.84], hitStar: (di === 0 && wv.boom) ? 74 : 0,
                  sparks: di === 0 ? 28 : 10, sparkDur: 0.24, sparkSpeed: 400, seed: 9150 + i * 31 + di * 13,
                });
              }
              if (wv.boom && rdt < 0.22) {
                const bu = rdt / 0.22;
                fx3d.push({
                  type: 'orb', x: deityX * 0.4 + ((i % 3) - 1) * 65, y: 185 + ((i % 2) * 55 - 25), z: -655,
                  radius: 40 + burstU(rdt, 0.14, 7.0) * (76 + wv.stage * 14), param: i * 4.1,
                  color: [1.0, 0.36, 0.06], alpha: (1 - bu * bu) * 0.72, emissive: 0.98 + 0.75 * (1 - bu),
                });
              }
            }
            flashLight = [1.05 + 0.65 * u, 0.36 + 0.24 * u, 0.10];
          } else if (at < 98.00) {
            // 高空静寂红眼星闪 (1.35s 极致呼吸蓄力)
            const u = (at - 96.65) / 1.35;
            heroX = 0; heroY = 365; heroZ = -565;
            heroTex = 'hero_enbu_18';
            heroW = 104; heroH = 88;
            heroSX = 1.0 + u * 0.14; heroSY = 1.0 - u * 0.12;
            showHero = u >= 0.16;
            camX = 0; camY = 368; camZ = U.lerp(-275, -352, U.easeOutCubic(u));
            tx = 0; ty = 408; tz = -565; fov = U.lerp(52, 38, U.easeInQuad(u));
            vignette = 0.78; exposure = 0.82;
            if (at >= 97.35 && at < 97.96) {
              const stu = (at - 97.35) / 0.61;
              const starScale = stu < 0.36 ? burstU(at - 97.35, 0.18, 7.5) : (1 - U.easeInQuad((stu - 0.36) / 0.64));
              sprites.push({
                tex: 'fx_enbu_star', x: 52, y: 398, z: -545, w: 92 + starScale * 88, h: 92 + starScale * 88,
                rotZ: stu * 0.65, billboard: true, additive: true, writeDepth: false,
                alpha: starScale * 0.96, tint: [1.18, 0.90, 0.42], emissive: 1.0,
              });
              fx3d.push({ type: 'star', x: 52, y: 432, z: -548, radius: 14 + starScale * 64, param: stu * Math.PI * 0.82, color: [1.0, 0.68, 0.16], alpha: starScale * 0.96, emissive: 1.45 });
              fx3d.push({ type: 'ring', x: 0, y: 395, z: -575, radius: 56 + stu * 124, tiltX: 1.54, tiltZ: 0, param: at * 5.6, color: [1.0, 0.46, 0.12], alpha: (1 - stu) * 0.76, emissive: 1.25 });
              flashLight = [0.88 * starScale, 0.50 * starScale, 0.16 * starScale];
            }
          } else if (at < 100.20) {
            // 第41刀灭世终结大斜斩！
            const dt = at - 98.00;
            const dropU = burstU(dt, 0.068, 8.8);
            const brakeU = burstU(Math.max(0, dt - 0.068), 0.18, 7.2);
            const setU = U.clamp((dt - 0.068) / 1.95, 0, 1);
            heroX = U.lerp(-115, 108, dropU) + brakeU * 14;
            heroY = U.lerp(365, 0, dropU);
            heroZ = U.lerp(-565, -520, dropU);
            heroTex = keyTimeline([[0.0, 'hero_enbu_5'], [0.28, 'hero_atk_blue_6']], dt);
            heroSX = dt < 0.08 ? 1.26 : 1.0; heroSY = dt < 0.08 ? 0.78 : 1.0;
            heroRotZ = U.lerp(0.36, 0.0, U.clamp(dt / 0.25, 0, 1));
            camX = 115; camY = U.lerp(122, 60, U.easeOutCubic(setU));
            camZ = U.lerp(-235, -182, U.easeOutCubic(setU));
            tx = U.lerp(heroX, deityX * 0.35, 0.48); ty = Math.max(72, heroY * 0.58 + 52); tz = -645;
            fov = U.lerp(68, 56, U.easeOutCubic(setU)); roll = U.lerp(-0.07, 0, setU);

            const rdt = realT - 98.00;
            const fsU = U.clamp(rdt / 0.72, 0, 1);
            fogSlash = [U.lerp(-400, -1220, burstU(rdt, 0.55, 7.0)), 360 * burstU(rdt, 0.55, 7.0), 1.55 * (1 - fsU * 0.65), 1 - U.smoothstep(0.60, 1.30, rdt)];
            pushSakugaSlash(fx3d, extraParticles, realT, 98.00, {
              dur: 0.34, sweepDur: 0.048, tailLag: 0.026,
              x0: -380, y0: 475, z0: -632, x1: 380, y1: 16, z1: -675,
              riftW: 94, slashW: 720, slashH: 148, tilt: -0.62,
              color: [1.0, 0.40, 0.06], color2: [1.0, 0.98, 0.78], hitStar: 144,
              cone: true, coneDur: 0.24, coneLen: 410, coneW: 265, coneDir: [0.18, -0.10, -1.0],
              hitX: deityX, hitY: 220, hitZ: -675, sparks: 195, sparkDur: 1.05, sparkSpeed: 570, seed: 9800,
            });
            if (rdt >= 0 && rdt < 0.60) {
              const bu = rdt / 0.60;
              fx3d.push({ type: 'orb', x: deityX, y: 220, z: -690, radius: 74 + burstU(rdt, 0.30, 7.0) * 165, param: rdt * 8, color: [1.0, 0.34, 0.06], alpha: (1 - bu * bu) * 0.64, emissive: 0.98 + 0.95 * (1 - bu) });
              fx3d.push({ type: 'shock', x: deityX, y: 12, z: -675, radius: 95 + burstU(rdt, 0.40, 6.8) * 535, param: 0, color: [1.0, 0.54, 0.12], alpha: (1 - bu), emissive: 1.40 });
            }
            pushSmokeBurst(sprites, at, 98.07, 1.2, 122, -520, 12, 108, 46, 0.86);
            flashLight = [1.60 * Math.exp(-Math.max(0, rdt) * 3.6), 0.68 * Math.exp(-Math.max(0, rdt) * 3.6), 0.18 * Math.exp(-Math.max(0, rdt) * 3.6)];
          } else {
            // 余烬冷却喘息 (6.09s)
            const u = (at - 100.20) / 6.09;
            const hopBack = U.clamp((at - 100.20) / 0.60, 0, 1);
            heroX = U.lerp(122, 108, U.easeOutCubic(hopBack));
            heroZ = U.lerp(-520, -405, U.easeOutCubic(hopBack));
            heroY = hopBack < 1 ? Math.sin(hopBack * Math.PI) * 58 : 0;
            heroTex = hopBack < 1 ? 'hero_tenchi_2' : 'hero_guard_blue_1';
            pushSmokeBurst(sprites, at, 100.80, 0.55, 108, -405, 7, 52, 24, 0.72);
            camX = 128; camY = 58; camZ = U.lerp(-182, -222, U.easeInOutCubic(u));
            tx = U.lerp(heroX, 0, 0.52); ty = U.lerp(118, 158, u); tz = -650; fov = U.lerp(56, 50, u);
            deityTremble = Math.max(deityTremble, u * 12);
            deityLight = U.lerp(2.4, 3.6, u);
            vignette = U.lerp(0.44, 0.64, u);
            pushContinuousSparks(extraParticles, at, 0, 40, -640, 26, 280, 120, [1.0, 0.42, 0.12], [1.0, 0.82, 0.35], 10020);
            flashLight = [0.62 * u, 0.08 * u, 0.22 * u];
          }
        }
      }

      // =========================================================================
      // S19 (106.29 - 133.71s): 二阶段双翼仰拍 -> 苍蓝潮津波×POV2 -> 无粉落地×3段从容起身 -> 仙界桃×灵命光
      // =========================================================================
      else if (at < 133.71) {
        shikiName = '至高式神 · 金乌'; shikiColor = '#ffe066';
        if (at < 111.43) {
          heroX = 108; heroZ = -405; heroY = 0; heroTex = 'hero_guard_blue_2';
          if (at < 109.40) {
            const cu = (at - 106.29) / 3.11;
            camX = 0; camY = U.lerp(112, 185, U.easeOutCubic(cu)); camZ = U.lerp(-385, -215, U.easeOutCubic(cu));
            tx = 0; ty = U.lerp(195, 245, cu); tz = -740; fov = U.lerp(48, 66, U.easeOutExpo(U.clamp((at - 106.80) / 1.5, 0, 1)));
          } else {
            camX = 148; camY = 64; camZ = -165;
            tx = U.lerp(heroX, 0, 0.56); ty = 152; tz = -665; fov = 62;
          }
          deityTremble = Math.max(deityTremble, 18 * (1 - ((at - 106.29) / 5.14) * 0.4));
          deityLight = 3.7;
          if (at >= 106.80) {
            const bdt = at - 106.80;
            for (let k = 0; k < 4; k++) {
              const bx = (k - 1.5) * 210;
              if (bdt < 2.2) {
                fx3d.push({ type: 'bolt', x0: bx, y0: 0, z0: -720, x1: bx * 1.15, y1: 720, z1: -760, width: 68, param: k * 4.3 + 1.2, color: [1.0, 0.16, 0.42], alpha: (1 - bdt / 2.2) * 0.90, emissive: 1.85 });
              }
            }
            fx3d.push({ type: 'shock', x: 0, y: 14, z: -740, radius: 110 + U.easeOutExpo(U.clamp(bdt / 1.6, 0, 1)) * 430, param: 0, color: [1.0, 0.18, 0.44], alpha: Math.max(0, 1 - bdt / 1.6), emissive: 1.5 });
          }
          flashLight = [1.35, 0.14, 0.34];
        } else if (at < 117.05) {
          // 5 层真 3D 苍蓝潮津波（严控波宽 <= 1060 居于朱红大柱 ±560 内，彻底防穿柱！）
          const u = (at - 111.43) / 5.62;
          heroX = 95; heroZ = -345; heroY = 0; heroTex = 'hero_guard_blue_2';
          camX = 162; camY = U.lerp(72, 54, u); camZ = U.lerp(-160, -138, u);
          tx = U.lerp(heroX, 0, 0.50); ty = U.lerp(132, 162, u); tz = -595; fov = 62;
          for (let w = 0; w < 5; w++) {
            const wt = 111.43 + w * 0.46;
            if (at < wt) continue;
            const wu = U.clamp((at - wt) / 4.2, 0, 1);
            const wz = U.lerp(-890, -370, U.easeInQuad(wu));
            fx3d.push({
              type: 'wave', x: (w % 2 ? 16 : -16), y: 0, z: wz,
              w: 980 + w * 18, h: 300 + w * 44 + wu * 90, param: w * 2.7,
              color: w % 2 === 0 ? [0.14, 0.56, 0.92] : [0.24, 0.72, 1.0], alpha: 0.92, emissive: 0.68,
            });
          }
          flashLight = [0.18, 0.58, 0.94];
        } else if (at < 119.14) {
          // POV-2 浪底仰望苍蓝巨壁
          showHero = false;
          const pu = (at - 117.05) / 2.09;
          camX = 65 + Math.sin(at * 9) * 3; camY = 38; camZ = -295;
          tx = 0; ty = 210 + pu * 65; tz = -520; fov = 68; roll = Math.sin(at * 7) * 0.025;
          heroPov = { alpha: 1.0, mode: 'tsunami', progress: pu, speedLines: 0.45 };
          for (let w = 0; w < 3; w++) {
            const wz = U.lerp(-520, -335, pu) - w * 50;
            fx3d.push({ type: 'wave', x: 0, y: 0, z: wz, w: 1060, h: 420 + w * 52, param: w * 3.4, color: [0.18, 0.68, 0.98], alpha: 0.94, emissive: 0.78 });
          }
          flashLight = [0.22, 0.66, 1.02];
        } else if (at < 124.20) {
          // 撞飞无粉落地 (hero_kneel_0) + 2.35s 从容 3 阶段艰难起身！
          const dt = at - 119.14;
          const flyU = U.clamp(dt / 0.92, 0, 1);
          heroX = U.lerp(95, 195, U.easeOutCubic(flyU));
          heroZ = U.lerp(-345, -285, U.easeOutCubic(flyU));
          if (at < 120.06) {
            heroY = Math.sin(flyU * Math.PI) * 64;
            heroTex = 'hero_dmg2';
            heroRotZ = -flyU * 0.65;
            camX = 195; camY = 64; camZ = -135;
            tx = heroX - 12; ty = 44 + heroY * 0.68; tz = heroZ - 16; fov = 52;
          } else if (at < 121.85) {
            const du = (at - 120.06) / 1.79;
            heroY = 0; heroTex = 'hero_kneel_0'; // 绝不用粉色战败帧！
            camX = 225; camY = U.lerp(42, 30, U.easeOutCubic(du)); camZ = U.lerp(-135, -162, U.easeOutCubic(du));
            tx = heroX - 8; ty = 30; tz = heroZ; fov = 46;
            pushSmokeBurst(sprites, at, 120.06, 1.3, 195, -285, 10, 74, 34, 0.76, [0.72, 0.88, 1.0]);
          } else if (at < 122.65) {
            const gu = (at - 121.85) / 0.80;
            heroY = 0; heroTex = 'hero_kneel_0';
            heroSX = 1.0 - gu * 0.06; heroSY = 1.0 + gu * 0.14;
            heroRotZ = Math.sin(at * 34) * 0.03 * (1 - gu * 0.3) - gu * 0.08;
            camX = 225; camY = U.lerp(30, 36, gu); camZ = -162;
            tx = heroX - 8; ty = U.lerp(30, 38, gu); tz = heroZ; fov = 45;
            pushSmokeBurst(sprites, at, 121.90, 0.55, 195, -285, 5, 36, 16, 0.52);
          } else if (at < 123.45) {
            const gu = (at - 122.65) / 0.80;
            heroY = 0; heroTex = 'hero_dmg';
            heroSX = U.lerp(1.10, 1.0, U.easeOutCubic(gu)); heroSY = U.lerp(0.84, 1.0, U.easeOutCubic(gu));
            heroRotZ = U.lerp(-0.18, -0.04, U.easeOutCubic(gu)) + Math.sin(at * 22) * 0.025 * (1 - gu);
            camX = 225; camY = U.lerp(36, 46, gu); camZ = U.lerp(-162, -152, gu);
            tx = heroX - 10; ty = U.lerp(38, 48, gu); tz = heroZ; fov = 45;
            pushSmokeBurst(sprites, at, 122.70, 0.45, 195, -285, 4, 32, 14, 0.46);
          } else {
            const gu = (at - 123.45) / 0.75;
            heroY = 0; heroTex = gu < 0.55 ? 'hero_guard_blue_0' : 'hero_idle_0';
            heroRotZ = Math.sin(gu * Math.PI * 1.5) * 0.05 * (1 - gu);
            camX = 225; camY = U.lerp(46, 52, gu); camZ = U.lerp(-152, -145, gu);
            tx = heroX - 12; ty = U.lerp(48, 54, gu); tz = heroZ; fov = 46;
          }
        } else {
          // 仙界桃绽辉 -> 灵命光治愈 -> 凌空跃入前阵 (9.51s)
          const u = (at - 124.20) / 9.51;
          if (at < 132.40) {
            heroX = 195; heroZ = -285; heroY = 0;
          } else {
            const hopU = U.clamp((at - 132.40) / 0.72, 0, 1);
            heroX = U.lerp(195, 82, U.easeOutCubic(hopU));
            heroZ = U.lerp(-285, -425, U.easeOutCubic(hopU));
            heroY = hopU < 1 ? Math.sin(hopU * Math.PI) * 68 : 0;
            pushSmokeBurst(sprites, at, 133.12, 0.45, 82, -425, 7, 52, 24, 0.72);
          }
          if (at < 127.00) heroTex = 'hero_useitem';
          else if (at < 131.10) heroTex = (Math.floor(at * 3.5) % 2 === 0 ? 'hero_cast_green_0' : 'hero_cast_green_1');
          else if (at < 132.40) heroTex = 'hero_tenchi_1';
          else heroTex = at < 133.12 ? 'hero_tenchi_2' : 'hero_tenchi_1';

          const jumpFollow = U.smoothstep(132.10, 133.40, at);
          camX = U.lerp(225, 165, jumpFollow); camY = U.lerp(52, 62, jumpFollow); camZ = U.lerp(-145, -205, U.easeInOutCubic(u));
          tx = U.lerp(heroX - 12, U.lerp(heroX, 0, 0.45), jumpFollow);
          ty = U.lerp(56, 78 + heroY * 0.4, jumpFollow);
          tz = U.lerp(heroZ, -620, jumpFollow * 0.55); fov = U.lerp(46, 54, jumpFollow);

          if (at < 125.45) {
            const pu = (at - 124.20) / 1.25;
            sprites.push({
              tex: 'fx_peach', x: heroX - 16, y: 46 + U.easeOutCubic(pu) * 18 + Math.sin(at * 5) * 2.5, z: heroZ + 14,
              w: 28, h: 28, billboard: true, alpha: U.smoothstep(0, 0.22, pu),
              tint: [1.10, 1.02, 1.06], rimAmt: 0.80, rimColor: [1.0, 0.65, 0.85], emissive: 0.48,
            });
            pushContinuousSparks(extraParticles, at, heroX - 16, 56, heroZ + 12, 16, 26, 48, [1.0, 0.68, 0.86], [1.0, 0.94, 0.72], 12420);
          } else if (at < 127.00) {
            const su = (at - 125.45) / 1.55;
            const sf = playRangeOnce('fx_peach_star_', 0, 4, U.clamp(su * 1.15, 0, 1));
            sprites.push({
              tex: sf, x: heroX - 10, y: 60, z: heroZ + 16, w: 68 + su * 28, h: 68 + su * 28,
              billboard: true, additive: true, writeDepth: false, alpha: (1 - su * 0.65) * 0.98, tint: [1.15, 0.95, 0.62], emissive: 1.05,
            });
            sprites.push({
              tex: 'fx_heal_spark', x: heroX, y: 24 + su * 56, z: heroZ + 12, w: 66, h: 66,
              billboard: true, additive: true, writeDepth: false, alpha: Math.sin(su * Math.PI) * 0.95, tint: [0.55, 1.0, 0.85], emissive: 0.90,
            });
            pushContinuousSparks(extraParticles, at, heroX, 32, heroZ, 26, 48, 86, [1.0, 0.86, 0.42], [0.42, 1.0, 0.78], 12545);
          } else if (at < 131.10) {
            const hu = (at - 127.00) / 4.10;
            for (let k = 0; k < 2; k++) {
              fx3d.push({
                type: 'helix', x: heroX, y0: 4, y1: 185, z: heroZ,
                r0: 66, r1: 38, turns: 2.8, segs: 60, progress: 1.0, width: 13, widthEnd: 5,
                phase: k * Math.PI, spin: 4.0, mode: 0, color: k === 0 ? [0.24, 0.96, 0.64] : [0.42, 0.90, 1.0],
                alpha: (1 - hu * 0.72) * 0.88, emissive: 1.15,
              });
            }
            fx3d.push({ type: 'beam', x0: heroX, y0: 0, z0: heroZ, x1: heroX, y1: 290, z1: heroZ, width: 42, color: [0.34, 0.98, 0.72], alpha: (1 - hu) * 0.30, emissive: 0.95 });
            sprites.push({
              tex: 'fx_heal_spark', x: heroX + Math.sin(at * 3) * 14, y: 20 + ((at * 42) % 68), z: heroZ + 14,
              w: 62, h: 62, billboard: true, additive: true, writeDepth: false, alpha: (1 - hu * 0.7) * 0.88, tint: [0.48, 1.0, 0.90], emissive: 0.85,
            });
            flashLight = [0.20 * (1 - hu), 0.82 * (1 - hu), 0.60 * (1 - hu)];
          }
        }
      }

      // =========================================================================
      // S20 (133.71 - 181.71s): 四连斩 -> 金乌高空俯冲 -> 【图6重构：怪物第一人称视角 Boss POV 4波拦截×主角躲避突进】
      //                         -> 【0秒无缝直切天降重劈×双影6连×金乌火流星】 -> 终结大招蓄满待劈！
      // =========================================================================
      else if (at < 181.71) {
        shikiName = '至高式神 · 金乌'; shikiColor = '#ffe066';
        if (at < 137.14) {
          // 133.71 - 137.14s：稳镜四连斩
          const seg = (at - 133.71) / 3.43;
          if (at < 134.15) {
            const u = burstU(at - 133.71, 0.44, 6.2);
            heroX = U.lerp(82, -74, u); heroZ = U.lerp(-425, -545, u); heroY = Math.sin(u * Math.PI) * 52;
            heroTex = 'hero_tenchi_2';
          } else if (at < 134.40) {
            const u = burstU(at - 134.15, 0.22, 7.8);
            heroX = U.lerp(-74, 58, u); heroZ = -545; heroY = 24 + Math.sin(u * Math.PI) * 28;
            heroTex = 'hero_counter_blue_3';
          } else if (at < 134.85) {
            const u = burstU(at - 134.40, 0.35, 7.0);
            heroX = U.lerp(58, -68, u); heroZ = -542; heroY = U.lerp(24, 118, u);
            heroTex = 'hero_counter_blue_5'; heroFlipX = true;
          } else if (at < 135.35) {
            const u = burstU(at - 134.85, 0.42, 6.8);
            heroX = U.lerp(-68, 72, u); heroZ = -538; heroY = U.lerp(118, 152, Math.sin(u * Math.PI * 0.7));
            heroTex = 'hero_enbu_15';
          } else {
            const u = burstU(at - 135.35, 0.22, 8.2);
            heroX = U.lerp(72, -55, u); heroZ = -525; heroY = U.lerp(148, 0, u);
            heroTex = (at - 135.35) < 0.26 ? 'hero_enbu_17' : 'hero_atk_blue_6';
            pushSmokeBurst(sprites, at, 135.57, 0.45, -55, -525, 8, 65, 28, 0.76);
          }
          camX = -118; camY = 62 + heroY * 0.28; camZ = U.lerp(-230, -278, U.easeOutCubic(seg));
          tx = U.lerp(heroX, deityX * 0.35, 0.48); ty = 98 + heroY * 0.40; tz = -640; fov = 58;

          pushSakugaSlash(fx3d, extraParticles, realT, 134.15, { dur: 0.16, sweepDur: 0.036, tailLag: 0.018, x0: 235, y0: 255, z0: -645, x1: -225, y1: 110, z1: -668, riftW: 52, slashW: 400, slashH: 82, tilt: 0.32, color: [0.22, 0.92, 1.0], hitStar: 82, sparks: 68, sparkSpeed: 420, seed: 13415 });
          pushSakugaSlash(fx3d, extraParticles, realT, 134.40, { dur: 0.17, sweepDur: 0.038, tailLag: 0.018, x0: -255, y0: 280, z0: -645, x1: 255, y1: 95, z1: -670, riftW: 58, slashW: 440, slashH: 92, tilt: -0.36, color: [0.36, 0.96, 1.0], hitStar: 92, sparks: 82, sparkSpeed: 440, seed: 13440 });
          pushSakugaSlash(fx3d, extraParticles, realT, 134.85, { dur: 0.19, sweepDur: 0.040, tailLag: 0.020, x0: -185, y0: 55, z0: -645, x1: 215, y1: 365, z1: -670, riftW: 62, slashW: 465, slashH: 98, tilt: 0.65, color: [1.0, 0.56, 0.16], color2: [1.0, 0.98, 0.78], hitStar: 96, sparks: 88, sparkSpeed: 450, seed: 13485 });
          pushSakugaSlash(fx3d, extraParticles, realT, 135.35, { dur: 0.24, sweepDur: 0.042, tailLag: 0.022, x0: 275, y0: 360, z0: -640, x1: -275, y1: 62, z1: -675, riftW: 72, slashW: 520, slashH: 115, tilt: 0.48, color: [1.0, 0.42, 0.10], color2: [1.0, 0.98, 0.78], hitStar: 112, cone: true, coneDur: 0.19, coneLen: 310, coneW: 200, hitX: deityX, hitY: 210, hitZ: -670, sparks: 120, sparkSpeed: 480, seed: 13535 });
        } else if (at < 142.29) {
          // 137.14 - 142.29s：★ V6.0 金乌第一次高空俯冲（严守 camZ <= 110 永不退穿 z=+165 入口高墙！）
          heroX = -55; heroZ = -525; heroY = 0; heroTex = 'hero_cast_red_1';
          const prepU = U.clamp((at - 137.14) / 0.56, 0, 1);
          const diveU = U.easeInQuad(U.clamp((at - 137.70) / 0.90, 0, 1));
          const kx = at < 137.70 ? 118 : U.lerp(118, 0, diveU);
          const ky = at < 137.70 ? U.lerp(428, 476, prepU) : U.lerp(476, 215, diveU);
          const kz = at < 137.70 ? -295 : U.lerp(-295, -675, diveU);
          if (at < 138.60) {
            showHero = false;
            camX = kx - 148; camY = ky + U.lerp(105, 92, diveU); camZ = Math.min(110, kz + U.lerp(400, 365, diveU));
            tx = U.lerp(kx - 20, 0, 0.55); ty = U.lerp(ky - 48, 215, diveU); tz = -720;
            fov = U.lerp(58, 64, diveU); roll = 0.022 * diveU;
          } else {
            const bu = (at - 138.60) / 3.69;
            camX = 0; camY = U.lerp(156, 178, U.easeOutCubic(bu)); camZ = U.lerp(-128, -45, U.easeOutCubic(bu));
            tx = deityX * 0.35; ty = 225; tz = -695; fov = U.lerp(62, 56, bu);
          }
          if (at < 139.20) {
            const kTex = at < 137.70 ? 'shiki_kinu_2' : 'shiki_kinu_3';
            sprites.push({
              tex: kTex, x: kx, y: ky, z: kz, w: 235, h: 200, rotZ: at < 137.70 ? 0 : 0.08,
              billboard: true, alpha: 1 - U.smoothstep(138.68, 139.20, at), tint: [1.20, 1.06, 0.72], rimAmt: 0.92, rimColor: [1.0, 0.72, 0.18], emissive: 0.76,
            });
            if (at >= 137.70) {
              pushTrailRibbon(fx3d, (s) => [U.lerp(118, 0, s), U.lerp(476, 215, s) + 52, U.lerp(-295, -675, s)], diveU, 0.46, 26, 54, 8, 0, 2, [1.0, 0.62, 0.14], 0.94, 1.55);
            }
          }
          pushSakugaSlash(fx3d, extraParticles, realT, 138.60, {
            dur: 0.28, sweepDur: 0.045, tailLag: 0.024, x0: -320, y0: 415, z0: -638, x1: 320, y1: 115, z1: -680,
            riftW: 84, slashW: 600, slashH: 138, tilt: -0.46, color: [1.0, 0.64, 0.14], color2: [1.0, 0.98, 0.82], hitStar: 128,
            cone: true, coneDur: 0.22, coneLen: 370, coneW: 240, hitX: deityX, hitY: 225, hitZ: -675, sparks: 155, sparkSpeed: 520, seed: 13860,
          });
          if (realT >= 138.60 && realT < 139.90) {
            const rdt = realT - 138.60;
            const bu = rdt / 1.30;
            fx3d.push({ type: 'orb', x: deityX, y: 225, z: -675, radius: 75 + burstU(rdt, 0.40, 7.0) * 195, param: rdt * 7, color: [1.0, 0.44, 0.10], alpha: (1 - bu * bu) * 0.76, emissive: 1.0 + 0.8 * (1 - bu) });
            flashLight = [1.65 * Math.exp(-rdt * 3.8), 0.92 * Math.exp(-rdt * 3.8), 0.24 * Math.exp(-rdt * 3.8)];
          }
        } else if (at < 144.86) {
          // 142.29 - 144.86s：美铃退开重整拉远凝望巨神，为怪物第一人称视角拦截战蓄足呼吸！
          const u = (at - 142.29) / 2.57;
          heroX = 0; heroZ = -185; heroY = 0; heroTex = 'hero_tenchi_1';
          pushDualBuffAura(extraParticles, fx3d, at, heroX, heroY, heroZ, 0.90);
          sprites.push({
            tex: 'shiki_kinu_' + (Math.floor(at * 4.5) % 2), x: 118, y: 124 + Math.sin(at * 3.5) * 10, z: -225,
            w: 175, h: 152, billboard: true, alpha: 0.98, tint: [1.16, 1.05, 0.78], rimAmt: 0.88, rimColor: [1.0, 0.82, 0.24], emissive: 0.50,
          });
          camX = -95; camY = 58; camZ = U.lerp(-40, -78, U.easeInOutCubic(u));
          tx = 12; ty = 115; tz = -620; fov = U.lerp(56, 52, u);
        } else if (at < 161.14) {
          // ★★★★★★★★ V12.0 图6彻底重构：怪物第一人称俯视视角 (Boss POV) 4波技能拦截 × 主角凌空躲避前进！★★★★★★★★
          // 巨神俯视长廊连发「落雷 → 旋风镰 → 大杭突 → 交叉双血矛」，美铃与金乌迎面闪避狂飙直冲巨神眼皮底下高举神刀下劈，
          // 并在 161.14s 零停顿、绝不恢复常态站姿，0秒直接硬切第三人称轰出天降重劈！
          showDeity = false;
          const bossU = (at - 144.86) / 16.28;

          // 计算怪物放技能的视觉脉冲（触动顶部左右双蛇首血红脉动！）
          const skillTimes = [146.10, 147.05, 148.00, 149.60, 153.80, 154.55, 155.30, 156.05, 158.10];
          let bossPulse = 0.22 + 0.14 * Math.sin(at * 5.2);
          for (let i = 0; i < skillTimes.length; i++) {
            const sdt = realT - skillTimes[i];
            if (sdt >= -0.25 && sdt < 0.65) {
              bossPulse = Math.max(bossPulse, sdt < 0 ? (1 + sdt / 0.25) : Math.exp(-sdt * 3.6));
            }
          }
          bossPov = { alpha: 1.0, pulse: bossPulse };

          // 美铃沿长廊迎面躲避突进轨迹（全高精凌空腾跃/疾冲，绝不滑步！）
          if (at < 145.60) {
            // 确立镜头：远处起跑压低蓄势
            heroX = 0; heroZ = -125; heroY = 0; heroTex = 'hero_tenchi_1';
          } else if (at < 149.20) {
            // 波1：3 道猩红落雷拦截 (146.10 / 147.05 / 148.00s) -> 美铃左右腾空瞬步躲雷推进 (-125 -> -265)
            const segs = [
              { t0: 145.60, t1: 146.70, x0: 0,    x1: -148, z0: -125, z1: -175 },
              { t0: 146.70, t1: 147.70, x0: -148, x1: 142,  z0: -175, z1: -222 },
              { t0: 147.70, t1: 149.20, x0: 142,  x1: -118, z0: -222, z1: -265 },
            ];
            for (const sg of segs) {
              if (at >= sg.t0 && at <= sg.t1) {
                const dur = sg.t1 - sg.t0;
                const d = at - sg.t0;
                const flyDur = Math.min(0.42, dur * 0.55);
                const hu = burstU(d, flyDur, 5.8);
                heroX = U.lerp(sg.x0, sg.x1, hu);
                heroZ = U.lerp(sg.z0, sg.z1, hu);
                heroY = d < flyDur ? Math.sin((d / flyDur) * Math.PI) * 58 : 0;
                heroFlipX = sg.x1 > sg.x0;
                if (d < flyDur) {
                  heroTex = 'hero_tenchi_2'; heroSX = 1.16; heroSY = 0.90; heroRotZ = heroFlipX ? -0.20 : 0.20;
                  pushAfterimages(sprites, heroTex, 4, (gu) => [U.lerp(sg.x0, sg.x1, gu), Math.sin(gu * Math.PI) * 58, U.lerp(sg.z0, sg.z1, gu)], hu, 0.14, heroW, heroH, heroFlipX, heroRotZ, [0.30, 0.92, 1.0], 0.54);
                } else {
                  heroTex = 'hero_tenchi_1'; heroRotZ = 0;
                  pushSmokeBurst(sprites, at, sg.t0 + flyDur, 0.40, sg.x1, sg.z1, 5, 44, 20, 0.62);
                }
              }
            }
          } else if (at < 153.20) {
            // ★ V6.0 战术协同精修：Boss 扫来两道翠绿旋风镰 (左 x=-102, 右 x=+112) ->
            // 金乌抢先扑至右侧 (x=+112, z=-355) 用烈焰火球正面轰散右侧旋风 -> 美铃紧接着从左侧 (-118) 斜跃到金乌身后 (+112) 借缺口疾冲穿过，完美避开左侧完整旋风！
            if (at < 150.15) {
              const pu = (at - 149.20) / 0.95;
              heroX = -118;
              heroZ = U.lerp(-265, -278, pu);
              heroY = 0;
              heroTex = 'hero_tenchi_1';
              heroFlipX = true;
            } else if (at < 151.15) {
              // 150.15 - 151.15s：向右前方斜跃，精准跳到正在破风的金乌身后右道 (x=+112)！
              const lu = (at - 150.15) / 1.00;
              const le = U.easeOutCubic(lu);
              heroX = U.lerp(-118, 112, le);
              heroZ = U.lerp(-278, -322, le);
              heroY = Math.sin(lu * Math.PI) * 96;
              heroTex = 'hero_tenchi_2';
              heroFlipX = true;
              heroSX = 1.16; heroSY = 0.88; heroRotZ = -0.20;
              pushAfterimages(sprites, 'hero_tenchi_2', 4, (gu) => [U.lerp(-118, 112, U.easeOutCubic(gu)), Math.sin(gu * Math.PI) * 96, U.lerp(-278, -322, U.easeOutCubic(gu))], lu, 0.12, heroW, heroH, true, -0.20, [0.28, 0.94, 1.0], 0.54);
            } else {
              // 151.15 - 153.20s：落稳在金乌身后，顺着金乌轰碎右侧旋风打开的安全缺口直冲穿行至 z=-395（左侧完整旋风自左道空扫而过）！
              const ru = (at - 151.15) / 2.05;
              const re = U.easeInOutCubic(ru);
              heroX = 112;
              heroZ = U.lerp(-322, -395, re);
              heroY = ru < 0.45 ? Math.sin((ru / 0.45) * Math.PI) * 32 : 0;
              heroTex = ru < 0.45 ? 'hero_tenchi_2' : 'hero_tenchi_1';
              heroFlipX = false;
              heroRotZ = ru < 0.45 ? 0.10 : 0;
              pushSmokeBurst(sprites, at, 151.15, 0.45, 112, -322, 6, 48, 22, 0.68);
            }
          } else if (at < 157.50) {
            // 波3：4 根紫晶大杭突沿长廊连环破土 (153.80 左-95 / 154.55 右+102 / 155.30 左-92 / 156.05 右+88) -> 美铃自右道 (+112) 无缝 Z 字瞬步零穿模避开！
            const zSegs = [
              { t0: 153.20, t1: 154.25, x0: 112,  x1: 112,  z0: -395, z1: -420 },
              { t0: 154.25, t1: 155.15, x0: 112,  x1: -108, z0: -420, z1: -450 },
              { t0: 155.15, t1: 156.05, x0: -108, x1: 102,  z0: -450, z1: -480 },
              { t0: 156.05, t1: 157.50, x0: 102,  x1: -45,  z0: -480, z1: -505 },
            ];
            for (const sg of zSegs) {
              if (at >= sg.t0 && at <= sg.t1) {
                const d = at - sg.t0;
                const flyDur = 0.36;
                const hu = burstU(d, flyDur, 6.2);
                heroX = U.lerp(sg.x0, sg.x1, hu);
                heroZ = U.lerp(sg.z0, sg.z1, hu);
                heroY = d < flyDur ? Math.sin((d / flyDur) * Math.PI) * 54 : 0;
                heroFlipX = sg.x1 > sg.x0;
                if (d < flyDur) {
                  heroTex = 'hero_tenchi_2'; heroSX = 1.18; heroSY = 0.88; heroRotZ = heroFlipX ? -0.22 : 0.22;
                  pushAfterimages(sprites, heroTex, 4, (gu) => [U.lerp(sg.x0, sg.x1, gu), Math.sin(gu * Math.PI) * 54, U.lerp(sg.z0, sg.z1, gu)], hu, 0.14, heroW, heroH, heroFlipX, heroRotZ, [0.30, 0.94, 1.0], 0.54);
                } else {
                  heroTex = 'hero_tenchi_1'; heroRotZ = 0;
                  pushSmokeBurst(sprites, at, sg.t0 + flyDur, 0.36, sg.x1, sg.z1, 5, 42, 18, 0.60);
                }
              }
            }
          } else {
            // 波4 (157.50 - 161.14s)：交叉双血矛迎面刺出 -> 美铃低姿侧闪 -> 159.25s 凌空爆射直冲怪物眼皮底下高举神刀劈下！
            if (at < 159.25) {
              const dodU = burstU(at - 157.80, 0.45, 6.5);
              heroX = at < 157.80 ? -45 : U.lerp(-45, 92, dodU);
              heroZ = at < 157.80 ? -505 : U.lerp(-505, -518, dodU);
              heroY = (at >= 157.80 && at < 158.30) ? Math.sin(((at - 157.80) / 0.50) * Math.PI) * 38 : 0;
              heroTex = at < 158.35 ? 'hero_tenchi_2' : 'hero_tenchi_1';
              heroSX = 1.14; heroSY = 0.88;
            } else {
              // ★ 159.25 - 161.14s：蹬空直扑怪物镜头！161.00s 下劈起手 -> 161.14s 零停顿直接切第三人称斩中巨神！
              const pU = U.clamp((at - 159.25) / 1.89, 0, 1);
              const rushU = U.easeInQuad(pU);
              heroX = U.lerp(92, 0, rushU);
              heroZ = U.lerp(-518, -548, rushU);
              heroY = U.easeOutCubic(Math.min(1, pU * 1.15)) * 150;
              heroW = 96; heroH = 82;
              heroTex = at < 160.35 ? 'hero_tenchi_2' : (at < 160.96 ? 'hero_enbu_18' : 'hero_tenchi_5');
              heroSX = at >= 160.96 ? 1.24 : 1.12;
              heroSY = at >= 160.96 ? 0.84 : 0.92;
              heroRotZ = at >= 160.96 ? 0.24 : -0.12;
              pushAfterimages(sprites, 'hero_tenchi_2', 5, (gu) => [U.lerp(92, 0, gu), Math.min(1, gu * 1.2) * 158, U.lerp(-518, -568, gu)], rushU, 0.12, heroW, heroH, false, -0.12, [0.24, 0.94, 1.0], 0.56);
              // 刀锋爆出刺目青金十字神芒直逼怪物视野！
              fx3d.push({ type: 'star', x: heroX + 22, y: heroY + 48, z: heroZ - 14, radius: 22 + rushU * 62, param: at * 8.5, color: [0.30, 0.96, 1.0], alpha: 0.50 + rushU * 0.50, emissive: 1.55 });
              flashLight = [0.28 * rushU, 0.88 * rushU, 1.25 * rushU];
            }
          }

          heroW = Math.max(heroW, 88); heroH = Math.max(heroH, 74);
          pushDualBuffAura(extraParticles, fx3d, at, heroX, heroY, heroZ, 0.92);

          // 金乌在空中伴飞护航，于 149.55 - 152.30s 前插至右侧通道前方 (x=+112, z=-355) 发射烈焰火球炸散右侧旋风，掩护美铃从自己身后穿过去！
          const kFirePhase = at >= 149.55 && at < 152.20;
          const kX = kFirePhase ? 114 : (heroX + 125 * (heroX > 40 ? -1 : 1) * 0.78);
          const kY = kFirePhase ? U.lerp(185, 118, Math.sin(U.clamp((at - 149.55) / 2.20, 0, 1) * Math.PI)) : (142 + Math.sin(at * 4.8) * 14);
          const kZ = kFirePhase ? U.lerp(-345, -425, U.clamp((at - 150.55) / 1.65, 0, 1)) : (heroZ + 38);
          sprites.push({
            tex: kFirePhase ? 'shiki_kinu_3' : ('shiki_kinu_' + (Math.floor(at * 5.0) % 2)),
            x: kX, y: kY, z: kZ, w: 168, h: 146, billboard: true, alpha: 0.98,
            tint: [1.18, 1.05, 0.78], rimAmt: 0.90, rimColor: [1.0, 0.82, 0.24], emissive: 0.58,
          });

          // ★ Boss POV 摄像机：坐镇高空巨神眼位 (0, 206, -635) 俯瞰正前方 (+Z) 长廊，死盯一路杀来的美铃！
          camX = Math.sin(at * 1.4) * 14 + heroX * 0.08;
          camY = U.lerp(212, 188, U.easeInQuad(bossU));
          camZ = -635;
          tx = heroX * 0.44;
          ty = U.lerp(56, heroY + 46, U.clamp(bossU * 1.2, 0, 1));
          tz = heroZ;
          fov = at >= 159.25 ? U.lerp(62, 52, (at - 159.25) / 1.89) : U.lerp(58, 64, bossU);
          roll = -heroX * 0.00018;

          // --- 渲染 4 波怪物第一人称释放的拦截技能！ ---
          // 波1：3 道猩红天雷
          const bossBolts = [
            { t: 146.10, x: 18,   z: -165 },
            { t: 147.05, x: -138, z: -212 },
            { t: 148.00, x: 132,  z: -255 },
          ];
          for (let i = 0; i < bossBolts.length; i++) {
            const b = bossBolts[i];
            if (at >= b.t - 0.30 && at < b.t) {
              const wu = (at - (b.t - 0.30)) / 0.30;
              fx3d.push({ type: 'ring', x: b.x, y: 6, z: b.z, radius: 28 + wu * 68, param: at * 7, color: [1.0, 0.16, 0.42], alpha: 0.88, emissive: 1.5 });
            }
            const bdt = realT - b.t;
            if (bdt >= 0 && bdt < 0.45) {
              const ba = 1 - bdt / 0.45;
              fx3d.push({ type: 'bolt', x0: b.x, y0: 0, z0: b.z, x1: b.x + (i % 2 ? 32 : -32), y1: 680, z1: b.z - 40, width: 72 * ba + 18, param: i * 4.1, color: [1.0, 0.22, 0.48], alpha: ba, emissive: 1.85 });
              fx3d.push({ type: 'shock', x: b.x, y: 10, z: b.z, radius: 40 + burstU(bdt, 0.28, 6.5) * 165, param: 0, color: [1.0, 0.32, 0.56], alpha: ba * 0.90, emissive: 1.4 });
              pushSparkBurst(extraParticles, realT, b.t, 0.45, b.x, 18, b.z, 48, 340, [1.0, 0.26, 0.50], [1.0, 0.90, 0.94], b.t * 17);
              flashLight = [Math.max(flashLight[0], 1.15 * ba), Math.max(flashLight[1], 0.16 * ba), Math.max(flashLight[2], 0.38 * ba)];
            }
          }

          // 波2：2 道翠绿旋风镰从怪物脚下扫向前方 (+Z) + 金乌火球于 150.65s 轰散右侧旋风！
          if (at >= 149.40 && at < 153.10) {
            const wu = U.clamp((at - 149.40) / 3.40, 0, 1);
            const wz = U.lerp(-555, -165, wu);
            // 左侧旋风镰：呼啸扫过，美铃从正上方凌空翻越！
            for (let k = 0; k < 2; k++) {
              fx3d.push({
                type: 'helix', x: -102, y0: 6, y1: 215, z: wz,
                r0: 42 + k * 22, r1: 115 + k * 28, turns: 3.0, segs: 56, progress: 1.0,
                width: 24, widthEnd: 12, phase: k * 3.14, spin: 13.5, mode: 1, blend: 'alpha',
                color: [0.18, 0.92, 0.52], alpha: (1 - U.smoothstep(0.82, 1.0, wu)) * 0.86, emissive: 1.05,
              });
            }
            // 右侧旋风镰：150.65s 被金乌火球正面炸散！
            if (at < 151.15) {
              const brk = U.clamp((at - 150.65) / 0.50, 0, 1);
              for (let k = 0; k < 2; k++) {
                fx3d.push({
                  type: 'helix', x: 112 + brk * 95 * (k === 0 ? -1 : 1), y0: 6 + brk * 45, y1: 235, z: wz,
                  r0: 44 + brk * 120, r1: 120 + brk * 140, turns: 3.0, segs: 48, progress: 1.0,
                  width: 24 * (1 - brk), widthEnd: 8, phase: k * 3.14, spin: 14.0, mode: 1, blend: 'alpha',
                  color: [0.22, 0.94, 0.56], alpha: (1 - brk) * 0.86, emissive: 1.10,
                });
              }
            }
            // 金乌火球飞行 (150.15 -> 150.65s) 与轰爆 (150.65 -> 151.45s)
            if (at >= 150.15 && at < 150.65) {
              const fu = (at - 150.15) / 0.50;
              const fx = U.lerp(kX, 112, fu), fy = U.lerp(kY, 115, fu), fz = U.lerp(kZ, wz, fu);
              fx3d.push({ type: 'orb', x: fx, y: fy, z: fz, radius: 42, param: at * 7, color: [1.0, 0.42, 0.10], alpha: 0.96, emissive: 1.60 });
            }
            if (realT >= 150.65 && realT < 151.55) {
              const bdt = realT - 150.65;
              const bu = bdt / 0.90;
              fx3d.push({ type: 'orb', x: 112, y: 118, z: -410, radius: 55 + burstU(bdt, 0.35, 6.8) * 185, param: bdt * 8, color: [1.0, 0.44, 0.10], alpha: (1 - bu * bu) * 0.84, emissive: 1.35 });
              pushSparkBurst(extraParticles, realT, 150.65, 0.80, 112, 118, -410, 95, 420, [1.0, 0.62, 0.14], [1.0, 0.96, 0.60], 15065);
              flashLight = [Math.max(flashLight[0], 1.25 * (1 - bu)), Math.max(flashLight[1], 0.58 * (1 - bu)), Math.max(flashLight[2], 0.16 * (1 - bu))];
            }
          }

          // 波3：4 根紫晶大杭突沿长廊连环破土
          const bossStakes = [
            { t: 153.80, x: -95,  dx: 38,  z: -405, h: 215, w: 92 },
            { t: 154.55, x: 102,  dx: -42, z: -435, h: 225, w: 96 },
            { t: 155.30, x: -92,  dx: 40,  z: -465, h: 220, w: 96 },
            { t: 156.05, x: 88,   dx: -36, z: -495, h: 215, w: 100 },
          ];
          for (let k = 0; k < bossStakes.length; k++) {
            const sk = bossStakes[k];
            if (at >= sk.t - 0.32 && at < sk.t) {
              const wu = (at - (sk.t - 0.32)) / 0.32;
              fx3d.push({ type: 'ring', x: sk.x, y: 6, z: sk.z, radius: 32 + wu * 64, param: at * 6.5, color: [0.88, 0.32, 1.0], alpha: 0.90, emissive: 1.45 });
            }
            const sdt = realT - sk.t;
            if (sdt >= 0 && sdt < 0.65) {
              const su = burstU(sdt, 0.08, 8.2);
              const sA = 1 - U.smoothstep(0.32, 0.65, sdt);
              fx3d.push({ type: 'spear', x0: sk.x, y0: -18, z0: sk.z, x1: sk.x + sk.dx * su, y1: -18 + sk.h * su, z1: sk.z + 20 * su, width: sk.w, param: 2.3 + k * 1.9, color: [0.82, 0.34, 1.0], alpha: sA, emissive: 1.30 });
              fx3d.push({ type: 'shock', x: sk.x, y: 10, z: sk.z, radius: 36 + burstU(sdt, 0.24, 6.5) * 145, param: 0, color: [0.88, 0.56, 1.0], alpha: sA * 0.88, emissive: 1.35 });
              pushSmokeBurst(sprites, at, sk.t, 0.55, sk.x, sk.z, 5, 48, 36, 0.68, [0.78, 0.66, 0.88]);
              pushSparkBurst(extraParticles, realT, sk.t, 0.42, sk.x, 24, sk.z, 44, 340, [0.95, 0.72, 1.0], [1.0, 0.95, 1.0], sk.t * 100 + k);
            }
          }

          // 波4：交叉双血矛自怪物视野左右下角呼啸刺向美铃！
          if (realT >= 157.85 && realT < 159.30) {
            const sdt = realT - 158.10;
            if (sdt >= 0) {
              const su = burstU(sdt, 0.14, 8.0);
              const sA = 1 - U.smoothstep(0.60, 1.15, sdt);
              fx3d.push({ type: 'spear', x0: -215, y0: 175, z0: -590, x1: U.lerp(-180, 120, su), y1: U.lerp(155, 22, su), z1: U.lerp(-560, -455, su), width: 64, param: 15.8, color: [1.0, 0.08, 0.24], alpha: sA, emissive: 1.40 });
              fx3d.push({ type: 'spear', x0: 215,  y0: 175, z0: -590, x1: U.lerp(180, -120, su), y1: U.lerp(155, 22, su), z1: U.lerp(-560, -455, su), width: 64, param: 18.2, color: [1.0, 0.08, 0.24], alpha: sA, emissive: 1.40 });
              pushSparkBurst(extraParticles, realT, 158.10, 0.55, -20, 40, -490, 75, 390, [1.0, 0.14, 0.30], [1.0, 0.86, 0.90], 15810);
              flashLight = [Math.max(flashLight[0], 1.15 * sA), Math.max(flashLight[1], 0.10 * sA), Math.max(flashLight[2], 0.26 * sA)];
            }
          }
        } else if (at < 169.20) {
          // ★★★★ 161.14 - 169.20s：0 秒无缝衔接攻击！绝不恢复常态站姿，直接硬切第三人称轰出天降重劈 + 现影双影6连狂斩！★★★★
          const segU = (at - 161.14) / 8.06;
          if (at < 162.50) {
            // 161.14s 紧接 Boss POV 跃劈瞬间！自 y=158 悍然劈落地面轰出 L2 天降重劈！
            const dt = at - 161.14;
            const s1 = burstU(dt, 0.09, 8.5);
            heroX = U.lerp(0, 92, s1); heroY = U.lerp(158, 0, s1); heroZ = -542;
            heroTex = dt < 0.28 ? 'hero_tenchi_5' : (dt < 0.85 ? 'hero_atk_blue_6' : 'hero_counter_blue_1');
            heroSX = dt < 0.10 ? 1.24 : 1.0; heroSY = dt < 0.10 ? 0.80 : 1.0;
            pushSmokeBurst(sprites, at, 161.23, 0.70, 92, -542, 10, 88, 38, 0.84);
          } else if (at < 164.20) {
            const u = burstU(at - 162.50, 0.65, 6.2);
            heroX = U.lerp(92, -96, u); heroY = Math.sin(U.clamp((at - 162.50) / 1.15, 0, 1) * Math.PI) * 76; heroZ = -544;
            heroTex = at < 163.05 ? 'hero_tenchi_2' : 'hero_counter_blue_3';
            sprites.push({ tex: heroTex, x: -heroX, y: heroY, z: -548, w: heroW, h: heroH, flipX: true, billboard: true, alpha: 0.90, tint: [0.60, 0.92, 1.22], rimAmt: 0.88, rimColor: [0.42, 0.96, 1.0], emissive: 0.46 });
          } else if (at < 165.70) {
            const u = burstU(at - 164.20, 0.55, 6.5);
            heroX = U.lerp(-96, 108, u); heroY = U.lerp(30, 138, Math.sin(u * Math.PI * 0.8)); heroZ = -544;
            heroTex = 'hero_enbu_9'; heroFlipX = true;
            sprites.push({ tex: 'hero_enbu_9', x: -heroX, y: heroY, z: -548, w: heroW, h: heroH, flipX: false, billboard: true, alpha: 0.90, tint: [0.60, 0.92, 1.22], rimAmt: 0.88, rimColor: [0.42, 0.96, 1.0], emissive: 0.46 });
          } else {
            const u = burstU(at - 165.70, 0.65, 6.8);
            heroX = U.lerp(108, -72, u); heroY = U.lerp(132, 0, u); heroZ = -538;
            heroTex = (at - 165.70) < 0.72 ? 'hero_enbu_17' : 'hero_atk_blue_6';
            sprites.push({ tex: heroTex, x: -heroX, y: heroY, z: -542, w: heroW, h: heroH, flipX: true, billboard: true, alpha: 0.90, tint: [0.60, 0.92, 1.22], rimAmt: 0.88, rimColor: [0.42, 0.96, 1.0], emissive: 0.46 });
            pushSmokeBurst(sprites, at, 166.35, 0.65, -72, -538, 8, 68, 28, 0.78);
          }
          pushDualBuffAura(extraParticles, fx3d, at, heroX, heroY, heroZ, 0.95);
          camX = 0; camY = 72 + heroY * 0.24; camZ = U.lerp(-205, -262, U.easeInOutCubic(segU));
          tx = deityX * 0.30; ty = 128 + heroY * 0.30; tz = -645; fov = 60;

          pushSakugaSlash(fx3d, extraParticles, realT, 161.14, { dur: 0.28, sweepDur: 0.044, tailLag: 0.022, x0: -280, y0: 415, z0: -635, x1: 280, y1: 28, z1: -670, riftW: 76, slashW: 560, slashH: 128, tilt: -0.58, color: [0.20, 0.92, 1.0], color2: [1.0, 1.0, 1.0], hitStar: 118, cone: true, coneDur: 0.22, coneLen: 340, coneW: 215, hitX: deityX, hitY: 205, hitZ: -670, sparks: 135, sparkSpeed: 500, seed: 16114 });
          pushSakugaSlash(fx3d, extraParticles, realT, 163.10, { dur: 0.17, sweepDur: 0.036, tailLag: 0.018, x0: 255, y0: 280, z0: -645, x1: -245, y1: 110, z1: -668, riftW: 54, slashW: 420, slashH: 84, tilt: 0.34, color: [0.22, 0.94, 1.0], hitStar: 84, sparks: 68, sparkSpeed: 440, seed: 16310 });
          pushSakugaSlash(fx3d, extraParticles, realT, 163.28, { dur: 0.17, sweepDur: 0.036, tailLag: 0.018, x0: -255, y0: 280, z0: -645, x1: 245, y1: 110, z1: -668, riftW: 54, slashW: 420, slashH: 84, tilt: -0.34, color: [0.64, 0.56, 1.0], hitStar: 88, sparks: 72, sparkSpeed: 450, seed: 16328 });
          pushSakugaSlash(fx3d, extraParticles, realT, 164.60, { dur: 0.18, sweepDur: 0.036, tailLag: 0.018, x0: -210, y0: 75, z0: -645, x1: 235, y1: 355, z1: -670, riftW: 58, slashW: 450, slashH: 90, tilt: 0.55, color: [1.0, 0.52, 0.14], hitStar: 92, sparks: 76, sparkSpeed: 460, seed: 16460 });
          pushSakugaSlash(fx3d, extraParticles, realT, 164.78, { dur: 0.18, sweepDur: 0.036, tailLag: 0.018, x0: 210, y0: 75, z0: -645, x1: -235, y1: 355, z1: -670, riftW: 58, slashW: 450, slashH: 90, tilt: -0.55, color: [0.34, 0.94, 1.0], hitStar: 96, sparks: 80, sparkSpeed: 470, seed: 16478 });
          pushSakugaSlash(fx3d, extraParticles, realT, 166.10, { dur: 0.20, sweepDur: 0.038, tailLag: 0.020, x0: 295, y0: 215, z0: -642, x1: -295, y1: 185, z1: -672, riftW: 66, slashW: 520, slashH: 102, tilt: 0.05, color: [1.0, 0.42, 0.10], color2: [1.0, 0.98, 0.78], hitStar: 106, sparks: 95, sparkSpeed: 480, seed: 16610 });
          pushSakugaSlash(fx3d, extraParticles, realT, 166.28, { dur: 0.24, sweepDur: 0.040, tailLag: 0.020, x0: -295, y0: 185, z0: -642, x1: 295, y1: 215, z1: -672, riftW: 66, slashW: 520, slashH: 102, tilt: -0.05, color: [0.46, 0.92, 1.0], color2: [1.0, 1.0, 1.0], hitStar: 112, cone: true, coneDur: 0.18, coneLen: 320, coneW: 205, hitX: deityX, hitY: 205, hitZ: -670, sparks: 110, sparkSpeed: 490, seed: 16628 });
        } else if (at < 176.57) {
          // 169.20 - 176.57s：★ V6.0 金乌第二次火流星俯冲（严守 camZ <= 110 永不退穿 z=+165 入口高墙！）
          heroX = 0; heroZ = -515; heroY = 0; heroTex = 'hero_cast_red_1';
          const prepU = U.clamp((at - 169.20) / 1.10, 0, 1);
          const diveU = U.easeInQuad(U.clamp((at - 170.30) / 0.90, 0, 1));
          const kx = at < 170.30 ? 128 : U.lerp(128, 0, diveU);
          const ky = at < 170.30 ? U.lerp(442, 486, prepU) : U.lerp(486, 225, diveU);
          const kz = at < 170.30 ? -295 : U.lerp(-295, -675, diveU);
          if (at < 171.20) {
            showHero = false;
            camX = kx - 156; camY = ky + U.lerp(108, 92, diveU); camZ = Math.min(110, kz + U.lerp(405, 375, diveU));
            tx = U.lerp(kx - 20, 0, 0.55); ty = U.lerp(ky - 48, 225, diveU); tz = -720;
            fov = U.lerp(58, 64, diveU); roll = 0.022 * diveU;
          } else {
            const bu = (at - 171.20) / 5.37;
            camX = 0; camY = U.lerp(160, 182, U.easeOutCubic(bu)); camZ = U.lerp(-118, -42, U.easeOutCubic(bu));
            tx = deityX * 0.35; ty = 228; tz = -690; fov = U.lerp(62, 56, bu);
          }
          if (at < 171.95) {
            sprites.push({ tex: at < 170.30 ? 'shiki_kinu_2' : 'shiki_kinu_3', x: kx, y: ky, z: kz, w: 238, h: 204, rotZ: at < 170.30 ? 0 : 0.10, billboard: true, alpha: 1 - U.smoothstep(171.30, 171.95, at), tint: [1.20, 1.05, 0.72], rimAmt: 0.92, rimColor: [1.0, 0.72, 0.18], emissive: 0.78 });
            if (at >= 170.30) {
              pushTrailRibbon(fx3d, (s) => [U.lerp(128, 0, s), U.lerp(486, 225, s) + 52, U.lerp(-295, -675, s)], diveU, 0.45, 26, 56, 8, 0, 2, [1.0, 0.62, 0.14], 0.94, 1.65);
            }
          }
          pushSakugaSlash(fx3d, extraParticles, realT, 171.20, {
            dur: 0.30, sweepDur: 0.044, tailLag: 0.024, x0: -340, y0: 425, z0: -638, x1: 340, y1: 105, z1: -680,
            riftW: 86, slashW: 640, slashH: 142, tilt: -0.46, color: [1.0, 0.64, 0.14], color2: [1.0, 0.98, 0.82], hitStar: 136,
            cone: true, coneDur: 0.22, coneLen: 385, coneW: 245, hitX: deityX, hitY: 225, hitZ: -675, sparks: 165, sparkSpeed: 540, seed: 17120,
          });
          const rdt = realT - 171.20;
          if (rdt >= 0 && rdt < 1.25) {
            const bu = rdt / 1.25;
            const ff = playRangeOnce('fx_fireball_', 0, 6, bu);
            sprites.push({ tex: ff, x: deityX, y: 40, z: -642, w: 380, h: 430, billboard: true, additive: true, writeDepth: false, alpha: (1 - bu * bu) * 0.80, tint: [1.18, 0.88, 0.44], emissive: 0.78 });
            fx3d.push({ type: 'orb', x: deityX, y: 225, z: -675, radius: 72 + burstU(rdt, 0.36, 7.0) * 205, param: rdt * 8, color: [1.0, 0.42, 0.10], alpha: (1 - bu * bu) * 0.76, emissive: 1.0 + 0.8 * (1 - bu) });
            flashLight = [1.75 * Math.exp(-rdt * 3.6), 0.92 * Math.exp(-rdt * 3.6), 0.22 * Math.exp(-rdt * 3.6)];
          }
        } else {
          // 176.57 - 181.71s：准备释放最终终结大招「天地一闪」从容蓄满待劈！（清晰控曝绝不糊脸！）
          const u = (at - 176.57) / 5.14;
          const jumpU = U.easeOutCubic(U.clamp((at - 176.57) / 1.35, 0, 1));
          const chargeU = U.clamp((at - 177.20) / 3.85, 0, 1);
          const swingPhase = at >= 181.25;
          const swingU = swingPhase ? burstU(at - 181.25, 0.46, 7.2) : 0;

          heroX = 0; heroZ = -515;
          heroY = jumpU * 128 + (swingPhase ? -swingU * 18 : Math.sin(at * 8) * 3);
          if (!swingPhase) {
            heroTex = at < 178.40 ? 'hero_tenchi_2' : 'hero_enbu_18';
            heroSX = 1.0 + chargeU * 0.18; heroSY = 1.0 - chargeU * 0.14;
            heroRotZ = -0.10 - chargeU * 0.10;
          } else {
            heroTex = 'hero_tenchi_5'; heroSX = 1.24; heroSY = 0.84; heroRotZ = 0.26;
          }
          heroW = 94; heroH = 80;
          pushDualBuffAura(extraParticles, fx3d, at, heroX, heroY, heroZ, 1.0);
          sprites.push({
            tex: 'shiki_kinu_' + (Math.floor(at * 5.0) % 2), x: 118, y: 112 + Math.sin(at * 4.5) * 8, z: -502,
            w: 156, h: 136, billboard: true, alpha: 0.98, tint: [1.18, 1.04, 0.76], rimAmt: 0.90, rimColor: [1.0, 0.82, 0.24], emissive: 0.58,
          });
          camX = 36; camY = U.lerp(72, 134, jumpU); camZ = U.lerp(-245, -342, U.easeInQuad(u));
          tx = 0; ty = U.lerp(116, 168, jumpU); tz = -565;
          fov = U.lerp(56, 38, U.easeInQuad(chargeU));
          vignette = U.lerp(0.46, 0.82, chargeU); exposure = U.lerp(1.12, 0.82, chargeU);

          const colRad = U.lerp(185, 68, U.easeInQuad(chargeU));
          fx3d.push({ type: 'ring', x: 0, y: heroY + 42, z: -522, radius: colRad, tiltX: 1.50, tiltZ: 0.14, param: at * 7.2, color: [0.20, 0.88, 1.0], alpha: 0.76, emissive: 1.12 });
          fx3d.push({ type: 'ring', x: 0, y: heroY + 42, z: -524, radius: colRad * 0.74, tiltX: 1.35, tiltZ: -0.25, param: -at * 8.4, color: [1.0, 0.78, 0.22], alpha: 0.66, emissive: 1.05 });
          for (let k = 0; k < 2; k++) {
            fx3d.push({
              type: 'helix', x: 0, y0: heroY - 36, y1: heroY + 130, z: -520,
              r0: 118 * (1 - chargeU * 0.42), r1: 38, turns: 2.4, segs: 52, progress: 1.0,
              width: 10, widthEnd: 4, phase: k * Math.PI, spin: 7.2, mode: 0,
              color: k === 0 ? [0.20, 0.90, 1.0] : [1.0, 0.74, 0.18], alpha: 0.68, emissive: 1.05,
            });
          }
          fx3d.push({ type: 'star', x: 42, y: heroY + 68, z: -508, radius: 18 + chargeU * 52, param: at * 7.5, color: [0.26, 0.94, 1.0], alpha: 0.88, emissive: 1.25 });
          fx3d.push({ type: 'star', x: 42, y: heroY + 68, z: -506, radius: 10 + chargeU * 28, param: -at * 5.8, color: [1.0, 0.92, 0.56], alpha: 0.86, emissive: 1.18 });
          pushContinuousSparks(extraParticles, at, 0, heroY + 42, -515, 36, 125 * (1 - chargeU * 0.50), 110, [0.28, 0.94, 1.0], [1.0, 0.84, 0.28], 17657);
          flashLight = [0.28 + 0.34 * chargeU, 0.68 + 0.36 * chargeU, 1.02 + 0.32 * chargeU];

          if (swingPhase) {
            fx3d.push({
              type: 'rift', x0: -280, y0: 345, z0: -560, x1: U.lerp(-280, 145, swingU), y1: U.lerp(345, 118, swingU), z1: -572,
              width: 44, sweep: [0, 1], color: [0.18, 0.92, 1.0], alpha: 0.92, emissive: 1.28, param: 181.25,
            });
            fx3d.push({
              type: 'slash', x: 0, y: 205, z: -565, w: 500, h: 92, tilt: -0.56, billboard: true,
              sweep: [0, swingU * 0.72], color: [0.20, 0.92, 1.0], alpha: 0.76, emissive: 1.20, param: 181.3,
            });
          }
          if (at >= 180.90) {
            const trapPre = (at - 180.90) / 0.81;
            fx3d.push({ type: 'void', x: 0, y: 155, z: -565, radius: 12 + trapPre * 52, param: at * 5.0, color: [0.66, 0.18, 1.0], alpha: trapPre * 0.90, emissive: 1.55 });
          }
        }
      }

      // =========================================================================
      // S21 (181.71 - 208.50s): 黑洞吞碎 -> 【图7血腥滤镜6重血矛惨烈多重连击】 -> POV三连穿心断电
      //                         -> 【第一人称视角被击飞倒飞翻滚撞地】 -> 最终真正战败粉色定格！
      // =========================================================================
      else {
        shikiName = at < 201.98 ? '至高式神 · 金乌' : '金乌（残焰悲鸣）';
        shikiColor = '#ffe066';
        if (at < 189.00) {
          // 181.71 - 189.00s：「歪曲的平等」黑洞零距离吞碎终结刀光 + 撕碎双印反噬 + 金乌死守
          const dt = at - 181.71;
          const u = dt / 7.29;
          heroX = 0; heroZ = -515; heroY = U.lerp(116, 60, U.easeInOutCubic(u));
          heroTex = at < 183.2 ? 'hero_dmg' : 'hero_dmg2';
          heroRotZ = Math.sin(at * 8.0) * 0.04;
          camX = 0; camY = U.lerp(126, 94, U.easeOutCubic(u)); camZ = U.lerp(-335, -245, U.easeOutCubic(u));
          tx = 0; ty = U.lerp(136, 112, u); tz = -555; fov = U.lerp(48, 60, U.easeOutCubic(u)); vignette = 0.68;

          const vRad = 68 + U.easeOutExpo(U.clamp(u * 1.4, 0, 1)) * 135;
          fx3d.push({ type: 'void', x: 0, y: 205, z: -555, radius: vRad, param: at * 2.8, color: [0.58, 0.22, 0.96], alpha: 0.96, emissive: 1.35 });
          fx3d.push({ type: 'ring', x: 0, y: 205, z: -550, radius: vRad * (1.15 - u * 0.20), tiltX: 1.48, tiltZ: 0.18, param: -at * 4.8, color: [0.60, 0.24, 0.98], alpha: 0.88, emissive: 1.25 });
          fx3d.push({ type: 'ring', x: 0, y: 205, z: -548, radius: vRad * (0.86 - u * 0.18), tiltX: 1.32, tiltZ: -0.35, param: at * 5.4, color: [0.85, 0.48, 1.0], alpha: 0.76, emissive: 1.20 });
          for (let k = 0; k < 3; k++) {
            fx3d.push({
              type: 'helix', x: 0, y0: 42, y1: 248, z: -552,
              r0: 210 * (1 - u * 0.30), r1: 35, rzScale: 0.85, turns: 2.0, segs: 60, progress: 1.0,
              width: 14, widthEnd: 4, phase: k * 2.094, spin: -5.5, mode: 3, blend: 'alpha',
              color: [0.48, 0.16, 0.82], alpha: 0.84, emissive: 0.95,
            });
          }
          if (dt < 1.25) {
            const bu = dt / 1.25;
            fx3d.push({ type: 'shards', x: 0, y: 165, z: -545, radius: 95 + burstU(dt, 0.55, 6.5) * 265, param: bu, color: [0.28, 0.96, 1.0], alpha: (1 - bu) * 0.98, emissive: 1.75 });
            fx3d.push({ type: 'shock', x: 0, y: 145, z: -550, radius: 55 + burstU(dt, 0.45, 7.0) * 380, tiltX: 1.52, tiltZ: 0, param: 0, color: [0.76, 0.36, 1.0], alpha: (1 - bu) * 0.94, emissive: 1.65 });
            pushSparkBurst(extraParticles, realT, 181.71, 1.15, 0, 165, -545, 130, 440, [0.32, 0.96, 1.0], [0.80, 0.38, 1.0], 18171);
          }
          if (at >= 182.50 && at < 184.40) {
            const su = (at - 182.50) / 1.90;
            fx3d.push({ type: 'shards', x: 0, y: 118, z: -512, radius: 75 + burstU(at - 182.50, 0.90, 6.2) * 245, param: su, color: [0.35, 1.0, 0.65], alpha: (1 - su) * 0.92, emissive: 1.45 });
            fx3d.push({ type: 'shards', x: 0, y: 118, z: -508, radius: 60 + burstU(at - 182.50, 0.90, 6.2) * 210, param: su, color: [1.0, 0.30, 0.38], alpha: (1 - su) * 0.90, emissive: 1.45 });
            pushSparkBurst(extraParticles, realT, 182.50, 1.5, 0, 118, -512, 108, 350, [0.35, 1.0, 0.65], [1.0, 0.30, 0.38], 1825);
          }
          const kPush = at < 184.5 ? U.easeOutExpo(U.clamp((at - 182.0) / 1.6, 0, 1)) : (1 - U.easeInOutCubic(U.clamp((at - 184.5) / 2.2, 0, 1)));
          const kX = U.lerp(118, 265, kPush);
          const kY = U.lerp(112, 152, kPush) + Math.sin(at * 5) * 4;
          sprites.push({
            tex: 'shiki_kinu_' + (Math.floor(at * 4.5) % 2), x: kX, y: kY, z: -502 + kPush * 75,
            w: 158, h: 138, billboard: true, alpha: 0.96, tint: [1.15, 0.96, 0.68], rimAmt: 0.88, rimColor: [1.0, 0.78, 0.22], emissive: 0.56,
          });
          flashLight = [0.48, 0.14, 0.84];
        } else if (at < 196.80) {
          // ★★★★★★★★ V12.0 图7前段：电影级血腥暗红滤镜 × 对悬空主角发动 6 重惨烈血矛连击！★★★★★★★★
          const u = (at - 189.00) / 7.80;
          const strikes = [
            { t: 189.55, side: -1, mode: 'singleL' },
            { t: 190.70, side:  1, mode: 'singleR' },
            { t: 191.85, side: -1, mode: 'cross'   },
            { t: 192.90, side:  1, mode: 'vert'    },
            { t: 194.00, side: -1, mode: 'triple'  },
            { t: 195.25, side:  1, mode: 'heavy'   },
          ];
          let hitCount = 0;
          let hitFlash = 0;
          let knockX = 0, knockY = 0, knockRot = 0;
          for (let i = 0; i < strikes.length; i++) {
            const st = strikes[i];
            if (realT >= st.t) hitCount = i + 1;
            const rdt = realT - st.t;
            if (rdt >= 0 && rdt < 0.72) {
              const decay = Math.exp(-rdt * 5.2);
              hitFlash = Math.max(hitFlash, Math.exp(-rdt * 10.5));
              knockX += st.side * 38 * decay * Math.cos(rdt * 18);
              knockY += 22 * decay * Math.sin(rdt * 12);
              knockRot += st.side * 0.34 * decay;

              const ru = burstU(rdt, 0.10, 8.5);
              const rA = 1 - U.smoothstep(0.32, 0.70, rdt);
              if (st.mode === 'singleL' || st.mode === 'cross' || st.mode === 'triple' || st.mode === 'heavy') {
                fx3d.push({ type: 'spear', x0: -320, y0: 290, z0: -570, x1: U.lerp(-240, 220, ru), y1: U.lerp(245, 25, ru), z1: -498, width: st.mode === 'heavy' ? 66 : 52, param: st.t, color: [1.0, 0.04, 0.16], alpha: rA, emissive: 1.30 });
              }
              if (st.mode === 'singleR' || st.mode === 'cross' || st.mode === 'triple' || st.mode === 'heavy') {
                fx3d.push({ type: 'spear', x0: 320, y0: 290, z0: -570, x1: U.lerp(240, -220, ru), y1: U.lerp(245, 25, ru), z1: -498, width: st.mode === 'heavy' ? 66 : 52, param: st.t + 3.1, color: [1.0, 0.04, 0.16], alpha: rA, emissive: 1.30 });
              }
              if (st.mode === 'vert' || st.mode === 'triple' || st.mode === 'heavy') {
                fx3d.push({ type: 'spear', x0: 0, y0: 390, z0: -545, x1: 0, y1: U.lerp(310, 8, ru), z1: -502, width: st.mode === 'heavy' ? 74 : 56, param: st.t + 6.2, color: [0.95, 0.02, 0.12], alpha: rA, emissive: 1.45 });
              }
              pushSakugaSlash(fx3d, extraParticles, realT, st.t, {
                dur: 0.22, sweepDur: 0.036, tailLag: 0.018,
                x0: -230 * st.side, y0: 195, z0: -500, x1: 230 * st.side, y1: 42, z1: -508,
                riftW: 44, slashW: 360, slashH: 58, tilt: 0.36 * st.side,
                color: [0.96, 0.04, 0.16], color2: [1.0, 0.72, 0.76], hitStar: 68,
                sparks: 88, sparkDur: 0.55, sparkSpeed: 420, seed: st.t * 19,
              });
              // 大量鲜血粒子向四周爆溅！
              pushSparkBurst(extraParticles, realT, st.t, 0.65, knockX * 0.4, 96 + knockY * 0.4, -508, 72, 340, [0.85, 0.02, 0.08], [1.0, 0.18, 0.24], st.t * 37);
            }
          }

          // 激活电影级血腥暗红滤镜与累加外缘溅血斑痕！
          bloodFilter = {
            alpha: U.smoothstep(189.00, 189.40, at),
            intensity: U.clamp(0.62 + hitCount * 0.06, 0.62, 0.96),
            hitFlash,
            hits: hitCount,
          };

          heroX = knockX;
          heroZ = -515;
          heroY = 66 + knockY + Math.sin(at * 6.5) * 5;
          heroTex = hitFlash > 0.35 ? 'hero_dmg' : 'hero_dmg2';
          heroRotZ = knockRot + Math.sin(at * 11) * 0.05;
          heroSX = 1.0 + hitFlash * 0.14;
          heroSY = 1.0 - hitFlash * 0.10;

          // 压低大殿浅粉雾防洗灰画面，让深血红滤镜与猩红血矛呈现极致锐利的惨烈反差！
          fogPink = 0.14; volFogPink = 0.12; fogDensity = 0.00030;
          // 稳步压低推近聚焦惨烈受刑与溅血连击
          camX = -28 * (1 - u);
          camY = U.lerp(96, 82, u);
          camZ = U.lerp(-245, -315, U.easeInOutCubic(u));
          tx = heroX * 0.25; ty = 104; tz = -545;
          fov = U.lerp(58, 48, u);
          vignette = U.lerp(0.62, 0.78, u);
          exposure = U.lerp(1.06, 0.96, u);
          flashLight = [0.58 + hitFlash * 0.55, 0.02, 0.06];
        } else if (at < 202.05) {
          // 196.80 - 202.05s：第一人称绝命视角 (POV-3) 护盾碎裂 -> 0.42s 死寂锁镜 -> 3f/3f/3f 三连终结穿心 + 201.98s 0.02s 切断BGM！
          showHero = false;
          fogPink = 0.15; volFogPink = 0.12; fogDensity = 0.00030;
          camX = 0; camY = 118; camZ = -340; tx = 0; ty = 205; tz = -740;
          deityLight = 3.5;

          const spearFlash = realT >= 201.82 ? Math.exp(-(realT - 201.82) * 7.5) : 0;
          bloodFilter = { alpha: 1.0, intensity: 0.88, hitFlash: spearFlash, hits: 6 };

          if (at < 201.40) {
            const prepU = (at - 196.80) / 4.60;
            fov = U.lerp(64, 52, U.easeInQuad(prepU));
            roll = Math.sin(at * 8) * 0.018;
            heroPov = { alpha: 1.0, mode: 'trap_spear', progress: prepU * 0.65, speedLines: 0.45, breakU: U.clamp(prepU * 1.45, 0, 1) };
            fx3d.push({ type: 'spear', x0: -260, y0: 68, z0: -620, x1: U.lerp(-145, -72, prepU), y1: U.lerp(128, 162, prepU), z1: -515, width: 58, param: 1.2, color: [1.0, 0.05, 0.20], alpha: 0.98, emissive: 1.20 });
            fx3d.push({ type: 'spear', x0: 260,  y0: 68, z0: -620, x1: U.lerp(145, 72, prepU),   y1: U.lerp(128, 162, prepU), z1: -515, width: 58, param: 4.5, color: [1.0, 0.05, 0.20], alpha: 0.98, emissive: 1.20 });
            flashLight = [0.95 * prepU, 0.06 * prepU, 0.18 * prepU];
          } else if (at < 201.82) {
            const lockU = (at - 201.40) / 0.42;
            fov = U.lerp(52, 46, lockU);
            vignette = 0.78; exposure = 0.84;
            heroPov = { alpha: 1.0, mode: 'trap_spear', progress: 0.85, speedLines: 0.12, breakU: 1.0 };
            fx3d.push({ type: 'spear', x0: -235, y0: 76, z0: -610, x1: -62, y1: 166, z1: -508, width: 64, param: 1.5, color: [1.0, 0.04, 0.18], alpha: 1.0, emissive: 1.30 });
            fx3d.push({ type: 'spear', x0: 235,  y0: 76, z0: -610, x1: 62,  y1: 166, z1: -508, width: 64, param: 4.8, color: [1.0, 0.04, 0.18], alpha: 1.0, emissive: 1.30 });
            fx3d.push({ type: 'star', x: -62, y: 166, z: -502, radius: 14 + lockU * 34, param: lockU * 3.5, color: [1.0, 0.16, 0.30], alpha: 0.95, emissive: 1.45 });
            fx3d.push({ type: 'star', x: 62,  y: 166, z: -502, radius: 14 + lockU * 34, param: -lockU * 3.5, color: [1.0, 0.16, 0.30], alpha: 0.95, emissive: 1.45 });
            flashLight = [1.10, 0.06, 0.20];
          } else {
            fov = 66;
            heroPov = { alpha: 1.0, mode: 'trap_spear', progress: 1.0, speedLines: 1.0, breakU: 1.0 };

            const s1dt = realT - 201.82;
            if (s1dt >= 0) {
              const u1 = burstU(s1dt, 0.048, 9.0);
              fx3d.push({ type: 'spear', x0: -340, y0: 32, z0: -590, x1: U.lerp(-140, 125, u1), y1: U.lerp(115, 185, u1), z1: U.lerp(-535, -400, u1), width: 78 + u1 * 30, param: 1.5, color: [1.0, 0.04, 0.18], alpha: 1.0, emissive: 1.10 });
              pushSakugaSlash(fx3d, extraParticles, realT, 201.82, { dur: 0.12, sweepDur: 0.032, tailLag: 0.016, x0: -250, y0: 82, z0: -455, x1: 210, y1: 185, z1: -445, riftW: 42, slashW: 360, slashH: 52, tilt: 0.24, color: [0.95, 0.04, 0.16], color2: [1.0, 0.55, 0.65], hitStar: 48, sparks: 68, sparkSpeed: 460, seed: 20182 });
            }
            const s2dt = realT - 201.875;
            if (s2dt >= 0) {
              const u2 = burstU(s2dt, 0.048, 9.0);
              fx3d.push({ type: 'spear', x0: 340, y0: 32, z0: -590, x1: U.lerp(140, -125, u2), y1: U.lerp(115, 185, u2), z1: U.lerp(-535, -400, u2), width: 78 + u2 * 30, param: 4.8, color: [1.0, 0.04, 0.18], alpha: 1.0, emissive: 1.10 });
              pushSakugaSlash(fx3d, extraParticles, realT, 201.875, { dur: 0.12, sweepDur: 0.032, tailLag: 0.016, x0: 250, y0: 82, z0: -455, x1: -210, y1: 185, z1: -445, riftW: 42, slashW: 360, slashH: 52, tilt: -0.24, color: [0.95, 0.04, 0.16], color2: [1.0, 0.55, 0.65], hitStar: 48, sparks: 72, sparkSpeed: 480, seed: 20187 });
            }
            const s3dt = realT - 201.93;
            if (s3dt >= 0) {
              const u3 = burstU(s3dt, 0.045, 9.2);
              fx3d.push({ type: 'spear', x0: -255, y0: 42, z0: -520, x1: U.lerp(-85, 6, u3),  y1: U.lerp(110, 152, u3), z1: U.lerp(-475, -388, u3), width: 88 + u3 * 36, param: 7.2, color: [1.0, 0.04, 0.18], alpha: 1.0, emissive: 1.35 });
              fx3d.push({ type: 'spear', x0: 255,  y0: 42, z0: -520, x1: U.lerp(85, -6, u3),  y1: U.lerp(110, 152, u3), z1: U.lerp(-475, -388, u3), width: 88 + u3 * 36, param: 9.6, color: [1.0, 0.04, 0.18], alpha: 1.0, emissive: 1.35 });
              fx3d.push({ type: 'cone', x0: 0, y0: 142, z0: -435, x1: 0, y1: 130, z1: -660, width: 220, param: u3, color: [1.0, 0.08, 0.22], alpha: 0.72, emissive: 1.25 });
              pushSparkBurst(extraParticles, realT, 201.93, 0.45, 0, 145, -420, 130, 520, [1.0, 0.10, 0.24], [1.0, 0.92, 0.95], 20193);
            }
            flashLight = [1.45, 0.06, 0.18];
          }
        } else if (at < 204.25) {
          // ★★★★★★★★ V12.0 图7尾段：第一人称视角被狠狠击飞、惨烈倒飞翻滚、203.50s 轰然砸落木地板！★★★★★★★★
          showHero = false;
          fogPink = 0.14; volFogPink = 0.12; fogDensity = 0.00028;
          const flyPhase = at < 203.50;
          const flyU = U.clamp((at - 202.05) / 1.45, 0, 1);
          const crashU = flyPhase ? 0 : U.clamp((at - 203.50) / 0.75, 0, 1);

          if (flyPhase) {
            // 第一人称倒飞抛物线：巨神与两侧红柱飞速后退，视角失重惨烈向右倾倒翻滚至 45°！
            const easeFly = U.easeOutCubic(flyU);
            camX = U.lerp(0, 210, easeFly);
            camY = U.lerp(118, 22, flyU) + Math.sin(flyU * Math.PI) * 98;
            camZ = U.lerp(-475, -145, easeFly);
            tx = U.lerp(0, 32, easeFly);
            ty = U.lerp(205, 162, flyU);
            tz = -740;
            fov = U.lerp(72, 86, Math.sin(flyU * Math.PI));
            roll = U.easeInOutCubic(flyU) * 0.78;
          } else {
            // 203.50s 轰然砸落木地板！贴地猛烈弹跳两次、歪斜着望向远处巨神、尘雾与黑蒙弥漫！
            const bounce = Math.abs(Math.sin(crashU * Math.PI * 2.0)) * 12 * (1 - crashU);
            camX = 210 + crashU * 18;
            camY = 20 + bounce;
            camZ = -145 + crashU * 22;
            tx = 32; ty = 152 - crashU * 40; tz = -740;
            fov = U.lerp(72, 58, crashU);
            roll = 0.78 + crashU * 0.14;
            pushSmokeBurst(sprites, at, 203.50, 0.90, 205, -165, 10, 88, 42, 0.85, [0.72, 0.45, 0.52]);
          }

          heroPov = {
            alpha: 1.0,
            mode: 'knockback_fly',
            progress: flyU,
            speedLines: flyPhase ? (0.95 - flyU * 0.30) : Math.max(0, 0.45 * (1 - crashU * 2)),
            crash: crashU,
          };
          const crashFlash = (!flyPhase && at < 203.75) ? Math.exp(-(at - 203.50) * 10.0) : 0;
          bloodFilter = {
            alpha: 1.0 - crashU * 0.40,
            intensity: 0.92,
            hitFlash: crashFlash,
            hits: 7,
          };

          // 倒飞途中仍可见残余交叉血矛与漫天血雾星尘向后掠过！
          if (at < 203.10) {
            const sa = 1 - (at - 202.05) / 1.05;
            fx3d.push({ type: 'spear', x0: -260, y0: 15, z0: -650, x1: 240, y1: 300, z1: -440, width: 58 * sa, param: 2.1, color: [1.0, 0.10, 0.28], alpha: sa, emissive: 1.2 });
            fx3d.push({ type: 'spear', x0: 260,  y0: 15, z0: -650, x1: -220, y1: 300, z1: -440, width: 58 * sa, param: 5.4, color: [1.0, 0.10, 0.28], alpha: sa, emissive: 1.2 });
          }
          pushContinuousSparks(extraParticles, at, camX * 0.6, camY + 12, camZ - 75, 36, 165, 65, [0.95, 0.08, 0.22], [1.0, 0.52, 0.62], 20205);
          desat = flyPhase ? (flyU * 0.22) : U.lerp(0.22, 0.86, U.easeOutCubic(crashU));
          vignette = U.lerp(0.68, 0.90, crashU);
          exposure = 1.05;
          flashLight = [0.65 * (1 - crashU * 0.7), 0.03, 0.08];
          // 切出前的极短暂暗红压暗过渡，自然衔接到第三人称最终战败定格
          if (at > 204.00) fade = U.lerp(1.0, 0.35, (at - 204.00) / 0.25);
        } else {
          // 204.25 - 208.50s：最终真正战败粉色定格！（唯一允许使用粉色 hero_kneel_4..9 + 天姬脱手 + 碎裂战斗窗 + 残焰金乌悲鸣！零压暗无缝对接第四幕 0.00s！）
          const u = (at - 204.25) / 4.25;
          camX = 278; camY = U.lerp(28, 22, u); camZ = U.lerp(-92, -126, U.easeOutCubic(u));
          tx = 248; ty = 30; tz = -242; fov = U.lerp(44, 37, u);
          heroX = 265; heroZ = -245; heroY = 0;
          heroTex = at < 205.55 ? playRangeOnce('hero_kneel_', 4, 9, U.clamp((at - 204.25) / 1.30, 0, 1)) : 'hero_kneel_9';
          heroW = 92; heroH = 76;
          heroGlow = 0.04; deityLight = 1.6;
          desat = U.lerp(0.84, 0.95, U.clamp(u * 1.4, 0, 1));
          vignette = 0.84;
          heroShatter = U.clamp((at - 205.45) / 1.95, 0, 1);

          // 天姬脱手翻滚落地
          if (at >= 204.60) {
            const du = U.clamp((at - 204.60) / 0.72, 0, 1);
            const dimGlow = at < 206.2 ? (0.45 * (0.5 + 0.5 * Math.sin(at * 16)) * (1 - (at - 204.60) / 1.60)) : 0;
            sprites.push({
              tex: 'sword_tenhime', x: U.lerp(245, 212, U.easeOutCubic(du)), y: du < 1 ? Math.sin(du * Math.PI) * 76 : 0, z: -222,
              w: 34, h: 46, rotZ: du < 1 ? (du * Math.PI * 2.1) : 0.34, billboard: true, alpha: 0.96,
              tint: [0.68 + dimGlow, 0.76 + dimGlow, 0.82 + dimGlow], rimAmt: dimGlow * 0.8, rimColor: [0.35, 0.88, 1.0], emissive: dimGlow * 0.55,
            });
          }
          // 残焰金乌哀鸣升空
          sprites.push({
            tex: 'shiki_kinu_' + (Math.floor(at * 4.0) % 2), x: 235, y: U.lerp(62, 146, U.easeOutCubic(u)), z: -268,
            w: 125, h: 110, billboard: true, alpha: 0.88, tint: [1.15, 0.88, 0.45], rimAmt: 0.85, rimColor: [1.0, 0.78, 0.25], emissive: 0.65,
          });
          if (at < 204.50) fade = U.lerp(0.35, 1.0, (at - 204.25) / 0.25);
          else fade = 1.0;
        }
      }

      exposure *= imp.expMul;

      if (sceneMode === 'shrine') {
        if (showHero) {
          sprites.push({
            tex: heroTex, x: heroX, y: heroY, z: heroZ, w: heroW, h: heroH,
            scaleX: heroSX, scaleY: heroSY, rotZ: heroRotZ, flipX: heroFlipX,
            silhouette: heroSilhouette,
            billboard: true, alpha: 1.0,
            tint: [0.98, 1.02, 1.06], rimAmt: 0.68, rimColor: heroLightColor, emissive: 0.14,
          });
        }
        if (showDeity) {
          pushDeityAct3(sprites, at, realT, {
            x: deityX, z: deityZ, phase2: deityPhase2, wingVis: deityWingVis,
            tremble: deityTremble, rotZ: deityRotZ, scaleX: deitySX, scaleY: deitySY,
            hitFlash: deityHitFlash, scorch: deityScorch, light: deityLight,
          });
        }
      }

      let skillBanner = null;
      for (let i = 0; i < BANNERS.length; i++) {
        const b = BANNERS[i];
        if (realT >= b.t0 && realT <= b.t1) {
          skillBanner = {
            text: b.text, enemy: b.enemy, accent: b.accent,
            inProg: U.clamp((realT - b.t0) / 0.18, 0, 1),
            alpha: U.window(realT, b.t0, b.t1, 0.12, 0.22),
          };
          break;
        }
      }

      const curBossHp = evalCurve(realT, BOSS_HP_PTS);
      const bossHpGhost = evalCurve(Math.max(0, realT - 0.38), BOSS_HP_PTS);
      const bossHitWhite = bossHpGhost > curBossHp + 2
        ? U.clamp((evalCurve(Math.max(0, realT - 0.14), BOSS_HP_PTS) - curBossHp) / 90, 0, 1) : 0;
      const curHeroHp = evalCurve(realT, HERO_HP_PTS);
      const heroHpGhost = evalCurve(Math.max(0, realT - 0.36), HERO_HP_PTS);
      const heroHitWhite = heroHpGhost > curHeroHp + 1
        ? U.clamp((evalCurve(Math.max(0, realT - 0.14), HERO_HP_PTS) - curHeroHp) / 35, 0, 1) : 0;

      const battleUI = uiAlpha > 0.01 ? {
        alpha: uiAlpha,
        bossIn: 1.0, heroIn: 1.0, bannerIn: 1.0, compactTop: true,
        phase2: deityPhase2,
        bossTitle: deityPhase2 ? '淫神 · 四季津穂琴【真姿解放】' : '淫神 · 四季津穂琴',
        bossHp: curBossHp, bossHpGhost, bossHitWhite, bossMaxHp: 6300,
        heroHp: curHeroHp, heroHpGhost, heroHitWhite, heroMaxHp: 640,
        heroMp: evalCurve(realT, HERO_MP_PTS), heroMaxMp: 360,
        miasmaPct, shikiName, shikiColor, shikiCast, shikiCd,
        shakeX: uiShakeX, shakeY: uiShakeY, rot: uiRot, heroShatter,
        deadGray: at >= 203.50,
        keepTopMiasma: true,
      } : null;

      return {
        t: at,
        sceneMode,
        cam: { x: camX, y: camY, z: camZ, tx, ty, tz, fov: fov + imp.fovKick, roll: roll + imp.rollKick },
        shakeWorldX: sh.sx, shakeWorldY: sh.sy,
        doorOpen: 0,
        hero: { x: heroX, y: heroY, z: heroZ }, heroGlow, heroLightColor,
        deity: { x: deityX, y: 10, z: deityZ }, deityLight, deityColor,
        flashLight, domainReveal: 1.0,
        fogDensity, fogFrontZ, fogPink, volFogPink, fogHeightScale, fogClear, fogSlash,
        fogColorA: deityPhase2 ? [0.52, 0.06, 0.22] : [0.50, 0.12, 0.30],
        fogColorB: deityPhase2 ? [0.96, 0.24, 0.54] : [0.92, 0.38, 0.68],
        sprites, fx3d, extraParticles,
        actTitleAlpha: 0,
        battleUI, heroPov, bossPov, bloodFilter, iaidoFlash, solarBurst, skillBanner, floatTexts: [],
        memoryFrame, sceneTag, dramaCutin, softDissolve,
        letterbox: 0.0,
        post: {
          t: realT, bloomAmt, chroma, flash, flashColor, invert, invertTint,
          vignette, heartPulse, letterbox: 0.0, fade, exposure, desat,
          splitCut: splitInfo.vec,
          splitColor: splitInfo.color,
          radialZoom,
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
