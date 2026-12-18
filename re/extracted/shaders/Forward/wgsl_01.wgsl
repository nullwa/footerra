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
}

struct Skeletons {
    joint: array<mat4x4<f32>, 120>,
    lineup: vec4<f32>,
    idleWind: array<vec4<f32>, 2>,
    sleeves: array<vec4<f32>, 4>,
    fabric: array<vec4<f32>, 16>,
    bike: vec4<f32>,
    rolling: vec4<f32>,
}

struct PackedVertex {
    @location(0) position: vec3<f32>,
    @location(1) normal: vec3<f32>,
    @location(2) weights: vec3<f32>,
    @location(3) id: u32,
    @location(4) fields: u32,
}

struct Vertex {
    position: vec4<f32>,
    normal: vec4<f32>,
    weights: vec4<f32>,
    id: u32,
}

struct Lit {
    @builtin(position) position: vec4<f32>,
    @location(0) normal: vec3<f32>,
    @location(1) world: vec3<f32>,
    @location(2) local: vec3<f32>,
    @location(3) @interpolate(flat) item: vec2<u32>,
    @location(4) uv: vec2<f32>,
    @location(5) fold: vec2<f32>,
}

const SUN: vec3<f32> = vec3<f32>(-1.56f, 1f, -0.88f);
const NORTH: vec3<f32> = vec3<f32>(0.637f, 1f, -0.38f);
const SOUTH: vec3<f32> = vec3<f32>(-0.7f, 1f, -0.33f);
const INK: vec3<f32> = vec3<f32>(0.114f, 0.092f, 0.111f);

@group(0) @binding(0) 
var<uniform> camera: Lens;
@group(1) @binding(0) 
var shadowMap: texture_depth_2d;
@group(1) @binding(1) 
var shadowFilter: sampler_comparison;
@group(0) @binding(1) 
var<uniform> rig: Skeletons;

fn function_(param: vec2<f32>, param_1: f32) -> f32 {
    let _e7 = textureSampleCompareLevel(shadowMap, shadowFilter, vec2<f32>(param.x, param.y), param_1);
    return _e7;
}

fn atlas(q: vec2<f32>, secondary: bool) -> vec2<f32> {
    let _e5 = camera.light.x;
    let _e12 = camera.light.y;
    let p_8 = (((q - vec2<f32>(_e5, 0f)) / vec2(_e12)) + vec2(0.5f));
    let _e30 = camera.frame.w;
    return vec2<f32>(p_8.x, select(p_8.y, ((p_8.y * 0.5f) + select(0f, 0.5f, secondary)), (_e30 > 0.005f)));
}

fn coverage(uv: vec2<f32>, depth: f32) -> f32 {
    let _e4 = function_(uv, depth);
    return _e4;
}

fn blonde(id: u32) -> bool {
    var local_43: bool;

    if (id == 1u) {
        let _e8 = rig.lineup.x;
        local_43 = (_e8 > 0.5f);
    } else {
        local_43 = false;
    }
    let _e12 = local_43;
    return _e12;
}

fn expandVertex(v_3: PackedVertex) -> Vertex {
    return Vertex(vec4<f32>(v_3.position, f32((v_3.fields & 255u))), vec4<f32>(v_3.normal, f32(((v_3.fields >> 8u) & 255u))), vec4<f32>(f32((v_3.fields >> 16u)), v_3.weights), v_3.id);
}

fn project(p: vec3<f32>) -> vec4<f32> {
    var local_44: bool;
    var local_45: bool;

    let eye = camera.eye;
    let lens = camera.projection;
    let a_2 = camera.angle;
    let dx = dot((p.xz - eye.xy), a_2.xy);
    let dz = dot((p.xz - eye.xy), vec2<f32>(-(a_2.y), a_2.x));
    let up = ((eye.w * p.y) - (eye.z * dz));
    let d_2 = ((lens.z - (eye.w * dz)) - (eye.z * p.y));
    let _e47 = camera.option.x;
    let _e52 = camera.light.w;
    let _e71 = camera.light.w;
    if !((_e71 < -2.5f)) {
        let _e80 = camera.impact.x;
        if (_e80 != 0f) {
            let _e88 = camera.option.y;
            local_45 = (_e88 > 0.5f);
        } else {
            local_45 = false;
        }
        let _e92 = local_45;
        local_44 = _e92;
    } else {
        local_44 = true;
    }
    let _e94 = local_44;
    return vec4<f32>(((((dx * a_2.z) - (up * a_2.w)) * lens.x) + select(0f, (_e47 * d_2), (_e52 == -2f))), ((((up * a_2.z) + (dx * a_2.w)) * lens.y) + (d_2 * lens.w)), (d_2 - select(2f, 0.34f, _e94)), d_2);
}

fn handFrame(v_4: vec3<f32>, twist: vec2<f32>, bend: vec2<f32>) -> vec3<f32> {
    let y = ((v_4.y * bend.x) - (v_4.z * bend.y));
    let z = ((v_4.y * bend.y) + (v_4.z * bend.x));
    return vec3<f32>(((v_4.x * twist.x) + (z * twist.y)), y, ((z * twist.x) - (v_4.x * twist.y)));
}

fn droppedBag(v_5: Vertex, id_1: u32) -> Lit {
    var d: vec3<f32>;

    let spots = array<vec4<f32>, 8>(vec4<f32>(1.9f, 0.33f, -1.02f, 0.18f), vec4<f32>(-0.29f, 0.4f, -2.26f, 0.13f), vec4<f32>(-0.97f, 0.55f, -2.95f, 1.32f), vec4<f32>(2.32f, 0.54f, -1.82f, 0.32f), vec4<f32>(0.39f, -0.44f, -0.44f, 0.24f), vec4<f32>(-0.43f, -0.39f, -2.83f, 0.31f), vec4<f32>(-1.11f, -0.48f, -1.83f, 0.16f), vec4<f32>(1.07f, -0.43f, 0.11f, 1.23f));
    let site = spots[id_1];
    let _e48 = rig.lineup;
    let centre = ((sign(site.xy) * _e48.yz) + site.xy);
    let cs = cos(site.z);
    let sn = sin(site.z);
    let c = cos(site.w);
    let s = sin(site.w);
    let across = vec3<f32>(-(sn), 0f, cs);
    let back = vec3<f32>(cs, 0f, sn);
    let basis = mat3x3<f32>(((back * c) - vec3<f32>(0f, s, 0f)), ((back * s) + vec3<f32>(0f, c, 0f)), across);
    let q_6 = v_5.position.xyz;
    d = (q_6 - vec3<f32>(-0.33f, 1.284f, 0f));
    let _e86 = d.x;
    let loose = max(0f, (_e86 - 0.14f));
    let _e92 = d.x;
    d.x = (_e92 - (0.855f * loose));
    let _e97 = d.y;
    d.y = (_e97 - (0.75f * loose));
    let _e102 = d.z;
    let _e104 = d.z;
    d.z = (_e102 + ((sign(_e104) * 0.11f) * loose));
    let _e111 = d.y;
    d.y = (_e111 * 0.933f);
    let h = ((0.14f * s) + 0.006f);
    let _e125 = rig.lineup.w;
    let _e126 = d;
    let p_9 = (vec3<f32>(centre.x, 0f, centre.y) + (_e125 * ((basis * _e126) + vec3<f32>(0f, h, 0f))));
    let _e134 = project(p_9);
    return Lit(_e134, (basis * v_5.normal.xyz), p_9, q_6, vec2<u32>(id_1, u32(v_5.normal.w)), v_5.weights.zw, vec2(0f));
}

fn streetBike(v_6: Vertex) -> Lit {
    var d_1: vec3<f32>;
    var n: vec3<f32>;

    let q_7 = v_6.position.xyz;
    let t = rig.rolling;
    d_1 = q_7;
    n = v_6.normal.xyz;
    if (v_6.position.w > 0f) {
        let hub = vec2<f32>(select(-0.47f, 0.47f, (v_6.position.w > 1f)), 0.297f);
        let r = mat2x2<f32>(t.zw, vec2<f32>(-(t.w), t.z));
        d_1 = vec3<f32>((hub + (r * (q_7.xy - hub))), q_7.z);
        let _e35 = n;
        let _e39 = n.z;
        n = vec3<f32>((r * _e35.xy), _e39);
    }
    let lean = mat2x2<f32>(t.xy, vec2<f32>(-(t.y), t.x));
    let _e49 = rig.bike;
    let _e52 = d_1.x;
    let _e53 = d_1;
    let p_10 = (_e49.xyz + vec3<f32>(_e52, (lean * _e53.yz)));
    let _e58 = project(p_10);
    let _e60 = n.x;
    let _e61 = n;
    return Lit(_e58, vec3<f32>(_e60, (lean * _e61.yz)), p_10, q_7, vec2<u32>(0u, u32(v_6.normal.w)), vec2(0f), vec2(0f));
}

