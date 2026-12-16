"""Concatena la voz por escena, obtiene timestamps por palabra con faster-whisper
y los alinea al texto del guion. Salida: public/voice.wav + src/timeline.json"""
import sys, os, glob, json, wave, re, subprocess, difflib, unicodedata
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from script import SCENES
from faster_whisper import WhisperModel

SR = None
GAP = 0.18      # silencio entre escenas (s)
LEAD = 0.10     # silencio inicial
TAIL = 2.2      # cola final para el hoyo + loop

def read(p):
    with wave.open(p) as w:
        return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768

def trim(x, th=0.01):
    idx = np.where(np.abs(x) > th)[0]
    a = max(0, idx[0] - int(0.03 * SR)); b = min(len(x), idx[-1] + int(0.06 * SR))
    return x[a:b]

def norm(w):
    w = unicodedata.normalize("NFD", w.lower())
    w = "".join(c for c in w if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", w)

files = sorted(glob.glob("build/vo/*.wav"))
with wave.open(files[0]) as _w: SR = _w.getframerate()
model = WhisperModel("small", device="cpu", compute_type="int8")
t = LEAD
chunks = [np.zeros(int(LEAD * SR), np.float32)]
scenes, words = [], []
for i, (f, (name, say, show)) in enumerate(zip(files, SCENES)):
    x = trim(read(f))
    dur = len(x) / SR
    x16 = np.interp(np.arange(0, len(x), SR / 16000), np.arange(len(x)), x).astype(np.float32)
    segs, _ = model.transcribe(x16, language="es", word_timestamps=True, initial_prompt=say)
    ww = [w for s in segs for w in s.words]
    hyp = [norm(w.word) for w in ww]
    disp = show.replace("…", " ").split()
    ref = [norm(w) for w in say.replace("...", " ").split()]
    times = [None] * len(ref)
    sm = difflib.SequenceMatcher(a=ref, b=hyp, autojunk=False)
    for tag, a0, a1, b0, b1 in sm.get_opcodes():
        if tag == "equal":
            for k in range(a1 - a0):
                times[a0 + k] = (ww[b0 + k].start, ww[b0 + k].end)
        elif tag == "replace" and b1 > b0:
            # repartir el tramo reconocido entre las palabras del guion
            s0, e0 = ww[b0].start, ww[b1 - 1].end
            n = a1 - a0
            for k in range(n):
                times[a0 + k] = (s0 + (e0 - s0) * k / n, s0 + (e0 - s0) * (k + 1) / n)
    # interpolar huecos
    for k in range(len(times)):
        if times[k] is None:
            prev = next((times[j][1] for j in range(k - 1, -1, -1) if times[j]), 0.0)
            nxt = next((times[j][0] for j in range(k + 1, len(times)) if times[j]), dur)
            gapn = next((j for j in range(k + 1, len(times)) if times[j]), len(times)) - k
            span = (nxt - prev) / (gapn + 0)
            times[k] = (prev, prev + span)
    matched = sum(1 for tag, a0, a1, *_ in sm.get_opcodes() if tag == "equal" for _ in range(a1 - a0))
    print(f"{name}: {dur:.2f}s  match {matched}/{len(ref)}")
    for k, (d, (s, e)) in enumerate(zip(disp, times)):
        words.append({"text": d, "start": round(t + s, 3), "end": round(t + e, 3), "scene": i})
    scenes.append({"name": name, "start": round(t, 3), "voEnd": round(t + dur, 3)})
    chunks.append(x)
    t += dur
    if i < len(files) - 1:
        chunks.append(np.zeros(int(GAP * SR), np.float32)); t += GAP
chunks.append(np.zeros(int(TAIL * SR), np.float32)); t += TAIL
for i, s in enumerate(scenes):
    s["end"] = scenes[i + 1]["start"] if i + 1 < len(scenes) else round(t, 3)
y = np.concatenate(chunks)
y = y / np.max(np.abs(y)) * 10 ** (-3 / 20)   # pico a -3 dB
with wave.open("build/voice.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((y * 32767).astype(np.int16).tobytes())
json.dump({"fps": 30, "duration": round(t, 3), "scenes": scenes, "words": words},
          open("src/timeline.json", "w"), ensure_ascii=False, indent=1)
print("TOTAL", round(t, 2))
