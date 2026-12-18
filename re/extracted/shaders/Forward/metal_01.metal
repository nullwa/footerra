// language: metal2.2
#include <metal_stdlib>
#include <simd/simd.h>

using metal::uint;

struct type_1 {
    metal::float4 inner[16];
};
struct Lens {
    metal::float4 eye;
    metal::float4 projection;
    metal::float4 frame;
    metal::float4 impact;
    metal::float4 angle;
    metal::float4 light;
    metal::float4 ball;
    type_1 boots;
    metal::float4 option;
};
struct type_8 {
    metal::float4x4 inner[120];
};
struct type_9 {
    metal::float4 inner[2];
};
struct type_10 {
    metal::float4 inner[4];
};
struct Skeletons {
    type_8 joint;
    metal::float4 lineup;
    type_9 idleWind;
    type_10 sleeves;
    type_1 fabric;
    metal::float4 bike;
    metal::float4 rolling;
};
struct PackedVertex {
    metal::float3 position;
    metal::float3 normal;
    metal::packed_float3 weights;
    uint id;
    uint fields;
    char _pad5[12];
};
struct Vertex {
    metal::float4 position;
    metal::float4 normal;
    metal::float4 weights;
    uint id;
    char _pad4[12];
};
struct Lit {
    metal::float4 position;
    metal::float3 normal;
    metal::float3 world;
    metal::float3 local;
    metal::uint2 item;
    metal::float2 uv;
    metal::float2 fold;
    char _pad7[8];
};
struct type_14 {
    metal::float4 inner[8];
};
struct type_17 {
    float inner[8];
};
struct type_18 {
    metal::float3 inner[8];
};
constant metal::float3 SUN = metal::float3(-1.56, 1.0, -0.88);
constant metal::float3 NORTH = metal::float3(0.637, 1.0, -0.38);
constant metal::float3 SOUTH = metal::float3(-0.7, 1.0, -0.33);
constant metal::float3 INK = metal::float3(0.114, 0.092, 0.111);

metal::float2 atlas(
    metal::float2 q,
    bool secondary,
    constant Lens& camera
) {
    float _e5 = camera.light.x;
    float _e12 = camera.light.y;
    metal::float2 p_8 = ((q - metal::float2(_e5, 0.0)) / metal::float2(_e12)) + metal::float2(0.5);
    float _e30 = camera.frame.w;
    return metal::float2(p_8.x, (_e30 > 0.005) ? ((p_8.y * 0.5) + (secondary ? 0.5 : 0.0)) : p_8.y);
}

float coverage(
    metal::float2 uv,
    float depth,
    metal::depth2d<float, metal::access::sample> shadowMap,
    metal::sampler shadowFilter
) {
    float _e4 = shadowMap.sample_compare(shadowFilter, uv, depth);
    return _e4;
}

bool blonde(
    uint id,
    constant Skeletons& rig
) {
    bool local_43 = {};
    if (id == 1u) {
        float _e8 = rig.lineup.x;
        local_43 = _e8 > 0.5;
    } else {
        local_43 = false;
    }
    bool _e12 = local_43;
    return _e12;
}

Vertex expandVertex(
    PackedVertex v_3
) {
    return Vertex {metal::float4(v_3.position, static_cast<float>(v_3.fields & 255u)), metal::float4(v_3.normal, static_cast<float>((v_3.fields >> 8u) & 255u)), metal::float4(static_cast<float>(v_3.fields >> 16u), v_3.weights), v_3.id};
}

metal::float4 project(
    metal::float3 p,
    constant Lens& camera
) {
    bool local_44 = {};
    bool local_45 = {};
    metal::float4 eye = camera.eye;
    metal::float4 lens = camera.projection;
    metal::float4 a_2 = camera.angle;
    float dx = metal::dot(p.xz - eye.xy, a_2.xy);
    float dz = metal::dot(p.xz - eye.xy, metal::float2(-(a_2.y), a_2.x));
    float up = (eye.w * p.y) - (eye.z * dz);
    float d_2 = (lens.z - (eye.w * dz)) - (eye.z * p.y);
    float _e47 = camera.option.x;
    float _e52 = camera.light.w;
    float _e71 = camera.light.w;
    if (!((_e71 < -2.5))) {
        float _e80 = camera.impact.x;
        if (_e80 != 0.0) {
            float _e88 = camera.option.y;
            local_45 = _e88 > 0.5;
        } else {
            local_45 = false;
        }
        bool _e92 = local_45;
        local_44 = _e92;
    } else {
        local_44 = true;
    }
    bool _e94 = local_44;
    return metal::float4((((dx * a_2.z) - (up * a_2.w)) * lens.x) + ((_e52 == -2.0) ? (_e47 * d_2) : 0.0), (((up * a_2.z) + (dx * a_2.w)) * lens.y) + (d_2 * lens.w), d_2 - (_e94 ? 0.34 : 2.0), d_2);
}

metal::float3 handFrame(
    metal::float3 v_4,
    metal::float2 twist,
    metal::float2 bend
) {
    float y = (v_4.y * bend.x) - (v_4.z * bend.y);
    float z = (v_4.y * bend.y) + (v_4.z * bend.x);
    return metal::float3((v_4.x * twist.x) + (z * twist.y), y, (z * twist.x) - (v_4.x * twist.y));
}

uint naga_f2u32(float value) {
    return static_cast<uint>(metal::clamp(value, 0.0, 4294967000.0));
}

Lit droppedBag(
    Vertex v_5,
    uint id_1,
    constant Lens& camera,
    constant Skeletons& rig
) {
    metal::float3 d = {};
    type_14 spots = type_14 {{metal::float4(1.9, 0.33, -1.02, 0.18), metal::float4(-0.29, 0.4, -2.26, 0.13), metal::float4(-0.97, 0.55, -2.95, 1.32), metal::float4(2.32, 0.54, -1.82, 0.32), metal::float4(0.39, -0.44, -0.44, 0.24), metal::float4(-0.43, -0.39, -2.83, 0.31), metal::float4(-1.11, -0.48, -1.83, 0.16), metal::float4(1.07, -0.43, 0.11, 1.23)}};
    metal::float4 site = spots.inner[metal::min(unsigned(id_1), 7u)];
    metal::float4 _e48 = rig.lineup;
    metal::float2 centre = (metal::sign(site.xy) * _e48.yz) + site.xy;
    float cs = metal::cos(spots.inner[metal::min(unsigned(id_1), 7u)].z);
    float sn = metal::sin(spots.inner[metal::min(unsigned(id_1), 7u)].z);
    float c = metal::cos(spots.inner[metal::min(unsigned(id_1), 7u)].w);
    float s = metal::sin(spots.inner[metal::min(unsigned(id_1), 7u)].w);
    metal::float3 across = metal::float3(-(sn), 0.0, cs);
    metal::float3 back = metal::float3(cs, 0.0, sn);
    metal::float3x3 basis = metal::float3x3((back * c) - metal::float3(0.0, s, 0.0), (back * s) + metal::float3(0.0, c, 0.0), across);
    metal::float3 q_6 = v_5.position.xyz;
    d = q_6 - metal::float3(-0.33, 1.284, 0.0);
    float _e86 = d.x;
    float loose = metal::max(0.0, _e86 - 0.14);
    float _e92 = d.x;
    d.x = _e92 - (0.855 * loose);
    float _e97 = d.y;
    d.y = _e97 - (0.75 * loose);
    float _e102 = d.z;
    float _e104 = d.z;
    d.z = _e102 + ((metal::sign(_e104) * 0.11) * loose);
    float _e111 = d.y;
    d.y = _e111 * 0.933;
    float h = (0.14 * s) + 0.006;
    float _e125 = rig.lineup.w;
    metal::float3 _e126 = d;
    metal::float3 p_9 = metal::float3(centre.x, 0.0, centre.y) + (_e125 * ((basis * _e126) + metal::float3(0.0, h, 0.0)));
    metal::float4 _e134 = project(p_9, camera);
    return Lit {_e134, basis * v_5.normal.xyz, p_9, q_6, metal::uint2(id_1, naga_f2u32(v_5.normal.w)), v_5.weights.zw, metal::float2(0.0)};
}

Lit streetBike(
    Vertex v_6,
    constant Lens& camera,
    constant Skeletons& rig
) {
    metal::float3 d_1 = {};
    metal::float3 n = {};
    metal::float3 q_7 = v_6.position.xyz;
    metal::float4 t = rig.rolling;
    d_1 = q_7;
    n = v_6.normal.xyz;
    if (v_6.position.w > 0.0) {
        metal::float2 hub = metal::float2((v_6.position.w > 1.0) ? 0.47 : -0.47, 0.297);
        metal::float2x2 r = metal::float2x2(t.zw, metal::float2(-(t.w), t.z));
        d_1 = metal::float3(hub + (r * (q_7.xy - hub)), q_7.z);
        metal::float3 _e35 = n;
        float _e39 = n.z;
        n = metal::float3(r * _e35.xy, _e39);
    }
    metal::float2x2 lean = metal::float2x2(t.xy, metal::float2(-(t.y), t.x));
    metal::float4 _e49 = rig.bike;
    float _e52 = d_1.x;
    metal::float3 _e53 = d_1;
    metal::float3 p_10 = _e49.xyz + metal::float3(_e52, lean * _e53.yz);
    metal::float4 _e58 = project(p_10, camera);
    float _e60 = n.x;
    metal::float3 _e61 = n;
    return Lit {_e58, metal::float3(_e60, lean * _e61.yz), p_10, q_7, metal::uint2(0u, naga_f2u32(v_6.normal.w)), metal::float2(0.0), metal::float2(0.0)};
}

uint naga_mod(uint lhs, uint rhs) {
    return lhs % metal::select(rhs, 1u, rhs == 0u);
}

uint naga_div(uint lhs, uint rhs) {
    return lhs / metal::select(rhs, 1u, rhs == 0u);
}

