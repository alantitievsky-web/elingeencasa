import sys, pathlib, torch, soundfile as sf
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
torch.set_num_threads(4)
m = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
OUT = pathlib.Path(__file__).resolve().parent.parent / "muestras"
for i, txt in enumerate(["Hace casi dos mil años, Plutarco contó esta historia.", "Los atenienses guardaban el barco del héroe Teseo."]):
    torch.manual_seed(7)
    w = m.generate(txt, language_id="es", exaggeration=0.6, cfg_weight=0.4)
    sf.write(OUT / f"nombres_{i}.wav", w.squeeze().numpy(), m.sr)
