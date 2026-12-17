import React from 'react';
import {INK, INK2, Ink, PAPER, RED, SEA} from './core';

/** Mapa estilizado del Mediterráneo (coordenadas aproximadas lon/lat). */
const S = 25;
export const proj = (lon: number, lat: number): [number, number] => [(lon + 6) * S, (46 - lat) * S * 1.25];
export const MAP_W = 43 * S;
export const MAP_H = 23 * S * 1.25;

const sea: [number, number][] = [
  [-5.5, 36.0], [-4.4, 36.7], [-2.0, 36.8], [-0.5, 38.3], [0.2, 38.8], [-0.3, 39.5], [0.9, 41.0], [3.2, 41.9],
  [3.1, 43.0], [4.8, 43.4], [7.3, 43.7], [8.8, 44.4], [10.2, 43.9], [10.5, 42.9], [12.2, 41.7], [14.2, 40.8],
  [15.6, 40.0], [15.7, 38.2], [16.6, 38.5], [17.1, 39.0], [16.5, 39.7], [17.2, 40.5], [18.5, 40.1], [18.0, 40.6],
  [16.0, 41.4], [14.0, 42.7], [13.6, 43.6], [12.3, 44.5], [12.4, 45.4], [13.7, 45.7], [14.5, 45.2], [16.0, 43.5],
  [18.5, 42.4], [19.5, 41.8], [19.4, 40.4], [20.2, 39.4], [21.1, 38.3], [21.6, 36.9], [22.5, 36.4], [23.2, 36.4],
  [23.0, 37.5], [24.0, 37.7], [23.0, 38.4], [22.9, 40.6], [24.0, 40.9], [26.0, 40.8], [26.2, 40.0], [26.6, 39.3],
  [27.2, 38.2], [27.3, 37.0], [28.2, 36.7], [29.6, 36.2], [30.6, 36.8], [32.0, 36.5], [34.0, 36.3], [35.9, 36.8],
  [36.2, 36.2], [35.8, 35.0], [35.5, 33.9], [35.1, 33.0], [34.5, 31.6], [34.2, 31.3], [32.3, 31.2], [31.0, 31.6],
  [29.9, 31.2], [28.0, 31.1], [25.2, 31.6], [23.0, 32.6], [21.0, 32.8], [20.0, 32.0], [20.0, 31.0], [19.0, 30.3],
  [17.0, 31.0], [15.5, 31.5], [15.2, 32.3], [13.0, 32.9], [11.1, 33.2], [10.2, 33.8], [10.9, 35.0], [11.1, 36.8],
  [10.2, 37.2], [9.0, 37.1], [7.0, 36.9], [5.0, 36.8], [3.0, 36.8], [1.0, 36.4], [-1.0, 35.7], [-2.2, 35.1],
  [-4.0, 35.2], [-5.4, 35.9],
];
const islands: [number, number][][] = [
  [[12.4, 37.8], [13.3, 38.2], [15.6, 38.3], [15.1, 36.7], [14.3, 37.0], [12.6, 37.6]],
  [[8.4, 41.0], [9.8, 41.1], [9.6, 39.2], [8.5, 38.9], [8.4, 40.0]],
  [[9.4, 43.0], [9.5, 42.2], [9.2, 41.4], [8.6, 41.9], [8.7, 42.6]],
  [[23.6, 35.6], [26.3, 35.3], [26.2, 35.0], [24.0, 35.2], [23.5, 35.3]],
  [[32.3, 35.1], [34.6, 35.7], [33.9, 34.9], [32.7, 34.6]],
];
const nile: [number, number][] = [[30.4, 31.4], [31.0, 30.2], [31.2, 29.0], [30.8, 27.6], [31.4, 26.6], [32.7, 25.6], [32.9, 24.1]];

const toD = (pts: [number, number][], close = true) =>
  pts.map(([lo, la], i) => `${i ? 'L' : 'M'}${proj(lo, la).map((v) => v.toFixed(1)).join(',')}`).join(' ') + (close ? ' Z' : '');

export const CITIES = {
  alejandria: [29.9, 31.2] as [number, number],
  atenas: [23.7, 38.0] as [number, number],
  siena: [32.9, 24.1] as [number, number],
  roma: [12.5, 41.9] as [number, number],
};

export const MedMap: React.FC<{prog: number; labels?: number; nileProg?: number}> = ({prog, labels = 1, nileProg}) => {
  const sp = Math.max(0, Math.min(1, prog));
  return (
    <g>
      <rect x={-40} y={-40} width={MAP_W + 80} height={MAP_H + 80} fill={PAPER} opacity={0.0} />
      <Ink d={toD(sea)} prog={sp} fill={SEA} fillProg={Math.max(0, sp * 1.4 - 0.4) * 0.55} w={5} />
      {islands.map((isl, i) => (
        <Ink key={i} d={toD(isl)} prog={Math.max(0, sp * 1.3 - 0.3)} fill={PAPER} fillProg={sp} w={4} />
      ))}
      <Ink d={toD(nile, false)} prog={nileProg ?? Math.max(0, sp * 1.5 - 0.5)} w={5} color="#3c6d8a" />
      {/* rosa de los vientos */}
      <g transform={`translate(${MAP_W - 110} ${MAP_H - 120})`} opacity={labels * 0.8}>
        <path d="M0,-55 L10,0 L0,55 L-10,0 Z M-55,0 L0,-10 L55,0 L0,10 Z" fill={INK2} />
        <text y={-62} textAnchor="middle" fontFamily="Cinzel" fontWeight={700} fontSize={26} fill={INK}>
          N
        </text>
      </g>
      <g opacity={labels} fontFamily="Cinzel" fontWeight={700} fill={INK2}>
        <text x={proj(17, 34.3)[0]} y={proj(17, 34.3)[1]} fontSize={30} letterSpacing={6} textAnchor="middle" fontStyle="italic">
          MARE NOSTRUM
        </text>
        <text x={proj(29.5, 28.0)[0]} y={proj(29.5, 28.0)[1]} fontSize={38} letterSpacing={4} textAnchor="middle" fill={RED}>
          EGIPTO
        </text>
      </g>
    </g>
  );
};

export const CityDot: React.FC<{c: [number, number]; label?: string; o?: number; pulse?: number; dx?: number; dy?: number; size?: number}> = ({
  c,
  label,
  o = 1,
  pulse = 0,
  dx = 0,
  dy = -26,
  size = 30,
}) => {
  const [x, y] = proj(...c);
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={14 + pulse * 30} fill="none" stroke={RED} strokeWidth={4} opacity={1 - pulse} />
      <circle cx={x} cy={y} r={11} fill={RED} stroke={INK} strokeWidth={4} />
      {label ? (
        <text x={x + dx} y={y + dy} fontFamily="Cinzel" fontWeight={900} fontSize={size} fill={INK} textAnchor="middle" stroke={PAPER} strokeWidth={8} paintOrder="stroke">
          {label}
        </text>
      ) : null}
    </g>
  );
};
