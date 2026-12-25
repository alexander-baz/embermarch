import { THREE, U } from './gfx.js';
const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const mk = (u, f) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: 'varying vec2 vUv;\n' + f, depthTest: false, depthWrite: false, toneMapped: false });
export class Post {
  constructor(r) {
    this.r = r; this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
    this.q = new THREE.Mesh(g); this.q.frustumCulled = false; this.scene.add(this.q); this.mips = [];
    const T = () => ({ value: null });
    this.down = mk({ t: T(), px: { value: new THREE.Vector2() }, first: { value: 0 } }, `uniform sampler2D t;uniform vec2 px;uniform float first;
      vec3 s(vec2 o){vec3 c=min(texture2D(t,vUv+o*px).rgb,vec3(24.));if(first>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.85,1.9,l);c/=1.+.12*l;}return c;}
      void main(){vec3 c=s(vec2(0.))*.25+(s(vec2(1.,1.))+s(vec2(-1.,1.))+s(vec2(1.,-1.))+s(vec2(-1.,-1.)))*.125+(s(vec2(2.,0.))+s(vec2(-2.,0.))+s(vec2(0.,2.))+s(vec2(0.,-2.)))*.0625;gl_FragColor=vec4(c,1.);}`);
    this.up = mk({ t: T(), px: { value: new THREE.Vector2() }, k: { value: 1 } }, `uniform sampler2D t;uniform vec2 px;uniform float k;
      void main(){vec3 c=texture2D(t,vUv).rgb*4.;c+=(texture2D(t,vUv+px*vec2(1.,0.)).rgb+texture2D(t,vUv-px*vec2(1.,0.)).rgb+texture2D(t,vUv+px*vec2(0.,1.)).rgb+texture2D(t,vUv-px*vec2(0.,1.)).rgb)*2.;
      c+=texture2D(t,vUv+px).rgb+texture2D(t,vUv-px).rgb+texture2D(t,vUv+px*vec2(1.,-1.)).rgb+texture2D(t,vUv+px*vec2(-1.,1.)).rgb;gl_FragColor=vec4(c/16.*k,1.);}`);
    this.up.blending = THREE.CustomBlending; this.up.blendSrc = THREE.OneFactor; this.up.blendDst = THREE.OneFactor; this.up.transparent = true;
    this.out = mk({ t: T(), b: T(), noise: U.uNoise, time: U.uTime, ab: { value: 0 }, vig: { value: .5 }, exp: { value: 1 }, tint: { value: new THREE.Color(1, 1, 1) }, shade: { value: new THREE.Color(0, 0, 0) }, sat: { value: 1.1 }, hurt: { value: 0 }, px: { value: new THREE.Vector2() }, grey: { value: 0 } }, `
      uniform sampler2D t,b,noise;uniform float time,ab,vig,exp,sat,hurt,grey;uniform vec3 tint,shade;uniform vec2 px;
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec2 d=vUv-.5;float r2=dot(d,d);vec2 o=d*(ab*.02+r2*.0035);
        vec3 c;c.r=texture2D(t,vUv+o).r;c.g=texture2D(t,vUv).g;c.b=texture2D(t,vUv-o).b;
        vec3 n=(texture2D(t,vUv+vec2(px.x,0.)).rgb+texture2D(t,vUv-vec2(px.x,0.)).rgb+texture2D(t,vUv+vec2(0.,px.y)).rgb+texture2D(t,vUv-vec2(0.,px.y)).rgb)*.25;
        c=max(c+clamp(c-n,-.12,.12)*.55,0.);
        c+=texture2D(b,vUv).rgb*.42;c*=exp;float mx=max(c.r,max(c.g,c.b));c/=1.+max(0.,mx-.9)*.3;
        c=aces(c*.82);
        float l=dot(c,vec3(.2126,.7152,.0722));
        c+=shade*(1.-smoothstep(0.,.45,l));c*=mix(vec3(1.),tint,smoothstep(.1,.8,l));
        c=mix(vec3(l),c,sat*(1.-grey));
        c*=1.-vig*smoothstep(.12,.62,r2*1.25);
        c=mix(c,vec3(.62,.05,.02),hurt*smoothstep(.08,.5,r2)*.75);
        c=mix(12.92*c,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));
        c+=(fract(sin(dot(gl_FragCoord.xy+fract(time)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.022;
        gl_FragColor=vec4(c,1.);}`);
  }
  size(w, h, samples) {
    this.rt?.dispose(); this.mips.forEach(m => m.dispose()); this.mips = [];
    this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    for (let i = 0; i < 6; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); this.mips.push(new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter })); }
  }
  pass(m, to) { this.q.material = m; this.r.setRenderTarget(to); this.r.render(this.scene, this.cam); }
  render(scene, cam) {
    const r = this.r; r.autoClear = true; r.setRenderTarget(this.rt); r.render(scene, cam); r.autoClear = false; let src = this.rt;
    this.mips.forEach((m, i) => { const u = this.down.uniforms; u.t.value = src.texture; u.px.value.set(1 / src.width, 1 / src.height); u.first.value = i ? 0 : 1; this.pass(this.down, m); src = m; });
    for (let i = this.mips.length - 1; i > 0; i--) { const u = this.up.uniforms, m = this.mips[i]; u.t.value = m.texture; u.px.value.set(1 / m.width, 1 / m.height); u.k.value = .85; this.pass(this.up, this.mips[i - 1]); }
    const u = this.out.uniforms; u.t.value = this.rt.texture; u.b.value = this.mips[0].texture; u.px.value.set(1 / this.rt.width, 1 / this.rt.height); this.pass(this.out, null);
  }
}
