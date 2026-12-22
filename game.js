// Draws a Match from sim.js, reads the controls, and runs the screens.
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Match, PITCH } from './sim.js'
import { mood, toon, ink } from './toon.js'
import { buildKid, world, bakeLand } from './look.js'
import { buildPark } from './park.js'
import { play as fx, wake, mute, snd } from './sound.js'
const $ = (i) => document.getElementById(i),
  V = (...a) => new THREE.Vector3(...a),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  lerp = (a, b, t) => a + (b - a) * t,
  test = location.hash.includes('test'),
  calm = matchMedia('(prefers-reduced-motion:reduce)').matches
const CAST = [
  ['striker', 'Blaze'],
  ['winger', 'Puffs'],
  ['defender', 'Rusty'],
  ['keeper', 'Mitts'],
  ['spark', 'Spark'],
  ['cloud', 'Cloud'],
  ['bobbie', 'Bobbie'],
  ['cap', 'Cap'],
]
const KITS = [
  ['Reds', '#c9472f', 1],
  ['Teals', '#2a8a85', 0],
  ['Golds', '#e0a02e', 3],
  ['Violets', '#77629f', 2],
]
const pref = { kit: 0, level: 'normal', minutes: 3, night: false, mute: false }
try {
  Object.assign(pref, JSON.parse(localStorage.getItem('footerra') || '{}'))
} catch (e) {}
const keep = () => {
  try {
    localStorage.setItem('footerra', JSON.stringify(pref))
  } catch (e) {}
}
const touch = matchMedia('(pointer:coarse)').matches
document.body.classList.toggle('touch', touch)
// ------------------------------------------------ stage
const r = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' })
r.shadowMap.enabled = true
r.shadowMap.type = THREE.PCFSoftShadowMap
let ratio = Math.min(devicePixelRatio, touch ? 1.6 : 2)
r.setPixelRatio(ratio)
const S = new THREE.Scene(),
  cam = new THREE.PerspectiveCamera(17, 1, 1, 120)
S.background = new THREE.Color().setRGB(0.014, 0.043, 0.024)
const sun = new THREE.DirectionalLight(0xffffff, 1)
sun.castShadow = true
sun.shadow.mapSize.setScalar(touch ? 1024 : 2048)
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 9, bottom: -9, near: 1, far: 34 })
sun.shadow.normalBias = 0.014
sun.shadow.bias = -0.0008
sun.shadow.radius = 1.4
S.add(sun, sun.target)
bakeLand(r)
const park = buildPark(S, touch ? 24000 : 50000)
const ringMat = (c) => new THREE.MeshBasicMaterial({ color: c, side: 2, depthWrite: false, transparent: true }),
  ringM = (a, b, c, y, n = 56) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(a, b, n, 1, Math.PI / 2, -Math.PI * 2), ringMat(c))
    m.rotation.x = -Math.PI / 2
    m.position.y = y
    return m
  }
const ring = new THREE.Group(),
  marker = new THREE.Group(),
  aim = ringM(0.34, 0.4, '#f6efe0', 0.055),
  arc = ringM(0.5, 0.6, '#f7cf3d', 0.068, 64),
  arcBg = ringM(0.485, 0.615, '#1d1512', 0.064)
ring.add(ringM(0.375, 0.47, '#1d1512', 0.056), ringM(0.395, 0.45, '#f7cf3d', 0.06), arcBg, arc)
{
  const t = (k, c, z) => {
    const s = new THREE.Shape([new THREE.Vector2(-0.15 * k, 0.13 * k), new THREE.Vector2(0.15 * k, 0.13 * k), new THREE.Vector2(0, -0.14 * k)]),
      m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: c }))
    m.position.z = z
    return m
  }
  marker.add(t(1.35, '#1d1512', 0), t(0.9, '#f7cf3d', 0.004))
}
S.add(ring, marker, aim)
// bits of grass and leaves
const BN = 90,
  bits = new THREE.InstancedMesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-0.03, 0, 0, 0.03, 0, 0, 0, 0.1, 0], 3)), new THREE.MeshBasicMaterial({ side: 2 }), BN),
  bit = Array.from({ length: BN }, () => ({ l: 0 })),
  BO = new THREE.Object3D()
