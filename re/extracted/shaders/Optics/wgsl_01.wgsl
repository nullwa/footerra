struct View {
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
}

@group(0) @binding(0) 
var<uniform> view: View;
@group(0) @binding(1) 
var layer: texture_2d<f32>;
@group(0) @binding(2) 
var linearTap: sampler;
@group(0) @binding(3) 
var glowLayer: texture_2d<f32>;
@group(1) @binding(0) 
var sceneDepth: texture_depth_2d;
@group(1) @binding(1) 
var sharp: texture_2d<f32>;

fn readTap(uv: vec2<f32>) -> vec4<f32> {
    let _e4 = textureSampleLevel(layer, linearTap, uv, 0f);
    return _e4;
}

fn disc(uv_1: vec2<f32>, d: vec2<f32>) -> vec4<f32> {
    let a = (vec2<f32>(0.8660254f, 0.5f) * d);
    let b = vec2<f32>(-(a.x), a.y);
    let c = vec2<f32>(0f, d.y);
    let _e14 = readTap((uv_1 + a));
    let _e16 = readTap((uv_1 - a));
    let _e19 = readTap((uv_1 + b));
    let _e22 = readTap((uv_1 - b));
    let _e25 = readTap((uv_1 + c));
    let _e28 = readTap((uv_1 - c));
    return (((((_e14 + _e16) + _e19) + _e22) + _e25) + _e28);
}

fn reduce(p_10: vec4<f32>) -> vec4<f32> {
    let _e4 = view.frame;
    let uv_6 = (p_10.xy / ceil((_e4.yz * 0.25f)));
    let _e12 = view.frame;
    let d_2 = (vec2(1f) / _e12.yz);
    let b_1 = vec2<f32>(d_2.x, -(d_2.y));
    let _e22 = readTap((uv_6 + d_2));
    let _e24 = readTap((uv_6 - d_2));
    let _e27 = readTap((uv_6 + b_1));
    let _e30 = readTap((uv_6 - b_1));
    return (0.25f * (((_e22 + _e24) + _e27) + _e30));
}

fn separation(pixel: vec2<i32>) -> f32 {
    let _e4 = textureNumLevels(sceneDepth);
    let _e7 = min(u32(0i), (_e4 - 1u));
    let _e8 = textureDimensions(sceneDepth, _e7);
    let depth = textureLoad(sceneDepth, min(vec2<u32>(pixel), (_e8 - vec2(1u))), _e7);
    let _e17 = view.spin.w;
    let offset = (1f - ((0.5f * _e17) * (1f - depth)));
    let _e29 = view.light.w;
    return clamp(select(abs(offset), offset, (_e29 == -1.5f)), 0f, 1f);
}

fn gleam(uv_2: vec2<f32>) -> vec3<f32> {
    var local: bool;

    let _e1 = readTap(uv_2);
    let _e5 = view.spin.w;
    if (_e5 < 0f) {
        local = (_e1.w > 0.01f);
    } else {
        local = false;
    }
    let _e14 = local;
    if _e14 {
        return vec3(0f);
    }
    let c_1 = _e1.xyz;
    let l = dot(c_1, vec3<f32>(0.36f, 0.54f, 0.1f));
    let _e26 = view.frame.w;
    return (c_1 * smoothstep((0.65f - (0.19f * _e26)), 1f, l));
}

fn pull() -> f32 {
    let _e3 = view.light.w;
    if (_e3 == -1.5f) {
        return 0f;
    }
    let _e10 = view.projection.y;
    let _e16 = view.projection.z;
    let zoom = ((0.5f * _e10) / _e16);
    let _e21 = view.ball.y;
    let studio = (_e21 < -4f);
    let _e27 = view.impact.x;
    let _e32 = view.spin.w;
    let goal = max(abs(_e27), select(0f, 1f, (_e32 > 0f)));
    return select((goal * smoothstep(0.109f, 0.218f, zoom)), 0.89f, studio);
}

fn groundDefocus(uv_3: vec2<f32>) -> f32 {
    let projection = view.projection;
    let ray = (vec2<f32>(((uv_3.x * 2f) - 1f), ((1f - (uv_3.y * 2f)) - projection.w)) / projection.xy);
    let _e22 = view.angle.w;
    let _e27 = view.angle.z;
    let height = dot(ray, vec2<f32>(-(_e22), _e27));
    let _e33 = view.eye.w;
    let _e38 = view.eye.z;
    return ((height * _e33) / max(0.001f, _e38));
}

