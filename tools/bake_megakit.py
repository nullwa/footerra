"""Bake the Quaternius Stylized Nature MegaKit models the game uses into js/render/megakit-data.js.

Why bake: the game runs straight from file:// with no build step, and browsers refuse to fetch .gltf/.bin files
or upload file:// images to WebGL there. Baking puts the geometry (quantised) and the textures (downsized PNG data
URIs) into one classic script, so nothing is fetched at runtime.

Usage, from the repo root:   python tools/bake_megakit.py
Reads assets/glTF/*.gltf. Pure Python, no dependencies. Re-run after changing MODELS or TEX_SIZE.
"""
import base64, json, math, os, struct, sys, zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets', 'glTF')
OUT = os.path.join(ROOT, 'js', 'render', 'megakit-data.js')

# models the scene places (see js/render/megakit.js)
MODELS = [
    'CommonTree_1', 'CommonTree_2', 'CommonTree_3', 'CommonTree_4', 'CommonTree_5',
    'TwistedTree_1', 'TwistedTree_3',
    'Bush_Common', 'Bush_Common_Flowers',
    'Flower_3_Group', 'Flower_4_Group',
    'Grass_Wispy_Tall', 'Grass_Wispy_Short', 'Grass_Common_Tall',
    'Clover_1', 'Plant_1',
    'Rock_Medium_1', 'Rock_Medium_2', 'Rock_Medium_3',
    'Pebble_Round_1', 'Pebble_Round_3', 'Pebble_Square_2',
]
# longest side, in pixels, each texture is reduced to
TEX_SIZE = {'Leaves_NormalTree_C': 512, 'Leaves_TwistedTree_C': 512, 'Flowers': 512, 'Leaves': 512, 'Grass': 128,
            'Bark_NormalTree': 256, 'Bark_TwistedTree': 256, 'Rocks_Diffuse': 256, 'PathRocks_Diffuse': 256}


