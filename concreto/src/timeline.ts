/**
 * Tiempos de cada escena (segundos), ajustados a la voz en off (public/voz.mp3,
 * voz "em_santa" de Kokoro). `text` es el subtítulo; los subtítulos karaoke usan voiceStart/voiceEnd.
 */
export type SceneInfo = {
  id: string;
  start: number;
  end: number;
  voiceStart: number;
  voiceEnd: number;
  text: string;
};

export const SCENES: SceneInfo[] = [
  { id: "gancho", start: 0, end: 4.5, voiceStart: 0.1, voiceEnd: 4.13, text: "Hay un concreto que lleva casi 2,000 años en pie… y no es el que usamos hoy." },
  { id: "origen", start: 4.5, end: 12.5, voiceStart: 4.6, voiceEnd: 11.89, text: "Todo empezó hace unos 9,000 años: alguien quemó piedra caliza, la mezcló con agua… y se endureció como roca. Había nacido la cal." },
  { id: "antiguos", start: 12.5, end: 20.0, voiceStart: 12.6, voiceEnd: 19.31, text: "Los egipcios la usaron en sus pirámides, y en México, mayas y teotihuacanos cubrieron ciudades enteras con estuco de cal." },
  { id: "roma", start: 20.0, end: 31.0, voiceStart: 20.1, voiceEnd: 30.33, text: "Pero los romanos lo llevaron a otro nivel: mezclaron cal con ceniza volcánica, y crearon un concreto que hasta se repara solo. El Panteón de Roma tiene casi 2,000 años… y sigue en pie." },
  { id: "perdida", start: 31.0, end: 35.5, voiceStart: 31.1, voiceEnd: 34.72, text: "Cuando cayó Roma, la receta casi se olvidó… por más de 1,000 años." },
  { id: "portland", start: 35.5, end: 44.0, voiceStart: 35.6, voiceEnd: 43.66, text: "En 1824, el albañil inglés Joseph Aspdin horneó caliza y arcilla, y patentó el cemento Portland: el que usamos hasta hoy." },
  { id: "monier", start: 44.0, end: 52.0, voiceStart: 44.1, voiceEnd: 51.28, text: "Y un jardinero francés, Joseph Monier, le metió una malla de hierro a sus macetas para que no se rompieran. Así nació el concreto armado." },
  { id: "hoy", start: 52.0, end: 58.0, voiceStart: 52.1, voiceEnd: 57.38, text: "Hoy es el material más usado del mundo, después del agua: casas, puentes, presas y rascacielos." },
  { id: "futuro", start: 58.0, end: 68.5, voiceStart: 58.1, voiceEnd: 67.93, text: "Pero tiene un problema: hacer cemento genera cerca del 8% del CO2 del planeta. Por eso ya hay concretos que se reparan con bacterias… y casas impresas en 3D." },
  { id: "cierre", start: 68.5, end: 75.0, voiceStart: 68.6, voiceEnd: 74.54, text: "Tu casa está hecha con una receta de 9,000 años. Síguenos para saber cómo se hace el concreto perfecto." },
];

export const TOTAL_SECONDS = 75.0;

/** Frame (relativo a la escena) en que la voz dice `phrase` (estimado por proporción de letras). */
export const cue = (sceneIndex: number, phrase: string, fps = 30) => {
  const s = SCENES[sceneIndex];
  const idx = s.text.indexOf(phrase);
  if (idx < 0) throw new Error(`cue: "${phrase}" no está en la escena ${sceneIndex}`);
  const p = idx / s.text.length;
  return Math.round((s.voiceStart - s.start + p * (s.voiceEnd - s.voiceStart)) * fps);
};
