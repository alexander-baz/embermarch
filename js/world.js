import { THREE, U, tex, P, both, build, charMat, box, rbox, ball, cone, cyl, torus, lathe, tube, plate, leaves, sto, woo } from './gfx.js';
const HP = Math.PI / 2;

const COMMON = `
uniform sampler2D uNoise;uniform float uTime,uMode,uWet;uniform vec3 uG0,uG1,uG2,uG3;
float pathM(vec2 p){float a=textureLod(uNoise,p*.0045+.13,1.).g;float w=textureLod(uNoise,p*.05,2.).r*.05;return 1.-smoothstep(.03,.075,abs(a-.5)+w-.02);}
float paveM(vec2 p){float a=pathM(p);if(uMode<.5)return a;float q=textureLod(uNoise,p*.0165+.21,0.).r;return max(a*(uMode<1.5?.0:1.),uMode<1.5?smoothstep(.5,.58,q):smoothstep(.42,.5,q));}
float dirtM(vec2 p){return smoothstep(.44,.66,textureLod(uNoise,p*.031+.3,0.).g);}
float wetM(vec2 p){return smoothstep(.6,.72,textureLod(uNoise,p*.017+.4,1.).r)*uWet;}
vec3 groundC(vec2 p){float a=textureLod(uNoise,p*.011,0.).r,b=textureLod(uNoise,p*.047+.3,0.).g,c=textureLod(uNoise,p*.19,0.).r;
 vec3 k=mix(uG0,uG1,smoothstep(.3,.7,a));k=mix(k,uG2,smoothstep(.5,.85,b)*.75);return k*(.74+.5*c);}
float cloud(vec2 p){return mix(.66,1.08,smoothstep(.35,.62,textureLod(uNoise,p*.0085+uTime*vec2(.0032,.0021),2.).r));}`;
const UN = { uNoise: U.uNoise, uTime: U.uTime, uMode: U.uMode, uWet: U.uWet, uG0: U.uG0, uG1: U.uG1, uG2: U.uG2, uG3: U.uG3 };

const LAND = { tA: { value: null }, tB: { value: null }, tC: { value: null }, tH: { value: null }, uReady: { value: 0 }, uTint: { value: [0, 1, 2].map(() => new THREE.Vector3(1, 1, 1)) } }, lands = {};
function groundMat() {
  const m = new THREE.MeshStandardMaterial({ roughness: .96 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, UN, LAND);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;' + COMMON + `
      uniform sampler2D tA,tB,tC,tH;uniform float uReady;uniform vec3 uTint[3];const mat2 RT=mat2(.8,.6,-.6,.8);
      vec3 hts(vec2 p,float w){return vec3(mix(texture2D(tH,p*.23).rg,texture2D(tH,RT*p*.17+.37).rg,w),texture2D(tH,p*.2).b);}`)
      .replace('#include <map_fragment>', `vec2 gp=vW.xz;float gd=length(vViewPosition);float gs=smoothstep(.45,.55,texture2D(uNoise,gp*.023).r);vec3 gH=hts(gp,gs);
      float kB=smoothstep(-.16,.16,(dirtM(gp)-.5)*.9+(gH.g-gH.r)*.45),kC=smoothstep(-.12,.12,(paveM(gp)-.5)*1.1+(gH.b-mix(gH.r,gH.g,kB))*.5);float gh=mix(mix(gH.r,gH.g,kB),gH.b,kC);
      vec3 cA=mix(texture2D(tA,gp*.23).rgb,texture2D(tA,RT*gp*.17+.37).rgb,gs)*uTint[0],cB=mix(texture2D(tB,gp*.23).rgb,texture2D(tB,RT*gp*.17+.37).rgb,gs)*uTint[1],cC=texture2D(tC,gp*.2).rgb*uTint[2];
      vec3 gk=groundC(gp),gc=mix(mix(cA,cB,kB),cC,kC);gc*=mix(vec3(1.),gk/max(.02,dot(gk,vec3(.333))),.3*(1.-kC))*(.62+.62*texture2D(uNoise,gp*.013+.7).r)*(.72+.42*gh);
      gc=mix(gk*.8,gc,uReady);float gwet=wetM(gp)*smoothstep(.75,.35,gh+kC*.25)*(1.-kC*.55);
      gc*=cloud(gp);gc=mix(gc,gc*.3+vec3(.008,.014,.018),gwet);diffuseColor.rgb=gc;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.96,.78,kC),.08,gwet);')
      .replace('#include <normal_fragment_maps>', `{float e=.022;vec3 Hx=hts(gp+vec2(e,0.),gs),Hz=hts(gp+vec2(0.,e),gs);float hx=mix(mix(Hx.r,Hx.g,kB),Hx.b,kC),hz=mix(mix(Hz.r,Hz.g,kB),Hz.b,kC),k=mix(.085,.13,kC)*(1.-smoothstep(26.,52.,gd))*(1.-gwet)*uReady;
      vec3 wn=normalize(vec3(-(hx-gh)/e*k,1.,-(hz-gh)/e*k));if(gwet>.02){vec2 r=texture2D(uNoise,gp*.35+uTime*.05).rg-texture2D(uNoise,gp*.31-uTime*.04).gr;wn=normalize(mix(wn,vec3(r.x*.1,1.,r.y*.1),gwet));}
      normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`);
  };
  return m;
}

