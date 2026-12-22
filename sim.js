// Park 4v4: the whole match (rules, ball, players, AI). No graphics and no browser APIs, so it runs
// the same in a page, in React Native or in Node tests. Metres and seconds. x = length, z = width.
// Team 0 attacks +x, team 1 attacks -x.
export const PITCH = { L: 13, W: 8, goalW: 1.95, goalH: 1.8, depth: 1.05, wallX: 13.25, wallZ: 8.35, R: 0.105 }
const { L, W, goalW, goalH, wallX, wallZ, R } = PITCH
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  hyp = Math.hypot,
  lerp = (a, b, t) => a + (b - a) * t
const dist = (a, b) => hyp(a.x - b.x, a.z - b.z)
const DRAG = 0.85,
  G = 12 // rolling slow-down, gravity (a little heavy, for snappy lobs)
const RUN = 4.1,
  SPRINT = 5.7
export const LEVELS = {
  // how good an AI side is
  easy: { think: 0.46, err: 1.05, speed: 0.92, steal: 1.0, slide: 0.25, save: 0.82, react: 0.24, shoot: 0.9 },
  normal: { think: 0.32, err: 0.8, speed: 0.97, steal: 1.5, slide: 0.55, save: 0.86, react: 0.18, shoot: 1 },
  hard: { think: 0.2, err: 0.45, speed: 1.02, steal: 2.4, slide: 0.9, save: 0.9, react: 0.15, shoot: 1.15 },
}
const ROLES = [
  // home spot when the ball is in the middle, seen by a team attacking +x
  { role: 'striker', x: 2.6, z: 1.6 },
  { role: 'winger', x: -0.8, z: -3.6 },
  { role: 'defender', x: -5.6, z: 0.6 },
  { role: 'keeper', x: -12.4, z: 0 },
]

