import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { Flash, Sfx, StatSticker, ip, punchScale } from "../components/Fx";
import { PopTitle, Tag } from "../components/PopTitle";
import { YearTicker } from "../components/YearTicker";
import { C } from "../theme";
import { cue } from "../timeline";
import { CONCRETE, LIME, Smoke } from "./Art";
import { Panel } from "./Panel";

/** ESCENA 9 – EL PROBLEMA (CO2) Y EL FUTURO (bacterias, impresión 3D) */
export const Futuro: React.FC = () => {
  const frame = useCurrentFrame();
  const cPor = cue(8, "Por eso") - 4;
  const cBac = cue(8, "bacterias") - 10;
  const c3d = cue(8, "y casas") - 4;
  const phase = frame < cPor ? 0 : frame < c3d ? 1 : 2;
  const heal = ip(frame, [cBac, c3d - 6], [0, 1]);
  const crack = "M300,760 L360,860 L320,940 L400,1040 L370,1120 L450,1220";
  const t3 = frame - c3d;
  const layers = Math.min(14, Math.floor(Math.max(0, t3) / 4.5));
  const nozzleX = 300 + ((Math.max(0, t3) * 30) % 480);
  const printY = 1240 - layers * 30;

  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ transform: `scale(${punchScale(frame, [4, cPor, c3d], 0.05)})` }}>
        {phase === 0 ? (
          <Panel id="fu1" bg="#8f93a8">
            <rect x={40} y={1250} width={1000} height={140} fill="#5d5f73" />
            {/* planta de cemento */}
            <rect x={220} y={980} width={420} height={270} fill={CONCRETE} stroke={C.ink} strokeWidth={8} />
            <rect x={660} y={760} width={90} height={490} fill="#c9cbe0" stroke={C.ink} strokeWidth={8} />
            <rect x={660} y={800} width={90} height={30} fill={C.red} />
            {[0, 1, 2, 3].map((i) => {
              const t = ((frame + i * 14) % 56) / 56;
              return <Smoke key={i} x={705 - t * 260} y={720 - t * 120} r={50 + t * 60} label={i % 2 === 0 ? "CO2" : undefined} color="#6f7287" />;
            })}
          </Panel>
        ) : phase === 1 ? (
          <Panel id="fu2" bg="#5f7dff">
            <rect x={160} y={700} width={420} height={560} rx={20} fill={CONCRETE} stroke={C.ink} strokeWidth={9} />
            <path d={crack} fill="none" stroke={C.ink} strokeWidth={28 * (1 - heal) + 2} strokeLinecap="round" strokeLinejoin="round" />
            <path d={crack} fill="none" stroke={LIME} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={600} strokeDashoffset={600 * (1 - heal)} />
            {Array.from({ length: 8 }).map((_, i) => {
              const tt = frame * 0.1 + i;
              const bx = 380 + Math.cos(tt) * 28 + ((i * 37) % 80) - 40;
              const by = 760 + i * 60 + Math.sin(tt * 1.3) * 10;
              return (
                <g key={i} transform={`translate(${bx} ${by}) rotate(${Math.sin(tt) * 30})`}>
                  <rect x={-22} y={-10} width={44} height={20} rx={10} fill={C.green} stroke={C.ink} strokeWidth={4} />
                  <circle cx={8} cy={-2} r={3} fill={C.ink} />
                </g>
              );
            })}
            {/* lupa */}
            <circle cx={790} cy={930} r={130} fill="rgba(255,255,255,0.25)" stroke={C.ink} strokeWidth={14} />
            <line x1={880} y1={1025} x2={980} y2={1130} stroke={C.ink} strokeWidth={26} strokeLinecap="round" />
            <g transform="translate(790 930) scale(2.2)">
              <rect x={-22} y={-10} width={44} height={20} rx={10} fill={C.green} stroke={C.ink} strokeWidth={3} />
              <circle cx={8} cy={-2} r={3} fill={C.ink} />
            </g>
          </Panel>
        ) : (
          <Panel id="fu3" bg="#bfe3ff">
            <rect x={40} y={1250} width={1000} height={140} fill="#8a6a4a" />
            <line x1={40} y1={1250} x2={1040} y2={1250} stroke={C.ink} strokeWidth={7} />
            {/* capas impresas (casa) */}
            {Array.from({ length: layers }).map((_, i) => {
              const y = 1220 - i * 30;
              const isWindow = i >= 4 && i <= 8;
              return (
                <g key={i}>
                  {isWindow ? (
                    <>
                      <rect x={270} y={y} width={190} height={30} rx={14} fill={CONCRETE} stroke={C.ink} strokeWidth={4} />
                      <rect x={620} y={y} width={190} height={30} rx={14} fill={CONCRETE} stroke={C.ink} strokeWidth={4} />
                    </>
                  ) : (
                    <rect x={270} y={y} width={540} height={30} rx={14} fill={CONCRETE} stroke={C.ink} strokeWidth={4} />
                  )}
                </g>
              );
            })}
            {/* impresora 3D */}
            <rect x={200} y={640} width={30} height={610} fill="#3a3f6b" stroke={C.ink} strokeWidth={5} />
            <rect x={850} y={640} width={30} height={610} fill="#3a3f6b" stroke={C.ink} strokeWidth={5} />
            <rect x={190} y={printY - 150} width={700} height={36} fill={C.yellow} stroke={C.ink} strokeWidth={6} />
            <g transform={`translate(${nozzleX} ${printY - 114})`}>
              <rect x={-34} y={0} width={68} height={70} fill={C.red} stroke={C.ink} strokeWidth={6} />
              <path d="M-16,70 L16,70 L6,100 L-6,100 Z" fill={C.ink} />
            </g>
          </Panel>
        )}
        {phase === 0 ? <StatSticker value={8} prefix="~" suffix="%" label="DEL CO2 DEL PLANETA" x={330} y={720} at={cue(8, "genera") - 4} size={150} bg={C.red} color="white" rotate={-4} /> : null}
        {phase === 1 ? <Tag text="CONCRETO CON BACTERIAS" x={540} y={1320} delay={cPor + 6} size={54} bg="#1f9d55" /> : null}
        {phase === 1 ? <Tag text="¡SE AUTORREPARA!" x={790} y={1150} delay={cBac + 20} size={44} bg={C.yellow} color={C.ink} /> : null}
        {phase === 2 ? <Tag text="CASAS IMPRESAS EN 3D" x={540} y={1320} delay={c3d + 4} size={58} bg={C.red} /> : null}
      </AbsoluteFill>
      <YearTicker keys={[{ at: 0, year: "HOY" }, { at: cPor, year: "FUTURO" }]} />
      {phase === 0 ? <PopTitle text={"EL *PROBLEMA"} delay={4} size={140} top={230} exitAt={cPor - 6} /> : null}
      {phase > 0 ? <PopTitle text={"EL ^FUTURO"} delay={cPor} size={140} top={230} /> : null}
      <Flash at={cPor} />
      <Flash at={c3d} />
      <Sfx name="pop" at={4} />
      <Sfx name="boom" at={cue(8, "genera") - 4} volume={0.3} />
      <Sfx name="whoosh" at={cPor - 2} />
      <Sfx name="pop" at={cPor + 6} />
      <Sfx name="pop" at={cBac + 20} />
      <Sfx name="whoosh" at={c3d - 2} />
      <Sfx name="pop" at={c3d + 4} />
    </AbsoluteFill>
  );
};
