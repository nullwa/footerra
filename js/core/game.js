'use strict'
// ================= world =================
const game = {
  state: 'title',
  mode: 'quick',
  size: 4,
  golden: false,
  overT: 0,
  hitStop: 0,
  pressCall: null,
  diff: 1,
  score: [0, 0],
  time: MATCH,
  players: [],
  ball: null,
  ts: 1,
  slowT: 0,
  input: { mx: 0, my: 0, pressed: new Set(), released: new Set() },
  human: null,
  kickoffTeam: 0,
  freezeT: 0,
  charge: -1,
  kickId: 0,
  callT: 0,
  lastHint: '',
}

function mkPlayer(team, role, idx) {
  const seed = team * 4 + idx
  return {
    team,
    role,
    idx,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    dvx: 0,
    dvy: 0,
    face: team === 0 ? 1 : -1,
    mdx: team === 0 ? 1 : -1,
    mdy: 0,
    state: 'run',
    st: 0,
    phase: rnd(6),
    touchCD: 0,
    thinkT: rnd(0.3),
    stun: 0,
    dashCD: 0,
    dashT: 0,
    z: 0,
    vz: 0,
    home: { ...HOMES[role] },
    skin: SKINS[(seed * 3) % SKINS.length],
    hair: HAIRS[(seed * 5 + 1) % HAIRS.length],
    style: seed % 4,
    holdT: 0,
    pressT: 0,
    bikeDir: 1,
    kicked: false,
    lastKick: -1,
    sh: rnd(0.9, 1.08),
  }
}
function attackDir(t) {
  return t === 0 ? 1 : -1
}
function ownGoalX(t) {
  return t === 0 ? 0 : L
}
function oppGoalX(t) {
  return t === 0 ? L : 0
}
function uOf(t, x) {
  return t === 0 ? x : L - x
}
function xOf(t, u) {
  return t === 0 ? u : L - u
}
const HOMES = { gk: { u: 1.4, v: 0 }, def: { u: 14, v: 0 }, fA: { u: 28, v: -8 }, fB: { u: 28, v: 8 } }
const ROLES = ['gk', 'def', 'fA', 'fB']
const ROSTER = { 2: ['gk', 'fA'], 3: ['gk', 'def', 'fA'], 4: ['gk', 'def', 'fA', 'fB'] }
const DESC = ['Lots of time on the ball.', 'Quicker passing, some pressure.', 'They press hard and aim for corners.']

function setupMatch() {
  game.players = []
  const practice = game.mode === 'practice'
  for (let t = 0; t < 2; t++) {
    const roles =
      practice ?
        t === 0 ?
          ['def', 'fA', 'fB']
        : ['gk']
      : ROSTER[game.size]
    for (const r of roles) {
      const p = mkPlayer(t, r, ROLES.indexOf(r))
      if (!practice && game.size === 2 && r === 'fA') p.home = { u: 22, v: 0 }
      if (!practice && game.size === 3) {
        if (r === 'def') p.home = { u: 12, v: 0 }
        if (r === 'fA') p.home = { u: 26, v: -3 }
      }
      game.players.push(p)
    }
  }
  game.ball = { x: L / 2, y: W / 2, z: 0, vx: 0, vy: 0, vz: 0, owner: null, last: null, rot: 0, kick: 0, shot: false, gkTried: -1, inNet: false }
  game.score = [0, 0]
  game.time = practice ? Infinity : MATCH
  game.golden = false
  game.overT = 0
  game.hitStop = 0
  game.pressCall = null
  game.kickoffTeam =
    practice ? 0
    : Math.random() < 0.5 ? 0
    : 1
  Bus.emit('score', { score: game.score })
  resetKickoff()
}
function resetKickoff() {
  const b = game.ball
  for (const p of game.players) {
    const h = p.home
    let u = p.role === 'gk' ? h.u : Math.min(h.u, L / 2 - 3)
    if (p.role !== 'gk' && p.team !== game.kickoffTeam) u = Math.min(u, L / 2 - 7.5)
    p.x = xOf(p.team, u)
    p.y = W / 2 + h.v * (p.team === 0 ? 1 : -1)
    p.vx = p.vy = 0
    p.state = 'run'
    p.st = 0
    p.stun = 0
    p.z = 0
    p.vz = 0
    p.touchCD = 0
    p.holdT = 0
    p.face = attackDir(p.team)
    p.mdx = p.face
    p.mdy = 0
  }
  const taker = game.players.find((p) => p.team === game.kickoffTeam && p.role === 'fA') || game.players.find((p) => p.team === game.kickoffTeam && p.role !== 'gk')
  taker.x = L / 2 - attackDir(taker.team) * 0.7
  taker.y = W / 2
  Object.assign(b, { x: L / 2, y: W / 2, z: 0, vx: 0, vy: 0, vz: 0, owner: taker, last: taker, shot: false, inNet: false })
  game.human = (game.kickoffTeam === 0 ? taker : null) || game.players.find((p) => p.team === 0 && p.role === 'fB') || game.players.find((p) => p.team === 0 && p.role !== 'gk')
  Bus.emit('cameraCut', { x: L / 2 })
  Bus.emit('reset', { reason: 'kickoff', team: game.kickoffTeam })
  game.state = 'kickoff'
  game.freezeT = 1.1
  game.charge = -1
  showBanner('KICK OFF', 1.0, '#fff')
}

// presentation never gets called directly: the core only emits events (see docs/rive-migration.md)
function showBanner(text, dur = 1.6, col = '#ffd23f', sub = '') {
  Bus.emit('callout', { text, dur, col, sub })
}
// hit-stop scaled by the tunable: base values were authored against 60 ms
const hitStop = (s) => (game.hitStop = Math.max(game.hitStop, (s * TUNE.hitStopMs) / 60))

