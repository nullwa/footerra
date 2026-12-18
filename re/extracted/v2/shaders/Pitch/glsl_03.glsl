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

layout(std140) uniform Lens_block_0Vertex { Lens _group_0_binding_0_vs; };

uniform highp sampler2D _group_2_binding_3_vs;

uniform highp sampler2D _group_1_binding_0_vs;

layout(location = 0) in uint _p2vs_location0;
layout(location = 1) in uint _p2vs_location1;
smooth out vec3 _vs2fs_location0;
smooth out vec2 _vs2fs_location1;
flat out uint _vs2fs_location2;
flat out vec4 _vs2fs_location3;
flat out float _vs2fs_location4;

float hash(vec2 p_1) {
    vec3 q = vec3(0.0);
    q = fract((vec3(p_1.xyx) * vec3(0.1031, 0.103, 0.0973)));
    vec3 _e10 = q;
    vec3 _e11 = q;
    vec3 _e12 = q;
    q = (_e10 + vec3(dot(_e11, (_e12.yzx + vec3(33.33)))));
    float _e21 = q.x;
    float _e23 = q.y;
    float _e26 = q.z;
    return fract(((_e21 + _e23) * _e26));
}

float streetX(float x_1) {
    return ((fract(((x_1 + 2.5) / 30.0)) * 30.0) - 2.5);
}

float promenade(float x_2) {
    float along = _group_0_binding_0_vs.eye.x;
    return (((30.0 * ((smoothstep(-7.1, 1.9, along) * 0.5) + (smoothstep(10.1, 19.1, along) * 0.5))) - 15.0) - x_2);
}

float bend(float x_3) {
    float _e1 = promenade(x_3);
    return (10.6 * smoothstep(19.0, 57.0, _e1));
}

float seedOak(vec2 p_2) {
    vec3 a = vec3(0.0);
    a = fract((vec3(p_2.xyx) * vec3(0.1031, 0.103, 0.0973)));
    vec3 _e10 = a;
    vec3 _e11 = a;
    vec3 _e12 = a;
    a = (_e10 + vec3(dot(_e11, (_e12.yxz + vec3(33.33)))));
    float _e21 = a.x;
    float _e23 = a.y;
    float _e26 = a.z;
    return fract(((_e21 + _e23) * _e26));
}

float leafMass(vec2 p_3) {
    vec2 cell = floor(p_3);
    vec2 f = fract(p_3);
    vec2 s = ((f * f) * (vec2(3.0) - (2.0 * f)));
    float _e10 = seedOak(cell);
    float _e15 = seedOak((cell + vec2(1.0, 0.0)));
    float _e22 = seedOak((cell + vec2(0.0, 1.0)));
    float _e26 = seedOak((cell + vec2(1.0)));
    return mix(mix(_e10, _e15, s.x), mix(_e22, _e26, s.x), s.y);
}

float breeze(vec2 q_1, float t) {
    float front = ((2.18 * t) - dot(q_1, vec2(0.29, 0.13)));
    float pressure = ((0.5 + (0.31 * sin(front))) + (0.19 * sin(((1.73 * front) + (0.6 * t)))));
    return ((1.16 * smoothstep(0.18, 0.9, pressure)) - 0.24);
}

float boxline(vec2 p_4, vec2 e) {
    vec2 d_1 = (abs(p_4) - e);
    return abs(max(d_1.x, d_1.y));
}

float chalk(vec2 p_5) {
    float d = 0.0;
    vec2 a_1 = abs(p_5);
    vec2 box = (vec2(26.25, 17.0) - a_1);
    float spot = length((box - vec2(5.5, 17.0)));
    d = min(max(a_1.x, (a_1.y - 17.0)), abs((length(a_1) - 4.575)));
    float _e22 = d;
    float _e26 = boxline(a_1, vec2(26.25, 17.0));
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
    d = min(_e69, min((spot - 0.102), (length(a_1) - 0.11)));
    float _e77 = d;
    return (1.0 - smoothstep(0.021, 0.063, _e77));
}

