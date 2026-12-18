"""Muestras del gancho con Chatterbox en dos estilos."""
import sys, pathlib, torch, numpy as np, soundfile as sf
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
torch.set_num_threads(4)
m = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
OUT = pathlib.Path(__file__).resolve().parent.parent / "muestras"
partes = ["La persona que empezó este video...", "ya no es la misma que lo va a terminar."]
estilos = {"A_default": (0.6, 0.4), "B_misterio": (0.85, 0.3)}
for name, (ex, cfg) in estilos.items():
    for seed in (7, 21):
        for i, txt in enumerate(partes):
            torch.manual_seed(seed)
            w = m.generate(txt, language_id="es", exaggeration=ex, cfg_weight=cfg)
            sf.write(OUT / f"{name}_s{seed}_{i}.wav", w.squeeze().numpy(), m.sr)
            print(name, seed, i, round(w.shape[-1] / m.sr, 2), flush=True)
