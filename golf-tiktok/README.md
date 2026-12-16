# Mente Curiosa: "El golf estuvo PROHIBIDO" (TikTok 9:16)

Entregables en `out/`: `golf_tiktok.mp4`, `portada.png`, `post.txt` y `fuentes.md`.

## Pipeline (todo hecho con código)
```bash
pip install piper-tts faster-whisper numpy pillow
# 1) Voz por escena: Kokoro-82M ONNX (em_alex, es-419). Modelo: github.com/thewh1teagle/kokoro-onnx (model-files-v1.0)
pip install kokoro-onnx && python3 audio/tts_kokoro.py <dir_modelo> 1.12 build/vo   # (alternativa: audio/tts.py con Piper)
# 2) Timestamps por palabra (faster-whisper small, es) -> src/timeline.json + build/voice.wav
HF_HUB_DISABLE_XET=1 python3 audio/align.py
# 3) Cues, música 104 BPM, SFX, ducking y mezcla -> src/cues.json, public/audio.wav
python3 audio/cues.py && python3 audio/sound.py
# 4) Video
npm install
npx remotion render GolfTikTokDebug build/preview.mp4 --scale=0.5   # con <SafeZoneDebug>
npx remotion render GolfTikTok out/golf_tiktok.mp4
npx remotion still Portada out/portada.png
```
El guion vive en `audio/script.py`. Los tiempos de las escenas salen del audio, no al revés.

Para usar edge-tts (`es-MX-JorgeNeural`, rate +8%, pitch +2Hz), sustituye el paso 1 por un script que escriba un wav por escena en `build/vo/` (es-MX a 22050 Hz). El resto del pipeline no cambia.