function particles(x, y, z, n, col, spd = 4, life = 0.6, up = 3) {
  Bus.emit('fx', { kind: 'puff', x, y, z, n, col, spd, life, up })
}

// ================= kicking =================
function kickBall(p, vx, vy, vz, opts = {}) {
  const b = game.ball
  p.kickA = 1
  b.owner = null
  b.vx = vx
  b.vy = vy
  b.vz = vz
  b.last = p
  b.kick = ++game.kickId
  b.shot = !!opts.shot
  b.gkTried = -1
  p.touchCD = opts.cd ?? 0.32
  const sp = hyp(vx, vy)
  Bus.emit('kick', { player: p, kind: opts.kind || 'kick', power: clamp(sp / 28, 0.2, 1), x: b.x, y: b.y, z: b.z })
  particles(b.x, b.y, 0, opts.shot ? 8 : 3, '#cfe8a0', 2.5, 0.4, 2)
}
function passTo(p, t, lob = false) {
  const b = game.ball
  const lead = 0.38
  let tx = t.x + t.vx * lead,
    ty = t.y + t.vy * lead
  const dx = tx - b.x,
    dy = ty - b.y,
    d = hyp(dx, dy) || 1
  if (!lob) {
    const sp = clamp(7 + d * 0.85, 9, 24)
    kickBall(p, (dx / d) * sp, (dy / d) * sp, 0.6, { kind: 'pass' })
  } else {
    const hs = clamp(d * 0.75 + 5, 9, 19),
      T = d / hs,
      zEnd = 1.9
    const vz = (zEnd + (GRAV * T * T) / 2) / T
    kickBall(p, (dx / d) * hs, (dy / d) * hs, vz, { kind: 'lob' })
  }
  t.receiveT = 1.2
  Bus.emit('pass', { from: p, to: t, lob })
}
function shoot(p, power, aimY, errMul, vzExtra = 0) {
  const b = game.ball,
    gx = oppGoalX(p.team)
  let ty = W / 2 + aimY * (GHW - 0.5) + rnd(-1, 1) * errMul * 4
  const dx = gx - b.x,
    dy = ty - b.y,
    d = hyp(dx, dy) || 1
  const sp = lerp(17, 31, power)
  const T = d / sp
  // vz such that ball passes goal around a chosen height
  const hTarget = clamp(0.4 + power * 1.4 + rnd(-0.3, 0.6) * errMul * 3 + vzExtra, 0.2, 3.6)
  // launch height matters: volleys and bicycle kicks start in the air, not on the grass
  let vz = (hTarget - b.z + (GRAV * T * T) / 2) / T
  kickBall(p, (dx / d) * sp, (dy / d) * sp, vz, { shot: true, kind: 'shot' })
  if (power > 0.75) hitStop(0.05)
  Bus.emit('shoot', { player: p, power, aimY, bike: p.state === 'bike' })
}
function throughBall(p) {
  const mates = game.players.filter((m) => m.team === p.team && m !== p && m.role !== 'gk')
  let best = null,
    bs = -1e9
  for (const m of mates) {
    const s = uOf(p.team, m.x) - uOf(p.team, p.x) * 0.3 - Math.abs(m.y - p.y) * 0.1
    if (s > bs) {
      bs = s
      best = m
    }
  }
  if (!best) return
  const b = game.ball,
    ad = attackDir(p.team)
  const tx = clamp(best.x + ad * 6, 2, L - 2),
    ty = clamp(best.y + (W / 2 - best.y) * 0.15, 2, W - 2)
  const dx = tx - b.x,
    dy = ty - b.y,
    d = hyp(dx, dy) || 1,
    sp = clamp(9 + d * 0.8, 12, 24)
  kickBall(p, (dx / d) * sp, (dy / d) * sp, 0.4, { kind: 'through' })
  best.receiveT = 1.5
  Bus.emit('pass', { from: p, to: best, through: true })
}
function openness(p, m) {
  let o = 99
  for (const q of game.players) {
    if (q.team === p.team) continue
    o = Math.min(o, segDist(q.x, q.y, p.x, p.y, m.x, m.y) * 1.0, d2(q, m) * 0.8)
  }
  return o
}
function bestPass(p, dirx = 0, diry = 0) {
  let best = null,
    bs = -1e9
  for (const m of game.players) {
    if (m.team !== p.team || m === p) continue
    const dx = m.x - p.x,
      dy = m.y - p.y,
      d = hyp(dx, dy) || 1
    if (d < 3) continue
    const op = Math.min(openness(p, m), 6)
    let s = op * 1.4 - d * 0.12 + (uOf(p.team, m.x) - uOf(p.team, p.x)) * 0.25
    if (m.role === 'gk') s -= 8
    if (dirx || diry) {
      const c = (dx * dirx + dy * diry) / d
      s += c * 14
    }
    if (s > bs) {
      bs = s
      best = m
    }
  }
  return best
}

// ================= bicycle kick =================
function canBike(p) {
  const b = game.ball
  if (b.owner || p.state !== 'run' || p.touchCD > 0) return false
  const f = TUNE.bikeForgive
  return b.z > 0.95 / f && b.z < 3.7 * f && d2(p, b) < 2.5 * f
}
function startBike(p) {
  p.state = 'bike'
  p.st = 0
  p.kicked = false
  p.vx *= 0.2
  p.vy *= 0.2
  p.bikeDir = -attackDir(p.team) // back to goal
  p.face = p.bikeDir
  Bus.emit('bicycleKick', { player: p, phase: 'windup' })
}
function canVolley(p) {
  const b = game.ball
  return !b.owner && p.state === 'run' && p.touchCD <= 0 && b.z > 0.35 && b.z <= 0.95 && d2(p, b) < 1.6
}

