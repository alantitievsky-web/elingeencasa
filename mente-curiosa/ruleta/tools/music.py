"""Música original (synth espacial) + efectos sintetizados y mezcla final.

La música queda ~20 dB por debajo de la voz (medido en LUFS integrados).
Salidas:
  public/mix.wav            voz + música + efectos (lo que usa el video)
  audio/mix_sin_musica.wav  voz + efectos
"""
import json, pathlib, re, unicodedata
import numpy as np, soundfile as sf, scipy.signal as sg, pyloudnorm as pyln

ROOT = pathlib.Path(__file__).resolve().parent.parent
SR = 44100
rng = np.random.default_rng(9)
import os
TL = json.loads((ROOT / os.environ.get("TL_IN", "src/timeline.json")).read_text(encoding="utf-8"))
VOZ = os.environ.get("VOZ_IN", "audio/voz.wav")
OUT = os.environ.get("MIX_OUT", "public/mix_raw.wav")
OUT2 = os.environ.get("MIX2_OUT", "audio/mix_sin_musica_raw.wav")
TOTAL = TL["total"]
N = int(TOTAL * SR) + SR
MUSIC_DB_UNDER_VOICE = 20.0


def clean(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s)


def W(scene, word, n=0, edge="s"):
    m = [w for w in TL["words"] if w["scene"] == scene and clean(w["d"]) == clean(word)]
    return m[min(n, len(m) - 1)][edge]


SC = {s["id"]: s for s in TL["scenes"]}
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
    b, a = sg.butter(o, fc / (SR / 2), "low"); return sg.lfilter(b, a, x)


def hp(x, fc, o=2):
    b, a = sg.butter(o, fc / (SR / 2), "high"); return sg.lfilter(b, a, x)


def bp(x, f1, f2, o=2):
    b, a = sg.butter(o, [f1 / (SR / 2), f2 / (SR / 2)], "band"); return sg.lfilter(b, a, x)


def env(n, a=0.01, r=0.3):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e


# ---------------------------------------------------------------- MÚSICA (Re menor, oscura y tensa, 96 BPM)
music = np.zeros((N, 2))
BPM = 96
beat = 60 / BPM
bar = beat * 4
PROG = [[38, 50, 53, 57], [34, 46, 50, 53], [36, 48, 52, 55], [33, 45, 49, 52]]  # Dm Bb C A
IDS = {s["id"] for s in TL["scenes"]}


def scene_at(tt):
    return max([s["id"] for s in TL["scenes"] if s["start"] <= tt + 0.01] or [min(IDS)])


def pad(ch, d, cut=900):
    t = t_(d); x = np.zeros_like(t)
    for k, m in enumerate(ch):
        for det in (-0.18, 0.18):
            ph = rng.uniform(0, 1)
            x += (2 * ((t * hz(m) * (1 + det / 100) + ph) % 1) - 1) * (0.45 if k == 0 else 0.25)
    return lp(x, cut) * env(len(t), 0.3, 0.4)


def pluck(m, d=0.3, bright=2400):
    t = t_(d)
    x = (2 * ((t * hz(m)) % 1) - 1) * 0.6 + np.sin(2 * np.pi * hz(m) * 2 * t) * 0.3
    return lp(x, bright) * np.exp(-t * 11)


def bell(m, d=1.2):
    t = t_(d)
    return (np.sin(2 * np.pi * hz(m) * t) + 0.4 * np.sin(2 * np.pi * hz(m) * 2.76 * t) * np.exp(-t * 4)) * np.exp(-t * 3)


def kick():
    t = t_(0.4)
    return np.sin(2 * np.pi * np.cumsum(42 + 110 * np.exp(-t * 35)) / SR) * np.exp(-t * 8)


def hat():
    t = t_(0.05); return hp(rng.uniform(-1, 1, len(t)), 7500) * np.exp(-t * 90)


def subb(m, d):
    t = t_(d); return np.tanh(1.5 * np.sin(2 * np.pi * hz(m - 12) * t)) * env(len(t), 0.005, 0.06)


def drone(d, m=26):
    t = t_(d)
    x = sum(np.sin(2 * np.pi * hz(m) * k * t + rng.uniform(0, 6)) / k for k in (1, 2, 3, 4))
    return lp(x, 300) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.25 * t))


# drone continuo de fondo
dr = drone(TOTAL + 1) * 0.12
music[: len(dr), 0] += dr[:N]; music[: len(dr), 1] += np.roll(dr, 300)[:N]

