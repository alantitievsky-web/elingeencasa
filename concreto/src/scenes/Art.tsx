import React from "react";
import { C, TITLE_FONT } from "../theme";

export const STONE = "#e8d9b5";
export const LIME = "#f4f1e8";
export const CONCRETE = "#a7adc4";
export const RUST = "#c0603a";

/** Panteón de Roma (pórtico + domo). (x, base) = centro de la base */
export const Pantheon: React.FC<{ x: number; base: number; s?: number; dotsId: string }> = ({ x, base, s = 1, dotsId }) => (
  <g transform={`translate(${x} ${base}) scale(${s})`}>
    <path d="M-200,-250 A200,180 0 0 1 200,-250 Z" transform="translate(14 14)" fill={`url(#${dotsId})`} />
    <path d="M-200,-250 A200,180 0 0 1 200,-250 Z" fill="#d8c79e" stroke={C.ink} strokeWidth={7} />
    <path d="M-150,-330 A170,120 0 0 1 60,-395" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={10} strokeLinecap="round" />
    <rect x={-215} y={-260} width={430} height={260} fill="#d8c79e" stroke={C.ink} strokeWidth={7} />
    {/* pórtico */}
    <rect x={-180} y={-230} width={360} height={230} transform="translate(12 12)" fill={`url(#${dotsId})`} />
    <path d="M-195,-215 L0,-305 L195,-215 Z" fill={STONE} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-195} y={-215} width={390} height={26} fill={STONE} stroke={C.ink} strokeWidth={6} />
    {[-160, -105, -50, 5, 60, 115].map((cx) => (
      <g key={cx}>
        <rect x={cx} y={-189} width={40} height={170} fill={LIME} stroke={C.ink} strokeWidth={5} />
        <line x1={cx + 13} y1={-185} x2={cx + 13} y2={-22} stroke="rgba(10,15,61,0.25)" strokeWidth={4} />
        <line x1={cx + 27} y1={-185} x2={cx + 27} y2={-22} stroke="rgba(10,15,61,0.25)" strokeWidth={4} />
      </g>
    ))}
    <rect x={-205} y={-20} width={410} height={20} fill={STONE} stroke={C.ink} strokeWidth={6} />
  </g>
);

/** Roca irregular */
export const Rock: React.FC<{ x: number; y: number; r: number; color: string; seed?: number }> = ({ x, y, r, color, seed = 0 }) => {
  const pts = Array.from({ length: 9 }).map((_, i) => {
    const a = (i / 9) * Math.PI * 2;
    const rr = r * (0.78 + 0.22 * Math.abs(Math.sin(i * 2.3 + seed)));
    return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr * 0.75).toFixed(1)}`;
  });
  return (
    <g>
      <polygon points={pts.join(" ")} fill={color} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M${x - r * 0.4},${y - r * 0.25} L${x - r * 0.1},${y - r * 0.4}`} stroke="rgba(255,255,255,0.6)" strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

/** Fogata/llamas animadas */
export const Flames: React.FC<{ x: number; y: number; frame: number; size?: number }> = ({ x, y, frame, size = 1 }) => {
  const f = (k: number) => 1 + Math.sin(frame * 0.9 + k) * 0.12;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path transform={`scale(${f(0)} ${f(1)})`} d="M-90,0 C-110,-80 -40,-110 -30,-190 C10,-130 60,-150 40,-230 C110,-160 120,-70 90,0 Z" fill={C.red} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <path transform={`scale(${f(2)} ${f(3)})`} d="M-55,0 C-70,-60 -20,-80 -10,-130 C20,-90 50,-100 40,-150 C80,-100 80,-40 60,0 Z" fill="#ff9f1c" />
      <path transform={`scale(${f(4)} ${f(5)})`} d="M-25,0 C-35,-40 0,-50 5,-80 C25,-50 40,-40 30,0 Z" fill={C.yellow} />
    </g>
  );
};

/** Volcán con ceniza */
export const Volcano: React.FC<{ x: number; y: number; frame: number; s?: number }> = ({ x, y, frame, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2, 3].map((i) => {
      const t = ((frame + i * 9) % 36) / 36;
      return <circle key={i} cx={Math.sin(i * 2) * 30 * t} cy={-150 - t * 160} r={26 + t * 40} fill="#7d7f99" stroke={C.ink} strokeWidth={5} opacity={1 - t * 0.7} />;
    })}
    <path d="M-170,0 L-50,-150 L50,-150 L170,0 Z" fill="#7a4e3a" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-50,-150 L-30,-110 L-5,-140 L20,-105 L50,-150 Z" fill="#ff6b35" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
  </g>
);

