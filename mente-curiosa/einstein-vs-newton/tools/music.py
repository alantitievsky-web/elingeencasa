"""Música original de box juguetona (metales, batería, bajo, 104 BPM) + efectos sintetizados + mezcla.

- La música baja ~12 dB bajo la voz (ducking por envolvente).
- Se corta en seco en cada pausa de remate (TL["silences"]): silencio total.
- En el final baja; casi desaparece en «Newton, perdóname»; regresa en el abrazo.
Salidas:
  public/mix_raw.wav           voz + música + efectos
  audio/mix_sin_musica_raw.wav voz + efectos
"""
import json, os, pathlib, re, unicodedata
import numpy as np, soundfile as sf, scipy.signal as sg, pyloudnorm as pyln

ROOT = pathlib.Path(__file__).resolve().parent.parent
SR = 44100
rng = np.random.default_rng(11)
TL = json.loads((ROOT / os.environ.get("TL_IN", "src/timeline.json")).read_text(encoding="utf-8"))
VOZ = os.environ.get("VOZ_IN", "audio/voz.wav")
OUT = os.environ.get("MIX_OUT", "public/mix_raw.wav")
OUT2 = os.environ.get("MIX2_OUT", "audio/mix_sin_musica_raw.wav")
TOTAL = TL["total"]
N = int(TOTAL * SR) + SR
MUSIC_BED_DB = 3.0     # música sin voz: 3 dB por debajo de la voz
DUCK_DB = 9.0          # bajo la voz: queda ~12 dB por debajo


def clean(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s)


def W(scene, word, n=0, edge="s"):
    m = [w for w in TL["words"] if w["scene"] == scene and clean(w["d"]) == clean(word)]
    return m[min(n, len(m) - 1)][edge]


SC = {s["id"]: s for s in TL["scenes"]}
LINES = {}
for l in TL["lines"]:
    LINES.setdefault(l["scene"], []).append(l)
L = lambda sid, i, e="s": LINES[sid][i][e]
t_ = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)


def place(buf, x, at, gain=1.0):
    i = int(at * SR)
    if i < 0:
        x, i = x[-i:], 0
    j = min(len(buf), i + len(x))
    if j > i:
        buf[i:j] += x[: j - i] * gain


def lp(x, fc, o=2):
    b, a = sg.butter(o, min(fc, SR / 2 - 100) / (SR / 2), "low"); return sg.lfilter(b, a, x)


def hp(x, fc, o=2):
    b, a = sg.butter(o, fc / (SR / 2), "high"); return sg.lfilter(b, a, x)


def bp(x, f1, f2, o=2):
    b, a = sg.butter(o, [f1 / (SR / 2), f2 / (SR / 2)], "band"); return sg.lfilter(b, a, x)


def env(n, a=0.01, r=0.3):
    e = np.ones(n); na, nr = max(1, int(a * SR)), int(r * SR)
    e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e


