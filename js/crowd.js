import { THREE } from './gfx.js';
import { JOINTS, body } from './rig.js';
import { CLIP, NJ, blank, sample, mix, fk, turn } from './moves.js';
const ROW = { idle: 24, run: 24, a: 20, b: 20, die: 20 }, H = 108;
const S = (idle, run, a, b, die, o = {}) => ({ idle, run, a, b, die, ...o });
export const SETS = {
  goblin: S('grim', 'scuttle', 'chop', 'cutD', 'dieB'), orc: S('idle', 'jog', 'chop', 'heave', 'dieA'), orcArcher: S('stand', 'jog', 'shoot', 'shoot', 'dieC'), werewolf: S('grim', 'sneak', 'heave', 'power', 'dieD'), orcLeader: S('idle', 'jog', 'heave', 'cutA', 'dieA'),
  imp: S('grim', 'scuttle', 'stab', 'cutC', 'dieB', { up: [.1, .75, .65, .6] }), skeleton: S('idle', 'walk', 'cutD', 'cutC', 'dieD'), zombie: S('shamble', 'shamble', 'chop', 'claw', 'dieC', { tall: .5 }), priest: S('stand', 'glide', 'bolt', 'raise', 'dieC', { up: [-.1, 1, .12, .9] }), bugbear: S('idle', 'jog', 'heave', 'cutA', 'dieA'),
  perum: S('hover', 'hover', 'pound', 'slam', 'dieC', { lean: .24 }), deathKnight: S('idle', 'march', 'heave', 'cutA', 'dieA'), headless: S('idle', 'march', 'heave', 'cutA', 'dieA'), caveServant: S('grim', 'sneak', 'heave', 'chop', 'dieD'), gargoyle: S('grim', 'sneak', 'claw', 'power', 'dieC'), medusa: S('stand', 'glide', 'shoot', 'shoot', 'dieC'), succubus: S('stand', 'glide', 'bolt', 'raise', 'dieC', { up: [-.1, 1, .12, .9] }), shackle: S('stand', 'glide', 'claw', 'raise', 'dieD'),
  kat: S('idle', 'jog', 'twinA', 'cross', 'dieB'), boxer: S('brawl', 'jog', 'jabR', 'punch', 'dieA'), mew: S('stand', 'jog', 'bolt', 'raise', 'dieC', { up: [-.1, 1, .16, .9] }), silhouette: S('hover', 'hover', 'castin', 'raise', 'dieC', { lean: .2 }), corrupted: S('grim', 'chase', 'claw', 'pound', 'dieC')
};
const G = Array.from({ length: NJ }, () => new THREE.Quaternion()), X = Array.from({ length: NJ }, () => new THREE.Vector3()), Q = new THREE.Quaternion(), R = new THREE.Quaternion(), D = new THREE.Quaternion(), V = new THREE.Vector3(), W = new THREE.Vector3(), F = new THREE.Vector3(0, 0, 1);
function frame(set, k, u, out, rest) {
  const n = set[k]; if (k === 'idle' || k === 'run') { sample(CLIP[n], u, out); if (k === 'run' && set.lean) turn(out, 0, set.lean, 0, 0, 1); if (set.tall) { turn(out, 1, -set.tall, 0, 0); turn(out, 2, set.tall * .5, 0, 0); } return out; }
  if (k === 'die') return sample(CLIP[n], u, out);
  if (n === 'shoot') sample(CLIP[u < .5 ? 'draw' : 'loose'], u < .5 ? .3 + u * 1.4 : u * 2 - 1, out); else { const c = CLIP[n], from = Math.max(0, c.hit - .36); sample(c, u < .5 ? from + (c.hit - from) * (u * 2) ** 1.25 : c.hit + (1 - c.hit) * (u * 2 - 1), out); }
  for (let j = 60; j < 63; j++) out[j] += (rest[j] - out[j]) * .5; return out;
}
export function rigged(key, s, set) {
  const B = body(key), d = new Uint16Array(NJ * 8 * H), h = THREE.DataUtils.toHalfFloat, last = new Float32Array(NJ * 4), rest = sample(CLIP[set.idle], 0, blank()), p = blank(), inv = JOINTS.map(k => new THREE.Quaternion().setFromRotationMatrix(B.m[k]).invert()); let row = 0;
  for (const k in ROW) for (let i = 0; i < ROW[k]; i++, row++) {
    frame(set, k, i / (ROW[k] - 1), p, rest); fk(p, B, G, X); if (set.up && k !== 'die') { V.copy(F).applyQuaternion(G[8]); W.set(set.up[0], set.up[1], set.up[2]).normalize(); Q.setFromUnitVectors(V, W); G[8].premultiply(R.identity().slerp(Q, k === 'a' || k === 'b' ? set.up[3] * .5 : set.up[3])); }
    for (let j = 0; j < NJ; j++) { Q.copy(G[j]).multiply(inv[j]); V.copy(X[j]).multiplyScalar(s); const o = j * 4, m = last[o] * Q.x + last[o + 1] * Q.y + last[o + 2] * Q.z + last[o + 3] * Q.w < 0 ? -1 : 1, a = (row * NJ + j) * 8; last[o] = Q.x * m; last[o + 1] = Q.y * m; last[o + 2] = Q.z * m; last[o + 3] = Q.w * m; for (let c = 0; c < 4; c++) d[a + c] = h(last[o + c]); d[a + 4] = h(V.x); d[a + 5] = h(V.y); d[a + 6] = h(V.z); }
  }
  const t = new THREE.DataTexture(d, NJ * 2, H, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; const st = CLIP[set.run].stride; return { t, pin: JOINTS.map(k => B.j[k].clone().multiplyScalar(s)), step: 1 / Math.max(.9, (st || 1.6) * (B.len('lt') + B.len('ls')) * s), beat: 1 / CLIP[set.idle].s };
}
export const RIG = `
attribute vec4 aLimb; attribute vec4 aLimb2; attribute vec4 iAnim; uniform sampler2D uRig; uniform float uTime; uniform vec3 uPin[${NJ}];
mat3 rgM; vec3 rgT;
void jnt(float j,float r,out vec4 q,out vec3 t){float y=(r+.5)/${H}.;q=texture2D(uRig,vec2((j*2.+.5)/${NJ * 2}.,y));t=texture2D(uRig,vec2((j*2.+1.5)/${NJ * 2}.,y)).xyz;}
void bone(float j,float w){if(w<.004)return;vec4 q,a;vec3 t,b;float m=clamp(iAnim.y,0.,1.),x=iAnim.x,k=iAnim.z,d=clamp(iAnim.w,0.,1.);
 jnt(j,floor(x)/256.*23.,q,t);
 if(m>.01){jnt(j,24.+fract(x)*23.,a,b);if(dot(q,a)<0.)a=-a;q=mix(q,a,m);t=mix(t,b,m);}
 if(k>.005){float u=k>1.?k-1.:k,v=smoothstep(0.,.2,u)*(1.-smoothstep(.7,1.,u));if(j>8.5||j<.5)v*=1.-m;jnt(j,(k>1.?68.:48.)+u*19.,a,b);if(dot(q,a)<0.)a=-a;q=mix(q,a,v);t=mix(t,b,v);}
 if(d>0.){float v=smoothstep(0.,.18,d);jnt(j,88.+d*19.,a,b);if(dot(q,a)<0.)a=-a;q=mix(q,a,v);t=mix(t,b,v);}
 q=normalize(q);vec3 e=q.xyz+q.xyz,c=q.xyz*e;float xy=q.x*e.y,xz=q.x*e.z,yz=q.y*e.z,wx=q.w*e.x,wy=q.w*e.y,wz=q.w*e.z;
 mat3 g=mat3(1.-c.y-c.z,xy+wz,xz-wy,xy-wz,1.-c.x-c.z,yz+wx,xz+wy,yz-wx,1.-c.x-c.y);rgM+=w*g;rgT+=w*(t-g*uPin[int(j+.5)]);}
void rigSet(){rgM=mat3(0.);rgT=vec3(0.);bone(aLimb.x,aLimb.w);bone(aLimb.y,aLimb2.x);bone(aLimb.z,1.-aLimb.w-aLimb2.x);}
vec3 flap(vec3 v,float n){float c=aLimb2.w;if(c<.5)return v;vec3 o=c<6.5?vec3(aLimb2.yz,0.):vec3(0.,aLimb2.yz);o*=1.-n;if(c<6.5){float a=(sin(uTime*13.+floor(iAnim.x))*.6+.15)*(c<5.5?1.:-1.)*(1.-clamp(iAnim.w*3.,0.,1.)),s=sin(a),q=cos(a);v-=o;return vec3(v.x*q-v.y*s,v.x*s+v.y*q,v.z)+o;}float a=.1+sin(uTime*3.+floor(iAnim.x))*.16,s=sin(a),q=cos(a);v-=o;return vec3(v.x,v.y*q-v.z*s,v.y*s+v.z*q)+o;}
vec3 limbP(vec3 v){return rgM*flap(v,0.)+rgT;}
vec3 limbN(vec3 n){return normalize(rgM*flap(n,1.));}`;
export function still(g, k = 'idle', u = 0) {
  const { key, s, set } = g.userData.body, B = body(key), p = frame(set, k, u, blank(), sample(CLIP[set.idle], 0, blank())); fk(p, B, G, X); const a = g.attributes, L = a.aLimb, C = a.aLimb2, n = a.position.count, P = new Float32Array(n * 3), N = new Float32Array(n * 3), M = JOINTS.map((j, i) => new THREE.Matrix4().compose(X[i].clone().multiplyScalar(s), G[i], new THREE.Vector3(1, 1, 1)).multiply(new THREE.Matrix4().compose(B.j[j].clone().multiplyScalar(s), D.setFromRotationMatrix(B.m[j]), new THREE.Vector3(1, 1, 1)).invert())), T = new THREE.Vector3();
  for (let i = 0; i < n; i++) { V.set(0, 0, 0); W.set(0, 0, 0); for (const [j, w] of [[L.getX(i), L.getW(i)], [L.getY(i), C.getX(i)], [L.getZ(i), 1 - L.getW(i) - C.getX(i)]]) { if (w < .004) continue; V.addScaledVector(T.fromBufferAttribute(a.position, i).applyMatrix4(M[j]), w); W.addScaledVector(T.fromBufferAttribute(a.normal, i).transformDirection(M[j]), w); } V.toArray(P, i * 3); W.normalize().toArray(N, i * 3); }
  const o = g.clone(); o.setAttribute('position', new THREE.BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.BufferAttribute(N, 3)); o.setAttribute('aLimb', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); return o;
}
