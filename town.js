// The towns: sculpted meshes with light baked in Blender (tools/world), drawn with the same cel light and ink line as the kids.
import * as THREE from 'three';
import { mood, noise } from './toon.js';
import { world, light } from './look.js';
import { town } from './kit.js';
const T = { f4: Float32Array, i1: Int8Array, u1: Uint8Array, u4: Uint32Array }, cache = {};
async function load(id) { return cache[id] ||= fetch(`./towns/${id}.glb`).then(r => { if (!r.ok) throw new Error('town ' + id); return r.arrayBuffer(); }).then(b => { const d = new DataView(b), n = d.getUint32(12, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 20, n))).extras, o = 28 + n, a = {}; for (const [k, [at, len, ty]] of Object.entries(J.table)) a[k] = new T[ty](b, o + at, len); return { ...J, a }; }).catch(e => { delete cache[id]; throw e; }); }
const haze = `uniform vec3 uHaze; uniform float uNight,uTime; vec3 haze(vec3 c,float z){ return mix(c,uHaze,smoothstep(34.,170.,z)*.80); }`;
const solidV = `#include <common>
#include <shadowmap_pars_vertex>
attribute vec4 aC,aA,aB; attribute vec2 aU; varying vec3 vC,vN,vW,vA,vB; varying vec4 vD; varying float vZ,vO; uniform float uTime;
void main(){ vC=aC.rgb*aC.rgb; float k=floor(aC.a*255./8.+.5); vD=vec4(k,aU,aB.a); vA=aA.rgb*aA.rgb*1.3; vO=aA.a*aA.a; vB=aB.rgb*aB.rgb*1.5; vec3 transformed=position; if(k==10.){ transformed.y+=sin(uTime*1.3+position.x*2.)*.05*aU.y; transformed.x+=sin(uTime*.9+position.z)*.05*aU.y; }
 vN=normalize(mat3(modelMatrix)*normal); vec3 transformedNormal=normalMatrix*normal; vec4 worldPosition=modelMatrix*vec4(transformed,1.); vW=worldPosition.xyz; vec4 mv=viewMatrix*worldPosition; vZ=-mv.z;
#include <shadowmap_vertex>
gl_Position=projectionMatrix*mv; }`;
const solidF = `#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
varying vec3 vC,vN,vW,vA,vB; varying vec4 vD; varying float vZ,vO; uniform vec3 uSunDir; ${light}
${haze}
float bar(float x,float w){ return 1.-smoothstep(w*.5,w*.5+fwidth(x),abs(fract(x)-.5)); }
void main(){ vec3 N=normalize(gl_FrontFacing?vN:-vN); int k=int(vD.x+.5); vec2 u=vD.yz; vec3 b=vC; float n=vn(vW*vec3(2.6,1.7,2.6)+vD.w*9.)*.6+vn(vW*vec3(9.,5.,9.))*.4-.5, big=vn(vW*.5+vD.w*7.)-.5; vec3 em=vec3(0.); float cut=0.;
 if(k==0) b*=1.+n*.07+big*.06;
 else if(k==1){ float row=floor(u.y/.27), q=u.x/.23, f=fract(q)-.5, h=h31(vec3(row,floor(q),vD.w*50.)); b*=.86+.26*h; b=mix(b,b*vec3(1.14,1.10,.92),step(.84,h)); b*=mix(.60,1.12,cos(f*3.0)); b*=mix(.62,1.,smoothstep(.0,.20,fract(u.y/.27+f*f*.5))); }
 else if(k==2){ float row=floor(u.y/.40), q=u.x/.82+.5*mod(row,2.)+h31(vec3(row,3.,1.))*.3, h=h31(vec3(row,floor(q),4.)); b*=.92+.16*h+n*.12; float j=max(smoothstep(.455,.5,abs(fract(q)-.5)),smoothstep(.43,.5,abs(fract(u.y/.40)-.5))); b*=1.-.24*j*smoothstep(-.25,.15,big+n*.3); }
 else if(k==3){ vec2 g=vW.xz*vec2(1.9,1.7); g.x+=.5*mod(floor(g.y),2.); vec2 id=floor(g),f=fract(g)-.5; float h=h31(vec3(id,2.)); float s=length(max(abs(f)-.28,0.)); b*=.90+.20*h; b*=1.-.26*smoothstep(.10,.20,s+n*.04); }
 else if(k==4){ float fr=max(bar(u.x*2.,.10),bar(u.y*3.,.12)); fr=max(fr,1.-step(.05,u.x)*step(u.x,.95)*step(.04,u.y)*step(u.y,.96)); vec3 gl=mix(vec3(.10,.13,.20),vec3(.38,.50,.62),smoothstep(.45,.6,fract(u.x*.8+u.y*.6+vD.w))); b=mix(gl,vC,fr); em=mix(vec3(1.,.55,.14),vec3(1.,.82,.36),smoothstep(.1,.9,u.y+n*.6))*(1.-fr)*step(.25,fract(vD.w*17.3)); }
 else if(k==6){ vec2 g=vec2(u.x+u.y,u.x-u.y)*5.5; float h=max(step(.31,abs(fract(g.x)-.5)),step(.31,abs(fract(g.y)-.5))); b=mix(vC*.22,b,h); em=vec3(1.,.62,.2)*(1.-h)*step(.3,fract(vD.w*11.)); }
 else if(k==7){ b*=.96+.08*vn(vec3(u.x*30.,u.y*4.,1.)); b*=1.-.55*step(abs(u.x-.5),.012); b*=1.-.28*step(.9,abs(fract(u.x*5.)*2.-1.)); }
 else if(k==9){ b*=.78+.45*vn(vec3(vW.x*12.,vW.y*2.2,vW.z*12.)); }
 else if(k==10){ b*=.85+.4*u.y; }
 else if(k==11||k==15){ float a=vn(vec3(vW.xz*vec2(.55,1.3),4.)),c=vn(vec3(vW.xz*vec2(2.2,5.),9.)); b*=.86+.22*step(.52,a+n*.2)+.10*step(.62,c); if(k==11) b*=1.+.12*sin(u.x*42.+n*2.); }
 else if(k==14){ b*=1.+n*.10+.04*sin(vW.z*6.+vn(vW*.8)*8.); }
 vec3 c;
 if(k==8){ float z=-vW.z; float w=vn(vec3(vW.x*.30+uTime*.10,z*.9-uTime*.30,uTime*.25)); vec3 deep=mix(vec3(.018,.20,.42),vec3(.035,.055,.24),uNight), sh=mix(vec3(.06,.50,.55),vec3(.10,.12,.34),uNight); float e=smoothstep(0.,40.,z-u.x); c=mix(sh,deep,e); c=mix(c,c*1.30,step(.58,w)); c=mix(c,c*.86,step(w,.34)); float sp=vn(vec3(vW.x*.9,z*3.2,uTime*.9))*vn(vec3(vW.x*.2+3.,z*.5,uTime*.2)); c+=mix(vec3(1.,.95,.80),vec3(1.,.55,.50),uNight)*smoothstep(.45,.47,sp)*mix(.65,.5,uNight); if(u.y>.5){ float edge=z-u.x-.6*sin(vW.x*.35+uTime*.6)-.5*sin(vW.x*.9-uTime*.4); vec3 fo=vec3(.92,.94,.90)*mix(vec3(1.),vec3(.45,.42,.75),uNight); c=mix(c,fo,smoothstep(.60,.50,abs(edge-1.-n*.7))+smoothstep(.22,.16,abs(edge-3.1-n*1.4))*.8); if(edge<.35+n*.4) discard; } c=mix(c,uHaze,smoothstep(50.,230.,vZ)*.62); }
 else if(k==12){ c=mix(b*.95,vec3(1.6,1.15,.50),uNight); }
 else if(k==13){ float r=vn(vec3(vW.x*.10,vW.y*.13,vW.z*.1))*.7+.3*vn(vec3(vW.x*.3,vW.y*.4,3.)); float l=smoothstep(.0,.05,dot(N,normalize(vec3(-.80,.35,.5)))+(r-.5)*.5); c=mix(b*vec3(.62,.72,.98),b*vec3(1.12,1.06,.96),l); c=mix(c*mix(vec3(1.),vec3(.26,.22,.50),uNight),uHaze,u.x*smoothstep(1.4,.1,u.y+.2)); }
 else if(k==16){ c=b*mix(vec3(.75,.95,1.05),vec3(.32,.42,.80),uNight)*(.55+.5*smoothstep(-.6,.8,N.y)); c=haze(c,vZ); }
 else { float d=dot(N,uSunDir)+n*.10, w=max(fwidth(d)*.7,.012), s=getShadowMask(); float lit=smoothstep(.06-w,.06+w,d)*smoothstep(.42,.58,s+n*.30); if(k==14||k==15||k==3) lit*=mix(1.,sunny(vW.xz),.0);
  vec3 sh=b*vA*vec3(.60,.72,1.12)*.98+b*b*.03; vec3 su=b*(vec3(1.10,1.00,.80)*mix(.88,1.03,smoothstep(.36-w,.36+w,d))*mix(.80,1.,smoothstep(.04,.42,vO))+vA*.08); if(k==10) sh+=b*.22*max(0.,-dot(N,uSunDir));
  vec3 day=mix(sh,su,lit); vec3 nt=b*(vec3(.17,.17,.44)*(.25+1.0*vO)+vec3(.20,.22,.40)*lit*.8)+b*vB*vec3(1.,.80,.52)*1.5; c=mix(day,nt,uNight); if(em.r>.01) c=mix(c,em*1.15,uNight*.96); c=haze(c,vZ); }
 gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`;
