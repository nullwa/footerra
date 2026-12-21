'use strict'
// ================= 3D scene (Three.js) — painterly style =================
const cv = $('c'),
  ov = $('ov'),
  octx = ov.getContext('2d')
let SW = innerWidth,
  SH = innerHeight,
  DPR = Math.min(window.devicePixelRatio || 1, 2)
const CAM = { x: L / 2, d: W / 2, shake: 0 }
THREE.ColorManagement.legacyMode = false
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' })
renderer.setPixelRatio(DPR)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.outputEncoding = THREE.sRGBEncoding
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.0
const scene = new THREE.Scene()
scene.fog = new THREE.Fog(0xf0dcb8, 170, 560)
const camera = new THREE.PerspectiveCamera(34, SW / SH, 0.5, 900)
const USE_POST = renderer.capabilities.isWebGL2
let RT = null,
  RA = null,
  RB = null
function resize() {
  SW = innerWidth
  SH = innerHeight
  DPR = Math.min(window.devicePixelRatio || 1, 2)
  renderer.setPixelRatio(DPR)
  renderer.setSize(SW, SH, false)
  ov.width = SW * DPR
  ov.height = SH * DPR
  camera.aspect = SW / SH
  camera.fov =
    SW < SH ? 58
    : SW / SH < 1.45 ? 40
    : 34
  camera.updateProjectionMatrix()
  if (USE_POST) {
    const w = Math.floor(SW * DPR),
      h = Math.floor(SH * DPR)
    ;[RT, RA, RB].forEach((r) => r && r.dispose())
    RT = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 })
    // depth feeds the ink-outline pass in compMat
    RT.depthTexture = new THREE.DepthTexture(w, h)
    RT.depthTexture.type = THREE.UnsignedIntType
    RA = new THREE.WebGLRenderTarget(w >> 1, h >> 1, { type: THREE.HalfFloatType, depthBuffer: false })
    RB = new THREE.WebGLRenderTarget(w >> 1, h >> 1, { type: THREE.HalfFloatType, depthBuffer: false })
  }
}

