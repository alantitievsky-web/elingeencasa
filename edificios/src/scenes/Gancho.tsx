import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { ComicBurst, Flash, PopMark, Sfx, ip, punchScale } from "../components/Fx";
import { PopTitle, Tag } from "../components/PopTitle";
import { shake } from "../theme";
import { Street, GROUND } from "./Street";

const IMPACT = 32;

/** ESCENA 1 – GANCHO: el edificio de 10 pisos se derrumba desde el primer frame */
export const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const collapse = ip(frame, [10, IMPACT], [0, 1], Easing.in(Easing.quad));
  const quake = ip(frame, [0, 4, IMPACT, IMPACT + 30], [0.6, 1, 1, 0.1]);
  const sh = shake(frame, quake * 10 + ip(frame - IMPACT, [0, 2, 20], [0, 30, 0]));
  const scale = punchScale(frame, [IMPACT, 4]);
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) scale(${scale})` }}>
        <Street
          id="s1"
          frame={frame}
          collapse={collapse}
          cracks={ip(frame, [1, 10], [0, 1])}
          shakeAmt={quake * 5}
          dust={ip(frame, [IMPACT - 4, 110], [0, 1])}
        />
        <PopMark ok x={225} y={GROUND - 340} at={50} size={120} />
        <PopMark ok x={850} y={GROUND - 790} at={56} size={120} />
        <Tag text="¡ESTE!" x={540} y={GROUND - 260} delay={62} size={64} rotate={-5} />
      </AbsoluteFill>
      <ComicBurst text="¡CRUNCH!" x={540} y={840} at={IMPACT} size={140} hold={30} />
      <PopTitle text={"¿POR QUÉ\n^ESTE SÍ?"} delay={3} size={150} top={250} />
      <Flash at={IMPACT} />
      <Sfx name="crack" at={2} />
      <Sfx name="pop" at={3} />
      <Sfx name="boom" at={IMPACT} volume={0.45} />
      <Sfx name="pop" at={50} />
      <Sfx name="pop" at={56} />
      <Sfx name="pop" at={62} />
    </AbsoluteFill>
  );
};
