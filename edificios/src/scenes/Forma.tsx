import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { Building } from "../components/Building";
import { ComicBurst, CountBadge, Flash, Sfx, ip, punchScale } from "../components/Fx";
import { PopTitle, Tag } from "../components/PopTitle";
import { C, shake } from "../theme";
import { cue } from "../timeline";
import { Panel } from "./Panel";

const P = 22; // periodo del vaivén de los edificios pegados
const A = 4.6; // grados
const PHI0 = Math.asin(0.75);

const hitFrames = (from: number, to: number) => {
  const out: number[] = [];
  for (let k = 0; k < 40; k++) {
    const f = from + Math.round((P * PHI0) / (2 * Math.PI) + k * P);
    if (f > to) break;
    if (f - from > 10) out.push(f);
  }
  return out;
};

const arrowArc = (r: number, a0: number, a1: number) => {
  const p = (a: number) => [Math.cos(a) * r, Math.sin(a) * r];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M${x0},${y0} A${r},${r} 0 0 1 ${x1},${y1}`;
};

/** ESCENA 5 – RAZÓN #3: FORMA Y GOLPETEO */
export const Forma: React.FC = () => {
  const frame = useCurrentFrame();
  const cTuer = cue(4, "se tuercen");
  const cGolpe = cue(4, "y los que") - 4;
  const phaseB = frame >= cGolpe;
  const t = frame - cGolpe;

  // torsión del edificio en L (vista desde arriba)
  const twist = Math.sin(frame * 0.32) * 13 * ip(frame, [4, 30], [0.2, 1]);

  // golpeteo
  const push = Math.min(Math.sin((2 * Math.PI * t) / P), 0.75);
  const ramp = ip(t, [0, 12], [0.3, 1]);
  const hits = phaseB ? hitFrames(cGolpe, 400) : [];
  const lastHit = hits.filter((h) => h <= frame).pop();
  const hitShake = lastHit === undefined ? 0 : ip(frame - lastHit, [0, 2, 9], [0, 16, 0]);
  const sh = shake(frame, (phaseB ? 3 : 2) + hitShake);

  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) scale(${punchScale(frame, [6, cGolpe], 0.06)})` }}>
        {!phaseB ? (
          <Panel id="fa" bg="#3b4a9e">
            {/* calles en esquina */}
            <rect x={40} y={1130} width={1000} height={130} fill="#2a2f5a" />
            <rect x={830} y={580} width={130} height={800} fill="#2a2f5a" />
            {Array.from({ length: 7 }).map((_, i) => (
              <rect key={i} x={70 + i * 120} y={1188} width={60} height={12} rx={6} fill={C.yellow} />
            ))}
            {/* edificio en L, visto desde arriba */}
            <g transform={`translate(470 900) rotate(${twist} -120 110)`}>
              <path d="M-250,-230 L60,-230 L60,20 L300,20 L300,190 L-250,190 Z" transform="translate(16 16)" fill="url(#fa-dots)" />
              <path d="M-250,-230 L60,-230 L60,20 L300,20 L300,190 L-250,190 Z" fill="#ffd0c9" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
              {Array.from({ length: 4 }).map((_, r) =>
                Array.from({ length: 3 }).map((__, c) => (
                  <rect key={`${r}-${c}`} x={-220 + c * 90} y={-200 + r * 95} width={56} height={56} rx={8} fill="rgba(10,15,61,0.18)" />
                )),
              )}
              <circle cx={-120} cy={110} r={14} fill={C.red} stroke={C.ink} strokeWidth={4} />
            </g>
            {/* flechas de giro */}
            <g transform="translate(470 900)" opacity={0.6 + Math.abs(Math.sin(frame * 0.32)) * 0.4}>
              {[0, Math.PI].map((off, i) => (
                <g key={i} transform={`rotate(${(twist > 0 ? 0 : 20) + (off * 180) / Math.PI})`}>
                  <path d={arrowArc(370, -0.5, 0.5)} fill="none" stroke={C.ink} strokeWidth={22} strokeLinecap="round" />
                  <path d={arrowArc(370, -0.5, 0.5)} fill="none" stroke={C.yellow} strokeWidth={12} strokeLinecap="round" />
                  <path transform={`translate(${Math.cos(0.5) * 370} ${Math.sin(0.5) * 370}) rotate(${(0.5 * 180) / Math.PI + 90})`} d="M-26,-10 L26,-10 L0,30 Z" fill={C.yellow} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
                </g>
              ))}
            </g>
          </Panel>
        ) : (
          <Panel id="fb">
            <rect x={40} y={1300} width={1000} height={80} fill="#6b5ca5" />
            <line x1={40} y1={1300} x2={1040} y2={1300} stroke={C.ink} strokeWidth={7} />
            <Building x={395} y={1300} w={230} h={540} dotsId="fb-dots" color="#ffe9b0" sway={-A * push * ramp} />
            <Building x={665} y={1300} w={230} h={330} dotsId="fb-dots" color="#d6dcff" sway={A * push * ramp} />
          </Panel>
        )}
        {!phaseB ? <Tag text="VISTA DESDE ARRIBA" x={300} y={620} delay={8} size={36} bg={C.white} color={C.ink} /> : null}
        {!phaseB ? <Tag text="¡SE TUERCE!" x={700} y={1330} delay={cTuer} size={60} bg={C.red} rotate={4} /> : null}
        {phaseB ? <Tag text="PEGADOS" x={530} y={620} delay={cGolpe + 4} size={50} bg={C.white} color={C.ink} /> : null}
      </AbsoluteFill>
      {hits.map((h, i) => (
        <ComicBurst key={h} text="¡BAM!" x={530} y={970} at={h} size={i % 2 === 0 ? 96 : 84} hold={9} rotate={i % 2 === 0 ? -8 : 7} />
      ))}
      <CountBadge n={3} at={0} />
      <PopTitle text={"FORMA +\n*GOLPETEO"} delay={6} size={135} top={265} />
      <Flash at={cGolpe} />
      <Sfx name="pop" at={0} />
      <Sfx name="pop" at={6} />
      <Sfx name="pop" at={cTuer} />
      <Sfx name="whoosh" at={cGolpe - 3} />
      {hits.slice(0, 6).map((h) => (
        <Sfx key={h} name="crack" at={h} volume={0.3} />
      ))}
      {hits.slice(0, 1).map((h) => (
        <Sfx key={`b${h}`} name="boom" at={h} volume={0.3} />
      ))}
    </AbsoluteFill>
  );
};
