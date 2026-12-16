import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {Ball, BallTrail} from './components/Graphics';
import {Grain, ProgressBar, SafeZoneDebug, Vignette} from './components/Overlays';
import {Subtitles} from './components/Subtitles';
import {CX, FPS, TL, ease} from './theme';
import {Hook} from './scenes/Hook';
import {Prohibicion1457} from './scenes/Prohibicion1457';
import {Reprohibido} from './scenes/Reprohibido';
import {Reglas1744} from './scenes/Reglas1744';
import {DieciochoHoyos} from './scenes/DieciochoHoyos';
import {Luna} from './scenes/Luna';
import {Hoy} from './scenes/Hoy';
import {Cierre} from './scenes/Cierre';

const SCENES: Record<string, React.FC<{t: number}>> = {Hook, Prohibicion1457, Reprohibido, Reglas1744, DieciochoHoyos, Luna, Hoy, Cierre};

// recorrido de la bola en cada transicion: [desde, hasta(centro del wipe)]
const PATHS: Record<string, [[number, number], [number, number]]> = {
	Prohibicion1457: [[CX, 900], [CX + 260, 420]],
	Reprohibido: [[-80, 1200], [CX, 600]],
	Reglas1744: [[1100, 1150], [CX - 150, 420]],
	DieciochoHoyos: [[-80, 400], [CX, 700]],
	Luna: [[CX, 1500], [CX, 300]],
	Hoy: [[CX + 200, -100], [CX, 640]],
	Cierre: [[1100, 600], [CX, 600]],
};

const PRE = 0.32; // la bola sale antes del corte
const REVEAL = 0.34;
const OVERLAP = 0.4;

export const Video: React.FC<{debug?: boolean}> = ({debug = false}) => {
	const f = useCurrentFrame();
	const t = f / FPS;
	const layers: React.ReactNode[] = [];
	let ballFx: React.ReactNode = null;
	TL.scenes.forEach((sc, i) => {
		const start = i === 0 ? 0 : sc.start;
		const end = i === TL.scenes.length - 1 ? TL.duration + 1 : sc.end + OVERLAP;
		if (t < start - 0.2 || t >= end) return;
		const Comp = SCENES[sc.name];
		let clip: string | undefined;
		if (i > 0) {
			const [[x0, y0], [x1, y1]] = PATHS[sc.name];
			const r = ease(t, start - 0.08, start + REVEAL, 0, 2300);
			clip = `circle(${r}px at ${x1}px ${y1}px)`;
			if (t < start - 0.08) return;
			// bola de transicion
			const u = ease(t, start - PRE, start - 0.04);
			if (t >= start - PRE && t < start + 0.18) {
				const pos = (uu: number) => ({x: x0 + (x1 - x0) * uu, y: y0 + (y1 - y0) * uu - Math.sin(uu * Math.PI) * 120});
				const trail = [0.1, 0.075, 0.05, 0.025].map((d) => pos(ease(t - d, start - PRE, start - 0.04)));
				const k = 1 - ease(t, start - 0.02, start + 0.18);
				ballFx = (
					<AbsoluteFill style={{opacity: k}}>
						<BallTrail pts={trail} r={46} />
						<Ball x={pos(u).x} y={pos(u).y} r={46 * (1 + 0.6 * (1 - k))} rot={t * 900} blur={u < 1 ? 2.5 : 0} />
					</AbsoluteFill>
				);
			}
		}
		layers.push(
			<AbsoluteFill key={sc.name} style={{clipPath: clip}}>
				<Comp t={t} />
			</AbsoluteFill>,
		);
	});
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{layers}
			{ballFx}
			<Vignette />
			<Grain opacity={0.04} />
			<ProgressBar />
			<Subtitles t={t} />
			<SafeZoneDebug show={debug} />
			<Audio src={staticFile('audio.wav')} />
		</AbsoluteFill>
	);
};
