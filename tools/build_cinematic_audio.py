#!/usr/bin/env python3
"""
第一幕 V2 专业影院级电影声音设计与母带处理流水线：
- 使用 Spotify Pedalboard (C++ 工作室级 DAW 混响/滤波/压缩/移调/限幅引擎)
- 结合物理声学建模（次声波 Sub-Drop、深渊建筑 Drone、胸腔心跳、恐怖弦乐 Riser、暗黑巨神铜管 Braaam）
- 融合原版游戏最写实的真人录制 Foley 素材（Komori / Isooki 脚步、古门、地震落石、神刀轻鸣、长风）
- 全部统一送入“宏伟古神社深渊巨殿”声学空间并重新打包至 asset/sfx/ 与 src/assets.js。
"""
import base64
import io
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
    Gain,
    PitchShift,
)

SR = 44100
SRC_SE = Path(r'.\.gemini\antigravity\brain\febf7e8a-6a34-43b9-9b87-55638f343040\scratch\yaohu_unpack\Data\SE')
PROJ = Path(r'.')
OUT_SFX = PROJ / 'asset' / 'sfx'
WORK_WAV = PROJ / 'work' / 'sfx_wav'
OUT_SFX.mkdir(parents=True, exist_ok=True)
WORK_WAV.mkdir(parents=True, exist_ok=True)


def load_se_stereo(filename: str, max_sec: float = None) -> np.ndarray:
    """用 ffmpeg 解码任意原版 SE 为 44.1kHz float32 立体声 (2, N)。"""
    src = SRC_SE / filename
    if not src.exists():
        raise FileNotFoundError(f'缺失原版音效: {src}')
    tmp_wav = WORK_WAV / (src.stem + '_dec.wav')
    cmd = ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', str(src), '-ar', str(SR), '-ac', '2', '-c:a', 'pcm_f32le']
    if max_sec is not None:
        cmd += ['-t', str(max_sec)]
    cmd.append(str(tmp_wav))
    subprocess.run(cmd, check=True)
    data, _ = sf.read(str(tmp_wav), dtype='float32', always_2d=True)
    return data.T  # shape: (2, N)


def pad_tail(audio: np.ndarray, tail_sec: float) -> np.ndarray:
    pad = np.zeros((audio.shape[0], int(tail_sec * SR)), dtype=np.float32)
    return np.concatenate([audio, pad], axis=1)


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
    gain = (10 ** (target_db / 20.0)) / peak
    return (audio * gain).astype(np.float32)


def mix_at(canvas: np.ndarray, clip: np.ndarray, start_sec: float, gain: float = 1.0):
    i0 = int(start_sec * SR)
    i1 = min(canvas.shape[1], i0 + clip.shape[1])
    if i1 <= i0:
        return
    canvas[:, i0:i1] += clip[:, : i1 - i0] * gain


def save_mp3(audio: np.ndarray, key: str, bitrate: str = '192k') -> Path:
    audio = np.clip(audio, -0.99, 0.99).astype(np.float32)
    wav_path = WORK_WAV / f'{key}.wav'
    mp3_path = OUT_SFX / f'{key}.mp3'
    sf.write(str(wav_path), audio.T, SR, subtype='PCM_24')
    subprocess.run(
        ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', str(wav_path), '-ar', str(SR), '-ac', '2', '-b:a', bitrate, str(mp3_path)],
        check=True,
    )
    return mp3_path


