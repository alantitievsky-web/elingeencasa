import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, TITLE_FONT } from "../theme";

/**
 * Texto grande en MAYÚSCULAS con entrada tipo "pop" palabra por palabra.
 * Marcado: *PALABRA = rojo, ^PALABRA = amarillo, "→" = flecha, "\n" = salto.
 */
type Props = {
  text: string;
  delay?: number;
  size?: number;
  top?: number;
  exitAt?: number;
  stagger?: number;
  color?: string;
};

const Arrow: React.FC<{ size: number }> = ({ size }) => (
  <svg
    width={size * 0.7}
    height={size * 0.6}
    viewBox="0 0 70 60"
    style={{ overflow: "visible", verticalAlign: "middle" }}
  >
    <path
      d="M4,22 L38,22 L38,6 L66,30 L38,54 L38,38 L4,38 Z"
      fill={C.yellow}
      stroke={C.ink}
      strokeWidth={6}
      strokeLinejoin="round"
    />
  </svg>
);

export const PopTitle: React.FC<Props> = ({
  text,
  delay = 0,
  size = 130,
  top = 150,
  exitAt,
  stagger = 3,
  color = C.white,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = text.split("\n");
  let idx = 0;

  const exit =
    exitAt === undefined
      ? 1
      : interpolate(frame, [exitAt, exitAt + 5], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 0,
        right: 0,
        padding: "0 50px",
        textAlign: "center",
        fontFamily: TITLE_FONT,
        fontSize: size,
        lineHeight: 1.02,
        textTransform: "uppercase",
        transform: `rotate(-2deg) scale(${exit})`,
        opacity: exit,
      }}
    >
      {lines.map((line, li) => (
        <div key={li} style={{ display: "block" }}>
          {line.split(" ").map((raw, wi) => {
            const i = idx++;
            const s = spring({
              frame: frame - delay - i * stagger,
              fps,
              config: { damping: 9, stiffness: 220, mass: 0.55 },
            });
            const rot = interpolate(s, [0, 1], [-14, 0]);
            let word: React.ReactNode = raw;
            let wordColor = color;
            if (raw === "→") {
              word = <Arrow size={size} />;
            } else if (raw.startsWith("*")) {
              word = raw.slice(1);
              wordColor = C.red;
            } else if (raw.startsWith("^")) {
              word = raw.slice(1);
              wordColor = C.yellow;
            }
            return (
              <span
                key={wi}
                style={{
                  display: "inline-block",
                  margin: "0 0.11em",
                  color: wordColor,
                  transform: `scale(${s}) rotate(${rot}deg)`,
                  WebkitTextStroke: `${size * 0.075}px ${C.ink}`,
                  paintOrder: "stroke fill",
                  textShadow: `${size * 0.06}px ${size * 0.07}px 0 ${C.ink}`,
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Etiqueta tipo sticker */
export const Tag: React.FC<{
  text: string;
  x: number;
  y: number;
  delay?: number;
  bg?: string;
  color?: string;
  size?: number;
  rotate?: number;
  exitAt?: number;
}> = ({
  text,
  x,
  y,
  delay = 0,
  bg = C.red,
  color = C.white,
  size = 46,
  rotate = -3,
  exitAt,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({
    frame: frame - delay,
    fps,
    config: { damping: 10, stiffness: 240, mass: 0.5 },
  });
  const exit =
    exitAt === undefined
      ? 1
      : interpolate(frame, [exitAt, exitAt + 5], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${s * exit}) rotate(${rotate}deg)`,
        background: bg,
        color,
        fontFamily: TITLE_FONT,
        fontSize: size,
        padding: `${size * 0.12}px ${size * 0.4}px`,
        borderRadius: size * 0.3,
        border: `${Math.max(4, size * 0.1)}px solid ${C.ink}`,
        boxShadow: `${size * 0.14}px ${size * 0.14}px 0 ${C.ink}`,
        whiteSpace: "nowrap",
        letterSpacing: 1,
      }}
    >
      {text}
    </div>
  );
};
