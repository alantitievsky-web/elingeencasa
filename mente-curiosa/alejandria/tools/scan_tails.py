"""Para cada trozo con un silencio largo, transcribe lo que viene después."""
import sys, pathlib, numpy as np, soundfile as sf, scipy.signal as sg
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from common import chunks, spoken_text, ROOT
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8")
for key, sid, tr in chunks():
    a, sr = sf.read(ROOT / "audio/chunks" / f"{key}.wav")
    n = int(0.02 * sr)
    r = np.array([20 * np.log10(np.sqrt((a[i * n:(i + 1) * n] ** 2).mean()) + 1e-9) for i in range(len(a) // n)])
    idx = np.where(r > r.max() - 30)[0]
    gaps = [(idx[i], idx[i + 1]) for i in range(len(idx) - 1) if idx[i + 1] - idx[i] > 20]
    if not gaps:
        continue
    g0, g1 = gaps[-1]
    tail = a[g1 * n:]
    before = a[: g0 * n + n * 5]
    tx = lambda x: " ".join(s.text.strip() for s in m.transcribe(sg.resample_poly(x, 16000, sr).astype("float32"), language="es")[0])
    print(f"{key} | corte {g0*0.02:.2f}s | ANTES: {tx(before)} | DESPUÉS: {tx(tail) if len(tail) > sr*0.15 else '(muy corto)'} | GUION: {spoken_text(tr['t'])}")
