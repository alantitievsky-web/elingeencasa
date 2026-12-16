/**
 * Tiempos de cada escena (en segundos), ajustados a la duración de la voz en off
 * (public/voz.mp3). Los subtítulos se sincronizan con voiceStart/voiceEnd.
 */
export type SceneInfo = {
  id: string;
  start: number;
  end: number;
  voice: string;
  /** segundos en que la voz de la escena empieza/termina en public/voz.mp3 */
  voiceStart: number;
  voiceEnd: number;
};

export const SCENES: SceneInfo[] = [
  {
    id: "escena1",
    start: 0,
    end: 10.0,
    voiceStart: 0.1,
    voiceEnd: 9.68,
    voice:
      "En 1985, un sismo a 400 km de distancia hizo más daño en la Ciudad de México que cerca del epicentro. ¿Cómo es posible?",
  },
  {
    id: "escena2",
    start: 10.0,
    end: 19.0,
    voiceStart: 10.1,
    voiceEnd: 18.64,
    voice:
      "La superficie de la Tierra está partida en placas gigantes. Frente a la costa del Pacífico, la placa de Cocos se mete debajo de la placa Norteamericana.",
  },
  {
    id: "escena3",
    start: 19.0,
    end: 27.5,
    voiceStart: 19.1,
    voiceEnd: 27.01,
    voice:
      "Se mueve unos centímetros al año, más o menos lo que crecen tus uñas. Pero las placas se atoran, y la tensión se acumula durante décadas…",
  },
  {
    id: "escena4",
    start: 27.5,
    end: 37.0,
    voiceStart: 27.6,
    voiceEnd: 36.25,
    voice:
      "…hasta que se zafan de golpe. Toda esa energía sale en ondas: primero las que empujan, luego las que sacuden de lado, que son las que tiran edificios.",
  },
  {
    id: "escena5",
    start: 37.0,
    end: 49.0,
    voiceStart: 37.1,
    voiceEnd: 48.64,
    voice:
      "¿Y por qué CDMX? Porque está construida sobre un lago. Ese suelo de arcilla con agua funciona como gelatina: agarra las ondas, las hace más grandes y hace que el movimiento dure más.",
  },
  {
    id: "escena6",
    start: 49.0,
    end: 56.5,
    voiceStart: 49.1,
    voiceEnd: 55.81,
    voice:
      "Por eso la alerta sísmica suena antes del temblor: la señal viaja casi a la velocidad de la luz, y el sismo no.",
  },
  {
    id: "cierre",
    start: 56.5,
    end: 61.0,
    voiceStart: 56.6,
    voiceEnd: 60.5,
    voice:
      "Síguenos si quieres saber por qué algunos edificios aguantan y otros no.",
  },
];

export const TOTAL_SECONDS = 61;
