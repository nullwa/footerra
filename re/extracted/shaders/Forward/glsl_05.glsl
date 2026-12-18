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

uniform highp sampler2DShadow _group_1_binding_0_fs;

layout(std140) uniform Skeletons_block_1Fragment { Skeletons _group_0_binding_1_fs; };

smooth in vec3 _vs2fs_location0;
smooth in vec3 _vs2fs_location1;
smooth in vec3 _vs2fs_location2;
flat in uvec2 _vs2fs_location3;
smooth in vec2 _vs2fs_location4;
smooth in vec2 _vs2fs_location5;
layout(location = 0) out vec4 _fs2p_location0;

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
    vec2 q_6 = vec2((pt.x - (0.251 * pt.y)), (pt.y + (0.311 * pt.x)));
    float _e78 = leafMass((q_6 * vec2(0.65, 0.88)));
    float _e83 = leafMass((q_6 * vec2(1.61, 2.21)));
    vec2 flutter = vec2(sin(((1.07 * t) + (19.0 * _e78))), cos(((1.35 * t) + (21.0 * _e83))));
    float _e104 = leafMass(((q_6 * vec2(4.6, 6.13)) + (flutter * 0.062)));
    float gap = (((0.43 * _e78) + (0.39 * _e83)) + (0.18 * _e104));
    float shade = smoothstep(-0.54, 0.56, (edge + ((gap - 0.48) * 9.4)));
    float speckles = (1.0 - smoothstep(0.152, 0.271, (gap + (0.263 * (_e104 - 0.5)))));
    return (shade * (1.0 - (0.977 * speckles)));
}

vec3 primary(float moon) {
    return normalize(mix(SUN, NORTH, moon));
}

float rake(vec3 n, float moon_1) {
    vec3 _e2 = primary(moon_1);
    return max(dot(n, _e2), ((moon_1 * dot(n, vec3(-0.5535889, 0.7908413, -0.26097766))) - 0.14));
}

vec2 atlas(vec2 q, bool secondary) {
    float _e5 = _group_0_binding_0_fs.light.x;
    float _e12 = _group_0_binding_0_fs.light.y;
    vec2 p_6 = (((q - vec2(_e5, 0.0)) / vec2(_e12)) + vec2(0.5));
    float _e30 = _group_0_binding_0_fs.frame.w;
    return vec2(p_6.x, ((_e30 > 0.005) ? ((p_6.y * 0.5) + (secondary ? 0.5 : 0.0)) : p_6.y));
}

float coverage(vec2 uv, float depth) {
    float _e4 = textureLod(_group_1_binding_0_fs, vec3(uv, depth), 0.0);
    return _e4;
}

float sunExposure(vec3 p_3, vec3 normal) {
    float _e7 = _group_0_binding_0_fs.frame.w;
    vec3 direction = mix(SUN, NORTH, _e7);
    float _e12 = _group_0_binding_0_fs.light.y;
    float texel = (_e12 / 2048.0);
    float slope = (1.0 - clamp(dot(normal, normalize(direction)), 0.0, 1.0));
    vec3 q_7 = (p_3 + ((normal * texel) * (0.61 + (slope * 1.29))));
    vec2 _e35 = atlas((q_7.xz - (direction.xz * q_7.y)), false);
    float biasRef = (0.975 - (0.22 * ((q_7.y + 0.0018) + (texel * 0.46))));
    vec2 d = vec2(0.00033203125, 0.00013671875);
    vec2 b = vec2(-(d.y), d.x);
    float _e54 = coverage((_e35 + d), biasRef);
    float _e56 = coverage((_e35 - d), biasRef);
    float _e59 = coverage((_e35 + b), biasRef);
    float _e62 = coverage((_e35 - b), biasRef);
    float blocked = ((((_e54 + _e56) + _e59) + _e62) * 0.25);
    return smoothstep(0.08, 0.91, blocked);
}

bool blonde(uint id) {
    bool local_25 = false;
    if ((id == 1u)) {
        float _e8 = _group_0_binding_1_fs.lineup.x;
        local_25 = (_e8 > 0.5);
    } else {
        local_25 = false;
    }
    bool _e12 = local_25;
    return _e12;
}

vec3 complexion(uint id_1) {
    bool _e1 = blonde(id_1);
    if (_e1) {
        return vec3(1.0, 0.792, 0.62);
    }
    switch(id_1) {
        case 1u: {
            return vec3(0.757, 0.444, 0.276);
        }
        case 2u: {
            return vec3(0.874, 0.584, 0.396);
        }
        case 3u: {
            return vec3(1.0, 0.8, 0.589);
        }
        case 4u: {
            return vec3(0.835, 0.48, 0.298);
        }
        case 5u: {
            return vec3(0.986, 0.718, 0.511);
        }
        case 6u: {
            return vec3(0.945, 0.631, 0.389);
        }
        case 7u: {
            return vec3(0.672, 0.367, 0.232);
        }
        default: {
            return vec3(0.987, 0.736, 0.476);
        }
    }
}

vec3 pigment(uint k, uint id_2) {
    bool local_26 = false;
    bool local_27 = false;
    bool local_28 = false;
    bool local_29 = false;
    bool local_30 = false;
    bool local_31 = false;
    bool local_32 = false;
    bool local_33 = false;
    bool local_34 = false;
    bool local_35 = false;
    bool local_36 = false;
    bool local_37 = false;
    bool local_38 = false;
    if (!((id_2 < 3u))) {
        local_26 = (id_2 == 6u);
    } else {
        local_26 = true;
    }
    bool home = local_26;
    vec3 cream = vec3(1.0, 0.951, 0.819);
    vec3 denim = vec3(0.231, 0.258, 0.284);
    vec3 tan_ = vec3(0.748, 0.593, 0.388);
    vec3 sneaker = (home ? vec3(0.079, 0.353, 0.303) : vec3(0.886, 0.297, 0.158));
    if (!((k == 7u))) {
        local_27 = (k == 18u);
    } else {
        local_27 = true;
    }
    bool _e40 = local_27;
    if (_e40) {
        bool _e41 = blonde(id_2);
        if (_e41) {
            return vec3(0.746, 0.588, 0.429);
        }
        switch(id_2) {
            case 1u: {
                return vec3(0.287, 0.141, 0.09);
            }
            case 2u: {
                return vec3(0.191, 0.148, 0.134);
            }
            case 3u: {
                return vec3(0.654, 0.32, 0.133);
            }
            case 4u: {
                return vec3(0.245, 0.135, 0.122);
            }
            case 5u: {
                return vec3(0.178, 0.126, 0.118);
            }
            case 6u: {
                return vec3(0.482, 0.24, 0.097);
            }
            case 7u: {
                return vec3(0.141, 0.099, 0.12);
            }
            default: {
                return vec3(0.188, 0.159, 0.143);
            }
        }
    }
    if (!((k == 0u))) {
        local_28 = (k == 14u);
    } else {
        local_28 = true;
    }
    bool _e86 = local_28;
    if (!(_e86)) {
        local_29 = (k == 17u);
    } else {
        local_29 = true;
    }
    bool _e93 = local_29;
    if (!(_e93)) {
        local_30 = (k == 19u);
    } else {
        local_30 = true;
    }
    bool _e100 = local_30;
    if (!(_e100)) {
        local_31 = (k == 20u);
    } else {
        local_31 = true;
    }
    bool _e107 = local_31;
    if (_e107) {
        vec3 _e108 = complexion(id_2);
        return _e108;
    }
    if ((k == 1u)) {
        bool _e111 = blonde(id_2);
        if (_e111) {
            return vec3(0.113, 0.633, 0.614);
        }
        switch(id_2) {
            case 1u: {
                return vec3(0.169, 0.635, 0.59);
            }
            case 2u: {
                return vec3(0.895, 0.924, 0.786);
            }
            case 3u: {
                return vec3(0.943, 0.425, 0.153);
            }
            case 4u: {
                return vec3(0.873, 0.261, 0.153);
            }
            case 5u: {
                return vec3(0.994, 0.725, 0.152);
            }
            case 6u: {
                return vec3(0.129, 0.527, 0.509);
            }
            case 7u: {
                return vec3(0.921, 0.335, 0.135);
            }
            default: {
                return vec3(0.137, 0.581, 0.527);
            }
        }
    }
    if ((k == 2u)) {
        bool _e150 = blonde(id_2);
        if (_e150) {
            return vec3(0.173, 0.222, 0.309);
        }
        if (!((id_2 == 3u))) {
            local_32 = (id_2 == 1u);
        } else {
            local_32 = true;
        }
        bool _e163 = local_32;
        if (_e163) {
            return vec3(0.921, 0.823, 0.626);
        }
        if (!((id_2 == 0u))) {
            local_33 = (id_2 == 7u);
        } else {
            local_33 = true;
        }
        bool _e176 = local_33;
        if (_e176) {
            return tan_;
        }
        return denim;
    }
    if (!((k == 3u))) {
        local_34 = (k == 6u);
    } else {
        local_34 = true;
    }
    bool _e185 = local_34;
    if (!(_e185)) {
        local_35 = (k == 10u);
    } else {
        local_35 = true;
    }
    bool _e192 = local_35;
    if (_e192) {
        return cream;
    }
    if ((k == 5u)) {
        return vec3(1.0, 0.73, 0.16);
    }
    if ((k == 31u)) {
        return vec3(0.068, 0.584, 0.546);
    }
    if ((k == 15u)) {
        if (!((id_2 == 4u))) {
            local_36 = (id_2 == 6u);
        } else {
            local_36 = true;
        }
        bool _e219 = local_36;
        return (_e219 ? sneaker : vec3(0.984, 0.748, 0.204));
    }
    if (!((id_2 == 2u))) {
        local_37 = (id_2 == 7u);
    } else {
        local_37 = true;
    }
    bool _e233 = local_37;
    if (!(_e233)) {
        local_38 = (id_2 == 1u);
    } else {
        local_38 = true;
    }
    bool _e240 = local_38;
    return (_e240 ? vec3(0.141, 0.229, 0.329) : sneaker);
}

