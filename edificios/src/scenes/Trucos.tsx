import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { Building } from "../components/Building";
import { CheckMark, CountBadge, Sfx, SplitScreen, ip, punchScale } from "../components/Fx";
import { HalftonePattern } from "../components/Halftone";
import { PopTitle, Tag } from "../components/PopTitle";
import { C, TITLE_FONT, shake } from "../theme";
import { cue } from "../timeline";

const label = (text: string, y = 670) => (
  <text x={240} y={y} textAnchor="middle" fontFamily={TITLE_FONT} fontSize={40} fill="white" stroke={C.ink} strokeWidth={6} paintOrder="stroke">
    {text}
  </text>
);

const Supports = () => (
  <g>
    <rect x={30} y={430} width={70} height={130} fill="#6b5ca5" stroke={C.ink} strokeWidth={6} />
    <rect x={380} y={430} width={70} height={130} fill="#6b5ca5" stroke={C.ink} strokeWidth={6} />
  </g>
);

const Weight: React.FC<{ y: number }> = ({ y }) => (
  <g transform={`translate(240 ${y})`}>
    <path d="M-50,0 L-36,-70 L36,-70 L50,0 Z" fill="#3a3f6b" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    <text x={0} y={-20} textAnchor="middle" fontFamily={TITLE_FONT} fontSize={34} fill="white">
      TON
    </text>
  </g>
);


const Ground: React.FC<{ gx?: number }> = ({ gx = 0 }) => (
  <g transform={`translate(${gx} 0)`}>
    <rect x={-60} y={580} width={600} height={140} fill="#6b5ca5" stroke={C.ink} strokeWidth={6} />
    {[0, 1, 2, 3].map((i) => (
      <line key={i} x1={i * 140} y1={600} x2={i * 140 + 60} y2={640} stroke="rgba(10,15,61,0.4)" strokeWidth={6} />
    ))}
  </g>
);

const Brace: React.FC<{ sway: number; damper: number }> = ({ sway, damper }) => (
  <g transform={`translate(240 580) skewX(${sway})`}>
    <line x1={-85} y1={-20} x2={85} y2={-300} stroke={C.ink} strokeWidth={10} />
    <line x1={85} y1={-20} x2={-85} y2={-300} stroke={C.ink} strokeWidth={10} />
    <rect x={-26} y={-176 + damper} width={52} height={32} rx={8} fill={C.red} stroke={C.ink} strokeWidth={5} />
  </g>
);

