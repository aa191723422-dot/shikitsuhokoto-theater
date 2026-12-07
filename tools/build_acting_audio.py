#!/usr/bin/env python3
"""
Build rich acting Foley & multi-stage 3D environment SFX using real recorded game SE
processed through Spotify Pedalboard (studio hall/outdoor reverb, EQ, compression, limiting).
Appends directly into asset/sfx/*.mp3 and merges into src/assets.js without disturbing Act 1/2 SFX.
"""
import base64
import json
import subprocess
from pathlib import Path
import numpy as np
import soundfile as sf
from pedalboard import (
    Pedalboard,
    Reverb,
    HighpassFilter,
    LowpassFilter,
    Compressor,
    Limiter,
    Gain,
    Chorus,
    Delay,
)

SRC_SE = Path(r'.\.gemini\antigravity\brain\febf7e8a-6a34-43b9-9b87-55638f343040\scratch\yaohu_unpack\Data\SE')
PROJ = Path(r'.')
SFX_DIR = PROJ / 'asset' / 'sfx'
TMP_DIR = PROJ / 'work' / 'audio_tmp'
SFX_DIR.mkdir(parents=True, exist_ok=True)
TMP_DIR.mkdir(parents=True, exist_ok=True)
SR = 44100


def load_se(name: str) -> np.ndarray:
    src = SRC_SE / name
    if not src.exists():
        raise FileNotFoundError(f'Missing SE: {src}')
    wav_tmp = TMP_DIR / (src.stem + '_44k.wav')
    subprocess.run(
        ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', str(src), '-ar', str(SR), '-ac', '2', str(wav_tmp)],
        check=True,
    )
    data, _ = sf.read(str(wav_tmp), dtype='float32')
    if data.ndim == 1:
        data = np.stack([data, data], axis=1)
    return data.T  # (2, N)


def pad_mix(layers, total_sec=None):
    max_len = max(int(offset * SR) + arr.shape[1] for offset, arr, _ in layers)
    if total_sec is not None:
        max_len = max(max_len, int(total_sec * SR))
    out = np.zeros((2, max_len), dtype=np.float32)
    for offset, arr, gain in layers:
        st = int(offset * SR)
        ed = st + arr.shape[1]
        if ed > out.shape[1]:
            ed = out.shape[1]
        out[:, st:ed] += arr[:, : ed - st] * gain
    return out


def stretch_pitch(arr: np.ndarray, rate: float) -> np.ndarray:
    """Resample for natural speed/pitch shift (rate < 1 = deeper/heavier, > 1 = higher/crisper)."""
    n_in = arr.shape[1]
    n_out = max(16, int(n_in / rate))
    x_old = np.linspace(0, 1, n_in, dtype=np.float32)
    x_new = np.linspace(0, 1, n_out, dtype=np.float32)
    return np.stack([np.interp(x_new, x_old, arr[0]), np.interp(x_new, x_old, arr[1])], axis=0).astype(np.float32)


def fade_io(arr: np.ndarray, fi=0.015, fo=0.12) -> np.ndarray:
    out = arr.copy()
    n = out.shape[1]
    ni = min(n, int(fi * SR))
    no = min(n, int(fo * SR))
    if ni > 1:
        out[:, :ni] *= np.linspace(0, 1, ni, dtype=np.float32)
    if no > 1:
        out[:, n - no :] *= np.linspace(1, 0, no, dtype=np.float32)
    return out


def save_mp3(key: str, audio: np.ndarray, peak_db: float = -1.5):
    peak = float(np.max(np.abs(audio))) + 1e-9
    target = 10 ** (peak_db / 20.0)
    audio = np.clip(audio * (target / peak), -0.98, 0.98)
    wav_p = TMP_DIR / f'{key}.wav'
    mp3_p = SFX_DIR / f'{key}.mp3'
    sf.write(str(wav_p), audio.T, SR, subtype='PCM_16')
    subprocess.run(
        ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', str(wav_p), '-c:a', 'libmp3lame', '-b:a', '192k', str(mp3_p)],
        check=True,
    )
    print(f'Built {key}.mp3 ({audio.shape[1] / SR:.2f}s)')
    return mp3_p


