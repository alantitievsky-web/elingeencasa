import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C } from "../theme";

/** Fondo azul marino con textura halftone tipo cómic */
export const Background: React.FC<{ burst?: boolean }> = ({ burst }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: C.navy, overflow: "hidden" }}>
      {burst ? <Sunburst /> : null}
      {/* luz central */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 42%, rgba(90,120,255,0.45) 0%, rgba(26,42,140,0) 60%)",
        }}
      />
      {/* puntos finos uniformes */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(255,255,255,0.09) 2.6px, transparent 3.2px)",
          backgroundSize: "26px 26px",
          backgroundPosition: `${frame * 0.4}px ${frame * 0.8}px`,
        }}
      />
      {/* halftone oscuro en los bordes (degradado de puntos) */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(6,10,55,0.75) 8px, transparent 8.6px)",
          backgroundSize: "28px 28px",
          backgroundPosition: "14px 14px",
          WebkitMaskImage:
            "radial-gradient(ellipse 75% 65% at 50% 45%, transparent 55%, rgba(0,0,0,0.6) 80%, black 100%)",
          maskImage:
            "radial-gradient(ellipse 75% 65% at 50% 45%, transparent 55%, rgba(0,0,0,0.6) 80%, black 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

/** Rayos de cómic giratorios */
export const Sunburst: React.FC<{ color?: string }> = ({
  color = "rgba(255,255,255,0.07)",
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        width: 2400,
        height: 2400,
        left: -660,
        top: -260,
        background: `repeating-conic-gradient(from ${frame * 0.6}deg at 50% 50%, ${color} 0deg 9deg, transparent 9deg 18deg)`,
      }}
    />
  );
};
