"""Utilidades compartidas: lectura del guion y separación pantalla/hablado."""
import json, re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
TOKEN = re.compile(r"([¡¿«]*)\{([^|}]*)\|([^}]*)\}([^\s]*)|(\S+)")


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
        if m.group(5) is not None:
            raw = m.group(5)
            core = raw.lstrip("¡¿«").rstrip("…,.:?!¿¡;»")
            hl = core.startswith("*") and core.endswith("*")
            disp = raw.replace("*", "")
            toks.append({"display": disp, "spoken": [disp], "hl": hl})
        else:
            pre, raw, sp, post = m.group(1), m.group(2), m.group(3), m.group(4)
            hl = "*" in raw
            disp = pre + raw.replace("*", "") + post
            toks.append({"display": disp, "spoken": (pre + sp + post).split(), "hl": hl})
    return toks


def spoken_text(text):
    s = " ".join(w for t in parse(text) for w in t["spoken"])
    return s.replace("…", "...")


def norm(w):
    w = w.lower()
    w = re.sub(r"[^a-záéíóúñü0-9]", "", w)
    return w
