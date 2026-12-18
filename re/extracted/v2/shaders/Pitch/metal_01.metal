// language: metal2.2
#include <metal_stdlib>
#include <simd/simd.h>

using metal::uint;

struct type_1 {
    metal::float4 inner[16];
};
struct type_2 {
    metal::float4 inner[4];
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
    metal::float4 spin;
    type_2 marks;
    metal::float4 footprint;
    metal::float4 contacts;
};
struct Facet {
    metal::float4 position;
    metal::float3 pos;
    metal::float2 uv;
    uint kind;
    char _pad4[4];
    metal::float4 tint;
    float streetShift;
    char _pad6[12];
};
constant metal::float3 SUN_DIRECTION = metal::float3(-1.56, 1.0, -0.88);

bool nearBoots(
    metal::float2 p_2,
    constant Lens& camera
) {
    bool local_42 = {};
    metal::float4 _e3 = camera.footprint;
    if (metal::all(p_2 >= _e3.xy)) {
        metal::float4 _e11 = camera.footprint;
        local_42 = metal::all(p_2 <= _e11.zw);
    } else {
        local_42 = false;
    }
    bool _e16 = local_42;
    return _e16;
}

metal::float2 atlas(
    metal::float2 q,
    bool secondary,
    constant Lens& camera
) {
    float _e5 = camera.light.x;
    float _e12 = camera.light.y;
    metal::float2 p_24 = ((q - metal::float2(_e5, 0.0)) / metal::float2(_e12)) + metal::float2(0.5);
    float _e30 = camera.frame.w;
    return metal::float2(p_24.x, (_e30 > 0.005) ? ((p_24.y * 0.5) + (secondary ? 0.5 : 0.0)) : p_24.y);
}

float coverage(
    metal::float2 uv_1,
    float depth,
    metal::depth2d<float, metal::access::sample> shadowMap,
    metal::sampler shadowFilter
) {
    float _e4 = shadowMap.sample_compare(shadowFilter, uv_1, depth);
    return _e4;
}

float promenade(
    float x_1,
    constant Lens& camera
) {
    float along = camera.eye.x;
    return ((30.0 * ((metal::smoothstep(-7.1, 1.9, along) * 0.5) + (metal::smoothstep(10.1, 19.1, along) * 0.5))) - 15.0) - x_1;
}

float rise(
    float x_2,
    float z,
    constant Lens& camera
) {
    float _e2 = promenade(x_2, camera);
    return (0.79 * metal::smoothstep(23.0, 65.0, _e2)) * metal::clamp((z + 23.15) / 4.25, 0.0, 1.0);
}

float trafficX(
    float t
) {
    return 114.0 - (228.0 * metal::fract((t + 14.0) / 34.0));
}

float breeze(
    metal::float2 q_1,
    float t_1
) {
    float front = (2.18 * t_1) - metal::dot(q_1, metal::float2(0.29, 0.13));
    float pressure = (0.5 + (0.31 * metal::sin(front))) + (0.19 * metal::sin((1.73 * front) + (0.6 * t_1)));
    return (1.16 * metal::smoothstep(0.18, 0.9, pressure)) - 0.24;
}

float fireflySpace(
    metal::float3 ray,
    metal::float3 delta,
    float clearance
) {
    float perp = metal::length(metal::cross(ray, delta));
    return metal::smoothstep(clearance * 0.6, clearance * 1.4, perp);
}

metal::float4 projectPoint(
    metal::float2 offset,
    float height,
    constant Lens& camera
) {
    bool local_43 = {};
    bool local_44 = {};
    metal::float4 a_1 = camera.angle;
    metal::float4 eye = camera.eye;
    metal::float4 lens = camera.projection;
    float dx = metal::dot(offset, a_1.xy);
    float dz = metal::dot(offset, metal::float2(-(a_1.y), a_1.x));
    float up = (eye.w * height) - (eye.z * dz);
    float depth_1 = (lens.z - (eye.w * dz)) - (eye.z * height);
    float _e40 = camera.option.x;
    float _e45 = camera.light.w;
    float _e64 = camera.light.w;
    if (!((_e64 < -2.5))) {
        float _e73 = camera.impact.x;
        if (_e73 != 0.0) {
            float _e81 = camera.option.y;
            local_44 = _e81 > 0.5;
        } else {
            local_44 = false;
        }
        bool _e85 = local_44;
        local_43 = _e85;
    } else {
        local_43 = true;
    }
    bool _e87 = local_43;
    return metal::float4((((dx * a_1.z) - (up * a_1.w)) * lens.x) + ((_e45 == -2.0) ? (_e40 * depth_1) : 0.0), (((up * a_1.z) + (dx * a_1.w)) * lens.y) + (depth_1 * lens.w), depth_1 - (_e87 ? 0.34 : 2.0), depth_1);
}

uint naga_f2u32(float value) {
    return static_cast<uint>(metal::clamp(value, 0.0, 4294967000.0));
}

uint naga_mod(uint lhs, uint rhs) {
    return lhs % metal::select(rhs, 1u, rhs == 0u);
}

Facet projectWorld(
    uint instance_2,
    metal::float3 vertex_1,
    metal::float3 attr_1,
    metal::float4 tint_1,
    constant Lens& camera
) {
    metal::float3 p_3 = {};
    bool local_45 = {};
    bool local_46 = {};
    bool local_47 = {};
    bool local_48 = {};
    bool local_49 = {};
    bool local_50 = {};
    bool local_51 = {};
    bool local_52 = {};
    bool local_53 = {};
    bool local_54 = {};
    bool local_55 = {};
    bool local_56 = {};
    bool local_57 = {};
    bool local_58 = {};
    bool local_59 = {};
    metal::float4 material = {};
    float shift = 0.0;
    float glow = {};
    uint j_1 = 0u;
    metal::float2 offset_1 = {};
    bool local_60 = {};
    bool local_61 = {};
    bool local_62 = {};
    float height_1 = {};
    bool local_63 = {};
    bool local_64 = {};
    bool local_65 = {};
    metal::float4 eye_1 = camera.eye;
    metal::float4 lens_1 = camera.projection;
    float t_2 = camera.frame.x;
    p_3 = vertex_1;
    uint kind_1 = naga_f2u32(metal::rint(attr_1.z));
    float _e21 = camera.light.w;
    bool walking_1 = _e21 < -2.5;
    if (walking_1) {
        local_45 = kind_1 == 1u;
    } else {
        local_45 = false;
    }
    bool _e29 = local_45;
    if (_e29) {
        local_46 = instance_2 > 0u;
    } else {
        local_46 = false;
    }
    bool _e35 = local_46;
    if (_e35) {
        p_3.x = 10.0 - (2.5 * ((static_cast<float>(naga_mod(instance_2 - 1u, 64u)) + 1.0) - attr_1.x));
        p_3.z = (instance_2 > 64u) ? metal::mix(-18.9, 89.0, attr_1.y) : metal::mix(-23.15, -18.9, attr_1.y);
        float _e64 = p_3.x;
        float _e66 = p_3.z;
        float _e67 = rise(_e64, _e66, camera);
        p_3.y = _e67;
    } else {
        if (walking_1) {
            local_47 = kind_1 == 1u;
        } else {
            local_47 = false;
        }
        bool _e73 = local_47;
        if (_e73) {
            p_3.x = metal::mix(10.0, 160.0, attr_1.x);
        }
    }
    if (walking_1) {
        local_48 = kind_1 >= 20u;
    } else {
        local_48 = false;
    }
    bool _e84 = local_48;
    if (_e84) {
        local_49 = instance_2 >= 4u;
    } else {
        local_49 = false;
    }
    bool _e90 = local_49;
    if (_e90) {
        if (!((kind_1 == 23u))) {
            local_50 = kind_1 == 24u;
        } else {
            local_50 = true;
        }
        bool _e99 = local_50;
        if (!(_e99)) {
            local_51 = kind_1 == 25u;
        } else {
            local_51 = true;
        }
        bool _e106 = local_51;
        if (!(_e106)) {
            local_52 = kind_1 == 33u;
        } else {
            local_52 = true;
        }
        bool plant = local_52;
        if (!(!(plant))) {
            float _e119 = p_3.z;
            local_53 = _e119 < -34.0;
        } else {
            local_53 = true;
        }
        bool _e123 = local_53;
        if (!(_e123)) {
            float _e128 = p_3.z;
            local_54 = _e128 > -11.0;
        } else {
            local_54 = true;
        }
        bool _e132 = local_54;
        if (_e132) {
            metal::float3 _e138 = p_3;
            return Facet {metal::float4(0.0, 0.0, 2.0, 1.0), _e138, attr_1.xy, kind_1, {}, tint_1, 0.0};
        }
    }
    if (kind_1 == 16u) {
        metal::float4 _e146 = camera.ball;
        float _e151 = camera.spin.z;
        p_3 = _e146.xyz + (vertex_1 * _e151);
    }
    metal::float4 impact = camera.impact;
    if (kind_1 == 12u) {
        local_55 = tint_1.w < 0.5;
    } else {
        local_55 = false;
    }
    bool _e165 = local_55;
    if (_e165) {
        float _e169 = p_3.x;
        local_56 = (_e169 * impact.x) > 0.0;
    } else {
        local_56 = false;
    }
    bool _e175 = local_56;
    if (_e175) {
        float f = impact.w * 60.0;
        metal::float3 _e179 = p_3;
        metal::float2 span = _e179.zy - impact.yz;
        float r = metal::length(span * metal::float2(0.772, 1.02));
        float _e189 = p_3.y;
        float _e193 = p_3.y;
        float _e198 = p_3.z;
        float pin = metal::smoothstep(0.0, 0.4, metal::min(metal::min(_e189 - 0.02, 2.05 - _e193), 3.72 - metal::abs(_e198)));
        float belly = metal::exp(((-1.34 * r) * r) - (0.37 * r));
        float front_1 = metal::min(f, 36.0) + metal::max(f - 58.0, 0.0);
        float wake = metal::max(0.0, (front_1 - 20.0) - (8.6 * r));
        float ripple = ((metal::sin(wake * 0.57) * 0.102) * metal::exp(-0.106 * wake)) * metal::smoothstep(0.16, 0.59, r);
        float _e241 = p_3.x;
        float _e247 = camera.option.x;
        p_3.x = _e241 + ((impact.x * pin) * ((_e247 * belly) + ripple));
    }
    if (kind_1 == 20u) {
        local_57 = tint_1.w >= 100.0;
    } else {
        local_57 = false;
    }
    bool _e260 = local_57;
    if (_e260) {
        float phase = 1.77 * tint_1.w;
        float _e267 = camera.option.z;
        float f_1 = metal::max(0.0, _e267 - (0.085 * metal::fract(phase)));
        float cheer = (metal::abs(impact.x) * metal::smoothstep(0.0, 0.34, f_1)) * (1.0 - metal::smoothstep(1.1, 1.63, f_1));
        float cycle = metal::fract((t_2 * (0.125 + (0.062 * metal::fract(phase)))) + (0.31 * phase));
        float watch = metal::smoothstep(0.07, 0.16, cycle) * (1.0 - metal::smoothstep(0.43, 0.59, cycle));
        float wave = metal::smoothstep(0.19, 0.23, cycle) * (1.0 - metal::smoothstep(0.35, 0.43, cycle));
        float beat = metal::sin(phase + (t_2 * 10.0));
        float reach = attr_1.y * metal::max(wave, cheer);
        float sway = metal::sin(phase + (t_2 * (1.17 + (0.6 * metal::fract(phase)))));
        float lean = watch * ((metal::fract(0.75 * phase) > 0.5) ? 1.0 : -1.0);
        float _e339 = p_3.z;
        float front_2 = (_e339 > 17.0) ? -1.0 : 1.0;
        float _e346 = p_3.x;
        p_3.x = _e346 + ((attr_1.x * ((0.043 * sway) + (0.111 * lean))) + ((0.121 * reach) * beat));
        float _e360 = p_3.y;
        p_3.y = _e360 + ((attr_1.x * (((0.025 * metal::sin(phase + (t_2 * 2.76))) - (0.036 * watch)) + (0.104 * cheer))) + (reach * (0.086 - ((0.041 * beat) * beat))));
        float _e384 = p_3.z;
        p_3.z = _e384 + (front_2 * ((attr_1.x * ((0.061 * metal::cos(phase + (1.52 * t_2))) + (0.12 * watch))) - (0.068 * reach)));
    }
    if (kind_1 == 34u) {
        float _e404 = p_3.x;
        float _e405 = trafficX(t_2);
        p_3.x = _e404 + (_e405 - 64.0);
    }
    if (kind_1 == 35u) {
        float phase_1 = 6.28 * attr_1.y;
        float stroke = metal::sin((t_2 * (24.0 + attr_1.y)) + phase_1);
        float glide = metal::smoothstep(-0.5, 0.16, metal::sin((t_2 * 2.34) + phase_1));
        float _e428 = p_3.x;
        p_3.x = _e428 + (48.0 + (190.0 * (metal::fract((t_2 + 9.0) / 23.0) - 0.5)));
        float _e442 = p_3.y;
        p_3.y = _e442 + ((0.46 * metal::sin((t_2 * 1.53) + phase_1)) + (attr_1.x * metal::mix(0.026, 0.27 * stroke, glide)));
        float _e458 = p_3.z;
        p_3.z = _e458 + (2.3 * metal::sin((0.64 * t_2) + (0.3 * phase_1)));
    }
    if (!((kind_1 == 24u))) {
        local_58 = kind_1 == 25u;
    } else {
        local_58 = true;
    }
    bool _e476 = local_58;
    if (!(_e476)) {
        local_59 = kind_1 == 33u;
    } else {
        local_59 = true;
    }
    bool _e483 = local_59;
    if (_e483) {
        float _e485 = p_3.x;
        float _e487 = p_3.y;
        metal::float3 _e491 = p_3;
        float _e493 = breeze(_e491.xz, t_2);
        float _e499 = p_3.z;
        p_3.x = _e485 + (metal::smoothstep(0.09, 3.0, _e487) * ((0.077 * _e493) + (0.018 * metal::cos((2.25 * t_2) + (_e499 * 0.86)))));
        if (kind_1 == 33u) {
            float _e514 = p_3.z;
            float _e519 = p_3.x;
            float _e527 = p_3.x;
            float gust = (0.023 * metal::sin(((3.18 * t_2) + (1.7 * _e514)) + _e519)) + (0.009 * metal::sin((5.15 * t_2) + (3.7 * _e527)));
            float _e536 = p_3.y;
            p_3.y = _e536 + (gust * attr_1.y);
            float _e541 = p_3.z;
            p_3.z = _e541 + ((0.46 * gust) * (attr_1.x - 0.5));
        }
    }
    material = tint_1;
    if (kind_1 == 32u) {
        float _e555 = p_3.x;
        float _e557 = p_3.y;
        float _e561 = p_3.x;
        float _e568 = p_3.z;
        p_3.x = _e555 + ((_e557 * 0.135) * metal::sin(((_e561 * 4.72) + (t_2 * 1.97)) + (_e568 * 2.09)));
    }
    if (kind_1 == 15u) {
        float n = static_cast<float>(instance_2) + 1.0;
        metal::float4 seed_1 = metal::fract(n * metal::float4(0.618034, 0.373397, 0.84931, 0.71963));
        float phase_2 = n * 17.17;
        float wing = (t_2 * (0.68 + (0.55 * seed_1.w))) + phase_2;
        float bank = (naga_mod(instance_2, 3u) == 1u) ? (9.0 + (seed_1.y * 9.0)) : (-17.7 + (seed_1.y * 6.7));
        p_3.x = (57.0 * seed_1.x) - 28.5;
        p_3.z = (naga_mod(instance_2, 6u) == 5u) ? ((seed_1.y * 18.0) - 9.0) : bank;
        p_3.y = 0.38 + ((seed_1.z * seed_1.z) * 1.73);
        metal::float3 _e636 = p_3;
        p_3 = _e636 + metal::float3((0.67 * metal::sin(wing * 0.53)) + (0.17 * metal::sin(wing * 1.9)), (0.213 * metal::sin(wing)) + (0.065 * metal::cos(2.8 * wing)), 0.45 * metal::cos(wing * 0.87));
        if (walking_1) {
            float _e672 = p_3.x;
            p_3.x = (eye_1.x + 5.0) - (30.0 * metal::fract(((eye_1.x + 5.0) - _e672) / 30.0));
            if (naga_mod(instance_2, 3u) == 1u) {
                p_3.z = ((seed_1.y > 0.5) ? -16.72 : -20.83) + (0.57 * metal::sin(phase_2 + (wing * 0.54)));
                float _e699 = p_3.y;
                p_3.y = _e699 * 0.68;
            }
            float _e703 = p_3.y;
            float _e705 = p_3.x;
            float _e707 = p_3.z;
            float _e708 = rise(_e705, _e707, camera);
            p_3.y = _e703 + _e708;
        }
        float cycle_1 = (phase_2 + (t_2 * (1.57 + (1.38 * seed_1.z)))) + (0.62 * metal::sin((0.91 * t_2) + phase_2));
        float flash = metal::smoothstep(-0.41, 0.95, metal::sin(cycle_1)) * (0.72 + (0.28 * metal::sin((cycle_1 * 1.7) + phase_2)));
        float _e740 = camera.frame.w;
        glow = flash * metal::smoothstep(0.15, 0.93, _e740);
        float _e750 = camera.angle.y;
        float _e755 = camera.angle.x;
        metal::float2 view = eye_1.xy + ((metal::float2(-(_e750), _e755) * eye_1.w) * lens_1.z);
        metal::float3 _e762 = p_3;
        metal::float3 ray_1 = metal::normalize(_e762 - metal::float3(view.x, eye_1.z * lens_1.z, view.y));
        float _e771 = glow;
        metal::float3 _e772 = p_3;
        metal::float4 _e775 = camera.ball;
        float _e779 = fireflySpace(ray_1, _e772 - _e775.xyz, 0.92);
        glow = _e771 * _e779;
        float _e784 = camera.light.w;
        if (_e784 >= 0.0) {
            float _e787 = glow;
            metal::float3 _e788 = p_3;
            float _e792 = camera.option.x;
            float _e796 = camera.option.y;
            float _e801 = fireflySpace(ray_1, _e788 - metal::float3(_e792, 1.11, _e796), 1.31);
            glow = _e787 * _e801;
        }
        uint2 loop_bound = uint2(4294967295u);
        for (; j_1 <= 2u; j_1 = j_1 + 2u) {
            if (metal::all(loop_bound == uint2(0u))) { break; }
            loop_bound -= uint2(loop_bound.y == 0u, 1u);
            {
                uint _e810 = j_1;
                metal::float4 focus = camera.marks.inner[metal::min(unsigned(_e810), 3u)];
                if (focus.w > 0.0) {
                    float _e816 = glow;
                    metal::float3 _e817 = p_3;
                    float _e824 = fireflySpace(ray_1, _e817 - metal::float3(focus.x, 0.89, focus.y), 1.24);
                    glow = _e816 * _e824;
                }
            }
        }
        if (walking_1) {
            float _e829 = glow;
            float _e832 = p_3.x;
            glow = _e829 * (1.0 - metal::smoothstep(15.0, 24.0, eye_1.x - _e832));
        }
        float _e840 = glow;
        material = metal::float4(_e840, seed_1.y, seed_1.w, 0.0);
        float _e845 = glow;
        if (_e845 < 0.018) {
            metal::float3 _e853 = p_3;
            metal::float4 _e855 = material;
            return Facet {metal::float4(0.0, 0.0, 2.0, 1.0), _e853, attr_1.xy, kind_1, {}, _e855, 0.0};
        }
    }
    if (kind_1 == 13u) {
        float _e863 = camera.light.w;
        if (_e863 < -2.5) {
            float _e874 = p_3.x;
            p_3.x = (eye_1.x + 7.0) - (30.0 * metal::fract(((eye_1.x + 7.0) - _e874) / 30.0));
        }
        float key_1 = tint_1.w;
        bool leaf = naga_mod(naga_f2u32(key_1), 9u) == 0u;
        float gust_1 = (t_2 * (0.634 + (0.51 * metal::fract(key_1 * 1.35)))) + (key_1 * 13.72);
        float _e900 = p_3.x;
        p_3.x = _e900 + ((1.41 * metal::sin(gust_1 * 0.51)) + (0.561 * metal::sin(gust_1 * 1.37)));
        float _e914 = p_3.z;
        p_3.z = _e914 + (0.621 * metal::cos(gust_1 * 0.613));
        float _e922 = p_3.y;
        p_3.y = _e922 + (0.431 * metal::sin(gust_1 + 1.37));
        float size = leaf ? (0.108 + (0.035 * metal::fract(key_1 * 0.91))) : (0.041 + (0.024 * metal::fract(key_1 * 0.264)));
        float theta = key_1 + (0.83 * metal::cos(2.0 * gust_1));
        metal::float2 uv_7 = (((attr_1.xy * 2.0) - metal::float2(1.0)) * size) * (0.74 + (0.26 * metal::sin(gust_1 * 1.93)));
        float _e966 = p_3.x;
        p_3.x = _e966 + metal::dot(uv_7, metal::float2(metal::cos(theta), metal::sin(theta)));
        float _e973 = p_3.y;
        p_3.y = _e973 + metal::dot(uv_7, metal::float2(-(metal::sin(theta)), metal::cos(theta)));
    }
    metal::float3 _e980 = p_3;
    offset_1 = _e980.xz - eye_1.xy;
    if (walking_1) {
        local_60 = kind_1 >= 20u;
    } else {
        local_60 = false;
    }
    bool _e990 = local_60;
    if (_e990) {
        if (!((kind_1 == 31u))) {
            local_61 = kind_1 == 29u;
        } else {
            local_61 = true;
        }
        bool _e999 = local_61;
        if (_e999) {
            if (kind_1 == 31u) {
                local_62 = instance_2 > 0u;
            } else {
                local_62 = false;
            }
            bool _e1007 = local_62;
            if (_e1007) {
                metal::float3 _e1013 = p_3;
                metal::float4 _e1015 = material;
                return Facet {metal::float4(0.0, 0.0, 2.0, 1.0), _e1013, attr_1.xy, kind_1, {}, _e1015, 0.0};
            }
            metal::float3 _e1018 = p_3;
            offset_1 = _e1018.xz;
            if (instance_2 > 0u) {
                float _e1023 = p_3.z;
                float _e1027 = p_3.x;
                offset_1 = metal::float2(_e1023 * 1.72, -(_e1027));
                float _e1032 = p_3.y;
                p_3.y = (_e1032 * 0.77) - 1.3;
            }
        } else {
            if (instance_2 >= 4u) {
                metal::float3 _e1039 = p_3;
                metal::float2 q_3 = _e1039.xz - metal::float2(23.2, -21.0);
                float root_2 = 5.0 - (30.0 * static_cast<float>(instance_2 - 4u));
                metal::float2 garden = metal::float2((root_2 + (0.81 * q_3.x)) + (0.25 * q_3.y), (-13.8 - (0.25 * q_3.x)) - (0.81 * q_3.y));
                offset_1 = garden - eye_1.xy;
                float _e1074 = p_3.y;
                float _e1079 = rise(garden.x, garden.y, camera);
                p_3.y = (_e1074 * 0.81) + _e1079;
                float _e1082 = p_3.x;
                shift = _e1082 - garden.x;
            } else {
                shift = static_cast<float>(instance_2) * 30.0;
                float _e1089 = offset_1.x;
                float _e1090 = shift;
                offset_1.x = _e1089 - _e1090;
                float _e1093 = p_3.z;
                if (_e1093 > -22.96) {
                    float _e1097 = p_3.y;
                    float _e1099 = p_3.x;
                    float _e1100 = shift;
                    float _e1103 = p_3.z;
                    float _e1104 = rise(_e1099 - _e1100, _e1103, camera);
                    p_3.y = _e1097 + _e1104;
                }
            }
        }
    }
    float _e1107 = p_3.y;
    height_1 = _e1107;
    if (!((kind_1 == 23u))) {
        local_63 = kind_1 == 24u;
    } else {
        local_63 = true;
    }
    bool _e1117 = local_63;
    if (!(_e1117)) {
        local_64 = kind_1 == 33u;
    } else {
        local_64 = true;
    }
    bool _e1124 = local_64;
    if (_e1124) {
        float _e1128 = p_3.z;
        local_65 = _e1128 > 0.0;
    } else {
        local_65 = false;
    }
    bool _e1132 = local_65;
    if (_e1132) {
        float _e1136 = camera.frame.y;
        float _e1140 = camera.frame.z;
        float narrow = 1.0 - metal::smoothstep(1.22, 1.59, _e1136 / _e1140);
        float slope = ((0.562 - lens_1.w) + (0.83 * narrow)) / lens_1.y;
        float fork = 5.1 - eye_1.y;
        float clearance_1 = ((lens_1.z * slope) + (fork * (eye_1.z - (eye_1.w * slope)))) / (eye_1.w + (eye_1.z * slope));
        float lift = clearance_1 - 4.84;
        float _e1173 = height_1;
        height_1 = _e1173 + (0.5 * (lift + metal::sqrt((lift * lift) + 0.04)));
        float _e1185 = camera.impact.x;
        if (_e1185 != 0.0) {
            float _e1188 = height_1;
            float _e1192 = camera.option.z;
            height_1 = _e1188 + (3.2 * metal::smoothstep(0.0, 0.27, _e1192));
        }
    }
    metal::float2 _e1199 = offset_1;
    float _e1200 = height_1;
    metal::float4 _e1201 = projectPoint(_e1199, _e1200, camera);
    if (kind_1 == 15u) {
        float _e1205 = material.z;
        float metres = 0.22 + (0.11 * _e1205);
        float radius = metal::min(lens_1.y * metres, metal::max(0.0, _e1201.w) * 0.105);
        float _e1227 = camera.frame.z;
        float _e1231 = camera.frame.y;
        metal::float2 offsetXY = ((attr_1.xy * 2.0) - metal::float2(1.0)) * metal::float2(_e1227 / _e1231, 1.0);
        float _e1237 = material.x;
        material.x = _e1237 * metal::smoothstep(2.2, 5.5, _e1201.w);
        metal::float3 _e1248 = p_3;
        metal::float4 _e1250 = material;
        return Facet {metal::float4(_e1201.xy + (offsetXY * radius), _e1201.zw), _e1248, attr_1.xy, kind_1, {}, _e1250, 0.0};
    }
    metal::float3 _e1253 = p_3;
    metal::float4 _e1255 = material;
    float _e1256 = shift;
    return Facet {_e1201, _e1253, attr_1.xy, kind_1, {}, _e1255, _e1256};
}

