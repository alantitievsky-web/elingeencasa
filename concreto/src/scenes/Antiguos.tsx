import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { Flash, Sfx, ip, punchScale } from "../components/Fx";
import { PopTitle, Tag } from "../components/PopTitle";
import { YearTicker } from "../components/YearTicker";
import { C } from "../theme";
import { cue } from "../timeline";
import { LIME } from "./Art";
import { Panel } from "./Panel";

/** ESCENA 3 – EGIPTO Y MÉXICO: pirámides y estuco de cal */
export const Antiguos: React.FC = () => {
  const frame = useCurrentFrame();
  const cMex = cue(2, "y en México") - 2;
  const cEst = cue(2, "con estuco");
  const phaseB = frame >= cMex;
  const t = frame - cMex;
  const stucco = ip(frame, [cEst - 20, cEst + 20], [0, 1]);
  const rise = ip(frame, [0, 14], [200, 0]);
  const riseB = ip(t, [0, 14], [200, 0]);
  const tiers = [
    { w: 700, h: 110 },
    { w: 560, h: 100 },
    { w: 430, h: 90 },
    { w: 310, h: 80 },
    { w: 200, h: 70 },
  ];
  let yAcc = 1250;
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ transform: `scale(${punchScale(frame, [4, cMex], 0.05)})` }}>
        {!phaseB ? (
          <Panel id="a1" bg="#ffb36b">
            <circle cx={820} cy={720} r={80} fill={C.yellow} stroke={C.ink} strokeWidth={7} />
            <path d="M40,1200 Q300,1150 560,1200 T1040,1190 L1040,1390 L40,1390 Z" fill="#f2c46d" stroke={C.ink} strokeWidth={7} />
            <g transform={`translate(0 ${rise})`}>
              <path d="M200,1210 L520,760 L840,1210 Z" transform="translate(16 16)" fill="url(#a1-dots)" />
              <path d="M200,1210 L520,760 L840,1210 Z" fill="#e8c27a" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
              <path d="M520,760 L840,1210 L620,1210 Z" fill="rgba(10,15,61,0.15)" />
              {Array.from({ length: 7 }).map((_, i) => {
                const y = 820 + i * 60;
                const half = ((y - 760) / 450) * 320;
                return <line key={i} x1={520 - half} y1={y} x2={520 + half} y2={y} stroke="rgba(10,15,61,0.35)" strokeWidth={5} />;
              })}
            </g>
          </Panel>
        ) : (
          <Panel id="a2" bg="#7fd6a0">
            <circle cx={180} cy={700} r={60} fill={C.yellow} stroke={C.ink} strokeWidth={7} />
            <rect x={40} y={1250} width={1000} height={140} fill="#5f8f4e" />
            <line x1={40} y1={1250} x2={1040} y2={1250} stroke={C.ink} strokeWidth={7} />
            <g transform={`translate(0 ${riseB})`}>
              {tiers.map((tr, i) => {
                const y = yAcc - tr.h;
                yAcc = y;
                const x = 540 - tr.w / 2;
                return (
                  <g key={i}>
                    <rect x={x + 14} y={y + 14} width={tr.w} height={tr.h} fill="url(#a2-dots)" />
                    <path d={`M${x},${y + tr.h} L${x + 18},${y} L${x + tr.w - 18},${y} L${x + tr.w},${y + tr.h} Z`} fill="#b08a6a" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
                    {/* estuco de cal que cubre */}
                    <path
                      d={`M${x},${y + tr.h} L${x + 18},${y} L${x + tr.w - 18},${y} L${x + tr.w},${y + tr.h} Z`}
                      fill={LIME}
                      stroke={C.ink}
                      strokeWidth={7}
                      strokeLinejoin="round"
                      opacity={ip(stucco, [i * 0.15, i * 0.15 + 0.25], [0, 1])}
                    />
                    <rect x={x + 18} y={y + tr.h - 16} width={tr.w - 36} height={10} fill={C.red} opacity={ip(stucco, [i * 0.15 + 0.2, i * 0.15 + 0.35], [0, 0.9])} />
                  </g>
                );
              })}
              <rect x={505} y={yAcc} width={70} height={1250 - yAcc} fill="rgba(10,15,61,0.25)" />
            </g>
          </Panel>
        )}
        {!phaseB ? <Tag text="EGIPTO" x={300} y={650} delay={6} size={60} bg={C.white} color={C.ink} rotate={-4} /> : null}
        {!phaseB ? <Tag text="MORTERO DE CAL Y YESO" x={540} y={1330} delay={14} size={44} bg={C.ink} color={C.white} /> : null}
        {phaseB ? <Tag text="TEOTIHUACAN · MAYAS" x={600} y={650} delay={cMex + 4} size={52} bg={C.white} color={C.ink} rotate={3} /> : null}
        {phaseB ? <Tag text="ESTUCO DE CAL" x={540} y={1330} delay={cEst} size={54} bg={C.red} /> : null}
      </AbsoluteFill>
      <YearTicker keys={[{ at: 0, year: -7000 }, { at: 2, year: -2500 }, { at: cMex, year: 200 }]} />
      <PopTitle text={"^EGIPTO Y *MÉXICO"} delay={4} size={120} top={235} />
      <Flash at={cMex} />
      <Sfx name="whoosh" at={2} />
      <Sfx name="pop" at={4} />
      <Sfx name="pop" at={6} />
      <Sfx name="whoosh" at={cMex - 2} />
      <Sfx name="pop" at={cMex + 4} />
      <Sfx name="pop" at={cEst} />
    </AbsoluteFill>
  );
};
