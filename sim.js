// Park 4v4: the whole match (rules, ball, players, AI). No graphics and no browser APIs, so it runs
// the same in a page, in React Native or in Node tests. Metres and seconds. x = length, z = width.
// Team 0 attacks +x, team 1 attacks -x.
export const PITCH = { L: 13, W: 8, goalW: 1.95, goalH: 1.8, depth: 1.05, wallX: 13.25, wallZ: 8.35, R: .105 };
const { L, W, goalW, goalH, wallX, wallZ, R } = PITCH;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot, lerp = (a, b, t) => a + (b - a) * t;
const dist = (a, b) => hyp(a.x - b.x, a.z - b.z);
const G = 12;                 // rolling slow-down, gravity (a little heavy, for snappy lobs)
const RUN = 4.1, SPRINT = 5.7;
export const LEVELS = {                    // how good an AI side is
  easy:   { think: .46, err: 1.05, speed: .92, steal: .6,  slide: .25, save: .82, react: .19, shoot: .9 },
  normal: { think: .32, err: .80, speed: .97, steal: 1.0, slide: .55, save: .86, react: .145, shoot: 1 },
  hard:   { think: .24, err: .52, speed: 1.0, steal: 1.35, slide: .8, save: .90, react: .12, shoot: 1.08 },
};
const ROLES = [ // home spot when the ball is in the middle, seen by a team attacking +x
  { role: 'striker', x: 2.6, z: 1.6 }, { role: 'winger', x: -.8, z: -3.6 }, { role: 'defender', x: -5.6, z: .6 }, { role: 'keeper', x: -12.4, z: 0 }];

