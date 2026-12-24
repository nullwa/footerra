// The towns: sculpted meshes with light baked in Blender (tools/world), drawn with the same cel light and ink line as the kids.
import * as THREE from 'three';
import { mood, noise } from './toon.js';
import { world, INK } from './look.js';
import { paint, TERR } from './park.js';
import { town } from './kit.js';
const T = { f4: Float32Array, i1: Int8Array, u1: Uint8Array, u4: Uint32Array, u2: Uint16Array, i2: Int16Array }, cache = {};
async function load(id) { return cache[id] ||= fetch(`./towns/${id}.glb`).then(r => { if (!r.ok) throw new Error('town ' + id); return r.arrayBuffer(); }).then(async b => { const d = new DataView(b), n = d.getUint32(12, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 20, n))).extras, a = {}; const raw = await new Response(new Blob([new Uint8Array(b, 28 + n, J.gz)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); for (const [k, [at, len, ty]] of Object.entries(J.table)) a[k] = new T[ty](raw, at, len); { const v = new Float32Array(a.V.length); for (let i = 0; i < v.length; i++) v[i] = J.v0[i % 3] + a.V[i] * J.vs; a.V = v; const u = new Float32Array(a.U.length); for (let i = 0; i < u.length; i++) u[i] = a.U[i] / 256; a.U = u; } return { ...J, a }; }).catch(e => { delete cache[id]; throw e; }); }
const hazeF = `uniform vec3 uHaze; vec3 haze(vec3 c,float z){ return mix(c,uHaze,smoothstep(40.,190.,z)*.62); }`;
const haze = `uniform float uNight,uTime; ${hazeF}`;
const brush = `float brush(vec3 p){ vec3 q=vec3(p.x*1.6+p.y*.8,p.y*.7-p.x*.5,p.z*1.6)*2.4; return vn(q)*.62+vn(q*2.7)*.38-.5; }
vec3 field(vec2 p,vec3 v,float n){ return mix(turf(p),v,smoothstep(-15.5,-24.,p.y+n*5.)); }
float dapple(vec2 p){ return mix(sunny(p),1.,smoothstep(-12.,-19.,p.y)); }`;
const solidV = `#include <common>
#include <shadowmap_pars_vertex>
attribute vec4 aC,aA,aB; attribute vec2 aU; varying vec3 vC,vN,vW,vA,vB; varying vec4 vD; varying float vZ,vO; uniform float uTime;
void main(){ vC=aC.rgb*aC.rgb; float k=floor(aC.a*255./8.+.5); vD=vec4(k,aU,aB.a); vA=max(aA.rgb*aA.rgb*1.3,vec3(.13,.13,.15)); vO=aA.a*aA.a; vB=aB.rgb*aB.rgb*1.5; vec3 transformed=position; if(k==17.){ float a=uTime*3.1+position.x*2.3+position.z; transformed.z+=sin(a)*.10*aU.y; transformed.x+=(sin(a*.7+1.)*.05+.05)*aU.y; transformed.y+=sin(uTime*.9+position.x*.15)*.06; if(position.y>9.){ transformed.x+=sin(uTime*.6+position.z)*1.2+sin(uTime*2.+position.y)*.18; transformed.y+=cos(uTime*.8+position.z)*.5; } }
 if(k==10.){ transformed.y+=sin(uTime*1.3+position.x*2.)*.05*aU.y; transformed.x+=sin(uTime*.9+position.z)*.05*aU.y; }
 vN=normalize(mat3(modelMatrix)*normal); vec3 transformedNormal=normalMatrix*normal; vec4 worldPosition=modelMatrix*vec4(transformed,1.); vW=worldPosition.xyz; vec4 mv=viewMatrix*worldPosition; vZ=-mv.z;
#include <shadowmap_vertex>
gl_Position=projectionMatrix*mv; }`;
const solidF = `#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
varying vec3 vC,vN,vW,vA,vB; varying vec4 vD; varying float vZ,vO; uniform vec3 uSunDir; ${paint}
${hazeF}
${brush}
float bar(float x,float w){ return 1.-smoothstep(w*.5,w*.5+fwidth(x),abs(fract(x)-.5)); }
void main(){ vec3 N=normalize((gl_FrontFacing?vN:-vN)+vec3(1e-4,2e-4,1e-4)); int k=int(vD.x+.5); vec2 u=vD.yz; vec3 b=vC*mix(vec3(1.),vec3(.80,.84,.98),uNight); float n=vn(vW*vec3(2.6,1.7,2.6)+vD.w*9.)*.6+vn(vW*vec3(9.,5.,9.))*.4-.5, big=vn(vW*.5+vD.w*7.)-.5; vec3 em=vec3(0.); float cut=0.;
 if(k==0) b*=1.+.05*(step(.12,big+n*.2)-.5);
 else if(k==18){ // old plaster: brushed tone, hairline cracks, and stone where it has fallen away
  b*=1.+.055*(step(.10,big+n*.2)-.5); float pf=vn(vW*.62+vD.w*31.)*.60+vn(vW*1.9+vD.w*7.)*.30+vn(vW*6.)*.10, th=mix(.665,.80,smoothstep(.2,4.5,u.y)); th+=.035; float in_=smoothstep(th,th+.012,pf), ed_=smoothstep(th-.02,th-.008,pf)*(1.-in_)*.5;
  float row=floor(u.y/.21), q=u.x/.46+.5*mod(row,2.), h=h31(vec3(row,floor(q),4.)); float j=max(smoothstep(.42,.47,abs(fract(q)-.5)),smoothstep(.36,.44,abs(fract(u.y/.21)-.5))); vec3 st=vec3(.62,.36,.19)*(.80+.40*h); st*=1.-.45*j; b=mix(b,st,in_*smoothstep(80.,40.,vZ)); b*=1.-.42*ed_*smoothstep(70.,35.,vZ);
  float cr=abs(vn(vec3(vW.xy*1.3,vW.z*1.3+vD.w*9.)+n*.25)-.5); b*=1.-.16*smoothstep(.010,.004,cr)*smoothstep(.55,.62,vn(vW*.35+vD.w*3.))*smoothstep(45.,25.,vZ); }
 else if(k==1){ float row=floor(u.y/.27), q=u.x/.23, f=fract(q)-.5, h=h31(vec3(row,floor(q),vD.w*50.)); b*=.94+.10*step(.6,h); b*=mix(.66,1.,smoothstep(.46,.36,abs(f))); b*=mix(.60,1.,smoothstep(.10,.22,fract(u.y/.27+f*f*.5))); }
 else if(k==2){ float row=floor(u.y/.40), q=u.x/.82+.5*mod(row,2.)+h31(vec3(row,3.,1.))*.3, h=h31(vec3(row,floor(q),4.)); b*=.97+.06*step(.72,h); float j=max(smoothstep(.455,.5,abs(fract(q)-.5)),smoothstep(.43,.5,abs(fract(u.y/.40)-.5))); b*=1.-.38*j*smoothstep(.05,.13,big+n*.15); }
 else if(k==3){ vec2 g=vW.xz*vec2(1.9,1.7); g.x+=.5*mod(floor(g.y),2.); vec2 id=floor(g),f=fract(g)-.5; float h=h31(vec3(id,2.)); float s=length(max(abs(f)-.28,0.)); b*=.96+.08*step(.6,h); b*=1.-.30*smoothstep(.10,.20,s+n*.04); }
 else if(k==4){ vec2 p=fract(u*vec2(1.,1.)); float fr=max(bar(u.x*2.,.10),bar(u.y*3.,.10)); float sh=step(.55,fract(u.y*3.+.1))*step(.3,h31(vec3(floor(u.x*7.),floor(u.y*3.),vD.w*9.))); vec3 room=mix(vec3(.085,.045,.030),vec3(.40,.19,.07),smoothstep(.25,.85,vn(vec3(u*2.6,vD.w*20.)))); room=mix(room,vec3(.42,.20,.07),sh*.45); float gl=smoothstep(.50,.56,fract(u.x*.55+u.y*.4+vD.w))*smoothstep(.74,.68,fract(u.x*.55+u.y*.4+vD.w)); room+=vec3(.10,.15,.20)*gl; b=mix(room,vec3(.16,.09,.05),fr); em=(mix(vec3(1.,.42,.08),vec3(1.,.72,.25),smoothstep(.2,.8,vn(vec3(u*2.6,vD.w*20.))))*mix(1.,.55,sh))*(1.-fr)*step(.16,fract(vD.w*17.3)); }
 else if(k==6){ vec2 g=vec2(u.x+u.y,u.x-u.y)*5.5; float h=max(step(.31,abs(fract(g.x)-.5)),step(.31,abs(fract(g.y)-.5))); b=mix(vC*.22,b,h); em=vec3(1.,.62,.2)*(1.-h)*step(.3,fract(vD.w*11.)); }
 else if(k==7){ b*=.96+.08*vn(vec3(u.x*30.,u.y*4.,1.)); b*=1.-.55*step(abs(u.x-.5),.012); b*=1.-.28*step(.9,abs(fract(u.x*5.)*2.-1.)); }
 else if(k==9){ b*=mix(.72,1.05,smoothstep(.42,.47,vn(vec3(vW.x*9.,vW.y*1.8,vW.z*9.)))); }
 else if(k==10){ if(vW.y<1.5) b=mix(turf(vW.xz),mix(bA,bB,.62),gP.w)*mix(.93,1.13,smoothstep(.1,.35,u.y)); else b*=.92+.25*step(.45,u.y); }
 else if(k==11||k==15){ b=field(vW.xz,vC*1.08*(1.-.10*step(.56,vn(vec3(vW.xz*vec2(.5,1.2),4.)+n*.3))),n); if(k==11) b*=1.-.10*step(.35,sin(u.x*42.+n*3.))*smoothstep(-19.,-26.,vW.z); }
 else if(k==14){ b=field(vW.xz,vC*mix(vec3(1.),vec3(.84,.66,.64),uNight),n); }
 vec3 c;
 if(k==8){ float z=-vW.z; float w=vn(vec3(vW.x*.30+uTime*.10,z*.9-uTime*.30,uTime*.25)); vec3 deep=mix(vec3(.018,.20,.42),vec3(.035,.055,.24),uNight), sh=mix(vec3(.06,.50,.55),vec3(.10,.12,.34),uNight); float e=smoothstep(0.,40.,z-u.x); c=mix(sh,deep,e); c=mix(c,c*1.30,step(.58,w)); c=mix(c,c*.86,step(w,.34)); float sp=vn(vec3(vW.x*.9,z*3.2,uTime*.9))*vn(vec3(vW.x*.2+3.,z*.5,uTime*.2)); c+=mix(vec3(1.,.95,.80),vec3(1.,.55,.50),uNight)*smoothstep(.535,.555,sp+.10*exp(-pow((vW.x+z*.55+8.)*.055,2.))-.03)*mix(.75,.6,uNight); if(u.y>.5){ float edge=z-u.x-.6*sin(vW.x*.35+uTime*.6)-.5*sin(vW.x*.9-uTime*.4); vec3 fo=vec3(.92,.94,.90)*mix(vec3(1.),vec3(.45,.42,.75),uNight); c=mix(c,fo,smoothstep(.60,.50,abs(edge-1.-n*.7))+smoothstep(.22,.16,abs(edge-3.1-n*1.4))*.8); if(edge<.35+n*.4) discard; } c=mix(c,uHaze,smoothstep(50.,230.,vZ)*.62); }
 else if(k==12){ c=mix(b*.80,vec3(1.9,1.20,.42),uNight); }
 else if(k==13){ float r=vn(vec3(vW.x*.10,vW.y*.13,vW.z*.1))*.7+.3*vn(vec3(vW.x*.3,vW.y*.4,3.)); float l=smoothstep(.0,.05,dot(N,normalize(vec3(-.80,.35,.5)))+(r-.5)*.5); c=mix(b*vec3(.62,.72,.98),b*vec3(1.12,1.06,.96),l); c=mix(c*mix(vec3(1.),vec3(.26,.22,.50),uNight),uHaze,u.x*smoothstep(1.4,.1,u.y+.2)); }
 else if(k==16){ float q=step(.55,vn(vW*7.)); c=haze(mix(b*vec3(.55,.62,.75)*(1.+q*.7),b*vec3(.18,.32,.85)*(1.+q*.6),uNight),vZ); }
 else { // painted light: gold where the sun lands, deep cool colour where it does not, soft bounce in between
  float m=brush(vW), nl=dot(N,uSunDir), d=nl+m*.12, s=getShadowMask(); float lit=smoothstep(.02,.16,d)*smoothstep(.30,.70,s+m*.22); bool soil=k==11||k==15||k==14||k==3; if(soil||(k==10&&vW.y<1.5)) lit*=dapple(vW.xz);
  { float cl=vn(vec3(vW.xz*vec2(.030,.045)+vec2(uTime*.045,uTime*.02),7.))*.7+vn(vec3(vW.xz*.11+vec2(uTime*.10,0.),3.))*.3; lit*=mix(1.,smoothstep(.62,.54,cl+m*.03),smoothstep(-30.,-44.,vW.z)*(1.-uNight)); }
  float tx=1.+(vn(vW*vec3(1.1,.7,1.1)+vD.w*5.)-.5)*.26+(vn(vW*vec3(5.,3.,5.))-.5)*.14; b*=mix(tx,1.,k==10?1.:0.); float ao=smoothstep(.02,.62,vO+m*.05);
  vec3 am=vA/max(dot(vA,vec3(.333)),.02); vec3 sh=b*(vA*vec3(.62,.62,.86)+vec3(.05,.045,.065))*mix(vec3(1.),am*am,.35)*mix(.62,1.08,ao); if(soil||k==10) sh=mix(sh,shadeOf(b),.75);
  vec3 su=b*vec3(1.26,1.04,.72)*mix(.80,1.05,smoothstep(.10,.75,nl))*mix(.72,1.,ao)+b*vA*vec3(.05,.06,.10); if(soil) su=b*uSun*mix(.85,1.,ao);
  vec3 nsh=b*vec3(.115,.105,.27)*mix(.45,1.15,ao), nsu=b*vec3(.21,.20,.44)*mix(.6,1.,ao); if(soil||k==10){ nsh=shadeOf(b); nsu=b*uSun; }
  vec3 day=mix(sh,su,lit), nt=mix(nsh,nsu,lit); float lm=max(vB.r,max(vB.g,vB.b)); nt+=b*vB*vec3(1.35,.80,.36)*mix(1.6,.9,smoothstep(.0,.8,lm)); c=mix(day,nt,uNight); if(k==4) c=mix(b*(1.05+.45*lit)+vec3(.02,.025,.03),b*.35,uNight); if(em.r>.01) c=mix(c,em*1.25,uNight*.97);
  if(k==17) c=b*mix(uShade*1.5,uSun,.7); c=haze(c,vZ); }
 if(!(c.r+c.g+c.b>=0.)) c=vC*.45;
 gl_FragColor=vec4(c,1.-smoothstep(38.,120.,vZ));
#include <colorspace_fragment>
}`;
const U = x => Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.lights), world, TERR, { uHaze: town.uHaze, uSun: mood.uSun, uShade: mood.uShade }, x);
let solid, line, leaf, glow, leafDepth; const px = { value: 1 };
function mats() {
  solid = new THREE.ShaderMaterial({ lights: true, side: THREE.DoubleSide, uniforms: U(), vertexShader: solidV, fragmentShader: solidF });
  line = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { ...world, uHaze: town.uHaze, uPx: px }, vertexShader: `attribute vec4 aC; varying vec3 vC; varying float vZ; uniform float uPx; ${noise}
void main(){ vC=aC.rgb*aC.rgb; vec4 mv=modelViewMatrix*vec4(position,1.); vZ=-mv.z; vec3 n=normalize(normalMatrix*normal); float w=.0022*pow(vZ,.68)*mix(1.,.62,smoothstep(40.,100.,vZ))*(.45+1.1*vn(position*5.)); w=max(w,uPx*vZ*.5); mv.xyz+=n*w; mv.z-=w*.6; gl_Position=projectionMatrix*mv; }`, fragmentShader: `varying vec3 vC; varying float vZ; ${haze}
void main(){ vec3 c=mix(vec3(${INK}),vC*vec3(.16,.13,.19),smoothstep(24.,60.,vZ)*.6); gl_FragColor=vec4(mix(c,uHaze,smoothstep(30.,140.,vZ)*.66),1.-smoothstep(38.,120.,vZ));
#include <colorspace_fragment>
}` });
  leaf = new THREE.ShaderMaterial({ lights: true, side: THREE.DoubleSide, uniforms: U({ uGrow: grow }), vertexShader: `#include <common>
#include <shadowmap_pars_vertex>
attribute vec3 aP; attribute vec4 aN,aK,aS; varying vec3 vC,vN; varying float vZ,vR,vL,vS; varying vec3 vW; uniform float uTime,uGrow;
void main(){ vC=aK.rgb*aK.rgb; vN=normalize(aN.xyz); float a=(aN.w+1.)*3.14159, sz=aK.a*uGrow; vL=aS.x; vS=aS.y; vec3 p=aP; float gu=.5+.5*sin(uTime*.55-aP.x*.16); p.x+=(sin(uTime*1.4+aP.x*1.1+aP.y)*.045+.05)*gu+sin(uTime*3.7+a*9.)*.014*gu; p.y+=sin(uTime*1.9+aP.x*1.7)*.02*gu; vec4 mv=viewMatrix*vec4(p,1.); float c=cos(a),s=sin(a); mv.xy+=mat2(c,s,-s,c)*position.xy*sz; mv.z+=position.z*sz; vZ=-mv.z; vR=fract(a*7.31+position.z*3.); vW=aP; vec3 transformed=aP; vec3 transformedNormal=normalMatrix*vN; vec4 worldPosition=vec4(aP,1.);
#include <shadowmap_vertex>
gl_Position=projectionMatrix*mv; }`, fragmentShader: `#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
varying vec3 vC,vN,vW; varying float vZ,vR,vL,vS; uniform vec3 uSunDir,uSun,uShade; ${noise}
${haze}
void main(){ vec3 N=normalize(vN); float n=vn(vW*1.3)*.5+vR*.5-.5, d=dot(N,uSunDir)*.5+.5; float t=vL*smoothstep(.36,.86,d+n*.16)*mix(.75,1.,vS); t+=(vR-.5)*.16; float a=smoothstep(.10,.20,t), b=smoothstep(.36,.46,t), h=smoothstep(.70,.80,t);
 vec3 deep=vC*vec3(.16,.24,.42)*(.45+.95*vS)+vec3(.000,.006,.008), mid=vC*vec3(.62,.74,.55), lt=vC*vec3(1.30,1.16,.80), hi=vC*vec3(1.85,1.45,1.0); vec3 day=mix(mix(mix(deep,mid,a),lt,b),hi,h);
 vec3 nd=vC*vec3(.05,.13,.42)*(.4+.8*vS)+vec3(.001,.005,.012), nm=vC*vec3(.13,.32,.85), nl=vC*vec3(.26,.58,1.25); vec3 nt=mix(mix(nd,nm,a),nl,b*.8); gl_FragColor=vec4(haze(mix(day,nt,uNight),vZ),1.-smoothstep(38.,120.,vZ));
#include <colorspace_fragment>
}` });
  glow = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...world, uH: world.uH }, vertexShader: 'attribute vec3 aC;attribute float aS;varying vec3 vC;uniform float uH;void main(){vC=aC;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=aS*uH*projectionMatrix[1][1]/-mv.z;}', fragmentShader: 'varying vec3 vC;uniform float uNight;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),2.4);gl_FragColor=vec4(vC*a*uNight*.42,1.);}' });
}
const farSprig = (() => { const P = [], f = (a, x, y, s, z) => { const c = Math.cos(a), t = Math.sin(a), q = (u, v) => [x + u * c - v * t, y + u * t + v * c, z]; P.push(...q(-.36 * s, -.25 * s), ...q(.74 * s, 0), ...q(-.36 * s, .25 * s)); }; f(.2, 0, .1, 1.05, 0); f(1.5, .5, -.35, 1, .1); f(2.7, -.6, -.3, .95, .2); f(.9, -.25, .7, .95, .3); f(-.6, .72, .5, .9, .15); return new THREE.Float32BufferAttribute(P, 3); })();
// one instance is a sprig of six small leaves
const sprig = (() => { const P = [], f = (a, x, y, s, z) => { const c = Math.cos(a), t = Math.sin(a), q = (u, v) => [x + u * c - v * t, y + u * t + v * c, z]; P.push(...q(-.5 * s, 0), ...q(.05 * s, -.24 * s), ...q(.62 * s, 0), ...q(-.5 * s, 0), ...q(.62 * s, 0), ...q(.05 * s, .24 * s)); }; f(.2, 0, .1, 1.05, 0); f(1.5, .5, -.35, 1, .1); f(2.7, -.6, -.3, .95, .2); f(.9, -.25, .7, .95, .3); f(-.6, .72, .5, .9, .15); return new THREE.Float32BufferAttribute(P, 3); })();
// phones draw fewer, slightly larger leaves
export const share = { f: matchMedia('(pointer:coarse)').matches ? .55 : 1 }; const grow = { value: 1.12 / Math.sqrt(share.f) * .92 };
export function thin(g, k = .75) { share.f = (share.f0 ??= share.f) * k; grow.value = 1.03 / Math.sqrt(share.f); g && g.traverse(m => { const q = m.userData.leaves; if (q) q.instanceCount = Math.floor(q.userData.n * share.f); }); }
export async function loadTown(id) {
  const { a, lined } = await load(id); if (!solid) mats(); const g = new THREE.Group(), geo = new THREE.BufferGeometry(), A = (x, n, k = false) => new THREE.BufferAttribute(x, n, k);
  geo.setAttribute('position', A(a.V, 3)); geo.setAttribute('normal', A(a.N, 4, true)); geo.setAttribute('aC', A(a.C, 4, true)); geo.setAttribute('aA', A(a.A, 4, true)); geo.setAttribute('aB', A(a.B, 4, true)); geo.setAttribute('aU', A(a.U, 2)); 
  const slices = (n, x, k = 10) => { const o = Array.from({ length: n }, (_, i) => i).sort((a, b) => x(a) - x(b)); return Array.from({ length: k }, (_, i) => o.slice(Math.floor(i * n / k), Math.floor((i + 1) * n / k)).sort((a, b) => a - b)); }, round = (each, pad) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; each((x, y, z) => { [x, y, z].forEach((v, c) => { lo[c] = Math.min(lo[c], v); hi[c] = Math.max(hi[c], v); }); }); return new THREE.Sphere(new THREE.Vector3(...lo.map((v, c) => (v + hi[c]) / 2)), Math.hypot(...lo.map((v, c) => hi[c] - v)) / 2 + pad); };
  for (const T of slices(a.I.length / 3, i => a.V[a.I[i * 3] * 3])) { const q = new THREE.BufferGeometry(), I = new a.I.constructor(T.length * 3); T.forEach((t, k) => { I[k * 3] = a.I[t * 3]; I[k * 3 + 1] = a.I[t * 3 + 1]; I[k * 3 + 2] = a.I[t * 3 + 2]; }); for (const n in geo.attributes) q.setAttribute(n, geo.attributes[n]); q.setIndex(new THREE.BufferAttribute(I, 1)); q.boundingSphere = round(f => { for (const i of I) f(a.V[i * 3], a.V[i * 3 + 1], a.V[i * 3 + 2]); }, .5); const m = new THREE.Mesh(q, solid); m.receiveShadow = m.castShadow = true; g.add(m); }
  if (a.L) for (const [T, far] of [false, true].flatMap(far => { const id = []; for (let i = 0; i < a.L.length / 3; i++) if (a.L[i * 3 + 2] < -22 === far) id.push(i); return slices(id.length, i => a.L[id[i] * 3], 7).map(t => [t.map(i => id[i]), far]); })) { if (!T.length) continue; const pick = (x, n) => { const o = new x.constructor(T.length * n); T.forEach((t, k) => { for (let c = 0; c < n; c++) o[k * n + c] = x[t * n + c]; }); return o; }, aL = pick(a.L, 3), q = new THREE.InstancedBufferGeometry(), I = (x, n, k = false) => new THREE.InstancedBufferAttribute(x, n, k); q.setAttribute('position', far ? farSprig : sprig); q.setAttribute('aP', I(aL, 3)); q.setAttribute('aN', I(pick(a.LN, 4), 4, true)); q.setAttribute('aK', I(pick(a.LC, 4), 4, true)); q.setAttribute('aS', I(pick(a.LS, 4), 4, true)); q.userData.n = T.length; q.boundingSphere = round(f => { for (let i = 0; i < aL.length; i += 3) f(aL[i], aL[i + 1], aL[i + 2]); }, 1.6); q.instanceCount = Math.floor(q.userData.n * share.f); const l = new THREE.Mesh(q, leaf); l.userData.leaves = q; l.receiveShadow = true; l.customDepthMaterial = leafDepth ||= new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'attribute vec3 aP; attribute vec4 aN,aK; varying float vD; void main(){ float a=(aN.w+1.)*3.14159, sz=aK.a*1.05, c=cos(a),s=sin(a); vec4 mv=viewMatrix*vec4(aP,1.); mv.xy+=mat2(c,s,-s,c)*position.xy*sz; gl_Position=projectionMatrix*mv; vD=gl_Position.z/gl_Position.w*.5+.5; }', fragmentShader: '#include <packing>\nvarying float vD; void main(){ gl_FragColor=packDepthToRGBA(vD); }' }); g.add(l); }
  { const t = tufts(a, id); if (t) g.add(t); }
  if (a.G) { const n = a.G.length / 7, P = [], C = [], S = []; for (let i = 0; i < n; i++) { P.push(...a.G.subarray(i * 7, i * 7 + 3)); S.push(a.G[i * 7 + 3]); C.push(...a.G.subarray(i * 7 + 4, i * 7 + 7)); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('aC', new THREE.Float32BufferAttribute(C, 3)); q.setAttribute('aS', new THREE.Float32BufferAttribute(S, 1)); const x = new THREE.Points(q, glow); x.frustumCulled = false; x.userData.noCast = true; g.add(x); }
  return g;
}
let tuftM;
function tufts(a, id) { // the pitch's own grass carries on up the banks
  const I = a.I, V = a.V, C = a.C, N = a.N, K = i => Math.floor(C[i * 4 + 3] / 8 + .5), T = [], W = []; let sum = 0;
  for (let i = 0; i < I.length; i += 3) { const p = I[i], q = I[i + 1], r = I[i + 2], k = K(p); if (k !== 15 && k !== 11) continue; const z = V[p * 3 + 2]; if (z < -40 || N[p * 4 + 1] < 95) continue; const x1 = V[q * 3] - V[p * 3], z1 = V[q * 3 + 2] - z, x2 = V[r * 3] - V[p * 3], z2 = V[r * 3 + 2] - z; sum += Math.abs(x1 * z2 - x2 * z1) * Math.min(1, 14 / Math.max(6, -z - 8)); T.push(i); W.push(sum); } if (!T.length) return null;
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, n = 5200, R = new Float32Array(n * 4), D = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 13) { let u = rnd() * sum, lo = 0, hi = W.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; W[m] < u ? lo = m + 1 : hi = m; } const [p, q, r] = I.subarray(T[lo], T[lo] + 3), e = Math.sqrt(rnd()), f = rnd(), w = [1 - e, e * (1 - f), e * f], at = c => V[p * 3 + c] * w[0] + V[q * 3 + c] * w[1] + V[r * 3 + c] * w[2], h = .8 + rnd() * .9, nx = N[p * 4] / N[p * 4 + 1], nz = N[p * 4 + 2] / N[p * 4 + 1]; for (let j = i; j < Math.min(n, i + 13); j++) { const dx = (rnd() + rnd() - 1) * .75, dz = (rnd() + rnd() - 1) * .3; R.set([at(0) + dx, at(1) - dx * nx - dz * nz - .02, at(2) + dz, h * (.6 + rnd() * .7) * (1 - Math.abs(dx) * .7)], j * 4); for (let c = 0; c < 3; c++) D[j * 3 + c] = (C[p * 4 + c] / 255) ** 2; } }
  const P = [], tip = []; for (let i = 0; i < 5; i++) { const x = (i - 2) * .035, l = x * 2.4 + ((i * 7) % 3 - 1) * .03, h = .17 + .05 * ((i * 3) % 4); P.push(x - .020, 0, 0, x + .020, 0, 0, l, h, .02); tip.push(0, 0, 1); }
  const q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('tip', new THREE.Float32BufferAttribute(tip, 1)); q.setAttribute('aR', new THREE.InstancedBufferAttribute(R, 4)); q.setAttribute('aD', new THREE.InstancedBufferAttribute(D, 3)); q.instanceCount = n;
  tuftM ||= new THREE.ShaderMaterial({ lights: true, side: THREE.DoubleSide, uniforms: U(), vertexShader: `#include <common>
#include <shadowmap_pars_vertex>
attribute float tip; attribute vec4 aR; attribute vec3 aD; varying vec3 vC,vW; varying float vT,vZ; uniform float uTime;
void main(){ vC=aD; vT=tip; vW=aR.xyz; vec3 transformed=aR.xyz; vec3 transformedNormal=normalMatrix*vec3(0.,1.,0.); vec4 worldPosition=vec4(aR.xyz,1.); vec3 d=position*vec3(1.2,aR.w,1.); d.x+=tip*.02*sin(uTime*1.7+aR.x*1.3+aR.z);
#include <shadowmap_vertex>
vec4 mv=viewMatrix*vec4(aR.xyz+d,1.); vZ=-mv.z; gl_Position=projectionMatrix*mv; }`, fragmentShader: `#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
varying vec3 vC,vW; varying float vT,vZ; ${paint}
${hazeF}
${brush}
void main(){ float m=brush(vW); vec3 b=field(vW.xz,vC*1.08,m)*mix(.93,1.13,smoothstep(.25,.75,vT)); float s=dapple(vW.xz)*smoothstep(.45,.55,getShadowMask()); gl_FragColor=vec4(haze(mix(shadeOf(b),b*uSun,s),vZ),1.);
#include <colorspace_fragment>
}` });
  const m = new THREE.Mesh(q, tuftM); m.frustumCulled = false; m.receiveShadow = true; m.userData.noCast = true; return m;
}
// far away, a leaf is a single triangle
export const lineSize = (h, fov) => px.value = 2 * Math.tan(fov * Math.PI / 360) / h;