def synth_sub_drop(dur: float, f_start: float, f_end: float, decay: float, seed: int = 1) -> np.ndarray:
    """物理次声波重锤冲击（圆润厚重低频下坠，无电子毛刺）"""
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    # 指数扫频相位精确积分
    tau = max(0.08, decay * 0.45)
    freq = f_end + (f_start - f_end) * np.exp(-t / tau)
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    env = (1.0 - np.exp(-t / 0.012)) * np.exp(-t / decay)
    sig = np.sin(phase) * 0.78 + np.sin(phase * 1.5 + 0.3) * 0.16 + np.sin(phase * 0.5) * 0.25
    # 极细低频空气冲击噪底
    rng = np.random.default_rng(seed)
    thud_noise = rng.standard_normal(n)
    b, a = signal.butter(3, 140.0 / (SR / 2), btype='low')
    thud_noise = signal.lfilter(b, a, thud_noise) * np.exp(-t / 0.14) * 0.45
    mono = (sig * env + thud_noise).astype(np.float32)
    # 立体声极微相位宽度
    st = np.vstack([mono, np.roll(mono, 18) * 0.98])
    return st


# ===================== 1. 宏伟古门沉重合拢回声 =====================
def make_door_heavy():
    door = load_se_stereo('[Action]DoorClose_Komori.ogg')
    debris = load_se_stereo('がけ崩れ１gara02.wav', max_sec=1.4)
    sub = synth_sub_drop(2.2, 82.0, 36.0, 0.55, seed=11)

    total = np.zeros((2, int(4.6 * SR)), dtype=np.float32)
    mix_at(total, door, 0.0, 0.95)
    mix_at(total, sub, 0.06, 0.65)
    mix_at(total, debris, 0.12, 0.18)

    board = Pedalboard([
        HighpassFilter(cutoff_frequency_hz=30.0),
        LowpassFilter(cutoff_frequency_hz=3600.0),
        PeakFilter(cutoff_frequency_hz=85.0, gain_db=4.0, q=1.0),
        Delay(delay_seconds=0.29, feedback=0.22, mix=0.16),
        Reverb(room_size=0.90, damping=0.42, wet_level=0.52, dry_level=0.72, width=0.95),
        Limiter(threshold_db=-1.5),
    ])
    out = fade_io(board(total, SR), 0.005, 0.55)
    return save_mp3(normalize_peak(out, -1.5), 'door_close')


# ===================== 2. 空旷古殿真实孤寂脚步（4组微差异） =====================
def make_steps():
    # 真人录制脚步声（先检查能量定位单步片段，保证干净自然！）
    raw = load_se_stereo('[Action]Steps1_Isooki.ogg', max_sec=2.5)
    # 按包络切出前 0.38 秒干净单步
    mono = np.mean(np.abs(raw), axis=0)
    idx_peak = int(np.argmax(mono[: int(0.8 * SR)]))
    s0 = max(0, idx_peak - int(0.03 * SR))
    s1 = min(raw.shape[1], s0 + int(0.32 * SR))
    step_core = fade_io(raw[:, s0:s1], 0.004, 0.08)

    paths = []
    # 生成 2 组微差异左/右脚步（微调音高、EQ、空间感，毫无机械复制感）
    for i, (semi, lpf) in enumerate([(-1.2, 2600.0), (-2.1, 2250.0)]):
        buf = pad_tail(step_core, 2.2)
        board = Pedalboard([
            PitchShift(semitones=semi),
            HighpassFilter(cutoff_frequency_hz=75.0),
            LowpassFilter(cutoff_frequency_hz=lpf),
            PeakFilter(cutoff_frequency_hz=180.0, gain_db=3.2, q=1.2),
            Delay(delay_seconds=0.22 + i * 0.03, feedback=0.15, mix=0.12),
            Reverb(room_size=0.86, damping=0.50, wet_level=0.45, dry_level=0.78, width=0.9),
            Limiter(threshold_db=-2.0),
        ])
        out = fade_io(board(buf, SR), 0.003, 0.35)
        key = 'step_wood' if i == 0 else 'step_wood_alt'
        paths.append(save_mp3(normalize_peak(out, -2.5), key))
    return paths


