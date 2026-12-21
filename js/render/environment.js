'use strict'
// --- materials ---
const gradTex = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 175, 175, 175, 255, 225, 225, 225, 255, 255, 255, 255, 255]), 4, 1)
gradTex.minFilter = gradTex.magFilter = THREE.NearestFilter
gradTex.needsUpdate = true
const _mc = {}
function toon(c, extra) {
  const k = 't' + c + (extra ? JSON.stringify(extra) : '')
  return _mc[k] || (_mc[k] = new THREE.MeshToonMaterial(Object.assign({ color: c, gradientMap: gradTex }, extra || {})))
}
function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.encoding = THREE.sRGBEncoding
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  if (rep) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
  }
  return t
}
function mesh(geo, mat, cast = true, recv = false) {
  const m = new THREE.Mesh(geo, mat)
  m.castShadow = cast
  m.receiveShadow = recv
  return m
}
const INK = new THREE.MeshBasicMaterial({ color: 0x2b1c16, side: THREE.BackSide })
function ink(m, f = 1.08, along = 0.35) {
  const o = new THREE.Mesh(m.geometry, INK)
  o.scale.set(f, 1 + (f - 1) * along, f)
  o.castShadow = false
  m.add(o)
  return m
}

// --- dappled light: a leaf-shade cookie on the sun, for every toon material ---
// uShade is a top-down map of where tree canopies throw shade (built by buildShade from TREES and the sun angle);
// inside it, sun flecks drift through the leaves. Anything lit (grass, kids, ball, walls) walks in and out of it.
const FLECK = (() => {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  g.fillStyle = '#000'
  g.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 55; i++) {
    const x = Math.random() * 256,
      y = Math.random() * 256,
      r = 3 + Math.random() * 9,
      sq = 0.55 + Math.random() * 0.45,
      a = Math.random() * 6.3
    for (const ox of [-256, 0, 256])
      for (const oy of [-256, 0, 256]) {
        if (x + ox < -30 || x + ox > 286 || y + oy < -30 || y + oy > 286) continue
        const rg = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r)
        rg.addColorStop(0, 'rgba(255,255,255,1)')
        rg.addColorStop(0.62, 'rgba(255,255,255,.95)')
        rg.addColorStop(1, 'rgba(255,255,255,0)')
        g.save()
        g.translate(x + ox, y + oy)
        g.rotate(a)
        g.scale(1, sq)
        g.translate(-x - ox, -y - oy)
        g.fillStyle = rg
        g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2)
        g.restore()
      }
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
})()
const SHADE_CV = document.createElement('canvas')
SHADE_CV.width = 512
SHADE_CV.height = 256
const SHADE_TEX = new THREE.CanvasTexture(SHADE_CV)
SHADE_TEX.flipY = false // canvas row 0 is the far (−z) edge of the map
// no mipmaps: at grazing angles a blurred mip would smear faint shade over the whole far pitch, with a hard line where the level changes
SHADE_TEX.generateMipmaps = false
SHADE_TEX.minFilter = THREE.LinearFilter
const DAPPLE = {
  uShade: { value: SHADE_TEX },
  uShadeMap: { value: new THREE.Vector4(-150, -95, 300, 150) }, // x0, z0, width, depth in metres
  uSunL: { value: new THREE.Vector3(0.5, 0.6, 0.6).normalize() },
  uFleck: { value: FLECK },
  uDapT: { value: 0 },
  uDapple: { value: 1 },
}
const DAPPLE_GLSL = `
uniform sampler2D uShade, uFleck; uniform vec4 uShadeMap; uniform vec3 uSunL; uniform float uDapT, uDapple;
varying vec3 vDapW;
float dappleLight(vec3 wp){
  vec2 gp = wp.xz - uSunL.xz / max(uSunL.y, .06) * wp.y;   // slide along the sun ray down to the ground
  float sh = texture2D(uShade, (gp - uShadeMap.xy) / uShadeMap.zw).r * uDapple;
  if (sh < .002) return 1.;
  vec2 sw = vec2(sin(uDapT * .9 + gp.y * .15), cos(uDapT * .7 + gp.x * .13)) * .045;
  float f = max(texture2D(uFleck, gp / 3.3 + sw).r, texture2D(uFleck, gp / 5.1 - sw * 1.4 + .37).r * .85);
  // far away the flecks are sub-pixel: blend to their average brightness instead of letting mips darken them
  float fl = mix(smoothstep(.45, .75, f), .42, smoothstep(28., 60., distance(cameraPosition, wp)));
  return mix(1., mix(.2, 1.1, fl), sh);
}
`
function dappleHook(sh) {
  Object.assign(sh.uniforms, DAPPLE)
  sh.vertexShader = 'varying vec3 vDapW;\n' + sh.vertexShader.replace(
    '#include <worldpos_vertex>',
    `#include <worldpos_vertex>
  vec4 dapW = vec4(transformed, 1.);
  #ifdef USE_INSTANCING
    dapW = instanceMatrix * dapW;
  #endif
  vDapW = (modelMatrix * dapW).xyz;`
  )
  const lights = THREE.ShaderChunk.lights_fragment_begin.replace(/getDirectionalLightInfo\([^;]*\);/, '$&\n\t\tdirectLight.color *= dappleLight(vDapW);')
  sh.fragmentShader = DAPPLE_GLSL + sh.fragmentShader.replace('#include <lights_fragment_begin>', lights)
}
THREE.MeshToonMaterial.prototype.onBeforeCompile = dappleHook
// where the sun is, as a unit vector toward it; matches placeCamera's sun placement
function sunVec(out = new THREE.Vector3()) {
  const el = (clamp(TUNE.sunAngle, 3, 80) * Math.PI) / 180
  return out.set(36 * Math.cos(el) * 1.2, 43.3 * Math.sin(el) * 1.2 + 1, 24 * Math.cos(el) * 1.2 + 2).normalize()
}

// --- lights: golden afternoon ---
const hemi = new THREE.HemisphereLight(0xc4dcff, 0x8a7a44, 0.5)
scene.add(hemi)
const sun = new THREE.DirectionalLight(0xffc483, 1.12)
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 30, bottom: -30, near: 1, far: 180 })
sun.shadow.bias = -0.0005
sun.shadow.normalBias = 0.03
sun.shadow.radius = 3
scene.add(sun, sun.target)
const rim = new THREE.DirectionalLight(0x9fd2ff, 0.45)
scene.add(rim, rim.target)

// --- sky ---
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(600, 32, 16),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      top: { value: new THREE.Color(0x3a7fcf) },
      mid: { value: new THREE.Color(0x9fcdea) },
      low: { value: new THREE.Color(0xffd7a8) },
      bot: { value: new THREE.Color(0xffc48e) },
      sunDir: { value: new THREE.Vector3(0.6, 0.16, -0.78).normalize() },
      glow: { value: new THREE.Color(1, 0.78, 0.5) },
    },
    vertexShader: 'varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:
      'uniform vec3 top,mid,low,bot,sunDir,glow; varying vec3 vP; void main(){ float h=vP.y; vec3 c = h>0.07 ? mix(mid,top,smoothstep(.07,.32,h)) : h>0.005 ? mix(low,mid,smoothstep(.005,.07,h)) : mix(bot,low,smoothstep(-.03,.005,h)); float s=max(dot(vP,sunDir),0.); c+=glow*(pow(s,60.)*.9+pow(s,8.)*.32+pow(s,2.)*.08); gl_FragColor=vec4(c,1.); }',
  })
)
scene.add(sky)
// painted cumulus, Ghibli-style: tall towers of billows with crisp edges, cel-banded (cream sunlit crowns, white body,
// lavender crevices and flat lavender bases). Each billow is painted bottom-up, so upper heaps overlap lower ones and the
// shadow side of one leaves a crevice on the next. Billboards, so they cost almost nothing.
function cumulusTex(seed, tower = 1) {
  const R = prng(seed),
    r = (a, b) => a + R() * (b - a)
  return canvasTex(512, 512, (g, w, h) => {
    const base = h * 0.9,
      bl = []
    // wide base row
    for (let k = 0; k < 8; k++) {
      const rr = r(30, 52)
      bl.push([w * (0.12 + (k / 7) * 0.76) + r(-10, 10), base - rr * r(0.45, 0.7), rr])
    }
    // the tower: heaps get smaller and lean toward the sun as they climb
    let cx = w * r(0.42, 0.55),
      cy = base - 60,
      rad = r(70, 86)
    const top = h * (0.92 - 0.7 * tower)
    while (cy > top + rad * 0.5) {
      for (let k = 0; k < 3; k++) bl.push([cx + r(-rad, rad) * 0.9, cy + r(-rad, rad) * 0.25, rad * r(0.62, 0.92)])
      cy -= rad * r(0.55, 0.75)
      cx += r(-12, 22)
      rad *= r(0.84, 0.95)
    }
    // shoulders
    for (let k = 0; k < 7; k++) {
      const s2 = R() < 0.5 ? -1 : 1
      bl.push([w / 2 + s2 * r(60, 170), base - r(50, 150) * tower - 20, r(34, 60)])
    }
    bl.sort((a, b) => b[1] - a[1]) // bottom first
    const m = document.createElement('canvas')
    m.width = w
    m.height = h
    const x = m.getContext('2d')
    const SH = '#8f96c9',
      MID = '#eceaf2',
      LIT = '#fff6e2',
      HOT = '#ffe7bf'
    for (const [col, k, ox, oy] of [
      [SH, 1, 0, 0],
      [MID, 0.9, 0.08, -0.1],
      [LIT, 0.72, 0.18, -0.22],
      [HOT, 0.42, 0.32, -0.42],
    ]) {
      x.fillStyle = col
      for (const [bx, by, br] of bl) {
        // only the upper billows of the tower catch the hottest light
        if (col === HOT && by > base - 90) continue
        x.beginPath()
        x.arc(bx + br * ox, by + br * oy, br * k, 0, 7)
        x.fill()
      }
    }
    x.globalCompositeOperation = 'source-over'
    x.clearRect(0, base, w, h - base)
    // cool flat underside and a lavender wash low down
    x.globalCompositeOperation = 'source-atop'
    const u = x.createLinearGradient(0, base - h * 0.3, 0, base)
    u.addColorStop(0, 'rgba(150,152,200,0)')
    u.addColorStop(1, 'rgba(140,142,196,.75)')
    x.fillStyle = u
    x.fillRect(0, 0, w, h)
    x.fillStyle = 'rgba(130,134,190,.5)'
    x.fillRect(0, base - 7, w, 7)
    x.globalCompositeOperation = 'source-over'
    g.filter = 'blur(.7px)'
    g.drawImage(m, 0, 0)
    g.filter = 'none'
  })
}
const CLOUD_TEX = [cumulusTex(11, 1), cumulusTex(23, 0.75), cumulusTex(37, 1), cumulusTex(53, 0.5), cumulusTex(71, 0.85)]
const clouds = new THREE.Group()
scene.add(clouds)
{
  // big towers sit just above the town, so the broadcast camera sees them billowing up out of frame
  // spaced out along the horizon so blue sky shows between the towers (the camera sees roughly ±260 m at that distance)
  for (let i = 0; i < 14; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: CLOUD_TEX[i % 5], fog: false, depthWrite: false, transparent: true, toneMapped: false }))
    const far = i >= 9,
      w = far ? rnd(110, 160) : rnd(150, 240)
    sp.scale.set(w, w, 1)
    const x = far ? -700 + (i - 9) * 300 + 150 + rnd(-40, 40) : -800 + i * 190 + rnd(-30, 30)
    sp.position.set(x, w * 0.4 + (far ? rnd(28, 40) : rnd(6, 14)), far ? rnd(-570, -600) : rnd(-450, -490))
    sp.userData = { w, ph: rnd(6) }
    sp.renderOrder = far ? -2 : -1
    clouds.add(sp)
  }
}

