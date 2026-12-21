'use strict'
// ================= FX: everything visual the core asks for through events =================
const FX = {
  parts: [],
  banner: null,
}
const _fc = new THREE.Color()
function spawnParts(x, y, z, n, col, spd = 4, life = 0.6, up = 3, extra) {
  _fc.set(col)
  for (let i = 0; i < n && FX.parts.length < MAXP; i++)
    FX.parts.push(Object.assign({ x, y, z, vx: rnd(-spd, spd), vy: rnd(-spd, spd), vz: rnd(0, up), life, max: life, r: _fc.r, g: _fc.g, b: _fc.b }, extra))
}
Bus.on('fx', (e) => spawnParts(e.x, e.y, e.z, e.n, e.col, e.spd, e.life, e.up))
Bus.on('kick', (e) => e.kind !== 'slide' && spawnParts(e.x, e.y, 0, e.kind === 'shot' ? 8 : 3, '#cfe8a0', 2.5, 0.4, 2))
Bus.on('callout', (e) => (FX.banner = { ...e, t: 0 }))
Bus.on('shake', (e) => (CAM.shake = Math.max(CAM.shake, e.amount)))
Bus.on('cameraCut', (e) => (CAM.x = e.x))
Bus.on('reset', () => (FX.parts.length = 0))
Bus.on('goal', (e) => {
  netHit(e.side, e.y, e.z)
  CAM.shake = Math.max(CAM.shake, 0.8)
  const cols = ['#ffd23f', '#5ff0dd', '#ff7a4a', '#fff', '#b28dff']
  for (let i = 0; i < 70; i++) {
    _fc.set(cols[i % 5])
    FX.parts.push({ x: e.x, y: e.y, z: 2, vx: rnd(-8, 8), vy: rnd(-8, 8), vz: rnd(4, 12), life: 2, max: 2, r: _fc.r, g: _fc.g, b: _fc.b, conf: 1 })
  }
})
function stepFX(dt) {
  const ps = FX.parts
  for (let i = ps.length - 1; i >= 0; i--) {
    const q = ps[i]
    q.life -= dt
    if (q.life <= 0) {
      ps.splice(i, 1)
      continue
    }
    if (q.trail) continue
    q.vz -= (q.conf ? 6 : GRAV * 0.6) * dt
    q.x += q.vx * dt
    q.y += q.vy * dt
    q.z += q.vz * dt
    if (q.conf) {
      q.vx *= 0.98
      q.vy *= 0.98
    }
    if (q.z < 0) {
      q.z = 0
      q.vz = 0
      q.vx *= 0.5
      q.vy *= 0.5
    }
  }
  const b = game.ball
  if (b && !b.owner && (hyp(b.vx, b.vy) > 20 || b.bike) && ps.length < MAXP)
    ps.push(b.bike ? { x: b.x, y: b.y, z: b.z, life: 0.32, max: 0.32, r: 0.5, g: 0.97, b: 0.92, trail: 1 } : { x: b.x, y: b.y, z: b.z, life: 0.32, max: 0.32, r: 1, g: 1, b: 1, trail: 1 })
  if (FX.banner) {
    FX.banner.t += dt
    if (FX.banner.t > FX.banner.dur) FX.banner = null
  }
  CAM.shake *= Math.pow(0.02, dt)
}

