import React from 'react';
import {Composition, Still} from 'remotion';
import {TL} from './lib/core';
import {Cover} from './Cover';
import {Video} from './Video';
import {Gancho} from './Hooks';
import {loadLocalFonts} from './fonts';

loadLocalFonts();

export const Root: React.FC = () => (
  <>
  <Composition id="Ruleta" component={Video} durationInFrames={Math.ceil(TL.total * TL.fps)} fps={TL.fps} width={1080} height={1920} />
  <Composition id="GanchoB" component={Gancho} defaultProps={{v: 'b' as const}} durationInFrames={150} fps={30} width={1080} height={1920} />
  <Composition id="GanchoC" component={Gancho} defaultProps={{v: 'c' as const}} durationInFrames={150} fps={30} width={1080} height={1920} />
  <Still id="Portada" component={Cover} width={1080} height={1920} />
  </>
);
