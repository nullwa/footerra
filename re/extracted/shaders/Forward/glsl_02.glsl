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

layout(std140) uniform Lens_block_0Vertex { Lens _group_0_binding_0_vs; };

layout(std140) uniform Skeletons_block_1Vertex { Skeletons _group_0_binding_1_vs; };

layout(location = 0) in vec3 _p2vs_location0;
layout(location = 1) in vec3 _p2vs_location1;
layout(location = 2) in vec3 _p2vs_location2;
layout(location = 3) in uint _p2vs_location3;
layout(location = 4) in uint _p2vs_location4;
smooth out vec3 _vs2fs_location0;
smooth out vec3 _vs2fs_location1;
smooth out vec3 _vs2fs_location2;
flat out uvec2 _vs2fs_location3;
smooth out vec2 _vs2fs_location4;
smooth out vec2 _vs2fs_location5;

Vertex expandVertex(PackedVertex v_1) {
    return Vertex(vec4(v_1.position, float((v_1.fields & 255u))), vec4(v_1.normal, float(((v_1.fields >> 8u) & 255u))), vec4(float((v_1.fields >> 16u)), v_1.weights), v_1.id);
}

vec4 project(vec3 p) {
    bool local_12 = false;
    bool local_13 = false;
    vec4 eye = _group_0_binding_0_vs.eye;
    vec4 lens = _group_0_binding_0_vs.projection;
    vec4 a = _group_0_binding_0_vs.angle;
    float dx = dot((p.xz - eye.xy), a.xy);
    float dz = dot((p.xz - eye.xy), vec2(-(a.y), a.x));
    float up = ((eye.w * p.y) - (eye.z * dz));
    float d_2 = ((lens.z - (eye.w * dz)) - (eye.z * p.y));
    float _e47 = _group_0_binding_0_vs.option.x;
    float _e52 = _group_0_binding_0_vs.light.w;
    float _e71 = _group_0_binding_0_vs.light.w;
    if (!((_e71 < -2.5))) {
        float _e80 = _group_0_binding_0_vs.impact.x;
        if ((_e80 != 0.0)) {
            float _e88 = _group_0_binding_0_vs.option.y;
            local_13 = (_e88 > 0.5);
        } else {
            local_13 = false;
        }
        bool _e92 = local_13;
        local_12 = _e92;
    } else {
        local_12 = true;
    }
    bool _e94 = local_12;
    return vec4(((((dx * a.z) - (up * a.w)) * lens.x) + ((_e52 == -2.0) ? (_e47 * d_2) : 0.0)), ((((up * a.z) + (dx * a.w)) * lens.y) + (d_2 * lens.w)), (d_2 - (_e94 ? 0.34 : 2.0)), d_2);
}

Lit streetBike(Vertex v_2) {
    vec3 d = vec3(0.0);
    vec3 n = vec3(0.0);
    vec3 q = v_2.position.xyz;
    vec4 t = _group_0_binding_1_vs.rolling;
    d = q;
    n = v_2.normal.xyz;
    if ((v_2.position.w > 0.0)) {
        vec2 hub = vec2(((v_2.position.w > 1.0) ? 0.47 : -0.47), 0.297);
        mat2x2 r = mat2x2(t.zw, vec2(-(t.w), t.z));
        d = vec3((hub + (r * (q.xy - hub))), q.z);
        vec3 _e35 = n;
        float _e39 = n.z;
        n = vec3((r * _e35.xy), _e39);
    }
    mat2x2 lean = mat2x2(t.xy, vec2(-(t.y), t.x));
    vec4 _e49 = _group_0_binding_1_vs.bike;
    float _e52 = d.x;
    vec3 _e53 = d;
    vec3 p_2 = (_e49.xyz + vec3(_e52, (lean * _e53.yz)));
    vec4 _e58 = project(p_2);
    float _e60 = n.x;
    vec3 _e61 = n;
    return Lit(_e58, vec3(_e60, (lean * _e61.yz)), p_2, q, uvec2(0u, uint(v_2.normal.w)), vec2(0.0), vec2(0.0));
}

Lit droppedBag(Vertex v_3, uint id) {
    vec3 d_1 = vec3(0.0);
    vec4 spots[8] = vec4[8](vec4(1.9, 0.33, -1.02, 0.18), vec4(-0.29, 0.4, -2.26, 0.13), vec4(-0.97, 0.55, -2.95, 1.32), vec4(2.32, 0.54, -1.82, 0.32), vec4(0.39, -0.44, -0.44, 0.24), vec4(-0.43, -0.39, -2.83, 0.31), vec4(-1.11, -0.48, -1.83, 0.16), vec4(1.07, -0.43, 0.11, 1.23));
    vec4 site = spots[min(id, 7u)];
    vec4 _e50 = _group_0_binding_1_vs.lineup;
    vec2 centre = ((sign(site.xy) * _e50.yz) + site.xy);
    float cs = cos(site.z);
    float sn = sin(site.z);
    float c = cos(site.w);
    float s = sin(site.w);
    vec3 across = vec3(-(sn), 0.0, cs);
    vec3 back = vec3(cs, 0.0, sn);
    mat3x3 basis = mat3x3(((back * c) - vec3(0.0, s, 0.0)), ((back * s) + vec3(0.0, c, 0.0)), across);
    vec3 q_1 = v_3.position.xyz;
    d_1 = (q_1 - vec3(-0.33, 1.284, 0.0));
    float _e88 = d_1.x;
    float loose = max(0.0, (_e88 - 0.14));
    float _e94 = d_1.x;
    d_1.x = (_e94 - (0.855 * loose));
    float _e99 = d_1.y;
    d_1.y = (_e99 - (0.75 * loose));
    float _e104 = d_1.z;
    float _e106 = d_1.z;
    d_1.z = (_e104 + ((sign(_e106) * 0.11) * loose));
    float _e113 = d_1.y;
    d_1.y = (_e113 * 0.933);
    float h = ((0.14 * s) + 0.006);
    float _e127 = _group_0_binding_1_vs.lineup.w;
    vec3 _e128 = d_1;
    vec3 p_3 = (vec3(centre.x, 0.0, centre.y) + (_e127 * ((basis * _e128) + vec3(0.0, h, 0.0))));
    vec4 _e136 = project(p_3);
    return Lit(_e136, (basis * v_3.normal.xyz), p_3, q_1, uvec2(id, uint(v_3.normal.w)), v_3.weights.zw, vec2(0.0));
}

bool blonde(uint id_1) {
    bool local_14 = false;
    if ((id_1 == 1u)) {
        float _e8 = _group_0_binding_1_vs.lineup.x;
        local_14 = (_e8 > 0.5);
    } else {
        local_14 = false;
    }
    bool _e12 = local_14;
    return _e12;
}

vec3 handFrame(vec3 v_4, vec2 twist, vec2 bend) {
    float y = ((v_4.y * bend.x) - (v_4.z * bend.y));
    float z = ((v_4.y * bend.y) + (v_4.z * bend.x));
    return vec3(((v_4.x * twist.x) + (z * twist.y)), y, ((z * twist.x) - (v_4.x * twist.y)));
}

