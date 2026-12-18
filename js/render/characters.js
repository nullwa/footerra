'use strict'
// --- characters v3: shaped bodies, expressive faces ---
function srand(seed) {
  let s = (seed * 9301 + 49297) % 233280
  return () => (s = (s * 9301 + 49297) % 233280) / 233280
}
function lathe(pts, seg = 22) {
  return new THREE.LatheGeometry(
    pts.map(([r, y]) => new THREE.Vector2(r, y)),
    seg
  )
}
function limbGeo(r1, r2, len, seg = 12) {
  const g = new THREE.CylinderGeometry(r1, r2, len, seg, 1)
  g.translate(0, -len / 2, 0)
  return g
}
// anime cel shading for the kids: two hard tones, plus a warm rim of sunlight on the edge that faces the sun
const CEL_GRAD = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 255, 255, 255, 255]), 2, 1)
CEL_GRAD.minFilter = CEL_GRAD.magFilter = THREE.NearestFilter
CEL_GRAD.needsUpdate = true
function celHook(sh) {
  dappleHook(sh)
  const out = /#include <(output|opaque)_fragment>/
  sh.fragmentShader = sh.fragmentShader.replace(
    out,
    `#if NUM_DIR_LIGHTS > 0
    {
      vec3 vd = normalize(vViewPosition);
      float fr = 1. - max(dot(normal, vd), 0.);
      float sunSide = max(dot(normal, directionalLights[0].direction), 0.);
      outgoingLight += directionalLights[0].color * dappleLight(vDapW) * smoothstep(.62, .72, fr) * (.15 + .85 * sunSide) * .5;
    }
    #endif
    $&`
  )
}
const _cel = {}
function cel(c, extra) {
  const k = 'c' + c + (extra ? JSON.stringify(extra) : '')
  if (_cel[k]) return _cel[k]
  const m = new THREE.MeshToonMaterial(Object.assign({ color: c, gradientMap: CEL_GRAD }, extra || {}))
  m.onBeforeCompile = celHook
  m.customProgramCacheKey = () => 'cel'
  return (_cel[k] = m)
}
const _kitTex = {}
function kitTex(shirt, trim, num, gk) {
  const key = [shirt, trim, num, gk].join('|')
  if (_kitTex[key]) return _kitTex[key]
  const hex = (c) => '#' + new THREE.Color(c).getHexString()
  return (_kitTex[key] = canvasTex(256, 128, (g, w, h) => {
    const base = hex(shirt),
      tr = hex(trim)
    const gr = g.createLinearGradient(0, 0, 0, h)
    gr.addColorStop(0, shade(base, 0.08))
    gr.addColorStop(1, shade(base, -0.06))
    g.fillStyle = gr
    g.fillRect(0, 0, w, h)
    g.fillStyle = tr
    for (const u of [0.25, 0.75]) g.fillRect(u * w - 5, 0, 10, h) // side stripes
    g.fillStyle = shade(base, -0.18)
    for (const u of [0.25, 0.75]) {
      g.fillRect(u * w - 8, 0, 3, h)
      g.fillRect(u * w + 5, 0, 3, h)
    }
    g.fillStyle = tr
    g.fillRect(0, h - 9, w, 9) // hem
    g.fillStyle = shade(base, -0.2)
    g.fillRect(0, 0, w, 6) // neckline shade
    if (num) {
      g.fillStyle = gk ? '#1d1d1d' : '#fff8ec'
      g.font = "italic 800 58px 'Barlow Condensed', Impact, sans-serif"
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(num, w * 0.5, h * 0.46)
      g.font = "italic 800 22px 'Barlow Condensed', Impact, sans-serif"
      g.fillText(num, w * 0.06, h * 0.3)
      g.fillText(num, w * 1.06 - w, h * 0.3)
    }
  }))
}
function makeKid(o) {
  const toon = cel // kids use the anime cel ramp, not the painterly scenery ramp
  const lite = !!o.lite,
    R = srand(o.seed || 1),
    S = {}
  const root = new THREE.Group(),
    body = new THREE.Group()
  root.add(body)
  const hipY = 0.62
  body.position.y = hipY
  const skin = toon(o.skin),
    skinD = toon(new THREE.Color(o.skin).multiplyScalar(0.86).getHex()),
    shorts = toon(o.shorts),
    trim = toon(o.trim),
    sock = toon(o.sock),
    shoe = toon(o.shoe),
    sole = toon(0xf4f1ea),
    hair = toon(o.hair),
    hairD = toon(new THREE.Color(o.hair).multiplyScalar(0.75).getHex())
  const shirt = new THREE.MeshToonMaterial({ map: kitTex(o.shirt, o.trim, o.number, o.gk), gradientMap: CEL_GRAD })
  shirt.onBeforeCompile = celHook
  shirt.customProgramCacheKey = () => 'cel'
  const sleeveM = toon(o.shirt)
  const add = (par, geo, mat, x, y, z, f, along) => {
    const m = mesh(geo, mat)
    m.position.set(x, y, z)
    par.add(m)
    if (f && !lite) ink(m, f, along)
    return m
  }
  // legs
  for (const s of [-1, 1]) {
    const th = new THREE.Group()
    th.position.set(s * 0.098, -0.03, 0)
    body.add(th)
    add(th, limbGeo(0.088, 0.07, 0.27), skin, 0, 0, 0)
    const kn = new THREE.Group()
    kn.position.y = -0.27
    th.add(kn)
    add(kn, new THREE.SphereGeometry(0.07, 12, 10), skin, 0, 0, 0)
    add(kn, limbGeo(0.068, 0.054, 0.25), skin, 0, 0, 0)
    add(kn, limbGeo(0.066, 0.06, 0.15), sock, 0, -0.11, 0)
    if (!lite) {
      const st = add(kn, new THREE.TorusGeometry(0.066, 0.014, 6, 16), trim, 0, -0.15, 0)
      st.rotation.x = Math.PI / 2
    }
    const ft = new THREE.Group()
    ft.position.y = -0.27
    kn.add(ft)
    const sh = add(ft, new THREE.SphereGeometry(1, 14, 10), shoe, 0, -0.015, 0.045, 1.1, 1)
    sh.scale.set(0.074, 0.058, 0.135)
    const toe = add(ft, new THREE.SphereGeometry(1, 10, 8), shoe, 0, -0.02, 0.13)
    toe.scale.set(0.062, 0.045, 0.06)
    const so = add(ft, new THREE.CylinderGeometry(1, 1, 1, 16), sole, 0, -0.065, 0.05)
    so.scale.set(0.078, 0.024, 0.15)
    S[s < 0 ? 'thL' : 'thR'] = th
    S[s < 0 ? 'knL' : 'knR'] = kn
    S[s < 0 ? 'ftL' : 'ftR'] = ft
  }
  add(
    body,
    lathe([
      [0.17, -0.15],
      [0.205, -0.11],
      [0.215, 0],
      [0.205, 0.06],
      [0.19, 0.1],
    ]),
    shorts,
    0,
    0,
    0,
    1.06,
    0.25
  )
  // torso
  const chest = new THREE.Group()
  chest.position.y = 0.07
  body.add(chest)
  S.chest = chest
  const tor = add(
    chest,
    lathe([
      [0.2, 0],
      [0.212, 0.04],
      [0.2, 0.15],
      [0.214, 0.27],
      [0.205, 0.35],
      [0.16, 0.41],
      [0.08, 0.445],
    ]),
    shirt,
    0,
    0,
    0,
    1.07,
    0.3
  )
  tor.scale.z = 0.8
  if (!lite) {
    const col = add(chest, new THREE.TorusGeometry(0.078, 0.022, 8, 18), trim, 0, 0.44, 0)
    col.rotation.x = Math.PI / 2
    col.scale.y = 0.8
  }
  for (const s of [-1, 1]) {
    const shp = new THREE.Group()
    shp.position.set(s * 0.205, 0.355, 0)
    chest.add(shp)
    add(shp, new THREE.SphereGeometry(0.078, 12, 10), sleeveM, 0, -0.01, 0)
    add(shp, limbGeo(0.078, 0.088, 0.15), sleeveM, 0, 0, 0, 1.12, 0.2)
    if (!lite) {
      const sr = add(shp, new THREE.TorusGeometry(0.086, 0.013, 6, 16), trim, 0, -0.148, 0)
      sr.rotation.x = Math.PI / 2
    }
    add(shp, limbGeo(0.054, 0.048, 0.21), skin, 0, -0.02, 0)
    const el = new THREE.Group()
    el.position.y = -0.22
    shp.add(el)
    add(el, limbGeo(0.049, 0.04, 0.17), skin, 0, 0, 0)
    const hd = add(el, new THREE.SphereGeometry(1, 12, 10), o.gk ? toon(0xf4f4f4) : skin, 0, -0.2, 0.005, 1.15)
    hd.scale.set(o.gk ? 0.07 : 0.052, o.gk ? 0.08 : 0.064, o.gk ? 0.06 : 0.044)
    add(el, new THREE.SphereGeometry(o.gk ? 0.028 : 0.02, 8, 6), o.gk ? toon(0xf4f4f4) : skin, s * -0.01, -0.17, 0.045)
    S[s < 0 ? 'shL' : 'shR'] = shp
    S[s < 0 ? 'elL' : 'elR'] = el
  }
  // head
  const head = new THREE.Group()
  head.position.y = 0.47
  chest.add(head)
  S.head = head
  add(head, limbGeo(0.058, 0.064, 0.1), skin, 0, 0.06, 0)
  const skull = add(head, new THREE.SphereGeometry(0.25, 26, 20), skin, 0, 0.21, 0, 1.05)
  skull.scale.set(1, 0.95, 0.97)
  const jaw = add(head, new THREE.SphereGeometry(0.19, 18, 14), skin, 0, 0.13, 0.035)
  jaw.scale.set(1, 0.8, 0.9)
  for (const s of [-1, 1]) {
    const ea = add(head, new THREE.SphereGeometry(0.055, 10, 8), skinD, s * 0.245, 0.19, -0.01)
    ea.scale.set(0.45, 0.95, 0.75)
  }
  S.eyes = []
  S.brows = []
  if (!lite) {
    const white = toon(0xffffff),
      iris = toon(o.eye || 0x3b2a20),
      dark = toon(0x120d0a),
      blush = toon(0xff8f8f, { transparent: true, opacity: 0.42 })
    for (const s of [-1, 1]) {
      const eg = new THREE.Group()
      eg.position.set(s * 0.092, 0.2, 0.205)
      eg.rotation.y = s * 0.28
      head.add(eg)
      S.eyes.push(eg)
      const w = add(eg, new THREE.SphereGeometry(1, 16, 12), white, 0, 0, 0)
      w.scale.set(0.058, 0.075, 0.022)
      const ir = add(eg, new THREE.SphereGeometry(1, 16, 12), iris, 0, -0.006, 0.012)
      ir.scale.set(0.043, 0.055, 0.016)
      const pu = add(eg, new THREE.SphereGeometry(1, 12, 10), dark, 0, -0.008, 0.02)
      pu.scale.set(0.024, 0.031, 0.01)
      add(eg, new THREE.SphereGeometry(0.012, 8, 6), white, s * -0.013, 0.018, 0.028)
      add(eg, new THREE.SphereGeometry(0.006, 6, 4), white, s * 0.012, -0.02, 0.026)
      const lash = add(eg, new THREE.TorusGeometry(0.058, 0.009, 6, 16, Math.PI), dark, 0, 0.003, 0.006)
      lash.scale.set(1, 1.28, 0.6)
      const br = add(head, new THREE.CapsuleGeometry(0.013, 0.06, 3, 6), hairD, s * 0.094, 0.305, 0.205)
      br.rotation.set(-0.25, s * 0.28, Math.PI / 2 + s * 0.12)
      S.brows.push(br)
      const ck = add(head, new THREE.SphereGeometry(0.04, 10, 8), blush, s * 0.135, 0.115, 0.19)
      ck.scale.set(1, 0.55, 0.4)
    }
    const nose = add(head, new THREE.SphereGeometry(0.026, 10, 8), skinD, 0, 0.14, 0.248)
    nose.scale.set(1, 0.75, 0.9)
    const sm = add(head, new THREE.TorusGeometry(0.038, 0.009, 6, 14, Math.PI), toon(0x7a2e22), 0, 0.075, 0.222)
    sm.rotation.z = Math.PI
    S.mSmile = sm
    const mo = new THREE.Group()
    mo.position.set(0, 0.07, 0.218)
    head.add(mo)
    S.mOpen = mo
    mo.visible = false
    const mi = add(mo, new THREE.SphereGeometry(1, 12, 10), toon(0x5a1a14), 0, 0, 0)
    mi.scale.set(0.042, 0.034, 0.018)
    const tg = add(mo, new THREE.SphereGeometry(1, 10, 8), toon(0xe06a6a), 0, -0.014, 0.008)
    tg.scale.set(0.026, 0.014, 0.012)
  } else {
    for (const s of [-1, 1]) {
      const e = add(head, new THREE.SphereGeometry(0.03, 8, 6), toon(0x15100c), s * 0.09, 0.2, 0.225)
      e.scale.set(0.8, 1.2, 0.5)
    }
  }
  // hair
  const st = o.style,
    HC = [0, 0.21, 0]
  const cap = add(head, new THREE.SphereGeometry(0.262, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.54), hair, HC[0], HC[1], HC[2] - 0.012, 1.05)
  cap.rotation.x = -0.34
  const blob = (x, y, z, r, sx, sy, sz, rx = 0, ry = 0, rz = 0, mat = hair, f = 1.07) => {
    const m = add(head, new THREE.SphereGeometry(r, 12, 10), mat, x, y, z, f)
    m.scale.set(sx, sy, sz)
    m.rotation.set(rx, ry, rz)
    return m
  }
  if (st === 0) {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + R()
      blob(Math.cos(a) * 0.14, 0.41 + R() * 0.03, Math.sin(a) * 0.12 - 0.03, 0.1, 1, 0.62, 1.25, R() * 0.6 - 0.3, a, 0)
    }
    for (const x of [-0.12, -0.03, 0.07]) blob(x, 0.35, 0.17, 0.07, 1.1, 0.75, 0.9, 0.7, 0, x * 2)
  }
  if (st === 1) {
    for (let i = 0; i < 11; i++) {
      const a = (i / 10 - 0.5) * Math.PI * 1.5
      const c = add(head, new THREE.ConeGeometry(0.075, 0.3, 7), hair, Math.sin(a) * 0.15, 0.38 + Math.cos(a) * 0.06, -0.05 - Math.cos(a) * 0.08, 1.08, 1)
      c.rotation.set(-0.75 + R() * 0.3, 0, -Math.sin(a) * 1.0)
    }
    for (const x of [-0.1, 0.02, 0.12]) {
      const c = add(head, new THREE.ConeGeometry(0.06, 0.2, 6), hair, x, 0.36, 0.16, 1.08, 1)
      c.rotation.set(1.5, 0, -x * 3)
    }
  }
  if (st === 2) {
    blob(-0.11, 0.33, 0.15, 0.08, 1.2, 0.7, 0.9, 0.6, 0, 0.5)
    blob(0.1, 0.33, 0.15, 0.08, 1.2, 0.7, 0.9, 0.6, 0, -0.5)
    const tl = new THREE.Group()
    tl.position.set(0, 0.33, -0.22)
    head.add(tl)
    S.tail = tl
    add(tl, new THREE.TorusGeometry(0.05, 0.02, 6, 14), toon(o.trim), 0, 0, 0).rotation.x = Math.PI / 2
    blob(0, 0.32, -0.2, 0.085, 1, 1, 1)
    const t1 = add(tl, new THREE.CapsuleGeometry(0.07, 0.18, 4, 10), hair, 0, -0.13, -0.04, 1.1, 0.3)
    t1.rotation.x = 0.25
    const t2 = add(tl, new THREE.SphereGeometry(0.065, 10, 8), hair, 0, -0.28, -0.07, 1.1)
    t2.scale.set(0.9, 1.3, 0.9)
  }
  if (st === 3) {
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2 * 3 + R(),
        lat = (i % 3) / 3
      blob(Math.cos(a) * (0.2 - lat * 0.08), 0.3 + lat * 0.12 + R() * 0.02, Math.sin(a) * (0.18 - lat * 0.07) - 0.03, 0.095, 1, 1, 1)
    }
  }
  if (st === 4) {
    for (const s of [-1, 1]) blob(s * 0.19, 0.15, -0.03, 0.14, 0.5, 1.25, 1.05)
    blob(0, 0.36, 0.13, 0.15, 1.55, 0.5, 0.75, 0.3)
    blob(0, 0.22, -0.17, 0.2, 1.15, 1, 0.7)
  }
  if (st === 5) {
    cap.scale.setScalar(0.985)
    blob(0.05, 0.4, 0.14, 0.1, 1.4, 0.55, 0.9, 0.5, 0, -0.3)
  }
  root.scale.setScalar(o.scale || 1.25)
  scene.add(root)
  // soft contact shadow
  const bs = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), BLOB_MAT)
  bs.rotation.x = -Math.PI / 2
  bs.renderOrder = 1
  scene.add(bs)
  return { root, body, hipY, blob: bs, ...S, yaw: 0, blinkT: 1 + R() * 3, tailA: 0.5, tailV: 0, pvx: 0, pvy: 0, lean: 0 }
}
const BLOB_MAT = new THREE.MeshBasicMaterial({
  map: canvasTex(64, 64, (g) => {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    r.addColorStop(0, 'rgba(20,30,10,.55)')
    r.addColorStop(0.6, 'rgba(20,30,10,.25)')
    r.addColorStop(1, 'rgba(20,30,10,0)')
    g.fillStyle = r
    g.fillRect(0, 0, 64, 64)
  }),
  transparent: true,
  depthWrite: false,
})

