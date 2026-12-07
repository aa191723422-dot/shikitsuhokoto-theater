# tools/separate_uvr_mdx.py
# 使用本机 UVR-MDX-NET-Inst_HQ_3.onnx 执行严格 UVR5 规格无损相位人声/伴奏分离
import os
import sys
import time
import numpy as np
import soundfile as sf
import scipy.signal as sps
import onnxruntime as ort

MODEL_PATH = r"./models/UVR-MDX-NET-Inst_HQ_3.onnx"

# UVR5 官方 model_data.json 精确参数 (UVR-MDX-NET-Inst_HQ_3)
N_FFT = 7680
HOP = 1024
DIM_F = 3072
DIM_T = 256
COMPENSATE = 1.035


def stft_mdx(wave: np.ndarray, window: np.ndarray) -> np.ndarray:
    """
    wave: (2, chunk_len) float32
    returns: (1, 4, DIM_F, DIM_T) float32 [L_re, L_im, R_re, R_im]
    严格匹配 torch.stft(center=True, pad_mode='reflect', window=hann_window(N_FFT))
    """
    pad = N_FFT // 2
    wave_pad = np.pad(wave, ((0, 0), (pad, pad)), mode="reflect")
    # 帧数 = 1 + (len - N_FFT) // HOP，应等于 DIM_T
    n_frames = 1 + (wave_pad.shape[1] - N_FFT) // HOP
    frames_l = np.lib.stride_tricks.sliding_window_view(wave_pad[0], N_FFT)[::HOP][:n_frames]
    frames_r = np.lib.stride_tricks.sliding_window_view(wave_pad[1], N_FFT)[::HOP][:n_frames]
    spec_l = np.fft.rfft(frames_l * window[None, :], axis=-1).T[:DIM_F, :DIM_T]
    spec_r = np.fft.rfft(frames_r * window[None, :], axis=-1).T[:DIM_F, :DIM_T]
    out = np.stack([spec_l.real, spec_l.imag, spec_r.real, spec_r.imag], axis=0).astype(np.float32)
    return out[None, ...]


def istft_mdx(spec4: np.ndarray, window: np.ndarray, target_len: int) -> np.ndarray:
    """
    spec4: (1, 4, DIM_F, DIM_T) float32
    returns: (2, target_len) float32
    """
    n_bins = N_FFT // 2 + 1
    pad = N_FFT // 2
    full_l = np.zeros((n_bins, DIM_T), dtype=np.complex64)
    full_r = np.zeros((n_bins, DIM_T), dtype=np.complex64)
    full_l[:DIM_F, :] = spec4[0, 0] + 1j * spec4[0, 1]
    full_r[:DIM_F, :] = spec4[0, 2] + 1j * spec4[0, 3]

    frames_l = np.fft.irfft(full_l, n=N_FFT, axis=0).T * window[None, :]  # (DIM_T, N_FFT)
    frames_r = np.fft.irfft(full_r, n=N_FFT, axis=0).T * window[None, :]

    out_len = (DIM_T - 1) * HOP + N_FFT
    out = np.zeros((2, out_len), dtype=np.float32)
    win_sq = np.zeros(out_len, dtype=np.float32)
    w2 = (window * window).astype(np.float32)

    for i in range(DIM_T):
        pos = i * HOP
        out[0, pos : pos + N_FFT] += frames_l[i]
        out[1, pos : pos + N_FFT] += frames_r[i]
        win_sq[pos : pos + N_FFT] += w2

    mask = win_sq > 1e-8
    out[:, mask] /= win_sq[mask]
    return out[:, pad : pad + target_len]


def separate(in_wav: str, out_dir: str, overlap: int = 2):
    os.makedirs(out_dir, exist_ok=True)
    t0 = time.time()
    audio, sr = sf.read(in_wav, dtype="float32", always_2d=True)
    if sr != 44100:
        raise ValueError(f"Expected 44100 Hz input, got {sr}")
    mix = audio.T  # (2, N)
    n_samples = mix.shape[1]

    chunk_size = HOP * (DIM_T - 1)  # 261120 samples (~5.92s)
    step = chunk_size // overlap
    trim = N_FFT // 2

    # 使用 periodic Hann window 对齐 torch.hann_window(N_FFT, periodic=True)
    window = np.hanning(N_FFT + 1)[:-1].astype(np.float32)

    # 边缘对称填充避免首尾截断伪影
    gen_size = chunk_size - 2 * trim
    pad_front = trim
    pad_back = trim + (gen_size - (n_samples % gen_size)) % gen_size + chunk_size
    padded = np.pad(mix, ((0, 0), (pad_front, pad_back)), mode="reflect")

    opts = ort.SessionOptions()
    opts.intra_op_num_threads = max(4, os.cpu_count() or 8)
    opts.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
    sess = ort.InferenceSession(MODEL_PATH, sess_options=opts, providers=["CPUExecutionProvider"])
    in_name = sess.get_inputs()[0].name
    out_name = sess.get_outputs()[0].name

    # 重叠融合淡入淡出窗（去掉首尾 trim 防止 FFT 边缘失真）
    fade_len = gen_size // 2 if overlap >= 2 else 0
    blend = np.ones(gen_size, dtype=np.float32)
    if fade_len > 0:
        ramp = np.linspace(0.0, 1.0, fade_len, dtype=np.float32)
        blend[:fade_len] = ramp
        blend[-fade_len:] = ramp[::-1]

    step_gen = gen_size // overlap
    starts = list(range(0, n_samples, step_gen))
    acc = np.zeros((2, n_samples + gen_size), dtype=np.float32)
    w_acc = np.zeros(n_samples + gen_size, dtype=np.float32)

    print(f"开始分离: {in_wav} ({n_samples/sr:.2f}s) | 共 {len(starts)} 块 (overlap={overlap})")
    for idx, pos in enumerate(starts):
        seg = padded[:, pos : pos + chunk_size]
        if seg.shape[1] < chunk_size:
            seg = np.pad(seg, ((0, 0), (0, chunk_size - seg.shape[1])), mode="constant")
        spec_in = stft_mdx(seg, window)
        spec_out = sess.run([out_name], {in_name: spec_in})[0]
        est_seg = istft_mdx(spec_out, window, chunk_size)
        valid = est_seg[:, trim : trim + gen_size]
        acc[:, pos : pos + gen_size] += valid * blend[None, :]
        w_acc[pos : pos + gen_size] += blend
        if (idx + 1) % 10 == 0 or idx == len(starts) - 1:
            el = time.time() - t0
            print(f"  进度: {idx + 1}/{len(starts)} ({100*(idx+1)/len(starts):.1f}%) | 耗时 {el:.1f}s", flush=True)

    inst = (acc[:, :n_samples] / np.maximum(w_acc[:n_samples], 1e-8)[None, :]) * COMPENSATE
    vocals = mix - inst

    inst_path = os.path.join(out_dir, "solo1_inst_raw.wav")
    voc_path = os.path.join(out_dir, "solo1_vocals_raw.wav")
    sf.write(inst_path, inst.T, sr, subtype="PCM_24")
    sf.write(voc_path, vocals.T, sr, subtype="PCM_24")
    print(f"分离完成! 总耗时 {time.time()-t0:.1f}s")
    print(f"  伴奏: {inst_path}")
    print(f"  人声: {voc_path}")


if __name__ == "__main__":
    in_wav = sys.argv[1]
    out_dir = sys.argv[2]
    separate(in_wav, out_dir, overlap=2)
