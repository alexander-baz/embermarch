import { THREE, P, both, build, charMat, grp, fur, skin, bon, scl, chi, clo, sto, woo, met, glo, box, rbox, ball, cone, cyl, torus, lathe, tube, plate, rock, leaves } from './gfx.js';
import { sword, bow, grip, horn, diamond, mace, roundShield, kite, HP, STEEL, IRON, GOLD, BRASS, HIDE } from './arms.js';
import { CLASSES } from './classes.js';
import { J } from './bosses.js';
const G3 = THREE.Group; let SK = ['#b98660', '#eabf9a'];
const gem = (c, p, s, n = 3) => glo(rock(3, .06, 0), c, p, s, n);
const rhomb = (h, w) => plate([[0, h], [w, 0], [0, -h], [-w, 0]], .05, .01);

const blade = (pts, c, z = 0, r = [0, 0, 0], d = .045, b = .016) => met(plate(pts, d, b), c, [0, z, 0], 1, r);
const shaft = (len, c, bands = '#c8a050', y = .1) => [woo(cyl(7), c, [0, y, 0], [.06, len, .06]), ...[-.34, -.12, .34].map(k => met(torus(.2, 9), bands, [0, y + len * k, 0], .1, [HP, 0, 0])), met(cone(6), bands, [0, y - len / 2 - .06, 0], [.09, .16, .09], [Math.PI, 0, 0])];
const claw = (c, t, n, len, g) => [met(rbox(.25), t, [0, .03, 0], [.2, .16, .2]), met(torus(.1, 12), t, [0, -.06, 0], [.24, .24, .4], [HP, 0, 0]), ...Array.from({ length: n }, (_, i) => { const x = (i - (n - 1) / 2) * .075; return met(plate([[-.022, 0], [.026, 0], [.034, len * .55], [.004, len], [-.012, len * .6]], .02, .006), c, [x, .1, .03], 1, [0, HP, -x * 1.2]); }), ...(g ? [gem(g, [0, .03, .11], [.09, .09, .06])] : [])];
const head2 = (y, parts) => grp(parts, [0, y, 0]);
export const WEAPON = {
  sns: [
    () => sword({ len: 1.1, w: .075, c: ['#6e7a84', '#dfe6ea'], guard: '#a8863e', style: 0 }), () => sword({ len: 1.22, w: .085, c: ['#6a5a7a', '#e2d8f0'], guard: '#c8a050', style: 1, gem: '#ff5a4a', wrap: '#4a1a24' }), () => sword({ len: 1.26, w: .1, c: ['#4a5a7a', '#d0e0ff'], guard: '#d8b060', style: 2, gem: '#6a9aff', wrap: '#1a2440' }),
    () => sword({ len: 1.36, w: .1, c: ['#2e5a6a', '#b8f4ff'], guard: '#d8b060', style: 2, gem: '#5af0ff', rune: '#5ae0ff', wrap: '#14303a' }), () => sword({ len: 1.44, w: .115, c: ['#8a6a20', '#fff2c0'], guard: '#ffe08a', style: 3, gem: '#ff8a2c', rune: '#ffd060', wrap: '#5a1a14' }),
    () => sword({ len: 1.46, w: .11, c: ['#7a8ab8', '#ffffff'], guard: '#ffe8a8', style: 3, gem: '#8ae8ff', rune: '#a8d8ff', wrap: '#1a2a5a' }), () => sword({ len: 1.46, w: .12, c: ['#14080c', '#a83a3a'], guard: '#3a1014', style: 3, gem: '#ff2a3a', rune: '#ff2030', wrap: '#14080a' })
  ],
  two: [
    () => sword({ len: 1.5, w: .1, c: ['#6e7a84', '#dfe6ea'], guard: '#8a7a5a', style: 0, hilt: .5 }), () => sword({ len: 1.52, w: .15, c: ['#5a3a34', '#d8b0a0'], guard: '#a86a3a', style: 2, wrap: '#3a1410', hilt: .5 }), () => sword({ len: 1.62, w: .14, c: ['#46566a', '#d8ecff'], guard: GOLD, style: 1, gem: '#6ab0ff', wrap: '#1a2a4a', hilt: .52 }),
    () => sword({ len: 1.68, w: .17, c: ['#26201e', '#b89a7a'], guard: '#c86a2c', style: 3, gem: '#ff6a2c', rune: '#ff7a2c', wrap: '#2a100a', hilt: .55 }), () => sword({ len: 1.76, w: .16, c: ['#9a8a50', '#ffffff'], guard: '#ffe8a0', style: 3, gem: '#8af0ff', rune: '#9ae8ff', wrap: '#2a3a6a', hilt: .55 }),
    () => sword({ len: 1.78, w: .17, c: ['#7a8ab8', '#ffffff'], guard: '#ffe8a8', style: 2, gem: '#8ae8ff', rune: '#a8d8ff', wrap: '#1a2a5a', hilt: .55 }), () => [sword({ len: 1.8, w: .18, c: ['#1a0408', '#d83a3a'], guard: '#3a1014', style: 3, gem: '#ff2a3a', rune: '#ff2030', wrap: '#14080a', hilt: .55 }), both(bon(tube([[0, 0, 0], [.26, .16, 0], [.34, .5, 0]], .06, .012, 6, 6), ['#2a0a0e', '#c84a4a'], [.05, .1, 0]))]
  ],
  dual: [
    () => sword({ len: 1.12, w: .07, c: ['#6e7a84', '#ccd4d8'], guard: '#8a7a5a' }), () => sword({ len: 1.24, w: .062, c: ['#7f92a8', '#eaf4ff'], guard: GOLD, style: 1, wrap: '#2a3a5a' }), () => sword({ len: 1.3, w: .085, c: ['#6a5a7a', '#e2d8f0'], guard: '#c8a050', style: 1, gem: '#ff5a4a', wrap: '#4a1a24' }),
    () => sword({ len: 1.38, w: .1, c: ['#2e5a6a', '#b8f4ff'], guard: '#d8b060', style: 2, gem: '#5af0ff', rune: '#5ae0ff', wrap: '#14303a' }), () => sword({ len: 1.46, w: .115, c: ['#8a6a20', '#fff2c0'], guard: '#ffe08a', style: 3, gem: '#ff8a2c', rune: '#ffd060', wrap: '#5a1a14' }),
    () => sword({ len: 1.5, w: .11, c: ['#7a8ab8', '#ffffff'], guard: '#ffe8a8', style: 3, gem: '#8ae8ff', rune: '#a8d8ff', wrap: '#1a2a5a' }), () => sword({ len: 1.5, w: .12, c: ['#1a0a1a', '#e04a6a'], guard: '#3a1024', style: 2, gem: '#ff3a6a', rune: '#ff2a5a', wrap: '#14080a' })
  ],
  pole: [
    () => [shaft(2, ['#3a2517', '#7a5232'], IRON[1]), blade([[-.05, 0], [.06, 0], [.17, .3], [.12, .62], [-.03, .78], [-.02, .3]], STEEL, 1.08)], () => [shaft(2.05, ['#2a1a12', '#6a4428'], '#8a7a5a'), blade([[.02, .1], [.14, .02], [.42, -.06], [.5, .3], [.36, .58], [.12, .42], [.02, .4]], ['#5a4a40', '#c8a890'], .98), blade([[-.02, .14], [-.24, .22], [-.02, .32]], ['#5a4a40', '#c8a890'], .98), met(cone(5), ['#5a4a40', '#c8a890'], [0, 1.52, 0], [.09, .34, .09])],
    () => [shaft(2.1, ['#4a1a1e', '#a83a3a'], GOLD), met(diamond(.12, .85, .8), ['#6a7a90', '#eef6ff'], [0, 1.08, 0], [1, 1, .55]), both(met(plate([[0, 0], [.2, .12], [.16, .34], [.05, .16]], .04, .01), GOLD, [.03, 1.02, 0])), clo(cone(7, true), '#c83a2c', [0, 1.02, 0], [.18, .28, .18], [Math.PI, 0, 0])],
    () => [shaft(2.15, ['#1a2a34', '#4a7a90'], '#c8e0e8'), blade([[.02, .06], [.16, -.04], [.46, .02], [.42, .3], [.5, .6], [.16, .44], [.02, .46]], ['#2e5a6a', '#b8f4ff'], .98), blade([[-.02, .1], [-.3, .02], [-.22, .22], [-.34, .42], [-.02, .32]], ['#2e5a6a', '#b8f4ff'], .98), met(diamond(.07, .6, .6), ['#4a8a9a', '#e0ffff'], [0, 1.4, 0], [1, 1, .4]), gem('#5af0ff', [0, 1.24, .05], [.1, .14, .1])],
    () => [shaft(2.2, ['#b8903a', '#fff0b8'], '#ffffff'), met(diamond(.12, .9, .6), ['#c8a040', '#ffffff'], [0, 1.16, 0], [1, 1, .4]), both(met(plate([[0, 0], [.2, .04], [.46, .4], [.24, .3], [.3, .58], [.06, .3]], .035, .01), ['#e8c060', '#ffffff'], [.03, 1.04, 0])), gem('#8af0ff', [0, 1.2, .06], [.12, .18, .1], 4)],
    () => [shaft(2.2, ['#5a6a9a', '#e0e8ff'], '#ffe8a8'), met(diamond(.13, .95, .6), ['#7a8ab8', '#ffffff'], [0, 1.16, 0], [1, 1, .4]), both(met(plate([[0, 0], [.3, -.06], [.44, .26], [.2, .18], [.1, .44]], .04, .01), ['#7a8ab8', '#ffffff'], [.03, 1.04, 0])), glo(torus(.05, 20), '#8ae8ff', [0, 1.14, 0], .44, 2.4), gem('#8ae8ff', [0, 1.2, .06], [.12, .18, .1], 4)],
    () => [shaft(2.2, ['#14080a', '#5a1a20'], '#c84a4a'), blade([[.02, 0], [.12, -.06], [.36, .2], [.42, .7], [.2, 1.06], [.22, .5], [.02, .4]], ['#1a0408', '#d83a3a'], 1), both(bon(cone(4), ['#2a0a0e', '#c84a4a'], [.12, 1.02, 0], [.07, .3, .07], [0, 0, -1.1])), gem('#ff2a3a', [0, 1.12, .06], [.12, .16, .1], 4)]
  ],
  dagger: [
    () => sword({ len: .56, w: .06, c: ['#7a8a98', '#f0f8ff'], guard: '#a8b4c0', style: 0 }), () => sword({ len: .6, w: .07, c: ['#5a8ab0', '#d8f4ff'], guard: '#c8d8e0', style: 1, gem: '#8ae0ff', wrap: '#1a3a5a' }), () => sword({ len: .62, w: .08, c: ['#4a1a1e', '#d87a6a'], guard: '#8a4a2a', style: 2, gem: '#ff4a2c', wrap: '#2a0c0a' }),
    () => sword({ len: .66, w: .085, c: ['#7a1430', '#ffb0c0'], guard: '#e0a0b0', style: 3, gem: '#ff4a7a', rune: '#ff5a80', wrap: '#3a0a1a' }), () => sword({ len: .72, w: .085, c: ['#8a8a50', '#ffffff'], guard: '#ffe8a0', style: 3, gem: '#8af0ff', rune: '#c8f0ff', wrap: '#2a3a6a' }),
    () => sword({ len: .76, w: .09, c: ['#7a8ab8', '#ffffff'], guard: '#ffe8a8', style: 2, gem: '#8ae8ff', rune: '#a8d8ff', wrap: '#1a2a5a' }), () => sword({ len: .76, w: .09, c: ['#0e1a14', '#5ae0a0'], guard: '#1a3a2a', style: 3, gem: '#5affa0', rune: '#3aff9a', wrap: '#08140e' })
  ],
  fist: [
    () => claw(['#8a8478', '#f0ead8'], '#7a5232', 3, .42), () => claw(['#7a8690', '#e8f0f4'], '#8a3a2a', 3, .5), () => claw(['#5a6a34', '#d8e890'], '#4a5a2a', 4, .54, '#c8ff5a'), () => claw(['#7a1420', '#ffb0a8'], '#4a0e14', 4, .6, '#ff4a3a'), () => claw(['#8a7a40', '#ffffff'], '#e8c860', 4, .66, '#8af0ff'), () => claw(['#7a8ab8', '#ffffff'], '#ffe8a8', 4, .7, '#8ae8ff'), () => claw(['#1a0a1a', '#d85a3a'], '#3a1410', 5, .7, '#ff6a2c')
  ],
  blunt: [
    () => [woo(cyl(7), ['#3a2517', '#7a5232'], [0, .2, 0], [.07, 1.1, .07]), ...[0, 1, 2, 3, 4, 5].map(i => met(plate([[.04, -.14], [.16, -.1], [.2, .06], [.12, .18], [.04, .2]], .03, .008), IRON, [0, .8, 0], 1, [0, i * 1.047, 0])), met(ball(1), IRON, [0, 1, 0], .12), grip(.24, HIDE, '#8a7a5a')], () => [mace({ c: ['#5a4a6a', '#c8b8e0'], len: 1.15, spikes: 14, r: .2, haft: ['#2a1a24', '#6a4a5a'] }), met(torus(.12, 12), GOLD, [0, .72, 0], .2, [HP, 0, 0])],
    () => [met(cyl(7), ['#3a342a', '#8a7a5a'], [0, .2, 0], [.075, 1.15, .075]), bon(ball(2), ['#a89878', '#f4e8cc'], [0, .98, 0], [.36, .4, .4]), both(P(ball(0), '#14080a', [.08, 1, .17], .09), glo(ball(0), '#ffb02c', [.08, 1, .185], .055, 5)), both(bon(cone(5), ['#8a7c5c', '#fff4dc'], [.2, 1.12, -.02], [.09, .3, .09], [0, 0, -.8])), grip(.26, '#3a1a14', '#8a7a5a')],
    () => [met(cyl(8), ['#2e5a6a', '#b8f4ff'], [0, .22, 0], [.075, 1.2, .075]), met(rbox(.18), ['#c8d8e0', '#ffffff'], [0, .98, 0], [.52, .3, .28]), both(met(plate([[0, -.1], [.1, -.14], [.34, .16], [.12, .1], [.16, .34], [0, .16]], .04, .012), '#d8b060', [.2, 1, 0]), met(rbox(.2), '#d8b060', [.24, .98, 0], [.07, .34, .32])), gem('#5af0ff', [0, .98, .16], [.14, .18, .08]), grip(.26, '#14303a', '#d8b060')],
    () => [met(cyl(8), ['#8a6a20', '#fff2c0'], [0, .25, 0], [.08, 1.3, .08]), sto(rbox(.16), ['#26282e', '#7a7e8a'], [0, 1.06, 0], [.66, .4, .38]), both(met(rbox(.2), '#ffe08a', [.3, 1.06, 0], [.09, .46, .43]), glo(box(), '#ff8a2c', [.12, 1.06, .195], [.04, .3, .02], 3)), met(cone(5), '#ffe08a', [0, 1.36, 0], [.13, .26, .13]), gem('#ffb03a', [0, 1.06, .21], [.14, .2, .07], 4), grip(.28, '#5a1a14', '#ffe08a')],
    () => [met(cyl(8), ['#5a6a9a', '#e0e8ff'], [0, .25, 0], [.08, 1.3, .08]), both(blade([[.02, -.2], [.16, -.24], [.5, -.02], [.44, .24], [.5, .46], [.14, .28], [.02, .26]], ['#7a8ab8', '#ffffff'], 1)), met(diamond(.07, .4, .5), '#ffe8a8', [0, 1.24, 0], [1, 1, .4]), gem('#8ae8ff', [0, 1.04, .06], [.14, .2, .1], 4), grip(.28, '#1a2a5a', '#ffe8a8')],
    () => [met(cyl(8), ['#2a1410', '#8a3a24'], [0, .25, 0], [.08, 1.3, .08]), blade([[.02, -.22], [.18, -.3], [.56, -.14], [.62, .3], [.4, .56], [.14, .3], [.02, .28]], ['#3a0e0a', '#ff8a5a'], 1), both(bon(cone(5), ['#2a1410', '#f0c090'], [.1, 1.3, 0], [.09, .42, .09], [0, 0, -.7])), bon(cone(5), ['#2a1410', '#f0c090'], [-.2, 1.02, 0], [.12, .4, .12], [0, 0, HP]), gem('#ff6a2c', [0, 1.04, .06], [.14, .2, .1], 4), grip(.28, '#2a0c0a', '#8a3a24')]
  ],
  bow: [
    () => bow({ h: .9, c: ['#4a2e18', '#a06a38'] }),
    () => [bow({ h: .98, c: ['#3a6a8a', '#c8f0ff'], tip: '#e0f8ff', str: '#c8f0ff', k: 5, r: .05 }), ...[-1, 1].flatMap(s => [.35, .62].map(y => glo(cone(4), '#8ae0ff', [0, s * y, .1], [.07, .22, .07], 1.2, [HP - s * .4, 0, 0])))],
    () => [bow({ h: 1.04, c: ['#4a1418', '#c84a38'], tip: '#ffd890', str: '#ffd8a0', k: 9, r: .055 }), ...[-1, 1].map(s => met(plate([[0, 0], [.14, .1], [.1, .5], [-.04, .3]], .04, .01), GOLD, [0, s * .16, .06], [1, s, 1], [0, -HP, 0])), gem('#ff7a3a', [0, 0, .1], [.12, .18, .12])],
    () => [bow({ h: 1.12, c: ['#2a1a3a', '#8a5ac8'], tip: '#f0e0ff', str: '#d8a0ff', k: 3, r: .058 }), ...[-1, 1].flatMap(s => [.22, .46, .7].map((y, i) => bon(cone(4), ['#5a3a7a', '#f0e6ff'], [0, s * y, .14 - i * .03], [.07, .3 - i * .05, .08], [HP - s * .7, 0, 0]))), gem('#c05aff', [0, 0, .12], [.14, .2, .12])],
    () => [bow({ h: 1.2, c: ['#c8a040', '#fff4c8'], tip: '#ffffff', str: '#fff8d0', k: 8, r: .055 }), ...[-1, 1].flatMap(s => [0, 1, 2, 3].map(i => met(plate([[0, 0], [.12, .06], [.3 - i * .04, .42 - i * .05], [.04, .22]], .025, .006), ['#ffe8a0', '#ffffff'], [0, s * (.12 + i * .2), .07 - i * .02], [1, s, 1], [0, -HP, 0]))), gem('#8af0ff', [0, 0, .12], [.15, .22, .13], 4)]
  ],
  staff: [
    () => [woo(tube([[0, -.95, 0], [.02, -.3, .02], [-.02, .4, 0], [0, 1, 0]], .045, .05, 6, 10), ['#3a2517', '#8a5a34']), both(woo(tube([[0, 0, 0], [.18, .1, 0], [.18, .34, 0], [.04, .46, 0]], .045, .015), '#6a4428', [0, .96, 0])), gem('#8fd0ff', [0, 1.2, 0], [.2, .28, .2])],
    () => [met(cyl(7), ['#3a2a3a', '#7a6a8a'], [0, .05, 0], [.07, 2, .07]), bon(ball(2), ['#a89878', '#f0e4c8'], [0, 1.16, 0], [.26, .3, .28]), both(P(ball(0), '#14080a', [.065, 1.17, .12], .07), glo(ball(0), '#ff4a2c', [.065, 1.17, .13], .04, 5), horn(['#3a2a24', '#d8c8a0'], [[.1, 1.26, 0], [.28, 1.36, 0], [.3, 1.62, .04]], .05)), met(torus(.15, 10), GOLD, [0, .98, 0], .17, [HP, 0, 0])],
    () => [woo(tube([[0, -1, 0], [.03, -.3, 0], [-.03, .4, .02], [0, 1.02, 0]], .045, .05, 7, 12), ['#5a6a4a', '#d0e0a8']), both(...[0, 1, 2].map(i => clo(plate([[0, 0], [.16, .08], [.36 - i * .06, .34 + i * .06], [.1, .2]], .02), ['#4a8a5a', '#c8ffb0'], [.02, .92 + i * .1, 0], 1, [0, i * .5 - .4, i * .2]))), gem('#a8ff8a', [0, 1.36, 0], [.2, .34, .2], 3.4), met(torus(.07, 16), '#e8e0a0', [0, 1.36, 0], .5, [.3, .4, 0])],
    () => [woo(tube([[0, -1, 0], [-.05, -.4, .02], [.05, .3, -.02], [0, .98, 0]], .055, .065, 7, 12), ['#4a3020', '#b08850']), ...[0, 1, 2, 3].map(i => woo(tube([[0, 0, 0], [Math.sin(i * 1.571) * .2, .16, Math.cos(i * 1.571) * .2], [Math.sin(i * 1.571 + .5) * .22, .46, Math.cos(i * 1.571 + .5) * .22], [0, .66, 0]], .045, .015, 6, 8), ['#6a4a2c', '#d0a868'], [0, .94, 0])), clo(leaves(26, .2, 4, 1), ['#4a8a3a', '#d0ff8a'], [0, 1.44, 0], [.6, .6, .6]), gem('#ffe06a', [0, 1.26, 0], [.22, .3, .22], 4)],
    () => [met(cyl(8), ['#b8903a', '#fff0b8'], [0, .05, 0], [.075, 2.05, .075]), ...[-.5, 0, .5].map(y => met(torus(.2, 10), '#ffffff', [0, y, 0], .12, [HP, 0, 0])), both(met(plate([[0, 0], [.22, .1], [.42, .5], [.2, .36], [.24, .74], [.06, .42]], .04, .012), ['#e8c060', '#ffffff'], [.04, 1, 0])), gem('#ffffff', [0, 1.44, 0], [.24, .38, .24], 3), glo(torus(.05, 24), '#8ae8ff', [0, 1.44, 0], .74, 3, [0, 0, 0]), glo(torus(.05, 24), '#8ae8ff', [0, 1.44, 0], .62, 3, [0, HP, 0])]
  ],
  rod: [
    () => [woo(tube([[0, -.9, 0], [.03, -.2, 0], [-.02, .5, 0], [0, .95, 0]], .04, .045, 6, 10), ['#4a3a2c', '#9a8060']), bon(ball(2), ['#b0a080', '#f0e6cc'], [0, 1.1, 0], [.24, .27, .26]), both(P(ball(0), '#0c140c', [.06, 1.11, .11], .065), glo(ball(0), '#8affc0', [.06, 1.11, .12], .04, 5)), ...[0, 1, 2].map(i => clo(plate([[0, 0], [.05, -.18], [0, -.32], [-.05, -.18]], .01), ['#5a7a6a', '#d0e8d8'], [Math.sin(i * 2.1) * .1, .92, Math.cos(i * 2.1) * .1], 1, [0, i * 2.1, 0]))],
    () => [woo(cyl(7), ['#241c28', '#5a4a60'], [0, .05, 0], [.07, 2, .07]), both(met(plate([[0, 0], [.14, .02], [.34, .3], [.3, .62], [.2, .34], [.04, .2]], .04, .01), ['#3a3040', '#a890b8'], [.02, .96, 0])), gem('#c05aff', [0, 1.26, 0], [.2, .3, .2], 3.4), ...[0, 1, 2].map(i => met(torus(.2, 8), '#a890b8', [0, .2 + i * .24, 0], .11, [HP, 0, 0]))],
    () => [bon(tube([[0, -1, 0], [.04, -.4, .02], [-.04, .3, 0], [0, .98, 0]], .05, .06, 7, 14), ['#6a6048', '#e8dcc0']), ...[0, 1, 2, 3].map(i => bon(tube([[0, 0, 0], [Math.sin(i * 1.571) * .26, .14, Math.cos(i * 1.571) * .26], [Math.sin(i * 1.571) * .22, .5, Math.cos(i * 1.571) * .22]], .05, .01, 6, 7), ['#8a7c5c', '#fff4dc'], [0, .92, 0])), glo(ball(2), '#7aff9a', [0, 1.24, 0], .27, 2.6)],
    () => [met(cyl(7), ['#1c3448', '#6ab0d0'], [0, .05, 0], [.075, 2.05, .075]), both(met(tube([[0, 0, 0], [.26, .1, 0], [.36, .46, 0], [.14, .74, 0]], .06, .015, 7, 10), ['#3a6a88', '#c8f4ff'], [0, .98, 0])), ...[0, 1, 2].map(i => glo(rock(i + 2, .06, 0), '#6af0ff', [Math.sin(i * 2.1) * .13, 1.3 + i * .1, Math.cos(i * 2.1) * .13], [.13, .24, .13], 3.4)), met(torus(.14, 14), GOLD, [0, 1, 0], .24, [HP, 0, 0])],
    () => [met(tube([[0, -1, 0], [.03, -.3, 0], [-.03, .4, 0], [0, 1, 0]], .05, .06, 8, 12), ['#8a94b8', '#ffffff']), both(met(plate([[0, 0], [.2, .06], [.52, .5], [.3, .4], [.38, .74], [.16, .52], [.18, .84], [.02, .5]], .03, .01), ['#c8d0f0', '#ffffff'], [.03, .96, 0])), glo(lathe([[0, 0], [.13, .12], [.15, .24], [.05, .48], [0, .62]], 10), '#a8c8ff', [0, 1.14, 0], 1, 3), ...[0, 1, 2].map(i => glo(ball(0), '#d8e8ff', [Math.sin(i * 2.1) * .3, 1.1 + i * .22, Math.cos(i * 2.1) * .3], .08, 4))]
  ]
};
export const LEGEND_W = {
  farwind: () => [bow({ h: 1.2, c: ['#1a4a3a', '#6ae0a0'], tip: '#fff0b0', str: '#c8ffd8', k: 4, r: .065 }), ...[-1, 1].flatMap(s => [[.3, .5], [.6, .36]].map(([y, h]) => bon(cone(5), ['#1a4a3a', '#fff0b0'], [0, s * y, .16], [.1, h, .1], [HP - s * .8, 0, 0]))), gem('#ffd23a', [0, 0, .14], [.17, .24, .15], 4)],
  splinter: () => [bow({ h: 1.18, c: ['#3a4a9a', '#e0e8ff'], tip: '#ffffff', str: '#b0c8ff', k: 8, r: .05 }), ...[-1, 1].map(s => met(torus(.06, 22), ['#8aa0ff', '#ffffff'], [0, s * .34, .06], .36, [0, HP, 0])), ...[-1, 1].map(s => met(plate([[0, 0], [.16, .06], [.4, .5], [.05, .3]], .03, .008), ['#c8d4ff', '#ffffff'], [0, s * .54, .06], [1, s, 1], [0, -HP, 0])), gem('#7a9aff', [0, 0, .13], [.18, .18, .15], 4)],
  stareater: () => [met(cyl(7), ['#2a1a5a', '#8a7ae0'], [0, .05, 0], [.08, 2, .08]), met(ball(2), ['#3a2a7a', '#b0a0ff'], [0, 1.24, 0], .3), ...Array.from({ length: 12 }, (_, i) => { const y = 1 - 2 * (i + .5) / 12, k = Math.sqrt(1 - y * y), q = i * 2.4; return glo(cone(4), '#ffe08a', [Math.cos(q) * k * .24, 1.24 + y * .24, Math.sin(q) * k * .24], [.1, .3, .1], 2.4, [Math.acos(y) * Math.sin(q), 0, -Math.acos(y) * Math.cos(q)]); })],
  wintertooth: () => [met(cyl(8), ['#4a7a9a', '#e0f8ff'], [0, .05, 0], [.075, 2.05, .075]), ...[0, 1, 2, 3, 4, 5].map(i => glo(lathe([[0, 0], [.07, .1], [.05, .4], [0, .56]], 5, false), '#9ae8ff', [Math.sin(i * 1.047) * .1, 1.02, Math.cos(i * 1.047) * .1], 1, 1.3, [Math.cos(i * 1.047) * .6, 0, -Math.sin(i * 1.047) * .6])), gem('#ffffff', [0, 1.4, 0], [.2, .56, .2], 3)],
  crook: () => [met(tube([[0, -1, 0], [0, .6, 0], [.06, 1.1, 0], [.34, 1.34, 0], [.5, 1.06, 0], [.34, .88, 0], [.24, 1.02, 0]], .055, .03, 8, 24), ['#c89a30', '#fff4c0']), glo(ball(1), '#8affc0', [.36, 1.08, 0], .18, 4), ...[0, 1, 2].map(i => met(torus(.2, 9), '#ffffff', [0, -.2 + i * .3, 0], .13, [HP, 0, 0]))],
  gravebell: () => [met(cyl(7), ['#16201c', '#4a7a68'], [0, .05, 0], [.075, 2, .075]), glo(rock(5, .1, 1), '#4affb0', [0, 1.3, 0], [.34, .46, .34], 2.2), both(met(tube([[0, 0, 0], [.3, .14, 0], [.34, .5, 0], [.1, .74, 0]], .05, .012, 7, 9), ['#16201c', '#8ad8b8'], [0, .96, 0]), met(tube([[0, 0, 0], [.02, .1, .26], [0, .46, .3], [0, .7, .1]], .05, .012, 7, 9), ['#16201c', '#8ad8b8'], [0, .96, 0]))]
};