// ================= update =================
function update(dt) {
  const b = game.ball
  if (game.hitStop > 0) {
    game.hitStop -= dt
    return
  }
  if (game.slowT > 0) {
    game.slowT -= dt / game.ts
    game.ts = lerp(game.ts, TUNE.slowMoScale, 0.2)
  } else game.ts = lerp(game.ts, 1, 0.1)

  if (game.state === 'kickoff') {
    game.freezeT -= dt
    if (game.freezeT <= 0) {
      game.state = 'play'
      Bus.emit('whistle', { long: false })
    }
    return
  }
  if (game.state === 'goal') {
    game.freezeT -= dt
    // any action button skips the rest of the celebration and replay
    const pr = game.input.pressed
    if (pr && (pr.has('shoot') || pr.has('pass') || pr.has('dash')) && game.freezeT > 0.5) {
      game.freezeT = 0.5
      Bus.emit('replaySkip', {})
    }
    if (pr) pr.clear()
    if (game.input.released) game.input.released.clear()
    ballPhysics(dt)
    for (const p of game.players) {
      celebrate(p, dt)
    }
    if (game.freezeT <= 0) {
      if (game.golden) endMatch()
      else if (game.time <= 0) timeUp()
      else resetKickoff()
    }
    return
  }
  if (game.state !== 'play') return

  if (game.mode !== 'practice') {
    game.time -= dt
    if (game.time <= 0) {
      game.time = 0
      game.overT += dt
      if (!(b.shot && !b.owner) || game.overT > 3) {
        timeUp()
        return
      }
    }
  }
  if (game.pressCall) {
    game.pressCall.t -= dt
    if (game.pressCall.t <= 0) game.pressCall = null
  }

  humanControl(dt)
  for (const p of game.players) if (p !== game.human) aiControl(p, dt)
  for (const p of game.players) movePlayer(p, dt)
  separate()
  ballPhysics(dt)
  if (game.state !== 'play') return
  possession(dt)
}

function chooseHuman() {
  const b = game.ball,
    h = game.human
  if (b.owner && b.owner.team === 0) {
    if (b.owner.role !== 'gk') game.human = b.owner
    return
  }
  // auto switch to the teammate best placed for the ball (with hysteresis)
  const tgt = predictBall(0.35)
  let best = h,
    bd = h.role === 'gk' ? 1e9 : d2(h, tgt) - 2.5
  if (h.state === 'bike' || h.state === 'slide') return
  for (const p of game.players) {
    if (p.team !== 0 || p === h || p.role === 'gk') continue
    const d = d2(p, tgt)
    if (d < bd - 0.01) {
      bd = d
      best = p
    }
  }
  if (best !== h) {
    game.human = best
  }
}
function callPress() {
  const b = game.ball
  let best = null,
    bd = 1e9
  for (const p of game.players) {
    if (p.team !== 0 || p === game.human || p.role === 'gk') continue
    const d = d2(p, b)
    if (d < bd) {
      bd = d
      best = p
    }
  }
  if (best) {
    best.pressT = 2.2
    game.pressCall = { p: best, t: 1.1 }
  }
}
function manualSwitch() {
  const b = game.ball,
    h = game.human
  const list = game.players.filter((p) => p.team === 0 && p !== h && p.role !== 'gk').sort((a, c) => d2(a, b) - d2(c, b))
  if (list[0]) {
    game.human = list[0]
    game.switchLock = 0.8
  }
}
function inBox(t, o) {
  return uOf(t, o.x) < BOX_D && Math.abs(o.y - W / 2) < BOX_HW
}
function predictBall(t) {
  const b = game.ball
  if (b.owner) return { x: b.x + b.owner.vx * t, y: b.y + b.owner.vy * t }
  if (b.z > 0.6 || b.vz > 2) {
    // landing point
    const disc = b.vz * b.vz + 2 * GRAV * b.z,
      tl = (b.vz + Math.sqrt(Math.max(0, disc))) / GRAV
    return { x: clamp(b.x + b.vx * tl, 0, L), y: clamp(b.y + b.vy * tl, 0, W) }
  }
  const k = Math.min(t, 1.2)
  return { x: clamp(b.x + b.vx * k, 0, L), y: clamp(b.y + b.vy * k, 0, W) }
}

function humanControl(dt) {
  const b = game.ball
  game.switchLock = (game.switchLock || 0) - dt
  if (game.switchLock <= 0) chooseHuman()
  const h = game.human
  const { mx, my, pressed, released } = game.input
  const has = b.owner === h
  const sp = pSpeed() * (h.dashT > 0 ? 1.55 : 1) * (has ? 0.93 : 1)
  if (h.state === 'run') {
    h.dvx = mx * sp
    h.dvy = my * sp
  }

  // shooting / charging
  if (pressed.has('shoot')) {
    if (has) game.charge = 0
    else if (canBike(h)) startBike(h)
    else if (canVolley(h)) {
      const aim =
        my !== 0 ? Math.sign(my)
        : rnd() < 0.5 ? -1
        : 1
      shoot(h, 0.75, aim, 0.25)
      showBanner('VOLLEY!', 1, '#fff')
    } else pokeTackle(h, 1.0)
  }
  if (game.charge >= 0) {
    if (!has) {
      game.charge = -1
    } else {
      game.charge = Math.min(1, game.charge + dt * 1.25)
      if (released.has('shoot') || game.charge >= 1) {
        const aim = my !== 0 ? Math.sign(my) : (b.y < W / 2 ? 1 : -1) * (rnd() < 0.6 ? 1 : -1)
        shoot(h, game.charge, aim, 0.18)
        game.charge = -1
      }
    }
  }
  if (pressed.has('pass')) {
    if (has) {
      const t = bestPass(h, mx, my)
      if (t) passTo(h, t, false)
    } else {
      manualSwitch()
    }
  }
  if (pressed.has('lob')) {
    if (has) {
      const t = bestPass(h, mx, my)
      if (t) passTo(h, t, true)
    } else callPress()
  }
  if (pressed.has('thru')) {
    if (has) throughBall(h)
    else if (h.state === 'run') {
      h.state = 'slide'
      h.st = 0
      const [dx, dy] = mx || my ? norm(mx, my) : norm(b.x - h.x, b.y - h.y)
      h.vx = dx * 11
      h.vy = dy * 11
      if (Math.abs(dx) > 0.2) h.face = Math.sign(dx)
    }
  }
  if (pressed.has('dash') && h.dashCD <= 0 && h.state === 'run') {
    Bus.emit('dash', { player: h, ball: has })
    h.dashT = 0.38
    h.dashCD = 1.3
    if (has) {
      // knock-on
      const [dx, dy] = mx || my ? norm(mx, my) : [h.mdx, h.mdy]
      kickBall(h, dx * 13, dy * 13, 0.5, { cd: 0.12 })
      h.dvx = dx * sp * 1.5
      h.dvy = dy * sp * 1.5
    }
  }
  pressed.clear()
  released.clear()
}