// What each kid is good at (0-100) and a signature style. Team totals are equal.
const A = (pac, sho, pas, dri, def, phy, style) => ({ pac, sho, pas, dri, def, phy, style });
export const KIDS = [A(80, 88, 74, 82, 44, 72, 'Curler'), A(88, 72, 80, 90, 50, 60, 'Quick feet'), A(70, 60, 82, 68, 90, 84, 'Wall'), A(66, 50, 78, 60, 70, 80, 'Cat'), A(92, 80, 70, 84, 46, 66, 'Rocket'), A(74, 84, 78, 78, 60, 86, 'Hammer'), A(80, 62, 86, 74, 84, 66, 'Playmaker'), A(64, 50, 78, 60, 74, 82, 'Rock')];
export class Match {
  /** opts: minutes, ground {drag, bounce, grip}: how the surface treats the ball, level of team 0 and 1, human (false = AI plays both sides), seed */
  constructor(o = {}) {
    this.o = { minutes: 3, level: ['normal', 'normal'], human: true, seed: (Math.random() * 1e9) | 0, ...o }; this.g = { drag: .85, bounce: .56, grip: .93, ...o.ground };
    this.s = this.o.seed || 1; this.score = [0, 0]; this.clock = this.o.minutes * 60; this.golden = false; this.events = [];
    this.stats = [0, 1].map(() => ({ shots: 0, saves: 0, passes: 0, done: 0, poss: 0, tackles: 0 }));
    this.players = []; for (const team of [0, 1]) ROLES.forEach((r, i) => this.players.push({ id: this.players.length, team, i, role: r.role, gk: i === 3, x: 0, z: 0, vx: 0, vz: 0, face: 0, act: null, cool: 0, stam: 1, A: KIDS[this.players.length], think: this.rnd() * .3, want: { x: 0, z: 0 }, spot: null, spotT: 0, charge: 0 }));
    this.ball = { x: 0, y: R, z: 0, vx: 0, vy: 0, vz: 0, curl: 0, owner: null, last: null, to: null, free: 0, shot: null };
    this.ctrl = this.o.human ? this.players[0] : null; this.time = 0; this.kickoff(this.rnd() < .5 ? 0 : 1);
  }
  rnd() { this.s = (this.s + 0x6D2B79F5) | 0; let t = Math.imul(this.s ^ this.s >>> 15, 1 | this.s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  gauss() { return (this.rnd() + this.rnd() + this.rnd() - 1.5) * 1.15; }
  emit(type, d = {}) { this.events.push({ type, ...d }); }
  dir(t) { return t === 0 ? 1 : -1; }
  dirz(p) { return Math.cos(p.face) >= 0 ? 1 : -1; }
  mates(p) { return this.players.filter(q => q.team === p.team && q !== p); }
  foes(t) { return this.players.filter(q => q.team !== t); }
  lvl(p) { return LEVELS[this.o.level[p.team]]; }
  kickoff(team) {
    this.phase = 'kickoff'; this.phaseT = 1.5; this.kick = team;
    for (const p of this.players) { const r = ROLES[p.i], d = this.dir(p.team); Object.assign(p, { x: d * Math.min(r.x, -.6) - (p.team !== team && p.i === 0 ? d * 2.2 : 0), z: d * r.z, vx: 0, vz: 0, face: d > 0 ? 0 : Math.PI, act: null, cool: 0, charge: 0, buf: null, hold: 0, stam: 1, spot: null, boost: 0, fooled: 0, goT: 0, shield: false, jockey: false, skCool: 0 }); }
    const k = this.players[team * 4]; k.x = -this.dir(team) * .42; k.z = 0; Object.assign(this.ball, { x: 0, y: R, z: 0, vx: 0, vy: 0, vz: 0, curl: 0, owner: k, last: k, to: null, shot: null });
    if (this.o.human) this.ctrl = this.players[team === 0 ? 0 : 0]; this.emit('ready', { team });
  }
  // ------------------------------------------------ main step
  /** input: mx,mz (-1..1 on the pitch), sprint, shoot (held); pass, lob, shootUp: true on the press/release tick */
  step(dt, input = {}) {
    this.time += dt; this.flip = !this.flip; this.turns = this.flip ? this.players : (this.rev ||= [...this.players].reverse()); for (const p of this.players) { p.px = p.x; p.pz = p.z; p.pf = p.face; } const b = this.ball; b.px = b.x; b.py = b.y; b.pz = b.z;
    if (this.phase === 'kickoff') { this.phaseT -= dt; for (const p of this.players) p.cool = 0; if (this.phaseT <= 0) { this.phase = 'play'; this.kickT = 1.2; this.emit('whistle'); } return; }
    if (this.phase === 'goal') { this.phaseT -= dt; this.celebrate(dt); this.moveBall(dt); if (this.phaseT <= 0) { if (this.golden || this.clock <= 0) this.end(); else this.kickoff(1 - this.goalBy.team); } return; }
    if (this.phase === 'over') { this.celebrate(dt); this.moveBall(dt); return; }
    this.kickT = Math.max(0, this.kickT - dt); for (const p of this.players) { p.boost = Math.max(0, p.boost - dt); p.fooled = Math.max(0, p.fooled - dt); p.goT = Math.max(0, p.goT - dt); p.skCool = Math.max(0, p.skCool - dt); if (p !== this.ctrl) p.shield = p.jockey = false; }
    if (!this.golden) { this.clock -= dt; if (this.clock <= 0) { this.clock = 0; if (this.score[0] !== this.score[1]) return this.end(); this.golden = true; this.goldT = 0; this.emit('golden'); } } else { this.goldT += dt; if (this.goldT > 75) return this.end(); }
    if (b.owner) this.stats[b.owner.team].poss += dt;
    this.plan(); if (this.ctrl) this.human(dt, input);
    for (const p of this.turns) { p.cool = Math.max(0, p.cool - dt); if (p !== this.ctrl) (p.gk ? this.keeper(p, dt) : this.ai(p, dt)); }
    for (const p of this.players) this.move(p, dt); this.collide(); this.carry(dt); this.moveBall(dt); if (this.phase === 'play') this.contacts(dt);
  }
  end() { this.phase = 'over'; this.winner = this.score[0] === this.score[1] ? -1 : this.score[0] > this.score[1] ? 0 : 1; this.phaseT = 0; this.celT = 0; this.goalBy = null; for (const p of this.players) { p.act = null; p.knee = 0; } this.emit('over'); }
  celebrate(dt) {
    const g = this.goalBy, over = this.phase === 'over', t = this.celT = (this.celT || 0) + dt; let n = 0; for (const p of this.players) {
      if (p.act && p.act.t < p.act.dur) { this.actStep(p, dt); if (p.act?.type === 'slide' || p.act?.type === 'dive') { p.vx *= 1 - 3 * dt; p.vz *= 1 - 3 * dt; p.x += p.vx * dt; p.z += p.vz * dt; continue; } } else p.act = null;
      p.skid = 0; p.shield = p.jockey = false; p.look = null; p.sprint = false; p.mood = null; let x = null, z = null, top = 1.5, stop = .3; const win = over ? p.team === this.winner : p.team === g?.team;
      if (over || !g) { p.mood = win ? 'fist' : 'sad'; }
      else if (p === g && !this.own) { if (!this.celX) { const s = Math.sign(p.x) || 1; this.celX = { x: clamp(p.x - s * 1.2, -10.2, 10.2), z: 3.4, x0: p.x, z0: p.z }; } const c = this.celX, d = hyp(c.x - p.x, c.z - p.z); if (!p.knee && (d < 1.5 || t > 2.0)) { p.knee = t; const v = Math.max(3.6, hyp(p.vx, p.vz)); const a = p.face; p.vx = Math.cos(a) * v; p.vz = Math.sin(a) * v; } if (p.knee) { p.mood = 'kneel'; const k = 1 - 2.5 * dt; p.vx *= k; p.vz *= k; p.x += p.vx * dt; p.z += p.vz * dt; p.look = Math.PI / 2 - .25 * Math.sign(p.x); this.turn(p, p.look, 0, 0, 0, dt * .55); continue; } if (t > .28) { x = c.x; z = c.z; top = 5.0; p.mood = 'wheel'; } }
      else if (win && !p.gk) { const a = [-2.5, -.65, -1.55][n++ % 3], c = this.celX && g.knee ? g : this.celX || g; x = c.x + Math.cos(a) * 1.35; z = c.z + Math.sin(a) * 1.15; top = 4.4; if (hyp(x - p.x, z - p.z) < .35) { p.mood = 'fist'; p.look = Math.atan2(g.z - p.z, g.x - p.x); } }
      else if (win) p.mood = 'fist'; else { p.mood = t > .5 ? 'sad' : null; }
      let mx = 0, mz = 0, l = 0; if (x != null) { const dx = x - p.x, dz = z - p.z, d = hyp(dx, dz); if (d > stop) { l = Math.min(1, d / 1.1); mx = dx / d * l; mz = dz / d * l; } } this.steer(p, mx, mz, l, top, dt); p.x += p.vx * dt; p.z += p.vz * dt; this.turn(p, p.look, mx, mz, l, dt);
    } this.collide(); }
  // ------------------------------------------------ moving
  move(p, dt) {
    if (p !== this.ctrl && !p.act) { const k = 1 - Math.exp(-(p.gk ? 16 : this.ball.to === p ? 14 : this.ball.owner === p ? 6.5 : 6) * dt); p.wx = lerp(p.wx || 0, p.want.x, k); p.wz = lerp(p.wz || 0, p.want.z, k); p.want = hyp(p.wx, p.wz) < .16 && hyp(p.want.x, p.want.z) < .3 ? { x: 0, z: 0 } : { x: p.wx, z: p.wz }; }
    const a = p.act; let mx = p.want.x, mz = p.want.z, l = hyp(mx, mz); if (l > 1) { mx /= l; mz /= l; l = 1; }
    let top = (p.sprint && p.stam > .02 ? SPRINT : RUN) * (this.ctrl === p ? 1 : this.lvl(p).speed); if (this.ball.owner === p) top *= .91; top *= 1 + (p.A.pac - 76) * .0032; if (p.boost > 0) top *= 1.10; if (p.charge > 0) top *= .72; if (p.shield) top *= .46; if (p.jockey) top *= p.sprint ? .9 : .76; if (p.fooled > 0) top *= .22;
    if (p.sprint && !p.wasSp && hyp(p.vx, p.vz) < 2.8 && p.stam > .35) p.boost = Math.max(p.boost, .42); p.wasSp = p.sprint; if (p.gk && !p.sprint) top *= .95;
    p.stam = clamp(p.stam + (p.sprint && l > .3 ? -.20 : .14) * dt, 0, 1); if (p.stam <= .02) p.sprint = false;
    if (a) { this.actStep(p, dt); if (p.act) { if (a.lock) { p.vx *= 1 - a.brake * dt; p.vz *= 1 - a.brake * dt; } else { p.vx = lerp(p.vx, mx * top * .8, 5 * dt); p.vz = lerp(p.vz, mz * top * .8, 5 * dt); } } }
    if (!p.act) this.steer(p, mx, mz, l, top, dt);
    p.skid = p.act ? 0 : Math.max(0, (p.skid || 0) - dt); p.run = (p.run || 0) + hyp(p.vx, p.vz) * dt;
    p.x += p.vx * dt; p.z += p.vz * dt; p.x = clamp(p.x, -L - .05, L + .05); p.z = clamp(p.z, -W - .15, W + .15);
    this.turn(p, p.act?.face ?? p.look ?? null, mx, mz, l, dt);
  }
  steer(p, mx, mz, l, top, dt) { // speed changes at a limited rate, so turns have a radius and stops have a distance
    const v = hyp(p.vx, p.vz), along = v > .3 && l > .05 ? (p.vx * mx + p.vz * mz) / (v * l) : 1, dx = mx * top - p.vx, dz = mz * top - p.vz, d = hyp(dx, dz);
    const rate = (l < .05 ? 17 : along < -.2 ? 22 : lerp(20 + (this.ball.owner === p ? (p.A.dri - 76) * .16 : 0), p.boost > 0 ? 20 : v < 2.2 ? 19 : 12.5, clamp(along, 0, 1))) * (p.jockey ? 1.35 : 1);
    if (d > 1e-4) { const q = Math.min(rate * dt, d * Math.min(1, 13 * dt)) / d; p.vx += dx * q; p.vz += dz * q; }
    if (!(p.skid > 0) && v > 4.3 && l > .3 && along < -.5 && !p.gk && p.look == null) { p.skid = .20; this.emit('cut', { p: p.id }); }
  }
  turn(p, fix, mx, mz, l, dt) { // running: face where the feet are going. Slow: face where you want to go
    const v = hyp(p.vx, p.vz); let f = p.face; if (fix != null) f = fix; else if (v > 1.1) { f = Math.atan2(p.vz, p.vx); if (l > .3) { const q = Math.atan2(mz, mx) - f, w = Math.atan2(Math.sin(q), Math.cos(q)); if (Math.abs(w) < 1.9) f += clamp(w * .35, -.45, .45); } } else if (l > .25) f = Math.atan2(mz, mx);
    let d = Math.atan2(Math.sin(f - p.face), Math.cos(f - p.face)); if (Math.abs(d) > 2.5) { p.ts ||= Math.sign(d) || 1; if (Math.sign(d) !== p.ts) d += p.ts * 6.28319; } else p.ts = 0; // a half turn keeps going the way it started
    const m = p.act ? 22 : lerp(15, 7.5, clamp(v / SPRINT, 0, 1)), goal = clamp(d * 11, -m, m); p.om = p.act ? goal : lerp(p.om || 0, goal, 1 - Math.exp(-22 * dt)); p.face += Math.abs(p.om * dt) > Math.abs(d) ? d : p.om * dt;
  }
  actStep(p, dt) { const a = p.act; a.t += dt; if (a.hit != null && !a.done && a.t >= a.hit) { a.done = true; a.fn && a.fn(); } if (a.t >= a.dur && p.act === a) p.act = null; }
  collide() { const P = this.players; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j]; if (a.act?.type === 'slide' || b.act?.type === 'slide' || a.act?.type === 'dive' || b.act?.type === 'dive') continue; const d = dist(a, b); if (d < .56 && d > 1e-4) { const wa = b.A.phy * (b.shield ? 2 : 1), wb = a.A.phy * (a.shield ? 2 : 1), k = (.56 - d) / d / (wa + wb), x = (a.x - b.x) * k, z = (a.z - b.z) * k; a.x += x * wa; a.z += z * wa; b.x -= x * wb; b.z -= z * wb; } } }
  carry(dt) {
    const b = this.ball, o = b.owner; if (!o) return; b.free = 0; const c = Math.cos(o.face), s = Math.sin(o.face);
    if (o.hold) { b.x = o.x + c * .30; b.z = o.z + s * .30; b.y = 1.0; b.vx = b.vy = b.vz = 0; return; }
    const v = hyp(o.vx, o.vz), per = .62 + .20 * v; let t = (o.run / per) % 1; if (t < (o.tp ?? 0) && v > 1) this.emit('dribble', { p: o.id }); o.tp = t; const push = t < .22 ? Math.sin(t / .22 * 1.5708) : 1 - (t - .22) / .78;
    let lead = 0; if (hyp(o.want.x, o.want.z) > .3) { const a = Math.atan2(o.want.z, o.want.x) - o.face; lead = clamp(Math.atan2(Math.sin(a), Math.cos(a)), -1.2, 1.2) * .5; } // the foot leads the body into a turn
    if (o.shield && o.foe) lead = 0; const reach = o.shield ? .40 : o.act ? .42 : .37 + .018 * v + (.03 + .056 * v) * push, a = o.face + lead, tx = o.x + Math.cos(a) * reach, tz = o.z + Math.sin(a) * reach, w = 17; b.vx += (w * w * (tx - b.x) - 2 * w * (b.vx - o.vx)) * dt; b.vz += (w * w * (tz - b.z) - 2 * w * (b.vz - o.vz)) * dt; b.x += b.vx * dt; b.z += b.vz * dt;
    { const dx = b.x - o.x, dz = b.z - o.z, d = hyp(dx, dz), m = 1.0; if (d > m) { b.x = o.x + dx / d * m; b.z = o.z + dz / d * m; } else if (d < .24 && d > .01) { b.x = o.x + dx / d * .24; b.z = o.z + dz / d * .24; } } if (b.y > R) { b.vy = Math.min(b.vy, 0) - G * dt; b.y = Math.max(R, b.y + b.vy * dt); } if (b.y <= R) b.vy = 0; b.x = clamp(b.x, -L + .05, L - .05); b.z = clamp(b.z, -wallZ + R, wallZ - R);
  }
  moveBall(dt) {
    const b = this.ball; if (b.owner) return; b.free += dt; const sp = hyp(b.vx, b.vz);
    if (b.curl) { const k = b.curl * dt; const vx = b.vx; b.vx += -b.vz * k; b.vz += vx * k; b.curl *= Math.exp(-1.4 * dt); }
    if (b.y <= R + .005 && Math.abs(b.vy) < .7) { b.y = R; b.vy = 0; const k = Math.exp(-this.g.drag * dt), n = Math.max(0, sp * k - .35 * dt); if (sp > 0) { b.vx *= n / sp; b.vz *= n / sp; } } else { b.vy -= G * dt; b.vx *= 1 - .12 * dt; b.vz *= 1 - .12 * dt; }
    const ox = b.x; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    if (b.y < R) { b.y = R; if (b.vy < -1.6) this.emit('bounce', { v: -b.vy }); b.vy = b.vy < -.9 ? -b.vy * this.g.bounce : 0; b.vx *= this.g.grip; b.vz *= this.g.grip; }
    const s = Math.sign(b.x), ax = Math.abs(b.x), inMouth = Math.abs(b.z) < goalW && b.y < goalH;
    if (this.netted) { const e = L + PITCH.depth - .12; if (ax > e) { b.x = s * e; this.emit('net', { x: b.x, y: b.y, z: b.z, v: sp }); b.vx *= -.12; b.vz *= .3; } if (Math.abs(b.z) > goalW - R) { b.z = Math.sign(b.z) * (goalW - R); b.vz *= -.2; } if (b.y > goalH - .2) { b.y = goalH - .2; b.vy = Math.min(0, b.vy); } if (ax < L + .2) { b.x = s * (L + .2); b.vx = 0; } return; }
    // posts and bar
    if (ax > L - .25 && Math.abs(ox) < L + .1) { for (const pz of [-goalW, goalW]) { const dx = b.x - s * L, dz = b.z - pz, d = hyp(dx, dz); if (d < R + .06 && b.y < goalH + .06 && d > 1e-4) { const nx = dx / d, nz = dz / d, vn = b.vx * nx + b.vz * nz; if (vn < 0) { b.vx -= 1.7 * vn * nx; b.vz -= 1.7 * vn * nz; b.x = s * L + nx * (R + .065); b.z = pz + nz * (R + .065); this.emit('post', { v: -vn }); b.shot = null; } } }
      if (Math.abs(b.z) < goalW) { const dx = b.x - s * L, dy = b.y - goalH, d = hyp(dx, dy); if (d < R + .06 && d > 1e-4) { const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.7 * vn * nx; b.vy -= 1.7 * vn * ny; b.x = s * L + nx * (R + .065); b.y = goalH + ny * (R + .065); this.emit('post', { v: -vn }); b.shot = null; } } } }
    if (this.phase === 'play' && ax > L + R && inMouth && Math.abs(ox) <= L + R + 1) return this.goal(s);
    if (ax > wallX - R && !(inMouth && ax < L + R + .3)) { b.x = s * (wallX - R); if (b.vx * s > 0) { if (sp > 3) this.emit('wall', { v: sp }); b.vx *= -.5; b.vz *= .8; b.shot = null; } }
    if (Math.abs(b.z) > wallZ - R) { const q = Math.sign(b.z); b.z = q * (wallZ - R); if (b.vz * q > 0) { if (sp > 3) this.emit('wall', { v: sp }); b.vz *= -.58; b.vx *= .85; b.shot = null; } }
  }
  goal(s) {
    const team = s > 0 ? 0 : 1, l = this.ball.last, own = !l || l.team !== team; this.score[team]++; this.netted = true; const by = own ? this.players[team * 4] : l; this.goalBy = by; this.phase = 'goal'; this.phaseT = 5.2; this.celT = 0; this.celX = null; this.own = own; this.players.forEach(p => { p.knee = 0; p.act = p.act?.type === 'dive' || p.act?.type === 'slide' || p.act?.type === 'overhead' ? p.act : null; });
    for (const p of this.players) { p.charge = 0; p.hold = 0; p.buf = null; } this.emit('goal', { team, by: by.id, own, how: this.ball.shot?.how || '' }); this.ball.shot = null;
  }
  // ------------------------------------------------ ball contacts
  take(p, how) {
    const b = this.ball, from = b.last; if (from && from !== p && from.team === p.team && b.passed) this.stats[p.team].done++;
    b.passed = false; b.owner = p; b.last = p; b.to = null; b.shot = null; b.curl = 0; b.vy = 0; p.got = this.time; p.think = this.lvl(p).think * (.5 + this.rnd() * .7); this.emit('touch', { p: p.id, how });
    if (this.ctrl && p.team === 0) { if (this.ctrl !== p) { this.ctrl.charge = 0; this.ctrl.sprint = false; if (this.ctrl.buf) { p.buf = this.ctrl.buf; this.ctrl.buf = null; } } this.ctrl = p; if (p.buf && p.buf.until > this.time && !p.gk) { const q = p.buf; p.buf = null; q.type === 'shoot' ? this.shoot(p, q.power, q.mx, q.mz) : this.pass(p, q.mx, q.mz, q.type === 'lob', null, null, q.type === 'thru'); } }
  }
  contacts(dt) {
    const b = this.ball, sp = hyp(b.vx, b.vz, b.vy);
    // slides reach for the ball
    for (const p of this.turns) if (p.act?.type === 'slide' && p.act.t > .08 && p.act.t < .55 && !p.act.won) {
      const fx = p.x + Math.cos(p.face) * .55, fz = p.z + Math.sin(p.face) * .55, o = b.owner;
      if (o && (o.team === p.team || o.hold || (this.kickT > 0))) continue;
      if (hyp(b.x - fx, b.z - fz) < .62 && b.y < .6) { p.act.won = true; b.owner = null; b.last = p; b.shot = null; b.to = null; b.passed = false; const a = p.face + this.gauss() * .5; b.vx = Math.cos(a) * 3.6 + p.vx * .25; b.vz = Math.sin(a) * 3.6 + p.vz * .25; b.vy = 1.2; b.free = 0; if (o) { o.cool = .75; o.charge = 0; o.act = { type: 'stumble', t: 0, dur: .8, lock: true, brake: 3 }; this.stats[p.team].tackles++; } this.emit('tackle', { x: b.x, z: b.z }); return; }
    }
    for (const p of this.turns) if (p.act?.type === 'poke' && p.act.t > .06 && p.act.t < .22 && !p.act.won) {
      const o = b.owner, fx = p.x + Math.cos(p.face) * .52, fz = p.z + Math.sin(p.face) * .52; if ((o && (o.team === p.team || o.hold || this.kickT > 0)) || hyp(b.x - fx, b.z - fz) > .50 + (p.A.def - 70) * .004 || b.y > .7) continue; p.act.won = true;
      const q = !o ? 1 : clamp(.80 + (p.A.def - o.A.dri) * .006 - (o.shield ? .42 : 0) - (o.act?.type === 'skill' ? .55 : 0) + (o.sprint ? .10 : 0), .06, .96); if (this.rnd() > q) { p.fooled = .25; continue; }
      if (o) { o.cool = .6; o.charge = 0; this.stats[p.team].tackles++; if (this.rnd() < .5) o.act = { type: 'stumble', t: .15, dur: .7, lock: true, brake: 3 }; else o.act = null; } b.passed = false; p.act.dur = .30; const act = p.act; p.act = null; this.take(p, 'steal'); if (!p.act) p.act = act; this.emit('tackle', { x: b.x, z: b.z }); return; }
    const o = b.owner;
    if (o) { // standing steals
      if (o.hold || this.kickT > 0 || (o.act && o.act.t > .05)) return;
      for (const p of this.turns) if (p.team !== o.team && !p.act && p.cool <= 0 && hyp(b.x - p.x, b.z - p.z) < (p.gk ? .75 : p.jockey ? .64 : .52) && p.fooled <= 0 && this.time - o.got > .25) { const rate = (1 + (p.A.def - o.A.dri) * .009) * (o.shield ? .22 : 1) * (p.jockey ? 1.5 : 1) * (p === this.ctrl ? 2.6 : this.lvl(p).steal * (p.gk ? 3 : 1)) * (o.sprint ? 1.5 : 1); if (this.rnd() < rate * dt) { o.cool = .55; o.charge = 0; this.stats[p.team].tackles++; b.passed = false; if (p.gk) this.grab(p); else this.take(p, 'steal'); this.emit('tackle', { x: b.x, z: b.z }); return; } }
      return;
    }
    let best = null, bd = 9;
    for (const p of this.turns) { if (p.cool > 0 || (p.act && p.act.type !== 'dive')) continue; const d = hyp(b.x - p.x, b.z - p.z); if (b.thru && p === b.to && this.time - b.thru < .9 && hyp(b.aim.x - p.x, b.aim.z - p.z) > 1.1 && sp > 5) continue;
      if (p.gk && Math.abs(p.x) > L - 4.2 && Math.abs(p.z) < 4) { if (this.save(p, sp, dt)) return; continue; }
      const fast = sp > 12.5 && b.last && b.last.team !== p.team; // a hard shot is blocked, not trapped
      if (d < (fast ? .36 : p.jockey ? .74 : .56) && b.y < 1.3 && b.free > .05 && d < bd) { best = p; bd = d; } }
    if (!best) return;
    if (sp > 12.5 && best.team !== b.last?.team) { const n = Math.atan2(b.z - best.z, b.x - best.x) + this.gauss() * .4; b.vx = Math.cos(n) * sp * .32; b.vz = Math.sin(n) * sp * .32; b.vy = 2 + this.rnd() * 2; b.last = best; best.cool = .3; b.shot = null; b.to = null; b.passed = false; this.emit('block', { v: sp }); return; }
    if (b.y > .5 && sp > 3) this.emit('chest'); this.take(best, 'trap');
  }
  grab(p) { const b = this.ball; b.owner = p; b.last = p; b.shot = null; b.to = null; b.curl = 0; b.passed = false; p.hold = this.time; p.act = null; p.vx *= .3; p.vz *= .3; p.got = this.time; if (this.ctrl && p.team === 0) { this.ctrl.charge = 0; this.ctrl.sprint = false; this.ctrl = p; } this.emit('catch', { p: p.id }); }
  save(p, sp) {
    const b = this.ball, dive = p.act?.type === 'dive', k = dive ? clamp(p.act.t / .22, 0, 1) : 0, side = dive ? p.act.side : 0, cx = b.x - p.x, cz = b.z - (p.z + side * .62 * k);
    if (Math.abs(cx) > .42 || Math.abs(cz) > (dive ? .42 + .36 * k : .46) || b.y > (dive ? 1.65 : 1.85) || b.free < .04) return false;
    if (b.last && b.last.team === p.team && sp < 7) { this.grab(p); return true; }
    if (p.missed === b.shot && b.shot) return false; const q = this.lvl(p).save - (b.shot?.how === 'driven' ? .06 : 0) - (b.shot?.how === 'finesse' ? .05 : 0), st = Math.abs(cz);
    if (b.shot && this.rnd() > q + .06 - st * .12 - clamp(sp - 16, 0, 9) * .030) { p.missed = b.shot; return false; }
    if (b.shot || sp > 11) this.stats[p.team].saves++;
    if (this.rnd() < 1.25 - sp / 21 - st * .35) { this.emit('save', { p: p.id, caught: true }); this.grab(p); if (dive) p.act = { type: 'dive', side, t: .62, dur: 1.15, lock: true, brake: 7 }; return true; }
    const d = this.dir(p.team), v = 3.5 + this.rnd() * 3; b.vx = d * v * (.5 + this.rnd() * .6); { let l = 9, r = 9; for (const o of this.foes(p.team)) { const q = hyp(o.x - p.x, o.z - p.z); if (o.z < p.z) l = Math.min(l, q); else r = Math.min(r, q); } this.side = Math.abs(l - r) > 1.2 ? (r > l ? 1 : -1) : Math.sign(b.z - p.z) || 1; } b.vz = this.side * v * (.7 + this.rnd() * .5); b.vy = 2.2 + this.rnd() * 2.4; b.shot = null; b.last = p; b.to = null; b.passed = false; p.cool = .35; this.emit('save', { p: p.id, caught: false }); return true;
  }
  // ------------------------------------------------ actions
  release(p, vx, vy, vz, curl = 0) { const b = this.ball; if (p.hold) { b.y = 1.15; b.x = p.x + Math.cos(p.face) * .45; b.z = p.z + Math.sin(p.face) * .45; } p.hold = 0; b.owner = null; b.thru = 0; b.last = p; b.vx = vx; b.vy = vy; b.vz = vz; b.curl = curl; b.free = 0; b.shot = null; b.to = null; p.cool = .38; }
  shoot(p, power = .5, mx = 0, mz = 0, o = {}) {
    if (this.ball.owner !== p || p.act) return; if (p.hold) return this.pass(p, mx, mz, true); const d = this.dir(p.team), aim = this.aim(p, mx, mz, power), kind = o.kind || '', perfect = power > .58 && power < .72 && !kind; if (kind === 'finesse') { const g = this.players[(1 - p.team) * 4 + 3]; aim.z = (Math.abs(mz) > .3 ? Math.sign(mz) : g.z > p.z * .3 ? -1 : 1) * (goalW - .36); aim.y = clamp(.5 + power * .8, .5, 1.4); } const a0 = Math.atan2(aim.z - p.z, aim.x - p.x); p.charge = 0;
    p.act = { type: 'kick', t: 0, hit: .12, dur: .50, face: a0, lock: true, brake: 2, fn: () => { if (this.ball.owner !== p) return; let near = 9; for (const q of this.foes(p.team)) if (!q.gk) near = Math.min(near, dist(p, q)); let k = p.act.low ? 'driven' : kind, e = p === this.ctrl || p.team === 0 && this.o.human ? .36 + Math.max(0, power - .8) * 2.4 : this.lvl(p).err * .62; e *= (1.35 - (p.A.sho - 60) * .012) * (near < 1.1 ? 1.25 : 1) * (k === 'finesse' ? .72 : 1) * (perfect && !p.act.low ? .62 : 1); if (k === 'driven') { aim.y = .16; power = Math.max(power, .62); } if (perfect && !p.act.low) this.emit('perfect', { p: p.id }); this.fire(p, aim, power, e, k); } };
  }
  aim(p, mx, mz, power) { const d = this.dir(p.team), g = this.players[(1 - p.team) * 4 + 3]; let z; if (Math.abs(mz) > .3) z = Math.sign(mz) * (goalW - .42); else z = (g.z > p.z * .15 ? -1 : 1) * (goalW - .52); return { x: d * L, z, y: clamp(.22 + power * 1.05, .2, 1.45) + Math.max(0, power - .86) * 7 }; }
  fire(p, aim, power, err, how) {
    const b = this.ball, fin = how === 'finesse', v = (how === 'header' ? 10.5 : 12 + power * 8) * (fin ? .84 : 1) * (1 + (p.A.sho - 76) * .002), z = aim.z + this.gauss() * err, y = Math.max(.15, aim.y + this.gauss() * err * .45), D = hyp(aim.x - b.x, z - b.z), t = D / v, side = Math.sign(z - b.z) || 1, curl = fin ? Math.sign(z - b.z || 1) * this.dir(p.team) * (.80 + (p.A.style === 'Curler' ? .12 : 0)) : this.gauss() * .10 + (Math.abs(b.z) > 3 ? -side * .12 * this.dir(p.team) : 0), c = -curl * t * .5;
    let a = Math.atan2(z - b.z, aim.x - b.x) + c; this.release(p, Math.cos(a) * v, clamp((y - b.y) / Math.max(t, .1) + G * t / 2, -8, 8), Math.sin(a) * v, curl); if (how === 'overhead') b.vx *= .88, b.vz *= .88; b.shot = { by: p.id, t0: this.time, how, id: this.time }; this.stats[p.team].shots++; this.emit('shot', { power, how, p: p.id });
  }
  pickMate(p, mx, mz) { // who does the player mean?
    let best = null, bs = 1e9; const l = hyp(mx, mz), a = l > .2 ? Math.atan2(mz, mx) : p.face;
    for (const m of this.mates(p)) { if (m.gk && l < .2) continue; let q = Math.atan2(m.z - p.z, m.x - p.x) - a; q = Math.abs(Math.atan2(Math.sin(q), Math.cos(q))); const s = q * 5.5 + dist(p, m) * .22 + this.block(p, m) * 1.6 + (m.gk ? 3 : 0); if (s < bs) { bs = s; best = m; } } return best;
  }
  block(a, m) { // 0 = clear lane, 1 = blocked
    const dx = m.x - a.x, dz = m.z - a.z, D = hyp(dx, dz) || 1; let w = 0; for (const o of this.foes(a.team)) { const t = clamp(((o.x - a.x) * dx + (o.z - a.z) * dz) / (D * D), 0, 1); if (t < .06) continue; const d = hyp(o.x - a.x - dx * t, o.z - a.z - dz * t), r = .55 + D * t * .13; w = Math.max(w, clamp(1.35 - d / r, 0, 1)); } return w; }
  space(m, mx = 0, mz = 0) { // best spot ahead of a team-mate where he beats everyone to the ball
    const d = this.dir(m.team); let best = null, bs = -9; for (const r of [2.6, 3.8, 5.2]) for (const a of [-.7, -.35, 0, .35, .7]) { const ux = d * Math.cos(a), uz = Math.sin(a), x = m.x + ux * r, z = m.z + uz * r; if (Math.abs(x) > L - 1 || Math.abs(z) > W - .8) continue; const t = r / 5.1; let e = 9; for (const o of this.foes(m.team)) e = Math.min(e, (hyp(o.x - x, o.z - z) - .4) / (o.gk ? 5.6 : 5.1)); const s = Math.min(e - t, 1.1) + d * (x - m.x) * .06 - Math.abs(z) * .02 + (ux * mx + uz * mz) * .22; if (s > bs) { bs = s; best = { x, z, t, m: e - t }; } } return best && { ...best, s: bs }; }
  chip(p) { if (this.ball.owner !== p || p.act || p.hold) return; const d = this.dir(p.team), z = clamp(p.z * .25, -1.2, 1.2); p.charge = 0; p.act = { type: 'pass', t: 0, hit: .10, dur: .40, face: Math.atan2(z - p.z, d * L - p.x), lock: true, brake: 4, fn: () => { const b = this.ball; if (b.owner !== p) return; const D = hyp(d * L - b.x, z - b.z), v = clamp(D * 1.0, 5, 8.8), t = D / v, a = Math.atan2(z + this.gauss() * .4 - b.z, d * L - b.x); this.release(p, Math.cos(a) * v, clamp((1.42 - b.y) / t + G * t / 2, 4, 11), Math.sin(a) * v); b.shot = { by: p.id, t0: this.time, how: 'chip', id: this.time }; this.stats[p.team].shots++; this.emit('shot', { power: .2, how: 'chip', p: p.id }); } }; }
  skill(p, mx, mz) { // body feint, ball roll, drag-back or a knock into space, chosen by the stick
    const b = this.ball; if (b.owner !== p || p.act || p.hold || p.skCool > 0 || p.stam < .08) return; const l = hyp(mx, mz); let q = l > .3 ? Math.atan2(mz, mx) - p.face : 0; q = Math.atan2(Math.sin(q), Math.cos(q)); p.stam = Math.max(0, p.stam - .10); p.charge = 0; const good = p.A.dri + (p.A.style === 'Quick feet' ? 8 : 0); let kind;
    if (p.sprint && Math.abs(q) < .8) { kind = 'knock'; const v = hyp(p.vx, p.vz) + 3.3; this.release(p, Math.cos(p.face) * v, .5, Math.sin(p.face) * v); p.cool = .24; b.to = p; b.mine = p; p.boost = .7; p.skCool = .8; this.emit('skill', { p: p.id, kind }); return; }
    if (Math.abs(q) < .7) { kind = 'feint'; const s = this.rnd() < .5 ? 1 : -1; p.act = { type: 'skill', clip: 'feint', t: 0, dur: .36, hit: .24, lock: false, soft: 1, fn: () => { let n = null, nd = 2.4; for (const o of this.foes(p.team)) { const D = dist(o, p); if (D < nd) { nd = D; n = o; } } let side = s; if (n) { const q = Math.atan2(n.z - p.z, n.x - p.x) - p.face, w = Math.atan2(Math.sin(q), Math.cos(q)); side = Math.abs(w) > .15 ? -Math.sign(w) : s; } if (Math.abs(p.z) > W - 1.6) side = -Math.sign(p.z) * this.dirz(p); const a = p.face + side * .72; p.vx = Math.cos(a) * 4.7; p.vz = Math.sin(a) * 4.7; p.face = p.face + side * .4; p.boost = .7; } }; }
    else if (Math.abs(q) < 2.2) { kind = 'roll'; const s = Math.sign(q), a = p.face + s * 1.25; p.act = { type: 'skill', clip: s < 0 ? 'rollL' : 'rollR', t: 0, dur: .30, hit: .22, lock: true, brake: .4, face: p.face, fn: () => { p.boost = .5; } }; p.vx = Math.cos(a) * 4.6; p.vz = Math.sin(a) * 4.6; }
    else { kind = 'drag'; const a = Math.atan2(mz, mx); p.act = { type: 'skill', clip: 'drag', t: 0, dur: .34, hit: .24, lock: true, brake: .5, face: a, fn: () => { p.boost = .5; } }; p.vx = Math.cos(a) * 2.4; p.vz = Math.sin(a) * 2.4; }
    p.skCool = .55; for (const o of this.foes(p.team)) { const D = dist(o, p); if (D < 2.1 && !o.gk && this.rnd() < clamp(.52 + (good - o.A.def) * .008 - (o.jockey ? .28 : 0), .12, .85)) o.fooled = .34 + this.rnd() * .16; } this.emit('skill', { p: p.id, kind }); }
  poke(p, a) { if (p.act || p.cool > 0) return; p.act = { type: 'poke', t: 0, dur: .42, lock: true, brake: 3.4, face: a }; const v = Math.max(3.4, hyp(p.vx, p.vz)); p.vx = Math.cos(a) * v; p.vz = Math.sin(a) * v; this.emit('poke', { p: p.id }); }
  pass(p, mx = 0, mz = 0, lob = false, mate = null, err = null, thru = false) {
    if (this.ball.owner !== p || p.act) return; const m = mate || this.pickMate(p, mx, mz); if (!m) return; const thr = !!p.hold; if (thr) thru = false; p.charge = 0; const e = (1.4 - (p.A.pas - 60) * .012) * (err ?? (p.team === 0 && this.o.human ? .22 : this.lvl(p).err * .5));
    p.act = { type: thr ? 'throw' : 'pass', t: 0, hit: thr ? .26 : .09, dur: thr ? .6 : .34, face: Math.atan2(m.z - p.z, m.x - p.x), lock: thr, brake: 5, soft: 1, fn: () => {
      const b = this.ball; if (b.owner !== p) return; const fwd = Math.cos(p.face) * this.dir(p.team); if (!p.gk && fwd > -.2) p.goT = 1.5;
      if (thru) { const q = this.space(m, mx, mz); if (q) { const x = q.x + this.gauss() * e, z = q.z + this.gauss() * e, D = hyp(x - b.x, z - b.z) || 1, k = this.g.drag, T = q.t + .12, blocked = this.block(p, { x, z }) > .7, v = clamp(D * k / (1 - Math.exp(-k * T)), 6.5, 15.5); if (blocked) { const t = .62 + D * .045; this.release(p, (x - b.x) / t, G * t / 2 + .1, (z - b.z) / t); } else this.release(p, (x - b.x) / D * v, .3, (z - b.z) / D * v); b.to = m; m.boost = .6; b.thru = this.time; b.aim = { x, z }; b.passed = true; this.stats[p.team].passes++; if (this.ctrl && p.team === 0 && !m.gk) { this.ctrl = m; m.buf = null; } this.emit('pass', { lob: blocked, thru: true }); return; } }
      let x = m.x, z = m.z, t = .5; for (let i = 0; i < 3; i++) { const D = hyp(x - b.x, z - b.z); t = lob ? .55 + D * .055 : Math.log(1 + this.g.drag * D / 4.2) / this.g.drag * .9; x = clamp(m.x + m.vx * t * .8, -L + .7, L - .7); z = clamp(m.z + m.vz * t * .8, -W + .5, W - .5); } x += this.gauss() * e; z += this.gauss() * e; const D = hyp(x - b.x, z - b.z) || 1, ux = (x - b.x) / D, uz = (z - b.z) / D;
      if (lob) { const v = D / t; this.release(p, ux * v * 1.02, (.35 - (thr ? 1.15 : b.y)) / t + G * t / 2, uz * v * 1.02); } else { const v = clamp(4.4 + this.g.drag * D, 6, 16); this.release(p, ux * v, thr ? 1.2 : .3, uz * v); }
      b.to = m; b.aim = { x, z }; b.passed = true; this.stats[p.team].passes++; if (this.ctrl && p.team === 0 && !m.gk) { this.ctrl = m; m.buf = null; } this.emit('pass', { lob, thr }); } };
  }
  slide(p, a) { if (p.act?.type === 'poke' && p.act.t < .16) p.act = null; if (p.act || p.cool > 0) return; const v = Math.max(5.2, hyp(p.vx, p.vz) + 1.7); p.act = { type: 'slide', t: 0, dur: .95, lock: true, brake: 2.6, face: a }; p.face = a; p.vx = Math.cos(a) * v; p.vz = Math.sin(a) * v; this.emit('slide', { p: p.id }); }
  acrobat(p, power, mz) { // ball in the air near an attacker: overhead kick, or a volley when facing goal
    const b = this.ball, d = this.dir(p.team), face = Math.cos(p.face) * d > .1, head = face && b.y > .95, front = face && !head, type = front ? 'kick' : head ? 'header' : 'overhead', hit = front ? .13 : head ? .22 : .34; b.vx = (p.x + d * -.05 - b.x) / hit; b.vz = (p.z - b.z) / hit; b.vy = ((front ? .7 : head ? 1.55 : 1.45) - b.y) / hit + G * hit / 2; b.curl = 0; b.last = p; b.to = p; b.shot = null; b.passed = false; const aim = this.aim(p, 0, mz, .55 + power * .3);
    p.act = { type, t: 0, hit, dur: front ? .52 : head ? .72 : 1.25, face: front || head ? Math.atan2(aim.z - p.z, aim.x - p.x) : d > 0 ? Math.PI : 0, lock: true, brake: 8, fn: () => { if (b.owner || hyp(b.x - p.x, b.z - p.z) > 1.1) return; b.owner = p; this.fire(p, aim, .75 + power * .25, .42, front ? 'volley' : head ? 'header' : 'overhead'); } }; for (const q of this.players) if (q !== p && !q.gk) q.cool = Math.max(q.cool, hit); this.emit('acro', { type }); return true; }
  canAcro(p) { const b = this.ball; return !b.owner && !p.act && p.cool <= 0 && b.y > .55 && b.y < 2.5 && hyp(b.x + b.vx * .2 - p.x, b.z + b.vz * .2 - p.z) < 1.25 && hyp(b.vx, b.vz) < 13 && this.dir(p.team) * p.x > L - 9.5; }
  // ------------------------------------------------ the person playing
  human(dt, I) {
    const b = this.ball; let p = this.ctrl, mx = I.mx || 0, mz = I.mz || 0; const mine = b.owner === p, ours = b.owner?.team === 0;
    const wants = (type, x = {}) => { p.buf = { type, mx, mz, until: this.time + .7, ...x }; }, L2 = hyp(mx, mz); this.press2 = !!I.press && b.owner?.team === 1;
    if (I.sw && !mine) { this.switchTo(); p = this.ctrl; }
    if (!mine && I.pass) { if (b.owner?.team === 1 || (!b.owner && b.to?.team !== 0)) { this.switchTo(); p = this.ctrl; } else if (!b.owner) wants('pass'); }
    p.want = { x: mx, z: mz }; p.look = null; p.sprint = !!I.sprint && L2 > .3 && (p.stam > .12 || (p.sprint && p.stam > .02)); p.shield = p.jockey = false;
    if (mine) {
      if (p.hold) { p.want = { x: 0, z: 0 }; if (L2 > .3) p.look = Math.atan2(mz, mx); if (I.pass || I.thru) this.pass(p, mx, mz); else if (I.lob || I.shootUp) this.pass(p, mx, mz, true); else if (this.time - p.hold > 6) this.pass(p, this.dir(0), 0, true); return; }
      if (p.act?.type === 'kick' && !p.act.done && I.shootDown) p.act.low = true;           // press again: driven low
      if (I.skill) return this.skill(p, mx, mz); if (I.pass) return this.pass(p, mx, mz); if (I.thru) return this.pass(p, mx, mz, false, null, null, true); if (I.lob) return I.mod ? this.chip(p) : this.pass(p, mx, mz, true);
      if (I.shoot && !p.act) p.charge = Math.min(1, p.charge + dt / .75); if (I.shootUp && p.charge > 0) return this.shoot(p, p.charge, mx, mz, { kind: I.fin ? 'finesse' : p.charge < .15 ? 'driven' : '' });
      if (I.mod && p.charge <= 0 && !p.act) { p.shield = true; let n = 9; p.foe = null; for (const o of this.foes(0)) { const q = dist(o, p); if (q < n) { n = q; p.foe = o; } } if (p.foe && n < 4) p.look = Math.atan2(p.z - p.foe.z, p.x - p.foe.x); }
    } else {
      p.charge = 0; const at = Math.atan2(b.z + b.vz * .12 - p.z, b.x + b.vx * .12 - p.x), d = hyp(b.x - p.x, b.z - p.z), coming = !b.owner && b.to?.team === 0;
      if (I.shootDown) { if (this.canAcro(p)) this.acrobat(p, .5, mz); else if (coming) wants('shoot', { power: .55 }); else if (!ours && !p.gk) this.poke(p, d < 2.4 ? at : L2 > .2 ? Math.atan2(mz, mx) : p.face); }
      else if (I.lob) { if (coming) wants('lob'); else if (!ours && !p.gk) this.slide(p, d < 2.8 ? at : L2 > .2 ? Math.atan2(mz, mx) : p.face); }
      else if (I.thru && coming) wants('thru');
      if (I.mod && !ours && !p.act) { p.jockey = true; p.look = Math.atan2(b.z - p.z, b.x - p.x); }
      if (p.buf) { p.buf.mx = mx; p.buf.mz = mz; }
      if (L2 < .15 && b.to === p && !b.owner) { p.m = null; const t = this.chaseTo(p); this.go(p, t.x, t.z, .15, b.mine === p || t.t > .6); } // no stick while a pass is coming: walk onto it
      if (p.gk && !b.owner && !b.to) this.switchTo();
    }
  }
  switchTo() { let best = null, bs = 1e9; const b = this.ball; for (const q of this.players) if (q.team === 0 && !q.gk && q !== this.ctrl) { const s = hyp(b.x + b.vx * .3 - q.x, b.z + b.vz * .3 - q.z) + (q.x > b.x + .5 ? 1.6 : 0) + (q.act ? 3 : 0); if (s < bs) { bs = s; best = q; } } if (best) { this.ctrl.charge = 0; this.ctrl = best; this.swT = this.time; this.emit('switch'); } }
  // ------------------------------------------------ AI
  chaseTo(p) { const b = this.ball; return b.thru && b.to === p && this.time - b.thru < 1.1 && hyp(b.aim.x - p.x, b.aim.z - p.z) > .8 ? { x: b.aim.x, z: b.aim.z, t: 9 } : p.m || this.meet(p); }
  meet(p, top = SPRINT) { // earliest point on the ball's path this player can reach
    const b = this.ball; let x = b.x, z = b.z, y = b.y, vx = b.vx, vz = b.vz, vy = b.vy; const h = .08; for (let t = 0; t < 2.4; t += h) { if (y < 1.2 && hyp(x - p.x, z - p.z) - .35 <= top * .92 * t) return { x, z, t }; if (y > R + .01 || vy > .7) { vy -= G * h; y += vy * h; if (y < R) { y = R; vy = vy < -.9 ? -vy * this.g.bounce : 0; } } else { const k = Math.exp(-this.g.drag * h); vx *= k; vz *= k; } x += vx * h; z += vz * h; if (Math.abs(x) > wallX) { x = Math.sign(x) * wallX; vx *= -.5; } if (Math.abs(z) > wallZ) { z = Math.sign(z) * wallZ; vz *= -.58; } } return { x, z, t: 2.4 + hyp(x - p.x, z - p.z) / top }; }
  go(p, x, z, stop = .25, sprint = false) { const dx = x - p.x, dz = z - p.z, d = hyp(dx, dz); if (d < stop) { p.want = { x: 0, z: 0 }; p.sprint = false; } else { const k = Math.min(1, d / .9); p.want = { x: dx / d * k, z: dz / d * k }; p.sprint = sprint && p.stam > .15 && d > 1; } }
  plan() { // once per tick: who chases, who presses
    const b = this.ball; this.chase = [null, null]; for (const t of [0, 1]) { let bt = 1e9; for (const p of this.players) { if (p.team !== t || p.gk || p.act?.lock) continue; let s; if (b.owner) s = dist(p, b.owner) + (this.dir(t) * (p.x - b.owner.x) > 0 ? 1.4 : 0); else { p.m = this.meet(p); s = p.m.t - (b.to === p ? .6 : 0); } if (this.chase0?.[t] === p) s -= .35; if (s < bt) { bt = s; this.chase[t] = p; } } } this.chase0 = this.chase;
    if (this.ctrl && b.owner?.team === 1 && this.pown !== 1 && this.chase[0] && this.ctrl !== this.chase[0] && this.time - (this.swT || 0) > .5) { this.ctrl.charge = 0; this.ctrl = this.chase[0]; } this.pown = b.owner ? b.owner.team : -1; if (b.owner) this.had = b.owner.team; }
  ai(p, dt) {
    const b = this.ball, d = this.dir(p.team), v = this.lvl(p), o = b.owner; p.look = null; p.think -= dt; p.sprint = false; if (p.act?.lock) { p.want = { x: 0, z: 0 }; return; }
    if (this.kickT > 0 && this.kick !== p.team) { p.want = { x: 0, z: 0 }; return; }
    if (o === p) return this.onBall(p, dt); p.charge = 0;
    if (!o) { const mine = b.to && b.to.team === p.team && !b.to.gk ? b.to : this.chase[p.team], me = mine === p; if (this.o.human && p.team === 0 && this.ctrl === this.chase[0] && b.to !== p) return this.shape(p, true);
      if (me) { if (b.y > .9 && this.canAcro(p) && this.rnd() < dt * .8 * v.shoot) return this.acrobat(p, this.rnd() * .6, this.rnd() - .5); const m = this.chaseTo(p); return this.go(p, m.x, m.z, .05, m.t > .35); } return this.shape(p, (this.had ?? b.last?.team) === p.team); }
    if (o.team === p.team) return this.shape(p, true);
    // defending
    const press = this.chase[p.team] === p, helper = this.ctrl && p.team === 0 && this.ctrl === this.chase[0];
    let second = false; if (this.press2 && p.team === 0 && !press) { let n = null, nd = 1e9; for (const q of this.players) if (q.team === 0 && !q.gk && q !== this.ctrl) { const D = dist(q, o); if (D < nd) { nd = D; n = q; } } second = n === p; }
    if ((second || press) && !o.hold && !(!second && this.ctrl && p.team === 0 && this.ctrl === this.chase[0])) {
      const gx = -d * L - o.x, gz = -o.z * .7, l = hyp(gx, gz) || 1, D = dist(p, o), k = D > 2.2 ? .9 : .42; const tx = b.x + o.vx * .16 + gx / l * k, tz = b.z + o.vz * .16 + gz / l * k; this.go(p, tx, tz, .08, D > 1.6); if (D < 2.4) p.look = Math.atan2(b.z - p.z, b.x - p.x);
      if (p.think <= 0) { p.think = v.think; const q = hyp(b.x - p.x, b.z - p.z); if (q < .95 && this.rnd() < v.steal * .16) this.poke(p, Math.atan2(b.z + b.vz * .1 - p.z, b.x + b.vx * .1 - p.x)); else if (q > .9 && q < 1.75 && this.rnd() < v.slide * .30 * (hyp(o.vx, o.vz) > 3 ? 1.4 : .5)) this.slide(p, Math.atan2(b.z + b.vz * .16 - p.z, b.x + b.vx * .16 - p.x)); } return; }
    // mark the most dangerous free opponent, goal side
    const free = this.players.filter(q => q.team !== p.team && !q.gk && q !== o), mates = this.players.filter(q => q.team === p.team && !q.gk && q !== this.chase[p.team]); free.sort((a, c) => d * (a.x - c.x)); mates.sort((a, c) => d * (a.x - c.x)); const m = free[Math.max(0, mates.indexOf(p))] || o; const deep = p.role === 'defender' ? .42 : .22;
    let tx = lerp(m.x, -d * L, deep), tz = lerp(m.z, 0, deep * .8); tx = lerp(tx, b.x, .12); tz = lerp(tz, b.z, .16); if (d * tx > d * m.x - .5) tx = m.x - d * .6; { const q = hyp(tx - b.x, tz - b.z); if (q < 1.9 && q > .01) { tx = b.x + (tx - b.x) / q * 1.9; tz = b.z + (tz - b.z) / q * 1.9; } } this.drift(p, tx, tz, dist(p, { x: tx, z: tz }) > 3); this.room(p, 2.0); }
  drift(p, x, z, sprint) { // off the ball: hold your ground until it is worth moving, and watch the ball while you shuffle
    const b = this.ball, D = hyp(x - p.x, z - p.z), v = hyp(p.vx, p.vz); p.settled = p.settled ? D < 1.25 : D < .32; if (p.settled) { p.want = { x: 0, z: 0 }; p.sprint = false; } else this.go(p, x, z, .15, sprint);
    p.watch = p.watch ? D < 3.4 || p.settled : D < 1.6 || p.settled; if (p.watch && v < 3) { p.look = Math.atan2(b.z - p.z, b.x - p.x); if (!p.settled) { const l = hyp(p.want.x, p.want.z); if (l > .56) { p.want.x *= .56 / l; p.want.z *= .56 / l; } } } }
  room(p, r = 2.7) { if (p.settled) return;  // ease away from team-mates and from the scrum
    let x = p.want.x, z = p.want.z; for (const m of this.mates(p)) { if (m.gk) continue; const d = dist(p, m); if (d < r && d > .01) { const k = (1 - d / r) * 1.1; x += (p.x - m.x) / d * k; z += (p.z - m.z) / d * k; } } const l = hyp(x, z); if (l > 1) { x /= l; z /= l; } if (l > .12) p.want = { x, z }; }
  shape(p, att) {
    if (att && p.goT > 0 && this.ball.owner && this.ball.owner !== p && this.ball.owner.team === p.team) { const d = this.dir(p.team), z = clamp(p.z + (p.z > this.ball.z ? .8 : -.8), -6.6, 6.6); if (d * p.x < 10) { this.go(p, clamp(p.x + d * 5, -11, 11), z, .3, true); this.room(p); return; } p.goT = 0; } // give and go
    const b = this.ball, d = this.dir(p.team), r = ROLES[p.i]; p.spotT -= 1 / 60; if (!p.spot || p.spotT <= 0) {
      p.spotT = 1.1 + this.rnd() * .9; const was = p.spot; const bx = clamp(r.x + d * b.x * .72 + (att ? 3.2 : -.4), -10.2, 10.8), side = p.role === 'winger' ? (b.z * d > .8 ? -1 : b.z * d < -.8 ? 1 : Math.sign(r.z)) : p.role === 'striker' ? (b.z * d > .8 ? .35 : b.z * d < -.8 ? -.35 : .4) : -.15 * Math.sign(b.z * d || 1); let best = null, bs = -1e9;
      const base = { x: d * bx, z: d * side * 4.6 }; for (let i = 0; i < 10; i++) { const q = i === 9 ? was || base : i ? { x: clamp(base.x + (this.rnd() - .5) * 5, -11.6, 11.6), z: clamp(base.z + (this.rnd() - .5) * 4.4, -7, 7) } : base; let s = -hyp(q.x - base.x, q.z - base.z) * .32 - dist(p, q) * .10; if (att) { let n = 9; for (const o of this.foes(p.team)) n = Math.min(n, dist(o, q)); s += Math.min(n, 3.2) * .9 - this.block({ x: b.x, z: b.z, team: p.team }, q) * 1.7 + d * q.x * .05 + (i === 9 ? .9 : 0); for (const m of this.mates(p)) if (!m.gk) s -= clamp(3.4 - dist(m, q), 0, 3.4) * .7; } if (s > bs) { bs = s; best = q; } } p.spot = best; }
    const far = dist(p, p.spot); const own = this.ball.owner; if (own && own.team === p.team && dist(p, own) < 2.6) p.spotT = Math.min(p.spotT, .35); this.drift(p, p.spot.x, p.spot.z, far > 4 || (att && p.role === 'striker' && far > 2.2)); this.room(p); }
  onBall(p, dt) {
    const v = this.lvl(p), d = this.dir(p.team), foes = this.foes(p.team); let near = 9, nf = null; for (const o of foes) { const q = dist(o, p); if (q < near) { near = q; nf = o; } }
    if (p.act) return; if (near < 1.35 && p.skCool <= 0 && p.stam > .3 && nf && !nf.gk && d * (nf.x - p.x) > -.2 && this.rnd() < dt * (1.1 + (p.A.dri - 70) * .05) * v.shoot) { const s = p.z > nf.z ? 1 : -1, r = this.rnd(); return r < .45 ? this.skill(p, Math.cos(p.face + s * d * 1.3), Math.sin(p.face + s * d * 1.3)) : this.skill(p, Math.cos(p.face), Math.sin(p.face)); } const gx = d * L - p.x, dg = hyp(gx, p.z);
    if (p.think <= 0) { p.think = v.think * (.7 + this.rnd() * .6); let held = this.time - p.got, best = .42 + (near > 2.4 ? .26 : 0) + (near > 1.0 ? clamp(1.5 - held, 0, 1.5) * .42 : clamp(.5 - held, 0, .5) * .3), what = null, thru = false;
      if (dg < 11.8 && Math.abs(p.z) < 6.6) { const cl = 1 - this.block(p, { x: d * L, z: clamp(p.z * .3, -1.4, 1.4) }) * .65, an = Math.abs(gx) / dg, s = clamp((12.6 - dg) / 6.0, 0, 1.25) * cl * an * v.shoot + this.gauss() * .10; if (s > best) { best = s; what = 'shoot'; } }
      for (const m of this.mates(p)) { if (m.gk && near > 1.2) continue; const D = dist(p, m); if (D < 2 || D > 15) continue; const bl = this.block(p, m); let op = 9; for (const o of foes) op = Math.min(op, dist(o, m)); const s = .16 + d * (m.x - p.x) * .062 + Math.min(op, 3) * .11 - bl * .66 + (near < 1.3 ? .24 : 0) - (m.gk ? .5 : 0) + this.gauss() * .10 * (1 + v.err); if (s > best) { best = s; what = m; thru = false; } if (!m.gk && d * (m.x - p.x) > -2.5) { const q = this.space(m); if (q && q.m > .12) { const s2 = .20 + d * (q.x - p.x) * .058 + q.m * .30 - this.block(p, q) * .45 + (near < 1.3 ? .16 : 0) + this.gauss() * .10 * (1 + v.err); if (s2 > best) { best = s2; what = m; thru = true; } } } }
      if (this.kickT > 0 && !what) what = this.mates(p).find(m => m.role === 'winger');
      if (what === 'shoot') { const g = this.players[(1 - p.team) * 4 + 3], s = g.z > .15 ? -1 : g.z < -.15 ? 1 : this.rnd() < .5 ? 1 : -1, r = this.rnd(); return this.shoot(p, clamp(.25 + dg * .045 + this.gauss() * .2, .1, .95), 0, s, { kind: Math.abs(p.z) > 1.6 && dg > 5 && r < .15 + (p.A.sho - 70) * .015 ? 'finesse' : dg < 7 && r > .82 ? 'driven' : '' }); }
      if (what) return this.pass(p, 0, 0, !thru && this.block(p, what) > .55 && dist(p, what) > 5, what, null, thru); }
    // dribble: goalwards, bending round whoever is in the way
    let ax = gx / dg * (dg > 3 ? 1 : .4), az = -p.z / dg * (Math.abs(gx) < 7 ? .9 : .25); for (const o of foes) { const dx = o.x - p.x, dz = o.z - p.z, D = hyp(dx, dz); if (D < 3 && dx * d > -.7) { const w = (3 - D) / 3, s = Math.sign(p.z - o.z + (p.id % 2 ? .1 : -.1)) || 1; az += s * w * 1.5; ax -= d * w * (D < 1.1 ? .7 : .25); } } if (Math.abs(p.z) > 6.8) az -= Math.sign(p.z) * 1.2; const l = hyp(ax, az) || 1; p.want = { x: ax / l, z: az / l }; p.sprint = p.stam > .3 && near > 2.2; }
  wait(p, v) { const b = this.ball, id = b.shot?.id ?? -1; if (p.rid !== id) { p.rid = id; p.rt = v.react * (.75 + this.rnd() * 1.25) * (b.shot?.how === 'finesse' ? 1.25 : b.shot?.how === 'chip' ? 2.6 : 1); } return p.rt; } // reaction differs from shot to shot
  keeper(p, dt) {
    const b = this.ball, d = this.dir(p.team), v = this.lvl(p), gx = -d * L; p.sprint = false; p.look = Math.atan2(b.z - p.z, b.x - p.x); p.charge = 0; if (p.act) { if (p.act.type === 'dive') p.want = { x: 0, z: 0 }; return; }
    if (b.owner === p) { p.want = { x: 0, z: 0 }; if (!p.hold) p.hold = this.time; p.look = d > 0 ? 0 : Math.PI; if (this.time - p.hold > .95) { let best = null, bs = -9; for (const m of this.mates(p)) { let op = 9; for (const o of this.foes(p.team)) op = Math.min(op, dist(o, m)); const s = Math.min(op, 4) * .5 - this.block(p, m) * 1.4 - Math.abs(dist(p, m) - 7) * .08 + this.rnd() * .5; if (s > bs) { bs = s; best = m; } } this.pass(p, 0, 0, dist(p, best) > 7.5 || this.block(p, best) > .4, best); } return; }
    if (b.shot?.how === 'chip' && !b.owner && Math.abs(p.x) < L - .9 && b.y > .9) { const late = b.free > this.wait(p, v); p.want = { x: late ? -d * .62 : 0, z: 0 }; return; } // caught off his line: he has to back-pedal
    // a shot is coming
    if (!b.owner && b.vx * d < -5) { const t = (p.x - b.x) / b.vx; if (t > 0 && t < 1.1) { const z = b.z + b.vz * t + (b.curl * b.vx * t * t) / 2 * .15, y = b.y + b.vy * t - G * t * t / 2; if (Math.abs(z) < goalW + .45 && y < goalH + .35 && b.free > this.wait(p, v)) { const dz = z - p.z; if (Math.abs(dz) > .42 && t < .62) { const side = Math.sign(dz), need = Math.abs(dz) - .62; p.act = { type: 'dive', side, t: 0, dur: 1.15, lock: true, brake: 2.6, face: Math.atan2(0, d) }; p.vx = 0; p.vz = side * clamp(need / Math.max(.12, t * .85), .4, 4.5); this.emit('dive', { p: p.id }); return; } this.go(p, p.x, z, .06, true); return; } } }
    // sweep up loose balls near goal
    const near = hyp(b.x - gx, b.z); if (!b.owner && near < 5 && hyp(b.vx, b.vz) < 9) { const m = this.meet(p, RUN); let e = 9; for (const o of this.foes(p.team)) if (!o.gk) e = Math.min(e, (o.m || this.meet(o)).t); if (m.t < e - .1 || near < 1.8) return this.go(p, m.x, m.z, .05, true); }
    // otherwise cut down the angle
    const o = b.owner; let out = clamp(.45 + near * .07, .45, 1.5); if (o && o.team !== p.team && near < 4.6) { let cover = false; for (const m of this.mates(p)) if (dist(m, o) < 1.6 && d * (m.x - o.x) < .3) cover = true; if (!cover) out = Math.min(near - .6, 2.4); } const l = near || 1, tx = gx + (b.x - gx) / l * out, tz = clamp(b.z / l * out * 1.12, -goalW + .35, goalW - .35); this.go(p, tx, tz, .07, false); }
}
// the net stops holding the ball once a new kick-off starts
const k0 = Match.prototype.kickoff; Match.prototype.kickoff = function (t) { this.netted = false; for (const p of this.players) p.mood = null; k0.call(this, t); };