vec3 satchel(uint k_1, uint id_3, vec3 q_1, vec2 uv_1) {
    vec3 shell = vec3(0.934, 0.276, 0.189);
    vec3 lining = vec3(0.656, 0.158, 0.143);
    vec3 trim = vec3(0.24, 0.193, 0.211);
    vec3 base = vec3(0.0);
    bool local_39 = false;
    bool local_40 = false;
    bool local_41 = false;
    bool local_42 = false;
    bool local_43 = false;
    bool local_44 = false;
    bool local_45 = false;
    vec3 col = vec3(0.0);
    bool local_46 = false;
    bool local_47 = false;
    bool local_48 = false;
    bool local_49 = false;
    bool local_50 = false;
    bool local_51 = false;
    vec3 canvas = vec3(1.0, 0.92, 0.694);
    vec3 binding = vec3(0.126, 0.112, 0.146);
    vec3 brass = vec3(1.0, 0.776, 0.322);
    switch(id_3) {
        case 1u:
        case 3u: {
            shell = vec3(0.106, 0.58, 0.532);
            lining = vec3(0.071, 0.398, 0.398);
            trim = vec3(0.117, 0.228, 0.291);
            break;
        }
        case 4u:
        case 6u: {
            shell = vec3(0.296, 0.335, 0.643);
            lining = vec3(0.195, 0.233, 0.477);
            trim = vec3(0.1, 0.164, 0.26);
            break;
        }
        case 2u:
        case 5u: {
            shell = vec3(0.92, 0.589, 0.12);
            lining = vec3(0.802, 0.351, 0.107);
            trim = vec3(0.289, 0.196, 0.135);
            break;
        }
        case 7u: {
            shell = vec3(0.719, 0.303, 0.566);
            lining = vec3(0.49, 0.2, 0.394);
            trim = vec3(0.219, 0.112, 0.276);
            break;
        }
        default: {
            break;
        }
    }
    float side = abs(q_1.z);
    float y = ((q_1.y + (0.013 * (1.0 - ((q_1.z * q_1.z) * 16.0)))) - (0.042 * q_1.z));
    float stitch = (1.0 - smoothstep(0.46, 0.64, fract((q_1.z * 38.0))));
    if ((k_1 == 32u)) {
        vec3 _e107 = lining;
        vec3 _e108 = shell;
        base = mix(_e107, _e108, smoothstep(1.348, 1.364, y));
        if ((abs((y - 1.369)) < 0.005)) {
            vec3 _e119 = base;
            base = mix(_e119, canvas, (0.62 * stitch));
        }
        if ((q_1.x < -0.364)) {
            local_39 = (side < 0.233);
        } else {
            local_39 = false;
        }
        bool _e131 = local_39;
        if (_e131) {
            float seam = abs((side - (0.211 - (0.86 * max(0.0, (y - 1.727))))));
            vec3 _e142 = base;
            base = (_e142 * (1.0 - (0.37 * (1.0 - smoothstep(0.002, 0.009, seam)))));
            vec2 v = vec2(q_1.z, ((y - 1.812) + (q_1.z * 0.055)));
            vec2 d_1 = (abs(v) - vec2(0.067, 0.032));
            float r = (length(max(d_1, vec2(0.0))) + min(0.0, max(d_1.x, d_1.y)));
            if ((r < 0.02)) {
                vec3 _e178 = trim;
                base = ((r < 0.012) ? canvas : _e178);
                if ((r < 0.004)) {
                    vec3 blue = vec3(0.131, 0.319, 0.424);
                    if (!((id_3 == 3u))) {
                        local_40 = (id_3 == 1u);
                    } else {
                        local_40 = true;
                    }
                    bool _e196 = local_40;
                    if (_e196) {
                        float stripe = abs((v.y + (v.x * 0.26)));
                        base = ((stripe < 0.012) ? brass : blue);
                        if ((stripe < 0.005)) {
                            base = canvas;
                        }
                    } else {
                        if (!((id_3 == 4u))) {
                            local_41 = (id_3 == 6u);
                        } else {
                            local_41 = true;
                        }
                        bool _e216 = local_41;
                        if (_e216) {
                            float face = length(v);
                            if ((face < 0.034)) {
                                base = brass;
                            }
                            if (!((length(vec2((abs(v.x) - 0.013), (v.y - 0.009))) < 0.006))) {
                                if ((face > 0.017)) {
                                    local_43 = (face < 0.024);
                                } else {
                                    local_43 = false;
                                }
                                bool _e241 = local_43;
                                if (_e241) {
                                    local_44 = (v.y < -0.008);
                                } else {
                                    local_44 = false;
                                }
                                bool _e248 = local_44;
                                local_42 = _e248;
                            } else {
                                local_42 = true;
                            }
                            bool _e250 = local_42;
                            if (_e250) {
                                base = binding;
                            }
                        } else {
                            base = blue;
                            if ((distance(v, vec2(0.034, 0.013)) < 0.014)) {
                                base = brass;
                            }
                            if ((v.y < max((0.025 - (1.26 * abs((v.x + 0.018)))), (0.002 - (1.15 * abs((v.x - 0.028))))))) {
                                base = canvas;
                            }
                        }
                    }
                }
            }
        }
        vec3 _e276 = base;
        return _e276;
    }
    if ((k_1 == 33u)) {
        vec3 _e279 = lining;
        vec3 _e280 = shell;
        if (!((id_3 == 3u))) {
            local_45 = (id_3 == 4u);
        } else {
            local_45 = true;
        }
        bool _e289 = local_45;
        col = (_e289 ? _e280 : _e279);
        if ((y > 1.564)) {
            vec3 _e294 = shell;
            col = _e294;
        }
        if ((abs((y - 1.544)) < 0.009)) {
            col = binding;
        }
        if (!((abs((y - 1.576)) < 0.0045))) {
            local_46 = (abs((y - 1.376)) < 0.004);
        } else {
            local_46 = true;
        }
        bool _e314 = local_46;
        if (_e314) {
            vec3 _e315 = col;
            col = mix(_e315, canvas, (0.58 * stitch));
        }
        if ((q_1.x < -0.516)) {
            local_47 = (q_1.z > 0.067);
        } else {
            local_47 = false;
        }
        bool _e328 = local_47;
        if (_e328) {
            local_48 = (q_1.z < 0.168);
        } else {
            local_48 = false;
        }
        bool _e335 = local_48;
        if (_e335) {
            local_49 = (abs((y - 1.43)) < 0.018);
        } else {
            local_49 = false;
        }
        bool _e344 = local_49;
        if (_e344) {
            col = ((id_3 == 4u) ? brass : canvas);
            if ((abs((y - 1.43)) < 0.006)) {
                local_50 = (q_1.z < 0.143);
            } else {
                local_50 = false;
            }
            bool _e359 = local_50;
            if (_e359) {
                vec3 _e360 = trim;
                col = _e360;
            }
        }
        vec3 _e361 = col;
        return _e361;
    }
    if ((k_1 == 34u)) {
        vec3 _e364 = trim;
        vec3 _e365 = shell;
        return ((abs(uv_1.x) < 0.57) ? _e365 : _e364);
    }
    if ((k_1 == 35u)) {
        if ((abs(uv_1.x) < 0.27)) {
            local_51 = (fract((uv_1.y * 61.0)) > 0.45);
        } else {
            local_51 = false;
        }
        bool _e386 = local_51;
        return (_e386 ? brass : binding);
    }
    if ((k_1 == 36u)) {
        vec3 _e390 = trim;
        return _e390;
    }
    if ((k_1 == 37u)) {
        return brass;
    }
    if ((k_1 == 38u)) {
        return ((uv_1.y > 0.78) ? canvas : brass);
    }
    vec3 _e399 = lining;
    vec3 _e400 = trim;
    return (((q_1.y + (0.15 * (q_1.x + 0.334))) > 1.507) ? _e400 : _e399);
}

