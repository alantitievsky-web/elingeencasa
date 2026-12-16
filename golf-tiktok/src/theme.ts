import {spring, interpolate, Easing} from 'remotion';
import timeline from './timeline.json';
import cuesJson from './cues.json';

export const FPS = 30;
export const W = 1080;
export const H = 1920;
// Zona segura TikTok
export const SAFE = {top: 160, bottom: 480, right: 170, left: 70};
export const SAFE_X0 = SAFE.left;
export const SAFE_X1 = W - SAFE.right;
export const CX = (SAFE_X0 + SAFE_X1) / 2; // 490
export const SUB_Y = 1180;

export const C = {
	green: '#0B3D2E',
	grass: '#3FA34D',
	sand: '#E9D8A6',
	cream: '#FFF8EC',
	neon: '#E8FF3A',
	red: '#FF3B30',
	night: '#0A0F2C',
	ink: '#3B2A17',
	inkSoft: '#6B5232',
};

export const F = {
	title: 'Anton, Impact, sans-serif',
	sub: 'Montserrat, Arial Black, sans-serif',
	body: 'Inter, Arial, sans-serif',
	emoji: '"Noto Color Emoji", sans-serif',
};

export type Scene = {name: string; start: number; voEnd: number; end: number};
export type Word = {text: string; start: number; end: number; scene: number};
export const TL = timeline as {duration: number; scenes: Scene[]; words: Word[]};
export const Q = cuesJson as Record<string, number>;
export const SC = (name: string) => TL.scenes.find((s) => s.name === name)!;
export const DURATION_FRAMES = Math.ceil(TL.duration * FPS);

// ---- helpers de animacion (todo en segundos absolutos) ----
export const sp = (t: number, t0: number, cfg: {damping?: number; stiffness?: number; mass?: number} = {}) =>
	t < t0 ? 0 : spring({frame: (t - t0) * FPS, fps: FPS, config: {damping: 12, stiffness: 160, mass: 0.8, ...cfg}});

export const spIn = (t: number, t0: number) => sp(t, t0, {damping: 14, stiffness: 200});

export const ease = (t: number, t0: number, t1: number, from = 0, to = 1, e = Easing.bezier(0.22, 1, 0.36, 1)) =>
	interpolate(t, [t0, t1], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

export const lin = (t: number, t0: number, t1: number, from = 0, to = 1) =>
	interpolate(t, [t0, t1], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

// punch-in: salto rapido de zoom que se relaja lentamente
export const punch = (t: number, times: number[], amt = 0.12) =>
	times.reduce((acc, t0) => {
		if (t < t0) return acc;
		const up = sp(t, t0, {damping: 9, stiffness: 260});
		const relax = ease(t, t0 + 0.25, t0 + 1.6, 0, 1);
		return acc + amt * up * (1 - 0.7 * relax);
	}, 0);

// sacudida de camara
export const shake = (t: number, t0: number, amp = 26, dur = 0.38) => {
	if (t < t0 || t > t0 + dur) return {x: 0, y: 0};
	const k = 1 - (t - t0) / dur;
	const f = (t - t0) * 60;
	return {x: Math.sin(f * 2.1) * amp * k * k, y: Math.cos(f * 2.7) * amp * k * k};
};

export const vis = (t: number, t0: number, t1 = 1e9) => t >= t0 && t < t1;
