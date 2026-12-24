// Impact: hand-drawn dust puffs, a flash where the foot meets the ball, and a tap in the hand on phones that allow it.
import * as THREE from 'three';
import { world } from './look.js';
import { mood, noise } from './toon.js';
const N = 72, F = 5;
export function makeFx(S) {
  const quad = new THREE.PlaneGeometry(1, 1), inst = (n, names) => { const g = new THREE.InstancedBufferGeometry(); g.index = quad.index; g.setAttribute('position', quad.attributes.position); g.instanceCount = n; for (const [k, s] of names) { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } return g; };
  const pg = inst(N, [['aP', 4], ['aL', 2], ['aC', 3]]), U = { ...world, uSun: mood.uSun, uShade: mood.uShade };
  const puffs = new THREE.Mesh(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: 'attribute vec4 aP; attribute vec2 aL; attribute vec3 aC; varying vec2 u; varying vec2 vL; varying vec3 vC; void main(){ u=position.xy*2.; vL=aL; vC=aC; vec4 mv=viewMatrix*vec4(aP.xyz,1.); mv.xy+=position.xy*aP.w; mv.z+=.12; gl_Position=projectionMatrix*mv; }',
    fragmentShader: `varying vec2 u,vL; varying vec3 vC; uniform vec3 uSun,uShade; ${noise}
void main(){ float k=vL.x, a=atan(u.y,u.x), r=length(u)*(1.+.24*(vn(vec3(cos(a)*1.7+vL.y,sin(a)*1.7,vL.y*3.+k*.7))-.5)*2.); if(r>.96) discard; float h=length(u-vec2(.46,.40)*(1.-k*.35))+.20*(vn(vec3(u*2.4,vL.y+k))-.5); float hole=smoothstep(.22,1.,k)*1.62; if(h<hole) discard;
 float ink=max(smoothstep(.80,.84,r),smoothstep(hole+.13,hole+.09,h)*step(.03,hole)); float lit=step(.02,dot(u,vec2(-.55,.75))+.25*(vn(vec3(u*3.,vL.y))-.5)); vec3 c=mix(vC*uShade*1.7,vC*uSun,lit); gl_FragColor=vec4(mix(c,vC*uShade*.42,ink),1.);
#include <colorspace_fragment>
}` })); puffs.frustumCulled = false; puffs.renderOrder = 3; S.add(puffs);
  const fg = inst(F, [['aP', 4], ['aL', 2]]), flash = new THREE.Mesh(fg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { uNz: world.uNz }, vertexShader: 'attribute vec4 aP; attribute vec2 aL; varying vec2 u,vL; void main(){ float c=cos(aL.y),s=sin(aL.y); u=position.xy*2.; vL=aL; vec4 mv=viewMatrix*vec4(aP.xyz,1.); mv.xy+=mat2(c,s,-s,c)*position.xy*aP.w; gl_Position=projectionMatrix*mv; }',
    fragmentShader: `varying vec2 u,vL; ${noise}
void main(){ float k=vL.x; if(k<=0.) discard; float a=atan(u.y,u.x), n=9., f=abs(fract(a/6.2832*n)-.5)*2., len=mix(.34,.95,pow(f,1.6))*(.72+.5*vn(vec3(floor(a/6.2832*n+.5)*3.,vL.y,1.))); float r=length(u), o=mix(.0,.95,smoothstep(.45,1.,k)); if(r>len||r<len*o) discard; vec3 c=r>len*.80?vec3(.02,.012,.01):r>len*.50?vec3(.96,.62,.05):vec3(1.,.97,.82); gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` })); flash.frustumCulled = false; flash.renderOrder = 6; S.add(flash);
  const P = Array.from({ length: N }, () => ({ l: 9, d: 1 })), Q = Array.from({ length: F }, () => ({ l: 9, d: 1 })); let pi = 0, fi = 0; const col = new THREE.Color('#d9c79a');
  const puff = (x, y, z, vx, vy, vz, s, d = .5, c = col) => { const p = P[pi++ % N]; Object.assign(p, { l: 0, d, x, y, z, vx, vy, vz, s, r: c.r, g: c.g, b: c.b, q: Math.random() * 40 }); };
  return { col, puff,
    dust(x, z, n, v, s = .34, dx = 0, dz = 0) { for (let i = 0; i < n; i++) { const a = i / n * 6.28 + Math.random(), q = v * (.4 + Math.random() * .7); puff(x + Math.cos(a) * .08, .10 + Math.random() * .06, z + Math.sin(a) * .08, Math.cos(a) * q + dx, .35 + Math.random() * .7, Math.sin(a) * q * .7 + dz, s * (.6 + Math.random() * .7), .34 + Math.random() * .30); } },
    flash(x, y, z, s = 1) { Object.assign(Q[fi++ % F], { l: 0, d: .15, x, y, z, s, q: Math.random() * 6 }); },
    step(dt) { const A = pg.attributes, B = fg.attributes; for (let i = 0; i < N; i++) { const p = P[i]; if (p.l < p.d) { p.l += dt; const e = Math.exp(-4.5 * dt); p.vx *= e; p.vz *= e; p.vy *= e; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const k = Math.min(1, p.l / p.d), g = 1 - Math.pow(1 - Math.min(1, k * 2.6), 3); A.aP.setXYZW(i, p.x, p.y, p.z, p.s * (.45 + .75 * g)); A.aL.setXY(i, k, p.q); A.aC.setXYZ(i, p.r, p.g, p.b); } else A.aP.setXYZW(i, 0, -9, 0, 0); } for (const k in A) if (k[0] === 'a') A[k].needsUpdate = true; for (let i = 0; i < F; i++) { const p = Q[i]; if (p.l < p.d) { p.l += dt; B.aP.setXYZW(i, p.x, p.y, p.z, p.s); B.aL.setXY(i, Math.min(1, .05 + p.l / p.d), p.q); } else B.aP.setXYZW(i, 0, -9, 0, 0); } B.aP.needsUpdate = B.aL.needsUpdate = true; } };
}
let tapEl = null; export function buzz(ms = 12) { // Android vibrates; recent iPhones only give a light tap through a switch control
  try { if (navigator.vibrate) return navigator.vibrate(ms); if (!matchMedia('(pointer:coarse)').matches) return; if (!tapEl) { tapEl = document.createElement('label'); tapEl.style.cssText = 'position:fixed;left:-99px;opacity:0;pointer-events:none'; tapEl.setAttribute('aria-hidden', 'true'); tapEl.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.append(tapEl); } tapEl.click(); } catch (e) {} }