bits.frustumCulled = false
for (let i = 0; i < BN; i++) bits.setColorAt(i, new THREE.Color('#5f8a2c'))
S.add(bits)
let bi = 0
function burst(x, y, z, n, v, cols = ['#8fae3a', '#4f7f34', '#35602f']) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28,
      q = Math.random() * v,
      k = bi++ % BN
    Object.assign(bit[k], { l: 0.5 + Math.random() * 0.6, x, y, z, vx: Math.cos(a) * q, vy: v * (0.5 + Math.random() * 0.8), vz: Math.sin(a) * q, s: 0.6 + Math.random() })
    bits.setColorAt(k, new THREE.Color(cols[i % cols.length]))
  }
  bits.instanceColor.needsUpdate = true
}
// ball and its streak
const ball = new THREE.Group()
S.add(ball)
const TN = 14,
  trail = []
const tg = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(TN * 6), 3))
tg.setAttribute(
  'a',
  new THREE.Float32BufferAttribute(
    Array.from({ length: TN * 2 }, (_, i) => 1 - (i >> 1) / (TN - 1)),
    1
  )
)
tg.setIndex(Array.from({ length: TN - 1 }, (_, i) => [i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2]).flat())
const streak = new THREE.Mesh(
  tg,
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: 2,
    uniforms: { k: { value: 0 } },
    vertexShader: 'attribute float a;varying float v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float k;varying float v;void main(){gl_FragColor=vec4(1.,.96,.82,v*v*.62*k);}',
  })
)
streak.frustumCulled = false
S.add(streak)
// ------------------------------------------------ players
const kids = []
let clips = {}
const ACT = { kick: ['kick', 0.52, 1.35], pass: ['pass', 0, 1.3], throw: ['throw', 0, 1.02], slide: ['slide', 0, 1], stumble: ['stumble', 0, 1], overhead: ['overhead', 0, 1.22] }
function makeKid(g, i) {
  const k = buildKid(g.scene),
    mix = new THREE.AnimationMixer(g.scene),
    act = {}
  for (const n in clips) {
    const a = (act[n] = mix.clipAction(clips[n]))
    a.play()
    a.setEffectiveWeight(0)
    a.enabled = false
    if (!['idle', 'run', 'cheer', 'hold', 'sad', 'shuffle'].includes(n)) {
      a.setLoop(THREE.LoopOnce)
      a.clampWhenFinished = true
    }
  }
  act.idle.time = i * 0.37
  act.cheer.time = i * 0.23
  S.add(g.scene)
  return { ...k, mix, act, w: {}, cur: null }
}
function poseKid(k, p, dt, al) {
  const x = lerp(p.px ?? p.x, p.x, al),
    z = lerp(p.pz ?? p.z, p.z, al)
  k.root.position.set(x, 0, z)
  k.root.rotation.y = Math.PI / 2 - p.face
  const v = Math.hypot(p.vx, p.vz),
    a = p.act,
    want = {}
  let fade = 9
  if (a) {
    let n, t0, sc
    if (a.type === 'dive') {
      n = a.side * -Math.cos(p.face) > 0 ? 'diveL' : 'diveR'
      t0 = a.t > 0.5 ? a.t : 0
      sc = 1
    } else [n, t0, sc] = ACT[a.type]
    if (k.cur !== a) {
      k.cur = a
      const q = k.act[n]
      q.reset()
      q.time = t0
      q.play()
      q.setEffectiveTimeScale(sc)
    }
    want[n] = 1
    fade = 16
  } else {
    k.cur = null
    if (p.mood && v < 1.2) want[p.mood] = 1
    else if (p.hold) want.hold = 1
    else {
      const m = clamp(v / 1.5, 0, 1)
      let side = 0
      if (p.look != null && v > 0.4) side = Math.abs(Math.sin(p.face - Math.atan2(p.vz, p.vx))) > 0.7 ? 1 : 0
      want[side ? 'shuffle' : 'run'] = m
      want.idle = 1 - m
      k.act.run.setEffectiveTimeScale(0.42 + v * 0.235)
      k.act.shuffle.setEffectiveTimeScale(0.4 + v * 0.3)
    }
  }
  const f = 1 - Math.exp(-fade * dt)
  for (const n in k.act) {
    const w = (k.w[n] = lerp(k.w[n] || 0, want[n] || 0, f)),
      on = w > 0.012
    k.act[n].enabled = on
    if (on) k.act[n].setEffectiveWeight(w)
  }
  k.mix.update(dt)
}
// ------------------------------------------------ match on screen
let M = null,
  mode = 'load',
  acc = 0,
  slow = 0,
  shake = 0,
  tall = false,
  night = pref.night ? 1 : 0