// --- night sky: stars and a painted moon (faded in by the night look) ---
const STARS = (() => {
  const n = 900,
    pos = new Float32Array(n * 3),
    col = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2,
      y = 0.04 + Math.pow(Math.random(), 0.7) * 0.96,
      r = Math.sqrt(1 - y * y)
    pos.set([Math.cos(a) * r * 560, y * 560, Math.sin(a) * r * 560], i * 3)
    const k = 0.45 + Math.random() * 0.55,
      tint = Math.random()
    col.set([k * (tint < 0.2 ? 1 : 0.9), k * 0.95, k * (tint > 0.8 ? 1 : 0.88)], i * 3)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  const p = new THREE.Points(g, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0, fog: false, depthWrite: false, toneMapped: false }))
  p.renderOrder = -3
  scene.add(p)
  return p
})()
const MOON = (() => {
  const t = canvasTex(256, 256, (g) => {
    const halo = g.createRadialGradient(128, 128, 30, 128, 128, 128)
    halo.addColorStop(0, 'rgba(255,248,220,.55)')
    halo.addColorStop(1, 'rgba(255,248,220,0)')
    g.fillStyle = halo
    g.fillRect(0, 0, 256, 256)
    g.fillStyle = '#fbf3d6'
    g.beginPath()
    g.arc(128, 128, 44, 0, 7)
    g.fill()
    g.fillStyle = 'rgba(200,190,160,.45)'
    for (const [x, y, r] of [[112, 116, 9], [140, 140, 12], [132, 106, 6], [110, 146, 5]]) {
      g.beginPath()
      g.arc(x, y, r, 0, 7)
      g.fill()
    }
  })
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, opacity: 0, fog: false, depthWrite: false, toneMapped: false }))
  s.scale.set(90, 90, 1)
  s.renderOrder = -2
  scene.add(s)
  return s
})()

// --- ground & pitch: painterly golden-hour grass (all procedural, tileable where it repeats) ---
function prng(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
// smooth value noise on a px × py lattice that wraps, so textures built from it tile
function noiseField(px, py, seed) {
  const R = prng(seed),
    gr = new Float32Array(px * py)
  for (let i = 0; i < gr.length; i++) gr[i] = R()
  const at = (x, y) => gr[(((y % py) + py) % py) * px + (((x % px) + px) % px)]
  return (x, y) => {
    const xi = Math.floor(x),
      yi = Math.floor(y),
      fx = x - xi,
      fy = y - yi
    const sx = fx * fx * (3 - 2 * fx),
      sy = fy * fy * (3 - 2 * fy)
    const a = at(xi, yi),
      b = at(xi + 1, yi),
      c = at(xi, yi + 1),
      d = at(xi + 1, yi + 1)
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy
  }
}
// fbm colour wash: noise on a coarse grid, coloured by paint(n, u, v) -> [r, g, b, a], scaled up smoothly.
// The coarse grid carries one wrapped cell of padding so the result still tiles after smoothing.
function noiseWash(g, w, h, res, cells, oct, seed, paint) {
  const cw = Math.max(2, Math.round(w / res)),
    ch = Math.max(2, Math.round(h / res)),
    cy = Math.max(1, Math.round((cells * ch) / cw))
  const fs = []
  for (let o = 0; o < oct; o++) fs.push(noiseField(cells << o, cy << o, seed + o * 31))
  const c = document.createElement('canvas')
  c.width = cw + 2
  c.height = ch + 2
  const cx = c.getContext('2d'),
    img = cx.createImageData(cw + 2, ch + 2),
    d = img.data
  for (let y = 0; y < ch + 2; y++)
    for (let x = 0; x < cw + 2; x++) {
      const u = (x - 1) / cw,
        v = (y - 1) / ch
      let n = 0,
        amp = 0.5,
        tot = 0
      for (let o = 0; o < oct; o++) {
        n += fs[o](u * (cells << o), v * (cy << o)) * amp
        tot += amp
        amp *= 0.5
      }
      const p = paint(n / tot, u, v),
        i = (y * (cw + 2) + x) * 4
      d[i] = p[0]
      d[i + 1] = p[1]
      d[i + 2] = p[2]
      d[i + 3] = p[3] * 255
    }
  cx.putImageData(img, 0, 0)
  g.save()
  g.imageSmoothingEnabled = true
  g.imageSmoothingQuality = 'high'
  g.drawImage(c, -w / cw, -h / ch, (w * (cw + 2)) / cw, (h * (ch + 2)) / ch)
  g.restore()
}
const sstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
// grass palette: warm sage, never lime
const GRASS = { base: [58, 116, 50], cool: [28, 72, 58], warm: [134, 160, 64], dirt: [200, 170, 120], soil: [156, 122, 84] } // deep meadow green, sunlit tips
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`
// a short tapered blade stroke; wraps across the edges when tile size is given
function blades(g, w, h, n, opts) {
  const { len = [3, 8], width = [1, 2.2], cols, alpha = [0.06, 0.16], wrap = false, mask } = opts
  g.lineCap = 'round'
  for (let i = 0; i < n; i++) {
    const x = rnd(w),
      y = rnd(h)
    if (mask && !mask(x / w, y / h)) continue
    const c = cols[(Math.random() * cols.length) | 0],
      l = rnd(len[0], len[1]),
      lean = rnd(-0.45, 0.45)
    g.strokeStyle = rgb(c, rnd(alpha[0], alpha[1]))
    g.lineWidth = rnd(width[0], width[1])
    const offs = wrap ? [-w, 0, w] : [0],
      offy = wrap ? [-h, 0, h] : [0]
    for (const ox of offs)
      for (const oy of offy) {
        if (wrap && (x + ox < -12 || x + ox > w + 12 || y + oy < -12 || y + oy > h + 12)) continue
        g.beginPath()
        g.moveTo(x + ox, y + oy)
        g.quadraticCurveTo(x + ox + lean * l * 0.3, y + oy - l * 0.6, x + ox + lean * l, y + oy - l)
        g.stroke()
      }
  }
}
function flowers(g, w, h, n, size, mask) {
  for (let i = 0; i < n; i++) {
    const cx0 = rnd(w),
      cy0 = rnd(h)
    if (mask && !mask(cx0 / w, cy0 / h)) continue
    const k = Math.random(),
      m = 1 + ((Math.random() * 5) | 0)
    for (let j = 0; j < m; j++) {
      const x = cx0 + rnd(-size * 5, size * 5),
        y = cy0 + rnd(-size * 3, size * 3)
      if (k < 0.55) {
        // daisy
        g.fillStyle = 'rgba(255,252,240,.95)'
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2
          g.beginPath()
          g.arc(x + Math.cos(a) * size * 0.7, y + Math.sin(a) * size * 0.5, size * 0.55, 0, 7)
          g.fill()
        }
        g.fillStyle = '#f4c430'
        g.beginPath()
        g.arc(x, y, size * 0.45, 0, 7)
        g.fill()
      } else if (k < 0.85) {
        // buttercup
        g.fillStyle = 'rgba(255,214,64,.95)'
        g.beginPath()
        g.arc(x, y, size * 0.7, 0, 7)
        g.fill()
      } else {
        // clover flower, soft lilac-pink
        g.fillStyle = 'rgba(226,170,206,.9)'
        g.beginPath()
        g.arc(x, y, size * 0.75, 0, 7)
        g.fill()
      }
    }
  }
}
// tiling close-up blade detail, mid-grey so it multiplies around 1.0
const DETAIL = canvasTex(
  256,
  256,
  (g, w, h) => {
    g.fillStyle = '#808080'
    g.fillRect(0, 0, w, h)
    noiseWash(g, w, h, 4, 4, 3, 7, (n) => {
      const v = 128 + (n - 0.5) * 60
      return [v, v, v, 1]
    })
    blades(g, w, h, 2600, { len: [5, 13], width: [1, 2.4], cols: [[200, 200, 200], [60, 60, 60], [160, 160, 160]], alpha: [0.18, 0.4], wrap: true })
  },
  true
)
// tiling low-frequency variation for the big ground plane (breaks up repetition)
const MACRO = canvasTex(
  256,
  256,
  (g, w, h) => {
    noiseWash(g, w, h, 2, 3, 4, 91, (n) => {
      const k = (n - 0.5) * 1.6
      return [128 + k * 70, 128 + k * 52, 128 + k * 22, 1]
    })
  },
  true
)
// cloud shadows threshold this noise hard, so they read it without mipmaps: at grazing angles a blurrier mip level
// would shift the threshold and cut a straight line across the far pitch where the level changes
const MACRO_NM = MACRO.clone()
MACRO_NM.generateMipmaps = false
MACRO_NM.minFilter = THREE.LinearFilter
MACRO_NM.needsUpdate = true
// drifting cloud shadows, shared by every grass surface (time and strength are driven by the renderer / TUNE)
const CLOUD_U = { uTime: { value: 0 }, uCloudShadow: { value: 0.35 } }
// map = [metres per vUv x, metres per vUv y, x offset, z offset] so pitch and park agree on where a shadow falls
function grassDetail(mat, sx, sy, amt, macroScale, map) {
  mat.onBeforeCompile = (sh) => {
    dappleHook(sh)
    sh.uniforms.uDetail = { value: DETAIL }
    sh.uniforms.uMacro = { value: MACRO }
    sh.uniforms.uCloudMap = { value: MACRO_NM }
    sh.uniforms.uTime = CLOUD_U.uTime
    sh.uniforms.uCloudShadow = CLOUD_U.uCloudShadow
    sh.uniforms.uMap = { value: new THREE.Vector4(...map) }
    sh.fragmentShader =
      'uniform sampler2D uDetail;\nuniform sampler2D uMacro;\nuniform sampler2D uCloudMap;\nuniform float uTime, uCloudShadow;\nuniform vec4 uMap;\n' +
      sh.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        diffuseColor.rgb *= mix(vec3(1.), texture2D(uDetail, vUv * vec2(${sx.toFixed(3)}, ${sy.toFixed(3)})).rgb * 2., ${amt.toFixed(2)});
        ${macroScale ? `diffuseColor.rgb *= mix(vec3(1.), texture2D(uMacro, vUv * ${macroScale.toFixed(4)}).rgb * 2., .85);` : ''}
      vec2 wpos = vUv * uMap.xy + uMap.zw;
      float cl = texture2D(uCloudMap, wpos / 95. + vec2(uTime * .011, uTime * .004)).g;
      float cs = smoothstep(.5, .6, cl) * uCloudShadow;
      diffuseColor.rgb *= mix(vec3(1.), vec3(.66, .74, .9), cs);`
      )
  }
  mat.customProgramCacheKey = () => `grass${sx}|${sy}|${amt}|${macroScale || 0}|${map}`
  return mat
}