function pokeTackle(p, mult) {
  const b = game.ball,
    o = b.owner
  if (!o || o.team === p.team || (o.role === 'gk' && inBox(o.team, o))) return
  if (d2(p, b) < 1.5) {
    const ok = Math.random() < 0.55 * mult
    if (ok) {
      b.owner = null
      const [dx, dy] = norm(b.x - o.x, b.y - o.y)
      b.vx = dx * 4 + p.vx * 0.4
      b.vy = dy * 4 + p.vy * 0.4
      b.vz = 1.2
      o.stun = 0.45
      o.touchCD = 0.5
      b.last = p
      Bus.emit('tackle', { player: p, victim: o, kind: 'poke', won: true, x: b.x, y: b.y })
      hitStop(0.04)
    }
    p.touchCD = 0.25
  }
}

function aiParams(p) {
  return p.team === 0 ? MATE : DIFF[game.diff]
}

function goTo(p, tx, ty, spMul = 1) {
  const prm = aiParams(p)
  const dx = tx - p.x,
    dy = ty - p.y,
    d = hyp(dx, dy)
  const max = pSpeed() * prm.speed * spMul * (p.dashT > 0 ? 1.5 : 1)
  const s = d < 0.3 ? 0 : Math.min(max, d * 3)
  p.dvx = d ? (dx / d) * s : 0
  p.dvy = d ? (dy / d) * s : 0
}

function aiControl(p, dt) {
  if (p.state !== 'run') {
    return
  }
  const b = game.ball,
    prm = aiParams(p),
    t = p.team,
    ad = attackDir(t)
  p.thinkT -= dt
  const has = b.owner === p
  const myTeamHas = b.owner && b.owner.team === t
  const oppHas = b.owner && b.owner.team !== t

  if (p.role === 'gk') return keeperAI(p, dt, prm)

  if (has) {
    return carrierAI(p, dt, prm)
  }

  // airborne chances near goal
  if (!b.owner && p.touchCD <= 0) {
    const nearGoal = uOf(t, p.x) > L - 18
    if (canBike(p) && nearGoal && d2(p, b) < 1.9 && b.vz < 1 && Math.random() < prm.bike * dt * 12) {
      startBike(p)
      return
    }
    if (canVolley(p) && nearGoal && Math.random() < 0.5) {
      shoot(p, 0.7, rnd() < 0.5 ? -1 : 1, prm.err)
      return
    }
  }

  // who chases?
  const chaser = chaserFor(t)
  if (!b.owner && chaser === p) {
    const tg = predictBall(d2(p, b) / (pSpeed() * prm.speed))
    goTo(p, tg.x, tg.y, 1.05)
    return
  }
  if (oppHas) {
    const presser = presserFor(t)
    if (presser === p || p.pressT > 0) {
      const o = b.owner
      goTo(p, o.x + o.vx * 0.25 - ad * 0.4, o.y + o.vy * 0.25, 1.02)
      if (d2(p, b) < 1.4 && p.touchCD <= 0 && !(o.role === 'gk')) {
        if (Math.random() < prm.tackle * dt) {
          if (Math.random() < 0.35 && p.team === 1) {
            p.state = 'slide'
            p.st = 0
            const [dx, dy] = norm(b.x - p.x, b.y - p.y)
            p.vx = dx * 10.5
            p.vy = dy * 10.5
          } else pokeTackle(p, 1)
        }
      }
      return
    }
  }
  // positional
  const ballU = uOf(t, b.x)
  const h = p.home
  let u,
    v = W / 2 + h.v * (t === 0 ? 1 : -1)
  if (myTeamHas) {
    u = clamp(h.u + (ballU - 20) * 0.75 + (p.role === 'def' ? -2 : 4), 6, L - 6)
    v = v + (b.y - W / 2) * 0.25
  } else if (oppHas) {
    u = clamp(h.u + (ballU - 34) * 0.55, 4, L - 14)
    v = lerp(v, b.y, p.role === 'def' ? 0.6 : 0.3)
    // goal-side marking for forwards when defending deep
    if (p.role !== 'def') {
      const mark = nearestOpp(p, true)
      if (mark && uOf(t, mark.x) < ballU + 6) {
        const gx = ownGoalX(t)
        const [nx, ny] = norm(gx - mark.x, W / 2 - mark.y)
        goTo(p, mark.x + nx * 2.2, mark.y + ny * 2.2, 0.95)
        return
      }
    }
  } else {
    u = clamp(h.u + (ballU - 28) * 0.6, 5, L - 8)
    v = lerp(v, b.y, 0.25)
  }
  // forwards make runs into the box when ball is wide & advanced
  if (myTeamHas && p.role !== 'def' && ballU > L - 24 && Math.abs(b.y - W / 2) > 8) {
    u = L - rnd(5, 8) * 0 - 6.5
    v = W / 2 + (p.role === 'fA' ? -2.5 : 2.5)
  }
  if (p.receiveT > 0) {
    p.receiveT -= dt
    if (!b.owner) {
      const tg = predictBall(0.4)
      goTo(p, tg.x, tg.y, 1)
      return
    }
  }
  goTo(p, xOf(t, u), clamp(v, 2, W - 2), 0.85)
}

