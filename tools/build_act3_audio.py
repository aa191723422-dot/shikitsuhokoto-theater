#!/usr/bin/env python3
"""
第三幕《鏖战恶神、现影剑舞与惨烈暗算》影院级战斗声学库构建脚本：
- 基于 Spotify Pedalboard + SciPy 物理声学建模 + 原版高精 Foley/技能音效
- 统一送入“千尺古神殿大教堂声学空间”，宽动态零削波
- 增量合并写入 asset/sfx/ 与 src/assets.js，100% 保留已有第一+二幕 64 组音效！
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
    PeakFilter,
    Compressor,
    Limiter,
    Delay,
    Chorus,
    Distortion,
    PitchShift,
)

SR = 44100
SRC_SE = Path(r'.\.gemini\antigravity\brain\febf7e8a-6a34-43b9-9b87-55638f343040\scratch\yaohu_unpack\Data\SE')
PROJ = Path(r'.')
OUT_SFX = PROJ / 'asset' / 'sfx'
WORK_WAV = PROJ / 'work' / 'sfx_wav'
OUT_SFX.mkdir(parents=True, exist_ok=True)
WORK_WAV.mkdir(parents=True, exist_ok=True)


def load_se(filename: str, max_sec: float = None) -> np.ndarray:
    src = SRC_SE / filename
    if not src.exists():
        raise FileNotFoundError(f'缺失原版音效: {src}')
    tmp_wav = WORK_WAV / (src.stem + '_a3dec.wav')
    cmd = ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', str(src), '-ar', str(SR), '-ac', '2', '-c:a', 'pcm_f32le']
    if max_sec is not None:
        cmd += ['-t', str(max_sec)]
    cmd.append(str(tmp_wav))
    subprocess.run(cmd, check=True)
    data, _ = sf.read(str(tmp_wav), dtype='float32', always_2d=True)
    return data.T


def pad_tail(a: np.ndarray, sec: float) -> np.ndarray:
    return np.concatenate([a, np.zeros((2, int(sec * SR)), dtype=np.float32)], axis=1)


def fade_io(a: np.ndarray, fi: float = 0.008, fo: float = 0.12) -> np.ndarray:
    out = a.copy()
    n = out.shape[1]
    ni = min(n, int(fi * SR))
    no = min(n, int(fo * SR))
    if ni > 1:
        out[:, :ni] *= np.linspace(0.0, 1.0, ni, dtype=np.float32)
    if no > 1:
        out[:, n - no:] *= np.linspace(1.0, 0.0, no, dtype=np.float32)
    return out


def norm_peak(a: np.ndarray, db: float = -1.5) -> np.ndarray:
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
    sig = np.sin(ph) * 0.80 + np.sin(ph * 1.5 + 0.25) * 0.16 + np.sin(ph * 0.5) * 0.22
    rng = np.random.default_rng(seed)
    nz = rng.standard_normal(n)
    b, a = signal.butter(3, 150.0 / (SR / 2), btype='low')
    nz = signal.lfilter(b, a, nz) * np.exp(-t / 0.12) * 0.42
    m = (sig * env + nz).astype(np.float32)
    return np.vstack([m, np.roll(m, 14) * 0.98])


def save_mp3(audio: np.ndarray, key: str) -> Path:
    audio = np.clip(audio, -0.99, 0.99).astype(np.float32)
    wp = WORK_WAV / f'{key}.wav'
    mp = OUT_SFX / f'{key}.mp3'
    sf.write(str(wp), audio.T, SR, subtype='PCM_24')
    subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', str(wp), '-ar', str(SR), '-ac', '2', '-b:a', '192k', str(mp)], check=True)
    return mp


HALL_FAST = Pedalboard([
    HighpassFilter(cutoff_frequency_hz=32.0),
    LowpassFilter(cutoff_frequency_hz=7600.0),
    Compressor(threshold_db=-12.0, ratio=2.8),
    Reverb(room_size=0.82, damping=0.42, wet_level=0.34, dry_level=0.82, width=1.0),
    Limiter(threshold_db=-1.2),
])

HALL_EPIC = Pedalboard([
    HighpassFilter(cutoff_frequency_hz=28.0),
    LowpassFilter(cutoff_frequency_hz=6800.0),
    Compressor(threshold_db=-11.0, ratio=3.2),
    Reverb(room_size=0.92, damping=0.38, wet_level=0.48, dry_level=0.76, width=1.0),
    Limiter(threshold_db=-1.0),
])


def build_all():
    built = []

    # 1. act3_foxfire (狐火/散提灯)
    f1 = load_se('[Effect]Fire1_panop.ogg', 1.6)
    f2 = load_se('天炎球２.wav', 1.4)
    c = np.zeros((2, int(2.2 * SR)), dtype=np.float32)
    mix_at(c, f1, 0.0, 0.85, -0.25)
    mix_at(c, f2, 0.08, 0.55, 0.25)
    save_mp3(norm_peak(fade_io(HALL_FAST(c, SR), 0.006, 0.35), -1.6), 'act3_foxfire')
    built.append('act3_foxfire')

    # 2. act3_blade_slash (高速青天刀斩击)
    s1 = load_se('[Action]Cutting_speedy_Komori.ogg', 1.0)
    s2 = load_se('剣.wav', 0.9)
    c = np.zeros((2, int(1.5 * SR)), dtype=np.float32)
    mix_at(c, s1, 0.0, 0.92)
    mix_at(c, s2, 0.02, 0.65)
    mix_at(c, synth_sub(0.35, 110, 48, 0.14, 11), 0.0, 0.35)
    save_mp3(norm_peak(fade_io(HALL_FAST(c, SR), 0.004, 0.22), -1.4), 'act3_blade_slash')
    built.append('act3_blade_slash')

    # 3. act3_parry_clang (第一人称横刃格挡恶风火星四溅)
    p1 = load_se('剣戟長.wav', 1.6)
    p2 = load_se('[Action]God_sword1_Komori.ogg', 1.8)
    c = np.zeros((2, int(2.4 * SR)), dtype=np.float32)
    mix_at(c, p1, 0.0, 0.95)
    mix_at(c, p2, 0.04, 0.72)
    mix_at(c, synth_sub(0.65, 130, 44, 0.24, 12), 0.0, 0.52)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.004, 0.45), -1.2), 'act3_parry_clang')
    built.append('act3_parry_clang')

    # 4. act3_thunder_colossal (千尺穹顶连环炸雷)
    t1 = load_se('稲妻.wav', 2.4)
    t2 = load_se('[Effect]Thunder1_panop.ogg', 2.8)
    c = np.zeros((2, int(3.8 * SR)), dtype=np.float32)
    mix_at(c, t1, 0.0, 0.90)
    mix_at(c, t2, 0.05, 0.80)
    mix_at(c, synth_sub(1.8, 95, 32, 0.72, 13), 0.0, 0.85)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.005, 0.85), -1.0), 'act3_thunder_colossal')
    built.append('act3_thunder_colossal')

    # 5. act3_blizzard (冰蓝暴风雪吹雪)
    b1 = load_se('[Effect]Storm1_panop.ogg', 2.6)
    b2 = load_se('風_長.mp3', 2.6)
    c = np.zeros((2, int(3.2 * SR)), dtype=np.float32)
    mix_at(c, b1, 0.0, 0.78)
    mix_at(c, Pedalboard([PitchShift(semitones=4.0), HighpassFilter(cutoff_frequency_hz=420.0)])(b2, SR), 0.0, 0.55)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.15, 0.65), -2.0), 'act3_blizzard')
    built.append('act3_blizzard')

    # 6. act3_wind_scythe (旋风镰恶风切割)
    w1 = load_se('旋風.wav', 1.8)
    w2 = load_se('[Action]Cutting_wind1_Komori.ogg', 1.4)
    c = np.zeros((2, int(2.4 * SR)), dtype=np.float32)
    mix_at(c, w1, 0.0, 0.90)
    mix_at(c, w2, 0.05, 0.75)
    bd = Pedalboard([Chorus(rate_hz=4.5, depth=0.45), HighpassFilter(cutoff_frequency_hz=90.0), Reverb(room_size=0.84, wet_level=0.38), Limiter(threshold_db=-1.2)])
    save_mp3(norm_peak(fade_io(bd(c, SR), 0.01, 0.38), -1.4), 'act3_wind_scythe')
    built.append('act3_wind_scythe')

    # 7. act3_stake_pierce (破板突刺大杭突)
    st1 = load_se('大杭突.wav', 1.5)
    st2 = load_se('[Effect]Earthquake1_panop.ogg', 1.2)
    c = np.zeros((2, int(2.2 * SR)), dtype=np.float32)
    mix_at(c, st1, 0.0, 0.95)
    mix_at(c, st2, 0.02, 0.55)
    mix_at(c, synth_sub(0.85, 105, 34, 0.34, 17), 0.0, 0.82)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.004, 0.42), -1.2), 'act3_stake_pierce')
    built.append('act3_stake_pierce')

    # 8. act3_cannon_blast (远程百尺白浊炮)
    ca1 = load_se('白濁砲.wav', 2.2)
    ca2 = load_se('[Effect]WindBlast1_panop.ogg', 1.8)
    c = np.zeros((2, int(2.8 * SR)), dtype=np.float32)
    mix_at(c, ca1, 0.0, 0.92)
    mix_at(c, ca2, 0.08, 0.65)
    mix_at(c, synth_sub(1.4, 88, 30, 0.58, 18), 0.04, 0.78)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.01, 0.55), -1.2), 'act3_cannon_blast')
    built.append('act3_cannon_blast')

    # 9. act3_shiki_summon (式神白蛇/狛犬召唤与护咆)
    sh1 = load_se('[Effect]Mystic1_panop.ogg', 1.8)
    sh2 = load_se('破邪.wav', 1.4)
    c = np.zeros((2, int(2.4 * SR)), dtype=np.float32)
    mix_at(c, sh1, 0.0, 0.85)
    mix_at(c, Pedalboard([PitchShift(semitones=2.0)])(sh2, SR), 0.08, 0.60)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.01, 0.48), -1.5), 'act3_shiki_summon')
    built.append('act3_shiki_summon')

    # 10. act3_fireball_boom (天炎球爆燃火海)
    fb1 = load_se('天炎球２.wav', 2.0)
    fb2 = load_se('[Effect]Bomb1_panop.ogg', 1.8)
    c = np.zeros((2, int(2.8 * SR)), dtype=np.float32)
    mix_at(c, fb1, 0.0, 0.92)
    mix_at(c, fb2, 0.06, 0.78)
    mix_at(c, synth_sub(1.2, 92, 33, 0.48, 20), 0.04, 0.82)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.005, 0.58), -1.2), 'act3_fireball_boom')
    built.append('act3_fireball_boom')

    # 11. act3_kinu_cry (至高火焰神鸟·金乌穿云凤鸣！物理泛音和声啼鸣 + 烈焰展翼)
    dur = 2.8
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    # 凤凰/金乌穿云高频泛音滑翔曲线 (1180Hz -> 1680Hz -> 1420Hz 带细腻颤音)
    vib = 1.0 + 0.024 * np.sin(2 * np.pi * 11.5 * t) * np.clip(t * 2.5, 0, 1)
    f_curve = (1180.0 + 520.0 * np.exp(-((t - 0.34) / 0.28) ** 2) - 210.0 * np.clip((t - 0.55) / 1.4, 0, 1)) * vib
    ph = 2.0 * np.pi * np.cumsum(f_curve) / SR
    env = (1.0 - np.exp(-t / 0.06)) * np.exp(-np.maximum(0.0, t - 0.45) / 0.85)
    cry = (np.sin(ph) * 0.55 + np.sin(ph * 2.0) * 0.30 + np.sin(ph * 3.0) * 0.14 + np.sin(ph * 0.5) * 0.18) * env
    c = np.zeros((2, n), dtype=np.float32)
    c[0] = (cry * 0.58).astype(np.float32)
    c[1] = (np.roll(cry, 42) * 0.58).astype(np.float32)
    mix_at(c, load_se('[Effect]Fire1_panop.ogg', 1.8), 0.0, 0.52)
    mix_at(c, load_se('破邪.wav', 1.8), 0.10, 0.58)
    bd = Pedalboard([HighpassFilter(cutoff_frequency_hz=120.0), LowpassFilter(cutoff_frequency_hz=6200.0), Chorus(rate_hz=2.2, depth=0.3), Reverb(room_size=0.95, damping=0.30, wet_level=0.62, dry_level=0.68), Limiter(threshold_db=-1.2)])
    save_mp3(norm_peak(fade_io(bd(c, SR), 0.02, 0.70), -1.3), 'act3_kinu_cry')
    built.append('act3_kinu_cry')

    # 12. act3_solar_burst (破邪救君的日轮：烈日轰炸 + 温暖治愈圣鸣)
    sb1 = load_se('破邪.wav', 2.2)
    sb2 = load_se('霊命光.wav', 2.2)
    c = np.zeros((2, int(3.2 * SR)), dtype=np.float32)
    mix_at(c, sb1, 0.0, 0.92)
    mix_at(c, sb2, 0.25, 0.72)
    mix_at(c, synth_sub(1.3, 86, 36, 0.52, 22), 0.0, 0.70)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.01, 0.65), -1.2), 'act3_solar_burst')
    built.append('act3_solar_burst')

    # 13. act3_purify_wave (天姬「淫气祛除」3D球面清雾冲击波)
    pw1 = load_se('[Effect]Healing1_panop.ogg', 2.0)
    pw2 = load_se('[Action]God_sword1_Komori.ogg', 2.0)
    pw3 = load_se('[Effect]SHUWAAAN2_panop.ogg', 1.6)
    c = np.zeros((2, int(3.0 * SR)), dtype=np.float32)
    mix_at(c, pw2, 0.0, 0.75)
    mix_at(c, pw3, 0.04, 0.72)
    mix_at(c, pw1, 0.10, 0.85)
    mix_at(c, synth_sub(1.0, 110, 42, 0.38, 23), 0.02, 0.62)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.008, 0.60), -1.3), 'act3_purify_wave')
    built.append('act3_purify_wave')

    # 14. act3_shadow_split (现影分身剥离 + 幻姿残影破风)
    sp1 = load_se('[Effect]SHUWAAAN1_panop.ogg', 1.4)
    sp2 = load_se('[Action]Cutting_wind1_Komori.ogg', 1.2)
    c = np.zeros((2, int(1.9 * SR)), dtype=np.float32)
    mix_at(c, sp1, 0.0, 0.85, -0.35)
    mix_at(c, sp2, 0.06, 0.82, 0.35)
    save_mp3(norm_peak(fade_io(HALL_FAST(c, SR), 0.006, 0.30), -1.5), 'act3_shadow_split')
    built.append('act3_shadow_split')

    # 15. act3_iaido_thunder (双重交叉「拔刀紫电」雷霆居合)
    it1 = load_se('抜刀紫電.wav', 2.0)
    it2 = load_se('抜刀紫電２.wav', 2.0)
    c = np.zeros((2, int(3.0 * SR)), dtype=np.float32)
    mix_at(c, it1, 0.0, 0.95)
    mix_at(c, it2, 0.14, 0.92)
    mix_at(c, synth_sub(1.4, 120, 34, 0.55, 25), 0.06, 0.88)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.004, 0.55), -1.0), 'act3_iaido_thunder')
    built.append('act3_iaido_thunder')

    # 16. act3_flame_dance (保留旧 key，升级为高速炽焰三连斩！)
    fd1 = load_se('焔剣.wav', 0.9)
    fd2 = load_se('焔剣２.wav', 1.2)
    fd3 = load_se('[Effect]Fire1_panop.ogg', 1.0)
    c = np.zeros((2, int(2.2 * SR)), dtype=np.float32)
    mix_at(c, fd1, 0.00, 0.90, -0.45)
    mix_at(c, fd1, 0.16, 0.92, 0.45)
    mix_at(c, fd3, 0.18, 0.55, 0.0)
    mix_at(c, fd2, 0.34, 0.98, 0.0)
    mix_at(c, synth_sub(0.8, 115, 36, 0.35, 26), 0.34, 0.78)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.004, 0.42), -1.0), 'act3_flame_dance')
    built.append('act3_flame_dance')

    # === V7.0 瞬发爆裂 · 原版超高速剑技专用声学组 ===

    # 22. act3_instant_cleave (天地一闪级瞬发重劈！极锐金属拔锋+撕裂高频+深渊重锤)
    ic1 = load_se('天地一閃.wav', 2.0)
    ic2 = load_se('剣.wav', 0.8)
    ic3 = load_se('[Action]God_sword1_Komori.ogg', 1.4)
    c = np.zeros((2, int(2.4 * SR)), dtype=np.float32)
    mix_at(c, Pedalboard([PitchShift(semitones=2.0), HighpassFilter(cutoff_frequency_hz=450.0)])(ic2, SR), 0.0, 0.85, 0.0)
    mix_at(c, ic1, 0.015, 0.98, 0.0)
    mix_at(c, ic3, 0.025, 0.68, 0.0)
    mix_at(c, synth_sub(1.15, 138, 32, 0.42, 41), 0.01, 0.95)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.003, 0.48), -0.9), 'act3_instant_cleave')
    built.append('act3_instant_cleave')

    # 23. act3_counter_double (V9.0 青天贴身瞬发二连斩：0.18s 迅雷交叉双闪斩！)
    cd1 = load_se('[Action]Cutting_speedy_Komori.ogg', 0.45)
    cd2 = load_se('剣.wav', 0.45)
    cd2_hi = Pedalboard([PitchShift(semitones=3.0), HighpassFilter(cutoff_frequency_hz=360.0)])(cd2, SR)
    c = np.zeros((2, int(1.3 * SR)), dtype=np.float32)
    mix_at(c, cd1, 0.00, 0.94, -0.55)
    mix_at(c, cd2_hi, 0.008, 0.78, -0.45)
    mix_at(c, synth_sub(0.24, 132, 48, 0.10, 42), 0.00, 0.56)
    mix_at(c, cd1, 0.18, 0.98, 0.55)
    mix_at(c, cd2_hi, 0.188, 0.88, 0.45)
    mix_at(c, synth_sub(0.38, 145, 40, 0.16, 43), 0.18, 0.76)
    save_mp3(norm_peak(fade_io(HALL_FAST(c, SR), 0.002, 0.24), -1.0), 'act3_counter_double')
    built.append('act3_counter_double')

    # 24. act3_armor_shatter (原作「鎧断ち / 破铠斩」重锋劈裂+紫晶护甲漫天崩碎！)
    as1 = load_se('鎧断ち.wav', 1.5)
    as2 = load_se('hit13.wav', 0.9)
    as3 = load_se('[Action]Cutting_speedy_Komori.ogg', 0.8)
    c = np.zeros((2, int(2.2 * SR)), dtype=np.float32)
    mix_at(c, as3, 0.00, 0.78, -0.2)
    mix_at(c, Pedalboard([PitchShift(semitones=-2.0)])(as1, SR), 0.02, 0.98, 0.0)
    mix_at(c, as2, 0.06, 0.86, 0.25)
    mix_at(c, synth_sub(0.95, 130, 34, 0.36, 44), 0.02, 0.88)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.003, 0.42), -1.0), 'act3_armor_shatter')
    built.append('act3_armor_shatter')

    # 25. act3_wrist_cut (原作「小手打ち / 击手」干脆沉重封招竖切！)
    wc1 = load_se('小手打ち.wav', 1.3)
    wc2 = load_se('剣.wav', 0.7)
    c = np.zeros((2, int(1.6 * SR)), dtype=np.float32)
    mix_at(c, wc2, 0.00, 0.75, -0.15)
    mix_at(c, wc1, 0.02, 0.96, 0.15)
    mix_at(c, synth_sub(0.60, 120, 42, 0.22, 45), 0.02, 0.74)
    save_mp3(norm_peak(fade_io(HALL_FAST(c, SR), 0.003, 0.32), -1.1), 'act3_wrist_cut')
    built.append('act3_wrist_cut')

    # 26. act3_snake_constrict (V8.0 白蛇「絡みつく」3次 0.60s 沉重有力绞杀勒紧！)
    sn1 = load_se('絡みつく.wav', 0.9)
    sn_hi = Pedalboard([PitchShift(semitones=1.0)])(sn1, SR)
    c = np.zeros((2, int(2.6 * SR)), dtype=np.float32)
    for idx_s, ts in enumerate([0.00, 0.60, 1.20]):
        pan = -0.30 if idx_s % 2 == 0 else 0.30
        mix_at(c, sn1 if idx_s < 2 else sn_hi, ts, 0.82 + idx_s * 0.06, pan)
        mix_at(c, synth_sub(0.38, 96 + idx_s * 6, 34, 0.16, 50 + idx_s), ts, 0.62 + idx_s * 0.08)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.005, 0.48), -1.1), 'act3_snake_constrict')
    built.append('act3_snake_constrict')

    # 27. act3_iaido_split (V12.0 从容窒息版原作「抜刀紫電」：0.00s 50ms极速妖紫劈锋 -> 0.54s 滞后清脆纳刀咔哒 -> 0.62s 撕裂空间+连环雷暴轰炸！)
    is1 = load_se('抜刀紫電.wav', 0.44)
    is2 = load_se('抜刀紫電２.wav', 2.2)
    is_th1 = load_se('雷.wav', 2.0)
    is_th2 = load_se('稲妻.wav', 1.8)
    is_click = load_se('剣.wav', 0.22)
    is1_sharp = fade_io(Pedalboard([HighpassFilter(cutoff_frequency_hz=320.0)])(is1, SR), 0.002, 0.14)
    is_sheath = fade_io(Pedalboard([PitchShift(semitones=9.0), HighpassFilter(cutoff_frequency_hz=1800.0)])(is_click, SR), 0.002, 0.08)
    is2_crisp = Pedalboard([PitchShift(semitones=1.0), Distortion(drive_db=3.5), HighpassFilter(cutoff_frequency_hz=90.0)])(is2, SR)
    c = np.zeros((2, int(3.4 * SR)), dtype=np.float32)
    mix_at(c, is1_sharp, 0.00, 1.00, 0.0)
    mix_at(c, synth_sub(0.24, 175, 52, 0.08, 61), 0.00, 0.72)
    # 0.16s ~ 0.53s 刻意留出更令人窒息的真空死寂，0.54s 纳刀扣合清脆“咔哒”！
    mix_at(c, is_sheath, 0.54, 0.96, 0.0)
    # 0.62s 空间上下错位 + 6道妖紫雷柱穿刺撕裂炸裂！
    mix_at(c, is2_crisp, 0.62, 1.00, 0.0)
    mix_at(c, is_th2, 0.625, 0.88, -0.35)
    mix_at(c, is_th1, 0.64, 0.84, 0.35)
    mix_at(c, synth_sub(1.65, 148, 26, 0.58, 62), 0.62, 1.00)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.002, 0.65), -0.8), 'act3_iaido_split')
    built.append('act3_iaido_split')

    # 27B. act3_koma_roar (V11.0 狛犬·卫兽之护咆 真正震慑千尺神殿的兽吼冲击波咆哮！)
    kr_eq = load_se('地鳴り２.wav', 2.2)
    kr_wb = load_se('[Effect]WindBlast1_panop.ogg', 1.8)
    kr_pj = load_se('破邪.wav', 1.6)
    dur_kr = 2.6
    n_kr = int(dur_kr * SR)
    t_kr = np.arange(n_kr, dtype=np.float64) / SR
    roar_f = 112.0 + 108.0 * np.exp(-t_kr / 0.38) + 18.0 * np.sin(2 * np.pi * 28.0 * t_kr)
    roar_ph = 2.0 * np.pi * np.cumsum(roar_f) / SR
    growl_mod = 0.68 + 0.32 * np.sin(2 * np.pi * 44.0 * t_kr)
    roar_env = (1.0 - np.exp(-t_kr / 0.035)) * np.exp(-np.maximum(0.0, t_kr - 0.55) / 0.62)
    roar_raw = (np.sin(roar_ph) * 0.55 + np.sin(roar_ph * 2.0) * 0.38 + np.sin(roar_ph * 3.0) * 0.22 + np.sin(roar_ph * 4.5) * 0.14) * growl_mod * roar_env
    rng_kr = np.random.default_rng(3257)
    roar_nz = rng_kr.standard_normal(n_kr)
    b_bp, a_bp = signal.butter(3, [260.0 / (SR / 2), 1850.0 / (SR / 2)], btype='band')
    roar_air = signal.lfilter(b_bp, a_bp, roar_nz) * roar_env * 0.65
    roar_mono = np.tanh((roar_raw + roar_air) * 2.4).astype(np.float32)
    roar_st = np.vstack([roar_mono, np.roll(roar_mono, 26) * 0.96])
    c = np.zeros((2, n_kr), dtype=np.float32)
    mix_at(c, roar_st, 0.00, 0.96, 0.0)
    mix_at(c, Pedalboard([PitchShift(semitones=-3.0), Distortion(drive_db=5.0)])(kr_eq, SR), 0.02, 0.72, 0.0)
    mix_at(c, kr_wb, 0.04, 0.78, 0.0)
    mix_at(c, kr_pj, 0.08, 0.66, 0.0)
    mix_at(c, synth_sub(1.45, 118, 30, 0.54, 325), 0.00, 0.94)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.004, 0.52), -0.8), 'act3_koma_roar')
    built.append('act3_koma_roar')

    # 27C. act3_blood_pierce (V12.0 血腥多重血矛连击专用：撕裂贯肉+沉重钝击冲击！)
    bp_sp = fade_io(load_se('大杭突.wav', 0.72), 0.002, 0.22)
    bp_hit = fade_io(load_se('hit13.wav', 0.55), 0.002, 0.16)
    c = np.zeros((2, int(1.25 * SR)), dtype=np.float32)
    mix_at(c, Pedalboard([PitchShift(semitones=-1.5), Distortion(drive_db=4.5)])(bp_sp, SR), 0.00, 0.96, 0.0)
    mix_at(c, bp_hit, 0.012, 0.92, 0.0)
    mix_at(c, synth_sub(0.55, 130, 32, 0.22, 189), 0.00, 0.88)
    save_mp3(norm_peak(fade_io(HALL_FAST(c, SR), 0.002, 0.28), -0.9), 'act3_blood_pierce')
    built.append('act3_blood_pierce')

    # 27D. act3_pov_crash (V12.0 第一人称视角被击飞呼啸倒飞 -> 重重摔落地板巨响！)
    pc_wind = load_se('[Effect]WindBlast1_panop.ogg', 1.6)
    pc_kd = load_se('[Effect]Knockdown2_panop.ogg', 1.6)
    pc_eq = load_se('[Effect]Earthquake1_panop.ogg', 1.4)
    c = np.zeros((2, int(3.4 * SR)), dtype=np.float32)
    mix_at(c, Pedalboard([LowpassFilter(cutoff_frequency_hz=1600.0)])(pc_wind, SR), 0.00, 0.72, 0.0)
    # 1.45s 轰然砸落木地板沉闷重击！
    mix_at(c, Pedalboard([LowpassFilter(cutoff_frequency_hz=950.0)])(pc_kd, SR), 1.45, 0.98, 0.0)
    mix_at(c, Pedalboard([LowpassFilter(cutoff_frequency_hz=480.0)])(pc_eq, SR), 1.46, 0.75, 0.0)
    mix_at(c, synth_sub(1.15, 96, 26, 0.44, 203), 1.45, 0.95)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.02, 0.65), -1.0), 'act3_pov_crash')
    built.append('act3_pov_crash')

    # 28. act3_enbu_barrage (V12.0 原作「焔剣仙舞」不加速从容真实节奏 17 波 40 刀声学轨！)
    # 对齐时间轴 91.50s -> 96.65s (偏移 0.00s .. 5.15s)：
    # - Stage 1 单影4刀 (0.00, 0.50, 0.96, 1.42) —— 刀刀舒展清晰！
    # - Stage 2 双影3波6刀 (1.86, 2.20, 2.52) —— 节奏骤然提速！
    # - Stage 3 三影2波6刀 (2.84, 3.14) —— 三影合围！
    # - Stage 4 LOOP×4 极速三影8波24刀 (3.42, 3.63, 3.84, 4.05, 4.26, 4.47, 4.68, 4.89) —— 原作12f狂飙！
    eb_enbu = fade_io(load_se('焔剣２.wav', 0.48), 0.002, 0.14)
    eb_fox = fade_io(load_se('狐火.wav', 0.44), 0.002, 0.14)
    eb_hi = fade_io(Pedalboard([PitchShift(semitones=3.0), HighpassFilter(cutoff_frequency_hz=320.0)])(load_se('焔剣.wav', 0.30), SR), 0.001, 0.09)
    eb_cut = fade_io(Pedalboard([PitchShift(semitones=4.5), HighpassFilter(cutoff_frequency_hz=420.0)])(load_se('[Action]Cutting_speedy_Komori.ogg', 0.24), SR), 0.001, 0.08)
    eb_fire = fade_io(load_se('紅蓮２.wav', 0.62), 0.003, 0.22)
    c = np.zeros((2, int(5.75 * SR)), dtype=np.float32)
    waves = [
        # Stage 1: 单影 4 刀 (从容有力，刀刀清晰)
        (0.00, 1, -0.48, 0.86),
        (0.50, 1,  0.48, 0.88),
        (0.96, 1, -0.25, 0.90),
        (1.42, 1,  0.25, 0.92),
        # Stage 2: 双影 3 波 (6 刀，节奏翻倍！)
        (1.86, 2, -0.55, 0.92),
        (2.20, 2,  0.55, 0.94),
        (2.52, 2,  0.00, 0.96),
        # Stage 3: 三影 2 波 (6 刀，漫天火网！)
        (2.84, 3, -0.45, 0.98),
        (3.14, 3,  0.45, 0.98),
        # Stage 4: 原作 LOOP(4) × 2 波三影 = 8 波 24 刀极限连斩！
        (3.42, 3, -0.60, 0.96),
        (3.63, 3,  0.60, 0.98),
        (3.84, 3, -0.55, 0.98),
        (4.05, 3,  0.55, 1.00),
        (4.26, 3, -0.60, 1.00),
        (4.47, 3,  0.60, 1.00),
        (4.68, 3, -0.50, 1.00),
        (4.89, 3,  0.00, 1.00),
    ]
    for idx_w, (wt, cnt, pan, gn) in enumerate(waves):
        mix_at(c, eb_enbu, wt, gn * 0.92, pan)
        mix_at(c, eb_fox, wt + 0.010, gn * 0.52, -pan * 0.5)
        if cnt >= 2:
            mix_at(c, eb_hi, wt + 0.022, gn * 0.72, -pan * 0.85)
        if cnt >= 3:
            mix_at(c, eb_cut, wt + 0.036, gn * 0.74, 0.0)
        if cnt >= 3 or idx_w in (2, 6):
            mix_at(c, synth_sub(0.24, 126 + idx_w * 2, 38, 0.09, 70 + idx_w), wt, 0.44 + cnt * 0.06)
        if idx_w in (7, 11, 16):
            mix_at(c, eb_fire, wt + 0.015, 0.42, 0.0)
    save_mp3(norm_peak(fade_io(HALL_FAST(c, SR), 0.002, 0.30), -0.8), 'act3_enbu_barrage')
    built.append('act3_enbu_barrage')

    # 31. act3_fireball_quad (V9.0 原作「天炎球」4f炮弹砸穿 + 2f/2f/4f/4f 四连环递增爆燃！)
    fq_hit = fade_io(load_se('天炎球２.wav', 0.9), 0.002, 0.25)
    fq_bm = fade_io(load_se('[Effect]Bomb1_panop.ogg', 0.85), 0.002, 0.25)
    fq_fl = fade_io(load_se('紅蓮２.wav', 1.4), 0.004, 0.45)
    c = np.zeros((2, int(2.6 * SR)), dtype=np.float32)
    quad_t = [(0.00, -0.20, 0.90), (0.08, 0.25, 0.94), (0.18, -0.25, 0.98), (0.30, 0.0, 1.00)]
    for qi, (qt, qpan, qgn) in enumerate(quad_t):
        mix_at(c, fq_hit if qi % 2 == 0 else fq_bm, qt, qgn, qpan)
        mix_at(c, synth_sub(0.45 + qi * 0.18, 125 - qi * 8, 30, 0.16 + qi * 0.08, 91 + qi), qt, 0.65 + qi * 0.10)
    mix_at(c, fq_fl, 0.28, 0.92, 0.0)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.003, 0.52), -0.8), 'act3_fireball_quad')
    built.append('act3_fireball_quad')

    # 32. act3_three_spears_rapid (V9.0 原作「崩宮衝」3f/3f/3f 极速三连穿胸重锤 + 断电真空3.65kHz单音耳鸣！)
    ts_sp = fade_io(load_se('大杭突.wav', 0.55), 0.002, 0.16)
    ts_hit = fade_io(load_se('hit13.wav', 0.45), 0.002, 0.12)
    ts_kd = load_se('[Effect]Knockdown2_panop.ogg', 1.4)
    dur_ts = 6.2
    n_ts = int(dur_ts * SR)
    t_ts = np.arange(n_ts, dtype=np.float64) / SR
    c = np.zeros((2, n_ts), dtype=np.float32)
    # 0.00s 左矛斜穿(3f) -> 0.055s 右矛斜穿(3f) -> 0.110s 正中双矛贯屏终结重锤(3f)！
    mix_at(c, Pedalboard([PitchShift(semitones=2.0)])(ts_sp, SR), 0.000, 0.92, -0.65)
    mix_at(c, ts_hit, 0.005, 0.85, -0.55)
    mix_at(c, synth_sub(0.24, 140, 42, 0.09, 101), 0.000, 0.72)

    mix_at(c, Pedalboard([PitchShift(semitones=1.0)])(ts_sp, SR), 0.055, 0.96, 0.65)
    mix_at(c, ts_hit, 0.060, 0.90, 0.55)
    mix_at(c, synth_sub(0.28, 132, 38, 0.10, 102), 0.055, 0.80)

    mix_at(c, Pedalboard([LowpassFilter(cutoff_frequency_hz=1400.0)])(ts_sp, SR), 0.110, 1.00, 0.0)
    mix_at(c, synth_sub(1.35, 105, 26, 0.52, 103), 0.110, 1.00)
    # 撞地闷响（1.6s 后）
    mix_at(c, Pedalboard([LowpassFilter(cutoff_frequency_hz=820.0)])(ts_kd, SR), 1.60, 0.62, 0.15)
    # 0.24s 后进入影院级惨烈单音耳鸣 Tinnitus（3650Hz 克制不刺耳）
    tin_env = (1.0 - np.exp(-np.maximum(0.0, t_ts - 0.24) / 0.32)) * np.exp(-np.maximum(0.0, t_ts - 0.95) / 2.3) * (t_ts >= 0.24)
    tin = (np.sin(2 * np.pi * 3650.0 * t_ts) * 0.11 + np.sin(2 * np.pi * 3654.0 * t_ts) * 0.05) * tin_env
    c[0] += tin.astype(np.float32)
    c[1] += (tin * 0.94).astype(np.float32)
    bd_ts = Pedalboard([HighpassFilter(cutoff_frequency_hz=26.0), Reverb(room_size=0.90, wet_level=0.30, dry_level=0.84), Limiter(threshold_db=-1.0)])
    save_mp3(norm_peak(fade_io(bd_ts(c, SR), 0.002, 1.0), -1.0), 'act3_three_spears_rapid')
    built.append('act3_three_spears_rapid')

    # 29. act3_enbu_star (空中死寂定格后的清脆赤金十字星闪叮鸣！)
    es1 = load_se('破邪.wav', 0.9)
    n_st = int(0.85 * SR)
    t_st = np.arange(n_st, dtype=np.float64) / SR
    ping = (np.sin(2 * np.pi * 1760 * t_st) * 0.45 + np.sin(2 * np.pi * 2637 * t_st) * 0.35 + np.sin(2 * np.pi * 3520 * t_st) * 0.22) * np.exp(-t_st / 0.18) * (1.0 - np.exp(-t_st / 0.004))
    c = np.zeros((2, n_st), dtype=np.float32)
    c[0] = (ping * 0.72).astype(np.float32)
    c[1] = (np.roll(ping, 16) * 0.72).astype(np.float32)
    mix_at(c, Pedalboard([PitchShift(semitones=7.0), HighpassFilter(cutoff_frequency_hz=800.0)])(es1, SR), 0.0, 0.52)
    save_mp3(norm_peak(fade_io(HALL_FAST(c, SR), 0.002, 0.22), -1.4), 'act3_enbu_star')
    built.append('act3_enbu_star')

    # 30. act3_enbu_finish (原作焰剑终结大斜斩：SE/天地一閃 + SE/紅蓮２ + 毁天灭地熔岩重锤！)
    ef1 = load_se('天地一閃.wav', 2.2)
    ef2 = load_se('紅蓮２.wav', 2.2)
    ef3 = load_se('焔剣２.wav', 1.4)
    c = np.zeros((2, int(3.0 * SR)), dtype=np.float32)
    mix_at(c, ef3, 0.00, 0.85, 0.0)
    mix_at(c, ef1, 0.015, 1.00, 0.0)
    mix_at(c, ef2, 0.035, 0.95, 0.0)
    mix_at(c, synth_sub(1.65, 142, 28, 0.58, 88), 0.01, 0.98)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.003, 0.65), -0.8), 'act3_enbu_finish')
    built.append('act3_enbu_finish')

    # 17. act3_phase2_roar (二阶段狂暴蜕壳山崩巨吼 + 暗红雷暴)
    r1 = load_se('地鳴り２.wav', 3.4)
    r2 = load_se('[Effect]Earthquake1_panop.ogg', 3.0)
    r3 = load_se('雷.wav', 2.4)
    c = np.zeros((2, int(4.6 * SR)), dtype=np.float32)
    mix_at(c, r1, 0.0, 0.95)
    mix_at(c, Pedalboard([PitchShift(semitones=-6.0), Distortion(drive_db=7.0), LowpassFilter(cutoff_frequency_hz=1100.0)])(r2, SR), 0.10, 0.88)
    mix_at(c, r3, 0.25, 0.75)
    mix_at(c, synth_sub(2.6, 98, 28, 1.15, 27), 0.0, 0.95)
    mix_at(c, synth_sub(2.2, 78, 26, 1.05, 28), 0.45, 0.85)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.01, 0.95), -0.9), 'act3_phase2_roar')
    built.append('act3_phase2_roar')

    # 18. act3_tsunami_wall (神门·潮津波 350 单位灭世水墙压顶)
    ts1 = load_se('潮津波.wav', 3.5)
    ts2 = load_se('[Effect]ZAAAA_panop.ogg', 3.0)
    c = np.zeros((2, int(4.4 * SR)), dtype=np.float32)
    mix_at(c, ts1, 0.0, 0.95)
    mix_at(c, Pedalboard([LowpassFilter(cutoff_frequency_hz=2600.0), Chorus(rate_hz=0.8, depth=0.4)])(ts2, SR), 0.08, 0.75)
    mix_at(c, synth_sub(2.8, 72, 27, 1.25, 29), 0.0, 0.85)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.08, 0.85), -1.0), 'act3_tsunami_wall')
    built.append('act3_tsunami_wall')

    # 19. act3_equality_shatter (「歪曲的平等」倒旋咒阵 + 护盾碎裂反噬暴击)
    eq1 = load_se('祝詞.wav', 2.2)
    eq2 = load_se('hit13.wav', 1.2)
    c = np.zeros((2, int(2.6 * SR)), dtype=np.float32)
    mix_at(c, Pedalboard([PitchShift(semitones=-4.5), Distortion(drive_db=4.0)])(eq1, SR), 0.0, 0.92)
    mix_at(c, eq2, 0.45, 0.95)
    mix_at(c, synth_sub(1.1, 145, 34, 0.40, 30), 0.42, 0.88)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.008, 0.48), -1.0), 'act3_equality_shatter')
    built.append('act3_equality_shatter')

    # 20. act3_spear_fatal (神矛·崩宫冲 贴面贯穿重锤 + 3.8kHz 惨烈单音耳鸣 Tinnitus！)
    sp = load_se('大杭突.wav', 1.4)
    kd = load_se('[Effect]Knockdown2_panop.ogg', 1.5)
    dur = 6.2
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    c = np.zeros((2, n), dtype=np.float32)
    mix_at(c, Pedalboard([LowpassFilter(cutoff_frequency_hz=1200.0)])(sp, SR), 0.0, 0.95)
    mix_at(c, synth_sub(1.2, 92, 28, 0.48, 31), 0.0, 0.95)
    mix_at(c, Pedalboard([LowpassFilter(cutoff_frequency_hz=900.0)])(kd, SR), 0.65, 0.62)
    # 精准克制的影院级单音耳鸣 (3650Hz 温和淡入衰减，不刺耳却极度震撼真实！)
    tin_env = (1.0 - np.exp(-np.maximum(0.0, t - 0.12) / 0.35)) * np.exp(-np.maximum(0.0, t - 0.8) / 2.2) * (t >= 0.12)
    tin = (np.sin(2 * np.pi * 3650.0 * t) * 0.11 + np.sin(2 * np.pi * 3654.0 * t) * 0.05) * tin_env
    c[0] += tin.astype(np.float32)
    c[1] += (tin * 0.94).astype(np.float32)
    bd = Pedalboard([HighpassFilter(cutoff_frequency_hz=26.0), Reverb(room_size=0.92, wet_level=0.35, dry_level=0.80), Limiter(threshold_db=-1.2)])
    save_mp3(norm_peak(fade_io(bd(c, SR), 0.004, 1.1), -1.3), 'act3_spear_fatal')
    built.append('act3_spear_fatal')

    # 21. act3_blade_drop (天姬脱手斜插地板清脆绝望金属余颤 + 战斗窗碎裂)
    sw = load_se('[Action]God_sword1_Komori.ogg', 2.4)
    c = np.zeros((2, int(4.2 * SR)), dtype=np.float32)
    mix_at(c, Pedalboard([PitchShift(semitones=-2.5), LowpassFilter(cutoff_frequency_hz=4400.0)])(sw, SR), 0.0, 0.85)
    mix_at(c, synth_sub(0.5, 160, 58, 0.18, 32), 0.0, 0.35)
    bd = Pedalboard([HighpassFilter(cutoff_frequency_hz=60.0), Delay(delay_seconds=0.34, feedback=0.22, mix=0.20), Reverb(room_size=0.96, damping=0.28, wet_level=0.68, dry_level=0.62), Limiter(threshold_db=-1.5)])
    save_mp3(norm_peak(fade_io(bd(c, SR), 0.004, 1.1), -2.0), 'act3_blade_drop')
    built.append('act3_blade_drop')

    # 增量合并写入 src/assets.js（保留全部已有第一+二幕 SFX！）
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
    print(f'已生成并合并 {len(built)} 组第三幕影院级战斗音效（总 SFX={len(sfx_map)}, assets.js={js_path.stat().st_size // 1024} KB）')


if __name__ == '__main__':
    build_all()
