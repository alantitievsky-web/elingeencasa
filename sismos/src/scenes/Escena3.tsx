import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { PopTitle, Tag } from "../components/PopTitle";
import { C, TITLE_FONT, shake } from "../theme";
import { CrossSection } from "./CrossSection";

/** Ícono de dedo con uña */
const Finger: React.FC<{ frame: number }> = ({ frame }) => {
  const grow = (frame % 60) / 60;
  return (
    <svg width={120} height={150} viewBox="0 0 120 150">
      <rect x={30} y={30} width={60} height={130} rx={30} fill="#ffc9a3" stroke={C.ink} strokeWidth={6} />
      <rect x={40} y={34 - grow * 10} width={40} height={50 + grow * 10} rx={16} fill="#fff1e6" stroke={C.ink} strokeWidth={5} />
      <line x1={46} y1={34 - grow * 10} x2={74} y2={34 - grow * 10} stroke={C.red} strokeWidth={4} />
    </svg>
  );
};

/** ESCENA 3 (12–20 s): placas atoradas y medidor de tensión subiendo */
export const Escena3: React.FC = () => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [70, 238], [0.04, 0.95], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });
  const lock = interpolate(frame, [80, 92], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // se mueve despacio y luego se "atora"
  const conveyor = frame < 85 ? frame * 1.4 : 85 * 1.4 + Math.sin(frame * 0.9) * 1.5 * t;
  const sh = shake(frame, t * t * 5);
  const years = Math.min(80, Math.floor(interpolate(frame, [80, 238], [0, 9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })) * 10);
  const fillW = 860 * t;

  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)` }}>
        <CrossSection id="e3" tension={t} conveyor={conveyor} lock={lock} frame={frame} />
        {/* insignia uñas */}
        <div
          style={{
            position: "absolute",
            left: 70,
            top: 520,
            display: "flex",
            alignItems: "center",
            gap: 6,
            transform: `scale(${interpolate(frame, [10, 18, 80, 86], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`,
            transformOrigin: "left center",
          }}
        >
          <Finger frame={frame} />
          <div
            style={{
              fontFamily: TITLE_FONT,
              fontSize: 56,
              color: C.ink,
              background: C.white,
              border: `6px solid ${C.ink}`,
              borderRadius: 20,
              padding: "6px 22px",
              boxShadow: `8px 8px 0 ${C.ink}`,
              lineHeight: 1.05,
            }}
          >
            UNOS CM AL AÑO
            <div style={{ fontSize: 34, color: C.red }}>COMO TUS UÑAS</div>
          </div>
        </div>
        <Tag text="¡ATORADAS!" x={760} y={560} delay={88} size={58} bg={C.red} rotate={4} />
        {/* medidor de tensión */}
        <div style={{ position: "absolute", left: 70, top: 1330, width: 940 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: TITLE_FONT,
              fontSize: 44,
              color: C.white,
              WebkitTextStroke: `5px ${C.ink}`,
              paintOrder: "stroke fill",
              marginBottom: 6,
            }}
          >
            <span>MEDIDOR DE TENSIÓN</span>
            <span style={{ color: C.yellow }}>{years > 0 ? `+${years} AÑOS` : ""}</span>
          </div>
          <div
            style={{
              position: "relative",
              height: 70,
              borderRadius: 35,
              background: C.ink,
              border: `6px solid ${C.ink}`,
              boxShadow: `8px 8px 0 rgba(10,15,61,0.7)`,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                bottom: 0,
                width: 30 + fillW,
                borderRadius: 30,
                background: `linear-gradient(90deg, ${C.green} 0px, ${C.yellow} 430px, ${C.red} 860px)`,
                backgroundSize: "928px 100%",
              }}
            />
            {/* rayas */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage:
                  "repeating-linear-gradient(-45deg, rgba(255,255,255,0.25) 0 14px, transparent 14px 28px)",
                backgroundPosition: `${frame * 2}px 0`,
              }}
            />
          </div>
        </div>
      </AbsoluteFill>
      <PopTitle text={"TENSIÓN\n*ACUMULADA"} delay={6} size={140} top={110} />
    </AbsoluteFill>
  );
};
