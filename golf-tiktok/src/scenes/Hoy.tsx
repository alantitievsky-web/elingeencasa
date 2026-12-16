import React from 'react';
import {AbsoluteFill, Easing} from 'remotion';
import {Camera} from '../components/Camera';
import {Chip, Emoji} from '../components/Graphics';
import {CourseIcon, Globe, RangeIcon, SimIcon, USFlag} from '../components/Icons';
import {Source} from '../components/Overlays';
import {C, CX, F, Q, SC, TL, ease, lin, punch, sp} from '../theme';

const wordT = (txt: string, scene: number, nth = 0) => TL.words.filter((w) => w.scene === scene && w.text.replace(/[.,:?¿]/g, '') === txt)[nth]?.start ?? 0;
const T2025 = wordT('2025', 6);
const TSIN = wordT('sin', 6);

const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<div style={{position: 'absolute', background: '#fff', borderRadius: 36, boxShadow: '0 24px 50px rgba(11,61,46,0.18), 0 2px 0 rgba(11,61,46,0.06)', ...style}}>{children}</div>
);

export const Hoy: React.FC<{t: number}> = ({t}) => {
	const s = SC('Hoy');
	const hoy = sp(t, Q.s6_hoy, {damping: 8, stiffness: 260});
	const hoyOut = ease(t, Q.s6_us - 0.1, Q.s6_us + 0.3);
	const us = sp(t, Q.s6_us);
	const c48 = ease(t, Q.s6_48, Q.s6_48_done, 0, 1, Easing.bezier(0.2, 0.7, 0.3, 1));
	const d48 = sp(t, Q.s6_48_done, {damping: 6, stiffness: 300});
	const y25 = sp(t, T2025);
	const pW = ease(t, Q.s6_world - 0.15, Q.s6_world + 0.3);
	const sin = sp(t, TSIN);
	const c112 = ease(t, Q.s6_112, Q.s6_112_done, 0, 1, Easing.bezier(0.2, 0.7, 0.3, 1));
	const d112 = sp(t, Q.s6_112_done, {damping: 6, stiffness: 300});
	const z = 1 + punch(t, [Q.s6_hoy, Q.s6_us, Q.s6_48_done, Q.s6_campo, Q.s6_world, Q.s6_112_done], 0.07) + ease(t, s.start, s.end, 0, 0.03);
	const tiles = [
		{t0: Q.s6_campo, icon: <CourseIcon size={130} />, label: 'Campo'},
		{t0: Q.s6_sim, icon: <SimIcon size={130} />, label: 'Simulador'},
		{t0: Q.s6_range, icon: <RangeIcon size={130} />, label: 'Driving range'},
	];
	return (
		<AbsoluteFill style={{background: 'linear-gradient(170deg, #FFFFFF 0%, #FFF8EC 55%, #EAF6E4 100%)'}}>
			{/* formas modernas de fondo */}
			<div style={{position: 'absolute', left: 600 + Math.sin(t * 0.8) * 30, top: 120, width: 600, height: 600, borderRadius: '50%', background: 'rgba(63,163,77,0.10)'}} />
			<div style={{position: 'absolute', left: -200, top: 1000 + Math.cos(t * 0.7) * 30, width: 700, height: 700, borderRadius: '50%', background: 'rgba(232,255,58,0.22)'}} />
			<Camera scale={z}>
				{/* ¿Y HOY? */}
				{hoyOut < 1 ? (
					<div style={{position: 'absolute', left: 0, width: 980, top: 420, textAlign: 'center', transform: `scale(${hoy * (1 - hoyOut * 0.5)}) translateY(${-hoyOut * 300}px)`, opacity: 1 - hoyOut}}>
						<div style={{font: `400 300px/1 ${F.title}`, color: C.green}}>¿Y HOY?</div>
						<div style={{height: 22, width: 560, margin: '0 auto', background: C.neon, borderRadius: 11, transform: `scaleX(${ease(t, Q.s6_hoy + 0.1, Q.s6_hoy + 0.5)})`}} />
					</div>
				) : null}
				{/* Fase EU */}
				{t >= Q.s6_us ? (
					<AbsoluteFill style={{opacity: 1 - pW, transform: `translateX(${-pW * 300}px)`}}>
						<div style={{position: 'absolute', left: 0, width: 980, top: 225, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, transform: `scale(${us})`}}>
							<USFlag size={150} style={{boxShadow: '0 10px 20px rgba(0,0,0,0.2)'}} />
							<div style={{font: `400 78px ${F.title}`, color: C.green, letterSpacing: 2}}>ESTADOS UNIDOS</div>
						</div>
						{t >= Q.s6_48 - 0.1 ? (
							<Card style={{left: CX - 380, top: 380, width: 760, height: 360, transform: `scale(${sp(t, Q.s6_48 - 0.1) * (1 + 0.06 * d48 * (1 - ease(t, Q.s6_48_done + 0.2, Q.s6_48_done + 0.7)))})`}}>
								<div style={{textAlign: 'center', paddingTop: 26}}>
									<div style={{font: `400 210px/1 ${F.title}`, color: c48 >= 1 ? C.grass : C.green, fontVariantNumeric: 'tabular-nums'}}>
										{(48.1 * c48).toFixed(1)}
										<span style={{fontSize: 120}}> M</span>
									</div>
									<div style={{font: `800 38px ${F.body}`, color: C.green, marginTop: 8}}>
										personas jugaron golf {t >= T2025 ? <span style={{display: 'inline-block', background: C.neon, borderRadius: 12, padding: '0 12px', transform: `scale(${y25})`}}>en 2025</span> : null}
									</div>
								</div>
							</Card>
						) : null}
						{tiles.map((tl, i) =>
							t >= tl.t0 ? (
								<Card key={i} style={{left: 95 + i * 270, top: 780, width: 250, height: 240, transform: `scale(${sp(t, tl.t0, {damping: 9, stiffness: 240})}) rotate(${(i - 1) * 2}deg)`}}>
									<div style={{display: 'flex', justifyContent: 'center', paddingTop: 18}}>{tl.icon}</div>
									<div style={{textAlign: 'center', font: `800 28px ${F.body}`, color: C.green, textTransform: 'uppercase'}}>{tl.label}</div>
								</Card>
							) : null,
						)}
					</AbsoluteFill>
				) : null}
				{/* Fase mundo */}
				{pW > 0 ? (
					<AbsoluteFill style={{opacity: pW, transform: `translateX(${(1 - pW) * 300}px)`}}>
						<div style={{position: 'absolute', left: CX - 150, top: 235, transform: `scale(${sp(t, Q.s6_world - 0.1, {damping: 10, stiffness: 140})})`}}>
							<Globe size={300} t={t} />
						</div>
						<div style={{position: 'absolute', left: 0, width: 980, top: 560, textAlign: 'center', font: `400 84px ${F.title}`, color: C.green, letterSpacing: 2}}>RESTO DEL MUNDO</div>
						{t >= TSIN ? (
							<div style={{position: 'absolute', left: 0, width: 980, top: 670, display: 'flex', justifyContent: 'center', gap: 14, transform: `scale(${sin})`}}>
								<Chip bg={C.red} color="#fff" size={34}>
									sin <Emoji e="🇺🇸" size={36} /> EU
								</Chip>
								<Chip bg={C.red} color="#fff" size={34}>
									ni <Emoji e="🇲🇽" size={36} /> México
								</Chip>
							</div>
						) : null}
						{/* barras comparativas */}
						{t >= Q.s6_112 - 0.1 ? (
							<div style={{position: 'absolute', left: 110, top: 770, width: 760}}>
								{[
									{label: 'EU', v: 48.1, k: ease(t, Q.s6_112 - 0.1, Q.s6_112 + 0.4), col: C.grass},
									{label: 'MUNDO*', v: 112.2, k: c112, col: C.green},
								].map((b, i) => (
									<div key={i} style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14}}>
										<div style={{width: 150, font: `800 28px ${F.body}`, color: C.green, textAlign: 'right'}}>{b.label}</div>
										<div style={{height: 54, width: (b.v / 112.2) * 380 * b.k, background: b.col, borderRadius: 14, boxShadow: i === 1 && c112 >= 1 ? `0 0 0 5px ${C.neon}` : undefined}} />
										<div style={{font: `400 56px ${F.title}`, color: C.green, whiteSpace: 'nowrap'}}>{(b.v * b.k).toFixed(b.v > 100 ? 0 : 1)} M</div>
									</div>
								))}
							</div>
						) : null}
						{t >= Q.s6_112 ? (
							<div style={{position: 'absolute', left: 0, width: 980, top: 945, display: 'flex', justifyContent: 'center', transform: `scale(${sp(t, Q.s6_112, {damping: 8, stiffness: 220}) * (1 + 0.12 * d112 * (1 - ease(t, Q.s6_112_done + 0.2, Q.s6_112_done + 0.7)))}) rotate(-3deg)`}}>
								<div style={{background: C.neon, borderRadius: 28, padding: '0 28px', font: `400 120px/1.05 ${F.title}`, color: C.green, boxShadow: '0 16px 30px rgba(0,0,0,0.25)'}}>
									{c112 >= 1 ? 'MÁS DE 112 M' : `${Math.round(112 * c112)} M`}
								</div>
							</div>
						) : null}
					</AbsoluteFill>
				) : null}
			</Camera>
			<Source text="Fuente: National Golf Foundation (NGF), 2025" y={1400} color={C.green} opacity={lin(t, Q.s6_48, Q.s6_48 + 0.4) * (1 - pW)} />
			<Source text="*Fuera de EU y México · Fuente: The R&A, 2025" y={1400} color={C.green} opacity={pW} />
		</AbsoluteFill>
	);
};
