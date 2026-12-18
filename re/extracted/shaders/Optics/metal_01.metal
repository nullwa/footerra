// language: metal2.2
#include <metal_stdlib>
#include <simd/simd.h>

using metal::uint;

struct type_1 {
    metal::float4 inner[16];
};
struct View {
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
};

metal::float4 readTap(
    metal::float2 uv,
    metal::texture2d<float, metal::access::sample> layer,
    metal::sampler linearTap
) {
    metal::float4 _e4 = layer.sample(linearTap, uv, metal::level(0.0));
    return _e4;
}

metal::float4 disc(
    metal::float2 uv_1,
    metal::float2 d,
    metal::texture2d<float, metal::access::sample> layer,
    metal::sampler linearTap
) {
    metal::float2 a = metal::float2(0.8660254, 0.5) * d;
    metal::float2 b = metal::float2(-(a.x), a.y);
    metal::float2 c = metal::float2(0.0, d.y);
    metal::float4 _e14 = readTap(uv_1 + a, layer, linearTap);
    metal::float4 _e16 = readTap(uv_1 - a, layer, linearTap);
    metal::float4 _e19 = readTap(uv_1 + b, layer, linearTap);
    metal::float4 _e22 = readTap(uv_1 - b, layer, linearTap);
    metal::float4 _e25 = readTap(uv_1 + c, layer, linearTap);
    metal::float4 _e28 = readTap(uv_1 - c, layer, linearTap);
    return ((((_e14 + _e16) + _e19) + _e22) + _e25) + _e28;
}

metal::float4 reduce(
    metal::float4 p_10,
    constant View& view,
    metal::texture2d<float, metal::access::sample> layer,
    metal::sampler linearTap
) {
    metal::float4 _e4 = view.frame;
    metal::float2 uv_6 = p_10.xy / metal::ceil(_e4.yz * 0.25);
    metal::float4 _e12 = view.frame;
    metal::float2 d_2 = metal::float2(1.0) / _e12.yz;
    metal::float2 b_1 = metal::float2(d_2.x, -(d_2.y));
    metal::float4 _e22 = readTap(uv_6 + d_2, layer, linearTap);
    metal::float4 _e24 = readTap(uv_6 - d_2, layer, linearTap);
    metal::float4 _e27 = readTap(uv_6 + b_1, layer, linearTap);
    metal::float4 _e30 = readTap(uv_6 - b_1, layer, linearTap);
    return 0.25 * (((_e22 + _e24) + _e27) + _e30);
}

float separation(
    metal::int2 pixel,
    constant View& view,
    metal::depth2d<float, metal::access::sample> sceneDepth
) {
    uint clamped_lod_e3 = metal::min(uint(0), sceneDepth.get_num_mip_levels() - 1);
    float depth = sceneDepth.read(metal::min(metal::uint2(pixel), metal::uint2(sceneDepth.get_width(clamped_lod_e3), sceneDepth.get_height(clamped_lod_e3)) - 1), clamped_lod_e3);
    float _e7 = view.spin.w;
    float offset = 1.0 - ((0.5 * _e7) * (1.0 - depth));
    float _e19 = view.light.w;
    return metal::clamp((_e19 == -1.5) ? offset : metal::abs(offset), 0.0, 1.0);
}

metal::float3 gleam(
    metal::float2 uv_2,
    constant View& view,
    metal::texture2d<float, metal::access::sample> layer,
    metal::sampler linearTap
) {
    bool local = {};
    metal::float4 _e1 = readTap(uv_2, layer, linearTap);
    float _e5 = view.spin.w;
    if (_e5 < 0.0) {
        local = _e1.w > 0.01;
    } else {
        local = false;
    }
    bool _e14 = local;
    if (_e14) {
        return metal::float3(0.0);
    }
    metal::float3 c_1 = _e1.xyz;
    float l = metal::dot(c_1, metal::float3(0.36, 0.54, 0.1));
    float _e26 = view.frame.w;
    return c_1 * metal::smoothstep(0.65 - (0.19 * _e26), 1.0, l);
}

