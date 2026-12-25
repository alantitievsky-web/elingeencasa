"""Une las frases de una pareja con ritmo de comedia y transcribe con Whisper large-v3."""
import sys, glob, pathlib, numpy as np, soundfile as sf, scipy.signal as sg, librosa
from faster_whisper import WhisperModel
ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
GAPS = [0.1, 0.12, 0.1, 0.08, 0.5, 0.4]  # silencio después de cada frase (0.5 = pausa antes del remate)
SR = 24000
m = WhisperModel("large-v3", device="cpu", compute_type="int8")
def trim(a, th=0.012):
    e = np.convolve(np.abs(a), np.ones(240) / 240, "same"); idx = np.where(e > th)[0]
    return a[max(0, idx[0] - 240): idx[-1] + 1200] if len(idx) else a
for pair in sys.argv[1:]:
    seed = "s7"
    out = [np.zeros(int(0.15 * SR))]
    for i, g in enumerate(GAPS):
        f = sorted(glob.glob(str(ROOT / "muestras" / pair / f"{i:02d}_*_{seed}.wav")))[0]
        a, sr = sf.read(f, dtype="float32"); a = trim(a)
        txt = " ".join(s.text for s in m.transcribe(sg.resample_poly(a, 16000, sr), language="es", beam_size=5)[0])
        f0, _, _ = librosa.pyin(a.astype(float), fmin=60, fmax=320, sr=sr, frame_length=2048)
        print(pair, pathlib.Path(f).stem, f"{len(a)/sr:.2f}s f0={np.nanmedian(f0):.0f}Hz", txt, flush=True)
        out += [a, np.zeros(int(g * SR))]
    y = np.concatenate(out); y = y / np.max(np.abs(y)) * 0.89
    sf.write(ROOT / "muestras" / f"{pair}_escenas1y2.wav", y, SR)
