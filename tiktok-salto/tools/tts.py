"""Genera la narración con Chatterbox Multilingual (voz por defecto).

Uso: python tts.py [seed] [clave1 clave2 ...]   (sin claves = todos los que falten)
"""
import sys, pathlib, torch, torchaudio as ta
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from common import chunks, spoken_text, ROOT
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

seed = int(sys.argv[1]) if len(sys.argv) > 1 else 7
only = set(sys.argv[2:])
import os
out = ROOT / "audio" / os.environ.get("TTS_OUT", "chunks")
out.mkdir(parents=True, exist_ok=True)
torch.set_num_threads(4)
model = ChatterboxMultilingualTTS.from_pretrained(device="cpu")

for key, sid, tr in chunks():
    f = out / f"{key}.wav"
    if only and key not in only:
        continue
    if not only and f.exists():
        continue
    text = spoken_text(tr["t"])
    torch.manual_seed(seed)
    wav = model.generate(text, language_id="es", exaggeration=0.6, cfg_weight=0.4)
    ta.save(str(f), wav, model.sr)
    print(key, round(wav.shape[-1] / model.sr, 2), text, flush=True)