fn pose(v_7: Vertex) -> Lit {
    var mat: u32;
    var local_46: bool;
    var local_47: bool;
    var local_48: bool;
    var local_49: bool;
    var local_50: bool;
    var local_51: bool;
    var local_52: bool;
    var local_53: bool;
    var local_54: bool;
    var loc: vec3<f32>;
    var local_55: bool;
    var local_56: bool;
    var local_57: bool;
    var local_58: bool;
    var local_59: bool;
    var sculpt: vec3<f32>;
    var normal: vec3<f32>;
    var pleat: vec2<f32> = vec2(0f);
    var local_60: bool;
    var local_61: bool;
    var local_62: bool;
    var local_63: bool;
    var local_64: bool;
    var local_65: bool;
    var local_66: bool;
    var local_67: bool;
    var local_68: bool;
    var local_69: bool;
    var local_70: bool;
    var local_71: bool;
    var local_72: bool;
    var local_73: bool;
    var local_74: bool;
    var local_75: bool;
    var local_76: bool;
    var local_77: bool;
    var local_78: bool;
    var bend_1: f32;
    var local_79: bool;
    var local_80: bool;
    var p_1: vec3<f32>;
    var n_1: vec3<f32>;
    var local_81: bool;
    var local_82: bool;
    var local_83: bool;
    var local_84: bool;
    var local_85: bool;
    var local_86: bool;
    var local_87: bool;
    var local_88: bool;
    var local_89: bool;
    var local_90: bool;
    var local_91: bool;
    var local_92: bool;

    let _e5 = camera.light.z;
    let _e12 = camera.light.w;
    let id_7 = select((v_7.id % u32(_e5)), 1u, (_e12 == -2f));
    mat = u32(v_7.normal.w);
    let _e23 = camera.light.w;
    let walk = (_e23 < -2.5f);
    let _e26 = mat;
    if (_e26 >= 40u) {
        let _e29 = streetBike(v_7);
        return _e29;
    }
    let _e30 = mat;
    if (_e30 >= 32u) {
        local_46 = !(walk);
    } else {
        local_46 = false;
    }
    let _e37 = local_46;
    if _e37 {
        let _e38 = droppedBag(v_7, id_7);
        return _e38;
    }
    let _e39 = mat;
    if !((_e39 == 18u)) {
        let _e45 = mat;
        if (_e45 >= 21u) {
            let _e50 = mat;
            local_48 = (_e50 < 32u);
        } else {
            local_48 = false;
        }
        let _e54 = local_48;
        local_47 = _e54;
    } else {
        local_47 = true;
    }
    let _e56 = local_47;
    if !(_e56) {
        let _e60 = mat;
        local_49 = (_e60 == 7u);
    } else {
        local_49 = true;
    }
    let _e64 = local_49;
    if _e64 {
        let _e65 = mat;
        let _e70 = mat;
        let _e75 = mat;
        let owner = select((max(_e65, 20u) - 20u), (max(_e70, 21u) - 21u), (_e75 >= 27u));
        let _e82 = mat;
        let _e86 = mat;
        let _e89 = blonde(id_7);
        let keep = select(select((owner == id_7), (id_7 == 4u), (_e82 == 26u)), (_e86 >= 29u), _e89);
        let _e93 = mat;
        if !(select(keep, (id_7 != 2u), (_e93 == 7u))) {
            return Lit(vec4<f32>(0f, 0f, 2f, 1f), vec3<f32>(0f, 1f, 0f), vec3(0f), vec3(0f), vec2<u32>(id_7, 8u), vec2(0f), vec2(0f));
        }
        let _e120 = mat;
        if !((_e120 == 7u)) {
            let _e126 = mat;
            local_50 = (_e126 == 22u);
        } else {
            local_50 = true;
        }
        let _e130 = local_50;
        if !(_e130) {
            let _e134 = mat;
            local_51 = (_e134 == 21u);
        } else {
            local_51 = true;
        }
        let _e138 = local_51;
        mat = select(18u, 7u, _e138);
        if (v_7.normal.w == 26f) {
            mat = 5u;
        }
        if (v_7.normal.w == 31f) {
            mat = 31u;
        }
    }
    let base_1 = (id_7 * 15u);
    let a_3 = rig.joint[(base_1 + u32(v_7.position.w))];
    let b = rig.joint[(base_1 + u32(v_7.weights.x))];
    let _e168 = mat;
    if (_e168 == 1u) {
        local_52 = (v_7.weights.z == 0f);
    } else {
        local_52 = false;
    }
    let _e178 = local_52;
    if _e178 {
        local_53 = (v_7.position.w == 1f);
    } else {
        local_53 = false;
    }
    let _e186 = local_53;
    if _e186 {
        local_54 = (v_7.weights.x == 2f);
    } else {
        local_54 = false;
    }
    let torso = local_54;
    let blend = select(v_7.weights.y, mix(0.96f, 1f, v_7.weights.y), torso);
    let m = ((a_3 * (1f - blend)) + (b * blend));
    loc = v_7.position.xyz;
    let _e211 = blonde(id_7);
    if _e211 {
        let _e214 = mat;
        local_55 = (_e214 == 7u);
    } else {
        local_55 = false;
    }
    let _e218 = local_55;
    if _e218 {
        let _e220 = loc.x;
        let _e225 = loc.y;
        let brow = (smoothstep(0.05f, 0.121f, _e220) * (1f - smoothstep(2.415f, 2.47f, _e225)));
        let _e233 = loc.x;
        loc.x = (_e233 + (0.005f * brow));
        let _e238 = loc.y;
        loc.y = (_e238 - (0.005f * brow));
    }
    let play = rig.joint[(base_1 + 14u)][0];
    let _e249 = mat;
    if (_e249 == 18u) {
        local_56 = (v_7.normal.w < 29f);
    } else {
        local_56 = false;
    }
    let _e259 = local_56;
    if _e259 {
        let _e261 = loc.x;
        let tail = smoothstep(0.122f, 0.386f, -(_e261));
        let _e272 = loc.x;
        let tip = ((v_7.weights.z * v_7.weights.z) * (1f - smoothstep(-0.135f, 0.048f, _e272)));
        let flow = (tip + (tail * 0.66f));
        let _e283 = loc.z;
        let _e289 = camera.frame.x;
        let _e294 = loc.x;
        let wave = sin((((_e283 * 23f) + (_e289 * 12f)) + (_e294 * 8f)));
        let _e300 = loc.x;
        loc.x = (_e300 + (flow * ((0.011f * wave) - (0.026f * play.x))));
        let _e310 = loc.y;
        loc.y = (_e310 + ((flow * ((0.011f * wave) + (0.022f * play.x))) + ((tail * play.x) * 0.034f)));
        let _e325 = loc.z;
        loc.z = (_e325 + (tail * ((0.023f * wave) + (0.012f * play.x))));
    }
    if !((id_7 == 2u)) {
        local_57 = (id_7 == 5u);
    } else {
        local_57 = true;
    }
    let _e342 = local_57;
    if _e342 {
        local_58 = (v_7.position.w >= 10f);
    } else {
        local_58 = false;
    }
    let _e350 = local_58;
    if _e350 {
        let _e354 = loc.y;
        local_59 = (_e354 < 1.09f);
    } else {
        local_59 = false;
    }
    let _e358 = local_59;
    if _e358 {
        let _e360 = loc.x;
        loc.x = (_e360 * 1.23f);
        let _e364 = loc.z;
        let _e366 = loc.z;
        let _e368 = loc.z;
        loc.z = (_e364 + (0.26f * (_e366 - (sign(_e368) * 0.317f))));
    }
    let _e376 = loc;
    sculpt = _e376;
    normal = v_7.normal.xyz;
    let motion = rig.joint[(base_1 + 14u)][3];
    let _e395 = rig.joint[(base_1 + 14u)][2][3];
    let _e399 = camera.frame.x;
    let flutter = select(_e395, ((_e399 * 7.1f) + (f32(id_7) * 2.1f)), walk);
    let trail = select(motion.x, (0.55f * motion.y), walk);
    let lift = select(motion.y, (0.42f * motion.z), walk);
    let activity = select(motion.z, 0.43f, walk);
    let _e428 = rig.idleWind[(id_7 / 4u)][(id_7 % 4u)];
    let wind = select(_e428, 0f, walk);
    let cotton = min(1f, (activity + (0.57f * wind)));
    let articulation = rig.joint[(base_1 + 14u)][1];
    let _e449 = loc.z;
    let clavicle = select(articulation.x, articulation.y, (_e449 > 0f));
    let slackY = mix(0.064f, 0.009f, clavicle);
    let slackZ = (0.002f + (0.018f * clavicle));
    let _e472 = loc.z;
    let _e478 = rig.sleeves[(id_7 / 2u)][((2u * (id_7 % 2u)) + select(0u, 1u, (_e472 > 0f)))];
    let slide = select(_e478, 0f, walk);
    let lengths = array<f32, 8>(0.312f, 0.26f, 0.319f, 0.27f, 0.238f, 0.325f, 0.256f, 0.291f);
    let travel = ((0.605f * slide) * lengths[id_7]);
    let drift = rig.fabric[(id_7 * 2u)];
    let lag = rig.fabric[((id_7 * 2u) + 1u)];
    let _e508 = mat;
    if (_e508 == 0u) {
        if !((v_7.position.w == 10f)) {
            local_61 = (v_7.position.w == 12f);
        } else {
            local_61 = true;
        }
        let _e525 = local_61;
        local_60 = _e525;
    } else {
        local_60 = false;
    }
    let _e527 = local_60;
    if _e527 {
        let _e529 = sculpt.y;
        let _e533 = loc.y;
        sculpt.y = (_e529 + ((0.158f * slide) * smoothstep(1.65f, 1.761f, _e533)));
        let hem = (((1.948f - lengths[id_7]) + travel) - (0.02f * slide));
        let _e552 = sculpt.y;
        pleat.x = smoothstep((hem - 0.114f), (hem + 0.012f), _e552);
    }
    let _e554 = mat;
    if (_e554 == 0u) {
        if !((v_7.position.w == 4f)) {
            local_63 = (v_7.position.w == 7f);
        } else {
            local_63 = true;
        }
        let _e571 = local_63;
        local_62 = _e571;
    } else {
        local_62 = false;
    }
    let _e573 = local_62;
    if _e573 {
        let build = array<f32, 8>(0.066f, 0.04f, 0.12f, 0.081f, 0.013f, 0.126f, 0.094f, 0.051f);
        let _e584 = loc.y;
        let calf = (1f - smoothstep(0.028f, 0.199f, abs((_e584 - 0.495f))));
        let _e600 = loc.y;
        let _e606 = loc.y;
        let size_1 = ((((0.098f + build[id_7]) + (0.04f * calf)) * smoothstep(0.26f, 0.44f, _e600)) * (1f - smoothstep(0.837f, 0.932f, _e606)));
        let _e614 = sculpt.x;
        let _e616 = loc.x;
        sculpt.x = (_e614 + ((size_1 * _e616) - (0.007f * calf)));
        let _e623 = sculpt.z;
        let _e625 = loc.z;
        let _e627 = loc.z;
        sculpt.z = (_e623 + (size_1 * (_e625 - (0.147f * sign(_e627)))));
    }
    let _e634 = mat;
    if (_e634 == 0u) {
        let _e642 = camera.light.w;
        local_64 = (_e642 >= -2.5f);
    } else {
        local_64 = false;
    }
    let _e646 = local_64;
    if _e646 {
        local_65 = (v_7.position.w >= 10f);
    } else {
        local_65 = false;
    }
    let _e654 = local_65;
    if _e654 {
        let _e656 = loc.y;
        let hand = (1f - smoothstep(1.065f, 1.237f, _e656));
        let _e663 = sculpt.x;
        sculpt.x = (_e663 * (1f + (0.125f * hand)));
        let _e670 = sculpt.z;
        let _e674 = loc.z;
        let _e676 = loc.z;
        sculpt.z = (_e670 + ((0.109f * hand) * (_e674 - (0.317f * sign(_e676)))));
        let _e684 = sculpt.y;
        let _e688 = loc.y;
        sculpt.y = (_e684 + ((0.09f * hand) * (_e688 - 1.08f)));
    }
    let _e696 = camera.light.w;
    if (_e696 == -2f) {
        let _e699 = mat;
        if (_e699 == 0u) {
            local_66 = (v_7.position.w == 13f);
        } else {
            local_66 = false;
        }
        let _e709 = local_66;
        if _e709 {
            local_67 = (v_7.weights.w < -1f);
        } else {
            local_67 = false;
        }
        let _e717 = local_67;
        if _e717 {
            let _e719 = loc.y;
            let tip_1 = (1f - smoothstep(0.879f, 1.014f, _e719));
            let _e726 = loc.x;
            let _e731 = loc.y;
            let thumb = (smoothstep(0.059f, 0.073f, _e726) * smoothstep(0.94f, 0.995f, _e731));
            let _e737 = sculpt.x;
            let _e739 = loc.x;
            sculpt.x = (_e737 + ((tip_1 * ((0.61f * _e739) - 0.006f)) + (0.026f * thumb)));
            let _e750 = sculpt.z;
            sculpt.z = (_e750 + (0.023f * thumb));
            let _e755 = sculpt.y;
            let _e757 = loc.x;
            sculpt.y = (_e755 + ((tip_1 * (0.013f - (0.13f * _e757))) + (0.014f * thumb)));
        }
        let _e767 = mat;
        if (_e767 == 0u) {
            local_68 = (v_7.position.w == 13f);
        } else {
            local_68 = false;
        }
        let _e777 = local_68;
        if _e777 {
            let pivot = vec3<f32>(0f, 1.095f, 0.317f);
            let _e782 = sculpt;
            let _e785 = loc.y;
            sculpt = (pivot + ((_e782 - pivot) * mix(0.88f, 1f, smoothstep(1.07f, 1.18f, _e785))));
        }
        if !((v_7.position.w == 9f)) {
            local_69 = (v_7.position.w == 6f);
        } else {
            local_69 = true;
        }
        let _e806 = local_69;
        if _e806 {
            let _e808 = loc.z;
            let ankle = vec3<f32>(0f, 0.13f, (0.147f * sign(_e808)));
            let _e815 = sculpt;
            sculpt = (ankle + ((_e815 - ankle) * select(1.06f, 1.165f, (v_7.position.w == 9f))));
        }
    }
    let _e829 = camera.light.w;
    if (_e829 < -2.5f) {
        local_70 = (id_7 == 0u);
    } else {
        local_70 = false;
    }
    let _e837 = local_70;
    if _e837 {
        let _e840 = mat;
        local_71 = (_e840 == 0u);
    } else {
        local_71 = false;
    }
    let _e844 = local_71;
    if _e844 {
        if !((v_7.position.w == 10f)) {
            local_73 = (v_7.position.w == 11f);
        } else {
            local_73 = true;
        }
        let _e859 = local_73;
        local_72 = _e859;
    } else {
        local_72 = false;
    }
    let _e861 = local_72;
    if _e861 {
        let _e865 = loc.y;
        local_74 = (_e865 < 1.408f);
    } else {
        local_74 = false;
    }
    let carrying = local_74;
    if carrying {
        let wrist = rig.joint[(base_1 + 14u)][2];
        let neutral = vec2<f32>(1f, 0f);
        let _e882 = loc.y;
        let twist_1 = normalize(mix(neutral, wrist.xy, (1f - smoothstep(1.104f, 1.408f, _e882))));
        let _e892 = loc.y;
        let bend_2 = normalize(mix(neutral, wrist.zw, (1f - smoothstep(1.046f, 1.137f, _e892))));
        let pivot_1 = vec3<f32>(0f, 1.092f, -0.317f);
        if (v_7.weights.w < -1f) {
            let _e909 = loc.y;
            let tip_2 = (1f - smoothstep(0.887f, 0.984f, _e909));
            let _e916 = sculpt.x;
            sculpt.x = (_e916 * (1f + (tip_2 * (0.19f + (0.24f * motion.x)))));
            let _e927 = sculpt.z;
            sculpt.z = (_e927 + (tip_2 * (0.028f - (motion.x * 0.047f))));
            let _e936 = sculpt.y;
            sculpt.y = (_e936 - ((tip_2 * motion.x) * 0.007f));
        }
        let _e942 = sculpt;
        let _e944 = handFrame((_e942 - pivot_1), twist_1, bend_2);
        sculpt = (pivot_1 + _e944);
        let _e946 = normal;
        let _e947 = handFrame(_e946, twist_1, bend_2);
        normal = _e947;
    }
    let _e948 = mat;
    if (_e948 >= 32u) {
        let sway = motion.y;
        let _e953 = loc.y;
        let _e960 = loc.x;
        let slack = ((1f - smoothstep(1.31f, 2.02f, _e953)) * (1f - smoothstep(-0.3f, -0.061f, _e960)));
        let width_1 = select(select(0f, 0.05f, (id_7 == 3u)), -0.035f, (id_7 == 4u));
        let _e977 = sculpt.x;
        sculpt.x = (_e977 - (slack * (0.014f + (0.013f * motion.z))));
        let _e986 = sculpt.y;
        sculpt.y = (_e986 + (slack * ((0.028f * motion.z) - width_1)));
        let _e994 = sculpt.z;
        let _e998 = loc.z;
        sculpt.z = (_e994 + (slack * ((0.042f * sway) + (_e998 * width_1))));
        let _e1003 = mat;
        if (_e1003 == 38u) {
            let loose_1 = v_7.weights.w;
            let _e1009 = sculpt.z;
            sculpt.z = (_e1009 + ((loose_1 * 0.039f) * sway));
            let _e1015 = sculpt.x;
            sculpt.x = (_e1015 - ((loose_1 * 0.012f) * (1f + motion.z)));
        }
    }
    if (v_7.position.w == 3f) {
        let _e1028 = loc.y;
        let jaw = select((1f - smoothstep(2.184f, 2.283f, _e1028)), 0f, (v_7.normal.w == 30f));
        if !((id_7 == 2u)) {
            local_75 = (id_7 == 5u);
        } else {
            local_75 = true;
        }
        let heavy = local_75;
        if !((id_7 == 3u)) {
            local_76 = (id_7 == 4u);
        } else {
            local_76 = true;
        }
        let _e1057 = local_76;
        let broad = select(select(0.048f, -0.047f, _e1057), 0.068f, heavy);
        let _e1064 = sculpt.z;
        sculpt.z = (_e1064 * (1f + (select(broad, 0f, (id_7 == 0u)) * (0.38f + jaw))));
        let _e1076 = sculpt.y;
        sculpt.y = (_e1076 - (jaw * select(select(0f, 0.008f, (id_7 == 3u)), 0.013f, heavy)));
        let _e1087 = sculpt.x;
        if !((id_7 == 1u)) {
            local_77 = (id_7 == 4u);
        } else {
            local_77 = true;
        }
        let _e1096 = local_77;
        sculpt.x = (_e1087 + (jaw * select(select(0f, -0.009f, _e1096), 0.009f, heavy)));
        let _e1104 = blonde(id_7);
        if _e1104 {
            local_78 = (v_7.normal.w != 30f);
        } else {
            local_78 = false;
        }
        let _e1112 = local_78;
        if _e1112 {
            let _e1114 = loc.y;
            let cheek = (1f - smoothstep(2.205f, 2.304f, _e1114));
            let _e1121 = loc.y;
            let chin = (1f - smoothstep(2.158f, 2.247f, _e1121));
            let _e1128 = sculpt.z;
            sculpt.z = (_e1128 * ((1.044f + (0.075f * cheek)) + (0.068f * chin)));
            let _e1138 = sculpt.y;
            let _e1142 = loc.z;
            let _e1150 = loc.y;
            sculpt.y = (_e1138 + ((0.013f * chin) - ((0.012f * smoothstep(0.004f, 0.066f, abs(_e1142))) * (1f - smoothstep(2.18f, 2.247f, _e1150)))));
            let _e1160 = sculpt.x;
            sculpt.x = (_e1160 - (0.007f * chin));
        }
        if (v_7.normal.w == 30f) {
            let tie = vec3<f32>(-0.198f, 2.465f, 0f);
            let _e1172 = sculpt;
            let delta = (_e1172 - tie);
            let radial = length(delta.xy);
            let t_1 = min(0.78f, (0.18f + (0.92f * radial)));
            let release = smoothstep(0.065f, 0.52f, radial);
            let wave_1 = sin(((0.88f * flutter) - (4.35f * t_1)));
            let gust = play.z;
            bend_1 = (release * (((0.858f * gust) + (0.081f * lift)) + ((0.048f + (0.12f * activity)) * wave_1)));
            let _e1208 = camera.light.w;
            if (_e1208 == -2f) {
                let _e1226 = camera.frame.x;
                bend_1 = (((1.16f + (1.66f * smoothstep(0.062f, 0.313f, radial))) + (1.45f * radial)) + ((0.045f * release) * sin(((1.67f * _e1226) - (4f * radial)))));
            }
            let _e1235 = bend_1;
            let c_1 = cos(_e1235);
            let _e1237 = bend_1;
            let s_1 = sin(_e1237);
            let _e1244 = camera.light.w;
            let sway_1 = (select(0f, (-0.081f * radial), (_e1244 == -2f)) + (release * (((0.042f * sin(((0.46f * flutter) - (3f * t_1)))) + (0.088f * trail)) - (0.076f * play.w))));
            sculpt = (tie + vec3<f32>(((c_1 * delta.x) + (s_1 * delta.y)), ((c_1 * delta.y) - (s_1 * delta.x)), (delta.z + sway_1)));
            let _e1283 = camera.light.w;
            if (_e1283 == -2f) {
                let _e1286 = sculpt;
                sculpt = (tie + ((_e1286 - tie) * vec3<f32>(0.816f, 0.692f, 0.601f)));
            }
            let _e1295 = normal.x;
            let _e1298 = normal.y;
            let _e1302 = normal.y;
            let _e1305 = normal.x;
            let _e1309 = normal.z;
            normal = vec3<f32>(((c_1 * _e1295) + (s_1 * _e1298)), ((c_1 * _e1302) - (s_1 * _e1305)), _e1309);
        }
        let heads = array<f32, 8>(1.182f, 1.222f, 1.127f, 1.224f, 1.154f, 1.115f, 1.162f, 1.19f);
        let _e1324 = camera.light.w;
        let growth = (heads[id_7] * select(select(1f, 0.929f, (_e1324 == -2f)), 1.027f, walk));
        let _e1334 = sculpt.x;
        let _e1337 = sculpt.y;
        let _e1344 = sculpt.z;
        sculpt = vec3<f32>((_e1334 * growth), (2.244f + ((_e1337 - 2.244f) * growth)), (_e1344 * growth));
        if !(walk) {
            let chin_1 = vec3<f32>(0f, 2.142f, 0f);
            let gain = (1.058f * mix(1.08f, 1.04f, smoothstep(1.115f, 1.224f, growth)));
            let _e1360 = sculpt;
            sculpt = (chin_1 + ((_e1360 - chin_1) * gain));
        }
    }
    let _e1364 = mat;
    if (_e1364 == 1u) {
        local_79 = (v_7.weights.z == 0f);
    } else {
        local_79 = false;
    }
    let _e1374 = local_79;
    if _e1374 {
        let _e1376 = loc.y;
        let low = (1f - smoothstep(1.295f, 1.664f, _e1376));
        let hems = array<f32, 8>(-0.043f, 0.031f, 0.006f, 0.094f, 0.126f, -0.025f, 0.079f, 0.014f);
        let tucked = hems[id_7];
        let ease = array<f32, 8>(0.137f, 0.042f, 0.103f, 0.116f, -0.008f, 0.115f, 0.052f, 0.103f);
        let _e1402 = loc.y;
        let cloth = (1f - smoothstep(1.59f, 1.8f, _e1402));
        let _e1409 = sculpt.z;
        sculpt.z = (_e1409 * (1f + (cloth * ease[id_7])));
        let _e1416 = sculpt.x;
        sculpt.x = (_e1416 * (1f + (cloth * (ease[id_7] - 0.035f))));
        let _e1425 = sculpt.y;
        let _e1427 = loc.z;
        let _e1431 = loc.z;
        sculpt.y = (_e1425 + (low * ((0.054f * _e1427) + (0.015f * sin(((28f * _e1431) + f32(id_7)))))));
        let _e1443 = sculpt.y;
        sculpt.y = (_e1443 + (low * tucked));
        let _e1449 = loc.z;
        let tug = mix(articulation.x, articulation.y, smoothstep(-0.25f, 0.25f, _e1449));
        let _e1455 = loc.y;
        let fold = (1f - smoothstep(1.344f, 1.789f, _e1455));
        let _e1462 = sculpt.y;
        let _e1465 = loc.z;
        sculpt.y = (_e1462 + (((tug * fold) * (0.043f + (0.135f * abs(_e1465)))) * (1f - (0.38f * slide))));
        let _e1479 = sculpt.z;
        let _e1481 = loc.z;
        let _e1488 = loc.y;
        sculpt.z = (_e1479 + ((_e1481 * (0.09f - (0.039f * tug))) * (1f - smoothstep(1.535f, 1.795f, _e1488))));
        let _e1497 = sculpt.x;
        let _e1499 = loc.x;
        sculpt.x = (_e1497 + ((_e1499 * (0.046f - (0.061f * tug))) * fold));
        let _e1508 = loc.y;
        let free = (1f - smoothstep(1.291f, 1.765f, _e1508));
        let _e1515 = loc.x;
        let back_1 = (1f - smoothstep(-0.228f, 0.134f, _e1515));
        let load = ((free * (1f - (4.6f * max(tucked, 0f)))) * select(1f, (1f - (0.46f * back_1)), walk));
        let z_1 = loc.z;
        let _e1538 = loc.y;
        let ridge = sin((((flutter + (_e1538 * 10f)) + (z_1 * 13f)) + (2f * trail)));
        let _e1552 = loc.y;
        let _e1560 = loc.x;
        let curl = sin(((((1.73f * flutter) + (_e1552 * 12f)) - (z_1 * 16f)) + (_e1560 * 9f)));
        let sail = (cotton * ((0.69f * ridge) + (0.31f * curl)));
        let plume = ((select(play.z, play.x, walk) * back_1) * load);
        let swell = (load * (((0.055f * cotton) + (0.1f * sail)) + ((0.095f * z_1) * trail)));
        let _e1587 = sculpt.x;
        let _e1589 = loc.x;
        sculpt.x = (_e1587 + ((_e1589 * swell) - (plume * ((0.084f + (0.033f * ridge)) + (0.027f * lift)))));
        let _e1602 = sculpt.z;
        sculpt.z = (_e1602 + ((z_1 * swell) + (load * (((0.034f * trail) + (0.016f * sail)) - (0.022f * play.w)))));
        let _e1617 = sculpt.y;
        sculpt.y = (_e1617 + ((load * (((0.047f * lift) + ((0.109f * trail) * z_1)) + (0.029f * sail))) + (plume * (0.048f + (0.021f * curl)))));
        let _e1638 = loc.y;
        let _e1643 = loc.x;
        let sway_2 = sin((((0.41f * flutter) + (3.4f * _e1638)) + (4f * _e1643)));
        let gustDir = vec3<f32>(0.96f, 0f, 0.32f);
        let airLocal = vec2<f32>(dot(gustDir, normalize(b[0].xyz)), dot(gustDir, normalize(b[2].xyz)));
        let _e1661 = loc;
        let exposed = smoothstep(-0.14f, 0.145f, dot(_e1661.xz, airLocal));
        let breeze = ((wind * load) * exposed);
        let _e1670 = sculpt.x;
        sculpt.x = (_e1670 + ((breeze * ((0.089f + (0.033f * sway_2)) + (0.026f * ridge))) * airLocal.x));
        let _e1683 = sculpt.z;
        sculpt.z = (_e1683 + (breeze * (((0.058f + (0.018f * sway_2)) * airLocal.y) + (0.022f * ridge))));
        let _e1696 = sculpt.y;
        sculpt.y = (_e1696 + (breeze * (((0.033f + (0.026f * sway_2)) + ((0.037f * z_1) * ridge)) + (0.015f * curl))));
        let _e1713 = sculpt.x;
        let swing = (drift.xz + (drift.w * vec2<f32>(z_1, -(_e1713))));
        let loose_2 = (load * free);
        let _e1720 = sculpt.x;
        let _e1725 = loc.x;
        sculpt.x = (_e1720 + ((loose_2 * swing.x) * select(0.29f, 1f, ((swing.x * _e1725) > 0f))));
        let _e1735 = sculpt.z;
        sculpt.z = (_e1735 + ((loose_2 * swing.y) * select(0.29f, 1f, ((swing.y * z_1) > 0f))));
        let _e1748 = sculpt.y;
        let _e1750 = loc;
        sculpt.y = (_e1748 + (loose_2 * (drift.y + (0.34f * dot(swing, _e1750.xz)))));
        let air = select(play.z, 0f, walk);
        let _e1762 = loc.x;
        let panel = (((air * (1f - smoothstep(-0.22f, -0.036f, _e1762))) * free) * (1f - (3.45f * max(tucked, 0f))));
        let _e1778 = sculpt.x;
        let _e1782 = loc.y;
        sculpt.x = (_e1778 - (panel * (0.146f + (0.025f * sin(((((1.7f * flutter) + (_e1782 * 7f)) + (z_1 * 9f)) + (trail * 0.4f)))))));
        let slope = clamp((-(dot(a_3[1].xyz, b[0].xyz)) / max(0.00001f, dot(a_3[1].xyz, a_3[1].xyz))), 0f, 1f);
        let _e1825 = sculpt.x;
        let edge_1 = ((air * (0.075f + (0.925f * smoothstep(0.05f, 0.55f, slope)))) * smoothstep(0.245f, 0.531f, -(_e1825)));
        let _e1834 = sculpt.x;
        let wave_2 = sin(((((1.72f * flutter) + (9f * _e1834)) + (z_1 * 9.5f)) + (trail * 0.4f)));
        let _e1850 = sculpt.x;
        let flag = ((0.7f * wave_2) + (0.3f * sin((((2.72f * flutter) + (_e1850 * 13f)) - (z_1 * 10f)))));
        let _e1862 = sculpt.y;
        sculpt.y = (_e1862 + (edge_1 * ((0.036f + (0.051f * flag)) + (0.016f * lift))));
        if torso {
            let _e1873 = sculpt.y;
            let _e1877 = sculpt.x;
            let _e1882 = loc.y;
            sculpt.y = (_e1873 + (((0.74f * slope) * min(0f, _e1877)) * (1f - smoothstep(1.3f, 1.88f, _e1882))));
            let _e1891 = sculpt.z;
            let _e1893 = loc.y;
            sculpt.z = (_e1891 * (1f - (0.135f * (1f - smoothstep(1.33f, 1.68f, _e1893)))));
            let room = array<f32, 8>(1f, 1f, 1f, 0.6f, 0.28f, 1f, 0.77f, 1f);
            let _e1919 = rig.joint[(base_1 + 4u)][1];
            let left = _e1919.xyz;
            let _e1927 = rig.joint[(base_1 + 7u)][1];
            let right = _e1927.xyz;
            let axis = (-(a_3[0].xyz) / vec3(max(0.00001f, dot(a_3[1].xyz, a_3[1].xyz))));
            let knee = smoothstep(vec2(0.09f), vec2(0.99f), vec2<f32>(dot(left, axis), dot(right, axis)));
            let raise = mix(knee.x, knee.y, smoothstep(-0.097f, 0.111f, z_1));
            let _e1956 = loc.y;
            let easeUp = ((1f - smoothstep(1.27f, 2.02f, _e1956)) * room[id_7]);
            let _e1965 = sculpt.y;
            let _e1969 = sculpt.x;
            let _e1976 = loc.x;
            sculpt.y = (_e1965 + (easeUp * (((0.7f * slope) * max(0f, _e1969)) + ((0.089f * raise) * smoothstep(-0.16f, 0.12f, _e1976)))));
        }
        let _e1984 = normal;
        let _e2004 = normal;
        normal = normalize((((_e1984 + (load * vec3<f32>((0.13f * sail), ((0.23f * sail) - (0.13f * lift)), (0.13f * trail)))) - vec3<f32>(0f, (0.28f * edge_1), 0f)) + (loose_2 * vec3<f32>(swing.x, (2f * dot(swing, _e2004.xz)), swing.y))));
        pleat = (load * vec2<f32>((sail + ((0.65f * edge_1) * flag)), ((0.64f * trail) + lift)));
    }
    let _e2023 = mat;
    if (_e2023 == 2u) {
        let inseams = array<f32, 8>(0.066f, 0.011f, 0.107f, -0.02f, 0.131f, 0.017f, 0.108f, 0.056f);
        let trim_1 = inseams[id_7];
        let _e2037 = loc.y;
        let flare = (1f - smoothstep(0.86f, 1.22f, _e2037));
        let _e2044 = sculpt.x;
        sculpt.x = (_e2044 * (1f + (flare * (0.041f + (0.049f * sin((f32(id_7) * 2.34f)))))));
        let _e2058 = sculpt.y;
        let _e2060 = loc.x;
        let _e2064 = loc.z;
        sculpt.y = (_e2058 + (flare * ((0.113f * _e2060) + (0.013f * sin(((19f * _e2064) + f32(id_7)))))));
        let _e2076 = sculpt.y;
        let _e2078 = loc.y;
        sculpt.y = (_e2076 + (trim_1 * (1f - smoothstep(0.85f, 1.17f, _e2078))));
        if !((v_7.position.w == 4f)) {
            local_80 = (v_7.position.w == 7f);
        } else {
            local_80 = true;
        }
        let _e2098 = local_80;
        if _e2098 {
            let side = select(-1f, 1f, (v_7.position.w == 7f));
            let _e2107 = loc.z;
            let lateral = (_e2107 - (side * 0.147f));
            let swing_1 = (((0.44f * side) * trail) - select(lag.z, lag.w, (side > 0f)));
            let _e2121 = loc.y;
            let _e2129 = loc.y;
            let _e2134 = loc.x;
            let ripple = ((smoothstep(0.843f, 0.931f, _e2121) * cotton) * sin((((((1.22f * flutter) + (9f * _e2129)) + (12f * _e2134)) + (16f * lateral)) + side)));
            let loose_3 = (flare * (1f - (0.43f * trim_1)));
            let width_2 = ((0.073f * cotton) + (0.052f * ripple));
            let _e2155 = sculpt.x;
            let _e2157 = loc.x;
            sculpt.x = (_e2155 + (loose_3 * (((_e2157 * width_2) - (0.021f * swing_1)) - (0.01f * play.x))));
            let _e2169 = sculpt.z;
            sculpt.z = (_e2169 + (loose_3 * ((lateral * width_2) + ((0.008f * side) * lift))));
            let _e2178 = sculpt.y;
            let _e2185 = loc.x;
            sculpt.y = (_e2178 + (loose_3 * ((((0.016f * lift) + (0.011f * ripple)) + ((0.092f * _e2185) * swing_1)) + (0.38f * drift.y))));
            let _e2196 = normal;
            normal = normalize((_e2196 + vec3<f32>(0f, (loose_3 * ((0.183f * ripple) - (0.094f * swing_1))), 0f)));
            pleat = (loose_3 * vec2<f32>(ripple, swing_1));
        }
    }
    let _e2210 = sculpt;
    p_1 = (m * vec4<f32>(_e2210, 1f)).xyz;
    let _e2216 = normal;
    n_1 = normalize((m * vec4<f32>(_e2216, 0f)).xyz);
    if (v_7.normal.w == 30f) {
        let _e2232 = camera.light.w;
        local_81 = (_e2232 != -2f);
    } else {
        local_81 = false;
    }
    let _e2236 = local_81;
    if _e2236 {
        let ribs = rig.joint[(base_1 + 2u)];
        let _e2243 = p_1;
        let rel = (_e2243 - (ribs * vec4<f32>(0f, 1.9f, 0f, 1f)).xyz);
        let inv = (1f / max(0.00001f, dot(ribs[0].xyz, ribs[0].xyz)));
        let _e2261 = loc;
        let drift_1 = (smoothstep(0.08f, 0.42f, length((_e2261.xy - vec2<f32>(-0.198f, 2.465f)))) * (1f - smoothstep(0.19f, 0.47f, (dot(rel, ribs[1].xyz) * inv))));
        let gap = (0.41f + (dot(rel, ribs[0].xyz) * inv));
        let back_2 = (0.42f * (gap + sqrt(((gap * gap) + 0.01f))));
        let _e2294 = p_1;
        p_1 = (_e2294 - (drift_1 * ((ribs[0].xyz * back_2) + (ribs[2].xyz * ((0.52f * dot(rel, ribs[2].xyz)) * inv)))));
    }
    let _e2310 = mat;
    if (_e2310 == 2u) {
        let _e2316 = loc.y;
        local_82 = (_e2316 > 1.08f);
    } else {
        local_82 = false;
    }
    let _e2320 = local_82;
    if _e2320 {
        let ribs_1 = rig.joint[(base_1 + 2u)];
        let _e2328 = loc.y;
        let waist = smoothstep(1.08f, 1.31f, _e2328);
        let _e2332 = p_1;
        let _e2333 = sculpt;
        p_1 = mix(_e2332, (ribs_1 * vec4<f32>((_e2333 * vec3<f32>(0.9f, 1f, 0.9f)), 1f)).xyz, waist);
        let _e2344 = n_1;
        let _e2345 = normal;
        n_1 = normalize(mix(_e2344, (ribs_1 * vec4<f32>(_e2345, 0f)).xyz, waist));
    } else {
        let _e2352 = mat;
        if (_e2352 == 34u) {
            let _e2355 = p_1;
            let _e2359 = loc.y;
            p_1 = (_e2355 + (b[1].xyz * ((0.052f * smoothstep(1.86f, 2.06f, _e2359)) * clavicle)));
        } else {
            let _e2368 = mat;
            if (_e2368 == 1u) {
                local_83 = (v_7.weights.z == 0f);
            } else {
                local_83 = false;
            }
            let _e2378 = local_83;
            if _e2378 {
                let _e2382 = loc.y;
                local_84 = (_e2382 > 1.51f);
            } else {
                local_84 = false;
            }
            let _e2386 = local_84;
            if _e2386 {
                let _e2388 = loc.z;
                let _e2394 = loc.x;
                let side_1 = (smoothstep(0.098f, 0.206f, abs(_e2388)) * (1f - (0.69f * smoothstep(0.071f, 0.15f, abs(_e2394)))));
                let _e2405 = loc.y;
                let gather = smoothstep(1.51f, 1.817f, _e2405);
                let _e2410 = loc.z;
                let _e2416 = loc.x;
                let _e2425 = loc.y;
                let _e2431 = loc.y;
                let gusset = (((smoothstep(0.119f, 0.176f, abs(_e2410)) * (1f - smoothstep(0.043f, 0.17f, abs(_e2416)))) * smoothstep(1.52f, 1.783f, _e2425)) * (1f - smoothstep(1.79f, 1.933f, _e2431)));
                let _e2438 = p_1;
                p_1 = (_e2438 + (b[1].xyz * ((((0.069f * side_1) * gather) * clavicle) - (slackY * gusset))));
                let _e2449 = p_1;
                let _e2453 = loc.z;
                p_1 = (_e2449 + (((b[2].xyz * sign(_e2453)) * slackZ) * gusset));
            } else {
                let _e2459 = mat;
                if (_e2459 == 1u) {
                    local_85 = (v_7.weights.z > 0f);
                } else {
                    local_85 = false;
                }
                let _e2469 = local_85;
                if _e2469 {
                    let _e2471 = loc.z;
                    let side_2 = sign(_e2471);
                    let u = v_7.weights.z;
                    let t_2 = min(1f, u);
                    let scale = length(a_3[1].xyz);
                    let outward = (normalize(a_3[2].xyz) * side_2);
                    let direction = -(normalize(b[1].xyz));
                    let socket = (b * vec4<f32>(0f, 1.948f, (0.317f * side_2), 1f)).xyz;
                    let rim = (a_3 * vec4<f32>(0f, (1.925f + (0.069f * clavicle)), (0.196f * side_2), 1f)).xyz;
                    let ca = v_7.weights.w;
                    let sa = ((2f * v_7.weights.y) - 1f);
                    let sleeve = lengths[id_7];
                    let hang = ((((0.022f * ca) + (sa * (0.012f - (0.073f * clavicle)))) - (0.009f * clavicle)) + 0.009f);
                    let sleeveLag = select(lag.x, lag.y, (side_2 > 0f));
                    let swish = (((0.55f * side_2) * trail) + sleeveLag);
                    let flap = (cotton * sin(((((1.34f * flutter) + (3.8f * ca)) - (2.5f * sa)) + side_2)));
                    let flutterEdge = (((hang + ((0.019f + (0.008f * wind)) * flap)) + ((0.018f * ca) * swish)) - (0.015f * lift));
                    let gather_1 = (slide * (((0.012f * sa) - ((0.011f * ca) * side_2)) + (0.009f * sleeveLag)));
                    let roll = (slide * smoothstep(0.3f, 0.85f, clavicle));
                    let edgeTurn = (roll * ((0.043f - ((0.027f * sa) * sa)) - (0.009f * sa)));
                    let cuff = (socket - (b[1].xyz * max(0.083f, ((((sleeve - travel) + gather_1) + edgeTurn) + (flutterEdge * (1f - (0.79f * slide)))))));
                    let center = mix(mix(rim, socket, t_2), mix(socket, cuff, t_2), t_2);
                    let axis_1 = normalize(mix(outward, direction, t_2));
                    let spoke = normalize(((a_3[0].xyz * ca) + (a_3[1].xyz * sa)));
                    let end_1 = (spoke - ((outward + direction) * (dot(spoke, direction) / (1f + dot(outward, direction)))));
                    let radial_1 = (spoke - ((outward + axis_1) * (dot(spoke, axis_1) / (1f + dot(outward, axis_1)))));
                    let inside = smoothstep(0.17f, 0.83f, dot(spoke, direction));
                    let loose_4 = smoothstep(0.227f, 0.36f, sleeve);
                    let fold_1 = ((0.005f * sin((((8f * ca) + (7f * sa)) + (5f * t_2)))) + (0.004f * sin((((9f * sa) - (3f * t_2)) + side_2))));
                    let flounce = smoothstep(0.57f, 0.985f, t_2);
                    let puff = (((0.011f * flap) + (0.009f * cotton)) + ((0.012f * ca) * swish));
                    let tucked_1 = (1f - smoothstep(0.18f, 0.69f, clavicle));
                    let underside = smoothstep(-0.065f, 0.91f, -(sa));
                    let ridge_1 = (((t_2 + (0.076f * ca)) - (0.047f * sa)) + ((0.04f * slide) * swish));
                    let bunch = ((slide * smoothstep(0.34f, 0.64f, ridge_1)) * (1f - smoothstep(0.65f, 0.864f, ridge_1)));
                    let settle = ((tucked_1 * smoothstep(0.06f, 0.31f, t_2)) * (1f - smoothstep(0.62f, 0.99f, t_2)));
                    let r_1 = (((((mix(0.134f, (0.105f + (0.009f * loose_4)), smoothstep(0.18f, 0.69f, t_2)) - (0.011f * settle)) + ((0.008f + ((0.006f - (0.024f * tucked_1)) * underside)) * smoothstep(0.06f, 0.54f, t_2))) + (fold_1 * smoothstep(0.11f, 0.6f, t_2))) + ((((0.006f + (0.008f * loose_4)) + puff) - (0.021f * roll)) * flounce)) + (0.015f * bunch));
                    pleat = (vec2<f32>(flap, swish) * t_2);
                    let curve_1 = (center + (radial_1 * (r_1 * scale)));
                    let chord = mix((rim + (spoke * (0.131f * scale))), (cuff + (end_1 * (r_1 * scale))), t_2);
                    p_1 = mix(curve_1, chord, (inside * 0.91f));
                    let drapeWeight = (underside * (1f - smoothstep(0.025f, 0.95f, t_2)));
                    let _e2772 = p_1;
                    p_1 = (_e2772 + (drapeWeight * (((a_3[2].xyz * side_2) * slackZ) - (a_3[1].xyz * slackY))));
                    let _e2783 = normal;
                    let shoulder = normalize((a_3 * vec4<f32>(_e2783, 0f)).xyz);
                    let pinch = (bunch * (smoothstep(0.51f, 0.729f, ridge_1) - 0.45f));
                    let drape = normalize((radial_1 + (((0.102f - ((0.29f + (5f * puff)) * flounce)) + (0.85f * pinch)) * axis_1)));
                    n_1 = normalize(mix(shoulder, drape, smoothstep(0.09f, 0.48f, t_2)));
                    if (u > 1f) {
                        p_1 = (cuff + (scale * ((end_1 * 0.071f) - (direction * 0.014f))));
                        n_1 = direction;
                    }
                    let _e2822 = p_1;
                    p_1 = (_e2822 + ((outward * (((scale * tucked_1) * t_2) * 0.004f)) - (a_3[1].xyz * ((0.016f * settle) * max(sa, 0f)))));
                    let _e2838 = p_1;
                    p_1 = (_e2838 + (a_3[0].xyz * (((0.018f * sleeveLag) * t_2) * t_2)));
                    let _e2848 = p_1.y;
                    p_1.y = (_e2848 - ((((scale * slide) * t_2) * t_2) * ((0.012f + (0.012f * (1f - abs(direction.y)))) + (0.006f * ca))));
                } else {
                    let _e2865 = mat;
                    if (_e2865 == 0u) {
                        local_86 = !(carrying);
                    } else {
                        local_86 = false;
                    }
                    let _e2872 = local_86;
                    if _e2872 {
                        local_87 = (v_7.weights.w < -1f);
                    } else {
                        local_87 = false;
                    }
                    let _e2880 = local_87;
                    if _e2880 {
                        local_88 = (v_7.position.w >= 11f);
                    } else {
                        local_88 = false;
                    }
                    let _e2888 = local_88;
                    if _e2888 {
                        let _e2892 = camera.light.w;
                        let _e2901 = loc.z;
                        let grip = mix(select(0.22f, 0f, (_e2892 == -2f)), 0.949f, select(articulation.z, articulation.w, (_e2901 > 0f)));
                        let curl_1 = (vec3<f32>(((0.2f * v_7.weights.y) - 0.1f), v_7.weights.z, (v_7.weights.w + 2f)) * vec3<f32>(1.125f, 1.09f, 1.109f));
                        let _e2925 = p_1;
                        p_1 = (_e2925 + (a_3 * vec4<f32>((curl_1 * grip), 0f)).xyz);
                    } else {
                        let _e2932 = mat;
                        if (_e2932 == 0u) {
                            if !((v_7.position.w == 10f)) {
                                local_90 = (v_7.position.w == 12f);
                            } else {
                                local_90 = true;
                            }
                            let _e2949 = local_90;
                            local_89 = _e2949;
                        } else {
                            local_89 = false;
                        }
                        let _e2951 = local_89;
                        if _e2951 {
                            local_91 = (v_7.weights.y > 0.001f);
                        } else {
                            local_91 = false;
                        }
                        let _e2959 = local_91;
                        if _e2959 {
                            local_92 = (v_7.weights.y < 0.999f);
                        } else {
                            local_92 = false;
                        }
                        let _e2967 = local_92;
                        if _e2967 {
                            let _e2969 = loc.z;
                            let pivot_2 = vec3<f32>(0f, 1.482f, (0.317f * sign(_e2969)));
                            let _e2976 = p_1;
                            let rel_1 = (_e2976 - (a_3 * vec4<f32>(pivot_2, 1f)).xyz);
                            let _e2982 = loc;
                            let wanted = length((a_3 * vec4<f32>((_e2982 - pivot_2), 0f)).xyz);
                            let _e2990 = loc.x;
                            let bulge = (1f - smoothstep(-0.047f, 0.047f, _e2990));
                            let _e2996 = p_1;
                            p_1 = (_e2996 + ((rel_1 * (0.23f + (0.72f * bulge))) * clamp(((wanted / max(0.01f, length(rel_1))) - 1f), 0f, 0.7f)));
                            let t_3 = v_7.weights.y;
                            let joint = (a_3 * vec4<f32>(pivot_2, 1f)).xyz;
                            let center_1 = (joint + (0.14f * (((a_3[1].xyz * (1f - t_3)) * (1f - t_3)) - ((b[1].xyz * t_3) * t_3))));
                            let _e3039 = loc.x;
                            let _e3045 = loc.z;
                            let radial_2 = ((normalize(m[0].xyz) * _e3039) + (normalize(m[2].xyz) * (_e3045 - pivot_2.z)));
                            let _e3051 = loc.x;
                            let inner = smoothstep(-0.012f, 0.062f, _e3051);
                            let _e3055 = p_1;
                            p_1 = mix(_e3055, (center_1 + (length(a_3[0].xyz) * radial_2)), (inner * 0.94f));
                        }
                    }
                }
            }
        }
    }
    let _e3064 = p_1;
    let _e3065 = project(_e3064);
    let _e3066 = n_1;
    let _e3067 = p_1;
    let _e3068 = loc;
    let _e3069 = mat;
    let _e3073 = pleat;
    return Lit(_e3065, _e3066, _e3067, _e3068, vec2<u32>(id_7, _e3069), v_7.weights.zw, _e3073);
}

