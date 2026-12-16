import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { Building } from "../components/Building";
import { ComicBurst, CountBadge, Flash, Sfx, SplitScreen, ip, punchScale } from "../components/Fx";
import { HalftonePattern } from "../components/Halftone";
import { PopTitle, Tag } from "../components/PopTitle";
import { C, TITLE_FONT, shake } from "../theme";
import { cue } from "../timeline";
import { Panel } from "./Panel";

const Car: React.FC<{ x: number; y: number; color: string; squash: number }> = ({ x, y, color, squash }) => (
  <g transform={`translate(${x} ${y}) scale(1 ${1 - squash * 0.55})`}>
    <path d="M-70,-18 L-50,-52 L40,-52 L62,-18 L74,-18 L74,-2 L-74,-2 L-74,-18 Z" fill={color} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <rect x={-38} y={-46} width={30} height={22} fill="#bfe3ff" stroke={C.ink} strokeWidth={3} />
    <rect x={2} y={-46} width={30} height={22} fill="#bfe3ff" stroke={C.ink} strokeWidth={3} />
    <circle cx={-42} cy={0} r={14} fill={C.ink} />
    <circle cx={42} cy={0} r={14} fill={C.ink} />
  </g>
);

/** Edificio con planta baja abierta (columnas delgadas) */
const SoftStory: React.FC<{
  x: number;
  base: number;
  w: number;
  gf: number;
  upperH: number;
  dx: number;
  drop: number;
  bend: number;
  dotsId: string;
  walls?: boolean;
  cars?: number; // squash 0..1, -1 = sin coches
}> = ({ x, base, w, gf, upperH, dx, drop, bend, dotsId, walls, cars = -1 }) => {
  const topY = base - gf + drop;
  const colsX = [-0.44, -0.15, 0.15, 0.44].map((k) => k * w);
  return (
    <g>
      {cars >= 0 ? (
        <>
          <Car x={x - w * 0.22} y={base} color="#4cc9f0" squash={cars} />
          <Car x={x + w * 0.22} y={base} color={C.yellow} squash={cars} />
        </>
      ) : null}
      {walls ? (
        <path d={`M${x - w / 2},${base} L${x - w / 2 + dx},${topY} L${x + w / 2 + dx},${topY} L${x + w / 2},${base} Z`} fill="#c9cbe0" stroke={C.ink} strokeWidth={6} />
      ) : null}
      {walls ? <path d={`M${x - w / 2},${base} L${x + w / 2 + dx},${topY} M${x + w / 2},${base} L${x - w / 2 + dx},${topY}`} stroke={C.ink} strokeWidth={6} /> : null}
      {colsX.map((cx, i) => (
        <path
          key={i}
          d={`M${x + cx},${base} Q${x + cx + dx * 0.5 + bend * (i % 2 === 0 ? 1 : -1)},${(base + topY) / 2} ${x + cx + dx},${topY}`}
          fill="none"
          stroke={C.ink}
          strokeWidth={walls ? 26 : 18}
          strokeLinecap="round"
        />
      ))}
      {colsX.map((cx, i) => (
        <path
          key={`c${i}`}
          d={`M${x + cx},${base} Q${x + cx + dx * 0.5 + bend * (i % 2 === 0 ? 1 : -1)},${(base + topY) / 2} ${x + cx + dx},${topY}`}
          fill="none"
          stroke="#c9cbe0"
          strokeWidth={walls ? 14 : 7}
          strokeLinecap="round"
        />
      ))}
      <Building x={x + dx} y={topY} w={w} h={upperH} dotsId={dotsId} color="#e9ecff" sway={dx * 0.02} />
    </g>
  );
};

