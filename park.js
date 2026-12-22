// The park: meadow pitch, chalk, goals with moving nets, fence, trees and benches.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mood, toon, ink } from './toon.js';
import { world, light } from './look.js';
import { PITCH } from './sim.js';
const { L, W, goalW, goalH, depth, wallX, wallZ } = PITCH;
const paint = `${light}
uniform float uTime,uNight; uniform vec3 uSun;
float chalk(vec2 p){ vec2 q=abs(p); float d=9.; if(q.y<${W}.+.05) { d=min(abs(q.x-${L}.),q.x); if(q.y<3.4) d=min(d,abs(q.x-${L - 3.2})); } if(q.x<${L}.+.05){ d=min(d,abs(q.y-${W}.)); if(q.x>${L - 3.2}) d=min(d,abs(q.y-3.4)); } float r=length(p); d=min(d,abs(r-2.2)); d=min(d,max(r-.07,0.)); return smoothstep(.058,.034,d+(vn(vec3(p*24.,0.))-.5)*.03)*(.6+.4*vn(vec3(p*6.,9.)));}
float cutgrass(vec2 p){ vec2 q=abs(p); return smoothstep(.0,.5,max(q.x-${L}.4,q.y-${W}.4)); }
uniform vec3 gA,gB,gDA,gDB,bA,bB,bDA,bDB,gWear; uniform vec4 gP; // gP: wear, blade height, wild height, sand
vec3 tint(vec3 c){ return c*mix(vec3(1.),mix(vec3(.15,.38,.92),vec3(.34,.33,.62),gP.w),uNight); }
vec3 ground(vec2 p,float t,float s){ vec4 g=land(p); vec2 q=abs(p); float v=clamp(g.g*.5+t*.6,0.,1.); vec3 lit=mix(gA,gB,v); lit*=mix(vec3(1.),vec3(.80,.94,.72),g.b*.55*(1.-gP.w)); lit*=mix(.94,1.06,step(.5,fract(p.x/5.2+.5)))*(1.-gP.w)+gP.w; lit=mix(lit,gWear,g.a*gP.x*2.); vec3 dk=mix(gDA,gDB,v); dk=mix(dk,gWear*vec3(.34,.36,.46),g.a*gP.x); return tint(mix(dk,lit,s)); }
vec3 grass(vec2 p,float tip,float r,float s){ vec4 g=land(p); float v=clamp(g.g*.42+tip*.52+r*.22-.06,0.,1.); vec3 lit=mix(bA,bB,v); lit*=mix(vec3(1.),vec3(.80,.94,.72),g.b*.55); lit+=bB*.16*step(.86,r)*tip; vec3 dk=mix(bDA,bDB,v); return tint(mix(dk,lit,s)); }
vec3 line(vec3 c,vec2 p,float a,float s){ return mix(c,mix(vec3(.80,.78,.62),vec3(.98,.95,.86),gP.w)*mix(vec3(.38,.46,.48),vec3(1.),s)*mix(vec3(1.),vec3(.40,.56,.74),uNight),a); }`;
const head = `#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
`, tail = `
#include <colorspace_fragment>
}`;
const U = x => Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.lights), world, TERR, { uSun: mood.uSun }, x);
const TERR = { gA: { value: null }, gB: { value: null }, gDA: { value: null }, gDB: { value: null }, bA: { value: null }, bB: { value: null }, bDA: { value: null }, bDB: { value: null }, gWear: { value: null }, gP: { value: new THREE.Vector4() } };
export function buildPark(scene, tufts) {
  let seed = 11; const rnd = (a = 0, b = 1) => a + (b - a) * ((seed = (seed * 16807) % 2147483647) / 2147483647), O = new THREE.Object3D(), V = (...a) => new THREE.Vector3(...a);
  const g = new THREE.PlaneGeometry(130, 42); g.rotateX(-Math.PI / 2); g.translate(0, 0, 8); const gm = new THREE.Mesh(g, new THREE.ShaderMaterial({ lights: true, uniforms: U(), vertexShader: `#include <common>
#include <shadowmap_pars_vertex>
varying vec3 vW; void main(){ vec3 transformed=position; vec3 transformedNormal=normalMatrix*vec3(0.,1.,0.); vec4 worldPosition=modelMatrix*vec4(position,1.); vW=worldPosition.xyz;
#include <shadowmap_vertex>
gl_Position=projectionMatrix*viewMatrix*worldPosition; }`, fragmentShader: `${head}varying vec3 vW; ${paint}
void main(){ vec2 p=vW.xz; float n=vn(vec3(p*30.,1.)),sh=smoothstep(.45,.55,getShadowMask()+(n-.5)*.4); float s=sunny(p)*sh; float t=.02+.75*smoothstep(.35,.8,vn(vec3(p*vec2(46.,17.),6.)))*(.4+n); if(gP.w>.5){ float rp=sin(p.y*7.+vn(vec3(p*.7,2.))*9.)*.5+.5; t=.30+.30*n+.22*rp*smoothstep(.3,.7,vn(vec3(p*.35,8.)))-.45*smoothstep(.72,.86,vn(vec3(p*3.1,4.)))*(.5+n); } vec3 c=ground(p,t,s); gl_FragColor=vec4(line(c,p,chalk(p)*.92,s),1.);${tail}` })); gm.receiveShadow = true; scene.add(gm);
  // grass blades live in a patch that wraps around the camera, so a small number covers the whole park
  const pos = [], tip = []; for (let i = 0; i < 5; i++) { const a = i * 1.26 + .3, r = .018 * (i % 3), x = Math.cos(a) * r, z = Math.sin(a) * r, h = .075 + .030 * ((i * 7) % 5) / 2, l = (i - 2) * .017; pos.push(x - .012, 0, z, x + .012, 0, z, x + l, h, z + .012 * (i % 2 ? 1 : -1)); tip.push(0, 0, 1); }
  const b = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); b.setAttribute('tip', new THREE.Float32BufferAttribute(tip, 1)); const focus = { value: new THREE.Vector2() }, SX = 44, SZ = 25;
  const m = new THREE.InstancedMesh(b, new THREE.ShaderMaterial({ lights: true, side: THREE.DoubleSide, uniforms: U({ uFocus: focus }), vertexShader: `#include <common>
#include <shadowmap_pars_vertex>
attribute float tip; varying vec2 vR; varying float vT,vR2; uniform vec2 uFocus; ${paint}
void main(){ vec3 i0=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz, d=(instanceMatrix*vec4(position,1.)).xyz-i0; vec2 S=vec2(${SX}.,${SZ}.); vec3 root=vec3(0.); root.xz=mod(i0.xz-uFocus+S*.5,S)-S*.5+uFocus; float wild=cutgrass(root.xz), cl=vn(vec3(root.xz*.9,21.)); float keep=mix(1.,smoothstep(.0,.08,vn(vec3(root.xz*.55,33.))-mix(.74,.50,wild)),gP.w)*step(-12.45,root.z);
 vR2=fract(i0.x*7.13+i0.z*3.7); d.y*=keep*(1.-.72*chalk(root.xz))*mix(gP.y,gP.z,wild)*(.62+.85*cl); d.xz*=mix(1.,1.35,wild)*mix(1.,1.5,gP.w); float lean=(vn(vec3(root.xz*.45,5.))-.5)*1.5; d.x+=lean*d.y; float w=sin(uTime*1.7+root.x*1.3+root.z*.9)+.5*sin(uTime*3.1+root.x*4.); d.x+=tip*w*.012; vR=root.xz; vT=tip; vec3 transformed=root; vec3 transformedNormal=normalMatrix*vec3(0.,1.,0.); vec4 worldPosition=vec4(root,1.);
#include <shadowmap_vertex>
gl_Position=projectionMatrix*viewMatrix*vec4(root+d,1.); }`, fragmentShader: `${head}varying vec2 vR; varying float vT,vR2; ${paint}
void main(){ float sh=smoothstep(.4,.6,getShadowMask()); float s=sunny(vR)*sh; gl_FragColor=vec4(line(grass(vR,vT,vR2,s),vR,chalk(vR)*.55*vT,s),1.);${tail}` }), tufts);
  for (let i = 0; i < tufts; i++) { O.position.set(rnd(0, SX), 0, rnd(0, SZ)); O.rotation.y = rnd(-.9, .9); const s = rnd(.6, 1.3); O.scale.set(s, s * rnd(.7, 1.25), s); O.updateMatrix(); m.setMatrixAt(i, O.matrix); } m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
  // flowers off the pitch
  const fg = new THREE.CircleGeometry(.03, 5); fg.rotateX(-.9); const F = 1100, fm = new THREE.InstancedMesh(fg, new THREE.ShaderMaterial({ side: 2, uniforms: { ...world, ...TERR, uSun: mood.uSun }, vertexShader: `varying vec3 vC; varying vec2 vR; void main(){ vC=instanceColor; vR=(instanceMatrix*vec4(0.,0.,0.,1.)).xz; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }`, fragmentShader: `#include <common>
varying vec3 vC; varying vec2 vR; ${paint} void main(){ gl_FragColor=vec4(vC*mix(vec3(.42,.46,.55),vec3(1.),sunny(vR))*mix(vec3(1.),vec3(.3,.4,.8),uNight),1.);${tail}` }), F), cs = ['#f6efdc', '#f6efdc', '#f2a93b', '#f3d25a', '#d9a3c4'].map(c => new THREE.Color(c)); let cx = 0, cz = 0;
  for (let i = 0; i < F; i++) { if (i % 8 === 0) { const side = rnd() < .75; cx = side ? rnd(-26, 26) : (rnd() < .5 ? -1 : 1) * rnd(14, 20); cz = side ? (rnd() < .8 ? -1 : 1) * rnd(8.9, 12.2) : rnd(-9, 9); } let x = cx + rnd(-.6, .6), z = cz + rnd(-.4, .4); if (Math.abs(x) < L + .6 && Math.abs(z) < W + .7) z = Math.sign(z) * (W + .8); if (i % 9 === 4) { x = rnd(-13, 13); z = rnd(-8, 8); } O.position.set(x, i % 9 === 4 ? .10 : rnd(.14, .30), z); O.rotation.y = 0; O.scale.setScalar(rnd(.8, 1.7)); O.updateMatrix(); fm.setMatrixAt(i, O.matrix); fm.setColorAt(i, cs[i % 5]); } fm.frustumCulled = false; scene.add(fm);
  const solid = (geos, color, opts = {}, lw = 1.5) => { const q = mergeGeometries(geos.map(x => x.index ? x.toNonIndexed() : x)), a = new THREE.Mesh(q, toon(color, { rim: .4, ...opts })), l = new THREE.Mesh(opts.lineGeo ? mergeGeometries(opts.lineGeo) : q, ink('#1d1512', lw)); a.castShadow = opts.cast !== false; a.receiveShadow = true; scene.add(a, l); return a; };
  const tube = (a, b2, r = .05, n = 8) => { const A = V(...a), B = V(...b2), q = new THREE.CylinderGeometry(r, r, A.distanceTo(B), n); q.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize())); A.add(B).multiplyScalar(.5); return q.translate(A.x, A.y, A.z); };
  const box = (x, y, z, w, h, d, ry = 0) => new THREE.BoxGeometry(w, h, d).rotateY(ry).translate(x, y, z);
  // goals
  const nets = []; for (const s of [-1, 1]) {
    const x = s * L, e = s * (L + depth); solid([tube([x, 0, -goalW], [x, goalH, -goalW], .06), tube([x, 0, goalW], [x, goalH, goalW], .06), tube([x, goalH, -goalW - .06], [x, goalH, goalW + .06], .06), tube([x, goalH, -goalW], [e, .05, -goalW], .03), tube([x, goalH, goalW], [e, .05, goalW], .03), tube([e, .04, -goalW], [e, .04, goalW], .03), tube([x, .04, -goalW], [e, .04, -goalW], .03), tube([x, .04, goalW], [e, .04, goalW], .03)], '#f3ecdc');
    const P = [], N = 24, M = 11, at = (i, j) => { const u = j / M, sag = Math.sin(u * Math.PI) * .10; return [x + s * (depth * Math.pow(u, .62)) , goalH * (1 - u) + .03, -goalW + 2 * goalW * i / N]; };
    for (let i = 0; i <= N; i++) for (let j = 0; j < M; j++) P.push(...at(i, j), ...at(i, j + 1)); for (let j = 1; j <= M; j++) for (let i = 0; i < N; i++) P.push(...at(i, j), ...at(i + 1, j));
    for (const q of [-goalW, goalW]) { for (let i = 1; i < 7; i++) { const u = i / 7, xx = x + s * depth * u, t = Math.pow(u, 1 / .62); P.push(xx, .02, q, xx, goalH * (1 - t), q); } for (let j = 1; j < 9; j++) { const y = goalH * j / 9, u = Math.pow(1 - y / goalH, .62); P.push(x, y, q, x + s * depth * u, y, q); } }
    const net = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)), new THREE.ShaderMaterial({ transparent: true, uniforms: { uHit: { value: V() }, uAmp: { value: 0 }, uTime: world.uTime, uS: mood.uSun }, vertexShader: `uniform vec3 uHit; uniform float uAmp,uTime; void main(){ vec3 p=position; float d=length((p-uHit)*vec3(.5,1.,1.)); p.x+=${s}.*uAmp*exp(-d*d*2.2)+${s}.*uAmp*.15*sin(d*7.-uTime*22.)*exp(-d); p.z+=.008*sin(uTime*1.4+p.y*4.); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`, fragmentShader: `uniform vec3 uS; void main(){ gl_FragColor=vec4(vec3(.93,.91,.82)*uS*.95,.72);
#include <colorspace_fragment>
}` })); net.frustumCulled = false; scene.add(net); nets.push({ s, u: net.material.uniforms, v: 0 }); }
  return { grass: m, terrain(c) { const G = c.ground; for (const [k, f] of [['gA'], ['gB'], ['gDA'], ['gDB'], ['bA', 'gA'], ['bB', 'gB'], ['bDA', 'gDA'], ['bDB', 'gDB']]) TERR[k].value = new THREE.Color(G[k] || G[f]); TERR.gWear.value = new THREE.Color(G.wear); TERR.gP.value.set(G.wearK, G.blade, G.wild, G.sand); const cc = c.petals.map(q => new THREE.Color(q)); for (let i = 0; i < F; i++) fm.setColorAt(i, cc[(i >> 3) % 3 ? i % cc.length : 0]); fm.instanceColor.needsUpdate = true; }, focus: focus.value, step(dt) { for (const n of nets) { n.v += (-n.u.uAmp.value * 170 - n.v * 7) * dt; n.u.uAmp.value += n.v * dt; } }, hit(x, y, z, v) { const n = nets[x > 0 ? 1 : 0]; n.u.uHit.value.set(x, y, z); n.v += Math.min(7, v * .45); } };
}
