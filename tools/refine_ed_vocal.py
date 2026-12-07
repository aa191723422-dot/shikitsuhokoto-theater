# tools/refine_ed_vocal.py
# 棚级人声精修（Mid/Side去湿 + 温和频谱去混响 + 汉字辅音瞬态塑形 + 精准EQ + 分频De-Esser + 柔顺压缩）
# + 伴奏 Mid-Only 侧链动态避让（Dynamic Sidechain Carving）无损重混
import os
import sys
import time
import numpy as np
import soundfile as sf
import scipy.signal as sps
from pedalboard import Pedalboard, HighpassFilter, PeakFilter, HighShelfFilter, Compressor, Limiter, Gain


def envelope_follow(x: np.ndarray, sr: int, atk_ms: float, rel_ms: float) -> np.ndarray:
    """向量化近似一阶包络跟踪（使用双向/单向IIR低通整流，速度快且平滑无拉链声）"""
    rect = np.abs(x).astype(np.float32)
    # 先用短窗移动峰值/均方，再用快速单极低通模拟 attack/release
    a_atk = np.exp(-1.0 / max(1.0, sr * atk_ms * 0.001))
    a_rel = np.exp(-1.0 / max(1.0, sr * rel_ms * 0.001))
    # 下采样 16x 计算包络后线性插值回去（精度 ~0.36ms，比逐样本快 16 倍且零失真）
    dec = 16
    n = len(rect)
    pad = (dec - n % dec) % dec
    r_blk = np.pad(rect, (0, pad)).reshape(-1, dec).max(axis=1)
    a_atk_d = a_atk ** dec
    a_rel_d = a_rel ** dec
    env_d = np.empty_like(r_blk)
    cur = 0.0
    for i in range(len(r_blk)):
        v = float(r_blk[i])
        if v > cur:
            cur = a_atk_d * cur + (1.0 - a_atk_d) * v
        else:
            cur = a_rel_d * cur + (1.0 - a_rel_d) * v
        env_d[i] = cur
    env = np.interp(np.arange(n, dtype=np.float32), np.arange(len(env_d), dtype=np.float32) * dec, env_d)
    return env.astype(np.float32)


def spectral_dereverb_gentle(mono: np.ndarray, sr: int, strength: float = 0.55, floor: float = 0.35) -> np.ndarray:
    """温和频谱残响抑制：只压低拖尾混响，保留完整字头与自然呼吸感，零金属水声"""
    n_fft = 2048
    hop = 512
    f, t, Z = sps.stft(mono, fs=sr, window="hann", nperseg=n_fft, noverlap=n_fft - hop)
    mag = np.abs(Z).astype(np.float32)
    pwr = mag * mag

    # 估计滞后 2 帧（~23ms）开始指数衰减的混响尾音功率（RT60 对应衰减系数 ~0.82）
    n_freq, n_frames = pwr.shape
    reverb_est = np.zeros_like(pwr)
    alpha = 0.80
    delay = 2
    for i in range(delay, n_frames):
        reverb_est[:, i] = alpha * reverb_est[:, i - 1] + (1.0 - alpha) * pwr[:, i - delay]

    # 对 300Hz-6500Hz 混响最容易糊咬字的频段生效，极低频和极高频温和过渡
    band_w = np.ones((n_freq, 1), dtype=np.float32)
    band_w[f < 220, 0] = 0.25
    band_w[(f >= 220) & (f < 400), 0] = np.linspace(0.25, 1.0, np.sum((f >= 220) & (f < 400)))
    band_w[f > 8500, 0] = 0.35

    clean_pwr = np.maximum(pwr - strength * band_w * reverb_est, floor * pwr)
    gain = np.sqrt(clean_pwr / (pwr + 1e-12))
    # 时间轴 3 帧平滑防止音乐噪声
    gain = sps.convolve2d(gain, np.array([[0.25, 0.5, 0.25]], dtype=np.float32), mode="same", boundary="symm")
    Z_clean = Z * gain
    _, y = sps.istft(Z_clean, fs=sr, window="hann", nperseg=n_fft, noverlap=n_fft - hop)
    if len(y) >= len(mono):
        return y[: len(mono)].astype(np.float32)
    return np.pad(y, (0, len(mono) - len(y))).astype(np.float32)


