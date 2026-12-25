import React from 'react';
import {Composition} from 'remotion';
import {TL} from './lib/core';
import {loadLocalFonts} from './fonts';
import {Video} from './Video';
import {Portada} from './Portada';

loadLocalFonts();
const FR = Math.ceil(TL.total * 30);

export const Root: React.FC = () => (
  <>
    <Composition id="EvN" component={Video} durationInFrames={FR} fps={30} width={1080} height={1920} defaultProps={{audio: true}} />
    <Composition id="EvNMudo" component={Video} durationInFrames={FR} fps={30} width={1080} height={1920} defaultProps={{audio: false}} />
    <Composition id="Portada" component={Portada} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