// rough park grass around the pitch: one 8 m tile, repeated
const GT = 8
const groundTex = canvasTex(
  512,
  512,
  (g, w, h) => {
    g.fillStyle = rgb(GRASS.base)
    g.fillRect(0, 0, w, h)
    noiseWash(g, w, h, 4, 3, 4, 5, (n) => (n < 0.5 ? [...GRASS.cool, (0.5 - n) * 1.1] : [...GRASS.warm, (n - 0.5) * 0.9]))
    noiseWash(g, w, h, 3, 10, 3, 13, (n) => (n < 0.42 ? [38, 78, 50, (0.42 - n) * 1.4] : [0, 0, 0, 0]))
    blades(g, w, h, 9000, { len: [6, 16], width: [1.2, 2.6], cols: [[206, 214, 132], [40, 78, 46], [120, 156, 70], [150, 168, 80]], alpha: [0.08, 0.22], wrap: true })
    flowers(g, w, h, 26, 2.2)
  },
  true
)
groundTex.repeat.set(1200 / GT, 1200 / GT)
const ground = mesh(new THREE.PlaneGeometry(1200, 1200, 24, 24), grassDetail(new THREE.MeshToonMaterial({ map: groundTex, gradientMap: gradTex }), GT / 1.5, GT / 1.5, 0.35, GT / 90, [GT, GT, -600, -600]), false, true)
ground.rotation.x = -Math.PI / 2
ground.position.y = -0.02
scene.add(ground)

const PX = 28,
  PM = 6
const pitchTex = canvasTex((L + PM * 2) * PX, (W + PM * 2) * PX, (g, w, h) => {
  const X = (x) => (x + PM) * PX,
    Y = (y) => (y + PM) * PX
  const wx = (u) => u * (L + PM * 2) - PM,
    wy = (v) => v * (W + PM * 2) - PM
  const inPlay = (u, v) => {
    const x = wx(u),
      y = wy(v)
    return x > -0.6 && x < L + 0.6 && y > -0.6 && y < W + 0.6
  }
  g.fillStyle = rgb(GRASS.base)
  g.fillRect(0, 0, w, h)
  // big soft light-and-shade patches
  noiseWash(g, w, h, 8, 6, 4, 21, (n) => (n < 0.5 ? [...GRASS.cool, (0.5 - n) * 0.95] : [...GRASS.warm, (n - 0.5) * 0.75]))
  // clover / lush clumps
  noiseWash(g, w, h, 6, 26, 3, 33, (n) => (n < 0.4 ? [44, 86, 52, (0.4 - n) * 1.3] : n > 0.68 ? [190, 196, 112, (n - 0.68) * 0.9] : [0, 0, 0, 0]))
  // mowing stripes with soft edges, plus a faint cross-cut for a checked finish
  const n = 16
  for (let i = 0; i < n; i++) {
    const x0 = X((i * L) / n),
      x1 = X(((i + 1) * L) / n)
    const gr = g.createLinearGradient(x0, 0, x1, 0)
    const col = i % 2 ? 'rgba(30,66,40,' : 'rgba(255,240,178,'
    const a = 0 // no mowing stripes: a park meadow, not a stadium
    gr.addColorStop(0, col + '0)')
    gr.addColorStop(0.06, col + a + ')')
    gr.addColorStop(0.94, col + a + ')')
    gr.addColorStop(1, col + '0)')
    g.fillStyle = gr
    g.fillRect(x0, Y(-0.5), x1 - x0, W * PX + PX)
  }
  for (let i = 0; i < 8; i++) {
    if (i % 2) continue
    g.fillStyle = 'rgba(255,244,190,.03)'
    g.fillRect(X(0), Y((i * W) / 8), L * PX, (W / 8) * PX)
  }
  // dry, kid-worn grass down the middle lane
  noiseWash(g, w, h, 6, 14, 3, 44, (nn, u, v) => {
    const y = wy(v),
      x = wx(u)
    const lane = Math.exp(-(((y - W / 2) / 6.5) ** 2)) * (x > 0 && x < L ? 1 : 0.2)
    return [...GRASS.warm, clamp(lane * 0.5 + (nn - 0.5) * 0.4, 0, 0.42)]
  })
  // bare earth in goalmouths, along the goal lines and on the spots; noise gives ragged edges
  const spots = [
    [2.6, W / 2, 4.2, 3.0, 1],
    [L - 2.6, W / 2, 4.2, 3.0, 1],
    [0.9, W / 2, 1.5, 4.6, 0.95],
    [L - 0.9, W / 2, 1.5, 4.6, 0.95],
    [L / 2, W / 2, 2.6, 2.6, 0.85],
    [7.5, W / 2, 1.3, 1.3, 0.75],
    [L - 7.5, W / 2, 1.3, 1.3, 0.75],
    [13, W / 2 + 4, 2.4, 1.8, 0.55],
    [L - 13, W / 2 - 4, 2.4, 1.8, 0.55],
    // wings and corners where kids always run, and the spot by the bench where everyone kicks off their shoes
    [19, 5.5, 3.4, 1.6, 0.5],
    [L - 21, W - 5, 3.2, 1.7, 0.5],
    [L / 2 + 9, W / 2 - 3, 2.2, 2.0, 0.42],
    [1.2, 1.2, 2.2, 2.2, 0.6],
    [L - 1.2, W - 1.2, 2.2, 2.2, 0.6],
  ]
  noiseWash(g, w, h, 3, 34, 4, 57, (nn, u, v) => {
    const x = wx(u),
      y = wy(v)
    let wv = 0
    for (const [sx, sy, rx, ry, s] of spots) wv = Math.max(wv, s * Math.exp(-(((x - sx) / rx) ** 2 + ((y - sy) / ry) ** 2)))
    const dirt = sstep(0.42, 0.78, wv + (nn - 0.5) * 0.75)
    if (dirt <= 0) return [0, 0, 0, 0]
    const k = clamp((nn - 0.3) * 2, 0, 1)
    return [lerp(GRASS.soil[0], GRASS.dirt[0], k), lerp(GRASS.soil[1], GRASS.dirt[1], k), lerp(GRASS.soil[2], GRASS.dirt[2], k), dirt * 0.5]
  })
  // grain in the dirt
  for (let i = 0; i < 9000; i++) {
    const [sx, sy, rx, ry] = spots[(Math.random() * spots.length) | 0]
    const a = rnd(6.3),
      r = Math.sqrt(Math.random())
    const x = X(sx + Math.cos(a) * r * rx * 0.9),
      y = Y(sy + Math.sin(a) * r * ry * 0.9)
    g.fillStyle = Math.random() < 0.6 ? 'rgba(238,216,166,.45)' : 'rgba(110,80,50,.2)'
    g.fillRect(x, y, rnd(1, 3), rnd(1, 2.5))
  }
  // painterly blades: sunlit, shaded and mid strokes; longer and wilder outside the lines
  const GC = [[216, 222, 140], [40, 80, 48], [118, 156, 68], [168, 178, 88]]
  blades(g, w, h, 30000, { len: [3, 8], cols: GC, alpha: [0.05, 0.15], mask: inPlay })
  blades(g, w, h, 16000, { len: [6, 15], width: [1.2, 2.8], cols: GC, alpha: [0.08, 0.2], mask: (u, v) => !inPlay(u, v) })
  // flowers: plenty in the rough, a few brave ones on the pitch
  flowers(g, w, h, 1500, 2.4, (u, v) => !inPlay(u, v) || Math.random() < 0.035)
  // hand-painted chalk: three loose passes, each a little off
  const chalk = (draw) => {
    for (let k = 0; k < 3; k++) {
      g.save()
      g.translate(rnd(-1.3, 1.3), rnd(-1.3, 1.3))
      g.strokeStyle = `rgba(255,253,240,${k ? 0.16 : 0.3})`
      g.fillStyle = 'rgba(255,253,240,.6)'
      g.setLineDash([rnd(0.6, 1.4) * PX, rnd(0.05, 0.25) * PX]) // patchy, kid-painted chalk
      g.lineWidth = 0.08 * PX * rnd(0.85, 1.15)
      g.lineJoin = 'round'
      g.lineCap = 'round'
      draw()
      g.restore()
    }
  }
  chalk(() => {
    g.strokeRect(X(0), Y(0), L * PX, W * PX)
    g.beginPath()
    g.moveTo(X(L / 2), Y(0))
    g.lineTo(X(L / 2), Y(W))
    g.stroke()
    g.beginPath()
    g.arc(X(L / 2), Y(W / 2), 6 * PX, 0, 7)
    g.stroke()
    g.beginPath()
    g.arc(X(L / 2), Y(W / 2), 0.25 * PX, 0, 7)
    g.fill()
    for (const s of [0, 1]) {
      const gx = s ? L : 0,
        d = s ? -1 : 1
      g.strokeRect(Math.min(X(gx), X(gx + d * BOX_D)), Y(W / 2 - BOX_HW), BOX_D * PX, BOX_HW * 2 * PX)
      g.strokeRect(Math.min(X(gx), X(gx + d * 4)), Y(W / 2 - 5.5), 4 * PX, 11 * PX)
      g.beginPath()
      g.arc(X(gx + d * (BOX_D - 3)), Y(W / 2), 5.2 * PX, s ? Math.PI - 0.95 : -0.95, s ? Math.PI + 0.95 : 0.95)
      g.stroke()
      g.beginPath()
      g.arc(X(gx + d * 7.5), Y(W / 2), 0.18 * PX, 0, 7)
      g.fill()
    }
  })
  // grass growing through the chalk, and scuffs
  for (let i = 0; i < 5000; i++) {
    g.fillStyle = rgb([[96, 136, 58], [70, 110, 52], [130, 160, 74]][i % 3], rnd(0.25, 0.55))
    g.fillRect(rnd(w), rnd(h), rnd(1.5, 4), rnd(1.5, 4))
  }
  // feather the outer edge into the park grass so there is no seam
  const fe = 1.6 * PX,
    base = (a) => rgb(GRASS.base, a)
  for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [
    [0, 0, fe, 0, 0, 0, fe, h],
    [w, 0, w - fe, 0, w - fe, 0, fe, h],
    [0, 0, 0, fe, 0, 0, w, fe],
    [0, h, 0, h - fe, 0, h - fe, w, fe],
  ]) {
    const gr = g.createLinearGradient(x0, y0, x1, y1)
    gr.addColorStop(0, base(0.9))
    gr.addColorStop(1, base(0))
    g.fillStyle = gr
    g.fillRect(rx, ry, rw, rh)
  }
})
const pitch = mesh(new THREE.PlaneGeometry(L + PM * 2, W + PM * 2, 19, 13), grassDetail(new THREE.MeshToonMaterial({ map: pitchTex, gradientMap: gradTex }), (L + PM * 2) / 1.5, (W + PM * 2) / 1.5, 0.4, 0, [L + PM * 2, W + PM * 2, -PM, -PM]), false, true)
pitch.rotation.x = -Math.PI / 2
scene.add(pitch)

