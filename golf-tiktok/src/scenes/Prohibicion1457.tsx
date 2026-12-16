import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Camera} from '../components/Camera';
import {Ball, Chip, Emoji, Parchment, Stamp} from '../components/Graphics';
import {BowIcon, ClubIcon, CrownIcon, ScotlandMap} from '../components/Icons';
import {Source} from '../components/Overlays';
import {C, CX, F, Q, SC, ease, punch, shake, sp} from '../theme';

export const Scroll: React.FC<{open: number; width?: number; height: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({
	open, width = 720, height, children, style,
}) => {
	const h = height * open;
	const roll = (top: boolean) => (
		<div
			style={{
				position: 'absolute', left: -24, width: width + 48, height: 46, borderRadius: 23, [top ? 'top' : 'bottom']: -23,
				background: 'linear-gradient(180deg,#C9A86A,#F0DDB0 45%,#A9864B)', boxShadow: '0 6px 12px rgba(60,35,10,0.35)', zIndex: 2,
			}}
		/>
	);
	return (
		<div style={{position: 'absolute', width, height: h, ...style}}>
			<div
				style={{
					position: 'absolute', inset: 0, overflow: 'hidden', background: 'linear-gradient(90deg,#E9D3A0,#F6E8C6 50%,#E4CB93)',
					boxShadow: 'inset 0 0 40px rgba(120,80,30,0.35), 0 16px 30px rgba(60,35,10,0.3)',
				}}
			>
				<div style={{position: 'absolute', left: 0, top: (h - height) / 2, width, height}}>{children}</div>
			</div>
			{roll(true)}
			{roll(false)}
		</div>
	);
};

export const Prohibicion1457: React.FC<{t: number}> = ({t}) => {
	const s = SC('Prohibicion1457');
	const open = ease(t, s.start + 0.05, s.start + 0.6);
	const year = sp(t, Q.s1_year, {damping: 9, stiffness: 240});
	const mapIn = ease(t, s.start + 0.2, s.start + 1.1);
	const pin = sp(t, Q.s1_year + 0.7, {damping: 8, stiffness: 200});
	const king = sp(t, Q.s1_king, {damping: 10, stiffness: 220});
	const phaseB = ease(t, Q.s1_vs - 0.1, Q.s1_vs + 0.35);
	const z = 1 + punch(t, [Q.s1_year, Q.s1_king, Q.s1_clash], 0.1) + ease(t, s.start, s.end, 0, 0.04);
	// fase VS
	const inL = sp(t, Q.s1_vs, {damping: 14, stiffness: 140});
	const inR = sp(t, Q.s1_vs + 0.18, {damping: 14, stiffness: 140});
	const clash = sp(t, Q.s1_clash, {damping: 7, stiffness: 300});
	const war = sp(t, Q.s1_war, {damping: 10, stiffness: 220});
	const sh = shake(t, Q.s1_clash + 0.08, 22);
	const gap = 40 * (1 - clash);
	return (
		<AbsoluteFill>
			<Parchment />
			<Camera scale={z} x={sh.x} y={sh.y}>
				{/* ---- Fase A: pergamino + mapa ---- */}
				<AbsoluteFill style={{opacity: 1 - phaseB, transform: `translateY(${-phaseB * 120}px)`}}>
					<Scroll open={open} height={330} style={{left: CX - 360, top: 395 - 165 * open}}>
						<div style={{textAlign: 'center', paddingTop: 30}}>
							<div style={{font: `800 46px ${F.body}`, color: C.inkSoft, letterSpacing: 14}}>ESCOCIA</div>
							<div style={{font: `400 230px/1 ${F.title}`, color: C.ink, transform: `scale(${0.4 + 0.6 * year})`, opacity: Math.min(1, year * 2)}}>
								1457
							</div>
						</div>
					</Scroll>
					<div style={{position: 'absolute', left: CX - 165, top: 600, transform: `scale(${0.55 + 0.45 * mapIn + 0.12 * king})`, transformOrigin: '70% 70%', opacity: mapIn}}>
						<ScotlandMap size={330} pin={pin} />
					</div>
					{t >= Q.s1_king ? (
						<>
							<div style={{position: 'absolute', left: CX + 40, top: 600, transform: `scale(${king}) rotate(${12 - 12 * king}deg)`}}>
								<CrownIcon size={170} />
							</div>
							<div style={{position: 'absolute', left: 0, width: 980, top: 975, display: 'flex', justifyContent: 'center', transform: `translateY(${(1 - king) * 60}px)`, opacity: king}}>
								<Chip bg={C.ink} color={C.sand} size={44}>
									<Emoji e="👑" size={44} /> Rey Jacobo II
								</Chip>
							</div>
						</>
					) : null}
				</AbsoluteFill>
				{/* ---- Fase B: arco VS golf ---- */}
				{phaseB > 0 ? (
					<AbsoluteFill style={{opacity: phaseB}}>
						<div style={{position: 'absolute', left: 0, width: 980, top: 250, textAlign: 'center', font: `400 92px ${F.title}`, color: C.ink, letterSpacing: 3}}>
							GUERRA <span style={{color: C.red}}>VS</span> DIVERSIÓN
						</div>
						{[0, 1].map((side) => {
							const k = side === 0 ? inL : inR;
							const dir = side === 0 ? -1 : 1;
							const cx = CX + dir * (205 + gap) ;
							const loser = side === 1 ? war : 0;
							return (
								<div
									key={side}
									style={{
										position: 'absolute', left: cx - 170, top: 400, width: 340, height: 420, borderRadius: 34,
										background: side === 0 ? '#F3E2B8' : '#E8F1D8', border: `6px solid ${C.ink}`,
										boxShadow: side === 0 && war > 0 ? `0 0 ${40 * war}px rgba(255,190,60,0.9)` : '0 18px 30px rgba(60,35,10,0.35)',
										transform: `translateX(${dir * (1 - k) * 700}px) rotate(${dir * (1 - clash) * 4}deg)`,
										filter: loser ? `grayscale(${loser})` : undefined,
									}}
								>
									<div style={{position: 'absolute', left: 40, top: 30}}>{side === 0 ? <BowIcon size={260} /> : <ClubIcon size={260} ball />}</div>
									<div style={{position: 'absolute', bottom: 26, width: '100%', textAlign: 'center', font: `400 54px ${F.title}`, color: C.ink, letterSpacing: 2}}>
										{side === 0 ? 'TIRO CON ARCO' : 'GOLF'}
									</div>
									{side === 1 && war > 0 ? (
										<svg width="340" height="420" style={{position: 'absolute', left: -6, top: -6}}>
											<line x1="40" y1="40" x2={40 + 260 * Math.min(1, war * 1.4)} y2={40 + 340 * Math.min(1, war * 1.4)} stroke={C.red} strokeWidth="22" strokeLinecap="round" />
											<line x1="300" y1="40" x2={300 - 260 * Math.max(0, Math.min(1, war * 1.4 - 0.3))} y2={40 + 340 * Math.max(0, Math.min(1, war * 1.4 - 0.3))} stroke={C.red} strokeWidth="22" strokeLinecap="round" />
										</svg>
									) : null}
								</div>
							);
						})}
						{/* VS central */}
						<div
							style={{
								position: 'absolute', left: CX - 80, top: 530, width: 160, height: 160, borderRadius: 80, background: C.red,
								display: 'flex', alignItems: 'center', justifyContent: 'center', font: `400 92px ${F.title}`, color: '#fff',
								transform: `scale(${clash * 1.0}) rotate(${(1 - clash) * -90}deg)`, boxShadow: '0 0 0 10px #fff, 0 14px 30px rgba(0,0,0,0.35)',
							}}
						>
							VS
						</div>
						{t >= Q.s1_war ? (
							<div style={{position: 'absolute', left: 0, width: 980, top: 870, display: 'flex', justifyContent: 'center', transform: `scale(${war})`}}>
								<Chip bg={C.ink} color={C.sand} size={44}>
									<Emoji e="🏹" size={44} /> ¡A la guerra!
								</Chip>
							</div>
						) : null}
					</AbsoluteFill>
				) : null}
			</Camera>
			<Source text="Fuente: National Library of Scotland (Acta de 1457)" y={1395} color={C.ink} opacity={ease(t, Q.s1_year, Q.s1_year + 0.4)} />
		</AbsoluteFill>
	);
};