float pull(
    constant View& view
) {
    float _e3 = view.light.w;
    if (_e3 == -1.5) {
        return 0.0;
    }
    float _e10 = view.projection.y;
    float _e16 = view.projection.z;
    float zoom = (0.5 * _e10) / _e16;
    float _e21 = view.ball.y;
    bool studio = _e21 < -4.0;
    float _e27 = view.impact.x;
    float _e32 = view.spin.w;
    float goal = metal::max(metal::abs(_e27), (_e32 > 0.0) ? 1.0 : 0.0);
    return studio ? 0.89 : (goal * metal::smoothstep(0.109, 0.218, zoom));
}

float groundDefocus(
    metal::float2 uv_3,
    constant View& view
) {
    metal::float4 projection = view.projection;
    metal::float2 ray = metal::float2((uv_3.x * 2.0) - 1.0, (1.0 - (uv_3.y * 2.0)) - projection.w) / projection.xy;
    float _e22 = view.angle.w;
    float _e27 = view.angle.z;
    float height = metal::dot(ray, metal::float2(-(_e22), _e27));
    float _e33 = view.eye.w;
    float _e38 = view.eye.z;
    return (height * _e33) / metal::max(0.001, _e38);
}

metal::float4 irisTap(
    metal::float3 rgb,
    float weight
) {
    float brightness = metal::dot(rgb, metal::float3(0.298, 0.601, 0.101));
    float hot = metal::smoothstep(0.525, 0.984, brightness);
    return metal::float4(rgb * (1.0 + ((hot * 0.115) * weight)), 1.0) * (1.0 + (((hot * hot) * weight) * 4.7));
}

float apertureGhost(
    metal::float2 pt,
    float scale
) {
    metal::float2 q = pt / metal::float2(scale);
    float r = metal::dot(q, q);
    return ((1.0 - metal::smoothstep(0.84, 1.15, r)) * (0.49 + (0.53 * r))) + (0.25 * metal::exp(-(r) * 1.45));
}

metal::float3 embers(
    metal::float2 point,
    float seed,
    float phase
) {
    metal::float2 base = metal::floor(point);
    metal::float3 a_1 = metal::fract(static_cast<metal::float3>(base.xyx + metal::float3(seed)) * metal::float3(0.1031, 0.103, 0.0973));
    metal::float3 b_2 = a_1 + metal::float3(metal::dot(a_1, a_1.yzx + metal::float3(33.33)));
    metal::float3 h = metal::fract((b_2.xxy + b_2.yxx) * b_2.zyx);
    metal::float2 pivot = metal::float2(0.24) + (0.52 * h.xy);
    metal::float2 offset_1 = metal::fract(point) - pivot;
    float r_1 = 0.039 + ((0.171 * h.z) * h.z);
    metal::float3 color = metal::mix(metal::float3(0.89, 0.98, 1.0), metal::float3(1.0, 0.584, 0.145), metal::smoothstep(0.1, 0.4, h.x));
    float spark = 0.5 + (0.5 * metal::sin((2.94 * phase) + (h.x * 25.0)));
    float light = (0.093 + (0.238 * spark)) * metal::smoothstep(0.27, 0.61, metal::fract(h.y * 19.38));
    float _e79 = apertureGhost(offset_1, r_1);
    return (color * light) * _e79;
}

metal::float3 highlightsInAir(
    metal::float2 uv_4,
    constant View& view
) {
    metal::float3 glow = {};
    float time = view.frame.x;
    float _e11 = view.frame.y;
    float _e15 = view.frame.z;
    metal::float2 pos = (uv_4 - metal::float2(0.5)) * metal::float2(_e11 / _e15, 1.0);
    float _e23 = view.angle.y;
    float _e29 = view.eye.x;
    float _e36 = view.angle.w;
    metal::float2 offset_2 = metal::float2((_e23 * 0.57) + (_e29 * 0.021), _e36 * pos.x);
    metal::float2 field = pos + offset_2;
    metal::float3 _e49 = embers((field * 4.25) + (metal::float2(-0.105, 0.173) * time), 13.0, time);
    glow = _e49;
    metal::float3 _e51 = glow;
    metal::float3 _e60 = embers((field * 7.85) + (metal::float2(0.204, 0.222) * time), 27.0, time);
    glow = _e51 + (_e60 * 0.78);
    metal::float3 _e64 = glow;
    return _e64;
}