bool nearBoots(vec2 p_6) {
    bool local_14 = false;
    vec4 _e3 = _group_0_binding_0_vs.footprint;
    if (all(greaterThanEqual(p_6, _e3.xy))) {
        vec4 _e11 = _group_0_binding_0_vs.footprint;
        local_14 = all(lessThanEqual(p_6, _e11.zw));
    } else {
        local_14 = false;
    }
    bool _e16 = local_14;
    return _e16;
}

float rise(float x_4, float z) {
    float _e2 = promenade(x_4);
    return ((0.79 * smoothstep(23.0, 65.0, _e2)) * clamp(((z + 23.15) / 4.25), 0.0, 1.0));
}

float canopy(vec3 p_7) {
    float t_1 = _group_0_binding_0_vs.frame.x;
    float _e20 = _group_0_binding_0_vs.projection.z;
    vec2 pt = ((p_7.xz + (vec2(1.56, 0.88) * p_7.y)) + ((_e20 == 22.0) ? vec2(-4.0, -2.5) : vec2(0.0)));
    float crown = (pt.y - ((2.68 + (3.29 * cos(((0.269 * pt.x) + 1.3)))) + (0.96 * cos(((0.731 * pt.x) - 0.8)))));
    float far = ((-(pt.y) - 12.7) + (3.61 * sin(((0.301 * pt.x) + 0.68))));
    float edge = max(far, crown);
    if ((edge < -4.4)) {
        return 0.0;
    }
    vec2 q_3 = vec2((pt.x - (0.251 * pt.y)), (pt.y + (0.311 * pt.x)));
    float _e78 = leafMass((q_3 * vec2(0.65, 0.88)));
    float _e83 = leafMass((q_3 * vec2(1.61, 2.21)));
    vec2 flutter = vec2(sin(((1.07 * t_1) + (19.0 * _e78))), cos(((1.35 * t_1) + (21.0 * _e83))));
    float _e104 = leafMass(((q_3 * vec2(4.6, 6.13)) + (flutter * 0.062)));
    float gap = (((0.43 * _e78) + (0.39 * _e83)) + (0.18 * _e104));
    float shade = smoothstep(-0.54, 0.56, (edge + ((gap - 0.48) * 9.4)));
    float speckles = (1.0 - smoothstep(0.152, 0.271, (gap + (0.263 * (_e104 - 0.5)))));
    return (shade * (1.0 - (0.977 * speckles)));
}

float sq(float x_5) {
    return (x_5 * x_5);
}

vec2 atlas(vec2 q_2, bool secondary) {
    float _e5 = _group_0_binding_0_vs.light.x;
    float _e12 = _group_0_binding_0_vs.light.y;
    vec2 p_9 = (((q_2 - vec2(_e5, 0.0)) / vec2(_e12)) + vec2(0.5));
    float _e30 = _group_0_binding_0_vs.frame.w;
    return vec2(p_9.x, ((_e30 > 0.005) ? ((p_9.y * 0.5) + (secondary ? 0.5 : 0.0)) : p_9.y));
}

float meadowVisibility(vec2 uv, float reference) {
    ivec2 size = ivec2(uvec2(textureSize(_group_1_binding_0_vs, 0).xy));
    ivec2 last = (size - ivec2(1));
    vec2 texel = clamp(((uv * vec2(size)) - vec2(0.5)), vec2(0.0), vec2(last));
    ivec2 a_2 = ivec2(texel);
    ivec2 b = min((a_2 + ivec2(1)), last);
    vec2 f_1 = fract(texel);
    float _e31 = texelFetch(_group_1_binding_0_vs, ivec2(min(uvec2(a_2), (uvec2(textureSize(_group_1_binding_0_vs, 0).xy) - uvec2(1u)))), 0).x;
    float _e41 = texelFetch(_group_1_binding_0_vs, ivec2(min(uvec2(ivec2(b.x, a_2.y)), (uvec2(textureSize(_group_1_binding_0_vs, 0).xy) - uvec2(1u)))), 0).x;
    float _e51 = texelFetch(_group_1_binding_0_vs, ivec2(min(uvec2(ivec2(a_2.x, b.y)), (uvec2(textureSize(_group_1_binding_0_vs, 0).xy) - uvec2(1u)))), 0).x;
    float _e58 = texelFetch(_group_1_binding_0_vs, ivec2(min(uvec2(b), (uvec2(textureSize(_group_1_binding_0_vs, 0).xy) - uvec2(1u)))), 0).x;
    vec4 taps = vec4(_e31, _e41, _e51, _e58);
    vec4 lit = step(vec4(reference), taps);
    return mix(mix(lit.x, lit.y, f_1.x), mix(lit.z, lit.w, f_1.x), f_1.y);
}

