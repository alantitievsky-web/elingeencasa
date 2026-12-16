import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { HalftonePattern } from "../components/Halftone";
import { PopTitle, Tag } from "../components/PopTitle";
import { CDMX, MEXICO, TRENCH, makeProjection, toPath } from "../mexico";
import { C } from "../theme";

const R = 360;
// Placas tipo rompecabezas (coordenadas locales del globo)
const PLATES: { pts: [number, number][]; color: string }[] = [
  { pts: [[-420, -420], [40, -420], [10, -200], [-60, -90], [-160, -40], [-420, 10]], color: "#f4b860" },
  { pts: [[40, -420], [420, -420], [420, -60], [200, -20], [90, -120], [10, -200]], color: "#ff9f6b" },
  { pts: [[-60, -90], [10, -200], [90, -120], [200, -20], [120, 120], [-40, 80], [-160, -40]], color: "#f2d16b" },
  { pts: [[-420, 10], [-160, -40], [-40, 80], [-60, 220], [-200, 300], [-420, 280]], color: C.cocos },
  { pts: [[-420, 280], [-200, 300], [-60, 220], [60, 330], [40, 420], [-420, 420]], color: "#7bd389" },
  { pts: [[-40, 80], [120, 120], [200, -20], [420, -60], [420, 420], [40, 420], [60, 330], [-60, 220]], color: "#c9a7ff" },
];

const CONTINENTS = [
  "M -300,-250 C -200,-330 60,-330 120,-250 C 160,-200 60,-150 40,-90 C 20,-40 -20,0 -40,40 C -60,80 -20,110 10,120 L 30,150 C -20,150 -90,90 -120,40 C -170,-20 -260,-60 -300,-120 Z",
  "M 60,170 C 140,150 230,190 240,250 C 250,320 160,380 120,420 C 100,360 80,300 60,250 C 40,210 40,180 60,170 Z",
  "M 90,-350 C 150,-380 230,-350 210,-300 C 190,-270 120,-280 90,-350 Z",
];

const ptsToPath = (pts: [number, number][]) =>
  pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ") + " Z";

const centroid = (pts: [number, number][]) => {
  const n = pts.length;
  const sx = pts.reduce((a, p) => a + p[0], 0) / n;
  const sy = pts.reduce((a, p) => a + p[1], 0) / n;
  const len = Math.hypot(sx, sy) || 1;
  return [sx / len, sy / len];
};

const proj = makeProjection(-110, 25, 49, 40, 520);

