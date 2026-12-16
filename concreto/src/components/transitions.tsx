import { AbsoluteFill } from "remotion";
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";

type P = Record<string, never>;

/** Transición "zoom punch": la escena sale con zoom y giro, la nueva entra con rebote. */
const ZoomPunch: React.FC<TransitionPresentationComponentProps<P>> = ({
  children,
  presentationDirection,
  presentationProgress: p,
}) => {
  const style: React.CSSProperties =
    presentationDirection === "exiting"
      ? { transform: `scale(${1 + p * 0.7}) rotate(${p * 8}deg)`, opacity: 1 - p }
      : {
          transform: `scale(${0.55 + 0.45 * p}) rotate(${(1 - p) * -8}deg)`,
          opacity: Math.min(1, p * 2.2),
        };
  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};

export const zoomPunch = (): TransitionPresentation<P> => ({
  component: ZoomPunch,
  props: {},
});
