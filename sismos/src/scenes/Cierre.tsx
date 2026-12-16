import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { Building } from "../components/Building";
import { HalftonePattern } from "../components/Halftone";
import { PopTitle } from "../components/PopTitle";
import { C, TITLE_FONT } from "../theme";

/** CIERRE (45–48 s): edificio en pie con signo de interrogación */
export const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rise = spring({ frame, fps, config: { damping: 10, stiffness: 160 } });
  const q = spring({ frame: frame - 10, fps, config: { damping: 6, stiffness: 200, mass: 0.6 } });
  const bounce = Math.sin(frame * 0.25) * 16;
  const tilt = interpolate(frame, [0, 20], [0, 9], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill>
      <Background burst />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <HalftonePattern id="c-dots" />
        </defs>
        {/* suelo */}
        <rect x={60} y={1395} width={960} height={26} rx={13} fill={C.ink} />
        <g transform={`translate(0 ${(1 - rise) * 600})`}>
          <Building x={430} y={1400} w={300} h={560} dotsId="c-dots" antenna />
        </g>
        <g transform={`translate(800 1400) rotate(${tilt}) translate(-800 -1400)`} opacity={0.9}>
          <Building x={800} y={1400} w={190} h={330} dotsId="c-dots" color="#b7bde0" windowColor="#5c6aa8" cracks={interpolate(frame, [5, 30], [0, 1], { extrapolateRight: "clamp" })} />
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 520 + bounce,
          textAlign: "center",
          fontFamily: TITLE_FONT,
          fontSize: 330,
          lineHeight: 1,
          color: C.yellow,
          WebkitTextStroke: `20px ${C.ink}`,
          paintOrder: "stroke fill",
          textShadow: `16px 18px 0 ${C.ink}`,
          transform: `translateX(-110px) scale(${q}) rotate(${Math.sin(frame * 0.2) * 8}deg)`,
        }}
      >
        ?
      </div>
      <PopTitle text={"¿POR QUÉ UNOS\n^AGUANTAN Y\nOTROS *NO?"} delay={2} size={120} top={90} stagger={2} />
    </AbsoluteFill>
  );
};
