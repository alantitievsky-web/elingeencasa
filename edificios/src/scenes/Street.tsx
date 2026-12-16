import { Building } from "../components/Building";
import { HalftonePattern } from "../components/Halftone";
import { C } from "../theme";

export const GROUND = 1300;

/** Calle con tres edificios; el de en medio (10 pisos) puede colapsar. */
export const Street: React.FC<{
  id: string;
  frame: number;
  collapse: number; // 0..1
  cracks: number;
  shakeAmt: number;
  dust: number; // 0..1
}> = ({ id, frame, collapse: c, cracks, shakeAmt, dust }) => {
  const sway = (k: number) => Math.sin(frame * 1.1 + k) * shakeAmt;
  const midH = 560;
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute" }}>
      <defs>
        <HalftonePattern id={`${id}-dots`} />
        <HalftonePattern id={`${id}-dust`} color="rgba(120,95,60,0.45)" size={14} r={4} />
      </defs>
      {/* banqueta y calle */}
      <rect x={-20} y={GROUND} width={1120} height={40} fill="#c9cbe0" stroke={C.ink} strokeWidth={6} />
      <rect x={-20} y={GROUND + 40} width={1120} height={170} fill="#2a2f5a" stroke={C.ink} strokeWidth={6} />
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x={i * 150 + 20} y={GROUND + 118} width={80} height={14} rx={7} fill={C.yellow} />
      ))}
      <Building x={225} y={GROUND} w={200} h={270} dotsId={`${id}-dots`} color="#d6dcff" sway={sway(0) * 0.3} />
      <Building x={850} y={GROUND} w={190} h={690} dotsId={`${id}-dots`} color="#ffe9b0" sway={sway(2) * 0.4} antenna />
      {/* edificio de 10 pisos */}
      <g transform={`translate(540 ${GROUND}) rotate(${c * 7}) scale(1 ${1 - 0.82 * c}) translate(-540 ${-GROUND})`}>
        <Building x={540} y={GROUND} w={230} h={midH} dotsId={`${id}-dots`} color="#ffd0c9" sway={sway(1) * (1 - c)} cracks={cracks} />
      </g>
      {/* escombros */}
      {c > 0 ? (
        <g transform={`translate(540 ${GROUND}) scale(${0.4 + 0.6 * c} ${c})`}>
          <path
            d="M-190,0 L-160,-50 L-120,-40 L-90,-95 L-40,-70 L0,-120 L50,-80 L90,-105 L130,-45 L170,-55 L200,0 Z"
            fill="#c49a8f"
            stroke={C.ink}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          <path d="M-90,-30 L-60,-60 M10,-40 L40,-75 M100,-20 L120,-50" stroke={C.ink} strokeWidth={5} />
        </g>
      ) : null}
      {/* polvo */}
      {dust > 0
        ? [
            [-200, -60, 110], [-110, -150, 130], [0, -200, 150], [120, -140, 125], [210, -50, 105], [-40, -60, 120], [80, -40, 110],
          ].map(([dx, dy, r], i) => (
            <g key={i} opacity={Math.min(1, dust * 2) * (1 - Math.max(0, dust - 0.6) / 0.4)}>
              <circle cx={540 + dx * (0.6 + dust)} cy={GROUND + dy * (0.5 + dust * 0.8)} r={r * (0.5 + dust * 0.7)} fill={C.dust} stroke={C.ink} strokeWidth={5} />
              <circle cx={540 + dx * (0.6 + dust)} cy={GROUND + dy * (0.5 + dust * 0.8)} r={r * (0.5 + dust * 0.7)} fill={`url(#${id}-dust)`} />
            </g>
          ))
        : null}
    </svg>
  );
};
