#!/usr/bin/env python3
"""
构建第七幕（大结局致敬幕）专属电影配乐与轻柔氛围音效：
- asset/music/inaho_finale.mp3 (118.5s):
    基于《妖狐淫刀》原版标题主题曲 inaho-japan.mp3，采用采样级同相位波形匹配点
    (42.000s -> 125.4782s, 相关系数 0.92) 无缝剪辑：
    0..16s 温柔静谧前奏 -> 16..72s 绵长回忆漫步 -> 72..99.5s 巅峰温暖高潮（大灵树重逢+释怀笑+奔赴）
    -> 99.5..118.5s 原曲抒情尾奏与自然终止和弦落定（全员全家福 -> 白光《妖狐淫刀 Fin》致敬落幕）
- asset/sfx/act7_*.mp3:
    极克制、温柔治愈的草地轻步、记忆风铃、林间树叶微风与白光余韵声效。
"""
import os
import subprocess
from pathlib import Path
import numpy as np

SR = 44100
PROJ = Path(r'.')
GAME_BGM = Path(r'.\.gemini\antigravity\brain\febf7e8a-6a34-43b9-9b87-55638f343040\scratch\yaohu_unpack\Data\BGM')
GAME_SE = Path(r'.\.gemini\antigravity\brain\febf7e8a-6a34-43b9-9b87-55638f343040\scratch\yaohu_unpack\Data\SE')
OUT_MUSIC = PROJ / 'asset' / 'music'
OUT_SFX = PROJ / 'asset' / 'sfx'
TMP_DIR = Path(r'./dist\tmp_act7_audio')
TMP_DIR.mkdir(parents=True, exist_ok=True)
OUT_MUSIC.mkdir(parents=True, exist_ok=True)
OUT_SFX.mkdir(parents=True, exist_ok=True)


def load_stereo(path: Path, max_sec: float = None) -> np.ndarray:
    cmd = ['ffmpeg', '-v', 'error', '-i', str(path)]
    if max_sec is not None:
        cmd += ['-t', f'{max_sec:.3f}']
    cmd += ['-ar', str(SR), '-ac', '2', '-f', 'f32le', '-']
    raw = subprocess.check_output(cmd)
    arr = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()
    return arr


def save_mp3(arr: np.ndarray, out_mp3: Path, bitrate: str = '192k'):
    # Soft limit peak to -1.0 dBFS (~0.89)
    peak = float(np.max(np.abs(arr))) + 1e-9
    if peak > 0.89:
        arr = arr * (0.89 / peak)
    tmp_wav = TMP_DIR / (out_mp3.stem + '.wav')
    pcm16 = np.clip(arr * 32767.0, -32768, 32767).astype('<i2')
    import wave
    with wave.open(str(tmp_wav), 'wb') as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm16.tobytes())
    subprocess.run(
        ['ffmpeg', '-y', '-v', 'error', '-i', str(tmp_wav), '-c:a', 'libmp3lame', '-b:a', bitrate, str(out_mp3)],
        check=True,
    )
    dur = len(arr) / SR
    rms = float(np.sqrt(np.mean(arr**2))) + 1e-9
    print(f'  [OK] {out_mp3.relative_to(PROJ)}  dur={dur:.2f}s  rms={20*np.log10(rms):.1f}dB  peak={20*np.log10(min(peak,0.89)):.1f}dB')


def fade_io(arr: np.ndarray, fi: float = 0.02, fo: float = 0.05) -> np.ndarray:
    out = arr.copy()
    n = len(out)
    ni = min(n, int(fi * SR))
    no = min(n, int(fo * SR))
    if ni > 0:
        out[:ni] *= np.linspace(0.0, 1.0, ni, dtype=np.float32)[:, None]
    if no > 0:
        out[n - no:] *= np.linspace(1.0, 0.0, no, dtype=np.float32)[:, None]
    return out


