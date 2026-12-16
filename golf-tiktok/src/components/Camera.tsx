import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CX} from '../theme';

export const Camera: React.FC<{scale?: number; x?: number; y?: number; ox?: number; oy?: number; rot?: number; children: React.ReactNode}> = ({
	scale = 1, x = 0, y = 0, ox = CX, oy = 620, rot = 0, children,
}) => (
	<AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(${scale}) rotate(${rot}deg)`, transformOrigin: `${ox}px ${oy}px`}}>
		{children}
	</AbsoluteFill>
);
