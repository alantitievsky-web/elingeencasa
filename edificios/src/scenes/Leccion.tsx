import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { Building } from "../components/Building";
import { CheckMark, CrossMark, Sfx, ip, punchScale } from "../components/Fx";
import { HalftonePattern } from "../components/Halftone";
import { PopTitle } from "../components/PopTitle";
import { C, TITLE_FONT, shake } from "../theme";
import { cue } from "../timeline";

const Person: React.FC<{ x: number; y: number; color: string; step: number }> = ({ x, y, color, step }) => (
  <g transform={`translate(${x} ${y + Math.abs(Math.sin(step)) * -6})`}>
    <rect x={-16} y={-66} width={32} height={50} rx={14} fill={color} stroke={C.ink} strokeWidth={4} />
    <circle cx={0} cy={-80} r={15} fill="#ffc9a3" stroke={C.ink} strokeWidth={4} />
    <line x1={-6} y1={-18} x2={-6 + Math.sin(step) * 10} y2={0} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
    <line x1={6} y1={-18} x2={6 - Math.sin(step) * 10} y2={0} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
  </g>
);

/** ESCENA 7 – LA LECCIÓN: reglamento 1987 y "se puede dañar, pero no caer" */
export const Leccion: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cBuen = cue(6, "Un buen") - 6;
  const LAND = 12;
  const STAMP = 30;
  const bookY = spring({ frame: frame - 1, fps, config: { damping: 11, stiffness: 180 } });
  const stamp = spring({ frame: frame - STAMP, fps, config: { damping: 10, stiffness: 300, mass: 0.6 } });
  const bookOut = ip(frame, [cBuen, cBuen + 10], [0, -1300]);
  const t = frame - cBuen;
  const quake = ip(t, [0, 10, 120], [0, 1, 0.5]);
  const sh = shake(frame, ip(frame - LAND, [0, 2, 16], [0, 22, 0]) + ip(frame - STAMP, [0, 2, 12], [0, 14, 0]) + (t > 0 ? quake * 4 : 0));
  const people = ["#ff9f6b", "#4cc9f0", C.yellow, "#c9a7ff", C.green];

  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) scale(${punchScale(frame, [LAND, STAMP, cBuen], 0.05)})` }}>
        {frame < cBuen + 12 ? (
          <AbsoluteFill style={{ transform: `translate(${bookOut}px, ${(1 - bookY) * -1200}px) rotate(-5deg)` }}>
            <div style={{ position: "absolute", left: 270, top: 620, width: 540, height: 680, borderRadius: 24, transform: "translate(18px,18px)", backgroundImage: `radial-gradient(circle, ${C.ink} 3.4px, transparent 4px)`, backgroundSize: "13px 13px" }} />
            <div
              style={{
                position: "absolute",
                left: 270,
                top: 620,
                width: 540,
                height: 680,
                borderRadius: 24,
                background: "#22307a",
                border: `10px solid ${C.ink}`,
                borderLeft: `46px solid #121a52`,
                fontFamily: TITLE_FONT,
                color: "white",
                textAlign: "center",
                paddingTop: 90,
                fontSize: 74,
                lineHeight: 1.1,
              }}
            >
              REGLAMENTO
              <div style={{ fontSize: 50, color: C.yellow }}>DE</div>
              CONSTRUCCIÓN
              <div style={{ fontSize: 40, marginTop: 30, opacity: 0.8 }}>CIUDAD DE MÉXICO</div>
            </div>
            {frame >= STAMP ? (
              <div
                style={{
                  position: "absolute",
                  left: 400,
                  top: 1050,
                  width: 320,
                  textAlign: "center",
                  border: `12px solid ${C.red}`,
                  outline: `5px solid ${C.red}`,
                  outlineOffset: 6,
                  borderRadius: 22,
                  background: "rgba(255,255,255,0.88)",
                  color: C.red,
                  fontFamily: TITLE_FONT,
                  fontSize: 140,
                  lineHeight: 1.1,
                  transform: `scale(${2.6 - 1.6 * stamp}) rotate(-12deg)`,
                  opacity: Math.min(1, stamp * 2),
                }}
              >
                1987
              </div>
            ) : null}
          </AbsoluteFill>
        ) : null}
        {t >= 0 ? (
          <>
            <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute" }}>
              <defs>
                <HalftonePattern id="lc-dots" />
              </defs>
              <rect x={-20} y={1300} width={1120} height={40} fill="#c9cbe0" stroke={C.ink} strokeWidth={6} />
              <g transform={`translate(0 ${(1 - spring({ frame: t, fps, config: { damping: 12 } })) * 700})`}>
                <Building x={560} y={1300} w={300} h={600} dotsId="lc-dots" color="#e9ecff" sway={Math.sin(frame * 0.55) * 4 * quake} cracks={ip(t, [20, 60], [0, 0.6])} antenna />
              </g>
              {people.map((col, i) => {
                const pt = t - 30 - i * 13;
                if (pt < 0) return null;
                return <Person key={i} x={560 + pt * 4.2} y={1300} color={col} step={pt * 0.5} />;
              })}
            </svg>
            <div
              style={{
                position: "absolute",
                left: 70,
                top: 650,
                transform: `scale(${spring({ frame: t - 40, fps, config: { damping: 9, stiffness: 220 } })}) rotate(-4deg)`,
                transformOrigin: "left top",
                background: C.white,
                border: `9px solid ${C.ink}`,
                borderRadius: 28,
                boxShadow: `12px 12px 0 ${C.ink}`,
                padding: "16px 26px",
                fontFamily: TITLE_FONT,
                fontSize: 64,
                color: C.ink,
                lineHeight: 1.25,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                DAÑADO <CheckMark size={70} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                COLAPSADO <CrossMark size={70} />
              </div>
            </div>
          </>
        ) : null}
      </AbsoluteFill>
      <PopTitle text={"SE PUEDE ^DAÑAR,\nPERO *NO CAER"} delay={cBuen - 2} size={118} top={250} />
      <Sfx name="whoosh" at={0} />
      <Sfx name="boom" at={LAND} volume={0.4} />
      <Sfx name="boom" at={STAMP} volume={0.35} />
      <Sfx name="pop" at={STAMP} />
      <Sfx name="whoosh" at={cBuen} />
      <Sfx name="pop" at={cBuen - 2} />
      <Sfx name="crack" at={cBuen + 20} volume={0.2} />
      <Sfx name="pop" at={cBuen + 40} />
    </AbsoluteFill>
  );
};
