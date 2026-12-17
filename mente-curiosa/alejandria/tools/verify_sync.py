"""Transcribe el audio del MP4 final y mide el desfase entre voz y subtítulos."""
import json, sys, subprocess, tempfile, os, difflib, pathlib, numpy as np, soundfile as sf
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from common import norm
from faster_whisper import WhisperModel
ROOT = pathlib.Path(__file__).resolve().parent.parent
d = tempfile.mkdtemp()
subprocess.run(["ffmpeg", "-v", "error", "-i", str(ROOT / "entregables/alejandria_final.mp4"), "-ac", "1", "-ar", "16000", f"{d}/a.wav"], check=True)
a, _ = sf.read(f"{d}/a.wav", dtype="float32")
m = WhisperModel("small", device="cpu", compute_type="int8")
segs, _ = m.transcribe(a, language="es", word_timestamps=True)
W = [w for s in segs for w in s.words]
tl = json.load(open(ROOT / "src/timeline.json"))
S = tl["words"]
sm = difflib.SequenceMatcher(None, [norm(x["d"]) for x in S], [norm(w.word) for w in W], autojunk=False)
diffs = []
for b in sm.get_matching_blocks():
    for k in range(b.size):
        diffs.append(S[b.a + k]["s"] - W[b.b + k].start)
diffs = np.array(diffs)
print(f"palabras emparejadas: {len(diffs)}/{len(S)}")
print(f"desfase subtítulo-voz: mediana {np.median(diffs)*1000:.0f} ms, p90 |abs| {np.percentile(np.abs(diffs),90)*1000:.0f} ms, máx {np.abs(diffs).max()*1000:.0f} ms")
print("TRANSCRIPCIÓN:", " ".join(w.word.strip() for w in W))
for b in sm.get_matching_blocks():
    for k in range(b.size):
        x, w = S[b.a + k], W[b.b + k]
        if abs(x["s"] - w.start) > 0.25:
            print(f"  {x['d']:15s} sub {x['s']:.2f}  voz {w.start:.2f}")
for w in W:
    if norm(w.word) in ("ah", "lejo"):
        print("  ->", w.word, round(w.start, 2), round(w.end, 2))
