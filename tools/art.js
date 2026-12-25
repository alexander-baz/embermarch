import { details, THREE, U, P, both, build, charMat, grp, fur, skin, bon, scl, clo, sto, woo, met, glo, box, rbox, ball, cone, cyl, torus, lathe, tube, plate, rock, leaves } from '../js/gfx.js';
import { sword, axe, mace, bow, horn, HP, STEEL, GOLD, HIDE } from '../js/arms.js';
import { FOE, ready } from '../js/foes.js';
import { ALLY, make, ready as called } from '../js/pets.js';
import { skill, passive, ultimate, dashing } from './skill.js';
import { portrait, loadBody, bodyOf } from '../js/heroes.js';
import { loadMoves } from '../js/moves.js';
import { SETS, still } from '../js/crowd.js';
import { CLASSES, BASES } from '../js/classes.js';
import { SK, PS } from '../js/skills.js';
import { ICONS, FACES, N as COLS, FN } from '../js/icons.js';
import { LEGENDS } from '../js/items.js';
import { extraGeo } from '../js/models.js';
import { Pic } from './relief.js';
import { BG, LJ as LJEW, weapon, WEAR, jewel } from './gear.js';
const S = 192, TAU = Math.PI * 2, C = S / 2, cache = new Map();
let seed = 1; const rnd = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; }, sow = k => { seed = 7; for (const c of k) seed = (seed * 31 + c.charCodeAt(0)) % 2147483646 + 1; for (let i = 0; i < 4; i++) rnd(); };
const cv = (n = S) => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
let G = null, tiny;
function gl() {
  if (G !== null) return G; try {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(1); r.setSize(S, S, false); r.setClearColor(0, 0); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .92; const s = new THREE.Scene(), e = new THREE.Scene();
    e.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=mix(vec3(.75,.6,.5),vec3(.4,.52,.75),smoothstep(-.05,.6,n.y));c=mix(c,vec3(.14,.12,.1),smoothstep(.02,-.3,n.y));c+=vec3(10.,7.4,5.)*pow(max(0.,dot(n,normalize(vec3(-.7,.5,.4)))),30.);c+=vec3(3.,4.,6.)*pow(max(0.,dot(n,normalize(vec3(.8,.3,.3)))),18.);gl_FragColor=vec4(c,1.);}' }))); s.environment = new THREE.PMREMGenerator(r).fromScene(e, .03).texture; s.environmentIntensity = .6;
    s.add(new THREE.HemisphereLight(0xeef0ff, 0x3a3040, 1.1)); const a = new THREE.DirectionalLight(0xffe6c0, 4.2), b = new THREE.DirectionalLight(0x7fa8ff, 1.6); a.position.set(-5, 8, 7); b.position.set(7, 1, 3); s.add(a, b); G = { r, s, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 100), mat: charMat(false, { rough: .62, emis: .3 }) };
  } catch { G = false; } return G;
}
const V = new THREE.Vector3(), BX = new THREE.Box3();
function solid(src, { r = [.1, -.5, 0], pad = .12, crop, eye, ts = 1, ex = .92, emis = .3 } = {}) {
  const g = gl(); if (!g) return null; g.r.toneMappingExposure = ex; let m, geo; if (src.isObject3D) m = src; else { geo = src.isBufferGeometry ? src : build([src].flat(9), { ao: 0 }); m = new THREE.Mesh(geo, g.mat); } g.mat.userData.u.uTs.value = ts; m.rotation.set(...r); g.s.add(m); m.updateMatrixWorld(true); BX.makeEmpty();
  m.traverse(o => { if (!o.isMesh || o.userData.skip) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) BX.expandByPoint(V.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); if (o !== m || !geo) o.material.userData.u && (o.material.userData.u.uEmis.value = emis); });
  const w = BX.max.x - BX.min.x, h = BX.max.y - BX.min.y; let cx = (BX.max.x + BX.min.x) / 2, cy = (BX.max.y + BX.min.y) / 2, k = Math.max(w, h) / 2 * (1 + pad); if (crop) { cx += w * crop[0]; cy = BX.min.y + h * crop[1]; k = h * crop[2]; } if (eye) { eye.o.getWorldPosition(V); cx = V.x; cy = V.y + eye.y; k = eye.k; }
  Object.assign(g.cam, { left: cx - k, right: cx + k, top: cy + k, bottom: cy - k }); g.cam.position.set(0, 0, 40); g.cam.updateProjectionMatrix(); const rim = U.uRim.value.clone(); U.uRim.value.set(.75, .7, .7); g.r.render(g.s, g.cam); U.uRim.value.copy(rim); g.s.remove(m); if (src.isObject3D) src.traverse(o => o.isMesh && o.geometry.dispose()); else geo.dispose(); const c = cv(); c.getContext('2d').drawImage(g.r.domElement, 0, 0); return c;
}

