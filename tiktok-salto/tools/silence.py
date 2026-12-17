import numpy as np
SR = 24000


def compress_silences(a, max_gap=0.12, thr_db=-36, win=0.02):
    """Acorta los silencios internos a `max_gap` segundos."""
    n = int(win * SR)
    frames = len(a) // n
    if frames < 3:
        return a
    rms = np.sqrt((a[: frames * n].reshape(frames, n) ** 2).mean(1))
    thr = 10 ** (thr_db / 20) * rms.max()
    loud = rms > thr
    out, i = [], 0
    keep = int(max_gap / win)
    while i < frames:
        j = i
        while j < frames and loud[j] == loud[i]:
            j += 1
        seg = a[i * n: j * n]
        if not loud[i] and (j - i) > keep and i > 0 and j < frames:
            half = keep * n // 2
            seg = np.concatenate([seg[:half], seg[-half:]])
        out.append(seg)
        i = j
    out.append(a[frames * n:])
    return np.concatenate(out)
