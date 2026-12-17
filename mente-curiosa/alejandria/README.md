# Mente Curiosa — La Biblioteca de Alejandría (TikTok, 1080×1920, 30 fps)

## Entregables (`entregables/`)
| Archivo | Qué es |
|---|---|
| `alejandria_final.mp4` | Video final (87.5 s, H.264 + AAC, −14 LUFS) |
| `alejandria_portada.jpg` | Portada vertical "NO se quemó en una noche 🔥" |
| `alejandria_subtitulos.srt` | Subtítulos (los mismos que van quemados en el video) |
| `caption_y_hashtags.txt` | Texto de publicación + 5 hashtags |
| `fuentes.md` | Verificación de datos y fuentes |
| `audio_voz_y_efectos_sin_musica.m4a` | Por si prefieres música de la biblioteca de TikTok |

## Cómo se hizo
- **Voz:** Chatterbox Multilingual (MIT), voz por defecto, local. `tools/tts.py` genera cada frase;
  `tools/select_takes.py` elige la mejor toma con Whisper; `tools/align.py` recorta silencios/artefactos,
  acelera 1.24× (rubberband, sin cambiar el tono) y saca los tiempos palabra por palabra → `src/timeline.json`.
- **Música y efectos:** sintetizados por código en `tools/music.py` (escala Hijaz, laúd Karplus-Strong,
  darbuka, taikos, disco rayado, sello, fuego, monedas…). Mezcla con ducking bajo la voz.
- **Animación:** Remotion (React + SVG). Ilustraciones "pergamino y tinta" en `src/lib` y `src/scenes`.
  Subtítulos en `src/Subtitles.tsx` (zona segura: nada bajo y=1632 ni a la derecha de x=920).

## Regenerar
```bash
npm install
python3 tools/parchment.py
# voz (requiere chatterbox-tts en un venv):  python tools/tts.py 7
python3 tools/align.py --tempo=1.24 --pause=0.65
python3 tools/music.py   # luego normalizar: ffmpeg -i public/mix_raw.wav -af loudnorm=I=-14:TP=-1.5 -ar 48000 public/mix.wav
python3 tools/srt.py
npx remotion render src/index.ts Alejandria entregables/alejandria_final.mp4
npx remotion still src/index.ts Portada entregables/alejandria_portada.jpg --image-format=jpeg
```