# ===================== 3. 百年古木幽深吱呀声 =====================
def make_wood_creak():
    raw = load_se_stereo('木鳴り.wav', max_sec=1.8)
    buf = pad_tail(raw, 2.2)
    board = Pedalboard([
        PitchShift(semitones=-3.5),
        HighpassFilter(cutoff_frequency_hz=120.0),
        LowpassFilter(cutoff_frequency_hz=2300.0),
        Reverb(room_size=0.90, damping=0.45, wet_level=0.58, dry_level=0.60),
        Limiter(threshold_db=-2.0),
    ])
    out = fade_io(board(buf, SR), 0.02, 0.45)
    return save_mp3(normalize_peak(out, -3.5), 'wood_creak')


# ===================== 4. 妖异粉雾阴冷涌动（真实暗风 + 低沉粘稠暗流） =====================
def make_miasma_creep():
    wind = load_se_stereo('風_長.mp3', max_sec=10.5)
    boil = load_se_stereo('[Environment]Boiling1_Komori.ogg', max_sec=6.0)
    # 拼接延长 boil 至 10.5s
    boil_long = np.concatenate([boil, boil[:, : wind.shape[1] - boil.shape[1]]], axis=1)

    total = np.zeros_like(wind)
    mix_at(total, wind, 0.0, 0.65)
    mix_at(total, boil_long, 0.0, 0.25)

    # 极慢阴森共鸣低频底纹（62Hz + 93Hz）
    t = np.arange(total.shape[1], dtype=np.float64) / SR
    hum = (np.sin(2 * np.pi * 62.0 * t) * 0.5 + np.sin(2 * np.pi * 92.6 * t) * 0.35) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.14 * t))
    total[0] += (hum * 0.14).astype(np.float32)
    total[1] += (np.roll(hum, 450) * 0.14).astype(np.float32)

    board = Pedalboard([
        HighpassFilter(cutoff_frequency_hz=45.0),
        LowpassFilter(cutoff_frequency_hz=1250.0),
        PeakFilter(cutoff_frequency_hz=260.0, gain_db=3.5, q=0.9),
        Chorus(rate_hz=0.25, depth=0.35, mix=0.32),
        Reverb(room_size=0.94, damping=0.55, wet_level=0.68, dry_level=0.50),
        Limiter(threshold_db=-2.0),
    ])
    out = fade_io(board(total, SR), 1.2, 1.8)
    return save_mp3(normalize_peak(out, -3.0), 'miasma')


