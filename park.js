// The park: meadow pitch, chalk, goals with moving nets, fence, trees and benches.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mood, toon, ink } from './toon.js';
import { world, light } from './look.js';
import { PITCH } from './sim.js';
import { Net } from './netcloth.js';
const { L, W, goalW, goalH, depth, wallX, wallZ } = PITCH;
export const paint = `${light}
uniform float uTime,uNight; uniform vec3 uSun,uShade;
float chalk(vec2 p){ vec2 q=abs(p); float d=9.; if(q.y<${W}.+.05) { d=min(abs(q.x-${L}.),q.x); if(q.y<3.4) d=min(d,abs(q.x-${L - 3.2})); } if(q.x<${L}.+.05){ d=min(d,abs(q.y-${W}.)); if(q.x>${L - 3.2}) d=min(d,abs(q.y-3.4)); } float r=length(p); d=min(d,abs(r-2.2)); d=min(d,max(r-.07,0.)); return smoothstep(.058,.034,d+(vn(vec3(p*24.,0.))-.5)*.03)*(.6+.4*vn(vec3(p*6.,9.)));}
float cutgrass(vec2 p){ vec2 q=abs(p); return smoothstep(.0,.5,max(q.x-${L}.4,q.y-${W}.4)); }
uniform vec3 gA,gB,gDA,gDB,bA,bB,bDA,bDB,gWear; uniform vec4 gP; // gP: wear, blade height, wild height, sand
vec3 nightly(vec3 c,float s){ return c*mix(vec3(1.),mix(mix(vec3(.52,.62,1.05),vec3(.17,.50,.80),s),mix(vec3(.60,.56,.80),vec3(.40,.36,.50),s),gP.w),uNight); }
float wash(vec2 p){ vec4 g=land(p); return clamp(g.b*.55+g.g*.45,0.,1.); }
vec3 turf(vec2 p){ vec4 g=land(p); float v=wash(p); vec3 c=mix(gA,gB,mix(.26+.46*v,.34+.40*v,gP.w)); c*=mix(mix(.955,1.04,smoothstep(.47,.53,abs(fract(p.x/5.2+.25)-.5)*2.)),1.,gP.w); return mix(c,gWear,smoothstep(.70,.84,g.a)*gP.x)*mix(vec3(1.),mix(vec3(.33,.80,.86),vec3(.77,.58,.54),gP.w),uNight); }
vec3 shadeOf(vec3 c){ return c*mix(mix(vec3(.17,.33,.62),uShade*vec3(1.12,1.10,1.12),gP.w),mix(vec3(.52,.46,.62),uShade*vec3(1.12,1.10,1.12),gP.w),uNight); }
// t: how high up the blade, s: sun or shade. Roots stay deep, tips take the light
vec3 sward(vec2 p,float t,float r,float s){ vec4 g=land(p); float v=wash(p), k=clamp(t*.80+v*.34+r*.18-.20,0.,1.); vec3 lit=mix(mix(gA,gWear,g.a*gP.x*.8),gB,k); lit+=gB*vec3(.42,.34,.10)*smoothstep(.72,1.,k)*step(.55,r); vec3 dk=mix(gDA,gDB,clamp(k*1.05-.05,0.,1.)); float st=mix(.94,1.05,smoothstep(.47,.53,abs(fract(p.x/5.2+.25)-.5)*2.)); return nightly(mix(dk,lit*st,s),s)*mix(1.,.92,uNight); }
vec3 ground(vec2 p,float t,float s){ if(gP.w>.5){ vec3 c=turf(p); return mix(shadeOf(c),c*uSun*mix(.93,1.05,smoothstep(.2,.8,t)),s); } return sward(p,.16+t*.42,.4,s); }
vec3 grass(vec2 p,float tip,float r,float s){ if(gP.w>.5){ vec3 c=mix(bA,bB,.30+.55*tip+r*.2)*mix(vec3(1.),vec3(.77,.66,.60),uNight); return mix(shadeOf(c),c*uSun,s); } return sward(p,.10+tip*.86,r,s); }
vec3 line(vec3 c,vec2 p,float a,float s){ return mix(c,mix(vec3(.80,.78,.62),vec3(.98,.95,.86),gP.w)*mix(uShade*1.35,uSun*.98,s),a); }`;
const head = `#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
`, tail = `
#include <colorspace_fragment>
}`;
const U = x => Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.lights), world, TERR, { uSun: mood.uSun, uShade: mood.uShade }, x);
export const TERR = { gA: { value: null }, gB: { value: null }, gDA: { value: null }, gDB: { value: null }, bA: { value: null }, bB: { value: null }, bDA: { value: null }, bDB: { value: null }, gWear: { value: null }, gP: { value: new THREE.Vector4() } };
export function buildPark(scene, tufts) {
  let seed = 11; const rnd = (a = 0, b = 1) => a + (b - a) * ((seed = (seed * 16807) % 2147483647) / 2147483647), O = new THREE.Object3D(), V = (...a) => new THREE.Vector3(...a);
  const g = new THREE.PlaneGeometry(130, 42); g.rotateX(-Math.PI / 2); g.translate(0, 0, 8); const gm = new THREE.Mesh(g, new THREE.ShaderMaterial({ lights: true, uniforms: U(), vertexShader: `#include <common>
#include <shadowmap_pars_vertex>
varying vec3 vW; void main(){ vec3 transformed=position; vec3 transformedNormal=normalMatrix*vec3(0.,1.,0.); vec4 worldPosition=modelMatrix*vec4(position,1.); vW=worldPosition.xyz;
#include <shadowmap_vertex>
gl_Position=projectionMatrix*viewMatrix*worldPosition; }`, fragmentShader: `${head}varying vec3 vW; ${paint}
void main(){ vec2 p=vW.xz; float n=vn(vec3(p*30.,1.)),sh=smoothstep(.45,.55,getShadowMask()+(n-.5)*.4); float s=sunny(p)*sh; float t=.02+.75*smoothstep(.35,.8,vn(vec3(p*vec2(46.,17.),6.)))*(.4+n); if(gP.w>.5){ float rp=sin(p.y*7.+vn(vec3(p*.7,2.))*9.)*.5+.5; t=.30+.30*n+.22*rp*smoothstep(.3,.7,vn(vec3(p*.35,8.)))-.45*smoothstep(.72,.86,vn(vec3(p*3.1,4.)))*(.5+n); } vec3 c=ground(p,t,s); gl_FragColor=vec4(line(c,p,chalk(p)*.92,s),1.);${tail}` })); gm.receiveShadow = true; scene.add(gm);
  // grass blades live in a patch that wraps around the camera, so a small number covers the whole park
  const pos = [], tip = []; for (let i = 0; i < 5; i++) { const x = (i - 2) * .024, z = .03 * ((i * 3) % 5 - 2) / 2, h = .085 + .040 * ((i * 7) % 5) / 2, l = x * 1.9 + .02 * ((i * 2) % 3 - 1), w = .0155, m = .55; pos.push(x - w, 0, z, x + w, 0, z, x + (l - x) * .38 + w * .72, h * m, z, x - w, 0, z, x + (l - x) * .38 + w * .72, h * m, z, x + (l - x) * .38 - w * .72, h * m, z, x + (l - x) * .38 - w * .72, h * m, z, x + (l - x) * .38 + w * .72, h * m, z, l, h, z + .012 * (i % 2 ? 1 : -1)); tip.push(0, 0, m, 0, m, m, m, m, 1); }
  const b = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); b.setAttribute('tip', new THREE.Float32BufferAttribute(tip, 1)); const focus = { value: new THREE.Vector2() }, SX = 44, SZ = 25;
  const m = new THREE.InstancedMesh(b, new THREE.ShaderMaterial({ lights: true, side: THREE.DoubleSide, uniforms: U({ uFocus: focus }), vertexShader: `#include <common>
#include <shadowmap_pars_vertex>
attribute float tip; varying vec2 vR; varying float vT,vR2,vG; uniform vec2 uFocus; ${paint}
void main(){ vec3 i0=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz, d=(instanceMatrix*vec4(position,1.)).xyz-i0; vec2 S=vec2(${SX}.,${SZ}.); vec3 root=vec3(0.); root.xz=mod(i0.xz-uFocus+S*.5,S)-S*.5+uFocus; float wild=cutgrass(root.xz), cl=vn(vec3(root.xz*.9,21.)); float keep=mix(1.,smoothstep(.0,.08,vn(vec3(root.xz*.55,33.))-mix(.74,.50,wild)),gP.w)*step(-12.45,root.z);
 vR2=fract(i0.x*7.13+i0.z*3.7); d.y*=keep*(1.-.72*chalk(root.xz))*mix(gP.y,mix(gP.y,gP.z,.45),wild)*(.62+.85*cl)*mix(.62+.72*smoothstep(.40,.66,vn(vec3(root.xz*vec2(.62,1.05),44.))+wild*.14+(vR2-.5)*.10),1.,gP.w); d.xz*=mix(1.,1.35,wild)*mix(1.,1.5,gP.w); float lean=(vn(vec3(root.xz*.45,5.))-.5)*1.5; d.x+=lean*d.y; float w=sin(uTime*1.7+root.x*1.3+root.z*.9)+.5*sin(uTime*3.1+root.x*4.); float gu=smoothstep(.35,.75,vn(vec3(root.x*.22-uTime*.55,root.z*.30,3.))); d.x+=tip*tip*(w*.012+gu*.045*(.6+.4*sin(uTime*5.+root.x*2.)))*mix(1.,1.6,wild); vG=gu; vR=root.xz; vT=tip; vec3 transformed=root; vec3 transformedNormal=normalMatrix*vec3(0.,1.,0.); vec4 worldPosition=vec4(root,1.);
#include <shadowmap_vertex>
gl_Position=projectionMatrix*viewMatrix*vec4(root+d,1.); }`, fragmentShader: `${head}varying vec2 vR; varying float vT,vR2,vG; ${paint}
void main(){ float sh=smoothstep(.4,.6,getShadowMask()); float s=sunny(vR)*sh; gl_FragColor=vec4(line(grass(vR,vT,min(1.,vR2+vG*.30),s),vR,chalk(vR)*.55*vT,s),1.);${tail}` }), tufts);
  for (let i = 0; i < tufts; i++) { O.position.set(rnd(0, SX), 0, rnd(0, SZ)); O.rotation.y = rnd(-.9, .9); const s = rnd(.6, 1.3); O.scale.set(s, s * rnd(.7, 1.25), s); O.updateMatrix(); m.setMatrixAt(i, O.matrix); } m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
  // flowers off the pitch
  const fg = new THREE.CircleGeometry(.03, 5); fg.rotateX(-.9); const F = 1100, fm = new THREE.InstancedMesh(fg, new THREE.ShaderMaterial({ side: 2, uniforms: { ...world, ...TERR, uSun: mood.uSun, uShade: mood.uShade }, vertexShader: `varying vec3 vC; varying vec2 vR; void main(){ vC=instanceColor; vR=(instanceMatrix*vec4(0.,0.,0.,1.)).xz; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }`, fragmentShader: `#include <common>
varying vec3 vC; varying vec2 vR; ${paint} void main(){ gl_FragColor=vec4(vC*mix(uShade*1.2,uSun,sunny(vR)),1.);${tail}` }), F), cs = ['#f6efdc', '#f6efdc', '#f2a93b', '#f3d25a', '#d9a3c4'].map(c => new THREE.Color(c)); let cx = 0, cz = 0;
  for (let i = 0; i < F; i++) { if (i % 8 === 0) { const side = rnd() < .75; cx = side ? rnd(-26, 26) : (rnd() < .5 ? -1 : 1) * rnd(14, 20); cz = side ? (rnd() < .8 ? -1 : 1) * rnd(8.9, 12.2) : rnd(-9, 9); } let x = cx + rnd(-.6, .6), z = cz + rnd(-.4, .4); if (Math.abs(x) < L + .6 && Math.abs(z) < W + .7) z = Math.sign(z) * (W + .8); if (i % 9 === 4) { x = rnd(-13, 13); z = rnd(-8, 8); } O.position.set(x, i % 9 === 4 ? .10 : rnd(.14, .30), z); O.rotation.y = 0; O.scale.setScalar(rnd(.8, 1.7)); O.updateMatrix(); fm.setMatrixAt(i, O.matrix); fm.setColorAt(i, cs[i % 5]); } fm.frustumCulled = false; scene.add(fm);
  const solid = (geos, color, opts = {}, lw = 1.5) => { const q = mergeGeometries(geos.map(x => x.index ? x.toNonIndexed() : x)), a = new THREE.Mesh(q, toon(color, { rim: .4, ...opts })), l = new THREE.Mesh(opts.lineGeo ? mergeGeometries(opts.lineGeo) : q, ink('#1d1512', lw)); a.castShadow = opts.cast !== false; a.receiveShadow = true; scene.add(a, l); a.pair = [a, l]; return a; };
  const tube = (a, b2, r = .05, n = 8) => { const A = V(...a), B = V(...b2), q = new THREE.CylinderGeometry(r, r, A.distanceTo(B), n); q.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize())); A.add(B).multiplyScalar(.5); return q.translate(A.x, A.y, A.z); };
  const box = (x, y, z, w, h, d, ry = 0) => new THREE.BoxGeometry(w, h, d).rotateY(ry).translate(x, y, z);
  // goals
  const nets = []; for (const s of [-1, 1]) {
    const x = s * L, e = s * (L + depth), fr = solid([tube([x, 0, -goalW], [x, goalH, -goalW], .06), tube([x, 0, goalW], [x, goalH, goalW], .06), tube([x, goalH, -goalW - .06], [x, goalH, goalW + .06], .06), tube([x, goalH, -goalW], [e, .05, -goalW], .03), tube([x, goalH, goalW], [e, .05, goalW], .03), tube([e, .04, -goalW], [e, .04, goalW], .03), tube([x, .04, -goalW], [e, .04, -goalW], .03), tube([x, .04, goalW], [e, .04, goalW], .03)], '#f3ecdc').pair;
    const c = new Net(s), g = new THREE.BufferGeometry(), at = new THREE.BufferAttribute(c.p, 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', at); g.setIndex(c.E);
    const net = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, uniforms: { uS: mood.uSun }, vertexShader: 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform vec3 uS; void main(){ gl_FragColor=vec4(vec3(.93,.91,.82)*uS*.95,.72);
#include <colorspace_fragment>
}` })); net.frustumCulled = false; scene.add(net); nets.push({ c, at }); }
  return { grass: m, terrain(c) { const G = c.ground; for (const [k, f] of [['gA'], ['gB'], ['gDA'], ['gDB'], ['bA', 'gA'], ['bB', 'gB'], ['bDA', 'gDA'], ['bDB', 'gDB']]) TERR[k].value = new THREE.Color(G[k] || G[f]); TERR.gWear.value = new THREE.Color(G.wear); TERR.gP.value.set(G.wearK, G.blade, G.wild, G.sand); const cc = c.petals.map(q => new THREE.Color(q)); for (let i = 0; i < F; i++) fm.setColorAt(i, cc[(i >> 3) % 3 ? i % cc.length : 0]); fm.instanceColor.needsUpdate = true; }, focus: focus.value, step(dt, b) { nets.forEach((n, i) => { if (dt > 0 && n.c.step(dt, b && b.x > 0 === !!i ? b : null)) n.at.needsUpdate = true; }); }, hit(x, y, z, v) { nets[x > 0 ? 1 : 0].c.knock(x, y, z, v); } };
}
