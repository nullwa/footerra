'use strict'
// ================= constants =================
const L = 64,
  W = 40,
  GHW = 3.6,
  GH = 2.5,
  GRAV = 20,
  MATCH = 90
const BOX_D = 11,
  BOX_HW = 10
const TEAMS = [
  { shirt: '#1fa39a', dark: '#147a73', shorts: '#23303d', gk: '#f2c230', gkDark: '#b08a12' },
  { shirt: '#ef6b3b', dark: '#b84a22', shorts: '#f3e7d1', gk: '#7a5cd6', gkDark: '#5641a0' },
]
const SKINS = ['#f2c7a0', '#c98d62', '#8a5a3a', '#e8b48a', '#a86e46', '#f5d2b0', '#6e4428', '#d9a074']
const HAIRS = ['#2a1b12', '#e8c25a', '#7a3b17', '#141414', '#b8542a', '#3d2a1e', '#f0d488', '#1f1f2b']
const DIFF = [
  { name: 'SUNDAY KICKABOUT', speed: 0.8, react: 0.55, tackle: 0.5, err: 0.55, reach: 0.9, pass: 0.45, bike: 0.15 },
  { name: 'AFTER-SCHOOL DERBY', speed: 0.9, react: 0.35, tackle: 1.0, err: 0.35, reach: 1.25, pass: 0.65, bike: 0.4 },
  { name: 'NEIGHBOURHOOD LEGENDS', speed: 0.99, react: 0.2, tackle: 1.7, err: 0.2, reach: 1.6, pass: 0.85, bike: 0.7 },
]
const MATE = { speed: 0.93, react: 0.3, tackle: 1.0, err: 0.3, reach: 1.3, pass: 0.7, bike: 0.5 }
const P_SPEED = 7.4
// top running speed now, with TUNE.runSpeed applied (read live so the dev drawer slider works)
const pSpeed = () => P_SPEED * (typeof TUNE !== 'undefined' && TUNE.runSpeed ? TUNE.runSpeed : 1)

// ================= helpers =================
const $ = (id) => document.getElementById(id)
const clamp = (v, a, b) =>
  v < a ? a
  : v > b ? b
  : v
const lerp = (a, b, t) => a + (b - a) * t
const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
const hyp = Math.hypot
const d2 = (a, b) => hyp(a.x - b.x, a.y - b.y)
function norm(x, y) {
  const l = hyp(x, y) || 1
  return [x / l, y / l]
}
function segDist(px, py, ax, ay, bx, by) {
  const vx = bx - ax,
    vy = by - ay,
    l2 = vx * vx + vy * vy || 1
  const t = clamp(((px - ax) * vx + (py - ay) * vy) / l2, 0, 1)
  return hyp(px - ax - vx * t, py - ay - vy * t)
}


// ================= event bus =================
// The game core only ever emits; renderers, HUD, audio and the Rive adapter listen.
// Event names and payloads are the contract documented in docs/rive-migration.md.
const Bus = {
  _h: {},
  on(type, fn) {
    ;(this._h[type] ||= []).push(fn)
    return fn
  },
  off(type, fn) {
    this._h[type] = (this._h[type] || []).filter((f) => f !== fn)
  },
  emit(type, data = {}) {
    for (const f of this._h[type] || []) f(data)
    for (const f of this._h['*'] || []) f(type, data)
  },
}

// ================= live tunables =================
// Everything the dev drawer can change. Gameplay values are read every step; visual values are applied by the renderer.
const TUNE = {
  // game feel
  hitStopMs: 60, // impact freeze on hard shots, tackles and bicycle-kick contact
  slowMoSec: 0.55, // bicycle-kick slow motion, real seconds
  slowMoScale: 0.3, // time scale during slow motion
  bikeForgive: 1.0, // 1 = GDD window (0.95–3.7 m high, 2.5 m reach); >1 widens it
  goalSlowMo: 0.9, // real seconds of slow motion as the ball hits the net
  replaySec: 4.6, // extra goal-freeze time for the slow-motion replay; 0 turns the replay off. Pass, shoot or dash skips it
  // light and atmosphere
  sunMode: 'day', // 'day' | 'night'
  sunAngle: 34, // sun elevation in degrees
  warmth: 0.8, // 0 = neutral grade, 1 = golden, 1.5 = very warm
  cloudDrift: 1.0, // cloud and cloud-shadow speed
  cloudShadow: 0.35, // strength of drifting cloud shadows on the grass
  grassDensity: 1.0, // 0–1 share of 3D grass tufts drawn
  dapple: 1.0, // 0–1 strength of leaf shade and sun flecks under the trees
  strideRate: 1.12, // how fast the legs cycle for a given speed (higher = quicker, snappier steps)
  playerStyle: 2, // 0 = original primitive kids, 1 = Bicycle Kicks kids (bkkid.js), 2 = male/female player meshes (players.js)
  runSpeed: 0.78, // player top speed × 7.4 m/s (dashes add 50%); 1 = the original arcade pace
  playerHeight: 1.75, // player mesh height in metres (world units); the ball is 0.3 across
  ink: 0, // 0–1 strength of the screen-space ink line on scenery (off: clean 3D look; kids have their own outline)
  cameraAim: 2.3, // camera look-at height in metres: higher shows more sky and town, less near pitch
  cameraSide: 'near', // reserved for the Side toggle; only 'near' is built
}