const foc = V(0, 0, 0),
  look = V(0, 0.6, 0),
  eye = V(0, 9, 13)
let zoom = 1
const name = (p) => CAST[p][1],
  tName = (t) => (t === 0 ? KITS[pref.kit][0] : KITS[KITS[pref.kit][2]][0]),
  tCol = (t) => (t === 0 ? KITS[pref.kit][1] : KITS[KITS[pref.kit][2]][1])
function dressTeams() {
  kids.forEach((k, i) => k.shirt(tCol(i >> 2)))
  document.documentElement.style.setProperty('--home', tCol(0))
  document.documentElement.style.setProperty('--away', tCol(1))
  $('hn').textContent = tName(0)
  $('an').textContent = tName(1)
}
function start(human) {
  M = new Match({ human, minutes: human ? pref.minutes : 99, level: [human ? 'normal' : 'hard', human ? pref.level : 'hard'] })
  acc = 0
  slow = 0
  trail.length = 0
  score()
}
const show = (id) => {
  for (const s of ['menu', 'pause', 'end']) $(s).hidden = s !== id
  document.body.classList.toggle('playing', !id && mode === 'play')
}
function menu() {
  mode = 'menu'
  start(false)
  show('menu')
  $('big').hidden = true
}
function begin() {
  wake()
  mode = 'play'
  start(true)
  show(null)
  $('c').focus?.()
}
function pause(p) {
  if (mode !== 'play' && mode !== 'pause') return
  mode = p ? 'pause' : 'play'
  show(p ? 'pause' : null)
  keys.clear()
  if (!p) $('pauseB').blur()
}
function score() {
  $('hs').textContent = M.score[0]
  $('as').textContent = M.score[1]
}
let bigT = 0
function big(t, sub = '', d = 2, c = '') {
  $('big').hidden = false
  $('bigT').textContent = t
  $('bigS').textContent = sub
  $('big').style.setProperty('--c', c || '#f7cf3d')
  $('big').classList.remove('in')
  void $('big').offsetWidth
  $('big').classList.add('in')
  bigT = d
}
function events() {
  const live = mode === 'play',
    list = M.events
  M.events = []
  for (const e of list) {
    const b = M.ball
    switch (e.type) {
      case 'whistle':
        live && fx.whistle(1)
        break
      case 'pass':
        live && fx.kick(e.lob ? 0.35 : 0.15)
        break
      case 'shot':
        live && fx.kick(0.6 + e.power * 0.4)
        burst(b.x, 0.06, b.z, 6, 1.8)
        break
      case 'touch':
        live && fx.touch()
        break
      case 'bounce':
        live && fx.bounce(e.v)
        break
      case 'wall':
        live && fx.wall()
        break
      case 'post':
        live && (fx.post(), fx.ooh())
        shake = 0.12
        break
      case 'net':
        park.hit(e.x, e.y, e.z, e.v)
        live && fx.net()
        break
      case 'slide': {
        const p = M.players[e.p]
        burst(p.x, 0.05, p.z, 9, 1.6)
        live && fx.slide()
        break
      }
      case 'tackle':
        burst(e.x, 0.08, e.z, 8, 2)
        live && fx.tackle()
        break
      case 'block':
        live && fx.kick(0.4)
        break
      case 'catch':
        break
      case 'save':
        live && (fx.save(), fx.ooh())
        if (live) big(e.caught ? 'Caught!' : 'Saved!', name(e.p), 0.9, tCol(e.p >> 2))
        break
      case 'goal':
        score()
        slow = calm ? 0 : 0.55
        if (live) {
          fx.cheer(e.team === 0 ? 1.2 : 0.6)
          fx.whistle(1)
          big(
            'GOAL!',
            e.own ? 'Own goal' : (
              name(e.by) +
                (e.how === 'overhead' ? ', overhead kick!'
                : e.how === 'volley' ? ', on the volley!'
                : '')
            ),
            2.6,
            tCol(e.team)
          )
        }
        {
          const g = M.players[e.by]
          for (let i = 0; i < 3; i++) burst(b.x - Math.sign(b.x) * 0.8, 1.2, b.z + i - 1, 14, 3.2, ['#f7cf3d', tCol(e.team), '#f6efe0'])
        }
        break
      case 'golden':
        live && (fx.whistle(2), big('Next goal wins', '', 2))
        break
      case 'over':
        if (live) {
          fx.whistle(3)
          setTimeout(ended, test ? 0 : 1900)
          big('Full time', '', 1.8)
        } else start(false)
        return
    }
  }
}
function ended() {
  if (mode !== 'play') return
  mode = 'end'
  const w = M.winner,
    s = M.stats,
    tp = s[0].poss + s[1].poss || 1
  $('endT').textContent =
    w < 0 ? 'A fair draw'
    : w === 0 ? `${tName(0)} win!`
    : `${tName(1)} win`
  $('endS').textContent = `${M.score[0]} – ${M.score[1]}`
  if (w === 0) fx.cheer(1.3)
  $('stats').innerHTML = [
    ['Shots', s[0].shots, s[1].shots],
    ['Saves', s[0].saves, s[1].saves],
    ['Balls won', s[0].tackles, s[1].tackles],
    ['On the ball', Math.round((s[0].poss / tp) * 100) + '%', Math.round((s[1].poss / tp) * 100) + '%'],
  ]
    .map((x) => `<tr><td>${x[1]}</td><th scope="row">${x[0]}</th><td>${x[2]}</td></tr>`)
    .join('')
  show('end')
  $('again').focus()
}
// ------------------------------------------------ controls
const keys = new Set(),
  MAP = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', ShiftLeft: 'sprint', ShiftRight: 'sprint', KeyJ: 'pass', Space: 'pass', KeyK: 'shoot', KeyL: 'lob' }
