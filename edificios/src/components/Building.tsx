import { C } from "../theme";

type Props = {
  x: number; // centro de la base
  y: number; // base
  w: number;
  h: number;
  dotsId: string;
  color?: string;
  windowColor?: string;
  sway?: number; // grados de inclinación (skew)
  bob?: number; // desplazamiento vertical
  cracks?: number; // 0..1
  antenna?: boolean;
};

/** Edificio vectorial estilo cómic */
export const Building: React.FC<Props> = ({
  x,
  y,
  w,
  h,
  dotsId,
  color = C.building,
  windowColor = "#8fa6ff",
  sway = 0,
  bob = 0,
  cracks = 0,
  antenna = false,
}) => {
  const cols = Math.max(2, Math.round(w / 62));
  const rows = Math.max(2, Math.round((h - 40) / 62));
  const padX = w * 0.14;
  const padY = 34;
  const cellW = (w - padX * 2) / cols;
  const cellH = (h - padY - 50) / rows;
  const windows = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      windows.push(
        <rect
          key={`${r}-${c}`}
          x={-w / 2 + padX + c * cellW + cellW * 0.16}
          y={-h + padY + r * cellH + cellH * 0.14}
          width={cellW * 0.68}
          height={cellH * 0.66}
          rx={4}
          fill={windowColor}
          stroke={C.ink}
          strokeWidth={3}
        />,
      );
    }
  }
  const crackLen = 400;
  return (
    <g transform={`translate(${x},${y + bob}) skewX(${sway})`}>
      {/* sombra de puntos */}
      <rect x={-w / 2 + 16} y={-h + 14} width={w} height={h} fill={`url(#${dotsId})`} />
      {antenna ? (
        <g>
          <line x1={0} y1={-h - 14} x2={0} y2={-h - 70} stroke={C.ink} strokeWidth={6} />
          <circle cx={0} cy={-h - 74} r={9} fill={C.red} stroke={C.ink} strokeWidth={4} />
        </g>
      ) : null}
      <rect
        x={-w / 2 - 8}
        y={-h - 16}
        width={w + 16}
        height={22}
        rx={4}
        fill={C.ink}
      />
      <rect
        x={-w / 2}
        y={-h}
        width={w}
        height={h}
        fill={color}
        stroke={C.ink}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      {/* lado sombreado */}
      <rect x={w / 2 - w * 0.16} y={-h + 3} width={w * 0.16 - 3} height={h - 6} fill="rgba(10,15,61,0.18)" />
      {windows}
      {/* puerta */}
      <rect x={-w * 0.12} y={-42} width={w * 0.24} height={42} fill={C.ink} rx={4} />
      {cracks > 0 ? (
        <g
          fill="none"
          stroke={C.ink}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={crackLen}
          strokeDashoffset={crackLen * (1 - cracks)}
        >
          <polyline points={`${-w / 2},${-h * 0.62} ${-w * 0.3},${-h * 0.56} ${-w * 0.36},${-h * 0.48} ${-w * 0.14},${-h * 0.4} ${-w * 0.2},${-h * 0.3}`} />
          <polyline points={`${w / 2},${-h * 0.35} ${w * 0.3},${-h * 0.3} ${w * 0.34},${-h * 0.22} ${w * 0.12},${-h * 0.16}`} />
        </g>
      ) : null}
    </g>
  );
};