INT = {1: 0.8, 2: 0.9, 3: 0.85, 4: 0.95, 5: 0.75, 8: 0.8, 9: 0.8}
k_bar, tt = 0, 0.0
while tt < TOTAL + 1:
    ch = PROG[k_bar % 4]
    sid = scene_at(tt)
    it = INT.get(sid, 0.8)
    x = pad(ch, bar + 0.3) * 0.10
    place(music[:, 0], x, tt); place(music[:, 1], np.roll(x, 500), tt)
    for i in range(8):  # bajo pulsante en corcheas (tensión)
        b0 = tt + i * beat / 2
        sb = subb(ch[0], beat * 0.42) * 0.17 * it
        place(music[:, 0], sb, b0); place(music[:, 1], sb, b0)
    for i in range(4):
        b0 = tt + i * beat
        if sid in (2, 4, 9) or (sid == 3 and i % 2 == 0) or (sid == 5 and i == 0):
            place(music[:, 0], kick() * 0.45 * it, b0); place(music[:, 1], kick() * 0.45 * it, b0)
        h = hat() * 0.09 * it
        place(music[:, 0], h * 0.6, b0 + beat / 2); place(music[:, 1], h, b0 + beat / 2)
    if sid == 4:  # tragamonedas: arpegio brillante
        for i in range(8):
            n = pluck(ch[[0, 1, 2, 3, 2, 1, 3, 2][i]] + 24, 0.2, 4000) * 0.07
            place(music[:, 0], n, tt + i * beat / 2); place(music[:, 1], n * 0.6, tt + i * beat / 2)
    elif sid in (2, 3, 5, 9):
        for i in (0, 3, 6):
            n = bell(ch[i % 4] + 24) * 0.05 * it
            place(music[:, 0], n * 0.5, tt + i * beat / 2); place(music[:, 1], n, tt + i * beat / 2)
    k_bar += 1; tt += bar

# ---------------------------------------------------------------- EFECTOS
sfx = np.zeros((N, 2))


def add(x, at, gain=1.0, pan=0.5):
    place(sfx[:, 0], x * gain * (1 - pan) * 1.414, at); place(sfx[:, 1], x * gain * pan * 1.414, at)


def whoosh(d=0.45, lo=300, hi=2800):
    t = t_(d); n = rng.uniform(-1, 1, len(t)); out = np.zeros_like(t); seg = 256
    for i in range(0, len(t), seg):
        c = lo + (hi - lo) * np.sin(np.pi * i / len(t)) ** 2
        out[i:i + seg] = bp(n[max(0, i - 512):i + seg], c * 0.7, c * 1.3)[-len(out[i:i + seg]):]
    return out * np.sin(np.pi * t / d) ** 2


def boom(d=1.8, f0=40):
    t = t_(d)
    body = np.sin(2 * np.pi * np.cumsum(f0 + 120 * np.exp(-t * 22)) / SR) * np.exp(-t * 2.6)
    noise = lp(rng.uniform(-1, 1, len(t)), 900) * np.exp(-t * 9)
    return body * 1.2 + noise * 0.7


def riser(d=1.0):
    t = t_(d)
    tone = np.sin(2 * np.pi * np.cumsum(200 + 1400 * (t / d) ** 2) / SR) * 0.3
    return (bp(rng.uniform(-1, 1, len(t)), 900, 6000) * 0.6 + tone) * (t / d) ** 2


def tick(f=2200):
    t = t_(0.04); return np.sin(2 * np.pi * f * t) * np.exp(-t * 120)


