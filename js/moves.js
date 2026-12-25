import { THREE } from './gfx.js';
import { JOINTS } from './rig.js';
export const PAR = [-1, 0, 1, 1, 3, 4, 1, 6, 7, 0, 9, 10, 0, 12, 13], CLIP = {}, NJ = 15;
const STEP = 69;
export const loadMoves = (() => { let p; return () => p ||= fetch(new URL('../img/moves.bin', import.meta.url)).then(r => { if (!r.ok) throw new Error('No moves'); return r.arrayBuffer(); }).then(b => { const l = new Uint32Array(b, 0, 1)[0], head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, l))), d = new Int16Array(b, 4 + l); let o = 0; for (const [k, n, s, loop, stride, hit] of head) { const f = new Float32Array(n * STEP); for (let i = 0; i < n; i++) for (let j = 0; j < STEP; j++) f[i * STEP + j] = d[o++] / (j < 60 ? 32767 : 16383); CLIP[k] = { k, n, s, loop, stride, hit, f }; } return CLIP; }).catch(e => { p = null; throw e; }); })();
export const blank = () => { const p = new Float32Array(STEP); for (let i = 3; i < 60; i += 4) p[i] = 1; return p; };
export function sample(c, t, out) {
  const x = (c.loop ? t - Math.floor(t) : Math.max(0, Math.min(1, t))) * (c.n - 1), i = Math.min(c.n - 2, x | 0), k = x - i, a = i * STEP, b = a + STEP, f = c.f;
  for (let j = 0; j < STEP; j++) out[j] = f[a + j] + (f[b + j] - f[a + j]) * k;
  for (let j = 0; j < 60; j += 4) { const l = 1 / Math.hypot(out[j], out[j + 1], out[j + 2], out[j + 3]); out[j] *= l; out[j + 1] *= l; out[j + 2] *= l; out[j + 3] *= l; } return out;
}
export function mix(a, b, w, out = a, from = 0, to = NJ) {
  if (w <= 0) { if (out !== a) out.set(a); return out; }
  for (let j = from; j < to; j++) { const o = j * 4, s = a[o] * b[o] + a[o + 1] * b[o + 1] + a[o + 2] * b[o + 2] + a[o + 3] * b[o + 3] < 0 ? -w : w, u = 1 - w, x = a[o] * u + b[o] * s, y = a[o + 1] * u + b[o + 1] * s, z = a[o + 2] * u + b[o + 2] * s, q = a[o + 3] * u + b[o + 3] * s, l = 1 / Math.hypot(x, y, z, q); out[o] = x * l; out[o + 1] = y * l; out[o + 2] = z * l; out[o + 3] = q * l; }
  if (!from) for (let j = 60; j < 63; j++) out[j] = a[j] + (b[j] - a[j]) * w; if (from <= 3 && to > 3) for (let j = 63; j < 69; j++) out[j] = a[j] + (b[j] - a[j]) * w; return out;
}
const Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E0 = new THREE.Euler();
export function upper(low, act, w, keep = .8) {
  Q0.fromArray(low, 0); Q1.fromArray(act, 0).multiply(Q2.fromArray(act, 4)); Q1.premultiply(Q0.invert()); Q2.fromArray(act, 4).slerp(Q1, keep); const t = act.slice(4, 8); Q2.toArray(act, 4); mix(low, act, w, low, 1, 9); act.set(t, 4); return low;
}
export const turn = (p, j, x = 0, y = 0, z = 0, pre = 0) => { Q0.fromArray(p, j * 4); Q1.setFromEuler(E0.set(x, y, z, 'YXZ')); pre ? Q0.premultiply(Q1) : Q0.multiply(Q1); Q0.toArray(p, j * 4); };
export function wear(p, a) {
  const B = a.B, l = B.len('lt') + B.len('ls'), r = B.len('lu') + B.len('lf'); for (let j = 0; j < NJ; j++) a[JOINTS[j]].quaternion.fromArray(p, j * 4);
  a.hips.position.set(B.off.hips.x + p[60] * l, B.off.hips.y + p[61] * l, B.off.hips.z + p[62] * l); a.lu.position.set(B.off.lu.x + p[63] * r, B.off.lu.y + p[64] * r, B.off.lu.z + p[65] * r); a.ru.position.set(B.off.ru.x + p[66] * r, B.off.ru.y + p[67] * r, B.off.ru.z + p[68] * r);
}
const G = Array.from({ length: NJ }, () => new THREE.Quaternion()), X = Array.from({ length: NJ }, () => new THREE.Vector3()), V0 = new THREE.Vector3(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3(), V4 = new THREE.Vector3(), V5 = new THREE.Vector3(), R1 = new THREE.Quaternion(), R2 = new THREE.Quaternion(), FWD = new THREE.Vector3(0, 0, 1), MX = new THREE.Matrix4();
export function fk(p, B, g = G, x = X) {
  const l = B.len('lt') + B.len('ls'), r = B.len('lu') + B.len('lf'); for (let j = 0; j < NJ; j++) { const q = PAR[j], o = B.off[JOINTS[j]]; g[j].fromArray(p, j * 4); if (q < 0) { x[j].set(o.x + p[60] * l, o.y + p[61] * l, o.z + p[62] * l); continue; } x[j].copy(o); if (j === 3) { x[j].x += p[63] * r; x[j].y += p[64] * r; x[j].z += p[65] * r; } else if (j === 6) { x[j].x += p[66] * r; x[j].y += p[67] * r; x[j].z += p[68] * r; } x[j].applyQuaternion(g[q]).add(x[q]); g[j].premultiply(g[q]); } return x;
}
export function reach(p, B, s, T, w, axis) {
  if (w <= 0) return; const u = s === 'l' ? 3 : 6, S = X[u], E = X[u + 1], W = X[u + 2]; if (w < 1) T.lerp(W, 1 - w); const l1 = V0.copy(E).sub(S).length(), l2 = V1.copy(W).sub(E).length(), n = V2.copy(T).sub(S), d = Math.max(Math.abs(l1 - l2) + .02, Math.min((l1 + l2) * .985, n.length())); n.normalize();
  const pole = V3.copy(V0).addScaledVector(n, -V0.dot(n)); if (pole.lengthSq() < 1e-5) pole.set(0, -1, -.4).addScaledVector(n, -n.dot(V5.set(0, -1, -.4))); pole.normalize(); const c = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))), e = V4.copy(S).addScaledVector(n, c * l1).addScaledVector(pole, Math.sqrt(1 - c * c) * l1);
  R1.setFromUnitVectors(V0.normalize(), V5.copy(e).sub(S).normalize()); V1.normalize().applyQuaternion(R1); R2.setFromUnitVectors(V1, V5.copy(S).addScaledVector(n, d).sub(e).normalize());
  G[u].premultiply(R1); G[u + 1].premultiply(R1).premultiply(R2); G[u + 2].premultiply(R1).premultiply(R2); X[u + 1].copy(e); X[u + 2].copy(S).addScaledVector(n, d); if (axis) { V5.copy(FWD).applyQuaternion(G[u + 2]); R1.setFromUnitVectors(V5, V1.copy(axis).multiplyScalar(V5.dot(axis) < 0 ? -1 : 1)); G[u + 2].premultiply(R2.identity().slerp(R1, w)); }
  Q0.copy(G[1]).invert().multiply(G[u]).toArray(p, u * 4); Q0.copy(G[u]).invert().multiply(G[u + 1]).toArray(p, u * 4 + 4); Q0.copy(G[u + 1]).invert().multiply(G[u + 2]).toArray(p, u * 4 + 8);
}
const KIT = {
  sns: { idle: 'idle', hit: ['cutC', 'cutD', 'cutA'] }, blunt: { idle: 'idle', hit: ['cutD', 'chop'] }, two: { idle: 'sweep', hold: .01, hit: ['sweep', 'slam'], two: [-.24, -.1] }, dual: { idle: 'idle', hit: ['twinA', 'cross', 'twinB'] }, pole: { idle: 'polestand', run: 'polerun', hit: ['poleA', 'thrust', 'poleB'], two: [-.7, .9], rest: [.06, 1, .12, .7] }, dagger: { idle: 'idle', hit: ['stab', 'cutD', 'cutC'] },
  fist: { idle: 'brawl', hit: ['jabL', 'jabR', 'punch', 'hook'] }, bow: { idle: 'stand', hit: ['draw'], bow: 1 }, staff: { idle: 'stand', hit: ['bolt', 'castin', 'raise'], cast: 1, rest: [-.1, 1, .16, .92], trot: [-.05, 1, .5, .8], wave: [0, 1, .55, .55] }
}; KIT.rod = KIT.staff;
const ez = t => t * t * (3 - 2 * t), cl = v => Math.max(0, Math.min(1, v));
export class Actor {
  constructor() { this.b = blank(); this.t = blank(); this.o = blank(); this.old = blank(); this.act = null; this.n = 0; this.ph = 0; this.x = 0; this.v = 0; this.flinch = 0; this.from = 0; this.big = 0; this.hx = [0, 0, 0, 0]; this.pull = 0; this.load = 0; this.twang = 0; this.time = Math.random() * 9; }
  hurt(from, big) { this.flinch = 1; this.from = from; this.big = big; }
  start(clip, { lead = .1, dur = .5, from = .3, kind = 'auto', hold = 0, full = 0, lin = 0 } = {}) { const c = CLIP[clip]; if (!c) return; this.old.set(this.o); this.x = 1; this.act = { c, t: 0, lead, dur: Math.max(dur, lead + .16), from: Math.max(0, c.hit - from), hit: c.hit, kind, hold, full, lin }; }
  strike(kit, lead, dur) { const l = kit.hit; this.n = (this.n + 1) % l.length; this.start(l[this.n], { lead, dur, from: kit.bow ? .75 : .34 }); }
  pose(a, dt, s) {
    const B = a.B, kit = KIT[a.kind], b = this.b, T = this.t, idle = CLIP[kit.idle], run = CLIP[kit.run || (s.fast && !a.robe ? 'dash' : 'jog')]; this.time += dt; this.v = s.v; const v = s.v, leg = (B.len('lt') + B.len('ls')) * s.scale;
    this.ph += dt * s.speed / Math.max(.6, run.stride * leg) * (a.robe ? 1.35 : 1); sample(idle, kit.hold ?? this.time / idle.s, b); if (kit.hold !== undefined) { const br = Math.sin(this.time * 1.9) * .02; turn(b, 1, br, 0, 0); b[61] += br * .1; } if (v > .01) { sample(run, this.ph, T); if (a.robe) { const g = ez(v); for (const [j, k] of [[9, .46], [10, .5], [11, .6], [12, .46], [13, .5], [14, .6]]) mix(b, T, g * k, b, j, j + 1); mix(b, T, g, b, 0, 9); const x = fk(b, B), low = Math.min(x[11].y, x[14].y) - B.j.lk.y; b[61] -= low / (B.len('lt') + B.len('ls')) * g * .85; } else mix(b, T, ez(v)); }
    if (s.lean) { turn(b, 0, 0, 0, s.lean * v, 1); turn(b, 2, 0, -s.lean * .8 * v, -s.lean * .5 * v); }
    let up = kit.rest && v < .5 ? kit.rest : kit.trot, uw = up ? up[3] : 0, w = 0, A = this.act;
    if (A) {
      A.t += dt; const q = A.t, stay = A.hold && s.hold; let u = q < A.lead ? A.from + (A.hit - A.from) * (q / A.lead) ** 1.35 : stay && !A.lin ? A.hit : A.hit + (1 - A.hit) * (1 - (1 - cl((q - A.lead) / (A.dur - A.lead))) ** 1.8); if (A.lin) u = cl(q / A.dur); sample(A.c, u, T);
      if (stay) { w = ez(cl(q / .1)); if (!A.lin) A.dur = q + .25; } else { w = ez(cl(q / .07)) * ez(cl((A.dur - q) / (A.dur * (A.lin ? .22 : .34)))); if (q >= A.dur) this.act = null; }
    }
    if (w > 0) { const g = A.full ? w : w * (1 - ez(cl(v * 1.4))); mix(b, T, g, b, 0, 1); mix(b, T, g, b, 9, 15); upper(b, T, w, .86); if (A.kind === 'cast' && kit.wave) { up = kit.wave; uw = uw * (1 - w) + up[3] * w; } else if (!A.c.loop && kit.rest) uw *= 1 - w; }
    const calm = (1 - ez(cl(v * 1.5))) * (1 - w * .85) * (A?.full ? 0 : 1); if (calm > .01) {
      const t = this.time, br = Math.sin(t * 1.75) * calm, side = Math.tanh(2.6 * Math.sin(t * .62)) * calm, d = .034 * side, look = Math.sin(t * .41) * Math.sin(t * .27 + 1.1) * calm; b[60] += d; turn(b, 0, 0, 0, -d * 1.05, 1); turn(b, 1, .03 * br, look * .16, d * 1.9); turn(b, 2, -.02 * br, look * .5, -d * .7);
      b[64] += .011 * br; b[67] += .011 * br; turn(b, 3, 0, 0, .028 * br, 1); turn(b, 6, 0, 0, -.028 * br, 1); turn(b, 4, -.035 * br, 0, 0); turn(b, 7, -.035 * br, 0, 0);
    }
    if (s.rush) { turn(b, 1, .42, 0, 0); turn(b, 2, -.3, 0, 0); }
    if (s.yaw) { turn(b, 0, 0, s.yaw * .22, 0, 1); turn(b, 1, 0, s.yaw * .62, 0, 1); turn(b, 2, 0, -s.yaw * .1, 0, 1); }
    if (this.flinch > 0) { this.flinch = Math.max(0, this.flinch - dt * 3.4); const f = Math.sin(this.flinch ** 1.7 * Math.PI) * (.24 + .16 * this.big), cs = Math.cos(this.from), sn = Math.sin(this.from); b[60] -= sn * f * .2; b[62] -= cs * f * .26; turn(b, 0, -cs * f * .22, 0, sn * f * .22, 1); turn(b, 1, -cs * f, sn * f * .7, sn * f, 1); turn(b, 2, cs * f * .5, -sn * f * .5, -sn * f * .4, 1); turn(b, 3, -f * .5, 0, f * .5, 1); turn(b, 6, -f * .5, 0, -f * .5, 1); }
    if (this.x > 0) { this.x = Math.max(0, this.x - dt / .09); if (this.x > 0) mix(b, this.old, ez(this.x), b); }
    if (kit.bow) { const on = A && A.c.k === 'draw' && A.t < A.lead; if (this.load && !on) this.twang = 1; this.load = on ? 1 : 0; this.pull = on ? ez(cl(A.t / .12)) : Math.max(0, this.pull - dt * 4); this.twang = Math.max(0, this.twang - dt * 5); }
    if (a.hem) { const h = this.hx, st = Math.min(dt, .04), tx = v * (s.rush ? .5 : .17) + Math.sin(this.ph * 12.566) * .05 * v + Math.sin(this.time * 1.2) * .012, tz = (s.lean || 0) * -.7 * v + Math.sin(this.time * .9) * .012; h[2] += ((tx - h[0]) * 120 - h[2] * 11) * st; h[3] += ((tz - h[1]) * 90 - h[3] * 9) * st; h[0] += h[2] * st; h[1] += h[3] * st; a.hem.rotation.set(h[0], 0, h[1]); }
    if (s.sit) {
      const l = B.len('lt') + B.len('ls'), U = B.h / 1.84, k = s.sit; for (let j = 36; j < 60; j++) b[j] = j % 4 === 3 ? 1 : 0; b[60] = 0; b[62] = 0; b[61] = (.17 * U - B.off.hips.y) / l; turn(b, 0, -.1, 0, 0); turn(b, 1, .2, 0, 0); turn(b, 2, .06, 0, 0);
      if (k > 1) { turn(b, 9, -1.32, .82, 0); turn(b, 10, 2.25, 0, .5); turn(b, 12, -2.2, -.12, 0); turn(b, 13, 2.2, 0, 0); turn(b, 14, -.1, 0, 0); } else { turn(b, 9, -1.36, .86, 0); turn(b, 10, 2.28, 0, .62); turn(b, 12, -1.4, -.86, 0); turn(b, 13, 2.36, 0, -.62); }
      for (const [q, n] of [['l', 10], ['r', 13]]) { fk(b, B); const t = X[n].clone(); t.y += .07 * U; t.z -= .04 * U; reach(b, B, q, t, 1); } uw = 0;
    }
    this.o.set(b); this.finish(a, b, kit, up, uw, !s.sit && kit.two && (!s.pose || kit.two[1] > 0) ? 1 : 0);
  }
  finish(a, p, kit, up, uw, two) {
    const B = a.B, U = B.h / 1.84; fk(p, B); const h = a.spec.left ? 5 : 8, m = (a.spec.left ? a.lm : a.rm), Q = R2; m.rotation.set(Math.PI / 2, 0, 0); if (uw > 0) { V0.copy(FWD).applyQuaternion(G[h]); V1.set(up[0], up[1], up[2]).normalize(); R1.setFromUnitVectors(V0, V1); Q.identity().slerp(R1, uw); Q0.copy(G[h]).invert().multiply(Q).multiply(G[h]); m.quaternion.premultiply(Q0); }
    if (two && kit.two) { const ax = V3.set(0, 1, 0).applyQuaternion(m.quaternion).applyQuaternion(G[8]).clone(), g = m.position.clone().applyQuaternion(G[8]).add(X[8]), gl = a.lm.position.clone().applyQuaternion(G[5]).add(X[5]), k = Math.max(kit.two[0] * U, Math.min(kit.two[1] * U, gl.clone().sub(g).dot(ax))), t = g.addScaledVector(ax, Math.abs(k) < .13 * U ? (k > 0 && kit.two[1] > .1 ? .13 : -.13) * U : k), off = gl.distanceTo(t); if (off < .55 * U) { const w = ez(cl((.55 * U - off) / (.2 * U))), wr = t.clone().sub(gl.sub(X[5])); reach(p, B, 'l', wr, w, ax); } }
    if (a.cord) { const L = m.position.clone().applyQuaternion(G[5]).add(X[5]), R = a.rm.position.clone().applyQuaternion(G[8]).add(X[8]), z = L.clone().sub(R), d = z.length() / a.ws; if (this.pull > 0 && d > .2) { z.normalize(); const y = new THREE.Vector3(.22, 1, 0).addScaledVector(z, -z.dot(V1.set(.22, 1, 0))).normalize(), x = new THREE.Vector3().crossVectors(y, z); R1.setFromRotationMatrix(MX.makeBasis(x, y, z)); m.quaternion.slerp(Q0.copy(G[5]).invert().multiply(R1), this.pull); } a.cord.at(V1.set(0, 0, this.load ? -Math.max(.34, Math.min(1.15, d)) : -.34 + Math.sin(this.twang * 26) * .07 * this.twang), this.load); }
    wear(p, a);
  }
}
export { KIT };
