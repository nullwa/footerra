'use strict'
// ================= audio =================
let AC = null,
  muted = false
function audio() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)()
    } catch (e) {}
  }
  if (AC && AC.state === 'suspended') AC.resume()
  if (AC && typeof sfxLoad === 'function') sfxLoad()
}
function noiseBuf(len) {
  const b = AC.createBuffer(1, AC.sampleRate * len, AC.sampleRate)
  const d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return b
}
function sKick(power = 1) {
  if (!AC || muted) return
  const t = AC.currentTime
  const o = AC.createOscillator(),
    g = AC.createGain()
  o.frequency.setValueAtTime(170, t)
  o.frequency.exponentialRampToValueAtTime(55, t + 0.12)
  g.gain.setValueAtTime(0.5 * Math.min(1, 0.4 + power * 0.6), t)
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.16)
  o.connect(g).connect(AC.destination)
  o.start(t)
  o.stop(t + 0.18)
  const n = AC.createBufferSource()
  n.buffer = noiseBuf(0.06)
  const ng = AC.createGain(),
    f = AC.createBiquadFilter()
  f.type = 'highpass'
  f.frequency.value = 1800
  ng.gain.setValueAtTime(0.18 * power, t)
  ng.gain.exponentialRampToValueAtTime(0.001, t + 0.05)
  n.connect(f).connect(ng).connect(AC.destination)
  n.start(t)
}
function sWhistle(long) {
  if (!AC || muted) return
  const t = AC.currentTime
  const n = long ? 3 : 1
  for (let i = 0; i < n; i++) {
    const st = t + i * 0.42,
      du = long && i === 2 ? 0.8 : 0.28
    const o = AC.createOscillator(),
      g = AC.createGain(),
      lfo = AC.createOscillator(),
      lg = AC.createGain()
    o.type = 'square'
    o.frequency.value = 2300
    lfo.frequency.value = 38
    lg.gain.value = 120
    lfo.connect(lg).connect(o.frequency)
    g.gain.setValueAtTime(0, st)
    g.gain.linearRampToValueAtTime(0.07, st + 0.02)
    g.gain.setValueAtTime(0.07, st + du - 0.05)
    g.gain.linearRampToValueAtTime(0, st + du)
    o.connect(g).connect(AC.destination)
    o.start(st)
    lfo.start(st)
    o.stop(st + du)
    lfo.stop(st + du)
  }
}
function sCheer() {
  if (!AC || muted) return
  const t = AC.currentTime
  const n = AC.createBufferSource()
  n.buffer = noiseBuf(2.2)
  const f = AC.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = 1100
  f.Q.value = 0.6
  const g = AC.createGain()
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(0.32, t + 0.25)
  g.gain.exponentialRampToValueAtTime(0.001, t + 2.1)
  n.connect(f).connect(g).connect(AC.destination)
  n.start(t)
}
function sWhoosh() {
  if (!AC || muted) return
  const t = AC.currentTime
  const n = AC.createBufferSource()
  n.buffer = noiseBuf(0.5)
  const f = AC.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.setValueAtTime(400, t)
  f.frequency.exponentialRampToValueAtTime(3000, t + 0.35)
  f.Q.value = 2
  const g = AC.createGain()
  g.gain.setValueAtTime(0.25, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.45)
  n.connect(f).connect(g).connect(AC.destination)
  n.start(t)
}


