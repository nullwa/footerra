#version 300 es

precision highp float;
precision highp int;

uniform uint naga_vs_first_instance;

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

layout(location = 0) in vec3 _p2vs_location0;
layout(location = 1) in vec2 _p2vs_location1;
layout(location = 2) in vec4 _p2vs_location2;
smooth out vec3 _vs2fs_location0;
smooth out vec2 _vs2fs_location1;
flat out uint _vs2fs_location2;
flat out vec4 _vs2fs_location3;
flat out float _vs2fs_location4;

float promenade(float x) {
    float along = _group_0_binding_0_vs.eye.x;
    return (((30.0 * ((smoothstep(-7.1, 1.9, along) * 0.5) + (smoothstep(10.1, 19.1, along) * 0.5))) - 15.0) - x);
}

float rise(float x_1, float z) {
    float _e2 = promenade(x_1);
    return ((0.79 * smoothstep(23.0, 65.0, _e2)) * clamp(((z + 23.15) / 4.25), 0.0, 1.0));
}

float trafficX(float t) {
    return (114.0 - (228.0 * fract(((t + 14.0) / 34.0))));
}

float breeze(vec2 q, float t_1) {
    float front = ((2.18 * t_1) - dot(q, vec2(0.29, 0.13)));
    float pressure = ((0.5 + (0.31 * sin(front))) + (0.19 * sin(((1.73 * front) + (0.6 * t_1)))));
    return ((1.16 * smoothstep(0.18, 0.9, pressure)) - 0.24);
}

float fireflySpace(vec3 ray, vec3 delta, float clearance) {
    float perp = length(cross(ray, delta));
    return smoothstep((clearance * 0.6), (clearance * 1.4), perp);
}

vec4 projectPoint(vec2 offset, float height) {
    bool local = false;
    bool local_1 = false;
    vec4 a = _group_0_binding_0_vs.angle;
    vec4 eye = _group_0_binding_0_vs.eye;
    vec4 lens = _group_0_binding_0_vs.projection;
    float dx = dot(offset, a.xy);
    float dz = dot(offset, vec2(-(a.y), a.x));
    float up = ((eye.w * height) - (eye.z * dz));
    float depth = ((lens.z - (eye.w * dz)) - (eye.z * height));
    float _e40 = _group_0_binding_0_vs.option.x;
    float _e45 = _group_0_binding_0_vs.light.w;
    float _e64 = _group_0_binding_0_vs.light.w;
    if (!((_e64 < -2.5))) {
        float _e73 = _group_0_binding_0_vs.impact.x;
        if ((_e73 != 0.0)) {
            float _e81 = _group_0_binding_0_vs.option.y;
            local_1 = (_e81 > 0.5);
        } else {
            local_1 = false;
        }
        bool _e85 = local_1;
        local = _e85;
    } else {
        local = true;
    }
    bool _e87 = local;
    return vec4(((((dx * a.z) - (up * a.w)) * lens.x) + ((_e45 == -2.0) ? (_e40 * depth) : 0.0)), ((((up * a.z) + (dx * a.w)) * lens.y) + (depth * lens.w)), (depth - (_e87 ? 0.34 : 2.0)), depth);
}

