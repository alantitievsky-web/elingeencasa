/**
 * Tiempos del guion (en segundos). Cada escena es un componente.
 * Los subtítulos se sincronizan con estos tiempos.
 */
export type SceneInfo = {
  id: string;
  start: number;
  end: number;
  voice: string;
};

export const SCENES: SceneInfo[] = [
  {
    id: "escena1",
    start: 0,
    end: 4,
    voice:
      "En 1985, un sismo a 400 km de distancia hizo más daño en la Ciudad de México que cerca del epicentro. ¿Cómo es posible?",
  },
  {
    id: "escena2",
    start: 4,
    end: 12,
    voice:
      "La superficie de la Tierra está partida en placas gigantes. Frente a la costa del Pacífico, la placa de Cocos se mete debajo de la placa Norteamericana.",
  },
  {
    id: "escena3",
    start: 12,
    end: 20,
    voice:
      "Se mueve unos centímetros al año, más o menos lo que crecen tus uñas. Pero las placas se atoran, y la tensión se acumula durante décadas…",
  },
  {
    id: "escena4",
    start: 20,
    end: 27,
    voice:
      "…hasta que se zafan de golpe. Toda esa energía sale en ondas: primero las que empujan, luego las que sacuden de lado, que son las que tiran edificios.",
  },
  {
    id: "escena5",
    start: 27,
    end: 38,
    voice:
      "¿Y por qué CDMX? Porque está construida sobre un lago. Ese suelo de arcilla con agua funciona como gelatina: agarra las ondas, las hace más grandes y hace que el movimiento dure más.",
  },
  {
    id: "escena6",
    start: 38,
    end: 45,
    voice:
      "Por eso la alerta sísmica suena antes del temblor: la señal viaja casi a la velocidad de la luz, y el sismo no.",
  },
  {
    id: "cierre",
    start: 45,
    end: 48,
    voice:
      "Síguenos si quieres saber por qué algunos edificios aguantan y otros no.",
  },
];

export const TOTAL_SECONDS = 48;
