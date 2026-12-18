'use strict'
// ================= anime VFX =================
// Everything here is driven by Bus events from the core and runs in real time (slow motion does not slow the ink).
//  · manga speed lines that converge on the action (shots, bicycle kicks, goals)
//  · comic starbursts with sound-effect lettering (WHAM!, KRAKOOM!, DOINK!)
//  · a tapered ink streak behind a fast ball
//  · shock rings on the grass (3D)
//  · post-pass: screen shockwave, colour split, and 2-frame duotone impact frames (see compMat in post.js)
const VFX = (() => {
  const S = { lines: null, bursts: [], words: [], streak: [], impactT: 0, chroma: 0, shock: null, seed: 1 }
  const easeO = (t) => 1 - Math.pow(1 - t, 3)
  const ballAt = () => (game.ball ? [game.ball.x, game.ball.y, game.ball.z + BR] : [L / 2, W / 2, 0])

  // ---- 3D shock rings on the ground ----
  const RING_TEX = canvasTex(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 30, 64, 64, 64)
    r.addColorStop(0, 'rgba(255,255,255,0)')
    r.addColorStop(0.7, 'rgba(255,255,255,.95)')
    r.addColorStop(0.82, 'rgba(255,255,255,.5)')
    r.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = r
    g.fillRect(0, 0, 128, 128)
  })
  const RINGS = []
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: RING_TEX, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })
    )
    m.rotation.x = -Math.PI / 2
    m.visible = false
    m.userData = { t: 1, dur: 1, size: 1 }
    scene.add(m)
    RINGS.push(m)
  }
  function ring(x, y, col, size = 6, dur = 0.5) {
    const m = RINGS.find((r) => !r.visible) || RINGS[0]
    m.visible = true
    m.position.set(x - L / 2, 0.06, y - W / 2)
    m.material.color.set(col)
    Object.assign(m.userData, { t: 0, dur, size })
  }

  // ---- triggers ----
  function lines(dur, strength, focus = ballAt, light = false) {
    S.lines = { t: 0, dur, strength, focus, light }
  }
  function burst(x, y, z, size, col = '#fff6dc', dur = 0.38) {
    const n = 14,
      jit = []
    for (let i = 0; i < n * 2; i++) jit.push(0.75 + Math.random() * 0.5)
    S.bursts.push({ x, y, z, size, col, t: 0, dur, n, jit, rot: Math.random() * 6 })
    if (S.bursts.length > 6) S.bursts.shift()
  }
  function word(x, y, z, text, col = '#ffd23f', size = 1, dur = 0.75) {
    S.words.push({ x, y, z, text, col, size, t: 0, dur, rot: (Math.random() < 0.5 ? -1 : 1) * (0.08 + Math.random() * 0.12) })
    if (S.words.length > 4) S.words.shift()
  }
  function impact(sec = 0.07) {
    S.impactT = Math.max(S.impactT, sec)
  }
  function shockAt(x, y, z, dur = 0.6) {
    S.shock = { x, y, z, t: 0, dur }
  }

  // ---- event wiring ----
  Bus.on('shoot', (e) => {
    if (e.bike) return // handled by the contact phase
    const [x, y, z] = ballAt()
    if (e.power > 0.72) {
      burst(x, y, z, 1.2, '#fff6dc')
      word(x, y, z + 1.4, ['WHAM!', 'BOOM!', 'POW!'][(Math.random() * 3) | 0], '#ffd23f', 1)
      lines(0.42, 0.75)
      S.chroma = Math.max(S.chroma, 0.7)
      ring(x, y, 0xffe2a0, 5, 0.45)
    } else if (e.power > 0.45) {
      burst(x, y, z, 0.7)
      ring(x, y, 0xfff2d0, 3.2, 0.35)
    }
  })
  Bus.on('bicycleKick', (e) => {
    if (e.phase === 'windup') {
      lines(TUNE.slowMoSec + 0.3, 0.45, ballAt, true)
    } else if (e.phase === 'contact') {
      impact(0.08)
      shockAt(e.x, e.y, e.z, 0.65)
      burst(e.x, e.y, e.z, 2, '#e9fffb', 0.5)
      word(e.x, e.y, e.z + 1.6, 'KRAKOOM!', '#5ff0dd', 1.25, 1)
      lines(0.7, 1)
      S.chroma = 1.2
      ring(e.x, e.y, 0x7ff6e6, 9, 0.7)
    }
  })
  Bus.on('goal', (e) => {
    impact(0.06)
    shockAt(e.x, e.y, Math.max(0.6, e.z), 0.8)
    burst(e.x, e.y, Math.max(0.6, e.z), 2.6, e.team === 0 ? '#ffd23f' : '#ffb08a', 0.6)
    lines(1.1, 1, () => [e.x, e.y, Math.max(0.6, e.z)])
    S.chroma = 1.4
    ring(e.x, e.y, 0xffd23f, 12, 0.9)
  })
  Bus.on('woodwork', (e) => {
    burst(e.x, e.y, e.z, 0.9, '#ffffff')
    word(e.x, e.y, e.z + 1, 'DOINK!', '#ff8a5c', 0.9)
  })
  Bus.on('save', (e) => {
    const [x, y, z] = ballAt()
    burst(x, y, z, 0.9, '#fff6dc')
    word(x, y, z + 1.2, e.kind === 'catch' ? 'SNATCH!' : 'SMACK!', '#8fd8ff', 0.9)
  })
  Bus.on('tackle', (e) => {
    if (e.kind !== 'slide') return
    word(e.x, e.y, 1.4, 'SHHK!', '#ffffff', 0.75, 0.5)
    ring(e.x, e.y, 0xd8c090, 3, 0.4)
  })
  Bus.on('reset', () => {
    S.lines = null
    S.bursts.length = S.words.length = S.streak.length = 0
    S.shock = null
  })

  // ---- per frame ----
  function step(dt) {
    if (S.lines && (S.lines.t += dt) > S.lines.dur) S.lines = null
    for (const a of [S.bursts, S.words]) for (let i = a.length - 1; i >= 0; i--) if ((a[i].t += dt) > a[i].dur) a.splice(i, 1)
    S.impactT = Math.max(0, S.impactT - dt)
    S.chroma *= Math.pow(0.02, dt)
    if (S.shock && (S.shock.t += dt) > S.shock.dur) S.shock = null
    for (const m of RINGS) {
      if (!m.visible) continue
      const u = m.userData
      u.t += dt
      const k = u.t / u.dur
      if (k >= 1) {
        m.visible = false
        continue
      }
      m.scale.setScalar(u.size * easeO(k))
      m.material.opacity = (1 - k) * 0.9
    }
  }
  function post(U) {
    U.impact.value = S.impactT > 0 ? 1 : 0
    U.chroma.value = S.chroma
    if (S.shock) {
      const [sx, sy] = proj(S.shock.x, S.shock.y, S.shock.z)
      U.shock.value.set(sx / SW, 1 - sy / SH, S.shock.t / S.shock.dur)
    } else U.shock.value.z = -1
  }

  // ---- 2D overlay ----
  let rnd32 = 1
  const r = () => ((rnd32 = (rnd32 * 1664525 + 1013904223) >>> 0) / 4294967296)
  function drawLines(g, t) {
    const Ln = S.lines,
      k = Ln.t / Ln.dur
    const a = (k < 0.12 ? k / 0.12 : 1 - (k - 0.12) / 0.88) * Ln.strength
    if (a <= 0.01) return
    const [fx, fy, fz] = Ln.focus(),
      [cx, cy] = proj(fx, fy, fz)
    const R = Math.hypot(SW, SH),
      rIn = Math.min(SW, SH) * (0.2 + (1 - Ln.strength) * 0.14)
    rnd32 = Math.floor(t * 24) * 7919 + 13 // re-deal the lines 24 times a second: the manga flicker
    g.save()
    g.fillStyle = Ln.light ? `rgba(255,250,235,${a * 0.75})` : `rgba(28,16,12,${a * 0.8})`
    g.beginPath()
    for (let i = 0; i < 110; i++) {
      const ang = r() * Math.PI * 2,
        w = 0.004 + r() * 0.016,
        ri = rIn * (0.75 + r() * 0.9)
      g.moveTo(cx + Math.cos(ang - w) * R, cy + Math.sin(ang - w) * R)
      g.lineTo(cx + Math.cos(ang) * ri, cy + Math.sin(ang) * ri)
      g.lineTo(cx + Math.cos(ang + w) * R, cy + Math.sin(ang + w) * R)
    }
    g.fill()
    g.restore()
  }
  function drawBurst(g, b) {
    const k = b.t / b.dur,
      [cx, cy, ok] = proj(b.x, b.y, b.z)
    if (!ok) return
    const s = pxPerM(b.x, b.y, b.z) * b.size * easeO(Math.min(1, k / 0.22)) * (1 + k * 0.25),
      a = k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45
    const star = (rad, inner) => {
      g.beginPath()
      for (let i = 0; i < b.n * 2; i++) {
        const ang = b.rot + (i / (b.n * 2)) * Math.PI * 2,
          rr = (i % 2 ? rad * inner : rad) * b.jit[i]
        g.lineTo(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr)
      }
      g.closePath()
    }
    g.save()
    g.globalAlpha = a
    g.lineJoin = 'round'
    star(s, 0.42)
    g.fillStyle = b.col
    g.fill()
    g.lineWidth = Math.max(2, s * 0.05)
    g.strokeStyle = '#2b1c16'
    g.stroke()
    star(s * 0.55, 0.5)
    g.fillStyle = '#fffdf4'
    g.fill()
    g.restore()
  }
  function drawWord(g, w) {
    const k = w.t / w.dur,
      [cx, cy, ok] = proj(w.x, w.y, w.z + k * 0.6)
    if (!ok) return
    const fs = Math.max(26, Math.min(SW, SH) * 0.085) * w.size,
      sc = k < 0.15 ? 1.7 - (k / 0.15) * 0.7 : 1,
      a = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3
    g.save()
    g.globalAlpha = a
    g.translate(cx, cy)
    g.rotate(w.rot)
    g.scale(sc, sc)
    g.font = `${fs}px Bangers, Impact, sans-serif`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.lineJoin = 'round'
    g.fillStyle = '#2b1c16'
    g.fillText(w.text, fs * 0.07, fs * 0.08)
    g.lineWidth = fs * 0.16
    g.strokeStyle = '#2b1c16'
    g.strokeText(w.text, 0, 0)
    g.fillStyle = w.col
    g.fillText(w.text, 0, 0)
    g.fillStyle = 'rgba(255,255,255,.4)'
    g.fillText(w.text, -fs * 0.02, -fs * 0.04)
    g.restore()
  }
  // tapered ink-edged streak along the ball's recent screen path
  function drawStreak(g) {
    const pos = ballM.position,
      [sx, sy, ok] = proj(pos.x + L / 2, pos.z + W / 2, pos.y - BR)
    const b = game.ball,
      fast = b && !b.owner && (Math.hypot(b.vx, b.vy) > 17 || b.bike)
    if (ok && fast) S.streak.push([sx, sy])
    else S.streak.shift()
    if (S.streak.length > 9) S.streak.shift()
    if (S.streak.length < 3) return
    const w0 = pxPerM(pos.x + L / 2, pos.z + W / 2, pos.y) * BR * 1.1,
      pts = S.streak,
      n = pts.length
    const left = [],
      right = []
    for (let i = 0; i < n; i++) {
      const [x, y] = pts[i],
        [px, py] = pts[Math.max(0, i - 1)],
        [nx, ny] = pts[Math.min(n - 1, i + 1)]
      let dx = nx - px,
        dy = ny - py
      const l = Math.hypot(dx, dy) || 1
      const w = w0 * (i / (n - 1))
      left.push([x - (dy / l) * w, y + (dx / l) * w])
      right.push([x + (dy / l) * w, y - (dx / l) * w])
    }
    g.save()
    g.beginPath()
    left.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
    for (let i = n - 1; i >= 0; i--) g.lineTo(right[i][0], right[i][1])
    g.closePath()
    g.fillStyle = b && b.bike ? 'rgba(130,250,235,.85)' : 'rgba(255,252,240,.85)'
    g.fill()
    g.lineWidth = 1.5
    g.strokeStyle = 'rgba(43,28,22,.7)'
    g.stroke()
    g.restore()
  }
  function draw(g, t) {
    if (S.lines) drawLines(g, t)
    drawStreak(g)
    for (const b of S.bursts) drawBurst(g, b)
    for (const w of S.words) drawWord(g, w)
  }
  return { step, post, draw, burst, word, lines, impact, shockAt, ring }
})()