# ===================== 5. 妖刀·赤姬鞘中真实金属微鸣与共鸣震颤（彻底消灭手机蜂鸣怪味！） =====================
def make_sword_sounds():
    god_sw = load_se_stereo('[Action]God_sword1_Komori.ogg', max_sec=2.0)
    ch_sw = load_se_stereo('[Action]Chinese_blade1_Komori.ogg', max_sec=1.2)
    chaki = load_se_stereo('チャキ.wav', max_sec=0.8)

    # A. 鞘中初次金属咔嗒轻响（清脆古刀锁扣感 + 大殿余韵）
    rattle = np.zeros((2, int(2.6 * SR)), dtype=np.float32)
    mix_at(rattle, chaki, 0.0, 0.55)
    mix_at(rattle, ch_sw, 0.04, 0.42)
    b_rattle = Pedalboard([
        HighpassFilter(cutoff_frequency_hz=320.0),
        LowpassFilter(cutoff_frequency_hz=5800.0),
        Reverb(room_size=0.82, damping=0.38, wet_level=0.48, dry_level=0.75),
        Limiter(threshold_db=-2.0),
    ])
    save_mp3(normalize_peak(fade_io(b_rattle(rattle, SR), 0.005, 0.4), -2.5), 'sword_rattle')

    # B. 妖刀赤姬剧烈共鸣低吟（精钢刀身泛音嗡鸣 + 不安微颤，真实电影刀鸣！）
    dur = 5.4
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    # 模拟冷铁太刀在木鞘内受妖气感应颤振的金属谐波簇（不刺耳、极有张力）
    vib_lfo = 1.0 + 0.006 * np.sin(2 * np.pi * 11.5 * t)
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.75 * (0.65 + 0.35 * np.sin(2 * np.pi * 8.2 * t))
    f0 = 293.66  # D4 冷冽刀鸣基频
    blade = (
        np.sin(2 * np.pi * f0 * vib_lfo * t) * 0.35
        + np.sin(2 * np.pi * f0 * 1.502 * vib_lfo * t) * 0.28
        + np.sin(2 * np.pi * f0 * 2.756 * t) * 0.22  # 真实刀身非整数金属模态
        + np.sin(2 * np.pi * f0 * 4.18 * t) * 0.12
        + np.sin(2 * np.pi * 73.42 * t) * 0.42       # 鞘中低频共振
    ) * env

    buf = np.zeros((2, n), dtype=np.float32)
    buf[0] = (blade * 0.42).astype(np.float32)
    buf[1] = (np.roll(blade, 120) * 0.42).astype(np.float32)
    mix_at(buf, god_sw, 0.08, 0.58)
    mix_at(buf, chaki, 0.65, 0.28)
    mix_at(buf, chaki, 1.95, 0.32)
    mix_at(buf, ch_sw, 2.75, 0.35)

    b_vibe = Pedalboard([
        HighpassFilter(cutoff_frequency_hz=60.0),
        LowpassFilter(cutoff_frequency_hz=4600.0),
        Chorus(rate_hz=1.4, depth=0.25, mix=0.28),
        Reverb(room_size=0.86, damping=0.40, wet_level=0.56, dry_level=0.68),
        Compressor(threshold_db=-14.0, ratio=3.0),
        Limiter(threshold_db=-2.0),
    ])
    return save_mp3(normalize_peak(fade_io(b_vibe(buf, SR), 0.2, 0.8), -2.5), 'sword_vibe')


# ===================== 6. 巨神从黑暗深渊逼近的三阶影院级次声波重步 =====================
def make_colossus_steps():
    eq = load_se_stereo('[Effect]Earthquake1_panop.ogg', max_sec=3.5)
    bom = load_se_stereo('bom21(地裂).wav', max_sec=2.8)
    debris = load_se_stereo('がけ崩れ１gara02.wav', max_sec=2.6)
    rock = load_se_stereo('岩砕き.wav', max_sec=1.8)

    configs = [
        # (key, lpf, wet, dry, room, sub_f0, sub_f1, debris_gain, bom_gain)
        ('step_colossus_far',  260.0,  0.76, 0.42, 0.96, 68.0, 31.0, 0.16, 0.35),
        ('step_colossus_mid',  540.0,  0.62, 0.58, 0.92, 82.0, 33.0, 0.30, 0.55),
        ('step_colossus_near', 1180.0, 0.48, 0.78, 0.86, 98.0, 35.0, 0.45, 0.78),
    ]
    for idx, (key, lpf, wet, dry, room, f0, f1, d_g, b_g) in enumerate(configs):
        dur = 5.2
        canvas = np.zeros((2, int(dur * SR)), dtype=np.float32)
        sub = synth_sub_drop(3.4, f0, f1, 0.95 + idx * 0.12, seed=20 + idx)
        mix_at(canvas, sub, 0.0, 1.0)
        mix_at(canvas, bom, 0.02, b_g)
        mix_at(canvas, eq, 0.08, 0.45 + idx * 0.12)
        mix_at(canvas, rock, 0.05, 0.25 + idx * 0.12)
        # 重步砸地后 0.22s，遥远屋顶石屑灰尘簌簌落下
        mix_at(canvas, debris, 0.22, d_g)

        board = Pedalboard([
            HighpassFilter(cutoff_frequency_hz=26.0),
            LowpassFilter(cutoff_frequency_hz=lpf),
            PeakFilter(cutoff_frequency_hz=52.0, gain_db=5.5, q=0.9),
            Compressor(threshold_db=-12.0, ratio=3.5),
            Reverb(room_size=room, damping=0.45, wet_level=wet, dry_level=dry, width=1.0),
            Limiter(threshold_db=-1.2),
        ])
        out = fade_io(board(canvas, SR), 0.008, 0.95)
        save_mp3(normalize_peak(out, -1.2), key)