export class Match {
  /** opts: minutes, level of team 0 and 1, human (false = AI plays both sides), seed */
  constructor(o = {}) {
    this.o = { minutes: 3, level: ['normal', 'normal'], human: true, seed: (Math.random() * 1e9) | 0, ...o }
    this.s = this.o.seed || 1
    this.score = [0, 0]
    this.clock = this.o.minutes * 60
    this.golden = false
    this.events = []
    this.stats = [0, 1].map(() => ({ shots: 0, saves: 0, passes: 0, done: 0, poss: 0, tackles: 0 }))
    this.players = []
    for (const team of [0, 1])
      ROLES.forEach((r, i) =>
        this.players.push({ id: this.players.length, team, i, role: r.role, gk: i === 3, x: 0, z: 0, vx: 0, vz: 0, face: 0, act: null, cool: 0, stam: 1, think: this.rnd() * 0.3, want: { x: 0, z: 0 }, spot: null, spotT: 0, charge: 0 })
      )
    this.ball = { x: 0, y: R, z: 0, vx: 0, vy: 0, vz: 0, curl: 0, owner: null, last: null, to: null, free: 0, shot: null }
    this.ctrl = this.o.human ? this.players[0] : null
    this.time = 0
    this.kickoff(this.rnd() < 0.5 ? 0 : 1)
  }
  rnd() {
    this.s = (this.s + 0x6d2b79f5) | 0
    let t = Math.imul(this.s ^ (this.s >>> 15), 1 | this.s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  gauss() {
    return (this.rnd() + this.rnd() + this.rnd() - 1.5) * 1.15
  }
  emit(type, d = {}) {
    this.events.push({ type, ...d })
  }
  dir(t) {
    return t === 0 ? 1 : -1
  }
  mates(p) {
    return this.players.filter((q) => q.team === p.team && q !== p)
  }
  foes(t) {
    return this.players.filter((q) => q.team !== t)
  }
  lvl(p) {
    return LEVELS[this.o.level[p.team]]
  }
  kickoff(team) {
    this.phase = 'kickoff'
    this.phaseT = 1.5
    this.kick = team
    for (const p of this.players) {
      const r = ROLES[p.i],
        d = this.dir(p.team)
      Object.assign(p, { x: d * Math.min(r.x, -0.6) - (p.team !== team && p.i === 0 ? d * 2.2 : 0), z: d * r.z, vx: 0, vz: 0, face: d > 0 ? 0 : Math.PI, act: null, cool: 0, charge: 0, buf: null, hold: 0, stam: 1, spot: null })
    }
    const k = this.players[team * 4]
    k.x = -this.dir(team) * 0.42
    k.z = 0
    Object.assign(this.ball, { x: 0, y: R, z: 0, vx: 0, vy: 0, vz: 0, curl: 0, owner: k, last: k, to: null, shot: null })
    if (this.o.human) this.ctrl = this.players[team === 0 ? 0 : 0]
    this.emit('ready', { team })
  }
  // ------------------------------------------------ main step
  /** input: mx,mz (-1..1 on the pitch), sprint, shoot (held); pass, lob, shootUp: true on the press/release tick */
  step(dt, input = {}) {
    this.time += dt
    for (const p of this.players) {
      p.px = p.x
      p.pz = p.z
    }
    const b = this.ball
    b.px = b.x
    b.py = b.y
    b.pz = b.z
    if (this.phase === 'kickoff') {
      this.phaseT -= dt
      for (const p of this.players) p.cool = 0
      if (this.phaseT <= 0) {
        this.phase = 'play'
        this.kickT = 1.2
        this.emit('whistle')
      }
      return
    }
    if (this.phase === 'goal') {
      this.phaseT -= dt
      this.celebrate(dt)
      this.moveBall(dt)
      if (this.phaseT <= 0) {
        if (this.golden || this.clock <= 0) this.end()
        else this.kickoff(1 - this.goalBy.team)
      }
      return
    }
    if (this.phase === 'over') {
      this.celebrate(dt)
      this.moveBall(dt)
      return
    }
    this.kickT = Math.max(0, this.kickT - dt)
    if (!this.golden) {
      this.clock -= dt
      if (this.clock <= 0) {
        this.clock = 0
        if (this.score[0] !== this.score[1]) return this.end()
        this.golden = true
        this.goldT = 0
        this.emit('golden')
      }
    } else {
      this.goldT += dt
      if (this.goldT > 75) return this.end()
    }
    if (b.owner) this.stats[b.owner.team].poss += dt
    this.plan()
    if (this.ctrl) this.human(dt, input)
    for (const p of this.players) {
      p.cool = Math.max(0, p.cool - dt)
      if (p !== this.ctrl) p.gk ? this.keeper(p, dt) : this.ai(p, dt)
    }
    for (const p of this.players) this.move(p, dt)
    this.collide()
    this.carry(dt)
    this.moveBall(dt)
    if (this.phase === 'play') this.contacts(dt)
  }
  end() {
    this.phase = 'over'
    this.winner =
      this.score[0] === this.score[1] ? -1
      : this.score[0] > this.score[1] ? 0
      : 1
    this.phaseT = 0
    for (const p of this.players) p.act = null
    this.emit('over')
  }
  celebrate(dt) {
    const g = this.goalBy
    for (const p of this.players) {
      if (p.act && p.act.t < p.act.dur) this.actStep(p, dt)
      else p.act = null
      const win = this.phase === 'over' ? p.team === this.winner : p.team === g.team
      p.mood = win ? 'cheer' : 'sad'
      if (this.phase === 'goal' && win && p !== g && !p.gk && dist(p, g) > 1.7) {
        const d = dist(p, g)
        p.vx = lerp(p.vx, ((g.x - p.x) / d) * 4.2, 0.1)
        p.vz = lerp(p.vz, ((g.z - p.z) / d) * 4.2, 0.1)
        p.mood = null
      } else {
        p.vx *= 0.88
        p.vz *= 0.88
      }
      p.x += p.vx * dt
      p.z += p.vz * dt
      if (hyp(p.vx, p.vz) > 0.6) p.face = Math.atan2(p.vz, p.vx)
    }
  }
  // ------------------------------------------------ moving
  move(p, dt) {
    const a = p.act
    let mx = p.want.x,
      mz = p.want.z,
      l = hyp(mx, mz)
    if (l > 1) {
      mx /= l
      mz /= l
      l = 1
    }
    let top = (p.sprint && p.stam > 0.02 ? SPRINT : RUN) * (this.ctrl === p ? 1 : this.lvl(p).speed)
    if (this.ball.owner === p) top *= 0.91
    if (p.charge > 0) top *= 0.72
    if (p.gk && !p.sprint) top *= 0.95
    p.stam = clamp(p.stam + (p.sprint && l > 0.3 ? -0.2 : 0.14) * dt, 0, 1)
    if (p.stam <= 0.02) p.sprint = false
    if (a) {
      this.actStep(p, dt)
      if (p.act) {
        if (a.lock) {
          p.vx *= 1 - a.brake * dt
          p.vz *= 1 - a.brake * dt
        } else {
          p.vx = lerp(p.vx, mx * top * 0.55, 6 * dt)
          p.vz = lerp(p.vz, mz * top * 0.55, 6 * dt)
        }
      }
    }
    if (!p.act) {
      const k = 1 - Math.exp(-(l > 0.05 ? 7.5 : 10) * dt)
      p.vx += (mx * top - p.vx) * k
      p.vz += (mz * top - p.vz) * k
    }
    p.x += p.vx * dt
    p.z += p.vz * dt
    p.x = clamp(p.x, -L - 0.05, L + 0.05)
    p.z = clamp(p.z, -W - 0.15, W + 0.15)
    let f =
      p.look != null ? p.look
      : l > 0.08 ? Math.atan2(mz, mx)
      : p.face
    if (p.act && p.act.face != null) f = p.act.face
    let d = f - p.face
    d = Math.atan2(Math.sin(d), Math.cos(d))
    p.face += d * Math.min(1, (p.act ? 20 : 12) * dt)
  }
  actStep(p, dt) {
    const a = p.act
    a.t += dt
    if (a.hit != null && !a.done && a.t >= a.hit) {
      a.done = true
      a.fn && a.fn()
    }
    if (a.t >= a.dur && p.act === a) p.act = null
  }
  collide() {
    const P = this.players
    for (let i = 0; i < P.length; i++)
      for (let j = i + 1; j < P.length; j++) {
        const a = P[i],
          b = P[j]
        if (a.act?.type === 'slide' || b.act?.type === 'slide' || a.act?.type === 'dive' || b.act?.type === 'dive') continue
        const d = dist(a, b)
        if (d < 0.56 && d > 1e-4) {
          const k = (0.56 - d) / d / 2,
            x = (a.x - b.x) * k,
            z = (a.z - b.z) * k
          a.x += x
          a.z += z
          b.x -= x
          b.z -= z
        }
      }
  }
  carry(dt) {
    const b = this.ball,
      o = b.owner
    if (!o) return
    b.free = 0
    const c = Math.cos(o.face),
      s = Math.sin(o.face)
    if (o.hold) {
      b.x = o.x + c * 0.3
      b.z = o.z + s * 0.3
      b.y = 1.0
      b.vx = b.vy = b.vz = 0
      return
    }
    const v = hyp(o.vx, o.vz),
      reach = 0.4 + 0.045 * v * (1 + 0.5 * Math.sin(this.time * 9.7))
    const k = 1 - Math.exp(-16 * dt),
      x = b.x,
      z = b.z
    b.x += (o.x + c * reach - b.x) * k
    b.z += (o.z + s * reach - b.z) * k
    b.y = Math.max(R, b.y - 4 * dt)
    b.vx = (b.x - x) / dt
    b.vz = (b.z - z) / dt
    b.vy = 0
    b.x = clamp(b.x, -L + 0.05, L - 0.05)
    b.z = clamp(b.z, -wallZ + R, wallZ - R)
  }
  moveBall(dt) {
    const b = this.ball
    if (b.owner) return
    b.free += dt
    const sp = hyp(b.vx, b.vz)
    if (b.curl) {
      const k = b.curl * dt
      const vx = b.vx
      b.vx += -b.vz * k
      b.vz += vx * k
      b.curl *= Math.exp(-1.4 * dt)
    }
    if (b.y <= R + 0.005 && Math.abs(b.vy) < 0.7) {
      b.y = R
      b.vy = 0
      const k = Math.exp(-DRAG * dt),
        n = Math.max(0, sp * k - 0.35 * dt)
      if (sp > 0) {
        b.vx *= n / sp
        b.vz *= n / sp
      }
    } else {
      b.vy -= G * dt
      b.vx *= 1 - 0.12 * dt
      b.vz *= 1 - 0.12 * dt
    }
    const ox = b.x
    b.x += b.vx * dt
    b.y += b.vy * dt
    b.z += b.vz * dt
    if (b.y < R) {
      b.y = R
      if (b.vy < -1.6) this.emit('bounce', { v: -b.vy })
      b.vy = b.vy < -0.9 ? -b.vy * 0.56 : 0
      b.vx *= 0.93
      b.vz *= 0.93
    }
    const s = Math.sign(b.x),
      ax = Math.abs(b.x),
      inMouth = Math.abs(b.z) < goalW && b.y < goalH
    if (this.netted) {
      const e = L + PITCH.depth - 0.12
      if (ax > e) {
        b.x = s * e
        this.emit('net', { x: b.x, y: b.y, z: b.z, v: sp })
        b.vx *= -0.12
        b.vz *= 0.3
      }
      if (Math.abs(b.z) > goalW - R) {
        b.z = Math.sign(b.z) * (goalW - R)
        b.vz *= -0.2
      }
      if (b.y > goalH - 0.2) {
        b.y = goalH - 0.2
        b.vy = Math.min(0, b.vy)
      }
      if (ax < L + 0.2) {
        b.x = s * (L + 0.2)
        b.vx = 0
      }
      return
    }
    // posts and bar
    if (ax > L - 0.25 && Math.abs(ox) < L + 0.1) {
      for (const pz of [-goalW, goalW]) {
        const dx = b.x - s * L,
          dz = b.z - pz,
          d = hyp(dx, dz)
        if (d < R + 0.06 && b.y < goalH + 0.06 && d > 1e-4) {
          const nx = dx / d,
            nz = dz / d,
            vn = b.vx * nx + b.vz * nz
          if (vn < 0) {
            b.vx -= 1.7 * vn * nx
            b.vz -= 1.7 * vn * nz
            b.x = s * L + nx * (R + 0.065)
            b.z = pz + nz * (R + 0.065)
            this.emit('post', { v: -vn })
            b.shot = null
          }
        }
      }
      if (Math.abs(b.z) < goalW) {
        const dx = b.x - s * L,
          dy = b.y - goalH,
          d = hyp(dx, dy)
        if (d < R + 0.06 && d > 1e-4) {
          const nx = dx / d,
            ny = dy / d,
            vn = b.vx * nx + b.vy * ny
          if (vn < 0) {
            b.vx -= 1.7 * vn * nx
            b.vy -= 1.7 * vn * ny
            b.x = s * L + nx * (R + 0.065)
            b.y = goalH + ny * (R + 0.065)
            this.emit('post', { v: -vn })
            b.shot = null
          }
        }
      }
    }
    if (this.phase === 'play' && ax > L + R && inMouth && Math.abs(ox) <= L + R + 1) return this.goal(s)
    if (ax > wallX - R && !(inMouth && ax < L + R + 0.3)) {
      b.x = s * (wallX - R)
      if (b.vx * s > 0) {
        if (sp > 3) this.emit('wall', { v: sp })
        b.vx *= -0.5
        b.vz *= 0.8
        b.shot = null
      }
    }
    if (Math.abs(b.z) > wallZ - R) {
      const q = Math.sign(b.z)
      b.z = q * (wallZ - R)
      if (b.vz * q > 0) {
        if (sp > 3) this.emit('wall', { v: sp })
        b.vz *= -0.58
        b.vx *= 0.85
        b.shot = null
      }
    }
  }
  goal(s) {
    const team = s > 0 ? 0 : 1,
      l = this.ball.last,
      own = !l || l.team !== team
    this.score[team]++
    this.netted = true
    const by = own ? this.players[team * 4] : l
    this.goalBy = by
    this.phase = 'goal'
    this.phaseT = 4.2
    for (const p of this.players) {
      p.charge = 0
      p.hold = 0
      p.buf = null
    }
    this.emit('goal', { team, by: by.id, own, how: this.ball.shot?.how || '' })
    this.ball.shot = null
  }
  // ------------------------------------------------ ball contacts
  take(p, how) {
    const b = this.ball,
      from = b.last
    if (from && from !== p && from.team === p.team && b.passed) this.stats[p.team].done++
    b.passed = false
    b.owner = p
    b.last = p
    b.to = null
    b.shot = null
    b.curl = 0
    b.vy = 0
    p.got = this.time
    p.think = this.lvl(p).think * (0.5 + this.rnd() * 0.7)
    this.emit('touch', { p: p.id, how })
    if (this.ctrl && p.team === 0) {
      if (this.ctrl !== p) {
        this.ctrl.charge = 0
        this.ctrl.sprint = false
        if (this.ctrl.buf) {
          p.buf = this.ctrl.buf
          this.ctrl.buf = null
        }
      }
      this.ctrl = p
      if (p.buf && p.buf.until > this.time && !p.gk) {
        const q = p.buf
        p.buf = null
        q.type === 'shoot' ? this.shoot(p, q.power, q.mx, q.mz) : this.pass(p, q.mx, q.mz, q.type === 'lob')
      }
    }
  }
  contacts(dt) {
    const b = this.ball,
      sp = hyp(b.vx, b.vz, b.vy)
    // slides reach for the ball
    for (const p of this.players)
      if (p.act?.type === 'slide' && p.act.t > 0.08 && p.act.t < 0.55 && !p.act.won) {
        const fx = p.x + Math.cos(p.face) * 0.55,
          fz = p.z + Math.sin(p.face) * 0.55,
          o = b.owner
        if (o && (o.team === p.team || o.hold || this.kickT > 0)) continue
        if (hyp(b.x - fx, b.z - fz) < 0.62 && b.y < 0.6) {
          p.act.won = true
          b.owner = null
          b.last = p
          b.shot = null
          b.to = null
          b.passed = false
          const a = p.face + this.gauss() * 0.5
          b.vx = Math.cos(a) * 3.6 + p.vx * 0.25
          b.vz = Math.sin(a) * 3.6 + p.vz * 0.25
          b.vy = 1.2
          b.free = 0
          if (o) {
            o.cool = 0.75
            o.charge = 0
            o.act = { type: 'stumble', t: 0, dur: 0.8, lock: true, brake: 3 }
            this.stats[p.team].tackles++
          }
          this.emit('tackle', { x: b.x, z: b.z })
          return
        }
      }
    const o = b.owner
    if (o) {
      // standing steals
      if (o.hold || this.kickT > 0 || (o.act && o.act.t > 0.05)) return
      for (const p of this.players)
        if (p.team !== o.team && !p.act && p.cool <= 0 && hyp(b.x - p.x, b.z - p.z) < (p.gk ? 0.75 : 0.52) && this.time - o.got > 0.25) {
          const rate = (p === this.ctrl ? 3.4 : this.lvl(p).steal * (p.gk ? 3 : 1)) * (o.sprint ? 1.5 : 1)
          if (this.rnd() < rate * dt) {
            o.cool = 0.55
            o.charge = 0
            this.stats[p.team].tackles++
            b.passed = false
            if (p.gk) this.grab(p)
            else this.take(p, 'steal')
            this.emit('tackle', { x: b.x, z: b.z })
            return
          }
        }
      return
    }
    let best = null,
      bd = 9
    for (const p of this.players) {
      if (p.cool > 0 || (p.act && p.act.type !== 'dive')) continue
      const d = hyp(b.x - p.x, b.z - p.z)
      if (p.gk && Math.abs(p.x) > L - 4.2 && Math.abs(p.z) < 4) {
        if (this.save(p, sp, dt)) return
        continue
      }
      const fast = sp > 12.5 && b.last && b.last.team !== p.team // a hard shot is blocked, not trapped
      if (d < (fast ? 0.36 : 0.56) && b.y < 1.3 && b.free > 0.05 && d < bd) {
        best = p
        bd = d
      }
    }
    if (!best) return
    if (sp > 12.5 && best.team !== b.last?.team) {
      const n = Math.atan2(b.z - best.z, b.x - best.x) + this.gauss() * 0.4
      b.vx = Math.cos(n) * sp * 0.32
      b.vz = Math.sin(n) * sp * 0.32
      b.vy = 2 + this.rnd() * 2
      b.last = best
      best.cool = 0.3
      b.shot = null
      b.to = null
      b.passed = false
      this.emit('block', { v: sp })
      return
    }
    if (b.y > 0.5 && sp > 3) this.emit('chest')
    this.take(best, 'trap')
  }
  grab(p) {
    const b = this.ball
    b.owner = p
    b.last = p
    b.shot = null
    b.to = null
    b.curl = 0
    b.passed = false
    p.hold = this.time
    p.act = null
    p.vx *= 0.3
    p.vz *= 0.3
    p.got = this.time
    if (this.ctrl && p.team === 0) {
      this.ctrl.charge = 0
      this.ctrl.sprint = false
      this.ctrl = p
    }
    this.emit('catch', { p: p.id })
  }
  save(p, sp) {
    const b = this.ball,
      dive = p.act?.type === 'dive',
      k = dive ? clamp(p.act.t / 0.22, 0, 1) : 0,
      side = dive ? p.act.side : 0,
      cx = b.x - p.x,
      cz = b.z - (p.z + side * 0.62 * k)
    if (Math.abs(cx) > 0.42 || Math.abs(cz) > (dive ? 0.42 + 0.36 * k : 0.46) || b.y > (dive ? 1.65 : 1.85) || b.free < 0.04) return false
    if (b.last && b.last.team === p.team && sp < 7) {
      this.grab(p)
      return true
    }
    if (p.missed === b.shot && b.shot) return false
    const q = this.lvl(p).save,
      st = Math.abs(cz)
    if (b.shot && this.rnd() > q + 0.06 - st * 0.12 - clamp(sp - 16, 0, 9) * 0.03) {
      p.missed = b.shot
      return false
    }
    if (b.shot || sp > 11) this.stats[p.team].saves++
    if (this.rnd() < 1.25 - sp / 21 - st * 0.35) {
      this.emit('save', { p: p.id, caught: true })
      this.grab(p)
      if (dive) p.act = { type: 'dive', side, t: 0.62, dur: 1.15, lock: true, brake: 7 }
      return true
    }
    const d = this.dir(p.team),
      v = 3.5 + this.rnd() * 3
    b.vx = d * v * (0.5 + this.rnd() * 0.6)
    b.vz = (Math.sign(b.z - p.z) || 1) * v * (0.7 + this.rnd() * 0.5)
    b.vy = 2.2 + this.rnd() * 2.4
    b.shot = null
    b.last = p
    b.to = null
    b.passed = false
    p.cool = 0.35
    this.emit('save', { p: p.id, caught: false })
    return true
  }
  // ------------------------------------------------ actions
  release(p, vx, vy, vz, curl = 0) {
    const b = this.ball
    if (p.hold) {
      b.y = 1.15
      b.x = p.x + Math.cos(p.face) * 0.45
      b.z = p.z + Math.sin(p.face) * 0.45
    }
    p.hold = 0
    b.owner = null
    b.last = p
    b.vx = vx
    b.vy = vy
    b.vz = vz
    b.curl = curl
    b.free = 0
    b.shot = null
    b.to = null
    p.cool = 0.38
  }
  shoot(p, power = 0.5, mx = 0, mz = 0) {
    if (this.ball.owner !== p || p.act) return
    if (p.hold) return this.pass(p, mx, mz, true)
    const d = this.dir(p.team),
      aim = this.aim(p, mx, mz, power),
      a0 = Math.atan2(aim.z - p.z, aim.x - p.x)
    p.charge = 0
    p.act = {
      type: 'kick',
      t: 0,
      hit: 0.15,
      dur: 0.52,
      face: a0,
      lock: true,
      brake: 4,
      fn: () => {
        if (this.ball.owner !== p) return
        this.fire(p, aim, power, p === this.ctrl || (p.team === 0 && this.o.human) ? 0.4 + Math.max(0, power - 0.8) * 2.4 : this.lvl(p).err * 0.62, '')
      },
    }
  }
  aim(p, mx, mz, power) {
    const d = this.dir(p.team),
      g = this.players[(1 - p.team) * 4 + 3]
    let z
    if (Math.abs(mz) > 0.3) z = Math.sign(mz) * (goalW - 0.42)
    else z = (g.z > p.z * 0.15 ? -1 : 1) * (goalW - 0.62) * (Math.abs(mx) > 0.3 ? 1 : 0.9)
    return { x: d * L, z, y: clamp(0.22 + power * 1.05, 0.2, 1.45) }
  }
  fire(p, aim, power, err, how) {
    const b = this.ball,
      v = 12 + power * 8,
      z = aim.z + this.gauss() * err,
      y = Math.max(0.15, aim.y + this.gauss() * err * 0.45),
      D = hyp(aim.x - b.x, z - b.z),
      t = D / v,
      side = Math.sign(z - b.z) || 1,
      curl = this.gauss() * 0.1 + (Math.abs(b.z) > 3 ? -side * 0.12 * this.dir(p.team) : 0),
      c = -curl * t * 0.5
    let a = Math.atan2(z - b.z, aim.x - b.x) + c
    this.release(p, Math.cos(a) * v, clamp((y - b.y) / Math.max(t, 0.1) + (G * t) / 2, -8, 8), Math.sin(a) * v, curl)
    if (how === 'overhead') ((b.vx *= 0.88), (b.vz *= 0.88))
    b.shot = { by: p.id, t0: this.time, how, id: this.time }
    this.stats[p.team].shots++
    this.emit('shot', { power, how, p: p.id })
  }
  pickMate(p, mx, mz) {
    // who does the player mean?
    let best = null,
      bs = 1e9
    const l = hyp(mx, mz),
      a = l > 0.2 ? Math.atan2(mz, mx) : p.face
    for (const m of this.mates(p)) {
      if (m.gk && l < 0.2) continue
      let q = Math.atan2(m.z - p.z, m.x - p.x) - a
      q = Math.abs(Math.atan2(Math.sin(q), Math.cos(q)))
      const s = q * 5.5 + dist(p, m) * 0.22 + this.block(p, m) * 1.6 + (m.gk ? 3 : 0)
      if (s < bs) {
        bs = s
        best = m
      }
    }
    return best
  }
  block(a, m) {
    // 0 = clear lane, 1 = blocked
    const dx = m.x - a.x,
      dz = m.z - a.z,
      D = hyp(dx, dz) || 1
    let w = 0
    for (const o of this.foes(a.team)) {
      const t = clamp(((o.x - a.x) * dx + (o.z - a.z) * dz) / (D * D), 0, 1)
      if (t < 0.06) continue
      const d = hyp(o.x - a.x - dx * t, o.z - a.z - dz * t),
        r = 0.55 + D * t * 0.13
      w = Math.max(w, clamp(1.35 - d / r, 0, 1))
    }
    return w
  }
  pass(p, mx = 0, mz = 0, lob = false, mate = null, err = null) {
    if (this.ball.owner !== p || p.act) return
    const m = mate || this.pickMate(p, mx, mz)
    if (!m) return
    const thr = !!p.hold
    p.charge = 0
    const e = err ?? (p.team === 0 && this.o.human ? 0.22 : this.lvl(p).err * 0.5)
    p.act = {
      type: thr ? 'throw' : 'pass',
      t: 0,
      hit: thr ? 0.26 : 0.13,
      dur: thr ? 0.6 : 0.4,
      face: Math.atan2(m.z - p.z, m.x - p.x),
      lock: thr,
      brake: 5,
      fn: () => {
        const b = this.ball
        if (b.owner !== p) return
        let x = m.x,
          z = m.z,
          t = 0.5
        for (let i = 0; i < 3; i++) {
          const D = hyp(x - b.x, z - b.z)
          t = lob ? 0.55 + D * 0.055 : (Math.log(1 + (DRAG * D) / 4.2) / DRAG) * 0.9
          x = clamp(m.x + m.vx * t * 0.8, -L + 0.7, L - 0.7)
          z = clamp(m.z + m.vz * t * 0.8, -W + 0.5, W - 0.5)
        }
        x += this.gauss() * e
        z += this.gauss() * e
        const D = hyp(x - b.x, z - b.z) || 1,
          ux = (x - b.x) / D,
          uz = (z - b.z) / D
        if (lob) {
          const v = D / t
          this.release(p, ux * v * 1.02, (0.35 - (thr ? 1.15 : b.y)) / t + (G * t) / 2, uz * v * 1.02)
        } else {
          const v = clamp(4.2 + DRAG * D, 6, 15)
          this.release(p, ux * v, thr ? 1.2 : 0.3, uz * v)
        }
        b.to = m
        b.aim = { x, z }
        b.passed = true
        this.stats[p.team].passes++
        if (this.ctrl && p.team === 0 && !m.gk) {
          this.ctrl = m
          m.buf = null
        }
        this.emit('pass', { lob, thr })
      },
    }
  }
  slide(p, a) {
    if (p.act || p.cool > 0) return
    const v = Math.max(5.2, hyp(p.vx, p.vz) + 1.7)
    p.act = { type: 'slide', t: 0, dur: 0.95, lock: true, brake: 2.6, face: a }
    p.face = a
    p.vx = Math.cos(a) * v
    p.vz = Math.sin(a) * v
    this.emit('slide', { p: p.id })
  }
  acrobat(p, power, mz) {
    // ball in the air near an attacker: overhead kick, or a volley when facing goal
    const b = this.ball,
      d = this.dir(p.team),
      front = Math.cos(p.face) * d > 0.2 && b.y < 1.0,
      type = front ? 'kick' : 'overhead',
      hit = front ? 0.13 : 0.34
    b.vx = (p.x + d * -0.05 - b.x) / hit
    b.vz = (p.z - b.z) / hit
    b.vy = ((front ? 0.7 : 1.45) - b.y) / hit + (G * hit) / 2
    b.curl = 0
    b.last = p
    b.to = p
    b.shot = null
    b.passed = false
    const aim = this.aim(p, 0, mz, 0.55 + power * 0.3)
    p.act = {
      type,
      t: 0,
      hit,
      dur: front ? 0.52 : 1.25,
      face:
        front ? Math.atan2(aim.z - p.z, aim.x - p.x)
        : d > 0 ? Math.PI
        : 0,
      lock: true,
      brake: 8,
      fn: () => {
        if (b.owner || hyp(b.x - p.x, b.z - p.z) > 1.1) return
        b.owner = p
        this.fire(p, aim, 0.75 + power * 0.25, 0.42, front ? 'volley' : 'overhead')
      },
    }
    for (const q of this.players) if (q !== p && !q.gk) q.cool = Math.max(q.cool, hit)
    this.emit('acro', { type })
    return true
  }
  canAcro(p) {
    const b = this.ball
    return !b.owner && !p.act && p.cool <= 0 && b.y > 0.55 && b.y < 2.5 && hyp(b.x + b.vx * 0.2 - p.x, b.z + b.vz * 0.2 - p.z) < 1.25 && hyp(b.vx, b.vz) < 13 && this.dir(p.team) * p.x > L - 9.5
  }
  // ------------------------------------------------ the person playing
  human(dt, I) {
    const b = this.ball
    let p = this.ctrl,
      mx = I.mx || 0,
      mz = I.mz || 0
    const mine = b.owner === p,
      ours = b.owner?.team === 0
    if (!mine && I.pass) {
      if (b.owner?.team === 1 || (!b.owner && b.to?.team !== 0)) {
        this.switchTo()
        p = this.ctrl
      } else if (!b.owner) p.buf = { type: 'pass', mx, mz, until: this.time + 0.7 }
    }
    if (!mine && I.lob && !b.owner) p.buf = { type: 'lob', mx, mz, until: this.time + 0.7 }
    p.want = { x: mx, z: mz }
    p.look = null
    p.sprint = !!I.sprint && hyp(mx, mz) > 0.3 && (p.stam > 0.12 || (p.sprint && p.stam > 0.02))
    if (mine) {
      if (p.hold) {
        p.want = { x: 0, z: 0 }
        if (hyp(mx, mz) > 0.3) p.look = Math.atan2(mz, mx)
        if (I.pass) this.pass(p, mx, mz)
        else if (I.lob || I.shootUp) this.pass(p, mx, mz, true)
        else if (this.time - p.hold > 6) this.pass(p, this.dir(0), 0, true)
        return
      }
      if (I.pass) return this.pass(p, mx, mz)
      if (I.lob) return this.pass(p, mx, mz, true)
      if (I.shoot && !p.act) p.charge = Math.min(1, p.charge + dt / 0.75)
      if (I.shootUp && p.charge > 0) return this.shoot(p, p.charge, mx, mz)
    } else {
      p.charge = 0
      if (I.shootDown) {
        if (this.canAcro(p)) this.acrobat(p, 0.5, mz)
        else if (!b.owner && b.to === p) p.buf = { type: 'shoot', power: 0.55, mx, mz, until: this.time + 0.8 }
        else if (!ours && !p.gk) {
          const d = hyp(b.x - p.x, b.z - p.z),
            a =
              d < 2.6 ? Math.atan2(b.z + b.vz * 0.12 - p.z, b.x + b.vx * 0.12 - p.x)
              : hyp(mx, mz) > 0.2 ? Math.atan2(mz, mx)
              : p.face
          this.slide(p, a)
        }
      }
      if (p.buf) {
        p.buf.mx = mx
        p.buf.mz = mz
      }
      // no stick while a pass is coming: walk onto it
      if (hyp(mx, mz) < 0.15 && b.to === p && !b.owner) {
        const t = this.meet(p)
        this.go(p, t.x, t.z, 0.15)
      }
      if (p.gk && !b.owner && !b.to) this.switchTo()
    }
  }
  switchTo() {
    let best = null,
      bs = 1e9
    const b = this.ball
    for (const q of this.players)
      if (q.team === 0 && !q.gk && q !== this.ctrl) {
        const s = hyp(b.x + b.vx * 0.3 - q.x, b.z + b.vz * 0.3 - q.z) + (q.x > b.x + 0.5 ? 1.6 : 0) + (q.act ? 3 : 0)
        if (s < bs) {
          bs = s
          best = q
        }
      }
    if (best) {
      this.ctrl.charge = 0
      this.ctrl = best
      this.swT = this.time
      this.emit('switch')
    }
  }
  // ------------------------------------------------ AI
  meet(p, top = SPRINT) {
    // earliest point on the ball's path this player can reach
    const b = this.ball
    let x = b.x,
      z = b.z,
      y = b.y,
      vx = b.vx,
      vz = b.vz,
      vy = b.vy
    const h = 0.08
    for (let t = 0; t < 2.4; t += h) {
      if (y < 1.2 && hyp(x - p.x, z - p.z) - 0.35 <= top * 0.92 * t) return { x, z, t }
      if (y > R + 0.01 || vy > 0.7) {
        vy -= G * h
        y += vy * h
        if (y < R) {
          y = R
          vy = vy < -0.9 ? -vy * 0.56 : 0
        }
      } else {
        const k = Math.exp(-DRAG * h)
        vx *= k
        vz *= k
      }
      x += vx * h
      z += vz * h
      if (Math.abs(x) > wallX) {
        x = Math.sign(x) * wallX
        vx *= -0.5
      }
      if (Math.abs(z) > wallZ) {
        z = Math.sign(z) * wallZ
        vz *= -0.58
      }
    }
    return { x, z, t: 2.4 + hyp(x - p.x, z - p.z) / top }
  }
  go(p, x, z, stop = 0.25, sprint = false) {
    const dx = x - p.x,
      dz = z - p.z,
      d = hyp(dx, dz)
    if (d < stop) {
      p.want = { x: 0, z: 0 }
      p.sprint = false
    } else {
      const k = Math.min(1, d / 0.9)
      p.want = { x: (dx / d) * k, z: (dz / d) * k }
      p.sprint = sprint && p.stam > 0.15 && d > 1
    }
  }
  plan() {
    // once per tick: who chases, who presses
    const b = this.ball
    this.chase = [null, null]
    for (const t of [0, 1]) {
      let bt = 1e9
      for (const p of this.players) {
        if (p.team !== t || p.gk || p.act?.lock) continue
        let s
        if (b.owner) s = dist(p, b.owner) + (this.dir(t) * (p.x - b.owner.x) > 0 ? 1.4 : 0)
        else {
          p.m = this.meet(p)
          s = p.m.t - (b.to === p ? 0.6 : 0)
        }
        if (this.chase0?.[t] === p) s -= 0.35
        if (s < bt) {
          bt = s
          this.chase[t] = p
        }
      }
    }
    this.chase0 = this.chase
    if (this.ctrl && b.owner?.team === 1 && this.pown !== 1 && this.chase[0] && this.ctrl !== this.chase[0] && this.time - (this.swT || 0) > 0.5) {
      this.ctrl.charge = 0
      this.ctrl = this.chase[0]
    }
    this.pown = b.owner ? b.owner.team : -1
  }
  ai(p, dt) {
    const b = this.ball,
      d = this.dir(p.team),
      v = this.lvl(p),
      o = b.owner
    p.look = null
    p.think -= dt
    p.sprint = false
    if (p.act?.lock) {
      p.want = { x: 0, z: 0 }
      return
    }
    if (this.kickT > 0 && this.kick !== p.team) {
      p.want = { x: 0, z: 0 }
      return
    }
    if (o === p) return this.onBall(p, dt)
    p.charge = 0
    if (!o) {
      const me = this.chase[p.team] === p || b.to === p
      if (this.o.human && p.team === 0 && this.ctrl === this.chase[0] && b.to !== p) return this.shape(p, true)
      if (me) {
        if (b.y > 0.9 && this.canAcro(p) && this.rnd() < dt * 0.8 * v.shoot) return this.acrobat(p, this.rnd() * 0.6, this.rnd() - 0.5)
        const m = p.m || this.meet(p)
        return this.go(p, m.x, m.z, 0.05, m.t > 0.35)
      }
      return this.shape(p, b.last?.team === p.team)
    }
    if (o.team === p.team) return this.shape(p, true)
    // defending
    const press = this.chase[p.team] === p,
      helper = this.ctrl && p.team === 0 && this.ctrl === this.chase[0]
    if (press && !o.hold && !(this.ctrl && p.team === 0 && this.ctrl === this.chase[0])) {
      const gx = -d * L - o.x,
        gz = -o.z * 0.7,
        l = hyp(gx, gz) || 1,
        D = dist(p, o),
        k = D > 2.2 ? 0.9 : 0.42
      const tx = b.x + o.vx * 0.16 + (gx / l) * k,
        tz = b.z + o.vz * 0.16 + (gz / l) * k
      this.go(p, tx, tz, 0.08, D > 1.6)
      if (p.think <= 0) {
        p.think = v.think
        const q = hyp(b.x - p.x, b.z - p.z)
        if (q > 0.7 && q < 1.75 && this.rnd() < v.slide * 0.3 * (hyp(o.vx, o.vz) > 3 ? 1.4 : 0.5)) this.slide(p, Math.atan2(b.z + b.vz * 0.16 - p.z, b.x + b.vx * 0.16 - p.x))
      }
      return
    }
    // mark the most dangerous free opponent, goal side
    const free = this.players.filter((q) => q.team !== p.team && !q.gk && q !== o),
      mates = this.players.filter((q) => q.team === p.team && !q.gk && q !== this.chase[p.team])
    free.sort((a, c) => d * (a.x - c.x))
    mates.sort((a, c) => d * (a.x - c.x))
    const m = free[Math.max(0, mates.indexOf(p))] || o
    const deep = p.role === 'defender' ? 0.42 : 0.22
    let tx = lerp(m.x, -d * L, deep),
      tz = lerp(m.z, 0, deep * 0.8)
    tx = lerp(tx, b.x, 0.12)
    tz = lerp(tz, b.z, 0.16)
    if (d * tx > d * m.x - 0.5) tx = m.x - d * 0.6
    this.go(p, tx, tz, 0.35, dist(p, { x: tx, z: tz }) > 3)
    if (hyp(p.want.x, p.want.z) < 0.1) p.look = Math.atan2(b.z - p.z, b.x - p.x)
  }
  shape(p, att) {
    const b = this.ball,
      d = this.dir(p.team),
      r = ROLES[p.i]
    p.spotT -= 1 / 60
    if (!p.spot || p.spotT <= 0) {
      p.spotT = 0.45 + this.rnd() * 0.4
      const bx = clamp(r.x + d * b.x * 0.72 + (att ? 3.2 : -0.4), -10.2, 10.8),
        side =
          p.role === 'winger' ?
            b.z * d > 0.8 ? -1
            : b.z * d < -0.8 ? 1
            : Math.sign(r.z)
          : p.role === 'striker' ?
            b.z * d > 0.8 ? 0.35
            : b.z * d < -0.8 ? -0.35
            : 0.4
          : -0.15 * Math.sign(b.z * d || 1)
      let best = null,
        bs = -1e9
      const base = { x: d * bx, z: d * side * 4.6 }
      for (let i = 0; i < 9; i++) {
        const q = i ? { x: clamp(base.x + (this.rnd() - 0.5) * 5, -11.6, 11.6), z: clamp(base.z + (this.rnd() - 0.5) * 4.4, -7, 7) } : base
        let s = -hyp(q.x - base.x, q.z - base.z) * 0.32 - dist(p, q) * 0.1
        if (att) {
          let n = 9
          for (const o of this.foes(p.team)) n = Math.min(n, dist(o, q))
          s += Math.min(n, 3.2) * 0.9 - this.block({ x: b.x, z: b.z, team: p.team }, q) * 1.7 + d * q.x * 0.05
          for (const m of this.mates(p)) if (!m.gk) s -= clamp(3.4 - dist(m, q), 0, 3.4) * 0.7
        }
        if (s > bs) {
          bs = s
          best = q
        }
      }
      p.spot = best
    }
    const far = dist(p, p.spot)
    this.go(p, p.spot.x, p.spot.z, 0.4, far > 4 || (att && p.role === 'striker' && far > 2.2))
    if (hyp(p.want.x, p.want.z) < 0.1) p.look = Math.atan2(b.z - p.z, b.x - p.x)
  }
  onBall(p, dt) {
    const v = this.lvl(p),
      d = this.dir(p.team),
      foes = this.foes(p.team)
    let near = 9,
      nf = null
    for (const o of foes) {
      const q = dist(o, p)
      if (q < near) {
        near = q
        nf = o
      }
    }
    if (p.act) return
    const gx = d * L - p.x,
      dg = hyp(gx, p.z)
    if (p.think <= 0) {
      p.think = v.think * (0.7 + this.rnd() * 0.6)
      let held = this.time - p.got,
        best = 0.42 + (near > 2.4 ? 0.26 : 0) + (near > 1.1 ? clamp(0.9 - held, 0, 0.9) * 0.35 : 0),
        what = null
      if (dg < 11.8 && Math.abs(p.z) < 6.6) {
        const cl = 1 - this.block(p, { x: d * L, z: clamp(p.z * 0.3, -1.4, 1.4) }) * 0.65,
          an = Math.abs(gx) / dg,
          s = clamp((12.6 - dg) / 6.0, 0, 1.25) * cl * an * v.shoot + this.gauss() * 0.1
        if (s > best) {
          best = s
          what = 'shoot'
        }
      }
      for (const m of this.mates(p)) {
        if (m.gk && near > 1.2) continue
        const D = dist(p, m)
        if (D < 2 || D > 15) continue
        const bl = this.block(p, m)
        let op = 9
        for (const o of foes) op = Math.min(op, dist(o, m))
        const s = 0.16 + d * (m.x - p.x) * 0.062 + Math.min(op, 3) * 0.11 - bl * 0.66 + (near < 1.3 ? 0.24 : 0) - (m.gk ? 0.5 : 0) + this.gauss() * 0.1 * (1 + v.err)
        if (s > best) {
          best = s
          what = m
        }
      }
      if (this.kickT > 0 && !what) what = this.mates(p).find((m) => m.role === 'winger')
      if (what === 'shoot') {
        const g = this.players[(1 - p.team) * 4 + 3],
          s =
            g.z > 0.15 ? -1
            : g.z < -0.15 ? 1
            : this.rnd() < 0.5 ? 1
            : -1
        return this.shoot(p, clamp(0.25 + dg * 0.045 + this.gauss() * 0.2, 0.1, 0.95), 0, s)
      }
      if (what) return this.pass(p, 0, 0, this.block(p, what) > 0.55 && dist(p, what) > 5, what)
    }
    // dribble: goalwards, bending round whoever is in the way
    let ax = (gx / dg) * (dg > 3 ? 1 : 0.4),
      az = (-p.z / dg) * (Math.abs(gx) < 7 ? 0.9 : 0.25)
    for (const o of foes) {
      const dx = o.x - p.x,
        dz = o.z - p.z,
        D = hyp(dx, dz)
      if (D < 3 && dx * d > -0.7) {
        const w = (3 - D) / 3,
          s = Math.sign(p.z - o.z + (p.id % 2 ? 0.1 : -0.1)) || 1
        az += s * w * 1.5
        ax -= d * w * (D < 1.1 ? 0.7 : 0.25)
      }
    }
    if (Math.abs(p.z) > 6.8) az -= Math.sign(p.z) * 1.2
    const l = hyp(ax, az) || 1
    p.want = { x: ax / l, z: az / l }
    p.sprint = p.stam > 0.3 && near > 2.2
  }
  keeper(p, dt) {
    const b = this.ball,
      d = this.dir(p.team),
      v = this.lvl(p),
      gx = -d * L
    p.sprint = false
    p.look = Math.atan2(b.z - p.z, b.x - p.x)
    p.charge = 0
    if (p.act) {
      if (p.act.type === 'dive') p.want = { x: 0, z: 0 }
      return
    }
    if (b.owner === p) {
      p.want = { x: 0, z: 0 }
      if (!p.hold) p.hold = this.time
      p.look = d > 0 ? 0 : Math.PI
      if (this.time - p.hold > 0.95) {
        let best = null,
          bs = -9
        for (const m of this.mates(p)) {
          let op = 9
          for (const o of this.foes(p.team)) op = Math.min(op, dist(o, m))
          const s = Math.min(op, 4) * 0.5 - this.block(p, m) * 1.4 - Math.abs(dist(p, m) - 7) * 0.08 + this.rnd() * 0.5
          if (s > bs) {
            bs = s
            best = m
          }
        }
        this.pass(p, 0, 0, dist(p, best) > 7.5 || this.block(p, best) > 0.4, best)
      }
      return
    }
    // a shot is coming
    if (!b.owner && b.vx * d < -5) {
      const t = (p.x - b.x) / b.vx
      if (t > 0 && t < 1.1) {
        const z = b.z + b.vz * t + (b.curl * b.vx * t * t) / 2,
          y = b.y + b.vy * t - (G * t * t) / 2
        if (Math.abs(z) < goalW + 0.45 && y < goalH + 0.35 && b.free > v.react) {
          const dz = z - p.z
          if (Math.abs(dz) > 0.42 && t < 0.62) {
            const side = Math.sign(dz),
              need = Math.abs(dz) - 0.62
            p.act = { type: 'dive', side, t: 0, dur: 1.15, lock: true, brake: 2.6, face: Math.atan2(0, d) }
            p.vx = 0
            p.vz = side * clamp(need / Math.max(0.12, t * 0.85), 0.4, 5.4)
            this.emit('dive', { p: p.id })
            return
          }
          this.go(p, p.x, z, 0.06, true)
          return
        }
      }
    }
    // sweep up loose balls near goal
    const near = hyp(b.x - gx, b.z)
    if (!b.owner && near < 5 && hyp(b.vx, b.vz) < 9) {
      const m = this.meet(p, RUN)
      let e = 9
      for (const o of this.foes(p.team)) if (!o.gk) e = Math.min(e, (o.m || this.meet(o)).t)
      if (m.t < e - 0.1 || near < 1.8) return this.go(p, m.x, m.z, 0.05, true)
    }
    // otherwise cut down the angle
    const o = b.owner
    let out = clamp(0.45 + near * 0.07, 0.45, 1.5)
    if (o && o.team !== p.team && near < 4.6) {
      let cover = false
      for (const m of this.mates(p)) if (dist(m, o) < 1.6 && d * (m.x - o.x) < 0.3) cover = true
      if (!cover) out = Math.min(near - 0.6, 2.4)
    }
    const l = near || 1,
      tx = gx + ((b.x - gx) / l) * out,
      tz = clamp((b.z / l) * out * 1.12, -goalW + 0.35, goalW - 0.35)
    this.go(p, tx, tz, 0.07, false)
  }
}
// the net stops holding the ball once a new kick-off starts
const k0 = Match.prototype.kickoff
Match.prototype.kickoff = function (t) {
  this.netted = false
  for (const p of this.players) p.mood = null
  k0.call(this, t)
}
