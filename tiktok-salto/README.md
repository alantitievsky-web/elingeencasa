# ¿Qué pasaría si todos saltáramos al mismo tiempo? — TikTok

**Video final:** `salto_global.mp4` (1080×1920, 30 fps, H.264 + AAC, 57.9 s, −14.3 LUFS)
Portada: `salto_portada.jpg` · Caption y hashtags: `caption_y_hashtags.txt` · Subtítulos aparte: `salto_global.srt` · Voz + efectos sin música: `audio_sin_musica.m4a`

## Cálculos (tools/calculos.py → calculos_resultado.txt)
- Masa humana: 8,200 M × 60 kg ≈ 4.9 × 10¹¹ kg (≈ 500 mil millones de kg)
- Tierra: 5.97 × 10²⁴ kg ≈ 12 billones de veces más
- Despegue con salto de 0.5 m: v = √(2gh) ≈ 3.1 m/s ≈ 11 km/h
- Retroceso de la Tierra (conservación del momento) ≈ 41 fm = 4.1 × 10⁻¹⁴ m (≈ 2,400 veces menos que un átomo de 0.1 nm), suponiendo que todos saltan del mismo lado del planeta.
- Corrección al guion: "6 cuatrillones de millones" → "seis billones de billones" (6 × 10²⁴).

## Producción
- Animación: Remotion (React + SVG), Montserrat local; iconos 100 % SVG en código.
- Voz: Chatterbox Multilingual (local; edge-tts está bloqueado en este entorno). Verificada con Whisper.
- Música y efectos: sintetizados en `tools/music.py` (originales, sin derechos), música a −20 dB LUFS bajo la voz.
- Sincronía (Whisper sobre el MP4 final): desfase mediano 4 ms, p90 90 ms.

## Reconstruir
```
npm install
python3 tools/align.py --tempo=1.06   # requiere audio/chunks (TTS)
python3 tools/music.py && ffmpeg -i public/mix_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 public/mix.wav
npm run render
```
