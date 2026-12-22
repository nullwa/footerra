import { Match, PITCH } from './sim.js'
function run(n, lv, human, bot) {
  const T = { g: [0, 0], shots: 0, saves: 0, passes: 0, done: 0, poss: [0, 0], tk: 0, goals: [], stuck: 0, how: {} }
  for (let i = 0; i < n; i++) {
    const m = new Match({ minutes: 3, level: lv, human, seed: i * 77 + 5 })
    let k = 0,
      st = 0
    while (m.phase !== 'over' && k++ < 60 * 600) {
      m.step(1 / 60, bot ? bot(m, k) : {})
      const b = m.ball
      for (const e of m.events) if (e.type === 'goal') T.how[e.own ? 'own' : e.how || 'shot'] = (T.how[e.own ? 'own' : e.how || 'shot'] || 0) + 1
      m.events.length = 0
      if (![b.x, b.y, b.z, ...m.players.flatMap((p) => [p.x, p.z, p.face])].every(Number.isFinite)) throw Error('NaN ' + i + ' ' + k)
      if (Math.abs(b.x) > 15 || Math.abs(b.z) > 9 || b.y > 12) throw Error('ball lost ' + JSON.stringify({ ...b, owner: b.owner?.id, last: { r: b.last.role, a: b.last.act?.type }, to: b.to?.id, ph: m.phase, n: m.netted }))
      if (m.phase === 'play' && !b.owner && Math.hypot(b.vx, b.vz) < 0.2) {
        st++
        if (st > 180) {
          T.stuck++
          st = 0
        }
      } else st = 0
    }
    if (m.phase !== 'over') throw Error('endless')
    T.g[0] += m.score[0]
    T.g[1] += m.score[1]
    T.goals.push(m.score.join('-'))
    m.stats.forEach((s, j) => {
      T.shots += s.shots
      T.saves += s.saves
      T.passes += s.passes
      T.done += s.done
      T.poss[j] += s.poss
      T.tk += s.tackles
    })
  }
  const f = (x) => +(x / n).toFixed(1)
  console.log(
    lv.join('/'),
    human ? 'human bot' : 'AI',
    { goals: T.g.map(f), shots: f(T.shots), conv: +((T.g[0] + T.g[1]) / T.shots).toFixed(2), saves: f(T.saves), passes: f(T.passes), acc: +(T.done / T.passes).toFixed(2), tackles: f(T.tk), poss: T.poss.map(f), stuck: T.stuck, how: T.how },
    T.goals.slice(0, 12).join(' ')
  )
}
let t = Date.now()
run(60, ['normal', 'normal'], false)
run(40, ['easy', 'easy'], false)
run(40, ['hard', 'hard'], false)
run(40, ['easy', 'hard'], false)
// a simple stand-in for a person: runs at goal, shoots in range, passes when crowded, chases when defending
const bot = (m, k) => {
  const p = m.ctrl,
    b = m.ball,
    I = {}
  const near = Math.min(...m.players.filter((q) => q.team && !q.gk).map((q) => Math.hypot(q.x - p.x, q.z - p.z)))
  if (b.owner === p) {
    I.mx = 1
    I.mz = -p.z * 0.12 + Math.sin(k / 40) * 0.4
    I.sprint = near > 2
    if (p.hold) {
      I.pass = k % 60 == 0
    } else if (p.x > 5.5) {
      I.mz = k % 200 < 100 ? 1 : -1
      I.shoot = true
      if (p.charge > 0.5) I.shootUp = true
    } else if (near < 1.3 && k % 20 == 0) I.pass = true
  } else {
    const x = b.x + b.vx * 0.3 - p.x - (b.owner ? 0.6 : 0),
      z = b.z + b.vz * 0.3 - p.z,
      l = Math.hypot(x, z) || 1
    I.mx = x / l
    I.mz = z / l
    I.sprint = l > 2
    if (b.owner?.team === 1 && l < 1.5 && k % 50 == 0) I.shootDown = true
    if (k % 150 == 0 && b.owner?.team === 1 && l > 4) I.pass = true
  }
  return I
}
for (const l of ['easy', 'normal', 'hard']) run(40, ['normal', l], true, bot)
console.log('ms', Date.now() - t)
