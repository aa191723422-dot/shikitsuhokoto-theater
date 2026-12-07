#!/usr/bin/env python3
"""
第六幕《虚无崩域、孤独终末与仙狐破界》专属影院级声学库构建脚本：
- 基于 Spotify Pedalboard + SciPy 物理声学建模 + 原版 SE（地鳴り２、隆起、bom21(地裂)、がけ崩れ１/２、落下、術発動、逃走、風_長）
- 全部临时 WAV 仅写 ./dist\work_sfx_wav_a6 并在完成后清理，严禁写 C 盘临时文件
- 增量合并写入 asset/sfx/ 与 src/assets.js，100% 保留前五幕全部资产
"""
import base64
import json
import shutil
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
    Distortion,
)

SR = 44100
SRC_SE = Path(r'.\.gemini\antigravity\brain\febf7e8a-6a34-43b9-9b87-55638f343040\scratch\yaohu_unpack\Data\SE')
PROJ = Path(r'.')
OUT_SFX = PROJ / 'asset' / 'sfx'
WORK_WAV = Path(r'./dist\work_sfx_wav_a6')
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
    tmp_wav = WORK_WAV / (src.stem + '_a6dec.wav')
    cmd = ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', str(src), '-ar', str(SR), '-ac', '2', '-c:a', 'pcm_f32le']
    if max_sec is not None:
        cmd += ['-t', str(max_sec)]
    cmd.append(str(tmp_wav))
    subprocess.run(cmd, check=True)
    data, _ = sf.read(str(tmp_wav), dtype='float32', always_2d=True)
    return data.T


def fade_io(a: np.ndarray, fi: float = 0.008, fo: float = 0.25) -> np.ndarray:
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
    tau = max(0.06, decay * 0.45)
    freq = f1 + (f0 - f1) * np.exp(-t / tau)
    ph = 2.0 * np.pi * np.cumsum(freq) / SR
    env = (1.0 - np.exp(-t / 0.010)) * np.exp(-t / decay)
    sig = np.sin(ph) * 0.80 + np.sin(ph * 1.5 + 0.2) * 0.14 + np.sin(ph * 0.5) * 0.26
    rng = np.random.default_rng(seed)
    nz = rng.standard_normal(n)
    b, a = signal.butter(3, 140.0 / (SR / 2), btype='low')
    nz = signal.lfilter(b, a, nz) * np.exp(-t / 0.18) * 0.34
    m = (sig * env + nz).astype(np.float32)
    return np.vstack([m, np.roll(m, 16) * 0.98])


def synth_bell_chord(dur: float, freqs, decay: float = 2.2) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    L = np.zeros(n, dtype=np.float64)
    R = np.zeros(n, dtype=np.float64)
    for i, f in enumerate(freqs):
        env = (1.0 - np.exp(-t / 0.008)) * np.exp(-t / (decay * (1.0 - i * 0.07)))
        w = np.sin(2 * np.pi * f * t) * 0.52 + np.sin(2 * np.pi * f * 2.002 * t) * 0.24 + np.sin(2 * np.pi * f * 3.005 * t) * 0.09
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


HALL_ABYSS = Pedalboard([
    HighpassFilter(cutoff_frequency_hz=26.0),
    LowpassFilter(cutoff_frequency_hz=4200.0),
    Compressor(threshold_db=-12.0, ratio=2.8),
    Reverb(room_size=0.94, damping=0.42, wet_level=0.52, dry_level=0.78),
    Limiter(threshold_db=-1.0),
])

HALL_SACRED = Pedalboard([
    HighpassFilter(cutoff_frequency_hz=42.0),
    LowpassFilter(cutoff_frequency_hz=9200.0),
    Chorus(rate_hz=0.8, depth=0.22, mix=0.28),
    Reverb(room_size=0.96, damping=0.24, wet_level=0.62, dry_level=0.72),
    Limiter(threshold_db=-1.0),
])


