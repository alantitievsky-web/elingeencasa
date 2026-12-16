import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, SUB_FONT, TITLE_FONT } from "../theme";
import { SCENES } from "../timeline";

/** Barra de progreso superior */
export const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = frame / (durationInFrames - 1);
  return (
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 16, background: "rgba(10,15,61,0.7)" }}>
      <div style={{ width: `${p * 100}%`, height: "100%", background: C.yellow, boxShadow: `0 0 14px ${C.yellow}` }} />
    </div>
  );
};

/** Etiqueta fija de la serie */
export const SeriesBadge: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 9, stiffness: 200 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 36,
        top: 44,
        transform: `rotate(-7deg) scale(${s})`,
        background: C.red,
        color: "white",
        fontFamily: TITLE_FONT,
        fontSize: 46,
        padding: "2px 20px",
        borderRadius: 14,
        border: `6px solid ${C.ink}`,
        boxShadow: `7px 7px 0 ${C.ink}`,
        WebkitTextStroke: `4px ${C.ink}`,
        paintOrder: "stroke fill",
        letterSpacing: 1,
      }}
    >
      HISTORIA
    </div>
  );
};

type Word = { w: string; from: number; to: number };
type Chunk = { words: Word[]; from: number; to: number };
const MAX_CHARS = 26;

const buildChunks = (fps: number): Chunk[] => {
  const chunks: Chunk[] = [];
  for (const s of SCENES) {
    const words = s.text.split(" ");
    const totalChars = words.reduce((a, w) => a + w.length + 1, 0);
    const start = s.voiceStart * fps;
    const span = (s.voiceEnd - s.voiceStart) * fps;
    let t = start;
    const timed: Word[] = words.map((w) => {
      const d = (span * (w.length + 1)) / totalChars;
      const out = { w, from: t, to: t + d };
      t += d;
      return out;
    });
    let cur: Word[] = [];
    let len = 0;
    for (const tw of timed) {
      const prevEndsSentence = cur.length > 0 && /[.?:…]$/.test(cur[cur.length - 1].w) && len > 10;
      if (cur.length && (len + tw.w.length + 1 > MAX_CHARS || prevEndsSentence)) {
        chunks.push({ words: cur, from: cur[0].from, to: tw.from });
        cur = [];
        len = 0;
      }
      cur.push(tw);
      len += tw.w.length + 1;
    }
    if (cur.length) chunks.push({ words: cur, from: cur[0].from, to: cur[cur.length - 1].to + 6 });
  }
  return chunks;
};

/** Subtítulos tipo karaoke: palabra actual en amarillo y más grande */
export const KaraokeSubtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chunk = buildChunks(fps).find((c) => frame >= c.from && frame < c.to);
  if (!chunk) return null;
  const s = spring({ frame: frame - chunk.from, fps, config: { damping: 12, stiffness: 320, mass: 0.4 } });
  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 290, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          fontFamily: SUB_FONT,
          fontWeight: 800,
          fontSize: 60,
          lineHeight: 1.2,
          textAlign: "center",
          maxWidth: 900,
          transform: `scale(${interpolate(s, [0, 1], [0.85, 1])})`,
          opacity: s,
        }}
      >
        {chunk.words.map((w, i) => {
          const active = frame >= w.from && frame < w.to;
          const done = frame >= w.to;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                margin: "0 13px",
                color: active ? C.yellow : "white",
                opacity: active || done ? 1 : 0.85,
                transform: `scale(${active ? 1.07 : 1})`,
                WebkitTextStroke: `10px ${C.ink}`,
                paintOrder: "stroke fill",
                textShadow: `4px 5px 0 ${C.ink}`,
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};
