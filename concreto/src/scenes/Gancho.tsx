import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { PopMark, Sfx, StatSticker, ip, punchScale } from "../components/Fx";
import { PopTitle, Tag } from "../components/PopTitle";
import { YearTicker } from "../components/YearTicker";
import { C, shake } from "../theme";
import { cue } from "../timeline";
import { CONCRETE, Pantheon, RUST } from "./Art";
import { Panel } from "./Panel";

/** ESCENA 1 – GANCHO: concreto romano de casi 2,000 años vs concreto moderno que se desmorona */
export const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const cNo = cue(0, "y no es");
  const sh = shake(frame, ip(frame - cNo, [0, 2, 14], [0, 10, 0]));
  const falling = (i: number) => {
    const t = (frame - cNo + i * 9) % 40;
    return { y: 860 + t * t * 0.35, o: frame > cNo ? 1 - t / 40 : 0 };
  };
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) scale(${punchScale(frame, [2, cNo], 0.06)})` }}>
        <Panel id="g0" y={560} h={820}>
          <rect x={40} y={1250} width={1000} height={140} fill="#6b5ca5" />
          <line x1={40} y1={1250} x2={1040} y2={1250} stroke={C.ink} strokeWidth={7} />
          <Pantheon x={300} base={1250} s={0.95} dotsId="g0-dots" />
          {/* columna moderna dañada */}
          <g>
            <rect x={725} y={790} width={150} height={460} fill={CONCRETE} stroke={C.ink} strokeWidth={7} />
            <path d="M725,930 L790,960 L770,1040 L725,1060 Z" fill="#6f7591" stroke={C.ink} strokeWidth={5} />
            {[748, 800, 852].map((rx) => (
              <line key={rx} x1={rx} y1={930} x2={rx + (rx === 748 ? -18 : 0)} y2={1065} stroke={RUST} strokeWidth={10} strokeLinecap="round" />
            ))}
            <path d="M875,860 L835,900 L860,940 L820,990 M760,1120 L800,1150 L780,1200" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            {[0, 1, 2].map((i) => {
              const p = falling(i);
              return <rect key={i} x={790 + i * 30} y={p.y} width={26} height={20} fill={CONCRETE} stroke={C.ink} strokeWidth={4} opacity={p.o} transform={`rotate(${frame * 9 + i * 40} ${803 + i * 30} ${p.y + 10})`} />;
            })}
          </g>
        </Panel>
        <StatSticker value={1900} suffix=" AÑOS" label="Y SIGUE EN PIE" x={300} y={650} at={6} size={74} rotate={-5} />
        <Tag text="¿Y ESTE?" x={800} y={680} delay={cNo} size={60} bg={C.red} rotate={5} />
        <PopMark ok x={470} y={1150} at={18} size={110} />
        <PopMark ok={false} x={930} y={1150} at={cNo + 6} size={110} />
      </AbsoluteFill>
      <YearTicker keys={[{ at: 0, year: "HOY" }]} />
      <PopTitle text={"¿CONCRETO DE\n^2,000 AÑOS?"} delay={2} size={138} top={215} />
      <Sfx name="pop" at={2} />
      <Sfx name="pop" at={6} />
      <Sfx name="pop" at={18} />
      <Sfx name="crack" at={cNo} />
      <Sfx name="pop" at={cNo + 6} />
    </AbsoluteFill>
  );
};