float streetX(
    float x_3
) {
    return (metal::fract((x_3 + 2.5) / 30.0) * 30.0) - 2.5;
}

float bend(
    float x_4,
    constant Lens& camera
) {
    float _e1 = promenade(x_4, camera);
    return 10.6 * metal::smoothstep(19.0, 57.0, _e1);
}

float hash(
    metal::float2 p_4
) {
    metal::float3 q_2 = {};
    q_2 = metal::fract(static_cast<metal::float3>(p_4.xyx) * metal::float3(0.1031, 0.103, 0.0973));
    metal::float3 _e10 = q_2;
    metal::float3 _e11 = q_2;
    metal::float3 _e12 = q_2;
    q_2 = _e10 + metal::float3(metal::dot(_e11, _e12.yzx + metal::float3(33.33)));
    float _e21 = q_2.x;
    float _e23 = q_2.y;
    float _e26 = q_2.z;
    return metal::fract((_e21 + _e23) * _e26);
}

float seedOak(
    metal::float2 p_5
) {
    metal::float3 a = {};
    a = metal::fract(static_cast<metal::float3>(p_5.xyx) * metal::float3(0.1031, 0.103, 0.0973));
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
    metal::float2 p_6
) {
    metal::float2 cell = metal::floor(p_6);
    metal::float2 f_2 = metal::fract(p_6);
    metal::float2 s = (f_2 * f_2) * (metal::float2(3.0) - (2.0 * f_2));
    float _e10 = seedOak(cell);
    float _e15 = seedOak(cell + metal::float2(1.0, 0.0));
    float _e22 = seedOak(cell + metal::float2(0.0, 1.0));
    float _e26 = seedOak(cell + metal::float2(1.0));
    return metal::mix(metal::mix(_e10, _e15, s.x), metal::mix(_e22, _e26, s.x), s.y);
}

float boxline(
    metal::float2 p_7,
    metal::float2 e
) {
    metal::float2 d_1 = metal::abs(p_7) - e;
    return metal::abs(metal::max(d_1.x, d_1.y));
}

float chalk(
    metal::float2 p_8
) {
    float d = {};
    metal::float2 a_2 = metal::abs(p_8);
    metal::float2 box = metal::float2(26.25, 17.0) - a_2;
    float spot = metal::length(box - metal::float2(5.5, 17.0));
    d = metal::min(metal::max(a_2.x, a_2.y - 17.0), metal::abs(metal::length(a_2) - 4.575));
    float _e22 = d;
    float _e26 = boxline(a_2, metal::float2(26.25, 17.0));
    d = metal::min(_e22, _e26);
    float _e28 = d;
    float _e36 = boxline(box - metal::float2(4.125, 17.0), metal::float2(4.125, 10.08));
    d = metal::min(_e28, _e36);
    float _e38 = d;
    float _e46 = boxline(box - metal::float2(1.375, 17.0), metal::float2(1.375, 5.45));
    d = metal::min(_e38, _e46);
    float _e48 = d;
    d = metal::min(_e48, metal::max(8.25 - box.x, metal::abs(spot - 4.575)));
    float _e57 = d;
    d = metal::min(_e57, metal::max(metal::max(-(box.x), -(box.y)), metal::abs(metal::length(box) - 0.64)));
    float _e69 = d;
    d = metal::min(_e69, metal::min(spot - 0.102, metal::length(a_2) - 0.11));
    float _e77 = d;
    return 1.0 - metal::smoothstep(0.021, 0.063, _e77);
}

float canopy(
    metal::float3 p_9,
    constant Lens& camera
) {
    float t_3 = camera.frame.x;
    float _e20 = camera.projection.z;
    metal::float2 pt = (p_9.xz + (metal::float2(1.56, 0.88) * p_9.y)) + ((_e20 == 22.0) ? metal::float2(-4.0, -2.5) : metal::float2(0.0));
    float crown = pt.y - ((2.68 + (3.29 * metal::cos((0.269 * pt.x) + 1.3))) + (0.96 * metal::cos((0.731 * pt.x) - 0.8)));
    float far = (-(pt.y) - 12.7) + (3.61 * metal::sin((0.301 * pt.x) + 0.68));
    float edge = metal::max(far, crown);
    if (edge < -4.4) {
        return 0.0;
    }
    metal::float2 q_4 = metal::float2(pt.x - (0.251 * pt.y), pt.y + (0.311 * pt.x));
    float _e78 = leafMass(q_4 * metal::float2(0.65, 0.88));
    float _e83 = leafMass(q_4 * metal::float2(1.61, 2.21));
    metal::float2 flutter = metal::float2(metal::sin((1.07 * t_3) + (19.0 * _e78)), metal::cos((1.35 * t_3) + (21.0 * _e83)));
    float _e104 = leafMass((q_4 * metal::float2(4.6, 6.13)) + (flutter * 0.062));
    float gap = ((0.43 * _e78) + (0.39 * _e83)) + (0.18 * _e104);
    float shade_3 = metal::smoothstep(-0.54, 0.56, edge + ((gap - 0.48) * 9.4));
    float speckles = 1.0 - metal::smoothstep(0.152, 0.271, gap + (0.263 * (_e104 - 0.5)));
    return shade_3 * (1.0 - (0.977 * speckles));
}

float sq(
    float x_5
) {
    return x_5 * x_5;
}

metal::int2 naga_f2i32(metal::float2 value) {
    return static_cast<metal::int2>(metal::clamp(value, -2147483600.0, 2147483500.0));
}

float meadowVisibility(
    metal::depth2d<float, metal::access::sample> map,
    metal::float2 uv_2,
    float reference
) {
    metal::int2 size_1 = static_cast<metal::int2>(metal::uint2(map.get_width(0), map.get_height(0)));
    metal::int2 last = as_type<metal::int2>(as_type<metal::uint2>(size_1) - as_type<metal::uint2>(metal::int2(1)));
    metal::float2 texel = metal::clamp((uv_2 * static_cast<metal::float2>(size_1)) - metal::float2(0.5), metal::float2(0.0), static_cast<metal::float2>(last));
    metal::int2 a_3 = naga_f2i32(texel);
    metal::int2 b = metal::min(as_type<metal::int2>(as_type<metal::uint2>(a_3) + as_type<metal::uint2>(metal::int2(1))), last);
    metal::float2 f_3 = metal::fract(texel);
    uint clamped_lod_e25 = metal::min(uint(0), map.get_num_mip_levels() - 1);
    float _e25 = map.read(metal::min(metal::uint2(a_3), metal::uint2(map.get_width(clamped_lod_e25), map.get_height(clamped_lod_e25)) - 1), clamped_lod_e25);
    uint clamped_lod_e30 = metal::min(uint(0), map.get_num_mip_levels() - 1);
    float _e30 = map.read(metal::min(metal::uint2(metal::int2(b.x, a_3.y)), metal::uint2(map.get_width(clamped_lod_e30), map.get_height(clamped_lod_e30)) - 1), clamped_lod_e30);
    uint clamped_lod_e35 = metal::min(uint(0), map.get_num_mip_levels() - 1);
    float _e35 = map.read(metal::min(metal::uint2(metal::int2(a_3.x, b.y)), metal::uint2(map.get_width(clamped_lod_e35), map.get_height(clamped_lod_e35)) - 1), clamped_lod_e35);
    uint clamped_lod_e37 = metal::min(uint(0), map.get_num_mip_levels() - 1);
    float _e37 = map.read(metal::min(metal::uint2(b), metal::uint2(map.get_width(clamped_lod_e37), map.get_height(clamped_lod_e37)) - 1), clamped_lod_e37);
    metal::float4 taps = metal::float4(_e25, _e30, _e35, _e37);
    metal::float4 lit_2 = metal::step(metal::float4(reference), taps);
    return metal::mix(metal::mix(lit_2.x, lit_2.y, f_3.x), metal::mix(lit_2.z, lit_2.w, f_3.x), f_3.y);
}

float tuftLight(
    metal::float2 root_1,
    bool fill,
    constant Lens& camera,
    metal::depth2d<float, metal::access::sample> shadowMap
) {
    metal::float2 _e2 = atlas(root_1, fill, camera);
    float _e9 = camera.light.y;
    metal::float2 a_4 = metal::float2(0.046, 0.021) / metal::float2(_e9);
    metal::float2 b_1 = metal::float2(-(a_4.y), a_4.x);
    float _e18 = meadowVisibility(shadowMap, _e2, 0.973);
    float _e22 = meadowVisibility(shadowMap, _e2 + a_4, 0.973);
    float _e27 = meadowVisibility(shadowMap, _e2 - a_4, 0.973);
    float _e32 = meadowVisibility(shadowMap, _e2 + b_1, 0.973);
    float _e37 = meadowVisibility(shadowMap, _e2 - b_1, 0.973);
    return 0.2 * ((((_e18 + _e22) + _e27) + _e32) + _e37);
}

metal::float2 sunTown(
    metal::float3 p_10
) {
    return (((p_10.xz + (metal::float2(1.56, 0.88) * p_10.y)) + metal::float2(0.0, 19.0)) / metal::float2(120.0, 80.0)) + metal::float2(0.5);
}

float clamp01_(
    float v
) {
    return metal::clamp(v, 0.0, 1.0);
}

float noise(
    metal::float2 p_11
) {
    metal::float2 cell_1 = metal::floor(p_11);
    metal::float2 f_4 = metal::fract(p_11);
    metal::float2 s_1 = (f_4 * f_4) * (metal::float2(3.0) - (2.0 * f_4));
    float _e10 = hash(cell_1);
    float _e15 = hash(cell_1 + metal::float2(1.0, 0.0));
    float a_5 = metal::mix(_e10, _e15, s_1.x);
    float _e22 = hash(cell_1 + metal::float2(0.0, 1.0));
    float _e26 = hash(cell_1 + metal::float2(1.0));
    float b_2 = metal::mix(_e22, _e26, s_1.x);
    return metal::mix(a_5, b_2, s_1.y);
}

float castShade(
    metal::float2 p_12,
    bool fill_1,
    float grain,
    constant Lens& camera,
    metal::depth2d<float, metal::access::sample> shadowMap,
    metal::sampler shadowFilter
) {
    metal::float2 _e3 = atlas(p_12, fill_1, camera);
    if (metal::abs(_e3.x - 0.5) > 0.497) {
        return 0.0;
    }
    metal::int2 ij = naga_f2i32(_e3 * 2048.0);
    uint clamped_lod_e16 = metal::min(uint(0), shadowMap.get_num_mip_levels() - 1);
    float _e16 = shadowMap.read(metal::min(metal::uint2(ij), metal::uint2(shadowMap.get_width(clamped_lod_e16), shadowMap.get_height(clamped_lod_e16)) - 1), clamped_lod_e16);
    float height_2 = metal::max(0.0, (0.975 - _e16) / 0.22);
    float _e26 = camera.light.y;
    float span_1 = 1.0 / _e26;
    float _e34 = camera.frame.w;
    float soft = (0.014 + (metal::max(0.49, height_2) * (0.015 + (0.023 * _e34)))) * span_1;
    metal::float2 off = soft * metal::float2(0.89, 0.451);
    metal::float2 across = metal::float2(-(off.y), off.x);
    metal::float2 center = _e3 + ((grain * off) * 0.66);
    float _e56 = coverage(center, 0.97324, shadowMap, shadowFilter);
    float _e60 = coverage(center + off, 0.97324, shadowMap, shadowFilter);
    float _e63 = coverage(center - off, 0.97324, shadowMap, shadowFilter);
    float _e66 = coverage(center + across, 0.97324, shadowMap, shadowFilter);
    float _e69 = coverage(center - across, 0.97324, shadowMap, shadowFilter);
    float _e75 = coverage(center + ((off + across) * 0.66), 0.97324, shadowMap, shadowFilter);
    float _e81 = coverage(center - ((off + across) * 0.66), 0.97324, shadowMap, shadowFilter);
    float _e87 = coverage(center + ((off - across) * 0.66), 0.97324, shadowMap, shadowFilter);
    float _e93 = coverage(center - ((off - across) * 0.66), 0.97324, shadowMap, shadowFilter);
    float visibility = ((((((((_e56 * 2.0) + _e60) + _e63) + _e66) + _e69) + _e75) + _e81) + _e87) + _e93;
    return 1.0 - (visibility * 0.1);
}

