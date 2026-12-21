'use strict'
// ================= Player meshes (male / female) on the Overhead! rig =================
// js/render/players-data.js (tools/bake_players.py) holds the two base meshes from assets/players,
// normalised to height 1, auto-rigged to a 13-bone skeleton with 2-bone weights and a paint region
// per vertex. Each match player gets a SkinnedMesh whose bones copy the rotations of the group rig
// that makeKid builds and posing.js animates, so every existing animation (run, kick, tackle, dive,
// bicycle kick, cheer, replays) drives it.
//
// PLAYER_SKINS are the "scriptable objects": one record per look. A record says which mesh to use
// and how to paint and proportion it; the kit colours come from the team. Add a record to add a
// look, then point PLAYER_LOOK_FOR at it.
// TUNE.playerStyle: 0 = the original primitive kids, 1 = Bicycle Kicks kids, 2 = these players.
const PLAYER_SKINS = {
  male: {
    model: 'male',
    height: 1.0, // relative to TUNE.playerHeight
    head: 1.3, // head bone scale: stylised, bigger than life, reads better from the sideline camera
    // girth around each bone: chunkier than the realistic base mesh, closer to a stylised footballer
    build: { torso: 1.16, arms: 1.3, legs: 1.24, feet: 1.15 },
    skin: 0xd99f78,
    hair: 0x3a2619,
    eyes: 0x24170f,
    lips: 0x9c4f43,
    hairStyle: 'crop', // a key of HAIR_STYLES
  },
  female: {
    model: 'female',
    height: 0.96,
    head: 1.3,
    build: { torso: 1.2, arms: 1.32, legs: 1.2, feet: 1.15 },
    skin: 0xd99f78,
    hair: 0x4a2c1a,
    eyes: 0x24170f,
    lips: 0xb0544a,
    hairStyle: 'ponytail',
    tie: 0xe8505b, // ponytail scrunchie
  },
}
// Stylised kids on one Higgsfield-generated mesh (assets/players/kid): big head, short torso, sculpted hair, so
// no head boost, no added hair mesh and no extra girth. Looks vary skin and hair tone; face scales the painted
// eyes, brows and mouth up to the bigger head.
const KID = { model: 'kid', height: 1.05, head: 1.0, face: 2.7, eyes: 0x24170f, lips: 0x9c4f43, hairStyle: null }
Object.assign(PLAYER_SKINS, {
  kidA: { ...KID, skin: 0xd99f78, hair: 0x3a2619 },
  kidB: { ...KID, skin: 0xf0c6a2, hair: 0xc98a3c, lips: 0xb0544a },
  kidC: { ...KID, skin: 0x9a6442, hair: 0x1c1410 },
  kidD: { ...KID, skin: 0xe3b08a, hair: 0x6b3a1e, lips: 0xb0544a },
})
// Hair styles, generated as meshes that hug each model's skull (see hairGeo in PLAYERS).
// front / side: [hairline height above the eyes, clump length]; back: the same above the neck.
// thick: volume over the scalp; clumps: how many locks around the hairline; tail: add a ponytail.
const HAIR_STYLES = {
  crop: { thick: 0.017, clumps: 21, front: [0.046, 0.013], side: [0.034, 0.009], back: [0.05, 0.013], tail: false },
  ponytail: { thick: 0.008, clumps: 15, front: [0.03, 0.017], side: [-0.002, 0.02], back: [0.028, 0.01], tail: true },
  bob: { thick: 0.012, clumps: 17, front: [0.028, 0.015], side: [-0.045, 0.012], back: [-0.005, 0.012], tail: false },
}
// which look each match player wears (index = team * 4 + idx): mixed teams, keepers male
// (the adult 'male' / 'female' looks are still available: return them here to go back)
const PLAYER_LOOK_FOR = (i, p) => (window.PLAYER_MODELS && PLAYER_MODELS.kid ? ['kidA', 'kidB', 'kidC', 'kidD'][(i * 3 + (i >> 2)) % 4] : p && p.role === 'gk' ? 'male' : i % 2 ? 'female' : 'male')

