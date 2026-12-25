import { SK, PS } from './skills.js';
import { CLASSES, WEAPONS, ARMORS, DASH } from './classes.js';
import { LEGENDS } from './items.js';
import { FORGE } from './data.js';
const G = [0, 1, 2, 3, 4], all = Object.values(CLASSES);
export const ICONS = [
  ...Object.keys(SK).map(k => 's_' + k), ...Object.keys(PS).map(k => 'p_' + k), ...new Set(all.map(c => `u_${c.ult.kind}_${c.ult.e}`)), ...Object.keys(DASH).map(k => 'dash_' + k),
  ...Object.keys(WEAPONS).flatMap(k => G.map(g => `W_${k}_${g}`)), ...['A', 'C', 'G', 'B'].flatMap(s => Object.keys(ARMORS).flatMap(k => G.map(g => `${s}_${k}_${g}`))), ...['N', 'E', 'R'].flatMap(k => G.map(g => `${k}_${g}`)),
  ...Object.entries(LEGENDS).flatMap(([k, l]) => l.look ? Object.keys(ARMORS).map(a => `L_${k}_${a}`) : l.for ? l.for.map(w => `L_${k}_${w}`) : ['L_' + k]),
  ...Object.keys(FORGE).map(k => 'f_' + k), 'silver', 'heal', 'shots', 'quest'
], FACES = ['H_', 'X_'].flatMap(p => all.map(c => p + c.id)), N = 24, FN = 10, FIGS = ['J_', 'K_'].flatMap(p => all.filter(c => c.tier).map(c => p + c.id)), JN = 12;
const rows = Math.ceil(ICONS.length / N), fr = Math.ceil(FACES.length / FN), AT = new Map([...ICONS.map((k, i) => [k, `${i % N / (N - 1) * 100}% ${(i / N | 0) / (rows - 1) * 100}%`]), ...FACES.map((k, i) => [k, `${i % FN / (FN - 1) * 100}% ${(i / FN | 0) / (fr - 1) * 100}%`]), ...FIGS.map((k, i) => [k, `${i % JN / (JN - 1) * 100}% ${(i / JN | 0) / (Math.ceil(FIGS.length / JN) - 1) * 100}%`])]);
export const ic = (k, cl = '') => `<x-ic class="ic ${k[1] === '_' && (k[0] === 'H' || k[0] === 'X') ? 'face ' : k[1] === '_' && (k[0] === 'J' || k[0] === 'K') ? 'figure ' : ''}${cl}" style="background-position:${AT.get(k) || (console.warn('icon', k), '0 0')}"></x-ic>`;
export const known = k => AT.has(k), SIZE = { cols: N, rows, faceCols: FN, faceRows: fr };