Lit pose(
    Vertex v_7,
    constant Lens& camera,
    constant Skeletons& rig
) {
    uint mat = {};
    bool local_46 = {};
    bool local_47 = {};
    bool local_48 = {};
    bool local_49 = {};
    bool local_50 = {};
    bool local_51 = {};
    bool local_52 = {};
    bool local_53 = {};
    bool local_54 = {};
    metal::float3 loc = {};
    bool local_55 = {};
    bool local_56 = {};
    bool local_57 = {};
    bool local_58 = {};
    bool local_59 = {};
    metal::float3 sculpt = {};
    metal::float3 normal = {};
    metal::float2 pleat = metal::float2(0.0);
    bool local_60 = {};
    bool local_61 = {};
    bool local_62 = {};
    bool local_63 = {};
    bool local_64 = {};
    bool local_65 = {};
    bool local_66 = {};
    bool local_67 = {};
    bool local_68 = {};
    bool local_69 = {};
    bool local_70 = {};
    bool local_71 = {};
    bool local_72 = {};
    bool local_73 = {};
    bool local_74 = {};
    bool local_75 = {};
    bool local_76 = {};
    bool local_77 = {};
    bool local_78 = {};
    float bend_1 = {};
    bool local_79 = {};
    bool local_80 = {};
    metal::float3 p_1 = {};
    metal::float3 n_1 = {};
    bool local_81 = {};
    bool local_82 = {};
    bool local_83 = {};
    bool local_84 = {};
    bool local_85 = {};
    bool local_86 = {};
    bool local_87 = {};
    bool local_88 = {};
    bool local_89 = {};
    bool local_90 = {};
    bool local_91 = {};
    bool local_92 = {};
    float _e5 = camera.light.z;
    float _e12 = camera.light.w;
    uint id_7 = (_e12 == -2.0) ? 1u : naga_mod(v_7.id, naga_f2u32(_e5));
    mat = naga_f2u32(v_7.normal.w);
    float _e23 = camera.light.w;
    bool walk = _e23 < -2.5;
    uint _e26 = mat;
    if (_e26 >= 40u) {
        Lit _e29 = streetBike(v_7, camera, rig);
        return _e29;
    }
    uint _e30 = mat;
    if (_e30 >= 32u) {
        local_46 = !(walk);
    } else {
        local_46 = false;
    }
    bool _e37 = local_46;
    if (_e37) {
        Lit _e38 = droppedBag(v_7, id_7, camera, rig);
        return _e38;
    }
    uint _e39 = mat;
    if (!((_e39 == 18u))) {
        uint _e45 = mat;
        if (_e45 >= 21u) {
            uint _e50 = mat;
            local_48 = _e50 < 32u;
        } else {
            local_48 = false;
        }
        bool _e54 = local_48;
        local_47 = _e54;
    } else {
        local_47 = true;
    }
    bool _e56 = local_47;
    if (!(_e56)) {
        uint _e60 = mat;
        local_49 = _e60 == 7u;
    } else {
        local_49 = true;
    }
    bool _e64 = local_49;
    if (_e64) {
        uint _e65 = mat;
        uint _e70 = mat;
        uint _e75 = mat;
        uint owner = (_e75 >= 27u) ? (metal::max(_e70, 21u) - 21u) : (metal::max(_e65, 20u) - 20u);
        uint _e82 = mat;
        uint _e86 = mat;
        bool _e89 = blonde(id_7, rig);
        bool keep = _e89 ? (_e86 >= 29u) : ((_e82 == 26u) ? (id_7 == 4u) : (owner == id_7));
        uint _e93 = mat;
        if (!(((_e93 == 7u) ? (id_7 != 2u) : keep))) {
            return Lit {metal::float4(0.0, 0.0, 2.0, 1.0), metal::float3(0.0, 1.0, 0.0), metal::float3(0.0), metal::float3(0.0), metal::uint2(id_7, 8u), metal::float2(0.0), metal::float2(0.0)};
        }
        uint _e120 = mat;
        if (!((_e120 == 7u))) {
            uint _e126 = mat;
            local_50 = _e126 == 22u;
        } else {
            local_50 = true;
        }
        bool _e130 = local_50;
        if (!(_e130)) {
            uint _e134 = mat;
            local_51 = _e134 == 21u;
        } else {
            local_51 = true;
        }
        bool _e138 = local_51;
        mat = _e138 ? 7u : 18u;
        if (v_7.normal.w == 26.0) {
            mat = 5u;
        }
        if (v_7.normal.w == 31.0) {
            mat = 31u;
        }
    }
    uint base_1 = id_7 * 15u;
    metal::float4x4 a_3 = rig.joint.inner[metal::min(unsigned(base_1 + naga_f2u32(v_7.position.w)), 119u)];
    metal::float4x4 b = rig.joint.inner[metal::min(unsigned(base_1 + naga_f2u32(v_7.weights.x)), 119u)];
    uint _e168 = mat;
    if (_e168 == 1u) {
        local_52 = v_7.weights.z == 0.0;
    } else {
        local_52 = false;
    }
    bool _e178 = local_52;
    if (_e178) {
        local_53 = v_7.position.w == 1.0;
    } else {
        local_53 = false;
    }
    bool _e186 = local_53;
    if (_e186) {
        local_54 = v_7.weights.x == 2.0;
    } else {
        local_54 = false;
    }
    bool torso = local_54;
    float blend = torso ? metal::mix(0.96, 1.0, v_7.weights.y) : v_7.weights.y;
    metal::float4x4 m = (a_3 * (1.0 - blend)) + (b * blend);
    loc = v_7.position.xyz;
    bool _e211 = blonde(id_7, rig);
    if (_e211) {
        uint _e214 = mat;
        local_55 = _e214 == 7u;
    } else {
        local_55 = false;
    }
    bool _e218 = local_55;
    if (_e218) {
        float _e220 = loc.x;
        float _e225 = loc.y;
        float brow = metal::smoothstep(0.05, 0.121, _e220) * (1.0 - metal::smoothstep(2.415, 2.47, _e225));
        float _e233 = loc.x;
        loc.x = _e233 + (0.005 * brow);
        float _e238 = loc.y;
        loc.y = _e238 - (0.005 * brow);
    }
    metal::float4 play = rig.joint.inner[metal::min(unsigned(base_1 + 14u), 119u)][0];
    uint _e249 = mat;
    if (_e249 == 18u) {
        local_56 = v_7.normal.w < 29.0;
    } else {
        local_56 = false;
    }
    bool _e259 = local_56;
    if (_e259) {
        float _e261 = loc.x;
        float tail = metal::smoothstep(0.122, 0.386, -(_e261));
        float _e272 = loc.x;
        float tip = (v_7.weights.z * v_7.weights.z) * (1.0 - metal::smoothstep(-0.135, 0.048, _e272));
        float flow = tip + (tail * 0.66);
        float _e283 = loc.z;
        float _e289 = camera.frame.x;
        float _e294 = loc.x;
        float wave = metal::sin(((_e283 * 23.0) + (_e289 * 12.0)) + (_e294 * 8.0));
        float _e300 = loc.x;
        loc.x = _e300 + (flow * ((0.011 * wave) - (0.026 * play.x)));
        float _e310 = loc.y;
        loc.y = _e310 + ((flow * ((0.011 * wave) + (0.022 * play.x))) + ((tail * play.x) * 0.034));
        float _e325 = loc.z;
        loc.z = _e325 + (tail * ((0.023 * wave) + (0.012 * play.x)));
    }
    if (!((id_7 == 2u))) {
        local_57 = id_7 == 5u;
    } else {
        local_57 = true;
    }
    bool _e342 = local_57;
    if (_e342) {
        local_58 = v_7.position.w >= 10.0;
    } else {
        local_58 = false;
    }
    bool _e350 = local_58;
    if (_e350) {
        float _e354 = loc.y;
        local_59 = _e354 < 1.09;
    } else {
        local_59 = false;
    }
    bool _e358 = local_59;
    if (_e358) {
        float _e360 = loc.x;
        loc.x = _e360 * 1.23;
        float _e364 = loc.z;
        float _e366 = loc.z;
        float _e368 = loc.z;
        loc.z = _e364 + (0.26 * (_e366 - (metal::sign(_e368) * 0.317)));
    }
    metal::float3 _e376 = loc;
    sculpt = _e376;
    normal = v_7.normal.xyz;
    metal::float4 motion = rig.joint.inner[metal::min(unsigned(base_1 + 14u), 119u)][3];
    float _e395 = rig.joint.inner[metal::min(unsigned(base_1 + 14u), 119u)][2].w;
    float _e399 = camera.frame.x;
    float flutter = walk ? ((_e399 * 7.1) + (static_cast<float>(id_7) * 2.1)) : _e395;
    float trail = walk ? (0.55 * motion.y) : motion.x;
    float lift = walk ? (0.42 * motion.z) : motion.y;
    float activity = walk ? 0.43 : motion.z;
    float _e428 = rig.idleWind.inner[metal::min(unsigned(naga_div(id_7, 4u)), 1u)][metal::min(unsigned(naga_mod(id_7, 4u)), 3u)];
    float wind = walk ? 0.0 : _e428;
    float cotton = metal::min(1.0, activity + (0.57 * wind));
    metal::float4 articulation = rig.joint.inner[metal::min(unsigned(base_1 + 14u), 119u)][1];
    float _e449 = loc.z;
    float clavicle = (_e449 > 0.0) ? articulation.y : articulation.x;
    float slackY = metal::mix(0.064, 0.009, clavicle);
    float slackZ = 0.002 + (0.018 * clavicle);
    float _e472 = loc.z;
    float _e478 = rig.sleeves.inner[metal::min(unsigned(naga_div(id_7, 2u)), 3u)][metal::min(unsigned((2u * naga_mod(id_7, 2u)) + ((_e472 > 0.0) ? 1u : 0u)), 3u)];
    float slide = walk ? 0.0 : _e478;
    type_17 lengths = type_17 {{0.312, 0.26, 0.319, 0.27, 0.238, 0.325, 0.256, 0.291}};
    float travel = (0.605 * slide) * lengths.inner[metal::min(unsigned(id_7), 7u)];
    metal::float4 drift = rig.fabric.inner[metal::min(unsigned(id_7 * 2u), 15u)];
    metal::float4 lag = rig.fabric.inner[metal::min(unsigned((id_7 * 2u) + 1u), 15u)];
    uint _e508 = mat;
    if (_e508 == 0u) {
        if (!((v_7.position.w == 10.0))) {
            local_61 = v_7.position.w == 12.0;
        } else {
            local_61 = true;
        }
        bool _e525 = local_61;
        local_60 = _e525;
    } else {
        local_60 = false;
    }
    bool _e527 = local_60;
    if (_e527) {
        float _e529 = sculpt.y;
        float _e533 = loc.y;
        sculpt.y = _e529 + ((0.158 * slide) * metal::smoothstep(1.65, 1.761, _e533));
        float hem = ((1.948 - lengths.inner[metal::min(unsigned(id_7), 7u)]) + travel) - (0.02 * slide);
        float _e552 = sculpt.y;
        pleat.x = metal::smoothstep(hem - 0.114, hem + 0.012, _e552);
    }
    uint _e554 = mat;
    if (_e554 == 0u) {
        if (!((v_7.position.w == 4.0))) {
            local_63 = v_7.position.w == 7.0;
        } else {
            local_63 = true;
        }
        bool _e571 = local_63;
        local_62 = _e571;
    } else {
        local_62 = false;
    }
    bool _e573 = local_62;
    if (_e573) {
        type_17 build = type_17 {{0.066, 0.04, 0.12, 0.081, 0.013, 0.126, 0.094, 0.051}};
        float _e584 = loc.y;
        float calf = 1.0 - metal::smoothstep(0.028, 0.199, metal::abs(_e584 - 0.495));
        float _e600 = loc.y;
        float _e606 = loc.y;
        float size_1 = (((0.098 + build.inner[metal::min(unsigned(id_7), 7u)]) + (0.04 * calf)) * metal::smoothstep(0.26, 0.44, _e600)) * (1.0 - metal::smoothstep(0.837, 0.932, _e606));
        float _e614 = sculpt.x;
        float _e616 = loc.x;
        sculpt.x = _e614 + ((size_1 * _e616) - (0.007 * calf));
        float _e623 = sculpt.z;
        float _e625 = loc.z;
        float _e627 = loc.z;
        sculpt.z = _e623 + (size_1 * (_e625 - (0.147 * metal::sign(_e627))));
    }
    uint _e634 = mat;
    if (_e634 == 0u) {
        float _e642 = camera.light.w;
        local_64 = _e642 >= -2.5;
    } else {
        local_64 = false;
    }
    bool _e646 = local_64;
    if (_e646) {
        local_65 = v_7.position.w >= 10.0;
    } else {
        local_65 = false;
    }
    bool _e654 = local_65;
    if (_e654) {
        float _e656 = loc.y;
        float hand = 1.0 - metal::smoothstep(1.065, 1.237, _e656);
        float _e663 = sculpt.x;
        sculpt.x = _e663 * (1.0 + (0.125 * hand));
        float _e670 = sculpt.z;
        float _e674 = loc.z;
        float _e676 = loc.z;
        sculpt.z = _e670 + ((0.109 * hand) * (_e674 - (0.317 * metal::sign(_e676))));
        float _e684 = sculpt.y;
        float _e688 = loc.y;
        sculpt.y = _e684 + ((0.09 * hand) * (_e688 - 1.08));
    }
    float _e696 = camera.light.w;
    if (_e696 == -2.0) {
        uint _e699 = mat;
        if (_e699 == 0u) {
            local_66 = v_7.position.w == 13.0;
        } else {
            local_66 = false;
        }
        bool _e709 = local_66;
        if (_e709) {
            local_67 = v_7.weights.w < -1.0;
        } else {
            local_67 = false;
        }
        bool _e717 = local_67;
        if (_e717) {
            float _e719 = loc.y;
            float tip_1 = 1.0 - metal::smoothstep(0.879, 1.014, _e719);
            float _e726 = loc.x;
            float _e731 = loc.y;
            float thumb = metal::smoothstep(0.059, 0.073, _e726) * metal::smoothstep(0.94, 0.995, _e731);
            float _e737 = sculpt.x;
            float _e739 = loc.x;
            sculpt.x = _e737 + ((tip_1 * ((0.61 * _e739) - 0.006)) + (0.026 * thumb));
            float _e750 = sculpt.z;
            sculpt.z = _e750 + (0.023 * thumb);
            float _e755 = sculpt.y;
            float _e757 = loc.x;
            sculpt.y = _e755 + ((tip_1 * (0.013 - (0.13 * _e757))) + (0.014 * thumb));
        }
        uint _e767 = mat;
        if (_e767 == 0u) {
            local_68 = v_7.position.w == 13.0;
        } else {
            local_68 = false;
        }
        bool _e777 = local_68;
        if (_e777) {
            metal::float3 pivot = metal::float3(0.0, 1.095, 0.317);
            metal::float3 _e782 = sculpt;
            float _e785 = loc.y;
            sculpt = pivot + ((_e782 - pivot) * metal::mix(0.88, 1.0, metal::smoothstep(1.07, 1.18, _e785)));
        }
        if (!((v_7.position.w == 9.0))) {
            local_69 = v_7.position.w == 6.0;
        } else {
            local_69 = true;
        }
        bool _e806 = local_69;
        if (_e806) {
            float _e808 = loc.z;
            metal::float3 ankle = metal::float3(0.0, 0.13, 0.147 * metal::sign(_e808));
            metal::float3 _e815 = sculpt;
            sculpt = ankle + ((_e815 - ankle) * ((v_7.position.w == 9.0) ? 1.165 : 1.06));
        }
    }
    float _e829 = camera.light.w;
    if (_e829 < -2.5) {
        local_70 = id_7 == 0u;
    } else {
        local_70 = false;
    }
    bool _e837 = local_70;
    if (_e837) {
        uint _e840 = mat;
        local_71 = _e840 == 0u;
    } else {
        local_71 = false;
    }
    bool _e844 = local_71;
    if (_e844) {
        if (!((v_7.position.w == 10.0))) {
            local_73 = v_7.position.w == 11.0;
        } else {
            local_73 = true;
        }
        bool _e859 = local_73;
        local_72 = _e859;
    } else {
        local_72 = false;
    }
    bool _e861 = local_72;
    if (_e861) {
        float _e865 = loc.y;
        local_74 = _e865 < 1.408;
    } else {
        local_74 = false;
    }
    bool carrying = local_74;
    if (carrying) {
        metal::float4 wrist = rig.joint.inner[metal::min(unsigned(base_1 + 14u), 119u)][2];
        metal::float2 neutral = metal::float2(1.0, 0.0);
        float _e882 = loc.y;
        metal::float2 twist_1 = metal::normalize(metal::mix(neutral, wrist.xy, 1.0 - metal::smoothstep(1.104, 1.408, _e882)));
        float _e892 = loc.y;
        metal::float2 bend_2 = metal::normalize(metal::mix(neutral, wrist.zw, 1.0 - metal::smoothstep(1.046, 1.137, _e892)));
        metal::float3 pivot_1 = metal::float3(0.0, 1.092, -0.317);
        if (v_7.weights.w < -1.0) {
            float _e909 = loc.y;
            float tip_2 = 1.0 - metal::smoothstep(0.887, 0.984, _e909);
            float _e916 = sculpt.x;
            sculpt.x = _e916 * (1.0 + (tip_2 * (0.19 + (0.24 * motion.x))));
            float _e927 = sculpt.z;
            sculpt.z = _e927 + (tip_2 * (0.028 - (motion.x * 0.047)));
            float _e936 = sculpt.y;
            sculpt.y = _e936 - ((tip_2 * motion.x) * 0.007);
        }
        metal::float3 _e942 = sculpt;
        metal::float3 _e944 = handFrame(_e942 - pivot_1, twist_1, bend_2);
        sculpt = pivot_1 + _e944;
        metal::float3 _e946 = normal;
        metal::float3 _e947 = handFrame(_e946, twist_1, bend_2);
        normal = _e947;
    }
    uint _e948 = mat;
    if (_e948 >= 32u) {
        float sway = motion.y;
        float _e953 = loc.y;
        float _e960 = loc.x;
        float slack = (1.0 - metal::smoothstep(1.31, 2.02, _e953)) * (1.0 - metal::smoothstep(-0.3, -0.061, _e960));
        float width_1 = (id_7 == 4u) ? -0.035 : ((id_7 == 3u) ? 0.05 : 0.0);
        float _e977 = sculpt.x;
        sculpt.x = _e977 - (slack * (0.014 + (0.013 * motion.z)));
        float _e986 = sculpt.y;
        sculpt.y = _e986 + (slack * ((0.028 * motion.z) - width_1));
        float _e994 = sculpt.z;
        float _e998 = loc.z;
        sculpt.z = _e994 + (slack * ((0.042 * sway) + (_e998 * width_1)));
        uint _e1003 = mat;
        if (_e1003 == 38u) {
            float loose_1 = v_7.weights.w;
            float _e1009 = sculpt.z;
            sculpt.z = _e1009 + ((loose_1 * 0.039) * sway);
            float _e1015 = sculpt.x;
            sculpt.x = _e1015 - ((loose_1 * 0.012) * (1.0 + motion.z));
        }
    }
    if (v_7.position.w == 3.0) {
        float _e1028 = loc.y;
        float jaw = (v_7.normal.w == 30.0) ? 0.0 : (1.0 - metal::smoothstep(2.184, 2.283, _e1028));
        if (!((id_7 == 2u))) {
            local_75 = id_7 == 5u;
        } else {
            local_75 = true;
        }
        bool heavy = local_75;
        if (!((id_7 == 3u))) {
            local_76 = id_7 == 4u;
        } else {
            local_76 = true;
        }
        bool _e1057 = local_76;
        float broad = heavy ? 0.068 : (_e1057 ? -0.047 : 0.048);
        float _e1064 = sculpt.z;
        sculpt.z = _e1064 * (1.0 + (((id_7 == 0u) ? 0.0 : broad) * (0.38 + jaw)));
        float _e1076 = sculpt.y;
        sculpt.y = _e1076 - (jaw * (heavy ? 0.013 : ((id_7 == 3u) ? 0.008 : 0.0)));
        float _e1087 = sculpt.x;
        if (!((id_7 == 1u))) {
            local_77 = id_7 == 4u;
        } else {
            local_77 = true;
        }
        bool _e1096 = local_77;
        sculpt.x = _e1087 + (jaw * (heavy ? 0.009 : (_e1096 ? -0.009 : 0.0)));
        bool _e1104 = blonde(id_7, rig);
        if (_e1104) {
            local_78 = v_7.normal.w != 30.0;
        } else {
            local_78 = false;
        }
        bool _e1112 = local_78;
        if (_e1112) {
            float _e1114 = loc.y;
            float cheek = 1.0 - metal::smoothstep(2.205, 2.304, _e1114);
            float _e1121 = loc.y;
            float chin = 1.0 - metal::smoothstep(2.158, 2.247, _e1121);
            float _e1128 = sculpt.z;
            sculpt.z = _e1128 * ((1.044 + (0.075 * cheek)) + (0.068 * chin));
            float _e1138 = sculpt.y;
            float _e1142 = loc.z;
            float _e1150 = loc.y;
            sculpt.y = _e1138 + ((0.013 * chin) - ((0.012 * metal::smoothstep(0.004, 0.066, metal::abs(_e1142))) * (1.0 - metal::smoothstep(2.18, 2.247, _e1150))));
            float _e1160 = sculpt.x;
            sculpt.x = _e1160 - (0.007 * chin);
        }
        if (v_7.normal.w == 30.0) {
            metal::float3 tie = metal::float3(-0.198, 2.465, 0.0);
            metal::float3 _e1172 = sculpt;
            metal::float3 delta = _e1172 - tie;
            float radial = metal::length(delta.xy);
            float t_1 = metal::min(0.78, 0.18 + (0.92 * radial));
            float release = metal::smoothstep(0.065, 0.52, radial);
            float wave_1 = metal::sin((0.88 * flutter) - (4.35 * t_1));
            float gust = play.z;
            bend_1 = release * (((0.858 * gust) + (0.081 * lift)) + ((0.048 + (0.12 * activity)) * wave_1));
            float _e1208 = camera.light.w;
            if (_e1208 == -2.0) {
                float _e1226 = camera.frame.x;
                bend_1 = ((1.16 + (1.66 * metal::smoothstep(0.062, 0.313, radial))) + (1.45 * radial)) + ((0.045 * release) * metal::sin((1.67 * _e1226) - (4.0 * radial)));
            }
            float _e1235 = bend_1;
            float c_1 = metal::cos(_e1235);
            float _e1237 = bend_1;
            float s_1 = metal::sin(_e1237);
            float _e1244 = camera.light.w;
            float sway_1 = ((_e1244 == -2.0) ? (-0.081 * radial) : 0.0) + (release * (((0.042 * metal::sin((0.46 * flutter) - (3.0 * t_1))) + (0.088 * trail)) - (0.076 * play.w)));
            sculpt = tie + metal::float3((c_1 * delta.x) + (s_1 * delta.y), (c_1 * delta.y) - (s_1 * delta.x), delta.z + sway_1);
            float _e1283 = camera.light.w;
            if (_e1283 == -2.0) {
                metal::float3 _e1286 = sculpt;
                sculpt = tie + ((_e1286 - tie) * metal::float3(0.816, 0.692, 0.601));
            }
            float _e1295 = normal.x;
            float _e1298 = normal.y;
            float _e1302 = normal.y;
            float _e1305 = normal.x;
            float _e1309 = normal.z;
            normal = metal::float3((c_1 * _e1295) + (s_1 * _e1298), (c_1 * _e1302) - (s_1 * _e1305), _e1309);
        }
        type_17 heads = type_17 {{1.182, 1.222, 1.127, 1.224, 1.154, 1.115, 1.162, 1.19}};
        float _e1324 = camera.light.w;
        float growth = heads.inner[metal::min(unsigned(id_7), 7u)] * (walk ? 1.027 : ((_e1324 == -2.0) ? 0.929 : 1.0));
        float _e1334 = sculpt.x;
        float _e1337 = sculpt.y;
        float _e1344 = sculpt.z;
        sculpt = metal::float3(_e1334 * growth, 2.244 + ((_e1337 - 2.244) * growth), _e1344 * growth);
        if (!(walk)) {
            metal::float3 chin_1 = metal::float3(0.0, 2.142, 0.0);
            float gain = 1.058 * metal::mix(1.08, 1.04, metal::smoothstep(1.115, 1.224, growth));
            metal::float3 _e1360 = sculpt;
            sculpt = chin_1 + ((_e1360 - chin_1) * gain);
        }
    }
    uint _e1364 = mat;
    if (_e1364 == 1u) {
        local_79 = v_7.weights.z == 0.0;
    } else {
        local_79 = false;
    }
    bool _e1374 = local_79;
    if (_e1374) {
        float _e1376 = loc.y;
        float low = 1.0 - metal::smoothstep(1.295, 1.664, _e1376);
        type_17 hems = type_17 {{-0.043, 0.031, 0.006, 0.094, 0.126, -0.025, 0.079, 0.014}};
        float tucked = hems.inner[metal::min(unsigned(id_7), 7u)];
        type_17 ease = type_17 {{0.137, 0.042, 0.103, 0.116, -0.008, 0.115, 0.052, 0.103}};
        float _e1402 = loc.y;
        float cloth = 1.0 - metal::smoothstep(1.59, 1.8, _e1402);
        float _e1409 = sculpt.z;
        sculpt.z = _e1409 * (1.0 + (cloth * ease.inner[metal::min(unsigned(id_7), 7u)]));
        float _e1416 = sculpt.x;
        sculpt.x = _e1416 * (1.0 + (cloth * (ease.inner[metal::min(unsigned(id_7), 7u)] - 0.035)));
        float _e1425 = sculpt.y;
        float _e1427 = loc.z;
        float _e1431 = loc.z;
        sculpt.y = _e1425 + (low * ((0.054 * _e1427) + (0.015 * metal::sin((28.0 * _e1431) + static_cast<float>(id_7)))));
        float _e1443 = sculpt.y;
        sculpt.y = _e1443 + (low * tucked);
        float _e1449 = loc.z;
        float tug = metal::mix(articulation.x, articulation.y, metal::smoothstep(-0.25, 0.25, _e1449));
        float _e1455 = loc.y;
        float fold = 1.0 - metal::smoothstep(1.344, 1.789, _e1455);
        float _e1462 = sculpt.y;
        float _e1465 = loc.z;
        sculpt.y = _e1462 + (((tug * fold) * (0.043 + (0.135 * metal::abs(_e1465)))) * (1.0 - (0.38 * slide)));
        float _e1479 = sculpt.z;
        float _e1481 = loc.z;
        float _e1488 = loc.y;
        sculpt.z = _e1479 + ((_e1481 * (0.09 - (0.039 * tug))) * (1.0 - metal::smoothstep(1.535, 1.795, _e1488)));
        float _e1497 = sculpt.x;
        float _e1499 = loc.x;
        sculpt.x = _e1497 + ((_e1499 * (0.046 - (0.061 * tug))) * fold);
        float _e1508 = loc.y;
        float free = 1.0 - metal::smoothstep(1.291, 1.765, _e1508);
        float _e1515 = loc.x;
        float back_1 = 1.0 - metal::smoothstep(-0.228, 0.134, _e1515);
        float load = (free * (1.0 - (4.6 * metal::max(tucked, 0.0)))) * (walk ? (1.0 - (0.46 * back_1)) : 1.0);
        float z_1 = loc.z;
        float _e1538 = loc.y;
        float ridge = metal::sin(((flutter + (_e1538 * 10.0)) + (z_1 * 13.0)) + (2.0 * trail));
        float _e1552 = loc.y;
        float _e1560 = loc.x;
        float curl = metal::sin((((1.73 * flutter) + (_e1552 * 12.0)) - (z_1 * 16.0)) + (_e1560 * 9.0));
        float sail = cotton * ((0.69 * ridge) + (0.31 * curl));
        float plume = ((walk ? play.x : play.z) * back_1) * load;
        float swell = load * (((0.055 * cotton) + (0.1 * sail)) + ((0.095 * z_1) * trail));
        float _e1587 = sculpt.x;
        float _e1589 = loc.x;
        sculpt.x = _e1587 + ((_e1589 * swell) - (plume * ((0.084 + (0.033 * ridge)) + (0.027 * lift))));
        float _e1602 = sculpt.z;
        sculpt.z = _e1602 + ((z_1 * swell) + (load * (((0.034 * trail) + (0.016 * sail)) - (0.022 * play.w))));
        float _e1617 = sculpt.y;
        sculpt.y = _e1617 + ((load * (((0.047 * lift) + ((0.109 * trail) * z_1)) + (0.029 * sail))) + (plume * (0.048 + (0.021 * curl))));
        float _e1638 = loc.y;
        float _e1643 = loc.x;
        float sway_2 = metal::sin(((0.41 * flutter) + (3.4 * _e1638)) + (4.0 * _e1643));
        metal::float3 gustDir = metal::float3(0.96, 0.0, 0.32);
        metal::float2 airLocal = metal::float2(metal::dot(gustDir, metal::normalize(b[0].xyz)), metal::dot(gustDir, metal::normalize(b[2].xyz)));
        metal::float3 _e1661 = loc;
        float exposed = metal::smoothstep(-0.14, 0.145, metal::dot(_e1661.xz, airLocal));
        float breeze = (wind * load) * exposed;
        float _e1670 = sculpt.x;
        sculpt.x = _e1670 + ((breeze * ((0.089 + (0.033 * sway_2)) + (0.026 * ridge))) * airLocal.x);
        float _e1683 = sculpt.z;
        sculpt.z = _e1683 + (breeze * (((0.058 + (0.018 * sway_2)) * airLocal.y) + (0.022 * ridge)));
        float _e1696 = sculpt.y;
        sculpt.y = _e1696 + (breeze * (((0.033 + (0.026 * sway_2)) + ((0.037 * z_1) * ridge)) + (0.015 * curl)));
        float _e1713 = sculpt.x;
        metal::float2 swing = drift.xz + (drift.w * metal::float2(z_1, -(_e1713)));
        float loose_2 = load * free;
        float _e1720 = sculpt.x;
        float _e1725 = loc.x;
        sculpt.x = _e1720 + ((loose_2 * swing.x) * (((swing.x * _e1725) > 0.0) ? 1.0 : 0.29));
        float _e1735 = sculpt.z;
        sculpt.z = _e1735 + ((loose_2 * swing.y) * (((swing.y * z_1) > 0.0) ? 1.0 : 0.29));
        float _e1748 = sculpt.y;
        metal::float3 _e1750 = loc;
        sculpt.y = _e1748 + (loose_2 * (drift.y + (0.34 * metal::dot(swing, _e1750.xz))));
        float air = walk ? 0.0 : play.z;
        float _e1762 = loc.x;
        float panel = ((air * (1.0 - metal::smoothstep(-0.22, -0.036, _e1762))) * free) * (1.0 - (3.45 * metal::max(tucked, 0.0)));
        float _e1778 = sculpt.x;
        float _e1782 = loc.y;
        sculpt.x = _e1778 - (panel * (0.146 + (0.025 * metal::sin((((1.7 * flutter) + (_e1782 * 7.0)) + (z_1 * 9.0)) + (trail * 0.4)))));
        float slope = metal::clamp(-(metal::dot(a_3[1].xyz, b[0].xyz)) / metal::max(0.00001, metal::dot(a_3[1].xyz, a_3[1].xyz)), 0.0, 1.0);
        float _e1825 = sculpt.x;
        float edge_1 = (air * (0.075 + (0.925 * metal::smoothstep(0.05, 0.55, slope)))) * metal::smoothstep(0.245, 0.531, -(_e1825));
        float _e1834 = sculpt.x;
        float wave_2 = metal::sin((((1.72 * flutter) + (9.0 * _e1834)) + (z_1 * 9.5)) + (trail * 0.4));
        float _e1850 = sculpt.x;
        float flag = (0.7 * wave_2) + (0.3 * metal::sin(((2.72 * flutter) + (_e1850 * 13.0)) - (z_1 * 10.0)));
        float _e1862 = sculpt.y;
        sculpt.y = _e1862 + (edge_1 * ((0.036 + (0.051 * flag)) + (0.016 * lift)));
        if (torso) {
            float _e1873 = sculpt.y;
            float _e1877 = sculpt.x;
            float _e1882 = loc.y;
            sculpt.y = _e1873 + (((0.74 * slope) * metal::min(0.0, _e1877)) * (1.0 - metal::smoothstep(1.3, 1.88, _e1882)));
            float _e1891 = sculpt.z;
            float _e1893 = loc.y;
            sculpt.z = _e1891 * (1.0 - (0.135 * (1.0 - metal::smoothstep(1.33, 1.68, _e1893))));
            type_17 room = type_17 {{1.0, 1.0, 1.0, 0.6, 0.28, 1.0, 0.77, 1.0}};
            metal::float4 _e1919 = rig.joint.inner[metal::min(unsigned(base_1 + 4u), 119u)][1];
            metal::float3 left = _e1919.xyz;
            metal::float4 _e1927 = rig.joint.inner[metal::min(unsigned(base_1 + 7u), 119u)][1];
            metal::float3 right = _e1927.xyz;
            metal::float3 axis = -(a_3[0].xyz) / metal::float3(metal::max(0.00001, metal::dot(a_3[1].xyz, a_3[1].xyz)));
            metal::float2 knee = metal::smoothstep(metal::float2(0.09), metal::float2(0.99), metal::float2(metal::dot(left, axis), metal::dot(right, axis)));
            float raise = metal::mix(knee.x, knee.y, metal::smoothstep(-0.097, 0.111, z_1));
            float _e1956 = loc.y;
            float easeUp = (1.0 - metal::smoothstep(1.27, 2.02, _e1956)) * room.inner[metal::min(unsigned(id_7), 7u)];
            float _e1965 = sculpt.y;
            float _e1969 = sculpt.x;
            float _e1976 = loc.x;
            sculpt.y = _e1965 + (easeUp * (((0.7 * slope) * metal::max(0.0, _e1969)) + ((0.089 * raise) * metal::smoothstep(-0.16, 0.12, _e1976))));
        }
        metal::float3 _e1984 = normal;
        metal::float3 _e2004 = normal;
        normal = metal::normalize(((_e1984 + (load * metal::float3(0.13 * sail, (0.23 * sail) - (0.13 * lift), 0.13 * trail))) - metal::float3(0.0, 0.28 * edge_1, 0.0)) + (loose_2 * metal::float3(swing.x, 2.0 * metal::dot(swing, _e2004.xz), swing.y)));
        pleat = load * metal::float2(sail + ((0.65 * edge_1) * flag), (0.64 * trail) + lift);
    }
    uint _e2023 = mat;
    if (_e2023 == 2u) {
        type_17 inseams = type_17 {{0.066, 0.011, 0.107, -0.02, 0.131, 0.017, 0.108, 0.056}};
        float trim_1 = inseams.inner[metal::min(unsigned(id_7), 7u)];
        float _e2037 = loc.y;
        float flare = 1.0 - metal::smoothstep(0.86, 1.22, _e2037);
        float _e2044 = sculpt.x;
        sculpt.x = _e2044 * (1.0 + (flare * (0.041 + (0.049 * metal::sin(static_cast<float>(id_7) * 2.34)))));
        float _e2058 = sculpt.y;
        float _e2060 = loc.x;
        float _e2064 = loc.z;
        sculpt.y = _e2058 + (flare * ((0.113 * _e2060) + (0.013 * metal::sin((19.0 * _e2064) + static_cast<float>(id_7)))));
        float _e2076 = sculpt.y;
        float _e2078 = loc.y;
        sculpt.y = _e2076 + (trim_1 * (1.0 - metal::smoothstep(0.85, 1.17, _e2078)));
        if (!((v_7.position.w == 4.0))) {
            local_80 = v_7.position.w == 7.0;
        } else {
            local_80 = true;
        }
        bool _e2098 = local_80;
        if (_e2098) {
            float side = (v_7.position.w == 7.0) ? 1.0 : -1.0;
            float _e2107 = loc.z;
            float lateral = _e2107 - (side * 0.147);
            float swing_1 = ((0.44 * side) * trail) - ((side > 0.0) ? lag.w : lag.z);
            float _e2121 = loc.y;
            float _e2129 = loc.y;
            float _e2134 = loc.x;
            float ripple = (metal::smoothstep(0.843, 0.931, _e2121) * cotton) * metal::sin(((((1.22 * flutter) + (9.0 * _e2129)) + (12.0 * _e2134)) + (16.0 * lateral)) + side);
            float loose_3 = flare * (1.0 - (0.43 * trim_1));
            float width_2 = (0.073 * cotton) + (0.052 * ripple);
            float _e2155 = sculpt.x;
            float _e2157 = loc.x;
            sculpt.x = _e2155 + (loose_3 * (((_e2157 * width_2) - (0.021 * swing_1)) - (0.01 * play.x)));
            float _e2169 = sculpt.z;
            sculpt.z = _e2169 + (loose_3 * ((lateral * width_2) + ((0.008 * side) * lift)));
            float _e2178 = sculpt.y;
            float _e2185 = loc.x;
            sculpt.y = _e2178 + (loose_3 * ((((0.016 * lift) + (0.011 * ripple)) + ((0.092 * _e2185) * swing_1)) + (0.38 * drift.y)));
            metal::float3 _e2196 = normal;
            normal = metal::normalize(_e2196 + metal::float3(0.0, loose_3 * ((0.183 * ripple) - (0.094 * swing_1)), 0.0));
            pleat = loose_3 * metal::float2(ripple, swing_1);
        }
    }
    metal::float3 _e2210 = sculpt;
    p_1 = (m * metal::float4(_e2210, 1.0)).xyz;
    metal::float3 _e2216 = normal;
    n_1 = metal::normalize((m * metal::float4(_e2216, 0.0)).xyz);
    if (v_7.normal.w == 30.0) {
        float _e2232 = camera.light.w;
        local_81 = _e2232 != -2.0;
    } else {
        local_81 = false;
    }
    bool _e2236 = local_81;
    if (_e2236) {
        metal::float4x4 ribs = rig.joint.inner[metal::min(unsigned(base_1 + 2u), 119u)];
        metal::float3 _e2243 = p_1;
        metal::float3 rel = _e2243 - (ribs * metal::float4(0.0, 1.9, 0.0, 1.0)).xyz;
        float inv = 1.0 / metal::max(0.00001, metal::dot(ribs[0].xyz, ribs[0].xyz));
        metal::float3 _e2261 = loc;
        float drift_1 = metal::smoothstep(0.08, 0.42, metal::length(_e2261.xy - metal::float2(-0.198, 2.465))) * (1.0 - metal::smoothstep(0.19, 0.47, metal::dot(rel, ribs[1].xyz) * inv));
        float gap = 0.41 + (metal::dot(rel, ribs[0].xyz) * inv);
        float back_2 = 0.42 * (gap + metal::sqrt((gap * gap) + 0.01));
        metal::float3 _e2294 = p_1;
        p_1 = _e2294 - (drift_1 * ((ribs[0].xyz * back_2) + (ribs[2].xyz * ((0.52 * metal::dot(rel, ribs[2].xyz)) * inv))));
    }
    uint _e2310 = mat;
    if (_e2310 == 2u) {
        float _e2316 = loc.y;
        local_82 = _e2316 > 1.08;
    } else {
        local_82 = false;
    }
    bool _e2320 = local_82;
    if (_e2320) {
        metal::float4x4 ribs_1 = rig.joint.inner[metal::min(unsigned(base_1 + 2u), 119u)];
        float _e2328 = loc.y;
        float waist = metal::smoothstep(1.08, 1.31, _e2328);
        metal::float3 _e2332 = p_1;
        metal::float3 _e2333 = sculpt;
        p_1 = metal::mix(_e2332, (ribs_1 * metal::float4(_e2333 * metal::float3(0.9, 1.0, 0.9), 1.0)).xyz, waist);
        metal::float3 _e2344 = n_1;
        metal::float3 _e2345 = normal;
        n_1 = metal::normalize(metal::mix(_e2344, (ribs_1 * metal::float4(_e2345, 0.0)).xyz, waist));
    } else {
        uint _e2352 = mat;
        if (_e2352 == 34u) {
            metal::float3 _e2355 = p_1;
            float _e2359 = loc.y;
            p_1 = _e2355 + (b[1].xyz * ((0.052 * metal::smoothstep(1.86, 2.06, _e2359)) * clavicle));
        } else {
            uint _e2368 = mat;
            if (_e2368 == 1u) {
                local_83 = v_7.weights.z == 0.0;
            } else {
                local_83 = false;
            }
            bool _e2378 = local_83;
            if (_e2378) {
                float _e2382 = loc.y;
                local_84 = _e2382 > 1.51;
            } else {
                local_84 = false;
            }
            bool _e2386 = local_84;
            if (_e2386) {
                float _e2388 = loc.z;
                float _e2394 = loc.x;
                float side_1 = metal::smoothstep(0.098, 0.206, metal::abs(_e2388)) * (1.0 - (0.69 * metal::smoothstep(0.071, 0.15, metal::abs(_e2394))));
                float _e2405 = loc.y;
                float gather = metal::smoothstep(1.51, 1.817, _e2405);
                float _e2410 = loc.z;
                float _e2416 = loc.x;
                float _e2425 = loc.y;
                float _e2431 = loc.y;
                float gusset = ((metal::smoothstep(0.119, 0.176, metal::abs(_e2410)) * (1.0 - metal::smoothstep(0.043, 0.17, metal::abs(_e2416)))) * metal::smoothstep(1.52, 1.783, _e2425)) * (1.0 - metal::smoothstep(1.79, 1.933, _e2431));
                metal::float3 _e2438 = p_1;
                p_1 = _e2438 + (b[1].xyz * ((((0.069 * side_1) * gather) * clavicle) - (slackY * gusset)));
                metal::float3 _e2449 = p_1;
                float _e2453 = loc.z;
                p_1 = _e2449 + (((b[2].xyz * metal::sign(_e2453)) * slackZ) * gusset);
            } else {
                uint _e2459 = mat;
                if (_e2459 == 1u) {
                    local_85 = v_7.weights.z > 0.0;
                } else {
                    local_85 = false;
                }
                bool _e2469 = local_85;
                if (_e2469) {
                    float _e2471 = loc.z;
                    float side_2 = metal::sign(_e2471);
                    float u = v_7.weights.z;
                    float t_2 = metal::min(1.0, u);
                    float scale = metal::length(a_3[1].xyz);
                    metal::float3 outward = metal::normalize(a_3[2].xyz) * side_2;
                    metal::float3 direction = -(metal::normalize(b[1].xyz));
                    metal::float3 socket = (b * metal::float4(0.0, 1.948, 0.317 * side_2, 1.0)).xyz;
                    metal::float3 rim = (a_3 * metal::float4(0.0, 1.925 + (0.069 * clavicle), 0.196 * side_2, 1.0)).xyz;
                    float ca = v_7.weights.w;
                    float sa = (2.0 * v_7.weights.y) - 1.0;
                    float sleeve = lengths.inner[metal::min(unsigned(id_7), 7u)];
                    float hang = (((0.022 * ca) + (sa * (0.012 - (0.073 * clavicle)))) - (0.009 * clavicle)) + 0.009;
                    float sleeveLag = (side_2 > 0.0) ? lag.y : lag.x;
                    float swish = ((0.55 * side_2) * trail) + sleeveLag;
                    float flap = cotton * metal::sin((((1.34 * flutter) + (3.8 * ca)) - (2.5 * sa)) + side_2);
                    float flutterEdge = ((hang + ((0.019 + (0.008 * wind)) * flap)) + ((0.018 * ca) * swish)) - (0.015 * lift);
                    float gather_1 = slide * (((0.012 * sa) - ((0.011 * ca) * side_2)) + (0.009 * sleeveLag));
                    float roll = slide * metal::smoothstep(0.3, 0.85, clavicle);
                    float edgeTurn = roll * ((0.043 - ((0.027 * sa) * sa)) - (0.009 * sa));
                    metal::float3 cuff = socket - (b[1].xyz * metal::max(0.083, (((sleeve - travel) + gather_1) + edgeTurn) + (flutterEdge * (1.0 - (0.79 * slide)))));
                    metal::float3 center = metal::mix(metal::mix(rim, socket, t_2), metal::mix(socket, cuff, t_2), t_2);
                    metal::float3 axis_1 = metal::normalize(metal::mix(outward, direction, t_2));
                    metal::float3 spoke = metal::normalize((a_3[0].xyz * ca) + (a_3[1].xyz * sa));
                    metal::float3 end_1 = spoke - ((outward + direction) * (metal::dot(spoke, direction) / (1.0 + metal::dot(outward, direction))));
                    metal::float3 radial_1 = spoke - ((outward + axis_1) * (metal::dot(spoke, axis_1) / (1.0 + metal::dot(outward, axis_1))));
                    float inside = metal::smoothstep(0.17, 0.83, metal::dot(spoke, direction));
                    float loose_4 = metal::smoothstep(0.227, 0.36, sleeve);
                    float fold_1 = (0.005 * metal::sin(((8.0 * ca) + (7.0 * sa)) + (5.0 * t_2))) + (0.004 * metal::sin(((9.0 * sa) - (3.0 * t_2)) + side_2));
                    float flounce = metal::smoothstep(0.57, 0.985, t_2);
                    float puff = ((0.011 * flap) + (0.009 * cotton)) + ((0.012 * ca) * swish);
                    float tucked_1 = 1.0 - metal::smoothstep(0.18, 0.69, clavicle);
                    float underside = metal::smoothstep(-0.065, 0.91, -(sa));
                    float ridge_1 = ((t_2 + (0.076 * ca)) - (0.047 * sa)) + ((0.04 * slide) * swish);
                    float bunch = (slide * metal::smoothstep(0.34, 0.64, ridge_1)) * (1.0 - metal::smoothstep(0.65, 0.864, ridge_1));
                    float settle = (tucked_1 * metal::smoothstep(0.06, 0.31, t_2)) * (1.0 - metal::smoothstep(0.62, 0.99, t_2));
                    float r_1 = ((((metal::mix(0.134, 0.105 + (0.009 * loose_4), metal::smoothstep(0.18, 0.69, t_2)) - (0.011 * settle)) + ((0.008 + ((0.006 - (0.024 * tucked_1)) * underside)) * metal::smoothstep(0.06, 0.54, t_2))) + (fold_1 * metal::smoothstep(0.11, 0.6, t_2))) + ((((0.006 + (0.008 * loose_4)) + puff) - (0.021 * roll)) * flounce)) + (0.015 * bunch);
                    pleat = metal::float2(flap, swish) * t_2;
                    metal::float3 curve_1 = center + (radial_1 * (r_1 * scale));
                    metal::float3 chord = metal::mix(rim + (spoke * (0.131 * scale)), cuff + (end_1 * (r_1 * scale)), t_2);
                    p_1 = metal::mix(curve_1, chord, inside * 0.91);
                    float drapeWeight = underside * (1.0 - metal::smoothstep(0.025, 0.95, t_2));
                    metal::float3 _e2772 = p_1;
                    p_1 = _e2772 + (drapeWeight * (((a_3[2].xyz * side_2) * slackZ) - (a_3[1].xyz * slackY)));
                    metal::float3 _e2783 = normal;
                    metal::float3 shoulder = metal::normalize((a_3 * metal::float4(_e2783, 0.0)).xyz);
                    float pinch = bunch * (metal::smoothstep(0.51, 0.729, ridge_1) - 0.45);
                    metal::float3 drape = metal::normalize(radial_1 + (((0.102 - ((0.29 + (5.0 * puff)) * flounce)) + (0.85 * pinch)) * axis_1));
                    n_1 = metal::normalize(metal::mix(shoulder, drape, metal::smoothstep(0.09, 0.48, t_2)));
                    if (u > 1.0) {
                        p_1 = cuff + (scale * ((end_1 * 0.071) - (direction * 0.014)));
                        n_1 = direction;
                    }
                    metal::float3 _e2822 = p_1;
                    p_1 = _e2822 + ((outward * (((scale * tucked_1) * t_2) * 0.004)) - (a_3[1].xyz * ((0.016 * settle) * metal::max(sa, 0.0))));
                    metal::float3 _e2838 = p_1;
                    p_1 = _e2838 + (a_3[0].xyz * (((0.018 * sleeveLag) * t_2) * t_2));
                    float _e2848 = p_1.y;
                    p_1.y = _e2848 - ((((scale * slide) * t_2) * t_2) * ((0.012 + (0.012 * (1.0 - metal::abs(direction.y)))) + (0.006 * ca)));
                } else {
                    uint _e2865 = mat;
                    if (_e2865 == 0u) {
                        local_86 = !(carrying);
                    } else {
                        local_86 = false;
                    }
                    bool _e2872 = local_86;
                    if (_e2872) {
                        local_87 = v_7.weights.w < -1.0;
                    } else {
                        local_87 = false;
                    }
                    bool _e2880 = local_87;
                    if (_e2880) {
                        local_88 = v_7.position.w >= 11.0;
                    } else {
                        local_88 = false;
                    }
                    bool _e2888 = local_88;
                    if (_e2888) {
                        float _e2892 = camera.light.w;
                        float _e2901 = loc.z;
                        float grip = metal::mix((_e2892 == -2.0) ? 0.0 : 0.22, 0.949, (_e2901 > 0.0) ? articulation.w : articulation.z);
                        metal::float3 curl_1 = metal::float3((0.2 * v_7.weights.y) - 0.1, v_7.weights.z, v_7.weights.w + 2.0) * metal::float3(1.125, 1.09, 1.109);
                        metal::float3 _e2925 = p_1;
                        p_1 = _e2925 + (a_3 * metal::float4(curl_1 * grip, 0.0)).xyz;
                    } else {
                        uint _e2932 = mat;
                        if (_e2932 == 0u) {
                            if (!((v_7.position.w == 10.0))) {
                                local_90 = v_7.position.w == 12.0;
                            } else {
                                local_90 = true;
                            }
                            bool _e2949 = local_90;
                            local_89 = _e2949;
                        } else {
                            local_89 = false;
                        }
                        bool _e2951 = local_89;
                        if (_e2951) {
                            local_91 = v_7.weights.y > 0.001;
                        } else {
                            local_91 = false;
                        }
                        bool _e2959 = local_91;
                        if (_e2959) {
                            local_92 = v_7.weights.y < 0.999;
                        } else {
                            local_92 = false;
                        }
                        bool _e2967 = local_92;
                        if (_e2967) {
                            float _e2969 = loc.z;
                            metal::float3 pivot_2 = metal::float3(0.0, 1.482, 0.317 * metal::sign(_e2969));
                            metal::float3 _e2976 = p_1;
                            metal::float3 rel_1 = _e2976 - (a_3 * metal::float4(pivot_2, 1.0)).xyz;
                            metal::float3 _e2982 = loc;
                            float wanted = metal::length((a_3 * metal::float4(_e2982 - pivot_2, 0.0)).xyz);
                            float _e2990 = loc.x;
                            float bulge = 1.0 - metal::smoothstep(-0.047, 0.047, _e2990);
                            metal::float3 _e2996 = p_1;
                            p_1 = _e2996 + ((rel_1 * (0.23 + (0.72 * bulge))) * metal::clamp((wanted / metal::max(0.01, metal::length(rel_1))) - 1.0, 0.0, 0.7));
                            float t_3 = v_7.weights.y;
                            metal::float3 joint = (a_3 * metal::float4(pivot_2, 1.0)).xyz;
                            metal::float3 center_1 = joint + (0.14 * (((a_3[1].xyz * (1.0 - t_3)) * (1.0 - t_3)) - ((b[1].xyz * t_3) * t_3)));
                            float _e3039 = loc.x;
                            float _e3045 = loc.z;
                            metal::float3 radial_2 = (metal::normalize(m[0].xyz) * _e3039) + (metal::normalize(m[2].xyz) * (_e3045 - pivot_2.z));
                            float _e3051 = loc.x;
                            float inner = metal::smoothstep(-0.012, 0.062, _e3051);
                            metal::float3 _e3055 = p_1;
                            p_1 = metal::mix(_e3055, center_1 + (metal::length(a_3[0].xyz) * radial_2), inner * 0.94);
                        }
                    }
                }
            }
        }
    }
    metal::float3 _e3064 = p_1;
    metal::float4 _e3065 = project(_e3064, camera);
    metal::float3 _e3066 = n_1;
    metal::float3 _e3067 = p_1;
    metal::float3 _e3068 = loc;
    uint _e3069 = mat;
    metal::float2 _e3073 = pleat;
    return Lit {_e3065, _e3066, _e3067, _e3068, metal::uint2(id_7, _e3069), v_7.weights.zw, _e3073};
}

