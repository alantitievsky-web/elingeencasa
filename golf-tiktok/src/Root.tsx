import React from 'react';
import {Composition, Still} from 'remotion';
import {FontGate} from './components/Fonts';
import {Video} from './Video';
import {Cover} from './Cover';
import {DURATION_FRAMES, FPS, H, W} from './theme';

const V: React.FC<{debug: boolean}> = ({debug}) => (
	<FontGate>
		<Video debug={debug} />
	</FontGate>
);
const P: React.FC = () => (
	<FontGate>
		<Cover />
	</FontGate>
);

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="GolfTikTok" component={V} durationInFrames={DURATION_FRAMES} fps={FPS} width={W} height={H} defaultProps={{debug: false}} />
		<Composition id="GolfTikTokDebug" component={V} durationInFrames={DURATION_FRAMES} fps={FPS} width={W} height={H} defaultProps={{debug: true}} />
		<Still id="Portada" component={P} width={W} height={H} />
	</>
);