def build_all():
    built = []

    # 1. act6_shukuchi_fail (遁地卷轴白光起阵 -> 被扭曲黑渊撕裂哑火的沉闷失真顿挫!)
    cast = load_se('術発動.wav', 1.8)
    esc = load_se('逃走.wav', 1.2)
    rum = load_se('地鳴り.wav', 2.4)
    c = np.zeros((2, int(4.4 * SR)), dtype=np.float32)
    mix_at(c, cast, 0.0, 0.90)
    mix_at(c, esc, 0.55, 0.85)
    warped = Pedalboard([PitchShift(semitones=-7.5), Distortion(drive_db=8.0), LowpassFilter(cutoff_frequency_hz=720.0)])(cast, SR)
    mix_at(c, warped, 1.38, 0.92)
    mix_at(c, synth_sub(2.4, 96, 26, 1.15, 601), 1.42, 0.95)
    mix_at(c, rum, 1.65, 0.65)
    save_mp3(norm_peak(fade_io(HALL_ABYSS(c, SR), 0.01, 0.85), -1.4), 'act6_shukuchi_fail')
    built.append('act6_shukuchi_fail')

    # 2. act6_pillar_crash (参天巨柱断裂呼啸 + 轰然砸穿古木地板地裂崩塌!)
    ryu = load_se('隆起.wav', 2.4)
    bm = load_se('bom21(地裂).wav', 2.4)
    gr1 = load_se('がけ崩れ１gara02.wav', 2.6)
    gr2 = load_se('がけ崩れ2crash19.wav', 2.4)
    c = np.zeros((2, int(4.8 * SR)), dtype=np.float32)
    mix_at(c, ryu, 0.0, 0.82, -0.15)
    mix_at(c, bm, 0.22, 1.00, 0.08)
    mix_at(c, gr2, 0.30, 0.92, -0.22)
    mix_at(c, gr1, 0.68, 0.86, 0.24)
    mix_at(c, synth_sub(2.6, 118, 24, 1.05, 602), 0.22, 1.00)
    save_mp3(norm_peak(fade_io(HALL_ABYSS(c, SR), 0.008, 0.95), -1.1), 'act6_pillar_crash')
    built.append('act6_pillar_crash')

    # 3. act6_ground_collapse (整片走廊木板接连剥落坠入漆黑深渊的连环崩毁!)
    fall = load_se('落下２.wav', 2.2)
    c = np.zeros((2, int(4.6 * SR)), dtype=np.float32)
    mix_at(c, bm, 0.0, 0.86, -0.30)
    mix_at(c, gr1, 0.18, 0.92, 0.22)
    mix_at(c, Pedalboard([PitchShift(semitones=-3.0), LowpassFilter(cutoff_frequency_hz=1800.0)])(fall, SR), 0.35, 0.72)
    mix_at(c, gr2, 1.05, 0.84, -0.18)
    mix_at(c, synth_sub(2.8, 86, 22, 1.35, 603), 0.05, 0.92)
    save_mp3(norm_peak(fade_io(HALL_ABYSS(c, SR), 0.01, 1.00), -1.4), 'act6_ground_collapse')
    built.append('act6_ground_collapse')

    # 4. act6_void_wind (纯黑虚无孤岛中空洞孤寂的低频冷风暗涌，完美烘托孤独无力感!)
    wlong = load_se('風_長.mp3', 7.5)
    c = np.zeros((2, int(12.0 * SR)), dtype=np.float32)
    w_proc = Pedalboard([
        PitchShift(semitones=-5.0),
        LowpassFilter(cutoff_frequency_hz=580.0),
        Reverb(room_size=0.98, damping=0.55, wet_level=0.76, dry_level=0.45),
    ])(wlong, SR)
    mix_at(c, w_proc, 0.0, 0.85)
    mix_at(c, w_proc, 5.2, 0.82, 0.15)
    n = c.shape[1]
    t = np.arange(n, dtype=np.float64) / SR
    hum = (np.sin(2 * np.pi * 44.0 * t) * 0.12 + np.sin(2 * np.pi * 65.8 * t) * 0.07) * (0.65 + 0.35 * np.sin(2 * np.pi * 0.18 * t))
    c[0] += hum.astype(np.float32)
    c[1] += hum.astype(np.float32)
    save_mp3(norm_peak(fade_io(c, 0.85, 1.6), -6.5), 'act6_void_wind')
    built.append('act6_void_wind')

    # 5. act6_rift_keikai (师父业叶撕裂漆黑天穹破界降临 + 仙术·遁地·经界漫天圣白冲出神域!)
    chime = load_se('shrine_chime.mp3', 2.4)
    gust = load_se('突風.wav', 2.2)
    rum2 = load_se('地鳴り２.wav', 4.0)
    c = np.zeros((2, int(7.6 * SR)), dtype=np.float32)
    mix_at(c, gust, 0.0, 0.92)
    mix_at(c, chime, 0.04, 0.86)
    mix_at(c, synth_sub(1.8, 128, 36, 0.72, 605), 0.0, 0.88)
    mix_at(c, synth_bell_chord(3.8, [440.0, 659.25, 880.0, 1318.51], decay=2.0), 0.06, 0.45)
    mix_at(c, cast, 4.00, 1.00)
    mix_at(c, chime, 4.10, 0.90)
    mix_at(c, synth_bell_chord(3.5, [523.25, 783.99, 1046.50, 1318.51, 1567.98], decay=2.4), 4.05, 0.60)
    mix_at(c, rum2, 4.25, 0.58)
    save_mp3(norm_peak(fade_io(HALL_SACRED(c, SR), 0.01, 1.4), -1.1), 'act6_rift_keikai')
    built.append('act6_rift_keikai')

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
    shutil.rmtree(WORK_WAV, ignore_errors=True)
    print(f'已生成并合并 {len(built)} 组第六幕专属影院音效（总 SFX={len(sfx_map)}）')


if __name__ == '__main__':
    build_all()