// --- camera ---
// CAMFX layers anime camera moves on top of the broadcast follow: punch-in zooms, a dutch tilt, and a focus point
// (the ball on a bicycle kick, the scorer after a goal). Everything eases back to the sideline view when it runs out.
const CAMFX = { zoom: 1, zoomTo: 1, roll: 0, rollTo: 0, focus: null, fw: 0, hold: 0 }
function camMove(zoom, hold, roll = 0, focus = null) {
  CAMFX.zoomTo = zoom
  CAMFX.hold = hold
  CAMFX.rollTo = roll
  CAMFX.focus = focus
}
Bus.on('shoot', (e) => !e.bike && e.power > 0.72 && camMove(0.84, 0.4, (Math.random() < 0.5 ? -1 : 1) * 0.03))
Bus.on('bicycleKick', (e) => {
  if (e.phase === 'windup') camMove(0.6, TUNE.slowMoSec + 0.35, 0.08, () => [game.ball.x, game.ball.y, game.ball.z])
  else CAMFX.rollTo = -0.06
})
Bus.on('goal', (e) => {
  const who = e.scorer && e.scorer.team === e.team ? e.scorer : null
  camMove(0.56, 2.4, 0.04, () => (who ? [who.x, who.y, 1.1] : [game.ball.x, game.ball.y, 0.8]))
})
Bus.on('reset', () => {
  Object.assign(CAMFX, { zoomTo: 1, rollTo: 0, focus: null, hold: 0 })
  REPLAY.on = false
  REPLAY.buf.length = 0
})
function stepCamFX(dt) {
  if (CAMFX.hold > 0 && (CAMFX.hold -= dt) <= 0) Object.assign(CAMFX, { zoomTo: 1, rollTo: 0, focus: null })
  const k = 1 - Math.pow(CAMFX.zoomTo < CAMFX.zoom ? 0.0005 : 0.04, dt) // snap in fast, drift out slowly
  CAMFX.zoom = lerp(CAMFX.zoom, CAMFX.zoomTo, k)
  CAMFX.roll = lerp(CAMFX.roll, CAMFX.rollTo, 1 - Math.pow(0.01, dt))
  CAMFX.fw = lerp(CAMFX.fw, CAMFX.focus ? 1 : 0, 1 - Math.pow(0.02, dt))
  if (CAMFX.focus) CAMFX.last = CAMFX.focus()
}
function cameraUpdate(dt) {
  const b = game.ball
  let tx = b.x + (b.owner ? attackDir(b.owner.team) * 3 : b.vx * 0.15),
    ty = b.y
  if (CAMFX.focus) [tx, ty] = CAMFX.focus()
  const portrait = SW < SH
  tx = clamp(tx, portrait ? 6 : 10, L - (portrait ? 6 : 10))
  CAM.x = lerp(CAM.x, tx, 1 - Math.pow(CAMFX.focus ? 0.004 : 0.035, dt))
  CAM.d = lerp(CAM.d, ty, 1 - Math.pow(0.2, dt))
}
function placeCamera(t) {
  if (document.body.classList.contains('bd')) {
    // title / menu: drift slowly along the near touchline, low, looking across the park to the village
    const x = Math.sin(t * 0.045) * 16
    camera.position.set(x, 2.6 + Math.sin(t * 0.07) * 0.3, W / 2 + 9)
    camera.lookAt(x * 0.55, 4.2, -W / 2 - 6)
    placeSun(x)
    return
  }
  const portrait = SW < SH
  const tx = CAM.x - L / 2,
    tz = (CAM.d - W / 2) * 0.6
  const z0 = (CAM.zoom || 1) * CAMFX.zoom,
    dist = (portrait ? 24 : 19) * z0, // close and low, like a kid's-eye touchline camera: players fill the frame
    hgt = (portrait ? 9 : 5.0) * (0.35 + 0.65 * z0)
  const sh = CAM.shake
  camera.position.set(tx + (sh > 0.01 ? rnd(-1, 1) * sh * 0.35 : 0), hgt + (sh > 0.01 ? rnd(-1, 1) * sh * 0.25 : 0), tz + dist)
  const aim = new THREE.Vector3(tx, TUNE.cameraAim - (portrait ? 1.2 : 0), tz - 4)
  if (CAMFX.fw > 0.001 && CAMFX.last) {
    const [fx, fy, fz] = CAMFX.last
    aim.lerp(new THREE.Vector3(fx - L / 2, fz, fy - W / 2), CAMFX.fw)
  }
  camera.lookAt(aim)
  if (Math.abs(CAMFX.roll) > 1e-4) camera.rotateZ(CAMFX.roll)
  placeSun(tx)
}
function placeSun(tx) {
  // sun keeps its compass bearing; elevation comes from TUNE.sunAngle
  const el = (clamp(TUNE.sunAngle, 3, 80) * Math.PI) / 180
  sun.position.set(tx + 36 * Math.cos(el) * 1.2, 43.3 * Math.sin(el) * 1.2 + 1, 24 * Math.cos(el) * 1.2)
  sun.target.position.set(tx, 0, -2)
  sun.shadow.normalBias = Math.max(0.03, 0.012 / Math.sin(el)) // grazing sun needs more bias or the grass gets acne bands
  sun.target.updateMatrixWorld()
  rim.position.set(tx - 10, 14, -40)
  rim.target.position.set(tx, 0, 0)
  rim.target.updateMatrixWorld()
}

