import React from "react";
import { AbsoluteFill, getStaticFiles, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import type { TransitionPresentation } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { Sfx } from "./components/Fx";
import { KaraokeSubtitles, Parte2Badge, ProgressBar } from "./components/Overlay";
import { zoomPunch } from "./components/transitions";
import { Gancho } from "./scenes/Gancho";
import { Promesa } from "./scenes/Promesa";
import { Resonancia } from "./scenes/Resonancia";
import { PlantaBaja } from "./scenes/PlantaBaja";
import { Forma } from "./scenes/Forma";
import { Trucos } from "./scenes/Trucos";
import { Leccion } from "./scenes/Leccion";
import { Cierre } from "./scenes/Cierre";
import { FPS } from "./theme";
import { SCENES } from "./timeline";

const T = 8; // frames de transición

type Step = {
  Comp: React.FC;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  next: TransitionPresentation<any> | null;
};

export const STEPS: Step[] = [
  { Comp: Gancho, next: zoomPunch() },
  { Comp: Promesa, next: slide({ direction: "from-right" }) },
  { Comp: Resonancia, next: wipe({ direction: "from-bottom-left" }) },
  { Comp: PlantaBaja, next: slide({ direction: "from-bottom" }) },
  { Comp: Forma, next: zoomPunch() },
  { Comp: Trucos, next: slide({ direction: "from-left" }) },
  { Comp: Leccion, next: wipe({ direction: "from-top-right" }) },
  { Comp: Cierre, next: null },
];

export const Edificios: React.FC = () => {
  const files = getStaticFiles();
  const hasVoice = files.some((f) => f.name === "voz.mp3");
  const hasMusic = files.some((f) => f.name === "musica.mp3");

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0f3d" }}>
      <TransitionSeries>
        {STEPS.map(({ Comp, next }, i) => {
          const scene = SCENES[i];
          const len = Math.round((scene.end - scene.start) * FPS);
          // cada escena se alarga lo que dura su transición de salida, así empieza en su segundo exacto
          const extra = next ? T : 0;
          return (
            <React.Fragment key={scene.id}>
              <TransitionSeries.Sequence durationInFrames={len + extra} name={scene.id}>
                <Comp />
              </TransitionSeries.Sequence>
              {next ? <TransitionSeries.Transition presentation={next} timing={linearTiming({ durationInFrames: T })} /> : null}
            </React.Fragment>
          );
        })}
      </TransitionSeries>
      <ProgressBar />
      <Parte2Badge />
      <KaraokeSubtitles />
      {/* whoosh en cada transición */}
      {SCENES.slice(1).map((s) => (
        <Sfx key={s.id} name="whoosh" at={s.start * FPS - 5} volume={0.22} />
      ))}
      {hasVoice ? <Audio src={staticFile("voz.mp3")} /> : null}
      {hasMusic ? <Audio src={staticFile("musica.mp3")} volume={0.08} loop /> : null}
    </AbsoluteFill>
  );
};
