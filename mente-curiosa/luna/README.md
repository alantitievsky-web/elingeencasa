# ¿Qué pasaría si la Luna desapareciera esta noche? — Mente Curiosa

Entregables:
- `luna_desaparece.mp4`: 1080×1920, 30 fps, H.264 + AAC, 54.9 s, −14.6 LUFS
- `luna_desaparece.srt`: subtítulos
- `guion_luna.txt`: guion con los tiempos reales de cada frase y la descripción visual de cada escena
- `luna_portada.jpg`: portada · `caption_y_hashtags.txt`: texto y hashtags
- `audio_sin_musica.m4a`: voz + efectos sin música (por si quieres poner un sonido de TikTok)

Producción:
- Animación en Remotion (React + SVG), Montserrat local, todos los gráficos hechos con código.
- Voz: Chatterbox Multilingual (la voz por defecto del canal), verificada con Whisper.
- Música y efectos originales sintetizados (`tools/music.py`), con la música a −20 dB LUFS bajo la voz.
- Sincronía medida sobre el MP4 final: desfase mediano 4 ms, p90 67 ms.
- Texto fuera de los 150 px superiores y los 250 px inferiores.