// --- goal replay ---
// The renderer keeps the last few seconds of play (shallow copies of the players and the ball). After a goal the core
// holds the 'goal' state for TUNE.replaySec longer; in that window the clip plays back slowly from a low angle behind
// the goal, letterboxed. Slow motion during play was recorded as more frames, so it plays back slower still.
const REPLAY = { buf: [], clip: null, on: false, side: 0, goalAt: 0, prog: 0 }
Bus.on('goal', (e) => {
  REPLAY.goalAt = clockNow
  REPLAY.side = e.side
})
let clockNow = 0
function recordReplay(t) {
  clockNow = t
  const st = game.state
  if (!(st === 'play' || (st === 'goal' && t - REPLAY.goalAt < 0.9))) return
  const b = game.ball,
    ps = game.players,
    idx = (p) => (p ? ps.indexOf(p) : -1)
  REPLAY.buf.push({ t, ball: { x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy, bike: b.bike, owner: idx(b.owner), last: idx(b.last) }, ps: ps.map((p) => Object.assign({}, p)) })
  while (REPLAY.buf.length && t - REPLAY.buf[0].t > 4.5) REPLAY.buf.shift()
}
function replayFrame() {
  // the replay owns the last TUNE.replaySec of the goal freeze
  const on = game.state === 'goal' && TUNE.replaySec > 0 && game.freezeT < TUNE.replaySec && game.freezeT > 0.15
  if (on && !REPLAY.on) {
    REPLAY.clip = REPLAY.buf.filter((f) => f.t >= REPLAY.goalAt - 2.6)
    if (REPLAY.clip.length < 5) return null
  }
  REPLAY.on = on && !!REPLAY.clip
  if (!REPLAY.on) return null
  const c = REPLAY.clip,
    t0 = c[0].t,
    t1 = c[c.length - 1].t
  REPLAY.prog = clamp(1 - game.freezeT / TUNE.replaySec, 0, 1)
  const tt = t0 + (t1 - t0) * Math.min(1, REPLAY.prog * 1.08)
  let i = 0
  while (i < c.length - 1 && c[i + 1].t <= tt) i++
  const f = c[i]
  // ball proxy that poseKid can read like game.ball, with owner/last pointing at this frame's copies
  f.ballProxy ||= Object.assign({}, f.ball, { owner: f.ps[f.ball.owner] || null, last: f.ps[f.ball.last] || null })
  return f
}
function placeReplayCamera(f) {
  // low, behind the goal line and off to the near side, looking back up the pitch at the ball
  const gx = REPLAY.side ? L : 0,
    out = REPLAY.side ? 1 : -1
  const drift = REPLAY.prog * 2.5
  camera.position.set(gx + out * (4.5 - drift) - L / 2, 1.9 + REPLAY.prog * 0.6, W / 2 + 9 - drift - W / 2)
  camera.lookAt(f.ball.x - L / 2, f.ball.z + 0.9, f.ball.y - W / 2)
  camera.rotateZ(out * 0.035)
}

