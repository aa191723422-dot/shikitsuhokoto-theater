#!/usr/bin/env python3
"""
第四幕《金乌焚羽 · 活命的晓光》影院级声学库构建脚本：
- 基于 Spotify Pedalboard + SciPy 物理声学建模 + 原版高精 SE（霊命光 / 破邪 / 剣 等）
- 临时 WAV 全部写入空间充裕的 ./dist\work_sfx_wav，严禁占用 C 盘空间
- 增量合并写入 asset/sfx/ 与 src/assets.js，100% 保留已有 99 组前三幕音效！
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
    Delay,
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
        # 兜底支持已存在于 asset/sfx 的音频
        alt = OUT_SFX / filename
        if alt.exists():
            src = alt
        else:
            raise FileNotFoundError(f'缺失音效文件: {src}')
    tmp_wav = WORK_WAV / (src.stem + '_a4dec.wav')
    cmd = ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', str(src), '-ar', str(SR), '-ac', '2', '-c:a', 'pcm_f32le']
    if max_sec is not None:
        cmd += ['-t', str(max_sec)]
    cmd.append(str(tmp_wav))
    subprocess.run(cmd, check=True)
    data, _ = sf.read(str(tmp_wav), dtype='float32', always_2d=True)
    return data.T


def fade_io(a: np.ndarray, fi: float = 0.01, fo: float = 0.20) -> np.ndarray:
    out = a.copy()
    n = out.shape[1]
    ni = min(n, int(fi * SR))
    no = min(n, int(fo * SR))
    if ni > 1:
        out[:, :ni] *= np.linspace(0.0, 1.0, ni, dtype=np.float32)
    if no > 1:
        out[:, n - no:] *= np.linspace(1.0, 0.0, no, dtype=np.float32)
    return out


def norm_peak(a: np.ndarray, db: float = -1.6) -> np.ndarray:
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
    tau = max(0.08, decay * 0.45)
    freq = f1 + (f0 - f1) * np.exp(-t / tau)
    ph = 2.0 * np.pi * np.cumsum(freq) / SR
    env = (1.0 - np.exp(-t / 0.012)) * np.exp(-t / decay)
    sig = np.sin(ph) * 0.80 + np.sin(ph * 1.5 + 0.2) * 0.14 + np.sin(ph * 0.5) * 0.24
    rng = np.random.default_rng(seed)
    nz = rng.standard_normal(n)
    b, a = signal.butter(3, 140.0 / (SR / 2), btype='low')
    nz = signal.lfilter(b, a, nz) * np.exp(-t / 0.15) * 0.35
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


HALL_SACRED = Pedalboard([
    HighpassFilter(cutoff_frequency_hz=28.0),
    LowpassFilter(cutoff_frequency_hz=9200.0),
    Chorus(rate_hz=0.45, depth=0.18, mix=0.18),
    Compressor(threshold_db=-12.0, ratio=2.6),
    Reverb(room_size=0.95, damping=0.30, wet_level=0.52, dry_level=0.76, width=1.0),
    Limiter(threshold_db=-1.2),
])

HALL_EPIC = Pedalboard([
    HighpassFilter(cutoff_frequency_hz=26.0),
    LowpassFilter(cutoff_frequency_hz=7400.0),
    Compressor(threshold_db=-11.0, ratio=3.0),
    Reverb(room_size=0.90, damping=0.38, wet_level=0.44, dry_level=0.78, width=1.0),
    Limiter(threshold_db=-1.1),
])


def build_all():
    built = []

    # 1. act4_abyss_drone (开场死寂承接：残余单音耳鸣极缓衰减 + 深渊阴风 + 巨神低频压迫呼吸)
    dur = 13.5
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    rng = np.random.default_rng(401)
    # 承接第三幕末尾的极微弱耳鸣，在 2.8s 内自然散尽
    tin_env = np.exp(-t / 1.15) * (t < 3.4)
    tin = (np.sin(2 * np.pi * 3650.0 * t) * 0.055 + np.sin(2 * np.pi * 3653.5 * t) * 0.025) * tin_env
    # 千年空殿阴风带通噪声
    nz = rng.standard_normal(n)
    b, a = signal.butter(3, [90.0 / (SR / 2), 420.0 / (SR / 2)], btype='band')
    wind = signal.lfilter(b, a, nz) * (0.28 + 0.14 * np.sin(2 * np.pi * 0.18 * t))
    # 5.0s 后巨神压境的深沉次声波脉动 (36Hz + 54Hz)
    boss_env = np.clip((t - 4.2) / 3.0, 0.0, 1.0)
    rumble = (np.sin(2 * np.pi * 36.0 * t) * 0.42 + np.sin(2 * np.pi * 54.0 * t) * 0.18) * boss_env * (0.72 + 0.28 * np.sin(2 * np.pi * 0.45 * t))
    c = np.vstack([(tin + wind + rumble).astype(np.float32), (tin * 0.94 + np.roll(wind, 220) + rumble * 0.96).astype(np.float32)])
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.15, 1.4), -4.5), 'act4_abyss_drone')
    built.append('act4_abyss_drone')

    # 2. act4_kinu_defiant_cry (孤鸟逆流俯冲绝唱：清越悲壮凤鸣 + 烈焰破风俯冲)
    cry = load_se('act3_kinu_cry.mp3', 3.0)
    fire = load_se('天炎球２.wav', 2.2)
    wind = load_se('突風.wav', 2.2)
    c = np.zeros((2, int(4.2 * SR)), dtype=np.float32)
    # 稍提半音凸显决绝撕裂感
    cry_hi = Pedalboard([PitchShift(semitones=1.5)])(cry, SR)
    mix_at(c, cry_hi, 0.0, 0.95, 0.0)
    mix_at(c, wind, 0.18, 0.72, -0.2)
    mix_at(c, fire, 0.35, 0.78, 0.15)
    mix_at(c, synth_sub(1.1, 130, 46, 0.35, 402), 0.42, 0.55)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.01, 0.75), -1.3), 'act4_kinu_defiant_cry')
    built.append('act4_kinu_defiant_cry')

    # 3. act4_shield_strain (金乌残焰盾硬扛百丈污秽巨浪 + 火盾裂纹爆溅火星)
    fire1 = load_se('紅蓮１.wav', 2.8)
    tsun = load_se('act3_tsunami_wall.mp3', 3.6)
    crk = load_se('襖破戒.wav', 1.4)
    c = np.zeros((2, int(4.6 * SR)), dtype=np.float32)
    mix_at(c, tsun, 0.0, 0.68, -0.15)
    mix_at(c, fire1, 0.05, 0.85, 0.18)
    mix_at(c, synth_sub(1.6, 88, 34, 0.72, 403), 0.10, 0.72)
    mix_at(c, crk, 1.85, 0.65, 0.12)
    mix_at(c, crk, 3.10, 0.82, -0.12)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.04, 0.75), -1.6), 'act4_shield_strain')
    built.append('act4_shield_strain')

    # 4. act4_dawn_miracle (绝命奥义·活命的晓光：原版 SE/霊命光.wav + 圣殿钟声和弦 + 日冕爆扩 + 毒瘴汽化)
    reimei = load_se('霊命光.wav', 6.5)
    haja = load_se('破邪.wav', 3.2)
    c = np.zeros((2, int(8.2 * SR)), dtype=np.float32)
    # 0.0s 宏大日轮轰然绽放低频暖波 + 圣钟五度和声 (D4, A4, D5, F#5, A5)
    mix_at(c, synth_sub(2.4, 96, 36, 1.15, 404), 0.0, 0.72)
    mix_at(c, reimei, 0.05, 1.05, 0.0)
    mix_at(c, haja, 0.15, 0.58, 0.0)
    mix_at(c, synth_bell_chord(5.2, [293.66, 440.0, 587.33, 739.99, 880.0], decay=2.4), 0.08, 0.52)
    # 2.0s 二次暖炽晓光洗礼和弦 (A4, E5, A5, C#6)
    mix_at(c, synth_bell_chord(4.4, [440.0, 659.25, 880.0, 1108.73], decay=2.2), 2.15, 0.42)
    # 高频细腻毒瘴汽化清辉
    rng2 = np.random.default_rng(405)
    nz2 = rng2.standard_normal(int(4.0 * SR))
    bh, ah = signal.butter(3, [2200.0 / (SR / 2), 7500.0 / (SR / 2)], btype='band')
    sizz = signal.lfilter(bh, ah, nz2) * np.exp(-np.arange(len(nz2)) / (1.8 * SR)) * 0.16
    mix_at(c, np.vstack([sizz, np.roll(sizz, 45)]).astype(np.float32), 0.45, 0.8)
    save_mp3(norm_peak(fade_io(HALL_SACRED(c, SR), 0.015, 1.6), -1.2), 'act4_dawn_miracle')
    built.append('act4_dawn_miracle')

    # 5. act4_dawn_heal (原版双重治愈圣光：霊命光高频叠小回復柔和温暖涌泉)
    heal1 = load_se('小回復.wav', 2.4)
    heal2 = load_se('治癒功.wav', 2.8)
    c = np.zeros((2, int(4.4 * SR)), dtype=np.float32)
    mix_at(c, heal1, 0.0, 0.85, -0.15)
    mix_at(c, heal2, 0.55, 0.80, 0.15)
    mix_at(c, synth_bell_chord(3.4, [523.25, 659.25, 783.99, 1046.5], decay=1.7), 0.12, 0.36)
    save_mp3(norm_peak(fade_io(HALL_SACRED(c, SR), 0.02, 0.9), -2.2), 'act4_dawn_heal')
    built.append('act4_dawn_heal')

    # 6. act4_feather_dissolve (金乌消散星尘 + 式神槽碎铃熄灭 + 尾羽触刃玉石金鸣)
    cry_soft = Pedalboard([PitchShift(semitones=-2.0), LowpassFilter(cutoff_frequency_hz=3800.0)])(load_se('act3_kinu_cry.mp3', 2.0), SR)
    reborn = load_se('blade_reborn.mp3', 3.2)
    chime = load_se('shrine_chime.mp3', 2.4)
    c = np.zeros((2, int(5.2 * SR)), dtype=np.float32)
    mix_at(c, cry_soft, 0.0, 0.48, 0.0)
    # 极清澈的星尘碎铃 (高泛音)
    mix_at(c, chime, 0.85, 0.65, 0.25)
    mix_at(c, synth_bell_chord(3.2, [1174.66, 1760.0, 2349.32], decay=1.35), 1.45, 0.34)
    mix_at(c, reborn, 1.55, 0.88, 0.0)
    save_mp3(norm_peak(fade_io(HALL_SACRED(c, SR), 0.04, 1.0), -1.8), 'act4_feather_dissolve')
    built.append('act4_feather_dissolve')

    # 7. act4_ui_rewind_snap (24 块碎窗时间倒流吸回 + 清脆拼合锁扣 + 满血飙升圣金音阶！)
    shat = load_se('襖破戒.wav', 1.2)
    shat_rev = shat[:, ::-1].copy()
    chime_rev = chime[:, ::-1].copy()
    c = np.zeros((2, int(3.8 * SR)), dtype=np.float32)
    # 0.0s - 1.05s 倒流回吸
    mix_at(c, chime_rev[:, -int(1.05 * SR):], 0.0, 0.62)
    mix_at(c, shat_rev[:, -int(0.95 * SR):], 0.12, 0.55)
    # 1.08s 咔嚓清脆拼合！
    mix_at(c, load_se('剣.wav', 0.6), 1.08, 0.92)
    mix_at(c, synth_sub(0.55, 160, 56, 0.18, 407), 1.08, 0.58)
    # 1.15s - 2.6s 满血妖力圣金琶音上行 (D5 -> F#5 -> A5 -> D6 -> E6)
    arp = [587.33, 739.99, 880.0, 1174.66, 1318.51]
    for idx, f in enumerate(arp):
        mix_at(c, synth_bell_chord(1.6, [f, f * 1.5], decay=0.85), 1.16 + idx * 0.11, 0.42, -0.3 + idx * 0.15)
    save_mp3(norm_peak(fade_io(HALL_SACRED(c, SR), 0.02, 0.75), -1.5), 'act4_ui_rewind_snap')
    built.append('act4_ui_rewind_snap')

    # 8. act4_awakening_surge (踏碎参道古木板 + 青金双焰冲天龙卷灵压爆发 + 太古重鼓！)
    wind_l = load_se('旋風.wav', 3.0)
    fire_l = load_se('紅蓮２.wav', 2.8)
    wood = load_se('襖破戒.wav', 1.0)
    taiko = load_se('taiko_hit.mp3', 1.6)
    c = np.zeros((2, int(4.6 * SR)), dtype=np.float32)
    mix_at(c, taiko, 0.0, 0.95)
    mix_at(c, wood, 0.02, 0.85)
    mix_at(c, synth_sub(1.8, 128, 34, 0.75, 408), 0.0, 0.95)
    mix_at(c, wind_l, 0.08, 0.86, -0.18)
    mix_at(c, fire_l, 0.12, 0.82, 0.18)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.006, 0.85), -1.0), 'act4_awakening_surge')
    built.append('act4_awakening_surge')

    # 9. act4_tentacle_lunge (巨型妖神触手破雾蜿蜒窜出 + 粘稠低吼直扑吞噬昏迷美铃)
    growl = load_se('growl.mp3', 2.4)
    whip = load_se('突風.wav', 1.8)
    slith = load_se('act3_snake_constrict.mp3', 2.6)
    c = np.zeros((2, int(3.8 * SR)), dtype=np.float32)
    mix_at(c, Pedalboard([PitchShift(semitones=-3.5), LowpassFilter(cutoff_frequency_hz=2600.0)])(slith, SR), 0.0, 0.88)
    mix_at(c, Pedalboard([PitchShift(semitones=-4.0)])(growl, SR), 0.22, 0.78, -0.15)
    mix_at(c, whip, 0.35, 0.66, 0.20)
    mix_at(c, synth_sub(1.8, 78, 30, 0.85, 409), 0.05, 0.78)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.03, 0.65), -1.5), 'act4_tentacle_lunge')
    built.append('act4_tentacle_lunge')

    # 10. act4_tentacle_intercept (千钧一发！金乌俯冲烈焰翼斩狠劈巨型触手 + 触手被灼痛惨嚎弾退！)
    slash_f = load_se('act3_flame_dance.mp3', 1.8)
    boom_f = load_se('紅蓮１.wav', 2.2)
    pain = load_se('deity_roar_pain.mp3', 2.2)
    c = np.zeros((2, int(3.4 * SR)), dtype=np.float32)
    mix_at(c, slash_f, 0.0, 0.96)
    mix_at(c, boom_f, 0.04, 0.92, 0.12)
    mix_at(c, synth_sub(0.95, 138, 40, 0.38, 410), 0.0, 0.85)
    mix_at(c, Pedalboard([PitchShift(semitones=2.0), LowpassFilter(cutoff_frequency_hz=4200.0)])(pain, SR), 0.16, 0.68, -0.18)
    save_mp3(norm_peak(fade_io(HALL_EPIC(c, SR), 0.005, 0.65), -1.1), 'act4_tentacle_intercept')
    built.append('act4_tentacle_intercept')

    # 增量合并写入 src/assets.js（100% 保留全部已有前三幕精灵与音效！）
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
    print(f'已生成并合并 {len(built)} 组第四幕工作室音效（总 SFX={len(sfx_map)}, assets.js={js_path.stat().st_size // 1024} KB）')


if __name__ == '__main__':
    build_all()
