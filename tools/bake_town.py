"""Bake the Bicycle Kicks hillside town (assets/bicycle-kicks/town) into js/render/town-data.js.

The source mesh has no colours (the original game paints it in a shader), so each triangle is
classified by its normal and height and given a Mediterranean toon colour here:
  walls (exactly vertical)            -> plaster, one tint per building block (flagged for shader windows)
  pitched / flat roofs                 -> terracotta
  ground-level flats                   -> paving
  everything else in the village       -> foliage greens
  part 0 (terrain bowl)                -> hills shaded by height; its sky dome is dropped
Part 4 (near-touchline trees) is left out: it would block the sideline camera.

Usage: python tools/bake_town.py      (pure Python, no packages)
"""
import base64, json, math, os, struct

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets', 'bicycle-kicks', 'town')
OUT = os.path.join(ROOT, 'js', 'render', 'town-data.js')

t = open(os.path.join(SRC, 'blob_Town.bin'), 'rb').read()
nv = struct.unpack_from('<I', t)[0]
P = [struct.unpack_from('<3f', t, 8 + i * 12) for i in range(nv)]
fz = open(os.path.join(SRC, 'blob_TownFaces.bin'), 'rb').read()
cnt = struct.unpack_from('<I', fz)[0]
tab = struct.unpack_from(f'<{cnt * 2}I', fz, 4)
tab = [tab[i:i + 2] for i in range(0, len(tab), 2)]
pos = 4 + cnt * 8
parts = []
for k, (off, ic) in enumerate(tab):
    if k == cnt - 1:
        parts.append(None)  # near trees, skipped (they live in blob_TownNear.bin)
        continue
    idx = struct.unpack_from(f'<{ic}H', fz, pos)
    pos += ic * 2
    parts.append([tuple(off + v for v in idx[i:i + 3]) for i in range(0, ic, 3)])

def hx(h):
    return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16))
PLASTER = [hx(c) for c in ('#f1d9a8', '#e9b98a', '#f3e6c8', '#e5a67a', '#f0c9a0', '#e8d2b0', '#d9a27c', '#efe0c0', '#e2b28e')]
ROOF = [hx(c) for c in ('#c4623e', '#b9583a', '#cf7248', '#b4502f')]
LEAF = [hx(c) for c in ('#5f8f4a', '#4d7d43', '#6f9a52', '#557f3f', '#7aa158')]
PAVE = hx('#d6c3a0')
HILL_LO, HILL_HI = hx('#8fae6e'), hx('#c2b77e')

def h32(*v):
    h = 2166136261
    for x in v:
        h = ((h ^ (x & 0xffffffff)) * 16777619) & 0xffffffff
    return h

def classify(part, tri):
    a, b, c = (P[i] for i in tri)
    e1 = [b[i] - a[i] for i in range(3)]
    e2 = [c[i] - a[i] for i in range(3)]
    n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]
    l = math.sqrt(sum(v * v for v in n)) or 1
    n = [v / l for v in n]
    cx, cy, cz = ((a[i] + b[i] + c[i]) / 3 for i in range(3))
    ax, ay, az = abs(n[0]), abs(n[1]), abs(n[2])
    block = h32(int(cx // 7), int(cz // 7))
    # walls: exactly vertical (any heading); roofs: sloped with a level edge, or flat and raised.
    # The foliage is made of randomly rotated blocks, which almost never pass either test.
    level = any(abs(p[1] - q2[1]) < 0.01 for p, q2 in ((a, b), (b, c), (c, a)))
    wall = ay < 0.015 and level
    roof = (ay > 0.985 and cy > 0.8) or (0.3 < ay < 0.985 and level)
    if part == 0:
        if wall: return PLASTER[block % len(PLASTER)]
        if roof and cy > 2: return ROOF[block % len(ROOF)]
        k = max(0.0, min(1.0, (cy - 5) / 70))
        j = (h32(tri[0]) % 9) / 100
        return tuple(int(HILL_LO[i] + (HILL_HI[i] - HILL_LO[i]) * k - 255 * j * 0.3) for i in range(3))
    if wall: return PLASTER[block % len(PLASTER)]
    if ay > 0.985 and cy < 0.8: return PAVE
    if roof: return ROOF[block % len(ROOF)]
    return LEAF[h32(tri[0] // 40) % len(LEAF)]

def keep(part, tri):
    ps = [P[i] for i in tri]
    if part == 0:
        # drop the sky dome and anything around / in front of the original pitch
        if max(p[1] for p in ps) > 150: return False
        if max(math.hypot(p[0], p[2]) for p in ps) > 520: return False
        if max(p[2] for p in ps) > -10: return False
    return True

# re-index, splitting a vertex when triangles of different colours share it
remap, verts, cols, idx = {}, [], [], []
stats = []
for k, tris in enumerate(parts):
    if tris is None:
        continue
    n0 = len(idx)
    for tri in tris:
        if not keep(k, tri):
            continue
        col = classify(k, tri)
        for v in tri:
            key = (v, col)
            if key not in remap:
                remap[key] = len(verts)
                verts.append(P[v])
                cols.append(col)
            idx.append(remap[key])
    stats.append((k, (len(idx) - n0) // 3))

lo = [min(p[i] for p in verts) for i in range(3)]
hi = [max(p[i] for p in verts) for i in range(3)]
sc = [(hi[i] - lo[i]) / 65535 or 1 for i in range(3)]
q = bytearray()
for p in verts:
    q += struct.pack('<3H', *(int(round((p[i] - lo[i]) / sc[i])) for i in range(3)))
c = bytearray(v for col in cols for v in col)
ib = struct.pack(f'<{len(idx)}I', *idx)
b64 = lambda x: base64.b64encode(bytes(x)).decode()
# wall flag per vertex: the game draws windows on these in the shader (js/render/environment.js)
PSET = set(PLASTER)
wall = bytearray(1 if col in PSET else 0 for col in cols)
data = {'n': len(verts), 'lo': lo, 'sc': sc, 'pos': b64(q), 'col': b64(c), 'wall': b64(wall), 'idx': b64(ib)}
js = ('// generated by tools/bake_town.py from assets/bicycle-kicks/town (do not edit)\n'
      'window.BK_TOWN = ' + json.dumps(data, separators=(',', ':')) + '\n')
open(OUT, 'w').write(js)
print('parts kept (part, tris):', stats, '| verts', len(verts), '| tris', len(idx) // 3, '|', len(js) // 1024, 'KB')
