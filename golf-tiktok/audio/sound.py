"""Musica (beat original 104 BPM), SFX sintetizados y mezcla final con ducking.
Salida: public/audio.wav (44.1 kHz estereo)."""
import json, wave, subprocess, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from cues import build

SR = 44100
rng = np.random.default_rng(7)
tl = json.load(open("src/timeline.json"))
C = build(tl)
DUR = tl["duration"]
N = int(DUR * SR)
T = lambda d: np.arange(int(d * SR)) / SR
db = lambda x: 10 ** (x / 20)

def place(buf, sig, t, gain=1.0):
    i = int(t * SR)
    if i < 0: sig, i = sig[-i:], 0
    n = min(len(sig), len(buf) - i)
    if n > 0: buf[i:i + n] += sig[:n] * gain

def env(d, a=0.005, r=None):
    t = T(d); r = r or d
    return np.minimum(t / a, 1) * np.exp(-t / (r / 5))

def lp(x, cut):  # one-pole lowpass
    a = np.exp(-2 * np.pi * cut / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y

def lp_fast(x, cut):
    # lowpass via FFT (vectorizado)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / cut) ** 4), len(x))

def hp_fast(x, cut):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X * (f / cut) ** 2 / np.sqrt(1 + (f / cut) ** 4), len(x))

# ---------------- SFX ----------------
def whoosh(d=0.45):
    t = T(d); n = rng.standard_normal(len(t))
    # barrido de filtro: suma de bandas con envolvente en campana
    e = np.sin(np.pi * t / d) ** 2
    lo = lp_fast(n, 900); hi = hp_fast(n, 2500)
    mix = lo * (1 - t / d) + hi * (t / d) * 0.6
    return mix * e * 0.9

def pop(f=900):
    t = T(0.09)
    freq = f * (1 + 1.5 * np.exp(-t * 60))
    return np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 45) * 0.6

def thud():
    t = T(0.55)
    body = np.sin(2 * np.pi * np.cumsum(55 + 90 * np.exp(-t * 25)) / SR) * np.exp(-t * 7)
    click = lp_fast(rng.standard_normal(len(t)), 2500) * np.exp(-t * 60) * 0.8
    return np.tanh((body + click) * 2.2) * 0.9

def ding(f=1318.5):
    t = T(1.4)
    s = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * k) for a, m, k in
            [(1, 1, 3), (0.5, 2.76, 5), (0.25, 5.4, 8), (0.15, 0.5, 4)])
    return s * np.minimum(t / 0.002, 1) * 0.35

def swing():
    t = T(0.38); n = rng.standard_normal(len(t))
    e = np.exp(-((t - 0.22) / 0.07) ** 2)
    s = hp_fast(lp_fast(n, 4000), 600) * e * 0.9
    hit = np.zeros_like(t); i = int(0.25 * SR)
    tk = T(0.05); hit[i:i + len(tk)] = (np.sin(2 * np.pi * 2300 * tk) + 0.5 * rng.standard_normal(len(tk))) * np.exp(-tk * 120)
    return s + hit * 0.8

def cup():
    # bola rodando + caida al hoyo (dos golpecitos huecos)
    out = np.zeros(int(1.2 * SR))
    roll = lp_fast(rng.standard_normal(int(0.7 * SR)), 300) * 0.25
    roll *= np.linspace(0.3, 1, len(roll)) * (1 + 0.3 * np.sin(2 * np.pi * 14 * T(0.7)))
    out[:len(roll)] += roll
    for k, (tt, g) in enumerate([(0.72, 1.0), (0.86, 0.55), (0.95, 0.3)]):
        tk = T(0.18)
        tone = sum(np.sin(2 * np.pi * f * tk) * a for f, a in [(420, 1), (1130, 0.5), (2260, 0.25)])
        place(out, tone * np.exp(-tk * 35) * g * 0.6, tt)
    return out

def bounce():
    t = T(0.08)
    return np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 90) * 0.35 + lp_fast(rng.standard_normal(len(t)), 3000) * np.exp(-t * 150) * 0.2

def tick():
    t = T(0.03); return np.sin(2 * np.pi * 2600 * t) * np.exp(-t * 200) * 0.25

def scratch():  # pluma escribiendo
    t = T(1.2); n = hp_fast(rng.standard_normal(len(t)), 3000)
    strokes = (np.sin(2 * np.pi * 7 * t) > 0.2).astype(float)
    return n * lp_fast(strokes, 30) * 0.12