# ===================== 7. 影院级低沉闷重胸腔双搏心跳 =====================
def make_heartbeat():
    dur = 1.15
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR

    def thump(t0, f_hi, f_lo, dec, amp):
        dt = np.maximum(0.0, t - t0)
        mask = (t >= t0).astype(np.float64)
        freq = f_lo + (f_hi - f_lo) * np.exp(-dt / 0.045)
        ph = 2.0 * np.pi * np.cumsum(freq * mask) / SR
        env = mask * (1.0 - np.exp(-dt / 0.014)) * np.exp(-dt / dec)
        return np.sin(ph) * env * amp

    # 极其闷实圆润的胸腔双搏（Lub + Dub）
    mono = (thump(0.02, 74.0, 38.0, 0.085, 1.0) + thump(0.21, 62.0, 34.0, 0.11, 0.72)).astype(np.float32)
    st = np.vstack([mono, np.roll(mono, 12)])
    board = Pedalboard([
        LowpassFilter(cutoff_frequency_hz=155.0),
        PeakFilter(cutoff_frequency_hz=52.0, gain_db=4.5, q=1.1),
        Reverb(room_size=0.45, damping=0.75, wet_level=0.22, dry_level=0.88),
        Limiter(threshold_db=-1.5),
    ])
    out = fade_io(board(st, SR), 0.005, 0.2)
    return save_mp3(normalize_peak(out, -1.8), 'heartbeat')


# ===================== 8. 巨神踏出黑暗时的非人深渊低频吐息/拖行声 =====================
def make_abyss_breath():
    wind = load_se_stereo('風_長.mp3', max_sec=6.5)
    curse = load_se_stereo('呪い.wav', max_sec=4.5)
    canvas = np.zeros((2, int(6.8 * SR)), dtype=np.float32)
    mix_at(canvas, wind, 0.0, 0.55)
    mix_at(canvas, curse, 0.35, 0.55)

    # 低频喉腔深渊共振（46Hz + 69Hz 缓慢起伏）
    t = np.arange(canvas.shape[1], dtype=np.float64) / SR
    env = np.sin(np.pi * np.clip(t / 6.5, 0, 1)) ** 1.3
    growl_sub = (np.sin(2 * np.pi * 46.0 * t) * 0.6 + np.sin(2 * np.pi * 68.7 * t) * 0.35) * env * 0.48
    canvas[0] += growl_sub.astype(np.float32)
    canvas[1] += np.roll(growl_sub, 220).astype(np.float32)

    board = Pedalboard([
        PitchShift(semitones=-7.0),
        HighpassFilter(cutoff_frequency_hz=32.0),
        LowpassFilter(cutoff_frequency_hz=680.0),
        PeakFilter(cutoff_frequency_hz=145.0, gain_db=4.5, q=1.2),
        Reverb(room_size=0.96, damping=0.40, wet_level=0.72, dry_level=0.45),
        Limiter(threshold_db=-1.5),
    ])
    out = fade_io(board(canvas, SR), 0.85, 1.4)
    return save_mp3(normalize_peak(out, -2.0), 'abyss_breath')