// --- overlay (2D HUD bits) ---
const _v = new THREE.Vector3()
function proj(x, y, z) {
  _v.set(x - L / 2, z, y - W / 2).project(camera)
  return [((_v.x + 1) / 2) * SW, ((1 - _v.y) / 2) * SH, _v.z < 1]
}
function pxPerM(x, y, z) {
  const a = proj(x, y, z),
    b2 = proj(x, y, z + 1)
  return Math.abs(a[1] - b2[1])
}
function rr(g, x, y, w, h, r) {
  g.beginPath()
  g.moveTo(x + r, y)
  g.arcTo(x + w, y, x + w, y + h, r)
  g.arcTo(x + w, y + h, x, y + h, r)
  g.arcTo(x, y + h, x, y, r)
  g.arcTo(x, y, x + w, y, r)
  g.closePath()
}
function bubble(x, y, txt, fs) {
  const g = octx
  g.save()
  g.font = `${fs * 1.1}px Bangers, Impact, sans-serif`
  const w = g.measureText(txt).width + fs * 0.9,
    h = fs * 1.35
  g.translate(x, y)
  g.rotate(-0.06)
  // comic speech bubble: parchment, inked, with a hard offset shadow
  g.fillStyle = '#2b1c16'
  rr(g, -w / 2 + 3, -h + 3, w, h, h / 2.2)
  g.fill()
  g.fillStyle = '#fbf2dc'
  g.strokeStyle = '#2b1c16'
  g.lineWidth = 2.5
  rr(g, -w / 2, -h, w, h, h / 2.2)
  g.fill()
  g.stroke()
  g.beginPath()
  g.moveTo(-fs * 0.2, 0)
  g.lineTo(fs * 0.1, fs * 0.45)
  g.lineTo(fs * 0.25, -1)
  g.fill()
  g.stroke()
  g.fillStyle = '#2b1c16'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(txt, 0, -h / 2 + 2)
  g.restore()
}
const easeOut = (t) => 1 - Math.pow(1 - t, 3)
function drawOverlay(t) {
  const g = octx
  g.setTransform(DPR, 0, 0, DPR, 0, 0)
  g.clearRect(0, 0, SW, SH)
  VFX.draw(g, t)
  if (REPLAY.on) {
    // comic "REPLAY" tag in the letterbox, plus how to skip
    g.save()
    const fs = Math.max(22, SH * 0.05)
    g.translate(SW * 0.05, SH * 0.1 + 64 + fs * 0.6) // below the score tiles
    g.rotate(-0.05)
    g.font = `${fs}px Bangers, Impact, sans-serif`
    g.textBaseline = 'middle'
    g.lineJoin = 'round'
    g.lineWidth = fs * 0.16
    g.strokeStyle = '#2b1c16'
    g.strokeText('◉ REPLAY', 0, 0)
    g.fillStyle = Math.sin(t * 6) > -0.3 ? '#ff5a3c' : '#fbf2dc'
    g.fillText('◉', 0, 0)
    g.fillStyle = '#fbf2dc'
    g.fillText('   REPLAY', 0, 0)
    g.font = `${fs * 0.5}px 'Patrick Hand', cursive`
    g.fillStyle = 'rgba(251,242,220,.85)'
    g.textAlign = 'right'
    g.fillText(isTouch ? 'tap SHOOT to skip' : 'S · D · Space to skip', SW * 0.88, SH * 0.82)
    g.restore()
  }
  const h = game.human,
    b = game.ball
  if (h && (game.state === 'play' || game.state === 'kickoff')) {
    if (game.charge >= 0) {
      const [sx, sy] = proj(h.x, h.y, h.z + 2.7)
      const s = pxPerM(h.x, h.y, 2)
      const w = s * 1.3,
        hh = Math.max(6, s * 0.16),
        x = sx - w / 2,
        y = sy - s * 0.5
      g.fillStyle = '#2b1c16'
      g.fillRect(x - 2.5, y - 2.5, w + 8, hh + 8)
      g.fillStyle = '#f4e4c1'
      g.fillRect(x, y, w, hh)
      const gr = g.createLinearGradient(x, 0, x + w, 0)
      gr.addColorStop(0, '#5ff0dd')
      gr.addColorStop(0.6, '#ffd23f')
      gr.addColorStop(1, '#ff5a3c')
      g.fillStyle = gr
      g.fillRect(x, y, w * game.charge, hh)
    }
    if (b.owner === h && game.state === 'play') {
      const m = bestPass(h, game.input.mx, game.input.my)
      if (m) {
        const [px, py, ok] = proj(m.x, m.y, 2.7)
        if (ok) bubble(px, py, 'PASS!', Math.max(12, pxPerM(m.x, m.y, 1) * 0.45))
      }
    }
  }
  if (game.pressCall && game.state === 'play') {
    const q = game.pressCall.p,
      [px, py, ok] = proj(q.x, q.y, 2.7)
    if (ok) bubble(px, py, 'ON IT!', Math.max(12, pxPerM(q.x, q.y, 1) * 0.45))
  }
  const bn = FX.banner
  if (!bn || RiveAdapter.owns('callouts')) return
  const k = bn.t / bn.dur,
    inT = Math.min(1, bn.t / 0.18),
    outA = k > 0.8 ? 1 - (k - 0.8) / 0.2 : 1
  const fs = Math.min(SW * 0.14, SH * 0.16) * (bn.text.length > 10 ? 0.75 : 1)
  g.save()
  g.globalAlpha = outA
  g.translate(SW / 2, SH * 0.34)
  g.rotate(-0.07)
  const sc = lerp(1.8, 1, easeOut(inT))
  g.scale(sc, sc)
  g.transform(1, 0, -0.12, 1, 0, 0)
  g.font = `${fs * 1.05}px Bangers, Impact, sans-serif`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.lineWidth = fs * 0.14
  g.strokeStyle = '#2b1c16'
  // hard comic drop shadow, then the inked letters
  g.fillStyle = '#2b1c16'
  g.fillText(bn.text, fs * 0.07, fs * 0.08)
  g.lineJoin = 'round'
  g.strokeText(bn.text, 0, 0)
  g.fillStyle = bn.col
  g.fillText(bn.text, 0, 0)
  g.fillStyle = 'rgba(255,255,255,.35)'
  g.fillText(bn.text, -fs * 0.02, -fs * 0.03)
  if (bn.sub) {
    g.font = `${fs * 0.32}px 'Patrick Hand', cursive`
    g.lineWidth = fs * 0.06
    g.strokeText(bn.sub, 0, fs * 0.62)
    g.fillStyle = '#fff'
    g.fillText(bn.sub, 0, fs * 0.62)
  }
  g.restore()
}

