"""Recorta silencios, transcribe cada trozo con Whisper (tiempos por palabra),
alinea con el guion, une la narración y escribe src/timeline.json.

Uso: python -I align.py [--check]   (--check solo reporta la calidad de cada trozo)
"""
import os, sys, json, difflib, pathlib
import numpy as np, soundfile as sf, scipy.signal as sg
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from common import chunks, parse, norm, ROOT
from silence import compress_silences
from faster_whisper import WhisperModel

SR = 24000
LEAD = 0.15          # silencio inicial
TAIL = 0.5           # cola tras la última palabra
TEMPO = float(next((a.split("=")[1] for a in sys.argv if a.startswith("--tempo=")), "1.0"))
PAUSE = float(next((a.split("=")[1] for a in sys.argv if a.startswith("--pause=")), "1.0"))
MAXGAP = 0.12
CH = ROOT / "audio" / os.environ.get("CH", "chunks")


def load(f):
    a, sr = sf.read(f, dtype="float32")
    if a.ndim > 1:
        a = a.mean(1)
    if sr != SR:
        a = sg.resample_poly(a, SR, sr).astype("float32")
    return a


def trim(a, thr_db=-42, pad=0.04):
    env = np.sqrt(np.convolve(a ** 2, np.ones(480) / 480, mode="same"))
    thr = 10 ** (thr_db / 20) * max(env.max(), 1e-6)
    idx = np.where(env > thr)[0]
    if len(idx) == 0:
        return a
    s = max(0, idx[0] - int(pad * SR))
    e = min(len(a), idx[-1] + int(pad * SR * 2))
    return a[s:e]


def stretch(a, tempo):
    """Cambio de tempo sin cambiar el tono (ffmpeg atempo)."""
    if abs(tempo - 1) < 1e-3:
        return a
    import subprocess, tempfile, os
    with tempfile.TemporaryDirectory() as d:
        i, o = os.path.join(d, "i.wav"), os.path.join(d, "o.wav")
        sf.write(i, a, SR)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", i, "-af", f"rubberband=tempo={tempo}:transients=smooth:formant=preserved:pitchq=quality", o], check=True)
        b, _ = sf.read(o, dtype="float32")
    return b


def gapcut(a, min_gap=0.4):
    """Corta en el primer silencio largo seguido de más sonido (artefactos de la voz sintética)."""
    n = int(0.02 * SR)
    fr = len(a) // n
    if fr < 10:
        return a
    r = 20 * np.log10(np.sqrt((a[: fr * n].reshape(fr, n) ** 2).mean(1)) + 1e-9)
    idx = np.where(r > r.max() - 30)[0]
    for i in range(len(idx) - 1):
        if (idx[i + 1] - idx[i]) * 0.02 > min_gap:
            return a[: (idx[i] + 6) * n]
    return a


def analyze(model, a, tr):
    """Transcribe, recorta balbuceos antes/después del texto y devuelve tiempos por palabra."""
    a = stretch(compress_silences(gapcut(trim(a)), MAXGAP), TEMPO * tr.get("tempo", 1.0))
    toks = parse(tr["t"])
    spoken = [(ti, w) for ti, t in enumerate(toks) for w in t["spoken"]]
    isnum = [any(c.isdigit() for c in toks[ti]["display"]) for ti, _ in spoken]
    a16 = sg.resample_poly(a, 16000, SR).astype("float32")
    segs, _ = model.transcribe(a16, language="es", word_timestamps=True,
                               initial_prompt="Newton contra Einstein. Leibniz, Mercurio, Vulcano, round, relatividad general.")
    W = [w for s in segs for w in (s.words or [])]
    heard = " ".join(w.word.strip() for w in W)
    sm = difflib.SequenceMatcher(None, [norm(w) for _, w in spoken], [norm(w.word) for w in W], autojunk=False)
    blocks = [b for b in sm.get_matching_blocks() if b.size]
    # puntuación sin contar números (Whisper los escribe en cifras)
    sp_n = [norm(w) for (_, w), n in zip(spoken, isnum) if not n]
    cut0 = 0.0
    keep = W
    if blocks:
        fb, lb = blocks[0].b, blocks[-1].b + blocks[-1].size - 1
        extra_after = len(W) - 1 - lb
        if extra_after > 0 and blocks[-1].a + blocks[-1].size >= len(spoken) - 1:
            a = a[: int(min(len(a) / SR, W[lb].end + 0.18) * SR)]
            keep = keep[: lb + 1]
        if fb > 0 and blocks[0].a == 0:
            cut0 = max(0.0, W[fb].start - 0.08)
            a = a[int(cut0 * SR):]
            keep = keep[fb:]
    # cortar sonidos sueltos tras la última palabra (en el primer silencio)
    if blocks and blocks[-1].a + blocks[-1].size >= len(spoken) - 1:
        last_end = W[blocks[-1].b + blocks[-1].size - 1].end - cut0
        n = int(0.02 * SR)
        fr = len(a) // n
        rms = np.sqrt((a[: fr * n].reshape(fr, n) ** 2).mean(1)) if fr else np.zeros(0)
        thr = 10 ** (-46 / 20) * (rms.max() if fr else 1)
        k0 = int((last_end + 0.08) / 0.02)
        quiet = [k for k in range(k0, fr - 2) if (rms[k:k + 2] < thr).all()]
        if quiet:
            q = quiet[0]
            rest = rms[q:]
            if (rest > thr * 6).sum() * 0.02 > 0.15:
                a = a[: (q + 4) * n]
    w_n = [norm(w.word) for w in keep if not any(c.isdigit() for c in w.word)]
    ratio = difflib.SequenceMatcher(None, sp_n, w_n, autojunk=False).ratio()
    times = [None] * len(spoken)
    for blk in blocks:
        for k in range(blk.size):
            w = W[blk.b + k]
            times[blk.a + k] = [max(0, w.start - cut0), max(0, w.end - cut0)]
    dur = len(a) / SR
    if times[0] is not None:
        times[0][0] = min(times[0][0], 0.06)
    times = [None if x is None or x[0] >= dur else [x[0], min(x[1], dur)] for x in times]
    i = 0
    while i < len(times):
        if times[i] is not None:
            i += 1
            continue
        j = i
        while j < len(times) and times[j] is None:
            j += 1
        t0 = times[i - 1][1] if i > 0 else 0.03
        t1 = times[j][0] if j < len(times) else dur - 0.05
        lens = [max(len(spoken[k][1]), 2) for k in range(i, j)]
        tot, acc = sum(lens), t0
        for k, L in zip(range(i, j), lens):
            d = (t1 - t0) * L / tot
            times[k] = [acc, acc + d]
            acc += d
        i = j
    return {"a": a, "times": times, "toks": toks, "spoken": spoken, "ratio": ratio, "heard": heard}