def consonant_transient_enhance(sig: np.ndarray, sr: int, amount: float = 0.65) -> np.ndarray:
    """
    针对中文汉字声母/咬字起音（1.8kHz - 6.8kHz）做微秒级瞬态增强：
    仅在辅音字头爆发的前 15-35ms 提亮清晰度，随后回落保持元音圆润甜美。
    """
    sos_bp = sps.butter(4, [1800, 6800], btype="bandpass", fs=sr, output="sos")
    band = sps.sosfiltfilt(sos_bp, sig).astype(np.float32)
    fast = envelope_follow(band, sr, atk_ms=1.5, rel_ms=14.0)
    slow = envelope_follow(band, sr, atk_ms=18.0, rel_ms=75.0)
    # 瞬态差值归一化（仅在有效人声出现且快包络明显高于慢包络时触发）
    onset = np.maximum(0.0, fast - slow) / (slow + 0.008)
    onset = np.clip(onset, 0.0, 2.2)
    # 门限避免放大极微弱底噪
    gate = np.clip((fast - 0.0025) / 0.006, 0.0, 1.0)
    boost = amount * onset * gate
    return (sig + band * boost).astype(np.float32)


def split_band_deesser(sig: np.ndarray, sr: int, thresh_db: float = -26.0, max_cut_db: float = 4.5) -> np.ndarray:
    """精准分频齿音抑制（6.0kHz - 9.5kHz），提亮咬字后确保绝不刺耳喷麦"""
    sos_s = sps.butter(4, [6000, 9500], btype="bandpass", fs=sr, output="sos")
    s_band = sps.sosfiltfilt(sos_s, sig).astype(np.float32)
    env = envelope_follow(s_band, sr, atk_ms=1.2, rel_ms=28.0)
    env_db = 20.0 * np.log10(env + 1e-8)
    over = np.maximum(0.0, env_db - thresh_db)
    cut_db = np.minimum(max_cut_db, over * 0.65)
    gain_lin = 10.0 ** (-cut_db / 20.0)
    return (sig - s_band * (1.0 - gain_lin)).astype(np.float32)


