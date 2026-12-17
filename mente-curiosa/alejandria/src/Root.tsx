import React from 'react';
import {Composition, Still} from 'remotion';
import {TL} from './lib/core';
import {Video} from './Video';
import {Cover} from './Cover';
import {loadLocalFonts} from './fonts';

loadLocalFonts();


export const Root: React.FC = () => (
  <>
    <Composition id="Alejandria" component={Video} durationInFrames={Math.ceil(TL.total * TL.fps)} fps={TL.fps} width={1080} height={1920} />
    <Still id="Portada" component={Cover} width={1080} height={1920} />
  </>
);