/** ESCENA 2 (4–12 s): la Tierra como rompecabezas de placas → zoom al Pacífico mexicano */
export const Escena2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const globeIn = spring({ frame, fps, config: { damping: 12, stiffness: 160 } });
  const draw = interpolate(frame, [8, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const split = spring({ frame: frame - 30, fps, config: { damping: 7, stiffness: 140 } });
  const close = interpolate(frame, [80, 98], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zoom = interpolate(frame, [92, 122], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const globeScale = globeIn * (1 + zoom * 5);
  const globeOpacity = interpolate(frame, [112, 124], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const focus: [number, number] = [-70, 60];

  const mapIn = interpolate(frame, [112, 128], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const mapScale = interpolate(frame, [112, 135], [1.5, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const trenchDraw = interpolate(frame, [130, 150], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const trenchPts = TRENCH.map((p) => proj(p));
  const cocosPath =
    trenchPts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ") + " L1100,1500 L-40,1500 L-40," + trenchPts[0][1] + " Z";
  const [cx, cy] = proj(CDMX);

  return (
    <AbsoluteFill>
      <Background />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <HalftonePattern id="dots-e2" />
          <HalftonePattern id="dots-e2-light" size={12} r={3} color="rgba(10,15,61,0.35)" />
          <clipPath id="globe-clip">
            <circle cx={0} cy={0} r={R} />
          </clipPath>
          <clipPath id="panel-e2">
            <rect x={40} y={480} width={1000} height={980} rx={28} />
          </clipPath>
          {PLATES.map((p, i) => (
            <clipPath id={`plate-${i}`} key={i}>
              <path d={ptsToPath(p.pts)} />
            </clipPath>
          ))}
        </defs>

        {/* ---------- GLOBO ---------- */}
        {globeOpacity > 0 ? (
          <g
            opacity={globeOpacity}
            transform={`translate(540 960) scale(${globeScale}) translate(${-focus[0] * zoom} ${-focus[1] * zoom})`}
          >
            <circle cx={18} cy={18} r={R} fill="url(#dots-e2)" />
            {PLATES.map((p, i) => {
              const [dx, dy] = centroid(p.pts);
              const off = split * 34 * close;
              const wob = Math.sin(frame * 0.5 + i) * 3 * split * close;
              return (
                <g key={i} transform={`translate(${dx * off + wob} ${dy * off})`}>
                  <g clipPath={`url(#plate-${i})`}>
                    <g clipPath="url(#globe-clip)">
                      <circle r={R} fill={C.ocean} />
                      {CONTINENTS.map((d, j) => (
                        <path key={j} d={d} fill={C.green} stroke={C.ink} strokeWidth={5} />
                      ))}
                      {/* color de placa al separarse */}
                      <circle r={R} fill={p.color} opacity={split * 0.45 * close} />
                      <path d="M -260,-120 A 300 300 0 0 1 120,-300" stroke="rgba(255,255,255,0.35)" strokeWidth={22} fill="none" strokeLinecap="round" />
                    </g>
                    <path
                      d={ptsToPath(p.pts)}
                      fill="none"
                      stroke={C.ink}
                      strokeWidth={10}
                      clipPath="url(#globe-clip)"
                      strokeDasharray={3000}
                      strokeDashoffset={3000 * (1 - draw)}
                    />
                  </g>
                </g>
              );
            })}
            <circle r={R} fill="none" stroke={C.ink} strokeWidth={10} />
          </g>
        ) : null}

        {/* ---------- ZOOM: PACÍFICO MEXICANO ---------- */}
        {mapIn > 0 ? (
          <g opacity={mapIn} transform={`translate(540 970) scale(${mapScale}) translate(-540 -970)`}>
            <rect x={58} y={498} width={1000} height={980} rx={28} fill="url(#dots-e2)" />
            <g clipPath="url(#panel-e2)">
              <rect x={40} y={480} width={1000} height={980} fill={C.ocean} />
              {/* placa de Cocos */}
              <path d={cocosPath} fill={C.cocos} opacity={trenchDraw} />
              <path d={cocosPath} fill="url(#dots-e2-light)" opacity={trenchDraw} />
              {/* tierra (placa Norteamericana) */}
              <path d={toPath(MEXICO, proj)} transform="translate(14 14)" fill="url(#dots-e2)" />
              <path d={toPath(MEXICO, proj)} fill={C.land} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
              {/* trinchera */}
              <path
                d={toPath(TRENCH, proj, false)}
                fill="none"
                stroke={C.red}
                strokeWidth={14}
                strokeLinecap="round"
                strokeDasharray="1400"
                strokeDashoffset={1400 * (1 - trenchDraw)}
              />
              {/* dientes de subducción */}
              {trenchPts.slice(1, -1).map((p, i) => (
                <path key={i} d={`M${p[0] - 12},${p[1] + 6} L${p[0]},${p[1] - 18} L${p[0] + 12},${p[1] + 6} Z`} fill={C.red} stroke={C.ink} strokeWidth={3} opacity={trenchDraw} />
              ))}
              {/* flechas: Cocos se mete debajo */}
              {[0, 1, 2, 3].map((i) => {
                const base = trenchPts[2 + i * 2];
                const t = ((frame - 140 + i * 9) % 40) / 40;
                const visible = frame > 140;
                const dist = interpolate(t, [0, 1], [230, 10]);
                const ang = -55 * (Math.PI / 180);
                const x = base[0] - Math.cos(ang) * dist;
                const y = base[1] - Math.sin(ang) * dist;
                return visible ? (
                  <g key={i} transform={`translate(${x} ${y}) rotate(-55)`} opacity={interpolate(t, [0, 0.15, 0.8, 1], [0, 1, 1, 0])}>
                    <path d="M-40,-14 L10,-14 L10,-30 L44,0 L10,30 L10,14 L-40,14 Z" fill={C.yellow} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
                  </g>
                ) : null;
              })}
              <circle cx={cx} cy={cy} r={14} fill={C.yellow} stroke={C.ink} strokeWidth={5} />
            </g>
            <rect x={40} y={480} width={1000} height={980} rx={28} fill="none" stroke={C.ink} strokeWidth={10} />
          </g>
        ) : null}
      </svg>
      {mapIn > 0 ? (
        <>
          <Tag text="PLACA NORTEAMERICANA" x={420} y={640} delay={150} bg={C.land} color={C.ink} size={50} rotate={-3} />
          <Tag text="PLACA DE COCOS" x={560} y={1330} delay={142} bg={C.cocos} color={C.ink} size={56} rotate={3} />
          <Tag text="CDMX" x={cx + 30} y={cy - 60} delay={160} bg={C.yellow} color={C.ink} size={34} />
        </>
      ) : null}
      <PopTitle text={"PLACA DE *COCOS\n→ ^NORTEAMERICANA"} delay={8} size={118} top={130} />
    </AbsoluteFill>
  );
};
