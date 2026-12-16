import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { Building } from "../components/Building";
import { HalftonePattern } from "../components/Halftone";
import { PopTitle, Tag } from "../components/PopTitle";
import { C, shake } from "../theme";

const EPI: [number, number] = [110, 1420];
const SENSOR: [number, number] = [330, 1190];
const SPEAKER: [number, number] = [610, 700];
const CITY: [number, number] = [820, 840];
const WAVE_V = 5.4;
const R0 = 60;
const DETECT = Math.ceil((Math.hypot(SENSOR[0] - EPI[0], SENSOR[1] - EPI[1]) - R0) / WAVE_V);
const BOLT_END = DETECT + 8;
const ARRIVE = (Math.hypot(CITY[0] - EPI[0], CITY[1] - EPI[1]) - R0) / WAVE_V;

const boltPts = (() => {
  const a: [number, number] = [SENSOR[0], SENSOR[1] - 120];
  const b: [number, number] = [SPEAKER[0] - 20, SPEAKER[1] + 30];
  const n = 7;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  return Array.from({ length: n + 1 }).map((_, i) => {
    const s = i / n;
    const o = i === 0 || i === n ? 0 : i % 2 === 0 ? 38 : -38;
    return [a[0] + dx * s + nx * o, a[1] + dy * s + ny * o] as [number, number];
  });
})();
const boltLen = boltPts.reduce((acc, p, i) => (i === 0 ? 0 : acc + Math.hypot(p[0] - boltPts[i - 1][0], p[1] - boltPts[i - 1][1])), 0);

