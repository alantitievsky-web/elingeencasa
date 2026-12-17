import React from 'react';
import {Composition} from 'remotion';
import {TL} from './lib/core';
import {Video} from './Video';
import {loadLocalFonts} from './fonts';

loadLocalFonts();

export const Root: React.FC = () => (
  <Composition id="Salto" component={Video} durationInFrames={Math.ceil(TL.total * TL.fps)} fps={TL.fps} width={1080} height={1920} />
);
