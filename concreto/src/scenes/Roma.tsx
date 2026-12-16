import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { ComicBurst, Flash, PopMark, Sfx, StatSticker, ip, punchScale } from "../components/Fx";
import { PopTitle, Tag } from "../components/PopTitle";
import { YearTicker } from "../components/YearTicker";
import { C, TITLE_FONT } from "../theme";
import { cue } from "../timeline";
import { CONCRETE, LIME, Pantheon, Volcano } from "./Art";
import { Panel } from "./Panel";

const Item: React.FC<{ at: number; text: string; color: string; y: number }> = ({ at, text, color, y }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 9, stiffness: 240, mass: 0.5 } });
  return (
    <div style={{ position: "absolute", left: 110, top: y, transform: `scale(${s}) rotate(${(1 - s) * -20}deg)`, transformOrigin: "left center", display: "flex", alignItems: "center", gap: 18, fontFamily: TITLE_FONT, fontSize: 70, color: C.ink }}>
      <div style={{ width: 66, height: 66, borderRadius: 33, background: color, border: `6px solid ${C.ink}` }} />
      {text}
    </div>
  );
};

/** ESCENA 4 – ROMA: cal + ceniza volcánica, concreto que se repara solo, el Panteón */
export const Roma: React.FC = () => {
  const frame = useCurrentFrame();
  const cMez = cue(3, "mezclaron") - 2;
  const cCen = cue(3, "ceniza");
  const cRep = cue(3, "que hasta") - 4;
  const cPan = cue(3, "El Panteón") - 6;
  const phase = frame < cRep ? 0 : frame < cPan ? 1 : 2;
  const heal = ip(frame, [cRep + 12, cPan - 6], [0, 1]);
  const crack = `M560,760 L520,840 L575,900 L515,990 L560,1060 L530,1140`;

  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ transform: `scale(${punchScale(frame, [4, cRep, cPan], 0.05)})` }}>
        {phase === 0 ? (
          <>
            <Panel id="ro1" bg="#fff4d6">
              <rect x={40} y={580} width={1000} height={130} fill="#8a1d1d" />
              <Volcano x={830} y={1330} frame={frame} s={0.95} />
            </Panel>
            <div style={{ position: "absolute", left: 0, right: 0, top: 600, textAlign: "center", fontFamily: TITLE_FONT, fontSize: 76, color: C.yellow, WebkitTextStroke: `6px ${C.ink}`, paintOrder: "stroke fill" }}>
              RECETA ROMANA
            </div>
            <Item at={cMez} text="CAL" color={LIME} y={790} />
            <Item at={cCen} text="+ CENIZA" color="#7d7f99" y={920} />
            <Item at={cCen + 6} text="VOLCÁNICA" color="#7d7f99" y={1030} />
            <Item at={cCen + 22} text="+ AGUA" color="#4cc9f0" y={1160} />
          </>
        ) : phase === 1 ? (
          <Panel id="ro2" bg="#5f7dff">
            <rect x={240} y={700} width={600} height={520} rx={20} fill={CONCRETE} stroke={C.ink} strokeWidth={9} />
            {Array.from({ length: 14 }).map((_, i) => (
              <circle key={i} cx={290 + ((i * 97) % 500)} cy={750 + ((i * 61) % 420)} r={12 + (i % 3) * 5} fill={LIME} stroke={C.ink} strokeWidth={3} />
            ))}
            <path d={crack} fill="none" stroke={C.ink} strokeWidth={30 * (1 - heal) + 2} strokeLinecap="round" strokeLinejoin="round" />
            <path d={crack} fill="none" stroke={LIME} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={600} strokeDashoffset={600 * (1 - heal)} />
            {heal > 0.95 ? <circle cx={545} cy={950} r={ip(frame - cPan + 6, [-10, 0], [80, 200])} fill="none" stroke={C.yellow} strokeWidth={8} opacity={0.6} /> : null}
          </Panel>
        ) : (
          <Panel id="ro3" bg="#7fb2ff">
            <rect x={40} y={1250} width={1000} height={140} fill="#c9b48a" />
            <line x1={40} y1={1250} x2={1040} y2={1250} stroke={C.ink} strokeWidth={7} />
            <Pantheon x={540} base={1250} s={1.35} dotsId="ro3-dots" />
          </Panel>
        )}
        {phase === 1 ? <Tag text="¡SE REPARA SOLO!" x={540} y={1300} delay={cRep + 10} size={64} bg={C.yellow} color={C.ink} /> : null}
        {phase === 2 ? (
          <>
            <Tag text="PANTEÓN · ROMA" x={540} y={640} delay={cPan + 2} size={50} bg={C.white} color={C.ink} />
            <StatSticker value={1900} prefix="+" suffix=" AÑOS" label="Y SIGUE EN PIE" x={540} y={1320} at={cPan + 10} size={80} rotate={-3} />
            <PopMark ok x={900} y={760} at={cPan + 24} size={120} />
          </>
        ) : null}
      </AbsoluteFill>
      {phase === 1 ? <ComicBurst text="¡WOW!" x={830} y={720} at={cRep + 30} size={80} hold={20} /> : null}
      <YearTicker keys={[{ at: 0, year: 200 }, { at: 2, year: 126 }]} />
      <PopTitle text={"ROMA SUBE\nDE ^NIVEL"} delay={4} size={124} top={215} />
      <Flash at={cRep} />
      <Flash at={cPan} />
      <Sfx name="whoosh" at={2} />
      <Sfx name="pop" at={4} />
      <Sfx name="pop" at={cMez} />
      <Sfx name="pop" at={cCen} />
      <Sfx name="pop" at={cCen + 22} />
      <Sfx name="boom" at={cRep} volume={0.25} />
      <Sfx name="pop" at={cRep + 30} />
      <Sfx name="whoosh" at={cPan - 2} />
      <Sfx name="pop" at={cPan + 10} />
      <Sfx name="pop" at={cPan + 24} />
    </AbsoluteFill>
  );
};