def mixs(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[:len(x)] += x
    return o


# ---------------------------------------------------------------- MÚSICA (Fa mayor, 104 BPM, swing)
music = np.zeros((N, 2))
BPM = 104
beat = 60 / BPM
bar = beat * 4
# F  Dm  Bb  C7
PROG = [[41, 57, 60, 65], [38, 57, 62, 65], [34, 58, 62, 65], [36, 58, 64, 67]]
SW = 0.16 * beat  # swing de la corchea de contratiempo


def brass(notes, d, bright=1.0):
    """Metales: sierras desafinadas con filtro que se abre (stab)."""
    t = t_(d); x = np.zeros_like(t)
    for m in notes:
        for det in (-0.25, 0.0, 0.25):
            x += 2 * ((t * hz(m) * (1 + det / 100) + rng.uniform(0, 1)) % 1) - 1
    x /= len(notes) * 3
    fc = 600 + 3200 * bright * np.exp(-t * 7)
    out = np.zeros_like(x); seg = 512; zi = None
    for i in range(0, len(x), seg):
        b, a = sg.butter(2, min(fc[i], 16000) / (SR / 2), "low")
        if zi is None: zi = sg.lfilter_zi(b, a) * 0
        out[i:i + seg], zi = sg.lfilter(b, a, x[i:i + seg], zi=zi)
    return np.tanh(out * 2.2) * env(len(t), 0.012, min(0.08, d * 0.4))


def kick():
    t = t_(0.35)
    return np.sin(2 * np.pi * np.cumsum(48 + 120 * np.exp(-t * 40)) / SR) * np.exp(-t * 9)


def snare():
    t = t_(0.22)
    return bp(rng.uniform(-1, 1, len(t)), 1200, 7000) * np.exp(-t * 18) * 0.8 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.6


def hat(o=False):
    t = t_(0.18 if o else 0.05); return hp(rng.uniform(-1, 1, len(t)), 7000) * np.exp(-t * (20 if o else 90))


def bass(m, d):
    t = t_(d)
    x = np.sin(2 * np.pi * hz(m) * t) + 0.35 * np.sin(2 * np.pi * hz(m) * 2 * t) + 0.15 * (2 * ((t * hz(m)) % 1) - 1)
    return lp(x, 900) * env(len(t), 0.004, 0.05) * np.exp(-t * 2)


# intensidad por escena (8 = final: baja)
INT = {1: 1.0, 2: 0.8, 3: 0.85, 4: 1.0, 5: 0.85, 6: 1.0, 7: 0.95, 8: 0.55, 9: 1.0}


def scene_at(tt):
    return max([s["id"] for s in TL["scenes"] if s["start"] <= tt + 0.01] or [1])


RIFF = [(0, 0, 0.35), (1.5, 1, 0.3), (2.5, 2, 0.25), (3, 1, 0.5)]  # (pulso, voz del acorde, dur en pulsos)
k_bar, tt = 0, 0.0
while tt < TOTAL + 1:
    ch = PROG[k_bar % 4]
    sid = scene_at(tt)
    it = INT.get(sid, 0.8)
    for b in range(4):
        b0 = tt + b * beat
        if b in (0, 2) or (b == 3 and k_bar % 2):
            place(music[:, 0], kick() * 0.55 * it, b0); place(music[:, 1], kick() * 0.55 * it, b0)
        if b in (1, 3):
            s = snare() * 0.32 * it
            place(music[:, 0], s * 0.9, b0); place(music[:, 1], s, b0)
        for off in (0, beat / 2 + SW):
            h = hat(o=(b == 3 and off > 0)) * 0.07 * it
            place(music[:, 0], h * 0.6, b0 + off); place(music[:, 1], h, b0 + off)
        # bajo caminante
        walk = [ch[0], ch[0] + 7, ch[0] + 12, ch[0] + 10][b]
        bb = bass(walk - 12 + 12, beat * 0.85) * 0.3 * it
        place(music[:, 0], bb, b0); place(music[:, 1], bb, b0)
    # metales: stabs en sincopa
    for pos, v, dd in RIFF:
        top = ch[1:]
        notes = [n + (12 if v == 2 else 0) for n in top]
        x = brass(notes, dd * beat + 0.05, 1.0 if v != 1 else 0.7) * 0.22 * it
        at = tt + pos * beat + (SW if pos % 1 else 0)
        place(music[:, 0], x, at); place(music[:, 1], np.roll(x, 220), at)
    # cada 4 compases: frase de trompeta
    if k_bar % 4 == 3:
        for i, m in enumerate([72, 74, 76, 79, 77, 76]):
            x = brass([m], beat * 0.45, 1.2) * 0.13 * it
            place(music[:, 0], x * 0.7, tt + 2 * beat + i * beat / 3); place(music[:, 1], x, tt + 2 * beat + i * beat / 3)
    k_bar += 1; tt += bar

# ---------------------------------------------------------------- EFECTOS
sfx = np.zeros((N, 2))


def add(x, at, gain=1.0, pan=0.5):
    place(sfx[:, 0], x * gain * (1 - pan) * 1.414, at); place(sfx[:, 1], x * gain * pan * 1.414, at)


def bell_ring(n=2, gap=0.22):
    out = np.zeros(int((n * gap + 1.6) * SR))
    for k in range(n):
        t = t_(1.5)
        x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * dcy) * g for f, dcy, g in [(1180, 2.5, 1), (2950, 4, 0.5), (4420, 6, 0.3), (1760, 3, 0.4)])
        i = int(k * gap * SR); out[i:i + len(x)] += x * 0.6
    return out


