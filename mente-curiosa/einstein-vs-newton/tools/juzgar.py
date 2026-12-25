"""Compara tomas de trozos con Whisper large-v3 + pendiente final del tono (st)."""
import os, sys, glob, pathlib, difflib, re, numpy as np, scipy.signal as sg, librosa
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from align import load, trim, gapcut, SR
from common import chunks, spoken_text, ROOT
from faster_whisper import WhisperModel
m = WhisperModel("large-v3", device="cpu", compute_type="int8")
keys = sys.argv[1:]
nrm = lambda s: re.sub(r"[^a-záéíóúñü0-9 ]", "", s.lower()).split()
T = {k: spoken_text(tr["t"]) for k, _, tr in chunks()}
for k in keys:
    for f in sorted(glob.glob(str(ROOT / "audio" / "*" / f"{k}.wav"))):
        d = pathlib.Path(f).parent.name
        if d in ("cand7",) or (os.environ.get("ONLY") and d != os.environ["ONLY"]):
            continue
        a = gapcut(trim(load(f)))
        y = sg.resample_poly(np.concatenate([np.zeros(4800), a]), 16000, SR)
        txt = " ".join(s.text for s in m.transcribe(y, language="es", beam_size=5)[0])
        r = difflib.SequenceMatcher(None, nrm(txt.replace("330", "trescientos treinta")), nrm(T[k])).ratio()
        f0, _, _ = librosa.pyin(a.astype(float), fmin=70, fmax=300, sr=SR, frame_length=2048)
        f0 = f0[~np.isnan(f0)]; n = len(f0)
        sl = 12 * np.log2(np.median(f0[int(n * .75):]) / np.median(f0[int(n * .4):int(n * .75)])) if n > 8 else 0
        print(f"{k} {d:7s} {r:.2f} {len(a)/SR:4.2f}s {sl:+5.1f}st {txt}", flush=True)