float seedOak(
    metal::float2 p_2
) {
    metal::float3 a = {};
    a = metal::fract(static_cast<metal::float3>(p_2.xyx) * metal::float3(0.1031, 0.103, 0.0973));
    metal::float3 _e10 = a;
    metal::float3 _e11 = a;
    metal::float3 _e12 = a;
    a = _e10 + metal::float3(metal::dot(_e11, _e12.yxz + metal::float3(33.33)));
    float _e21 = a.x;
    float _e23 = a.y;
    float _e26 = a.z;
    return metal::fract((_e21 + _e23) * _e26);
}

float leafMass(
    metal::float2 p_3
) {
    metal::float2 cell = metal::floor(p_3);
    metal::float2 f = metal::fract(p_3);
    metal::float2 s_2 = (f * f) * (metal::float2(3.0) - (2.0 * f));
    float _e10 = seedOak(cell);
    float _e15 = seedOak(cell + metal::float2(1.0, 0.0));
    float _e22 = seedOak(cell + metal::float2(0.0, 1.0));
    float _e26 = seedOak(cell + metal::float2(1.0));
    return metal::mix(metal::mix(_e10, _e15, s_2.x), metal::mix(_e22, _e26, s_2.x), s_2.y);
}

float canopy(
    metal::float3 p_4,
    constant Lens& camera
) {
    float t_4 = camera.frame.x;
    float _e20 = camera.projection.z;
    metal::float2 pt = (p_4.xz + (metal::float2(1.56, 0.88) * p_4.y)) + ((_e20 == 22.0) ? metal::float2(-4.0, -2.5) : metal::float2(0.0));
    float crown = pt.y - ((2.68 + (3.29 * metal::cos((0.269 * pt.x) + 1.3))) + (0.96 * metal::cos((0.731 * pt.x) - 0.8)));
    float far = (-(pt.y) - 12.7) + (3.61 * metal::sin((0.301 * pt.x) + 0.68));
    float edge_2 = metal::max(far, crown);
    if (edge_2 < -4.4) {
        return 0.0;
    }
    metal::float2 q_8 = metal::float2(pt.x - (0.251 * pt.y), pt.y + (0.311 * pt.x));
    float _e78 = leafMass(q_8 * metal::float2(0.65, 0.88));
    float _e83 = leafMass(q_8 * metal::float2(1.61, 2.21));
    metal::float2 flutter_1 = metal::float2(metal::sin((1.07 * t_4) + (19.0 * _e78)), metal::cos((1.35 * t_4) + (21.0 * _e83)));
    float _e104 = leafMass((q_8 * metal::float2(4.6, 6.13)) + (flutter_1 * 0.062));
    float gap_1 = ((0.43 * _e78) + (0.39 * _e83)) + (0.18 * _e104);
    float shade = metal::smoothstep(-0.54, 0.56, edge_2 + ((gap_1 - 0.48) * 9.4));
    float speckles = 1.0 - metal::smoothstep(0.152, 0.271, gap_1 + (0.263 * (_e104 - 0.5)));
    return shade * (1.0 - (0.977 * speckles));
}