float contact(
    metal::float2 p_13,
    constant Lens& camera
) {
    float occ = {};
    uint j_2 = 0u;
    bool local_66 = {};
    float radius_1 = camera.spin.z;
    float _e8 = camera.ball.y;
    float lift_1 = metal::max(0.0, _e8 - radius_1);
    float _e21 = camera.frame.w;
    metal::float2 sun_1 = radius_1 * metal::mix(metal::float2(0.42, 0.3), metal::float2(-0.17, 0.205), _e21);
    metal::float4 _e26 = camera.ball;
    metal::float2 toBall = (p_13 - _e26.xz) - (sun_1 / metal::float2(1.0 + (lift_1 * 2.0)));
    float width_1 = (1.223 * radius_1) + (0.096 * metal::min(1.7, lift_1));
    float _e58 = camera.ball.y;
    occ = ((0.94 * metal::exp(-(metal::dot(toBall, toBall)) / (width_1 * width_1))) / (1.0 + (3.3 * lift_1))) * metal::step(0.0, _e58);
    bool _e63 = nearBoots(p_13, camera);
    if (!(_e63)) {
        float _e65 = occ;
        return _e65;
    }
    uint2 loop_bound_1 = uint2(4294967295u);
    bool loop_init = true;
    while(true) {
        if (metal::all(loop_bound_1 == uint2(0u))) { break; }
        loop_bound_1 -= uint2(loop_bound_1.y == 0u, 1u);
        if (!loop_init) {
            uint _e122 = j_2;
            j_2 = _e122 + 1u;
        }
        loop_init = false;
        uint _e68 = j_2;
        float _e72 = camera.contacts.x;
        if (_e68 < naga_f2u32(_e72)) {
        } else {
            break;
        }
        {
            uint _e77 = j_2;
            metal::float4 b_3 = camera.boots.inner[metal::min(unsigned(_e77), 15u)];
            metal::float2 v_1 = p_13 - b_3.xy;
            float d_2 = metal::dot(v_1, v_1);
            if (d_2 < 0.47) {
                local_66 = b_3.z < 0.44;
            } else {
                local_66 = false;
            }
            bool _e91 = local_66;
            if (_e91) {
                float dist = d_2 * (1.0 - (0.52 * metal::abs(b_3.w)));
                float strength = 1.0 - metal::smoothstep(0.05, 0.44, b_3.z);
                float _e105 = occ;
                occ = metal::max(_e105, strength * ((0.33 * metal::exp(-(d_2) * 9.0)) + (0.58 * metal::exp(-(dist) * 62.0))));
            }
        }
    }
    float _e124 = occ;
    return _e124;
}

metal::float3 targetInk(
    metal::float2 p_14,
    metal::float3 base,
    constant Lens& camera
) {
    metal::float3 tint_2 = {};
    metal::float4 _e4 = camera.option;
    metal::float2 v_2 = p_14 - _e4.xy;
    float d_3 = metal::length(v_2);
    if (d_3 > 1.58) {
        return base;
    }
    float t_4 = camera.frame.x;
    float hit = camera.ball.w;
    float r_1 = (0.724 + (0.131 * hit)) + (0.028 * metal::sin(t_4 * 5.2));
    metal::float2 dir = v_2 / metal::float2(metal::max(0.001, d_3));
    float wheel = t_4 * 1.63;
    float az = metal::dot(dir, metal::float2(metal::cos(wheel), metal::sin(wheel)));
    float sweep = metal::abs(metal::dot(dir, metal::float2(-(metal::sin(wheel)), metal::cos(wheel))));
    float _e50 = hash(metal::floor((dir + metal::float2(0.1)) * 32.0));
    float tooth = _e50 - 0.5;
    float distance = metal::abs(((d_3 - r_1) + ((0.057 * az) * az)) + (0.047 * tooth));
    float fat = (0.047 + (0.046 * sweep)) + (0.027 * hit);
    metal::float3 golden = metal::float3(1.0, 0.881, 0.108);
    metal::float3 ink = metal::float3(0.028, 0.046, 0.129);
    metal::float3 pearl = metal::float3(1.0, 1.0, 0.809);
    float thick = 1.0 - metal::smoothstep(fat + 0.033, fat + 0.061, distance);
    float fill_2 = 1.0 - metal::smoothstep(fat - 0.016, fat + 0.015, distance);
    float gap_1 = metal::smoothstep(0.08, 0.23, sweep + (0.083 * tooth));
    float rim = 1.0 - metal::smoothstep(0.01, 0.038, metal::abs((((d_3 - r_1) - 0.166) + (0.063 * az)) + (0.033 * tooth)));
    float white = 1.0 - metal::smoothstep(0.015, 0.035, metal::abs(((d_3 - r_1) + 0.022) + (0.046 * tooth)));
    float _e135 = sq((d_3 - r_1) * 3.86);
    tint_2 = base + (metal::float3(0.27, 0.167, 0.0) * metal::exp(-(_e135)));
    metal::float3 _e141 = tint_2;
    tint_2 = metal::mix(_e141, ink, thick * gap_1);
    metal::float3 _e144 = tint_2;
    tint_2 = metal::mix(_e144, metal::mix(golden, pearl, white), fill_2 * gap_1);
    metal::float3 _e148 = tint_2;
    tint_2 = metal::mix(_e148, pearl, rim * metal::smoothstep(0.57, 0.99, sweep));
    metal::float4 _e156 = camera.option;
    metal::float4 _e160 = camera.option;
    float stroke_1 = metal::dot(dir, metal::normalize((_e156.zw - _e160.xy) + metal::float2(0.001)));
    float tail = (1.0 - metal::smoothstep(0.088, 0.124, metal::abs((d_3 - r_1) - 0.39))) * metal::smoothstep(0.96, 1.0, stroke_1);
    float split = metal::abs(((distance - 0.257) + (0.11 * az)) + (0.071 * tooth));
    float dash = ((1.0 - metal::smoothstep(0.012, 0.046, split)) * metal::smoothstep(0.77, 0.932, metal::abs(az))) * (0.38 + (0.62 * hit));
    metal::float3 _e205 = tint_2;
    return metal::mix(_e205, golden, metal::max(dash, tail));
}

metal::float3 controlInk(
    metal::float2 p_15,
    metal::float3 col_1,
    metal::float4 mark,
    metal::float4 brush,
    constant Lens& camera
) {
    bool local_67 = {};
    metal::float3 c_1 = {};
    metal::float2 delta_1 = p_15 - mark.xy;
    float d2_ = metal::dot(delta_1, delta_1);
    if (!((d2_ > ((2.89 * mark.z) * mark.z)))) {
        local_67 = d2_ < ((0.31 * mark.z) * mark.z);
    } else {
        local_67 = true;
    }
    bool _e23 = local_67;
    if (_e23) {
        return col_1;
    }
    float d_4 = metal::sqrt(d2_);
    float r_2 = d_4 / mark.z;
    metal::float2 v_3 = delta_1 / metal::float2(d_4);
    float x_6 = metal::dot(v_3, brush.xy);
    float y = metal::dot(v_3, metal::float2(-(brush.y), brush.x));
    metal::float3 ink_1 = metal::float3(0.032, 0.056, 0.135);
    metal::float3 dye_1 = (mark.w > 1.5) ? ((mark.w > 2.5) ? metal::float3(1.0, 0.463, 0.255) : metal::float3(0.135, 0.81, 0.715)) : metal::float3(1.0, 0.875, 0.16);
    metal::float3 white_1 = metal::float3(1.0, 1.0, 0.9);
    float rush = metal::max(brush.w, 0.0);
    float show = (brush.w >= 0.0) ? 1.0 : 0.0;
    float _e76 = camera.angle.y;
    float _e81 = camera.angle.x;
    float foreshorten = metal::abs(metal::dot(v_3, metal::float2(-(_e76), _e81)));
    float aa_1 = brush.z * (1.0 + (1.67 * foreshorten));
    float _e94 = hash(metal::floor(v_3 * 39.0));
    float dry = _e94 - 0.5;
    float edge_1 = (r_2 - 1.0) + (show * (((0.031 * y) + (0.023 * dry)) + ((0.021 * x_6) * y)));
    float belly_1 = metal::smoothstep(-0.87, 0.92, x_6 - (0.58 * y)) * show;
    float width_2 = (((0.046 + (0.69 * aa_1)) + (0.066 * belly_1)) + (0.03 * rush)) + (0.047 * foreshorten);
    float under = 1.0 - metal::smoothstep(-(aa_1), aa_1, (((metal::abs(edge_1) - width_2) - 0.065) - (0.68 * aa_1)) - (0.03 * foreshorten));
    float paint = 1.0 - metal::smoothstep(-(aa_1), aa_1, metal::abs(edge_1) - width_2);
    float shine = metal::smoothstep(0.69, 0.99, x_6) * (1.0 - metal::smoothstep(-(aa_1), aa_1, metal::abs(edge_1 + 0.033) - 0.052));
    c_1 = metal::mix(col_1, ink_1, 0.95 * under);
    metal::float3 _e167 = c_1;
    c_1 = metal::mix(_e167, metal::mix(dye_1, white_1, show * ((0.97 * shine) + (0.19 * rush))), paint);
    if (show == 0.0) {
        metal::float3 _e178 = c_1;
        return _e178;
    }
    float _e183 = clamp01_(-(y) + (0.36 * x_6));
    float flare = (((r_2 - 1.19) - (0.166 * _e183)) - (0.147 * rush)) + (0.064 * dry);
    float sweep_1 = metal::smoothstep(0.15, 0.98, _e183 + (0.46 * rush));
    float taper = (0.062 * _e183) + (0.028 * rush);
    metal::float3 _e206 = c_1;
    c_1 = metal::mix(_e206, ink_1, sweep_1 * (1.0 - metal::smoothstep(-(aa_1), aa_1, (metal::abs(flare) - taper) - 0.052)));
    metal::float3 _e217 = c_1;
    c_1 = metal::mix(_e217, metal::mix(dye_1, white_1, 0.42), sweep_1 * (1.0 - metal::smoothstep(-(aa_1), aa_1, metal::abs(flare) - taper)));
    metal::float2 spark = metal::abs(metal::float2(r_2 - 1.09, y));
    float cut_1 = metal::min(spark.x + (0.36 * spark.y), spark.y + (0.44 * spark.x)) + (0.23 * metal::min(spark.x, spark.y));
    float _e256 = camera.frame.x;
    float flash_1 = (0.056 + (0.09 * rush)) + (0.061 * metal::max(0.0, metal::sin(metal::floor(_e256 * 12.0) * 0.81)));
    float glint = metal::max(0.0, x_6) * (1.0 - metal::smoothstep(flash_1 - aa_1, flash_1 + aa_1, cut_1));
    metal::float3 _e276 = c_1;
    return metal::mix(_e276, white_1, glint);
}

metal::float3 pitchInk(
    metal::float2 p_16,
    metal::float3 base_1,
    constant Lens& camera
) {
    metal::float3 c_2 = {};
    c_2 = base_1;
    float _e6 = camera.light.w;
    if (_e6 >= 0.0) {
        metal::float3 _e9 = c_2;
        metal::float3 _e10 = targetInk(p_16, _e9, camera);
        c_2 = _e10;
    }
    float _e15 = camera.marks.inner[0].w;
    if (_e15 > 0.0) {
        metal::float3 _e18 = c_2;
        metal::float4 _e22 = camera.marks.inner[0];
        metal::float4 _e26 = camera.marks.inner[1];
        metal::float3 _e27 = controlInk(p_16, _e18, _e22, _e26, camera);
        c_2 = _e27;
    }
    float _e32 = camera.marks.inner[2].w;
    if (_e32 > 0.0) {
        metal::float3 _e35 = c_2;
        metal::float4 _e39 = camera.marks.inner[2];
        metal::float4 _e43 = camera.marks.inner[3];
        metal::float3 _e44 = controlInk(p_16, _e35, _e39, _e43, camera);
        c_2 = _e44;
    }
    metal::float3 _e45 = c_2;
    return _e45;
}

float frond(
    metal::float2 uv_3,
    float aa,
    float wind
) {
    metal::float2 k = metal::floor(uv_3);
    float _e7 = hash(k + metal::float2(18.6));
    float _e11 = hash(k - metal::float2(11.0));
    metal::float2 q_5 = (metal::fract(uv_3) - metal::float2(0.5, 0.636)) + metal::float2(0.46 * (_e11 - 0.5), 0.397 * (_e7 - 0.5));
    float height_3 = 0.277 + (0.227 * _e7);
    float _e34 = clamp01_(-(q_5.y) / height_3);
    float taper_1 = (0.106 * (1.0 - _e34)) + 0.018;
    float x_7 = (q_5.x + (_e34 * ((0.28 * _e11) - 0.14))) + ((_e34 * _e34) * (((0.172 * _e7) - 0.052) + wind));
    float left = metal::abs(x_7 + (0.181 * _e34)) - taper_1;
    float right = (metal::abs(x_7 - (0.173 * _e34)) - (taper_1 * 0.798)) + ((_e34 * _e34) * (0.026 + (0.08 * _e11)));
    float edge_2 = 1.0 - metal::smoothstep(-(aa), aa, metal::min(left, right));
    float stroke_2 = metal::smoothstep(0.0, 0.29, _e34) * (1.0 - metal::smoothstep(0.83, 1.0, _e34));
    return (edge_2 * stroke_2) * (((_e11 * 0.69) - 0.44) + (_e7 * 0.297));
}

metal::float2 clover(
    metal::float2 p_17,
    float drift,
    float ppm
) {
    metal::float2 cell_2 = metal::floor(p_17);
    float _e4 = hash(cell_2);
    float _e8 = hash(cell_2 + metal::float2(373.6));
    float open = metal::smoothstep(0.689, 0.837, drift + (_e4 * 0.259));
    metal::float2 q_6 = (metal::fract(p_17) - metal::float2(0.5)) + (0.39 * (metal::float2(_e4, _e8) - metal::float2(0.5)));
    metal::float2 q2_ = q_6 + metal::float2(0.105 + (0.094 * _e8), 0.346 * (_e8 - 0.59));
    metal::float2 q3_ = q_6 - metal::float2(0.094 + (0.077 * _e4), 0.314 * (_e4 - 0.32));
    float d_5 = metal::min(metal::length(q_6), metal::min((0.863 + (0.684 * _e4)) * metal::length(q2_), (1.1 + (0.717 * _e8)) * metal::length(q3_)));
    float aa_2 = metal::clamp(1.54 / ppm, 0.008, 0.061);
    float size_2 = 0.032 + (0.042 * _e8);
    float flower = 1.0 - metal::smoothstep(size_2 - aa_2, size_2 + aa_2, d_5);
    return metal::float2(flower * open, metal::step(0.902, _e8) + (0.42 * (1.0 - metal::smoothstep(0.008, 0.025, d_5))));
}

float lightPool(
    metal::float3 p_18
) {
    float dx_1 = metal::min(metal::min(metal::abs(p_18.x + 35.8), metal::abs(p_18.x + 14.27)), metal::min(metal::abs(p_18.x - 4.62), metal::min(metal::abs(p_18.x - 15.93), metal::abs(p_18.x - 38.71))));
    float dy = p_18.z + 22.47;
    return metal::exp(-0.089 * ((dx_1 * dx_1) + (dy * dy))) * (1.0 - metal::smoothstep(2.8, 4.78, p_18.y));
}

metal::float3 pathStone(
    metal::float2 p_19,
    float shade_1,
    float grain_1,
    float night,
    float ppm_1
) {
    float side = metal::abs(p_19.y + 18.38);
    bool curb = side > 1.044;
    metal::float2 q_7 = curb ? metal::float2(p_19.x * 1.8666667, (side * 5.6) + 0.1) : metal::float2(p_19.x * 1.1666666, (p_19.y + 18.38) * 1.915);
    metal::float2 bond = q_7 + metal::float2(0.5 * (metal::floor(q_7.y) - (2.0 * metal::floor(q_7.y * 0.5))), 0.0);
    float _e44 = hash(metal::floor(bond));
    metal::float2 edge_3 = metal::abs(metal::fract(bond) - metal::float2(0.5));
    float joint = 0.5 - metal::max(edge_3.x, edge_3.y);
    float _e57 = noise(p_19 * 4.4);
    float warm = ((0.13 * _e57) + (0.087 * _e44)) + (0.06 * grain_1);
    float aa_3 = metal::clamp(3.68 / ppm_1, 0.009, 0.15);
    float grout = metal::mix(0.97, metal::smoothstep(-(aa_3) + 0.01, aa_3 + 0.01, joint + (0.005 * grain_1)), 1.0 - metal::smoothstep(0.018, 0.07, aa_3));
    float bevel = metal::smoothstep(0.014, 0.022, joint) * (1.0 - metal::smoothstep(0.024, 0.036, joint));
    metal::float3 wear = metal::mix(metal::float3(0.253, 0.208, 0.183), metal::float3(0.742, 0.575, 0.412) + metal::float3(warm), grout);
    metal::float3 base_4 = (wear + (metal::float3(0.079, 0.087, 0.106) * (curb ? 1.0 : 0.0))) + metal::float3((0.095 * bevel) * (1.0 - metal::smoothstep(0.024, 0.066, aa_3)));
    metal::float3 afternoon = base_4 * metal::mix(metal::float3(1.16, 1.05, 0.94), metal::float3(0.491, 0.555, 0.714), shade_1);
    if (night == 0.0) {
        return afternoon;
    }
    float _e142 = lightPool(metal::float3(p_19.x, 0.0, p_19.y));
    metal::float3 evening = (base_4 * metal::float3(0.199, 0.302, 0.498)) + (_e142 * metal::float3(0.59, 0.294, 0.081));
    return metal::mix(afternoon, evening, night);
}

float townSun(
    metal::float3 p_20,
    metal::depth2d<float, metal::access::sample> villageDepth,
    metal::sampler shadowFilter
) {
    metal::float2 _e1 = sunTown(p_20);
    if (metal::any(metal::abs(_e1 - metal::float2(0.5)) > metal::float2(0.498))) {
        return 1.0;
    }
    float refDepth = 0.985 - (0.042 * (p_20.y + 0.062));
    metal::float2 offset_2 = metal::float2(0.00037, 0.00021);
    metal::float2 side_1 = metal::float2(-(offset_2.y), offset_2.x);
    float a_6 = villageDepth.sample_compare(shadowFilter, _e1 + offset_2, refDepth);
    float b_4 = villageDepth.sample_compare(shadowFilter, _e1 - offset_2, refDepth);
    float c_3 = villageDepth.sample_compare(shadowFilter, _e1 + side_1, refDepth);
    float d_6 = villageDepth.sample_compare(shadowFilter, _e1 - side_1, refDepth);
    return (((a_6 + b_4) + c_3) + d_6) * 0.25;
}

