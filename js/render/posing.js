'use strict'
// --- posing ---
function angLerp(a, b, t) {
  let d = ((((b - a + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI
  return a + d * t
}
function poseKid(k, p, t, dt) {
  const b = game.ball
  const sp = hyp(p.vx, p.vy),
    amp0 = Math.min(1, sp / 6.5)
  // eased stride size: starting, stopping and turning blend over ~0.2 s instead of snapping
  k.ampS = lerp(k.ampS ?? amp0, amp0, 1 - Math.pow(0.003, dt))
  const amp = k.ampS
  // k.strideK: longer-legged meshes take longer, slower strides (set by players.js)
  const ph = p.phase * 1.15 * (TUNE.strideRate || 1) * (k.strideK || 1),
    s = Math.sin(ph),
    c = Math.cos(ph)
  // smooth bump, 1 at x = at, easing to 0 half a cycle away (no kinks, unlike a clipped sine)
  const bump = (x, at, pw) => Math.pow(0.5 + 0.5 * Math.cos(x - at), pw)
  // Leg cycle (left leg; the right is half a cycle on). Thigh forward is negative, furthest at
  // ph = pi/2. The swing runs from ph = -pi/2 (leg back) to pi/2 (leg front): the knee folds
  // early in the swing and stays nearly straight, with a little give, while the foot is down.
  const leg = (q) => [
    -Math.sin(q) * 0.9 * amp,
    0.08 + amp * (1.35 * bump(q, -0.55, 2) + 0.22 * bump(q, 2.2, 3)),
    amp * (0.55 * bump(q, -1.1, 2) - 0.3 * bump(q, 1.4, 2)), // toes point off the ground, heel strikes
  ]
  const lL = leg(ph),
    lR = leg(ph + Math.PI)
  let thL = lL[0],
    thR = lR[0]
  let knL = lL[1],
    knR = lR[1]
  let ftL = lL[2],
    ftR = lR[2]
  let shL = s * 0.85 * amp,
    shR = -s * 0.85 * amp,
    elL = -0.35 - 0.95 * amp,
    elR = elL,
    zL = 0.1 + 0.12 * amp,
    zR = -zL
  let bodyX = 0.05 + 0.24 * amp,
    roll = 0,
    twist = -s * 0.3 * amp,
    lift = Math.abs(c) * 0.06 * amp,
    headX = -0.12 * amp,
    rootY = 0
  // the cycle's own leg values, to tell plain running apart from posed moves below
  const gait0 = [thL, thR, knL, knR]
  let open = false,
    brow = 0,
    eyeS = 1,
    look = true
  if (sp < 0.6 && p.state === 'run') {
    const br = Math.sin(t * 2.3 + p.idx * 1.7)
    bodyX += br * 0.02
    shL = shR = 0.05 + br * 0.03
    zL = 0.2
    zR = -0.2
    elL = elR = -0.28
  }
  let fx = p.mdx,
    fy = p.mdy
  if (sp < 0.8 && p.state === 'run') {
    fx = b.x - p.x
    fy = b.y - p.y
  }
  let yaw = Math.atan2(fx, fy)
  // lean into acceleration (turns, sprints)
  const ax = (p.vx - k.pvx) / Math.max(dt, 1e-3),
    ay = (p.vy - k.pvy) / Math.max(dt, 1e-3)
  k.pvx = p.vx
  k.pvy = p.vy
  const latA = ax * Math.cos(k.yaw) - ay * Math.sin(k.yaw)
  k.lean = lerp(k.lean, clamp(-latA / 45, -0.32, 0.32), 1 - Math.pow(0.002, dt))
  roll = k.lean * amp
  if (p.dashT > 0 && p.state === 'run') {
    bodyX += 0.15
    open = true
    brow = 1
  }
  if (b.owner && b.owner.team !== p.team && d2(p, b) < 4 && p.state === 'run') brow = 1
  // kick swing (pass, shot, clearance)
  if (p.kickA > 0 && p.state === 'run') {
    const q = 1 - p.kickA
    thR = q < 0.3 ? lerp(0.1, 0.85, q / 0.3) : lerp(0.85, -1.35, clamp((q - 0.3) / 0.4, 0, 1))
    knR = q < 0.3 ? lerp(0.3, 1.4, q / 0.3) : lerp(1.4, 0.08, clamp((q - 0.3) / 0.35, 0, 1))
    thL = 0.15
    knL = 0.25
    shL = -0.75
    zL = 0.75
    shR = 0.5
    zR = -0.4
    bodyX = 0.12 + (q > 0.3 ? -0.12 : 0.06)
    twist = q < 0.3 ? 0.35 : -0.3
    open = q > 0.25
    p.kickA = Math.max(0, p.kickA - dt * 3.3)
  }
  if (p.state === 'slide') {
    bodyX = -1.15
    rootY = -0.4
    thR = -0.6
    knR = 0.05
    thL = 0.25
    knL = 1.4
    shL = -0.6
    shR = 0.9
    zL = 0.9
    zR = -0.3
    open = true
    brow = 1
    twist = 0
    look = false
  } else if (p.state === 'bike') {
    yaw = Math.atan2(p.bikeDir, 0)
    const kk = clamp(p.st / 0.55, 0, 1)
    bodyX = -kk * 2.75
    rootY = p.z
    thR = lerp(0.3, -2.4, clamp(p.st / 0.22, 0, 1))
    knR = lerp(1.3, 0.05, clamp(p.st / 0.22, 0, 1))
    thL = 0.55
    knL = 1.55
    shL = -0.4
    shR = -0.4
    zL = 1.35
    zR = -1.35
    elL = elR = -0.15
    headX = 0.45
    open = true
    brow = -1
    twist = 0
    look = false
  } else if (p.stun > 0) {
    bodyX = 0.45
    headX = 0.35
    shL = shR = 0.45
    eyeS = 0.35
    brow = -1
  } else if (game.state === 'goal' && b.last && p.team === b.last.team && p.role !== 'gk') {
    const v = p.idx % 3
    open = true
    brow = -1
    eyeS = 0.25
    if (v === 0) {
      shL = shR = -2.9
      zL = 0.35
      zR = -0.35
      elL = elR = -0.2
      rootY = Math.abs(Math.sin(t * 9 + p.idx)) * 0.35
      bodyX = -0.15
    } else if (v === 1) {
      shL = shR = -0.2
      zL = 1.5
      zR = -1.5
      elL = elR = 0
      roll = Math.sin(t * 3 + p.idx) * 0.35
      bodyX = 0.25
    } else {
      shR = -2.9
      zR = -0.3
      shL = 0.3
      zL = 0.4
      elR = -0.1
      rootY = Math.abs(Math.sin(t * 7)) * 0.22
      bodyX = -0.1
    }
  } else if (game.state === 'goal' && b.last && p.team !== b.last.team) {
    bodyX = 0.4
    headX = 0.45
    shL = shR = 0.2
    eyeS = 0.5
    brow = -1
  } else if (p.role === 'gk' && sp < 2 && !b.owner) {
    if (d2(p, b) < 14) {
      knL = knR = 0.6
      thL = thR = -0.4
      bodyX = 0.35
      zL = 0.6
      zR = -0.6
      shL = shR = -0.55
      elL = elR = -0.5
      rootY = -0.07
      brow = 1
    }
  }
  if (p.role === 'gk' && p.z > 0 && p.state === 'run') {
    // dive sideways
    rootY = p.z
    const lat = p.vx * Math.cos(k.yaw) - p.vy * Math.sin(k.yaw)
    roll = -clamp(lat / 7, -1, 1) * 1.25
    zL = 1.5
    zR = -1.5
    shL = shR = -1.3
    elL = elR = -0.1
    open = true
  }
  if (b.owner === p && p.role === 'gk') {
    shL = shR = -0.95
    elL = elR = -1.25
    zL = 0.15
    zR = -0.15
  }
  k.yaw = p.state === 'bike' ? yaw : angLerp(k.yaw, yaw, 1 - Math.pow(0.0004, dt))
  // head follows the ball
  let hy = 0
  if (look) {
    const a = Math.atan2(b.x - p.x, b.y - p.y)
    let d = ((((a - k.yaw + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI
    hy = clamp(d, -0.9, 0.9)
    if (b.z > 1.2 && d2(p, b) < 8) headX = Math.min(headX, -0.35)
  }
  k.root.rotation.y = k.yaw
  k.root.position.set(p.x - L / 2, rootY + lift, p.y - W / 2)
  // Posed moves (kicks, slides, dives, cheers) ease in softly. The run cycle must not: a soft filter
  // on the stride flattens the knee's bend into a constant crouch. The cycle is already smooth (eased
  // amplitude, bump curves), so while plainly running the limbs follow it closely.
  const gait = p.state === 'run' && thL === gait0[0] && thR === gait0[1] && knL === gait0[2] && knR === gait0[3]
  k.gaitW = lerp(k.gaitW ?? 1, gait ? 1 : 0, 1 - Math.pow(0.0005, dt))
  const sm = 1 - Math.pow(0.00002, dt),
    smG = lerp(sm, 1 - Math.pow(1e-9, dt), k.gaitW),
    S = (o, v) => {
      o.rotation.x = lerp(o.rotation.x, v, sm)
    },
    G = (o, v) => {
      o.rotation.x = lerp(o.rotation.x, v, smG)
    }
  G(k.thL, thL)
  G(k.thR, thR)
  G(k.knL, knL)
  G(k.knR, knR)
  G(k.ftL, ftL)
  G(k.ftR, ftR)
  G(k.shL, shL)
  G(k.shR, shR)
  G(k.elL, elL)
  G(k.elR, elR)
  S(k.head, headX)
  k.head.rotation.y = lerp(k.head.rotation.y, hy, 1 - Math.pow(0.002, dt))
  k.shL.rotation.z = lerp(k.shL.rotation.z, -zL, sm)
  k.shR.rotation.z = lerp(k.shR.rotation.z, -zR, sm)
  k.chest.rotation.y = lerp(k.chest.rotation.y, twist, sm)
  if (p.state === 'bike') k.body.rotation.x = bodyX
  else k.body.rotation.x = lerp(k.body.rotation.x, bodyX, sm)
  k.body.rotation.z = lerp(k.body.rotation.z, roll, sm)
  // face
  k.blinkT -= dt
  if (k.blinkT < 0) {
    eyeS = Math.min(eyeS, 0.1)
    if (k.blinkT < -0.11) k.blinkT = 2 + Math.random() * 3.5
  }
  for (const e of k.eyes) e.scale.y = lerp(e.scale.y, eyeS, 1 - Math.pow(1e-6, dt))
  if (k.brows.length) {
    k.brows[0].position.y = k.brows[1].position.y = 0.305 + (brow < 0 ? 0.018 : 0)
    k.brows[0].rotation.z = Math.PI / 2 - 0.12 - brow * 0.3
    k.brows[1].rotation.z = Math.PI / 2 + 0.12 + brow * 0.3
  }
  if (k.mSmile) {
    k.mSmile.visible = !open
    k.mOpen.visible = open
  }
  // ponytail spring
  if (k.tail) {
    const tgt = 0.3 + amp * 0.7 + Math.sin(ph * 2) * 0.18 * amp - bodyX * 0.5
    k.tailV += (tgt - k.tailA) * 90 * dt
    k.tailV *= Math.pow(0.015, dt)
    k.tailA += k.tailV * dt
    k.tail.rotation.x = k.tailA
  }
  // contact shadow
  const hgt = Math.max(0, rootY)
  k.blob.position.set(p.x - L / 2, 0.035, p.y - W / 2)
  const bsz = (1.35 - Math.min(0.6, hgt * 0.4)) * (p.state === 'slide' ? 1.4 : 1)
  k.blob.scale.set(bsz, bsz, 1)
  k.blob.visible = k.root.visible
}
function poseFan(k, t, i) {
  if (k.sit) {
    k.root.position.y = -0.36
    k.thL.rotation.x = k.thR.rotation.x = -1.45
    k.knL.rotation.x = k.knR.rotation.x = 1.45
  }
  const cheer = game.state === 'goal'
  const w = cheer ? -2.8 + Math.sin(t * 14 + i) * 0.3 : 0.1
  k.shR.rotation.x =
    cheer ? w
    : i % 4 === 1 ? -2.6 + Math.sin(t * 6 + i) * 0.4
    : 0.1
  k.shL.rotation.x = cheer ? w : 0.1
  k.body.position.y = k.hipY + (cheer ? Math.abs(Math.sin(t * 10 + i)) * 0.15 : 0)
  const bx = (game.ball ? game.ball.x : L / 2) - L / 2,
    bz = (game.ball ? game.ball.y : W / 2) - W / 2
  k.root.rotation.y = Math.atan2(bx - k.root.position.x, bz - k.root.position.z)
  k.blob.position.set(k.root.position.x, 0.035, k.root.position.z)
  k.blob.scale.set(1.2, 1.2, 1)
}