function scatter(geo, n, S, { min = .3, wind = .35, scale = [.7, 1.3], path = 1, tint = 1, cluster = .11 }) {
  const g = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'color', 'normal']) g.setAttribute(k, geo.attributes[k]); if (geo.index) g.index = geo.index;
  const a = new Float32Array(n * 4); let s = 99 + n; const R = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { a[i * 4] = R() * S; a[i * 4 + 1] = R() * S; a[i * 4 + 2] = R() * 6.283; a[i * 4 + 3] = scale[0] + R() * (scale[1] - scale[0]); }
  g.setAttribute('aOff', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, side: THREE.DoubleSide }), own = { uC: U.uCenter, uS: { value: S }, uHero: U.uHero, uBlast: U.uBlast, uMin: { value: min }, uWind: { value: wind } };
  m.onBeforeCompile = s2 => {
    Object.assign(s2.uniforms, UN, own);
    s2.vertexShader = s2.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aOff;uniform vec2 uC;uniform float uS,uMin,uWind;uniform vec3 uHero;uniform vec4 uBlast;varying vec3 vG;varying float vT;' + COMMON)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(mix(vec3(0.,1.,0.),normal,' + (tint > .5 ? '.18' : wind ? '.75' : '1.') + '));')
      .replace('#include <begin_vertex>', `vec2 gw=aOff.xy+uS*floor((uC-aOff.xy)/uS+.5);float dm=textureLod(uNoise,gw*${cluster.toFixed(3)},0.).g;
      float sc=aOff.w*smoothstep(uMin,uMin+.12,dm)*(1.-paveM(gw)*${path.toFixed(2)})*(1.-dirtM(gw)*${wind ? '.8' : '0.'}); sc*=1.-wetM(gw);
      vec2 ed=abs(gw-uC)/uS;sc*=1.-smoothstep(.4,.49,max(ed.x,ed.y));
      float cs=cos(aOff.z),sn=sin(aOff.z);vec3 q=position*sc;q.xz=vec2(q.x*cs-q.z*sn,q.x*sn+q.z*cs);float bt=max(0.,q.y);
      float gust=textureLod(uNoise,gw*.018-uTime*vec2(.055,.035),0.).r;vec2 wd=vec2(.8,.6)*((gust-.35)*1.6+sin(uTime*3.1+gw.x*1.7+gw.y)*.12)*uWind*bt;
      vec2 hd=gw-uHero.xz;float hl=length(hd)+.01;wd+=hd/hl*smoothstep(1.35,.25,hl)*bt*1.1;vec2 bd=gw-uBlast.xy;float bl=length(bd)+.01;wd+=bd/bl*uBlast.w*smoothstep(uBlast.z,uBlast.z*.3,bl)*bt*1.4;
      q.xz+=wd;q.y-=dot(wd,wd)*.35;vec3 transformed=vec3(gw.x,0.,gw.y)+q;
      vT=clamp(position.y*1.6,0.,1.);vec3 gg=groundC(gw)*cloud(gw);vG=${tint > .5 ? 'mix(gg*.5,gg*1.18+color*.17*(.5+gust),vT)+color*smoothstep(.62,.9,gust)*vT*.10' : 'color*(.5+.5*vT)*cloud(gw)' + (wind ? '' : '*(.35+1.1*textureLod(uNoise,(gw+q.xz+q.y)*.55,0.).r)')};`);
    s2.fragmentShader = s2.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vG;varying float vT;').replace('#include <color_fragment>', 'diffuseColor.rgb=vG;')
      .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
  };
  m.customProgramCacheKey = () => 'sc' + [tint, wind > 0, path, cluster];
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.receiveShadow = true; return mesh;
}
function tuft(blades, h, w, colr, curve = .28) {
  const p = [], c = [], n = [], C = new THREE.Color(); let s = 31; const R = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < blades; i++) {
    const a = R() * 6.283, d = R() * .2, ox = Math.cos(a) * d, oz = Math.sin(a) * d, b = R() * 6.283, dx = Math.cos(b), dz = Math.sin(b), H = h * (.6 + R() * .6), k = curve * (.4 + R()), px = -dz * w, pz = dx * w; C.set(colr[i % colr.length]);
    const A = [ox - px, 0, oz - pz], B = [ox + px, 0, oz + pz], D = [ox + dx * k * .35 * H - px * .7, H * .55, oz + dz * k * .35 * H - pz * .7], E = [ox + dx * k * .35 * H + px * .7, H * .55, oz + dz * k * .35 * H + pz * .7], F = [ox + dx * k * H, H, oz + dz * k * H];
    for (const v of [A, B, E, A, E, D, D, E, F]) { p.push(...v); c.push(C.r, C.g, C.b); n.push(0, 1, 0); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g;
}
const flower = (cols) => { const parts = [P(cyl(3), '#4c6b2c', [0, .2, 0], [.02, .4, .02])]; for (let i = 0; i < 5; i++) parts.push(P(plate([[0, 0], [.045, .07], [0, .14], [-.045, .07]], .004), cols, [0, .4, 0], 1, [HP * .75, i * 1.2566, 0])); parts.push(P(ball(0), '#ffe08a', [0, .42, 0], .055)); return build(parts, { ao: 0 }); };

const stones = {}, stone = (seed = 1, amt = .2, d = 4) => stones[seed + '/' + d] ||= (() => {
  const g = new THREE.IcosahedronGeometry(.5, d), a = g.attributes.position, v = new THREE.Vector3(); let s = seed * 7919 + 13; const R = () => (s = s * 16807 % 2147483647) / 2147483647, N = Array.from({ length: 15 }, () => { const y = R() * 2 - 1, t = R() * 6.283, r = Math.sqrt(1 - y * y); return [new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r), .33 + R() * .11]; });
  for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); for (const [n, k] of N) { const q = v.dot(n) - k; if (q > 0) v.addScaledVector(n, -q * .92); } const j = 1 + .03 * (Math.sin(v.x * 23 + seed) * Math.cos(v.z * 19) + Math.sin(v.y * 27 + seed * 2)); a.setXYZ(i, v.x * j * 1.12, v.y * j * 1.12, v.z * j * 1.12); } g.userData.sm = d > 2; return g; })();