metal::float4 nearDisc(
    metal::float2 uv_5,
    metal::float2 d_1,
    metal::float4 center,
    metal::texture2d<float, metal::access::sample> layer,
    metal::sampler linearTap
) {
    metal::float4 _e7 = disc(uv_5, d_1 * 0.42, layer, linearTap);
    metal::float4 _e13 = disc(uv_5, d_1 * 0.85, layer, linearTap);
    metal::float4 _e17 = disc(uv_5, d_1 * 1.38, layer, linearTap);
    return ((((center * 1.75) + (_e7 * 1.35)) + _e13) + (_e17 * 0.55)) / metal::float4(19.15);
}

metal::float4 developed(
    metal::float4 p_11,
    constant View& view,
    metal::texture2d<float, metal::access::sample> layer,
    metal::sampler linearTap
) {
    bool local_1 = {};
    metal::float3 rgb_1 = {};
    metal::float4 _e4 = view.frame;
    metal::float2 uv_7 = p_11.xy / _e4.yz;
    metal::float4 _e7 = readTap(uv_7, layer, linearTap);
    float _e11 = view.spin.w;
    if (_e11 < 0.0) {
        local_1 = _e7.w > 0.01;
    } else {
        local_1 = false;
    }
    bool _e20 = local_1;
    if (_e20) {
        if (_e7.w > 0.995) {
            return metal::float4(_e7.xyz, 1.0);
        }
        float _e30 = view.frame.z;
        metal::float4 _e42 = view.frame;
        metal::float2 d_3 = metal::float2(((0.0052 * _e30) * (1.0 - _e7.w)) / 0.95) / _e42.yz;
        metal::float4 _e45 = nearDisc(uv_7, d_3, _e7, layer, linearTap);
        return metal::float4(_e45.xyz, 1.0);
    }
    float _e49 = pull(view);
    float _e56 = view.frame.z;
    float _e60 = view.frame.y;
    float radius_1 = (_e7.w * 0.0625) * metal::min(_e56, _e60 * 1.29);
    rgb_1 = _e7.xyz;
    if (_e49 > 0.025) {
        metal::float4 _e73 = view.frame;
        metal::float4 _e77 = disc(uv_7, metal::float2(radius_1 * 0.163) / _e73.yz, layer, linearTap);
        rgb_1 = (_e77.xyz + _e7.xyz) / metal::float3(7.0);
        float _e84 = groundDefocus(uv_7, view);
        float _e91 = view.projection.z;
        float air = (_e91 < 9.0) ? 1.0 : metal::smoothstep(0.17, 0.69, _e84);
        metal::float3 _e96 = highlightsInAir(uv_7, view);
        metal::float3 glow_1 = (_e96 * _e49) * air;
        metal::float3 _e99 = rgb_1;
        metal::float3 _e100 = rgb_1;
        rgb_1 = _e99 + (glow_1 * (metal::float3(1.0) - (0.43 * _e100)));
    }
    metal::float3 _e108 = rgb_1;
    metal::float3 shine = metal::max(_e108 - metal::float3(0.71, 0.645, 0.51), metal::float3(0.0));
    float grain = metal::fract(52.982 * metal::fract(metal::dot(metal::floor(p_11.xy), metal::float2(0.06711, 0.00584)))) - 0.5;
    metal::float3 _e129 = rgb_1;
    return metal::float4((_e129 + (shine * metal::float3(0.17, 0.122, 0.063))) + metal::float3(grain * 0.005), 1.0);
}