vec3 schoolClothes(vec3 tone_1, uint k_2, uint id_4, vec3 q_2, vec2 uv_2) {
    bool local_52 = false;
    bool local_53 = false;
    bool local_54 = false;
    bool local_55 = false;
    bool local_56 = false;
    bool local_57 = false;
    vec3 denim_1 = vec3(0.134, 0.253, 0.328);
    vec3 cream_1 = vec3(1.0, 0.964, 0.832);
    vec3 coral = vec3(0.912, 0.247, 0.166);
    if ((k_2 == 1u)) {
        vec3 shirt = ((id_4 == 4u) ? vec3(1.0, 0.722, 0.148) : coral);
        vec3 trim_1 = ((id_4 == 0u) ? denim_1 : cream_1);
        if ((id_4 != 0u)) {
            local_52 = (uv_2.x > ((id_4 == 4u) ? 0.926 : 0.818));
        } else {
            local_52 = false;
        }
        bool _e41 = local_52;
        if (_e41) {
            local_53 = (uv_2.x < 1.01);
        } else {
            local_53 = false;
        }
        bool band = local_53;
        if ((uv_2.y < -0.15)) {
            local_54 = (uv_2.x == 0.0);
        } else {
            local_54 = false;
        }
        bool _e58 = local_54;
        if (!(_e58)) {
            local_55 = band;
        } else {
            local_55 = true;
        }
        bool _e63 = local_55;
        if (_e63) {
            return trim_1;
        }
        return ((id_4 == 0u) ? cream_1 : shirt);
    }
    if ((k_2 == 2u)) {
        return ((id_4 == 3u) ? vec3(0.737, 0.628, 0.418) : denim_1);
    }
    if ((k_2 == 3u)) {
        local_56 = (q_2.y > 0.23);
    } else {
        local_56 = false;
    }
    bool _e84 = local_56;
    if (_e84) {
        local_57 = (q_2.y < 0.256);
    } else {
        local_57 = false;
    }
    bool _e91 = local_57;
    if (_e91) {
        return ((id_4 == 0u) ? coral : denim_1);
    }
    if ((k_2 == 4u)) {
        return ((id_4 == 4u) ? coral : cream_1);
    }
    if ((k_2 == 15u)) {
        return ((id_4 == 4u) ? denim_1 : coral);
    }
    return tone_1;
}

float stroke(vec2 p_4, vec2 src, vec2 end, float width, float curve) {
    bool local_58 = false;
    vec2 d_2 = (end - src);
    float t_1 = clamp((dot((p_4 - src), d_2) / dot(d_2, d_2)), 0.0, 1.0);
    float w = ((4.0 * t_1) * (1.0 - t_1));
    float v_1 = abs((dot((p_4 - src), normalize(vec2(-(d_2.y), d_2.x))) - ((curve * w) * sign(d_2.x))));
    float _e40 = _group_0_binding_0_fs.projection.y;
    float _e44 = _group_0_binding_0_fs.projection.z;
    float h = (((width * w) * (1.34 - (0.8 * t_1))) * mix(1.0, 0.686, smoothstep(0.258, 0.585, (_e40 / _e44))));
    if (!((t_1 <= 0.0))) {
        local_58 = (t_1 >= 1.0);
    } else {
        local_58 = true;
    }
    bool _e61 = local_58;
    if (_e61) {
        return 0.0;
    }
    return (1.0 - smoothstep(0.0, 0.0025, max((v_1 - h), 0.0)));
}

vec3 walkLight(vec3 tone_2, vec3 p_5, vec3 q_3, vec3 n_1, vec3 view, uint k_3, float moon_2) {
    bool local_59 = false;
    bool local_60 = false;
    bool local_61 = false;
    bool local_62 = false;
    vec3 col_1 = vec3(0.0);
    bool local_63 = false;
    bool local_64 = false;
    bool local_65 = false;
    if (!((k_3 == 7u))) {
        local_59 = (k_3 == 18u);
    } else {
        local_59 = true;
    }
    bool hair = local_59;
    if (!((k_3 == 0u))) {
        local_60 = (k_3 == 14u);
    } else {
        local_60 = true;
    }
    bool _e24 = local_60;
    if (!(_e24)) {
        local_61 = (k_3 == 17u);
    } else {
        local_61 = true;
    }
    bool _e31 = local_61;
    if (!(_e31)) {
        local_62 = (k_3 == 20u);
    } else {
        local_62 = true;
    }
    bool skin = local_62;
    float theta = ((p_5.x + (0.87 * p_5.y)) * 0.20943952);
    vec2 mask = (vec2(sin(theta), cos(theta)) * (((4.774648 + p_5.z) + 18.38) - (0.45 * p_5.y)));
    float _e64 = _group_0_binding_0_fs.frame.x;
    float _e72 = leafMass(((mask * 1.15) + vec2((sin((_e64 * 0.92)) * 0.06))));
    float window = smoothstep(0.32, 0.71, _e72);
    float facing = max(0.0, dot(n_1, view));
    float brush = ((0.024 * sin(((q_3.z * 57.0) + (q_3.y * 83.0)))) + (0.029 * sin(((q_3.x * 93.0) - (q_3.y * 44.0)))));
    float flick = (brush * (skin ? 0.23 : 1.0));
    float light = (dot(n_1, vec3(-0.59455544, 0.7317605, 0.33321238)) + flick);
    float sky_1 = dot(n_1, vec3(0.30006838, 0.85624605, 0.42047796));
    float skyPlane = smoothstep(0.239, 0.334, (sky_1 + flick));
    vec3 shade_1 = ((tone_2 * vec3(0.594, 0.574, 0.684)) + vec3(0.025, 0.028, 0.065));
    vec3 reflected = ((tone_2 * vec3(0.849, 0.84, 0.866)) + vec3(0.039, 0.033, 0.04));
    col_1 = mix(shade_1, reflected, skyPlane);
    vec3 warm = ((tone_2 * vec3(1.014, 0.963, 0.853)) + vec3(0.126, 0.076, 0.025));
    float fill = smoothstep(0.255, 0.309, (light + (0.12 * window)));
    vec3 _e157 = col_1;
    col_1 = mix(_e157, warm, (fill * (0.61 + (0.39 * window))));
    if (skin) {
        col_1 = mix(((tone_2 * vec3(0.794, 0.62, 0.573)) + vec3(0.031, 0.013, 0.038)), ((tone_2 * vec3(1.037, 0.952, 0.812)) + vec3(0.036, 0.014, 0.04)), smoothstep(0.08, 0.158, light));
    }
    if (hair) {
        float crest = smoothstep(2.375, 2.495, ((q_3.y - (0.14 * q_3.x)) + (0.073 * q_3.z)));
        float lock = (((skyPlane * 0.163) + (0.49 * crest)) + (0.36 * fill));
        col_1 = mix(((tone_2 * vec3(0.56, 0.53, 0.72)) + vec3(0.026, 0.013, 0.036)), ((tone_2 * vec3(1.21, 0.99, 0.777)) + vec3(0.12, 0.06, 0.016)), lock);
    }
    vec3 _e229 = col_1;
    col_1 = (_e229 * mix(vec3(1.0), vec3(0.643, 0.822, 1.12), moon_2));
    vec3 amber = mix(vec3(1.0, 0.786, 0.408), vec3(0.415, 0.881, 1.0), moon_2);
    vec3 beam = mix(vec3(1.0, 0.964, 0.746), vec3(0.801, 0.986, 1.0), moon_2);
    float angle = (((1.0 - facing) + (0.204 * light)) + flick);
    float rim = (smoothstep(0.562, 0.628, angle) * smoothstep(0.157, 0.238, light));
    float hot = (smoothstep(0.79, 0.862, angle) * smoothstep(0.382, 0.45, light));
    float bounced = (smoothstep(0.713, 0.781, sky_1) * smoothstep(0.598, 0.672, (1.0 - facing)));
    float strength = ((hair ? 0.63 : 0.85) * (0.71 + (0.29 * window)));
    vec3 _e293 = col_1;
    col_1 = mix(_e293, amber, (max(rim, (bounced * 0.66)) * strength));
    vec3 _e299 = col_1;
    col_1 = mix(_e299, beam, (hot * (0.74 + (0.26 * window))));
    if ((k_3 == 32u)) {
        float hem = (q_3.y - (0.059 * q_3.z));
        float near = (1.0 - smoothstep(0.151, 0.227, abs(q_3.z)));
        if ((q_3.x < -0.387)) {
            local_63 = (hem < 1.647);
        } else {
            local_63 = false;
        }
        bool _e328 = local_63;
        if (_e328) {
            vec3 _e329 = col_1;
            col_1 = (_e329 * (1.0 - (0.29 * near)));
        }
        float _e344 = stroke(q_3.zy, vec2(0.213, 1.707), vec2(0.083, 1.772), 0.009, -0.013);
        vec3 _e345 = col_1;
        col_1 = mix(_e345, amber, (_e344 * 0.36));
    }
    if ((k_3 == 33u)) {
        local_64 = (abs(((q_3.y - (0.067 * q_3.z)) - 1.518)) < 0.012);
    } else {
        local_64 = false;
    }
    bool _e364 = local_64;
    if (_e364) {
        vec3 _e365 = col_1;
        col_1 = (_e365 * 0.732);
    }
    if (!((k_3 == 37u))) {
        local_65 = (k_3 == 38u);
    } else {
        local_65 = true;
    }
    bool _e376 = local_65;
    if (_e376) {
        vec3 _e377 = col_1;
        col_1 = mix(_e377, beam, (skyPlane * 0.64));
    }
    vec3 _e381 = col_1;
    return _e381;
}

