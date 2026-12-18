#version 300 es

precision highp float;
precision highp int;

struct Lens {
    vec4 eye;
    vec4 projection;
    vec4 frame;
    vec4 impact;
    vec4 angle;
    vec4 light;
    vec4 ball;
    vec4 boots[16];
    vec4 option;
    vec4 spin;
    vec4 marks[4];
    vec4 footprint;
    vec4 contacts;
};
struct Facet {
    vec4 position;
    vec3 pos;
    vec2 uv;
    uint kind;
    vec4 tint;
    float streetShift;
};
const vec3 SUN_DIRECTION = vec3(-1.56, 1.0, -0.88);

layout(std140) uniform Lens_block_0Fragment { Lens _group_0_binding_0_fs; };

smooth in vec3 _vs2fs_location0;
smooth in vec2 _vs2fs_location1;
flat in uint _vs2fs_location2;
flat in vec4 _vs2fs_location3;
flat in float _vs2fs_location4;
layout(location = 0) out vec4 _fs2p_location0;

float focusWeight(Facet i_1, bool walking) {
    float _e5 = _group_0_binding_0_fs.projection.z;
    float relative = ((_e5 * i_1.position.w) - 1.0);
    float near = (smoothstep(16.38, 19.18, i_1.pos.z) * smoothstep(0.12, 0.81, relative));
    float _e27 = _group_0_binding_0_fs.spin.w;
    return (walking ? min(1.0, abs(relative)) : ((_e27 < 0.0) ? (1.0 - (0.95 * near)) : 1.0));
}

float sq(float x) {
    return (x * x);
}

vec2 grassLeaf(float id, float lane, float h, float count, float key, float skew) {
    vec3 r = fract((((vec3(0.748, 0.429, 0.157) * id) + (key * vec3(31.7, 13.4, 73.1))) * ((id + 4.73) + (3.22 * key))));
    float centre = (((id + 0.5) / count) - 0.5);
    float _e35 = sq((centre + skew));
    float height = ((0.46 + (0.54 * r.x)) * (1.0 - (1.22 * _e35)));
    float f = (h / max(height, 0.08));
    float d_1 = (((lane - id) - 0.5) - ((r.y - 0.5) * (0.43 + ((0.72 * f) * f))));
    float taper = max(0.0, (1.0 - (f * f)));
    float cap = mix((taper * taper), sqrt(taper), r.z);
    float _e72 = sq((centre + skew));
    float _e81 = _group_0_binding_0_fs.eye.z;
    float foot = (max(0.0, (((0.24 * r.x) - 0.073) + (0.42 * _e72))) * smoothstep(0.024, 0.24, _e81));
    float stalk = smoothstep(foot, ((foot + 0.076) + (0.18 * r.y)), h);
    float width = (((0.443 + (0.348 * r.z)) * cap) * (0.07 + (0.93 * stalk)));
    return vec2(min(min((width - abs(d_1)), (height - h)), (h - foot)), r.z);
}

float boxline(vec2 p, vec2 e) {
    vec2 d_2 = (abs(p) - e);
    return abs(max(d_2.x, d_2.y));
}

float chalk(vec2 p_1) {
    float d = 0.0;
    vec2 a = abs(p_1);
    vec2 box = (vec2(26.25, 17.0) - a);
    float spot = length((box - vec2(5.5, 17.0)));
    d = min(max(a.x, (a.y - 17.0)), abs((length(a) - 4.575)));
    float _e22 = d;
    float _e26 = boxline(a, vec2(26.25, 17.0));
    d = min(_e22, _e26);
    float _e28 = d;
    float _e36 = boxline((box - vec2(4.125, 17.0)), vec2(4.125, 10.08));
    d = min(_e28, _e36);
    float _e38 = d;
    float _e46 = boxline((box - vec2(1.375, 17.0)), vec2(1.375, 5.45));
    d = min(_e38, _e46);
    float _e48 = d;
    d = min(_e48, max((8.25 - box.x), abs((spot - 4.575))));
    float _e57 = d;
    d = min(_e57, max(max(-(box.x), -(box.y)), abs((length(box) - 0.64))));
    float _e69 = d;
    d = min(_e69, min((spot - 0.102), (length(a) - 0.11)));
    float _e77 = d;
    return (1.0 - smoothstep(0.021, 0.063, _e77));
}