float tuftLight(vec2 root_1, bool fill) {
    vec2 _e2 = atlas(root_1, fill);
    float _e9 = _group_0_binding_0_vs.light.y;
    vec2 a_3 = (vec2(0.046, 0.021) / vec2(_e9));
    vec2 b_1 = vec2(-(a_3.y), a_3.x);
    float _e18 = meadowVisibility(_e2, 0.973);
    float _e22 = meadowVisibility((_e2 + a_3), 0.973);
    float _e27 = meadowVisibility((_e2 - a_3), 0.973);
    float _e32 = meadowVisibility((_e2 + b_1), 0.973);
    float _e37 = meadowVisibility((_e2 - b_1), 0.973);
    return (0.2 * ((((_e18 + _e22) + _e27) + _e32) + _e37));
}

vec2 sunTown(vec3 p_8) {
    return ((((p_8.xz + (vec2(1.56, 0.88) * p_8.y)) + vec2(0.0, 19.0)) / vec2(120.0, 80.0)) + vec2(0.5));
}

float meadowVisibility_1(vec2 uv_1, float reference_1) {
    ivec2 size_1 = ivec2(uvec2(textureSize(_group_2_binding_3_vs, 0).xy));
    ivec2 last_1 = (size_1 - ivec2(1));
    vec2 texel_1 = clamp(((uv_1 * vec2(size_1)) - vec2(0.5)), vec2(0.0), vec2(last_1));
    ivec2 a_4 = ivec2(texel_1);
    ivec2 b_2 = min((a_4 + ivec2(1)), last_1);
    vec2 f_2 = fract(texel_1);
    float _e31 = texelFetch(_group_2_binding_3_vs, ivec2(min(uvec2(a_4), (uvec2(textureSize(_group_2_binding_3_vs, 0).xy) - uvec2(1u)))), 0).x;
    float _e41 = texelFetch(_group_2_binding_3_vs, ivec2(min(uvec2(ivec2(b_2.x, a_4.y)), (uvec2(textureSize(_group_2_binding_3_vs, 0).xy) - uvec2(1u)))), 0).x;
    float _e51 = texelFetch(_group_2_binding_3_vs, ivec2(min(uvec2(ivec2(a_4.x, b_2.y)), (uvec2(textureSize(_group_2_binding_3_vs, 0).xy) - uvec2(1u)))), 0).x;
    float _e58 = texelFetch(_group_2_binding_3_vs, ivec2(min(uvec2(b_2), (uvec2(textureSize(_group_2_binding_3_vs, 0).xy) - uvec2(1u)))), 0).x;
    vec4 taps_1 = vec4(_e31, _e41, _e51, _e58);
    vec4 lit_1 = step(vec4(reference_1), taps_1);
    return mix(mix(lit_1.x, lit_1.y, f_2.x), mix(lit_1.z, lit_1.w, f_2.x), f_2.y);
}

vec4 projectPoint(vec2 offset, float height) {
    bool local_15 = false;
    bool local_16 = false;
    vec4 a_5 = _group_0_binding_0_vs.angle;
    vec4 eye = _group_0_binding_0_vs.eye;
    vec4 lens = _group_0_binding_0_vs.projection;
    float dx = dot(offset, a_5.xy);
    float dz = dot(offset, vec2(-(a_5.y), a_5.x));
    float up = ((eye.w * height) - (eye.z * dz));
    float depth = ((lens.z - (eye.w * dz)) - (eye.z * height));
    float _e40 = _group_0_binding_0_vs.option.x;
    float _e45 = _group_0_binding_0_vs.light.w;
    float _e64 = _group_0_binding_0_vs.light.w;
    if (!((_e64 < -2.5))) {
        float _e73 = _group_0_binding_0_vs.impact.x;
        if ((_e73 != 0.0)) {
            float _e81 = _group_0_binding_0_vs.option.y;
            local_16 = (_e81 > 0.5);
        } else {
            local_16 = false;
        }
        bool _e85 = local_16;
        local_15 = _e85;
    } else {
        local_15 = true;
    }
    bool _e87 = local_15;
    return vec4(((((dx * a_5.z) - (up * a_5.w)) * lens.x) + ((_e45 == -2.0) ? (_e40 * depth) : 0.0)), ((((up * a_5.z) + (dx * a_5.w)) * lens.y) + (depth * lens.w)), (depth - (_e87 ? 0.34 : 2.0)), depth);
}

