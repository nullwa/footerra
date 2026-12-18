'use strict'
// ================= light modes: day → golden hour → dusk → night =================
// One preset per mode. Switching tweens every value over LOOK_FADE seconds (the sun sinks, lamps warm up, stars come out).
// Switching also resets sun angle and warmth to the preset; the dev drawer can then fine-tune them.
const LOOKS = {
  day: {
    sunAngle: 50,
    warmth: 0.35,
    sun: [0xfff2dc, 1.2],
    hemi: [0xcfe6ff, 0x7e8a50, 0.55],
    rim: 0.3,
    sky: [0x1a62c4, 0x4aa6e6, 0xa9d6ee, 0xeee6cc],
    glow: 0xffc780,
    fog: 0xdfe6e2,
    clouds: 0xffffff,
    lamps: 0.2,
    festoon: 0.45,
    stars: 0,
    moon: 0,
    lights: 0,
    windows: 0,
    night: 0,
  },
  golden: {
    sunAngle: 22,
    warmth: 1.0,
    sun: [0xffc483, 1.12],
    hemi: [0xc4dcff, 0x8a7a44, 0.5],
    rim: 0.45,
    sky: [0x1f68c6, 0x5cb0e6, 0xcfe0e6, 0xffd2a0],
    glow: 0xffc780,
    fog: 0xf0dcb8,
    clouds: 0xfff6ea,
    lamps: 0.6,
    festoon: 1.0,
    stars: 0,
    moon: 0,
    lights: 0,
    windows: 0.15,
    night: 0,
  },
  dusk: {
    sunAngle: 7,
    warmth: 1.35,
    sun: [0xff9a5c, 0.9],
    hemi: [0x9ea8e6, 0x6a4a52, 0.55],
    rim: 0.6,
    sky: [0x2c3f88, 0x8c80c4, 0xff9f80, 0xff7d5a],
    glow: 0xffa070,
    fog: 0xd9a28c,
    clouds: 0xffb9a4,
    lamps: 1.8,
    festoon: 2.4,
    stars: 0.25,
    moon: 0,
    lights: 0.35,
    windows: 0.7,
    night: 0.15,
  },
  // moonlight does the sun's job (cool, still casting shadows); lamps and floodlights warm the pitch
  night: {
    sunAngle: 34,
    warmth: 0.15,
    sun: [0x8fa6ff, 0.3],
    hemi: [0x2a3670, 0x12161f, 0.32],
    rim: 0.45,
    sky: [0x060c26, 0x15255c, 0x2c3c78, 0x34406e],
    glow: 0xb8c8ff,
    fog: 0x1c2444,
    clouds: 0x56608e,
    lamps: 3.2,
    festoon: 3.6,
    stars: 1,
    moon: 1,
    lights: 1,
    windows: 1.2,
    night: 1,
  },
}
const LOOK_ORDER = ['day', 'golden', 'dusk', 'night']
const LOOK_FADE = 1.6
// the moon rises above the town, up and to the left
const MOON_DIR = new THREE.Vector3(-0.45, 0.32, -0.83).normalize()

