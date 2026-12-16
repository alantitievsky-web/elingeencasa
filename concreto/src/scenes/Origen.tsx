import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { CheckMark, ComicBurst, Sfx, StatSticker, ip, punchScale } from "../components/Fx";
import { PopTitle, Tag } from "../components/PopTitle";
import { YearTicker } from "../components/YearTicker";
import { C, TITLE_FONT, shake } from "../theme";
import { cue } from "../timeline";
import { Flames, LIME, Rock } from "./Art";
import { Panel } from "./Panel";

const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;

/** ESCENA 2 – ORIGEN: caliza + fuego + agua = cal (hace ~9,000 años) */
export const Origen: React.FC = () => {
  const frame = useCurrentFrame();
  const cQuemo = cue(1, "quemó") - 4;
  const cAgua = cue(1, "agua") - 6;
  const cEndu = cue(1, "se endureció");
  const cCal = cue(1, "Había nacido") - 4;
  const fire = ip(frame, [cQuemo, cQuemo + 10, cAgua, cAgua + 10], [0, 1, 1, 0.15]);
  const white = ip(frame, [cQuemo + 5, cAgua], [0, 1]);
  const pour = ip(frame, [cAgua, cAgua + 8, cEndu - 4, cEndu + 2], [0, 1, 1, 0]);
  const paste = ip(frame, [cAgua + 6, cEndu], [0, 1]);
  const hard = ip(frame, [cEndu, cEndu + 10], [0, 1]);
  const hammerT = frame - cEndu - 6;
  const hammerA = hammerT < 0 ? -50 : ip(hammerT % 16, [0, 5, 16], [-50, 8, -50]);
  const hit = hammerT >= 0 && hammerT % 16 >= 5 && hammerT % 16 < 7;
  const sh = shake(frame, hit ? 8 : 0);
  const rockColor = mix([160, 164, 184], [244, 241, 232], white);

  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) scale(${punchScale(frame, [cQuemo, cAgua, cCal], 0.05)})` }}>
        <Panel id="o1" bg="#3b2f6b">
          {/* cueva / noche */}
          <circle cx={880} cy={680} r={50} fill="#fff6cc" stroke={C.ink} strokeWidth={6} />
          {[150, 300, 640, 760].map((sx, i) => <circle key={sx} cx={sx} cy={640 + (i % 2) * 50} r={5} fill="white" opacity={0.7} />)}
          <rect x={40} y={1220} width={1000} height={170} fill="#7a5a43" />
          <line x1={40} y1={1220} x2={1040} y2={1220} stroke={C.ink} strokeWidth={7} />
          {/* fogata + rocas */}
          {frame < cEndu ? (
            <g>
              <g opacity={fire}>
                <Flames x={330} y={1215} frame={frame} size={1.25} />
              </g>
              <line x1={210} y1={1225} x2={450} y2={1185} stroke="#5b3a2a" strokeWidth={22} strokeLinecap="round" />
              <line x1={210} y1={1185} x2={450} y2={1225} stroke="#5b3a2a" strokeWidth={22} strokeLinecap="round" />
              <Rock x={280} y={1080} r={60} color={rockColor} seed={1} />
              <Rock x={380} y={1070} r={56} color={rockColor} seed={2} />
              <Rock x={330} y={1010} r={50} color={rockColor} seed={3} />
            </g>
          ) : null}
          {/* cubeta de agua */}
          <g transform={`translate(${ip(pour, [0, 1], [900, 760])} 900) rotate(${-pour * 75})`} opacity={ip(frame, [cAgua - 6, cAgua], [0, 1]) * (1 - hard)}>
            <path d="M-60,-70 L60,-70 L45,40 L-45,40 Z" fill="#8a5a3a" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
            <rect x={-62} y={-80} width={124} height={16} fill="#5b3a2a" stroke={C.ink} strokeWidth={5} />
          </g>
          {pour > 0.6 && frame < cEndu ? (
            <path d={`M700,900 C680,980 ${660 - paste * 20},1060 ${640},1160`} stroke="#4cc9f0" strokeWidth={22} fill="none" strokeLinecap="round" opacity={0.9} />
          ) : null}
          {/* masa de cal que se endurece */}
          <g opacity={paste}>
            <path d={`M480,1222 Q640,${1222 - 70 * paste} 800,1222 Z`} fill={hard > 0 ? LIME : "#dfe6f0"} stroke={C.ink} strokeWidth={6} />
            {hard > 0 ? <rect x={470} y={1150} width={340} height={70} rx={10} fill={LIME} stroke={C.ink} strokeWidth={7} opacity={hard} /> : null}
          </g>
          {/* martillo */}
          {frame >= cEndu + 4 ? (
            <g transform={`rotate(${hammerA} 860 1060)`}>
              <line x1={860} y1={1060} x2={700} y2={1080} stroke="#7a4e3a" strokeWidth={18} strokeLinecap="round" />
              <rect x={660} y={1040} width={60} height={90} rx={8} fill="#6f7591" stroke={C.ink} strokeWidth={6} />
            </g>
          ) : null}
        </Panel>
        <StatSticker value={9000} prefix="HACE " suffix=" AÑOS" x={540} y={640} at={10} size={70} rotate={-3} exitAt={cQuemo + 30} />
        <Tag text={white > 0.5 ? "CAL VIVA" : "PIEDRA CALIZA"} x={330} y={930} delay={cQuemo - 10} size={42} bg={C.white} color={C.ink} />
        {frame >= cCal ? (
          <div
            style={{
              position: "absolute",
              left: 540,
              top: 680,
              transform: `translate(-50%,-50%) scale(${ip(frame - cCal, [0, 6, 10], [0, 1.1, 1])}) rotate(-2deg)`,
              background: "#fff4d6",
              border: `8px solid ${C.ink}`,
              borderRadius: 24,
              boxShadow: `10px 10px 0 ${C.ink}`,
              padding: "10px 26px",
              fontFamily: TITLE_FONT,
              fontSize: 52,
              color: C.ink,
              whiteSpace: "nowrap",
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            CALIZA + FUEGO + AGUA = <span style={{ color: C.red }}>CAL</span> <CheckMark size={60} />
          </div>
        ) : null}
      </AbsoluteFill>
      <ComicBurst text="¡FSSS!" x={620} y={1010} at={cAgua + 8} size={90} hold={16} />
      <ComicBurst text="¡TOC!" x={640} y={1060} at={cEndu + 11} size={80} hold={10} rotate={6} />
      <YearTicker keys={[{ at: 0, year: 2025 }, { at: 2, year: -7000 }]} spin={22} />
      {frame < cCal ? <PopTitle text={"EL ^ORIGEN"} delay={4} size={150} top={230} exitAt={cCal - 6} /> : null}
      {frame >= cCal - 2 ? <PopTitle text={"NACE LA ^CAL"} delay={cCal} size={150} top={230} /> : null}
      <Sfx name="whoosh" at={2} />
      <Sfx name="pop" at={4} />
      <Sfx name="pop" at={10} />
      <Sfx name="whoosh" at={cQuemo} volume={0.2} />
      <Sfx name="crack" at={cAgua + 8} volume={0.2} />
      <Sfx name="crack" at={cEndu + 11} />
      <Sfx name="crack" at={cEndu + 27} volume={0.2} />
      <Sfx name="pop" at={cCal} />
    </AbsoluteFill>
  );
};
