#!/usr/bin/env python3
"""
第五幕《青金爆种 · 神技对轰与终局天地一闪》影院级声学库构建脚本：
- 基于 Spotify Pedalboard + SciPy 物理声学建模 + 原版压箱底 SE（紅蓮１/２/３、天地一閃、隆起、地裂、撃破、地鳴り２、術発動 等）
- 临时 WAV 全部落盘至空间充裕的 ./dist\work_sfx_wav，严禁占用 C 盘
- 增量合并写入 asset/sfx/ 与 src/assets.js，100% 保留前四幕全部 109 组音效与全部贴图！
"""
import base64
import json
import subprocess
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal
from pedalboard import (
    Pedalboard,
    Reverb,
    LowpassFilter,
    HighpassFilter,
    Compressor,
    Limiter,
    Chorus,
    PitchShift,
)

SR = 44100
SRC_SE = Path(r'.\.gemini\antigravity\brain\febf7e8a-6a34-43b9-9b87-55638f343040\scratch\yaohu_unpack\Data\SE')
PROJ = Path(r'.')
OUT_SFX = PROJ / 'asset' / 'sfx'
WORK_WAV = Path(r'./dist\work_sfx_wav')
OUT_SFX.mkdir(parents=True, exist_ok=True)
WORK_WAV.mkdir(parents=True, exist_ok=True)


def load_se(filename: str, max_sec: float = None) -> np.ndarray:
    src = SRC_SE / filename
    if not src.exists():
        alt = OUT_SFX / filename
        if alt.exists():
            src = alt
        else:
            raise FileNotFoundError(f'缺失音效: {src}')
    tmp_wav = WORK_WAV / (src.stem + '_a5dec.wav')
    cmd = ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', str(src), '-ar', str(SR), '-ac', '2', '-c:a', 'pcm_f32le']
    if max_sec is not None:
        cmd += ['-t', str(max_sec)]
    cmd.append(str(tmp_wav))
    subprocess.run(cmd, check=True)
    data, _ = sf.read(str(tmp_wav), dtype='float32', always_2d=True)
    return data.T


def fade_io(a: np.ndarray, fi: float = 0.008, fo: float = 0.22) -> np.ndarray:
    out = a.copy()
    n = out.shape[1]
    ni = min(n, int(fi * SR))
    no = min(n, int(fo * SR))
    if ni > 1:
        out[:, :ni] *= np.linspace(0.0, 1.0, ni, dtype=np.float32)
    if no > 1:
        out[:, n - no:] *= np.linspace(1.0, 0.0, no, dtype=np.float32)
    return out


def norm_peak(a: np.ndarray, db: float = -1.4) -> np.ndarray:
    pk = float(np.max(np.abs(a)))
    if pk < 1e-7:
        return a
    return (a * ((10 ** (db / 20.0)) / pk)).astype(np.float32)


def mix_at(canvas: np.ndarray, clip: np.ndarray, t0: float, gain: float = 1.0, pan: float = 0.0):
    i0 = int(t0 * SR)
    i1 = min(canvas.shape[1], i0 + clip.shape[1])
    if i1 <= i0:
        return
    gL = gain * (1.0 - max(0.0, pan) * 0.65)
    gR = gain * (1.0 + min(0.0, pan) * 0.65)
    canvas[0, i0:i1] += clip[0, : i1 - i0] * gL
    canvas[1, i0:i1] += clip[1, : i1 - i0] * gR


def synth_sub(dur: float, f0: float, f1: float, decay: float, seed: int = 1) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    tau = max(0.06, decay * 0.42)
    freq = f1 + (f0 - f1) * np.exp(-t / tau)
    ph = 2.0 * np.pi * np.cumsum(freq) / SR
    env = (1.0 - np.exp(-t / 0.008)) * np.exp(-t / decay)
    sig = np.sin(ph) * 0.80 + np.sin(ph * 1.5 + 0.2) * 0.14 + np.sin(ph * 0.5) * 0.24
    rng = np.random.default_rng(seed)
    nz = rng.standard_normal(n)
    b, a = signal.butter(3, 150.0 / (SR / 2), btype='low')
    nz = signal.lfilter(b, a, nz) * np.exp(-t / 0.14) * 0.36
    m = (sig * env + nz).astype(np.float32)
    return np.vstack([m, np.roll(m, 14) * 0.98])


