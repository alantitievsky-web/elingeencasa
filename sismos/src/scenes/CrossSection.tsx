import { C } from "../theme";
import { HalftonePattern } from "../components/Halftone";

/** Corte lateral: placa de Cocos subduciendo bajo la Norteamericana. */
type Props = {
  id: string;
  tension: number; // 0..1 (deformación de la punta continental)
  conveyor: number; // desplazamiento de las marcas de la placa
  lock: number; // 0..1 visibilidad de la zona atorada
  frame: number;
  children?: React.ReactNode; // capas extra (ondas) dentro del recorte
  overlay?: React.ReactNode; // capas sobre todo (edificios)
};

export const PANEL = { x: 40, y: 500, w: 1000, h: 800 };
export const HYPO: [number, number] = [610, 815];

export const CrossSection: React.FC<Props> = ({ id, tension: t, conveyor, lock, frame, children, overlay }) => {
  const tipY = 750 + 46 * t;
  const nearY = 700 + 16 * t;
  const cont = `M530,${tipY} L600,${nearY} L680,698 L730,655 L780,690 L830,640 L870,672 L1040,672 L1040,1095 C700,880 600,815 530,800 Z`;
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute" }}>
      <defs>
        <HalftonePattern id={`${id}-dots`} />
        <HalftonePattern id={`${id}-mantle`} color="rgba(120,20,0,0.55)" size={14} r={4} />
        <HalftonePattern id={`${id}-light`} color="rgba(10,15,61,0.25)" size={12} r={3} />
        <clipPath id={`${id}-clip`}>
          <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} rx={28} />
        </clipPath>
      </defs>
      <rect x={PANEL.x + 18} y={PANEL.y + 18} width={PANEL.w} height={PANEL.h} rx={28} fill={`url(#${id}-dots)`} />
      <g clipPath={`url(#${id}-clip)`}>
        {/* cielo */}
        <rect x={40} y={500} width={1000} height={260} fill={C.sky} />
        {/* manto */}
        <rect x={40} y={760} width={1000} height={560} fill={C.mantle} />
        <rect x={40} y={760} width={1000} height={560} fill={`url(#${id}-mantle)`} />
        {/* agua del océano */}
        <rect x={40} y={700} width={500} height={110} fill={C.ocean} />
        <path
          d={`M40,700 ${Array.from({ length: 12 })
            .map((_, i) => `Q${62 + i * 42},${690 + Math.sin(frame * 0.2 + i) * 6} ${84 + i * 42},700`)
            .join(" ")}`}
          fill="none"
          stroke="#a8c0ff"
          strokeWidth={6}
        />
        {/* placa de Cocos (oceánica) */}
        <path d="M40,800 L480,800 C560,800 620,830 1040,1100 L1040,1190 C640,920 560,880 480,880 L40,880 Z" fill={C.cocos} stroke={C.ink} strokeWidth={7} />
        <path d="M40,800 L480,800 C560,800 620,830 1040,1100 L1040,1190 C640,920 560,880 480,880 L40,880 Z" fill={`url(#${id}-light)`} />
        <path
          d="M40,840 L480,840 C560,840 620,870 1040,1145"
          fill="none"
          stroke={C.ink}
          strokeWidth={8}
          strokeDasharray="46 34"
          strokeDashoffset={-conveyor}
          strokeLinecap="round"
          opacity={0.55}
        />
        {/* placa Norteamericana (continental) */}
        <path d={cont} transform="translate(12 12)" fill={`url(#${id}-dots)`} />
        <path d={cont} fill={C.land} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        {/* líneas de esfuerzo */}
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M${590 + i * 50},${770 - i * 6} Q${640 + i * 60},${810 + i * 30} ${700 + i * 70},${870 + i * 34}`}
            fill="none"
            stroke={C.red}
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray="16 12"
            opacity={Math.max(0, t - i * 0.25) * 1.2}
          />
        ))}
        {/* zona atorada */}
        {lock > 0 ? (
          <g opacity={lock}>
            <polyline
              points={Array.from({ length: 9 })
                .map((_, i) => {
                  const x = 545 + i * 18;
                  const y = 802 + i * 6.5 + (i % 2 === 0 ? -10 : 10);
                  return `${x},${y}`;
                })
                .join(" ")}
              fill="none"
              stroke={C.yellow}
              strokeWidth={8}
              strokeLinejoin="round"
            />
            {[0, 1].map((i) => {
              const s = 1 + Math.sin(frame * 0.6 + i * 2) * 0.25;
              return (
                <path
                  key={i}
                  transform={`translate(${580 + i * 70} ${790 + i * 26}) scale(${s})`}
                  d="M0,-22 L6,-6 L22,0 L6,6 L0,22 L-6,6 L-22,0 L-6,-6 Z"
                  fill={C.yellow}
                  stroke={C.ink}
                  strokeWidth={3}
                />
              );
            })}
          </g>
        ) : null}
        {children}
      </g>
      <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} rx={28} fill="none" stroke={C.ink} strokeWidth={10} />
      {overlay}
    </svg>
  );
};
