import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { HalftonePattern } from "../components/Halftone";
import { Building } from "../components/Building";
import { Sfx, StatSticker, punchScale } from "../components/Fx";
import { PopTitle } from "../components/PopTitle";
import { YearTicker } from "../components/YearTicker";
import { C, TITLE_FONT } from "../theme";
import { cue } from "../timeline";
import { CONCRETE } from "./Art";

const Card: React.FC<{ at: number; x: number; y: number; label: string; children: React.ReactNode; rot: number }> = ({ at, x, y, label, children, rot }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 9, stiffness: 220, mass: 0.6 } });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 450, height: 360, transform: `scale(${s}) rotate(${rot}deg)` }}>
      <div style={{ position: "absolute", inset: 0, transform: "translate(14px,14px)", borderRadius: 26, backgroundImage: `radial-gradient(circle, ${C.ink} 3.4px, transparent 4px)`, backgroundSize: "13px 13px" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 26, border: `9px solid ${C.ink}`, background: "#9fb4ff", overflow: "hidden" }}>
        <svg viewBox="0 0 450 360" width={450} height={360} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <HalftonePattern id={`card-${label}`} />
          </defs>
          {children}
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 74, background: C.yellow, borderTop: `7px solid ${C.ink}`, fontFamily: TITLE_FONT, fontSize: 52, textAlign: "center", lineHeight: "70px", color: C.ink }}>
          {label}
        </div>
      </div>
    </div>
  );
};

/** ESCENA 8 – HOY: el material más usado después del agua */
export const Hoy: React.FC = () => {
  const frame = useCurrentFrame();
  const cCas = cue(7, "casas") - 4;
  const cPue = cue(7, "puentes") - 4;
  const cPre = cue(7, "presas") - 4;
  const cRas = cue(7, "rascacielos") - 4;
  const grid = frame >= cCas - 6;
  return (
    <AbsoluteFill>
      <Background burst />
      <AbsoluteFill style={{ transform: `scale(${punchScale(frame, [4, cCas, cPue, cPre, cRas], 0.04)})` }}>
        {!grid ? (
          <StatSticker value={2} prefix="#" label="DESPUÉS DEL AGUA" x={540} y={900} at={8} size={230} rotate={-3} />
        ) : null}
        {grid ? (
          <>
            <Card at={cCas} x={70} y={560} label="CASAS" rot={-3}>
              <rect x={0} y={270} width={450} height={20} fill="#5f8f4e" />
              <rect x={130} y={150} width={190} height={130} fill={CONCRETE} stroke={C.ink} strokeWidth={7} />
              <path d="M110,155 L225,70 L340,155 Z" fill={C.red} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
              <rect x={200} y={210} width={50} height={70} fill={C.ink} />
              <rect x={150} y={180} width={36} height={32} fill="#bfe3ff" stroke={C.ink} strokeWidth={4} />
              <rect x={264} y={180} width={36} height={32} fill="#bfe3ff" stroke={C.ink} strokeWidth={4} />
            </Card>
            <Card at={cPue} x={560} y={560} label="PUENTES" rot={3}>
              <rect x={0} y={210} width={450} height={80} fill="#4cc9f0" />
              <path d="M0,150 L450,150 L450,175 L400,175 Q225,40 50,175 L0,175 Z" fill={CONCRETE} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
              <rect x={50} y={175} width={30} height={110} fill={CONCRETE} stroke={C.ink} strokeWidth={6} />
              <rect x={370} y={175} width={30} height={110} fill={CONCRETE} stroke={C.ink} strokeWidth={6} />
            </Card>
            <Card at={cPre} x={70} y={960} label="PRESAS" rot={2}>
              <rect x={0} y={90} width={220} height={200} fill="#2f5fe6" />
              <path d="M200,60 L260,60 L320,290 L180,290 Z" fill={CONCRETE} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
              <rect x={320} y={250} width={130} height={40} fill="#4cc9f0" />
              <path d="M300,230 Q330,250 340,280" stroke="white" strokeWidth={8} fill="none" />
            </Card>
            <Card at={cRas} x={560} y={960} label="RASCACIELOS" rot={-2}>
              <Building x={140} y={290} w={90} h={170} dotsId="card-RASCACIELOS" color={CONCRETE} />
              <Building x={250} y={290} w={110} h={250} dotsId="card-RASCACIELOS" color="#e9ecff" antenna />
              <Building x={360} y={290} w={80} h={140} dotsId="card-RASCACIELOS" color={CONCRETE} />
            </Card>
          </>
        ) : null}
      </AbsoluteFill>
      <YearTicker keys={[{ at: 0, year: 1867 }, { at: 2, year: "HOY" }]} />
      <PopTitle text={"EL MATERIAL\nMÁS ^USADO"} delay={4} size={124} top={215} />
      <Sfx name="whoosh" at={2} />
      <Sfx name="pop" at={4} />
      <Sfx name="boom" at={8} volume={0.25} />
      {[cCas, cPue, cPre, cRas].map((c) => (
        <Sfx key={c} name="pop" at={c} />
      ))}
    </AbsoluteFill>
  );
};
