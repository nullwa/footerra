"""Auto-rig the player base meshes (assets/players/<model>/scene.gltf) into js/render/players-data.js.

The meshes arrive static (no skeleton, no weights). This tool:
  1. normalises each mesh to height 1 (feet at y 0, centred), facing +z like the game rig
  2. finds the joints from the mesh shape: crotch, hips, knees, ankles, shoulders, elbows, wrists, neck
  3. builds the game's 13-bone skeleton and computes 2-bone blend weights per vertex
  4. lowers T/A-pose arms to hang at the sides (the rest pose js/render/posing.js expects)
  5. tags every vertex with a paint region (skin, shirt, shorts, socks, shoes, sole, hair) so a
     "look" record can colour it at runtime (see PLAYER_LOOKS in js/render/players.js)
  6. records face anchors (eyes, mouth) and the back of the shirt for the number

Usage: python tools/bake_players.py     (pure Python, no packages; prints the joints it found)
"""
import base64, json, math, os, struct

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets', 'players')
OUT = os.path.join(ROOT, 'js', 'render', 'players-data.js')
MODELS = ['male', 'female', 'kid']
# Height warps for meshes that are not adult-proportioned. Every height threshold below was tuned on the adult
# base meshes, so a stylised model is first squeezed into adult proportions (its landmark heights mapped onto
# the adult ones, piecewise linear), baked, then un-warped back. Knots: (model height, adult height), 0..1.
# kid: Higgsfield-generated stylised kid (big head, short torso): shoe top, sock top, knee, shorts hem,
# crotch, armpit, neck, eyes.
WARP = {
    'kid': [(0, 0), (0.10, 0.055), (0.265, 0.23), (0.295, 0.285), (0.325, 0.407), (0.42, 0.492),
            (0.63, 0.75), (0.745, 0.858), (0.85, 0.935), (1, 1)],
}


# per-model overrides of detected landmarks, in adult (warped) heights. The kid's knees touch in the mesh,
# so the scan for the crotch (first height where nothing spans x = 0) stops at the knees.
FIX = {'kid': {'crotch': 0.492, 'eyeX': 0.034, 'hairAbove': 0.012}}


def pw(knots, y, inv=False):
    """piecewise-linear map through knots (inv: adult height back to model height)"""
    ks = [(b, a) for a, b in knots] if inv else knots
    for (a0, b0), (a1, b1) in zip(ks, ks[1:]):
        if y <= a1 or (a1, b1) == ks[-1]:
            t = (y - a0) / (a1 - a0) if a1 != a0 else 0
            return b0 + (b1 - b0) * t
    return y
SKIN, SHIRT, SHORTS, SOCKS, SHOES, SOLE, HAIR = range(7)

# bone ids match the game rig mapping in players.js: [id, name, parent]
BONES = [(0, 'hips', -1), (1, 'chest', 0), (2, 'head', 1),
         (3, 'thighL', 0), (4, 'shinL', 3), (5, 'footL', 4),
         (6, 'thighR', 0), (7, 'shinR', 6), (8, 'footR', 7),
         (9, 'armL', 1), (10, 'foreL', 9), (11, 'armR', 1), (12, 'foreR', 11)]


def sstep(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def sub(a, b): return [a[i] - b[i] for i in range(3)]
def add(a, b): return [a[i] + b[i] for i in range(3)]
def mul(a, k): return [a[i] * k for i in range(3)]
def dot(a, b): return sum(a[i] * b[i] for i in range(3))
def norm(a):
    l = math.sqrt(dot(a, a)) or 1
    return [v / l for v in a]
def cross(a, b): return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]


