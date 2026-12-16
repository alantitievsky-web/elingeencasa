# Sismos — video vertical (TikTok/Reels)

1080x1920 · 30 fps · 48 s · Remotion + TypeScript

## Comandos

```bash
npm install
npx remotion studio            # revisar en el navegador
npx remotion render Sismos     # render final -> out/sismos.mp4
```

## Estructura

- `src/Sismos.tsx` — composición principal (escenas + transiciones + subtítulos + audio)
- `src/scenes/` — un componente por escena (`Escena1` … `Escena6`, `Cierre`)
- `src/timeline.ts` — tiempos y texto de la voz en off (los subtítulos salen de aquí)
- `src/components/` — fondo halftone, títulos "pop", subtítulos, edificio, transiciones
- `public/fonts/` — Anton y Montserrat (Google Fonts) incluidas localmente

## Voz en off

Coloca el archivo en `public/voz.mp3`. Si existe se incluye automáticamente;
si no, el video se renderiza sin audio. Para ajustar la sincronía de subtítulos
edita los tiempos/textos de `src/timeline.ts`.
