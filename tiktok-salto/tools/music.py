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
rng = np.random.default_rng(5)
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
BPM = 112
beat = 60 / BPM
PROG = [[45, 57, 60, 64], [41, 53, 57, 60], [48, 55, 60, 64], [43, 55, 59, 62]]  # Am F C G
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
    intensity = {1: 1.0, 2: 0.8, 3: 0.7, 4: 1.0, 5: 0.85, 6: 0.75, 7: 0.9}[sid]
    x = pad(ch, bar + 0.3) * 0.11
    place(music[:, 0], x, tt); place(music[:, 1], np.roll(x, 400), tt)
    for i in range(8):
        n = arp_note(ch[ARP[i]] + 12) * 0.09 * intensity
        pan = 0.5 + 0.35 * np.sin(i * 1.3)
        place(music[:, 0], n * (1 - pan), tt + i * beat / 2); place(music[:, 1], n * pan, tt + i * beat / 2)
    for i in range(4):
        b0 = tt + i * beat
        place(music[:, 0], sub(ch[0], beat * 0.9) * 0.22 * intensity, b0); place(music[:, 1], sub(ch[0], beat * 0.9) * 0.22 * intensity, b0)
        if sid != 3 or i % 2 == 0:
            place(music[:, 0], kick() * 0.5 * intensity, b0); place(music[:, 1], kick() * 0.5 * intensity, b0)
        h = hat() * 0.12 * intensity
        place(music[:, 0], h, b0 + beat / 2); place(music[:, 1], h, b0 + beat / 2)
    k_bar += 1; tt += bar

# "vacío" en el momento del zoom extremo (escena 4): la música se apaga y respira
z0, z1 = W(4, "mueve") - 0.1, W(4, "femtómetros", edge="e") + 0.3
g = np.ones(N); i0, i1 = int(z0 * SR), int(z1 * SR)
g[i0:i1] = 0.25; g = lp(g, 6)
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


def ding():
    t = t_(1.6)
    return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in [(1318, 3), (1975, 4), (2637, 6)]) * 0.3


def buzz(d=0.35):
    t = t_(d); return lp(np.sign(np.sin(2 * np.pi * 110 * t)), 1500) * env(len(t), 0.005, 0.05) * 0.4


# gancho: golpe grave + whoosh desde el primer frame
add(boom(2.2, 35), 0.0, 1.0)
add(whoosh(0.5, 200, 4000), 0.0, 0.5)
for wd in ["8,000", "saltaran", "al"]:
    add(thud(), W(1, wd) - 0.05, 0.55)
for s in TL["scenes"][1:]:
    add(whoosh(), s["start"] - 0.25, 0.4, pan=0.3 + 0.4 * (s["id"] % 2))
# contadores (escena 2)
for a, b in [(SC[2]["start"] + 0.1, W(2, "personas")), (W(2, "juntos") , W(2, "kilos", 1) + 0.1)]:
    tt = a
    while tt < b:
        add(tick(2400), tt, 0.25); tt += 0.07
    add(blip(1320), b, 0.35)
# balanza (escena 3)
add(thud(), W(3, "Tierra") - 0.1, 0.8)
add(blip(440, 0.3), W(3, "mueve") - 0.05, 0.4)
# salto (escena 4)
add(riser(0.35), W(4, "medio") - 0.35, 0.5)
add(boing(), W(4, "medio") - 0.05, 0.6)
add(whoosh(0.5, 400, 3000), W(4, "Despegamos") - 0.2, 0.45)
add(riser(1.2), W(4, "mueve") - 1.0, 0.55)
add(boom(1.2, 60), W(4, "41") - 0.05, 0.45)
add(blip(1760, 0.25), W(4, "átomo") - 0.05, 0.35)
# aterrizaje (escena 5)
add(boom(1.6, 38), W(5, "caemos") + 0.1, 0.9)
tt = W(5, "sismógrafos") - 0.2
while tt < W(5, "nada") - 0.3:
    add(tick(1200), tt, 0.18); tt += 0.12
add(blip(330, 0.4), W(5, "nada") - 0.05, 0.4)
# coordinación (escena 6)
add(buzz(), W(6, "salto") + 0.2, 0.6)
tt = W(6, "zonas") - 0.25
while tt < W(6, "internet"):
    add(tick(1800), tt, 0.2); tt += beat
add(blip(220, 0.4), W(6, "internet") - 0.05, 0.4)
# cierre
add(ding(), W(7, "Síguenos") - 0.15, 0.55)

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