# Grand Shrine Hall reverb vs Outdoor Forest vs High Mountain Snow
hall_fx = Pedalboard([
    HighpassFilter(cutoff_frequency_hz=32),
    Reverb(room_size=0.78, damping=0.45, wet_level=0.36, dry_level=0.78, width=1.0),
    Compressor(threshold_db=-14, ratio=3.0, attack_ms=8, release_ms=90),
    Limiter(threshold_db=-1.2),
])

outdoor_fx = Pedalboard([
    HighpassFilter(cutoff_frequency_hz=45),
    Reverb(room_size=0.52, damping=0.65, wet_level=0.22, dry_level=0.86, width=0.9),
    Limiter(threshold_db=-1.5),
])

built_files = {}

# 1. guard_brace: crisp blade draw + cloth snap in shrine hall
chaki = load_se('チャキ.wav')
cloth = load_se('衣擦れ.wav')
mix1 = pad_mix([(0.0, cloth, 0.85), (0.04, chaki, 1.0), (0.06, stretch_pitch(chaki, 0.82), 0.45)], total_sec=1.6)
built_files['guard_brace'] = save_mp3('guard_brace', fade_io(hall_fx(mix1, SR), 0.005, 0.25))

# 2. knockback_skid: heavy miasma blast impact + body fall + wood floor skid
slam = load_se('落下.wav')
fall = load_se('倒れ.wav')
wood = load_se('木床.wav')
gust = load_se('突風.wav')
mix2 = pad_mix([
    (0.0, stretch_pitch(slam, 0.82), 1.0),
    (0.03, gust, 0.65),
    (0.14, fall, 0.92),
    (0.18, stretch_pitch(wood, 0.88), 0.78),
    (0.32, stretch_pitch(wood, 0.76), 0.55),
], total_sec=2.4)
built_files['knockback_skid'] = save_mp3('knockback_skid', fade_io(hall_fx(mix2, SR), 0.005, 0.35))

# 3. hero_leap: nimble fox-step kick-off + swift upward wind slice
jmp = load_se('ジャンプ.wav')
gust2 = load_se('突風.wav')
cloth2 = load_se('衣擦れ.wav')
mix3 = pad_mix([(0.0, cloth2, 0.8), (0.02, jmp, 0.95), (0.04, stretch_pitch(gust2, 1.25), 0.75)], total_sec=1.5)
built_files['hero_leap'] = save_mp3('hero_leap', fade_io(hall_fx(mix3, SR), 0.005, 0.25))

# 4. hero_land: crisp athletic landing on temple floorboards
land = load_se('着地.wav')
wood2 = load_se('木床.wav')
mix4 = pad_mix([(0.0, land, 1.0), (0.01, wood2, 0.65), (0.04, cloth2, 0.45)], total_sec=1.2)
built_files['hero_land'] = save_mp3('hero_land', fade_io(hall_fx(mix4, SR), 0.005, 0.22))

# 5. dash_whoosh: ultra-fast iaido dash-flash air cut
wind_cut = load_se('[Action]Cutting_wind1_Komori.ogg')
shun = load_se('[Effect]SHUN_panop.ogg')
mix5 = pad_mix([(0.0, wind_cut, 0.95), (0.02, shun, 0.75), (0.05, stretch_pitch(gust2, 1.35), 0.65)], total_sec=1.6)
built_files['dash_whoosh'] = save_mp3('dash_whoosh', fade_io(hall_fx(mix5, SR), 0.005, 0.25))

# 6. tenchi_slash: authentic Heaven-Earth Flash + divine sword chime + colossal impact recoil!
tenchi = load_se('天地一閃.wav')
godsw = load_se('[Action]God_sword1_Komori.ogg')
purify_se = load_se('淫気祓清.wav')
boom = load_se('bosu11_c.wav')
mix6 = pad_mix([
    (0.0, chaki, 0.7),
    (0.06, tenchi, 1.0),
    (0.08, godsw, 0.85),
    (0.18, stretch_pitch(boom, 0.78), 0.88),
    (0.22, stretch_pitch(purify_se, 1.08), 0.55),
], total_sec=3.6)
built_files['tenchi_slash'] = save_mp3('tenchi_slash', fade_io(hall_fx(mix6, SR), 0.005, 0.45))

