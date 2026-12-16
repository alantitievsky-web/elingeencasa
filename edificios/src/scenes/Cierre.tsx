import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { Sfx, ip } from "../components/Fx";
import { PopTitle } from "../components/PopTitle";
import { C, TITLE_FONT } from "../theme";
import { Street } from "./Street";
import { SCENES } from "../timeline";

/** CIERRE: alerta sísmica + "parte 3", y regresa a la calle del gancho (bucle) */
export const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = Math.round((SCENES[7].end - SCENES[7].start) * fps);
  const loopStart = durationInFrames - 20;
  const q = spring({ frame: frame - 8, fps, config: { damping: 6, stiffness: 200, mass: 0.6 } });
  const sec = Math.max(0, 60 - Math.floor(frame / fps));
  const tick = spring({ frame: frame % fps, fps, config: { damping: 8, stiffness: 300, mass: 0.4 } });
  const blink = Math.floor(frame / 6) % 2 === 0;

  return (
    <AbsoluteFill>
      <Background burst />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute" }}>
        <rect x={322} y={860} width={26} height={460} fill={C.ink} />
        <rect x={250} y={1300} width={170} height={30} rx={10} fill={C.ink} />
        <g transform={`translate(335 820) scale(${1.7 + Math.abs(Math.sin(frame * 0.5)) * 0.12})`}>
          <path d="M-10,-26 L34,-54 L34,54 L-10,26 Z" fill="#b8c2ff" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <rect x={-44} y={-26} width={36} height={52} rx={6} fill="#8592e6" stroke={C.ink} strokeWidth={6} />
          <circle cx={-26} cy={-40} r={10} fill={blink ? C.red : "#7a1a14"} stroke={C.ink} strokeWidth={3} />
        </g>
        {[0, 1, 2].map((i) => {
          const t = ((frame + i * 8) % 24) / 24;
          const r = 90 + t * 220;
          return (
            <path
              key={i}
              d={`M${400 + Math.cos(-0.75) * r},${820 + Math.sin(-0.75) * r} A${r},${r} 0 0 1 ${400 + Math.cos(0.75) * r},${820 + Math.sin(0.75) * r}`}
              fill="none"
              stroke={C.red}
              strokeWidth={16}
              strokeLinecap="round"
              opacity={1 - t}
            />
          );
        })}
      </svg>
      {/* cuenta regresiva */}
      <div
        style={{
          position: "absolute",
          left: 640,
          top: 640,
          width: 280,
          height: 280,
          borderRadius: 140,
          background: C.white,
          border: `12px solid ${C.red}`,
          boxShadow: `12px 12px 0 ${C.ink}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: TITLE_FONT,
          fontSize: 170,
          color: C.red,
          transform: `scale(${0.85 + tick * 0.15})`,
        }}
      >
        {sec}
      </div>
      <div
        style={{
          position: "absolute",
          left: 600,
          width: 360,
          top: 960 + Math.sin(frame * 0.25) * 14,
          textAlign: "center",
          fontFamily: TITLE_FONT,
          fontSize: 300,
          lineHeight: 1,
          color: C.yellow,
          WebkitTextStroke: `18px ${C.ink}`,
          paintOrder: "stroke fill",
          textShadow: `14px 16px 0 ${C.ink}`,
          transform: `scale(${q}) rotate(${Math.sin(frame * 0.2) * 8}deg)`,
        }}
      >
        ?
      </div>
      <PopTitle text={"¿QUÉ HACER CUANDO\nSUENA LA *ALERTA?"} delay={2} size={112} top={250} stagger={2} />
      {/* regreso a la calle del inicio para el bucle */}
      {frame >= loopStart ? (
        <AbsoluteFill style={{ opacity: ip(frame, [loopStart, durationInFrames - 2], [0, 1]) }}>
          <Background />
          <Street id="loop" frame={0} collapse={0} cracks={0} shakeAmt={0} dust={0} />
        </AbsoluteFill>
      ) : null}
      <Sfx name="alarma" at={2} volume={0.22} />
      <Sfx name="alarma" at={32} volume={0.22} />
      <Sfx name="pop" at={8} />
    </AbsoluteFill>
  );
};