# ===================== 9. 仰拍全貌用：影院级恐怖不协和弦乐拉升 Tension Riser (11.5s) =====================
def make_tension_riser():
    dur = 11.5
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    u = t / dur
    # 指数递进压迫曲线（在结束前 0.12s 突然断音制造极致真空反差！）
    env = (u ** 1.65) * (1.0 - np.clip((t - (dur - 0.14)) / 0.04, 0.0, 1.0))

    # 8 根微失谐的暗沉大提琴/低音提琴/水琴金属弓弦缓慢滑升
    freqs_start = [55.0, 73.42, 110.0, 116.54, 155.56, 220.0, 233.08, 311.13]
    freqs_end   = [73.42, 110.0, 155.56, 164.81, 233.08, 329.63, 349.23, 493.88]
    L = np.zeros(n, dtype=np.float64)
    R = np.zeros(n, dtype=np.float64)
    rng = np.random.default_rng(77)

    for idx, (f0, f1) in enumerate(zip(freqs_start, freqs_end)):
        # 缓慢指数滑升 + 极细颤音模拟真弓弦拉扯摩擦感
        f_t = f0 * ((f1 / f0) ** (u ** 1.4)) * (1.0 + 0.004 * np.sin(2 * np.pi * (4.5 + idx * 0.7) * t + idx))
        ph = 2.0 * np.pi * np.cumsum(f_t) / SR
        # 柔化锯齿波（1..5 次谐波衰减）模拟真实低音弓弦
        wave = (
            np.sin(ph) * 0.55
            + np.sin(2 * ph) * 0.25
            + np.sin(3 * ph) * 0.13
            + np.sin(4 * ph) * 0.06
        )
        pan = idx / (len(freqs_start) - 1)
        L += wave * (1.0 - pan * 0.65) * 0.18
        R += wave * (0.35 + pan * 0.65) * 0.18

    # 叠加过滤白噪气流升压（Air Swell）
    noise = rng.standard_normal(n)
    b, a = signal.butter(2, [220.0 / (SR / 2), 1800.0 / (SR / 2)], btype='band')
    air = signal.lfilter(b, a, noise) * (u ** 2.2) * 0.25

    st = np.vstack([(L * env + air * env).astype(np.float32), (R * env + np.roll(air, 300) * env).astype(np.float32)])
    board = Pedalboard([
        HighpassFilter(cutoff_frequency_hz=42.0),
        LowpassFilter(cutoff_frequency_hz=3200.0),
        Chorus(rate_hz=0.4, depth=0.3, mix=0.3),
        Reverb(room_size=0.92, damping=0.35, wet_level=0.58, dry_level=0.65),
        Compressor(threshold_db=-14.0, ratio=2.5),
        Limiter(threshold_db=-1.5),
    ])
    out = fade_io(board(st, SR), 1.5, 0.04)
    return save_mp3(normalize_peak(out, -2.0), 'tension_riser')