def mixs(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[:len(x)] += x
    return o


def click():
    t = t_(0.04); return bp(rng.uniform(-1, 1, len(t)), 2500, 9000) * np.exp(-t * 200)


def blip(f=880, d=0.18):
    t = t_(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * 18)


def beep(f=1000, d=0.16):
    t = t_(d); return np.sign(np.sin(2 * np.pi * f * t)) * 0.3 * env(len(t), 0.003, 0.03)


def heartbeat_one(g=1.0):
    t = t_(0.25)
    return np.sin(2 * np.pi * np.cumsum(48 + 40 * np.exp(-t * 30)) / SR) * np.exp(-t * 22) * g


def rolling(d, f_rev0=3.2, f_rev1=1.2):
    """Bola rodando por la pista: ruido filtrado con modulación por vuelta + microclics."""
    t = t_(d)
    n = bp(rng.uniform(-1, 1, len(t)), 1500, 7000)
    fr = np.linspace(f_rev0, f_rev1, len(t))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    am = 0.55 + 0.45 * np.sin(ph)
    rough = lp(np.abs(rng.normal(0, 1, len(t))), 40)
    x = n * am * (0.6 + 0.4 * rough) * env(len(t), 0.15, 0.2)
    for c in np.cumsum(rng.uniform(0.05, 0.14, 200)):
        if c < d - 0.05:
            i = int(c * SR); cl = click() * rng.uniform(0.15, 0.4); x[i:i + len(cl)] += cl[: len(x) - i]
    return x


def bounces(d, n=6):
    """Rebotes de la bola entre las casillas: clics que se aceleran y se apagan."""
    x = np.zeros(int(d * SR) + SR)
    tt = 0.0; gap = d * 0.32
    for k in range(n):
        i = int(tt * SR)
        cl = mixs(click() * 1.2, tick(3000 + 400 * k) * 0.4) * (1 - k / (n + 1))
        x[i:i + len(cl)] += cl
        tt += gap; gap *= 0.62
    return x


def coin():
    t = t_(0.5)
    return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in [(2350, 9), (3520, 12), (4700, 16)]) * 0.25


def chips(d=0.6, n=14):
    x = np.zeros(int(d * SR) + SR)
    for c in rng.uniform(0, d, n):
        i = int(c * SR); t = t_(0.06)
        cl = bp(rng.uniform(-1, 1, len(t)), 1800, 6000) * np.exp(-t * 90) + np.sin(2 * np.pi * rng.uniform(1800, 2600) * t) * np.exp(-t * 70) * 0.4
        x[i:i + len(cl)] += cl * rng.uniform(0.4, 1)
    return x


def buzz(d=0.5):
    t = t_(d); return lp(np.sign(np.sin(2 * np.pi * 92 * t)) + 0.5 * np.sign(np.sin(2 * np.pi * 97 * t)), 1600) * env(len(t), 0.005, 0.08) * 0.4


def shimmer(d=1.2):
    t = t_(d); x = np.zeros_like(t)
    for k in range(14):
        st = rng.uniform(0, d * 0.6); i = int(st * SR); tt = t[: len(t) - i]
        x[i:] += np.sin(2 * np.pi * rng.uniform(1800, 4200) * tt) * np.exp(-tt * 6) * rng.uniform(0.2, 0.6)
    return x * 0.5


def ratchet(d, f0=18, f1=18):
    """Rodillo girando: clics de trinquete."""
    x = np.zeros(int(d * SR) + SR); tt = 0.0
    while tt < d:
        f = f0 + (f1 - f0) * tt / d
        i = int(tt * SR); cl = mixs(click() * 0.5, tick(1400) * 0.2)
        x[i:i + len(cl)] += cl; tt += 1 / max(f, 0.5)
    return x


def clunk():
    t = t_(0.3)
    return np.sin(2 * np.pi * np.cumsum(140 + 200 * np.exp(-t * 50)) / SR) * np.exp(-t * 20) + bp(rng.uniform(-1, 1, len(t)), 400, 3000) * np.exp(-t * 60) * 0.6


def powerdown(d=1.0):
    t = t_(d); f = 600 * np.exp(-t * 3) + 40
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2) * 0.6 + boom(d, 30) * 0.3


def projector(d):
    x = np.zeros(int(d * SR) + SR); tt = 0.0
    while tt < d:
        i = int(tt * SR); cl = click() * 0.3; x[i:i + len(cl)] += cl; tt += 1 / 24
    return lp(x, 3000)


SIL = []  # tramos de silencio total (música y efectos) antes de cada revelación


def hearts(sid, a, b, bpm, g=1.0):
    """Latidos en fase con la animación (heart() en scenes.tsx usa tiempo de escena)."""
    s0 = SC[sid]["start"]; per = 60 / bpm
    k = np.ceil((a - s0) / per)
    while s0 + k * per < b:
        t0 = s0 + k * per
        add(heartbeat_one(g), t0, 1.0); add(heartbeat_one(g * 0.6), t0 + 0.2 * per, 1.0)
        k += 1