float creases(vec3 q_4, uint k_4, vec2 uv_3) {
    float a_1 = 0.0;
    bool local_66 = false;
    bool local_67 = false;
    bool local_68 = false;
    vec2 front = vec2(q_4.z, q_4.y);
    vec2 v_2 = vec2(abs(q_4.z), q_4.y);
    vec2 side_1 = vec2(q_4.x, q_4.y);
    if ((k_4 == 1u)) {
        if ((uv_3.x > 0.26)) {
            float _e20 = a_1;
            float _e29 = stroke(side_1, vec2(-0.121, 1.803), vec2(0.053, 1.872), 0.006, -0.018);
            a_1 = (_e20 + _e29);
            float _e31 = a_1;
            float _e40 = stroke(side_1, vec2(0.123, 1.921), vec2(0.015, 1.902), 0.004, 0.012);
            a_1 = (_e31 + _e40);
            if ((uv_3.x > 0.92)) {
                local_66 = (uv_3.x < 0.94);
            } else {
                local_66 = false;
            }
            bool _e51 = local_66;
            if (_e51) {
                float _e52 = a_1;
                a_1 = (_e52 + 0.32);
            }
        } else {
            float _e55 = a_1;
            float _e64 = stroke(front, vec2(0.253, 1.768), vec2(0.167, 1.624), 0.007, -0.016);
            a_1 = (_e55 + _e64);
            float _e66 = a_1;
            float _e75 = stroke(front, vec2(-0.236, 1.782), vec2(-0.106, 1.688), 0.006, -0.008);
            a_1 = (_e66 + _e75);
            float _e77 = a_1;
            float _e86 = stroke(front, vec2(-0.265, 1.529), vec2(0.131, 1.373), 0.012, -0.022);
            a_1 = (_e77 + _e86);
            float _e88 = a_1;
            float _e97 = stroke(front, vec2(0.251, 1.411), vec2(0.041, 1.435), 0.009, 0.008);
            a_1 = (_e88 + _e97);
            float _e99 = a_1;
            float _e108 = stroke(v_2, vec2(0.224, 1.302), vec2(0.039, 1.344), 0.006, 0.015);
            a_1 = (_e99 + _e108);
            if ((uv_3.x == 0.0)) {
                local_67 = (uv_3.y < -0.18);
            } else {
                local_67 = false;
            }
            bool _e119 = local_67;
            if (_e119) {
                float _e120 = a_1;
                a_1 = (_e120 + 0.41);
            }
            if ((q_4.y < ((1.298 + (0.017 * sin((q_4.z * 9.0)))) + (0.047 * q_4.x)))) {
                float _e137 = a_1;
                a_1 = (_e137 + 0.59);
            }
        }
    } else {
        if ((k_4 == 2u)) {
            float _e142 = a_1;
            float _e151 = stroke(v_2, vec2(0.024, 1.15), vec2(0.224, 1.057), 0.008, -0.018);
            a_1 = (_e142 + _e151);
            float _e153 = a_1;
            float _e162 = stroke(v_2, vec2(0.232, 1.267), vec2(0.11, 1.218), 0.006, -0.011);
            a_1 = (_e153 + _e162);
            float _e164 = a_1;
            float _e173 = stroke(v_2, vec2(0.28, 0.951), vec2(0.135, 0.878), 0.005, 0.013);
            a_1 = (_e164 + _e173);
            if ((q_4.y > 0.845)) {
                local_68 = (q_4.y < 0.851);
            } else {
                local_68 = false;
            }
            bool _e184 = local_68;
            if (_e184) {
                float _e185 = a_1;
                a_1 = (_e185 + 0.53);
            }
        } else {
            if ((k_4 == 32u)) {
                if ((q_4.x < -0.369)) {
                    float _e193 = a_1;
                    float _e202 = stroke(front, vec2(0.229, 1.697), vec2(0.072, 1.765), 0.009, -0.013);
                    a_1 = (_e193 + _e202);
                    float _e204 = a_1;
                    float _e213 = stroke(front, vec2(0.202, 1.677), vec2(0.119, 1.723), 0.004, -0.004);
                    a_1 = (_e204 + _e213);
                    float _e215 = a_1;
                    float _e224 = stroke(front, vec2(-0.186, 1.674), vec2(0.111, 1.645), 0.007, -0.023);
                    a_1 = (_e215 + _e224);
                    float _e226 = a_1;
                    float _e235 = stroke(front, vec2(-0.152, 1.899), vec2(-0.034, 1.875), 0.006, -0.011);
                    a_1 = (_e226 + _e235);
                    float _e237 = a_1;
                    float _e246 = stroke(front, vec2(0.183, 1.884), vec2(0.131, 1.832), 0.005, -0.004);
                    a_1 = (_e237 + _e246);
                } else {
                    float _e248 = a_1;
                    float _e257 = stroke(side_1, vec2(-0.223, 1.594), vec2(-0.307, 1.681), 0.009, -0.008);
                    a_1 = (_e248 + _e257);
                    float _e259 = a_1;
                    float _e268 = stroke(side_1, vec2(-0.391, 1.586), vec2(-0.261, 1.614), 0.006, 0.008);
                    a_1 = (_e259 + _e268);
                }
            } else {
                if ((k_4 == 33u)) {
                    float _e272 = a_1;
                    float _e281 = stroke(front, vec2(0.223, 1.509), vec2(0.067, 1.481), 0.007, 0.004);
                    a_1 = (_e272 + _e281);
                    float _e283 = a_1;
                    float _e292 = stroke(front, vec2(-0.183, 1.408), vec2(-0.03, 1.443), 0.009, 0.013);
                    a_1 = (_e283 + _e292);
                    float _e294 = a_1;
                    float _e303 = stroke(front, vec2(-0.193, 1.422), vec2(-0.098, 1.458), 0.004, 0.002);
                    a_1 = (_e294 + _e303);
                }
            }
        }
    }
    float _e305 = a_1;
    return min(1.0, _e305);
}