/** ESCENA 4 – RAZÓN #2: PLANTA BAJA DÉBIL */
export const PlantaBaja: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cEst = cue(3, "Estacionamientos");
  const cArr = cue(3, "Arriba");
  const cDob = cue(3, "se doblan");
  const impact = cDob + 8;
  const cSplit = impact + 34;

  const quake = ip(frame, [cEst - 10, cArr, impact], [0.2, 0.6, 1]) * ip(frame, [impact, impact + 25], [1, 0.15]);
  const dx = Math.sin(frame * 0.55) * 34 * quake;
  const fall = spring({ frame: frame - cDob, fps, config: { damping: 9, stiffness: 160, mass: 1.2 } });
  const drop = fall * 128;
  const bend = ip(frame, [cArr, cDob], [0, 26]) + fall * 40;
  const sh = shake(frame, quake * 5 + ip(frame - impact, [0, 2, 22], [0, 32, 0]));
  const showPanel = frame < cSplit + 14;

  const t = frame - cSplit;
  const splitSway = Math.sin(t * 0.5) * 16;

  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) scale(${punchScale(frame, [6, impact], 0.06)})` }}>
        {showPanel ? (
          <AbsoluteFill style={{ opacity: ip(frame, [cSplit, cSplit + 10], [1, 0]) }}>
            <Panel id="pb">
              <rect x={40} y={1300} width={1000} height={80} fill="#6b5ca5" />
              <line x1={40} y1={1300} x2={1040} y2={1300} stroke={C.ink} strokeWidth={7} />
              <SoftStory x={540} base={1300} w={380} gf={190} upperH={420} dx={dx} drop={drop} bend={bend} dotsId="pb-dots" cars={fall} />
            </Panel>
            <Tag text="ESTACIONAMIENTO" x={540} y={1345} delay={cEst} size={40} bg={C.white} color={C.ink} />
            <Tag text="RÍGIDO" x={240} y={830} delay={cArr} size={54} bg="#1f9d55" rotate={-6} />
            <Tag text="DÉBIL" x={850} y={1160} delay={cDob - 14} size={58} bg={C.red} rotate={5} />
          </AbsoluteFill>
        ) : null}
        {frame >= cSplit ? (
          <SplitScreen
            at={cSplit}
            left={
              <g>
                <defs>
                  <HalftonePattern id="pbl-dots" />
                </defs>
                <rect x={0} y={600} width={480} height={100} fill="#6b5ca5" />
                <SoftStory x={240} base={600} w={260} gf={130} upperH={300} dx={splitSway} drop={0} bend={Math.abs(splitSway) * 0.9} dotsId="pbl-dots" />
                <text x={240} y={680} textAnchor="middle" fontFamily={TITLE_FONT} fontSize={38} fill="white">PLANTA ABIERTA</text>
              </g>
            }
            right={
              <g>
                <defs>
                  <HalftonePattern id="pbr-dots" />
                </defs>
                <rect x={0} y={600} width={480} height={100} fill="#6b5ca5" />
                <SoftStory x={240} base={600} w={260} gf={130} upperH={300} dx={splitSway * 0.12} drop={0} bend={0} dotsId="pbr-dots" walls />
                <text x={240} y={680} textAnchor="middle" fontFamily={TITLE_FONT} fontSize={38} fill="white">MUROS + COLUMNAS</text>
              </g>
            }
          />
        ) : null}
      </AbsoluteFill>
      <ComicBurst text="¡CRAC!" x={540} y={1080} at={impact} size={150} />
      <CountBadge n={2} at={0} />
      <PopTitle text={"PLANTA BAJA\n*DÉBIL"} delay={6} size={135} top={265} />
      <Flash at={impact} />
      <Sfx name="pop" at={0} />
      <Sfx name="pop" at={6} />
      <Sfx name="pop" at={cEst} />
      <Sfx name="pop" at={cArr} />
      <Sfx name="crack" at={cDob - 2} />
      <Sfx name="boom" at={impact} volume={0.45} />
      <Sfx name="whoosh" at={cSplit - 2} />
      <Sfx name="pop" at={cSplit + 30} />
      <Sfx name="pop" at={cSplit + 36} />
    </AbsoluteFill>
  );
};