if 1 in IDS:
    add(boom(2.0, 34), 0.0, 0.8)
    add(chips(0.5, 10), 0.02, 0.5)
    add(riser(0.5), W(1, "Elige") - 0.45, 0.3)
    hearts(1, W(1, "Tres") - 0.3, W(1, "uno", edge="e") + 0.1, 96, 1.0)
    for wd in ("Tres", "dos", "uno"):
        add(beep(1000 if wd != "uno" else 1500, 0.14), W(1, wd) - 0.02, 0.35)
    add(rolling(W(1, "uno", edge="e") - W(1, "Tres") + 0.3, 3.6, 2.2), W(1, "Tres") - 0.1, 0.55)
    SIL.append((W(1, "uno", edge="e") + 0.12, W(1, "Cayó") - 0.02))
    add(bounces(W(1, "cero") - W(1, "Cayó") + 0.05, 6), W(1, "Cayó"), 0.7)
    add(boom(1.8, 38), W(1, "cero") - 0.02, 0.9); add(shimmer(1.2), W(1, "cero"), 0.5)
    add(buzz(0.5), W(1, "Perdiste") - 0.03, 0.55)
if 2 in IDS:
    add(whoosh(0.5), SC[2]["start"] - 0.25, 0.35)
    add(boom(1.2, 50), W(2, "Hay") - 0.15, 0.6); add(chips(0.9, 37), W(2, "Hay") + 0.1, 0.7)
    add(blip(1320, 0.3), W(2, "cero") - 0.02, 0.4)
    for i in range(8):
        add(coin(), W(2, "negocio") + i * 0.06, 0.25, pan=0.2 + 0.6 * (i % 2))
    add(riser(0.6), W(2, "1,000") - 0.6, 0.25)
    a, b = W(2, "queda"), W(2, "27") + 0.1
    for j in range(27):
        add(tick(2600 + 20 * j), a + j / 27 * (b - a) + 0.45, 0.25)
    add(coin(), W(2, "27"), 0.6); add(boom(1.0, 60), W(2, "27") - 0.02, 0.4)
if 3 in IDS:
    add(whoosh(0.5), SC[3]["start"] - 0.25, 0.35)
    add(rolling(W(3, "negro") - SC[3]["start"], 4, 3), SC[3]["start"], 0.45)
    hearts(3, W(3, "negro"), W(3, "Montecarlo") - 0.1, 84, 0.9)
    # contador 0 → 15 (inOut quad), 15 → 26 (in quad): un clic por número
    def inv_inout(y):
        return np.sqrt(y / 2) if y < 0.5 else 1 - np.sqrt((1 - y) / 2)
    a, b = W(3, "negro") - 0.1, W(3, "seguidas", edge="e")
    for k in range(1, 16):
        add(tick(1800), a + inv_inout(k / 15) * (b - a), 0.3)
    add(boom(1.0, 55), W(3, "rojo") - 0.03, 0.4)
    add(whoosh(0.6, 200, 1500), W(3, "Montecarlo") - 0.3, 0.4)
    add(projector(W(3, "siguió") - W(3, "Montecarlo")), W(3, "Montecarlo"), 0.25)
    add(chips(1.3, 60), W(3, "Apostaron"), 0.55)
    SIL.append((W(3, "rojo", 1, "e") + 0.12, W(3, "siguió") - 0.02))
    hearts(3, W(3, "siguió") - 0.2, W(3, "26"), 120, 1.0)
    a, b = W(3, "siguió"), W(3, "26")
    for k in range(16, 27):
        add(tick(2000), a + np.sqrt((k - 15) / 11) * (b - a), 0.35)
    add(boom(1.6, 36), W(3, "26") - 0.02, 0.85)
    add(whoosh(0.5), W(3, "ruleta") - 0.25, 0.3)
    add(boom(1.4, 40), W(3, "Tú") - 0.02, 0.7); add(shimmer(1.0), W(3, "Tú"), 0.3)
