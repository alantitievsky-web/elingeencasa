import React from 'react';
import {AbsoluteFill, interpolateColors} from 'remotion';
import {Camera} from '../components/Camera';
import {Ball, BallTrail, Chip} from '../components/Graphics';
import {Astronaut} from '../components/Icons';
import {Source} from '../components/Overlays';
import {C, CX, F, Q, SC, ease, lin, punch, sp} from '../theme';

const STARS = Array.from({length: 70}, (_, i) => ({
	x: (i * 137.5) % 1000 + 20,
	y: (i * 251.3) % 1200 + 180,
	r: 1.5 + ((i * 7) % 5) * 0.6,
	ph: i * 0.9,
}));

// trayectoria en camara lenta de la bola lunar
const shot = (t: number, t0: number, dur: number, x0: number, y0: number, dx: number, peak: number) => {
	const u = Math.max(0, Math.min(1, (t - t0) / dur));
	return {x: x0 + dx * u, y: y0 - peak * 4 * u * (1 - u) - 60 * u, u};
};

export const Luna: React.FC<{t: number}> = ({t}) => {
	const s = SC('Luna');
	const dark = ease(t, s.start - 0.1, s.start + 0.6);
	const sky = interpolateColors(dark, [0, 1], [C.green, C.night]);
	const moonUp = ease(t, s.start + 0.15, s.start + 1.1);
	const yr = sp(t, Q.s5_year, {damping: 9, stiffness: 240});
	const earth = sp(t, Q.s5_moon, {damping: 12, stiffness: 120});
	const astro = sp(t, Q.s5_astro, {damping: 12, stiffness: 160});
	const sw = Q.s5_swing;
	const swing = t < sw - 0.6 ? 0 : t < sw ? -ease(t, sw - 0.6, sw) : t < sw + 0.2 ? -1 + 2 * ease(t, sw, sw + 0.2) : 1;
	const iron = sp(t, Q.s5_iron, {damping: 10, stiffness: 200});
	const z = 1 + punch(t, [Q.s5_year, Q.s5_moon, sw + 0.1, Q.s5_iron], 0.08) + ease(t, s.start, s.end, 0, 0.05);
	// bola que sube desde la escena anterior
	const b1 = shot(t, sw + 0.12, 2.4, 410, 842, 440, 440);
	const b2 = shot(t, sw + 1.25, 2.0, 410, 842, 380, 300);
	const trail = (fn: (tt: number) => {x: number; y: number}, tt: number) => [0.24, 0.18, 0.12, 0.06].map((d) => fn(tt - d));
	const moonY = 860 + (1 - moonUp) * 500;
	return (
		<AbsoluteFill style={{background: `linear-gradient(180deg, ${sky} 0%, ${interpolateColors(dark, [0, 1], [C.green, '#141C4A'])} 100%)`}}>
			<Camera scale={z} oy={700}>
				{STARS.map((st, i) => (
					<div key={i} style={{position: 'absolute', left: st.x, top: st.y, width: st.r * 2, height: st.r * 2, borderRadius: '50%', background: '#fff', opacity: dark * (0.5 + 0.5 * Math.sin(t * 3 + st.ph))}} />
				))}
				{/* Tierra */}
				{t >= Q.s5_moon ? (
					<div style={{position: 'absolute', left: 730, top: 330, width: 130, height: 130, borderRadius: '50%', transform: `scale(${earth}) translateY(${(1 - earth) * 80}px)`, background: 'radial-gradient(circle at 35% 30%, #7FD3FF, #1F6FB5 60%, #0B2E5C)', boxShadow: '0 0 40px rgba(110,190,255,0.6)', overflow: 'hidden'}}>
						<div style={{position: 'absolute', left: 20, top: 30, width: 50, height: 40, borderRadius: '50%', background: C.grass}} />
						<div style={{position: 'absolute', left: 70, top: 70, width: 40, height: 30, borderRadius: '50%', background: C.grass}} />
					</div>
				) : null}
				{/* superficie lunar */}
				<div style={{position: 'absolute', left: CX - 1000, top: moonY, width: 2000, height: 2000, borderRadius: '50%', background: 'radial-gradient(circle at 50% 8%, #D9DCE3, #A4A9B6 30%, #6E7382 60%)', boxShadow: '0 -10px 60px rgba(220,225,240,0.25)'}}>
					{[[880, 60, 90], [1140, 110, 60], [960, 160, 40], [760, 140, 70], [1250, 40, 45]].map(([x, y, r], i) => (
						<div key={i} style={{position: 'absolute', left: x, top: y, width: r * 2, height: r * 0.7, borderRadius: '50%', background: 'rgba(60,64,78,0.35)', boxShadow: 'inset 0 4px 6px rgba(0,0,0,0.3)'}} />
					))}
				</div>
				{/* astronauta (silueta, sin rostro) */}
				{t >= Q.s5_astro ? (
					<div style={{position: 'absolute', left: 190, top: 545 + (1 - astro) * 400, opacity: Math.min(1, astro * 2)}}>
						<Astronaut size={260} swing={swing} />
					</div>
				) : null}
				{/* bola en reposo antes del swing */}
				{t >= Q.s5_astro && t < sw + 0.12 ? <Ball x={410} y={842} r={14} /> : null}
				{t >= sw + 0.12 ? (
					<>
						{b1.u < 1 ? <BallTrail pts={trail((tt) => shot(tt, sw + 0.12, 2.4, 410, 842, 440, 440), t)} r={16} /> : null}
						<Ball x={b1.x} y={b1.y} r={16} />
					</>
				) : null}
				{t >= sw + 1.25 ? (
					<>
						{b2.u < 1 ? <BallTrail pts={trail((tt) => shot(tt, sw + 1.25, 2.0, 410, 842, 380, 300), t)} r={14} /> : null}
						<Ball x={b2.x} y={b2.y} r={14} />
					</>
				) : null}
				{/* rotulos */}
				<div style={{position: 'absolute', left: 0, width: 980, top: 240, display: 'flex', justifyContent: 'center', gap: 16, transform: `scale(${yr})`}}>
					<Chip bg={C.neon} color={C.night} size={50}>1971</Chip>
					<Chip bg="rgba(255,255,255,0.14)" color="#fff" size={50}>Apolo 14</Chip>
				</div>
				{t >= Q.s5_moon ? (
					<div style={{position: 'absolute', left: 0, width: 980, top: 345, textAlign: 'center', font: `400 120px ${F.title}`, color: '#fff', letterSpacing: 6, opacity: lin(t, Q.s5_moon, Q.s5_moon + 0.2), transform: `scale(${0.8 + 0.2 * earth})`, textShadow: '0 0 30px rgba(140,170,255,0.6)'}}>
						LA LUNA
					</div>
				) : null}
				{t >= sw ? (
					<div style={{position: 'absolute', left: 560, top: 520, transform: `scale(${sp(t, sw + 0.15)})`}}>
						<Chip bg="#fff" color={C.night} size={40}>2 bolas</Chip>
					</div>
				) : null}
				{t >= Q.s5_iron ? (
					<div style={{position: 'absolute', left: 330, top: 905, transform: `scale(${iron})`, transformOrigin: '0 0'}}>
						<svg width="120" height="60" style={{position: 'absolute', left: 40, top: -50}}>
							<path d="M10 50 L60 10" stroke={C.neon} strokeWidth="4" strokeDasharray="8 6" />
						</svg>
						<Chip bg={C.neon} color={C.night} size={38} style={{position: 'absolute', left: 0, top: 0}}>Fierro 6 improvisado</Chip>
					</div>
				) : null}
			</Camera>
			<Source text="Fuente: USGA Museum" y={1395} color="#fff" opacity={lin(t, Q.s5_year, Q.s5_year + 0.4)} />
		</AbsoluteFill>
	);
};
