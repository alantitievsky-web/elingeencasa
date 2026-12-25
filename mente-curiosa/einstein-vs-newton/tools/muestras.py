"""Muestras de voz: escenas 1 y 2 con dos parejas (Chatterbox Multilingual)."""
import sys, pathlib, torch, torchaudio as ta, numpy as np
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
ROOT = pathlib.Path(__file__).resolve().parent.parent
LINES = [
    ("P", "¡Newton contra Einstein! ¿Quién fue el mejor?", 0.1),
    ("C", "Oye... el de la peluca se está picando el ojo solo.", 0.12),
    ("P", "Es real. Para estudiar los colores, Newton se metió una aguja gruesa entre el ojo y el hueso.", 0.1),
    ("C", "¿Y qué descubrió?", 0.08),
    ("P", "Que veía círculos de colores.", 0.5),
    ("C", "No, pues sí. Niños, esto no se hace.", 0.3),
]
PAIRS = {
    "pareja1": {"P": (ROOT / "refs/profe_davefx.wav", 0.7, 0.35), "C": (ROOT / "refs/compa_aldo.wav", 0.5, 0.45)},
    "pareja2": {"P": (None, 0.75, 0.35), "C": (ROOT / "refs/compa_claude.wav", 0.5, 0.45)},
}
torch.set_num_threads(4)
m = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
seed = int(sys.argv[1]) if len(sys.argv) > 1 else 7
ONLY = {a for a in sys.argv[2:]}  # p.ej. pareja1:02
for name, cfg in PAIRS.items():
    d = ROOT / "muestras" / name; d.mkdir(parents=True, exist_ok=True)
    for i, (who, text, _) in enumerate(LINES):
        if ONLY and f"{name}:{i:02d}" not in ONLY:
            continue
        ref, ex, cw = cfg[who]
        torch.manual_seed(seed)
        kw = {"audio_prompt_path": str(ref)} if ref else {}
        w = m.generate(text, language_id="es", exaggeration=ex, cfg_weight=cw, **kw)
        ta.save(str(d / f"{i:02d}_{who}_s{seed}.wav"), w, m.sr)
        print(name, i, who, round(w.shape[-1] / m.sr, 2), text, flush=True)
