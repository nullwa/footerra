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
};
struct Skeletons {
    mat4x4 joint[120];
    vec4 lineup;
    vec4 idleWind[2];
    vec4 sleeves[4];
    vec4 fabric[16];
    vec4 bike;
    vec4 rolling;
};
struct PackedVertex {
    vec3 position;
    vec3 normal;
    vec3 weights;
    uint id;
    uint fields;
};
struct Vertex {
    vec4 position;
    vec4 normal;
    vec4 weights;
    uint id;
};
struct Lit {
    vec4 position;
    vec3 normal;
    vec3 world;
    vec3 local;
    uvec2 item;
    vec2 uv;
    vec2 fold;
};
const vec3 SUN = vec3(-1.56, 1.0, -0.88);
const vec3 NORTH = vec3(0.637, 1.0, -0.38);
const vec3 SOUTH = vec3(-0.7, 1.0, -0.33);
const vec3 INK = vec3(0.114, 0.092, 0.111);

layout(std140) uniform Lens_block_0Fragment { Lens _group_0_binding_0_fs; };

smooth in vec3 _vs2fs_location0;
smooth in vec3 _vs2fs_location1;
smooth in vec3 _vs2fs_location2;
flat in uvec2 _vs2fs_location3;
smooth in vec2 _vs2fs_location4;
smooth in vec2 _vs2fs_location5;
layout(location = 0) out vec4 _fs2p_location0;

vec3 primary(float moon) {
    return normalize(mix(SUN, NORTH, moon));
}

float rake(vec3 n, float moon_1) {
    vec3 _e2 = primary(moon_1);
    return max(dot(n, _e2), ((moon_1 * dot(n, vec3(-0.5535889, 0.7908413, -0.26097766))) - 0.14));
}

float seedOak(vec2 p) {
    vec3 a = vec3(0.0);
    a = fract((vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973)));
    vec3 _e10 = a;
    vec3 _e11 = a;
    vec3 _e12 = a;
    a = (_e10 + vec3(dot(_e11, (_e12.yxz + vec3(33.33)))));
    float _e21 = a.x;
    float _e23 = a.y;
    float _e26 = a.z;
    return fract(((_e21 + _e23) * _e26));
}

float leafMass(vec2 p_1) {
    vec2 cell = floor(p_1);
    vec2 f = fract(p_1);
    vec2 s = ((f * f) * (vec2(3.0) - (2.0 * f)));
    float _e10 = seedOak(cell);
    float _e15 = seedOak((cell + vec2(1.0, 0.0)));
    float _e22 = seedOak((cell + vec2(0.0, 1.0)));
    float _e26 = seedOak((cell + vec2(1.0)));
    return mix(mix(_e10, _e15, s.x), mix(_e22, _e26, s.x), s.y);
}

float canopy(vec3 p_2) {
    float t = _group_0_binding_0_fs.frame.x;
    float _e20 = _group_0_binding_0_fs.projection.z;
    vec2 pt = ((p_2.xz + (vec2(1.56, 0.88) * p_2.y)) + ((_e20 == 22.0) ? vec2(-4.0, -2.5) : vec2(0.0)));
    float crown = (pt.y - ((2.68 + (3.29 * cos(((0.269 * pt.x) + 1.3)))) + (0.96 * cos(((0.731 * pt.x) - 0.8)))));
    float far = ((-(pt.y) - 12.7) + (3.61 * sin(((0.301 * pt.x) + 0.68))));
    float edge = max(far, crown);
    if ((edge < -4.4)) {
        return 0.0;
    }
    vec2 q = vec2((pt.x - (0.251 * pt.y)), (pt.y + (0.311 * pt.x)));
    float _e78 = leafMass((q * vec2(0.65, 0.88)));
    float _e83 = leafMass((q * vec2(1.61, 2.21)));
    vec2 flutter = vec2(sin(((1.07 * t) + (19.0 * _e78))), cos(((1.35 * t) + (21.0 * _e83))));
    float _e104 = leafMass(((q * vec2(4.6, 6.13)) + (flutter * 0.062)));
    float gap = (((0.43 * _e78) + (0.39 * _e83)) + (0.18 * _e104));
    float shade = smoothstep(-0.54, 0.56, (edge + ((gap - 0.48) * 9.4)));
    float speckles = (1.0 - smoothstep(0.152, 0.271, (gap + (0.263 * (_e104 - 0.5)))));
    return (shade * (1.0 - (0.977 * speckles)));
}

