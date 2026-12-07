// src/engine.js — 无状态时间轴引擎（Track / Steps / 冲击仓 / 音效与BGM排程 / 统一资源加载器）
(function () {
  const MV = (window.MV = window.MV || {});
  const U = MV.U;

  // 多通道关键帧插值轨道
  class Track {
    constructor(defaults) {
      this.defaults = Object.assign({}, defaults);
      this.keys = [];
      this.sorted = true;
    }
    // 瞬切设定（或初始状态）
    set(t, values) {
      this.keys.push({ t, values: Object.assign({}, values), cut: true, ease: null });
      this.sorted = false;
      return this;
    }
    // 平滑插值到目标时间点
    to(t, values, ease) {
      this.keys.push({
        t,
        values: Object.assign({}, values),
        cut: false,
        ease: ease || U.easeInOutCubic,
      });
      this.sorted = false;
      return this;
    }
    _ensureSorted() {
      if (this.sorted) return;
      this.keys.sort((a, b) => a.t - b.t);
      // 为每个通道构建独立关键帧表，支持部分通道更新
      this.channels = {};
      const allProps = new Set(Object.keys(this.defaults));
      for (const k of this.keys) {
        for (const p of Object.keys(k.values)) allProps.add(p);
      }
      for (const p of allProps) {
        const list = [];
        for (const k of this.keys) {
          if (k.values[p] !== undefined) {
            list.push({ t: k.t, v: k.values[p], cut: k.cut, ease: k.ease });
          }
        }
        // 若某通道在 t=0 未显式设值，自动用 defaults 补齐 t=0，防止后续关键帧倒灌到前期！
        if (list.length > 0 && list[0].t > 0 && this.defaults[p] !== undefined) {
          list.unshift({ t: 0, v: this.defaults[p], cut: true, ease: null });
        }
        this.channels[p] = list;
      }
      this.sorted = true;
    }
    at(t) {
      this._ensureSorted();
      const out = {};
      for (const p of Object.keys(this.channels)) {
        const list = this.channels[p];
        if (list.length === 0) {
          out[p] = this.defaults[p];
          continue;
        }
        if (t <= list[0].t) {
          out[p] = list[0].v;
          continue;
        }
        const last = list[list.length - 1];
        if (t >= last.t) {
          out[p] = last.v;
          continue;
        }
        // 查找包围区间
        let hi = 1;
        while (hi < list.length && list[hi].t < t) hi++;
        const a = list[hi - 1];
        const b = list[hi];
        if (b.cut) {
          out[p] = t >= b.t ? b.v : a.v;
        } else {
          const u = U.invLerp(a.t, b.t, t);
          const e = b.ease ? b.ease(u) : u;
          out[p] = U.lerp(a.v, b.v, e);
        }
      }
      return out;
    }
  }

  // 离散阶跃轨道（用于镜头名、立绘表情切换、状态标识）
  class Steps {
    constructor(defVal) {
      this.defVal = defVal;
      this.items = [];
      this.sorted = true;
    }
    set(t, val) {
      this.items.push({ t, val });
      this.sorted = false;
      return this;
    }
    at(t) {
      if (!this.sorted) {
        this.items.sort((a, b) => a.t - b.t);
        this.sorted = true;
      }
      let cur = this.defVal;
      for (let i = 0; i < this.items.length; i++) {
        if (t >= this.items[i].t) cur = this.items[i].val;
        else break;
      }
      return cur;
    }
  }

  MV.Track = Track;
  MV.Steps = Steps;

  // 全局事件与冲击仓（纯声明式，按 t 累加评估，完全无状态）
  const TL = (MV.TL = {
    duration: 48.0,
    impacts: [],
    ripples: [],
    dustBursts: [],
    heartbeats: [],
    flashes: [],
    sfx: [],
    music: [],
    dialogues: [],
    shots: [],
    clear() {
      this.impacts = [];
      this.ripples = [];
      this.dustBursts = [];
      this.heartbeats = [];
      this.flashes = [];
      this.sfx = [];
      this.music = [];
      this.dialogues = [];
      this.shots = [];
    },
    // 添加定向震屏/冲击帧/色差/闪光
    impact(t, opts) {
      this.impacts.push(
        Object.assign(
          {
            t,
            shake: 0,      // 水平+垂直震幅（世界/屏幕归一化）
            shakeY: 0,     // 额外垂直重震
            freq: 22,      // 震动频率 Hz
            decay: 0.45,   // 指数衰减时间常数
            chroma: 0,     // 色差强度
            flash: 0,      // 闪光强度
            flashColor: [1, 0.92, 0.95],
            invertDur: 0,  // 硬切黑白反相帧持续秒数（如 0.055s ≈ 3帧）
            fovKick: 0,    // 瞬时推镜 FOV 变化（度）
            seed: this.impacts.length * 3.17 + 1.3,
          },
          opts || {}
        )
      );
      return this;
    },
    // 地板潮湿水洼同心波纹（随黑暗深处重物挪动扩散）
    ripple(t, x, z, strength, speed) {
      this.ripples.push({
        t,
        x: x || 0,
        z: z || -520,
        strength: strength || 1.0,
        speed: speed || 240,
      });
      return this;
    },
    // 屋梁灰尘受震坠落波次
    dustBurst(t, zMin, zMax, count, strength) {
      this.dustBursts.push({
        t,
        zMin: zMin === undefined ? -560 : zMin,
        zMax: zMax === undefined ? -40 : zMax,
        count: count || 42,
        strength: strength || 1.0,
        seed: this.dustBursts.length * 17.3 + 5.1,
      });
      return this;
    },
    // 心跳脉冲（配合 heartbeat 音效同步收紧视野暗角与轻微呼吸推拉）
    heartbeat(t, amp) {
      this.heartbeats.push({ t, amp: amp || 1.0 });
      return this;
    },
    // 闪电/雷光/红闪光源脉冲（实时照亮 3D 暗殿与雾中蛇影！）
    flash(t, color, intensity, attack, decay) {
      this.flashes.push({
        t,
        color: color || [1.0, 0.25, 0.42],
        intensity: intensity || 1.0,
        attack: attack === undefined ? 0.03 : attack,
        decay: decay === undefined ? 0.35 : decay,
      });
      return this;
    },
    // 排程音效（浏览器实时播放 + FFmpeg 离线导出共用同一张清单！）
    addSfx(t, key, vol, rate, maxDur) {
      this.sfx.push({
        t,
        key,
        vol: vol === undefined ? 0.85 : vol,
        rate: rate === undefined ? 1.0 : rate,
        maxDur: maxDur || 0,
      });
      return this;
    },
    // 排程 BGM
    addMusic(src, t0, off, dur, vol, fadeIn, fadeOut) {
      this.music.push({
        src,
        t0,
        off: off || 0,
        dur: dur || 30,
        vol: vol === undefined ? 0.8 : vol,
        fadeIn: fadeIn || 1.5,
        fadeOut: fadeOut || 1.5,
      });
      return this;
    },
    // 排程原版和风对话框或底部神语字幕
    addDialogue(t0, t1, opts) {
      this.dialogues.push(
        Object.assign(
          {
            t0,
            t1,
            style: 'box', // 'box' (原版对话框+头像) | 'subtitle' (底部电影神语)
            speaker: '',
            face: null,
            text: '',
            cps: 16, // 打字机每秒字数
          },
          opts || {}
        )
      );
      return this;
    },
    addShot(t0, t1, id, label) {
      this.shots.push({ t0, t1, id, label });
      return this;
    },
    // 评估时间 t 的全部汇总冲击效应
    evalImpacts(t) {
      let sx = 0, sy = 0, chroma = 0, flash = 0, invert = 0, fovKick = 0;
      let fr = 1, fg = 1, fb = 1;
      for (let i = 0; i < this.impacts.length; i++) {
        const im = this.impacts[i];
        const dt = t - im.t;
        if (dt < 0 || dt > im.decay * 7 + im.invertDur + 0.2) continue;
        const env = Math.exp(-dt / Math.max(0.01, im.decay));
        if (im.shake > 0) {
          sx += U.shake1(dt, im.freq, im.seed) * im.shake * env;
          sy += U.shake1(dt, im.freq * 1.13, im.seed + 5.7) * (im.shake + im.shakeY) * env;
        } else if (im.shakeY > 0) {
          sy += U.shake1(dt, im.freq, im.seed + 2.3) * im.shakeY * env;
        }
        chroma += im.chroma * env;
        if (im.flash > 0) {
          const fenv = Math.exp(-dt / Math.max(0.03, im.decay * 0.45));
          const fv = im.flash * fenv;
          if (fv > flash) {
            flash = fv;
            fr = im.flashColor[0];
            fg = im.flashColor[1];
            fb = im.flashColor[2];
          }
        }
        if (im.invertDur > 0 && dt >= 0 && dt <= im.invertDur) {
          invert = 1;
        }
        fovKick += im.fovKick * env;
      }
      return { sx, sy, chroma, flash, flashColor: [fr, fg, fb], invert, fovKick };
    },
    evalHeart(t) {
      let h = 0;
      for (let i = 0; i < this.heartbeats.length; i++) {
        const b = this.heartbeats[i];
        const dt = t - b.t;
        if (dt < 0 || dt > 0.9) continue;
        // 真实双搏心跳（lub-dub）
        const p1 = U.pulse(t, b.t, 0.035, 0.14);
        const p2 = U.pulse(t, b.t + 0.16, 0.03, 0.22) * 0.65;
        h += (p1 + p2) * b.amp;
      }
      return Math.min(1.5, h);
    },
    evalFlashLight(t) {
      let r = 0, g = 0, b = 0;
      for (let i = 0; i < this.flashes.length; i++) {
        const f = this.flashes[i];
        const dt = t - f.t;
        if (dt < 0 || dt > f.attack + f.decay * 6) continue;
        const p = U.pulse(t, f.t, f.attack, f.decay) * f.intensity;
        r += f.color[0] * p;
        g += f.color[1] * p;
        b += f.color[2] * p;
      }
      return [r, g, b];
    },
    shotAt(t) {
      for (let i = 0; i < this.shots.length; i++) {
        const s = this.shots[i];
        if (t >= s.t0 && t < s.t1) return s;
      }
      return this.shots[this.shots.length - 1] || { id: 'M1-00', label: '' };
    },
  });

  // 图像资源预加载器（把 MV_ASSETS.img 全部解码成 HTMLImageElement）
  MV.IMG = {};
  MV.loadAllImages = function () {
    const srcMap = (window.MV_ASSETS && window.MV_ASSETS.img) || {};
    const keys = Object.keys(srcMap);
    return Promise.all(
      keys.map(
        (k) =>
          new Promise((resolve, reject) => {
            const im = new Image();
            im.onload = () => {
              MV.IMG[k] = im;
              resolve();
            };
            im.onerror = (e) => reject(new Error('Image load failed: ' + k));
            im.src = srcMap[k];
          })
      )
    );
  };
})();