vec3 expression(vec3 color_1, vec3 q_5, uint k_5, uint id_5, float sky) {
    bool local_69 = false;
    bool local_70 = false;
    bool local_71 = false;
    bool local_72 = false;
    bool local_73 = false;
    bool local_74 = false;
    bool local_75 = false;
    bool local_76 = false;
    bool local_77 = false;
    bool local_78 = false;
    bool local_79 = false;
    bool local_80 = false;
    bool local_81 = false;
    bool local_82 = false;
    bool local_83 = false;
    bool local_84 = false;
    bool local_85 = false;
    bool local_86 = false;
    bool local_87 = false;
    bool local_88 = false;
    bool local_89 = false;
    bool local_90 = false;
    bool local_91 = false;
    bool local_92 = false;
    bool local_93 = false;
    bool local_94 = false;
    bool local_95 = false;
    float h_1 = ((q_5.y - 2.155) * 1000.0);
    float x = (abs(q_5.z) * 1000.0);
    float focus = _group_0_binding_1_fs.joint[min(((id_5 * 15u) + 14u), 119u)][0][1];
    float run = _group_0_binding_1_fs.joint[min(((id_5 * 15u) + 14u), 119u)][0][0];
    vec3 ink = vec3(0.157, 0.084, 0.068);
    vec3 warm_1 = vec3(0.557, 0.207, 0.126);
    if ((k_5 == 20u)) {
        return ((h_1 < 96.0) ? (color_1 * vec3(0.784, 0.589, 0.552)) : color_1);
    }
    if ((k_5 == 14u)) {
        return (color_1 * vec3(0.928, 0.775, 0.725));
    }
    if ((k_5 == 19u)) {
        return (warm_1 * 0.69);
    }
    if (!((q_5.x < 0.026))) {
        local_69 = (h_1 > 234.0);
    } else {
        local_69 = true;
    }
    bool _e75 = local_69;
    if (_e75) {
        return color_1;
    }
    float _e79 = _group_0_binding_0_fs.light.w;
    if ((_e79 >= -2.5)) {
        float _e94 = _group_0_binding_1_fs.joint[min(((id_5 * 15u) + 14u), 119u)][3][3];
        local_70 = (_e94 < -0.5);
    } else {
        local_70 = false;
    }
    bool _e98 = local_70;
    if (_e98) {
        if ((x > 24.0)) {
            local_71 = (x < 96.0);
        } else {
            local_71 = false;
        }
        bool _e106 = local_71;
        if (_e106) {
            local_72 = (abs(((h_1 - 174.0) + ((x - 49.0) * 0.36))) < 4.5);
        } else {
            local_72 = false;
        }
        bool _e120 = local_72;
        if (_e120) {
            return ink;
        }
        if ((x > 25.0)) {
            local_73 = (x < 85.0);
        } else {
            local_73 = false;
        }
        bool _e128 = local_73;
        if (_e128) {
            local_74 = (abs((abs((h_1 - 132.0)) - ((x - 25.0) * 0.3))) < 4.5);
        } else {
            local_74 = false;
        }
        bool _e143 = local_74;
        if (_e143) {
            return ink;
        }
        if ((x < 45.0)) {
            local_75 = (abs(((h_1 - 73.0) + ((0.008 * x) * x))) < (5.0 + (12.0 * (1.0 - (x / 45.0)))));
        } else {
            local_75 = false;
        }
        bool _e165 = local_75;
        if (_e165) {
            return ink;
        }
        return color_1;
    }
    float _e169 = _group_0_binding_0_fs.light.w;
    if ((_e169 >= -2.5)) {
        float _e184 = _group_0_binding_1_fs.joint[min(((id_5 * 15u) + 14u), 119u)][3][3];
        local_76 = (_e184 > 0.5);
    } else {
        local_76 = false;
    }
    bool _e188 = local_76;
    if (_e188) {
        float shade_2 = (1.0 - smoothstep(111.0, 195.0, h_1));
        vec3 skin_1 = mix((color_1 * vec3(0.45, 0.54, 0.78)), color_1, shade_2);
        if ((x > 25.0)) {
            local_77 = (x < 96.0);
        } else {
            local_77 = false;
        }
        bool _e207 = local_77;
        if (_e207) {
            local_78 = (abs(((h_1 - 179.0) + ((x - 49.0) * 0.43))) < 5.0);
        } else {
            local_78 = false;
        }
        bool _e221 = local_78;
        if (_e221) {
            return ink;
        }
        if ((x > 26.0)) {
            local_79 = (x < 88.0);
        } else {
            local_79 = false;
        }
        bool _e229 = local_79;
        if (_e229) {
            local_80 = (abs((abs((h_1 - 133.0)) - ((x - 26.0) * 0.32))) < 5.0);
        } else {
            local_80 = false;
        }
        bool _e244 = local_80;
        if (_e244) {
            return ink;
        }
        if ((h_1 < 126.0)) {
            local_81 = (h_1 > 43.0);
        } else {
            local_81 = false;
        }
        bool _e252 = local_81;
        if (_e252) {
            local_82 = (abs(((x - 68.0) - ((126.0 - h_1) * 0.083))) < 10.0);
        } else {
            local_82 = false;
        }
        bool _e266 = local_82;
        if (_e266) {
            return ((x < 69.0) ? vec3(0.98, 1.0, 1.0) : vec3(0.43, 0.82, 0.99));
        }
        if ((x < 46.0)) {
            local_83 = (abs(((h_1 - 64.0) + ((0.008 * x) * x))) < (6.0 + (10.0 * (1.0 - (x / 46.0)))));
        } else {
            local_83 = false;
        }
        bool _e299 = local_83;
        if (_e299) {
            return ink;
        }
        return skin_1;
    }
    vec3 c = mix(color_1, (color_1 * vec3(0.87, 0.718, 0.66)), smoothstep(191.0, 206.0, h_1));
    float u = ((x - 55.0) / 32.0);
    float arch = (1.0 - (u * u));
    float _e319 = _group_0_binding_0_fs.frame.x;
    float beat = fract(((_e319 * 0.279) + (float(id_5) * 0.37)));
    vec4 _e336 = _group_0_binding_1_fs.joint[min(((id_5 * 15u) + 14u), 119u)][2];
    float _e343 = _group_0_binding_0_fs.light.w;
    vec3 feeling = ((_e343 < -2.5) ? vec3(0.0) : _e336.xyz);
    float joy = feeling.x;
    float shout = feeling.y;
    float _e362 = _group_0_binding_0_fs.light.w;
    float shut = ((_e362 == -2.0) ? 0.0 : max(feeling.z, (1.0 - smoothstep(0.003, 0.022, abs((beat - 0.661))))));
    float brow = (((((177.0 + (0.316 * (x - 29.0))) - (max((x - 70.0), 0.0) * 0.723)) + (3.0 * arch)) - (focus * 9.0)) + (joy * (7.0 - (0.18 * (x - 29.0)))));
    float thick = (smoothstep(12.0, 39.0, x) * (1.0 - smoothstep(61.0, 98.0, x)));
    if ((abs((brow - h_1)) < (5.25 * thick))) {
        bool _e412 = blonde(id_5);
        return (_e412 ? vec3(0.374, 0.252, 0.184) : ink);
    }
    float y_1 = (138.0 + (0.122 * (x - 55.0)));
    float lower = (((y_1 - (13.0 * arch)) + ((joy * arch) * 8.0)) + ((feeling.z * arch) * 17.0));
    float upper = mix((y_1 + (23.8 * arch)), lower, shut);
    if ((arch > 0.0)) {
        if ((feeling.z > 0.84)) {
            local_84 = (abs((h_1 - lower)) < (4.0 + (1.3 * arch)));
        } else {
            local_84 = false;
        }
        bool _e451 = local_84;
        if (_e451) {
            return ink;
        }
        bool _e458 = blonde(id_5);
        if ((abs((h_1 - upper)) < ((2.5 + (1.3 * arch)) + (_e458 ? 1.4 : 0.0)))) {
            return ink;
        }
        if ((h_1 > lower)) {
            local_85 = (h_1 < upper);
        } else {
            local_85 = false;
        }
        bool _e469 = local_85;
        if (_e469) {
            float _e485 = _group_0_binding_0_fs.light.w;
            vec2 v_3 = (vec2((x - 53.0), ((h_1 - 145.0) * 0.831)) + ((_e485 == -2.0) ? vec2(5.5, -2.0) : vec2(0.0)));
            if ((distance(v_3, vec2((5.0 * sign(q_5.z)), 4.0)) < 3.69)) {
                return vec3(1.0, 0.989, 0.898);
            }
            bool _e503 = blonde(id_5);
            if (_e503) {
                local_86 = (length(v_3) < 16.0);
            } else {
                local_86 = false;
            }
            bool _e510 = local_86;
            if (_e510) {
                float pupil = length((v_3 - vec2(0.0, 2.0)));
                vec3 blue_1 = mix(vec3(0.069, 0.25, 0.524), vec3(0.281, 0.821, 1.0), smoothstep(-1.0, 12.0, -(v_3.y)));
                if (!((pupil < 7.1))) {
                    local_87 = (length(v_3) > 14.6);
                } else {
                    local_87 = true;
                }
                bool _e543 = local_87;
                return (_e543 ? vec3(0.041, 0.105, 0.198) : blue_1);
            }
            if ((length(v_3) < 14.0)) {
                if (!((id_5 == 0u))) {
                    local_88 = (id_5 == 3u);
                } else {
                    local_88 = true;
                }
                bool _e564 = local_88;
                vec3 amber_1 = (_e564 ? vec3(0.147, 0.295, 0.261) : vec3(0.347, 0.196, 0.121));
                return ((v_3.y < -4.0) ? amber_1 : (ink * 0.68));
            }
            return mix(vec3(0.794, 0.696, 0.566), vec3(1.0, 0.97, 0.879), sky);
        }
        if ((abs((h_1 - lower)) < (1.1 * arch))) {
            return (warm_1 * 0.561);
        }
    }
    if ((x > 74.0)) {
        local_89 = (x < 93.0);
    } else {
        local_89 = false;
    }
    bool _e595 = local_89;
    if (_e595) {
        local_90 = (h_1 > 106.0);
    } else {
        local_90 = false;
    }
    bool _e601 = local_90;
    if (_e601) {
        local_91 = (h_1 < 115.0);
    } else {
        local_91 = false;
    }
    bool _e607 = local_91;
    if (_e607) {
        local_92 = (fract(((x - (0.53 * h_1)) * 0.161)) < 0.238);
    } else {
        local_92 = false;
    }
    bool _e619 = local_92;
    if (_e619) {
        return (c * vec3(0.923, 0.737, 0.71));
    }
    if ((x > 10.0)) {
        local_93 = (x < 19.0);
    } else {
        local_93 = false;
    }
    bool _e632 = local_93;
    if (_e632) {
        local_94 = (abs(((h_1 - 88.0) - ((x - 10.0) * 0.24))) < 1.28);
    } else {
        local_94 = false;
    }
    bool _e646 = local_94;
    if (_e646) {
        return (warm_1 * 0.657);
    }
    float corner = ((41.0 + (joy * 8.0)) + (shout * 5.0));
    if ((x < corner)) {
        vec4 arms = _group_0_binding_1_fs.joint[min(((id_5 * 15u) + 14u), 119u)][1];
        float cheer = ((0.53 * max(arms.x, arms.y)) + (0.47 * min(arms.x, arms.y)));
        float smile = ((((0.411 + (0.34 * sin((float(id_5) * 2.66)))) - (0.56 * focus)) + (cheer * 0.434)) + (joy * 0.634));
        bool _e695 = blonde(id_5);
        float lip = (((59.0 + (((_e695 ? 0.35 : 0.235) * max(0.0, (x - 13.0))) * smile)) + (q_5.z * 49.0)) + (joy * 4.0));
        float t_2 = (1.0 - ((x * x) / (corner * corner)));
        float open = (((((1.1 + (smile * 5.2)) + (run * 13.0)) + (focus * 12.0)) + mix((cheer * 22.0), (5.0 + (25.0 * shout)), joy)) * t_2);
        if ((abs((h_1 - lip)) < ((2.17 * t_2) + 0.49))) {
            return ink;
        }
        if ((h_1 < lip)) {
            local_95 = (h_1 > (lip - open));
        } else {
            local_95 = false;
        }
        bool _e751 = local_95;
        if (_e751) {
            vec3 hollow = ((h_1 < (lip - (open * 0.59))) ? (warm_1 * 0.886) : (ink * 0.74));
            return ((h_1 > (lip - ((7.0 + (joy * 4.0)) * t_2))) ? vec3(0.989, 0.923, 0.804) : hollow);
        }
        if ((abs(((h_1 - lip) + open)) < (1.14 * t_2))) {
            return (warm_1 * 0.79);
        }
    }
    return c;
}