// every tweened value: [read current, write, make an empty Color for colour channels]
const _lc = () => new THREE.Color()
const LOOK_CH = {
  sun: [(o) => o.copy(sun.color), (v) => sun.color.copy(v), _lc],
  sunI: [() => sun.intensity, (v) => (sun.intensity = v)],
  hemiS: [(o) => o.copy(hemi.color), (v) => hemi.color.copy(v), _lc],
  hemiG: [(o) => o.copy(hemi.groundColor), (v) => hemi.groundColor.copy(v), _lc],
  hemiI: [() => hemi.intensity, (v) => (hemi.intensity = v)],
  rim: [() => rim.intensity, (v) => (rim.intensity = v)],
  skyT: [(o) => o.copy(sky.material.uniforms.top.value), (v) => sky.material.uniforms.top.value.copy(v), _lc],
  skyM: [(o) => o.copy(sky.material.uniforms.mid.value), (v) => sky.material.uniforms.mid.value.copy(v), _lc],
  skyL: [(o) => o.copy(sky.material.uniforms.low.value), (v) => sky.material.uniforms.low.value.copy(v), _lc],
  skyB: [(o) => o.copy(sky.material.uniforms.bot.value), (v) => sky.material.uniforms.bot.value.copy(v), _lc],
  glow: [(o) => o.copy(sky.material.uniforms.glow.value), (v) => sky.material.uniforms.glow.value.copy(v), _lc],
  fog: [(o) => o.copy(scene.fog.color), (v) => scene.fog.color.copy(v), _lc],
  clouds: [(o) => o.copy(clouds.children[0].material.color), (v) => clouds.children.forEach((c) => c.material.color.copy(v)), _lc],
  lamps: [() => LAMP_MAT.emissiveIntensity, (v) => (LAMP_MAT.emissiveIntensity = v)],
  festoon: [() => (FESTOON ? FESTOON.material.color.r : 1), (v) => FESTOON && FESTOON.material.color.setScalar(v)],
  stars: [() => STARS.material.opacity, (v) => (STARS.material.opacity = v)],
  moon: [() => MOON.material.opacity, (v) => (MOON.material.opacity = v)],
  lights: [() => LOOK_STATE.lights, (v) => (LOOK_STATE.lights = v)],
  windows: [() => LOOK_STATE.windows, (v) => (LOOK_STATE.windows = v)],
  night: [() => LOOK_STATE.night, (v) => (LOOK_STATE.night = v)],
  sunAngle: [() => TUNE.sunAngle, (v) => (TUNE.sunAngle = v)],
  warmth: [() => TUNE.warmth, (v) => (TUNE.warmth = v)],
}
const LOOK_STATE = { lights: 0, windows: 0, night: 0, tween: null }
function lookTarget(P, resetTunables) {
  const c = (h) => new THREE.Color(h)
  const t = {
    sun: c(P.sun[0]),
    sunI: P.sun[1],
    hemiS: c(P.hemi[0]),
    hemiG: c(P.hemi[1]),
    hemiI: P.hemi[2],
    rim: P.rim,
    skyT: c(P.sky[0]),
    skyM: c(P.sky[1]),
    skyL: c(P.sky[2]),
    skyB: c(P.sky[3]),
    glow: c(P.glow),
    fog: c(P.fog),
    clouds: c(P.clouds),
    lamps: P.lamps,
    festoon: P.festoon,
    stars: P.stars,
    moon: P.moon,
    lights: P.lights,
    windows: P.windows,
    night: P.night,
  }
  if (resetTunables) {
    t.sunAngle = P.sunAngle
    t.warmth = P.warmth
  }
  return t
}
function writeLook(vals) {
  for (const k in vals) LOOK_CH[k][1](vals[k])
  for (const l of NIGHT_LIGHTS) l.intensity = LOOK_STATE.lights * l.userData.k
  for (const m of WINDOW_MATS) m.emissiveIntensity = LOOK_STATE.windows
  // the sky glow follows the sun by day and swings over to the moon at night
  const u = sky.material.uniforms
  u.sunDir.value
    .set(0.6, Math.max(0.04, Math.sin((TUNE.sunAngle * Math.PI) / 180) * 0.55), -0.78)
    .normalize()
    .lerp(MOON_DIR, LOOK_STATE.night)
    .normalize()
  MOON.position.copy(MOON_DIR).multiplyScalar(520)
}
// resetTunables = false (dev drawer fine-tuning, first load) applies at once; a mode switch fades
function applyLook(mode, resetTunables = true, instant = false) {
  const P = LOOKS[mode] || LOOKS.golden
  TUNE.sunMode = mode
  const to = lookTarget(P, resetTunables)
  if (instant || !resetTunables) {
    LOOK_STATE.tween = null
    writeLook(to)
  } else {
    const from = {}
    for (const k in to) {
      const ch = LOOK_CH[k]
      from[k] = ch[2] ? ch[0](ch[2]()) : ch[0]()
    }
    LOOK_STATE.tween = { from, to, t: 0 }
  }
  Bus.emit('look', { mode })
}
// called every frame by render()
function stepLook(dt) {
  const tw = LOOK_STATE.tween
  if (!tw) return
  tw.t = Math.min(1, tw.t + dt / LOOK_FADE)
  const k = tw.t * tw.t * (3 - 2 * tw.t),
    vals = {}
  for (const key in tw.to) {
    const a = tw.from[key],
      b = tw.to[key]
    vals[key] = typeof a === 'number' ? a + (b - a) * k : a.clone().lerp(b, k)
  }
  writeLook(vals)
  if (tw.t >= 1) {
    LOOK_STATE.tween = null
    Bus.emit('look', { mode: TUNE.sunMode, settled: true }) // lets the dev drawer save the faded-in values
  }
}
function cycleLook() {
  applyLook(LOOK_ORDER[(LOOK_ORDER.indexOf(TUNE.sunMode) + 1) % LOOK_ORDER.length])
}