metal::float3 turf(
    metal::float2 world,
    metal::float2 uv_4,
    float ppm_2,
    constant Lens& camera,
    metal::depth2d<float, metal::access::sample> villageDepth,
    metal::depth2d<float, metal::access::sample> shadowMap,
    metal::sampler shadowFilter
) {
    metal::float2 p_21 = {};
    float shade_2 = {};
    metal::float3 day = {};
    metal::float3 dusk = {};
    bool local_68 = {};
    metal::float3 col_2 = {};
    float counter = 0.0;
    bool local_69 = {};
    bool local_70 = {};
    p_21 = world;
    float _e7 = camera.light.w;
    if (_e7 < -2.5) {
        float _e12 = streetX(world.x);
        p_21.x = _e12;
    }
    float night_2 = camera.frame.w;
    metal::float2 _e17 = p_21;
    metal::float2 a_7 = metal::abs(_e17);
    metal::float4 _e21 = camera.eye;
    float _e27 = camera.angle.y;
    float _e31 = camera.angle.x;
    float receding = metal::dot(world - _e21.xy, metal::float2(_e27, -(_e31)));
    float distanceWash = metal::smoothstep(1.0, 20.0, receding);
    float detail = metal::smoothstep(35.0, 130.0, ppm_2) * (1.0 - (0.84 * distanceWash));
    metal::float2 _e46 = p_21;
    float _e52 = hash(metal::floor(_e46 * metal::float2(34.0, 9.0)));
    float fine = _e52 - 0.5;
    float _e56 = p_21.x;
    float _e58 = p_21.y;
    float _e63 = p_21.y;
    float _e65 = p_21.x;
    float _e77 = noise((metal::float2(_e56 + (0.44 * _e58), _e63 - (0.21 * _e65)) * metal::float2(0.36, 0.42)) + metal::float2(12.56));
    float _e79 = p_21.x;
    float _e83 = p_21.y;
    float _e88 = p_21.y;
    float _e92 = p_21.x;
    float _e97 = noise(metal::float2((_e79 * 0.68) - (_e83 * 0.27), (_e88 * 1.4) + (_e92 * 0.08)));
    float _e99 = p_21.x;
    float _e101 = p_21.y;
    float _e106 = p_21.y;
    float _e108 = p_21.x;
    float _e117 = noise(metal::float2(_e99 - (0.32 * _e101), _e106 + (_e108 * 0.145)) * metal::float2(2.2, 4.42));
    float _e119 = p_21.x;
    float _e121 = p_21.y;
    float _e126 = p_21.y;
    float _e128 = p_21.x;
    float _e137 = noise(metal::float2(_e119 + (_e121 * 0.34), _e126 - (_e128 * 0.07)) * metal::float2(5.42, 6.2));
    metal::float2 brush_1 = metal::float2(_e97, _e77) * 0.716;
    float aa_4 = metal::clamp(4.5 / ppm_2, 0.012, 0.153);
    metal::float2 _e146 = p_21;
    float _e150 = camera.frame.x;
    float _e151 = breeze(_e146, _e150);
    float wind_1 = -0.31 * _e151;
    metal::float2 _e154 = p_21;
    float _e160 = frond((_e154 * metal::float2(4.0, 0.99)) + brush_1, aa_4, wind_1);
    float _e162 = p_21.x;
    float _e164 = p_21.y;
    float _e169 = p_21.y;
    float _e171 = p_21.x;
    float _e185 = frond((metal::float2(_e162 + (0.154 * _e164), _e169 - (0.063 * _e171)) * metal::float2(7.36, 1.76)) - brush_1, aa_4 * 1.27, wind_1 * 0.72);
    float strand = ((_e160 * 0.49) + (_e185 * 0.443)) + (fine * 0.081);
    float grain_3 = (0.14 + (detail * 0.86)) * strand;
    float streak = ((((_e117 - 0.5) * 0.139) + ((_e137 - 0.5) * 0.107)) + (0.077 * metal::smoothstep(0.57, 0.68, _e137))) - 0.029;
    float fleck = ((0.62 * streak) + (0.74 * grain_3)) + (0.014 * _e151);
    float glint_1 = metal::smoothstep(0.143, 0.325, _e160 + _e185) * detail;
    float mouth = metal::length((a_7 - metal::float2(25.0, 0.0)) * metal::float2(0.52, 0.29));
    float dust = (((_e77 * 0.49) + (_e97 * 0.328)) + (_e117 * 0.182)) + (streak * 0.28);
    float trample = dust + (0.396 * (1.0 - metal::smoothstep(0.0, 1.41, mouth)));
    float wear_1 = metal::smoothstep(0.747, 0.808, trample);
    float dry_1 = metal::smoothstep(0.254, 0.871, ((_e77 * 0.6) + (_e97 * 0.4)) + (fleck * 0.55));
    float glaze = metal::smoothstep(0.0, 0.22, fleck);
    metal::float3 bladesTint = (metal::float3(0.771, 0.751, 0.428) * (fleck - (0.035 * detail))) + (metal::float3(0.037, 0.019, 0.027) * glaze);
    metal::float3 spring = metal::mix(metal::float3(0.324, 0.538, 0.214), metal::float3(0.743, 0.764, 0.319), dry_1);
    metal::float3 ochre = metal::mix(metal::float3(0.873, 0.633, 0.397), metal::float3(1.0, 0.831, 0.565), _e117);
    metal::float3 lawn = metal::mix(spring + bladesTint, ochre + (0.53 * bladesTint), wear_1) + (metal::float3(0.192, 0.148, 0.071) * glint_1);
    metal::float3 deep = metal::mix(metal::float3(0.074, 0.18, 0.159), metal::float3(0.196, 0.322, 0.207), dry_1);
    metal::float3 moss = (metal::mix(deep, metal::float3(0.255, 0.226, 0.19), wear_1) + (metal::float3(0.241, 0.326, 0.241) * fleck)) + (metal::float3(0.032, 0.067, 0.036) * glint_1);
    float outside = metal::max(a_7.x - 26.25, a_7.y - 17.0);
    float drift_1 = ((((1.0 - _e97) * 0.629) + (_e117 * 0.356)) + (0.15 * metal::smoothstep(-4.0, 0.5, outside))) + 0.026;
    metal::float2 _e365 = p_21;
    metal::float2 _e372 = clover((_e365 * metal::float2(2.37, 0.925)) + metal::float2(_e97, _e77), drift_1, ppm_2);
    float petals = (_e372.x * (1.0 - wear_1)) * (0.41 + (0.59 * detail));
    float _e391 = clamp01_(_e372.y);
    metal::float3 cream = metal::mix(metal::float3(1.0, 1.0, 0.931), metal::float3(1.0, 0.845, 0.334), _e391);
    metal::float3 sunlit = metal::mix(lawn, cream, petals);
    metal::float3 under_1 = metal::mix(moss, cream * metal::float3(0.728, 0.819, 0.821), petals * 0.717);
    float _e403 = p_21.x;
    float post = (_e403 > 0.0) ? 26.25 : -26.25;
    float _e410 = p_21.x;
    float span_2 = _e410 - post;
    float _e413 = p_21.y;
    float castZ = metal::abs(_e413 - (0.564 * span_2));
    float upright = (metal::step(0.0, span_2) * metal::step(span_2, 3.9)) * (1.0 - metal::smoothstep(0.05, 0.102 + (0.019 * span_2), metal::abs(castZ - 3.72)));
    float _e436 = p_21.y;
    float bar = metal::step(metal::abs(_e436 - 2.2), 3.72) * (1.0 - metal::smoothstep(0.034, 0.185, metal::abs(span_2 - 3.9)));
    float _e452 = p_21.x;
    float _e454 = p_21.y;
    float _e457 = canopy(metal::float3(_e452, 0.049, _e454), camera);
    shade_2 = metal::max(metal::max(bar, upright) * 0.88, _e457);
    float _e464 = p_21.y;
    if (_e464 > 2.0) {
        float _e468 = p_21.x;
        float _e470 = p_21.y;
        float _e473 = townSun(metal::float3(_e468, 0.04, _e470), villageDepth, shadowFilter);
        float bough = 1.0 - _e473;
        float _e476 = shade_2;
        shade_2 = metal::max(_e476, 0.93 * bough);
    } else {
        float _e481 = p_21.y;
        if (_e481 < -6.0) {
            float _e485 = p_21.x;
            float _e487 = p_21.y;
            float _e490 = townSun(metal::float3(_e485, 0.011, _e487), villageDepth, shadowFilter);
            float shadows = 1.0 - _e490;
            float _e493 = shade_2;
            float _e494 = shade_2;
            float _e499 = p_21.y;
            shade_2 = metal::mix(_e493, metal::max(shadows, _e494 * 0.39), 1.0 - metal::smoothstep(-20.3, -14.2, _e499));
        }
    }
    float _e506 = shade_2;
    day = metal::mix(sunlit, under_1, _e506);
    metal::float3 _e509 = day;
    day = metal::mix(_e509, metal::float3(0.91, 0.792, 0.564), distanceWash * 0.167);
    float _e518 = p_21.y;
    float _e522 = p_21.x;
    float _e528 = sq(((_e518 + 1.36) + (_e522 * 0.142)) / 5.37);
    float beam = metal::exp(-(_e528));
    float _e532 = p_21.x;
    float _e536 = p_21.y;
    float zone = (metal::cos((0.504 * _e532) - (0.434 * _e536)) * 0.5) + 0.5;
    float _e558 = clamp01_((((0.326 + (0.37 * beam)) + (0.224 * zone)) + (0.19 * dry_1)) - (0.186 * _e457));
    metal::float3 darkGrass = metal::mix(metal::float3(0.048, 0.129, 0.159), metal::float3(0.241, 0.472, 0.352), _e558);
    dusk = metal::mix(darkGrass, metal::float3(0.337, 0.27, 0.263) + (_e558 * metal::float3(0.143, 0.146, 0.082)), wear_1);
    metal::float3 _e580 = dusk;
    dusk = _e580 + (((metal::float3(0.332, 0.49, 0.42) * fleck) + (metal::float3(0.041, 0.068, 0.049) * glint_1)) + (metal::float3(0.031, 0.045, 0.106) * distanceWash));
    metal::float3 _e599 = dusk;
    dusk = metal::mix(_e599, metal::float3(0.69, 0.747, 0.76), petals * 0.72);
    float edge_4 = metal::smoothstep(-0.39, -0.1, outside);
    metal::float2 _e610 = p_21;
    float _e619 = chalk(_e610 + metal::float2(fine * 0.025, (_e137 - 0.5) * 0.036));
    float _e632 = clamp01_(((0.76 + (fleck * 1.11)) + (0.14 * edge_4)) + (0.384 * (_e97 - 0.5)));
    float _e641 = shade_2;
    metal::float3 white_2 = metal::mix(metal::mix(metal::float3(1.0, 0.977, 0.835), metal::float3(0.602, 0.651, 0.593), _e641), metal::mix(metal::float3(0.486, 0.608, 0.675), metal::float3(0.821, 0.922, 0.954), _e558), night_2);
    if (night_2 > 0.0) {
        float _e658 = p_21.y;
        local_68 = _e658 < -15.0;
    } else {
        local_68 = false;
    }
    bool _e662 = local_68;
    if (_e662) {
        metal::float3 _e663 = dusk;
        float _e665 = p_21.x;
        float _e667 = p_21.y;
        float _e670 = lightPool(metal::float3(_e665, 0.0, _e667));
        dusk = _e663 + ((_e670 * metal::float3(0.46, 0.246, 0.054)) * ((0.663 + fleck) + (0.4 * _e97)));
    }
    metal::float3 _e683 = day;
    metal::float3 _e684 = dusk;
    col_2 = metal::mix(metal::mix(_e683, _e684, night_2), white_2, _e619 * _e632);
    float _e692 = camera.light.w;
    if (_e692 < -2.5) {
        float _e696 = p_21.x;
        float _e698 = p_21.y;
        float _e700 = bend(world.x, camera);
        metal::float2 paving = metal::float2(_e696, _e698 - _e700);
        float side_2 = metal::abs(paving.y + 18.38);
        float border = side_2 - 1.211;
        if (border < 0.06) {
            float edge_5 = metal::smoothstep(-0.016, 0.042, border + (fine * 0.022));
            float _e717 = shade_2;
            metal::float3 _e718 = pathStone(paving, _e717, fine, night_2, ppm_2);
            metal::float3 _e719 = col_2;
            col_2 = metal::mix(_e718, _e719, edge_5);
        }
    }
    float _e722 = castShade(world, false, fine, camera, shadowMap, shadowFilter);
    if (night_2 > 0.005) {
        float _e729 = castShade(world, true, -(fine), camera, shadowMap, shadowFilter);
        counter = _e729;
    }
    float _e730 = shade_2;
    float _e742 = counter;
    float power = 1.0 - ((1.0 - (_e722 * metal::mix(0.892 * (1.0 - (0.754 * _e730)), 0.58, night_2))) * (1.0 - ((night_2 * _e742) * 0.395)));
    metal::float3 _e751 = col_2;
    metal::float3 ambient = (_e751 * metal::float3(0.148, 0.268, 0.396)) + metal::float3(0.012, 0.017, 0.052);
    metal::float3 _e762 = col_2;
    col_2 = metal::mix(_e762, ambient, power);
    metal::float3 _e764 = col_2;
    float _e765 = contact(world, camera);
    col_2 = _e764 * (1.0 - (_e765 * 0.768));
    metal::float2 _e771 = p_21;
    metal::float3 _e772 = col_2;
    metal::float3 _e773 = pitchInk(_e771, _e772, camera);
    col_2 = _e773;
    float frame = metal::length(metal::float2(a_7.x - 26.25, a_7.y - 3.72));
    metal::float3 _e782 = col_2;
    col_2 = _e782 * (0.63 + (0.37 * metal::smoothstep(0.02, 0.58, frame)));
    float _e792 = p_21.x;
    float d_7 = (_e792 - post) - (metal::sign(post) * 1.76);
    float _e799 = p_21.y;
    float crossing = metal::abs(_e799 - (0.564 * d_7));
    if (d_7 > 0.02) {
        local_69 = d_7 < 3.18;
    } else {
        local_69 = false;
    }
    bool _e811 = local_69;
    if (_e811) {
        local_70 = crossing < 3.72;
    } else {
        local_70 = false;
    }
    bool _e817 = local_70;
    if (_e817) {
        metal::float2 grid = metal::abs(metal::fract(metal::float2(crossing * 4.167, d_7 * 3.437)) - metal::float2(0.5));
        float web = 1.0 - metal::smoothstep(0.01, 0.13 + (0.074 * d_7), metal::min(grid.x, grid.y));
        metal::float3 _e839 = col_2;
        float _e850 = shade_2;
        col_2 = _e839 * (1.0 - ((((web * 0.177) * (1.0 - night_2)) * (1.0 - (0.272 * d_7))) * (1.0 - _e850)));
    }
    float shelter = (metal::step(26.25, a_7.x) * metal::step(a_7.x, 28.01)) * metal::step(a_7.y, 3.72);
    metal::float3 _e868 = col_2;
    return _e868 * (1.0 - (shelter * 0.123));
}

metal::float3 pigment(
    metal::float2 p_22,
    constant Lens& camera,
    metal::texture2d<float, metal::access::sample> parkDay,
    metal::texture2d<float, metal::access::sample> parkNight,
    metal::sampler parkSampler
) {
    float night_3 = camera.frame.w;
    metal::float2 pt_1 = metal::clamp(p_22, metal::float2(0.0008), metal::float2(0.9992));
    if (night_3 == 0.0) {
        metal::float4 _e15 = parkDay.sample(parkSampler, pt_1, metal::level(0.0));
        return _e15.xyz;
    }
    if (night_3 == 1.0) {
        metal::float4 _e22 = parkNight.sample(parkSampler, pt_1, metal::level(0.0));
        return _e22.xyz;
    }
    metal::float4 _e27 = parkDay.sample(parkSampler, pt_1, metal::level(0.0));
    metal::float4 _e32 = parkNight.sample(parkSampler, pt_1, metal::level(0.0));
    return metal::mix(_e27.xyz, _e32.xyz, night_3);
}

metal::float3 lastLight(
    metal::float3 pos,
    constant Lens& camera
) {
    metal::float3 col_3 = {};
    metal::float4 eye_2 = camera.eye;
    float _e11 = camera.projection.z;
    float _e15 = camera.angle.y;
    float _e23 = camera.angle.x;
    metal::float3 origin_1 = metal::float3(eye_2.x, 0.0, eye_2.y) + (_e11 * metal::float3(-(_e15) * eye_2.w, eye_2.z, _e23 * eye_2.w));
    metal::float3 v_4 = metal::normalize(pos - origin_1);
    float a_8 = metal::atan2(v_4.x, -(v_4.z));
    float h_1 = metal::max(-0.1, v_4.y);
    float dist_1 = metal::length(metal::float2(a_8 - 0.443, h_1 - 0.153));
    float t_5 = camera.frame.x;
    metal::float2 pt_2 = metal::float2((a_8 * 5.4) + (0.014 * t_5), 16.0 * h_1);
    float _e56 = noise(pt_2);
    float _e61 = noise(pt_2 * 2.9);
    float _e67 = noise(pt_2 * 9.6);
    float _e73 = noise(pt_2 * 31.0);
    float n_1 = (((_e56 * 0.5) + (_e61 * 0.32)) + (_e67 * 0.13)) + (_e73 * 0.05);
    float arch = (h_1 - 0.097) - ((0.16 * (a_8 - 0.443)) * (a_8 - 0.443));
    col_3 = metal::mix(metal::float3(0.91, 0.265, 0.362), metal::float3(0.137, 0.249, 0.646), metal::smoothstep(0.0, 0.184, arch + (0.053 * (n_1 - 0.5))));
    metal::float3 _e105 = col_3;
    col_3 = metal::mix(_e105, metal::float3(0.019, 0.108, 0.382), metal::smoothstep(0.096, 0.439, h_1));
    metal::float3 _e114 = col_3;
    col_3 = metal::mix(_e114, metal::float3(0.006, 0.045, 0.221), metal::smoothstep(0.38, 0.82, h_1));
    float cover = metal::smoothstep(0.464, 0.534, n_1 + (0.074 * metal::sin((43.0 * arch) + (2.0 * n_1)))) * (1.0 - metal::smoothstep(0.19, 0.41, arch));
    metal::float3 bank_1 = metal::mix(metal::float3(0.92, 0.403, 0.394), metal::float3(0.117, 0.169, 0.493), metal::smoothstep(0.0, 0.2, arch + (0.31 * (n_1 - 0.41))));
    metal::float3 _e158 = col_3;
    col_3 = metal::mix(_e158, bank_1, 0.813 * cover);
    metal::float3 _e162 = col_3;
    col_3 = _e162 + ((metal::float3(0.99, 0.368, 0.111) * metal::exp(-(dist_1) * 5.8)) + (metal::float3(0.56, 0.31, 0.076) * metal::exp(-43.0 * dist_1)));
    metal::float2 star = metal::float2(a_8, metal::asin(h_1)) * 169.0;
    float _e187 = hash(metal::floor(star));
    metal::float3 _e188 = col_3;
    col_3 = _e188 + (((metal::float3(1.0, 0.891, 0.72) * metal::smoothstep(0.992, 1.0, _e187)) * metal::exp(-19.0 * metal::dot(metal::fract(star) - metal::float2(0.5), metal::fract(star) - metal::float2(0.5)))) * (0.61 + (0.37 * metal::sin((t_5 * 2.0) + (_e187 * 4200.0)))));
    metal::float3 _e222 = col_3;
    return metal::mix(_e222, metal::float3(1.0, 0.962, 0.658), 1.0 - metal::smoothstep(0.014, 0.0155, dist_1));
}