def synth_bell_chord(dur: float, freqs, decay: float = 1.8) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    L = np.zeros(n, dtype=np.float64)
    R = np.zeros(n, dtype=np.float64)
    for i, f in enumerate(freqs):
        env = (1.0 - np.exp(-t / 0.006)) * np.exp(-t / (decay * (1.0 - i * 0.08)))
        w = np.sin(2 * np.pi * f * t) * 0.55 + np.sin(2 * np.pi * f * 2.003 * t) * 0.22 + np.sin(2 * np.pi * f * 3.01 * t) * 0.08
        pan = -0.35 + 0.70 * (i / max(1, len(freqs) - 1))
        L += w * env * (1.0 - max(0.0, pan) * 0.5)
        R += w * env * (1.0 + min(0.0, pan) * 0.5)
    return np.vstack([L, R]).astype(np.float32)


def save_mp3(audio: np.ndarray, key: str) -> Path:
    audio = np.clip(audio, -0.99, 0.99).astype(np.float32)
    wp = WORK_WAV / f'{key}.wav'
    mp = OUT_SFX / f'{key}.mp3'
    sf.write(str(wp), audio.T, SR, subtype='PCM_24')
    subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', str(wp), '-ar', str(SR), '-ac', '2', '-b:a', '192k', str(mp)], check=True)
    return mp


HALL_EPIC = Pedalboard([
    HighpassFilter(cutoff_frequency_hz=26.0),
    LowpassFilter(cutoff_frequency_hz=7800.0),
    Compressor(threshold_db=-11.0, ratio=3.0),
    Reverb(room_size=0.90, damping=0.38, wet_level=0.42, dry_level=0.80, width=1.0),
    Limiter(threshold_db=-1.0),
])

HALL_SACRED = Pedalboard([
    HighpassFilter(cutoff_frequency_hz=28.0),
    LowpassFilter(cutoff_frequency_hz=9200.0),
    Chorus(rate_hz=0.45, depth=0.18, mix=0.16),
    Compressor(threshold_db=-12.0, ratio=2.6),
    Reverb(room_size=0.95, damping=0.30, wet_level=0.50, dry_level=0.76, width=1.0),
    Limiter(threshold_db=-1.2),
])