def refine_and_mix(voc_wav: str, inst_wav: str, out_dir: str, preset: str = "natural"):
    t0 = time.time()
    voc, sr = sf.read(voc_wav, dtype="float32", always_2d=True)
    inst, sr2 = sf.read(inst_wav, dtype="float32", always_2d=True)
    assert sr == sr2 == 44100

    n = min(len(voc), len(inst))
    voc = voc[:n]
    inst = inst[:n]

    # 两套精心校调的棚级参数：
    # - natural (A版): 极度自然通透，清澈去雾、咬字清晰度大幅提升，完美保留原声甜美温柔
    # - crisp   (B版): 极致贴耳清脆，更强去混响与字头瞬态，副歌字密段粒粒分明
    if preset == "crisp":
        side_keep = 0.34
        derev_str = 0.68
        derev_flr = 0.28
        eq_300 = -4.2
        eq_780 = -1.8
        eq_2200 = +2.8
        eq_3800 = +4.8
        eq_5600 = +3.2
        eq_air = +2.0
        trans_amt = 0.78
        voc_gain_db = +1.8
        carve_max_db = 3.6
    else:
        side_keep = 0.48
        derev_str = 0.50
        derev_flr = 0.36
        eq_300 = -3.2
        eq_780 = -1.4
        eq_2200 = +2.0
        eq_3800 = +3.6
        eq_5600 = +2.4
        eq_air = +1.5
        trans_amt = 0.52
        voc_gain_db = +1.2
        carve_max_db = 2.6

    # 1. Mid/Side 拆分干声：大幅抽干左右宽混响雾气，聚焦清晰中置主唱
    v_mid = 0.5 * (voc[:, 0] + voc[:, 1])
    v_side = 0.5 * (voc[:, 0] - voc[:, 1])

    # 2. 对中置主唱执行温和去混响 + 汉字辅音字头瞬态增强
    v_mid_dry = spectral_dereverb_gentle(v_mid, sr, strength=derev_str, floor=derev_flr)
    v_mid_art = consonant_transient_enhance(v_mid_dry, sr, amount=trans_amt)

    # 侧声道只做高通去闷 + 柔顺衰减，保持自然声场宽度但绝不糊字
    sos_side_hp = sps.butter(2, 450, btype="highpass", fs=sr, output="sos")
    v_side_clean = sps.sosfiltfilt(sos_side_hp, v_side).astype(np.float32) * side_keep

    # 重组立体声人声
    v_st = np.stack([v_mid_art + v_side_clean, v_mid_art - v_side_clean], axis=1).astype(np.float32)

    # 3. Pedalboard 棚级 EQ + 温和托举压缩（托起弱音节尾字，减少吞字感）
    board_voc = Pedalboard([
        HighpassFilter(cutoff_frequency_hz=105.0),
        PeakFilter(cutoff_frequency_hz=300.0, gain_db=eq_300, q=1.1),
        PeakFilter(cutoff_frequency_hz=780.0, gain_db=eq_780, q=1.3),
        PeakFilter(cutoff_frequency_hz=2200.0, gain_db=eq_2200, q=1.1),
        PeakFilter(cutoff_frequency_hz=3800.0, gain_db=eq_3800, q=1.0),
        PeakFilter(cutoff_frequency_hz=5600.0, gain_db=eq_5600, q=1.2),
        HighShelfFilter(cutoff_frequency_hz=11500.0, gain_db=eq_air),
        Compressor(threshold_db=-23.0, ratio=2.6, attack_ms=7.0, release_ms=85.0),
        Gain(gain_db=1.8),  # 补偿压缩衰减
    ])
    v_eq = board_voc(v_st.T, sr).T.astype(np.float32)

    # 4. 动态齿音保护（左右独立检测）
    v_eq[:, 0] = split_band_deesser(v_eq[:, 0], sr, thresh_db=-26.5, max_cut_db=4.8)
    v_eq[:, 1] = split_band_deesser(v_eq[:, 1], sr, thresh_db=-26.5, max_cut_db=4.8)

    # 并行轻微柔润压缩混合（Parallel Presence）：进一步稳住每个字尾能量
    par_comp = Pedalboard([
        Compressor(threshold_db=-30.0, ratio=4.0, attack_ms=4.0, release_ms=65.0),
        Gain(gain_db=4.5),
    ])
    v_par = par_comp(v_eq.T, sr).T.astype(np.float32)
    v_final = (0.82 * v_eq + 0.18 * v_par) * (10.0 ** (voc_gain_db / 20.0))

    # 5. 伴奏 Mid-Only 动态侧链避让（仅在人声唱歌时，柔和让出伴奏正中 1.6k-4.8kHz 走廊）
    i_mid = 0.5 * (inst[:, 0] + inst[:, 1])
    i_side = 0.5 * (inst[:, 0] - inst[:, 1])

    v_env = envelope_follow(0.5 * (v_final[:, 0] + v_final[:, 1]), sr, atk_ms=8.0, rel_ms=130.0)
    # 映射到 0..1 触发深度（人声起唱即柔压，间奏完全 0 衰减）
    duck_amt = np.clip((v_env - 0.008) / 0.085, 0.0, 1.0)
    cut_db = duck_amt * carve_max_db
    cut_lin = 10.0 ** (-cut_db / 20.0)

    sos_carve = sps.butter(4, [1550, 4800], btype="bandpass", fs=sr, output="sos")
    i_mid_clash = sps.sosfiltfilt(sos_carve, i_mid).astype(np.float32)
    i_mid_carved = i_mid - i_mid_clash * (1.0 - cut_lin)
    inst_carved = np.stack([i_mid_carved + i_side, i_mid_carved - i_side], axis=1).astype(np.float32)

    # 6. 合并人声与伴奏 + 透明母带限幅（-0.8 dB 绝不削波）
    mixed = inst_carved + v_final
    master = Pedalboard([
        Limiter(threshold_db=-0.8, release_ms=75.0),
    ])
    out_audio = master(mixed.T, sr).T.astype(np.float32)

    out_wav = os.path.join(out_dir, f"guitu_solo1_refined_{preset}.wav")
    out_voc = os.path.join(out_dir, f"solo1_vocals_refined_{preset}.wav")
    sf.write(out_wav, out_audio, sr, subtype="PCM_24")
    sf.write(out_voc, v_final, sr, subtype="PCM_24")

    # 打印频谱对比检验（确认 2.5k-5.5kHz 咬字区提升且 200-500Hz 浑浊降低）
    seg = v_final[int(70 * sr) : int(112 * sr), 0]
    spec = np.abs(np.fft.rfft(seg))
    freqs = np.fft.rfftfreq(len(seg), 1 / sr)
    b_low = 20 * np.log10(np.sqrt(np.mean(spec[(freqs >= 200) & (freqs < 500)] ** 2)) + 1e-9)
    b_art = 20 * np.log10(np.sqrt(np.mean(spec[(freqs >= 2500) & (freqs < 5500)] ** 2)) + 1e-9)
    peak_db = 20 * np.log10(np.max(np.abs(out_audio)) + 1e-9)
    rms_db = 20 * np.log10(np.sqrt(np.mean(out_audio ** 2)) + 1e-9)
    print(f"[{preset}] 完成 ({time.time()-t0:.1f}s) | Vocal 200-500Hz={b_low:.1f}dB, 2.5k-5.5kHz={b_art:.1f}dB (差值 {b_low-b_art:.1f}dB) | Mix RMS={rms_db:.1f}dB Peak={peak_db:.2f}dB")
    return out_wav


if __name__ == "__main__":
    d = sys.argv[1]
    voc = os.path.join(d, "solo1_vocals_raw.wav")
    inst = os.path.join(d, "solo1_inst_raw.wav")
    for p in ["natural", "crisp"]:
        refine_and_mix(voc, inst, d, preset=p)
