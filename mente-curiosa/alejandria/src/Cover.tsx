import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Stage, Title, INK, RED} from './lib/core';
import {Embers, Fire, Grp, Stamp, Temple} from './lib/props';

/** Portada vertical: "NO se quemó en una noche 🔥". Texto dentro de zonas seguras. */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#1b0f06'}}>
    <Img src={staticFile('parchment.jpg')} style={{position: 'absolute', width: 1240, height: 2200, left: -80, top: -140}} />
    <Stage boil={false}>
      <rect x={0} y={0} width={1080} height={1920} fill="#0b1530" opacity={0.12} />
      <Grp x={540} y={1480} s={1.15}>
        <Temple prog={1} />
      </Grp>
      {[200, 380, 540, 700, 880].map((x, i) => (
        <Grp key={i} x={x} y={1500} s={1.0 + (i % 2) * 0.35}>
          <Fire seed={i * 3} intensity={1.3} />
        </Grp>
      ))}
      <Grp x={540} y={1480}>
        <Embers n={60} w={1000} h={1000} />
      </Grp>
      <Grp x={560} y={1170} r={-12}>
        <Stamp text="MITO" prog={1} size={150} />
      </Grp>
    </Stage>
    <div
      style={{
        position: 'absolute',
        top: 210,
        left: 60,
        width: 860,
        textAlign: 'center',
        fontFamily: 'Montserrat',
        fontWeight: 900,
        textTransform: 'uppercase',
        color: '#fff',
        WebkitTextStroke: '16px #1b0f06',
        paintOrder: 'stroke fill',
        textShadow: '0 10px 0 #1b0f06, 0 18px 30px rgba(0,0,0,.5)',
        lineHeight: 1.02,
      }}
    >
      <div style={{fontSize: 230, color: '#ff4b2b'}}>NO</div>
      <div style={{fontSize: 104}}>se quemó en</div>
      <div style={{fontSize: 104, color: '#ffc21a'}}>
        una noche <span style={{WebkitTextStroke: 0}}>🔥</span>
      </div>
      <div style={{fontFamily: 'Cinzel', fontSize: 50, marginTop: 26, color: '#f1e0b8', WebkitTextStroke: '6px #1b0f06', textShadow: '0 4px 10px rgba(0,0,0,.5)'}}>
        Biblioteca de Alejandría
      </div>
    </div>
  </AbsoluteFill>
);
