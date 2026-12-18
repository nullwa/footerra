'use strict'
// ================= light modes =================
// One preset per sun mode. Switching mode resets sun angle and warmth to the preset; the dev drawer can then fine-tune them.
const LOOKS = {
  day: {
    sunAngle: 50,
    warmth: 0.35,
    sun: [0xfff2dc, 1.2],
    hemi: [0xcfe6ff, 0x7e8a50, 0.55],
    rim: 0.3,
    sky: [0x1c6cc8, 0x5fb4e4, 0xcde6f0, 0xeee6cc],
    fog: 0xdfe6e2,
    clouds: 0xffffff,
    lamps: 0.2,
    festoon: 0.45,
  },
  golden: {
    sunAngle: 22,
    warmth: 1.0,
    sun: [0xffc483, 1.12],
    hemi: [0xc4dcff, 0x8a7a44, 0.5],
    rim: 0.45,
    sky: [0x2472c8, 0x7cc4e4, 0xffd7a8, 0xffc48e],
    fog: 0xf0dcb8,
    clouds: 0xfff0dc,
    lamps: 0.6,
    festoon: 1.0,
  },
  dusk: {
    sunAngle: 7,
    warmth: 1.35,
    sun: [0xff9a5c, 0.9],
    hemi: [0x9ea8e6, 0x6a4a52, 0.55],
    rim: 0.6,
    sky: [0x2c3f88, 0x8c80c4, 0xff9f80, 0xff7d5a],
    fog: 0xd9a28c,
    clouds: 0xffb9a4,
    lamps: 1.8,
    festoon: 2.4,
  },
}
const LOOK_ORDER = ['day', 'golden', 'dusk']

function applyLook(mode, resetTunables = true) {
  const P = LOOKS[mode] || LOOKS.golden
  TUNE.sunMode = mode
  if (resetTunables) {
    TUNE.sunAngle = P.sunAngle
    TUNE.warmth = P.warmth
  }
  sun.color.setHex(P.sun[0])
  sun.intensity = P.sun[1]
  hemi.color.setHex(P.hemi[0])
  hemi.groundColor.setHex(P.hemi[1])
  hemi.intensity = P.hemi[2]
  rim.intensity = P.rim
  const u = sky.material.uniforms
  u.top.value.setHex(P.sky[0])
  u.mid.value.setHex(P.sky[1])
  u.low.value.setHex(P.sky[2])
  u.bot.value.setHex(P.sky[3])
  u.sunDir.value.set(0.6, Math.max(0.04, Math.sin((TUNE.sunAngle * Math.PI) / 180) * 0.55), -0.78).normalize()
  scene.fog.color.setHex(P.fog)
  for (const c of clouds.children) c.material.color.setHex(P.clouds)
  LAMP_MAT.emissiveIntensity = P.lamps
  if (FESTOON) FESTOON.material.color.setScalar(P.festoon)
  Bus.emit('look', { mode })
}
function cycleLook() {
  applyLook(LOOK_ORDER[(LOOK_ORDER.indexOf(TUNE.sunMode) + 1) % LOOK_ORDER.length])
}