# 7. deity_roar_pain: giant otherworldly agonized roar when Nariha's seal explodes inside!
groan = load_se('うなり.wav')
quake = load_se('地鳴り.wav')
mix7 = pad_mix([
    (0.0, stretch_pitch(groan, 0.62), 1.0),
    (0.04, stretch_pitch(groan, 0.46), 0.72),
    (0.08, stretch_pitch(quake, 0.85), 0.65),
], total_sec=3.8)
roar_fx = Pedalboard([
    HighpassFilter(cutoff_frequency_hz=30),
    LowpassFilter(cutoff_frequency_hz=4200),
    Chorus(rate_hz=1.2, depth=0.35, mix=0.35),
    Reverb(room_size=0.88, damping=0.35, wet_level=0.48, dry_level=0.72),
    Limiter(threshold_db=-1.2),
])
built_files['deity_roar_pain'] = save_mp3('deity_roar_pain', fade_io(roar_fx(mix7, SR), 0.02, 0.55))

# 8. bell_tinkle: delicate golden hair-bell chime connecting Nariha & Mt. Galez Youth!
ling = load_se('霊命光.wav')
jingle = load_se('[Effect]KEEEN1_panop.ogg')
# High-pass shimmering bell tone
bell_fx = Pedalboard([
    HighpassFilter(cutoff_frequency_hz=1400),
    Delay(delay_seconds=0.14, feedback=0.25, mix=0.28),
    Reverb(room_size=0.68, damping=0.25, wet_level=0.45, dry_level=0.75),
    Limiter(threshold_db=-2.0),
])
mix8 = pad_mix([
    (0.0, stretch_pitch(jingle, 1.65), 0.85),
    (0.11, stretch_pitch(jingle, 1.92), 0.52),
    (0.0, stretch_pitch(ling, 1.45), 0.35),
], total_sec=2.6)
built_files['bell_tinkle'] = save_mp3('bell_tinkle', fade_io(bell_fx(mix8, SR), 0.01, 0.55))

# 9. forest_rustle: nocturnal Great Spirit Tree leaves & mystic breeze
leaves = load_se('葉揺れ.wav')
wind = load_se('風_長.mp3')
mix9 = pad_mix([
    (0.0, leaves, 0.90),
    (0.25, stretch_pitch(leaves, 0.86), 0.55),
    (0.0, wind[:, : min(wind.shape[1], int(3.5 * SR))], 0.32),
], total_sec=3.5)
built_files['forest_rustle'] = save_mp3('forest_rustle', fade_io(outdoor_fx(mix9, SR), 0.15, 0.65), peak_db=-3.5)

# 10. snow_wind: Mt. Galez alpine blizzard gust + soft snow footsteps
step_s = load_se('[Action]Steps1_Isooki.ogg')
w_seg = wind[:, : min(wind.shape[1], int(6.0 * SR))]
snow_fx = Pedalboard([
    HighpassFilter(cutoff_frequency_hz=120),
    LowpassFilter(cutoff_frequency_hz=2800),
    Reverb(room_size=0.82, damping=0.62, wet_level=0.45, dry_level=0.70),
    Limiter(threshold_db=-2.0),
])
mix10 = pad_mix([
    (0.0, stretch_pitch(w_seg, 0.92), 0.85),
    (0.6, stretch_pitch(step_s, 0.78), 0.32),
    (1.4, stretch_pitch(step_s, 0.74), 0.30),
    (2.2, stretch_pitch(step_s, 0.80), 0.28),
], total_sec=6.2)
built_files['snow_wind'] = save_mp3('snow_wind', fade_io(snow_fx(mix10, SR), 0.35, 0.85), peak_db=-4.0)

# Merge newly built SFX into src/assets.js
js_path = PROJ / 'src' / 'assets.js'
raw = js_path.read_text(encoding='utf-8')
pref = 'window.MV_ASSETS = '
data = json.loads(raw[raw.index(pref) + len(pref) : raw.rindex(';')])
for k, mp3_p in built_files.items():
    b64 = base64.b64encode(mp3_p.read_bytes()).decode('ascii')
    data['sfx'][k] = 'data:audio/mpeg;base64,' + b64
js_path.write_text(pref + json.dumps(data, ensure_ascii=False) + ';\n', encoding='utf-8')
print(f'Merged {len(built_files)} new acting SFX -> total {len(data["sfx"])} SFX in {js_path} ({js_path.stat().st_size // 1024} KB)')
