import React from 'react';
import {C, F} from '../theme';

type P = {size?: number; color?: string; style?: React.CSSProperties};

export const BowIcon: React.FC<P> = ({size = 260, color = C.ink, style}) => (
	<svg width={size} height={size} viewBox="0 0 200 200" style={style}>
		<path d="M60 20 Q170 100 60 180" fill="none" stroke={color} strokeWidth="14" strokeLinecap="round" />
		<line x1="60" y1="20" x2="60" y2="180" stroke={color} strokeWidth="4" />
		<line x1="40" y1="100" x2="185" y2="100" stroke={color} strokeWidth="8" strokeLinecap="round" />
		<path d="M185 100 l-22 -14 l0 28 z" fill={color} />
		<path d="M48 100 l-18 -14 M48 100 l-18 14 M60 100 l-18 -14 M60 100 l-18 14" stroke={color} strokeWidth="5" strokeLinecap="round" />
	</svg>
);

export const ClubIcon: React.FC<P & {ball?: boolean}> = ({size = 260, color = C.ink, style, ball}) => (
	<svg width={size} height={size} viewBox="0 0 200 200" style={style}>
		<line x1="140" y1="18" x2="70" y2="160" stroke={color} strokeWidth="9" strokeLinecap="round" />
		<rect x="128" y="10" width="22" height="40" rx="8" transform="rotate(26 139 30)" fill={color} />
		<path d="M72 150 Q60 178 92 182 L118 182 Q126 170 112 164 Z" fill={color} />
		{ball ? <circle cx="150" cy="172" r="14" fill={C.neon} stroke="#9DB000" strokeWidth="2" /> : null}
	</svg>
);

export const CrownIcon: React.FC<P> = ({size = 180, color = '#D4A017', style}) => (
	<svg width={size} height={size * 0.75} viewBox="0 0 200 150" style={style}>
		<path d="M20 130 L10 40 L60 85 L100 20 L140 85 L190 40 L180 130 Z" fill={color} stroke="#7A5A00" strokeWidth="6" strokeLinejoin="round" />
		<rect x="18" y="118" width="164" height="20" rx="4" fill="#B8860B" />
		{[10, 100, 190].map((x, i) => (
			<circle key={i} cx={x} cy={[40, 20, 40][i]} r="10" fill={C.red} />
		))}
	</svg>
);

const SCOT =
	'150,10 175,20 200,15 230,30 215,55 200,75 215,95 240,110 230,130 205,140 220,160 245,170 250,195 232,215 215,230 235,245 255,262 238,285 212,298 232,312 218,340 190,365 160,385 130,372 112,390 92,378 100,352 78,342 95,318 68,304 86,284 58,268 76,248 54,228 80,212 58,194 86,178 68,158 96,148 74,128 100,114 84,94 110,84 98,60 124,50 118,28';

export const ScotlandMap: React.FC<{size?: number; pin?: number; style?: React.CSSProperties; fill?: string; label?: string}> = ({
	size = 420, pin = 0, style, fill = '#8C6A3F', label,
}) => (
	<svg width={size} height={size * (400 / 300)} viewBox="0 0 300 400" style={{overflow: 'visible', ...style}}>
		<polygon points={SCOT} fill={fill} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
		{[[40, 120, 10, 22], [30, 170, 8, 16], [48, 210, 9, 12], [190, -8, 12, 6], [215, -18, 8, 5]].map(([x, y, rx, ry], i) => (
			<ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill={fill} stroke={C.ink} strokeWidth="3" />
		))}
		{pin > 0 ? (
			<g transform={`translate(214 300) scale(${pin}) translate(0 ${-(1 - Math.min(pin, 1)) * 80})`}>
				<path d="M0 0 C-30 -40 -26 -70 0 -70 C26 -70 30 -40 0 0 Z" fill={C.red} stroke="#7a0f0a" strokeWidth="3" />
				<circle cx="0" cy="-48" r="10" fill="#fff" />
			</g>
		) : null}
		{label ? (
			<text x="150" y="250" textAnchor="middle" fill={C.cream} style={{font: `400 46px ${F.title}`, letterSpacing: 4}} opacity={0.9}>
				{label}
			</text>
		) : null}
	</svg>
);

export const PinIcon: React.FC<P> = ({size = 80, color = C.red, style}) => (
	<svg width={size} height={size} viewBox="-40 -75 80 80" style={style}>
		<path d="M0 0 C-30 -40 -26 -70 0 -70 C26 -70 30 -40 0 0 Z" fill={color} stroke="#7a0f0a" strokeWidth="3" />
		<circle cx="0" cy="-48" r="10" fill="#fff" />
	</svg>
);

