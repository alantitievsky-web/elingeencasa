import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Camera} from '../components/Camera';
import {Chip, Emoji, Parchment} from '../components/Graphics';
import {ClubIcon, PinIcon, QuillIcon} from '../components/Icons';
import {Source} from '../components/Overlays';
import {C, CX, F, Q, SC, ease, lin, punch, sp} from '../theme';

const Medal: React.FC<{k: number; t: number}> = ({k, t}) => (
	<div style={{position: 'absolute', left: CX - 190, top: 640, width: 380, height: 380, transform: `scale(${k}) rotate(${(1 - k) * -40 + Math.sin(t * 2) * 2}deg)`}}>
		<svg width="380" height="380" viewBox="0 0 200 200" style={{position: 'absolute'}}>
			<path d="M60 120 L40 195 L70 180 L85 200 L95 130 Z" fill={C.red} />
			<path d="M140 120 L160 195 L130 180 L115 200 L105 130 Z" fill="#B8241C" />
			{Array.from({length: 24}).map((_, i) => {
				const a = (i / 24) * Math.PI * 2;
				return <circle key={i} cx={100 + Math.cos(a) * 78} cy={92 + Math.sin(a) * 78} r="12" fill="#D4A017" />;
			})}
			<circle cx="100" cy="92" r="78" fill="#E8B923" stroke="#8A6200" strokeWidth="4" />
			<circle cx="100" cy="92" r="62" fill="none" stroke="#8A6200" strokeWidth="2" strokeDasharray="4 4" />
		</svg>
		<div style={{position: 'absolute', top: 70, width: 380, textAlign: 'center', color: '#5A3E00'}}>
			<div style={{font: `400 92px/1 ${F.title}`}}>1.º</div>
			<div style={{font: `800 25px/1.15 ${F.body}`, letterSpacing: 1}}>
				CLUB DE GOLF
				<br />
				DEL MUNDO
			</div>
		</div>
	</div>
);

