// src/tl_act4.js — 第四幕 V1.0《金乌焚羽 · 活命的晓光》（94.00s · 8场13镜舒展电影版）
// 100% 物理坐标 & 数值零断层衔接第三幕 V12.0 尾帧 (208.50s)：
//   - 美铃 (265, 0, -245) 粉色真正战败态 hero_kneel_9 -> 晓光治愈逐帧褪粉 -> 完整双手撑地起身 -> 跨步抄刀青金觉醒
//   - 脱手天姬 (212, 0, -222) 濒临重堕暗红裂纹颤鸣 -> 承接金乌最后尾羽铸就青金火纹天姬
//   - 至高式神·金乌 (235, 146, -268) 灰白世界局部留色孤鸟逆流挡浪 -> 垂直升镜冲天发动「活命的晓光」 -> 回眸化尘永久消散
//   - 四季津穗琴【真姿解放】(0, 10, -740) 剩余 HP 2180/6300 -> 得意压境 -> 晓光灼退 -> Boss POV 惊骇后退半步！
// 严守五大导演铁律：全幕零无意义旋转 / 零系统数值台词 / 真3D体积光柱与飘羽 / 局部留色电影调色 / 严格粉色战败帧边界！
(function () {
  const MV = (window.MV = window.MV || {});
  const U = MV.U;

  // ===================== 复用同款高精度二阶段巨神渲染 =====================
  function pushDeityAct4(sprites, at, realT, opts) {
    const dFrame = Math.floor(at * 1.6) % 3;
    const x = (opts.x || 0) + (opts.tremble ? Math.sin(realT * 48.0 * Math.PI * 2) * opts.tremble : 0);
    const z = opts.z === undefined ? -740 : opts.z;
    const scMul = 1.12;
    const sx = (opts.scaleX || 1.0) * scMul;
    const sy = (opts.scaleY || 1.0) * scMul;
    const rotZ = opts.rotZ || 0;
    const hitFlash = opts.hitFlash || 0;
    const scorch = opts.scorch || 0;
    const light = opts.light || 2.2;
    const baseW = 517 * sx;
    const baseH = 566 * sy;
    const y = (opts.y === undefined ? 10 : opts.y) + Math.sin(at * 2.2) * 6.5
      + (opts.tremble ? Math.cos(realT * 42.0 * Math.PI * 2) * opts.tremble * 0.28 : 0);

    const baseTint = [
      1.08 + hitFlash * 0.85 + scorch * 0.48,
      0.72 + hitFlash * 0.82 - scorch * 0.16,
      0.80 + hitFlash * 0.72 - scorch * 0.30,
    ];

    const wingSpread = opts.wingSpread || 0;
    const wingSway = Math.sin(at * 2.2) * 14 + wingSpread * 28;
    const wingRot = Math.sin(at * 1.9) * 0.045 + wingSpread * 0.12;

    sprites.push({
      tex: 'deity_p2_wing_r', x: x + (235 + wingSpread * 35) * sx, y: y + 18 + wingSway, z: z - 70,
      w: 380 * sx, h: 520 * sy, rotZ: rotZ + wingRot,
      billboard: false, alpha: 0.96,
      tint: [1.04 + hitFlash * 0.34, 0.68 + hitFlash * 0.34, 0.78 + hitFlash * 0.34],
      rimAmt: 0.55 + scorch * 0.45, rimColor: scorch > 0.2 ? [1.0, 0.82, 0.36] : [1.0, 0.16, 0.42],
      emissive: hitFlash * 0.24, ignoreFog: 0.24,
    });
    sprites.push({
      tex: 'deity_p2_wing_l', x: x - (235 + wingSpread * 35) * sx, y: y + 18 - wingSway, z: z - 70,
      w: 380 * sx, h: 520 * sy, rotZ: rotZ - wingRot,
      billboard: false, alpha: 0.96,
      tint: [1.04 + hitFlash * 0.34, 0.68 + hitFlash * 0.34, 0.78 + hitFlash * 0.34],
      rimAmt: 0.55 + scorch * 0.45, rimColor: scorch > 0.2 ? [1.0, 0.82, 0.36] : [1.0, 0.16, 0.42],
      emissive: hitFlash * 0.24, ignoreFog: 0.24,
    });

    sprites.push({
      tex: 'deity_back_' + dFrame, x, y: y + Math.sin(at * 1.8 + 1.2) * 4.0, z: z - 34,
      w: baseW, h: baseH, rotZ, billboard: false, alpha: 0.95,
      tint: [baseTint[0] * 0.80, baseTint[1] * 0.78, baseTint[2] * 0.84],
      rimAmt: 0.38 + scorch * 0.42 + hitFlash * 0.38,
      rimColor: hitFlash > 0.3 ? [1.0, 0.96, 0.85] : (scorch > 0.15 ? [1.0, 0.78, 0.28] : [1.0, 0.14, 0.38]),
      emissive: hitFlash * 0.22 + scorch * 0.18, ignoreFog: 0.22,
    });
    sprites.push({
      tex: 'deity_core_' + dFrame, x, y, z, w: baseW, h: baseH, rotZ,
      billboard: false, depthThick: 20, alpha: 0.98, tint: baseTint,
      rimAmt: 0.52 + scorch * 0.46 + hitFlash * 0.45,
      rimColor: hitFlash > 0.3 ? [1.0, 0.98, 0.88] : (scorch > 0.15 ? [1.0, 0.84, 0.32] : [1.0, 0.18, 0.45]),
      emissive: hitFlash * 0.30 + scorch * 0.20, ignoreFog: 0.28,
    });
    const eyeP = 0.78 + 0.22 * Math.sin(at * 5.5);
    sprites.push({
      tex: 'deity_p2_emi_' + dFrame, x, y, z: z + 12, w: baseW, h: baseH, rotZ,
      billboard: false, additive: true, writeDepth: false,
      alpha: U.clamp(light * 0.34 * eyeP, 0.18, 0.84),
      tint: [1.0, 0.22, 0.42], emissive: 1.15, ignoreFog: 0.72,
    });
  }

  function pushContinuousSparks(extraParticles, at, cx, cy, cz, count, spread, riseSpeed, colA, colB, seed) {
    for (let i = 0; i < count; i++) {
      const s = seed + i * 5.71;
      const period = 0.85 + U.hash(s) * 0.95;
      const phase = ((at + U.hash(s + 1.1) * period) % period) / period;
      const ang = U.hash(s + 2.3) * Math.PI * 2 + phase * 1.4;
      const r = spread * (0.20 + 0.80 * phase);
      const px = cx + Math.cos(ang) * r;
      const py = Math.max(4, cy + phase * riseSpeed);
      const pz = cz + Math.sin(ang) * r * 0.72;
      const a = Math.sin(phase * Math.PI) * 0.88;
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
      const phi = (U.hash(s + 1.3) - 0.22) * Math.PI;
      const spd = speed * (0.45 + 0.85 * U.hash(s + 2.7));
      const vx = Math.cos(theta) * Math.cos(phi) * spd;
      const vy = Math.sin(phi) * spd + 72;
      const vz = Math.sin(theta) * Math.cos(phi) * spd * 0.72;
      const eff = dt + 0.015;
      const px = cx + vx * eff;
      const py = Math.max(3, cy + vy * eff - 210 * eff * eff);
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

  // 漫天逆飞/飘舞真 3D 炽金凤凰尾羽（近中远三层景深！）
  function pushRisingFeathers(fx3d, at, cx, cz, count, spreadX, spreadZ, minY, maxY, alphaScale, seed) {
    if (alphaScale <= 0.01) return;
    for (let i = 0; i < count; i++) {
      const s = seed + i * 6.13;
      const period = 3.8 + U.hash(s) * 4.2;
      const phase = ((at + U.hash(s + 1.1) * period) % period) / period;
      const bx = cx + (U.hash(s + 2.3) - 0.5) * spreadX;
      const bz = cz + (U.hash(s + 3.7) - 0.5) * spreadZ;
      const swayX = Math.sin(at * (1.1 + U.hash(s + 4.1) * 1.4) + s) * (24 + U.hash(s + 5.2) * 32);
      const y = U.lerp(minY, maxY, phase);
      const roll = Math.sin(at * (1.5 + U.hash(s + 6.3) * 1.8) + s) * 0.85 + (U.hash(s + 7.1) - 0.5) * 0.9;
      const a = Math.sin(phase * Math.PI) * alphaScale * (0.55 + 0.45 * U.hash(s + 8.3));
      const sz = 0.72 + U.hash(s + 9.2) * 0.85;
      fx3d.push({
        type: 'feather',
        x: bx + swayX, y, z: bz,
        w: 14 * sz, h: 36 * sz, roll,
        color: i % 3 === 0 ? [1.0, 0.92, 0.52] : [1.0, 0.68, 0.22],
        alpha: a, emissive: 1.15, param: s,
      });
    }
  }

  // 零鬼畜电影级金乌动作状态机（严格分离：0/1=舒展自然扇翅, 2=张喙怒鸣, 3=高速火焰箭冲刺，绝不4帧瞎循环！）
  function pickKinuFrame(at, mode, flapHz) {
    if (mode === 'arrow') return 'shiki_kinu_3';
    if (mode === 'cry') return 'shiki_kinu_2';
    // 自然舒缓扇翅节律（0 展翅占 56%，1 下拍占 44%，流畅绝不抽搐！）
    const hz = flapHz === undefined ? 2.8 : flapHz;
    const ph = (at * hz) % 1.0;
    return ph < 0.56 ? 'shiki_kinu_0' : 'shiki_kinu_1';
  }

  // 真 3D 妖神肉质吞噬触手（沿3D蛇形弧线蜿蜒伸出，末端可无缝衔接原版张口血盆巨齿蛇首！）
  function pushDeityTentacle(fx3d, sprites, at, opts) {
    const prog = U.clamp(opts.progress === undefined ? 1.0 : opts.progress, 0.02, 1.0);
    const segs = opts.segs || 26;
    const x0 = opts.x0, y0 = opts.y0, z0 = opts.z0;
    const x1 = opts.x1, y1 = opts.y1, z1 = opts.z1;
    const w0 = opts.w0 || 34;
    const w1 = opts.w1 || 14;
    const seed = opts.seed || 1.3;
    const ampX = opts.ampX === undefined ? 36 : opts.ampX;
    const ampY = opts.ampY === undefined ? 24 : opts.ampY;
    const archY = opts.archY === undefined ? 48 : opts.archY;
    const spd = opts.speed === undefined ? 4.2 : opts.speed;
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
      // 脉动粗细 + 根粗尖细自然形态
      const pulse = 1.0 + 0.12 * Math.sin(s * 18.0 - at * 6.5 + seed);
      const hw = U.lerp(w0, w1, Math.pow(s, 0.78)) * 0.5 * pulse;
      pts.push([px, py, pz, hw]);
      tipX = px; tipY = py; tipZ = pz;
    }

    fx3d.push({
      type: 'ribbon',
      pts,
      mode: 4, // 真 3D 妖神肉质触手着色器
      blend: 'alpha',
      color: opts.color || [0.84, 0.66, 0.76],
      alpha,
      emissive: 0.72 + scorch * 0.55,
      param: scorch,
    });

    // 末端无缝衔接原版巨神血盆巨齿吞噬口（精准裁取圆润蛇颅+森白獠牙血口 [0.64,0.16,1.0,0.96]，彻底消灭左侧直切边！）
    if (opts.hasMaw && prog > 0.25) {
      const mawSc = opts.mawSize || 88;
      const bitePulse = 1.0 + 0.08 * Math.sin(at * 11.0 + seed);
      // 沿触手末段切线略向前伸出半个脖颈，使粗壮3D肉质触手无缝包住蛇颅后缘！
      const prev = pts[Math.max(0, pts.length - 3)];
      const dx = tipX - prev[0], dy = tipY - prev[1], dz = tipZ - prev[2];
      const dl = Math.hypot(dx, dy, dz) || 1;
      const mx = tipX + (dx / dl) * 14;
      const my = tipY + (dy / dl) * 14;
      const mz = tipZ + (dz / dl) * 14;
      sprites.push({
        tex: 'serpent_maw',
        flipX: !!opts.flipMaw,
        x: mx, y: Math.max(4, my - mawSc * 0.46), z: mz + 5,
        w: mawSc * 1.04 * bitePulse, h: mawSc * bitePulse,
        rotZ: (opts.mawRot || 0.25) + Math.sin(at * 7.5 + seed) * 0.09,
        billboard: true, alpha: alpha * U.smoothstep(0.25, 0.45, prog),
        tint: [
          0.95 - scorch * 0.45,
          0.74 - scorch * 0.45,
          0.84 - scorch * 0.55,
        ],
        rimAmt: 0.55 + scorch * 0.55,
        rimColor: scorch > 0.2 ? [1.0, 0.58, 0.14] : [0.95, 0.14, 0.42],
        emissive: scorch * 0.45,
        ignoreFog: 0.45,
      });
    }
    return { tipX, tipY, tipZ };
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

  MV.buildAct4Timeline = function () {
    const D = 94.00;
    const TL = {
      duration: D,
      shots: [
        { id: 'M4-01', t0: 0.00,  t1: 14.00, label: '死灰余烬·天姬濒临再堕 × 巨神宣判百丈毒潮压境（零BGM真空）' },
        { id: 'M4-02', t0: 14.00, t1: 27.50, label: '局部留色孤鸟逆流急坠 × 过肩背影火盾硬抗百丈黑潮寸步不退' },
        { id: 'M4-03', t0: 27.50, t1: 38.00, label: '京都凌华圣石暖金回响 × 掀浪爆发垂直升镜冲向穹顶' },
        { id: 'M4-04', t0: 38.00, t1: 56.50, label: '绝命奥义「活命的晓光」× 中轴宏伟缓拉朝阳照殿 × 战败粉污褪尽' },
        { id: 'M4-05', t0: 56.50, t1: 70.50, label: '金乌回眸化尘永久消散 × 微距落羽触镡铸就「青金天姬」' },
        { id: 'M4-06', t0: 70.50, t1: 82.00, label: '24块碎窗倒流咔嚓拼合 × 完整撑地起身 × 第一人称睁眼抄刀炸色' },
        { id: 'M4-07', t0: 82.00, t1: 94.00, label: '踏碎地板青金龙卷震殿 × Boss POV 巨神惊骇后退半步 × 青金冲锋直通第五幕！' },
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
      const isRenka = speaker && speaker.indexOf('凌华') >= 0;
      const arr = Array.isArray(lines) ? lines : [lines];
      const prefix = (!isWhisper && speaker) ? `${speaker}：「` : '';
      const suffix = (!isWhisper && speaker) ? '」' : '';
      const color = isRenka ? '#ffe8a8' : (isWhisper ? '#ffb4d2' : '#e6f8ff');
      const glow = isRenka ? 'rgba(245, 178, 52, 0.90)' : (isWhisper ? 'rgba(235, 24, 96, 0.90)' : 'rgba(38, 185, 255, 0.85)');
      TL.dialogues.push({
        t0, t1, speaker: speaker || '', face: face || null,
        text: prefix + arr.join('\n') + suffix,
        cps: 28,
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
      TL.shakes.push({ t0, amp, dur, freq: freq || 30 });
    };
    const addRipple = (t, x, z, speed, strength) => {
      TL.ripples.push({ t, x, z, speed: speed || 280, strength: strength || 1.0 });
    };
    const addDust = (t, count, zMin, zMax, strength, seed) => {
      TL.dustBursts.push({ t, count, zMin, zMax, strength, seed: seed || Math.floor(t * 100) });
    };

    // ===================== 1. 顶部克制古卷技能横幅 =====================
    const BANNERS = [
      { t0: 16.50, t1: 20.60, text: '至高式神·金乌 — 残焰孤守', enemy: false, accent: '#ffbe48' },
      { t0: 36.20, t1: 45.20, text: '至高式神·金乌 — 绝命奥义 · 活命的晓光', enemy: false, accent: '#ffe985' },
      { t0: 66.40, t1: 70.10, text: '金乌遗焰融刃 — 神刀 · 青金天姬', enemy: false, accent: '#76f2ff' },
      { t0: 82.10, t1: 86.00, text: '神刀·天姬 × 金乌遗焰 — 晓光觉醒', enemy: false, accent: '#78f4ff' },
    ];

    // ===================== 2. 100% 纯情感沉浸台词（严禁任何玩家系统数值词！） =====================
    // M4-01：原版 Map 109 败北剧情实词化用
    addDlg(1.30,  3.15,  '', null, ['「…………咔嗒……咔嗒……」'], 'whisper');
    addDlg(3.25,  5.05,  '美铃', 'face_sad', ['天……天……姬……'], 'box');
    addDlg(5.65,  9.25,  '', null, ['「已经不行了吗？先前的那股威势到哪去了？」'], 'whisper');
    addDlg(9.55,  13.55, '', null, ['「想用曾经堕落过一次的刀击败吾吗……沉入淫气之海，彻底成为吾之物吧！！」'], 'whisper');

    // M4-02：孤鸟逆流挡浪
    addDlg(20.60, 24.40, '', null, ['「一只强弩之末的区区式神……妄想螳臂当车吗？碾碎它！！」'], 'whisper');

    // M4-03：凌华圣石托付暖金回响
    addDlg(28.30, 32.10, '凌华（回想）', 'face_renka_warm', ['以远古圣兽之名——请务必守护着她，平安归来……'], 'box');

    // M4-04：晓光破晓震慑淫神
    addDlg(48.80, 54.40, '', null, ['「什么……！？连吾的领域淫气都在一瞬间被净化殆尽……那只神鸟竟然燃尽了全部神魂？！」'], 'whisper');

    // M4-05：金乌回眸化尘告别 & 天姬清越重鸣
    addDlg(58.40, 62.60, '美铃', 'face_sad', ['金……乌……？等等……别走……！'], 'box');
    addDlg(66.50, 68.90, '', null, ['「——锵！！！」'], 'whisper');

    // M4-06：睁眼苏醒、抄刀立誓（绝不提“满血/0%淫气”！）
    addDlg(75.10, 78.30, '美铃', 'face_hero_tenhime', ['这份温暖……是金乌燃尽自己换来的黎明……'], 'box');
    addDlg(78.55, 81.90, '美铃', 'face_hero_tenhime', ['大家托付给我的信赖——还有你用命照亮的前路，我绝不会白费！！'], 'box');

    // M4-07：巨神见她重站起怒不可遏 & 美铃立誓对峙交棒第五幕（将“意识到能伤神”的高潮完整留给第五幕触手爆种弹飞！）
    addDlg(86.45, 89.20, '', null, ['「啧……一只蝼蚁式神竟坏了吾的好事……不过是苟延残喘，真以为重新站起来就有用了吗？！」'], 'whisper');
    addDlg(89.65, 93.65, '美铃', 'face_hero_tenhime', ['四季津穗琴——这一战，由我和天姬、还有金乌一起，在这里彻底画上句号！！'], 'box');

    // ===================== 3. 方案 A 原版情感四级跳配乐排程 =====================
    // 0.00 - 15.20s：绝对零 BGM 死寂真空（仅耳鸣衰减+殿堂阴风+巨神呼吸+刀身颤鸣）
    // 15.20 - 37.65s：原版悲壮哀歌 lonely_song.mp3（前三幕未用，悲壮孤勇护主！）
    TL.music.push({ src: 'asset/music/lonely_song.mp3', t0: 15.20, dur: 22.45, off: 0.0, vol: 0.50, fadeIn: 1.4, fadeOut: 0.55 });
    // 38.05 - 73.80s：原版《暁 / akatsuki.mp3》高潮华彩段 (80.0s起)，呼应「晓光」与第二幕天姬觉醒母题！
    TL.music.push({ src: 'asset/music/akatsuki.mp3', t0: 38.05, dur: 35.75, off: 80.0, vol: 0.54, fadeIn: 0.35, fadeOut: 2.2 });
    // 82.05 - 94.00s：原版和风史诗燃曲 wen_kamuy.mp3 32s 能量爆发段（+5.5dB 重鼓疾走，直通第五幕！）
    TL.music.push({ src: 'asset/music/wen_kamuy.mp3', t0: 82.05, dur: 12.20, off: 31.8, vol: 0.68, fadeIn: 0.12, fadeOut: 0.25 });

    // ===================== 4. 毫秒级精准声学与震屏排程 =====================
    // M4-01：死寂余烬 + 刀身衰弱颤鸣 + 巨神压境 + 巨型吞噬触手窜出直扑美铃
    addSfx(0.00,  'act4_abyss_drone',      0.78, 1.00, 13.5);
    addSfx(1.35,  'sword_rattle',          0.55, 0.86, 1.4);
    addSfx(2.35,  'sword_rattle',          0.46, 0.80, 1.2);
    addSfx(5.45,  'step_colossus_near',    0.72, 0.92); addShake(5.50, 14, 0.65, 24); addDust(5.55, 28, -900, -400, 0.85, 401);
    addSfx(9.35,  'act4_tentacle_lunge',   0.92, 1.00, 3.8); addShake(9.45, 14, 2.2, 24);
    addSfx(10.20, 'miasma_surge',          0.72, 0.92, 3.8); addShake(11.60, 12, 2.2, 26);

    // M4-02：孤鸟鸣破死寂 + 千钧一发俯冲劈退吞噬触手 + 4条巨触手与血矛狂猛砸盾
    addSfx(14.55, 'act4_kinu_defiant_cry', 0.96, 1.00); addShake(14.60, 12, 0.45, 34);
    addSfx(17.65, 'act4_tentacle_intercept', 1.00, 1.00); addShake(17.66, 26, 0.58, 42); addRipple(17.68, 236, -286, 320, 1.35);
    addSfx(19.35, 'act4_shield_strain',    0.92, 1.00, 4.6); addShake(19.40, 10, 4.0, 30);
    addSfx(20.40, 'act3_blood_pierce',     0.86, 1.02); addShake(20.42, 18, 0.28, 42);
    addSfx(21.65, 'act3_blood_pierce',     0.90, 0.96); addShake(21.67, 20, 0.30, 44);
    addSfx(22.85, 'act3_blood_pierce',     0.94, 0.90); addShake(22.87, 22, 0.34, 46);
    addSfx(23.75, 'act4_tentacle_lunge',   0.82, 1.08, 3.2);
    addSfx(24.10, 'act4_shield_strain',    0.84, 0.92, 3.4); addShake(24.20, 14, 3.0, 34);

    // M4-03：京都圣石风铃 + 掀浪爆发冲向穹顶
    addSfx(28.00, 'shrine_chime',          0.78, 1.10);
    addSfx(32.55, 'act4_kinu_defiant_cry', 1.00, 1.08);
    addSfx(32.75, 'act3_solar_burst',      0.92, 1.04, 2.2); addShake(32.78, 24, 0.72, 36); addRipple(32.78, 238, -280, 460, 1.40);
    addSfx(34.20, 'dash_whoosh',           0.84, 0.82, 2.4);

    // M4-04：绝命奥义「活命的晓光」圣辉降世 + 巨神灼痛哀嚎 + 双重治愈
    addSfx(38.00, 'act4_dawn_miracle',     1.00, 1.00); addShake(38.05, 24, 1.25, 28); addRipple(38.10, 0, -420, 960, 1.65); addDust(38.15, 42, -1200, -100, 1.10, 438);
    addSfx(43.20, 'deity_roar_pain',       0.72, 0.92, 3.2);
    addSfx(47.80, 'act4_dawn_heal',        0.92, 1.00);
    addSfx(51.80, 'act4_dawn_heal',        0.80, 1.08, 3.2);

    // M4-05：金乌化尘回眸 + 式神槽熄灭碎铃 + 最后尾羽融刀重燃青金天姬！
    addSfx(60.20, 'act4_feather_dissolve', 0.92, 1.00, 4.8);
    addSfx(66.35, 'blade_reborn',          0.96, 1.04); addShake(66.38, 16, 0.55, 38); addRipple(66.38, 212, -222, 340, 1.35);

    // M4-06：碎窗时间倒流咔嚓拼合 + 满血飙升 + 握刀太古重鼓铺垫
    addSfx(70.60, 'act4_ui_rewind_snap',   0.95, 1.00); addShake(71.68, 12, 0.24, 42);
    addSfx(77.55, 'sword_rattle',          0.84, 1.18, 0.9);
    addSfx(78.20, 'taiko_hit',             0.62, 0.92);
    addSfx(79.60, 'taiko_hit',             0.72, 0.96);
    addSfx(80.85, 'taiko_hit',             0.84, 1.02);

    // M4-07：踏碎地板青金冲天龙卷 + 巨神恼怒压境 + 振刀跨步立誓无缝交棒第五幕！
    addSfx(82.08, 'act4_awakening_surge',  1.00, 1.00); addShake(82.10, 30, 0.85, 44); addRipple(82.10, 218, -226, 520, 1.55); addDust(82.12, 48, -680, -60, 1.35, 482);
    addSfx(86.45, 'step_colossus_near',    0.92, 0.86); addShake(86.50, 22, 0.72, 26); addDust(86.52, 36, -950, -450, 1.20, 486);
    addSfx(89.48, 'act3_shadow_split',     0.90, 1.14); addShake(89.50, 16, 0.32, 46);
    addSfx(92.40, 'step_wood',             0.62, 1.04);

    // ===================== 5. 严格连贯的战斗数值轨迹 =====================
    const MIASMA_PTS = [
      [0.00, 96], [5.20, 97], [9.60, 98], [13.20, 99],
      [38.00, 99], [39.60, 74], [41.80, 40], [44.20, 10], [45.80, 0],
      [94.00, 0],
    ];
    const HERO_HP_PTS = [
      [0.00, 0], [71.70, 0], [73.15, 640], [94.00, 640],
    ];
    const HERO_MP_PTS = [
      [0.00, 0], [71.75, 0], [73.30, 360], [94.00, 360],
    ];

    // ===================== 6. 无状态逐帧场景导演求值器 =====================
    TL.evalState = function (t) {
      const realT = U.clamp(t, 0, D);
      // 37.65 - 38.00s 金乌抵顶微慢镜神圣停顿，强化晓光炸开一瞬的反差感！
      const at = realT;

      const sh = { sx: 0, sy: 0 };
      for (let i = 0; i < TL.shakes.length; i++) {
        const s = TL.shakes[i];
        const dt = realT - s.t0;
        if (dt >= 0 && dt <= s.dur) {
          const decay = Math.pow(1 - dt / s.dur, 1.7);
          sh.sx += Math.sin(realT * s.freq * Math.PI * 2 + i * 2.1) * s.amp * decay;
          sh.sy += Math.cos(realT * s.freq * 1.19 * Math.PI * 2 + i * 3.7) * s.amp * decay * 0.72;
        }
      }

      // 默认参数（承接第三幕结尾物理位置！）
      let camX = 278, camY = 22, camZ = -126;
      let tx = 248, ty = 30, tz = -242;
      let fov = 37, roll = 0;

      let heroX = 265, heroY = 0, heroZ = -245;
      let heroW = 92, heroH = 76;
      let heroSX = 1.0, heroSY = 1.0, heroRotZ = 0, heroFlipX = false;
      let heroTex = 'hero_kneel_9';
      let heroGlow = 0.04;
      let heroLightColor = [0.42, 0.88, 1.0];
      let showHero = true;

      let deityX = 0, deityZ = -740;
      let deityLight = 1.65;
      let deityColor = [0.95, 0.16, 0.42];
      let deityTremble = 0, deityHitFlash = 0, deityScorch = 0, deityWingSpread = 0;
      let showDeity = true;

      let fogDensity = 0.00056;
      let fogFrontZ = 180;
      let fogPink = 0.78;
      let volFogPink = 0.62;
      let fogHeightScale = 1.0;
      let fogClear = [0, 0, 0, 0];
      let fogSlash = [0, 0, 0, 0];
      let fogColorA = [0.52, 0.06, 0.22];
      let fogColorB = [0.96, 0.24, 0.54];
      let flashLight = [0.0, 0.0, 0.0];

      let bloomAmt = 0.85, chroma = 0.0, flash = 0.0, flashColor = [1.0, 0.96, 0.86];
      let vignette = 0.76, heartPulse = 0.0, exposure = 1.04, desat = 0.94, keepGold = 0.0;
      let fade = 1.0, radialZoom = 0.0;

      const sprites = [];
      const fx3d = [];
      const extraParticles = [];

      let heroPov = null;
      let bossPov = null;
      let dawnWash = null;
      let memoryFrame = null;
      let sceneTag = null;

      // 是否显示地板上脱手天姬（77.60s 起被美铃单手抄起后地板剑消失）
      let showFloorSword = realT < 77.60;
      let swordCrimson = 0.0;   // 0..1 濒临堕回赤姬的暗红裂纹与颤鸣
      let swordGoldAwake = 0.0; // 0..1 承接金乌最后尾羽后的青金双焰觉醒！

      // ===================== 各场次精确导演调度 =====================
      if (realT < 5.20) {
        // ---------- M4-01A (0.00 - 5.20s)：贴地凝视：濒临重堕的天姬与昏迷美铃 ----------
        const u = realT / 5.20;
        camX = U.lerp(278, 240, U.easeInOutCubic(u));
        camY = U.lerp(22, 19, u);
        camZ = U.lerp(-126, -148, U.easeInOutCubic(u));
        tx = U.lerp(248, 232, U.easeInOutCubic(u));
        ty = U.lerp(30, 23, u);
        tz = U.lerp(-242, -234, u);
        fov = U.lerp(37, 34, u);

        // 0.0s 零暗闪 100% 无缝一镜承接第三幕结尾！
        fade = 1.0;
        desat = 0.95;
        vignette = 0.84;
        heartPulse = 0.25 + 0.15 * Math.sin(realT * 2.2);

        // 脱手天姬衰弱颤鸣，暗红裂纹悄悄爬升
        swordCrimson = U.clamp((realT - 1.0) / 3.8, 0, 0.85);
        // 残焰金乌仍在高空优雅缓拍双翅盘旋（零鬼畜循环！）
        sprites.push({
          tex: pickKinuFrame(at, 'flap', 2.4),
          x: 235 + Math.sin(at * 1.4) * 6, y: 146 + Math.sin(at * 2.2) * 5, z: -268,
          w: 125, h: 110, billboard: true, alpha: 0.88,
          tint: [1.15, 0.86, 0.42], rimAmt: 0.85, rimColor: [1.0, 0.78, 0.24], emissive: 0.65,
        });

      } else if (realT < 14.00) {
        // ---------- M4-01B (5.20 - 14.00s)：极低大仰角巨神宣判 × 巨型妖神触手破雾探出准备吃掉昏迷美铃！ ----------
        const u = (realT - 5.20) / 8.80;
        if (realT < 9.30) {
          // 5.20 - 9.30s：仰拍威压逼近的巨神
          const su = (realT - 5.20) / 4.10;
          camX = U.lerp(186, 198, U.easeInOutCubic(su));
          camY = 26;
          camZ = U.lerp(-148, -138, su);
          tx = U.lerp(68, 86, su);
          ty = U.lerp(205, 185, su);
          tz = -620;
          fov = U.lerp(48, 51, su);
        } else {
          // 9.30 - 14.00s：侧后贴地压迫镜头！清晰收入右前昏迷伏地美铃、天姬，以及迎面蜿蜒扑来张开血盆巨口的妖神触手群！
          const su = (realT - 9.30) / 4.70;
          camX = U.lerp(148, 178, U.easeInOutCubic(su));
          camY = U.lerp(56, 46, su);
          camZ = U.lerp(-104, -124, U.easeInOutCubic(su));
          tx = U.lerp(178, 232, U.easeInOutCubic(su));
          ty = U.lerp(82, 54, su);
          tz = U.lerp(-420, -278, U.easeInOutCubic(su));
          fov = U.lerp(50, 44, su);
        }

        // 巨神从 -740 沉重倾压逼近至 -660
        deityZ = U.lerp(-740, -660, U.easeOutCubic(U.clamp((realT - 5.3) / 3.6, 0, 1)));
        deityWingSpread = U.smoothstep(8.2, 10.2, realT) * 0.75;
        deityLight = U.lerp(1.7, 2.8, U.smoothstep(8.5, 12.5, realT));
        swordCrimson = 0.85 + 0.15 * Math.sin(realT * 10);

        desat = U.lerp(0.94, 0.78, U.smoothstep(9.0, 13.5, realT));
        vignette = U.lerp(0.80, 0.88, u);
        heartPulse = 0.35 + 0.38 * U.smoothstep(9.3, 13.8, realT);

        // ★ 9.30s 起：3 条真 3D 妖神肉质吞噬触手从巨神躯干破雾疾窜探出，主触手张开森白巨齿血口直扑昏迷美铃准备一口吞噬！
        if (realT >= 9.30) {
          const tu = U.clamp((realT - 9.30) / 4.60, 0, 1);
          const lungeE = U.easeOutCubic(tu);
          volFogPink = U.lerp(0.58, 0.82, tu);
          fogFrontZ = U.lerp(180, -340, tu);
          // 远方翻涌暗粉毒雾浪墙作为触手背景压迫（居中严控宽 1040 位于大殿柱间 ±560 内零穿柱！）
          fx3d.push({
            type: 'wave', x: 20, y: 0, z: U.lerp(-620, -440, lungeE),
            w: 1040, h: 360 + tu * 70, rotY: 0.08,
            color: [0.76, 0.10, 0.38], alpha: 0.78 * U.smoothstep(9.3, 10.2, realT), emissive: 0.62, param: 1.4,
          });
          // 主触手 #1（最粗壮！末端带张开血盆巨齿的吞噬蛇首，直逼美铃头顶仅剩咫尺 (242, 68, -268)！）
          pushDeityTentacle(fx3d, sprites, at, {
            x0: 45, y0: 195, z0: -640,
            x1: 236, y1: 66, z1: -272,
            progress: U.lerp(0.12, 0.98, lungeE),
            w0: 54, w1: 42, ampX: 34, ampY: 22, archY: 72, speed: 4.5, seed: 1.7,
            hasMaw: true, mawSize: 90, mawRot: 0.34,
          });
          // 副触手 #2（贴地左包抄，试图卷住天姬与美铃左肩！）
          pushDeityTentacle(fx3d, sprites, at, {
            x0: -95, y0: 90, z0: -630,
            x1: 198, y1: 22, z1: -242,
            progress: U.lerp(0.08, 0.94, U.easeOutQuad(tu)),
            w0: 36, w1: 14, ampX: 42, ampY: 14, archY: 26, speed: 5.2, seed: 4.1,
            hasMaw: false,
          });
          // 副触手 #3（高空右翼包抄，封死上方退路！）
          pushDeityTentacle(fx3d, sprites, at, {
            x0: 165, y0: 245, z0: -640,
            x1: 295, y1: 92, z1: -275,
            progress: U.lerp(0.06, 0.92, U.easeOutQuad(tu)),
            w0: 34, w1: 14, ampX: 28, ampY: 20, archY: 64, speed: 4.8, seed: 7.3,
            hasMaw: false,
          });
          pushContinuousSparks(extraParticles, at, 220, 68, -290, 34, 180, 95, [0.95, 0.14, 0.48], [0.58, 0.08, 0.36], 4100);
        }

      } else if (realT < 19.20) {
        // ---------- M4-02A (14.00 - 19.20s)：局部留色孤鸟锐目锁定 × 千钧一发垂直俯冲劈飞吞噬巨口触手！ ----------
        deityZ = -660;
        deityWingSpread = 0.72;
        desat = 0.94;
        keepGold = 1.0; // ★ 灰白世界里，唯有金乌炽金残焰与火星燃烧留色！
        vignette = 0.76;
        volFogPink = 0.80;

        fx3d.push({
          type: 'wave', x: 20, y: 0, z: -435,
          w: 1040, h: 400, rotY: 0.08,
          color: [0.72, 0.10, 0.38], alpha: 0.78, emissive: 0.56, param: 2.1,
        });

        if (realT < 16.40) {
          // 14.00 - 16.40s：局部留色仰拍孤鸟锁定下方触手（14.55s起霸气定格张喙凤鸣 shiki_kinu_2，彻底零鬼畜！）
          const u = (realT - 14.00) / 2.40;
          camX = U.lerp(275, 255, U.easeOutCubic(u));
          camY = U.lerp(72, 86, u);
          camZ = U.lerp(-78, -96, u);
          tx = 235; ty = 205; tz = -268;
          fov = U.lerp(44, 38, U.easeOutCubic(u));

          // 下方背景仍可见正逼近美铃的巨型触手尖影
          pushDeityTentacle(fx3d, sprites, at, {
            x0: 45, y0: 195, z0: -640, x1: 248, y1: 62, z1: -264,
            progress: 0.98, w0: 46, w1: 26, ampX: 28, ampY: 18, archY: 72, speed: 4.5, seed: 1.7,
            hasMaw: true, mawSize: 96, mawRot: 0.36,
          });

          const kMode = realT >= 14.55 ? 'cry' : 'flap';
          sprites.push({
            tex: pickKinuFrame(at, kMode, 2.6),
            x: 235, y: 146 + Math.sin(at * 3.2) * 5, z: -268,
            w: 136, h: 120, billboard: true, alpha: 0.98,
            tint: [1.32, 0.96, 0.28], rimAmt: 0.95, rimColor: [1.0, 0.78, 0.14], emissive: 0.88, ignoreFog: 0.85,
          });
          pushContinuousSparks(extraParticles, at, 235, 195, -268, 34, 86, 55, [1.0, 0.76, 0.14], [1.0, 0.36, 0.06], 4201);
          pushRisingFeathers(fx3d, at, 235, -268, 10, 140, 70, 120, 255, 0.76, 4210);
        } else {
          // 16.40 - 19.20s：千钧一发！金乌化作炽金火焰箭 (shiki_kinu_3) 垂直急坠，17.65s 一翼狠劈逼近美铃的吞噬巨口触手将其砸偏焦退！
          const du = U.clamp((realT - 16.40) / 1.25, 0, 1); // 16.40 -> 17.65s 极速俯冲截击！
          const hitDt = realT - 17.65;
          const postU = U.clamp(hitDt / 1.55, 0, 1);

          const kx = realT < 17.65 ? U.lerp(245, 232, U.easeInQuad(du)) : U.lerp(232, 228, U.easeOutCubic(postU));
          const ky = realT < 17.65 ? U.lerp(138, 46, U.easeInQuad(du)) : (U.lerp(46, 36, U.easeOutCubic(postU)) + Math.sin(at * 3.5) * 3.0);
          const kz = realT < 17.65 ? U.lerp(-268, -288, U.easeInQuad(du)) : U.lerp(-288, -312, U.easeOutCubic(postU));

          // 侧低电影追踪机位：清晰收入上方俯冲而下的整只炽金火焰箭 + 下方正要咬住美铃的吞噬蛇口！
          camX = U.lerp(138, 286, U.easeInOutCubic(U.clamp((realT - 16.40) / 2.60, 0, 1)));
          camY = U.lerp(88, 64, U.easeInOutCubic(U.clamp((realT - 16.40) / 2.60, 0, 1)));
          camZ = U.lerp(-88, -92, U.clamp((realT - 16.40) / 2.60, 0, 1));
          tx = U.lerp(236, 224, U.clamp((realT - 16.40) / 2.60, 0, 1));
          ty = U.lerp(98, 74, U.clamp((realT - 16.40) / 2.60, 0, 1));
          tz = U.lerp(-268, -296, U.clamp((realT - 16.40) / 2.60, 0, 1));
          fov = 50;

          // ★ 巨型吞噬主触手：16.40->17.65s 血盆巨口死逼美铃仅距一寸；17.65s 被金乌一翼狠狠劈中焦黑惨退弹回高空！
          const recoilE = hitDt > 0 ? U.easeOutExpo(U.clamp(hitDt / 0.85, 0, 1)) : 0;
          const mawScorch = hitDt > 0 ? U.clamp(hitDt / 0.25, 0, 0.95) : 0;
          pushDeityTentacle(fx3d, sprites, at, {
            x0: 45, y0: 195, z0: -640,
            x1: U.lerp(244, 142, recoilE) + (hitDt > 0 ? Math.sin(at * 38) * 14 * (1 - postU * 0.6) : 0),
            y1: U.lerp(56, 178, recoilE),
            z1: U.lerp(-262, -395, recoilE),
            progress: 1.0, w0: 54, w1: 42, ampX: 24 + recoilE * 38, ampY: 18 + recoilE * 28,
            archY: 68 + recoilE * 40, speed: hitDt > 0 ? 11.0 : 5.0, seed: 1.7,
            hasMaw: true, mawSize: 90, mawRot: U.lerp(0.38, -0.58, recoilE), scorch: mawScorch,
          });
          // 副触手 #2 与 #3 同步被烈焰冲击波震退
          pushDeityTentacle(fx3d, sprites, at, {
            x0: -95, y0: 90, z0: -630,
            x1: U.lerp(202, 118, recoilE), y1: U.lerp(22, 72, recoilE), z1: U.lerp(-246, -370, recoilE),
            progress: 0.95, w0: 36, w1: 14, ampX: 38, ampY: 16, archY: 28, speed: 6.5, seed: 4.1,
            hasMaw: false, scorch: mawScorch * 0.7,
          });
          pushDeityTentacle(fx3d, sprites, at, {
            x0: 165, y0: 245, z0: -640,
            x1: U.lerp(292, 265, recoilE), y1: U.lerp(88, 170, recoilE), z1: U.lerp(-275, -390, recoilE),
            progress: 0.92, w0: 34, w1: 14, ampX: 28, ampY: 22, archY: 62, speed: 6.0, seed: 7.3,
            hasMaw: false, scorch: mawScorch * 0.65,
          });

          // 俯冲炽金烈焰拖尾（仅俯冲期 16.40 - 17.65s）
          if (realT < 17.75) {
            const pts = [];
            for (let k = 0; k <= 14; k++) {
              const s = U.lerp(Math.max(0, du - 0.55), du, k / 14);
              pts.push([
                U.lerp(235, 234, s),
                U.lerp(158, 48, s * s) + 52,
                U.lerp(-268, -288, s),
                U.lerp(5, 18, k / 14),
              ]);
            }
            fx3d.push({ type: 'ribbon', pts, mode: 0, color: [1.0, 0.76, 0.18], alpha: 0.88, emissive: 1.25, param: at * 6 });
          }

          // 17.65s 劈中吞噬主触手！炽金锋锐斜弧翼斩 + 焦烟爆裂火星 + 撑开残焰护盾！
          if (hitDt >= 0) {
            if (hitDt < 0.65) {
              const slU = hitDt / 0.65;
              fx3d.push({
                type: 'slash', x: 230, y: 78, z: -278, w: 245, h: 68,
                billboard: true, tilt: -0.42, color: [1.0, 0.80, 0.20], alpha: (1 - slU) * 0.95, emissive: 1.55,
                sweep: [slU * 0.35, Math.min(1, slU * 2.6)],
              });
            }
            fx3d.push({
              type: 'shock', x: 234, y: 34, z: -288, radius: 34 + postU * 210,
              color: [1.0, 0.76, 0.16], alpha: (1 - postU) * 0.88, emissive: 1.35,
            });
            pushSparkBurst(extraParticles, at, 17.65, 0.95, 232, 74, -280, 62, 320, [1.0, 0.86, 0.22], [1.0, 0.40, 0.06], 4290);
            pushSmokeBurst(sprites, at, 17.65, 1.10, 224, -295, 8, 115, 78, 0.65, [0.35, 0.22, 0.24]);
            if (hitDt > 0.25) {
              const shU = U.easeOutExpo(U.clamp((hitDt - 0.25) / 0.65, 0, 1));
              fx3d.push({
                type: 'fshield', x: kx - 14, y: 78, z: kz - 32,
                w: 205 * shU, h: 165 * shU, rotY: 0.18, tilt: 0.05, param: 0.10,
                color: [1.0, 0.72, 0.16], alpha: 0.86 * shU, emissive: 1.05,
              });
            }
          }

          // 金乌动作严格分状态：俯冲用火焰箭 shiki_kinu_3，劈中后 0.45s 怒鸣 shiki_kinu_2，随后自然舒展扇翅 0/1！
          const kMode = realT < 17.65 ? 'arrow' : (hitDt < 0.48 ? 'cry' : 'flap');
          sprites.push({
            tex: pickKinuFrame(at, kMode, 3.2),
            x: kx, y: ky, z: kz,
            w: 132, h: 116, rotZ: realT < 17.65 ? 0.52 : 0,
            billboard: true, alpha: 0.98,
            tint: [1.34, 0.96, 0.28], rimAmt: 0.95, rimColor: [1.0, 0.80, 0.16], emissive: 0.88, ignoreFog: 0.88,
          });
          pushContinuousSparks(extraParticles, at, kx, ky + 52, kz, 30, 74, 65, [1.0, 0.78, 0.16], [1.0, 0.38, 0.06], 4230);
        }

      } else if (realT < 27.50) {
        // ---------- M4-02B (19.20 - 27.50s)：4条巨型妖神触手 + 血矛狂猛抽打缠压火盾 × 金乌零鬼畜死战不退！ ----------
        deityZ = -660;
        deityWingSpread = 0.82;
        desat = 0.92;
        keepGold = 1.0; // 持续电影局部留色！
        volFogPink = 0.84;

        // 金乌被4条狂暴触手与血矛一步步压退，却死死护在美铃与天姬身前！
        const pushBack = U.easeInOutCubic(U.clamp((realT - 20.0) / 7.2, 0, 1));
        const kx = U.lerp(228, 238, pushBack);
        const ky = U.lerp(36, 30, pushBack) + Math.sin(at * 4.2) * 2.5;
        const kz = U.lerp(-312, -280, pushBack);
        const crackAmt = U.clamp((realT - 20.2) / 7.0, 0.14, 0.96);

        if (realT < 23.40) {
          // 19.20 - 23.40s：金乌过肩背影仰拍——4条巨型妖神触手张牙舞爪猛扑护盾 + 三柄血矛连轰！
          const su = (realT - 19.20) / 4.20;
          camX = U.lerp(295, 305, su);
          camY = U.lerp(66, 70, su);
          camZ = U.lerp(-148, -142, su);
          tx = U.lerp(135, 118, su);
          ty = U.lerp(112, 122, su);
          tz = -480;
          fov = 52;
        } else {
          // 23.40 - 27.50s：贴地左侧低机位横向平推！完整展现左侧4条妖神触手疯狂挤压龟裂火盾、中央孤鸟浴血硬扛、右后昏迷美铃！
          const su = (realT - 23.40) / 4.10;
          camX = U.lerp(68, 96, U.easeInOutCubic(su));
          camY = U.lerp(64, 58, su);
          camZ = U.lerp(-156, -144, su);
          tx = U.lerp(222, 236, su);
          ty = 72;
          tz = U.lerp(-284, -266, su);
          fov = 46;
        }

        // 远景背景暗粉黑潮（严控柱间不穿柱！）
        const waveZ = kz - 95;
        fx3d.push({
          type: 'wave', x: 20, y: 0, z: waveZ,
          w: 1040, h: 420, rotY: 0.09,
          color: [0.76, 0.10, 0.38], alpha: 0.80, emissive: 0.56, param: 1.9,
        });

        // ★ 4 条狂暴真 3D 妖神肉质触手从不同角度死死顶压、撕咬、抽打在金乌的残焰壁障外侧！
        const shX = kx - 16, shZ = kz - 34;
        const pressPulse = Math.sin(at * 5.2) * 10;
          // 触手 1：中上巨口主触手死咬护盾正中！
        pushDeityTentacle(fx3d, sprites, at, {
          x0: 35, y0: 210, z0: -640,
          x1: shX - 16 + pressPulse * 0.5, y1: 104, z1: shZ - 16,
          progress: 1.0, w0: 54, w1: 40, ampX: 32, ampY: 22, archY: 58, speed: 5.5, seed: 1.7,
          hasMaw: true, mawSize: 88, mawRot: 0.28, scorch: 0.42,
        });
        // 触手 2：左下贴地血口触手狂撞护盾下缘！
        pushDeityTentacle(fx3d, sprites, at, {
          x0: -115, y0: 88, z0: -635,
          x1: shX - 46, y1: 48, z1: shZ - 12 + pressPulse * 0.6,
          progress: 1.0, w0: 46, w1: 34, ampX: 38, ampY: 16, archY: 24, speed: 6.2, seed: 3.4,
          hasMaw: true, mawSize: 74, mawRot: -0.14, scorch: 0.35,
        });
        // 触手 3：右侧高弧包抄副触手试图绕过火盾偷袭后方美铃，被护盾外焰灼挡！
        pushDeityTentacle(fx3d, sprites, at, {
          x0: 175, y0: 250, z0: -640,
          x1: shX + 62, y1: 132 + Math.sin(at * 6.5) * 14, z1: shZ + 6,
          progress: 1.0, w0: 36, w1: 14, ampX: 28, ampY: 24, archY: 66, speed: 5.8, seed: 6.2,
          hasMaw: false, scorch: 0.48,
        });
        // 触手 4：左高抽打肉棘副触手！
        pushDeityTentacle(fx3d, sprites, at, {
          x0: -160, y0: 220, z0: -640,
          x1: shX - 58, y1: 146, z1: shZ - 18,
          progress: 1.0, w0: 34, w1: 13, ampX: 44, ampY: 22, archY: 52, speed: 6.6, seed: 8.9,
          hasMaw: false, scorch: 0.38,
        });

        // 3 柄血矛接连砸向火焰盾 (20.40 / 21.65 / 22.85s)
        const spearTimes = [20.40, 21.65, 22.85];
        let inSpearHit = false;
        for (let si = 0; si < spearTimes.length; si++) {
          const st0 = spearTimes[si];
          const sdt = realT - (st0 - 0.35);
          if (realT >= st0 && realT <= st0 + 0.42) inSpearHit = true;
          if (sdt >= 0 && sdt <= 0.78) {
            const spU = U.clamp(sdt / 0.35, 0, 1);
            const spFade = sdt < 0.35 ? 1.0 : (1 - (sdt - 0.35) / 0.43);
            const sx0 = (si - 1) * 120 + 60, sy0 = 260 - si * 25, sz0 = -580;
            const sx1 = U.lerp(sx0, shX, spU);
            const sy1 = U.lerp(sy0, 82 + (si - 1) * 16, spU);
            const sz1 = U.lerp(sz0, shZ, spU);
            fx3d.push({
              type: 'spear', x0: sx0, y0: sy0, z0: sz0, x1: sx1, y1: sy1, z1: sz1,
              width: 44 * spFade, param: 1.5 + si * 2.3, color: [0.95, 0.12, 0.30], alpha: spFade, emissive: 1.15,
            });
            pushSparkBurst(extraParticles, at, st0, 0.68, shX, 82, shZ, 42, 280, [1.0, 0.84, 0.22], [1.0, 0.42, 0.08], 4300 + si * 37);
          }
        }

        // 受压龟裂的真 3D 弧形炽金火翼壁障
        fx3d.push({
          type: 'fshield', x: shX, y: 78, z: shZ,
          w: 205, h: 168, rotY: 0.20, tilt: 0.06 + pushBack * 0.06,
          param: crackAmt, color: [1.0, 0.72, 0.16], alpha: 0.88, emissive: 1.12,
        });

        // ★ 彻底零鬼畜的金乌死守动作：平时用力自然扇翅 (0/1 @ 3.4Hz)，重击或后期死撑切为怒鸣 (2)，绝无 shiki_kinu_3！
        const kMode = (inSpearHit || (realT > 25.4 && realT < 26.8)) ? 'cry' : 'flap';
        const flicker = 0.88 + 0.12 * Math.sin(at * 18);
        sprites.push({
          tex: pickKinuFrame(at, kMode, 3.4),
          x: kx, y: ky, z: kz, w: 128, h: 112, rotZ: 0.05 * pushBack,
          billboard: true, alpha: 0.98,
          tint: [1.30 * flicker, 0.90 * flicker, 0.24], rimAmt: 0.95, rimColor: [1.0, 0.78, 0.14], emissive: 0.86, ignoreFog: 0.90,
        });
        pushContinuousSparks(extraParticles, at, shX + 6, 78, shZ + 6, 52, 115, 85, [1.0, 0.82, 0.18], [1.0, 0.38, 0.06], 4350);
        pushRisingFeathers(fx3d, at, kx, kz, 16, 175, 95, 24, 175, 0.86, 4370);

      } else if (realT < 38.00) {
        // ---------- M4-03 (27.50 - 38.00s)：圣石暖金回响 × 爆发烧退全部妖神触手 × 垂直升镜冲向穹顶！ ----------
        deityZ = -660;
        deityWingSpread = 0.78;

        if (realT < 32.50) {
          // M4-03A (27.50 - 32.50s)：左中完整金乌沉稳舒缓扇翅 -> 圣石共鸣昂首长鸣 × 右侧凌华暖金柔光叠影！
          const u = (realT - 27.50) / 5.00;
          camX = U.lerp(136, 152, U.easeInOutCubic(u));
          camY = U.lerp(82, 86, u);
          camZ = U.lerp(-144, -158, u);
          tx = 252; ty = 86; tz = -278;
          fov = U.lerp(42, 38, u);

          desat = U.lerp(0.92, 0.78, U.smoothstep(28.0, 32.2, realT));
          keepGold = 1.0;

          const rA = U.window(realT, 28.00, 32.20, 0.55, 0.65);
          if (rA > 0.01) {
            dawnWash = { alpha: 1.0, rayAlpha: 0.0, warmGlow: rA * 0.40, renkaAlpha: rA };
          }

          // 火盾外依然清晰可见紧紧顶压的巨型妖神触手
          pushDeityTentacle(fx3d, sprites, at, {
            x0: 35, y0: 210, z0: -640, x1: 212, y1: 102, z1: -326,
            progress: 1.0, w0: 46, w1: 24, ampX: 28, ampY: 20, archY: 56, speed: 4.8, seed: 1.7,
            hasMaw: true, mawSize: 90, mawRot: 0.28, scorch: 0.45,
          });
          pushDeityTentacle(fx3d, sprites, at, {
            x0: -115, y0: 88, z0: -635, x1: 184, y1: 52, z1: -324,
            progress: 1.0, w0: 40, w1: 20, ampX: 34, ampY: 16, archY: 22, speed: 5.2, seed: 3.4,
            hasMaw: true, mawSize: 76, mawRot: -0.14, scorch: 0.40,
          });
          fx3d.push({
            type: 'fshield', x: 222, y: 76, z: -312,
            w: 200, h: 164, rotY: 0.20, tilt: 0.12,
            param: 0.96, color: [1.0, 0.74, 0.20], alpha: 0.84, emissive: 1.15,
          });

          // 绝不鬼畜！温柔缓扇 (2.0Hz) -> 30.8s 圣石共鸣切为决意长鸣 shiki_kinu_2！
          const kMode = realT >= 30.80 ? 'cry' : 'flap';
          sprites.push({
            tex: pickKinuFrame(at, kMode, 2.0),
            x: 238, y: 32 + Math.sin(at * 2.8) * 2.5, z: -280,
            w: 128, h: 112, billboard: true, alpha: 0.98,
            tint: [1.32, 0.96, 0.30], rimAmt: 0.98, rimColor: [1.0, 0.86, 0.24], emissive: 0.92, ignoreFog: 0.92,
          });

          if (realT >= 30.40) {
            const cu = U.clamp((realT - 30.40) / 2.10, 0, 1);
            fx3d.push({
              type: 'star', x: 236, y: 84, z: -272, radius: 22 + cu * 62,
              param: at * 0.8, color: [1.0, 0.92, 0.45], alpha: cu * 0.92, emissive: 1.45,
            });
            fx3d.push({
              type: 'ring', x: 236, y: 84, z: -272, radius: U.lerp(120, 26, U.easeInOutCubic(cu)),
              tiltX: 1.42, tiltZ: 0.15, param: at * 3.0, color: [1.0, 0.88, 0.34], alpha: cu * 0.82, emissive: 1.25,
            });
          }
          pushContinuousSparks(extraParticles, at, 238, 78, -280, 40, 95, 78, [1.0, 0.86, 0.28], [1.0, 0.56, 0.12], 4410);
        } else {
          // M4-03B (32.50 - 38.00s)：太阳爆发烧飞4条妖神触手 × 化作火焰箭 (3) 垂直升镜冲向大殿穹顶 -> 抵顶展翼长鸣 (2)！
          const u = (realT - 32.50) / 5.50;
          desat = U.lerp(0.78, 0.54, u);
          keepGold = 1.0;

          const flyU = U.clamp((realT - 33.80) / 3.85, 0, 1);
          const flyE = U.easeInOutCubic(flyU);
          const kx = U.lerp(238, 0, flyE);
          const ky = U.lerp(42, 345, Math.pow(flyE, 0.88));
          const kz = U.lerp(-280, -420, flyE);

          camX = U.lerp(168, 0, U.easeInOutCubic(U.clamp((realT - 33.4) / 4.2, 0, 1)));
          camY = U.lerp(72, 235, U.easeInOutCubic(u));
          camZ = U.lerp(-65, 38, U.easeInOutCubic(u));
          tx = U.lerp(210, 0, flyE);
          ty = ky + 72;
          tz = U.lerp(-290, -420, flyE);
          fov = U.lerp(46, 50, u);

          // 32.50 - 35.00s：4条妖神触手被太阳爆发轰然烧焦弹飞回撤！
          if (realT < 35.20) {
            const bu = U.clamp((realT - 32.60) / 2.60, 0, 1);
            const be = U.easeOutCubic(bu);
            pushDeityTentacle(fx3d, sprites, at, {
              x0: 35, y0: 210, z0: -640,
              x1: U.lerp(212, 80, be), y1: U.lerp(102, 240, be), z1: U.lerp(-326, -590, be),
              progress: 1 - bu * 0.65, w0: 46, w1: 24, ampX: 48, ampY: 32, archY: 60, speed: 12.0, seed: 1.7,
              hasMaw: true, mawSize: 88, mawRot: -0.55, scorch: 0.96, alpha: 1 - bu,
            });
            pushDeityTentacle(fx3d, sprites, at, {
              x0: -115, y0: 88, z0: -635,
              x1: U.lerp(184, -40, be), y1: U.lerp(52, 130, be), z1: U.lerp(-324, -580, be),
              progress: 1 - bu * 0.65, w0: 40, w1: 18, ampX: 52, ampY: 26, archY: 30, speed: 11.5, seed: 3.4,
              hasMaw: true, mawSize: 72, mawRot: -0.45, scorch: 0.94, alpha: 1 - bu,
            });
          }

          if (realT < 34.20) {
            const su = U.clamp((realT - 32.70) / 1.50, 0, 1);
            fx3d.push({
              type: 'shock', x: 238, y: 24, z: -280, radius: 60 + su * 440,
              color: [1.0, 0.84, 0.24], alpha: (1 - su) * 0.90, emissive: 1.45,
            });
          }

          if (flyU > 0.02) {
            const pts = [];
            for (let k = 0; k <= 18; k++) {
              const s = U.lerp(Math.max(0, flyU - 0.50), flyU, k / 18);
              const se = U.easeInOutCubic(s);
              pts.push([
                U.lerp(238, 0, se),
                U.lerp(42, 345, Math.pow(se, 0.88)) + 56,
                U.lerp(-280, -420, se),
                U.lerp(6, 26, k / 18),
              ]);
            }
            fx3d.push({ type: 'ribbon', pts, mode: 0, color: [1.0, 0.84, 0.28], alpha: 0.84, emissive: 1.35, param: at * 5 });
          }

          const chargeU = U.clamp((realT - 36.80) / 1.20, 0, 1);
          const coreGlow = 1.0 + chargeU * 0.9;
          if (chargeU > 0.02) {
            fx3d.push({
              type: 'orb', x: kx, y: ky + 62, z: kz, radius: 48 + chargeU * 88,
              color: [1.0, 0.86, 0.34], alpha: chargeU * 0.72, emissive: 1.25, param: at * 2,
            });
            flashLight = [chargeU * 0.9, chargeU * 0.68, chargeU * 0.22];
          }

          // 严格按物理运动选帧：掀浪爆发用长鸣 (2)，冲天过程用火焰箭 (3) 顺时针转至 -1.42 精准斜指左上穹顶，抵顶展开用长鸣 (2)！
          const isAscending = realT >= 33.80 && realT < 36.65;
          const kMode = isAscending ? 'arrow' : 'cry';
          sprites.push({
            tex: pickKinuFrame(at, kMode, 3.0),
            x: kx, y: ky, z: kz,
            w: 146 * (1 + chargeU * 0.28), h: 128 * (1 + chargeU * 0.28),
            rotZ: isAscending ? -1.42 : 0,
            billboard: true, alpha: 1.0,
            tint: [1.24 * coreGlow, 0.96 * coreGlow, 0.38 * coreGlow],
            rimAmt: 1.0, rimColor: [1.0, 0.90, 0.42], emissive: 0.95 + chargeU * 0.5, ignoreFog: 0.96,
          });
          pushContinuousSparks(extraParticles, at, kx, ky + 62, kz, 62, 145, 130, [1.0, 0.90, 0.38], [1.0, 0.58, 0.12], 4480);
          pushRisingFeathers(fx3d, at, kx, kz, 20, 260, 180, Math.max(20, ky - 110), ky + 170, 0.85, 4490);
        }

      } else if (realT < 56.50) {
        // ---------- M4-04 (38.00 - 56.50s)：绝命奥义「活命的晓光」× 高耸日轮照亮千年黑殿 × 战败粉污褪尽！ ----------
        const purgeU = U.clamp((realT - 38.20) / 6.20, 0, 1);
        volFogPink = U.lerp(0.84, 0.0, U.easeOutCubic(purgeU));
        fogPink = U.lerp(0.75, 0.0, U.easeOutCubic(purgeU));
        fogDensity = U.lerp(0.00056, 0.00018, U.easeOutCubic(purgeU));
        desat = U.lerp(0.54, 0.0, U.easeOutCubic(U.clamp((realT - 38.00) / 2.40, 0, 1)));
        keepGold = U.lerp(1.0, 0.0, U.clamp((realT - 38.00) / 2.40, 0, 1));

        // 暖金宏伟圣光普照整座千年黑殿（严格控制高光不白爆，完整展现原版火羽朝阳纹理与下方巨神全貌！）
        const sunInt = U.smoothstep(38.00, 39.20, realT) * (1 - U.smoothstep(54.2, 56.5, realT) * 0.35);
        flashLight = [1.18 * sunInt, 0.86 * sunInt, 0.34 * sunInt];
        exposure = 1.03 + sunInt * 0.06;
        bloomAmt = 0.76 + sunInt * 0.12;
        vignette = U.lerp(0.66, 0.34, sunInt);
        if (realT < 38.60) {
          flash = Math.exp(-(realT - 38.00) * 6.5) * 0.65;
          flashColor = [1.0, 0.94, 0.72];
        }

        // 巨神被晓光灼伤被迫后仰退避至 -720
        deityZ = U.lerp(-660, -718, U.easeOutCubic(U.clamp((realT - 38.2) / 4.5, 0, 1)));
        deityScorch = sunInt * 0.72;
        deityHitFlash = realT < 41.0 ? Math.exp(-(realT - 38.0) * 1.8) * 0.55 : 0;
        deityTremble = realT < 44.5 ? (1 - (realT - 38.0) / 6.5) * 6.0 : 0;
        deityWingSpread = 0.35;

        // 高悬神殿天穹正中的耀世炽金火羽朝阳（升至 y=315 绝不挡住巨神脸部，保留原版 活命の暁光.png 细腻火羽日冕花纹！）
        const sunSc = U.easeOutExpo(U.clamp((realT - 38.00) / 2.40, 0, 1));
        const sunPulse = 1.0 + Math.sin(at * 2.1) * 0.03;
        sprites.push({
          tex: 'fx_dawn_sun',
          x: 0, y: 315, z: -455,
          w: 470 * sunSc * sunPulse, h: 352 * sunSc * sunPulse,
          billboard: true, additive: true, writeDepth: false,
          alpha: 0.82 * sunInt, tint: [1.12, 0.86, 0.42], emissive: 0.62, ignoreFog: 0.98,
        });
        fx3d.push({
          type: 'sun', x: 0, y: 492, z: -450, radius: 185 * sunSc * sunPulse,
          color: [1.0, 0.76, 0.22], alpha: 0.54 * sunInt, emissive: 0.74, param: at * 0.5,
        });

        // 10 道大教堂丁达尔体积圣光柱（God Rays）自高空朝阳扇形倾泻穿过朱红大柱群！
        const rayTargets = [
          [-380, 0, -520, 120], [-230, 0, -420, 110], [-95, 0, -340, 115],
          [60, 0, -320, 118], [220, 0, -255, 130], [340, 0, -380, 118],
          [-290, 0, -200, 110], [265, 0, -245, 145], [-120, 0, -580, 125], [140, 0, -610, 125],
        ];
        for (let ri = 0; ri < rayTargets.length; ri++) {
          const rt = rayTargets[ri];
          fx3d.push({
            type: 'godray',
            x0: 0, y0: 495, z0: -452,
            x1: rt[0], y1: rt[1], z1: rt[2],
            width: rt[3] * sunSc,
            color: ri === 7 ? [1.0, 0.90, 0.48] : [1.0, 0.80, 0.34],
            alpha: (ri === 7 ? 0.30 : 0.16) * sunInt,
            emissive: 0.65, param: ri * 1.7,
          });
        }

        // 38.00 - 42.50s：两重横扫殿堂柱间的真 3D 炽金日冕净化冲击环！
        if (realT < 42.60) {
          const r1 = U.clamp((realT - 38.00) / 3.40, 0, 1);
          fx3d.push({
            type: 'shock', x: 0, y: 24, z: -420, radius: 80 + U.easeOutCubic(r1) * 460,
            color: [1.0, 0.82, 0.28], alpha: (1 - r1) * 0.82, emissive: 1.15,
          });
          const r2 = U.clamp((realT - 38.80) / 3.60, 0, 1);
          if (r2 > 0) {
            fx3d.push({
              type: 'shock', x: 0, y: 120, z: -420, radius: 60 + U.easeOutCubic(r2) * 460,
              color: [1.0, 0.88, 0.48], alpha: (1 - r2) * 0.68, emissive: 0.98,
            });
          }
        }

        // 漫天逆飞金红羽雪与暖金浮尘（近中远三层景深！）
        pushRisingFeathers(fx3d, at, 30, -320, 44, 780, 680, 12, 490, 0.86 * sunInt, 4500);
        pushContinuousSparks(extraParticles, at, 40, 35, -340, 120, 480, 300, [1.0, 0.90, 0.46], [1.0, 0.68, 0.20], 4550);

        // 原版 活命の暁光２ 极克制柔和暖炽天光层
        dawnWash = {
          alpha: 1.0,
          rayAlpha: U.smoothstep(39.8, 42.8, realT) * (1 - U.smoothstep(54.5, 56.5, realT) * 0.5) * 0.65,
          warmGlow: sunInt * 0.58,
          renkaAlpha: 0.0,
        };

        if (realT < 47.00) {
          // M4-04A (38.00 - 47.00s)：★ V6.0 严守殿门内侧 (camZ <= 118, 离 z=+165 木门保留 47 尺安全净空！) 的广角宏阔中轴后拉全景！
          const su = (realT - 38.00) / 9.00;
          const se = U.easeInOutCubic(su);
          camX = 0;
          camY = U.lerp(225, 172, se);
          camZ = U.lerp(-28, 118, se);
          tx = 0;
          ty = U.lerp(365, 280, se);
          tz = -455;
          fov = U.lerp(56, 68, se);
        } else {
          // M4-04B (47.00 - 56.50s)：温和俯降贴近右前参道美铃，原版双重治愈圣光洗礼 + 战败粉色染污逐帧褪尽！
          const su = (realT - 47.00) / 9.50;
          const se = U.easeInOutCubic(su);
          camX = U.lerp(148, 222, se);
          camY = U.lerp(96, 42, se);
          camZ = U.lerp(-45, -134, se);
          tx = U.lerp(235, 256, se);
          ty = U.lerp(42, 30, se);
          tz = U.lerp(-255, -242, se);
          fov = U.lerp(46, 36, se);

          // 原版双重治愈光柱 (fx_heal_0..2) + 真 3D 翡翠圣金双螺旋光流围绕伏地美铃升腾！
          const healWin1 = U.window(realT, 47.60, 52.00, 0.35, 0.65);
          const healWin2 = U.window(realT, 51.60, 56.20, 0.35, 0.75);
          const hVis = Math.max(healWin1, healWin2);
          if (hVis > 0.01) {
            const hf = Math.floor(at * 8.0) % 3;
            sprites.push({
              tex: 'fx_heal_' + hf, x: heroX, y: 4, z: heroZ + 6,
              w: 138, h: 175, billboard: true, additive: true, writeDepth: false,
              alpha: hVis * 0.74, tint: [1.0, 0.94, 0.68], emissive: 0.92, ignoreFog: 0.95,
            });
            fx3d.push({
              type: 'helix', x: heroX, y0: 4, y1: 160, z: heroZ,
              r0: 54, r1: 32, turns: 2.6, segs: 56, progress: 1.0,
              width: 8, widthEnd: 2.5, spin: 2.6, mode: 0,
              color: [0.45, 0.96, 0.68], alpha: hVis * 0.78, emissive: 0.96,
            });
            fx3d.push({
              type: 'helix', x: heroX, y0: 8, y1: 175, z: heroZ,
              r0: 44, r1: 24, turns: 2.6, segs: 56, progress: 1.0,
              phase: Math.PI, width: 7.5, widthEnd: 2.5, spin: -2.4, mode: 0,
              color: [1.0, 0.86, 0.38], alpha: hVis * 0.78, emissive: 1.02,
            });
            // 战败粉色染污化作丝缕淡粉烟尘从美铃体表蒸腾剥离！
            const pinkSmokeAmt = 1 - U.clamp((realT - 48.0) / 5.5, 0, 1);
            if (pinkSmokeAmt > 0.05) {
              pushContinuousSparks(extraParticles, at, heroX, 24, heroZ, Math.round(32 * pinkSmokeAmt), 52, 95, [1.0, 0.44, 0.78], [0.95, 0.68, 0.88], 4590);
            }
          }

          // ★ 核心蜕变：美铃从粉色战败态 hero_kneel_9 -> 3 -> 2 -> 1 -> 纯净正常本色 hero_kneel_0！
          if (realT < 49.00) heroTex = 'hero_kneel_9';
          else if (realT < 50.40) heroTex = 'hero_kneel_3';
          else if (realT < 51.80) heroTex = 'hero_kneel_2';
          else if (realT < 53.20) heroTex = 'hero_kneel_1';
          else heroTex = 'hero_kneel_0';

          heroGlow = U.lerp(0.08, 0.55, su);
          heroLightColor = [1.0, 0.90, 0.52];
        }

      } else if (realT < 70.50) {
        // ---------- M4-05 (56.50 - 70.50s)：金乌回眸化尘永久消散 × 微距最后尾羽触镡铸青金天姬！ ----------
        deityZ = -720;
        volFogPink = 0.0; fogPink = 0.0; fogDensity = 0.00018;
        desat = 0.0;
        heroTex = 'hero_kneel_0';
        heroGlow = 0.38;
        heroLightColor = [1.0, 0.90, 0.55];

        if (realT < 63.00) {
          // M4-05A (56.50 - 63.00s)：★ 修复双人同框！上方半透明温柔回眸的金乌 (y=68..174) + 下方呼唤挽留的纯净美铃！
          const u = (realT - 56.50) / 6.50;
          camX = U.lerp(168, 158, U.easeInOutCubic(u));
          camY = U.lerp(72, 76, u);
          camZ = U.lerp(-42, -52, u);
          tx = 242; ty = 78; tz = -250;
          fov = 44;

          const dissolveU = U.clamp((realT - 58.80) / 2.90, 0, 1);
          const kAlpha = U.clamp(0.86 * (1 - U.easeInQuad(dissolveU)), 0, 0.86);
          const ky = U.lerp(82, 68, U.easeOutCubic(Math.min(1, u * 1.5))) + Math.sin(at * 2.2) * 3.0;
          // 58.6 - 61.5s：温柔低首回望下方苏醒的美铃！
          const lookDownRot = U.smoothstep(58.4, 59.8, realT) * 0.20;

          if (kAlpha > 0.01) {
            // 告别期仅温柔慢拍最后两下翅，最后宁静定格 shiki_kinu_0 低首温柔回望！
            const kTex = realT < 59.0 ? pickKinuFrame(at, 'flap', 1.6) : 'shiki_kinu_0';
            sprites.push({
              tex: kTex,
              x: 232, y: ky, z: -255, w: 120, h: 106, rotZ: lookDownRot,
              billboard: true, alpha: kAlpha,
              tint: [1.22, 0.98, 0.52], rimAmt: 0.92, rimColor: [1.0, 0.90, 0.42], emissive: 0.72 + dissolveU * 0.55, ignoreFog: 0.95,
            });
          }
          // 金乌躯体一寸寸剥落成的漫天流萤星尘！
          const dustCnt = realT < 61.8 ? Math.round(35 + dissolveU * 85) : Math.round(95 * (1 - (realT - 61.8) / 1.5));
          pushContinuousSparks(extraParticles, at, 232, ky + 48, -255, Math.max(14, dustCnt), 88 + dissolveU * 95, 115, [1.0, 0.94, 0.58], [1.0, 0.72, 0.26], 4620);
          pushRisingFeathers(fx3d, at, 236, -250, 22, 260, 190, 16, 220, 0.72 * (1 - u * 0.35), 4640);
          dawnWash = { alpha: 1.0, rayAlpha: 0.16 * (1 - u * 0.6), warmGlow: 0.36 * (1 - u * 0.4), renkaAlpha: 0.0 };
          flashLight = [0.62 * (1 - u * 0.45), 0.48 * (1 - u * 0.45), 0.20 * (1 - u * 0.45)];
        } else {
          // M4-05B (63.00 - 70.50s)：贴地微距跟拍「最后一片炽亮尾羽」优雅 S 弧飘落轻触天姬护手 -> 青金天姬诞生！
          const fallU = U.clamp((realT - 63.00) / 3.35, 0, 1);
          const fallE = U.easeInOutSine(fallU);
          const fx = U.lerp(230, 212, fallE) + Math.sin(fallU * Math.PI * 2.0) * 14 * (1 - fallU);
          const fy = U.lerp(106, 22, fallE);
          const fz = U.lerp(-255, -222, fallE);

          const settleU = U.clamp((realT - 66.35) / 4.15, 0, 1);
          camX = U.lerp(196, 198, fallE) + settleU * 8;
          camY = U.lerp(66, 28, fallE) + settleU * 4;
          camZ = U.lerp(-128, -132, fallE);
          tx = U.lerp(fx, 222, Math.min(1, fallU * 1.15));
          ty = U.lerp(fy, 24, Math.min(1, fallU * 1.15));
          tz = U.lerp(fz, -228, Math.min(1, fallU * 1.15));
          fov = U.lerp(36, 33, fallE);

          // 飘落的最后一片炽亮凤凰尾羽（66.35s 触碰刀镡后化光融入刀身！）
          if (realT < 66.85) {
            const fFade = realT < 66.35 ? 1.0 : Math.max(0, 1 - (realT - 66.35) / 0.50);
            fx3d.push({
              type: 'feather', x: fx, y: fy, z: fz,
              w: 18, h: 46, roll: Math.sin(fallU * Math.PI * 2.2) * 0.65 + 0.35,
              color: [1.0, 0.88, 0.34], alpha: fFade, emissive: 1.35, param: 7.7,
            });
            fx3d.push({
              type: 'star', x: fx, y: fy, z: fz + 2, radius: 16 * fFade,
              param: at * 1.8, color: [1.0, 0.94, 0.62], alpha: 0.65 * fFade, emissive: 1.15,
            });
            pushContinuousSparks(extraParticles, at, fx, fy, fz, 16, 22, 24, [1.0, 0.92, 0.46], [1.0, 0.68, 0.18], 4680);
          }

          // 66.35s 触镡融刀爆发青金涟漪！暗红裂纹彻底逼碎，青金天姬诞生！
          if (realT < 66.35) {
            swordCrimson = 0.55 * (1 - fallU * 0.4);
          } else {
            swordCrimson = Math.max(0, 0.35 * (1 - settleU * 4.5));
            swordGoldAwake = U.easeOutCubic(Math.min(1, settleU * 2.8));
            if (settleU < 0.55) {
              const ru = settleU / 0.55;
              fx3d.push({
                type: 'shock', x: 212, y: 8, z: -222, radius: 14 + ru * 175,
                color: [0.22, 0.88, 1.0], alpha: (1 - ru) * 0.85, emissive: 1.10,
              });
              fx3d.push({
                type: 'shock', x: 212, y: 12, z: -222, radius: 10 + ru * 135,
                color: [1.0, 0.80, 0.24], alpha: (1 - ru) * 0.80, emissive: 1.10,
              });
            }
            if (realT < 66.85) {
              flash = Math.exp(-(realT - 66.35) * 9.5) * 0.42;
              flashColor = [0.78, 0.96, 1.0];
            }
            flashLight = [0.36 * swordGoldAwake, 0.72 * swordGoldAwake, 0.88 * swordGoldAwake];
            pushSparkBurst(extraParticles, at, 66.35, 1.15, 212, 22, -222, 48, 200, [0.28, 0.90, 1.0], [1.0, 0.82, 0.26], 4695);
          }
          pushContinuousSparks(extraParticles, at, 225, 45, -240, 26, 140, 68, [1.0, 0.88, 0.42], [0.35, 0.90, 1.0], 4699);
        }

      } else if (realT < 82.00) {
        // ---------- M4-06 (70.50 - 82.00s)：碎窗倒流重组 × 完整撑地起身 × Hero POV 睁眼 × 抄刀炸色！ ----------
        deityZ = -720;
        volFogPink = 0.0; fogPink = 0.0; fogDensity = 0.00018;
        desat = 0.0;
        swordGoldAwake = 1.0;

        if (realT < 74.50) {
          // M4-06A (70.50 - 74.50s)：★ 退至 z=-72 留足 170 尺舒展空间，完整展现伏地 -> 撑地 -> 站直 + 24 块碎窗咔嚓拼合！
          const u = (realT - 70.50) / 4.00;
          camX = U.lerp(205, 222, U.easeInOutCubic(u));
          camY = U.lerp(46, 56, U.easeInOutCubic(u));
          camZ = U.lerp(-78, -70, u);
          tx = U.lerp(240, 248, u);
          ty = U.lerp(44, 52, U.easeInOutCubic(u));
          tz = -240;
          fov = 42;

          // ★ 完整无跳帧撑地起身动作链！
          if (realT < 72.10) {
            const qu = (realT - 70.50) / 1.60;
            heroTex = 'hero_kneel_0';
            heroW = 92; heroH = 76;
            heroSY = U.lerp(1.0, 1.08, qu);
            heroY = qu * 3.5;
          } else if (realT < 73.35) {
            const su = (realT - 72.10) / 1.25;
            heroTex = 'hero_purify_0';
            heroW = 104; heroH = 88;
            heroSX = U.lerp(1.10, 1.0, U.easeOutCubic(su));
            heroSY = U.lerp(0.72, 0.96, U.easeOutCubic(su));
            heroY = 0;
          } else {
            const stU = (realT - 73.35) / 1.15;
            heroTex = 'hero_idle_' + (Math.floor(at * 5.0) % 4);
            heroW = 104; heroH = 88;
            heroSY = U.lerp(0.96, 1.0, U.easeOutQuad(stU));
          }

          heroGlow = 0.65;
          heroLightColor = [0.42, 0.92, 1.0];
          if (realT >= 71.68) {
            const hu = U.clamp((realT - 71.68) / 1.80, 0, 1);
            fx3d.push({
              type: 'ring', x: heroX, y: 6, z: heroZ, radius: U.lerp(18, 92, U.easeOutExpo(hu)),
              color: [0.32, 0.92, 1.0], alpha: (1 - hu) * 0.82, emissive: 1.05,
            });
          }
          pushContinuousSparks(extraParticles, at, 238, 45, -236, 40, 130, 88, [0.38, 0.92, 1.0], [1.0, 0.84, 0.30], 4710);

        } else if (realT < 77.60) {
          // M4-06B 前半 (74.50 - 77.60s)：美铃第一人称睁眼视角（Hero POV: 'wake_open'）——清澈抬眸锁定巨神与漫天金羽！
          const u = (realT - 74.50) / 3.10;
          showHero = false;
          // 提前自然抬眸（u=0.18 起抬起），先映入清晰青金刀柄再一举映入满天金羽与千年黑殿深处的巨神全貌！
          const lookUp = U.easeInOutCubic(U.clamp((u - 0.16) / 0.62, 0, 1));
          camX = U.lerp(246, 218, lookUp);
          camY = U.lerp(46, 68, lookUp);
          camZ = U.lerp(-232, -220, lookUp);
          tx = U.lerp(212, 12, lookUp);
          ty = U.lerp(24, 225, lookUp);
          tz = U.lerp(-222, -680, lookUp);
          fov = U.lerp(44, 50, lookUp);

          heroPov = { alpha: 1.0, mode: 'wake_open', progress: u, speedLines: 0 };
          pushRisingFeathers(fx3d, at, 120, -380, 28, 480, 360, 24, 300, 0.84, 4740);
          pushContinuousSparks(extraParticles, at, 160, 60, -320, 48, 240, 105, [1.0, 0.90, 0.42], [0.42, 0.92, 1.0], 4745);

        } else {
          // M4-06B 后半 (77.60 - 82.00s)：★ 退至 z=-76 舒展全身中景——跨步抄起青金天姬，全身与完整发光刃锋英姿毕现！
          const u = (realT - 77.60) / 4.40;
          heroX = 218; heroZ = -226; heroY = 0;
          heroTex = 'hero_purify_5';
          heroW = 104; heroH = 88;
          heroGlow = 0.95;
          heroLightColor = [0.45, 0.92, 1.0];

          camX = U.lerp(212, 216, u);
          camY = U.lerp(48, 52, u);
          camZ = U.lerp(-74, -84, U.easeOutCubic(u));
          tx = 218; ty = 48; tz = -226;
          fov = U.lerp(43, 40, U.easeOutCubic(u));

          exposure = 1.12;
          bloomAmt = 0.86;
          vignette = 0.42;
          flashLight = [0.38, 0.76, 0.90];

          // 纤细高饱和青天蓝 × 炽金双焰环流（绝不发白遮脸！）
          fx3d.push({
            type: 'ring', x: heroX, y: 5, z: heroZ, radius: 52 + Math.sin(at * 4.5) * 5,
            color: [0.22, 0.88, 1.0], alpha: 0.62, emissive: 0.95, param: at * 2.5,
          });
          fx3d.push({
            type: 'helix', x: heroX, y0: 8, y1: 105, z: heroZ,
            r0: 44, r1: 30, turns: 1.8, segs: 44, progress: 1.0,
            width: 5.5, widthEnd: 2.0, spin: 3.2, mode: 0,
            color: [1.0, 0.78, 0.18], alpha: 0.74, emissive: 0.96,
          });
          pushContinuousSparks(extraParticles, at, heroX, 34, heroZ, 52, 115, 118, [0.26, 0.90, 1.0], [1.0, 0.78, 0.18], 4780);
          pushRisingFeathers(fx3d, at, heroX, heroZ, 12, 200, 130, 14, 175, 0.72, 4790);
        }

      } else {
        // ---------- M4-07 (82.00 - 94.00s)：踏碎地板青金龙卷震殿 × Boss POV 惊骇后退 × 青金冲锋引爆第五幕！ ----------
        volFogPink = 0.0; fogPink = 0.0; fogDensity = 0.00016;
        desat = 0.0;
        exposure = 1.12;
        bloomAmt = 0.86;
        vignette = 0.44;
        heroX = 218; heroZ = -226; heroY = 0;
        heroW = 104; heroH = 88;
        heroGlow = 1.15;
        heroLightColor = [0.46, 0.94, 1.0];

        if (realT < 86.20) {
          // M4-07A (82.00 - 86.20s)：踏碎木板，高饱和纯正青金双焰龙卷绕体冲天（清晰可见风眼正中英姿美铃！）
          const u = (realT - 82.00) / 4.20;
          heroTex = realT < 83.20 ? 'hero_guard_blue_0' : 'hero_purify_5';
          deityZ = -720;

          camX = U.lerp(150, 112, U.easeOutCubic(u));
          camY = U.lerp(62, 78, U.easeOutCubic(u));
          camZ = U.lerp(-18, 28, U.easeOutCubic(u));
          tx = U.lerp(208, 198, u);
          ty = U.lerp(72, 92, U.easeOutCubic(u));
          tz = -232;
          fov = U.lerp(46, 50, U.easeOutCubic(u));

          const surgeU = U.easeOutExpo(U.clamp((realT - 82.08) / 1.40, 0, 1));
          flashLight = [0.58 * surgeU, 0.92 * surgeU, 1.05 * surgeU];
          if (realT < 82.50) {
            flash = Math.exp(-(realT - 82.08) * 10.0) * 0.46;
            flashColor = [0.76, 0.96, 1.0];
          }

          pushSmokeBurst(sprites, at, 82.08, 1.45, heroX, heroZ, 12, 145, 42, 0.72, [0.72, 0.92, 1.0]);
          if (realT < 83.80) {
            const su = U.clamp((realT - 82.08) / 1.72, 0, 1);
            fx3d.push({
              type: 'shock', x: heroX, y: 6, z: heroZ, radius: 32 + su * 420,
              color: [0.20, 0.88, 1.0], alpha: (1 - su) * 0.86, emissive: 1.15,
            });
            fx3d.push({
              type: 'shock', x: heroX, y: 14, z: heroZ, radius: 22 + su * 340,
              color: [1.0, 0.76, 0.16], alpha: (1 - su) * 0.82, emissive: 1.15,
            });
          }

          // 清透纤细中心风核 + 4 道高饱和青天蓝/炽金外围冲天螺旋（r0=56..94 绝不糊住中央美铃！）
          const hTop = 510 * surgeU;
          fx3d.push({
            type: 'beam', x0: heroX, y0: 0, z0: heroZ, x1: heroX, y1: hTop, z1: heroZ,
            width: 30 * surgeU, color: [0.18, 0.86, 1.0], alpha: 0.22 * surgeU, emissive: 0.85,
          });
          for (let hi = 0; hi < 4; hi++) {
            const isGold = hi % 2 === 1;
            fx3d.push({
              type: 'helix', x: heroX, y0: 6, y1: hTop, z: heroZ,
              r0: 56 + hi * 14, r1: 122 + hi * 22, turns: 3.0, segs: 72, progress: surgeU,
              phase: hi * Math.PI * 0.5, width: 11, widthEnd: 4.5,
              spin: isGold ? -4.6 : 4.6, mode: 0,
              color: isGold ? [1.0, 0.72, 0.14] : [0.16, 0.88, 1.0],
              alpha: 0.78, emissive: 0.96,
            });
          }
          pushContinuousSparks(extraParticles, at, heroX, 30, heroZ, 100, 190, 340, [0.24, 0.90, 1.0], [1.0, 0.78, 0.18], 4820);
          pushRisingFeathers(fx3d, at, heroX, heroZ, 18, 220, 160, 15, 360, 0.82, 4830);

        } else if (realT < 89.30) {
          // M4-07B (86.20 - 89.30s)：短切 3.1 秒「怪物第一人称视角（Boss POV）」——巨神俯视青金风眼里的美铃，惊骇后退半步！
          const u = (realT - 86.20) / 3.10;
          showDeity = false;
          heroTex = 'hero_purify_5';

          const retreat = U.easeOutCubic(U.clamp((realT - 86.45) / 1.85, 0, 1));
          camX = U.lerp(18, 0, retreat);
          camY = U.lerp(285, 308, retreat);
          camZ = U.lerp(-585, -675, retreat);
          tx = heroX; ty = 78; tz = heroZ;
          fov = U.lerp(48, 54, retreat);

          bossPov = { alpha: 1.0, pulse: 0.45, shock: U.lerp(0.35, 1.0, U.easeOutQuad(u)) };
          flashLight = [0.68, 0.96, 1.08];

          // 外扩青金双焰龙卷清晰环绕下方英姿美铃，一眼可见风眼中心少女抬头直视神明！
          for (let hi = 0; hi < 4; hi++) {
            const isGold = hi % 2 === 1;
            fx3d.push({
              type: 'helix', x: heroX, y0: 6, y1: 440, z: heroZ,
              r0: 60 + hi * 14, r1: 145 + hi * 22, turns: 2.8, segs: 64, progress: 1.0,
              phase: hi * Math.PI * 0.5, width: 12, widthEnd: 5,
              spin: isGold ? -4.8 : 4.8, mode: 0,
              color: isGold ? [1.0, 0.74, 0.16] : [0.18, 0.88, 1.0],
              alpha: 0.78, emissive: 0.98,
            });
          }
          fx3d.push({
            type: 'ring', x: heroX, y: 12, z: heroZ, radius: 95 + Math.sin(at * 12) * 8,
            color: [1.0, 0.82, 0.24], alpha: 0.65, emissive: 1.05, param: at * 3,
          });
          pushContinuousSparks(extraParticles, at, heroX, 55, heroZ, 105, 220, 320, [0.24, 0.92, 1.0], [1.0, 0.80, 0.20], 4860);

        } else {
          // M4-07C (89.30 - 94.00s)：★ V4.0 振刀宣言 × 跨步归中轴稳立对峙（零白闪 100% 坐标无缝交棒第五幕 0.00s 巨神气急出触手！）
          deityZ = -735;
          deityWingSpread = 0.68;
          const isVac = realT < 89.48;
          const u = U.clamp((realT - 89.30) / 4.70, 0, 1);
          const stepU = U.easeInOutCubic(U.clamp((realT - 90.60) / 2.60, 0, 1));

          heroX = U.lerp(218, 68, stepU);
          heroY = (stepU > 0.02 && stepU < 0.98) ? Math.sin(stepU * Math.PI) * 18 : 0;
          heroZ = U.lerp(-226, -295, stepU);
          heroW = 92; heroH = 78;
          if (realT < 89.55) heroTex = 'hero_purify_5';
          else if (stepU > 0.05 && stepU < 0.90) heroTex = 'hero_tenchi_2';
          else heroTex = 'hero_guard_blue_0';

          // 镜头丝滑拉向双人对峙中远广角，94.00s 精确落点 (165, 74, -78) -> tx=18, ty=128, tz=-560, fov=52！
          const camE = U.easeInOutCubic(u);
          camX = U.lerp(282, 165, camE);
          camY = U.lerp(64, 74, camE);
          camZ = U.lerp(-32, -78, camE);
          tx = U.lerp(132, 18, camE);
          ty = U.lerp(72, 128, camE);
          tz = U.lerp(-460, -560, camE);
          fov = U.lerp(46, 52, camE);

          if (!isVac && realT < 90.05) {
            const ru = (realT - 89.48) / 0.57;
            fx3d.push({
              type: 'slash', x: heroX - 18, y: 54, z: heroZ - 20, w: 180, h: 44,
              billboard: true, tilt: -0.28, color: [0.32, 0.92, 1.0], alpha: (1 - ru) * 0.88, emissive: 1.15,
              sweep: [ru * 0.45, Math.min(1, ru * 2.2)],
            });
          }

          flashLight = isVac ? [0.22, 0.42, 0.52] : [0.52, 0.88, 1.02];
          fx3d.push({
            type: 'ring', x: heroX, y: 6, z: heroZ, radius: 56 + Math.sin(at * 6) * 6,
            color: [1.0, 0.78, 0.20], alpha: isVac ? 0.32 : 0.62, emissive: 0.95, param: at * 3.0,
          });
          pushContinuousSparks(extraParticles, at, heroX, 38, heroZ, 60, 125, 145, [0.26, 0.92, 1.0], [1.0, 0.78, 0.18], 4910);
          pushRisingFeathers(fx3d, at, heroX, heroZ, 12, 220, 160, 14, 185, 0.74, 4920);
        }
      }

      // ===================== 地板脱手神刀天姬统一实体渲染 =====================
      if (showFloorSword) {
        const rattle = (realT >= 1.30 && realT <= 3.15) ? Math.sin(realT * 64) * 0.055 : 0;
        const swTex = swordGoldAwake > 0.25 ? 'sword_tenhime_glow' : 'sword_tenhime';
        sprites.push({
          tex: swTex,
          x: 212 + rattle * 24, y: 0, z: -222,
          w: 34, h: 46, rotZ: 0.34 + rattle,
          billboard: true, alpha: 0.98,
          tint: swordGoldAwake > 0.25
            ? [0.95 + swordGoldAwake * 0.18, 1.04 + swordGoldAwake * 0.12, 1.14]
            : [0.72 + swordCrimson * 0.35, 0.74 - swordCrimson * 0.28, 0.80 - swordCrimson * 0.26],
          rimAmt: Math.max(swordCrimson * 0.9, swordGoldAwake * 0.88),
          rimColor: swordGoldAwake > 0.25 ? [1.0, 0.80, 0.22] : [0.96, 0.12, 0.24],
          emissive: swordCrimson * 0.45 + swordGoldAwake * 0.65, ignoreFog: 0.75,
        });
        if (swordCrimson > 0.05) {
          sprites.push({
            tex: 'sword_miasma', x: 212, y: 0, z: -221, w: 34, h: 46, rotZ: 0.34 + rattle,
            billboard: true, additive: true, writeDepth: false,
            alpha: swordCrimson * (0.28 + 0.16 * Math.sin(at * 9)),
            tint: [1.0, 0.12, 0.26], emissive: 0.75, ignoreFog: 0.8,
          });
        }
        // 纤细高饱和青金刀纹（绝不发白遮挡精致刀身！）
        if (swordGoldAwake > 0.05) {
          fx3d.push({
            type: 'helix', x: 212, y0: 4, y1: 48, z: -222,
            r0: 15, r1: 9, turns: 2.0, segs: 36, progress: 1.0,
            width: 3.0, widthEnd: 1.2, spin: 3.4, mode: 0,
            color: [1.0, 0.78, 0.18], alpha: swordGoldAwake * 0.68, emissive: 0.92,
          });
          fx3d.push({
            type: 'ring', x: 212, y: 4, z: -222, radius: 26 + Math.sin(at * 4) * 3,
            color: [0.22, 0.88, 1.0], alpha: swordGoldAwake * 0.56, emissive: 0.88, param: at * 2.2,
          });
          pushContinuousSparks(extraParticles, at, 212, 22, -222, 20, 34, 48, [0.24, 0.90, 1.0], [1.0, 0.80, 0.20], 4690);
        }
      }

      // ===================== 统一实体注入：美铃 + 二阶段巨神 =====================
      if (showHero) {
        sprites.push({
          tex: heroTex, x: heroX, y: heroY, z: heroZ, w: heroW, h: heroH,
          scaleX: heroSX, scaleY: heroSY, rotZ: heroRotZ, flipX: heroFlipX,
          billboard: true, alpha: 1.0,
          tint: [0.98, 1.02, 1.06], rimAmt: 0.72, rimColor: heroLightColor, emissive: 0.14 + heroGlow * 0.12,
        });
      }
      if (showDeity) {
        pushDeityAct4(sprites, at, realT, {
          x: deityX, z: deityZ, light: deityLight,
          tremble: deityTremble, hitFlash: deityHitFlash, scorch: deityScorch, wingSpread: deityWingSpread,
        });
      }

      // ===================== 顶部技能横幅求值 =====================
      let skillBanner = null;
      for (let i = 0; i < BANNERS.length; i++) {
        const b = BANNERS[i];
        if (realT >= b.t0 && realT <= b.t1) {
          skillBanner = {
            text: b.text, enemy: b.enemy, accent: b.accent,
            inProg: U.clamp((realT - b.t0) / 0.22, 0, 1),
            alpha: U.window(realT, b.t0, b.t1, 0.18, 0.28),
          };
          break;
        }
      }

      // ===================== 道具化战斗 UI（碎窗保持 -> 淫气暴跌归0 -> 金乌永久熄灭 -> 24块碎片倒流咔嚓拼合满血！） =====================
      const miasmaPct = Math.round(evalCurve(realT, MIASMA_PTS));
      const heroHp = Math.round(evalCurve(realT, HERO_HP_PTS));
      const heroMp = Math.round(evalCurve(realT, HERO_MP_PTS));

      // 70.60 - 71.85s 24块碎片时间倒流聚拢拼合；此前保持已爆碎透明态 (heroShatter = 1.0)
      const heroShatter = realT < 70.60 ? 1.0 : 0.0;
      const heroShatterRewind = (realT >= 70.60 && realT <= 72.10)
        ? U.clamp((realT - 70.60) / 1.25, 0, 1)
        : (realT > 72.10 ? 1.0 : -1);

      const kinuExhausted = realT >= 61.80;
      const kinuNoticeAlpha = U.window(realT, 61.90, 66.20, 0.28, 0.55);
      const miasmaPurgeGlow = U.window(realT, 39.50, 48.50, 0.80, 1.40);
      const awakenedBorder = U.smoothstep(71.70, 73.50, realT);

      const battleUI = {
        alpha: 0.96,
        bossIn: 1.0,
        heroIn: 1.0,
        bannerIn: 1.0,
        compactTop: true,
        phase2: true,
        bossTitle: '淫神 · 四季津穂琴【真姿解放】',
        bossHp: 2180,
        bossMaxHp: 6300,
        heroHp,
        heroMaxHp: 640,
        heroMp,
        heroMaxMp: 360,
        miasmaPct,
        shikiName: kinuExhausted ? '' : '式神·金乌',
        shikiColor: '#ffbe48',
        shikiCd: 0,
        heroShatter,
        heroShatterRewind,
        kinuExhausted,
        kinuExhaustFlash: U.window(realT, 71.70, 73.20, 0.15, 0.85),
        kinuNoticeAlpha,
        miasmaPurgeGlow,
        awakenedBorder,
        deadGray: realT < 38.00,
        keepTopMiasma: true,
      };

      return {
        t: at,
        sceneMode: 'shrine',
        cam: { x: camX, y: camY, z: camZ, tx, ty, tz, fov, roll },
        shakeWorldX: sh.sx,
        shakeWorldY: sh.sy,
        doorOpen: 0,
        hero: { x: heroX, y: heroY, z: heroZ },
        heroGlow,
        heroLightColor,
        deity: { x: deityX, y: 10, z: deityZ },
        deityLight,
        deityColor,
        flashLight,
        domainReveal: 1.0,
        fogDensity,
        fogFrontZ,
        fogPink,
        volFogPink,
        fogHeightScale,
        fogClear,
        fogSlash,
        fogColorA,
        fogColorB,
        sprites,
        fx3d,
        extraParticles,
        actTitleAlpha: 0,
        battleUI,
        heroPov,
        bossPov,
        dawnWash,
        skillBanner,
        floatTexts: [],
        memoryFrame,
        sceneTag,
        letterbox: 0.0,
        post: {
          t: realT,
          bloomAmt,
          chroma,
          flash,
          flashColor,
          invert: 0,
          invertTint: [1.0, 0.92, 0.96],
          vignette,
          heartPulse,
          letterbox: 0.0,
          fade,
          exposure,
          desat,
          keepGold,
          splitCut: [0, 0, 0, 0],
          splitColor: [0.55, 0.94, 1.0],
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