fn seedOak(p_2: vec2<f32>) -> f32 {
    var a: vec3<f32>;

    a = fract((vec3<f32>(p_2.xyx) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e10 = a;
    let _e11 = a;
    let _e12 = a;
    a = (_e10 + vec3(dot(_e11, (_e12.yxz + vec3(33.33f)))));
    let _e21 = a.x;
    let _e23 = a.y;
    let _e26 = a.z;
    return fract(((_e21 + _e23) * _e26));
}

fn leafMass(p_3: vec2<f32>) -> f32 {
    let cell = floor(p_3);
    let f = fract(p_3);
    let s_2 = ((f * f) * (vec2(3f) - (2f * f)));
    let _e10 = seedOak(cell);
    let _e15 = seedOak((cell + vec2<f32>(1f, 0f)));
    let _e22 = seedOak((cell + vec2<f32>(0f, 1f)));
    let _e26 = seedOak((cell + vec2(1f)));
    return mix(mix(_e10, _e15, s_2.x), mix(_e22, _e26, s_2.x), s_2.y);
}

fn canopy(p_4: vec3<f32>) -> f32 {
    let t_4 = camera.frame.x;
    let _e20 = camera.projection.z;
    let pt = ((p_4.xz + (vec2<f32>(1.56f, 0.88f) * p_4.y)) + select(vec2(0f), vec2<f32>(-4f, -2.5f), (_e20 == 22f)));
    let crown = (pt.y - ((2.68f + (3.29f * cos(((0.269f * pt.x) + 1.3f)))) + (0.96f * cos(((0.731f * pt.x) - 0.8f)))));
    let far = ((-(pt.y) - 12.7f) + (3.61f * sin(((0.301f * pt.x) + 0.68f))));
    let edge_2 = max(far, crown);
    if (edge_2 < -4.4f) {
        return 0f;
    }
    let q_8 = vec2<f32>((pt.x - (0.251f * pt.y)), (pt.y + (0.311f * pt.x)));
    let _e78 = leafMass((q_8 * vec2<f32>(0.65f, 0.88f)));
    let _e83 = leafMass((q_8 * vec2<f32>(1.61f, 2.21f)));
    let flutter_1 = vec2<f32>(sin(((1.07f * t_4) + (19f * _e78))), cos(((1.35f * t_4) + (21f * _e83))));
    let _e104 = leafMass(((q_8 * vec2<f32>(4.6f, 6.13f)) + (flutter_1 * 0.062f)));
    let gap_1 = (((0.43f * _e78) + (0.39f * _e83)) + (0.18f * _e104));
    let shade = smoothstep(-0.54f, 0.56f, (edge_2 + ((gap_1 - 0.48f) * 9.4f)));
    let speckles = (1f - smoothstep(0.152f, 0.271f, (gap_1 + (0.263f * (_e104 - 0.5f)))));
    return (shade * (1f - (0.977f * speckles)));
}

fn primary(moon: f32) -> vec3<f32> {
    return normalize(mix(SUN, NORTH, moon));
}

fn rake(n_2: vec3<f32>, moon_1: f32) -> f32 {
    let _e2 = primary(moon_1);
    return max(dot(n_2, _e2), ((moon_1 * dot(n_2, vec3<f32>(-0.5535889f, 0.7908413f, -0.26097766f))) - 0.14f));
}

fn airColour(col: vec3<f32>, world: vec3<f32>) -> vec3<f32> {
    let _e5 = camera.eye;
    let _e11 = camera.angle.y;
    let _e15 = camera.angle.x;
    let depth_1 = dot((world.xz - _e5.xy), vec2<f32>(_e11, -(_e15)));
    let distance_ = smoothstep(1.3f, 16f, depth_1);
    let _e33 = camera.frame.w;
    let veil = mix(vec3<f32>(0.808f, 0.776f, 0.622f), vec3<f32>(0.151f, 0.361f, 0.619f), _e33);
    let _e38 = camera.frame.w;
    return mix(col, veil, (distance_ * (0.134f + (0.051f * _e38))));
}

fn sunExposure(p_5: vec3<f32>, normal_1: vec3<f32>) -> f32 {
    let _e7 = camera.frame.w;
    let direction_1 = mix(SUN, NORTH, _e7);
    let _e12 = camera.light.y;
    let texel = (_e12 / 2048f);
    let slope_1 = (1f - clamp(dot(normal_1, normalize(direction_1)), 0f, 1f));
    let q_9 = (p_5 + ((normal_1 * texel) * (0.61f + (slope_1 * 1.29f))));
    let _e35 = atlas((q_9.xz - (direction_1.xz * q_9.y)), false);
    let biasRef = (0.975f - (0.22f * ((q_9.y + 0.0018f) + (texel * 0.46f))));
    let d_3 = vec2<f32>(0.00033203125f, 0.00013671875f);
    let b_1 = vec2<f32>(-(d_3.y), d_3.x);
    let _e54 = coverage((_e35 + d_3), biasRef);
    let _e56 = coverage((_e35 - d_3), biasRef);
    let _e59 = coverage((_e35 + b_1), biasRef);
    let _e62 = coverage((_e35 - b_1), biasRef);
    let blocked = ((((_e54 + _e56) + _e59) + _e62) * 0.25f);
    return smoothstep(0.08f, 0.91f, blocked);
}

fn complexion(id_2: u32) -> vec3<f32> {
    let _e1 = blonde(id_2);
    if _e1 {
        return vec3<f32>(1f, 0.792f, 0.62f);
    }
    switch id_2 {
        case 1u: {
            return vec3<f32>(0.757f, 0.444f, 0.276f);
        }
        case 2u: {
            return vec3<f32>(0.874f, 0.584f, 0.396f);
        }
        case 3u: {
            return vec3<f32>(1f, 0.8f, 0.589f);
        }
        case 4u: {
            return vec3<f32>(0.835f, 0.48f, 0.298f);
        }
        case 5u: {
            return vec3<f32>(0.986f, 0.718f, 0.511f);
        }
        case 6u: {
            return vec3<f32>(0.945f, 0.631f, 0.389f);
        }
        case 7u: {
            return vec3<f32>(0.672f, 0.367f, 0.232f);
        }
        default: {
            return vec3<f32>(0.987f, 0.736f, 0.476f);
        }
    }
}

fn pigment(k: u32, id_3: u32) -> vec3<f32> {
    var local_93: bool;
    var local_94: bool;
    var local_95: bool;
    var local_96: bool;
    var local_97: bool;
    var local_98: bool;
    var local_99: bool;
    var local_100: bool;
    var local_101: bool;
    var local_102: bool;
    var local_103: bool;
    var local_104: bool;
    var local_105: bool;

    if !((id_3 < 3u)) {
        local_93 = (id_3 == 6u);
    } else {
        local_93 = true;
    }
    let home = local_93;
    let cream = vec3<f32>(1f, 0.951f, 0.819f);
    let denim = vec3<f32>(0.231f, 0.258f, 0.284f);
    let tan_ = vec3<f32>(0.748f, 0.593f, 0.388f);
    let sneaker = select(vec3<f32>(0.886f, 0.297f, 0.158f), vec3<f32>(0.079f, 0.353f, 0.303f), home);
    if !((k == 7u)) {
        local_94 = (k == 18u);
    } else {
        local_94 = true;
    }
    let _e40 = local_94;
    if _e40 {
        let _e41 = blonde(id_3);
        if _e41 {
            return vec3<f32>(0.746f, 0.588f, 0.429f);
        }
        switch id_3 {
            case 1u: {
                return vec3<f32>(0.287f, 0.141f, 0.09f);
            }
            case 2u: {
                return vec3<f32>(0.191f, 0.148f, 0.134f);
            }
            case 3u: {
                return vec3<f32>(0.654f, 0.32f, 0.133f);
            }
            case 4u: {
                return vec3<f32>(0.245f, 0.135f, 0.122f);
            }
            case 5u: {
                return vec3<f32>(0.178f, 0.126f, 0.118f);
            }
            case 6u: {
                return vec3<f32>(0.482f, 0.24f, 0.097f);
            }
            case 7u: {
                return vec3<f32>(0.141f, 0.099f, 0.12f);
            }
            default: {
                return vec3<f32>(0.188f, 0.159f, 0.143f);
            }
        }
    }
    if !((k == 0u)) {
        local_95 = (k == 14u);
    } else {
        local_95 = true;
    }
    let _e86 = local_95;
    if !(_e86) {
        local_96 = (k == 17u);
    } else {
        local_96 = true;
    }
    let _e93 = local_96;
    if !(_e93) {
        local_97 = (k == 19u);
    } else {
        local_97 = true;
    }
    let _e100 = local_97;
    if !(_e100) {
        local_98 = (k == 20u);
    } else {
        local_98 = true;
    }
    let _e107 = local_98;
    if _e107 {
        let _e108 = complexion(id_3);
        return _e108;
    }
    if (k == 1u) {
        let _e111 = blonde(id_3);
        if _e111 {
            return vec3<f32>(0.113f, 0.633f, 0.614f);
        }
        switch id_3 {
            case 1u: {
                return vec3<f32>(0.169f, 0.635f, 0.59f);
            }
            case 2u: {
                return vec3<f32>(0.895f, 0.924f, 0.786f);
            }
            case 3u: {
                return vec3<f32>(0.943f, 0.425f, 0.153f);
            }
            case 4u: {
                return vec3<f32>(0.873f, 0.261f, 0.153f);
            }
            case 5u: {
                return vec3<f32>(0.994f, 0.725f, 0.152f);
            }
            case 6u: {
                return vec3<f32>(0.129f, 0.527f, 0.509f);
            }
            case 7u: {
                return vec3<f32>(0.921f, 0.335f, 0.135f);
            }
            default: {
                return vec3<f32>(0.137f, 0.581f, 0.527f);
            }
        }
    }
    if (k == 2u) {
        let _e150 = blonde(id_3);
        if _e150 {
            return vec3<f32>(0.173f, 0.222f, 0.309f);
        }
        if !((id_3 == 3u)) {
            local_99 = (id_3 == 1u);
        } else {
            local_99 = true;
        }
        let _e163 = local_99;
        if _e163 {
            return vec3<f32>(0.921f, 0.823f, 0.626f);
        }
        if !((id_3 == 0u)) {
            local_100 = (id_3 == 7u);
        } else {
            local_100 = true;
        }
        let _e176 = local_100;
        if _e176 {
            return tan_;
        }
        return denim;
    }
    if !((k == 3u)) {
        local_101 = (k == 6u);
    } else {
        local_101 = true;
    }
    let _e185 = local_101;
    if !(_e185) {
        local_102 = (k == 10u);
    } else {
        local_102 = true;
    }
    let _e192 = local_102;
    if _e192 {
        return cream;
    }
    if (k == 5u) {
        return vec3<f32>(1f, 0.73f, 0.16f);
    }
    if (k == 31u) {
        return vec3<f32>(0.068f, 0.584f, 0.546f);
    }
    if (k == 15u) {
        if !((id_3 == 4u)) {
            local_103 = (id_3 == 6u);
        } else {
            local_103 = true;
        }
        let _e219 = local_103;
        return select(vec3<f32>(0.984f, 0.748f, 0.204f), sneaker, _e219);
    }
    if !((id_3 == 2u)) {
        local_104 = (id_3 == 7u);
    } else {
        local_104 = true;
    }
    let _e233 = local_104;
    if !(_e233) {
        local_105 = (id_3 == 1u);
    } else {
        local_105 = true;
    }
    let _e240 = local_105;
    return select(sneaker, vec3<f32>(0.141f, 0.229f, 0.329f), _e240);
}

fn satchel(k_1: u32, id_4: u32, q_1: vec3<f32>, uv_1: vec2<f32>) -> vec3<f32> {
    var shell: vec3<f32> = vec3<f32>(0.934f, 0.276f, 0.189f);
    var lining: vec3<f32> = vec3<f32>(0.656f, 0.158f, 0.143f);
    var trim: vec3<f32> = vec3<f32>(0.24f, 0.193f, 0.211f);
    var base: vec3<f32>;
    var local_106: bool;
    var local_107: bool;
    var local_108: bool;
    var local_109: bool;
    var local_110: bool;
    var local_111: bool;
    var local_112: bool;
    var col_1: vec3<f32>;
    var local_113: bool;
    var local_114: bool;
    var local_115: bool;
    var local_116: bool;
    var local_117: bool;
    var local_118: bool;

    let canvas = vec3<f32>(1f, 0.92f, 0.694f);
    let binding = vec3<f32>(0.126f, 0.112f, 0.146f);
    let brass = vec3<f32>(1f, 0.776f, 0.322f);
    switch id_4 {
        case 1u, 3u: {
            shell = vec3<f32>(0.106f, 0.58f, 0.532f);
            lining = vec3<f32>(0.071f, 0.398f, 0.398f);
            trim = vec3<f32>(0.117f, 0.228f, 0.291f);
        }
        case 4u, 6u: {
            shell = vec3<f32>(0.296f, 0.335f, 0.643f);
            lining = vec3<f32>(0.195f, 0.233f, 0.477f);
            trim = vec3<f32>(0.1f, 0.164f, 0.26f);
        }
        case 2u, 5u: {
            shell = vec3<f32>(0.92f, 0.589f, 0.12f);
            lining = vec3<f32>(0.802f, 0.351f, 0.107f);
            trim = vec3<f32>(0.289f, 0.196f, 0.135f);
        }
        case 7u: {
            shell = vec3<f32>(0.719f, 0.303f, 0.566f);
            lining = vec3<f32>(0.49f, 0.2f, 0.394f);
            trim = vec3<f32>(0.219f, 0.112f, 0.276f);
        }
        default: {
        }
    }
    let side_3 = abs(q_1.z);
    let y_1 = ((q_1.y + (0.013f * (1f - ((q_1.z * q_1.z) * 16f)))) - (0.042f * q_1.z));
    let stitch = (1f - smoothstep(0.46f, 0.64f, fract((q_1.z * 38f))));
    if (k_1 == 32u) {
        let _e107 = lining;
        let _e108 = shell;
        base = mix(_e107, _e108, smoothstep(1.348f, 1.364f, y_1));
        if (abs((y_1 - 1.369f)) < 0.005f) {
            let _e119 = base;
            base = mix(_e119, canvas, (0.62f * stitch));
        }
        if (q_1.x < -0.364f) {
            local_106 = (side_3 < 0.233f);
        } else {
            local_106 = false;
        }
        let _e131 = local_106;
        if _e131 {
            let seam = abs((side_3 - (0.211f - (0.86f * max(0f, (y_1 - 1.727f))))));
            let _e142 = base;
            base = (_e142 * (1f - (0.37f * (1f - smoothstep(0.002f, 0.009f, seam)))));
            let v_8 = vec2<f32>(q_1.z, ((y_1 - 1.812f) + (q_1.z * 0.055f)));
            let d_4 = (abs(v_8) - vec2<f32>(0.067f, 0.032f));
            let r_2 = (length(max(d_4, vec2(0f))) + min(0f, max(d_4.x, d_4.y)));
            if (r_2 < 0.02f) {
                let _e178 = trim;
                base = select(_e178, canvas, (r_2 < 0.012f));
                if (r_2 < 0.004f) {
                    let blue = vec3<f32>(0.131f, 0.319f, 0.424f);
                    if !((id_4 == 3u)) {
                        local_107 = (id_4 == 1u);
                    } else {
                        local_107 = true;
                    }
                    let _e196 = local_107;
                    if _e196 {
                        let stripe = abs((v_8.y + (v_8.x * 0.26f)));
                        base = select(blue, brass, (stripe < 0.012f));
                        if (stripe < 0.005f) {
                            base = canvas;
                        }
                    } else {
                        if !((id_4 == 4u)) {
                            local_108 = (id_4 == 6u);
                        } else {
                            local_108 = true;
                        }
                        let _e216 = local_108;
                        if _e216 {
                            let face = length(v_8);
                            if (face < 0.034f) {
                                base = brass;
                            }
                            if !((length(vec2<f32>((abs(v_8.x) - 0.013f), (v_8.y - 0.009f))) < 0.006f)) {
                                if (face > 0.017f) {
                                    local_110 = (face < 0.024f);
                                } else {
                                    local_110 = false;
                                }
                                let _e241 = local_110;
                                if _e241 {
                                    local_111 = (v_8.y < -0.008f);
                                } else {
                                    local_111 = false;
                                }
                                let _e248 = local_111;
                                local_109 = _e248;
                            } else {
                                local_109 = true;
                            }
                            let _e250 = local_109;
                            if _e250 {
                                base = binding;
                            }
                        } else {
                            base = blue;
                            if (distance(v_8, vec2<f32>(0.034f, 0.013f)) < 0.014f) {
                                base = brass;
                            }
                            if (v_8.y < max((0.025f - (1.26f * abs((v_8.x + 0.018f)))), (0.002f - (1.15f * abs((v_8.x - 0.028f)))))) {
                                base = canvas;
                            }
                        }
                    }
                }
            }
        }
        let _e276 = base;
        return _e276;
    }
    if (k_1 == 33u) {
        let _e279 = lining;
        let _e280 = shell;
        if !((id_4 == 3u)) {
            local_112 = (id_4 == 4u);
        } else {
            local_112 = true;
        }
        let _e289 = local_112;
        col_1 = select(_e279, _e280, _e289);
        if (y_1 > 1.564f) {
            let _e294 = shell;
            col_1 = _e294;
        }
        if (abs((y_1 - 1.544f)) < 0.009f) {
            col_1 = binding;
        }
        if !((abs((y_1 - 1.576f)) < 0.0045f)) {
            local_113 = (abs((y_1 - 1.376f)) < 0.004f);
        } else {
            local_113 = true;
        }
        let _e314 = local_113;
        if _e314 {
            let _e315 = col_1;
            col_1 = mix(_e315, canvas, (0.58f * stitch));
        }
        if (q_1.x < -0.516f) {
            local_114 = (q_1.z > 0.067f);
        } else {
            local_114 = false;
        }
        let _e328 = local_114;
        if _e328 {
            local_115 = (q_1.z < 0.168f);
        } else {
            local_115 = false;
        }
        let _e335 = local_115;
        if _e335 {
            local_116 = (abs((y_1 - 1.43f)) < 0.018f);
        } else {
            local_116 = false;
        }
        let _e344 = local_116;
        if _e344 {
            col_1 = select(canvas, brass, (id_4 == 4u));
            if (abs((y_1 - 1.43f)) < 0.006f) {
                local_117 = (q_1.z < 0.143f);
            } else {
                local_117 = false;
            }
            let _e359 = local_117;
            if _e359 {
                let _e360 = trim;
                col_1 = _e360;
            }
        }
        let _e361 = col_1;
        return _e361;
    }
    if (k_1 == 34u) {
        let _e364 = trim;
        let _e365 = shell;
        return select(_e364, _e365, (abs(uv_1.x) < 0.57f));
    }
    if (k_1 == 35u) {
        if (abs(uv_1.x) < 0.27f) {
            local_118 = (fract((uv_1.y * 61f)) > 0.45f);
        } else {
            local_118 = false;
        }
        let _e386 = local_118;
        return select(binding, brass, _e386);
    }
    if (k_1 == 36u) {
        let _e390 = trim;
        return _e390;
    }
    if (k_1 == 37u) {
        return brass;
    }
    if (k_1 == 38u) {
        return select(brass, canvas, (uv_1.y > 0.78f));
    }
    let _e399 = lining;
    let _e400 = trim;
    return select(_e399, _e400, ((q_1.y + (0.15f * (q_1.x + 0.334f))) > 1.507f));
}

fn schoolClothes(tone_1: vec3<f32>, k_2: u32, id_5: u32, q_2: vec3<f32>, uv_2: vec2<f32>) -> vec3<f32> {
    var local_119: bool;
    var local_120: bool;
    var local_121: bool;
    var local_122: bool;
    var local_123: bool;
    var local_124: bool;

    let denim_1 = vec3<f32>(0.134f, 0.253f, 0.328f);
    let cream_1 = vec3<f32>(1f, 0.964f, 0.832f);
    let coral = vec3<f32>(0.912f, 0.247f, 0.166f);
    if (k_2 == 1u) {
        let shirt = select(coral, vec3<f32>(1f, 0.722f, 0.148f), (id_5 == 4u));
        let trim_2 = select(cream_1, denim_1, (id_5 == 0u));
        if (id_5 != 0u) {
            local_119 = (uv_2.x > select(0.818f, 0.926f, (id_5 == 4u)));
        } else {
            local_119 = false;
        }
        let _e41 = local_119;
        if _e41 {
            local_120 = (uv_2.x < 1.01f);
        } else {
            local_120 = false;
        }
        let band = local_120;
        if (uv_2.y < -0.15f) {
            local_121 = (uv_2.x == 0f);
        } else {
            local_121 = false;
        }
        let _e58 = local_121;
        if !(_e58) {
            local_122 = band;
        } else {
            local_122 = true;
        }
        let _e63 = local_122;
        if _e63 {
            return trim_2;
        }
        return select(shirt, cream_1, (id_5 == 0u));
    }
    if (k_2 == 2u) {
        return select(denim_1, vec3<f32>(0.737f, 0.628f, 0.418f), (id_5 == 3u));
    }
    if (k_2 == 3u) {
        local_123 = (q_2.y > 0.23f);
    } else {
        local_123 = false;
    }
    let _e84 = local_123;
    if _e84 {
        local_124 = (q_2.y < 0.256f);
    } else {
        local_124 = false;
    }
    let _e91 = local_124;
    if _e91 {
        return select(denim_1, coral, (id_5 == 0u));
    }
    if (k_2 == 4u) {
        return select(cream_1, coral, (id_5 == 4u));
    }
    if (k_2 == 15u) {
        return select(coral, denim_1, (id_5 == 4u));
    }
    return tone_1;
}

fn expression(color_1: vec3<f32>, q_3: vec3<f32>, k_3: u32, id_6: u32, sky: f32) -> vec3<f32> {
    var local_125: bool;
    var local_126: bool;
    var local_127: bool;
    var local_128: bool;
    var local_129: bool;
    var local_130: bool;
    var local_131: bool;
    var local_132: bool;
    var local_133: bool;
    var local_134: bool;
    var local_135: bool;
    var local_136: bool;
    var local_137: bool;
    var local_138: bool;
    var local_139: bool;
    var local_140: bool;
    var local_141: bool;
    var local_142: bool;
    var local_143: bool;
    var local_144: bool;
    var local_145: bool;
    var local_146: bool;
    var local_147: bool;
    var local_148: bool;
    var local_149: bool;
    var local_150: bool;
    var local_151: bool;

    let h_1 = ((q_3.y - 2.155f) * 1000f);
    let x = (abs(q_3.z) * 1000f);
    let focus = rig.joint[((id_6 * 15u) + 14u)][0][1];
    let run = rig.joint[((id_6 * 15u) + 14u)][0][0];
    let ink = vec3<f32>(0.157f, 0.084f, 0.068f);
    let warm = vec3<f32>(0.557f, 0.207f, 0.126f);
    if (k_3 == 20u) {
        return select(color_1, (color_1 * vec3<f32>(0.784f, 0.589f, 0.552f)), (h_1 < 96f));
    }
    if (k_3 == 14u) {
        return (color_1 * vec3<f32>(0.928f, 0.775f, 0.725f));
    }
    if (k_3 == 19u) {
        return (warm * 0.69f);
    }
    if !((q_3.x < 0.026f)) {
        local_125 = (h_1 > 234f);
    } else {
        local_125 = true;
    }
    let _e72 = local_125;
    if _e72 {
        return color_1;
    }
    let _e76 = camera.light.w;
    if (_e76 >= -2.5f) {
        let _e90 = rig.joint[((id_6 * 15u) + 14u)][3][3];
        local_126 = (_e90 < -0.5f);
    } else {
        local_126 = false;
    }
    let _e94 = local_126;
    if _e94 {
        if (x > 24f) {
            local_127 = (x < 96f);
        } else {
            local_127 = false;
        }
        let _e102 = local_127;
        if _e102 {
            local_128 = (abs(((h_1 - 174f) + ((x - 49f) * 0.36f))) < 4.5f);
        } else {
            local_128 = false;
        }
        let _e116 = local_128;
        if _e116 {
            return ink;
        }
        if (x > 25f) {
            local_129 = (x < 85f);
        } else {
            local_129 = false;
        }
        let _e124 = local_129;
        if _e124 {
            local_130 = (abs((abs((h_1 - 132f)) - ((x - 25f) * 0.3f))) < 4.5f);
        } else {
            local_130 = false;
        }
        let _e139 = local_130;
        if _e139 {
            return ink;
        }
        if (x < 45f) {
            local_131 = (abs(((h_1 - 73f) + ((0.008f * x) * x))) < (5f + (12f * (1f - (x / 45f)))));
        } else {
            local_131 = false;
        }
        let _e161 = local_131;
        if _e161 {
            return ink;
        }
        return color_1;
    }
    let _e165 = camera.light.w;
    if (_e165 >= -2.5f) {
        let _e179 = rig.joint[((id_6 * 15u) + 14u)][3][3];
        local_132 = (_e179 > 0.5f);
    } else {
        local_132 = false;
    }
    let _e183 = local_132;
    if _e183 {
        let shade_1 = (1f - smoothstep(111f, 195f, h_1));
        let skin = mix((color_1 * vec3<f32>(0.45f, 0.54f, 0.78f)), color_1, shade_1);
        if (x > 25f) {
            local_133 = (x < 96f);
        } else {
            local_133 = false;
        }
        let _e202 = local_133;
        if _e202 {
            local_134 = (abs(((h_1 - 179f) + ((x - 49f) * 0.43f))) < 5f);
        } else {
            local_134 = false;
        }
        let _e216 = local_134;
        if _e216 {
            return ink;
        }
        if (x > 26f) {
            local_135 = (x < 88f);
        } else {
            local_135 = false;
        }
        let _e224 = local_135;
        if _e224 {
            local_136 = (abs((abs((h_1 - 133f)) - ((x - 26f) * 0.32f))) < 5f);
        } else {
            local_136 = false;
        }
        let _e239 = local_136;
        if _e239 {
            return ink;
        }
        if (h_1 < 126f) {
            local_137 = (h_1 > 43f);
        } else {
            local_137 = false;
        }
        let _e247 = local_137;
        if _e247 {
            local_138 = (abs(((x - 68f) - ((126f - h_1) * 0.083f))) < 10f);
        } else {
            local_138 = false;
        }
        let _e261 = local_138;
        if _e261 {
            return select(vec3<f32>(0.43f, 0.82f, 0.99f), vec3<f32>(0.98f, 1f, 1f), (x < 69f));
        }
        if (x < 46f) {
            local_139 = (abs(((h_1 - 64f) + ((0.008f * x) * x))) < (6f + (10f * (1f - (x / 46f)))));
        } else {
            local_139 = false;
        }
        let _e294 = local_139;
        if _e294 {
            return ink;
        }
        return skin;
    }
    let c_2 = mix(color_1, (color_1 * vec3<f32>(0.87f, 0.718f, 0.66f)), smoothstep(191f, 206f, h_1));
    let u_1 = ((x - 55f) / 32f);
    let arch = (1f - (u_1 * u_1));
    let _e314 = camera.frame.x;
    let beat = fract(((_e314 * 0.279f) + (f32(id_6) * 0.37f)));
    let _e330 = rig.joint[((id_6 * 15u) + 14u)][2];
    let _e337 = camera.light.w;
    let feeling = select(_e330.xyz, vec3(0f), (_e337 < -2.5f));
    let joy = feeling.x;
    let shout = feeling.y;
    let _e356 = camera.light.w;
    let shut = select(max(feeling.z, (1f - smoothstep(0.003f, 0.022f, abs((beat - 0.661f))))), 0f, (_e356 == -2f));
    let brow_1 = (((((177f + (0.316f * (x - 29f))) - (max((x - 70f), 0f) * 0.723f)) + (3f * arch)) - (focus * 9f)) + (joy * (7f - (0.18f * (x - 29f)))));
    let thick = (smoothstep(12f, 39f, x) * (1f - smoothstep(61f, 98f, x)));
    if (abs((brow_1 - h_1)) < (5.25f * thick)) {
        let _e406 = blonde(id_6);
        return select(ink, vec3<f32>(0.374f, 0.252f, 0.184f), _e406);
    }
    let y_2 = (138f + (0.122f * (x - 55f)));
    let lower = (((y_2 - (13f * arch)) + ((joy * arch) * 8f)) + ((feeling.z * arch) * 17f));
    let upper = mix((y_2 + (23.8f * arch)), lower, shut);
    if (arch > 0f) {
        if (feeling.z > 0.84f) {
            local_140 = (abs((h_1 - lower)) < (4f + (1.3f * arch)));
        } else {
            local_140 = false;
        }
        let _e445 = local_140;
        if _e445 {
            return ink;
        }
        let _e452 = blonde(id_6);
        if (abs((h_1 - upper)) < ((2.5f + (1.3f * arch)) + select(0f, 1.4f, _e452))) {
            return ink;
        }
        if (h_1 > lower) {
            local_141 = (h_1 < upper);
        } else {
            local_141 = false;
        }
        let _e463 = local_141;
        if _e463 {
            let _e479 = camera.light.w;
            let v_9 = (vec2<f32>((x - 53f), ((h_1 - 145f) * 0.831f)) + select(vec2(0f), vec2<f32>(5.5f, -2f), (_e479 == -2f)));
            if (distance(v_9, vec2<f32>((5f * sign(q_3.z)), 4f)) < 3.69f) {
                return vec3<f32>(1f, 0.989f, 0.898f);
            }
            let _e497 = blonde(id_6);
            if _e497 {
                local_142 = (length(v_9) < 16f);
            } else {
                local_142 = false;
            }
            let _e504 = local_142;
            if _e504 {
                let pupil = length((v_9 - vec2<f32>(0f, 2f)));
                let blue_1 = mix(vec3<f32>(0.069f, 0.25f, 0.524f), vec3<f32>(0.281f, 0.821f, 1f), smoothstep(-1f, 12f, -(v_9.y)));
                if !((pupil < 7.1f)) {
                    local_143 = (length(v_9) > 14.6f);
                } else {
                    local_143 = true;
                }
                let _e537 = local_143;
                return select(blue_1, vec3<f32>(0.041f, 0.105f, 0.198f), _e537);
            }
            if (length(v_9) < 14f) {
                if !((id_6 == 0u)) {
                    local_144 = (id_6 == 3u);
                } else {
                    local_144 = true;
                }
                let _e558 = local_144;
                let amber = select(vec3<f32>(0.347f, 0.196f, 0.121f), vec3<f32>(0.147f, 0.295f, 0.261f), _e558);
                return select((ink * 0.68f), amber, (v_9.y < -4f));
            }
            return mix(vec3<f32>(0.794f, 0.696f, 0.566f), vec3<f32>(1f, 0.97f, 0.879f), sky);
        }
        if (abs((h_1 - lower)) < (1.1f * arch)) {
            return (warm * 0.561f);
        }
    }
    if (x > 74f) {
        local_145 = (x < 93f);
    } else {
        local_145 = false;
    }
    let _e589 = local_145;
    if _e589 {
        local_146 = (h_1 > 106f);
    } else {
        local_146 = false;
    }
    let _e595 = local_146;
    if _e595 {
        local_147 = (h_1 < 115f);
    } else {
        local_147 = false;
    }
    let _e601 = local_147;
    if _e601 {
        local_148 = (fract(((x - (0.53f * h_1)) * 0.161f)) < 0.238f);
    } else {
        local_148 = false;
    }
    let _e613 = local_148;
    if _e613 {
        return (c_2 * vec3<f32>(0.923f, 0.737f, 0.71f));
    }
    if (x > 10f) {
        local_149 = (x < 19f);
    } else {
        local_149 = false;
    }
    let _e626 = local_149;
    if _e626 {
        local_150 = (abs(((h_1 - 88f) - ((x - 10f) * 0.24f))) < 1.28f);
    } else {
        local_150 = false;
    }
    let _e640 = local_150;
    if _e640 {
        return (warm * 0.657f);
    }
    let corner = ((41f + (joy * 8f)) + (shout * 5f));
    if (x < corner) {
        let arms = rig.joint[((id_6 * 15u) + 14u)][1];
        let cheer = ((0.53f * max(arms.x, arms.y)) + (0.47f * min(arms.x, arms.y)));
        let smile = ((((0.411f + (0.34f * sin((f32(id_6) * 2.66f)))) - (0.56f * focus)) + (cheer * 0.434f)) + (joy * 0.634f));
        let _e688 = blonde(id_6);
        let lip = (((59f + ((select(0.235f, 0.35f, _e688) * max(0f, (x - 13f))) * smile)) + (q_3.z * 49f)) + (joy * 4f));
        let t_5 = (1f - ((x * x) / (corner * corner)));
        let open = (((((1.1f + (smile * 5.2f)) + (run * 13f)) + (focus * 12f)) + mix((cheer * 22f), (5f + (25f * shout)), joy)) * t_5);
        if (abs((h_1 - lip)) < ((2.17f * t_5) + 0.49f)) {
            return ink;
        }
        if (h_1 < lip) {
            local_151 = (h_1 > (lip - open));
        } else {
            local_151 = false;
        }
        let _e744 = local_151;
        if _e744 {
            let hollow = select((ink * 0.74f), (warm * 0.886f), (h_1 < (lip - (open * 0.59f))));
            return select(hollow, vec3<f32>(0.989f, 0.923f, 0.804f), (h_1 > (lip - ((7f + (joy * 4f)) * t_5))));
        }
        if (abs(((h_1 - lip) + open)) < (1.14f * t_5)) {
            return (warm * 0.79f);
        }
    }
    return c_2;
}

fn stroke(p_6: vec2<f32>, src: vec2<f32>, end: vec2<f32>, width: f32, curve: f32) -> f32 {
    var local_152: bool;

    let d_5 = (end - src);
    let t_6 = clamp((dot((p_6 - src), d_5) / dot(d_5, d_5)), 0f, 1f);
    let w = ((4f * t_6) * (1f - t_6));
    let v_10 = abs((dot((p_6 - src), normalize(vec2<f32>(-(d_5.y), d_5.x))) - ((curve * w) * sign(d_5.x))));
    let _e40 = camera.projection.y;
    let _e44 = camera.projection.z;
    let h_2 = (((width * w) * (1.34f - (0.8f * t_6))) * mix(1f, 0.686f, smoothstep(0.258f, 0.585f, (_e40 / _e44))));
    if !((t_6 <= 0f)) {
        local_152 = (t_6 >= 1f);
    } else {
        local_152 = true;
    }
    let _e61 = local_152;
    if _e61 {
        return 0f;
    }
    return (1f - smoothstep(0f, 0.0025f, max((v_10 - h_2), 0f)));
}

fn creases(q_4: vec3<f32>, k_4: u32, uv_3: vec2<f32>) -> f32 {
    var a_1: f32 = 0f;
    var local_153: bool;
    var local_154: bool;
    var local_155: bool;

    let front = vec2<f32>(q_4.z, q_4.y);
    let v_11 = vec2<f32>(abs(q_4.z), q_4.y);
    let side_4 = vec2<f32>(q_4.x, q_4.y);
    if (k_4 == 1u) {
        if (uv_3.x > 0.26f) {
            let _e20 = a_1;
            let _e29 = stroke(side_4, vec2<f32>(-0.121f, 1.803f), vec2<f32>(0.053f, 1.872f), 0.006f, -0.018f);
            a_1 = (_e20 + _e29);
            let _e31 = a_1;
            let _e40 = stroke(side_4, vec2<f32>(0.123f, 1.921f), vec2<f32>(0.015f, 1.902f), 0.004f, 0.012f);
            a_1 = (_e31 + _e40);
            if (uv_3.x > 0.92f) {
                local_153 = (uv_3.x < 0.94f);
            } else {
                local_153 = false;
            }
            let _e51 = local_153;
            if _e51 {
                let _e52 = a_1;
                a_1 = (_e52 + 0.32f);
            }
        } else {
            let _e55 = a_1;
            let _e64 = stroke(front, vec2<f32>(0.253f, 1.768f), vec2<f32>(0.167f, 1.624f), 0.007f, -0.016f);
            a_1 = (_e55 + _e64);
            let _e66 = a_1;
            let _e75 = stroke(front, vec2<f32>(-0.236f, 1.782f), vec2<f32>(-0.106f, 1.688f), 0.006f, -0.008f);
            a_1 = (_e66 + _e75);
            let _e77 = a_1;
            let _e86 = stroke(front, vec2<f32>(-0.265f, 1.529f), vec2<f32>(0.131f, 1.373f), 0.012f, -0.022f);
            a_1 = (_e77 + _e86);
            let _e88 = a_1;
            let _e97 = stroke(front, vec2<f32>(0.251f, 1.411f), vec2<f32>(0.041f, 1.435f), 0.009f, 0.008f);
            a_1 = (_e88 + _e97);
            let _e99 = a_1;
            let _e108 = stroke(v_11, vec2<f32>(0.224f, 1.302f), vec2<f32>(0.039f, 1.344f), 0.006f, 0.015f);
            a_1 = (_e99 + _e108);
            if (uv_3.x == 0f) {
                local_154 = (uv_3.y < -0.18f);
            } else {
                local_154 = false;
            }
            let _e119 = local_154;
            if _e119 {
                let _e120 = a_1;
                a_1 = (_e120 + 0.41f);
            }
            if (q_4.y < ((1.298f + (0.017f * sin((q_4.z * 9f)))) + (0.047f * q_4.x))) {
                let _e137 = a_1;
                a_1 = (_e137 + 0.59f);
            }
        }
    } else {
        if (k_4 == 2u) {
            let _e142 = a_1;
            let _e151 = stroke(v_11, vec2<f32>(0.024f, 1.15f), vec2<f32>(0.224f, 1.057f), 0.008f, -0.018f);
            a_1 = (_e142 + _e151);
            let _e153 = a_1;
            let _e162 = stroke(v_11, vec2<f32>(0.232f, 1.267f), vec2<f32>(0.11f, 1.218f), 0.006f, -0.011f);
            a_1 = (_e153 + _e162);
            let _e164 = a_1;
            let _e173 = stroke(v_11, vec2<f32>(0.28f, 0.951f), vec2<f32>(0.135f, 0.878f), 0.005f, 0.013f);
            a_1 = (_e164 + _e173);
            if (q_4.y > 0.845f) {
                local_155 = (q_4.y < 0.851f);
            } else {
                local_155 = false;
            }
            let _e184 = local_155;
            if _e184 {
                let _e185 = a_1;
                a_1 = (_e185 + 0.53f);
            }
        } else {
            if (k_4 == 32u) {
                if (q_4.x < -0.369f) {
                    let _e193 = a_1;
                    let _e202 = stroke(front, vec2<f32>(0.229f, 1.697f), vec2<f32>(0.072f, 1.765f), 0.009f, -0.013f);
                    a_1 = (_e193 + _e202);
                    let _e204 = a_1;
                    let _e213 = stroke(front, vec2<f32>(0.202f, 1.677f), vec2<f32>(0.119f, 1.723f), 0.004f, -0.004f);
                    a_1 = (_e204 + _e213);
                    let _e215 = a_1;
                    let _e224 = stroke(front, vec2<f32>(-0.186f, 1.674f), vec2<f32>(0.111f, 1.645f), 0.007f, -0.023f);
                    a_1 = (_e215 + _e224);
                    let _e226 = a_1;
                    let _e235 = stroke(front, vec2<f32>(-0.152f, 1.899f), vec2<f32>(-0.034f, 1.875f), 0.006f, -0.011f);
                    a_1 = (_e226 + _e235);
                    let _e237 = a_1;
                    let _e246 = stroke(front, vec2<f32>(0.183f, 1.884f), vec2<f32>(0.131f, 1.832f), 0.005f, -0.004f);
                    a_1 = (_e237 + _e246);
                } else {
                    let _e248 = a_1;
                    let _e257 = stroke(side_4, vec2<f32>(-0.223f, 1.594f), vec2<f32>(-0.307f, 1.681f), 0.009f, -0.008f);
                    a_1 = (_e248 + _e257);
                    let _e259 = a_1;
                    let _e268 = stroke(side_4, vec2<f32>(-0.391f, 1.586f), vec2<f32>(-0.261f, 1.614f), 0.006f, 0.008f);
                    a_1 = (_e259 + _e268);
                }
            } else {
                if (k_4 == 33u) {
                    let _e272 = a_1;
                    let _e281 = stroke(front, vec2<f32>(0.223f, 1.509f), vec2<f32>(0.067f, 1.481f), 0.007f, 0.004f);
                    a_1 = (_e272 + _e281);
                    let _e283 = a_1;
                    let _e292 = stroke(front, vec2<f32>(-0.183f, 1.408f), vec2<f32>(-0.03f, 1.443f), 0.009f, 0.013f);
                    a_1 = (_e283 + _e292);
                    let _e294 = a_1;
                    let _e303 = stroke(front, vec2<f32>(-0.193f, 1.422f), vec2<f32>(-0.098f, 1.458f), 0.004f, 0.002f);
                    a_1 = (_e294 + _e303);
                }
            }
        }
    }
    let _e305 = a_1;
    return min(1f, _e305);
}

fn walkLight(tone_2: vec3<f32>, p_7: vec3<f32>, q_5: vec3<f32>, n_3: vec3<f32>, view: vec3<f32>, k_5: u32, moon_2: f32) -> vec3<f32> {
    var local_156: bool;
    var local_157: bool;
    var local_158: bool;
    var local_159: bool;
    var col_2: vec3<f32>;
    var local_160: bool;
    var local_161: bool;
    var local_162: bool;

    if !((k_5 == 7u)) {
        local_156 = (k_5 == 18u);
    } else {
        local_156 = true;
    }
    let hair = local_156;
    if !((k_5 == 0u)) {
        local_157 = (k_5 == 14u);
    } else {
        local_157 = true;
    }
    let _e24 = local_157;
    if !(_e24) {
        local_158 = (k_5 == 17u);
    } else {
        local_158 = true;
    }
    let _e31 = local_158;
    if !(_e31) {
        local_159 = (k_5 == 20u);
    } else {
        local_159 = true;
    }
    let skin_1 = local_159;
    let theta = ((p_7.x + (0.87f * p_7.y)) * 0.20943952f);
    let mask = (vec2<f32>(sin(theta), cos(theta)) * (((4.774648f + p_7.z) + 18.38f) - (0.45f * p_7.y)));
    let _e64 = camera.frame.x;
    let _e72 = leafMass(((mask * 1.15f) + vec2((sin((_e64 * 0.92f)) * 0.06f))));
    let window = smoothstep(0.32f, 0.71f, _e72);
    let facing = max(0f, dot(n_3, view));
    let brush = ((0.024f * sin(((q_5.z * 57f) + (q_5.y * 83f)))) + (0.029f * sin(((q_5.x * 93f) - (q_5.y * 44f)))));
    let flick = (brush * select(1f, 0.23f, skin_1));
    let light = (dot(n_3, vec3<f32>(-0.59455544f, 0.7317605f, 0.33321238f)) + flick);
    let sky_1 = dot(n_3, vec3<f32>(0.30006838f, 0.85624605f, 0.42047796f));
    let skyPlane = smoothstep(0.239f, 0.334f, (sky_1 + flick));
    let shade_2 = ((tone_2 * vec3<f32>(0.594f, 0.574f, 0.684f)) + vec3<f32>(0.025f, 0.028f, 0.065f));
    let reflected = ((tone_2 * vec3<f32>(0.849f, 0.84f, 0.866f)) + vec3<f32>(0.039f, 0.033f, 0.04f));
    col_2 = mix(shade_2, reflected, skyPlane);
    let warm_1 = ((tone_2 * vec3<f32>(1.014f, 0.963f, 0.853f)) + vec3<f32>(0.126f, 0.076f, 0.025f));
    let fill = smoothstep(0.255f, 0.309f, (light + (0.12f * window)));
    let _e157 = col_2;
    col_2 = mix(_e157, warm_1, (fill * (0.61f + (0.39f * window))));
    if skin_1 {
        col_2 = mix(((tone_2 * vec3<f32>(0.794f, 0.62f, 0.573f)) + vec3<f32>(0.031f, 0.013f, 0.038f)), ((tone_2 * vec3<f32>(1.037f, 0.952f, 0.812f)) + vec3<f32>(0.036f, 0.014f, 0.04f)), smoothstep(0.08f, 0.158f, light));
    }
    if hair {
        let crest = smoothstep(2.375f, 2.495f, ((q_5.y - (0.14f * q_5.x)) + (0.073f * q_5.z)));
        let lock = (((skyPlane * 0.163f) + (0.49f * crest)) + (0.36f * fill));
        col_2 = mix(((tone_2 * vec3<f32>(0.56f, 0.53f, 0.72f)) + vec3<f32>(0.026f, 0.013f, 0.036f)), ((tone_2 * vec3<f32>(1.21f, 0.99f, 0.777f)) + vec3<f32>(0.12f, 0.06f, 0.016f)), lock);
    }
    let _e229 = col_2;
    col_2 = (_e229 * mix(vec3(1f), vec3<f32>(0.643f, 0.822f, 1.12f), moon_2));
    let amber_1 = mix(vec3<f32>(1f, 0.786f, 0.408f), vec3<f32>(0.415f, 0.881f, 1f), moon_2);
    let beam = mix(vec3<f32>(1f, 0.964f, 0.746f), vec3<f32>(0.801f, 0.986f, 1f), moon_2);
    let angle = (((1f - facing) + (0.204f * light)) + flick);
    let rim_1 = (smoothstep(0.562f, 0.628f, angle) * smoothstep(0.157f, 0.238f, light));
    let hot = (smoothstep(0.79f, 0.862f, angle) * smoothstep(0.382f, 0.45f, light));
    let bounced = (smoothstep(0.713f, 0.781f, sky_1) * smoothstep(0.598f, 0.672f, (1f - facing)));
    let strength = (select(0.85f, 0.63f, hair) * (0.71f + (0.29f * window)));
    let _e293 = col_2;
    col_2 = mix(_e293, amber_1, (max(rim_1, (bounced * 0.66f)) * strength));
    let _e299 = col_2;
    col_2 = mix(_e299, beam, (hot * (0.74f + (0.26f * window))));
    if (k_5 == 32u) {
        let hem_1 = (q_5.y - (0.059f * q_5.z));
        let near = (1f - smoothstep(0.151f, 0.227f, abs(q_5.z)));
        if (q_5.x < -0.387f) {
            local_160 = (hem_1 < 1.647f);
        } else {
            local_160 = false;
        }
        let _e328 = local_160;
        if _e328 {
            let _e329 = col_2;
            col_2 = (_e329 * (1f - (0.29f * near)));
        }
        let _e344 = stroke(q_5.zy, vec2<f32>(0.213f, 1.707f), vec2<f32>(0.083f, 1.772f), 0.009f, -0.013f);
        let _e345 = col_2;
        col_2 = mix(_e345, amber_1, (_e344 * 0.36f));
    }
    if (k_5 == 33u) {
        local_161 = (abs(((q_5.y - (0.067f * q_5.z)) - 1.518f)) < 0.012f);
    } else {
        local_161 = false;
    }
    let _e364 = local_161;
    if _e364 {
        let _e365 = col_2;
        col_2 = (_e365 * 0.732f);
    }
    if !((k_5 == 37u)) {
        local_162 = (k_5 == 38u);
    } else {
        local_162 = true;
    }
    let _e376 = local_162;
    if _e376 {
        let _e377 = col_2;
        col_2 = mix(_e377, beam, (skyPlane * 0.64f));
    }
    let _e381 = col_2;
    return _e381;
}

@vertex 
fn player(v: PackedVertex) -> Lit {
    let _e1 = expandVertex(v);
    let _e2 = pose(_e1);
    return _e2;
}

@vertex 
fn edge(v_1: PackedVertex) -> Lit {
    var out: Lit;
    var local: bool;
    var local_1: bool;
    var size: f32;
    var local_2: bool;
    var local_3: bool;
    var local_4: bool;
    var local_5: bool;
    var local_6: bool;
    var local_7: bool;
    var local_8: bool;
    var local_9: bool;
    var local_10: bool;
    var local_11: bool;

    let _e1 = expandVertex(v_1);
    let _e2 = pose(_e1);
    out = _e2;
    let k_6 = out.item.y;
    let n_4 = out.normal;
    let q_10 = out.local;
    let moon_3 = camera.frame.w;
    let _e18 = camera.projection.y;
    let _e22 = camera.projection.z;
    let distant = (1f - smoothstep(0.258f, 0.585f, (_e18 / _e22)));
    let _e29 = rake(n_4, moon_3);
    let shade_3 = (1f - smoothstep(-0.29f, 0.61f, _e29));
    let phase = dot(q_10, vec3<f32>(7f, 13f, -11f));
    let pressure = ((1f + (0.121f * sin(phase))) + (0.074f * sin((phase * 2.85f))));
    if !((q_10.y < 0.191f)) {
        if (q_10.y < 1.16f) {
            local_1 = (abs(q_10.z) > 0.255f);
        } else {
            local_1 = false;
        }
        let _e67 = local_1;
        local = _e67;
    } else {
        local = true;
    }
    let thin = local;
    size = select(1f, 0.44f, thin);
    if (k_6 == 0u) {
        let _e80 = out.uv.y;
        local_2 = (_e80 < -1f);
    } else {
        local_2 = false;
    }
    let _e84 = local_2;
    if _e84 {
        size = 0.1f;
    }
    if (k_6 == 1u) {
        let _e90 = out.uv.x;
        if (_e90 > 0f) {
            let _e93 = size;
            let _e96 = out.uv.x;
            size = (_e93 * smoothstep(0.1f, 0.58f, _e96));
        } else {
            let rim_2 = (smoothstep(1.71f, 1.79f, q_10.y) * (1f - smoothstep(2.05f, 2.096f, q_10.y)));
            let _e112 = size;
            size = (_e112 * (1f - (rim_2 * smoothstep(0.103f, 0.162f, abs(q_10.z)))));
        }
    }
    if !((k_6 == 7u)) {
        local_3 = (k_6 == 18u);
    } else {
        local_3 = true;
    }
    let _e130 = local_3;
    if _e130 {
        let _e133 = out.uv.x;
        size = ((0.42f * (1f - (0.46f * _e133))) + (distant * 0.085f));
    }
    if !((k_6 == 20u)) {
        local_4 = (k_6 == 13u);
    } else {
        local_4 = true;
    }
    let _e151 = local_4;
    if !(_e151) {
        local_5 = (k_6 == 5u);
    } else {
        local_5 = true;
    }
    let _e158 = local_5;
    if _e158 {
        size = 0.046f;
    }
    if (k_6 >= 35u) {
        local_6 = (k_6 <= 38u);
    } else {
        local_6 = false;
    }
    let _e167 = local_6;
    if _e167 {
        size = 0.19f;
    }
    if (k_6 >= 40u) {
        if !((k_6 == 45u)) {
            local_7 = (k_6 == 43u);
        } else {
            local_7 = true;
        }
        let _e179 = local_7;
        size = select(0.36f, 0.039f, _e179);
    }
    if !((k_6 == 34u)) {
        local_8 = (k_6 == 39u);
    } else {
        local_8 = true;
    }
    let _e191 = local_8;
    if _e191 {
        size = 0.61f;
    }
    let _e196 = camera.light.w;
    let thick_1 = (((select(1f, 1.66f, (_e196 == -2f)) * (0.0049f + (0.0101f * distant))) * (0.67f + (0.59f * shade_3))) * pressure);
    if (k_6 < 32u) {
        let _e219 = out.item.x;
        let _e224 = camera.light.w;
        local_9 = (f32(_e219) == _e224);
    } else {
        local_9 = false;
    }
    let selected = local_9;
    if !((k_6 == 7u)) {
        local_10 = (k_6 == 18u);
    } else {
        local_10 = true;
    }
    let _e236 = local_10;
    if !(_e236) {
        local_11 = (k_6 == 0u);
    } else {
        local_11 = true;
    }
    let _e243 = local_11;
    let accent = select(1f, 0.32f, _e243);
    let _e247 = size;
    let _e252 = camera.ball.w;
    let offset = ((thick_1 * _e247) + select(0f, ((0.016f + (0.009f * _e252)) * accent), selected));
    let _e263 = out.world;
    let _e265 = out.normal;
    let _e268 = project((_e263 + (_e265 * offset)));
    out.position = _e268;
    let _e271 = out.position.z;
    let _e274 = out.position.w;
    let _e279 = out.position.w;
    out.position.z = (_e271 + ((0.000043f * _e274) + select(0f, (0.47f / _e279), selected)));
    let _e286 = out;
    return _e286;
}

@fragment 
fn line(i: Lit) -> @location(0) vec4<f32> {
    var local_12: bool;
    var local_13: bool;
    var local_14: bool;
    var local_15: bool;
    var local_16: bool;
    var local_17: bool;

    let n_5 = normalize(i.normal);
    let moon_4 = camera.frame.w;
    let _e7 = rake(n_5, moon_4);
    let lit = smoothstep(0.67f, 0.791f, _e7);
    let _e14 = canopy(i.world);
    let sunlit = (lit * (1f - ((1f - moon_4) * _e14)));
    let beam_1 = mix(vec3<f32>(1f, 0.804f, 0.492f), vec3<f32>(0.255f, 0.789f, 1f), moon_4);
    let _e43 = camera.frame.x;
    let hot_1 = mix(vec3<f32>(1f, 0.642f, 0.066f), vec3<f32>(1f, 1f, 0.641f), (0.55f + (0.45f * sin(((10.2f * i.world.y) - (_e43 * 8f))))));
    if (i.item.y == 1u) {
        local_12 = (i.uv.x == 0f);
    } else {
        local_12 = false;
    }
    let _e64 = local_12;
    if _e64 {
        local_13 = (i.local.y < 1.51f);
    } else {
        local_13 = false;
    }
    let hem_2 = local_13;
    let _e76 = camera.light.w;
    if (_e76 == -2f) {
        let lit_1 = smoothstep(-0.51f, 0.41f, dot(n_5, vec3<f32>(0.88f, 0.47f, -0.04f)));
        return vec4<f32>(mix(INK, vec3<f32>(1f, 0.61f, 0.192f), lit_1), 1f);
    }
    let _e102 = airColour(mix(INK, beam_1, (sunlit * select(1f, 0.08f, hem_2))), i.world);
    if (i.item.y < 32u) {
        let _e115 = camera.light.w;
        local_14 = (f32(i.item.x) == _e115);
    } else {
        local_14 = false;
    }
    let _e118 = local_14;
    if _e118 {
        local_15 = (i.item.y != 18u);
    } else {
        local_15 = false;
    }
    let _e126 = local_15;
    if _e126 {
        local_16 = (i.item.y != 7u);
    } else {
        local_16 = false;
    }
    let _e134 = local_16;
    if _e134 {
        local_17 = (i.item.y != 0u);
    } else {
        local_17 = false;
    }
    let _e142 = local_17;
    return vec4<f32>(select(_e102, hot_1, _e142), 1f);
}

@vertex 
fn shadowDepth(v_2: PackedVertex) -> @builtin(position) vec4<f32> {
    let _e1 = expandVertex(v_2);
    let _e2 = pose(_e1);
    let pos = _e2.world;
    let _e8 = camera.light.z;
    let fill_1 = (v_2.id >= u32(_e8));
    let _e20 = camera.frame.w;
    let ray = select(mix(vec2<f32>(-1.56f, -0.88f), vec2<f32>(0.637f, -0.38f), _e20), vec2<f32>(-0.7f, -0.33f), fill_1);
    let _e30 = atlas((pos.xz - (ray * pos.y)), fill_1);
    return vec4<f32>(((_e30.x * 2f) - 1f), (1f - (_e30.y * 2f)), (0.975f - (0.22f * pos.y)), 1f);
}

@fragment 
fn paint(i_1: Lit) -> @location(0) vec4<f32> {
    var local_18: bool;
    var local_19: bool;
    var local_20: bool;
    var local_21: bool;
    var local_22: bool;
    var local_23: bool;
    var tone: vec3<f32>;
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
    var shadow: vec3<f32>;
    var color: vec3<f32>;
    var local_34: bool;
    var local_35: bool;
    var local_36: bool;
    var local_37: bool;
    var local_38: bool;
    var local_39: bool;
    var local_40: bool;
    var local_41: bool;
    var local_42: bool;

    let n_6 = normalize(i_1.normal);
    let p_11 = i_1.world;
    let moon_5 = camera.frame.w;
    let id_8 = i_1.item.x;
    let k_7 = i_1.item.y;
    let q_11 = i_1.local;
    let eye_1 = camera.eye;
    let lens_1 = camera.projection;
    let _e23 = camera.angle.y;
    let _e28 = camera.angle.x;
    let position = (eye_1.xy + ((vec2<f32>(-(_e23), _e28) * eye_1.w) * lens_1.z));
    let view_1 = normalize((vec3<f32>(position.x, (lens_1.z * eye_1.z), position.y) - p_11));
    if !((k_7 == 1u)) {
        local_18 = (k_7 == 2u);
    } else {
        local_18 = true;
    }
    let fabric = local_18;
    if !((k_7 == 7u)) {
        local_19 = (k_7 == 18u);
    } else {
        local_19 = true;
    }
    let hair_1 = local_19;
    if !((k_7 == 17u)) {
        local_20 = (k_7 == 20u);
    } else {
        local_20 = true;
    }
    let _e69 = local_20;
    if !(_e69) {
        local_21 = (k_7 == 19u);
    } else {
        local_21 = true;
    }
    let _e76 = local_21;
    if !(_e76) {
        local_22 = (k_7 == 14u);
    } else {
        local_22 = true;
    }
    let face_1 = local_22;
    if !((k_7 == 0u)) {
        local_23 = face_1;
    } else {
        local_23 = true;
    }
    let skin_2 = local_23;
    let _e91 = canopy(p_11);
    let tree = (_e91 * (1f - moon_5));
    let _e95 = rake(n_6, moon_5);
    let _e96 = sunExposure(p_11, n_6);
    let fill_2 = (smoothstep(0.43f, 0.62f, dot(n_6, vec3<f32>(-0.5535889f, 0.7908413f, -0.26097766f))) * moon_5);
    let visible = max(_e96, fill_2);
    let _e107 = pigment(k_7, id_8);
    tone = _e107;
    let _e112 = camera.light.w;
    let title = (_e112 == -2f);
    if title {
        if (k_7 == 1u) {
            tone = vec3<f32>(1f, 0.943f, 0.83f);
        }
        if (k_7 == 2u) {
            tone = vec3<f32>(0.097f, 0.426f, 0.471f);
        }
        if (k_7 == 31u) {
            tone = vec3<f32>(0.06f, 0.74f, 0.72f);
        }
        if !((k_7 == 4u)) {
            local_24 = (k_7 == 15u);
        } else {
            local_24 = true;
        }
        let _e141 = local_24;
        if !(_e141) {
            local_25 = (k_7 == 16u);
        } else {
            local_25 = true;
        }
        let _e148 = local_25;
        if _e148 {
            tone = vec3<f32>(0.959f, 0.269f, 0.156f);
        }
    }
    if (k_7 >= 40u) {
        let enamel = array<vec3<f32>, 8>(vec3<f32>(1f, 0.358f, 0.081f), vec3<f32>(0.99f, 0.925f, 0.732f), vec3<f32>(0.094f, 0.089f, 0.121f), vec3<f32>(0.724f, 0.833f, 0.867f), vec3<f32>(0.331f, 0.146f, 0.095f), vec3<f32>(0.221f, 0.236f, 0.267f), vec3<f32>(1f, 0.704f, 0.132f), vec3<f32>(0.977f, 0.086f, 0.052f));
        tone = enamel[(k_7 - 40u)];
    } else {
        if (k_7 >= 32u) {
            let _e194 = satchel(k_7, id_8, q_11, i_1.uv);
            tone = _e194;
        } else {
            let _e198 = camera.light.w;
            if (_e198 < -2.5f) {
                let _e201 = tone;
                let _e203 = schoolClothes(_e201, k_7, id_8, q_11, i_1.uv);
                tone = _e203;
            }
        }
    }
    if (k_7 == 1u) {
        let _e211 = camera.light.w;
        local_26 = (_e211 >= -2.5f);
    } else {
        local_26 = false;
    }
    let _e215 = local_26;
    if _e215 {
        if !((id_8 == 4u)) {
            local_27 = (id_8 == 6u);
        } else {
            local_27 = true;
        }
        let rolled = local_27;
        if !((id_8 == 1u)) {
            local_28 = (id_8 == 3u);
        } else {
            local_28 = true;
        }
        let piping = local_28;
        if rolled {
            local_29 = (i_1.uv.x > 0.819f);
        } else {
            local_29 = false;
        }
        let _e241 = local_29;
        if _e241 {
            let _e242 = tone;
            tone = mix(_e242, vec3<f32>(1f, 0.872f, 0.608f), 0.36f);
        }
        if piping {
            local_30 = (i_1.uv.x > 0.919f);
        } else {
            local_30 = false;
        }
        let _e256 = local_30;
        if _e256 {
            let _e257 = tone;
            tone = mix(_e257, vec3<f32>(1f, 0.968f, 0.832f), 0.81f);
        }
        if !((id_8 == 7u)) {
            local_31 = (id_8 == 0u);
        } else {
            local_31 = true;
        }
        let _e272 = local_31;
        if _e272 {
            local_32 = (i_1.uv.y < -0.15f);
        } else {
            local_32 = false;
        }
        let _e280 = local_32;
        if _e280 {
            local_33 = (i_1.uv.x == 0f);
        } else {
            local_33 = false;
        }
        let _e288 = local_33;
        if _e288 {
            let _e289 = tone;
            tone = (_e289 * 0.57f);
        }
    }
    let _e292 = tone;
    let sun = (_e292 * mix(vec3<f32>(1.035f, 1f, 0.946f), vec3<f32>(0.851f, 0.955f, 1.063f), moon_5));
    let _e303 = tone;
    shadow = ((_e303 * vec3<f32>(0.694f, 0.674f, 0.691f)) + vec3<f32>(0.026f, 0.025f, 0.046f));
    if skin_2 {
        let _e315 = tone;
        shadow = (_e315 * vec3<f32>(0.847f, 0.725f, 0.651f));
    }
    if hair_1 {
        let _e321 = tone;
        shadow = ((_e321 * vec3<f32>(0.591f, 0.625f, 0.735f)) + vec3<f32>(0.019f, 0.014f, 0.021f));
    }
    let _e332 = shadow;
    shadow = (_e332 * mix(vec3(1f), vec3<f32>(0.724f, 0.802f, 1.16f), moon_5));
    let terminator = ((_e95 + (0.081f * n_6.y)) + select(0.091f, 0.294f, face_1));
    let open_1 = (smoothstep(-0.071f, 0.013f, terminator) * smoothstep(0.23f, 0.467f, visible));
    let _e356 = shadow;
    color = mix(_e356, sun, open_1);
    if (k_7 == 2u) {
        local_34 = (q_11.y < 0.846f);
    } else {
        local_34 = false;
    }
    let _e367 = local_34;
    if _e367 {
        let _e368 = color;
        color = (_e368 * vec3<f32>(0.49f, 0.443f, 0.393f));
    }
    if (k_7 == 0u) {
        local_35 = (q_11.y < 1.1f);
    } else {
        local_35 = false;
    }
    let _e382 = local_35;
    if _e382 {
        local_36 = (abs(q_11.z) < 0.259f);
    } else {
        local_36 = false;
    }
    let _e390 = local_36;
    if _e390 {
        let lengths_1 = array<f32, 8>(0.066f, 0.011f, 0.107f, -0.02f, 0.131f, 0.017f, 0.108f, 0.056f);
        let _e400 = color;
        color = (_e400 * (1f - (0.284f * smoothstep((0.74f + lengths_1[id_8]), (0.89f + lengths_1[id_8]), q_11.y))));
    }
    if hair_1 {
        let crown_1 = ((q_11.y + (q_11.x * 0.2f)) + (q_11.z * 0.11f));
        let _e423 = shadow;
        color = mix(_e423, sun, smoothstep(2.417f, 2.439f, crown_1));
        let _e428 = blonde(id_8);
        if _e428 {
            let _e429 = tone;
            let low_1 = ((_e429 * vec3<f32>(0.766f, 0.712f, 0.682f)) * mix(vec3(1f), vec3<f32>(0.71f, 0.77f, 1.06f), moon_5));
            let band_1 = smoothstep(2.351f, 2.374f, (crown_1 + (0.012f * sin((q_11.z * 72f)))));
            let ribbon = smoothstep(0.007f, 0.11f, ((_e95 + (0.34f * n_6.y)) + (0.13f * sin(((q_11.z * 36f) + (q_11.y * 11f))))));
            color = mix(low_1, sun, (max((0.81f * band_1), (0.87f * ribbon)) * (0.31f + (0.69f * visible))));
            if (q_11.x < -0.222f) {
                let sheen = sin((((25f * q_11.y) + (4f * q_11.x)) + (sin((q_11.z * 27f)) * 0.44f)));
                let brush_1 = (smoothstep(0.6f, 0.95f, sheen) * smoothstep(-0.22f, 0.57f, (n_6.y + (0.37f * n_6.x))));
                let under = (1f - smoothstep(-0.97f, -0.56f, sin(((57f * q_11.z) + (2.4f * sin(((q_11.y * 9f) + (q_11.z * 13f))))))));
                let _e532 = color;
                color = mix(_e532, sun, ((0.34f * (1f - smoothstep(1.85f, 2.1f, q_11.y))) + (0.26f * brush_1)));
                let _e545 = color;
                color = (_e545 * (1f - (0.1f * under)));
            }
            let gleam = (1f - smoothstep(0.013f, 0.026f, abs(((crown_1 - 2.43f) + (0.016f * sin(((35f * q_11.z) + (13f * q_11.x))))))));
            let _e570 = color;
            color = mix(_e570, vec3<f32>(0.988f, 0.839f, 0.656f), ((gleam * 0.53f) * visible));
        }
    }
    let _e579 = shadow;
    let _e587 = shadow;
    let shade_4 = mix(((_e579 * 0.816f) + vec3<f32>(0.021f, 0.023f, 0.043f)), ((_e587 * 0.991f) + vec3<f32>(0.029f, 0.031f, 0.042f)), smoothstep(-0.35f, -0.21f, _e95));
    let _e599 = color;
    color = mix(_e599, shade_4, tree);
    let _e604 = camera.light.w;
    if (_e604 < -2.5f) {
        let _e607 = tone;
        let _e608 = walkLight(_e607, p_11, q_11, n_6, view_1, k_7, moon_5);
        color = _e608;
    }
    if title {
        let spark = dot(n_6, vec3<f32>(0.813f, 0.565f, -0.349f));
        let cut = smoothstep(0.29f, 0.355f, spark);
        let blue_2 = vec3<f32>(0.424f, 0.43f, 0.555f);
        let shade_5 = mix(blue_2, vec3<f32>(0.689f, 0.638f, 0.68f), smoothstep(-0.36f, -0.295f, spark));
        let fill_3 = select(shade_5, mix(vec3<f32>(0.802f, 0.614f, 0.651f), vec3<f32>(0.959f, 0.856f, 0.818f), smoothstep(-0.43f, 0.06f, spark)), skin_2);
        let _e642 = tone;
        let _e644 = tone;
        color = mix((_e642 * fill_3), (_e644 * vec3<f32>(1.08f, 0.886f, 0.716f)), cut);
        if hair_1 {
            let crown_2 = ((q_11.y + (0.22f * q_11.x)) + (0.07f * q_11.z));
            let braid = sin(((51f * q_11.z) + (3.4f * sin(((q_11.y * 7.2f) + (q_11.x * 19f))))));
            let streak = smoothstep(-0.14f, 0.58f, ((n_6.y + (0.26f * n_6.x)) + (0.23f * braid)));
            let sheen_1 = (1f - smoothstep(0.002f, 0.033f, abs(((crown_2 - 2.43f) + (0.021f * sin(((q_11.z * 31f) + (q_11.x * 11f))))))));
            let _e705 = tone;
            let _e711 = tone;
            color = mix((_e705 * vec3<f32>(0.744f, 0.657f, 0.642f)), (_e711 * vec3<f32>(1.17f, 1.108f, 1.067f)), max((0.71f * streak), cut));
            let _e721 = color;
            color = mix(_e721, vec3<f32>(1f, 0.883f, 0.59f), max((0.61f * sheen_1), (0.48f * streak)));
        }
        if (k_7 == 1u) {
            let _e734 = color;
            color = mix(_e734, vec3<f32>(0.874f, 0.799f, 0.741f), 0.19f);
        }
        if (k_7 == 10u) {
            local_37 = (q_11.y < 0.009f);
        } else {
            local_37 = false;
        }
        let _e749 = local_37;
        if _e749 {
            let tire = fract(((31f * q_11.x) + (14f * abs((abs(q_11.z) - 0.147f)))));
            let _e762 = color;
            color = (_e762 * (0.48f + (0.11f * smoothstep(0.15f, 0.24f, tire))));
        }
    }
    if (k_7 == 0u) {
        let _e773 = color;
        color = (_e773 * (vec3(1f) - (vec3<f32>(0.22f, 0.296f, 0.285f) * i_1.fold.x)));
        if (q_11.y > 1.999f) {
            let _e788 = color;
            color = (_e788 * vec3<f32>(0.829f, 0.731f, 0.716f));
        }
    }
    if !(fabric) {
        local_38 = (k_7 == 32u);
    } else {
        local_38 = true;
    }
    let _e800 = local_38;
    if !(_e800) {
        local_39 = (k_7 == 33u);
    } else {
        local_39 = true;
    }
    let _e807 = local_39;
    if _e807 {
        let ridge_2 = i_1.fold.x;
        let crease = (q_11 + vec3<f32>(0f, ((0.035f * ridge_2) + ((0.026f * i_1.fold.y) * clamp((5f * q_11.z), -1f, 1f))), (0.028f * i_1.fold.y)));
        let _e831 = color;
        color = (_e831 * ((1f - (0.15f * smoothstep(0.17f, 0.27f, -(ridge_2)))) + (0.115f * smoothstep(0.24f, 0.32f, ridge_2))));
        let _e847 = color;
        let _e848 = color;
        let _e855 = creases(crease, k_7, i_1.uv);
        color = mix(_e847, (_e848 * vec3<f32>(0.433f, 0.411f, 0.439f)), (_e855 * 0.85f));
        if (k_7 == 1u) {
            local_40 = (i_1.uv.x > 1f);
        } else {
            local_40 = false;
        }
        let _e868 = local_40;
        if _e868 {
            let _e869 = color;
            color = (_e869 * (1f - (0.42f * smoothstep(1f, 1.049f, i_1.uv.x))));
        }
        if (k_7 == 1u) {
            local_41 = (i_1.uv.x == 0f);
        } else {
            local_41 = false;
        }
        let _e889 = local_41;
        if _e889 {
            local_42 = (q_11.y > 1.34f);
        } else {
            local_42 = false;
        }
        let _e896 = local_42;
        if _e896 {
            let _e905 = rig.joint[((id_8 * 15u) + 14u)][1];
            let reach = _e905.xy;
            let pull = select(reach.x, reach.y, (q_11.z > 0f));
            let grain = vec2<f32>(abs(q_11.z), q_11.y);
            let _e925 = stroke(grain, vec2<f32>(0.219f, 1.846f), vec2<f32>(0.056f, 1.682f), 0.006f, -0.022f);
            let _e934 = stroke(grain, vec2<f32>(0.258f, 1.645f), vec2<f32>(0.129f, 1.514f), 0.012f, -0.012f);
            let stretch = (_e925 + _e934);
            let _e936 = color;
            color = (_e936 * (1f - ((0.414f * pull) * stretch)));
        }
    }
    if face_1 {
        let _e943 = color;
        let _e949 = expression(_e943, q_11, k_7, id_8, select(((1f - tree) * open_1), 0.81f, title));
        color = _e949;
    }
    let facing_1 = max(0f, dot(view_1, n_6));
    let edge_3 = (1f - facing_1);
    if title {
        let spark_1 = dot(n_6, vec3<f32>(0.82f, 0.562f, -0.23f));
        let line_1 = smoothstep(0.62f, 0.787f, edge_3);
        let yellow = vec3<f32>(1f, 0.748f, 0.314f);
        let rim_3 = mix(vec3<f32>(1f, 0.389f, 0.098f), yellow, smoothstep(0.12f, 0.69f, spark_1));
        let facingLight = smoothstep(-0.36f, 0.07f, spark_1);
        let roll_1 = (smoothstep(0.59f, 0.69f, spark_1) * smoothstep(0.22f, 0.44f, edge_3));
        let glint = (smoothstep(0.66f, 0.84f, spark_1) * smoothstep(0.59f, 0.65f, edge_3));
        let amount = max((0.88f * roll_1), (line_1 * (0.415f + (0.585f * facingLight))));
        let _e1000 = color;
        color = mix(_e1000, mix(rim_3, vec3<f32>(1f, 0.978f, 0.838f), glint), (amount * select(1f, 0.19f, face_1)));
        let _e1011 = color;
        return vec4<f32>(_e1011, 1f);
    }
    let rim_4 = (smoothstep(0.713f, 0.818f, edge_3) * smoothstep(0.343f, 0.518f, _e95));
    let flash = (smoothstep(0.404f, 0.477f, edge_3) * smoothstep(0.779f, 0.849f, _e95));
    let bounce = (smoothstep(0.783f, 0.878f, edge_3) * smoothstep(0.447f, 0.778f, _e95));
    let skim = (((max(rim_4, flash) * smoothstep(0.493f, 0.775f, visible)) * (1f - tree)) + ((0.258f * bounce) * tree));
    let honey = mix(vec3<f32>(1f, 0.855f, 0.561f), vec3<f32>(0.491f, 0.878f, 1f), moon_5);
    let _e1056 = color;
    color = mix(_e1056, honey, (skim * select(0.827f, 0.496f, face_1)));
    let ground = (1f - smoothstep(0.003f, 0.093f, p_11.y));
    let _e1068 = color;
    color = (_e1068 * (1f - (ground * 0.209f)));
    let _e1074 = color;
    let _e1075 = airColour(_e1074, p_11);
    return vec4<f32>(_e1075, 1f);
}
