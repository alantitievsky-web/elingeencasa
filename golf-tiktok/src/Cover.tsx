import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ball, GrassBg, Shadow, Stamp} from './components/Graphics';
import {Grain, Vignette} from './components/Overlays';
import {C, CX, F} from './theme';

export const Cover: React.FC = () => (
	<AbsoluteFill>
		<GrassBg t={0.7} />
		<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 42%, rgba(232,255,58,0.18), rgba(0,0,0,0) 55%)'}} />
		<div style={{position: 'absolute', left: CX - 420, width: 840, top: 230, textAlign: 'center'}}>
			<div style={{font: `400 230px/0.9 ${F.title}`, color: C.cream, textShadow: '0 14px 0 rgba(0,0,0,0.3)'}}>¿EL GOLF</div>
			<div style={{font: `400 230px/0.9 ${F.title}`, color: C.neon, textShadow: '0 14px 0 rgba(0,0,0,0.3)'}}>ESTUVO</div>
		</div>
		<div style={{position: 'absolute', left: CX - 400, width: 800, top: 720, display: 'flex', justifyContent: 'center', transform: 'rotate(-8deg) scale(1.05)'}}>
			<div style={{filter: 'drop-shadow(0 12px 20px rgba(0,0,0,0.45))'}}>
				<Stamp text="PROHIBIDO?" size={140} />
			</div>
		</div>
		<Shadow x={CX + 250} y={1130} w={120} o={0.45} />
		<Ball x={CX + 250} y={1060} r={64} rot={20} />
		<div style={{position: 'absolute', left: CX - 420, width: 840, top: 1060, textAlign: 'left', font: `800 50px ${F.body}`, color: C.cream, letterSpacing: 2}}>
			📜 HISTORIA REAL
			<br />
			<span style={{color: C.neon}}>MENTE CURIOSA</span>
		</div>
		<Vignette strength={0.45} />
		<Grain opacity={0.04} />
	</AbsoluteFill>
);
