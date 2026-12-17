"""Música original + efectos de sonido sintetizados (100 % propios) y mezcla final.

Salidas:
  public/mix.wav               voz + música + efectos (lo que usa el video)
  audio/mix_sin_musica.wav     voz + efectos (para poner música dentro de TikTok)
  audio/musica.wav             solo música + efectos
"""
import json, pathlib, re, unicodedata
import numpy as np, soundfile as sf, scipy.signal as sg

ROOT = pathlib.Path(__file__).resolve().parent.parent
SR = 44100
rng = np.random.default_rng(11)
TL = json.loads((ROOT / "src" / "timeline.json").read_text(encoding="utf-8"))
TOTAL = TL["total"]
N = int(TOTAL * SR) + SR


def clean(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s)


def W(scene, word, n=0, edge="s"):
    m = [w for w in TL["words"] if w["scene"] == scene and clean(w["d"]) == clean(word)]
    return m[min(n, len(m) - 1)][edge]


SC = {s["id"]: s for s in TL["scenes"]}
t_ = lambda d: np.arange(int(d * SR)) / SR


def place(buf, x, at, gain=1.0):
    i = int(at * SR)
    if i < 0:
        x, i = x[-i:], 0
    j = min(len(buf), i + len(x))
    if j > i:
        buf[i:j] += x[: j - i] * gain


def lp(x, fc, order=2):
    b, a = sg.butter(order, fc / (SR / 2), "low")
    return sg.lfilter(b, a, x)


def hp(x, fc, order=2):
    b, a = sg.butter(order, fc / (SR / 2), "high")
    return sg.lfilter(b, a, x)


def bp(x, f1, f2, order=2):
    b, a = sg.butter(order, [f1 / (SR / 2), f2 / (SR / 2)], "band")
    return sg.lfilter(b, a, x)


def env_adsr(n, a=0.01, r=0.3):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    e[:na] = np.linspace(0, 1, na)
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


hz = lambda midi: 440 * 2 ** ((midi - 69) / 12)

# ---------------------------------------------------------------- MÚSICA
music = np.zeros((N, 2))

# acordes por escena (MIDI); modo Hijaz en Re para sabor egipcio
CHORDS = {1: [38, 50, 53, 57], 2: [38, 50, 54, 57], 3: [43, 55, 58, 62], 4: [39, 51, 55, 58],
          5: [38, 50, 54, 57], 6: [36, 48, 51, 55], 7: [38, 50, 53, 57], 8: [34, 46, 50, 53],
          9: [43, 55, 58, 62], 10: [38, 50, 53, 57], 11: [38, 50, 54, 57, 62]}


def pad(chord, dur):
    t = t_(dur)
    x = np.zeros_like(t)
    for k, m in enumerate(chord):
        f = hz(m)
        for det in (-0.12, 0.12):
            ph = rng.uniform(0, 2 * np.pi)
            saw = 2 * ((t * f * (1 + det / 100) + ph / (2 * np.pi)) % 1) - 1
            x += saw * (0.5 if k == 0 else 0.3)
    x = lp(x, 900, 2)
    lfo = 0.75 + 0.25 * np.sin(2 * np.pi * 0.15 * t)
    return x * lfo * env_adsr(len(t), 0.6, 0.6)


for sid, s in SC.items():
    a, b = s["start"], s["end"] + 0.6
    x = pad(CHORDS[sid], b - a) * 0.10
    place(music[:, 0], x, a)
    place(music[:, 1], np.roll(x, 300), a)

# punteo tipo laúd (Karplus-Strong) en escala Hijaz de Re
HIJAZ = [62, 63, 66, 67, 69, 70, 72, 74]


def pluck(f, dur=0.9, bright=0.5):
    n = int(dur * SR)
    L = int(SR / f)
    buf = rng.uniform(-1, 1, L)
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % L]
        buf[i % L] = 0.5 * (buf[i % L] + buf[(i + 1) % L]) * 0.994
    return lp(out, 3500) * env_adsr(n, 0.002, 0.2)


PLUCKS = {}


def cached_pluck(m):
    if m not in PLUCKS:
        PLUCKS[m] = pluck(hz(m))
    return PLUCKS[m]