function nearestOpp(p, free = false) {
  let best = null,
    bd = 1e9
  for (const q of game.players) {
    if (q.team === p.team || q.role === 'gk') continue
    const d = d2(p, q)
    if (d < bd) {
      bd = d
      best = q
    }
  }
  return best
}
function chaserFor(t) {
  const b = game.ball
  let best = null,
    bt = 1e9
  for (const p of game.players) {
    if (p.team !== t || p === game.human) continue
    if (p.role === 'gk' && !inBox(t, b)) continue
    const tt = d2(p, predictBall(0.3)) / (pSpeed() * aiParams(p).speed) + (p.role === 'gk' ? 0.4 : 0)
    if (tt < bt) {
      bt = tt
      best = p
    }
  }
  // if the human is the clear closest on team 0, AI teammates don't also chase
  if (t === 0 && game.human && d2(game.human, b) < (best ? d2(best, b) : 1e9) - 1) return null
  return best
}
function presserFor(t) {
  const b = game.ball
  let best = null,
    bd = 1e9
  for (const p of game.players) {
    if (p.team !== t || p.role === 'gk' || p === game.human) continue
    const d = d2(p, b)
    if (d < bd) {
      bd = d
      best = p
    }
  }
  if (t === 0 && game.human && d2(game.human, b) < bd) return null
  return best
}

function carrierAI(p, dt, prm) {
  const b = game.ball,
    t = p.team,
    ad = attackDir(t)
  const gx = oppGoalX(t),
    gy = W / 2
  const dG = hyp(gx - p.x, gy - p.y)
  const opp = nearestOpp(p)
  const press = opp ? d2(opp, p) : 99
  // default: dribble toward goal with evasion
  let tx = gx,
    ty = gy + (p.y - gy) * 0.3
  if (opp && press < 4) {
    const side = opp.y > p.y ? -1 : 1
    ty = p.y + side * 6
    tx = p.x + ad * 5
  }
  goTo(p, tx, clamp(ty, 2, W - 2), 0.95)
  if (p.thinkT > 0) return
  p.thinkT = prm.react * rnd(0.7, 1.3)
  const angleOk = Math.abs(p.y - gy) < 12
  if (dG < 19 && angleOk && Math.random() < (dG < 11 ? 0.85 : 0.35)) {
    const gk = game.players.find((q) => q.team !== t && q.role === 'gk')
    const aim = gk.y > W / 2 ? -1 : 1
    shoot(p, clamp(rnd(0.5, 1), 0, 1), aim * (Math.random() < 0.8 ? 1 : -1), prm.err)
    return
  }
  // cross from wide
  if (uOf(t, p.x) > L - 20 && Math.abs(p.y - gy) > 9) {
    const tgt = game.players.filter((m) => m.team === t && m !== p && m.role !== 'gk').sort((a, c) => hyp(a.x - gx, a.y - gy) - hyp(c.x - gx, c.y - gy))[0]
    if (tgt && Math.random() < 0.6) {
      passTo(p, tgt, true)
      return
    }
  }
  if (press < 3.2 && Math.random() < prm.pass) {
    const m = bestPass(p)
    if (m && openness(p, m) > 1.3) {
      passTo(p, m, openness(p, m) < 2 && Math.random() < 0.5)
      return
    }
  }
  if (press < 1.6 && Math.random() < 0.4 && p.dashCD <= 0) {
    p.dashT = 0.35
    p.dashCD = 1.5
  }
}

function keeperAI(p, dt, prm) {
  const b = game.ball,
    t = p.team,
    ad = attackDir(t),
    gx = ownGoalX(t)
  if (b.owner === p) {
    p.holdT += dt
    p.dvx = p.dvy = 0
    if (p.holdT > 0.9) {
      p.holdT = 0
      const m = bestPass(p)
      if (m) passTo(p, m, d2(p, m) > 16)
      else kickBall(p, ad * 15, rnd(-5, 5), 7)
    }
    return
  }
  // loose ball in my box & I'm closest: go get it
  const ch = chaserFor(t)
  if (!b.owner && ch === p && inBox(t, b)) {
    const tg = predictBall(0.3)
    goTo(p, tg.x, tg.y, 1.1)
    return
  }
  let ty = W / 2 + (b.y - W / 2) * 0.35,
    u = 1.0
  const toward = b.vx * -ad > 6 && !b.owner
  if (toward) {
    const tt = (gx - b.x) / b.vx
    if (tt > 0 && tt < 1.4) {
      ty = b.y + b.vy * tt
      p.dashT = Math.max(p.dashT, 0.1)
    }
  } else if (uOf(t, b.x) < 16) u = 1.0 + clamp((16 - uOf(t, b.x)) * 0.12, 0, 1.6)
  ty = clamp(ty, W / 2 - GHW + 0.3, W / 2 + GHW - 0.3)
  const prmReach = prm.reach
  const dx = xOf(t, u) - p.x,
    dy = ty - p.y,
    d = hyp(dx, dy),
    max = P_SPEED * (toward ? 0.9 + prmReach * 0.35 : 0.8)
  const s = d < 0.08 ? 0 : Math.min(max, d * 6)
  p.dvx = d ? (dx / d) * s : 0
  p.dvy = d ? (dy / d) * s : 0
}