Lit pose(Vertex v_5) {
    uint mat = 0u;
    bool local_15 = false;
    bool local_16 = false;
    bool local_17 = false;
    bool local_18 = false;
    bool local_19 = false;
    bool local_20 = false;
    bool local_21 = false;
    bool local_22 = false;
    bool local_23 = false;
    vec3 loc = vec3(0.0);
    bool local_24 = false;
    bool local_25 = false;
    bool local_26 = false;
    bool local_27 = false;
    bool local_28 = false;
    vec3 sculpt = vec3(0.0);
    vec3 normal = vec3(0.0);
    vec2 pleat = vec2(0.0);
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
    bool local_39 = false;
    bool local_40 = false;
    bool local_41 = false;
    bool local_42 = false;
    bool local_43 = false;
    bool local_44 = false;
    bool local_45 = false;
    bool local_46 = false;
    bool local_47 = false;
    float bend_1 = 0.0;
    bool local_48 = false;
    bool local_49 = false;
    vec3 p_1 = vec3(0.0);
    vec3 n_1 = vec3(0.0);
    bool local_50 = false;
    bool local_51 = false;
    bool local_52 = false;
    bool local_53 = false;
    bool local_54 = false;
    bool local_55 = false;
    bool local_56 = false;
    bool local_57 = false;
    bool local_58 = false;
    bool local_59 = false;
    bool local_60 = false;
    bool local_61 = false;
    float _e12 = _group_0_binding_0_vs.light.z;
    uint _e13 = uint(_e12);
    float _e24 = _group_0_binding_0_vs.light.w;
    uint id_2 = ((_e24 == -2.0) ? 1u : (v_5.id % (_e13 + (uint((_e13 == 0u)) * (1u - _e13)))));
    mat = uint(v_5.normal.w);
    float _e35 = _group_0_binding_0_vs.light.w;
    bool walk = (_e35 < -2.5);
    uint _e38 = mat;
    if ((_e38 >= 40u)) {
        Lit _e41 = streetBike(v_5);
        return _e41;
    }
    uint _e42 = mat;
    if ((_e42 >= 32u)) {
        local_15 = !(walk);
    } else {
        local_15 = false;
    }
    bool _e49 = local_15;
    if (_e49) {
        Lit _e50 = droppedBag(v_5, id_2);
        return _e50;
    }
    uint _e51 = mat;
    if (!((_e51 == 18u))) {
        uint _e57 = mat;
        if ((_e57 >= 21u)) {
            uint _e62 = mat;
            local_17 = (_e62 < 32u);
        } else {
            local_17 = false;
        }
        bool _e66 = local_17;
        local_16 = _e66;
    } else {
        local_16 = true;
    }
    bool _e68 = local_16;
    if (!(_e68)) {
        uint _e72 = mat;
        local_18 = (_e72 == 7u);
    } else {
        local_18 = true;
    }
    bool _e76 = local_18;
    if (_e76) {
        uint _e77 = mat;
        uint _e82 = mat;
        uint _e87 = mat;
        uint owner = ((_e87 >= 27u) ? (max(_e82, 21u) - 21u) : (max(_e77, 20u) - 20u));
        uint _e94 = mat;
        uint _e98 = mat;
        bool _e101 = blonde(id_2);
        bool keep = (_e101 ? (_e98 >= 29u) : ((_e94 == 26u) ? (id_2 == 4u) : (owner == id_2)));
        uint _e105 = mat;
        if (!(((_e105 == 7u) ? (id_2 != 2u) : keep))) {
            return Lit(vec4(0.0, 0.0, 2.0, 1.0), vec3(0.0, 1.0, 0.0), vec3(0.0), vec3(0.0), uvec2(id_2, 8u), vec2(0.0), vec2(0.0));
        }
        uint _e132 = mat;
        if (!((_e132 == 7u))) {
            uint _e138 = mat;
            local_19 = (_e138 == 22u);
        } else {
            local_19 = true;
        }
        bool _e142 = local_19;
        if (!(_e142)) {
            uint _e146 = mat;
            local_20 = (_e146 == 21u);
        } else {
            local_20 = true;
        }
        bool _e150 = local_20;
        mat = (_e150 ? 7u : 18u);
        if ((v_5.normal.w == 26.0)) {
            mat = 5u;
        }
        if ((v_5.normal.w == 31.0)) {
            mat = 31u;
        }
    }
    uint base = (id_2 * 15u);
    mat4x4 a_1 = _group_0_binding_1_vs.joint[min((base + uint(v_5.position.w)), 119u)];
    mat4x4 b = _group_0_binding_1_vs.joint[min((base + uint(v_5.weights.x)), 119u)];
    uint _e182 = mat;
    if ((_e182 == 1u)) {
        local_21 = (v_5.weights.z == 0.0);
    } else {
        local_21 = false;
    }
    bool _e192 = local_21;
    if (_e192) {
        local_22 = (v_5.position.w == 1.0);
    } else {
        local_22 = false;
    }
    bool _e200 = local_22;
    if (_e200) {
        local_23 = (v_5.weights.x == 2.0);
    } else {
        local_23 = false;
    }
    bool torso = local_23;
    float blend = (torso ? mix(0.96, 1.0, v_5.weights.y) : v_5.weights.y);
    mat4x4 m = ((a_1 * (1.0 - blend)) + (b * blend));
    loc = v_5.position.xyz;
    bool _e225 = blonde(id_2);
    if (_e225) {
        uint _e228 = mat;
        local_24 = (_e228 == 7u);
    } else {
        local_24 = false;
    }
    bool _e232 = local_24;
    if (_e232) {
        float _e234 = loc.x;
        float _e239 = loc.y;
        float brow = (smoothstep(0.05, 0.121, _e234) * (1.0 - smoothstep(2.415, 2.47, _e239)));
        float _e247 = loc.x;
        loc.x = (_e247 + (0.005 * brow));
        float _e252 = loc.y;
        loc.y = (_e252 - (0.005 * brow));
    }
    vec4 play = _group_0_binding_1_vs.joint[min((base + 14u), 119u)][0];
    uint _e264 = mat;
    if ((_e264 == 18u)) {
        local_25 = (v_5.normal.w < 29.0);
    } else {
        local_25 = false;
    }
    bool _e274 = local_25;
    if (_e274) {
        float _e276 = loc.x;
        float tail = smoothstep(0.122, 0.386, -(_e276));
        float _e287 = loc.x;
        float tip = ((v_5.weights.z * v_5.weights.z) * (1.0 - smoothstep(-0.135, 0.048, _e287)));
        float flow = (tip + (tail * 0.66));
        float _e298 = loc.z;
        float _e304 = _group_0_binding_0_vs.frame.x;
        float _e309 = loc.x;
        float wave = sin((((_e298 * 23.0) + (_e304 * 12.0)) + (_e309 * 8.0)));
        float _e315 = loc.x;
        loc.x = (_e315 + (flow * ((0.011 * wave) - (0.026 * play.x))));
        float _e325 = loc.y;
        loc.y = (_e325 + ((flow * ((0.011 * wave) + (0.022 * play.x))) + ((tail * play.x) * 0.034)));
        float _e340 = loc.z;
        loc.z = (_e340 + (tail * ((0.023 * wave) + (0.012 * play.x))));
    }
    if (!((id_2 == 2u))) {
        local_26 = (id_2 == 5u);
    } else {
        local_26 = true;
    }
    bool _e357 = local_26;
    if (_e357) {
        local_27 = (v_5.position.w >= 10.0);
    } else {
        local_27 = false;
    }
    bool _e365 = local_27;
    if (_e365) {
        float _e369 = loc.y;
        local_28 = (_e369 < 1.09);
    } else {
        local_28 = false;
    }
    bool _e373 = local_28;
    if (_e373) {
        float _e375 = loc.x;
        loc.x = (_e375 * 1.23);
        float _e379 = loc.z;
        float _e381 = loc.z;
        float _e383 = loc.z;
        loc.z = (_e379 + (0.26 * (_e381 - (sign(_e383) * 0.317))));
    }
    vec3 _e391 = loc;
    sculpt = _e391;
    normal = v_5.normal.xyz;
    vec4 motion = _group_0_binding_1_vs.joint[min((base + 14u), 119u)][3];
    float _e412 = _group_0_binding_1_vs.joint[min((base + 14u), 119u)][2][3];
    float _e416 = _group_0_binding_0_vs.frame.x;
    float flutter = (walk ? ((_e416 * 7.1) + (float(id_2) * 2.1)) : _e412);
    float trail = (walk ? (0.55 * motion.y) : motion.x);
    float lift = (walk ? (0.42 * motion.z) : motion.y);
    float activity = (walk ? 0.43 : motion.z);
    float _e447 = _group_0_binding_1_vs.idleWind[min((id_2 / 4u), 1u)][min((id_2 % 4u), 3u)];
    float wind = (walk ? 0.0 : _e447);
    float cotton = min(1.0, (activity + (0.57 * wind)));
    vec4 articulation = _group_0_binding_1_vs.joint[min((base + 14u), 119u)][1];
    float _e469 = loc.z;
    float clavicle = ((_e469 > 0.0) ? articulation.y : articulation.x);
    float slackY = mix(0.064, 0.009, clavicle);
    float slackZ = (0.002 + (0.018 * clavicle));
    float _e493 = loc.z;
    float _e500 = _group_0_binding_1_vs.sleeves[min((id_2 / 2u), 3u)][min(((2u * (id_2 % 2u)) + ((_e493 > 0.0) ? 1u : 0u)), 3u)];
    float slide = (walk ? 0.0 : _e500);
    float lengths[8] = float[8](0.312, 0.26, 0.319, 0.27, 0.238, 0.325, 0.256, 0.291);
    float travel = ((0.605 * slide) * lengths[min(id_2, 7u)]);
    vec4 drift = _group_0_binding_1_vs.fabric[min((id_2 * 2u), 15u)];
    vec4 lag = _group_0_binding_1_vs.fabric[min(((id_2 * 2u) + 1u), 15u)];
    uint _e533 = mat;
    if ((_e533 == 0u)) {
        if (!((v_5.position.w == 10.0))) {
            local_30 = (v_5.position.w == 12.0);
        } else {
            local_30 = true;
        }
        bool _e550 = local_30;
        local_29 = _e550;
    } else {
        local_29 = false;
    }
    bool _e552 = local_29;
    if (_e552) {
        float _e554 = sculpt.y;
        float _e558 = loc.y;
        sculpt.y = (_e554 + ((0.158 * slide) * smoothstep(1.65, 1.761, _e558)));
        float hem = (((1.948 - lengths[min(id_2, 7u)]) + travel) - (0.02 * slide));
        float _e578 = sculpt.y;
        pleat.x = smoothstep((hem - 0.114), (hem + 0.012), _e578);
    }
    uint _e580 = mat;
    if ((_e580 == 0u)) {
        if (!((v_5.position.w == 4.0))) {
            local_32 = (v_5.position.w == 7.0);
        } else {
            local_32 = true;
        }
        bool _e597 = local_32;
        local_31 = _e597;
    } else {
        local_31 = false;
    }
    bool _e599 = local_31;
    if (_e599) {
        float build[8] = float[8](0.066, 0.04, 0.12, 0.081, 0.013, 0.126, 0.094, 0.051);
        float _e610 = loc.y;
        float calf = (1.0 - smoothstep(0.028, 0.199, abs((_e610 - 0.495))));
        float _e627 = loc.y;
        float _e633 = loc.y;
        float size_1 = ((((0.098 + build[min(id_2, 7u)]) + (0.04 * calf)) * smoothstep(0.26, 0.44, _e627)) * (1.0 - smoothstep(0.837, 0.932, _e633)));
        float _e641 = sculpt.x;
        float _e643 = loc.x;
        sculpt.x = (_e641 + ((size_1 * _e643) - (0.007 * calf)));
        float _e650 = sculpt.z;
        float _e652 = loc.z;
        float _e654 = loc.z;
        sculpt.z = (_e650 + (size_1 * (_e652 - (0.147 * sign(_e654)))));
    }
    uint _e661 = mat;
    if ((_e661 == 0u)) {
        float _e669 = _group_0_binding_0_vs.light.w;
        local_33 = (_e669 >= -2.5);
    } else {
        local_33 = false;
    }
    bool _e673 = local_33;
    if (_e673) {
        local_34 = (v_5.position.w >= 10.0);
    } else {
        local_34 = false;
    }
    bool _e681 = local_34;
    if (_e681) {
        float _e683 = loc.y;
        float hand = (1.0 - smoothstep(1.065, 1.237, _e683));
        float _e690 = sculpt.x;
        sculpt.x = (_e690 * (1.0 + (0.125 * hand)));
        float _e697 = sculpt.z;
        float _e701 = loc.z;
        float _e703 = loc.z;
        sculpt.z = (_e697 + ((0.109 * hand) * (_e701 - (0.317 * sign(_e703)))));
        float _e711 = sculpt.y;
        float _e715 = loc.y;
        sculpt.y = (_e711 + ((0.09 * hand) * (_e715 - 1.08)));
    }
    float _e723 = _group_0_binding_0_vs.light.w;
    if ((_e723 == -2.0)) {
        uint _e726 = mat;
        if ((_e726 == 0u)) {
            local_35 = (v_5.position.w == 13.0);
        } else {
            local_35 = false;
        }
        bool _e736 = local_35;
        if (_e736) {
            local_36 = (v_5.weights.w < -1.0);
        } else {
            local_36 = false;
        }
        bool _e744 = local_36;
        if (_e744) {
            float _e746 = loc.y;
            float tip_1 = (1.0 - smoothstep(0.879, 1.014, _e746));
            float _e753 = loc.x;
            float _e758 = loc.y;
            float thumb = (smoothstep(0.059, 0.073, _e753) * smoothstep(0.94, 0.995, _e758));
            float _e764 = sculpt.x;
            float _e766 = loc.x;
            sculpt.x = (_e764 + ((tip_1 * ((0.61 * _e766) - 0.006)) + (0.026 * thumb)));
            float _e777 = sculpt.z;
            sculpt.z = (_e777 + (0.023 * thumb));
            float _e782 = sculpt.y;
            float _e784 = loc.x;
            sculpt.y = (_e782 + ((tip_1 * (0.013 - (0.13 * _e784))) + (0.014 * thumb)));
        }
        uint _e794 = mat;
        if ((_e794 == 0u)) {
            local_37 = (v_5.position.w == 13.0);
        } else {
            local_37 = false;
        }
        bool _e804 = local_37;
        if (_e804) {
            vec3 pivot = vec3(0.0, 1.095, 0.317);
            vec3 _e809 = sculpt;
            float _e812 = loc.y;
            sculpt = (pivot + ((_e809 - pivot) * mix(0.88, 1.0, smoothstep(1.07, 1.18, _e812))));
        }
        if (!((v_5.position.w == 9.0))) {
            local_38 = (v_5.position.w == 6.0);
        } else {
            local_38 = true;
        }
        bool _e833 = local_38;
        if (_e833) {
            float _e835 = loc.z;
            vec3 ankle = vec3(0.0, 0.13, (0.147 * sign(_e835)));
            vec3 _e842 = sculpt;
            sculpt = (ankle + ((_e842 - ankle) * ((v_5.position.w == 9.0) ? 1.165 : 1.06)));
        }
    }
    float _e856 = _group_0_binding_0_vs.light.w;
    if ((_e856 < -2.5)) {
        local_39 = (id_2 == 0u);
    } else {
        local_39 = false;
    }
    bool _e864 = local_39;
    if (_e864) {
        uint _e867 = mat;
        local_40 = (_e867 == 0u);
    } else {
        local_40 = false;
    }
    bool _e871 = local_40;
    if (_e871) {
        if (!((v_5.position.w == 10.0))) {
            local_42 = (v_5.position.w == 11.0);
        } else {
            local_42 = true;
        }
        bool _e886 = local_42;
        local_41 = _e886;
    } else {
        local_41 = false;
    }
    bool _e888 = local_41;
    if (_e888) {
        float _e892 = loc.y;
        local_43 = (_e892 < 1.408);
    } else {
        local_43 = false;
    }
    bool carrying = local_43;
    if (carrying) {
        vec4 wrist = _group_0_binding_1_vs.joint[min((base + 14u), 119u)][2];
        vec2 neutral = vec2(1.0, 0.0);
        float _e910 = loc.y;
        vec2 twist_1 = normalize(mix(neutral, wrist.xy, (1.0 - smoothstep(1.104, 1.408, _e910))));
        float _e920 = loc.y;
        vec2 bend_2 = normalize(mix(neutral, wrist.zw, (1.0 - smoothstep(1.046, 1.137, _e920))));
        vec3 pivot_1 = vec3(0.0, 1.092, -0.317);
        if ((v_5.weights.w < -1.0)) {
            float _e937 = loc.y;
            float tip_2 = (1.0 - smoothstep(0.887, 0.984, _e937));
            float _e944 = sculpt.x;
            sculpt.x = (_e944 * (1.0 + (tip_2 * (0.19 + (0.24 * motion.x)))));
            float _e955 = sculpt.z;
            sculpt.z = (_e955 + (tip_2 * (0.028 - (motion.x * 0.047))));
            float _e964 = sculpt.y;
            sculpt.y = (_e964 - ((tip_2 * motion.x) * 0.007));
        }
        vec3 _e970 = sculpt;
        vec3 _e972 = handFrame((_e970 - pivot_1), twist_1, bend_2);
        sculpt = (pivot_1 + _e972);
        vec3 _e974 = normal;
        vec3 _e975 = handFrame(_e974, twist_1, bend_2);
        normal = _e975;
    }
    uint _e976 = mat;
    if ((_e976 >= 32u)) {
        float sway = motion.y;
        float _e981 = loc.y;
        float _e988 = loc.x;
        float slack = ((1.0 - smoothstep(1.31, 2.02, _e981)) * (1.0 - smoothstep(-0.3, -0.061, _e988)));
        float width = ((id_2 == 4u) ? -0.035 : ((id_2 == 3u) ? 0.05 : 0.0));
        float _e1005 = sculpt.x;
        sculpt.x = (_e1005 - (slack * (0.014 + (0.013 * motion.z))));
        float _e1014 = sculpt.y;
        sculpt.y = (_e1014 + (slack * ((0.028 * motion.z) - width)));
        float _e1022 = sculpt.z;
        float _e1026 = loc.z;
        sculpt.z = (_e1022 + (slack * ((0.042 * sway) + (_e1026 * width))));
        uint _e1031 = mat;
        if ((_e1031 == 38u)) {
            float loose_1 = v_5.weights.w;
            float _e1037 = sculpt.z;
            sculpt.z = (_e1037 + ((loose_1 * 0.039) * sway));
            float _e1043 = sculpt.x;
            sculpt.x = (_e1043 - ((loose_1 * 0.012) * (1.0 + motion.z)));
        }
    }
    if ((v_5.position.w == 3.0)) {
        float _e1056 = loc.y;
        float jaw = ((v_5.normal.w == 30.0) ? 0.0 : (1.0 - smoothstep(2.184, 2.283, _e1056)));
        if (!((id_2 == 2u))) {
            local_44 = (id_2 == 5u);
        } else {
            local_44 = true;
        }
        bool heavy = local_44;
        if (!((id_2 == 3u))) {
            local_45 = (id_2 == 4u);
        } else {
            local_45 = true;
        }
        bool _e1085 = local_45;
        float broad = (heavy ? 0.068 : (_e1085 ? -0.047 : 0.048));
        float _e1092 = sculpt.z;
        sculpt.z = (_e1092 * (1.0 + (((id_2 == 0u) ? 0.0 : broad) * (0.38 + jaw))));
        float _e1104 = sculpt.y;
        sculpt.y = (_e1104 - (jaw * (heavy ? 0.013 : ((id_2 == 3u) ? 0.008 : 0.0))));
        float _e1115 = sculpt.x;
        if (!((id_2 == 1u))) {
            local_46 = (id_2 == 4u);
        } else {
            local_46 = true;
        }
        bool _e1124 = local_46;
        sculpt.x = (_e1115 + (jaw * (heavy ? 0.009 : (_e1124 ? -0.009 : 0.0))));
        bool _e1132 = blonde(id_2);
        if (_e1132) {
            local_47 = (v_5.normal.w != 30.0);
        } else {
            local_47 = false;
        }
        bool _e1140 = local_47;
        if (_e1140) {
            float _e1142 = loc.y;
            float cheek = (1.0 - smoothstep(2.205, 2.304, _e1142));
            float _e1149 = loc.y;
            float chin = (1.0 - smoothstep(2.158, 2.247, _e1149));
            float _e1156 = sculpt.z;
            sculpt.z = (_e1156 * ((1.044 + (0.075 * cheek)) + (0.068 * chin)));
            float _e1166 = sculpt.y;
            float _e1170 = loc.z;
            float _e1178 = loc.y;
            sculpt.y = (_e1166 + ((0.013 * chin) - ((0.012 * smoothstep(0.004, 0.066, abs(_e1170))) * (1.0 - smoothstep(2.18, 2.247, _e1178)))));
            float _e1188 = sculpt.x;
            sculpt.x = (_e1188 - (0.007 * chin));
        }
        if ((v_5.normal.w == 30.0)) {
            vec3 tie = vec3(-0.198, 2.465, 0.0);
            vec3 _e1200 = sculpt;
            vec3 delta = (_e1200 - tie);
            float radial = length(delta.xy);
            float t_1 = min(0.78, (0.18 + (0.92 * radial)));
            float release = smoothstep(0.065, 0.52, radial);
            float wave_1 = sin(((0.88 * flutter) - (4.35 * t_1)));
            float gust = play.z;
            bend_1 = (release * (((0.858 * gust) + (0.081 * lift)) + ((0.048 + (0.12 * activity)) * wave_1)));
            float _e1236 = _group_0_binding_0_vs.light.w;
            if ((_e1236 == -2.0)) {
                float _e1254 = _group_0_binding_0_vs.frame.x;
                bend_1 = (((1.16 + (1.66 * smoothstep(0.062, 0.313, radial))) + (1.45 * radial)) + ((0.045 * release) * sin(((1.67 * _e1254) - (4.0 * radial)))));
            }
            float _e1263 = bend_1;
            float c_1 = cos(_e1263);
            float _e1265 = bend_1;
            float s_1 = sin(_e1265);
            float _e1272 = _group_0_binding_0_vs.light.w;
            float sway_1 = (((_e1272 == -2.0) ? (-0.081 * radial) : 0.0) + (release * (((0.042 * sin(((0.46 * flutter) - (3.0 * t_1)))) + (0.088 * trail)) - (0.076 * play.w))));
            sculpt = (tie + vec3(((c_1 * delta.x) + (s_1 * delta.y)), ((c_1 * delta.y) - (s_1 * delta.x)), (delta.z + sway_1)));
            float _e1311 = _group_0_binding_0_vs.light.w;
            if ((_e1311 == -2.0)) {
                vec3 _e1314 = sculpt;
                sculpt = (tie + ((_e1314 - tie) * vec3(0.816, 0.692, 0.601)));
            }
            float _e1323 = normal.x;
            float _e1326 = normal.y;
            float _e1330 = normal.y;
            float _e1333 = normal.x;
            float _e1337 = normal.z;
            normal = vec3(((c_1 * _e1323) + (s_1 * _e1326)), ((c_1 * _e1330) - (s_1 * _e1333)), _e1337);
        }
        float heads[8] = float[8](1.182, 1.222, 1.127, 1.224, 1.154, 1.115, 1.162, 1.19);
        float _e1353 = _group_0_binding_0_vs.light.w;
        float growth = (heads[min(id_2, 7u)] * (walk ? 1.027 : ((_e1353 == -2.0) ? 0.929 : 1.0)));
        float _e1363 = sculpt.x;
        float _e1366 = sculpt.y;
        float _e1373 = sculpt.z;
        sculpt = vec3((_e1363 * growth), (2.244 + ((_e1366 - 2.244) * growth)), (_e1373 * growth));
        if (!(walk)) {
            vec3 chin_1 = vec3(0.0, 2.142, 0.0);
            float gain = (1.058 * mix(1.08, 1.04, smoothstep(1.115, 1.224, growth)));
            vec3 _e1389 = sculpt;
            sculpt = (chin_1 + ((_e1389 - chin_1) * gain));
        }
    }
    uint _e1393 = mat;
    if ((_e1393 == 1u)) {
        local_48 = (v_5.weights.z == 0.0);
    } else {
        local_48 = false;
    }
    bool _e1403 = local_48;
    if (_e1403) {
        float _e1405 = loc.y;
        float low = (1.0 - smoothstep(1.295, 1.664, _e1405));
        float hems[8] = float[8](-0.043, 0.031, 0.006, 0.094, 0.126, -0.025, 0.079, 0.014);
        float tucked = hems[min(id_2, 7u)];
        float ease[8] = float[8](0.137, 0.042, 0.103, 0.116, -0.008, 0.115, 0.052, 0.103);
        float _e1432 = loc.y;
        float cloth = (1.0 - smoothstep(1.59, 1.8, _e1432));
        float _e1439 = sculpt.z;
        sculpt.z = (_e1439 * (1.0 + (cloth * ease[min(id_2, 7u)])));
        float _e1447 = sculpt.x;
        sculpt.x = (_e1447 * (1.0 + (cloth * (ease[min(id_2, 7u)] - 0.035))));
        float _e1457 = sculpt.y;
        float _e1459 = loc.z;
        float _e1463 = loc.z;
        sculpt.y = (_e1457 + (low * ((0.054 * _e1459) + (0.015 * sin(((28.0 * _e1463) + float(id_2)))))));
        float _e1475 = sculpt.y;
        sculpt.y = (_e1475 + (low * tucked));
        float _e1481 = loc.z;
        float tug = mix(articulation.x, articulation.y, smoothstep(-0.25, 0.25, _e1481));
        float _e1487 = loc.y;
        float fold = (1.0 - smoothstep(1.344, 1.789, _e1487));
        float _e1494 = sculpt.y;
        float _e1497 = loc.z;
        sculpt.y = (_e1494 + (((tug * fold) * (0.043 + (0.135 * abs(_e1497)))) * (1.0 - (0.38 * slide))));
        float _e1511 = sculpt.z;
        float _e1513 = loc.z;
        float _e1520 = loc.y;
        sculpt.z = (_e1511 + ((_e1513 * (0.09 - (0.039 * tug))) * (1.0 - smoothstep(1.535, 1.795, _e1520))));
        float _e1529 = sculpt.x;
        float _e1531 = loc.x;
        sculpt.x = (_e1529 + ((_e1531 * (0.046 - (0.061 * tug))) * fold));
        float _e1540 = loc.y;
        float free = (1.0 - smoothstep(1.291, 1.765, _e1540));
        float _e1547 = loc.x;
        float back_1 = (1.0 - smoothstep(-0.228, 0.134, _e1547));
        float load = ((free * (1.0 - (4.6 * max(tucked, 0.0)))) * (walk ? (1.0 - (0.46 * back_1)) : 1.0));
        float z_1 = loc.z;
        float _e1570 = loc.y;
        float ridge = sin((((flutter + (_e1570 * 10.0)) + (z_1 * 13.0)) + (2.0 * trail)));
        float _e1584 = loc.y;
        float _e1592 = loc.x;
        float curl = sin(((((1.73 * flutter) + (_e1584 * 12.0)) - (z_1 * 16.0)) + (_e1592 * 9.0)));
        float sail = (cotton * ((0.69 * ridge) + (0.31 * curl)));
        float plume = (((walk ? play.x : play.z) * back_1) * load);
        float swell = (load * (((0.055 * cotton) + (0.1 * sail)) + ((0.095 * z_1) * trail)));
        float _e1619 = sculpt.x;
        float _e1621 = loc.x;
        sculpt.x = (_e1619 + ((_e1621 * swell) - (plume * ((0.084 + (0.033 * ridge)) + (0.027 * lift)))));
        float _e1634 = sculpt.z;
        sculpt.z = (_e1634 + ((z_1 * swell) + (load * (((0.034 * trail) + (0.016 * sail)) - (0.022 * play.w)))));
        float _e1649 = sculpt.y;
        sculpt.y = (_e1649 + ((load * (((0.047 * lift) + ((0.109 * trail) * z_1)) + (0.029 * sail))) + (plume * (0.048 + (0.021 * curl)))));
        float _e1670 = loc.y;
        float _e1675 = loc.x;
        float sway_2 = sin((((0.41 * flutter) + (3.4 * _e1670)) + (4.0 * _e1675)));
        vec3 gustDir = vec3(0.96, 0.0, 0.32);
        vec2 airLocal = vec2(dot(gustDir, normalize(b[0].xyz)), dot(gustDir, normalize(b[2].xyz)));
        vec3 _e1693 = loc;
        float exposed = smoothstep(-0.14, 0.145, dot(_e1693.xz, airLocal));
        float breeze = ((wind * load) * exposed);
        float _e1702 = sculpt.x;
        sculpt.x = (_e1702 + ((breeze * ((0.089 + (0.033 * sway_2)) + (0.026 * ridge))) * airLocal.x));
        float _e1715 = sculpt.z;
        sculpt.z = (_e1715 + (breeze * (((0.058 + (0.018 * sway_2)) * airLocal.y) + (0.022 * ridge))));
        float _e1728 = sculpt.y;
        sculpt.y = (_e1728 + (breeze * (((0.033 + (0.026 * sway_2)) + ((0.037 * z_1) * ridge)) + (0.015 * curl))));
        float _e1745 = sculpt.x;
        vec2 swing = (drift.xz + (drift.w * vec2(z_1, -(_e1745))));
        float loose_2 = (load * free);
        float _e1752 = sculpt.x;
        float _e1757 = loc.x;
        sculpt.x = (_e1752 + ((loose_2 * swing.x) * (((swing.x * _e1757) > 0.0) ? 1.0 : 0.29)));
        float _e1767 = sculpt.z;
        sculpt.z = (_e1767 + ((loose_2 * swing.y) * (((swing.y * z_1) > 0.0) ? 1.0 : 0.29)));
        float _e1780 = sculpt.y;
        vec3 _e1782 = loc;
        sculpt.y = (_e1780 + (loose_2 * (drift.y + (0.34 * dot(swing, _e1782.xz)))));
        float air = (walk ? 0.0 : play.z);
        float _e1794 = loc.x;
        float panel = (((air * (1.0 - smoothstep(-0.22, -0.036, _e1794))) * free) * (1.0 - (3.45 * max(tucked, 0.0))));
        float _e1810 = sculpt.x;
        float _e1814 = loc.y;
        sculpt.x = (_e1810 - (panel * (0.146 + (0.025 * sin(((((1.7 * flutter) + (_e1814 * 7.0)) + (z_1 * 9.0)) + (trail * 0.4)))))));
        float slope = clamp((-(dot(a_1[1].xyz, b[0].xyz)) / max(1e-5, dot(a_1[1].xyz, a_1[1].xyz))), 0.0, 1.0);
        float _e1857 = sculpt.x;
        float edge_1 = ((air * (0.075 + (0.925 * smoothstep(0.05, 0.55, slope)))) * smoothstep(0.245, 0.531, -(_e1857)));
        float _e1866 = sculpt.x;
        float wave_2 = sin(((((1.72 * flutter) + (9.0 * _e1866)) + (z_1 * 9.5)) + (trail * 0.4)));
        float _e1882 = sculpt.x;
        float flag = ((0.7 * wave_2) + (0.3 * sin((((2.72 * flutter) + (_e1882 * 13.0)) - (z_1 * 10.0)))));
        float _e1894 = sculpt.y;
        sculpt.y = (_e1894 + (edge_1 * ((0.036 + (0.051 * flag)) + (0.016 * lift))));
        if (torso) {
            float _e1905 = sculpt.y;
            float _e1909 = sculpt.x;
            float _e1914 = loc.y;
            sculpt.y = (_e1905 + (((0.74 * slope) * min(0.0, _e1909)) * (1.0 - smoothstep(1.3, 1.88, _e1914))));
            float _e1923 = sculpt.z;
            float _e1925 = loc.y;
            sculpt.z = (_e1923 * (1.0 - (0.135 * (1.0 - smoothstep(1.33, 1.68, _e1925)))));
            float room[8] = float[8](1.0, 1.0, 1.0, 0.6, 0.28, 1.0, 0.77, 1.0);
            vec4 _e1952 = _group_0_binding_1_vs.joint[min((base + 4u), 119u)][1];
            vec3 left = _e1952.xyz;
            vec4 _e1961 = _group_0_binding_1_vs.joint[min((base + 7u), 119u)][1];
            vec3 right = _e1961.xyz;
            vec3 axis = (-(a_1[0].xyz) / vec3(max(1e-5, dot(a_1[1].xyz, a_1[1].xyz))));
            vec2 knee = smoothstep(vec2(0.09), vec2(0.99), vec2(dot(left, axis), dot(right, axis)));
            float raise = mix(knee.x, knee.y, smoothstep(-0.097, 0.111, z_1));
            float _e1990 = loc.y;
            float easeUp = ((1.0 - smoothstep(1.27, 2.02, _e1990)) * room[min(id_2, 7u)]);
            float _e2000 = sculpt.y;
            float _e2004 = sculpt.x;
            float _e2011 = loc.x;
            sculpt.y = (_e2000 + (easeUp * (((0.7 * slope) * max(0.0, _e2004)) + ((0.089 * raise) * smoothstep(-0.16, 0.12, _e2011)))));
        }
        vec3 _e2019 = normal;
        vec3 _e2039 = normal;
        normal = normalize((((_e2019 + (load * vec3((0.13 * sail), ((0.23 * sail) - (0.13 * lift)), (0.13 * trail)))) - vec3(0.0, (0.28 * edge_1), 0.0)) + (loose_2 * vec3(swing.x, (2.0 * dot(swing, _e2039.xz)), swing.y))));
        pleat = (load * vec2((sail + ((0.65 * edge_1) * flag)), ((0.64 * trail) + lift)));
    }
    uint _e2058 = mat;
    if ((_e2058 == 2u)) {
        float inseams[8] = float[8](0.066, 0.011, 0.107, -0.02, 0.131, 0.017, 0.108, 0.056);
        float trim = inseams[min(id_2, 7u)];
        float _e2073 = loc.y;
        float flare = (1.0 - smoothstep(0.86, 1.22, _e2073));
        float _e2080 = sculpt.x;
        sculpt.x = (_e2080 * (1.0 + (flare * (0.041 + (0.049 * sin((float(id_2) * 2.34)))))));
        float _e2094 = sculpt.y;
        float _e2096 = loc.x;
        float _e2100 = loc.z;
        sculpt.y = (_e2094 + (flare * ((0.113 * _e2096) + (0.013 * sin(((19.0 * _e2100) + float(id_2)))))));
        float _e2112 = sculpt.y;
        float _e2114 = loc.y;
        sculpt.y = (_e2112 + (trim * (1.0 - smoothstep(0.85, 1.17, _e2114))));
        if (!((v_5.position.w == 4.0))) {
            local_49 = (v_5.position.w == 7.0);
        } else {
            local_49 = true;
        }
        bool _e2134 = local_49;
        if (_e2134) {
            float side = ((v_5.position.w == 7.0) ? 1.0 : -1.0);
            float _e2143 = loc.z;
            float lateral = (_e2143 - (side * 0.147));
            float swing_1 = (((0.44 * side) * trail) - ((side > 0.0) ? lag.w : lag.z));
            float _e2157 = loc.y;
            float _e2165 = loc.y;
            float _e2170 = loc.x;
            float ripple = ((smoothstep(0.843, 0.931, _e2157) * cotton) * sin((((((1.22 * flutter) + (9.0 * _e2165)) + (12.0 * _e2170)) + (16.0 * lateral)) + side)));
            float loose_3 = (flare * (1.0 - (0.43 * trim)));
            float width_1 = ((0.073 * cotton) + (0.052 * ripple));
            float _e2191 = sculpt.x;
            float _e2193 = loc.x;
            sculpt.x = (_e2191 + (loose_3 * (((_e2193 * width_1) - (0.021 * swing_1)) - (0.01 * play.x))));
            float _e2205 = sculpt.z;
            sculpt.z = (_e2205 + (loose_3 * ((lateral * width_1) + ((0.008 * side) * lift))));
            float _e2214 = sculpt.y;
            float _e2221 = loc.x;
            sculpt.y = (_e2214 + (loose_3 * ((((0.016 * lift) + (0.011 * ripple)) + ((0.092 * _e2221) * swing_1)) + (0.38 * drift.y))));
            vec3 _e2232 = normal;
            normal = normalize((_e2232 + vec3(0.0, (loose_3 * ((0.183 * ripple) - (0.094 * swing_1))), 0.0)));
            pleat = (loose_3 * vec2(ripple, swing_1));
        }
    }
    vec3 _e2246 = sculpt;
    p_1 = (m * vec4(_e2246, 1.0)).xyz;
    vec3 _e2252 = normal;
    n_1 = normalize((m * vec4(_e2252, 0.0)).xyz);
    if ((v_5.normal.w == 30.0)) {
        float _e2268 = _group_0_binding_0_vs.light.w;
        local_50 = (_e2268 != -2.0);
    } else {
        local_50 = false;
    }
    bool _e2272 = local_50;
    if (_e2272) {
        mat4x4 ribs = _group_0_binding_1_vs.joint[min((base + 2u), 119u)];
        vec3 _e2280 = p_1;
        vec3 rel = (_e2280 - (ribs * vec4(0.0, 1.9, 0.0, 1.0)).xyz);
        float inv = (1.0 / max(1e-5, dot(ribs[0].xyz, ribs[0].xyz)));
        vec3 _e2298 = loc;
        float drift_1 = (smoothstep(0.08, 0.42, length((_e2298.xy - vec2(-0.198, 2.465)))) * (1.0 - smoothstep(0.19, 0.47, (dot(rel, ribs[1].xyz) * inv))));
        float gap = (0.41 + (dot(rel, ribs[0].xyz) * inv));
        float back_2 = (0.42 * (gap + sqrt(((gap * gap) + 0.01))));
        vec3 _e2331 = p_1;
        p_1 = (_e2331 - (drift_1 * ((ribs[0].xyz * back_2) + (ribs[2].xyz * ((0.52 * dot(rel, ribs[2].xyz)) * inv)))));
    }
    uint _e2347 = mat;
    if ((_e2347 == 2u)) {
        float _e2353 = loc.y;
        local_51 = (_e2353 > 1.08);
    } else {
        local_51 = false;
    }
    bool _e2357 = local_51;
    if (_e2357) {
        mat4x4 ribs_1 = _group_0_binding_1_vs.joint[min((base + 2u), 119u)];
        float _e2366 = loc.y;
        float waist = smoothstep(1.08, 1.31, _e2366);
        vec3 _e2370 = p_1;
        vec3 _e2371 = sculpt;
        p_1 = mix(_e2370, (ribs_1 * vec4((_e2371 * vec3(0.9, 1.0, 0.9)), 1.0)).xyz, waist);
        vec3 _e2382 = n_1;
        vec3 _e2383 = normal;
        n_1 = normalize(mix(_e2382, (ribs_1 * vec4(_e2383, 0.0)).xyz, waist));
    } else {
        uint _e2390 = mat;
        if ((_e2390 == 34u)) {
            vec3 _e2393 = p_1;
            float _e2397 = loc.y;
            p_1 = (_e2393 + (b[1].xyz * ((0.052 * smoothstep(1.86, 2.06, _e2397)) * clavicle)));
        } else {
            uint _e2406 = mat;
            if ((_e2406 == 1u)) {
                local_52 = (v_5.weights.z == 0.0);
            } else {
                local_52 = false;
            }
            bool _e2416 = local_52;
            if (_e2416) {
                float _e2420 = loc.y;
                local_53 = (_e2420 > 1.51);
            } else {
                local_53 = false;
            }
            bool _e2424 = local_53;
            if (_e2424) {
                float _e2426 = loc.z;
                float _e2432 = loc.x;
                float side_1 = (smoothstep(0.098, 0.206, abs(_e2426)) * (1.0 - (0.69 * smoothstep(0.071, 0.15, abs(_e2432)))));
                float _e2443 = loc.y;
                float gather = smoothstep(1.51, 1.817, _e2443);
                float _e2448 = loc.z;
                float _e2454 = loc.x;
                float _e2463 = loc.y;
                float _e2469 = loc.y;
                float gusset = (((smoothstep(0.119, 0.176, abs(_e2448)) * (1.0 - smoothstep(0.043, 0.17, abs(_e2454)))) * smoothstep(1.52, 1.783, _e2463)) * (1.0 - smoothstep(1.79, 1.933, _e2469)));
                vec3 _e2476 = p_1;
                p_1 = (_e2476 + (b[1].xyz * ((((0.069 * side_1) * gather) * clavicle) - (slackY * gusset))));
                vec3 _e2487 = p_1;
                float _e2491 = loc.z;
                p_1 = (_e2487 + (((b[2].xyz * sign(_e2491)) * slackZ) * gusset));
            } else {
                uint _e2497 = mat;
                if ((_e2497 == 1u)) {
                    local_54 = (v_5.weights.z > 0.0);
                } else {
                    local_54 = false;
                }
                bool _e2507 = local_54;
                if (_e2507) {
                    float _e2509 = loc.z;
                    float side_2 = sign(_e2509);
                    float u = v_5.weights.z;
                    float t_2 = min(1.0, u);
                    float scale = length(a_1[1].xyz);
                    vec3 outward = (normalize(a_1[2].xyz) * side_2);
                    vec3 direction = -(normalize(b[1].xyz));
                    vec3 socket = (b * vec4(0.0, 1.948, (0.317 * side_2), 1.0)).xyz;
                    vec3 rim = (a_1 * vec4(0.0, (1.925 + (0.069 * clavicle)), (0.196 * side_2), 1.0)).xyz;
                    float ca = v_5.weights.w;
                    float sa = ((2.0 * v_5.weights.y) - 1.0);
                    float sleeve = lengths[min(id_2, 7u)];
                    float hang = ((((0.022 * ca) + (sa * (0.012 - (0.073 * clavicle)))) - (0.009 * clavicle)) + 0.009);
                    float sleeveLag = ((side_2 > 0.0) ? lag.y : lag.x);
                    float swish = (((0.55 * side_2) * trail) + sleeveLag);
                    float flap = (cotton * sin(((((1.34 * flutter) + (3.8 * ca)) - (2.5 * sa)) + side_2)));
                    float flutterEdge = (((hang + ((0.019 + (0.008 * wind)) * flap)) + ((0.018 * ca) * swish)) - (0.015 * lift));
                    float gather_1 = (slide * (((0.012 * sa) - ((0.011 * ca) * side_2)) + (0.009 * sleeveLag)));
                    float roll = (slide * smoothstep(0.3, 0.85, clavicle));
                    float edgeTurn = (roll * ((0.043 - ((0.027 * sa) * sa)) - (0.009 * sa)));
                    vec3 cuff = (socket - (b[1].xyz * max(0.083, ((((sleeve - travel) + gather_1) + edgeTurn) + (flutterEdge * (1.0 - (0.79 * slide)))))));
                    vec3 center = mix(mix(rim, socket, t_2), mix(socket, cuff, t_2), t_2);
                    vec3 axis_1 = normalize(mix(outward, direction, t_2));
                    vec3 spoke = normalize(((a_1[0].xyz * ca) + (a_1[1].xyz * sa)));
                    vec3 end = (spoke - ((outward + direction) * (dot(spoke, direction) / (1.0 + dot(outward, direction)))));
                    vec3 radial_1 = (spoke - ((outward + axis_1) * (dot(spoke, axis_1) / (1.0 + dot(outward, axis_1)))));
                    float inside = smoothstep(0.17, 0.83, dot(spoke, direction));
                    float loose_4 = smoothstep(0.227, 0.36, sleeve);
                    float fold_1 = ((0.005 * sin((((8.0 * ca) + (7.0 * sa)) + (5.0 * t_2)))) + (0.004 * sin((((9.0 * sa) - (3.0 * t_2)) + side_2))));
                    float flounce = smoothstep(0.57, 0.985, t_2);
                    float puff = (((0.011 * flap) + (0.009 * cotton)) + ((0.012 * ca) * swish));
                    float tucked_1 = (1.0 - smoothstep(0.18, 0.69, clavicle));
                    float underside = smoothstep(-0.065, 0.91, -(sa));
                    float ridge_1 = (((t_2 + (0.076 * ca)) - (0.047 * sa)) + ((0.04 * slide) * swish));
                    float bunch = ((slide * smoothstep(0.34, 0.64, ridge_1)) * (1.0 - smoothstep(0.65, 0.864, ridge_1)));
                    float settle = ((tucked_1 * smoothstep(0.06, 0.31, t_2)) * (1.0 - smoothstep(0.62, 0.99, t_2)));
                    float r_1 = (((((mix(0.134, (0.105 + (0.009 * loose_4)), smoothstep(0.18, 0.69, t_2)) - (0.011 * settle)) + ((0.008 + ((0.006 - (0.024 * tucked_1)) * underside)) * smoothstep(0.06, 0.54, t_2))) + (fold_1 * smoothstep(0.11, 0.6, t_2))) + ((((0.006 + (0.008 * loose_4)) + puff) - (0.021 * roll)) * flounce)) + (0.015 * bunch));
                    pleat = (vec2(flap, swish) * t_2);
                    vec3 curve = (center + (radial_1 * (r_1 * scale)));
                    vec3 chord = mix((rim + (spoke * (0.131 * scale))), (cuff + (end * (r_1 * scale))), t_2);
                    p_1 = mix(curve, chord, (inside * 0.91));
                    float drapeWeight = (underside * (1.0 - smoothstep(0.025, 0.95, t_2)));
                    vec3 _e2811 = p_1;
                    p_1 = (_e2811 + (drapeWeight * (((a_1[2].xyz * side_2) * slackZ) - (a_1[1].xyz * slackY))));
                    vec3 _e2822 = normal;
                    vec3 shoulder = normalize((a_1 * vec4(_e2822, 0.0)).xyz);
                    float pinch = (bunch * (smoothstep(0.51, 0.729, ridge_1) - 0.45));
                    vec3 drape = normalize((radial_1 + (((0.102 - ((0.29 + (5.0 * puff)) * flounce)) + (0.85 * pinch)) * axis_1)));
                    n_1 = normalize(mix(shoulder, drape, smoothstep(0.09, 0.48, t_2)));
                    if ((u > 1.0)) {
                        p_1 = (cuff + (scale * ((end * 0.071) - (direction * 0.014))));
                        n_1 = direction;
                    }
                    vec3 _e2861 = p_1;
                    p_1 = (_e2861 + ((outward * (((scale * tucked_1) * t_2) * 0.004)) - (a_1[1].xyz * ((0.016 * settle) * max(sa, 0.0)))));
                    vec3 _e2877 = p_1;
                    p_1 = (_e2877 + (a_1[0].xyz * (((0.018 * sleeveLag) * t_2) * t_2)));
                    float _e2887 = p_1.y;
                    p_1.y = (_e2887 - ((((scale * slide) * t_2) * t_2) * ((0.012 + (0.012 * (1.0 - abs(direction.y)))) + (0.006 * ca))));
                } else {
                    uint _e2904 = mat;
                    if ((_e2904 == 0u)) {
                        local_55 = !(carrying);
                    } else {
                        local_55 = false;
                    }
                    bool _e2911 = local_55;
                    if (_e2911) {
                        local_56 = (v_5.weights.w < -1.0);
                    } else {
                        local_56 = false;
                    }
                    bool _e2919 = local_56;
                    if (_e2919) {
                        local_57 = (v_5.position.w >= 11.0);
                    } else {
                        local_57 = false;
                    }
                    bool _e2927 = local_57;
                    if (_e2927) {
                        float _e2931 = _group_0_binding_0_vs.light.w;
                        float _e2940 = loc.z;
                        float grip = mix(((_e2931 == -2.0) ? 0.0 : 0.22), 0.949, ((_e2940 > 0.0) ? articulation.w : articulation.z));
                        vec3 curl_1 = (vec3(((0.2 * v_5.weights.y) - 0.1), v_5.weights.z, (v_5.weights.w + 2.0)) * vec3(1.125, 1.09, 1.109));
                        vec3 _e2964 = p_1;
                        p_1 = (_e2964 + (a_1 * vec4((curl_1 * grip), 0.0)).xyz);
                    } else {
                        uint _e2971 = mat;
                        if ((_e2971 == 0u)) {
                            if (!((v_5.position.w == 10.0))) {
                                local_59 = (v_5.position.w == 12.0);
                            } else {
                                local_59 = true;
                            }
                            bool _e2988 = local_59;
                            local_58 = _e2988;
                        } else {
                            local_58 = false;
                        }
                        bool _e2990 = local_58;
                        if (_e2990) {
                            local_60 = (v_5.weights.y > 0.001);
                        } else {
                            local_60 = false;
                        }
                        bool _e2998 = local_60;
                        if (_e2998) {
                            local_61 = (v_5.weights.y < 0.999);
                        } else {
                            local_61 = false;
                        }
                        bool _e3006 = local_61;
                        if (_e3006) {
                            float _e3008 = loc.z;
                            vec3 pivot_2 = vec3(0.0, 1.482, (0.317 * sign(_e3008)));
                            vec3 _e3015 = p_1;
                            vec3 rel_1 = (_e3015 - (a_1 * vec4(pivot_2, 1.0)).xyz);
                            vec3 _e3021 = loc;
                            float wanted = length((a_1 * vec4((_e3021 - pivot_2), 0.0)).xyz);
                            float _e3029 = loc.x;
                            float bulge = (1.0 - smoothstep(-0.047, 0.047, _e3029));
                            vec3 _e3035 = p_1;
                            p_1 = (_e3035 + ((rel_1 * (0.23 + (0.72 * bulge))) * clamp(((wanted / max(0.01, length(rel_1))) - 1.0), 0.0, 0.7)));
                            float t_3 = v_5.weights.y;
                            vec3 joint = (a_1 * vec4(pivot_2, 1.0)).xyz;
                            vec3 center_1 = (joint + (0.14 * (((a_1[1].xyz * (1.0 - t_3)) * (1.0 - t_3)) - ((b[1].xyz * t_3) * t_3))));
                            float _e3078 = loc.x;
                            float _e3084 = loc.z;
                            vec3 radial_2 = ((normalize(m[0].xyz) * _e3078) + (normalize(m[2].xyz) * (_e3084 - pivot_2.z)));
                            float _e3090 = loc.x;
                            float inner = smoothstep(-0.012, 0.062, _e3090);
                            vec3 _e3094 = p_1;
                            p_1 = mix(_e3094, (center_1 + (length(a_1[0].xyz) * radial_2)), (inner * 0.94));
                        }
                    }
                }
            }
        }
    }
    vec3 _e3103 = p_1;
    vec4 _e3104 = project(_e3103);
    vec3 _e3105 = n_1;
    vec3 _e3106 = p_1;
    vec3 _e3107 = loc;
    uint _e3108 = mat;
    vec2 _e3112 = pleat;
    return Lit(_e3104, _e3105, _e3106, _e3107, uvec2(id_2, _e3108), v_5.weights.zw, _e3112);
}