def build_all():
    built = []

    # 1. act5_zankon_pierce (斩魂：青金超音速光枪一举贯穿触手直刺巨神胸口！)
    s1 = load_se('act3_instant_cleave.mp3', 1.6)
    s2 = load_se('剣.wav', 1.0)
    s3 = load_se('破邪.wav', 1.8)
    c = np.zeros((2, int(2.6 * SR)), dtype=np.float32)
    mix_at(c, s2, 0.0, 0.88)
    mix_at(c, s1, 0.12, 1.00)
    mix_at(c, s3, 0.16, 0.65)
    mix_at(c, synth_sub(1.1, 145, 38, 0.36, 501), 0.12, 0.90)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.004, 0.45), -1.1), 'act5_zankon_pierce')
    built.append('act5_zankon_pierce')

    # 2. act5_burst_overdrive (青金爆种全解放 + 金焰现影踏出三色灵压轰鸣！)
    sw = load_se('blade_reborn.mp3', 2.8)
    wn = load_se('旋風.wav', 2.6)
    sh = load_se('act3_shadow_split.mp3', 1.2)
    c = np.zeros((2, int(3.8 * SR)), dtype=np.float32)
    mix_at(c, synth_sub(1.8, 120, 34, 0.82, 502), 0.0, 0.92)
    mix_at(c, sw, 0.04, 0.92)
    mix_at(c, wn, 0.10, 0.78, -0.15)
    mix_at(c, sh, 0.95, 0.94, 0.25)
    mix_at(c, synth_bell_chord(2.4, [440.0, 659.25, 880.0, 1318.51], decay=1.4), 0.08, 0.34)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.008, 0.65), -1.1), 'act5_burst_overdrive')
    built.append('act5_burst_overdrive')

    # 3. act5_quake_surge (敌技·地裂浪：古木碎裂 + 巨岩轰然破土掀天地震！)
    rk1 = load_se('隆起.wav', 2.4)
    rk2 = load_se('bom21(地裂).wav', 2.4)
    c = np.zeros((2, int(3.8 * SR)), dtype=np.float32)
    mix_at(c, rk1, 0.0, 0.95)
    mix_at(c, rk2, 0.22, 0.96, -0.15)
    mix_at(c, rk2, 0.85, 0.82, 0.20)
    mix_at(c, synth_sub(2.2, 92, 28, 1.05, 503), 0.0, 0.95)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.01, 0.65), -1.0), 'act5_quake_surge')
    built.append('act5_quake_surge')

    # 4. act5_shiden_return (紫电返：0.0s 刀脊硬接天雷倒灌蓄能 -> 1.45s X型青紫巨雷十倍奉还核爆！)
    par = load_se('act3_parry_clang.mp3', 1.5)
    th1 = load_se('雷.wav', 1.8)
    ia = load_se('act3_iaido_split.mp3', 2.2)
    c = np.zeros((2, int(4.4 * SR)), dtype=np.float32)
    mix_at(c, par, 0.0, 0.85)
    mix_at(c, Pedalboard([PitchShift(semitones=2.0)])(th1, SR), 0.08, 0.72)
    # 1.45s 反斩核爆！
    mix_at(c, ia, 1.45, 1.00)
    mix_at(c, th1, 1.48, 0.98, 0.18)
    mix_at(c, synth_sub(1.5, 155, 34, 0.58, 504), 1.45, 0.98)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.005, 0.72), -1.0), 'act5_shiden_return')
    built.append('act5_shiden_return')

    # 5. act5_ice_storm (敌技·白魔 × 潮津波：极寒骤冻脆裂 + 7根十丈妖魔冰柱破地凝结！)
    blz = load_se('blizzard_howl.mp3', 3.4)
    tsun = load_se('act3_tsunami_wall.mp3', 3.6)
    brk = load_se('襖破戒.wav', 1.2)
    c = np.zeros((2, int(4.6 * SR)), dtype=np.float32)
    mix_at(c, blz, 0.0, 0.85)
    mix_at(c, Pedalboard([PitchShift(semitones=5.0)])(brk, SR), 0.45, 0.78, -0.25)
    mix_at(c, Pedalboard([PitchShift(semitones=6.5)])(brk, SR), 0.72, 0.82, 0.25)
    mix_at(c, tsun, 0.95, 0.78)
    mix_at(c, synth_sub(2.0, 82, 30, 0.95, 505), 0.50, 0.80)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.03, 0.75), -1.3), 'act5_ice_storm')
    built.append('act5_ice_storm')

    # 6. act5_guren_supernova (红莲焦净三段核爆：0.0s 八方聚束 -> 1.5s 超新星核压缩 -> 3.0s 冰火对波 -> 4.6s 二次红莲灭世爆炸！)
    g1 = load_se('紅蓮１.wav', 2.4)
    g2 = load_se('紅蓮２.wav', 2.6)
    g3 = load_se('紅蓮３.wav', 3.2)
    c = np.zeros((2, int(7.6 * SR)), dtype=np.float32)
    mix_at(c, g1, 0.0, 0.92)
    mix_at(c, g2, 1.50, 0.96)
    mix_at(c, synth_sub(1.8, 95, 38, 0.92, 506), 1.55, 0.84)
    mix_at(c, g3, 3.00, 0.92, -0.15)
    mix_at(c, g3, 4.55, 1.05, 0.10)
    mix_at(c, synth_sub(2.4, 148, 28, 0.95, 507), 4.55, 1.00)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.01, 1.10), -1.0), 'act5_guren_supernova')
    built.append('act5_guren_supernova')

    # 7. act5_ryumyaku_charge (神域·龙脉开放：0.0-4.2s 全殿地脉抽吸轰鸣 -> 4.2s 黑红灭世龙脉巨炮发射！)
    eq = load_se('地鳴り２.wav', 4.5)
    can = load_se('act3_cannon_blast.mp3', 4.0)
    roar = load_se('act3_phase2_roar.mp3', 3.2)
    c = np.zeros((2, int(8.6 * SR)), dtype=np.float32)
    mix_at(c, eq, 0.0, 0.82)
    mix_at(c, roar, 0.55, 0.78)
    # 倒抽吸气蓄能升调低频
    n_up = int(4.2 * SR)
    tu = np.arange(n_up, dtype=np.float64) / SR
    f_up = 34.0 + (tu / 4.2) ** 2 * 145.0
    sw_up = np.sin(2 * np.pi * np.cumsum(f_up) / SR) * ((tu / 4.2) ** 1.6) * 0.55
    mix_at(c, np.vstack([sw_up, sw_up]).astype(np.float32), 0.0, 0.85)
    # 4.20s 灭世巨炮发射！
    mix_at(c, can, 4.20, 1.05)
    mix_at(c, synth_sub(2.8, 130, 26, 1.25, 508), 4.20, 1.00)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.06, 1.1), -1.0), 'act5_ryumyaku_charge')
    built.append('act5_ryumyaku_charge')

    # 8. act5_tenchi_final_cleave (一招定胜负·完全体青金天地一闪！0.0s 破炮斩神 -> 4.92s 清冽纳刀咔哒 -> 5.02s 空间错位劈裂+淫神消亡！)
    tc = load_se('天地一閃.wav', 3.2)
    clv = load_se('act3_instant_cleave.mp3', 2.0)
    sw_click = load_se('剣.wav', 0.45)
    defeat = load_se('撃破.wav', 3.4)
    th2 = load_se('雷.wav', 2.6)
    c = np.zeros((2, int(9.8 * SR)), dtype=np.float32)
    # 0.00s 一刀破开龙脉巨炮直贯巨神！
    mix_at(c, tc, 0.0, 1.08)
    mix_at(c, clv, 0.03, 0.92)
    mix_at(c, synth_sub(2.2, 168, 32, 0.78, 509), 0.0, 0.98)
    # 4.92s 纳刀合鞘极清脆「咔哒」！
    mix_at(c, Pedalboard([HighpassFilter(cutoff_frequency_hz=900.0), PitchShift(semitones=3.5)])(sw_click, SR), 4.92, 0.95)
    # 5.02s 空间错位劈裂 + 四季津穗琴彻底一分为二崩解消亡！
    mix_at(c, th2, 5.02, 1.00)
    mix_at(c, defeat, 5.08, 1.02)
    mix_at(c, synth_sub(3.0, 145, 24, 1.35, 510), 5.02, 1.00)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.003, 1.4), -0.9), 'act5_tenchi_final_cleave')
    built.append('act5_tenchi_final_cleave')

    # 9. act5_domain_collapse (神域自毁崩塌：深渊地鸣 + 柱梁连环断裂坠落！)
    rum = load_se('地鳴り２.wav', 6.5)
    bm = load_se('bom21(地裂).wav', 2.4)
    c = np.zeros((2, int(8.0 * SR)), dtype=np.float32)
    mix_at(c, rum, 0.0, 0.85)
    mix_at(c, bm, 0.40, 0.88, -0.25)
    mix_at(c, bm, 2.60, 0.80, 0.25)
    mix_at(c, bm, 5.10, 0.86, -0.10)
    mix_at(c, synth_sub(2.4, 72, 24, 1.3, 511), 0.40, 0.85)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.08, 1.2), -1.8), 'act5_domain_collapse')
    built.append('act5_domain_collapse')

    # 10. act5_nariha_warp (业叶仙狐破界降临·仙术遁地经界：清越仙铃 + 破界圣光 + 灵泉柔和微风！)
    cast = load_se('術発動.wav', 2.2)
    chime = load_se('shrine_chime.mp3', 2.4)
    c = np.zeros((2, int(5.4 * SR)), dtype=np.float32)
    mix_at(c, chime, 0.0, 0.78)
    mix_at(c, cast, 0.18, 0.92)
    mix_at(c, synth_bell_chord(4.4, [392.0, 587.33, 783.99, 987.77, 1174.66], decay=2.2), 0.12, 0.48)
    save_mp3(norm_peak(fade_io(HALL_SACRED(c, SR), 0.02, 1.3), -1.6), 'act5_nariha_warp')
    built.append('act5_nariha_warp')

    # 增量合并写入 src/assets.js
    js_path = PROJ / 'src' / 'assets.js'
    raw = js_path.read_text(encoding='utf-8')
    prefix = 'window.MV_ASSETS = '
    payload = json.loads(raw[raw.index(prefix) + len(prefix) : raw.rindex(';')])
    sfx_map = payload.get('sfx', {})
    for k in built:
        fp = OUT_SFX / f'{k}.mp3'
        sfx_map[k] = 'data:audio/mpeg;base64,' + base64.b64encode(fp.read_bytes()).decode('ascii')
    payload['sfx'] = sfx_map
    js_path.write_text(prefix + json.dumps(payload, ensure_ascii=False) + ';\n', encoding='utf-8')
    print(f'已生成并合并 {len(built)} 组第五幕终战工作室音效（总 SFX={len(sfx_map)}, assets.js={js_path.stat().st_size // 1024} KB）')


if __name__ == '__main__':
    build_all()
