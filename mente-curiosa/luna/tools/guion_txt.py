"""Escribe guion_luna.txt: guion con tiempos reales (de src/timeline.json)."""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from common import ROOT, chunks, parse

TL = json.loads((ROOT / "src" / "timeline.json").read_text(encoding="utf-8"))
VIS = {
    1: "Luna llena sobre un cielo nocturno con colinas; se desvanece en polvo al decir \"ya no está\".",
    2: "Rayo de luz Luna→Tierra con contador 0.0→1.3 s; comparación de paisaje con Luna / sin Luna.",
    3: "Tierra con abultamiento de marea hacia la Luna; la Luna desaparece y la marea se reduce; tanques HOY vs SIN LUNA (≈ 1/3).",
    4: "Fases lunares; corales desovando bajo la luna llena; crías de tortuga avanzando hacia el horizonte claro del mar.",
    5: "Tierra girando con el eje inclinado 23.4°; la Luna deja de orbitar y el eje empieza a oscilar; íconos de clima y estaciones.",
    6: "Eclipse total de Sol; la Luna se aparta y el eclipse desaparece.",
    7: "Tierra sola con la órbita vacía; logo \"Mente Curiosa\" + botón seguir.",
}
NAMES = {1: "GANCHO", 2: "LO PRIMERO QUE NOTARÍAS", 3: "LAS MAREAS", 4: "LA VIDA", 5: "EL EJE DE LA TIERRA", 6: "DATO EXTRA", 7: "CIERRE"}
fmt = lambda s: f"{int(s // 60):02d}:{s % 60:05.2f}"
out = ["GUION — ¿Qué pasaría si la Luna desapareciera esta noche?  (Mente Curiosa)",
       f"Duración total: {TL['total']:.1f} s · tiempos en mm:ss.cc (inicio–fin de cada frase en el video final)", ""]
by = {}
for w in TL["words"]:
    by.setdefault(w["chunk"], []).append(w)
for sc in TL["scenes"]:
    out.append(f"[{sc['id']}] {NAMES[sc['id']]}  ({fmt(sc['start'])} – {fmt(sc['end'])})")
    out.append(f"    Visual: {VIS[sc['id']]}")
    for key, sid, tr in chunks():
        if sid != sc["id"]:
            continue
        ws = by[key]
        txt = " ".join(t["display"] for t in parse(tr["t"]))
        out.append(f"    {fmt(ws[0]['s'])} – {fmt(ws[-1]['e'])}   {txt}")
    out.append("")
out.append("Nota de lectura: \"1.3\" se lee \"uno punto tres\".")
(ROOT / "guion_luna.txt").write_text("\n".join(out), encoding="utf-8")
print("\n".join(out))
