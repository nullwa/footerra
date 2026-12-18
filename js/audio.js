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


// ================= audio listens to the core =================
Bus.on('kick', (e) => sKick(e.power))
Bus.on('tackle', (e) => sKick(e.kind === 'slide' ? 0.5 : 0.3))
Bus.on('woodwork', () => sKick(0.8))
Bus.on('save', (e) => e.kind === 'parry' && sKick(0.7))
Bus.on('whistle', (e) => sWhistle(e.long))
Bus.on('goal', () => sCheer())
Bus.on('bicycleKick', (e) => e.phase === 'windup' && sWhoosh())
