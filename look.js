// Players drawn cheaply: all parts of a kid are merged into one skinned mesh (1 draw + 1 ink line + 1 shadow).
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { mood, noise } from './toon.js'
export const world = { uTime: { value: 0 }, uNight: { value: 0 }, uMap: { value: null }, uSunDir: { value: new THREE.Vector3(-4.2, 5.2, 2.3).normalize() } }
export const light = `${noise}
uniform sampler2D uMap; vec4 land(vec2 p){ return texture2D(uMap,p/vec2(80.,60.)+.5); }   // baked once: shade, two colour noises, worn grass
float sunny(vec2 p){ return smoothstep(.47,.53,land(p).r+(vn(vec3(p*8.,2.))-.5)*.12);}`
export function bakeLand(renderer) {
  const t = new THREE.WebGLRenderTarget(1600, 1200, { depthBuffer: false }),
    s = new THREE.Scene(),
    c = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  s.add(
    new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        depthTest: false,
        blending: THREE.NoBlending,
        vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }',
        fragmentShader: `varying vec2 u; ${noise}
float fb(vec2 p){return vn(vec3(p,1.7))*.55+vn(vec3(p*2.3,4.1))*.28+vn(vec3(p*5.1,8.3))*.17;}
void main(){ vec2 p=(u-.5)*vec2(80.,60.),q=abs(p); float in_=1.-smoothstep(0.,2.5,max(q.x-12.5,q.y-7.)); float m=fb(p*vec2(.27,.38)+vec2(3.1,17.7))+.055*in_-.055*(1.-in_)-.10*smoothstep(7.5,12.,-p.y);
 float wear=smoothstep(.62,.8,vn(vec3(p*1.7,12.))+.35*exp(-dot(vec2(q.x-12.3,p.y),vec2(q.x-12.3,p.y))*.5)-.05); gl_FragColor=vec4(m,vn(vec3(p*3.3,5.)),vn(vec3(p*1.1,3.)),wear); }`,
      })
    )
  )
  renderer.setRenderTarget(t)
  renderer.render(s, c)
  renderer.setRenderTarget(null)
  world.uMap.value = t.texture
}
const SKIN = [1.52, 1.2, 1.0]
const LOOK = {
  // tint, [face, rough, scale, flat], rim
  skin: [SKIN, [0.6, 0.34, 26, 0], 1],
  white: [[1.3, 1.3, 1.3], [0.6, 0.3, 26, 0], 0],
  print: [[1, 1, 1], [0, 0.4, 26, 0], 0],
  hair: [[1.15, 1.1, 1.15], [0, 0.7, 34, 0], 1],
  shirt: [[1, 1, 1], [0, 0.44, 17, 0], 1],
  shorts: [[1, 1, 1], [0, 0.5, 17, 0], 1],
}
const FLAT = new Set(['skin_fold', 'ink', 'brow', 'iris', 'mouth', 'shirt_fold', 'shorts_fold']),
  LINED = new Set(['skin', 'hair', 'shirt', 'shorts', 'sock', 'shoe', 'sole', 'band', 'glove'])
