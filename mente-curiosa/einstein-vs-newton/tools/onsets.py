"""Ajusta la primera palabra de cada frase a la energía real de la voz (nunca antes de que suene)."""
import json, pathlib, numpy as np, soundfile as sf
ROOT = pathlib.Path(__file__).resolve().parent.parent
tl = json.loads((ROOT / "src/timeline.json").read_text(encoding="utf-8"))
a, sr = sf.read(ROOT / "audio/voz.wav")
hop = int(sr * 0.01)
e = np.array([np.sqrt((a[i:i + hop] ** 2).mean()) for i in range(0, len(a) - hop, hop)])
th = 0.02 * e.max()
for l in tl["lines"]:
    ws = [w for w in tl["words"] if w["chunk"] == l["k"]]
    i0, i1 = int(l["s"] * 100), int(l["e"] * 100)
    on = next((i for i in range(i0, i1) if e[i] > th), i0) / 100
    if ws[0]["s"] < on - 0.06:
        print("ajuste", l["k"], ws[0]["d"], ws[0]["s"], "->", round(on - 0.02, 3))
        ws[0]["s"] = round(on - 0.02, 3)
        ws[0]["e"] = max(ws[0]["e"], ws[0]["s"] + 0.1)
(ROOT / "src/timeline.json").write_text(json.dumps(tl, ensure_ascii=False, indent=1), encoding="utf-8")
