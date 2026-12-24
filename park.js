// The park: meadow pitch, chalk, goals with moving nets, fence, trees and benches.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mood, toon, ink } from './toon.js';
import { world, light } from './look.js';
import { PITCH } from './sim.js';
import { Net } from './netcloth.js';
// the shader's noise, for sums we only want to do once
const fr = x => x - Math.floor(x), h31 = (x, y, z) => { x = fr(x * .3183099 + .1) * 17; y = fr(y * .3183099 + .1) * 17; z = fr(z * .3183099 + .1) * 17; return fr(x * y * z * (x + y + z)); }, mx = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const vn = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let a = x - i, b = y - j, c = z - k; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c); return mx(mx(mx(h31(i, j, k), h31(i + 1, j, k), a), mx(h31(i, j + 1, k), h31(i + 1, j + 1, k), a), b), mx(mx(h31(i, j, k + 1), h31(i + 1, j, k + 1), a), mx(h31(i, j + 1, k + 1), h31(i + 1, j + 1, k + 1), a), b), c); };
const chalkAt = (x, y) => { const a = Math.abs(x), b = Math.abs(y); let d = 9; if (b < W + .05) { d = Math.min(Math.abs(a - L), a); if (b < 3.4) d = Math.min(d, Math.abs(a - L + 3.2)); } if (a < L + .05) { d = Math.min(d, Math.abs(b - W)); if (a > L - 3.2) d = Math.min(d, Math.abs(b - 3.4)); } const r = Math.hypot(x, y); d = Math.min(d, Math.abs(r - 2.2), Math.max(r - .07, 0)); return d > .09 ? 0 : sm(.058, .034, d + (vn(x * 24, y * 24, 0) - .5) * .03) * (.6 + .4 * vn(x * 6, y * 6, 9)); };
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
void main(){ vec2 p=vW.xz; float n=vn(vec3(p*30.,1.)),sh=smoothstep(.45,.55,getShadowMask()+(n-.5)*.4); float s=sunny(p)*sh; float t=.02+.75*smoothstep(.35,.8,vn(vec3(p*vec2(46.,17.),6.)))*(.4+n); if(gP.w>.5){ float rp=sin(p.y*7.+vn(vec3(p*.7,2.))*9.)*.5+.5; t=.30+.30*n+.22*rp*smoothstep(.3,.7,vn(vec3(p*.35,8.)))-.45*smoothstep(.72,.86,vn(vec3(p*3.1,4.)))*(.5+n); } vec3 c=ground(p,t,s); gl_FragColor=vec4(line(c,p,chalk(p)*.92,s),1.);${tail}` })); gm.receiveShadow = true; gm.renderOrder = -2; scene.add(gm);
  // every tuft has a fixed place. Its height, lean and chalk are worked out once a town; patches off screen are never drawn
  const blades = small => { const pos = [], tip = []; for (let i = 0; i < 5; i++) { const x = (i - 2) * .024, z = .03 * ((i * 3) % 5 - 2) / 2, h = .085 + .040 * ((i * 7) % 5) / 2, l = x * 1.9 + .02 * ((i * 2) % 3 - 1), w = small ? .019 : .0155, m = .55, end = z + .012 * (i % 2 ? 1 : -1); if (small) { pos.push(x - w, 0, z, x + w, 0, z, l, h, end); tip.push(0, 0, 1); continue; } const a = x + (l - x) * .38 + w * .72, b = x + (l - x) * .38 - w * .72; pos.push(x - w, 0, z, x + w, 0, z, a, h * m, z, x - w, 0, z, a, h * m, z, b, h * m, z, b, h * m, z, a, h * m, z, l, h, end); tip.push(0, 0, m, 0, m, m, m, m, 1); } return [new THREE.Float32BufferAttribute(pos, 3), new THREE.Float32BufferAttribute(tip, 1)]; };
  const NEAR = blades(false), FAR = blades(true), focus = { value: new THREE.Vector2() }, CX = 6.8, CZ = 6.75, NXC = 10, NZC = 4, each = Math.round(tufts / 1100 * CX * CZ), patches = [], m = new THREE.Group(); let dense = 1;
  const gmat = new THREE.ShaderMaterial({ lights: true, side: THREE.DoubleSide, uniforms: U({}), vertexShader: `#include <common>
#include <shadowmap_pars_vertex>
attribute float tip; attribute vec4 aI,aJ; varying vec2 vR; varying float vT,vR2,vG,vS,vK; ${paint}
void main(){ float c=cos(aI.z),sn=sin(aI.z),wild=fract(aJ.z)*1.02; vec3 q=vec3((c*position.x+sn*position.z)*aI.w,position.y*aJ.x,(c*position.z-sn*position.x)*aI.w); vec3 root=vec3(aI.x,0.,aI.y);
 q.x+=aJ.y*q.y; float w=sin(uTime*1.7+root.x*1.3+root.z*.9)+.5*sin(uTime*3.1+root.x*4.); float gu=smoothstep(.45,.95,.5+.28*sin(root.x*.55-uTime*1.5+1.3*sin(root.z*.45))+.22*sin(root.x*.21-uTime*.8+root.z*.6)); q.x+=tip*tip*(w*.012+gu*.045*(.6+.4*sin(uTime*5.+root.x*2.)))*(1.+.6*wild);
 vG=gu; vR=root.xz; vT=tip; vR2=aJ.w; vK=floor(aJ.z)/16.; vS=smoothstep(.435,.495,land(vR).r+(vR2-.5)*.10); vec3 transformed=root; vec3 transformedNormal=normalMatrix*vec3(0.,1.,0.); vec4 worldPosition=vec4(root,1.);
#include <shadowmap_vertex>
gl_Position=projectionMatrix*viewMatrix*vec4(root+q,1.); }`, fragmentShader: `${head}varying vec2 vR; varying float vT,vR2,vG,vS,vK; ${paint}
void main(){ float sh=smoothstep(.4,.6,getShadowMask()); float s=vS*sh; gl_FragColor=vec4(line(grass(vR,vT,min(1.,vR2+vG*.30),s),vR,vK*.55*vT,s),1.);${tail}` });
  for (let i = 0; i < NXC; i++) for (let j = 0; j < NZC; j++) { const g = new THREE.InstancedBufferGeometry(), [p, t] = j === 0 ? FAR : NEAR, A = new THREE.InstancedBufferAttribute(new Float32Array(each * 4), 4), B = new THREE.InstancedBufferAttribute(new Float32Array(each * 4), 4), x0 = (i - NXC / 2) * CX, z0 = -12.45 + j * CZ; g.setAttribute('position', p); g.setAttribute('tip', t); g.setAttribute('aI', A); g.setAttribute('aJ', B); g.boundingSphere = new THREE.Sphere(V(x0 + CX / 2, .1, z0 + CZ / 2), Math.hypot(CX, CZ) / 2 + .15); const q = new THREE.Mesh(g, gmat); q.receiveShadow = true; q.renderOrder = -4 + (NZC - j) * .25; m.add(q); patches.push({ g, A, B, x0, z0, n: 0, sd: 1 + i * 97 + j * 1301 }); }
  scene.add(m);
  function sow() { const P = TERR.gP.value, sand = P.w; for (const c of patches) { let sd = c.sd * 7919, n = 0; const rn = (a = 0, b = 1) => a + (b - a) * ((sd = (sd * 16807) % 2147483647) / 2147483647); for (let k = 0; k < each; k++) { const x = c.x0 + rn(0, CX), z = c.z0 + rn(0, CZ), rot = rn(-.9, .9), s = rn(.6, 1.3), tall = s * rn(.7, 1.25), r2 = rn(); const wild = sm(0, .5, Math.max(Math.abs(x) - L - .4, Math.abs(z) - W - .4)), kp = mx(1, sm(0, .08, vn(x * .55, z * .55, 33) - mx(.74, .50, wild)), sand); if (kp < .06) continue; const ch = chalkAt(x, z), cl = vn(x * .9, z * .9, 21), sy = tall * kp * (1 - .72 * ch) * mx(P.y, mx(P.y, P.z, .45), wild) * (.62 + .85 * cl) * mx(.62 + .72 * sm(.40, .66, vn(x * .62, z * 1.05, 44) + wild * .14 + (r2 - .5) * .10), 1, sand); c.A.setXYZW(n, x, z, rot, s * mx(1, 1.35, wild) * mx(1, 1.5, sand)); c.B.setXYZW(n, sy, (vn(x * .45, z * .45, 5) - .5) * 1.5, Math.round(ch * 16) + wild * .98, r2); n++; } c.n = n; c.g.instanceCount = Math.floor(n * dense); c.A.needsUpdate = c.B.needsUpdate = true; } }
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
  return { grass: m, terrain(c) { const G = c.ground; for (const [k, f] of [['gA'], ['gB'], ['gDA'], ['gDB'], ['bA', 'gA'], ['bB', 'gB'], ['bDA', 'gDA'], ['bDB', 'gDB']]) TERR[k].value = new THREE.Color(G[k] || G[f]); TERR.gWear.value = new THREE.Color(G.wear); TERR.gP.value.set(G.wearK, G.blade, G.wild, G.sand); const cc = c.petals.map(q => new THREE.Color(q)); for (let i = 0; i < F; i++) fm.setColorAt(i, cc[(i >> 3) % 3 ? i % cc.length : 0]); fm.instanceColor.needsUpdate = true; sow(); }, density(k) { dense = k; for (const c of patches) c.g.instanceCount = Math.floor(c.n * k); }, focus: focus.value, step(dt, b, real) { if (real) { nets.forEach((n, i) => { if (real.readNet(i, n.c.p)) { n.at.needsUpdate = true; n.real = true; } }); return; } for (const n of nets) if (n.real) { n.real = false; n.c.p.set(n.c.r); n.c.o.set(n.c.r); n.c.awake = 0; n.at.needsUpdate = true; } nets.forEach((n, i) => { if (dt > 0 && n.c.step(dt, b && b.x > 0 === !!i ? b : null)) n.at.needsUpdate = true; }); }, hit(x, y, z, v) { nets[x > 0 ? 1 : 0].c.knock(x, y, z, v); } };
}
