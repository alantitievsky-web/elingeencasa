import React from "react";
import { AbsoluteFill, getStaticFiles, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import type { TransitionPresentation } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { Subtitles } from "./components/Subtitles";
import { zoomPunch } from "./components/transitions";
import { Escena1 } from "./scenes/Escena1";
import { Escena2 } from "./scenes/Escena2";
import { Escena3 } from "./scenes/Escena3";
import { Escena4 } from "./scenes/Escena4";
import { Escena5 } from "./scenes/Escena5";
import { Escena6 } from "./scenes/Escena6";
import { Cierre } from "./scenes/Cierre";
import { FPS } from "./theme";
import { SCENES } from "./timeline";

const T = 8; // frames de transición (rápidas)

type Step = {
  Comp: React.FC;
  // transición hacia la siguiente escena (null = corte seco)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  next: TransitionPresentation<any> | null;
};

const STEPS: Step[] = [
  { Comp: Escena1, next: zoomPunch() },
  { Comp: Escena2, next: slide({ direction: "from-right" }) },
  { Comp: Escena3, next: null }, // corte seco: las placas "se zafan" de golpe
  { Comp: Escena4, next: wipe({ direction: "from-bottom-left" }) },
  { Comp: Escena5, next: slide({ direction: "from-bottom" }) },
  { Comp: Escena6, next: zoomPunch() },
  { Comp: Cierre, next: null },
];

export const Sismos: React.FC = () => {
  const hasVoice = getStaticFiles().some((f) => f.name === "voz.mp3");

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0f3d" }}>
      <TransitionSeries>
        {STEPS.map(({ Comp, next }, i) => {
          const scene = SCENES[i];
          const len = Math.round((scene.end - scene.start) * FPS);
          // Se alarga cada escena lo que dura su transición de salida, así
          // cada una empieza exactamente en el segundo indicado en el guion.
          const extra = next ? T : 0;
          return (
            <React.Fragment key={scene.id}>
              <TransitionSeries.Sequence durationInFrames={len + extra} name={scene.id}>
                <Comp />
              </TransitionSeries.Sequence>
              {next ? (
                <TransitionSeries.Transition presentation={next} timing={linearTiming({ durationInFrames: T })} />
              ) : null}
            </React.Fragment>
          );
        })}
      </TransitionSeries>
      <Subtitles />
      {hasVoice ? <Audio src={staticFile("voz.mp3")} /> : null}
    </AbsoluteFill>
  );
};
