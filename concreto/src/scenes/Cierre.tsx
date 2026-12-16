import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { HalftonePattern } from "../components/Halftone";
import { Sfx, StatSticker, ip } from "../components/Fx";
import { PopTitle, Tag } from "../components/PopTitle";
import { YearTicker } from "../components/YearTicker";
import { C, TITLE_FONT } from "../theme";
import { cue } from "../timeline";
import { CONCRETE } from "./Art";

/** CIERRE: tu casa = receta de 9,000 años + CTA */
export const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cSig = cue(9, "Síguenos") - 4;
  const house = spring({ frame: frame - 2, fps, config: { damping: 10, stiffness: 160 } });
  const pulse = 1 + Math.abs(Math.sin(frame * 0.25)) * 0.08;
  return (
    <AbsoluteFill>
      <Background burst />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <HalftonePattern id="ci-dots" />
        </defs>
        <g transform={`translate(540 1300) scale(${house}) translate(-540 -1300)`}>
          <rect x={60} y={1290} width={960} height={26} rx={13} fill={C.ink} />
          <rect x={300} y={900} width={480} height={400} transform="translate(18 18)" fill="url(#ci-dots)" />
          <rect x={300} y={900} width={480} height={400} fill={CONCRETE} stroke={C.ink} strokeWidth={9} />
          <path d="M260,910 L540,690 L820,910 Z" fill={C.red} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
          <rect x={490} y={1140} width={100} height={160} fill={C.ink} />
          <rect x={350} y={980} width={100} height={90} fill="#bfe3ff" stroke={C.ink} strokeWidth={6} />
          <rect x={630} y={980} width={100} height={90} fill="#bfe3ff" stroke={C.ink} strokeWidth={6} />
        </g>
      </svg>
      <StatSticker value={9000} suffix=" AÑOS" label="DE RECETA" x={540} y={620} at={10} size={110} rotate={-4} />
      {frame >= cSig ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1350, display: "flex", justifyContent: "center", transform: `scale(${pulse})` }}>
          <Tag text="¡SÍGUENOS!" x={540} y={40} delay={cSig} size={84} bg={C.red} rotate={-3} />
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 640, top: 700 + Math.sin(frame * 0.25) * 12, fontFamily: TITLE_FONT, fontSize: 220, color: C.yellow, WebkitTextStroke: `14px ${C.ink}`, paintOrder: "stroke fill", transform: `scale(${ip(frame, [14, 22], [0, 1])}) rotate(12deg)` }}>?</div>
      <YearTicker keys={[{ at: 0, year: 2025 }, { at: 4, year: -7000 }]} spin={30} />
      <PopTitle text={"TU CASA: UNA RECETA\nDE ^9,000 AÑOS"} delay={4} size={104} top={225} stagger={2} />
      <Sfx name="whoosh" at={4} />
      <Sfx name="pop" at={10} />
      <Sfx name="pop" at={cSig} />
    </AbsoluteFill>
  );
};