const edge = {}
let padWas = {}
addEventListener('keydown', (e) => {
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (!e.repeat) pause(mode === 'play')
    return
  }
  const k = MAP[e.code]
  if (!k || mode !== 'play') return
  e.preventDefault()
  if (!e.repeat && !keys.has(k)) {
    keys.add(k)
    down(k)
  }
})
addEventListener('keyup', (e) => {
  const k = MAP[e.code]
  if (k && keys.delete(k)) up(k)
})
const down = (k) => {
    edge[k] = true
    if (k === 'shoot') edge.shootDown = true
  },
  up = (k) => {
    if (k === 'shoot') edge.shootUp = true
  }
addEventListener('blur', () => {
  keys.clear()
  if (!test) pause(true)
})
document.addEventListener('visibilitychange', () => document.hidden && pause(true))
const st = { id: null, x: 0, y: 0, cx: 0, cy: 0 }
const pad = $('pad')
pad.addEventListener('pointerdown', (e) => {
  if (st.id !== null) return
  st.id = e.pointerId
  pad.setPointerCapture(e.pointerId)
  st.cx = e.clientX
  st.cy = e.clientY
  st.x = st.y = 0
  stick()
})
pad.addEventListener('pointermove', (e) => {
  if (e.pointerId !== st.id) return
  let x = (e.clientX - st.cx) / 52,
    y = (e.clientY - st.cy) / 52
  const l = Math.hypot(x, y)
  if (l > 1.35) {
    st.cx += (x - (x / l) * 1.35) * 52
    st.cy += (y - (y / l) * 1.35) * 52
    x *= 1.35 / l
    y *= 1.35 / l
  }
  st.x = x
  st.y = y
  stick()
})
for (const t of ['pointerup', 'pointercancel'])
  pad.addEventListener(t, (e) => {
    if (e.pointerId === st.id) {
      st.id = null
      st.x = st.y = 0
      stick()
    }
  })