let mat, line
function materials() {
  mat = new THREE.ShaderMaterial({
    lights: true,
    uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.lights), mood, world),
    vertexShader: `#include <common>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
attribute vec3 aCol,aTint; attribute vec4 aK; attribute float aR; varying vec3 vN,vV,vP,vC,vT,vW; varying vec4 vK; varying float vR;
void main(){ vec3 objectNormal=normal; vP=position; vC=aCol; vT=aTint; vK=aK; vR=aR;
 if(aK.x>0.&&position.y>1.215) objectNormal=normalize(mix(normal,normalize((position-vec3(0.,1.315,-.03))*vec3(1.,.55,1.)),aK.x));
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
#include <project_vertex>
#include <worldpos_vertex>
#include <shadowmap_vertex>
 vW=(modelMatrix*vec4(transformed,1.)).xyz; vN=normalize(transformedNormal); vV=-mvPosition.xyz; }`,
    fragmentShader: `#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
uniform vec3 uSun,uShade,uRim,uSunDir; varying vec3 vN,vV,vP,vC,vT,vW; varying vec4 vK; varying float vR; ${light}
void main(){ vec3 N=normalize(vN),V=normalize(vV),L=directionalLights[0].direction; vec3 q=vec3(vP.x*1.6+vP.y*.8,vP.y*.7-vP.x*.5,vP.z*1.6)*vK.z; float n=vn(q)*.62+vn(q*2.7)*.38-.5;
 float nl=dot(N,L),d=nl+n*vK.y,w=max(fwidth(d)*.7,.004),s=getShadowMask()+n*.5; float dap=sunny(vW.xz-uSunDir.xz/uSunDir.y*vW.y);   // tree shade slides over the players too
 float lit=smoothstep(.10-w,.10+w,d)*smoothstep(.45,.55,s); vec3 shade=vC*uShade*vT, sun=vC*uSun*mix(.90,1.04,smoothstep(.40-w,.40+w,d+n*.2));
 vec3 c=mix(shade,mix(mix(shade,sun,.52),sun,dap),lit); float f=1.-max(dot(N,V),0.); float e=smoothstep(.66,.70,f+n*.12)*step(.05,nl+n*.2)*step(.4,s)*mix(.35,1.,dap);
 c=mix(c,c*.55+uRim*.55,e*vR*.75); gl_FragColor=vec4(mix(c,vC*mix(uShade*1.5,uSun,mix(.4,.75,dap)),vK.w),1.);
#include <colorspace_fragment>
}`,
  })
  line = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { uW: { value: 1 } },
    vertexShader: `#include <common>
#include <skinning_pars_vertex>
attribute float aLine; uniform float uW; ${noise}
void main(){ vec3 objectNormal=normal;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
 vec4 mv=modelViewMatrix*vec4(transformed,1.); vec3 n=normalize(normalMatrix*objectNormal); float w=uW*.0021*pow(max(-mv.z,.5),.68)*(.45+1.1*vn(position*46.)); mv.xyz+=n*w; mv.z-=w*.8; gl_Position=aLine>.5?projectionMatrix*mv:vec4(2.,2.,2.,1.); }`,
    fragmentShader: `void main(){ gl_FragColor=vec4(.0123,.0075,.006,1.);
#include <colorspace_fragment>
}`,
  })
}
const fill = (n, v) => {
  const a = new Float32Array(n * v.length)
  for (let i = 0; i < n; i++) a.set(v, i * v.length)
  return new THREE.BufferAttribute(a, v.length)
}
export function buildKid(scene) {
  if (!mat) materials()
  const list = [],
    parts = {}
  scene.traverse((m) => m.isSkinnedMesh && list.push(m))
  const geos = []
  let at = 0,
    first = null,
    balls = {}
  for (const m of list) {
    const name = m.material.name
    if (/^ball_/.test(name)) {
      balls[name] = m.geometry
      continue
    }
    first ||= m
    const g = m.geometry.clone(),
      n = g.attributes.position.count,
      k = LOOK[name] || [[1, 1, 1], [0, 0.42, 26, 0], 1],
      c = m.material.color
    g.setAttribute('aCol', fill(n, [c.r, c.g, c.b]))
    g.setAttribute('aTint', fill(n, k[0]))
    g.setAttribute('aK', fill(n, FLAT.has(name) ? [0, 0, 26, 1] : k[1]))
    g.setAttribute('aR', fill(n, [FLAT.has(name) ? 0 : k[2]]))
    g.setAttribute('aLine', fill(n, [LINED.has(name) ? 1 : 0]))
    geos.push(g)
    parts[name] = [at, n]
    at += n
  }
  const geo = mergeGeometries(geos),
    body = new THREE.SkinnedMesh(geo, mat),
    ink = new THREE.SkinnedMesh(geo, line)
  for (const x of [body, ink]) {
    x.bind(first.skeleton, first.bindMatrix)
    x.frustumCulled = false
  }
  body.castShadow = body.receiveShadow = true
  for (const m of list) m.removeFromParent()
  scene.add(body, ink)
  const paint = (name, c) => {
    const a = geo.attributes.aCol,
      [s, n] = parts[name]
    for (let i = s; i < s + n; i++) a.setXYZ(i, c.r, c.g, c.b)
    a.needsUpdate = true
  }
  return {
    root: scene,
    balls,
    shirt(hex) {
      const c = new THREE.Color(hex)
      paint('shirt', c)
      paint('shirt_fold', c.clone().multiply(new THREE.Color(0.28, 0.22, 0.32)))
    },
  }
}
