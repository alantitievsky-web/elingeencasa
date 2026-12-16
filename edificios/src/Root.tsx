import { Composition, Folder } from "remotion";
import { Edificios, STEPS } from "./Edificios";
import { FPS, HEIGHT, WIDTH } from "./theme";
import { SCENES, TOTAL_SECONDS } from "./timeline";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Edificios" component={Edificios} durationInFrames={Math.round(TOTAL_SECONDS * FPS)} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Folder name="Escenas">
        {SCENES.map((s, i) => (
          <Composition
            key={s.id}
            id={s.id}
            component={STEPS[i].Comp}
            durationInFrames={Math.round((s.end - s.start) * FPS)}
            fps={FPS}
            width={WIDTH}
            height={HEIGHT}
          />
        ))}
      </Folder>
    </>
  );
};
