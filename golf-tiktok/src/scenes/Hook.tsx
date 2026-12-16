import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Camera} from '../components/Camera';
import {Ball, GrassBg, Shadow, Stamp} from '../components/Graphics';
import {C, CX, F, Q, ease, punch, shake, sp} from '../theme';

// Bola que cae y rebota: alturas de rebote sincronizadas con el SFX (0.40, 0.70, 0.88 s)
const FLOOR = 900;
export const ballDrop = (t: number) => {
	const segs: [number, number, number][] = [
		[0.0, 0.4, 1150], // caida inicial desde y=-250
		[0.4, 0.7, 260],
		[0.7, 0.88, 90],
		[0.88, 1.0, 26],
	];
	if (t < 0) return -250;
	for (let i = 0; i < segs.length; i++) {
		const [a, b, h] = segs[i];
		if (t >= a && t < b) {
			const u = (t - a) / (b - a);
			if (i === 0) return FLOOR - h * (1 - u * u);
			return FLOOR - h * 4 * u * (1 - u);
		}
	}
	return FLOOR;
};

// composicion del frame 0 (tambien se usa al final para que el loop empate)
export const HookTitle: React.FC<{t: number; enter?: number}> = ({t, enter = 1}) => (
	<div style={{position: 'absolute', left: CX - 420, width: 840, top: 250, textAlign: 'center'}}>
		<div style={{font: `800 58px ${F.body}`, color: C.neon, letterSpacing: 6, opacity: enter, transform: `translateY(${(1 - enter) * -30}px)`}}>
			¿SABÍAS QUE
		</div>
		<div
			style={{
				font: `400 250px/0.95 ${F.title}`, color: C.cream, letterSpacing: 2, textShadow: '0 14px 0 rgba(0,0,0,0.25)',
				transform: `scale(${0.9 + 0.1 * enter + Math.sin(t * 3) * 0.008})`,
			}}
		>
			EL GOLF
		</div>
	</div>
);

export const Hook: React.FC<{t: number}> = ({t}) => {
	const y = ballDrop(t);
	const stamp = sp(t, Q.hook_stamp, {damping: 11, stiffness: 320, mass: 0.6});
	const sh = shake(t, Q.hook_stamp + 0.05, 30);
	const z = 1 + punch(t, [Q.hook_stamp + 0.03], 0.13) + ease(t, 0, 2.4, 0, 0.03);
	const squash = Math.max(0, 1 - Math.min(Math.abs(y - FLOOR), 40) / 40) * (t < 1 ? 0.22 : 0);
	return (
		<AbsoluteFill>
			<GrassBg t={t} />
			<Camera scale={z} x={sh.x} y={sh.y}>
				<HookTitle t={t} />
				<Shadow x={CX} y={FLOOR + 40} w={110 * (0.5 + 0.5 * (1 - Math.min(1, (FLOOR - y) / 600)))} o={0.4 * (1 - Math.min(1, (FLOOR - y) / 900))} />
				<Ball x={CX} y={y} r={44} style={{transform: `scale(${1 + squash}, ${1 - squash})`, transformOrigin: '50% 100%'}} rot={t * 200} />
				{/* sello PROHIBIDO */}
				{t >= Q.hook_stamp ? (
					<div
						style={{
							position: 'absolute', left: CX - 390, top: 610, width: 780, display: 'flex', justifyContent: 'center',
							transform: `scale(${2.6 - 1.6 * stamp}) rotate(-9deg)`, opacity: Math.min(1, stamp * 2),
						}}
					>
						<Stamp size={146} />
					</div>
				) : null}
				{/* destello del impacto */}
				<AbsoluteFill style={{background: '#fff', opacity: t >= Q.hook_stamp ? 0.5 * (1 - ease(t, Q.hook_stamp + 0.03, Q.hook_stamp + 0.25)) : 0}} />
			</Camera>
		</AbsoluteFill>
	);
};
