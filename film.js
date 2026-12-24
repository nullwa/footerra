// Last touch on every frame: glow, sunbeams, a little air in the distance, colour grade and paper grain.
import * as THREE from 'three';
import { world } from './look.js';
import { noise, uNz } from './toon.js';
export function makeFilm(r) {
  const H = THREE.HalfFloatType, T = (s = 0) => new THREE.WebGLRenderTarget(4, 4, { type: H, samples: s, depthBuffer: s > 0 }), full = T(4), far = T(), a = T(), b = T(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene(), geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), q = new THREE.Mesh(geo); q.frustumCulled = false; sc.add(q);
  const M = (frag, u) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { t: { value: null }, d: { value: new THREE.Vector2() }, ...u }, vertexShader: 'varying vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 v; uniform sampler2D t; uniform vec2 d; ' + frag });
  // alpha of the frame says how near a thing is: 1 = near, 0 = the horizon
  const mFar = M('void main(){ vec4 s=vec4(0.); for(int i=0;i<8;i++){ float a=float(i)*.7854; vec4 c=texture2D(t,v+vec2(cos(a),sin(a))*d*(i%2==0?1.5:3.)); float w=1.-clamp(c.a,0.,1.)+.001; s+=vec4(min(c.rgb,vec3(3.))*w,w); } gl_FragColor=vec4(s.rgb/s.a,1.); }'),
    mPick = M('uniform float uNight; void main(){ vec3 s=vec3(0.); for(int x=-1;x<2;x+=2) for(int y=-1;y<2;y+=2){ vec3 c=min(texture2D(t,v+vec2(float(x),float(y))*d).rgb,vec3(4.)); float l=max(c.r,max(c.g,c.b)); s+=c*smoothstep(mix(.82,.52,uNight),mix(1.15,1.0,uNight),l); } gl_FragColor=vec4(s*.25,1.); }', { uNight: world.uNight }),
    mBlur = M('void main(){ vec3 s=texture2D(t,v).rgb*.20; for(int i=1;i<5;i++){ float f=float(i)*1.7, w=i==1?.17:i==2?.12:i==3?.07:.04; s+=(texture2D(t,v+d*f).rgb+texture2D(t,v-d*f).rgb)*w; } gl_FragColor=vec4(s,1.); }'),
    mEnd = M(`uniform sampler2D f,g; uniform float uNight,uTime,uAsp,uPan; ${noise}
float ray(float a){ return smoothstep(.50,.78,vn(vec3(a*9.,uTime*.05,1.))*.65+vn(vec3(a*23.,uTime*.08,5.))*.35); }
void main(){ vec4 s=texture2D(t,v); vec3 c=mix(s.rgb,texture2D(f,v).rgb,(1.-clamp(s.a,0.,1.))*.62); c+=texture2D(g,v).rgb*mix(.30,.62,uNight);
 vec2 p=vec2(v.x*uAsp,v.y)-vec2(-.18,1.34); float an=atan(p.x,-p.y)+uPan*.012, rd=length(p); float b=ray(an)*smoothstep(2.1,.35,rd)*smoothstep(.02,.35,v.y); c+=vec3(1.,.86,.56)*b*.24*(1.-uNight)*(1.1-.5*clamp(s.a,0.,1.)); c+=vec3(.95,.66,.32)*.085*(1.-uNight)*smoothstep(1.5,.1,rd);
 float l=dot(c,vec3(.25,.65,.10)); float gn=clamp((c.g-max(c.r,c.b))*2.2/(l+.05),0.,1.); c=mix(vec3(l),c,mix(1.07,.84,gn)); c*=mix(mix(vec3(.93,.98,1.10),vec3(.92,.95,1.10),uNight),vec3(1.035,1.01,.955),smoothstep(.03,.55,l)); c=c*(1.+.10*smoothstep(.06,.5,l))-.0025; c=mix(c,1.-exp(-c*1.55),smoothstep(.72,1.4,l)); vec2 e=(v-.5)*vec2(1.05,1.15); c*=1.-.62*pow(dot(e,e),1.35)*vec3(1.,.96,.86);
 vec3 o=pow(max(c,0.),vec3(1./2.2)); float gr=vn(vec3(v*vec2(uAsp,1.)*340.,1.))*.6+vn(vec3(v*vec2(uAsp,1.)*150.,4.))*.4-.5; o+=gr*.020; gl_FragColor=vec4(o,1.); }`, { f: { value: far.texture }, g: { value: a.texture }, uNight: world.uNight, uTime: world.uTime, uNz, uAsp: { value: 1 }, uPan: { value: 0 } });
  const pass = (m, src, dst, dx, dy) => { m.uniforms.t.value = src.texture; m.uniforms.d.value.set(dx, dy); q.material = m; r.setRenderTarget(dst); r.render(sc, cam); }; const v = new THREE.Vector2();
  const film = { on: true, pan: mEnd.uniforms.uPan, size() { r.getDrawingBufferSize(v); const w = v.x, h = v.y; full.setSize(w, h); far.setSize(w >> 1, h >> 1); a.setSize(w >> 3, h >> 3); b.setSize(w >> 3, h >> 3); mEnd.uniforms.uAsp.value = w / h; },
    draw(S, C) { if (!film.on) { r.setRenderTarget(null); r.render(S, C); return; } r.setRenderTarget(full); r.render(S, C); const au = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; pass(mFar, full, far, 1 / v.x, 1 / v.y); pass(mPick, full, a, 2 / v.x, 2 / v.y); for (const k of [1, 1.9]) { pass(mBlur, a, b, k * 8 / v.x, 0); pass(mBlur, b, a, 0, k * 8 / v.y); } pass(mEnd, full, null, 0, 0); r.shadowMap.autoUpdate = au; } };
  return film;
}