// ================= sampled sounds =================
// The clips in assets/sfx are baked into js/audio-data.js (tools/bake_sfx.py) so this works from file://.
// Each group has a few variants; a random one plays with a little pitch drift so repeats don't sound canned.
const SFX = { buf: {}, ready: false, last: {}, amb: null, ambG: null }
function sfxLoad() {
  if (SFX.ready || SFX.loading || !AC || !window.SFX_DATA) return
  SFX.loading = true
  const names = Object.keys(SFX_DATA)
  let left = names.length
  for (const n of names) {
    const bin = atob(SFX_DATA[n]),
      u8 = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i)
    const done = () => {
      if (--left === 0) {
        SFX.ready = true
        ambStart()
      }
    }
    AC.decodeAudioData(u8.buffer, (b) => ((SFX.buf[n] = b), done()), done)
  }
}
function variants(group) {
  const out = []
  for (const k of [group, group + '2', group + '3', group + '4']) if (SFX.buf[k]) out.push(SFX.buf[k])
  return out
}
// play one variant of a group; returns false when no sample is available (caller falls back to synth)
function sfx(group, vol = 1, opts = {}) {
  if (!AC || muted) return true
  const vs = SFX.ready && variants(group)
  if (!vs || !vs.length) return false
  const now = AC.currentTime,
    gap = opts.gap ?? 0.06
  if (now - (SFX.last[group] || -9) < gap) return true
  SFX.last[group] = now
  const src = AC.createBufferSource(),
    g = AC.createGain()
  src.buffer = vs[(Math.random() * vs.length) | 0]
  src.playbackRate.value = (opts.rate || 1) * (1 + (Math.random() - 0.5) * (opts.drift ?? 0.08))
  g.gain.value = vol
  src.connect(g).connect(AC.destination)
  src.start(now + (opts.delay || 0))
  return true
}
// one of several differently-named clips (kid voices)
function voice(names, vol = 0.5, delay = 0) {
  if (!AC || muted || !SFX.ready) return
  const now = AC.currentTime
  if (now - (SFX.last.voice || -9) < 0.5) return
  const n = names[(Math.random() * names.length) | 0]
  if (!SFX.buf[n]) return
  SFX.last.voice = now
  const src = AC.createBufferSource(),
    g = AC.createGain()
  src.buffer = SFX.buf[n]
  src.playbackRate.value = 0.95 + Math.random() * 0.15
  g.gain.value = vol
  src.connect(g).connect(AC.destination)
  src.start(now + delay)
}
// park air: a quiet loop under the match, silent on title/menu/pause or when muted
function ambStart() {
  if (SFX.amb || !SFX.buf.parkAir) return
  SFX.ambG = AC.createGain()
  SFX.ambG.gain.value = 0
  SFX.amb = AC.createBufferSource()
  SFX.amb.buffer = SFX.buf.parkAir
  SFX.amb.loop = true
  SFX.amb.connect(SFX.ambG).connect(AC.destination)
  SFX.amb.start()
}
setInterval(() => {
  if (AC && !SFX.ready) sfxLoad()
  if (!SFX.ambG) return
  const st = typeof game !== 'undefined' ? game.state : 'title'
  const on = !muted && (st === 'play' || st === 'kickoff' || st === 'goal' || st === 'end')
  SFX.ambG.gain.setTargetAtTime(on ? 0.35 : 0, AC.currentTime, 0.4)
}, 250)

// ================= audio listens to the core =================
Bus.on('kick', (e) => {
  if (e.kind === 'slide') return
  sfx('kick', 0.55 + 0.45 * e.power, { rate: 1.08 - 0.15 * e.power }) || sKick(e.power)
})
Bus.on('shoot', (e) => {
  if (e.power > 0.72 || e.bike) sfx('perfect', 0.8, { gap: 0 })
  if (e.power > 0.6 && Math.random() < 0.6) voice(['effort', 'effort2', 'effort3', 'effort4'], 0.45)
})
Bus.on('trap', (e) => {
  if (e.speed < 4) return
  if (e.steal) sfx('steal', 0.7) || sKick(0.3)
  else sfx('trap', 0.35 + Math.min(0.4, e.speed / 50))
})
Bus.on('tackle', (e) => {
  sfx('steal', 0.8, { gap: 0.15 }) || sKick(e.kind === 'slide' ? 0.5 : 0.3)
  if (e.won && Math.random() < 0.5) voice(['aha', 'whoop'], 0.4, 0.1)
})
Bus.on('bounce', (e) => sfx('bounce', Math.min(0.7, 0.12 + e.v / 14), { gap: 0.08 }))
Bus.on('dash', (e) => sfx('dash', 0.32, { drift: 0.12 }))
Bus.on('woodwork', () => sfx('post', 0.85) || sKick(0.8))
Bus.on('save', (e) => {
  sfx('save', e.kind === 'parry' ? 0.85 : 0.6) || (e.kind === 'parry' && sKick(0.7))
  voice(['dismay', 'frustrated'], 0.4, 0.15)
})
Bus.on('miss', (e) => voice(e.woodwork ? ['dismay', 'frustrated'] : ['frustrated', 'dismay', 'aha'], 0.4, 0.2))
Bus.on('whistle', (e) => sWhistle(e.long))
Bus.on('goal', (e) => {
  sfx('net', 0.9, { gap: 0 })
  if (!sfx('goal', 0.55, { gap: 0, drift: 0, delay: 0.12 })) sCheer()
  voice(e.ownGoal ? ['giggle', 'dismay'] : ['woohoo', 'whoop', 'giggle'], 0.6, 0.35)
})
Bus.on('bicycleKick', (e) => {
  if (e.phase === 'windup') {
    sWhoosh()
    voice(['effort3', 'effort4'], 0.5)
  }
})
// UI: menu clicks
document.addEventListener('click', (ev) => {
  if (ev.target.closest && ev.target.closest('button, .opt, .ib, [data-act]')) sfx('select', 0.35, { gap: 0.05, drift: 0.02 })
})