# ===================== 10. 巨神全貌定格：史诗暗黑铜管震鸣 Abyssal Braaam + 古钟余韵 =====================
def make_deity_braaam():
    dur = 6.2
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    bosu = load_se_stereo('bosu11_c.wav', max_sec=3.5)

    # 史诗暗黑低音铜管和弦（D1=36.71Hz, A1=55Hz, D2=73.42Hz, Eb2=77.78Hz 小二度恐怖张力！）
    env = (1.0 - np.exp(-t / 0.035)) * np.exp(-t / 2.25)
    notes = [(36.71, 0.55), (55.0, 0.35), (73.42, 0.42), (77.78, 0.24), (110.0, 0.20), (146.83, 0.14)]
    L = np.zeros(n, dtype=np.float64)
    R = np.zeros(n, dtype=np.float64)
    for k, (f, w) in enumerate(notes):
        # 双声部微失谐铜管群（Unison Detune）营造宏伟电影铜管群厚度
        for det, panL, panR in [(-0.004, 0.85, 0.35), (0.004, 0.35, 0.85)]:
            freq = f * (1.0 + det) * (1.0 - 0.015 * np.clip(t / 4.5, 0, 1))
            ph = 2.0 * np.pi * np.cumsum(freq) / SR
            # 铜管谐波谱
            br = np.tanh((np.sin(ph) + 0.55 * np.sin(2 * ph) + 0.32 * np.sin(3 * ph) + 0.18 * np.sin(4 * ph) + 0.10 * np.sin(5 * ph)) * 1.35)
            L += br * w * panL * 0.22
            R += br * w * panR * 0.22

    # 瞬态次声波重锤 + 深沉古寺铜钟泛音（130.8Hz / 261.6Hz / 311Hz）
    sub = synth_sub_drop(3.8, 96.0, 34.0, 1.15, seed=99)
    bell_env = (1.0 - np.exp(-t / 0.015)) * np.exp(-t / 2.8)
    bell = (np.sin(2 * np.pi * 130.81 * t) * 0.4 + np.sin(2 * np.pi * 261.2 * t) * 0.22 + np.sin(2 * np.pi * 313.5 * t) * 0.16) * bell_env * 0.28

    canvas = np.zeros((2, n), dtype=np.float32)
    canvas[0] = (L * env + bell).astype(np.float32)
    canvas[1] = (R * env + np.roll(bell, 85)).astype(np.float32)
    mix_at(canvas, sub, 0.0, 0.92)
    # 混入原版 bosu11_c 经低通降调保留其神魔和风震撼起手
    bosu_dark = Pedalboard([PitchShift(semitones=-4.0), LowpassFilter(cutoff_frequency_hz=1200.0)])(bosu, SR)
    mix_at(canvas, bosu_dark, 0.0, 0.48)

    board = Pedalboard([
        HighpassFilter(cutoff_frequency_hz=28.0),
        Distortion(drive_db=5.5),
        LowpassFilter(cutoff_frequency_hz=1150.0),
        PeakFilter(cutoff_frequency_hz=68.0, gain_db=4.0, q=0.9),
        Compressor(threshold_db=-10.0, ratio=3.5),
        Reverb(room_size=0.95, damping=0.36, wet_level=0.58, dry_level=0.72, width=1.0),
        Limiter(threshold_db=-1.0),
    ])
    out = fade_io(board(canvas, SR), 0.006, 1.2)
    return save_mp3(normalize_peak(out, -1.0), 'boss_impact')


# ===================== 11. 宏伟暗殿连续深渊氛围底噪（Dark Shrine Drone，74s） =====================
def make_shrine_drone():
    wind = load_se_stereo('風_長.mp3')
    dur = 74.0
    n = int(dur * SR)
    # 平滑交叉淡入拼接风声填满 74 秒
    w_len = wind.shape[1]
    xf = int(1.5 * SR)
    step = w_len - xf
    wind_loop = np.zeros((2, n), dtype=np.float32)
    pos = 0
    while pos < n:
        chunk = fade_io(wind, 1.4, 1.4)
        mix_at(wind_loop, chunk, pos / SR, 1.0)
        pos += step

    # 深渊物理低频暗涌（36.7Hz D1 + 55Hz A1 + 极暗 73.4Hz，随时间极其缓慢呼吸起伏）
    t = np.arange(n, dtype=np.float64) / SR
    breath1 = 0.55 + 0.45 * np.sin(2 * np.pi * 0.065 * t)
    breath2 = 0.55 + 0.45 * np.sin(2 * np.pi * 0.092 * t + 1.4)
    # 后半段压迫感逐渐加厚
    pressure = np.clip(0.35 + 0.65 * (t / 55.0), 0.35, 1.0)
    dL = (np.sin(2 * np.pi * 36.71 * t) * 0.45 * breath1 + np.sin(2 * np.pi * 55.0 * t) * 0.25 * breath2 + np.sin(2 * np.pi * 73.42 * t) * 0.14) * pressure
    dR = (np.sin(2 * np.pi * 36.82 * t + 0.7) * 0.45 * breath2 + np.sin(2 * np.pi * 54.88 * t + 1.1) * 0.25 * breath1 + np.sin(2 * np.pi * 73.60 * t) * 0.14) * pressure

    canvas = wind_loop * 0.45
    canvas[0] += (dL * 0.38).astype(np.float32)
    canvas[1] += (dR * 0.38).astype(np.float32)

    board = Pedalboard([
        HighpassFilter(cutoff_frequency_hz=26.0),
        LowpassFilter(cutoff_frequency_hz=520.0),
        Reverb(room_size=0.96, damping=0.60, wet_level=0.72, dry_level=0.45, width=1.0),
        Limiter(threshold_db=-2.0),
    ])
    out = fade_io(board(canvas, SR), 1.5, 2.2)
    # 单独存为 asset/music/shrine_drone.mp3（长音轨不打进 assets.js 保持网页轻盈！）
    out_path = PROJ / 'asset' / 'music' / 'shrine_drone.mp3'
    wav_path = WORK_WAV / 'shrine_drone.wav'
    sf.write(str(wav_path), normalize_peak(out, -2.5).T, SR, subtype='PCM_24')
    subprocess.run(
        ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', str(wav_path), '-ar', str(SR), '-ac', '2', '-b:a', '192k', str(out_path)],
        check=True,
    )
    return out_path