def punch(g=1.0):
    t = t_(0.3)
    body = np.sin(2 * np.pi * np.cumsum(60 + 160 * np.exp(-t * 45)) / SR) * np.exp(-t * 16)
    slap = bp(rng.uniform(-1, 1, len(t)), 600, 5000) * np.exp(-t * 55)
    return (body * 1.1 + slap * 0.9) * g


def whoosh(d=0.4, lo=300, hi=2800):
    t = t_(d); n = rng.uniform(-1, 1, len(t)); out = np.zeros_like(t); seg = 256
    for i in range(0, len(t), seg):
        c = lo + (hi - lo) * np.sin(np.pi * i / len(t)) ** 2
        out[i:i + seg] = bp(n[max(0, i - 512):i + seg], c * 0.7, c * 1.3)[-len(out[i:i + seg]):]
    return out * np.sin(np.pi * t / d) ** 2


def boom(d=1.8, f0=36):
    t = t_(d)
    body = np.sin(2 * np.pi * np.cumsum(f0 + 120 * np.exp(-t * 18)) / SR) * np.exp(-t * 2.2)
    noise = lp(rng.uniform(-1, 1, len(t)), 700) * np.exp(-t * 7)
    return body * 1.3 + noise * 0.7


def crowd(d=2.0, swell=True, g=1.0):
    t = t_(d); x = np.zeros_like(t)
    for k in range(6):
        f = rng.uniform(400, 1100)
        x += bp(rng.uniform(-1, 1, len(t)), f * 0.6, f * 1.8) * (0.6 + 0.4 * np.sin(2 * np.pi * rng.uniform(2, 6) * t + rng.uniform(0, 6)))
    e = (np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.6) if swell else env(len(t), 0.05, d * 0.6)
    return x * e * 0.5 * g


def groan(d=1.0):
    """Público: «¡aaay!» (formantes de 'a' que bajan)."""
    t = t_(d); x = np.zeros_like(t)
    for k in range(10):
        f0 = rng.uniform(150, 260) * (1 - 0.25 * t / d)
        ph = 2 * np.pi * np.cumsum(f0) / SR
        x += sum(np.sin(ph * h) / h for h in range(1, 12))
    y = bp(x, 600, 1300) * 0.8 + bp(x, 1000, 1600) * 0.5
    return y / (np.max(np.abs(y)) + 1e-9) * env(len(t), 0.05, 0.5)


def stamp():
    t = t_(0.35)
    return np.sin(2 * np.pi * np.cumsum(90 + 120 * np.exp(-t * 60)) / SR) * np.exp(-t * 22) + bp(rng.uniform(-1, 1, len(t)), 200, 2500) * np.exp(-t * 40) * 0.8


def scratch(d=0.5):
    t = t_(d); sp = np.sin(np.pi * t / d * 2.5)
    ph = np.cumsum(1 + 3 * sp) / SR
    x = bp(rng.uniform(-1, 1, len(t)), 500, 4000) * (0.4 + 0.6 * np.abs(sp))
    tone = np.sin(2 * np.pi * 300 * ph * 40) * 0.4
    return (x + tone) * env(len(t), 0.005, 0.05)


def wind(d):
    t = t_(d)
    x = bp(rng.uniform(-1, 1, len(t)), 300, 1200) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * t))
    return x * env(len(t), 0.3, 0.4)


def cricket(d=1.2):
    t = t_(d); x = np.zeros_like(t)
    for k in range(int(d / 0.4)):
        for j in range(3):
            st = k * 0.4 + j * 0.05; i = int(st * SR); tt = t_(0.035)
            c = np.sin(2 * np.pi * 4300 * tt) * np.sin(np.pi * tt / 0.035)
            x[i:i + len(c)] += c[: len(x) - i]
    return x * 0.5


