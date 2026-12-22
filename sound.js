// Every sound is made on the fly, so there are no audio files to load.
let A = null,
  out = null,
  buf = null
export const snd = { on: true }
export function wake() {
  try {
    if (!A) {
      A = new (window.AudioContext || window.webkitAudioContext)()
      out = A.createGain()
      out.gain.value = 0.5
      out.connect(A.destination)
      buf = A.createBuffer(1, A.sampleRate * 2, A.sampleRate)
      const d = buf.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
      birds()
    }
    if (A.state === 'suspended') A.resume().catch(() => {})
  } catch (e) {
    A = null
  }
}
export function mute(m) {
  snd.on = !m
  if (out) out.gain.value = m ? 0 : 0.5
}
const env = (g, t, a, v, d) => {
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), t + a)
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d)
}
function tone(type, f0, f1, v, d, t0 = 0, a = 0.004) {
  if (!A || !snd.on) return
  const t = A.currentTime + t0,
    o = A.createOscillator(),
    g = A.createGain()
  o.type = type
  o.frequency.setValueAtTime(f0, t)
  o.frequency.exponentialRampToValueAtTime(f1, t + d)
  env(g, t, a, v, d)
  o.connect(g).connect(out)
  o.start(t)
  o.stop(t + d + a + 0.05)
}
function hiss(type, f, q, v, d, t0 = 0, a = 0.004, f1 = f) {
  if (!A || !snd.on) return
  const t = A.currentTime + t0,
    s = A.createBufferSource(),
    b = A.createBiquadFilter(),
    g = A.createGain()
  s.buffer = buf
  s.loop = true
  b.type = type
  b.Q.value = q
  b.frequency.setValueAtTime(f, t)
  b.frequency.exponentialRampToValueAtTime(f1, t + a + d)
  env(g, t, a, v, d)
  s.connect(b).connect(g).connect(out)
  s.start(t, Math.random())
  s.stop(t + d + a + 0.05)
}
export const play = {
  kick(p = 0.5) {
    tone('sine', 190 + p * 60, 48, 0.45 + p * 0.4, 0.13)
    hiss('lowpass', 1800, 0.7, 0.25 + p * 0.25, 0.05)
  },
  touch() {
    tone('sine', 150, 70, 0.1, 0.06)
  },
  bounce(v) {
    tone('sine', 130, 60, Math.min(0.35, v * 0.05), 0.09)
  },
  wall() {
    tone('triangle', 240, 110, 0.22, 0.1)
    hiss('bandpass', 700, 1, 0.15, 0.08)
  },
  post() {
    tone('triangle', 920, 860, 0.35, 0.5)
    tone('sine', 1830, 1770, 0.18, 0.35)
  },
  net() {
    hiss('highpass', 2600, 0.5, 0.3, 0.32, 0, 0.01)
  },
  tackle() {
    hiss('lowpass', 900, 0.6, 0.45, 0.18)
    tone('sine', 120, 50, 0.3, 0.12)
  },
  slide() {
    hiss('bandpass', 1500, 0.6, 0.2, 0.38, 0, 0.03, 600)
  },
  save() {
    tone('sine', 210, 80, 0.5, 0.12)
    hiss('lowpass', 1200, 0.6, 0.3, 0.08)
  },
  whistle(n = 1) {
    for (let i = 0; i < n; i++)
      for (let k = 0; k < 9; k++) {
        const l = i === n - 1 ? 1 : 0.55
        tone('square', 2350 + (k % 2) * 160, 2320 + (k % 2) * 160, 0.045, 0.032 * l, i * 0.32 + k * 0.036 * l, 0.003)
      }
  },
  cheer(v = 1) {
    for (let i = 0; i < 9; i++) {
      const f = 420 + Math.random() * 420,
        t = Math.random() * 0.35
      tone('sawtooth', f, f * (1.25 + Math.random() * 0.3), 0.022 * v, 0.7 + Math.random() * 0.8, t, 0.12)
    }
    hiss('bandpass', 1100, 0.6, 0.22 * v, 1.9, 0, 0.2, 800)
  },
  ooh() {
    for (let i = 0; i < 6; i++) {
      const f = 330 + Math.random() * 160
      tone('triangle', f, f * 0.72, 0.035, 0.7, Math.random() * 0.12, 0.08)
    }
  },
}
function birds() {
  setInterval(() => {
    if (!A || !snd.on || A.state !== 'running' || document.hidden || Math.random() < 0.45) return
    const f = 2600 + Math.random() * 1700,
      n = 2 + ((Math.random() * 4) | 0)
    for (let i = 0; i < n; i++) tone('sine', f * (1 + Math.random() * 0.2), f * (0.8 + Math.random() * 0.5), 0.012, 0.07, i * 0.12)
  }, 1700)
}