struct screenInput {
};
struct screenOutput {
    metal::float4 member [[position]];
};
vertex screenOutput screen(
  uint i [[vertex_id]]
) {
    return screenOutput { metal::float4((static_cast<float>(i & 1u) * 4.0) - 1.0, (static_cast<float>(i & 2u) * 2.0) - 1.0, 0.0, 1.0) };
}


struct prefilterInput {
};
struct prefilterOutput {
    metal::float4 member_1 [[color(0)]];
};
fragment prefilterOutput prefilter(
  metal::float4 p [[position]]
, constant View& view [[buffer(0)]]
, metal::texture2d<float, metal::access::sample> layer [[texture(0)]]
, metal::sampler linearTap [[sampler(0)]]
) {
    metal::float4 _e1 = reduce(p, view, layer, linearTap);
    return prefilterOutput { _e1 };
}

metal::int2 naga_f2i32(metal::float2 value) {
    return static_cast<metal::int2>(metal::clamp(value, -2147483600.0, 2147483500.0));
}


struct captureInput {
};
struct captureOutput {
    metal::float4 member_2 [[color(0)]];
};
fragment captureOutput capture(
  metal::float4 p_1 [[position]]
, constant View& view [[buffer(0)]]
, metal::texture2d<float, metal::access::sample> layer [[texture(0)]]
, metal::sampler linearTap [[sampler(0)]]
, metal::depth2d<float, metal::access::sample> sceneDepth [[texture(2)]]
) {
    metal::float4 _e4 = view.frame;
    metal::float4 _e9 = view.frame;
    metal::int2 pixel_1 = naga_f2i32((p_1.xy * _e4.yz) / metal::ceil(_e9.yz * 0.25));
    metal::float4 _e16 = reduce(p_1, view, layer, linearTap);
    float _e18 = separation(pixel_1, view, sceneDepth);
    return captureOutput { metal::float4(_e16.xyz, _e18) };
}


struct highlightsInput {
};
struct highlightsOutput {
    metal::float4 member_3 [[color(0)]];
};
fragment highlightsOutput highlights(
  metal::float4 p_2 [[position]]
, constant View& view [[buffer(0)]]
, metal::texture2d<float, metal::access::sample> layer [[texture(0)]]
, metal::sampler linearTap [[sampler(0)]]
) {
    metal::float4 _e4 = view.frame;
    metal::float2 uv_8 = p_2.xy / metal::ceil(_e4.yz * 0.25);
    metal::float4 _e12 = view.frame;
    metal::float2 d_4 = metal::float2(1.0) / _e12.yz;
    metal::float2 b_3 = metal::float2(d_4.x, -(d_4.y));
    metal::float3 _e22 = gleam(uv_8 + d_4, view, layer, linearTap);
    metal::float3 _e24 = gleam(uv_8 - d_4, view, layer, linearTap);
    metal::float3 _e27 = gleam(uv_8 + b_3, view, layer, linearTap);
    metal::float3 _e30 = gleam(uv_8 - b_3, view, layer, linearTap);
    return highlightsOutput { metal::float4(0.25 * (((_e22 + _e24) + _e27) + _e30), 1.0) };
}


struct diffuseInput {
};
struct diffuseOutput {
    metal::float4 member_4 [[color(0)]];
};
fragment diffuseOutput diffuse(
  metal::float4 p_3 [[position]]
, constant View& view [[buffer(0)]]
, metal::texture2d<float, metal::access::sample> layer [[texture(0)]]
, metal::sampler linearTap [[sampler(0)]]
) {
    metal::float4 _e4 = view.frame;
    metal::float2 uv_9 = p_3.xy / metal::ceil(_e4.yz * 0.25);
    float _e13 = view.frame.z;
    metal::float4 _e20 = view.frame;
    metal::float2 d_5 = metal::float2(metal::max(4.0, 0.0062 * _e13)) / _e20.yz;
    metal::float4 _e24 = disc(uv_9, d_5, layer, linearTap);
    metal::float4 _e29 = disc(uv_9, d_5 * 2.41, layer, linearTap);
    metal::float4 _e31 = readTap(uv_9, layer, linearTap);
    return diffuseOutput { (((_e24 * 2.0) + _e29) + (_e31 * 2.0)) * 0.05 };
}


