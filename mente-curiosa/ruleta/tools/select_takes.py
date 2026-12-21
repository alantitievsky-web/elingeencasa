"""Elige la mejor toma de cada trozo (chunks / cand21 / cand42) según Whisper."""
import sys, shutil, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from common import chunks, ROOT
from align import analyze, load, SR
from faster_whisper import WhisperModel

model = WhisperModel("small", device="cpu", compute_type="int8")
A = ROOT / "audio"
for key, sid, tr in chunks():
    cands = [d for d in ("chunks", "cand21", "cand42") if (A / d / f"{key}.wav").exists()]
    if len(cands) < 2:
        continue
    res = []
    for d in cands:
        r = analyze(model, load(A / d / f"{key}.wav"), tr)
        res.append((r["ratio"], -len(r["a"]) / SR, d, r["heard"]))
    res.sort(reverse=True)
    best = res[0]
    for r in res:
        print(f"{key} {r[2]:7s} {r[0]:.2f} {-r[1]:5.2f}s {r[3]}{'   <== ELEGIDA' if r is best else ''}")
    if best[2] != "chunks":
        (A / "cand7").mkdir(exist_ok=True)
        shutil.copy(A / "chunks" / f"{key}.wav", A / "cand7" / f"{key}.wav")
        shutil.copy(A / best[2] / f"{key}.wav", A / "chunks" / f"{key}.wav")