metal::float3 cloudLight(
    metal::float3 pos_1,
    constant Lens& camera,
    metal::texture2d<float, metal::access::sample> parkDay,
    metal::texture2d<float, metal::access::sample> parkNight,
    metal::sampler parkSampler
) {
    float _e4 = camera.light.w;
    if (_e4 == -1.5) {
        metal::float3 _e7 = lastLight(pos_1, camera);
        return _e7;
    }
    metal::float3 d_8 = metal::normalize(pos_1);
    float azimuth = metal::atan2(d_8.x, -(d_8.z));
    float horizon = 0.5 + (0.5 * metal::sin((azimuth * 4.1) + 0.7));
    float u = (368.0 + (428.0 * horizon)) / 2172.0;
    float v_5 = metal::max(2.0, 289.0 - (742.0 * d_8.y)) / 724.0;
    float moon = camera.frame.w;
    metal::float3 blue = metal::mix(metal::float3(0.184, 0.565, 0.882), metal::float3(0.059, 0.117, 0.32), moon);
    metal::float3 glow_1 = metal::mix(metal::float3(1.0, 0.843, 0.64), metal::float3(1.0, 0.384, 0.235), moon);
    metal::float3 _e63 = pigment(metal::float2(u, metal::clamp(v_5, 0.002, 0.388)), camera, parkDay, parkNight, parkSampler);
    metal::float3 sky = metal::mix(_e63, blue, metal::smoothstep(0.342, 0.45, d_8.y));
    metal::float3 horizonSky = metal::mix(sky, glow_1, 0.24 * (1.0 - metal::smoothstep(0.03, 0.2, d_8.y)));
    metal::float4 eye_3 = camera.eye;
    float _e87 = camera.light.w;
    metal::float2 anchor = (_e87 < -2.5) ? metal::float2(0.0) : eye_3.xy;
    float _e98 = camera.projection.z;
    float _e102 = camera.angle.y;
    float _e110 = camera.angle.x;
    metal::float3 origin_2 = metal::float3(anchor.x, 0.0, anchor.y) + (_e98 * metal::float3(-(_e102) * eye_3.w, eye_3.z, _e110 * eye_3.w));
    float separation = metal::length(metal::normalize(pos_1 - origin_2) - metal::float3(-0.7604781, 0.48748598, -0.42898765));
    float disc = (1.0 - metal::smoothstep(0.0041, 0.0052, separation)) * (1.0 - metal::smoothstep(0.0, 0.65, moon));
    return metal::mix(horizonSky, metal::float3(1.18, 1.11, 0.961), disc);
}

metal::float3 stone(
    metal::float3 p_23,
    metal::float3 base_2,
    uint kind
) {
    metal::float2 tile = {};
    bool asphalt = kind == 26u;
    bool brick = kind == 28u;
    metal::float2 span_3 = brick ? metal::float2(0.63, 0.3) : metal::float2(0.92, 0.58);
    metal::float2 face = brick ? metal::float2(p_23.x + p_23.z, p_23.y) : p_23.xz;
    tile = face / span_3;
    float _e24 = tile.x;
    float _e26 = tile.y;
    tile.x = _e24 + (0.45 * metal::floor(_e26));
    metal::float2 _e31 = tile;
    metal::float2 gap_2 = metal::abs(metal::fract(_e31) - metal::float2(0.5));
    float seam = metal::smoothstep(0.448, 0.495, metal::max(gap_2.x, gap_2.y));
    float _e54 = noise(((p_23.xz * 39.0) + metal::float2(0.1)) + metal::float2(p_23.y * 13.0));
    float _e59 = noise(face * metal::float2(0.62, 1.23));
    float _e64 = noise(face * 4.64);
    float mottled = ((_e59 * 0.52) + (_e64 * 0.22)) + (0.26 * _e54);
    metal::float3 clay = base_2 * (0.915 + (0.24 * mottled));
    if (asphalt) {
        float lip = 1.0 - metal::smoothstep(0.026, 0.223, metal::abs(p_23.z + 26.87));
        float lane_1 = p_23.x + (5.5 * metal::smoothstep(32.0, 72.0, -(p_23.z)));
        float rim_1 = 1.0 - metal::smoothstep(0.064, 0.115, metal::abs(metal::abs(lane_1) - 3.34));
        float paint_1 = (p_23.z < -27.0) ? metal::max(lip, rim_1) : lip;
        metal::float3 tar = (clay * (0.8 + (0.37 * mottled))) + metal::float3(0.053 * (_e54 - 0.5));
        metal::float3 strip = metal::mix(tar, metal::float3(0.97, 0.85, 0.65), (0.53 * paint_1) * metal::step(0.34, mottled));
        float hillCar = metal::max(metal::abs(lane_1 - 2.36) - 0.69, metal::abs(p_23.z + 44.0) - 1.52);
        float parked = metal::max(metal::abs(p_23.x - 8.0) - 1.58, metal::abs((p_23.z + 25.94) + (0.112 * (p_23.x - 8.0))) - 0.63);
        float contact_1 = 1.0 - metal::smoothstep(-0.2, 0.43, metal::min(hillCar, parked));
        return strip * metal::mix(metal::float3(1.0), metal::float3(0.41, 0.46, 0.52), contact_1);
    }
    metal::float2 _e174 = tile;
    float _e176 = hash(metal::floor(_e174));
    return clay * ((0.895 + (0.162 * _e176)) - (0.202 * seam));
}

metal::float3 spray(
    metal::float2 uv_5,
    float seed
) {
    bool local_71 = {};
    bool local_72 = {};
    metal::float2 x_8 = (uv_5 * 2.0) - metal::float2(1.0);
    metal::float2 q_8 = metal::float2((2.54 * x_8.x) + (0.57 * x_8.y), (2.27 * x_8.y) - (0.29 * x_8.x));
    metal::float2 cell_3 = metal::floor(q_8 + metal::float2(0.5));
    metal::float2 id_1 = cell_3 + metal::float2(seed);
    float _e28 = hash(id_1);
    float _e32 = hash(id_1 + metal::float2(31.0));
    metal::float2 stem = cell_3 + (0.52 * (metal::float2(_e28, _e32) - metal::float2(0.5)));
    metal::float2 local_82 = q_8 - stem;
    metal::float2 axis = metal::normalize(metal::float2(0.34 + _e28, _e32 - 0.44));
    metal::float2 pt_3 = metal::float2(metal::dot(local_82, axis), metal::dot(local_82, metal::float2(-(axis.y), axis.x)));
    metal::float2 a_9 = metal::abs(pt_3 + metal::float2((0.32 * pt_3.y) * (_e32 - 0.5), 0.21 * pt_3.x)) * metal::float2(0.88 + (_e32 * 0.28), 0.71 + (_e28 * 0.57));
    bool diag = (0.7071 * (a_9.x + a_9.y)) > metal::max(a_9.x, a_9.y);
    metal::float2 blade = diag ? (metal::float2(a_9.x + a_9.y, metal::abs(a_9.y - a_9.x)) * 0.7071) : metal::float2(metal::max(a_9.x, a_9.y), metal::min(a_9.x, a_9.y));
    float _e122 = hash(((id_1 + (metal::sign(pt_3) * metal::float2(7.0, 23.0))) + metal::float2(diag ? 3.7 : 0.0)) + metal::float2((a_9.x > a_9.y) ? 1.52 : 0.0));
    float scale = ((0.54 + (0.4 * _e32)) + (0.52 * _e122)) * (1.0 - (0.54 * metal::smoothstep(0.53, 0.98, metal::length(x_8))));
    metal::float2 wing_1 = blade / metal::float2(scale);
    float _e148 = sq(wing_1.x - 0.248);
    float halfWidth = (0.074 + (0.027 * _e28)) - (1.34 * _e148);
    if (metal::dot(x_8, x_8) > 0.984) {
        metal::discard_fragment();
    }
    if (!((wing_1.y > halfWidth))) {
        local_71 = _e122 < 0.095;
    } else {
        local_71 = true;
    }
    bool _e163 = local_71;
    if (_e163) {
        float stemLine = metal::abs((local_82.x * stem.y) - (local_82.y * stem.x));
        if (!((metal::dot(local_82, stem) > 0.01))) {
            local_72 = stemLine > 0.047;
        } else {
            local_72 = true;
        }
        bool _e181 = local_72;
        if (_e181) {
            metal::discard_fragment();
        }
        return metal::float3(0.11, 0.13, 0.15);
    }
    return metal::float3(_e32, _e122, (0.87 * metal::smoothstep(0.09, 0.4, wing_1.x)) + (0.13 * metal::step(wing_1.y, 0.016)));
}

metal::float3 awning(
    metal::float2 uv_6,
    float width,
    metal::float3 dye
) {
    float span_4 = metal::max(0.001, width * 32.0);
    metal::float2 ends = metal::float2(uv_6.x * 32.0) + (metal::float2(-0.5, 0.5) * span_4);
    metal::float2 wave_1 = metal::abs((metal::fract(ends * 0.5) * 2.0) - metal::float2(1.0));
    float ivory = 0.5 + (((0.5 * (wave_1.x - wave_1.y)) / span_4) * (1.0 - metal::smoothstep(0.35, 1.0, span_4)));
    float gb = metal::rint(uv_6.y * 65535.0);
    float g = metal::floor(gb / 256.0);
    metal::float3 cream_1 = metal::float3(255.0, g, gb - (g * 256.0)) / metal::float3(255.0);
    float _e54 = clamp01_(ivory);
    return metal::mix(dye, cream_1, _e54);
}

metal::float3 town(
    Facet i_2,
    metal::float3 normal,
    metal::float2 uvWidth,
    constant Lens& camera,
    metal::texture2d<float, metal::access::sample> parkDay,
    metal::texture2d<float, metal::access::sample> parkNight,
    metal::sampler parkSampler,
    metal::depth2d<float, metal::access::sample> villageDepth,
    metal::sampler shadowFilter
) {
    metal::float3 shoots = metal::float3(0.0);
    bool local_73 = {};
    metal::float3 base_3 = {};
    metal::float2 grain_2 = {};
    bool local_74 = {};
    bool local_75 = {};
    bool local_76 = {};
    metal::float3 lit_1 = {};
    metal::float3 day_1 = {};
    metal::float3 night_1 = {};
    bool local_77 = {};
    bool local_78 = {};
    bool local_79 = {};
    bool local_80 = {};
    metal::float3 p_25 = i_2.pos;
    uint k_1 = i_2.kind;
    float moon_1 = camera.frame.w;
    if (k_1 == 31u) {
        metal::float3 _e11 = cloudLight(p_25, camera, parkDay, parkNight, parkSampler);
        return _e11;
    }
    if (k_1 == 35u) {
        return metal::mix(i_2.tint.xyz, metal::float3(0.042, 0.057, 0.078), moon_1);
    }
    if (k_1 == 33u) {
        metal::float3 _e31 = spray(i_2.uv, i_2.tint.y * 91.0);
        shoots = _e31;
    }
    if (k_1 == 24u) {
        local_73 = i_2.uv.y > 0.5;
    } else {
        local_73 = false;
    }
    bool _e41 = local_73;
    if (_e41) {
        float _e49 = noise((p_25.xy + (0.67 * p_25.zz)) * 7.1);
        if (_e49 < 0.44) {
            metal::discard_fragment();
        }
    }
    bool far_1 = k_1 == 29u;
    float light = metal::dot(normal, metal::float3(-0.7604781, 0.48748598, -0.42898765));
    float _e62 = townSun(p_25 + (normal * 0.064), villageDepth, shadowFilter);
    float sun_2 = far_1 ? 1.0 : _e62;
    float edge_6 = metal::smoothstep(-0.22, 0.18, light);
    metal::float3 direct = metal::float3(1.19, 1.04, 0.834);
    metal::float3 fill_3 = metal::float3(0.601, 0.675, 0.781);
    base_3 = i_2.tint.xyz;
    if (k_1 == 36u) {
        metal::float3 _e83 = base_3;
        metal::float3 _e84 = awning(i_2.uv, uvWidth.x, _e83);
        base_3 = _e84;
    }
    grain_2 = metal::float2(i_2.pos.x - (i_2.pos.z * 0.315), i_2.pos.y + (i_2.pos.z * 0.736));
    if (k_1 == 20u) {
        local_74 = i_2.tint.w < 100.0;
    } else {
        local_74 = false;
    }
    bool _e106 = local_74;
    if (_e106) {
        local_75 = metal::abs(normal.x) > 0.8;
    } else {
        local_75 = false;
    }
    bool _e114 = local_75;
    if (_e114) {
        local_76 = metal::abs(normal.y) < 0.1;
    } else {
        local_76 = false;
    }
    bool _e122 = local_76;
    if (_e122) {
        grain_2 = p_25.zy;
    }
    metal::float2 _e124 = grain_2;
    float _e127 = noise(_e124 * 4.28);
    float _e136 = hash(metal::floor((p_25.xy * 42.0) + (p_25.zz * 21.0)));
    metal::float3 _e137 = base_3;
    metal::float3 tex = _e137 * ((0.941 + (0.11 * _e127)) + (0.063 * (_e136 - 0.5)));
    lit_1 = metal::mix(fill_3, direct, ((0.25 + (0.7 * edge_6)) * sun_2) + 0.05);
    metal::float3 _e157 = lit_1;
    day_1 = tex * _e157;
    night_1 = (tex * metal::float3(0.176, 0.292, 0.523)) + metal::float3(0.022, 0.027, 0.047);
    float halo = (metal::exp(-0.097 * metal::dot(p_25.xz - metal::float2(15.0, -30.0), p_25.xz - metal::float2(15.0, -30.0))) + metal::exp(-0.12 * metal::dot(p_25.xz - metal::float2(23.0, -31.0), p_25.xz - metal::float2(23.0, -31.0)))) + metal::exp(-0.087 * metal::dot(p_25.xz - metal::float2(-26.0, -30.0), p_25.xz - metal::float2(-26.0, -30.0)));
    float lamps = halo * (1.0 - metal::smoothstep(1.0, 4.86, i_2.pos.y));
    float _e222 = lightPool(p_25);
    if (k_1 == 21u) {
        metal::float3 _e226 = pigment(i_2.uv, camera, parkDay, parkNight, parkSampler);
        metal::float3 _e227 = base_3;
        metal::float3 painted = _e226 * _e227;
        return (painted * ((0.853 + (0.171 * sun_2)) + (0.031 * (_e136 - 0.5)))) + ((moon_1 * metal::float3(0.11, 0.045, 0.009)) * lamps);
    } else {
        if (k_1 == 22u) {
            night_1 = metal::float3(1.0, 0.748, 0.285) + metal::float3(0.21 * _e127);
        } else {
            if (k_1 == 23u) {
                float _e265 = noise((p_25.xz * 13.0) + (p_25.yy * 1.7));
                float _e278 = noise(metal::float2(((i_2.pos.x * 48.0) + (i_2.pos.z * 28.0)) + _e265, i_2.pos.y * 1.6));
                float stripe = (0.54 + (0.41 * _e265)) + (0.299 * _e278);
                metal::float3 _e286 = base_3;
                day_1 = (_e286 * stripe) * metal::mix(metal::float3(0.61, 0.678, 0.719), metal::float3(1.55, 1.33, 0.98), sun_2 * edge_6);
                metal::float3 _e299 = night_1;
                night_1 = _e299 * stripe;
            } else {
                if (!((k_1 == 24u))) {
                    local_77 = k_1 == 25u;
                } else {
                    local_77 = true;
                }
                bool _e309 = local_77;
                if (!(_e309)) {
                    local_78 = k_1 == 33u;
                } else {
                    local_78 = true;
                }
                bool _e316 = local_78;
                if (_e316) {
                    bool twig = k_1 == 33u;
                    bool flower_1 = k_1 == 25u;
                    metal::float2 axis_1 = (metal::abs(normal.y) > 0.69) ? (p_25.xz + (0.34 * p_25.yy)) : (p_25.xy + (0.41 * p_25.zz));
                    float _e338 = noise(axis_1 * 3.65);
                    float _e345 = noise((axis_1 * metal::float2(8.0, 12.0)) + metal::float2(_e338));
                    float _e349 = shoots.x;
                    float _e355 = shoots.y;
                    float turned = twig ? ((0.18 + (0.5 * _e349)) + (0.32 * _e355)) : i_2.uv.x;
                    float _e366 = shoots.x;
                    float _e370 = shoots.y;
                    float _e375 = shoots.z;
                    float pigmentKey = twig ? (((0.32 * _e366) + (0.51 * _e370)) + (0.17 * _e375)) : ((0.57 * _e338) + (0.43 * _e345));
                    float sunshaft = metal::smoothstep(0.58, 0.84, (0.71 * _e338) + (0.29 * _e345));
                    float sunlit_1 = ((0.41 * metal::max(sun_2, 0.71 * sunshaft)) + (0.19 * turned)) + (0.4 * pigmentKey);
                    float lightWash = metal::smoothstep(0.37, 0.72, sunlit_1);
                    float gilt = metal::smoothstep(0.77, 0.938, sunlit_1);
                    float glint_2 = (twig ? 0.75 : 0.28) * gilt;
                    metal::float3 _e409 = base_3;
                    metal::float3 deep_1 = (_e409 * metal::float3(0.42, 0.523, 0.47)) + metal::float3(0.016, 0.032, 0.042);
                    metal::float3 _e420 = base_3;
                    metal::float3 open_1 = (_e420 * metal::float3(1.0, 1.079, 0.838)) + metal::float3(0.029, 0.035, 0.027);
                    float _e440 = base_3.x;
                    float _e442 = base_3.y;
                    metal::float3 hue = (_e440 > _e442) ? metal::float3(1.0, 0.587, 0.126) : metal::float3(0.99, 0.866, 0.256);
                    metal::float3 litLeaf = metal::mix(metal::mix(deep_1, open_1, 0.87 * lightWash), hue, glint_2);
                    day_1 = litLeaf * ((0.68 + (0.51 * pigmentKey)) + (0.06 * _e136));
                    night_1 = ((litLeaf * metal::float3(0.117, 0.315, 0.425)) + metal::float3(0.017, 0.044, 0.092)) + (glint_2 * metal::float3(0.134, 0.197, 0.155));
                    if (flower_1) {
                        metal::float3 _e473 = base_3;
                        day_1 = _e473 * ((0.69 + (0.45 * sun_2)) + (0.2 * _e345));
                    }
                } else {
                    if (k_1 >= 26u) {
                        local_79 = k_1 <= 28u;
                    } else {
                        local_79 = false;
                    }
                    bool _e489 = local_79;
                    if (_e489) {
                        metal::float3 _e490 = base_3;
                        metal::float3 _e491 = stone(p_25, _e490, k_1);
                        base_3 = _e491;
                        metal::float3 _e492 = base_3;
                        day_1 = _e492 * metal::mix(metal::float3(0.529, 0.618, 0.751), direct, (0.15 + (0.85 * sun_2)) * (0.28 + (0.72 * edge_6)));
                        metal::float3 _e508 = base_3;
                        night_1 = (_e508 * metal::float3(0.204, 0.27, 0.427)) + metal::float3(0.024, 0.042, 0.088);
                    }
                }
            }
        }
    }
    metal::float3 _e519 = night_1;
    metal::float3 _e525 = base_3;
    night_1 = _e519 + ((metal::float3(0.851, 0.467, 0.119) * lamps) * (metal::float3(0.22) + (0.84 * _e525)));
    metal::float3 _e533 = night_1;
    metal::float3 _e539 = base_3;
    night_1 = _e533 + ((metal::float3(0.94, 0.543, 0.192) * _e222) * (metal::float3(0.191) + (0.93 * _e539)));
    if (k_1 == 26u) {
        float _e554 = camera.light.w;
        local_80 = _e554 >= -2.5;
    } else {
        local_80 = false;
    }
    bool _e558 = local_80;
    if (_e558) {
        float _e563 = camera.frame.x;
        float _e564 = trafficX(_e563);
        metal::float2 q_9 = metal::abs(p_25.xz - metal::float2(_e564 + 0.16, -24.09));
        float contact_2 = 1.0 - metal::smoothstep(0.0, 0.27, metal::length(metal::max(q_9 - metal::float2(1.45, 0.68), metal::float2(0.0))));
        metal::float3 _e584 = day_1;
        day_1 = _e584 * (1.0 - (0.63 * contact_2));
        metal::float3 _e590 = night_1;
        night_1 = _e590 * (1.0 - (0.45 * contact_2));
    }
    if (i_2.pos.z > 17.5) {
        float rim_2 = metal::smoothstep(0.26, 0.82, light) * metal::smoothstep(0.13, 0.87, i_2.pos.y);
        metal::float3 _e612 = base_3;
        day_1 = ((tex * metal::float3(0.519, 0.523, 0.585)) + ((_e612 * 0.224) * edge_6)) + (metal::float3(0.538, 0.364, 0.174) * rim_2);
        night_1 = (tex * metal::float3(0.232, 0.339, 0.483)) + (metal::float3(0.216, 0.42, 0.58) * rim_2);
        if (k_1 == 32u) {
            metal::float3 _e636 = day_1;
            day_1 = _e636 * (0.72 + (0.62 * metal::smoothstep(0.08, 0.273, i_2.pos.y)));
            metal::float3 _e646 = night_1;
            night_1 = _e646 * 0.96;
        }
    }
    float air = (0.03 + (0.29 * metal::smoothstep(31.0, 97.0, -(i_2.pos.z)))) + (0.37 * metal::smoothstep(84.0, 220.0, -(i_2.pos.z)));
    metal::float3 cloud = metal::mix(metal::float3(0.692, 0.796, 0.852), metal::float3(0.15, 0.218, 0.426), moon_1);
    metal::float3 _e675 = day_1;
    metal::float3 _e676 = night_1;
    return metal::mix(metal::mix(_e675, _e676, moon_1), cloud, air);
}

