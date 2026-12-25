import { THREE, both, grp, fur, skin, bon, clo, met, glo, rbox, ball, cone, torus, lathe, tube, plate } from './gfx.js';
import { HP, GOLD, HIDE } from './arms.js';
import { C } from './rig.js';
import { band, cup, spike } from './heroes.js';

const DYE = {
  elf: { p: ['#53665a', '#d6e2d0'], t: ['#7c6a30', '#ecd690'], c: ['#24482f', '#74a068'], a: '#3f6b46' },
  dark: { p: ['#0c0913', '#3a3050'], t: ['#4a465e', '#b6b0d4'], c: ['#1c0a22', '#5a2456'], a: '#3c1440' },
  orc: { p: ['#38190e', '#93532f'], t: ['#5c4a2e', '#ceae76'], c: ['#3e160e', '#92361f'], a: '#7a2a1a' },
  dwarf: { p: ['#3c2c1c', '#96703e'], t: ['#7a5420', '#e0ac52'], c: ['#4a2814', '#a4602c'], a: '#8a4a1c' }
};
const BASE = {
  elf: { p: ['#2e4632', '#7c9c6c'], t: ['#7a6a34', '#d8c47c'], c: ['#8c8a74', '#e8e4d0'] },
  dark: { p: ['#17131f', '#4c4460'], t: ['#50496a', '#a8a0c8'], c: ['#260c26', '#642650'] },
  orc: { p: ['#3a2114', '#8a5a38'], t: ['#5a4a34', '#c0a478'], c: ['#4a1a10', '#94402a'] },
  dwarf: { p: ['#3e2a18', '#8c6034'], t: ['#6c5024', '#cca050'], c: ['#5a4a34', '#b49c70'] }
};
const X = new THREE.Color(), Y = new THREE.Color(), mix = (a, b, k) => '#' + X.set(a).lerp(Y.set(b), k).getHexString(), pair = (a, b, k) => a.map((c, i) => mix(c, b[i], k));
export function dyed(race, q, g, legend) {
  const D = DYE[race], S = BASE[race]; if (!D || legend) return q; if (!g) return { ...q, ...S, a: S.c[1] }; const k = race === 'dwarf' ? .4 : race === 'dark' ? .66 : .5;
  return { ...q, p: pair(q.p, D.p, k), t: pair(q.t, D.t, k), c: pair(q.c, D.c, k + .1), ...(q.a ? { a: mix(q.a, D.a, k) } : {}) };
}
const SOFT = (g, c, p, s, r) => met(g, c, p, s, r, { metal: .4, k: 11 });
const LEAF = [[0, -.03], [.06, .04], [.078, .14], [.05, .25], [0, .37], [-.05, .25], [-.078, .14], [-.06, .04]], BLADE = [[-.035, 0], [.045, 0], [.075, .13], [.1, .32], [.035, .2], [-.02, .1]], TUFT = (R, n, c, k = 1) => Array.from({ length: n }, (_, i) => { const a = i * 2.4, q = .3 + (i % 6) * .2; return fur(cone(3), c, [.012 + Math.sin(a) * R * q * 1.2, R * (1.25 - q * .62), Math.cos(a) * R * q * 1.25], [.045 * k, .17 * k, .03 * k], [Math.cos(a) * (.7 + q), 0, -Math.sin(a) * (.7 + q)]); });
const drop = (W, f) => { const m = W.map; W.map = o => { const r = f(o); return r === undefined ? m(o) : r; }; }, extra = (W, f) => { const p = W.parts; W.parts = () => { const r = p(); f(r); return r; }; };