function movePlayer(p, dt) {
  p.touchCD = Math.max(0, p.touchCD - dt)
  p.dashCD = Math.max(0, p.dashCD - dt)
  p.dashT = Math.max(0, p.dashT - dt)
  p.pressT = Math.max(0, p.pressT - dt)
  if (p.stun > 0) {
    p.stun -= dt
    p.vx *= Math.pow(0.05, dt)
    p.vy *= Math.pow(0.05, dt)
  } else if (p.state === 'run') {
    const k = 1 - Math.pow(0.0005, dt)
    p.vx = lerp(p.vx, p.dvx, k)
    p.vy = lerp(p.vy, p.dvy, k)
  } else if (p.state === 'slide') {
    p.st += dt
    p.vx *= Math.pow(0.25, dt)
    p.vy *= Math.pow(0.25, dt)
    // slide tackle contact
    const b = game.ball,
      o = b.owner
    if (p.st < 0.35 && d2(p, b) < 1.25) {
      if (o && o.team !== p.team && !(o.role === 'gk')) {
        b.owner = null
        b.vx = p.vx * 1.1 + rnd(-2, 2)
        b.vy = p.vy * 1.1 + rnd(-2, 2)
        b.vz = 1.5
        o.stun = 0.7
        o.touchCD = 0.6
        b.last = p
        Bus.emit('tackle', { player: p, victim: o, kind: 'slide', won: true, x: b.x, y: b.y })
        hitStop(0.06)
        particles(b.x, b.y, 0, 10, '#b7d98b', 3, 0.5, 2.5)
      } else if (!o && b.z < 0.8 && p.touchCD <= 0) {
        b.vx = p.vx * 1.2
        b.vy = p.vy * 1.2
        b.vz = 1
        b.last = p
        p.touchCD = 0.3
        Bus.emit('kick', { player: p, kind: 'slide', power: 0.4, x: b.x, y: b.y, z: b.z })
      }
    }
    if (p.st > 0.6) {
      p.state = 'run'
      p.stun = 0.25
    }
  } else if (p.state === 'bike') {
    p.st += dt
    const b = game.ball
    p.vx *= Math.pow(0.1, dt)
    p.vy *= Math.pow(0.1, dt)
    if (!p.kicked) {
      // pull the ball onto the foot (arcade assist)
      const fx = p.x - p.bikeDir * 0.2,
        fy = p.y,
        fz = 2.1
      b.x = lerp(b.x, fx, 0.25)
      b.y = lerp(b.y, fy, 0.25)
      b.z = lerp(b.z, fz, 0.25)
      b.vx *= 0.6
      b.vy *= 0.6
      b.vz *= 0.4
      if (p.st > 0.2) {
        p.kicked = true
        hitStop(0.07)
        const prm = p === game.human ? { err: 0.12 } : aiParams(p)
        const aim =
          p === game.human ?
            game.input.my !== 0 ? Math.sign(game.input.my)
            : rnd() < 0.5 ? -1
            : 1
          : rnd() < 0.5 ? -1
          : 1
        b.z = Math.max(b.z, 1.6)
        shoot(p, 1, aim, prm.err, -0.2)
        b.vx *= 1.12
        b.vy *= 1.12
        b.bike = true
        game.slowT = TUNE.slowMoSec
        Bus.emit('shake', { amount: 0.6 })
        Bus.emit('bicycleKick', { player: p, phase: 'contact', x: b.x, y: b.y, z: b.z })
        showBanner('BICYCLE KICK!', 1.5, '#5ff0dd')
        particles(b.x, b.y, b.z, 22, '#7ff7ea', 6, 0.7, 4)
        particles(b.x, b.y, b.z, 10, '#fff3a0', 5, 0.6, 4)
      }
    }
    if (p.st > 0.95) {
      p.state = 'run'
      p.stun = 0.35
      p.z = 0
    }
  }
  p.x += p.vx * dt
  p.y += p.vy * dt
  p.x = clamp(p.x, -1.5, L + 1.5)
  p.y = clamp(p.y, -0.8, W + 0.8)
  const sp = hyp(p.vx, p.vy)
  if (sp > 0.5) {
    p.mdx = p.vx / sp
    p.mdy = p.vy / sp
    if (Math.abs(p.vx) > 0.4 && p.state === 'run') p.face = Math.sign(p.vx)
  }
  p.phase += dt * sp * 1.55
  if (p.state === 'bike') {
    const k = p.st / 0.95
    p.z = Math.sin(Math.min(1, k) * Math.PI) * 1.0
  } else if (p.role === 'gk' && p.dashT > 0 && sp > 6) {
    p.z = 0.25
  } else p.z = 0
}

function separate() {
  const ps = game.players
  for (let i = 0; i < ps.length; i++)
    for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i],
        c = ps[j]
      const dx = c.x - a.x,
        dy = c.y - a.y,
        d = hyp(dx, dy)
      if (d < 0.75 && d > 0) {
        const push = (0.75 - d) / 2,
          nx = dx / d,
          ny = dy / d
        a.x -= nx * push
        a.y -= ny * push
        c.x += nx * push
        c.y += ny * push
      }
    }
}