float hash(vec2 p_2) {
    vec3 q = vec3(0.0);
    q = fract((vec3(p_2.xyx) * vec3(0.1031, 0.103, 0.0973)));
    vec3 _e10 = q;
    vec3 _e11 = q;
    vec3 _e12 = q;
    q = (_e10 + vec3(dot(_e11, (_e12.yzx + vec3(33.33)))));
    float _e21 = q.x;
    float _e23 = q.y;
    float _e26 = q.z;
    return fract(((_e21 + _e23) * _e26));
}

vec3 targetInk(vec2 p_3, vec3 base) {
    vec3 tint = vec3(0.0);
    vec4 _e4 = _group_0_binding_0_fs.option;
    vec2 v_1 = (p_3 - _e4.xy);
    float d_3 = length(v_1);
    if ((d_3 > 1.58)) {
        return base;
    }
    float t = _group_0_binding_0_fs.frame.x;
    float hit = _group_0_binding_0_fs.ball.w;
    float r_1 = ((0.724 + (0.131 * hit)) + (0.028 * sin((t * 5.2))));
    vec2 dir = (v_1 / vec2(max(0.001, d_3)));
    float wheel = (t * 1.63);
    float az = dot(dir, vec2(cos(wheel), sin(wheel)));
    float sweep = abs(dot(dir, vec2(-(sin(wheel)), cos(wheel))));
    float _e50 = hash(floor(((dir + vec2(0.1)) * 32.0)));
    float tooth = (_e50 - 0.5);
    float distance_ = abs((((d_3 - r_1) + ((0.057 * az) * az)) + (0.047 * tooth)));
    float fat = ((0.047 + (0.046 * sweep)) + (0.027 * hit));
    vec3 golden = vec3(1.0, 0.881, 0.108);
    vec3 ink = vec3(0.028, 0.046, 0.129);
    vec3 pearl = vec3(1.0, 1.0, 0.809);
    float thick = (1.0 - smoothstep((fat + 0.033), (fat + 0.061), distance_));
    float fill = (1.0 - smoothstep((fat - 0.016), (fat + 0.015), distance_));
    float gap = smoothstep(0.08, 0.23, (sweep + (0.083 * tooth)));
    float rim = (1.0 - smoothstep(0.01, 0.038, abs(((((d_3 - r_1) - 0.166) + (0.063 * az)) + (0.033 * tooth)))));
    float white = (1.0 - smoothstep(0.015, 0.035, abs((((d_3 - r_1) + 0.022) + (0.046 * tooth)))));
    float _e135 = sq(((d_3 - r_1) * 3.86));
    tint = (base + (vec3(0.27, 0.167, 0.0) * exp(-(_e135))));
    vec3 _e141 = tint;
    tint = mix(_e141, ink, (thick * gap));
    vec3 _e144 = tint;
    tint = mix(_e144, mix(golden, pearl, white), (fill * gap));
    vec3 _e148 = tint;
    tint = mix(_e148, pearl, (rim * smoothstep(0.57, 0.99, sweep)));
    vec4 _e156 = _group_0_binding_0_fs.option;
    vec4 _e160 = _group_0_binding_0_fs.option;
    float stroke = dot(dir, normalize(((_e156.zw - _e160.xy) + vec2(0.001))));
    float tail = ((1.0 - smoothstep(0.088, 0.124, abs(((d_3 - r_1) - 0.39)))) * smoothstep(0.96, 1.0, stroke));
    float split = abs((((distance_ - 0.257) + (0.11 * az)) + (0.071 * tooth)));
    float dash = (((1.0 - smoothstep(0.012, 0.046, split)) * smoothstep(0.77, 0.932, abs(az))) * (0.38 + (0.62 * hit)));
    vec3 _e205 = tint;
    return mix(_e205, golden, max(dash, tail));
}

float clamp01_(float v) {
    return clamp(v, 0.0, 1.0);
}

