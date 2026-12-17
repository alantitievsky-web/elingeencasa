"""Exporta los subtítulos (.srt) con la misma paginación que el video."""
import json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
TL = json.loads((ROOT / "src" / "timeline.json").read_text(encoding="utf-8"))
words = TL["words"]

pages, cur = [], []


def flush():
    global cur
    if cur:
        pages.append(cur)
    cur = []


for i, w in enumerate(words):
    if i and words[i - 1]["chunk"] != w["chunk"]:
        flush()
    chars = sum(len(x["d"]) + 1 for x in cur) + len(w["d"])
    if len(cur) >= 4 or chars > 24:
        flush()
    cur.append(w)
    if re.search(r"[.,:;?!…]$", w["d"]) and len(cur) >= 2:
        flush()
flush()


def ts(x):
    ms = int(round(x * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


out = []
for n, pg in enumerate(pages):
    s = pg[0]["s"] - 0.06
    e = pg[-1]["e"]
    nxt = pages[n + 1][0]["s"] - 0.06 if n + 1 < len(pages) else e + 0.8
    e = min(nxt, e + 0.6)
    out.append(f"{n + 1}\n{ts(s)} --> {ts(e)}\n{' '.join(x['d'] for x in pg)}\n")
(ROOT / "entregables" / "alejandria_subtitulos.srt").write_text("\n".join(out), encoding="utf-8")
print(len(pages), "subtítulos")
