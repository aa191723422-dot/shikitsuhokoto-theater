// src/util.js — 确定性数学、缓动与噪声工具（严禁使用 Math.random，确保无状态纯函数渲染）
(function () {
  const MV = (window.MV = window.MV || {});

  const U = (MV.U = {
    clamp(x, a, b) {
      return x < a ? a : x > b ? b : x;
    },
    lerp(a, b, t) {
      return a + (b - a) * t;
    },
    invLerp(a, b, x) {
      if (a === b) return 0;
      return U.clamp((x - a) / (b - a), 0, 1);
    },
    smoothstep(a, b, x) {
      const t = U.invLerp(a, b, x);
      return t * t * (3 - 2 * t);
    },
    smootherstep(a, b, x) {
      const t = U.invLerp(a, b, x);
      return t * t * t * (t * (t * 6 - 15) + 10);
    },
    easeInQuad: (t) => t * t,
    easeOutQuad: (t) => 1 - (1 - t) * (1 - t),
    easeInOutQuad: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    easeInCubic: (t) => t * t * t,
    easeOutCubic: (t) => 1 - Math.pow(1 - t, 3),
    easeInOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    easeInQuart: (t) => t * t * t * t,
    easeOutQuart: (t) => 1 - Math.pow(1 - t, 4),
    easeInOutQuart: (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2),
    easeOutExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
    easeInExpo: (t) => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10)),
    easeInOutExpo: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2),
    easeInOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
    easeOutBack(t) {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },
    // 确定性哈希（返回 [0, 1)）
    hash(n) {
      const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
      return s - Math.floor(s);
    },
    hash2(x, y) {
      const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
      return s - Math.floor(s);
    },
    // 1D 确定性值噪声
    noise1(x) {
      const i = Math.floor(x);
      const f = x - i;
      const u = f * f * (3 - 2 * f);
      return U.lerp(U.hash(i), U.hash(i + 1), u) * 2 - 1;
    },
    // 2D 确定性值噪声
    noise2(x, y) {
      const ix = Math.floor(x);
      const iy = Math.floor(y);
      const fx = x - ix;
      const fy = y - iy;
      const ux = fx * fx * (3 - 2 * fx);
      const uy = fy * fy * (3 - 2 * fy);
      const a = U.hash2(ix, iy);
      const b = U.hash2(ix + 1, iy);
      const c = U.hash2(ix, iy + 1);
      const d = U.hash2(ix + 1, iy + 1);
      return U.lerp(U.lerp(a, b, ux), U.lerp(c, d, ux), uy);
    },
    // 确定性多频抖动（用于震屏与刀鞘震颤）
    shake1(t, freq, seed) {
      return (
        Math.sin(t * freq * 6.28318 + seed * 13.7) * 0.55 +
        Math.sin(t * freq * 11.31 + seed * 29.1) * 0.3 +
        U.noise1(t * freq * 3.2 + seed * 7.3) * 0.45
      );
    },
    // 脉冲包络（用于心跳与雷光闪现）
    pulse(t, t0, attack, decay) {
      const dt = t - t0;
      if (dt < 0) return 0;
      if (dt < attack) return attack <= 0 ? 1 : dt / attack;
      return Math.exp(-(dt - attack) / Math.max(0.001, decay));
    },
    // 窗口淡入淡出包络
    window(t, t0, t1, fadeIn, fadeOut) {
      if (t < t0 || t > t1) return 0;
      const a = fadeIn > 0 ? U.smoothstep(t0, t0 + fadeIn, t) : 1;
      const b = fadeOut > 0 ? 1 - U.smoothstep(t1 - fadeOut, t1, t) : 1;
      return a * b;
    },
  });
})();
