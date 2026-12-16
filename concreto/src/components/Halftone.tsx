import { C } from "../theme";

/** Patrón SVG de puntos para sombras tipo cómic. Usar dentro de <defs>. */
export const HalftonePattern: React.FC<{
  id: string;
  color?: string;
  size?: number;
  r?: number;
}> = ({ id, color = C.ink, size = 13, r = 3.6 }) => (
  <pattern
    id={id}
    width={size}
    height={size}
    patternUnits="userSpaceOnUse"
    patternTransform="rotate(45)"
  >
    <circle cx={size / 2} cy={size / 2} r={r} fill={color} />
  </pattern>
);

/** Marco de viñeta de cómic con sombra de puntos */
export const PanelFrame: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  dotsId: string;
}> = ({ x, y, w, h, dotsId }) => (
  <rect
    x={x + 18}
    y={y + 18}
    width={w}
    height={h}
    rx={28}
    fill={`url(#${dotsId})`}
  />
);