function ballPhysics(dt) {
  const b = game.ball
  if (b.owner) {
    const o = b.owner
    const off = 0.55 + Math.min(0.35, hyp(o.vx, o.vy) * 0.03)
    const tx = o.x + o.mdx * off,
      ty = o.y + o.mdy * off
    b.vx = ((tx - b.x) / Math.max(dt, 1e-3)) * 0.5
    b.vy = ((ty - b.y) / Math.max(dt, 1e-3)) * 0.5
    b.x = lerp(b.x, tx, 0.45)
    b.y = lerp(b.y, ty, 0.45)
    b.z = 0
    b.vz = 0
    b.rot += hyp(o.vx, o.vy) * dt * 2.5 * o.face
    return
  }
  b.vz -= GRAV * dt
  b.x += b.vx * dt
  b.y += b.vy * dt
  b.z += b.vz * dt
  if (b.z < 0) {
    b.z = 0
    if (b.vz < -2.5) {
      if (!b.owner) Bus.emit('bounce', { v: -b.vz, x: b.x, y: b.y })
      b.vz = -b.vz * 0.5
      b.vx *= 0.88
      b.vy *= 0.88
    } else b.vz = 0
  }
  const drag = b.z <= 0.01 ? Math.pow(0.42, dt) : Math.pow(0.92, dt)
  b.vx *= drag
  b.vy *= drag
  b.rot += hyp(b.vx, b.vy) * dt * 2.2 * (b.vx >= 0 ? 1 : -1)
  // sidelines: bounce off boards
  if (b.y < 0) {
    b.y = 0
    b.vy = Math.abs(b.vy) * 0.55
  }
  if (b.y > W) {
    b.y = W
    b.vy = -Math.abs(b.vy) * 0.55
  }
  // goal lines
  for (const side of [0, 1]) {
    const gx = side === 0 ? 0 : L,
      out = side === 0 ? b.x < 0 : b.x > L
    if (!out) continue
    const inMouth = Math.abs(b.y - W / 2) < GHW - 0.12 && b.z < GH - 0.1
    if (b.inNet) {
      // keep inside the net
      const back = side === 0 ? -1.6 : L + 1.6
      if (side === 0 ? b.x < back : b.x > back) {
        b.x = back
        b.vx *= -0.2
      }
      if (Math.abs(b.y - W / 2) > GHW - 0.15) {
        b.y = W / 2 + Math.sign(b.y - W / 2) * (GHW - 0.15)
        b.vy *= -0.2
      }
      if (b.z > GH - 0.15) {
        b.z = GH - 0.15
        b.vz = -Math.abs(b.vz) * 0.2
      }
      continue
    }
    if (inMouth && game.state === 'play') {
      b.inNet = true
      goal(side === 0 ? 1 : 0)
    } else if (!inMouth) {
      // post / bar clang if close
      const nearPost = Math.abs(Math.abs(b.y - W / 2) - GHW) < 0.35 && b.z < GH + 0.2
      const nearBar = Math.abs(b.y - W / 2) < GHW && Math.abs(b.z - GH) < 0.3
      if (nearPost || nearBar) {
        Bus.emit('woodwork', { bar: nearBar, x: b.x, y: b.y, z: b.z })
        showBanner(nearBar ? 'OFF THE BAR!' : 'OFF THE POST!', 1.1, '#fff')
      }
      if (b.shot && game.state === 'play') {
        Bus.emit('miss', { shooter: b.last, woodwork: nearPost || nearBar, bike: !!b.bike })
        b.shot = false
      }
      b.x = side === 0 ? 0 : L
      b.vx = -b.vx * 0.5
      b.vy *= 0.8
    }
  }
  if (hyp(b.vx, b.vy) < 6) b.bike = false
}

function possession(dt) {
  const b = game.ball
  if (b.owner) return
  let best = null,
    bd = 1e9
  for (const p of game.players) {
    if (p.touchCD > 0 || p.stun > 0 || p.state !== 'run') continue
    const d = d2(p, b)
    const isGK = p.role === 'gk' && inBox(p.team, p)
    const reach = isGK ? 0.95 + aiParams(p).reach * 0.35 + (p.dashT > 0 ? 0.6 : 0) : 0.85
    const zMax = isGK ? 2.7 : 1.0
    if (d < reach && b.z < zMax && d < bd) {
      bd = d
      best = p
    }
  }
  if (!best) return
  const sp = hyp(b.vx, b.vy)
  if (best.role === 'gk' && b.shot && b.last && b.last.team !== best.team) {
    if (b.gkTried === b.kick) return
    b.gkTried = b.kick
    const prm = aiParams(best)
    const pCatch = clamp(0.35 + prm.reach * 0.38 - (sp - 16) * 0.03 - (b.bike ? 0.18 : 0), 0.08, 0.95)
    const r = Math.random()
    if (r < pCatch) {
      take(best)
      Bus.emit('save', { keeper: best, kind: 'catch' })
      showBanner('SAVED!', 1.1, '#fff')
      return
    }
    if (r < pCatch + (1 - pCatch) * 0.55) {
      // parry
      b.vx = -b.vx * 0.3 + rnd(-2, 2)
      b.vy = rnd(-7, 7)
      b.vz = rnd(3, 6)
      b.last = best
      b.shot = false
      best.touchCD = 0.4
      Bus.emit('save', { keeper: best, kind: 'parry' })
      showBanner('PARRIED!', 1, '#fff')
      particles(b.x, b.y, b.z, 8, '#fff', 3, 0.4, 2)
      return
    }
    return // beaten
  }
  // fast balls can be hard to trap for outfield players
  if (best.role !== 'gk' && sp > 23 && Math.random() < 0.5) {
    best.touchCD = 0.2
    b.vx *= 0.6
    b.vy *= 0.6
    b.vz = 1.5
    b.last = best
    return
  }
  take(best)
}
function take(p) {
  const b = game.ball
  Bus.emit('trap', { player: p, speed: hyp(b.vx, b.vy) + Math.abs(b.vz), steal: !!b.last && b.last.team !== p.team })
  b.owner = p
  b.last = p
  b.shot = false
  b.bike = false
  p.holdT = 0
  p.receiveT = 0
  if (p.team === 0 && p.role !== 'gk') game.human = p
}