const PROPS = {
  oak: { r: .8, h: 1, g: () => build([woo(tube([[0, 0, 0], [.1, 1.2, .05], [-.05, 2.3, 0], [.15, 3.4, .1]], .42, .2, 8, 8), ['#3a2a1e', '#7a5c40']), both(woo(tube([[0, 0, 0], [.6, .7, .2], [1.3, 1.1, .1]], .18, .05), '#5e4531', [0, 2.2, 0]), woo(tube([[0, .1, 0], [.5, -.05, .2], [.95, -.18, .3]], .22, .04), '#3a2a1e', [.1, .1, 0])), P(leaves(230, .27, 2), ['#2c4417', '#9fb23f'], [0, 4.4, 0], [3.4, 2.4, 3.3]), P(leaves(120, .3, 3), ['#35521b', '#b8bf4a'], [1.35, 3.9, .5], [2, 1.5, 1.9]), P(leaves(120, .3, 4), ['#2c4417', '#8ea53a'], [-1.3, 3.75, -.2], [2.1, 1.6, 2]), P(ball(1), '#2a3d18', [0, 4.2, 0], [2.7, 1.8, 2.6])], { top: 3 }) },
  birch: { r: .45, g: () => build([P(tube([[0, 0, 0], [.08, 1.6, 0], [-.04, 3.3, .05], [.1, 4.8, 0]], .19, .08, 7, 9), ['#a9a08c', '#ece6d6']), ...[.7, 1.3, 1.9, 2.4, 3].map((y, i) => P(box(), '#2b2523', [Math.sin(i * 2) * .12, y, Math.cos(i * 2) * .14], [.2, .06, .1], [0, i * 2, .1])), P(leaves(120, .25, 5), ['#9a6f1c', '#f0c443'], [.1, 4.7, 0], [1.9, 2.2, 1.9]), P(leaves(70, .27, 6), ['#a35d18', '#e8a735'], [.6, 3.7, .2], [1.3, 1.1, 1.3]), P(leaves(60, .27, 7), ['#9a6f1c', '#e6b83c'], [-.6, 3.9, -.2], [1.2, 1.1, 1.2])], { top: 3 }) },
  menhir: { r: .7, g: () => build([sto(rbox(.14), ['#4d544d', '#98a092'], [0, 1.25, 0], [1.05, 2.7, .62], [.04, 0, .07]), P(leaves(40, .24, 3, .4), ['#3d5a22', '#87a243'], [.07, 2.55, 0], [1.1, .5, .8]), P(plate([[0, .4], [.17, .12], [.07, 0], [.17, -.25], [0, -.4], [-.17, -.25], [-.07, 0], [-.17, .12]], .7), '#6fe8d0', [-.02, 1.5, 0], 1, [.04, 0, .07], { glow: 1.6 }), sto(stone(4, .25), '#6c746a', [.8, .2, .3], [.7, .6, .6]), sto(stone(5, .25), '#7a8277', [-.7, .14, .4], [.5, .45, .5])]) },
  bush: { r: 0, g: () => build([P(leaves(110, .26, 8, .7), ['#2f4a1c', '#8aa23e'], [0, .42, 0], [1.6, 1.25, 1.5]), P(leaves(60, .26, 9, .7), ['#2f4a1c', '#7c9838'], [.7, .3, .35], [1.1, .9, 1]), ...Array.from({ length: 11 }, (_, i) => P(ball(0), i % 3 ? '#e8709c' : '#ffd0de', [Math.sin(i * 2.4) * .72, .55 + (i % 4) * .13, Math.cos(i * 2.4) * .66], .14, [0, 0, 0], { glow: .25 }))]) },
  fence: { r: .9, g: () => build([...[-1.3, 0, 1.3].map((x, i) => woo(rbox(.12), ['#3a2a1e', '#87684a'], [x, .55, 0], [.17, 1.2 + i * .1, .17], [0, i, .06 * (i - 1)])), woo(rbox(.1), '#7a5c40', [-.6, .85, .02], [1.7, .13, .07], [0, 0, .05]), woo(rbox(.1), '#6b4f36', [.65, .5, -.02], [1.6, .13, .07], [0, 0, -.12]), woo(rbox(.1), '#6b4f36', [-.65, .42, .02], [1.5, .13, .07], [0, 0, .03])]) },
  lantern: { r: .3, lit: [0, 2.35, .45], g: () => build([woo(tube([[0, 0, 0], [.02, 1.4, 0], [0, 2.6, .05], [0, 2.8, .4]], .1, .06, 6, 8), ['#2a201a', '#6b4f36']), P(cyl(6), '#ffad45', [0, 2.35, .45], [.26, .36, .26], [0, 0, 0], { glow: 5 }), P(cone(6), '#33302f', [0, 2.62, .45], [.46, .2, .46], [0, 0, 0], { metal: 1 }), P(cyl(6), '#33302f', [0, 2.14, .45], [.34, .07, .34], [0, 0, 0], { metal: 1 }), sto(stone(2, .2), '#6c746a', [0, .08, 0], [.6, .34, .6])]) },
  ruin: { r: 1.5, g: () => build([...Array.from({ length: 17 }, (_, i) => { const row = i / 5 | 0, k = i % 5; return row === 2 && k > 2 || row === 3 && k > 1 ? null : sto(rbox(.12), i % 3 ? ['#5a5f58', '#98a092'] : ['#4e544e', '#868e80'], [-1.5 + k * .74 + (row % 2) * .3, .32 + row * .58, Math.sin(i * 3) * .05], [.72, .56, .7], [0, Math.sin(i * 7) * .06, 0]); }).filter(Boolean), sto(stone(3, .15), '#7c8478', [1.9, .25, .6], [.8, .55, .7]), P(leaves(60, .22, 4, .6), ['#2f4a1c', '#7c9838'], [-1.3, 1.6, .3], [1, 1.6, .6])]) },
  rubble: { r: 1, g: () => build([sto(stone(6, .2, 2), ['#5e533e', '#b8a882'], [0, .55, 0], [2, 1.5, 1.8]), sto(stone(7, .25), '#8e8060', [1.1, .28, .5], [.9, .7, .8]), sto(stone(8, .25), '#7a6c50', [-.9, .2, .7], [.6, .5, .6])]) },
  deadtree: { r: .45, g: () => build([woo(tube([[0, 0, 0], [.15, 1.2, .1], [-.1, 2.3, 0], [.35, 3.5, .1]], .3, .06, 7, 9), ['#2a1a16', '#6e4c3c']), woo(tube([[0, 0, 0], [.7, .5, .1], [1, 1.3, .2], [1.5, 1.7, .1]], .13, .015), '#5a3c30', [.03, 1.9, 0]), woo(tube([[0, 0, 0], [-.6, .4, -.1], [-1.1, .5, 0], [-1.3, 1.1, .1]], .12, .015), '#5a3c30', [0, 1.5, 0]), woo(tube([[0, 0, 0], [-.2, .5, .5], [0, .9, .9]], .08, .01), '#5a3c30', [.1, 2.4, 0]), woo(tube([[0, .1, 0], [.4, 0, .3], [.8, -.12, .5]], .15, .02), '#2a1a16')]) },
  crystal: { r: .7, lit: [0, .9, 0], col: 0x4df0dc, g: () => build([...[[0, 0, 2.2, .1, .62], [.45, .15, 1.5, -.35, .46], [-.42, .1, 1.3, .4, .42], [.1, -.4, 1.1, .1, .36], [-.1, .45, .9, 0, .3]].map(([x, z, h, r, w]) => P(lathe([[0, 0], [w, .12], [w * .82, h * .76], [0, h]], 6, false), ['#0f6a70', '#8ffff0'], [x, -.05, z], .8, [z * .5, h, r], { glow: 1.1 })), sto(stone(5, .25), '#5c3628', [0, .06, 0], [1.6, .4, 1.5])], { ao: .2 }) },
  crane: { r: .6, g: () => build([woo(rbox(.08), ['#3a2618', '#8a6440'], [0, 2.1, 0], [.26, 4.2, .26]), woo(rbox(.08), '#7a5636', [.9, 4, 0], [3.4, .2, .22], [0, 0, .12]), woo(rbox(.08), '#6b4a2e', [.62, 3.3, 0], [.13, 1.5, .13], [0, 0, -.8]), P(cyl(4), '#c9a46a', [2.3, 3.3, 0], [.04, 1.8, .04]), woo(rbox(.12), ['#4a3020', '#94663e'], [2.3, 2.1, 0], [.9, .6, .8]), sto(stone(3, .2), '#c97a4c', [2.3, 2.5, 0], [.8, .5, .7]), ...[0, 1, 2].map(i => woo(rbox(.1), '#4a3020', [Math.sin(i * 2.1) * .5, .4, Math.cos(i * 2.1) * .5], [.12, 1.1, .12], [Math.cos(i * 2.1) * -.7, 0, Math.sin(i * 2.1) * .7]))]) },
  brazier: { r: .5, lit: [0, 1.3, 0], g: () => build([...[0, 1, 2].map(i => P(tube([[.42, 0, 0], [.1, .55, 0], [.38, 1.05, 0]], .05, .05), '#2f2b2c', [0, 0, 0], 1, [0, i * 2.094, 0], { metal: 1 })), P(lathe([[.2, 0], [.5, .22], [.56, .36], [.46, .34], [0, .16]], 12), ['#2a2627', '#5c5557'], [0, .92, 0], 1, [0, 0, 0], { metal: 1 }), ...[0, 1, 2, 3, 4].map(i => sto(stone(i, .2, 0), i % 2 ? '#ff7a22' : '#ffb54a', [Math.sin(i * 1.3) * .2, 1.22, Math.cos(i * 1.3) * .2], .28, [i, 0, 0], { glow: 3.5 }))]) },
  column: { r: .8, g: () => build([sto(rbox(.06), ['#4c5f5e', '#8fa39c'], [0, .2, 0], [1.7, .4, 1.7]), sto(lathe([[.66, 0], [.56, .14], [.52, .3], [.46, 3.1], [.56, 3.2], [.6, 3.35]], 14), ['#5d726f', '#b3c4ba'], [0, .4, 0]), ...Array.from({ length: 7 }, (_, i) => sto(cyl(5), '#6f857f', [Math.sin(i * .8976) * .5, 2, Math.cos(i * .8976) * .5], [.1, 2.9, .1])), sto(rbox(.08), '#a3b5ab', [0, 3.85, 0], [1.4, .28, 1.4], [.02, .1, .05]), P(leaves(60, .2, 5, 1.6), ['#1f4a35', '#5fa06a'], [.35, 2.6, .35], [.9, 1.5, .9])]) },
  fallen: { r: 1.2, g: () => build([sto(cyl(14), ['#5d726f', '#a3b5ab'], [-.3, .5, 0], [1, 2.6, 1], [HP, 0, 1.2]), sto(cyl(14), '#8fa39c', [1.5, .48, .8], [.98, 1.1, .98], [HP, 0, .5]), sto(stone(4, .12), '#7c918b', [1.2, .2, -.8], [.8, .5, .7]), P(leaves(50, .2, 6, .5), ['#1f4a35', '#5fa06a'], [-.6, .95, .1], [1.5, .5, .9])]) },
  arch: { r: 0, solids: [[-1.7, 0, .7], [1.7, 0, .7]], g: () => build([both(sto(rbox(.06), ['#4c5f5e', '#9db0a6'], [1.7, 1.5, 0], [.85, 3, .95]), sto(rbox(.06), '#8fa39c', [1.7, 3.1, 0], [1.1, .28, 1.2])), ...Array.from({ length: 7 }, (_, i) => { const a = -HP + (i + .5) * Math.PI / 7; return i === 5 ? null : sto(rbox(.06), i % 2 ? '#a3b5ab' : '#869a93', [Math.sin(a) * 1.65, 3.25 + Math.cos(a) * 1.35, 0], [.78, .62, .9], [0, 0, -a]); }).filter(Boolean), P(leaves(60, .22, 7, 1.5), ['#1f4a35', '#5fa06a'], [-1.4, 3.2, .3], [1.2, 1.5, 1])]) },
  statue: { r: .9, g: () => build([sto(rbox(.06), ['#4c5f5e', '#8fa39c'], [0, .5, 0], [1.6, 1, 1.6]), sto(lathe([[.62, 0], [.5, .5], [.36, 1.3], [.42, 1.75], [.16, 2.05], [0, 2.1]], 12), ['#5d726f', '#b3c4ba'], [0, 1, 0]), P(ball(2), '#b3c4ba', [0, 3.28, .04], [.42, .5, .46]), sto(lathe([[.3, 0], [.32, .2], [.2, .42], [0, .5]], 12), '#93a79f', [0, 3.16, -.06]), both(P(tube([[0, 0, 0], [.16, -.4, .2], [-.24, -.55, .5]], .15, .1), '#9db0a6', [.36, 2.75, 0])), sto(cyl(6), '#7ff0ff', [0, 2.2, .56], [.2, .3, .2], [0, 0, 0], { glow: 3 })]) },
  obelisk: { r: 1.1, lit: [0, 3, 0], col: 0x6fd8ff, g: () => build([sto(rbox(.06), ['#5a5f66', '#a4a9a6'], [0, .22, 0], [2.2, .44, 2.2]), sto(rbox(.06), ['#6a7076', '#b8bcb6'], [0, .6, 0], [1.6, .36, 1.6]), sto(lathe([[.72, 0], [.46, 3.5], [0, 4.2]], 4, false), ['#5c6268', '#c2c6c0'], [0, .76, 0]), ...[0, 1, 2, 3].map(i => P(plate([[0, .34], [.12, 0], [0, -.34], [-.12, 0]], .05), '#7fe4ff', [Math.sin(i * HP) * .47, 2.5, Math.cos(i * HP) * .47], 1, [0, i * HP, 0], { glow: 1.8 })), P(leaves(40, .2, 4, .4), ['#2f4a1c', '#7c9838'], [.9, .3, .6], [.9, .7, .8])]) },
  flag: { r: .3, g: () => build([P(cyl(7), ['#3a2a1e', '#87684a'], [0, 1.9, 0], [.12, 3.8, .12]), P(ball(1), '#d8a848', [0, 3.86, 0], .13, [0, 0, 0], { metal: 1 }), P(rbox(.1), '#6b4f36', [.42, 3.5, 0], [.95, .07, .07]), P(plate([[-.4, .75], [.4, .75], [.4, -.6], [0, -.95], [-.4, -.6]], .03), ['#1c3a78', '#3f6fc4'], [.44, 2.7, 0], 1, [0, 0, 0], { k: 6 }), P(plate([[0, .3], [.2, 0], [0, -.3], [-.2, 0]], .05), '#e8c060', [.44, 2.75, 0]), sto(stone(2, .2), '#6c746a', [0, .08, 0], [.5, .3, .5])]) },
  pillar: { r: .75, g: () => build([sto(rbox(.06), ['#6e624a', '#b8a882'], [0, .2, 0], [1.6, .4, 1.6]), sto(lathe([[.62, 0], [.54, .14], [.5, .3], [.46, 2], [.3, 2.35], [0, 2.2]], 12), ['#77694e', '#cdbd96'], [0, .4, 0]), sto(cyl(12), ['#77694e', '#c4b48c'], [1.25, .4, .7], [.9, 1.3, .9], [HP, 0, .7]), sto(stone(4, .15), '#a4946e', [-.95, .18, .55], [.6, .4, .5]), P(leaves(40, .18, 5, .8), ['#4a4a24', '#8d8a4a'], [.3, 1.1, .4], [.6, 1.2, .6])]) },
  grave: { r: .55, g: () => build([sto(rbox(.08), ['#5c5646', '#a89c80'], [0, .62, 0], [.82, 1.2, .2], [-.08, .1, .05]), sto(cyl(16), ['#5c5646', '#a89c80'], [.06 * -.6, 1.2, -.05], [.82, .2, .82], [HP - .08, 0, 0]), sto(rbox(.04), '#4a4438', [-.02, .95, .13], [.1, .56, .05], [-.08, 0, .05]), sto(rbox(.04), '#4a4438', [-.02, 1.05, .125], [.36, .1, .05], [-.08, 0, .05]), sto(stone(3, .2), ['#4c3f2c', '#7e6c4c'], [0, .06, .75], [1, .34, 1.6]), P(leaves(26, .16, 4, .5), ['#4a4a24', '#8d8a4a'], [-.45, .16, .2], [.6, .5, .6])]) },
  tomb: { r: 1.2, solids: [[0, -.6, .8], [0, .6, .8]], g: () => build([sto(rbox(.05), ['#5c5646', '#a89c80'], [0, .16, 0], [1.9, .32, 3]), sto(rbox(.05), ['#665e4c', '#b8aa88'], [0, .62, 0], [1.3, .7, 2.4]), sto(rbox(.08), ['#6e6450', '#cabb96'], [.22, 1.06, .1], [1.5, .22, 2.6], [0, .16, .06]), P(plate([[0, .5], [.16, .1], [.4, .05], [.16, -.08], [.1, -.6], [-.1, -.6], [-.16, -.08], [-.4, .05], [-.16, .1]], .06), '#4a4438', [.24, 1.18, .1], 1.2, [-HP, 0, .16]), sto(stone(5, .2), '#8e8060', [-1.2, .16, 1], [.7, .4, .6])]) },
  wall: { r: 1.5, g: () => build([...Array.from({ length: 19 }, (_, i) => { const row = i / 5 | 0, k = i % 5; return row === 2 && k > 2 || row === 3 && k > 0 ? null : sto(rbox(.1), i % 3 ? ['#6a5e46', '#bcab84'] : ['#5e533e', '#a39370'], [-1.5 + k * .74 + (row % 2) * .3, .32 + row * .58, Math.sin(i * 3) * .05], [.72, .56, .7], [0, Math.sin(i * 7) * .06, 0]); }).filter(Boolean), sto(stone(3, .15), '#a4946e', [1.9, .25, .6], [.8, .55, .7]), sto(stone(6, .15), '#8e8060', [1.2, .18, -.8], [.5, .4, .5]), P(leaves(50, .2, 4, .6), ['#4a4a24', '#8d8a4a'], [-1.3, 1.3, .35], [.8, 1.4, .5])]) },
  pylon: { r: .9, lit: [0, 2.4, 0], col: 0x5fe0ff, g: () => build([sto(lathe([[1, 0], [.9, .3], [.55, .5], [.42, 1.5], [.62, 1.75], [.5, 1.9]], 6, false), ['#2b3440', '#76869a'], [0, 0, 0], 1, [0, 0, 0], { metal: 1 }), ...[0, 1, 2].map(i => P(tube([[.5, 1.7, 0], [.82, 2.5, 0], [.5, 3.5, 0], [.12, 3.8, 0]], .12, .04), ['#36404c', '#8a9aac'], [0, 0, 0], 1, [0, i * 2.094, 0], { metal: 1 })), sto(lathe([[0, 0], [.26, .5], [0, 1.2]], 6, false), ['#2a9ac8', '#9ff4ff'], [0, 2, 0], 1, [0, 0, 0], { glow: 2.2 }), sto(torus(.03), '#7fe8ff', [0, .42, 0], [1.3, 1.3, 1.3], [HP, 0, 0], { glow: 1.6 }), P(leaves(40, .18, 4, .5), ['#1f4a35', '#5fa06a'], [.8, .2, .5], [.8, .5, .8])]) }
};
const SETS = {
  moor: { props: [['oak', 2], ['birch', 3], ['bush', 5], ['menhir', 1.4], ['fence', 1.4], ['lantern', 1.6], ['ruin', .9], ['obelisk', .7], ['flag', .8]], density: .46 },
  quarry: { props: [['pillar', 2.8], ['wall', 2], ['grave', 3.4], ['tomb', 1], ['deadtree', 2.2], ['brazier', 1.5], ['rubble', 1.4]], density: .46 },
  citadel: { props: [['column', 3.4], ['fallen', 2.2], ['arch', 1.1], ['statue', 1], ['ruin', 1.4], ['pylon', 1.9], ['brazier', 1], ['bush', .8]], density: .5 }
};

