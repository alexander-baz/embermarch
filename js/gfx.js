import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
export { THREE };

function noiseTex() {
  const N = 256, out = new Uint8Array(N * N * 4), ch = [0, 1, 2, 3].map(() => new Float32Array(N * N));
  const h = (x, y, s) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const f = t => t * t * (3 - 2 * t);
  const vn = (x, y, p, s) => { const X = x / N * p, Y = y / N * p, i = Math.floor(X), j = Math.floor(Y), u = f(X - i), v = f(Y - j), a = h(i % p, j % p, s), b = h((i + 1) % p, j % p, s), c = h(i % p, (j + 1) % p, s), d = h((i + 1) % p, (j + 1) % p, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  const K = 14;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x; let a = 0, b = 0;
    for (let o = 0, p = 5, w = 1; o < 5; o++, p *= 2, w *= .5) { a += vn(x, y, p, 1 + o) * w; b += vn(x, y, p, 20 + o) * w; }
    ch[0][i] = a; ch[1][i] = b; ch[3][i] = vn(x, y, 64, 50) * .5 + vn(x, y, 128, 51) * .5;
    const X = x / N * K, Y = y / N * K, ci = Math.floor(X), cj = Math.floor(Y); let d1 = 9, d2 = 9;
    for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) { const gi = ci + u, gj = cj + v, wi = (gi + K) % K, wj = (gj + K) % K, dx = gi + h(wi, wj, 71) - X, dy = gj + h(wi, wj, 72) - Y, d = Math.hypot(dx, dy); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
    ch[2][i] = d2 - d1;
  }
  ch.forEach((c, k) => { let lo = 1e9, hi = -1e9; for (const v of c) { if (v < lo) lo = v; if (v > hi) hi = v; } for (let i = 0; i < c.length; i++) out[i * 4 + k] = (c[i] - lo) / (hi - lo) * 255; });
  const t = new THREE.DataTexture(out, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
const files = [], loader = new THREE.TextureLoader();
export const tex = (f, srgb) => { const u = new URL('../img/ground/' + f + '.webp', import.meta.url).href; let ok; const wait = new Promise(r => ok = r); files.push(wait); const t = loader.load(u, ok, undefined, () => ok(console.error('No texture ' + f))); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.userData.wait = wait; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
export const U = {
  uDetA: { value: tex('detail-a') }, uDetB: { value: tex('detail-b') },
  uTime: { value: 0 }, uNoise: { value: noiseTex() }, uRim: { value: new THREE.Color(1, .8, .6) }, uHero: { value: new THREE.Vector3() }, uHeroPx: { value: new THREE.Vector4(0, 0, 1, 20) }, uCenter: { value: new THREE.Vector2() },
  uG0: { value: new THREE.Color() }, uG1: { value: new THREE.Color() }, uG2: { value: new THREE.Color() }, uG3: { value: new THREE.Color() }, uMode: { value: 0 }, uWet: { value: 0 }, uBlast: { value: new THREE.Vector4(0, 0, 0, 0) }
};

export const details = Promise.all(files.splice(0));

const ROT = `
mat3 rX(float a){float s=sin(a),c=cos(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
mat3 rY(float a){float s=sin(a),c=cos(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 rZ(float a){float s=sin(a),c=cos(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}`;
const LIMB = `
attribute vec4 aLimb; attribute vec4 aLimb2; attribute vec4 iAnim; uniform float uTime; ${ROT}
float bendA(){float t=aLimb.w,p=iAnim.x,m=iAnim.y,k=iAnim.z,w=aLimb2.w;
 if(t<.5||t>4.5)return 0.; if(t<1.5)return(pow(max(0.,sin(p-.9)),1.4)*1.35*m+max(0.,-k)*.5)*w; if(t<2.5)return(pow(max(0.,-sin(p-.9)),1.4)*1.35*m+max(0.,-k)*.5)*w;
 if(t<3.5)return(k*.55-m*.2)*w; return(k*.2-m*.2)*w;}
float stride(float p){return sin(p)*.6+sin(p*2.+.5)*.1;}
mat3 limbM(){float t=aLimb.w,p=iAnim.x,m=iAnim.y,k=iAnim.z,w=aLimb2.z;
 if(t<.5)return mat3(1.); if(t<1.5)return rX((stride(p)-.08)*m*w); if(t<2.5)return rX((stride(p+3.14159)-.08)*m*w);
 if(t<3.5)return rX((-sin(p)*.36*m-k*1.7)*w); if(t<4.5)return rX((sin(p)*.36*m-k*.6)*w);
 if(t<5.5)return rZ((sin(p*1.7)*.75+.1)*w); if(t<6.5)return rZ((-sin(p*1.7)*.75-.1)*w);
 if(t<7.5)return rY(sin(uTime*1.3+p*.2)*.14*(1.-m)*w)*rX((sin(p*2.+.8)*.09*m+k*.42+sin(uTime*2.1)*.03)*w); if(t<8.5)return rY(sin(p*.5)*.5*w);
 if(t<9.5)return rY((sin(p-1.)*.16*m+sin(uTime*2.7)*.2*(1.-m*.6))*w)*rX((.12+.26*m+sin(p*2.-1.2)*.08)*w);
 float s=aLimb.x>0.?1.:-1.,q=t<10.5?p:p+3.14159;return rZ(s*(max(0.,cos(q))*.26*m+max(0.,-k)*.18+sin(uTime*2.+aLimb.z*9.)*.015)*w)*rY(-s*(sin(q)*.34*m+max(0.,k)*.3)*w);}
vec3 limbP(vec3 v){float b=bendA(),t=aLimb.w,p=iAnim.x,m=iAnim.y,k=iAnim.z;if(b!=0.){vec3 o=vec3(0.,aLimb2.xy);v=rX(b)*(v-o)+o;}
 if(t>4.5&&t<6.5){vec3 d=v-aLimb.xyz;float a=(sin(p*1.7-length(d.xy)*1.1)*.75+.1)*aLimb2.z;v=rZ(t<5.5?a:-a)*d+aLimb.xyz;}else v=limbM()*(v-aLimb.xyz)+aLimb.xyz;
 float z=v.z*1.5;v.x+=sin(p+z)*.045*min(m,1.);v.y+=(sin(p*2.+z)*.035*min(m,1.)+sin(uTime*2.3+z)*.012)*smoothstep(.1,.7,v.y);return v;}
vec3 limbN(vec3 n){return limbM()*(rX(bendA())*n);}`;

const SURF = `
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y*17.13);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
uniform float uEt;
float etch(vec2 p){float w=fwidth(p.x)+fwidth(p.y)+.02;
 if(uEt>3.5){vec2 c=floor(p),q=fract(p)-.5;float m=max(abs(q.x),abs(q.y)),s=mod(c.x+c.y,2.)*2.-1.,e=smoothstep(.05+w,.015,abs(m-.4))*(1.-step(.0,q.x*s)*step(.3,abs(q.x))*step(abs(q.y),.12)),i=smoothstep(.045+w,.015,abs(m-.23))*(1.-step(.0,-q.x*s)*step(.12,abs(q.x))*step(abs(q.y),.1));return max(max(e,i),smoothstep(.1+w,.06,abs(q.x)+abs(q.y)));}
 if(uEt>2.5){float z=abs(fract(p.x)-.5),y=p.y+z*.95,k=mod(floor(y),2.),b=abs(fract(y)-.5);float l=smoothstep(.09+w,.05,abs(b-.3)),t=smoothstep(.0,.06+w,.2-abs(fract(p.x*2.)-.5)*.55-abs(fract(y)-.5));return max(l*(1.-k*.35),t*k);}
 if(uEt>1.5){vec2 q=abs(fract(p)-.5),r=abs(fract(p+.5)-.5);float s=sqrt(q.x)+sqrt(q.y),t=sqrt(r.x)+sqrt(r.y);return max(max(smoothstep(.05+w,.015,abs(s-.68)),smoothstep(.36+w,.3,s)),smoothstep(.045+w,.012,abs(t-.5))*.8);}
 if(uEt>.5){vec2 c=floor(p),q=fract(p)-.5;if(mod(c.x+c.y,2.)>.5)q.x=-q.x;vec2 d=vec2(q.x+q.y,q.y-q.x)*.7071;float v=length(vec2(d.x,abs(d.y)+.34))-.56,o=smoothstep(.045+w,.012,abs(v)),n=smoothstep(.035+w,.01,abs(d.y))*step(v,0.),e=smoothstep(.03+w,.008,abs(fract((abs(d.y)*1.1-d.x)*6.)-.5)*.17)*step(v,-.03)*.55;return max(max(o,n),e);}
 vec2 c=floor(p),q=fract(p)-.5;q.x*=mod(c.x+c.y,2.)*2.-1.;float r=length(q),a=atan(q.y,q.x)/6.2832,f=fwidth(p.x)+fwidth(p.y)+.02;float sp=abs(fract(a*2.+log(r+.03)*.95)-.5)*r*1.7;float l=smoothstep(.05+f,.02,sp)*smoothstep(.45,.4,r)*smoothstep(.03,.07,r);float d=abs(abs(q.x)+abs(q.y)-.5);return max(l,smoothstep(.035+f,.01,d)*.9);}
vec4 tg(vec2 u,vec2 a,vec2 b,vec2 m){return textureGrad(uNoise,u*m,a*m,b*m);}
uniform sampler2D uDetA,uDetB;vec3 da(vec2 u,vec2 a,vec2 b,float m){return textureGrad(uDetA,u*m,a*m,b*m).rgb;}vec3 db(vec2 u,vec2 a,vec2 b,float m){return textureGrad(uDetB,u*m,a*m,b*m).rgb;}
uniform float uTs;vec4 surf(float k,vec3 o,vec3 n){o*=uTs;
 vec3 an=abs(n),dx=dFdx(o),dy=dFdy(o);vec2 u,a,b;
 if(an.x>an.y&&an.x>an.z){u=o.zy;a=dx.zy;b=dy.zy;}else if(an.y>an.z){u=o.xz;a=dx.xz;b=dy.xz;}else{u=o.xy;a=dx.xy;b=dy.xy;}
 float h=.5,t=1.,r=0.,s=0.;float mx=max(an.x,max(an.y,an.z)),mn=min(an.x,min(an.y,an.z)),sw=smoothstep(.0,.12,mx-(an.x+an.y+an.z-mx-mn));
 if(k<.5){float q=tg(u,a,b,vec2(.7)).r;h=q;t=.88+.24*q;s=.012;}
 else if(k<1.5){vec2 v=an.x>an.y&&an.x>an.z?mat2(.9,-.42,.42,.9)*u:u;float fp=length(a)+length(b),c=vn(v*vec2(13.,4.)),e=vn(v*vec2(5.,2.5)+9.);v.x+=(c-.5)*.07;float q=mix(.5,vn(v*vec2(58.,11.)),clamp(1.5-fp*34.,0.,1.)),w=mix(.5,vn(v*vec2(135.,13.)+3.),clamp(1.4-fp*75.,0.,1.));h=q*.25+w*.05+c*.6;t=.36+q*.44+w*.4+c*.36+(e-.5)*.4;r=.1-.16*q;s=.018;}
 else if(k<2.5){float q=da(u,a,b,.9).g,w=tg(u,a,b,vec2(.7)).r;h=q*.6+w*.4;t=(.76+.36*q)*(.7+.54*w);r=-.08-.14*(w-.5);s=.012;}
 else if(k<3.5){float q=tg(u,a,b,vec2(.42,.1)).a,w=tg(u,a,b,vec2(1.4)).g;h=q;t=(.62+.5*smoothstep(.2,.62,q))*(.74+.5*w);r=-.1;s=.028;}
 else if(k<4.5){vec2 p=u*vec2(7.,6.);float o=floor(p.y),y=fract(p.y),d=length(vec2(fract(p.x+.5*mod(o,2.))-.5,1.-y)*vec2(1.05,1.));if(d>.68)d=length(vec2(fract(p.x+.5*mod(o+1.,2.))-.5,y)*vec2(1.05,1.));float fw=clamp(1.-(length(a)+length(b))*5.,0.,1.),w=tg(u,a,b,vec2(.7)).r;float e=smoothstep(.6,.68,d);h=mix(.5,d*(1.-e),fw);t=mix(1.,(.62+.72*d)*(1.-.5*e),fw)*(.72+.5*w);r=-.2;s=.045;}
 else if(k<5.5){float q=tg(u,a,b,vec2(.7)).b,w=tg(u,a,b,vec2(.5,2.2)).r;h=smoothstep(0.,.5,q)*.4+w*.6;t=.62+.55*w+.18*smoothstep(.25,.0,q);r=-.36;s=.026;}
 else if(k<6.5){float q=da(u,a,b,2.2).b,w=tg(u,a,b,vec2(.45,.2)).r;h=q;t=(.9+.16*q)*(.82+.32*w);r=.16;s=.005;}
 else if(k<7.5){float q=da(u,a,b,.34).r,w=tg(u,a,b,vec2(.21)).g,z=da(u,a,b,1.3).r;h=q*.7+z*.3;t=(.4+.95*q)*(.72+.5*w)*(.8+.4*z);r=.12;s=.09;}
 else if(k<8.5){float q=db(u,a,b,.55).r,w=tg(u,a,b,vec2(.5)).r;h=w*.7+q*.3;t=(.84+.16*q)*(.8+.34*w);r=.18-.2*w-.08*q;s=.0014;}
 else if(k>15.5){float q=vn(u*vec2(26.,30.)),w=tg(u,a,b,vec2(.7)).r;h=q*.7+w*.3;t=(.74+.4*w)*(.84+.3*q);r=-.18;s=.012;}
 else if(k>13.5){float oy=o.y/uTs,an=atan(o.x,o.z+.06),fd=1.-smoothstep(.45,1.05,oy),fw=textureLod(uNoise,vec2(an*.16,oy*.12),3.).a,fs=sin(an*13.+fw*4.5+sin(an*3.)*1.3);fs=fs*.5+.5;fs=pow(fs,.8);float q=da(u,a,b,2.2).b,w=tg(u,a,b,vec2(.3,.14)).r,l=k>14.5?etch(u*1.9)*clamp(1.15-(length(a)+length(b))*22.,0.,1.):0.;h=q*.2+fs*fd*2.6+l*.5;t=(.88+.2*q)*(.84+.28*w)*(1.+.75*l)*mix(1.,.6+.56*fs,fd);r=.1-.2*l;s=.013;}
 else if(k>12.5){float q=da(u,a,b,.9).g,w=tg(u,a,b,vec2(.7)).r,l=etch(u*2.3)*clamp(1.15-(length(a)+length(b))*22.,0.,1.);h=(q*.6+w*.4)*.4+.6-l*.6;t=(.76+.36*q)*(.7+.54*w)*(1.-.5*l);r=-.08-.14*(w-.5);s=.016;}
 else if(k>11.5){float q=da(u,a,b,.8).b,w=tg(u,a,b,vec2(.45,.2)).r,l=etch(u*1.9)*clamp(1.15-(length(a)+length(b))*22.,0.,1.);h=q*.4+l*.6;t=(.74+.42*q)*(.72+.5*w)*(1.+.75*l);r=.12-.22*l;s=.014;}
 else if(k>10.5){float q=db(u,a,b,.55).r,w=tg(u,a,b,vec2(.5)).r,l=etch(u*2.6)*clamp(1.15-(length(a)+length(b))*22.,0.,1.);h=(w*.7+q*.3)*.3+.7-l*.7;t=(.84+.16*q)*(.8+.34*w)*(1.-.62*l);r=.14-.2*w-.08*q+.2*l;s=.012;}
 else if(k>9.5){h=.5;t=.95+.1*tg(u,a,b,vec2(.7)).r;r=.12;}
 else{float q=db(u,a,b,.5).g,w=tg(u,a,b,vec2(1.8,.35)).r;h=q;t=(.64+.52*q)*(.8+.35*w);r=.1;s=.03;}
 float far=clamp((length(a)+length(b))*14.-.35,0.,1.);return vec4(h,mix(t,1.,far*.35),r,s*(1.-far)*sw);}`;

export function charMat(inst, { rig, rough = .74, fade = false, emis = 1, ts = 1 } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: 0 });
  const own = { uFx: { value: new THREE.Vector4(0, 0, 0, 0) }, uDis: { value: 0 }, uEmis: { value: emis }, uTs: { value: ts }, uEt: { value: 0 } }; m.userData.u = own;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, own, { uTime: U.uTime, uNoise: U.uNoise, uDetA: U.uDetA, uDetB: U.uDetB, uRim: U.uRim, uHeroPx: U.uHeroPx }); if (rig) { s.uniforms.uRig = { value: rig.t }; s.uniforms.uPin = { value: rig.pin }; }
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec3 aMat; varying vec3 vMat; varying vec3 vOn; varying vec4 vFx; varying float vDis; varying vec3 vObj; varying float vWy; varying float vDz;
      ${inst ? (rig ? rig.src : LIMB) + 'attribute vec4 iFx;' : 'uniform vec4 uFx; uniform float uDis;'}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      ${inst ? (rig ? 'rigSet();' : '') + 'objectNormal=limbN(objectNormal);' : ''}`)
      .replace('#include <begin_vertex>', `vec3 transformed=${inst ? 'limbP(position)' : 'position'}; vMat=aMat; vObj=position; vOn=normal;
      ${inst ? rig ? 'vFx=iFx; vDis=max(0.,iAnim.w-1.);' : 'vFx=iFx; vDis=iAnim.w;' : 'vFx=uFx; vDis=uDis;'}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wq=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      wq=instanceMatrix*wq;
      #endif
      vWy=(modelMatrix*wq).y; vDz=-mvPosition.z;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vMat; varying vec3 vOn; varying vec4 vFx; varying float vDis; varying vec3 vObj; varying float vWy; varying float vDz;
      uniform sampler2D uNoise; uniform vec3 uRim; uniform float uTime; uniform vec4 uHeroPx; uniform float uEmis; ${SURF}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      ${fade ? `if(vWy>${(+fade > 1 ? fade : 1.1).toFixed(2)}&&vDz<uHeroPx.w-1.2){float q=length((gl_FragCoord.xy-uHeroPx.xy)*vec2(1.,.8))/uHeroPx.z;float a=smoothstep(.5,.95,q)*.9+.1;if(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>a)discard;}` : ''}
      float dn=texture2D(uNoise,vObj.xy*.31+vObj.zz*.19).r*.75+texture2D(uNoise,vObj.zy*.6).a*.25;
      if(vDis>0.&&dn<vDis*1.05)discard;
      vec4 sf=surf(vMat.z,vObj,vOn); if(vMat.x<.05)diffuseColor.rgb*=sf.y;
      if(vMat.z>15.5){if(vMat.z<16.5){vec2 wv=vObj.xz*vec2(8.,17.);wv+=vec2(vn(wv*.7),vn(wv*.7+4.))*.9;vec2 wl=abs(fract(wv)-.5);float vein=smoothstep(.44,.49,max(wl.x,wl.y));diffuseColor.rgb=mix(diffuseColor.rgb*.55+vec3(.1,.12,.13),diffuseColor.rgb*.16,vein);}
      else{float ra=vn(vObj.xy*8.+vObj.z*6.),rb=vn(vObj.zy*21.+vObj.x*13.),rc=vn(vObj.xy*3.6+vObj.zz*2.9+7.),gore=smoothstep(.6,.7,ra*.72+rb*.28);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.6,.34),smoothstep(.45,.8,rc)*.7);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.05,.04),(1.-smoothstep(.0,.045,abs(vn(vObj.xy*11.+vObj.z*9.)-.5)))*.42);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.17,.022,.016),vec3(.05,.008,.01),rb),gore*.92);}}
      float lum=dot(diffuseColor.rgb,vec3(.3,.6,.1));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.76,1.)*(.3+lum*1.25),vFx.y*(.16+.42*smoothstep(1.,.05,vWy)));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(mix(mix(roughness,.3,vMat.y)+sf.z,.35,vFx.y*.25*smoothstep(1.,.05,vWy)),.08,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMat.y*.88;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if(vMat.x<.05){vec3 qx=dFdx(-vViewPosition),qy=dFdy(-vViewPosition),r1=cross(qy,normal),r2=cross(normal,qx);float dt=dot(qx,r1);float fc=smoothstep(.08,.5,abs(dot(normal,normalize(vViewPosition))));vec2 hd=clamp(vec2(dFdx(sf.x),dFdy(sf.x)),-.22,.22)*sf.w*fc;normal=normalize(abs(dt)*normal-sign(dt)*(hd.x*r1+hd.y*r2));}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float fr=1.-clamp(abs(dot(nonPerturbedNormal,normalize(vViewPosition))),0.,1.);
      totalEmissiveRadiance+=vColor.rgb*vMat.x*uEmis+uRim*pow(fr,3.2)*((diffuseColor.rgb*1.4+.05)*.7+vFx.w*1.5)*(1.-vMat.x*.2);
      totalEmissiveRadiance+=vec3(1.5,1.25,1.)*vFx.x;
      totalEmissiveRadiance+=vec3(2.2,.55,.08)*vFx.z*(.05+.8*smoothstep(.6,.92,texture2D(uNoise,vObj.xy*.5+vec2(0.,-uTime*.7)).r)*(.35+.65*fr));
      if(vDis>0.)totalEmissiveRadiance+=vec3(1.5,.55,.14)*(1.-smoothstep(0.,.07,dn-vDis*1.05));`);
  };
  m.customProgramCacheKey = () => 'char' + inst + fade + !!rig;
  return m;
}
export function xray(c = 0x6fb4f0) {
  const m = new THREE.MeshBasicMaterial({ color: c, depthWrite: false, depthFunc: THREE.GreaterDepth, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, fog: false });
  m.onBeforeCompile = s => { s.vertexShader = 'varying vec3 vXp;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvXp=mvPosition.xyz;vec4 xq=projectionMatrix*vec4(mvPosition.xy,mvPosition.z+.5,1.);gl_Position.z=xq.z/xq.w*gl_Position.w;'); s.fragmentShader = 'varying vec3 vXp;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'vec3 xn=normalize(cross(dFdx(vXp),dFdy(vXp)));float xf=pow(1.-abs(dot(xn,normalize(vXp))),1.6);outgoingLight*=.1+.75*xf;\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'xray2'; return m;
}
export function charDepth(rig) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = s => { if (rig) { s.uniforms.uRig = { value: rig.t }; s.uniforms.uPin = { value: rig.pin }; } s.uniforms.uTime = U.uTime; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + (rig ? rig.src : LIMB)).replace('#include <begin_vertex>', `${rig ? 'rigSet();' : ''}vec3 transformed=limbP(position); if(iAnim.w>${rig ? '1.35' : '.35'})transformed*=0.;`); }; m.customProgramCacheKey = () => 'depth' + !!rig;
  return m;
}

const M = new THREE.Matrix4(), FL = new THREE.Matrix4().makeScale(-1, 1, 1), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), W = new THREE.Vector3(), CA = new THREE.Color(), CB = new THREE.Color(), CC = new THREE.Color();
const SW = { 1: 2, 2: 1, 3: 4, 4: 3, 5: 6, 6: 5, 10: 11, 11: 10 };
export const P = (g, c, p = [0, 0, 0], s = 1, r = [0, 0, 0], o = {}) => ({ g, c, p, s: typeof s === 'number' ? [s, s, s] : s, r, ...o });
export const both = (...a) => a.flat().flatMap(q => [q, { ...q, mx: true }]);
const kind = k => (g, c, p, s, r, o) => P(g, c, p, s, r, { k, ...o });
export const fur = kind(1), skin = kind(2), bon = kind(3), scl = kind(4), chi = kind(5), clo = kind(6), sto = kind(7), woo = kind(9);
export const met = (g, c, p, s, r, o) => P(g, c, p, s, r, { metal: 1, ...o }), glo = (g, c, p, s, n = 3, r, o) => P(g, c, p, s, r, { glow: n, ...o });
export const on = (l, ...a) => a.flat(3).map(q => ({ ...q, l }));
export const grp = (parts, p = [0, 0, 0], r = [0, 0, 0], s = 1, l) => {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...(typeof s === 'number' ? [s, s, s] : s)));
  return parts.flat(3).map(q => { const t = m.clone(); if (q.mx) t.multiply(FL); if (q.m) t.multiply(q.m); return { ...q, m: t, mx: false, ...(l ? { l } : {}) }; });
};
let rs = 1; const rnd = () => (rs = rs * 16807 % 2147483647) / 2147483647;
export function build(parts, { ao = .5, jitter = .07, base = null, top = null } = {}) {
  const pos = [], nor = [], col = [], mat = [], limb = [], limb2 = []; rs = 4242;
  for (const q of parts.flat()) {
    const src = q.g, sm = q.sm ?? src.userData.sm, n = src.index ? src.toNonIndexed() : src.clone();
    if (!sm) n.computeVertexNormals();
    n.computeBoundingBox(); const y0 = n.boundingBox.min.y, yh = n.boundingBox.max.y - y0 || 1, ly = n.attributes.position.array.slice();
    M.compose(V.set(...q.p), Q.setFromEuler(E.set(...q.r)), W.set(...q.s)); if (q.m) M.premultiply(q.m); if (q.mx) M.premultiply(FL);
    n.applyMatrix4(M); const flip = M.determinant() < 0, a = n.attributes.position, b = n.attributes.normal, dual = Array.isArray(q.c);
    CA.set(dual ? q.c[0] : q.c); if (dual) CB.set(q.c[1]);
    const L = q.l ? [q.mx ? -q.l[1] : q.l[1], q.l[2], q.l[3], q.mx ? SW[q.l[0]] || q.l[0] : q.l[0]] : [0, 0, 0, 0];
    for (let t = 0; t < a.count; t += 3) {
      const j = 1 + (rnd() - .5) * 2 * (sm ? jitter * .3 : jitter);
      for (let k = 0; k < 3; k++) {
        const i = t + (flip ? [0, 2, 1][k] : k); pos.push(a.getX(i), a.getY(i), a.getZ(i)); nor.push(b.getX(i), b.getY(i), b.getZ(i));
        CC.copy(CA); if (dual) CC.lerp(CB, (ly[i * 3 + 1] - y0) / yh); const s = j * (.8 + .2 * b.getY(i)); col.push(CC.r * s, CC.g * s, CC.b * s);
        mat.push(q.glow || 0, q.metal || 0, q.k ?? (q.metal ? 8 : 0)); limb.push(...L); limb2.push(q.b?.[0] ?? 0, q.b?.[1] ?? 0, 1, q.b ? 1 : 0);
      }
    }
  }
  let lo = base ?? 1e9, hi = top ?? -1e9; if (base === null || top === null) for (let i = 1; i < pos.length; i += 3) { lo = Math.min(lo, pos[i]); hi = Math.max(hi, pos[i]); }
  if (ao) for (let i = 0; i < pos.length / 3; i++) { const g = mat[i * 3], t = Math.min(1, Math.max(0, (pos[i * 3 + 1] - lo) / ((hi - lo) * .75 || 1))), k = g ? 1 : 1 - ao * (1 - t) * (1 - t * .4); col[i * 3] *= k; col[i * 3 + 1] *= k; col[i * 3 + 2] *= k; }
  const out = new THREE.BufferGeometry(), at = (n, d, s) => out.setAttribute(n, new THREE.Float32BufferAttribute(d, s));
  at('position', pos, 3); at('normal', nor, 3); at('color', col, 3); at('aMat', mat, 3); at('aLimb', limb, 4); at('aLimb2', limb2, 4);
  return out;
}

const cache = {}, memo = (k, f) => cache[k] || (cache[k] = f()), smooth = g => { g.userData.sm = true; return g; };
export const box = () => memo('box', () => new THREE.BoxGeometry(1, 1, 1));
export const rbox = (r = .16) => memo('rb' + r, () => { const g = new THREE.BoxGeometry(1, 1, 1, 3, 3, 3), a = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < a.count; i++) { const v = [a.getX(i), a.getY(i), a.getZ(i)].map(q => Math.abs(q) < .3 ? Math.sign(q) * (.5 - r) : q), c = v.map(q => Math.max(-.5 + r, Math.min(.5 - r, q))), d = v.map((q, k) => q - c[k]), l = Math.hypot(...d) || 1; a.setXYZ(i, ...c.map((q, k) => q + d[k] / l * r)); n.setXYZ(i, ...d.map(q => q / l)); } return smooth(g); });
export const ball = (d = 1) => memo('ball' + d, () => { const g = new THREE.IcosahedronGeometry(.5, d); g.userData.sm = d > 0; return g; });
export const cone = (n = 6, sm = false) => memo('cone' + n + sm, () => { const g = new THREE.ConeGeometry(.5, 1, n); g.userData.sm = sm; return g; });
export const cyl = (n = 8, a = .5, b = .5, sm = true) => memo('cyl' + [n, a, b, sm], () => { const g = new THREE.CylinderGeometry(a, b, 1, n); g.userData.sm = sm; return g; });
export const torus = (r = .1, n = 14, arc = 6.2832) => memo('tor' + [r, n, arc], () => smooth(new THREE.TorusGeometry(.5, r, 6, n, arc)));
export const lathe = (pts, n = 12, sm = true) => memo('la' + pts + n + sm, () => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n); g.userData.sm = sm; return g; });
export const tube = (pts, r0, r1 = r0 * .2, rs2 = 6, ts = 8) => memo('tu' + pts + [r0, r1, rs2, ts], () => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, ts, 1, rs2), a = g.attributes.position; for (let i = 0; i <= ts; i++) { const o = c.getPointAt(i / ts), r = r0 + (r1 - r0) * i / ts; for (let j = 0; j <= rs2; j++) { const k = i * (rs2 + 1) + j; a.setXYZ(k, o.x + (a.getX(k) - o.x) * r, o.y + (a.getY(k) - o.y) * r, o.z + (a.getZ(k) - o.z) * r); } } return smooth(g); });
export const plate = (pts, d = .05, bev = 0) => memo('pl' + pts + d + bev, () => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 1 }); g.translate(0, 0, -d / 2); return g; });
export const rock = (seed = 1, amt = .3, d = 1) => memo('ro' + [seed, amt, d], () => { const g = new THREE.IcosahedronGeometry(.5, d), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = 1 + amt * (Math.sin(x * 9.1 + seed * 3.7) * Math.cos(z * 8.3 + seed) + Math.sin(y * 7.7 + seed * 1.9) * .6); a.setXYZ(i, x * k, y * k, z * k); } g.userData.sm = false; return g; });
export const leaves = (n = 90, size = .3, seed = 1, flat = .8) => memo('le' + [n, size, seed, flat], () => {
  let s = seed * 7919 % 2147483647; const R = () => (s = s * 16807 % 2147483647) / 2147483647, p = [], nn = [], v = new THREE.Vector3(), u = new THREE.Vector3(), w = new THREE.Vector3();
  for (let i = 0; i < n; i++) { const y = R() * 1.7 - .7, a = R() * 6.283, r = Math.sqrt(Math.max(0, 1 - y * y)), k = .38 + R() * .14; v.set(Math.cos(a) * r, y, Math.sin(a) * r); u.set(R() - .5, R() - .5, R() - .5).cross(v).normalize(); w.crossVectors(v, u); const c = v.clone().multiplyScalar(k), z = size * (.6 + R() * .8), q = (A, B, lift) => c.clone().addScaledVector(u, A * z).addScaledVector(w, B * z).addScaledVector(v, lift * z); const A = q(-1, 0, 0), B = q(0, -.45, .3), C = q(1, 0, 0), D = q(0, .45, .3); for (const t of [A, B, C, A, C, D]) { p.push(t.x, t.y * flat, t.z); nn.push(v.x, v.y, v.z); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); return smooth(g);
});
const stones = {};
export const stone = (seed = 1, blocky = 0, d = 4) => stones[[seed, blocky, d]] ||= (() => {
  const g = new THREE.IcosahedronGeometry(.5, d), a = g.attributes.position, v = new THREE.Vector3(); let s = seed * 7919 + 13; const R = () => (s = s * 16807 % 2147483647) / 2147483647, N = Array.from({ length: 15 }, () => { const y = R() * 2 - 1, t = R() * 6.283, r = Math.sqrt(1 - y * y); return [new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r), .33 + R() * .11]; }); if (blocky) { N.forEach(q => q[1] += .06); for (const [x, y, z] of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) for (const s of [1, -1]) N.push([new THREE.Vector3(x * s + (R() - .5) * .3, y * s + (R() - .5) * .3, z * s + (R() - .5) * .3).normalize(), .3 + R() * .05]); }
  for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); for (const [n, k] of N) { const q = v.dot(n) - k; if (q > 0) v.addScaledVector(n, -q * .92); } const j = 1 + .03 * (Math.sin(v.x * 23 + seed) * Math.cos(v.z * 19) + Math.sin(v.y * 27 + seed * 2)); a.setXYZ(i, v.x * j * 1.12, v.y * j * 1.12, v.z * j * 1.12); } g.userData.sm = d > 2; return g; })();