struct focusPlaneInput {
};
struct focusPlaneOutput {
    metal::float4 member_5 [[color(0)]];
};
fragment focusPlaneOutput focusPlane(
  metal::float4 p_4 [[position]]
, constant View& view [[buffer(0)]]
, metal::texture2d<float, metal::access::sample> layer [[texture(0)]]
, metal::sampler linearTap [[sampler(0)]]
) {
    metal::float4 _e4 = view.frame;
    metal::float2 uv_10 = p_4.xy / _e4.yz;
    float _e10 = view.light.w;
    if (_e10 < -2.5) {
        metal::float4 _e13 = readTap(uv_10, layer, linearTap);
        float focus = 1.0 - metal::smoothstep(0.115, 0.419, _e13.w);
        return focusPlaneOutput { metal::float4(_e13.xyz * focus, focus) };
    }
    float _e23 = groundDefocus(uv_10, view);
    float fade = 1.0 - metal::smoothstep(0.045, 0.225, _e23);
    if (fade <= 0.0) {
        return focusPlaneOutput { metal::float4(0.0) };
    }
    metal::float4 _e33 = readTap(uv_10, layer, linearTap);
    return focusPlaneOutput { metal::float4(_e33.xyz * fade, fade) };
}


struct apertureInput {
};
struct apertureOutput {
    metal::float4 member_6 [[color(0)]];
};
fragment apertureOutput aperture(
  metal::float4 p_5 [[position]]
, constant View& view [[buffer(0)]]
, metal::texture2d<float, metal::access::sample> layer [[texture(0)]]
, metal::sampler linearTap [[sampler(0)]]
) {
    float radius = {};
    float separationAtCentre = {};
    metal::float4 total = {};
    metal::float2 v = metal::float2(0.957826, 0.287348);
    int i_1 = 1;
    metal::float4 _e4 = view.frame;
    metal::float2 uv_11 = p_5.xy / metal::ceil(_e4.yz * 0.25);
    metal::float4 _e10 = readTap(uv_11, layer, linearTap);
    float _e11 = pull(view);
    float _e15 = view.frame.z;
    float _e19 = view.frame.y;
    float tall = metal::min(_e15, _e19 * 1.29);
    float full = metal::mix(0.0016 + (0.0087 * _e10.w), 0.024 + (0.026 * _e10.w), _e11);
    float _e37 = view.projection.z;
    bool insert = _e37 < 9.0;
    float _e40 = groundDefocus(uv_11, view);
    float falloff = metal::mix(metal::smoothstep(0.044, 0.748, _e40), metal::clamp(1.46 * _e40, 0.0, 1.0), 0.4);
    float _e54 = view.spin.w;
    bool celebrating = _e54 > 0.0;
    float _e66 = view.light.w;
    radius = (_e66 < -2.5) ? (0.0058 * _e10.w) : (full * (insert ? 1.0 : falloff));
    separationAtCentre = _e10.w;
    if (celebrating) {
        if (_e10.w < 0.117) {
            metal::float4 _e78 = view.frame;
            metal::float2 d_6 = metal::float2(1.0) / metal::ceil(_e78.yz * 0.25);
            metal::float2 b_4 = metal::float2(d_6.x, -(d_6.y));
            metal::float4 _e91 = readTap(uv_11 + d_6, layer, linearTap);
            metal::float4 _e94 = readTap(uv_11 - d_6, layer, linearTap);
            metal::float4 _e98 = readTap(uv_11 + b_4, layer, linearTap);
            metal::float4 _e101 = readTap(uv_11 - b_4, layer, linearTap);
            float far = metal::max(metal::max(_e91.w, _e94.w), metal::max(_e98.w, _e101.w));
            separationAtCentre = metal::max(_e10.w, far * (1.0 - metal::smoothstep(0.034, 0.117, _e10.w)));
        }
        float _e116 = separationAtCentre;
        radius = (0.048 * _e11) * metal::smoothstep(0.018, 0.66, _e116);
        float _e124 = view.light.w;
        if (_e124 == -1.5) {
            float _e127 = separationAtCentre;
            radius = 0.0036 * _e127;
        }
    }
    float _e130 = radius;
    metal::float4 _e134 = view.frame;
    metal::float2 pupil = metal::float2(_e130 * tall) / _e134.yz;
    float weight_1 = 0.22 + (0.78 * _e11);
    float _e142 = separationAtCentre;
    float near = metal::min(0.17, 0.32 * _e142);
    metal::float4 _e148 = irisTap(_e10.xyz, weight_1);
    total = _e148;
    float _e150 = radius;
    if (_e150 == 0.0) {
        metal::float4 _e153 = total;
        float _e156 = total.w;
        return apertureOutput { metal::float4(_e153.xyz / metal::float3(_e156), 0.0) };
    }
    int n = (_e11 > 0.12) ? 65 : 14;
    uint2 loop_bound = uint2(4294967295u);
    bool loop_init = true;
    while(true) {
        if (metal::all(loop_bound == uint2(0u))) { break; }
        loop_bound -= uint2(loop_bound.y == 0u, 1u);
        if (!loop_init) {
            int _e215 = i_1;
            i_1 = as_type<int>(as_type<uint>(_e215) + as_type<uint>(1));
        }
        loop_init = false;
        int _e172 = i_1;
        if (_e172 <= n) {
        } else {
            break;
        }
        {
            float _e175 = v.x;
            float _e179 = v.y;
            float _e184 = v.x;
            float _e188 = v.y;
            v = metal::float2((-0.7373689 * _e175) - (0.6754903 * _e179), (0.6754903 * _e184) - (0.7373689 * _e188));
            metal::float2 _e193 = v;
            int _e195 = i_1;
            metal::float4 _e202 = readTap(uv_11 + ((_e193 * pupil) * metal::sqrt(static_cast<float>(_e195) / static_cast<float>(n))), layer, linearTap);
            float coverage = celebrating ? metal::smoothstep(near, near + 0.045, _e202.w) : 1.0;
            metal::float4 _e209 = total;
            metal::float4 _e211 = irisTap(_e202.xyz, weight_1);
            total = _e209 + (_e211 * coverage);
        }
    }
    metal::float4 _e217 = total;
    float _e220 = total.w;
    metal::float3 rgb_2 = _e217.xyz / metal::float3(_e220);
    float _e223 = radius;
    return apertureOutput { metal::float4(rgb_2, _e223 * 16.0) };
}


