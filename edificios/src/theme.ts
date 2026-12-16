import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

/**
 * Fuentes de Google Fonts (Anton y Montserrat) incluidas en public/fonts,
 * así el render no depende de la red.
 */
export const TITLE_FONT = "Anton";
export const SUB_FONT = "Montserrat";

loadFont({
  family: TITLE_FONT,
  url: staticFile("fonts/Anton-latin.woff2"),
  weight: "400",
});
loadFont({
  family: SUB_FONT,
  url: staticFile("fonts/Montserrat-latin.woff2"),
  weight: "800",
});

export const C = {
  navy: "#1a2a8c",
  navyLight: "#2b3fb8",
  ink: "#0a0f3d",
  red: "#ff3b30",
  yellow: "#ffd60a",
  white: "#ffffff",
  sky: "#5f7dff",
  ocean: "#2f5fe6",
  land: "#f4b860",
  cocos: "#2ec4b6",
  mantle: "#d9480f",
  rock: "#6b5ca5",
  clay: "#3aa6d0",
  green: "#30d158",
  dust: "#d9c7a7",
  concrete: "#a7adc4",
  steel: "#c0603a",
  building: "#e9ecff",
};

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

/** Sacudida determinista (sin aleatoriedad) */
export const shake = (frame: number, intensity: number) => ({
  x: ((Math.sin(frame * 1.7) + Math.sin(frame * 3.3 + 1.3)) * intensity) / 2,
  y: ((Math.cos(frame * 2.3) + Math.sin(frame * 4.1 + 2.1)) * intensity) / 2,
});
