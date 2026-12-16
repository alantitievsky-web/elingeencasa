import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import { C, TITLE_FONT } from "../theme";

/** interpolate con clamp */
export const ip = (
  frame: number,
  input: number[],
  output: number[],
  easing?: (t: number) => number,
) =>
  interpolate(frame, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/** Golpe de zoom (1 → 1.08 → 1) en cada frame indicado */
export const punchScale = (frame: number, at: number[], amount = 0.08) =>
  1 +
  at.reduce(
    (acc, f) => acc + ip(frame - f, [0, 3, 14], [0, amount, 0], Easing.out(Easing.quad)),
    0,
  );

/** Efecto de sonido. Volumen bajo para quedar ~-12 dB respecto a la voz. */
export const Sfx: React.FC<{ name: "whoosh" | "boom" | "pop" | "crack" | "alarma"; at: number; volume?: number }> = ({
  name,
  at,
  volume = 0.28,
}) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={40} layout="none" name={`sfx-${name}`}>
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
  </Sequence>
);

/** Destello blanco de 3 frames */
export const Flash: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const o = ip(frame - at, [0, 1, 3], [0, 0.9, 0]);
  if (o <= 0) return null;
  return <AbsoluteFill style={{ backgroundColor: "white", opacity: o }} />;
};

const starPath = (n: number, r1: number, r2: number, sx = 1.25, sy = 0.85) =>
  Array.from({ length: n * 2 })
    .map((_, i) => {
      const a = (i / (n * 2)) * Math.PI * 2;
      const r = i % 2 === 0 ? r1 : r2;
      return `${i === 0 ? "M" : "L"}${(Math.cos(a) * r * sx).toFixed(1)},${(Math.sin(a) * r * sy).toFixed(1)}`;
    })
    .join(" ") + " Z";

/** Onomatopeya de cómic con estallido amarillo */
export const ComicBurst: React.FC<{
  text: string;
  x: number;
  y: number;
  at: number;
  size?: number;
  hold?: number;
  rotate?: number;
}> = ({ text, x, y, at, size = 130, hold = 26, rotate = -8 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - at;
  if (t < 0 || t > hold + 6) return null;
  const s = spring({ frame: t, fps, config: { damping: 7, stiffness: 300, mass: 0.5 } });
  const out = ip(t, [hold, hold + 6], [1, 0]);
  const r = size * 1.6;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 0,
        height: 0,
        transform: `scale(${s * out}) rotate(${rotate + Math.sin(t * 0.8) * 2}deg)`,
      }}
    >
      <svg width={r * 3} height={r * 2.2} viewBox={`${-r * 1.5} ${-r * 1.1} ${r * 3} ${r * 2.2}`} style={{ position: "absolute", left: -r * 1.5, top: -r * 1.1, overflow: "visible" }}>
        <path d={starPath(14, r, r * 0.66)} fill={C.yellow} stroke={C.ink} strokeWidth={size * 0.08} strokeLinejoin="round" />
      </svg>
      <div
        style={{
          position: "absolute",
          left: -500,
          width: 1000,
          top: -size * 0.62,
          textAlign: "center",
          fontFamily: TITLE_FONT,
          fontSize: size,
          lineHeight: 1.1,
          color: C.red,
          WebkitTextStroke: `${size * 0.09}px ${C.ink}`,
          paintOrder: "stroke fill",
          textShadow: `${size * 0.06}px ${size * 0.07}px 0 ${C.ink}`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Palomita dibujada en SVG */
export const CheckMark: React.FC<{ size?: number }> = ({ size = 90 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible", display: "block" }}>
    <circle cx={50} cy={50} r={46} fill={C.green} stroke={C.ink} strokeWidth={8} />
    <path d="M27,52 L44,69 L75,34" fill="none" stroke="white" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Tache dibujado en SVG */
export const CrossMark: React.FC<{ size?: number }> = ({ size = 90 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible", display: "block" }}>
    <circle cx={50} cy={50} r={46} fill={C.red} stroke={C.ink} strokeWidth={8} />
    <path d="M32,32 L68,68 M68,32 L32,68" fill="none" stroke="white" strokeWidth={13} strokeLinecap="round" />
  </svg>
);

/** Marca que aparece con pop en una posición absoluta */
export const PopMark: React.FC<{ ok: boolean; x: number; y: number; at: number; size?: number }> = ({ ok, x, y, at, size = 100 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 8, stiffness: 260, mass: 0.5 } });
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, transform: `scale(${s}) rotate(${(1 - s) * -40}deg)` }}>
      {ok ? <CheckMark size={size} /> : <CrossMark size={size} />}
    </div>
  );
};