/** Nube de humo */
export const Smoke: React.FC<{ x: number; y: number; r: number; label?: string; color?: string }> = ({ x, y, r, label, color = "#8d90a8" }) => (
  <g>
    {[[-0.6, 0.1, 0.65], [0, -0.25, 0.85], [0.6, 0.1, 0.7], [0, 0.25, 0.75]].map(([dx, dy, k], i) => (
      <circle key={i} cx={x + dx * r} cy={y + dy * r} r={r * k} fill={color} stroke={C.ink} strokeWidth={6} />
    ))}
    {[[-0.6, 0.1, 0.65], [0, -0.25, 0.85], [0.6, 0.1, 0.7], [0, 0.25, 0.75]].map(([dx, dy, k], i) => (
      <circle key={`f${i}`} cx={x + dx * r} cy={y + dy * r} r={r * k - 3} fill={color} />
    ))}
    {label ? (
      <text x={x} y={y + r * 0.22} textAnchor="middle" fontFamily={TITLE_FONT} fontSize={r * 0.6} fill="white" stroke={C.ink} strokeWidth={6} paintOrder="stroke">
        {label}
      </text>
    ) : null}
  </g>
);

/** Maceta con planta. mesh = malla de hierro visible */
export const Pot: React.FC<{ x: number; y: number; mesh?: boolean; broken?: number; frame: number }> = ({ x, y, mesh, broken = 0, frame }) => {
  const sway = Math.sin(frame * 0.15) * 4;
  const body = "M-110,-170 L110,-170 L80,0 L-80,0 Z";
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* planta */}
      <g transform={`rotate(${sway + broken * 25} 0 -170)`}>
        <path d="M0,-170 C-5,-230 5,-270 0,-320" stroke="#1f9d55" strokeWidth={10} fill="none" />
        <ellipse cx={-40} cy={-250} rx={42} ry={18} fill={C.green} stroke={C.ink} strokeWidth={5} transform="rotate(-30 -40 -250)" />
        <ellipse cx={40} cy={-285} rx={42} ry={18} fill={C.green} stroke={C.ink} strokeWidth={5} transform="rotate(30 40 -285)" />
        <circle cx={0} cy={-330} r={24} fill={C.red} stroke={C.ink} strokeWidth={5} />
        <circle cx={0} cy={-330} r={9} fill={C.yellow} />
      </g>
      {broken > 0 ? (
        <>
          <g transform={`translate(${-broken * 60} ${broken * 20}) rotate(${-broken * 25} -80 0)`}>
            <path d="M-110,-170 L0,-170 L-15,-90 L5,-40 L-10,0 L-80,0 Z" fill="#d9774a" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          </g>
          <g transform={`translate(${broken * 60} ${broken * 20}) rotate(${broken * 25} 80 0)`}>
            <path d="M0,-170 L110,-170 L80,0 L-10,0 L5,-40 L-15,-90 Z" fill="#d9774a" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          </g>
        </>
      ) : (
        <>
          <path d={body} fill={mesh ? CONCRETE : "#d9774a"} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          {mesh ? (
            <g stroke="#5b3a2a" strokeWidth={6}>
              {[-75, -40, -5, 30, 65].map((mx) => (
                <line key={mx} x1={mx * 1.2} y1={-160} x2={mx * 0.88} y2={-10} />
              ))}
              {[-140, -100, -60, -20].map((my) => (
                <line key={my} x1={-100 + (my + 170) * 0.17} y1={my} x2={100 - (my + 170) * 0.17} y2={my} />
              ))}
            </g>
          ) : null}
          <rect x={-122} y={-190} width={244} height={30} rx={8} fill={mesh ? "#bfc4d8" : "#e8875a"} stroke={C.ink} strokeWidth={7} />
        </>
      )}
    </g>
  );
};

/** Horno de cemento (torre de ladrillo con fuego) */
export const Kiln: React.FC<{ x: number; base: number; frame: number; heat: number }> = ({ x, base, frame, heat }) => (
  <g transform={`translate(${x} ${base})`}>
    <path d="M-150,0 L-110,-380 L110,-380 L150,0 Z" fill="#b5523b" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
    {Array.from({ length: 8 }).map((_, r) => (
      <line key={r} x1={-150 + r * 5} y1={-40 - r * 45} x2={150 - r * 5} y2={-40 - r * 45} stroke="rgba(10,15,61,0.35)" strokeWidth={5} />
    ))}
    <rect x={-70} y={-170} width={140} height={120} rx={60} fill={C.ink} />
    <rect x={-60} y={-160} width={120} height={110} rx={54} fill={`rgba(255,${Math.round(120 + 100 * heat)},40,${0.4 + 0.6 * heat})`} />
    <g opacity={heat}>
      <Flames x={0} y={-55} frame={frame} size={0.45} />
    </g>
    {/* chimenea humo */}
    {[0, 1, 2].map((i) => {
      const t = ((frame + i * 10) % 30) / 30;
      return <circle key={i} cx={Math.sin(i) * 20 * t} cy={-400 - t * 160} r={24 + t * 30} fill="#8d90a8" stroke={C.ink} strokeWidth={4} opacity={(1 - t) * 0.9} />;
    })}
  </g>
);
