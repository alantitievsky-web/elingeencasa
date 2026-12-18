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
TL = json.loads((ROOT / "src" / "timeline.json").read_text(encoding="utf-8"))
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


# ---------------------------------------------------------------- MÚSICA (La menor, 112 BPM)
music = np.zeros((N, 2))
BPM = 100
beat = 60 / BPM
PROG = [[45, 57, 60, 64], [41, 53, 57, 60], [43, 55, 59, 62], [40, 52, 55, 59]]  # Am F G Em
bar = beat * 4


def pad(ch, d):
    t = t_(d); x = np.zeros_like(t)
    for k, m in enumerate(ch):
        for det in (-0.15, 0.15):
            ph = rng.uniform(0, 1)
            x += (2 * ((t * hz(m) * (1 + det / 100) + ph) % 1) - 1) * (0.45 if k == 0 else 0.28)
    return lp(x, 1100) * env(len(t), 0.25, 0.4)


def arp_note(m, d=0.22):
    t = t_(d)
    x = np.sign(np.sin(2 * np.pi * hz(m) * t)) * 0.5 + np.sin(2 * np.pi * hz(m) * 2 * t) * 0.3
    return lp(x, 2600) * np.exp(-t * 9)


def kick():
    t = t_(0.4)
    return np.sin(2 * np.pi * np.cumsum(45 + 110 * np.exp(-t * 35)) / SR) * np.exp(-t * 8)


def hat():
    t = t_(0.06); return hp(rng.uniform(-1, 1, len(t)), 7000) * np.exp(-t * 80)


def sub(m, d):
    t = t_(d); return np.sin(2 * np.pi * hz(m - 12) * t) * env(len(t), 0.01, 0.08)


ARP = [0, 1, 2, 3, 2, 1, 3, 2]
start_music = 0.0
k_bar, tt = 0, start_music
while tt < TOTAL + 1:
    ch = PROG[k_bar % 4]
    sid = max([s["id"] for s in TL["scenes"] if s["start"] <= tt + 0.01] or [1])
    intensity = {1: 0.8, 2: 0.9, 3: 0.75, 4: 0.9, 5: 0.85, 6: 0.6, 7: 0.9}[sid]
    x = pad(ch, bar + 0.3) * 0.11
    place(music[:, 0], x, tt); place(music[:, 1], np.roll(x, 400), tt)
    for i in range(8):
        n = arp_note(ch[ARP[i]] + 12) * 0.09 * intensity
        pan = 0.5 + 0.35 * np.sin(i * 1.3)
        place(music[:, 0], n * (1 - pan), tt + i * beat / 2); place(music[:, 1], n * pan, tt + i * beat / 2)
    for i in range(4):
        b0 = tt + i * beat
        place(music[:, 0], sub(ch[0], beat * 0.9) * 0.22 * intensity, b0); place(music[:, 1], sub(ch[0], beat * 0.9) * 0.22 * intensity, b0)
        if sid != 1 or i % 2 == 0:
            place(music[:, 0], kick() * 0.5 * intensity, b0); place(music[:, 1], kick() * 0.5 * intensity, b0)
        h = hat() * 0.12 * intensity
        place(music[:, 0], h, b0 + beat / 2); place(music[:, 1], h, b0 + beat / 2)
    k_bar += 1; tt += bar

# respiro tras "…ya no quedaba ninguna tabla original": la música baja hasta la pregunta
z0, z1 = W(3, "original", edge="e") + 0.1, W(3, "barco", edge="e") + 0.3
g = np.ones(N); i0, i1 = int(z0 * SR), int(z1 * SR)
g[i0:i1] = 0.35; g = lp(g, 6)
music *= g[:, None]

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


def blip(f=880, d=0.18):
    t = t_(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * 18)


def thud():
    t = t_(0.5); return np.sin(2 * np.pi * np.cumsum(70 + 80 * np.exp(-t * 40)) / SR) * np.exp(-t * 12)


def boing():
    t = t_(0.45); f = 180 + 500 * (t / 0.45); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4) * 0.6