function stick() {
  const k = $('stick')
  k.hidden = st.id === null
  k.style.transform = `translate(${st.cx}px,${st.cy}px)`
  k.firstElementChild.style.transform = `translate(${st.x * 34}px,${st.y * 34}px)`
  k.classList.toggle('run', Math.hypot(st.x, st.y) > 1.12)
}
document.querySelectorAll('[data-b]').forEach((b) => {
  const k = b.dataset.b
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    b.setPointerCapture(e.pointerId)
    keys.add(k)
    down(k)
    b.classList.add('on')
  })
  for (const t of ['pointerup', 'pointercancel'])
    b.addEventListener(t, () => {
      if (keys.delete(k)) up(k)
      b.classList.remove('on')
    })
  b.addEventListener('contextmenu', (e) => e.preventDefault())
})
function input() {
  let x = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0),
    y = (keys.has('u') ? 1 : 0) - (keys.has('d') ? 1 : 0),
    sprint = keys.has('sprint'),
    shoot = keys.has('shoot')
  if (st.id !== null) {
    const l = Math.hypot(st.x, st.y)
    if (l > 0.18) {
      x = st.x
      y = -st.y
      if (l > 1.12) sprint = true
    }
  }
  const g = navigator.getGamepads?.()?.[0]
  if (g) {
    const ax = g.axes[0],
      ay = g.axes[1]
    if (Math.hypot(ax, ay) > 0.22) {
      x = ax
      y = -ay
    }
    const B = { pass: 0, shoot: 2, shoot2: 1, lob: 3, s: 5, s2: 7, start: 9 },
      on = (k) => !!g.buttons[B[k]]?.pressed,
      now = { pass: on('pass'), shoot: on('shoot') || on('shoot2'), lob: on('lob'), start: on('start') }
    for (const k in now)
      if (now[k] && !padWas[k]) k === 'start' ? pause(mode === 'play') : down(k)
      else if (!now[k] && padWas[k]) up(k)
    padWas = now
    sprint ||= on('s') || on('s2')
    shoot ||= now.shoot
  }
  const l = Math.hypot(x, y)
  if (l > 1) {
    x /= l
    y /= l
  }
  const I = { mx: x, mz: -y, sprint, shoot, pass: edge.pass, lob: edge.lob, shootDown: edge.shootDown, shootUp: edge.shootUp }
  for (const k in edge) edge[k] = false
  return I
}
// ------------------------------------------------ frame
function tick(dt) {
  if (!M) return
  const live = mode === 'play' || mode === 'menu' || mode === 'end'
  let sdt = live ? dt : 0
  if (slow > 0) {
    slow -= dt
    sdt *= 0.32
  }
  acc += sdt
  const H = 1 / 60
  let n = 0
  while (acc >= H && n++ < 5) {
    acc -= H
    const h = M.ctrl
    M.step(H, mode === 'play' && M.phase !== 'over' ? input() : {})
    if (M.events.length) events()
  }
  if (n >= 5) acc = 0
  draw(dt, sdt, clamp(acc / H, 0, 1))
}
const q0 = new THREE.Quaternion(),
  ax = V()
let lbx = 0,
  lbz = 0,
  hudT = 0,
  held = 0
