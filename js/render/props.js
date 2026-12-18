'use strict'
// --- ball ---
const ballTex = canvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#fbfbfb'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#1c1c1c'
  const pent = (x, y, r, sx) => {
    g.beginPath()
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2
      g.lineTo(x + Math.cos(a) * r * sx, y + Math.sin(a) * r)
    }
    g.fill()
  }
  pent(w * 0.25, h * 0.5, 28, 1)
  pent(w * 0.75, h * 0.5, 28, 1)
  pent(w * 0.5, h * 0.22, 24, 1.4)
  pent(0, h * 0.22, 24, 1.4)
  pent(w, h * 0.22, 24, 1.4)
  pent(w * 0.5, h * 0.78, 24, 1.4)
  pent(0, h * 0.78, 24, 1.4)
  pent(w, h * 0.78, 24, 1.4)
  g.fillRect(0, 0, w, h * 0.06)
  g.fillRect(0, h * 0.94, w, h * 0.06)
  g.strokeStyle = 'rgba(0,0,0,.25)'
  g.lineWidth = 2
  for (let i = 0; i < 8; i++) {
    g.beginPath()
    g.moveTo((i * w) / 8, h * 0.06)
    g.lineTo((i * w) / 8 + 20, h * 0.94)
    g.stroke()
  }
})
// draw radius: 0.25 suits the chunky chibi kids, 0.17 the Bicycle Kicks kids, 0.15 the full-size players (TUNE.playerStyle)
const BR = [0.25, 0.17, 0.15][TUNE.playerStyle ?? 2] || 0.15 // draw radius, sized to the players
const ballM = ink(mesh(new THREE.SphereGeometry(BR, 28, 20), new THREE.MeshToonMaterial({ map: ballTex, gradientMap: gradTex })), 1.08)
scene.add(ballM)
const ballGlow = new THREE.Mesh(new THREE.SphereGeometry(BR * 1.7, 16, 12), new THREE.MeshBasicMaterial({ color: 0x7ff7ea, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }))
scene.add(ballGlow)
let ballPrev = null

// --- markers ---
const ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.8, 40), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.95, depthWrite: false }))
ring.rotation.x = -Math.PI / 2
scene.add(ring)
const ringFill = new THREE.Mesh(new THREE.CircleGeometry(0.62, 40), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.22, depthWrite: false }))
ringFill.rotation.x = -Math.PI / 2
scene.add(ringFill)
const arrow = ink(new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.32, 3), new THREE.MeshBasicMaterial({ color: 0xffd23f })), 1.25, 1)
arrow.rotation.x = Math.PI
scene.add(arrow)
const bikeRing = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 8, 32), new THREE.MeshBasicMaterial({ color: 0x5ff0dd, transparent: true, depthWrite: false }))
scene.add(bikeRing)
const _ax = new THREE.Vector3()
// soft additive glow discs: the selection ring under your kid and a pass-target ring under the receiver
const glowTex = canvasTex(128, 128, (g) => {
  const r = g.createRadialGradient(64, 64, 18, 64, 64, 64)
  r.addColorStop(0, 'rgba(255,255,255,0)')
  r.addColorStop(0.45, 'rgba(255,255,255,.9)')
  r.addColorStop(0.62, 'rgba(255,255,255,.35)')
  r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 128, 128)
})
function glowDisc(col, size) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshBasicMaterial({ map: glowTex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.6 })
  )
  m.rotation.x = -Math.PI / 2
  m.renderOrder = 2
  scene.add(m)
  return m
}
const ringGlow = glowDisc(0xffc93a, 2.6)
const targetGlow = glowDisc(0xfff1b0, 2.0)
const targetRing = new THREE.Mesh(
  new THREE.RingGeometry(0.5, 0.6, 32, 1, 0, Math.PI * 1.6),
  new THREE.MeshBasicMaterial({ color: 0xffe38a, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide })
)
targetRing.rotation.x = -Math.PI / 2
scene.add(targetRing)

// --- birds and butterflies ---
function wingGeo(w, l) {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -l * 0.5, 0, 0, l * 0.5, w, 0, 0], 3))
  g.computeVertexNormals()
  return g
}
const BIRDS = []
{
  const bm = new THREE.MeshBasicMaterial({ color: 0x2d2a33, side: THREE.DoubleSide, fog: false })
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group(),
      wl = new THREE.Mesh(wingGeo(-0.9, 0.35), bm),
      wr = new THREE.Mesh(wingGeo(0.9, 0.35), bm),
      bd = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 4), bm)
    bd.scale.set(1, 0.7, 2.2)
    g.add(wl, wr, bd)
    scene.add(g)
    BIRDS.push({ g, wl, wr, ph: rnd(6), r: rnd(14, 26), h: rnd(24, 34), cx: rnd(-30, 30), sp: rnd(0.12, 0.2) * (i % 2 ? 1 : -1), z: -W / 2 - rnd(40, 70) })
  }
}
const FLIES = []
{
  const cols = [0xfff3a6, 0xffffff, 0xffb347, 0xa8d8ff, 0xffb3c7]
  for (let i = 0; i < 10; i++) {
    const m = new THREE.MeshBasicMaterial({ color: cols[i % 5], side: THREE.DoubleSide })
    const g = new THREE.Group(),
      wl = new THREE.Mesh(wingGeo(-0.09, 0.08), m),
      wr = new THREE.Mesh(wingGeo(0.09, 0.08), m)
    g.add(wl, wr)
    scene.add(g)
    const side = i % 2
    FLIES.push({ g, wl, wr, ph: rnd(6), ax: rnd(-6, L + 6), ay: side ? rnd(W + 1.5, W + 6) : rnd(-4, -1.5) })
  }
}

// --- particles + floating pollen ---
const MAXP = 900,
  NPOL = 160,
  pGeo = new THREE.BufferGeometry(),
  pPos = new Float32Array((MAXP + NPOL) * 3),
  pCol = new Float32Array((MAXP + NPOL) * 3)
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3))
pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3))
const dotTex = canvasTex(64, 64, (g) => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, '#fff')
  r.addColorStop(0.45, 'rgba(255,255,255,.8)')
  r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 64, 64)
})
const pts = new THREE.Points(pGeo, new THREE.PointsMaterial({ blending: THREE.AdditiveBlending, size: 0.32, map: dotTex, vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true }))
pts.frustumCulled = false
scene.add(pts)
const POL = []
for (let i = 0; i < NPOL; i++) POL.push({ x: rnd(-10, L + 10), y: rnd(-8, W + 10), z: rnd(0.3, 5), ph: rnd(6) })
const _c = new THREE.Color()

