/**
 * Tiempos de cada escena (segundos), ajustados a la voz en off (public/voz.mp3,
 * voz "em_santa" de Kokoro). Los subtítulos karaoke usan voiceStart/voiceEnd.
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
  {
    id: "gancho",
    start: 0,
    end: 4,
    voiceStart: 0.1,
    voiceEnd: 2.7,
    text: "Mismo sismo, misma calle… y solo este se cayó.",
  },
  {
    id: "promesa",
    start: 4,
    end: 9.5,
    voiceStart: 4.1,
    voiceEnd: 8.98,
    text: "Te explico las 3 razones por las que un edificio se cae, y los 3 trucos para que aguante.",
  },
  {
    id: "resonancia",
    start: 9.5,
    end: 20.5,
    voiceStart: 9.6,
    voiceEnd: 19.81,
    text: "Uno: resonancia. Cada edificio tiene su propio ritmo, como un columpio. El suelo del lago de la Ciudad de México vibra lento, cerca de 2 segundos… justo el ritmo de los edificios medianos.",
  },
  {
    id: "plantaBaja",
    start: 20.5,
    end: 29.5,
    voiceStart: 20.6,
    voiceEnd: 27.72,
    text: "Dos: la planta baja débil. Estacionamientos o locales sin muros. Arriba todo es rígido, y abajo las columnas se doblan y colapsan.",
  },
  {
    id: "forma",
    start: 29.5,
    end: 36.5,
    voiceStart: 29.6,
    voiceEnd: 35.57,
    text: "Tres: la forma. Los edificios irregulares o en esquina se tuercen, y los que están pegados se golpean entre sí.",
  },
  {
    id: "trucos",
    start: 36.5,
    end: 45.5,
    voiceStart: 36.6,
    voiceEnd: 45.17,
    text: "¿Y los que aguantan? Uno: acero que se dobla sin romperse. Dos: aisladores en la base que separan el edificio del suelo. Tres: amortiguadores que absorben la energía.",
  },
  {
    id: "leccion",
    start: 45.5,
    end: 54.5,
    voiceStart: 45.6,
    voiceEnd: 53.38,
    text: "Después del 85, México cambió su reglamento. Un buen edificio puede dañarse, pero no caerse: lo importante es que la gente salga.",
  },
  {
    id: "cierre",
    start: 54.5,
    end: 59.5,
    voiceStart: 54.6,
    voiceEnd: 59.18,
    text: "Y cuando suena la alerta, ¿sabes qué hacer en esos segundos? Síguenos para la parte 3.",
  },
];

export const TOTAL_SECONDS = 59.5;

/**
 * Frame (relativo al inicio de la escena) en que la voz dice `phrase`,
 * estimado por proporción de letras dentro del texto de la escena.
 */
export const cue = (sceneIndex: number, phrase: string, fps = 30) => {
  const s = SCENES[sceneIndex];
  const idx = s.text.indexOf(phrase);
  const p = idx < 0 ? 0 : idx / s.text.length;
  return Math.round((s.voiceStart - s.start + p * (s.voiceEnd - s.voiceStart)) * fps);
};