const SHIELD = [
  () => roundShield({ r: .4 }), () => kite({ c: ['#5a6a7a', '#c8d4dc'], rim: '#c8a050', mark: '#8a2f22', s: .82 }), () => kite({ c: ['#2a3a6a', '#7a9ae0'], rim: GOLD, mark: '#e8e0c0', s: .86 }), () => [kite({ c: ['#16303c', '#5ab0c8'], rim: '#e0f4ff', mark: '#0e5a6a', s: .9 }), gem('#5af0ff', [0, .1, .1], [.16, .2, .08])], () => [kite({ c: ['#8a5a14', '#ffe8a0'], rim: '#ffffff', mark: '#a81c1c', s: .94 }), both(met(plate([[0, 0], [.16, .06], [.3, .4], [.06, .2]], .04, .01), '#ffffff', [.3, .3, 0])), gem('#ffb03a', [0, .1, .1], [.18, .22, .08], 4)],
  () => [kite({ c: ['#7a8ab8', '#ffffff'], rim: '#ffe8a8', mark: '#3a5ab0', s: .96 }), gem('#8ae8ff', [0, .1, .1], [.18, .22, .08], 4)], () => [kite({ c: ['#1a0408', '#8a2a2a'], rim: '#d84a4a', mark: '#14080a', s: .96 }), both(bon(cone(5), ['#2a0a0e', '#c84a4a'], [.34, .3, .02], [.1, .3, .08], [0, 0, -.9])), gem('#ff2a3a', [0, .1, .1], [.18, .22, .08], 4)]
];
const heavy = [
  { p: ['#5a4430', '#9a7a54'], t: ['#7a828a', '#d0d6da'], a: '#8a2f22', k: 2, c: ['#4a3020', '#8a5a34'] },
  { p: ['#7a8898', '#f0f6fc'], t: ['#8a6a24', '#f0cc70'], a: '#2a4a9a', c: ['#1a2f6a', '#4a70c8'] },
  { p: ['#2c2438', '#8474a0'], t: ['#8a6424', '#f0c060'], a: '#7a1c2c', c: ['#3a0e18', '#9a2a3a'], s: 1 },
  { p: ['#16303c', '#5ab0c8'], t: ['#b8c8d0', '#ffffff'], a: '#0e5a6a', c: ['#0a2a34', '#2a8aa0'], g: '#5af0ff', s: 2 },
  { p: ['#8a3a14', '#ffc060'], t: ['#c8a040', '#fff4c0'], a: '#7a1410', c: ['#5a0e0a', '#d0402a'], g: '#ffb03a', s: 3, k: 4 }
];
const lite = [
  { p: ['#4a3824', '#9a7a50'], t: ['#6a5a40', '#c8b080'], a: '#3f5a2a', c: ['#2a3a1a', '#6a8a40'] },
  { p: ['#3a3a40', '#8c8c90'], t: ['#7a828a', '#d0d6da'], a: '#2a4a5a', c: ['#1a3040', '#4a7a94'], s: 1 },
  { p: ['#1e3a6a', '#6a9ae0'], t: ['#a0b0c8', '#ffffff'], a: '#d0d8e8', c: ['#16284a', '#4a78c0'], f: 1, s: 1 },
  { p: ['#8a8494', '#fffafc'], t: ['#b08a30', '#ffe090'], a: '#8a2a5a', c: ['#6a2a5a', '#e080b0'], g: '#ffa0d8', s: 2 },
  { p: ['#0e3a2a', '#4ac088'], t: ['#b08a30', '#ffe090'], a: '#6a1410', c: ['#0a2a1c', '#2a9a60'], g: '#ffd23a', s: 3, k: 4 }
];
const robeM = [
  { p: ['#26386a', '#5a7cc8'], t: ['#7a6a4a', '#d0b880'], c: ['#1a2648', '#3a5494'] },
  { p: ['#7a1c24', '#e0584a'], t: ['#8a6424', '#f0cc70'], c: ['#4a0e14', '#a82e2c'], s: 1 },
  { p: ['#c8c0b0', '#fffaf0'], t: ['#a87a20', '#ffd870'], c: ['#8a2a1c', '#e0603a'], g: '#ff9a4a', s: 1 },
  { p: ['#141c3c', '#4a62b0'], t: ['#8ad0e0', '#f0ffff'], c: ['#0c1228', '#2c4490'], g: '#6ae8ff', s: 2 },
  { p: ['#e0d0a0', '#fffcf0'], t: ['#c89420', '#fff0a0'], c: ['#c8a050', '#fff4d0'], g: '#ffe060', s: 3 }
];
const robeW = [
  { p: ['#2a4a48', '#6aa098'], t: ['#6a5a40', '#c8b080'], c: ['#5a5246', '#b8ac98'] },
  { p: ['#3a1a44', '#9a5ab0'], t: ['#7a828a', '#d0d6da'], c: ['#241030', '#6a3a80'], s: 1 },
  { p: ['#1e3a6a', '#6a9ae0'], t: ['#a0b0c8', '#ffffff'], c: ['#c8d0dc', '#ffffff'], g: '#8ac8ff', s: 1 },
  { p: ['#0e2a24', '#3a9a80'], t: ['#b08a30', '#ffe090'], c: ['#081a18', '#1e6a58'], g: '#7affc0', s: 2 },
  { p: ['#d0d4e8', '#ffffff'], t: ['#8a94c8', '#f0f4ff'], c: ['#a0a8d8', '#ffffff'], g: '#a8c8ff', s: 3 }
];
const LEG_A = { thorns: { heavy: { p: ['#1a1020', '#6a4a80'], t: ['#5a1020', '#e0304a'], a: '#2a0a14', c: ['#14080c', '#6a1424'], g: '#ff2a4a', s: 3 } }, martyr: { heavy: { p: ['#c8c4b8', '#ffffff'], t: ['#b08a20', '#ffe880'], a: '#a81c1c', c: ['#a81c1c', '#ff5a4a'], g: '#ffffff', s: 3 } } };
LEG_A.thorns.lite = LEG_A.thorns.robe = { ...LEG_A.thorns.heavy, f: 0 }; LEG_A.martyr.lite = LEG_A.martyr.robe = LEG_A.martyr.heavy;

