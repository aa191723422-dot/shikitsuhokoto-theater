// src/act7_renderer.js — 第七幕《归途 · 大灵树下》和风手书剧场版 V2 全动态电影级渲染引擎（1920x1080 @ 60fps）
// V2 五大核心进化：
//   1. Faster-Whisper 逐字分段精准卡拍（±0.05s 绝对对齐美铃独唱 Solo-1，全 16 镜转场与全 26 句歌词丝毫不差）
//   2. 100% 真原版游戏 60fps 无循环长镜头实录（含原版人物立绘与中文对话框自然推进，零自制假片段、零低帧卡顿）
//   3. 彻底消除生硬两帧跑步：流畅侧身滑轨追踪 (cg_run_01) → 全新越肩奔向大灵树 POV (cg_run_02) → 全员自然站姿迎接 (cg_run_03) → 全家福相拥
//   4. 电影级真实光学叠层特效：替换一切生硬矢量圆环/圆点/假火苗，升级为多景深虚化落叶飞雪、变形宽银幕圣光耀斑、烟雾流丝妖气、重力火星拖尾与自然泪光折射
//   5. 像素与高清 CG 双重精准身高阶梯与落地校准（穗江津 > 义天 > 业叶 > 凌华 > 美铃 > 翠）
(function () {
  const MV = (window.MV = window.MV || {});

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(a, b, x) {
    const t = clamp((x - a) / Math.max(0.0001, b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function easeOutCubic(t) { const u = 1 - clamp(t, 0, 1); return 1 - u * u * u; }
  function easeInOutCubic(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }
  function easeOutBack(t) {
    const c1 = 1.70158, c3 = c1 + 1, x = clamp(t, 0, 1);
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }
  function hash(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  // ===================== 1. 三景深确定性自然粒子池（远/中/近景散景虚化，多进程 100% 零闪烁） =====================
  const PETALS = [];
  for (let i = 0; i < 110; i++) {
    const layer = i < 16 ? 2 : (i < 72 ? 1 : 0); // 2=近景大虚化前景, 1=中景清晰翻飞, 0=远景微尘
    const depth = layer === 2 ? (1.45 + hash(i * 17 + 8) * 0.75) : (layer === 1 ? (0.68 + hash(i * 17 + 8) * 0.52) : (0.30 + hash(i * 17 + 8) * 0.28));
    PETALS.push({
      x0: hash(i * 3 + 1),
      y0: hash(i * 3 + 2),
      sz: 5.5 + hash(i * 3 + 3) * 11.5,
      vx: -0.024 - hash(i * 7 + 4) * 0.052,
      vy: 0.016 + hash(i * 7 + 5) * 0.038,
      ph: hash(i * 11 + 6) * Math.PI * 2,
      rotSpd: (hash(i * 13 + 7) - 0.5) * 2.8,
      tumbleSpd: 1.4 + hash(i * 19 + 9) * 2.6,
      depth,
      layer,
    });
  }

  const SNOW = [];
  for (let i = 0; i < 150; i++) {
    const layer = i < 18 ? 2 : (i < 95 ? 1 : 0);
    const depth = layer === 2 ? (1.7 + hash(i * 5 + 107) * 1.0) : (layer === 1 ? (0.75 + hash(i * 5 + 107) * 0.55) : (0.32 + hash(i * 5 + 107) * 0.30));
    SNOW.push({
      x0: hash(i * 5 + 101),
      y0: hash(i * 5 + 102),
      r: layer === 2 ? (9 + hash(i * 5 + 103) * 12) : (layer === 1 ? (2.2 + hash(i * 5 + 103) * 3.4) : (1.1 + hash(i * 5 + 103) * 1.4)),
      vx: (-0.048 - hash(i * 5 + 104) * 0.095) * depth,
      vy: (0.048 + hash(i * 5 + 105) * 0.082) * depth,
      ph: hash(i * 5 + 106) * Math.PI * 2,
      layer,
    });
  }

  const FOXFIRES = [];
  for (let i = 0; i < 58; i++) {
    FOXFIRES.push({
      x0: hash(i * 7 + 201),
      y0: hash(i * 7 + 202),
      r: 3.5 + hash(i * 7 + 203) * 10.5,
      vy: -0.016 - hash(i * 7 + 204) * 0.032,
      ph: hash(i * 7 + 205) * Math.PI * 2,
      warm: i % 4 !== 0,
      bokeh: i < 14,
    });
  }

  // ===================== 2. Faster-Whisper 实测精准分段 26 句歌词时间轴（±0.05s 绝对对齐 Solo-1！） =====================
  // stops: [[timeSec, textProgress0to1], ...] 按分句逗号与真实演唱停顿插值，卡拉OK扫光严丝合缝！
  const LYRICS = [
    { t0: 13.00, t1: 19.75, text: '圣白神光散尽后，掌心还留着师父的温度', seal: '苏醒',
      stops: [[13.00, 0.0], [16.15, 0.44], [16.30, 0.46], [19.75, 1.0]] },
    { t0: 20.05, t1: 26.60, text: '醒来才明白，我终究没有在黑暗里孤单消散', seal: '苏醒',
      stops: [[20.05, 0.0], [21.35, 0.30], [26.60, 1.0]] },
    { t0: 26.62, t1: 33.46, text: '本只想翻过西山，替你取回那件衣裳', seal: '启程',
      stops: [[26.62, 0.0], [30.12, 0.48], [33.46, 1.0]] },
    { t0: 33.46, t1: 39.85, text: '却握紧染尘赤姬，独自走进风雪漫漫的远方', seal: '启程',
      stops: [[33.46, 0.0], [35.62, 0.42], [39.85, 1.0]] },

    { t0: 40.70, t1: 47.78, text: '你说我们不是神明，只是一只小小妖狐', seal: '初心',
      stops: [[40.70, 0.0], [43.80, 0.50], [47.78, 1.0]] },
    { t0: 47.78, t1: 54.10, text: '神社那页翻皱的童年旧字，却一直藏在我心底', seal: '初心',
      stops: [[47.78, 0.0], [50.90, 0.58], [54.10, 1.0]] },
    { t0: 54.10, t1: 61.10, text: '哪怕满身伤痕也曾胆怯，我也想带着洁白天姬', seal: '天姬',
      stops: [[54.10, 0.0], [57.62, 0.53], [61.10, 1.0]] },
    { t0: 61.10, t1: 67.15, text: '再一次堂堂正正，走回温暖的阳光里', seal: '天姬',
      stops: [[61.10, 0.0], [63.82, 0.48], [67.15, 1.0]] },

    { t0: 70.90, t1: 76.96, text: '风吹过，仙狐之社从未熄灭的守望灯火', seal: '业叶',
      stops: [[70.90, 0.0], [73.18, 0.22], [74.44, 0.46], [76.96, 1.0]] },
    { t0: 76.96, t1: 83.40, text: '山洞败后立誓的大妖，后来替我挡住漫天狂藤', seal: '穗江津',
      stops: [[76.96, 0.0], [80.48, 0.50], [83.40, 1.0]] },
    { t0: 84.10, t1: 90.26, text: '京都月色沉沉，她说不必叫大人，唤我凌华就好', seal: '凌华',
      stops: [[84.10, 0.0], [85.88, 0.34], [87.66, 0.68], [90.26, 1.0]] },
    { t0: 90.26, t1: 97.00, text: '秘绿深林树灵吞尽阴霾，与醒来的守林人托付清光', seal: '翠·义天',
      stops: [[90.26, 0.0], [93.36, 0.48], [97.00, 1.0]] },
    { t0: 97.00, t1: 104.40, text: '如今刀锋斩破长夜，连天姬也沐浴晨曦微暖', seal: '破晓',
      stops: [[97.00, 0.0], [101.42, 0.46], [104.40, 1.0]] },
    { t0: 104.40, t1: 112.00, text: '回头才发现，你们把整片人间灯火都留给了我', seal: '灯火',
      stops: [[104.40, 0.0], [105.96, 0.28], [109.28, 0.72], [112.00, 1.0]] },

    { t0: 131.82, t1: 137.54, text: '停下脚步，晨光穿过参天翠绿的枝桠', seal: '重逢',
      stops: [[131.82, 0.0], [133.64, 0.28], [135.22, 0.54], [137.54, 1.0]] },
    { t0: 137.54, t1: 144.28, text: '轻轻抬起头，树下站着曾并肩的温柔笑颜', seal: '重逢',
      stops: [[137.54, 0.0], [139.44, 0.32], [140.70, 0.56], [144.28, 1.0]] },
    { t0: 144.28, t1: 151.48, text: '微微睁大眼，不敢相信这不是梦境一场', seal: '重逢',
      stops: [[144.28, 0.0], [146.26, 0.34], [147.80, 0.58], [151.48, 1.0]] },
    { t0: 151.48, t1: 155.84, text: '含着泪闭上双眼，放下所有沉重与孤单', seal: '释怀',
      stops: [[151.48, 0.0], [153.72, 0.46], [155.84, 1.0]] },
    { t0: 155.84, t1: 161.70, text: '再睁开眼时，所有的寂寞都随清风散尽', seal: '释怀',
      stops: [[155.84, 0.0], [157.10, 0.32], [159.30, 0.68], [161.70, 1.0]] },

    { t0: 165.60, t1: 171.70, text: '张开双臂，穿过漫天飞叶扑向你们怀抱', seal: '归途',
      stops: [[165.60, 0.0], [168.04, 0.28], [169.58, 0.62], [171.70, 1.0]] },
    { t0: 171.70, t1: 178.25, text: '泛黄旧纸上写过的愿望，终于一步步走到', seal: '归途',
      stops: [[171.70, 0.0], [175.44, 0.58], [178.25, 1.0]] },
    { t0: 178.38, t1: 184.62, text: '师父嘴上放我远行，背地里其实比谁都寂寞吧', seal: '羁绊',
      stops: [[178.38, 0.0], [180.54, 0.44], [184.62, 1.0]] },
    { t0: 184.62, t1: 191.54, text: '所以这一回，换我大声笑着说一声我回来了', seal: '回家',
      stops: [[184.62, 0.0], [186.64, 0.30], [188.64, 0.62], [191.54, 1.0]] },
    { t0: 191.54, t1: 199.65, text: '谢谢你们接住笨拙的我，能遇见大家真是太好了', seal: '感谢',
      stops: [[191.54, 0.0], [195.74, 0.50], [197.50, 0.76], [199.65, 1.0]] },

    { t0: 201.10, t1: 207.50, text: '狐火轻摇，微风正好', seal: '终章',
      stops: [[201.10, 0.0], [204.30, 0.50], [207.50, 1.0]] },
    { t0: 208.40, t1: 217.00, text: '回到大灵树下，这一次我们再也不分开', seal: '终章',
      stops: [[208.40, 0.0], [211.10, 0.40], [213.70, 0.72], [217.00, 1.0]] },
  ];

  function evalLyricProg(item, t) {
    if (!item.stops || item.stops.length < 2) {
      return clamp((t - item.t0) / Math.max(0.5, item.t1 - item.t0), 0, 1);
    }
    const st = item.stops;
    if (t <= st[0][0]) return st[0][1];
    for (let i = 0; i < st.length - 1; i++) {
      if (t <= st[i + 1][0]) {
        const u = (t - st[i][0]) / Math.max(0.01, st[i + 1][0] - st[i][0]);
        return lerp(st[i][1], st[i + 1][1], u);
      }
    }
    return 1.0;
  }

  // ===================== 3. 电影级真实光学物理特效库（告别矢量假光效！） =====================

  // 和风手书宣纸底纹 + 经典 8fps 纸面呼吸微颤 + 水彩气氛云晕
  function drawWashiCanvas(ctx, W, H, t, colTop, colBot, tintHex) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, colTop);
    g.addColorStop(1, colBot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    for (let i = 0; i < 4; i++) {
      const bx = W * (0.2 + 0.22 * i) + Math.sin(t * 0.28 + i * 1.9) * 110;
      const by = H * (0.25 + (i % 2) * 0.45) + Math.cos(t * 0.22 + i * 2.3) * 70;
      const br = 380 + i * 70;
      const rg = ctx.createRadialGradient(bx, by, 10, bx, by, br);
      rg.addColorStop(0, tintHex);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(bx - br, by - br, br * 2, br * 2);
    }

    const paperTick = Math.floor(t * 8);
    ctx.strokeStyle = 'rgba(130, 104, 76, 0.05)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 26; i++) {
      const y = hash(paperTick * 31 + i * 7) * H;
      const x = hash(paperTick * 17 + i * 13) * W;
      const len = 35 + hash(i * 19 + paperTick) * 90;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len, y + (hash(i + paperTick) - 0.5) * 5);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 真实光学狐火呼吸辉光 + 上升微火星拖尾（绝不画生硬矢量水滴！与手绘原画无缝融合！）
  function drawOpticalFlameGlow(ctx, cx, cy, baseR, t, seed, isCyan) {
    const breath = 0.88 + Math.sin(t * 5.2 + seed * 2.1) * 0.09 + Math.cos(t * 8.7 + seed * 1.3) * 0.05;
    const driftX = Math.sin(t * 3.1 + seed) * 4;
    const driftY = Math.cos(t * 2.7 + seed) * 3;
    const r = baseR * breath;

    ctx.save();
    // 1. 柔和外围大气散射光（screen 混合，自然照亮手绘指尖与脸庞）
    ctx.globalCompositeOperation = 'screen';
    const outer = ctx.createRadialGradient(cx + driftX, cy + driftY, r * 0.1, cx + driftX, cy + driftY, r * 4.4);
    if (isCyan) {
      outer.addColorStop(0.0, 'rgba(215, 255, 255, 0.58)');
      outer.addColorStop(0.28, 'rgba(115, 226, 255, 0.28)');
      outer.addColorStop(0.62, 'rgba(65, 165, 245, 0.09)');
      outer.addColorStop(1.0, 'rgba(30, 120, 220, 0)');
    } else {
      outer.addColorStop(0.0, 'rgba(255, 252, 228, 0.62)');
      outer.addColorStop(0.24, 'rgba(255, 212, 126, 0.34)');
      outer.addColorStop(0.55, 'rgba(255, 152, 72, 0.11)');
      outer.addColorStop(1.0, 'rgba(255, 110, 40, 0)');
    }
    ctx.fillStyle = outer;
    ctx.beginPath();
    ctx.arc(cx + driftX, cy + driftY, r * 4.4, 0, Math.PI * 2);
    ctx.fill();

    // 2. 高光核心热脉动（lighter 柔和叠加）
    ctx.globalCompositeOperation = 'lighter';
    const core = ctx.createRadialGradient(cx + driftX * 0.5, cy - r * 0.12, 1, cx, cy, r * 1.35);
    core.addColorStop(0.0, 'rgba(255, 255, 248, 0.52)');
    core.addColorStop(0.45, isCyan ? 'rgba(145, 242, 255, 0.22)' : 'rgba(255, 224, 142, 0.25)');
    core.addColorStop(1.0, 'rgba(255, 200, 100, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.35, 0, Math.PI * 2);
    ctx.fill();

    // 3. 10 颗真实热对流上升微火星（带细微速度拖尾与自然渐隐）
    for (let k = 0; k < 10; k++) {
      const p = (t * (0.42 + hash(k * 13 + seed) * 0.28) + hash(k * 7 + seed)) % 1;
      const sx = cx + (hash(k * 19 + seed) - 0.5) * r * 1.6 + Math.sin(p * 7 + k) * 14;
      const sy = cy - p * r * 4.2;
      const sa = Math.sin(p * Math.PI) * 0.78;
      const sr = (1.1 + hash(k * 23) * 1.9) * (1 - p * 0.5);
      ctx.strokeStyle = isCyan ? `rgba(210, 252, 255, ${(sa * 0.6).toFixed(3)})` : `rgba(255, 232, 158, ${(sa * 0.65).toFixed(3)})`;
      ctx.lineWidth = sr;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - Math.cos(p * 7 + k) * 4, sy + 7);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 真实变形宽银幕圣光镜头耀斑（替代生硬几何圆环！自然贴合天姬刀锋破晓！）
  function drawAnamorphicFlare(ctx, cx, cy, fw, fh, t, intensity) {
    const pulse = 0.86 + 0.14 * Math.sin(t * 3.4) + 0.06 * Math.cos(t * 7.1);
    const a = intensity * pulse;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    // 1. 柔和中心光学漫射辉光
    const coreG = ctx.createRadialGradient(cx, cy, 4, cx, cy, 340);
    coreG.addColorStop(0.0, `rgba(255, 255, 246, ${(a * 0.72).toFixed(3)})`);
    coreG.addColorStop(0.20, `rgba(182, 246, 255, ${(a * 0.42).toFixed(3)})`);
    coreG.addColorStop(0.52, `rgba(255, 224, 146, ${(a * 0.16).toFixed(3)})`);
    coreG.addColorStop(1.0, 'rgba(255, 210, 120, 0)');
    ctx.fillStyle = coreG;
    ctx.fillRect(-fw * 0.5, -fh * 0.5, fw, fh);

    // 2. 电影级水平青金变形宽银幕拉丝光束
    const streakW = fw * 0.88;
    const streakH = 18 * pulse;
    const sg = ctx.createLinearGradient(cx - streakW * 0.5, cy, cx + streakW * 0.5, cy);
    sg.addColorStop(0.0, 'rgba(130, 236, 255, 0)');
    sg.addColorStop(0.32, `rgba(162, 244, 255, ${(a * 0.24).toFixed(3)})`);
    sg.addColorStop(0.50, `rgba(255, 254, 242, ${(a * 0.78).toFixed(3)})`);
    sg.addColorStop(0.68, `rgba(255, 232, 165, ${(a * 0.24).toFixed(3)})`);
    sg.addColorStop(1.0, 'rgba(255, 210, 120, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(cx, cy, streakW * 0.5, streakH, -0.05, 0, Math.PI * 2);
    ctx.fill();

    // 3. 极淡透镜色散鬼影光斑（真实镜头光学折射感）
    const ghosts = [
      { d: 0.28, r: 44, col: `rgba(145, 238, 255, ${(a * 0.14).toFixed(3)})` },
      { d: 0.54, r: 78, col: `rgba(255, 220, 142, ${(a * 0.11).toFixed(3)})` },
      { d: -0.34, r: 52, col: `rgba(192, 242, 255, ${(a * 0.12).toFixed(3)})` },
    ];
    for (const gh of ghosts) {
      const gx = cx * (1 - gh.d) + Math.sin(t * 0.8) * 8;
      const gy = cy + gh.d * 185;
      const gg = ctx.createRadialGradient(gx, gy, gh.r * 0.45, gx, gy, gh.r);
      gg.addColorStop(0, 'rgba(255,255,255,0)');
      gg.addColorStop(0.72, gh.col);
      gg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.arc(gx, gy, gh.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. 漂浮细碎青金光尘
    for (let k = 0; k < 22; k++) {
      const p = (t * (0.28 + hash(k * 7) * 0.24) + hash(k * 11)) % 1;
      const ang = hash(k * 17) * Math.PI * 2;
      const dist = 35 + p * 340;
      const px = cx + Math.cos(ang) * dist;
      const py = cy + Math.sin(ang) * dist * 0.72 - p * 45;
      const pa = Math.sin(p * Math.PI) * a * 0.75;
      const pr = 1.4 + hash(k * 23) * 3.0;
      const dg = ctx.createRadialGradient(px, py, 0, px, py, pr * 2.6);
      dg.addColorStop(0, `rgba(255, 255, 245, ${pa.toFixed(3)})`);
      dg.addColorStop(0.5, k % 2 === 0 ? `rgba(150, 244, 255, ${(pa * 0.5).toFixed(3)})` : `rgba(255, 224, 138, ${(pa * 0.5).toFixed(3)})`);
      dg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.arc(px, py, pr * 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 真实卷曲烟雾妖气 + 微红余烬（替换赤姬周围硬边缘红圆点！）
  function drawMiasmaWisps(ctx, ox, oy, t, intensity) {
    ctx.save();
    // 1. 柔边径向拉伸烟雾流丝（无硬边界！）
    for (let k = 0; k < 14; k++) {
      const p = (t * (0.34 + hash(k * 5) * 0.22) + hash(k * 9)) % 1;
      const curl = Math.sin(p * 5.2 + k * 1.7 + t * 1.4) * (22 + p * 34);
      const sx = ox + curl + p * 52;
      const sy = oy - p * 230;
      const rx = 26 + p * 54;
      const ry = 12 + p * 24;
      const ma = Math.sin(p * Math.PI) * 0.26 * intensity;

      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(-0.42 + Math.sin(t + k) * 0.15);
      const sg = ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
      sg.addColorStop(0.0, `rgba(138, 18, 36, ${ma.toFixed(3)})`);
      sg.addColorStop(0.55, `rgba(92, 12, 28, ${(ma * 0.45).toFixed(3)})`);
      sg.addColorStop(1.0, 'rgba(60, 8, 18, 0)');
      ctx.fillStyle = sg;
      ctx.scale(1, ry / rx);
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // 2. 零星猩红余烬微粒
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 12; k++) {
      const p = (t * (0.55 + hash(k * 11) * 0.3) + hash(k * 17)) % 1;
      const sx = ox + Math.sin(p * 8 + k) * 32 + p * 44;
      const sy = oy - p * 210;
      const ea = Math.sin(p * Math.PI) * 0.72 * intensity;
      ctx.fillStyle = `rgba(255, 118, 108, ${ea.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.4 + hash(k * 3) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 真实重力抛物线动态模糊斩击火花（替换圆点！）
  function drawBattleSparks(ctx, ox, oy, t, intensity) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (let k = 0; k < 28; k++) {
      const spd = 0.85 + hash(k * 7) * 0.85;
      const p = (t * spd + hash(k * 13)) % 1;
      const ang = -1.65 + hash(k * 17) * 2.85;
      const v0 = 260 + hash(k * 23) * 320;
      const vx = Math.cos(ang) * v0;
      const vy = Math.sin(ang) * v0;
      const grav = 380;
      const x1 = ox + vx * p;
      const y1 = oy + vy * p + 0.5 * grav * p * p;
      const dtTail = 0.042;
      const p0 = Math.max(0, p - dtTail);
      const x0 = ox + vx * p0;
      const y0 = oy + vy * p0 + 0.5 * grav * p0 * p0;
      const sa = (1 - p) * (1 - p) * intensity;
      if (sa <= 0.02) continue;

      // 外层暖橙辉光拖尾
      ctx.strokeStyle = `rgba(255, 146, 52, ${(sa * 0.65).toFixed(3)})`;
      ctx.lineWidth = 4.2 * (1 - p * 0.5);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();

      // 内芯炽白高亮线
      ctx.strokeStyle = `rgba(255, 250, 224, ${(sa * 0.95).toFixed(3)})`;
      ctx.lineWidth = 1.6 * (1 - p * 0.4);
      ctx.beginPath();
      ctx.moveTo(lerp(x0, x1, 0.35), lerp(y0, y1, 0.35));
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 真实秘绿森林生物荧光孢子 + 柔和翠玉流光
  function drawForestSpores(ctx, cx, cy, fw, fh, t, intensity) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const pulse = 0.78 + 0.22 * Math.sin(t * 3.2);
    const aura = ctx.createRadialGradient(cx, cy, 8, cx, cy, 240);
    aura.addColorStop(0.0, `rgba(205, 255, 228, ${(0.34 * pulse * intensity).toFixed(3)})`);
    aura.addColorStop(0.42, `rgba(82, 232, 152, ${(0.18 * pulse * intensity).toFixed(3)})`);
    aura.addColorStop(1.0, 'rgba(30, 160, 95, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(-fw * 0.5, -fh * 0.5, fw, fh);

    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 26; k++) {
      const p = (t * (0.18 + hash(k * 7) * 0.16) + hash(k * 11)) % 1;
      const sx = cx + (hash(k * 13) - 0.5) * 340 + Math.sin(t * 1.6 + k) * 26;
      const sy = cy + 60 - p * 360;
      const sa = Math.sin(p * Math.PI) * (0.55 + 0.45 * Math.sin(t * 4.2 + k)) * intensity;
      const isBokeh = k < 7;
      const r = isBokeh ? (10 + hash(k * 19) * 14) : (2.2 + hash(k * 19) * 3.0);
      const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 2.4);
      sg.addColorStop(0.0, `rgba(235, 255, 242, ${(sa * (isBokeh ? 0.35 : 0.85)).toFixed(3)})`);
      sg.addColorStop(0.45, `rgba(98, 244, 168, ${(sa * (isBokeh ? 0.20 : 0.45)).toFixed(3)})`);
      sg.addColorStop(1.0, 'rgba(40, 190, 110, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 真实动漫泪滴镜面折射高光（替换生硬白椭圆胶囊！）
  function drawSpecularTear(ctx, x, y, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    // 极轻泪痕湿润反光尾迹
    const trailG = ctx.createLinearGradient(x, y - 34, x, y);
    trailG.addColorStop(0, 'rgba(255, 255, 255, 0)');
    trailG.addColorStop(1, `rgba(235, 248, 255, ${(alpha * 0.24).toFixed(3)})`);
    ctx.strokeStyle = trailG;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(x - 1, y - 34);
    ctx.lineTo(x, y);
    ctx.stroke();

    // 透明水珠本体（极低填充 + 底部折射亮弧 + 顶部尖锐高光点）
    ctx.fillStyle = `rgba(225, 245, 255, ${(alpha * 0.22).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 4.2, 6.2, 0.08, 0, Math.PI * 2);
    ctx.fill();

    // 下边缘温暖散射折射弧
    ctx.strokeStyle = `rgba(255, 252, 240, ${(alpha * 0.72).toFixed(3)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(x, y + 1.2, 3.6, 0.25, Math.PI - 0.25);
    ctx.stroke();

    // 左上角微小镜面高光点
    ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.92).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x - 1.4, y - 2.0, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 绘制带和纸撕边/烫金手绘双边框 + 内部2.5D视差运动的图片
  function drawShoushuFrame(ctx, img, x, y, w, h, opts) {
    if (!img) return;
    const o = opts || {};
    const alpha = o.alpha !== undefined ? o.alpha : 1;
    const scale = o.scale !== undefined ? o.scale : 1.04;
    const panX = o.panX || 0;
    const panY = o.panY || 0;
    const rot = o.rot || 0;
    const wipeU = o.wipeU !== undefined ? o.wipeU : 1;
    const rad = o.radius !== undefined ? o.radius : 18;
    const frameCol = o.frameCol || 'rgba(248, 224, 176, 0.85)';
    const t = o.t || 0;

    if (alpha <= 0.005 || wipeU <= 0.005) return;

    ctx.save();
    ctx.globalAlpha = alpha;
    const cx = x + w * 0.5;
    const cy = y + h * 0.5;
    ctx.translate(cx, cy);
    if (rot) ctx.rotate(rot);

    ctx.shadowColor = 'rgba(22, 16, 12, 0.42)';
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#f6efe2';
    ctx.beginPath();
    ctx.roundRect(-w * 0.5 - 8, -h * 0.5 - 8, w + 16, h + 16, rad + 4);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    ctx.save();
    ctx.beginPath();
    if (wipeU < 0.999) {
      const revealW = (w + 160) * easeOutCubic(wipeU);
      ctx.moveTo(-w * 0.5, -h * 0.5);
      ctx.lineTo(-w * 0.5 + revealW, -h * 0.5);
      ctx.lineTo(-w * 0.5 + revealW - 120, h * 0.5);
      ctx.lineTo(-w * 0.5, h * 0.5);
      ctx.closePath();
      ctx.clip();
    }
    ctx.beginPath();
    ctx.roundRect(-w * 0.5, -h * 0.5, w, h, rad);
    ctx.clip();

    const imgRatio = img.width / Math.max(1, img.height);
    const boxRatio = w / Math.max(1, h);
    let drawW, drawH;
    if (imgRatio > boxRatio) {
      drawH = h * scale;
      drawW = drawH * imgRatio;
    } else {
      drawW = w * scale;
      drawH = drawW / imgRatio;
    }
    ctx.drawImage(img, -drawW * 0.5 + panX, -drawH * 0.5 + panY, drawW, drawH);

    const vig = ctx.createRadialGradient(0, 0, Math.min(w, h) * 0.30, 0, 0, Math.max(w, h) * 0.72);
    vig.addColorStop(0, 'rgba(255, 248, 232, 0.03)');
    vig.addColorStop(1, 'rgba(24, 16, 12, 0.22)');
    ctx.fillStyle = vig;
    ctx.fillRect(-w * 0.5, -h * 0.5, w, h);

    if (o.innerFx) {
      o.innerFx(ctx, w, h, t);
    }
    ctx.restore();

    ctx.strokeStyle = frameCol;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-w * 0.5, -h * 0.5, w, h, rad);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 246, 224, 0.40)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.roundRect(-w * 0.5 + 7, -h * 0.5 + 7, w - 14, h - 14, Math.max(4, rad - 4));
    ctx.stroke();

    ctx.restore();
  }

  // 绘制 100% 真原版游戏 60fps 含中文对话长镜头画中画拍立得卡片（单向流畅播放，绝不循环重复！）
  function drawClipCard(ctx, clipKey, x, y, w, h, t, caption, rot, alpha) {
    if (alpha <= 0.01) return;
    const frameImg = typeof MV.getAct7ClipFrame === 'function' ? MV.getAct7ClipFrame(clipKey, t) : null;
    if (!frameImg) return;

    ctx.save();
    ctx.globalAlpha = alpha;
    const cx = x + w * 0.5;
    const cy = y + h * 0.5;
    const bob = Math.sin(t * 1.9 + x * 0.01) * 4.5;
    ctx.translate(cx, cy + bob);
    if (rot) ctx.rotate(rot);

    // 拍立得/和纸相卡底托
    ctx.shadowColor = 'rgba(18, 12, 8, 0.46)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 9;
    ctx.fillStyle = '#fbf4e6';
    ctx.beginPath();
    ctx.roundRect(-w * 0.5 - 10, -h * 0.5 - 10, w + 20, h + 46, 10);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // 顶部半透明和纸胶带装饰
    ctx.fillStyle = 'rgba(224, 178, 118, 0.56)';
    ctx.fillRect(-38, -h * 0.5 - 18, 76, 16);

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-w * 0.5, -h * 0.5, w, h, 5);
    ctx.clip();
    // 高品质平滑采样，保证 640x480 原版中文字体与像素立绘清晰锐利无锯齿闪烁！
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(frameImg, -w * 0.5, -h * 0.5, w, h);

    // 极轻胶片暖光泽，绝不遮挡原版中文对话文字
    const sheenX = ((t * 95) % (w * 2.8)) - w * 1.4;
    const sg = ctx.createLinearGradient(sheenX - 50, -h * 0.5, sheenX + 50, h * 0.5);
    sg.addColorStop(0, 'rgba(255,250,235,0)');
    sg.addColorStop(0.5, 'rgba(255,248,225,0.09)');
    sg.addColorStop(1, 'rgba(255,250,235,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
    ctx.restore();

    if (caption) {
      ctx.fillStyle = '#5a4332';
      ctx.font = '600 18px "Noto Serif SC", "Songti SC", "Microsoft YaHei", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(caption, 0, h * 0.5 + 19);
    }
    ctx.restore();
  }

  // 绘制原版透明立绘/神器道具（呼吸浮动 + 金光背晕 + 弹簧入场）
  function drawOrigFloat(ctx, imgKey, cx, cy, targetH, t, alpha, enterU, glowCol) {
    const img = MV.ACT7_IMG[imgKey];
    if (!img || alpha <= 0.01) return;
    const pop = enterU !== undefined ? easeOutBack(enterU) : 1;
    const bob = Math.sin(t * 2.2 + cx * 0.01) * 6;
    const sway = Math.sin(t * 1.4 + cy * 0.01) * 0.022;
    const sc = (targetH / Math.max(1, img.height)) * pop;
    const dw = img.width * sc;
    const dh = img.height * sc;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy + bob);
    ctx.rotate(sway);

    if (glowCol) {
      const rg = ctx.createRadialGradient(0, 0, dw * 0.1, 0, 0, Math.max(dw, dh) * 0.65);
      rg.addColorStop(0, glowCol);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(-dw, -dh, dw * 2, dh * 2);
    }

    ctx.shadowColor = 'rgba(20, 12, 8, 0.35)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
    ctx.restore();
  }

  // 朱红手书印章
  function drawRedSeal(ctx, text, cx, cy, alpha, popU) {
    if (!text || alpha <= 0.01) return;
    const s = popU !== undefined ? easeOutBack(popU) : 1;
    ctx.save();
    ctx.globalAlpha = alpha * 0.92;
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    const chars = Array.from(text);
    const w = 44;
    const h = Math.max(54, chars.length * 28 + 18);
    ctx.fillStyle = 'rgba(178, 42, 36, 0.88)';
    ctx.beginPath();
    ctx.roundRect(-w * 0.5, -h * 0.5, w, h, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 232, 224, 0.72)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-w * 0.5 + 4, -h * 0.5 + 4, w - 8, h - 8, 4);
    ctx.stroke();

    ctx.fillStyle = '#fff5ea';
    ctx.font = '700 22px "Noto Serif SC", "KaiTi", "SimSun", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const startY = -((chars.length - 1) * 25) * 0.5;
    for (let i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], 0, startY + i * 25);
    }
    ctx.restore();
  }

  // 三景深真实自然环境粒子（带 3D 翻滚透视 + 渐变明暗叶脉 + 前景散景大虚化！）
  function drawFloatingNature(ctx, W, H, t, mode, intensity) {
    if (intensity <= 0.01) return;
    ctx.save();

    if (mode === 'snow') {
      for (let i = 0; i < SNOW.length; i++) {
        const s = SNOW[i];
        const x = ((s.x0 + t * s.vx + Math.sin(t * 1.2 + s.ph) * 0.018) % 1 + 1) % 1 * (W + 120) - 60;
        const y = ((s.y0 + t * s.vy) % 1 + 1) % 1 * (H + 120) - 60;
        if (s.layer === 2) {
          // 前景虚化大雪片散景
          const a = 0.24 * intensity;
          const sg = ctx.createRadialGradient(x, y, s.r * 0.1, x, y, s.r);
          sg.addColorStop(0.0, `rgba(250, 253, 255, ${a.toFixed(3)})`);
          sg.addColorStop(0.55, `rgba(235, 246, 255, ${(a * 0.45).toFixed(3)})`);
          sg.addColorStop(1.0, 'rgba(225, 240, 255, 0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(x, y, s.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const a = (s.layer === 1 ? 0.68 : 0.36) * intensity;
          const sg = ctx.createRadialGradient(x, y, 0, x, y, s.r * 1.4);
          sg.addColorStop(0.0, `rgba(255, 255, 255, ${a.toFixed(3)})`);
          sg.addColorStop(0.65, `rgba(232, 244, 255, ${(a * 0.45).toFixed(3)})`);
          sg.addColorStop(1.0, 'rgba(220, 238, 255, 0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(x, y, s.r * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      return;
    }

    if (mode === 'foxfire') {
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < FOXFIRES.length; i++) {
        const f = FOXFIRES[i];
        const x = ((f.x0 + Math.sin(t * 0.52 + f.ph) * 0.032) % 1 + 1) % 1 * W;
        const y = ((f.y0 + t * f.vy) % 1 + 1) % 1 * H;
        const pulse = 0.52 + 0.48 * Math.sin(t * 2.4 + f.ph);
        const a = intensity * pulse * (f.bokeh ? 0.42 : 0.78);
        const rr = f.bokeh ? f.r * 3.4 : f.r * 2.1;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rr);
        if (f.warm) {
          g.addColorStop(0.0, `rgba(255, 254, 236, ${a.toFixed(3)})`);
          g.addColorStop(0.30, `rgba(255, 212, 122, ${(a * 0.62).toFixed(3)})`);
          g.addColorStop(0.65, `rgba(255, 146, 62, ${(a * 0.20).toFixed(3)})`);
          g.addColorStop(1.0, 'rgba(255, 110, 35, 0)');
        } else {
          g.addColorStop(0.0, `rgba(235, 255, 255, ${a.toFixed(3)})`);
          g.addColorStop(0.35, `rgba(128, 234, 255, ${(a * 0.55).toFixed(3)})`);
          g.addColorStop(1.0, 'rgba(50, 160, 240, 0)');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, rr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    // sakura / leaves / leaves_fast / gold — 真实 3D 翻滚渐变明暗花瓣叶片 + 景深前景模糊！
    const count = Math.min(PETALS.length, Math.round(PETALS.length * clamp(intensity, 0.25, 1.25)));
    for (let i = 0; i < count; i++) {
      const p = PETALS[i];
      const speedMul = mode === 'leaves_fast' ? 3.2 : 1.0;
      const x = ((p.x0 + t * p.vx * speedMul * p.depth) % 1 + 1) % 1 * (W + 220) - 110;
      const y = ((p.y0 + t * p.vy * speedMul * p.depth + Math.sin(t * 1.6 + p.ph) * 0.022) % 1 + 1) % 1 * (H + 160) - 80;
      const rot = t * p.rotSpd + p.ph;
      const tumble = 0.28 + 0.72 * Math.abs(Math.cos(t * p.tumbleSpd + p.ph));
      const baseA = p.layer === 2 ? 0.52 : (p.layer === 1 ? 0.86 : 0.45);
      const a = clamp(intensity * baseA * (0.65 + 0.35 * Math.sin(t * 1.8 + p.ph)), 0, 0.92);

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = a;

      if (mode === 'sakura') {
        const sc = p.sz * p.depth;
        if (p.layer === 2) {
          // 近景虚化樱瓣
          const sg = ctx.createRadialGradient(0, 0, 1, 0, 0, sc * 1.15);
          sg.addColorStop(0, 'rgba(255, 212, 228, 0.72)');
          sg.addColorStop(0.65, 'rgba(255, 184, 212, 0.32)');
          sg.addColorStop(1, 'rgba(255, 180, 210, 0)');
          ctx.scale(1, tumble);
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(0, 0, sc * 1.15, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.scale(1, tumble);
          const pg = ctx.createLinearGradient(-sc, 0, sc, 0);
          pg.addColorStop(0, '#ffd2e4');
          pg.addColorStop(0.6, '#fff0f6');
          pg.addColorStop(1, '#f49fbe');
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.moveTo(-sc * 0.85, 0);
          ctx.bezierCurveTo(-sc * 0.3, -sc * 0.65, sc * 0.55, -sc * 0.55, sc * 0.85, -sc * 0.14);
          ctx.lineTo(sc * 0.62, 0);
          ctx.lineTo(sc * 0.85, sc * 0.14);
          ctx.bezierCurveTo(sc * 0.55, sc * 0.55, -sc * 0.3, sc * 0.65, -sc * 0.85, 0);
          ctx.fill();
        }
      } else if (mode === 'leaves' || mode === 'leaves_fast') {
        const sc = p.sz * p.depth * (mode === 'leaves_fast' ? 1.38 : 1.0);
        if (p.layer === 2) {
          // 贴近镜头的柔焦高速掠叶散景
          const lg = ctx.createRadialGradient(0, 0, 2, 0, 0, sc * 1.25);
          lg.addColorStop(0, 'rgba(148, 222, 92, 0.62)');
          lg.addColorStop(0.6, 'rgba(84, 172, 68, 0.25)');
          lg.addColorStop(1, 'rgba(60, 140, 52, 0)');
          ctx.scale(1.4, 0.58 * tumble);
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(0, 0, sc * 1.25, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.scale(1, tumble);
          const lg = ctx.createLinearGradient(-sc, -sc * 0.3, sc, sc * 0.3);
          if (i % 3 === 0) {
            lg.addColorStop(0, '#d8f48c');
            lg.addColorStop(0.55, '#86cf58');
            lg.addColorStop(1, '#4c983e');
          } else {
            lg.addColorStop(0, '#9be46c');
            lg.addColorStop(0.55, '#52b856');
            lg.addColorStop(1, '#2f7a3d');
          }
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.moveTo(-sc, 0);
          ctx.quadraticCurveTo(-sc * 0.1, -sc * 0.56, sc, 0);
          ctx.quadraticCurveTo(-sc * 0.1, sc * 0.56, -sc, 0);
          ctx.fill();
          // 细腻中脉高光
          ctx.strokeStyle = 'rgba(232, 255, 186, 0.45)';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(-sc * 0.85, 0);
          ctx.lineTo(sc * 0.78, 0);
          ctx.stroke();
        }
      } else {
        // gold dust / sunlit bokeh motes
        ctx.globalCompositeOperation = 'screen';
        const r = p.sz * (p.layer === 2 ? 1.15 : 0.45) * p.depth;
        const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2.2);
        rg.addColorStop(0, 'rgba(255, 252, 224, 0.88)');
        rg.addColorStop(0.45, 'rgba(255, 214, 126, 0.36)');
        rg.addColorStop(1, 'rgba(255, 190, 90, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(0, 0, r * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // 动态体积丁达尔阳光柱（斜射扫掠，支持局部画框自定义 originY）
  function drawGodRays(ctx, W, H, t, alpha, originX, originY) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const ox = originX !== undefined ? originX : W * 0.16;
    const oy = originY !== undefined ? originY : -80;
    for (let i = 0; i < 6; i++) {
      const ang = 0.42 + i * 0.14 + Math.sin(t * 0.42 + i * 1.4) * 0.035;
      const spread = 90 + (i % 3) * 48;
      const rayA = alpha * (0.12 + 0.09 * Math.sin(t * 0.95 + i * 1.7));
      const len = W * 1.38;
      const g = ctx.createLinearGradient(ox, oy, ox + Math.cos(ang) * len, oy + Math.sin(ang) * len);
      g.addColorStop(0.0, `rgba(255, 248, 212, ${(rayA * 1.35).toFixed(3)})`);
      g.addColorStop(0.55, `rgba(255, 232, 168, ${rayA.toFixed(3)})`);
      g.addColorStop(1.0, 'rgba(255, 224, 148, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + Math.cos(ang - 0.03) * len - spread, oy + Math.sin(ang - 0.03) * len);
      ctx.lineTo(ox + Math.cos(ang + 0.03) * len + spread, oy + Math.sin(ang + 0.03) * len);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 底部手书像素伴行步径（美铃 + 当前关键伙伴真实像素迈步同行，精准接地与身高比例）
  function drawShoushuPixelRail(ctx, W, H, t, compKey, compAlpha, railAlpha) {
    if (railAlpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = railAlpha;
    const railY = H - 122;

    ctx.strokeStyle = 'rgba(255, 232, 182, 0.42)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(86, railY + 26);
    ctx.lineTo(W - 86, railY + 26);
    ctx.stroke();

    const stepDist = t * 145;
    for (let i = 0; i < 24; i++) {
      const gx = 96 + (((i * 84 + stepDist) % (W - 192)) + (W - 192)) % (W - 192);
      ctx.fillStyle = 'rgba(255, 238, 192, 0.48)';
      ctx.beginPath();
      ctx.arc(gx, railY + 26 + Math.sin(i * 1.9) * 2.5, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }

    const walkSeq = [0, 1, 2, 1];
    const wf = walkSeq[Math.floor(t * 6.5) % 4];
    const heroImg = MV.ACT7_IMG[`hero_l${wf}`];
    const heroX = W - 340;
    const heroBob = Math.abs(Math.sin(t * 6.5 * Math.PI * 0.5)) * -4.5;

    if (heroImg) {
      ctx.imageSmoothingEnabled = false;
      const sc = 2.45;
      const sw = Math.round(heroImg.width * sc);
      const sh = Math.round(heroImg.height * sc);
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath();
      ctx.ellipse(heroX, railY + 25, sw * 0.28, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(heroImg, Math.round(heroX - sw * 0.5), Math.round(railY + 24 - sh + heroBob), sw, sh);
      ctx.imageSmoothingEnabled = true;
    }

    if (compKey && compAlpha > 0.01) {
      const cf = walkSeq[Math.floor(t * 6.0 + 1) % 4];
      const cImg = MV.ACT7_IMG[`${compKey}_l${cf}`];
      if (cImg) {
        const scaleMap = { zuietsu: 3.15, giten: 3.22, nariha: 2.58, renka: 2.82, sui: 2.42 };
        const footPadMap = { zuietsu: 4, giten: 0, nariha: 0, renka: 0, sui: 0 };
        const sc = scaleMap[compKey] || 2.65;
        const footFix = (footPadMap[compKey] || 0) * sc;
        const sw = Math.round(cImg.width * sc);
        const sh = Math.round(cImg.height * sc);
        const cx = heroX + 128 + (1 - compAlpha) * 34;
        const cbob = Math.abs(Math.sin((t * 6.0 + 0.5) * Math.PI * 0.5)) * -3.5;

        ctx.save();
        ctx.globalAlpha = railAlpha * compAlpha;
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.beginPath();
        ctx.ellipse(cx, railY + 25, sw * 0.26, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(cImg, Math.round(cx - sw * 0.5), Math.round(railY + 24 - sh + footFix + cbob), sw, sh);
        ctx.imageSmoothingEnabled = true;
        ctx.restore();
      }
    }
    ctx.restore();
  }

  // 和风烫金圆形手书徽章灯笼卡片（五官精准居中 + 暖光晕 + 书法名签）
  function drawLanternMedallion(ctx, imgKey, cx, cy, r, t, alpha, enterU, name, glowCol, isDark) {
    const img = MV.ACT7_IMG[imgKey];
    if (!img || alpha <= 0.01) return;
    const pop = enterU !== undefined ? easeOutBack(enterU) : 1;
    const bob = Math.sin(t * 2.0 + cx * 0.013) * 5.5;
    const rr = r * pop;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy + bob);

    const rg = ctx.createRadialGradient(0, 0, rr * 0.4, 0, 0, rr * 1.9);
    rg.addColorStop(0, glowCol || 'rgba(255, 218, 138, 0.55)');
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, 0, rr * 1.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = 'rgba(18, 12, 8, 0.42)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#fcf4e3';
    ctx.beginPath();
    ctx.arc(0, 0, rr + 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, rr, 0, Math.PI * 2);
    ctx.clip();
    const fitSc = (rr * 2.02) / Math.max(1, Math.min(img.width, img.height));
    const dw = img.width * fitSc;
    const dh = img.height * fitSc;
    ctx.drawImage(img, -dw * 0.5, -dh * 0.52, dw, dh);
    ctx.restore();

    ctx.strokeStyle = 'rgba(232, 186, 102, 0.92)';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(0, 0, rr + 1, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 246, 218, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, rr + 6, 0, Math.PI * 2);
    ctx.stroke();

    if (name) {
      ctx.fillStyle = isDark ? 'rgba(255, 238, 198, 0.95)' : '#523824';
      ctx.font = '600 22px "Noto Serif SC", "Songti SC", "Microsoft YaHei", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      if (isDark) {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.78)';
        ctx.shadowBlur = 8;
      }
      ctx.fillText(name, 0, rr + 14);
    }
    ctx.restore();
  }

  // ===================== 4. 各乐章专属动态舞台渲染（精确同步 Whisper 时间轴！） =====================

  // M01 (0.0 ~ 12.9s)：白光散尽 -> 和风宣纸卷轴舒展 -> 赤姬化天姬旋转流光 -> 墨书开篇题字
  function renderIntroScroll(ctx, W, H, t) {
    drawWashiCanvas(ctx, W, H, t, '#f9f2e4', '#e8dac0', 'rgba(255, 214, 146, 0.22)');

    const openU = smoothstep(1.2, 4.8, t);
    const rollHalfW = lerp(40, W * 0.44, easeInOutCubic(openU));
    const scrollTop = H * 0.14;
    const scrollH = H * 0.72;
    const cx = W * 0.5;

    ctx.save();
    ctx.shadowColor = 'rgba(54, 38, 22, 0.24)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#fcf7ec';
    ctx.fillRect(cx - rollHalfW, scrollTop, rollHalfW * 2, scrollH);
    ctx.shadowColor = 'transparent';

    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - rollHalfW, scrollTop, rollHalfW * 2, scrollH);
    ctx.clip();

    const ig = ctx.createRadialGradient(cx, H * 0.48, 30, cx, H * 0.48, 560);
    ig.addColorStop(0, 'rgba(255, 240, 198, 0.72)');
    ig.addColorStop(0.55, 'rgba(232, 245, 232, 0.35)');
    ig.addColorStop(1, 'rgba(248, 238, 220, 0.05)');
    ctx.fillStyle = ig;
    ctx.fillRect(cx - rollHalfW, scrollTop, rollHalfW * 2, scrollH);

    // 淡雅水墨金纹底环
    ctx.save();
    ctx.translate(cx - 260, H * 0.50);
    ctx.rotate(t * 0.18);
    ctx.strokeStyle = 'rgba(202, 162, 92, 0.32)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 210, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, 242, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 原版妖刀赤姬 -> 圣洁发光天姬 交叉蜕变漂浮动画
    const morphU = smoothstep(4.5, 7.8, t);
    const bladeBob = Math.sin(t * 2.1) * 9;
    const bladeRot = -0.35 + Math.sin(t * 0.9) * 0.05;
    const aka = MV.ACT7_IMG.orig_prop_akahime;
    const ten = MV.ACT7_IMG.orig_prop_tenhime;
    ctx.save();
    ctx.translate(cx - 260, H * 0.50 + bladeBob);
    ctx.rotate(bladeRot);
    if (aka && morphU < 0.99) {
      ctx.globalAlpha = (1 - morphU) * smoothstep(1.6, 3.6, t);
      ctx.drawImage(aka, -155, -205, 310, 410);
    }
    if (ten && morphU > 0.01) {
      ctx.globalAlpha = morphU;
      const gHalo = ctx.createRadialGradient(0, 0, 15, 0, 0, 240);
      gHalo.addColorStop(0, 'rgba(170, 246, 255, 0.52)');
      gHalo.addColorStop(0.6, 'rgba(255, 232, 158, 0.22)');
      gHalo.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gHalo;
      ctx.fillRect(-240, -240, 480, 480);
      ctx.drawImage(ten, -160, -212, 320, 424);
    }
    ctx.restore();

    // 右侧动态毛笔主标题《归途 · 大灵树下》+ 朱红印章
    const titleA = smoothstep(3.4, 5.8, t);
    if (titleA > 0.01) {
      ctx.save();
      ctx.globalAlpha = titleA;
      ctx.fillStyle = '#33241a';
      ctx.font = '700 84px "Noto Serif SC", "Songti SC", "SimSun", serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('归途', cx + 45, H * 0.39);

      ctx.fillStyle = '#8b5e34';
      ctx.font = '600 44px "Noto Serif SC", "Songti SC", serif';
      ctx.fillText('· 大灵树下 ·', cx + 45, H * 0.495);

      const subA = smoothstep(5.0, 7.2, t);
      ctx.globalAlpha = subA;
      ctx.fillStyle = '#6b5542';
      ctx.font = '500 24px "Noto Serif SC", "Microsoft YaHei", serif';
      ctx.fillText('《妖狐淫刀》终章手书纪念影画', cx + 48, H * 0.585);
      ctx.fillStyle = '#9a7a52';
      ctx.font = '500 20px "Noto Serif SC", "Microsoft YaHei", serif';
      ctx.fillText('Vocal · 美铃（幼狐独唱）', cx + 48, H * 0.638);
      ctx.restore();

      drawRedSeal(ctx, '天姬', cx + 258, H * 0.38, smoothstep(4.6, 5.8, t), smoothstep(4.6, 5.7, t));
    }

    // 底部 6 位原版角色微笑小徽章在开嗓前依次绽放完毕
    const badgeKeys = ['orig_face_nariha', 'orig_face_zuietsu', 'orig_face_renka', 'orig_face_giten', 'orig_face_sui', 'orig_face_hero_happy'];
    for (let i = 0; i < badgeKeys.length; i++) {
      const ba = smoothstep(5.8 + i * 0.60, 6.7 + i * 0.60, t);
      const bImg = MV.ACT7_IMG[badgeKeys[i]];
      if (!bImg || ba <= 0.01) continue;
      const bx = cx + 68 + i * 86;
      const by = H * 0.745 + Math.sin(t * 2.4 + i) * 4;
      ctx.save();
      ctx.globalAlpha = ba;
      ctx.beginPath();
      ctx.arc(bx, by, 30, 0, Math.PI * 2);
      ctx.clip();
      const fitSc = 62 / Math.max(1, Math.min(bImg.width, bImg.height));
      ctx.drawImage(bImg, bx - bImg.width * fitSc * 0.5, by - bImg.height * fitSc * 0.52, bImg.width * fitSc, bImg.height * fitSc);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = ba;
      ctx.strokeStyle = 'rgba(196, 152, 86, 0.85)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(bx, by, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    for (const side of [-1, 1]) {
      const rx = cx + side * rollHalfW;
      const rg = ctx.createLinearGradient(rx - 14, 0, rx + 14, 0);
      rg.addColorStop(0, '#4f321e');
      rg.addColorStop(0.5, '#8c5d36');
      rg.addColorStop(1, '#3b2415');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.roundRect(rx - 13, scrollTop - 22, 26, scrollH + 44, 8);
      ctx.fill();
      ctx.fillStyle = '#e8c47a';
      ctx.fillRect(rx - 15, scrollTop - 26, 30, 12);
      ctx.fillRect(rx - 15, scrollTop + scrollH + 14, 30, 12);
    }
    ctx.restore();

    drawFloatingNature(ctx, W, H, t, 'sakura', 0.85);
    drawFloatingNature(ctx, W, H, t, 'gold', 0.65);

    if (t < 3.4) {
      const wA = 1.0 - smoothstep(0.0, 3.2, t);
      ctx.fillStyle = `rgba(255, 253, 246, ${wA.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // M02 ~ M10 (12.90s ~ 112.40s)：手书叙事双层分镜大舞台（全 60fps 真原版实机对话短片 + 真实光学特效！）
  function renderShoushuStoryStage(ctx, W, H, t) {
    let colTop = '#f7efe0', colBot = '#e6d6bc', tint = 'rgba(255, 214, 145, 0.20)';
    if (t >= 26.5 && t < 40.3) {
      colTop = '#e4edf5'; colBot = '#cbd8e6'; tint = 'rgba(165, 198, 238, 0.24)';
    } else if (t >= 54.1 && t < 70.6) {
      colTop = '#f4ecd8'; colBot = '#d6e4ec'; tint = 'rgba(130, 224, 240, 0.22)';
    } else if (t >= 76.96 && t < 84.1) {
      colTop = '#efe5d2'; colBot = '#d4dec8'; tint = 'rgba(255, 168, 92, 0.22)';
    } else if (t >= 84.1 && t < 90.26) {
      colTop = '#1e253e'; colBot = '#2d3556'; tint = 'rgba(138, 168, 240, 0.20)';
    } else if (t >= 90.26 && t < 97.0) {
      colTop = '#dfefe2'; colBot = '#c4dfc9'; tint = 'rgba(116, 232, 168, 0.24)';
    } else if (t >= 97.0) {
      colTop = '#221d2b'; colBot = '#3d2a28'; tint = 'rgba(255, 192, 108, 0.26)';
    }
    drawWashiCanvas(ctx, W, H, t, colTop, colBot, tint);

    const darkBg = (t >= 84.1 && t < 90.26) || t >= 97.0;

    // ---- M02: 12.90 ~ 26.62s 掌心余温（含 100% 真原版破界救人 60fps 含对话实录！） ----
    if (t >= 12.2 && t <= 27.3) {
      const u = clamp((t - 12.90) / 13.72, 0, 1);
      const a = smoothstep(12.2, 13.4, t) * (1 - smoothstep(26.1, 27.2, t));
      const wipe = smoothstep(12.6, 14.3, t);
      drawShoushuFrame(ctx, MV.ACT7_IMG.sh_01_wake, 68, 56, 1310, 738, {
        alpha: a,
        wipeU: wipe,
        scale: lerp(1.03, 1.11, u),
        panX: lerp(-22, 18, u),
        panY: lerp(10, -12, u),
        t,
        innerFx: (c, fw, fh, tt) => {
          // 真实光学呼吸狐火辉光 + 热对流上升微火星（与美铃手绘掌心火焰浑然天成！）
          drawOpticalFlameGlow(c, fw * 0.032, fh * 0.035, 34, tt, 1, false);
          drawGodRays(c, fw, fh, tt, 0.50, -fw * 0.36, -fh * 0.5 - 60);
        },
      });
      drawOrigFloat(ctx, 'orig_face_nariha', 1638, 212, 238, t, a * smoothstep(13.8, 15.2, t), smoothstep(13.8, 15.2, t), 'rgba(255, 222, 168, 0.42)');
      // 右下：100% 原版游戏《社ED3》业叶破界救美铃 60fps 真机含中文对话长镜头（零循环！）
      drawClipCard(ctx, 'clip_01_rescue', 1428, 396, 424, 318, t, '仙术遁地经界相救', 0.025, a * smoothstep(14.2, 15.6, t));
      drawFloatingNature(ctx, W, H, t, 'gold', a * 0.85);
    }

    // ---- M03: 26.62 ~ 40.30s 西山风雪与赤姬 ----
    if (t >= 26.0 && t <= 41.0) {
      const u = clamp((t - 26.62) / 13.68, 0, 1);
      const a = smoothstep(26.0, 27.2, t) * (1 - smoothstep(39.8, 40.9, t));
      const wipe = smoothstep(26.4, 28.0, t);
      drawShoushuFrame(ctx, MV.ACT7_IMG.sh_02_snow, 504, 56, 1340, 754, {
        alpha: a,
        wipeU: wipe,
        scale: lerp(1.04, 1.13, u),
        panX: lerp(26, -26, u),
        panY: lerp(-8, 12, u),
        frameCol: 'rgba(182, 208, 236, 0.88)',
        t,
        innerFx: (c, fw, fh, tt) => {
          // 精准贴合手绘赤姬刀柄与剑鞘处的微弱猩红暗影妖气丝（随缩放平移精准跟随！）
          const curSc = lerp(1.04, 1.13, u);
          const curPx = lerp(26, -26, u);
          const curPy = lerp(-8, 12, u);
          drawMiasmaWisps(c, -fw * 0.12 * curSc + curPx, fh * 0.21 * curSc + curPy, tt, 0.85);
          // 远方西山寒风薄雾流光
          c.save();
          c.globalCompositeOperation = 'screen';
          const fogX = ((tt * 90) % (fw * 1.4)) - fw * 0.7;
          const fg = c.createRadialGradient(fogX, -fh * 0.18, 20, fogX, -fh * 0.18, 420);
          fg.addColorStop(0, 'rgba(225, 240, 255, 0.14)');
          fg.addColorStop(1, 'rgba(210, 230, 250, 0)');
          c.fillStyle = fg;
          c.fillRect(-fw * 0.5, -fh * 0.5, fw, fh);
          c.restore();
        },
      });
      const mtn = MV.ACT7_IMG.orig_bg_mountains;
      if (mtn) {
        drawShoushuFrame(ctx, mtn, 78, 86, 376, 250, {
          alpha: a * smoothstep(27.2, 28.8, t),
          scale: 1.18,
          panX: lerp(22, -22, u),
          rot: -0.025,
          radius: 10,
          frameCol: 'rgba(176, 202, 232, 0.85)',
          t,
        });
      }
      drawOrigFloat(ctx, 'orig_prop_akahime', 265, 565, 300, t, a * smoothstep(31.0, 33.0, t), smoothstep(31.0, 33.0, t), 'rgba(210, 52, 68, 0.36)');
      drawFloatingNature(ctx, W, H, t, 'snow', a * 1.0);
    }

    // ---- M04: 40.30 ~ 54.10s 童年旧字与仙狐神社（含 60fps 真原版委托和服中文对话！） ----
    if (t >= 39.7 && t <= 54.8) {
      const u = clamp((t - 40.30) / 13.80, 0, 1);
      const a = smoothstep(39.7, 40.9, t) * (1 - smoothstep(53.5, 54.7, t));
      const wipe = smoothstep(40.1, 41.7, t);
      drawShoushuFrame(ctx, MV.ACT7_IMG.sh_03_scroll, 68, 56, 1310, 738, {
        alpha: a,
        wipeU: wipe,
        scale: lerp(1.03, 1.12, u),
        panX: lerp(-20, 26, u),
        panY: lerp(14, -10, u),
        t,
        innerFx: (c, fw, fh, tt) => {
          drawGodRays(c, fw, fh, tt, 0.44, -fw * 0.42, -fh * 0.5 - 60);
        },
      });

      // 右上：100% 原版游戏《仙狐之社》60fps 含中文对话长镜头
      drawClipCard(ctx, 'clip_02_shrine_dlg', 1428, 66, 424, 318, t, '仙狐之社温馨嘱托', 0.020, a * smoothstep(40.6, 42.0, t));

      // 右下：动态展开的童年翻皱泛黄毛笔卷轴，精确卡在 47.78s 唱「神社那页翻皱的童年旧字」时逐字描红！
      const scU = smoothstep(45.6, 47.6, t);
      if (scU > 0.01) {
        ctx.save();
        ctx.globalAlpha = a * scU;
        const sx = 1432, sy = 442, sw = 420, sh = 336;
        const curH = Math.max(24, sh * easeOutCubic(scU));
        ctx.shadowColor = 'rgba(65, 42, 20, 0.36)';
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 10;
        ctx.fillStyle = '#f5e7c8';
        ctx.beginPath();
        ctx.roundRect(sx, sy, sw, curH, 12);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = '#b48a54';
        ctx.lineWidth = 2.2;
        ctx.stroke();

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(sx + 2, sy + 2, sw - 4, curH - 4, 10);
        ctx.clip();

        const noteLines = [
          '「等我长大了，',
          '　想变成业叶大人那样！',
          '　因为业叶大人是最强、',
          '　也是最帅的。」',
        ];
        const fullChars = noteLines.join('').length;
        const shownChars = Math.floor(clamp((t - 46.8) / 5.2, 0, 1) * fullChars);
        ctx.fillStyle = '#47301e';
        ctx.font = '600 25px "KaiTi", "STKaiti", "Noto Serif SC", serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        let acc = 0;
        for (let li = 0; li < noteLines.length; li++) {
          const ln = noteLines[li];
          const take = clamp(shownChars - acc, 0, ln.length);
          if (take > 0) {
            ctx.fillText(ln.slice(0, take), sx + 30, sy + 46 + li * 54);
          }
          acc += ln.length;
        }
        const sigA = smoothstep(48.0, 49.4, t);
        if (sigA > 0.01) {
          ctx.globalAlpha = a * scU * sigA;
          ctx.fillStyle = 'rgba(155, 52, 42, 0.88)';
          ctx.font = '600 18px "Noto Serif SC", serif';
          ctx.textAlign = 'right';
          ctx.fillText('—— 翻皱的童年旧纸', sx + sw - 26, sy + sh - 34);
        }
        ctx.restore();
        ctx.restore();
      }
      drawFloatingNature(ctx, W, H, t, 'sakura', a * 0.92);
    }

    // ---- M05: 54.10 ~ 70.60s 绝境不屈 · Boss 俯视视角下跌落羽海死握洁白天姬（方案 B 全新水彩原画！） ----
    if (t >= 53.5 && t <= 71.2) {
      const u = clamp((t - 54.10) / 16.50, 0, 1);
      const a = smoothstep(53.5, 54.7, t) * (1 - smoothstep(69.9, 71.1, t));
      const wipe = smoothstep(53.9, 55.4, t);
      const curSc = lerp(1.02, 1.12, u);
      const curPy = lerp(12, -8, u);
      drawShoushuFrame(ctx, MV.ACT7_IMG.sh_04_boss_duel || MV.ACT7_IMG.sh_04_tenhime, 290, 52, 1340, 754, {
        alpha: a,
        wipeU: wipe,
        scale: curSc,
        panY: curPy,
        frameCol: 'rgba(162, 240, 255, 0.90)',
        t,
        innerFx: (c, fw, fh, tt) => {
          // 精准贴合方案 B 斜握天姬刀锋青白流光核心，克制通透绝不遮挡人物眼神！
          drawAnamorphicFlare(c, fw * 0.015 * curSc, fh * 0.12 * curSc + curPy, fw, fh, tt, 0.56);
          drawOpticalFlameGlow(c, fw * 0.095 * curSc, fh * 0.21 * curSc + curPy, 26, tt, 4, true);
        },
      });
      drawOrigFloat(ctx, 'orig_prop_mirror', 148, 430, 230, t, a * smoothstep(55.2, 56.8, t), smoothstep(55.2, 56.8, t), 'rgba(255, 224, 136, 0.50)');
      drawOrigFloat(ctx, 'orig_prop_tenhime', 1772, 430, 310, t, a * smoothstep(56.6, 58.2, t), smoothstep(56.6, 58.2, t), 'rgba(138, 244, 255, 0.58)');
      drawFloatingNature(ctx, W, H, t, 'gold', a * 1.05);
    }

    // ---- M06: 70.60 ~ 76.96s 仙狐之社从未熄灭的守望灯火（独立 60fps 长漫步实录！） ----
    if (t >= 70.0 && t <= 77.6) {
      const a = smoothstep(70.0, 71.0, t) * (1 - smoothstep(76.6, 77.5, t));
      drawClipCard(ctx, 'clip_03_shrine_watch', 110, 62, 1024, 738, t, '仙狐之社从未熄灭的守望灯火', -0.007, a);
      drawOrigFloat(ctx, 'orig_full_nariha', 1515, 432, 560, t, a * smoothstep(70.8, 72.1, t), smoothstep(70.8, 72.1, t), 'rgba(255, 218, 165, 0.55)');
      drawFloatingNature(ctx, W, H, t, 'foxfire', a * 0.92);
    }

    // ---- M07: 76.96 ~ 84.10s 狂猿穗江津挥刀劈碎漫天狂藤（含 60fps 杉成洞窟原版对话！） ----
    if (t >= 76.5 && t <= 84.7) {
      const u = clamp((t - 76.96) / 7.14, 0, 1);
      const a = smoothstep(76.5, 77.4, t) * (1 - smoothstep(83.7, 84.6, t));
      const hitShake = u < 0.18 ? Math.sin(t * 56) * (1 - u / 0.18) * 9 : 0;
      const m7Sc = lerp(1.06, 1.15, u);
      const m7Px = lerp(-26, 22, u);
      drawShoushuFrame(ctx, MV.ACT7_IMG.sh_05_zuietsu, 530 + hitShake, 56 + hitShake * 0.4, 1320, 742, {
        alpha: a,
        wipeU: smoothstep(76.8, 77.9, t),
        scale: m7Sc,
        panX: m7Px,
        frameCol: 'rgba(255, 184, 108, 0.92)',
        t,
        innerFx: (c, fw, fh, tt) => {
          // 100% 像素级精准锁定原画刀锋斩断荆棘的橙白交击点（随缩放平移实时追踪！）
          drawBattleSparks(c, fw * 0.328 * m7Sc + m7Px, fh * 0.029 * m7Sc, tt, 1.0);
        },
      });
      drawClipCard(ctx, 'clip_04_cave_dlg', 62, 68, 424, 318, t, '杉成洞窟大妖立誓', -0.022, a * smoothstep(77.2, 78.3, t));
      drawOrigFloat(ctx, 'orig_full_zuietsu', 274, 608, 336, t, a * smoothstep(77.8, 79.1, t), smoothstep(77.8, 79.1, t), 'rgba(255, 154, 72, 0.44)');
      drawFloatingNature(ctx, W, H, t, 'leaves', a * 0.85);
    }

    // ---- M08: 84.10 ~ 90.26s 京都月夜凌华（含 60fps 古都京都凌华原版对话！） ----
    if (t >= 83.6 && t <= 90.9) {
      const u = clamp((t - 84.10) / 6.16, 0, 1);
      const a = smoothstep(83.6, 84.5, t) * (1 - smoothstep(89.9, 90.8, t));
      drawShoushuFrame(ctx, MV.ACT7_IMG.sh_06_renka, 68, 56, 1310, 738, {
        alpha: a,
        wipeU: smoothstep(83.9, 85.0, t),
        scale: lerp(1.03, 1.11, u),
        panY: lerp(10, -12, u),
        frameCol: 'rgba(176, 198, 255, 0.86)',
        t,
        innerFx: (c, fw, fh, tt) => {
          c.save();
          c.globalCompositeOperation = 'screen';
          // 室外露台满月柔银光晕（精准对齐画面左上方满月坐标！）
          const mp = 0.24 + 0.08 * Math.sin(tt * 2.1);
          const moonGlow = c.createRadialGradient(-fw * 0.148, -fh * 0.365, 12, -fw * 0.148, -fh * 0.365, 310);
          moonGlow.addColorStop(0, `rgba(222, 238, 255, ${mp.toFixed(3)})`);
          moonGlow.addColorStop(0.55, `rgba(150, 186, 250, ${(mp * 0.36).toFixed(3)})`);
          moonGlow.addColorStop(1, 'rgba(110, 145, 240, 0)');
          c.fillStyle = moonGlow;
          c.fillRect(-fw * 0.5, -fh * 0.5, fw, fh);

          // 掌心「天兽圣石」温柔翡翠清光呼吸（精准贴合两人交握的掌心！）
          const gp = 0.28 + 0.12 * Math.sin(tt * 3.4);
          const gemGlow = c.createRadialGradient(fw * 0.088, fh * 0.060, 4, fw * 0.088, fh * 0.060, 118);
          gemGlow.addColorStop(0, `rgba(225, 255, 236, ${(gp * 1.15).toFixed(3)})`);
          gemGlow.addColorStop(0.45, `rgba(120, 245, 192, ${(gp * 0.52).toFixed(3)})`);
          gemGlow.addColorStop(1, 'rgba(80, 220, 170, 0)');
          c.fillStyle = gemGlow;
          c.beginPath();
          c.arc(fw * 0.088, fh * 0.060, 118, 0, Math.PI * 2);
          c.fill();

          // 栏杆外夜池月影微澜漫反射
          const wp = 0.14 + 0.06 * Math.sin(tt * 2.6 + 0.8);
          const waterGlow = c.createRadialGradient(-fw * 0.14, fh * 0.16, 15, -fw * 0.14, fh * 0.16, 240);
          waterGlow.addColorStop(0, `rgba(195, 226, 255, ${wp.toFixed(3)})`);
          waterGlow.addColorStop(1, 'rgba(120, 165, 235, 0)');
          c.fillStyle = waterGlow;
          c.fillRect(-fw * 0.5, -fh * 0.5, fw, fh);

          // 月下莲池漂浮暖金萤火
          for (let k = 0; k < 14; k++) {
            const fx = (hash(k * 7) - 0.5) * fw * 0.84 + Math.sin(tt * 1.1 + k * 1.9) * 28;
            const fy = (hash(k * 11) - 0.18) * fh * 0.52 + Math.cos(tt * 0.9 + k * 2.3) * 16;
            const fa = 0.35 + 0.45 * Math.sin(tt * 2.8 + k * 2.1);
            const fg = c.createRadialGradient(fx, fy, 0, fx, fy, 12);
            fg.addColorStop(0, `rgba(255, 252, 220, ${fa.toFixed(3)})`);
            fg.addColorStop(0.4, `rgba(255, 224, 138, ${(fa * 0.45).toFixed(3)})`);
            fg.addColorStop(1, 'rgba(255, 200, 100, 0)');
            c.fillStyle = fg;
            c.beginPath();
            c.arc(fx, fy, 12, 0, Math.PI * 2);
            c.fill();
          }
          c.restore();
        },
      });
      drawOrigFloat(ctx, 'orig_face_renka', 1638, 206, 232, t, a * smoothstep(84.4, 85.6, t), smoothstep(84.4, 85.6, t), 'rgba(176, 196, 255, 0.45)');
      drawClipCard(ctx, 'clip_05_kyoto_dlg', 1428, 396, 424, 318, t, '京都月夜阳台倾心相托', 0.022, a * smoothstep(84.6, 85.8, t));
      drawFloatingNature(ctx, W, H, t, 'sakura', a * 0.72);
    }

    // ---- M09: 90.26 ~ 97.00s 秘绿深林翠与义天托付明翠勾玉（含 60fps 大灵树原版对话！） ----
    if (t >= 89.8 && t <= 97.6) {
      const u = clamp((t - 90.26) / 6.74, 0, 1);
      const a = smoothstep(89.8, 90.7, t) * (1 - smoothstep(96.6, 97.5, t));
      drawShoushuFrame(ctx, MV.ACT7_IMG.sh_07_forest, 530, 56, 1320, 742, {
        alpha: a,
        wipeU: smoothstep(90.0, 91.1, t),
        scale: lerp(1.03, 1.12, u),
        panX: lerp(22, -22, u),
        frameCol: 'rgba(136, 242, 182, 0.90)',
        t,
        innerFx: (c, fw, fh, tt) => {
          // 真实秘绿森林荧光孢子 + 翠玉流光！
          drawForestSpores(c, -fw * 0.01, fh * 0.14, fw, fh, tt, 1.0);
          drawGodRays(c, fw, fh, tt, 0.35, -fw * 0.32, -fh * 0.5 - 60);
        },
      });
      drawClipCard(ctx, 'clip_06_forest_dlg', 62, 68, 424, 318, t, '秘绿深林树下聚首', -0.020, a * smoothstep(90.4, 91.5, t));
      drawOrigFloat(ctx, 'orig_prop_magatama', 132, 558, 148, t, a * smoothstep(90.8, 92.0, t), smoothstep(90.8, 92.0, t), 'rgba(105, 248, 168, 0.52)');
      drawOrigFloat(ctx, 'orig_full_giten', 348, 632, 252, t, a * smoothstep(91.3, 92.5, t), smoothstep(91.3, 92.5, t), 'rgba(195, 242, 168, 0.42)');
      drawFloatingNature(ctx, W, H, t, 'leaves', a * 0.95);
    }

    // ---- M10: 97.00 ~ 112.40s 刀锋斩破长夜（100% 原版神域终战觉醒对话实录！）& 整片人间灯火 ----
    if (t >= 96.5 && t <= 113.0) {
      const a = smoothstep(96.5, 97.4, t) * (1 - smoothstep(111.6, 112.8, t));
      if (t < 105.0) {
        const u = clamp((t - 97.00) / 7.40, 0, 1);
        const ka = a * (1 - smoothstep(103.9, 104.9, t));
        drawShoushuFrame(ctx, MV.ACT7_IMG.sh_04_tenhime, 68, 52, 1210, 742, {
          alpha: ka,
          wipeU: smoothstep(96.8, 97.9, t),
          scale: lerp(1.13, 1.24, u),
          panX: lerp(22, -16, u),
          panY: lerp(34, -22, u),
          frameCol: 'rgba(255, 224, 148, 0.94)',
          t,
          innerFx: (c, fw, fh, tt) => {
            drawAnamorphicFlare(c, -fw * 0.04, -fh * 0.22, fw, fh, tt, 1.05);
            drawGodRays(c, fw, fh, tt, 0.72, 0, -fh * 0.5 - 60);
          },
        });
        // 100% 原版游戏《淫神の間》60fps 天姬觉醒高燃中文对话实录！（彻底告别自制假录屏！）
        drawClipCard(ctx, 'clip_07_finale_dlg', 1326, 98, 524, 393, t, '淫神之间天姬觉醒', 0.018, ka);
        drawOrigFloat(ctx, 'orig_prop_tenhime', 1588, 686, 238, t, ka * smoothstep(97.8, 99.0, t), smoothstep(97.8, 99.0, t), 'rgba(150, 244, 255, 0.62)');
      }
      if (t >= 103.8) {
        const la = a * smoothstep(103.8, 105.1, t);
        ctx.save();
        ctx.globalAlpha = la;
        ctx.translate(W * 0.5, 428);
        ctx.strokeStyle = 'rgba(255, 224, 146, 0.28)';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.ellipse(0, 0, 520, 248, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.save();
        ctx.rotate(t * 0.14);
        ctx.setLineDash([12, 12]);
        ctx.strokeStyle = 'rgba(165, 242, 255, 0.26)';
        ctx.beginPath();
        ctx.arc(0, 0, 188, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        ctx.restore();

        drawOrigFloat(ctx, 'orig_prop_tenhime', W * 0.5, 428, 350, t, la, smoothstep(104.0, 105.4, t), 'rgba(255, 228, 152, 0.72)');
        const ring = [
          { key: 'orig_face_nariha',     name: '业叶',   ang: -2.45, glow: 'rgba(255, 212, 156, 0.52)' },
          { key: 'orig_face_zuietsu',    name: '穗江津', ang: -1.48, glow: 'rgba(255, 168, 96, 0.50)' },
          { key: 'orig_face_renka',      name: '凌华',   ang: -0.52, glow: 'rgba(166, 194, 255, 0.52)' },
          { key: 'orig_face_giten',      name: '义天',   ang: 0.48,  glow: 'rgba(166, 236, 158, 0.50)' },
          { key: 'orig_face_sui',        name: '翠',     ang: 1.54,  glow: 'rgba(116, 248, 178, 0.55)' },
          { key: 'orig_face_hero_happy', name: '美铃',   ang: 2.58,  glow: 'rgba(255, 224, 136, 0.58)' },
        ];
        for (let i = 0; i < ring.length; i++) {
          const item = ring[i];
          const ia = la * smoothstep(104.2 + i * 0.48, 105.1 + i * 0.48, t);
          if (ia <= 0.01) continue;
          const aRot = item.ang + (t - 104.0) * 0.075;
          const rx = W * 0.5 + Math.cos(aRot) * 520;
          const ry = 428 + Math.sin(aRot) * 248;
          ctx.save();
          ctx.globalAlpha = ia * 0.34;
          const lg = ctx.createLinearGradient(W * 0.5, 428, rx, ry);
          lg.addColorStop(0, 'rgba(255, 238, 178, 0.65)');
          lg.addColorStop(1, 'rgba(255, 212, 132, 0.15)');
          ctx.strokeStyle = lg;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(W * 0.5, 428);
          ctx.lineTo(rx, ry);
          ctx.stroke();
          ctx.restore();

          drawLanternMedallion(ctx, item.key, rx, ry, 74, t + i, ia, smoothstep(104.2 + i * 0.48, 105.1 + i * 0.48, t), item.name, item.glow, true);
        }
      }
      drawFloatingNature(ctx, W, H, t, 'foxfire', a * 1.10);
    }

    // 底部贯穿 M03~M10 的像素手书同行轨（精确同步新时间轴！）
    let compKey = null, compA = 0;
    if (t >= 40.3 && t < 54.1)       { compKey = 'nariha';  compA = smoothstep(40.3, 41.8, t) * (1 - smoothstep(53.2, 54.1, t)); }
    else if (t >= 70.4 && t < 77.0)  { compKey = 'nariha';  compA = smoothstep(70.4, 71.4, t) * (1 - smoothstep(76.2, 77.0, t)); }
    else if (t >= 76.9 && t < 84.1)  { compKey = 'zuietsu'; compA = smoothstep(76.9, 77.9, t) * (1 - smoothstep(83.3, 84.1, t)); }
    else if (t >= 84.0 && t < 90.3)  { compKey = 'renka';   compA = smoothstep(84.0, 85.0, t) * (1 - smoothstep(89.5, 90.3, t)); }
    else if (t >= 90.2 && t < 93.6)  { compKey = 'giten';   compA = smoothstep(90.2, 91.1, t) * (1 - smoothstep(93.0, 93.6, t)); }
    else if (t >= 93.4 && t < 97.1)  { compKey = 'sui';     compA = smoothstep(93.4, 94.2, t) * (1 - smoothstep(96.3, 97.1, t)); }
    else if (t >= 97.0 && t < 112.4) { compKey = 'nariha';  compA = smoothstep(97.0, 98.2, t) * (1 - smoothstep(111.4, 112.4, t)); }

    const railA = smoothstep(26.6, 28.0, t) * (1 - smoothstep(111.4, 112.6, t));
    drawShoushuPixelRail(ctx, W, H, t, compKey, compA, railA);

    if (!darkBg) {
      const vg = ctx.createRadialGradient(W * 0.5, H * 0.5, H * 0.42, W * 0.5, H * 0.5, W * 0.65);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(62, 46, 28, 0.16)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // M11 (112.40s ~ 131.80s)：间奏 2.5D 和风画卷长镜头——六人像素同行 + 官方決戦回想明信片 + 抵达大灵树按真实身高站立迎接！
  function renderInterludeGrandWalk(ctx, W, H, t) {
    const u = clamp((t - 112.40) / 19.40, 0, 1);
    const dawn = smoothstep(0.0, 0.72, u);

    const dt = Math.max(0, t - 112.40);
    const V = 158;
    let dist;
    if (dt <= 15.6) dist = dt * V;
    else if (dt <= 18.6) {
      const s = (dt - 15.6) / 3.0;
      dist = 15.6 * V + V * 3.0 * (s - s * s + s * s * s / 3.0);
    } else {
      dist = 15.6 * V + V * 1.0;
    }

    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.76);
    sky.addColorStop(0.0, `rgb(${Math.round(lerp(28, 128, dawn))},${Math.round(lerp(36, 188, dawn))},${Math.round(lerp(66, 224, dawn))})`);
    sky.addColorStop(0.55, `rgb(${Math.round(lerp(62, 232, dawn))},${Math.round(lerp(66, 226, dawn))},${Math.round(lerp(96, 198, dawn))})`);
    sky.addColorStop(1.0, `rgb(${Math.round(lerp(132, 255, dawn))},${Math.round(lerp(106, 240, dawn))},${Math.round(lerp(116, 192, dawn))})`);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    drawGodRays(ctx, W, H, t, 0.45 + dawn * 0.45, W * 0.24);

    const layers = [
      { spd: 0.08, y: H * 0.68, col: `rgba(${Math.round(lerp(42, 92, dawn))},${Math.round(lerp(56, 134, dawn))},${Math.round(lerp(76, 118, dawn))},0.78)`, amp: 95, freq: 0.0022 },
      { spd: 0.20, y: H * 0.74, col: `rgba(${Math.round(lerp(30, 56, dawn))},${Math.round(lerp(46, 108, dawn))},${Math.round(lerp(56, 74, dawn))},0.88)`, amp: 68, freq: 0.0038 },
      { spd: 0.42, y: H * 0.79, col: `rgba(${Math.round(lerp(20, 36, dawn))},${Math.round(lerp(36, 78, dawn))},${Math.round(lerp(36, 48, dawn))},0.96)`, amp: 42, freq: 0.0065 },
    ];
    for (let li = 0; li < layers.length; li++) {
      const ly = layers[li];
      ctx.fillStyle = ly.col;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 20) {
        const wx = x - dist * ly.spd;
        const h1 = Math.sin(wx * ly.freq + li * 2.1) * ly.amp + Math.sin(wx * ly.freq * 2.3 + li) * ly.amp * 0.35;
        ctx.lineTo(x, ly.y - Math.abs(h1));
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    }

    const memCards = [
      { key: 'orig_mem_01', t0: 112.8, t1: 118.2 },
      { key: 'orig_mem_04', t0: 115.6, t1: 121.0 },
      { key: 'orig_mem_03', t0: 118.4, t1: 123.8 },
      { key: 'orig_mem_02', t0: 121.2, t1: 126.4 },
      { key: 'orig_mem_05', t0: 123.6, t1: 128.4 },
    ];
    for (let i = 0; i < memCards.length; i++) {
      const mc = memCards[i];
      if (t < mc.t0 || t > mc.t1) continue;
      const mu = (t - mc.t0) / (mc.t1 - mc.t0);
      const ma = smoothstep(0, 0.16, mu) * (1 - smoothstep(0.82, 1.0, mu));
      const mx = lerp(-180, W + 120, mu);
      const my = 128 + (i % 2) * 58 + Math.sin(mu * Math.PI) * -22;
      const mImg = MV.ACT7_IMG[mc.key];
      if (mImg) {
        drawShoushuFrame(ctx, mImg, mx - 230, my, 460, 345, {
          alpha: ma * 0.94,
          scale: 1.04,
          rot: (i % 2 === 0 ? -0.025 : 0.025) + Math.sin(t + i) * 0.008,
          radius: 12,
          t,
        });
      }
    }

    const roadY = H * 0.805;
    const grd = ctx.createLinearGradient(0, roadY - 24, 0, H);
    grd.addColorStop(0.0, `rgb(${Math.round(lerp(36, 72, dawn))},${Math.round(lerp(62, 128, dawn))},${Math.round(lerp(42, 68, dawn))})`);
    grd.addColorStop(0.42, `rgb(${Math.round(lerp(96, 178, dawn))},${Math.round(lerp(86, 158, dawn))},${Math.round(lerp(72, 118, dawn))})`);
    grd.addColorStop(1.0, `rgb(${Math.round(lerp(28, 52, dawn))},${Math.round(lerp(48, 96, dawn))},${Math.round(lerp(34, 52, dawn))})`);
    ctx.fillStyle = grd;
    ctx.fillRect(0, roadY - 24, W, H - (roadY - 24));

    for (let i = 0; i < 65; i++) {
      const fx = (((hash(i * 11) * W * 1.6 + dist) % (W + 120)) + (W + 120)) % (W + 120) - 60;
      const fy = roadY + 12 + hash(i * 13) * 160;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 248, 206, 0.85)' : 'rgba(136, 212, 112, 0.72)';
      ctx.beginPath();
      ctx.arc(fx, fy, 2.5 + hash(i * 17) * 3, 0, Math.PI * 2);
      ctx.fill();
    }

    const stopDist = 15.6 * V + V * 1.0;
    const treeX = 480 - (stopDist - dist);
    if (treeX > -650) {
      const treeImg = MV.ACT7_IMG.great_tree;
      if (treeImg) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        const tw = treeImg.width * 2.8;
        const th = treeImg.height * 2.8;
        ctx.drawImage(treeImg, Math.round(treeX - tw * 0.5), Math.round(roadY + 34 - th), Math.round(tw), Math.round(th));
        ctx.imageSmoothingEnabled = true;

        const canopyY = roadY - th + 55;
        for (let k = 0; k < 28; k++) {
          const ang = hash(k * 7 + 1) * Math.PI * 2;
          const rad = Math.sqrt(hash(k * 11 + 2)) * 410;
          const lx = treeX + Math.cos(ang) * rad * 1.32 + Math.sin(t * 1.1 + k) * 4;
          const ly = canopyY + Math.sin(ang) * rad * 0.48 - 24;
          const lr = 75 + hash(k * 17) * 85;
          const cg = ctx.createRadialGradient(lx, ly - lr * 0.15, lr * 0.15, lx, ly, lr);
          cg.addColorStop(0.0, 'rgba(42, 108, 56, 0.92)');
          cg.addColorStop(0.68, 'rgba(34, 88, 48, 0.76)');
          cg.addColorStop(1.0, 'rgba(26, 72, 38, 0)');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(lx, ly, lr, 0, Math.PI * 2);
          ctx.fill();
        }
        for (let k = 0; k < 34; k++) {
          const ang = hash(k * 13 + 31) * Math.PI * 2;
          const rad = Math.sqrt(hash(k * 19 + 7)) * 380;
          const lx = treeX + Math.cos(ang) * rad * 1.26 + Math.sin(t * 1.5 + k * 0.8) * 5;
          const ly = canopyY + Math.sin(ang) * rad * 0.44 - 38;
          const lr = 52 + hash(k * 23) * 68;
          const cg = ctx.createRadialGradient(lx - lr * 0.15, ly - lr * 0.2, lr * 0.1, lx, ly, lr);
          cg.addColorStop(0.0, k % 2 === 0 ? 'rgba(132, 208, 92, 0.86)' : 'rgba(84, 168, 76, 0.88)');
          cg.addColorStop(0.62, 'rgba(64, 142, 66, 0.58)');
          cg.addColorStop(1.0, 'rgba(54, 124, 58, 0)');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(lx, ly, lr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (let k = 0; k < 18; k++) {
          const ang = hash(k * 29 + 5) * Math.PI * 2;
          const rad = Math.sqrt(hash(k * 31 + 11)) * 310;
          const lx = treeX + 55 + Math.cos(ang) * rad * 1.15 + Math.sin(t * 1.8 + k) * 4;
          const ly = canopyY - 45 + Math.sin(ang) * rad * 0.38;
          const lr = 36 + hash(k * 37) * 44;
          const sg = ctx.createRadialGradient(lx, ly, 4, lx, ly, lr);
          sg.addColorStop(0.0, 'rgba(232, 255, 166, 0.48)');
          sg.addColorStop(1.0, 'rgba(165, 228, 98, 0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(lx, ly, lr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        ctx.restore();
      }

      const waitGroup = [
        { key: 'giten',   dx: -265, dy: -22, sc: 4.19, footPad: 0 },
        { key: 'zuietsu', dx: -102, dy: -24, sc: 4.08, footPad: 4 },
        { key: 'renka',   dx: 54,   dy: -8,  sc: 3.60, footPad: 0 },
        { key: 'sui',     dx: 168,  dy: 2,   sc: 3.12, footPad: 0 },
        { key: 'nariha',  dx: 318,  dy: 6,   sc: 3.25, footPad: 0 },
      ];
      for (let i = 0; i < waitGroup.length; i++) {
        const fr = waitGroup[i];
        const fImg = MV.ACT7_IMG[`${fr.key}_r1`];
        if (!fImg) continue;
        const fx = treeX + fr.dx;
        const fy = roadY + 48 + fr.dy;
        const bob = Math.sin(t * 2.1 + i * 1.2) * 2.2;
        const sw = Math.round(fImg.width * fr.sc);
        const sh = Math.round(fImg.height * fr.sc);
        const footFix = fr.footPad * fr.sc;
        ctx.fillStyle = 'rgba(14, 34, 18, 0.36)';
        ctx.beginPath();
        ctx.ellipse(fx, fy + 2, sw * 0.26, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(fImg, Math.round(fx - sw * 0.5), Math.round(fy - sh + footFix + bob), sw, sh);
        ctx.imageSmoothingEnabled = true;
      }
    }

    const walking = dt < 18.2;
    const walkSeq = [0, 1, 2, 1];
    const wf = walking ? walkSeq[Math.floor(t * 6.5) % 4] : 1;
    const hImg = MV.ACT7_IMG[`hero_l${wf}`];
    const hx = 1160;
    const hy = roadY + 54;
    const hBob = walking ? Math.abs(Math.sin(t * 6.5 * Math.PI * 0.5)) * -5 : 0;
    if (hImg) {
      const sc = 3.05;
      const sw = Math.round(hImg.width * sc);
      const sh = Math.round(hImg.height * sc);
      ctx.fillStyle = 'rgba(12, 28, 16, 0.38)';
      ctx.beginPath();
      ctx.ellipse(hx, hy + 2, sw * 0.28, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(hImg, Math.round(hx - sw * 0.5), Math.round(hy - sh + hBob), sw, sh);
      ctx.imageSmoothingEnabled = true;
    }

    const paradeA = smoothstep(113.0, 114.6, t) * (1 - smoothstep(123.6, 125.0, t));
    if (paradeA > 0.01) {
      // 全员稳稳入画（x=1160..1732，左右留白充裕），把最娇小的树灵翠安排在美玲与业叶之间的前景位（dy=+12），6 人清晰无裁切！
      const parade = [
        { key: 'zuietsu', off: 432, dy: -4, sc: 3.96, footPad: 4, appear: 1 },
        { key: 'giten',   off: 572, dy: -2, sc: 4.06, footPad: 0, appear: 3 },
        { key: 'renka',   off: 308, dy: -2, sc: 3.50, footPad: 0, appear: 2 },
        { key: 'nariha',  off: 194, dy: 0,  sc: 3.18, footPad: 0, appear: 0 },
        { key: 'sui',     off: 92,  dy: 12, sc: 3.05, footPad: 0, appear: 4 },
      ];
      for (let i = 0; i < parade.length; i++) {
        const pm = parade[i];
        const pf = walkSeq[Math.floor(t * 6.2 + pm.appear) % 4];
        const pImg = MV.ACT7_IMG[`${pm.key}_l${pf}`];
        if (!pImg) continue;
        const pa = paradeA * smoothstep(113.2 + pm.appear * 0.9, 114.3 + pm.appear * 0.9, t);
        if (pa <= 0.01) continue;
        const px = hx + pm.off;
        const py = hy + pm.dy;
        const sw = Math.round(pImg.width * pm.sc);
        const sh = Math.round(pImg.height * pm.sc);
        const footFix = pm.footPad * pm.sc;
        const pb = Math.abs(Math.sin((t * 6.2 + pm.appear * 0.4) * Math.PI * 0.5)) * -4.5;
        ctx.save();
        ctx.globalAlpha = pa * 0.92;
        ctx.fillStyle = 'rgba(12, 28, 16, 0.30)';
        ctx.beginPath();
        ctx.ellipse(px, py + 2, sw * 0.25, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(pImg, Math.round(px - sw * 0.5), Math.round(py - sh + footFix + pb), sw, sh);
        ctx.imageSmoothingEnabled = true;
        ctx.restore();
      }
    }

    drawFloatingNature(ctx, W, H, t, 'leaves', 0.85);
    drawFloatingNature(ctx, W, H, t, 'gold', 0.72);

    if (t > 130.8) {
      const tu = smoothstep(130.8, 132.1, t);
      ctx.save();
      ctx.fillStyle = `rgba(255, 250, 232, ${(tu * 0.45).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  // M12 ~ M14 (131.80s ~ 201.00s)：高潮 CG 动效演映（精准对齐 Whisper + 流畅越肩奔跑 POV + 真实泪光与晨光耀斑！）
  function drawAnimatedFullCG(ctx, W, H, img, alpha, scale, dx, dy, rot) {
    if (!img || alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(W * 0.5 + (dx || 0), H * 0.5 + (dy || 0));
    if (rot) ctx.rotate(rot);
    const rImg = img.width / Math.max(1, img.height);
    const rCan = W / H;
    let dw, dh;
    if (rImg > rCan) { dh = H * scale; dw = dh * rImg; }
    else { dw = W * scale; dh = dw / rImg; }
    ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
    ctx.restore();
  }

  function renderClimaxCGs(ctx, W, H, t) {
    ctx.fillStyle = '#121512';
    ctx.fillRect(0, 0, W, H);

    // 1. M12 晨光四重眸光（131.80 ~ 165.60s）：精准卡点每一句情绪转折！
    if (t < 166.2) {
      const faces = [
        { key: 'cg_face_01', t0: 131.60, t1: 144.80, fade: 1.1, s0: 1.01, s1: 1.055, x0: 0, x1: -10, y0: 8, y1: -4 },
        { key: 'cg_face_02', t0: 144.00, t1: 152.00, fade: 0.85, s0: 1.055, s1: 1.09, x0: -10, x1: -16, y0: -4, y1: -8 },
        { key: 'cg_face_03', t0: 151.20, t1: 156.40, fade: 0.80, s0: 1.085, s1: 1.115, x0: -16, x1: -12, y0: -8, y1: -2 },
        { key: 'cg_face_04', t0: 155.60, t1: 166.00, fade: 0.90, s0: 1.11, s1: 1.03, x0: -12, x1: 0, y0: -2, y1: 0 },
      ];
      for (const f of faces) {
        if (t < f.t0 - 0.1 || t > f.t1 + 0.1) continue;
        const u = clamp((t - f.t0) / (f.t1 - f.t0), 0, 1);
        const aIn = smoothstep(f.t0, f.t0 + f.fade, t);
        const aOut = f.key === 'cg_face_04' ? (1 - smoothstep(165.1, 166.0, t)) : 1.0;
        const breath = Math.sin(t * 2.0) * 0.0035;
        const sc = lerp(f.s0, f.s1, easeInOutCubic(u)) + breath;
        drawAnimatedFullCG(ctx, W, H, MV.ACT7_IMG[f.key], aIn * aOut, sc, lerp(f.x0, f.x1, u), lerp(f.y0, f.y1, u), Math.sin(t * 0.65) * 0.0035);
      }

      drawGodRays(ctx, W, H, t, 0.50 + smoothstep(155.8, 162.5, t) * 0.45, W * 0.14);

      // 含泪闭眼段（精确对齐 151.48 ~ 155.84s）：自然镜面折射泪滴，零生硬白胶囊！
      if (t >= 151.5 && t <= 156.2) {
        const tu = (t - 151.5) / 4.7;
        const tearA = smoothstep(0, 0.20, tu) * (1 - smoothstep(0.80, 1.0, tu));
        for (let k = 0; k < 2; k++) {
          const dropU = clamp((tu - k * 0.24) / 0.68, 0, 1);
          if (dropU <= 0.01 || dropU >= 0.99) continue;
          const tx = W * (k === 0 ? 0.542 : 0.632) + Math.sin(dropU * 3.8) * 2.5;
          const ty = H * 0.445 + dropU * dropU * 145;
          drawSpecularTear(ctx, tx, ty, tearA * Math.sin(dropU * Math.PI));
        }
      }

      // 睁眼释怀灿烂一笑（精确对齐 155.84 ~ 165.5s）：温暖晨曦柔光镜头光晕盛放
      if (t >= 155.8) {
        const bloom = smoothstep(155.8, 161.2, t) * (1 - smoothstep(164.5, 165.8, t));
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const bg = ctx.createRadialGradient(W * 0.22, H * 0.18, 20, W * 0.22, H * 0.18, 920);
        bg.addColorStop(0, `rgba(255, 252, 224, ${(bloom * 0.48).toFixed(3)})`);
        bg.addColorStop(0.45, `rgba(255, 224, 136, ${(bloom * 0.20).toFixed(3)})`);
        bg.addColorStop(1, 'rgba(255, 200, 100, 0)');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      drawFloatingNature(ctx, W, H, t, 'leaves', 0.85 + smoothstep(156, 164, t) * 0.45);
      drawFloatingNature(ctx, W, H, t, 'gold', 0.85);
    }

    // 2. M13 电影级奔赴切镜（彻底告别生硬两帧交替跑！侧跑平滑滑轨 → 全新越肩冲向大灵树 POV → 全员站立守候 → 旧纸闪回！）
    if (t >= 165.0 && t <= 185.2) {
      // 镜头 13A (165.2 ~ 168.9s)：流畅横向跟拍侧身飞奔（完全取消生硬的垂直跳跃抖动！）
      if (t >= 165.1 && t <= 169.1) {
        const u = clamp((t - 165.2) / 3.7, 0, 1);
        const a = smoothstep(165.1, 165.7, t) * (1 - smoothstep(168.4, 169.0, t));
        drawAnimatedFullCG(ctx, W, H, MV.ACT7_IMG.cg_run_01, a, lerp(1.03, 1.11, easeOutCubic(u)), lerp(26, -34, u), lerp(4, -6, u), lerp(-0.004, 0.004, u));
      }

      // 镜头 13B (168.4 ~ 172.2s)：全新越肩视角 POV 张开双臂冲向参天大灵树与树下五位守候者！（平滑推镜纵深奔赴！）
      if (t >= 168.3 && t <= 172.3) {
        const u = clamp((t - 168.4) / 3.8, 0, 1);
        const a = smoothstep(168.3, 168.9, t) * (1 - smoothstep(171.6, 172.2, t));
        // 电影级丝滑推镜纵深直抵大灵树下，绝无别扭晃动！
        drawAnimatedFullCG(ctx, W, H, MV.ACT7_IMG.cg_run_02, a, lerp(1.01, 1.13, easeInOutCubic(u)), lerp(-14, 18, u), lerp(8, -10, u), 0);
      }

      // 镜头 13C (171.5 ~ 178.7s)：全员自然站立迎接（修正身高阶梯与性格站姿！）
      if (t >= 171.4 && t <= 178.8) {
        const u = clamp((t - 171.6) / 7.0, 0, 1);
        const a = smoothstep(171.4, 172.1, t) * (1 - smoothstep(178.0, 178.7, t));
        drawAnimatedFullCG(ctx, W, H, MV.ACT7_IMG.cg_run_03, a, lerp(1.06, 1.01, easeOutCubic(u)), lerp(14, -10, u), lerp(-6, 4, u), 0);
      }

      // 奔赴段轻柔暖光微风与高速前景掠叶（自然轻透，绝不画杂乱假白线！）
      if (t < 172.0) {
        const spA = smoothstep(165.4, 166.2, t) * (1 - smoothstep(171.2, 172.0, t));
        drawFloatingNature(ctx, W, H, t, 'leaves_fast', spA * 1.15);
        drawGodRays(ctx, W, H, t, spA * 0.55, W * 0.42);
      } else if (t < 178.4) {
        const wa = smoothstep(171.6, 172.4, t) * (1 - smoothstep(177.8, 178.4, t));
        drawFloatingNature(ctx, W, H, t, 'leaves', wa * 0.90);
        drawGodRays(ctx, W, H, t, wa * 0.48, W * 0.30);
      }

      // 镜头 13D (178.2 ~ 184.9s)：精准对齐「师父嘴上放我远行，背地里其实比谁都寂寞吧」暖金闪回！
      if (t >= 178.1 && t <= 185.0) {
        const fa1 = smoothstep(178.1, 178.9, t) * (1 - smoothstep(181.2, 182.0, t));
        const fa2 = smoothstep(181.1, 181.9, t) * (1 - smoothstep(184.2, 185.0, t));
        if (fa1 > 0.01) {
          const u1 = clamp((t - 178.1) / 3.9, 0, 1);
          drawAnimatedFullCG(ctx, W, H, MV.ACT7_IMG.sh_03_scroll, fa1, lerp(1.05, 1.13, u1), lerp(-12, 14, u1), 0, 0);
        }
        if (fa2 > 0.01) {
          const u2 = clamp((t - 181.1) / 3.9, 0, 1);
          drawAnimatedFullCG(ctx, W, H, MV.ACT7_IMG.sh_01_wake, fa2, lerp(1.04, 1.12, u2), lerp(14, -10, u2), 0, 0);
        }
        const flashGlow = Math.sin(clamp((t - 178.1) / 6.8, 0, 1) * Math.PI);
        drawGodRays(ctx, W, H, t, flashGlow * 0.65, W * 0.5);
        drawFloatingNature(ctx, W, H, t, 'sakura', flashGlow * 0.85);
      }
    }

    // 3. M14 我回来了 · 大灵树下全员相拥全家福（精准对齐 184.62s，并于 200.80s 像素级无缝交棒拉远进入木相框！）
    if (t >= 184.2 && t < 200.80) {
      const u = clamp((t - 184.6) / 16.2, 0, 1);
      const a = smoothstep(184.2, 185.2, t);
      // 末帧精准收束至 scale=1.0273, dx=0, dy=0，与 M15 首帧相框内画芯 100% 像素恒等！
      drawAnimatedFullCG(ctx, W, H, MV.ACT7_IMG.cg_family, a, lerp(1.11, 1.0273, easeOutCubic(u)), 0, lerp(-14, 0, easeOutCubic(u)), 0);

      if (t >= 184.3 && t <= 186.1) {
        const fl = Math.sin(clamp((t - 184.3) / 1.8, 0, 1) * Math.PI) * 0.68;
        ctx.fillStyle = `rgba(255, 250, 232, ${fl.toFixed(3)})`;
        ctx.fillRect(0, 0, W, H);
      }

      const fxFade = 1 - smoothstep(199.4, 200.75, t);
      drawGodRays(ctx, W, H, t, a * (0.42 + 0.26 * fxFade), W * 0.28);
      drawFloatingNature(ctx, W, H, t, 'leaves', a * 0.90 * fxFade);
      drawFloatingNature(ctx, W, H, t, 'foxfire', a * 0.60);
    }
  }

  // M15 (200.80s ~ 218.2s)：一镜到底无缝拉远入木相框 · 最初的家木台陈列天姬/神镜/勾玉/归家绘本与窗外仙狐神社！
  function renderEpilogueAlbum(ctx, W, H, t) {
    if (t < 200.80) return;
    const outA = 1 - smoothstep(216.9, 218.1, t);
    if (outA <= 0.005) return;

    const deskImg = MV.ACT7_IMG.sh_08_home_desk;
    const famImg = MV.ACT7_IMG.cg_family;

    // 经 1px 梯度直线实测标定的 sh_08_home_desk.jpg (2560x1440 -> 1920x1080) 木相框玻璃内画芯精确坐标：
    const fx0 = 600.0;
    const fy0 = 177.0;
    const fw = 717.75;
    const fh = 414.75;
    const fcx = fx0 + fw * 0.5; // 958.875
    const fcy = fy0 + fh * 0.5; // 384.375

    // 初始满屏倍率 S0 = W / fw = 2.675026，使相框内画芯精准铺满全屏（高 1109.47px = 1080 * 1.0273），与 M14 末帧零跳变衔接！
    const S0 = W / fw;
    // 电影级指数匀速拉远（200.80s -> 208.80s 共 8.0 秒从全屏缓缓拉远至全景木台，随后微距温柔呼吸至 217.2s）
    const pullRaw = clamp((t - 200.80) / 8.0, 0, 1);
    const pullE = easeInOutCubic(pullRaw);
    const settleU = clamp((t - 208.80) / 8.6, 0, 1);
    const camScale = Math.pow(S0, 1 - pullE) * lerp(1.0, 1.018, easeInOutCubic(settleU));

    // 相机焦点从相框内中心 (fcx, fcy) 随同倍率平滑回归至整画中心 (W*0.5, H*0.5)
    // 使用与 1/camScale 同步的精确线性相机逆映射，保证拉远轨迹绝对笔直无漂移！
    const invU = (1 / Math.max(1.0, Math.pow(S0, 1 - pullE)) - 1 / S0) / (1 - 1 / S0);
    const focusX = lerp(fcx, W * 0.5, clamp(invU, 0, 1));
    const focusY = lerp(fcy, H * 0.5, clamp(invU, 0, 1));

    ctx.save();
    ctx.globalAlpha = outA;
    ctx.fillStyle = '#f6ebd6';
    ctx.fillRect(0, 0, W, H);

    // 1. 进入世界相机变换空间：绘制完整木台原画 + 精确贴合的高清相框内全家福！
    ctx.save();
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(camScale, camScale);
    ctx.translate(-focusX, -focusY);

    if (deskImg) {
      ctx.drawImage(deskImg, 0, 0, W, H);
    }

    // 在相框内画芯矩形中精准覆盖原生高分辨率 cg_family（cover 铺满），
    // 确保拉远初期 100% 锐利零像素化、且与 M14 末帧完全 1:1 像素吻合！
    if (famImg) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(fx0, fy0, fw, fh);
      ctx.clip();
      const coverScale = Math.max(fw / famImg.width, fh / famImg.height);
      const dw = famImg.width * coverScale;
      const dh = famImg.height * coverScale;
      // 前 3.5 秒全清覆盖保证与上一帧完全一致，拉远后保留 0.88 质感并叠上真实玻璃微反光与内压影
      ctx.globalAlpha = lerp(1.0, 0.88, smoothstep(0.15, 0.70, pullRaw));
      ctx.drawImage(famImg, fcx - dw * 0.5, fcy - dh * 0.5, dw, dh);

      // 木相框内缘极细腻的凹槽暗影（随拉远浮现，让照片真正「嵌」进木框玻璃之下）
      const insetA = smoothstep(0.04, 0.35, pullRaw);
      if (insetA > 0.01) {
        const shTop = ctx.createLinearGradient(0, fy0, 0, fy0 + 22);
        shTop.addColorStop(0, `rgba(48, 28, 12, ${(insetA * 0.42).toFixed(3)})`);
        shTop.addColorStop(1, 'rgba(48, 28, 12, 0)');
        ctx.fillStyle = shTop;
        ctx.fillRect(fx0, fy0, fw, 22);

        const shLeft = ctx.createLinearGradient(fx0, 0, fx0 + 18, 0);
        shLeft.addColorStop(0, `rgba(48, 28, 12, ${(insetA * 0.30).toFixed(3)})`);
        shLeft.addColorStop(1, 'rgba(48, 28, 12, 0)');
        ctx.fillStyle = shLeft;
        ctx.fillRect(fx0, fy0, 18, fh);

        // 相框玻璃表面柔和斜向暖阳反光扫光
        const sweepU = ((t - 203.2) * 0.14) % 1.45;
        const gx = fx0 - 220 + sweepU * (fw + 460);
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const gl = ctx.createLinearGradient(gx - 90, fy0, gx + 120, fy0 + fh);
        gl.addColorStop(0.0, 'rgba(255, 250, 232, 0)');
        gl.addColorStop(0.45, `rgba(255, 248, 220, ${(insetA * 0.14).toFixed(3)})`);
        gl.addColorStop(0.55, `rgba(255, 252, 236, ${(insetA * 0.18).toFixed(3)})`);
        gl.addColorStop(1.0, 'rgba(255, 250, 232, 0)');
        ctx.fillStyle = gl;
        ctx.fillRect(fx0, fy0, fw, fh);
        ctx.restore();
      }
      ctx.restore();
    }

    // 2. 道具与茶香的精致实拍级微动效（随木台一起在相机空间中自然浮现！）
    const propFxA = smoothstep(0.32, 0.88, pullRaw);
    if (propFxA > 0.01) {
      // (a) 左侧安眠全尺寸长刀天姬刀柄蓝宝石的宁静清光呼吸
      const tenPulse = 0.55 + 0.45 * Math.sin(t * 2.1);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const tg = ctx.createRadialGradient(485, 390, 2, 485, 390, 42);
      tg.addColorStop(0, `rgba(185, 248, 255, ${(propFxA * tenPulse * 0.42).toFixed(3)})`);
      tg.addColorStop(0.5, `rgba(130, 228, 255, ${(propFxA * tenPulse * 0.16).toFixed(3)})`);
      tg.addColorStop(1, 'rgba(130, 228, 255, 0)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(485, 390, 42, 0, Math.PI * 2);
      ctx.fill();

      // (b) 右侧翡翠勾玉的温润碧绿微光呼吸
      const jadePulse = 0.55 + 0.45 * Math.sin(t * 1.85 + 1.4);
      const jg = ctx.createRadialGradient(1485, 768, 4, 1485, 768, 68);
      jg.addColorStop(0, `rgba(175, 255, 206, ${(propFxA * jadePulse * 0.36).toFixed(3)})`);
      jg.addColorStop(0.55, `rgba(116, 238, 174, ${(propFxA * jadePulse * 0.14).toFixed(3)})`);
      jg.addColorStop(1, 'rgba(116, 238, 174, 0)');
      ctx.fillStyle = jg;
      ctx.beginPath();
      ctx.arc(1485, 768, 68, 0, Math.PI * 2);
      ctx.fill();

      // (c) 右侧古朴神镜镜面柔和晨光反光呼吸
      const mirPulse = 0.5 + 0.5 * Math.sin(t * 1.4 + 0.6);
      const mg = ctx.createRadialGradient(1598, 468, 8, 1598, 468, 118);
      mg.addColorStop(0, `rgba(255, 252, 236, ${(propFxA * mirPulse * 0.20).toFixed(3)})`);
      mg.addColorStop(1, 'rgba(255, 245, 210, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(1598, 468, 118, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // (d) 左侧樱花绿茶杯与右下香炉袅袅升起的柔和淡雾暖气
      const drawSoftSteam = (bx, by, scaleR, speed, seed) => {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (let k = 0; k < 5; k++) {
          const ph = ((t * speed + k * 0.2 + seed) % 1.0);
          const sa = propFxA * Math.sin(ph * Math.PI) * 0.16;
          const sx = bx + Math.sin(ph * 5.2 + k + seed * 3) * (10 + ph * 16) + ph * 14;
          const sy = by - ph * (88 * scaleR);
          const sr = (14 + ph * 28) * scaleR;
          const sg = ctx.createRadialGradient(sx, sy, 2, sx, sy, sr);
          sg.addColorStop(0, `rgba(255, 252, 244, ${sa.toFixed(3)})`);
          sg.addColorStop(1, 'rgba(255, 248, 236, 0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(sx, sy, sr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      };
      drawSoftSteam(338, 745, 0.85, 0.22, 0.1);
      drawSoftSteam(1782, 742, 1.15, 0.26, 0.55);
    }

    ctx.restore(); // 结束相机空间变换

    // 3. 前景统一暖阳晨光、轻摇狐火与飘樱微风（呼应「狐火轻摇，微风正好」）
    drawGodRays(ctx, W, H, t, 0.42, W * 0.24);
    drawFloatingNature(ctx, W, H, t, 'foxfire', 0.65 + 0.35 * smoothstep(0.15, 0.85, pullRaw));
    drawFloatingNature(ctx, W, H, t, 'sakura', 0.62 * smoothstep(0.20, 0.90, pullRaw));
    ctx.restore();
  }

  // M16 (217.0s ~ 239.5s)：圣洁白光花瓣漫屏 -> 《妖狐淫刀 Fin》烫金墨书 + 六人彩蛋 -> 致敬原作者 ColorJelly（みつかど）
  function renderFinTribute(ctx, W, H, t) {
    const dt = t - 217.0;
    if (dt < 0) return;

    const bgA = smoothstep(0.0, 1.4, dt);
    ctx.save();
    ctx.globalAlpha = bgA;

    const bg = ctx.createRadialGradient(W * 0.5, H * 0.44, 60, W * 0.5, H * 0.44, W * 0.72);
    bg.addColorStop(0.0, '#fffef9');
    bg.addColorStop(0.55, '#fbf4e4');
    bg.addColorStop(1.0, '#eddcc2');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W * 0.5, H * 0.36);
    ctx.rotate(t * 0.08);
    ctx.strokeStyle = 'rgba(208, 168, 98, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 310, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([10, 12]);
    ctx.beginPath();
    ctx.arc(0, 0, 348, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    if (dt < 2.2) {
      const fl = Math.sin((dt / 2.2) * Math.PI);
      ctx.fillStyle = `rgba(255, 255, 255, ${(fl * 0.92).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }

    const titleA = smoothstep(1.2, 3.0, dt);
    if (titleA > 0.01) {
      ctx.save();
      ctx.globalAlpha = titleA;
      const ty = H * 0.31 + (1 - easeOutCubic(titleA)) * 18;
      ctx.shadowColor = 'rgba(218, 168, 76, 0.35)';
      ctx.shadowBlur = 24;
      ctx.fillStyle = '#362317';
      ctx.font = '700 104px "Noto Serif SC", "Songti SC", "SimSun", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('妖 狐 淫 刀', W * 0.5, ty);

      const finA = smoothstep(2.4, 4.2, dt);
      ctx.globalAlpha = finA;
      ctx.fillStyle = '#a36e36';
      ctx.font = 'italic 600 66px "Georgia", "Times New Roman", serif';
      ctx.fillText('—  Fin  —', W * 0.5, ty + 104);

      const lineW = 460 * easeOutCubic(finA);
      const lg = ctx.createLinearGradient(W * 0.5 - lineW, 0, W * 0.5 + lineW, 0);
      lg.addColorStop(0, 'rgba(180, 132, 68, 0)');
      lg.addColorStop(0.5, 'rgba(180, 132, 68, 0.78)');
      lg.addColorStop(1, 'rgba(180, 132, 68, 0)');
      ctx.strokeStyle = lg;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - lineW, ty + 162);
      ctx.lineTo(W * 0.5 + lineW, ty + 162);
      ctx.stroke();

      drawRedSeal(ctx, '完', W * 0.5 + 318, ty - 14, finA, finA);
      ctx.restore();
    }

    const castA = smoothstep(4.0, 6.0, dt);
    if (castA > 0.01) {
      ctx.save();
      ctx.globalAlpha = castA * 0.94;
      const baseY = H * 0.905;
      const lineup = [
        { key: 'giten',   dir: 'r1', x: W * 0.5 - 385, sc: 3.48, footPad: 0 },
        { key: 'zuietsu', dir: 'r1', x: W * 0.5 - 225, sc: 3.40, footPad: 4 },
        { key: 'nariha',  dir: 'r1', x: W * 0.5 - 72,  sc: 2.72, footPad: 0 },
        { key: 'hero',    dir: 'l1', x: W * 0.5 + 72,  sc: 2.55, footPad: 0 },
        { key: 'sui',     dir: 'l1', x: W * 0.5 + 184, sc: 2.60, footPad: 0 },
        { key: 'renka',   dir: 'l1', x: W * 0.5 + 305, sc: 3.00, footPad: 0 },
      ];
      for (let i = 0; i < lineup.length; i++) {
        const ch = lineup[i];
        const img = MV.ACT7_IMG[`${ch.key}_${ch.dir}`] || MV.ACT7_IMG[`${ch.key}_r1`];
        if (!img) continue;
        const bob = Math.sin(t * 2.6 + i * 0.9) * 2.8;
        const sw = Math.round(img.width * ch.sc);
        const sh = Math.round(img.height * ch.sc);
        const footFix = ch.footPad * ch.sc;
        ctx.fillStyle = 'rgba(120, 92, 60, 0.22)';
        ctx.beginPath();
        ctx.ellipse(ch.x, baseY + 2, sw * 0.26, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, Math.round(ch.x - sw * 0.5), Math.round(baseY - sh + footFix + bob), sw, sh);
        ctx.imageSmoothingEnabled = true;
      }
      ctx.restore();
    }

    const lines = [
      { text: '此片献给所有热爱《妖狐淫刀》的玩家', y: H * 0.565, t0: 7.0, font: '600 38px "Noto Serif SC", "Songti SC", "Microsoft YaHei", serif', col: '#4a3222' },
      { text: '谨致敬原作者 ColorJelly（みつかど）', y: H * 0.635, t0: 9.4, font: '700 40px "Noto Serif SC", "Songti SC", "Microsoft YaHei", serif', col: '#9b5c28' },
      { text: '感谢你以温柔与热血铸就这段羁绊，照亮并陪伴了我们的童年与青春', y: H * 0.702, t0: 11.6, font: '500 30px "Noto Serif SC", "Microsoft YaHei", serif', col: '#694f3a' },
    ];
    for (const ln of lines) {
      const la = smoothstep(ln.t0, ln.t0 + 2.2, dt);
      if (la <= 0.01) continue;
      ctx.save();
      ctx.globalAlpha = la;
      ctx.fillStyle = ln.col;
      ctx.font = ln.font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ln.text, W * 0.5, ln.y + (1 - easeOutCubic(la)) * 12);
      ctx.restore();
    }

    drawFloatingNature(ctx, W, H, t, 'sakura', 0.65);
    drawFloatingNature(ctx, W, H, t, 'foxfire', 0.45);
    ctx.restore();
  }

  // ===================== 5. Faster-Whisper 逐句分段精确同步毛笔动态歌词系统 =====================
  function renderShoushuLyrics(ctx, W, H, t) {
    let active = null;
    for (let i = 0; i < LYRICS.length; i++) {
      const item = LYRICS[i];
      const nextT0 = i + 1 < LYRICS.length ? LYRICS[i + 1].t0 : 9999;
      const tailEnd = Math.min(item.t1 + 0.25, nextT0 - 0.04);
      if (t >= item.t0 - 0.12 && t <= tailEnd) {
        active = { item, tailEnd };
        break;
      }
    }
    if (!active) return;

    const item = active.item;
    const aIn = smoothstep(item.t0 - 0.12, item.t0 + 0.22, t);
    const aOut = 1.0 - smoothstep(active.tailEnd - 0.22, active.tailEnd, t);
    const alpha = aIn * aOut;
    if (alpha <= 0.01) return;

    const prog = evalLyricProg(item, t);
    const ly = H - 56;
    const lift = (1 - easeOutCubic(aIn)) * 10;

    ctx.save();
    ctx.globalAlpha = alpha;

    const barG = ctx.createLinearGradient(0, H - 118, 0, H);
    barG.addColorStop(0.0, 'rgba(14, 12, 18, 0)');
    barG.addColorStop(0.55, 'rgba(14, 12, 18, 0.52)');
    barG.addColorStop(1.0, 'rgba(12, 10, 16, 0.72)');
    ctx.fillStyle = barG;
    ctx.fillRect(0, H - 118, W, 118);

    const fontSpec = '600 36px "Noto Serif SC", "Songti SC", "Microsoft YaHei", serif';
    ctx.font = fontSpec;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textW = ctx.measureText(item.text).width;

    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(18, 12, 10, 0.78)';
    ctx.strokeText(item.text, W * 0.5, ly + lift);
    ctx.fillStyle = 'rgba(248, 240, 224, 0.86)';
    ctx.fillText(item.text, W * 0.5, ly + lift);

    ctx.save();
    ctx.beginPath();
    ctx.rect(W * 0.5 - textW * 0.52, ly - 32, textW * 1.04 * prog, 68);
    ctx.clip();
    ctx.shadowColor = 'rgba(255, 212, 118, 0.78)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#fff1c2';
    ctx.fillText(item.text, W * 0.5, ly + lift);
    ctx.restore();

    ctx.restore();
  }

  // ===================== 6. 主渲染调度入口 =====================
  MV.renderAct7 = function (canvas, state, debugHUD) {
    const ctx = canvas.getContext('2d');
    const W = 1920;
    const H = 1080;
    const t = state.t;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(canvas.width / 1920, canvas.height / 1080);

    // 段落 A：M01 手书启卷（0 ~ 13.5s）
    if (t < 13.6) {
      renderIntroScroll(ctx, W, H, t);
    }

    // 段落 B：M02 ~ M10 和风手书双层叙事大舞台（12.2 ~ 113.0s）
    if (t >= 12.2 && t < 113.1) {
      ctx.save();
      const stageA = smoothstep(12.2, 13.4, t) * (1 - smoothstep(111.8, 113.0, t));
      ctx.globalAlpha = stageA;
      renderShoushuStoryStage(ctx, W, H, t);
      ctx.restore();
    }

    // 段落 C：M11 间奏 2.5D 和风像素同行画卷 + 大灵树重逢（111.8 ~ 132.4s）
    if (t >= 111.8 && t < 132.5) {
      ctx.save();
      const walkA = smoothstep(111.8, 113.0, t) * (1 - smoothstep(131.4, 132.4, t));
      ctx.globalAlpha = walkA;
      renderInterludeGrandWalk(ctx, W, H, t);
      ctx.restore();
    }

    // 段落 D：M12 ~ M14 晨光四重眸光 + 侧跑/越肩奔赴 POV + 站姿迎接 + 全家福（131.4 ~ 200.80s 无缝交棒）
    if (t >= 131.4 && t < 200.80) {
      ctx.save();
      const cgA = smoothstep(131.4, 132.3, t);
      ctx.globalAlpha = cgA;
      renderClimaxCGs(ctx, W, H, t);
      ctx.restore();
    }

    // 段落 E：M15 狐火微风 · 一镜到底无缝拉远入相框 · 最初的家木台与关键道具（200.80 ~ 218.2s）
    if (t >= 200.80 && t < 218.2) {
      renderEpilogueAlbum(ctx, W, H, t);
    }

    // 段落 F：M16 白光落幕 · 妖狐淫刀 Fin 与致敬 ColorJelly（217.0 ~ 239.5s）
    if (t >= 217.0) {
      renderFinTribute(ctx, W, H, t);
    }

    renderShoushuLyrics(ctx, W, H, t);

    if (t > 13.0 && t < 217.2) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 240, 204, 0.22)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(20, 20, W - 40, H - 40);
      ctx.restore();
    }

    if (debugHUD) {
      const shot = MV.TL.shotAt(state.globalT !== undefined ? state.globalT : t);
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.60)';
      ctx.fillRect(16, 16, 580, 40);
      ctx.fillStyle = '#ffe9b8';
      ctx.font = '18px monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`ACT7-SHOUSHOU-V3  t=${t.toFixed(2)}s  [${shot.id}] ${shot.label}`, 28, 36);
      ctx.restore();
    }
    ctx.restore();
  };
})();