def riser(d=1.0):
    t = T(d); f = 200 + 1600 * (t / d) ** 2
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25 + hp_fast(rng.standard_normal(len(t)), 2000) * 0.2) * (t / d) ** 2

sfx = np.zeros(N)
starts = [s["start"] for s in tl["scenes"]][1:]
for s in starts: place(sfx, whoosh(), s - 0.25, 0.75)
place(sfx, whoosh(0.3), 0.0, 0.5)                # entrada de la bola
for b in [0.40, 0.70, 0.88]: place(sfx, bounce(), b, 1.0)
place(sfx, thud(), C["hook_stamp"] - 0.02, 1.0)
place(sfx, pop(700), C["s1_year"], 0.9)
place(sfx, pop(1000), C["s1_king"], 0.6)
place(sfx, thud() * 0.6, C["s1_clash"] + 0.1, 0.8)
for k in ["s2_1471", "s2_1491"]: place(sfx, thud(), C[k] + 0.25, 0.75)
place(sfx, pop(600), C["s2_eye"], 0.6)
place(sfx, pop(800), C["s3_year"], 0.9)
place(sfx, pop(1100), C["s3_place"], 0.6)
place(sfx, scratch(), C["s3_rules"], 1.0)
place(sfx, pop(900), C["s3_13"], 0.8)
place(sfx, pop(1000), C["s4_q"], 0.8)
for i in range(22): place(sfx, tick(), C["s4_22"] - 0.9 + i * 0.035, 0.7)
place(sfx, whoosh(0.3), C["s4_merge"] + 0.3, 0.5)
place(sfx, ding(), C["s4_18_done"], 1.0)
place(sfx, riser(0.6), C["s5_year"] - 0.6, 0.5)
place(sfx, pop(500), C["s5_moon"], 0.6)
place(sfx, swing(), C["s5_swing"] - 0.25, 0.9)
place(sfx, pop(900), C["s6_hoy"], 0.8)
for i in range(18): place(sfx, tick(), C["s6_48"] + i * 1.5 / 18, 0.5)
place(sfx, ding(1568), C["s6_48_done"], 0.9)
for k in ["s6_campo", "s6_sim", "s6_range"]: place(sfx, pop(1200), C[k], 0.5)
for i in range(16): place(sfx, tick(), C["s6_112"] + i * 1.3 / 16, 0.5)
place(sfx, ding(1760), C["s6_112_done"], 0.9)
# montaje rapido del cierre
for i in range(6): place(sfx, pop(700 + 120 * i), C["s7_prohib"] - 0.3 + i * 0.3, 0.35)
place(sfx, pop(1300), C["s7_brand"], 0.9)
place(sfx, swing(), C["s7_putt"] - 0.1, 0.8)
place(sfx, cup(), C["s7_hole"] - 0.72, 1.0)

# ---------------- MUSICA (104 BPM) ----------------
BPM = 104; beat = 60 / BPM; bar = 4 * beat
music = np.zeros(N)
def kick():
    t = T(0.35); return np.sin(2 * np.pi * np.cumsum(48 + 110 * np.exp(-t * 30)) / SR) * np.exp(-t * 9)
def clap():
    t = T(0.25); n = hp_fast(rng.standard_normal(len(t)), 1200)
    e = np.exp(-t * 25) + 0.6 * np.exp(-((t - 0.012) * 400) ** 2)
    return n * e * 0.45
def hat(open_=False):
    t = T(0.2 if open_ else 0.05); return hp_fast(rng.standard_normal(len(t)), 7000) * np.exp(-t * (18 if open_ else 90)) * 0.22
def pluck(f, d=0.32):
    t = T(d); s = sum(np.sign(np.sin(2 * np.pi * f * h * t)) / h for h in (1,)) * 0.3 + np.sin(2 * np.pi * f * t) * 0.7
    return lp_fast(s, 2400) * np.exp(-t * 9) * 0.22
def bass(f, d):
    t = T(d); s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t)
    return np.tanh(s * 1.5) * np.minimum(t / 0.01, 1) * np.exp(-t * 2.5) * 0.5
def pad(freqs, d):
    t = T(d); s = sum(np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * 0.3 * t)) for f in freqs)
    return s * np.minimum(t / 0.4, 1) * np.minimum((d - t) / 0.4, 1) * 0.06