struct backgroundInput {
};
struct backgroundOutput {
    metal::float4 member_7 [[color(0)]];
};
fragment backgroundOutput background(
  metal::float4 p_6 [[position]]
, constant View& view [[buffer(0)]]
, metal::texture2d<float, metal::access::sample> layer [[texture(0)]]
, metal::sampler linearTap [[sampler(0)]]
) {
    metal::float4 _e1 = developed(p_6, view, layer, linearTap);
    return backgroundOutput { _e1 };
}


struct litBackgroundInput {
};
struct litBackgroundOutput {
    metal::float4 member_8 [[color(0)]];
};
fragment litBackgroundOutput litBackground(
  metal::float4 p_7 [[position]]
, constant View& view [[buffer(0)]]
, metal::texture2d<float, metal::access::sample> layer [[texture(0)]]
, metal::sampler linearTap [[sampler(0)]]
, metal::texture2d<float, metal::access::sample> glowLayer [[texture(1)]]
) {
    metal::float4 _e6 = view.frame;
    metal::float4 _e10 = glowLayer.sample(linearTap, p_7.xy / _e6.yz, metal::level(0.0));
    metal::float3 halo = _e10.xyz;
    metal::float4 _e12 = developed(p_7, view, layer, linearTap);
    float _e21 = view.frame.w;
    return litBackgroundOutput { _e12 + metal::float4((halo * metal::float3(0.352, 0.224, 0.124)) * (1.0 + (0.46 * _e21)), 0.0) };
}


