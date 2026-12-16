import React from 'react';
import {Easing, interpolate} from 'remotion';
import {C, CX, F, FPS, Q, SUB_Y, TL, Word, ease, sp} from '../theme';

type Block = {words: (Word & {i: number})[]; start: number; end: number};

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();

const KEY_EMOJI: Record<string, string> = {
	PROHIBIDO: '🚫',
	'1457': '📜',
	HOYOS: '⛳',
	LUNA: '🌙',
	MILLONES: '🏌️',
};
const KEY_SCENES: Record<string, number[]> = {PROHIBIDO: [0], '1457': [1], HOYOS: [4], LUNA: [5], MILLONES: [6]};

const buildBlocks = (): Block[] => {
	const blocks: Block[] = [];
	let cur: (Word & {i: number})[] = [];
	const flush = () => {
		if (cur.length) blocks.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end});
		cur = [];
	};
	TL.words.forEach((w, i) => {
		if (cur.length && cur[0].scene !== w.scene) flush();
		const chars = cur.reduce((a, x) => a + x.text.length, 0) + w.text.length;
		if (cur.length >= 4 || (cur.length >= 3 && chars > 15) || (cur.length >= 2 && chars > 19)) flush();
		cur.push({...w, i});
		if (/[.,?:…!]$/.test(w.text) && cur.length >= 2) flush();
		else if (/[.?:…!]$/.test(w.text)) flush();
	});
	flush();
	// cada bloque dura hasta que empieza el siguiente (o +0.5 s si hay silencio)
	blocks.forEach((b, k) => {
		const nx = blocks[k + 1];
		b.end = nx ? Math.min(nx.start, b.end + 0.6) : b.end + 0.12;
	});
	return blocks;
};
const BLOCKS = buildBlocks();

// ventanas en las que hay un numero grande animado: los subtitulos bajan y se atenuan
const COUNTER_WINDOWS: [number, number][] = [
	[Q.s4_22 - 0.2, Q.s4_18_done + 0.6],
	[Q.s6_48 - 0.2, Q.s6_48_done + 0.8],
	[Q.s6_112 - 0.2, Q.s6_112_done + 0.6],
];

export const Subtitles: React.FC<{t: number}> = ({t}) => {
	const b = BLOCKS.find((x) => t >= x.start - 0.04 && t < x.end);
	if (!b) return null;
	const inC = COUNTER_WINDOWS.some(([a, z]) => t >= a && t < z);
	const nearC = COUNTER_WINDOWS.reduce((acc, [a, z]) => Math.max(acc, ease(t, a, a + 0.25) * (1 - ease(t, z - 0.25, z))), 0);
	const dy = 90 * nearC;
	const enter = sp(t, b.start - 0.04, {damping: 13, stiffness: 260});
	const activeIdx = b.words.reduce((acc, w, k) => (t >= w.start - 0.02 ? k : acc), -1);
	return (
		<div
			style={{
				position: 'absolute', left: CX - 420, width: 840, top: SUB_Y + dy, transform: `translateY(-50%) scale(${0.85 + 0.15 * enter})`,
				opacity: (inC ? 0.88 : 1) * Math.min(1, enter * 1.5), display: 'flex', flexWrap: 'wrap', justifyContent: 'center',
				alignItems: 'center', columnGap: 36, rowGap: 0, textAlign: 'center',
			}}
		>
			{b.words.map((w, k) => {
				const active = k === activeIdx;
				const said = k <= activeIdx;
				const f = (t - w.start) * FPS;
				const scale = active
					? interpolate(f, [0, 3, 6], [1, 1.15, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2))})
					: 1;
				const key = norm(w.text);
				const first = TL.words.find((x) => norm(x.text) === key && KEY_SCENES[key]?.includes(x.scene));
				const emoji = KEY_EMOJI[key] && first && first.start === w.start ? KEY_EMOJI[key] : null;
				const ep = emoji ? sp(t, w.start, {damping: 8, stiffness: 220}) : 0;
				return (
					<span
						key={w.i}
						style={{
							position: 'relative', display: 'inline-block', transform: `scale(${scale})`,
							font: `800 82px/1.12 ${F.sub}`, textTransform: 'uppercase', letterSpacing: -0.5,
							color: active ? C.neon : '#FFFFFF', opacity: said || active ? 1 : 0.92,
							WebkitTextStroke: '16px #000', paintOrder: 'stroke fill',
							textShadow: '0 8px 22px rgba(0,0,0,0.45)',
						}}
					>
						{w.text.replace(/[,:]$/, '')}
						{emoji && t >= w.start ? (
							<span
								style={{
									position: 'absolute', left: '100%', top: '50%', marginLeft: 6, fontFamily: F.emoji, fontSize: 56,
									WebkitTextStroke: '0px', textShadow: 'none',
									transform: `translateY(-55%) scale(${ep}) rotate(${Math.sin(t * 9) * 12}deg) translateY(${Math.sin(t * 6) * 5}px)`,
								}}
							>
								{emoji}
							</span>
						) : null}
					</span>
				);
			})}
		</div>
	);
};

export const SUB_BLOCKS = BLOCKS;