function skyline(mode) {
  const B = (w, h, d, x, y, z, r = 0, t = 1) => { const g = new THREE.CylinderGeometry(w * t, w, h, d); g.rotateY(r); g.translate(x, y + h / 2, z); return g; }, Z = -66;
  if (mode === 2) return [B(6.6, 6, 8, -11, -1, Z, .2, .86), B(5, 10, 8, -11, 5, Z, .2, .84), B(4.6, 1.4, 8, -11, 15, Z, .2, 1.08), B(3.7, 8, 8, -11, 16.4, Z, .2, .84), B(3.5, 1.2, 8, -11, 24.4, Z, .2, 1.1), B(2.4, 5, 8, -11, 25.6, Z, .2, .5), B(.5, 5, 4, -11, 30.4, Z, 0, .05), ...[-6.4, 6.4].flatMap(x => [B(1.3, 12, 6, -11 + x, -1, Z + 2, 0, .8), B(1.5, 3.4, 6, -11 + x, 11, Z + 2, 0, .02)])];
  if (mode === 1) return [[-22, 13, 2.2], [-15, 9, 1.8], [-9, 15, 2.4], [2, 7, 1.6], [16, 11, 2]].flatMap(([x, h, w], i) => [B(w, h, 7, x, -1, Z, i, .88), B(w * 1.05, .9, 7, x, h - 1, Z, i), B(w * .5, 1.8 + i % 2, 4, x + w * .4, h - .2, Z, i, .3)]);
  return [B(2.4, 2, 4, -13, 2, Z, .8, .9), B(1.7, 17, 4, -13, 3.5, Z, .8, .62), B(1.05, 2.6, 4, -13, 20.5, Z, .8, .02)];
}