// --- post-processing: tilt-shift background blur, soft bloom, warm grade, vignette ---
const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }'
const blurMat = new THREE.ShaderMaterial({
  uniforms: { tex: { value: null }, dir: { value: new THREE.Vector2() } },
  vertexShader: VS,
  depthTest: false,
  depthWrite: false,
  fragmentShader:
    'uniform sampler2D tex; uniform vec2 dir; varying vec2 vUv; void main(){ vec4 c=texture2D(tex,vUv)*.227; c+=texture2D(tex,vUv+dir*1.384)*.316; c+=texture2D(tex,vUv-dir*1.384)*.316; c+=texture2D(tex,vUv+dir*3.23)*.07; c+=texture2D(tex,vUv-dir*3.23)*.07; gl_FragColor=c; }',
})
const compMat = new THREE.ShaderMaterial({
  uniforms: {
    sharp: { value: null },
    soft: { value: null },
    depth: { value: null },
    clip: { value: new THREE.Vector2(0.5, 900) },
    ink: { value: 1 },
    inkW: { value: 1.5 },
    paper: { value: 0 }, // painted-paper grain off: clean stylised 3D
    time: { value: 0 },
    res: { value: new THREE.Vector2() },
    tilt: { value: new THREE.Vector2(0.64, 0.84) },
    warmth: { value: 1 },
    night: { value: 0 }, // 0 day … 1 night grade
    impact: { value: 0 }, // 0–1: anime impact frame (duotone ink / red / paper)
    chroma: { value: 0 }, // colour split at the frame edges
    shock: { value: new THREE.Vector3(0.5, 0.5, -1) }, // screen-space shockwave: x, y in uv, z = progress 0–1 (<0 off)
    letterbox: { value: 0 }, // 0–1 cinematic bars for replays
  },
  vertexShader: VS,
  depthTest: false,
  depthWrite: false,
  fragmentShader: `uniform sampler2D sharp, soft, depth; uniform float time, warmth, ink, inkW, paper, night, impact, chroma, letterbox; uniform vec2 res, tilt, clip; uniform vec3 shock; varying vec2 vUv;
  vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
  float lin(vec2 uv){ float d=texture2D(depth,uv).r; return clip.x*clip.y/(clip.y-d*(clip.y-clip.x)); }
  float h21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
  void main(){
    // shockwave: a ring that pushes the picture outward as it expands
    vec2 uv=vUv;
    if (shock.z>0. && shock.z<1.) {
      vec2 asp=vec2(res.x/res.y,1.), dv=(uv-shock.xy)*asp;
      float r=length(dv), R=shock.z*1.1;
      float k=exp(-pow((r-R)/.07,2.))*(1.-shock.z)*.045;
      uv-=normalize(dv+1e-5)*k/asp;
    }
    vec2 ca=(uv-.5)*chroma*.012;
    vec3 s=vec3(texture2D(sharp,uv+ca).r, texture2D(sharp,uv).g, texture2D(sharp,uv-ca).b), b=texture2D(soft,uv).rgb;
    float m=smoothstep(tilt.x,tilt.y,vUv.y);
    vec3 c=mix(s,b,m*.4);
    // ink: silhouette where a neighbour sits clearly behind this pixel; fades out with distance so the backdrop stays painted, line-free
    float zc=lin(uv); vec2 px=inkW/res;
    float zn=max(max(lin(uv+vec2(px.x,0.)),lin(uv-vec2(px.x,0.))),max(lin(uv+vec2(0.,px.y)),lin(uv-vec2(0.,px.y))));
    float edge=smoothstep(.05,.11,(zn-zc)/zc)*(1.-smoothstep(42.,85.,zc))*ink*(1.-m*.6);
    c+=max(b-mix(.82,.55,night),0.)*mix(.5,.9,night); // bloom (lamps bloom harder at night)
    c*=.92; c=aces(c);
    c=pow(c,mix(vec3(1.),vec3(.95,1.,1.08),warmth));                // warm the mids
    float gx=max(0., c.g-max(c.r,c.b)); c+=vec3(.08,-.04,.0)*gx; // keep greens lush, but off neon lime
    c=mix(c, c*c*(3.-2.*c), .28); // gentle S-curve: deeper shade, brighter sunlit grass
    float l=dot(c,vec3(.299,.587,.114)), sat=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
    c=mix(vec3(l),c,1.2+.2*(1.-smoothstep(.05,.4,sat))); // vibrance: muted colours (skin, kits, walls) gain most, already-rich greens little
    c+=vec3(.06,.025,-.04)*warmth*smoothstep(.45,1.,l);                       // amber highlights
    c+=vec3(-.03,.0,.035)*(1.-smoothstep(.0,.45,l));                   // cool teal shadows
    c=mix(c, c*vec3(1.05,1.0,.92), smoothstep(.2,.9,vUv.y)*.05*warmth); // a touch of golden haze toward the top
    vec2 lp=(vUv-vec2(.92,1.08))*vec2(1.5,1.); c+=vec3(1.,.66,.34)*exp(-dot(lp,lp)*3.2)*.05*warmth; // low-sun glow from the corner
    // night: moonlit blue shadows, a little less saturation, deeper vignette
    float ln=dot(c,vec3(.299,.587,.114));
    c=mix(c, mix(vec3(ln),c,.8)*vec3(.82,.9,1.12), night*.6);
    c*=mix(1., .62+.38*smoothstep(.35,.85,ln), night); // darks sink, lamp-lit and bright things hold
    vec2 d=vUv-.5; c*=1.-dot(d*vec2(1.,1.15),d*vec2(1.,1.15))*(.62+night*.35);
    c=pow(max(c,0.),vec3(1./2.2));
    // painted-on-paper: fibrous grain, faint pigment pooling, then the ink line on top
    vec2 sp=vUv*res/max(1.,res.y/800.);
    float fib=vn(sp*vec2(.9,.22))*.5+vn(sp*vec2(.21,.8))*.3+vn(sp*.05)*.2;
    float pool=vn(sp*.012+3.1)*.6+vn(sp*.031)*.4;
    c*=1.+((fib-.5)*.07+(pool-.5)*.06)*paper;
    c=mix(c,vec3(.17,.11,.085),edge*.88);
    // impact frame: two hard tones and a red middle, like a manga panel at the moment of contact
    float li=dot(c,vec3(.299,.587,.114));
    vec3 duo= li>.62 ? vec3(.98,.95,.86) : li>.36 ? vec3(.86,.16,.12) : vec3(.1,.06,.05);
    c=mix(c,duo,impact);
    c*=step(letterbox*.1,vUv.y)*step(vUv.y,1.-letterbox*.1);
    float n=fract(sin(dot(floor(vUv*res)+fract(time),vec2(12.9898,78.233)))*43758.5453); c+=(n-.5)*.018;
    gl_FragColor=vec4(c,1.); }`,
})
const qScene = new THREE.Scene(),
  qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blurMat)
quad.frustumCulled = false
qScene.add(quad)
function pass(mat, target) {
  quad.material = mat
  renderer.setRenderTarget(target)
  renderer.render(qScene, qCam)
}
addEventListener('resize', resize)
resize()

