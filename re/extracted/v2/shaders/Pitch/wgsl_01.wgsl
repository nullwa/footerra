struct Lens {
    eye: vec4<f32>,
    projection: vec4<f32>,
    frame: vec4<f32>,
    impact: vec4<f32>,
    angle: vec4<f32>,
    light: vec4<f32>,
    ball: vec4<f32>,
    boots: array<vec4<f32>, 16>,
    option: vec4<f32>,
    spin: vec4<f32>,
    marks: array<vec4<f32>, 4>,
    footprint: vec4<f32>,
    contacts: vec4<f32>,
}

struct Facet {
    @builtin(position) position: vec4<f32>,
    @location(0) pos: vec3<f32>,
    @location(1) uv: vec2<f32>,
    @location(2) @interpolate(flat) kind: u32,
    @location(3) @interpolate(flat) tint: vec4<f32>,
    @location(4) @interpolate(flat) streetShift: f32,
}

const SUN_DIRECTION: vec3<f32> = vec3<f32>(-1.56f, 1f, -0.88f);

@group(0) @binding(0) 
var<uniform> camera: Lens;
@group(2) @binding(0) 
var parkDay: texture_2d<f32>;
@group(2) @binding(1) 
var parkNight: texture_2d<f32>;
@group(2) @binding(2) 
var parkSampler: sampler;
@group(2) @binding(3) 
var villageDepth: texture_depth_2d;
@group(1) @binding(0) 
var shadowMap: texture_depth_2d;
@group(1) @binding(1) 
var shadowFilter: sampler_comparison;

fn function_(param: vec2<f32>, param_1: f32) -> f32 {
    let _e7 = textureSampleCompareLevel(villageDepth, shadowFilter, vec2<f32>(param.x, param.y), param_1);
    return _e7;
}

fn function_1(param_2: vec2<f32>, param_3: f32) -> f32 {
    let _e7 = textureSampleCompareLevel(shadowMap, shadowFilter, vec2<f32>(param_2.x, param_2.y), param_3);
    return _e7;
}

fn promenade(x_1: f32) -> f32 {
    let along = camera.eye.x;
    return (((30f * ((smoothstep(-7.1f, 1.9f, along) * 0.5f) + (smoothstep(10.1f, 19.1f, along) * 0.5f))) - 15f) - x_1);
}

fn rise(x_2: f32, z: f32) -> f32 {
    let _e2 = promenade(x_2);
    return ((0.79f * smoothstep(23f, 65f, _e2)) * clamp(((z + 23.15f) / 4.25f), 0f, 1f));
}

fn trafficX(t: f32) -> f32 {
    return (114f - (228f * fract(((t + 14f) / 34f))));
}

fn breeze(q: vec2<f32>, t_1: f32) -> f32 {
    let front = ((2.18f * t_1) - dot(q, vec2<f32>(0.29f, 0.13f)));
    let pressure = ((0.5f + (0.31f * sin(front))) + (0.19f * sin(((1.73f * front) + (0.6f * t_1)))));
    return ((1.16f * smoothstep(0.18f, 0.9f, pressure)) - 0.24f);
}

fn fireflySpace(ray: vec3<f32>, delta: vec3<f32>, clearance: f32) -> f32 {
    let perp = length(cross(ray, delta));
    return smoothstep((clearance * 0.6f), (clearance * 1.4f), perp);
}

fn projectPoint(offset: vec2<f32>, height: f32) -> vec4<f32> {
    var local_42: bool;
    var local_43: bool;

    let a_1 = camera.angle;
    let eye = camera.eye;
    let lens = camera.projection;
    let dx = dot(offset, a_1.xy);
    let dz = dot(offset, vec2<f32>(-(a_1.y), a_1.x));
    let up = ((eye.w * height) - (eye.z * dz));
    let depth_1 = ((lens.z - (eye.w * dz)) - (eye.z * height));
    let _e40 = camera.option.x;
    let _e45 = camera.light.w;
    let _e64 = camera.light.w;
    if !((_e64 < -2.5f)) {
        let _e73 = camera.impact.x;
        if (_e73 != 0f) {
            let _e81 = camera.option.y;
            local_43 = (_e81 > 0.5f);
        } else {
            local_43 = false;
        }
        let _e85 = local_43;
        local_42 = _e85;
    } else {
        local_42 = true;
    }
    let _e87 = local_42;
    return vec4<f32>(((((dx * a_1.z) - (up * a_1.w)) * lens.x) + select(0f, (_e40 * depth_1), (_e45 == -2f))), ((((up * a_1.z) + (dx * a_1.w)) * lens.y) + (depth_1 * lens.w)), (depth_1 - select(2f, 0.34f, _e87)), depth_1);
}

fn projectWorld(instance_2: u32, vertex_1: vec3<f32>, attr_1: vec3<f32>, tint_1: vec4<f32>) -> Facet {
    var p_2: vec3<f32>;
    var local_44: bool;
    var local_45: bool;
    var local_46: bool;
    var local_47: bool;
    var local_48: bool;
    var local_49: bool;
    var local_50: bool;
    var local_51: bool;
    var local_52: bool;
    var local_53: bool;
    var local_54: bool;
    var local_55: bool;
    var local_56: bool;
    var local_57: bool;
    var local_58: bool;
    var material: vec4<f32>;
    var shift: f32 = 0f;
    var glow: f32;
    var offset_1: vec2<f32>;
    var local_59: bool;
    var local_60: bool;
    var local_61: bool;
    var height_1: f32;
    var local_62: bool;
    var local_63: bool;
    var local_64: bool;

    let eye_1 = camera.eye;
    let lens_1 = camera.projection;
    let t_2 = camera.frame.x;
    p_2 = vertex_1;
    let kind_1 = u32(round(attr_1.z));
    let _e21 = camera.light.w;
    let walking_1 = (_e21 < -2.5f);
    if walking_1 {
        local_44 = (kind_1 == 1u);
    } else {
        local_44 = false;
    }
    let _e29 = local_44;
    if _e29 {
        local_45 = (instance_2 > 0u);
    } else {
        local_45 = false;
    }
    let _e35 = local_45;
    if _e35 {
        p_2.x = (10f - (2.5f * ((f32(((instance_2 - 1u) % 64u)) + 1f) - attr_1.x)));
        p_2.z = select(mix(-23.15f, -18.9f, attr_1.y), mix(-18.9f, 89f, attr_1.y), (instance_2 > 64u));
        let _e64 = p_2.x;
        let _e66 = p_2.z;
        let _e67 = rise(_e64, _e66);
        p_2.y = _e67;
    } else {
        if walking_1 {
            local_46 = (kind_1 == 1u);
        } else {
            local_46 = false;
        }
        let _e73 = local_46;
        if _e73 {
            p_2.x = mix(10f, 160f, attr_1.x);
        }
    }
    if walking_1 {
        local_47 = (kind_1 >= 20u);
    } else {
        local_47 = false;
    }
    let _e84 = local_47;
    if _e84 {
        local_48 = (instance_2 >= 4u);
    } else {
        local_48 = false;
    }
    let _e90 = local_48;
    if _e90 {
        if !((kind_1 == 23u)) {
            local_49 = (kind_1 == 24u);
        } else {
            local_49 = true;
        }
        let _e99 = local_49;
        if !(_e99) {
            local_50 = (kind_1 == 25u);
        } else {
            local_50 = true;
        }
        let _e106 = local_50;
        if !(_e106) {
            local_51 = (kind_1 == 33u);
        } else {
            local_51 = true;
        }
        let plant = local_51;
        if !(!(plant)) {
            let _e119 = p_2.z;
            local_52 = (_e119 < -34f);
        } else {
            local_52 = true;
        }
        let _e123 = local_52;
        if !(_e123) {
            let _e128 = p_2.z;
            local_53 = (_e128 > -11f);
        } else {
            local_53 = true;
        }
        let _e132 = local_53;
        if _e132 {
            let _e138 = p_2;
            return Facet(vec4<f32>(0f, 0f, 2f, 1f), _e138, attr_1.xy, kind_1, tint_1, 0f);
        }
    }
    if (kind_1 == 16u) {
        let _e146 = camera.ball;
        let _e151 = camera.spin.z;
        p_2 = (_e146.xyz + (vertex_1 * _e151));
    }
    let impact = camera.impact;
    if (kind_1 == 12u) {
        local_54 = (tint_1.w < 0.5f);
    } else {
        local_54 = false;
    }
    let _e165 = local_54;
    if _e165 {
        let _e169 = p_2.x;
        local_55 = ((_e169 * impact.x) > 0f);
    } else {
        local_55 = false;
    }
    let _e175 = local_55;
    if _e175 {
        let f = (impact.w * 60f);
        let _e179 = p_2;
        let span = (_e179.zy - impact.yz);
        let r = length((span * vec2<f32>(0.772f, 1.02f)));
        let _e189 = p_2.y;
        let _e193 = p_2.y;
        let _e198 = p_2.z;
        let pin = smoothstep(0f, 0.4f, min(min((_e189 - 0.02f), (2.05f - _e193)), (3.72f - abs(_e198))));
        let belly = exp((((-1.34f * r) * r) - (0.37f * r)));
        let front_1 = (min(f, 36f) + max((f - 58f), 0f));
        let wake = max(0f, ((front_1 - 20f) - (8.6f * r)));
        let ripple = (((sin((wake * 0.57f)) * 0.102f) * exp((-0.106f * wake))) * smoothstep(0.16f, 0.59f, r));
        let _e241 = p_2.x;
        let _e247 = camera.option.x;
        p_2.x = (_e241 + ((impact.x * pin) * ((_e247 * belly) + ripple)));
    }
    if (kind_1 == 20u) {
        local_56 = (tint_1.w >= 100f);
    } else {
        local_56 = false;
    }
    let _e260 = local_56;
    if _e260 {
        let phase = (1.77f * tint_1.w);
        let _e267 = camera.option.z;
        let f_1 = max(0f, (_e267 - (0.085f * fract(phase))));
        let cheer = ((abs(impact.x) * smoothstep(0f, 0.34f, f_1)) * (1f - smoothstep(1.1f, 1.63f, f_1)));
        let cycle = fract(((t_2 * (0.125f + (0.062f * fract(phase)))) + (0.31f * phase)));
        let watch = (smoothstep(0.07f, 0.16f, cycle) * (1f - smoothstep(0.43f, 0.59f, cycle)));
        let wave = (smoothstep(0.19f, 0.23f, cycle) * (1f - smoothstep(0.35f, 0.43f, cycle)));
        let beat = sin((phase + (t_2 * 10f)));
        let reach = (attr_1.y * max(wave, cheer));
        let sway = sin((phase + (t_2 * (1.17f + (0.6f * fract(phase))))));
        let lean = (watch * select(-1f, 1f, (fract((0.75f * phase)) > 0.5f)));
        let _e339 = p_2.z;
        let front_2 = select(1f, -1f, (_e339 > 17f));
        let _e346 = p_2.x;
        p_2.x = (_e346 + ((attr_1.x * ((0.043f * sway) + (0.111f * lean))) + ((0.121f * reach) * beat)));
        let _e360 = p_2.y;
        p_2.y = (_e360 + ((attr_1.x * (((0.025f * sin((phase + (t_2 * 2.76f)))) - (0.036f * watch)) + (0.104f * cheer))) + (reach * (0.086f - ((0.041f * beat) * beat)))));
        let _e384 = p_2.z;
        p_2.z = (_e384 + (front_2 * ((attr_1.x * ((0.061f * cos((phase + (1.52f * t_2)))) + (0.12f * watch))) - (0.068f * reach))));
    }
    if (kind_1 == 34u) {
        let _e404 = p_2.x;
        let _e405 = trafficX(t_2);
        p_2.x = (_e404 + (_e405 - 64f));
    }
    if (kind_1 == 35u) {
        let phase_1 = (6.28f * attr_1.y);
        let stroke = sin(((t_2 * (24f + attr_1.y)) + phase_1));
        let glide = smoothstep(-0.5f, 0.16f, sin(((t_2 * 2.34f) + phase_1)));
        let _e428 = p_2.x;
        p_2.x = (_e428 + (48f + (190f * (fract(((t_2 + 9f) / 23f)) - 0.5f))));
        let _e442 = p_2.y;
        p_2.y = (_e442 + ((0.46f * sin(((t_2 * 1.53f) + phase_1))) + (attr_1.x * mix(0.026f, (0.27f * stroke), glide))));
        let _e458 = p_2.z;
        p_2.z = (_e458 + (2.3f * sin(((0.64f * t_2) + (0.3f * phase_1)))));
    }
    if !((kind_1 == 24u)) {
        local_57 = (kind_1 == 25u);
    } else {
        local_57 = true;
    }
    let _e476 = local_57;
    if !(_e476) {
        local_58 = (kind_1 == 33u);
    } else {
        local_58 = true;
    }
    let _e483 = local_58;
    if _e483 {
        let _e485 = p_2.x;
        let _e487 = p_2.y;
        let _e491 = p_2;
        let _e493 = breeze(_e491.xz, t_2);
        let _e499 = p_2.z;
        p_2.x = (_e485 + (smoothstep(0.09f, 3f, _e487) * ((0.077f * _e493) + (0.018f * cos(((2.25f * t_2) + (_e499 * 0.86f)))))));
        if (kind_1 == 33u) {
            let _e514 = p_2.z;
            let _e519 = p_2.x;
            let _e527 = p_2.x;
            let gust = ((0.023f * sin((((3.18f * t_2) + (1.7f * _e514)) + _e519))) + (0.009f * sin(((5.15f * t_2) + (3.7f * _e527)))));
            let _e536 = p_2.y;
            p_2.y = (_e536 + (gust * attr_1.y));
            let _e541 = p_2.z;
            p_2.z = (_e541 + ((0.46f * gust) * (attr_1.x - 0.5f)));
        }
    }
    material = tint_1;
    if (kind_1 == 32u) {
        let _e555 = p_2.x;
        let _e557 = p_2.y;
        let _e561 = p_2.x;
        let _e568 = p_2.z;
        p_2.x = (_e555 + ((_e557 * 0.135f) * sin((((_e561 * 4.72f) + (t_2 * 1.97f)) + (_e568 * 2.09f)))));
    }
    if (kind_1 == 15u) {
        let n = (f32(instance_2) + 1f);
        let seed_1 = fract((n * vec4<f32>(0.618034f, 0.373397f, 0.84931f, 0.71963f)));
        let phase_2 = (n * 17.17f);
        let wing = ((t_2 * (0.68f + (0.55f * seed_1.w))) + phase_2);
        let bank = select((-17.7f + (seed_1.y * 6.7f)), (9f + (seed_1.y * 9f)), ((instance_2 % 3u) == 1u));
        p_2.x = ((57f * seed_1.x) - 28.5f);
        p_2.z = select(bank, ((seed_1.y * 18f) - 9f), ((instance_2 % 6u) == 5u));
        p_2.y = (0.38f + ((seed_1.z * seed_1.z) * 1.73f));
        let _e636 = p_2;
        p_2 = (_e636 + vec3<f32>(((0.67f * sin((wing * 0.53f))) + (0.17f * sin((wing * 1.9f)))), ((0.213f * sin(wing)) + (0.065f * cos((2.8f * wing)))), (0.45f * cos((wing * 0.87f)))));
        if walking_1 {
            let _e672 = p_2.x;
            p_2.x = ((eye_1.x + 5f) - (30f * fract((((eye_1.x + 5f) - _e672) / 30f))));
            if ((instance_2 % 3u) == 1u) {
                p_2.z = (select(-20.83f, -16.72f, (seed_1.y > 0.5f)) + (0.57f * sin((phase_2 + (wing * 0.54f)))));
                let _e699 = p_2.y;
                p_2.y = (_e699 * 0.68f);
            }
            let _e703 = p_2.y;
            let _e705 = p_2.x;
            let _e707 = p_2.z;
            let _e708 = rise(_e705, _e707);
            p_2.y = (_e703 + _e708);
        }
        let cycle_1 = ((phase_2 + (t_2 * (1.57f + (1.38f * seed_1.z)))) + (0.62f * sin(((0.91f * t_2) + phase_2))));
        let flash = (smoothstep(-0.41f, 0.95f, sin(cycle_1)) * (0.72f + (0.28f * sin(((cycle_1 * 1.7f) + phase_2)))));
        let _e740 = camera.frame.w;
        glow = (flash * smoothstep(0.15f, 0.93f, _e740));
        let _e750 = camera.angle.y;
        let _e755 = camera.angle.x;
        let view = (eye_1.xy + ((vec2<f32>(-(_e750), _e755) * eye_1.w) * lens_1.z));
        let _e762 = p_2;
        let ray_1 = normalize((_e762 - vec3<f32>(view.x, (eye_1.z * lens_1.z), view.y)));
        let _e771 = glow;
        let _e772 = p_2;
        let _e775 = camera.ball;
        let _e779 = fireflySpace(ray_1, (_e772 - _e775.xyz), 0.92f);
        glow = (_e771 * _e779);
        let _e784 = camera.light.w;
        if (_e784 >= 0f) {
            let _e787 = glow;
            let _e788 = p_2;
            let _e792 = camera.option.x;
            let _e796 = camera.option.y;
            let _e801 = fireflySpace(ray_1, (_e788 - vec3<f32>(_e792, 1.11f, _e796)), 1.31f);
            glow = (_e787 * _e801);
        }
        for (var j_1: u32 = 0u; (j_1 <= 2u); j_1 = (j_1 + 2u)) {
            {
                let _e810 = j_1;
                let focus = camera.marks[_e810];
                if (focus.w > 0f) {
                    let _e816 = glow;
                    let _e817 = p_2;
                    let _e824 = fireflySpace(ray_1, (_e817 - vec3<f32>(focus.x, 0.89f, focus.y)), 1.24f);
                    glow = (_e816 * _e824);
                }
            }
        }
        if walking_1 {
            let _e829 = glow;
            let _e832 = p_2.x;
            glow = (_e829 * (1f - smoothstep(15f, 24f, (eye_1.x - _e832))));
        }
        let _e840 = glow;
        material = vec4<f32>(_e840, seed_1.y, seed_1.w, 0f);
        let _e845 = glow;
        if (_e845 < 0.018f) {
            let _e853 = p_2;
            let _e855 = material;
            return Facet(vec4<f32>(0f, 0f, 2f, 1f), _e853, attr_1.xy, kind_1, _e855, 0f);
        }
    }
    if (kind_1 == 13u) {
        let _e863 = camera.light.w;
        if (_e863 < -2.5f) {
            let _e874 = p_2.x;
            p_2.x = ((eye_1.x + 7f) - (30f * fract((((eye_1.x + 7f) - _e874) / 30f))));
        }
        let key_1 = tint_1.w;
        let leaf = ((u32(key_1) % 9u) == 0u);
        let gust_1 = ((t_2 * (0.634f + (0.51f * fract((key_1 * 1.35f))))) + (key_1 * 13.72f));
        let _e900 = p_2.x;
        p_2.x = (_e900 + ((1.41f * sin((gust_1 * 0.51f))) + (0.561f * sin((gust_1 * 1.37f)))));
        let _e914 = p_2.z;
        p_2.z = (_e914 + (0.621f * cos((gust_1 * 0.613f))));
        let _e922 = p_2.y;
        p_2.y = (_e922 + (0.431f * sin((gust_1 + 1.37f))));
        let size = select((0.041f + (0.024f * fract((key_1 * 0.264f)))), (0.108f + (0.035f * fract((key_1 * 0.91f)))), leaf);
        let theta = (key_1 + (0.83f * cos((2f * gust_1))));
        let uv_8 = ((((attr_1.xy * 2f) - vec2(1f)) * size) * (0.74f + (0.26f * sin((gust_1 * 1.93f)))));
        let _e966 = p_2.x;
        p_2.x = (_e966 + dot(uv_8, vec2<f32>(cos(theta), sin(theta))));
        let _e973 = p_2.y;
        p_2.y = (_e973 + dot(uv_8, vec2<f32>(-(sin(theta)), cos(theta))));
    }
    let _e980 = p_2;
    offset_1 = (_e980.xz - eye_1.xy);
    if walking_1 {
        local_59 = (kind_1 >= 20u);
    } else {
        local_59 = false;
    }
    let _e990 = local_59;
    if _e990 {
        if !((kind_1 == 31u)) {
            local_60 = (kind_1 == 29u);
        } else {
            local_60 = true;
        }
        let _e999 = local_60;
        if _e999 {
            if (kind_1 == 31u) {
                local_61 = (instance_2 > 0u);
            } else {
                local_61 = false;
            }
            let _e1007 = local_61;
            if _e1007 {
                let _e1013 = p_2;
                let _e1015 = material;
                return Facet(vec4<f32>(0f, 0f, 2f, 1f), _e1013, attr_1.xy, kind_1, _e1015, 0f);
            }
            let _e1018 = p_2;
            offset_1 = _e1018.xz;
            if (instance_2 > 0u) {
                let _e1023 = p_2.z;
                let _e1027 = p_2.x;
                offset_1 = vec2<f32>((_e1023 * 1.72f), -(_e1027));
                let _e1032 = p_2.y;
                p_2.y = ((_e1032 * 0.77f) - 1.3f);
            }
        } else {
            if (instance_2 >= 4u) {
                let _e1039 = p_2;
                let q_3 = (_e1039.xz - vec2<f32>(23.2f, -21f));
                let root_2 = (5f - (30f * f32((instance_2 - 4u))));
                let garden = vec2<f32>(((root_2 + (0.81f * q_3.x)) + (0.25f * q_3.y)), ((-13.8f - (0.25f * q_3.x)) - (0.81f * q_3.y)));
                offset_1 = (garden - eye_1.xy);
                let _e1074 = p_2.y;
                let _e1079 = rise(garden.x, garden.y);
                p_2.y = ((_e1074 * 0.81f) + _e1079);
                let _e1082 = p_2.x;
                shift = (_e1082 - garden.x);
            } else {
                shift = (f32(instance_2) * 30f);
                let _e1089 = offset_1.x;
                let _e1090 = shift;
                offset_1.x = (_e1089 - _e1090);
                let _e1093 = p_2.z;
                if (_e1093 > -22.96f) {
                    let _e1097 = p_2.y;
                    let _e1099 = p_2.x;
                    let _e1100 = shift;
                    let _e1103 = p_2.z;
                    let _e1104 = rise((_e1099 - _e1100), _e1103);
                    p_2.y = (_e1097 + _e1104);
                }
            }
        }
    }
    let _e1107 = p_2.y;
    height_1 = _e1107;
    if !((kind_1 == 23u)) {
        local_62 = (kind_1 == 24u);
    } else {
        local_62 = true;
    }
    let _e1117 = local_62;
    if !(_e1117) {
        local_63 = (kind_1 == 33u);
    } else {
        local_63 = true;
    }
    let _e1124 = local_63;
    if _e1124 {
        let _e1128 = p_2.z;
        local_64 = (_e1128 > 0f);
    } else {
        local_64 = false;
    }
    let _e1132 = local_64;
    if _e1132 {
        let _e1136 = camera.frame.y;
        let _e1140 = camera.frame.z;
        let narrow = (1f - smoothstep(1.22f, 1.59f, (_e1136 / _e1140)));
        let slope = (((0.562f - lens_1.w) + (0.83f * narrow)) / lens_1.y);
        let fork = (5.1f - eye_1.y);
        let clearance_1 = (((lens_1.z * slope) + (fork * (eye_1.z - (eye_1.w * slope)))) / (eye_1.w + (eye_1.z * slope)));
        let lift = (clearance_1 - 4.84f);
        let _e1173 = height_1;
        height_1 = (_e1173 + (0.5f * (lift + sqrt(((lift * lift) + 0.04f)))));
        let _e1185 = camera.impact.x;
        if (_e1185 != 0f) {
            let _e1188 = height_1;
            let _e1192 = camera.option.z;
            height_1 = (_e1188 + (3.2f * smoothstep(0f, 0.27f, _e1192)));
        }
    }
    let _e1199 = offset_1;
    let _e1200 = height_1;
    let _e1201 = projectPoint(_e1199, _e1200);
    if (kind_1 == 15u) {
        let _e1205 = material.z;
        let metres = (0.22f + (0.11f * _e1205));
        let radius = min((lens_1.y * metres), (max(0f, _e1201.w) * 0.105f));
        let _e1227 = camera.frame.z;
        let _e1231 = camera.frame.y;
        let offsetXY = (((attr_1.xy * 2f) - vec2(1f)) * vec2<f32>((_e1227 / _e1231), 1f));
        let _e1237 = material.x;
        material.x = (_e1237 * smoothstep(2.2f, 5.5f, _e1201.w));
        let _e1248 = p_2;
        let _e1250 = material;
        return Facet(vec4<f32>((_e1201.xy + (offsetXY * radius)), _e1201.zw), _e1248, attr_1.xy, kind_1, _e1250, 0f);
    }
    let _e1253 = p_2;
    let _e1255 = material;
    let _e1256 = shift;
    return Facet(_e1201, _e1253, attr_1.xy, kind_1, _e1255, _e1256);
}

