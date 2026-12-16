"""Voz por escena con Kokoro-82M (ONNX, Apache-2.0), voz em_alex con fonemas
de espanol latinoamericano (es-419).
Uso: python3 audio/tts_kokoro.py <dir_modelo> <velocidad> [salida]"""
import sys, os, wave
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from script import SCENES
from kokoro_onnx import Kokoro

d, speed = sys.argv[1], float(sys.argv[2])
out = sys.argv[3] if len(sys.argv) > 3 else "build/vo"
os.makedirs(out, exist_ok=True)
for f in os.listdir(out):
    os.remove(os.path.join(out, f))
k = Kokoro(os.path.join(d, "kokoro-v1.0.onnx"), os.path.join(d, "voices-v1.0.bin"))
for i, (name, say, _) in enumerate(SCENES):
    a, sr = k.create(say.replace("...", ","), voice="em_alex", speed=speed, lang="es-419")
    p = f"{out}/{i:02d}_{name}.wav"
    with wave.open(p, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())
    print(name, round(len(a) / sr, 2))