vec3 airColour(vec3 col, vec3 world) {
    vec4 _e5 = _group_0_binding_0_fs.eye;
    float _e11 = _group_0_binding_0_fs.angle.y;
    float _e15 = _group_0_binding_0_fs.angle.x;
    float depth = dot((world.xz - _e5.xy), vec2(_e11, -(_e15)));
    float distance_ = smoothstep(1.3, 16.0, depth);
    float _e33 = _group_0_binding_0_fs.frame.w;
    vec3 veil = mix(vec3(0.808, 0.776, 0.622), vec3(0.151, 0.361, 0.619), _e33);
    float _e38 = _group_0_binding_0_fs.frame.w;
    return mix(col, veil, (distance_ * (0.134 + (0.051 * _e38))));
}

void main() {
    Lit i = Lit(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3, _vs2fs_location4, _vs2fs_location5);
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    bool local_3 = false;
    bool local_4 = false;
    bool local_5 = false;
    vec3 n_1 = normalize(i.normal);
    float moon_2 = _group_0_binding_0_fs.frame.w;
    float _e7 = rake(n_1, moon_2);
    float lit = smoothstep(0.67, 0.791, _e7);
    float _e14 = canopy(i.world);
    float sunlit = (lit * (1.0 - ((1.0 - moon_2) * _e14)));
    vec3 beam = mix(vec3(1.0, 0.804, 0.492), vec3(0.255, 0.789, 1.0), moon_2);
    float _e43 = _group_0_binding_0_fs.frame.x;
    vec3 hot = mix(vec3(1.0, 0.642, 0.066), vec3(1.0, 1.0, 0.641), (0.55 + (0.45 * sin(((10.2 * i.world.y) - (_e43 * 8.0))))));
    if ((i.item.y == 1u)) {
        local = (i.uv.x == 0.0);
    } else {
        local = false;
    }
    bool _e64 = local;
    if (_e64) {
        local_1 = (i.local.y < 1.51);
    } else {
        local_1 = false;
    }
    bool hem = local_1;
    float _e76 = _group_0_binding_0_fs.light.w;
    if ((_e76 == -2.0)) {
        float lit_1 = smoothstep(-0.51, 0.41, dot(n_1, vec3(0.88, 0.47, -0.04)));
        _fs2p_location0 = vec4(mix(INK, vec3(1.0, 0.61, 0.192), lit_1), 1.0);
        return;
    }
    vec3 _e102 = airColour(mix(INK, beam, (sunlit * (hem ? 0.08 : 1.0))), i.world);
    if ((i.item.y < 32u)) {
        float _e115 = _group_0_binding_0_fs.light.w;
        local_2 = (float(i.item.x) == _e115);
    } else {
        local_2 = false;
    }
    bool _e118 = local_2;
    if (_e118) {
        local_3 = (i.item.y != 18u);
    } else {
        local_3 = false;
    }
    bool _e126 = local_3;
    if (_e126) {
        local_4 = (i.item.y != 7u);
    } else {
        local_4 = false;
    }
    bool _e134 = local_4;
    if (_e134) {
        local_5 = (i.item.y != 0u);
    } else {
        local_5 = false;
    }
    bool _e142 = local_5;
    _fs2p_location0 = vec4((_e142 ? hot : _e102), 1.0);
    return;
}