MOTIF = [0, 1, 2, 1, 3, 2, 1, 0, 4, 3, 2, 1, 2, 1, 0, -1]
BPM = 100
eighth = 60 / BPM / 2
pluck_sections = [(2, 6, 1.0, 1), (8, 10, 0.55, 2), (11, 11, 0.6, 2)]
for s0, s1, g, step in pluck_sections:
    a, b = SC[s0]["start"], SC[s1]["end"]
    k = 0
    tt = a
    while tt < b:
        deg = MOTIF[k % len(MOTIF)]
        if deg >= 0 and (k % 16) not in (7, 15):
            m = HIJAZ[deg % len(HIJAZ)] - (12 if (k // 16) % 2 else 0)
            x = cached_pluck(m) * 0.16 * g
            pan = 0.5 + 0.3 * np.sin(k)
            place(music[:, 0], x * (1 - pan), tt)
            place(music[:, 1], x * pan, tt)
        k += 1
        tt += eighth * step


# percusión: dum / tek (ritmo maqsum)
def dum(g=1.0):
    t = t_(0.5)
    f = 50 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) * g


def tek(g=1.0):
    t = t_(0.12)
    return hp(rng.uniform(-1, 1, len(t)), 2500) * np.exp(-t * 45) * g


def taiko(g=1.0):
    t = t_(1.6)
    f = 38 + 70 * np.exp(-t * 18)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3)
    skin = lp(rng.uniform(-1, 1, len(t)), 600) * np.exp(-t * 14)
    return (body + skin * 0.6) * g


MAQSUM = ["D", "T", None, "T", "D", None, "T", None]
for s0, s1, g in [(3, 4, 0.55), (5, 6, 0.45), (7, 7, 0.9)]:
    a, b = SC[s0]["start"], SC[s1]["end"]
    k, tt = 0, a
    while tt < b:
        h = MAQSUM[k % 8]
        if h == "D":
            x = dum(0.5 * g)
        elif h == "T":
            x = tek(0.18 * g)
        else:
            x = None
        if x is not None:
            place(music[:, 0], x, tt)
            place(music[:, 1], x, tt)
        k += 1
        tt += eighth

for at in [W(7, "48"), W(7, "quemó"), W(7, "fuego"), SC[7]["start"]]:
    x = taiko(0.6)
    place(music[:, 0], x, at - 0.02)
    place(music[:, 1], x, at - 0.02)

# silencio dramático tras el "disco rayado" (escena 1)
fz = W(1, "Pues") - 0.05
cut0, cut1 = int(fz * SR), int((W(1, "no") - 0.02) * SR)
music[cut0:cut1] *= 0.0

# ---------------------------------------------------------------- EFECTOS
sfx = np.zeros((N, 2))


def add(x, at, g=1.0, pan=0.5):
    place(sfx[:, 0], x * g * (1 - pan) * 2 * 0.5 ** 0.5, at)
    place(sfx[:, 1], x * g * pan * 2 * 0.5 ** 0.5, at)


def whoosh(d=0.45):
    t = t_(d)
    n = rng.uniform(-1, 1, len(t))
    out = np.zeros_like(t)
    seg = 256
    for i in range(0, len(t), seg):
        c = 300 + 2500 * np.sin(np.pi * i / len(t)) ** 2
        out[i:i + seg] = bp(n[max(0, i - 512):i + seg], c * 0.7, c * 1.3)[-len(out[i:i + seg]):]
    return out * np.sin(np.pi * t / d) ** 2


def scratch():
    t = t_(0.55)
    n = rng.uniform(-1, 1, len(t))
    sweep = 400 + 1600 * np.abs(np.sin(2 * np.pi * 3.2 * t))
    out = np.zeros_like(t)
    seg = 128
    for i in range(0, len(t), seg):
        c = sweep[i]
        out[i:i + seg] = bp(n[max(0, i - 512):i + seg], c * 0.8, c * 1.25)[-len(out[i:i + seg]):]
    return out * np.exp(-t * 2.5) * 2.2


def stamp():
    t = t_(0.9)
    boom = np.sin(2 * np.pi * np.cumsum(45 + 120 * np.exp(-t * 25)) / SR) * np.exp(-t * 5)
    click = hp(rng.uniform(-1, 1, len(t)), 1500) * np.exp(-t * 60)
    return boom * 1.2 + click * 0.8


