"""Momentos clave (en segundos) derivados de los timestamps de la voz.
Los usa tanto el video (src/cues.json) como la mezcla de SFX."""
import json, re, unicodedata

def norm(w):
    w = unicodedata.normalize("NFD", w.lower())
    w = "".join(c for c in w if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", w)

def build(tl):
    W = tl["words"]
    def word(txt, scene, nth=0, end=False):
        hits = [w for w in W if w["scene"] == scene and norm(w["text"]) == norm(txt)]
        return hits[nth]["end" if end else "start"]
    sc = tl["scenes"]
    c = {
        "hook_stamp": word("PROHIBIDO", 0),
        "s1_year": word("1457.", 1), "s1_king": word("Jacobo", 1), "s1_vs": word("porque", 1),
        "s1_clash": word("tiro", 1), "s1_war": word("guerra.", 1),
        "s2_no": word("no", 2), "s2_1471": word("1471", 2), "s2_1491": word("1491.", 2), "s2_eye": word("otra", 2),
        "s3_year": word("1744", 3), "s3_place": word("Edimburgo", 3), "s3_club": word("primer", 3),
        "s3_rules": word("escribieron", 3), "s3_13": word("13", 3),
        "s4_q": word("18", 4, 0), "s4_year": word("1764", 4), "s4_22": word("22.", 4), "s4_merge": word("Juntaron", 4),
        "s4_18": word("18", 4, 1), "s4_shrug": word("Casi", 4),
        "s5_year": word("1971", 5), "s5_moon": word("LUNA:", 5), "s5_astro": word("astronauta", 5),
        "s5_swing": word("pegó", 5), "s5_iron": word("fierro", 5),
        "s6_hoy": word("hoy?", 6), "s6_us": word("Estados", 6, 0), "s6_48": word("48", 6), "s6_campo": word("campo,", 6),
        "s6_sim": word("simuladores", 6), "s6_range": word("driving", 6), "s6_world": word("resto", 6),
        "s6_112": word("112", 6),
        "s7_prohib": word("prohibido…", 7), "s7_moon": word("Luna.", 7), "s7_you": word("Tú", 7),
        "s7_brand": word("Mente", 7), "s7_putt": word("porque", 7), "s7_last": word("prohibición.", 7, end=True),
    }
    c["s7_hole"] = round(c["s7_last"] + 0.25, 3)
    c["s4_18_done"] = round(c["s4_18"] + 0.55, 3)
    c["s6_48_done"] = round(c["s6_48"] + 1.5, 3)
    c["s6_112_done"] = round(c["s6_112"] + 1.3, 3)
    return {k: round(v, 3) for k, v in c.items()}

if __name__ == "__main__":
    tl = json.load(open("src/timeline.json"))
    c = build(tl)
    json.dump(c, open("src/cues.json", "w"), indent=1)
    for k, v in c.items(): print(k, v)
