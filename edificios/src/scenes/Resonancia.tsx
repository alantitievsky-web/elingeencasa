import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { Building } from "../components/Building";
import { CountBadge, Flash, Sfx, StatSticker, ip, punchScale } from "../components/Fx";
import { PopTitle, Tag } from "../components/PopTitle";
import { C, TITLE_FONT, shake } from "../theme";
import { cue } from "../timeline";
import { Panel } from "./Panel";

const SWING_T = 36; // frames por vaivén del columpio
const SOIL_T = 60; // 2 s por vaivén (30 fps)

const lerpColor = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",")})`;
};

/** ESCENA 3 – RAZÓN #1: RESONANCIA */
export const Resonancia: React.FC = () => {
  const frame = useCurrentFrame();
  const cSuelo = cue(2, "El suelo") - 6;
  const cJusto = cue(2, "justo");
  const phaseB = frame >= cSuelo;

  // --- columpio ---
  const amp = (t: number) => Math.min(42, 5 + t * 0.22);
  const theta = (t: number) => amp(t) * Math.sin((2 * Math.PI * t) / SWING_T);
  const th = theta(frame);
  const pushNow = (frame % SWING_T) / SWING_T;
  const pushO = ip(pushNow, [0.7, 0.75, 0.85], [0, 1, 0]);

  // --- suelo y edificios ---
  const t = frame - cSuelo;
  const g = Math.sin((2 * Math.PI * t) / SOIL_T) * 16;
  const res = ip(t, [0, 160], [0.08, 1]);
  const midSway = Math.sin((2 * Math.PI * t) / SOIL_T - 0.6) * 12 * res;
  const midColor = lerpColor("#e9ecff", "#ff8a80", ip(t, [60, 150], [0, 1]));
  const sh = shake(frame, phaseB ? res * 4 : 0);

  const graphPts = Array.from({ length: Math.max(2, Math.min(frame, cSuelo)) })
    .map((_, i) => `${120 + (i / cSuelo) * 840},${1250 - theta(i) * 2.2}`)
    .join(" ");

  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) scale(${punchScale(frame, [6, cSuelo, cJusto], 0.06)})` }}>
        {!phaseB ? (
          <Panel id="r1">
            {/* estructura del columpio */}
            <path d="M300,1120 L380,640 L700,640 L780,1120" fill="none" stroke={C.ink} strokeWidth={16} strokeLinejoin="round" />
            <path d="M300,1120 L380,640 L700,640 L780,1120" fill="none" stroke="#ffb347" strokeWidth={8} strokeLinejoin="round" />
            <g transform={`rotate(${th} 540 645)`}>
              <line x1={490} y1={645} x2={490} y2={1035} stroke={C.ink} strokeWidth={7} />
              <line x1={590} y1={645} x2={590} y2={1035} stroke={C.ink} strokeWidth={7} />
              <rect x={460} y={1030} width={160} height={30} rx={8} fill={C.red} stroke={C.ink} strokeWidth={6} />
              {/* empujón */}
              <g opacity={pushO} transform="translate(400 1045)">
                <path d="M-70,-16 L-20,-16 L-20,-34 L20,0 L-20,34 L-20,16 L-70,16 Z" fill={C.yellow} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
              </g>
            </g>
            {/* gráfica de amplitud */}
            <rect x={90} y={1150} width={900} height={200} rx={20} fill="rgba(10,15,61,0.75)" />
            <line x1={120} y1={1250} x2={960} y2={1250} stroke="rgba(255,255,255,0.3)" strokeWidth={4} />
            <polyline points={graphPts} fill="none" stroke={C.yellow} strokeWidth={7} strokeLinejoin="round" />
          </Panel>
        ) : (
          <Panel id="r2">
            {/* suelo del lago */}
            <g transform={`translate(${g} 0)`}>
              <rect x={0} y={1170} width={1080} height={260} fill={C.clay} stroke={C.ink} strokeWidth={7} />
              {[0, 1, 2].map((i) => (
                <path key={i} d={`M60,${1220 + i * 50} Q300,${1205 + i * 50} 540,${1220 + i * 50} T1020,${1220 + i * 50}`} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={6} />
              ))}
              <Building x={215} y={1170} w={150} h={190} dotsId="r2-dots" color="#d6dcff" sway={Math.sin((2 * Math.PI * t) / SOIL_T) * 1.5} />
              <Building x={510} y={1170} w={190} h={400} dotsId="r2-dots" color={midColor} sway={midSway} cracks={ip(t, [110, 170], [0, 1])} />
              <Building x={815} y={1170} w={160} h={560} dotsId="r2-dots" color="#ffe9b0" sway={Math.sin((2 * Math.PI * t) / SOIL_T) * 1.8} antenna />
            </g>
            {/* metrónomo */}
            <g transform="translate(140 690)">
              <path d="M-50,90 L-28,-60 L28,-60 L50,90 Z" fill="#ffb347" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
              <g transform={`rotate(${Math.sin((2 * Math.PI * t) / SOIL_T) * 28} 0 80)`}>
                <line x1={0} y1={80} x2={0} y2={-70} stroke={C.ink} strokeWidth={7} />
                <rect x={-13} y={-30} width={26} height={22} fill={C.red} stroke={C.ink} strokeWidth={4} />
              </g>
            </g>
          </Panel>
        )}
        {!phaseB ? (
          <div style={{ position: "absolute", left: 120, top: 1160, fontFamily: TITLE_FONT, fontSize: 40, color: C.yellow }}>AMPLITUD</div>
        ) : null}
        {!phaseB ? <Tag text="¡EMPUJÓN A SU RITMO!" x={540} y={600} delay={14} size={46} bg={C.yellow} color={C.ink} /> : null}
        {phaseB ? (
          <>
            <StatSticker value={2} prefix="~" suffix=" S" label="POR VAIVÉN" x={330} y={700} at={cSuelo + 14} size={96} rotate={-5} />
            <Tag text="SUELO DEL LAGO" x={250} y={1235} delay={cSuelo + 6} size={44} bg={C.white} color={C.ink} />
            <StatSticker value={15} prefix="6–" suffix=" PISOS" label="= MÁS DAÑADOS" x={650} y={1290} at={cJusto} size={78} rotate={3} bg={C.red} color="white" />
          </>
        ) : null}
      </AbsoluteFill>
      <CountBadge n={1} at={0} />
      <PopTitle text="^RESONANCIA" delay={6} size={150} top={275} />
      <Flash at={cSuelo} />
      <Sfx name="pop" at={0} />
      <Sfx name="crack" at={2} volume={0.18} />
      <Sfx name="pop" at={6} />
      <Sfx name="whoosh" at={cSuelo - 3} />
      <Sfx name="pop" at={cSuelo + 14} />
      <Sfx name="crack" at={cSuelo + 110} />
      <Sfx name="boom" at={cJusto} volume={0.3} />
    </AbsoluteFill>
  );
};
