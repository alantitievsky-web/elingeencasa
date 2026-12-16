import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Camera} from '../components/Camera';
import {Ball, BallTrail, Emoji, GrassBg, Shadow, Stamp} from '../components/Graphics';
import {Astronaut, ClubIcon, GolfFlag, Globe} from '../components/Icons';
import {C, CX, F, Q, SC, TL, ease, punch, sp} from '../theme';
import {HookTitle} from './Hook';

const wordT = (txt: string) => TL.words.find((w) => w.scene === 7 && w.text.replace(/[.,:?¿…]/g, '') === txt)?.start ?? 0;
const T_FOLLOW = wordT('Sígueme');

const Logo: React.FC<{k: number; t: number; scale?: number}> = ({k, t, scale = 1}) => (
	<div style={{textAlign: 'center', transform: `scale(${k * scale})`}}>
		<div style={{font: `400 170px/0.92 ${F.title}`, color: C.cream, letterSpacing: 4, textShadow: '0 10px 0 rgba(0,0,0,0.25)'}}>MENTE</div>
		<div style={{font: `400 170px/0.92 ${F.title}`, color: C.neon, letterSpacing: 4, textShadow: '0 10px 0 rgba(0,0,0,0.25)'}}>
			CURI
			<span style={{display: 'inline-block', width: 110, height: 110, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #FBFFD0, ${C.neon} 45%, #9DB000)`, verticalAlign: 'middle', margin: '0 4px', transform: `translateY(-12px) rotate(${t * 180}deg)`, boxShadow: `0 0 30px ${C.neon}`}} />
			SA
		</div>
	</div>
);

export const Cierre: React.FC<{t: number}> = ({t}) => {
	const s = SC('Cierre');
	// montaje ultrarrapido (0.3 s por icono)
	const M0 = Q.s7_prohib + 0.55;
	const items = [
		{bg: '#E3CC97', el: <div style={{font: `400 260px ${F.title}`, color: C.ink}}>1457</div>},
		{bg: '#F1DDB0', el: <div style={{font: `400 200px/1 ${F.title}`, color: C.ink, textAlign: 'center'}}>13<br />REGLAS</div>},
		{bg: C.grass, el: <div style={{display: 'flex', alignItems: 'flex-end', gap: 10}}><GolfFlag size={200} /><div style={{font: `400 260px/1 ${F.title}`, color: C.cream}}>18</div></div>},
		{bg: '#FFF8EC', el: <div style={{transform: 'scale(1)'}}><Globe size={380} t={t} /></div>},
		{bg: C.night, el: <div style={{display: 'flex', alignItems: 'center', gap: 20}}><Emoji e="🌕" size={200} /><Astronaut size={230} swing={0.6} /></div>},
	];
	const idx = t < M0 ? -1 : Math.min(items.length - 1, Math.floor((t - M0) / 0.3));
	const montEnd = Q.s7_you - 0.05;
	const youK = sp(t, Q.s7_you, {damping: 9, stiffness: 240});
	const logoK = sp(t, T_FOLLOW, {damping: 9, stiffness: 200});
	const putt = Q.s7_putt;
	const hole = Q.s7_hole;
	// bola hacia el hoyo
	const HX = CX + 60;
	const HY = 900;
	const rollP = ease(t, putt + 0.25, hole, 0, 1);
	const bx = 120 + (HX - 120) * rollP;
	const by = HY + Math.sin(rollP * Math.PI) * -60;
	const drop = ease(t, hole, hole + 0.18);
	const clubSw = t < putt - 0.3 ? 0 : t < putt + 0.25 ? -ease(t, putt - 0.3, putt) + 1.4 * ease(t, putt, putt + 0.25) : 0.4;
	const loopMix = ease(t, TL.duration - 0.7, TL.duration - 0.12);
	const z = 1 + punch(t, [Q.s7_prohib, Q.s7_you, T_FOLLOW, hole], 0.1);
	const holeFlash = t >= hole ? 1 - ease(t, hole, hole + 0.6) : 0;
	return (
		<AbsoluteFill>
			<GrassBg t={t} />
			<Camera scale={z}>
				{/* PROHIBIDO del cierre */}
				{t < M0 ? (
					<AbsoluteFill style={{background: '#E3CC97', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<div style={{transform: `scale(${(2.2 - 1.2 * sp(t, SC('Cierre').start + 0.02, {damping: 11, stiffness: 320})) * (1 + 0.12 * sp(t, Q.s7_prohib) * (1 - ease(t, Q.s7_prohib + 0.15, Q.s7_prohib + 0.5)))}) rotate(-8deg)`, marginTop: -360}}>
							<Stamp size={140} />
						</div>
					</AbsoluteFill>
				) : null}
				{idx >= 0 && t < montEnd ? (
					<AbsoluteFill style={{background: items[idx].bg}}>
						<div style={{position: 'absolute', left: 0, width: 980, top: 260, height: 760, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1.25 - 0.25 * sp(t, M0 + idx * 0.3, {damping: 10, stiffness: 400})})`}}>
							{items[idx].el}
						</div>
					</AbsoluteFill>
				) : null}
				{/* ¿Tu ya lo jugaste? */}
				{t >= Q.s7_you && t < T_FOLLOW ? (
					<div style={{position: 'absolute', left: 0, width: 980, top: 300, textAlign: 'center', transform: `scale(${youK})`}}>
						<Emoji e="🏌️" size={200} style={{transform: `rotate(${Math.sin(t * 6) * 8}deg)`}} />
						<div style={{font: `400 150px/0.95 ${F.title}`, color: C.cream, marginTop: 20}}>
							¿TÚ YA LO
							<br />
							<span style={{color: C.neon}}>JUGASTE?</span>
						</div>
					</div>
				) : null}
				{/* Logo Mente Curiosa */}
				{t >= T_FOLLOW ? (
					<div style={{position: 'absolute', left: 0, width: 980, top: 250 - ease(t, putt, putt + 0.5) * 20, opacity: 1 - loopMix}}>
						<Logo k={logoK} t={t} scale={1 - 0.3 * ease(t, putt - 0.2, putt + 0.4)} />
						<div style={{display: 'flex', justifyContent: 'center', marginTop: 18 - 50 * ease(t, putt - 0.2, putt + 0.4), transform: `scale(${sp(t, T_FOLLOW + 0.2)})`}}>
							<div style={{background: C.red, color: '#fff', font: `800 44px ${F.body}`, padding: '14px 40px', borderRadius: 50, letterSpacing: 2, boxShadow: '0 12px 24px rgba(0,0,0,0.3)'}}>＋ SÍGUEME</div>
						</div>
					</div>
				) : null}
				{/* putt final al hoyo */}
				{t >= putt - 0.4 ? (
					<AbsoluteFill style={{opacity: (1 - loopMix) * ease(t, putt - 0.4, putt - 0.1)}}>
						<div style={{position: 'absolute', left: HX - 70, top: HY - 26, width: 140, height: 52, borderRadius: '50%', background: '#062218', boxShadow: `inset 0 10px 14px rgba(0,0,0,0.6), 0 0 0 6px rgba(255,255,255,0.25), 0 0 ${60 * holeFlash}px ${30 * holeFlash}px ${C.neon}`}} />
						<div style={{position: 'absolute', left: HX + 10, top: HY - 300}}>
							<GolfFlag size={300} wave={Math.sin(t * 5)} />
						</div>
						<div style={{position: 'absolute', left: 40, top: HY - 230, transform: `rotate(${-30 + clubSw * 25}deg)`, transformOrigin: '120px 20px'}}>
							<ClubIcon size={240} color={C.cream} />
						</div>
						{drop < 1 ? (
							<>
								{rollP > 0 && rollP < 1 ? <BallTrail pts={[0.1, 0.07, 0.04].map((d) => ({x: 120 + (HX - 120) * ease(t - d, putt + 0.25, hole), y: HY}))} r={30} /> : null}
								<Shadow x={bx} y={HY + 30} w={60} />
								<Ball x={bx} y={by + drop * 30} r={30 * (1 - drop * 0.6)} rot={t * 600} />
							</>
						) : null}
						{t >= hole ? (
							<div style={{position: 'absolute', left: 0, width: 980, top: HY + 50, textAlign: 'center', font: `400 90px ${F.title}`, color: C.neon, transform: `scale(${sp(t, hole + 0.05, {damping: 7, stiffness: 260})})`, letterSpacing: 4}}>
								¡HOYO!
							</div>
						) : null}
					</AbsoluteFill>
				) : null}
			</Camera>
			{/* empate con el frame 0 para el loop */}
			{loopMix > 0 ? (
				<AbsoluteFill style={{opacity: loopMix}}>
					<GrassBg t={t - TL.duration} />
					<HookTitle t={0} />
				</AbsoluteFill>
			) : null}
		</AbsoluteFill>
	);
};
