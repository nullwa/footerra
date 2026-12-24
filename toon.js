// Anime cel shading + rough ink outlines for the park squad (.glb files from build.py).
// Any three.js r150+ scene with one shadow-casting DirectionalLight.
import * as THREE from 'three';

export const mood = {                                     // shared by everything: change these to relight the scene
  uSun:   { value: new THREE.Color(1.08, 1.02, .90) },    // multiplies lit areas
  uShade: { value: new THREE.Color(.47, .43, .52) },      // multiplies shadow areas
  uRim:   { value: new THREE.Color(1, .90, .45) },        // hard sunlit edge
};
export const slowNoise = `
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`; // the long way round, for things painted once
// one small tile of random numbers, shared by every shader: a smooth 3D noise then costs a single look-up
export const uNz = (() => { const n = 256, A = new Uint16Array(n * n * 2), v = new Float32Array(n * n); let s = 9; for (let i = 0; i < n * n; i++) v[i] = (s = s * 16807 % 2147483647) / 2147483647; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = (y * n + x) * 2; A[k + 1] = THREE.DataUtils.toHalfFloat(v[y * n + x]); A[k] = THREE.DataUtils.toHalfFloat(v[(y + 239) % n * n + (x + 37) % n]); } const t = new THREE.DataTexture(A, n, n, THREE.RGFormat, THREE.HalfFloatType); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return { value: t }; })();
export const noise = `
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
uniform sampler2D uNz;
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 u=mod(i.xy+vec2(37.,239.)*i.z,256.)+f.xy;vec2 g=texture2D(uNz,(u+.5)/256.).yx;return mix(g.x,g.y,f.z);}`;

/** opts: tint = colour cast of the shadow, face = round out head normals, rough = raggedness of the shadow edge, flat = unshaded */
export function toon(color, opts = {}) {
  const o = { tint: [1, 1, 1], face: 0, rough: .42, scale: 26, rim: 1, flat: 0, ...opts };
  return new THREE.ShaderMaterial({
    lights: true, side: o.side ?? THREE.FrontSide,
    uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.lights), mood, { uNz,
      uColor: { value: new THREE.Color(color) }, uTint: { value: new THREE.Vector3(...o.tint) }, uK: { value: new THREE.Vector4(o.face, o.rough, o.scale, o.flat) }, uR: { value: o.rim } }),
    vertexShader: `
#include <common>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
uniform vec4 uK; varying vec3 vN,vV,vP;
void main(){
 vec3 objectNormal=normal; vP=position;
 if(uK.x>0.&&position.y>1.215) objectNormal=normalize(mix(normal,normalize((position-vec3(0.,1.315,-.03))*vec3(1.,.55,1.)),uK.x));
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <defaultnormal_vertex>
 #include <begin_vertex>
 #include <skinning_vertex>
 #include <project_vertex>
 #include <worldpos_vertex>
 #include <shadowmap_vertex>
 vN=normalize(transformedNormal); vV=-mvPosition.xyz;
}`,
    fragmentShader: `
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
uniform vec3 uColor,uTint,uSun,uShade,uRim; uniform vec4 uK; uniform float uR; varying vec3 vN,vV,vP;
${noise}
void main(){
 vec3 N=normalize(vN),V=normalize(vV),L=directionalLights[0].direction;
 // slanted, stretched noise: breaks the shadow edge up like a dry brush
 vec3 q=vec3(vP.x*1.6+vP.y*.8,vP.y*.7-vP.x*.5,vP.z*1.6)*uK.z; float n=vn(q)*.62+vn(q*2.7)*.38-.5;
 float d=dot(N,L)+n*uK.y, w=max(fwidth(d)*.7,.004);
 float s=getShadowMask()+n*.5, lit=smoothstep(.10-w,.10+w,d)*smoothstep(.45,.55,s);
 float half_=smoothstep(.40-w,.40+w,d+n*.2);                         // full sun vs. a slightly deeper lit tone
 vec3 shade=uColor*uShade*uTint;
 vec3 sun=uColor*uSun*mix(.90,1.04,half_);
 vec3 c=mix(shade,sun,lit);
 float f=1.-max(dot(N,V),0.); float e=smoothstep(.66,.70,f+n*.12)*step(.05,dot(N,L)+n*.2)*step(.4,s);
 c=mix(c,c*.55+uRim*.55,e*uR*.75);
 gl_FragColor=vec4(mix(c,uColor*mix(uShade*1.5,uSun,.75),uK.w),1.);
 #include <colorspace_fragment>
}` });
}
/** Ink line: the mesh pushed out along its normals, back faces only. Width follows distance so it reads at match-camera range. */
export function ink(color = '#1d1512', width = 1) {
  return new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uNz, uColor: { value: new THREE.Color(color) }, uW: { value: width } },
    vertexShader: `
#include <common>
#include <skinning_pars_vertex>
uniform float uW; ${noise}
void main(){
 vec3 objectNormal=normal;
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <begin_vertex>
 #include <skinning_vertex>
 vec4 mv=modelViewMatrix*vec4(transformed,1.); vec3 n=normalize(normalMatrix*objectNormal);
 float w=uW*.00215*pow(max(-mv.z,.5),.68)*(.45+1.1*vn(position*46.));
 mv.xyz+=n*w; mv.z-=w*.8; gl_Position=projectionMatrix*mv;
}`,
    fragmentShader: `uniform vec3 uColor; void main(){ gl_FragColor=vec4(uColor,1.);
 #include <colorspace_fragment>
}` });
}
const SKIN = [1.52, 1.20, 1.0], FLAT = { flat: 1 };
const LOOK = { skin: { tint: SKIN, face: .6, rough: .34 }, skin_fold: FLAT, ink: FLAT, brow: FLAT, white: { tint: [1.3, 1.3, 1.3], rim: 0, face: .6 }, iris: FLAT, mouth: FLAT, print: { rim: 0 },
  hair: { rough: .7, scale: 34, tint: [1.15, 1.1, 1.15] }, shirt: { rough: .44, scale: 17 }, shorts: { rough: .5, scale: 17 }, shirt_fold: { ...FLAT }, shorts_fold: { ...FLAT }, ball_white: { rough: .2 }, ball_patch: { rim: 0 } };
const LINED = new Set(['skin', 'hair', 'shirt', 'shorts', 'sock', 'shoe', 'sole', 'band', 'glove', 'ball_white']);
/** Dress a loaded player. Returns { name: material }, so kits can be recoloured at run time. */
export function dress(root) {
  const mats = {}, list = []; root.traverse(m => m.isMesh && list.push(m)); const line = ink();
  for (const m of list) {
    const name = m.material.name; m.material = mats[name] = toon(m.material.color, LOOK[name]); m.castShadow = LINED.has(name); m.receiveShadow = true; m.frustumCulled = false;
    if (!LINED.has(name)) continue;
    const o = m.clone(); o.bind(m.skeleton, m.bindMatrix); o.material = line; o.castShadow = o.receiveShadow = false; o.name = 'line_' + name; m.parent.add(o);
  }
  return mats;
}