function draw(dt, sdt, al) {
  world.uTime.value += sdt
  const b = M.ball,
    bx = lerp(b.px ?? b.x, b.x, al),
    by = lerp(b.py ?? b.y, b.y, al),
    bz = lerp(b.pz ?? b.z, b.z, al)
  M.players.forEach((p, i) => poseKid(kids[i], p, sdt, al))
  const mx = bx - lbx,
    mz = bz - lbz,
    d = Math.hypot(mx, mz)
  if (d > 0.0005 && d < 2 && !b.owner?.hold) {
    ax.set(mz / d, 0, -mx / d)
    ball.quaternion.premultiply(q0.setFromAxisAngle(ax, d / PITCH.R))
  }
  lbx = bx
  lbz = bz
  ball.position.set(bx, by, bz)
  // streak behind hard shots
  const sp = Math.hypot(b.vx, b.vz),
    hot = !b.owner && sp > 10.5 && M.phase !== 'kickoff'
  streak.material.uniforms.k.value = lerp(streak.material.uniforms.k.value, hot ? 1 : 0, hot ? 0.5 : 0.15)
  if (d > 2) trail.length = 0
  trail.unshift([bx, by, bz])
  if (trail.length > TN) trail.pop()
  {
    const a = tg.attributes.position
    for (let i = 0; i < TN; i++) {
      const t = trail[Math.min(i, trail.length - 1)],
        w = 0.085 * (1 - i / TN)
      a.setXYZ(i * 2, t[0], t[1] + w, t[2])
      a.setXYZ(i * 2 + 1, t[0], t[1] - w, t[2])
    }
    a.needsUpdate = true
  }
  for (let i = 0; i < BN; i++) {
    const t = bit[i]
    if (t.l > 0) {
      t.l -= sdt
      t.vy -= 9 * sdt
      t.x += t.vx * sdt
      t.y = Math.max(0.03, t.y + t.vy * sdt)
      t.z += t.vz * sdt
      BO.position.set(t.x, t.y, t.z)
      BO.rotation.set(t.l * 9, t.l * 7, i)
      BO.scale.setScalar(t.s * clamp(t.l * 3, 0, 1))
    } else BO.scale.setScalar(0)
    BO.updateMatrix()
    bits.setMatrixAt(i, BO.matrix)
  }
  bits.instanceMatrix.needsUpdate = true
  park.step(sdt)
  // who you are, who you would pass to, how hard you shoot
  const c = M.ctrl,
    on = !!c && mode !== 'end' && M.phase !== 'goal' && M.phase !== 'over'
  ring.visible = marker.visible = on
  aim.visible = false
  if (on) {
    const k = kids[c.id].root.position
    ring.position.set(k.x, 0, k.z)
    marker.position.set(k.x, 1.86 + (calm ? 0 : 0.04 * Math.sin(world.uTime.value * 5)), k.z)
    marker.quaternion.copy(cam.quaternion)
    arc.visible = arcBg.visible = c.charge > 0
    arc.geometry.setDrawRange(0, Math.ceil(64 * c.charge) * 6)
    arc.material.color.set(c.charge > 0.85 ? '#e2472c' : '#f7cf3d')
    if (b.owner === c && !c.act) {
      const I = lastI
      const m = M.pickMate(c, I.mx, I.mz)
      if (m) {
        aim.visible = true
        const q = kids[m.id].root.position
        aim.position.set(q.x, 0.055, q.z)
      }
    }
  }
  // camera
  let tx = bx * (tall ? 0.98 : 0.9),
    tz = bz * (tall ? 0.45 : 0.5) + (tall ? 2.6 : -0.5),
    ty = 0.55,
    z = 1
  if (M.phase === 'goal' && M.phaseT < 3.4 && !calm) {
    const g = M.goalBy
    tx = g.x
    tz = g.z
    ty = 0.8
    z = 0.62
  } else if (mode === 'menu') z = tall ? 1.05 : 0.92
  tx = clamp(tx, tall ? -11.6 : -9, tall ? 11.6 : 9)
  const e = 1 - Math.exp(-dt * (M.phase === 'goal' ? 3 : 4.2))
  foc.x = lerp(foc.x, tx, e)
  foc.z = lerp(foc.z, tz, e)
  foc.y = lerp(foc.y || 0.55, ty, e)
  zoom = lerp(zoom, z, e * 0.8)
  const k = zoom * base
  eye.set(foc.x, (tall ? 13 : 9.4) * k, foc.z + (tall ? 21 : 20.2) * k)
  shake = Math.max(0, shake - dt * 0.5)
  if (!calm && shake > 0) eye.x += Math.sin(world.uTime.value * 90) * shake * 0.4
  cam.position.copy(eye)
  cam.lookAt(foc.x, foc.y, foc.z)
  park.focus.set(foc.x, foc.z - 2)
  const sx = Math.round(foc.x * 4) / 4,
    sz = Math.round(foc.z * 4) / 4 - 1
  sun.target.position.set(sx, 0, sz)
  sun.position.set(sx - 8.4, 10.4, sz + 4.6)
  const nt = pref.night ? 1 : 0
  if (night !== nt) {
    night += Math.sign(nt - night) * Math.min(Math.abs(nt - night), dt * 1.5)
    setMood(night)
  }
  if (bigT > 0) {
    bigT -= dt
    if (bigT <= 0) $('big').hidden = true
  }
  hudT -= dt
  if (hudT <= 0) {
    hudT = 0.1
    hud()
  }
  if (!G.dry) r.render(S, cam)
}
let lastI = { mx: 0, mz: 0 }
{
  const s0 = Match.prototype.step
  Match.prototype.step = function (dt, I = {}) {
    lastI = { mx: I.mx || 0, mz: I.mz || 0 }
    s0.call(this, dt, I)
  }
}
const rc = $('radar').getContext('2d')
function hud() {
  const t = Math.ceil(M.clock)
  $('clock').textContent = M.golden ? 'Next goal' : `${(t / 60) | 0}:${String(t % 60).padStart(2, '0')}`
  if (mode === 'menu') return
  const own = M.ball.owner?.team === 0,
    h = !!M.ctrl?.hold
  const L =
    own ?
      h ? ['Throw', 'Long', 'Long']
      : ['Pass', 'Shoot', 'Lob']
    : [
        M.ball.to?.team === 0 ? 'Pass' : 'Switch',
        M.ctrl && M.canAcro(M.ctrl) ? 'Volley'
        : M.ball.to?.team === 0 ? 'Shoot'
        : 'Tackle',
        'Lob',
      ]
  ;['bp', 'bs', 'bl'].forEach((i, j) => {
    if ($(i).textContent !== L[j]) $(i).textContent = L[j]
  })
  $('stam').style.width = (M.ctrl ? M.ctrl.stam * 100 : 100) + '%'
  const w = 156,
    H = 96,
    X = (x) => w / 2 + (x / 13) * 70,
    Y = (z) => H / 2 + (z / 8) * 42
  rc.setTransform(2, 0, 0, 2, 0, 0)
  rc.clearRect(0, 0, w, H)
  rc.strokeStyle = 'rgba(246,239,224,.75)'
  rc.lineWidth = 1.5
  rc.strokeRect(X(-13), Y(-8), 140, 84)
  rc.beginPath()
  rc.moveTo(w / 2, Y(-8))
  rc.lineTo(w / 2, Y(8))
  rc.stroke()
  for (const p of M.players) {
    rc.beginPath()
    rc.arc(X(p.x), Y(p.z), p === M.ctrl ? 5 : 4, 0, 7)
    rc.fillStyle = tCol(p.team)
    rc.fill()
    rc.lineWidth = p === M.ctrl ? 2.4 : 1.4
    rc.strokeStyle = p === M.ctrl ? '#f7cf3d' : '#1d1512'
    rc.stroke()
  }
  rc.beginPath()
  rc.arc(X(M.ball.x), Y(M.ball.z), 2.8, 0, 7)
  rc.fillStyle = '#fff'
  rc.fill()
  rc.lineWidth = 1
  rc.strokeStyle = '#1d1512'
  rc.stroke()
}
const C3 = (...a) => new THREE.Color(...a),
  MU = [
    [mood.uSun, C3(1.08, 1.02, 0.9), C3(0.42, 0.52, 0.88)],
    [mood.uShade, C3(0.47, 0.43, 0.52), C3(0.18, 0.21, 0.42)],
    [mood.uRim, C3(1, 0.9, 0.45), C3(0.55, 0.75, 1.2)],
  ]