Facet projectWorld(uint instance_1, vec3 vertex, vec3 attr, vec4 tint) {
    vec3 p_1 = vec3(0.0);
    bool local_2 = false;
    bool local_3 = false;
    bool local_4 = false;
    bool local_5 = false;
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
    bool local_16 = false;
    vec4 material = vec4(0.0);
    float shift = 0.0;
    float glow = 0.0;
    uint j = 0u;
    vec2 offset_1 = vec2(0.0);
    bool local_17 = false;
    bool local_18 = false;
    bool local_19 = false;
    float height_1 = 0.0;
    bool local_20 = false;
    bool local_21 = false;
    bool local_22 = false;
    vec4 eye_1 = _group_0_binding_0_vs.eye;
    vec4 lens_1 = _group_0_binding_0_vs.projection;
    float t_2 = _group_0_binding_0_vs.frame.x;
    p_1 = vertex;
    uint kind = uint(roundEven(attr.z));
    float _e22 = _group_0_binding_0_vs.light.w;
    bool walking = (_e22 < -2.5);
    if (walking) {
        local_2 = (kind == 1u);
    } else {
        local_2 = false;
    }
    bool _e30 = local_2;
    if (_e30) {
        local_3 = (instance_1 > 0u);
    } else {
        local_3 = false;
    }
    bool _e36 = local_3;
    if (_e36) {
        p_1.x = (10.0 - (2.5 * ((float(((instance_1 - 1u) % 64u)) + 1.0) - attr.x)));
        p_1.z = ((instance_1 > 64u) ? mix(-18.9, 89.0, attr.y) : mix(-23.15, -18.9, attr.y));
        float _e65 = p_1.x;
        float _e67 = p_1.z;
        float _e68 = rise(_e65, _e67);
        p_1.y = _e68;
    } else {
        if (walking) {
            local_4 = (kind == 1u);
        } else {
            local_4 = false;
        }
        bool _e74 = local_4;
        if (_e74) {
            p_1.x = mix(10.0, 160.0, attr.x);
        }
    }
    if (walking) {
        local_5 = (kind >= 20u);
    } else {
        local_5 = false;
    }
    bool _e85 = local_5;
    if (_e85) {
        local_6 = (instance_1 >= 4u);
    } else {
        local_6 = false;
    }
    bool _e91 = local_6;
    if (_e91) {
        if (!((kind == 23u))) {
            local_7 = (kind == 24u);
        } else {
            local_7 = true;
        }
        bool _e100 = local_7;
        if (!(_e100)) {
            local_8 = (kind == 25u);
        } else {
            local_8 = true;
        }
        bool _e107 = local_8;
        if (!(_e107)) {
            local_9 = (kind == 33u);
        } else {
            local_9 = true;
        }
        bool plant = local_9;
        if (!(!(plant))) {
            float _e120 = p_1.z;
            local_10 = (_e120 < -34.0);
        } else {
            local_10 = true;
        }
        bool _e124 = local_10;
        if (!(_e124)) {
            float _e129 = p_1.z;
            local_11 = (_e129 > -11.0);
        } else {
            local_11 = true;
        }
        bool _e133 = local_11;
        if (_e133) {
            vec3 _e139 = p_1;
            return Facet(vec4(0.0, 0.0, 2.0, 1.0), _e139, attr.xy, kind, tint, 0.0);
        }
    }
    if ((kind == 16u)) {
        vec4 _e147 = _group_0_binding_0_vs.ball;
        float _e152 = _group_0_binding_0_vs.spin.z;
        p_1 = (_e147.xyz + (vertex * _e152));
    }
    vec4 impact = _group_0_binding_0_vs.impact;
    if ((kind == 12u)) {
        local_12 = (tint.w < 0.5);
    } else {
        local_12 = false;
    }
    bool _e166 = local_12;
    if (_e166) {
        float _e170 = p_1.x;
        local_13 = ((_e170 * impact.x) > 0.0);
    } else {
        local_13 = false;
    }
    bool _e176 = local_13;
    if (_e176) {
        float f = (impact.w * 60.0);
        vec3 _e180 = p_1;
        vec2 span = (_e180.zy - impact.yz);
        float r = length((span * vec2(0.772, 1.02)));
        float _e190 = p_1.y;
        float _e194 = p_1.y;
        float _e199 = p_1.z;
        float pin = smoothstep(0.0, 0.4, min(min((_e190 - 0.02), (2.05 - _e194)), (3.72 - abs(_e199))));
        float belly = exp((((-1.34 * r) * r) - (0.37 * r)));
        float front_1 = (min(f, 36.0) + max((f - 58.0), 0.0));
        float wake = max(0.0, ((front_1 - 20.0) - (8.6 * r)));
        float ripple = (((sin((wake * 0.57)) * 0.102) * exp((-0.106 * wake))) * smoothstep(0.16, 0.59, r));
        float _e242 = p_1.x;
        float _e248 = _group_0_binding_0_vs.option.x;
        p_1.x = (_e242 + ((impact.x * pin) * ((_e248 * belly) + ripple)));
    }
    if ((kind == 20u)) {
        local_14 = (tint.w >= 100.0);
    } else {
        local_14 = false;
    }
    bool _e261 = local_14;
    if (_e261) {
        float phase = (1.77 * tint.w);
        float _e268 = _group_0_binding_0_vs.option.z;
        float f_1 = max(0.0, (_e268 - (0.085 * fract(phase))));
        float cheer = ((abs(impact.x) * smoothstep(0.0, 0.34, f_1)) * (1.0 - smoothstep(1.1, 1.63, f_1)));
        float cycle = fract(((t_2 * (0.125 + (0.062 * fract(phase)))) + (0.31 * phase)));
        float watch = (smoothstep(0.07, 0.16, cycle) * (1.0 - smoothstep(0.43, 0.59, cycle)));
        float wave = (smoothstep(0.19, 0.23, cycle) * (1.0 - smoothstep(0.35, 0.43, cycle)));
        float beat = sin((phase + (t_2 * 10.0)));
        float reach = (attr.y * max(wave, cheer));
        float sway = sin((phase + (t_2 * (1.17 + (0.6 * fract(phase))))));
        float lean = (watch * ((fract((0.75 * phase)) > 0.5) ? 1.0 : -1.0));
        float _e340 = p_1.z;
        float front_2 = ((_e340 > 17.0) ? -1.0 : 1.0);
        float _e347 = p_1.x;
        p_1.x = (_e347 + ((attr.x * ((0.043 * sway) + (0.111 * lean))) + ((0.121 * reach) * beat)));
        float _e361 = p_1.y;
        p_1.y = (_e361 + ((attr.x * (((0.025 * sin((phase + (t_2 * 2.76)))) - (0.036 * watch)) + (0.104 * cheer))) + (reach * (0.086 - ((0.041 * beat) * beat)))));
        float _e385 = p_1.z;
        p_1.z = (_e385 + (front_2 * ((attr.x * ((0.061 * cos((phase + (1.52 * t_2)))) + (0.12 * watch))) - (0.068 * reach))));
    }
    if ((kind == 34u)) {
        float _e405 = p_1.x;
        float _e406 = trafficX(t_2);
        p_1.x = (_e405 + (_e406 - 64.0));
    }
    if ((kind == 35u)) {
        float phase_1 = (6.28 * attr.y);
        float stroke = sin(((t_2 * (24.0 + attr.y)) + phase_1));
        float glide = smoothstep(-0.5, 0.16, sin(((t_2 * 2.34) + phase_1)));
        float _e429 = p_1.x;
        p_1.x = (_e429 + (48.0 + (190.0 * (fract(((t_2 + 9.0) / 23.0)) - 0.5))));
        float _e443 = p_1.y;
        p_1.y = (_e443 + ((0.46 * sin(((t_2 * 1.53) + phase_1))) + (attr.x * mix(0.026, (0.27 * stroke), glide))));
        float _e459 = p_1.z;
        p_1.z = (_e459 + (2.3 * sin(((0.64 * t_2) + (0.3 * phase_1)))));
    }
    if (!((kind == 24u))) {
        local_15 = (kind == 25u);
    } else {
        local_15 = true;
    }
    bool _e477 = local_15;
    if (!(_e477)) {
        local_16 = (kind == 33u);
    } else {
        local_16 = true;
    }
    bool _e484 = local_16;
    if (_e484) {
        float _e486 = p_1.x;
        float _e488 = p_1.y;
        vec3 _e492 = p_1;
        float _e494 = breeze(_e492.xz, t_2);
        float _e500 = p_1.z;
        p_1.x = (_e486 + (smoothstep(0.09, 3.0, _e488) * ((0.077 * _e494) + (0.018 * cos(((2.25 * t_2) + (_e500 * 0.86)))))));
        if ((kind == 33u)) {
            float _e515 = p_1.z;
            float _e520 = p_1.x;
            float _e528 = p_1.x;
            float gust = ((0.023 * sin((((3.18 * t_2) + (1.7 * _e515)) + _e520))) + (0.009 * sin(((5.15 * t_2) + (3.7 * _e528)))));
            float _e537 = p_1.y;
            p_1.y = (_e537 + (gust * attr.y));
            float _e542 = p_1.z;
            p_1.z = (_e542 + ((0.46 * gust) * (attr.x - 0.5)));
        }
    }
    material = tint;
    if ((kind == 32u)) {
        float _e556 = p_1.x;
        float _e558 = p_1.y;
        float _e562 = p_1.x;
        float _e569 = p_1.z;
        p_1.x = (_e556 + ((_e558 * 0.135) * sin((((_e562 * 4.72) + (t_2 * 1.97)) + (_e569 * 2.09)))));
    }
    if ((kind == 15u)) {
        float n = (float(instance_1) + 1.0);
        vec4 seed = fract((n * vec4(0.618034, 0.373397, 0.84931, 0.71963)));
        float phase_2 = (n * 17.17);
        float wing = ((t_2 * (0.68 + (0.55 * seed.w))) + phase_2);
        float bank = (((instance_1 % 3u) == 1u) ? (9.0 + (seed.y * 9.0)) : (-17.7 + (seed.y * 6.7)));
        p_1.x = ((57.0 * seed.x) - 28.5);
        p_1.z = (((instance_1 % 6u) == 5u) ? ((seed.y * 18.0) - 9.0) : bank);
        p_1.y = (0.38 + ((seed.z * seed.z) * 1.73));
        vec3 _e637 = p_1;
        p_1 = (_e637 + vec3(((0.67 * sin((wing * 0.53))) + (0.17 * sin((wing * 1.9)))), ((0.213 * sin(wing)) + (0.065 * cos((2.8 * wing)))), (0.45 * cos((wing * 0.87)))));
        if (walking) {
            float _e673 = p_1.x;
            p_1.x = ((eye_1.x + 5.0) - (30.0 * fract((((eye_1.x + 5.0) - _e673) / 30.0))));
            if (((instance_1 % 3u) == 1u)) {
                p_1.z = (((seed.y > 0.5) ? -16.72 : -20.83) + (0.57 * sin((phase_2 + (wing * 0.54)))));
                float _e700 = p_1.y;
                p_1.y = (_e700 * 0.68);
            }
            float _e704 = p_1.y;
            float _e706 = p_1.x;
            float _e708 = p_1.z;
            float _e709 = rise(_e706, _e708);
            p_1.y = (_e704 + _e709);
        }
        float cycle_1 = ((phase_2 + (t_2 * (1.57 + (1.38 * seed.z)))) + (0.62 * sin(((0.91 * t_2) + phase_2))));
        float flash = (smoothstep(-0.41, 0.95, sin(cycle_1)) * (0.72 + (0.28 * sin(((cycle_1 * 1.7) + phase_2)))));
        float _e741 = _group_0_binding_0_vs.frame.w;
        glow = (flash * smoothstep(0.15, 0.93, _e741));
        float _e751 = _group_0_binding_0_vs.angle.y;
        float _e756 = _group_0_binding_0_vs.angle.x;
        vec2 view = (eye_1.xy + ((vec2(-(_e751), _e756) * eye_1.w) * lens_1.z));
        vec3 _e763 = p_1;
        vec3 ray_1 = normalize((_e763 - vec3(view.x, (eye_1.z * lens_1.z), view.y)));
        float _e772 = glow;
        vec3 _e773 = p_1;
        vec4 _e776 = _group_0_binding_0_vs.ball;
        float _e780 = fireflySpace(ray_1, (_e773 - _e776.xyz), 0.92);
        glow = (_e772 * _e780);
        float _e785 = _group_0_binding_0_vs.light.w;
        if ((_e785 >= 0.0)) {
            float _e788 = glow;
            vec3 _e789 = p_1;
            float _e793 = _group_0_binding_0_vs.option.x;
            float _e797 = _group_0_binding_0_vs.option.y;
            float _e802 = fireflySpace(ray_1, (_e789 - vec3(_e793, 1.11, _e797)), 1.31);
            glow = (_e788 * _e802);
        }
        for (; (j <= 2u); j += 2u) {
            {
                uint _e811 = j;
                vec4 focus = _group_0_binding_0_vs.marks[min(_e811, 3u)];
                if ((focus.w > 0.0)) {
                    float _e818 = glow;
                    vec3 _e819 = p_1;
                    float _e826 = fireflySpace(ray_1, (_e819 - vec3(focus.x, 0.89, focus.y)), 1.24);
                    glow = (_e818 * _e826);
                }
            }
        }
        if (walking) {
            float _e831 = glow;
            float _e834 = p_1.x;
            glow = (_e831 * (1.0 - smoothstep(15.0, 24.0, (eye_1.x - _e834))));
        }
        float _e842 = glow;
        material = vec4(_e842, seed.y, seed.w, 0.0);
        float _e847 = glow;
        if ((_e847 < 0.018)) {
            vec3 _e855 = p_1;
            vec4 _e857 = material;
            return Facet(vec4(0.0, 0.0, 2.0, 1.0), _e855, attr.xy, kind, _e857, 0.0);
        }
    }
    if ((kind == 13u)) {
        float _e865 = _group_0_binding_0_vs.light.w;
        if ((_e865 < -2.5)) {
            float _e876 = p_1.x;
            p_1.x = ((eye_1.x + 7.0) - (30.0 * fract((((eye_1.x + 7.0) - _e876) / 30.0))));
        }
        float key = tint.w;
        bool leaf = ((uint(key) % 9u) == 0u);
        float gust_1 = ((t_2 * (0.634 + (0.51 * fract((key * 1.35))))) + (key * 13.72));
        float _e902 = p_1.x;
        p_1.x = (_e902 + ((1.41 * sin((gust_1 * 0.51))) + (0.561 * sin((gust_1 * 1.37)))));
        float _e916 = p_1.z;
        p_1.z = (_e916 + (0.621 * cos((gust_1 * 0.613))));
        float _e924 = p_1.y;
        p_1.y = (_e924 + (0.431 * sin((gust_1 + 1.37))));
        float size = (leaf ? (0.108 + (0.035 * fract((key * 0.91)))) : (0.041 + (0.024 * fract((key * 0.264)))));
        float theta = (key + (0.83 * cos((2.0 * gust_1))));
        vec2 uv_1 = ((((attr.xy * 2.0) - vec2(1.0)) * size) * (0.74 + (0.26 * sin((gust_1 * 1.93)))));
        float _e968 = p_1.x;
        p_1.x = (_e968 + dot(uv_1, vec2(cos(theta), sin(theta))));
        float _e975 = p_1.y;
        p_1.y = (_e975 + dot(uv_1, vec2(-(sin(theta)), cos(theta))));
    }
    vec3 _e982 = p_1;
    offset_1 = (_e982.xz - eye_1.xy);
    if (walking) {
        local_17 = (kind >= 20u);
    } else {
        local_17 = false;
    }
    bool _e992 = local_17;
    if (_e992) {
        if (!((kind == 31u))) {
            local_18 = (kind == 29u);
        } else {
            local_18 = true;
        }
        bool _e1001 = local_18;
        if (_e1001) {
            if ((kind == 31u)) {
                local_19 = (instance_1 > 0u);
            } else {
                local_19 = false;
            }
            bool _e1009 = local_19;
            if (_e1009) {
                vec3 _e1015 = p_1;
                vec4 _e1017 = material;
                return Facet(vec4(0.0, 0.0, 2.0, 1.0), _e1015, attr.xy, kind, _e1017, 0.0);
            }
            vec3 _e1020 = p_1;
            offset_1 = _e1020.xz;
            if ((instance_1 > 0u)) {
                float _e1025 = p_1.z;
                float _e1029 = p_1.x;
                offset_1 = vec2((_e1025 * 1.72), -(_e1029));
                float _e1034 = p_1.y;
                p_1.y = ((_e1034 * 0.77) - 1.3);
            }
        } else {
            if ((instance_1 >= 4u)) {
                vec3 _e1041 = p_1;
                vec2 q_1 = (_e1041.xz - vec2(23.2, -21.0));
                float root = (5.0 - (30.0 * float((instance_1 - 4u))));
                vec2 garden = vec2(((root + (0.81 * q_1.x)) + (0.25 * q_1.y)), ((-13.8 - (0.25 * q_1.x)) - (0.81 * q_1.y)));
                offset_1 = (garden - eye_1.xy);
                float _e1076 = p_1.y;
                float _e1081 = rise(garden.x, garden.y);
                p_1.y = ((_e1076 * 0.81) + _e1081);
                float _e1084 = p_1.x;
                shift = (_e1084 - garden.x);
            } else {
                shift = (float(instance_1) * 30.0);
                float _e1091 = offset_1.x;
                float _e1092 = shift;
                offset_1.x = (_e1091 - _e1092);
                float _e1095 = p_1.z;
                if ((_e1095 > -22.96)) {
                    float _e1099 = p_1.y;
                    float _e1101 = p_1.x;
                    float _e1102 = shift;
                    float _e1105 = p_1.z;
                    float _e1106 = rise((_e1101 - _e1102), _e1105);
                    p_1.y = (_e1099 + _e1106);
                }
            }
        }
    }
    float _e1109 = p_1.y;
    height_1 = _e1109;
    if (!((kind == 23u))) {
        local_20 = (kind == 24u);
    } else {
        local_20 = true;
    }
    bool _e1119 = local_20;
    if (!(_e1119)) {
        local_21 = (kind == 33u);
    } else {
        local_21 = true;
    }
    bool _e1126 = local_21;
    if (_e1126) {
        float _e1130 = p_1.z;
        local_22 = (_e1130 > 0.0);
    } else {
        local_22 = false;
    }
    bool _e1134 = local_22;
    if (_e1134) {
        float _e1138 = _group_0_binding_0_vs.frame.y;
        float _e1142 = _group_0_binding_0_vs.frame.z;
        float narrow = (1.0 - smoothstep(1.22, 1.59, (_e1138 / _e1142)));
        float slope = (((0.562 - lens_1.w) + (0.83 * narrow)) / lens_1.y);
        float fork = (5.1 - eye_1.y);
        float clearance_1 = (((lens_1.z * slope) + (fork * (eye_1.z - (eye_1.w * slope)))) / (eye_1.w + (eye_1.z * slope)));
        float lift = (clearance_1 - 4.84);
        float _e1175 = height_1;
        height_1 = (_e1175 + (0.5 * (lift + sqrt(((lift * lift) + 0.04)))));
        float _e1187 = _group_0_binding_0_vs.impact.x;
        if ((_e1187 != 0.0)) {
            float _e1190 = height_1;
            float _e1194 = _group_0_binding_0_vs.option.z;
            height_1 = (_e1190 + (3.2 * smoothstep(0.0, 0.27, _e1194)));
        }
    }
    vec2 _e1201 = offset_1;
    float _e1202 = height_1;
    vec4 _e1203 = projectPoint(_e1201, _e1202);
    if ((kind == 15u)) {
        float _e1207 = material.z;
        float metres = (0.22 + (0.11 * _e1207));
        float radius = min((lens_1.y * metres), (max(0.0, _e1203.w) * 0.105));
        float _e1229 = _group_0_binding_0_vs.frame.z;
        float _e1233 = _group_0_binding_0_vs.frame.y;
        vec2 offsetXY = (((attr.xy * 2.0) - vec2(1.0)) * vec2((_e1229 / _e1233), 1.0));
        float _e1239 = material.x;
        material.x = (_e1239 * smoothstep(2.2, 5.5, _e1203.w));
        vec3 _e1250 = p_1;
        vec4 _e1252 = material;
        return Facet(vec4((_e1203.xy + (offsetXY * radius)), _e1203.zw), _e1250, attr.xy, kind, _e1252, 0.0);
    }
    vec3 _e1255 = p_1;
    vec4 _e1257 = material;
    float _e1258 = shift;
    return Facet(_e1203, _e1255, attr.xy, kind, _e1257, _e1258);
}

void main() {
    uint instance = (uint(gl_InstanceID) + naga_vs_first_instance);
    vec3 p = _p2vs_location0;
    vec2 uv = _p2vs_location1;
    vec4 c = _p2vs_location2;
    float tag = roundEven((c.w * 255.0));
    float kind_1 = ((tag >= 100.0) ? 20.0 : tag);
    Facet _e15 = projectWorld(instance, p, vec3(uv, kind_1), vec4(c.xyz, tag));
    gl_Position = _e15.position;
    _vs2fs_location0 = _e15.pos;
    _vs2fs_location1 = _e15.uv;
    _vs2fs_location2 = _e15.kind;
    _vs2fs_location3 = _e15.tint;
    _vs2fs_location4 = _e15.streetShift;
    gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
    return;
}

