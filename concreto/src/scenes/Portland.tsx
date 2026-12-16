import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { Sfx, ip, punchScale } from "../components/Fx";
import { PopTitle, Tag } from "../components/PopTitle";
import { YearTicker } from "../components/YearTicker";
import { C, TITLE_FONT, shake } from "../theme";
import { cue } from "../timeline";
import { CONCRETE, Kiln, Rock } from "./Art";
import { Panel } from "./Panel";

/** ESCENA 6 – 1824: Joseph Aspdin y el cemento Portland */
export const Portland: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cHor = cue(5, "horneó") - 4;
  const cArc = cue(5, "arcilla");
  const cPat = cue(5, "patentó") - 4;
  const heat = ip(frame, [cHor, cHor + 30], [0.2, 1]);
  const inA = ip(frame, [cHor, cHor + 16], [0, 1]);
  const inB = ip(frame, [cArc, cArc + 16], [0, 1]);
  const bag = spring({ frame: frame - (cPat - 14), fps, config: { damping: 8, stiffness: 200 } });
  const stamp = spring({ frame: frame - (cPat + 10), fps, config: { damping: 10, stiffness: 300, mass: 0.6 } });
  const sh = shake(frame, ip(frame - cPat - 10, [0, 2, 12], [0, 14, 0]));
  const therm = ip(frame, [cHor, cPat], [0.1, 1]);

  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) scale(${punchScale(frame, [4, cHor, cPat], 0.05)})` }}>
        <Panel id="po" bg="#9fb4ff">
          <rect x={40} y={1260} width={1000} height={130} fill="#7a6a5a" />
          <line x1={40} y1={1260} x2={1040} y2={1260} stroke={C.ink} strokeWidth={7} />
          <Kiln x={470} base={1260} frame={frame} heat={heat} />
          {/* caliza y arcilla entrando */}
          <g opacity={1 - ip(inA, [0.85, 1], [0, 1])}>
            <Rock x={130 + inA * 250} y={1180 - Math.sin(inA * Math.PI) * 160} r={46} color="#c9cbe0" seed={2} />
          </g>
          <g opacity={1 - ip(inB, [0.85, 1], [0, 1])}>
            <Rock x={130 + inB * 250} y={1180 - Math.sin(inB * Math.PI) * 160} r={42} color="#c47a4f" seed={5} />
          </g>
          {/* termómetro */}
          <g transform="translate(880 760)">
            <rect x={-22} y={0} width={44} height={330} rx={22} fill="white" stroke={C.ink} strokeWidth={6} />
            <rect x={-12} y={10 + 300 * (1 - therm)} width={24} height={300 * therm} rx={12} fill={C.red} />
            <circle cx={0} cy={350} r={40} fill={C.red} stroke={C.ink} strokeWidth={6} />
          </g>
          {/* costal de cemento */}
          <g transform={`translate(700 ${1260 - (1 - bag) * 600})`} opacity={bag > 0.01 ? 1 : 0}>
            <path d="M-90,0 L-100,-200 Q0,-230 100,-200 L90,0 Z" fill={CONCRETE} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
            <text x={0} y={-120} textAnchor="middle" fontFamily={TITLE_FONT} fontSize={40} fill={C.ink}>CEMENTO</text>
            <text x={0} y={-75} textAnchor="middle" fontFamily={TITLE_FONT} fontSize={40} fill={C.red}>PORTLAND</text>
          </g>
        </Panel>
        <Tag text="JOSEPH ASPDIN · ALBAÑIL" x={420} y={630} delay={10} size={46} bg={C.white} color={C.ink} rotate={-3} />
        <Tag text="CALIZA" x={180} y={1000} delay={cHor} exitAt={cHor + 14} size={40} bg={C.white} color={C.ink} />
        <Tag text="ARCILLA" x={180} y={1000} delay={cArc} exitAt={cArc + 14} size={40} bg="#c47a4f" />
        {frame >= cPat + 10 ? (
          <div
            style={{
              position: "absolute",
              left: 640,
              top: 1080,
              width: 360,
              textAlign: "center",
              border: `10px solid ${C.red}`,
              borderRadius: 20,
              background: "rgba(255,255,255,0.9)",
              color: C.red,
              fontFamily: TITLE_FONT,
              lineHeight: 1.05,
              transform: `scale(${2.4 - 1.4 * stamp}) rotate(-10deg)`,
              opacity: Math.min(1, stamp * 2),
              padding: "6px 0",
            }}
          >
            <div style={{ fontSize: 50 }}>PATENTE</div>
            <div style={{ fontSize: 120 }}>1824</div>
          </div>
        ) : null}
      </AbsoluteFill>
      <YearTicker keys={[{ at: 0, year: 1700 }, { at: 2, year: 1824 }]} />
      <PopTitle text={"NACE EL CEMENTO\n^PORTLAND"} delay={4} size={118} top={215} />
      <Sfx name="whoosh" at={2} />
      <Sfx name="pop" at={4} />
      <Sfx name="pop" at={10} />
      <Sfx name="whoosh" at={cHor} volume={0.2} />
      <Sfx name="whoosh" at={cArc} volume={0.2} />
      <Sfx name="boom" at={cPat - 6} volume={0.25} />
      <Sfx name="boom" at={cPat + 10} volume={0.35} />
      <Sfx name="pop" at={cPat + 10} />
    </AbsoluteFill>
  );
};