def rot_between(a, b):
    """3x3 rotation taking unit a onto unit b (Rodrigues)."""
    v = cross(a, b); c = dot(a, b); s = math.sqrt(dot(v, v))
    if s < 1e-8: return [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
    k = [x / s for x in v]; ang = math.atan2(s, c)
    K = [[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]
    I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
    K2 = [[sum(K[i][m] * K[m][j] for m in range(3)) for j in range(3)] for i in range(3)]
    return [[I[i][j] + math.sin(ang) * K[i][j] + (1 - math.cos(ang)) * K2[i][j] for j in range(3)] for i in range(3)]


def mv(M, v): return [sum(M[i][j] * v[j] for j in range(3)) for i in range(3)]


def load(name):
    d = os.path.join(SRC, name)
    g = json.load(open(os.path.join(d, 'scene.gltf')))
    b = open(os.path.join(d, 'scene.bin'), 'rb').read()
    def acc(i, n):
        a = g['accessors'][i]; bv = g['bufferViews'][a['bufferView']]
        off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride', 4 * n)
        return [struct.unpack_from(f'<{n}f', b, off + k * st) for k in range(a['count'])]
    body, eyes = None, []
    for m in g['meshes']:
        pr = m['primitives'][0]
        P = acc(pr['attributes']['POSITION'], 3); N = acc(pr['attributes']['NORMAL'], 3)
        ia = g['accessors'][pr['indices']]; ibv = g['bufferViews'][ia['bufferView']]
        I = struct.unpack_from(f"<{ia['count']}I", b, ibv.get('byteOffset', 0) + ia.get('byteOffset', 0))
        if 'eye' in m['name'].lower(): eyes.append(P)
        elif body is None: body = (P, N, I)
    return body, eyes


def bake(name):
    (P, N, I), eyes = load(name)
    ys = [p[1] for p in P]; y0, y1 = min(ys), max(ys); H = y1 - y0
    cx = (max(p[0] for p in P) + min(p[0] for p in P)) / 2
    P = [[(p[0] - cx) / H, (p[1] - y0) / H, p[2] / H] for p in P]
    eyes = [[[(p[0] - cx) / H, (p[1] - y0) / H, p[2] / H] for p in e] for e in eyes]
    N = [norm(list(n)) for n in N]
    # centre z on the torso at hip height
    sl = [p for p in P if abs(p[1] - 0.55) < 0.02 and abs(p[0]) < 0.1]
    cz = (max(p[2] for p in sl) + min(p[2] for p in sl)) / 2
    for p in P: p[2] -= cz
    for e in eyes:
        for p in e: p[2] -= cz

    # flatten tiptoe feet: rotate everything under the ankle about x until heel and toe touch down
    flat_info = []
    for s_ in (-1, 1):
        fv = [i for i, p in enumerate(P) if p[1] < 0.11 and p[0] * s_ > 0]
        piv = [0, 0.075, sum(P[i][2] for i in fv if abs(P[i][1] - 0.075) < 0.01) / max(1, sum(1 for i in fv if abs(P[i][1] - 0.075) < 0.01))]
        def rot(p, th, w):
            dy, dz = p[1] - piv[1], p[2] - piv[2]
            a = th * w
            return [p[0], piv[1] + dy * math.cos(a) - dz * math.sin(a), piv[2] + dy * math.sin(a) + dz * math.cos(a)]
        wts = {i: sstep(0.11, 0.07, P[i][1]) for i in fv}
        best = (9, 0)
        for k in range(0, 61):
            th = -math.radians(k)
            Q = [rot(P[i], th, wts[i]) for i in fv]
            toe = min((q[1] for q in Q if q[2] > piv[2] + 0.03), default=0)
            heel = min((q[1] for q in Q if q[2] < piv[2] - 0.002), default=0)
            best = min(best, (abs(toe - heel), th))
        th = best[1]
        if abs(th) > math.radians(8):
            for i in fv:
                P[i] = rot(P[i], th, wts[i])
                n_ = N[i]; a = th * wts[i]
                N[i] = [n_[0], n_[1] * math.cos(a) - n_[2] * math.sin(a), n_[1] * math.sin(a) + n_[2] * math.cos(a)]
        flat_info.append(round(math.degrees(th)))
    m0 = min(p[1] for p in P)
    for p in P: p[1] -= m0
    for e in eyes:
        for p in e: p[1] -= m0
    print(f"   foot flatten (deg): {flat_info}")
    WK = WARP.get(name)
    if WK:
        for p in P: p[1] = pw(WK, p[1])
        for e in eyes:
            for p in e: p[1] = pw(WK, p[1])
    uw = (lambda y: pw(WK, y, True)) if WK else (lambda y: y)
    # weld seam-split vertices so cross-section loops connect
    wid = {}; W = [wid.setdefault((round(p[0], 4), round(p[1], 4), round(p[2], 4)), len(wid)) for p in P]
    TR = [(W[I[k]], W[I[k + 1]], W[I[k + 2]], I[k], I[k + 1], I[k + 2]) for k in range(0, len(I), 3)]

    def section(y):
        """Closed loops where the plane at height y cuts the mesh: [{cx, cz, x0, x1, z0, z1, pts}]."""
        par = {}
        def f(a):
            while par.setdefault(a, a) != a:
                par[a] = par[par[a]]; a = par[a]
            return a
        pts = {}
        for t in TR:
            hit = []
            for u, v in ((0, 1), (1, 2), (2, 0)):
                pa, pb = P[t[3 + u]], P[t[3 + v]]
                if (pa[1] - y) * (pb[1] - y) < 0:
                    k = (pb[1] - y) / (pb[1] - pa[1])
                    key = (min(t[u], t[v]), max(t[u], t[v]))
                    pts[key] = (pa[0] * k + pb[0] * (1 - k), pa[2] * k + pb[2] * (1 - k))
                    hit.append(key)
            if len(hit) == 2: par[f(hit[0])] = f(hit[1])
        comp = {}
        for key, q in pts.items(): comp.setdefault(f(key), []).append(q)
        out = []
        for c in comp.values():
            if len(c) < 4: continue
            xs = [q[0] for q in c]; zs = [q[1] for q in c]
            out.append({'cx': sum(xs) / len(xs), 'cz': sum(zs) / len(zs), 'x0': min(xs), 'x1': max(xs),
                        'z0': min(zs), 'z1': max(zs), 'pts': c})
        return out

    def central(y):
        s = [c for c in section(y) if c['x0'] < 0 < c['x1']]
        return max(s, key=lambda c: c['x1'] - c['x0']) if s else None

    # crotch: scanning down, the first height where nothing spans x = 0
    crotch = 0.47
    for k in range(160):
        y = 0.62 - k * 0.002
        if central(y) is None:
            crotch = y; break
    crotch = FIX.get(name, {}).get('crotch', crotch)
    def leg(y, side):
        s = [c for c in section(y) if c['cx'] * side > 0]
        return min(s, key=lambda c: abs(c['cx'])) if s else {'cx': side * 0.06, 'cz': 0}
    # torso half-width under the armpits, then the armpit = where the arm joins the torso loop
    th = 0.12
    c = central(0.68)
    if c: th = min(-c['x0'], c['x1'])
    armpit, prev = 0.78, None
    for k in range(110):
        y = 0.66 + k * 0.002
        c = central(y)
        hw = min(-c['x0'], c['x1']) if c else 0
        if prev is not None and hw - prev > 0.025:
            armpit = y; break
        prev = hw
    c = central(armpit - 0.006)
    chest_half = min(-c['x0'], c['x1']) if c else th
    # neck: narrowest central loop between the shoulders and the jaw
    neck_y, nw = 0.84, 9
    for k in range(40):
        y = armpit + 0.03 + k * 0.002
        c = central(y)
        if c and c['x1'] - c['x0'] < nw: nw, neck_y = c['x1'] - c['x0'], y
    sh_y = armpit + 0.022
    J = {}
    hip_y = crotch + 0.045
    J['hips'] = [0, hip_y, 0]
    J['chest'] = [0, hip_y + 0.09, 0]
    J['head'] = [0, neck_y, central(neck_y)['cz'] if central(neck_y) else 0]
    for side, s in (('L', -1), ('R', 1)):
        a = leg(crotch - 0.04, s); b = leg(0.285, s); f_ = leg(0.06, s)
        J['thigh' + side] = [a['cx'], hip_y, a['cz']]
        J['shin' + side] = [b['cx'], 0.285, b['cz']]
        J['foot' + side] = [f_['cx'], 0.055, b['cz']]
        # arm: shoulder inside the torso edge; hand tip = furthest vertex out on that side
        shoulder = [s * (chest_half - 0.004), sh_y, 0]
        tip = list(max((p for p in P if p[0] * s > th and p[1] > 0.35), key=lambda p: p[0] * s))
        d = norm(sub(tip, shoulder)); L = math.sqrt(dot(sub(tip, shoulder), sub(tip, shoulder)))
        wrist = add(shoulder, mul(d, L - 0.105))
        elbow = add(shoulder, mul(d, (L - 0.105) * 0.52))
        J['arm' + side] = shoulder; J['fore' + side] = elbow
        J['_wrist' + side] = wrist; J['_dir' + side] = d; J['_len' + side] = L

    LEGX = {(k, s_): leg(k * 0.01 + 0.005, s_)['cx'] for k in range(int(crotch * 100)) for s_ in (-1, 1)}
    def leg_x(y, s_):
        return LEGX.get((min(int(y * 100), int(crotch * 100) - 1), s_), s_ * 0.06)
    # arm membership: flood fill from the fingertip over the welded mesh, never crossing the
    # plane through the armpit that is perpendicular to the arm
    adj = {}
    for t in TR:
        for u, v in ((0, 1), (1, 2), (2, 0)):
            adj.setdefault(t[u], set()).add(t[v]); adj.setdefault(t[v], set()).add(t[u])
    wpos = {}
    for i, w in enumerate(W): wpos[w] = P[i]
    BAR = {}
    KB = int((armpit - 0.008) / 0.005)
    for k in range(KB + 1):
        y = k * 0.005
        if y >= crotch:
            c = central(y); BAR[k] = max(-c['x0'], c['x1']) if c else 0
        else:
            sec = [c for c in section(y) if abs(c['cx']) < 0.2]
            BAR[k] = max((max(-c['x0'], c['x1']) for c in sec), default=0)
    def blocked(p):
        if p[1] >= armpit: return False
        k = int(p[1] / 0.005)
        return abs(p[0]) <= max(BAR[min(k, KB)], BAR[min(k + 1, KB)]) + 0.002
    ARM = {}
    for side, s_ in (('L', -1), ('R', 1)):
        sh = J['arm' + side]; d = J['_dir' + side]; L = J['_len' + side]
        tc = dot(sub([s_ * chest_half, armpit, 0], sh), d) / L
        T_ = lambda w: dot(sub(wpos[w], sh), d) / L
        start = max(wpos, key=lambda w: wpos[w][0] * s_)
        seen = {start}; st = [start]
        while st:
            w = st.pop()
            for o in adj.get(w, ()):
                if o not in seen and T_(o) > tc and not blocked(wpos[o]) and wpos[o][1] < neck_y:
                    seen.add(o); st.append(o)
        extra = {w for w, q in wpos.items() if w not in seen and q[0] * s_ > chest_half + 0.01 and q[1] < neck_y
                 and T_(w) > tc + 0.04 and not blocked(q)}
        seen |= extra
        ARM[s_] = seen
        print(f"   arm {side}: {len(seen)} welded verts (+{len(extra)} by position), cut t {tc:.2f}")
    # ---- weights + regions
    n = len(P)
    A = [0] * n; B = [0] * n; BL = [0.0] * n; RG = [SKIN] * n
    armw = [0.0] * n; armside = [0] * n
    for i, p in enumerate(P):
        x, y, z = p
        s = -1 if x < 0 else 1; side = 'L' if s < 0 else 'R'
        sh = J['arm' + side]; d = J['_dir' + side]; L = J['_len' + side]
        v = sub(p, sh); t = dot(v, d) / L
        r = math.sqrt(max(0.0, dot(v, v) - dot(v, d) ** 2))
        on_arm = W[i] in ARM[s]
        bi = {k: v2[0] for k, v2 in zip([b[1] for b in BONES], BONES)}
        if on_arm:
            e = 0.52 * (L - 0.105) / L  # elbow position along the arm, as a fraction of t
            up, fo = bi['arm' + side], bi['fore' + side]
            if t < 0.1:
                A[i], B[i], BL[i] = bi['chest'], up, sstep(-0.03, 0.1, t)
            else:
                A[i], B[i], BL[i] = up, fo, sstep(e - 0.05, e + 0.05, t)
            armw[i] = sstep(-0.03, 0.12, t); armside[i] = s
            RG[i] = SHIRT if t < e * 0.42 else SKIN
        elif y < crotch + 0.04:
            th_, sn, ft = bi['thigh' + side], bi['shin' + side], bi['foot' + side]
            if y > crotch - 0.03:
                A[i], B[i], BL[i] = bi['hips'], th_, 1 - sstep(crotch - 0.03, crotch + 0.04, y)
            elif y > 0.2:
                A[i], B[i], BL[i] = sn, th_, sstep(0.255, 0.315, y)
            else:
                A[i], B[i], BL[i] = ft, sn, sstep(0.045, 0.085, y)
            RG[i] = (SOLE if y < 0.012 else SHOES if y < 0.055 else SOCKS if y < 0.23
                     else SKIN if y < crotch - 0.085 else SHORTS)
        else:
            if y < 0.7:
                A[i], B[i], BL[i] = bi['hips'], bi['chest'], sstep(0.57, 0.67, y)
            else:
                A[i], B[i], BL[i] = bi['chest'], bi['head'], sstep(neck_y - 0.012, neck_y + 0.025, y)
            RG[i] = SHORTS if y < hip_y + 0.025 else SHIRT if y < neck_y - 0.004 else SKIN
    # hair cap: top and back of the head
    head = [p for p in P if p[1] > neck_y + 0.02]
    hcz = sum(p[2] for p in head) / len(head)
    if eyes:
        eye_c = [[sum(q[k] for q in e) / len(e) for k in range(3)] for e in eyes]
        eye_y = sum(e[1] for e in eye_c) / len(eye_c)
    else:
        eye_y = 0.935
    for i, p in enumerate(P):
        if p[1] > neck_y + 0.02 and (p[1] > eye_y + FIX.get(name, {}).get('hairAbove', 0.035) or (p[2] < hcz - 0.02 and p[1] > neck_y + 0.045)):
            RG[i] = HAIR

    # ---- back to the model's own proportions (no-op for the adult meshes)
    if WK:
        for p in P: p[1] = uw(p[1])
        for k in list(J):
            if not k.startswith('_dir') and not k.startswith('_len'): J[k] = [J[k][0], uw(J[k][1]), J[k][2]]
        for side, s in (('L', -1), ('R', 1)):
            v = sub(J['_wrist' + side], J['arm' + side]); L = math.sqrt(dot(v, v)) + 0.105
            J['_dir' + side] = norm(v); J['_len' + side] = L
            J['fore' + side] = add(J['arm' + side], mul(J['_dir' + side], (L - 0.105) * 0.52))
        if eyes: eye_c = [[e[0], uw(e[1]), e[2]] for e in eye_c]
        eye_y, neck_y, hip_y = uw(eye_y), uw(neck_y), uw(hip_y)
    # ---- lower the arms to hang at the sides (posing.js rest pose: arms down)
    for side, s in (('L', -1), ('R', 1)):
        d = J['_dir' + side]
        tgt = norm([s * math.sin(math.radians(4)), -math.cos(math.radians(4)), 0.03])
        R = rot_between(d, tgt)
        sh = J['arm' + side]
        for i, p in enumerate(P):
            if armside[i] != s or armw[i] <= 0: continue
            w = armw[i]
            q = add(sh, mv(R, sub(p, sh)))
            P[i] = [p[k] * (1 - w) + q[k] * w for k in range(3)]
            nn = mv(R, N[i])
            N[i] = norm([N[i][k] * (1 - w) + nn[k] * w for k in range(3)])
        J['fore' + side] = add(sh, mv(R, sub(J['fore' + side], sh)))

    # ---- face and shirt anchors
    def front_z(x, y, w=0.008):
        c = [p for p in P if abs(p[0] - x) < w and abs(p[1] - y) < w and p[1] > neck_y]
        return max(p[2] for p in c) if c else hcz + 0.05
    if eyes:
        eye_pos = [[e[0], e[1], e[2] + 0.004] for e in eye_c]
    else:
        ex = FIX.get(name, {}).get('eyeX', 0.021)
        eye_pos = [[s * ex, eye_y, front_z(s * ex, eye_y) - 0.003] for s in (-1, 1)]
    mouth_y = eye_y - 0.42 * (eye_y - neck_y)
    mouth = [0, mouth_y, front_z(0, mouth_y, 0.006) + 0.001]
    by = uw(0.73)
    back = [p for p in P if abs(p[0]) < 0.02 and abs(p[1] - by) < 0.01]
    back_pt = [0, by, min(p[2] for p in back) - 0.003]

    print(f"{name}: verts {n} tris {len(I) // 3} crotch {crotch:.3f} torso-half {th:.3f} chest-half {chest_half:.3f} armpit {armpit:.3f} neck {neck_y:.3f} eye-y {eye_y:.3f}")
    for b in BONES:
        print(f"   {b[1]:7} {[round(v, 3) for v in J[b[1]]]}")
    SC = 1 / 30000
    b64 = lambda x: base64.b64encode(bytes(x)).decode()
    return {
        'n': n, 'sc': SC,
        'pos': b64(struct.pack(f'<{n * 3}h', *(int(round(c / SC)) for p in P for c in p))),
        'nrm': b64(struct.pack(f'<{n * 3}b', *(int(round(max(-1, min(1, c)) * 127)) for v in N for c in v))),
        'ba': b64(A), 'bb': b64(B), 'bl': b64(int(round(v * 255)) for v in BL), 'rg': b64(RG),
        'idx': b64(struct.pack(f'<{len(I)}H', *I)),
        'bones': [[b[0], b[1], b[2], [round(v, 4) for v in J[b[1]]]] for b in BONES],
        'eyes': [[round(v, 4) for v in e] for e in eye_pos],
        'mouth': [round(v, 4) for v in mouth],
        'back': [round(v, 4) for v in back_pt],
        'hipY': round(J['hips'][1], 4),
    }


data = {m: bake(m) for m in MODELS}
js = '// generated by tools/bake_players.py from assets/players (do not edit)\nwindow.PLAYER_MODELS = ' + json.dumps(data, separators=(',', ':')) + '\n'
open(OUT, 'w').write(js)
print('wrote', OUT, len(js) // 1024, 'KB')
