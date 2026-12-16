import React from 'react';
import {AbsoluteFill, Easing} from 'remotion';
import {Camera} from '../components/Camera';
import {DigitRoll} from '../components/Counter';
import {Ball, Emoji, Parchment, Shadow, Stamp} from '../components/Graphics';
import {ClubIcon} from '../components/Icons';
import {Source} from '../components/Overlays';
import {C, CX, F, Q, SC, ease, punch, shake, sp} from '../theme';

export const Reprohibido: React.FC<{t: number}> = ({t}) => {
	const s = SC('Reprohibido');
	const p2 = s.start + 1.05; // empieza el contador
	const phase = ease(t, p2 - 0.15, p2 + 0.2);
	const no = sp(t, Q.s2_no + 0.1, {damping: 8, stiffness: 260});
	// bola que salta por encima del letrero (la gente seguia jugando)
	const u = ((t - s.start) / 0.55) % 1;
	const hop = Math.floor((t - s.start) / 0.55);
	const bx = CX - 330 + ((t - s.start) / 1.1) * 660;
	const by = 760 - 380 * 4 * u * (1 - u);
	const r1 = ease(t, Q.s2_1471 - 0.05, Q.s2_1471 + 0.45, 0, 1, Easing.bezier(0.3, 1.4, 0.5, 1));
	const r2 = ease(t, Q.s2_1491 - 0.05, Q.s2_1491 + 0.45, 0, 1, Easing.bezier(0.3, 1.4, 0.5, 1));
	const stamps = [
		{t0: p2 + 0.05, wear: 0.0, rot: -8, y: 540, label: '1457'},
		{t0: Q.s2_1471 + 0.25, wear: 0.45, rot: 5, y: 700, label: '1471'},
		{t0: Q.s2_1491 + 0.25, wear: 0.9, rot: -4, y: 860, label: '1491'},
	];
	const sh1 = shake(t, Q.s2_1471 + 0.27, 18);
	const sh2 = shake(t, Q.s2_1491 + 0.27, 22);
	const z = 1 + punch(t, [Q.s2_no + 0.1, Q.s2_1471 + 0.25, Q.s2_1491 + 0.25], 0.09) + ease(t, s.start, s.end, 0, 0.03);
	const eye = sp(t, Q.s2_eye, {damping: 7, stiffness: 180});
	const yearStr = t < Q.s2_1491 - 0.05 ? (r1 > 0 ? {from: '1457', to: '1471', p: r1} : {from: '1457', to: '1457', p: 1}) : {from: '1471', to: '1491', p: r2};
	return (
		<AbsoluteFill>
			<Parchment tone={0.4} />
			<Camera scale={z} x={sh1.x + sh2.x} y={sh1.y + sh2.y}>
				{/* fase 1: "¿funciono?" */}
				<AbsoluteFill style={{opacity: 1 - phase}}>
					<div style={{position: 'absolute', left: 0, width: 980, top: 260, textAlign: 'center', font: `400 120px ${F.title}`, color: C.ink}}>¿FUNCIONÓ?</div>
					<div style={{position: 'absolute', left: CX - 170, top: 470, width: 340, height: 340}}>
						<svg width="340" height="340" viewBox="0 0 100 100">
							<circle cx="50" cy="50" r="44" fill="#fff" stroke={C.red} strokeWidth="9" />
						</svg>
						<div style={{position: 'absolute', left: 50, top: 50}}>
							<ClubIcon size={240} />
						</div>
						<svg width="340" height="340" viewBox="0 0 100 100" style={{position: 'absolute', left: 0, top: 0}}>
							<line x1="20" y1="20" x2="80" y2="80" stroke={C.red} strokeWidth="9" />
						</svg>
					</div>
					{t < p2 ? (
						<>
							<Shadow x={bx} y={820} w={70} />
							<Ball x={bx} y={by} r={34} rot={t * 400} />
						</>
					) : null}
					{t >= Q.s2_no + 0.1 ? (
						<div style={{position: 'absolute', left: CX + 120, top: 400, transform: `scale(${no}) rotate(14deg)`, font: `400 170px ${F.title}`, color: C.red, WebkitTextStroke: '10px #fff', paintOrder: 'stroke fill'}}>
							NO
						</div>
					) : null}
				</AbsoluteFill>
				{/* fase 2: contador de anos + sellos que se desgastan */}
				{phase > 0 ? (
					<AbsoluteFill style={{opacity: phase}}>
						<div style={{position: 'absolute', left: 0, width: 980, top: 230, display: 'flex', justifyContent: 'center', transform: `scale(${0.8 + 0.2 * phase})`}}>
							<div style={{background: C.ink, borderRadius: 30, padding: '10px 36px', boxShadow: '0 18px 30px rgba(60,35,10,0.35)'}}>
								<DigitRoll {...yearStr} size={220} color={C.sand} />
							</div>
						</div>
						{stamps.map((st, i) => {
							if (t < st.t0) return null;
							const k = sp(t, st.t0, {damping: 11, stiffness: 320, mass: 0.6});
							const newer = stamps.filter((x) => t >= x.t0).length - 1 - i;
							return (
								<div
									key={i}
									style={{
										position: 'absolute', left: CX - 330, top: st.y - 20 * newer, width: 660, display: 'flex', justifyContent: 'center',
										transform: `scale(${(2.4 - 1.4 * k) * (1 - newer * 0.06)}) rotate(${st.rot}deg)`, opacity: Math.min(1, k * 2) * (1 - newer * 0.25),
									}}
								>
									<Stamp size={118} wear={st.wear} />
									<div style={{position: 'absolute', right: -40, top: -26, font: `400 44px ${F.title}`, color: C.ink, background: C.sand, padding: '0 12px', borderRadius: 8}}>
										{st.label}
									</div>
								</div>
							);
						})}
						{t >= Q.s2_eye ? (
							<div style={{position: 'absolute', left: CX + 150, top: 420, transform: `scale(${eye}) rotate(${Math.sin(t * 5) * 10}deg)`}}>
								<Emoji e="🙄" size={140} />
							</div>
						) : null}
					</AbsoluteFill>
				) : null}
			</Camera>
			<Source text="Fuente: National Library of Scotland" y={1395} color={C.ink} opacity={phase} />
		</AbsoluteFill>
	);
};