const U = x => Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.lights), world, { uHaze: town.uHaze }, x);
let solid, line, leaf, glow; const px = { value: 1 };
function mats() {
  solid = new THREE.ShaderMaterial({ lights: true, side: THREE.DoubleSide, uniforms: U(), vertexShader: solidV, fragmentShader: solidF });
  line = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { ...world, uHaze: town.uHaze, uPx: px }, vertexShader: `attribute vec4 aC; varying vec3 vC; varying float vZ; uniform float uPx; ${noise}
void main(){ vC=aC.rgb*aC.rgb; vec4 mv=modelViewMatrix*vec4(position,1.); vZ=-mv.z; vec3 n=normalize(normalMatrix*normal); float w=uPx*vZ*mix(1.25,.55,smoothstep(26.,95.,vZ))*(.55+.95*vn(position*2.6)); mv.xyz+=n*w; mv.z-=w*.6; gl_Position=projectionMatrix*mv; }`, fragmentShader: `varying vec3 vC; varying float vZ; ${haze}
void main(){ vec3 c=mix(vec3(.020,.014,.022),vC*vec3(.20,.17,.24),.55); c=mix(c,c*.45+vec3(.004,.004,.02),uNight); gl_FragColor=vec4(mix(c,uHaze,smoothstep(26.,120.,vZ)*.72),1.);
#include <colorspace_fragment>
}` });
  leaf = new THREE.ShaderMaterial({ lights: true, side: THREE.DoubleSide, uniforms: U(), vertexShader: `#include <common>
#include <shadowmap_pars_vertex>
attribute vec3 aP; attribute vec4 aN,aK,aS; varying vec3 vC,vN; varying float vZ,vR,vL,vS; varying vec3 vW; uniform float uTime;
void main(){ vC=aK.rgb*aK.rgb; vN=normalize(aN.xyz); float a=(aN.w+1.)*3.14159, sz=aK.a; vL=aS.x; vS=aS.y; vec3 p=aP; p.x+=sin(uTime*1.4+aP.x*1.1+aP.y)*.03+sin(uTime*3.7+a*9.)*.010; vec4 mv=viewMatrix*vec4(p,1.); float c=cos(a),s=sin(a); mv.xy+=mat2(c,s,-s,c)*position.xy*sz; mv.z+=position.z*sz; vZ=-mv.z; vR=fract(a*7.31+position.z*3.); vW=aP; vec3 transformed=aP; vec3 transformedNormal=normalMatrix*vN; vec4 worldPosition=vec4(aP,1.);
#include <shadowmap_vertex>
gl_Position=projectionMatrix*mv; }`, fragmentShader: `#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
varying vec3 vC,vN,vW; varying float vZ,vR,vL,vS; uniform vec3 uSunDir; ${noise}
${haze}
void main(){ vec3 N=normalize(vN); float n=vn(vW*1.6)*.5+vR*.45-.48, d=dot(N,uSunDir)*.75+.22+n*.55, s=vL; float lit=smoothstep(.16,.22,d)*smoothstep(.35,.55,s+n*.3), hi=smoothstep(.62,.68,d+vR*.10)*smoothstep(.6,.8,s);
 vec3 day=vC*mix(vec3(.40,.60,.66)*(.55+.6*vS),mix(vec3(.92,.96,.72),vec3(1.58,1.44,.92),hi),lit); vec3 nt=vC*mix(vec3(.13,.17,.36),vec3(.28,.36,.55),lit)*(.5+.6*vS); gl_FragColor=vec4(haze(mix(day,nt,uNight),vZ),1.);
#include <colorspace_fragment>
}` });
  glow = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...world, uH: world.uH }, vertexShader: 'attribute vec3 aC;attribute float aS;varying vec3 vC;uniform float uH;void main(){vC=aC;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=aS*uH*projectionMatrix[1][1]/-mv.z;}', fragmentShader: 'varying vec3 vC;uniform float uNight;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),2.4);gl_FragColor=vec4(vC*a*uNight*.42,1.);}' });
}
// one instance is a sprig of five pointed leaves
const sprig = (() => { const P = [], f = (a, x, y, s, z) => { const c = Math.cos(a), t = Math.sin(a), q = (u, v) => [x + u * c - v * t, y + u * t + v * c, z]; P.push(...q(-.5 * s, 0), ...q(-.05 * s, -.23 * s), ...q(.6 * s, 0), ...q(-.5 * s, 0), ...q(.6 * s, 0), ...q(-.05 * s, .23 * s)); }; f(.2, 0, .1, 1.1, 0); f(1.5, .45, -.35, 1, .1); f(2.7, -.55, -.25, .95, .2); f(.9, -.2, .7, .9, .3); f(-.6, .65, .45, .9, .15); return new THREE.Float32BufferAttribute(P, 3); })();
export async function loadTown(id) {
  const { a, lined } = await load(id); if (!solid) mats(); const g = new THREE.Group(), geo = new THREE.BufferGeometry(), A = (x, n, k = false) => new THREE.BufferAttribute(x, n, k);
  geo.setAttribute('position', A(a.V, 3)); geo.setAttribute('normal', A(a.N, 4, true)); geo.setAttribute('aC', A(a.C, 4, true)); geo.setAttribute('aA', A(a.A, 4, true)); geo.setAttribute('aB', A(a.B, 4, true)); geo.setAttribute('aU', A(a.U, 2)); geo.setIndex(A(a.I, 1));
  const m = new THREE.Mesh(geo, solid); m.receiveShadow = m.castShadow = true; m.frustumCulled = false; g.add(m); if (lined) { const q = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'aC']) q.setAttribute(k, geo.attributes[k]); q.setIndex(A(a.I.subarray(0, lined), 1)); const l = new THREE.Mesh(q, line); l.frustumCulled = false; l.userData.noCast = true; g.add(l); }
  if (a.L) { const q = new THREE.InstancedBufferGeometry(), I = (x, n, k = false) => new THREE.InstancedBufferAttribute(x, n, k); q.setAttribute('position', sprig); q.setAttribute('aP', I(a.L, 3)); q.setAttribute('aN', I(a.LN, 4, true)); q.setAttribute('aK', I(a.LC, 4, true)); q.setAttribute('aS', I(a.LS, 4, true)); q.instanceCount = a.L.length / 3; const l = new THREE.Mesh(q, leaf); l.frustumCulled = false; l.userData.noCast = true; g.add(l); }
  if (a.G) { const n = a.G.length / 7, P = [], C = [], S = []; for (let i = 0; i < n; i++) { P.push(...a.G.subarray(i * 7, i * 7 + 3)); S.push(a.G[i * 7 + 3]); C.push(...a.G.subarray(i * 7 + 4, i * 7 + 7)); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('aC', new THREE.Float32BufferAttribute(C, 3)); q.setAttribute('aS', new THREE.Float32BufferAttribute(S, 1)); const x = new THREE.Points(q, glow); x.frustumCulled = false; x.userData.noCast = true; g.add(x); }
  return g;
}
export const lineSize = (h, fov) => px.value = 2 * Math.tan(fov * Math.PI / 360) / h;