hz = lambda m: 440 * 2 ** ((m - 69) / 12)
# progresion: C - Am - F - G (alegre, mayor)
prog = [(48, [60, 64, 67, 72]), (45, [57, 60, 64, 69]), (41, [53, 57, 60, 65]), (43, [55, 59, 62, 67])]
moon0, moon1 = tl["scenes"][5]["start"], tl["scenes"][5]["end"]
hist1 = tl["scenes"][4]["end"]
nbars = int(DUR / bar) + 1
for b in range(nbars):
    t0 = b * bar
    root, ch = prog[b % 4]
    in_moon = moon0 - 0.1 <= t0 < moon1 - 0.2
    if in_moon:
        place(music, pad([hz(m) for m in ch], bar + 0.4), t0, 1.0)
        place(music, bass(hz(root), bar) * 0.6, t0, 1.0)
        continue
    for i in range(4):
        tb = t0 + i * beat
        place(music, kick(), tb, 0.9)
        if i in (1, 3): place(music, clap(), tb, 0.8)
        place(music, hat(), tb + beat / 2, 1.0)
        if t0 >= hist1: place(music, hat(), tb, 0.6)          # parte moderna: mas energia
    # bajo sincopado
    for off, mult in [(0, 1), (1.5, 1), (2.5, 2), (3, 1)]:
        place(music, bass(hz(root) * (1 if mult == 1 else 2)), t0 + off * beat, 0.8) if False else place(music, bass(hz(root), beat * 0.9), t0 + off * beat, 0.8)
    # arpegio pluck en corcheas
    for i in range(8):
        n = ch[[0, 2, 1, 3, 2, 1, 3, 2][i]]
        place(music, pluck(hz(n + 12)), t0 + i * beat / 2, 0.8 if t0 >= hist1 else 0.6)
# final: corte limpio de la musica y golpe en el hoyo
fade_end = np.ones(N); i0 = int((C["s7_hole"] + 0.9) * SR); fade_end[i0:] = np.linspace(1, 0, N - i0) ** 2 if N > i0 else 1
music *= fade_end
# entrada: fade-in muy corto para que el loop no "clickee"
music[:int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))

# ---------------- VOZ + DUCKING ----------------
raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", "build/voice.wav", "-ar", str(SR), "-ac", "1", "-f", "s16le", "-"], capture_output=True).stdout
voice = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# compresor + limitador simple para la voz: RMS objetivo -17 dB, pico -3 dB
vr = np.sqrt(np.mean(voice[np.abs(voice) > 1e-3] ** 2))
voice = voice * (db(-17) / vr)
B = 128
nb = len(voice) // B + 1
pk = np.pad(np.abs(voice), (0, nb * B - len(voice))).reshape(nb, B).max(1)
pk = np.maximum(pk, np.concatenate([[0], pk[:-1]]))
pk = np.maximum(pk, np.concatenate([pk[1:], [0]]))
gb = np.minimum(1.0, db(-3) / np.maximum(pk, 1e-6))
gs = np.interp(np.arange(len(voice)), np.arange(nb) * B + B / 2, gb)
voice = voice * gs
voice = np.clip(voice, -db(-3), db(-3))
win = int(0.03 * SR)
rms = np.sqrt(np.convolve(voice ** 2, np.ones(win) / win, mode="same"))
active = (rms > 0.02).astype(float)
# ataque rapido, release lento
g = np.empty(N); s = 0.0
att, rel = np.exp(-1 / (0.05 * SR)), np.exp(-1 / (0.35 * SR))
for i in range(0, N, 64):
    a = active[i]; c = att if a > s else rel
    s = a + (s - a) * c ** 64
    g[i:i + 64] = s
duck = db(-7) ** g      # -7 dB extra bajo la voz

def rmsdb(x): return 20 * np.log10(np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2)) + 1e-9)
music = music / np.sqrt(np.mean(music ** 2)) * db(-20)   # musica a -20 dB RMS
music *= duck
sfx *= db(-6)

L = voice + music * 1.0 + sfx * 0.95
R = voice + music * 0.92 + sfx * 1.0
# reverb corta para la musica en estereo (pequeno ensanchamiento)
d = int(0.011 * SR); R[d:] += music[:-d] * 0.08
mix = np.stack([L, R], 1)
peak = np.max(np.abs(mix))
if peak > db(-1): mix *= db(-1) / peak
print("voz RMS", round(rmsdb(voice), 1), "musica RMS", round(rmsdb(music), 1), "pico mezcla", round(20 * np.log10(np.max(np.abs(mix))), 1))
os.makedirs("public", exist_ok=True)
with wave.open("public/audio.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print("ok", DUR)
