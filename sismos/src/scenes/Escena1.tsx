import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { Building } from "../components/Building";
import { HalftonePattern } from "../components/Halftone";
import { PopTitle, Tag } from "../components/PopTitle";
import { CDMX, EPICENTRO_1985, MEXICO, makeProjection, toPath } from "../mexico";
import { C, shake } from "../theme";

const proj = makeProjection(-118, 33.2, 34, 5, 440);

/** ESCENA 1 (0–4 s): edificio temblando con el mapa de México de fondo */
export const Escena1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mapIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const [ex, ey] = proj(EPICENTRO_1985);
  const [cx, cy] = proj(CDMX);
  const line = interpolate(frame, [12, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const quake = interpolate(frame, [0, 6, 120], [0.4, 1, 0.8]);
  const sway = Math.sin(frame * 0.95) * 6 * quake;
  const sh = shake(frame, 7 * quake);

  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${sh.x * 0.5}px, ${sh.y * 0.5}px)` }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          <defs>
            <HalftonePattern id="dots-e1" />
            <HalftonePattern id="dots-e1-map" size={11} r={2.6} color="rgba(10,15,61,0.8)" />
          </defs>
          {/* mapa */}
          <g
            transform={`translate(540 800) scale(${0.85 + mapIn * 0.15}) translate(-540 -800)`}
            opacity={mapIn * 0.95}
          >
            <path d={toPath(MEXICO, proj)} transform="translate(16 16)" fill="url(#dots-e1-map)" />
            <path
              d={toPath(MEXICO, proj)}
              fill={C.navyLight}
              stroke="#8ea0ff"
              strokeWidth={5}
              strokeLinejoin="round"
            />
            {/* línea de distancia */}
            <line
              x1={ex}
              y1={ey}
              x2={ex + (cx - ex) * line}
              y2={ey + (cy - ey) * line}
              stroke={C.yellow}
              strokeWidth={6}
              strokeDasharray="14 10"
              strokeLinecap="round"
            />
            {/* epicentro */}
            {[0, 1, 2].map((i) => {
              const t = ((frame + i * 12) % 36) / 36;
              return (
                <circle key={i} cx={ex} cy={ey} r={10 + t * 70} fill="none" stroke={C.red} strokeWidth={6} opacity={1 - t} />
              );
            })}
            <circle cx={ex} cy={ey} r={14} fill={C.red} stroke={C.ink} strokeWidth={5} />
            {/* CDMX */}
            <circle cx={cx} cy={cy} r={16} fill={C.yellow} stroke={C.ink} strokeWidth={5} />
          </g>
          <Building
            x={270}
            y={1450}
            w={230}
            h={400}
            dotsId="dots-e1"
            sway={sway}
            cracks={interpolate(frame, [20, 70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
            antenna
          />
          {/* líneas de movimiento */}
          {[-1, 1].map((side) => (
            <g key={side} stroke={C.white} strokeWidth={7} strokeLinecap="round" opacity={0.85}>
              {[0, 1, 2].map((i) => {
                const off = Math.sin(frame * 0.95 + i) * 8;
                const x0 = 270 + side * (150 + i * 14) + off;
                return <line key={i} x1={x0} y1={1130 + i * 60} x2={x0 + side * 34} y2={1130 + i * 60} />;
              })}
            </g>
          ))}
        </svg>
        <Tag text="CDMX" x={cx + 80} y={cy - 40} delay={8} bg={C.yellow} color={C.ink} size={40} />
        <Tag text="EPICENTRO" x={ex + 70} y={ey + 80} delay={4} size={36} rotate={3} />
        <Tag
          text={`${Math.round(interpolate(line, [0, 1], [0, 400]))} KM`}
          x={(ex + cx) / 2 + 10}
          y={(ey + cy) / 2 - 70}
          delay={14}
          bg={C.white}
          color={C.ink}
          size={40}
          rotate={-6}
        />
        <Tag text="1985" x={760} y={1320} delay={2} bg={C.yellow} color={C.ink} size={130} rotate={-6} />
      </AbsoluteFill>
      <PopTitle text={"¿CÓMO ES\n^POSIBLE?"} delay={6} size={150} top={120} />
    </AbsoluteFill>
  );
};
