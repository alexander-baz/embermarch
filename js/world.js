import { PROPS, MARKS, SETS, propMat, propDepth, loadScenery, moss } from './scenery.js';
import { TOWNS } from './data.js';
import { THREE, U, tex, P, both, build, charMat, box, rbox, ball, cone, cyl, torus, lathe, tube, plate, leaves, stone, sto, woo } from './gfx.js';
const HP = Math.PI / 2;

const COMMON = `
uniform sampler2D uNoise;uniform float uTime,uMode,uWet;uniform vec3 uG0,uG1,uG2,uG3;
float pathM(vec2 p){float a=textureLod(uNoise,p*.0045+.13,1.).g;float w=textureLod(uNoise,p*.05,2.).r*.05;return 1.-smoothstep(.012,.105,abs(a-.5)+w-.02);}
float paveM(vec2 p){float a=pathM(p);if(uMode<.5)return a;float q=textureLod(uNoise,p*.0165+.21,0.).r;return max(a*(uMode<1.5?.0:1.),uMode<1.5?smoothstep(.44,.64,q):uMode<2.5?smoothstep(.36,.56,q):smoothstep(.52,.68,q));}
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
      float pv=paveM(gp),eb=smoothstep(.04,.3,pv)*(1.-smoothstep(.6,1.,pv)),nb=texture2D(uNoise,gp*.31).r-.5;float kB=smoothstep(-.16,.16,(max(dirtM(gp),eb*.92)-.5)*.9+(gH.g-gH.r)*.45),kC=smoothstep(-.09,.09,(pv-.5)*1.7+(gH.b-mix(gH.r,gH.g,kB)*.8-.1)*1.25+nb*.7);float gh=mix(mix(gH.r,gH.g,kB),gH.b,kC);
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

function ridgeMat(k) { const u = { color: { value: new THREE.Color() }, fogC: { value: new THREE.Color() }, uNoise: U.uNoise, h: { value: k ? 17 : 9 } }, m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: u, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 color,fogC;uniform float h;uniform sampler2D uNoise;void main(){float a=atan(p.x,p.z)*9.;float n=texture2D(uNoise,vec2(a*.11,p.y*.035)).r,q=texture2D(uNoise,vec2(a*.4,p.y*.11)).g;gl_FragColor=vec4(mix(fogC,color*(.72+.42*n+.2*q),smoothstep(-.5,h,p.y)*.9),1.);}' }); m.color = u.color.value; return m; }
function skyline(mode) {
  const B = (w, h, d, x, y, z, r = 0, t = 1) => { const g = new THREE.CylinderGeometry(w * t, w, h, d); g.rotateY(r); g.translate(x, y + h / 2, z); return g; }, Z = -66;
  if (mode === 2) return [B(6.6, 6, 8, -11, -1, Z, .2, .86), B(5, 10, 8, -11, 5, Z, .2, .84), B(4.6, 1.4, 8, -11, 15, Z, .2, 1.08), B(3.7, 8, 8, -11, 16.4, Z, .2, .84), B(3.5, 1.2, 8, -11, 24.4, Z, .2, 1.1), B(2.4, 5, 8, -11, 25.6, Z, .2, .5), B(.5, 5, 4, -11, 30.4, Z, 0, .05), ...[-6.4, 6.4].flatMap(x => [B(1.3, 12, 6, -11 + x, -1, Z + 2, 0, .8), B(1.5, 3.4, 6, -11 + x, 11, Z + 2, 0, .02)])];
  if (mode === 3) return [[-26, 20, 6, .7], [-17, 27, 4.6, .55], [-10, 17, 3.4, .72], [3, 13, 5, .8], [13, 22, 4.4, .6], [23, 16, 6, .78]].flatMap(([x, h, w, t], i) => [B(w, h, 7, x, -1, Z, i * 1.3, t), B(w * t * 1.12, h * .16, 6, x + .3, h - 1.6, Z, i, .86), B(w * .5, h * .55, 5, x + w * .95, -1, Z + 2, i * 2, .5)]);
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
  land(z) { if (this.soil === z.id) return; this.soil = z.id; const l = lands[z.id] ||= Object.fromEntries([['tA', 'a'], ['tB', 'b'], ['tC', 'c'], ['tH', 'h']].map(([k, f]) => [k, tex(z.id + '-' + f, f !== 'h')])); LAND.uReady.value = 0; for (const k in l) LAND[k].value = l[k]; z.tint.forEach((t, i) => LAND.uTint.value[i].set(...t)); this.ready = Promise.all([loadScenery(), ...Object.values(l).map(t => t.userData.wait)]).then(() => { if (this.soil === z.id) LAND.uReady.value = 1; }); }
  set(zone, q) {
    if (this.zone === zone.id && this.q === q) return; this.zone = zone.id; this.q = q; this.def = zone; this.cell = null; this.land(zone);
    this.group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); this.group.clear(); this.props = {};
    ['uG0', 'uG1', 'uG2', 'uG3'].forEach((k, i) => U[k].value.set(zone.ground[i])); U.uMode.value = zone.mode; U.uWet.value = zone.mode === 2 ? 1 : zone.mode === 0 ? .55 : 0;
    const K = [.28, .6, 1][q], S = 60, add = (...a) => { const m = scatter(...a); m.renderOrder = 3; this.group.add(m); return m; }, M = zone.mode;
    if (M === 0) { add(tuft(12, .56, .017, ['#b4c060', '#93a848', '#c8c080']), 15000 * K | 0, S, { min: .2, wind: .42 }); add(tuft(12, .9, .016, ['#cdc27a', '#aa9a58']), 2600 * K | 0, S, { min: .56, wind: .6, cluster: .06 }); add(flower(['#d85a86', '#ffc2d4']), 1500 * K | 0, S, { min: .5, wind: .3, tint: 0, cluster: .05 }); add(flower(['#6a6ad8', '#d5d2ff']), 1000 * K | 0, S, { min: .6, wind: .3, tint: 0, cluster: .043 }); }
    if (M === 1) { add(tuft(12, .5, .015, ['#e0b070', '#c98d50']), 5200 * K | 0, S, { min: .52, wind: .5, cluster: .07 }); add(tuft(9, .32, .017, ['#8d9a4c', '#c9a85c']), 3000 * K | 0, S, { min: .55, wind: .4, tint: 0 }); }
    if (M === 2) { add(tuft(11, .46, .018, ['#8aa870', '#5f8a60']), 12000 * K | 0, S, { min: .3, wind: .3, path: .4 }); add(tuft(11, 1.15, .02, ['#7fc49a', '#b9d89a']), 1200 * K | 0, S, { min: .62, wind: .5, cluster: .05 }); add(flower(['#3fb0c4', '#d8fbff']), 900 * K | 0, S, { min: .52, wind: .3, tint: 0, cluster: .05 }); }
    if (M === 3) { add(tuft(10, .42, .015, ['#d8a860', '#b8804a']), 4200 * K | 0, S, { min: .55, wind: .5, cluster: .07 }); add(tuft(8, .7, .014, ['#c89858', '#8a5a38']), 900 * K | 0, S, { min: .62, wind: .6, cluster: .06 }); }
    const peb = build([sto(stone(3, 0, 2), M === 1 ? ['#6e624a', '#b8a882'] : M === 3 ? ['#6a4434', '#b8866a'] : M === 2 ? ['#52666a', '#a3b5ab'] : ['#5a5f55', '#a2a695'], [0, .06, 0], [.34, .22, .28]), sto(stone(4, 0, 1), M === 1 ? '#94866a' : M === 3 ? '#9a6a50' : '#7f867b', [.26, .04, .1], [.18, .12, .16])], { ao: 0 }); add(peb, (M % 2 ? 2600 : 900) * K | 0, S, { min: .3, wind: 0, tint: 0, path: -.4, scale: [.25, M % 2 ? 1.15 : 1] });
    const set = SETS[zone.id]; this.mat = propMat(); this.dep = propDepth(); this.total = set.props.reduce((a, b) => a + b[1], 0); this.markSum = set.marks.reduce((a, b) => a + b[1], 0); moss(set.moss[0], set.moss[1], set.wet); this.cap = {};
    for (const [src, l, n] of [[PROPS, set.props, 70], [MARKS, set.marks, 9]]) for (const [k] of l) { const m = new THREE.InstancedMesh(src[k].g(), this.mat, n); this.cap[k] = n; m.customDepthMaterial = this.dep; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; this.group.add(m); this.props[k] = m; }
    this.ridge.traverse(o => o.isMesh && (o.geometry.dispose(), o.material.dispose())); this.ridge.clear(); this.ridges = [[70, 9, .12], [98, 19, .3]].map(([R, H, seed], k) => {
      const p = [], ix = [], N = 220, hh = i => { const t = i / N * 40; let h = (.35 + .3 * Math.sin(t * 1.1 + seed * 9) + .2 * Math.sin(t * 2.7 + seed * 31) + .12 * Math.sin(t * 6.3)) * H; const c = Math.floor(i / 5) * 7919 % 23; if (k === 0 && zone.mode === 2 && c < 9) h = H * (.5 + c * .07) + (i % 2) * .7; if (zone.mode === 1) h *= .75; if (zone.mode === 3) h = H * (.55 + .28 * Math.sin(Math.floor(i / 7) * 2.3 + seed * 20) + .12 * Math.sin(i * 1.9) * (i % 7 > 4 ? 1 : .2)) * 1.25; return Math.max(.4, h); };
      for (let i = 0; i <= N; i++) { const a = i / N * 6.2832, i2 = i % N; p.push(Math.sin(a) * R, -2, Math.cos(a) * R, Math.sin(a) * R, hh(i2), Math.cos(a) * R); if (i < N) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, ridgeMat(k)); m.frustumCulled = false; m.renderOrder = -4 + (1 - k) * .5; m.material.depthWrite = false; this.ridge.add(m); return m; }); this.ridge.add(...skyline(zone.mode).map(g => { const m = new THREE.Mesh(g, this.ridges[0].material); m.frustumCulled = false; m.renderOrder = -3.4; return m; }));
    this.air.material.uniforms.mode.value = zone.mode === 3 ? 1 : zone.mode;
  }
  lay(px, pz) {
    const G = 7.2, L = 44, ci = Math.round(px / G), cj = Math.round(pz / G), k = ci + ',' + cj; if (k === this.cell) return; this.cell = k;
    const set = SETS[this.zone], n = {}, D = World.D, near = []; for (const q in this.props) n[q] = 0; this.solids = []; this.lits = []; let h; const R = () => { h = Math.imul(h ^ h >>> 13, 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }, seed = (i, j, e) => { h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + this.def.mode * 977 + e | 0; R(); R(); };
    const put = (d, t, x, z, s, a) => {
      if (n[t] >= this.cap[t]) return; const c = Math.cos(a), e = Math.sin(a); D.position.set(x, 0, z); D.rotation.set(0, a, 0); D.scale.setScalar(s); D.updateMatrix(); this.props[t].setMatrixAt(n[t]++, D.matrix);
      if (d.r) this.solids.push({ x, z, r: d.r * s }); for (const [u, v, r] of d.solids || []) this.solids.push({ x: x + (u * c + v * e) * s, z: z + (v * c - u * e) * s, r: r * s });
      for (const [u, y, v, col, f] of d.lits || []) this.lits.push({ x: x + (u * c + v * e) * s, y: y * s, z: z + (v * c - u * e) * s, c: col, f });
    };
    const pick = (l, sum) => { let w = R() * sum, t = l[0][0]; for (const [q, v] of l) { t = q; if ((w -= v) <= 0) break; } return t; }, mi = Math.round(px / L), mj = Math.round(pz / L);
    if (Math.abs(px) < 62 && Math.abs(pz) < 62) { near.push([0, 0, 13]); for (const [t, x, z, a] of TOWNS[this.zone].props) { const m = MARKS[t] || PROPS[t]; if (this.props[t]) { near.push([x, z, m.R || 1.6]); put(m, t, x, z, 1, a); } } }
    for (let i = mi - 2; i <= mi + 2; i++) for (let j = mj - 2; j <= mj + 1; j++) { seed(i, j, 31337); let t = pick(set.marks, this.markSum), x = i * L + (R() - .5) * 18, z = j * L + (R() - .5) * 18, a = (R() - .5) * 1.5; if (!i && !j) { t = set.first; x = -9.5; z = -11; a = .42; } else if (R() > .86) continue; const m = MARKS[t]; near.push([x, z, m.R]); put(m, t, x, z, 1, a); }
    for (let i = ci - 7; i <= ci + 7; i++) for (let j = cj - 8; j <= cj + 6; j++) {
      seed(i, j, 0); if (R() > set.density || Math.abs(i) + Math.abs(j) < 2) continue; const t = pick(set.props, this.total), x = (i + R() * .72 - .36) * G, z = (j + R() * .72 - .36) * G, s = .85 + R() * .4, a = R() * 6.283, d = PROPS[t], w = d.r || (d.solids ? 2.2 : .8); if (near.some(q => (q[0] - x) ** 2 + (q[1] - z) ** 2 < (q[2] + w) ** 2)) continue; put(d, t, x, z, s, a);
    }
    for (const q in n) { this.props[q].count = n[q]; this.props[q].instanceMatrix.needsUpdate = true; }
  }
}
World.D = new THREE.Object3D();
