import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { ComicBurst, Flash, PopMark, Sfx, ip, punchScale } from "../components/Fx";
import { PopTitle, Tag } from "../components/PopTitle";
import { YearTicker } from "../components/YearTicker";
import { C, shake } from "../theme";
import { cue } from "../timeline";
import { CONCRETE, Pot, RUST } from "./Art";
import { Panel } from "./Panel";

/** ESCENA 7 – 1867: Joseph Monier, las macetas y el concreto armado */
export const Monier: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const BREAK = 20;
  const cMalla = cue(6, "malla") - 4;
  const cArm = cue(6, "Así nació") - 6;
  const phase = frame < cMalla ? 0 : frame < cArm ? 1 : 2;
  const broken = ip(frame, [BREAK, BREAK + 8], [0, 1]);
  const sh = shake(frame, ip(frame - BREAK, [0, 2, 12], [0, 14, 0]));
  const build = ip(frame - cArm, [0, 40], [0, 1]);
  const potIn = spring({ frame: frame - cMalla, fps, config: { damping: 10, stiffness: 180 } });

  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) scale(${punchScale(frame, [4, cMalla, cArm], 0.05)})` }}>
        <Panel id="mo" bg="#bfe8c4">
          <rect x={40} y={1250} width={1000} height={140} fill="#8a6a4a" />
          <line x1={40} y1={1250} x2={1040} y2={1250} stroke={C.ink} strokeWidth={7} />
          {phase === 0 ? <Pot x={540} y={1250} broken={broken} frame={frame} /> : null}
          {phase === 1 ? (
            <g transform={`translate(0 ${(1 - potIn) * -700})`}>
              <Pot x={540} y={1250} mesh frame={frame} />
            </g>
          ) : null}
          {phase === 2 ? (
            <g>
              {/* columna de concreto armado (corte) */}
              <rect x={390} y={640} width={300} height={610} fill={CONCRETE} stroke={C.ink} strokeWidth={8} opacity={0.55} />
              {[430, 490, 590, 650].map((rx, i) => (
                <line key={rx} x1={rx} y1={1240} x2={rx} y2={1240 - 580 * ip(build, [i * 0.1, i * 0.1 + 0.5], [0, 1])} stroke={RUST} strokeWidth={16} strokeLinecap="round" />
              ))}
              {Array.from({ length: 9 }).map((_, i) => (
                <rect key={i} x={418} y={1210 - i * 64} width={244} height={14} rx={7} fill="none" stroke={C.ink} strokeWidth={6} opacity={ip(build, [0.4 + i * 0.06, 0.45 + i * 0.06], [0, 1])} />
              ))}
              <rect x={390} y={640} width={300} height={610} fill="none" stroke={C.ink} strokeWidth={8} />
            </g>
          ) : null}
        </Panel>
        <Tag text="JOSEPH MONIER · JARDINERO" x={540} y={630} delay={6} size={46} bg={C.white} color={C.ink} />
        {phase === 0 ? <PopMark ok={false} x={800} y={900} at={BREAK + 6} size={120} /> : null}
        {phase === 1 ? (
          <>
            <Tag text="+ MALLA DE HIERRO" x={540} y={1320} delay={cMalla + 6} size={56} bg="#5b3a2a" />
            <PopMark ok x={800} y={900} at={cMalla + 18} size={120} />
          </>
        ) : null}
        {phase === 2 ? <Tag text="CONCRETO ARMADO" x={540} y={1320} delay={cArm + 6} size={64} bg={C.red} /> : null}
      </AbsoluteFill>
      <ComicBurst text="¡CRAC!" x={760} y={1000} at={BREAK} size={100} hold={14} />
      <YearTicker keys={[{ at: 0, year: 1824 }, { at: 2, year: 1867 }]} />
      <PopTitle text={"LA IDEA DE UN\n^JARDINERO"} delay={4} size={124} top={215} />
      <Flash at={cArm} />
      <Sfx name="whoosh" at={2} />
      <Sfx name="pop" at={4} />
      <Sfx name="crack" at={BREAK} />
      <Sfx name="pop" at={BREAK + 6} />
      <Sfx name="whoosh" at={cMalla} />
      <Sfx name="pop" at={cMalla + 18} />
      <Sfx name="boom" at={cArm} volume={0.25} />
      <Sfx name="pop" at={cArm + 6} />
    </AbsoluteFill>
  );
};