vec3 primary(float moon) {
    return normalize(mix(SUN, NORTH, moon));
}

float rake(vec3 n_2, float moon_1) {
    vec3 _e2 = primary(moon_1);
    return max(dot(n_2, _e2), ((moon_1 * dot(n_2, vec3(-0.5535889, 0.7908413, -0.26097766))) - 0.14));
}

void main() {
    PackedVertex v = PackedVertex(_p2vs_location0, _p2vs_location1, _p2vs_location2, _p2vs_location3, _p2vs_location4);
    Lit out_ = Lit(vec4(0.0), vec3(0.0), vec3(0.0), vec3(0.0), uvec2(0u), vec2(0.0), vec2(0.0));
    bool local = false;
    bool local_1 = false;
    float size = 0.0;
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
    Vertex _e1 = expandVertex(v);
    Lit _e2 = pose(_e1);
    out_ = _e2;
    uint k = out_.item.y;
    vec3 n_3 = out_.normal;
    vec3 q_2 = out_.local;
    float moon_2 = _group_0_binding_0_vs.frame.w;
    float _e18 = _group_0_binding_0_vs.projection.y;
    float _e22 = _group_0_binding_0_vs.projection.z;
    float distant = (1.0 - smoothstep(0.258, 0.585, (_e18 / _e22)));
    float _e29 = rake(n_3, moon_2);
    float shade = (1.0 - smoothstep(-0.29, 0.61, _e29));
    float phase = dot(q_2, vec3(7.0, 13.0, -11.0));
    float pressure = ((1.0 + (0.121 * sin(phase))) + (0.074 * sin((phase * 2.85))));
    if (!((q_2.y < 0.191))) {
        if ((q_2.y < 1.16)) {
            local_1 = (abs(q_2.z) > 0.255);
        } else {
            local_1 = false;
        }
        bool _e67 = local_1;
        local = _e67;
    } else {
        local = true;
    }
    bool thin = local;
    size = (thin ? 0.44 : 1.0);
    if ((k == 0u)) {
        float _e80 = out_.uv.y;
        local_2 = (_e80 < -1.0);
    } else {
        local_2 = false;
    }
    bool _e84 = local_2;
    if (_e84) {
        size = 0.1;
    }
    if ((k == 1u)) {
        float _e90 = out_.uv.x;
        if ((_e90 > 0.0)) {
            float _e93 = size;
            float _e96 = out_.uv.x;
            size = (_e93 * smoothstep(0.1, 0.58, _e96));
        } else {
            float rim_1 = (smoothstep(1.71, 1.79, q_2.y) * (1.0 - smoothstep(2.05, 2.096, q_2.y)));
            float _e112 = size;
            size = (_e112 * (1.0 - (rim_1 * smoothstep(0.103, 0.162, abs(q_2.z)))));
        }
    }
    if (!((k == 7u))) {
        local_3 = (k == 18u);
    } else {
        local_3 = true;
    }
    bool _e130 = local_3;
    if (_e130) {
        float _e133 = out_.uv.x;
        size = ((0.42 * (1.0 - (0.46 * _e133))) + (distant * 0.085));
    }
    if (!((k == 20u))) {
        local_4 = (k == 13u);
    } else {
        local_4 = true;
    }
    bool _e151 = local_4;
    if (!(_e151)) {
        local_5 = (k == 5u);
    } else {
        local_5 = true;
    }
    bool _e158 = local_5;
    if (_e158) {
        size = 0.046;
    }
    if ((k >= 35u)) {
        local_6 = (k <= 38u);
    } else {
        local_6 = false;
    }
    bool _e167 = local_6;
    if (_e167) {
        size = 0.19;
    }
    if ((k >= 40u)) {
        if (!((k == 45u))) {
            local_7 = (k == 43u);
        } else {
            local_7 = true;
        }
        bool _e179 = local_7;
        size = (_e179 ? 0.039 : 0.36);
    }
    if (!((k == 34u))) {
        local_8 = (k == 39u);
    } else {
        local_8 = true;
    }
    bool _e191 = local_8;
    if (_e191) {
        size = 0.61;
    }
    float _e196 = _group_0_binding_0_vs.light.w;
    float thick = (((((_e196 == -2.0) ? 1.66 : 1.0) * (0.0049 + (0.0101 * distant))) * (0.67 + (0.59 * shade))) * pressure);
    if ((k < 32u)) {
        uint _e219 = out_.item.x;
        float _e224 = _group_0_binding_0_vs.light.w;
        local_9 = (float(_e219) == _e224);
    } else {
        local_9 = false;
    }
    bool selected = local_9;
    if (!((k == 7u))) {
        local_10 = (k == 18u);
    } else {
        local_10 = true;
    }
    bool _e236 = local_10;
    if (!(_e236)) {
        local_11 = (k == 0u);
    } else {
        local_11 = true;
    }
    bool _e243 = local_11;
    float accent = (_e243 ? 0.32 : 1.0);
    float _e247 = size;
    float _e252 = _group_0_binding_0_vs.ball.w;
    float offset = ((thick * _e247) + (selected ? ((0.016 + (0.009 * _e252)) * accent) : 0.0));
    vec3 _e263 = out_.world;
    vec3 _e265 = out_.normal;
    vec4 _e268 = project((_e263 + (_e265 * offset)));
    out_.position = _e268;
    float _e271 = out_.position.z;
    float _e274 = out_.position.w;
    float _e279 = out_.position.w;
    out_.position.z = (_e271 + ((4.3e-5 * _e274) + (selected ? (0.47 / _e279) : 0.0)));
    Lit _e286 = out_;
    gl_Position = _e286.position;
    _vs2fs_location0 = _e286.normal;
    _vs2fs_location1 = _e286.world;
    _vs2fs_location2 = _e286.local;
    _vs2fs_location3 = _e286.item;
    _vs2fs_location4 = _e286.uv;
    _vs2fs_location5 = _e286.fold;
    gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
    return;
}

