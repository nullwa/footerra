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
function cameraUpdate(dt) {
  const b = game.ball
  let tx = b.x + (b.owner ? attackDir(b.owner.team) * 3 : b.vx * 0.15)
  const portrait = SW < SH
  tx = clamp(tx, portrait ? 6 : 10, L - (portrait ? 6 : 10))
  CAM.x = lerp(CAM.x, tx, 1 - Math.pow(0.035, dt))
  CAM.d = lerp(CAM.d, b.y, 1 - Math.pow(0.2, dt))
}
function placeCamera(t) {
  const portrait = SW < SH
  const tx = CAM.x - L / 2,
    tz = (CAM.d - W / 2) * 0.6
  const z0 = CAM.zoom || 1,
    dist = (portrait ? 28 : 25) * z0,
    hgt = (portrait ? 11 : 7.2) * z0
  const sh = CAM.shake
  camera.position.set(tx + (sh > 0.01 ? rnd(-1, 1) * sh * 0.35 : 0), hgt + (sh > 0.01 ? rnd(-1, 1) * sh * 0.25 : 0), tz + dist)
  camera.lookAt(tx, TUNE.cameraAim - (portrait ? 1.2 : 0), tz - 4)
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
  g.font = `italic 800 ${fs}px 'Barlow Condensed', Impact, sans-serif`
  const w = g.measureText(txt).width + fs * 0.8,
    h = fs * 1.35
  g.translate(x, y)
  g.rotate(-0.06)
  g.fillStyle = '#fff'
  g.strokeStyle = '#14313d'
  g.lineWidth = 2
  rr(g, -w / 2, -h, w, h, h / 2.2)
  g.fill()
  g.stroke()
  g.beginPath()
  g.moveTo(-fs * 0.2, 0)
  g.lineTo(fs * 0.1, fs * 0.45)
  g.lineTo(fs * 0.25, -1)
  g.fill()
  g.stroke()
  g.fillStyle = '#14313d'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(txt, 0, -h / 2 + 1)
  g.restore()
}
const easeOut = (t) => 1 - Math.pow(1 - t, 3)
function drawOverlay(t) {
  const g = octx
  g.setTransform(DPR, 0, 0, DPR, 0, 0)
  g.clearRect(0, 0, SW, SH)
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
      g.fillStyle = '#14313d'
      g.fillRect(x - 2, y - 2, w + 4, hh + 4)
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
  g.font = `italic 800 ${fs}px 'Barlow Condensed', Impact, sans-serif`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.lineWidth = fs * 0.14
  g.strokeStyle = '#14313d'
  g.lineJoin = 'round'
  g.strokeText(bn.text, 0, 0)
  g.fillStyle = bn.col
  g.fillText(bn.text, 0, 0)
  g.fillStyle = 'rgba(255,255,255,.35)'
  g.fillText(bn.text, -fs * 0.02, -fs * 0.03)
  if (bn.sub) {
    g.font = `${fs * 0.3}px 'Kaushan Script', cursive`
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
  if (game.state === 'play' || game.state === 'kickoff' || game.state === 'goal') cameraUpdate(dt * game.ts)
  placeCamera(t)
  for (const c of clouds.children) {
    c.position.x += dt * 1.5 * TUNE.cloudDrift
    if (c.position.x > 520) c.position.x = -520
  }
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
    game.players.forEach((p) => {
      const k = rigFor(p.team * 4 + p.idx, p)
      k.root.visible = true
      poseKid(k, p, t, dt)
    })
    ballM.position.set(b.x - L / 2, b.z + BR, b.y - W / 2)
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
    ballGlow.visible = !!b.bike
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
    compMat.uniforms.time.value = t
    compMat.uniforms.warmth.value = TUNE.warmth
    compMat.uniforms.res.value.set(SW * DPR, SH * DPR)
    compMat.uniforms.tilt.value.set(SW < SH ? 0.7 : 0.64, SW < SH ? 0.9 : 0.84)
    pass(compMat, null)
  } else {
    renderer.setRenderTarget(null)
    renderer.render(scene, camera)
  }
  drawOverlay(t)
}