export const Reglas1744: React.FC<{t: number}> = ({t}) => {
	const s = SC('Reglas1744');
	const year = sp(t, Q.s3_year, {damping: 9, stiffness: 240});
	const place = sp(t, Q.s3_place);
	const club = sp(t, Q.s3_club, {damping: 9, stiffness: 180});
	const pB = ease(t, Q.s3_rules - 0.2, Q.s3_rules + 0.25);
	const z = 1 + punch(t, [Q.s3_year, Q.s3_place, Q.s3_club, Q.s3_rules, Q.s3_13], 0.08) + ease(t, s.start, s.end, 0, 0.04);
	const doc = sp(t, Q.s3_rules - 0.1, {damping: 15, stiffness: 160});
	const L0 = Q.s3_rules + 0.15;
	const L1 = s.voEnd - 0.1;
	const nLines = 13;
	const per = (L1 - L0) / nLines;
	const curLine = Math.min(nLines - 1, Math.max(0, Math.floor((t - L0) / per)));
	const curP = Math.min(1, Math.max(0, (t - L0 - curLine * per) / per));
	const t13 = sp(t, Q.s3_13, {damping: 7, stiffness: 260});
	return (
		<AbsoluteFill>
			<Parchment tone={0.1} />
			<Camera scale={z}>
				<AbsoluteFill style={{opacity: 1 - pB, transform: `scale(${1 + pB * 0.4})`, transformOrigin: `${CX}px 600px`}}>
					<div style={{position: 'absolute', left: 0, width: 980, top: 225, textAlign: 'center', font: `400 260px/1 ${F.title}`, color: C.ink, transform: `scale(${0.3 + 0.7 * year})`, opacity: Math.min(1, year * 2), textShadow: '0 10px 0 rgba(90,55,20,0.2)'}}>
						1744
					</div>
					{t >= Q.s3_place ? (
						<div style={{position: 'absolute', left: 0, width: 980, top: 510, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6, transform: `translateY(${(1 - place) * 50}px)`, opacity: place}}>
							<PinIcon size={86} style={{transform: `translateY(${-(1 - place) * 60}px)`}} />
							<Chip bg={C.green} color={C.cream} size={42}>Leith, Edimburgo</Chip>
						</div>
					) : null}
					{t >= Q.s3_year + 0.35 ? (
						<div style={{position: 'absolute', left: CX - 170, top: 660, width: 340, height: 340, opacity: 1 - club, transform: `scale(${sp(t, Q.s3_year + 0.35) * (1 - 0.4 * club)}) rotate(${Math.sin(t * 2) * 3}deg)`}}>
							<div style={{position: 'absolute', left: 30, top: 20, transform: 'scaleX(-1)'}}><ClubIcon size={280} /></div>
							<div style={{position: 'absolute', left: 30, top: 20}}><ClubIcon size={280} /></div>
							<div style={{position: 'absolute', left: 0, top: 285, width: 340, textAlign: 'center', font: `800 30px ${F.body}`, color: C.inkSoft, letterSpacing: 4}}>GENTLEMEN GOLFERS</div>
						</div>
					) : null}
					{t >= Q.s3_club ? <Medal k={club} t={t} /> : null}
				</AbsoluteFill>
				{pB > 0 ? (
					<div
						style={{
							position: 'absolute', left: CX - 330, top: 225, width: 660, height: 810, borderRadius: 10, background: 'linear-gradient(180deg,#F8EBCB,#EFD9A8)',
							boxShadow: '0 30px 50px rgba(60,35,10,0.4), inset 0 0 50px rgba(140,95,40,0.35)', transform: `translateY(${(1 - doc) * 900}px) rotate(${(1 - doc) * 8 - 1.5}deg)`,
						}}
					>
						<div style={{textAlign: 'center', paddingTop: 26}}>
							<div style={{font: `400 108px/1 ${F.title}`, color: C.ink}}>
								<span style={{display: 'inline-block', color: C.red, transform: `scale(${1 + 0.35 * t13 * (1 - ease(t, Q.s3_13 + 0.3, Q.s3_13 + 0.9))})`}}>13</span> REGLAS
							</div>
							<div style={{font: `italic 600 24px ${F.body}`, color: C.inkSoft, marginTop: 6}}>“Articles & Laws in Playing at Golf”</div>
						</div>
						{Array.from({length: nLines}).map((_, i) => {
							const p = i < curLine ? 1 : i === curLine ? curP : 0;
							if (t < L0) return null;
							const w = [430, 380, 450, 340, 410, 300, 440, 390, 360, 420, 330, 400, 280][i];
							return (
								<div key={i} style={{position: 'absolute', left: 60, top: 210 + i * 44, display: 'flex', alignItems: 'center', gap: 14, opacity: p > 0 ? 1 : 0}}>
									<div style={{width: 40, font: `800 26px ${F.body}`, color: C.inkSoft, textAlign: 'right'}}>{i + 1}.</div>
									<svg width={w} height="20">
										<path d={`M0 10 ${Array.from({length: 40}, (_, k) => `Q${k * (w / 40) + w / 80} ${k % 2 ? 2 : 18} ${(k + 1) * (w / 40)} 10`).join(' ')}`} fill="none" stroke={C.ink} strokeWidth="3" strokeDasharray={w * 1.5} strokeDashoffset={w * 1.5 * (1 - p)} />
									</svg>
								</div>
							);
						})}
						{t >= L0 && t < L1 + 0.6 ? (
							<div style={{position: 'absolute', left: 104 + [430, 380, 450, 340, 410, 300, 440, 390, 360, 420, 330, 400, 280][curLine] * curP, top: 210 + curLine * 44 - 120 + Math.sin(t * 40) * 4}}>
								<QuillIcon size={130} />
							</div>
						) : null}
					</div>
				) : null}
				{t >= Q.s3_13 ? (
					<div style={{position: 'absolute', left: CX + 250, top: 215, transform: `scale(${t13}) rotate(${Math.sin(t * 4) * 8}deg)`}}>
						<Emoji e="✍️" size={110} />
					</div>
				) : null}
			</Camera>
			<Source text="Fuente: National Library of Scotland" y={1395} color={C.ink} opacity={lin(t, Q.s3_year, Q.s3_year + 0.4)} />
		</AbsoluteFill>
	);
};