/** ESCENA 6 (38–45 s): la alerta sísmica le gana al sismo */
export const Escena6: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const R = R0 + frame * WAVE_V;
  const bolt = interpolate(frame, [DETECT, BOLT_END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const alarmOn = frame >= BOLT_END;
  const blink = alarmOn ? (Math.floor(frame / 5) % 2 === 0 ? 1 : 0.45) : 0;
  const detectPulse = interpolate(frame, [DETECT, DETECT + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const arrived = frame > ARRIVE;
  const quake = arrived ? interpolate(frame, [ARRIVE, ARRIVE + 10], [0, 1], { extrapolateRight: "clamp" }) : 0;
  const sh = shake(frame, quake * 6);
  const speakerPop = spring({ frame: frame - BOLT_END, fps, config: { damping: 8, stiffness: 260, mass: 0.5 } });

  const waveTagA = Math.atan2(CITY[1] - EPI[1], CITY[0] - EPI[0]);
  const tagR = Math.min(R - 40, Math.hypot(CITY[0] - EPI[0], CITY[1] - EPI[1]) - 140);

  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)` }}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute" }}>
          <defs>
            <HalftonePattern id="e6-dots" />
            <HalftonePattern id="e6-light" color="rgba(10,15,61,0.22)" size={12} r={3} />
            <clipPath id="e6-clip">
              <rect x={40} y={500} width={1000} height={960} rx={28} />
            </clipPath>
            <filter id="e6-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="10" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <rect x={58} y={518} width={1000} height={960} rx={28} fill="url(#e6-dots)" />
          <g clipPath="url(#e6-clip)">
            {/* tierra */}
            <rect x={40} y={500} width={1000} height={960} fill={C.land} />
            <rect x={40} y={500} width={1000} height={960} fill="url(#e6-light)" />
            {/* montañas decorativas */}
            {[[560, 1120], [720, 1180], [880, 1100], [950, 1300]].map(([x, y], i) => (
              <path key={i} d={`M${x - 70},${y} L${x},${y - 80} L${x + 70},${y} Z`} fill="#e19b45" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
            ))}
            {/* océano */}
            <path d="M40,1060 C230,1110 360,1260 430,1460 L40,1460 Z" fill={C.ocean} stroke={C.ink} strokeWidth={7} />
            {/* onda sísmica (lenta) */}
            {[0, 1, 2].map((i) => {
              const r = R - i * 34;
              if (r <= 0) return null;
              return (
                <g key={i} fill="none" opacity={1 - i * 0.28}>
                  <circle cx={EPI[0]} cy={EPI[1]} r={r} stroke={C.ink} strokeWidth={18} />
                  <circle cx={EPI[0]} cy={EPI[1]} r={r} stroke={C.red} strokeWidth={10} />
                </g>
              );
            })}
            <path transform={`translate(${EPI[0]} ${EPI[1]}) scale(${1 + Math.sin(frame * 0.6) * 0.15})`} d="M0,-34 L10,-10 L34,0 L10,10 L0,34 L-10,10 L-34,0 L-10,-10 Z" fill={C.red} stroke={C.ink} strokeWidth={5} />
            {/* ciudad */}
            {[
              { x: 740, w: 100, h: 200, c: C.building },
              { x: 850, w: 120, h: 270, c: "#ffe9b0" },
              { x: 960, w: 100, h: 190, c: "#ffd0c9" },
            ].map((b, i) => (
              <Building key={i} x={b.x} y={CITY[1] + 20} w={b.w} h={b.h} dotsId="e6-dots" color={b.c} sway={Math.sin(frame * 0.6 + i) * 5 * quake} />
            ))}
            {/* altavoz de alerta */}
            <g>
              <rect x={SPEAKER[0] - 8} y={SPEAKER[1]} width={16} height={CITY[1] + 20 - SPEAKER[1]} fill={C.ink} />
              <g transform={`translate(${SPEAKER[0]} ${SPEAKER[1]}) scale(${1 + speakerPop * 0.25 * (alarmOn ? Math.abs(Math.sin(frame * 0.5)) : 0)})`}>
                <path d="M-10,-26 L30,-50 L30,50 L-10,26 Z" fill="#b8c2ff" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
                <rect x={-40} y={-26} width={32} height={52} rx={6} fill="#8592e6" stroke={C.ink} strokeWidth={6} />
              </g>
              {alarmOn
                ? [0, 1, 2].map((i) => {
                    const t = ((frame - BOLT_END + i * 7) % 21) / 21;
                    const r = 60 + t * 110;
                    return (
                      <path
                        key={i}
                        d={`M${SPEAKER[0] + 30 + Math.cos(-0.7) * r},${SPEAKER[1] + Math.sin(-0.7) * r} A${r},${r} 0 0 1 ${SPEAKER[0] + 30 + Math.cos(0.7) * r},${SPEAKER[1] + Math.sin(0.7) * r}`}
                        fill="none"
                        stroke={C.red}
                        strokeWidth={10}
                        strokeLinecap="round"
                        opacity={1 - t}
                      />
                    );
                  })
                : null}
            </g>
            {/* sensor costero */}
            <g transform={`translate(${SENSOR[0]} ${SENSOR[1]})`}>
              <circle r={30 + detectPulse * 140} fill="none" stroke={C.yellow} strokeWidth={10} opacity={detectPulse > 0 ? 1 - detectPulse : 0} />
              <path d="M-34,0 L0,-120 L34,0" fill="none" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
              <line x1={-20} y1={-50} x2={20} y2={-50} stroke={C.ink} strokeWidth={7} />
              <rect x={-30} y={-150} width={60} height={34} rx={8} fill={C.white} stroke={C.ink} strokeWidth={6} />
              <circle cx={0} cy={-133} r={9} fill={frame >= DETECT && Math.floor(frame / 3) % 2 === 0 ? C.red : "#7a1a14"} />
            </g>
            {/* rayo (señal) */}
            {bolt > 0 ? (
              <g filter="url(#e6-glow)" strokeLinejoin="round" strokeLinecap="round" fill="none">
                <polyline points={boltPts.map((p) => p.join(",")).join(" ")} stroke={C.ink} strokeWidth={30} strokeDasharray={boltLen} strokeDashoffset={boltLen * (1 - bolt)} />
                <polyline
                  points={boltPts.map((p) => p.join(",")).join(" ")}
                  stroke={C.yellow}
                  strokeWidth={18}
                  strokeDasharray={boltLen}
                  strokeDashoffset={boltLen * (1 - bolt)}
                  opacity={alarmOn ? 0.75 + Math.sin(frame * 1.3) * 0.25 : 1}
                />
              </g>
            ) : null}
          </g>
          <rect x={40} y={500} width={1000} height={960} rx={28} fill="none" stroke={C.ink} strokeWidth={10} />
        </svg>
        <Tag text="SENSOR" x={SENSOR[0] - 150} y={SENSOR[1] - 70} delay={8} bg={C.white} color={C.ink} size={36} />
        {frame >= DETECT + 4 ? <Tag text="SEÑAL: ¡CASI LUZ!" x={330} y={870} delay={DETECT + 4} bg={C.yellow} color={C.ink} size={44} rotate={-8} /> : null}
        {frame >= BOLT_END ? (
          <div style={{ opacity: blink }}>
            <Tag text="¡ALERTA SÍSMICA!" x={820} y={560} delay={BOLT_END} bg={C.red} size={54} rotate={3} />
          </div>
        ) : null}
        <Tag
          text="SISMO (LENTO)"
          x={EPI[0] + Math.cos(waveTagA) * Math.max(80, tagR)}
          y={EPI[1] + Math.sin(waveTagA) * Math.max(80, tagR) + 40}
          delay={14}
          bg={C.red}
          size={38}
          rotate={-4}
        />
        {frame >= BOLT_END + 20 && !arrived ? <Tag text="SEGUNDOS DE VENTAJA" x={760} y={1060} delay={BOLT_END + 20} bg={C.white} color={C.ink} size={40} rotate={2} /> : null}
      </AbsoluteFill>
      <PopTitle text={"LA ALERTA LE\n^GANA AL *SISMO"} delay={6} size={128} top={120} />
    </AbsoluteFill>
  );
};
