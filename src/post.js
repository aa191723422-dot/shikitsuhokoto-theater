// src/post.js — 1080p 电影级后期合成管线（克制自发光 Bloom / 径向色差 / 反相冲击帧 / 心跳暗角 / 胶片颗粒 / 2.35遮幅）
(function () {
  const MV = (window.MV = window.MV || {});

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      throw new Error('Post shader error: ' + gl.getShaderInfoLog(sh));
    }
    return sh;
  }

  function createProgram(gl, vsSrc, fsSrc) {
    const p = gl.createProgram();
    gl.attachShader(p, compileShader(gl, gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(p, compileShader(gl, gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error('Post program link error: ' + gl.getProgramInfoLog(p));
    }
    return p;
  }

  const FULL_VS = `#version 300 es
  out vec2 vUv;
  void main() {
    // 经典全屏大三角形（零 VBO 顶点开销）
    vec2 p = vec2((gl_VertexID & 1) << 2, (gl_VertexID & 2) << 1) - 1.0;
    vUv = p * 0.5 + 0.5;
    gl_Position = vec4(p, 0.0, 1.0);
  }`;

  // 分离式高斯模糊着色器（用于克制发光 Bloom）
  const BLUR_FS = `#version 300 es
  precision highp float;
  in vec2 vUv;
  uniform sampler2D uTex;
  uniform vec2 uDir; // (1/w, 0) 或 (0, 1/h)
  out vec4 outColor;

  void main() {
    const float w[5] = float[5](0.227027, 0.1945946, 0.1216216, 0.054054, 0.016216);
    vec3 sum = texture(uTex, vUv).rgb * w[0];
    for (int i = 1; i < 5; i++) {
      vec2 off = uDir * float(i) * 1.65;
      sum += texture(uTex, vUv + off).rgb * w[i];
      sum += texture(uTex, vUv - off).rgb * w[i];
    }
    outColor = vec4(sum, 1.0);
  }`;

  // 最终 1080p 电影级合成着色器
  const COMP_FS = `#version 300 es
  precision highp float;
  in vec2 vUv;

  uniform sampler2D uScene;
  uniform sampler2D uBloom;
  uniform float uTime;
  uniform float uBloomAmt;
  uniform float uChroma;
  uniform float uFlash;
  uniform vec3 uFlashColor;
  uniform float uInvert;
  uniform vec3 uInvertTint;
  uniform float uVignette;
  uniform float uHeartPulse;
  uniform float uLetterbox; // 上下电影黑边比例（0 ~ 0.13）
  uniform float uFade;      // 黑场淡入淡出（0=全黑, 1=正常）
  uniform float uExposure;
  uniform float uDesat;     // 绝望冷色调微去饱和
  uniform float uKeepGold;  // 第四幕局部留色：在灰白绝望中保留金乌炽金/绯红残焰 (0..1)
  // 瞬发爆斩空间错位切裂: (切割线角度rad, 错位距离UV, 切缝辉光强度, 中心Y偏移)
  uniform vec4 uSplitCut;
  uniform vec3 uSplitColor;
  // 极速瞬发冲刺径向聚焦模糊 (0..1)
  uniform float uRadialZoom;
  // B站大师级运镜新增：相机角速度定向甩镜运动模糊 (vx, vy)
  uniform vec2 uWhipBlur;
  // B站大师级打击新增：剪影冲击帧 + 染色同心冲击场 (silAmt, fieldAmt, ringPhase, 保留)
  uniform vec4 uImpactFx;
  uniform vec3 uImpactCol;

  out vec4 outColor;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  // 柔和电影 ACES 色调映射（高光克制不溢出，暗部沉稳通透）
  vec3 acesFilm(vec3 x) {
    const float a = 2.51;
    const float b = 0.03;
    const float c = 2.43;
    const float d = 0.59;
    const float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  void main() {
    // 电影 2.35:1 上下遮幅黑边
    if (vUv.y < uLetterbox || vUv.y > (1.0 - uLetterbox)) {
      outColor = vec4(0.0, 0.0, 0.0, 1.0);
      return;
    }

    vec2 centered = vUv - 0.5;
    float r2 = dot(centered, centered);

    // 轻微心跳呼吸畸变 + 空间错位切裂（天地一闪 / 拔刀紫电 / 焰剑终结斩！）
    vec2 uv = vUv;
    if (uHeartPulse > 0.01) {
      uv = 0.5 + centered * (1.0 - uHeartPulse * 0.014);
    }

    float splitSeam = 0.0;
    float splitRim = 0.0;
    if (uSplitCut.y > 0.0004 || uSplitCut.z > 0.004) {
      float ang = uSplitCut.x;
      vec2 tang = vec2(cos(ang), sin(ang));
      vec2 norm = vec2(-tang.y, tang.x);
      // 校正 16:9 宽高比使斜角视觉精准
      vec2 rel = vec2(centered.x * 1.7778, centered.y - uSplitCut.w);
      float sd = dot(rel, norm);
      float side = sd >= 0.0 ? 1.0 : -1.0;
      uv += vec2(tang.x / 1.7778, tang.y) * (side * uSplitCut.y);
      float ad = abs(sd);
      splitSeam = exp(-ad * ad * 42000.0) * uSplitCut.z;
      splitRim = exp(-ad * ad * 2400.0) * uSplitCut.z * 0.65;
    }

    vec3 col;
    float whipLen = length(uWhipBlur);
    if (whipLen > 0.0012) {
      // 定向甩镜运动模糊（H.whip：沿相机瞬时角速度方向 5 点采样，凌厉不糊静帧！）
      vec3 acc = vec3(0.0);
      vec2 wdir = uWhipBlur * min(0.045, whipLen) / max(0.0001, whipLen);
      for (int i = -2; i <= 2; i++) {
        vec2 suv = clamp(uv + wdir * (float(i) * 0.5), 0.0, 1.0);
        acc += texture(uScene, suv).rgb;
      }
      col = acc * 0.2;
      if (uChroma > 0.0005) {
        vec2 shift = centered * uChroma * (0.6 + r2 * 2.4);
        col.r = mix(col.r, texture(uScene, clamp(uv + shift, 0.0, 1.0)).r, 0.72);
        col.b = mix(col.b, texture(uScene, clamp(uv - shift, 0.0, 1.0)).b, 0.72);
      }
    } else if (uRadialZoom > 0.004) {
      // 极速径向速度模糊（中心保持绝对锐利，边缘产生推背吸睛速度流！）
      vec3 acc = vec3(0.0);
      float rAmt = uRadialZoom * (0.018 + r2 * 0.14);
      vec2 dir = centered * rAmt;
      for (int i = 0; i < 6; i++) {
        float f = float(i) / 5.0;
        vec2 suv = clamp(uv - dir * f, 0.0, 1.0);
        acc += texture(uScene, suv).rgb;
      }
      col = acc / 6.0;
      if (uChroma > 0.0005) {
        vec2 shift = centered * uChroma * (0.6 + r2 * 2.4);
        col.r = mix(col.r, texture(uScene, clamp(uv + shift, 0.0, 1.0)).r, 0.72);
        col.b = mix(col.b, texture(uScene, clamp(uv - shift, 0.0, 1.0)).b, 0.72);
      }
    } else if (uChroma > 0.0005) {
      vec2 shift = centered * uChroma * (0.6 + r2 * 2.4);
      col.r = texture(uScene, clamp(uv + shift, 0.0, 1.0)).r;
      col.g = texture(uScene, clamp(uv, 0.0, 1.0)).g;
      col.b = texture(uScene, clamp(uv - shift, 0.0, 1.0)).b;
    } else {
      col = texture(uScene, clamp(uv, 0.0, 1.0)).rgb;
    }

    // 叠加高阈值克制自发光 Bloom（防过曝洗白发灰：扣低底噪 + 软顶上限，彻底保住暗殿深邃与像素轮廓锐度！）
    vec3 rawBloom = texture(uBloom, clamp(uv, 0.0, 1.0)).rgb;
    float bPeak = max(max(rawBloom.r, rawBloom.g), rawBloom.b);
    float bKnee = smoothstep(0.10, 0.42, bPeak);
    vec3 cleanBloom = max(rawBloom - vec3(0.06), vec3(0.0)) * bKnee;
    vec3 bloomAdd = cleanBloom * (uBloomAmt * 0.68);
    // 软上限避免多特效叠加把巨神/主角洗成灰白糊团
    bloomAdd = bloomAdd / (vec3(1.0) + bloomAdd * 0.85);
    col += bloomAdd;

    // 空间切割炽白刀缝与主色电离裂痕！
    if (splitSeam > 0.002 || splitRim > 0.002) {
      col += uSplitColor * splitRim * 1.45 + vec3(1.0, 0.99, 1.0) * splitSeam * 2.1;
    }

    // 曝光与电影色调映射 + 暗部微锚定防发灰
    col *= uExposure;
    col = acesFilm(col);
    col = pow(max(col, vec3(0.0)), vec3(1.04));

    // B站《Asgore》染色冲击场 (Special Zoom：四周暗场主色压暗 + 极锐放射集中速度线，绝不画粗厚白框遮挡主体！)
    if (uImpactFx.y > 0.005) {
      float fAmt = clamp(uImpactFx.y, 0.0, 1.0);
      float ph = uImpactFx.z;
      vec2 cp = vec2(centered.x * 1.7778, centered.y);
      float dist = length(cp);
      float ang = atan(cp.y, cp.x);
      // 外围压暗染色聚焦中央主体
      float outerMask = smoothstep(0.32, 0.92, dist);
      col = mix(col, col * (0.28 + 0.72 * uImpactCol) + uImpactCol * 0.06, fAmt * outerMask * 0.78);
      // 极锋利动漫画集中冲击放射线（严格避开中心主体区 dist > 0.36）
      float rays = pow(max(0.0, sin(ang * 28.0 + ph * 3.5) * sin(ang * 13.0 - ph * 2.1)), 6.0);
      float rayMask = smoothstep(0.36, 0.88, dist);
      col += uImpactCol * rays * rayMask * fAmt * 0.62;
    }

    // 轻微暗部紫蓝压调 + 绝望感去饱和（支持第四幕局部留色：灰白世界里唯金乌炽焰灼灼燃烧！）
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    float goldKeep = 0.0;
    if (uKeepGold > 0.005) {
      float warmSpan = (col.r - col.b) * 1.45 + (col.g - col.b) * 0.75;
      float notPink = smoothstep(0.03, 0.24, col.g - col.b * 0.86);
      goldKeep = smoothstep(0.14, 0.42, warmSpan) * smoothstep(0.14, 0.34, col.r) * notPink * uKeepGold;
    }
    float effDesat = uDesat * (1.0 - goldKeep * 0.96);
    col = mix(col, vec3(luma) * vec3(0.95, 0.92, 1.04), effDesat);
    if (goldKeep > 0.01) {
      col += vec3(0.16, 0.09, 0.01) * goldKeep * clamp(uDesat, 0.0, 1.0);
    }

    // 压迫感暗角 + 心跳暗红边缘收缩脉冲！
    float vig = smoothstep(0.18, 0.92, r2 * (2.2 + uVignette * 1.45 + uHeartPulse * 0.9));
    vec3 vigTint = mix(vec3(0.0), vec3(0.16, 0.015, 0.055), uHeartPulse * 0.7);
    col = mix(col, vigTint, clamp(vig * (0.55 + uVignette * 0.45), 0.0, 0.95));

    // 冲击闪光
    if (uFlash > 0.001) {
      col = mix(col, uFlashColor, clamp(uFlash, 0.0, 0.92));
    }

    // B站《Asgore》剪影冲击帧（亮浅色主调画布 + 锐利纯黑剪影 + 保留刀光炽烈亮斑，电影感碾压生硬反相！）
    if (uImpactFx.x > 0.5) {
      float sLuma = dot(col, vec3(0.299, 0.587, 0.114));
      float isDarkSil = smoothstep(0.12, 0.36, sLuma);
      float isHotBlade = smoothstep(0.76, 0.94, sLuma);
      vec3 paperField = mix(vec3(0.90, 0.94, 0.98), uImpactCol, 0.38);
      vec3 silCol = mix(paperField, vec3(0.03, 0.02, 0.045), isDarkSil);
      col = mix(silCol, mix(uImpactCol, vec3(1.0), 0.55), isHotBlade);
    } else if (uInvert > 0.5) {
      // 硬切黑白/红黑反相冲击帧（巨神全貌震击 & 血矛惨烈贯穿瞬间！）
      float invL = dot(col, vec3(0.299, 0.587, 0.114));
      col = vec3(1.0 - smoothstep(0.06, 0.72, invL));
      col *= uInvertTint;
    }

    // 极细腻确定性暗部胶片颗粒（防止 8-bit 暗部色带）
    float grain = (hash12(gl_FragCoord.xy + fract(uTime * 23.7) * 97.0) - 0.5) * 0.024;
    col = clamp(col + grain, 0.0, 1.0);

    // 黑场淡入淡出
    col *= uFade;
    outColor = vec4(col, 1.0);
  }`;

  class PostProcessor {
    constructor(gl, bloomW, bloomH) {
      this.gl = gl;
      this.bw = bloomW;
      this.bh = bloomH;

      this.blurProg = createProgram(gl, FULL_VS, BLUR_FS);
      this.compProg = createProgram(gl, FULL_VS, COMP_FS);
      this.emptyVAO = gl.createVertexArray();

      this.uBlur = {
        uTex: gl.getUniformLocation(this.blurProg, 'uTex'),
        uDir: gl.getUniformLocation(this.blurProg, 'uDir'),
      };

      this.uComp = {};
      for (const n of [
        'uScene', 'uBloom', 'uTime', 'uBloomAmt', 'uChroma', 'uFlash',
        'uFlashColor', 'uInvert', 'uInvertTint', 'uVignette', 'uHeartPulse', 'uLetterbox',
        'uFade', 'uExposure', 'uDesat', 'uKeepGold', 'uSplitCut', 'uSplitColor', 'uRadialZoom',
        'uWhipBlur', 'uImpactFx', 'uImpactCol',
      ]) {
        this.uComp[n] = gl.getUniformLocation(this.compProg, n);
      }

      this._initPingPong();
    }

    _initPingPong() {
      const gl = this.gl;
      this.ppFBO = [];
      this.ppTex = [];
      for (let i = 0; i < 2; i++) {
        const fbo = gl.createFramebuffer();
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, this.bw, this.bh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        this.ppFBO.push(fbo);
        this.ppTex.push(tex);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    render(sceneTex, emissiveTex, outW, outH, opts) {
      const gl = this.gl;
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.bindVertexArray(this.emptyVAO);

      // 2 轮 Ping-Pong 高斯模糊生成柔和克制 Bloom
      gl.useProgram(this.blurProg);
      gl.viewport(0, 0, this.bw, this.bh);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(this.uBlur.uTex, 0);

      let srcTex = emissiveTex;
      for (let pass = 0; pass < 2; pass++) {
        // 水平模糊 -> pp[0]
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.ppFBO[0]);
        gl.bindTexture(gl.TEXTURE_2D, srcTex);
        gl.uniform2f(this.uBlur.uDir, 1.0 / this.bw, 0.0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        // 垂直模糊 -> pp[1]
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.ppFBO[1]);
        gl.bindTexture(gl.TEXTURE_2D, this.ppTex[0]);
        gl.uniform2f(this.uBlur.uDir, 0.0, 1.0 / this.bh);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        srcTex = this.ppTex[1];
      }

      // 最终输出至主画布
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, outW, outH);
      gl.useProgram(this.compProg);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, sceneTex);
      gl.uniform1i(this.uComp.uScene, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.ppTex[1]);
      gl.uniform1i(this.uComp.uBloom, 1);

      gl.uniform1f(this.uComp.uTime, opts.t || 0);
      gl.uniform1f(this.uComp.uBloomAmt, opts.bloomAmt === undefined ? 0.95 : opts.bloomAmt);
      gl.uniform1f(this.uComp.uChroma, opts.chroma || 0);
      gl.uniform1f(this.uComp.uFlash, opts.flash || 0);
      const fc = opts.flashColor || [1, 0.92, 0.95];
      gl.uniform3f(this.uComp.uFlashColor, fc[0], fc[1], fc[2]);
      gl.uniform1f(this.uComp.uInvert, opts.invert || 0);
      const it = opts.invertTint || [1.0, 0.88, 0.93];
      gl.uniform3f(this.uComp.uInvertTint, it[0], it[1], it[2]);
      gl.uniform1f(this.uComp.uVignette, opts.vignette === undefined ? 0.5 : opts.vignette);
      gl.uniform1f(this.uComp.uHeartPulse, opts.heartPulse || 0);
      gl.uniform1f(this.uComp.uLetterbox, opts.letterbox === undefined ? 0.0 : opts.letterbox);
      gl.uniform1f(this.uComp.uFade, opts.fade === undefined ? 1.0 : opts.fade);
      gl.uniform1f(this.uComp.uExposure, opts.exposure === undefined ? 1.15 : opts.exposure);
      gl.uniform1f(this.uComp.uDesat, opts.desat || 0);
      gl.uniform1f(this.uComp.uKeepGold, opts.keepGold || 0);
      const sc = opts.splitCut || [0, 0, 0, 0];
      gl.uniform4f(this.uComp.uSplitCut, sc[0], sc[1], sc[2], sc[3] || 0);
      const scl = opts.splitColor || [0.55, 0.94, 1.0];
      gl.uniform3f(this.uComp.uSplitColor, scl[0], scl[1], scl[2]);
      gl.uniform1f(this.uComp.uRadialZoom, opts.radialZoom || 0);
      const wb = opts.whipBlur || [0, 0];
      gl.uniform2f(this.uComp.uWhipBlur, wb[0], wb[1]);
      const ifx = opts.impactFx || [0, 0, 0, 0];
      gl.uniform4f(this.uComp.uImpactFx, ifx[0], ifx[1], ifx[2], ifx[3] || 0);
      const icol = opts.impactCol || [0.45, 0.94, 1.0];
      gl.uniform3f(this.uComp.uImpactCol, icol[0], icol[1], icol[2]);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
    }
  }

  MV.PostProcessor = PostProcessor;
})();