def knock():
    t = t_(0.25)
    body = np.sin(2 * np.pi * np.cumsum(220 + 120 * np.exp(-t * 40)) / SR) * np.exp(-t * 28)
    return body + bp(rng.uniform(-1, 1, len(t)), 600, 2500) * np.exp(-t * 50) * 0.5


def ding():
    t = t_(1.6)
    return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in [(1318, 3), (1975, 4), (2637, 6)]) * 0.3


def buzz(d=0.35):
    t = t_(d); return lp(np.sign(np.sin(2 * np.pi * 110 * t)), 1500) * env(len(t), 0.005, 0.05) * 0.4


def shimmer(d=1.2):
    t = t_(d); x = np.zeros_like(t)
    for k in range(14):
        st = rng.uniform(0, d * 0.6); i = int(st * SR); tt = t[: len(t) - i]
        x[i:] += np.sin(2 * np.pi * rng.uniform(1800, 4200) * tt) * np.exp(-tt * 6) * rng.uniform(0.2, 0.6)
    return x * 0.5


def splash(d=1.0):
    t = t_(d); return lp(rng.uniform(-1, 1, len(t)), 1800) * np.exp(-t * 4) * (1 - np.exp(-t * 60))


# gancho: golpe grave + brillo desde el primer frame
add(boom(2.0, 35), 0.0, 0.8)
add(shimmer(1.5), 0.0, 0.45)
add(riser(0.5), W(1, "ya") - 0.5, 0.35)
add(thud(), W(1, "misma") - 0.05, 0.6)
for s in TL["scenes"][1:]:
    add(whoosh(), s["start"] - 0.25, 0.35, pan=0.3 + 0.4 * (s["id"] % 2))
# contador de células
tt = W(2, "reemplazó") - 0.2
while tt < W(2, "células") + 0.2:
    add(tick(2400), tt, 0.2); tt += 0.07
add(blip(1320), W(2, "células") + 0.2, 0.35)
# barco: crujidos de madera al cambiar tablas
add(splash(1.2), W(3, "atenienses") - 0.2, 0.35)
t0, t1 = W(3, "pudría") - 0.3, W(3, "original") + 0.1
for i in range(11):
    add(knock(), t0 + i / 11 * (t1 - t0 - 0.3), 0.45, pan=0.3 + 0.4 * (i % 2))
add(blip(330, 0.5), W(3, "Seguía") - 0.1, 0.35)
# tú eres ese barco
add(shimmer(1.4), W(4, "barco") - 0.3, 0.45)
add(blip(990, 0.25), W(4, "sangre") - 0.05, 0.3)
add(blip(1180, 0.25), W(4, "intestino") - 0.05, 0.3)
# neuronas
add(riser(0.8), W(5, "conexiones") - 0.6, 0.35)
add(shimmer(1.6), W(5, "reacomoda") - 0.2, 0.45)
add(thud(), W(5, "incluso") - 0.05, 0.5)
# identidad
add(riser(1.0), W(6, "recuerdos") - 1.0, 0.3)
# cierre
add(ding(), W(7, "Sígueme") - 0.15, 0.55)

# ---------------------------------------------------------------- MEZCLA
voz, vsr = sf.read(ROOT / "audio" / "voz.wav", dtype="float32")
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
sfx_n = sfx / (np.max(np.abs(sfx)) + 1e-9) * np.max(np.abs(vz)) * 0.55

end = int(TOTAL * SR); fo = int(0.8 * SR)
fade = np.ones(N); fade[end - fo:end] = np.linspace(1, 0, fo); fade[end:] = 0
music_d *= fade[:, None]

voice_st = np.stack([vz, vz], 1)
mix = voice_st + music_d + sfx_n
L_m = meter.integrated_loudness(music_d[:end])
print(f"voz {L_voice:.1f} LUFS | música {L_m:.1f} LUFS (diferencia {L_voice - L_m:.1f} dB)")


def norm(x):
    return (x / (np.max(np.abs(x)) + 1e-9) * 0.89)[:end]


(ROOT / "public").mkdir(exist_ok=True)
sf.write(ROOT / "public" / "mix_raw.wav", norm(mix), SR)
sf.write(ROOT / "audio" / "mix_sin_musica_raw.wav", norm(voice_st + sfx_n), SR)
print("ok", TOTAL)