const plateArm = q => {
  const { p, t, a, s = 0, g } = q, M = q.k === 4 ? (x, c, ...r) => met(x, c, ...r).constructor && { ...met(x, c, ...r), k: 4, metal: .75 } : q.k === 2 ? skin : met;
  const pad = [0, 1, 2, 3][s], P0 = [met(lathe([[.23, -.1], [.25, .03], [.15, .17], [0, .2]], 10), t === undefined ? p : p, [.06, .02, 0], [1.15 + pad * .08, 1.1, 1.25], [0, 0, -.35]), met(torus(.1, 14), t, [.07, -.07, 0], [.55 + pad * .04, .6 + pad * .03, .5], [HP, .35, 0])];
  const sp = s === 1 ? [met(cone(5), t, [.2, .2, 0], [.1, .3, .1], [0, 0, -.6])] : s === 2 ? [met(plate([[0, 0], [.18, .04], [.36, .42], [.12, .24]], .05, .012), t, [.08, .1, 0]), gem(g, [.2, .02, .17], [.09, .12, .07])] : s === 3 ? [met(plate([[0, 0], [.2, 0], [.5, .5], [.3, .34], [.24, .6], [.06, .26]], .06, .014), t, [.06, .08, 0]), met(plate([[0, 0], [.18, -.02], [.42, .2], [.1, .16]], .05, .012), p, [.1, -.02, .06], 1, [0, -.4, 0]), gem(g, [.21, .03, .19], [.11, .15, .08])] : [];
  return {
    torso: [M(lathe([[.25, 0], [.3, .1], [.29, .22], [.37, .42], [.33, .56], [.13, .64], [0, .64]], 14), p, [0, 0, 0], [1, 1, .78]), met(plate([[-.2, .02], [.2, .02], [.25, .46], [.12, .58], [-.12, .58], [-.25, .46]], .04, .012), s ? p : t, [0, .01, .275], 1, [-.05, 0, 0]), clo(plate([[-.06, .02], [.06, .02], [.07, .56], [-.07, .56]], .02), a, [0, .01, .31], 1, [-.05, 0, 0]), ...(g ? [gem(g, [0, .36, .34], [.13, .17, .08]), met(rhomb(.17, .13), t, [0, .36, .32])] : [met(rhomb(.13, .1), t, [0, .36, .325])]), met(torus(.09, 16), t, [0, .03, 0], [.63, .5, .7], [HP, 0, 0]), met(lathe([[.2, 0], [.25, .1], [.18, .13]], 14), t, [0, .55, 0], [1, 1, .9]), ...(s > 1 ? both(met(plate([[0, 0], [.16, .05], [.2, .28], [.05, .22]], .03, .008), t, [.08, .12, .3], 1, [-.05, .25, 0])) : [])],
    hips: [skin(rbox(.25), HIDE, [0, 0, 0], [.52, .26, .4]), clo(plate([[-.17, 0], [.17, 0], [.19, -.52], [0, -.66], [-.19, -.52]], .03), [a, a], [0, .04, .2], 1, [-.05, 0, 0]), met(plate([[-.1, 0], [.1, 0], [.06, -.2], [0, -.26], [-.06, -.2]], .03, .008), t, [0, .05, .235], 1, [-.05, 0, 0]), both(met(rbox(.2), p, [.24, -.12, .06], [.2, .36, .4], [0, 0, .16]), met(rbox(.2), t, [.27, -.29, .06], [.19, .05, .4], [0, 0, .16]), ...(s ? [met(rbox(.2), p, [.3, -.36, .05], [.18, .26, .36], [0, 0, .26])] : []))],
    ua: [...P0, ...sp, clo(tube([[0, 0, 0], [0, -.17, 0], [0, -.34, 0]], .1, .09), a)],
    fa: [met(lathe([[.075, -.3], [.105, -.22], [.125, -.02], [.09, .05]], 10), p), met(torus(.1, 12), t, [0, -.24, 0], [.23, .23, .3], [HP, 0, 0]), skin(rbox(.3), '#3a261a', [0, -.36, .02], [.16, .16, .18]), ...(s > 1 ? [met(plate([[0, 0], [.1, .04], [.16, .3], [.02, .2]], .03, .008), t, [.09, -.1, 0])] : [])],
    th: [clo(tube([[0, 0, 0], [0, -.22, .02], [0, -.44, 0]], .14, .11), '#3a2c28'), met(rbox(.2), p, [0, -.18, .05], [.25, .34, .22]), met(rbox(.2), t, [0, -.03, .06], [.26, .05, .23])],
    sh: [met(lathe([[.1, -.42], [.135, -.2], [.12, 0], [.08, .04]], 10), p), met(ball(1), t, [0, .01, .07], [.19, .19, .15]), met(rbox(.25), p, [0, -.45, .07], [.2, .16, .42]), ...(s > 1 ? [met(cone(4), t, [0, .1, .13], [.1, .24, .08], [.4, 0, 0])] : [])],
    cape: q.c
  };
};
const leather = q => {
  const { p, t, a, s = 0, g, f } = q, M = q.k === 4 ? scl : skin;
  return {
    torso: [M(lathe([[.2, 0], [.23, .12], [.23, .24], [.3, .44], [.26, .56], [.1, .63], [0, .63]], 14), p, [0, 0, 0], [1, 1, .76]), skin(plate([[-.05, .02], [.05, .02], [.05, .64], [-.05, .64]], .03), HIDE, [0, 0, .21], 1, [0, 0, .62]), clo(lathe([[.34, 0], [.33, .1], [.2, .24], [.12, .26]], 12), q.c, [0, .4, 0], [1.06, 1, .9]), ...(f ? [fur(leaves(60, .16, 7, .5), ['#a8b4c8', '#ffffff'], [0, .57, -.02], [.88, .5, .76])] : []), skin(tube([[0, 0, 0], [.02, .3, -.02], [0, .62, 0]], .1, .11), ['#4a2f1c', '#94643a'], [-.16, .12, -.27], 1, [0, 0, .45]), ...[0, 1, 2, 3].map(i => P(plate([[-.03, 0], [.03, 0], [.05, .16], [-.05, .16]], .01), i % 2 ? '#f0e8d0' : a, [-.44 + i * .045, .68 + i * .025, -.27 + (i % 2) * .05], 1, [0, i, .45])), skin(torus(.1, 12), HIDE, [0, .03, 0], [.5, .4, .6], [HP, 0, 0]), met(rbox(.2), t, [0, .03, .21], [.11, .11, .05]), ...(s ? [met(plate([[-.16, .1], [.16, .1], [.2, .4], [0, .5], [-.2, .4]], .03, .01), t, [0, .06, .22], 1, [-.08, 0, 0]), ...(g ? [gem(g, [0, .36, .28], [.1, .14, .07])] : [])] : [0, 1, 2].map(i => met(ball(0), t, [0, .14 + i * .12, .2 + i * .02], .04)))],
    hips: [skin(rbox(.25), HIDE, [0, 0, 0], [.42, .24, .32]), ...[-.17, 0, .17].map(x => M(plate([[-.1, 0], [.1, 0], [.08, -.36], [0, -.46], [-.08, -.36]], .025), p, [x, .02, .15 - Math.abs(x) * .3], 1, [-.08, x * 2, 0])), both(M(plate([[-.13, 0], [.13, 0], [.12, -.42], [-.12, -.46]], .025), p, [.2, .02, -.02], 1, [0, HP, .1])), skin(rbox(.25), '#7a5232', [.24, -.02, .06], [.1, .18, .18])],
    ua: [clo(tube([[0, 0, 0], [0, -.17, 0], [0, -.34, 0]], .085, .075), q.c), ...(s ? [met(lathe([[.19, -.1], [.2, .02], [.12, .13], [0, .15]], 10), s > 1 ? t : p, [.05, .02, 0], [1.1, 1.1, 1.15], [0, 0, -.35]), met(torus(.09, 12), t, [.06, -.06, 0], [.46, .5, .5], [HP, .35, 0]), ...(s > 1 ? [met(plate([[0, 0], [.14, .04], [.3 + s * .04, .34 + s * .05], [.08, .2]], .035, .01), t, [.08, .08, 0])] : [])] : [skin(ball(1), p, [.03, 0, 0], [.25, .22, .25])])],
    fa: [M(tube([[0, .02, 0], [0, -.16, 0], [0, -.3, 0]], .085, .065), p), ...(s ? [met(torus(.12, 10), t, [0, -.05, 0], [.2, .2, .3], [HP, 0, 0]), met(torus(.12, 10), t, [0, -.25, 0], [.17, .17, .3], [HP, 0, 0])] : []), skin(rbox(.3), SK, [0, -.36, .01], [.12, .14, .14])],
    th: [clo(tube([[0, 0, 0], [0, -.22, .02], [0, -.44, 0]], .12, .09), ['#3a3024', '#6a5a44'])], sh: [M(tube([[0, .02, 0], [0, -.2, -.01], [0, -.42, 0]], .105, .085), p), M(rbox(.25), p, [0, -.46, .06], [.16, .13, .35]), met(torus(.14, 10), t, [0, -.04, 0], [.23, .23, .3], [HP, 0, 0]), ...(s > 1 ? [met(cone(4), t, [0, .06, .1], [.09, .2, .07], [.4, 0, 0])] : [])],
    cape: q.c
  };
};
const robe = (q, w) => {
  const { p, t, s = 0, g } = q;
  return {
    torso: [clo(lathe([[.21, 0], [.23, .16], [.3, .44], [.25, .57], [.1, .64], [0, .64]], 14), p, [0, 0, 0], [1, 1, .76]), clo(lathe([[.22, 0], [.3 + s * .02, .2], [.34 + s * .03, .27], [.31, .29], [.2, .1]], 14), q.c, [0, .5, -.03], [1, 1, .95], [-.15, 0, 0]), met(plate([[-.07, 0], [.07, 0], [.09, .5], [-.09, .5]], .02), t, [0, .04, .215], 1, [-.05, 0, 0]), ...(g ? [gem(g, [0, .44, .27], [.14, .18, .08])] : [met(rhomb(.09, .07), t, [0, .44, .25])]), met(torus(.1, 14), t, [0, .04, 0], [.52, .42, .6], [HP, 0, 0]), ...(w && s < 3 ? [fur(leaves(50, .13, 7, .5), ['#4a4048', '#b8a8b0'], [0, .57, -.04], [.86, .46, .7])] : []), ...(s > 1 ? both(met(plate([[0, 0], [.22, .02], [.44, .34 + s * .06], [.3, .22], [.12, .2]], .03, .008), t, [.18, .5, -.04], 1, [0, .1, 0])) : [])],
    hips: [clo(lathe([[.48, -.88], [.41, -.7], [.27, -.2], [.22, .04], [0, .06]], 18), p, [0, 0, 0], [1, 1, .9]), met(torus(.03, 24), t, [0, -.84, 0], [.98, .88, .9], [HP, 0, 0]), clo(plate([[-.13, 0], [.13, 0], [.12, -.7], [0, -.82], [-.12, -.7]], .02), t, [0, .02, .24], 1, [-.2, 0, 0]), ...(s ? both(clo(plate([[-.1, 0], [.1, 0], [.14, -.62], [0, -.74], [-.1, -.6]], .02), q.c, [.24, .02, .08], 1, [-.18, 1.2, 0])) : []), ...(g ? [-.36, -.56].map((y, i) => glo(rhomb(.06, .045), g, [0, y, .31 + i * .045], 1, 2, [-.2, 0, 0])) : [])],
    ua: [clo(tube([[0, .02, 0], [.02, -.17, 0], [0, -.36, 0]], .1, .12), p), clo(ball(1), q.c, [.02, .02, 0], [.25 + s * .02, .21, .25]), ...(s ? [met(torus(.09, 12), t, [.04, -.04, 0], [.36, .38, .5], [HP, .3, 0])] : []), ...(s === 3 ? [met(plate([[0, 0], [.12, .04], [.3, .4], [.06, .2]], .03, .008), t, [.08, .06, 0])] : [])],
    fa: [clo(lathe([[.2, -.32], [.14, -.12], [.1, .05]], 12), p), met(torus(.07, 14), t, [0, -.31, 0], [.4, .4, .4], [HP, 0, 0]), skin(rbox(.3), SK, [0, -.37, .02], [.12, .14, .14])],
    th: [clo(tube([[0, 0, 0], [0, -.22, 0], [0, -.44, 0]], .11, .09), p[0])], sh: [clo(tube([[0, .02, 0], [0, -.2, 0], [0, -.42, 0]], .09, .08), p[0]), skin(rbox(.25), '#3a2517', [0, -.46, .06], [.16, .12, .34])],
    cape: q.c
  };
};
const RACES = {
  human: { skin: ['#b98660', '#eabf9a'], eye: '#1a2a4a', size: 1, wide: 1 }, elf: { skin: ['#d8a888', '#ffe6d4'], eye: '#1c4a5a', size: 1.02, wide: .94, ear: 1 }, dark: { skin: ['#4c4c68', '#a2a4cc'], eye: '#ff5a4a', size: 1.02, wide: .95, ear: 1 },
  orc: { skin: ['#46602e', '#94b264'], eye: '#ffcf3a', size: 1.12, wide: 1.14, tusk: 1 }, dwarf: { skin: ['#c8906c', '#ffd0b0'], eye: '#3a6a3a', size: .8, wide: 1.1, head: 1.3 }
};
const HAIR = { human: { f: ['#3a2416', '#8a6038'], m: ['#8a2a14', '#f08a3a'] }, elf: { f: ['#c8a860', '#fff0b8'], m: ['#a8b4c0', '#ffffff'] }, dark: { f: ['#8a8c98', '#ffffff'], m: ['#c8c4d8', '#ffffff'] }, orc: { f: ['#141014', '#4a3a3a'], m: ['#3a1810', '#a85a3a'] }, dwarf: { f: ['#c86a8a', '#ffc0d0'], m: ['#c86a8a', '#ffc0d0'] } };
const faceOf = (race, mystic, q) => {
  const R = RACES[race], S = R.skin, h = HAIR[race][mystic ? 'm' : 'f'], s = q.s || 0, flesh = race === 'orc' ? skin : P, glow = race === 'dark' || race === 'orc', out = [flesh(ball(2), S, [0, .19, .03], race === 'orc' ? [.37, .4, .38] : [.32, .38, .35]), both(glow ? glo(ball(1), R.eye, [.075, .22, .19], [.055, .05, .04], 2) : P(ball(1), R.eye, [.075, .22, .19], [.05, .07, .04]), P(rbox(.2), h[0], [.08, .285, .185], [.11, .025, .05], [0, 0, .2])), flesh(rbox(.3), S, [0, .17, .21], [.05, .09, .05])];
  if (R.ear) out.push(both(flesh(cone(4), S, [.25, .27, -.03], [.075, .38, .05], [-.3, 0, -1])));
  if (race === 'orc') out.push(flesh(rbox(.35), S, [0, .06, .12], [.3, .17, .24]), both(bon(cone(5), ['#cbb98f', '#fff6dc'], [.09, .14, .235], [.045, .13, .045], [.1, 0, -.1]), flesh(cone(4), S, [.23, .24, -.02], [.1, .26, .06], [-.2, 0, -1.1])), fur(leaves(24, .22, 5, .8), h, [0, .4, -.08], [.24, .3, .36]), fur(tube([[0, 0, 0], [0, .14, -.12], [0, -.16, -.24]], .09, .03), h, [0, .4, -.12]), skin(torus(.12, 14), mystic ? '#c83a2c' : HIDE, [0, .31, 0], [.42, .44, .55], [HP - .1, 0, 0]), ...(mystic ? [-1, 0, 1].map(i => P(plate([[-.03, 0], [.04, 0], [.07, .3], [0, .42], [-.05, .26]], .01), i ? '#f0e8d0' : '#d84a2c', [i * .1, .36, -.16], 1, [-.45, 0, -i * .4])) : []));
  else if (race === 'dwarf') out.push(fur(ball(2), h, [0, .28, -.04], [.4, .34, .4]), both(fur(ball(1), h, [.24, .3, -.06], .17), fur(tube([[0, 0, 0], [.14, -.1, 0], [.12, -.44, .04]], .09, .03), h, [.26, .28, -.06]), clo(torus(.2, 8), '#e8e0c0', [.27, .3, -.06], .13, [0, HP, 0])), fur(rbox(.3), h, [0, .36, .16], [.28, .09, .1], [.3, 0, 0]));
  else if (race === 'human' && !mystic) out.push(fur(ball(2), h, [0, .28, -.05], [.38, .34, .4]), fur(leaves(30, .2, 5, .8), h, [0, .36, -.08], [.4, .32, .42]));
  else out.push(fur(ball(2), h, [0, .27, -.045], [.39, .35, .4]), fur(leaves(24, .17, 6, .8), h, [0, .34, -.1], [.42, .32, .4]), fur(tube([[0, 0, 0], [.02, -.2, -.06], [0, mystic ? -.62 : -.46, -.02]], .17, .06, 8, 7), h, [0, .28, -.15]), both(fur(tube([[0, 0, 0], [.05, -.16, .05], [.02, -.4, .09]], .055, .02), h, [.15, .29, .08])));
  if (race !== 'orc') out.push(met(torus(.06, 16), q.t, [0, .335, 0], [.41, .43, .5], [HP - .14, 0, 0]));
  if (s) out.push(both(met(plate([[0, 0], [.1, .04], [.13 + s * .05, .2 + s * .08], [.02, .14]], .025, .006), q.t, [.17, .34, .01], 1, [0, .8, 0]))); if (s > 1) out.push(met(plate([[-.05, 0], [.05, 0], [.03, .14 + s * .04], [0, .2 + s * .05], [-.03, .14 + s * .04]], .03, .008), q.t, [0, .36, .19], 1, [-.25, 0, 0])); if (q.g) out.push(gem(q.g, [0, .385, .215], [.075, .11, .05]));
  return grp(out, [0, 0, 0], [0, 0, 0], R.head || 1);
};
export const SETS = { heavy: { set: heavy, make: plateArm, leg: 'heavy' }, light: { set: lite, make: leather, leg: 'lite' }, robe: { set: robeM, make: q => robe(q), leg: 'robe' }, tunic: { set: robeW, make: q => robe(q, 1), leg: 'robe' } };
export const HOLD = { sns: { atk: 'swing', wy: 1.15, glowAt: .8, shield: true }, two: { atk: 'swing', wy: .8, glowAt: 1.1 }, dual: { atk: 'swing', wy: 1.15, glowAt: .8, dual: true }, pole: { atk: 'swing', wy: .35, glowAt: 1.3 }, dagger: { atk: 'swing', wy: 1.3, glowAt: .4 }, fist: { atk: 'swing', wy: 1.5, glowAt: .3, dual: true }, blunt: { atk: 'swing', wy: 1.05, glowAt: .9 }, bow: { atk: 'shoot', wy: 0, glowAt: 0, left: true }, staff: { atk: 'cast', wy: .1, glowAt: 1.26 }, rod: { atk: 'cast', wy: .1, glowAt: 1.24 } };
const LEG_N = { giantsbane: 5, redharvest: 6 };
export const weaponParts = (k, g = 0, leg) => leg && LEGEND_W[leg] ? LEGEND_W[leg]() : WEAPON[k][LEG_N[leg] ?? g]();
export const shieldParts = (g = 0, leg) => SHIELD[LEG_N[leg] ?? g]();
export const armorLook = (k, g = 0, leg) => (leg && LEG_A[leg]?.[SETS[k].leg]) || SETS[k].set[g];
export function armorParts(k, g, leg) {
  const S = SETS[k], q = armorLook(k, g, leg), s = S.make(q), U = both;
  const at = (l, p, r = [0, 0, 0]) => grp(l, p, r), arm = [...s.ua, ...at(s.fa, [0, -.34, 0], [-.25, 0, 0]).filter(x => x.c !== SK)];
  return [...at(s.torso, [0, .04, 0]), ...s.hips, ...U(at(arm, [.36, .54, 0], [0, 0, .28])), ...(k === 'heavy' || k === 'light' ? U(at([...s.th, ...at(s.sh, [0, -.44, 0])], [.14, -.04, 0], [0, 0, .06])) : [])];
}
export function heroModel(id, look = {}) {
  const cls = CLASSES[id], R = RACES[cls.race]; SK = R.skin; const k = cls.armor, S = SETS[k], q = armorLook(k, look.a ?? 0, look.al), s = S.make(q), spec = HOLD[cls.weapon], root = new G3(), mat = charMat(false, { rough: .68 }), a = { mat, spec, kind: cls.weapon }, mystic = k === 'robe' || k === 'tunic' || cls.arch === 'shaman' || cls.arch === 'healer';
  a.hips = J(root, 0, .98, 0, s.hips, mat); a.torso = J(a.hips, 0, .04, 0, s.torso, mat); a.head = J(a.torso, 0, .64, .01, faceOf(cls.race, mystic, q), mat, { ao: .15 });
  const mir = l => l.flat(3).map(x => ({ ...x, mx: !x.mx })), arm = x => { const L = l => x > 0 ? l : mir(l), u = J(a.torso, x, .5, 0, L(s.ua), mat), f = J(u, 0, -.34, 0, L(s.fa), mat), h = J(f, 0, -.36, .02, null, mat); return [u, f, h]; };
  [a.lu, a.lf, a.lh] = arm(.36); [a.ru, a.rf, a.rh] = arm(-.36);
  const leg = x => { const t = J(a.hips, x, -.04, 0, s.th, mat), k = J(t, 0, -.44, 0, s.sh, mat); return [t, k]; }; [a.lt, a.ls] = leg(.14); [a.rt, a.rs] = leg(-.14);
  const wp = weaponParts(cls.weapon, look.w ?? 0, look.wl); a.weapon = J(spec.left ? a.lh : a.rh, 0, 0, 0, wp, mat, { ao: 0 }); if (spec.dual) { a.off = J(a.lh, 0, 0, 0, wp, mat, { ao: 0 }); a.off.rotation.set(1.15, 0, 0); } if (spec.shield) { a.shield = J(a.lf, .13, -.2, .04, shieldParts(look.w ?? 0, look.wl), mat, { ao: 0 }); a.shield.rotation.set(.5, 1.05, 0); }
  const g = new THREE.PlaneGeometry(.74, 1.12, 6, 8), n = g.attributes.position.count, c = [], A = new THREE.Color(s.cape[0]), B = new THREE.Color(s.cape[1]), t = new THREE.Color(), K = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { t.copy(A).lerp(B, g.attributes.uv.getY(i)); c.push(t.r, t.g, t.b); K[i * 3 + 2] = 6; }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('aMat', new THREE.BufferAttribute(K, 3));
  const m = charMat(false, { rough: .85 }); m.side = THREE.DoubleSide; m.userData.u.uFx = mat.userData.u.uFx; m.userData.u.uDis = mat.userData.u.uDis; a.cape = new THREE.Mesh(g, m); a.cape.castShadow = true; a.cape.frustumCulled = false; a.cape.position.set(0, .56, -.2); a.torso.add(a.cape);
  root.scale.set(1.2 * R.size * R.wide, 1.2 * R.size, 1.2 * R.size * R.wide); SK = RACES.human.skin; root.userData = a; moveCape(a.cape, 0, 0, 0); return root;
}
export function ghostOf(src, mat) { const g = src.isMesh ? new THREE.Mesh(src.geometry, mat) : new G3(); g.position.copy(src.position); g.quaternion.copy(src.quaternion); g.scale.copy(src.scale); g.frustumCulled = false; for (const c of src.children) g.add(ghostOf(c, mat)); return g; }
export function moveCape(c, speed, t, yawv) {
  const p = c.geometry.attributes.position, W = 7;
  for (let r = 0; r < 9; r++) { const k = r / 8; for (let i = 0; i < W; i++) { const u = i / 6 - .5, ang = .1 + speed * (.95 + Math.sin(t * 9 - k * 4 + u * 2) * .16 * k) * Math.min(1, k * 2.4) + Math.sin(t * 2 + k * 3 + u) * .04, w = .5 + k * .42; p.setXYZ(r * W + i, u * w * 1.5 + Math.sin(yawv) * k * .3 + Math.sin(t * 7 + k * 5) * .03 * speed * k, -Math.cos(ang) * k * 1.12, -Math.sin(ang) * k * 1.12 - (.25 - u * u) * .22 * (1 - k * .5)); } }
  p.needsUpdate = true; c.geometry.computeVertexNormals();
}
export const portrait = (id, g) => { const h = heroModel(id, { w: g, a: g }), a = h.userData; a.lu.rotation.set(-.2, 0, .3); a.ru.rotation.set(-.2, 0, -.3); for (const o of [a.weapon, a.off, a.shield, a.cape]) if (o && o !== a.cape) o.parent.remove(o); a.cape.userData.skip = 1; return h; };
export const pose = (id, look) => { const h = heroModel(id, look), a = h.userData; a.lu.rotation.set(-.2, 0, .22); a.ru.rotation.set(-.25, 0, -.22); a.lf.rotation.x = -.5; a.rf.rotation.x = -.8; a.weapon.rotation.x = a.spec.left ? .7 : a.spec.wy + (a.spec.atk === 'cast' ? .95 : 0); if (a.off) { a.lf.rotation.x = -.8; a.off.rotation.x = 1; } return h; };
