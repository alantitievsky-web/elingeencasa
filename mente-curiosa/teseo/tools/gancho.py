import sys, pathlib, torch, soundfile as sf
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
torch.set_num_threads(4)
m = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
OUT = pathlib.Path(__file__).resolve().parent.parent / "muestras" / "gancho"
OUT.mkdir(exist_ok=True)
jobs = [("p0e", "La persona que empezó este video..."), ("p0c", "La persona que empezó este video,"), ("p1", "ya no es la misma que lo va a terminar.")]
for tag, txt in jobs:
    for seed in (7, 21, 42, 99):
        torch.manual_seed(seed)
        w = m.generate(txt, language_id="es", exaggeration=0.6, cfg_weight=0.4)
        sf.write(OUT / f"{tag}_{seed}.wav", w.squeeze().numpy(), m.sr)
        print(tag, seed, flush=True)