const WIND = { value: 0 }
// grass tufts + flowers (instanced)
const GRASS_IMS = []
{
  const blade = new THREE.BufferGeometry()
  const v = []
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2,
      r = 0.05,
      h = rnd(0.18, 0.32),
      lx = Math.cos(a) * 0.06,
      lz = Math.sin(a) * 0.06
    v.push(lx - r * Math.sin(a), 0, lz + r * Math.cos(a), lx + r * Math.sin(a), 0, lz - r * Math.cos(a), lx * 2.4, h, lz * 2.4)
  }
  blade.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
  blade.computeVertexNormals()
  const N = 7000
  const gmat = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: gradTex, side: THREE.DoubleSide })
  gmat.onBeforeCompile = (sh) => {
    dappleHook(sh)
    sh.uniforms.uTime = WIND
    sh.vertexShader =
      'uniform float uTime;\n' +
      sh.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n  vec4 wp=instanceMatrix*vec4(0.,0.,0.,1.); float hh=position.y; transformed.x+=sin(uTime*1.8+wp.x*.35+wp.z*.22)*hh*.6; transformed.z+=cos(uTime*1.3+wp.x*.21)*hh*.3;'
      )
  }
  const im = new THREE.InstancedMesh(blade, gmat, N)
  const m = new THREE.Matrix4(),
    q = new THREE.Quaternion(),
    c = new THREE.Color()
  let n = 0
  const greens = [0x5f8a3a, 0x75963f, 0x4b7a37, 0x93a24c]
  while (n < N) {
    let x = rnd(-14, L + 14),
      y = rnd(-6, W + 14)
    const inPitch = x > -1 && x < L + 1 && y > -1 && y < W + 1
    if (inPitch) continue
    const s = rnd(0.9, 1.9) * (y > W + 2 ? 1.45 : 1)
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd(6))
    m.compose(new THREE.Vector3(x - L / 2, 0, y - W / 2), q, new THREE.Vector3(s, s * rnd(0.8, 1.4), s))
    im.setMatrixAt(n, m)
    im.setColorAt(n, c.set(greens[n % 4]))
    n++
  }
  im.receiveShadow = true
  scene.add(im)
  GRASS_IMS.push({ im, n: N })
  // short tufts on the playing surface itself: keep clear of the chalk and the worn goalmouths
  const nearLine = (x, y) => {
    const d = [Math.abs(y), Math.abs(y - W), Math.abs(x), Math.abs(x - L), Math.abs(x - L / 2), Math.abs(hyp(x - L / 2, y - W / 2) - 6)]
    for (const gx of [0, L]) {
      const u = Math.abs(x - gx)
      if (Math.abs(y - W / 2) < BOX_HW + 0.3) d.push(Math.abs(u - BOX_D))
      if (u < BOX_D + 0.3) d.push(Math.abs(Math.abs(y - W / 2) - BOX_HW))
      if (Math.abs(y - W / 2) < 5.8) d.push(Math.abs(u - 4))
      if (u < 4.3) d.push(Math.abs(Math.abs(y - W / 2) - 5.5))
    }
    return Math.min(...d) < 0.4
  }
  const worn = (x, y) => hyp((Math.min(x, L - x) - 2.6) / 4.6, (y - W / 2) / 3.4) < 1 || hyp(x - L / 2, y - W / 2) < 3
  const NP = 26000,
    pim = new THREE.InstancedMesh(blade, gmat, NP),
    pg = [0x4c7634, 0x587f38, 0x44692e, 0x66883c]
  n = 0
  while (n < NP) {
    const x = rnd(-0.6, L + 0.6),
      y = rnd(-0.6, W + 0.6)
    if (nearLine(x, y) || worn(x, y)) continue
    const s = rnd(0.4, 0.75) * (y > W * 0.7 ? 1.25 : 1) // taller toward the camera
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd(6))
    m.compose(new THREE.Vector3(x - L / 2, 0, y - W / 2), q, new THREE.Vector3(s, s * rnd(0.8, 1.35), s))
    pim.setMatrixAt(n, m)
    pim.setColorAt(n, c.set(pg[n % 4]))
    n++
  }
  pim.receiveShadow = true
  scene.add(pim)
  GRASS_IMS.push({ im: pim, n: NP })
  const NF = 1600,
    fl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.07, 0), new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: gradTex }), NF)
  const fc = [0xffffff, 0xfff3a6, 0xffd23f, 0xffb3c7, 0xffffff, 0xc9b8ff]
  n = 0
  while (n < NF) {
    const x = rnd(-14, L + 14),
      y = rnd(-6, W + 14)
    if (x > -1.5 && x < L + 1.5 && y > -1.5 && y < W + 1.5 && Math.random() < 0.8) continue // a few daisies on the pitch too
    m.compose(new THREE.Vector3(x - L / 2, rnd(0.1, 0.22), y - W / 2), q.identity(), new THREE.Vector3(1, 0.5, 1).multiplyScalar(rnd(0.8, 1.4)))
    fl.setMatrixAt(n, m)
    fl.setColorAt(n, c.set(fc[n % fc.length]))
    n++
  }
  scene.add(fl)
}