# ===================== 重新打包更新 src/assets.js 中的 sfx 字典 =====================
def repack_assets_js():
    js_path = PROJ / 'src' / 'assets.js'
    raw = js_path.read_text(encoding='utf-8')
    prefix = 'window.MV_ASSETS = '
    start = raw.index(prefix) + len(prefix)
    end = raw.rindex(';')
    payload = json.loads(raw[start:end])

    new_keys = [
        'door_close',
        'step_wood',
        'step_wood_alt',
        'wood_creak',
        'miasma',
        'sword_rattle',
        'sword_vibe',
        'step_colossus_far',
        'step_colossus_mid',
        'step_colossus_near',
        'heartbeat',
        'abyss_breath',
        'tension_riser',
        'boss_impact',
    ]
    sfx_uris = {}
    for k in new_keys:
        fp = OUT_SFX / f'{k}.mp3'
        if fp.exists():
            sfx_uris[k] = 'data:audio/mpeg;base64,' + base64.b64encode(fp.read_bytes()).decode('ascii')

    payload['sfx'] = sfx_uris
    js_path.write_text(prefix + json.dumps(payload, ensure_ascii=False) + ';\n', encoding='utf-8')
    print(f'已更新 {js_path}（{len(payload["img"])} 图像 + {len(sfx_uris)} 影院级音效，总计 {js_path.stat().st_size // 1024} KB）')


def main():
    print('=== 开始构建第一幕 V2 专业影院级音效与深渊空间音场 ===')
    make_door_heavy()
    print('  [OK] door_close (宏伟古门沉重合拢+大殿长回声)')
    make_steps()
    print('  [OK] step_wood / step_wood_alt (真人录制孤寂古殿木履回声)')
    make_wood_creak()
    print('  [OK] wood_creak (百年暗木梁吱呀)')
    make_miasma_creep()
    print('  [OK] miasma (阴冷粘稠粉雾暗流)')
    make_sword_sounds()
    print('  [OK] sword_rattle / sword_vibe (精钢妖刀鞘中真实金属鸣颤)')
    make_colossus_steps()
    print('  [OK] step_colossus_far / mid / near (三阶距离物理次声波巨步+落石灰尘)')
    make_heartbeat()
    print('  [OK] heartbeat (影院级闷重胸腔双搏心跳)')
    make_abyss_breath()
    print('  [OK] abyss_breath (非人深渊低频吐息)')
    make_tension_riser()
    print('  [OK] tension_riser (11.5s 影院级恐怖弓弦压迫拉升)')
    make_deity_braaam()
    print('  [OK] boss_impact (史诗暗黑铜管 Braaam + 古寺巨钟震鸣)')
    make_shrine_drone()
    print('  [OK] asset/music/shrine_drone.mp3 (74s 宏伟暗殿深渊低频铺底)')
    repack_assets_js()
    print('=== 全部专业级音效生成与母带处理完成！===')


if __name__ == '__main__':
    main()
