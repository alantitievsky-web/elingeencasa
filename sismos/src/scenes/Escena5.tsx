import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { Building } from "../components/Building";
import { HalftonePattern } from "../components/Halftone";
import { PopTitle, Tag } from "../components/PopTitle";
import { C, shake } from "../theme";

const SURFACE = 880;
const BASIN_L = 250;
const BASIN_R = 950;
const WAVE_START = 112;

/** Onda que viaja por la roca y crece al entrar al lago */
const wavePath = (
  a: [number, number],
  b: [number, number],
  frame: number,
  front: number,
  grow: number,
) => {
  const n = 90;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    if (s > front) break;
    const amp = s < 0.55 ? 9 : 9 + ((s - 0.55) / 0.45) * 46 * grow;
    const w = Math.sin(s * 46 - frame * 0.55) * amp;
    pts.push(`${(a[0] + dx * s + nx * w).toFixed(1)},${(a[1] + dy * s + ny * w).toFixed(1)}`);
  }
  return pts.join(" ");
};

/** ESCENA 5 (27–38 s): subsuelo de CDMX, el lago antiguo funciona como gelatina */
export const Escena5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const basinIn = spring({ frame: frame - 4, fps, config: { damping: 14, stiffness: 120 } });
  const jelly = interpolate(frame, [WAVE_START + 25, WAVE_START + 70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const front = interpolate(frame, [WAVE_START, WAVE_START + 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const clayMix = interpolate(frame, [70, 100], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const wob = (x: number) => Math.sin(x * 0.018 - frame * 0.42) * 16 * jelly;
  // superficie ondulante del lago
  const topPts: string[] = [];
  for (let x = BASIN_L; x <= BASIN_R; x += 10) {
    const edge = Math.sin(((x - BASIN_L) / (BASIN_R - BASIN_L)) * Math.PI);
    topPts.push(`${x},${(SURFACE + wob(x) * edge).toFixed(1)}`);
  }
  const basinPath = `M${BASIN_L},${SURFACE} L${topPts.join(" L")} C${BASIN_R - 30},1130 ${BASIN_L + 40},1190 ${BASIN_L},${SURFACE} Z`;
  const squash = 1 + Math.sin(frame * 0.42) * 0.035 * jelly;

  const buildings = [
    { x: 140, w: 130, h: 230, onBasin: false, delay: 30, color: "#d6dcff" },
    { x: 360, w: 120, h: 270, onBasin: true, delay: 36, color: C.building },
    { x: 525, w: 150, h: 330, onBasin: true, delay: 42, color: "#ffe9b0" },
    { x: 700, w: 120, h: 260, onBasin: true, delay: 48, color: "#ffd0c9" },
    { x: 855, w: 110, h: 210, onBasin: true, delay: 54, color: C.building },
    { x: 1000, w: 70, h: 140, onBasin: false, delay: 58, color: "#d6dcff" },
  ];

  const sh = shake(frame, 3 * jelly);

  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)` }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute" }}>
          <defs>
            <HalftonePattern id="e5-dots" />
            <HalftonePattern id="e5-rock" color="rgba(10,15,61,0.45)" size={14} r={4} />
            <HalftonePattern id="e5-light" color="rgba(10,15,61,0.25)" size={11} r={2.6} />
            <clipPath id="e5-clip">
              <rect x={40} y={500} width={1000} height={960} rx={28} />
            </clipPath>
          </defs>
          <rect x={58} y={518} width={1000} height={960} rx={28} fill="url(#e5-dots)" />
          <g clipPath="url(#e5-clip)">
            <rect x={40} y={500} width={1000} height={SURFACE - 500} fill={C.sky} />
            {/* roca firme */}
            <rect x={40} y={SURFACE} width={1000} height={600} fill={C.rock} />
            <rect x={40} y={SURFACE} width={1000} height={600} fill="url(#e5-rock)" />
            <line x1={40} y1={SURFACE} x2={1040} y2={SURFACE} stroke={C.ink} strokeWidth={7} />
            {/* lago / arcilla con agua */}
            <g
              transform={`translate(${(BASIN_L + BASIN_R) / 2} ${SURFACE}) scale(${basinIn * (2 - squash)} ${basinIn * squash}) translate(${-(BASIN_L + BASIN_R) / 2} ${-SURFACE})`}
            >
              <path d={basinPath} fill={C.clay} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
              <path d={basinPath} fill="#8a6a4a" opacity={clayMix * 0.45} />
              <path d={basinPath} fill="url(#e5-light)" />
              {/* capas / agua */}
              {[0, 1, 2, 3].map((i) => {
                const y = SURFACE + 50 + i * 55;
                const half = (BASIN_R - BASIN_L) / 2 - 40 - i * 55;
                const cxm = (BASIN_L + BASIN_R) / 2;
                return (
                  <path
                    key={i}
                    d={`M${cxm - half},${y} Q${cxm - half / 2},${y - 14 + wob(cxm) * 0.6} ${cxm},${y} T${cxm + half},${y}`}
                    fill="none"
                    stroke="rgba(255,255,255,0.55)"
                    strokeWidth={6}
                    strokeLinecap="round"
                  />
                );
              })}
              {/* brillo de gelatina */}
              <path
                d={`M${BASIN_L + 90},${SURFACE + 40} Q${BASIN_L + 140},${SURFACE + 120} ${BASIN_L + 220},${SURFACE + 150}`}
                fill="none"
                stroke="white"
                strokeWidth={14}
                strokeLinecap="round"
                opacity={0.55 * jelly}
              />
            </g>
            {/* ondas sísmicas */}
            {frame >= WAVE_START
              ? [
                  { a: [40, 1460] as [number, number], b: [520, 1000] as [number, number] },
                  { a: [1040, 1460] as [number, number], b: [640, 1000] as [number, number] },
                ].map((w, i) => (
                  <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points={wavePath(w.a, w.b, frame, front, jelly)} stroke={C.ink} strokeWidth={16} />
                    <polyline points={wavePath(w.a, w.b, frame, front, jelly)} stroke={C.yellow} strokeWidth={9} />
                  </g>
                ))
              : null}
            {/* ciudad */}
            {buildings.map((b, i) => {
              const drop = spring({ frame: frame - b.delay, fps, config: { damping: 11, stiffness: 180 } });
              const edge = b.onBasin ? Math.sin(((b.x - BASIN_L) / (BASIN_R - BASIN_L)) * Math.PI) : 0;
              const baseY = SURFACE + (b.onBasin ? wob(b.x) * edge * squash : 0);
              const amp = b.onBasin ? 9 * jelly : 1.2 * jelly;
              const sway = Math.sin(frame * 0.42 + i * 0.7) * amp;
              return (
                <g key={i} transform={`translate(0 ${(1 - drop) * -700})`}>
                  <Building x={b.x} y={baseY} w={b.w} h={b.h} dotsId="e5-dots" color={b.color} sway={sway} antenna={i === 2} />
                </g>
              );
            })}
          </g>
          <rect x={40} y={500} width={1000} height={960} rx={28} fill="none" stroke={C.ink} strokeWidth={10} />
        </svg>
        <Tag text="LAGO ANTIGUO" x={600} y={1010} delay={14} exitAt={96} bg={C.white} color={C.ink} size={48} />
        {frame >= 96 ? <Tag text="ARCILLA + AGUA" x={600} y={1010} delay={100} bg={C.white} color={C.ink} size={46} /> : null}
        <Tag text="ROCA FIRME" x={160} y={1180} delay={24} bg={C.ink} color={C.white} size={36} rotate={-6} />
        {frame >= WAVE_START + 45 ? (
          <Tag text="¡ONDAS MÁS GRANDES!" x={540} y={1395} delay={WAVE_START + 45} exitAt={250} bg={C.red} size={50} />
        ) : null}
        {frame >= 250 ? <Tag text="¡Y DURAN MÁS!" x={540} y={1395} delay={256} bg={C.yellow} color={C.ink} size={54} rotate={3} /> : null}
      </AbsoluteFill>
      {frame < 168 ? <PopTitle text={"CIUDAD SOBRE\nUN ^LAGO"} delay={6} size={138} top={110} exitAt={160} /> : null}
      {frame >= 162 ? <PopTitle text={"SUELO =\n*GELATINA"} delay={164} size={150} top={110} /> : null}
    </AbsoluteFill>
  );
};
