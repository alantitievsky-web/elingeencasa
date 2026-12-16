import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Camera} from '../components/Camera';
import {DigitRoll} from '../components/Counter';
import {Ball, Chip, Emoji, Parchment} from '../components/Graphics';
import {GolfFlag} from '../components/Icons';
import {Source} from '../components/Overlays';
import {C, CX, F, Q, SC, ease, punch, sp} from '../theme';

const X0 = 150;
const DX = 68;
const ROWS = [560, 760];

export const DieciochoHoyos: React.FC<{t: number}> = ({t}) => {
	const s = SC('DieciochoHoyos');
	const q = sp(t, Q.s4_q, {damping: 8, stiffness: 220});
	const pB = ease(t, Q.s4_year - 0.15, Q.s4_year + 0.3);
	const course = sp(t, Q.s4_year, {damping: 16, stiffness: 120});
	const flags0 = Q.s4_22 - 0.9;
	const merge = ease(t, Q.s4_merge + 0.25, Q.s4_merge + 1.1);
	const cnt = ease(t, Q.s4_18, Q.s4_18 + 0.5);
	const ding = sp(t, Q.s4_18_done, {damping: 6, stiffness: 300});
	const shrug = sp(t, Q.s4_shrug, {damping: 8, stiffness: 220});
	const cntIn = sp(t, flags0 + 0.2);
	const z = 1 + punch(t, [Q.s4_q, Q.s4_year, Q.s4_merge + 0.25, Q.s4_18_done, Q.s4_shrug], 0.08) + ease(t, s.start, s.end, 0, 0.04);
	// pos de cada bandera: las 4 primeras de cada fila se fusionan en 2
	const flagX = (i: number) => {
		if (i < 4) {
			const target = X0 + (i < 2 ? 0.5 : 2.5) * DX;
			return X0 + i * DX + (target - (X0 + i * DX)) * merge;
		}
		return X0 + i * DX;
	};
	// bola rodando por el campo
	const bp = ((t - s.start) * 0.12) % 1;
	return (
		<AbsoluteFill>
			<Parchment tone={0.2} />
			<Camera scale={z}>
				{/* pregunta */}
				<AbsoluteFill style={{opacity: 1 - pB, transform: `scale(${1 - pB * 0.3})`, transformOrigin: `${CX}px 560px`}}>
					<div style={{position: 'absolute', left: 0, width: 980, top: 300, textAlign: 'center', transform: `scale(${q}) rotate(${(1 - q) * -10}deg)`}}>
						<div style={{font: `400 380px/1 ${F.title}`, color: C.green, textShadow: '0 12px 0 rgba(0,0,0,0.18)'}}>¿18?</div>
						<div style={{font: `800 54px ${F.body}`, color: C.ink, letterSpacing: 8, marginTop: 10}}>¿POR QUÉ 18 HOYOS?</div>
					</div>
				</AbsoluteFill>
				{pB > 0 ? (
					<AbsoluteFill style={{opacity: pB}}>
						<div style={{position: 'absolute', left: 0, width: 980, top: 250, display: 'flex', justifyContent: 'center', gap: 16, transform: `translateY(${(1 - pB) * -40}px)`}}>
							<Chip bg={C.ink} color={C.sand} size={46}>1764</Chip>
							<Chip bg={C.green} color={C.cream} size={46}>St Andrews</Chip>
						</div>
						{/* vista aerea del campo */}
						<div
							style={{
								position: 'absolute', left: 95, top: 420, width: 790, height: 470, borderRadius: 120, overflow: 'hidden',
								transform: `perspective(1200px) rotateX(${(1 - course) * 50}deg) scale(${0.7 + 0.3 * course})`, opacity: course,
								background: `repeating-linear-gradient(90deg, #3FA34D 0 66px, #389446 66px 132px)`, boxShadow: '0 20px 40px rgba(40,30,10,0.4), inset 0 0 0 10px #2E7D3A',
							}}
						>
							<div style={{position: 'absolute', left: 260, top: 186, width: 140, height: 70, borderRadius: '50%', background: C.sand, boxShadow: 'inset 0 4px 10px rgba(0,0,0,0.2)'}} />
							<div style={{position: 'absolute', left: 560, top: 60, width: 110, height: 60, borderRadius: '50%', background: C.sand}} />
							<div style={{position: 'absolute', left: 40, top: 200, width: 160, height: 80, borderRadius: '50%', background: '#3E8EDE', opacity: 0.8}} />
							<div style={{position: 'absolute', left: 0, right: 0, top: 232, height: 4, background: 'rgba(255,255,255,0.35)'}} />
							<div style={{position: 'absolute', left: 90, top: 22, font: `800 22px ${F.body}`, color: 'rgba(255,255,255,0.85)', letterSpacing: 2}}>IDA →</div>
							<div style={{position: 'absolute', right: 90, bottom: 20, font: `800 22px ${F.body}`, color: 'rgba(255,255,255,0.85)', letterSpacing: 2}}>← VUELTA</div>
						</div>
						{ROWS.map((ry, r) =>
							Array.from({length: 11}).map((_, i) => {
								const idx = r * 11 + i;
								const t0 = flags0 + idx * 0.035;
								if (t < t0) return null;
								const k = sp(t, t0, {damping: 9, stiffness: 300});
								const dying = (i === 1 || i === 3) ? merge : 0;
								const glow = i < 4 ? Math.sin(Math.min(1, merge) * Math.PI) : 0;
								const xx = r === 0 ? flagX(i) : X0 + 10 * DX - (flagX(i) - X0);
								return (
									<div key={idx} style={{position: 'absolute', left: xx - 25, top: ry - 70, transform: `scale(${k * (1 - dying * 0.6)})`, transformOrigin: '50% 100%', opacity: 1 - dying}}>
										{glow > 0 ? <div style={{position: 'absolute', left: -20, top: 40, width: 90, height: 60, borderRadius: '50%', background: C.neon, opacity: glow * 0.7, filter: 'blur(10px)'}} /> : null}
										<GolfFlag size={74} color={i < 4 && merge > 0 ? C.neon : C.red} wave={Math.sin(t * 6 + idx)} />
									</div>
								);
							}),
						)}
						<Ball x={130 + bp * 720} y={660 + Math.sin(bp * 12) * 8} r={18} rot={t * 500} />
						{/* contador 22 -> 18 */}
						{t >= flags0 + 0.2 ? (
							<div style={{position: 'absolute', left: 0, width: 980, top: 900, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, transform: `scale(${cntIn * (1 + 0.18 * ding * (1 - ease(t, Q.s4_18_done + 0.2, Q.s4_18_done + 0.8)))})`}}>
								<div style={{background: cnt >= 1 ? C.neon : C.cream, borderRadius: 26, padding: '0 22px', boxShadow: '0 14px 30px rgba(0,0,0,0.3)'}}>
									<DigitRoll from="22" to={cnt > 0 ? '18' : '22'} p={cnt > 0 ? cnt : 1} size={150} color={C.green} stagger={0.05} />
								</div>
								<div style={{font: `400 110px ${F.title}`, color: C.green}}>HOYOS</div>
							</div>
						) : null}
						{t >= Q.s4_shrug ? (
							<div style={{position: 'absolute', left: CX + 200, top: 300, transform: `scale(${shrug}) rotate(${Math.sin(t * 6) * 8}deg)`}}>
								<Emoji e="🤷" size={130} />
							</div>
						) : null}
					</AbsoluteFill>
				) : null}
			</Camera>
			<Source text="Fuente: The Scotsman · St Andrews Links" y={1395} color={C.ink} opacity={pB} />
		</AbsoluteFill>
	);
};