// gravel road by the houses, a dirt track along the far touchline, and a low stone wall
{
  const gravel = canvasTex(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = '#dcc69c'
      g.fillRect(0, 0, w, h)
      noiseWash(g, w, h, 4, 3, 3, 71, (n) => (n < 0.5 ? [170, 140, 100, (0.5 - n) * 0.8] : [246, 230, 196, (n - 0.5) * 0.7]))
      for (let i = 0; i < 900; i++) {
        const x = rnd(w),
          y = rnd(h),
          r = rnd(1.2, 3.4)
        g.fillStyle = 'rgba(110,84,56,.22)'
        g.beginPath()
        g.ellipse(x + 1, y + 1.2, r, r * 0.7, 0, 0, 7)
        g.fill()
        g.fillStyle = ['#c9b085', '#efe1c2', '#b39a72', '#e3cfa6', '#d6c4a4'][i % 5]
        g.beginPath()
        g.ellipse(x, y, r, r * 0.7, rnd(3), 0, 7)
        g.fill()
      }
    },
    true
  )
  gravel.repeat.set(700 / 3, 3)
  const path = mesh(new THREE.PlaneGeometry(700, 9), new THREE.MeshToonMaterial({ map: gravel, gradientMap: gradTex }), false, true)
  path.rotation.x = -Math.PI / 2
  path.position.set(0, 0.01, -W / 2 - 26)
  scene.add(path)
  // worn dirt track where kids walk and sit, ragged at the edges
  const track = canvasTex(
    512,
    128,
    (g, w, h) => {
      noiseWash(g, w, h, 2, 8, 4, 83, (n, u, v) => {
        const d = Math.abs(v - 0.5) * 2
        const a = sstep(0.95, 0.45, d + (n - 0.5) * 0.9)
        const k = clamp((n - 0.25) * 1.6, 0, 1)
        return [lerp(150, 204, k), lerp(116, 172, k), lerp(78, 122, k), a * 0.85]
      })
      for (let i = 0; i < 1400; i++) {
        const y = h / 2 + rnd(-0.3, 0.3) * h
        g.fillStyle = Math.random() < 0.5 ? 'rgba(236,214,166,.5)' : 'rgba(92,68,44,.3)'
        g.fillRect(rnd(w), y, rnd(1, 3), rnd(1, 2))
      }
    },
    true
  )
  track.repeat.set((L + 40) / 8, 1)
  const trackM = mesh(
    new THREE.PlaneGeometry(L + 40, 3.2),
    new THREE.MeshToonMaterial({ map: track, gradientMap: gradTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
    false,
    true
  )
  trackM.rotation.x = -Math.PI / 2
  trackM.position.set(0, 0.012, -W / 2 - 3.4)
  scene.add(trackM)
  const stone = canvasTex(
    256,
    64,
    (g, w, h) => {
      g.fillStyle = '#b9a27c'
      g.fillRect(0, 0, w, h)
      let y = 0
      while (y < h) {
        const rh = rnd(14, 22)
        let x = -rnd(0, 30)
        while (x < w) {
          const sw = rnd(22, 46)
          g.fillStyle = ['#ead8b2', '#e0c99c', '#f1e2c2', '#d8bf92', '#e7d1a6'][(Math.random() * 5) | 0]
          g.beginPath()
          g.roundRect ? g.roundRect(x + 1.5, y + 1.5, sw - 3, rh - 3, 4) : g.rect(x + 1.5, y + 1.5, sw - 3, rh - 3)
          g.fill()
          g.fillStyle = 'rgba(255,255,255,.18)'
          g.fillRect(x + 3, y + 2.5, sw - 8, 2)
          x += sw
        }
        y += rh
      }
      noiseWash(g, w, h, 2, 6, 3, 97, (n) => (n < 0.45 ? [96, 110, 60, (0.45 - n) * 0.9] : [0, 0, 0, 0]))
    },
    true
  )
  stone.repeat.set((L + 34) / 3, 1)
  // no wall between park and street (it read as a stadium barrier): a stone kerb and a pavement instead
  stone.repeat.set(140, 1)
  const kerb = mesh(new THREE.BoxGeometry(420, 0.22, 0.5), new THREE.MeshToonMaterial({ map: stone, gradientMap: gradTex }), false, true)
  kerb.position.set(0, 0.11, -W / 2 - 21.5)
  scene.add(kerb)
  const pave = mesh(new THREE.PlaneGeometry(420, 3), toon(0xe3d2ae), false, true)
  pave.rotation.x = -Math.PI / 2
  pave.position.set(0, 0.2, -W / 2 - 20)
  scene.add(pave)
  const wall = new THREE.Group()
  scene.add(wall)

}

// --- Mediterranean town ---
// sun-warmed plaster: ochre, apricot, cream and terracotta, with green and teal shutters
const PLASTER = ['#e6b06e', '#e49a62', '#eccb92', '#d6855a', '#e5aa66', '#cc7a4e', '#ead0a0', '#df9864'] // deep enough to hold colour in full sun
const SHUT = ['#2f6b4f', '#2f8a74', '#3b7fa8', '#4f7a3a']
function facadeTex(w, h, col, shut, shop, S = 40) {
  const cw = Math.round(w * S),
    ch = Math.round(h * S),
    lit = [] // window rects, for the night glow map
  const tex = canvasTex(cw, ch, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, ch)
    gr.addColorStop(0, col)
    gr.addColorStop(1, shade(col, -0.12))
    g.fillStyle = gr
    g.fillRect(0, 0, cw, ch)
    for (let i = 0; i < 60; i++) {
      const x = rnd(cw),
        y = rnd(ch),
        r = rnd(20, 90)
      const rg = g.createRadialGradient(x, y, 0, x, y, r)
      rg.addColorStop(0, Math.random() < 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(120,70,30,.09)')
      rg.addColorStop(1, 'rgba(0,0,0,0)')
      g.fillStyle = rg
      g.fillRect(x - r, y - r, r * 2, r * 2)
    }
    const cols = Math.max(2, Math.round(w / 3.4)),
      rows = Math.max(1, Math.round((h - 3.6) / 3))
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const x = ((c + 0.5) * cw) / cols,
          y = ch - (3.6 + r * 3 + 2.2) * S,
          ww = 0.95 * S,
          wh = 1.55 * S
        g.fillStyle = 'rgba(0,0,0,.12)'
        g.fillRect(x - ww / 2 - 0.55 * S + 3, y + 4, ww + 1.1 * S, wh)
        g.fillStyle = shut
        g.fillRect(x - ww / 2 - 0.5 * S, y, 0.46 * S, wh)
        g.fillRect(x + ww / 2 + 0.04 * S, y, 0.46 * S, wh)
        g.strokeStyle = 'rgba(0,0,0,.25)'
        g.lineWidth = 2
        for (let k = 1; k < 6; k++) {
          g.beginPath()
          g.moveTo(x - ww / 2 - 0.5 * S, y + (k * wh) / 6)
          g.lineTo(x - ww / 2 - 0.04 * S, y + (k * wh) / 6)
          g.moveTo(x + ww / 2 + 0.04 * S, y + (k * wh) / 6)
          g.lineTo(x + ww / 2 + 0.5 * S, y + (k * wh) / 6)
          g.stroke()
        }
        g.fillStyle = '#3a4f57'
        g.fillRect(x - ww / 2, y, ww, wh)
        lit.push([x - ww / 2, y, ww, wh])
        g.fillStyle = 'rgba(255,240,210,.35)'
        g.fillRect(x - ww / 2 + 4, y + 4, ww * 0.4, wh * 0.45)
        g.fillStyle = '#f6eee0'
        g.fillRect(x - ww / 2 - 0.55 * S, y + wh, ww + 1.1 * S, 0.14 * S)
        if (Math.random() < 0.45) {
          for (let k = 0; k < 6; k++) {
            g.fillStyle = ['#e0405a', '#ff7aa2', '#f0f0f0', '#e85a3a'][k % 4]
            g.beginPath()
            g.arc(x - ww / 2 + (k * ww) / 5, y + wh - 2, 5, 0, 7)
            g.fill()
          }
          g.fillStyle = '#4d8a35'
          g.fillRect(x - ww / 2, y + wh - 2, ww, 4)
        }
        if (r > 0 && Math.random() < 0.25) {
          g.strokeStyle = '#2b2b2b'
          g.lineWidth = 3
          g.strokeRect(x - ww / 2 - 0.6 * S, y + wh * 0.55, ww + 1.2 * S, wh * 0.45)
          for (let k = 0; k < 8; k++) {
            g.beginPath()
            g.moveTo(x - ww / 2 - 0.6 * S + (k * (ww + 1.2 * S)) / 7, y + wh * 0.55)
            g.lineTo(x - ww / 2 - 0.6 * S + (k * (ww + 1.2 * S)) / 7, y + wh)
            g.stroke()
          }
        }
      }
    // ground floor: doors / shop window
    const gy = ch - 3.2 * S
    g.fillStyle = shade(col, -0.18)
    g.fillRect(0, ch - 0.5 * S, cw, 0.5 * S)
    if (shop) {
      g.fillStyle = '#3a4f57'
      g.fillRect(cw * 0.12, gy + 0.6 * S, cw * 0.5, 2.1 * S)
      g.fillStyle = 'rgba(255,220,150,.45)'
      g.fillRect(cw * 0.12, gy + 0.6 * S, cw * 0.5, 2.1 * S)
      g.fillStyle = '#fff6e8'
      g.font = `${0.6 * S}px 'Kaushan Script', cursive`
      g.fillText(['Caffè', 'Panetteria', 'Gelato', 'Bar Sport'][Math.floor(rnd(4))], cw * 0.15, gy + 0.4 * S)
    }
    const dx = shop ? cw * 0.75 : cw * rnd(0.2, 0.7)
    g.fillStyle = '#6b3e26'
    g.beginPath()
    g.moveTo(dx - 0.6 * S, ch - 0.5 * S)
    g.lineTo(dx - 0.6 * S, gy + 0.9 * S)
    g.arc(dx, gy + 0.9 * S, 0.6 * S, Math.PI, 0)
    g.lineTo(dx + 0.6 * S, ch - 0.5 * S)
    g.fill()
    // bougainvillea climbing one corner: magenta blossom over dark leaves
    if (Math.random() < 0.45) {
      const bx = Math.random() < 0.5 ? rnd(0.2, 1.2) * S : cw - rnd(0.2, 1.2) * S,
        top = rnd(0.15, 0.45) * ch
      for (let i = 0; i < 420; i++) {
        const t = Math.random(),
          y = lerp(top, ch - 0.4 * S, Math.pow(t, 0.7)),
          spread = (1 - t * 0.6) * 1.6 * S + Math.sin(t * 9) * 0.3 * S,
          x = bx + rnd(-spread, spread) * (y < top + 1.2 * S ? 1.6 : 1)
        const leaf = i % 3 === 0
        g.fillStyle = leaf ? ['#2f5e2c', '#3f7334'][i % 2] : ['#d6337f', '#e94f98', '#b8236a', '#f07ab4'][i % 4]
        g.beginPath()
        g.arc(x, y, rnd(0.08, 0.17) * S, 0, 7)
        g.fill()
      }
    }
    // soft warm light from the low sun, fading down the wall
    const sunWash = g.createLinearGradient(0, 0, cw, ch)
    sunWash.addColorStop(0, 'rgba(255,214,150,.0)')
    sunWash.addColorStop(1, 'rgba(255,190,120,.16)')
    g.fillStyle = sunWash
    g.fillRect(0, 0, cw, ch)
  })
  // night: about half the windows glow warm, a few shop fronts too
  tex.userData.glow = canvasTex(cw, ch, (g) => {
    g.fillStyle = '#000'
    g.fillRect(0, 0, cw, ch)
    for (const [x, y, ww, wh] of lit) {
      if (Math.random() < 0.45) continue
      const rg = g.createLinearGradient(0, y, 0, y + wh)
      const warm = Math.random() < 0.7
      rg.addColorStop(0, warm ? '#ffcf7a' : '#ffe9b8')
      rg.addColorStop(1, warm ? '#e8903c' : '#f0c070')
      g.fillStyle = rg
      g.fillRect(x + 3, y + 3, ww - 6, wh - 6)
    }
    if (shop) {
      g.fillStyle = '#ffc874'
      g.fillRect(cw * 0.12, ch - 3.2 * S + 0.6 * S, cw * 0.5, 2.1 * S)
    }
  })
  return tex
}
const WINDOW_MATS = []
function shade(hex, a) {
  const n = parseInt(hex.slice(1), 16)
  let r = n >> 16,
    g = (n >> 8) & 255,
    b = n & 255
  const f = a < 0 ? 0 : 255,
    k = Math.abs(a)
  r = Math.round(r + (f - r) * k)
  g = Math.round(g + (f - g) * k)
  b = Math.round(b + (f - b) * k)
  return `rgb(${r},${g},${b})`
}
const roofTex = canvasTex(
  128,
  128,
  (g) => {
    g.fillStyle = '#c4623e'
    g.fillRect(0, 0, 128, 128)
    for (let y = 0; y < 128; y += 10) {
      g.fillStyle = 'rgba(90,30,15,.35)'
      g.fillRect(0, y, 128, 3)
      for (let x = ((y / 10) % 2) * 8; x < 128; x += 16) {
        g.fillStyle = 'rgba(255,180,140,.18)'
        g.fillRect(x, y + 3, 10, 6)
      }
    }
  },
  true
)
// one house: x is its left edge (pitch coordinates), y0 the ground it stands on, S the facade texel density
// (the hillside rows are far and blurred by the tilt-shift, so they get small textures)
const STREET_Z = -W / 2 - 34
function house(x, w, h, dpt, z, y0, i, S = 40, street = true) {
  {
    const col = PLASTER[i % PLASTER.length]
    const shop = street && Math.random() < 0.35
    const ft = facadeTex(w, h, col, SHUT[i % 4], shop, S)
    const front = new THREE.MeshToonMaterial({ map: ft, gradientMap: gradTex, emissive: 0xffffff, emissiveMap: ft.userData.glow, emissiveIntensity: 0 }),
      side = toon(new THREE.Color(col).getHex())
    const b = mesh(new THREE.BoxGeometry(w, h, dpt), [side, side, side, side, front, side], false, false)
    WINDOW_MATS.push(front)
    b.position.set(x + w / 2 - L / 2, y0 + h / 2, z)
    if (y0 > 0) {
      // plinth down into the terrace below, so no house floats on the slope
      const pl = mesh(new THREE.BoxGeometry(w, 3, dpt), side, false, false)
      pl.position.set(x + w / 2 - L / 2, y0 - 1.5, z)
      scene.add(pl)
    }
    scene.add(b)
    const rt = roofTex.clone()
    rt.needsUpdate = true
    rt.repeat.set(w / 3, 2)
    const roof = mesh(new THREE.ConeGeometry(1, 1, 4, 1), new THREE.MeshToonMaterial({ map: rt, gradientMap: gradTex }), false)
    roof.rotation.y = Math.PI / 4
    roof.scale.set(w * 0.76, rnd(2, 3.2), dpt * 0.76)
    roof.position.set(x + w / 2 - L / 2, y0 + h + roof.scale.y / 2, z)
    scene.add(roof)
    if (Math.random() < 0.5) {
      const ch = mesh(new THREE.BoxGeometry(0.7, 1.6, 0.7), toon(0xd9b48a), false)
      ch.position.set(x + w * rnd(0.25, 0.75) - L / 2, y0 + h + 1.6, z - 1)
      scene.add(ch)
    }
    if (shop || (street && Math.random() < 0.3)) {
      const st = canvasTex(64, 16, (g) => {
        for (let k = 0; k < 8; k++) {
          g.fillStyle =
            k % 2 ? '#fff4e2'
            : i % 2 ? '#d8483a'
            : '#2f8f7e'
          g.fillRect(k * 8, 0, 8, 16)
        }
      })
      const aw = mesh(new THREE.BoxGeometry(w * 0.62, 0.12, 2.4), new THREE.MeshToonMaterial({ map: st, gradientMap: gradTex }), false)
      aw.rotation.x = 0.38
      aw.position.set(x + w * 0.38 - L / 2, y0 + 3.3, z + dpt / 2 + 1.05)
      scene.add(aw)
      if (shop)
        for (let k = 0; k < 2; k++) {
          const t = new THREE.Group()
          const top = mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 14), toon(0xf4f1ea))
          top.position.y = 0.75
          t.add(top)
          const leg = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.75, 6), toon(0x333333))
          leg.position.y = 0.37
          t.add(leg)
          t.position.set(x + w * (0.2 + k * 0.3) - L / 2, 0, z + dpt / 2 + 2.3)
          scene.add(t)
        }
    }
  }
}
// the street facing the park, with a gap where the lane climbs the hill
{
  let x = -120,
    i = 0
  while (x < L + 120) {
    const w = rnd(9, 15)
    if (!(x + w > L / 2 - 6 && x < L / 2 + 6)) house(x, w, rnd(7, 12.5), rnd(7, 10), STREET_Z - rnd(0, 4), 0, i++)
    x += w + rnd(0, 2)
  }
}
// the village climbing the hill behind: terraces with stone retaining walls, a row of houses on each, the lane up
// the middle, and trees between (planted after the tree builders below)
const HILL_TREES = []
{
  const ROWS = 3,
    STEP_Z = 17,
    STEP_Y = 3.4
  const stoneM = toon(0xd8c096),
    turfM = toon(0x7f9f52)
  for (let r = 1; r <= ROWS; r++) {
    const z = STREET_Z - r * STEP_Z,
      y0 = r * STEP_Y
    // terrace: green top, stone front
    const t = mesh(new THREE.BoxGeometry(420, y0, STEP_Z + 2), [stoneM, stoneM, turfM, turfM, stoneM, stoneM], false, true)
    t.position.set(0, y0 / 2, z - 1)
    scene.add(t)
    let x = -95 + rnd(0, 6),
      i = r * 7
    while (x < L + 95) {
      const w = rnd(7, 12)
      const gap = x + w > L / 2 - 5 && x < L / 2 + 5
      if (!gap && Math.random() < 0.86) house(x, w, rnd(6, 10.5), rnd(6, 8), z - rnd(0, 3), y0, i++, 16, false)
      else if (!gap) HILL_TREES.push([x + w / 2, z - 2, y0])
      if (Math.random() < 0.45) HILL_TREES.push([x + w + 1, z + 5.5, y0])
      x += w + rnd(0.5, 3.5)
    }
  }
  // the lane: climbs from the street straight up the hill between the rows
  const run = ROWS * STEP_Z,
    rise = ROWS * STEP_Y
  const lane = mesh(new THREE.PlaneGeometry(8, Math.hypot(run, rise) + 4), toon(0xdcc69c), false, true)
  lane.rotation.x = -Math.PI / 2 + Math.atan2(rise, run)
  lane.position.set(0, rise / 2 + 0.08, STREET_Z - run / 2 + 2)
  scene.add(lane)
  // low walls along the lane
  for (const sx of [-4.3, 4.3]) {
    const lw = mesh(new THREE.BoxGeometry(0.5, 0.9, Math.hypot(run, rise) + 4), stoneM, false, true)
    lw.rotation.x = Math.atan2(rise, run)
    lw.position.set(sx, rise / 2 + 0.5, STREET_Z - run / 2 + 2)
    scene.add(lw)
  }
  // the hilltop: a green crown with a little chapel at the top of the lane
  const crown = mesh(new THREE.BoxGeometry(420, rise + 2, 60), [stoneM, stoneM, turfM, turfM, turfM, turfM], false, true)
  crown.position.set(0, (rise + 2) / 2, STREET_Z - run - 38)
  scene.add(crown)
  house(-6 + L / 2, 12, 9, 9, STREET_Z - run - 14, rise + 2, 3, 20, false)
  const tower = mesh(new THREE.BoxGeometry(3.4, 8, 3.4), toon(0xf3dfc0), false)
  tower.position.set(8.2, rise + 2 + 13, STREET_Z - run - 14)
  scene.add(tower)
  const cap = mesh(new THREE.ConeGeometry(2.8, 3, 4), toon(0xc4623e), false)
  cap.rotation.y = Math.PI / 4
  cap.position.set(8.2, rise + 2 + 18.5, STREET_Z - run - 14)
  scene.add(cap)
}
// legacy: the Bicycle Kicks town mesh (only if js/render/town-data.js is loaded again; index.html no longer loads it)
const TOWN_DZ = -74,
  TOWN_DY = 7,
  TOWN_S = 1.25
