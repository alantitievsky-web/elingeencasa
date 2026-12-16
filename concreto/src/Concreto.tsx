import React from "react";
import { AbsoluteFill, getStaticFiles, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import type { TransitionPresentation } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { Sfx } from "./components/Fx";
import { KaraokeSubtitles, ProgressBar, SeriesBadge } from "./components/Overlay";
import { zoomPunch } from "./components/transitions";
import { Gancho } from "./scenes/Gancho";
import { Origen } from "./scenes/Origen";
import { Antiguos } from "./scenes/Antiguos";
import { Roma } from "./scenes/Roma";
import { Perdida } from "./scenes/Perdida";
import { Portland } from "./scenes/Portland";
import { Monier } from "./scenes/Monier";
import { Hoy } from "./scenes/Hoy";
import { Futuro } from "./scenes/Futuro";
import { Cierre } from "./scenes/Cierre";
import { FPS } from "./theme";
import { SCENES } from "./timeline";

const T = 8;

type Step = {
  Comp: React.FC;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  next: TransitionPresentation<any> | null;
};

export const STEPS: Step[] = [
  { Comp: Gancho, next: zoomPunch() },
  { Comp: Origen, next: slide({ direction: "from-right" }) },
  { Comp: Antiguos, next: wipe({ direction: "from-bottom-left" }) },
  { Comp: Roma, next: zoomPunch() },
  { Comp: Perdida, next: slide({ direction: "from-bottom" }) },
  { Comp: Portland, next: slide({ direction: "from-right" }) },
  { Comp: Monier, next: wipe({ direction: "from-top-right" }) },
  { Comp: Hoy, next: zoomPunch() },
  { Comp: Futuro, next: slide({ direction: "from-left" }) },
  { Comp: Cierre, next: null },
];

export const Concreto: React.FC = () => {
  const files = getStaticFiles();
  const hasVoice = files.some((f) => f.name === "voz.mp3");
  const hasMusic = files.some((f) => f.name === "musica.mp3");
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0f3d" }}>
      <TransitionSeries>
        {STEPS.map(({ Comp, next }, i) => {
          const scene = SCENES[i];
          const len = Math.round((scene.end - scene.start) * FPS);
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
      <SeriesBadge />
      <KaraokeSubtitles />
      {SCENES.slice(1).map((s) => (
        <Sfx key={s.id} name="whoosh" at={s.start * FPS - 5} volume={0.2} />
      ))}
      {hasVoice ? <Audio src={staticFile("voz.mp3")} /> : null}
      {hasMusic ? <Audio src={staticFile("musica.mp3")} volume={0.08} loop /> : null}
    </AbsoluteFill>
  );
};