def build_inaho_finale():
    src = GAME_BGM / 'inaho-japan.mp3'
    st = load_stereo(src)
    # Exact sample-correlated splice point: 42.000s -> 125.4782s (corr=0.9198)
    t1 = 42.000
    t2 = 125.4782
    xfade_sec = 0.080
    i1 = int(t1 * SR)
    i2 = int(t2 * SR)
    nx = int(xfade_sec * SR)

    part1 = st[:i1]
    # Trim silent tail after 202.0s (natural chord finishes by ~201.3s)
    end_idx = min(len(st), int(202.0 * SR))
    part2 = st[i2:end_idx]

    # Equal-power crossfade over nx samples centered at boundary
    w = np.linspace(0.0, np.pi * 0.5, nx, dtype=np.float32)[:, None]
    fade_out = np.cos(w)
    fade_in = np.sin(w)
    bridge = part1[-nx:] * fade_out + part2[:nx] * fade_in

    merged = np.concatenate([part1[:-nx], bridge, part2[nx:]], axis=0)
    # Gentle warm fade-in (1.0s) and preserve natural chord ending + gentle tail silence to 118.5s
    merged = fade_io(merged, fi=1.0, fo=0.8)
    target_len = int(118.5 * SR)
    if len(merged) < target_len:
        pad = np.zeros((target_len - len(merged), 2), dtype=np.float32)
        merged = np.concatenate([merged, pad], axis=0)
    else:
        merged = merged[:target_len]
        merged = fade_io(merged, fi=0.0, fo=1.0)

    # Normalize gently to ~ -14.8 dB RMS for rich theatrical warmth without clipping
    rms = float(np.sqrt(np.mean(merged**2))) + 1e-9
    target_rms = 10 ** (-14.8 / 20.0)
    gain = min(target_rms / rms, 1.35)
    merged = merged * gain
    save_mp3(merged, OUT_MUSIC / 'inaho_finale.mp3', bitrate='256k')


def find_se(patterns):
    for pat in patterns:
        p = GAME_SE / pat
        if p.exists():
            return p
    return None


def build_sfx():
    # 1. Soft breeze & rustling leaves (ambient for Great Spirit Tree reunion)
    leaf_p = find_se(['葉揺れ.wav', '風_長.mp3'])
    wind_p = find_se(['風_長.mp3'])
    dur = int(8.0 * SR)
    breeze = np.zeros((dur, 2), dtype=np.float32)
    if leaf_p:
        lf = load_stereo(leaf_p, 4.0)
        for off in [0, int(2.6 * SR), int(5.0 * SR)]:
            seg = fade_io(lf, 0.35, 0.6)
            end = min(dur, off + len(seg))
            breeze[off:end] += seg[:end - off] * 0.28
    if wind_p:
        wd = fade_io(load_stereo(wind_p, 7.8), 1.0, 1.6)
        breeze[:len(wd)] += wd * 0.16
    save_mp3(fade_io(breeze, 0.8, 1.5), OUT_SFX / 'act7_leaves_breeze.mp3', '160k')

    # 2. Memory transition delicate windchime (crystalline & warm)
    chime_p = PROJ / 'asset' / 'sfx' / 'shrine_chime.mp3'
    t = np.linspace(0, 2.8, int(2.8 * SR), dtype=np.float32)
    # Soft pentatonic harmonic shimmer (E5, B5, F#6)
    synth = (
        0.16 * np.sin(2 * np.pi * 659.25 * t) * np.exp(-t * 1.9) +
        0.12 * np.sin(2 * np.pi * 987.77 * t) * np.exp(-t * 2.3) +
        0.08 * np.sin(2 * np.pi * 1479.98 * t) * np.exp(-t * 2.8)
    )
    chime = np.stack([synth, synth * 0.94], axis=1)
    if chime_p.exists():
        orig = fade_io(load_stereo(chime_p, 2.4), 0.03, 0.7)
        chime[:len(orig)] += orig * 0.26
    save_mp3(fade_io(chime, 0.02, 0.5), OUT_SFX / 'act7_memory_chime.mp3', '160k')

    # 3. White-flash Fin celestial bloom & chime
    t2 = np.linspace(0, 5.2, int(5.2 * SR), dtype=np.float32)
    # Warm shimmering Japanese major pentatonic chord bloom (A4, E5, B5, C#6, E6)
    bloom = (
        0.14 * np.sin(2 * np.pi * 440.0 * t2) * np.exp(-t2 * 0.85) +
        0.13 * np.sin(2 * np.pi * 659.25 * t2) * np.exp(-t2 * 0.95) +
        0.10 * np.sin(2 * np.pi * 987.77 * t2) * np.exp(-t2 * 1.15) +
        0.08 * np.sin(2 * np.pi * 1108.73 * t2) * np.exp(-t2 * 1.35) +
        0.06 * np.sin(2 * np.pi * 1318.51 * t2) * np.exp(-t2 * 1.65)
    )
    env = np.minimum(1.0, t2 / 0.28)
    fin_sfx = np.stack([bloom * env, bloom * env * 0.96], axis=1)
    if chime_p.exists():
        orig = fade_io(load_stereo(chime_p, 2.8), 0.05, 0.9)
        fin_sfx[:len(orig)] += orig * 0.30
    save_mp3(fade_io(fin_sfx, 0.04, 1.2), OUT_SFX / 'act7_fin_bloom.mp3', '160k')


if __name__ == '__main__':
    print('Building Act 7 Finale Audio...')
    build_inaho_finale()
    build_sfx()
    print('Done!')
