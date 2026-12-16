import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, SUB_FONT } from "../theme";
import { SCENES } from "../timeline";

type Chunk = { text: string; from: number; to: number };

const MAX_CHARS = 30;

/** Divide la voz de cada escena en bloques cortos y los reparte en el tiempo de la escena. */
const buildChunks = (fps: number): Chunk[] => {
  const out: Chunk[] = [];
  for (const scene of SCENES) {
    const words = scene.voice.split(" ");
    const groups: string[] = [];
    let cur = "";
    for (const w of words) {
      const next = cur ? `${cur} ${w}` : w;
      const breakAfterPunct = /[.,:?…]$/.test(cur) && cur.length > 14;
      if ((next.length > MAX_CHARS || breakAfterPunct) && cur) {
        groups.push(cur);
        cur = w;
      } else {
        cur = next;
      }
    }
    if (cur) groups.push(cur);

    const start = scene.voiceStart * fps;
    const end = scene.voiceEnd * fps;
    const total = groups.reduce((a, g) => a + g.length, 0);
    let t = start;
    for (const g of groups) {
      const len = ((end - start) * g.length) / total;
      out.push({ text: g, from: Math.round(t), to: Math.round(t + len) });
      t += len;
    }
  }
  return out;
};

export const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chunks = buildChunks(fps);
  const current = chunks.find((c) => frame >= c.from && frame < c.to);
  if (!current) return null;

  const s = spring({
    frame: frame - current.from,
    fps,
    config: { damping: 12, stiffness: 300, mass: 0.4 },
  });
  const scale = interpolate(s, [0, 1], [0.85, 1]);

  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        bottom: 300,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          fontFamily: SUB_FONT,
          fontWeight: 800,
          fontSize: 54,
          lineHeight: 1.18,
          color: C.white,
          textAlign: "center",
          background: "rgba(10,15,61,0.82)",
          border: `5px solid ${C.ink}`,
          borderRadius: 22,
          padding: "14px 30px",
          maxWidth: 920,
          transform: `scale(${scale})`,
          opacity: s,
          boxShadow: `8px 8px 0 rgba(10,15,61,0.6)`,
        }}
      >
        {current.text}
      </div>
    </div>
  );
};
