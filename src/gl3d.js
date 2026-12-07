// src/gl3d.js — V2 宏伟深渊古神殿 WebGL2 渲染器（3倍扩容大厅 + 神坛阶梯 + 巨神3D暗影幕渐出机制 + 丝滑体积粉雾 + 无状态粒子）
(function () {
  const MV = (window.MV = window.MV || {});
  const M4 = MV.M4;
  const U = MV.U;

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh);
      console.error('Shader compile error:\n', log, '\n', src);
      throw new Error('Shader compile failed: ' + log);
    }
    return sh;
  }

  function createProgram(gl, vsSrc, fsSrc) {
    const p = gl.createProgram();
    gl.attachShader(p, compileShader(gl, gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(p, compileShader(gl, gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(p);
      console.error('Program link error:\n', log);
      throw new Error('Program link failed: ' + log);
    }
    return p;
  }

  // 程序化像素风古木地板纹理
  function makeWoodFloorCanvas() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#181214';
    g.fillRect(0, 0, 256, 256);

    const plankW = 32;
    for (let i = 0; i < 8; i++) {
      const x = i * plankW;
      const shade = Math.floor(U.hash(i * 11.3 + 2.1) * 14);
      g.fillStyle = `rgb(${24 + shade}, ${18 + Math.floor(shade * 0.8)}, ${19 + Math.floor(shade * 0.8)})`;
      g.fillRect(x + 1, 0, plankW - 2, 256);

      for (let k = 0; k < 28; k++) {
        const gx = x + 2 + Math.floor(U.hash2(i, k * 3.1) * (plankW - 4));
        const gy = Math.floor(U.hash2(i + 7, k * 5.7) * 256);
        const gh = 18 + Math.floor(U.hash2(i + 13, k * 2.3) * 52);
        const dark = U.hash2(i + 19, k) > 0.5;
        g.fillStyle = dark ? 'rgba(6,4,8,0.36)' : 'rgba(54,38,38,0.20)';
        g.fillRect(gx, gy, 2, gh);
      }

      const seamY = (i * 73 + 29) % 256;
      g.fillStyle = '#080508';
      g.fillRect(x, seamY, plankW, 2);
      g.fillStyle = '#060407';
      g.fillRect(x, 0, 2, 256);
    }
    return c;
  }

  // 古神社朱暗巨木柱纹理
  function makePillarCanvas() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#291015';
    g.fillRect(0, 0, 64, 256);
    for (let x = 0; x < 64; x += 2) {
      const edge = Math.abs(x - 32) / 32;
      const v = 1 - edge * 0.58;
      const n = U.hash(x * 4.7) * 14 - 7;
      const r = U.clamp(Math.floor(52 * v + n), 10, 92);
      const gr = U.clamp(Math.floor(17 * v + n * 0.4), 5, 38);
      const b = U.clamp(Math.floor(22 * v + n * 0.4), 7, 44);
      g.fillStyle = `rgb(${r},${gr},${b})`;
      g.fillRect(x, 0, 2, 256);
    }
    for (let i = 0; i < 55; i++) {
      const x = Math.floor(U.hash(i * 19.1) * 60);
      const y = Math.floor(U.hash(i * 31.7) * 240);
      const h = 10 + Math.floor(U.hash(i * 7.3) * 32);
      g.fillStyle = 'rgba(10,4,9,0.48)';
      g.fillRect(x, y, 3, h);
    }
    // 包铜暗金箍环
    g.fillStyle = '#382718';
    g.fillRect(0, 18, 64, 10);
    g.fillRect(0, 226, 64, 12);
    g.fillStyle = '#684a28';
    g.fillRect(0, 20, 64, 2);
    g.fillRect(0, 228, 64, 2);
    return c;
  }

  // 古石神坛纹理
  function makeStoneCanvas() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#1b171d';
    g.fillRect(0, 0, 128, 128);
    for (let row = 0; row < 4; row++) {
      const y = row * 32;
      const off = (row % 2) * 32;
      for (let col = -1; col < 3; col++) {
        const x = col * 64 + off;
        const s = Math.floor(U.hash2(row, col + 5) * 14);
        g.fillStyle = `rgb(${24 + s},${20 + s},${28 + s})`;
        g.fillRect(x + 2, y + 2, 60, 28);
      }
      g.fillStyle = '#09070b';
      g.fillRect(0, y, 128, 2);
    }
    return c;
  }

  function makeDoorCanvas() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#150f14';
    g.fillRect(0, 0, 128, 256);
    g.fillStyle = '#1b2434';
    g.fillRect(14, 18, 100, 130);
    g.fillStyle = '#0d090e';
    for (let x = 14; x <= 114; x += 20) g.fillRect(x, 18, 4, 130);
    for (let y = 18; y <= 148; y += 22) g.fillRect(14, y, 100, 4);
    g.fillStyle = '#130d12';
    g.fillRect(0, 148, 128, 108);
    g.fillStyle = '#22161d';
    g.fillRect(14, 162, 100, 78);
    g.strokeStyle = '#5a442d';
    g.lineWidth = 3;
    g.strokeRect(20, 168, 88, 66);
    return c;
  }

  // 秘绿之森 · 月夜翠苔林地纹理
  function makeForestFloorCanvas() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#183328';
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 8) {
      for (let x = 0; x < 256; x += 8) {
        const h = U.hash2(x * 0.37, y * 0.53);
        if (h > 0.65) g.fillStyle = '#224735';
        else if (h < 0.25) g.fillStyle = '#11261d';
        else g.fillStyle = '#19372a';
        g.fillRect(x, y, 8, 8);
        if (h > 0.88) {
          g.fillStyle = '#386e52';
          g.fillRect(x + 2, y + 2, 4, 4);
        } else if (h < 0.04) {
          // 点缀零星荧光蓝白森林小花
          g.fillStyle = '#7ad4b8';
          g.fillRect(x + 3, y + 3, 2, 2);
        }
      }
    }
    return c;
  }

  // 古杉树干纹理（秘绿之森参天树干与雪松）
  function makeBarkCanvas() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#1b1d1c';
    g.fillRect(0, 0, 64, 256);
    for (let x = 0; x < 64; x += 2) {
      const edge = Math.abs(x - 32) / 32;
      const v = 1 - edge * 0.62;
      const n = U.hash(x * 7.3) * 12 - 6;
      const r = U.clamp(Math.floor(38 * v + n), 8, 65);
      const gr = U.clamp(Math.floor(42 * v + n * 0.8), 10, 72);
      const b = U.clamp(Math.floor(34 * v + n * 0.6), 8, 60);
      g.fillStyle = `rgb(${r},${gr},${b})`;
      g.fillRect(x, 0, 2, 256);
    }
    for (let i = 0; i < 65; i++) {
      const x = Math.floor(U.hash(i * 13.1) * 60);
      const y = Math.floor(U.hash(i * 29.3) * 240);
      g.fillStyle = i % 3 === 0 ? 'rgba(34,68,48,0.45)' : 'rgba(8,10,9,0.52)';
      g.fillRect(x, y, 4, 14 + Math.floor(U.hash(i * 5.7) * 26));
    }
    return c;
  }

  // 加雷兹山脉 · 月夜皑皑雪原纹理
  function makeSnowFloorCanvas() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#9aa8be';
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 8) {
      for (let x = 0; x < 256; x += 8) {
        const h = U.hash2(x * 0.21, y * 0.43);
        const shade = Math.floor(146 + h * 46);
        g.fillStyle = `rgb(${shade - 8}, ${shade}, ${Math.min(255, shade + 18)})`;
        g.fillRect(x, y, 8, 8);
        if (h > 0.90) {
          g.fillStyle = 'rgba(235,246,255,0.75)';
          g.fillRect(x + 2, y + 2, 4, 2);
        }
      }
    }
    return c;
  }

  // 京都领主宅邸 · 夕阳暖木榻榻米和室地板纹理
  function makeTatamiCanvas() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#8b7444';
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 4) {
      const sh = 128 + Math.floor(U.hash(y * 3.1) * 18);
      g.fillStyle = `rgb(${sh + 14}, ${sh - 4}, ${sh - 56})`;
      g.fillRect(0, y, 256, 4);
    }
    // 榻榻米暗绿金锦缎缘边
    g.fillStyle = '#2d3b2b';
    g.fillRect(0, 0, 256, 10);
    g.fillRect(0, 246, 256, 10);
    g.fillRect(0, 0, 10, 256);
    g.fillRect(246, 0, 10, 256);
    g.fillStyle = 'rgba(218, 178, 92, 0.42)';
    g.fillRect(10, 10, 236, 2);
    g.fillRect(10, 244, 236, 2);
    return c;
  }

  // 京都和室 · 透出夕阳暖金光的精致木格和纸障子门
  function makeShojiCanvas() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#f7cf86');
    gr.addColorStop(0.65, '#e8a85e');
    gr.addColorStop(1, '#784624');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 256);
    // 底部实木腰板
    g.fillStyle = '#4a2a16';
    g.fillRect(0, 196, 128, 60);
    // 纵横木棂格
    g.fillStyle = '#3d2212';
    for (let x = 0; x <= 128; x += 32) g.fillRect(x - 2, 0, 4, 256);
    for (let y = 0; y <= 196; y += 28) g.fillRect(0, y - 2, 128, 4);
    g.fillRect(0, 0, 6, 256);
    g.fillRect(122, 0, 6, 256);
    return c;
  }

  function pushQuad(arr, p0, p1, p2, p3, n, uvScale) {
    const us = uvScale ? uvScale[0] : 1;
    const vs = uvScale ? uvScale[1] : 1;
    const verts = [
      [p0, 0, 0],
      [p1, us, 0],
      [p2, us, vs],
      [p0, 0, 0],
      [p2, us, vs],
      [p3, 0, vs],
    ];
    for (let i = 0; i < 6; i++) {
      const v = verts[i];
      arr.push(v[0][0], v[0][1], v[0][2], n[0], n[1], n[2], v[1], v[2]);
    }
  }

  function pushBox(arr, cx, cy, cz, sx, sy, sz, uvScale) {
    const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
    const x0 = cx - hx, x1 = cx + hx;
    const y0 = cy - hy, y1 = cy + hy;
    const z0 = cz - hz, z1 = cz + hz;
    pushQuad(arr, [x0, y1, z1], [x1, y1, z1], [x1, y0, z1], [x0, y0, z1], [0, 0, 1], uvScale);
    pushQuad(arr, [x1, y1, z0], [x0, y1, z0], [x0, y0, z0], [x1, y0, z0], [0, 0, -1], uvScale);
    pushQuad(arr, [x0, y1, z0], [x0, y1, z1], [x0, y0, z1], [x0, y0, z0], [-1, 0, 0], uvScale);
    pushQuad(arr, [x1, y1, z1], [x1, y1, z0], [x1, y0, z0], [x1, y0, z1], [1, 0, 0], uvScale);
    pushQuad(arr, [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0], uvScale);
    pushQuad(arr, [x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0], [0, -1, 0], uvScale);
  }

  // ===================== 着色器源码 =====================
  const ARCH_VS = `#version 300 es
  layout(location=0) in vec3 aPos;
  layout(location=1) in vec3 aNorm;
  layout(location=2) in vec2 aUv;

  uniform mat4 uViewProj;
  uniform mat4 uModel;

  out vec3 vWorldPos;
  out vec3 vNormal;
  out vec2 vUv;

  void main() {
    vec4 wp = uModel * vec4(aPos, 1.0);
    vWorldPos = wp.xyz;
    vNormal = normalize(mat3(uModel) * aNorm);
    vUv = aUv;
    gl_Position = uViewProj * wp;
  }`;

  const ARCH_FS = `#version 300 es
  precision highp float;

  in vec3 vWorldPos;
  in vec3 vNormal;
  in vec2 vUv;

  uniform sampler2D uTex;
  uniform vec3 uCamPos;
  uniform float uTime;
  uniform int uMode; // 0=地板 1=宏伟巨柱与高梁 2=门板 3=深渊神域幕墙 4=殿壁穹顶 5=门外冷月光板 6=古石神坛

  uniform float uDoorOpen;
  uniform vec3 uHeroPos;
  uniform float uHeroGlow;
  uniform vec3 uHeroLightColor;
  uniform vec3 uDeityPos;
  uniform float uDeityLight;
  uniform vec3 uDeityColor;
  uniform vec3 uFlashLight;
  uniform float uDomainReveal;
  uniform float uFogDensity;
  uniform float uFogFrontZ;
  uniform float uFogPink;
  uniform vec4 uRipples[4];
  // 新增：额外地面接触暗影（分身/式神）+ 战斗交锋动态点光（让对波/破招照亮地板与红柱！）
  uniform vec4 uExtraShadows[3];
  uniform vec4 uClashLight;
  uniform vec3 uClashColor;
  // 第六幕专属：真 3D 神域崩塌、悬空长廊、神庙逃亡黑坑与孤岛虚无（默认全 0，前五幕零分支零影响！）
  uniform vec4 uCollapseA;        // (activeAmt, backClipZ, frontClipZ, voidDark)
  uniform vec4 uCollapseB;        // (islandX, islandZ, islandRX, islandRZ)
  uniform vec4 uCollapsePits[3];  // (pitX, pitZ, pitRX, pitRZ)
  uniform vec2 uCollapseCorridor; // (corridorHalfW, edgeGlow)

  layout(location=0) out vec4 outColor;
  layout(location=1) out vec4 outEmissive;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    if (uMode == 5) {
      if (uCollapseA.x > 0.001) {
        if (uDoorOpen <= 0.005) {
          outColor = vec4(0.0, 0.0, 0.0, 1.0);
          outEmissive = vec4(0.0, 0.0, 0.0, 1.0);
          return;
        }
        float beacon = 0.65 + 0.35 * smoothstep(0.0, 260.0, vWorldPos.y);
        vec3 col = vec3(0.82, 0.91, 1.0) * beacon * (0.45 + 1.85 * uDoorOpen);
        outColor = vec4(col, 1.0);
        outEmissive = vec4(col * (0.75 + 0.45 * uDoorOpen), 1.0);
        return;
      }
      float moon = 0.55 + 0.45 * smoothstep(0.0, 240.0, vWorldPos.y);
      vec3 col = vec3(0.28, 0.44, 0.72) * moon * (0.25 + 1.2 * uDoorOpen);
      outColor = vec4(col, 1.0);
      outEmissive = vec4(col * 0.65 * uDoorOpen, 1.0);
      return;
    }

    if (uMode == 3) {
      if (uCollapseA.x > 0.001 && uCollapseA.w > 0.02) {
        float tearN = noise2(vUv * 10.5 + vec2(uTime * 0.25, -uTime * 0.18)) * 0.68
                    + noise2(vUv * 24.0 - vec2(uTime * 0.42, 0.0)) * 0.32;
        if (tearN < uCollapseA.w * 1.18) discard;
      }
      vec2 uv = vUv;
      vec3 tex = texture(uTex, uv).rgb;
      float reveal = uDomainReveal;
      // 压暗过亮白色区，转为深邃暗紫绯红和风神域天幕，绝不抢巨神主体风头！
      vec3 darkTex = pow(tex, vec3(1.35)) * vec3(0.86, 0.42, 0.72);
      vec3 glow = darkTex * reveal * 0.92;
      glow += darkTex * (uFlashLight * 0.35 * smoothstep(0.04, 0.25, reveal));
      float edgeMask = smoothstep(0.0, 0.28, uv.x) * smoothstep(1.0, 0.72, uv.x);
      float topFade = smoothstep(0.0, 0.18, uv.y) * smoothstep(1.0, 0.82, uv.y);
      glow *= edgeMask * topFade;

      float heightFactor = exp(-max(0.0, vWorldPos.y) * 0.0028);
      vec3 darkFog = mix(vec3(0.010, 0.007, 0.016), vec3(0.0), uCollapseA.w);
      vec3 pinkFog = vec3(0.18, 0.045, 0.11) * (0.38 + 0.65 * uFogPink + 0.32 * uDeityLight);
      vec3 baseFog = mix(darkFog, pinkFog, uFogPink * (0.25 + 0.75 * heightFactor));
      vec3 finalCol = mix(baseFog, glow + baseFog * 0.28, clamp(reveal * 1.15, 0.0, 1.0));
      outColor = vec4(finalCol, 1.0);
      float luma = dot(glow, vec3(0.299, 0.587, 0.114));
      outEmissive = vec4(glow * smoothstep(0.32, 0.78, luma) * 0.42, 1.0);
      return;
    }

    if (uMode == 7) {
      // 3D 秘绿之森 · 月夜银翠苍穹 + 皎洁满月 + 远方密林剪影！
      vec2 uv = vUv;
      float h = clamp(1.0 - uv.y, 0.0, 1.0);
      vec3 skyLow = vec3(0.045, 0.115, 0.115);
      vec3 skyHigh = vec3(0.015, 0.035, 0.068);
      vec3 col = mix(skyLow, skyHigh, smoothstep(0.05, 0.85, h));
      // 皎洁银月（右上柔和偏中，避免被大灵树挡死）
      vec2 moonP = vec2((uv.x - 0.64) * 1.9, h - 0.68);
      float md = length(moonP);
      float moonDisc = 1.0 - smoothstep(0.052, 0.062, md);
      float moonHalo = exp(-md * 7.5) * 0.42 + exp(-md * 2.8) * 0.16;
      col += vec3(0.75, 0.92, 1.0) * moonHalo + vec3(0.95, 0.99, 1.0) * moonDisc;
      // 远山林冠剪影
      float canopy = 0.22 + 0.06 * sin(uv.x * 26.0) + 0.035 * sin(uv.x * 63.0 + 1.4);
      float treeMask = smoothstep(canopy + 0.03, canopy - 0.01, h);
      col = mix(col, vec3(0.016, 0.045, 0.038), treeMask * 0.92);
      outColor = vec4(col, 1.0);
      outEmissive = vec4(vec3(0.68, 0.90, 1.0) * (moonDisc * 0.9 + moonHalo * 0.45), 1.0);
      return;
    }

    if (uMode == 8) {
      // 3D 加雷兹山脉 · 冰冷雪峰月夜苍穹 + 绵延雪岭剪影！
      vec2 uv = vUv;
      float h = clamp(1.0 - uv.y, 0.0, 1.0);
      vec3 skyLow = vec3(0.18, 0.24, 0.34);
      vec3 skyHigh = vec3(0.045, 0.070, 0.135);
      vec3 col = mix(skyLow, skyHigh, smoothstep(0.05, 0.88, h));
      vec2 moonP = vec2((uv.x - 0.32) * 1.9, h - 0.72);
      float md = length(moonP);
      float moonDisc = 1.0 - smoothstep(0.048, 0.060, md);
      float moonHalo = exp(-md * 6.0) * 0.45 + exp(-md * 2.2) * 0.18;
      col += vec3(0.84, 0.91, 1.0) * moonHalo + vec3(1.0, 0.98, 0.94) * moonDisc;
      // 远方加雷兹雪山锯齿脊线
      float ridge1 = 0.28 + 0.11 * abs(sin(uv.x * 9.5 + 0.7)) + 0.04 * sin(uv.x * 24.0);
      float ridge2 = 0.17 + 0.08 * abs(sin(uv.x * 13.0 + 2.3));
      col = mix(col, vec3(0.11, 0.15, 0.23), smoothstep(ridge1 + 0.015, ridge1 - 0.01, h));
      col = mix(col, vec3(0.17, 0.22, 0.31), smoothstep(ridge2 + 0.015, ridge2 - 0.01, h));
      outColor = vec4(col, 1.0);
      outEmissive = vec4(vec3(0.85, 0.92, 1.0) * (moonDisc * 0.75 + moonHalo * 0.35), 1.0);
      return;
    }

    if (uMode == 9 || uMode == 10) {
      // 3D 外景光影（9 = 月下秘绿之森地面/树干，10 = 加雷兹雪峰雪原/古庙）
      vec3 N = normalize(vNormal);
      vec3 albedo = texture(uTex, vUv).rgb;
      if (uMode == 9 && N.y > 0.7) {
        // 秘绿之森中央月光青苔石道
        float ax = abs(vWorldPos.x);
        if (ax < 72.0) {
          albedo = mix(albedo, vec3(0.24, 0.34, 0.30), 0.42);
        }
      }
      vec3 moonDir = normalize(vec3(0.32, 0.82, 0.45));
      float ndl = 0.38 + 0.62 * max(dot(N, moonDir), 0.0);
      vec3 amb = (uMode == 9) ? vec3(0.26, 0.44, 0.40) : vec3(0.46, 0.54, 0.68);
      vec3 lit = albedo * amb * ndl * 1.38;

      // 主光点（如大灵树翠光 / 业叶银蓝光 / 雪峰金白封咒光！）
      if (uHeroGlow > 0.001) {
        vec3 hPos = uHeroPos + vec3(0.0, 52.0, 0.0);
        vec3 L = hPos - vWorldPos;
        float dist = length(L);
        float att = 1.0 / (1.0 + 0.000018 * dist * dist);
        lit += albedo * uHeroLightColor * att * uHeroGlow * 1.45;
      }
      if (uDeityLight > 0.001) {
        vec3 dPos = uDeityPos + vec3(0.0, 140.0, 40.0);
        vec3 L = dPos - vWorldPos;
        float dist = length(L);
        float att = 1.0 / (1.0 + 0.0000055 * dist * dist);
        lit += albedo * uDeityColor * att * uDeityLight * 1.25;
      }
      float camDist = length(vWorldPos - uCamPos);
      float fogAmt = 1.0 - exp(-camDist * uFogDensity);
      vec3 outFog = (uMode == 9) ? vec3(0.032, 0.088, 0.085) : vec3(0.14, 0.19, 0.28);
      lit = mix(lit, outFog, clamp(fogAmt, 0.0, 0.94));
      outColor = vec4(lit, 1.0);
      outEmissive = vec4(0.0, 0.0, 0.0, 1.0);
      return;
    }

    if (uMode == 11) {
      // 3D 京都领主宅邸 · 夕阳暖金和纸障子幕墙（自发光斜阳暖辉！）
      vec3 sh = texture(uTex, vUv).rgb;
      float sun = smoothstep(0.0, 0.72, 1.0 - fract(vUv.y));
      vec3 col = sh * (0.78 + 0.36 * sun);
      outColor = vec4(col, 1.0);
      outEmissive = vec4(col * 0.28 * sun, 1.0);
      return;
    }

    if (uMode == 12) {
      // 3D 京都领主宅邸 · 暖阳榻榻米与木廊光影
      vec3 N = normalize(vNormal);
      vec3 albedo = texture(uTex, vUv).rgb;
      vec3 sunDir = normalize(vec3(0.45, 0.72, -0.52));
      float ndl = 0.44 + 0.56 * max(dot(N, sunDir), 0.0);
      vec3 lit = albedo * vec3(1.06, 0.90, 0.70) * ndl * 1.12;
      if (uHeroGlow > 0.001) {
        vec3 L = (uHeroPos + vec3(0.0, 44.0, 0.0)) - vWorldPos;
        float dist = length(L);
        lit += albedo * uHeroLightColor * (1.0 / (1.0 + 0.000025 * dist * dist)) * uHeroGlow * 1.35;
      }
      float camDist = length(vWorldPos - uCamPos);
      float fogAmt = 1.0 - exp(-camDist * uFogDensity);
      lit = mix(lit, vec3(0.32, 0.20, 0.11), clamp(fogAmt, 0.0, 0.78));
      outColor = vec4(lit, 1.0);
      outEmissive = vec4(0.0, 0.0, 0.0, 1.0);
      return;
    }

    vec3 N = normalize(vNormal);
    vec3 V = normalize(uCamPos - vWorldPos);
    vec3 albedo = texture(uTex, vUv).rgb;
    vec3 em = vec3(0.0);

    // 第六幕：真 3D 地板/殿壁锯齿崩塌裁切、神庙逃亡悬空长廊与黑坑、以及孤岛残木边缘高光
    float collapseEdge = 0.0;
    if (uCollapseA.x > 0.001) {
      float jn = (noise2(vWorldPos.xz * 0.028 + vec2(4.1, 1.7)) - 0.5) * 44.0
               + (noise2(vWorldPos.xz * 0.095 - vec2(2.3, 5.1)) - 0.5) * 16.0;
      float minDist = 9999.0;
      if (uMode == 0 || uMode == 4 || uMode == 6) {
        if (uCollapseA.y > -5000.0) {
          float dBack = vWorldPos.z - (uCollapseA.y + jn);
          if (dBack < 0.0) discard;
          minDist = min(minDist, dBack);
        }
        if (uCollapseA.z < 5000.0) {
          float dFront = (uCollapseA.z + jn) - vWorldPos.z;
          if (dFront < 0.0) discard;
          minDist = min(minDist, dFront);
        }
      }
      if (uMode == 0) {
        if (uCollapseCorridor.x > 1.0) {
          float plankJ = (hash21(vec2(floor(vWorldPos.z / 28.0), 3.7)) - 0.5) * 26.0;
          float dSide = (uCollapseCorridor.x + jn * 0.48 + plankJ) - abs(vWorldPos.x);
          if (dSide < 0.0) discard;
          minDist = min(minDist, dSide);
        }
        for (int pi = 0; pi < 3; pi++) {
          vec4 pit = uCollapsePits[pi];
          if (pit.z > 1.0 && pit.w > 1.0) {
            vec2 dp = (vWorldPos.xz - pit.xy) / pit.zw;
            float pn = (noise2(vWorldPos.xz * 0.055 + vec2(float(pi) * 4.3, 1.9)) - 0.5) * 0.34;
            float pr = length(dp) + pn;
            if (pr < 1.0) discard;
            minDist = min(minDist, (pr - 1.0) * min(pit.z, pit.w));
          }
        }
        if (uCollapseB.z > 1.0 && uCollapseB.w > 1.0) {
          float plankStep = (hash21(vec2(floor(vWorldPos.x / 16.0), 7.3)) - 0.5) * 0.30;
          vec2 di = (vWorldPos.xz - uCollapseB.xy) / uCollapseB.zw;
          di.y += plankStep;
          float ir = max(abs(di.x) * 0.88 + abs(di.y) * 0.28, length(di) + (noise2(vWorldPos.xz * 0.06) - 0.5) * 0.16);
          if (ir > 1.0) discard;
          minDist = min(minDist, (1.0 - ir) * min(uCollapseB.z, uCollapseB.w));
        }
      }
      collapseEdge = smoothstep(22.0, 0.0, minDist);
    }

    float wetness = 0.0;
    float rippleSpec = 0.0;
    if (uMode == 0) {
      // 宏伟参道中轴（宽 ±105，配双道暗金古纹边线）
      float ax = abs(vWorldPos.x);
      if (ax < 105.0) {
        albedo = mix(albedo, albedo * vec3(1.16, 0.84, 0.88), 0.52);
        if (ax > 94.0 && ax < 100.0) {
          albedo = mix(albedo, vec3(0.30, 0.20, 0.13), 0.72);
        }
      } else {
        // 参道外阔大殿地面更深沉潮湿
        albedo *= 0.68;
      }

      float pN = noise2(vWorldPos.xz * 0.0085 + vec2(3.1, 7.4)) * 0.65
               + noise2(vWorldPos.xz * 0.022 - vec2(1.7, 4.2)) * 0.35;
      wetness = smoothstep(0.45, 0.72, pN);
      albedo *= mix(1.0, 0.66, wetness);

      // 黑暗深处巨步震动传来的地板同心水波涟漪！
      vec2 waveGrad = vec2(0.0);
      for (int i = 0; i < 4; i++) {
        vec4 rp = uRipples[i];
        if (rp.w <= 0.001) continue;
        vec2 d = vWorldPos.xz - rp.xy;
        float dist = length(d);
        float diff = dist - rp.z;
        float ring = exp(-diff * diff / 420.0) * sin(diff * 0.30);
        float ring2 = exp(-(diff + 34.0) * (diff + 34.0) / 520.0) * sin((diff + 34.0) * 0.27) * 0.55;
        float w = (ring + ring2) * rp.w;
        vec2 dir = dist > 0.001 ? d / dist : vec2(0.0, 1.0);
        waveGrad += dir * w;
        rippleSpec += abs(w) * (0.35 + 0.65 * wetness);
      }
      N = normalize(vec3(-waveGrad.x * 0.55, 1.0, -waveGrad.y * 0.55));
    } else if (uMode == 4) {
      albedo *= 0.28;
    } else if (uMode == 6) {
      albedo *= 0.85;
    }

    // 极深沉宏伟古殿环境底光
    vec3 lit = albedo * vec3(0.072, 0.058, 0.092);

    // 光源 1：入口宏伟双门冷蓝月光长廊（z = +165）
    if (uDoorOpen > 0.005) {
      vec3 doorPos = vec3(0.0, 96.0, 170.0);
      vec3 L = doorPos - vWorldPos;
      float dist = length(L);
      L /= max(dist, 0.001);
      float ndl = max(dot(N, L), 0.0);
      float att = 1.0 / (1.0 + 0.0000095 * dist * dist);
      float slitHalfW = mix(3.0, 82.0, uDoorOpen);
      float spread = slitHalfW + max(0.0, 170.0 - vWorldPos.z) * mix(0.035, 0.20, uDoorOpen);
      float beamMask = 1.0 - smoothstep(spread * 0.58, spread, abs(vWorldPos.x));
      float frontMask = smoothstep(185.0, 140.0, vWorldPos.z) * smoothstep(-480.0, -60.0, vWorldPos.z);
      float beam = (uMode == 0) ? (beamMask * frontMask) : (0.22 + 0.78 * beamMask);
      vec3 moonCol = vec3(0.50, 0.72, 1.05) * (0.32 + 2.2 * uDoorOpen);
      lit += albedo * moonCol * (0.22 + 0.78 * ndl) * att * beam * 2.8;
      if (uMode == 0) {
        lit += vec3(0.13, 0.22, 0.40) * uDoorOpen * beamMask * frontMask * att * 1.45;
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), mix(14.0, 42.0, wetness));
        lit += moonCol * spec * att * beam * (0.35 + 1.1 * wetness);
      }
    }

    // 光源 2：美铃身周动态彩色点光源（暗殿护身微光 / 勾玉翡翠绿 / 宝镜纯白 / 天姬青天蓝！）
    if (uHeroGlow > 0.001) {
      vec3 hPos = uHeroPos + vec3(0.0, 48.0, 12.0);
      vec3 L = hPos - vWorldPos;
      float dist = length(L);
      L /= max(dist, 0.001);
      float ndl = max(dot(N, L), 0.0);
      // 光源变强时（如双宝觉醒/天姬重铸）衰减系数自动放宽以照亮四周参天巨柱！
      float attK = mix(0.00014, 0.0000045, clamp((uHeroGlow - 0.8) * 0.45, 0.0, 1.0));
      float att = 1.0 / (1.0 + attK * dist * dist);
      lit += albedo * uHeroLightColor * (0.28 + 0.72 * ndl) * att * uHeroGlow;
      if (uHeroGlow > 1.0) {
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 18.0);
        lit += uHeroLightColor * spec * att * (uHeroGlow - 0.8) * 0.42;
      }
    }

    // 光源 3：深渊巨神妖异粉红/暗绯红大尺度神域光源（随 uDeityPos 真实向前移动！）
    if (uDeityLight > 0.001) {
      vec3 dPos = uDeityPos + vec3(0.0, 220.0, 90.0);
      vec3 L = dPos - vWorldPos;
      float dist = length(L);
      L /= max(dist, 0.001);
      float ndl = max(dot(N, L), 0.0);
      float att = 1.0 / (1.0 + 0.0000019 * dist * dist);
      vec3 dCol = uDeityColor * uDeityLight;
      lit += albedo * dCol * (0.16 + 0.84 * ndl) * att * 1.55;
      vec3 H = normalize(L + V);
      float specPow = (uMode == 0) ? mix(16.0, 44.0, wetness) : 14.0;
      float spec = pow(max(dot(N, H), 0.0), specPow);
      float specMask = (uMode == 0) ? (0.16 + 0.85 * wetness) : 0.22;
      lit += dCol * spec * att * specMask * 0.90;
    }

    // 光源 4：动态暗红雷光/压迫闪光 + 战斗技能交锋立体光源（让冰火对波/紫电/斩魂真实照亮木地板与红柱！）
    float flashSum = uFlashLight.r + uFlashLight.g + uFlashLight.b;
    if (flashSum > 0.002) {
      vec3 fPos = uDeityPos + vec3(0.0, 380.0, 120.0);
      vec3 L = normalize(fPos - vWorldPos);
      float ndl = 0.30 + 0.70 * max(dot(N, L), 0.0);
      lit += albedo * uFlashLight * ndl * 1.45;
    }
    if (uClashLight.w > 0.01) {
      vec3 cL = uClashLight.xyz - vWorldPos;
      float cDist = length(cL);
      cL /= max(cDist, 0.001);
      float cNdl = 0.25 + 0.75 * max(dot(N, cL), 0.0);
      float cAtt = 1.0 / (1.0 + 0.0000085 * cDist * cDist);
      lit += albedo * uClashColor * cNdl * cAtt * uClashLight.w * 2.2;
      if (uMode == 0) {
        vec3 cH = normalize(cL + V);
        float cSpec = pow(max(dot(N, cH), 0.0), mix(18.0, 48.0, wetness));
        lit += uClashColor * cSpec * cAtt * uClashLight.w * (0.28 + 0.85 * wetness);
      }
    }

    // 地板水波涟漪高亮
    if (uMode == 0 && rippleSpec > 0.002) {
      vec3 ripCol = mix(vec3(0.45, 0.56, 0.80), vec3(0.96, 0.34, 0.64), uFogPink);
      vec3 ripGlow = ripCol * rippleSpec * (0.48 + 0.55 * uFogPink + 0.38 * uDeityLight);
      lit += ripGlow;
      em += ripGlow * 0.52;
    }

    // 地板接触暗影（美铃脚底 + 巨神移动中的庞大暗影基地 + 分身/式神额外接地暗影！）
    if (uMode == 0 || uMode == 6) {
      vec2 dh = (vWorldPos.xz - uHeroPos.xz) / vec2(17.0, 12.0);
      float hShadow = 1.0 - 0.68 * exp(-dot(dh, dh) * 1.6);
      lit *= hShadow;

      vec2 dd = (vWorldPos.xz - uDeityPos.xz) / vec2(260.0, 145.0);
      float dShadow = 1.0 - 0.84 * exp(-dot(dd, dd) * 1.25);
      lit *= dShadow;

      for (int si = 0; si < 3; si++) {
        vec4 es = uExtraShadows[si];
        if (es.w > 0.01) {
          vec2 de = (vWorldPos.xz - es.xy) / vec2(es.z, es.z * 0.72);
          lit *= (1.0 - es.w * exp(-dot(de, de) * 1.55));
        }
      }
    }

    // 深渊宏大空间高度雾（无尽深邃感；第六幕虚无期渐归纯黑）
    float camDist = length(vWorldPos - uCamPos);
    float fogAmt = 1.0 - exp(-camDist * uFogDensity);
    float inPinkZone = smoothstep(uFogFrontZ + 180.0, uFogFrontZ - 220.0, vWorldPos.z);
    float heightFactor = exp(-max(0.0, vWorldPos.y) * 0.0032);
    vec3 darkFog = mix(vec3(0.010, 0.007, 0.016), vec3(0.0), uCollapseA.w);
    vec3 pinkFog = vec3(0.20, 0.050, 0.12) * (0.40 + 0.72 * uFogPink + 0.32 * uDeityLight);
    vec3 fogCol = mix(darkFog, pinkFog, inPinkZone * uFogPink * (0.30 + 0.70 * heightFactor));
    if (collapseEdge > 0.005) {
      // 断裂木板焦黑边缘与微弱幽紫虚空反光，确保第一人称黑坑与孤岛边缘锐利可读
      lit *= mix(1.0, 0.52, collapseEdge);
      vec3 rimVoid = vec3(0.42, 0.34, 0.66) * collapseEdge * collapseEdge * (0.35 + uCollapseCorridor.y * 0.95);
      lit += rimVoid;
      em += rimVoid * 0.55;
    }
    lit = mix(lit, fogCol, clamp(fogAmt, 0.0, 0.985));

    outColor = vec4(lit, 1.0);
    outEmissive = vec4(em, 1.0);
  }`;

  // 2. 3D HD-2D 像素立牌着色器（新增：自然暗影幕渐出机制 uEmerge，实现巨神先露下盘底座、再逐寸走出黑暗！）
  const SPRITE_VS = `#version 300 es
  layout(location=0) in vec2 aQuad;

  uniform mat4 uViewProj;
  uniform vec3 uPos;
  uniform vec2 uSize;
  uniform vec3 uRight;
  uniform vec3 uUp;
  uniform vec4 uUvRect;
  uniform float uSkewX;

  out vec2 vUv;
  out vec3 vWorldPos;
  out vec2 vLocal;

  void main() {
    float skew = uSkewX * aQuad.y;
    vec3 wp = uPos + uRight * ((aQuad.x * uSize.x) + skew) + uUp * (aQuad.y * uSize.y);
    vWorldPos = wp;
    vLocal = vec2(aQuad.x + 0.5, aQuad.y);
    vUv = vec2(mix(uUvRect.x, uUvRect.z, aQuad.x + 0.5), mix(uUvRect.w, uUvRect.y, aQuad.y));
    gl_Position = uViewProj * vec4(wp, 1.0);
  }`;

  const SPRITE_FS = `#version 300 es
  precision highp float;

  in vec2 vUv;
  in vec3 vWorldPos;
  in vec2 vLocal;

  uniform sampler2D uTex;
  uniform vec3 uCamPos;
  uniform float uTime;
  uniform vec4 uTint;
  uniform float uRimAmt;
  uniform vec3 uRimColor;
  uniform float uSilhouette;
  uniform float uEmissive;
  uniform float uEyeReveal;
  uniform float uFogDensity;
  uniform vec3 uFogColor;
  uniform float uIgnoreFog;
  uniform vec2 uTexelSize;
  // 巨神从黑暗中逐寸走出的物理暗影遮罩：(revealHeightY, bandSoftness, activeFlag, shadowDarkness)
  uniform vec4 uEmerge;

  layout(location=0) out vec4 outColor;
  layout(location=1) out vec4 outEmissive;

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.5);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec4 tex = texture(uTex, vUv);
    if (tex.a < 0.08) discard;

    float alpha = tex.a * uTint.a;
    if (uEyeReveal < 0.999) {
      // 眼裂由内向外依次缓缓睁开
      float centerDist = abs(vLocal.x - 0.5) * 1.9 + abs(vLocal.y - 0.48) * 1.0;
      float m = smoothstep(centerDist - 0.16, centerDist + 0.04, uEyeReveal * 1.48);
      alpha *= m;
      if (alpha < 0.02) discard;
    }

    // 计算真实暗影幕渐出系数：底部先走出黑暗，上方躯体自然隐没在带噪波雾缘的深渊漆黑里（绝无硬直线切割！）
    float emergeVis = 1.0;
    if (uEmerge.z > 0.5) {
      float nWave = (noise(vec2(vWorldPos.x * 0.015 + uTime * 0.14, vWorldPos.y * 0.012)) - 0.5) * 78.0;
      float hCut = uEmerge.x + nWave;
      emergeVis = 1.0 - smoothstep(hCut - uEmerge.y, hCut + uEmerge.y * 0.65, vWorldPos.y);
      // 超出已显露高度的上方躯体渐隐融入深渊黑暗雾幕
      alpha *= smoothstep(0.0, 0.22, emergeVis + 0.06);
      if (alpha < 0.01) discard;
    }

    // 锐利像素边缘逆光（受 emergeVis 控制，未走出黑暗的部位绝不漏发光边！）
    float rim = 0.0;
    if (uRimAmt > 0.005) {
      float aL = texture(uTex, vUv - vec2(uTexelSize.x * 1.5, 0.0)).a;
      float aR = texture(uTex, vUv + vec2(uTexelSize.x * 1.5, 0.0)).a;
      float aU = texture(uTex, vUv - vec2(0.0, uTexelSize.y * 1.5)).a;
      float edge = 1.0 - min(min(aL, aR), aU);
      rim = edge * uRimAmt * emergeVis;
    }

    vec3 col = tex.rgb * uTint.rgb;
    col = mix(col, vec3(0.02, 0.01, 0.022), uSilhouette);
    // 暗影幕渐出明暗过渡：即将走出黑暗的边缘呈深邃阴森暗影色
    col = mix(uFogColor * 0.45, col, clamp(emergeVis, 0.0, 1.0));
    col += uRimColor * rim;

    float camDist = length(vWorldPos - uCamPos);
    float fogAmt = (1.0 - exp(-camDist * uFogDensity)) * (1.0 - uIgnoreFog);
    col = mix(col, uFogColor, clamp(fogAmt, 0.0, 0.94));

    vec3 em = col * uEmissive * emergeVis + uRimColor * rim * 0.30;
    outColor = vec4(col, alpha);
    outEmissive = vec4(em * alpha, alpha);
  }`;

  // 3. 大尺度丝滑 3D 体积粉雾着色器
  const FOG_VS = `#version 300 es
  layout(location=0) in vec2 aQuad;
  uniform mat4 uViewProj;
  uniform vec3 uPos;
  uniform vec2 uSize;
  uniform float uFlat;
  out vec2 vLocal;
  out vec3 vWorldPos;

  void main() {
    vec3 wp;
    if (uFlat > 0.5) {
      wp = uPos + vec3(aQuad.x * uSize.x, 0.0, (aQuad.y - 0.5) * uSize.y);
    } else {
      wp = uPos + vec3(aQuad.x * uSize.x, aQuad.y * uSize.y, 0.0);
    }
    vWorldPos = wp;
    vLocal = vec2(aQuad.x + 0.5, aQuad.y);
    gl_Position = uViewProj * vec4(wp, 1.0);
  }`;

  const FOG_FS = `#version 300 es
  precision highp float;
  in vec2 vLocal;
  in vec3 vWorldPos;

  uniform float uTime;
  uniform float uDensity;
  uniform float uFogFrontZ;
  uniform float uSeed;
  uniform float uFlat;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uFlashLight;
  uniform float uDeityLight;
  uniform float uDeityZ;
  // 真3D物理排雾与斩雾 Uniform：
  // uFogClear = (刀锋球心X, Y, Z, 球面排雾半径) -> 天姬解放时以刀为中心向四周震散粉雾！
  // uFogSlash = (剑虹前锋Z, 左右劈开半宽, 青蓝斩痕辉光, 激活权重) -> 最后一刀彻底拦腰斩开漫天淫气！
  uniform vec4 uFogClear;
  uniform vec4 uFogSlash;

  layout(location=0) out vec4 outColor;
  layout(location=1) out vec4 outEmissive;

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.5);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec2(17.3, 9.2);
      a *= 0.5;
    }
    return v;
  }
  float bayer4(vec2 fragCoord) {
    int x = int(mod(floor(fragCoord.x), 4.0));
    int y = int(mod(floor(fragCoord.y), 4.0));
    int idx = y * 4 + x;
    const float m[16] = float[16](
       0.0,  8.0,  2.0, 10.0,
      12.0,  4.0, 14.0,  6.0,
       3.0, 11.0,  1.0,  9.0,
      15.0,  7.0, 13.0,  5.0
    );
    return (m[idx] + 0.5) / 16.0;
  }

  void main() {
    if (uDensity <= 0.002) discard;

    float tongue = (noise(vec2(vWorldPos.x * 0.011 + uSeed, uTime * 0.22)) - 0.5) * 140.0;
    float frontMask = smoothstep(uFogFrontZ + 65.0 + tongue, uFogFrontZ - 160.0 + tongue, vWorldPos.z);
    if (frontMask <= 0.004) discard;

    float edgeX = smoothstep(0.0, 0.18, vLocal.x) * smoothstep(1.0, 0.82, vLocal.x);
    float edgeY;
    vec2 nCoord;
    float centerClear = 1.0;
    if (uFlat > 0.5) {
      edgeY = smoothstep(0.0, 0.12, vLocal.y) * smoothstep(1.0, 0.88, vLocal.y);
      nCoord = vWorldPos.xz * 0.0055 + vec2(uTime * 0.09 + uSeed, -uTime * 0.16);
    } else {
      edgeY = smoothstep(0.0, 0.10, vLocal.y) * pow(1.0 - vLocal.y, 1.95);
      nCoord = vec2(vWorldPos.x * 0.0048 + uTime * (0.10 + 0.04 * sin(uSeed)), vWorldPos.y * 0.009 - uTime * 0.06 + uSeed * 3.1);
      // 在巨神正面高层区域薄化前景雾帘，让走出来的庞大躯体细节锐利清晰
      float midX = 1.0 - smoothstep(140.0, 340.0, abs(vWorldPos.x));
      float highY = smoothstep(65.0, 210.0, vWorldPos.y);
      float inFrontDeity = smoothstep(uDeityZ - 40.0, uDeityZ + 180.0, vWorldPos.z);
      centerClear = 1.0 - midX * highY * inFrontDeity * 0.72;
    }

    float n1 = fbm(nCoord);
    float n2 = fbm(nCoord * 1.85 - vec2(uTime * 0.14, uTime * 0.04));
    float wisp = smoothstep(0.28, 0.80, n1 * 0.62 + n2 * 0.38);

    // 1. 神刀·天姬解放：以刀锋为球心向四周震散排开浓雾 + 冲击波前锋青蓝沸腾雾墙！
    float bladeMask = 1.0;
    float bladeRim = 0.0;
    if (uFogClear.w > 1.0) {
      vec3 dv = (vWorldPos - uFogClear.xyz) * vec3(1.0, 0.72, 1.0);
      float distBlade = length(dv) + (n1 - 0.5) * 95.0;
      bladeMask = smoothstep(uFogClear.w - 72.0, uFogClear.w + 48.0, distBlade);
      bladeRim = exp(-pow((distBlade - uFogClear.w) / 56.0, 2.0));
    }

    // 2. 最后一刀「天地一闪」：巨型青天剑虹掠过之处，将漫天粉雾沿斜切面物理一分为二、向左右两翼狂卷斩开！
    float slashMask = 1.0;
    float slashRim = 0.0;
    if (uFogSlash.w > 0.005) {
      // 剑虹从近处 (+Z) 向深处 (-Z) 飞掠：已被剑虹扫过的区域 vWorldPos.z > uFogSlash.x
      float passed = smoothstep(uFogSlash.x - 110.0, uFogSlash.x + 120.0, vWorldPos.z);
      float slashX = abs(vWorldPos.x - (vWorldPos.y - 160.0) * 0.18) + (n2 - 0.5) * 115.0;
      float cleftGap = uFogSlash.y * passed;
      float partM = smoothstep(cleftGap - 80.0, cleftGap + 70.0, slashX);
      slashMask = mix(1.0, partM, uFogSlash.w * passed);
      slashRim = exp(-pow((slashX - cleftGap) / 64.0, 2.0)) * passed * uFogSlash.w * uFogSlash.z;
    }

    float rimBoost = 1.0 + bladeRim * 1.45 + slashRim * 1.75;
    float a = wisp * edgeX * edgeY * frontMask * uDensity * centerClear * bladeMask * slashMask * rimBoost;
    // 允许压制浓雾期叠加出更厚重窒息的雾感（最高 0.58）
    float dither = (bayer4(gl_FragCoord.xy) - 0.5) * 0.015;
    float qA = clamp(a + dither, 0.0, 0.58);
    if (qA <= 0.005) discard;

    vec3 col = mix(uColorA, uColorB, clamp(n2 * 1.05 + uDeityLight * 0.14, 0.0, 1.0));
    col += uFlashLight * 0.32;
    // 被天姬排开/斩开的雾墙边缘燃起耀眼的青天净化辉光！
    float cyanEdge = clamp(bladeRim * 0.88 + slashRim * 1.15, 0.0, 1.0);
    col = mix(col, vec3(0.30, 0.92, 1.0), cyanEdge);

    outColor = vec4(col, qA);
    outEmissive = vec4(col * (0.14 + 0.16 * uDeityLight + cyanEdge * 0.95) * qA, qA);
  }`;

  // 4. 3D 无状态粒子着色器
  const PART_VS = `#version 300 es
  layout(location=0) in vec3 aPos;
  layout(location=1) in vec4 aColor;
  layout(location=2) in float aSize;

  uniform mat4 uViewProj;
  uniform float uScaleY;

  out vec4 vColor;

  void main() {
    vec4 clip = uViewProj * vec4(aPos, 1.0);
    gl_Position = clip;
    float pSize = (aSize * uScaleY) / max(12.0, clip.w);
    gl_PointSize = clamp(pSize, 1.5, 9.0);
    vColor = aColor;
  }`;

  const PART_FS = `#version 300 es
  precision highp float;
  in vec4 vColor;
  layout(location=0) out vec4 outColor;
  layout(location=1) out vec4 outEmissive;

  void main() {
    outColor = vColor;
    outEmissive = vec4(vColor.rgb * vColor.a * 0.42, vColor.a);
  }`;

  // 5. 真 3D 能量几何特效着色器（仙狐金白封印环 / 净世体积光柱 / 贴地神圣冲击波 / 青天剑虹）
  const FX3D_VS = `#version 300 es
  layout(location=0) in vec2 aQuad; // x in [-0.5, 0.5], y in [0, 1]

  uniform mat4 uViewProj;
  uniform vec3 uPos;
  uniform vec3 uRight;
  uniform vec3 uUp;
  uniform vec2 uSize;
  uniform float uCenterY; // 0=底部为原点(光柱) 0.5=中心为原点(封印环/冲击波)

  out vec2 vUv;
  out vec3 vWorldPos;

  void main() {
    vec2 lc = vec2(aQuad.x, aQuad.y - uCenterY);
    vec3 wp = uPos + uRight * (lc.x * uSize.x) + uUp * (lc.y * uSize.y);
    vUv = vec2(aQuad.x + 0.5, aQuad.y);
    vWorldPos = wp;
    gl_Position = uViewProj * vec4(wp, 1.0);
  }`;

  // 5B. 真 3D 空间动态丝带着色器（白蛇 3D 环绕螺旋光绳 / 翠绿 3D 螺旋旋风镰 / 浮世绘 3D 狐火龙 / 3D 空间剑痕，天然受 Z-Buffer 深度遮挡！）
  const RIBBON_VS = `#version 300 es
  layout(location=0) in vec3 aPos;
  layout(location=1) in vec2 aUv;

  uniform mat4 uViewProj;
  out vec2 vUv;
  out vec3 vWorldPos;

  void main() {
    vUv = aUv;
    vWorldPos = aPos;
    gl_Position = uViewProj * vec4(aPos, 1.0);
  }`;

  const RIBBON_FS = `#version 300 es
  precision highp float;
  in vec2 vUv;
  in vec3 vWorldPos;

  uniform int uMode; // 0=能量螺旋光绳(白蛇/灵命) 1=翠绿旋风刃 2=立体卷焰流带(狐火/天炎尾) 3=粘稠流体/裂空紫电
  uniform float uTime;
  uniform vec4 uColor;
  uniform float uParam;
  uniform float uEmissive;

  layout(location=0) out vec4 outColor;
  layout(location=1) out vec4 outEmissive;

  float rHash(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.5);
    return fract(p.x * p.y);
  }
  float rNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(rHash(i), rHash(i + vec2(1.0, 0.0)), f.x),
      mix(rHash(i + vec2(0.0, 1.0)), rHash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float rFbm(vec2 p) {
    float v = 0.0, a = 0.52;
    for (int i = 0; i < 3; i++) {
      v += a * rNoise(p);
      p = p * 2.1 + vec2(11.3, 6.7);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float u = vUv.x;
    float dv = abs(vUv.y - 0.5) * 2.0; // 0=中心脊线, 1=边缘
    float endFade = smoothstep(0.0, 0.09, u) * smoothstep(1.0, 0.88, u);
    float a = 0.0;
    vec3 col = uColor.rgb;

    if (uMode == 0) {
      // 真 3D 银蓝能量螺旋光绳（白蛇缠绕 / 灵命光流）：锐利亮芯 + 饱满立体柱边 + 高速游走符文波节！
      float core = exp(-dv * dv * 15.0);
      float body = 1.0 - smoothstep(0.45, 0.98, dv);
      float pulse = 0.72 + 0.28 * sin(u * 42.0 - uTime * 11.0 + uParam);
      float rune = smoothstep(0.52, 0.86, sin(u * 85.0 - uTime * 16.0)) * (1.0 - dv) * 0.35;
      a = clamp(body * 0.84 + core * 0.48 + rune, 0.0, 1.0) * endFade * uColor.a;
      vec3 deepEdge = uColor.rgb * 0.62;
      col = mix(deepEdge, uColor.rgb * (1.08 * pulse), clamp(body, 0.0, 1.0));
      col = mix(col, vec3(0.96, 0.99, 1.0), clamp(core * 0.82 + rune * 0.55, 0.0, 1.0));
    } else if (uMode == 1) {
      // 真 3D 翠绿螺旋风刃（旋风镰）：高对比撕裂狂风流纹 + 锋利风白刀刃脊！
      float n = rFbm(vec2(u * 14.0 - uTime * 9.0 + uParam, vUv.y * 4.5));
      float blade = exp(-pow((vUv.y - 0.34) * 9.5, 2.0));
      float trail = smoothstep(1.0, 0.15, dv) * (0.45 + 0.75 * n);
      a = clamp(blade * 0.92 + trail * 0.76, 0.0, 1.0) * endFade * uColor.a;
      vec3 darkWind = uColor.rgb * vec3(0.32, 0.65, 0.44);
      col = mix(darkWind, uColor.rgb * 1.15, clamp(n * 1.15, 0.0, 1.0));
      col = mix(col, vec3(0.92, 1.0, 0.95), clamp(blade * 0.78, 0.0, 1.0));
    } else if (uMode == 2) {
      // 真 3D 浮世绘卷焰流带（狐火炎龙 / 天炎球彗尾）：深赤边 -> 橘橙卷云纹 -> 明黄灼芯！
      float n1 = rFbm(vec2(u * 10.0 - uTime * 7.5 + uParam, vUv.y * 4.2));
      float n2 = rNoise(vec2(u * 22.0 - uTime * 11.0, vUv.y * 8.0 + n1 * 2.0));
      float edgeDist = dv + (n1 - 0.5) * 0.42;
      float flame = 1.0 - smoothstep(0.28, 0.96, edgeDist);
      float core = exp(-dv * dv * 12.0) * (0.65 + 0.35 * n2);
      a = clamp(flame * (0.78 + 0.28 * n2), 0.0, 0.96) * endFade * uColor.a;
      vec3 redEdge = vec3(uColor.r * 0.76, uColor.g * 0.18, uColor.b * 0.06);
      vec3 midOrg = mix(redEdge, uColor.rgb * 1.18, clamp(n1 * 1.25, 0.0, 1.0));
      col = mix(midOrg, vec3(1.0, 0.94, 0.58), clamp(core * 0.85, 0.0, 1.0));
    } else if (uMode == 4) {
      // 第四幕：真 3D 妖神肉质吞噬触手（3D圆柱立体明暗 + 惨白暗粉妖肉 + 搏动深猩红血管脉络 + 边缘暗紫肉棘 + 灼伤焦痕！）
      float scorchAmt = clamp(uParam, 0.0, 1.0);
      float segWave = sin(u * 38.0 - uTime * 9.5) * 0.07;
      float barb = max(0.0, sin(u * 54.0 - uTime * 6.0)) * 0.14 * smoothstep(0.10, 0.92, u);
      float edgeLim = 0.86 + segWave + barb;
      float bodyMask = 1.0 - smoothstep(edgeLim - 0.10, edgeLim + 0.04, dv);
      float tipCap = smoothstep(0.0, 0.04, u) * (1.0 - smoothstep(0.96, 1.0, u));
      a = bodyMask * tipCap * uColor.a;
      if (a <= 0.02) discard;

      // 真实 3D 圆柱截面法线阴影与粘液高光
      float nx = clamp((vUv.y - 0.5) * 2.0 / max(0.2, edgeLim), -1.0, 1.0);
      float nz = sqrt(max(0.0, 1.0 - nx * nx));
      float diffuse = 0.32 + 0.68 * clamp(nz * 0.85 - nx * 0.28, 0.0, 1.0);
      float spec = pow(clamp(nz * 0.92 - nx * 0.35, 0.0, 1.0), 10.0) * 0.36;

      // 表面扭动妖异脉络与深红筋纹（高度匹配四季津穗琴原版白粉肉质+深红裂纹画风！）
      float vN = rFbm(vec2(u * 16.0 - uTime * 2.2, vUv.y * 5.0));
      float vein = exp(-pow((vN - 0.52) * 14.0, 2.0)) * 0.65;
      float darkRim = smoothstep(0.55, 0.95, dv / max(0.2, edgeLim));
      vec3 fleshBase = mix(uColor.rgb * 0.58, uColor.rgb * 1.12, diffuse);
      fleshBase = mix(fleshBase, vec3(0.42, 0.04, 0.16), vein * 0.78);
      fleshBase = mix(fleshBase, vec3(0.14, 0.02, 0.09), darkRim * 0.85);
      fleshBase += vec3(0.95, 0.76, 0.88) * spec;

      // 被金乌烈焰劈中或灼烧时的焦黑暗红火痕！
      if (scorchAmt > 0.02) {
        float burnZone = smoothstep(0.35, 0.95, u) * scorchAmt;
        float ember = smoothstep(0.52, 0.86, vN) * burnZone;
        fleshBase = mix(fleshBase, vec3(0.12, 0.04, 0.03), burnZone * 0.72);
        fleshBase += vec3(1.0, 0.52, 0.10) * ember * 1.35;
      }
      col = fleshBase;
      outColor = vec4(col, clamp(a, 0.0, 1.0));
      float em = clamp(vein * 0.25 + scorchAmt * smoothstep(0.45, 0.95, u) * 0.65, 0.0, 1.0);
      outEmissive = vec4(mix(vec3(0.85, 0.12, 0.38), vec3(1.0, 0.58, 0.12), scorchAmt) * uEmissive * em, clamp(a, 0.0, 1.0));
      return;
    } else {
      // 真 3D 粘稠乳青喷流 / 裂空妖紫电弧带
      float n = rFbm(vec2(u * 18.0 - uTime * 14.0 + uParam, vUv.y * 5.0));
      float body = (1.0 - smoothstep(0.35, 0.98, dv + (n - 0.5) * 0.32));
      float core = exp(-dv * dv * 22.0);
      a = clamp(body * 0.88 + core * 0.45, 0.0, 0.96) * endFade * uColor.a;
      col = mix(uColor.rgb * 0.72, vec3(0.98, 0.99, 1.0), clamp(core * 0.75 + n * 0.25, 0.0, 1.0));
    }

    // V5.0 贴地软羽化：Ribbon 条带接触地板时轻柔融合
    a *= smoothstep(-2.0, 8.0, vWorldPos.y);
    if (a <= 0.008) discard;
    outColor = vec4(col, clamp(a, 0.0, 1.0));
    outEmissive = vec4(col * uEmissive * clamp(a, 0.0, 1.0), clamp(a, 0.0, 1.0));
  }`;

  const FX3D_FS = `#version 300 es
  precision highp float;
  in vec2 vUv;
  in vec3 vWorldPos;

  uniform int uFxType; // 0=符文环 1=体积光柱 2=冲击环 3=弯月剑虹 4=天雷柱 5=日冕火球 6=立体怒涛 7=魔血神矛 8=漆黑虚无黑洞 9=炽金像素光柱 10=烈焰锯齿太阳轮 11=赤金十字爆星 12=3D空间裂空刃痕 13=3D命中爆裂气浪锥 14=3D破铠晶甲爆碎
  uniform float uTime;
  uniform vec4 uColor;
  uniform float uParam; // 旋转角/进度/脉冲/种子
  uniform float uEmissive;
  uniform vec2 uSweep; // (tail, head) 扫掠进度，默认 (0, 1) 100% 向后兼容！

  layout(location=0) out vec4 outColor;
  layout(location=1) out vec4 outEmissive;

  float fxHash(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.5);
    return fract(p.x * p.y);
  }
  float fxNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(fxHash(i), fxHash(i + vec2(1.0, 0.0)), f.x),
      mix(fxHash(i + vec2(0.0, 1.0)), fxHash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fxFbm(vec2 p) {
    float v = 0.0, amp = 0.52;
    for (int i = 0; i < 4; i++) {
      v += amp * fxNoise(p);
      p = p * 2.04 + vec2(13.1, 7.7);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    float a = 0.0;
    vec3 col = uColor.rgb;
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);

    if (uFxType == 0) {
      // 3D 旋转金白仙狐封印光环（纤细锐利双环 + 24段和风符文刻度）
      float ang = atan(p.y, p.x) + uParam;
      float ringOuter = exp(-pow((r - 0.89) * 46.0, 2.0));
      float ringInner = exp(-pow((r - 0.74) * 52.0, 2.0)) * 0.72;
      float seg = smoothstep(0.32, 0.62, sin(ang * 24.0));
      float band = smoothstep(0.75, 0.78, r) * (1.0 - smoothstep(0.86, 0.89, r));
      float rune = band * seg * 0.68;
      float halo = exp(-pow((r - 0.81) * 16.0, 2.0)) * 0.14;
      a = clamp(ringOuter + ringInner + rune + halo, 0.0, 1.0) * uColor.a;
      col = mix(uColor.rgb, vec3(1.0, 0.96, 0.78), clamp(ringOuter * 0.75 + rune * 0.35, 0.0, 1.0));
    } else if (uFxType == 1) {
      // 3D 体积光柱（极亮白核 + 柔羽外焰 + 螺旋流动纹路）
      float dx = abs(vUv.x - 0.5) * 2.0;
      float core = exp(-dx * dx * 18.0);
      float outer = exp(-dx * dx * 3.8) * 0.65;
      float flow = 0.78 + 0.22 * sin(vUv.y * 28.0 - uTime * 14.0 + dx * 6.0);
      float endFade = smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
      a = (core + outer) * flow * endFade * uColor.a;
      col = mix(uColor.rgb, vec3(1.0), clamp(core * 0.85, 0.0, 1.0));
    } else if (uFxType == 2) {
      // 贴地神圣冲击扩散环
      float ring = exp(-pow((r - 0.84) * 14.0, 2.0));
      float trail = smoothstep(0.45, 0.84, r) * (1.0 - smoothstep(0.84, 0.96, r)) * 0.45;
      a = (ring + trail) * uColor.a;
      col = mix(uColor.rgb, vec3(1.0), ring * 0.75);
    } else if (uFxType == 3) {
      // 电影级 Sakuga 粗墨线双尖锋锐弯月剑虹（uParam < -50 时启用黑墨描边高反差刀光，在亮粉巨神前依旧如刀刻般凌厉绝不发白！）
      float x = vUv.x;
      float arc = sin(x * 3.14159265);
      float taper = pow(max(0.0, arc), 0.76);
      float curveY = (arc - 0.52) * 0.96;
      float dy = (vUv.y - 0.5) * 2.0 - curveY;
      float sharp = dy > 0.0 ? 54.0 : 14.0;
      float ridge = exp(-dy * dy * (165.0 / max(0.16, taper * taper))) * smoothstep(0.0, 0.16, arc);
      float body = exp(-dy * dy * (sharp / max(0.18, taper * taper))) * smoothstep(0.0, 0.14, arc);
      float nFlow = 0.65 + 0.35 * fxFbm(vec2(x * 8.5 - uTime * 6.0 + uParam, vUv.y * 6.0));
      float aura = exp(-dy * dy * (5.2 / max(0.24, taper))) * smoothstep(0.0, 0.18, arc) * 0.68 * nFlow;
      float sweepMask = 1.0;
      float tipSpark = 0.0;
      if (uSweep.x > 0.001 || uSweep.y < 0.999) {
        sweepMask = smoothstep(uSweep.x - 0.10, uSweep.x + 0.06, x) * (1.0 - smoothstep(uSweep.y - 0.03, uSweep.y + 0.03, x));
        tipSpark = exp(-pow((x - uSweep.y) * 26.0, 2.0)) * exp(-dy * dy * 48.0) * smoothstep(0.02, 0.14, uSweep.y) * (1.0 - smoothstep(0.92, 1.0, uSweep.y));
      }
      if (uParam < -50.0) {
        // 墨线 Sakuga 模式（借鉴 Muffet fx_slash + Asgore 硬边光带：深墨轮廓包边 + 饱和纯色弧身 + 极锋白炽刃口！）
        float inkOutline = exp(-dy * dy * (7.2 / max(0.22, taper * taper))) * smoothstep(0.0, 0.10, arc);
        float slashSolid = smoothstep(0.18, 0.44, body);
        float inkBand = smoothstep(0.16, 0.48, inkOutline) * (1.0 - slashSolid * 0.85);
        a = clamp((max(slashSolid, inkBand * 0.94) + aura * 0.28) * sweepMask + tipSpark, 0.0, 0.99) * uColor.a;
        vec3 deepInk = vec3(0.03, 0.02, 0.055);
        vec3 vividCol = mix(uColor.rgb * 0.82, uColor.rgb * 1.25, clamp(nFlow * 0.7 + body * 0.5, 0.0, 1.0));
        col = mix(deepInk, vividCol, clamp(slashSolid * 1.15, 0.0, 1.0));
        col = mix(col, vec3(0.98, 1.0, 1.0), clamp(ridge * 0.82 + tipSpark * 0.95, 0.0, 1.0));
        if (a <= 0.008) discard;
        outColor = vec4(col, a);
        outEmissive = vec4(uColor.rgb * uEmissive * clamp(ridge * 0.95 + slashSolid * 0.35, 0.0, 1.0) * a, a);
        return;
      }
      a = clamp((body * 0.95 + aura * 0.72) * sweepMask + tipSpark * 0.95, 0.0, 1.0) * uColor.a;
      vec3 deepEdge = uColor.rgb * (0.72 + 0.38 * nFlow);
      vec3 bodyCol = mix(deepEdge, uColor.rgb * 1.18, clamp(body, 0.0, 1.0));
      col = mix(bodyCol, vec3(0.96, 0.99, 1.0), clamp(ridge * 0.58 + tipSpark * 0.9, 0.0, 1.0));
    } else if (uFxType == 4) {
      // 真 3D 锯齿分叉天雷柱（多层高频电弧扭曲 + 侧支微弧 + 白炽雷芯）
      float y = vUv.y;
      float seed = uParam;
      float zig = (fxNoise(vec2(y * 11.0, floor(uTime * 18.0) * 0.7 + seed)) - 0.5) * 0.34
                + (fxNoise(vec2(y * 27.0, floor(uTime * 24.0) * 1.3 + seed * 2.1)) - 0.5) * 0.14;
      float dx = abs((vUv.x - 0.5) * 2.0 - zig);
      float boltCore = exp(-dx * dx * 110.0);
      float boltGlow = exp(-dx * dx * 11.0) * 0.68;
      float zig2 = (fxNoise(vec2(y * 16.0 + 4.2, floor(uTime * 15.0) * 0.9 + seed)) - 0.5) * 0.62;
      float dx2 = abs((vUv.x - 0.5) * 2.0 - zig2);
      float subBolt = exp(-dx2 * dx2 * 165.0) * 0.58 * smoothstep(0.15, 0.65, sin(y * 14.0 + seed));
      float endFade = smoothstep(0.0, 0.04, y) * smoothstep(1.0, 0.92, y);
      a = clamp(boltCore + boltGlow + subBolt, 0.0, 1.0) * endFade * uColor.a;
      col = mix(uColor.rgb, vec3(0.96, 0.99, 1.0), clamp(boltCore * 0.78 + subBolt * 0.45, 0.0, 1.0));
    } else if (uFxType == 5) {
      // 真 3D 日冕烈焰体积火球（深赤外焰 -> 橘橙翻涌火纹 -> 明黄灼核，绝不糊白！）
      if (r > 1.0) discard;
      float ang = atan(p.y, p.x);
      float swirl = fxFbm(vec2(ang * 3.0 + uTime * 2.6 + uParam, r * 5.2 - uTime * 4.4));
      float flames = fxFbm(vec2(ang * 6.0 - uTime * 1.8, r * 3.5 + uParam));
      float distR = r + (swirl - 0.5) * 0.36;
      float core = exp(-r * r * 14.0);
      float ringFire = exp(-pow((distR - 0.58) * 6.5, 2.0)) * (0.55 + 0.45 * flames);
      float corona = smoothstep(0.98, 0.22, distR) * (0.35 + 0.65 * swirl);
      a = clamp(core * 0.75 + corona * 0.72 + ringFire * 0.68, 0.0, 0.95) * uColor.a;
      vec3 darkRed = vec3(uColor.r * 0.68, uColor.g * 0.24, uColor.b * 0.14);
      vec3 midFire = mix(darkRed, uColor.rgb * 1.15, clamp(swirl * 1.1 + ringFire * 0.5, 0.0, 1.0));
      col = mix(midFire, vec3(1.0, 0.94, 0.62), clamp(core * 0.72 + ringFire * 0.22, 0.0, 1.0));
    } else if (uFxType == 6) {
      // 真 3D 暗粉灭世怒涛浪墙（深渊紫黑浪谷 + 高对比翻卷水纹 + 炽白泡沫浪冠！）
      float x = vUv.x;
      float y = vUv.y;
      float arch = 0.74 + 0.14 * sin(x * 3.14159265) + 0.06 * sin(x * 9.0 + uTime * 3.8 + uParam) + 0.03 * cos(x * 19.0 - uTime * 5.2);
      float n1 = fxFbm(vec2(x * 5.8 + uParam, y * 5.4 - uTime * 2.8));
      float n2 = fxFbm(vec2(x * 14.0 - uTime * 2.4, y * 11.0 + uParam));
      float crestY = arch + (n1 - 0.5) * 0.18;
      if (y > crestY + 0.07) discard;
      float body = smoothstep(crestY + 0.04, crestY - 0.07, y);
      // 翻涌的深渊暗沟与亮脊立体水纹
      float trough = smoothstep(0.28, 0.72, n1);
      float streaks = smoothstep(0.46, 0.80, n2) * smoothstep(0.15, 0.85, y);
      float foam = exp(-pow((y - crestY + 0.025) * 20.0, 2.0)) * (0.65 + 0.55 * n2);
      float spray = smoothstep(0.62, 0.88, n2) * exp(-pow((y - crestY + 0.08) * 9.0, 2.0)) * 0.75;
      float sideFade = smoothstep(0.0, 0.14, x) * smoothstep(1.0, 0.86, x);
      float botFade = smoothstep(0.0, 0.06, y);
      a = clamp(body * (0.78 + 0.22 * trough) + foam * 0.92, 0.0, 0.96) * sideFade * botFade * uColor.a;
      vec3 abyssCol = uColor.rgb * 0.14;
      vec3 waveBody = mix(abyssCol, uColor.rgb * (0.45 + 0.72 * y), clamp(0.22 + 0.78 * trough, 0.0, 1.0));
      waveBody += uColor.rgb * streaks * 0.45;
      col = mix(waveBody, vec3(0.92, 0.98, 1.0), clamp((foam + spray) * 0.94, 0.0, 1.0));
    } else if (uFxType == 7) {
      // 真 3D 暗黑猩红电弧魔血神矛（修长极锐利长菱刃 + 黑铁轮廓 + 猩红细血脊 + 贴身雷弧！）
      float y = vUv.y; // 0=矛尾, 1=致命矛尖！
      float dx = abs(vUv.x - 0.5) * 2.0;
      float halfW = y < 0.62
        ? mix(0.08, 0.13, y / 0.62)
        : (y < 0.70 ? mix(0.13, 0.38, (y - 0.62) / 0.08) : mix(0.38, 0.0, (y - 0.70) / 0.30));
      float bladeMask = 1.0 - smoothstep(halfW - 0.02, halfW + 0.015, dx);
      float darkEdge = smoothstep(halfW - 0.11, halfW - 0.01, dx) * bladeMask;
      float ridge = exp(-dx * dx * 220.0) * smoothstep(0.05, 0.99, y) * bladeMask;
      float outerAura = exp(-max(0.0, dx - halfW) * 18.0) * smoothstep(0.04, 0.98, y) * 0.32;
      float arcOff = sin(y * 26.0 - uTime * 30.0 + uParam) * (halfW + 0.14);
      float arcD = abs((vUv.x - 0.5) * 2.0 - arcOff);
      float arc = exp(-arcD * arcD * 280.0) * smoothstep(0.08, 0.96, y) * 0.85;
      float tipGlow = exp(-(pow((y - 0.98) * 16.0, 2.0) + dx * dx * 45.0)) * 0.65;
      a = clamp(bladeMask + outerAura + arc + tipGlow, 0.0, 1.0) * uColor.a;
      vec3 coreMetal = mix(vec3(0.24, 0.01, 0.045), uColor.rgb * 0.86, clamp(1.0 - dx / max(0.04, halfW), 0.0, 1.0));
      coreMetal = mix(coreMetal, vec3(0.03, 0.002, 0.01), darkEdge * 0.92);
      col = mix(coreMetal, vec3(1.0, 0.82, 0.88), clamp(ridge * 0.78 + tipGlow * 0.75 + arc * 0.75, 0.0, 1.0));
      if (a <= 0.008) discard;
      float emMask = clamp(ridge * 0.60 + arc * 0.75 + tipGlow * 0.70 + outerAura * 0.25, 0.0, 1.0);
      outColor = vec4(col, clamp(a, 0.0, 1.0));
      outEmissive = vec4(uColor.rgb * uEmissive * emMask * 0.55, clamp(a, 0.0, 1.0));
      return;
    } else if (uFxType == 8) {
      // 真 3D 漆黑虚无吞噬黑洞奇点（「歪曲的平等」）：纯黑事件视界 + 疯狂向心旋转灰墨暗紫吸积漩涡！
      if (r > 1.0) discard;
      float ang = atan(p.y, p.x);
      float swirl = fxFbm(vec2(ang * 3.0 + r * 6.5 - uTime * 3.6 + uParam, r * 4.5 + uTime * 3.2));
      float rays = fxFbm(vec2(ang * 9.0 - uTime * 2.2, r * 7.0 + uTime * 5.0));
      float coreVoid = 1.0 - smoothstep(0.28, 0.44, r + (swirl - 0.5) * 0.10);
      float accRing = exp(-pow((r - 0.48) * 9.5, 2.0)) * (0.65 + 0.55 * rays);
      float outerNeb = smoothstep(0.98, 0.36, r + (swirl - 0.5) * 0.16) * (0.48 + 0.52 * swirl);
      a = clamp(coreVoid * 0.98 + outerNeb * 0.86 + accRing * 0.72, 0.0, 0.98) * uColor.a;
      vec3 inkDark = vec3(0.06, 0.04, 0.10) + uColor.rgb * (0.28 * swirl + 0.25 * rays);
      vec3 rimGlow = mix(uColor.rgb * 0.95, vec3(0.92, 0.78, 1.0), clamp(accRing * 0.65, 0.0, 1.0));
      col = mix(inkDark, rimGlow, clamp(accRing * 0.85, 0.0, 1.0));
      col = mix(col, vec3(0.015, 0.008, 0.025), clamp(coreVoid * 0.96, 0.0, 1.0));
      if (a <= 0.008) discard;
      outColor = vec4(col, clamp(a, 0.0, 1.0));
      outEmissive = vec4(uColor.rgb * accRing * uEmissive * 0.58, clamp(a, 0.0, 1.0));
      return;
    } else if (uFxType == 9) {
      // 真 3D 炽金像素光柱壁障（「卫兽之护咆」）：立体圆柱光感 + 自下而上升腾的炽金像素能量块 + 炫目顶部光冠！
      float dx = abs(vUv.x - 0.5) * 2.0;
      float y = vUv.y;
      float cyl = sqrt(max(0.0, 1.0 - dx * dx));
      float pxY = floor(y * 26.0 - uTime * 18.0 + uParam * 5.0);
      float pxX = floor(vUv.x * 7.0);
      float pixCell = fxHash(vec2(pxX, pxY));
      float streak = smoothstep(0.28, 0.88, pixCell) * 0.55 + 0.45;
      float topFade = smoothstep(1.0, 0.82, y) * smoothstep(0.0, 0.06, y);
      float core = exp(-dx * dx * 7.5);
      a = clamp((cyl * 0.86 + core * 0.35) * streak * topFade, 0.0, 0.95) * uColor.a;
      vec3 goldBase = mix(uColor.rgb * 0.68, uColor.rgb * 1.18, cyl * streak);
      col = mix(goldBase, vec3(1.0, 0.98, 0.82), clamp(core * 0.65 + smoothstep(0.75, 0.98, pixCell) * 0.45, 0.0, 1.0));
    } else if (uFxType == 10) {
      // 真 3D 锯齿烈焰太阳神轮（「破邪救君的日轮」）：纯白灼日盘 + 外圈狂燃旋转炽橙明黄锯齿炎环！
      if (r > 1.0) discard;
      float ang = atan(p.y, p.x);
      float rotA = ang + uTime * 1.35 + uParam;
      float teeth = sin(rotA * 18.0) * 0.065 + sin(rotA * 31.0 - uTime * 4.2) * 0.035;
      float flareN = fxFbm(vec2(rotA * 4.5, r * 5.0 - uTime * 3.8));
      float rDist = r + teeth + (flareN - 0.5) * 0.14;
      float innerHole = 1.0 - smoothstep(0.46, 0.54, rDist);
      float flameBand = smoothstep(0.42, 0.54, rDist) * (1.0 - smoothstep(0.76, 0.98, rDist));
      float innerWhite = exp(-pow((r - 0.52) * 14.0, 2.0));
      a = clamp(innerHole * 0.42 + flameBand * (0.82 + 0.35 * flareN) + innerWhite * 0.92, 0.0, 0.98) * uColor.a;
      vec3 fiery = mix(vec3(1.0, 0.42, 0.08), vec3(1.0, 0.86, 0.34), clamp(flareN * 1.25, 0.0, 1.0));
      col = mix(fiery, vec3(1.0, 0.99, 0.92), clamp(innerWhite * 0.88 + innerHole * 0.92, 0.0, 1.0));
    } else if (uFxType == 11) {
      // 真 3D 锋锐赤金十字星爆斩（「焰剑仙舞终结斩」/ 破铠重击星光！）
      if (r > 1.0) discard;
      float c = cos(uParam), s = sin(uParam);
      vec2 rp = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
      float armX = exp(-abs(rp.y) * (14.0 + abs(rp.x) * 28.0)) * smoothstep(1.0, 0.0, abs(rp.x));
      float armY = exp(-abs(rp.x) * (14.0 + abs(rp.y) * 28.0)) * smoothstep(1.0, 0.0, abs(rp.y));
      vec2 dp = vec2(rp.x + rp.y, rp.x - rp.y) * 0.7071;
      float diag = (exp(-abs(dp.y) * 24.0) + exp(-abs(dp.x) * 24.0)) * smoothstep(0.72, 0.0, r) * 0.52;
      float core = exp(-r * r * 18.0);
      a = clamp(armX + armY + diag + core, 0.0, 1.0) * uColor.a;
      col = mix(uColor.rgb * 1.15, vec3(1.0, 0.98, 0.86), clamp(core * 0.85 + (armX + armY) * 0.45, 0.0, 1.0));
    } else if (uFxType == 12) {
      // 真 3D 空间极速撕裂刃痕（焰剑仙舞 0.05s 狂斩剑网 / 拔刀紫电裂空缝 / 青天反砍交叉切裂！）
      float y = vUv.y; // 0 -> 1 沿斩线推进
      float sweepMask = smoothstep(uSweep.x - 0.12, uSweep.x + 0.05, y) * (1.0 - smoothstep(uSweep.y - 0.03, uSweep.y + 0.025, y));
      float taper = pow(sin(clamp(y, 0.0, 1.0) * 3.14159265), 0.65);
      float jag = (fxNoise(vec2(y * 18.0 + uParam, floor(uTime * 30.0) * 0.5)) - 0.5) * 0.14 * taper;
      float dx = abs((vUv.x - 0.5) * 2.0 - jag);
      float razor = exp(-dx * dx * (260.0 / max(0.08, taper * taper))) * smoothstep(0.0, 0.08, taper);
      float ion = exp(-dx * dx * (22.0 / max(0.14, taper * taper))) * (0.55 + 0.55 * fxFbm(vec2(y * 12.0 - uTime * 9.0 + uParam, vUv.x * 6.0)));
      float tip = exp(-pow((y - uSweep.y) * 24.0, 2.0)) * exp(-dx * dx * 36.0) * smoothstep(0.03, 0.18, uSweep.y) * (1.0 - smoothstep(0.92, 1.0, uSweep.y));
      a = clamp((razor * 1.05 + ion * 0.78) * sweepMask + tip * 1.1, 0.0, 1.0) * uColor.a;
      vec3 outer = uColor.rgb * 1.2;
      col = mix(outer, vec3(1.0, 0.99, 1.0), clamp(razor * 0.85 + tip * 0.95, 0.0, 1.0));
    } else if (uFxType == 13) {
      // 真 3D 命中爆裂气浪锥 / 破空音爆冲击锥（沿轴向展开的冲击波环 + 爆射速度流丝！）
      float y = vUv.y; // 0=命中点, 1=爆散末端
      float prog = clamp(uParam, 0.0, 1.0);
      float coneW = mix(0.14, 0.98, pow(y, 0.72));
      float dx = abs((vUv.x - 0.5) * 2.0) / max(0.06, coneW);
      if (dx > 1.15) discard;
      float ringPos1 = clamp(prog * 0.95, 0.05, 0.96);
      float ringPos2 = clamp(prog * 0.62, 0.02, 0.90);
      float w1 = exp(-pow((y - ringPos1) * 14.0, 2.0)) * (1.0 - smoothstep(0.70, 1.05, dx));
      float w2 = exp(-pow((y - ringPos2) * 18.0, 2.0)) * (1.0 - smoothstep(0.55, 0.98, dx)) * 0.72;
      float edgeShell = exp(-pow((dx - 0.86) * 9.0, 2.0)) * smoothstep(0.0, 0.15, y) * smoothstep(1.0, 0.35, y) * (1.0 - prog * 0.65);
      float rays = pow(max(0.0, fxNoise(vec2(dx * 14.0, y * 5.0 - prog * 8.0))), 2.2) * (1.0 - smoothstep(0.65, 1.05, dx)) * smoothstep(1.0, 0.05, y);
      float fadeEnd = smoothstep(0.0, 0.06, y) * smoothstep(1.0, 0.78, y);
      a = clamp((w1 * 0.95 + w2 * 0.68 + edgeShell * 0.52 + rays * 0.65) * fadeEnd, 0.0, 1.0) * uColor.a;
      col = mix(uColor.rgb * 1.15, vec3(1.0, 0.98, 0.94), clamp(w1 * 0.72 + edgeShell * 0.4, 0.0, 1.0));
    } else if (uFxType == 14) {
      // 真 3D 破铠晶甲/护盾爆碎菱片（18 枚带高光切面的立体旋转棱片向四周爆射！）
      float prog = clamp(uParam, 0.0, 1.0);
      float mask = 0.0;
      float hi = 0.0;
      for (int k = 0; k < 18; k++) {
        float fk = float(k);
        float ang = fk * 2.39996 + fxHash(vec2(fk, 3.7)) * 0.5;
        float spd = 0.32 + fxHash(vec2(fk, 7.1)) * 0.66;
        float dist = (0.06 + prog * spd) * (1.0 - 0.15 * prog);
        vec2 c = vec2(cos(ang), sin(ang)) * dist;
        vec2 d = p - c;
        float rot = ang + prog * (3.5 + fxHash(vec2(fk, 11.3)) * 5.0);
        float cs = cos(rot), sn = sin(rot);
        vec2 rd = vec2(d.x * cs - d.y * sn, d.x * sn + d.y * cs);
        float sz = (0.055 + fxHash(vec2(fk, 15.9)) * 0.065) * (1.0 - prog * 0.48);
        float diam = abs(rd.x) / (sz * 0.55) + abs(rd.y) / sz;
        float piece = 1.0 - smoothstep(0.86, 1.02, diam);
        float facet = smoothstep(-0.2, 0.5, rd.x / max(0.001, sz)) * piece;
        mask = max(mask, piece);
        hi = max(hi, facet);
      }
      float burstRing = exp(-pow((r - (0.14 + prog * 0.78)) * 15.0, 2.0)) * (1.0 - prog) * 0.65;
      a = clamp(mask * 0.96 + burstRing, 0.0, 1.0) * uColor.a;
      col = mix(uColor.rgb * 0.78, vec3(1.0, 0.96, 1.0), clamp(hi * 0.68 + burstRing * 0.85, 0.0, 1.0));
    } else if (uFxType == 15) {
      // 第四幕：真 3D 大教堂体积圣光柱（God Ray）：顶聚底散丁达尔柔光束 + 缓慢流动光丝，柔和通透不糊白！
      float y = vUv.y; // 0=起点(高空朝阳), 1=落点(大殿地面)
      float coneW = mix(0.24, 1.0, pow(y, 0.78));
      float dx = abs((vUv.x - 0.5) * 2.0) / max(0.08, coneW);
      if (dx > 1.08) discard;
      float soft = pow(max(0.0, 1.0 - dx * dx), 1.75);
      float rays = 0.62 + 0.38 * fxFbm(vec2(vUv.x * 8.0 + uParam, y * 2.2 - uTime * 0.45));
      float shimmer = 0.82 + 0.18 * sin(uTime * 2.4 + uParam * 3.1 + y * 5.0);
      float endFade = smoothstep(0.0, 0.14, y) * smoothstep(1.0, 0.58, y);
      a = clamp(soft * rays * shimmer * endFade, 0.0, 0.92) * uColor.a;
      col = mix(uColor.rgb, vec3(1.0, 0.98, 0.88), clamp(soft * 0.52 * (1.0 - y * 0.45), 0.0, 1.0));
    } else if (uFxType == 16) {
      // 第四幕：真 3D 弧形炽金火翼残焰壁障（半透明火焰弧墙 + 受压龟裂炽白裂纹，彻底消除生硬圆环套圈感！）
      float crackAmt = clamp(uParam, 0.0, 1.0);
      // 柔和盾形弧幕（顶部略尖弧、左右翼展、底部自然羽化，而非僵硬圆圈）
      vec2 sp = vec2(p.x * 0.92, p.y * 1.12 - 0.08 * (1.0 - p.x * p.x));
      float sr = length(sp);
      if (sr > 1.02) discard;
      float ang = atan(sp.y, sp.x);
      float flameN = fxFbm(vec2(p.x * 4.2 + uTime * 1.6, p.y * 5.2 - uTime * 3.8));
      float flameN2 = fxFbm(vec2(p.x * 9.0 - uTime * 2.4, p.y * 8.0 - uTime * 5.2));
      float wallMask = smoothstep(1.0, 0.25, sr + (flameN - 0.5) * 0.24) * smoothstep(-0.98, -0.55, p.y);
      float fireWisps = smoothstep(0.32, 0.82, flameN * 0.7 + flameN2 * 0.4) * wallMask;
      float edgeFlame = exp(-pow((sr - 0.78 + (flameN - 0.5) * 0.14) * 7.5, 2.0)) * (0.45 + 0.55 * flameN2) * smoothstep(-0.95, -0.35, p.y);
      // 受损蛛网裂纹（随 crackAmt 0..1 在护幕中心向四周崩出刺目白裂！）
      float cRay1 = exp(-abs(sin((ang - 0.45) * 3.0) * sr + (flameN - 0.5) * 0.12) * 34.0) * smoothstep(0.06, 0.84, sr) * wallMask;
      float cRay2 = exp(-abs(sin((ang + 1.15) * 5.0) * sr - (flameN - 0.5) * 0.10) * 42.0) * smoothstep(0.14, 0.88, sr) * wallMask;
      float cracks = clamp((cRay1 + cRay2 * 0.78) * crackAmt, 0.0, 1.0);
      a = clamp(wallMask * 0.24 + fireWisps * 0.48 + edgeFlame * 0.62 + cracks * 0.92, 0.0, 0.92) * uColor.a;
      vec3 shieldCol = mix(vec3(0.95, 0.30, 0.04), uColor.rgb * 1.08, clamp(fireWisps * 0.85 + edgeFlame * 0.5, 0.0, 1.0));
      col = mix(shieldCol, vec3(1.0, 0.98, 0.86), clamp(cracks * 0.92 + edgeFlame * 0.25, 0.0, 1.0));
    } else if (uFxType == 17) {
      // 第四幕：真 3D 炽金凤凰尾羽（优雅弯弧羽轴 + 分层羽瓣 + 末端微焰余烬，可用于漫天羽雪与微距落羽！）
      float y = vUv.y; // 0=羽根, 1=炽亮羽尖
      float curve = sin(y * 3.14159265) * 0.14;
      float dx = (vUv.x - 0.5) * 2.0 - curve;
      float adx = abs(dx);
      float halfW = pow(sin(clamp(y, 0.0, 1.0) * 3.14159265), 0.72) * (0.28 + 0.16 * smoothstep(0.35, 0.85, y));
      // 细腻羽丝缺口纹路
      float barb = 0.82 + 0.18 * sin(y * 46.0 - adx * 16.0);
      float vane = (1.0 - smoothstep(halfW * 0.72, halfW * 1.05, adx)) * smoothstep(0.02, 0.12, y) * smoothstep(1.0, 0.90, y) * barb;
      float shaft = exp(-adx * adx * 520.0) * smoothstep(0.0, 0.94, y);
      float tipFlame = exp(-(pow((y - 0.80) * 4.2, 2.0) + adx * adx * 16.0)) * (0.55 + 0.45 * fxFbm(vec2(y * 7.0 - uTime * 3.5 + uParam, vUv.x * 6.0)));
      a = clamp(vane * 0.92 + shaft * 0.95 + tipFlame * 0.55, 0.0, 1.0) * uColor.a;
      vec3 baseF = mix(vec3(1.0, 0.42, 0.08), uColor.rgb * 1.15, smoothstep(0.10, 0.85, y));
      col = mix(baseF, vec3(1.0, 0.99, 0.88), clamp(shaft * 0.85 + tipFlame * 0.55, 0.0, 1.0));
    } else if (uFxType == 18) {
      // 第五幕 V2 重做：「神域·龙脉开放」灭世黑红深渊巨炮（漆黑虚空毁灭核心 + 熔岩血焰外鞘 + 高速前冲激波环 + uSweep.x 驱动真实 V 形音爆分流楔口！！）
      float y = vUv.y; // 0=炮口(巨神), 1=炮尾(美铃侧)
      float dx = abs(vUv.x - 0.5) * 2.0;
      float n1 = fxFbm(vec2(vUv.x * 7.0, y * 11.0 - uTime * 15.0));
      float n2 = fxFbm(vec2(vUv.x * 16.0 - uTime * 5.0, y * 22.0 - uTime * 24.0));
      float endFade = smoothstep(0.0, 0.04, y) * smoothstep(1.0, 0.94, y);

      // uParam = 劈开强度 (0..1), uSweep.x = 刀锋自炮尾(1.0)向炮口(0.0)劈入的当前切点位置 cutY！
      float splitAmt = clamp(uParam, 0.0, 1.0);
      float cutY = uSweep.x; // 默认 0 表示整条劈开，推进时从 1.0 -> 0.0
      float behindBlade = smoothstep(cutY - 0.07, cutY + 0.24, y);
      float wedgeGap = splitAmt * behindBlade * (0.34 + 0.26 * smoothstep(cutY, 1.0, y));

      // 外廓在被刀锋劈开处猛烈向外撑爆翻卷；未劈开时炮首 (y > 0.72) 呈流线圆锥弹头轮廓，彻底告别平切方砖！
      float shockBand = pow(max(0.0, sin(y * 34.0 - uTime * 28.0 + n1 * 2.5)), 4.0);
      float capT = smoothstep(0.70, 1.0, y);
      float domeCap = mix(sqrt(max(0.0, 1.0 - capT * capT * 0.92)), 1.0, smoothstep(0.05, 0.25, splitAmt));
      float outerW = (0.84 + wedgeGap * 0.42 + (n1 - 0.5) * 0.14 + shockBand * 0.06) * domeCap;
      float outerMask = 1.0 - smoothstep(outerW - 0.12, outerW + 0.05, dx);
      float innerCut = wedgeGap > 0.008 ? smoothstep(wedgeGap * 0.78, wedgeGap + 0.07, dx) : 1.0;

      // 刀锋切口内缘：极致锐利炽白青金音爆电离缝 + 切尖弓形激波！
      float seamEdge = wedgeGap > 0.01 ? exp(-pow((dx - wedgeGap) * 16.0, 2.0)) * smoothstep(0.0, 0.10, wedgeGap) : 0.0;
      float bowDist = length(vec2(dx * 1.4, (y - cutY) * 5.5));
      float bowWave = splitAmt > 0.05 ? exp(-pow((bowDist - 0.22) * 10.0, 2.0)) * splitAmt * smoothstep(0.02, 0.98, cutY) : 0.0;

      float beamBody = outerMask * innerCut;
      // 3D 圆柱压迫感：极漆黑毁灭内芯 -> 猩红熔岩能量层 -> 刺目暗金电弧边！
      float localR = clamp((dx - wedgeGap) / max(0.22, outerW - wedgeGap), 0.0, 1.0);
      float blackCore = (1.0 - smoothstep(0.08, 0.52, localR)) * beamBody;
      float magmaShell = smoothstep(0.26, 0.82, localR) * beamBody;
      float boltArc = smoothstep(0.54, 0.86, n2) * beamBody;

      a = clamp(beamBody * 0.96 + seamEdge * 1.15 + bowWave * 1.05, 0.0, 0.99) * endFade * uColor.a;
      vec3 abyss = vec3(0.03, 0.004, 0.018);
      vec3 bloodFire = mix(uColor.rgb * 0.92, vec3(1.0, 0.34, 0.10), clamp(n1 * 0.75 + shockBand * 0.55, 0.0, 1.0));
      vec3 colBody = mix(bloodFire, abyss, clamp(blackCore * 0.92, 0.0, 1.0));
      colBody += vec3(1.0, 0.62, 0.16) * boltArc * (0.55 + magmaShell * 0.65);
      colBody += vec3(1.0, 0.22, 0.34) * shockBand * beamBody * 0.45;
      // 叠加青金天地一闪音爆劈裂电离缝！
      col = mix(colBody, vec3(0.72, 0.99, 1.0), clamp(seamEdge * 0.95 + bowWave * 0.90, 0.0, 1.0));
      if (a <= 0.01) discard;
      outColor = vec4(col, clamp(a, 0.0, 1.0));
      vec3 emBase = mix(uColor.rgb * (0.45 + magmaShell * 0.85), vec3(0.55, 0.98, 1.0), clamp(seamEdge + bowWave, 0.0, 1.0));
      outEmissive = vec4(emBase * uEmissive * clamp(a, 0.0, 1.0), clamp(a, 0.0, 1.0));
      return;
    } else if (uFxType == 21) {
      // 第五幕 V2 新增：立体高饱和对波能量洪流柱 (uParam < 0.5 为红莲烈焰熔岩炮, >= 0.5 为极寒深蓝冰晶暴雪炮，alpha 混合绝不发白发灰！)
      float y = vUv.y;
      float dx = abs(vUv.x - 0.5) * 2.0;
      float isIce = step(0.5, uParam);
      float n1 = fxFbm(vec2(vUv.x * 6.5, y * 10.0 - uTime * (12.0 + isIce * 3.0)));
      float n2 = fxFbm(vec2(vUv.x * 14.0 + uTime * 3.0, y * 18.0 - uTime * 20.0));
      float pulse = pow(max(0.0, sin(y * 28.0 - uTime * 24.0 + n1 * 2.0)), 3.0);
      // 两端自然流线弧面收束，彻底消除硬切方头！
      float capA = sqrt(clamp(smoothstep(0.0, 0.16, y), 0.0, 1.0));
      float capB = sqrt(clamp(smoothstep(1.0, 0.82, y), 0.0, 1.0));
      float edgeW = (0.86 + (n1 - 0.5) * 0.16 + pulse * 0.07) * mix(0.45, 1.0, min(capA, capB));
      float mask = 1.0 - smoothstep(edgeW - 0.14, edgeW + 0.05, dx);
      float endFade = smoothstep(0.0, 0.06, y) * smoothstep(1.0, 0.90, y);
      float core = exp(-dx * dx * 12.0);
      float rim = smoothstep(0.42, 0.88, dx / max(0.25, edgeW));
      a = clamp(mask * 0.96, 0.0, 0.98) * endFade * uColor.a;
      if (a <= 0.01) discard;
      if (isIce < 0.5) {
        // 炽红鎏金红莲洪流：暗赤黑红边缘 -> 高饱和炽红卷焰 -> 明金灼白细芯！
        vec3 deepRed = vec3(0.42, 0.03, 0.01);
        vec3 midFlame = mix(vec3(0.96, 0.16, 0.03), vec3(1.0, 0.62, 0.08), clamp(n1 * 1.15 + pulse * 0.4, 0.0, 1.0));
        col = mix(midFlame, deepRed, rim * 0.72);
        col += vec3(1.0, 0.84, 0.32) * smoothstep(0.55, 0.88, n2) * 0.55;
        col = mix(col, vec3(1.0, 0.96, 0.76), core * 0.86);
      } else {
        // 极寒白魔冰川洪流：深海冰渊边缘 -> 冰蓝棱晶切面 -> 锐白极寒芯！
        float facet = abs(sin((vUv.x * 10.0 + y * 16.0 - uTime * 8.0 + n1 * 1.8) * 3.14159));
        vec3 deepBlue = vec3(0.04, 0.16, 0.44);
        vec3 midIce = mix(vec3(0.08, 0.48, 0.92), vec3(0.46, 0.90, 1.0), clamp(facet * 0.65 + n1 * 0.55, 0.0, 1.0));
        col = mix(midIce, deepBlue, rim * 0.76);
        col += vec3(0.84, 0.97, 1.0) * smoothstep(0.60, 0.92, n2) * 0.48;
        col = mix(col, vec3(0.92, 0.99, 1.0), core * 0.82);
      }
      outColor = vec4(col, a);
      outEmissive = vec4(col * uEmissive * (0.45 + core * 0.65) * a, a);
      return;
    } else if (uFxType == 19) {
      // 第五幕：「红莲焦净」灭世红莲超新星核心（8道极芒 + 翻涌黑红莲焰 + 白炽恒星核，绝不糊成一片白！）
      if (r > 1.0) discard;
      float ang = atan(p.y, p.x);
      float swirl = fxFbm(vec2(ang * 4.0 + uTime * 3.4 + uParam, r * 5.8 - uTime * 5.2));
      float rays = pow(max(0.0, cos(ang * 4.0 + uTime * 1.4)), 6.0) * smoothstep(1.0, 0.12, r) * 0.82;
      float ring = exp(-pow((r - 0.66 + (swirl - 0.5) * 0.14) * 7.5, 2.0)) * (0.65 + 0.45 * swirl);
      float core = exp(-r * r * 11.0);
      float corona = smoothstep(0.98, 0.18, r + (swirl - 0.5) * 0.20) * (0.42 + 0.58 * swirl);
      a = clamp(core * 0.90 + ring * 0.85 + corona * 0.72 + rays, 0.0, 0.98) * uColor.a;
      vec3 deepCrimson = vec3(0.58, 0.04, 0.02);
      vec3 lotusFlame = mix(deepCrimson, uColor.rgb * 1.18, clamp(swirl * 1.1 + ring * 0.55, 0.0, 1.0));
      col = mix(lotusFlame, vec3(1.0, 0.96, 0.74), clamp(core * 0.82 + rays * 0.45, 0.0, 1.0));
    } else if (uFxType == 20) {
      // 第五幕：「神罚·白魔」真3D极寒妖魔冰晶风暴壁（苍蓝深寒棱纹 + 锐利雪暴浪冠，与红莲构成冰火极端冷暖对轰！）
      float x = vUv.x, y = vUv.y;
      float n1 = fxFbm(vec2(x * 7.0 + uParam, y * 6.5 - uTime * 4.5));
      float crystal = abs(sin((x * 14.0 + y * 5.0 + n1 * 2.0) * 3.14159));
      float peak = 0.72 + 0.18 * sin(x * 3.14159) + 0.10 * sin(x * 17.0 + uParam);
      if (y > peak + 0.06) discard;
      float body = smoothstep(peak + 0.04, peak - 0.08, y);
      float facet = smoothstep(0.45, 0.92, crystal) * 0.55;
      float sideF = smoothstep(0.0, 0.12, x) * smoothstep(1.0, 0.88, x);
      float botF = smoothstep(0.0, 0.05, y);
      a = clamp(body * (0.76 + 0.24 * n1) * sideF * botF, 0.0, 0.95) * uColor.a;
      vec3 deepIce = vec3(0.10, 0.28, 0.56);
      vec3 frost = mix(deepIce, uColor.rgb * (0.95 + 0.35 * y), clamp(0.35 + 0.65 * n1, 0.0, 1.0));
      col = mix(frost, vec3(0.92, 0.98, 1.0), clamp(facet * 0.68 + exp(-pow((y - peak) * 18.0, 2.0)) * 0.85, 0.0, 1.0));
    } else if (uFxType == 22) {
      // B站《MTT NEO》铁律11：真 3D 空间攻击预兆线/警示通道（先看见预兆，再过招拆招！）
      float y = vUv.y;
      float dx = abs(vUv.x - 0.5) * 2.0;
      float prog = clamp(uParam, 0.0, 1.0); // 0->1 越临近出手闪烁越急、越收紧
      float pulse = 0.52 + 0.48 * sin(uTime * (16.0 + prog * 28.0));
      float centerLine = exp(-dx * dx * (95.0 + prog * 90.0));
      float dash = smoothstep(0.15, 0.35, sin((y * 28.0 - uTime * 18.0) * 3.14159));
      float border = exp(-pow((dx - (0.86 - prog * 0.22)) * 22.0, 2.0));
      float chev = exp(-pow(fract(y * 8.0 - uTime * 5.0 - dx * 0.45) - 0.5, 2.0) * 65.0) * (1.0 - smoothstep(0.75, 0.95, dx)) * 0.55;
      float endF = smoothstep(0.0, 0.05, y) * smoothstep(1.0, 0.92, y);
      a = clamp((centerLine * (0.55 + 0.45 * dash) + border * 0.85 + chev) * (0.55 + 0.45 * pulse), 0.0, 0.95) * endF * uColor.a;
      col = mix(uColor.rgb, vec3(1.0, 0.96, 0.94), clamp(centerLine * 0.72 + prog * 0.25, 0.0, 1.0));
    } else if (uFxType == 23) {
      // B站《Asgore》铁律「他不动，世界替他动」：真 3D 物理崩飞碎木/碎石/冰晶硬色阶棱块（ALPHA混合绝不发白！）
      float prog = clamp(uParam, 0.0, 1.0);
      float mask = 0.0;
      float shade = 0.0;
      float edgeHi = 0.0;
      for (int k = 0; k < 22; k++) {
        float fk = float(k);
        float ang = fk * 2.39996 + fxHash(vec2(fk, 5.3)) * 0.6;
        float spd = 0.28 + fxHash(vec2(fk, 9.7)) * 0.68;
        float dist = (0.04 + pow(prog, 0.78) * spd);
        vec2 c = vec2(cos(ang) * dist, sin(ang) * dist - 0.22 * prog * prog);
        vec2 d = p - c;
        float rot = ang + prog * (4.0 + fxHash(vec2(fk, 13.1)) * 7.5);
        float cs = cos(rot), sn = sin(rot);
        vec2 rd = vec2(d.x * cs - d.y * sn, d.x * sn + d.y * cs);
        float sx = (0.036 + fxHash(vec2(fk, 17.3)) * 0.048) * (1.0 - prog * 0.35);
        float sy = sx * (0.42 + fxHash(vec2(fk, 21.9)) * 1.15);
        float boxD = max(abs(rd.x) / sx, abs(rd.y) / sy);
        float piece = 1.0 - smoothstep(0.84, 1.0, boxD);
        float rim = smoothstep(0.60, 0.88, boxD) * piece;
        float litF = step(0.0, rd.x + rd.y * 0.5) * 0.55 + 0.45;
        if (piece > mask) {
          mask = piece;
          shade = litF;
          edgeHi = rim;
        }
      }
      a = mask * (1.0 - smoothstep(0.75, 1.0, prog)) * uColor.a;
      if (a <= 0.01) discard;
      vec3 darkDeb = uColor.rgb * 0.32;
      vec3 litDeb = uColor.rgb * 1.05;
      col = mix(darkDeb, litDeb, shade);
      col = mix(col, vec3(0.05, 0.03, 0.06), edgeHi * 0.75);
      outColor = vec4(col, a);
      outEmissive = vec4(uColor.rgb * uEmissive * 0.15 * a, a);
      return;
    } else if (uFxType == 24) {
      // 真 3D 极锋利动漫级六角几何冲击锋线（纤细锐利，绝不糊成粗白圈挡脸！）
      float prog = clamp(uParam, 0.0, 1.0);
      float ang = atan(p.y, p.x);
      float hexR = r * (0.94 + 0.06 * cos(ang * 6.0));
      float r1 = exp(-pow((hexR - (0.24 + prog * 0.70)) * 58.0, 2.0));
      float r2 = exp(-pow((hexR - (0.14 + prog * 0.52)) * 68.0, 2.0)) * 0.58;
      float spokes = exp(-abs(sin(ang * 6.0)) * 52.0) * smoothstep(0.28, 0.88, hexR) * (1.0 - prog) * 0.42;
      a = clamp(r1 + r2 + spokes, 0.0, 0.92) * (1.0 - smoothstep(0.68, 1.0, prog)) * uColor.a;
      col = mix(uColor.rgb, vec3(1.0, 0.99, 0.96), clamp(r1 * 0.55, 0.0, 1.0));
      if (a <= 0.01) discard;
      outColor = vec4(col, a);
      outEmissive = vec4(col * uEmissive * 0.45 * a, a);
      return;
    }

    // V5.0 防穿模底层贴地软羽化：所有竖立球体/日轮/黑洞/光环/爆星接近木地板 y<=26 时柔化贴合，彻底根绝生硬水平切地边！
    if (uFxType != 2 && uFxType != 6 && uFxType != 20 && uFxType != 22 && uFxType != 9 && uFxType != 15) {
      a *= smoothstep(-2.0, 26.0, vWorldPos.y);
    }
    if (a <= 0.008) discard;
    outColor = vec4(col, clamp(a, 0.0, 1.0));
    outEmissive = vec4(col * uEmissive * clamp(a, 0.0, 1.0), clamp(a, 0.0, 1.0));
  }`;

  class GL3DRenderer {
    constructor(gl, internalW, internalH) {
      this.gl = gl;
      this.w = internalW;
      this.h = internalH;
      this.textures = {};
      this.texSizes = {};

      this._initFBO();
      this._initPrograms();
      this._initGeometry();
      this._initProceduralTextures();
    }

    _initFBO() {
      const gl = this.gl;
      this.fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);

      const makeTex = () => {
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, this.w, this.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        return t;
      };

      this.colorTex = makeTex();
      this.emissiveTex = makeTex();
      gl.bindTexture(gl.TEXTURE_2D, this.emissiveTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      this.depthRB = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, this.depthRB);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, this.w, this.h);

      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.colorTex, 0);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, this.emissiveTex, 0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.depthRB);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);

      const st = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
      if (st !== gl.FRAMEBUFFER_COMPLETE) {
        throw new Error('Scene FBO incomplete: 0x' + st.toString(16));
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    _initPrograms() {
      const gl = this.gl;
      this.archProg = createProgram(gl, ARCH_VS, ARCH_FS);
      this.spriteProg = createProgram(gl, SPRITE_VS, SPRITE_FS);
      this.fogProg = createProgram(gl, FOG_VS, FOG_FS);
      this.partProg = createProgram(gl, PART_VS, PART_FS);
      this.fx3dProg = createProgram(gl, FX3D_VS, FX3D_FS);
      this.ribProg = createProgram(gl, RIBBON_VS, RIBBON_FS);

      const getLocs = (prog, names) => {
        const o = {};
        for (const n of names) o[n] = gl.getUniformLocation(prog, n);
        return o;
      };

      this.uArch = getLocs(this.archProg, [
        'uViewProj', 'uModel', 'uTex', 'uCamPos', 'uTime', 'uMode',
        'uDoorOpen', 'uHeroPos', 'uHeroGlow', 'uHeroLightColor', 'uDeityPos', 'uDeityLight',
        'uDeityColor', 'uFlashLight', 'uDomainReveal', 'uFogDensity',
        'uFogFrontZ', 'uFogPink', 'uRipples', 'uExtraShadows', 'uClashLight', 'uClashColor',
        'uCollapseA', 'uCollapseB', 'uCollapsePits', 'uCollapseCorridor',
      ]);

      this.uSprite = getLocs(this.spriteProg, [
        'uViewProj', 'uPos', 'uSize', 'uRight', 'uUp', 'uUvRect', 'uSkewX',
        'uTex', 'uCamPos', 'uTime', 'uTint', 'uRimAmt', 'uRimColor', 'uSilhouette',
        'uEmissive', 'uEyeReveal', 'uFogDensity', 'uFogColor', 'uIgnoreFog', 'uTexelSize',
        'uEmerge',
      ]);

      this.uFog = getLocs(this.fogProg, [
        'uViewProj', 'uPos', 'uSize', 'uFlat', 'uTime', 'uDensity',
        'uFogFrontZ', 'uSeed', 'uColorA', 'uColorB', 'uFlashLight', 'uDeityLight', 'uDeityZ',
        'uFogClear', 'uFogSlash',
      ]);

      this.uPart = getLocs(this.partProg, ['uViewProj', 'uScaleY']);
      this.uFx3d = getLocs(this.fx3dProg, [
        'uViewProj', 'uPos', 'uRight', 'uUp', 'uSize', 'uCenterY',
        'uFxType', 'uTime', 'uColor', 'uParam', 'uEmissive', 'uSweep',
      ]);
      this.uRib = getLocs(this.ribProg, [
        'uViewProj', 'uMode', 'uTime', 'uColor', 'uParam', 'uEmissive',
      ]);
    }

    _createMeshVAO(dataArr) {
      const gl = this.gl;
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dataArr), gl.STATIC_DRAW);
      const stride = 8 * 4;
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 3 * 4);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 6 * 4);
      gl.bindVertexArray(null);
      return { vao, count: dataArr.length / 8 };
    }

    _initGeometry() {
      const gl = this.gl;

      // 1. 宏伟巨殿古木地板（V5.0 拓宽至宽 2300 x 纵深 2460，彻底杜绝巨神双翼与大招穿柱穿墙！）
      const floorArr = [];
      pushQuad(
        floorArr,
        [-1150, 0, -2200],
        [1150, 0, -2200],
        [1150, 0, 260],
        [-1150, 0, 260],
        [0, 1, 0],
        [28, 34]
      );
      this.meshFloor = this._createMeshVAO(floorArr);

      // 2. 深渊古石神坛基座（位于深处 z=-840 到 -1680，远离巨神主体）
      const altarArr = [];
      pushBox(altarArr, 0, 6, -1260, 860, 12, 840, [9, 8]);
      pushBox(altarArr, 0, 16, -1330, 740, 12, 700, [8, 7]);
      // V6.0 防穿模重构：原横在主战场中间 x=±135 的石灯笼座全部外移贴近巨柱内侧 x=±525，主战场 1050 尺宽敞零遮挡零穿模！
      for (const side of [-1, 1]) {
        pushBox(altarArr, side * 525, 16, 40, 26, 32, 26, [1, 1]);
        pushBox(altarArr, side * 525, 16, -240, 26, 32, 26, [1, 1]);
        pushBox(altarArr, side * 525, 16, -520, 26, 32, 26, [1, 1]);
      }
      this.meshAltar = this._createMeshVAO(altarArr);

      // 3. 左右双排宏伟朱暗神木巨柱（V6.0 拓宽至 x = ±620，内净宽 1240！即使终局巨神一分为二左右裂翼也永不扎穿红柱！）
      const pillarArr = [];
      const pillarZs = [80, -160, -400, -640, -880, -1120, -1360, -1600, -1840];
      for (const pz of pillarZs) {
        for (const side of [-1, 1]) {
          const px = side * 620;
          // 厚重巨石柱础
          pushBox(pillarArr, px, 18, pz, 62, 36, 62, [1, 0.25]);
          // 参天朱暗神木巨柱（38 x 1040 x 38）
          pushBox(pillarArr, px, 540, pz, 38, 1020, 38, [1, 4.0]);
          // 高耸斗拱横托
          pushBox(pillarArr, px, 1025, pz, 68, 28, 48, [1, 0.25]);
        }
        // 高空贯穿大殿巨梁（y = 1055，比巨神高出整整一倍！）
        pushBox(pillarArr, 0, 1055, pz, 2300, 36, 32, [16, 0.3]);
      }
      // 顶纵梁
      pushBox(pillarArr, -620, 1012, -880, 28, 30, 2300, [0.6, 16]);
      pushBox(pillarArr, 620, 1012, -880, 28, 30, 2300, [0.6, 16]);
      // 入口宏伟神殿大门框（z = +165，宽 184 x 高 260）
      pushBox(pillarArr, -98, 130, 165, 22, 260, 24, [1, 1.4]);
      pushBox(pillarArr, 98, 130, 165, 22, 260, 24, [1, 1.4]);
      pushBox(pillarArr, 0, 268, 165, 236, 26, 28, [2.5, 0.25]);
      this.meshPillars = this._createMeshVAO(pillarArr);

      // 4. 辽阔四周暗木殿壁 + 1120 高穹顶天花板 + 入口高墙
      const shellArr = [];
      pushQuad(shellArr, [-1150, 1120, 260], [-1150, 1120, -2200], [-1150, 0, -2200], [-1150, 0, 260], [1, 0, 0], [22, 8]);
      pushQuad(shellArr, [1150, 1120, -2200], [1150, 1120, 260], [1150, 0, 260], [1150, 0, -2200], [-1, 0, 0], [22, 8]);
      pushQuad(shellArr, [-1150, 1120, 260], [1150, 1120, 260], [1150, 1120, -2200], [-1150, 1120, -2200], [0, -1, 0], [18, 24]);
      // 入口高墙（留出中间 [-88, 88] x [0, 256] 给双扇神殿大门）
      pushQuad(shellArr, [1150, 1120, 168], [88, 1120, 168], [88, 0, 168], [1150, 0, 168], [0, 0, -1], [10, 8]);
      pushQuad(shellArr, [-88, 1120, 168], [-1150, 1120, 168], [-1150, 0, 168], [-88, 0, 168], [0, 0, -1], [10, 8]);
      pushQuad(shellArr, [88, 1120, 168], [-88, 1120, 168], [-88, 256, 168], [88, 256, 168], [0, 0, -1], [2, 6]);
      this.meshShell = this._createMeshVAO(shellArr);

      // 5. 入口宏伟双扇木门（每扇宽 88 x 高 256）
      const doorLArr = [];
      pushBox(doorLArr, 44, 128, 0, 88, 256, 8, [1, 1]);
      this.meshDoorL = this._createMeshVAO(doorLArr);

      const doorRArr = [];
      pushBox(doorRArr, -44, 128, 0, 88, 256, 8, [1, 1]);
      this.meshDoorR = this._createMeshVAO(doorRArr);

      // 6. 门外冷月光夜空背板（z = +235）
      const moonArr = [];
      pushQuad(moonArr, [160, 340, 235], [-160, 340, 235], [-160, 0, 235], [160, 0, 235], [0, 0, -1], [1, 1]);
      this.meshMoon = this._createMeshVAO(moonArr);

      // 7. 极远处深渊神域幕墙（z = -2150，宽 2300 x 高 1220，彻底融于宏伟无尽深渊！）
      const domArr = [];
      pushQuad(domArr, [-1150, 1180, -2150], [1150, 1180, -2150], [1150, -40, -2150], [-1150, -40, -2150], [0, 0, 1], [1, 1]);
      this.meshDomain = this._createMeshVAO(domArr);

      // 7B. 真 3D 外景舞台几何体（秘绿之森大灵树圣域 + 加雷兹雪峰石庙！）
      const outFloorArr = [];
      pushQuad(outFloorArr, [-1300, 0, -1900], [1300, 0, -1900], [1300, 0, 600], [-1300, 0, 600], [0, 1, 0], [26, 26]);
      this.meshOutFloor = this._createMeshVAO(outFloorArr);

      const skyArr = [];
      pushQuad(skyArr, [-2400, 1450, -1750], [2400, 1450, -1750], [2400, -120, -1750], [-2400, -120, -1750], [0, 0, 1], [1, 1]);
      this.meshOutSky = this._createMeshVAO(skyArr);

      // 秘绿之森：环绕空地的 20 棵参天古杉树干与石阶（真实 3D 视差！）
      const trunkArr = [];
      const treeCoords = [
        [-440, -90, 52], [440, -90, 52], [-370, -260, 48], [370, -260, 48],
        [-490, -450, 62], [490, -450, 62], [-340, -640, 54], [340, -640, 54],
        [-560, -760, 68], [560, -760, 68], [-260, -860, 58], [260, -860, 58],
        [-640, -200, 70], [640, -200, 70], [-680, -540, 76], [680, -540, 76],
      ];
      for (const [tx, tz, rad] of treeCoords) {
        pushBox(trunkArr, tx, 420, tz, rad, 840, rad, [1, 4.5]);
      }
      this.meshForestTrunks = this._createMeshVAO(trunkArr);

      // 加雷兹雪峰：石砌古祠平台 + 积雪古老木鸟居
      const snowShrineArr = [];
      pushBox(snowShrineArr, 0, 8, -420, 460, 16, 360, [5, 4]);
      pushBox(snowShrineArr, -155, 115, -360, 22, 230, 22, [1, 3]);
      pushBox(snowShrineArr, 155, 115, -360, 22, 230, 22, [1, 3]);
      pushBox(snowShrineArr, 0, 225, -360, 390, 24, 28, [4, 0.5]);
      pushBox(snowShrineArr, 0, 185, -360, 330, 14, 18, [3.5, 0.3]);
      this.meshSnowShrine = this._createMeshVAO(snowShrineArr);

      // 京都领主宅邸和室（暖木榻榻米地板 + 夕阳障子拉门 + 廊柱矮几！）
      const kyotoFloorArr = [];
      pushQuad(kyotoFloorArr, [-480, 0, -560], [480, 0, -560], [480, 0, 260], [-480, 0, 260], [0, 1, 0], [10, 9]);
      pushQuad(kyotoFloorArr, [-480, 290, 260], [480, 290, 260], [480, 290, -560], [-480, 290, -560], [0, -1, 0], [8, 8]);
      this.meshKyotoFloor = this._createMeshVAO(kyotoFloorArr);

      const kyotoShojiArr = [];
      pushQuad(kyotoShojiArr, [-460, 290, -520], [460, 290, -520], [460, 0, -520], [-460, 0, -520], [0, 0, 1], [6, 1]);
      pushQuad(kyotoShojiArr, [-460, 290, 240], [-460, 290, -520], [-460, 0, -520], [-460, 0, 240], [1, 0, 0], [5, 1]);
      pushQuad(kyotoShojiArr, [460, 290, -520], [460, 290, 240], [460, 0, 240], [460, 0, -520], [-1, 0, 0], [5, 1]);
      this.meshKyotoShoji = this._createMeshVAO(kyotoShojiArr);

      const kyotoWoodArr = [];
      for (const px of [-320, -140, 140, 320]) {
        pushBox(kyotoWoodArr, px, 145, -512, 16, 290, 16, [0.4, 2.2]);
      }
      pushBox(kyotoWoodArr, 0, 268, -512, 920, 20, 20, [5, 0.3]);
      // 和室中央矮茶几
      pushBox(kyotoWoodArr, 0, 12, -310, 62, 10, 42, [1.5, 1]);
      this.meshKyotoWood = this._createMeshVAO(kyotoWoodArr);

      // 7C. 第六幕真 3D 神域崩塌与神庙逃亡动态障碍单体 VAO
      const uPillarArr = [];
      pushBox(uPillarArr, 0, 0.5, 0, 1, 1, 1, [1, 4.0]);
      this.meshUnitPillar = this._createMeshVAO(uPillarArr);

      const uBeamArr = [];
      pushBox(uBeamArr, 0, 0, 0, 1, 1, 1, [3.0, 0.5]);
      this.meshUnitBeam = this._createMeshVAO(uBeamArr);

      const uRockArr = [];
      pushBox(uRockArr, 0, 0, 0, 1, 1, 1, [1.5, 1.5]);
      this.meshUnitRock = this._createMeshVAO(uRockArr);

      const uPlankArr = [];
      pushBox(uPlankArr, 0, 0, 0, 1, 1, 1, [1.0, 2.2]);
      this.meshUnitPlank = this._createMeshVAO(uPlankArr);

      // 8. 单位四边形
      const quadVerts = new Float32Array([
        -0.5, 0.0, 0.5, 0.0, 0.5, 1.0,
        -0.5, 0.0, 0.5, 1.0, -0.5, 1.0,
      ]);
      this.quadVAO = gl.createVertexArray();
      gl.bindVertexArray(this.quadVAO);
      const qb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, qb);
      gl.bufferData(gl.ARRAY_BUFFER, quadVerts, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);

      // 9. 粒子动态 VBO（2000 颗）
      this.maxParticles = 2000;
      this.partData = new Float32Array(this.maxParticles * 8);
      this.partVAO = gl.createVertexArray();
      gl.bindVertexArray(this.partVAO);
      this.partVBO = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.partVBO);
      gl.bufferData(gl.ARRAY_BUFFER, this.partData.byteLength, gl.DYNAMIC_DRAW);
      const pStride = 8 * 4;
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, pStride, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, pStride, 3 * 4);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 1, gl.FLOAT, false, pStride, 7 * 4);
      gl.bindVertexArray(null);

      // 10. 真 3D 空间动态丝带 VBO（最多 256 节点 = 512 顶点，每顶点 5 float: x,y,z,u,v）
      this.maxRibVerts = 512;
      this.ribData = new Float32Array(this.maxRibVerts * 5);
      this.ribVAO = gl.createVertexArray();
      gl.bindVertexArray(this.ribVAO);
      this.ribVBO = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.ribVBO);
      gl.bufferData(gl.ARRAY_BUFFER, this.ribData.byteLength, gl.DYNAMIC_DRAW);
      const rStride = 5 * 4;
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, rStride, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 2, gl.FLOAT, false, rStride, 3 * 4);
      gl.bindVertexArray(null);
    }

    _uploadTexture(key, imgOrCanvas, repeat, linear) {
      const gl = this.gl;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imgOrCanvas);
      const filter = linear ? gl.LINEAR : gl.NEAREST;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      this.textures[key] = tex;
      this.texSizes[key] = [imgOrCanvas.width || 64, imgOrCanvas.height || 64];
      return tex;
    }

    _initProceduralTextures() {
      this._uploadTexture('_floor', makeWoodFloorCanvas(), true, false);
      this._uploadTexture('_pillar', makePillarCanvas(), true, false);
      this._uploadTexture('_stone', makeStoneCanvas(), true, false);
      this._uploadTexture('_door', makeDoorCanvas(), false, false);
      this._uploadTexture('_grass', makeForestFloorCanvas(), true, false);
      this._uploadTexture('_bark', makeBarkCanvas(), true, false);
      this._uploadTexture('_snow', makeSnowFloorCanvas(), true, false);
      this._uploadTexture('_tatami', makeTatamiCanvas(), true, false);
      this._uploadTexture('_shoji', makeShojiCanvas(), true, false);
    }

    uploadGameImages(imgMap) {
      for (const k of Object.keys(imgMap)) {
        const isBg = k === 'bg_domain_tall' || k === 'bg_final';
        this._uploadTexture(k, imgMap[k], false, isBg);
      }
    }

    render(state) {
      const gl = this.gl;
      const t = state.t;

      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
      gl.viewport(0, 0, this.w, this.h);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);

      const sceneMode = state.sceneMode || 'shrine';
      if (sceneMode === 'forest') {
        gl.clearBufferfv(gl.COLOR, 0, [0.018, 0.042, 0.055, 1.0]);
      } else if (sceneMode === 'snow') {
        gl.clearBufferfv(gl.COLOR, 0, [0.048, 0.068, 0.105, 1.0]);
      } else if (sceneMode === 'kyoto') {
        gl.clearBufferfv(gl.COLOR, 0, [0.16, 0.095, 0.048, 1.0]);
      } else {
        const vd = (state.collapse && state.collapse.active) ? U.clamp(state.collapse.voidDark || 0, 0, 1) : 0;
        gl.clearBufferfv(gl.COLOR, 0, [0.008 * (1 - vd), 0.006 * (1 - vd), 0.014 * (1 - vd), 1.0]);
      }
      gl.clearBufferfv(gl.COLOR, 1, [0.0, 0.0, 0.0, 1.0]);
      gl.clearBufferfv(gl.DEPTH, 0, [1.0]);

      const camPos = [
        state.cam.x + state.shakeWorldX,
        state.cam.y + state.shakeWorldY,
        state.cam.z,
      ];
      const camTarget = [
        state.cam.tx + state.shakeWorldX * 0.45,
        state.cam.ty + state.shakeWorldY * 0.45,
        state.cam.tz,
      ];
      const fovRad = (U.clamp(state.cam.fov, 16, 95) * Math.PI) / 180;
      // 远裁剪面扩到 4200，容纳宏伟巨殿全部纵深！
      const proj = M4.perspective(fovRad, this.w / this.h, 4.0, 4200.0);
      const view = M4.lookAtRoll(camPos, camTarget, state.cam.roll || 0);
      const viewProj = M4.multiply(proj, view);
      const ident = M4.create();

      const rippleUniform = new Float32Array(16);
      let rIdx = 0;
      for (let i = MV.TL.ripples.length - 1; i >= 0 && rIdx < 4; i--) {
        const rp = MV.TL.ripples[i];
        const dt = t - rp.t;
        if (dt < 0 || dt > 5.5) continue;
        const rad = dt * rp.speed;
        const str = rp.strength * Math.exp(-dt * 0.65) * U.smoothstep(0, 0.08, dt);
        rippleUniform[rIdx * 4 + 0] = rp.x;
        rippleUniform[rIdx * 4 + 1] = rp.z;
        rippleUniform[rIdx * 4 + 2] = rad;
        rippleUniform[rIdx * 4 + 3] = str;
        rIdx++;
      }

      // ===== PASS 1：不透明宏伟暗殿建筑 =====
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.useProgram(this.archProg);

      const uA = this.uArch;
      gl.uniformMatrix4fv(uA.uViewProj, false, viewProj);
      gl.uniform3fv(uA.uCamPos, camPos);
      gl.uniform1f(uA.uTime, t);
      gl.uniform1f(uA.uDoorOpen, state.doorOpen);
      gl.uniform3fv(uA.uHeroPos, [state.hero.x, state.hero.y, state.hero.z]);
      gl.uniform1f(uA.uHeroGlow, state.heroGlow);
      gl.uniform3fv(uA.uHeroLightColor, state.heroLightColor || [0.36, 0.42, 0.54]);
      gl.uniform3fv(uA.uDeityPos, [state.deity.x, state.deity.y, state.deity.z]);
      gl.uniform1f(uA.uDeityLight, state.deityLight);
      gl.uniform3fv(uA.uDeityColor, state.deityColor || [1.0, 0.22, 0.54]);
      gl.uniform3fv(uA.uFlashLight, state.flashLight);
      gl.uniform1f(uA.uDomainReveal, state.domainReveal);
      gl.uniform1f(uA.uFogDensity, state.fogDensity);
      gl.uniform1f(uA.uFogFrontZ, state.fogFrontZ);
      gl.uniform1f(uA.uFogPink, state.fogPink);
      gl.uniform4fv(uA.uRipples, rippleUniform);
      const exSh = new Float32Array(12);
      if (state.extraShadows && state.extraShadows.length > 0) {
        for (let i = 0; i < Math.min(3, state.extraShadows.length); i++) {
          const s = state.extraShadows[i];
          exSh[i * 4 + 0] = s[0]; exSh[i * 4 + 1] = s[1]; exSh[i * 4 + 2] = s[2] || 20; exSh[i * 4 + 3] = s[3] || 0.62;
        }
      }
      gl.uniform4fv(uA.uExtraShadows, exSh);
      const cl = state.clashLight || [0, 120, -450, 0];
      gl.uniform4f(uA.uClashLight, cl[0], cl[1], cl[2], cl[3] || 0);
      const cc = state.clashColor || [1.0, 0.72, 0.35];
      gl.uniform3f(uA.uClashColor, cc[0], cc[1], cc[2]);
      const col = state.collapse && state.collapse.active ? state.collapse : null;
      const colPits = new Float32Array(12);
      if (col) {
        gl.uniform4f(
          uA.uCollapseA,
          1.0,
          col.backClipZ === undefined ? -99999.0 : col.backClipZ,
          col.frontClipZ === undefined ? 99999.0 : col.frontClipZ,
          U.clamp(col.voidDark || 0, 0, 1)
        );
        const isl = col.island || [0, 0, 0, 0];
        gl.uniform4f(uA.uCollapseB, isl[0], isl[1], isl[2], isl[3]);
        if (col.pits && col.pits.length > 0) {
          for (let i = 0; i < Math.min(3, col.pits.length); i++) {
            const p = col.pits[i];
            colPits[i * 4 + 0] = p[0]; colPits[i * 4 + 1] = p[1];
            colPits[i * 4 + 2] = p[2]; colPits[i * 4 + 3] = p[3];
          }
        }
        gl.uniform4fv(uA.uCollapsePits, colPits);
        gl.uniform2f(uA.uCollapseCorridor, col.corridorHalfW || 0, col.edgeGlow === undefined ? 0.55 : col.edgeGlow);
      } else {
        gl.uniform4f(uA.uCollapseA, 0, -99999.0, 99999.0, 0);
        gl.uniform4f(uA.uCollapseB, 0, 0, 0, 0);
        gl.uniform4fv(uA.uCollapsePits, colPits);
        gl.uniform2f(uA.uCollapseCorridor, 0, 0);
      }
      gl.uniform1i(uA.uTex, 0);
      gl.activeTexture(gl.TEXTURE0);

      const drawArch = (mesh, texKey, mode, modelMat) => {
        gl.bindTexture(gl.TEXTURE_2D, this.textures[texKey]);
        gl.uniform1i(uA.uMode, mode);
        gl.uniformMatrix4fv(uA.uModel, false, modelMat || ident);
        gl.bindVertexArray(mesh.vao);
        gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
      };

      if (sceneMode === 'forest') {
        drawArch(this.meshOutSky, '_grass', 7, ident);
        drawArch(this.meshOutFloor, '_grass', 9, ident);
        drawArch(this.meshForestTrunks, '_bark', 9, ident);
      } else if (sceneMode === 'snow') {
        drawArch(this.meshOutSky, '_snow', 8, ident);
        drawArch(this.meshOutFloor, '_snow', 10, ident);
        drawArch(this.meshSnowShrine, '_stone', 10, ident);
      } else if (sceneMode === 'kyoto') {
        drawArch(this.meshKyotoShoji, '_shoji', 11, ident);
        drawArch(this.meshKyotoFloor, '_tatami', 12, ident);
        drawArch(this.meshKyotoWood, '_pillar', 12, ident);
      } else if (!col) {
        drawArch(this.meshFloor, '_floor', 0, ident);
        drawArch(this.meshAltar, '_stone', 6, ident);
        drawArch(this.meshPillars, '_pillar', 1, ident);
        drawArch(this.meshShell, '_pillar', 4, ident);
        drawArch(this.meshMoon, '_door', 5, ident);
        if (this.textures.bg_domain_tall) {
          drawArch(this.meshDomain, 'bg_domain_tall', 3, ident);
        }

        const doorAng = state.doorOpen * 1.15;
        const mDoorL = M4.fromTRS(-88, 0, 165, 0, -doorAng, 0, 1, 1, 1);
        const mDoorR = M4.fromTRS(88, 0, 165, 0, doorAng, 0, 1, 1, 1);
        drawArch(this.meshDoorL, '_door', 2, mDoorL);
        drawArch(this.meshDoorR, '_door', 2, mDoorR);
      } else {
        // 第六幕专属：真 3D 崩塌古神殿 + 神庙逃亡悬空长廊 + 动态倾倒红柱/断梁/碎木/落石
        if (!col.hideFloor) drawArch(this.meshFloor, '_floor', 0, ident);
        if (!col.hideAltar) drawArch(this.meshAltar, '_stone', 6, ident);
        if (!col.hideStaticPillars) drawArch(this.meshPillars, '_pillar', 1, ident);
        if (!col.hideShell) drawArch(this.meshShell, '_pillar', 4, ident);
        if (!col.hideMoon) drawArch(this.meshMoon, '_door', 5, ident);
        if (!col.hideDomain && this.textures.bg_domain_tall) {
          drawArch(this.meshDomain, 'bg_domain_tall', 3, ident);
        }

        if (!col.hideDoors) {
          const doorAng = state.doorOpen * 1.15;
          const df = U.clamp(col.doorFall || 0, 0, 1);
          const dropY = -df * df * 460;
          const mDoorL = M4.fromTRS(-88 - df * 36, dropY, 165 + df * 45, df * 1.12, -doorAng, -df * 0.42, 1, 1, 1);
          const mDoorR = M4.fromTRS(88 + df * 36, dropY, 165 + df * 45, df * 1.24, doorAng, df * 0.48, 1, 1, 1);
          drawArch(this.meshDoorL, '_door', 2, mDoorL);
          drawArch(this.meshDoorR, '_door', 2, mDoorR);
        }

        // 动态崩塌单体不受地板黑坑/孤岛裁切，仅保留虚无黑雾权重，确保坠落红柱/木板/巨石完整可见！
        if (col.pieces && col.pieces.length > 0) {
          gl.uniform4f(uA.uCollapseA, 1.0, -99999.0, 99999.0, U.clamp(col.voidDark || 0, 0, 1));
          gl.uniform4f(uA.uCollapseB, 0, 0, 0, 0);
          gl.uniform2f(uA.uCollapseCorridor, 0, 0);
          const zeroPits = new Float32Array(12);
          gl.uniform4fv(uA.uCollapsePits, zeroPits);
          for (let i = 0; i < col.pieces.length; i++) {
            const pc = col.pieces[i];
            const mesh = pc.mesh === 'pillar' ? this.meshUnitPillar
              : (pc.mesh === 'beam' ? this.meshUnitBeam
              : (pc.mesh === 'rock' ? this.meshUnitRock : this.meshUnitPlank));
            const texKey = pc.tex || (pc.mesh === 'rock' ? '_stone' : (pc.mesh === 'plank' ? '_floor' : '_pillar'));
            const mode = pc.mode !== undefined ? pc.mode : (pc.mesh === 'rock' ? 6 : 1);
            const mat = M4.fromTRS(
              pc.x || 0, pc.y || 0, pc.z || 0,
              pc.rx || 0, pc.ry || 0, pc.rz || 0,
              pc.sx || 1, pc.sy || 1, pc.sz || 1
            );
            drawArch(mesh, texKey, mode, mat);
          }
        }
      }

      // ===== PASS 2：3D 像素立牌（支持真实暗影幕渐出）=====
      gl.enable(gl.BLEND);
      gl.useProgram(this.spriteProg);
      const uS = this.uSprite;
      gl.uniformMatrix4fv(uS.uViewProj, false, viewProj);
      gl.uniform3fv(uS.uCamPos, camPos);
      gl.uniform1f(uS.uTime, t);
      gl.uniform1i(uS.uTex, 0);
      gl.uniform1f(uS.uFogDensity, state.fogDensity);
      gl.uniform3fv(uS.uFogColor, state.spriteFogColor || [0.03, 0.015, 0.035]);

      const camRightX = view[0], camRightZ = view[8];
      const sprites = state.sprites.slice();
      sprites.sort((a, b) => {
        const da = (a.x - camPos[0]) ** 2 + (a.y - camPos[1]) ** 2 + (a.z - camPos[2]) ** 2;
        const db = (b.x - camPos[0]) ** 2 + (b.y - camPos[1]) ** 2 + (b.z - camPos[2]) ** 2;
        return db - da;
      });

      gl.bindVertexArray(this.quadVAO);
      for (let i = 0; i < sprites.length; i++) {
        const sp = sprites[i];
        if (!sp || !sp.tex || !this.textures[sp.tex] || sp.alpha <= 0.004) continue;

        if (sp.additive) {
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
          gl.depthMask(false);
        } else {
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          gl.depthMask(sp.writeDepth !== false);
        }

        gl.bindTexture(gl.TEXTURE_2D, this.textures[sp.tex]);
        const ts = this.texSizes[sp.tex] || [64, 64];
        gl.uniform2f(uS.uTexelSize, 1 / ts[0], 1 / ts[1]);
        gl.uniform3f(uS.uPos, sp.x, sp.y, sp.z);
        const sw = sp.w * (sp.scaleX === undefined ? 1.0 : sp.scaleX);
        const sh = sp.h * (sp.scaleY === undefined ? 1.0 : sp.scaleY);
        gl.uniform2f(uS.uSize, sw, sh);

        let rx, rz;
        if (sp.billboard) {
          const rLen = Math.hypot(camRightX, camRightZ) || 1;
          rx = camRightX / rLen;
          rz = camRightZ / rLen;
        } else {
          // B站《MTT NEO》铁律12：四分之三软转向防纸片穿帮！
          // 当相机摆到斜侧视角时，巨神与立体角色自动按 softYaw 朝相机偏转，永不塌成薄纸片！
          let ang = sp.rotY || 0;
          const isDeityTex = typeof sp.tex === 'string' && sp.tex.indexOf('deity') === 0;
          const softYaw = sp.lockYaw ? 0 : (sp.softYaw !== undefined ? sp.softYaw : (isDeityTex ? 0.70 : 0));
          if (softYaw > 0.001) {
            const camYaw = Math.atan2(camPos[0] - sp.x, camPos[2] - sp.z);
            let diff = camYaw - ang;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            ang += U.clamp(diff, -1.25, 1.25) * softYaw;
          }
          rx = Math.cos(ang);
          rz = -Math.sin(ang);
        }
        // 支持脚底轴心旋转倾斜 (rotZ)，用于冲刺前倾、受击后仰、落地缓冲、巨神痉挛！
        let ux = 0, uy = 1, uz = 0;
        let rx3 = rx, ry3 = 0, rz3 = rz;
        if (sp.rotZ && Math.abs(sp.rotZ) > 0.0005) {
          const cz = Math.cos(sp.rotZ), sz = Math.sin(sp.rotZ);
          rx3 = rx * cz; ry3 = sz; rz3 = rz * cz;
          ux = -rx * sz; uy = cz; uz = -rz * sz;
        }
        gl.uniform3f(uS.uRight, rx3, ry3, rz3);
        gl.uniform3f(uS.uUp, ux, uy, uz);

        const uv = sp.uvRect || (sp.flipX ? [1, 0, 0, 1] : [0, 0, 1, 1]);
        gl.uniform4f(uS.uUvRect, uv[0], uv[1], uv[2], uv[3]);
        gl.uniform1f(uS.uSkewX, sp.skewX || 0);
        const tint = sp.tint || [1, 1, 1];
        // 防洗白保护：压制极端 hitFlash 过曝，保住像素暗部轮廓！
        const tr = Math.min(1.52, tint[0]);
        const tg = Math.min(1.48, tint[1]);
        const tb = Math.min(1.50, tint[2]);
        const rc = sp.rimColor || [1.0, 0.34, 0.66];
        const em = sp.emerge || [9999, 100, 0, 0];

        // B站《Asgore / MTT NEO》伪体素浮雕厚度挤出（非叠加态核心角色背后压2层深影切面，斜拍呈现厚重雕像体积感！）
        const thick = (!sp.additive && sp.alpha > 0.65)
          ? (sp.depthThick !== undefined ? sp.depthThick : (typeof sp.tex === 'string' && sp.tex.indexOf('deity_core') === 0 ? 18 : 0))
          : 0;
        if (thick > 0.5) {
          // 沿立牌法线反方向 (-fwd) 压出厚重暗面
          const fwdX = -rz, fwdZ = rx;
          const tTint = sp.thickTint || [0.18, 0.07, 0.14];
          gl.uniform1f(uS.uRimAmt, 0);
          gl.uniform1f(uS.uSilhouette, 0.35);
          gl.uniform1f(uS.uEmissive, 0);
          gl.uniform1f(uS.uEyeReveal, sp.eyeReveal === undefined ? 1.0 : sp.eyeReveal);
          gl.uniform1f(uS.uIgnoreFog, sp.ignoreFog || 0);
          gl.uniform4f(uS.uEmerge, em[0], em[1], em[2], em[3]);
          for (let sl = 2; sl >= 1; sl--) {
            const offD = thick * (sl * 0.52);
            gl.uniform3f(uS.uPos, sp.x - fwdX * offD, sp.y, sp.z - fwdZ * offD);
            gl.uniform4f(uS.uTint, tTint[0], tTint[1], tTint[2], sp.alpha * 0.92);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
          }
          gl.uniform3f(uS.uPos, sp.x, sp.y, sp.z);
        }

        gl.uniform4f(uS.uTint, tr, tg, tb, sp.alpha);
        gl.uniform1f(uS.uRimAmt, sp.rimAmt || 0);
        gl.uniform3f(uS.uRimColor, rc[0], rc[1], rc[2]);
        gl.uniform1f(uS.uSilhouette, sp.silhouette || 0);
        gl.uniform1f(uS.uEmissive, Math.min(1.15, sp.emissive || 0));
        gl.uniform1f(uS.uEyeReveal, sp.eyeReveal === undefined ? 1.0 : sp.eyeReveal);
        gl.uniform1f(uS.uIgnoreFog, sp.ignoreFog || 0);
        gl.uniform4f(uS.uEmerge, em[0], em[1], em[2], em[3]);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      // ===== PASS 3：大尺度 3D 丝滑体积粉雾（支持窘迫浓雾升级 + 天姬以刀排雾 + 最后一刀斩开漫天淫气！） =====
      const volFogPink = state.volFogPink !== undefined ? state.volFogPink : state.fogPink;
      if (volFogPink > 0.005) {
        gl.useProgram(this.fogProg);
        gl.depthMask(false);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.bindVertexArray(this.quadVAO);

        const uF = this.uFog;
        gl.uniformMatrix4fv(uF.uViewProj, false, viewProj);
        gl.uniform1f(uF.uTime, t);
        gl.uniform1f(uF.uFogFrontZ, state.fogFrontZ);
        gl.uniform3fv(uF.uColorA, state.fogColorA || [0.52, 0.12, 0.30]);
        gl.uniform3fv(uF.uColorB, state.fogColorB || [0.92, 0.40, 0.68]);
        gl.uniform3fv(uF.uFlashLight, state.flashLight);
        gl.uniform1f(uF.uDeityLight, state.deityLight);
        gl.uniform1f(uF.uDeityZ, state.deity.z);
        gl.uniform4fv(uF.uFogClear, state.fogClear || [0, 0, 0, 0]);
        gl.uniform4fv(uF.uFogSlash, state.fogSlash || [0, 0, 0, 0]);

        // 贴地水平粉雾毯（3 层，覆满宏伟大厅！）
        const carpetYs = [4.0, 14.0, 28.0];
        for (let i = 0; i < carpetYs.length; i++) {
          gl.uniform1f(uF.uFlat, 1.0);
          gl.uniform3f(uF.uPos, 0, carpetYs[i], -800);
          gl.uniform2f(uF.uSize, 1850, 2200);
          gl.uniform1f(uF.uSeed, 1.7 + i * 4.3);
          gl.uniform1f(uF.uDensity, volFogPink * (0.25 - i * 0.05));
          gl.drawArrays(gl.TRIANGLES, 0, 6);
        }

        // 18 层深渊纵深竖直雾帘（z = -1700 覆盖到 +100，让窘迫浓雾直逼镜头、排雾与斩雾横贯全殿！）
        gl.uniform1f(uF.uFlat, 0.0);
        for (let i = 0; i < 18; i++) {
          const z = -1700 + i * 105;
          const depthRatio = 1.0 - i / 17;
          const h = U.lerp(95, 380, depthRatio * depthRatio) * (0.65 + 0.45 * state.fogHeightScale);
          gl.uniform3f(uF.uPos, 0, 0, z);
          gl.uniform2f(uF.uSize, 1850, h);
          gl.uniform1f(uF.uSeed, 12.4 + i * 2.91);
          gl.uniform1f(uF.uDensity, volFogPink * U.lerp(0.12, 0.21, depthRatio));
          gl.drawArrays(gl.TRIANGLES, 0, 6);
        }
      }

      // ===== PASS 3.5：真 3D 发光能量几何体（仙狐金白封印环 / 宝镜净世光柱 / 青天剑虹 / 贴地冲击波）=====
      if (state.fx3d && state.fx3d.length > 0) {
        gl.useProgram(this.fx3dProg);
        gl.depthMask(false);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        gl.bindVertexArray(this.quadVAO);

        const uX = this.uFx3d;
        gl.uniformMatrix4fv(uX.uViewProj, false, viewProj);
        gl.uniform1f(uX.uTime, t);

        for (let i = 0; i < state.fx3d.length; i++) {
          const fx = state.fx3d[i];
          if (!fx || (fx.alpha !== undefined && fx.alpha <= 0.005)) continue;
          const col = fx.color || [1, 0.9, 0.6];
          const a = fx.alpha === undefined ? 1.0 : fx.alpha;
          gl.uniform4f(uX.uColor, col[0], col[1], col[2], a);
          gl.uniform1f(uX.uParam, fx.param || 0);
          gl.uniform1f(uX.uEmissive, fx.emissive === undefined ? 1.35 : fx.emissive);
          const sw = fx.sweep || [0.0, 1.0];
          gl.uniform2f(uX.uSweep, sw[0], sw[1]);

          if (fx.type === 'ring' || fx.type === 'shock') {
            // 水平或倾斜 3D 圆环（默认水平贴地，支持 tiltX / tiltZ 倾斜箍住巨神！）
            const tx = fx.tiltX || 0;
            const tz = fx.tiltZ || 0;
            const rx = Math.cos(tz), ry = Math.sin(tz), rz = 0;
            const ux = -Math.sin(tz) * Math.sin(tx), uy = Math.cos(tz) * Math.sin(tx), uz = Math.cos(tx);
            gl.uniform1i(uX.uFxType, fx.type === 'ring' ? 0 : 2);
            gl.uniform3f(uX.uPos, fx.x, fx.y, fx.z);
            gl.uniform3f(uX.uRight, rx, ry, rz);
            gl.uniform3f(uX.uUp, ux, uy, uz);
            gl.uniform2f(uX.uSize, fx.radius * 2, fx.radius * 2);
            gl.uniform1f(uX.uCenterY, 0.5);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
          } else if (fx.type === 'beam' || fx.type === 'bolt' || fx.type === 'spear' || fx.type === 'rift' || fx.type === 'cone' || fx.type === 'godray' || fx.type === 'dragonbeam' || fx.type === 'clashbeam' || fx.type === 'telegraph') {
            // 任意两点 p0 -> p1 之间的 3D 体积光柱 / 天雷柱 / 魔血神矛 / 3D空间撕裂刃痕 / 3D命中爆裂气浪锥 / 大教堂圣光柱 / 龙脉灭世巨炮 / 冰火高饱和对波洪流柱 / 空间攻击预兆走廊
            const dx = fx.x1 - fx.x0, dy = fx.y1 - fx.y0, dz = fx.z1 - fx.z0;
            const len = Math.hypot(dx, dy, dz) || 1;
            const dirX = dx / len, dirY = dy / len, dirZ = dz / len;
            const mx = (fx.x0 + fx.x1) * 0.5, my = (fx.y0 + fx.y1) * 0.5, mz = (fx.z0 + fx.z1) * 0.5;
            const vx = camPos[0] - mx, vy = camPos[1] - my, vz = camPos[2] - mz;
            let sx = dirY * vz - dirZ * vy;
            let sy = dirZ * vx - dirX * vz;
            let sz = dirX * vy - dirY * vx;
            const sl = Math.hypot(sx, sy, sz) || 1;
            sx /= sl; sy /= sl; sz /= sl;

            const fType = fx.type === 'bolt' ? 4
              : (fx.type === 'spear' ? 7
              : (fx.type === 'rift' ? 12
              : (fx.type === 'cone' ? 13
              : (fx.type === 'godray' ? 15
              : (fx.type === 'dragonbeam' ? 18
              : (fx.type === 'clashbeam' ? 21
              : (fx.type === 'telegraph' ? 22 : 1)))))));
            if (fx.type === 'spear' || fx.type === 'dragonbeam' || fx.type === 'clashbeam') {
              gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
            } else {
              gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
            }
            gl.uniform1i(uX.uFxType, fType);
            gl.uniform3f(uX.uPos, fx.x0, fx.y0, fx.z0);
            gl.uniform3f(uX.uRight, sx, sy, sz);
            gl.uniform3f(uX.uUp, dirX, dirY, dirZ);
            gl.uniform2f(uX.uSize, fx.width || 30, len);
            gl.uniform1f(uX.uCenterY, 0.0);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
          } else if (fx.type === 'slash') {
            // 水平或任意空间角度的 3D 墨线/双尖锋锐弯月剑虹（支持 inkEdge 粗墨线模式防发白！）
            const useInk = !!fx.inkEdge || fx.blend === 'alpha';
            if (useInk) {
              gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
              gl.uniform1f(uX.uParam, -100.0 + (fx.param || 0) * 0.01);
            }
            const ang = fx.rotY || 0;
            const tilt = fx.tilt || 0;
            const cr = Math.cos(tilt), sr = Math.sin(tilt);
            let rx, ry, rz, ux, uy, uz;
            if (fx.billboard) {
              const rLen = Math.hypot(camRightX, camRightZ) || 1;
              const brx = camRightX / rLen, brz = camRightZ / rLen;
              rx = brx * cr; ry = sr; rz = brz * cr;
              ux = -brx * sr; uy = cr; uz = -brz * sr;
            } else {
              const cy = Math.cos(ang), sy = Math.sin(ang);
              rx = cy * cr; ry = sr; rz = -sy * cr;
              ux = -cy * sr; uy = cr; uz = sy * sr;
            }
            gl.uniform1i(uX.uFxType, 3);
            gl.uniform3f(uX.uPos, fx.x, fx.y, fx.z);
            gl.uniform3f(uX.uRight, rx, ry, rz);
            gl.uniform3f(uX.uUp, ux, uy, uz);
            gl.uniform2f(uX.uSize, fx.w || 260, fx.h || 75);
            gl.uniform1f(uX.uCenterY, 0.5);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
            if (useInk) gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
          } else if (fx.type === 'orb' || fx.type === 'void' || fx.type === 'sun' || fx.type === 'star' || fx.type === 'shards' || fx.type === 'supernova' || fx.type === 'debris' || fx.type === 'impactring') {
            // 真 3D 体积球/黑洞/锯齿太阳神轮/赤金十字爆星/破铠爆碎菱片/红莲焦净超新星/物理碎块/几何冲击场环
            const useAlpha = fx.blend === 'alpha' || fx.type === 'void' || fx.type === 'debris';
            if (useAlpha) gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
            const rLen = Math.hypot(camRightX, camRightZ) || 1;
            const brx = camRightX / rLen, brz = camRightZ / rLen;
            const rad = fx.radius || 80;
            const fType = fx.type === 'void' ? 8
              : (fx.type === 'sun' ? 10
              : (fx.type === 'star' ? 11
              : (fx.type === 'shards' ? 14
              : (fx.type === 'supernova' ? 19
              : (fx.type === 'debris' ? 23
              : (fx.type === 'impactring' ? 24 : 5))))));
            gl.uniform1i(uX.uFxType, fType);
            gl.uniform3f(uX.uPos, fx.x, fx.y, fx.z);
            gl.uniform3f(uX.uRight, brx, 0, brz);
            gl.uniform3f(uX.uUp, 0, 1, 0);
            gl.uniform2f(uX.uSize, rad * 2, rad * 2);
            gl.uniform1f(uX.uCenterY, 0.5);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
            if (useAlpha) gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
          } else if (fx.type === 'pillar') {
            // 真 3D 炽金像素光柱壁障（垂直圆柱体面向相机水平轴，具备空间远近遮挡！）
            const useAlpha = fx.blend === 'alpha';
            if (useAlpha) gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
            const rLen = Math.hypot(camRightX, camRightZ) || 1;
            const brx = camRightX / rLen, brz = camRightZ / rLen;
            gl.uniform1i(uX.uFxType, 9);
            gl.uniform3f(uX.uPos, fx.x, fx.y || 0, fx.z);
            gl.uniform3f(uX.uRight, brx, 0, brz);
            gl.uniform3f(uX.uUp, 0, 1, 0);
            gl.uniform2f(uX.uSize, fx.width || 48, fx.height || 240);
            gl.uniform1f(uX.uCenterY, 0.0);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
            if (useAlpha) gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
          } else if (fx.type === 'wave' || fx.type === 'icewall') {
            // 真 3D 立体怒涛浪墙 / 极寒妖魔冰晶风暴墙
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
            const ang = fx.rotY || 0;
            gl.uniform1i(uX.uFxType, fx.type === 'icewall' ? 20 : 6);
            gl.uniform3f(uX.uPos, fx.x, fx.y, fx.z);
            gl.uniform3f(uX.uRight, Math.cos(ang), 0, -Math.sin(ang));
            gl.uniform3f(uX.uUp, 0, 1, 0);
            gl.uniform2f(uX.uSize, fx.w || 960, fx.h || 420);
            gl.uniform1f(uX.uCenterY, 0.0);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
          } else if (fx.type === 'fshield') {
            // 第四幕：真 3D 弧形炽金受压火焰壁障（支持沿世界法向或面向相机略倾放置！）
            const ang = fx.rotY || 0;
            const tilt = fx.tilt || 0;
            const cr = Math.cos(tilt), sr = Math.sin(tilt);
            const cy = Math.cos(ang), sy = Math.sin(ang);
            gl.uniform1i(uX.uFxType, 16);
            gl.uniform3f(uX.uPos, fx.x, fx.y, fx.z);
            gl.uniform3f(uX.uRight, cy, 0, -sy);
            gl.uniform3f(uX.uUp, sy * sr, cr, cy * sr);
            gl.uniform2f(uX.uSize, fx.w || 220, fx.h || 190);
            gl.uniform1f(uX.uCenterY, 0.5);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
          } else if (fx.type === 'feather') {
            // 第四幕：真 3D 飘舞炽金凤凰尾羽（面向相机且支持任意自转倾角 roll！）
            const rLen = Math.hypot(camRightX, camRightZ) || 1;
            const brx = camRightX / rLen, brz = camRightZ / rLen;
            const rl = fx.roll || 0;
            const cr = Math.cos(rl), sr = Math.sin(rl);
            gl.uniform1i(uX.uFxType, 17);
            gl.uniform3f(uX.uPos, fx.x, fx.y, fx.z);
            gl.uniform3f(uX.uRight, brx * cr, sr, brz * cr);
            gl.uniform3f(uX.uUp, -brx * sr, cr, -brz * sr);
            gl.uniform2f(uX.uSize, fx.w || 18, fx.h || 44);
            gl.uniform1f(uX.uCenterY, 0.5);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
          }
        }

        // ===== PASS 3.6：真 3D 空间动态丝带与螺旋（天然受 Z-Buffer 深度遮挡：前半圈在前发光，后半圈绕到巨神身后被遮挡！） =====
        let ribActive = false;
        for (let i = 0; i < state.fx3d.length; i++) {
          const fx = state.fx3d[i];
          if (!fx || (fx.type !== 'helix' && fx.type !== 'ribbon') || (fx.alpha !== undefined && fx.alpha <= 0.005)) continue;
          if (!ribActive) {
            gl.useProgram(this.ribProg);
            gl.depthMask(false);
            gl.enable(gl.BLEND);
            gl.uniformMatrix4fv(this.uRib.uViewProj, false, viewProj);
            gl.uniform1f(this.uRib.uTime, t);
            gl.bindVertexArray(this.ribVAO);
            ribActive = true;
          }
          let pts = fx.pts;
          if (fx.type === 'helix') {
            const segs = Math.min(220, fx.segs || 96);
            const prog = fx.progress === undefined ? 1.0 : U.clamp(fx.progress, 0.02, 1.0);
            const turns = fx.turns === undefined ? 3.5 : fx.turns;
            const phase = (fx.phase || 0) + (fx.spin || 0) * t;
            const w0 = fx.width || 18;
            const w1 = fx.widthEnd === undefined ? w0 : fx.widthEnd;
            const rzScale = fx.rzScale === undefined ? 1.0 : fx.rzScale;
            pts = [];
            if (fx.x1 !== undefined) {
              // 任意两点 p0 -> p1 轴向螺旋（用于白浊炮螺旋洪流 / 空间电弧）
              const dx = fx.x1 - fx.x0, dy = fx.y1 - fx.y0, dz = fx.z1 - fx.z0;
              const len = Math.hypot(dx, dy, dz) || 1;
              const ax = dx / len, ay = dy / len, az = dz / len;
              // 构造垂直于轴线的正交基 (u, v)
              let upX = 0, upY = 1, upZ = 0;
              if (Math.abs(ay) > 0.92) { upX = 1; upY = 0; upZ = 0; }
              let ux = ay * upZ - az * upY, uy = az * upX - ax * upZ, uz = ax * upY - ay * upX;
              const ul = Math.hypot(ux, uy, uz) || 1;
              ux /= ul; uy /= ul; uz /= ul;
              const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
              for (let k = 0; k <= segs; k++) {
                const s = (k / segs) * prog;
                const ang = phase + s * turns * Math.PI * 2;
                const rad = U.lerp(fx.r0 || 24, fx.r1 === undefined ? (fx.r0 || 24) : fx.r1, s);
                const ca = Math.cos(ang) * rad, sa = Math.sin(ang) * rad;
                const bx = U.lerp(fx.x0, fx.x1, s);
                const by = U.lerp(fx.y0, fx.y1, s);
                const bz = U.lerp(fx.z0, fx.z1, s);
                const hw = U.lerp(w0, w1, s) * 0.5;
                pts.push([bx + ux * ca + vx * sa, by + uy * ca + vy * sa, bz + uz * ca + vz * sa, hw]);
              }
            } else {
              // 竖直 Y 轴空间螺旋（用于白蛇真 3D 环绕巨神 / 翠绿立体龙卷 / 狐火炎龙 / 灵命光流）
              const cx = fx.x || 0, cz = fx.z || 0;
              const y0 = fx.y0 === undefined ? 40 : fx.y0;
              const y1 = fx.y1 === undefined ? 260 : fx.y1;
              const r0 = fx.r0 || 120;
              const r1 = fx.r1 === undefined ? r0 : fx.r1;
              for (let k = 0; k <= segs; k++) {
                const s = (k / segs) * prog;
                const ang = phase + s * turns * Math.PI * 2;
                const rad = U.lerp(r0, r1, s) + (fx.wobble ? Math.sin(s * 14 + t * 5) * fx.wobble : 0);
                const px = cx + Math.cos(ang) * rad;
                const py = U.lerp(y0, y1, s);
                const pz = cz + Math.sin(ang) * rad * rzScale;
                const hw = U.lerp(w0, w1, s) * 0.5;
                pts.push([px, py, pz, hw]);
              }
            }
          }
          if (!pts || pts.length < 2) continue;
          const n = Math.min(pts.length, Math.floor(this.maxRibVerts / 2));
          const buf = this.ribData;
          let off = 0;
          for (let k = 0; k < n; k++) {
            const p = pts[k];
            const pPrev = pts[Math.max(0, k - 1)];
            const pNext = pts[Math.min(n - 1, k + 1)];
            let tx = pNext[0] - pPrev[0], ty = pNext[1] - pPrev[1], tz = pNext[2] - pPrev[2];
            const tl = Math.hypot(tx, ty, tz) || 1;
            tx /= tl; ty /= tl; tz /= tl;
            const vx = camPos[0] - p[0], vy = camPos[1] - p[1], vz = camPos[2] - p[2];
            let sx = ty * vz - tz * vy, sy = tz * vx - tx * vz, sz = tx * vy - ty * vx;
            const sl = Math.hypot(sx, sy, sz) || 1;
            sx /= sl; sy /= sl; sz /= sl;
            const hw = p[3] === undefined ? 10 : p[3];
            const uCoord = k / (n - 1);
            buf[off++] = p[0] - sx * hw; buf[off++] = p[1] - sy * hw; buf[off++] = p[2] - sz * hw; buf[off++] = uCoord; buf[off++] = 0.0;
            buf[off++] = p[0] + sx * hw; buf[off++] = p[1] + sy * hw; buf[off++] = p[2] + sz * hw; buf[off++] = uCoord; buf[off++] = 1.0;
          }
          const col = fx.color || [0.68, 0.92, 1.0];
          const a = fx.alpha === undefined ? 1.0 : fx.alpha;
          gl.blendFunc(gl.SRC_ALPHA, fx.blend === 'alpha' ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE);
          gl.uniform1i(this.uRib.uMode, fx.mode || 0);
          gl.uniform4f(this.uRib.uColor, col[0], col[1], col[2], a);
          gl.uniform1f(this.uRib.uParam, fx.param || 0);
          gl.uniform1f(this.uRib.uEmissive, fx.emissive === undefined ? 1.05 : fx.emissive);
          gl.bindBuffer(gl.ARRAY_BUFFER, this.ribVBO);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf.subarray(0, off));
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, n * 2);
        }
        if (ribActive) gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      }

      // ===== PASS 4：3D 无状态微粒（高空屋梁震落灰尘 + 妖粉浮尘 + 冷蓝微尘 + 第二幕自定义粒子流）=====
      const pCount = this._buildParticles(state);
      if (pCount > 0) {
        gl.useProgram(this.partProg);
        gl.depthMask(false);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        gl.uniformMatrix4fv(this.uPart.uViewProj, false, viewProj);
        gl.uniform1f(this.uPart.uScaleY, this.h * 0.72);
        gl.bindVertexArray(this.partVAO);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.partVBO);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.partData.subarray(0, pCount * 8));
        gl.drawArrays(gl.POINTS, 0, pCount);
      }

      gl.depthMask(true);
      gl.bindVertexArray(null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    _buildParticles(state) {
      const t = state.t;
      const buf = this.partData;
      let idx = 0;
      const pushP = (x, y, z, r, g, b, a, size) => {
        if (idx >= this.maxParticles || a <= 0.01) return;
        const o = idx * 8;
        buf[o] = x; buf[o + 1] = y; buf[o + 2] = z;
        buf[o + 3] = r; buf[o + 4] = g; buf[o + 5] = b; buf[o + 6] = a;
        buf[o + 7] = size;
        idx++;
      };

      const sceneMode = state.sceneMode || 'shrine';

      // A. 入口冷蓝月光微尘（仅暗殿模式）
      if (sceneMode === 'shrine' && state.doorOpen > 0.02) {
        for (let i = 0; i < 48; i++) {
          const sx = (U.hash(i * 7.1 + 1) - 0.5) * 190;
          const sz = 155 - U.hash(i * 11.3 + 2) * 280;
          const sy = ((U.hash(i * 5.7 + 3) * 180 + t * (4 + U.hash(i * 9.1) * 6)) % 190) + 5;
          const driftX = Math.sin(t * 0.8 + i) * 6;
          const a = state.doorOpen * (0.28 + 0.35 * U.hash(i * 13.7));
          pushP(sx + driftX, sy, sz, 0.55, 0.76, 1.0, a, 2.5 + U.hash(i * 3.3) * 2.2);
        }
      }

      // B. 远方巨步震动时从宏伟屋梁高空簌簌落下的灰尘（仅暗殿模式）
      if (sceneMode === 'shrine') for (let b = 0; b < MV.TL.dustBursts.length; b++) {
        const db = MV.TL.dustBursts[b];
        const dt = t - db.t;
        if (dt < 0 || dt > 6.5) continue;
        for (let i = 0; i < db.count; i++) {
          const s = db.seed + i * 1.73;
          const delay = U.hash(s + 0.5) * 0.55;
          const lt = dt - delay;
          if (lt <= 0) continue;
          const x0 = (U.hash(s + 1.1) - 0.5) * 760;
          const y0 = 360 + U.hash(s + 2.3) * 420;
          const z0 = U.lerp(db.zMin, db.zMax, U.hash(s + 3.7));
          const vx = (U.hash(s + 4.9) - 0.5) * 16;
          const gAcc = 38 + U.hash(s + 6.1) * 52;
          const y = y0 - 22 * lt - 0.5 * gAcc * lt * lt;
          if (y < 2) continue;
          const x = x0 + vx * lt + Math.sin(lt * 2.6 + s) * 6;
          const fade = U.smoothstep(0, 0.2, lt) * (1 - U.smoothstep(3.5, 5.8, lt));
          const bright = 0.55 + 0.35 * U.hash(s + 8.2);
          const pr = U.lerp(0.60, 0.90, state.fogPink) * bright;
          const pg = U.lerp(0.55, 0.48, state.fogPink) * bright;
          const pb = U.lerp(0.54, 0.66, state.fogPink) * bright;
          pushP(x, y, z0, pr, pg, pb, fade * 0.68 * db.strength, 2.8 + U.hash(s + 9.4) * 3.0);
        }
      }

      // C. 粉雾妖异漂浮灵子（仅暗殿模式）
      if (sceneMode === 'shrine' && state.fogPink > 0.04) {
        const cnt = Math.floor(170 * U.clamp(state.fogPink + state.deityLight * 0.35, 0, 1.35));
        for (let i = 0; i < cnt; i++) {
          const s = i * 4.37 + 100.1;
          const z = U.lerp(-1450, state.fogFrontZ + 40, U.hash(s + 1.3));
          if (z > state.fogFrontZ + 60) continue;
          const xBase = (U.hash(s + 2.7) - 0.5) * 920;
          const riseSpeed = 9 + U.hash(s + 3.9) * 22;
          const maxH = 180 + state.deityLight * 360;
          const y = ((U.hash(s + 5.1) * maxH + t * riseSpeed) % maxH) + 3;
          const swirlX = Math.sin(t * 0.8 + s) * 18;
          const swirlZ = Math.cos(t * 0.6 + s) * 14;
          const twinkle = 0.42 + 0.58 * Math.sin(t * (2.0 + U.hash(s + 6.3) * 2.8) + s);
          const a = state.fogPink * twinkle * 0.60 * (1 - y / maxH);
          pushP(
            xBase + swirlX,
            y,
            z + swirlZ,
            1.0,
            0.34 + 0.24 * U.hash(s + 7.7),
            0.66 + 0.22 * U.hash(s + 8.1),
            a,
            2.4 + U.hash(s + 9.2) * 3.4
          );
        }
      }

      // D. 外部时间轴注入的自定义无状态 3D 粒子（精力抽离流 / 封印金屑 / 勾玉翡翠螺旋 / 天姬青焰）
      if (state.extraParticles && state.extraParticles.length > 0) {
        for (let i = 0; i < state.extraParticles.length; i++) {
          const p = state.extraParticles[i];
          pushP(p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7]);
        }
      }

      return idx;
    }
  }

  MV.GL3DRenderer = GL3DRenderer;
})();