metal::float4 net(
    Facet i_3,
    metal::float2 uvWidth_1,
    constant Lens& camera
) {
    bool local_81 = {};
    metal::float2 density = (i_3.tint.w == 2.0) ? metal::float2(6.0, 11.0) : ((i_3.tint.w == 1.0) ? metal::float2(6.0, 31.0) : metal::float2(31.0, 11.0));
    metal::float2 line = i_3.uv * density;
    metal::float2 grid_1 = metal::abs(metal::fract(line + metal::float2(0.5)) - metal::float2(0.5));
    float _e34 = camera.impact.x;
    if (_e34 != 0.0) {
        float _e42 = camera.option.y;
        local_81 = _e42 > 0.5;
    } else {
        local_81 = false;
    }
    bool close = local_81;
    float _e50 = camera.option.x;
    float stress = close ? metal::smoothstep(0.0, 1.68, _e50) : 0.0;
    float thick_1 = close ? (0.02 + (0.006 * stress)) : 0.045;
    metal::float2 width_3 = metal::clamp((uvWidth_1 * density) * 0.62, metal::float2(0.002), metal::float2(0.137));
    metal::float2 wire = metal::float2(1.0) - metal::smoothstep(metal::float2(thick_1) - width_3, metal::float2(thick_1) + width_3, grid_1);
    float knots = 1.0 - metal::smoothstep(0.033, 0.062, metal::length(grid_1));
    float alpha = metal::max(metal::max(wire.x, wire.y), knots) * (close ? 0.97 : 0.78);
    if (alpha < 0.014) {
        metal::discard_fragment();
    }
    metal::float3 sun_3 = metal::mix(metal::float3(0.718, 0.635, 0.507), metal::float3(1.0, 0.97, 0.824), i_3.uv.y);
    float _e112 = camera.frame.w;
    float _e121 = camera.light.w;
    metal::float3 thread_ = (_e121 == -1.5) ? metal::float3(0.995, 0.682, 0.343) : metal::mix(sun_3, metal::float3(0.705, 0.779, 0.878), _e112);
    float _e136 = camera.impact.x;
    metal::float3 warmth = (_e136 < 0.0) ? metal::float3(1.0, 0.44, 0.08) : metal::float3(0.15, 0.77, 0.84);
    metal::float4 _e144 = camera.impact;
    float strain = stress * metal::exp(-(metal::length(i_3.pos.zy - _e144.yz)) * 1.09);
    float gild = metal::sin((line.x + line.y) * 22.0) * 0.036;
    metal::float3 col_4 = ((thread_ + (strain * ((0.36 * warmth) + metal::float3(0.26)))) + metal::float3(gild)) + metal::float3(0.21 * knots);
    return metal::float4(col_4 * alpha, alpha);
}

metal::float4 airborne(
    Facet i_4,
    constant Lens& camera
) {
    float key_2 = i_4.tint.w;
    float t_6 = camera.frame.x;
    float moon_2 = camera.frame.w;
    metal::float2 f_5 = (i_4.uv * 2.0) - metal::float2(1.0);
    float d_9 = metal::length(f_5);
    float phase_3 = 0.5 + (0.5 * metal::sin((key_2 * 2.61) + (t_6 * 1.733)));
    float blink = metal::smoothstep(0.08, 0.83, phase_3);
    if (naga_mod(naga_f2u32(key_2), 9u) == 0u) {
        float vein = f_5.y + (0.19 * (1.0 - (f_5.x * f_5.x)));
        float edge_7 = metal::abs(vein) - (0.52 - ((f_5.x * f_5.x) * 0.56));
        float alpha_1 = ((1.0 - metal::smoothstep(-0.13, 0.09, edge_7)) * (0.46 + (0.52 * blink))) * (1.0 - (0.74 * moon_2));
        metal::float3 c_4 = metal::mix(metal::float3(0.509, 0.571, 0.087), metal::float3(0.977, 0.827, 0.238), metal::smoothstep(-0.06, 0.08, vein));
        return metal::float4(c_4 * alpha_1, alpha_1);
    }
    float alpha_2 = ((0.58 * metal::exp((-(d_9) * d_9) * 17.0)) + (0.31 * metal::exp((-(d_9) * d_9) * 4.0))) * blink;
    return metal::float4(metal::mix(metal::float3(1.0, 0.971, 0.768), metal::float3(0.965, 1.0, 0.399), moon_2) * alpha_2, alpha_2);
}

metal::float4 leather(
    metal::float3 world_1,
    float ppm_3,
    constant Lens& camera
) {
    float first = {};
    float second = 0.0;
    int i_5 = 0;
    metal::float4 _e4 = camera.ball;
    metal::float3 n_2 = metal::normalize(world_1 - _e4.xyz);
    float _e11 = camera.angle.y;
    float _e16 = camera.angle.x;
    metal::float2 forward = metal::float2(-(_e11), _e16);
    float _e22 = camera.eye.w;
    float _e27 = camera.eye.z;
    float _e32 = camera.eye.w;
    metal::float3 eye_4 = metal::float3(forward.x * _e22, _e27, forward.y * _e32);
    float _e38 = camera.projection.z;
    float _e44 = camera.eye.x;
    float _e51 = camera.eye.y;
    metal::float3 face_1 = metal::normalize((eye_4 * _e38) - metal::float3(world_1.x - _e44, world_1.y, world_1.z - _e51));
    float _e67 = camera.frame.w;
    metal::float3 light_1 = metal::normalize(metal::mix(metal::float3(0.52, 0.81, 0.32), metal::float3(-0.37, 0.72, 0.65), _e67));
    float rim_3 = metal::max(0.0, metal::dot(n_2, face_1));
    float _e76 = camera.spin.x;
    float rx = metal::cos(_e76);
    float _e81 = camera.spin.x;
    float ry = metal::sin(_e81);
    float _e86 = camera.spin.y;
    float tz = metal::cos(_e86);
    float _e91 = camera.spin.y;
    float ty = metal::sin(_e91);
    metal::float4 _e96 = camera.angle;
    float _e104 = camera.eye.z;
    float _e109 = camera.eye.w;
    metal::float3 a_10 = metal::float3(metal::dot(n_2.xz, _e96.xy), (metal::dot(n_2.xz, forward) * _e104) - (_e109 * n_2.y), metal::dot(n_2, eye_4));
    metal::float3 v_6 = metal::float3((rx * a_10.x) + (ry * a_10.y), (rx * a_10.y) - (ry * a_10.x), a_10.z);
    metal::float3 b_5 = metal::float3(v_6.x, (v_6.y * tz) + (v_6.z * ty), (v_6.z * tz) - (v_6.y * ty));
    first = metal::abs(b_5.z);
    uint2 loop_bound_2 = uint2(4294967295u);
    for (; i_5 < 5; i_5 = as_type<int>(as_type<uint>(i_5) + as_type<uint>(1))) {
        if (metal::all(loop_bound_2 == uint2(0u))) { break; }
        loop_bound_2 -= uint2(loop_bound_2.y == 0u, 1u);
        {
            int _e149 = i_5;
            float angle = (static_cast<float>(_e149) * 1.2566371) + 0.24;
            float d_10 = metal::abs(metal::dot(b_5, metal::float3(0.8944272 * metal::cos(angle), 0.8944272 * metal::sin(angle), 0.4472136)));
            float _e165 = second;
            float _e166 = first;
            second = metal::max(_e165, metal::min(_e166, d_10));
            float _e169 = first;
            first = metal::max(_e169, d_10);
        }
    }
    float _e177 = camera.spin.z;
    float span_5 = ppm_3 * _e177;
    float aa_5 = metal::clamp(0.57 / span_5, 0.009, 0.125);
    float _e184 = second;
    float _e185 = first;
    float boundary = _e184 - (_e185 * 0.774116);
    float dark = 1.0 - metal::smoothstep(-(aa_5), aa_5, boundary);
    float _e195 = first;
    float _e196 = second;
    float seam_1 = (1.0 - metal::smoothstep(0.008, 0.012 + aa_5, metal::min(_e195 - _e196, metal::abs(boundary)))) * metal::smoothstep(13.0, 26.0, span_5);
    float key_3 = metal::dot(n_2, light_1);
    float _e220 = camera.frame.w;
    metal::float3 base_5 = metal::mix(metal::float3(0.76, 0.744, 0.725), metal::float3(0.56, 0.691, 0.807), _e220);
    float _e233 = camera.frame.w;
    metal::float3 sun_4 = metal::mix(metal::float3(1.0, 0.988, 0.93), metal::float3(0.9, 0.983, 1.0), _e233);
    metal::float3 shade_4 = metal::mix(base_5, sun_4, metal::smoothstep(-0.41, 0.3, key_3)) + metal::float3(0.075 * metal::max(0.0, key_3));
    float gloss = 0.13 * metal::pow(metal::max(0.0, metal::dot(n_2, metal::normalize(light_1 + face_1))), 31.0);
    metal::float3 panel = metal::mix(metal::float3(0.038, 0.057, 0.101), metal::float3(0.13, 0.16, 0.22), metal::max(0.0, key_3));
    metal::float3 c_5 = metal::mix(shade_4, panel, metal::max(dark, seam_1 * 0.65)) + metal::float3(gloss);
    float _e274 = camera.light.w;
    if (_e274 == -2.0) {
        float spark_1 = metal::dot(n_2, metal::float3(0.929, 0.374, 0.01));
        float lit_3 = metal::smoothstep(0.32, 0.91, spark_1);
        metal::float3 dusk_1 = metal::mix(c_5 * metal::float3(0.772, 0.682, 0.652), c_5 * metal::float3(1.11, 0.92, 0.762), lit_3);
        metal::float3 honey = metal::mix(metal::float3(1.0, 0.53, 0.106), metal::float3(1.0, 0.965, 0.84), metal::smoothstep(0.39, 0.78, spark_1));
        float glint_3 = metal::max(1.0 - metal::smoothstep(0.16, 0.23, rim_3), metal::smoothstep(0.72, 0.87, spark_1));
        return metal::float4(metal::mix(dusk_1, honey, glint_3), 1.0);
    }
    float edge_8 = metal::clamp(1.4 / span_5, 0.046, 0.3);
    return metal::float4(metal::mix(metal::float3(0.035, 0.053, 0.087), c_5, metal::smoothstep(edge_8 * 0.66, edge_8 * 1.47, rim_3 * rim_3)), 1.0);
}

metal::float2 grassLeaf(
    float id,
    float lane,
    float h,
    float count,
    float key,
    float skew,
    constant Lens& camera
) {
    metal::float3 r_3 = metal::fract(((metal::float3(0.748, 0.429, 0.157) * id) + (key * metal::float3(31.7, 13.4, 73.1))) * ((id + 4.73) + (3.22 * key)));
    float centre = ((id + 0.5) / count) - 0.5;
    float _e35 = sq(centre + skew);
    float height_4 = (0.46 + (0.54 * r_3.x)) * (1.0 - (1.22 * _e35));
    float f_6 = h / metal::max(height_4, 0.08);
    float d_11 = ((lane - id) - 0.5) - ((r_3.y - 0.5) * (0.43 + ((0.72 * f_6) * f_6)));
    float taper_2 = metal::max(0.0, 1.0 - (f_6 * f_6));
    float cap = metal::mix(taper_2 * taper_2, metal::sqrt(taper_2), r_3.z);
    float _e72 = sq(centre + skew);
    float _e81 = camera.eye.z;
    float foot = metal::max(0.0, ((0.24 * r_3.x) - 0.073) + (0.42 * _e72)) * metal::smoothstep(0.024, 0.24, _e81);
    float stalk = metal::smoothstep(foot, (foot + 0.076) + (0.18 * r_3.y), h);
    float width_4 = ((0.443 + (0.348 * r_3.z)) * cap) * (0.07 + (0.93 * stalk));
    return metal::float2(metal::min(metal::min(width_4 - metal::abs(d_11), height_4 - h), h - foot), r_3.z);
}

float focusWeight(
    Facet i_6,
    bool walking,
    constant Lens& camera
) {
    float _e5 = camera.projection.z;
    float relative = (_e5 * i_6.position.w) - 1.0;
    float near = metal::smoothstep(16.38, 19.18, i_6.pos.z) * metal::smoothstep(0.12, 0.81, relative);
    float _e27 = camera.spin.w;
    return walking ? metal::min(1.0, metal::abs(relative)) : ((_e27 < 0.0) ? (1.0 - (0.95 * near)) : 1.0);
}

struct arenaInput {
    metal::float3 vertex_ [[attribute(0)]];
    metal::float3 attr [[attribute(1)]];
    metal::float4 tint [[attribute(2)]];
};
struct arenaOutput {
    metal::float4 position [[position]];
    metal::float3 pos [[user(loc0), center_perspective]];
    metal::float2 uv [[user(loc1), center_perspective]];
    uint kind [[user(loc2), flat]];
    metal::float4 tint [[user(loc3), flat]];
    float streetShift [[user(loc4), flat]];
};
vertex arenaOutput arena(
  arenaInput varyings [[stage_in]]
, uint instance [[instance_id]]
, constant Lens& camera [[buffer(0)]]
) {
    const auto vertex_ = varyings.vertex_;
    const auto attr = varyings.attr;
    const auto tint = varyings.tint;
    Facet _e4 = projectWorld(instance, vertex_, attr, tint, camera);
    const auto _tmp = _e4;
    return arenaOutput { _tmp.position, _tmp.pos, _tmp.uv, _tmp.kind, _tmp.tint, _tmp.streetShift };
}


struct districtInput {
    metal::float3 p [[attribute(0)]];
    metal::float2 uv [[attribute(1)]];
    metal::float4 c [[attribute(2)]];
};
struct districtOutput {
    metal::float4 position [[position]];
    metal::float3 pos [[user(loc0), center_perspective]];
    metal::float2 uv [[user(loc1), center_perspective]];
    uint kind [[user(loc2), flat]];
    metal::float4 tint [[user(loc3), flat]];
    float streetShift [[user(loc4), flat]];
};
vertex districtOutput district(
  districtInput varyings_1 [[stage_in]]
, uint instance_1 [[instance_id]]
, constant Lens& camera [[buffer(0)]]
) {
    const auto p = varyings_1.p;
    const auto uv = varyings_1.uv;
    const auto c = varyings_1.c;
    float tag = metal::rint(c.w * 255.0);
    float kind_2 = (tag >= 100.0) ? 20.0 : tag;
    Facet _e15 = projectWorld(instance_1, p, metal::float3(uv, kind_2), metal::float4(c.xyz, tag), camera);
    const auto _tmp_1 = _e15;
    return districtOutput { _tmp_1.position, _tmp_1.pos, _tmp_1.uv, _tmp_1.kind, _tmp_1.tint, _tmp_1.streetShift };
}

uint naga_div(uint lhs, uint rhs) {
    return lhs / metal::select(rhs, 1u, rhs == 0u);
}