/** Contador circular de la cuenta (#1, #2, #3) */
export const CountBadge: React.FC<{ n: number; at?: number; color?: string; y?: number }> = ({
  n,
  at = 0,
  color = C.red,
  y = 175,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 6, stiffness: 280, mass: 0.6 } });
  const sh = ip(frame - at, [0, 4, 14], [0, 10, 0]);
  return (
    <div
      style={{
        position: "absolute",
        left: 540 - 85 + Math.sin(frame * 2.1) * sh,
        top: y - 85,
        width: 170,
        height: 170,
        borderRadius: 85,
        background: color,
        border: `9px solid ${C.ink}`,
        boxShadow: `10px 10px 0 ${C.ink}`,
        transform: `scale(${s}) rotate(${(1 - s) * 180 - 6}deg)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: TITLE_FONT,
        fontSize: 112,
        color: "white",
        WebkitTextStroke: `8px ${C.ink}`,
        paintOrder: "stroke fill",
      }}
    >
      #{n}
    </div>
  );
};

/** Sticker con cifra grande que cuenta desde 0 */
export const StatSticker: React.FC<{
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label?: string;
  x: number;
  y: number;
  at: number;
  bg?: string;
  color?: string;
  size?: number;
  rotate?: number;
  exitAt?: number;
  count?: boolean;
}> = ({ value, decimals = 0, prefix = "", suffix = "", label, x, y, at, bg = C.yellow, color = C.ink, size = 150, rotate = -4, exitAt, count = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 8, stiffness: 240, mass: 0.6 } });
  const v = count ? ip(frame - at, [0, 18], [0, value], Easing.out(Easing.cubic)) : value;
  const out = exitAt === undefined ? 1 : ip(frame, [exitAt, exitAt + 5], [1, 0]);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${s * out}) rotate(${rotate}deg)`,
        background: bg,
        border: `9px solid ${C.ink}`,
        borderRadius: 34,
        boxShadow: `12px 12px 0 ${C.ink}`,
        padding: "6px 36px 12px",
        textAlign: "center",
        fontFamily: TITLE_FONT,
        color,
        whiteSpace: "nowrap",
      }}
    >
      <div style={{ fontSize: size, lineHeight: 1.05 }}>
        {prefix}
        {v.toFixed(decimals)}
        {suffix}
      </div>
      {label ? <div style={{ fontSize: size * 0.32, lineHeight: 1 }}>{label}</div> : null}
    </div>
  );
};

/** Pantalla dividida MAL / BIEN */
export const SplitScreen: React.FC<{
  at: number;
  left: React.ReactNode;
  right: React.ReactNode;
  top?: number;
  height?: number;
  markAt?: number;
}> = ({ at, left, right, top = 640, height = 700, markAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sl = spring({ frame: frame - at, fps, config: { damping: 13, stiffness: 200 } });
  const sr = spring({ frame: frame - at - 4, fps, config: { damping: 13, stiffness: 200 } });
  const m = markAt ?? at + 30;
  const panel = (ok: boolean, content: React.ReactNode, s: number, x: number) => (
    <div
      style={{
        position: "absolute",
        left: x,
        top,
        width: 480,
        height,
        transform: `translateX(${(1 - s) * (ok ? 700 : -700)}px) rotate(${ok ? 1.2 : -1.2}deg)`,
      }}
    >
      <div style={{ position: "absolute", inset: 0, transform: "translate(14px,14px)", borderRadius: 28, backgroundImage: `radial-gradient(circle, ${C.ink} 3.4px, transparent 4px)`, backgroundSize: "13px 13px" }} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 28,
          border: `9px solid ${C.ink}`,
          overflow: "hidden",
          background: ok ? "#1f7a4a" : "#8a1d1d",
        }}
      >
        <svg viewBox="0 0 480 700" width={480} height={height} style={{ position: "absolute", top: 0, left: 0 }}>
          {content}
        </svg>
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 92,
            background: ok ? C.green : C.red,
            borderBottom: `8px solid ${C.ink}`,
            fontFamily: TITLE_FONT,
            fontSize: 70,
            color: "white",
            textAlign: "center",
            lineHeight: "88px",
            WebkitTextStroke: `6px ${C.ink}`,
            paintOrder: "stroke fill",
          }}
        >
          {ok ? "BIEN" : "MAL"}
        </div>
      </div>
      <div style={{ position: "absolute", left: 180, top: -66 }}>
        <PopMarkInline ok={ok} at={m + (ok ? 6 : 0)} />
      </div>
    </div>
  );
  return (
    <>
      {panel(false, left, sl, 40)}
      {panel(true, right, sr, 560)}
    </>
  );
};

const PopMarkInline: React.FC<{ ok: boolean; at: number }> = ({ ok, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 8, stiffness: 260, mass: 0.5 } });
  return <div style={{ transform: `scale(${s}) rotate(${(1 - s) * -40}deg)` }}>{ok ? <CheckMark size={120} /> : <CrossMark size={120} />}</div>;
};
