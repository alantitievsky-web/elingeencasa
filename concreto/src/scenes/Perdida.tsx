import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { ComicBurst, Sfx, StatSticker, ip, punchScale } from "../components/Fx";
import { PopTitle } from "../components/PopTitle";
import { YearTicker } from "../components/YearTicker";
import { C, TITLE_FONT } from "../theme";
import { cue } from "../timeline";
import { Panel } from "./Panel";

/** ESCENA 5 – LA RECETA SE PERDIÓ (Edad Media) */
export const Perdida: React.FC = () => {
  const frame = useCurrentFrame();
  const cOlv = cue(4, "se olvidó") - 4;
  const burn = ip(frame, [cOlv, cOlv + 18], [0, 1]);
  const pieces = Array.from({ length: 12 });
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ transform: `scale(${punchScale(frame, [4, cOlv], 0.06)})` }}>
        <Panel id="pe" bg="#2b2a4a">
          {/* castillo de piedra al fondo */}
          <path d="M120,1380 L120,980 L170,980 L170,940 L210,940 L210,980 L250,980 L250,940 L290,940 L290,980 L330,980 L330,1100 L750,1100 L750,980 L790,980 L790,940 L830,940 L830,980 L870,980 L870,940 L910,940 L910,980 L960,980 L960,1380 Z" fill="#4a4870" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          <path d="M490,1380 L490,1250 Q540,1200 590,1250 L590,1380 Z" fill={C.ink} />
          {/* telarañas */}
          <path d="M40,580 L200,580 M40,580 L40,740 M40,580 L170,710 M70,610 Q100,600 120,580 M40,650 Q90,640 130,670" stroke="rgba(255,255,255,0.6)" strokeWidth={4} fill="none" />
        </Panel>
        {/* pergamino con la receta que se desvanece */}
        <div
          style={{
            position: "absolute",
            left: 290,
            top: 640,
            width: 500,
            height: 360,
            background: "#f4e3b5",
            border: `8px solid ${C.ink}`,
            borderRadius: 18,
            boxShadow: `10px 10px 0 ${C.ink}`,
            transform: `rotate(-4deg) scale(${1 - burn * 0.25})`,
            opacity: 1 - burn,
            fontFamily: TITLE_FONT,
            color: "#7a4e3a",
            textAlign: "center",
            padding: 24,
            fontSize: 54,
            lineHeight: 1.2,
            WebkitMaskImage: `linear-gradient(0deg, transparent ${burn * 100}%, black ${burn * 100 + 10}%)`,
            maskImage: `linear-gradient(0deg, transparent ${burn * 100}%, black ${burn * 100 + 10}%)`,
          }}
        >
          RECETA ROMANA
          <div style={{ fontSize: 44, color: C.ink }}>CAL + CENIZA + AGUA</div>
          <div style={{ fontSize: 38, color: "#7a4e3a" }}>~ IMPERIVM ~</div>
        </div>
        {burn > 0
          ? pieces.map((_, i) => {
              const t = frame - cOlv - (i % 4) * 2;
              const x = 330 + ((i * 53) % 420);
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: x + t * (i % 2 ? 3 : -3),
                    top: 950 - t * (4 + (i % 3)),
                    width: 26,
                    height: 20,
                    background: "#f4e3b5",
                    border: `4px solid ${C.ink}`,
                    transform: `rotate(${t * 12 + i * 30}deg)`,
                    opacity: ip(t, [0, 30], [1, 0]),
                  }}
                />
              );
            })
          : null}
        {frame > cOlv + 12 ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 650 + Math.sin(frame * 0.3) * 10, textAlign: "center", fontFamily: TITLE_FONT, fontSize: 280, color: C.yellow, WebkitTextStroke: `16px ${C.ink}`, paintOrder: "stroke fill", transform: `scale(${ip(frame - cOlv - 12, [0, 8], [0, 1])})` }}>
            ?
          </div>
        ) : null}
        <StatSticker value={1000} prefix="+" suffix=" AÑOS" label="SIN LA RECETA" x={540} y={1300} at={cOlv + 14} size={80} bg={C.red} color="white" />
      </AbsoluteFill>
      <ComicBurst text="¡PUF!" x={540} y={820} at={cOlv + 2} size={110} hold={12} />
      <YearTicker keys={[{ at: 0, year: 126 }, { at: 2, year: 476 }, { at: cOlv, year: 1700 }]} spin={40} />
      <PopTitle text={"LA RECETA\nSE *PERDIÓ"} delay={4} size={130} top={215} />
      <Sfx name="whoosh" at={2} />
      <Sfx name="pop" at={4} />
      <Sfx name="crack" at={cOlv + 2} />
      <Sfx name="pop" at={cOlv + 14} />
    </AbsoluteFill>
  );
};