def honk(d=0.6):
    """Sonarse la nariz: graznido nasal."""
    t = t_(d); f = 210 + 40 * np.sin(2 * np.pi * 9 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.tanh(3 * sum(np.sin(ph * h) / h for h in range(1, 8)))
    return bp(x, 400, 2200) * env(len(t), 0.02, 0.15) + bp(rng.uniform(-1, 1, len(t)), 1500, 5000) * env(len(t), 0.02, 0.2) * 0.3


def zoomfx(d=0.18):
    t = t_(d)
    return np.sin(2 * np.pi * np.cumsum(300 + 2500 * t / d) / SR) * env(len(t), 0.005, 0.05) * 0.5 + whoosh(d, 800, 5000) * 0.6


def wobble(d=1.2):
    t = t_(d)
    return np.sin(2 * np.pi * np.cumsum(500 + 200 * np.sin(2 * np.pi * 6 * t)) / SR) * env(len(t), 0.05, 0.3) * 0.4


def paper(d):
    x = np.zeros(int(d * SR) + SR)
    for c in np.cumsum(rng.uniform(0.15, 0.3, 40)):
        if c > d: break
        tt = t_(0.12); s = bp(rng.uniform(-1, 1, len(tt)), 2000, 8000) * np.exp(-tt * 30)
        i = int(c * SR); x[i:i + len(s)] += s * rng.uniform(0.4, 0.9)
    return x


def ding():
    t = t_(0.8); return np.sin(2 * np.pi * 1568 * t) * np.exp(-t * 6) * 0.6


SIL = [tuple(s) for s in TL["silences"]]  # silencio total (música y efectos) antes de cada remate
DUCK_EXTRA = []  # (a, b, dB) bajadas adicionales de la música

# 1 · gancho
add(punch(0.8), 0.0, 0.5); add(bell_ring(2), 0.02, 0.35); add(crowd(2.5), 0.0, 0.4)
add(whoosh(0.35), L(1, 1) - 0.2, 0.35)
# 2 · aguja
add(whoosh(0.4), SC[2]["start"] - 0.15, 0.3)
add(groan(1.0), W(2, "hueso") + 0.1, 0.45)
add(wobble(1.2), W(2, "circulos") - 0.1, 0.35)
add(scratch(0.45), L(2, 5) - 0.02, 0.35)   # remate «esto no se hace»
# 3 · Einstein y su jefe
add(whoosh(0.35), W(3, "calcetines") - 0.3, 0.35)
add(stamp(), W(3, "ascenso") + 0.02, 0.55)
add(punch(0.8), W(3, "revoluciono") + 0.25, 0.4)
add(ding(), W(3, "humanos") + 0.1, 0.25)
# 4 · round 1
add(bell_ring(3), L(4, 0) - 0.05, 0.4); add(crowd(1.8), L(4, 0), 0.3)
add(punch(), W(4, "manzana") - 0.05, 0.55); add(whoosh(0.6, 400, 3000), W(4, "manzana"), 0.25)
add(punch(1.1), W(4, "golpazo"), 0.6); add(crowd(1.6), W(4, "golpazo") + 0.1, 0.35)
add(wind(L(4, 3, "e") - L(4, 3) + 0.1), L(4, 3) - 0.05, 0.3)
add(stamp(), W(4, "reprobo") + 0.05, 0.5)
# 5 · round 2: Mercurio
add(bell_ring(2), L(5, 0) - 0.05, 0.4)
add(whoosh(0.5), L(5, 1) - 0.3, 0.3)
add(whoosh(0.4, 200, 1500), W(5, "vulcano") - 0.15, 0.35)
add(cricket(1.2), W(5, "existia", edge="e") + 0.05, 0.3)
# 6 · Einstein curva el ring
add(whoosh(0.4), SC[6]["start"], 0.3)
add(boom(2.2, 30), W(6, "curvados") - 0.02, 0.95); add(punch(1.2), W(6, "curvados") - 0.02, 0.5)
add(crowd(2.2), W(6, "curvados") + 0.3, 0.4)
add(ding(), W(6, "cuadra") + 0.05, 0.25)
# 7 · round 3: el árbitro
add(bell_ring(3), W(7, "round") - 0.05, 0.4)
add(whoosh(0.3), W(7, "leibniz") - 0.2, 0.3)
add(stamp(), L(7, 2, "e") - 0.3, 0.3)
for k in range(3):
    add(zoomfx(), W(7, "arbitro") + k * 0.35, 0.45)
# 8 · final: rayón de disco, la música se cae
add(scratch(0.5), SC[8]["start"] + 0.02, 0.45)
add(crowd(2.5, g=0.7), W(8, "pelea") - 0.2, 0.3)
add(honk(0.6), W(8, "aguja") - 0.1, 0.4)  # el Compa se suena con el calcetín
# 9 · cierre
add(paper(L(9, 1, "e") - L(9, 1) + 1.0), L(9, 1), 0.3)
add(punch(0.8), TOTAL - 0.25, 0.45)

# música en el final: baja; casi desaparece en «perdóname»; regresa en el abrazo
fin0 = SC[8]["start"]
DUCK_EXTRA.append((fin0, L(8, 2), -8))
DUCK_EXTRA.append((L(8, 2), L(8, 3) - 0.1, -26))
DUCK_EXTRA.append((L(8, 3) - 0.1, SC[9]["start"], -3))

# ---------------------------------------------------------------- MEZCLA
voz, vsr = sf.read(ROOT / VOZ, dtype="float32")
if voz.ndim > 1: voz = voz.mean(1)
voz = sg.resample_poly(voz, SR, vsr); voz = hp(voz, 70)
vz = np.zeros(N); vz[: len(voz)] = voz[:N]

meter = pyln.Meter(SR)
end = int(TOTAL * SR)
L_voice = meter.integrated_loudness(vz[:end])
L_music = meter.integrated_loudness(music[:end])
music *= 10 ** ((L_voice - MUSIC_BED_DB - L_music) / 20)

# ducking: -12 dB cuando hay voz (ataque 30 ms, relajación 250 ms)
active = np.zeros(N)
for l in TL["lines"]:
    active[int((l["s"] - 0.03) * SR):int((l["e"] + 0.05) * SR)] = 1
g = np.empty(N); cur = 0.0; aA = 1 - np.exp(-1 / (0.03 * SR)); aR = 1 - np.exp(-1 / (0.25 * SR))
for i in range(0, N, 64):
    tgt = active[i]
    cur += ((aA if tgt > cur else aR) * 64) * (tgt - cur)
    g[i:i + 64] = cur
duck_db = -DUCK_DB * np.clip(g, 0, 1)
for a, b, db in DUCK_EXTRA:
    i, j = int(a * SR), int(b * SR)
    ramp = int(0.3 * SR)
    seg = np.full(j - i, float(db)); seg[:ramp] = np.linspace(0, db, min(ramp, j - i))[: len(seg[:ramp])]
    duck_db[i:j] += seg
music_d = music * (10 ** (duck_db / 20))[:, None]

sil = np.ones(N)
for a, b in SIL:
    sil[int((a + 0.01) * SR):int((b - 0.01) * SR)] = 0
fl = int(0.012 * SR)
sil = np.convolve(sil, np.ones(fl) / fl, mode="same")
music_d *= sil[:, None]

# efectos: nivel fijo respecto a la voz y nunca encima de ella (−9 dB mientras hay voz)
sfx_n = sfx / (np.max(np.abs(sfx)) + 1e-9) * np.max(np.abs(vz)) * 0.6
sfx_n *= (10 ** (-9 * np.clip(g, 0, 1) / 20))[:, None]
sfx_n *= sil[:, None]
print("silencios", [(round(a, 2), round(b, 2)) for a, b in SIL])

fo = int(0.05 * SR)
fade = np.ones(N); fade[end - fo:end] = np.linspace(1, 0.3, fo); fade[end:] = 0
music_d *= fade[:, None]

voice_st = np.stack([vz, vz], 1)
mix = voice_st + music_d + sfx_n
L_m = meter.integrated_loudness(music_d[:end])
print(f"voz {L_voice:.1f} LUFS | música {L_m:.1f} LUFS (diferencia {L_voice - L_m:.1f} dB)")


def norm(x):
    return (x / (np.max(np.abs(x)) + 1e-9) * 0.89)[:end]


(ROOT / "public").mkdir(exist_ok=True)
sf.write(ROOT / OUT, norm(mix), SR)
sf.write(ROOT / OUT2, norm(voice_st + sfx_n), SR)
print("ok", TOTAL)