export const QuillIcon: React.FC<P> = ({size = 140, style}) => (
	<svg width={size} height={size} viewBox="0 0 100 100" style={style}>
		<path d="M10 92 Q30 60 88 6 Q70 40 40 62 Q30 72 10 92 Z" fill="#F7F1E3" stroke={C.ink} strokeWidth="3" />
		<path d="M10 92 L40 62" stroke={C.ink} strokeWidth="3" />
		{[0, 1, 2, 3].map((i) => (
			<line key={i} x1={44 + i * 9} y1={56 - i * 8} x2={58 + i * 9} y2={60 - i * 10} stroke="#C9BDA2" strokeWidth="2" />
		))}
	</svg>
);

export const GolfFlag: React.FC<P & {wave?: number}> = ({size = 70, color = C.red, style, wave = 0}) => (
	<svg width={size * 0.7} height={size} viewBox="0 0 70 100" style={{overflow: 'visible', ...style}}>
		<line x1="12" y1="6" x2="12" y2="96" stroke="#F4F4F4" strokeWidth="5" strokeLinecap="round" />
		<path d={`M14 6 Q36 ${12 + wave * 6} 58 18 Q36 ${26 - wave * 6} 14 32 Z`} fill={color} />
		<ellipse cx="12" cy="97" rx="10" ry="4" fill="rgba(0,0,0,0.35)" />
	</svg>
);

export const Astronaut: React.FC<{size?: number; swing?: number; style?: React.CSSProperties}> = ({size = 360, swing = 0, style}) => {
	// swing: -1 (backswing) .. 0 (address) .. 1 (follow-through) => angulo de brazos+palo
	const ang = swing * 120;
	return (
		<svg width={size} height={size * 1.25} viewBox="0 0 200 250" style={{overflow: 'visible', ...style}}>
			{/* mochila */}
			<rect x="38" y="60" width="44" height="74" rx="10" fill="#C9CDD6" stroke="#1b1f33" strokeWidth="4" />
			{/* piernas */}
			<path d="M82 150 L70 228 L96 230 L104 168 Z" fill="#EEF0F5" stroke="#1b1f33" strokeWidth="4" />
			<path d="M108 150 L122 226 L148 224 L128 158 Z" fill="#EEF0F5" stroke="#1b1f33" strokeWidth="4" />
			<rect x="62" y="222" width="40" height="16" rx="6" fill="#9aa0ad" stroke="#1b1f33" strokeWidth="4" />
			<rect x="118" y="218" width="40" height="16" rx="6" fill="#9aa0ad" stroke="#1b1f33" strokeWidth="4" />
			{/* torso */}
			<rect x="70" y="70" width="70" height="92" rx="24" fill="#F7F8FB" stroke="#1b1f33" strokeWidth="4" />
			<rect x="92" y="96" width="30" height="20" rx="4" fill="#D5DAE6" stroke="#1b1f33" strokeWidth="3" />
			<rect x="95" y="100" width="7" height="5" fill={C.red} />
			{/* brazos + palo (rotan desde el hombro) */}
			<g transform={`rotate(${ang} 112 88)`}>
				<path d="M112 88 L118 150" stroke="#F7F8FB" strokeWidth="20" strokeLinecap="round" />
				<path d="M112 88 L118 150" stroke="#1b1f33" strokeWidth="26" strokeLinecap="round" opacity="0" />
				<line x1="118" y1="150" x2="126" y2="232" stroke="#8E949F" strokeWidth="5" strokeLinecap="round" />
				<path d="M126 232 l18 2 l-2 -12 l-16 0 z" fill="#5C636F" />
				<circle cx="118" cy="152" r="11" fill="#D5DAE6" stroke="#1b1f33" strokeWidth="3" />
			</g>
			{/* casco sin rostro: visor dorado */}
			<circle cx="106" cy="44" r="38" fill="#F7F8FB" stroke="#1b1f33" strokeWidth="4" />
			<path d="M80 34 Q106 14 138 34 Q140 60 112 66 Q84 64 80 34 Z" fill="#E2A92B" stroke="#1b1f33" strokeWidth="3" />
			<path d="M92 30 Q104 22 120 26" stroke="rgba(255,255,255,0.7)" strokeWidth="5" fill="none" strokeLinecap="round" />
		</svg>
	);
};

export const USFlag: React.FC<P> = ({size = 220, style}) => (
	<svg width={size} height={size * 0.62} viewBox="0 0 190 118" style={{borderRadius: 14, overflow: 'hidden', ...style}}>
		{Array.from({length: 7}).map((_, i) => (
			<rect key={i} y={i * 18} width="190" height="9" fill="#C8102E" />
		))}
		{Array.from({length: 6}).map((_, i) => (
			<rect key={'w' + i} y={i * 18 + 9} width="190" height="9" fill="#fff" />
		))}
		<rect width="80" height="63" fill="#0A3161" />
		{Array.from({length: 12}).map((_, i) => (
			<circle key={'s' + i} cx={12 + (i % 4) * 19} cy={13 + Math.floor(i / 4) * 19} r="4" fill="#fff" />
		))}
	</svg>
);

