import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, CX, DURATION_FRAMES, F, SAFE, SAFE_X0, SAFE_X1, W, H, SUB_Y} from '../theme';

export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.04}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{mixBlendMode: 'overlay', opacity: opacity * 2.2, pointerEvents: 'none'}}>
			<Img src={staticFile(`grain${Math.floor(f / 2) % 6}.png`)} style={{width: W, height: H}} />
		</AbsoluteFill>
	);
};

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.38}) => (
	<AbsoluteFill
		style={{
			background: `radial-gradient(ellipse 75% 62% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,${strength}) 100%)`,
			pointerEvents: 'none',
		}}
	/>
);

export const ProgressBar: React.FC = () => {
	const f = useCurrentFrame();
	const p = Math.min(1, f / (DURATION_FRAMES - 1));
	const w = SAFE_X1 - SAFE_X0;
	return (
		<div style={{position: 'absolute', left: SAFE_X0, top: SAFE.top + 14, width: w, height: 10}}>
			<div style={{position: 'absolute', inset: 0, borderRadius: 6, background: 'rgba(255,255,255,0.22)'}} />
			<div
				style={{
					position: 'absolute', left: 0, top: 0, bottom: 0, width: w * p, borderRadius: 6,
					background: C.neon, boxShadow: `0 0 14px ${C.neon}`,
				}}
			/>
			<div
				style={{
					position: 'absolute', left: w * p - 11, top: -6, width: 22, height: 22, borderRadius: 11,
					background: C.neon, boxShadow: '0 2px 6px rgba(0,0,0,0.5)',
				}}
			/>
		</div>
	);
};

export const SafeZoneDebug: React.FC<{show: boolean}> = ({show}) => {
	if (!show) return null;
	const z = 'rgba(255,0,80,0.35)';
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div style={{position: 'absolute', left: 0, top: 0, width: W, height: SAFE.top, background: z}} />
			<div style={{position: 'absolute', left: 0, bottom: 0, width: W, height: SAFE.bottom, background: z}} />
			<div style={{position: 'absolute', right: 0, top: 0, width: SAFE.right, height: H, background: z}} />
			<div style={{position: 'absolute', left: 0, top: 0, width: SAFE.left, height: H, background: z}} />
			<div style={{position: 'absolute', left: CX - 1, top: 0, width: 2, height: H, background: 'rgba(0,255,255,0.6)'}} />
			<div style={{position: 'absolute', left: 0, top: SUB_Y - 1, width: W, height: 2, background: 'rgba(0,255,255,0.6)'}} />
			<div style={{position: 'absolute', left: 80, bottom: SAFE.bottom + 6, color: '#fff', font: `600 26px ${F.body}`}}>
				SAFE ZONE DEBUG
			</div>
		</AbsoluteFill>
	);
};

// Fuente en pantalla: Inter 28 px, 60% opacidad
export const Source: React.FC<{text: string; y: number; opacity?: number; color?: string}> = ({text, y, opacity = 1, color = '#fff'}) => (
	<div
		style={{
			position: 'absolute', left: SAFE_X0, width: SAFE_X1 - SAFE_X0, top: y, textAlign: 'center',
			font: `600 28px ${F.body}`, color, opacity: 0.6 * opacity, letterSpacing: 0.3,
		}}
	>
		{text}
	</div>
);