vec3 controlInk(vec2 p_4, vec3 col, vec4 mark, vec4 brush) {
    bool local_6 = false;
    vec3 c = vec3(0.0);
    vec2 delta = (p_4 - mark.xy);
    float d2_ = dot(delta, delta);
    if (!((d2_ > ((2.89 * mark.z) * mark.z)))) {
        local_6 = (d2_ < ((0.31 * mark.z) * mark.z));
    } else {
        local_6 = true;
    }
    bool _e23 = local_6;
    if (_e23) {
        return col;
    }
    float d_4 = sqrt(d2_);
    float r_2 = (d_4 / mark.z);
    vec2 v_2 = (delta / vec2(d_4));
    float x_1 = dot(v_2, brush.xy);
    float y = dot(v_2, vec2(-(brush.y), brush.x));
    vec3 ink_1 = vec3(0.032, 0.056, 0.135);
    vec3 dye = ((mark.w > 1.5) ? ((mark.w > 2.5) ? vec3(1.0, 0.463, 0.255) : vec3(0.135, 0.81, 0.715)) : vec3(1.0, 0.875, 0.16));
    vec3 white_1 = vec3(1.0, 1.0, 0.9);
    float rush = max(brush.w, 0.0);
    float show = ((brush.w >= 0.0) ? 1.0 : 0.0);
    float _e76 = _group_0_binding_0_fs.angle.y;
    float _e81 = _group_0_binding_0_fs.angle.x;
    float foreshorten = abs(dot(v_2, vec2(-(_e76), _e81)));
    float aa = (brush.z * (1.0 + (1.67 * foreshorten)));
    float _e94 = hash(floor((v_2 * 39.0)));
    float dry = (_e94 - 0.5);
    float edge = ((r_2 - 1.0) + (show * (((0.031 * y) + (0.023 * dry)) + ((0.021 * x_1) * y))));
    float belly = (smoothstep(-0.87, 0.92, (x_1 - (0.58 * y))) * show);
    float width_1 = ((((0.046 + (0.69 * aa)) + (0.066 * belly)) + (0.03 * rush)) + (0.047 * foreshorten));
    float under = (1.0 - smoothstep(-(aa), aa, ((((abs(edge) - width_1) - 0.065) - (0.68 * aa)) - (0.03 * foreshorten))));
    float paint = (1.0 - smoothstep(-(aa), aa, (abs(edge) - width_1)));
    float shine = (smoothstep(0.69, 0.99, x_1) * (1.0 - smoothstep(-(aa), aa, (abs((edge + 0.033)) - 0.052))));
    c = mix(col, ink_1, (0.95 * under));
    vec3 _e167 = c;
    c = mix(_e167, mix(dye, white_1, (show * ((0.97 * shine) + (0.19 * rush)))), paint);
    if ((show == 0.0)) {
        vec3 _e178 = c;
        return _e178;
    }
    float _e183 = clamp01_((-(y) + (0.36 * x_1)));
    float flare = ((((r_2 - 1.19) - (0.166 * _e183)) - (0.147 * rush)) + (0.064 * dry));
    float sweep_1 = smoothstep(0.15, 0.98, (_e183 + (0.46 * rush)));
    float taper_1 = ((0.062 * _e183) + (0.028 * rush));
    vec3 _e206 = c;
    c = mix(_e206, ink_1, (sweep_1 * (1.0 - smoothstep(-(aa), aa, ((abs(flare) - taper_1) - 0.052)))));
    vec3 _e217 = c;
    c = mix(_e217, mix(dye, white_1, 0.42), (sweep_1 * (1.0 - smoothstep(-(aa), aa, (abs(flare) - taper_1)))));
    vec2 spark = abs(vec2((r_2 - 1.09), y));
    float cut = (min((spark.x + (0.36 * spark.y)), (spark.y + (0.44 * spark.x))) + (0.23 * min(spark.x, spark.y)));
    float _e256 = _group_0_binding_0_fs.frame.x;
    float flash = ((0.056 + (0.09 * rush)) + (0.061 * max(0.0, sin((floor((_e256 * 12.0)) * 0.81)))));
    float glint = (max(0.0, x_1) * (1.0 - smoothstep((flash - aa), (flash + aa), cut)));
    vec3 _e276 = c;
    return mix(_e276, white_1, glint);
}

vec3 pitchInk(vec2 p_5, vec3 base_1) {
    vec3 c_1 = vec3(0.0);
    c_1 = base_1;
    float _e6 = _group_0_binding_0_fs.light.w;
    if ((_e6 >= 0.0)) {
        vec3 _e9 = c_1;
        vec3 _e10 = targetInk(p_5, _e9);
        c_1 = _e10;
    }
    float _e15 = _group_0_binding_0_fs.marks[0].w;
    if ((_e15 > 0.0)) {
        vec3 _e18 = c_1;
        vec4 _e22 = _group_0_binding_0_fs.marks[0];
        vec4 _e26 = _group_0_binding_0_fs.marks[1];
        vec3 _e27 = controlInk(p_5, _e18, _e22, _e26);
        c_1 = _e27;
    }
    float _e32 = _group_0_binding_0_fs.marks[2].w;
    if ((_e32 > 0.0)) {
        vec3 _e35 = c_1;
        vec4 _e39 = _group_0_binding_0_fs.marks[2];
        vec4 _e43 = _group_0_binding_0_fs.marks[3];
        vec3 _e44 = controlInk(p_5, _e35, _e39, _e43);
        c_1 = _e44;
    }
    vec3 _e45 = c_1;
    return _e45;
}