struct meadowVertexInput {
    uint corner [[attribute(0)]];
    uint origin [[attribute(1)]];
};
struct meadowVertexOutput {
    metal::float4 position [[position]];
    metal::float3 pos [[user(loc0), center_perspective]];
    metal::float2 uv [[user(loc1), center_perspective]];
    uint kind [[user(loc2), flat]];
    metal::float4 tint [[user(loc3), flat]];
    float streetShift [[user(loc4), flat]];
};
vertex meadowVertexOutput meadowVertex(
  meadowVertexInput varyings_2 [[stage_in]]
, constant Lens& camera [[buffer(0)]]
, metal::depth2d<float, metal::access::sample> villageDepth [[texture(3)]]
, metal::depth2d<float, metal::access::sample> shadowMap [[texture(0)]]
) {
    const auto corner = varyings_2.corner;
    const auto origin = varyings_2.origin;
    float x = {};
    float localX = {};
    bool local = {};
    bool local_1 = {};
    bool local_2 = {};
    bool local_3 = {};
    bool local_4 = {};
    bool local_5 = {};
    bool local_6 = {};
    bool local_7 = {};
    float cut = {};
    bool local_8 = {};
    bool local_9 = {};
    metal::float3 root = {};
    metal::float2 press = metal::float2(0.0);
    float weight = 0.0;
    uint j = 0u;
    bool local_10 = {};
    metal::float3 point = {};
    bool local_11 = {};
    bool local_12 = {};
    metal::float3 p_1 = {};
    float sun = {};
    bool local_13 = {};
    uint instance_3 = origin + (corner >> 2u);
    metal::float2 attr_2 = metal::float2(static_cast<float>(corner & 1u), static_cast<float>((corner >> 1u) & 1u));
    metal::float4 eye_5 = camera.eye;
    metal::float4 lens_2 = camera.projection;
    float t_7 = camera.frame.x;
    float _e27 = camera.light.w;
    bool walking_2 = _e27 < -2.5;
    Facet skip = Facet {metal::float4(0.0, 0.0, 2.0, 1.0), metal::float3(0.0), attr_2, 14u, {}, metal::float4(0.0), 0.0};
    if (instance_3 >= 69760u) {
        const auto _tmp_2 = skip;
        return meadowVertexOutput { _tmp_2.position, _tmp_2.pos, _tmp_2.uv, _tmp_2.kind, _tmp_2.tint, _tmp_2.streetShift };
    }
    bool hedge = instance_3 < 7680u;
    uint index = hedge ? instance_3 : (instance_3 - 7680u);
    metal::float2 cell_4 = metal::float2(static_cast<float>(naga_mod(index, 320u)), static_cast<float>(naga_div(index, 320u)));
    float _e59 = hash(cell_4 + metal::float2(1.19));
    float _e63 = hash(cell_4 + metal::float2(0.78));
    float _e67 = hash(cell_4 + metal::float2(31.93));
    float _e71 = hash(cell_4 + metal::float2(7.71));
    x = (((cell_4.x + _e59) + (0.94 * (_e67 - 0.5))) * 0.196) - 31.36;
    float z_1 = (((cell_4.y + _e63) + (0.91 * (_e71 - 0.5))) * (hedge ? 0.174 : 0.196)) - (hedge ? 22.78 : 18.6);
    float _e99 = x;
    localX = _e99;
    if (walking_2) {
        float _e101 = x;
        float _e102 = streetX(_e101);
        localX = _e102;
        float _e109 = x;
        float _e117 = x;
        x = ((eye_5.x + 5.0) - (30.0 * metal::fract(((eye_5.x + 5.0) - _e109) / 30.0))) - ((_e117 > 0.0) ? 30.0 : 0.0);
    }
    float _e124 = x;
    metal::float2 offset_3 = metal::float2(_e124, z_1) - eye_5.xy;
    float _e133 = camera.angle.y;
    float _e138 = camera.angle.x;
    float depth_2 = lens_2.z - (eye_5.w * metal::dot(offset_3, metal::float2(-(_e133), _e138)));
    if (!((depth_2 < 0.3))) {
        metal::float4 _e150 = camera.angle;
        local = (metal::abs(metal::dot(offset_3, _e150.xy)) * lens_2.x) > (depth_2 + (1.5 * lens_2.x));
    } else {
        local = true;
    }
    bool _e162 = local;
    if (!(_e162)) {
        if (walking_2) {
            float _e170 = x;
            float _e171 = bend(_e170, camera);
            local_2 = metal::abs((z_1 + 18.38) - _e171) < 1.265;
        } else {
            local_2 = false;
        }
        bool _e177 = local_2;
        local_1 = _e177;
    } else {
        local_1 = true;
    }
    bool _e179 = local_1;
    if (_e179) {
        const auto _tmp_3 = skip;
        return meadowVertexOutput { _tmp_3.position, _tmp_3.pos, _tmp_3.uv, _tmp_3.kind, _tmp_3.tint, _tmp_3.streetShift };
    }
    float _e180 = localX;
    metal::float2 site = metal::float2(_e180, z_1);
    float _e185 = localX;
    float margin = metal::smoothstep(-2.0, 0.64, metal::max(metal::abs(z_1) - 17.0, metal::abs(_e185) - 26.25));
    float _e200 = leafMass((site * metal::float2(0.33, 0.43)) + metal::float2(27.0));
    float _e207 = leafMass((site * metal::float2(1.23, 1.41)) + metal::float2(_e200));
    float lush = metal::smoothstep(0.22, 0.81, (0.64 * _e207) + (0.36 * _e200));
    float _e223 = leafMass((site * metal::float2(0.51, 0.63)) + metal::float2(13.31));
    float tall = metal::smoothstep(0.49, 0.83, _e223 + (0.13 * margin));
    if (_e59 < (0.116 + (0.19 * margin))) {
        local_3 = _e207 > (0.758 - (0.14 * margin));
    } else {
        local_3 = false;
    }
    bool flower_2 = local_3;
    if (!(flower_2)) {
        local_4 = _e63 < ((0.081 + (0.52 * tall)) + (0.17 * margin));
    } else {
        local_4 = false;
    }
    bool reed = local_4;
    if (reed) {
        local_5 = _e59 < (0.14 + (0.21 * margin));
    } else {
        local_5 = false;
    }
    bool _e265 = local_5;
    if (_e265) {
        local_6 = _e223 > 0.54;
    } else {
        local_6 = false;
    }
    bool oat = local_6;
    if (!(reed)) {
        local_7 = flower_2;
    } else {
        local_7 = true;
    }
    bool _e281 = local_7;
    float reach_1 = ((0.46 * tall) + (0.32 * margin)) + (0.22 * (_e281 ? 1.0 : 0.0));
    float lag = (0.035 + (0.16 * reach_1)) + (0.078 * _e67);
    float _e296 = breeze(site, t_7 - lag);
    float air_1 = _e296 + (0.115 * metal::sin(((t_7 * (3.37 + (0.72 * _e59))) + (_e67 * 19.0)) + z_1));
    float goal = metal::length((metal::abs(site) - metal::float2(25.0, 0.0)) * metal::float2(0.52, 0.29));
    float _e320 = chalk(site);
    cut = (metal::mix(0.154, 0.252, margin) * (((0.344 + (0.48 * _e67)) + (0.67 * lush)) + (0.28 * tall))) * metal::mix(0.24, 1.0, metal::smoothstep(0.43, 1.48, goal));
    float _e343 = localX;
    if (metal::abs(_e343) > 25.7) {
        local_8 = !(walking_2);
    } else {
        local_8 = false;
    }
    bool _e351 = local_8;
    if (_e351) {
        if (!((z_1 > 0.0))) {
            float _e360 = camera.light.z;
            local_9 = _e360 > 6.0;
        } else {
            local_9 = true;
        }
        bool _e364 = local_9;
        float run = _e364 ? 1.18 : 0.39;
        metal::float2 strip_1 = metal::abs(site) - metal::float2(26.25, 4.15);
        metal::float2 delta_2 = strip_1 - metal::float2(metal::clamp(strip_1.x, 0.31, run), 0.0);
        float _e379 = cut;
        cut = _e379 * metal::mix(0.14, 1.0, metal::smoothstep(0.14, 0.51, metal::length(delta_2) + (0.06 * (_e67 - 0.5))));
    }
    float _e393 = x;
    root = metal::float3(_e393, 0.0, z_1);
    float blade_1 = attr_2.y;
    float _e407 = camera.contacts.x;
    metal::float3 _e409 = root;
    bool _e411 = nearBoots(_e409.xz, camera);
    uint feet = _e411 ? naga_f2u32(_e407) : 0u;
    uint2 loop_bound_3 = uint2(4294967295u);
    bool loop_init_1 = true;
    while(true) {
        if (metal::all(loop_bound_3 == uint2(0u))) { break; }
        loop_bound_3 -= uint2(loop_bound_3.y == 0u, 1u);
        if (!loop_init_1) {
            uint _e489 = j;
            j = _e489 + 1u;
        }
        loop_init_1 = false;
        uint _e415 = j;
        if (_e415 <= feet) {
            local_10 = blade_1 > 0.5;
        } else {
            local_10 = false;
        }
        bool _e422 = local_10;
        if (_e422) {
        } else {
            break;
        }
        {
            metal::float4 _e425 = camera.ball;
            float _e430 = camera.spin.z;
            point = _e425.xzy - metal::float3(0.0, 0.0, _e430);
            uint _e436 = j;
            if (_e436 < feet) {
                uint _e440 = j;
                metal::float4 _e442 = camera.boots.inner[metal::min(unsigned(_e440), 15u)];
                point = _e442.xyz;
            }
            metal::float3 _e444 = root;
            metal::float3 _e446 = point;
            metal::float2 v_7 = _e444.xz - _e446.xy;
            float d_12 = metal::dot(v_7, v_7);
            if (d_12 < 0.29) {
                float _e455 = point.z;
                local_11 = _e455 < 0.29;
            } else {
                local_11 = false;
            }
            bool _e459 = local_11;
            if (_e459) {
                float _e463 = point.z;
                local_12 = _e463 > -1.0;
            } else {
                local_12 = false;
            }
            bool _e467 = local_12;
            if (_e467) {
                uint _e468 = j;
                float _e478 = point.z;
                float push = (1.0 - metal::smoothstep(0.011, (_e468 == feet) ? 0.288 : 0.172, d_12)) * (1.0 - metal::smoothstep(0.02, 0.29, _e478));
                float _e485 = weight;
                if (push > _e485) {
                    press = v_7 * push;
                    weight = push;
                }
            }
        }
    }
    float _e491 = cut;
    float tip = (_e491 * (flower_2 ? (1.18 + (0.46 * _e63)) : (reed ? (1.22 + (0.48 * _e67)) : 1.21))) * metal::mix(1.0, 0.79, metal::smoothstep(0.25, 0.69, lens_2.y / lens_2.z));
    float _e514 = cut;
    float _e522 = cut;
    float width_5 = flower_2 ? (0.58 * tip) : (reed ? (0.14 + (0.86 * _e522)) : (0.186 + (_e514 * (0.77 + (1.39 * _e59)))));
    float bendAmount = (((0.38 + (0.34 * reach_1)) + (0.09 * _e59)) * air_1) * (1.0 - (0.58 * _e320));
    metal::float4 _e546 = camera.angle;
    float bendView = metal::dot(_e546.xy, metal::float2(0.96, 0.32));
    float _e558 = weight;
    float lean_1 = (tip * ((((_e71 - 0.51) * 0.54) + 0.065) + (bendAmount * (1.0 - _e558)))) * blade_1;
    float height_5 = tip * (1.0 - ((0.39 * bendAmount) * bendAmount));
    float shift_1 = (((0.69 * bendAmount) * bendView) * tip) / width_5;
    metal::float4 _e578 = camera.angle;
    float _e583 = camera.angle.y;
    float _e588 = camera.angle.x;
    metal::float2 axis_2 = _e578.xy + (metal::float2(-(_e583), _e588) * ((_e63 - 0.5) * 1.12));
    metal::float2 across_1 = (axis_2 * (attr_2.x - 0.5)) * width_5;
    metal::float3 _e601 = root;
    metal::float2 _e607 = press;
    metal::float2 q_10 = ((_e601.xz + across_1) + ((lean_1 * axis_2) * bendView)) + ((_e607 * blade_1) * 0.62);
    float _e613 = weight;
    p_1 = metal::float3(q_10.x, (((height_5 * (1.0 - (0.89 * _e613))) * (1.0 - (0.35 * _e320))) * blade_1) - 0.004, q_10.y);
    if (walking_2) {
        float _e631 = p_1.y;
        float _e632 = x;
        float _e633 = rise(_e632, z_1, camera);
        p_1.y = _e631 + _e633;
    }
    float _e635 = localX;
    float _e638 = canopy(metal::float3(_e635, 0.049, z_1), camera);
    float pigment_1 = metal::clamp(((((0.075 + (0.097 * _e71)) + (0.27 * lush)) + (0.547 * _e200)) + (0.014 * air_1)) + (0.074 * tall), 0.0, 1.0);
    metal::float3 light_2 = metal::mix(metal::float3(0.3, 0.512, 0.178), metal::float3(0.856, 0.892, 0.387), pigment_1) + (metal::float3(0.117, 0.023, 0.035) * (_e223 - 0.45));
    metal::float3 dark_1 = metal::mix(metal::float3(0.058, 0.17, 0.163), metal::float3(0.319, 0.496, 0.287), pigment_1);
    float _e686 = localX;
    float _e692 = sq(((z_1 + 1.36) + (_e686 * 0.142)) / 5.37);
    float _e697 = localX;
    float pool = (0.27 * metal::exp(-(_e692))) + (0.14 * metal::cos((0.504 * _e697) - (0.434 * z_1)));
    metal::float3 evening_1 = metal::mix(metal::float3(0.047, 0.135, 0.176), metal::float3(0.29, 0.545, 0.392), metal::clamp(((0.16 + (0.62 * pigment_1)) + pool) - (0.12 * _e638), 0.0, 1.0));
    float _e738 = camera.frame.w;
    metal::float3 chalkColor = metal::mix(metal::float3(1.0, 0.983, 0.872), metal::float3(0.699, 0.753, 0.651), metal::max(_e738, _e638));
    float _e745 = camera.frame.w;
    metal::float3 tintRoot = metal::mix(metal::mix(light_2, dark_1, _e638), evening_1, _e745);
    float typeId = reed ? (oat ? 6.0 : 4.0) : (flower_2 ? 2.0 : 0.0);
    metal::float3 dye_2 = metal::mix(tintRoot, chalkColor, _e320 * 0.17);
    metal::float3 _e757 = root;
    float _e760 = tuftLight(_e757.xz, false, camera, shadowMap);
    sun = _e760;
    float _e765 = camera.frame.w;
    if (_e765 > 0.005) {
        float _e768 = sun;
        metal::float3 _e769 = root;
        float _e772 = tuftLight(_e769.xz, true, camera, shadowMap);
        sun = _e768 * (0.59 + (0.41 * _e772));
    }
    if (!((z_1 > 2.0))) {
        local_13 = z_1 < -10.0;
    } else {
        local_13 = true;
    }
    bool _e786 = local_13;
    if (_e786) {
        float _e788 = localX;
        metal::float2 _e791 = sunTown(metal::float3(_e788, 0.055, z_1));
        float _e793 = meadowVisibility(villageDepth, _e791, 0.98);
        float _e801 = camera.frame.w;
        float exposed = metal::smoothstep(0.39, 0.71, dye_2.y) * (1.0 - _e801);
        float _e805 = sun;
        sun = _e805 * (1.0 - (((1.0 - _e793) * 0.91) * exposed));
    }
    float _e820 = sun;
    metal::float4 material_1 = metal::float4(dye_2 * metal::mix(metal::float3(0.29, 0.44, 0.57), metal::float3(1.0), _e820), metal::fract((3.23 * _e67) + (0.59 * _e71)) + typeId);
    float _e832 = root.x;
    float _e836 = root.z;
    root = metal::float3(_e832 + across_1.x, 0.0, _e836 + across_1.y);
    metal::float3 _e841 = p_1;
    float _e846 = p_1.y;
    metal::float4 _e847 = projectPoint(_e841.xz - eye_5.xy, _e846, camera);
    metal::float3 _e848 = root;
    const auto _tmp_4 = Facet {_e847, _e848, attr_2, 14u, {}, material_1, shift_1};
    return meadowVertexOutput { _tmp_4.position, _tmp_4.pos, _tmp_4.uv, _tmp_4.kind, _tmp_4.tint, _tmp_4.streetShift };
}


struct townDepthInput {
    metal::float3 position [[attribute(0)]];
    metal::float4 packed [[attribute(2)]];
};
struct townDepthOutput {
    metal::float4 member_3 [[position]];
};
vertex townDepthOutput townDepth(
  townDepthInput varyings_3 [[stage_in]]
) {
    const auto position = varyings_3.position;
    const auto packed = varyings_3.packed;
    bool local_14 = {};
    metal::float2 _e2 = sunTown(position);
    float tag_1 = metal::rint(packed.w * 255.0);
    if (tag_1 > 28.5) {
        local_14 = tag_1 < 100.0;
    } else {
        local_14 = false;
    }
    bool _e19 = local_14;
    float z_2 = _e19 ? 1.2 : (0.985 - (0.042 * position.y));
    return townDepthOutput { metal::float4((_e2.x * 2.0) - 1.0, 1.0 - (_e2.y * 2.0), z_2, 1.0) };
}


