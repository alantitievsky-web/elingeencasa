import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F} from '../theme';

// ---------- Bola de golf neon (elemento conductor) ----------
export const Ball: React.FC<{x: number; y: number; r?: number; rot?: number; blur?: number; glow?: boolean; style?: React.CSSProperties}> = ({
	x, y, r = 42, rot = 0, blur = 0, glow = true, style,
}) => {
	const dimples = [];
	for (let i = 0; i < 16; i++) {
		const a = (i / 16) * Math.PI * 2 + (i % 2) * 0.2;
		const d = i % 2 ? 0.55 : 0.28;
		dimples.push(<circle key={i} cx={50 + Math.cos(a) * d * 40} cy={50 + Math.sin(a) * d * 40} r={4.2} fill="rgba(80,90,0,0.22)" />);
	}
	return (
		<div
			style={{
				position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2,
				filter: `${blur ? `blur(${blur}px)` : ''} ${glow ? `drop-shadow(0 0 ${r * 0.5}px rgba(232,255,58,0.65))` : ''}`,
				...style,
			}}
		>
			<svg viewBox="0 0 100 100" width={r * 2} height={r * 2} style={{transform: `rotate(${rot}deg)`}}>
				<defs>
					<radialGradient id="bg" cx="35%" cy="30%" r="75%">
						<stop offset="0%" stopColor="#FBFFD0" />
						<stop offset="45%" stopColor={C.neon} />
						<stop offset="100%" stopColor="#9DB000" />
					</radialGradient>
				</defs>
				<circle cx="50" cy="50" r="49" fill="url(#bg)" />
				{dimples}
				<circle cx="50" cy="50" r="10" fill="rgba(80,90,0,0.18)" />
			</svg>
		</div>
	);
};

// estela de la bola (motion blur falso)
export const BallTrail: React.FC<{pts: {x: number; y: number}[]; r?: number}> = ({pts, r = 42}) => (
	<>
		{pts.map((p, i) => (
			<div
				key={i}
				style={{
					position: 'absolute', left: p.x - r, top: p.y - r, width: r * 2, height: r * 2, borderRadius: r,
					background: C.neon, opacity: ((i + 1) / pts.length) * 0.35, filter: 'blur(6px)',
				}}
			/>
		))}
	</>
);

export const Shadow: React.FC<{x: number; y: number; w: number; o?: number}> = ({x, y, w, o = 0.35}) => (
	<div style={{position: 'absolute', left: x - w / 2, top: y - w * 0.12, width: w, height: w * 0.24, borderRadius: '50%', background: `rgba(0,0,0,${o})`, filter: 'blur(6px)'}} />
);

// ---------- Sello PROHIBIDO ----------
export const Stamp: React.FC<{text?: string; size?: number; wear?: number; color?: string}> = ({text = 'PROHIBIDO', size = 150, wear = 0, color = C.red}) => {
	const id = `wear${Math.round(wear * 100)}`;
	return (
		<svg width={size * 5.2} height={size * 1.7} viewBox="0 0 520 170" style={{overflow: 'visible'}}>
			<defs>
				<filter id={id}>
					<feTurbulence type="fractalNoise" baseFrequency={0.9} numOctaves={2} seed={Math.round(wear * 10)} />
					<feColorMatrix values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${-(0.8 + wear * 5)} ${1.4 + wear * 2.2}`} />
					<feComposite in="SourceGraphic" operator="in" />
				</filter>
			</defs>
			<g filter={`url(#${id})`}>
				<rect x="8" y="8" width="504" height="154" rx="16" fill="none" stroke={color} strokeWidth="12" />
				<rect x="24" y="24" width="472" height="122" rx="8" fill="none" stroke={color} strokeWidth="4" />
				<text x="260" y="124" textAnchor="middle" textLength={text.length > 9 ? 450 : undefined} lengthAdjust="spacingAndGlyphs" fill={color} style={{font: `400 112px ${F.title}`, letterSpacing: 6}}>
					{text}
				</text>
			</g>
		</svg>
	);
};

// ---------- Fondos ----------
export const Parchment: React.FC<{tone?: number}> = ({tone = 0}) => (
	<AbsoluteFill style={{background: '#E3CC97'}}>
		<svg width="100%" height="100%" style={{position: 'absolute'}}>
			<filter id="paper">
				<feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves={4} seed={4} />
				<feColorMatrix values="0 0 0 0 0.42  0 0 0 0 0.30  0 0 0 0 0.14  0 0 0 0.55 0" />
			</filter>
			<rect width="100%" height="100%" filter="url(#paper)" opacity={0.55} />
			<filter id="fiber">
				<feTurbulence type="turbulence" baseFrequency="0.6 0.05" numOctaves={1} seed={9} />
				<feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.24  0 0 0 0 0.1  0 0 0 0.18 0" />
			</filter>
			<rect width="100%" height="100%" filter="url(#fiber)" />
		</svg>
		<AbsoluteFill style={{background: `radial-gradient(ellipse 80% 70% at 45% 40%, rgba(255,240,200,${0.35 - tone * 0.2}) 0%, rgba(90,55,20,${0.45 + tone * 0.15}) 100%)`}} />
		<AbsoluteFill style={{background: 'rgba(112,66,20,0.08)', mixBlendMode: 'multiply'}} />
	</AbsoluteFill>
);

export const GrassBg: React.FC<{t: number; base?: string; band?: string}> = ({t, base = C.green, band = '#0E4535'}) => (
	<AbsoluteFill style={{background: base, overflow: 'hidden'}}>
		<div
			style={{
				position: 'absolute', left: -800, top: -800, width: 2700, height: 3500,
				transform: `rotate(-24deg) translateX(${(t * 40) % 220}px)`,
				background: `repeating-linear-gradient(90deg, ${base} 0px, ${base} 110px, ${band} 110px, ${band} 220px)`,
			}}
		/>
		<AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 45% at 45% 38%, rgba(63,163,77,0.35), rgba(0,0,0,0) 70%)'}} />
	</AbsoluteFill>
);

// ---------- Etiquetas ----------
export const Chip: React.FC<{children: React.ReactNode; bg?: string; color?: string; size?: number; style?: React.CSSProperties}> = ({
	children, bg = C.green, color = C.cream, size = 40, style,
}) => (
	<div
		style={{
			display: 'inline-flex', alignItems: 'center', gap: 12, padding: `${size * 0.28}px ${size * 0.6}px`, borderRadius: size,
			background: bg, color, font: `800 ${size}px ${F.body}`, letterSpacing: 1.5, textTransform: 'uppercase',
			boxShadow: '0 10px 24px rgba(0,0,0,0.28)', whiteSpace: 'nowrap', ...style,
		}}
	>
		{children}
	</div>
);

export const Emoji: React.FC<{e: string; size: number; style?: React.CSSProperties}> = ({e, size, style}) => (
	<span style={{fontFamily: F.emoji, fontSize: size, lineHeight: 1, display: 'inline-block', ...style}}>{e}</span>
);