# ---------------- PNG in/out (8-bit RGB / RGBA, non-interlaced: what the kit ships) ----------------
def png_read(path):
    data = open(path, 'rb').read()
    assert data[:8] == b'\x89PNG\r\n\x1a\n', path
    pos, idat, w = 8, [], None
    while pos < len(data):
        n, typ = struct.unpack('>I4s', data[pos:pos + 8])
        body = data[pos + 8:pos + 8 + n]
        if typ == b'IHDR':
            w, h, depth, ctype, _, _, inter = struct.unpack('>IIBBBBB', body)
            assert depth == 8 and ctype in (2, 6) and not inter, (path, depth, ctype, inter)
        elif typ == b'IDAT':
            idat.append(body)
        pos += 12 + n
    ch = 4 if ctype == 6 else 3
    raw = zlib.decompress(b''.join(idat))
    stride = w * ch
    out = bytearray(h * stride)
    prev = bytearray(stride)
    i = 0
    for y in range(h):
        f = raw[i]
        line = bytearray(raw[i + 1:i + 1 + stride])
        i += 1 + stride
        if f == 1:
            for x in range(ch, stride):
                line[x] = (line[x] + line[x - ch]) & 255
        elif f == 2:
            line = bytearray((a + b) & 255 for a, b in zip(line, prev))
        elif f == 3:
            for x in range(stride):
                left = line[x - ch] if x >= ch else 0
                line[x] = (line[x] + ((left + prev[x]) >> 1)) & 255
        elif f == 4:
            for x in range(stride):
                a = line[x - ch] if x >= ch else 0
                b = prev[x]
                c = prev[x - ch] if x >= ch else 0
                p = a + b - c
                pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                line[x] = (line[x] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
        out[y * stride:(y + 1) * stride] = line
        prev = line
    if ch == 3:  # promote to RGBA
        rgba = bytearray(w * h * 4)
        rgba[0::4], rgba[1::4], rgba[2::4] = out[0::3], out[1::3], out[2::3]
        rgba[3::4] = b'\xff' * (w * h)
        out = rgba
    return w, h, out


def png_write(w, h, rgba):
    raw = b''.join(b'\x00' + bytes(rgba[y * w * 4:(y + 1) * w * 4]) for y in range(h))
    chunk = lambda t, b: struct.pack('>I', len(b)) + t + b + struct.pack('>I', zlib.crc32(t + b) & 0xffffffff)
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')


def shrink(w, h, px, size):
    """Box-filter down by an integer factor, alpha-premultiplied so transparent white never bleeds into leaf edges."""
    k = max(1, math.ceil(max(w, h) / size))
    nw, nh = w // k, h // k
    out = bytearray(nw * nh * 4)
    for y in range(nh):
        for x in range(nw):
            r = g = b = a = 0
            for yy in range(y * k, y * k + k):
                o = (yy * w + x * k) * 4
                for xx in range(k):
                    al = px[o + 3]
                    r += px[o] * al
                    g += px[o + 1] * al
                    b += px[o + 2] * al
                    a += al
                    o += 4
            q = (y * nw + x) * 4
            if a:
                out[q], out[q + 1], out[q + 2] = r // a, g // a, b // a
            out[q + 3] = a // (k * k)
    return nw, nh, out


# ---------------- glTF ----------------
CT = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def accessor(j, buf, i):
    a = j['accessors'][i]
    bv = j['bufferViews'][a['bufferView']]
    fmt, n = CT[a['componentType']], NC[a['type']]
    size = struct.calcsize(fmt)
    stride = bv.get('byteStride') or size * n
    off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    vals = [struct.unpack_from('<' + fmt * n, buf, off + k * stride) for k in range(a['count'])]
    if a.get('normalized'):
        mx = {'B': 255, 'H': 65535, 'b': 127, 'h': 32767}[fmt]
        vals = [tuple(v / mx for v in t) for t in vals]
    return vals


def b64(b):
    return base64.b64encode(b).decode()


def quant(vals, dims):
    lo = [min(v[d] for v in vals) for d in range(dims)]
    hi = [max(v[d] for v in vals) for d in range(dims)]
    ext = [max(hi[d] - lo[d], 1e-6) for d in range(dims)]
    q = struct.pack('<%dH' % (len(vals) * dims), *[round((v[d] - lo[d]) / ext[d] * 65535) for v in vals for d in range(dims)])
    return [b64(q), [round(x, 5) for x in lo], [round(x, 5) for x in ext]]


def bake():
    models, mats, tex_needed = {}, {}, set()
    for name in MODELS:
        j = json.load(open(os.path.join(SRC, name + '.gltf')))
        buf = open(os.path.join(SRC, j['buffers'][0]['uri']), 'rb').read()
        prims = []
        for mesh in j['meshes']:
            for p in mesh['primitives']:
                m = j['materials'][p['material']]
                ti = m['pbrMetallicRoughness'].get('baseColorTexture', {}).get('index')
                tex = os.path.splitext(j['images'][j['textures'][ti]['source']]['uri'])[0] if ti is not None else None
                if tex:
                    tex_needed.add(tex)
                mats[m['name']] = {'tex': tex, 'alphaTest': m.get('alphaCutoff', 0.5) if m.get('alphaMode') == 'MASK' else 0, 'double': bool(m.get('doubleSided'))}
                at = p['attributes']
                pos = accessor(j, buf, at['POSITION'])
                nor = accessor(j, buf, at['NORMAL'])
                uv = accessor(j, buf, at['TEXCOORD_0'])
                idx = [v[0] for v in accessor(j, buf, p['indices'])]
                prim = {
                    'mat': m['name'],
                    'n': len(pos),
                    'pos': quant(pos, 3),
                    'nor': b64(struct.pack('<%db' % (len(nor) * 3), *[max(-127, min(127, round(c * 127))) for v in nor for c in v])),
                    'uv': quant(uv, 2),
                    'idx': b64(struct.pack('<%dH' % len(idx), *idx)),
                }
                if 'COLOR_0' in at:
                    col = accessor(j, buf, at['COLOR_0'])
                    grey = bytes(max(0, min(255, round(c[0] * 255))) for c in col)
                    if min(grey) < 250:
                        prim['col'] = b64(grey)
                prims.append(prim)
        models[name] = prims
        print('model', name, sum(p['n'] for p in prims), 'verts')
    tex = {}
    for t in sorted(tex_needed):
        w, h, px = png_read(os.path.join(SRC, t + '.png'))
        nw, nh, small = shrink(w, h, px, TEX_SIZE.get(t, 256))
        tex[t] = 'data:image/png;base64,' + b64(png_write(nw, nh, small))
        print('texture', t, f'{w}x{h} -> {nw}x{nh}')
    js = ('// GENERATED by tools/bake_megakit.py from assets/glTF (Quaternius Stylized Nature MegaKit). Do not edit by hand.\n'
          'window.MEGAKIT = ' + json.dumps({'tex': tex, 'mats': mats, 'models': models}, separators=(',', ':')) + '\n')
    open(OUT, 'w', encoding='utf-8').write(js)
    print('wrote', os.path.relpath(OUT, ROOT), f'{len(js) / 1e6:.2f} MB')


if __name__ == '__main__':
    bake()