// --- render ---
let lastRender = 0
function render(t) {
  const dt = clamp(t - lastRender || 0.016, 0, 0.05)
  lastRender = t
  const b = game.ball
  const live = game.state !== 'paused'
  if (live) stepFX(dt * game.ts)
  stepLook(dt)
  if (live) {
    stepCamFX(dt)
    VFX.step(dt)
    recordReplay(t)
  }
  if (game.state === 'play' || game.state === 'kickoff' || game.state === 'goal') cameraUpdate(dt * game.ts)
  placeCamera(t)
  const rf = replayFrame()
  if (rf) placeReplayCamera(rf)
  for (const c of clouds.children) {
    c.position.x += dt * 1.5 * TUNE.cloudDrift
    if (c.position.x > 580) c.position.x = -580
    // slow billow: the towers breathe upward a little
    const u = c.userData,
      k = Math.sin(t * 0.07 * TUNE.cloudDrift + u.ph)
    c.scale.set(u.w * (1 - k * 0.012), u.w * (1 + k * 0.03), 1)
  }
  if (DAPPLE._angle !== TUNE.sunAngle) buildShade()
  sunVec(DAPPLE.uSunL.value)
  DAPPLE.uDapT.value = t
  DAPPLE.uDapple.value = TUNE.dapple
  compMat.uniforms.ink.value = TUNE.ink
  CLOUD_U.uTime.value += dt * TUNE.cloudDrift
  CLOUD_U.uCloudShadow.value = TUNE.cloudShadow
  canopySway(t)
  WIND.value = t
  for (const tr of TREES) {
    tr.g.rotation.z = Math.sin(t * 0.9 + tr.ph) * tr.amp
    tr.g.rotation.x = Math.cos(t * 0.7 + tr.ph) * tr.amp * 0.6
  }
  for (const bd of BIRDS) {
    bd.ph += dt
    const a = bd.ph * bd.sp
    bd.g.position.set(CAM.x - L / 2 + bd.cx + Math.cos(a) * bd.r, bd.h + Math.sin(bd.ph * 0.7) * 1.5, bd.z + Math.sin(a) * bd.r * 0.4)
    bd.g.rotation.y = -a + (bd.sp > 0 ? 0 : Math.PI)
    const f = Math.sin(bd.ph * 9) * 0.7
    bd.wl.rotation.z = f
    bd.wr.rotation.z = -f
  }
  for (const fl of FLIES) {
    fl.ph += dt
    const x = fl.ax + Math.sin(fl.ph * 0.5) * 3 + Math.sin(fl.ph * 1.7) * 0.6,
      y = fl.ay + Math.cos(fl.ph * 0.4) * 1.2
    fl.g.position.set(x - L / 2, 0.5 + Math.abs(Math.sin(fl.ph * 2.3)) * 0.5, y - W / 2)
    fl.g.rotation.y = fl.ph * 0.5
    const f = Math.sin(fl.ph * 26) * 1.1
    fl.wl.rotation.z = f
    fl.wr.rotation.z = -f
  }
  for (const n of NETS) {
    if (!n || n.amp < 0.002) continue
    n.amp *= Math.pow(0.12, dt)
    const pa = n.back.geometry.attributes.position,
      arr = pa.array
    for (let i = 0; i < arr.length; i += 3) {
      const dx = n.base[i] - n.ix,
        dy = n.base[i + 1] - n.iy
      arr[i + 2] = n.base[i + 2] + n.dir * n.amp * 0.5 * Math.exp(-(dx * dx + dy * dy) / 1.4) * Math.cos((1 - n.amp) * 9)
    }
    pa.needsUpdate = true
  }
  let n = 0
  if (b) {
    for (const r of RIGS)
      if (r) {
        r.root.visible = false
        r.blob.visible = false
      }
    // in a replay the recorded copies are posed, with game.ball / game.state swapped for the moment poseKid reads them
    const realBall = game.ball,
      realState = game.state
    if (rf) {
      game.ball = rf.ballProxy
      game.state = 'play'
    }
    for (const p of rf ? rf.ps : game.players) {
      const k = rigFor(p.team * 4 + p.idx, p)
      k.root.visible = true
      poseKid(k, p, t, dt)
    }
    game.ball = realBall
    game.state = realState
    const bp = rf ? rf.ball : b
    ballM.position.set(bp.x - L / 2, bp.z + BR, bp.y - W / 2)
    if (ballPrev) {
      const dx = ballM.position.x - ballPrev.x,
        dz = ballM.position.z - ballPrev.z,
        dist = hyp(dx, dz)
      if (dist > 1e-4 && dist < 5) {
        _ax.set(dz, 0, -dx).normalize()
        ballM.rotateOnWorldAxis(_ax, dist / BR)
      }
      ballPrev.copy(ballM.position)
    } else ballPrev = ballM.position.clone()
    ballGlow.visible = !!bp.bike
    ballGlow.position.copy(ballM.position)
    ballGlow.material.opacity = 0.3 + 0.15 * Math.sin(t * 30)
    const h = game.human,
      showM = h && (game.state === 'play' || game.state === 'kickoff')
    ring.visible = ringFill.visible = ringGlow.visible = arrow.visible = !!showM
    if (showM) {
      ring.position.set(h.x - L / 2, 0.03, h.y - W / 2)
      ringFill.position.set(h.x - L / 2, 0.025, h.y - W / 2)
      ringGlow.position.set(h.x - L / 2, 0.02, h.y - W / 2)
      ringGlow.scale.setScalar(1 + 0.08 * Math.sin(t * 5))
      ringGlow.material.opacity = 0.55 + 0.2 * Math.sin(t * 5)
      arrow.position.set(h.x - L / 2, h.z + 2.75 + Math.sin(t * 6) * 0.06, h.y - W / 2)
      arrow.rotation.y = t * 2
    }
    // glowing target ring under the teammate a pass would go to
    const tgt = showM && game.state === 'play' && b.owner === h ? bestPass(h, game.input.mx, game.input.my) : null
    targetRing.visible = targetGlow.visible = !!tgt
    if (tgt) {
      targetRing.position.set(tgt.x - L / 2, 0.03, tgt.y - W / 2)
      targetGlow.position.set(tgt.x - L / 2, 0.02, tgt.y - W / 2)
      targetRing.rotation.z = t * 1.6
      targetGlow.material.opacity = 0.4 + 0.15 * Math.sin(t * 7)
    }
    const bk = showM && canBike(h)
    bikeRing.visible = bk
    if (bk) {
      bikeRing.position.copy(ballM.position)
      bikeRing.quaternion.copy(camera.quaternion)
      bikeRing.scale.setScalar(1 + 0.15 * Math.sin(t * 14))
      bikeRing.material.opacity = 0.6 + 0.4 * Math.sin(t * 14)
    }
    for (const q of FX.parts) {
      if (n >= MAXP) break
      pPos[n * 3] = q.x - L / 2
      pPos[n * 3 + 1] = q.z + (q.trail ? BR : 0.05)
      pPos[n * 3 + 2] = q.y - W / 2
      const a = Math.min(1, (q.life / q.max) * 1.5)
      pCol[n * 3] = q.r * a
      pCol[n * 3 + 1] = q.g * a
      pCol[n * 3 + 2] = q.b * a
      n++
    }
  }
  for (const q of POL) {
    q.ph += dt * 0.6
    pPos[n * 3] = q.x - L / 2 + Math.sin(q.ph) * 0.6
    pPos[n * 3 + 1] = q.z + Math.sin(q.ph * 1.3) * 0.3
    pPos[n * 3 + 2] = q.y - W / 2 + Math.cos(q.ph * 0.8) * 0.5
    const a = 0.25 + 0.2 * Math.sin(q.ph * 3)
    pCol[n * 3] = 1 * a
    pCol[n * 3 + 1] = 0.9 * a
    pCol[n * 3 + 2] = 0.6 * a
    n++
  }
  pGeo.setDrawRange(0, n)
  pGeo.attributes.position.needsUpdate = true
  pGeo.attributes.color.needsUpdate = true
  FANS.forEach((k, i) => poseFan(k, t, i))
  if (USE_POST && RT) {
    renderer.setRenderTarget(RT)
    renderer.render(scene, camera)
    const w = RA.width,
      h = RA.height
    blurMat.uniforms.tex.value = RT.texture
    blurMat.uniforms.dir.value.set(1.6 / w, 0)
    pass(blurMat, RA)
    blurMat.uniforms.tex.value = RA.texture
    blurMat.uniforms.dir.value.set(0, 1.6 / h)
    pass(blurMat, RB)
    blurMat.uniforms.tex.value = RB.texture
    blurMat.uniforms.dir.value.set(3.2 / w, 0)
    pass(blurMat, RA)
    blurMat.uniforms.tex.value = RA.texture
    blurMat.uniforms.dir.value.set(0, 3.2 / h)
    pass(blurMat, RB)
    compMat.uniforms.sharp.value = RT.texture
    compMat.uniforms.soft.value = RB.texture
    compMat.uniforms.depth.value = RT.depthTexture
    compMat.uniforms.time.value = t
    compMat.uniforms.warmth.value = TUNE.warmth
    compMat.uniforms.night.value = LOOK_STATE.night
    compMat.uniforms.letterbox.value = lerp(compMat.uniforms.letterbox.value, rf ? 1 : 0, 1 - Math.pow(0.002, dt))
    VFX.post(compMat.uniforms)
    compMat.uniforms.res.value.set(SW * DPR, SH * DPR)
    compMat.uniforms.tilt.value.set(SW < SH ? 0.86 : 0.84, 1.02) // only the overhanging leaves blur: the town stays crisp
    pass(compMat, null)
  } else {
    renderer.setRenderTarget(null)
    renderer.render(scene, camera)
  }
  drawOverlay(t)
}

