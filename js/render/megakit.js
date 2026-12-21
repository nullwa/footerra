'use strict'
// ================= Quaternius Stylized Nature MegaKit =================
// Decodes window.MEGAKIT (baked by tools/bake_megakit.py) into instanced meshes that go through the same toon ramp,
// leaf-dapple light and ink outlines as the rest of the park. If megakit-data.js is missing, MK is null and
// environment.js keeps its procedural trees and hedge.
// Loaded before environment.js; its functions run from there, after gradTex, dappleHook, WIND and scene exist.
const MK_SHADE = [] // canopy blobs [x, y, z, radius, strength] for the leaf-shade map
const MK = (() => {
  const D = window.MEGAKIT
  if (!D) return null
  const bytes = (s) => {
    const bin = atob(s),
      u = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i)
    return u.buffer
  }
  const deq = ([b, lo, ext], dims) => {
    const q = new Uint16Array(bytes(b)),
      f = new Float32Array(q.length)
    for (let i = 0; i < q.length; i++) {
      const d = i % dims
      f[i] = lo[d] + (q[i] / 65535) * ext[d]
    }
    return f
  }
  const _tex = {}
  function tex(name) {
    if (_tex[name]) return _tex[name]
    const t = new THREE.Texture()
    const img = new Image()
    img.onload = () => {
      t.image = img
      t.needsUpdate = true
    }
    img.src = D.tex[name]
    t.flipY = false // glTF UV convention
    t.encoding = THREE.sRGBEncoding
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
    return (_tex[name] = t)
  }
  const _geo = {}
  function geo(model, i) {
    const k = model + i
    if (_geo[k]) return _geo[k]
    const p = D.models[model][i],
      g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(deq(p.pos, 3), 3))
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(bytes(p.nor)), 3, true))
    g.setAttribute('uv', new THREE.BufferAttribute(deq(p.uv, 2), 2))
    if (p.col) {
      const grey = new Uint8Array(bytes(p.col)),
        c = new Uint8Array(grey.length * 3)
      for (let j = 0; j < grey.length; j++) c[j * 3] = c[j * 3 + 1] = c[j * 3 + 2] = grey[j]
      g.setAttribute('color', new THREE.BufferAttribute(c, 3, true))
    }
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(p.idx)), 1))
    return (_geo[k] = g)
  }
  // leaf cards are recoloured: keep the painted brush value of the texture, take the hue from the instance colour,
  // so canopies sit in the same Ghibli greens as the rest of the park instead of the kit's olive
  const RECOLOR = { Leaves_NormalTree: 1, Leaves_TwistedTree: 1 }
  // how much each material sways in the wind, per metre of height
  const SWAY = { Leaves_NormalTree: 0.012, Leaves_TwistedTree: 0.008, Grass: 0.09, Leaves: 0.06, Flowers: 0.06 }
  const _mat = {}
  function mat(name, vcol) {
    const k = name + (vcol ? '+c' : '')
    if (_mat[k]) return _mat[k]
    const d = D.mats[name],
      m = new THREE.MeshToonMaterial({
        color: 0xffffff,
        map: d.tex ? tex(d.tex) : null,
        gradientMap: gradTex,
        alphaTest: d.alphaTest ? Math.max(0.35, d.alphaTest) : 0,
        side: d.double ? THREE.DoubleSide : THREE.FrontSide,
        vertexColors: !!vcol,
      })
    const sway = SWAY[name] || 0,
      recolor = !!RECOLOR[name]
    m.onBeforeCompile = (sh) => {
      dappleHook(sh)
      if (sway) {
        sh.uniforms.uTime = WIND
        sh.vertexShader =
          'uniform float uTime;\n' +
          sh.vertexShader.replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
  vec4 mkO = instanceMatrix * vec4(0., 0., 0., 1.);
  float mkH = max(position.y, 0.);
  transformed.x += sin(uTime * 1.6 + mkO.x * .31 + mkO.z * .2 + position.z * .4) * mkH * ${sway.toFixed(3)};
  transformed.z += cos(uTime * 1.2 + mkO.x * .17 + position.x * .4) * mkH * ${(sway * 0.6).toFixed(3)};`
          )
      }
      if (recolor)
        sh.fragmentShader = sh.fragmentShader.replace(
          '#include <map_fragment>',
          `vec4 mkT = texture2D(map, vUv);
  diffuseColor.a *= mkT.a;
  diffuseColor.rgb *= mix(vec3(dot(mkT.rgb, vec3(.3, .59, .11)) * 2.4), mkT.rgb * 1.3, .25);`
        )
    }
    m.customProgramCacheKey = () => `mk|${sway}|${recolor}`
    return (_mat[k] = m)
  }
  const _m4 = new THREE.Matrix4(),
    _q = new THREE.Quaternion(),
    _y = new THREE.Vector3(0, 1, 0),
    _c = new THREE.Color()
  // list: [{ x, z, y?, s, ry, col? }] in scene metres; one InstancedMesh per primitive
  function place(model, list, { cast = false, castLeaves = false } = {}) {
    if (!list.length || !D.models[model]) return
    D.models[model].forEach((p, i) => {
      const leafy = !!(RECOLOR[p.mat] || SWAY[p.mat]) // bark casts, leaf cards don't (the dapple map shades for them)
      const im = new THREE.InstancedMesh(geo(model, i), mat(p.mat, p.col), list.length)
      list.forEach((o, n) => {
        _q.setFromAxisAngle(_y, o.ry || 0)
        _m4.compose(new THREE.Vector3(o.x, o.y || 0, o.z), _q, new THREE.Vector3(o.s, o.s, o.s))
        im.setMatrixAt(n, _m4)
        im.setColorAt(n, _c.set(RECOLOR[p.mat] && o.leaf ? o.leaf : o.col || 0xffffff))
      })
      im.castShadow = leafy ? castLeaves : cast
      im.receiveShadow = true
      im.userData.mk = model
      im.frustumCulled = false // instances spread across the whole park; the default bound sits at the origin
      scene.add(im)
    })
  }
  // canopy footprint for the dapple map, from the leaf primitive's baked bounds
  function shadeFrom(model, o) {
    const p = D.models[model].find((q) => RECOLOR[q.mat])
    if (!p) return
    const [, lo, ext] = p.pos,
      c = Math.cos(o.ry || 0),
      s = Math.sin(o.ry || 0)
    const r = ((ext[0] + ext[2]) / 4) * o.s
    for (const [ox, oz] of [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) {
      const lx = (lo[0] + ext[0] * (0.5 + ox * 0.5)) * o.s,
        lz = (lo[2] + ext[2] * (0.5 + oz * 0.5)) * o.s,
        ly = (lo[1] + ext[1] * 0.62) * o.s
      MK_SHADE.push([o.x + lx * c + lz * s, ly, o.z - lx * s + lz * c, r * (ox || oz ? 0.55 : 0.8), 1])
    }
  }
  return { place, shadeFrom, models: D.models }
})()

// ---- the park, dressed with the kit ----
// trees: tree() in environment.js queues positions here instead of building sphere trees
const MK_TREES = []
// Ghibli canopy greens, picked per tree (deep shade green, cool park green, warm sunlit olive)
const MK_LEAF = [0x5f9a3c, 0x4f8a3e, 0x6fa046, 0x83ad4c, 0x5a9446]
function buildMegaScene() {
  if (!MK) return
  const pick = (a) => a[(Math.random() * a.length) | 0]
  // park trees
  const byModel = {}
  for (const t of MK_TREES) {
    const model = pick(['CommonTree_1', 'CommonTree_2', 'CommonTree_3', 'CommonTree_4', 'CommonTree_5'])
    const o = { x: t.x, y: t.y || 0, z: t.z, s: t.s * 1.15, ry: rnd(6.28), leaf: pick(MK_LEAF), cast: t.cast }
    ;(byModel[model + (t.cast ? '|c' : '')] ||= []).push(o)
    MK.shadeFrom(model, o)
  }
  for (const k in byModel) MK.place(k.split('|')[0], byModel[k], { cast: k.endsWith('|c') })
  // two old twisted trees behind the far corners, leaning out over the park like the big tree in every Ghibli village
  const tw = [
    ['TwistedTree_1', { x: -L / 2 - 13, z: -W / 2 - 8, s: 0.78, ry: Math.PI + 0.35, leaf: 0x5a9440 }],
    ['TwistedTree_3', { x: L / 2 + 12, z: -W / 2 - 6, s: 0.74, ry: -0.3, leaf: 0x63993f }],
  ]
  for (const [m, o] of tw) {
    MK.place(m, [o], { cast: true })
    MK.shadeFrom(m, o)
  }
  // flowering shrubs along the park edge
  const hedge = [],
    hedgeF = []
  // clumps of two to four shrubs every few metres along the park edge, not a continuous hedge
  for (let x = -L / 2 - 30; x < L / 2 + 30; x += rnd(6, 11)) {
    if (Math.abs(x) < 5) continue // the lane
    const n = 2 + ((Math.random() * 3) | 0),
      z0 = -W / 2 - rnd(15, 18)
    for (let k = 0; k < n; k++) {
      const o = { x: x + rnd(-1.6, 1.6), z: z0 + rnd(-0.9, 0.9), s: rnd(0.7, 1.15), ry: rnd(6.28), leaf: pick([0x4f8a3e, 0x5a9446, 0x66a04a]) }
      ;(Math.random() < 0.4 ? hedgeF : hedge).push(o)
    }
  }
  MK.place('Bush_Common', hedge)
  MK.place('Bush_Common_Flowers', hedgeF)
  // undergrowth: wispy grass and wildflowers along the wall, round the goal ends and on the near touchline
  const groups = { Grass_Wispy_Tall: [], Grass_Wispy_Short: [], Grass_Common_Tall: [], Flower_3_Group: [], Flower_4_Group: [], Clover_1: [], Plant_1: [] }
  const SIZE = { Grass_Wispy_Tall: 0.42, Grass_Wispy_Short: 0.5, Grass_Common_Tall: 0.38, Flower_3_Group: 0.36, Flower_4_Group: 0.32, Clover_1: 0.5, Plant_1: 0.55 }
  const WEIGHT = [
    ['Grass_Wispy_Tall', 3],
    ['Grass_Wispy_Short', 4],
    ['Grass_Common_Tall', 2],
    ['Flower_3_Group', 2],
    ['Flower_4_Group', 2],
    ['Clover_1', 2],
    ['Plant_1', 1],
  ]
  const tot = WEIGHT.reduce((a, w) => a + w[1], 0)
  const drop = (x, y, k = 1) => {
    let r = Math.random() * tot,
      m = WEIGHT[0][0]
    for (const [n, w] of WEIGHT) if ((r -= w) < 0) {
      m = n
      break
    }
    groups[m].push({ x: x - L / 2, z: y - W / 2, s: SIZE[m] * rnd(0.75, 1.25) * k, ry: rnd(6.28) })
  }
  const nearBench = (x) => {
    for (let b = 6; b < L; b += 16) if (Math.abs(x - b) < 1.7) return true
    return false
  }
  for (let i = 0; i < 420; i++) {
    const x = rnd(-30, L + 30)
    if (!nearBench(x)) drop(x, rnd(-14, -4.5)) // wild margin between the pitch and the street
  }
  for (let i = 0; i < 140; i++) {
    const side = Math.random() < 0.5,
      x = side ? rnd(-14, -2.6) : rnd(L + 2.6, L + 14),
      y = rnd(-4, W + 9)
    if (Math.abs(y - W / 2) < GHW + 1.2 && (side ? x > -3.4 : x < L + 3.4)) continue // keep the goal mouths clear
    drop(x, y)
  }
  for (let i = 0; i < 260; i++) drop(rnd(-14, L + 14), rnd(W + 1.2, W + 10), 1.1) // lush near touchline, in front of the camera
  for (const m in groups) MK.place(m, groups[m])
  // rocks at the corners, pebbles scattered on the dirt track
  MK.place('Rock_Medium_1', [{ x: -L / 2 - 6, z: -W / 2 - 2.5, s: 0.42, ry: 0.6 }])
  MK.place('Rock_Medium_2', [{ x: L / 2 + 7, z: W / 2 + 4.5, s: 0.4, ry: 2.1 }])
  MK.place('Rock_Medium_3', [{ x: -L / 2 - 9, z: W / 2 + 6, s: 0.38, ry: 4 }, { x: L / 2 + 9.5, z: -W / 2 - 3, s: 0.32, ry: 1 }])
  for (const m of ['Pebble_Round_1', 'Pebble_Round_3', 'Pebble_Square_2']) {
    const l = []
    for (let i = 0; i < 26; i++) l.push({ x: rnd(-L / 2 - 18, L / 2 + 18), z: -W / 2 - rnd(2, 4.8), s: rnd(0.7, 1.3), ry: rnd(6.28) })
    MK.place(m, l)
  }
}
