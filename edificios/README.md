# Edificios (Parte 2) — video vertical (TikTok/Reels)

1080x1920 · 30 fps · 59.5 s · Remotion + TypeScript · voz "em_santa" (Kokoro)

```bash
npm install
npx remotion studio              # revisar
npx remotion render Edificios    # -> out/edificios.mp4
```

- `src/Edificios.tsx` — composición principal (escenas, transiciones, barra de progreso, PARTE 2, subtítulos karaoke, efectos, voz)
- `src/scenes/` — un componente por escena (Gancho, Promesa, Resonancia, PlantaBaja, Forma, Trucos, Leccion, Cierre)
- `src/timeline.ts` — tiempos ajustados a la voz y texto de subtítulos; `cue()` sincroniza animaciones con frases
- `src/components/Fx.tsx` — sfx, destellos, onomatopeyas, contador, stickers, pantalla dividida MAL/BIEN
- `public/voz.mp3`, `public/sfx/*.wav` (generados con ffmpeg); `public/musica.mp3` opcional