export const SimIcon: React.FC<P> = ({size = 150, style}) => (
	<svg width={size} height={size} viewBox="0 0 100 100" style={style}>
		<rect x="8" y="14" width="84" height="56" rx="8" fill={C.green} />
		<rect x="14" y="20" width="72" height="44" rx="4" fill="#5CC46E" />
		<path d="M14 52 Q50 40 86 52 L86 64 L14 64 Z" fill={C.grass} />
		<path d="M22 58 Q48 20 76 30" stroke="#fff" strokeWidth="2.5" strokeDasharray="4 4" fill="none" />
		<circle cx="76" cy="30" r="4" fill={C.neon} />
		<rect x="44" y="70" width="12" height="12" fill={C.green} />
		<rect x="30" y="82" width="40" height="7" rx="3" fill={C.green} />
	</svg>
);

export const CourseIcon: React.FC<P> = ({size = 150, style}) => (
	<svg width={size} height={size} viewBox="0 0 100 100" style={style}>
		<ellipse cx="50" cy="76" rx="44" ry="16" fill={C.grass} />
		<ellipse cx="56" cy="78" rx="7" ry="3" fill="#123" />
		<line x1="56" y1="78" x2="56" y2="16" stroke="#fff" strokeWidth="4" />
		<path d="M58 16 L86 26 L58 36 Z" fill={C.red} />
	</svg>
);

export const RangeIcon: React.FC<P> = ({size = 150, style}) => (
	<svg width={size} height={size} viewBox="0 0 100 100" style={style}>
		<path d="M22 44 L78 44 L70 90 L30 90 Z" fill={C.green} />
		<rect x="18" y="38" width="64" height="10" rx="4" fill="#145a44" />
		{[[32, 34], [44, 30], [56, 31], [68, 34], [38, 24], [52, 22], [62, 25]].map(([x, y], i) => (
			<circle key={i} cx={x} cy={y} r="7" fill={i % 3 ? '#fff' : C.neon} stroke="#9aa" strokeWidth="1.5" />
		))}
		<text x="50" y="76" textAnchor="middle" fill={C.cream} style={{font: `800 16px ${F.body}`}}>RANGE</text>
	</svg>
);

// Globo que gira: continentes como manchas que se desplazan dentro de un circulo
export const Globe: React.FC<{size?: number; t: number}> = ({size = 420, t}) => {
	const shift = (t * 60) % 400;
	const blobs = [
		'M20 60 Q60 20 100 50 Q120 90 90 120 Q60 150 40 120 Q10 100 20 60 Z',
		'M150 40 Q190 30 210 60 Q220 100 190 110 Q170 150 150 120 Q130 80 150 40 Z',
		'M250 70 Q300 50 340 80 Q360 120 320 140 Q280 150 260 120 Q240 100 250 70 Z',
		'M110 150 Q140 140 150 170 Q140 200 120 195 Q100 180 110 150 Z',
		'M300 160 Q330 150 345 175 Q330 195 310 190 Z',
	];
	return (
		<svg width={size} height={size} viewBox="0 0 200 200" style={{overflow: 'visible'}}>
			<defs>
				<clipPath id="gclip">
					<circle cx="100" cy="100" r="92" />
				</clipPath>
				<radialGradient id="gsea" cx="38%" cy="32%" r="80%">
					<stop offset="0%" stopColor="#5BC0F8" />
					<stop offset="100%" stopColor="#0B4F8A" />
				</radialGradient>
				<radialGradient id="gshade" cx="35%" cy="30%" r="75%">
					<stop offset="55%" stopColor="rgba(0,0,0,0)" />
					<stop offset="100%" stopColor="rgba(0,0,30,0.55)" />
				</radialGradient>
			</defs>
			<circle cx="100" cy="100" r="96" fill="rgba(91,192,248,0.25)" />
			<circle cx="100" cy="100" r="92" fill="url(#gsea)" />
			<g clipPath="url(#gclip)">
				{[-400, 0].map((o) => (
					<g key={o} transform={`translate(${o + shift - 100} 0)`}>
						{blobs.map((d, i) => (
							<path key={i} d={d} fill={C.grass} stroke="#2d7d39" strokeWidth="2" />
						))}
					</g>
				))}
				{[0, 1, 2, 3, 4, 5].map((i) => {
					const ph = ((t * 0.6 + i / 6) % 1) * Math.PI;
					return <ellipse key={i} cx="100" cy="100" rx={Math.abs(Math.cos(ph)) * 92} ry="92" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />;
				})}
				{[-60, -30, 0, 30, 60].map((y) => (
					<ellipse key={y} cx="100" cy={100 + y} rx={Math.sqrt(92 * 92 - y * y)} ry="6" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.2" />
				))}
			</g>
			<circle cx="100" cy="100" r="92" fill="url(#gshade)" />
		</svg>
	);
};
