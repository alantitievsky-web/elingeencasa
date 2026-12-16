import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background, Sunburst } from "../components/Background";
import { Building } from "../components/Building";
import { PopTitle, Tag } from "../components/PopTitle";
import { C, TITLE_FONT, shake } from "../theme";
import { CrossSection, HYPO } from "./CrossSection";

const P_START = 8;
const S_START = 112;
const BUILDING: [number, number] = [960, 672];
const DIST = Math.hypot(BUILDING[0] - HYPO[0], BUILDING[1] - HYPO[1]);
const P_SPEED = 16;
const S_SPEED = 9;

const zigzagRing = (r: number, amp: number, n = 64) =>
  Array.from({ length: n + 1 })
    .map((_, i) => {
      const a = (i / n) * Math.PI * 2;
      const rr = r + (i % 2 === 0 ? amp : -amp);
      return `${i === 0 ? "M" : "L"}${(HYPO[0] + Math.cos(a) * rr).toFixed(1)},${(HYPO[1] + Math.sin(a) * rr).toFixed(1)}`;
    })
    .join(" ");

/** ESCENA 4 (20–27 s): las placas se zafan → ondas P y S */
export const Escena4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // la punta continental regresa de golpe con rebote
  const snap = spring({ frame: frame - 3, fps, config: { damping: 6, stiffness: 260, mass: 0.6 } });
  const tension = 0.95 * (1 - snap);
  const sh = shake(frame, interpolate(frame, [3, 8, 45], [0, 34, 4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) + (frame > S_START + DIST / S_SPEED ? 6 : 0));
  const flash = interpolate(frame, [3, 5, 14], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ondas P (rectas, empujan) y S (zigzag, de lado)
  const pRings = [0, 1, 2, 3, 4, 5, 6].map((i) => P_START + i * 14);
  const sRings = [0, 1, 2, 3, 4, 5].map((i) => S_START + i * 16);

  const pArrive = P_START + DIST / P_SPEED;
  const sArrive = S_START + DIST / S_SPEED;
  const bob = frame > pArrive && frame < S_START + 10 ? Math.sin(frame * 1.6) * 7 : 0;
  const sway = frame > sArrive ? Math.sin(frame * 0.55) * interpolate(frame, [sArrive, sArrive + 15], [0, 9], { extrapolateRight: "clamp" }) : 0;

  const burst = spring({ frame: frame - 3, fps, config: { damping: 8, stiffness: 240, mass: 0.5 } });
  const burstOut = interpolate(frame, [50, 56], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill>
      <Background />
      {frame < 56 ? <AbsoluteFill style={{ opacity: burstOut }}><Sunburst color="rgba(255,214,10,0.12)" /></AbsoluteFill> : null}
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)` }}>
        <CrossSection
          id="e4"
          tension={tension}
          conveyor={119 + snap * 60}
          lock={interpolate(frame, [3, 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
          frame={frame}
          overlay={<Building x={BUILDING[0]} y={BUILDING[1]} w={110} h={150} dotsId="e4-dots" sway={sway} bob={bob} />}
        >
          {/* ondas P */}
          {pRings.map((start, i) => {
            const r = (frame - start) * P_SPEED;
            if (r <= 0) return null;
            const o = interpolate(r, [0, 700, 900], [1, 0.8, 0], { extrapolateRight: "clamp" });
            return (
              <g key={`p${i}`} fill="none" opacity={o}>
                <circle cx={HYPO[0]} cy={HYPO[1]} r={r} stroke={C.ink} strokeWidth={14} />
                <circle cx={HYPO[0]} cy={HYPO[1]} r={r} stroke={C.white} strokeWidth={8} />
                <circle cx={HYPO[0]} cy={HYPO[1]} r={Math.max(1, r - 16)} stroke={C.white} strokeWidth={4} />
                <circle cx={HYPO[0]} cy={HYPO[1]} r={Math.max(1, r - 28)} stroke={C.white} strokeWidth={2} />
              </g>
            );
          })}
          {/* ondas S */}
          {sRings.map((start, i) => {
            const r = (frame - start) * S_SPEED;
            if (r <= 0) return null;
            const o = interpolate(r, [0, 600, 850], [1, 0.9, 0], { extrapolateRight: "clamp" });
            const d = zigzagRing(r, 12 + Math.min(10, r * 0.03), Math.max(16, Math.round(r / 9)));
            return (
              <g key={`s${i}`} fill="none" opacity={o} strokeLinejoin="round">
                <path d={d} stroke={C.ink} strokeWidth={16} />
                <path d={d} stroke={C.yellow} strokeWidth={9} />
              </g>
            );
          })}
          {/* foco */}
          <circle cx={HYPO[0]} cy={HYPO[1]} r={18 + Math.sin(frame * 0.8) * 4} fill={C.red} stroke={C.ink} strokeWidth={6} />
        </CrossSection>
      </AbsoluteFill>

      {/* ¡CRACK! */}
      {frame < 58 ? (
        <AbsoluteFill style={{ opacity: burstOut }}>
          <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute" }}>
            <g transform={`translate(540 300) scale(${burst}) rotate(${-6 + Math.sin(frame * 0.7) * 2})`}>
              <path
                d={Array.from({ length: 28 })
                  .map((_, i) => {
                    const a = (i / 28) * Math.PI * 2;
                    const rr = i % 2 === 0 ? 330 : 220;
                    return `${i === 0 ? "M" : "L"}${Math.cos(a) * rr * 1.25},${Math.sin(a) * rr * 0.8}`;
                  })
                  .join(" ") + " Z"}
                fill={C.yellow}
                stroke={C.ink}
                strokeWidth={10}
                strokeLinejoin="round"
              />
            </g>
          </svg>
          <div
            style={{
              position: "absolute",
              top: 175,
              width: "100%",
              textAlign: "center",
              fontFamily: TITLE_FONT,
              fontSize: 220,
              color: C.red,
              WebkitTextStroke: `16px ${C.ink}`,
              paintOrder: "stroke fill",
              textShadow: `12px 14px 0 ${C.ink}`,
              transform: `scale(${burst}) rotate(-6deg)`,
            }}
          >
            ¡CRACK!
          </div>
        </AbsoluteFill>
      ) : null}

      {frame >= 52 && frame < 122 ? (
        <AbsoluteFill>
          <PopTitle text="ONDAS ^P" delay={52} size={170} top={150} exitAt={116} />
        </AbsoluteFill>
      ) : null}
      {frame >= 52 && frame < 122 ? <Tag text="EMPUJAN Y JALAN" x={540} y={420} delay={60} exitAt={116} bg={C.white} color={C.ink} size={52} /> : null}
      {frame >= 118 ? <PopTitle text="ONDAS *S" delay={118} size={170} top={150} /> : null}
      {frame >= 118 ? <Tag text="SACUDEN DE LADO" x={540} y={420} delay={126} bg={C.red} size={52} rotate={3} /> : null}
      {frame > sArrive + 8 ? <Tag text="¡TIRAN EDIFICIOS!" x={790} y={1380} delay={Math.ceil(sArrive + 8)} bg={C.yellow} color={C.ink} size={50} rotate={-4} /> : null}

      <AbsoluteFill style={{ backgroundColor: C.white, opacity: flash }} />
    </AbsoluteFill>
  );
};