metal::float3 primary(
    float moon
) {
    return metal::normalize(metal::mix(SUN, NORTH, moon));
}

float rake(
    metal::float3 n_2,
    float moon_1
) {
    metal::float3 _e2 = primary(moon_1);
    return metal::max(metal::dot(n_2, _e2), (moon_1 * metal::dot(n_2, metal::float3(-0.5535889, 0.7908413, -0.26097766))) - 0.14);
}

metal::float3 airColour(
    metal::float3 col,
    metal::float3 world,
    constant Lens& camera
) {
    metal::float4 _e5 = camera.eye;
    float _e11 = camera.angle.y;
    float _e15 = camera.angle.x;
    float depth_1 = metal::dot(world.xz - _e5.xy, metal::float2(_e11, -(_e15)));
    float distance = metal::smoothstep(1.3, 16.0, depth_1);
    float _e33 = camera.frame.w;
    metal::float3 veil = metal::mix(metal::float3(0.808, 0.776, 0.622), metal::float3(0.151, 0.361, 0.619), _e33);
    float _e38 = camera.frame.w;
    return metal::mix(col, veil, distance * (0.134 + (0.051 * _e38)));
}

float sunExposure(
    metal::float3 p_5,
    metal::float3 normal_1,
    constant Lens& camera,
    metal::depth2d<float, metal::access::sample> shadowMap,
    metal::sampler shadowFilter
) {
    float _e7 = camera.frame.w;
    metal::float3 direction_1 = metal::mix(SUN, NORTH, _e7);
    float _e12 = camera.light.y;
    float texel = _e12 / 2048.0;
    float slope_1 = 1.0 - metal::clamp(metal::dot(normal_1, metal::normalize(direction_1)), 0.0, 1.0);
    metal::float3 q_9 = p_5 + ((normal_1 * texel) * (0.61 + (slope_1 * 1.29)));
    metal::float2 _e35 = atlas(q_9.xz - (direction_1.xz * q_9.y), false, camera);
    float biasRef = 0.975 - (0.22 * ((q_9.y + 0.0018) + (texel * 0.46)));
    metal::float2 d_3 = metal::float2(0.00033203125, 0.00013671875);
    metal::float2 b_1 = metal::float2(-(d_3.y), d_3.x);
    float _e54 = coverage(_e35 + d_3, biasRef, shadowMap, shadowFilter);
    float _e56 = coverage(_e35 - d_3, biasRef, shadowMap, shadowFilter);
    float _e59 = coverage(_e35 + b_1, biasRef, shadowMap, shadowFilter);
    float _e62 = coverage(_e35 - b_1, biasRef, shadowMap, shadowFilter);
    float blocked = (((_e54 + _e56) + _e59) + _e62) * 0.25;
    return metal::smoothstep(0.08, 0.91, blocked);
}

metal::float3 complexion(
    uint id_2,
    constant Skeletons& rig
) {
    bool _e1 = blonde(id_2, rig);
    if (_e1) {
        return metal::float3(1.0, 0.792, 0.62);
    }
    switch(id_2) {
        case 1u: {
            return metal::float3(0.757, 0.444, 0.276);
        }
        case 2u: {
            return metal::float3(0.874, 0.584, 0.396);
        }
        case 3u: {
            return metal::float3(1.0, 0.8, 0.589);
        }
        case 4u: {
            return metal::float3(0.835, 0.48, 0.298);
        }
        case 5u: {
            return metal::float3(0.986, 0.718, 0.511);
        }
        case 6u: {
            return metal::float3(0.945, 0.631, 0.389);
        }
        case 7u: {
            return metal::float3(0.672, 0.367, 0.232);
        }
        default: {
            return metal::float3(0.987, 0.736, 0.476);
        }
    }
}

metal::float3 pigment(
    uint k,
    uint id_3,
    constant Skeletons& rig
) {
    bool local_93 = {};
    bool local_94 = {};
    bool local_95 = {};
    bool local_96 = {};
    bool local_97 = {};
    bool local_98 = {};
    bool local_99 = {};
    bool local_100 = {};
    bool local_101 = {};
    bool local_102 = {};
    bool local_103 = {};
    bool local_104 = {};
    bool local_105 = {};
    if (!((id_3 < 3u))) {
        local_93 = id_3 == 6u;
    } else {
        local_93 = true;
    }
    bool home = local_93;
    metal::float3 cream = metal::float3(1.0, 0.951, 0.819);
    metal::float3 denim = metal::float3(0.231, 0.258, 0.284);
    metal::float3 tan = metal::float3(0.748, 0.593, 0.388);
    metal::float3 sneaker = home ? metal::float3(0.079, 0.353, 0.303) : metal::float3(0.886, 0.297, 0.158);
    if (!((k == 7u))) {
        local_94 = k == 18u;
    } else {
        local_94 = true;
    }
    bool _e40 = local_94;
    if (_e40) {
        bool _e41 = blonde(id_3, rig);
        if (_e41) {
            return metal::float3(0.746, 0.588, 0.429);
        }
        switch(id_3) {
            case 1u: {
                return metal::float3(0.287, 0.141, 0.09);
            }
            case 2u: {
                return metal::float3(0.191, 0.148, 0.134);
            }
            case 3u: {
                return metal::float3(0.654, 0.32, 0.133);
            }
            case 4u: {
                return metal::float3(0.245, 0.135, 0.122);
            }
            case 5u: {
                return metal::float3(0.178, 0.126, 0.118);
            }
            case 6u: {
                return metal::float3(0.482, 0.24, 0.097);
            }
            case 7u: {
                return metal::float3(0.141, 0.099, 0.12);
            }
            default: {
                return metal::float3(0.188, 0.159, 0.143);
            }
        }
    }
    if (!((k == 0u))) {
        local_95 = k == 14u;
    } else {
        local_95 = true;
    }
    bool _e86 = local_95;
    if (!(_e86)) {
        local_96 = k == 17u;
    } else {
        local_96 = true;
    }
    bool _e93 = local_96;
    if (!(_e93)) {
        local_97 = k == 19u;
    } else {
        local_97 = true;
    }
    bool _e100 = local_97;
    if (!(_e100)) {
        local_98 = k == 20u;
    } else {
        local_98 = true;
    }
    bool _e107 = local_98;
    if (_e107) {
        metal::float3 _e108 = complexion(id_3, rig);
        return _e108;
    }
    if (k == 1u) {
        bool _e111 = blonde(id_3, rig);
        if (_e111) {
            return metal::float3(0.113, 0.633, 0.614);
        }
        switch(id_3) {
            case 1u: {
                return metal::float3(0.169, 0.635, 0.59);
            }
            case 2u: {
                return metal::float3(0.895, 0.924, 0.786);
            }
            case 3u: {
                return metal::float3(0.943, 0.425, 0.153);
            }
            case 4u: {
                return metal::float3(0.873, 0.261, 0.153);
            }
            case 5u: {
                return metal::float3(0.994, 0.725, 0.152);
            }
            case 6u: {
                return metal::float3(0.129, 0.527, 0.509);
            }
            case 7u: {
                return metal::float3(0.921, 0.335, 0.135);
            }
            default: {
                return metal::float3(0.137, 0.581, 0.527);
            }
        }
    }
    if (k == 2u) {
        bool _e150 = blonde(id_3, rig);
        if (_e150) {
            return metal::float3(0.173, 0.222, 0.309);
        }
        if (!((id_3 == 3u))) {
            local_99 = id_3 == 1u;
        } else {
            local_99 = true;
        }
        bool _e163 = local_99;
        if (_e163) {
            return metal::float3(0.921, 0.823, 0.626);
        }
        if (!((id_3 == 0u))) {
            local_100 = id_3 == 7u;
        } else {
            local_100 = true;
        }
        bool _e176 = local_100;
        if (_e176) {
            return tan;
        }
        return denim;
    }
    if (!((k == 3u))) {
        local_101 = k == 6u;
    } else {
        local_101 = true;
    }
    bool _e185 = local_101;
    if (!(_e185)) {
        local_102 = k == 10u;
    } else {
        local_102 = true;
    }
    bool _e192 = local_102;
    if (_e192) {
        return cream;
    }
    if (k == 5u) {
        return metal::float3(1.0, 0.73, 0.16);
    }
    if (k == 31u) {
        return metal::float3(0.068, 0.584, 0.546);
    }
    if (k == 15u) {
        if (!((id_3 == 4u))) {
            local_103 = id_3 == 6u;
        } else {
            local_103 = true;
        }
        bool _e219 = local_103;
        return _e219 ? sneaker : metal::float3(0.984, 0.748, 0.204);
    }
    if (!((id_3 == 2u))) {
        local_104 = id_3 == 7u;
    } else {
        local_104 = true;
    }
    bool _e233 = local_104;
    if (!(_e233)) {
        local_105 = id_3 == 1u;
    } else {
        local_105 = true;
    }
    bool _e240 = local_105;
    return _e240 ? metal::float3(0.141, 0.229, 0.329) : sneaker;
}