fn irisTap(rgb: vec3<f32>, weight: f32) -> vec4<f32> {
    let brightness = dot(rgb, vec3<f32>(0.298f, 0.601f, 0.101f));
    let hot = smoothstep(0.525f, 0.984f, brightness);
    return (vec4<f32>((rgb * (1f + ((hot * 0.115f) * weight))), 1f) * (1f + (((hot * hot) * weight) * 4.7f)));
}

fn apertureGhost(pt: vec2<f32>, scale: f32) -> f32 {
    let q = (pt / vec2(scale));
    let r = dot(q, q);
    return (((1f - smoothstep(0.84f, 1.15f, r)) * (0.49f + (0.53f * r))) + (0.25f * exp((-(r) * 1.45f))));
}

fn embers(point: vec2<f32>, seed: f32, phase: f32) -> vec3<f32> {
    let base = floor(point);
    let a_1 = fract((vec3<f32>((base.xyx + vec3(seed))) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let b_2 = (a_1 + vec3(dot(a_1, (a_1.yzx + vec3(33.33f)))));
    let h = fract(((b_2.xxy + b_2.yxx) * b_2.zyx));
    let pivot = (vec2(0.24f) + (0.52f * h.xy));
    let offset_1 = (fract(point) - pivot);
    let r_1 = (0.039f + ((0.171f * h.z) * h.z));
    let color = mix(vec3<f32>(0.89f, 0.98f, 1f), vec3<f32>(1f, 0.584f, 0.145f), smoothstep(0.1f, 0.4f, h.x));
    let spark = (0.5f + (0.5f * sin(((2.94f * phase) + (h.x * 25f)))));
    let light = ((0.093f + (0.238f * spark)) * smoothstep(0.27f, 0.61f, fract((h.y * 19.38f))));
    let _e79 = apertureGhost(offset_1, r_1);
    return ((color * light) * _e79);
}

fn highlightsInAir(uv_4: vec2<f32>) -> vec3<f32> {
    var glow: vec3<f32>;

    let time = view.frame.x;
    let _e11 = view.frame.y;
    let _e15 = view.frame.z;
    let pos = ((uv_4 - vec2(0.5f)) * vec2<f32>((_e11 / _e15), 1f));
    let _e23 = view.angle.y;
    let _e29 = view.eye.x;
    let _e36 = view.angle.w;
    let offset_2 = vec2<f32>(((_e23 * 0.57f) + (_e29 * 0.021f)), (_e36 * pos.x));
    let field = (pos + offset_2);
    let _e49 = embers(((field * 4.25f) + (vec2<f32>(-0.105f, 0.173f) * time)), 13f, time);
    glow = _e49;
    let _e51 = glow;
    let _e60 = embers(((field * 7.85f) + (vec2<f32>(0.204f, 0.222f) * time)), 27f, time);
    glow = (_e51 + (_e60 * 0.78f));
    let _e64 = glow;
    return _e64;
}

fn nearDisc(uv_5: vec2<f32>, d_1: vec2<f32>, center: vec4<f32>) -> vec4<f32> {
    let _e7 = disc(uv_5, (d_1 * 0.42f));
    let _e13 = disc(uv_5, (d_1 * 0.85f));
    let _e17 = disc(uv_5, (d_1 * 1.38f));
    return (((((center * 1.75f) + (_e7 * 1.35f)) + _e13) + (_e17 * 0.55f)) / vec4(19.15f));
}

fn developed(p_11: vec4<f32>) -> vec4<f32> {
    var local_1: bool;
    var rgb_1: vec3<f32>;

    let _e4 = view.frame;
    let uv_7 = (p_11.xy / _e4.yz);
    let _e7 = readTap(uv_7);
    let _e11 = view.spin.w;
    if (_e11 < 0f) {
        local_1 = (_e7.w > 0.01f);
    } else {
        local_1 = false;
    }
    let _e20 = local_1;
    if _e20 {
        if (_e7.w > 0.995f) {
            return vec4<f32>(_e7.xyz, 1f);
        }
        let _e30 = view.frame.z;
        let _e42 = view.frame;
        let d_3 = (vec2((((0.0052f * _e30) * (1f - _e7.w)) / 0.95f)) / _e42.yz);
        let _e45 = nearDisc(uv_7, d_3, _e7);
        return vec4<f32>(_e45.xyz, 1f);
    }
    let _e49 = pull();
    let _e56 = view.frame.z;
    let _e60 = view.frame.y;
    let radius_1 = ((_e7.w * 0.0625f) * min(_e56, (_e60 * 1.29f)));
    rgb_1 = _e7.xyz;
    if (_e49 > 0.025f) {
        let _e73 = view.frame;
        let _e77 = disc(uv_7, (vec2((radius_1 * 0.163f)) / _e73.yz));
        rgb_1 = ((_e77.xyz + _e7.xyz) / vec3(7f));
        let _e84 = groundDefocus(uv_7);
        let _e91 = view.projection.z;
        let air = select(smoothstep(0.17f, 0.69f, _e84), 1f, (_e91 < 9f));
        let _e96 = highlightsInAir(uv_7);
        let glow_1 = ((_e96 * _e49) * air);
        let _e99 = rgb_1;
        let _e100 = rgb_1;
        rgb_1 = (_e99 + (glow_1 * (vec3(1f) - (0.43f * _e100))));
    }
    let _e108 = rgb_1;
    let shine = max((_e108 - vec3<f32>(0.71f, 0.645f, 0.51f)), vec3(0f));
    let grain = (fract((52.982f * fract(dot(floor(p_11.xy), vec2<f32>(0.06711f, 0.00584f))))) - 0.5f);
    let _e129 = rgb_1;
    return vec4<f32>(((_e129 + (shine * vec3<f32>(0.17f, 0.122f, 0.063f))) + vec3((grain * 0.005f))), 1f);
}

@vertex 
fn screen(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
    return vec4<f32>(((f32((i & 1u)) * 4f) - 1f), ((f32((i & 2u)) * 2f) - 1f), 0f, 1f);
}

@fragment 
fn prefilter(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
    let _e1 = reduce(p);
    return _e1;
}

@fragment 
fn capture(@builtin(position) p_1: vec4<f32>) -> @location(0) vec4<f32> {
    let _e4 = view.frame;
    let _e9 = view.frame;
    let pixel_1 = vec2<i32>(((p_1.xy * _e4.yz) / ceil((_e9.yz * 0.25f))));
    let _e16 = reduce(p_1);
    let _e18 = separation(pixel_1);
    return vec4<f32>(_e16.xyz, _e18);
}

@fragment 
fn highlights(@builtin(position) p_2: vec4<f32>) -> @location(0) vec4<f32> {
    let _e4 = view.frame;
    let uv_8 = (p_2.xy / ceil((_e4.yz * 0.25f)));
    let _e12 = view.frame;
    let d_4 = (vec2(1f) / _e12.yz);
    let b_3 = vec2<f32>(d_4.x, -(d_4.y));
    let _e22 = gleam((uv_8 + d_4));
    let _e24 = gleam((uv_8 - d_4));
    let _e27 = gleam((uv_8 + b_3));
    let _e30 = gleam((uv_8 - b_3));
    return vec4<f32>((0.25f * (((_e22 + _e24) + _e27) + _e30)), 1f);
}

@fragment 
fn diffuse(@builtin(position) p_3: vec4<f32>) -> @location(0) vec4<f32> {
    let _e4 = view.frame;
    let uv_9 = (p_3.xy / ceil((_e4.yz * 0.25f)));
    let _e13 = view.frame.z;
    let _e20 = view.frame;
    let d_5 = (vec2(max(4f, (0.0062f * _e13))) / _e20.yz);
    let _e24 = disc(uv_9, d_5);
    let _e29 = disc(uv_9, (d_5 * 2.41f));
    let _e31 = readTap(uv_9);
    return ((((_e24 * 2f) + _e29) + (_e31 * 2f)) * 0.05f);
}

@fragment 
fn focusPlane(@builtin(position) p_4: vec4<f32>) -> @location(0) vec4<f32> {
    let _e4 = view.frame;
    let uv_10 = (p_4.xy / _e4.yz);
    let _e10 = view.light.w;
    if (_e10 < -2.5f) {
        let _e13 = readTap(uv_10);
        let focus = (1f - smoothstep(0.115f, 0.419f, _e13.w));
        return vec4<f32>((_e13.xyz * focus), focus);
    }
    let _e23 = groundDefocus(uv_10);
    let fade = (1f - smoothstep(0.045f, 0.225f, _e23));
    if (fade <= 0f) {
        return vec4(0f);
    }
    let _e33 = readTap(uv_10);
    return vec4<f32>((_e33.xyz * fade), fade);
}

@fragment 
fn aperture(@builtin(position) p_5: vec4<f32>) -> @location(0) vec4<f32> {
    var radius: f32;
    var separationAtCentre: f32;
    var total: vec4<f32>;
    var v: vec2<f32> = vec2<f32>(0.957826f, 0.287348f);
    var i_1: i32 = 1i;

    let _e4 = view.frame;
    let uv_11 = (p_5.xy / ceil((_e4.yz * 0.25f)));
    let _e10 = readTap(uv_11);
    let _e11 = pull();
    let _e15 = view.frame.z;
    let _e19 = view.frame.y;
    let tall = min(_e15, (_e19 * 1.29f));
    let full = mix((0.0016f + (0.0087f * _e10.w)), (0.024f + (0.026f * _e10.w)), _e11);
    let _e37 = view.projection.z;
    let insert = (_e37 < 9f);
    let _e40 = groundDefocus(uv_11);
    let falloff = mix(smoothstep(0.044f, 0.748f, _e40), clamp((1.46f * _e40), 0f, 1f), 0.4f);
    let _e54 = view.spin.w;
    let celebrating = (_e54 > 0f);
    let _e66 = view.light.w;
    radius = select((full * select(falloff, 1f, insert)), (0.0058f * _e10.w), (_e66 < -2.5f));
    separationAtCentre = _e10.w;
    if celebrating {
        if (_e10.w < 0.117f) {
            let _e78 = view.frame;
            let d_6 = (vec2(1f) / ceil((_e78.yz * 0.25f)));
            let b_4 = vec2<f32>(d_6.x, -(d_6.y));
            let _e91 = readTap((uv_11 + d_6));
            let _e94 = readTap((uv_11 - d_6));
            let _e98 = readTap((uv_11 + b_4));
            let _e101 = readTap((uv_11 - b_4));
            let far = max(max(_e91.w, _e94.w), max(_e98.w, _e101.w));
            separationAtCentre = max(_e10.w, (far * (1f - smoothstep(0.034f, 0.117f, _e10.w))));
        }
        let _e116 = separationAtCentre;
        radius = ((0.048f * _e11) * smoothstep(0.018f, 0.66f, _e116));
        let _e124 = view.light.w;
        if (_e124 == -1.5f) {
            let _e127 = separationAtCentre;
            radius = (0.0036f * _e127);
        }
    }
    let _e130 = radius;
    let _e134 = view.frame;
    let pupil = (vec2((_e130 * tall)) / _e134.yz);
    let weight_1 = (0.22f + (0.78f * _e11));
    let _e142 = separationAtCentre;
    let near = min(0.17f, (0.32f * _e142));
    let _e148 = irisTap(_e10.xyz, weight_1);
    total = _e148;
    let _e150 = radius;
    if (_e150 == 0f) {
        let _e153 = total;
        let _e156 = total.w;
        return vec4<f32>((_e153.xyz / vec3(_e156)), 0f);
    }
    let n = select(14i, 65i, (_e11 > 0.12f));
    loop {
        let _e172 = i_1;
        if (_e172 <= n) {
        } else {
            break;
        }
        {
            let _e175 = v.x;
            let _e179 = v.y;
            let _e184 = v.x;
            let _e188 = v.y;
            v = vec2<f32>(((-0.7373689f * _e175) - (0.6754903f * _e179)), ((0.6754903f * _e184) - (0.7373689f * _e188)));
            let _e193 = v;
            let _e195 = i_1;
            let _e202 = readTap((uv_11 + ((_e193 * pupil) * sqrt((f32(_e195) / f32(n))))));
            let coverage = select(1f, smoothstep(near, (near + 0.045f), _e202.w), celebrating);
            let _e209 = total;
            let _e211 = irisTap(_e202.xyz, weight_1);
            total = (_e209 + (_e211 * coverage));
        }
        continuing {
            let _e215 = i_1;
            i_1 = (_e215 + 1i);
        }
    }
    let _e217 = total;
    let _e220 = total.w;
    let rgb_2 = (_e217.xyz / vec3(_e220));
    let _e223 = radius;
    return vec4<f32>(rgb_2, (_e223 * 16f));
}

@fragment 
fn background(@builtin(position) p_6: vec4<f32>) -> @location(0) vec4<f32> {
    let _e1 = developed(p_6);
    return _e1;
}

@fragment 
fn litBackground(@builtin(position) p_7: vec4<f32>) -> @location(0) vec4<f32> {
    let _e6 = view.frame;
    let _e10 = textureSampleLevel(glowLayer, linearTap, (p_7.xy / _e6.yz), 0f);
    let halo = _e10.xyz;
    let _e12 = developed(p_7);
    let _e21 = view.frame.w;
    return (_e12 + vec4<f32>(((halo * vec3<f32>(0.352f, 0.224f, 0.124f)) * (1f + (0.46f * _e21))), 0f));
}

@fragment 
fn portrait(@builtin(position) p_8: vec4<f32>) -> @location(0) vec4<f32> {
    let pixel_2 = vec2<i32>(p_8.xy);
    let _e6 = textureNumLevels(sharp);
    let _e9 = min(u32(0i), (_e6 - 1u));
    let _e10 = textureDimensions(sharp, _e9);
    let _e15 = textureLoad(sharp, min(vec2<u32>(pixel_2), (_e10 - vec2(1u))), _e9);
    let original = _e15.xyz;
    let _e17 = separation(pixel_2);
    let _e27 = view.light.w;
    let fade_1 = select(smoothstep(0.032f, 0.108f, _e17), smoothstep(0.135f, 0.81f, _e17), (_e27 == -1.5f));
    if (fade_1 <= 0f) {
        return vec4<f32>(original, 1f);
    }
    let _e35 = developed(p_8);
    return vec4<f32>(mix(original, _e35.xyz, fade_1), 1f);
}

@fragment 
fn foreground(@builtin(position) p_9: vec4<f32>) -> @location(0) vec4<f32> {
    let _e4 = view.frame;
    let uv_12 = (p_9.xy / _e4.yz);
    let high = (uv_12.y < 0.49f);
    let _e16 = view.frame.z;
    let _e21 = view.frame;
    let d_7 = (vec2((select(0.0052f, 0.0032f, high) * _e16)) / _e21.yz);
    let a_2 = view.angle;
    let eye = view.eye;
    let lens = view.projection;
    let _e35 = view.ball;
    let dx = dot((_e35.xz - eye.xy), a_2.xy);
    let _e43 = view.ball;
    let dz = dot((_e43.xz - eye.xy), vec2<f32>(-(a_2.y), a_2.x));
    let _e56 = view.ball.y;
    let up = ((eye.w * _e56) - (eye.z * dz));
    let _e69 = view.ball.y;
    let depth_1 = max(1f, ((lens.z - (eye.w * dz)) - (eye.z * _e69)));
    let ball = (vec2(0.5f) + (0.5f * vec2<f32>(((((dx * a_2.z) - (up * a_2.w)) * lens.x) / depth_1), (((-(((up * a_2.z) + (dx * a_2.w))) * lens.y) / depth_1) - lens.w))));
    let _e103 = view.frame.y;
    let _e107 = view.frame.z;
    let distance_ = length(((uv_12 - ball) * vec2<f32>((_e103 / _e107), 1f)));
    let weight_2 = (select(smoothstep(0.5f, 0.637f, uv_12.y), 1f, high) * smoothstep(0.042f, 0.119f, distance_));
    if (weight_2 <= 0f) {
        return vec4(0f);
    }
    let _e127 = readTap(uv_12);
    let _e128 = nearDisc(uv_12, d_7, _e127);
    return (_e128 * weight_2);
}
