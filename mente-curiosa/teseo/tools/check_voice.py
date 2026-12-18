"""Transcribe audio/voz.wav por trozo (según timeline) y compara con el guion."""
import json, sys, difflib, pathlib, numpy as np, soundfile as sf, scipy.signal as sg
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from common import norm
from faster_whisper import WhisperModel
ROOT = pathlib.Path(__file__).resolve().parent.parent
v, sr = sf.read(ROOT / "audio/voz.wav", dtype="float32")
tl = json.load(open(ROOT / "src/timeline.json"))
m = WhisperModel("small", device="cpu", compute_type="int8")
chunks = {}
for w in tl["words"]:
    chunks.setdefault(w["chunk"], []).append(w)
for k, ws in chunks.items():
    a = v[int((ws[0]["s"] - 0.1) * sr): int((ws[-1]["e"] + 0.35) * sr)]
    segs, _ = m.transcribe(sg.resample_poly(a, 16000, sr).astype("float32"), language="es")
    heard = " ".join(s.text.strip() for s in segs)
    exp = " ".join(w["d"] for w in ws)
    hn = [norm(x) for x in heard.split()]
    en = [norm(x) for x in exp.split() if not any(c.isdigit() for c in x)]
    hn = [x for x in hn if not any(c.isdigit() for c in x)]
    r = difflib.SequenceMatcher(None, en, hn).ratio()
    flag = "  <--" if r < 0.85 else ""
    print(f"{k} {r:.2f} | {heard}{flag}")