void main() {
    uint corner = _p2vs_location0;
    uint origin = _p2vs_location1;
    float x = 0.0;
    float localX = 0.0;
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    bool local_3 = false;
    bool local_4 = false;
    bool local_5 = false;
    bool local_6 = false;
    bool local_7 = false;
    float cut = 0.0;
    bool local_8 = false;
    bool local_9 = false;
    vec3 root = vec3(0.0);
    vec2 press = vec2(0.0);
    float weight = 0.0;
    uint j = 0u;
    bool local_10 = false;
    vec3 point = vec3(0.0);
    bool local_11 = false;
    bool local_12 = false;
    vec3 p = vec3(0.0);
    float sun = 0.0;
    bool local_13 = false;
    uint instance = (origin + (corner >> 2u));
    vec2 attr = vec2(float((corner & 1u)), float(((corner >> 1u) & 1u)));
    vec4 eye_1 = _group_0_binding_0_vs.eye;
    vec4 lens_1 = _group_0_binding_0_vs.projection;
    float t_2 = _group_0_binding_0_vs.frame.x;
    float _e28 = _group_0_binding_0_vs.light.w;
    bool walking = (_e28 < -2.5);
    Facet skip = Facet(vec4(0.0, 0.0, 2.0, 1.0), vec3(0.0), attr, 14u, vec4(0.0), 0.0);
    if ((instance >= 69760u)) {
        Facet _tmp_return = skip;
        gl_Position = _tmp_return.position;
        _vs2fs_location0 = _tmp_return.pos;
        _vs2fs_location1 = _tmp_return.uv;
        _vs2fs_location2 = _tmp_return.kind;
        _vs2fs_location3 = _tmp_return.tint;
        _vs2fs_location4 = _tmp_return.streetShift;
        gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
        return;
    }
    bool hedge = (instance < 7680u);
    uint index = (hedge ? instance : (instance - 7680u));
    vec2 cell_1 = vec2(float((index % 320u)), float((index / 320u)));
    float _e60 = hash((cell_1 + vec2(1.19)));
    float _e64 = hash((cell_1 + vec2(0.78)));
    float _e68 = hash((cell_1 + vec2(31.93)));
    float _e72 = hash((cell_1 + vec2(7.71)));
    x = ((((cell_1.x + _e60) + (0.94 * (_e68 - 0.5))) * 0.196) - 31.36);
    float z_1 = ((((cell_1.y + _e64) + (0.91 * (_e72 - 0.5))) * (hedge ? 0.174 : 0.196)) - (hedge ? 22.78 : 18.6));
    float _e100 = x;
    localX = _e100;
    if (walking) {
        float _e102 = x;
        float _e103 = streetX(_e102);
        localX = _e103;
        float _e110 = x;
        float _e118 = x;
        x = (((eye_1.x + 5.0) - (30.0 * fract((((eye_1.x + 5.0) - _e110) / 30.0)))) - ((_e118 > 0.0) ? 30.0 : 0.0));
    }
    float _e125 = x;
    vec2 offset_1 = (vec2(_e125, z_1) - eye_1.xy);
    float _e134 = _group_0_binding_0_vs.angle.y;
    float _e139 = _group_0_binding_0_vs.angle.x;
    float depth_1 = (lens_1.z - (eye_1.w * dot(offset_1, vec2(-(_e134), _e139))));
    if (!((depth_1 < 0.3))) {
        vec4 _e151 = _group_0_binding_0_vs.angle;
        local = ((abs(dot(offset_1, _e151.xy)) * lens_1.x) > (depth_1 + (1.5 * lens_1.x)));
    } else {
        local = true;
    }
    bool _e163 = local;
    if (!(_e163)) {
        if (walking) {
            float _e171 = x;
            float _e172 = bend(_e171);
            local_2 = (abs(((z_1 + 18.38) - _e172)) < 1.265);
        } else {
            local_2 = false;
        }
        bool _e178 = local_2;
        local_1 = _e178;
    } else {
        local_1 = true;
    }
    bool _e180 = local_1;
    if (_e180) {
        Facet _tmp_return = skip;
        gl_Position = _tmp_return.position;
        _vs2fs_location0 = _tmp_return.pos;
        _vs2fs_location1 = _tmp_return.uv;
        _vs2fs_location2 = _tmp_return.kind;
        _vs2fs_location3 = _tmp_return.tint;
        _vs2fs_location4 = _tmp_return.streetShift;
        gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
        return;
    }
    float _e181 = localX;
    vec2 site = vec2(_e181, z_1);
    float _e186 = localX;
    float margin = smoothstep(-2.0, 0.64, max((abs(z_1) - 17.0), (abs(_e186) - 26.25)));
    float _e201 = leafMass(((site * vec2(0.33, 0.43)) + vec2(27.0)));
    float _e208 = leafMass(((site * vec2(1.23, 1.41)) + vec2(_e201)));
    float lush = smoothstep(0.22, 0.81, ((0.64 * _e208) + (0.36 * _e201)));
    float _e224 = leafMass(((site * vec2(0.51, 0.63)) + vec2(13.31)));
    float tall = smoothstep(0.49, 0.83, (_e224 + (0.13 * margin)));
    if ((_e60 < (0.116 + (0.19 * margin)))) {
        local_3 = (_e208 > (0.758 - (0.14 * margin)));
    } else {
        local_3 = false;
    }
    bool flower = local_3;
    if (!(flower)) {
        local_4 = (_e64 < ((0.081 + (0.52 * tall)) + (0.17 * margin)));
    } else {
        local_4 = false;
    }
    bool reed = local_4;
    if (reed) {
        local_5 = (_e60 < (0.14 + (0.21 * margin)));
    } else {
        local_5 = false;
    }
    bool _e266 = local_5;
    if (_e266) {
        local_6 = (_e224 > 0.54);
    } else {
        local_6 = false;
    }
    bool oat = local_6;
    if (!(reed)) {
        local_7 = flower;
    } else {
        local_7 = true;
    }
    bool _e282 = local_7;
    float reach = (((0.46 * tall) + (0.32 * margin)) + (0.22 * (_e282 ? 1.0 : 0.0)));
    float lag = ((0.035 + (0.16 * reach)) + (0.078 * _e68));
    float _e297 = breeze(site, (t_2 - lag));
    float air = (_e297 + (0.115 * sin((((t_2 * (3.37 + (0.72 * _e60))) + (_e68 * 19.0)) + z_1))));
    float goal = length(((abs(site) - vec2(25.0, 0.0)) * vec2(0.52, 0.29)));
    float _e321 = chalk(site);
    cut = ((mix(0.154, 0.252, margin) * (((0.344 + (0.48 * _e68)) + (0.67 * lush)) + (0.28 * tall))) * mix(0.24, 1.0, smoothstep(0.43, 1.48, goal)));
    float _e344 = localX;
    if ((abs(_e344) > 25.7)) {
        local_8 = !(walking);
    } else {
        local_8 = false;
    }
    bool _e352 = local_8;
    if (_e352) {
        if (!((z_1 > 0.0))) {
            float _e361 = _group_0_binding_0_vs.light.z;
            local_9 = (_e361 > 6.0);
        } else {
            local_9 = true;
        }
        bool _e365 = local_9;
        float run = (_e365 ? 1.18 : 0.39);
        vec2 strip = (abs(site) - vec2(26.25, 4.15));
        vec2 delta = (strip - vec2(clamp(strip.x, 0.31, run), 0.0));
        float _e380 = cut;
        cut = (_e380 * mix(0.14, 1.0, smoothstep(0.14, 0.51, (length(delta) + (0.06 * (_e68 - 0.5))))));
    }
    float _e394 = x;
    root = vec3(_e394, 0.0, z_1);
    float blade = attr.y;
    float _e408 = _group_0_binding_0_vs.contacts.x;
    vec3 _e410 = root;
    bool _e412 = nearBoots(_e410.xz);
    uint feet = (_e412 ? uint(_e408) : 0u);
    bool loop_init = true;
    while(true) {
        if (!loop_init) {
            uint _e491 = j;
            j = (_e491 + 1u);
        }
        loop_init = false;
        uint _e416 = j;
        if ((_e416 <= feet)) {
            local_10 = (blade > 0.5);
        } else {
            local_10 = false;
        }
        bool _e423 = local_10;
        if (_e423) {
        } else {
            break;
        }
        {
            vec4 _e426 = _group_0_binding_0_vs.ball;
            float _e431 = _group_0_binding_0_vs.spin.z;
            point = (_e426.xzy - vec3(0.0, 0.0, _e431));
            uint _e437 = j;
            if ((_e437 < feet)) {
                uint _e441 = j;
                vec4 _e444 = _group_0_binding_0_vs.boots[min(_e441, 15u)];
                point = _e444.xyz;
            }
            vec3 _e446 = root;
            vec3 _e448 = point;
            vec2 v = (_e446.xz - _e448.xy);
            float d_2 = dot(v, v);
            if ((d_2 < 0.29)) {
                float _e457 = point.z;
                local_11 = (_e457 < 0.29);
            } else {
                local_11 = false;
            }
            bool _e461 = local_11;
            if (_e461) {
                float _e465 = point.z;
                local_12 = (_e465 > -1.0);
            } else {
                local_12 = false;
            }
            bool _e469 = local_12;
            if (_e469) {
                uint _e470 = j;
                float _e480 = point.z;
                float push = ((1.0 - smoothstep(0.011, ((_e470 == feet) ? 0.288 : 0.172), d_2)) * (1.0 - smoothstep(0.02, 0.29, _e480)));
                float _e487 = weight;
                if ((push > _e487)) {
                    press = (v * push);
                    weight = push;
                }
            }
        }
    }
    float _e493 = cut;
    float tip = ((_e493 * (flower ? (1.18 + (0.46 * _e64)) : (reed ? (1.22 + (0.48 * _e68)) : 1.21))) * mix(1.0, 0.79, smoothstep(0.25, 0.69, (lens_1.y / lens_1.z))));
    float _e516 = cut;
    float _e524 = cut;
    float width = (flower ? (0.58 * tip) : (reed ? (0.14 + (0.86 * _e524)) : (0.186 + (_e516 * (0.77 + (1.39 * _e60))))));
    float bendAmount = ((((0.38 + (0.34 * reach)) + (0.09 * _e60)) * air) * (1.0 - (0.58 * _e321)));
    vec4 _e548 = _group_0_binding_0_vs.angle;
    float bendView = dot(_e548.xy, vec2(0.96, 0.32));
    float _e560 = weight;
    float lean = ((tip * ((((_e72 - 0.51) * 0.54) + 0.065) + (bendAmount * (1.0 - _e560)))) * blade);
    float height_1 = (tip * (1.0 - ((0.39 * bendAmount) * bendAmount)));
    float shift = ((((0.69 * bendAmount) * bendView) * tip) / width);
    vec4 _e580 = _group_0_binding_0_vs.angle;
    float _e585 = _group_0_binding_0_vs.angle.y;
    float _e590 = _group_0_binding_0_vs.angle.x;
    vec2 axis = (_e580.xy + (vec2(-(_e585), _e590) * ((_e64 - 0.5) * 1.12)));
    vec2 across = ((axis * (attr.x - 0.5)) * width);
    vec3 _e603 = root;
    vec2 _e609 = press;
    vec2 q_4 = (((_e603.xz + across) + ((lean * axis) * bendView)) + ((_e609 * blade) * 0.62));
    float _e615 = weight;
    p = vec3(q_4.x, ((((height_1 * (1.0 - (0.89 * _e615))) * (1.0 - (0.35 * _e321))) * blade) - 0.004), q_4.y);
    if (walking) {
        float _e633 = p.y;
        float _e634 = x;
        float _e635 = rise(_e634, z_1);
        p.y = (_e633 + _e635);
    }
    float _e637 = localX;
    float _e640 = canopy(vec3(_e637, 0.049, z_1));
    float pigment = clamp((((((0.075 + (0.097 * _e72)) + (0.27 * lush)) + (0.547 * _e201)) + (0.014 * air)) + (0.074 * tall)), 0.0, 1.0);
    vec3 light = (mix(vec3(0.3, 0.512, 0.178), vec3(0.856, 0.892, 0.387), pigment) + (vec3(0.117, 0.023, 0.035) * (_e224 - 0.45)));
    vec3 dark = mix(vec3(0.058, 0.17, 0.163), vec3(0.319, 0.496, 0.287), pigment);
    float _e688 = localX;
    float _e694 = sq((((z_1 + 1.36) + (_e688 * 0.142)) / 5.37));
    float _e699 = localX;
    float pool = ((0.27 * exp(-(_e694))) + (0.14 * cos(((0.504 * _e699) - (0.434 * z_1)))));
    vec3 evening = mix(vec3(0.047, 0.135, 0.176), vec3(0.29, 0.545, 0.392), clamp((((0.16 + (0.62 * pigment)) + pool) - (0.12 * _e640)), 0.0, 1.0));
    float _e740 = _group_0_binding_0_vs.frame.w;
    vec3 chalkColor = mix(vec3(1.0, 0.983, 0.872), vec3(0.699, 0.753, 0.651), max(_e740, _e640));
    float _e747 = _group_0_binding_0_vs.frame.w;
    vec3 tintRoot = mix(mix(light, dark, _e640), evening, _e747);
    float typeId = (reed ? (oat ? 6.0 : 4.0) : (flower ? 2.0 : 0.0));
    vec3 dye = mix(tintRoot, chalkColor, (_e321 * 0.17));
    vec3 _e759 = root;
    float _e762 = tuftLight(_e759.xz, false);
    sun = _e762;
    float _e767 = _group_0_binding_0_vs.frame.w;
    if ((_e767 > 0.005)) {
        float _e770 = sun;
        vec3 _e771 = root;
        float _e774 = tuftLight(_e771.xz, true);
        sun = (_e770 * (0.59 + (0.41 * _e774)));
    }
    if (!((z_1 > 2.0))) {
        local_13 = (z_1 < -10.0);
    } else {
        local_13 = true;
    }
    bool _e788 = local_13;
    if (_e788) {
        float _e790 = localX;
        vec2 _e793 = sunTown(vec3(_e790, 0.055, z_1));
        float _e795 = meadowVisibility_1(_e793, 0.98);
        float _e803 = _group_0_binding_0_vs.frame.w;
        float exposed = (smoothstep(0.39, 0.71, dye.y) * (1.0 - _e803));
        float _e807 = sun;
        sun = (_e807 * (1.0 - (((1.0 - _e795) * 0.91) * exposed)));
    }
    float _e822 = sun;
    vec4 material = vec4((dye * mix(vec3(0.29, 0.44, 0.57), vec3(1.0), _e822)), (fract(((3.23 * _e68) + (0.59 * _e72))) + typeId));
    float _e834 = root.x;
    float _e838 = root.z;
    root = vec3((_e834 + across.x), 0.0, (_e838 + across.y));
    vec3 _e843 = p;
    float _e848 = p.y;
    vec4 _e849 = projectPoint((_e843.xz - eye_1.xy), _e848);
    vec3 _e850 = root;
    Facet _tmp_return = Facet(_e849, _e850, attr, 14u, material, shift);
    gl_Position = _tmp_return.position;
    _vs2fs_location0 = _tmp_return.pos;
    _vs2fs_location1 = _tmp_return.uv;
    _vs2fs_location2 = _tmp_return.kind;
    _vs2fs_location3 = _tmp_return.tint;
    _vs2fs_location4 = _tmp_return.streetShift;
    gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
    return;
}