metal::float3 satchel(
    uint k_1,
    uint id_4,
    metal::float3 q_1,
    metal::float2 uv_1
) {
    metal::float3 shell = metal::float3(0.934, 0.276, 0.189);
    metal::float3 lining = metal::float3(0.656, 0.158, 0.143);
    metal::float3 trim = metal::float3(0.24, 0.193, 0.211);
    metal::float3 base = {};
    bool local_106 = {};
    bool local_107 = {};
    bool local_108 = {};
    bool local_109 = {};
    bool local_110 = {};
    bool local_111 = {};
    bool local_112 = {};
    metal::float3 col_1 = {};
    bool local_113 = {};
    bool local_114 = {};
    bool local_115 = {};
    bool local_116 = {};
    bool local_117 = {};
    bool local_118 = {};
    metal::float3 canvas = metal::float3(1.0, 0.92, 0.694);
    metal::float3 binding = metal::float3(0.126, 0.112, 0.146);
    metal::float3 brass = metal::float3(1.0, 0.776, 0.322);
    switch(id_4) {
        case 1u:
        case 3u: {
            shell = metal::float3(0.106, 0.58, 0.532);
            lining = metal::float3(0.071, 0.398, 0.398);
            trim = metal::float3(0.117, 0.228, 0.291);
            break;
        }
        case 4u:
        case 6u: {
            shell = metal::float3(0.296, 0.335, 0.643);
            lining = metal::float3(0.195, 0.233, 0.477);
            trim = metal::float3(0.1, 0.164, 0.26);
            break;
        }
        case 2u:
        case 5u: {
            shell = metal::float3(0.92, 0.589, 0.12);
            lining = metal::float3(0.802, 0.351, 0.107);
            trim = metal::float3(0.289, 0.196, 0.135);
            break;
        }
        case 7u: {
            shell = metal::float3(0.719, 0.303, 0.566);
            lining = metal::float3(0.49, 0.2, 0.394);
            trim = metal::float3(0.219, 0.112, 0.276);
            break;
        }
        default: {
            break;
        }
    }
    float side_3 = metal::abs(q_1.z);
    float y_1 = (q_1.y + (0.013 * (1.0 - ((q_1.z * q_1.z) * 16.0)))) - (0.042 * q_1.z);
    float stitch = 1.0 - metal::smoothstep(0.46, 0.64, metal::fract(q_1.z * 38.0));
    if (k_1 == 32u) {
        metal::float3 _e107 = lining;
        metal::float3 _e108 = shell;
        base = metal::mix(_e107, _e108, metal::smoothstep(1.348, 1.364, y_1));
        if (metal::abs(y_1 - 1.369) < 0.005) {
            metal::float3 _e119 = base;
            base = metal::mix(_e119, canvas, 0.62 * stitch);
        }
        if (q_1.x < -0.364) {
            local_106 = side_3 < 0.233;
        } else {
            local_106 = false;
        }
        bool _e131 = local_106;
        if (_e131) {
            float seam = metal::abs(side_3 - (0.211 - (0.86 * metal::max(0.0, y_1 - 1.727))));
            metal::float3 _e142 = base;
            base = _e142 * (1.0 - (0.37 * (1.0 - metal::smoothstep(0.002, 0.009, seam))));
            metal::float2 v_8 = metal::float2(q_1.z, (y_1 - 1.812) + (q_1.z * 0.055));
            metal::float2 d_4 = metal::abs(v_8) - metal::float2(0.067, 0.032);
            float r_2 = metal::length(metal::max(d_4, metal::float2(0.0))) + metal::min(0.0, metal::max(d_4.x, d_4.y));
            if (r_2 < 0.02) {
                metal::float3 _e178 = trim;
                base = (r_2 < 0.012) ? canvas : _e178;
                if (r_2 < 0.004) {
                    metal::float3 blue = metal::float3(0.131, 0.319, 0.424);
                    if (!((id_4 == 3u))) {
                        local_107 = id_4 == 1u;
                    } else {
                        local_107 = true;
                    }
                    bool _e196 = local_107;
                    if (_e196) {
                        float stripe = metal::abs(v_8.y + (v_8.x * 0.26));
                        base = (stripe < 0.012) ? brass : blue;
                        if (stripe < 0.005) {
                            base = canvas;
                        }
                    } else {
                        if (!((id_4 == 4u))) {
                            local_108 = id_4 == 6u;
                        } else {
                            local_108 = true;
                        }
                        bool _e216 = local_108;
                        if (_e216) {
                            float face = metal::length(v_8);
                            if (face < 0.034) {
                                base = brass;
                            }
                            if (!((metal::length(metal::float2(metal::abs(v_8.x) - 0.013, v_8.y - 0.009)) < 0.006))) {
                                if (face > 0.017) {
                                    local_110 = face < 0.024;
                                } else {
                                    local_110 = false;
                                }
                                bool _e241 = local_110;
                                if (_e241) {
                                    local_111 = v_8.y < -0.008;
                                } else {
                                    local_111 = false;
                                }
                                bool _e248 = local_111;
                                local_109 = _e248;
                            } else {
                                local_109 = true;
                            }
                            bool _e250 = local_109;
                            if (_e250) {
                                base = binding;
                            }
                        } else {
                            base = blue;
                            if (metal::distance(v_8, metal::float2(0.034, 0.013)) < 0.014) {
                                base = brass;
                            }
                            if (v_8.y < metal::max(0.025 - (1.26 * metal::abs(v_8.x + 0.018)), 0.002 - (1.15 * metal::abs(v_8.x - 0.028)))) {
                                base = canvas;
                            }
                        }
                    }
                }
            }
        }
        metal::float3 _e276 = base;
        return _e276;
    }
    if (k_1 == 33u) {
        metal::float3 _e279 = lining;
        metal::float3 _e280 = shell;
        if (!((id_4 == 3u))) {
            local_112 = id_4 == 4u;
        } else {
            local_112 = true;
        }
        bool _e289 = local_112;
        col_1 = _e289 ? _e280 : _e279;
        if (y_1 > 1.564) {
            metal::float3 _e294 = shell;
            col_1 = _e294;
        }
        if (metal::abs(y_1 - 1.544) < 0.009) {
            col_1 = binding;
        }
        if (!((metal::abs(y_1 - 1.576) < 0.0045))) {
            local_113 = metal::abs(y_1 - 1.376) < 0.004;
        } else {
            local_113 = true;
        }
        bool _e314 = local_113;
        if (_e314) {
            metal::float3 _e315 = col_1;
            col_1 = metal::mix(_e315, canvas, 0.58 * stitch);
        }
        if (q_1.x < -0.516) {
            local_114 = q_1.z > 0.067;
        } else {
            local_114 = false;
        }
        bool _e328 = local_114;
        if (_e328) {
            local_115 = q_1.z < 0.168;
        } else {
            local_115 = false;
        }
        bool _e335 = local_115;
        if (_e335) {
            local_116 = metal::abs(y_1 - 1.43) < 0.018;
        } else {
            local_116 = false;
        }
        bool _e344 = local_116;
        if (_e344) {
            col_1 = (id_4 == 4u) ? brass : canvas;
            if (metal::abs(y_1 - 1.43) < 0.006) {
                local_117 = q_1.z < 0.143;
            } else {
                local_117 = false;
            }
            bool _e359 = local_117;
            if (_e359) {
                metal::float3 _e360 = trim;
                col_1 = _e360;
            }
        }
        metal::float3 _e361 = col_1;
        return _e361;
    }
    if (k_1 == 34u) {
        metal::float3 _e364 = trim;
        metal::float3 _e365 = shell;
        return (metal::abs(uv_1.x) < 0.57) ? _e365 : _e364;
    }
    if (k_1 == 35u) {
        if (metal::abs(uv_1.x) < 0.27) {
            local_118 = metal::fract(uv_1.y * 61.0) > 0.45;
        } else {
            local_118 = false;
        }
        bool _e386 = local_118;
        return _e386 ? brass : binding;
    }
    if (k_1 == 36u) {
        metal::float3 _e390 = trim;
        return _e390;
    }
    if (k_1 == 37u) {
        return brass;
    }
    if (k_1 == 38u) {
        return (uv_1.y > 0.78) ? canvas : brass;
    }
    metal::float3 _e399 = lining;
    metal::float3 _e400 = trim;
    return ((q_1.y + (0.15 * (q_1.x + 0.334))) > 1.507) ? _e400 : _e399;
}

metal::float3 schoolClothes(
    metal::float3 tone_1,
    uint k_2,
    uint id_5,
    metal::float3 q_2,
    metal::float2 uv_2
) {
    bool local_119 = {};
    bool local_120 = {};
    bool local_121 = {};
    bool local_122 = {};
    bool local_123 = {};
    bool local_124 = {};
    metal::float3 denim_1 = metal::float3(0.134, 0.253, 0.328);
    metal::float3 cream_1 = metal::float3(1.0, 0.964, 0.832);
    metal::float3 coral = metal::float3(0.912, 0.247, 0.166);
    if (k_2 == 1u) {
        metal::float3 shirt = (id_5 == 4u) ? metal::float3(1.0, 0.722, 0.148) : coral;
        metal::float3 trim_2 = (id_5 == 0u) ? denim_1 : cream_1;
        if (id_5 != 0u) {
            local_119 = uv_2.x > ((id_5 == 4u) ? 0.926 : 0.818);
        } else {
            local_119 = false;
        }
        bool _e41 = local_119;
        if (_e41) {
            local_120 = uv_2.x < 1.01;
        } else {
            local_120 = false;
        }
        bool band = local_120;
        if (uv_2.y < -0.15) {
            local_121 = uv_2.x == 0.0;
        } else {
            local_121 = false;
        }
        bool _e58 = local_121;
        if (!(_e58)) {
            local_122 = band;
        } else {
            local_122 = true;
        }
        bool _e63 = local_122;
        if (_e63) {
            return trim_2;
        }
        return (id_5 == 0u) ? cream_1 : shirt;
    }
    if (k_2 == 2u) {
        return (id_5 == 3u) ? metal::float3(0.737, 0.628, 0.418) : denim_1;
    }
    if (k_2 == 3u) {
        local_123 = q_2.y > 0.23;
    } else {
        local_123 = false;
    }
    bool _e84 = local_123;
    if (_e84) {
        local_124 = q_2.y < 0.256;
    } else {
        local_124 = false;
    }
    bool _e91 = local_124;
    if (_e91) {
        return (id_5 == 0u) ? coral : denim_1;
    }
    if (k_2 == 4u) {
        return (id_5 == 4u) ? coral : cream_1;
    }
    if (k_2 == 15u) {
        return (id_5 == 4u) ? denim_1 : coral;
    }
    return tone_1;
}