function setMood(k) {
  MU.forEach(([u, a, b]) => u.value.lerpColors(a, b, k))
  world.uNight.value = k
}
let base = 1
function size() {
  const w = innerWidth,
    h = innerHeight
  tall = h / w > 1.15
  document.body.classList.toggle('tall', tall)
  r.setSize(w, h, false)
  cam.aspect = w / h
  cam.fov = tall ? 34 : 17
  base = tall ? 1.02 : clamp(1.95 / cam.aspect, 1.14, 1.5)
  cam.updateProjectionMatrix()
}
addEventListener('resize', size)
size()
// ------------------------------------------------ screens
const opt = (id, list, key) => {
  const el = $(id)
  el.innerHTML = list.map(([v, l, c]) => `<button data-v="${v}" ${c ? `class="sw" style="--a:${c}" aria-label="${l}"` : ''}>${c ? '' : l}</button>`).join('')
  const mark = () => el.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === String(pref[key])))
  el.onclick = (e) => {
    const b = e.target.closest('button')
    if (!b) return
    pref[key] = typeof pref[key] === 'number' ? +b.dataset.v : b.dataset.v
    keep()
    mark()
    if (key === 'kit') dressTeams()
  }
  mark()
}
opt(
  'oKit',
  KITS.map((k, i) => [i, k[0], k[1]]),
  'kit'
)
opt(
  'oLvl',
  [
    ['easy', 'Easy'],
    ['normal', 'Normal'],
    ['hard', 'Hard'],
  ],
  'level'
)
opt(
  'oMin',
  [
    [2, '2 min'],
    [3, '3 min'],
    [5, '5 min'],
  ],
  'minutes'
)
$('playB').onclick = begin
$('again').onclick = begin
$('toMenu').onclick = menu
$('quit').onclick = menu
$('resume').onclick = () => pause(false)
$('restart').onclick = begin
$('pauseB').onclick = () => pause(true)
const nb = () => document.querySelectorAll('.nightB').forEach((b) => b.setAttribute('aria-pressed', pref.night))
document.querySelectorAll('.nightB').forEach(
  (b) =>
    (b.onclick = () => {
      pref.night = !pref.night
      keep()
      nb()
    })
)
nb()
const mb = () => {
  mute(pref.mute)
  document.querySelectorAll('.muteB').forEach((b) => {
    b.setAttribute('aria-pressed', !pref.mute)
  })
}
document.querySelectorAll('.muteB').forEach(
  (b) =>
    (b.onclick = () => {
      pref.mute = !pref.mute
      keep()
      mb()
      wake()
    })
)
mb()
// ------------------------------------------------ load
;(async () => {
  let done = 0
  const ld = new GLTFLoader(),
    all = await Promise.all(
      CAST.map(async ([n]) => {
        const g = await ld.loadAsync(`./players/${n}.glb`)
        $('bar').style.width = (++done / CAST.length) * 100 + '%'
        return g
      })
    )
  all[0].animations.forEach((a) => (clips[a.name] = a))
  all.forEach((g, i) => kids.push(makeKid(g, i)))
  for (const [n, c] of [
    ['ball_white', '#f8f3e6'],
    ['ball_patch', '#20232b'],
  ]) {
    const g = kids[0].balls[n].clone().translate(0, -0.105, -0.42),
      m = new THREE.Mesh(g, toon(c, { rough: 0.2, rim: 0 }))
    m.castShadow = n === 'ball_white'
    m.receiveShadow = true
    ball.add(m)
    if (n === 'ball_white') ball.add(new THREE.Mesh(g, ink('#1d1512', 1.1)))
  }
  dressTeams()
  setMood(night)
  $('load').hidden = true
  menu()
  window.ready = 1
  if (test) return
  let last = performance.now(),
    slowN = 0,
    q = 0
  r.setAnimationLoop((t) => {
    const raw = (t - last) / 1000
    last = t
    tick(Math.min(raw, 0.06)) // step quality down if the device struggles
    if (raw < 0.2) {
      slowN = raw > 0.024 ? slowN + 1 : Math.max(0, slowN - 0.6)
      if (slowN > 45 && q < 4) {
        q++
        slowN = 0
        ratio *= 0.82
        r.setPixelRatio(ratio)
        size()
        park.grass.count = Math.floor(park.grass.count * 0.72)
      }
    }
  })
})().catch((e) => {
  console.error(e)
  $('loadT').textContent = 'The players did not load. Reload the page to try again.'
})
const G = (window.G = {
  dry: 0,
  tick,
  begin,
  menu,
  pause,
  get M() {
    return M
  },
  keys,
  edge,
  pref,
  set input(v) {},
  burst,
  show,
})
window.view = { step: (d) => tick(d), ctl: { update() {} } }
