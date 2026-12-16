"""Genera la voz por escena con Piper (voz neuronal local es_MX).
Uso: python3 audio/tts.py <modelo.onnx> <length_scale>"""
import sys, wave, json, os
sys.path.insert(0, os.path.dirname(__file__))
from script import SCENES
from piper import PiperVoice, SynthesisConfig

model, ls = sys.argv[1], float(sys.argv[2])
out = sys.argv[3] if len(sys.argv) > 3 else "build/vo"
os.makedirs(out, exist_ok=True)
voice = PiperVoice.load(model)
cfg = SynthesisConfig(length_scale=ls, noise_scale=0.6, noise_w_scale=0.75, sentence_silence=0.12)
for i, (name, say, _) in enumerate(SCENES):
    p = f"{out}/{i:02d}_{name}.wav"
    with wave.open(p, "wb") as w:
        voice.synthesize_wav(say.replace("...", ","), w, syn_config=cfg)
    with wave.open(p) as w:
        print(name, round(w.getnframes() / w.getframerate(), 2))
