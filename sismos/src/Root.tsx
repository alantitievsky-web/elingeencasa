import { Composition, Folder } from "remotion";
import { Sismos } from "./Sismos";
import { Escena1 } from "./scenes/Escena1";
import { Escena2 } from "./scenes/Escena2";
import { Escena3 } from "./scenes/Escena3";
import { Escena4 } from "./scenes/Escena4";
import { Escena5 } from "./scenes/Escena5";
import { Escena6 } from "./scenes/Escena6";
import { Cierre } from "./scenes/Cierre";
import { FPS, HEIGHT, WIDTH } from "./theme";
import { SCENES, TOTAL_SECONDS } from "./timeline";

const SCENE_COMPONENTS = [Escena1, Escena2, Escena3, Escena4, Escena5, Escena6, Cierre];

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Sismos"
        component={Sismos}
        durationInFrames={TOTAL_SECONDS * FPS}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Folder name="Escenas">
        {SCENES.map((s, i) => (
          <Composition
            key={s.id}
            id={s.id}
            component={SCENE_COMPONENTS[i]}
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
