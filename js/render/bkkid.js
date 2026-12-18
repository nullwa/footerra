'use strict'
// ================= Bicycle Kicks kid mesh on the Overhead! rig =================
// js/render/kid-data.js (tools/bake_kid.py) holds one shared kid mesh with a 13-bone skeleton and
// 2-bone blend weights. Each match kid gets a SkinnedMesh whose bones copy the rotations of the
// group rig that makeKid builds and posing.js animates, so every existing animation drives it.
// The original game paints faces and colours in a shader; here the colours come from the kit, and
// the face (eyes, brows, mouth) follows the blink and expression state posing.js already keeps.
// Extra: a spring bone for ponytails, and the shirt number on the back.
// TUNE.playerStyle: 0 = the original primitive kids, 1 = this mesh, 2 = js/render/players.js.
const b64u8 = (s) => {
  const bin = atob(s),
    u = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i)
  return u
}
const BK = (() => {
  const D = window.BK_KID
  if (!D) return null
  const q = new Int16Array(b64u8(D.pos).buffer),
    nq = new Int8Array(b64u8(D.nrm).buffer)
  const A = b64u8(D.ba),
    B = b64u8(D.bb),
    BL = b64u8(D.bl),
    MAT = b64u8(D.mat),
    IDX = new Uint16Array(b64u8(D.idx).buffer)
  // source frame: kid faces +x, hips at y 1.27. Ours: faces +z, root space. KS makes them a touch
  // bigger than the old kids' hips so they hold their own next to the ball.
  const KS = 1.12,
    S = (0.62 / 1.27) * KS
  const conv = (x, y, z) => [-z * S, y * S, x * S]
  const PONY = 14 // extra bone for hair behind the head
  const PONY_AT = [-0.17, 2.4, 0]
  const HAIR = new Set([7, 18, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31])
  const n = D.n,
    pos = new Float32Array(n * 3),
    nrm = new Float32Array(n * 3),
    si = new Uint16Array(n * 4),
    sw = new Float32Array(n * 4)
  const sstep = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)
  }
  for (let i = 0; i < n; i++) {
    const x = q[i * 3] * D.sc,
      y = q[i * 3 + 1] * D.sc,
      z = q[i * 3 + 2] * D.sc
    pos.set(conv(x, y, z), i * 3)
    const m = conv(nq[i * 3] / 127, nq[i * 3 + 1] / 127, nq[i * 3 + 2] / 127)
    nrm.set(
      m.map((v) => v / S),
      i * 3
    )
    const b = BL[i] / 255
    // hair hanging behind the head rides the ponytail bone, more so the further back it reaches
    const w = HAIR.has(MAT[i]) ? sstep(-0.16, -0.42, x) * (y < 2.5 ? 1 : 0.4) : 0
    if (w > 0) {
      si.set([A[i], PONY, 0, 0], i * 4)
      sw.set([1 - w, w, 0, 0], i * 4)
    } else {
      si.set([A[i], B[i], 0, 0], i * 4)
      sw.set([1 - b, b, 0, 0], i * 4)
    }
  }
  // bones: [their id, parent id, rest joint in the source frame]
  const JOINTS = [
    [0, 1, [0, 1.27, 0]], // unused by the kid, parked on the hips
    [1, -1, [0, 1.27, 0]], // hips
    [2, 1, [0, 1.49, 0]], // chest
    [3, 2, [0, 2.17, 0]], // head
    [4, 1, [0, 1.27, -0.15]], // thigh (our right)
    [5, 4, [0, 0.74, -0.15]], // shin
    [6, 5, [0, 0.16, -0.15]], // foot
    [7, 1, [0, 1.27, 0.15]], // thigh (our left)
    [8, 7, [0, 0.74, 0.15]],
    [9, 8, [0, 0.16, 0.15]],
    [10, 2, [0, 1.83, -0.3]], // upper arm (our right)
    [11, 10, [0, 1.48, -0.32]], // forearm + hand
    [12, 2, [0, 1.83, 0.3]], // upper arm (our left)
    [13, 12, [0, 1.48, 0.32]],
    [PONY, 3, PONY_AT], // ponytail spring
  ]
  // which group of the Overhead! rig drives each bone
  const DRIVE = { 1: 'body', 2: 'chest', 3: 'head', 4: 'thR', 5: 'knR', 6: 'ftR', 7: 'thL', 8: 'knL', 9: 'ftL', 10: 'shR', 11: 'elR', 12: 'shL', 13: 'elL' }
  // hair pieces belong to one of 8 looks; the rest are shared. (29-31 are the blonde styles, unused here.)
  const keepHair = (m, id) =>
    m === 7 ? id !== 2
    : m === 18 ? id === 0
    : m >= 21 && m <= 25 ? id === m - 20
    : m === 26 ? id === 4
    : m === 27 || m === 28 ? id === m - 21
    : false
  const SKIN = new Set([0, 17, 14, 19, 20]),
    SHOE = new Set([4, 6, 15, 16])
  // shared geometry attributes; each kid adds its own colours and hair-filtered index
  const POS = new THREE.BufferAttribute(pos, 3),
    NRM = new THREE.BufferAttribute(nrm, 3),
    SI = new THREE.Uint16BufferAttribute(si, 4),
    SW = new THREE.Float32BufferAttribute(sw, 4)
  const eyeGeo = new THREE.SphereGeometry(1, 10, 8),
    eyeM = toon(0x1a120e),
    glintM = new THREE.MeshBasicMaterial({ color: 0xffffff }),
    mouthM = toon(0x7a2e22),
    smileGeo = new THREE.TorusGeometry(0.018, 0.0045, 5, 10, Math.PI),
    openGeo = new THREE.SphereGeometry(1, 10, 8),
    browGeo = new THREE.CapsuleGeometry(0.004, 0.03, 2, 6)

  function numberTex(num, ink, fill) {
    return canvasTex(64, 64, (g) => {
      g.font = '900 46px Bangers, Impact, sans-serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.lineJoin = 'round'
      g.lineWidth = 7
      g.strokeStyle = ink
      g.strokeText(num, 32, 35)
      g.fillStyle = fill
      g.fillText(num, 32, 35)
    })
  }

  function attach(k, o) {
    const id = (o.seed || 0) % 8
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', POS)
    g.setAttribute('normal', NRM)
    g.setAttribute('skinIndex', SI)
    g.setAttribute('skinWeight', SW)
    const col = new Float32Array(n * 3),
      c = new THREE.Color()
    const pick = (m) =>
      SKIN.has(m) ? (m === 14 || m === 19 ? c.set(o.skin).multiplyScalar(0.86) : c.set(o.skin))
      : m === 1 ? c.set(o.shirt)
      : m === 2 ? c.set(o.shorts)
      : m === 3 ? c.set(o.sock)
      : SHOE.has(m) ? c.set(o.shoe)
      : m === 10 ? c.set(0xf4f1ea)
      : m === 26 || m === 31 ? c.set(o.trim)
      : HAIR.has(m) ? c.set(o.hair)
      : c.set(o.skin)
    for (let i = 0; i < n; i++) {
      const cc = pick(MAT[i])
      col[i * 3] = cc.r
      col[i * 3 + 1] = cc.g
      col[i * 3 + 2] = cc.b
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    const ix = []
    for (let t = 0; t < IDX.length; t += 3) {
      const m = MAT[IDX[t]]
      if (HAIR.has(m) && !keepHair(m, id)) continue
      ix.push(IDX[t], IDX[t + 1], IDX[t + 2])
    }
    g.setIndex(ix)
    const mat = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: CEL_GRAD })
    mat.onBeforeCompile = celHook
    mat.customProgramCacheKey = () => 'cel-skin'
    const bones = []
    for (const [bid, par, j] of JOINTS) {
      const bn = new THREE.Bone()
      const p = conv(...j),
        pp = par < 0 ? [0, 0, 0] : conv(...JOINTS.find((r) => r[0] === par)[2])
      bn.position.set(p[0] - pp[0], p[1] - pp[1], p[2] - pp[2])
      bones[bid] = bn
    }
    for (const [bid, par] of JOINTS) if (par >= 0) bones[par].add(bones[bid])
    const sk = new THREE.SkinnedMesh(g, mat)
    sk.castShadow = true
    sk.frustumCulled = false
    sk.add(bones[1])
    sk.bind(new THREE.Skeleton(bones))
    // face, riding the head bone (positions measured on the source mesh's face)
    const head = bones[3],
      hp = conv(...JOINTS[3][2]),
      at = (x, y, z) => {
        const p = conv(x, y, z)
        return [p[0] - hp[0], p[1] - hp[1], p[2] - hp[2]]
      }
    const eyes = [],
      brows = []
    for (const s of [-1, 1]) {
      const eg = new THREE.Group()
      eg.position.set(...at(0.136, 2.35, s * 0.07))
      head.add(eg)
      const e = new THREE.Mesh(eyeGeo, eyeM)
      e.scale.set(0.018 * KS, 0.025 * KS, 0.01 * KS)
      eg.add(e)
      const gl = new THREE.Mesh(eyeGeo, glintM)
      gl.scale.setScalar(0.0055 * KS)
      gl.position.set(0.005, 0.009, 0.009)
      eg.add(gl)
      eyes.push(eg)
      const br = new THREE.Mesh(browGeo, toon(new THREE.Color(o.hair).multiplyScalar(0.7).getHex()))
      br.position.set(...at(0.15, 2.405, s * 0.068))
      br.rotation.z = Math.PI / 2
      head.add(br)
      brows.push(br)
    }
    const smile = new THREE.Mesh(smileGeo, mouthM)
    smile.position.set(...at(0.15, 2.275, 0))
    smile.rotation.z = Math.PI
    head.add(smile)
    const open = new THREE.Mesh(openGeo, toon(0x4a1812))
    open.scale.set(0.02 * KS, 0.024 * KS, 0.008 * KS)
    open.position.set(...at(0.15, 2.27, 0))
    open.visible = false
    head.add(open)
    // shirt number on the back, riding the chest bone
    let num = null
    if (o.number) {
      const cp = conv(...JOINTS[2][2]),
        bp = conv(-0.2, 1.74, 0)
      num = new THREE.Mesh(
        new THREE.PlaneGeometry(0.2 * S, 0.2 * S),
        new THREE.MeshToonMaterial({ map: numberTex(o.number, '#2b1c16', new THREE.Color(o.trim).getStyle()), gradientMap: CEL_GRAD, transparent: true, alphaTest: 0.4 })
      )
      num.position.set(bp[0] - cp[0], bp[1] - cp[1], bp[2] - cp[2] - 0.004)
      num.rotation.y = Math.PI
      bones[2].add(num)
    }
    k.root.add(sk)
    // the original primitives of this rig, to hide while the baked mesh is shown
    const prims = []
    k.body.traverse((m) => m.isMesh && prims.push(m))
    k.bk = { sk, bones, prims, on: null, eyes, brows, smile, open, pa: 0.3, pv: 0, ps: 0, psv: 0, yaw0: 0 }
  }

  function sync(k, p, dt) {
    const on = TUNE.playerStyle !== 0
    const bk = k.bk
    if (on !== bk.on) {
      bk.on = on
      bk.sk.visible = on
      for (const m of bk.prims) m.visible = !on
    }
    if (!on) return
    const bn = bk.bones
    bn[1].position.set(k.body.position.x * KS, k.body.position.y * KS, k.body.position.z * KS)
    for (const id in DRIVE) {
      const grp = k[DRIVE[id]]
      if (grp) bn[id].quaternion.copy(grp.quaternion)
    }
    // face: copy the blink / squint and the open-mouth state posing.js keeps for the old face
    const ey = k.eyes && k.eyes.length ? k.eyes[0].scale.y : 1
    for (const e of bk.eyes) e.scale.y = ey
    if (k.brows && k.brows.length) {
      bk.brows[0].rotation.z = k.brows[0].rotation.z
      bk.brows[1].rotation.z = k.brows[1].rotation.z
    }
    const isOpen = !!(k.mOpen && k.mOpen.visible)
    bk.open.visible = isOpen
    bk.smile.visible = !isOpen
    // posing.js re-shows the old face's mouth every frame; keep it hidden under the baked mesh
    if (k.mSmile) k.mSmile.visible = false
    if (k.mOpen) k.mOpen.visible = false
    // ponytail spring: swings back with speed and bounces with the stride, sways when turning
    if (p && dt > 0) {
      const sp = Math.hypot(p.vx, p.vy),
        amp = Math.min(1, sp / 6.5)
      const tgt = 0.04 + amp * 0.8 + Math.sin((p.phase || 0) * 2.3) * 0.16 * amp - k.body.rotation.x * 0.6
      bk.pv += (tgt - bk.pa) * 110 * dt
      bk.pv *= Math.pow(0.02, dt)
      bk.pa += bk.pv * dt
      let dy = k.yaw - bk.yaw0
      dy = Math.atan2(Math.sin(dy), Math.cos(dy))
      bk.yaw0 = k.yaw
      bk.psv += (-dy / dt) * 0.02 - bk.ps * 70 * dt
      bk.psv *= Math.pow(0.03, dt)
      bk.ps = Math.max(-0.5, Math.min(0.5, bk.ps + bk.psv * dt))
      bn[PONY].rotation.set(bk.pa, 0, bk.ps)
    }
  }
  return { attach, sync }
})()

if (BK) {
  // wrap the rig builder and the poser: match kids get the baked mesh, fans keep the light primitives
  const _makeKid = makeKid,
    _poseKid = poseKid
  makeKid = function (o) {
    const k = _makeKid(o)
    if (!o.lite) BK.attach(k, o)
    return k
  }
  poseKid = function (k, p, t, dt) {
    const r = _poseKid(k, p, t, dt)
    if (k.bk) BK.sync(k, p, dt)
    return r
  }
}
