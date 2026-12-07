// src/audio.js — 浏览器实时播放全量音频同步器（支持内嵌 base64 + 全部独立 asset/sfx/*.mp3 自动并行解码 + 防削波压缩母带）
(function () {
  const MV = (window.MV = window.MV || {});

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.compressor = null;
      this.buffers = {};
      this.loadingKeys = new Set();
      this.musicEls = [];
      this.activeNodes = [];
      this.lastTickT = -1;
      this.muted = false;
      this.masterVolume = 0.85;
      this.ready = false;
    }

    async init() {
      this.stopAll();
      this.musicEls = MV.TL.music.map((m) => {
        const el = new Audio(m.src);
        el.preload = 'auto';
        el.muted = this.muted;
        return { cfg: m, el, playing: false };
      });
      this.ready = true;
      if (this.ctx) {
        this._preloadTimelineSfx().catch(() => {});
      }
    }

    async _ensureContext() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -10;
        this.compressor.knee.value = 12;
        this.compressor.ratio.value = 4;
        this.compressor.attack.value = 0.005;
        this.compressor.release.value = 0.08;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : this.masterVolume * 0.72;
        this.compressor.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      if (Object.keys(this.buffers).length === 0 && window.MV_ASSETS && window.MV_ASSETS.sfx) {
        await this._decodeEmbeddedSfx();
      }
      // 后台并行补齐所有位于 asset/sfx/*.mp3 的独立物理声学音效（不阻塞开播）
      this._preloadTimelineSfx().catch(() => {});
    }

    async _decodeEmbeddedSfx() {
      const map = window.MV_ASSETS.sfx;
      const keys = Object.keys(map);
      for (const k of keys) {
        try {
          const uri = map[k];
          const b64 = uri.split(',')[1];
          const bin = atob(b64);
          const arr = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          this.buffers[k] = await this.ctx.decodeAudioData(arr.buffer.slice(0));
        } catch (err) {
          console.warn('Embedded SFX decode skipped:', k, err);
        }
      }
    }

    async _preloadTimelineSfx() {
      if (!this.ctx || !MV.TL || !MV.TL.sfx) return;
      const missing = [];
      const seen = new Set();
      for (const s of MV.TL.sfx) {
        if (!s.key || seen.has(s.key) || this.buffers[s.key] || this.loadingKeys.has(s.key)) continue;
        seen.add(s.key);
        missing.push(s.key);
      }
      if (missing.length === 0) return;

      const CONC = 6;
      let cursor = 0;
      const worker = async () => {
        while (cursor < missing.length) {
          const key = missing[cursor++];
          this.loadingKeys.add(key);
          try {
            const resp = await fetch(`asset/sfx/${encodeURIComponent(key)}.mp3`);
            if (resp.ok) {
              const ab = await resp.arrayBuffer();
              this.buffers[key] = await this.ctx.decodeAudioData(ab);
            }
          } catch (_) {
            // 某些 file:// 协议下受浏览器跨域限制时静默跳过，使用 serve.cjs / http.server 可 100% 加载全部音效
          } finally {
            this.loadingKeys.delete(key);
          }
        }
      };
      const tasks = [];
      for (let i = 0; i < Math.min(CONC, missing.length); i++) tasks.push(worker());
      await Promise.all(tasks);
    }

    async playFrom(t) {
      await this._ensureContext();
      this.stopAll();
      this.lastTickT = t - 0.001;
      this._syncMusic(t, true);
    }

    stopAll() {
      for (const n of this.activeNodes) {
        try { n.stop(); } catch (_) {}
      }
      this.activeNodes = [];
      for (const m of this.musicEls) {
        try { m.el.pause(); } catch (_) {}
        m.playing = false;
      }
    }

    setMuted(flag) {
      this.muted = !!flag;
      for (const m of this.musicEls) m.el.muted = this.muted;
      if (this.masterGain) {
        this.masterGain.gain.value = this.muted ? 0 : this.masterVolume * 0.72;
      }
    }

    setMasterVolume(vol) {
      this.masterVolume = Math.max(0, Math.min(1, vol));
      if (this.masterGain) {
        this.masterGain.gain.value = this.muted ? 0 : this.masterVolume * 0.72;
      }
    }

    tick(t) {
      if (!this.ctx || this.ctx.state !== 'running') return;
      if (this.lastTickT < 0 || t < this.lastTickT || t - this.lastTickT > 0.35) {
        this.lastTickT = t;
        this._syncMusic(t, true);
        return;
      }

      if (!this.muted) {
        const list = MV.TL.sfx;
        for (let i = 0; i < list.length; i++) {
          const s = list[i];
          if (s.t > this.lastTickT && s.t <= t) {
            this._triggerSfx(s);
          }
        }
      }

      this._syncMusic(t, false);
      this.lastTickT = t;
    }

    _triggerSfx(s) {
      const buf = this.buffers[s.key];
      if (!buf || !this.ctx || !this.compressor) return;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = s.rate || 1.0;
      const gain = this.ctx.createGain();
      gain.gain.value = s.vol * 0.85;
      src.connect(gain);
      gain.connect(this.compressor);
      const now = this.ctx.currentTime;
      src.start(now);
      if (s.maxDur && s.maxDur > 0) {
        gain.gain.setValueAtTime(s.vol * 0.85, now + Math.max(0, s.maxDur - 0.15));
        gain.gain.linearRampToValueAtTime(0.0001, now + s.maxDur);
        src.stop(now + s.maxDur + 0.02);
      }
      this.activeNodes.push(src);
      src.onended = () => {
        const idx = this.activeNodes.indexOf(src);
        if (idx >= 0) this.activeNodes.splice(idx, 1);
      };
    }

    _syncMusic(t, forceSeek) {
      for (const m of this.musicEls) {
        const c = m.cfg;
        const tEnd = c.t0 + c.dur;
        if (t >= c.t0 && t < tEnd) {
          const targetPos = c.off + (t - c.t0);
          if (!m.playing || forceSeek || Math.abs(m.el.currentTime - targetPos) > 0.35) {
            try { m.el.currentTime = targetPos; } catch (_) {}
          }
          let v = c.vol * 0.65 * this.masterVolume;
          if (c.fadeIn > 0 && t - c.t0 < c.fadeIn) {
            v *= (t - c.t0) / c.fadeIn;
          }
          if (c.fadeOut > 0 && tEnd - t < c.fadeOut) {
            v *= Math.max(0, (tEnd - t) / c.fadeOut);
          }
          m.el.volume = this.muted ? 0 : Math.max(0, Math.min(1, v));
          if (!m.playing) {
            m.el.play().catch(() => {});
            m.playing = true;
          }
        } else if (m.playing) {
          m.el.pause();
          m.playing = false;
        }
      }
    }
  }

  MV.AudioEngine = AudioEngine;
})();