/** ESCENA 6 – TRUCOS: dúctil, aisladores, amortiguadores */
export const Trucos: React.FC = () => {
  const frame = useCurrentFrame();
  const c1 = cue(5, "Uno:") - 4;
  const c2 = cue(5, "Dos:") - 4;
  const c3 = cue(5, "Tres:") - 4;
  const seg = frame < c1 ? 0 : frame < c2 ? 1 : frame < c3 ? 2 : 3;
  const t = frame - [0, c1, c2, c3][seg];
  const sh = shake(frame, seg === 1 ? ip(t, [18, 20, 30], [0, 12, 0]) : 0);

  let split: React.ReactNode = null;
  if (seg === 1) {
    const drop = ip(t, [0, 10], [-300, 0]);
    const brk = ip(t, [18, 26], [0, 30]);
    const sag = ip(t, [10, 42], [0, 120]);
    split = (
      <SplitScreen
        key="s1"
        at={c1}
        markAt={c1 + 26}
        left={
          <g>
            <Supports />
            <g transform={`rotate(${brk} 65 405)`}>
              <rect x={40} y={380} width={200} height={50} fill={C.concrete} stroke={C.ink} strokeWidth={6} />
            </g>
            <g transform={`rotate(${-brk} 415 405)`}>
              <rect x={240} y={380} width={200} height={50} fill={C.concrete} stroke={C.ink} strokeWidth={6} />
            </g>
            {brk > 0 ? <path d="M240,370 L228,395 L250,410 L236,440" fill="none" stroke={C.ink} strokeWidth={6} /> : null}
            <g transform={`translate(0 ${brk * 6})`}>
              <Weight y={380 + drop} />
            </g>
            {label("CONCRETO SOLO")}
          </g>
        }
        right={
          <g>
            <Supports />
            <path d={`M40,405 Q240,${405 + sag * 2} 440,405`} fill="none" stroke={C.ink} strokeWidth={42} strokeLinecap="round" />
            <path d={`M40,405 Q240,${405 + sag * 2} 440,405`} fill="none" stroke={C.steel} strokeWidth={26} strokeLinecap="round" />
            <Weight y={380 + drop + sag} />
            {label("ACERO: SE DOBLA")}
          </g>
        }
      />
    );
  } else if (seg === 2) {
    const gx = Math.sin(t * 0.45) * 36 * ip(t, [4, 14], [0, 1]);
    split = (
      <SplitScreen
        key="s2"
        at={c2}
        markAt={c2 + 28}
        left={
          <g>
            <defs>
              <HalftonePattern id="t2l" />
            </defs>
            <Ground gx={gx} />
            <Building x={240 + gx} y={580} w={180} h={330} dotsId="t2l" color="#e9ecff" sway={Math.sin(t * 0.45 - 0.6) * 11 * ip(t, [4, 14], [0, 1])} />
            {label("PEGADO AL SUELO", 680)}
          </g>
        }
        right={
          <g>
            <defs>
              <HalftonePattern id="t2r" />
            </defs>
            <Ground gx={gx} />
            {[-60, 0, 60].map((dx) => (
              <path key={dx} d={`M${240 + dx - 22 + gx},580 L${240 + dx + 22 + gx},580 L${240 + dx + 22 + gx * 0.1},540 L${240 + dx - 22 + gx * 0.1},540 Z`} fill="#2a2a2a" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
            ))}
            <Building x={240 + gx * 0.1} y={540} w={180} h={310} dotsId="t2r" color="#e9ecff" sway={Math.sin(t * 0.45) * 1} />
            {label("AISLADORES DE HULE", 680)}
          </g>
        }
      />
    );
  } else if (seg === 3) {
    const base = Math.sin(t * 0.42) * 10 * ip(t, [2, 10], [0, 1]);
    const damped = base * Math.exp(-Math.max(0, t - 10) / 20);
    split = (
      <SplitScreen
        key="s3"
        at={c3}
        markAt={c3 + 30}
        left={
          <g>
            <defs>
              <HalftonePattern id="t3l" />
            </defs>
            <Ground />
            <Building x={240} y={580} w={180} h={330} dotsId="t3l" color="#ffe9b0" sway={base} />
            {label("SIGUE Y SIGUE", 680)}
          </g>
        }
        right={
          <g>
            <defs>
              <HalftonePattern id="t3r" />
            </defs>
            <Ground />
            <Building x={240} y={580} w={180} h={330} dotsId="t3r" color="#ffe9b0" sway={damped} />
            <Brace sway={damped} damper={damped * 1.5} />
            {label("SE FRENA RÁPIDO", 680)}
          </g>
        }
      />
    );
  }

  const tags = ["", "DÚCTIL", "AISLADORES", "AMORTIGUADORES"];
  const starts = [0, c1, c2, c3];

  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) scale(${punchScale(frame, [4, c1, c2, c3], 0.05)})` }}>
        {seg === 0 ? (
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `scale(${ip(frame, [0, 8], [0.3, 1])})` }}>
            <CheckMark size={420} />
          </AbsoluteFill>
        ) : null}
        {split}
        {seg > 0 ? <Tag key={`tag${seg}`} text={tags[seg]} x={540} y={575} delay={starts[seg] + 4} size={64} bg="#1f9d55" rotate={-3} /> : null}
      </AbsoluteFill>
      {seg > 0 ? <CountBadge key={`cb${seg}`} n={seg} at={starts[seg]} color="#1f9d55" /> : null}
      <PopTitle text="ASÍ ^AGUANTAN" delay={2} size={140} top={290} />
      <Sfx name="pop" at={2} />
      {[c1, c2, c3].map((c, i) => (
        <React.Fragment key={i}>
          <Sfx name="whoosh" at={c - 3} />
          <Sfx name="pop" at={c + 4} />
          <Sfx name="pop" at={c + 26 + i * 2} />
        </React.Fragment>
      ))}
      <Sfx name="crack" at={c1 + 18} />
    </AbsoluteFill>
  );
};
