"""Genera el diálogo con Chatterbox Multilingual: Profe (ref. davefx) y Compa (ref. Aldo).

Uso: python tts.py [seed] [clave1 clave2 ...]   (sin claves = todos los que falten)
Salida: audio/$TTS_OUT/<clave>.wav (por defecto audio/chunks)
"""
import os, sys, pathlib, torch, torchaudio as ta
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from common import chunks, spoken_text, ROOT
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

VOICES = {"P": (ROOT / "refs/profe_davefx.wav", 0.35), "C": (ROOT / "refs/compa_aldo.wav", 0.45)}
seed = int(sys.argv[1]) if len(sys.argv) > 1 else 7
only = set(sys.argv[2:])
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
    ref, cfg = VOICES[tr["who"]]
    text = spoken_text(tr["t"]).replace("«", "").replace("»", "")
    torch.manual_seed(seed)
    wav = model.generate(text, language_id="es", audio_prompt_path=str(ref), exaggeration=tr.get("ex", 0.6), cfg_weight=cfg)
    ta.save(str(f), wav, model.sr)
    print(key, tr["who"], round(wav.shape[-1] / model.sr, 2), text, flush=True)