def main():
    model = WhisperModel("small", device="cpu", compute_type="int8")
    check = "--check" in sys.argv
    voice, cursor = [np.zeros(int(LEAD * SR), np.float32)], LEAD
    words, report, chunk_spans, lines = [], [], [], []
    tracks = {"P": [], "C": []}
    silences = []
    for key, sid, tr in chunks():
        r = analyze(model, load(CH / f"{key}.wav"), tr)
        a, times, toks, spoken = r["a"], r["times"], r["toks"], r["spoken"]
        report.append((key, round(r["ratio"], 2), round(len(a) / SR, 2), r["heard"]))
        if check:
            continue
        dur = len(a) / SR
        for ti, t in enumerate(toks):
            ks = [k for k, (x, _) in enumerate(spoken) if x == ti]
            s, e = times[ks[0]][0], times[ks[-1]][1]
            words.append({"d": t["display"], "hl": t["hl"], "s": round(cursor + s, 3),
                          "e": round(cursor + e, 3), "scene": sid, "chunk": key, "who": tr["who"]})
        chunk_spans.append((sid, cursor, cursor + dur))
        lines.append({"k": key, "who": tr["who"], "s": round(cursor, 3), "e": round(cursor + dur, 3), "scene": sid})
        tracks[tr["who"]].append((len(np.concatenate(voice)), a))
        voice.append(a)
        pause = 0.5 if tr["pausa"] >= 0.5 else tr["pausa"] * PAUSE / TEMPO
        if tr["pausa"] >= 0.5:
            silences.append([round(cursor + dur, 3), round(cursor + dur + pause, 3)])
        voice.append(np.zeros(int(pause * SR), np.float32))
        cursor += dur + pause

    for r in report:
        flag = "  <-- REVISAR" if r[1] < 0.8 else ""
        print(f"{r[0]}  {r[1]:.2f}  {r[2]:5.2f}s  {r[3]}{flag}")
    if check:
        return

    # arreglar solapes/monotonía
    for a_, b_ in zip(words, words[1:]):
        if b_["s"] < a_["s"]:
            b_["s"] = a_["s"] + 0.05
        a_["e"] = min(max(a_["e"], a_["s"] + 0.08), max(b_["s"], a_["s"] + 0.08))

    v = np.concatenate(voice + [np.zeros(int(TAIL * SR), np.float32)])
    total = len(v) / SR
    sf.write(ROOT / os.environ.get("VOZ_OUT", "audio/voz.wav"), v, SR)

    scenes = []
    ids = sorted({s for s, _, _ in chunk_spans})
    for n, sid in enumerate(ids):
        spans = [(a_, b_) for s, a_, b_ in chunk_spans if s == sid]
        start = 0.0 if n == 0 else (scenes[-1]["voiceEnd"] + spans[0][0]) / 2
        if n > 0:
            scenes[-1]["end"] = round(start, 3)
        scenes.append({"id": sid, "start": round(start, 3), "voiceStart": round(spans[0][0], 3),
                       "voiceEnd": round(spans[-1][1], 3), "end": round(total, 3)})
    tl = {"fps": 30, "total": round(total, 3), "scenes": scenes, "words": words, "lines": lines, "silences": silences}
    # envolvente de la boca por personaje (30 fps)
    n = int(total * 30) + 2
    mouth = {}
    for who, segs in tracks.items():
        env = np.zeros(n)
        for off, a in segs:
            hop = SR // 30
            for k in range(len(a) // hop):
                fr = (off + k * hop) // hop
                if fr < n:
                    env[fr] = max(env[fr], np.sqrt(np.mean(a[k * hop:(k + 1) * hop] ** 2)))
        env = env / (np.percentile(env[env > 0], 95) + 1e-9) if (env > 0).any() else env
        mouth[who] = [round(float(min(1, x)), 2) for x in env]
    (ROOT / "src" / "mouth.json").write_text(json.dumps(mouth), encoding="utf-8")
    (ROOT / os.environ.get("TL_OUT", "src/timeline.json")).write_text(json.dumps(tl, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"TOTAL {total:.2f}s")
    for s in scenes:
        print(s)


if __name__ == "__main__":
    main()