void main() {
    Facet i = Facet(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3, _vs2fs_location4);
    bool local = false;
    bool pollen = false;
    float lit = 1.0;
    float rootKey = 0.0;
    bool local_1 = false;
    bool local_2 = false;
    bool local_3 = false;
    bool local_4 = false;
    vec3 foliage = vec3(0.0);
    bool local_5 = false;
    vec4 _e5 = _group_0_binding_0_fs.frame;
    vec2 uv = (i.position.xy / _e5.yz);
    float _e11 = _group_0_binding_0_fs.light.w;
    bool walking_1 = (_e11 < -2.5);
    float _e14 = focusWeight(i, walking_1);
    float moon = _group_0_binding_0_fs.frame.w;
    float h_1 = i.uv.y;
    float seed = fract(i.tint.w);
    if ((i.tint.w > 1.0)) {
        local = (i.tint.w < 3.0);
    } else {
        local = false;
    }
    bool flower = local;
    float x_2 = ((i.uv.x - 0.5) + (((i.streetShift * h_1) * (1.0 - h_1)) * (flower ? 0.63 : 1.0)));
    bool reed = (i.tint.w > 3.0);
    bool oat = (i.tint.w > 5.0);
    float u = (x_2 * ((seed > 0.5) ? -1.0 : 1.0));
    float lean = (fract((seed * 2.0)) - 0.5);
    float low = abs(u);
    float s = (u + (((lean * h_1) * h_1) * 0.17));
    rootKey = seed;
    if (reed) {
        float ridge = (s + (((0.13 - (0.19 * seed)) * h_1) * h_1));
        float fork = smoothstep(0.0, (0.16 + (0.19 * seed)), h_1);
        float side = ((abs(ridge) - (0.048 * fork)) - (((0.046 + (0.18 * seed)) * h_1) * h_1));
        float outer = ((abs((ridge - ((0.115 * lean) * h_1))) - (0.125 * fork)) - (((0.14 + (0.22 * seed)) * h_1) * h_1));
        float spine = (abs(ridge) - ((0.014 + (0.019 * fork)) * (1.0 - h_1)));
        float branch = (abs(side) - ((0.061 * fork) * ((0.86 - h_1) + ((1.04 * s) * lean))));
        float lateral = (abs(outer) - ((0.064 * fork) * ((0.722 - h_1) - ((0.63 * s) * lean))));
        if (oat) {
            local_1 = (length(vec2(ridge, ((h_1 - 0.878) * 0.396))) < 0.044);
        } else {
            local_1 = false;
        }
        bool _e161 = local_1;
        pollen = _e161;
        bool _e162 = pollen;
        if (!(_e162)) {
            local_2 = (min(spine, min(branch, lateral)) > 0.0);
        } else {
            local_2 = false;
        }
        bool _e171 = local_2;
        if (_e171) {
            discard;
        }
        lit = ((spine < 0.0) ? 1.14 : 1.03);
    } else {
        if (!(flower)) {
            float choice = fract((73.19 * seed));
            float count_1 = (10.0 + floor((11.0 * choice)));
            float bow = (fract((11.63 * seed)) - 0.5);
            float shape = (((u + (((bow * 0.52) * h_1) * h_1)) + (((lean * h_1) * (1.0 - h_1)) * 0.41)) / ((0.72 + (0.29 * h_1)) + (0.19 * lean)));
            float at = ((shape + 0.5) * count_1);
            float id_1 = floor((at - 0.5));
            vec2 _e219 = grassLeaf(id_1, at, h_1, count_1, seed, (lean * 0.36));
            vec2 _e224 = grassLeaf((id_1 + 1.0), at, h_1, count_1, seed, (lean * 0.36));
            vec2 leaf = ((_e224.x > _e219.x) ? _e224 : _e219);
            float _e236 = sq((shape + (0.18 * lean)));
            float mass = ((0.362 + (0.17 * choice)) - (0.86 * _e236));
            if (!((abs(shape) > 0.5))) {
                local_3 = (low > 0.48);
            } else {
                local_3 = true;
            }
            bool _e249 = local_3;
            if (!(_e249)) {
                local_4 = (leaf.x < 0.0);
            } else {
                local_4 = true;
            }
            bool _e257 = local_4;
            if (_e257) {
                discard;
            }
            lit = (((0.945 + (0.083 * leaf.y)) + (0.06 * smoothstep((mass - 0.18), (mass + 0.35), h_1))) - (0.062 * low));
            rootKey = leaf.y;
        }
    }
    vec2 base_2 = i.pos.xz;
    foliage = i.tint.xyz;
    if (flower) {
        vec2 q_1 = vec2(x_2, ((h_1 - 0.755) * 1.43));
        float r_3 = length(q_1);
        if ((r_3 < ((0.131 + (0.036 * seed)) + (0.037 * sin(((5.0 * atan(q_1.y, q_1.x)) + (seed * 6.28))))))) {
            vec3 white_2 = ((seed < 0.29) ? vec3(1.0, 0.802, 0.218) : mix(vec3(1.0, 0.984, 0.817), vec3(0.816, 0.761, 1.0), step(0.89, seed)));
            float _e322 = foliage.y;
            float light = (0.43 + (0.66 * smoothstep(0.17, 0.6, _e322)));
            vec3 head = ((r_3 < 0.075) ? vec3(1.0, 0.686, 0.163) : white_2);
            _fs2p_location0 = vec4((head * light), _e14);
            return;
        }
        if (!((h_1 > 0.75))) {
            local_5 = (abs(x_2) > 0.023);
        } else {
            local_5 = true;
        }
        bool _e348 = local_5;
        if (_e348) {
            discard;
        }
        vec3 _e349 = foliage;
        _fs2p_location0 = vec4(_e349, _e14);
        return;
    }
    float ambient = mix(0.74, 0.94, smoothstep(0.39, 0.69, i.tint.y));
    float _e359 = lit;
    float _e360 = rootKey;
    lit = (_e359 * mix(ambient, 1.0, smoothstep(0.0, (0.23 + (0.39 * _e360)), h_1)));
    float _e380 = lit;
    float shade = (((0.852 + (0.217 * smoothstep(0.09, 0.89, h_1))) + (0.043 * seed)) * _e380);
    bool _e382 = pollen;
    if (_e382) {
        vec3 _e383 = foliage;
        float _e389 = foliage.y;
        foliage = mix(_e383, (vec3(1.0, 0.84, 0.46) * (0.39 + _e389)), (0.63 - (0.41 * moon)));
    }
    vec3 _e398 = foliage;
    foliage = (_e398 * shade);
    float _e403 = _group_0_binding_0_fs.light.w;
    if ((_e403 == -1.5)) {
        float _e406 = rootKey;
        float key_1 = smoothstep(0.34, 0.98, ((h_1 + (0.36 * _e406)) - 0.126));
        float sunward = smoothstep(0.15, 1.0, (((0.55 + (0.24 * sin((i.pos.x * 2.1)))) + (0.154 * cos((i.pos.z * 5.0)))) + (0.23 * seed)));
        float tips = (smoothstep(0.66, 0.97, h_1) * (0.81 + (0.21 * seed)));
        vec3 glint_1 = (((vec3(1.0, 0.677, 0.156) * key_1) * (0.27 + (0.48 * tips))) * sunward);
        vec3 _e457 = foliage;
        _fs2p_location0 = vec4(((_e457 * vec3(0.79, 0.73, 0.698)) + glint_1), 1.0);
        return;
    }
    if (!(walking_1)) {
        vec4 a_1 = _group_0_binding_0_fs.angle;
        vec4 lens = _group_0_binding_0_fs.projection;
        vec4 eye = _group_0_binding_0_fs.eye;
        vec2 screen = (vec2(((2.0 * uv.x) - 1.0), ((1.0 - (2.0 * uv.y)) - lens.w)) / lens.xy);
        float up = dot(screen, vec2(-(a_1.w), a_1.z));
        float t_1 = (lens.z / max(0.001, (eye.z - (eye.w * up))));
        vec2 ground = (eye.xy + (t_1 * (((dot(screen, a_1.zw) * eye.z) * a_1.xy) - (up * vec2(-(a_1.y), a_1.x)))));
        float _e526 = chalk(mix(base_2, ground, (smoothstep(0.11, 0.29, eye.z) * 0.93)));
        float paintStrength = mix(0.29, 0.79, smoothstep(0.047, 0.19, eye.z));
        vec3 _e534 = foliage;
        float _e540 = foliage.y;
        foliage = mix(_e534, (vec3(1.0, 0.98, 0.875) * (0.411 + (0.745 * _e540))), (_e526 * paintStrength));
        vec3 _e548 = foliage;
        vec3 _e549 = pitchInk(ground, _e548);
        foliage = _e549;
    }
    vec3 _e550 = foliage;
    _fs2p_location0 = vec4(_e550, _e14);
    return;
}

