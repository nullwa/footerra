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
renderer.toneMappingExposure = 1.1
const scene = new THREE.Scene()
scene.fog = new THREE.Fog(0xf0dcb8, 90, 300)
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
  uniforms: { sharp: { value: null }, soft: { value: null }, time: { value: 0 }, res: { value: new THREE.Vector2() }, tilt: { value: new THREE.Vector2(0.64, 0.84) }, warmth: { value: 1 } },
  vertexShader: VS,
  depthTest: false,
  depthWrite: false,
  fragmentShader: `uniform sampler2D sharp, soft; uniform float time, warmth; uniform vec2 res, tilt; varying vec2 vUv;
  vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
  void main(){
    vec3 s=texture2D(sharp,vUv).rgb, b=texture2D(soft,vUv).rgb;
    float m=smoothstep(tilt.x,tilt.y,vUv.y);
    vec3 c=mix(s,b,m*.85);
    c+=max(b-.82,0.)*.5;                      // bloom
    c*=.92; c=aces(c);
    c=pow(c,mix(vec3(1.),vec3(.95,1.,1.08),warmth));                // warm the mids
    float gx=max(0., c.g-max(c.r,c.b)); c+=vec3(.12,-.06,.02)*gx; // tame lime toward sage-olive
    float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,1.12);
    c+=vec3(.06,.025,-.04)*warmth*smoothstep(.45,1.,l);                       // amber highlights
    c+=vec3(-.03,.0,.035)*(1.-smoothstep(.0,.45,l));                   // cool teal shadows
    c=mix(c, c*vec3(1.05,1.0,.92), smoothstep(.2,.9,vUv.y)*.3*warmth); // golden haze toward the top
    vec2 lp=(vUv-vec2(.92,1.08))*vec2(1.5,1.); c+=vec3(1.,.66,.34)*exp(-dot(lp,lp)*3.2)*.1*warmth; // low-sun glow from the corner
    vec2 d=vUv-.5; c*=1.-dot(d*vec2(1.,1.15),d*vec2(1.,1.15))*.62;
    c=pow(max(c,0.),vec3(1./2.2));
    float n=fract(sin(dot(floor(vUv*res)+fract(time),vec2(12.9898,78.233)))*43758.5453); c+=(n-.5)*.022;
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