function goal(team) {
  game.score[team]++
  Bus.emit('score', { score: game.score })
  game.state = 'goal'
  game.freezeT = (game.mode === 'practice' ? 1.6 : 2.6) + Math.max(0, TUNE.replaySec)
  game.slowT = TUNE.goalSlowMo // the ball hangs in the net for a beat
  game.kickoffTeam =
    game.mode === 'practice' ? 0
    : team === 0 ? 1
    : 0
  game.charge = -1
  const b = game.ball
  b.owner = null
  b.shot = false
  const scorer = b.last
  Bus.emit('goal', { team, scorer, bike: !!b.bike, golden: game.golden, ownGoal: !!scorer && scorer.team !== team, score: game.score, side: b.x < L / 2 ? 0 : 1, x: b.x, y: b.y, z: b.z })
  showBanner(
    game.golden && team === 0 ? 'GOLDEN GOAL!'
    : team === 0 ? 'GOAL!'
    : 'THEY SCORE!',
    2.3,
    team === 0 ? '#ffd23f' : '#ff8a5c',
    scorer && scorer.team === team ?
      b.bike ?
        'what a bicycle kick'
      : ''
    : 'own goal'
  )
}
function celebrate(p, dt) {
  if (p.team === game.ball.last?.team && p.role !== 'gk' && game.score) {
    p.st += dt
  }
  p.vx *= Math.pow(0.1, dt)
  p.vy *= Math.pow(0.1, dt)
  p.x += p.vx * dt
  p.y += p.vy * dt
  if (p.state === 'bike') {
    p.st += dt
    const k = p.st / 0.95
    p.z = Math.sin(Math.min(1, k) * Math.PI)
    if (p.st > 0.95) {
      p.state = 'run'
      p.z = 0
    }
  }
}
function timeUp() {
  if (game.mode === 'quick' && !game.golden && game.score[0] === game.score[1]) {
    game.golden = true
    game.time = 30
    game.overT = 0
    Bus.emit('whistle', { long: false })
    game.kickoffTeam = Math.random() < 0.5 ? 0 : 1
    resetKickoff()
    game.freezeT = 2
    showBanner('GOLDEN GOAL', 2, '#ffd23f', 'next goal wins')
    Bus.emit('goldenGoal', {})
    return
  }
  endMatch()
}
function drill(n) {
  if (game.mode !== 'practice' || !(game.state === 'play' || game.state === 'kickoff')) return
  if (n === 0) {
    resetKickoff()
    return
  }
  const b = game.ball,
    mates = game.players.filter((p) => p.team === 0),
    by = (r) => mates.find((p) => p.role === r)
  for (const p of game.players) {
    p.vx = p.vy = p.dvx = p.dvy = 0
    p.state = 'run'
    p.stun = 0
    p.z = 0
    p.touchCD = 0
    p.receiveT = 0
  }
  const gk = game.players.find((p) => p.team === 1)
  gk.x = L - 1.4
  gk.y = W / 2
  Object.assign(b, { z: 0, vx: 0, vy: 0, vz: 0, shot: false, inNet: false, bike: false, owner: null })
  const def = by('def'),
    fa = by('fA'),
    fb = by('fB')
  def.x = L / 2
  def.y = W / 2
  if (n === 1) {
    fb.x = L - 13
    fb.y = W - 4
    fb.mdx = 1
    fb.mdy = -0.3
    fa.x = L - 9
    fa.y = W / 2 - 1.5
    fa.mdx = 1
    fa.mdy = 0
    b.x = fb.x + 0.6
    b.y = fb.y
    take(fb)
    game.human = fb
    game.switchLock = 0.3
    showBanner('CROSS IT', 1.3, '#fff', 'A to lob, then D as it drops')
  } else {
    fa.x = L - 9
    fa.y = W / 2
    fa.mdx = -1
    fa.mdy = 0
    fa.face = -1
    fb.x = L - 18
    fb.y = W - 6
    Object.assign(b, { x: fa.x + 0.4, y: fa.y + 0.2, z: 2.4, vz: 2.2 })
    b.last = fb
    game.human = fa
    game.switchLock = 2
    showBanner('BICYCLE!', 1.1, '#5ff0dd', 'press D as it drops')
  }
  game.state = 'play'
  game.freezeT = 0
  game.charge = -1
  Bus.emit('cameraCut', { x: L - 14 })
  Bus.emit('reset', { reason: 'drill', drill: n })
}
function endMatch() {
  game.state = 'end'
  Bus.emit('whistle', { long: true })
  Bus.emit('matchEnd', { score: game.score.slice(), golden: game.golden, diff: game.diff, size: game.size, mode: game.mode })
}

// ================= snapshot =================
// One flat object per frame for HUDs and Rive view models: no references into the simulation.
function snapshot() {
  const b = game.ball,
    h = game.human
  return {
    state: game.state,
    mode: game.mode,
    score: [game.score[0], game.score[1]],
    time: game.time,
    golden: game.golden,
    aimX: game.input.mx,
    aimY: game.input.my,
    power: Math.max(0, game.charge),
    isCharging: game.charge >= 0,
    hasBall: !!h && !!b && b.owner === h,
    teamHasBall: !!b && !!b.owner && b.owner.team === 0 ? 1 : !!b && !!b.owner ? -1 : 0,
    canBicycle: !!h && !!b && game.state === 'play' && canBike(h),
    ballHeight: b ? b.z : 0,
    slowMo: game.ts < 0.95,
    sunMode: TUNE.sunMode,
    cameraSide: TUNE.cameraSide,
  }
}