const CUT = {
  elf: {
    fighter(B, q, f, W, U, kind, fem) {
      const s = q.s || 0, R = B.rad('u', .25), z = R * 1.72, heavy = kind === 'heavy', M = heavy || s ? met : skin, side = o => o.a > .62 && o.a < 2.3;
      W.st.tail = { c: q.c, k: s ? 12 : 6, th: .015, f: 1, trim: { c: q.t, m: .8, k: 8 } }; W.st.tight = { c: heavy ? ['#6c6a5c', '#cfcab4'] : ['#7c7864', '#dcd6c0'], k: 6, th: .006 }; if (W.st.waist) W.st.waist = { c: q.c, k: 6, th: .012 };
      drop(W, o => { if (o.c === C.SKIRT) return side(o) || o.t > (o.a > 2 ? .82 : .62) - (o.a < .62 ? o.a * .18 : 0) ? null : 'tail'; if (o.c === C.PELVIS) return 'tight'; if (o.c === C.THIGH && !heavy) return o.t > .62 && f.b ? 'boot' : 'tight'; if (o.c === C.UARM && !heavy) return o.t < .2 ? 'jerk' : 'skin'; });
      extra(W, r => { const leaf = [0, 1, 2].map(i => (M === met ? SOFT : skin)(plate(LEAF, .014, .005), i === 1 ? q.t : q.p, [.03 * U + i * .012 * U, z * (.66 - i * .3), (i === 1 ? .012 : 0) * U], [U * (1.25 - i * .12), U * (1.0 - i * .1), U], [0, HP, -1.0 - i * .42])); r.lu = [M(cup(0, 1.2), q.p, [.01, -.012, 0], [z * .92, z * .8, z], [0, 0, -.3]), ...leaf, ...(q.g ? [glo(ball(1), q.g, [z * .5, z * .62, 0], [.03, .03, .03], 2)] : [])]; r.lus = r.lu; });
    },
    mystic(B, q, f, W, U) {
      const w = B.ring(B.j.hips.y + .03 * U), ty = B.j.torso.y, hy = B.j.hips.y, slit = o => o.a > .46 && o.a < 1.0;
      W.st.stock = { c: ['#8c8874', '#f0ecda'], k: 6, th: .005 }; W.st.robe = { ...W.st.robe }; W.st.skirt = { ...W.st.skirt }; W.st.panel = { ...W.st.panel, c: q.c };
      drop(W, o => { if (o.c === C.SKIRT) return slit(o) && o.t > .16 ? null : undefined; if (o.c === C.THIGH) return o.nx > -.2 || o.nz > 0 ? 'stock' : null; if (o.c === C.SHIN) return f.b && o.t > .12 ? 'boot' : 'stock'; if (o.c === C.UARM) return o.t < .13 ? undefined : o.t > .82 ? 'cuffU' : 'skin'; });
      W.st.cuffU = { c: q.t, k: 8, m: .8, th: .012 };
      extra(W, r => { r.hips = [...(r.hips || []), ...both(clo(plate([[-.035, 0], [.035, 0], [.075, -.5], [.03, -.62], [-.045, -.54]], .008), q.c, [w.x * .72, .0, w.c + w.z * .72], U, [-.12, .85, .04])), met(torus(.03, 30), q.t, [0, .0, w.c], [w.x * 2 + .07, w.z * 2 + .07, .7], [HP + .06, 0, 0])]; });
    }
  },
  dark: {
    fighter(B, q, f, W, U, kind, fem) {
      const s = q.s || 0, R = B.rad('u', .25), z = R * 1.72, heavy = kind === 'heavy', sy = B.j.lu.y, ty = B.j.torso.y, hy = B.j.hips.y, w = B.ring(hy + .03 * U), n0 = sy - .3 * U;
      W.st.coat = { c: q.c, k: s ? 12 : 6, th: .016, f: 1, trim: { c: q.t, m: .8, k: 8 } }; W.st.tight = { c: ['#0c0a12', '#363044'], k: s ? 13 : 2, th: .007 };
      drop(W, o => { if (fem && !heavy && (o.c === C.CHEST || o.c === C.COLLAR)) return 'jerk'; if (fem && o.c === C.BELLY) return heavy ? undefined : 'waist'; if ((o.c === C.CHEST || o.c === C.COLLAR) && !heavy && o.nz > .1 && o.x < .012 * U + (o.y - n0) * .3) return 'skin'; if (o.c === C.BELLY) return heavy && o.y > ty + .05 * U ? undefined : heavy || o.nz < .2 ? undefined : 'skin'; if (o.c === C.UARM && !heavy) return o.t < .16 ? 'jerk' : o.t > .7 ? 'brace2' : 'skin'; if (o.c === C.SKIRT) return o.a > 1.35 && o.t < .9 - Math.max(0, 1.9 - o.a) * .5 ? 'coat' : o.a < .3 && o.t < .3 ? 'coat' : null; if (o.c === C.THIGH) return heavy && o.t > .3 ? undefined : o.t > .5 && o.t < .6 ? 'band2' : 'tight'; if (o.c === C.PELVIS) return 'tight'; });
      W.st.brace2 = { c: q.p, k: 2, th: .011, trim: { c: q.t, m: .8, k: 8 } }; W.st.band2 = { c: q.t, k: 8, m: .8, th: .012 };
      extra(W, r => { const fin = (n, k) => Array.from({ length: n }, (_, i) => SOFT(plate(BLADE, .014, .005), i % 2 ? q.t : q.p, [.012 * U + i * .03 * U, z * (.72 - i * .26), 0], [U * k, U * (1.2 - i * .18) * k, U], [0, HP, -.25 - i * .42])), cap = [met(cup(0, 1.3), q.p, [.012, -.012, 0], [z, z * .88, z * 1.06], [0, 0, -.32]), met(torus(.05, 26), q.t, [.02, .02, 0], [z * 1.98, z * 2.1, z * 1.5], [HP, .32, 0])]; r.lu = [...cap, ...fin(3, 1.05)]; r.lus = [...cap, ...fin(2, .8)]; r.torso = [...r.torso, met(band(1, 1.42, .15, 3.4, .08), q.p, [0, B.j.head.y - ty + .025 * U, B.j.head.z - .025], [.09 * U, U, .095 * U], [-.22, Math.PI, 0]), met(band(1.42, 1.47, .014, 3.4), q.t, [0, B.j.head.y - ty + .102 * U, B.j.head.z - .043], [.09 * U, U, .095 * U], [-.22, Math.PI, 0])]; });
    },
    mystic(B, q, f, W, U) {
      const s = q.s || 0, w = B.ring(B.j.hips.y + .03 * U), ty = B.j.torso.y, slit = o => o.a > .5 && o.a < 1.35;
      W.st.stock = { c: ['#0d0a13', '#3a3048'], k: 6, th: .005 }; W.st.corset = { c: ['#0c0a11', '#3c3350'], k: s ? 13 : 2, th: .02, trim: { c: q.t, m: .8, k: 8 } }; W.st.long = { c: ['#0e0b14', '#443a5a'], k: 2, th: .009, trim: { c: q.t, m: .8, k: 8 } };
      drop(W, o => { if (o.c === C.SKIRT) return slit(o) && o.t > .1 ? null : undefined; if (o.c === C.THIGH) return o.t > .55 && f.b ? 'boot' : 'stock'; if (o.c === C.SHIN) return f.b ? 'boot' : 'stock'; if (o.c === C.BELLY) return 'corset'; if (o.c === C.UARM) return o.t < .13 ? undefined : o.t > .55 ? 'long' : 'skin'; if (o.c === C.FARM) return 'long'; });
      extra(W, r => { r.torso = [...r.torso, clo(band(1, 1.75, .26, 3.1, .1), q.c, [0, B.j.head.y - ty + .075 * U, B.j.head.z - .04], [.092 * U, U, .1 * U], [-.34, Math.PI, 0]), met(band(1.75, 1.81, .016, 3.1), q.t, [0, B.j.head.y - ty + .2 * U, B.j.head.z - .085], [.092 * U, U, .1 * U], [-.34, Math.PI, 0])]; r.hips = [...(r.hips || []), met(torus(.04, 30), q.t, [0, -.01, w.c], [w.x * 2 + .07, w.z * 2 + .07, .7], [HP + .1, 0, 0]), ...both(clo(plate([[-.03, 0], [.03, 0], [.05, -.42], [0, -.56], [-.05, -.4]], .008), q.c, [w.x * .98, .0, w.c], U, [0, HP, .1]))]; r.lu = [...(r.lu || []), ...[0, 1].map(i => SOFT(plate(BLADE, .012, .004), i ? q.t : q.p, [.02 * U, .02 * U - i * .03 * U, (i - .5) * .03 * U], [U * .8, U * (.85 - i * .2), U], [0, HP, -.5 - i * .5]))]; });
    }
  },
  orc: {
    fighter(B, q, f, W, U, kind, fem) {
      const s = q.s || 0, R = B.rad('u', .25), z = R * 1.72, heavy = kind === 'heavy', sy = B.j.lu.y, ty = B.j.torso.y, hy = B.j.hips.y, w = B.ring(hy + .03 * U), F = ['#2c2018', '#8a6c4a'], at = (x, y, o = .02) => [x * U, y - ty, B.front(x * U, y) + o];
      W.st.pelt = { c: F, k: 1, th: .02, f: 1, open: 1 }; W.st.wrap2 = { c: ['#4a3a28', '#a88c64'], k: 6, th: .012 }; W.st.kilt = { c: q.c, k: s ? 12 : 6, th: .022, f: 1, trim: { c: q.t, m: .6, k: 8 } };
      drop(W, o => { if (fem) { if (o.c === C.CHEST) return heavy ? undefined : 'jerk'; if (o.c === C.COLLAR) return heavy ? undefined : 'skin'; if (o.c === C.BELLY) return heavy ? undefined : 'wrap2'; } if (!heavy && (o.c === C.CHEST || o.c === C.COLLAR)) return 'skin'; if (heavy && o.c === C.CHEST && o.y < sy - .24 * U) return 'skin'; if (o.c === C.BELLY) return 'skin'; if (o.c === C.UARM) return o.t > .84 && f.g ? 'wrap2' : 'skin'; if (o.c === C.SKIRT) return o.a < .5 ? o.t < .72 ? 'kilt' : null : o.t < .46 + .06 * Math.sin(o.a * 11) ? 'pelt' : null; if (o.c === C.THIGH) return heavy && s > 1 ? undefined : 'skin'; if (o.c === C.PELVIS) return 'pelt'; });
      extra(W, r => { const pad = heavy || s ? met : skin; r.lu = [pad(cup(0, 1.4), q.p, [.012, -.02, 0], [z * 1.08, z * .98, z * 1.16], [0, 0, -.34]), ...TUFT(R, 26, F, U * .95), ...[0, 1, 2].slice(0, 1 + Math.min(2, s)).map(i => bon(tube([[0, 0, 0], [.06, .06, 0], [.08, .17, 0]], .028, .005, 6, 7), ['#6e5e46', '#ece0c4'], [.03 * U + i * .035 * U, z * (.8 - i * .22), (i - .5) * .03 * U], U * (1.1 + s * .12), [0, 0, -.3 - i * .35]))]; r.lus = r.lu; r.torso = heavy ? r.torso : [...r.torso.slice(0, 2), ...(q.g ? r.torso.slice(-1) : []), met(torus(.16, 16), q.t, at(.0, sy - .15 * U, .04), .1 * U), ...[-1, 1].map(k => skin(tube([at(.0, sy - .15 * U, .03), at(k * .1, sy - .06 * U, .035), [k * .15 * U, sy - ty + .05 * U, .02], [k * .1 * U, sy - ty - .02 * U, B.ring(sy - .02 * U).back - .02]], .016 * U, .016 * U, 6, 10), ['#2c1a10', '#7a5030']))]; const nk = B.j.head; r.torso = [...r.torso, ...Array.from({ length: 9 }, (_, i) => { const a = (i - 4) * .3; return bon(cone(4), ['#8a7a5c', '#f4ead0'], [Math.sin(a) * .12 * U, nk.y - ty - .075 * U - Math.cos(a) * .035 * U, B.front(Math.sin(a) * .1 * U, nk.y - .1 * U) + .024], [.02, .065 - Math.abs(i - 4) * .006, .02], [PI, 0, a * .4]); })]; r.hips = [...r.hips, met(rbox(.25), q.t, [0, .02 * U, w.front + .035], [.11 * U, .085 * U, .025]), bon(ball(1), ['#8a7a5c', '#f0e4c8'], [0, .025 * U, w.front + .055], [.055 * U, .06 * U, .03])]; });
    },
    mystic(B, q, f, W, U) {
      const s = q.s || 0, R = B.rad('u', .25), sy = B.j.lu.y, ty = B.j.torso.y, w = B.ring(B.j.hips.y + .03 * U), F = ['#3a2c20', '#a4845c'], strip = o => Math.sin(o.a * 9) < -.35;
      W.st.vest = { c: q.p, k: s ? 12 : 2, th: .018, trim: { c: F, k: 1 } }; W.st.brace = { c: ['#3a2414', '#8a5c34'], k: 2, th: .014, trim: { c: q.t, m: .7, k: 8 } }; W.st.pelt = { c: F, k: 1, th: .026, f: 1, open: 1 };
      drop(W, o => { if (o.c === C.CHEST || o.c === C.COLLAR) return 'vest'; if (o.c === C.UARM) return o.t < .1 ? 'vest' : 'skin'; if (o.c === C.FARM) return o.t > .3 && o.t < .95 ? 'brace' : 'skin'; if (o.c === C.SKIRT) return o.a > .45 && o.t < .2 ? 'pelt' : o.a < .42 ? undefined : strip(o) && o.t > .34 ? null : undefined; if (o.c === C.THIGH) return o.t > .4 ? 'skin' : null; if (o.c === C.SHIN) return f.b && o.t > .3 ? 'boot' : 'skin'; });
      extra(W, r => { const nk = B.j.head, col = Array.from({ length: 34 }, (_, i) => { const a = i / 34 * PI * 2, k = 1 + (i % 3) * .1; return fur(cone(3), F, [Math.sin(a) * .15 * U * k, nk.y - ty - .055 * U - (i % 2) * .02, nk.z - .01 + Math.cos(a) * .125 * U * k], [.055 * U, .16 * U, .035 * U], [Math.cos(a) * 2.2, 0, -Math.sin(a) * 2.2]); }); r.torso = [...r.torso.slice(2), ...col, ...Array.from({ length: 7 }, (_, i) => { const a = (i - 3) * .34; return bon(cone(4), ['#8a7a5c', '#f4ead0'], [Math.sin(a) * .13 * U, sy - ty - .05 * U - Math.cos(a) * .05 * U, B.front(Math.sin(a) * .11 * U, sy - .1 * U) + .03], [.024, .08, .024], [PI, 0, a * .4]); })]; r.lu = [...(r.lu || []), ...TUFT(R, 16, F, U * .8)]; r.lf = [...(r.lf || []), met(torus(.16, 12), q.t, [0, -.05 * U, 0], [B.rad('f', .2) * 2.7, B.rad('f', .2) * 2.7, .1], [HP, 0, 0])]; });
    }
  },
  dwarf: {
    fighter(B, q, f, W, U, kind, fem) {
      const w = B.ring(B.j.hips.y + .03 * U), heavy = kind === 'heavy'; W.st.apron = { c: ['#3a2312', '#8c5a30'], k: 2, th: .022, f: 1, trim: { c: q.t, m: .8, k: 8 } };
      drop(W, o => { if (o.c === C.SKIRT) return o.a < .55 ? o.t < .78 ? 'apron' : null : o.t < .34 ? heavy ? 'tab' : 'flap' : null; if (o.c === C.BELLY && !heavy) return 'jerk'; });
      extra(W, r => { r.hips = [...r.hips, skin(torus(.09, 26), ['#2c1a0e', '#7a4e2a'], [0, .035 * U, w.c], [w.x * 2 + .05, w.z * 2 + .06, .8], [HP, 0, 0]), met(rbox(.18), q.t, [0, .035 * U, w.front + .045], [.15 * U, .13 * U, .03]), met(torus(.2, 14), ['#6a4a18', '#f0c868'], [0, .035 * U, w.front + .062], .085 * U)]; });
    }
  }
};
const PI = Math.PI;
export function recut(race, B, q, f, W, kind, fem) { const g = CUT[race]?.[kind === 'robe' || kind === 'tunic' ? 'mystic' : 'fighter']; if (g) g(B, q, f, W, B.h / 1.84, kind, fem); return W; }
