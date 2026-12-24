// The solid world, run by Jolt (JoltPhysics.js, MIT): ball, goal frames, string nets and bodies. No graphics in here.
// sim.js decides what everybody wants to do; this decides what happens when things touch.
import { PITCH } from './sim.js';
import { Net } from './netcloth.js';
const { L, W, goalW, goalH, R } = PITCH, hyp = Math.hypot;
const FIX = 0, FRAME = 1, BALL = 2, BODY = 3, HIT = 4, NET = 5, OFF = 6;            // who can touch whom
const K = { GROUND: 1, WALL: 2, POST: 3, NET: 4, KID: 10 };                          // what a body is
export async function loadPhysics(from) { const J = await (await from()).default(); return () => new World(J); }
class World {
  constructor(J) {
    this.J = J; const s = new J.JoltSettings(), pair = new J.ObjectLayerPairFilterTable(7), bp = new J.BroadPhaseLayerInterfaceTable(7, 2), on = (a, b) => pair.EnableCollision(a, b);
    on(BALL, FIX); on(BALL, FRAME); on(BALL, HIT); on(BALL, NET); on(BODY, BODY); on(BODY, FRAME); for (let i = 0; i < 7; i++) bp.MapObjectToBroadPhaseLayer(i, new J.BroadPhaseLayer(i < 2 ? 0 : 1));
    s.mObjectLayerPairFilter = pair; s.mBroadPhaseLayerInterface = bp; s.mObjectVsBroadPhaseLayerFilter = new J.ObjectVsBroadPhaseLayerFilterTable(bp, 2, pair, 7); s.mMaxBodies = 64; s.mMaxBodyPairs = 256; s.mMaxContactConstraints = 256; s.mMaxWorkerThreads = 0;
    this.jolt = new J.JoltInterface(s); J.destroy(s); this.sys = this.jolt.GetPhysicsSystem(); this.bi = this.sys.GetBodyInterface(); this.v = new J.Vec3(0, 0, 0); this.w = new J.Vec3(0, 0, 0); this.p = new J.RVec3(0, 0, 0); this.q = new J.Quat(0, 0, 0, 1); this.q0 = new J.Quat(0, 0, 0, 1); this.v.Set(0, -12, 0); this.sys.SetGravity(this.v);
    const still = (shape, x, y, z, layer, kind, rest, fr, q) => this.add(shape, x, y, z, J.EMotionType_Static, layer, kind, rest, fr, q), box = (a, b, c) => new J.BoxShape(new J.Vec3(a, b, c), .02);
    this.ground = still(box(40, 1, 40), 0, -1, 0, FIX, K.GROUND, .56, .3); this.walls = [];
    const r = .06, post = new J.CapsuleShape(goalH / 2, r), bar = new J.CapsuleShape(goalW, r), lie = new J.Quat(Math.SQRT1_2, 0, 0, Math.SQRT1_2); for (const s of [-1, 1]) { for (const z of [-goalW, goalW]) still(post, s * L, goalH / 2, z, FRAME, K.POST, .72, .25); still(bar, s * L, goalH, 0, FRAME, K.POST, .72, .25, lie); }
    // the tubes that hold the net at the back
    { const dx = PITCH.depth, len = hyp(dx, goalH), arm = new J.CapsuleShape(len / 2 - .05, .03), rail = new J.CapsuleShape(goalW, .03); for (const s of [-1, 1]) { const a = Math.atan2(dx, goalH) * s / 2; for (const z of [-goalW, goalW]) still(arm, s * (L + dx / 2) + s * .05, goalH / 2 + .03, z * 1.045, FRAME, K.NET, .25, 0, new J.Quat(0, 0, Math.sin(a), Math.cos(a))); still(rail, s * (L + dx), .03, 0, FRAME, K.NET, .1, .4, lie); } }
    // the ball: size five, hollow, never tunnels
    { const c = new J.BodyCreationSettings(new J.SphereShape(R), this.p, this.q0, J.EMotionType_Dynamic, BALL); c.mMotionQuality = J.EMotionQuality_LinearCast; c.mRestitution = 0; c.mFriction = 1; c.mLinearDamping = 0; c.mAngularDamping = .15; c.mAllowSleeping = false; c.mMaxAngularVelocity = 400; c.mOverrideMassProperties = J.EOverrideMassProperties_CalculateInertia; c.mMassPropertiesOverride.mMass = .43; this.ball = this.bi.CreateBody(c); this.bi.AddBody(this.ball.GetID(), J.EActivation_Activate); J.destroy(c); }
    // two bodies a kid: a wide one that shoulders other kids, a slim one the ball bounces off
    const wide = new J.CapsuleShape(.40, .28), slim = new J.CapsuleShape(.42, .205); this.kids = []; for (let i = 0; i < 8; i++) { const c = new J.BodyCreationSettings(wide, this.p, this.q0, J.EMotionType_Dynamic, BODY); c.mAllowedDOFs = J.EAllowedDOFs_TranslationX | J.EAllowedDOFs_TranslationZ; c.mGravityFactor = 0; c.mLinearDamping = 0; c.mFriction = .1; c.mRestitution = 0; c.mAllowSleeping = false; c.mOverrideMassProperties = J.EOverrideMassProperties_CalculateInertia; c.mMassPropertiesOverride.mMass = 38; const a = this.bi.CreateBody(c); this.bi.AddBody(a.GetID(), J.EActivation_Activate); J.destroy(c); this.kids.push({ a, h: this.add(slim, 0, .62, -20 - i, J.EMotionType_Kinematic, HIT, K.KID + i, .32, .35), on: true, hit: true, x: 0, z: 0 }); }
    this.nets = [-1, 1].map(s => this.net(s)); this.hits = [];
    const li = new J.ContactListenerJS(), key = p => J.wrapPointer(p, J.Body).GetUserData(); li.OnContactValidate = () => J.ValidateResult_AcceptAllContactsForThisBodyPair; li.OnContactAdded = (a, b) => { const x = key(a), y = key(b); if (x === 0) this.hits.push(y); else if (y === 0) this.hits.push(x); }; li.OnContactPersisted = li.OnContactRemoved = () => {}; this.sys.SetContactListener(li);
  }
  add(shape, x, y, z, type, layer, kind, rest, fr, q = this.q0) { const J = this.J; this.p.Set(x, y, z); const c = new J.BodyCreationSettings(shape, this.p, q, type, layer); c.mRestitution = rest; c.mFriction = fr; c.mUserData = kind; const b = this.bi.CreateBody(c); this.bi.AddBody(b.GetID(), type === J.EMotionType_Static ? J.EActivation_DontActivate : J.EActivation_Activate); J.destroy(c); return b; }
  net(s) { // knots and strings, tied to the frame and the ground
    const J = this.J, n = new Net(s), ss = new J.SoftBodySharedSettings(), vx = new J.SoftBodySharedSettingsVertex(); for (let i = 0; i < n.pin.length; i++) { vx.mPosition = new J.Float3(n.r[i * 3], n.r[i * 3 + 1], n.r[i * 3 + 2]); vx.mInvMass = n.pin[i] ? 0 : 1 / .016; ss.mVertices.push_back(vx); }
    for (let e = 0; e < n.E.length; e += 2) { const g = new J.SoftBodySharedSettingsEdge(n.E[e], n.E[e + 1], 3e-5); ss.mEdgeConstraints.push_back(g); J.destroy(g); } ss.CalculateEdgeLengths(); for (let e = 0; e < n.E.length / 2; e++) { const g = ss.mEdgeConstraints.at(e); g.mRestLength = g.mRestLength * 1.045; } ss.Optimize();
    this.p.Set(0, 0, 0); const c = new J.SoftBodyCreationSettings(ss, this.p, this.q0, NET); c.mNumIterations = 6; c.mLinearDamping = 3.2; c.mGravityFactor = .35; c.mVertexRadius = .045; c.mFriction = .5; c.mRestitution = 0; c.mUpdatePosition = false; c.mMakeRotationIdentity = false; c.mUserData = K.NET; c.mAllowSleeping = true; const b = this.bi.CreateSoftBody(c); this.bi.AddBody(b.GetID(), J.EActivation_DontActivate); J.destroy(c);
    const vs = J.castObject(b.GetMotionProperties(), J.SoftBodyMotionProperties).GetVertices(), a0 = J.getPointer(vs.at(0)), st = (J.getPointer(vs.at(1)) - a0) >> 2, at = (J.getPointer(vs.at(0).mPosition) - a0) >> 2; return { b, n: n.pin.length, a0: a0 >> 2, st, at, on: 0 }; }
  /** copy the knots of one goal into a Float32Array; false when the net is at rest */
  readNet(i, out) { const n = this.nets[i]; if (n.on <= 0) return false; const H = this.J.HEAPF32; for (let k = 0, o = n.a0 + n.at; k < n.n; k++, o += n.st) { out[k * 3] = H[o]; out[k * 3 + 1] = H[o + 1]; out[k * 3 + 2] = H[o + 2]; } return true; }
  start(m) { // surface and walls of this match
    this.ground.SetRestitution(m.g.bounce); const J = this.J; for (const b of this.walls) { this.bi.RemoveBody(b.GetID()); this.bi.DestroyBody(b.GetID()); } const box = (a, b, c) => new J.BoxShape(new J.Vec3(a, b, c), .02), st = J.EMotionType_Static, w = m.full ? .12 : .56;
    this.walls = []; for (const s of [-1, 1]) { this.walls.push(this.add(box(20, 6, .5), 0, 6, s * (m.wz + .5), st, FIX, K.WALL, w, .3)); if (m.full) this.walls.push(this.add(box(.5, 6, 12), s * (m.wx + .5), 6, 0, st, FIX, K.WALL, w, .3)); else for (const z of [-1, 1]) this.walls.push(this.add(box(.5, 6, 4), s * (m.wx + .5), 6, z * (goalW + 4.02), st, FIX, K.WALL, w, .3)); if (!m.full) this.walls.push(this.add(box(.5, 3, goalW), s * (m.wx + .5), goalH + 3.05, 0, st, FIX, K.WALL, w, .3)); }
    this.own = null; }
  // ---- one tick. Everybody has already been moved to where he wants to be; put the bodies there and see what is in the way
  step(m, dt) {
    const J = this.J, bi = this.bi, A = J.EActivation_Activate, D = J.EActivation_DontActivate, b = m.ball, v = this.v, p = this.p, w = this.w, free = !b.owner; this.hits.length = 0;
    m.players.forEach((k, i) => { const B = this.kids[i], T = k.act?.type, low = T === 'slide' || T === 'dive' || T === 'fall' || k.ghost, id = B.a.GetID(); let vx = (k.x - B.x) / dt, vz = (k.z - B.z) / dt; if (low === B.on) { B.on = !low; bi.SetObjectLayer(id, B.on ? BODY : OFF); }
      if (hyp(vx, vz) > 14) { B.x = k.x; B.z = k.z; vx = vz = 0; } p.Set(B.x, .72, B.z); bi.SetPosition(id, p, D); v.Set(vx, 0, vz); bi.SetLinearVelocity(id, v);
      const hit = free && !k.gk && !(b.last === k && b.free < .4) && !(b.to === k && !b.shot) && T !== 'overhead' && T !== 'header', h = B.h.GetID(); if (hit !== B.hit) { B.hit = hit; bi.SetObjectLayer(h, hit ? HIT : OFF); } if (hit) { const lie = low ? .22 : .62; p.Set(B.hx ?? k.x, lie, B.hz ?? k.z); bi.SetPosition(h, p, D); v.Set(k.x - (B.hx ?? k.x), 0, k.z - (B.hz ?? k.z)); v.Set(v.GetX() / dt, 0, v.GetZ() / dt); if (hyp(v.GetX(), v.GetZ()) > 14) v.Set(0, 0, 0); bi.SetLinearVelocity(h, v); } B.hx = k.x; B.hz = k.z; });
    const id = this.ball.GetID(), ox = b.x, oy = b.y, oz = b.z; let pvx = b.vx, pvy = b.vy, pvz = b.vz, n = 1;
    if (free) { // the turf slows it, the air bends it
      const sp = hyp(b.vx, b.vz), low = b.y <= R + .012 && Math.abs(b.vy) < .7; const fresh = this.own || b.vx !== this.lx || b.vy !== this.ly || b.vz !== this.lz; // somebody has just struck it
      if (fresh) { const k = low && b.vy < .3 ? 1 : b.vy > 2.5 ? -.45 : -.12; w.Set(b.vz / R * k, b.curl * 9, -b.vx / R * k); this.sx = w.GetX(); this.sy = w.GetY(); this.sz = w.GetZ(); }
      let f = 1; if (low) { f = sp > 0 ? Math.max(0, sp * Math.exp(-m.g.drag * dt) - .35 * dt) / sp : 1;  } else f = 1 - .12 * dt; if (Math.abs(b.x) > L + .12 && Math.abs(b.z) < goalW + .3) { const q = Math.exp(-(b.vx * b.x < 0 ? 7 : 1.6) * dt); f *= q; b.vy *= b.vy > 0 ? q : 1; } b.vx *= f; b.vz *= f; if (b.curl) { const k = b.curl * dt, x = b.vx; b.vx += -b.vz * k; b.vz += x * k; b.curl *= Math.exp(-1.4 * dt); }
      if (low) { this.sx *= f; this.sz *= f; } p.Set(b.x, Math.max(R, b.y), b.z); bi.SetPosition(id, p, A); v.Set(b.vx, b.vy, b.vz); w.Set(this.sx, this.sy, this.sz); bi.SetLinearAndAngularVelocity(id, v, w); pvx = b.vx; pvy = b.vy; pvz = b.vz; if (this.own !== false) { this.own = false; bi.SetObjectLayer(id, BALL); }
      const near = Math.abs(b.x) + Math.abs(b.vx) * dt > L - .15 && Math.abs(b.z) < goalW + .7 && b.y < goalH + .6; if (near) { n = hyp(b.vx, b.vy, b.vz) > 9 ? 6 : 3; const q = this.nets[b.x > 0 ? 1 : 0]; if (q.on <= 0) bi.ActivateBody(q.b.GetID()); q.on = 2.5; }
    } else if (this.own !== true) { this.own = true; bi.SetObjectLayer(id, OFF); }
    for (const q of this.nets) if (q.on > 0) { q.on -= dt; if (q.on <= 0) bi.DeactivateBody(q.b.GetID()); }
    this.jolt.Step(dt, n);
    for (let i = 0; i < 8; i++) { const k = m.players[i], B = this.kids[i], q = B.a.GetPosition(), x = q.GetX(), z = q.GetZ(), wx = (k.x - B.x) / dt, wz = (k.z - B.z) / dt; if (B.on) { const gx = (x - k.x) / dt, gz = (z - k.z) / dt; if (hyp(gx, gz) > .25) { k.x = x; k.z = z; k.vx += gx * .22; k.vz += gz * .22; } } B.x = k.x; B.z = k.z; }
    if (!free) return null; const q = this.ball.GetPosition(), u = this.ball.GetLinearVelocity(); b.x = q.GetX(); b.y = q.GetY(); b.z = q.GetZ(); b.vx = u.GetX(); b.vy = u.GetY(); b.vz = u.GetZ(); const o = this.ball.GetAngularVelocity(); this.sx = o.GetX(); this.sy = o.GetY(); this.sz = o.GetZ(); if (b.y < R + .02 && Math.abs(b.vy) < .25) { b.y = R; b.vy = 0; } this.lx = b.vx; this.ly = b.vy; this.lz = b.vz;
    return { ox, oy, oz, pvx, pvy, pvz, hits: this.hits }; }
  get spin() { return [this.sx || 0, this.sy || 0, this.sz || 0]; }
}
export { K };