fn hash(p_3: vec2<f32>) -> f32 {
    var q_1: vec3<f32>;

    q_1 = fract((vec3<f32>(p_3.xyx) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e10 = q_1;
    let _e11 = q_1;
    let _e12 = q_1;
    q_1 = (_e10 + vec3(dot(_e11, (_e12.yzx + vec3(33.33f)))));
    let _e21 = q_1.x;
    let _e23 = q_1.y;
    let _e26 = q_1.z;
    return fract(((_e21 + _e23) * _e26));
}

fn streetX(x_3: f32) -> f32 {
    return ((fract(((x_3 + 2.5f) / 30f)) * 30f) - 2.5f);
}

fn bend(x_4: f32) -> f32 {
    let _e1 = promenade(x_4);
    return (10.6f * smoothstep(19f, 57f, _e1));
}

fn seedOak(p_4: vec2<f32>) -> f32 {
    var a: vec3<f32>;

    a = fract((vec3<f32>(p_4.xyx) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e10 = a;
    let _e11 = a;
    let _e12 = a;
    a = (_e10 + vec3(dot(_e11, (_e12.yxz + vec3(33.33f)))));
    let _e21 = a.x;
    let _e23 = a.y;
    let _e26 = a.z;
    return fract(((_e21 + _e23) * _e26));
}

fn leafMass(p_5: vec2<f32>) -> f32 {
    let cell = floor(p_5);
    let f_2 = fract(p_5);
    let s = ((f_2 * f_2) * (vec2(3f) - (2f * f_2)));
    let _e10 = seedOak(cell);
    let _e15 = seedOak((cell + vec2<f32>(1f, 0f)));
    let _e22 = seedOak((cell + vec2<f32>(0f, 1f)));
    let _e26 = seedOak((cell + vec2(1f)));
    return mix(mix(_e10, _e15, s.x), mix(_e22, _e26, s.x), s.y);
}

fn boxline(p_6: vec2<f32>, e: vec2<f32>) -> f32 {
    let d_1 = (abs(p_6) - e);
    return abs(max(d_1.x, d_1.y));
}

fn chalk(p_7: vec2<f32>) -> f32 {
    var d: f32;

    let a_2 = abs(p_7);
    let box = (vec2<f32>(26.25f, 17f) - a_2);
    let spot = length((box - vec2<f32>(5.5f, 17f)));
    d = min(max(a_2.x, (a_2.y - 17f)), abs((length(a_2) - 4.575f)));
    let _e22 = d;
    let _e26 = boxline(a_2, vec2<f32>(26.25f, 17f));
    d = min(_e22, _e26);
    let _e28 = d;
    let _e36 = boxline((box - vec2<f32>(4.125f, 17f)), vec2<f32>(4.125f, 10.08f));
    d = min(_e28, _e36);
    let _e38 = d;
    let _e46 = boxline((box - vec2<f32>(1.375f, 17f)), vec2<f32>(1.375f, 5.45f));
    d = min(_e38, _e46);
    let _e48 = d;
    d = min(_e48, max((8.25f - box.x), abs((spot - 4.575f))));
    let _e57 = d;
    d = min(_e57, max(max(-(box.x), -(box.y)), abs((length(box) - 0.64f))));
    let _e69 = d;
    d = min(_e69, min((spot - 0.102f), (length(a_2) - 0.11f)));
    let _e77 = d;
    return (1f - smoothstep(0.021f, 0.063f, _e77));
}

fn nearBoots(p_8: vec2<f32>) -> bool {
    var local_65: bool;

    let _e3 = camera.footprint;
    if all((p_8 >= _e3.xy)) {
        let _e11 = camera.footprint;
        local_65 = all((p_8 <= _e11.zw));
    } else {
        local_65 = false;
    }
    let _e16 = local_65;
    return _e16;
}

fn canopy(p_9: vec3<f32>) -> f32 {
    let t_3 = camera.frame.x;
    let _e20 = camera.projection.z;
    let pt = ((p_9.xz + (vec2<f32>(1.56f, 0.88f) * p_9.y)) + select(vec2(0f), vec2<f32>(-4f, -2.5f), (_e20 == 22f)));
    let crown = (pt.y - ((2.68f + (3.29f * cos(((0.269f * pt.x) + 1.3f)))) + (0.96f * cos(((0.731f * pt.x) - 0.8f)))));
    let far = ((-(pt.y) - 12.7f) + (3.61f * sin(((0.301f * pt.x) + 0.68f))));
    let edge = max(far, crown);
    if (edge < -4.4f) {
        return 0f;
    }
    let q_4 = vec2<f32>((pt.x - (0.251f * pt.y)), (pt.y + (0.311f * pt.x)));
    let _e78 = leafMass((q_4 * vec2<f32>(0.65f, 0.88f)));
    let _e83 = leafMass((q_4 * vec2<f32>(1.61f, 2.21f)));
    let flutter = vec2<f32>(sin(((1.07f * t_3) + (19f * _e78))), cos(((1.35f * t_3) + (21f * _e83))));
    let _e104 = leafMass(((q_4 * vec2<f32>(4.6f, 6.13f)) + (flutter * 0.062f)));
    let gap = (((0.43f * _e78) + (0.39f * _e83)) + (0.18f * _e104));
    let shade_3 = smoothstep(-0.54f, 0.56f, (edge + ((gap - 0.48f) * 9.4f)));
    let speckles = (1f - smoothstep(0.152f, 0.271f, (gap + (0.263f * (_e104 - 0.5f)))));
    return (shade_3 * (1f - (0.977f * speckles)));
}

fn sq(x_5: f32) -> f32 {
    return (x_5 * x_5);
}

fn atlas(q_2: vec2<f32>, secondary: bool) -> vec2<f32> {
    let _e5 = camera.light.x;
    let _e12 = camera.light.y;
    let p_24 = (((q_2 - vec2<f32>(_e5, 0f)) / vec2(_e12)) + vec2(0.5f));
    let _e30 = camera.frame.w;
    return vec2<f32>(p_24.x, select(p_24.y, ((p_24.y * 0.5f) + select(0f, 0.5f, secondary)), (_e30 > 0.005f)));
}

fn meadowVisibility(uv_1: vec2<f32>, reference: f32) -> f32 {
    let _e5 = textureDimensions(shadowMap, 0i);
    let size_1 = vec2<i32>(_e5);
    let last = (size_1 - vec2(1i));
    let texel = clamp(((uv_1 * vec2<f32>(size_1)) - vec2(0.5f)), vec2(0f), vec2<f32>(last));
    let a_3 = vec2<i32>(texel);
    let b = min((a_3 + vec2(1i)), last);
    let f_3 = fract(texel);
    let _e26 = textureNumLevels(shadowMap);
    let _e29 = min(u32(0i), (_e26 - 1u));
    let _e30 = textureDimensions(shadowMap, _e29);
    let _e35 = textureLoad(shadowMap, min(vec2<u32>(a_3), (_e30 - vec2(1u))), _e29);
    let _e40 = textureNumLevels(shadowMap);
    let _e43 = min(u32(0i), (_e40 - 1u));
    let _e44 = textureDimensions(shadowMap, _e43);
    let _e49 = textureLoad(shadowMap, min(vec2<u32>(vec2<i32>(b.x, a_3.y)), (_e44 - vec2(1u))), _e43);
    let _e54 = textureNumLevels(shadowMap);
    let _e57 = min(u32(0i), (_e54 - 1u));
    let _e58 = textureDimensions(shadowMap, _e57);
    let _e63 = textureLoad(shadowMap, min(vec2<u32>(vec2<i32>(a_3.x, b.y)), (_e58 - vec2(1u))), _e57);
    let _e65 = textureNumLevels(shadowMap);
    let _e68 = min(u32(0i), (_e65 - 1u));
    let _e69 = textureDimensions(shadowMap, _e68);
    let _e74 = textureLoad(shadowMap, min(vec2<u32>(b), (_e69 - vec2(1u))), _e68);
    let taps = vec4<f32>(_e35, _e49, _e63, _e74);
    let lit_2 = step(vec4(reference), taps);
    return mix(mix(lit_2.x, lit_2.y, f_3.x), mix(lit_2.z, lit_2.w, f_3.x), f_3.y);
}

fn tuftLight(root_1: vec2<f32>, fill: bool) -> f32 {
    let _e2 = atlas(root_1, fill);
    let _e9 = camera.light.y;
    let a_4 = (vec2<f32>(0.046f, 0.021f) / vec2(_e9));
    let b_1 = vec2<f32>(-(a_4.y), a_4.x);
    let _e18 = meadowVisibility(_e2, 0.973f);
    let _e22 = meadowVisibility((_e2 + a_4), 0.973f);
    let _e27 = meadowVisibility((_e2 - a_4), 0.973f);
    let _e32 = meadowVisibility((_e2 + b_1), 0.973f);
    let _e37 = meadowVisibility((_e2 - b_1), 0.973f);
    return (0.2f * ((((_e18 + _e22) + _e27) + _e32) + _e37));
}

fn sunTown(p_10: vec3<f32>) -> vec2<f32> {
    return ((((p_10.xz + (vec2<f32>(1.56f, 0.88f) * p_10.y)) + vec2<f32>(0f, 19f)) / vec2<f32>(120f, 80f)) + vec2(0.5f));
}

fn meadowVisibility_1(uv_2: vec2<f32>, reference_1: f32) -> f32 {
    let _e5 = textureDimensions(villageDepth, 0i);
    let size_2 = vec2<i32>(_e5);
    let last_1 = (size_2 - vec2(1i));
    let texel_1 = clamp(((uv_2 * vec2<f32>(size_2)) - vec2(0.5f)), vec2(0f), vec2<f32>(last_1));
    let a_5 = vec2<i32>(texel_1);
    let b_2 = min((a_5 + vec2(1i)), last_1);
    let f_4 = fract(texel_1);
    let _e26 = textureNumLevels(villageDepth);
    let _e29 = min(u32(0i), (_e26 - 1u));
    let _e30 = textureDimensions(villageDepth, _e29);
    let _e35 = textureLoad(villageDepth, min(vec2<u32>(a_5), (_e30 - vec2(1u))), _e29);
    let _e40 = textureNumLevels(villageDepth);
    let _e43 = min(u32(0i), (_e40 - 1u));
    let _e44 = textureDimensions(villageDepth, _e43);
    let _e49 = textureLoad(villageDepth, min(vec2<u32>(vec2<i32>(b_2.x, a_5.y)), (_e44 - vec2(1u))), _e43);
    let _e54 = textureNumLevels(villageDepth);
    let _e57 = min(u32(0i), (_e54 - 1u));
    let _e58 = textureDimensions(villageDepth, _e57);
    let _e63 = textureLoad(villageDepth, min(vec2<u32>(vec2<i32>(a_5.x, b_2.y)), (_e58 - vec2(1u))), _e57);
    let _e65 = textureNumLevels(villageDepth);
    let _e68 = min(u32(0i), (_e65 - 1u));
    let _e69 = textureDimensions(villageDepth, _e68);
    let _e74 = textureLoad(villageDepth, min(vec2<u32>(b_2), (_e69 - vec2(1u))), _e68);
    let taps_1 = vec4<f32>(_e35, _e49, _e63, _e74);
    let lit_3 = step(vec4(reference_1), taps_1);
    return mix(mix(lit_3.x, lit_3.y, f_4.x), mix(lit_3.z, lit_3.w, f_4.x), f_4.y);
}

fn focusWeight(i_2: Facet, walking: bool) -> f32 {
    let _e5 = camera.projection.z;
    let relative = ((_e5 * i_2.position.w) - 1f);
    let near = (smoothstep(16.38f, 19.18f, i_2.pos.z) * smoothstep(0.12f, 0.81f, relative));
    let _e27 = camera.spin.w;
    return select(select(1f, (1f - (0.95f * near)), (_e27 < 0f)), min(1f, abs(relative)), walking);
}

fn grassLeaf(id: f32, lane: f32, h: f32, count: f32, key: f32, skew: f32) -> vec2<f32> {
    let r_1 = fract((((vec3<f32>(0.748f, 0.429f, 0.157f) * id) + (key * vec3<f32>(31.7f, 13.4f, 73.1f))) * ((id + 4.73f) + (3.22f * key))));
    let centre = (((id + 0.5f) / count) - 0.5f);
    let _e35 = sq((centre + skew));
    let height_2 = ((0.46f + (0.54f * r_1.x)) * (1f - (1.22f * _e35)));
    let f_5 = (h / max(height_2, 0.08f));
    let d_2 = (((lane - id) - 0.5f) - ((r_1.y - 0.5f) * (0.43f + ((0.72f * f_5) * f_5))));
    let taper = max(0f, (1f - (f_5 * f_5)));
    let cap = mix((taper * taper), sqrt(taper), r_1.z);
    let _e72 = sq((centre + skew));
    let _e81 = camera.eye.z;
    let foot = (max(0f, (((0.24f * r_1.x) - 0.073f) + (0.42f * _e72))) * smoothstep(0.024f, 0.24f, _e81));
    let stalk = smoothstep(foot, ((foot + 0.076f) + (0.18f * r_1.y)), h);
    let width_1 = (((0.443f + (0.348f * r_1.z)) * cap) * (0.07f + (0.93f * stalk)));
    return vec2<f32>(min(min((width_1 - abs(d_2)), (height_2 - h)), (h - foot)), r_1.z);
}

fn targetInk(p_11: vec2<f32>, base: vec3<f32>) -> vec3<f32> {
    var tint_2: vec3<f32>;

    let _e4 = camera.option;
    let v_1 = (p_11 - _e4.xy);
    let d_3 = length(v_1);
    if (d_3 > 1.58f) {
        return base;
    }
    let t_4 = camera.frame.x;
    let hit = camera.ball.w;
    let r_2 = ((0.724f + (0.131f * hit)) + (0.028f * sin((t_4 * 5.2f))));
    let dir = (v_1 / vec2(max(0.001f, d_3)));
    let wheel = (t_4 * 1.63f);
    let az = dot(dir, vec2<f32>(cos(wheel), sin(wheel)));
    let sweep = abs(dot(dir, vec2<f32>(-(sin(wheel)), cos(wheel))));
    let _e50 = hash(floor(((dir + vec2(0.1f)) * 32f)));
    let tooth = (_e50 - 0.5f);
    let distance_ = abs((((d_3 - r_2) + ((0.057f * az) * az)) + (0.047f * tooth)));
    let fat = ((0.047f + (0.046f * sweep)) + (0.027f * hit));
    let golden = vec3<f32>(1f, 0.881f, 0.108f);
    let ink = vec3<f32>(0.028f, 0.046f, 0.129f);
    let pearl = vec3<f32>(1f, 1f, 0.809f);
    let thick = (1f - smoothstep((fat + 0.033f), (fat + 0.061f), distance_));
    let fill_2 = (1f - smoothstep((fat - 0.016f), (fat + 0.015f), distance_));
    let gap_1 = smoothstep(0.08f, 0.23f, (sweep + (0.083f * tooth)));
    let rim = (1f - smoothstep(0.01f, 0.038f, abs(((((d_3 - r_2) - 0.166f) + (0.063f * az)) + (0.033f * tooth)))));
    let white = (1f - smoothstep(0.015f, 0.035f, abs((((d_3 - r_2) + 0.022f) + (0.046f * tooth)))));
    let _e135 = sq(((d_3 - r_2) * 3.86f));
    tint_2 = (base + (vec3<f32>(0.27f, 0.167f, 0f) * exp(-(_e135))));
    let _e141 = tint_2;
    tint_2 = mix(_e141, ink, (thick * gap_1));
    let _e144 = tint_2;
    tint_2 = mix(_e144, mix(golden, pearl, white), (fill_2 * gap_1));
    let _e148 = tint_2;
    tint_2 = mix(_e148, pearl, (rim * smoothstep(0.57f, 0.99f, sweep)));
    let _e156 = camera.option;
    let _e160 = camera.option;
    let stroke_1 = dot(dir, normalize(((_e156.zw - _e160.xy) + vec2(0.001f))));
    let tail = ((1f - smoothstep(0.088f, 0.124f, abs(((d_3 - r_2) - 0.39f)))) * smoothstep(0.96f, 1f, stroke_1));
    let split = abs((((distance_ - 0.257f) + (0.11f * az)) + (0.071f * tooth)));
    let dash = (((1f - smoothstep(0.012f, 0.046f, split)) * smoothstep(0.77f, 0.932f, abs(az))) * (0.38f + (0.62f * hit)));
    let _e205 = tint_2;
    return mix(_e205, golden, max(dash, tail));
}

fn clamp01_(v: f32) -> f32 {
    return clamp(v, 0f, 1f);
}

fn controlInk(p_12: vec2<f32>, col_1: vec3<f32>, mark: vec4<f32>, brush: vec4<f32>) -> vec3<f32> {
    var local_66: bool;
    var c_1: vec3<f32>;

    let delta_1 = (p_12 - mark.xy);
    let d2_ = dot(delta_1, delta_1);
    if !((d2_ > ((2.89f * mark.z) * mark.z))) {
        local_66 = (d2_ < ((0.31f * mark.z) * mark.z));
    } else {
        local_66 = true;
    }
    let _e23 = local_66;
    if _e23 {
        return col_1;
    }
    let d_4 = sqrt(d2_);
    let r_3 = (d_4 / mark.z);
    let v_2 = (delta_1 / vec2(d_4));
    let x_6 = dot(v_2, brush.xy);
    let y = dot(v_2, vec2<f32>(-(brush.y), brush.x));
    let ink_1 = vec3<f32>(0.032f, 0.056f, 0.135f);
    let dye_1 = select(vec3<f32>(1f, 0.875f, 0.16f), select(vec3<f32>(0.135f, 0.81f, 0.715f), vec3<f32>(1f, 0.463f, 0.255f), (mark.w > 2.5f)), (mark.w > 1.5f));
    let white_1 = vec3<f32>(1f, 1f, 0.9f);
    let rush = max(brush.w, 0f);
    let show = select(0f, 1f, (brush.w >= 0f));
    let _e76 = camera.angle.y;
    let _e81 = camera.angle.x;
    let foreshorten = abs(dot(v_2, vec2<f32>(-(_e76), _e81)));
    let aa_1 = (brush.z * (1f + (1.67f * foreshorten)));
    let _e94 = hash(floor((v_2 * 39f)));
    let dry = (_e94 - 0.5f);
    let edge_1 = ((r_3 - 1f) + (show * (((0.031f * y) + (0.023f * dry)) + ((0.021f * x_6) * y))));
    let belly_1 = (smoothstep(-0.87f, 0.92f, (x_6 - (0.58f * y))) * show);
    let width_2 = ((((0.046f + (0.69f * aa_1)) + (0.066f * belly_1)) + (0.03f * rush)) + (0.047f * foreshorten));
    let under = (1f - smoothstep(-(aa_1), aa_1, ((((abs(edge_1) - width_2) - 0.065f) - (0.68f * aa_1)) - (0.03f * foreshorten))));
    let paint = (1f - smoothstep(-(aa_1), aa_1, (abs(edge_1) - width_2)));
    let shine = (smoothstep(0.69f, 0.99f, x_6) * (1f - smoothstep(-(aa_1), aa_1, (abs((edge_1 + 0.033f)) - 0.052f))));
    c_1 = mix(col_1, ink_1, (0.95f * under));
    let _e167 = c_1;
    c_1 = mix(_e167, mix(dye_1, white_1, (show * ((0.97f * shine) + (0.19f * rush)))), paint);
    if (show == 0f) {
        let _e178 = c_1;
        return _e178;
    }
    let _e183 = clamp01_((-(y) + (0.36f * x_6)));
    let flare = ((((r_3 - 1.19f) - (0.166f * _e183)) - (0.147f * rush)) + (0.064f * dry));
    let sweep_1 = smoothstep(0.15f, 0.98f, (_e183 + (0.46f * rush)));
    let taper_1 = ((0.062f * _e183) + (0.028f * rush));
    let _e206 = c_1;
    c_1 = mix(_e206, ink_1, (sweep_1 * (1f - smoothstep(-(aa_1), aa_1, ((abs(flare) - taper_1) - 0.052f)))));
    let _e217 = c_1;
    c_1 = mix(_e217, mix(dye_1, white_1, 0.42f), (sweep_1 * (1f - smoothstep(-(aa_1), aa_1, (abs(flare) - taper_1)))));
    let spark = abs(vec2<f32>((r_3 - 1.09f), y));
    let cut_1 = (min((spark.x + (0.36f * spark.y)), (spark.y + (0.44f * spark.x))) + (0.23f * min(spark.x, spark.y)));
    let _e256 = camera.frame.x;
    let flash_1 = ((0.056f + (0.09f * rush)) + (0.061f * max(0f, sin((floor((_e256 * 12f)) * 0.81f)))));
    let glint = (max(0f, x_6) * (1f - smoothstep((flash_1 - aa_1), (flash_1 + aa_1), cut_1)));
    let _e276 = c_1;
    return mix(_e276, white_1, glint);
}

fn pitchInk(p_13: vec2<f32>, base_1: vec3<f32>) -> vec3<f32> {
    var c_2: vec3<f32>;

    c_2 = base_1;
    let _e6 = camera.light.w;
    if (_e6 >= 0f) {
        let _e9 = c_2;
        let _e10 = targetInk(p_13, _e9);
        c_2 = _e10;
    }
    let _e15 = camera.marks[0].w;
    if (_e15 > 0f) {
        let _e18 = c_2;
        let _e22 = camera.marks[0];
        let _e26 = camera.marks[1];
        let _e27 = controlInk(p_13, _e18, _e22, _e26);
        c_2 = _e27;
    }
    let _e32 = camera.marks[2].w;
    if (_e32 > 0f) {
        let _e35 = c_2;
        let _e39 = camera.marks[2];
        let _e43 = camera.marks[3];
        let _e44 = controlInk(p_13, _e35, _e39, _e43);
        c_2 = _e44;
    }
    let _e45 = c_2;
    return _e45;
}

fn leather(world: vec3<f32>, ppm: f32) -> vec4<f32> {
    var first: f32;
    var second: f32 = 0f;

    let _e4 = camera.ball;
    let n_1 = normalize((world - _e4.xyz));
    let _e11 = camera.angle.y;
    let _e16 = camera.angle.x;
    let forward = vec2<f32>(-(_e11), _e16);
    let _e22 = camera.eye.w;
    let _e27 = camera.eye.z;
    let _e32 = camera.eye.w;
    let eye_2 = vec3<f32>((forward.x * _e22), _e27, (forward.y * _e32));
    let _e38 = camera.projection.z;
    let _e44 = camera.eye.x;
    let _e51 = camera.eye.y;
    let face = normalize(((eye_2 * _e38) - vec3<f32>((world.x - _e44), world.y, (world.z - _e51))));
    let _e67 = camera.frame.w;
    let light = normalize(mix(vec3<f32>(0.52f, 0.81f, 0.32f), vec3<f32>(-0.37f, 0.72f, 0.65f), _e67));
    let rim_1 = max(0f, dot(n_1, face));
    let _e76 = camera.spin.x;
    let rx = cos(_e76);
    let _e81 = camera.spin.x;
    let ry = sin(_e81);
    let _e86 = camera.spin.y;
    let tz = cos(_e86);
    let _e91 = camera.spin.y;
    let ty = sin(_e91);
    let _e96 = camera.angle;
    let _e104 = camera.eye.z;
    let _e109 = camera.eye.w;
    let a_6 = vec3<f32>(dot(n_1.xz, _e96.xy), ((dot(n_1.xz, forward) * _e104) - (_e109 * n_1.y)), dot(n_1, eye_2));
    let v_3 = vec3<f32>(((rx * a_6.x) + (ry * a_6.y)), ((rx * a_6.y) - (ry * a_6.x)), a_6.z);
    let b_3 = vec3<f32>(v_3.x, ((v_3.y * tz) + (v_3.z * ty)), ((v_3.z * tz) - (v_3.y * ty)));
    first = abs(b_3.z);
    for (var i_3: i32 = 0i; (i_3 < 5i); i_3 = (i_3 + 1i)) {
        {
            let _e149 = i_3;
            let angle = ((f32(_e149) * 1.2566371f) + 0.24f);
            let d_5 = abs(dot(b_3, vec3<f32>((0.8944272f * cos(angle)), (0.8944272f * sin(angle)), 0.4472136f)));
            let _e165 = second;
            let _e166 = first;
            second = max(_e165, min(_e166, d_5));
            let _e169 = first;
            first = max(_e169, d_5);
        }
    }
    let _e177 = camera.spin.z;
    let span_1 = (ppm * _e177);
    let aa_2 = clamp((0.57f / span_1), 0.009f, 0.125f);
    let _e184 = second;
    let _e185 = first;
    let boundary = (_e184 - (_e185 * 0.774116f));
    let dark = (1f - smoothstep(-(aa_2), aa_2, boundary));
    let _e195 = first;
    let _e196 = second;
    let seam = ((1f - smoothstep(0.008f, (0.012f + aa_2), min((_e195 - _e196), abs(boundary)))) * smoothstep(13f, 26f, span_1));
    let key_2 = dot(n_1, light);
    let _e220 = camera.frame.w;
    let base_4 = mix(vec3<f32>(0.76f, 0.744f, 0.725f), vec3<f32>(0.56f, 0.691f, 0.807f), _e220);
    let _e233 = camera.frame.w;
    let sun_1 = mix(vec3<f32>(1f, 0.988f, 0.93f), vec3<f32>(0.9f, 0.983f, 1f), _e233);
    let shade_4 = (mix(base_4, sun_1, smoothstep(-0.41f, 0.3f, key_2)) + vec3((0.075f * max(0f, key_2))));
    let gloss = (0.13f * pow(max(0f, dot(n_1, normalize((light + face)))), 31f));
    let panel = mix(vec3<f32>(0.038f, 0.057f, 0.101f), vec3<f32>(0.13f, 0.16f, 0.22f), max(0f, key_2));
    let c_3 = (mix(shade_4, panel, max(dark, (seam * 0.65f))) + vec3(gloss));
    let _e274 = camera.light.w;
    if (_e274 == -2f) {
        let spark_1 = dot(n_1, vec3<f32>(0.929f, 0.374f, 0.01f));
        let lit_4 = smoothstep(0.32f, 0.91f, spark_1);
        let dusk_1 = mix((c_3 * vec3<f32>(0.772f, 0.682f, 0.652f)), (c_3 * vec3<f32>(1.11f, 0.92f, 0.762f)), lit_4);
        let honey = mix(vec3<f32>(1f, 0.53f, 0.106f), vec3<f32>(1f, 0.965f, 0.84f), smoothstep(0.39f, 0.78f, spark_1));
        let glint_1 = max((1f - smoothstep(0.16f, 0.23f, rim_1)), smoothstep(0.72f, 0.87f, spark_1));
        return vec4<f32>(mix(dusk_1, honey, glint_1), 1f);
    }
    let edge_2 = clamp((1.4f / span_1), 0.046f, 0.3f);
    return vec4<f32>(mix(vec3<f32>(0.035f, 0.053f, 0.087f), c_3, smoothstep((edge_2 * 0.66f), (edge_2 * 1.47f), (rim_1 * rim_1))), 1f);
}

fn net(i_4: Facet, uvWidth: vec2<f32>) -> vec4<f32> {
    var local_67: bool;

    let density = select(select(vec2<f32>(31f, 11f), vec2<f32>(6f, 31f), (i_4.tint.w == 1f)), vec2<f32>(6f, 11f), (i_4.tint.w == 2f));
    let line = (i_4.uv * density);
    let grid = abs((fract((line + vec2(0.5f))) - vec2(0.5f)));
    let _e34 = camera.impact.x;
    if (_e34 != 0f) {
        let _e42 = camera.option.y;
        local_67 = (_e42 > 0.5f);
    } else {
        local_67 = false;
    }
    let close = local_67;
    let _e50 = camera.option.x;
    let stress = select(0f, smoothstep(0f, 1.68f, _e50), close);
    let thick_1 = select(0.045f, (0.02f + (0.006f * stress)), close);
    let width_3 = clamp(((uvWidth * density) * 0.62f), vec2(0.002f), vec2(0.137f));
    let wire = (vec2(1f) - smoothstep((vec2(thick_1) - width_3), (vec2(thick_1) + width_3), grid));
    let knots = (1f - smoothstep(0.033f, 0.062f, length(grid)));
    let alpha = (max(max(wire.x, wire.y), knots) * select(0.78f, 0.97f, close));
    if (alpha < 0.014f) {
        discard;
    }
    let sun_2 = mix(vec3<f32>(0.718f, 0.635f, 0.507f), vec3<f32>(1f, 0.97f, 0.824f), i_4.uv.y);
    let _e112 = camera.frame.w;
    let _e121 = camera.light.w;
    let thread = select(mix(sun_2, vec3<f32>(0.705f, 0.779f, 0.878f), _e112), vec3<f32>(0.995f, 0.682f, 0.343f), (_e121 == -1.5f));
    let _e136 = camera.impact.x;
    let warmth = select(vec3<f32>(0.15f, 0.77f, 0.84f), vec3<f32>(1f, 0.44f, 0.08f), (_e136 < 0f));
    let _e144 = camera.impact;
    let strain = (stress * exp((-(length((i_4.pos.zy - _e144.yz))) * 1.09f)));
    let gild = (sin(((line.x + line.y) * 22f)) * 0.036f);
    let col_4 = (((thread + (strain * ((0.36f * warmth) + vec3(0.26f)))) + vec3(gild)) + vec3((0.21f * knots)));
    return vec4<f32>((col_4 * alpha), alpha);
}

fn airborne(i_5: Facet) -> vec4<f32> {
    let key_3 = i_5.tint.w;
    let t_5 = camera.frame.x;
    let moon = camera.frame.w;
    let f_6 = ((i_5.uv * 2f) - vec2(1f));
    let d_6 = length(f_6);
    let phase_3 = (0.5f + (0.5f * sin(((key_3 * 2.61f) + (t_5 * 1.733f)))));
    let blink = smoothstep(0.08f, 0.83f, phase_3);
    if ((u32(key_3) % 9u) == 0u) {
        let vein = (f_6.y + (0.19f * (1f - (f_6.x * f_6.x))));
        let edge_3 = (abs(vein) - (0.52f - ((f_6.x * f_6.x) * 0.56f)));
        let alpha_1 = (((1f - smoothstep(-0.13f, 0.09f, edge_3)) * (0.46f + (0.52f * blink))) * (1f - (0.74f * moon)));
        let c_4 = mix(vec3<f32>(0.509f, 0.571f, 0.087f), vec3<f32>(0.977f, 0.827f, 0.238f), smoothstep(-0.06f, 0.08f, vein));
        return vec4<f32>((c_4 * alpha_1), alpha_1);
    }
    let alpha_2 = (((0.58f * exp(((-(d_6) * d_6) * 17f))) + (0.31f * exp(((-(d_6) * d_6) * 4f)))) * blink);
    return vec4<f32>((mix(vec3<f32>(1f, 0.971f, 0.768f), vec3<f32>(0.965f, 1f, 0.399f), moon) * alpha_2), alpha_2);
}

fn noise(p_14: vec2<f32>) -> f32 {
    let cell_1 = floor(p_14);
    let f_7 = fract(p_14);
    let s_1 = ((f_7 * f_7) * (vec2(3f) - (2f * f_7)));
    let _e10 = hash(cell_1);
    let _e15 = hash((cell_1 + vec2<f32>(1f, 0f)));
    let a_7 = mix(_e10, _e15, s_1.x);
    let _e22 = hash((cell_1 + vec2<f32>(0f, 1f)));
    let _e26 = hash((cell_1 + vec2(1f)));
    let b_4 = mix(_e22, _e26, s_1.x);
    return mix(a_7, b_4, s_1.y);
}

fn frond(uv_3: vec2<f32>, aa: f32, wind: f32) -> f32 {
    let k = floor(uv_3);
    let _e7 = hash((k + vec2(18.6f)));
    let _e11 = hash((k - vec2(11f)));
    let q_5 = ((fract(uv_3) - vec2<f32>(0.5f, 0.636f)) + vec2<f32>((0.46f * (_e11 - 0.5f)), (0.397f * (_e7 - 0.5f))));
    let height_3 = (0.277f + (0.227f * _e7));
    let _e34 = clamp01_((-(q_5.y) / height_3));
    let taper_2 = ((0.106f * (1f - _e34)) + 0.018f);
    let x_7 = ((q_5.x + (_e34 * ((0.28f * _e11) - 0.14f))) + ((_e34 * _e34) * (((0.172f * _e7) - 0.052f) + wind)));
    let left = (abs((x_7 + (0.181f * _e34))) - taper_2);
    let right = ((abs((x_7 - (0.173f * _e34))) - (taper_2 * 0.798f)) + ((_e34 * _e34) * (0.026f + (0.08f * _e11))));
    let edge_4 = (1f - smoothstep(-(aa), aa, min(left, right)));
    let stroke_2 = (smoothstep(0f, 0.29f, _e34) * (1f - smoothstep(0.83f, 1f, _e34)));
    return ((edge_4 * stroke_2) * (((_e11 * 0.69f) - 0.44f) + (_e7 * 0.297f)));
}

fn clover(p_15: vec2<f32>, drift: f32, ppm_1: f32) -> vec2<f32> {
    let cell_2 = floor(p_15);
    let _e4 = hash(cell_2);
    let _e8 = hash((cell_2 + vec2(373.6f)));
    let open = smoothstep(0.689f, 0.837f, (drift + (_e4 * 0.259f)));
    let q_6 = ((fract(p_15) - vec2(0.5f)) + (0.39f * (vec2<f32>(_e4, _e8) - vec2(0.5f))));
    let q2_ = (q_6 + vec2<f32>((0.105f + (0.094f * _e8)), (0.346f * (_e8 - 0.59f))));
    let q3_ = (q_6 - vec2<f32>((0.094f + (0.077f * _e4)), (0.314f * (_e4 - 0.32f))));
    let d_7 = min(length(q_6), min(((0.863f + (0.684f * _e4)) * length(q2_)), ((1.1f + (0.717f * _e8)) * length(q3_))));
    let aa_3 = clamp((1.54f / ppm_1), 0.008f, 0.061f);
    let size_3 = (0.032f + (0.042f * _e8));
    let flower = (1f - smoothstep((size_3 - aa_3), (size_3 + aa_3), d_7));
    return vec2<f32>((flower * open), (step(0.902f, _e8) + (0.42f * (1f - smoothstep(0.008f, 0.025f, d_7)))));
}

fn townSun(p_16: vec3<f32>) -> f32 {
    let _e1 = sunTown(p_16);
    if any((abs((_e1 - vec2(0.5f))) > vec2(0.498f))) {
        return 1f;
    }
    let refDepth = (0.985f - (0.042f * (p_16.y + 0.062f)));
    let offset_2 = vec2<f32>(0.00037f, 0.00021f);
    let side = vec2<f32>(-(offset_2.y), offset_2.x);
    let _e28 = function_((_e1 + offset_2), refDepth);
    let _e32 = function_((_e1 - offset_2), refDepth);
    let _e36 = function_((_e1 + side), refDepth);
    let _e40 = function_((_e1 - side), refDepth);
    return ((((_e28 + _e32) + _e36) + _e40) * 0.25f);
}

fn lightPool(p_17: vec3<f32>) -> f32 {
    let dx_1 = min(min(abs((p_17.x + 35.8f)), abs((p_17.x + 14.27f))), min(abs((p_17.x - 4.62f)), min(abs((p_17.x - 15.93f)), abs((p_17.x - 38.71f)))));
    let dy = (p_17.z + 22.47f);
    return (exp((-0.089f * ((dx_1 * dx_1) + (dy * dy)))) * (1f - smoothstep(2.8f, 4.78f, p_17.y)));
}

fn pathStone(p_18: vec2<f32>, shade_1: f32, grain: f32, night: f32, ppm_2: f32) -> vec3<f32> {
    let side_1 = abs((p_18.y + 18.38f));
    let curb = (side_1 > 1.044f);
    let q_7 = select(vec2<f32>((p_18.x * 1.1666666f), ((p_18.y + 18.38f) * 1.915f)), vec2<f32>((p_18.x * 1.8666667f), ((side_1 * 5.6f) + 0.1f)), curb);
    let bond = (q_7 + vec2<f32>((0.5f * (floor(q_7.y) - (2f * floor((q_7.y * 0.5f))))), 0f));
    let _e44 = hash(floor(bond));
    let edge_5 = abs((fract(bond) - vec2(0.5f)));
    let joint = (0.5f - max(edge_5.x, edge_5.y));
    let _e57 = noise((p_18 * 4.4f));
    let warm = (((0.13f * _e57) + (0.087f * _e44)) + (0.06f * grain));
    let aa_4 = clamp((3.68f / ppm_2), 0.009f, 0.15f);
    let grout = mix(0.97f, smoothstep((-(aa_4) + 0.01f), (aa_4 + 0.01f), (joint + (0.005f * grain))), (1f - smoothstep(0.018f, 0.07f, aa_4)));
    let bevel = (smoothstep(0.014f, 0.022f, joint) * (1f - smoothstep(0.024f, 0.036f, joint)));
    let wear = mix(vec3<f32>(0.253f, 0.208f, 0.183f), (vec3<f32>(0.742f, 0.575f, 0.412f) + vec3(warm)), grout);
    let base_5 = ((wear + (vec3<f32>(0.079f, 0.087f, 0.106f) * select(0f, 1f, curb))) + vec3(((0.095f * bevel) * (1f - smoothstep(0.024f, 0.066f, aa_4)))));
    let afternoon = (base_5 * mix(vec3<f32>(1.16f, 1.05f, 0.94f), vec3<f32>(0.491f, 0.555f, 0.714f), shade_1));
    if (night == 0f) {
        return afternoon;
    }
    let _e142 = lightPool(vec3<f32>(p_18.x, 0f, p_18.y));
    let evening = ((base_5 * vec3<f32>(0.199f, 0.302f, 0.498f)) + (_e142 * vec3<f32>(0.59f, 0.294f, 0.081f)));
    return mix(afternoon, evening, night);
}

fn coverage(uv_4: vec2<f32>, depth: f32) -> f32 {
    let _e4 = function_1(uv_4, depth);
    return _e4;
}

fn castShade(p_19: vec2<f32>, fill_1: bool, grain_1: f32) -> f32 {
    let _e4 = atlas(p_19, fill_1);
    if (abs((_e4.x - 0.5f)) > 0.497f) {
        return 0f;
    }
    let ij = vec2<i32>((_e4 * 2048f));
    let _e17 = textureNumLevels(shadowMap);
    let _e20 = min(u32(0i), (_e17 - 1u));
    let _e21 = textureDimensions(shadowMap, _e20);
    let _e26 = textureLoad(shadowMap, min(vec2<u32>(ij), (_e21 - vec2(1u))), _e20);
    let height_4 = max(0f, ((0.975f - _e26) / 0.22f));
    let _e36 = camera.light.y;
    let span_2 = (1f / _e36);
    let _e44 = camera.frame.w;
    let soft = ((0.014f + (max(0.49f, height_4) * (0.015f + (0.023f * _e44)))) * span_2);
    let off = (soft * vec2<f32>(0.89f, 0.451f));
    let across = vec2<f32>(-(off.y), off.x);
    let center = (_e4 + ((grain_1 * off) * 0.66f));
    let _e66 = coverage(center, 0.97324f);
    let _e70 = coverage((center + off), 0.97324f);
    let _e73 = coverage((center - off), 0.97324f);
    let _e76 = coverage((center + across), 0.97324f);
    let _e79 = coverage((center - across), 0.97324f);
    let _e85 = coverage((center + ((off + across) * 0.66f)), 0.97324f);
    let _e91 = coverage((center - ((off + across) * 0.66f)), 0.97324f);
    let _e97 = coverage((center + ((off - across) * 0.66f)), 0.97324f);
    let _e103 = coverage((center - ((off - across) * 0.66f)), 0.97324f);
    let visibility = (((((((((_e66 * 2f) + _e70) + _e73) + _e76) + _e79) + _e85) + _e91) + _e97) + _e103);
    return (1f - (visibility * 0.1f));
}

fn contact(p_20: vec2<f32>) -> f32 {
    var occ: f32;
    var j_2: u32 = 0u;
    var local_68: bool;

    let radius_1 = camera.spin.z;
    let _e8 = camera.ball.y;
    let lift_1 = max(0f, (_e8 - radius_1));
    let _e21 = camera.frame.w;
    let sun_3 = (radius_1 * mix(vec2<f32>(0.42f, 0.3f), vec2<f32>(-0.17f, 0.205f), _e21));
    let _e26 = camera.ball;
    let toBall = ((p_20 - _e26.xz) - (sun_3 / vec2((1f + (lift_1 * 2f)))));
    let width_4 = ((1.223f * radius_1) + (0.096f * min(1.7f, lift_1)));
    let _e58 = camera.ball.y;
    occ = (((0.94f * exp((-(dot(toBall, toBall)) / (width_4 * width_4)))) / (1f + (3.3f * lift_1))) * step(0f, _e58));
    let _e63 = nearBoots(p_20);
    if !(_e63) {
        let _e65 = occ;
        return _e65;
    }
    loop {
        let _e68 = j_2;
        let _e72 = camera.contacts.x;
        if (_e68 < u32(_e72)) {
        } else {
            break;
        }
        {
            let _e77 = j_2;
            let b_5 = camera.boots[_e77];
            let v_4 = (p_20 - b_5.xy);
            let d_8 = dot(v_4, v_4);
            if (d_8 < 0.47f) {
                local_68 = (b_5.z < 0.44f);
            } else {
                local_68 = false;
            }
            let _e91 = local_68;
            if _e91 {
                let dist = (d_8 * (1f - (0.52f * abs(b_5.w))));
                let strength = (1f - smoothstep(0.05f, 0.44f, b_5.z));
                let _e105 = occ;
                occ = max(_e105, (strength * ((0.33f * exp((-(d_8) * 9f))) + (0.58f * exp((-(dist) * 62f))))));
            }
        }
        continuing {
            let _e122 = j_2;
            j_2 = (_e122 + 1u);
        }
    }
    let _e124 = occ;
    return _e124;
}

fn turf(world_1: vec2<f32>, uv_5: vec2<f32>, ppm_3: f32) -> vec3<f32> {
    var p_21: vec2<f32>;
    var shade_2: f32;
    var day: vec3<f32>;
    var dusk: vec3<f32>;
    var local_69: bool;
    var col_2: vec3<f32>;
    var counter: f32 = 0f;
    var local_70: bool;
    var local_71: bool;

    p_21 = world_1;
    let _e7 = camera.light.w;
    if (_e7 < -2.5f) {
        let _e12 = streetX(world_1.x);
        p_21.x = _e12;
    }
    let night_2 = camera.frame.w;
    let _e17 = p_21;
    let a_8 = abs(_e17);
    let _e21 = camera.eye;
    let _e27 = camera.angle.y;
    let _e31 = camera.angle.x;
    let receding = dot((world_1 - _e21.xy), vec2<f32>(_e27, -(_e31)));
    let distanceWash = smoothstep(1f, 20f, receding);
    let detail = (smoothstep(35f, 130f, ppm_3) * (1f - (0.84f * distanceWash)));
    let _e46 = p_21;
    let _e52 = hash(floor((_e46 * vec2<f32>(34f, 9f))));
    let fine = (_e52 - 0.5f);
    let _e56 = p_21.x;
    let _e58 = p_21.y;
    let _e63 = p_21.y;
    let _e65 = p_21.x;
    let _e77 = noise(((vec2<f32>((_e56 + (0.44f * _e58)), (_e63 - (0.21f * _e65))) * vec2<f32>(0.36f, 0.42f)) + vec2(12.56f)));
    let _e79 = p_21.x;
    let _e83 = p_21.y;
    let _e88 = p_21.y;
    let _e92 = p_21.x;
    let _e97 = noise(vec2<f32>(((_e79 * 0.68f) - (_e83 * 0.27f)), ((_e88 * 1.4f) + (_e92 * 0.08f))));
    let _e99 = p_21.x;
    let _e101 = p_21.y;
    let _e106 = p_21.y;
    let _e108 = p_21.x;
    let _e117 = noise((vec2<f32>((_e99 - (0.32f * _e101)), (_e106 + (_e108 * 0.145f))) * vec2<f32>(2.2f, 4.42f)));
    let _e119 = p_21.x;
    let _e121 = p_21.y;
    let _e126 = p_21.y;
    let _e128 = p_21.x;
    let _e137 = noise((vec2<f32>((_e119 + (_e121 * 0.34f)), (_e126 - (_e128 * 0.07f))) * vec2<f32>(5.42f, 6.2f)));
    let brush_1 = (vec2<f32>(_e97, _e77) * 0.716f);
    let aa_5 = clamp((4.5f / ppm_3), 0.012f, 0.153f);
    let _e146 = p_21;
    let _e150 = camera.frame.x;
    let _e151 = breeze(_e146, _e150);
    let wind_1 = (-0.31f * _e151);
    let _e154 = p_21;
    let _e160 = frond(((_e154 * vec2<f32>(4f, 0.99f)) + brush_1), aa_5, wind_1);
    let _e162 = p_21.x;
    let _e164 = p_21.y;
    let _e169 = p_21.y;
    let _e171 = p_21.x;
    let _e185 = frond(((vec2<f32>((_e162 + (0.154f * _e164)), (_e169 - (0.063f * _e171))) * vec2<f32>(7.36f, 1.76f)) - brush_1), (aa_5 * 1.27f), (wind_1 * 0.72f));
    let strand = (((_e160 * 0.49f) + (_e185 * 0.443f)) + (fine * 0.081f));
    let grain_3 = ((0.14f + (detail * 0.86f)) * strand);
    let streak = (((((_e117 - 0.5f) * 0.139f) + ((_e137 - 0.5f) * 0.107f)) + (0.077f * smoothstep(0.57f, 0.68f, _e137))) - 0.029f);
    let fleck = (((0.62f * streak) + (0.74f * grain_3)) + (0.014f * _e151));
    let glint_2 = (smoothstep(0.143f, 0.325f, (_e160 + _e185)) * detail);
    let mouth = length(((a_8 - vec2<f32>(25f, 0f)) * vec2<f32>(0.52f, 0.29f)));
    let dust = ((((_e77 * 0.49f) + (_e97 * 0.328f)) + (_e117 * 0.182f)) + (streak * 0.28f));
    let trample = (dust + (0.396f * (1f - smoothstep(0f, 1.41f, mouth))));
    let wear_1 = smoothstep(0.747f, 0.808f, trample);
    let dry_1 = smoothstep(0.254f, 0.871f, (((_e77 * 0.6f) + (_e97 * 0.4f)) + (fleck * 0.55f)));
    let glaze = smoothstep(0f, 0.22f, fleck);
    let bladesTint = ((vec3<f32>(0.771f, 0.751f, 0.428f) * (fleck - (0.035f * detail))) + (vec3<f32>(0.037f, 0.019f, 0.027f) * glaze));
    let spring = mix(vec3<f32>(0.324f, 0.538f, 0.214f), vec3<f32>(0.743f, 0.764f, 0.319f), dry_1);
    let ochre = mix(vec3<f32>(0.873f, 0.633f, 0.397f), vec3<f32>(1f, 0.831f, 0.565f), _e117);
    let lawn = (mix((spring + bladesTint), (ochre + (0.53f * bladesTint)), wear_1) + (vec3<f32>(0.192f, 0.148f, 0.071f) * glint_2));
    let deep = mix(vec3<f32>(0.074f, 0.18f, 0.159f), vec3<f32>(0.196f, 0.322f, 0.207f), dry_1);
    let moss = ((mix(deep, vec3<f32>(0.255f, 0.226f, 0.19f), wear_1) + (vec3<f32>(0.241f, 0.326f, 0.241f) * fleck)) + (vec3<f32>(0.032f, 0.067f, 0.036f) * glint_2));
    let outside = max((a_8.x - 26.25f), (a_8.y - 17f));
    let drift_1 = (((((1f - _e97) * 0.629f) + (_e117 * 0.356f)) + (0.15f * smoothstep(-4f, 0.5f, outside))) + 0.026f);
    let _e365 = p_21;
    let _e372 = clover(((_e365 * vec2<f32>(2.37f, 0.925f)) + vec2<f32>(_e97, _e77)), drift_1, ppm_3);
    let petals = ((_e372.x * (1f - wear_1)) * (0.41f + (0.59f * detail)));
    let _e391 = clamp01_(_e372.y);
    let cream = mix(vec3<f32>(1f, 1f, 0.931f), vec3<f32>(1f, 0.845f, 0.334f), _e391);
    let sunlit = mix(lawn, cream, petals);
    let under_1 = mix(moss, (cream * vec3<f32>(0.728f, 0.819f, 0.821f)), (petals * 0.717f));
    let _e403 = p_21.x;
    let post = select(-26.25f, 26.25f, (_e403 > 0f));
    let _e410 = p_21.x;
    let span_3 = (_e410 - post);
    let _e413 = p_21.y;
    let castZ = abs((_e413 - (0.564f * span_3)));
    let upright = ((step(0f, span_3) * step(span_3, 3.9f)) * (1f - smoothstep(0.05f, (0.102f + (0.019f * span_3)), abs((castZ - 3.72f)))));
    let _e436 = p_21.y;
    let bar = (step(abs((_e436 - 2.2f)), 3.72f) * (1f - smoothstep(0.034f, 0.185f, abs((span_3 - 3.9f)))));
    let _e452 = p_21.x;
    let _e454 = p_21.y;
    let _e457 = canopy(vec3<f32>(_e452, 0.049f, _e454));
    shade_2 = max((max(bar, upright) * 0.88f), _e457);
    let _e464 = p_21.y;
    if (_e464 > 2f) {
        let _e468 = p_21.x;
        let _e470 = p_21.y;
        let _e473 = townSun(vec3<f32>(_e468, 0.04f, _e470));
        let bough = (1f - _e473);
        let _e476 = shade_2;
        shade_2 = max(_e476, (0.93f * bough));
    } else {
        let _e481 = p_21.y;
        if (_e481 < -6f) {
            let _e485 = p_21.x;
            let _e487 = p_21.y;
            let _e490 = townSun(vec3<f32>(_e485, 0.011f, _e487));
            let shadows = (1f - _e490);
            let _e493 = shade_2;
            let _e494 = shade_2;
            let _e499 = p_21.y;
            shade_2 = mix(_e493, max(shadows, (_e494 * 0.39f)), (1f - smoothstep(-20.3f, -14.2f, _e499)));
        }
    }
    let _e506 = shade_2;
    day = mix(sunlit, under_1, _e506);
    let _e509 = day;
    day = mix(_e509, vec3<f32>(0.91f, 0.792f, 0.564f), (distanceWash * 0.167f));
    let _e518 = p_21.y;
    let _e522 = p_21.x;
    let _e528 = sq((((_e518 + 1.36f) + (_e522 * 0.142f)) / 5.37f));
    let beam = exp(-(_e528));
    let _e532 = p_21.x;
    let _e536 = p_21.y;
    let zone = ((cos(((0.504f * _e532) - (0.434f * _e536))) * 0.5f) + 0.5f);
    let _e558 = clamp01_(((((0.326f + (0.37f * beam)) + (0.224f * zone)) + (0.19f * dry_1)) - (0.186f * _e457)));
    let darkGrass = mix(vec3<f32>(0.048f, 0.129f, 0.159f), vec3<f32>(0.241f, 0.472f, 0.352f), _e558);
    dusk = mix(darkGrass, (vec3<f32>(0.337f, 0.27f, 0.263f) + (_e558 * vec3<f32>(0.143f, 0.146f, 0.082f))), wear_1);
    let _e580 = dusk;
    dusk = (_e580 + (((vec3<f32>(0.332f, 0.49f, 0.42f) * fleck) + (vec3<f32>(0.041f, 0.068f, 0.049f) * glint_2)) + (vec3<f32>(0.031f, 0.045f, 0.106f) * distanceWash)));
    let _e599 = dusk;
    dusk = mix(_e599, vec3<f32>(0.69f, 0.747f, 0.76f), (petals * 0.72f));
    let edge_6 = smoothstep(-0.39f, -0.1f, outside);
    let _e610 = p_21;
    let _e619 = chalk((_e610 + vec2<f32>((fine * 0.025f), ((_e137 - 0.5f) * 0.036f))));
    let _e632 = clamp01_((((0.76f + (fleck * 1.11f)) + (0.14f * edge_6)) + (0.384f * (_e97 - 0.5f))));
    let _e641 = shade_2;
    let white_2 = mix(mix(vec3<f32>(1f, 0.977f, 0.835f), vec3<f32>(0.602f, 0.651f, 0.593f), _e641), mix(vec3<f32>(0.486f, 0.608f, 0.675f), vec3<f32>(0.821f, 0.922f, 0.954f), _e558), night_2);
    if (night_2 > 0f) {
        let _e658 = p_21.y;
        local_69 = (_e658 < -15f);
    } else {
        local_69 = false;
    }
    let _e662 = local_69;
    if _e662 {
        let _e663 = dusk;
        let _e665 = p_21.x;
        let _e667 = p_21.y;
        let _e670 = lightPool(vec3<f32>(_e665, 0f, _e667));
        dusk = (_e663 + ((_e670 * vec3<f32>(0.46f, 0.246f, 0.054f)) * ((0.663f + fleck) + (0.4f * _e97))));
    }
    let _e683 = day;
    let _e684 = dusk;
    col_2 = mix(mix(_e683, _e684, night_2), white_2, (_e619 * _e632));
    let _e692 = camera.light.w;
    if (_e692 < -2.5f) {
        let _e696 = p_21.x;
        let _e698 = p_21.y;
        let _e700 = bend(world_1.x);
        let paving = vec2<f32>(_e696, (_e698 - _e700));
        let side_2 = abs((paving.y + 18.38f));
        let border = (side_2 - 1.211f);
        if (border < 0.06f) {
            let edge_7 = smoothstep(-0.016f, 0.042f, (border + (fine * 0.022f)));
            let _e717 = shade_2;
            let _e718 = pathStone(paving, _e717, fine, night_2, ppm_3);
            let _e719 = col_2;
            col_2 = mix(_e718, _e719, edge_7);
        }
    }
    let _e722 = castShade(world_1, false, fine);
    if (night_2 > 0.005f) {
        let _e729 = castShade(world_1, true, -(fine));
        counter = _e729;
    }
    let _e730 = shade_2;
    let _e742 = counter;
    let power = (1f - ((1f - (_e722 * mix((0.892f * (1f - (0.754f * _e730))), 0.58f, night_2))) * (1f - ((night_2 * _e742) * 0.395f))));
    let _e751 = col_2;
    let ambient = ((_e751 * vec3<f32>(0.148f, 0.268f, 0.396f)) + vec3<f32>(0.012f, 0.017f, 0.052f));
    let _e762 = col_2;
    col_2 = mix(_e762, ambient, power);
    let _e764 = col_2;
    let _e765 = contact(world_1);
    col_2 = (_e764 * (1f - (_e765 * 0.768f)));
    let _e771 = p_21;
    let _e772 = col_2;
    let _e773 = pitchInk(_e771, _e772);
    col_2 = _e773;
    let frame = length(vec2<f32>((a_8.x - 26.25f), (a_8.y - 3.72f)));
    let _e782 = col_2;
    col_2 = (_e782 * (0.63f + (0.37f * smoothstep(0.02f, 0.58f, frame))));
    let _e792 = p_21.x;
    let d_9 = ((_e792 - post) - (sign(post) * 1.76f));
    let _e799 = p_21.y;
    let crossing = abs((_e799 - (0.564f * d_9)));
    if (d_9 > 0.02f) {
        local_70 = (d_9 < 3.18f);
    } else {
        local_70 = false;
    }
    let _e811 = local_70;
    if _e811 {
        local_71 = (crossing < 3.72f);
    } else {
        local_71 = false;
    }
    let _e817 = local_71;
    if _e817 {
        let grid_1 = abs((fract(vec2<f32>((crossing * 4.167f), (d_9 * 3.437f))) - vec2(0.5f)));
        let web = (1f - smoothstep(0.01f, (0.13f + (0.074f * d_9)), min(grid_1.x, grid_1.y)));
        let _e839 = col_2;
        let _e850 = shade_2;
        col_2 = (_e839 * (1f - ((((web * 0.177f) * (1f - night_2)) * (1f - (0.272f * d_9))) * (1f - _e850))));
    }
    let shelter = ((step(26.25f, a_8.x) * step(a_8.x, 28.01f)) * step(a_8.y, 3.72f));
    let _e868 = col_2;
    return (_e868 * (1f - (shelter * 0.123f)));
}

fn lastLight(pos: vec3<f32>) -> vec3<f32> {
    var col_3: vec3<f32>;

    let eye_3 = camera.eye;
    let _e11 = camera.projection.z;
    let _e15 = camera.angle.y;
    let _e23 = camera.angle.x;
    let origin_1 = (vec3<f32>(eye_3.x, 0f, eye_3.y) + (_e11 * vec3<f32>((-(_e15) * eye_3.w), eye_3.z, (_e23 * eye_3.w))));
    let v_5 = normalize((pos - origin_1));
    let a_9 = atan2(v_5.x, -(v_5.z));
    let h_1 = max(-0.1f, v_5.y);
    let dist_1 = length(vec2<f32>((a_9 - 0.443f), (h_1 - 0.153f)));
    let t_6 = camera.frame.x;
    let pt_1 = vec2<f32>(((a_9 * 5.4f) + (0.014f * t_6)), (16f * h_1));
    let _e56 = noise(pt_1);
    let _e61 = noise((pt_1 * 2.9f));
    let _e67 = noise((pt_1 * 9.6f));
    let _e73 = noise((pt_1 * 31f));
    let n_2 = ((((_e56 * 0.5f) + (_e61 * 0.32f)) + (_e67 * 0.13f)) + (_e73 * 0.05f));
    let arch = ((h_1 - 0.097f) - ((0.16f * (a_9 - 0.443f)) * (a_9 - 0.443f)));
    col_3 = mix(vec3<f32>(0.91f, 0.265f, 0.362f), vec3<f32>(0.137f, 0.249f, 0.646f), smoothstep(0f, 0.184f, (arch + (0.053f * (n_2 - 0.5f)))));
    let _e105 = col_3;
    col_3 = mix(_e105, vec3<f32>(0.019f, 0.108f, 0.382f), smoothstep(0.096f, 0.439f, h_1));
    let _e114 = col_3;
    col_3 = mix(_e114, vec3<f32>(0.006f, 0.045f, 0.221f), smoothstep(0.38f, 0.82f, h_1));
    let cover = (smoothstep(0.464f, 0.534f, (n_2 + (0.074f * sin(((43f * arch) + (2f * n_2)))))) * (1f - smoothstep(0.19f, 0.41f, arch)));
    let bank_1 = mix(vec3<f32>(0.92f, 0.403f, 0.394f), vec3<f32>(0.117f, 0.169f, 0.493f), smoothstep(0f, 0.2f, (arch + (0.31f * (n_2 - 0.41f)))));
    let _e158 = col_3;
    col_3 = mix(_e158, bank_1, (0.813f * cover));
    let _e162 = col_3;
    col_3 = (_e162 + ((vec3<f32>(0.99f, 0.368f, 0.111f) * exp((-(dist_1) * 5.8f))) + (vec3<f32>(0.56f, 0.31f, 0.076f) * exp((-43f * dist_1)))));
    let star = (vec2<f32>(a_9, asin(h_1)) * 169f);
    let _e187 = hash(floor(star));
    let _e188 = col_3;
    col_3 = (_e188 + (((vec3<f32>(1f, 0.891f, 0.72f) * smoothstep(0.992f, 1f, _e187)) * exp((-19f * dot((fract(star) - vec2(0.5f)), (fract(star) - vec2(0.5f)))))) * (0.61f + (0.37f * sin(((t_6 * 2f) + (_e187 * 4200f)))))));
    let _e222 = col_3;
    return mix(_e222, vec3<f32>(1f, 0.962f, 0.658f), (1f - smoothstep(0.014f, 0.0155f, dist_1)));
}

fn pigment(p_22: vec2<f32>) -> vec3<f32> {
    let night_3 = camera.frame.w;
    let pt_2 = clamp(p_22, vec2(0.0008f), vec2(0.9992f));
    if (night_3 == 0f) {
        let _e15 = textureSampleLevel(parkDay, parkSampler, pt_2, 0f);
        return _e15.xyz;
    }
    if (night_3 == 1f) {
        let _e22 = textureSampleLevel(parkNight, parkSampler, pt_2, 0f);
        return _e22.xyz;
    }
    let _e27 = textureSampleLevel(parkDay, parkSampler, pt_2, 0f);
    let _e32 = textureSampleLevel(parkNight, parkSampler, pt_2, 0f);
    return mix(_e27.xyz, _e32.xyz, night_3);
}

fn cloudLight(pos_1: vec3<f32>) -> vec3<f32> {
    let _e4 = camera.light.w;
    if (_e4 == -1.5f) {
        let _e7 = lastLight(pos_1);
        return _e7;
    }
    let d_10 = normalize(pos_1);
    let azimuth = atan2(d_10.x, -(d_10.z));
    let horizon = (0.5f + (0.5f * sin(((azimuth * 4.1f) + 0.7f))));
    let u = ((368f + (428f * horizon)) / 2172f);
    let v_6 = (max(2f, (289f - (742f * d_10.y))) / 724f);
    let moon_1 = camera.frame.w;
    let blue = mix(vec3<f32>(0.184f, 0.565f, 0.882f), vec3<f32>(0.059f, 0.117f, 0.32f), moon_1);
    let glow_1 = mix(vec3<f32>(1f, 0.843f, 0.64f), vec3<f32>(1f, 0.384f, 0.235f), moon_1);
    let _e63 = pigment(vec2<f32>(u, clamp(v_6, 0.002f, 0.388f)));
    let sky = mix(_e63, blue, smoothstep(0.342f, 0.45f, d_10.y));
    let horizonSky = mix(sky, glow_1, (0.24f * (1f - smoothstep(0.03f, 0.2f, d_10.y))));
    let eye_4 = camera.eye;
    let _e87 = camera.light.w;
    let anchor = select(eye_4.xy, vec2(0f), (_e87 < -2.5f));
    let _e98 = camera.projection.z;
    let _e102 = camera.angle.y;
    let _e110 = camera.angle.x;
    let origin_2 = (vec3<f32>(anchor.x, 0f, anchor.y) + (_e98 * vec3<f32>((-(_e102) * eye_4.w), eye_4.z, (_e110 * eye_4.w))));
    let separation = length((normalize((pos_1 - origin_2)) - vec3<f32>(-0.7604781f, 0.48748598f, -0.42898765f)));
    let disc = ((1f - smoothstep(0.0041f, 0.0052f, separation)) * (1f - smoothstep(0f, 0.65f, moon_1)));
    return mix(horizonSky, vec3<f32>(1.18f, 1.11f, 0.961f), disc);
}

fn spray(uv_6: vec2<f32>, seed: f32) -> vec3<f32> {
    var local_72: bool;
    var local_73: bool;

    let x_8 = ((uv_6 * 2f) - vec2(1f));
    let q_8 = vec2<f32>(((2.54f * x_8.x) + (0.57f * x_8.y)), ((2.27f * x_8.y) - (0.29f * x_8.x)));
    let cell_3 = floor((q_8 + vec2(0.5f)));
    let id_1 = (cell_3 + vec2(seed));
    let _e28 = hash(id_1);
    let _e32 = hash((id_1 + vec2(31f)));
    let stem = (cell_3 + (0.52f * (vec2<f32>(_e28, _e32) - vec2(0.5f))));
    let local_82 = (q_8 - stem);
    let axis = normalize(vec2<f32>((0.34f + _e28), (_e32 - 0.44f)));
    let pt_3 = vec2<f32>(dot(local_82, axis), dot(local_82, vec2<f32>(-(axis.y), axis.x)));
    let a_10 = (abs((pt_3 + vec2<f32>(((0.32f * pt_3.y) * (_e32 - 0.5f)), (0.21f * pt_3.x)))) * vec2<f32>((0.88f + (_e32 * 0.28f)), (0.71f + (_e28 * 0.57f))));
    let diag = ((0.7071f * (a_10.x + a_10.y)) > max(a_10.x, a_10.y));
    let blade = select(vec2<f32>(max(a_10.x, a_10.y), min(a_10.x, a_10.y)), (vec2<f32>((a_10.x + a_10.y), abs((a_10.y - a_10.x))) * 0.7071f), diag);
    let _e122 = hash((((id_1 + (sign(pt_3) * vec2<f32>(7f, 23f))) + vec2(select(0f, 3.7f, diag))) + vec2(select(0f, 1.52f, (a_10.x > a_10.y)))));
    let scale = (((0.54f + (0.4f * _e32)) + (0.52f * _e122)) * (1f - (0.54f * smoothstep(0.53f, 0.98f, length(x_8)))));
    let wing_1 = (blade / vec2(scale));
    let _e148 = sq((wing_1.x - 0.248f));
    let halfWidth = ((0.074f + (0.027f * _e28)) - (1.34f * _e148));
    if (dot(x_8, x_8) > 0.984f) {
        discard;
    }
    if !((wing_1.y > halfWidth)) {
        local_72 = (_e122 < 0.095f);
    } else {
        local_72 = true;
    }
    let _e163 = local_72;
    if _e163 {
        let stemLine = abs(((local_82.x * stem.y) - (local_82.y * stem.x)));
        if !((dot(local_82, stem) > 0.01f)) {
            local_73 = (stemLine > 0.047f);
        } else {
            local_73 = true;
        }
        let _e181 = local_73;
        if _e181 {
            discard;
        }
        return vec3<f32>(0.11f, 0.13f, 0.15f);
    }
    return vec3<f32>(_e32, _e122, ((0.87f * smoothstep(0.09f, 0.4f, wing_1.x)) + (0.13f * step(wing_1.y, 0.016f))));
}

fn awning(uv_7: vec2<f32>, width: f32, dye: vec3<f32>) -> vec3<f32> {
    let span_4 = max(0.001f, (width * 32f));
    let ends = (vec2((uv_7.x * 32f)) + (vec2<f32>(-0.5f, 0.5f) * span_4));
    let wave_1 = abs(((fract((ends * 0.5f)) * 2f) - vec2(1f)));
    let ivory = (0.5f + (((0.5f * (wave_1.x - wave_1.y)) / span_4) * (1f - smoothstep(0.35f, 1f, span_4))));
    let gb = round((uv_7.y * 65535f));
    let g = floor((gb / 256f));
    let cream_1 = (vec3<f32>(255f, g, (gb - (g * 256f))) / vec3(255f));
    let _e54 = clamp01_(ivory);
    return mix(dye, cream_1, _e54);
}

fn stone(p_23: vec3<f32>, base_2: vec3<f32>, kind: u32) -> vec3<f32> {
    var tile: vec2<f32>;

    let asphalt = (kind == 26u);
    let brick = (kind == 28u);
    let span_5 = select(vec2<f32>(0.92f, 0.58f), vec2<f32>(0.63f, 0.3f), brick);
    let face_1 = select(p_23.xz, vec2<f32>((p_23.x + p_23.z), p_23.y), brick);
    tile = (face_1 / span_5);
    let _e24 = tile.x;
    let _e26 = tile.y;
    tile.x = (_e24 + (0.45f * floor(_e26)));
    let _e31 = tile;
    let gap_2 = abs((fract(_e31) - vec2(0.5f)));
    let seam_1 = smoothstep(0.448f, 0.495f, max(gap_2.x, gap_2.y));
    let _e54 = noise((((p_23.xz * 39f) + vec2(0.1f)) + vec2((p_23.y * 13f))));
    let _e59 = noise((face_1 * vec2<f32>(0.62f, 1.23f)));
    let _e64 = noise((face_1 * 4.64f));
    let mottled = (((_e59 * 0.52f) + (_e64 * 0.22f)) + (0.26f * _e54));
    let clay = (base_2 * (0.915f + (0.24f * mottled)));
    if asphalt {
        let lip = (1f - smoothstep(0.026f, 0.223f, abs((p_23.z + 26.87f))));
        let lane_1 = (p_23.x + (5.5f * smoothstep(32f, 72f, -(p_23.z))));
        let rim_2 = (1f - smoothstep(0.064f, 0.115f, abs((abs(lane_1) - 3.34f))));
        let paint_1 = select(lip, max(lip, rim_2), (p_23.z < -27f));
        let tar = ((clay * (0.8f + (0.37f * mottled))) + vec3((0.053f * (_e54 - 0.5f))));
        let strip = mix(tar, vec3<f32>(0.97f, 0.85f, 0.65f), ((0.53f * paint_1) * step(0.34f, mottled)));
        let hillCar = max((abs((lane_1 - 2.36f)) - 0.69f), (abs((p_23.z + 44f)) - 1.52f));
        let parked = max((abs((p_23.x - 8f)) - 1.58f), (abs(((p_23.z + 25.94f) + (0.112f * (p_23.x - 8f)))) - 0.63f));
        let contact_1 = (1f - smoothstep(-0.2f, 0.43f, min(hillCar, parked)));
        return (strip * mix(vec3(1f), vec3<f32>(0.41f, 0.46f, 0.52f), contact_1));
    }
    let _e174 = tile;
    let _e176 = hash(floor(_e174));
    return (clay * ((0.895f + (0.162f * _e176)) - (0.202f * seam_1)));
}

fn town(i_6: Facet, normal: vec3<f32>, uvWidth_1: vec2<f32>) -> vec3<f32> {
    var shoots: vec3<f32> = vec3(0f);
    var local_74: bool;
    var base_3: vec3<f32>;
    var grain_2: vec2<f32>;
    var local_75: bool;
    var local_76: bool;
    var local_77: bool;
    var lit_1: vec3<f32>;
    var day_1: vec3<f32>;
    var night_1: vec3<f32>;
    var local_78: bool;
    var local_79: bool;
    var local_80: bool;
    var local_81: bool;

    let p_25 = i_6.pos;
    let k_1 = i_6.kind;
    let moon_2 = camera.frame.w;
    if (k_1 == 31u) {
        let _e11 = cloudLight(p_25);
        return _e11;
    }
    if (k_1 == 35u) {
        return mix(i_6.tint.xyz, vec3<f32>(0.042f, 0.057f, 0.078f), moon_2);
    }
    if (k_1 == 33u) {
        let _e31 = spray(i_6.uv, (i_6.tint.y * 91f));
        shoots = _e31;
    }
    if (k_1 == 24u) {
        local_74 = (i_6.uv.y > 0.5f);
    } else {
        local_74 = false;
    }
    let _e41 = local_74;
    if _e41 {
        let _e49 = noise(((p_25.xy + (0.67f * p_25.zz)) * 7.1f));
        if (_e49 < 0.44f) {
            discard;
        }
    }
    let far_1 = (k_1 == 29u);
    let light_1 = dot(normal, vec3<f32>(-0.7604781f, 0.48748598f, -0.42898765f));
    let _e62 = townSun((p_25 + (normal * 0.064f)));
    let sun_4 = select(_e62, 1f, far_1);
    let edge_8 = smoothstep(-0.22f, 0.18f, light_1);
    let direct = vec3<f32>(1.19f, 1.04f, 0.834f);
    let fill_3 = vec3<f32>(0.601f, 0.675f, 0.781f);
    base_3 = i_6.tint.xyz;
    if (k_1 == 36u) {
        let _e83 = base_3;
        let _e84 = awning(i_6.uv, uvWidth_1.x, _e83);
        base_3 = _e84;
    }
    grain_2 = vec2<f32>((p_25.x - (p_25.z * 0.315f)), (p_25.y + (p_25.z * 0.736f)));
    if (k_1 == 20u) {
        local_75 = (i_6.tint.w < 100f);
    } else {
        local_75 = false;
    }
    let _e106 = local_75;
    if _e106 {
        local_76 = (abs(normal.x) > 0.8f);
    } else {
        local_76 = false;
    }
    let _e114 = local_76;
    if _e114 {
        local_77 = (abs(normal.y) < 0.1f);
    } else {
        local_77 = false;
    }
    let _e122 = local_77;
    if _e122 {
        grain_2 = p_25.zy;
    }
    let _e124 = grain_2;
    let _e127 = noise((_e124 * 4.28f));
    let _e136 = hash(floor(((p_25.xy * 42f) + (p_25.zz * 21f))));
    let _e137 = base_3;
    let tex = (_e137 * ((0.941f + (0.11f * _e127)) + (0.063f * (_e136 - 0.5f))));
    lit_1 = mix(fill_3, direct, (((0.25f + (0.7f * edge_8)) * sun_4) + 0.05f));
    let _e157 = lit_1;
    day_1 = (tex * _e157);
    night_1 = ((tex * vec3<f32>(0.176f, 0.292f, 0.523f)) + vec3<f32>(0.022f, 0.027f, 0.047f));
    let halo = ((exp((-0.097f * dot((p_25.xz - vec2<f32>(15f, -30f)), (p_25.xz - vec2<f32>(15f, -30f))))) + exp((-0.12f * dot((p_25.xz - vec2<f32>(23f, -31f)), (p_25.xz - vec2<f32>(23f, -31f)))))) + exp((-0.087f * dot((p_25.xz - vec2<f32>(-26f, -30f)), (p_25.xz - vec2<f32>(-26f, -30f))))));
    let lamps = (halo * (1f - smoothstep(1f, 4.86f, p_25.y)));
    let _e222 = lightPool(p_25);
    if (k_1 == 21u) {
        let _e226 = pigment(i_6.uv);
        let _e227 = base_3;
        let painted = (_e226 * _e227);
        return ((painted * ((0.853f + (0.171f * sun_4)) + (0.031f * (_e136 - 0.5f)))) + ((moon_2 * vec3<f32>(0.11f, 0.045f, 0.009f)) * lamps));
    } else {
        if (k_1 == 22u) {
            night_1 = (vec3<f32>(1f, 0.748f, 0.285f) + vec3((0.21f * _e127)));
        } else {
            if (k_1 == 23u) {
                let _e265 = noise(((p_25.xz * 13f) + (p_25.yy * 1.7f)));
                let _e278 = noise(vec2<f32>((((p_25.x * 48f) + (p_25.z * 28f)) + _e265), (p_25.y * 1.6f)));
                let stripe = ((0.54f + (0.41f * _e265)) + (0.299f * _e278));
                let _e286 = base_3;
                day_1 = ((_e286 * stripe) * mix(vec3<f32>(0.61f, 0.678f, 0.719f), vec3<f32>(1.55f, 1.33f, 0.98f), (sun_4 * edge_8)));
                let _e299 = night_1;
                night_1 = (_e299 * stripe);
            } else {
                if !((k_1 == 24u)) {
                    local_78 = (k_1 == 25u);
                } else {
                    local_78 = true;
                }
                let _e309 = local_78;
                if !(_e309) {
                    local_79 = (k_1 == 33u);
                } else {
                    local_79 = true;
                }
                let _e316 = local_79;
                if _e316 {
                    let twig = (k_1 == 33u);
                    let flower_1 = (k_1 == 25u);
                    let axis_1 = select((p_25.xy + (0.41f * p_25.zz)), (p_25.xz + (0.34f * p_25.yy)), (abs(normal.y) > 0.69f));
                    let _e338 = noise((axis_1 * 3.65f));
                    let _e345 = noise(((axis_1 * vec2<f32>(8f, 12f)) + vec2(_e338)));
                    let _e349 = shoots.x;
                    let _e355 = shoots.y;
                    let turned = select(i_6.uv.x, ((0.18f + (0.5f * _e349)) + (0.32f * _e355)), twig);
                    let _e366 = shoots.x;
                    let _e370 = shoots.y;
                    let _e375 = shoots.z;
                    let pigmentKey = select(((0.57f * _e338) + (0.43f * _e345)), (((0.32f * _e366) + (0.51f * _e370)) + (0.17f * _e375)), twig);
                    let sunshaft = smoothstep(0.58f, 0.84f, ((0.71f * _e338) + (0.29f * _e345)));
                    let sunlit_1 = (((0.41f * max(sun_4, (0.71f * sunshaft))) + (0.19f * turned)) + (0.4f * pigmentKey));
                    let lightWash = smoothstep(0.37f, 0.72f, sunlit_1);
                    let gilt = smoothstep(0.77f, 0.938f, sunlit_1);
                    let glint_3 = (select(0.28f, 0.75f, twig) * gilt);
                    let _e409 = base_3;
                    let deep_1 = ((_e409 * vec3<f32>(0.42f, 0.523f, 0.47f)) + vec3<f32>(0.016f, 0.032f, 0.042f));
                    let _e420 = base_3;
                    let open_1 = ((_e420 * vec3<f32>(1f, 1.079f, 0.838f)) + vec3<f32>(0.029f, 0.035f, 0.027f));
                    let _e440 = base_3.x;
                    let _e442 = base_3.y;
                    let hue = select(vec3<f32>(0.99f, 0.866f, 0.256f), vec3<f32>(1f, 0.587f, 0.126f), (_e440 > _e442));
                    let litLeaf = mix(mix(deep_1, open_1, (0.87f * lightWash)), hue, glint_3);
                    day_1 = (litLeaf * ((0.68f + (0.51f * pigmentKey)) + (0.06f * _e136)));
                    night_1 = (((litLeaf * vec3<f32>(0.117f, 0.315f, 0.425f)) + vec3<f32>(0.017f, 0.044f, 0.092f)) + (glint_3 * vec3<f32>(0.134f, 0.197f, 0.155f)));
                    if flower_1 {
                        let _e473 = base_3;
                        day_1 = (_e473 * ((0.69f + (0.45f * sun_4)) + (0.2f * _e345)));
                    }
                } else {
                    if (k_1 >= 26u) {
                        local_80 = (k_1 <= 28u);
                    } else {
                        local_80 = false;
                    }
                    let _e489 = local_80;
                    if _e489 {
                        let _e490 = base_3;
                        let _e491 = stone(p_25, _e490, k_1);
                        base_3 = _e491;
                        let _e492 = base_3;
                        day_1 = (_e492 * mix(vec3<f32>(0.529f, 0.618f, 0.751f), direct, ((0.15f + (0.85f * sun_4)) * (0.28f + (0.72f * edge_8)))));
                        let _e508 = base_3;
                        night_1 = ((_e508 * vec3<f32>(0.204f, 0.27f, 0.427f)) + vec3<f32>(0.024f, 0.042f, 0.088f));
                    }
                }
            }
        }
    }
    let _e519 = night_1;
    let _e525 = base_3;
    night_1 = (_e519 + ((vec3<f32>(0.851f, 0.467f, 0.119f) * lamps) * (vec3(0.22f) + (0.84f * _e525))));
    let _e533 = night_1;
    let _e539 = base_3;
    night_1 = (_e533 + ((vec3<f32>(0.94f, 0.543f, 0.192f) * _e222) * (vec3(0.191f) + (0.93f * _e539))));
    if (k_1 == 26u) {
        let _e554 = camera.light.w;
        local_81 = (_e554 >= -2.5f);
    } else {
        local_81 = false;
    }
    let _e558 = local_81;
    if _e558 {
        let _e563 = camera.frame.x;
        let _e564 = trafficX(_e563);
        let q_9 = abs((p_25.xz - vec2<f32>((_e564 + 0.16f), -24.09f)));
        let contact_2 = (1f - smoothstep(0f, 0.27f, length(max((q_9 - vec2<f32>(1.45f, 0.68f)), vec2(0f)))));
        let _e584 = day_1;
        day_1 = (_e584 * (1f - (0.63f * contact_2)));
        let _e590 = night_1;
        night_1 = (_e590 * (1f - (0.45f * contact_2)));
    }
    if (p_25.z > 17.5f) {
        let rim_3 = (smoothstep(0.26f, 0.82f, light_1) * smoothstep(0.13f, 0.87f, p_25.y));
        let _e612 = base_3;
        day_1 = (((tex * vec3<f32>(0.519f, 0.523f, 0.585f)) + ((_e612 * 0.224f) * edge_8)) + (vec3<f32>(0.538f, 0.364f, 0.174f) * rim_3));
        night_1 = ((tex * vec3<f32>(0.232f, 0.339f, 0.483f)) + (vec3<f32>(0.216f, 0.42f, 0.58f) * rim_3));
        if (k_1 == 32u) {
            let _e636 = day_1;
            day_1 = (_e636 * (0.72f + (0.62f * smoothstep(0.08f, 0.273f, p_25.y))));
            let _e646 = night_1;
            night_1 = (_e646 * 0.96f);
        }
    }
    let air = ((0.03f + (0.29f * smoothstep(31f, 97f, -(p_25.z)))) + (0.37f * smoothstep(84f, 220f, -(p_25.z))));
    let cloud = mix(vec3<f32>(0.692f, 0.796f, 0.852f), vec3<f32>(0.15f, 0.218f, 0.426f), moon_2);
    let _e675 = day_1;
    let _e676 = night_1;
    return mix(mix(_e675, _e676, moon_2), cloud, air);
}

@vertex 
fn arena(@builtin(instance_index) instance: u32, @location(0) vertex: vec3<f32>, @location(1) attr: vec3<f32>, @location(2) tint: vec4<f32>) -> Facet {
    let _e4 = projectWorld(instance, vertex, attr, tint);
    return _e4;
}

@vertex 
fn district(@builtin(instance_index) instance_1: u32, @location(0) p: vec3<f32>, @location(1) uv: vec2<f32>, @location(2) c: vec4<f32>) -> Facet {
    let tag = round((c.w * 255f));
    let kind_2 = select(tag, 20f, (tag >= 100f));
    let _e15 = projectWorld(instance_1, p, vec3<f32>(uv, kind_2), vec4<f32>(c.xyz, tag));
    return _e15;
}

@vertex 
fn meadowVertex(@location(0) corner: u32, @location(1) origin: u32) -> Facet {
    var x: f32;
    var localX: f32;
    var local: bool;
    var local_1: bool;
    var local_2: bool;
    var local_3: bool;
    var local_4: bool;
    var local_5: bool;
    var local_6: bool;
    var local_7: bool;
    var cut: f32;
    var local_8: bool;
    var local_9: bool;
    var root: vec3<f32>;
    var press: vec2<f32> = vec2(0f);
    var weight: f32 = 0f;
    var j: u32 = 0u;
    var local_10: bool;
    var point: vec3<f32>;
    var local_11: bool;
    var local_12: bool;
    var p_1: vec3<f32>;
    var sun: f32;
    var local_13: bool;

    let instance_3 = (origin + (corner >> 2u));
    let attr_2 = vec2<f32>(f32((corner & 1u)), f32(((corner >> 1u) & 1u)));
    let eye_5 = camera.eye;
    let lens_2 = camera.projection;
    let t_7 = camera.frame.x;
    let _e27 = camera.light.w;
    let walking_2 = (_e27 < -2.5f);
    let skip = Facet(vec4<f32>(0f, 0f, 2f, 1f), vec3(0f), attr_2, 14u, vec4(0f), 0f);
    if (instance_3 >= 69760u) {
        return skip;
    }
    let hedge = (instance_3 < 7680u);
    let index = select((instance_3 - 7680u), instance_3, hedge);
    let cell_4 = vec2<f32>(f32((index % 320u)), f32((index / 320u)));
    let _e59 = hash((cell_4 + vec2(1.19f)));
    let _e63 = hash((cell_4 + vec2(0.78f)));
    let _e67 = hash((cell_4 + vec2(31.93f)));
    let _e71 = hash((cell_4 + vec2(7.71f)));
    x = ((((cell_4.x + _e59) + (0.94f * (_e67 - 0.5f))) * 0.196f) - 31.36f);
    let z_1 = ((((cell_4.y + _e63) + (0.91f * (_e71 - 0.5f))) * select(0.196f, 0.174f, hedge)) - select(18.6f, 22.78f, hedge));
    let _e99 = x;
    localX = _e99;
    if walking_2 {
        let _e101 = x;
        let _e102 = streetX(_e101);
        localX = _e102;
        let _e109 = x;
        let _e117 = x;
        x = (((eye_5.x + 5f) - (30f * fract((((eye_5.x + 5f) - _e109) / 30f)))) - select(0f, 30f, (_e117 > 0f)));
    }
    let _e124 = x;
    let offset_3 = (vec2<f32>(_e124, z_1) - eye_5.xy);
    let _e133 = camera.angle.y;
    let _e138 = camera.angle.x;
    let depth_2 = (lens_2.z - (eye_5.w * dot(offset_3, vec2<f32>(-(_e133), _e138))));
    if !((depth_2 < 0.3f)) {
        let _e150 = camera.angle;
        local = ((abs(dot(offset_3, _e150.xy)) * lens_2.x) > (depth_2 + (1.5f * lens_2.x)));
    } else {
        local = true;
    }
    let _e162 = local;
    if !(_e162) {
        if walking_2 {
            let _e170 = x;
            let _e171 = bend(_e170);
            local_2 = (abs(((z_1 + 18.38f) - _e171)) < 1.265f);
        } else {
            local_2 = false;
        }
        let _e177 = local_2;
        local_1 = _e177;
    } else {
        local_1 = true;
    }
    let _e179 = local_1;
    if _e179 {
        return skip;
    }
    let _e180 = localX;
    let site = vec2<f32>(_e180, z_1);
    let _e185 = localX;
    let margin = smoothstep(-2f, 0.64f, max((abs(z_1) - 17f), (abs(_e185) - 26.25f)));
    let _e200 = leafMass(((site * vec2<f32>(0.33f, 0.43f)) + vec2(27f)));
    let _e207 = leafMass(((site * vec2<f32>(1.23f, 1.41f)) + vec2(_e200)));
    let lush = smoothstep(0.22f, 0.81f, ((0.64f * _e207) + (0.36f * _e200)));
    let _e223 = leafMass(((site * vec2<f32>(0.51f, 0.63f)) + vec2(13.31f)));
    let tall = smoothstep(0.49f, 0.83f, (_e223 + (0.13f * margin)));
    if (_e59 < (0.116f + (0.19f * margin))) {
        local_3 = (_e207 > (0.758f - (0.14f * margin)));
    } else {
        local_3 = false;
    }
    let flower_2 = local_3;
    if !(flower_2) {
        local_4 = (_e63 < ((0.081f + (0.52f * tall)) + (0.17f * margin)));
    } else {
        local_4 = false;
    }
    let reed = local_4;
    if reed {
        local_5 = (_e59 < (0.14f + (0.21f * margin)));
    } else {
        local_5 = false;
    }
    let _e265 = local_5;
    if _e265 {
        local_6 = (_e223 > 0.54f);
    } else {
        local_6 = false;
    }
    let oat = local_6;
    if !(reed) {
        local_7 = flower_2;
    } else {
        local_7 = true;
    }
    let _e281 = local_7;
    let reach_1 = (((0.46f * tall) + (0.32f * margin)) + (0.22f * select(0f, 1f, _e281)));
    let lag = ((0.035f + (0.16f * reach_1)) + (0.078f * _e67));
    let _e296 = breeze(site, (t_7 - lag));
    let air_1 = (_e296 + (0.115f * sin((((t_7 * (3.37f + (0.72f * _e59))) + (_e67 * 19f)) + z_1))));
    let goal = length(((abs(site) - vec2<f32>(25f, 0f)) * vec2<f32>(0.52f, 0.29f)));
    let _e320 = chalk(site);
    cut = ((mix(0.154f, 0.252f, margin) * (((0.344f + (0.48f * _e67)) + (0.67f * lush)) + (0.28f * tall))) * mix(0.24f, 1f, smoothstep(0.43f, 1.48f, goal)));
    let _e343 = localX;
    if (abs(_e343) > 25.7f) {
        local_8 = !(walking_2);
    } else {
        local_8 = false;
    }
    let _e351 = local_8;
    if _e351 {
        if !((z_1 > 0f)) {
            let _e360 = camera.light.z;
            local_9 = (_e360 > 6f);
        } else {
            local_9 = true;
        }
        let _e364 = local_9;
        let run = select(0.39f, 1.18f, _e364);
        let strip_1 = (abs(site) - vec2<f32>(26.25f, 4.15f));
        let delta_2 = (strip_1 - vec2<f32>(clamp(strip_1.x, 0.31f, run), 0f));
        let _e379 = cut;
        cut = (_e379 * mix(0.14f, 1f, smoothstep(0.14f, 0.51f, (length(delta_2) + (0.06f * (_e67 - 0.5f))))));
    }
    let _e393 = x;
    root = vec3<f32>(_e393, 0f, z_1);
    let blade_1 = attr_2.y;
    let _e407 = camera.contacts.x;
    let _e409 = root;
    let _e411 = nearBoots(_e409.xz);
    let feet = select(0u, u32(_e407), _e411);
    loop {
        let _e415 = j;
        if (_e415 <= feet) {
            local_10 = (blade_1 > 0.5f);
        } else {
            local_10 = false;
        }
        let _e422 = local_10;
        if _e422 {
        } else {
            break;
        }
        {
            let _e425 = camera.ball;
            let _e430 = camera.spin.z;
            point = (_e425.xzy - vec3<f32>(0f, 0f, _e430));
            let _e436 = j;
            if (_e436 < feet) {
                let _e440 = j;
                let _e442 = camera.boots[_e440];
                point = _e442.xyz;
            }
            let _e444 = root;
            let _e446 = point;
            let v_7 = (_e444.xz - _e446.xy);
            let d_11 = dot(v_7, v_7);
            if (d_11 < 0.29f) {
                let _e455 = point.z;
                local_11 = (_e455 < 0.29f);
            } else {
                local_11 = false;
            }
            let _e459 = local_11;
            if _e459 {
                let _e463 = point.z;
                local_12 = (_e463 > -1f);
            } else {
                local_12 = false;
            }
            let _e467 = local_12;
            if _e467 {
                let _e468 = j;
                let _e478 = point.z;
                let push = ((1f - smoothstep(0.011f, select(0.172f, 0.288f, (_e468 == feet)), d_11)) * (1f - smoothstep(0.02f, 0.29f, _e478)));
                let _e485 = weight;
                if (push > _e485) {
                    press = (v_7 * push);
                    weight = push;
                }
            }
        }
        continuing {
            let _e489 = j;
            j = (_e489 + 1u);
        }
    }
    let _e491 = cut;
    let tip = ((_e491 * select(select(1.21f, (1.22f + (0.48f * _e67)), reed), (1.18f + (0.46f * _e63)), flower_2)) * mix(1f, 0.79f, smoothstep(0.25f, 0.69f, (lens_2.y / lens_2.z))));
    let _e514 = cut;
    let _e522 = cut;
    let width_5 = select(select((0.186f + (_e514 * (0.77f + (1.39f * _e59)))), (0.14f + (0.86f * _e522)), reed), (0.58f * tip), flower_2);
    let bendAmount = ((((0.38f + (0.34f * reach_1)) + (0.09f * _e59)) * air_1) * (1f - (0.58f * _e320)));
    let _e546 = camera.angle;
    let bendView = dot(_e546.xy, vec2<f32>(0.96f, 0.32f));
    let _e558 = weight;
    let lean_1 = ((tip * ((((_e71 - 0.51f) * 0.54f) + 0.065f) + (bendAmount * (1f - _e558)))) * blade_1);
    let height_5 = (tip * (1f - ((0.39f * bendAmount) * bendAmount)));
    let shift_1 = ((((0.69f * bendAmount) * bendView) * tip) / width_5);
    let _e578 = camera.angle;
    let _e583 = camera.angle.y;
    let _e588 = camera.angle.x;
    let axis_2 = (_e578.xy + (vec2<f32>(-(_e583), _e588) * ((_e63 - 0.5f) * 1.12f)));
    let across_1 = ((axis_2 * (attr_2.x - 0.5f)) * width_5);
    let _e601 = root;
    let _e607 = press;
    let q_10 = (((_e601.xz + across_1) + ((lean_1 * axis_2) * bendView)) + ((_e607 * blade_1) * 0.62f));
    let _e613 = weight;
    p_1 = vec3<f32>(q_10.x, ((((height_5 * (1f - (0.89f * _e613))) * (1f - (0.35f * _e320))) * blade_1) - 0.004f), q_10.y);
    if walking_2 {
        let _e631 = p_1.y;
        let _e632 = x;
        let _e633 = rise(_e632, z_1);
        p_1.y = (_e631 + _e633);
    }
    let _e635 = localX;
    let _e638 = canopy(vec3<f32>(_e635, 0.049f, z_1));
    let pigment_1 = clamp((((((0.075f + (0.097f * _e71)) + (0.27f * lush)) + (0.547f * _e200)) + (0.014f * air_1)) + (0.074f * tall)), 0f, 1f);
    let light_2 = (mix(vec3<f32>(0.3f, 0.512f, 0.178f), vec3<f32>(0.856f, 0.892f, 0.387f), pigment_1) + (vec3<f32>(0.117f, 0.023f, 0.035f) * (_e223 - 0.45f)));
    let dark_1 = mix(vec3<f32>(0.058f, 0.17f, 0.163f), vec3<f32>(0.319f, 0.496f, 0.287f), pigment_1);
    let _e686 = localX;
    let _e692 = sq((((z_1 + 1.36f) + (_e686 * 0.142f)) / 5.37f));
    let _e697 = localX;
    let pool = ((0.27f * exp(-(_e692))) + (0.14f * cos(((0.504f * _e697) - (0.434f * z_1)))));
    let evening_1 = mix(vec3<f32>(0.047f, 0.135f, 0.176f), vec3<f32>(0.29f, 0.545f, 0.392f), clamp((((0.16f + (0.62f * pigment_1)) + pool) - (0.12f * _e638)), 0f, 1f));
    let _e738 = camera.frame.w;
    let chalkColor = mix(vec3<f32>(1f, 0.983f, 0.872f), vec3<f32>(0.699f, 0.753f, 0.651f), max(_e738, _e638));
    let _e745 = camera.frame.w;
    let tintRoot = mix(mix(light_2, dark_1, _e638), evening_1, _e745);
    let typeId = select(select(0f, 2f, flower_2), select(4f, 6f, oat), reed);
    let dye_2 = mix(tintRoot, chalkColor, (_e320 * 0.17f));
    let _e757 = root;
    let _e760 = tuftLight(_e757.xz, false);
    sun = _e760;
    let _e765 = camera.frame.w;
    if (_e765 > 0.005f) {
        let _e768 = sun;
        let _e769 = root;
        let _e772 = tuftLight(_e769.xz, true);
        sun = (_e768 * (0.59f + (0.41f * _e772)));
    }
    if !((z_1 > 2f)) {
        local_13 = (z_1 < -10f);
    } else {
        local_13 = true;
    }
    let _e786 = local_13;
    if _e786 {
        let _e788 = localX;
        let _e791 = sunTown(vec3<f32>(_e788, 0.055f, z_1));
        let _e793 = meadowVisibility_1(_e791, 0.98f);
        let _e801 = camera.frame.w;
        let exposed = (smoothstep(0.39f, 0.71f, dye_2.y) * (1f - _e801));
        let _e805 = sun;
        sun = (_e805 * (1f - (((1f - _e793) * 0.91f) * exposed)));
    }
    let _e820 = sun;
    let material_1 = vec4<f32>((dye_2 * mix(vec3<f32>(0.29f, 0.44f, 0.57f), vec3(1f), _e820)), (fract(((3.23f * _e67) + (0.59f * _e71))) + typeId));
    let _e832 = root.x;
    let _e836 = root.z;
    root = vec3<f32>((_e832 + across_1.x), 0f, (_e836 + across_1.y));
    let _e841 = p_1;
    let _e846 = p_1.y;
    let _e847 = projectPoint((_e841.xz - eye_5.xy), _e846);
    let _e848 = root;
    return Facet(_e847, _e848, attr_2, 14u, material_1, shift_1);
}

@vertex 
fn townDepth(@location(0) position: vec3<f32>, @location(2) packed: vec4<f32>) -> @builtin(position) vec4<f32> {
    var local_14: bool;

    let _e2 = sunTown(position);
    let tag_1 = round((packed.w * 255f));
    if (tag_1 > 28.5f) {
        local_14 = (tag_1 < 100f);
    } else {
        local_14 = false;
    }
    let _e19 = local_14;
    let z_2 = select((0.985f - (0.042f * position.y)), 1.2f, _e19);
    return vec4<f32>(((_e2.x * 2f) - 1f), (1f - (_e2.y * 2f)), z_2, 1f);
}

@fragment 
fn meadowShade(i: Facet) -> @location(0) vec4<f32> {
    var local_15: bool;
    var pollen: bool = false;
    var lit: f32 = 1f;
    var rootKey: f32;
    var local_16: bool;
    var local_17: bool;
    var local_18: bool;
    var local_19: bool;
    var foliage: vec3<f32>;
    var local_20: bool;

    let _e5 = camera.frame;
    let uv_9 = (i.position.xy / _e5.yz);
    let _e11 = camera.light.w;
    let walking_3 = (_e11 < -2.5f);
    let _e14 = focusWeight(i, walking_3);
    let moon_3 = camera.frame.w;
    let h_2 = i.uv.y;
    let seed_2 = fract(i.tint.w);
    if (i.tint.w > 1f) {
        local_15 = (i.tint.w < 3f);
    } else {
        local_15 = false;
    }
    let flower_3 = local_15;
    let x_9 = ((i.uv.x - 0.5f) + (((i.streetShift * h_2) * (1f - h_2)) * select(1f, 0.63f, flower_3)));
    let reed_1 = (i.tint.w > 3f);
    let oat_1 = (i.tint.w > 5f);
    let u_1 = (x_9 * select(1f, -1f, (seed_2 > 0.5f)));
    let lean_2 = (fract((seed_2 * 2f)) - 0.5f);
    let low = abs(u_1);
    let s_2 = (u_1 + (((lean_2 * h_2) * h_2) * 0.17f));
    rootKey = seed_2;
    if reed_1 {
        let ridge = (s_2 + (((0.13f - (0.19f * seed_2)) * h_2) * h_2));
        let fork_1 = smoothstep(0f, (0.16f + (0.19f * seed_2)), h_2);
        let side_3 = ((abs(ridge) - (0.048f * fork_1)) - (((0.046f + (0.18f * seed_2)) * h_2) * h_2));
        let outer = ((abs((ridge - ((0.115f * lean_2) * h_2))) - (0.125f * fork_1)) - (((0.14f + (0.22f * seed_2)) * h_2) * h_2));
        let spine = (abs(ridge) - ((0.014f + (0.019f * fork_1)) * (1f - h_2)));
        let branch = (abs(side_3) - ((0.061f * fork_1) * ((0.86f - h_2) + ((1.04f * s_2) * lean_2))));
        let lateral = (abs(outer) - ((0.064f * fork_1) * ((0.722f - h_2) - ((0.63f * s_2) * lean_2))));
        if oat_1 {
            local_16 = (length(vec2<f32>(ridge, ((h_2 - 0.878f) * 0.396f))) < 0.044f);
        } else {
            local_16 = false;
        }
        let _e161 = local_16;
        pollen = _e161;
        let _e162 = pollen;
        if !(_e162) {
            local_17 = (min(spine, min(branch, lateral)) > 0f);
        } else {
            local_17 = false;
        }
        let _e171 = local_17;
        if _e171 {
            discard;
        }
        lit = select(1.03f, 1.14f, (spine < 0f));
    } else {
        if !(flower_3) {
            let choice = fract((73.19f * seed_2));
            let count_1 = (10f + floor((11f * choice)));
            let bow = (fract((11.63f * seed_2)) - 0.5f);
            let shape = (((u_1 + (((bow * 0.52f) * h_2) * h_2)) + (((lean_2 * h_2) * (1f - h_2)) * 0.41f)) / ((0.72f + (0.29f * h_2)) + (0.19f * lean_2)));
            let at = ((shape + 0.5f) * count_1);
            let id_2 = floor((at - 0.5f));
            let _e219 = grassLeaf(id_2, at, h_2, count_1, seed_2, (lean_2 * 0.36f));
            let _e224 = grassLeaf((id_2 + 1f), at, h_2, count_1, seed_2, (lean_2 * 0.36f));
            let leaf_1 = select(_e219, _e224, (_e224.x > _e219.x));
            let _e236 = sq((shape + (0.18f * lean_2)));
            let mass = ((0.362f + (0.17f * choice)) - (0.86f * _e236));
            if !((abs(shape) > 0.5f)) {
                local_18 = (low > 0.48f);
            } else {
                local_18 = true;
            }
            let _e249 = local_18;
            if !(_e249) {
                local_19 = (leaf_1.x < 0f);
            } else {
                local_19 = true;
            }
            let _e257 = local_19;
            if _e257 {
                discard;
            }
            lit = (((0.945f + (0.083f * leaf_1.y)) + (0.06f * smoothstep((mass - 0.18f), (mass + 0.35f), h_2))) - (0.062f * low));
            rootKey = leaf_1.y;
        }
    }
    let base_6 = i.pos.xz;
    foliage = i.tint.xyz;
    if flower_3 {
        let q_11 = vec2<f32>(x_9, ((h_2 - 0.755f) * 1.43f));
        let r_4 = length(q_11);
        if (r_4 < ((0.131f + (0.036f * seed_2)) + (0.037f * sin(((5f * atan2(q_11.y, q_11.x)) + (seed_2 * 6.28f)))))) {
            let white_3 = select(mix(vec3<f32>(1f, 0.984f, 0.817f), vec3<f32>(0.816f, 0.761f, 1f), step(0.89f, seed_2)), vec3<f32>(1f, 0.802f, 0.218f), (seed_2 < 0.29f));
            let _e322 = foliage.y;
            let light_3 = (0.43f + (0.66f * smoothstep(0.17f, 0.6f, _e322)));
            let head = select(white_3, vec3<f32>(1f, 0.686f, 0.163f), (r_4 < 0.075f));
            return vec4<f32>((head * light_3), _e14);
        }
        if !((h_2 > 0.75f)) {
            local_20 = (abs(x_9) > 0.023f);
        } else {
            local_20 = true;
        }
        let _e348 = local_20;
        if _e348 {
            discard;
        }
        let _e349 = foliage;
        return vec4<f32>(_e349, _e14);
    }
    let ambient_1 = mix(0.74f, 0.94f, smoothstep(0.39f, 0.69f, i.tint.y));
    let _e359 = lit;
    let _e360 = rootKey;
    lit = (_e359 * mix(ambient_1, 1f, smoothstep(0f, (0.23f + (0.39f * _e360)), h_2)));
    let _e380 = lit;
    let shade_5 = (((0.852f + (0.217f * smoothstep(0.09f, 0.89f, h_2))) + (0.043f * seed_2)) * _e380);
    let _e382 = pollen;
    if _e382 {
        let _e383 = foliage;
        let _e389 = foliage.y;
        foliage = mix(_e383, (vec3<f32>(1f, 0.84f, 0.46f) * (0.39f + _e389)), (0.63f - (0.41f * moon_3)));
    }
    let _e398 = foliage;
    foliage = (_e398 * shade_5);
    let _e403 = camera.light.w;
    if (_e403 == -1.5f) {
        let _e406 = rootKey;
        let key_4 = smoothstep(0.34f, 0.98f, ((h_2 + (0.36f * _e406)) - 0.126f));
        let sunward = smoothstep(0.15f, 1f, (((0.55f + (0.24f * sin((i.pos.x * 2.1f)))) + (0.154f * cos((i.pos.z * 5f)))) + (0.23f * seed_2)));
        let tips = (smoothstep(0.66f, 0.97f, h_2) * (0.81f + (0.21f * seed_2)));
        let glint_4 = (((vec3<f32>(1f, 0.677f, 0.156f) * key_4) * (0.27f + (0.48f * tips))) * sunward);
        let _e457 = foliage;
        return vec4<f32>(((_e457 * vec3<f32>(0.79f, 0.73f, 0.698f)) + glint_4), 1f);
    }
    if !(walking_3) {
        let a_11 = camera.angle;
        let lens_3 = camera.projection;
        let eye_6 = camera.eye;
        let screen = (vec2<f32>(((2f * uv_9.x) - 1f), ((1f - (2f * uv_9.y)) - lens_3.w)) / lens_3.xy);
        let up_1 = dot(screen, vec2<f32>(-(a_11.w), a_11.z));
        let t_8 = (lens_3.z / max(0.001f, (eye_6.z - (eye_6.w * up_1))));
        let ground = (eye_6.xy + (t_8 * (((dot(screen, a_11.zw) * eye_6.z) * a_11.xy) - (up_1 * vec2<f32>(-(a_11.y), a_11.x)))));
        let _e526 = chalk(mix(base_6, ground, (smoothstep(0.11f, 0.29f, eye_6.z) * 0.93f)));
        let paintStrength = mix(0.29f, 0.79f, smoothstep(0.047f, 0.19f, eye_6.z));
        let _e534 = foliage;
        let _e540 = foliage.y;
        foliage = mix(_e534, (vec3<f32>(1f, 0.98f, 0.875f) * (0.411f + (0.745f * _e540))), (_e526 * paintStrength));
        let _e548 = foliage;
        let _e549 = pitchInk(ground, _e548);
        foliage = _e549;
    }
    let _e550 = foliage;
    return vec4<f32>(_e550, _e14);
}

@fragment 
fn shade(i_1: Facet) -> @location(0) vec4<f32> {
    var local_21: bool;
    var local_22: bool;
    var local_23: bool;
    var local_24: bool;
    var local_25: bool;
    var local_26: bool;
    var local_27: bool;
    var local_28: bool;
    var local_29: bool;
    var local_30: bool;
    var local_31: bool;
    var local_32: bool;
    var local_33: bool;
    var col: vec3<f32>;
    var local_34: bool;
    var local_35: bool;
    var local_36: bool;
    var local_37: bool;
    var local_38: bool;
    var local_39: bool;
    var local_40: bool;
    var local_41: bool;

    let _e5 = camera.frame;
    let uv_10 = (i_1.position.xy / _e5.yz);
    let _e11 = camera.projection.x;
    let _e17 = camera.frame.y;
    let ppm_4 = (((_e11 * 0.5f) * _e17) * i_1.position.w);
    let _e25 = camera.light.w;
    let walking_4 = (_e25 < -2.5f);
    let _e28 = focusWeight(i_1, walking_4);
    let k_2 = i_1.kind;
    let dx_2 = dpdx(i_1.pos);
    let dy_1 = dpdy(i_1.pos);
    let uvWidth_2 = fwidth(i_1.uv);
    let moon_4 = camera.frame.w;
    if (k_2 == 23u) {
        local_21 = (i_1.pos.z > 18f);
    } else {
        local_21 = false;
    }
    let _e49 = local_21;
    if _e49 {
        local_22 = (i_1.pos.y < 4.65f);
    } else {
        local_22 = false;
    }
    let _e57 = local_22;
    if _e57 {
        discard;
    }
    let _e61 = camera.impact.x;
    if (_e61 != 0f) {
        let _e69 = camera.option.y;
        local_23 = (_e69 > 0.5f);
    } else {
        local_23 = false;
    }
    let _e73 = local_23;
    if _e73 {
        if (k_2 == 12u) {
            local_24 = (i_1.tint.w > 1.5f);
        } else {
            local_24 = false;
        }
        let _e83 = local_24;
        if _e83 {
            local_25 = (i_1.pos.z > 0f);
        } else {
            local_25 = false;
        }
        let _e91 = local_25;
        if _e91 {
            discard;
        }
        if (k_2 == 0u) {
            let _e99 = camera.impact.y;
            local_26 = (_e99 < 1.81f);
        } else {
            local_26 = false;
        }
        let _e103 = local_26;
        if _e103 {
            local_27 = (i_1.pos.z > 3.65f);
        } else {
            local_27 = false;
        }
        let _e111 = local_27;
        if _e111 {
            let _e119 = camera.impact.x;
            local_28 = ((i_1.pos.x * _e119) > 26f);
        } else {
            local_28 = false;
        }
        let _e124 = local_28;
        if _e124 {
            discard;
        }
    }
    let _e128 = camera.light.w;
    if (_e128 < -2.5f) {
        local_29 = (k_2 >= 20u);
    } else {
        local_29 = false;
    }
    let _e136 = local_29;
    if _e136 {
        local_30 = (k_2 != 31u);
    } else {
        local_30 = false;
    }
    let _e142 = local_30;
    if _e142 {
        local_31 = (k_2 != 29u);
    } else {
        local_31 = false;
    }
    let _e148 = local_31;
    if _e148 {
        if !((i_1.pos.x < -2.5f)) {
            local_32 = (i_1.pos.x >= 27.5f);
        } else {
            local_32 = true;
        }
        let _e161 = local_32;
        if _e161 {
            discard;
        }
        let _e165 = camera.eye.x;
        let along_1 = ((_e165 + i_1.streetShift) - i_1.pos.x);
        if (along_1 > 49f) {
            let _e178 = hash(floor(i_1.position.xy));
            local_33 = (_e178 < smoothstep(49f, 68f, along_1));
        } else {
            local_33 = false;
        }
        let _e184 = local_33;
        if _e184 {
            discard;
        }
    }
    if (k_2 == 30u) {
        let d_12 = ((i_1.uv * 2f) - vec2(1f));
        let a_12 = (0.7f * (1f - smoothstep(0.03f, 0.96f, dot(d_12, d_12))));
        if (a_12 < 0.005f) {
            discard;
        }
        return vec4<f32>((i_1.tint.xyz * a_12), a_12);
    }
    if (k_2 == 16u) {
        let _e210 = leather(i_1.pos, ppm_4);
        return _e210;
    }
    if (k_2 == 12u) {
        let _e213 = net(i_1, uvWidth_2);
        return _e213;
    }
    if (k_2 == 13u) {
        let _e216 = airborne(i_1);
        return _e216;
    }
    if (k_2 == 15u) {
        let xy = ((i_1.uv * 2f) - vec2(1f));
        let r2_ = dot(xy, xy);
        let light_4 = i_1.tint.x;
        let glow_2 = (light_4 * ((0.4f * exp((-6f * r2_))) + (0.45f * exp((-34f * r2_)))));
        let core = (smoothstep(0.03f, 0.53f, light_4) * (1f - smoothstep(0.002f, 0.021f, r2_)));
        let hue_1 = mix(vec3<f32>(0.77f, 1f, 0.14f), vec3<f32>(1f, 0.81f, 0.116f), i_1.tint.y);
        let opacity = (core + ((glow_2 * 0.43f) * (1f - core)));
        if (opacity < 0.002f) {
            discard;
        }
        return vec4<f32>(mix((hue_1 * glow_2), vec3<f32>(1f, 1f, 0.68f), core), opacity);
    }
    col = (i_1.tint.xyz * mix(vec3<f32>(0.984f, 0.893f, 0.711f), vec3<f32>(0.567f, 0.679f, 0.808f), moon_4));
    if (k_2 == 1u) {
        let _e292 = turf(i_1.pos.xz, uv_10, ppm_4);
        col = _e292;
    } else {
        if (k_2 >= 20u) {
            let normal_1 = normalize(cross(dy_1, dx_2));
            let _e297 = town(i_1, normal_1, uvWidth_2);
            col = _e297;
        } else {
            let _e299 = canopy(i_1.pos);
            let _e300 = col;
            col = (_e300 * (1f - ((0.351f * _e299) * (1f - moon_4))));
            let _e309 = col;
            let _e319 = noise(((i_1.pos.xy * 9f) + (i_1.pos.zz * 7f)));
            col = (_e309 * (0.947f + (0.053f * _e319)));
        }
    }
    let _e328 = camera.light.w;
    if (_e328 == -1.5f) {
        local_34 = (k_2 == 0u);
    } else {
        local_34 = false;
    }
    let _e336 = local_34;
    if _e336 {
        let _e341 = col;
        col = (vec3<f32>(1f, 0.768f, 0.399f) * (vec3(0.8f) + (0.2f * _e341)));
    }
    if (moon_4 > 0f) {
        local_35 = (i_1.pos.z < -22.05f);
    } else {
        local_35 = false;
    }
    let _e357 = local_35;
    if _e357 {
        let _e363 = camera.light.w;
        if !((_e363 >= -2.5f)) {
            if (k_2 != 31u) {
                local_38 = (k_2 != 29u);
            } else {
                local_38 = false;
            }
            let _e376 = local_38;
            local_37 = _e376;
        } else {
            local_37 = true;
        }
        let _e378 = local_37;
        local_36 = _e378;
    } else {
        local_36 = false;
    }
    let _e380 = local_36;
    if _e380 {
        let eye_7 = camera.eye;
        let _e393 = camera.projection.z;
        let _e397 = camera.angle.y;
        let _e405 = camera.angle.x;
        let origin_3 = (vec3<f32>((eye_7.x + i_1.streetShift), 0f, eye_7.y) + (_e393 * vec3<f32>((-(_e397) * eye_7.w), eye_7.z, (_e405 * eye_7.w))));
        let pt_4 = (origin_3 + ((i_1.pos - origin_3) * ((origin_3.z + 22.47f) / (origin_3.z - i_1.pos.z))));
        let dxLamp = min(min(abs((pt_4.x + 35.8f)), abs((pt_4.x + 14.27f))), min(abs((pt_4.x - 4.62f)), min(abs((pt_4.x - 15.93f)), abs((pt_4.x - 38.71f)))));
        let _e451 = sq((pt_4.y - 3.75f));
        let d2_1 = ((dxLamp * dxLamp) + _e451);
        let _e453 = col;
        col = (_e453 + ((moon_4 * vec3<f32>(1f, 0.666f, 0.191f)) * (((0.59f * exp((-4.8f * d2_1))) + (0.216f * exp((-0.84f * d2_1)))) + (0.054f * exp((-0.147f * d2_1))))));
    }
    let _e481 = camera.light.w;
    if (_e481 < -2.5f) {
        local_39 = (k_2 != 31u);
    } else {
        local_39 = false;
    }
    let _e489 = local_39;
    if _e489 {
        let metres_1 = (1f / i_1.position.w);
        let air_2 = ((0.32f * smoothstep(9f, 47f, metres_1)) + (0.39f * smoothstep(39f, 119f, metres_1)));
        let _e505 = col;
        col = mix(_e505, mix(vec3<f32>(0.807f, 0.811f, 0.703f), vec3<f32>(0.111f, 0.188f, 0.319f), moon_4), air_2);
    }
    let r_5 = (uv_10 - vec2<f32>(0.5f, 0.443f));
    let _e520 = col;
    col = (_e520 * (1f - (dot(r_5, r_5) * mix(0.216f, 0.361f, moon_4))));
    let _e529 = col;
    let _e537 = hash(floor(i_1.position.xy));
    col = (_e529 + (vec3<f32>(0.012f, 0.011f, 0.009f) * (_e537 - 0.5f)));
    if !(walking_4) {
        local_40 = (k_2 == 1u);
    } else {
        local_40 = true;
    }
    let _e548 = local_40;
    if _e548 {
        let _e549 = col;
        return vec4<f32>(_e549, _e28);
    }
    if (k_2 >= 20u) {
        local_41 = (i_1.pos.z < -6f);
    } else {
        local_41 = false;
    }
    let _e560 = local_41;
    if _e560 {
        let _e564 = camera.spin.w;
        if (_e564 < 0f) {
            let _e567 = col;
            return vec4<f32>(_e567, 0f);
        }
        let _e583 = camera.projection.y;
        let _e587 = camera.frame.z;
        let _e592 = camera.projection.z;
        let blur = ((0.27f + (0.33f * smoothstep(18f, 76f, -(i_1.pos.z)))) + (0.22f * smoothstep(80f, 177f, ((_e583 * _e587) / (4f * _e592)))));
        let _e602 = col;
        return vec4<f32>(_e602, blur);
    }
    let _e604 = col;
    return vec4<f32>(_e604, 1f);
}
