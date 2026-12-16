# La historia del concreto — video vertical (TikTok/Reels)

1080x1920 · 30 fps · 75 s · Remotion + TypeScript · voz "em_santa" (Kokoro)

```bash
npm install
npx remotion studio             # revisar
npx remotion render Concreto    # -> out/concreto.mp4
```

- `src/Concreto.tsx` — composición principal (10 escenas, transiciones, barra de progreso, subtítulos karaoke, efectos, voz)
- `src/scenes/` — Gancho, Origen (cal), Antiguos (Egipto/México), Roma, Perdida, Portland (1824), Monier (1867), Hoy, Futuro, Cierre
- `src/scenes/Art.tsx` — ilustraciones (Panteón, rocas, fuego, volcán, horno, maceta…)
- `src/components/YearTicker.tsx` — contador de años "máquina del tiempo"
- `src/timeline.ts` — tiempos ajustados a la voz; `cue()` sincroniza animaciones con frases
