import { Easing, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, TITLE_FONT } from "../theme";
import { ip } from "./Fx";

/** Un año (negativo = a.C.) o una etiqueta ("HOY", "FUTURO") */
export type Era = number | string;
export type YearKey = { at: number; year: Era };

const fmt = (y: number) => {
  const r = Math.round(y);
  if (r < 0) return `${Math.abs(r)} a.C.`;
  if (r < 1000) return `${r} d.C.`;
  return `${r}`;
};

/** Contador de años tipo máquina del tiempo: gira de una época a otra */
export const YearTicker: React.FC<{ keys: YearKey[]; spin?: number }> = ({ keys, spin = 18 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 10, stiffness: 220 } });
  // última clave alcanzada
  let i = 0;
  for (let k = 0; k < keys.length; k++) if (frame >= keys[k].at) i = k;
  const cur = keys[i];
  const prev = i > 0 ? keys[i - 1] : undefined;
  let label: string;
  let moving = false;
  if (typeof cur.year === "string") {
    label = cur.year;
  } else if (prev && typeof prev.year === "number" && frame < cur.at + spin) {
    const v = ip(frame - cur.at, [0, spin], [prev.year, cur.year], Easing.out(Easing.cubic));
    label = fmt(v);
    moving = true;
  } else {
    label = fmt(cur.year);
  }
  const jitter = moving ? Math.sin(frame * 3) * 4 : 0;
  const bump = ip(frame - cur.at, [0, 3, 12], [1, 1.12, 1]);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 58,
        display: "flex",
        justifyContent: "center",
        transform: `scale(${pop * bump})`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
          background: C.ink,
          border: `7px solid ${C.yellow}`,
          borderRadius: 26,
          padding: "2px 30px 4px",
          boxShadow: `8px 8px 0 rgba(0,0,0,0.45)`,
          fontFamily: TITLE_FONT,
        }}
      >
        <svg width={52} height={52} viewBox="0 0 52 52">
          <circle cx={26} cy={26} r={22} fill="none" stroke={C.yellow} strokeWidth={6} />
          <line x1={26} y1={26} x2={26} y2={12} stroke={C.yellow} strokeWidth={6} strokeLinecap="round" transform={`rotate(${frame * (moving ? 40 : 6)} 26 26)`} />
          <line x1={26} y1={26} x2={36} y2={26} stroke={C.yellow} strokeWidth={6} strokeLinecap="round" />
        </svg>
        <div style={{ fontSize: 88, lineHeight: 1.08, color: C.yellow, minWidth: 250, textAlign: "center", transform: `translateY(${jitter}px)`, filter: moving ? "blur(1.2px)" : "none" }}>
          {label}
        </div>
      </div>
    </div>
  );
};