def crackle(d):
    t = t_(d)
    x = lp(np.cumsum(rng.uniform(-1, 1, len(t))) * 0.02, 400)
    x = x - lp(x, 20)
    pops = np.zeros_like(t)
    for _ in range(int(d * 22)):
        i = rng.integers(0, len(t) - 2000)
        L = rng.integers(80, 600)
        pops[i:i + L] += hp(rng.uniform(-1, 1, L), 1800) * np.exp(-np.arange(L) / (L / 4)) * rng.uniform(0.2, 1)
    return (x * 1.5 + pops * 0.5) * env_adsr(len(t), 0.4, 0.5)


def scribble(d):
    t = t_(d)
    n = hp(rng.uniform(-1, 1, len(t)), 3000)
    am = (np.sin(2 * np.pi * 9 * t) > 0.1).astype(float)
    return n * lp(am, 60) * 0.35


def coins():
    t = t_(1.2)
    x = np.zeros_like(t)
    for k in range(10):
        st = rng.uniform(0, 0.5)
        i = int(st * SR)
        tt = t[: len(t) - i]
        f = rng.uniform(2500, 6000)
        x[i:] += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 18) * rng.uniform(0.3, 1)
    return x * 0.4


def tick():
    t = t_(0.03)
    return hp(rng.uniform(-1, 1, len(t)), 2000) * np.exp(-t * 200)


def powerdown():
    t = t_(1.2)
    f = 420 * np.exp(-t * 2.5) + 30
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.5) * 0.6


def ding():
    t = t_(1.5)
    return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in [(1318, 3), (1975, 4), (2637, 6)]) * 0.25


def riser(d=0.8):
    t = t_(d)
    return bp(rng.uniform(-1, 1, len(t)), 800, 5000) * (t / d) ** 2 * 0.5


for s in TL["scenes"][1:]:
    add(whoosh(), s["start"] - 0.25, 0.35, pan=0.3 + 0.4 * (s["id"] % 2))

add(crackle(fz), 0.0, 0.5)
add(scratch(), fz, 0.55)
add(riser(0.5), W(1, "no") - 0.5, 0.4)
add(stamp(), W(1, "no"), 0.9)
add(scribble(W(3, "dueño") - W(3, "copiaban") + 0.1), SC[3]["start"] + (W(3, "copiaban") - SC[3]["start"]) - 0.2, 0.5)
add(coins(), W(4, "fortuna") + 0.6, 0.5)
add(coins(), W(4, "perder"), 0.6)
tN = W(6, "Nadie")
tt, k = SC[6]["start"] + 0.2, 0
while tt < tN:
    add(tick(), tt, 0.35)
    k += 1
    tt += max(0.04, 0.2 - k * 0.006)
add(stamp(), W(6, "exacta") - 0.1, 0.45)
add(crackle(W(7, "Pero") - W(7, "quemó")), W(7, "quemó"), 0.6)
add(stamp(), W(9, "mito"), 0.9)
add(riser(0.5), W(9, "mito") - 0.5, 0.4)
add(powerdown(), W(10, "pasar"), 0.7)
add(ding(), SC[11]["start"] + 0.5, 0.5)

# ---------------------------------------------------------------- MEZCLA
voz, vsr = sf.read(ROOT / "audio" / "voz.wav", dtype="float32")
voz = sg.resample_poly(voz, SR, vsr)
voz = hp(voz, 70)
voz = voz / (np.max(np.abs(voz)) + 1e-9) * 0.9
vz = np.zeros(N)
vz[: len(voz)] = voz[:N]
env = np.sqrt(np.maximum(lp(vz ** 2, 8), 0))
env = env / (env.max() + 1e-9)
duck = 1 - 0.65 * np.clip(env * 3, 0, 1)
duck = lp(duck, 3)
music *= duck[:, None]

fade = np.ones(N)
fo = int(1.0 * SR)
end = int(TOTAL * SR)
fade[end - fo:end] = np.linspace(1, 0, fo)
fade[end:] = 0
music *= fade[:, None]
sfx *= fade[:, None]

voice_st = np.stack([vz, vz], 1)
mix = voice_st * 1.0 + music * 0.9 + sfx * 0.8
nomusic = voice_st + sfx * 0.8


def norm(x):
    return (x / (np.max(np.abs(x)) + 1e-9) * 0.89)[: int(TOTAL * SR)]


(ROOT / "public").mkdir(exist_ok=True)
sf.write(ROOT / "public" / "mix_raw.wav", norm(mix), SR)
sf.write(ROOT / "audio" / "mix_sin_musica_raw.wav", norm(nomusic), SR)
sf.write(ROOT / "audio" / "musica.wav", norm(music + sfx), SR)
print("ok", TOTAL)
