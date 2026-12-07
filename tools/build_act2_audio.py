#!/usr/bin/env python3
"""
第二幕《绝对压制、双线伏笔揭秘与双宝觉醒》专业影院级声音工程（Spotify Pedalboard + 物理声学建模 + 原版真人 Foley）：
生成 10 组全新影院级音效 + 动态低通窒息滤波压制配乐 yomi2_suppress.mp3，并增量合并至 src/assets.js（100% 保留第一幕音效）。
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
OUT_MUSIC = PROJ / 'asset' / 'music'
WORK_WAV = PROJ / 'work' / 'sfx_wav'
OUT_SFX.mkdir(parents=True, exist_ok=True)
WORK_WAV.mkdir(parents=True, exist_ok=True)


def load_audio_stereo(src: Path, max_sec: float = None, start_sec: float = 0.0) -> np.ndarray:
    if not src.exists():
        raise FileNotFoundError(f'缺失音频源: {src}')
    tmp_wav = WORK_WAV / (src.stem + '_a2dec.wav')
    cmd = ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error']
    if start_sec > 0:
        cmd += ['-ss', str(start_sec)]
    cmd += ['-i', str(src), '-ar', str(SR), '-ac', '2', '-c:a', 'pcm_f32le']
    if max_sec is not None:
        cmd += ['-t', str(max_sec)]
    cmd.append(str(tmp_wav))
    subprocess.run(cmd, check=True)
    data, _ = sf.read(str(tmp_wav), dtype='float32', always_2d=True)
    return data.T


def load_se(name: str, max_sec: float = None) -> np.ndarray:
    return load_audio_stereo(SRC_SE / name, max_sec=max_sec)


def fade_io(audio: np.ndarray, fi: float = 0.01, fo: float = 0.1) -> np.ndarray:
    n = audio.shape[1]
    out = audio.copy()
    ni = min(n, int(fi * SR))
    no = min(n, int(fo * SR))
    if ni > 1:
        out[:, :ni] *= np.linspace(0.0, 1.0, ni, dtype=np.float32)
    if no > 1:
        out[:, n - no:] *= np.linspace(1.0, 0.0, no, dtype=np.float32)
    return out


def normalize_peak(audio: np.ndarray, target_db: float = -1.5) -> np.ndarray:
    peak = float(np.max(np.abs(audio)))
    if peak < 1e-7:
        return audio
    return (audio * ((10 ** (target_db / 20.0)) / peak)).astype(np.float32)


def mix_at(canvas: np.ndarray, clip: np.ndarray, start_sec: float, gain: float = 1.0):
    i0 = int(start_sec * SR)
    i1 = min(canvas.shape[1], i0 + clip.shape[1])
    if i1 <= i0:
        return
    canvas[:, i0:i1] += clip[:, : i1 - i0] * gain


def save_mp3(audio: np.ndarray, key: str, out_dir: Path = OUT_SFX, bitrate: str = '192k') -> Path:
    audio = np.clip(audio, -0.99, 0.99).astype(np.float32)
    wav_path = WORK_WAV / f'{key}.wav'
    mp3_path = out_dir / f'{key}.mp3'
    sf.write(str(wav_path), audio.T, SR, subtype='PCM_24')
    subprocess.run(
        ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', str(wav_path), '-ar', str(SR), '-ac', '2', '-b:a', bitrate, str(mp3_path)],
        check=True,
    )
    return mp3_path


def synth_sub_drop(dur: float, f_start: float, f_end: float, decay: float, seed: int = 1) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    tau = max(0.08, decay * 0.45)
    freq = f_end + (f_start - f_end) * np.exp(-t / tau)
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    env = (1.0 - np.exp(-t / 0.012)) * np.exp(-t / decay)
    sig = np.sin(phase) * 0.80 + np.sin(phase * 1.5 + 0.3) * 0.14 + np.sin(phase * 0.5) * 0.24
    rng = np.random.default_rng(seed)
    thud = rng.standard_normal(n)
    b, a = signal.butter(3, 140.0 / (SR / 2), btype='low')
    thud = signal.lfilter(b, a, thud) * np.exp(-t / 0.15) * 0.42
    mono = (sig * env + thud).astype(np.float32)
    return np.vstack([mono, np.roll(mono, 20) * 0.98])


# ===================== 1. M2-01 粉黑神域海啸压顶（压熄勾玉微光） =====================
def make_miasma_surge():
    wave = load_se('潮津波.wav', max_sec=4.0)
    wind = load_se('風_長.mp3', max_sec=5.5)
    sub = synth_sub_drop(3.8, 92.0, 32.0, 1.05, seed=101)
    canvas = np.zeros((2, int(6.2 * SR)), dtype=np.float32)
    mix_at(canvas, sub, 0.0, 1.0)
    mix_at(canvas, wave, 0.04, 0.65)
    mix_at(canvas, wind, 0.0, 0.55)

    board = Pedalboard([
        PitchShift(semitones=-3.0),
        HighpassFilter(cutoff_frequency_hz=28.0),
        LowpassFilter(cutoff_frequency_hz=1100.0),
        PeakFilter(cutoff_frequency_hz=60.0, gain_db=4.5, q=0.9),
        Compressor(threshold_db=-12.0, ratio=3.0),
        Reverb(room_size=0.94, damping=0.45, wet_level=0.62, dry_level=0.65),
        Limiter(threshold_db=-1.5),
    ])
    return save_mp3(normalize_peak(fade_io(board(canvas, SR), 0.04, 1.1), -1.5), 'miasma_surge')


# ===================== 2. M2-02 精力被抽离的阴森反向混响吸扯 + 窒息耳鸣 =====================
def make_drain_whisper():
    curse = load_se('呪い.wav', max_sec=4.2)
    wind = load_se('風_長.mp3', max_sec=7.0)
    # 对 curse 做反向混响（Reverse Reverb），制造恐怖抽吸感！
    rev_src = curse[:, ::-1].copy()
    rev_wet = Pedalboard([
        PitchShift(semitones=-5.0),
        LowpassFilter(cutoff_frequency_hz=900.0),
        Reverb(room_size=0.95, damping=0.40, wet_level=0.85, dry_level=0.20),
    ])(rev_src, SR)
    suck = rev_wet[:, ::-1].copy()

    dur = 7.5
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    # 极细克制的压迫耳鸣底音（1980Hz 微弱纯音，不刺耳，营造眩晕失力感）
    ring_env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.8
    tinnitus = np.sin(2 * np.pi * 1980.0 * t) * ring_env * 0.045
    sub_hum = np.sin(2 * np.pi * 44.0 * t) * ring_env * 0.28

    canvas = np.zeros((2, n), dtype=np.float32)
    mix_at(canvas, wind, 0.0, 0.36)
    mix_at(canvas, suck, 0.6, 0.62)
    canvas[0] += (tinnitus + sub_hum).astype(np.float32)
    canvas[1] += (tinnitus * 0.92 + np.roll(sub_hum, 180)).astype(np.float32)

    board = Pedalboard([
        HighpassFilter(cutoff_frequency_hz=30.0),
        LowpassFilter(cutoff_frequency_hz=2400.0),
        Reverb(room_size=0.92, damping=0.50, wet_level=0.55, dry_level=0.65),
        Limiter(threshold_db=-2.0),
    ])
    return save_mp3(normalize_peak(fade_io(board(canvas, SR), 0.9, 1.4), -3.0), 'drain_whisper')


# ===================== 3. M2-03 外界秘绿之森：业叶月下清越巫女银铃 =====================
def make_shrine_chime():
    dur = 4.8
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    # 真实日本神社巫女古铜铃非整数泛音簇（清冽、空灵、神圣！）
    partials = [(1174.66, 0.45, 2.6), (1760.0, 0.35, 2.2), (2349.32, 0.25, 1.8), (3140.0, 0.16, 1.2), (4698.6, 0.09, 0.8)]
    L = np.zeros(n, dtype=np.float64)
    R = np.zeros(n, dtype=np.float64)
    for hit_t, amp_s in [(0.05, 1.0), (0.36, 0.58)]:
        dt = np.maximum(0.0, t - hit_t)
        mask = (t >= hit_t).astype(np.float64)
        for idx, (f, w, dec) in enumerate(partials):
            env = mask * (1.0 - np.exp(-dt / 0.004)) * np.exp(-dt / dec)
            sL = np.sin(2 * np.pi * f * dt) * env * w * amp_s
            sR = np.sin(2 * np.pi * (f * 1.0025) * dt + 0.4) * env * w * amp_s
            L += sL * 0.45
            R += sR * 0.45

    st = np.vstack([L.astype(np.float32), R.astype(np.float32)])
    board = Pedalboard([
        HighpassFilter(cutoff_frequency_hz=400.0),
        Delay(delay_seconds=0.38, feedback=0.28, mix=0.22),
        Reverb(room_size=0.92, damping=0.25, wet_level=0.68, dry_level=0.65, width=1.0),
        Limiter(threshold_db=-2.0),
    ])
    return save_mp3(normalize_peak(fade_io(board(st, SR), 0.005, 0.8), -2.5), 'shrine_chime')


# ===================== 4. M2-04 加雷兹雪峰温柔暗印融入心口共鸣音 =====================
def make_seal_implant():
    dur = 3.8
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    # 温暖神圣的 D 大调仙狐柔光和弦（D4 + F#4 + A4 + D5）柔和扩散
    env = (1.0 - np.exp(-t / 0.18)) * np.exp(-t / 1.45)
    L = np.zeros(n, dtype=np.float64)
    R = np.zeros(n, dtype=np.float64)
    for f, w in [(293.66, 0.40), (369.99, 0.28), (440.0, 0.32), (587.33, 0.22), (880.0, 0.12)]:
        L += np.sin(2 * np.pi * f * t) * w
        R += np.sin(2 * np.pi * (f * 1.003) * t + 0.6) * w
    st = np.vstack([(L * env * 0.45).astype(np.float32), (R * env * 0.45).astype(np.float32)])
    board = Pedalboard([
        Chorus(rate_hz=0.6, depth=0.3, mix=0.35),
        Reverb(room_size=0.90, damping=0.30, wet_level=0.72, dry_level=0.58),
        Limiter(threshold_db=-2.0),
    ])
    return save_mp3(normalize_peak(fade_io(board(st, SR), 0.05, 0.7), -3.0), 'seal_implant')


# ===================== 5. M2-04 业叶金白九尾封印从巨神体内轰然炸裂！ =====================
def make_seal_shatter():
    haja = load_se('破邪.wav', max_sec=2.8)
    reimei = load_se('霊命光.wav', max_sec=3.6)
    sub = synth_sub_drop(3.8, 108.0, 34.0, 1.05, seed=205)

    dur = 5.4
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    # 宏伟神圣古寺金钟巨响 + 琉璃锁链绷紧泛音
    bell_env = (1.0 - np.exp(-t / 0.01)) * np.exp(-t / 2.6)
    bell = (
        np.sin(2 * np.pi * 146.83 * t) * 0.45
        + np.sin(2 * np.pi * 293.66 * t) * 0.30
        + np.sin(2 * np.pi * 441.2 * t) * 0.22
        + np.sin(2 * np.pi * 736.0 * t) * 0.14
        + np.sin(2 * np.pi * 1178.0 * t) * 0.10
    ) * bell_env

    canvas = np.zeros((2, n), dtype=np.float32)
    mix_at(canvas, sub, 0.0, 1.0)
    mix_at(canvas, haja, 0.0, 0.72)
    mix_at(canvas, reimei, 0.06, 0.65)
    canvas[0] += (bell * 0.55).astype(np.float32)
    canvas[1] += (np.roll(bell, 70) * 0.55).astype(np.float32)

    board = Pedalboard([
        HighpassFilter(cutoff_frequency_hz=28.0),
        LowpassFilter(cutoff_frequency_hz=6800.0),
        PeakFilter(cutoff_frequency_hz=72.0, gain_db=4.0, q=0.9),
        Compressor(threshold_db=-11.0, ratio=3.0),
        Reverb(room_size=0.94, damping=0.32, wet_level=0.58, dry_level=0.76, width=1.0),
        Limiter(threshold_db=-1.0),
    ])
    return save_mp3(normalize_peak(fade_io(board(canvas, SR), 0.005, 1.0), -1.0), 'seal_shatter')


# ===================== 6. M2-05 明翠勾玉翠绿灵光冲霄充能 =====================
def make_jade_charge():
    heal = load_se('妖力回復.wav', max_sec=2.8)
    kanade = load_se('奏.wav', max_sec=2.5)
    dur = 4.4
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    u = t / dur
    env = (u ** 0.75) * (1.0 - np.clip((t - 3.6) / 0.8, 0.0, 1.0))
    # 翡翠晶体上升谐振（E4 -> B5 纯净灵树之光）
    L = np.zeros(n, dtype=np.float64)
    R = np.zeros(n, dtype=np.float64)
    for f0, f1, w in [(329.63, 493.88, 0.35), (493.88, 659.25, 0.30), (659.25, 987.77, 0.22), (987.77, 1480.0, 0.14)]:
        f_t = f0 * ((f1 / f0) ** (u ** 1.15))
        ph = 2 * np.pi * np.cumsum(f_t) / SR
        L += np.sin(ph) * w
        R += np.sin(ph * 1.003 + 0.5) * w

    canvas = np.zeros((2, n), dtype=np.float32)
    canvas[0] = (L * env * 0.42).astype(np.float32)
    canvas[1] = (R * env * 0.42).astype(np.float32)
    mix_at(canvas, heal, 0.05, 0.55)
    mix_at(canvas, kanade, 0.35, 0.42)

    board = Pedalboard([
        HighpassFilter(cutoff_frequency_hz=120.0),
        LowpassFilter(cutoff_frequency_hz=6400.0),
        Chorus(rate_hz=1.2, depth=0.35, mix=0.35),
        Reverb(room_size=0.88, damping=0.28, wet_level=0.62, dry_level=0.68),
        Limiter(threshold_db=-1.5),
    ])
    return save_mp3(normalize_peak(fade_io(board(canvas, SR), 0.08, 0.6), -2.0), 'jade_charge')


# ===================== 7. M2-05 万写宝镜 3D 翻转十倍增幅折射净世光柱！ =====================
def make_mirror_prism():
    jutsu = load_se('術発動.wav', max_sec=2.6)
    haja = load_se('破邪.wav', max_sec=3.0)
    sub = synth_sub_drop(3.4, 120.0, 42.0, 0.85, seed=303)

    dur = 5.2
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    # 圣镜折射宽场水晶光柱和弦（辉煌纯白 A 大调高泛音）
    env = (1.0 - np.exp(-t / 0.04)) * np.exp(-t / 1.95)
    L = np.zeros(n, dtype=np.float64)
    R = np.zeros(n, dtype=np.float64)
    for f, w in [(220.0, 0.30), (440.0, 0.35), (554.37, 0.25), (659.25, 0.28), (880.0, 0.24), (1318.5, 0.16), (1760.0, 0.12)]:
        L += np.sin(2 * np.pi * f * t) * w
        R += np.sin(2 * np.pi * (f * 1.004) * t + 0.8) * w

    canvas = np.zeros((2, n), dtype=np.float32)
    canvas[0] = (L * env * 0.45).astype(np.float32)
    canvas[1] = (R * env * 0.45).astype(np.float32)
    mix_at(canvas, sub, 0.0, 0.85)
    mix_at(canvas, jutsu, 0.0, 0.62)
    mix_at(canvas, haja, 0.08, 0.68)

    board = Pedalboard([
        HighpassFilter(cutoff_frequency_hz=32.0),
        LowpassFilter(cutoff_frequency_hz=8200.0),
        Chorus(rate_hz=1.6, depth=0.35, mix=0.32),
        Reverb(room_size=0.94, damping=0.25, wet_level=0.62, dry_level=0.72, width=1.0),
        Limiter(threshold_db=-1.0),
    ])
    return save_mp3(normalize_peak(fade_io(board(canvas, SR), 0.01, 0.9), -1.2), 'mirror_prism_beam')


# ===================== 8. M2-06 神刀·天姬重铸！青天龙吟剑鸣 =====================
def make_blade_reborn():
    tenchi = load_se('天地一閃.wav', max_sec=3.2)
    godsw = load_se('[Action]God_sword1_Komori.ogg', max_sec=2.4)
    chsw = load_se('[Action]Chinese_blade1_Komori.ogg', max_sec=1.6)
    sub = synth_sub_drop(3.2, 115.0, 38.0, 0.80, seed=404)

    dur = 5.0
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    # 澄澈清越的神刀青天剑吟（金属高频滑振共鸣）
    env = (1.0 - np.exp(-t / 0.02)) * np.exp(-t / 1.85)
    shing = (
        np.sin(2 * np.pi * 587.33 * t) * 0.32
        + np.sin(2 * np.pi * 880.0 * t) * 0.28
        + np.sin(2 * np.pi * 1568.0 * t) * 0.22
        + np.sin(2 * np.pi * 2349.3 * t) * 0.14
    ) * env

    canvas = np.zeros((2, n), dtype=np.float32)
    mix_at(canvas, sub, 0.0, 0.85)
    mix_at(canvas, godsw, 0.0, 0.72)
    mix_at(canvas, tenchi, 0.04, 0.78)
    mix_at(canvas, chsw, 0.12, 0.45)
    canvas[0] += (shing * 0.45).astype(np.float32)
    canvas[1] += (np.roll(shing, 45) * 0.45).astype(np.float32)

    board = Pedalboard([
        HighpassFilter(cutoff_frequency_hz=32.0),
        LowpassFilter(cutoff_frequency_hz=9000.0),
        Compressor(threshold_db=-11.0, ratio=3.0),
        Reverb(room_size=0.92, damping=0.28, wet_level=0.55, dry_level=0.78, width=1.0),
        Limiter(threshold_db=-1.0),
    ])
    return save_mp3(normalize_peak(fade_io(board(canvas, SR), 0.005, 0.9), -1.0), 'blade_reborn')


# ===================== 9. M2-07 巨神扯断封印锁链暴怒轰鸣 =====================
def make_chain_break():
    crash = load_se('がけ崩れ2crash19.wav', max_sec=2.6)
    rock = load_se('岩砕き.wav', max_sec=1.8)
    sub = synth_sub_drop(3.6, 94.0, 32.0, 1.05, seed=505)

    canvas = np.zeros((2, int(4.8 * SR)), dtype=np.float32)
    mix_at(canvas, sub, 0.0, 1.0)
    mix_at(canvas, crash, 0.0, 0.75)
    mix_at(canvas, rock, 0.08, 0.65)
    board = Pedalboard([
        HighpassFilter(cutoff_frequency_hz=26.0),
        LowpassFilter(cutoff_frequency_hz=3200.0),
        Distortion(drive_db=4.0),
        PeakFilter(cutoff_frequency_hz=58.0, gain_db=4.5, q=0.9),
        Reverb(room_size=0.92, damping=0.40, wet_level=0.55, dry_level=0.75),
        Limiter(threshold_db=-1.0),
    ])
    return save_mp3(normalize_peak(fade_io(board(canvas, SR), 0.006, 0.85), -1.2), 'chain_break')


# ===================== 10. M2-08 宏伟终战阵型定格：和风大太鼓重击 =====================
def make_taiko_hit():
    dur = 2.6
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    # 物理大太鼓鼓膜冲击（瞬态 135Hz -> 56Hz + 木鼓腔 195Hz 共振）
    freq = 56.0 + 82.0 * np.exp(-t / 0.055)
    ph = 2 * np.pi * np.cumsum(freq) / SR
    env = (1.0 - np.exp(-t / 0.005)) * np.exp(-t / 0.42)
    skin = np.sin(ph) * 0.82 + np.sin(ph * 1.59) * 0.25 + np.sin(2 * np.pi * 195.0 * t) * np.exp(-t / 0.09) * 0.25
    rng = np.random.default_rng(606)
    slap = rng.standard_normal(n) * np.exp(-t / 0.018) * 0.45
    b, a = signal.butter(2, 1600.0 / (SR / 2), btype='low')
    slap = signal.lfilter(b, a, slap)
    mono = ((skin * env + slap) * 0.85).astype(np.float32)
    st = np.vstack([mono, np.roll(mono, 15)])

    board = Pedalboard([
        HighpassFilter(cutoff_frequency_hz=30.0),
        PeakFilter(cutoff_frequency_hz=68.0, gain_db=4.5, q=1.0),
        Reverb(room_size=0.88, damping=0.42, wet_level=0.48, dry_level=0.82),
        Limiter(threshold_db=-1.0),
    ])
    return save_mp3(normalize_peak(fade_io(board(st, SR), 0.003, 0.45), -1.2), 'taiko_hit')


# ===================== 11. 专属动态水下低通滤波版 yomi2_suppress.mp3（M2-01~02 窒息压制） =====================
def make_yomi2_suppress():
    # 从 yomi2.mp3 第 22 秒（承接第一幕结尾的配乐进程！）截取 31.5 秒
    raw = load_audio_stereo(OUT_MUSIC / 'yomi2.mp3', max_sec=31.5, start_sec=22.0)
    # 生成完全低通窒息版（420Hz 水下耳鸣感）
    muffled = Pedalboard([
        LowpassFilter(cutoff_frequency_hz=420.0),
        Reverb(room_size=0.92, damping=0.65, wet_level=0.55, dry_level=0.55),
    ])(raw, SR)
    # 在 t = 9.0s -> 15.0s 之间平滑交叉过渡至水下窒息滤波，30.6s -> 30.85s 陡然切断静默迎接业叶双线切场！
    n = raw.shape[1]
    t = np.arange(n, dtype=np.float32) / SR
    mix_w = np.clip((t - 9.0) / 6.0, 0.0, 1.0)
    mix_w = mix_w * mix_w * (3.0 - 2.0 * mix_w)
    out = raw * (1.0 - mix_w) + muffled * mix_w
    # 尾部在 30.8s 利落骤切（保留 0.05s 极短防咔哒淡出）
    cut_end = min(n, int(30.9 * SR))
    out = fade_io(out[:, :cut_end], 0.4, 0.08)
    return save_mp3(normalize_peak(out, -2.5), 'yomi2_suppress', out_dir=OUT_MUSIC)


def update_assets_js():
    js_path = PROJ / 'src' / 'assets.js'
    raw = js_path.read_text(encoding='utf-8')
    pref = 'window.MV_ASSETS = '
    payload = json.loads(raw[raw.index(pref) + len(pref) : raw.rindex(';')])
    sfx = payload.get('sfx', {})

    act2_keys = [
        'miasma_surge',
        'drain_whisper',
        'shrine_chime',
        'seal_implant',
        'seal_shatter',
        'jade_charge',
        'mirror_prism_beam',
        'blade_reborn',
        'chain_break',
        'taiko_hit',
    ]
    for k in act2_keys:
        fp = OUT_SFX / f'{k}.mp3'
        if fp.exists():
            sfx[k] = 'data:audio/mpeg;base64,' + base64.b64encode(fp.read_bytes()).decode('ascii')

    payload['sfx'] = sfx
    js_path.write_text(pref + json.dumps(payload, ensure_ascii=False) + ';\n', encoding='utf-8')
    print(f'已增量更新 {js_path}（共 {len(payload["img"])} 图像 + {len(sfx)} 影院级音效，{js_path.stat().st_size // 1024} KB）')


def main():
    print('=== 开始构建第二幕专业影院级音效与动态滤波压制配乐 ===')
    make_miasma_surge();    print('  [OK] miasma_surge')
    make_drain_whisper();   print('  [OK] drain_whisper')
    make_shrine_chime();    print('  [OK] shrine_chime')
    make_seal_implant();    print('  [OK] seal_implant')
    make_seal_shatter();    print('  [OK] seal_shatter')
    make_jade_charge();     print('  [OK] jade_charge')
    make_mirror_prism();    print('  [OK] mirror_prism_beam')
    make_blade_reborn();    print('  [OK] blade_reborn')
    make_chain_break();     print('  [OK] chain_break')
    make_taiko_hit();       print('  [OK] taiko_hit')
    make_yomi2_suppress();  print('  [OK] asset/music/yomi2_suppress.mp3')
    update_assets_js()
    print('=== 第二幕全套专业音频工程制作完成！===')


if __name__ == '__main__':
    main()
