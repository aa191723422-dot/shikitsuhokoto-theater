// src/overlay.js — 1080p 2D 电影 HUD 与双线插叙舞台层（支持第一幕 + 第二幕全部特效、回想闪回、双线切场、神器重铸与战斗 UI 砸落）
(function () {
  const MV = (window.MV = window.MV || {});
  const U = MV.U;

  function drawNineSlice(ctx, img, x, y, w, h, border, dstBorder) {
    if (!img) return;
    const sw = img.width, sh = img.height;
    const b = border || Math.floor(Math.min(sw, sh) / 3);
    const db = dstBorder || b;
    const cw = sw - b * 2, ch = sh - b * 2;
    const dw = w - db * 2, dh = h - db * 2;

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0, b, b, x, y, db, db);
    ctx.drawImage(img, sw - b, 0, b, b, x + w - db, y, db, db);
    ctx.drawImage(img, 0, sh - b, b, b, x, y + h - db, db, db);
    ctx.drawImage(img, sw - b, sh - b, b, b, x + w - db, y + h - db, db, db);
    ctx.drawImage(img, b, 0, cw, b, x + db, y, dw, db);
    ctx.drawImage(img, b, sh - b, cw, b, x + db, y + h - db, dw, db);
    ctx.drawImage(img, 0, b, b, ch, x, y + db, db, dh);
    ctx.drawImage(img, sw - b, b, b, ch, x + w - db, y + db, db, dh);
    ctx.drawImage(img, b, b, cw, ch, x + db, y + db, dw, dh);
  }

  class OverlayRenderer {
    constructor(canvas2d) {
      this.canvas = canvas2d;
      this.ctx = canvas2d.getContext('2d');
    }

    render(state, debugHUD) {
      const ctx = this.ctx;
      const W = this.canvas.width;
      const H = this.canvas.height;
      const t = state.t;

      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.scale(W / 1920, H / 1080);

      const lb = state.letterbox === undefined ? 0.0 : state.letterbox;

      // 0. 第二幕：全屏双线切场舞台（外界月下秘绿之森 / 加雷兹雪峰回忆，严格裁剪在电影遮幅黑边之内！）
      if (state.cutScene && state.cutScene.alpha > 0.005) {
        this._drawCutScene(ctx, t, state.cutScene, lb);
      }

      // 0.5. 第二幕：电影感回忆闪回与同伴走马灯叠画
      if (state.flashback && state.flashback.alpha > 0.005) {
        this._drawFlashback(ctx, t, state.flashback, lb);
      }

      // 0.7. 真 3D 回忆滤镜柔边 & 地点标牌（用于 3D 大灵树/雪峰/京都和室实时演出的记忆氛围区分！）
      if (state.memoryFrame && state.memoryFrame.alpha > 0.005) {
        this._drawMemoryFrame(ctx, state.memoryFrame, lb);
      }
      if (state.sceneTag && state.sceneTag.alpha > 0.005) {
        this._drawSceneLocationTag(ctx, state.sceneTag.zh, state.sceneTag.en || '', state.sceneTag.accent || '#b6dcff', state.sceneTag.alpha);
      }
      if (state.dramaCutin && state.dramaCutin.alpha > 0.005) {
        this._drawDramaCutin(ctx, t, state.dramaCutin, lb);
      }

      // 0.85. 第三幕：美铃第一人称沉浸战斗前景层（Hero POV）
      if (state.heroPov && state.heroPov.alpha > 0.005) {
        this._drawHeroPov(ctx, t, state.heroPov, lb);
      }

      // 0.86. 第三幕 V12.0：巨神第一人称俯视压迫前景层（Boss POV：暗红蛇影+血瞳边缘威压）
      if (state.bossPov && state.bossPov.alpha > 0.005) {
        this._drawBossPov(ctx, t, state.bossPov, lb);
      }

      // 0.87. 第三幕 V12.0：电影级血腥暗红滤镜与溅血暗角层（绝命多重连击 & 第一人称击飞！）
      if (state.bloodFilter && state.bloodFilter.alpha > 0.005) {
        this._drawBloodFilter(ctx, t, state.bloodFilter, lb);
      }

      // 0.88. 第三幕 V5.0 原版神级大招全屏层（拔刀紫电上下黑白对切+水平紫电一闪 / 破邪日轮全屏炽橙神光孔！）
      if (state.iaidoFlash && state.iaidoFlash.alpha > 0.005) {
        this._drawIaidoFlash(ctx, t, state.iaidoFlash, lb);
      }
      if (state.solarBurst && state.solarBurst.alpha > 0.005) {
        this._drawSolarBurst(ctx, t, state.solarBurst, lb);
      }
      if (state.dawnWash && state.dawnWash.alpha > 0.005) {
        this._drawDawnWash(ctx, t, state.dawnWash, lb);
      }
      if (state.shidenReturn && state.shidenReturn.alpha > 0.005) {
        this._drawShidenReturn(ctx, t, state.shidenReturn, lb);
      }
      if (state.endingCard && state.endingCard.alpha > 0.005) {
        this._drawEndingCard(ctx, t, state.endingCard, lb);
      }

      // B站大师级电影门禁：硬黑白反相/剪影冲击帧期间自动隐去彩色 UI 框与招式条，杜绝彩色血条穿透黑白冲击帧出戏！
      const isHardImpact = !!(
        state.post &&
        ((state.post.invert || 0) > 0.5 || (state.post.impactFx && state.post.impactFx[0] > 0.5))
      );

      // 0.9. 遵照导演规范：全片不显示浮动伤害数值（保持纯电影视觉沉浸！）
      // (floatTexts disabled)

      // 0.95. 第三幕/第五幕：招式古卷名横幅
      if (!isHardImpact && state.skillBanner && state.skillBanner.alpha > 0.005) {
        this._drawSkillBanner(ctx, t, state.skillBanner, lb);
      }

      // 1. 第一幕 M1-06 高空俯视前景暗影框
      if (state.topShadowFrame > 0.01) {
        this._drawTopDeityFrame(ctx, t, state.topShadowFrame);
      }

      // 2. 序幕和风章题（兼容 Act 1 / Act 2）
      if (state.actTitleAlpha > 0.01) {
        this._drawActTitle(ctx, t, state.actTitleAlpha, state.actTitle);
      }

      // 2.2 第一幕电影级开场演职员与工具表（优雅融入暗殿慢镜开场，严格避开居中人物、右侧刀鞘特写与底部对话框！）
      if (!isHardImpact && state.openingCredits) {
        this._drawOpeningCredits(ctx, t, state.openingCredits);
      }

      // 3. M1-02 赤姬刀鞘震颤特写插入窗（兼容第一幕）
      if (state.swordCutin && state.swordCutin.alpha > 0.01) {
        this._drawSwordCutin(ctx, t, state.swordCutin);
      }

      // 3.5. 第二幕多功能神器特写窗（明翠勾玉 / 万写宝镜 / 神刀天姬重铸）
      if (state.artifactCutin && state.artifactCutin.alpha > 0.01) {
        this._drawArtifactCutin(ctx, t, state.artifactCutin);
      }

      // 4. M1-05 巨神 BOSS 铭牌砸落
      if (state.bossPlate && state.bossPlate.alpha > 0.01) {
        this._drawBossPlate(ctx, t, state.bossPlate);
      }

      // 4.5. 电影化原版战斗 UI（硬冲击帧或 cinemaHide 时自动洁净退让，保留剧场纯净度！）
      if (!isHardImpact && state.battleUI && state.battleUI.alpha > 0.01 && !state.battleUI.cinemaHide) {
        this._drawBattleUI(ctx, t, state.battleUI, lb);
      }

      // 5. 原版和风对话框 & 底部神语字幕（硬冲击帧时暂停字幕，防止遮挡 1–2 帧纯黑剪影视觉冲击！）
      if (!isHardImpact) {
        this._drawDialogues(ctx, t, lb);
      }

      // 5.2 电影级回想与双线切场柔光慢溶罩（严格在上下电影黑边内部，丝滑柔雾过渡绝不刺眼硬切！）
      if (state.softDissolve && state.softDissolve.alpha > 0.004) {
        const sd = state.softDissolve;
        const bh = Math.ceil(1080 * lb);
        const a = U.clamp(sd.alpha, 0, 1);
        const c = sd.color || [246, 240, 224];
        ctx.save();
        // 中心向四周柔和弥漫的电影薄雾慢溶
        const rg = ctx.createRadialGradient(960, 540, 120, 960, 540, 1180);
        rg.addColorStop(0.0, `rgba(${c[0]},${c[1]},${c[2]},${(a * 0.96).toFixed(3)})`);
        rg.addColorStop(0.65, `rgba(${c[0]},${c[1]},${c[2]},${(a * 0.90).toFixed(3)})`);
        rg.addColorStop(1.0, `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`);
        ctx.fillStyle = rg;
        ctx.fillRect(0, bh, 1920, 1080 - bh * 2);
        ctx.restore();
      }

      // 5.5 强制重绘上下电影黑边保护线（防止任何 2D 舞台溢出黑边）
      if (lb > 0.001) {
        const bh = Math.ceil(1080 * lb);
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, 1920, bh);
        ctx.fillRect(0, 1080 - bh, 1920, bh);
      }

      // 6. 调试 HUD
      if (debugHUD) {
        this._drawDebugHUD(ctx, state);
      }

      ctx.restore();
    }

    // ===================== 第二幕专属：双线交叉剪辑电影舞台 =====================
    _drawCutScene(ctx, t, cs, lb) {
      const bh = Math.floor(1080 * lb);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, bh, 1920, 1080 - bh * 2);
      ctx.clip();
      ctx.globalAlpha = cs.alpha;

      if (cs.type === 'nariha_forest') {
        // === M2-03 外界 · 秘绿之森 · 月下大灵树前（白毛九尾仙狐·业叶冷峻揭秘！）===
        const bg = MV.IMG.flashback_2;
        ctx.fillStyle = '#060c18';
        ctx.fillRect(0, bh, 1920, 1080 - bh * 2);

        if (bg) {
          // 缓慢推镜放大原版大灵树场景并转为静谧深蓝月夜色调
          const z = 1.08 + cs.progress * 0.14;
          const dw = 1920 * z;
          const dh = (1920 * (bg.height / bg.width)) * z;
          const dx = (1920 - dw) * 0.5 - cs.progress * 45;
          const dy = (1080 - dh) * 0.5 + 30;
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.filter = 'brightness(0.44) saturate(0.55) hue-rotate(125deg) contrast(1.18)';
          ctx.drawImage(bg, dx, dy, dw, dh);
          ctx.restore();
        }

        // 冷月银蓝大气顶光与深邃压边渐变
        const moonGrad = ctx.createRadialGradient(1320, 160, 40, 1320, 260, 980);
        moonGrad.addColorStop(0, 'rgba(165, 212, 255, 0.34)');
        moonGrad.addColorStop(0.45, 'rgba(55, 92, 148, 0.16)');
        moonGrad.addColorStop(1, 'rgba(4, 8, 20, 0.82)');
        ctx.fillStyle = moonGrad;
        ctx.fillRect(0, bh, 1920, 1080 - bh * 2);

        // 飘舞的冷银/翠青森林萤火虫
        for (let i = 0; i < 46; i++) {
          const s = i * 7.31 + 3.1;
          const fx = ((U.hash(s) * 1920 + t * (16 + U.hash(s + 1) * 22)) % 1980) - 30;
          const fy = bh + 40 + ((U.hash(s + 2) * 820 - t * (12 + U.hash(s + 3) * 18) + 8200) % 820);
          const tw = 0.3 + 0.7 * Math.sin(t * (2.5 + U.hash(s + 4) * 3) + s);
          const rad = 2.2 + U.hash(s + 5) * 3.5;
          ctx.fillStyle = `rgba(180, 238, 255, ${tw * 0.75 * cs.alpha})`;
          ctx.beginPath();
          ctx.arc(fx, fy, rad, 0, Math.PI * 2);
          ctx.fill();
        }

        // 画面右侧高大逆光处优雅显现原版白毛九尾仙狐·业叶全身立绘！
        const nariha = MV.IMG.nariha_full;
        if (nariha) {
          const enter = U.easeOutCubic(U.clamp(cs.narihaIn || 0, 0, 1));
          const sway = Math.sin(t * 1.4) * 5;
          const nh = 680;
          const nw = (nariha.width / nariha.height) * nh;
          const nx = U.lerp(1440, 1180, enter) + sway * 0.4;
          const ny = 148 + sway;

          ctx.save();
          ctx.globalAlpha = cs.alpha * (0.15 + 0.85 * enter);
          ctx.imageSmoothingEnabled = false;
          ctx.filter = 'drop-shadow(0 0 28px rgba(185, 228, 255, 0.72)) drop-shadow(0 12px 24px rgba(0,0,0,0.85))';
          ctx.drawImage(nariha, nx, ny, nw, nh);
          ctx.restore();
        }

        // 左上极简和风地点标牌
        this._drawSceneLocationTag(ctx, '外界 · 秘绿之森 · 大灵树前', 'OUTSIDE — THE GREAT SPIRIT TREE', '#b6dcff', cs.alpha);
      } else if (cs.type === 'snow_peak') {
        // === M2-04 加雷兹山脉雪雾崖顶回忆（业叶化身系铃青年暗埋金白九尾封咒！）===
        const grad = ctx.createLinearGradient(0, bh, 0, 1080 - bh);
        grad.addColorStop(0, '#182030');
        grad.addColorStop(0.45, '#343e54');
        grad.addColorStop(0.80, '#2a3042');
        grad.addColorStop(1, '#141824');
        ctx.fillStyle = grad;
        ctx.fillRect(0, bh, 1920, 1080 - bh * 2);

        // 广域丝滑暖白圣洁神光（消除生硬径向明暗圈！）
        const glow = ctx.createRadialGradient(940, 470, 60, 940, 470, 1220);
        glow.addColorStop(0.00, 'rgba(255, 246, 224, 0.38)');
        glow.addColorStop(0.36, 'rgba(242, 225, 194, 0.18)');
        glow.addColorStop(0.72, 'rgba(38, 44, 62, 0.14)');
        glow.addColorStop(1.00, 'rgba(10, 14, 24, 0.56)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, bh, 1920, 1080 - bh * 2);

        // 下部柔雾地平雪岚（托住人物与沉睡美铃，消除悬浮感）
        const mist = ctx.createLinearGradient(0, 560, 0, 1080 - bh);
        mist.addColorStop(0, 'rgba(235, 228, 215, 0)');
        mist.addColorStop(0.52, 'rgba(225, 220, 218, 0.16)');
        mist.addColorStop(1, 'rgba(18, 22, 34, 0.72)');
        ctx.fillStyle = mist;
        ctx.fillRect(0, 560, 1920, 1080 - bh - 560);

        // 左侧：精疲力竭沉睡在石庙雪雾前的美铃（柔和暖光）
        const kneel = MV.IMG.hero_kneel_0;
        if (kneel) {
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.globalAlpha = cs.alpha * 0.92;
          ctx.filter = 'sepia(0.16) brightness(1.06) drop-shadow(0 0 22px rgba(255,240,200,0.52))';
          ctx.drawImage(kneel, 410, 435, 420, 350);
          ctx.restore();
        }

        // 右侧：温柔俯视守护的发梢系铃青年立绘（离屏底部 30% 柔和雪雾羽化，彻底消灭硬切横边！）
        const youth = MV.IMG.face_youth;
        if (youth) {
          const uh = 560;
          const uw = Math.round((youth.width / youth.height) * uh);
          if (!this._youthFeather || this._youthFeather.width !== uw || this._youthFeather.height !== uh) {
            const fc = document.createElement('canvas');
            fc.width = uw;
            fc.height = uh;
            const fg = fc.getContext('2d');
            fg.imageSmoothingEnabled = false;
            fg.drawImage(youth, 0, 0, uw, uh);
            fg.globalCompositeOperation = 'destination-in';
            const mask = fg.createLinearGradient(0, 0, 0, uh);
            mask.addColorStop(0.00, 'rgba(255,255,255,1)');
            mask.addColorStop(0.68, 'rgba(255,255,255,1)');
            mask.addColorStop(0.86, 'rgba(255,255,255,0.42)');
            mask.addColorStop(1.00, 'rgba(255,255,255,0)');
            fg.fillStyle = mask;
            fg.fillRect(0, 0, uw, uh);
            this._youthFeather = fc;
          }
          ctx.save();
          ctx.globalAlpha = cs.alpha * 0.94;
          ctx.filter = 'drop-shadow(0 0 28px rgba(255,244,210,0.68))';
          ctx.drawImage(this._youthFeather, 1085, 178 + Math.sin(t * 1.2) * 5, uw, uh);
          ctx.restore();
        }

        // 核心伏笔视觉闭环：一缕温暖金白九尾封咒光流自青年掌心/胸前优雅弧线飘落融入沉睡美铃心口！
        const imp = U.clamp(cs.implantProgress || 0, 0, 1);
        if (imp > 0.01) {
          const p0x = 1130, p0y = 548;
          const pcx = 875,  pcy = 408;
          const p1x = 620,  p1y = 588;
          const u = U.easeInOutCubic(imp);
          const bezX = (s) => (1 - s) * (1 - s) * p0x + 2 * (1 - s) * s * pcx + s * s * p1x;
          const bezY = (s) => (1 - s) * (1 - s) * p0y + 2 * (1 - s) * s * pcy + s * s * p1y;
          const sx = bezX(u);
          const sy = bezY(u);

          ctx.save();
          // 沿真实贝塞尔弧线绘制柔和金白拖尾
          ctx.strokeStyle = `rgba(255, 240, 182, ${0.72 * cs.alpha})`;
          ctx.lineWidth = 5;
          ctx.lineCap = 'round';
          ctx.shadowColor = '#ffe599';
          ctx.shadowBlur = 22;
          ctx.beginPath();
          ctx.moveTo(p0x, p0y);
          const segs = 28;
          for (let i = 1; i <= segs; i++) {
            const s = (i / segs) * u;
            ctx.lineTo(bezX(s), bezY(s));
          }
          ctx.stroke();

          // 光核与融入心口后的同心金白仙狐涟漪
          const coreR = 13 + Math.sin(t * 12) * 2.5;
          ctx.fillStyle = '#fffdf2';
          ctx.beginPath();
          ctx.arc(sx, sy, coreR, 0, Math.PI * 2);
          ctx.fill();

          if (imp > 0.72) {
            const rp = U.invLerp(0.72, 1.0, imp);
            ctx.strokeStyle = `rgba(255, 232, 150, ${(1 - rp) * 0.92 * cs.alpha})`;
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(p1x, p1y, 22 + rp * 200, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(p1x, p1y, 10 + rp * 120, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
        }

        // 漫天轻柔飘雪粒子
        for (let i = 0; i < 65; i++) {
          const s = i * 9.17 + 1.4;
          const px = ((U.hash(s) * 1920 - t * (35 + U.hash(s + 1) * 45) + 19200) % 1960) - 20;
          const py = bh + ((U.hash(s + 2) * 860 + t * (45 + U.hash(s + 3) * 55)) % 880);
          const rad = 1.8 + U.hash(s + 4) * 3.2;
          ctx.fillStyle = `rgba(255, 250, 240, ${(0.35 + 0.55 * U.hash(s + 5)) * cs.alpha})`;
          ctx.beginPath();
          ctx.arc(px, py, rad, 0, Math.PI * 2);
          ctx.fill();
        }

        // 梦幻暖白回忆广域柔边
        const vig = ctx.createRadialGradient(960, 540, 540, 960, 540, 1260);
        vig.addColorStop(0, 'rgba(255,255,255,0)');
        vig.addColorStop(1, 'rgba(255, 244, 224, 0.24)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, bh, 1920, 1080 - bh * 2);

        this._drawSceneLocationTag(ctx, '回想 · 加雷兹山脉雪顶', 'MEMORY — MT. GALEZ SUMMIT', '#ffe8b8', cs.alpha);
      }

      ctx.restore();
    }

    _drawSceneLocationTag(ctx, zh, en, accent, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha * 0.92;
      const x = 96, y = 148;
      ctx.fillStyle = accent;
      ctx.fillRect(x, y, 4, 54);
      ctx.font = '700 28px "Noto Serif SC", "STZhongsong", serif';
      ctx.fillStyle = '#f8f5fa';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 12;
      ctx.fillText(zh, x + 18, y + 26);
      ctx.font = '400 15px Consolas, serif';
      ctx.fillStyle = accent;
      ctx.fillText(en, x + 18, y + 50);
      ctx.restore();
    }

    _drawMemoryFrame(ctx, mf, lb) {
      const bh = Math.floor(1080 * lb);
      ctx.save();
      ctx.globalAlpha = mf.alpha;
      const tint = mf.tint || 'rgba(255, 240, 206, 0.24)';
      const vig = ctx.createRadialGradient(960, 540, 440, 960, 540, 1140);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(0.75, 'rgba(0,0,0,0)');
      vig.addColorStop(1, tint);
      ctx.fillStyle = vig;
      ctx.fillRect(0, bh, 1920, 1080 - bh * 2);
      // 极细柔光忆境双框
      ctx.strokeStyle = mf.borderColor || 'rgba(255, 236, 192, 0.28)';
      ctx.lineWidth = 2;
      ctx.strokeRect(36, bh + 18, 1848, 1080 - bh * 2 - 36);
      ctx.restore();
    }

    _drawDramaCutin(ctx, t, dc, lb) {
      const img = MV.IMG[dc.tex];
      if (!img) return;
      const bh = Math.floor(1080 * lb);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, bh, 1920, 1080 - bh * 2);
      ctx.clip();

      const h = dc.h || 520;
      const w = Math.round((img.width / img.height) * h);
      const slide = U.easeOutCubic(U.clamp(dc.slide === undefined ? 1 : dc.slide, 0, 1));
      const isRight = dc.side !== 'left';
      const targetX = dc.x !== undefined ? dc.x : (isRight ? 1920 - w - 90 : 90);
      const offX = isRight ? 1980 : -w - 60;
      const dx = U.lerp(offX, targetX, slide);
      const dy = (dc.y !== undefined ? dc.y : 145) + Math.sin(t * 1.5) * 4;

      // 离屏下缘羽化，绝不出现硬切肩边！
      const fKey = `_f_${dc.tex}_${w}_${h}`;
      if (!this[fKey]) {
        const fc = document.createElement('canvas');
        fc.width = w; fc.height = h;
        const fg = fc.getContext('2d');
        fg.imageSmoothingEnabled = false;
        fg.drawImage(img, 0, 0, w, h);
        if (dc.featherBottom !== false) {
          fg.globalCompositeOperation = 'destination-in';
          const m = fg.createLinearGradient(0, 0, 0, h);
          m.addColorStop(0.0, 'rgba(255,255,255,1)');
          m.addColorStop(0.72, 'rgba(255,255,255,1)');
          m.addColorStop(0.88, 'rgba(255,255,255,0.42)');
          m.addColorStop(1.0, 'rgba(255,255,255,0)');
          fg.fillStyle = m;
          fg.fillRect(0, 0, w, h);
        }
        this[fKey] = fc;
      }

      ctx.globalAlpha = dc.alpha;
      ctx.filter = dc.glow ? `drop-shadow(0 0 26px ${dc.glow})` : 'drop-shadow(0 0 24px rgba(185,228,255,0.65))';
      ctx.drawImage(this[fKey], dx, dy, w, h);
      ctx.restore();
    }

    // ===================== 第二幕：回忆闪回 & 同伴走马灯叠画 =====================
    _drawFlashback(ctx, t, fb, lb) {
      const img = MV.IMG[fb.tex];
      if (!img) return;
      const bh = Math.floor(1080 * lb);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, bh, 1920, 1080 - bh * 2);
      ctx.clip();

      if (fb.mode === 'full') {
        // M2-01 3 秒大灵树翠托付明翠勾玉柔光闪回（柔和覆满银幕 + 翡翠圣洁色调）
        ctx.globalAlpha = fb.alpha;
        const z = 1.06 + (fb.progress || 0) * 0.08;
        const dw = 1920 * z;
        const dh = (1920 * (img.height / img.width)) * z;
        const dx = (1920 - dw) * 0.5;
        const dy = (1080 - dh) * 0.5;
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.filter = 'brightness(0.76) saturate(0.88) sepia(0.18) hue-rotate(25deg)';
        ctx.drawImage(img, dx, dy, dw, dh);
        ctx.restore();

        // 翡翠柔边暗角
        const g = ctx.createRadialGradient(960, 540, 260, 960, 540, 1020);
        g.addColorStop(0, 'rgba(60, 220, 145, 0.06)');
        g.addColorStop(1, 'rgba(6, 16, 14, 0.82)');
        ctx.fillStyle = g;
        ctx.fillRect(0, bh, 1920, 1080 - bh * 2);

        if (fb.tag) {
          this._drawSceneLocationTag(ctx, fb.tag, fb.sub || '', '#8df2c2', fb.alpha);
        }
      } else {
        // M2-02 压制期同伴回忆走马灯（左右偏上柔和半透明双曝浮现，绝不遮挡跪地美铃！）
        const side = fb.side || 0; // -1 左, +1 右, 0 中上
        const pw = 660, ph = 495;
        const cx = side < 0 ? 430 : side > 0 ? 1490 : 960;
        const cy = 415;
        const x = cx - pw * 0.5 + Math.sin(t * 0.9) * 8;
        const y = cy - ph * 0.5;

        ctx.globalAlpha = fb.alpha * 0.72;
        ctx.save();
        // 柔和圆角裁剪框 + 暗红褪色怀旧滤镜
        ctx.beginPath();
        ctx.roundRect(x, y, pw, ph, 18);
        ctx.clip();
        ctx.imageSmoothingEnabled = false;
        ctx.filter = 'sepia(0.45) brightness(0.68) contrast(1.12) hue-rotate(-14deg)';
        ctx.drawImage(img, x, y, pw, ph);
        // 内晕融边
        const vig = ctx.createRadialGradient(cx, cy, 120, cx, cy, 380);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(12, 3, 14, 0.92)');
        ctx.fillStyle = vig;
        ctx.fillRect(x, y, pw, ph);
        ctx.restore();
      }
      ctx.restore();
    }

    // ===================== 第二幕：多功能神器特写窗（勾玉 / 宝镜 / 天姬重铸） =====================
    _drawArtifactCutin(ctx, t, ci) {
      const imA = MV.IMG[ci.texA];
      const imB = ci.texB ? MV.IMG[ci.texB] : null;
      if (!imA) return;

      const W = ci.w || 430, H = ci.h || 430;
      const isLeft = ci.side === 'left';
      const targetX = isLeft ? 88 : 1405;
      const offX = isLeft ? -480 : 2020;
      const slideX = U.lerp(offX, targetX, U.easeOutCubic(U.clamp(ci.slide, 0, 1)));
      const baseY = ci.y || 220;
      const vib = ci.vibe || 0;
      const jx = U.shake1(t, 36, 2.3) * 8.5 * vib;
      const jy = U.shake1(t, 41, 6.7) * 8.5 * vib;
      const accent = ci.accent || '#7effc4';
      const mix = U.clamp(ci.mix || 0, 0, 1);

      ctx.save();
      ctx.globalAlpha = ci.alpha;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(slideX + 26, baseY);
      ctx.lineTo(slideX + W, baseY);
      ctx.lineTo(slideX + W - 26, baseY + H);
      ctx.lineTo(slideX, baseY + H);
      ctx.closePath();

      const bg = ctx.createLinearGradient(slideX, baseY, slideX + W, baseY + H);
      bg.addColorStop(0, 'rgba(8, 12, 22, 0.92)');
      bg.addColorStop(1, ci.bgTint || 'rgba(16, 46, 58, 0.92)');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.clip();

      // 动态灵流速度线
      if (ci.speedLines) {
        ctx.strokeStyle = ci.lineColor || 'rgba(120, 235, 255, 0.32)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 18; i++) {
          const ly = baseY + ((i * 29 + t * 320) % H);
          ctx.beginPath();
          ctx.moveTo(slideX, ly);
          ctx.lineTo(slideX + W, ly);
          ctx.stroke();
        }
      }

      ctx.imageSmoothingEnabled = false;
      const pad = 22;
      const dw = W - pad * 2;
      const dh = H - pad * 2;

      ctx.save();
      ctx.globalAlpha = ci.alpha * (imB ? (1 - mix * 0.85) : 1.0);
      ctx.drawImage(imA, slideX + pad + jx * 0.5, baseY + pad + jy * 0.5, dw, dh);
      ctx.restore();

      if (imB && mix > 0.01) {
        ctx.save();
        ctx.globalAlpha = ci.alpha * mix;
        ctx.drawImage(imB, slideX + pad + jx, baseY + pad + jy, dw, dh);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = ci.alpha * mix * (0.28 + 0.16 * Math.sin(t * 24));
        ctx.drawImage(imB, slideX + pad - jx, baseY + pad - jy, dw, dh);
        ctx.restore();
      }
      ctx.restore();

      // 外描边
      ctx.beginPath();
      ctx.moveTo(slideX + 26, baseY);
      ctx.lineTo(slideX + W, baseY);
      ctx.lineTo(slideX + W - 26, baseY + H);
      ctx.lineTo(slideX, baseY + H);
      ctx.closePath();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 18 * (0.3 + 0.7 * mix);
      ctx.stroke();

      if (ci.label) {
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(6, 10, 18, 0.88)';
        ctx.fillRect(slideX + 14, baseY + H - 44, W - 46, 34);
        ctx.font = '600 20px "Noto Serif SC", "Microsoft YaHei", serif';
        ctx.fillStyle = accent;
        ctx.fillText(ci.label, slideX + 24, baseY + H - 20);
      }

      ctx.restore();
    }

    // ===================== V4.0 魂系×和风剧场版无框极简战斗 HUD（彻底去RPG方盒与数字，完全融入16:9电影画面！） =====================
    _drawBattleUI(ctx, t, ui, lb) {
      const safeTop = Math.floor(1080 * lb) + 18;
      const safeBot = Math.floor(1080 * (1 - lb)) - 18;
      const uix = ui.shakeX || 0;
      const uiy = ui.shakeY || 0;
      const uiRot = ui.rot || 0;

      const bossMax = ui.bossMaxHp || 6300;
      const bossHp = ui.bossHp === undefined ? bossMax : U.clamp(Math.round(ui.bossHp), 0, bossMax);
      const bossRatio = bossHp / bossMax;
      const bossTitle = ui.bossTitle || '淫神 · 四季津穂琴';

      const heroMax = ui.heroMaxHp || 640;
      const heroHp = ui.heroHp === undefined ? heroMax : U.clamp(Math.round(ui.heroHp), 0, heroMax);
      const heroRatio = heroHp / heroMax;
      const heroMaxMp = ui.heroMaxMp || 360;
      const heroMp = ui.heroMp === undefined ? heroMaxMp : U.clamp(Math.round(ui.heroMp), 0, heroMaxMp);
      const mpRatio = heroMp / heroMaxMp;
      const miasma = ui.miasmaPct === undefined ? 0 : U.clamp(Math.round(ui.miasmaPct), 0, 100);
      const shatter = U.clamp(ui.heroShatter || 0, 0, 1);

      ctx.save();
      ctx.globalAlpha = ui.alpha;

      // 高浓淫气视野边缘暗粉微侵（克制柔和，阵亡灰白期归寂）
      if (miasma >= 68 && !ui.deadGray) {
        const danger = U.clamp((miasma - 68) / 32, 0, 1);
        const pulse = 0.55 + 0.45 * Math.sin(t * (6.5 + danger * 6.5));
        const bh = Math.floor(1080 * lb);
        const eg = ctx.createRadialGradient(960, 540, 480, 960, 540, 1080);
        eg.addColorStop(0, 'rgba(255, 36, 120, 0)');
        eg.addColorStop(1, `rgba(210, 24, 98, ${(danger * pulse * 0.30).toFixed(3)})`);
        ctx.fillStyle = eg;
        ctx.fillRect(0, bh, 1920, 1080 - bh * 2);
      }

      // 1. 顶部居中：魂系 × 和风朱金细刃 BOSS 血条（零方盒、零数字！斩神归零时爆碎为 24 枚流光细晶！）
      if (ui.bossIn > 0.01) {
        const p = U.easeOutExpo(U.clamp(ui.bossIn, 0, 1));
        const barW = 760;
        const barH = 9;
        const bShat = U.clamp(ui.bossShatter || 0, 0, 1);
        const bx0 = (1920 - barW) * 0.5 + uix * 0.7;
        const by0 = safeTop + 36 + uiy * 0.5;

        if (bShat > 0.22) {
          const su = U.clamp((bShat - 0.22) / 0.78, 0, 1);
          for (let i = 0; i < 24; i++) {
            const s = i * 6.31 + 3.7;
            const px0 = bx0 + (i / 23) * barW;
            const vx = (i - 11.5) * 28 + (U.hash(s) - 0.5) * 180;
            const vy = -75 - U.hash(s + 1) * 145;
            const px = px0 + vx * su;
            const py = by0 + vy * su + 460 * su * su;
            const rot = (U.hash(s + 2) - 0.5) * 7.2 * su;
            const sw = 18 + U.hash(s + 3) * 22;
            const sh = 4 + U.hash(s + 4) * 5;
            ctx.save();
            ctx.globalAlpha = ui.alpha * Math.max(0, 1 - su * 1.15);
            ctx.translate(px, py);
            ctx.rotate(rot);
            ctx.fillStyle = i % 3 === 0 ? '#78f4ff' : (i % 2 === 0 ? '#ff3868' : '#ffd884');
            ctx.fillRect(-sw * 0.5, -sh * 0.5, sw, sh);
            ctx.restore();
          }
        } else {
          ctx.save();
          const bJit = bShat > 0.01 ? Math.sin(t * 105) * 8 * bShat : 0;
          ctx.globalAlpha = ui.alpha * p * ((ui.deadGray && !ui.keepTopMiasma) ? Math.max(0, 1 - shatter * 1.15) : 1.0);
          ctx.translate(bx0 + bJit, by0 - bJit * 0.4);
          if (uiRot) ctx.rotate(uiRot * 0.35);

          // 极轻柔无边框墨烟托底（完整柔和托起 Boss 血刃与下方原作淫气量表，彻底摆脱 RPG 蓝边黑匣子！）
          const haze = ctx.createLinearGradient(-48, 0, barW + 48, 0);
          haze.addColorStop(0, 'rgba(6, 2, 10, 0)');
          haze.addColorStop(0.18, 'rgba(8, 3, 14, 0.58)');
          haze.addColorStop(0.82, 'rgba(8, 3, 14, 0.58)');
          haze.addColorStop(1, 'rgba(6, 2, 10, 0)');
          ctx.fillStyle = haze;
          ctx.fillRect(-48, -32, barW + 96, 70);

          // 精致书法 Boss 名签（完全隐藏数值！）
          ctx.font = '600 20px "Noto Serif SC", "STZhongsong", "SimSun", serif';
          ctx.fillStyle = ui.phase2 ? '#ffd2df' : '#f4dce6';
          ctx.shadowColor = ui.phase2 ? 'rgba(220, 24, 82, 0.85)' : 'rgba(0, 0, 0, 0.9)';
          ctx.shadowBlur = 10;
          ctx.fillText(bossTitle, 2, -9);
          ctx.shadowBlur = 0;

          // 纤细血槽底轨
          ctx.fillStyle = 'rgba(26, 6, 16, 0.86)';
          ctx.fillRect(0, 0, barW, barH);

          // 白闪滞后扣血
          const bossGhostHp = ui.bossHpGhost === undefined ? bossHp : U.clamp(ui.bossHpGhost, bossHp, bossMax);
          if (bossGhostHp > bossHp + 1) {
            const gRatio = bossGhostHp / bossMax;
            const wFlash = U.clamp(ui.bossHitWhite || 0, 0, 1);
            ctx.fillStyle = wFlash > 0.25 ? '#ffffff' : '#ff9a3c';
            ctx.fillRect(barW * p * bossRatio, 0, barW * p * (gRatio - bossRatio), barH);
          }

          // 高质感朱金/暗绯流光血刃
          const bg = ctx.createLinearGradient(0, 0, barW, 0);
          bg.addColorStop(0, ui.phase2 ? '#780824' : '#96123a');
          bg.addColorStop(0.65, ui.phase2 ? '#d61648' : '#d62458');
          bg.addColorStop(1, ui.phase2 ? '#ff5278' : '#ff6c96');
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, barW * p * bossRatio, barH);

          // 血刃上缘 1.5px 柔高光
          ctx.fillStyle = 'rgba(255, 224, 232, 0.35)';
          ctx.fillRect(0, 0, barW * p * bossRatio, 1.5);

          // 二阶段分割金微刻痕 & 细金边框线
          const p2x = barW * (2700 / bossMax);
          ctx.fillStyle = 'rgba(255, 224, 148, 0.72)';
          ctx.fillRect(p2x, -2, 1.5, barH + 4);

          ctx.strokeStyle = ui.phase2 ? 'rgba(255, 168, 192, 0.48)' : 'rgba(232, 192, 152, 0.45)';
          ctx.lineWidth = 1;
          ctx.strokeRect(0, 0, barW, barH);

          // 两端和风金菱形锋饰
          ctx.fillStyle = ui.phase2 ? '#ff9eb8' : '#e8c488';
          for (const ex of [-6, barW + 6]) {
            ctx.beginPath();
            ctx.moveTo(ex, barH * 0.5 - 4.5);
            ctx.lineTo(ex + 4.5, barH * 0.5);
            ctx.lineTo(ex, barH * 0.5 + 4.5);
            ctx.lineTo(ex - 4.5, barH * 0.5);
            ctx.closePath();
            ctx.fill();
          }

          // 归零裂斩瞬间青金闪裂纹
          if (bShat > 0.01) {
            const cu = U.clamp(bShat / 0.22, 0, 1);
            ctx.strokeStyle = `rgba(128, 248, 255, ${(0.95 * cu).toFixed(3)})`;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(barW * 0.25, -10); ctx.lineTo(barW * 0.52, barH + 8);
            ctx.moveTo(barW * 0.68, -8); ctx.lineTo(barW * 0.44, barH + 10);
            ctx.stroke();
          }

          // V5.0 忠于原作的顶部常驻和风「淫气值」细量表（贴合血刃下方，清晰锐利可读！）
          const purgeG = U.clamp(ui.miasmaPurgeGlow || 0, 0, 1);
          if (ui.bannerIn > 0.01) {
            const mY = barH + 10;
            const mH = 6;
            const isDanger = miasma >= 75;
            const pulse = isDanger ? (0.72 + 0.28 * Math.sin(t * 9.5)) : 1.0;
            const labelW = 70;
            const pctW = 58;
            const trackX = labelW;
            const trackW = barW - labelW - pctW;
            ctx.save();
            ctx.globalAlpha = ui.alpha * 0.96;
            // 左侧小楷标签「淫 气」
            ctx.font = '600 16px "Noto Serif SC", "STZhongsong", serif';
            ctx.textAlign = 'left';
            ctx.fillStyle = purgeG > 0.25 ? '#ffe896' : (isDanger ? '#ff6494' : '#f0b8d4');
            ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
            ctx.shadowBlur = 7;
            ctx.fillText('淫 气', 2, mY + 6);
            // 中间极简紫绯流光条
            ctx.shadowBlur = 0;
            ctx.fillStyle = 'rgba(20, 6, 24, 0.84)';
            ctx.fillRect(trackX, mY - 1, trackW, mH);
            if (miasma > 0 || purgeG > 0.05) {
              const mg = ctx.createLinearGradient(trackX, mY, trackX + trackW, mY);
              mg.addColorStop(0, '#6cd4ff');
              mg.addColorStop(0.45, '#e852a4');
              mg.addColorStop(1, '#ff1854');
              ctx.fillStyle = purgeG > 0.25 ? '#ffe896' : mg;
              ctx.globalAlpha = ui.alpha * 0.96 * pulse;
              ctx.fillRect(trackX, mY - 1, trackW * (miasma / 100), mH);
            }
            ctx.globalAlpha = ui.alpha * 0.96;
            ctx.strokeStyle = isDanger ? 'rgba(255, 102, 152, 0.72)' : 'rgba(225, 175, 206, 0.42)';
            ctx.lineWidth = 0.9;
            ctx.strokeRect(trackX, mY - 1, trackW, mH);
            // 右侧清晰百分比读数（0% ~ 100%）
            ctx.font = '600 16px Consolas, "Noto Serif SC", serif';
            ctx.textAlign = 'right';
            ctx.fillStyle = purgeG > 0.25 ? '#ffe896' : (isDanger ? '#ff6a98' : '#f8d6e8');
            ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
            ctx.shadowBlur = 7;
            ctx.fillText(`${Math.round(miasma)}%`, barW, mY + 6);
            // 极危或晓光净除状态右侧优雅微标（贴血条右上角）
            if (isDanger || purgeG > 0.2) {
              ctx.font = '600 14px "Noto Serif SC", serif';
              ctx.fillStyle = purgeG > 0.25 ? '#ffe896' : '#ff689c';
              ctx.fillText(purgeG > 0.25 ? '✦ 淫气净除' : '⚠ 淫气侵蚀', barW, -9);
            }
            ctx.textAlign = 'left';
            ctx.restore();
          }
          ctx.restore();
        }
      }

      // 2. 右下角：影院极简和风主角双气刃（避开左下播放器控件、零方盒零数字！完整保留战败碎裂与第四幕 24 枚青金细晶倒流重组！）
      if (ui.heroIn > 0.01) {
        const p = U.easeOutExpo(U.clamp(ui.heroIn, 0, 1));
        const barW = 290;
        const hx = 1920 - 56 - barW + uix * 0.8;
        const hy = safeBot - 52 + uiy * 0.8;
        const rewind = ui.heroShatterRewind === undefined ? -1 : U.clamp(ui.heroShatterRewind, 0, 1);

        if (rewind >= 0 && rewind < 0.90) {
          // 第四幕奇迹逆转：24 枚青金流光细晶时间倒流咔嚓拼合！
          const su = Math.pow(1 - U.easeOutCubic(rewind / 0.90), 1.15);
          for (let i = 0; i < 24; i++) {
            const s = i * 5.17 + 1.3;
            const px0 = hx + (i / 23) * barW;
            const vx = (i - 11.5) * 18 + (U.hash(s) - 0.5) * 130;
            const vy = -55 - U.hash(s + 1) * 110;
            const px = px0 + vx * su;
            const py = hy + vy * su + 340 * su * su;
            const rot = (U.hash(s + 2) - 0.5) * 6.0 * su;
            ctx.save();
            ctx.globalAlpha = ui.alpha * U.clamp(0.30 + (1 - su) * 0.78, 0, 1);
            ctx.translate(px, py);
            ctx.rotate(rot);
            ctx.fillStyle = i % 2 === 0 ? '#6ef2ff' : '#ffe078';
            ctx.shadowColor = i % 2 === 0 ? '#68eeff' : '#ffd86b';
            ctx.shadowBlur = 10 * (1 - su * 0.5);
            ctx.fillRect(-10, -3, 20, 6);
            ctx.restore();
          }
        } else if (shatter > 0.25) {
          // 第三幕战败：24 枚流光细晶向四周碎裂飘散！
          const su = U.clamp((shatter - 0.25) / 0.75, 0, 1);
          for (let i = 0; i < 24; i++) {
            const s = i * 5.17 + 1.3;
            const px0 = hx + (i / 23) * barW;
            const vx = (i - 11.5) * 18 + (U.hash(s) - 0.5) * 130;
            const vy = -55 - U.hash(s + 1) * 110;
            const px = px0 + vx * su;
            const py = hy + vy * su + 340 * su * su;
            const rot = (U.hash(s + 2) - 0.5) * 6.0 * su;
            ctx.save();
            ctx.globalAlpha = ui.alpha * Math.max(0, 1 - su * 1.15);
            ctx.translate(px, py);
            ctx.rotate(rot);
            ctx.fillStyle = i % 3 === 0 ? '#ff3c62' : '#78b8cc';
            ctx.fillRect(-10, -3, 20, 6);
            ctx.restore();
          }
        } else {
          ctx.save();
          const crackJit = shatter > 0.01 ? (Math.sin(t * 95) * 7 * shatter) : 0;
          const snapPulse = (rewind >= 0.90) ? Math.sin(U.clamp((rewind - 0.90) / 0.10, 0, 1) * Math.PI) : 0;
          ctx.translate(hx + crackJit, hy - crackJit * 0.4);
          if (uiRot) ctx.rotate(-uiRot * 0.45);
          if (snapPulse > 0.01) ctx.scale(1 + snapPulse * 0.04, 1 + snapPulse * 0.04);

          const lowHp = heroRatio <= 0.30;
          const awake = U.clamp(ui.awakenedBorder || 0, 0, 1);

          // 极轻柔右向渐隐水墨衬底（贴合右下角、零硬边方盒！）
          const hBg = ctx.createLinearGradient(barW + 20, 0, -60, 0);
          hBg.addColorStop(0, 'rgba(6, 10, 18, 0.56)');
          hBg.addColorStop(0.75, 'rgba(6, 10, 18, 0.38)');
          hBg.addColorStop(1, 'rgba(6, 10, 18, 0)');
          ctx.fillStyle = hBg;
          ctx.fillRect(-60, -34, barW + 76, 62);

          // 右侧纤细灵刀竖签（觉醒后化为青金双辉）
          const signG = ctx.createLinearGradient(0, -28, 0, 22);
          signG.addColorStop(0, awake > 0.25 ? '#72f4ff' : (lowHp ? '#ff4d6d' : '#68e8ff'));
          signG.addColorStop(1, awake > 0.25 ? '#ffe078' : '#2688c8');
          ctx.fillStyle = signG;
          ctx.fillRect(barW + 7, -26, 3, 46);

          // 精致名签 + 左侧轻盈式神微标（彻底去掉体/妖数字！）
          ctx.font = '600 18px "Noto Serif SC", "STZhongsong", serif';
          ctx.textAlign = 'right';
          ctx.fillStyle = heroHp === 0 ? '#ff647a' : (awake > 0.3 ? '#fff3c8' : '#e0f6ff');
          ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
          ctx.shadowBlur = 8;
          ctx.fillText(awake > 0.3 ? '美铃 · 青金天姬' : '美铃 · 天姬', barW - 2, -10);
          ctx.shadowBlur = 0;

          if (ui.kinuExhausted) {
            ctx.font = '500 13px "Noto Serif SC", serif';
            ctx.textAlign = 'left';
            ctx.fillStyle = 'rgba(175, 182, 195, 0.62)';
            ctx.fillText('✕ 金乌消散', 0, -10);
          } else if (ui.shikiCast && ui.shikiCast.progress > 0) {
            const cp = U.clamp(ui.shikiCast.progress, 0, 1);
            ctx.font = '600 13px "Noto Serif SC", serif';
            ctx.textAlign = 'left';
            ctx.fillStyle = '#ffaa72';
            ctx.fillText(`咏唱 · ${ui.shikiCast.name}`, 0, -12);
            ctx.fillStyle = 'rgba(40, 12, 18, 0.78)';
            ctx.fillRect(0, -7, 108, 3);
            ctx.fillStyle = '#ff7448';
            ctx.fillRect(0, -7, 108 * cp, 3);
          } else if (ui.shikiName) {
            ctx.font = '600 14px "Noto Serif SC", serif';
            ctx.textAlign = 'left';
            ctx.fillStyle = ui.shikiColor || '#ffe07c';
            ctx.fillText(`✦ ${ui.shikiName}`, 0, -10);
          }
          ctx.textAlign = 'left';

          // 体力细刃 (7px，右对齐满血条向内消耗) + 白闪滞后扣血
          ctx.fillStyle = 'rgba(14, 22, 32, 0.84)';
          ctx.fillRect(0, 0, barW, 7);
          const heroGhostHp = ui.heroHpGhost === undefined ? heroHp : U.clamp(ui.heroHpGhost, heroHp, heroMax);
          const curFillW = barW * p * heroRatio;
          if (heroGhostHp > heroHp + 0.5) {
            const hgRatio = heroGhostHp / heroMax;
            const ghostW = barW * p * hgRatio;
            const hwFlash = U.clamp(ui.heroHitWhite || 0, 0, 1);
            ctx.fillStyle = hwFlash > 0.25 ? '#ffffff' : '#ff385c';
            ctx.fillRect(barW - ghostW, 0, ghostW - curFillW, 7);
          }
          if (awake > 0.3) {
            const hg = ctx.createLinearGradient(barW, 0, 0, 0);
            hg.addColorStop(0, '#22c882');
            hg.addColorStop(0.65, '#64f4bc');
            hg.addColorStop(1, '#fff09c');
            ctx.fillStyle = hg;
          } else {
            ctx.fillStyle = lowHp ? '#ef4444' : '#32d488';
          }
          ctx.fillRect(barW - curFillW, 0, curFillW, 7);
          ctx.strokeStyle = awake > 0.3 ? 'rgba(130, 242, 255, 0.55)' : 'rgba(170, 220, 240, 0.35)';
          ctx.lineWidth = 0.8;
          ctx.strokeRect(0, 0, barW, 7);

          // 妖力细丝 (4px，右对齐贴合气刃)
          const mpW = barW * 0.78;
          const mpX = barW - mpW;
          ctx.fillStyle = 'rgba(14, 22, 32, 0.80)';
          ctx.fillRect(mpX, 12, mpW, 4);
          const mg2 = ctx.createLinearGradient(barW, 12, mpX, 12);
          mg2.addColorStop(0, '#2aa8f8');
          mg2.addColorStop(1, awake > 0.3 ? '#fff0ac' : '#80f4ff');
          ctx.fillStyle = mg2;
          const mpFillW = mpW * p * mpRatio;
          ctx.fillRect(barW - mpFillW, 12, mpFillW, 4);

          if (snapPulse > 0.02) {
            ctx.fillStyle = `rgba(255, 250, 224, ${(snapPulse * 0.52).toFixed(3)})`;
            ctx.fillRect(-10, -24, barW + 20, 44);
          }
          ctx.restore();
        }

        // 第四幕金乌力尽无框清雅微签（右上角极轻盈浮现，绝不遮挡画面！）
        if (ui.kinuNoticeAlpha && ui.kinuNoticeAlpha > 0.01) {
          ctx.save();
          ctx.globalAlpha = ui.alpha * ui.kinuNoticeAlpha;
          const nx = 1864;
          const ny = safeTop + 34;
          ctx.textAlign = 'right';
          ctx.font = '500 17px "Noto Serif SC", "STZhongsong", serif';
          ctx.fillStyle = '#d8dee8';
          ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
          ctx.shadowBlur = 10;
          ctx.fillText('✕ 式神·金乌 — 神魂燃尽，不可再召', nx, ny);
          ctx.textAlign = 'left';
          ctx.restore();
        }
      }

      ctx.restore();
    }

    // ===================== V4.0 极克制电影级和风招式轻题（紧贴顶部朱金血刃下方，绝不遮脸！） =====================
    _drawSkillBanner(ctx, t, sb, lb) {
      const safeTop = Math.floor(1080 * lb) + 86;
      const p = U.easeOutExpo(U.clamp(sb.inProg === undefined ? 1 : sb.inProg, 0, 1));
      const bw = 480, bh = 36;
      const bx = (1920 - bw) * 0.5;
      const by = safeTop + (1 - p) * -8;
      const accent = sb.accent || (sb.enemy ? '#ff649c' : '#80f0ff');

      ctx.save();
      ctx.globalAlpha = sb.alpha * 0.90;
      const bg = ctx.createLinearGradient(bx, by, bx + bw, by);
      bg.addColorStop(0, 'rgba(0, 0, 0, 0.0)');
      bg.addColorStop(0.24, 'rgba(6, 8, 16, 0.44)');
      bg.addColorStop(0.76, 'rgba(6, 8, 16, 0.44)');
      bg.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
      ctx.fillStyle = bg;
      ctx.fillRect(bx, by, bw, bh);

      const lg = ctx.createLinearGradient(bx + 70, by, bx + bw - 70, by);
      lg.addColorStop(0, 'rgba(255,255,255,0)');
      lg.addColorStop(0.30, accent);
      lg.addColorStop(0.70, accent);
      lg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(bx + 70, by + bh - 1.5, (bw - 140) * p, 1.2);

      ctx.textAlign = 'center';
      ctx.font = '600 21px "Noto Serif SC", "STZhongsong", serif';
      ctx.fillStyle = '#f8f8fc';
      ctx.shadowColor = accent;
      ctx.shadowBlur = 10;
      ctx.fillText(sb.text, bx + bw * 0.5, by + 25);
      ctx.restore();
    }

    // ===================== B站《Asgore》式 2倍盖章弹跳伤害读数 & 浮动字 =====================
    _drawFloatTexts(ctx, t, list) {
      for (let i = 0; i < list.length; i++) {
        const ft = list[i];
        const age = t - ft.t0;
        const dur = ft.dur || 1.05;
        if (age < 0 || age > dur) continue;
        const u = age / dur;
        ctx.save();
        if (ft.stamp) {
          // 盖章语法：首帧 2.15 倍轰然盖下 -> 0.16s 回弹落定 1.0 倍 -> 轻跳悬浮后消隐！
          const su = U.clamp(age / 0.16, 0, 1);
          const sc = U.lerp(2.15, 1.0, U.easeOutBack(su));
          const bounceY = age < 0.32 ? -Math.abs(Math.sin((age / 0.32) * Math.PI)) * 24 : -14 * U.easeOutCubic((age - 0.32) / Math.max(0.01, dur - 0.32));
          const alpha = U.smoothstep(0, 0.025, age) * (1 - U.smoothstep(dur - 0.24, dur, age));
          ctx.globalAlpha = alpha * 0.98;
          ctx.translate(ft.x, ft.y + bounceY);
          ctx.scale(sc, sc);
          ctx.textAlign = 'center';
          ctx.font = `900 ${ft.size || 46}px Consolas, "Impact", "Noto Serif SC", serif`;
          ctx.lineJoin = 'round';
          ctx.strokeStyle = 'rgba(8, 3, 12, 0.95)';
          ctx.lineWidth = 8;
          ctx.strokeText(ft.text, 0, 0);
          ctx.fillStyle = age < 0.07 ? '#ffffff' : (ft.color || '#ff4a6e');
          ctx.shadowColor = ft.glow || 'rgba(255, 64, 112, 0.85)';
          ctx.shadowBlur = 14;
          ctx.fillText(ft.text, 0, 0);
        } else {
          const rise = U.easeOutCubic(u) * (ft.rise || 48);
          const alpha = U.smoothstep(0, 0.06, age) * (1 - U.smoothstep(dur - 0.30, dur, age));
          ctx.globalAlpha = alpha * 0.90;
          ctx.translate(ft.x, ft.y - rise);
          ctx.textAlign = 'center';
          ctx.font = `700 ${ft.size || 28}px "Noto Serif SC", "STZhongsong", serif`;
          ctx.fillStyle = ft.color || '#a8f4ff';
          ctx.shadowColor = ft.glow || 'rgba(40, 210, 255, 0.85)';
          ctx.shadowBlur = 12;
          ctx.fillText(ft.text, 0, 0);
        }
        ctx.restore();
      }
    }

    // ===================== 第三幕 V4.0：纯电影级 3D 融合第一人称镜头特效层（彻底废除塑料2D矢量刀与红三角矛！） =====================
    _drawHeroPov(ctx, t, pov, lb) {
      const bh = Math.floor(1080 * lb);
      const mode = pov.mode || 'parry';
      const p = U.clamp(pov.progress || 0, 0, 1);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, bh, 1920, 1080 - bh * 2);
      ctx.clip();
      ctx.globalAlpha = pov.alpha;

      // A. 极细电影动态空气流线（仅画面外圈边缘掠过，绝不杂乱挡中景！）
      if (pov.speedLines > 0.02) {
        const sl = pov.speedLines;
        const scCol = mode === 'trap_spear'
          ? `rgba(255, 70, 120, ${(0.24 * sl).toFixed(3)})`
          : `rgba(145, 232, 255, ${(0.22 * sl).toFixed(3)})`;
        ctx.strokeStyle = scCol;
        ctx.lineWidth = 1.8;
        for (let i = 0; i < 28; i++) {
          const ang = (i / 28) * Math.PI * 2 + Math.sin(t * 7 + i) * 0.02;
          const r0 = 560 + ((i * 89 + t * 1550) % 240);
          const r1 = r0 + 280 + (i % 3) * 80;
          ctx.beginPath();
          ctx.moveTo(960 + Math.cos(ang) * r0, 540 + Math.sin(ang) * r0);
          ctx.lineTo(960 + Math.cos(ang) * r1, 540 + Math.sin(ang) * r1);
          ctx.stroke();
        }
      }

      if (mode === 'parry') {
        // POV-1 (1.8s)：青天刀光硬扛原版翠绿狂风「旋风镰」——青蓝×翡翠×金白物理细锐火星爆射！
        const jitX = Math.sin(t * 74) * 9;
        const jitY = Math.cos(t * 62) * 7;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const sx = 940 + jitX, sy = 560 + jitY;
        const coreGlow = ctx.createRadialGradient(sx, sy, 6, sx, sy, 185);
        coreGlow.addColorStop(0, 'rgba(255, 255, 255, 0.90)');
        coreGlow.addColorStop(0.28, 'rgba(56, 224, 255, 0.52)');
        coreGlow.addColorStop(0.65, 'rgba(82, 240, 152, 0.26)');
        coreGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = coreGlow;
        ctx.beginPath();
        ctx.arc(sx, sy, 185, 0, Math.PI * 2);
        ctx.fill();

        for (let i = 0; i < 52; i++) {
          const s = i * 5.13 + Math.floor(t * 30) * 0.41;
          const ang = U.hash(s) * Math.PI * 2;
          const r0 = 14 + U.hash(s + 1) * 52;
          const len = 55 + U.hash(s + 2) * 235;
          ctx.strokeStyle = i % 3 === 0 ? '#78ffad' : (i % 2 === 0 ? '#ffe98a' : '#64f0ff');
          ctx.lineWidth = 1.4 + (i % 2) * 1.1;
          ctx.beginPath();
          ctx.moveTo(sx + Math.cos(ang) * r0, sy + Math.sin(ang) * r0);
          ctx.lineTo(sx + Math.cos(ang) * (r0 + len), sy + Math.sin(ang) * (r0 + len));
          ctx.stroke();
        }
        ctx.restore();
      } else if (mode === 'tsunami') {
        // POV-2 (2.0s)：贴地仰望原版清冽苍蓝雪白「神门·潮津波」压顶（深海苍蓝暗影 + 雪白水沫拍镜！）
        const press = p;
        const topSh = ctx.createLinearGradient(0, bh, 0, bh + 380);
        topSh.addColorStop(0, `rgba(6, 20, 42, ${(0.84 * press).toFixed(2)})`);
        topSh.addColorStop(0.55, `rgba(28, 86, 148, ${(0.36 * press).toFixed(2)})`);
        topSh.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = topSh;
        ctx.fillRect(0, bh, 1920, 380);

        for (let i = 0; i < 40; i++) {
          const s = i * 6.31 + 2.1;
          const side = i % 2 === 0 ? 0 : 1;
          const sx = side === 0 ? U.hash(s) * 360 : 1920 - U.hash(s) * 360;
          const sy = bh + U.hash(s + 1) * (1080 - bh * 2);
          const rad = 8 + U.hash(s + 2) * 24;
          const wg = ctx.createRadialGradient(sx, sy, 2, sx, sy, rad);
          wg.addColorStop(0, `rgba(215, 242, 255, ${(0.36 * press).toFixed(2)})`);
          wg.addColorStop(1, 'rgba(72, 165, 230, 0)');
          ctx.fillStyle = wg;
          ctx.beginPath();
          ctx.arc(sx, sy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (mode === 'trap_spear') {
        // POV-3 (1.6s)：滞空绝命死角（仅绘护盾绿金棱晶碎屑与暗紫血腥压边；两柄血红神矛由 WebGL2 真 3D 着色器破空直刺镜头！）
        const breakU = U.clamp(pov.breakU || 0, 0, 1);
        const vg = ctx.createRadialGradient(960, 540, 320, 960, 540, 1080);
        vg.addColorStop(0, 'rgba(140, 10, 45, 0)');
        vg.addColorStop(1, `rgba(150, 10, 55, ${(0.52 + 0.25 * p).toFixed(3)})`);
        ctx.fillStyle = vg;
        ctx.fillRect(0, bh, 1920, 1080 - bh * 2);

        if (breakU > 0.01 && breakU < 0.98) {
          for (let i = 0; i < 28; i++) {
            const s = i * 5.73 + 9.2;
            const ang = (i / 28) * Math.PI * 2 + U.hash(s) * 0.22;
            const dist = 260 + breakU * (520 + U.hash(s + 1) * 340);
            const sx = 960 + Math.cos(ang) * dist;
            const sy = 540 + Math.sin(ang) * dist * 0.62;
            const sz = 10 + U.hash(s + 2) * 20;
            ctx.save();
            ctx.globalAlpha = pov.alpha * Math.max(0, 1 - breakU * 1.15);
            ctx.translate(sx, sy);
            ctx.rotate(ang + breakU * 4.5);
            ctx.fillStyle = i % 2 === 0 ? '#74ffbc' : '#ffe382';
            ctx.beginPath();
            ctx.moveTo(0, -sz); ctx.lineTo(sz * 0.48, 0); ctx.lineTo(0, sz); ctx.lineTo(-sz * 0.48, 0);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }
      } else if (mode === 'knockback_fly') {
        // POV-4 (第一人称被击飞倒飞翻滚撞地！强烈向心速度线 + 血雾晕眩边缘 + 撞地灰尘蒙蔽！)
        const crash = U.clamp(pov.crash || 0, 0, 1);
        const vg = ctx.createRadialGradient(960, 540, 220, 960, 540, 1080);
        vg.addColorStop(0, 'rgba(95, 6, 20, 0)');
        vg.addColorStop(0.65, `rgba(125, 8, 28, ${(0.34 + 0.25 * p).toFixed(3)})`);
        vg.addColorStop(1, `rgba(42, 4, 12, ${(0.78 + 0.18 * crash).toFixed(3)})`);
        ctx.fillStyle = vg;
        ctx.fillRect(0, bh, 1920, 1080 - bh * 2);

        if (crash > 0.02) {
          // 砸落地板一瞬涌起暗红尘雾与视线黑蒙！
          const cg = ctx.createLinearGradient(0, 1080 - bh, 0, bh);
          cg.addColorStop(0, `rgba(38, 12, 18, ${(crash * 0.78).toFixed(3)})`);
          cg.addColorStop(0.45, `rgba(75, 16, 28, ${(crash * 0.36).toFixed(3)})`);
          cg.addColorStop(1, 'rgba(12, 4, 8, 0)');
          ctx.fillStyle = cg;
          ctx.fillRect(0, bh, 1920, 1080 - bh * 2);
        }
      } else if (mode === 'wake_open') {
        // 第四幕 POV：美铃第一人称由昏迷缓缓睁眼（自然二次轻眨聚焦 + 漫天最后金色羽烬柔光散景！）
        // 眼睑开合曲线：0->0.26 初睁至45% -> 0.36 轻眨微合至22% -> 0.80 完全清澈睁开！
        let open;
        if (p < 0.26) open = U.easeOutCubic(p / 0.26) * 0.46;
        else if (p < 0.38) open = U.lerp(0.46, 0.20, Math.sin(((p - 0.26) / 0.12) * Math.PI));
        else open = U.lerp(0.46, 1.0, U.easeOutCubic(U.clamp((p - 0.38) / 0.42, 0, 1)));

        const halfH = (1080 - bh * 2) * 0.5;
        const lidH = Math.max(0, halfH * (1 - open));
        const feather = 95 + (1 - open) * 80;
        if (lidH > 1) {
          // 上眼睑柔雾黑幕
          const tg = ctx.createLinearGradient(0, bh, 0, bh + lidH + feather);
          tg.addColorStop(0, 'rgba(4, 3, 6, 0.98)');
          tg.addColorStop(Math.min(0.82, lidH / Math.max(1, lidH + feather)), 'rgba(4, 3, 6, 0.95)');
          tg.addColorStop(1, 'rgba(4, 3, 6, 0)');
          ctx.fillStyle = tg;
          ctx.fillRect(0, bh, 1920, lidH + feather);

          // 下眼睑柔雾黑幕
          const botY = 1080 - bh;
          const bg = ctx.createLinearGradient(0, botY, 0, botY - lidH - feather);
          bg.addColorStop(0, 'rgba(4, 3, 6, 0.98)');
          bg.addColorStop(Math.min(0.82, lidH / Math.max(1, lidH + feather)), 'rgba(4, 3, 6, 0.95)');
          bg.addColorStop(1, 'rgba(4, 3, 6, 0)');
          ctx.fillStyle = bg;
          ctx.fillRect(0, botY - lidH - feather, 1920, lidH + feather);
        }

        // 睁眼瞬间眼前掠过的柔和金色散景羽光（失焦前景暖金浮尘，极高级电影感！）
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 24; i++) {
          const s = 440 + i * 7.13;
          const fx = ((U.hash(s) * 1920 + Math.sin(t * 0.9 + s) * 65 + 1920) % 1920);
          const fy = bh + ((U.hash(s + 1) * 860 - t * (16 + U.hash(s + 2) * 26) + 8600) % 860);
          const rad = 10 + U.hash(s + 3) * 26;
          const a = (0.14 + 0.16 * Math.sin(t * 3.1 + s)) * open * pov.alpha;
          const gg = ctx.createRadialGradient(fx, fy, 1, fx, fy, rad);
          gg.addColorStop(0, `rgba(255, 242, 185, ${a.toFixed(3)})`);
          gg.addColorStop(0.55, `rgba(255, 196, 84, ${(a * 0.42).toFixed(3)})`);
          gg.addColorStop(1, 'rgba(255, 160, 40, 0)');
          ctx.fillStyle = gg;
          ctx.beginPath();
          ctx.arc(fx, fy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (mode === 'temple_run') {
        // 第六幕：第一人称神庙逃亡式崩塌长廊奔逃前景层（零血腥！纯高速呼吸感 + 外缘速度风线 + 右下角持握天姬随步频晃动 + 终局掀翻尘雾！）
        const spd = U.clamp(pov.speed === undefined ? 0.85 : pov.speed, 0, 1);
        const exh = U.clamp(pov.exhaust || 0, 0, 1);
        const crash = U.clamp(pov.crash || 0, 0, 1);
        const bank = pov.bank || 0;
        const bobX = pov.bobX || 0;
        const bobY = pov.bobY || 0;
        const h = 1080 - bh * 2;

        // 1. 轻柔深邃边缘压迫晕影（中心视野保持 100% 锐利清晰，突出前方倒柱、黑坑与出口一线白光！）
        const innerR = U.lerp(470, 320, exh * 0.65 + crash * 0.35);
        const vg = ctx.createRadialGradient(960, 540, innerR, 960, 540, 1120);
        vg.addColorStop(0, 'rgba(6, 4, 12, 0)');
        vg.addColorStop(0.68, `rgba(10, 6, 18, ${(0.18 + exh * 0.22).toFixed(3)})`);
        vg.addColorStop(1, `rgba(2, 1, 6, ${(0.68 + exh * 0.22 + crash * 0.10).toFixed(3)})`);
        ctx.fillStyle = vg;
        ctx.fillRect(0, bh, 1920, h);

        // 2. 外圈动感高速穿梭风线（严格限定在外围 r > 560px，绝不遮挡画面中央 3D 崩塌长廊！）
        if (spd > 0.08 && crash < 0.7) {
          ctx.save();
          const lineA = spd * (1 - crash) * 0.34;
          for (let i = 0; i < 34; i++) {
            const s = 610 + i * 7.31;
            const ang = (i / 34) * Math.PI * 2 + Math.sin(t * 2.2 + s) * 0.04;
            const cycle = (t * (2.6 + U.hash(s) * 2.2) + U.hash(s + 1)) % 1.0;
            const r0 = 560 + cycle * 260;
            const r1 = r0 + 135 + spd * 145;
            const x0 = 960 + Math.cos(ang) * r0;
            const y0 = 520 + Math.sin(ang) * r0 * 0.62;
            const x1 = 960 + Math.cos(ang) * r1;
            const y1 = 520 + Math.sin(ang) * r1 * 0.62;
            const lg = ctx.createLinearGradient(x0, y0, x1, y1);
            lg.addColorStop(0, 'rgba(210, 224, 245, 0)');
            lg.addColorStop(0.45, `rgba(210, 228, 255, ${(lineA * (1 - cycle * 0.45)).toFixed(3)})`);
            lg.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.strokeStyle = lg;
            ctx.lineWidth = 1.6 + U.hash(s + 2) * 1.8;
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.lineTo(x1, y1);
            ctx.stroke();
          }
          ctx.restore();
        }

        // 3. 右下角第一人称奔跑持握「神刀·天姬」青光前景暗示（选用干净无杂刺的 sword_tenhime 斜握构图，随步伐轻晃、过弯侧倾、掀翻时甩出视野！）
        const swImg = MV.IMG.sword_tenhime || MV.IMG.sword_tenhime_glow;
        const swAlpha = U.clamp(pov.swordAlpha === undefined ? 1.0 : pov.swordAlpha, 0, 1);
        if (swImg && swAlpha > 0.01) {
          const dropFly = U.clamp(pov.swordFly || 0, 0, 1);
          const swH = 490;
          const swW = (swImg.width / swImg.height) * swH;
          const sx = 1715 + bobX * 30 - bank * 240 + dropFly * 320;
          const sy = 975 + bobY * 24 + dropFly * 240;
          const rot = -0.68 + bank * 0.58 + bobX * 0.04 + dropFly * 1.45;
          ctx.save();
          ctx.globalAlpha = pov.alpha * swAlpha * (1 - dropFly) * 0.86;
          ctx.translate(sx, sy);
          ctx.rotate(rot);
          ctx.imageSmoothingEnabled = false;
          ctx.filter = 'brightness(0.76) contrast(1.10) drop-shadow(0 0 16px rgba(68, 224, 255, 0.58))';
          ctx.drawImage(swImg, -swW * 0.5, -swH * 0.65, swW, swH);
          ctx.restore();
        }

        // 4. 出口塌毁震浪掀翻瞬间：灰黑碎尘暴涌与视线黑蒙（纯崩塌窒息感，绝无血腥红！）
        if (crash > 0.02) {
          const cg = ctx.createLinearGradient(0, 1080 - bh, 0, bh);
          cg.addColorStop(0, `rgba(14, 12, 18, ${(Math.min(1, crash * 1.15)).toFixed(3)})`);
          cg.addColorStop(0.55, `rgba(22, 18, 28, ${(crash * 0.82).toFixed(3)})`);
          cg.addColorStop(1, `rgba(6, 5, 10, ${(crash * 0.72).toFixed(3)})`);
          ctx.fillStyle = cg;
          ctx.fillRect(0, bh, 1920, h);
        }
      } else if (mode === 'despair_close') {
        // 第六幕：第一人称无底深渊下坠中仰望远去的微光，沉重眼睑在绝望中颤抖着缓缓闭上陷入彻底昏迷！
        const close = U.clamp(pov.close || 0, 0, 1);
        const h = 1080 - bh * 2;
        const halfH = h * 0.5;

        // 1. 正上方远去缩小的苍白崩塌深渊天光（失焦泪光感，越坠越远、越来越暗！）
        const skyFade = Math.max(0, 1 - close * 0.92);
        if (skyFade > 0.02) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const skyR = U.lerp(360, 88, close);
          const skg = ctx.createRadialGradient(960, 485, skyR * 0.06, 960, 485, skyR);
          skg.addColorStop(0.00, `rgba(218, 236, 255, ${(skyFade * 0.62).toFixed(3)})`);
          skg.addColorStop(0.32, `rgba(128, 168, 232, ${(skyFade * 0.36).toFixed(3)})`);
          skg.addColorStop(0.68, `rgba(56, 68, 128, ${(skyFade * 0.16).toFixed(3)})`);
          skg.addColorStop(1.00, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = skg;
          ctx.fillRect(0, bh, 1920, h);

          // 极轻柔失焦泪滴散景光斑（随眼睑垂落微微晃动散开）
          for (let i = 0; i < 14; i++) {
            const s = 790 + i * 5.3;
            const bx = 960 + (U.hash(s) - 0.5) * 680 + Math.sin(t * 0.9 + s) * 18;
            const by = 485 + (U.hash(s + 1) - 0.5) * 300;
            const br = 14 + U.hash(s + 2) * 34;
            const ba = skyFade * (0.08 + 0.10 * Math.sin(t * 2.4 + s));
            const bg2 = ctx.createRadialGradient(bx, by, 1, bx, by, br);
            bg2.addColorStop(0, `rgba(186, 224, 255, ${ba.toFixed(3)})`);
            bg2.addColorStop(1, 'rgba(100, 150, 220, 0)');
            ctx.fillStyle = bg2;
            ctx.beginPath();
            ctx.arc(bx, by, br, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // 2. 视野边缘微凉暗角与失重下坠微弱气流丝
        const vg = ctx.createRadialGradient(960, 540, U.lerp(420, 120, close), 960, 540, 1060);
        vg.addColorStop(0, 'rgba(6, 10, 18, 0)');
        vg.addColorStop(0.70, `rgba(4, 6, 14, ${(0.22 + close * 0.48).toFixed(3)})`);
        vg.addColorStop(1, `rgba(0, 0, 2, ${(0.72 + close * 0.28).toFixed(3)})`);
        ctx.fillStyle = vg;
        ctx.fillRect(0, bh, 1920, h);

        // 轻微径向向内收缩的下坠冷风丝（头顶高光点在视线中央越退越远）
        if (close < 0.94) {
          ctx.save();
          const wa = (1 - close) * 0.24;
          for (let i = 0; i < 22; i++) {
            const s = 740 + i * 6.91;
            const ang = (i / 22) * Math.PI * 2 + Math.sin(t * 0.8 + s) * 0.05;
            const cyc = (t * (0.9 + U.hash(s) * 0.9) + U.hash(s + 1)) % 1.0;
            const r0 = 260 + cyc * 460;
            const r1 = r0 + 120;
            const x0 = 960 + Math.cos(ang) * r0;
            const y0 = 490 + Math.sin(ang) * r0 * 0.58;
            const x1 = 960 + Math.cos(ang) * r1;
            const y1 = 490 + Math.sin(ang) * r1 * 0.58;
            ctx.strokeStyle = `rgba(175, 210, 245, ${(wa * (1 - cyc)).toFixed(3)})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.lineTo(x1, y1);
            ctx.stroke();
          }
          ctx.restore();
        }

        // 2. 上下沉重柔雾眼睑缓缓垂落闭合（中央眼缝透出一丝微凉失焦泪晕，直至彻底闭眼坠入纯黑昏迷！）
        const lidH = Math.max(0, halfH * close);
        const feather = U.lerp(130, 34, close * close);
        // 眼缝内极淡失焦冷蓝微晕，让正在缓缓合拢的上下弧形眼睑轮廓清晰可读！
        if (close > 0.05 && close < 0.96) {
          const slitH = Math.max(24, h * (1 - close));
          const sg = ctx.createRadialGradient(960, 540, slitH * 0.12, 960, 540, 780);
          sg.addColorStop(0, `rgba(170, 212, 248, ${((1 - close) * 0.24).toFixed(3)})`);
          sg.addColorStop(0.45, `rgba(96, 134, 192, ${((1 - close) * 0.14).toFixed(3)})`);
          sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = sg;
          ctx.fillRect(0, bh, 1920, h);
        }
        if (lidH > 1) {
          // 上眼睑柔和下垂弧幕（带轻微弧度模拟真实上眼皮！）
          const tg = ctx.createLinearGradient(0, bh, 0, bh + lidH + feather);
          tg.addColorStop(0, 'rgba(0, 0, 0, 1.0)');
          tg.addColorStop(Math.min(0.84, lidH / Math.max(1, lidH + feather)), 'rgba(0, 0, 2, 0.98)');
          tg.addColorStop(1, 'rgba(0, 0, 2, 0)');
          ctx.fillStyle = tg;
          ctx.fillRect(0, bh, 1920, Math.min(h, lidH + feather));

          // 下眼睑柔和上抬弧幕
          const botY = 1080 - bh;
          const bg = ctx.createLinearGradient(0, botY, 0, botY - lidH - feather);
          bg.addColorStop(0, 'rgba(0, 0, 0, 1.0)');
          bg.addColorStop(Math.min(0.84, lidH / Math.max(1, lidH + feather)), 'rgba(0, 0, 2, 0.98)');
          bg.addColorStop(1, 'rgba(0, 0, 2, 0)');
          ctx.fillStyle = bg;
          const bTop = Math.max(bh, botY - lidH - feather);
          ctx.fillRect(0, bTop, 1920, botY - bTop);
        }
        if (close > 0.95) {
          ctx.fillStyle = `rgba(0, 0, 0, ${U.invLerp(0.95, 1.0, close).toFixed(3)})`;
          ctx.fillRect(0, bh, 1920, h);
        }
      }

      ctx.restore();
    }

    // ===================== V12.0 巨神第一人称俯视前景层（Boss POV：暗红蛇影+血瞳压迫 / 第四幕青金逆光惊骇后退！） =====================
    _drawBossPov(ctx, t, bp, lb) {
      const bh = Math.floor(1080 * lb);
      const pulse = U.clamp(bp.pulse || 0, 0, 1);
      const shock = U.clamp(bp.shock || 0, 0, 1);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, bh, 1920, 1080 - bh * 2);
      ctx.clip();
      ctx.globalAlpha = bp.alpha;

      // 1. 妖神暗红深渊视野晕影（shock 惊骇模式时底部冲入刺目青金觉醒逆光！）
      const vg = ctx.createRadialGradient(960, 540, 460, 960, 540, 1180);
      vg.addColorStop(0, 'rgba(60, 0, 20, 0)');
      vg.addColorStop(0.72, `rgba(72, 4, 28, ${(0.26 + pulse * 0.20).toFixed(3)})`);
      vg.addColorStop(1, `rgba(18, 2, 10, ${(0.84 + pulse * 0.12).toFixed(3)})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, bh, 1920, 1080 - bh * 2);

      if (shock > 0.02) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const sg = ctx.createRadialGradient(960, 880, 80, 960, 720, 1080);
        sg.addColorStop(0, `rgba(255, 232, 148, ${(shock * 0.34).toFixed(3)})`);
        sg.addColorStop(0.42, `rgba(88, 232, 255, ${(shock * 0.24).toFixed(3)})`);
        sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = sg;
        ctx.fillRect(0, bh, 1920, 1080 - bh * 2);
        ctx.restore();
      }

      // 2. 顶部左右巨神双蛇首暗影框（shock 时受青金灵压惊骇外扩痉挛！）
      const serImg = MV.IMG.serpent_head;
      if (serImg) {
        const sway = Math.sin(t * 2.4) * 14 + pulse * Math.sin(t * 26) * 8 + shock * Math.sin(t * 44) * 16;
        const recoilOut = shock * 92;
        const glowCol = shock > 0.2
          ? `rgba(110,242,255,${(0.45 + shock * 0.45).toFixed(2)})`
          : `rgba(255,36,96,${(0.45 + pulse * 0.45).toFixed(2)})`;
        ctx.save();
        ctx.globalAlpha = bp.alpha * 0.88;
        ctx.translate(-350 - recoilOut + sway, bh - 34 - shock * 18);
        ctx.rotate(0.24 + pulse * 0.04 - shock * 0.09);
        ctx.scale(2.45, 2.45);
        ctx.filter = `brightness(0.08) contrast(1.6) drop-shadow(0 0 ${14 + Math.round((pulse + shock) * 18)}px ${glowCol})`;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(serImg, 0, 0);
        ctx.restore();

        ctx.save();
        ctx.globalAlpha = bp.alpha * 0.88;
        ctx.translate(2270 + recoilOut - sway, bh - 36 - shock * 18);
        ctx.rotate(-0.24 - pulse * 0.04 + shock * 0.09);
        ctx.scale(-2.45, 2.45);
        ctx.filter = `brightness(0.08) contrast(1.6) drop-shadow(0 0 ${14 + Math.round((pulse + shock) * 18)}px ${glowCol})`;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(serImg, 0, 0);
        ctx.restore();
      }
      ctx.restore();
    }

    // ===================== V12.0 电影级血腥暗红滤镜与锋利溅血暗角层 =====================
    _drawBloodFilter(ctx, t, bf, lb) {
      const bh = Math.floor(1080 * lb);
      const h = 1080 - bh * 2;
      const intensity = U.clamp(bf.intensity || 0.75, 0, 1);
      const hitFlash = U.clamp(bf.hitFlash || 0, 0, 1);
      const hits = Math.max(0, Math.floor(bf.hits || 0));
      const pulse = 0.5 + 0.5 * Math.sin(t * 7.8);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, bh, 1920, h);
      ctx.clip();
      ctx.globalAlpha = bf.alpha;

      // 1. 深腥红高反差电影色调压制（multiply 压暗粉雾、保留中心锐利明暗对比，绝不发灰泛白！）
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      const gTint = Math.round(U.lerp(138, 42, intensity * 0.90));
      const bTint = Math.round(U.lerp(144, 52, intensity * 0.90));
      ctx.fillStyle = `rgba(225, ${gTint}, ${bTint}, ${(0.56 + intensity * 0.28).toFixed(3)})`;
      ctx.fillRect(0, bh, 1920, h);
      ctx.restore();

      // 2. 屏幕四周极深血黑搏动暗角（中心 r<380 保持完全通透清晰，边缘深沉猩红压迫！）
      const innerR = U.lerp(440, 310, intensity * 0.65 + hitFlash * 0.35);
      const vg = ctx.createRadialGradient(960, 540, innerR, 960, 540, 1120);
      vg.addColorStop(0, `rgba(140, 0, 16, ${(hitFlash * 0.16).toFixed(3)})`);
      vg.addColorStop(0.58, `rgba(105, 2, 16, ${(0.18 + intensity * 0.22 + pulse * 0.06 + hitFlash * 0.20).toFixed(3)})`);
      vg.addColorStop(1, `rgba(28, 0, 6, ${(0.86 + intensity * 0.12).toFixed(3)})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, bh, 1920, h);

      // 3. 锋利不规则电影溅血斑痕与边缘下淌血滴（随 hits 1..7 累加在外圈边缘，轮廓锐利真实！）
      const splatCount = Math.min(42, hits * 6);
      for (let i = 0; i < splatCount; i++) {
        const s = 881 + i * 7.13;
        const ang = U.hash(s) * Math.PI * 2;
        const dist = 620 + U.hash(s + 1.1) * 410;
        const sx = 960 + Math.cos(ang) * dist;
        const sy = 540 + Math.sin(ang) * dist * 0.56;
        const rad = 8 + U.hash(s + 2.3) * 24;

        // 锐利不规则主血滴（非模糊大圆点）
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(ang);
        ctx.fillStyle = `rgba(${i % 2 === 0 ? 115 : 148}, 4, 16, ${(0.72 * intensity).toFixed(3)})`;
        ctx.beginPath();
        const lobes = 7;
        for (let k = 0; k <= lobes; k++) {
          const a0 = (k / lobes) * Math.PI * 2;
          const r0 = rad * (0.55 + 0.65 * U.hash(s + 4.1 + k * 2.3));
          const px = Math.cos(a0) * r0 * 1.25;
          const py = Math.sin(a0) * r0 * 0.85;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();

        // 细锐飞溅卫星血点 + 放射血丝
        ctx.strokeStyle = `rgba(138, 5, 18, ${(0.62 * intensity).toFixed(3)})`;
        ctx.lineWidth = 1.6 + (i % 2) * 1.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(rad * (1.8 + U.hash(s + 9.1) * 1.8), (U.hash(s + 9.9) - 0.5) * rad * 0.8);
        ctx.stroke();

        // 卫星小血珠
        for (let d = 0; d < 3; d++) {
          const da = U.hash(s + 12 + d * 3) * Math.PI * 2;
          const dd = rad * (1.3 + U.hash(s + 15 + d * 3) * 1.4);
          const dr = 2.0 + U.hash(s + 18 + d * 3) * 4.5;
          ctx.beginPath();
          ctx.arc(Math.cos(da) * dd, Math.sin(da) * dd, dr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // 部分边缘血滴垂直缓慢下淌血痕
        if (i % 4 === 0 && sy < 720) {
          const dripLen = 28 + U.hash(s + 22) * 85;
          const dg = ctx.createLinearGradient(sx, sy, sx, sy + dripLen);
          dg.addColorStop(0, `rgba(122, 4, 16, ${(0.68 * intensity).toFixed(3)})`);
          dg.addColorStop(1, 'rgba(90, 0, 12, 0)');
          ctx.strokeStyle = dg;
          ctx.lineWidth = 2.6 + (i % 3);
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx, sy + dripLen);
          ctx.stroke();
        }
      }

      ctx.restore();
    }

    // ===================== V5.0 原版「拔刀紫电」全屏黑白对切 + 水平锯齿紫电一闪！ =====================
    _drawIaidoFlash(ctx, t, ia, lb) {
      const bh = Math.floor(1080 * lb);
      const h = 1080 - bh * 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, bh, 1920, h);
      ctx.clip();

      // 1. 瞬间纯黑白上下对切冲击幕（100% 还原原版 move抜刀紫電.png 经典构图！）
      if (ia.splitAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = ia.splitAlpha;
        ctx.fillStyle = '#f8f6ff';
        ctx.fillRect(0, bh, 1920, h * 0.5);
        ctx.fillStyle = '#07050c';
        ctx.fillRect(0, bh + h * 0.5, 1920, h * 0.5);
        // 正中极细冷白刀缝
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 540 - 3, 1920, 6);
        ctx.restore();
      }

      // 2. 横贯整个银幕的极锐利水平妖紫锯齿闪电（直接采用原版 move抜刀紫電2.png 无损像素！）
      const boltImg = MV.IMG.fx_iaido_bolt;
      if (boltImg && ia.boltAlpha > 0.01) {
        const swipe = U.easeOutExpo(U.clamp(ia.swipe || 1, 0, 1));
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = ia.boltAlpha;
        ctx.imageSmoothingEnabled = false;
        ctx.filter = 'drop-shadow(0 0 22px rgba(208, 72, 255, 0.95)) drop-shadow(0 0 8px rgba(255, 255, 255, 0.9))';
        const drawW = 1960 * swipe;
        const drawH = 260 * (0.75 + 0.35 * Math.sin(swipe * Math.PI));
        ctx.drawImage(boltImg, 960 - drawW * 0.5, 540 - drawH * 0.5 + (ia.yOff || 0), drawW, drawH);
        // 第二道微错位亮芯增强电光张力
        ctx.globalAlpha = ia.boltAlpha * 0.55;
        ctx.drawImage(boltImg, 960 - drawW * 0.5, 540 - drawH * 0.32 + (ia.yOff || 0), drawW, drawH * 0.64);
        ctx.restore();
      }

      ctx.restore();
    }

    // ===================== V5.0 原版「破邪救君的日轮」全屏橙金神光圆孔爆燃！ =====================
    _drawSolarBurst(ctx, t, sb, lb) {
      const img = MV.IMG.fx_sun_burst;
      if (!img) return;
      const bh = Math.floor(1080 * lb);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, bh, 1920, 1080 - bh * 2);
      ctx.clip();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = sb.alpha * 0.52;
      ctx.filter = 'blur(10px)';
      const sc = U.lerp(0.95, 1.32, U.easeOutExpo(U.clamp(sb.progress || 0, 0, 1)));
      const dw = 1920 * sc, dh = 1080 * sc;
      ctx.drawImage(img, 960 - dw * 0.5, 440 - dh * 0.5, dw, dh);
      ctx.restore();
    }

    // ===================== 第四幕：原版「活命的暁光２」克制暖炽天光洗礼 + 凌华圣石柔光叠影 =====================
    _drawDawnWash(ctx, t, dw, lb) {
      const bh = Math.floor(1080 * lb);
      const h = 1080 - bh * 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, bh, 1920, h);
      ctx.clip();

      // A. 原版 活命の暁光２ 柔光天晖（screen 混合克制叠加，保留大殿深处参天红柱与角色清晰轮廓！）
      const rayImg = MV.IMG.fx_dawn_ray;
      if (rayImg && dw.rayAlpha > 0.005) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = dw.alpha * dw.rayAlpha * 0.42;
        ctx.filter = 'blur(8px)';
        const sc = 1.04 + Math.sin(t * 0.9) * 0.025;
        const rw = 1920 * sc, rh = 1080 * sc;
        ctx.drawImage(rayImg, 960 - rw * 0.5, 510 - rh * 0.5, rw, rh);
        ctx.restore();
      }

      // B. 顶部穹顶暖金圣辉柔晕（烘托真 3D 朝阳的高级大气散射，绝不糊脸！）
      if (dw.warmGlow > 0.005) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const wg = ctx.createRadialGradient(960, bh + 180, 40, 960, 420, 1180);
        wg.addColorStop(0.0, `rgba(255, 248, 212, ${(dw.alpha * dw.warmGlow * 0.34).toFixed(3)})`);
        wg.addColorStop(0.38, `rgba(255, 198, 96, ${(dw.alpha * dw.warmGlow * 0.18).toFixed(3)})`);
        wg.addColorStop(1.0, 'rgba(255, 140, 40, 0)');
        ctx.fillStyle = wg;
        ctx.fillRect(0, bh, 1920, h);
        ctx.restore();
      }

      // C. 京都凌华圣石托付极简暖金叠影（M4-03 3.5 秒，柔边虚化融入画面右侧偏上，绝不抢戏！）
      if (dw.renkaAlpha > 0.005 && MV.IMG.face_renka_warm) {
        const img = MV.IMG.face_renka_warm;
        const rh = 440;
        const rw = Math.round((img.width / img.height) * rh);
        const rx = 1285, ry = 188 + Math.sin(t * 1.1) * 5;
        if (!this._renkaSoft) {
          const fc = document.createElement('canvas');
          fc.width = rw; fc.height = rh;
          const fg = fc.getContext('2d');
          fg.imageSmoothingEnabled = false;
          fg.drawImage(img, 0, 0, rw, rh);
          fg.globalCompositeOperation = 'destination-in';
          const rm = fg.createRadialGradient(rw * 0.5, rh * 0.44, rw * 0.14, rw * 0.5, rh * 0.48, rw * 0.54);
          rm.addColorStop(0, 'rgba(255,255,255,1)');
          rm.addColorStop(0.62, 'rgba(255,255,255,0.88)');
          rm.addColorStop(1, 'rgba(255,255,255,0)');
          fg.fillStyle = rm;
          fg.fillRect(0, 0, rw, rh);
          this._renkaSoft = fc;
        }
        ctx.save();
        ctx.globalAlpha = dw.alpha * dw.renkaAlpha * 0.82;
        ctx.filter = 'sepia(0.22) brightness(1.08) drop-shadow(0 0 28px rgba(255,220,120,0.72))';
        ctx.drawImage(this._renkaSoft, rx, ry, rw, rh);
        // 凌华暖金忆境柔边光圈
        const rg = ctx.createRadialGradient(960, 540, 380, 960, 540, 1100);
        rg.addColorStop(0, 'rgba(255, 224, 140, 0)');
        rg.addColorStop(1, `rgba(255, 210, 118, ${(dw.renkaAlpha * 0.28).toFixed(3)})`);
        ctx.fillStyle = rg;
        ctx.fillRect(0, bh, 1920, h);
        ctx.restore();
      }

      ctx.restore();
    }

    // ===================== 第五幕：原版隐藏反制技「紫电返」X型锯齿巨雷电离闪切层 =====================
    _drawShidenReturn(ctx, t, sr, lb) {
      const bh = Math.floor(1080 * lb);
      const h = 1080 - bh * 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, bh, 1920, h);
      ctx.clip();
      ctx.globalCompositeOperation = 'lighter';

      const im0 = MV.IMG.fx_shiden_ret_0;
      const im1 = MV.IMG.fx_shiden_ret_1;
      const sw = U.easeOutExpo(U.clamp(sr.swipe || 1, 0, 1));
      if (im0 && sr.a0 > 0.01) {
        ctx.save();
        ctx.globalAlpha = sr.alpha * sr.a0;
        ctx.imageSmoothingEnabled = false;
        ctx.filter = 'drop-shadow(0 0 26px rgba(196, 82, 255, 0.95)) drop-shadow(0 0 10px rgba(120, 240, 255, 0.9))';
        const dw = 1980 * sw, dh = 920 * (0.72 + 0.28 * sw);
        ctx.drawImage(im0, 960 - dw * 0.5, 540 - dh * 0.5, dw, dh);
        ctx.restore();
      }
      if (im1 && sr.a1 > 0.01) {
        ctx.save();
        ctx.globalAlpha = sr.alpha * sr.a1;
        ctx.imageSmoothingEnabled = false;
        ctx.filter = 'drop-shadow(0 0 26px rgba(125, 240, 255, 0.95)) drop-shadow(0 0 12px rgba(220, 100, 255, 0.9))';
        const dw = 1980 * sw, dh = 920 * (0.72 + 0.28 * sw);
        ctx.drawImage(im1, 960 - dw * 0.5, 540 - dh * 0.5, dw, dh);
        ctx.restore();
      }
      ctx.restore();
    }

    // ===================== 第五幕尾声：业叶「遁地·经界」纯白破界 × 晨光灵泉大结局题跋 =====================
    _drawEndingCard(ctx, t, ec, lb) {
      const bh = Math.floor(1080 * lb);
      const h = 1080 - bh * 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, bh, 1920, h);
      ctx.clip();

      // 1. 破晓青空雪峰青山大结局远景（原版 景色.png 丝滑向上摇镜望向青空 + 温暖晨光散景 + 业叶柔光相伴！）
      const bg = MV.IMG.bg_onsen;
      if (bg && ec.onsenAlpha > 0.005) {
        const oa = ec.alpha * ec.onsenAlpha;
        const prog = U.clamp(ec.onsenProg || 0, 0, 1);
        const z = 1.06 + prog * 0.08;
        const dw = 1920 * z;
        const dh = (1920 * (bg.height / bg.width)) * z;
        // 缓慢从山岭向上摇镜至万里晴空（配合最终《妖狐淫刀 · 终》淡金书法题跋！）
        const panY = U.lerp(-140, 20, U.easeInOutSine(prog));
        ctx.save();
        ctx.globalAlpha = oa;
        ctx.imageSmoothingEnabled = false;
        ctx.filter = 'brightness(1.06) saturate(1.12) contrast(1.04)';
        ctx.drawImage(bg, (1920 - dw) * 0.5, (1080 - dh) * 0.5 + panY, dw, dh);
        ctx.restore();

        // 晨曦暖金顶光辉晕
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const sunG = ctx.createRadialGradient(960, bh + 60, 40, 960, 380, 1180);
        sunG.addColorStop(0, `rgba(255, 250, 226, ${(oa * 0.44).toFixed(3)})`);
        sunG.addColorStop(0.50, `rgba(255, 232, 186, ${(oa * 0.16).toFixed(3)})`);
        sunG.addColorStop(1, 'rgba(255, 220, 160, 0)');
        ctx.fillStyle = sunG;
        ctx.fillRect(0, bh, 1920, h);
        ctx.restore();

        // 业叶温柔赞许时画面右侧柔边浅现的仙狐微光相伴身影（随题跋淡出，绝不挡字！）
        const narA = U.clamp(ec.narihaEcho || 0, 0, 1);
        if (narA > 0.01 && MV.IMG.nariha_full) {
          const nim = MV.IMG.nariha_full;
          const nh = 460;
          const nw = Math.round((nim.width / nim.height) * nh);
          if (!this._narihaEndSoft) {
            const fc = document.createElement('canvas');
            fc.width = nw; fc.height = nh;
            const fg = fc.getContext('2d');
            fg.imageSmoothingEnabled = false;
            fg.drawImage(nim, 0, 0, nw, nh);
            fg.globalCompositeOperation = 'destination-in';
            const gm = fg.createLinearGradient(0, 0, 0, nh);
            gm.addColorStop(0.0, 'rgba(255,255,255,1)');
            gm.addColorStop(0.72, 'rgba(255,255,255,0.92)');
            gm.addColorStop(1.0, 'rgba(255,255,255,0)');
            fg.fillStyle = gm;
            fg.fillRect(0, 0, nw, nh);
            this._narihaEndSoft = fc;
          }
          ctx.save();
          ctx.globalAlpha = oa * narA * 0.90;
          ctx.filter = 'drop-shadow(0 0 26px rgba(255, 245, 210, 0.85))';
          ctx.drawImage(this._narihaEndSoft, 1280, 275 + Math.sin(t * 1.1) * 5, nw, nh);
          ctx.restore();
        }

        // 温柔飘升的晨光花瓣微尘
        for (let i = 0; i < 36; i++) {
          const s = 900 + i * 6.71;
          const px = ((U.hash(s) * 1960 + Math.sin(t * 0.55 + s) * 45) % 1960) - 20;
          const py = bh + ((U.hash(s + 1) * h - t * (16 + U.hash(s + 2) * 22) + h * 10) % h);
          const rad = 16 + U.hash(s + 3) * 46;
          const vg = ctx.createRadialGradient(px, py, 2, px, py, rad);
          vg.addColorStop(0, `rgba(255, 254, 244, ${(oa * 0.16).toFixed(3)})`);
          vg.addColorStop(1, 'rgba(255, 250, 236, 0)');
          ctx.fillStyle = vg;
          ctx.beginPath();
          ctx.arc(px, py, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. 业叶「仙术·遁地·经界」原版纯白破界光幕 (fx_shukuchi_white)
      if (ec.warpAlpha > 0.005) {
        const wa = ec.alpha * ec.warpAlpha;
        ctx.save();
        ctx.globalAlpha = wa;
        if (MV.IMG.fx_shukuchi_white) {
          ctx.drawImage(MV.IMG.fx_shukuchi_white, 0, bh, 1920, h);
        }
        ctx.fillStyle = `rgba(248, 252, 255, ${(wa * 0.92).toFixed(3)})`;
        ctx.fillRect(0, bh, 1920, h);
        ctx.restore();
      }

      // 3. 庄严温润的《妖狐淫刀 · 终》大结局题跋
      if (ec.titleAlpha > 0.005) {
        const ta = ec.alpha * ec.titleAlpha;
        ctx.save();
        // 底部微暗托底让白金书法极其清晰雅致
        const bgDim = ctx.createRadialGradient(960, 520, 80, 960, 520, 960);
        bgDim.addColorStop(0, `rgba(10, 14, 24, ${(ta * 0.42).toFixed(3)})`);
        bgDim.addColorStop(1, `rgba(6, 8, 16, ${(ta * 0.72).toFixed(3)})`);
        ctx.fillStyle = bgDim;
        ctx.fillRect(0, bh, 1920, h);

        ctx.globalAlpha = ta;
        ctx.textAlign = 'center';
        ctx.font = '700 68px "Noto Serif SC", "STZhongsong", "SimSun", serif';
        ctx.fillStyle = '#fff9e8';
        ctx.shadowColor = 'rgba(255, 212, 118, 0.78)';
        ctx.shadowBlur = 24;
        ctx.fillText('妖 狐 淫 刀  ·  终', 960, 518);

        // 纤细暖金分隔线
        const lw = 340 * U.easeOutCubic(Math.min(1, ta * 1.4));
        const lg = ctx.createLinearGradient(960 - lw, 548, 960 + lw, 548);
        lg.addColorStop(0, 'rgba(255,232,168,0)');
        lg.addColorStop(0.5, 'rgba(255,232,168,0.88)');
        lg.addColorStop(1, 'rgba(255,232,168,0)');
        ctx.fillStyle = lg;
        ctx.fillRect(960 - lw, 548, lw * 2, 2);

        ctx.shadowBlur = 12;
        ctx.font = '500 24px "Noto Serif SC", "STZhongsong", serif';
        ctx.fillStyle = '#ffe5b2';
        ctx.fillText('五幕终章  ·  青天重明，黎明归来', 960, 596);
        ctx.restore();
      }

      ctx.restore();
    }

    _drawTopDeityFrame(ctx, t, alpha) {
      const serImg = MV.IMG.serpent_head;
      ctx.save();
      ctx.globalAlpha = alpha * 0.92;
      const grad = ctx.createLinearGradient(0, 95, 0, 320);
      grad.addColorStop(0, 'rgba(6, 2, 10, 0.95)');
      grad.addColorStop(0.55, 'rgba(12, 3, 18, 0.45)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 90, 1920, 260);

      if (serImg) {
        const sway = Math.sin(t * 0.85) * 12;
        ctx.save();
        ctx.translate(-405 + sway, 12);
        ctx.rotate(0.26);
        ctx.scale(2.75, 2.75);
        ctx.filter = 'brightness(0.07) contrast(1.5) drop-shadow(0 0 14px rgba(245,50,125,0.52))';
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(serImg, 0, 0);
        ctx.restore();

        ctx.save();
        ctx.translate(2325 - sway, 6);
        ctx.rotate(-0.24);
        ctx.scale(-2.65, 2.65);
        ctx.filter = 'brightness(0.07) contrast(1.5) drop-shadow(0 0 14px rgba(245,50,125,0.48))';
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(serImg, 0, 0);
        ctx.restore();
      }
      ctx.restore();
    }

    _drawActTitle(ctx, t, alpha, info) {
      const cfg = info || {
        kicker: '第 一 幕',
        title: '暗殿孤行 · 巨神现身',
        sub: 'ACT I — THE ABYSSAL SHRINE',
        accent: 'rgba(210, 52, 92, 0.85)',
      };
      ctx.save();
      ctx.globalAlpha = alpha;
      const x = 132, y = 175;
      ctx.fillStyle = cfg.accent || 'rgba(210, 52, 92, 0.85)';
      ctx.fillRect(x - 18, y - 6, 3, 118);

      ctx.font = '600 22px "Noto Serif SC", "Source Han Serif SC", "Songti SC", "SimSun", serif';
      ctx.fillStyle = 'rgba(232, 185, 205, 0.90)';
      ctx.fillText(cfg.kicker, x, y + 18);

      ctx.font = '700 46px "Noto Serif SC", "Source Han Serif SC", "STZhongsong", "SimSun", serif';
      ctx.fillStyle = '#f5e9ef';
      ctx.shadowColor = 'rgba(180, 20, 75, 0.65)';
      ctx.shadowBlur = 18;
      ctx.fillText(cfg.title, x, y + 76);

      ctx.shadowBlur = 0;
      ctx.font = '400 18px "Noto Serif SC", "Microsoft YaHei", serif';
      ctx.fillStyle = 'rgba(185, 175, 198, 0.78)';
      ctx.fillText(cfg.sub, x + 2, y + 108);
      ctx.restore();
    }

    _drawOpeningCredits(ctx, t, spec) {
      const cards = (spec && spec.cards) || [
        {
          t0: 1.20, t1: 6.80, side: 'left',
          kicker: 'ORIGINAL WORK · 原作',
          rows: [
            { role: '游戏原作', name: '《妖狐淫刀》' },
            { role: '原作作者', name: 'ColorJelly（みつかど）' },
          ],
          note: '',
        },
        {
          t0: 7.50, t1: 13.00, side: 'right',
          kicker: 'ADAPTATION & SCENARIO · 改编与剧本',
          rows: [
            { role: '改编', name: 'yaohu' },
            { role: '剧本', name: 'Gemini  ·  yaohu' },
          ],
          note: '',
        },
        {
          t0: 14.00, t1: 21.00, side: 'left',
          kicker: 'PRODUCTION TOOLS · 使用工具',
          rows: [
            { role: '3D 环境生成', name: 'Gemini' },
          ],
          note: 'WebGL2 / Canvas2D 剧场级 3D 引擎与动态分镜',
        },
        {
          t0: 22.80, t1: 29.60, side: 'right',
          kicker: 'SOUND & MUSIC · 声学工程',
          rows: [
            { role: '音效生成', name: 'Spotify Pedalboard · SciPy' },
          ],
          note: '物理声学建模 · 原版 Foley 母带 · Suno AI 终章主题曲',
        },
      ];

      for (let ci = 0; ci < cards.length; ci++) {
        const card = cards[ci];
        if (t < card.t0 || t > card.t1) continue;

        const aIn = U.smoothstep(card.t0, card.t0 + 0.85, t);
        const aOut = 1.0 - U.smoothstep(card.t1 - 0.90, card.t1, t);
        const alpha = aIn * aOut;
        if (alpha <= 0.008) continue;

        const isRight = card.side === 'right';
        const drift = (1.0 - U.easeOutCubic(aIn)) * (isRight ? 22 : -22);
        const anchorX = (isRight ? 1812 : 108) + drift;
        const baseY = isRight ? 124 : 118;
        const barH = card.rows.length > 1 ? 132 : 114;

        ctx.save();
        ctx.globalAlpha = alpha;

        // 柔和羽化墨影托底（无生硬方框，融入暗殿电影银幕气息！）
        const haloX = isRight ? anchorX - 240 : anchorX + 240;
        const halo = ctx.createRadialGradient(haloX, baseY + barH * 0.5, 24, haloX, baseY + barH * 0.5, 390);
        halo.addColorStop(0.0, 'rgba(10, 6, 16, 0.56)');
        halo.addColorStop(0.55, 'rgba(10, 6, 16, 0.24)');
        halo.addColorStop(1.0, 'rgba(10, 6, 16, 0)');
        ctx.fillStyle = halo;
        ctx.fillRect(haloX - 390, baseY - 120, 780, barH + 240);

        // 动态舒展的朱金渐变竖向装饰细线
        const curBarH = barH * U.easeOutCubic(aIn);
        const barX = isRight ? anchorX + 16 : anchorX - 18;
        const barG = ctx.createLinearGradient(0, baseY, 0, baseY + barH);
        barG.addColorStop(0.0, 'rgba(242, 198, 126, 0.92)');
        barG.addColorStop(0.55, 'rgba(218, 72, 112, 0.88)');
        barG.addColorStop(1.0, 'rgba(218, 72, 112, 0.15)');
        ctx.fillStyle = barG;
        ctx.fillRect(barX, baseY, 3, curBarH);

        ctx.textAlign = isRight ? 'right' : 'left';
        ctx.textBaseline = 'top';

        // 顶部小号英中导语 Kicker
        ctx.font = '500 17px "Noto Serif SC", "Microsoft YaHei", serif';
        ctx.fillStyle = 'rgba(236, 198, 146, 0.88)';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.82)';
        ctx.shadowBlur = 10;
        ctx.fillText(card.kicker, anchorX, baseY + 2);

        // 细金分隔线
        const ruleW = 280 * U.easeOutCubic(aIn);
        const rx0 = isRight ? anchorX - ruleW : anchorX;
        const rx1 = isRight ? anchorX : anchorX + ruleW;
        const rg = ctx.createLinearGradient(rx0, 0, rx1, 0);
        rg.addColorStop(isRight ? 0 : 1, 'rgba(240, 198, 132, 0)');
        rg.addColorStop(isRight ? 1 : 0, 'rgba(240, 198, 132, 0.55)');
        ctx.strokeStyle = rg;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(rx0, baseY + 29);
        ctx.lineTo(rx1, baseY + 29);
        ctx.stroke();

        // 主演职员行（职衔淡银灰 + 署名精致暖白宋体，高级电影字幕排版！）
        for (let ri = 0; ri < card.rows.length; ri++) {
          const row = card.rows[ri];
          const ry = baseY + 42 + ri * 46;
          const roleFont = '500 22px "Noto Serif SC", "Songti SC", "Microsoft YaHei", serif';
          const nameFont = '700 32px "Noto Serif SC", "Source Han Serif SC", "Songti SC", "SimSun", serif';

          if (!isRight) {
            ctx.font = roleFont;
            ctx.fillStyle = 'rgba(216, 204, 218, 0.86)';
            ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
            ctx.shadowBlur = 10;
            ctx.fillText(row.role, anchorX, ry + 7);
            const roleW = ctx.measureText(row.role).width;

            ctx.font = nameFont;
            ctx.fillStyle = '#faf3e8';
            ctx.shadowColor = 'rgba(180, 32, 82, 0.45)';
            ctx.shadowBlur = 16;
            ctx.fillText(row.name, anchorX + roleW + 20, ry);
          } else {
            ctx.font = nameFont;
            ctx.fillStyle = '#faf3e8';
            ctx.shadowColor = 'rgba(180, 32, 82, 0.45)';
            ctx.shadowBlur = 16;
            ctx.fillText(row.name, anchorX, ry);
            const nameW = ctx.measureText(row.name).width;

            ctx.font = roleFont;
            ctx.fillStyle = 'rgba(216, 204, 218, 0.86)';
            ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
            ctx.shadowBlur = 10;
            ctx.fillText(row.role, anchorX - nameW - 20, ry + 7);
          }
        }

        // 可选细腻小字技术说明
        if (card.note) {
          ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
          ctx.shadowBlur = 8;
          ctx.font = '400 18px "Noto Serif SC", "Microsoft YaHei", serif';
          ctx.fillStyle = 'rgba(206, 196, 216, 0.82)';
          ctx.fillText(card.note, anchorX, baseY + 42 + card.rows.length * 46 + 4);
        }

        ctx.restore();
      }
    }

    _drawSwordCutin(ctx, t, ci) {
      const calm = MV.IMG.sword_calm;
      const miasma = MV.IMG.sword_miasma;
      if (!calm || !miasma) return;

      const W = 430, H = 430;
      const slideX = U.lerp(2020, 1410, U.easeOutCubic(ci.slide));
      const baseY = 235;
      const vib = ci.vibe || 0;
      const jx = U.shake1(t, 36, 1.3) * 9.5 * vib;
      const jy = U.shake1(t, 41, 4.7) * 9.5 * vib;

      ctx.save();
      ctx.globalAlpha = ci.alpha;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(slideX + 26, baseY);
      ctx.lineTo(slideX + W, baseY);
      ctx.lineTo(slideX + W - 26, baseY + H);
      ctx.lineTo(slideX, baseY + H);
      ctx.closePath();

      const bg = ctx.createLinearGradient(slideX, baseY, slideX + W, baseY + H);
      bg.addColorStop(0, 'rgba(14, 6, 18, 0.94)');
      bg.addColorStop(1, `rgba(${Math.floor(42 + 65 * ci.mix)}, 8, ${Math.floor(28 + 24 * ci.mix)}, 0.94)`);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.clip();

      if (ci.mix > 0.05) {
        ctx.strokeStyle = `rgba(255, 65, 128, ${0.28 * ci.mix})`;
        ctx.lineWidth = 2;
        for (let i = 0; i < 16; i++) {
          const ly = baseY + ((i * 31 + t * 280) % H);
          ctx.beginPath();
          ctx.moveTo(slideX, ly);
          ctx.lineTo(slideX + W, ly);
          ctx.stroke();
        }
      }

      ctx.imageSmoothingEnabled = false;
      const pad = 28;
      const dw = W - pad * 2;
      const dh = H - pad * 2;

      ctx.save();
      ctx.globalAlpha = ci.alpha * (1 - ci.mix * 0.72);
      ctx.drawImage(calm, slideX + pad + jx * 0.5, baseY + pad + jy * 0.5, dw, dh);
      ctx.restore();

      if (ci.mix > 0.01) {
        ctx.save();
        ctx.globalAlpha = ci.alpha * ci.mix;
        ctx.drawImage(miasma, slideX + pad + jx, baseY + pad + jy, dw, dh);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = ci.alpha * ci.mix * (0.28 + 0.18 * Math.sin(t * 28));
        ctx.drawImage(miasma, slideX + pad - jx * 1.4, baseY + pad - jy * 1.4, dw, dh);
        ctx.restore();
      }
      ctx.restore();

      ctx.beginPath();
      ctx.moveTo(slideX + 26, baseY);
      ctx.lineTo(slideX + W, baseY);
      ctx.lineTo(slideX + W - 26, baseY + H);
      ctx.lineTo(slideX, baseY + H);
      ctx.closePath();
      ctx.strokeStyle = ci.mix > 0.3 ? 'rgba(255, 86, 146, 0.92)' : 'rgba(182, 130, 152, 0.75)';
      ctx.lineWidth = 3;
      ctx.shadowColor = 'rgba(255, 45, 115, 0.75)';
      ctx.shadowBlur = 16 * ci.mix;
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(12, 4, 14, 0.88)';
      ctx.fillRect(slideX + 14, baseY + H - 44, 230, 34);
      ctx.font = '600 20px "Noto Serif SC", "Microsoft YaHei", serif';
      ctx.fillStyle = ci.mix > 0.35 ? '#ff7aa8' : '#e4cfd8';
      ctx.fillText(ci.mix > 0.35 ? '妖刀·赤姬  【剧烈共鸣】' : '妖刀·赤姬  【鞘中异动】', slideX + 24, baseY + H - 20);
      ctx.restore();
    }

    _drawBossPlate(ctx, t, bp) {
      const slam = U.easeOutExpo(bp.progress);
      const scale = U.lerp(1.42, 1.0, slam);
      const jAmt = Math.max(0, 1 - bp.progress * 2.2);
      const jx = U.shake1(t, 45, 9.1) * 14 * jAmt;
      const jy = U.shake1(t, 39, 3.7) * 10 * jAmt;

      ctx.save();
      ctx.globalAlpha = bp.alpha;
      const baseX = 112 + jx;
      const baseY = 790 + jy;

      ctx.translate(baseX, baseY);
      ctx.scale(scale, scale);

      const bandGrad = ctx.createLinearGradient(0, 0, 740, 0);
      bandGrad.addColorStop(0, 'rgba(10, 2, 12, 0.92)');
      bandGrad.addColorStop(0.75, 'rgba(42, 6, 26, 0.72)');
      bandGrad.addColorStop(1, 'rgba(42, 6, 26, 0.0)');
      ctx.fillStyle = bandGrad;
      ctx.beginPath();
      ctx.moveTo(-24, -14);
      ctx.lineTo(740, -14);
      ctx.lineTo(685, 134);
      ctx.lineTo(-24, 134);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#e83e74';
      ctx.fillRect(-24, -14, 580 * slam, 3);
      ctx.fillStyle = 'rgba(225, 178, 118, 0.85)';
      ctx.fillRect(-24, 131, 460 * slam, 2);

      ctx.fillStyle = '#a8143c';
      ctx.fillRect(0, 8, 52, 98);
      ctx.strokeStyle = '#ff88b0';
      ctx.lineWidth = 2;
      ctx.strokeRect(3, 11, 46, 92);
      ctx.font = '700 30px "Noto Serif SC", "STZhongsong", "SimSun", serif';
      ctx.fillStyle = '#ffe9f0';
      ctx.fillText('淫', 11, 48);
      ctx.fillText('神', 11, 88);

      ctx.font = '900 72px "Noto Serif SC", "Source Han Serif SC", "STZhongsong", "SimSun", serif';
      ctx.fillStyle = '#fff0f5';
      ctx.shadowColor = 'rgba(255, 36, 112, 0.85)';
      ctx.shadowBlur = 24;
      ctx.fillText('四季津穂琴', 74, 72);

      ctx.shadowBlur = 0;
      ctx.font = '600 24px "Noto Serif SC", "Microsoft YaHei", serif';
      ctx.fillStyle = '#f2a4c2';
      ctx.fillText('大社深处 · 千年秽神  /  SHIKITSUHOKOTO', 78, 114);
      ctx.restore();
    }

    _drawDialogues(ctx, t, letterbox) {
      const list = MV.TL.dialogues;
      const safeBottom = 1080 * (1 - letterbox);

      for (let i = 0; i < list.length; i++) {
        const d = list[i];
        if (t < d.t0 || t > d.t1) continue;
        const alpha = U.window(t, d.t0, d.t1, 0.16, 0.24);
        // V5.0 保底高速打字（>=42字/秒），确保每一句 Boss/主角台词都在 0.6-1.0s 内完整呈现，彻底告别“刚打一半就消失”！
        const effCps = Math.max(d.cps || 28, 42);
        const chars = Math.min(d.text.length, Math.floor((t - d.t0) * effCps) + 2);
        const shown = d.text.slice(0, chars);

        if (d.style === 'subtitle') {
          ctx.save();
          ctx.globalAlpha = alpha;
          // 识别 Boss 神谕字幕（显式 isBoss 或无 speaker/Boss名签，排除拟声词与金色师父回音）
          const isSfxText = shown.indexOf('咔嗒') >= 0 || shown.indexOf('——锵') >= 0;
          const isGoldEcho = d.color === '#fff2cc' || d.color === '#ffe8a8';
          const isBossLine = d.isBoss === true || (d.isBoss !== false && (!d.speaker || d.speaker.indexOf('四季津') >= 0 || d.speaker.indexOf('淫神') >= 0) && !isSfxText && !isGoldEcho);

          // 真 16:9 黄金底字幕安全区（离底 86px，绝不贴底被遮挡，也绝不压挡画面中央角色！）
          const cy = safeBottom - 82;
          const bandH = isBossLine ? 128 : 106;
          const g = ctx.createLinearGradient(0, cy - bandH * 0.56, 0, cy + bandH * 0.52);
          g.addColorStop(0, 'rgba(6, 2, 10, 0.0)');
          g.addColorStop(0.28, isBossLine ? 'rgba(18, 2, 12, 0.84)' : 'rgba(6, 4, 14, 0.78)');
          g.addColorStop(0.75, isBossLine ? 'rgba(18, 2, 12, 0.84)' : 'rgba(6, 4, 14, 0.78)');
          g.addColorStop(1, 'rgba(6, 2, 10, 0.0)');
          ctx.fillStyle = g;
          ctx.fillRect(0, cy - bandH * 0.56, 1920, bandH);

          ctx.textAlign = 'center';
          // Boss 专属尊贵暗绯和风神谕铭签，一眼辨明四季津穗琴开口！
          if (isBossLine) {
            const tagY = cy - 36;
            const tg = ctx.createLinearGradient(760, tagY, 1160, tagY);
            tg.addColorStop(0, 'rgba(255, 92, 146, 0)');
            tg.addColorStop(0.5, 'rgba(255, 92, 146, 0.65)');
            tg.addColorStop(1, 'rgba(255, 92, 146, 0)');
            ctx.fillStyle = tg;
            ctx.fillRect(760, tagY + 8, 400, 1.2);
            ctx.font = '600 18px "Noto Serif SC", "STZhongsong", serif';
            ctx.fillStyle = '#ff98be';
            ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
            ctx.shadowBlur = 8;
            ctx.fillText('— 淫神 · 四季津穂琴 —', 960, tagY);
          }

          ctx.font = '600 33px "Noto Serif SC", "Source Han Serif SC", "STZhongsong", "SimSun", serif';
          ctx.lineJoin = 'round';
          ctx.lineWidth = 5;
          ctx.strokeStyle = 'rgba(6, 2, 10, 0.92)';
          ctx.fillStyle = isBossLine ? '#ffdce9' : (d.color || '#eef8ff');
          ctx.shadowColor = isBossLine ? 'rgba(220, 24, 92, 0.88)' : (d.glow || 'rgba(0, 0, 0, 0.92)');
          ctx.shadowBlur = 14;
          const subLines = shown.split('\n');
          const yBase = isBossLine ? cy + 8 : cy + 4;
          if (subLines.length === 1) {
            ctx.strokeText(subLines[0], 960, yBase);
            ctx.fillText(subLines[0], 960, yBase);
          } else {
            ctx.strokeText(subLines[0], 960, yBase - 14);
            ctx.fillText(subLines[0], 960, yBase - 14);
            ctx.strokeText(subLines[1], 960, yBase + 28);
            ctx.fillText(subLines[1], 960, yBase + 28);
          }
          ctx.restore();
        } else {
          // V4.0 影院级和风半透明暗金剧情对话窗（告别出戏蓝边 RPG 弹窗！）
          const bw = 1120, bh = 172;
          const bx = (1920 - bw) * 0.5;
          const by = safeBottom - bh - 34;

          ctx.save();
          ctx.globalAlpha = alpha;

          const dg = ctx.createLinearGradient(bx, by, bx + bw, by);
          dg.addColorStop(0, 'rgba(8, 5, 14, 0.72)');
          dg.addColorStop(0.5, 'rgba(12, 7, 20, 0.84)');
          dg.addColorStop(1, 'rgba(8, 5, 14, 0.72)');
          ctx.fillStyle = dg;
          ctx.fillRect(bx, by, bw, bh);

          // 顶部与底部极细和风金丝框线（无厚重蓝边！）
          const tg = ctx.createLinearGradient(bx, by, bx + bw, by);
          tg.addColorStop(0, 'rgba(235, 198, 152, 0.08)');
          tg.addColorStop(0.2, 'rgba(235, 198, 152, 0.62)');
          tg.addColorStop(0.8, 'rgba(235, 198, 152, 0.62)');
          tg.addColorStop(1, 'rgba(235, 198, 152, 0.08)');
          ctx.fillStyle = tg;
          ctx.fillRect(bx, by, bw, 1.5);
          ctx.fillRect(bx, by + bh - 1.5, bw, 1.5);
          ctx.fillStyle = 'rgba(235, 180, 142, 0.45)';
          ctx.fillRect(bx, by + 10, 2.5, bh - 20);

          let textX = bx + 42;
          if (d.face && MV.IMG[d.face]) {
            const fImg = MV.IMG[d.face];
            const fh = 144;
            const fw = (fImg.width / fImg.height) * fh;
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(fImg, bx + 22, by + bh - fh - 14, fw, fh);
            textX = bx + 38 + fw + 16;
          }

          if (d.speaker) {
            ctx.font = '700 24px "Noto Serif SC", "Microsoft YaHei", serif';
            ctx.fillStyle = d.speakerColor || '#f2c4d6';
            ctx.fillText(d.speaker, textX, by + 48);
            ctx.fillStyle = 'rgba(235, 185, 198, 0.36)';
            ctx.fillRect(textX, by + 64, 180, 2);
          }

          ctx.font = '500 29px "Noto Serif SC", "Microsoft YaHei", serif';
          ctx.fillStyle = '#f8f2f6';
          const lines = shown.split('\n');
          for (let li = 0; li < lines.length; li++) {
            ctx.fillText(lines[li], textX, by + 108 + li * 42);
          }
          ctx.restore();
        }
      }
    }

    _drawDebugHUD(ctx, state) {
      const shot = MV.TL.shotAt(state.t);
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fillRect(20, 18, 620, 86);
      ctx.strokeStyle = 'rgba(255, 100, 160, 0.7)';
      ctx.strokeRect(20, 18, 620, 86);
      ctx.font = '600 18px Consolas, monospace';
      ctx.fillStyle = '#ffd8e8';
      ctx.fillText(
        `t=${state.t.toFixed(2)}s / ${MV.TL.duration.toFixed(1)}s  [${shot.id}] ${shot.label}`,
        34,
        48
      );
      ctx.fillStyle = '#b9c8e6';
      ctx.fillText(
        `CAM(${state.cam.x.toFixed(0)},${state.cam.y.toFixed(0)},${state.cam.z.toFixed(0)}) -> (${state.cam.tx.toFixed(0)},${state.cam.ty.toFixed(0)},${state.cam.tz.toFixed(0)}) FOV=${state.cam.fov.toFixed(1)}`,
        34,
        80
      );
      ctx.restore();
    }
  }

  MV.OverlayRenderer = OverlayRenderer;
})();