struct meadowShadeInput {
    metal::float3 pos_2 [[user(loc0), center_perspective]];
    metal::float2 uv_7 [[user(loc1), center_perspective]];
    uint kind_1 [[user(loc2), flat]];
    metal::float4 tint_3 [[user(loc3), flat]];
    float streetShift [[user(loc4), flat]];
};
struct meadowShadeOutput {
    metal::float4 member_4 [[color(0)]];
};
fragment meadowShadeOutput meadowShade(
  meadowShadeInput varyings_4 [[stage_in]]
, metal::float4 position_1 [[position]]
, constant Lens& camera [[buffer(0)]]
) {
    const Facet i = { position_1, varyings_4.pos_2, varyings_4.uv_7, varyings_4.kind_1, {}, varyings_4.tint_3, varyings_4.streetShift };
    bool local_15 = {};
    bool pollen = false;
    float lit = 1.0;
    float rootKey = {};
    bool local_16 = {};
    bool local_17 = {};
    bool local_18 = {};
    bool local_19 = {};
    metal::float3 foliage = {};
    bool local_20 = {};
    metal::float4 _e5 = camera.frame;
    metal::float2 uv_8 = i.position.xy / _e5.yz;
    float _e11 = camera.light.w;
    bool walking_3 = _e11 < -2.5;
    float _e14 = focusWeight(i, walking_3, camera);
    float moon_3 = camera.frame.w;
    float h_2 = i.uv.y;
    float seed_2 = metal::fract(i.tint.w);
    if (i.tint.w > 1.0) {
        local_15 = i.tint.w < 3.0;
    } else {
        local_15 = false;
    }
    bool flower_3 = local_15;
    float x_9 = (i.uv.x - 0.5) + (((i.streetShift * h_2) * (1.0 - h_2)) * (flower_3 ? 0.63 : 1.0));
    bool reed_1 = i.tint.w > 3.0;
    bool oat_1 = i.tint.w > 5.0;
    float u_1 = x_9 * ((seed_2 > 0.5) ? -1.0 : 1.0);
    float lean_2 = metal::fract(seed_2 * 2.0) - 0.5;
    float low = metal::abs(u_1);
    float s_2 = u_1 + (((lean_2 * h_2) * h_2) * 0.17);
    rootKey = seed_2;
    if (reed_1) {
        float ridge = s_2 + (((0.13 - (0.19 * seed_2)) * h_2) * h_2);
        float fork_1 = metal::smoothstep(0.0, 0.16 + (0.19 * seed_2), h_2);
        float side_3 = (metal::abs(ridge) - (0.048 * fork_1)) - (((0.046 + (0.18 * seed_2)) * h_2) * h_2);
        float outer = (metal::abs(ridge - ((0.115 * lean_2) * h_2)) - (0.125 * fork_1)) - (((0.14 + (0.22 * seed_2)) * h_2) * h_2);
        float spine = metal::abs(ridge) - ((0.014 + (0.019 * fork_1)) * (1.0 - h_2));
        float branch = metal::abs(side_3) - ((0.061 * fork_1) * ((0.86 - h_2) + ((1.04 * s_2) * lean_2)));
        float lateral = metal::abs(outer) - ((0.064 * fork_1) * ((0.722 - h_2) - ((0.63 * s_2) * lean_2)));
        if (oat_1) {
            local_16 = metal::length(metal::float2(ridge, (h_2 - 0.878) * 0.396)) < 0.044;
        } else {
            local_16 = false;
        }
        bool _e161 = local_16;
        pollen = _e161;
        bool _e162 = pollen;
        if (!(_e162)) {
            local_17 = metal::min(spine, metal::min(branch, lateral)) > 0.0;
        } else {
            local_17 = false;
        }
        bool _e171 = local_17;
        if (_e171) {
            metal::discard_fragment();
        }
        lit = (spine < 0.0) ? 1.14 : 1.03;
    } else {
        if (!(flower_3)) {
            float choice = metal::fract(73.19 * seed_2);
            float count_1 = 10.0 + metal::floor(11.0 * choice);
            float bow = metal::fract(11.63 * seed_2) - 0.5;
            float shape = ((u_1 + (((bow * 0.52) * h_2) * h_2)) + (((lean_2 * h_2) * (1.0 - h_2)) * 0.41)) / ((0.72 + (0.29 * h_2)) + (0.19 * lean_2));
            float at = (shape + 0.5) * count_1;
            float id_2 = metal::floor(at - 0.5);
            metal::float2 _e219 = grassLeaf(id_2, at, h_2, count_1, seed_2, lean_2 * 0.36, camera);
            metal::float2 _e224 = grassLeaf(id_2 + 1.0, at, h_2, count_1, seed_2, lean_2 * 0.36, camera);
            metal::float2 leaf_1 = (_e224.x > _e219.x) ? _e224 : _e219;
            float _e236 = sq(shape + (0.18 * lean_2));
            float mass = (0.362 + (0.17 * choice)) - (0.86 * _e236);
            if (!((metal::abs(shape) > 0.5))) {
                local_18 = low > 0.48;
            } else {
                local_18 = true;
            }
            bool _e249 = local_18;
            if (!(_e249)) {
                local_19 = leaf_1.x < 0.0;
            } else {
                local_19 = true;
            }
            bool _e257 = local_19;
            if (_e257) {
                metal::discard_fragment();
            }
            lit = ((0.945 + (0.083 * leaf_1.y)) + (0.06 * metal::smoothstep(mass - 0.18, mass + 0.35, h_2))) - (0.062 * low);
            rootKey = leaf_1.y;
        }
    }
    metal::float2 base_6 = i.pos.xz;
    foliage = i.tint.xyz;
    if (flower_3) {
        metal::float2 q_11 = metal::float2(x_9, (h_2 - 0.755) * 1.43);
        float r_4 = metal::length(q_11);
        if (r_4 < ((0.131 + (0.036 * seed_2)) + (0.037 * metal::sin((5.0 * metal::atan2(q_11.y, q_11.x)) + (seed_2 * 6.28))))) {
            metal::float3 white_3 = (seed_2 < 0.29) ? metal::float3(1.0, 0.802, 0.218) : metal::mix(metal::float3(1.0, 0.984, 0.817), metal::float3(0.816, 0.761, 1.0), metal::step(0.89, seed_2));
            float _e322 = foliage.y;
            float light_3 = 0.43 + (0.66 * metal::smoothstep(0.17, 0.6, _e322));
            metal::float3 head = (r_4 < 0.075) ? metal::float3(1.0, 0.686, 0.163) : white_3;
            return meadowShadeOutput { metal::float4(head * light_3, _e14) };
        }
        if (!((h_2 > 0.75))) {
            local_20 = metal::abs(x_9) > 0.023;
        } else {
            local_20 = true;
        }
        bool _e348 = local_20;
        if (_e348) {
            metal::discard_fragment();
        }
        metal::float3 _e349 = foliage;
        return meadowShadeOutput { metal::float4(_e349, _e14) };
    }
    float ambient_1 = metal::mix(0.74, 0.94, metal::smoothstep(0.39, 0.69, i.tint.y));
    float _e359 = lit;
    float _e360 = rootKey;
    lit = _e359 * metal::mix(ambient_1, 1.0, metal::smoothstep(0.0, 0.23 + (0.39 * _e360), h_2));
    float _e380 = lit;
    float shade_5 = ((0.852 + (0.217 * metal::smoothstep(0.09, 0.89, h_2))) + (0.043 * seed_2)) * _e380;
    bool _e382 = pollen;
    if (_e382) {
        metal::float3 _e383 = foliage;
        float _e389 = foliage.y;
        foliage = metal::mix(_e383, metal::float3(1.0, 0.84, 0.46) * (0.39 + _e389), 0.63 - (0.41 * moon_3));
    }
    metal::float3 _e398 = foliage;
    foliage = _e398 * shade_5;
    float _e403 = camera.light.w;
    if (_e403 == -1.5) {
        float _e406 = rootKey;
        float key_4 = metal::smoothstep(0.34, 0.98, (h_2 + (0.36 * _e406)) - 0.126);
        float sunward = metal::smoothstep(0.15, 1.0, ((0.55 + (0.24 * metal::sin(i.pos.x * 2.1))) + (0.154 * metal::cos(i.pos.z * 5.0))) + (0.23 * seed_2));
        float tips = metal::smoothstep(0.66, 0.97, h_2) * (0.81 + (0.21 * seed_2));
        metal::float3 glint_4 = ((metal::float3(1.0, 0.677, 0.156) * key_4) * (0.27 + (0.48 * tips))) * sunward;
        metal::float3 _e457 = foliage;
        return meadowShadeOutput { metal::float4((_e457 * metal::float3(0.79, 0.73, 0.698)) + glint_4, 1.0) };
    }
    if (!(walking_3)) {
        metal::float4 a_11 = camera.angle;
        metal::float4 lens_3 = camera.projection;
        metal::float4 eye_6 = camera.eye;
        metal::float2 screen = metal::float2((2.0 * uv_8.x) - 1.0, (1.0 - (2.0 * uv_8.y)) - lens_3.w) / lens_3.xy;
        float up_1 = metal::dot(screen, metal::float2(-(a_11.w), a_11.z));
        float t_8 = lens_3.z / metal::max(0.001, eye_6.z - (eye_6.w * up_1));
        metal::float2 ground = eye_6.xy + (t_8 * (((metal::dot(screen, a_11.zw) * eye_6.z) * a_11.xy) - (up_1 * metal::float2(-(a_11.y), a_11.x))));
        float _e526 = chalk(metal::mix(base_6, ground, metal::smoothstep(0.11, 0.29, eye_6.z) * 0.93));
        float paintStrength = metal::mix(0.29, 0.79, metal::smoothstep(0.047, 0.19, eye_6.z));
        metal::float3 _e534 = foliage;
        float _e540 = foliage.y;
        foliage = metal::mix(_e534, metal::float3(1.0, 0.98, 0.875) * (0.411 + (0.745 * _e540)), _e526 * paintStrength);
        metal::float3 _e548 = foliage;
        metal::float3 _e549 = pitchInk(ground, _e548, camera);
        foliage = _e549;
    }
    metal::float3 _e550 = foliage;
    return meadowShadeOutput { metal::float4(_e550, _e14) };
}


struct shadeInput {
    metal::float3 pos_2 [[user(loc0), center_perspective]];
    metal::float2 uv_7 [[user(loc1), center_perspective]];
    uint kind_1 [[user(loc2), flat]];
    metal::float4 tint_3 [[user(loc3), flat]];
    float streetShift [[user(loc4), flat]];
};
struct shadeOutput {
    metal::float4 member_5 [[color(0)]];
};
fragment shadeOutput shade(
  shadeInput varyings_5 [[stage_in]]
, metal::float4 position_2 [[position]]
, constant Lens& camera [[buffer(0)]]
, metal::texture2d<float, metal::access::sample> parkDay [[texture(1)]]
, metal::texture2d<float, metal::access::sample> parkNight [[texture(2)]]
, metal::sampler parkSampler [[sampler(1)]]
, metal::depth2d<float, metal::access::sample> villageDepth [[texture(3)]]
, metal::depth2d<float, metal::access::sample> shadowMap [[texture(0)]]
, metal::sampler shadowFilter [[sampler(0)]]
) {
    const Facet i_1 = { position_2, varyings_5.pos_2, varyings_5.uv_7, varyings_5.kind_1, {}, varyings_5.tint_3, varyings_5.streetShift };
    bool local_21 = {};
    bool local_22 = {};
    bool local_23 = {};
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
    metal::float3 col = {};
    bool local_34 = {};
    bool local_35 = {};
    bool local_36 = {};
    bool local_37 = {};
    bool local_38 = {};
    bool local_39 = {};
    bool local_40 = {};
    bool local_41 = {};
    metal::float4 _e5 = camera.frame;
    metal::float2 uv_9 = i_1.position.xy / _e5.yz;
    float _e11 = camera.projection.x;
    float _e17 = camera.frame.y;
    float ppm_4 = ((_e11 * 0.5) * _e17) * i_1.position.w;
    float _e25 = camera.light.w;
    bool walking_4 = _e25 < -2.5;
    float _e28 = focusWeight(i_1, walking_4, camera);
    uint k_2 = i_1.kind;
    metal::float3 dx_2 = metal::dfdx(i_1.pos);
    metal::float3 dy_1 = metal::dfdy(i_1.pos);
    metal::float2 uvWidth_2 = metal::fwidth(i_1.uv);
    float moon_4 = camera.frame.w;
    if (k_2 == 23u) {
        local_21 = i_1.pos.z > 18.0;
    } else {
        local_21 = false;
    }
    bool _e49 = local_21;
    if (_e49) {
        local_22 = i_1.pos.y < 4.65;
    } else {
        local_22 = false;
    }
    bool _e57 = local_22;
    if (_e57) {
        metal::discard_fragment();
    }
    float _e61 = camera.impact.x;
    if (_e61 != 0.0) {
        float _e69 = camera.option.y;
        local_23 = _e69 > 0.5;
    } else {
        local_23 = false;
    }
    bool _e73 = local_23;
    if (_e73) {
        if (k_2 == 12u) {
            local_24 = i_1.tint.w > 1.5;
        } else {
            local_24 = false;
        }
        bool _e83 = local_24;
        if (_e83) {
            local_25 = i_1.pos.z > 0.0;
        } else {
            local_25 = false;
        }
        bool _e91 = local_25;
        if (_e91) {
            metal::discard_fragment();
        }
        if (k_2 == 0u) {
            float _e99 = camera.impact.y;
            local_26 = _e99 < 1.81;
        } else {
            local_26 = false;
        }
        bool _e103 = local_26;
        if (_e103) {
            local_27 = i_1.pos.z > 3.65;
        } else {
            local_27 = false;
        }
        bool _e111 = local_27;
        if (_e111) {
            float _e119 = camera.impact.x;
            local_28 = (i_1.pos.x * _e119) > 26.0;
        } else {
            local_28 = false;
        }
        bool _e124 = local_28;
        if (_e124) {
            metal::discard_fragment();
        }
    }
    float _e128 = camera.light.w;
    if (_e128 < -2.5) {
        local_29 = k_2 >= 20u;
    } else {
        local_29 = false;
    }
    bool _e136 = local_29;
    if (_e136) {
        local_30 = k_2 != 31u;
    } else {
        local_30 = false;
    }
    bool _e142 = local_30;
    if (_e142) {
        local_31 = k_2 != 29u;
    } else {
        local_31 = false;
    }
    bool _e148 = local_31;
    if (_e148) {
        if (!((i_1.pos.x < -2.5))) {
            local_32 = i_1.pos.x >= 27.5;
        } else {
            local_32 = true;
        }
        bool _e161 = local_32;
        if (_e161) {
            metal::discard_fragment();
        }
        float _e165 = camera.eye.x;
        float along_1 = (_e165 + i_1.streetShift) - i_1.pos.x;
        if (along_1 > 49.0) {
            float _e178 = hash(metal::floor(i_1.position.xy));
            local_33 = _e178 < metal::smoothstep(49.0, 68.0, along_1);
        } else {
            local_33 = false;
        }
        bool _e184 = local_33;
        if (_e184) {
            metal::discard_fragment();
        }
    }
    if (k_2 == 30u) {
        metal::float2 d_13 = (i_1.uv * 2.0) - metal::float2(1.0);
        float a_12 = 0.7 * (1.0 - metal::smoothstep(0.03, 0.96, metal::dot(d_13, d_13)));
        if (a_12 < 0.005) {
            metal::discard_fragment();
        }
        return shadeOutput { metal::float4(i_1.tint.xyz * a_12, a_12) };
    }
    if (k_2 == 16u) {
        metal::float4 _e210 = leather(i_1.pos, ppm_4, camera);
        return shadeOutput { _e210 };
    }
    if (k_2 == 12u) {
        metal::float4 _e213 = net(i_1, uvWidth_2, camera);
        return shadeOutput { _e213 };
    }
    if (k_2 == 13u) {
        metal::float4 _e216 = airborne(i_1, camera);
        return shadeOutput { _e216 };
    }
    if (k_2 == 15u) {
        metal::float2 xy = (i_1.uv * 2.0) - metal::float2(1.0);
        float r2_ = metal::dot(xy, xy);
        float light_4 = i_1.tint.x;
        float glow_2 = light_4 * ((0.4 * metal::exp(-6.0 * r2_)) + (0.45 * metal::exp(-34.0 * r2_)));
        float core = metal::smoothstep(0.03, 0.53, light_4) * (1.0 - metal::smoothstep(0.002, 0.021, r2_));
        metal::float3 hue_1 = metal::mix(metal::float3(0.77, 1.0, 0.14), metal::float3(1.0, 0.81, 0.116), i_1.tint.y);
        float opacity = core + ((glow_2 * 0.43) * (1.0 - core));
        if (opacity < 0.002) {
            metal::discard_fragment();
        }
        return shadeOutput { metal::float4(metal::mix(hue_1 * glow_2, metal::float3(1.0, 1.0, 0.68), core), opacity) };
    }
    col = i_1.tint.xyz * metal::mix(metal::float3(0.984, 0.893, 0.711), metal::float3(0.567, 0.679, 0.808), moon_4);
    if (k_2 == 1u) {
        metal::float3 _e292 = turf(i_1.pos.xz, uv_9, ppm_4, camera, villageDepth, shadowMap, shadowFilter);
        col = _e292;
    } else {
        if (k_2 >= 20u) {
            metal::float3 normal_1 = metal::normalize(metal::cross(dy_1, dx_2));
            metal::float3 _e297 = town(i_1, normal_1, uvWidth_2, camera, parkDay, parkNight, parkSampler, villageDepth, shadowFilter);
            col = _e297;
        } else {
            float _e299 = canopy(i_1.pos, camera);
            metal::float3 _e300 = col;
            col = _e300 * (1.0 - ((0.351 * _e299) * (1.0 - moon_4)));
            metal::float3 _e309 = col;
            float _e319 = noise((i_1.pos.xy * 9.0) + (i_1.pos.zz * 7.0));
            col = _e309 * (0.947 + (0.053 * _e319));
        }
    }
    float _e328 = camera.light.w;
    if (_e328 == -1.5) {
        local_34 = k_2 == 0u;
    } else {
        local_34 = false;
    }
    bool _e336 = local_34;
    if (_e336) {
        metal::float3 _e341 = col;
        col = metal::float3(1.0, 0.768, 0.399) * (metal::float3(0.8) + (0.2 * _e341));
    }
    if (moon_4 > 0.0) {
        local_35 = i_1.pos.z < -22.05;
    } else {
        local_35 = false;
    }
    bool _e357 = local_35;
    if (_e357) {
        float _e363 = camera.light.w;
        if (!((_e363 >= -2.5))) {
            if (k_2 != 31u) {
                local_38 = k_2 != 29u;
            } else {
                local_38 = false;
            }
            bool _e376 = local_38;
            local_37 = _e376;
        } else {
            local_37 = true;
        }
        bool _e378 = local_37;
        local_36 = _e378;
    } else {
        local_36 = false;
    }
    bool _e380 = local_36;
    if (_e380) {
        metal::float4 eye_7 = camera.eye;
        float _e393 = camera.projection.z;
        float _e397 = camera.angle.y;
        float _e405 = camera.angle.x;
        metal::float3 origin_3 = metal::float3(eye_7.x + i_1.streetShift, 0.0, eye_7.y) + (_e393 * metal::float3(-(_e397) * eye_7.w, eye_7.z, _e405 * eye_7.w));
        metal::float3 pt_4 = origin_3 + ((i_1.pos - origin_3) * ((origin_3.z + 22.47) / (origin_3.z - i_1.pos.z)));
        float dxLamp = metal::min(metal::min(metal::abs(pt_4.x + 35.8), metal::abs(pt_4.x + 14.27)), metal::min(metal::abs(pt_4.x - 4.62), metal::min(metal::abs(pt_4.x - 15.93), metal::abs(pt_4.x - 38.71))));
        float _e451 = sq(pt_4.y - 3.75);
        float d2_1 = (dxLamp * dxLamp) + _e451;
        metal::float3 _e453 = col;
        col = _e453 + ((moon_4 * metal::float3(1.0, 0.666, 0.191)) * (((0.59 * metal::exp(-4.8 * d2_1)) + (0.216 * metal::exp(-0.84 * d2_1))) + (0.054 * metal::exp(-0.147 * d2_1))));
    }
    float _e481 = camera.light.w;
    if (_e481 < -2.5) {
        local_39 = k_2 != 31u;
    } else {
        local_39 = false;
    }
    bool _e489 = local_39;
    if (_e489) {
        float metres_1 = 1.0 / i_1.position.w;
        float air_2 = (0.32 * metal::smoothstep(9.0, 47.0, metres_1)) + (0.39 * metal::smoothstep(39.0, 119.0, metres_1));
        metal::float3 _e505 = col;
        col = metal::mix(_e505, metal::mix(metal::float3(0.807, 0.811, 0.703), metal::float3(0.111, 0.188, 0.319), moon_4), air_2);
    }
    metal::float2 r_5 = uv_9 - metal::float2(0.5, 0.443);
    metal::float3 _e520 = col;
    col = _e520 * (1.0 - (metal::dot(r_5, r_5) * metal::mix(0.216, 0.361, moon_4)));
    metal::float3 _e529 = col;
    float _e537 = hash(metal::floor(i_1.position.xy));
    col = _e529 + (metal::float3(0.012, 0.011, 0.009) * (_e537 - 0.5));
    if (!(walking_4)) {
        local_40 = k_2 == 1u;
    } else {
        local_40 = true;
    }
    bool _e548 = local_40;
    if (_e548) {
        metal::float3 _e549 = col;
        return shadeOutput { metal::float4(_e549, _e28) };
    }
    if (k_2 >= 20u) {
        local_41 = i_1.pos.z < -6.0;
    } else {
        local_41 = false;
    }
    bool _e560 = local_41;
    if (_e560) {
        float _e564 = camera.spin.w;
        if (_e564 < 0.0) {
            metal::float3 _e567 = col;
            return shadeOutput { metal::float4(_e567, 0.0) };
        }
        float _e583 = camera.projection.y;
        float _e587 = camera.frame.z;
        float _e592 = camera.projection.z;
        float blur = (0.27 + (0.33 * metal::smoothstep(18.0, 76.0, -(i_1.pos.z)))) + (0.22 * metal::smoothstep(80.0, 177.0, (_e583 * _e587) / (4.0 * _e592)));
        metal::float3 _e602 = col;
        return shadeOutput { metal::float4(_e602, blur) };
    }
    metal::float3 _e604 = col;
    return shadeOutput { metal::float4(_e604, 1.0) };
}