metal::float3 expression(
    metal::float3 color_1,
    metal::float3 q_3,
    uint k_3,
    uint id_6,
    float sky,
    constant Lens& camera,
    constant Skeletons& rig
) {
    bool local_125 = {};
    bool local_126 = {};
    bool local_127 = {};
    bool local_128 = {};
    bool local_129 = {};
    bool local_130 = {};
    bool local_131 = {};
    bool local_132 = {};
    bool local_133 = {};
    bool local_134 = {};
    bool local_135 = {};
    bool local_136 = {};
    bool local_137 = {};
    bool local_138 = {};
    bool local_139 = {};
    bool local_140 = {};
    bool local_141 = {};
    bool local_142 = {};
    bool local_143 = {};
    bool local_144 = {};
    bool local_145 = {};
    bool local_146 = {};
    bool local_147 = {};
    bool local_148 = {};
    bool local_149 = {};
    bool local_150 = {};
    bool local_151 = {};
    float h_1 = (q_3.y - 2.155) * 1000.0;
    float x = metal::abs(q_3.z) * 1000.0;
    float focus = rig.joint.inner[metal::min(unsigned((id_6 * 15u) + 14u), 119u)][0].y;
    float run = rig.joint.inner[metal::min(unsigned((id_6 * 15u) + 14u), 119u)][0].x;
    metal::float3 ink = metal::float3(0.157, 0.084, 0.068);
    metal::float3 warm = metal::float3(0.557, 0.207, 0.126);
    if (k_3 == 20u) {
        return (h_1 < 96.0) ? (color_1 * metal::float3(0.784, 0.589, 0.552)) : color_1;
    }
    if (k_3 == 14u) {
        return color_1 * metal::float3(0.928, 0.775, 0.725);
    }
    if (k_3 == 19u) {
        return warm * 0.69;
    }
    if (!((q_3.x < 0.026))) {
        local_125 = h_1 > 234.0;
    } else {
        local_125 = true;
    }
    bool _e72 = local_125;
    if (_e72) {
        return color_1;
    }
    float _e76 = camera.light.w;
    if (_e76 >= -2.5) {
        float _e90 = rig.joint.inner[metal::min(unsigned((id_6 * 15u) + 14u), 119u)][3].w;
        local_126 = _e90 < -0.5;
    } else {
        local_126 = false;
    }
    bool _e94 = local_126;
    if (_e94) {
        if (x > 24.0) {
            local_127 = x < 96.0;
        } else {
            local_127 = false;
        }
        bool _e102 = local_127;
        if (_e102) {
            local_128 = metal::abs((h_1 - 174.0) + ((x - 49.0) * 0.36)) < 4.5;
        } else {
            local_128 = false;
        }
        bool _e116 = local_128;
        if (_e116) {
            return ink;
        }
        if (x > 25.0) {
            local_129 = x < 85.0;
        } else {
            local_129 = false;
        }
        bool _e124 = local_129;
        if (_e124) {
            local_130 = metal::abs(metal::abs(h_1 - 132.0) - ((x - 25.0) * 0.3)) < 4.5;
        } else {
            local_130 = false;
        }
        bool _e139 = local_130;
        if (_e139) {
            return ink;
        }
        if (x < 45.0) {
            local_131 = metal::abs((h_1 - 73.0) + ((0.008 * x) * x)) < (5.0 + (12.0 * (1.0 - (x / 45.0))));
        } else {
            local_131 = false;
        }
        bool _e161 = local_131;
        if (_e161) {
            return ink;
        }
        return color_1;
    }
    float _e165 = camera.light.w;
    if (_e165 >= -2.5) {
        float _e179 = rig.joint.inner[metal::min(unsigned((id_6 * 15u) + 14u), 119u)][3].w;
        local_132 = _e179 > 0.5;
    } else {
        local_132 = false;
    }
    bool _e183 = local_132;
    if (_e183) {
        float shade_1 = 1.0 - metal::smoothstep(111.0, 195.0, h_1);
        metal::float3 skin = metal::mix(color_1 * metal::float3(0.45, 0.54, 0.78), color_1, shade_1);
        if (x > 25.0) {
            local_133 = x < 96.0;
        } else {
            local_133 = false;
        }
        bool _e202 = local_133;
        if (_e202) {
            local_134 = metal::abs((h_1 - 179.0) + ((x - 49.0) * 0.43)) < 5.0;
        } else {
            local_134 = false;
        }
        bool _e216 = local_134;
        if (_e216) {
            return ink;
        }
        if (x > 26.0) {
            local_135 = x < 88.0;
        } else {
            local_135 = false;
        }
        bool _e224 = local_135;
        if (_e224) {
            local_136 = metal::abs(metal::abs(h_1 - 133.0) - ((x - 26.0) * 0.32)) < 5.0;
        } else {
            local_136 = false;
        }
        bool _e239 = local_136;
        if (_e239) {
            return ink;
        }
        if (h_1 < 126.0) {
            local_137 = h_1 > 43.0;
        } else {
            local_137 = false;
        }
        bool _e247 = local_137;
        if (_e247) {
            local_138 = metal::abs((x - 68.0) - ((126.0 - h_1) * 0.083)) < 10.0;
        } else {
            local_138 = false;
        }
        bool _e261 = local_138;
        if (_e261) {
            return (x < 69.0) ? metal::float3(0.98, 1.0, 1.0) : metal::float3(0.43, 0.82, 0.99);
        }
        if (x < 46.0) {
            local_139 = metal::abs((h_1 - 64.0) + ((0.008 * x) * x)) < (6.0 + (10.0 * (1.0 - (x / 46.0))));
        } else {
            local_139 = false;
        }
        bool _e294 = local_139;
        if (_e294) {
            return ink;
        }
        return skin;
    }
    metal::float3 c_2 = metal::mix(color_1, color_1 * metal::float3(0.87, 0.718, 0.66), metal::smoothstep(191.0, 206.0, h_1));
    float u_1 = (x - 55.0) / 32.0;
    float arch = 1.0 - (u_1 * u_1);
    float _e314 = camera.frame.x;
    float beat = metal::fract((_e314 * 0.279) + (static_cast<float>(id_6) * 0.37));
    metal::float4 _e330 = rig.joint.inner[metal::min(unsigned((id_6 * 15u) + 14u), 119u)][2];
    float _e337 = camera.light.w;
    metal::float3 feeling = (_e337 < -2.5) ? metal::float3(0.0) : _e330.xyz;
    float joy = feeling.x;
    float shout = feeling.y;
    float _e356 = camera.light.w;
    float shut = (_e356 == -2.0) ? 0.0 : metal::max(feeling.z, 1.0 - metal::smoothstep(0.003, 0.022, metal::abs(beat - 0.661)));
    float brow_1 = ((((177.0 + (0.316 * (x - 29.0))) - (metal::max(x - 70.0, 0.0) * 0.723)) + (3.0 * arch)) - (focus * 9.0)) + (joy * (7.0 - (0.18 * (x - 29.0))));
    float thick = metal::smoothstep(12.0, 39.0, x) * (1.0 - metal::smoothstep(61.0, 98.0, x));
    if (metal::abs(brow_1 - h_1) < (5.25 * thick)) {
        bool _e406 = blonde(id_6, rig);
        return _e406 ? metal::float3(0.374, 0.252, 0.184) : ink;
    }
    float y_2 = 138.0 + (0.122 * (x - 55.0));
    float lower = ((y_2 - (13.0 * arch)) + ((joy * arch) * 8.0)) + ((feeling.z * arch) * 17.0);
    float upper = metal::mix(y_2 + (23.8 * arch), lower, shut);
    if (arch > 0.0) {
        if (feeling.z > 0.84) {
            local_140 = metal::abs(h_1 - lower) < (4.0 + (1.3 * arch));
        } else {
            local_140 = false;
        }
        bool _e445 = local_140;
        if (_e445) {
            return ink;
        }
        bool _e452 = blonde(id_6, rig);
        if (metal::abs(h_1 - upper) < ((2.5 + (1.3 * arch)) + (_e452 ? 1.4 : 0.0))) {
            return ink;
        }
        if (h_1 > lower) {
            local_141 = h_1 < upper;
        } else {
            local_141 = false;
        }
        bool _e463 = local_141;
        if (_e463) {
            float _e479 = camera.light.w;
            metal::float2 v_9 = metal::float2(x - 53.0, (h_1 - 145.0) * 0.831) + ((_e479 == -2.0) ? metal::float2(5.5, -2.0) : metal::float2(0.0));
            if (metal::distance(v_9, metal::float2(5.0 * metal::sign(q_3.z), 4.0)) < 3.69) {
                return metal::float3(1.0, 0.989, 0.898);
            }
            bool _e497 = blonde(id_6, rig);
            if (_e497) {
                local_142 = metal::length(v_9) < 16.0;
            } else {
                local_142 = false;
            }
            bool _e504 = local_142;
            if (_e504) {
                float pupil = metal::length(v_9 - metal::float2(0.0, 2.0));
                metal::float3 blue_1 = metal::mix(metal::float3(0.069, 0.25, 0.524), metal::float3(0.281, 0.821, 1.0), metal::smoothstep(-1.0, 12.0, -(v_9.y)));
                if (!((pupil < 7.1))) {
                    local_143 = metal::length(v_9) > 14.6;
                } else {
                    local_143 = true;
                }
                bool _e537 = local_143;
                return _e537 ? metal::float3(0.041, 0.105, 0.198) : blue_1;
            }
            if (metal::length(v_9) < 14.0) {
                if (!((id_6 == 0u))) {
                    local_144 = id_6 == 3u;
                } else {
                    local_144 = true;
                }
                bool _e558 = local_144;
                metal::float3 amber = _e558 ? metal::float3(0.147, 0.295, 0.261) : metal::float3(0.347, 0.196, 0.121);
                return (v_9.y < -4.0) ? amber : (ink * 0.68);
            }
            return metal::mix(metal::float3(0.794, 0.696, 0.566), metal::float3(1.0, 0.97, 0.879), sky);
        }
        if (metal::abs(h_1 - lower) < (1.1 * arch)) {
            return warm * 0.561;
        }
    }
    if (x > 74.0) {
        local_145 = x < 93.0;
    } else {
        local_145 = false;
    }
    bool _e589 = local_145;
    if (_e589) {
        local_146 = h_1 > 106.0;
    } else {
        local_146 = false;
    }
    bool _e595 = local_146;
    if (_e595) {
        local_147 = h_1 < 115.0;
    } else {
        local_147 = false;
    }
    bool _e601 = local_147;
    if (_e601) {
        local_148 = metal::fract((x - (0.53 * h_1)) * 0.161) < 0.238;
    } else {
        local_148 = false;
    }
    bool _e613 = local_148;
    if (_e613) {
        return c_2 * metal::float3(0.923, 0.737, 0.71);
    }
    if (x > 10.0) {
        local_149 = x < 19.0;
    } else {
        local_149 = false;
    }
    bool _e626 = local_149;
    if (_e626) {
        local_150 = metal::abs((h_1 - 88.0) - ((x - 10.0) * 0.24)) < 1.28;
    } else {
        local_150 = false;
    }
    bool _e640 = local_150;
    if (_e640) {
        return warm * 0.657;
    }
    float corner = (41.0 + (joy * 8.0)) + (shout * 5.0);
    if (x < corner) {
        metal::float4 arms = rig.joint.inner[metal::min(unsigned((id_6 * 15u) + 14u), 119u)][1];
        float cheer = (0.53 * metal::max(arms.x, arms.y)) + (0.47 * metal::min(arms.x, arms.y));
        float smile = (((0.411 + (0.34 * metal::sin(static_cast<float>(id_6) * 2.66))) - (0.56 * focus)) + (cheer * 0.434)) + (joy * 0.634);
        bool _e688 = blonde(id_6, rig);
        float lip = ((59.0 + (((_e688 ? 0.35 : 0.235) * metal::max(0.0, x - 13.0)) * smile)) + (q_3.z * 49.0)) + (joy * 4.0);
        float t_5 = 1.0 - ((x * x) / (corner * corner));
        float open = ((((1.1 + (smile * 5.2)) + (run * 13.0)) + (focus * 12.0)) + metal::mix(cheer * 22.0, 5.0 + (25.0 * shout), joy)) * t_5;
        if (metal::abs(h_1 - lip) < ((2.17 * t_5) + 0.49)) {
            return ink;
        }
        if (h_1 < lip) {
            local_151 = h_1 > (lip - open);
        } else {
            local_151 = false;
        }
        bool _e744 = local_151;
        if (_e744) {
            metal::float3 hollow = (h_1 < (lip - (open * 0.59))) ? (warm * 0.886) : (ink * 0.74);
            return (h_1 > (lip - ((7.0 + (joy * 4.0)) * t_5))) ? metal::float3(0.989, 0.923, 0.804) : hollow;
        }
        if (metal::abs((h_1 - lip) + open) < (1.14 * t_5)) {
            return warm * 0.79;
        }
    }
    return c_2;
}

float stroke(
    metal::float2 p_6,
    metal::float2 src,
    metal::float2 end,
    float width,
    float curve,
    constant Lens& camera
) {
    bool local_152 = {};
    metal::float2 d_5 = end - src;
    float t_6 = metal::clamp(metal::dot(p_6 - src, d_5) / metal::dot(d_5, d_5), 0.0, 1.0);
    float w = (4.0 * t_6) * (1.0 - t_6);
    float v_10 = metal::abs(metal::dot(p_6 - src, metal::normalize(metal::float2(-(d_5.y), d_5.x))) - ((curve * w) * metal::sign(d_5.x)));
    float _e40 = camera.projection.y;
    float _e44 = camera.projection.z;
    float h_2 = ((width * w) * (1.34 - (0.8 * t_6))) * metal::mix(1.0, 0.686, metal::smoothstep(0.258, 0.585, _e40 / _e44));
    if (!((t_6 <= 0.0))) {
        local_152 = t_6 >= 1.0;
    } else {
        local_152 = true;
    }
    bool _e61 = local_152;
    if (_e61) {
        return 0.0;
    }
    return 1.0 - metal::smoothstep(0.0, 0.0025, metal::max(v_10 - h_2, 0.0));
}

float creases(
    metal::float3 q_4,
    uint k_4,
    metal::float2 uv_3,
    constant Lens& camera
) {
    float a_1 = 0.0;
    bool local_153 = {};
    bool local_154 = {};
    bool local_155 = {};
    metal::float2 front = metal::float2(q_4.z, q_4.y);
    metal::float2 v_11 = metal::float2(metal::abs(q_4.z), q_4.y);
    metal::float2 side_4 = metal::float2(q_4.x, q_4.y);
    if (k_4 == 1u) {
        if (uv_3.x > 0.26) {
            float _e20 = a_1;
            float _e29 = stroke(side_4, metal::float2(-0.121, 1.803), metal::float2(0.053, 1.872), 0.006, -0.018, camera);
            a_1 = _e20 + _e29;
            float _e31 = a_1;
            float _e40 = stroke(side_4, metal::float2(0.123, 1.921), metal::float2(0.015, 1.902), 0.004, 0.012, camera);
            a_1 = _e31 + _e40;
            if (uv_3.x > 0.92) {
                local_153 = uv_3.x < 0.94;
            } else {
                local_153 = false;
            }
            bool _e51 = local_153;
            if (_e51) {
                float _e52 = a_1;
                a_1 = _e52 + 0.32;
            }
        } else {
            float _e55 = a_1;
            float _e64 = stroke(front, metal::float2(0.253, 1.768), metal::float2(0.167, 1.624), 0.007, -0.016, camera);
            a_1 = _e55 + _e64;
            float _e66 = a_1;
            float _e75 = stroke(front, metal::float2(-0.236, 1.782), metal::float2(-0.106, 1.688), 0.006, -0.008, camera);
            a_1 = _e66 + _e75;
            float _e77 = a_1;
            float _e86 = stroke(front, metal::float2(-0.265, 1.529), metal::float2(0.131, 1.373), 0.012, -0.022, camera);
            a_1 = _e77 + _e86;
            float _e88 = a_1;
            float _e97 = stroke(front, metal::float2(0.251, 1.411), metal::float2(0.041, 1.435), 0.009, 0.008, camera);
            a_1 = _e88 + _e97;
            float _e99 = a_1;
            float _e108 = stroke(v_11, metal::float2(0.224, 1.302), metal::float2(0.039, 1.344), 0.006, 0.015, camera);
            a_1 = _e99 + _e108;
            if (uv_3.x == 0.0) {
                local_154 = uv_3.y < -0.18;
            } else {
                local_154 = false;
            }
            bool _e119 = local_154;
            if (_e119) {
                float _e120 = a_1;
                a_1 = _e120 + 0.41;
            }
            if (q_4.y < ((1.298 + (0.017 * metal::sin(q_4.z * 9.0))) + (0.047 * q_4.x))) {
                float _e137 = a_1;
                a_1 = _e137 + 0.59;
            }
        }
    } else {
        if (k_4 == 2u) {
            float _e142 = a_1;
            float _e151 = stroke(v_11, metal::float2(0.024, 1.15), metal::float2(0.224, 1.057), 0.008, -0.018, camera);
            a_1 = _e142 + _e151;
            float _e153 = a_1;
            float _e162 = stroke(v_11, metal::float2(0.232, 1.267), metal::float2(0.11, 1.218), 0.006, -0.011, camera);
            a_1 = _e153 + _e162;
            float _e164 = a_1;
            float _e173 = stroke(v_11, metal::float2(0.28, 0.951), metal::float2(0.135, 0.878), 0.005, 0.013, camera);
            a_1 = _e164 + _e173;
            if (q_4.y > 0.845) {
                local_155 = q_4.y < 0.851;
            } else {
                local_155 = false;
            }
            bool _e184 = local_155;
            if (_e184) {
                float _e185 = a_1;
                a_1 = _e185 + 0.53;
            }
        } else {
            if (k_4 == 32u) {
                if (q_4.x < -0.369) {
                    float _e193 = a_1;
                    float _e202 = stroke(front, metal::float2(0.229, 1.697), metal::float2(0.072, 1.765), 0.009, -0.013, camera);
                    a_1 = _e193 + _e202;
                    float _e204 = a_1;
                    float _e213 = stroke(front, metal::float2(0.202, 1.677), metal::float2(0.119, 1.723), 0.004, -0.004, camera);
                    a_1 = _e204 + _e213;
                    float _e215 = a_1;
                    float _e224 = stroke(front, metal::float2(-0.186, 1.674), metal::float2(0.111, 1.645), 0.007, -0.023, camera);
                    a_1 = _e215 + _e224;
                    float _e226 = a_1;
                    float _e235 = stroke(front, metal::float2(-0.152, 1.899), metal::float2(-0.034, 1.875), 0.006, -0.011, camera);
                    a_1 = _e226 + _e235;
                    float _e237 = a_1;
                    float _e246 = stroke(front, metal::float2(0.183, 1.884), metal::float2(0.131, 1.832), 0.005, -0.004, camera);
                    a_1 = _e237 + _e246;
                } else {
                    float _e248 = a_1;
                    float _e257 = stroke(side_4, metal::float2(-0.223, 1.594), metal::float2(-0.307, 1.681), 0.009, -0.008, camera);
                    a_1 = _e248 + _e257;
                    float _e259 = a_1;
                    float _e268 = stroke(side_4, metal::float2(-0.391, 1.586), metal::float2(-0.261, 1.614), 0.006, 0.008, camera);
                    a_1 = _e259 + _e268;
                }
            } else {
                if (k_4 == 33u) {
                    float _e272 = a_1;
                    float _e281 = stroke(front, metal::float2(0.223, 1.509), metal::float2(0.067, 1.481), 0.007, 0.004, camera);
                    a_1 = _e272 + _e281;
                    float _e283 = a_1;
                    float _e292 = stroke(front, metal::float2(-0.183, 1.408), metal::float2(-0.03, 1.443), 0.009, 0.013, camera);
                    a_1 = _e283 + _e292;
                    float _e294 = a_1;
                    float _e303 = stroke(front, metal::float2(-0.193, 1.422), metal::float2(-0.098, 1.458), 0.004, 0.002, camera);
                    a_1 = _e294 + _e303;
                }
            }
        }
    }
    float _e305 = a_1;
    return metal::min(1.0, _e305);
}

metal::float3 walkLight(
    metal::float3 tone_2,
    metal::float3 p_7,
    metal::float3 q_5,
    metal::float3 n_3,
    metal::float3 view,
    uint k_5,
    float moon_2,
    constant Lens& camera
) {
    bool local_156 = {};
    bool local_157 = {};
    bool local_158 = {};
    bool local_159 = {};
    metal::float3 col_2 = {};
    bool local_160 = {};
    bool local_161 = {};
    bool local_162 = {};
    if (!((k_5 == 7u))) {
        local_156 = k_5 == 18u;
    } else {
        local_156 = true;
    }
    bool hair = local_156;
    if (!((k_5 == 0u))) {
        local_157 = k_5 == 14u;
    } else {
        local_157 = true;
    }
    bool _e24 = local_157;
    if (!(_e24)) {
        local_158 = k_5 == 17u;
    } else {
        local_158 = true;
    }
    bool _e31 = local_158;
    if (!(_e31)) {
        local_159 = k_5 == 20u;
    } else {
        local_159 = true;
    }
    bool skin_1 = local_159;
    float theta = (p_7.x + (0.87 * p_7.y)) * 0.20943952;
    metal::float2 mask = metal::float2(metal::sin(theta), metal::cos(theta)) * (((4.774648 + p_7.z) + 18.38) - (0.45 * p_7.y));
    float _e64 = camera.frame.x;
    float _e72 = leafMass((mask * 1.15) + metal::float2(metal::sin(_e64 * 0.92) * 0.06));
    float window = metal::smoothstep(0.32, 0.71, _e72);
    float facing = metal::max(0.0, metal::dot(n_3, view));
    float brush = (0.024 * metal::sin((q_5.z * 57.0) + (q_5.y * 83.0))) + (0.029 * metal::sin((q_5.x * 93.0) - (q_5.y * 44.0)));
    float flick = brush * (skin_1 ? 0.23 : 1.0);
    float light = metal::dot(n_3, metal::float3(-0.59455544, 0.7317605, 0.33321238)) + flick;
    float sky_1 = metal::dot(n_3, metal::float3(0.30006838, 0.85624605, 0.42047796));
    float skyPlane = metal::smoothstep(0.239, 0.334, sky_1 + flick);
    metal::float3 shade_2 = (tone_2 * metal::float3(0.594, 0.574, 0.684)) + metal::float3(0.025, 0.028, 0.065);
    metal::float3 reflected = (tone_2 * metal::float3(0.849, 0.84, 0.866)) + metal::float3(0.039, 0.033, 0.04);
    col_2 = metal::mix(shade_2, reflected, skyPlane);
    metal::float3 warm_1 = (tone_2 * metal::float3(1.014, 0.963, 0.853)) + metal::float3(0.126, 0.076, 0.025);
    float fill = metal::smoothstep(0.255, 0.309, light + (0.12 * window));
    metal::float3 _e157 = col_2;
    col_2 = metal::mix(_e157, warm_1, fill * (0.61 + (0.39 * window)));
    if (skin_1) {
        col_2 = metal::mix((tone_2 * metal::float3(0.794, 0.62, 0.573)) + metal::float3(0.031, 0.013, 0.038), (tone_2 * metal::float3(1.037, 0.952, 0.812)) + metal::float3(0.036, 0.014, 0.04), metal::smoothstep(0.08, 0.158, light));
    }
    if (hair) {
        float crest = metal::smoothstep(2.375, 2.495, (q_5.y - (0.14 * q_5.x)) + (0.073 * q_5.z));
        float lock = ((skyPlane * 0.163) + (0.49 * crest)) + (0.36 * fill);
        col_2 = metal::mix((tone_2 * metal::float3(0.56, 0.53, 0.72)) + metal::float3(0.026, 0.013, 0.036), (tone_2 * metal::float3(1.21, 0.99, 0.777)) + metal::float3(0.12, 0.06, 0.016), lock);
    }
    metal::float3 _e229 = col_2;
    col_2 = _e229 * metal::mix(metal::float3(1.0), metal::float3(0.643, 0.822, 1.12), moon_2);
    metal::float3 amber_1 = metal::mix(metal::float3(1.0, 0.786, 0.408), metal::float3(0.415, 0.881, 1.0), moon_2);
    metal::float3 beam = metal::mix(metal::float3(1.0, 0.964, 0.746), metal::float3(0.801, 0.986, 1.0), moon_2);
    float angle = ((1.0 - facing) + (0.204 * light)) + flick;
    float rim_1 = metal::smoothstep(0.562, 0.628, angle) * metal::smoothstep(0.157, 0.238, light);
    float hot = metal::smoothstep(0.79, 0.862, angle) * metal::smoothstep(0.382, 0.45, light);
    float bounced = metal::smoothstep(0.713, 0.781, sky_1) * metal::smoothstep(0.598, 0.672, 1.0 - facing);
    float strength = (hair ? 0.63 : 0.85) * (0.71 + (0.29 * window));
    metal::float3 _e293 = col_2;
    col_2 = metal::mix(_e293, amber_1, metal::max(rim_1, bounced * 0.66) * strength);
    metal::float3 _e299 = col_2;
    col_2 = metal::mix(_e299, beam, hot * (0.74 + (0.26 * window)));
    if (k_5 == 32u) {
        float hem_1 = q_5.y - (0.059 * q_5.z);
        float near = 1.0 - metal::smoothstep(0.151, 0.227, metal::abs(q_5.z));
        if (q_5.x < -0.387) {
            local_160 = hem_1 < 1.647;
        } else {
            local_160 = false;
        }
        bool _e328 = local_160;
        if (_e328) {
            metal::float3 _e329 = col_2;
            col_2 = _e329 * (1.0 - (0.29 * near));
        }
        float _e344 = stroke(q_5.zy, metal::float2(0.213, 1.707), metal::float2(0.083, 1.772), 0.009, -0.013, camera);
        metal::float3 _e345 = col_2;
        col_2 = metal::mix(_e345, amber_1, _e344 * 0.36);
    }
    if (k_5 == 33u) {
        local_161 = metal::abs((q_5.y - (0.067 * q_5.z)) - 1.518) < 0.012;
    } else {
        local_161 = false;
    }
    bool _e364 = local_161;
    if (_e364) {
        metal::float3 _e365 = col_2;
        col_2 = _e365 * 0.732;
    }
    if (!((k_5 == 37u))) {
        local_162 = k_5 == 38u;
    } else {
        local_162 = true;
    }
    bool _e376 = local_162;
    if (_e376) {
        metal::float3 _e377 = col_2;
        col_2 = metal::mix(_e377, beam, skyPlane * 0.64);
    }
    metal::float3 _e381 = col_2;
    return _e381;
}

