import React from 'react';
import {F} from '../theme';

// Rodillo de digitos (tipo marcador mecanico)
export const DigitRoll: React.FC<{from: string; to: string; p: number; size: number; color: string; stagger?: number}> = ({from, to, p, size, color, stagger = 0.15}) => {
	const h = size * 1.0;
	return (
		<div style={{display: 'inline-flex', font: `400 ${size}px/1 ${F.title}`, color}}>
			{to.split('').map((d, i) => {
				const a = parseInt(from[i] ?? '0', 10);
				let b = parseInt(d, 10);
				if (b < a) b += 10;
				const local = Math.max(0, Math.min(1, (p - i * stagger * (1 - p)) * 1));
				const v = a + (b - a) * local;
				const digits = Array.from({length: 21}, (_, k) => k % 10);
				return (
					<div key={i} style={{height: h, overflow: 'hidden', width: size * 0.5}}>
						<div style={{transform: `translateY(${-v * h}px)`}}>
							{digits.map((k, j) => (
								<div key={j} style={{height: h, textAlign: 'center'}}>{k}</div>
							))}
						</div>
					</div>
				);
			})}
		</div>
	);
};
