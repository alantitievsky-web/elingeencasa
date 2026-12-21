"""Utilidades compartidas: lectura del guion y separación pantalla/hablado."""
import json, re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
TOKEN = re.compile(r"\{([^|}]*)\|([^}]*)\}|(\S+)")


def load():
    import os
    return json.loads((ROOT / os.environ.get("GUION", "guion.json")).read_text(encoding="utf-8"))["escenas"]


def chunks():
    """Devuelve [(clave, escena_id, trozo)]."""
    out = []
    for e in load():
        for i, tr in enumerate(e["trozos"]):
            out.append((f"s{e['id']:02d}_{i:02d}", e["id"], tr))
    return out


def parse(text):
    """Lista de tokens de pantalla: {display, spoken:[...], hl}."""
    toks = []
    for m in TOKEN.finditer(text):
        if m.group(3) is not None:
            raw = m.group(3)
            hl = raw.startswith("*") and raw.rstrip("…,.:?!¿¡;").endswith("*")
            disp = raw.replace("*", "")
            toks.append({"display": disp, "spoken": [disp], "hl": hl})
        else:
            raw = m.group(1)
            hl = "*" in raw
            disp = raw.replace("*", "")
            toks.append({"display": disp, "spoken": m.group(2).split(), "hl": hl})
    return toks


def spoken_text(text):
    s = " ".join(w for t in parse(text) for w in t["spoken"])
    return s.replace("…", "...")


def norm(w):
    w = w.lower()
    w = re.sub(r"[^a-záéíóúñü0-9]", "", w)
    return w