struct playerInput {
    metal::float3 position [[attribute(0)]];
    metal::float3 normal_2 [[attribute(1)]];
    metal::float3 weights [[attribute(2)]];
    uint id_7 [[attribute(3)]];
    uint fields [[attribute(4)]];
};
struct playerOutput {
    metal::float4 position [[position]];
    metal::float3 normal [[user(loc0), center_perspective]];
    metal::float3 world [[user(loc1), center_perspective]];
    metal::float3 local [[user(loc2), center_perspective]];
    metal::uint2 item [[user(loc3), flat]];
    metal::float2 uv [[user(loc4), center_perspective]];
    metal::float2 fold [[user(loc5), center_perspective]];
};
vertex playerOutput player(
  playerInput varyings [[stage_in]]
, constant Lens& camera [[buffer(0)]]
, constant Skeletons& rig [[buffer(1)]]
) {
    const PackedVertex v = { varyings.position, varyings.normal_2, varyings.weights, varyings.id_7, varyings.fields };
    Vertex _e1 = expandVertex(v);
    Lit _e2 = pose(_e1, camera, rig);
    const auto _tmp = _e2;
    return playerOutput { _tmp.position, _tmp.normal, _tmp.world, _tmp.local, _tmp.item, _tmp.uv, _tmp.fold };
}


struct edgeInput {
    metal::float3 position [[attribute(0)]];
    metal::float3 normal_2 [[attribute(1)]];
    metal::float3 weights [[attribute(2)]];
    uint id_7 [[attribute(3)]];
    uint fields [[attribute(4)]];
};
struct edgeOutput {
    metal::float4 position [[position]];
    metal::float3 normal [[user(loc0), center_perspective]];
    metal::float3 world [[user(loc1), center_perspective]];
    metal::float3 local [[user(loc2), center_perspective]];
    metal::uint2 item [[user(loc3), flat]];
    metal::float2 uv [[user(loc4), center_perspective]];
    metal::float2 fold [[user(loc5), center_perspective]];
};
vertex edgeOutput edge(
  edgeInput varyings_1 [[stage_in]]
, constant Lens& camera [[buffer(0)]]
, constant Skeletons& rig [[buffer(1)]]
) {
    const PackedVertex v_1 = { varyings_1.position, varyings_1.normal_2, varyings_1.weights, varyings_1.id_7, varyings_1.fields };
    Lit out = {};
    bool local = {};
    bool local_1 = {};
    float size = {};
    bool local_2 = {};
    bool local_3 = {};
    bool local_4 = {};
    bool local_5 = {};
    bool local_6 = {};
    bool local_7 = {};
    bool local_8 = {};
    bool local_9 = {};
    bool local_10 = {};
    bool local_11 = {};
    Vertex _e1 = expandVertex(v_1);
    Lit _e2 = pose(_e1, camera, rig);
    out = _e2;
    uint k_6 = out.item.y;
    metal::float3 n_4 = out.normal;
    metal::float3 q_10 = out.local;
    float moon_3 = camera.frame.w;
    float _e18 = camera.projection.y;
    float _e22 = camera.projection.z;
    float distant = 1.0 - metal::smoothstep(0.258, 0.585, _e18 / _e22);
    float _e29 = rake(n_4, moon_3);
    float shade_3 = 1.0 - metal::smoothstep(-0.29, 0.61, _e29);
    float phase = metal::dot(q_10, metal::float3(7.0, 13.0, -11.0));
    float pressure = (1.0 + (0.121 * metal::sin(phase))) + (0.074 * metal::sin(phase * 2.85));
    if (!((q_10.y < 0.191))) {
        if (q_10.y < 1.16) {
            local_1 = metal::abs(q_10.z) > 0.255;
        } else {
            local_1 = false;
        }
        bool _e67 = local_1;
        local = _e67;
    } else {
        local = true;
    }
    bool thin = local;
    size = thin ? 0.44 : 1.0;
    if (k_6 == 0u) {
        float _e80 = out.uv.y;
        local_2 = _e80 < -1.0;
    } else {
        local_2 = false;
    }
    bool _e84 = local_2;
    if (_e84) {
        size = 0.1;
    }
    if (k_6 == 1u) {
        float _e90 = out.uv.x;
        if (_e90 > 0.0) {
            float _e93 = size;
            float _e96 = out.uv.x;
            size = _e93 * metal::smoothstep(0.1, 0.58, _e96);
        } else {
            float rim_2 = metal::smoothstep(1.71, 1.79, q_10.y) * (1.0 - metal::smoothstep(2.05, 2.096, q_10.y));
            float _e112 = size;
            size = _e112 * (1.0 - (rim_2 * metal::smoothstep(0.103, 0.162, metal::abs(q_10.z))));
        }
    }
    if (!((k_6 == 7u))) {
        local_3 = k_6 == 18u;
    } else {
        local_3 = true;
    }
    bool _e130 = local_3;
    if (_e130) {
        float _e133 = out.uv.x;
        size = (0.42 * (1.0 - (0.46 * _e133))) + (distant * 0.085);
    }
    if (!((k_6 == 20u))) {
        local_4 = k_6 == 13u;
    } else {
        local_4 = true;
    }
    bool _e151 = local_4;
    if (!(_e151)) {
        local_5 = k_6 == 5u;
    } else {
        local_5 = true;
    }
    bool _e158 = local_5;
    if (_e158) {
        size = 0.046;
    }
    if (k_6 >= 35u) {
        local_6 = k_6 <= 38u;
    } else {
        local_6 = false;
    }
    bool _e167 = local_6;
    if (_e167) {
        size = 0.19;
    }
    if (k_6 >= 40u) {
        if (!((k_6 == 45u))) {
            local_7 = k_6 == 43u;
        } else {
            local_7 = true;
        }
        bool _e179 = local_7;
        size = _e179 ? 0.039 : 0.36;
    }
    if (!((k_6 == 34u))) {
        local_8 = k_6 == 39u;
    } else {
        local_8 = true;
    }
    bool _e191 = local_8;
    if (_e191) {
        size = 0.61;
    }
    float _e196 = camera.light.w;
    float thick_1 = ((((_e196 == -2.0) ? 1.66 : 1.0) * (0.0049 + (0.0101 * distant))) * (0.67 + (0.59 * shade_3))) * pressure;
    if (k_6 < 32u) {
        uint _e219 = out.item.x;
        float _e224 = camera.light.w;
        local_9 = static_cast<float>(_e219) == _e224;
    } else {
        local_9 = false;
    }
    bool selected = local_9;
    if (!((k_6 == 7u))) {
        local_10 = k_6 == 18u;
    } else {
        local_10 = true;
    }
    bool _e236 = local_10;
    if (!(_e236)) {
        local_11 = k_6 == 0u;
    } else {
        local_11 = true;
    }
    bool _e243 = local_11;
    float accent = _e243 ? 0.32 : 1.0;
    float _e247 = size;
    float _e252 = camera.ball.w;
    float offset = (thick_1 * _e247) + (selected ? ((0.016 + (0.009 * _e252)) * accent) : 0.0);
    metal::float3 _e263 = out.world;
    metal::float3 _e265 = out.normal;
    metal::float4 _e268 = project(_e263 + (_e265 * offset), camera);
    out.position = _e268;
    float _e271 = out.position.z;
    float _e274 = out.position.w;
    float _e279 = out.position.w;
    out.position.z = _e271 + ((0.000043 * _e274) + (selected ? (0.47 / _e279) : 0.0));
    Lit _e286 = out;
    const auto _tmp_1 = _e286;
    return edgeOutput { _tmp_1.position, _tmp_1.normal, _tmp_1.world, _tmp_1.local, _tmp_1.item, _tmp_1.uv, _tmp_1.fold };
}


struct lineInput {
    metal::float3 normal_2 [[user(loc0), center_perspective]];
    metal::float3 world_1 [[user(loc1), center_perspective]];
    metal::float3 local_163 [[user(loc2), center_perspective]];
    metal::uint2 item [[user(loc3), flat]];
    metal::float2 uv_4 [[user(loc4), center_perspective]];
    metal::float2 fold [[user(loc5), center_perspective]];
};
struct lineOutput {
    metal::float4 member_2 [[color(0)]];
};
fragment lineOutput line(
  lineInput varyings_2 [[stage_in]]
, metal::float4 position [[position]]
, constant Lens& camera [[buffer(0)]]
) {
    const Lit i = { position, varyings_2.normal_2, varyings_2.world_1, varyings_2.local_163, varyings_2.item, varyings_2.uv_4, varyings_2.fold };
    bool local_12 = {};
    bool local_13 = {};
    bool local_14 = {};
    bool local_15 = {};
    bool local_16 = {};
    bool local_17 = {};
    metal::float3 n_5 = metal::normalize(i.normal);
    float moon_4 = camera.frame.w;
    float _e7 = rake(n_5, moon_4);
    float lit = metal::smoothstep(0.67, 0.791, _e7);
    float _e14 = canopy(i.world, camera);
    float sunlit = lit * (1.0 - ((1.0 - moon_4) * _e14));
    metal::float3 beam_1 = metal::mix(metal::float3(1.0, 0.804, 0.492), metal::float3(0.255, 0.789, 1.0), moon_4);
    float _e43 = camera.frame.x;
    metal::float3 hot_1 = metal::mix(metal::float3(1.0, 0.642, 0.066), metal::float3(1.0, 1.0, 0.641), 0.55 + (0.45 * metal::sin((10.2 * i.world.y) - (_e43 * 8.0))));
    if (i.item.y == 1u) {
        local_12 = i.uv.x == 0.0;
    } else {
        local_12 = false;
    }
    bool _e64 = local_12;
    if (_e64) {
        local_13 = i.local.y < 1.51;
    } else {
        local_13 = false;
    }
    bool hem_2 = local_13;
    float _e76 = camera.light.w;
    if (_e76 == -2.0) {
        float lit_1 = metal::smoothstep(-0.51, 0.41, metal::dot(n_5, metal::float3(0.88, 0.47, -0.04)));
        return lineOutput { metal::float4(metal::mix(INK, metal::float3(1.0, 0.61, 0.192), lit_1), 1.0) };
    }
    metal::float3 _e102 = airColour(metal::mix(INK, beam_1, sunlit * (hem_2 ? 0.08 : 1.0)), i.world, camera);
    if (i.item.y < 32u) {
        float _e115 = camera.light.w;
        local_14 = static_cast<float>(i.item.x) == _e115;
    } else {
        local_14 = false;
    }
    bool _e118 = local_14;
    if (_e118) {
        local_15 = i.item.y != 18u;
    } else {
        local_15 = false;
    }
    bool _e126 = local_15;
    if (_e126) {
        local_16 = i.item.y != 7u;
    } else {
        local_16 = false;
    }
    bool _e134 = local_16;
    if (_e134) {
        local_17 = i.item.y != 0u;
    } else {
        local_17 = false;
    }
    bool _e142 = local_17;
    return lineOutput { metal::float4(_e142 ? hot_1 : _e102, 1.0) };
}


struct shadowDepthInput {
    metal::float3 position [[attribute(0)]];
    metal::float3 normal_2 [[attribute(1)]];
    metal::float3 weights [[attribute(2)]];
    uint id_7 [[attribute(3)]];
    uint fields [[attribute(4)]];
};
struct shadowDepthOutput {
    metal::float4 member_3 [[position]];
};
vertex shadowDepthOutput shadowDepth(
  shadowDepthInput varyings_3 [[stage_in]]
, constant Lens& camera [[buffer(0)]]
, constant Skeletons& rig [[buffer(1)]]
) {
    const PackedVertex v_2 = { varyings_3.position, varyings_3.normal_2, varyings_3.weights, varyings_3.id_7, varyings_3.fields };
    Vertex _e1 = expandVertex(v_2);
    Lit _e2 = pose(_e1, camera, rig);
    metal::float3 pos = _e2.world;
    float _e8 = camera.light.z;
    bool fill_1 = v_2.id >= naga_f2u32(_e8);
    float _e20 = camera.frame.w;
    metal::float2 ray = fill_1 ? metal::float2(-0.7, -0.33) : metal::mix(metal::float2(-1.56, -0.88), metal::float2(0.637, -0.38), _e20);
    metal::float2 _e30 = atlas(pos.xz - (ray * _e2.world.y), fill_1, camera);
    return shadowDepthOutput { metal::float4((_e30.x * 2.0) - 1.0, 1.0 - (_e30.y * 2.0), 0.975 - (0.22 * _e2.world.y), 1.0) };
}


