// The park: meadow pitch, chalk, goals with moving nets, fence, trees and benches.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { mood, toon, ink } from './toon.js'
import { world, light } from './look.js'
import { PITCH } from './sim.js'
const { L, W, goalW, goalH, depth, wallX, wallZ } = PITCH
const paint = `${light}
uniform float uTime,uNight; uniform vec3 uSun;
float chalk(vec2 p){ vec2 q=abs(p); float d=9.; if(q.y<${W}.+.05) { d=min(abs(q.x-${L}.),q.x); if(q.y<3.4) d=min(d,abs(q.x-${L - 3.2})); } if(q.x<${L}.+.05){ d=min(d,abs(q.y-${W}.)); if(q.x>${L - 3.2}) d=min(d,abs(q.y-3.4)); } float r=length(p); d=min(d,abs(r-2.2)); d=min(d,max(r-.07,0.)); return smoothstep(.058,.034,d+(vn(vec3(p*24.,0.))-.5)*.03)*(.6+.4*vn(vec3(p*6.,9.)));}
float cutgrass(vec2 p){ vec2 q=abs(p); return smoothstep(.0,.5,max(q.x-${L}.4,q.y-${W}.4)); }
vec3 grass(vec2 p,float tip,float sh){ float s=sunny(p)*sh, v,k,wear; vec4 g=land(p); v=g.g; k=g.b; wear=g.a; vec2 q=abs(p);
 vec3 lit=mix(vec3(.17,.30,.030),vec3(.60,.62,.085),clamp(v*.45+tip*.62,0.,1.)); lit=mix(lit,vec3(.30,.45,.045),k*.35); lit*=mix(.93,1.06,step(.5,fract(p.x/5.2+.5))); lit=mix(lit,vec3(.52,.42,.17),wear*.38*(1.-tip));
 vec3 dk=mix(vec3(.022,.075,.040),vec3(.060,.155,.060),v*.5+tip*.55); vec3 c=mix(dk,lit,s); c*=mix(1.,.72,smoothstep(3.,11.,max(q.x-14.,q.y-9.))); return c*mix(vec3(1.),vec3(.16,.26,.62),uNight);}
vec3 line(vec3 c,vec2 p,float a,float s){ return mix(c,vec3(.80,.78,.62)*mix(vec3(.34,.42,.44),vec3(1.),s)*mix(vec3(1.),vec3(.30,.40,.75),uNight),a); }`
const head = `#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
`,
  tail = `
#include <colorspace_fragment>
}`
const U = (x) => Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.lights), world, { uSun: mood.uSun }, x)
export function buildPark(scene, tufts) {
  let seed = 11
  const rnd = (a = 0, b = 1) => a + (b - a) * ((seed = (seed * 16807) % 2147483647) / 2147483647),
    O = new THREE.Object3D(),
    V = (...a) => new THREE.Vector3(...a)
  const g = new THREE.PlaneGeometry(90, 70)
  g.rotateX(-Math.PI / 2)
  const gm = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      lights: true,
      uniforms: U(),
      vertexShader: `#include <common>
#include <shadowmap_pars_vertex>
varying vec3 vW; void main(){ vec3 transformed=position; vec3 transformedNormal=normalMatrix*vec3(0.,1.,0.); vec4 worldPosition=modelMatrix*vec4(position,1.); vW=worldPosition.xyz;
#include <shadowmap_vertex>
gl_Position=projectionMatrix*viewMatrix*worldPosition; }`,
      fragmentShader: `${head}varying vec3 vW; ${paint}
void main(){ vec2 p=vW.xz; float n=vn(vec3(p*30.,1.)),sh=smoothstep(.45,.55,getShadowMask()+(n-.5)*.4); vec3 c=grass(p,.02+.75*smoothstep(.35,.8,vn(vec3(p*vec2(46.,17.),6.)))*(.4+n),sh); gl_FragColor=vec4(line(c,p,chalk(p)*.92,sunny(p)*sh),1.);${tail}`,
    })
  )
  gm.receiveShadow = true
  scene.add(gm)
  // grass blades live in a patch that wraps around the camera, so a small number covers the whole park
  const pos = [],
    tip = []
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26 + 0.3,
      r = 0.018 * (i % 3),
      x = Math.cos(a) * r,
      z = Math.sin(a) * r,
      h = 0.055 + (0.022 * ((i * 7) % 5)) / 2,
      l = (i - 2) * 0.017
    pos.push(x - 0.0085, 0, z, x + 0.0085, 0, z, x + l, h, z + 0.012 * (i % 2 ? 1 : -1))
    tip.push(0, 0, 1)
  }
  const b = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  b.setAttribute('tip', new THREE.Float32BufferAttribute(tip, 1))
  const focus = { value: new THREE.Vector2() },
    SX = 26,
    SZ = 21
  const m = new THREE.InstancedMesh(
    b,
    new THREE.ShaderMaterial({
      lights: true,
      side: THREE.DoubleSide,
      uniforms: U({ uFocus: focus }),
      vertexShader: `#include <common>
#include <shadowmap_pars_vertex>
attribute float tip; varying vec2 vR; varying float vT; uniform vec2 uFocus; ${paint}
void main(){ vec3 i0=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz, d=(instanceMatrix*vec4(position,1.)).xyz-i0; vec2 S=vec2(${SX}.,${SZ}.); vec3 root=vec3(0.); root.xz=mod(i0.xz-uFocus+S*.5,S)-S*.5+uFocus; float wild=cutgrass(root.xz);
 d.y*=(1.-.72*chalk(root.xz))*mix(.74,1.75,wild); d.xz*=mix(1.,1.3,wild); float w=sin(uTime*1.7+root.x*1.3+root.z*.9)+.5*sin(uTime*3.1+root.x*4.); d.x+=tip*w*.012; vR=root.xz; vT=tip; vec3 transformed=root; vec3 transformedNormal=normalMatrix*vec3(0.,1.,0.); vec4 worldPosition=vec4(root,1.);
#include <shadowmap_vertex>
gl_Position=projectionMatrix*viewMatrix*vec4(root+d,1.); }`,
      fragmentShader: `${head}varying vec2 vR; varying float vT; ${paint}
void main(){ float sh=smoothstep(.4,.6,getShadowMask()); gl_FragColor=vec4(line(grass(vR,vT,sh),vR,chalk(vR)*.55*vT,sunny(vR)*sh),1.);${tail}`,
    }),
    tufts
  )
  for (let i = 0; i < tufts; i++) {
    O.position.set(rnd(0, SX), 0, rnd(0, SZ))
    O.rotation.y = rnd(-0.9, 0.9)
    const s = rnd(0.6, 1.3)
    O.scale.set(s, s * rnd(0.7, 1.25), s)
    O.updateMatrix()
    m.setMatrixAt(i, O.matrix)
  }
  m.receiveShadow = true
  m.frustumCulled = false
  scene.add(m)
  // flowers off the pitch
  const fg = new THREE.CircleGeometry(0.03, 5)
  fg.rotateX(-0.9)
  const F = 700,
    fm = new THREE.InstancedMesh(
      fg,
      new THREE.ShaderMaterial({
        side: 2,
        uniforms: { ...world, uSun: mood.uSun },
        vertexShader: `varying vec3 vC; varying vec2 vR; void main(){ vC=instanceColor; vR=(instanceMatrix*vec4(0.,0.,0.,1.)).xz; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }`,
        fragmentShader: `#include <common>
varying vec3 vC; varying vec2 vR; ${paint} void main(){ gl_FragColor=vec4(vC*mix(vec3(.42,.46,.55),vec3(1.),sunny(vR))*mix(vec3(1.),vec3(.3,.4,.8),uNight),1.);${tail}`,
      }),
      F
    ),
    cs = ['#f6efdc', '#f6efdc', '#f2a93b', '#f3d25a', '#d9a3c4'].map((c) => new THREE.Color(c))
  let cx = 0,
    cz = 0
  for (let i = 0; i < F; i++) {
    if (i % 8 === 0) {
      const side = rnd() < 0.75
      cx = side ? rnd(-19, 19) : (rnd() < 0.5 ? -1 : 1) * rnd(14, 20)
      cz = side ? (rnd() < 0.55 ? -1 : 1) * rnd(8.9, 13.5) : rnd(-9, 9)
    }
    let x = cx + rnd(-0.6, 0.6),
      z = cz + rnd(-0.4, 0.4)
    if (Math.abs(x) < L + 0.6 && Math.abs(z) < W + 0.7) z = Math.sign(z) * (W + 0.8)
    O.position.set(x, rnd(0.08, 0.15), z)
    O.rotation.y = 0
    O.scale.setScalar(rnd(0.6, 1.2))
    O.updateMatrix()
    fm.setMatrixAt(i, O.matrix)
    fm.setColorAt(i, cs[i % 5])
  }
  fm.frustumCulled = false
  scene.add(fm)
  const solid = (geos, color, opts = {}, lw = 1.5) => {
    const q = mergeGeometries(geos.map((x) => (x.index ? x.toNonIndexed() : x))),
      a = new THREE.Mesh(q, toon(color, { rim: 0.4, ...opts })),
      l = new THREE.Mesh(opts.lineGeo ? mergeGeometries(opts.lineGeo) : q, ink('#1d1512', lw))
    a.castShadow = opts.cast !== false
    a.receiveShadow = true
    scene.add(a, l)
    return a
  }
  const tube = (a, b2, r = 0.05, n = 8) => {
    const A = V(...a),
      B = V(...b2),
      q = new THREE.CylinderGeometry(r, r, A.distanceTo(B), n)
    q.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize()))
    A.add(B).multiplyScalar(0.5)
    return q.translate(A.x, A.y, A.z)
  }
  const box = (x, y, z, w, h, d, ry = 0) => new THREE.BoxGeometry(w, h, d).rotateY(ry).translate(x, y, z)
  // goals
  const nets = []
  for (const s of [-1, 1]) {
    const x = s * L,
      e = s * (L + depth)
    solid(
      [
        tube([x, 0, -goalW], [x, goalH, -goalW], 0.06),
        tube([x, 0, goalW], [x, goalH, goalW], 0.06),
        tube([x, goalH, -goalW - 0.06], [x, goalH, goalW + 0.06], 0.06),
        tube([x, goalH, -goalW], [e, 0.05, -goalW], 0.03),
        tube([x, goalH, goalW], [e, 0.05, goalW], 0.03),
        tube([e, 0.04, -goalW], [e, 0.04, goalW], 0.03),
        tube([x, 0.04, -goalW], [e, 0.04, -goalW], 0.03),
        tube([x, 0.04, goalW], [e, 0.04, goalW], 0.03),
      ],
      '#f3ecdc'
    )
    const P = [],
      N = 24,
      M = 11,
      at = (i, j) => {
        const u = j / M,
          sag = Math.sin(u * Math.PI) * 0.1
        return [x + s * (depth * Math.pow(u, 0.62)), goalH * (1 - u) + 0.03, -goalW + (2 * goalW * i) / N]
      }
    for (let i = 0; i <= N; i++) for (let j = 0; j < M; j++) P.push(...at(i, j), ...at(i, j + 1))
    for (let j = 1; j <= M; j++) for (let i = 0; i < N; i++) P.push(...at(i, j), ...at(i + 1, j))
    for (const q of [-goalW, goalW]) {
      for (let i = 1; i < 7; i++) {
        const u = i / 7,
          xx = x + s * depth * u,
          t = Math.pow(u, 1 / 0.62)
        P.push(xx, 0.02, q, xx, goalH * (1 - t), q)
      }
      for (let j = 1; j < 9; j++) {
        const y = (goalH * j) / 9,
          u = Math.pow(1 - y / goalH, 0.62)
        P.push(x, y, q, x + s * depth * u, y, q)
      }
    }
    const net = new THREE.LineSegments(
      new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)),
      new THREE.ShaderMaterial({
        transparent: true,
        uniforms: { uHit: { value: V() }, uAmp: { value: 0 }, uTime: world.uTime, uS: mood.uSun },
        vertexShader: `uniform vec3 uHit; uniform float uAmp,uTime; void main(){ vec3 p=position; float d=length((p-uHit)*vec3(.5,1.,1.)); p.x+=${s}.*uAmp*exp(-d*d*2.2)+${s}.*uAmp*.15*sin(d*7.-uTime*22.)*exp(-d); p.z+=.008*sin(uTime*1.4+p.y*4.); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
        fragmentShader: `uniform vec3 uS; void main(){ gl_FragColor=vec4(vec3(.93,.91,.82)*uS*.95,.72);
#include <colorspace_fragment>
}`,
      })
    )
    net.frustumCulled = false
    scene.add(net)
    nets.push({ s, u: net.material.uniforms, v: 0 })
  }
  // low rope-and-post fence: it keeps the ball in play
  const posts = [],
    rails = [],
    X = wallX + 0.12,
    Z = wallZ + 0.12,
    seg = (x0, z0, x1, z1, n) => {
      for (let i = 0; i <= n; i++) {
        const t = i / n,
          x = x0 + (x1 - x0) * t,
          z = z0 + (z1 - z0) * t
        posts.push(new THREE.CylinderGeometry(0.055, 0.07, 0.52, 7).rotateZ(rnd(-0.05, 0.05)).translate(x, 0.25, z))
      }
      for (const y of [0.22, 0.42])
        for (let i = 0; i < n; i++) {
          const a = i / n,
            c = (i + 1) / n
          rails.push(tube([x0 + (x1 - x0) * a, y + rnd(-0.015, 0.015), z0 + (z1 - z0) * a], [x0 + (x1 - x0) * c, y + rnd(-0.015, 0.015), z0 + (z1 - z0) * c], 0.03, 6))
        }
    }
  seg(-X, -Z, X, -Z, 14)
  seg(-X, Z, X, Z, 14)
  for (const s of [-1, 1]) {
    seg(s * X, -Z, s * X, -goalW - 0.3, 4)
    seg(s * X, goalW + 0.3, s * X, Z, 4)
  }
  solid([...posts, ...rails], '#a87b4c', { rough: 0.5, scale: 9 }, 1.1)
  // trees: puffy masses with ragged leaf edges
  const leafs = [[], []],
    trunks = [],
    puff = (x, y, z, r, k) => {
      const q = new THREE.IcosahedronGeometry(r, 3),
        a = q.attributes.position,
        n = q.attributes.normal,
        v = V()
      for (let i = 0; i < a.count; i++) {
        v.fromBufferAttribute(a, i)
        const e = 1 + 0.09 * (Math.sin(v.x * 7 + v.y * 3 + x) * Math.sin(v.y * 8 + v.z * 4 + z) + Math.sin(v.z * 9 + v.x * 5))
        n.setXYZ(i, ...v.clone().normalize().toArray())
        a.setXYZ(i, v.x * e + x, v.y * e * 0.86 + y, v.z * e + z)
      }
      leafs[k].push(q)
    }
  ;[
    [-16, -13.5, 1.1],
    [-9.5, -14.8, 1.25],
    [-2.5, -13.6, 1.05],
    [4.2, -15.2, 1.3],
    [10.5, -13.4, 1.1],
    [16.5, -14.4, 1.2],
    [-19.5, -7, 1.15],
    [19.8, -7.5, 1.2],
    [-20.5, 1.5, 1.2],
    [20.6, 1, 1.15],
    [-19, 9, 1.1],
    [19.4, 9, 1.2],
    [-13, -19, 1.4],
    [0, -20, 1.4],
    [13, -19.5, 1.4],
  ].forEach(([x, z, k], j) => {
    trunks.push(new THREE.CylinderGeometry(0.17 * k, 0.3 * k, 2.9 * k, 8).translate(x, 1.4 * k, z))
    trunks.push(tube([x, 2 * k, z], [x + 0.9 * k, 3.1 * k, z + 0.2], 0.09 * k, 6))
    for (let i = 0; i < 9; i++) {
      const a = rnd(0, 6.28),
        r = rnd(0.2, 1.35) * k,
        h = rnd(0, 1.7) * k
      puff(x + Math.cos(a) * r, 3.1 * k + h, z + Math.sin(a) * r, rnd(0.75, 1.15) * k * (1.12 - h * 0.16), j % 2)
    }
  })
  // bushes hide the far edge
  for (let i = 0; i < 26; i++) {
    const x = -21 + i * 1.7 + rnd(-0.4, 0.4),
      z = -11.2 - rnd(0, 1.2)
    if (i % 5 === 2) continue
    puff(x, 0.35, z, rnd(0.55, 0.85), i % 2)
    puff(x + 0.6, 0.25, z + 0.25, rnd(0.4, 0.6), (i + 1) % 2)
  }
  solid(leafs[0], '#5b8f35', { rough: 1.3, scale: 3.6, rim: 0.5, tint: [0.62, 0.95, 0.72] }, 1.5)
  solid(leafs[1], '#7ea53a', { rough: 1.3, scale: 3.6, rim: 0.5, tint: [0.55, 0.9, 0.7] }, 1.5)
  solid(trunks, '#7b5a3c', { rough: 0.7, scale: 7 }, 1.3)
  // bench, bags, bottles
  const wood = [],
    bagA = [],
    bagB = [],
    bot = []
  for (const x of [-4.6, 5.2]) {
    for (const q of [0, 0.14, 0.28]) wood.push(box(x, 0.45, -9.55 - q, 1.7, 0.045, 0.11))
    wood.push(box(x, 0.7, -9.95, 1.7, 0.11, 0.045), box(x, 0.86, -9.97, 1.7, 0.11, 0.045))
    for (const q of [-0.68, 0.68]) wood.push(box(x + q, 0.22, -9.68, 0.07, 0.44, 0.42), box(x + q, 0.64, -9.97, 0.07, 0.5, 0.05))
  }
  const sack = (l, x, z, r) => {
    l.push(new THREE.SphereGeometry(r, 14, 10).scale(1.25, 0.95, 0.85).translate(x, r * 0.85, z))
    l.push(new THREE.TorusGeometry(r * 0.5, r * 0.09, 6, 14).translate(x, r * 1.65, z))
  }
  sack(bagA, -3.1, -9.5, 0.26)
  sack(bagB, -6.2, -9.55, 0.24)
  sack(bagB, 6.9, -9.5, 0.27)
  sack(bagA, 3.6, -9.6, 0.22)
  for (const x of [-2.4, -2.2, 4.1, 7.6]) bot.push(new THREE.CylinderGeometry(0.045, 0.045, 0.22, 8).translate(x, 0.12, -9.35))
  solid(wood, '#b98a55', { rough: 0.4 }, 1)
  solid(bagA, '#c9472f', {}, 1.1)
  solid(bagB, '#3a6f8f', {}, 1.1)
  solid(bot, '#f0e2b0', {}, 0.8)
  return {
    grass: m,
    focus: focus.value,
    step(dt) {
      for (const n of nets) {
        n.v += (-n.u.uAmp.value * 170 - n.v * 7) * dt
        n.u.uAmp.value += n.v * dt
      }
    },
    hit(x, y, z, v) {
      const n = nets[x > 0 ? 1 : 0]
      n.u.uHit.value.set(x, y, z)
      n.v += Math.min(7, v * 0.45)
    },
  }
}
