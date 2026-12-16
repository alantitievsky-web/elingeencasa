import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { Building } from "../components/Building";
import { CheckMark, Sfx, StatSticker, punchScale } from "../components/Fx";
import { HalftonePattern } from "../components/Halftone";
import { PopTitle, Tag } from "../components/PopTitle";
import { C, TITLE_FONT } from "../theme";
import { cue } from "../timeline";

const Card: React.FC<{ at: number; x: number; rot: number; from: number; color: string; label: string; icon: React.ReactNode }> = ({ at, x, rot, from, color, label, icon }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 170 } });
  return (
    <div
      style={{
        position: "absolute",
        left: x - 210,
        top: 930,
        width: 420,
        height: 470,
        transform: `translate(${(1 - s) * from}px, ${(1 - s) * 500}px) rotate(${rot + (1 - s) * from * 0.1}deg)`,
        borderRadius: 34,
        background: color,
        border: `10px solid ${C.ink}`,
        boxShadow: `16px 16px 0 ${C.ink}`,
        textAlign: "center",
        fontFamily: TITLE_FONT,
        color: "white",
        overflow: "hidden",
      }}
    >
      <div style={{ fontSize: 170, lineHeight: 1.05, WebkitTextStroke: `12px ${C.ink}`, paintOrder: "stroke fill" }}>3</div>
      <div style={{ fontSize: 76, lineHeight: 1, WebkitTextStroke: `7px ${C.ink}`, paintOrder: "stroke fill" }}>{label}</div>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 14 }}>{icon}</div>
    </div>
  );
};

/** ESCENA 2 – PROMESA: 3 razones + 3 trucos */
export const Promesa: React.FC = () => {
  const frame = useCurrentFrame();
  const cRaz = cue(1, "razones") - 4;
  const cTru = cue(1, "trucos") - 4;
  const scale = punchScale(frame, [4, cRaz, cTru], 0.05);
  return (
    <AbsoluteFill>
      <Background burst />
      <AbsoluteFill style={{ transform: `scale(${scale})` }}>
        <Tag text="19 SEPT 1985" x={540} y={600} delay={2} size={84} bg={C.white} color={C.ink} rotate={-3} />
        <StatSticker value={8.1} decimals={1} prefix="M " label="MAGNITUD" x={540} y={790} at={10} size={120} rotate={3} bg={C.red} color="white" />
        <Card
          at={cRaz}
          x={300}
          rot={-7}
          from={-600}
          color={C.red}
          label="RAZONES"
          icon={
            <svg width={160} height={130} viewBox="0 0 160 130">
              <defs>
                <HalftonePattern id="p2-dots" />
              </defs>
              <g transform="rotate(10 80 125)">
                <Building x={80} y={125} w={80} h={110} dotsId="p2-dots" color="#ffd0c9" cracks={1} />
              </g>
            </svg>
          }
        />
        <Card at={cTru} x={780} rot={7} from={600} color="#1f9d55" label="TRUCOS" icon={<CheckMark size={120} />} />
      </AbsoluteFill>
      <PopTitle text={"3 *RAZONES\n+ 3 ^TRUCOS"} delay={cRaz - 6} size={130} top={220} />
      <Sfx name="boom" at={2} volume={0.3} />
      <Sfx name="pop" at={10} />
      <Sfx name="whoosh" at={cRaz - 2} />
      <Sfx name="pop" at={cRaz + 4} />
      <Sfx name="whoosh" at={cTru - 2} />
      <Sfx name="pop" at={cTru + 4} />
    </AbsoluteFill>
  );
};