vec3 airColour(vec3 col_2, vec3 world) {
    vec4 _e5 = _group_0_binding_0_fs.eye;
    float _e11 = _group_0_binding_0_fs.angle.y;
    float _e15 = _group_0_binding_0_fs.angle.x;
    float depth_1 = dot((world.xz - _e5.xy), vec2(_e11, -(_e15)));
    float distance_ = smoothstep(1.3, 16.0, depth_1);
    float _e33 = _group_0_binding_0_fs.frame.w;
    vec3 veil = mix(vec3(0.808, 0.776, 0.622), vec3(0.151, 0.361, 0.619), _e33);
    float _e38 = _group_0_binding_0_fs.frame.w;
    return mix(col_2, veil, (distance_ * (0.134 + (0.051 * _e38))));
}

void main() {
    Lit i = Lit(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3, _vs2fs_location4, _vs2fs_location5);
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    bool local_3 = false;
    bool local_4 = false;
    bool local_5 = false;
    vec3 tone = vec3(0.0);
    bool local_6 = false;
    bool local_7 = false;
    bool local_8 = false;
    bool local_9 = false;
    bool local_10 = false;
    bool local_11 = false;
    bool local_12 = false;
    bool local_13 = false;
    bool local_14 = false;
    bool local_15 = false;
    vec3 shadow = vec3(0.0);
    vec3 color = vec3(0.0);
    bool local_16 = false;
    bool local_17 = false;
    bool local_18 = false;
    bool local_19 = false;
    bool local_20 = false;
    bool local_21 = false;
    bool local_22 = false;
    bool local_23 = false;
    bool local_24 = false;
    vec3 n_2 = normalize(i.normal);
    vec3 p_7 = i.world;
    float moon_3 = _group_0_binding_0_fs.frame.w;
    uint id_6 = i.item.x;
    uint k_6 = i.item.y;
    vec3 q_8 = i.local;
    vec4 eye = _group_0_binding_0_fs.eye;
    vec4 lens = _group_0_binding_0_fs.projection;
    float _e25 = _group_0_binding_0_fs.angle.y;
    float _e30 = _group_0_binding_0_fs.angle.x;
    vec2 position = (eye.xy + ((vec2(-(_e25), _e30) * eye.w) * lens.z));
    vec3 view_1 = normalize((vec3(position.x, (lens.z * eye.z), position.y) - p_7));
    if (!((k_6 == 1u))) {
        local = (k_6 == 2u);
    } else {
        local = true;
    }
    bool fabric = local;
    if (!((k_6 == 7u))) {
        local_1 = (k_6 == 18u);
    } else {
        local_1 = true;
    }
    bool hair_1 = local_1;
    if (!((k_6 == 17u))) {
        local_2 = (k_6 == 20u);
    } else {
        local_2 = true;
    }
    bool _e71 = local_2;
    if (!(_e71)) {
        local_3 = (k_6 == 19u);
    } else {
        local_3 = true;
    }
    bool _e78 = local_3;
    if (!(_e78)) {
        local_4 = (k_6 == 14u);
    } else {
        local_4 = true;
    }
    bool face_1 = local_4;
    if (!((k_6 == 0u))) {
        local_5 = face_1;
    } else {
        local_5 = true;
    }
    bool skin_2 = local_5;
    float _e93 = canopy(p_7);
    float tree = (_e93 * (1.0 - moon_3));
    float _e97 = rake(n_2, moon_3);
    float _e98 = sunExposure(p_7, n_2);
    float fill_1 = (smoothstep(0.43, 0.62, dot(n_2, vec3(-0.5535889, 0.7908413, -0.26097766))) * moon_3);
    float visible = max(_e98, fill_1);
    vec3 _e109 = pigment(k_6, id_6);
    tone = _e109;
    float _e114 = _group_0_binding_0_fs.light.w;
    bool title = (_e114 == -2.0);
    if (title) {
        if ((k_6 == 1u)) {
            tone = vec3(1.0, 0.943, 0.83);
        }
        if ((k_6 == 2u)) {
            tone = vec3(0.097, 0.426, 0.471);
        }
        if ((k_6 == 31u)) {
            tone = vec3(0.06, 0.74, 0.72);
        }
        if (!((k_6 == 4u))) {
            local_6 = (k_6 == 15u);
        } else {
            local_6 = true;
        }
        bool _e143 = local_6;
        if (!(_e143)) {
            local_7 = (k_6 == 16u);
        } else {
            local_7 = true;
        }
        bool _e150 = local_7;
        if (_e150) {
            tone = vec3(0.959, 0.269, 0.156);
        }
    }
    if ((k_6 >= 40u)) {
        vec3 enamel[8] = vec3[8](vec3(1.0, 0.358, 0.081), vec3(0.99, 0.925, 0.732), vec3(0.094, 0.089, 0.121), vec3(0.724, 0.833, 0.867), vec3(0.331, 0.146, 0.095), vec3(0.221, 0.236, 0.267), vec3(1.0, 0.704, 0.132), vec3(0.977, 0.086, 0.052));
        tone = enamel[min((k_6 - 40u), 7u)];
    } else {
        if ((k_6 >= 32u)) {
            vec3 _e197 = satchel(k_6, id_6, q_8, i.uv);
            tone = _e197;
        } else {
            float _e201 = _group_0_binding_0_fs.light.w;
            if ((_e201 < -2.5)) {
                vec3 _e204 = tone;
                vec3 _e206 = schoolClothes(_e204, k_6, id_6, q_8, i.uv);
                tone = _e206;
            }
        }
    }
    if ((k_6 == 1u)) {
        float _e214 = _group_0_binding_0_fs.light.w;
        local_8 = (_e214 >= -2.5);
    } else {
        local_8 = false;
    }
    bool _e218 = local_8;
    if (_e218) {
        if (!((id_6 == 4u))) {
            local_9 = (id_6 == 6u);
        } else {
            local_9 = true;
        }
        bool rolled = local_9;
        if (!((id_6 == 1u))) {
            local_10 = (id_6 == 3u);
        } else {
            local_10 = true;
        }
        bool piping = local_10;
        if (rolled) {
            local_11 = (i.uv.x > 0.819);
        } else {
            local_11 = false;
        }
        bool _e244 = local_11;
        if (_e244) {
            vec3 _e245 = tone;
            tone = mix(_e245, vec3(1.0, 0.872, 0.608), 0.36);
        }
        if (piping) {
            local_12 = (i.uv.x > 0.919);
        } else {
            local_12 = false;
        }
        bool _e259 = local_12;
        if (_e259) {
            vec3 _e260 = tone;
            tone = mix(_e260, vec3(1.0, 0.968, 0.832), 0.81);
        }
        if (!((id_6 == 7u))) {
            local_13 = (id_6 == 0u);
        } else {
            local_13 = true;
        }
        bool _e275 = local_13;
        if (_e275) {
            local_14 = (i.uv.y < -0.15);
        } else {
            local_14 = false;
        }
        bool _e283 = local_14;
        if (_e283) {
            local_15 = (i.uv.x == 0.0);
        } else {
            local_15 = false;
        }
        bool _e291 = local_15;
        if (_e291) {
            vec3 _e292 = tone;
            tone = (_e292 * 0.57);
        }
    }
    vec3 _e295 = tone;
    vec3 sun = (_e295 * mix(vec3(1.035, 1.0, 0.946), vec3(0.851, 0.955, 1.063), moon_3));
    vec3 _e306 = tone;
    shadow = ((_e306 * vec3(0.694, 0.674, 0.691)) + vec3(0.026, 0.025, 0.046));
    if (skin_2) {
        vec3 _e318 = tone;
        shadow = (_e318 * vec3(0.847, 0.725, 0.651));
    }
    if (hair_1) {
        vec3 _e324 = tone;
        shadow = ((_e324 * vec3(0.591, 0.625, 0.735)) + vec3(0.019, 0.014, 0.021));
    }
    vec3 _e335 = shadow;
    shadow = (_e335 * mix(vec3(1.0), vec3(0.724, 0.802, 1.16), moon_3));
    float terminator = ((_e97 + (0.081 * n_2.y)) + (face_1 ? 0.294 : 0.091));
    float open_1 = (smoothstep(-0.071, 0.013, terminator) * smoothstep(0.23, 0.467, visible));
    vec3 _e359 = shadow;
    color = mix(_e359, sun, open_1);
    if ((k_6 == 2u)) {
        local_16 = (q_8.y < 0.846);
    } else {
        local_16 = false;
    }
    bool _e370 = local_16;
    if (_e370) {
        vec3 _e371 = color;
        color = (_e371 * vec3(0.49, 0.443, 0.393));
    }
    if ((k_6 == 0u)) {
        local_17 = (q_8.y < 1.1);
    } else {
        local_17 = false;
    }
    bool _e385 = local_17;
    if (_e385) {
        local_18 = (abs(q_8.z) < 0.259);
    } else {
        local_18 = false;
    }
    bool _e393 = local_18;
    if (_e393) {
        float lengths[8] = float[8](0.066, 0.011, 0.107, -0.02, 0.131, 0.017, 0.108, 0.056);
        vec3 _e403 = color;
        color = (_e403 * (1.0 - (0.284 * smoothstep((0.74 + lengths[min(id_6, 7u)]), (0.89 + lengths[min(id_6, 7u)]), q_8.y))));
    }
    if (hair_1) {
        float crown_1 = ((q_8.y + (q_8.x * 0.2)) + (q_8.z * 0.11));
        vec3 _e428 = shadow;
        color = mix(_e428, sun, smoothstep(2.417, 2.439, crown_1));
        bool _e433 = blonde(id_6);
        if (_e433) {
            vec3 _e434 = tone;
            vec3 low = ((_e434 * vec3(0.766, 0.712, 0.682)) * mix(vec3(1.0), vec3(0.71, 0.77, 1.06), moon_3));
            float band_1 = smoothstep(2.351, 2.374, (crown_1 + (0.012 * sin((q_8.z * 72.0)))));
            float ribbon = smoothstep(0.007, 0.11, ((_e97 + (0.34 * n_2.y)) + (0.13 * sin(((q_8.z * 36.0) + (q_8.y * 11.0))))));
            color = mix(low, sun, (max((0.81 * band_1), (0.87 * ribbon)) * (0.31 + (0.69 * visible))));
            if ((q_8.x < -0.222)) {
                float sheen = sin((((25.0 * q_8.y) + (4.0 * q_8.x)) + (sin((q_8.z * 27.0)) * 0.44)));
                float brush_1 = (smoothstep(0.6, 0.95, sheen) * smoothstep(-0.22, 0.57, (n_2.y + (0.37 * n_2.x))));
                float under = (1.0 - smoothstep(-0.97, -0.56, sin(((57.0 * q_8.z) + (2.4 * sin(((q_8.y * 9.0) + (q_8.z * 13.0))))))));
                vec3 _e537 = color;
                color = mix(_e537, sun, ((0.34 * (1.0 - smoothstep(1.85, 2.1, q_8.y))) + (0.26 * brush_1)));
                vec3 _e550 = color;
                color = (_e550 * (1.0 - (0.1 * under)));
            }
            float gleam = (1.0 - smoothstep(0.013, 0.026, abs(((crown_1 - 2.43) + (0.016 * sin(((35.0 * q_8.z) + (13.0 * q_8.x))))))));
            vec3 _e575 = color;
            color = mix(_e575, vec3(0.988, 0.839, 0.656), ((gleam * 0.53) * visible));
        }
    }
    vec3 _e584 = shadow;
    vec3 _e592 = shadow;
    vec3 shade_3 = mix(((_e584 * 0.816) + vec3(0.021, 0.023, 0.043)), ((_e592 * 0.991) + vec3(0.029, 0.031, 0.042)), smoothstep(-0.35, -0.21, _e97));
    vec3 _e604 = color;
    color = mix(_e604, shade_3, tree);
    float _e609 = _group_0_binding_0_fs.light.w;
    if ((_e609 < -2.5)) {
        vec3 _e612 = tone;
        vec3 _e613 = walkLight(_e612, p_7, q_8, n_2, view_1, k_6, moon_3);
        color = _e613;
    }
    if (title) {
        float spark = dot(n_2, vec3(0.813, 0.565, -0.349));
        float cut = smoothstep(0.29, 0.355, spark);
        vec3 blue_2 = vec3(0.424, 0.43, 0.555);
        vec3 shade_4 = mix(blue_2, vec3(0.689, 0.638, 0.68), smoothstep(-0.36, -0.295, spark));
        vec3 fill_2 = (skin_2 ? mix(vec3(0.802, 0.614, 0.651), vec3(0.959, 0.856, 0.818), smoothstep(-0.43, 0.06, spark)) : shade_4);
        vec3 _e647 = tone;
        vec3 _e649 = tone;
        color = mix((_e647 * fill_2), (_e649 * vec3(1.08, 0.886, 0.716)), cut);
        if (hair_1) {
            float crown_2 = ((q_8.y + (0.22 * q_8.x)) + (0.07 * q_8.z));
            float braid = sin(((51.0 * q_8.z) + (3.4 * sin(((q_8.y * 7.2) + (q_8.x * 19.0))))));
            float streak = smoothstep(-0.14, 0.58, ((n_2.y + (0.26 * n_2.x)) + (0.23 * braid)));
            float sheen_1 = (1.0 - smoothstep(0.002, 0.033, abs(((crown_2 - 2.43) + (0.021 * sin(((q_8.z * 31.0) + (q_8.x * 11.0))))))));
            vec3 _e710 = tone;
            vec3 _e716 = tone;
            color = mix((_e710 * vec3(0.744, 0.657, 0.642)), (_e716 * vec3(1.17, 1.108, 1.067)), max((0.71 * streak), cut));
            vec3 _e726 = color;
            color = mix(_e726, vec3(1.0, 0.883, 0.59), max((0.61 * sheen_1), (0.48 * streak)));
        }
        if ((k_6 == 1u)) {
            vec3 _e739 = color;
            color = mix(_e739, vec3(0.874, 0.799, 0.741), 0.19);
        }
        if ((k_6 == 10u)) {
            local_19 = (q_8.y < 0.009);
        } else {
            local_19 = false;
        }
        bool _e754 = local_19;
        if (_e754) {
            float tire = fract(((31.0 * q_8.x) + (14.0 * abs((abs(q_8.z) - 0.147)))));
            vec3 _e767 = color;
            color = (_e767 * (0.48 + (0.11 * smoothstep(0.15, 0.24, tire))));
        }
    }
    if ((k_6 == 0u)) {
        vec3 _e778 = color;
        color = (_e778 * (vec3(1.0) - (vec3(0.22, 0.296, 0.285) * i.fold.x)));
        if ((q_8.y > 1.999)) {
            vec3 _e793 = color;
            color = (_e793 * vec3(0.829, 0.731, 0.716));
        }
    }
    if (!(fabric)) {
        local_20 = (k_6 == 32u);
    } else {
        local_20 = true;
    }
    bool _e805 = local_20;
    if (!(_e805)) {
        local_21 = (k_6 == 33u);
    } else {
        local_21 = true;
    }
    bool _e812 = local_21;
    if (_e812) {
        float ridge = i.fold.x;
        vec3 crease = (q_8 + vec3(0.0, ((0.035 * ridge) + ((0.026 * i.fold.y) * clamp((5.0 * q_8.z), -1.0, 1.0))), (0.028 * i.fold.y)));
        vec3 _e836 = color;
        color = (_e836 * ((1.0 - (0.15 * smoothstep(0.17, 0.27, -(ridge)))) + (0.115 * smoothstep(0.24, 0.32, ridge))));
        vec3 _e852 = color;
        vec3 _e853 = color;
        float _e860 = creases(crease, k_6, i.uv);
        color = mix(_e852, (_e853 * vec3(0.433, 0.411, 0.439)), (_e860 * 0.85));
        if ((k_6 == 1u)) {
            local_22 = (i.uv.x > 1.0);
        } else {
            local_22 = false;
        }
        bool _e873 = local_22;
        if (_e873) {
            vec3 _e874 = color;
            color = (_e874 * (1.0 - (0.42 * smoothstep(1.0, 1.049, i.uv.x))));
        }
        if ((k_6 == 1u)) {
            local_23 = (i.uv.x == 0.0);
        } else {
            local_23 = false;
        }
        bool _e894 = local_23;
        if (_e894) {
            local_24 = (q_8.y > 1.34);
        } else {
            local_24 = false;
        }
        bool _e901 = local_24;
        if (_e901) {
            vec4 _e911 = _group_0_binding_1_fs.joint[min(((id_6 * 15u) + 14u), 119u)][1];
            vec2 reach = _e911.xy;
            float pull = ((q_8.z > 0.0) ? reach.y : reach.x);
            vec2 grain = vec2(abs(q_8.z), q_8.y);
            float _e931 = stroke(grain, vec2(0.219, 1.846), vec2(0.056, 1.682), 0.006, -0.022);
            float _e940 = stroke(grain, vec2(0.258, 1.645), vec2(0.129, 1.514), 0.012, -0.012);
            float stretch = (_e931 + _e940);
            vec3 _e942 = color;
            color = (_e942 * (1.0 - ((0.414 * pull) * stretch)));
        }
    }
    if (face_1) {
        vec3 _e949 = color;
        vec3 _e955 = expression(_e949, q_8, k_6, id_6, (title ? 0.81 : ((1.0 - tree) * open_1)));
        color = _e955;
    }
    float facing_1 = max(0.0, dot(view_1, n_2));
    float edge_1 = (1.0 - facing_1);
    if (title) {
        float spark_1 = dot(n_2, vec3(0.82, 0.562, -0.23));
        float line = smoothstep(0.62, 0.787, edge_1);
        vec3 yellow = vec3(1.0, 0.748, 0.314);
        vec3 rim_1 = mix(vec3(1.0, 0.389, 0.098), yellow, smoothstep(0.12, 0.69, spark_1));
        float facingLight = smoothstep(-0.36, 0.07, spark_1);
        float roll = (smoothstep(0.59, 0.69, spark_1) * smoothstep(0.22, 0.44, edge_1));
        float glint = (smoothstep(0.66, 0.84, spark_1) * smoothstep(0.59, 0.65, edge_1));
        float amount = max((0.88 * roll), (line * (0.415 + (0.585 * facingLight))));
        vec3 _e1006 = color;
        color = mix(_e1006, mix(rim_1, vec3(1.0, 0.978, 0.838), glint), (amount * (face_1 ? 0.19 : 1.0)));
        vec3 _e1017 = color;
        _fs2p_location0 = vec4(_e1017, 1.0);
        return;
    }
    float rim_2 = (smoothstep(0.713, 0.818, edge_1) * smoothstep(0.343, 0.518, _e97));
    float flash = (smoothstep(0.404, 0.477, edge_1) * smoothstep(0.779, 0.849, _e97));
    float bounce = (smoothstep(0.783, 0.878, edge_1) * smoothstep(0.447, 0.778, _e97));
    float skim = (((max(rim_2, flash) * smoothstep(0.493, 0.775, visible)) * (1.0 - tree)) + ((0.258 * bounce) * tree));
    vec3 honey = mix(vec3(1.0, 0.855, 0.561), vec3(0.491, 0.878, 1.0), moon_3);
    vec3 _e1062 = color;
    color = mix(_e1062, honey, (skim * (face_1 ? 0.496 : 0.827)));
    float ground = (1.0 - smoothstep(0.003, 0.093, p_7.y));
    vec3 _e1074 = color;
    color = (_e1074 * (1.0 - (ground * 0.209)));
    vec3 _e1080 = color;
    vec3 _e1081 = airColour(_e1080, p_7);
    _fs2p_location0 = vec4(_e1081, 1.0);
    return;
}