struct portraitInput {
};
struct portraitOutput {
    metal::float4 member_9 [[color(0)]];
};
fragment portraitOutput portrait(
  metal::float4 p_8 [[position]]
, constant View& view [[buffer(0)]]
, metal::texture2d<float, metal::access::sample> layer [[texture(0)]]
, metal::sampler linearTap [[sampler(0)]]
, metal::depth2d<float, metal::access::sample> sceneDepth [[texture(2)]]
, metal::texture2d<float, metal::access::sample> sharp [[texture(3)]]
) {
    metal::int2 pixel_2 = naga_f2i32(p_8.xy);
    uint clamped_lod_e5 = metal::min(uint(0), sharp.get_num_mip_levels() - 1);
    metal::float4 _e5 = sharp.read(metal::min(metal::uint2(pixel_2), metal::uint2(sharp.get_width(clamped_lod_e5), sharp.get_height(clamped_lod_e5)) - 1), clamped_lod_e5);
    metal::float3 original = _e5.xyz;
    float _e7 = separation(pixel_2, view, sceneDepth);
    float _e17 = view.light.w;
    float fade_1 = (_e17 == -1.5) ? metal::smoothstep(0.135, 0.81, _e7) : metal::smoothstep(0.032, 0.108, _e7);
    if (fade_1 <= 0.0) {
        return portraitOutput { metal::float4(original, 1.0) };
    }
    metal::float4 _e25 = developed(p_8, view, layer, linearTap);
    return portraitOutput { metal::float4(metal::mix(original, _e25.xyz, fade_1), 1.0) };
}


struct foregroundInput {
};
struct foregroundOutput {
    metal::float4 member_10 [[color(0)]];
};
fragment foregroundOutput foreground(
  metal::float4 p_9 [[position]]
, constant View& view [[buffer(0)]]
, metal::texture2d<float, metal::access::sample> layer [[texture(0)]]
, metal::sampler linearTap [[sampler(0)]]
) {
    metal::float4 _e4 = view.frame;
    metal::float2 uv_12 = p_9.xy / _e4.yz;
    bool high = uv_12.y < 0.49;
    float _e16 = view.frame.z;
    metal::float4 _e21 = view.frame;
    metal::float2 d_7 = metal::float2((high ? 0.0032 : 0.0052) * _e16) / _e21.yz;
    metal::float4 a_2 = view.angle;
    metal::float4 eye = view.eye;
    metal::float4 lens = view.projection;
    metal::float4 _e35 = view.ball;
    float dx = metal::dot(_e35.xz - eye.xy, a_2.xy);
    metal::float4 _e43 = view.ball;
    float dz = metal::dot(_e43.xz - eye.xy, metal::float2(-(a_2.y), a_2.x));
    float _e56 = view.ball.y;
    float up = (eye.w * _e56) - (eye.z * dz);
    float _e69 = view.ball.y;
    float depth_1 = metal::max(1.0, (lens.z - (eye.w * dz)) - (eye.z * _e69));
    metal::float2 ball = metal::float2(0.5) + (0.5 * metal::float2((((dx * a_2.z) - (up * a_2.w)) * lens.x) / depth_1, ((-(((up * a_2.z) + (dx * a_2.w))) * lens.y) / depth_1) - lens.w));
    float _e103 = view.frame.y;
    float _e107 = view.frame.z;
    float distance = metal::length((uv_12 - ball) * metal::float2(_e103 / _e107, 1.0));
    float weight_2 = (high ? 1.0 : metal::smoothstep(0.5, 0.637, uv_12.y)) * metal::smoothstep(0.042, 0.119, distance);
    if (weight_2 <= 0.0) {
        return foregroundOutput { metal::float4(0.0) };
    }
    metal::float4 _e127 = readTap(uv_12, layer, linearTap);
    metal::float4 _e128 = nearDisc(uv_12, d_7, _e127, layer, linearTap);
    return foregroundOutput { _e128 * weight_2 };
}