const RIGS = []
const EYES = [0x3b2a20, 0x2c5d8a, 0x3d6b35, 0x4a3020]
function rigFor(i, p) {
  if (!RIGS[i]) {
    const T = TEAMS[p.team],
      gk = p.role === 'gk'
    RIGS[i] = makeKid({
      skin: new THREE.Color(p.skin).getHex(),
      shirt: new THREE.Color(gk ? T.gk : T.shirt).getHex(),
      trim:
        gk ? 0x2a2a2a
        : p.team ? 0xfff3dc
        : 0xfff3dc,
      shorts: new THREE.Color(gk ? 0x2a2a2a : T.shorts).getHex(),
      sock: gk ? 0x2a2a2a : 0xf8f6f0,
      shoe: [0xe04a35, 0x2b2b2b, 0x3a7bd5, 0xf2f2f2, 0xffc531][(i * 3) % 5],
      hair: new THREE.Color(p.hair).getHex(),
      style: (i * 5 + 2) % 6,
      seed: i + 7,
      gk,
      eye: EYES[i % 4],
      number: String(p.idx + (p.team ? 6 : 1)),
    })
  }
  return RIGS[i]
}
const FANS = []
for (let i = 0; i < 10; i++) {
  const k = makeKid({
    lite: true,
    skin: new THREE.Color(SKINS[i % 8]).getHex(),
    shirt: [0xe8504a, 0x3d7fd9, 0xf2c230, 0x9b59b6, 0x27ae60, 0xff8f3a, 0xffffff, 0xe84a8a, 0x3cc0c0, 0xf07a2a][i],
    trim: 0xffffff,
    shorts: 0x34495e,
    sock: 0xffffff,
    shoe: 0x222222,
    hair: new THREE.Color(HAIRS[(i + 3) % 8]).getHex(),
    style: i % 6,
    seed: 100 + i,
    scale: 1.12,
  })
  const nearGoal = i >= 7
  k.root.position.set(nearGoal ? (i === 7 ? L + 3.5 : L + 5) - L / 2 : rnd(4, L - 4) - L / 2, 0, nearGoal ? W / 2 + 6.5 + i * 0.9 - W / 2 : -W / 2 - rnd(2.2, 3.4))
  k.root.rotation.y = rnd(-0.3, 0.3)
  k.sit = i % 3 === 0 || nearGoal
  FANS.push(k)
}