const PLAYERS = (() => {
  const D = window.PLAYER_MODELS
  if (!D || typeof makeKid !== 'function') return null
  const u8 = (s) => {
    const bin = atob(s),
      u = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i)
    return u
  }
  const REG = { SKIN: 0, SHIRT: 1, SHORTS: 2, SOCKS: 3, SHOES: 4, SOLE: 5, HAIR: 6 }
  // bone id -> the group of the Overhead! rig that drives it (L is the rig's -x side, as in makeKid)
  const DRIVE = ['body', 'chest', 'head', 'thL', 'knL', 'ftL', 'thR', 'knR', 'ftR', 'shL', 'elL', 'shR', 'elR']
  const RIG_HIP = 0.62 // makeKid's hip height, root units

  // decode each model once; every player of that model shares position/normal/skin attributes
  const MODELS = {}
  for (const name in D) {
    const m = D[name],
      n = m.n
    const q = new Int16Array(u8(m.pos).buffer),
      nq = new Int8Array(u8(m.nrm).buffer)
    const A = u8(m.ba),
      B = u8(m.bb),
      BL = u8(m.bl)
    const pos = new Float32Array(n * 3),
      nrm = new Float32Array(n * 3),
      si = new Uint16Array(n * 4),
      sw = new Float32Array(n * 4)
    for (let i = 0; i < n * 3; i++) {
      pos[i] = q[i] * m.sc
      nrm[i] = nq[i] / 127
    }
    for (let i = 0; i < n; i++) {
      const b = BL[i] / 255
      si[i * 4] = A[i]
      si[i * 4 + 1] = B[i]
      sw[i * 4] = 1 - b
      sw[i * 4 + 1] = b
    }
    MODELS[name] = {
      n,
      rg: u8(m.rg),
      bones: m.bones, // [id, name, parent, joint]
      eyes: m.eyes,
      mouth: m.mouth,
      back: m.back,
      hip: m.hipY,
      POS: new THREE.BufferAttribute(pos, 3),
      NRM: new THREE.BufferAttribute(nrm, 3),
      SI: new THREE.Uint16BufferAttribute(si, 4),
      SW: new THREE.Float32BufferAttribute(sw, 4),
      IDX: new THREE.BufferAttribute(new Uint16Array(u8(m.idx).buffer), 1),
    }
  }

  const eyeGeo = new THREE.SphereGeometry(1, 10, 8),
    glintM = new THREE.MeshBasicMaterial({ color: 0xffffff }),
    smileGeo = new THREE.TorusGeometry(0.0062, 0.0014, 5, 10, Math.PI),
    browGeo = new THREE.CapsuleGeometry(0.0018, 0.012, 2, 6)
  const mat = (c) => {
    const m = new THREE.MeshToonMaterial({ color: c, gradientMap: CEL_GRAD })
    m.onBeforeCompile = celHook
    return m
  }
  const numberTex = (num, ink, fill) =>
    canvasTex(64, 64, (g) => {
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

  // ---- hair: a shell over the skull with a jagged anime hairline, plus an optional ponytail
  const HAIR_CACHE = {}
  function hairGeo(name, M, J, st) {
    const key = name + ':' + st.thick + ':' + st.clumps + ':' + st.front + st.side + st.back
    if (HAIR_CACHE[key]) return HAIR_CACHE[key]
    const P = M.POS.array,
      hj = J[2],
      neckY = hj[1],
      eyeY = M.eyes.length ? M.eyes[0][1] : neckY + 0.075
    const H = []
    let z0 = 9,
      z1 = -9
    for (let i = 0; i < M.n; i++) {
      const y = P[i * 3 + 1]
      if (y < neckY + 0.008) continue
      H.push(P[i * 3], y, P[i * 3 + 2])
      if (y > eyeY) {
        z0 = Math.min(z0, P[i * 3 + 2])
        z1 = Math.max(z1, P[i * 3 + 2])
      }
    }
    const c = [0, eyeY + 0.01, (z0 + z1) / 2]
    // distance from the centre to the scalp along a direction: the furthest head vertex within ~14°
    const R = (dx, dy, dz) => {
      let best = 0
      for (let i = 0; i < H.length; i += 3) {
        const vx = H[i] - c[0],
          vy = H[i + 1] - c[1],
          vz = H[i + 2] - c[2]
        const d = vx * dx + vy * dy + vz * dz
        if (d > 0 && d * d > 0.94 * (vx * vx + vy * vy + vz * vz)) best = Math.max(best, d)
      }
      return best
    }
    const dir = (a, e) => [Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)]
    const lerp1 = (a, b, t) => a + (b - a) * t
    // hairline height and clump length around the head (a = 0 is the face, a = pi the back)
    const line = (a) => {
      const ca = Math.cos(a),
        F = [eyeY + st.front[0], st.front[1]],
        Sd = [eyeY + st.side[0], st.side[1]],
        B = [neckY + st.back[0], st.back[1]]
      const t = Math.abs(ca),
        o = ca >= 0 ? F : B
      return [lerp1(Sd[0], o[0], t), lerp1(Sd[1], o[1], t)]
    }
    const NA = 120,
      NR = 16
    const pos = new Float32Array(NA * (NR + 1) * 3)
    for (let j = 0; j < NA; j++) {
      const a = (j / NA) * Math.PI * 2
      const [base, len] = line(a)
      const f = ((a * st.clumps) / (Math.PI * 2)) % 1,
        tri = Math.pow(1 - Math.abs(2 * f - 1), 1.7)
      const yb = base - len * tri
      // elevation where the scalp reaches the hairline height
      let lo = -1.35,
        hi = 1.5
      for (let it = 0; it < 22; it++) {
        const m = (lo + hi) / 2,
          d = dir(a, m),
          r = R(...d) || 0.06
        if (c[1] + d[1] * r > yb) hi = m
        else lo = m
      }
      const eb = (lo + hi) / 2
      let lastR = 0.06
      for (let i = 0; i <= NR; i++) {
        const u = i / NR,
          e = Math.PI / 2 - u * (Math.PI / 2 - eb),
          d = dir(a, e)
        const r = R(...d) || lastR
        lastR = r
        // fuller on the crown, tapering to the tips so the locks lie on the head
        const th = st.thick * (1 - 0.8 * Math.pow(u, 2.2)) * (0.8 + 0.2 * Math.max(0, d[1])) + 0.0016
        const k = (j * (NR + 1) + i) * 3
        pos[k] = c[0] + d[0] * (r + th) - hj[0]
        pos[k + 1] = c[1] + d[1] * (r + th) - hj[1]
        pos[k + 2] = c[2] + d[2] * (r + th) - hj[2]
      }
    }
    const idx = []
    for (let j = 0; j < NA; j++) {
      const j2 = (j + 1) % NA
      for (let i = 0; i < NR; i++) {
        const a = j * (NR + 1) + i,
          b = j2 * (NR + 1) + i
        idx.push(a, a + 1, b, b, a + 1, b + 1)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    // ponytail anchor: the back of the skull, a little above eye level
    const bd = dir(Math.PI, 0.2),
      br = R(...bd) || 0.06
    const tailAt = [c[0] + bd[0] * (br + st.thick * 0.6) - hj[0], c[1] + bd[1] * (br + st.thick * 0.6) - hj[1], c[2] + bd[2] * (br + st.thick * 0.6) - hj[2]]
    return (HAIR_CACHE[key] = { g, tailAt })
  }
  // ponytail: a tapered lathe that hangs from its pivot, and the scrunchie around its root
  const tailGeo = (() => {
    const prof = [
      [0.002, 0.006],
      [0.012, 0],
      [0.019, -0.022],
      [0.02, -0.055],
      [0.016, -0.09],
      [0.009, -0.118],
      [0.001, -0.135],
    ].map(([r, y]) => new THREE.Vector2(r, y))
    const g = new THREE.LatheGeometry(prof, 12)
    g.scale(1, 1, 0.8)
    return g
  })()
  const tieGeo = new THREE.TorusGeometry(0.0105, 0.0042, 6, 14).rotateX(Math.PI / 2)

  // ---- build: thicken the mesh around each bone's axis. Weights blend the axis and the factor
  // across joints, so there are no seams. Cached per model and build.
  const BUILD_CACHE = {}
  function boneAxes(J) {
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
    const ext = (a, b, k) => [b[0] + (b[0] - a[0]) * k, b[1] + (b[1] - a[1]) * k, b[2] + (b[2] - a[2]) * k]
    return {
      0: [J[0], J[1]], 1: [J[1], J[2]], 2: [J[2], add(J[2], [0, 0.12, 0])],
      3: [J[3], J[4]], 4: [J[4], J[5]], 5: [J[5], add(J[5], [0, -0.04, 0.09])],
      6: [J[6], J[7]], 7: [J[7], J[8]], 8: [J[8], add(J[8], [0, -0.04, 0.09])],
      9: [J[9], J[10]], 10: [J[10], ext(J[9], J[10], 0.95)],
      11: [J[11], J[12]], 12: [J[12], ext(J[11], J[12], 0.95)],
    }
  }
  const PART = { 0: 'torso', 1: 'torso', 2: null, 3: 'legs', 4: 'legs', 5: 'feet', 6: 'legs', 7: 'legs', 8: 'feet', 9: 'arms', 10: 'arms', 11: 'arms', 12: 'arms' }
  const closest = (p, [a, b]) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      l2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / l2))
    return [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t]
  }
  function thicken(p, ba, bb, w, AX, B) {
    const ga = (PART[ba] && B[PART[ba]]) || 1,
      gb = (PART[bb] && B[PART[bb]]) || 1
    const qa = closest(p, AX[ba]),
      qb = closest(p, AX[bb])
    const q = [qa[0] + (qb[0] - qa[0]) * w, qa[1] + (qb[1] - qa[1]) * w, qa[2] + (qb[2] - qa[2]) * w],
      g = ga + (gb - ga) * w
    return [q[0] + (p[0] - q[0]) * g, q[1] + (p[1] - q[1]) * g, q[2] + (p[2] - q[2]) * g]
  }
  function buildPos(name, M, J, B) {
    const key = name + JSON.stringify(B || {})
    if (BUILD_CACHE[key]) return BUILD_CACHE[key]
    if (!B) return (BUILD_CACHE[key] = M.POS)
    const AX = boneAxes(J),
      src = M.POS.array,
      si = M.SI.array,
      sw = M.SW.array,
      out = new Float32Array(src.length)
    for (let i = 0; i < M.n; i++) {
      const q = thicken([src[i * 3], src[i * 3 + 1], src[i * 3 + 2]], si[i * 4], si[i * 4 + 1], sw[i * 4 + 1], AX, B)
      out.set(q, i * 3)
    }
    return (BUILD_CACHE[key] = new THREE.BufferAttribute(out, 3))
  }

  // --- stylised kid shading ---
  // Three tones (warm-tinted shade, mid, sunlit), a bright rim on the sun side, a cool sky rim on the other,
  // soft occlusion toward the feet and a faint brush grain, so the flat kit colours read as painted cloth.
  const KID_GRAD = new THREE.DataTexture(new Uint8Array([92, 92, 92, 255, 168, 168, 168, 255, 255, 255, 255, 255]), 3, 1)
  KID_GRAD.minFilter = KID_GRAD.magFilter = THREE.NearestFilter
  KID_GRAD.needsUpdate = true
  function kidHook(sh) {
    celHook(sh)
    sh.vertexShader = sh.vertexShader
      .replace('void main() {', 'varying vec3 vKidP;\nvoid main() {')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vKidP = position;')
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', `varying vec3 vKidP;
float kh(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float kn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(kh(i), kh(i + vec3(1,0,0)), f.x), mix(kh(i + vec3(0,1,0)), kh(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(kh(i + vec3(0,0,1)), kh(i + vec3(1,0,1)), f.x), mix(kh(i + vec3(0,1,1)), kh(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main() {`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  diffuseColor.rgb *= 0.93 + 0.14 * kn(vKidP * 46.);                  // brush grain
  diffuseColor.rgb *= mix(0.78, 1., smoothstep(0.02, 0.32, vKidP.y));  // soft occlusion toward the feet`)
      .replace(/#include <(output|opaque)_fragment>/, `{
    vec3 vd = normalize(vViewPosition);
    float fr = 1. - max(dot(normal, vd), 0.);
    #if NUM_DIR_LIGHTS > 0
    float lit = dot(normal, directionalLights[0].direction);
    // shade side leans warm-violet instead of grey, like painted skin and cloth in shadow
    outgoingLight *= mix(vec3(0.9, 0.8, 1.0), vec3(1.), smoothstep(-0.1, 0.25, lit));
    outgoingLight += directionalLights[0].color * smoothstep(.55, .7, fr) * smoothstep(0., .5, lit) * .55;
    #endif
    outgoingLight += vec3(.35, .5, .7) * smoothstep(.6, .78, fr) * .22;   // sky rim
  }
  $&`)
  }
  // ink outline: an inverted hull pushed out along the skinned normal, sharing the kid's skeleton
  const KID_INK = new THREE.MeshBasicMaterial({ color: 0x2a1a14, side: THREE.BackSide })
  KID_INK.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <skinning_vertex>', '#include <skinning_vertex>\n  transformed += normalize(objectNormal) * 0.0055;')
  }
  KID_INK.customProgramCacheKey = () => 'kid-ink'

  function attach(k, o, look) {
    const S = PLAYER_SKINS[look] || PLAYER_SKINS.male,
      M = MODELS[S.model]
    if (!M) return
    const g = new THREE.BufferGeometry()
    const J0 = {}
    for (const [id, , , j] of M.bones) J0[id] = j
    g.setAttribute('position', buildPos(S.model, M, J0, S.build))
    g.setAttribute('normal', M.NRM)
    g.setAttribute('skinIndex', M.SI)
    g.setAttribute('skinWeight', M.SW)
    g.setIndex(M.IDX)
    // paint: the skin record gives skin and hair, the kit gives the rest
    const pal = [S.skin, o.shirt, o.shorts, o.sock, o.shoe, 0xf4f1ea, S.hair].map((c) => new THREE.Color(c))
    const col = new Float32Array(M.n * 3)
    for (let i = 0; i < M.n; i++) {
      const c = pal[M.rg[i]] || pal[0]
      col[i * 3] = c.r
      col[i * 3 + 1] = c.g
      col[i * 3 + 2] = c.b
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    const kid = S.model === 'kid'
    const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: kid ? KID_GRAD : CEL_GRAD })
    m.onBeforeCompile = kid ? kidHook : celHook
    m.customProgramCacheKey = () => (kid ? 'kid-skin' : 'cel-skin')
    // skeleton at the baked joints (rest pose: standing, arms down, like the rig's rest)
    const bones = [],
      J = {}
    for (const [id, , par, j] of M.bones) {
      J[id] = j
      const bn = new THREE.Bone()
      const pj = par < 0 ? [0, 0, 0] : J[par]
      bn.position.set(j[0] - pj[0], j[1] - pj[1], j[2] - pj[2])
      bones[id] = bn
    }
    for (const [id, , par] of M.bones) if (par >= 0) bones[par].add(bones[id])
    const sk = new THREE.SkinnedMesh(g, m)
    sk.castShadow = true
    sk.frustumCulled = false
    sk.add(bones[0])
    sk.bind(new THREE.Skeleton(bones))
    if (kid) {
      const ol = new THREE.SkinnedMesh(g, KID_INK)
      ol.frustumCulled = false
      ol.bind(sk.skeleton, sk.bindMatrix)
      sk.add(ol)
    }
    bones[2].scale.setScalar(S.head)
    // face on the head bone
    const head = bones[2],
      hj = J[2],
      rel = (p) => [p[0] - hj[0], p[1] - hj[1], p[2] - hj[2]]
    const eyeM = mat(S.eyes),
      browM = mat(new THREE.Color(S.hair).multiplyScalar(0.75).getHex()),
      lipM = mat(S.lips)
    const eyes = [],
      brows = []
    M.eyes.forEach((e, i) => {
      const s = e[0] < 0 ? -1 : 1
      const eg = new THREE.Group()
      eg.position.set(...rel(e))
      head.add(eg)
      const fs = S.face || 1 // blinking scales eg, so the face scale goes on its children
      const ball = new THREE.Mesh(eyeGeo, eyeM)
      ball.scale.set(0.0062 * fs, 0.0085 * fs, 0.003 * fs)
      eg.add(ball)
      const gl = new THREE.Mesh(eyeGeo, glintM)
      gl.scale.setScalar(0.002 * fs)
      gl.position.set(s * 0.0018 * fs, 0.0028 * fs, 0.0025 * fs)
      eg.add(gl)
      eyes.push(eg)
      const br = new THREE.Mesh(browGeo, browM)
      br.position.set(...rel([e[0], e[1] + 0.016 * (S.face || 1), e[2] - 0.001]))
      br.scale.setScalar(S.face || 1)
      br.rotation.z = Math.PI / 2
      head.add(br)
      brows[i] = br
    })
    const smile = new THREE.Mesh(smileGeo, lipM)
    smile.position.set(...rel([M.mouth[0], M.mouth[1], M.mouth[2] - 0.003]))
    smile.rotation.z = Math.PI
    smile.scale.setScalar(S.face || 1)
    head.add(smile)
    const open = new THREE.Mesh(eyeGeo, mat(0x4a1812))
    open.scale.set(0.0075, 0.009, 0.003).multiplyScalar(S.face || 1)
    open.position.set(...rel(M.mouth))
    open.visible = false
    head.add(open)
    // hair mesh on the head bone; the ponytail rides a spring pivot
    let tail = null
    const st = HAIR_STYLES[S.hairStyle]
    if (st) {
      const hairM = new THREE.MeshToonMaterial({ color: S.hair, gradientMap: CEL_GRAD, side: THREE.DoubleSide })
      hairM.onBeforeCompile = celHook
      const hg = hairGeo(S.model, M, J, st)
      const hair = new THREE.Mesh(hg.g, hairM)
      hair.castShadow = true
      head.add(hair)
      if (st.tail) {
        tail = new THREE.Group()
        tail.position.set(...hg.tailAt)
        head.add(tail)
        tail.add(new THREE.Mesh(tailGeo, hairM))
        const tie = new THREE.Mesh(tieGeo, mat(S.tie || 0xe8505b))
        tie.position.y = -0.002
        tail.add(tie)
      }
    }
    // shirt number on the back, riding the chest bone
    if (o.number) {
      const cj = J[1]
      const num = new THREE.Mesh(
        new THREE.PlaneGeometry(0.085, 0.085),
        new THREE.MeshToonMaterial({ map: numberTex(o.number, '#2b1c16', new THREE.Color(o.trim).getStyle()), gradientMap: CEL_GRAD, transparent: true, alphaTest: 0.4 })
      )
      const bk = S.build ? thicken(M.back, 1, 1, 0, boneAxes(J), S.build) : M.back
      num.position.set(bk[0] - cj[0], bk[1] - cj[1], bk[2] - cj[2] - 0.002)
      num.rotation.y = Math.PI
      bones[1].add(num)
    }
    sk.visible = false
    k.root.add(sk)
    const prims = []
    k.body.traverse((x) => x.isMesh && prims.push(x))
    k.pl = { sk, bones, J, S, M, prims, on: null, eyes, brows, smile, open, tail, ta: 0.15, tv: 0, ts: 0, tsv: 0, yaw0: 0 }
  }

  function sync(k, p, dt) {
    const pl = k.pl,
      on = TUNE.playerStyle === 2
    if (on !== pl.on) {
      pl.on = on
      pl.sk.visible = on
      if (!on) {
        // hand the rig back: let bkkid.js (or the primitives) re-apply their own visibility
        for (const x of pl.prims) x.visible = true
        if (k.bk) k.bk.on = null
      }
    }
    if (!on) {
      k.strideK = 1
      return
    }
    if (k.bk) k.bk.sk.visible = false
    for (const x of pl.prims) if (x.visible) x.visible = false
    const bn = pl.bones,
      J = pl.J,
      S = pl.S
    // size: the mesh is height 1; the rig root is already scaled by makeKid (1.25)
    const h = (TUNE.playerHeight || 1.75) * S.height / k.root.scale.x
    // longer legs than the rig's take longer, slower strides (read by poseKid)
    k.strideK = Math.pow(RIG_HIP / (J[0][1] * h), 0.6)
    pl.sk.scale.setScalar(h)
    // hips follow the rig's bob and sway, scaled by how much longer these legs are than the rig's
    const f = J[0][1] / RIG_HIP
    bn[0].position.set(k.body.position.x * f, J[0][1] + (k.body.position.y - RIG_HIP) * f, J[0][2] + k.body.position.z * f)
    for (let i = 0; i < DRIVE.length; i++) {
      const grp = k[DRIVE[i]]
      if (grp) bn[i].quaternion.copy(grp.quaternion)
    }
    // face: copy blink / squint, brows and the open mouth posing.js keeps for the old face
    const ey = k.eyes && k.eyes.length ? k.eyes[0].scale.y : 1
    for (const e of pl.eyes) e.scale.y = ey
    if (k.brows && k.brows.length && pl.brows.length === 2) {
      pl.brows[0].rotation.z = k.brows[0].rotation.z
      pl.brows[1].rotation.z = k.brows[1].rotation.z
    }
    const isOpen = !!(k.mOpen && k.mOpen.visible)
    pl.open.visible = isOpen
    pl.smile.visible = !isOpen
    if (k.mSmile) k.mSmile.visible = false
    if (k.mOpen) k.mOpen.visible = false
    // ponytail spring: swings back with speed, bounces with the stride, sways when turning
    if (pl.tail && p && dt > 0) {
      const sp = Math.hypot(p.vx || 0, p.vy || 0),
        amp = Math.min(1, sp / 6.5)
      const tgt = 0.12 + amp * 0.5 + Math.sin((p.phase || 0) * 2.3) * 0.12 * amp - k.body.rotation.x * 0.5
      pl.tv += (tgt - pl.ta) * 110 * dt
      pl.tv *= Math.pow(0.02, dt)
      pl.ta += pl.tv * dt
      let dy = k.yaw - pl.yaw0
      dy = Math.atan2(Math.sin(dy), Math.cos(dy))
      pl.yaw0 = k.yaw
      pl.tsv += (-dy / dt) * 0.02 - pl.ts * 70 * dt
      pl.tsv *= Math.pow(0.03, dt)
      pl.ts = Math.max(-0.5, Math.min(0.5, pl.ts + pl.tsv * dt))
      pl.tail.rotation.set(pl.ta, 0, pl.ts)
    }
  }
  return { attach, sync, MODELS }
})()

if (PLAYERS) {
  // match players get a male or female mesh; fans keep the light primitive kids
  const _makeKid = makeKid,
    _poseKid = poseKid,
    _rigFor = rigFor
  let nextLook = null
  makeKid = function (o) {
    const k = _makeKid(o)
    if (!o.lite) PLAYERS.attach(k, o, nextLook || 'male')
    return k
  }
  // sideline fans (built earlier, in characters.js) wear the stylised kid too, in their own clothes
  if (PLAYERS.MODELS.kid && typeof FANS !== 'undefined') {
    const tees = [0xe8504a, 0x3d7fd9, 0xf2c230, 0x9b59b6, 0x27ae60, 0xff8f3a, 0xffffff, 0xe84a8a, 0x3cc0c0, 0xf07a2a]
    const bottoms = [0x34495e, 0x6b5a45, 0x2f5d8a, 0x3a3a3a, 0x8a6f4e]
    FANS.forEach((k, i) =>
      PLAYERS.attach(k, { shirt: tees[i % 10], trim: 0xffffff, shorts: bottoms[i % 5], sock: 0xf4f1ea, shoe: [0x2b2b2b, 0xe8e2d4, 0x3d7fd9][i % 3] }, ['kidA', 'kidB', 'kidC', 'kidD'][(i + 1) % 4])
    )
  }
  const _poseFan = poseFan
  poseFan = function (k, t, i) {
    _poseFan(k, t, i)
    if (k.pl) {
      // the kid's thighs are shorter than the primitive rig's: sit it down onto the grass
      if (k.sit) k.root.position.y = -0.62
      PLAYERS.sync(k, null, 0)
    }
  }
  rigFor = function (i, p) {
    nextLook = PLAYER_LOOK_FOR(i, p)
    const k = _rigFor(i, p)
    nextLook = null
    return k
  }
  poseKid = function (k, p, t, dt) {
    const r = _poseKid(k, p, t, dt)
    if (k.pl) PLAYERS.sync(k, p, dt)
    return r
  }
}