export class World {
  constructor(scene) {
    this.scene = scene; this.group = new THREE.Group(); scene.add(this.group); this.cell = null; this.solids = []; this.lits = [];
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 260).rotateX(-HP), groundMat()); this.ground.receiveShadow = true; scene.add(this.ground);
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(130, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uNoise: U.uNoise, uTime: U.uTime, top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sun: { value: new THREE.Color() }, dir: { value: new THREE.Vector3(0, .1, -1) }, night: { value: 0 } },
      vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform sampler2D uNoise;uniform float uTime,night;uniform vec3 top,hor,sun,dir;void main(){vec3 n=normalize(d);float h=max(n.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.55,h),.7));
        float s=max(dot(n,normalize(dir)),0.);c+=sun*(pow(s,900.)*14.+pow(s,24.)*.55+pow(s,5.)*.22);vec2 p=n.xz/(n.y+.16);float a=texture2D(uNoise,p*.035+uTime*.0012).r,b=texture2D(uNoise,p*.11-uTime*.0018).g;
        float cl=smoothstep(.5,.85,a*.72+b*.34)*smoothstep(0.,.16,n.y);c=mix(c,mix(hor*1.25+sun*.35*pow(s,3.),top*.65,b),cl*.72);float st=step(.985,texture2D(uNoise,p*.33).a)*night*(1.-cl);c+=st*1.4;gl_FragColor=vec4(c,1.);}` })); this.sky.frustumCulled = false; this.sky.renderOrder = -5; scene.add(this.sky);
    this.ridge = new THREE.Group(); scene.add(this.ridge); this.ridges = [];
    const mist = o => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uNoise: U.uNoise, uTime: U.uTime, col: { value: new THREE.Color() }, k: { value: 0 }, c: U.uCenter, o: { value: o } }, vertexShader: 'varying vec2 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: 'varying vec2 w;uniform sampler2D uNoise;uniform float uTime,k,o;uniform vec3 col;uniform vec2 c;void main(){float a=texture2D(uNoise,w*.013+uTime*vec2(.006,.003)*(1.+o)+o).r,b=texture2D(uNoise,w*.04-uTime*vec2(.004,.009)+o).g;float d=smoothstep(.42,.95,a*.7+b*.4);float e=length(w-c);gl_FragColor=vec4(col,d*k*smoothstep(1.5,7.,e)*(1.-smoothstep(38.,60.,e)));}' });
    this.mists = [.35, 1.1].map((y, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(130, 130).rotateX(-HP), mist(i * .37)); m.position.y = y; m.renderOrder = 3; scene.add(m); return m; });
    this.air = this.makeAir(); scene.add(this.air);
  }
  makeAir() {
    const n = 700, a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('s', new THREE.BufferAttribute(a, 4));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, c: U.uCenter, col: { value: new THREE.Color() }, mode: { value: 0 }, k: { value: 1 }, px: { value: 900 } },
      vertexShader: `attribute vec4 s;uniform float uTime,mode,k,px;uniform vec2 c;varying float a;void main(){vec3 S=vec3(52.,mode>1.5?16.:7.,44.);vec3 v=mode<.5?vec3(.25,.12,.1):mode<1.5?vec3(1.6,.75,.5):vec3(-1.2,-15.,.6);
        vec3 p=s.xyz*S+v*uTime*(.6+s.w*.8);if(mode<1.5)p+=vec3(sin(uTime*.7+s.w*40.),sin(uTime*.9+s.x*50.)*.5,cos(uTime*.6+s.y*40.))*.8;p.y=mod(p.y,S.y);vec2 ce=c;p.x+=S.x*floor((ce.x-p.x)/S.x+.5);p.z+=S.z*floor((ce.y-4.-p.z)/S.z+.5);
        vec4 e=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*e;float q=mode<.5?.11:mode<1.5?.09:.05;a=mode<.5?pow(.5+.5*sin(uTime*2.+s.w*60.),3.)*step(s.w,.22):mode<1.5?(.4+.6*sin(uTime*5.+s.x*80.))*step(s.w,.5):.35;gl_PointSize=(mode>1.5?px*.34:px*q*(1.+s.x))/-e.z;}`,
      fragmentShader: 'uniform vec3 col;uniform float mode,k;varying float a;void main(){vec2 p=gl_PointCoord-.5;float d=mode>1.5?smoothstep(.03,.0,abs(p.x+p.y*.06))*smoothstep(.5,.1,abs(p.y)):pow(max(0.,1.-length(p)*2.),2.2);gl_FragColor=vec4(col*d*a*k,1.);}' });
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 4; return p;
  }
  land(z) { if (this.soil === z.id) return; this.soil = z.id; const l = lands[z.id] ||= Object.fromEntries([['tA', 'a'], ['tB', 'b'], ['tC', 'c'], ['tH', 'h']].map(([k, f]) => [k, tex(z.id + '-' + f, f !== 'h')])); LAND.uReady.value = 0; for (const k in l) LAND[k].value = l[k]; z.tint.forEach((t, i) => LAND.uTint.value[i].set(...t)); this.ready = Promise.all(Object.values(l).map(t => t.userData.wait)).then(() => { if (this.soil === z.id) LAND.uReady.value = 1; }); }
  set(zone, q) {
    if (this.zone === zone.id && this.q === q) return; this.zone = zone.id; this.q = q; this.def = zone; this.cell = null; this.land(zone);
    this.group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); this.group.clear(); this.props = {};
    ['uG0', 'uG1', 'uG2', 'uG3'].forEach((k, i) => U[k].value.set(zone.ground[i])); U.uMode.value = zone.mode; U.uWet.value = zone.mode === 2 ? 1 : zone.mode === 0 ? .55 : 0;
    const K = [.28, .6, 1][q], S = 60, add = (...a) => { const m = scatter(...a); this.group.add(m); return m; }, M = zone.mode;
    if (M === 0) { add(tuft(12, .56, .017, ['#b4c060', '#93a848', '#c8c080']), 15000 * K | 0, S, { min: .2, wind: .42 }); add(tuft(12, .9, .016, ['#cdc27a', '#aa9a58']), 2600 * K | 0, S, { min: .56, wind: .6, cluster: .06 }); add(flower(['#d85a86', '#ffc2d4']), 1500 * K | 0, S, { min: .5, wind: .3, tint: 0, cluster: .05 }); add(flower(['#6a6ad8', '#d5d2ff']), 1000 * K | 0, S, { min: .6, wind: .3, tint: 0, cluster: .043 }); }
    if (M === 1) { add(tuft(12, .5, .015, ['#e0b070', '#c98d50']), 5200 * K | 0, S, { min: .52, wind: .5, cluster: .07 }); add(tuft(9, .32, .017, ['#8d9a4c', '#c9a85c']), 3000 * K | 0, S, { min: .55, wind: .4, tint: 0 }); }
    if (M === 2) { add(tuft(11, .46, .018, ['#8aa870', '#5f8a60']), 12000 * K | 0, S, { min: .3, wind: .3, path: .4 }); add(tuft(11, 1.15, .02, ['#7fc49a', '#b9d89a']), 1200 * K | 0, S, { min: .62, wind: .5, cluster: .05 }); add(flower(['#3fb0c4', '#d8fbff']), 900 * K | 0, S, { min: .52, wind: .3, tint: 0, cluster: .05 }); }
    const peb = build([sto(stone(3, 0, 2), M === 1 ? ['#6e624a', '#b8a882'] : M === 2 ? ['#52666a', '#a3b5ab'] : ['#5a5f55', '#a2a695'], [0, .06, 0], [.34, .22, .28]), sto(stone(4, 0, 1), M === 1 ? '#94866a' : '#7f867b', [.26, .04, .1], [.18, .12, .16])], { ao: 0 }); add(peb, (M === 1 ? 2600 : 900) * K | 0, S, { min: .3, wind: 0, tint: 0, path: -.4, scale: [.25, M === 1 ? 1.15 : 1] });
    const set = SETS[zone.id]; this.mat = charMat(true, { fade: true, rough: .86 }); this.total = set.props.reduce((a, b) => a + b[1], 0);
    for (const [k] of set.props) { const g = PROPS[k].g(), n = 90; for (const a of ['iAnim', 'iFx']) g.setAttribute(a, new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); const m = new THREE.InstancedMesh(g, this.mat, n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; this.group.add(m); this.props[k] = m; }
    this.ridge.traverse(o => o.isMesh && (o.geometry.dispose(), o.material.dispose())); this.ridge.clear(); this.ridges = [[70, 9, .12], [98, 19, .3]].map(([R, H, seed], k) => {
      const p = [], ix = [], N = 220, hh = i => { const t = i / N * 40; let h = (.35 + .3 * Math.sin(t * 1.1 + seed * 9) + .2 * Math.sin(t * 2.7 + seed * 31) + .12 * Math.sin(t * 6.3)) * H; const c = Math.floor(i / 5) * 7919 % 23; if (k === 0 && zone.mode === 2 && c < 9) h = H * (.5 + c * .07) + (i % 2) * .7; if (zone.mode === 1) h *= .75; return Math.max(.4, h); };
      for (let i = 0; i <= N; i++) { const a = i / N * 6.2832, i2 = i % N; p.push(Math.sin(a) * R, -2, Math.cos(a) * R, Math.sin(a) * R, hh(i2), Math.cos(a) * R); if (i < N) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ fog: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.renderOrder = -4 + (1 - k) * .5; m.material.depthWrite = false; this.ridge.add(m); return m; }); this.ridge.add(...skyline(zone.mode).map(g => { const m = new THREE.Mesh(g, this.ridges[0].material); m.frustumCulled = false; m.renderOrder = -3.4; return m; }));
    this.air.material.uniforms.mode.value = zone.mode;
  }
  lay(px, pz) {
    const G = 7.2, ci = Math.round(px / G), cj = Math.round(pz / G), k = ci + ',' + cj; if (k === this.cell) return; this.cell = k;
    const set = SETS[this.zone], n = {}, D = World.D; for (const q in this.props) n[q] = 0; this.solids = []; this.lits = [];
    for (let i = ci - 8; i <= ci + 8; i++) for (let j = cj - 8; j <= cj + 6; j++) {
      let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + this.def.mode * 977 | 0; const R = () => { h = Math.imul(h ^ h >>> 13, 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; R(); R();
      if (R() > set.density || Math.abs(i) + Math.abs(j) < 2) continue; let w = R() * this.total, t = set.props[0][0]; for (const [q, v] of set.props) { t = q; if ((w -= v) <= 0) break; }
      const d = PROPS[t], x = (i + R() * .72 - .36) * G, z = (j + R() * .72 - .36) * G, s = .85 + R() * .4, a = R() * 6.283; if (n[t] >= 90) continue;
      D.position.set(x, 0, z); D.rotation.set(0, a, 0); D.scale.setScalar(s); D.updateMatrix(); this.props[t].setMatrixAt(n[t]++, D.matrix);
      if (d.r) this.solids.push({ x, z, r: d.r * s }); for (const [u, v, r] of d.solids || []) this.solids.push({ x: x + (u * Math.cos(a) + v * Math.sin(a)) * s, z: z + (v * Math.cos(a) - u * Math.sin(a)) * s, r: r * s });
      if (d.lit) { const [u, y, v] = d.lit; this.lits.push({ x: x + (u * Math.cos(a) + v * Math.sin(a)) * s, y: y * s, z: z + (v * Math.cos(a) - u * Math.sin(a)) * s, c: d.col || 0xff9a3c }); }
    }
    for (const q in n) { this.props[q].count = n[q]; this.props[q].instanceMatrix.needsUpdate = true; }
  }
}
World.D = new THREE.Object3D();