const bottle = (liq, cap = GOLD) => [glo(lathe([[0, .04], [.3, .06], [.42, .3], [.38, .55], [.16, .74], [.12, .76], [0, .76]], 16), liq, [0, 0, 0], 1, .75), met(torus(.14, 16), cap, [0, .8, 0], [.34, .34, .4], [HP, 0, 0]), P(lathe([[.15, .7], [.13, .98], [.2, 1.04], [.12, 1.05]], 14), ['#8aa0a8', '#eef6f8'], [0, 0, 0]), woo(cyl(10), ['#6a4428', '#b8885a'], [0, 1.12, 0], [.24, .22, .24]), P(ball(1), '#ffffff', [-.2, .42, .3], [.1, .22, .06]), met(lathe([[.32, 0], [.36, .06], [.3, .1]], 16), cap, [0, -.02, 0])];
const scroll = (c, seal) => [P(cyl(14), c, [0, 0, 0], [.42, 1.5, .42]), P(cyl(14), ['#a88a50', '#f8ecc0'], [.02, 0, .02], [.3, 1.58, .3]), ...[-.76, .76].map(y => met(cyl(12), GOLD, [0, y, 0], [.24, .16, .24])), ...[-.86, .86].map(y => met(ball(1), GOLD, [0, y, 0], .2)), clo(torus(.12, 16), seal, [0, 0, 0], [.46, .46, .8], [HP, 0, 0]), glo(rock(2, .1, 1), seal, [0, 0, .24], [.26, .26, .12], .8), clo(plate([[-.06, 0], [.06, 0], [.1, -.5], [0, -.42], [-.1, -.5]], .02), seal, [.05, -.04, .26], 1, [0, 0, .25])];
const coin = (p = [0, 0, 0], r = [0, 0, 0], s = 1, c = ['#a8701c', '#ffe08a']) => grp([met(cyl(28), c, [0, 0, 0], [1, .12, 1], [HP, 0, 0]), met(torus(.07, 28), c, [0, 0, .04], [.98, .98, .7]), met(plate([[0, .3], [.09, .1], [.3, .1], [.13, -.05], [.2, -.28], [0, -.14], [-.2, -.28], [-.13, -.05], [-.3, .1], [-.09, .1]], .05, .012), c, [0, 0, .06])], p, r, s);
const pouch = (c = ['#5b3b26', '#b8895a']) => [clo(lathe([[0, 0], [.42, .02], [.56, .3], [.44, .62], [.18, .8], [.28, 1.02], [.2, 1], [0, .96]], 18), c, [0, 0, 0]), met(torus(.14, 14), GOLD, [0, .8, 0], .42, [HP, 0, 0]), ...coin([.42, .1, .42], [-.3, .3, .2], .42), ...coin([.1, .06, .6], [-1.2, 0, 0], .4), ...coin([-.36, .08, .5], [-.8, -.3, .4], .4)];
const dye = c => [sto(lathe([[.4, 0], [.52, .16], [.54, .42], [.42, .6], [.48, .68], [.4, .7], [.36, .6], [0, .56]], 18), ['#5a5048', '#c8b8a0'], [0, 0, 0]), glo(cyl(18), c, [0, .6, 0], [.78, .06, .78], .9), glo(tube([[0, 0, 0], [.02, -.2, .03], [0, -.38, .02]], .1, .06), c, [.1, .62, .44], 1, .8), woo(cyl(7), ['#4a2a1a', '#a86a3c'], [.24, 1.06, 0], [.08, 1, .08], [0, 0, -.35]), met(cyl(8), GOLD, [.12, .74, 0], [.12, .16, .12], [0, 0, -.35]), clo(plate([[-.2, 0], [.2, 0], [.24, .24], [-.24, .24]], .02), '#e8d6a0', [0, .18, .53], 1, [-.1, 0, 0])];
const clover = () => [0, 1, 2, 3].map(i => glo(plate(Array.from({ length: 22 }, (_, j) => { const t = j / 22 * TAU; return [.028 * 16 * Math.sin(t) ** 3, .44 + .028 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; }), .06, .03), i % 2 ? '#5ac83a' : '#7ae04a', [0, 0, 0], 1, .35, [0, 0, i * HP])).concat([P(tube([[0, 0, 0], [.1, -.5, .05], [.3, -1, 0]], .06, .04), '#4a9a2a', [0, 0, -.05]), glo(ball(1), '#fff0a0', [0, 0, .1], .16, 1)]);
const die = (p, r) => grp([bon(rbox(.24), ['#d8c8a0', '#fffaf0'], [0, 0, 0], .9), ...[[0, 0]].map(([a, b]) => P(ball(1), '#a81c1c', [a, b, .45], [.22, .22, .05])), ...[[-.2, .2], [.2, -.2], [0, 0]].map(([a, b]) => P(ball(1), '#1a1620', [a, .45, b], [.16, .05, .16])), ...[[-.2, .2], [.2, -.2], [.2, .2], [-.2, -.2]].map(([a, b]) => P(ball(1), '#1a1620', [.45, a, b], [.05, .16, .16]))], p, r);

const THING = {
  silver: () => [...coin([-.3, -.2, .2], [-.5, .35, 0], 1), ...coin([.4, .15, -.1], [-.3, -.4, .2], .9), ...coin([.12, .62, -.4], [-.2, .1, 0], .85)], heal: () => bottle('#e81c24'),
  quest: () => [clo(plate([[-.4, .9], [-.05, .9], [.12, 0], [-.12, 0]], .04), ['#8a1420', '#e83a3a'], [0, 0, 0]), clo(plate([[.4, .9], [.05, .9], [-.12, 0], [.12, 0]], .04), ['#8a1420', '#c82a2a'], [0, 0, -.05]), met(torus(.1, 26), GOLD, [0, -.36, 0], .96), met(cyl(24), ['#a8701c', '#ffe08a'], [0, -.36, 0], [.86, .1, .86], [HP, 0, 0]), both(...sword({ len: .7, w: .07 }).flat(3).map(q => grp([q], [.2, -.6, .1], [0, 0, .7], .62)).flat())],
  shots: () => [0, 1, 2, 3, 4, 5, 6].map(i => { const a = i * 1.047, k = i < 6; return grp([met(lathe([[0, 0], [.17, .02], [.17, .44], [.12, .5], [0, .5]], 12), ['#8a5a14', '#ffd870'], [0, 0, 0]), glo(lathe([[.14, .5], [.13, .68], [0, .92]], 8, false), '#ffb040', [0, 0, 0], 1, 1.2)], [k ? Math.sin(a) * .36 : 0, 0, k ? Math.cos(a) * .36 : 0], [k ? Math.cos(a) * .2 : 0, 0, k ? -Math.sin(a) * .2 : 0]); })
};
const FORGE = {
  edge: () => dye('#e8261c'), hide: () => dye('#e8901c'), boots: () => dye('#3ac83a'), drum: () => dye('#3a7aff'), tome: () => dye('#b04aff'), purse: () => pouch(), charm: () => clover(), reroll: () => [...die([-.4, -.1, 0], [.4, .5, .2]), ...die([.5, .3, -.5], [.2, -.6, -.3])],
  kit: () => [P(plate([[-.8, -.5], [.8, -.5], [.8, .5], [-.8, .5]], .03), ['#c8a860', '#fff4d0'], [0, 0, 0], 1, [0, 0, .12]), met(plate([[-.72, -.42], [.72, -.42], [.72, .42], [-.72, .42], [-.72, -.42], [-.66, -.36], [-.66, .36], [.66, .36], [.66, -.36], [-.66, -.36]], .02), GOLD, [0, 0, .03], 1, [0, 0, .12]), ...grp(sword({ len: .8, w: .06 }), [-.2, -.28, .1], [0, 0, -.6], .7), glo(rock(2, .1, 1), '#e83a2c', [.5, -.2, .08], [.36, .36, .14], .7)],
  depot: () => extraGeo.chest(), wind: () => scroll(['#8a8060', '#fffbe8'], '#5ab0ff')
};

export const shot = (src, o) => { const c = solid(src, o), d = cv(); d.getContext('2d').drawImage(c, 0, 0); return d; };
const posed = (g, k) => { if (!g.userData.body) return g; g.userData.body.set = SETS[k]; return still(g); };
export const pets = {}; for (const k of ['panther', 'kat', 'shadow', 'boxer', 'mirage', 'mew', 'silhouette', 'mechanic', 'siege', 'corrupted']) Object.defineProperty(pets, k, { get: () => shot(posed(make(ALLY, k), k), { r: [.08, -.5, 0], crop: [.02, .7, .4], ...{ panther: { r: [.12, -.4, 0], crop: [-.22, .62, .47], ex: 1.8 }, shadow: { r: [.12, -.4, 0], crop: [-.16, .64, .45], ex: 1.8 }, mirage: { r: [.05, -.6, 0], crop: [-.22, .72, .32] }, boxer: { crop: [.02, .76, .34] }, mechanic: { r: [.14, .3, 0], crop: [.02, .66, .42] }, siege: { r: [.3, -.25, 0], crop: [0, .7, .42] } }[k] }) });
Object.defineProperty(pets, 'reanimated', { get: () => shot(posed(FOE.zombie(), 'zombie'), { r: [-.3, 0, 0], crop: [.06, .84, .19] }) });
const TINT = { human: ['#1a0c08', '#8a5230'], elf: ['#04140e', '#2c7a5c'], dark: ['#0a0616', '#4a3a86'], orc: ['#140a04', '#7a4a1c'], dwarf: ['#160a08', '#8a4a4a'] };
function face(id, x0) { const c = CLASSES[id], n = 128, o = cv(n), x = o.getContext('2d'), g = x.createRadialGradient(n * .5, n * .4, 6, n * .5, n * .5, n * .78), T = TINT[c.race]; g.addColorStop(0, T[1]); g.addColorStop(1, T[0]); x.fillStyle = g; x.fillRect(0, 0, n, n); const m = portrait(id, c.tier ? c.tier * 2 - 1 + Object.values(CLASSES).filter(q => q.race === c.race && q.tier === c.tier).indexOf(c) % 2 : 0, c.tier === 2 ? 4 : -1, x0), s = solid(m, { ex: .6, emis: .05, r: [.02, .42, 0], eye: { o: m.userData.head, ...m.userData.face } }); x.shadowColor = '#000000c0'; x.shadowBlur = 6; x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, n, n); x.shadowColor = '#0000'; for (const [i, q] of [[0, '#000000'], [1, '#c8a868'], [2, '#5a4420'], [3, '#00000080']]) { x.strokeStyle = q; x.strokeRect(i + .5, i + .5, n - 1 - i * 2, n - 1 - i * 2); } return o; }
const JEWEL = { N: 1, E: 1, R: 1 }, WORN = { A: 'armor', C: 'helm', G: 'gloves', B: 'boots' };
function paint(k) {
  const [t, a, b] = k.split('_'), rest = k.slice(t.length + 1); if (t === 'H' || t === 'X') return face(rest, t === 'X'); const p = new Pic(k); if (t === 's') return skill(p, SK[rest], pets); if (t === 'p') return passive(p, PS[rest], pets); if (t === 'u') return ultimate(p, a, b, pets); if (t === 'dash') return dashing(p, a);
  const burst = () => p.burst(50, 50, ['#7a4a18', '#b8802c', '#e8c060'], { n: 14, r0: 8, r1: 78, w: .09, a: .42 }), tile = q => p.tile(...BG[q]);
  if (t === 'W') { tile('weapon'); weapon(p, a, +b); } else if (WORN[t]) { tile('armor'); WEAR[WORN[t]](p, a, +b); } else if (JEWEL[t]) { tile('jewel'); jewel(p, t, +a); }
  else if (t === 'L') { if (LJEW[a]) { tile('jewel'); burst(); LJEW[a](p); } else if (LEGENDS[a].look) { tile('armor'); burst(); WEAR[LEGENDS[a].slot](p, b, 4, LEGENDS[a].look); } else { tile('weapon'); burst(); weapon(p, b, 4, a); } }
  else { const f = t === 'f' ? FORGE[a] : THING[k]; tile('misc'); p.image(shot(f(), { r: t === 'f' ? [.35, -.35, 0] : [.25, -.35, 0], pad: .06 }), { s: 92, sat: .92 }); } return p.finish();
}
export function pic(k) { let u = cache.get(k); if (!u) { try { u = paint(k); } catch (e) { console.warn('icon', k, e.stack?.slice(0, 300)); u = cv(1); } cache.set(k, u); } return u; }
export const art = k => pic(k).toDataURL('image/png');
export const KEYS = { skills: ICONS.filter(k => k[0] === 's' && k[1] === '_'), passives: ICONS.filter(k => k[0] === 'p' && k[1] === '_'), ults: ICONS.filter(k => /^(u|dash)_/.test(k)), arms: ICONS.filter(k => /^W_|^L_(giants|redh|far|spl|star|wint|crook|grave)/.test(k)), armor: ICONS.filter(k => /^A_|^L_(thorns|martyr)/.test(k)), helms: ICONS.filter(k => /^C_|^L_(dread|council)/.test(k)), gloves: ICONS.filter(k => /^G_|^L_(twice|mercy)/.test(k)), boots: ICONS.filter(k => /^B_|^L_(throng|rebirth)/.test(k)), jewels: ICONS.filter(k => /^[NER]_|^L_(twin|still|echo|blood|hours|ashen)/.test(k)), things: ICONS.filter(k => THING[k] || /^f_/.test(k)), heads: FACES }; export const ALL = ICONS;
const sheet = (keys, n, cell) => { const c = cv(1); c.width = n * cell; c.height = Math.ceil(keys.length / n) * cell; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; keys.forEach((k, i) => x.drawImage(pic(k), i % n * cell, (i / n | 0) * cell, cell, cell)); return c; };
export const atlas = () => ({ icons: sheet(ICONS, COLS, 64).toDataURL('image/webp', .86), faces: sheet(FACES, FN, 128).toDataURL('image/webp', .88), count: ICONS.length, heads: FACES.length });
export const prepare = () => Promise.all([details, loadMoves(), ready(['zombie']), called(Object.keys(ALLY)), ...BASES.flatMap(b => [loadBody(bodyOf(b)), loadBody(bodyOf(b, true))])]);