if 4 in IDS:
    s0 = SC[4]["start"]
    add(whoosh(0.6), s0 - 0.25, 0.4)
    add(ratchet(W(4, "Siete") - s0, 20, 20), s0 + 0.1, 0.35, pan=0.3)
    add(ratchet(W(4, "siete", 1) - s0, 22, 22), s0 + 0.12, 0.3, pan=0.5)
    add(clunk(), W(4, "Siete"), 0.6, pan=0.3); add(coin(), W(4, "Siete") + 0.05, 0.3)
    add(clunk(), W(4, "siete", 1), 0.6, pan=0.5); add(coin(), W(4, "siete", 1) + 0.05, 0.3)
    # tercer rodillo en cámara lenta: clics que se espacian (cada símbolo que cruza la línea)
    st, sl = W(4, "siete", 1) + 0.15, W(4, "Casi") + 0.1
    t0s = st - s0; fin = 8 * 40 + 1; start = t0s * 26 + 5
    for kk in range(int(np.ceil(start)), fin + 1):
        u = 1 - ((fin - kk) / (fin - start)) ** (1 / 3.2)
        add(mixs(click() * 1.5, tick(1200) * 0.4), st + u * (sl - st), 0.5, pan=0.7)
    hearts(4, st, sl + 0.2, 70, 1.0)
    SIL.append((W(4, "Casi", edge="e") + 0.12, W(4, "Perdiste") - 0.02))
    add(buzz(0.6), W(4, "Perdiste") - 0.03, 0.6)
    add(whoosh(0.6, 400, 4000), W(4, "cerebro") - 0.35, 0.4); add(shimmer(1.6), W(4, "activan"), 0.5)
    add(shimmer(1.2), W(4, "ganas"), 0.4)
    add(whoosh(0.4), W(4, "engancha") - 0.3, 0.35); add(clunk(), W(4, "engancha"), 0.4)
if 5 in IDS:
    s0 = SC[5]["start"]
    add(whoosh(0.5), s0 - 0.25, 0.35)
    for i in range(10):
        add(coin(), s0 + 0.2 + i * 0.28, 0.18, pan=0.2 + 0.6 * ((i * 3) % 2))
    add(rolling(W(5, "Entonces") - W(5, "Solo"), 3.0, 2.6), W(5, "Solo"), 0.35)
    add(powerdown(1.0), W(5, "Entonces") - 0.1, 0.6)
    SIL.append((W(5, "Entonces", edge="e") + 0.15, W(5, "rojo") - 0.05))
    add(whoosh(0.35), W(5, "rojo") - 0.2, 0.3); add(whoosh(0.35), W(5, "negro") - 0.2, 0.3)
if 8 in IDS:  # gancho B: reloj de 5 segundos
    add(boom(2.0, 34), 0.0, 0.8)
    hearts(8, 0.0, TOTAL, 96, 0.9)
    for k in range(6):
        add(beep(1000, 0.1), 0.05 + k * 0.6, 0.25)
    add(riser(0.5), W(8, "Elige") - 0.45, 0.3)
if 9 in IDS:  # gancho C: el número verde
    add(boom(2.0, 34), 0.0, 0.8); add(shimmer(1.5), 0.05, 0.5)
    for i in range(12):
        add(coin(), W(9, "comer") + i * 0.09, 0.22, pan=0.2 + 0.6 * (i % 2))
    add(boom(1.2, 50), W(9, "casino") - 0.02, 0.5)

# ---------------------------------------------------------------- MEZCLA
voz, vsr = sf.read(ROOT / VOZ, dtype="float32")
if voz.ndim > 1: voz = voz.mean(1)
voz = sg.resample_poly(voz, SR, vsr); voz = hp(voz, 70)
vz = np.zeros(N); vz[: len(voz)] = voz[:N]

meter = pyln.Meter(SR)
L_voice = meter.integrated_loudness(vz[: int(TOTAL * SR)])
L_music = meter.integrated_loudness(music[: int(TOTAL * SR)])
music *= 10 ** ((L_voice - MUSIC_DB_UNDER_VOICE - L_music) / 20)
# ducking suave extra bajo la voz (la música ya está a -20 dB; esto sólo evita choques de graves)
e = np.sqrt(np.maximum(lp(vz ** 2, 8), 0)); e /= e.max() + 1e-9
duck = lp(1 - 0.3 * np.clip(e * 3, 0, 1), 3)
music_d = music * duck[:, None]
sil = np.ones(N)
for a, b in SIL:
    sil[int(a * SR):int(b * SR)] = 0
sil = np.convolve(sil, np.ones(int(0.03 * SR)) / int(0.03 * SR), mode='same')
music_d *= sil[:, None]
sfx_n = sfx / (np.max(np.abs(sfx)) + 1e-9) * np.max(np.abs(vz)) * 0.55
sfx_n *= sil[:, None]
print('silencios', [(round(a, 2), round(b, 2)) for a, b in SIL])

end = int(TOTAL * SR); fo = int(0.06 * SR)
fade = np.ones(N); fade[end - fo:end] = np.linspace(1, 0, fo); fade[end:] = 0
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