struct paintInput {
    metal::float3 normal_2 [[user(loc0), center_perspective]];
    metal::float3 world_1 [[user(loc1), center_perspective]];
    metal::float3 local_163 [[user(loc2), center_perspective]];
    metal::uint2 item [[user(loc3), flat]];
    metal::float2 uv_4 [[user(loc4), center_perspective]];
    metal::float2 fold [[user(loc5), center_perspective]];
};
struct paintOutput {
    metal::float4 member_4 [[color(0)]];
};
fragment paintOutput paint(
  paintInput varyings_4 [[stage_in]]
, metal::float4 position_1 [[position]]
, constant Lens& camera [[buffer(0)]]
, metal::depth2d<float, metal::access::sample> shadowMap [[texture(0)]]
, metal::sampler shadowFilter [[sampler(0)]]
, constant Skeletons& rig [[buffer(1)]]
) {
    const Lit i_1 = { position_1, varyings_4.normal_2, varyings_4.world_1, varyings_4.local_163, varyings_4.item, varyings_4.uv_4, varyings_4.fold };
    bool local_18 = {};
    bool local_19 = {};
    bool local_20 = {};
    bool local_21 = {};
    bool local_22 = {};
    bool local_23 = {};
    metal::float3 tone = {};
    bool local_24 = {};
    bool local_25 = {};
    bool local_26 = {};
    bool local_27 = {};
    bool local_28 = {};
    bool local_29 = {};
    bool local_30 = {};
    bool local_31 = {};
    bool local_32 = {};
    bool local_33 = {};
    metal::float3 shadow = {};
    metal::float3 color = {};
    bool local_34 = {};
    bool local_35 = {};
    bool local_36 = {};
    bool local_37 = {};
    bool local_38 = {};
    bool local_39 = {};
    bool local_40 = {};
    bool local_41 = {};
    bool local_42 = {};
    metal::float3 n_6 = metal::normalize(i_1.normal);
    metal::float3 p_11 = i_1.world;
    float moon_5 = camera.frame.w;
    uint id_8 = i_1.item.x;
    uint k_7 = i_1.item.y;
    metal::float3 q_11 = i_1.local;
    metal::float4 eye_1 = camera.eye;
    metal::float4 lens_1 = camera.projection;
    float _e23 = camera.angle.y;
    float _e28 = camera.angle.x;
    metal::float2 position_2 = eye_1.xy + ((metal::float2(-(_e23), _e28) * eye_1.w) * lens_1.z);
    metal::float3 view_1 = metal::normalize(metal::float3(position_2.x, lens_1.z * eye_1.z, position_2.y) - p_11);
    if (!((k_7 == 1u))) {
        local_18 = k_7 == 2u;
    } else {
        local_18 = true;
    }
    bool fabric = local_18;
    if (!((k_7 == 7u))) {
        local_19 = k_7 == 18u;
    } else {
        local_19 = true;
    }
    bool hair_1 = local_19;
    if (!((k_7 == 17u))) {
        local_20 = k_7 == 20u;
    } else {
        local_20 = true;
    }
    bool _e69 = local_20;
    if (!(_e69)) {
        local_21 = k_7 == 19u;
    } else {
        local_21 = true;
    }
    bool _e76 = local_21;
    if (!(_e76)) {
        local_22 = k_7 == 14u;
    } else {
        local_22 = true;
    }
    bool face_1 = local_22;
    if (!((k_7 == 0u))) {
        local_23 = face_1;
    } else {
        local_23 = true;
    }
    bool skin_2 = local_23;
    float _e91 = canopy(p_11, camera);
    float tree = _e91 * (1.0 - moon_5);
    float _e95 = rake(n_6, moon_5);
    float _e96 = sunExposure(p_11, n_6, camera, shadowMap, shadowFilter);
    float fill_2 = metal::smoothstep(0.43, 0.62, metal::dot(n_6, metal::float3(-0.5535889, 0.7908413, -0.26097766))) * moon_5;
    float visible = metal::max(_e96, fill_2);
    metal::float3 _e107 = pigment(k_7, id_8, rig);
    tone = _e107;
    float _e112 = camera.light.w;
    bool title = _e112 == -2.0;
    if (title) {
        if (k_7 == 1u) {
            tone = metal::float3(1.0, 0.943, 0.83);
        }
        if (k_7 == 2u) {
            tone = metal::float3(0.097, 0.426, 0.471);
        }
        if (k_7 == 31u) {
            tone = metal::float3(0.06, 0.74, 0.72);
        }
        if (!((k_7 == 4u))) {
            local_24 = k_7 == 15u;
        } else {
            local_24 = true;
        }
        bool _e141 = local_24;
        if (!(_e141)) {
            local_25 = k_7 == 16u;
        } else {
            local_25 = true;
        }
        bool _e148 = local_25;
        if (_e148) {
            tone = metal::float3(0.959, 0.269, 0.156);
        }
    }
    if (k_7 >= 40u) {
        type_18 enamel = type_18 {{metal::float3(1.0, 0.358, 0.081), metal::float3(0.99, 0.925, 0.732), metal::float3(0.094, 0.089, 0.121), metal::float3(0.724, 0.833, 0.867), metal::float3(0.331, 0.146, 0.095), metal::float3(0.221, 0.236, 0.267), metal::float3(1.0, 0.704, 0.132), metal::float3(0.977, 0.086, 0.052)}};
        tone = enamel.inner[metal::min(unsigned(k_7 - 40u), 7u)];
    } else {
        if (k_7 >= 32u) {
            metal::float3 _e194 = satchel(k_7, id_8, q_11, i_1.uv);
            tone = _e194;
        } else {
            float _e198 = camera.light.w;
            if (_e198 < -2.5) {
                metal::float3 _e201 = tone;
                metal::float3 _e203 = schoolClothes(_e201, k_7, id_8, q_11, i_1.uv);
                tone = _e203;
            }
        }
    }
    if (k_7 == 1u) {
        float _e211 = camera.light.w;
        local_26 = _e211 >= -2.5;
    } else {
        local_26 = false;
    }
    bool _e215 = local_26;
    if (_e215) {
        if (!((id_8 == 4u))) {
            local_27 = id_8 == 6u;
        } else {
            local_27 = true;
        }
        bool rolled = local_27;
        if (!((id_8 == 1u))) {
            local_28 = id_8 == 3u;
        } else {
            local_28 = true;
        }
        bool piping = local_28;
        if (rolled) {
            local_29 = i_1.uv.x > 0.819;
        } else {
            local_29 = false;
        }
        bool _e241 = local_29;
        if (_e241) {
            metal::float3 _e242 = tone;
            tone = metal::mix(_e242, metal::float3(1.0, 0.872, 0.608), 0.36);
        }
        if (piping) {
            local_30 = i_1.uv.x > 0.919;
        } else {
            local_30 = false;
        }
        bool _e256 = local_30;
        if (_e256) {
            metal::float3 _e257 = tone;
            tone = metal::mix(_e257, metal::float3(1.0, 0.968, 0.832), 0.81);
        }
        if (!((id_8 == 7u))) {
            local_31 = id_8 == 0u;
        } else {
            local_31 = true;
        }
        bool _e272 = local_31;
        if (_e272) {
            local_32 = i_1.uv.y < -0.15;
        } else {
            local_32 = false;
        }
        bool _e280 = local_32;
        if (_e280) {
            local_33 = i_1.uv.x == 0.0;
        } else {
            local_33 = false;
        }
        bool _e288 = local_33;
        if (_e288) {
            metal::float3 _e289 = tone;
            tone = _e289 * 0.57;
        }
    }
    metal::float3 _e292 = tone;
    metal::float3 sun = _e292 * metal::mix(metal::float3(1.035, 1.0, 0.946), metal::float3(0.851, 0.955, 1.063), moon_5);
    metal::float3 _e303 = tone;
    shadow = (_e303 * metal::float3(0.694, 0.674, 0.691)) + metal::float3(0.026, 0.025, 0.046);
    if (skin_2) {
        metal::float3 _e315 = tone;
        shadow = _e315 * metal::float3(0.847, 0.725, 0.651);
    }
    if (hair_1) {
        metal::float3 _e321 = tone;
        shadow = (_e321 * metal::float3(0.591, 0.625, 0.735)) + metal::float3(0.019, 0.014, 0.021);
    }
    metal::float3 _e332 = shadow;
    shadow = _e332 * metal::mix(metal::float3(1.0), metal::float3(0.724, 0.802, 1.16), moon_5);
    float terminator = (_e95 + (0.081 * n_6.y)) + (face_1 ? 0.294 : 0.091);
    float open_1 = metal::smoothstep(-0.071, 0.013, terminator) * metal::smoothstep(0.23, 0.467, visible);
    metal::float3 _e356 = shadow;
    color = metal::mix(_e356, sun, open_1);
    if (k_7 == 2u) {
        local_34 = i_1.local.y < 0.846;
    } else {
        local_34 = false;
    }
    bool _e367 = local_34;
    if (_e367) {
        metal::float3 _e368 = color;
        color = _e368 * metal::float3(0.49, 0.443, 0.393);
    }
    if (k_7 == 0u) {
        local_35 = i_1.local.y < 1.1;
    } else {
        local_35 = false;
    }
    bool _e382 = local_35;
    if (_e382) {
        local_36 = metal::abs(i_1.local.z) < 0.259;
    } else {
        local_36 = false;
    }
    bool _e390 = local_36;
    if (_e390) {
        type_17 lengths_1 = type_17 {{0.066, 0.011, 0.107, -0.02, 0.131, 0.017, 0.108, 0.056}};
        metal::float3 _e400 = color;
        color = _e400 * (1.0 - (0.284 * metal::smoothstep(0.74 + lengths_1.inner[metal::min(unsigned(id_8), 7u)], 0.89 + lengths_1.inner[metal::min(unsigned(id_8), 7u)], i_1.local.y)));
    }
    if (hair_1) {
        float crown_1 = (i_1.local.y + (i_1.local.x * 0.2)) + (i_1.local.z * 0.11);
        metal::float3 _e423 = shadow;
        color = metal::mix(_e423, sun, metal::smoothstep(2.417, 2.439, crown_1));
        bool _e428 = blonde(id_8, rig);
        if (_e428) {
            metal::float3 _e429 = tone;
            metal::float3 low_1 = (_e429 * metal::float3(0.766, 0.712, 0.682)) * metal::mix(metal::float3(1.0), metal::float3(0.71, 0.77, 1.06), moon_5);
            float band_1 = metal::smoothstep(2.351, 2.374, crown_1 + (0.012 * metal::sin(i_1.local.z * 72.0)));
            float ribbon = metal::smoothstep(0.007, 0.11, (_e95 + (0.34 * n_6.y)) + (0.13 * metal::sin((i_1.local.z * 36.0) + (i_1.local.y * 11.0))));
            color = metal::mix(low_1, sun, metal::max(0.81 * band_1, 0.87 * ribbon) * (0.31 + (0.69 * visible)));
            if (i_1.local.x < -0.222) {
                float sheen = metal::sin(((25.0 * i_1.local.y) + (4.0 * i_1.local.x)) + (metal::sin(i_1.local.z * 27.0) * 0.44));
                float brush_1 = metal::smoothstep(0.6, 0.95, sheen) * metal::smoothstep(-0.22, 0.57, n_6.y + (0.37 * n_6.x));
                float under = 1.0 - metal::smoothstep(-0.97, -0.56, metal::sin((57.0 * i_1.local.z) + (2.4 * metal::sin((i_1.local.y * 9.0) + (i_1.local.z * 13.0)))));
                metal::float3 _e532 = color;
                color = metal::mix(_e532, sun, (0.34 * (1.0 - metal::smoothstep(1.85, 2.1, i_1.local.y))) + (0.26 * brush_1));
                metal::float3 _e545 = color;
                color = _e545 * (1.0 - (0.1 * under));
            }
            float gleam = 1.0 - metal::smoothstep(0.013, 0.026, metal::abs((crown_1 - 2.43) + (0.016 * metal::sin((35.0 * i_1.local.z) + (13.0 * i_1.local.x)))));
            metal::float3 _e570 = color;
            color = metal::mix(_e570, metal::float3(0.988, 0.839, 0.656), (gleam * 0.53) * visible);
        }
    }
    metal::float3 _e579 = shadow;
    metal::float3 _e587 = shadow;
    metal::float3 shade_4 = metal::mix((_e579 * 0.816) + metal::float3(0.021, 0.023, 0.043), (_e587 * 0.991) + metal::float3(0.029, 0.031, 0.042), metal::smoothstep(-0.35, -0.21, _e95));
    metal::float3 _e599 = color;
    color = metal::mix(_e599, shade_4, tree);
    float _e604 = camera.light.w;
    if (_e604 < -2.5) {
        metal::float3 _e607 = tone;
        metal::float3 _e608 = walkLight(_e607, p_11, q_11, n_6, view_1, k_7, moon_5, camera);
        color = _e608;
    }
    if (title) {
        float spark = metal::dot(n_6, metal::float3(0.813, 0.565, -0.349));
        float cut = metal::smoothstep(0.29, 0.355, spark);
        metal::float3 blue_2 = metal::float3(0.424, 0.43, 0.555);
        metal::float3 shade_5 = metal::mix(blue_2, metal::float3(0.689, 0.638, 0.68), metal::smoothstep(-0.36, -0.295, spark));
        metal::float3 fill_3 = skin_2 ? metal::mix(metal::float3(0.802, 0.614, 0.651), metal::float3(0.959, 0.856, 0.818), metal::smoothstep(-0.43, 0.06, spark)) : shade_5;
        metal::float3 _e642 = tone;
        metal::float3 _e644 = tone;
        color = metal::mix(_e642 * fill_3, _e644 * metal::float3(1.08, 0.886, 0.716), cut);
        if (hair_1) {
            float crown_2 = (i_1.local.y + (0.22 * i_1.local.x)) + (0.07 * i_1.local.z);
            float braid = metal::sin((51.0 * i_1.local.z) + (3.4 * metal::sin((i_1.local.y * 7.2) + (i_1.local.x * 19.0))));
            float streak = metal::smoothstep(-0.14, 0.58, (n_6.y + (0.26 * n_6.x)) + (0.23 * braid));
            float sheen_1 = 1.0 - metal::smoothstep(0.002, 0.033, metal::abs((crown_2 - 2.43) + (0.021 * metal::sin((i_1.local.z * 31.0) + (i_1.local.x * 11.0)))));
            metal::float3 _e705 = tone;
            metal::float3 _e711 = tone;
            color = metal::mix(_e705 * metal::float3(0.744, 0.657, 0.642), _e711 * metal::float3(1.17, 1.108, 1.067), metal::max(0.71 * streak, cut));
            metal::float3 _e721 = color;
            color = metal::mix(_e721, metal::float3(1.0, 0.883, 0.59), metal::max(0.61 * sheen_1, 0.48 * streak));
        }
        if (k_7 == 1u) {
            metal::float3 _e734 = color;
            color = metal::mix(_e734, metal::float3(0.874, 0.799, 0.741), 0.19);
        }
        if (k_7 == 10u) {
            local_37 = i_1.local.y < 0.009;
        } else {
            local_37 = false;
        }
        bool _e749 = local_37;
        if (_e749) {
            float tire = metal::fract((31.0 * i_1.local.x) + (14.0 * metal::abs(metal::abs(i_1.local.z) - 0.147)));
            metal::float3 _e762 = color;
            color = _e762 * (0.48 + (0.11 * metal::smoothstep(0.15, 0.24, tire)));
        }
    }
    if (k_7 == 0u) {
        metal::float3 _e773 = color;
        color = _e773 * (metal::float3(1.0) - (metal::float3(0.22, 0.296, 0.285) * i_1.fold.x));
        if (i_1.local.y > 1.999) {
            metal::float3 _e788 = color;
            color = _e788 * metal::float3(0.829, 0.731, 0.716);
        }
    }
    if (!(fabric)) {
        local_38 = k_7 == 32u;
    } else {
        local_38 = true;
    }
    bool _e800 = local_38;
    if (!(_e800)) {
        local_39 = k_7 == 33u;
    } else {
        local_39 = true;
    }
    bool _e807 = local_39;
    if (_e807) {
        float ridge_2 = i_1.fold.x;
        metal::float3 crease = q_11 + metal::float3(0.0, (0.035 * ridge_2) + ((0.026 * i_1.fold.y) * metal::clamp(5.0 * i_1.local.z, -1.0, 1.0)), 0.028 * i_1.fold.y);
        metal::float3 _e831 = color;
        color = _e831 * ((1.0 - (0.15 * metal::smoothstep(0.17, 0.27, -(ridge_2)))) + (0.115 * metal::smoothstep(0.24, 0.32, ridge_2)));
        metal::float3 _e847 = color;
        metal::float3 _e848 = color;
        float _e855 = creases(crease, k_7, i_1.uv, camera);
        color = metal::mix(_e847, _e848 * metal::float3(0.433, 0.411, 0.439), _e855 * 0.85);
        if (k_7 == 1u) {
            local_40 = i_1.uv.x > 1.0;
        } else {
            local_40 = false;
        }
        bool _e868 = local_40;
        if (_e868) {
            metal::float3 _e869 = color;
            color = _e869 * (1.0 - (0.42 * metal::smoothstep(1.0, 1.049, i_1.uv.x)));
        }
        if (k_7 == 1u) {
            local_41 = i_1.uv.x == 0.0;
        } else {
            local_41 = false;
        }
        bool _e889 = local_41;
        if (_e889) {
            local_42 = i_1.local.y > 1.34;
        } else {
            local_42 = false;
        }
        bool _e896 = local_42;
        if (_e896) {
            metal::float4 _e905 = rig.joint.inner[metal::min(unsigned((id_8 * 15u) + 14u), 119u)][1];
            metal::float2 reach = _e905.xy;
            float pull = (i_1.local.z > 0.0) ? reach.y : reach.x;
            metal::float2 grain = metal::float2(metal::abs(i_1.local.z), i_1.local.y);
            float _e925 = stroke(grain, metal::float2(0.219, 1.846), metal::float2(0.056, 1.682), 0.006, -0.022, camera);
            float _e934 = stroke(grain, metal::float2(0.258, 1.645), metal::float2(0.129, 1.514), 0.012, -0.012, camera);
            float stretch = _e925 + _e934;
            metal::float3 _e936 = color;
            color = _e936 * (1.0 - ((0.414 * pull) * stretch));
        }
    }
    if (face_1) {
        metal::float3 _e943 = color;
        metal::float3 _e949 = expression(_e943, q_11, k_7, id_8, title ? 0.81 : ((1.0 - tree) * open_1), camera, rig);
        color = _e949;
    }
    float facing_1 = metal::max(0.0, metal::dot(view_1, n_6));
    float edge_3 = 1.0 - facing_1;
    if (title) {
        float spark_1 = metal::dot(n_6, metal::float3(0.82, 0.562, -0.23));
        float line_1 = metal::smoothstep(0.62, 0.787, edge_3);
        metal::float3 yellow = metal::float3(1.0, 0.748, 0.314);
        metal::float3 rim_3 = metal::mix(metal::float3(1.0, 0.389, 0.098), yellow, metal::smoothstep(0.12, 0.69, spark_1));
        float facingLight = metal::smoothstep(-0.36, 0.07, spark_1);
        float roll_1 = metal::smoothstep(0.59, 0.69, spark_1) * metal::smoothstep(0.22, 0.44, edge_3);
        float glint = metal::smoothstep(0.66, 0.84, spark_1) * metal::smoothstep(0.59, 0.65, edge_3);
        float amount = metal::max(0.88 * roll_1, line_1 * (0.415 + (0.585 * facingLight)));
        metal::float3 _e1000 = color;
        color = metal::mix(_e1000, metal::mix(rim_3, metal::float3(1.0, 0.978, 0.838), glint), amount * (face_1 ? 0.19 : 1.0));
        metal::float3 _e1011 = color;
        return paintOutput { metal::float4(_e1011, 1.0) };
    }
    float rim_4 = metal::smoothstep(0.713, 0.818, edge_3) * metal::smoothstep(0.343, 0.518, _e95);
    float flash = metal::smoothstep(0.404, 0.477, edge_3) * metal::smoothstep(0.779, 0.849, _e95);
    float bounce = metal::smoothstep(0.783, 0.878, edge_3) * metal::smoothstep(0.447, 0.778, _e95);
    float skim = ((metal::max(rim_4, flash) * metal::smoothstep(0.493, 0.775, visible)) * (1.0 - tree)) + ((0.258 * bounce) * tree);
    metal::float3 honey = metal::mix(metal::float3(1.0, 0.855, 0.561), metal::float3(0.491, 0.878, 1.0), moon_5);
    metal::float3 _e1056 = color;
    color = metal::mix(_e1056, honey, skim * (face_1 ? 0.496 : 0.827));
    float ground = 1.0 - metal::smoothstep(0.003, 0.093, i_1.world.y);
    metal::float3 _e1068 = color;
    color = _e1068 * (1.0 - (ground * 0.209));
    metal::float3 _e1074 = color;
    metal::float3 _e1075 = airColour(_e1074, p_11, camera);
    return paintOutput { metal::float4(_e1075, 1.0) };
}