if (window.BK_TOWN) {
  const T = window.BK_TOWN,
    bin = (s) => {
      const b = atob(s),
        u = new Uint8Array(b.length)
      for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i)
      return u
    }
  const q = new Uint16Array(bin(T.pos).buffer),
    pos = new Float32Array(q.length)
  for (let i = 0; i < q.length; i += 3) {
    pos[i] = (T.lo[0] + q[i] * T.sc[0]) * TOWN_S
    pos[i + 1] = (T.lo[1] + q[i + 1] * T.sc[1]) * TOWN_S + TOWN_DY
    pos[i + 2] = (T.lo[2] + q[i + 2] * T.sc[2]) * TOWN_S + TOWN_DZ
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  // baked colours are sRGB; three.js wants vertex colours linear
  const c8 = bin(T.col),
    lut = new Float32Array(256).map((_, i) => Math.pow(i / 255, 2.2))
  const col = new Float32Array(c8.length)
  for (let i = 0; i < c8.length; i++) col[i] = lut[c8[i]]
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  if (T.wall) g.setAttribute('wall', new THREE.BufferAttribute(new Float32Array(bin(T.wall)), 1))
  else g.setAttribute('wall', new THREE.BufferAttribute(new Float32Array(c8.length / 3), 1))
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(bin(T.idx).buffer), 1))
  g.computeVertexNormals() // shading is flat (derivatives), but shadow bias still reads the normal attribute
  // scene fog (90-300 m) would wash the hillside out completely; it gets a lighter haze of its own instead,
  // toward the same fog colour so it still follows day / dusk / night
  const tm = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gradTex, flatShading: true, fog: false })
  // Walls get painted windows (the source mesh has none: the original game drew them in a shader too).
  // By day they are shutters or dark glass; at night some glow, following the street's window light.
  const TU = { uHaze: { value: scene.fog.color }, uWin: { value: 0 } }
  tm.onBeforeCompile = (sh) => {
    dappleHook(sh)
    Object.assign(sh.uniforms, TU)
    sh.vertexShader = sh.vertexShader
      .replace('void main() {', 'attribute float wall;\nvarying float vWall;\nvoid main() {\n  vWall = wall;')
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', `uniform vec3 uHaze;
uniform float uWin;
varying float vWall;
float bandAA(float x, float lo, float hi) { float e = fwidth(x) * .8 + 1e-4; return smoothstep(lo - e, lo + e, x) * (1. - smoothstep(hi - e, hi + e, x)); }
void main() {`)
      .replace(
        '#include <dithering_fragment>',
        `#include <dithering_fragment>
  if (vWall > .5) {
    vec3 gn = normalize(cross(dFdx(vDapW), dFdy(vDapW)));
    vec2 f = abs(gn.x) > abs(gn.z) ? vDapW.zy : vDapW.xy;
    vec2 cell = vec2(2.7, 3.4), id = floor(f / cell), uv = fract(f / cell);
    float h = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453);
    float far = 1. - smoothstep(260., 480., length(vViewPosition));
    float win = bandAA(uv.x, .32, .68) * bandAA(uv.y, .28, .8) * far * step(.12, h);
    vec3 shut = h < .55 ? vec3(.36, .55, .42) : h < .85 ? vec3(.3, .46, .55) : vec3(.22, .16, .14);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * shut * .8, win);
    float lit = step(.5, fract(h * 7.31)) * win;
    gl_FragColor.rgb += vec3(1., .7, .36) * lit * uWin * .85;
  }
  gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, .05 + .35 * smoothstep(120., 650., length(vViewPosition)));`
      )
  }
  const town = new THREE.Mesh(g, tm)
  town.frustumCulled = false
  town.onBeforeRender = () => (TU.uWin.value = WINDOW_MATS.length ? WINDOW_MATS[0].emissiveIntensity : 0)
  scene.add(town)
}
// distant hills
for (let i = 0; i < 9; i++) {
  const h = mesh(new THREE.IcosahedronGeometry(1, 3), toon(i % 2 ? 0x8fb08a : 0x9cba92), false)
  h.scale.set(rnd(70, 130), rnd(22, 40), 45)
  h.position.set(-420 + i * 105, -6, -270 - rnd(0, 50))
  scene.add(h)
}
// trees: lush, rounded, toon
const LEAF = canvasTex(
  256,
  256,
  (g, w, h) => {
    g.fillStyle = '#c9c9c9'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 900; i++) {
      const x = rnd(w),
        y = rnd(h),
        r = rnd(5, 11),
        v = Math.floor(rnd(150, 255))
      g.fillStyle = `rgb(${v},${v},${v})`
      g.beginPath()
      g.ellipse(x, y, r, r * 0.55, rnd(6), 0, 7)
      g.fill()
    }
    for (let i = 0; i < 160; i++) {
      const x = rnd(w),
        y = rnd(h),
        r = rnd(4, 9)
      g.fillStyle = 'rgba(60,60,60,.35)'
      g.beginPath()
      g.ellipse(x, y, r, r * 0.5, rnd(6), 0, 7)
      g.fill()
    }
  },
  true
)
LEAF.repeat.set(2, 2)
const _leaf = {}
function leafMat(c) {
  return _leaf[c] || (_leaf[c] = new THREE.MeshToonMaterial({ color: c, map: LEAF, gradientMap: gradTex }))
}
const TREES = []
// canopy palettes, dark core to sunlit crown: deep park green, cool green, warm olive
const TREE_PALS = [
  [0x3a662f, 0x4b7a36, 0x63903f, 0x8aa84e],
  [0x335c30, 0x44703a, 0x588546, 0x7c9c56],
  [0x56733b, 0x6a8a46, 0x84a055, 0xa7b86a],
]
function tree(x, z, s, cast = true, y = 0) {
  if (MK) {
    MK_TREES.push({ x: x - L / 2, z: z - W / 2, s, cast, y }) // built as MegaKit instances in buildMegaScene
    return
  }
  const g = new THREE.Group()
  const tr = mesh(new THREE.CylinderGeometry(0.2 * s, 0.34 * s, 3.2 * s, 8), toon(0x7a5338), cast)
  tr.position.y = 1.6 * s
  g.add(tr)
  const br = mesh(new THREE.CylinderGeometry(0.08 * s, 0.14 * s, 1.8 * s, 6), toon(0x7a5338), cast)
  br.position.set(0.5 * s, 2.9 * s, 0)
  br.rotation.z = -0.7
  g.add(br)
  const cols = TREE_PALS[(Math.random() * TREE_PALS.length) | 0]
  for (let k = 0; k < 7; k++) {
    const r = rnd(1.3, 2.1) * s,
      up = k / 6
    const f = mesh(new THREE.IcosahedronGeometry(r, 3), leafMat(cols[Math.min(3, Math.floor(up * 3.2 + rnd(0, 1)))]), false) // leaf shade comes from the dapple map
    f.position.set(rnd(-1.8, 1.8) * s, (3.4 + up * 2.6 + rnd(0, 0.6)) * s, rnd(-1.4, 1.4) * s)
    f.scale.y = 0.85
    g.add(f)
  }
  g.position.set(x - L / 2, y, z - W / 2)
  g.rotation.y = rnd(6)
  scene.add(g)
  TREES.push({ g, ph: rnd(6), amp: rnd(0.008, 0.016) })
}
// tall Mediterranean cypress: a dark flame shape that punctuates the soft canopy
function cypress(x, z, s, cast = true, y = 0) {
  const g = new THREE.Group()
  const tr = mesh(new THREE.CylinderGeometry(0.12 * s, 0.18 * s, 1.2 * s, 6), toon(0x6b4a32), cast)
  tr.position.y = 0.6 * s
  g.add(tr)
  const cm = [leafMat(0x2c5230), leafMat(0x355f35), leafMat(0x41703b)]
  for (let k = 0; k < 4; k++) {
    const f = mesh(new THREE.IcosahedronGeometry(1, 2), cm[Math.min(2, k)], false)
    const w = (1.05 - k * 0.2) * s
    f.scale.set(w, (2.4 - k * 0.35) * s, w)
    f.position.y = (2.4 + k * 1.9) * s
    g.add(f)
  }
  g.position.set(x - L / 2, y, z - W / 2)
  scene.add(g)
  TREES.push({ g, ph: rnd(6), amp: rnd(0.004, 0.008) })
}
for (let x = -46; x < L + 46; x += rnd(12, 18)) {
  if (Math.random() < 0.22) cypress(x, -rnd(10, 13), rnd(1.0, 1.25))
  else tree(x, -rnd(9, 14), rnd(1.15, 1.5))
}
for (let x = -80; x < L + 80; x += rnd(17, 26)) if (Math.abs(x - L / 2) > 7) tree(x, -rnd(15, 18), rnd(1.2, 1.5), false)
// hillside trees between the houses (pitch-space z, so add W / 2 back)
for (const [hx, hz, hy] of HILL_TREES) Math.random() < 0.4 ? cypress(hx, hz + W / 2, rnd(1.1, 1.5), false, hy) : tree(hx, hz + W / 2, rnd(1.0, 1.4), false, hy)
for (const x of [-9, -15, L + 9, L + 15]) for (const y of [2, W / 2 + 10, W - 1]) if (Math.random() < 0.8) tree(x, y, rnd(1, 1.3))
// loose clumps of shrubs along the park edge instead of a hedge line (MegaKit bushes, placed in megakit.js)
// --- leaf-shade map for the dapple cookie ---
// Canopies are flattened onto the ground along the sun ray. A ragged band of unseen trees behind the camera
// (the ones whose branches hang into the top corners) shades the near touchline.
buildMegaScene()
const SHADE_SRC = [...MK_SHADE]
{
  const v = new THREE.Vector3()
  for (const t of TREES) {
    t.g.updateMatrixWorld(true)
    t.g.traverse((m) => {
      if (!m.isMesh || m.geometry.type !== 'IcosahedronGeometry') return
      m.getWorldPosition(v)
      const sc = new THREE.Vector3()
      m.getWorldScale(sc)
      SHADE_SRC.push([v.x, v.y, v.z, m.geometry.parameters.radius * Math.max(sc.x, sc.z), 1])
    })
  }
  for (let x = -L / 2 - 40; x < L / 2 + 40; x += rnd(2.5, 4.5)) {
    const gap = Math.sin(x * 0.11) + Math.sin(x * 0.29 + 1.7)
    if (gap > 1.1) continue
    SHADE_SRC.push([x, rnd(4.5, 6), W / 2 + rnd(11, 14), rnd(2, 3.2), 0.95])
  }
}
function buildShade() {
  const g = SHADE_CV.getContext('2d'),
    w = SHADE_CV.width,
    h = SHADE_CV.height,
    M = DAPPLE.uShadeMap.value,
    S = sunVec()
  g.fillStyle = '#000'
  g.fillRect(0, 0, w, h)
  const ax = Math.atan2(S.z, S.x),
    stretch = Math.min(2.2, 1 / Math.max(0.2, S.y))
  for (const [x, y, z, r, a] of SHADE_SRC) {
    const gx = x - (S.x / S.y) * y,
      gz = z - (S.z / S.y) * y
    const px = ((gx - M.x) / M.z) * w,
      pz = ((gz - M.y) / M.w) * h
    const rx = (r / M.z) * w,
      rz = (r / M.w) * h
    g.save()
    g.translate(px, pz)
    g.rotate(ax)
    g.scale(stretch, 1)
    const rg = g.createRadialGradient(0, 0, 0, 0, 0, Math.max(rx, rz))
    rg.addColorStop(0, `rgba(255,255,255,${a})`)
    rg.addColorStop(0.55, `rgba(255,255,255,${a * 0.85})`)
    rg.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = rg
    g.beginPath()
    g.ellipse(0, 0, rx, rz, 0, 0, 7)
    g.fill()
    g.restore()
  }
  SHADE_TEX.needsUpdate = true
  DAPPLE._angle = TUNE.sunAngle
}
buildShade()

// lamps, benches, telegraph poles with sagging wires
const LAMP_MAT = new THREE.MeshToonMaterial({ color: 0xfff0b0, emissive: 0xffd77a, emissiveIntensity: 0.6, gradientMap: gradTex })
let FESTOON = null
// old lantern street lamps along the pavement: dark green post, glass lantern, little cap
const LAMP_IRON = toon(0x24433a)
for (let x = -24; x < L + 26; x += 14) {
  const g = new THREE.Group()
  const base = mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.5, 8), LAMP_IRON)
  base.position.y = 0.25
  g.add(base)
  const p = mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.6, 8), LAMP_IRON)
  p.position.y = 2.1
  g.add(p)
  const hd = mesh(new THREE.CylinderGeometry(0.22, 0.15, 0.55, 6), LAMP_MAT)
  hd.position.y = 4.15
  g.add(hd)
  const top = mesh(new THREE.ConeGeometry(0.3, 0.3, 6), LAMP_IRON)
  top.position.y = 4.58
  g.add(top)
  g.position.set(x - L / 2, 0.2, -W / 2 - 19.2)
  scene.add(g)
}
// night lighting for the pitch: always in the scene (intensity 0 by day) so switching looks never recompiles shaders
const NIGHT_LIGHTS = []
for (const x of [6, 26, 40, 58]) {
  const l = new THREE.PointLight(0xffc27a, 0, 22, 1.4)
  l.position.set(x - L / 2, 4.3, -W / 2 - 18.5)
  l.userData.k = 1
  scene.add(l)
  NIGHT_LIGHTS.push(l)
}
for (const x of [L * 0.22, L * 0.78]) {
  const l = new THREE.PointLight(0xdfe8ff, 0, 62, 1.7)
  l.position.set(x - L / 2, 13, W / 2 + 12)
  l.userData.k = 1.5
  scene.add(l)
  NIGHT_LIGHTS.push(l)
}
// (no festoon lights: FESTOON stays null and the light modes skip it)
const BENCH_WOOD = toon(0x3d86c0),
  BENCH_IRON = toon(0xe9e4d8)
for (let x = 6, bi = 0; x < L; x += 16, bi++) {
  const b = new THREE.Group()
  // two-slat seat and back, chunky, with an ink outline so they read at the sideline camera's distance
  for (const sz of [-0.12, 0.12]) {
    const seat = ink(mesh(new THREE.BoxGeometry(2.4, 0.1, 0.2), BENCH_WOOD), 1.04, 0.5)
    seat.position.set(0, 0.5, sz)
    b.add(seat)
  }
  for (const sy of [0.78, 0.98]) {
    const back = ink(mesh(new THREE.BoxGeometry(2.4, 0.14, 0.07), BENCH_WOOD), 1.04, 0.5)
    back.position.set(0, sy, -0.27)
    b.add(back)
  }
  for (const s of [-1, 1]) {
    const leg = mesh(new THREE.BoxGeometry(0.1, 0.5, 0.5), BENCH_IRON)
    leg.position.set(s * 1.05, 0.25, 0)
    b.add(leg)
    const up = mesh(new THREE.BoxGeometry(0.08, 0.55, 0.08), BENCH_IRON)
    up.position.set(s * 1.05, 0.8, -0.27)
    b.add(up)
  }
  // what kids leave on a bench: a kit bag, a balled-up jumper, a water bottle
  const R = prng(40 + bi)
  const bag = ink(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.62, 10), toon([0xe8504a, 0x2f6fb0, 0xf2c230, 0x27ae60][bi % 4])), 1.05, 0.4)
  bag.rotation.z = Math.PI / 2
  bag.position.set(-0.6 + R() * 0.3, 0.72, 0.02)
  b.add(bag)
  const jumper = mesh(new THREE.IcosahedronGeometry(0.17, 1), toon([0xfff4e2, 0xe84a8a, 0x3cc0c0, 0xff8f3a][(bi + 1) % 4]))
  jumper.scale.set(1.5, 0.55, 1.1)
  jumper.position.set(0.55 + R() * 0.2, 0.62, 0.04)
  b.add(jumper)
  const bottle = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.24, 8), toon(0x9fd6f0))
  bottle.position.set(1.0, 0.12, 0.35)
  b.add(bottle)
  b.position.set(x - L / 2, 0, -W / 2 - 3.6)
  scene.add(b)
}
{
  const poles = []
  for (let x = -60; x < L + 70; x += 22) {
    const p = mesh(new THREE.CylinderGeometry(0.13, 0.17, 9, 7), toon(0x6b513a), false)
    p.position.set(x - L / 2, 4.5, -W / 2 - 24)
    scene.add(p)
    const arm = mesh(new THREE.BoxGeometry(0.15, 0.15, 2.2), toon(0x6b513a), false)
    arm.position.set(x - L / 2, 8.5, -W / 2 - 24)
    scene.add(arm)
    poles.push(x - L / 2)
  }
  const wm = new THREE.LineBasicMaterial({ color: 0x2d2a28 })
  for (let i = 0; i < poles.length - 1; i++)
    for (const off of [-0.9, 0, 0.9]) {
      const pts = []
      for (let k = 0; k <= 12; k++) {
        const t = k / 12
        pts.push(new THREE.Vector3(lerp(poles[i], poles[i + 1], t), 8.6 - Math.sin(t * Math.PI) * 1.1, -W / 2 - 24 + off))
      }
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wm))
    }
}
// a bike leaning by the goal
{
  const b = new THREE.Group(),
    fm = toon(0xf07a2a),
    tm = toon(0x222222)
  for (const s of [-1, 1]) {
    const wh = mesh(new THREE.TorusGeometry(0.34, 0.04, 8, 24), tm)
    wh.position.set(s * 0.55, 0.36, 0)
    b.add(wh)
  }
  const bar = (x1, y1, x2, y2) => {
    const a = new THREE.Vector3(x1, y1, 0),
      c = new THREE.Vector3(x2, y2, 0)
    const m = mesh(new THREE.CylinderGeometry(0.035, 0.035, a.distanceTo(c), 6), fm)
    m.position.copy(a).add(c).multiplyScalar(0.5)
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), c.clone().sub(a).normalize())
    b.add(m)
  }
  bar(-0.55, 0.36, -0.05, 0.36)
  bar(-0.05, 0.36, 0.4, 0.85)
  bar(-0.55, 0.36, -0.15, 0.85)
  bar(-0.15, 0.85, 0.4, 0.85)
  bar(0.4, 0.85, 0.55, 0.36)
  bar(-0.05, 0.36, -0.15, 0.85)
  bar(-0.15, 0.85, -0.2, 1.0)
  bar(0.4, 0.85, 0.45, 1.12)
  const seat = mesh(new THREE.BoxGeometry(0.28, 0.06, 0.12), tm)
  seat.position.set(-0.2, 1.03, 0)
  b.add(seat)
  const hb = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 6), tm)
  hb.rotation.x = Math.PI / 2
  hb.position.set(0.45, 1.12, 0)
  b.add(hb)
  b.rotation.set(0, 0.4, 0.16)
  b.position.set(L + 4.2 - L / 2, 0, W / 2 + 5.5 - W / 2 + GHW * 0)
  b.position.z = 5.2
  scene.add(b)
}

// --- parked cars: chunky little hatchbacks in faded paint ---
function car(x, z, ry, col) {
  const g = new THREE.Group(),
    body = toon(col),
    glass = toon(0x2d4a5e),
    tyre = toon(0x222222),
    chrome = toon(0xe8e2d4)
  const lower = ink(mesh(new THREE.BoxGeometry(3.7, 0.75, 1.7), body), 1.03, 0.6)
  lower.position.y = 0.62
  g.add(lower)
  const cab = ink(mesh(new THREE.BoxGeometry(2.1, 0.7, 1.55), body), 1.03, 0.6)
  cab.position.set(-0.25, 1.32, 0)
  g.add(cab)
  for (const sz of [-0.79, 0.79]) {
    const w = mesh(new THREE.BoxGeometry(1.8, 0.48, 0.02), glass)
    w.position.set(-0.25, 1.36, sz)
    g.add(w)
  }
  for (const sx of [0.84, -1.34]) {
    const w = mesh(new THREE.BoxGeometry(0.02, 0.48, 1.35), glass)
    w.position.set(sx, 1.36, 0)
    g.add(w)
  }
  for (const [wx, wz] of [[1.2, 0.8], [-1.2, 0.8], [1.2, -0.8], [-1.2, -0.8]]) {
    const t = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 14), tyre)
    t.rotation.x = Math.PI / 2
    t.position.set(wx, 0.34, wz)
    g.add(t)
  }
  for (const sx of [1.86, -1.86]) {
    const bump = mesh(new THREE.BoxGeometry(0.12, 0.18, 1.72), chrome)
    bump.position.set(sx, 0.38, 0)
    g.add(bump)
  }
  g.position.set(x, 0, z)
  g.rotation.y = ry
  scene.add(g)
  return g
}
{
  const cols = [0xe0663e, 0x3f8f8a, 0xe9d8a6, 0x6b8fc4, 0xc94c3c, 0x8fb07a]
  let k = 0
  for (let x = -60; x < 60; x += rnd(9, 16)) if (Math.abs(x) > 6 && Math.random() < 0.7) car(x, -W / 2 - 23.3, rnd(-0.03, 0.03), cols[k++ % cols.length])
}

// --- goals ---
const netTex = canvasTex(
  128,
  128,
  (g, w, h) => {
    g.strokeStyle = 'rgba(250,244,228,.95)'
    g.lineWidth = 5
    g.lineCap = 'round'
    for (let i = 0; i <= w; i += 21) {
      g.beginPath()
      g.moveTo(i, 0)
      g.lineTo(i, h)
      g.stroke()
      g.beginPath()
      g.moveTo(0, i)
      g.lineTo(w, i)
      g.stroke()
    }
  },
  true
)
const NETS = []
function netHit(side, wy, wz) {
  const n = NETS[side]
  if (!n) return
  n.amp = 1
  n.ix = -(wy - W / 2)
  n.iy = wz - GH * 0.4
}
function makeGoal(side) {
  const g = new THREE.Group(),
    d = side ? 1 : -1,
    depth = 1.8,
    postM = toon(0xf7f1e3),
    r = 0.1
  const post = (x1, y1, z1, x2, y2, z2, rad = r) => {
    const a = new THREE.Vector3(x1, y1, z1),
      b = new THREE.Vector3(x2, y2, z2)
    const len = a.distanceTo(b)
    const m = mesh(new THREE.CylinderGeometry(rad, rad, len, 12), postM)
    m.position.copy(a).add(b).multiplyScalar(0.5)
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())
    if (rad > 0.06) ink(m, 1.22, 0.02)
    g.add(m)
    // rounded joints, so the frame reads as one painted tube rather than separate sticks
    for (const p of [a, b]) {
      const j = mesh(new THREE.SphereGeometry(rad * 1.04, 12, 8), postM)
      j.position.copy(p)
      g.add(j)
    }
  }
  // ground frame along the back and sides, holding the net down
  const d0 = side ? 1 : -1
  post(d0 * 1.8, 0.04, -GHW, d0 * 1.8, 0.04, GHW, 0.04)
  post(0, 0.04, -GHW, d0 * 1.8, 0.04, -GHW, 0.04)
  post(0, 0.04, GHW, d0 * 1.8, 0.04, GHW, 0.04)
  post(0, 0, -GHW, 0, GH, -GHW)
  post(0, 0, GHW, 0, GH, GHW)
  post(0, GH, -GHW - r, 0, GH, GHW + r)
  post(d * depth, 0, -GHW, d * depth, GH * 0.8, -GHW, 0.04)
  post(d * depth, 0, GHW, d * depth, GH * 0.8, GHW, 0.04)
  post(d * depth, GH * 0.8, -GHW, d * depth, GH * 0.8, GHW, 0.04)
  post(0, GH, -GHW, d * depth, GH * 0.8, -GHW, 0.04)
  post(0, GH, GHW, d * depth, GH * 0.8, GHW, 0.04)
  const nm = (w, h) => {
    const t = netTex.clone()
    t.needsUpdate = true
    t.repeat.set(w * 1.25, h * 1.25)
    return new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, depthWrite: false })
  }
  const back = mesh(new THREE.PlaneGeometry(GHW * 2, GH * 0.8, 16, 8), nm(GHW * 2, GH * 0.8), false)
  back.rotation.y = Math.PI / 2
  back.position.set(d * depth, GH * 0.4, 0)
  g.add(back)
  NETS[side] = { back, base: back.geometry.attributes.position.array.slice(), amp: 0, ix: 0, iy: 0, dir: side ? 1 : -1 }
  const top = mesh(new THREE.PlaneGeometry(depth * 1.02, GHW * 2), nm(depth, GHW * 2), false)
  top.rotation.x = -Math.PI / 2
  top.rotation.y = d * 0.11
  top.position.set((d * depth) / 2, GH * 0.9, 0)
  g.add(top)
  for (const s of [-1, 1]) {
    const sd = mesh(new THREE.PlaneGeometry(depth, GH), nm(depth, GH), false)
    sd.position.set((d * depth) / 2, GH / 2, s * GHW)
    g.add(sd)
  }
  g.position.set(side ? L / 2 : -L / 2, 0, 0)
  scene.add(g)
}
makeGoal(0)
makeGoal(1)


// ================= foreground framing =================
// Overhanging leaves in the top corners, parented to the camera so they always frame the shot.
// The tilt-shift pass blurs them, which reads as a near layer of depth.
const CANOPY = new THREE.Group()
camera.add(CANOPY)
scene.add(camera)
{
  const pals = [leafMat(0x3b6a32), leafMat(0x4b7a36), leafMat(0x5f8a3c), leafMat(0x76a046)]
  // [screen x, screen y] in -1..1 (y up), radius in half-heights
  const clumps = []
  for (const side of [-1, 1]) {
    const n = side < 0 ? 9 : 6
    for (let k = 0; k < n; k++) {
      const t = k / (n - 1)
      clumps.push([side * (1.12 - t * (side < 0 ? 0.55 : 0.4)) + rnd(-0.05, 0.05), 1.24 - t * rnd(0.1, 0.2) + (k % 2) * 0.07, rnd(0.14, 0.27), side])
    }
  }
  for (const [x, y, r, side] of clumps) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), pals[(Math.random() * 4) | 0])
    m.userData = { x, y, r, side, ph: rnd(6) }
    m.scale.set(1.25, 0.8, 0.9)
    CANOPY.add(m)
  }
  // a dark branch reaching in from the left
  const br = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.07, 1, 6), toon(0x4a3424))
  br.userData = { branch: 1 }
  CANOPY.add(br)
}
const LEAVES = []
{
  const lm = [0xd8b44a, 0xc98f3a, 0x9fb54e, 0xe6c860].map((c) => new THREE.MeshToonMaterial({ color: c, gradientMap: gradTex, side: THREE.DoubleSide }))
  const geo = new THREE.CircleGeometry(0.09, 5)
  geo.scale(1, 0.55, 1)
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(geo, lm[i % 4])
    m.userData = { ph: rnd(6), sp: rnd(0.5, 1.1) }
    scene.add(m)
    LEAVES.push(m)
  }
}
function canopySway(t) {
  const d = 5.5,
    hh = d * Math.tan((camera.fov * Math.PI) / 360),
    hw = hh * camera.aspect
  for (const m of CANOPY.children) {
    const u = m.userData
    if (u.branch) {
      m.position.set(-hw * 0.78, hh * 1.0, -d - 0.3)
      m.scale.set(1, hw * 0.75, 1)
      m.rotation.set(0, 0, -1.25 + Math.sin(t * 0.7) * 0.015)
      continue
    }
    const sway = Math.sin(t * 0.8 + u.ph) * 0.02
    m.position.set(u.x * hw + sway * hw, u.y * hh + Math.cos(t * 0.6 + u.ph) * 0.012 * hh, -d - u.r)
    m.scale.set(u.r * hh * 1.3, u.r * hh * 0.85, u.r * hh)
  }
  // a few leaves drift down through the shot
  for (const m of LEAVES) {
    const u = m.userData
    u.ph += 0.004 * u.sp
    const k = (u.ph * 0.35) % 1
    m.position.set(CAM.x - L / 2 + ((u.ph * 9.7) % 28) - 14 + Math.sin(u.ph * 6) * 0.8, 7 - k * 7, (CAM.d - W / 2) * 0.6 + 4 + ((u.ph * 13.1) % 14))
    m.rotation.set(u.ph * 5, u.ph * 3, u.ph * 7)
  }
  for (const g of GRASS_IMS) g.im.count = Math.round(g.n * clamp(TUNE.grassDensity, 0, 1))
}
