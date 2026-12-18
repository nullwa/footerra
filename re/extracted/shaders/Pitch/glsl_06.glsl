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

layout(std140) uniform Lens_block_0Fragment { Lens _group_0_binding_0_fs; };

uniform highp sampler2D _group_2_binding_0_fs;

uniform highp sampler2D _group_2_binding_1_fs;

uniform highp sampler2DShadow _group_2_binding_3_fs;

uniform highp sampler2DShadow _group_1_binding_0_fs;

uniform highp sampler2D _group_1_binding_65536_fs;

smooth in vec3 _vs2fs_location0;
smooth in vec2 _vs2fs_location1;
flat in uint _vs2fs_location2;
flat in vec4 _vs2fs_location3;
flat in float _vs2fs_location4;
layout(location = 0) out vec4 _fs2p_location0;

float focusWeight(Facet i_1, bool walking) {
    float _e5 = _group_0_binding_0_fs.projection.z;
    float relative = ((_e5 * i_1.position.w) - 1.0);
    float near = (smoothstep(16.38, 19.18, i_1.pos.z) * smoothstep(0.12, 0.81, relative));
    float _e27 = _group_0_binding_0_fs.spin.w;
    return (walking ? min(1.0, abs(relative)) : ((_e27 < 0.0) ? (1.0 - (0.95 * near)) : 1.0));
}

float hash(vec2 p) {
    vec3 q = vec3(0.0);
    q = fract((vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973)));
    vec3 _e10 = q;
    vec3 _e11 = q;
    vec3 _e12 = q;
    q = (_e10 + vec3(dot(_e11, (_e12.yzx + vec3(33.33)))));
    float _e21 = q.x;
    float _e23 = q.y;
    float _e26 = q.z;
    return fract(((_e21 + _e23) * _e26));
}

vec4 leather(vec3 world, float ppm) {
    float first = 0.0;
    float second = 0.0;
    int i_2 = 0;
    vec4 _e4 = _group_0_binding_0_fs.ball;
    vec3 n = normalize((world - _e4.xyz));
    float _e11 = _group_0_binding_0_fs.angle.y;
    float _e16 = _group_0_binding_0_fs.angle.x;
    vec2 forward = vec2(-(_e11), _e16);
    float _e22 = _group_0_binding_0_fs.eye.w;
    float _e27 = _group_0_binding_0_fs.eye.z;
    float _e32 = _group_0_binding_0_fs.eye.w;
    vec3 eye = vec3((forward.x * _e22), _e27, (forward.y * _e32));
    float _e38 = _group_0_binding_0_fs.projection.z;
    float _e44 = _group_0_binding_0_fs.eye.x;
    float _e51 = _group_0_binding_0_fs.eye.y;
    vec3 face = normalize(((eye * _e38) - vec3((world.x - _e44), world.y, (world.z - _e51))));
    float _e67 = _group_0_binding_0_fs.frame.w;
    vec3 light = normalize(mix(vec3(0.52, 0.81, 0.32), vec3(-0.37, 0.72, 0.65), _e67));
    float rim = max(0.0, dot(n, face));
    float _e76 = _group_0_binding_0_fs.spin.x;
    float rx = cos(_e76);
    float _e81 = _group_0_binding_0_fs.spin.x;
    float ry = sin(_e81);
    float _e86 = _group_0_binding_0_fs.spin.y;
    float tz = cos(_e86);
    float _e91 = _group_0_binding_0_fs.spin.y;
    float ty = sin(_e91);
    vec4 _e96 = _group_0_binding_0_fs.angle;
    float _e104 = _group_0_binding_0_fs.eye.z;
    float _e109 = _group_0_binding_0_fs.eye.w;
    vec3 a_1 = vec3(dot(n.xz, _e96.xy), ((dot(n.xz, forward) * _e104) - (_e109 * n.y)), dot(n, eye));
    vec3 v_1 = vec3(((rx * a_1.x) + (ry * a_1.y)), ((rx * a_1.y) - (ry * a_1.x)), a_1.z);
    vec3 b = vec3(v_1.x, ((v_1.y * tz) + (v_1.z * ty)), ((v_1.z * tz) - (v_1.y * ty)));
    first = abs(b.z);
    for (; (i_2 < 5); i_2 += 1) {
        {
            int _e149 = i_2;
            float angle = ((float(_e149) * 1.2566371) + 0.24);
            float d_1 = abs(dot(b, vec3((0.8944272 * cos(angle)), (0.8944272 * sin(angle)), 0.4472136)));
            float _e165 = second;
            float _e166 = first;
            second = max(_e165, min(_e166, d_1));
            float _e169 = first;
            first = max(_e169, d_1);
        }
    }
    float _e177 = _group_0_binding_0_fs.spin.z;
    float span = (ppm * _e177);
    float aa_1 = clamp((0.57 / span), 0.009, 0.125);
    float _e184 = second;
    float _e185 = first;
    float boundary = (_e184 - (_e185 * 0.774116));
    float dark = (1.0 - smoothstep(-(aa_1), aa_1, boundary));
    float _e195 = first;
    float _e196 = second;
    float seam = ((1.0 - smoothstep(0.008, (0.012 + aa_1), min((_e195 - _e196), abs(boundary)))) * smoothstep(13.0, 26.0, span));
    float key = dot(n, light);
    float _e220 = _group_0_binding_0_fs.frame.w;
    vec3 base_4 = mix(vec3(0.76, 0.744, 0.725), vec3(0.56, 0.691, 0.807), _e220);
    float _e233 = _group_0_binding_0_fs.frame.w;
    vec3 sun = mix(vec3(1.0, 0.988, 0.93), vec3(0.9, 0.983, 1.0), _e233);
    vec3 shade_3 = (mix(base_4, sun, smoothstep(-0.41, 0.3, key)) + vec3((0.075 * max(0.0, key))));
    float gloss = (0.13 * pow(max(0.0, dot(n, normalize((light + face)))), 31.0));
    vec3 panel = mix(vec3(0.038, 0.057, 0.101), vec3(0.13, 0.16, 0.22), max(0.0, key));
    vec3 c_2 = (mix(shade_3, panel, max(dark, (seam * 0.65))) + vec3(gloss));
    float _e274 = _group_0_binding_0_fs.light.w;
    if ((_e274 == -2.0)) {
        float spark = dot(n, vec3(0.929, 0.374, 0.01));
        float lit_1 = smoothstep(0.32, 0.91, spark);
        vec3 dusk_1 = mix((c_2 * vec3(0.772, 0.682, 0.652)), (c_2 * vec3(1.11, 0.92, 0.762)), lit_1);
        vec3 honey = mix(vec3(1.0, 0.53, 0.106), vec3(1.0, 0.965, 0.84), smoothstep(0.39, 0.78, spark));
        float glint = max((1.0 - smoothstep(0.16, 0.23, rim)), smoothstep(0.72, 0.87, spark));
        return vec4(mix(dusk_1, honey, glint), 1.0);
    }
    float edge = clamp((1.4 / span), 0.046, 0.3);
    return vec4(mix(vec3(0.035, 0.053, 0.087), c_2, smoothstep((edge * 0.66), (edge * 1.47), (rim * rim))), 1.0);
}

vec4 net(Facet i_3, vec2 uvWidth) {
    bool local_21 = false;
    vec2 density = ((i_3.tint.w == 2.0) ? vec2(6.0, 11.0) : ((i_3.tint.w == 1.0) ? vec2(6.0, 31.0) : vec2(31.0, 11.0)));
    vec2 line = (i_3.uv * density);
    vec2 grid = abs((fract((line + vec2(0.5))) - vec2(0.5)));
    float _e34 = _group_0_binding_0_fs.impact.x;
    if ((_e34 != 0.0)) {
        float _e42 = _group_0_binding_0_fs.option.y;
        local_21 = (_e42 > 0.5);
    } else {
        local_21 = false;
    }
    bool close = local_21;
    float _e50 = _group_0_binding_0_fs.option.x;
    float stress = (close ? smoothstep(0.0, 1.68, _e50) : 0.0);
    float thick = (close ? (0.02 + (0.006 * stress)) : 0.045);
    vec2 width_1 = clamp(((uvWidth * density) * 0.62), vec2(0.002), vec2(0.137));
    vec2 wire = (vec2(1.0) - smoothstep((vec2(thick) - width_1), (vec2(thick) + width_1), grid));
    float knots = (1.0 - smoothstep(0.033, 0.062, length(grid)));
    float alpha = (max(max(wire.x, wire.y), knots) * (close ? 0.97 : 0.78));
    if ((alpha < 0.014)) {
        discard;
    }
    vec3 sun_1 = mix(vec3(0.718, 0.635, 0.507), vec3(1.0, 0.97, 0.824), i_3.uv.y);
    float _e112 = _group_0_binding_0_fs.frame.w;
    float _e121 = _group_0_binding_0_fs.light.w;
    vec3 thread = ((_e121 == -1.5) ? vec3(0.995, 0.682, 0.343) : mix(sun_1, vec3(0.705, 0.779, 0.878), _e112));
    float _e136 = _group_0_binding_0_fs.impact.x;
    vec3 warmth = ((_e136 < 0.0) ? vec3(1.0, 0.44, 0.08) : vec3(0.15, 0.77, 0.84));
    vec4 _e144 = _group_0_binding_0_fs.impact;
    float strain = (stress * exp((-(length((i_3.pos.zy - _e144.yz))) * 1.09)));
    float gild = (sin(((line.x + line.y) * 22.0)) * 0.036);
    vec3 col_4 = (((thread + (strain * ((0.36 * warmth) + vec3(0.26)))) + vec3(gild)) + vec3((0.21 * knots)));
    return vec4((col_4 * alpha), alpha);
}

vec4 airborne(Facet i_4) {
    float key_1 = i_4.tint.w;
    float t_2 = _group_0_binding_0_fs.frame.x;
    float moon = _group_0_binding_0_fs.frame.w;
    vec2 f = ((i_4.uv * 2.0) - vec2(1.0));
    float d_2 = length(f);
    float phase = (0.5 + (0.5 * sin(((key_1 * 2.61) + (t_2 * 1.733)))));
    float blink = smoothstep(0.08, 0.83, phase);
    if (((uint(key_1) % 9u) == 0u)) {
        float vein = (f.y + (0.19 * (1.0 - (f.x * f.x))));
        float edge_1 = (abs(vein) - (0.52 - ((f.x * f.x) * 0.56)));
        float alpha_1 = (((1.0 - smoothstep(-0.13, 0.09, edge_1)) * (0.46 + (0.52 * blink))) * (1.0 - (0.74 * moon)));
        vec3 c_3 = mix(vec3(0.509, 0.571, 0.087), vec3(0.977, 0.827, 0.238), smoothstep(-0.06, 0.08, vein));
        return vec4((c_3 * alpha_1), alpha_1);
    }
    float alpha_2 = (((0.58 * exp(((-(d_2) * d_2) * 17.0))) + (0.31 * exp(((-(d_2) * d_2) * 4.0)))) * blink);
    return vec4((mix(vec3(1.0, 0.971, 0.768), vec3(0.965, 1.0, 0.399), moon) * alpha_2), alpha_2);
}

float streetX(float x) {
    return ((fract(((x + 2.5) / 30.0)) * 30.0) - 2.5);
}

float noise(vec2 p_1) {
    vec2 cell = floor(p_1);
    vec2 f_1 = fract(p_1);
    vec2 s = ((f_1 * f_1) * (vec2(3.0) - (2.0 * f_1)));
    float _e10 = hash(cell);
    float _e15 = hash((cell + vec2(1.0, 0.0)));
    float a_2 = mix(_e10, _e15, s.x);
    float _e22 = hash((cell + vec2(0.0, 1.0)));
    float _e26 = hash((cell + vec2(1.0)));
    float b_1 = mix(_e22, _e26, s.x);
    return mix(a_2, b_1, s.y);
}

float breeze(vec2 q_1, float t) {
    float front = ((2.18 * t) - dot(q_1, vec2(0.29, 0.13)));
    float pressure = ((0.5 + (0.31 * sin(front))) + (0.19 * sin(((1.73 * front) + (0.6 * t)))));
    return ((1.16 * smoothstep(0.18, 0.9, pressure)) - 0.24);
}

float clamp01_(float v) {
    return clamp(v, 0.0, 1.0);
}

float frond(vec2 uv, float aa, float wind) {
    vec2 k = floor(uv);
    float _e7 = hash((k + vec2(18.6)));
    float _e11 = hash((k - vec2(11.0)));
    vec2 q_3 = ((fract(uv) - vec2(0.5, 0.636)) + vec2((0.46 * (_e11 - 0.5)), (0.397 * (_e7 - 0.5))));
    float height = (0.277 + (0.227 * _e7));
    float _e34 = clamp01_((-(q_3.y) / height));
    float taper = ((0.106 * (1.0 - _e34)) + 0.018);
    float x_4 = ((q_3.x + (_e34 * ((0.28 * _e11) - 0.14))) + ((_e34 * _e34) * (((0.172 * _e7) - 0.052) + wind)));
    float left = (abs((x_4 + (0.181 * _e34))) - taper);
    float right = ((abs((x_4 - (0.173 * _e34))) - (taper * 0.798)) + ((_e34 * _e34) * (0.026 + (0.08 * _e11))));
    float edge_2 = (1.0 - smoothstep(-(aa), aa, min(left, right)));
    float stroke = (smoothstep(0.0, 0.29, _e34) * (1.0 - smoothstep(0.83, 1.0, _e34)));
    return ((edge_2 * stroke) * (((_e11 * 0.69) - 0.44) + (_e7 * 0.297)));
}

vec2 clover(vec2 p_2, float drift, float ppm_1) {
    vec2 cell_1 = floor(p_2);
    float _e4 = hash(cell_1);
    float _e8 = hash((cell_1 + vec2(373.6)));
    float open = smoothstep(0.689, 0.837, (drift + (_e4 * 0.259)));
    vec2 q_4 = ((fract(p_2) - vec2(0.5)) + (0.39 * (vec2(_e4, _e8) - vec2(0.5))));
    vec2 q2_ = (q_4 + vec2((0.105 + (0.094 * _e8)), (0.346 * (_e8 - 0.59))));
    vec2 q3_ = (q_4 - vec2((0.094 + (0.077 * _e4)), (0.314 * (_e4 - 0.32))));
    float d_3 = min(length(q_4), min(((0.863 + (0.684 * _e4)) * length(q2_)), ((1.1 + (0.717 * _e8)) * length(q3_))));
    float aa_2 = clamp((1.54 / ppm_1), 0.008, 0.061);
    float size = (0.032 + (0.042 * _e8));
    float flower = (1.0 - smoothstep((size - aa_2), (size + aa_2), d_3));
    return vec2((flower * open), (step(0.902, _e8) + (0.42 * (1.0 - smoothstep(0.008, 0.025, d_3)))));
}

float seedOak(vec2 p_3) {
    vec3 a = vec3(0.0);
    a = fract((vec3(p_3.xyx) * vec3(0.1031, 0.103, 0.0973)));
    vec3 _e10 = a;
    vec3 _e11 = a;
    vec3 _e12 = a;
    a = (_e10 + vec3(dot(_e11, (_e12.yxz + vec3(33.33)))));
    float _e21 = a.x;
    float _e23 = a.y;
    float _e26 = a.z;
    return fract(((_e21 + _e23) * _e26));
}

float leafMass(vec2 p_4) {
    vec2 cell_2 = floor(p_4);
    vec2 f_2 = fract(p_4);
    vec2 s_1 = ((f_2 * f_2) * (vec2(3.0) - (2.0 * f_2)));
    float _e10 = seedOak(cell_2);
    float _e15 = seedOak((cell_2 + vec2(1.0, 0.0)));
    float _e22 = seedOak((cell_2 + vec2(0.0, 1.0)));
    float _e26 = seedOak((cell_2 + vec2(1.0)));
    return mix(mix(_e10, _e15, s_1.x), mix(_e22, _e26, s_1.x), s_1.y);
}

float canopy(vec3 p_5) {
    float t_3 = _group_0_binding_0_fs.frame.x;
    float _e20 = _group_0_binding_0_fs.projection.z;
    vec2 pt = ((p_5.xz + (vec2(1.56, 0.88) * p_5.y)) + ((_e20 == 22.0) ? vec2(-4.0, -2.5) : vec2(0.0)));
    float crown = (pt.y - ((2.68 + (3.29 * cos(((0.269 * pt.x) + 1.3)))) + (0.96 * cos(((0.731 * pt.x) - 0.8)))));
    float far = ((-(pt.y) - 12.7) + (3.61 * sin(((0.301 * pt.x) + 0.68))));
    float edge_3 = max(far, crown);
    if ((edge_3 < -4.4)) {
        return 0.0;
    }
    vec2 q_5 = vec2((pt.x - (0.251 * pt.y)), (pt.y + (0.311 * pt.x)));
    float _e78 = leafMass((q_5 * vec2(0.65, 0.88)));
    float _e83 = leafMass((q_5 * vec2(1.61, 2.21)));
    vec2 flutter = vec2(sin(((1.07 * t_3) + (19.0 * _e78))), cos(((1.35 * t_3) + (21.0 * _e83))));
    float _e104 = leafMass(((q_5 * vec2(4.6, 6.13)) + (flutter * 0.062)));
    float gap = (((0.43 * _e78) + (0.39 * _e83)) + (0.18 * _e104));
    float shade_4 = smoothstep(-0.54, 0.56, (edge_3 + ((gap - 0.48) * 9.4)));
    float speckles = (1.0 - smoothstep(0.152, 0.271, (gap + (0.263 * (_e104 - 0.5)))));
    return (shade_4 * (1.0 - (0.977 * speckles)));
}

vec2 sunTown(vec3 p_6) {
    return ((((p_6.xz + (vec2(1.56, 0.88) * p_6.y)) + vec2(0.0, 19.0)) / vec2(120.0, 80.0)) + vec2(0.5));
}

float townSun(vec3 p_7) {
    vec2 _e1 = sunTown(p_7);
    if (any(greaterThan(abs((_e1 - vec2(0.5))), vec2(0.498)))) {
        return 1.0;
    }
    float refDepth = (0.985 - (0.042 * (p_7.y + 0.062)));
    vec2 offset = vec2(0.00037, 0.00021);
    vec2 side = vec2(-(offset.y), offset.x);
    float a_3 = textureLod(_group_2_binding_3_fs, vec3((_e1 + offset), refDepth), 0.0);
    float b_2 = textureLod(_group_2_binding_3_fs, vec3((_e1 - offset), refDepth), 0.0);
    float c_4 = textureLod(_group_2_binding_3_fs, vec3((_e1 + side), refDepth), 0.0);
    float d_4 = textureLod(_group_2_binding_3_fs, vec3((_e1 - side), refDepth), 0.0);
    return ((((a_3 + b_2) + c_4) + d_4) * 0.25);
}

float sq(float x_1) {
    return (x_1 * x_1);
}

float boxline(vec2 p_8, vec2 e) {
    vec2 d_5 = (abs(p_8) - e);
    return abs(max(d_5.x, d_5.y));
}

float chalk(vec2 p_9) {
    float d = 0.0;
    vec2 a_4 = abs(p_9);
    vec2 box = (vec2(26.25, 17.0) - a_4);
    float spot = length((box - vec2(5.5, 17.0)));
    d = min(max(a_4.x, (a_4.y - 17.0)), abs((length(a_4) - 4.575)));
    float _e22 = d;
    float _e26 = boxline(a_4, vec2(26.25, 17.0));
    d = min(_e22, _e26);
    float _e28 = d;
    float _e36 = boxline((box - vec2(4.125, 17.0)), vec2(4.125, 10.08));
    d = min(_e28, _e36);
    float _e38 = d;
    float _e46 = boxline((box - vec2(1.375, 17.0)), vec2(1.375, 5.45));
    d = min(_e38, _e46);
    float _e48 = d;
    d = min(_e48, max((8.25 - box.x), abs((spot - 4.575))));
    float _e57 = d;
    d = min(_e57, max(max(-(box.x), -(box.y)), abs((length(box) - 0.64))));
    float _e69 = d;
    d = min(_e69, min((spot - 0.102), (length(a_4) - 0.11)));
    float _e77 = d;
    return (1.0 - smoothstep(0.021, 0.063, _e77));
}

float lightPool(vec3 p_10) {
    float dx = min(min(abs((p_10.x + 35.8)), abs((p_10.x + 14.27))), min(abs((p_10.x - 4.62)), min(abs((p_10.x - 15.93)), abs((p_10.x - 38.71)))));
    float dy = (p_10.z + 22.47);
    return (exp((-0.089 * ((dx * dx) + (dy * dy)))) * (1.0 - smoothstep(2.8, 4.78, p_10.y)));
}

float promenade(float x_2) {
    float along = _group_0_binding_0_fs.eye.x;
    return (((30.0 * ((smoothstep(-7.1, 1.9, along) * 0.5) + (smoothstep(10.1, 19.1, along) * 0.5))) - 15.0) - x_2);
}

float bend(float x_3) {
    float _e1 = promenade(x_3);
    return (10.6 * smoothstep(19.0, 57.0, _e1));
}

vec3 pathStone(vec2 p_11, float shade_1, float grain, float night, float ppm_2) {
    float side_1 = abs((p_11.y + 18.38));
    bool curb = (side_1 > 1.044);
    vec2 q_6 = (curb ? vec2((p_11.x * 1.8666667), ((side_1 * 5.6) + 0.1)) : vec2((p_11.x * 1.1666666), ((p_11.y + 18.38) * 1.915)));
    vec2 bond = (q_6 + vec2((0.5 * (floor(q_6.y) - (2.0 * floor((q_6.y * 0.5))))), 0.0));
    float _e44 = hash(floor(bond));
    vec2 edge_4 = abs((fract(bond) - vec2(0.5)));
    float joint = (0.5 - max(edge_4.x, edge_4.y));
    float _e57 = noise((p_11 * 4.4));
    float warm = (((0.13 * _e57) + (0.087 * _e44)) + (0.06 * grain));
    float aa_3 = clamp((3.68 / ppm_2), 0.009, 0.15);
    float grout = mix(0.97, smoothstep((-(aa_3) + 0.01), (aa_3 + 0.01), (joint + (0.005 * grain))), (1.0 - smoothstep(0.018, 0.07, aa_3)));
    float bevel = (smoothstep(0.014, 0.022, joint) * (1.0 - smoothstep(0.024, 0.036, joint)));
    vec3 wear = mix(vec3(0.253, 0.208, 0.183), (vec3(0.742, 0.575, 0.412) + vec3(warm)), grout);
    vec3 base_5 = ((wear + (vec3(0.079, 0.087, 0.106) * (curb ? 1.0 : 0.0))) + vec3(((0.095 * bevel) * (1.0 - smoothstep(0.024, 0.066, aa_3)))));
    vec3 afternoon = (base_5 * mix(vec3(1.16, 1.05, 0.94), vec3(0.491, 0.555, 0.714), shade_1));
    if ((night == 0.0)) {
        return afternoon;
    }
    float _e142 = lightPool(vec3(p_11.x, 0.0, p_11.y));
    vec3 evening = ((base_5 * vec3(0.199, 0.302, 0.498)) + (_e142 * vec3(0.59, 0.294, 0.081)));
    return mix(afternoon, evening, night);
}

vec2 atlas(vec2 q_2, bool secondary) {
    float _e5 = _group_0_binding_0_fs.light.x;
    float _e12 = _group_0_binding_0_fs.light.y;
    vec2 p_21 = (((q_2 - vec2(_e5, 0.0)) / vec2(_e12)) + vec2(0.5));
    float _e30 = _group_0_binding_0_fs.frame.w;
    return vec2(p_21.x, ((_e30 > 0.005) ? ((p_21.y * 0.5) + (secondary ? 0.5 : 0.0)) : p_21.y));
}

float coverage(vec2 uv_1, float depth) {
    float _e4 = textureLod(_group_1_binding_0_fs, vec3(uv_1, depth), 0.0);
    return _e4;
}

float castShade(vec2 p_12, bool fill, float grain_1) {
    vec2 _e5 = atlas(p_12, fill);
    if ((abs((_e5.x - 0.5)) > 0.497)) {
        return 0.0;
    }
    ivec2 ij = ivec2((_e5 * 2048.0));
    float _e23 = texelFetch(_group_1_binding_65536_fs, ivec2(min(uvec2(ij), (uvec2(textureSize(_group_1_binding_65536_fs, 0).xy) - uvec2(1u)))), 0).x;
    float height_1 = max(0.0, ((0.975 - _e23) / 0.22));
    float _e33 = _group_0_binding_0_fs.light.y;
    float span_1 = (1.0 / _e33);
    float _e41 = _group_0_binding_0_fs.frame.w;
    float soft = ((0.014 + (max(0.49, height_1) * (0.015 + (0.023 * _e41)))) * span_1);
    vec2 off = (soft * vec2(0.89, 0.451));
    vec2 across = vec2(-(off.y), off.x);
    vec2 center = (_e5 + ((grain_1 * off) * 0.66));
    float _e63 = coverage(center, 0.97324);
    float _e67 = coverage((center + off), 0.97324);
    float _e70 = coverage((center - off), 0.97324);
    float _e73 = coverage((center + across), 0.97324);
    float _e76 = coverage((center - across), 0.97324);
    float _e82 = coverage((center + ((off + across) * 0.66)), 0.97324);
    float _e88 = coverage((center - ((off + across) * 0.66)), 0.97324);
    float _e94 = coverage((center + ((off - across) * 0.66)), 0.97324);
    float _e100 = coverage((center - ((off - across) * 0.66)), 0.97324);
    float visibility = (((((((((_e63 * 2.0) + _e67) + _e70) + _e73) + _e76) + _e82) + _e88) + _e94) + _e100);
    return (1.0 - (visibility * 0.1));
}

bool nearBoots(vec2 p_13) {
    bool local_22 = false;
    vec4 _e3 = _group_0_binding_0_fs.footprint;
    if (all(greaterThanEqual(p_13, _e3.xy))) {
        vec4 _e11 = _group_0_binding_0_fs.footprint;
        local_22 = all(lessThanEqual(p_13, _e11.zw));
    } else {
        local_22 = false;
    }
    bool _e16 = local_22;
    return _e16;
}

float contact(vec2 p_14) {
    float occ = 0.0;
    uint j = 0u;
    bool local_23 = false;
    float radius = _group_0_binding_0_fs.spin.z;
    float _e9 = _group_0_binding_0_fs.ball.y;
    float lift = max(0.0, (_e9 - radius));
    float _e22 = _group_0_binding_0_fs.frame.w;
    vec2 sun_2 = (radius * mix(vec2(0.42, 0.3), vec2(-0.17, 0.205), _e22));
    vec4 _e27 = _group_0_binding_0_fs.ball;
    vec2 toBall = ((p_14 - _e27.xz) - (sun_2 / vec2((1.0 + (lift * 2.0)))));
    float width_2 = ((1.223 * radius) + (0.096 * min(1.7, lift)));
    float _e59 = _group_0_binding_0_fs.ball.y;
    occ = (((0.94 * exp((-(dot(toBall, toBall)) / (width_2 * width_2)))) / (1.0 + (3.3 * lift))) * step(0.0, _e59));
    bool _e64 = nearBoots(p_14);
    if (!(_e64)) {
        float _e66 = occ;
        return _e66;
    }
    bool loop_init = true;
    while(true) {
        if (!loop_init) {
            uint _e124 = j;
            j = (_e124 + 1u);
        }
        loop_init = false;
        uint _e69 = j;
        float _e73 = _group_0_binding_0_fs.contacts.x;
        if ((_e69 < uint(_e73))) {
        } else {
            break;
        }
        {
            uint _e78 = j;
            vec4 b_3 = _group_0_binding_0_fs.boots[min(_e78, 15u)];
            vec2 v_2 = (p_14 - b_3.xy);
            float d_6 = dot(v_2, v_2);
            if ((d_6 < 0.47)) {
                local_23 = (b_3.z < 0.44);
            } else {
                local_23 = false;
            }
            bool _e93 = local_23;
            if (_e93) {
                float dist = (d_6 * (1.0 - (0.52 * abs(b_3.w))));
                float strength = (1.0 - smoothstep(0.05, 0.44, b_3.z));
                float _e107 = occ;
                occ = max(_e107, (strength * ((0.33 * exp((-(d_6) * 9.0))) + (0.58 * exp((-(dist) * 62.0))))));
            }
        }
    }
    float _e126 = occ;
    return _e126;
}

vec3 targetInk(vec2 p_15, vec3 base) {
    vec3 tint = vec3(0.0);
    vec4 _e4 = _group_0_binding_0_fs.option;
    vec2 v_3 = (p_15 - _e4.xy);
    float d_7 = length(v_3);
    if ((d_7 > 1.58)) {
        return base;
    }
    float t_4 = _group_0_binding_0_fs.frame.x;
    float hit = _group_0_binding_0_fs.ball.w;
    float r = ((0.724 + (0.131 * hit)) + (0.028 * sin((t_4 * 5.2))));
    vec2 dir = (v_3 / vec2(max(0.001, d_7)));
    float wheel = (t_4 * 1.63);
    float az = dot(dir, vec2(cos(wheel), sin(wheel)));
    float sweep = abs(dot(dir, vec2(-(sin(wheel)), cos(wheel))));
    float _e50 = hash(floor(((dir + vec2(0.1)) * 32.0)));
    float tooth = (_e50 - 0.5);
    float distance_ = abs((((d_7 - r) + ((0.057 * az) * az)) + (0.047 * tooth)));
    float fat = ((0.047 + (0.046 * sweep)) + (0.027 * hit));
    vec3 golden = vec3(1.0, 0.881, 0.108);
    vec3 ink = vec3(0.028, 0.046, 0.129);
    vec3 pearl = vec3(1.0, 1.0, 0.809);
    float thick_1 = (1.0 - smoothstep((fat + 0.033), (fat + 0.061), distance_));
    float fill_1 = (1.0 - smoothstep((fat - 0.016), (fat + 0.015), distance_));
    float gap_1 = smoothstep(0.08, 0.23, (sweep + (0.083 * tooth)));
    float rim_1 = (1.0 - smoothstep(0.01, 0.038, abs(((((d_7 - r) - 0.166) + (0.063 * az)) + (0.033 * tooth)))));
    float white = (1.0 - smoothstep(0.015, 0.035, abs((((d_7 - r) + 0.022) + (0.046 * tooth)))));
    float _e135 = sq(((d_7 - r) * 3.86));
    tint = (base + (vec3(0.27, 0.167, 0.0) * exp(-(_e135))));
    vec3 _e141 = tint;
    tint = mix(_e141, ink, (thick_1 * gap_1));
    vec3 _e144 = tint;
    tint = mix(_e144, mix(golden, pearl, white), (fill_1 * gap_1));
    vec3 _e148 = tint;
    tint = mix(_e148, pearl, (rim_1 * smoothstep(0.57, 0.99, sweep)));
    vec4 _e156 = _group_0_binding_0_fs.option;
    vec4 _e160 = _group_0_binding_0_fs.option;
    float stroke_1 = dot(dir, normalize(((_e156.zw - _e160.xy) + vec2(0.001))));
    float tail = ((1.0 - smoothstep(0.088, 0.124, abs(((d_7 - r) - 0.39)))) * smoothstep(0.96, 1.0, stroke_1));
    float split = abs((((distance_ - 0.257) + (0.11 * az)) + (0.071 * tooth)));
    float dash = (((1.0 - smoothstep(0.012, 0.046, split)) * smoothstep(0.77, 0.932, abs(az))) * (0.38 + (0.62 * hit)));
    vec3 _e205 = tint;
    return mix(_e205, golden, max(dash, tail));
}

vec3 controlInk(vec2 p_16, vec3 col_1, vec4 mark, vec4 brush) {
    bool local_24 = false;
    vec3 c = vec3(0.0);
    vec2 delta = (p_16 - mark.xy);
    float d2_ = dot(delta, delta);
    if (!((d2_ > ((2.89 * mark.z) * mark.z)))) {
        local_24 = (d2_ < ((0.31 * mark.z) * mark.z));
    } else {
        local_24 = true;
    }
    bool _e23 = local_24;
    if (_e23) {
        return col_1;
    }
    float d_8 = sqrt(d2_);
    float r_1 = (d_8 / mark.z);
    vec2 v_4 = (delta / vec2(d_8));
    float x_5 = dot(v_4, brush.xy);
    float y = dot(v_4, vec2(-(brush.y), brush.x));
    vec3 ink_1 = vec3(0.032, 0.056, 0.135);
    vec3 dye_1 = ((mark.w > 1.5) ? ((mark.w > 2.5) ? vec3(1.0, 0.463, 0.255) : vec3(0.135, 0.81, 0.715)) : vec3(1.0, 0.875, 0.16));
    vec3 white_1 = vec3(1.0, 1.0, 0.9);
    float rush = max(brush.w, 0.0);
    float show = ((brush.w >= 0.0) ? 1.0 : 0.0);
    float _e76 = _group_0_binding_0_fs.angle.y;
    float _e81 = _group_0_binding_0_fs.angle.x;
    float foreshorten = abs(dot(v_4, vec2(-(_e76), _e81)));
    float aa_4 = (brush.z * (1.0 + (1.67 * foreshorten)));
    float _e94 = hash(floor((v_4 * 39.0)));
    float dry = (_e94 - 0.5);
    float edge_5 = ((r_1 - 1.0) + (show * (((0.031 * y) + (0.023 * dry)) + ((0.021 * x_5) * y))));
    float belly = (smoothstep(-0.87, 0.92, (x_5 - (0.58 * y))) * show);
    float width_3 = ((((0.046 + (0.69 * aa_4)) + (0.066 * belly)) + (0.03 * rush)) + (0.047 * foreshorten));
    float under = (1.0 - smoothstep(-(aa_4), aa_4, ((((abs(edge_5) - width_3) - 0.065) - (0.68 * aa_4)) - (0.03 * foreshorten))));
    float paint = (1.0 - smoothstep(-(aa_4), aa_4, (abs(edge_5) - width_3)));
    float shine = (smoothstep(0.69, 0.99, x_5) * (1.0 - smoothstep(-(aa_4), aa_4, (abs((edge_5 + 0.033)) - 0.052))));
    c = mix(col_1, ink_1, (0.95 * under));
    vec3 _e167 = c;
    c = mix(_e167, mix(dye_1, white_1, (show * ((0.97 * shine) + (0.19 * rush)))), paint);
    if ((show == 0.0)) {
        vec3 _e178 = c;
        return _e178;
    }
    float _e183 = clamp01_((-(y) + (0.36 * x_5)));
    float flare = ((((r_1 - 1.19) - (0.166 * _e183)) - (0.147 * rush)) + (0.064 * dry));
    float sweep_1 = smoothstep(0.15, 0.98, (_e183 + (0.46 * rush)));
    float taper_1 = ((0.062 * _e183) + (0.028 * rush));
    vec3 _e206 = c;
    c = mix(_e206, ink_1, (sweep_1 * (1.0 - smoothstep(-(aa_4), aa_4, ((abs(flare) - taper_1) - 0.052)))));
    vec3 _e217 = c;
    c = mix(_e217, mix(dye_1, white_1, 0.42), (sweep_1 * (1.0 - smoothstep(-(aa_4), aa_4, (abs(flare) - taper_1)))));
    vec2 spark_1 = abs(vec2((r_1 - 1.09), y));
    float cut = (min((spark_1.x + (0.36 * spark_1.y)), (spark_1.y + (0.44 * spark_1.x))) + (0.23 * min(spark_1.x, spark_1.y)));
    float _e256 = _group_0_binding_0_fs.frame.x;
    float flash = ((0.056 + (0.09 * rush)) + (0.061 * max(0.0, sin((floor((_e256 * 12.0)) * 0.81)))));
    float glint_1 = (max(0.0, x_5) * (1.0 - smoothstep((flash - aa_4), (flash + aa_4), cut)));
    vec3 _e276 = c;
    return mix(_e276, white_1, glint_1);
}

vec3 pitchInk(vec2 p_17, vec3 base_1) {
    vec3 c_1 = vec3(0.0);
    c_1 = base_1;
    float _e6 = _group_0_binding_0_fs.light.w;
    if ((_e6 >= 0.0)) {
        vec3 _e9 = c_1;
        vec3 _e10 = targetInk(p_17, _e9);
        c_1 = _e10;
    }
    float _e15 = _group_0_binding_0_fs.marks[0].w;
    if ((_e15 > 0.0)) {
        vec3 _e18 = c_1;
        vec4 _e22 = _group_0_binding_0_fs.marks[0];
        vec4 _e26 = _group_0_binding_0_fs.marks[1];
        vec3 _e27 = controlInk(p_17, _e18, _e22, _e26);
        c_1 = _e27;
    }
    float _e32 = _group_0_binding_0_fs.marks[2].w;
    if ((_e32 > 0.0)) {
        vec3 _e35 = c_1;
        vec4 _e39 = _group_0_binding_0_fs.marks[2];
        vec4 _e43 = _group_0_binding_0_fs.marks[3];
        vec3 _e44 = controlInk(p_17, _e35, _e39, _e43);
        c_1 = _e44;
    }
    vec3 _e45 = c_1;
    return _e45;
}

vec3 turf(vec2 world_1, vec2 uv_2, float ppm_3) {
    vec2 p_18 = vec2(0.0);
    float shade_2 = 0.0;
    vec3 day = vec3(0.0);
    vec3 dusk = vec3(0.0);
    bool local_25 = false;
    vec3 col_2 = vec3(0.0);
    float counter = 0.0;
    bool local_26 = false;
    bool local_27 = false;
    p_18 = world_1;
    float _e7 = _group_0_binding_0_fs.light.w;
    if ((_e7 < -2.5)) {
        float _e12 = streetX(world_1.x);
        p_18.x = _e12;
    }
    float night_2 = _group_0_binding_0_fs.frame.w;
    vec2 _e17 = p_18;
    vec2 a_5 = abs(_e17);
    vec4 _e21 = _group_0_binding_0_fs.eye;
    float _e27 = _group_0_binding_0_fs.angle.y;
    float _e31 = _group_0_binding_0_fs.angle.x;
    float receding = dot((world_1 - _e21.xy), vec2(_e27, -(_e31)));
    float distanceWash = smoothstep(1.0, 20.0, receding);
    float detail = (smoothstep(35.0, 130.0, ppm_3) * (1.0 - (0.84 * distanceWash)));
    vec2 _e46 = p_18;
    float _e52 = hash(floor((_e46 * vec2(34.0, 9.0))));
    float fine = (_e52 - 0.5);
    float _e56 = p_18.x;
    float _e58 = p_18.y;
    float _e63 = p_18.y;
    float _e65 = p_18.x;
    float _e77 = noise(((vec2((_e56 + (0.44 * _e58)), (_e63 - (0.21 * _e65))) * vec2(0.36, 0.42)) + vec2(12.56)));
    float _e79 = p_18.x;
    float _e83 = p_18.y;
    float _e88 = p_18.y;
    float _e92 = p_18.x;
    float _e97 = noise(vec2(((_e79 * 0.68) - (_e83 * 0.27)), ((_e88 * 1.4) + (_e92 * 0.08))));
    float _e99 = p_18.x;
    float _e101 = p_18.y;
    float _e106 = p_18.y;
    float _e108 = p_18.x;
    float _e117 = noise((vec2((_e99 - (0.32 * _e101)), (_e106 + (_e108 * 0.145))) * vec2(2.2, 4.42)));
    float _e119 = p_18.x;
    float _e121 = p_18.y;
    float _e126 = p_18.y;
    float _e128 = p_18.x;
    float _e137 = noise((vec2((_e119 + (_e121 * 0.34)), (_e126 - (_e128 * 0.07))) * vec2(5.42, 6.2)));
    vec2 brush_1 = (vec2(_e97, _e77) * 0.716);
    float aa_5 = clamp((4.5 / ppm_3), 0.012, 0.153);
    vec2 _e146 = p_18;
    float _e150 = _group_0_binding_0_fs.frame.x;
    float _e151 = breeze(_e146, _e150);
    float wind_1 = (-0.31 * _e151);
    vec2 _e154 = p_18;
    float _e160 = frond(((_e154 * vec2(4.0, 0.99)) + brush_1), aa_5, wind_1);
    float _e162 = p_18.x;
    float _e164 = p_18.y;
    float _e169 = p_18.y;
    float _e171 = p_18.x;
    float _e185 = frond(((vec2((_e162 + (0.154 * _e164)), (_e169 - (0.063 * _e171))) * vec2(7.36, 1.76)) - brush_1), (aa_5 * 1.27), (wind_1 * 0.72));
    float strand = (((_e160 * 0.49) + (_e185 * 0.443)) + (fine * 0.081));
    float grain_3 = ((0.14 + (detail * 0.86)) * strand);
    float streak = (((((_e117 - 0.5) * 0.139) + ((_e137 - 0.5) * 0.107)) + (0.077 * smoothstep(0.57, 0.68, _e137))) - 0.029);
    float fleck = (((0.62 * streak) + (0.74 * grain_3)) + (0.014 * _e151));
    float glint_2 = (smoothstep(0.143, 0.325, (_e160 + _e185)) * detail);
    float mouth = length(((a_5 - vec2(25.0, 0.0)) * vec2(0.52, 0.29)));
    float dust = ((((_e77 * 0.49) + (_e97 * 0.328)) + (_e117 * 0.182)) + (streak * 0.28));
    float trample = (dust + (0.396 * (1.0 - smoothstep(0.0, 1.41, mouth))));
    float wear_1 = smoothstep(0.747, 0.808, trample);
    float dry_1 = smoothstep(0.254, 0.871, (((_e77 * 0.6) + (_e97 * 0.4)) + (fleck * 0.55)));
    float glaze = smoothstep(0.0, 0.22, fleck);
    vec3 bladesTint = ((vec3(0.771, 0.751, 0.428) * (fleck - (0.035 * detail))) + (vec3(0.037, 0.019, 0.027) * glaze));
    vec3 spring = mix(vec3(0.324, 0.538, 0.214), vec3(0.743, 0.764, 0.319), dry_1);
    vec3 ochre = mix(vec3(0.873, 0.633, 0.397), vec3(1.0, 0.831, 0.565), _e117);
    vec3 lawn = (mix((spring + bladesTint), (ochre + (0.53 * bladesTint)), wear_1) + (vec3(0.192, 0.148, 0.071) * glint_2));
    vec3 deep = mix(vec3(0.074, 0.18, 0.159), vec3(0.196, 0.322, 0.207), dry_1);
    vec3 moss = ((mix(deep, vec3(0.255, 0.226, 0.19), wear_1) + (vec3(0.241, 0.326, 0.241) * fleck)) + (vec3(0.032, 0.067, 0.036) * glint_2));
    float outside = max((a_5.x - 26.25), (a_5.y - 17.0));
    float drift_1 = (((((1.0 - _e97) * 0.629) + (_e117 * 0.356)) + (0.15 * smoothstep(-4.0, 0.5, outside))) + 0.026);
    vec2 _e365 = p_18;
    vec2 _e372 = clover(((_e365 * vec2(2.37, 0.925)) + vec2(_e97, _e77)), drift_1, ppm_3);
    float petals = ((_e372.x * (1.0 - wear_1)) * (0.41 + (0.59 * detail)));
    float _e391 = clamp01_(_e372.y);
    vec3 cream = mix(vec3(1.0, 1.0, 0.931), vec3(1.0, 0.845, 0.334), _e391);
    vec3 sunlit = mix(lawn, cream, petals);
    vec3 under_1 = mix(moss, (cream * vec3(0.728, 0.819, 0.821)), (petals * 0.717));
    float _e403 = p_18.x;
    float post = ((_e403 > 0.0) ? 26.25 : -26.25);
    float _e410 = p_18.x;
    float span_2 = (_e410 - post);
    float _e413 = p_18.y;
    float castZ = abs((_e413 - (0.564 * span_2)));
    float upright = ((step(0.0, span_2) * step(span_2, 3.9)) * (1.0 - smoothstep(0.05, (0.102 + (0.019 * span_2)), abs((castZ - 3.72)))));
    float _e436 = p_18.y;
    float bar = (step(abs((_e436 - 2.2)), 3.72) * (1.0 - smoothstep(0.034, 0.185, abs((span_2 - 3.9)))));
    float _e452 = p_18.x;
    float _e454 = p_18.y;
    float _e457 = canopy(vec3(_e452, 0.049, _e454));
    shade_2 = max((max(bar, upright) * 0.88), _e457);
    float _e464 = p_18.y;
    if ((_e464 > 2.0)) {
        float _e468 = p_18.x;
        float _e470 = p_18.y;
        float _e473 = townSun(vec3(_e468, 0.04, _e470));
        float bough = (1.0 - _e473);
        float _e476 = shade_2;
        shade_2 = max(_e476, (0.93 * bough));
    } else {
        float _e481 = p_18.y;
        if ((_e481 < -6.0)) {
            float _e485 = p_18.x;
            float _e487 = p_18.y;
            float _e490 = townSun(vec3(_e485, 0.011, _e487));
            float shadows = (1.0 - _e490);
            float _e493 = shade_2;
            float _e494 = shade_2;
            float _e499 = p_18.y;
            shade_2 = mix(_e493, max(shadows, (_e494 * 0.39)), (1.0 - smoothstep(-20.3, -14.2, _e499)));
        }
    }
    float _e506 = shade_2;
    day = mix(sunlit, under_1, _e506);
    vec3 _e509 = day;
    day = mix(_e509, vec3(0.91, 0.792, 0.564), (distanceWash * 0.167));
    float _e518 = p_18.y;
    float _e522 = p_18.x;
    float _e528 = sq((((_e518 + 1.36) + (_e522 * 0.142)) / 5.37));
    float beam = exp(-(_e528));
    float _e532 = p_18.x;
    float _e536 = p_18.y;
    float zone = ((cos(((0.504 * _e532) - (0.434 * _e536))) * 0.5) + 0.5);
    float _e558 = clamp01_(((((0.326 + (0.37 * beam)) + (0.224 * zone)) + (0.19 * dry_1)) - (0.186 * _e457)));
    vec3 darkGrass = mix(vec3(0.048, 0.129, 0.159), vec3(0.241, 0.472, 0.352), _e558);
    dusk = mix(darkGrass, (vec3(0.337, 0.27, 0.263) + (_e558 * vec3(0.143, 0.146, 0.082))), wear_1);
    vec3 _e580 = dusk;
    dusk = (_e580 + (((vec3(0.332, 0.49, 0.42) * fleck) + (vec3(0.041, 0.068, 0.049) * glint_2)) + (vec3(0.031, 0.045, 0.106) * distanceWash)));
    vec3 _e599 = dusk;
    dusk = mix(_e599, vec3(0.69, 0.747, 0.76), (petals * 0.72));
    float edge_6 = smoothstep(-0.39, -0.1, outside);
    vec2 _e610 = p_18;
    float _e619 = chalk((_e610 + vec2((fine * 0.025), ((_e137 - 0.5) * 0.036))));
    float _e632 = clamp01_((((0.76 + (fleck * 1.11)) + (0.14 * edge_6)) + (0.384 * (_e97 - 0.5))));
    float _e641 = shade_2;
    vec3 white_2 = mix(mix(vec3(1.0, 0.977, 0.835), vec3(0.602, 0.651, 0.593), _e641), mix(vec3(0.486, 0.608, 0.675), vec3(0.821, 0.922, 0.954), _e558), night_2);
    if ((night_2 > 0.0)) {
        float _e658 = p_18.y;
        local_25 = (_e658 < -15.0);
    } else {
        local_25 = false;
    }
    bool _e662 = local_25;
    if (_e662) {
        vec3 _e663 = dusk;
        float _e665 = p_18.x;
        float _e667 = p_18.y;
        float _e670 = lightPool(vec3(_e665, 0.0, _e667));
        dusk = (_e663 + ((_e670 * vec3(0.46, 0.246, 0.054)) * ((0.663 + fleck) + (0.4 * _e97))));
    }
    vec3 _e683 = day;
    vec3 _e684 = dusk;
    col_2 = mix(mix(_e683, _e684, night_2), white_2, (_e619 * _e632));
    float _e692 = _group_0_binding_0_fs.light.w;
    if ((_e692 < -2.5)) {
        float _e696 = p_18.x;
        float _e698 = p_18.y;
        float _e700 = bend(world_1.x);
        vec2 paving = vec2(_e696, (_e698 - _e700));
        float side_2 = abs((paving.y + 18.38));
        float border = (side_2 - 1.211);
        if ((border < 0.06)) {
            float edge_7 = smoothstep(-0.016, 0.042, (border + (fine * 0.022)));
            float _e717 = shade_2;
            vec3 _e718 = pathStone(paving, _e717, fine, night_2, ppm_3);
            vec3 _e719 = col_2;
            col_2 = mix(_e718, _e719, edge_7);
        }
    }
    float _e722 = castShade(world_1, false, fine);
    if ((night_2 > 0.005)) {
        float _e729 = castShade(world_1, true, -(fine));
        counter = _e729;
    }
    float _e730 = shade_2;
    float _e742 = counter;
    float power = (1.0 - ((1.0 - (_e722 * mix((0.892 * (1.0 - (0.754 * _e730))), 0.58, night_2))) * (1.0 - ((night_2 * _e742) * 0.395))));
    vec3 _e751 = col_2;
    vec3 ambient = ((_e751 * vec3(0.148, 0.268, 0.396)) + vec3(0.012, 0.017, 0.052));
    vec3 _e762 = col_2;
    col_2 = mix(_e762, ambient, power);
    vec3 _e764 = col_2;
    float _e765 = contact(world_1);
    col_2 = (_e764 * (1.0 - (_e765 * 0.768)));
    vec2 _e771 = p_18;
    vec3 _e772 = col_2;
    vec3 _e773 = pitchInk(_e771, _e772);
    col_2 = _e773;
    float frame = length(vec2((a_5.x - 26.25), (a_5.y - 3.72)));
    vec3 _e782 = col_2;
    col_2 = (_e782 * (0.63 + (0.37 * smoothstep(0.02, 0.58, frame))));
    float _e792 = p_18.x;
    float d_9 = ((_e792 - post) - (sign(post) * 1.76));
    float _e799 = p_18.y;
    float crossing = abs((_e799 - (0.564 * d_9)));
    if ((d_9 > 0.02)) {
        local_26 = (d_9 < 3.18);
    } else {
        local_26 = false;
    }
    bool _e811 = local_26;
    if (_e811) {
        local_27 = (crossing < 3.72);
    } else {
        local_27 = false;
    }
    bool _e817 = local_27;
    if (_e817) {
        vec2 grid_1 = abs((fract(vec2((crossing * 4.167), (d_9 * 3.437))) - vec2(0.5)));
        float web = (1.0 - smoothstep(0.01, (0.13 + (0.074 * d_9)), min(grid_1.x, grid_1.y)));
        vec3 _e839 = col_2;
        float _e850 = shade_2;
        col_2 = (_e839 * (1.0 - ((((web * 0.177) * (1.0 - night_2)) * (1.0 - (0.272 * d_9))) * (1.0 - _e850))));
    }
    float shelter = ((step(26.25, a_5.x) * step(a_5.x, 28.01)) * step(a_5.y, 3.72));
    vec3 _e868 = col_2;
    return (_e868 * (1.0 - (shelter * 0.123)));
}

vec3 lastLight(vec3 pos) {
    vec3 col_3 = vec3(0.0);
    vec4 eye_1 = _group_0_binding_0_fs.eye;
    float _e11 = _group_0_binding_0_fs.projection.z;
    float _e15 = _group_0_binding_0_fs.angle.y;
    float _e23 = _group_0_binding_0_fs.angle.x;
    vec3 origin = (vec3(eye_1.x, 0.0, eye_1.y) + (_e11 * vec3((-(_e15) * eye_1.w), eye_1.z, (_e23 * eye_1.w))));
    vec3 v_5 = normalize((pos - origin));
    float a_6 = atan(v_5.x, -(v_5.z));
    float h = max(-0.1, v_5.y);
    float dist_1 = length(vec2((a_6 - 0.443), (h - 0.153)));
    float t_5 = _group_0_binding_0_fs.frame.x;
    vec2 pt_1 = vec2(((a_6 * 5.4) + (0.014 * t_5)), (16.0 * h));
    float _e56 = noise(pt_1);
    float _e61 = noise((pt_1 * 2.9));
    float _e67 = noise((pt_1 * 9.6));
    float _e73 = noise((pt_1 * 31.0));
    float n_1 = ((((_e56 * 0.5) + (_e61 * 0.32)) + (_e67 * 0.13)) + (_e73 * 0.05));
    float arch = ((h - 0.097) - ((0.16 * (a_6 - 0.443)) * (a_6 - 0.443)));
    col_3 = mix(vec3(0.91, 0.265, 0.362), vec3(0.137, 0.249, 0.646), smoothstep(0.0, 0.184, (arch + (0.053 * (n_1 - 0.5)))));
    vec3 _e105 = col_3;
    col_3 = mix(_e105, vec3(0.019, 0.108, 0.382), smoothstep(0.096, 0.439, h));
    vec3 _e114 = col_3;
    col_3 = mix(_e114, vec3(0.006, 0.045, 0.221), smoothstep(0.38, 0.82, h));
    float cover = (smoothstep(0.464, 0.534, (n_1 + (0.074 * sin(((43.0 * arch) + (2.0 * n_1)))))) * (1.0 - smoothstep(0.19, 0.41, arch)));
    vec3 bank = mix(vec3(0.92, 0.403, 0.394), vec3(0.117, 0.169, 0.493), smoothstep(0.0, 0.2, (arch + (0.31 * (n_1 - 0.41)))));
    vec3 _e158 = col_3;
    col_3 = mix(_e158, bank, (0.813 * cover));
    vec3 _e162 = col_3;
    col_3 = (_e162 + ((vec3(0.99, 0.368, 0.111) * exp((-(dist_1) * 5.8))) + (vec3(0.56, 0.31, 0.076) * exp((-43.0 * dist_1)))));
    vec2 star = (vec2(a_6, asin(h)) * 169.0);
    float _e187 = hash(floor(star));
    vec3 _e188 = col_3;
    col_3 = (_e188 + (((vec3(1.0, 0.891, 0.72) * smoothstep(0.992, 1.0, _e187)) * exp((-19.0 * dot((fract(star) - vec2(0.5)), (fract(star) - vec2(0.5)))))) * (0.61 + (0.37 * sin(((t_5 * 2.0) + (_e187 * 4200.0)))))));
    vec3 _e222 = col_3;
    return mix(_e222, vec3(1.0, 0.962, 0.658), (1.0 - smoothstep(0.014, 0.0155, dist_1)));
}

vec3 pigment(vec2 p_19) {
    float night_3 = _group_0_binding_0_fs.frame.w;
    vec2 pt_2 = clamp(p_19, vec2(0.0008), vec2(0.9992));
    if ((night_3 == 0.0)) {
        vec4 _e15 = textureLod(_group_2_binding_0_fs, vec2(pt_2), 0.0);
        return _e15.xyz;
    }
    if ((night_3 == 1.0)) {
        vec4 _e22 = textureLod(_group_2_binding_1_fs, vec2(pt_2), 0.0);
        return _e22.xyz;
    }
    vec4 _e27 = textureLod(_group_2_binding_0_fs, vec2(pt_2), 0.0);
    vec4 _e32 = textureLod(_group_2_binding_1_fs, vec2(pt_2), 0.0);
    return mix(_e27.xyz, _e32.xyz, night_3);
}

vec3 cloudLight(vec3 pos_1) {
    float _e4 = _group_0_binding_0_fs.light.w;
    if ((_e4 == -1.5)) {
        vec3 _e7 = lastLight(pos_1);
        return _e7;
    }
    vec3 d_10 = normalize(pos_1);
    float azimuth = atan(d_10.x, -(d_10.z));
    float horizon = (0.5 + (0.5 * sin(((azimuth * 4.1) + 0.7))));
    float u = ((368.0 + (428.0 * horizon)) / 2172.0);
    float v_6 = (max(2.0, (289.0 - (742.0 * d_10.y))) / 724.0);
    float moon_1 = _group_0_binding_0_fs.frame.w;
    vec3 blue = mix(vec3(0.184, 0.565, 0.882), vec3(0.059, 0.117, 0.32), moon_1);
    vec3 glow = mix(vec3(1.0, 0.843, 0.64), vec3(1.0, 0.384, 0.235), moon_1);
    vec3 _e63 = pigment(vec2(u, clamp(v_6, 0.002, 0.388)));
    vec3 sky = mix(_e63, blue, smoothstep(0.342, 0.45, d_10.y));
    vec3 horizonSky = mix(sky, glow, (0.24 * (1.0 - smoothstep(0.03, 0.2, d_10.y))));
    vec4 eye_2 = _group_0_binding_0_fs.eye;
    float _e87 = _group_0_binding_0_fs.light.w;
    vec2 anchor = ((_e87 < -2.5) ? vec2(0.0) : eye_2.xy);
    float _e98 = _group_0_binding_0_fs.projection.z;
    float _e102 = _group_0_binding_0_fs.angle.y;
    float _e110 = _group_0_binding_0_fs.angle.x;
    vec3 origin_1 = (vec3(anchor.x, 0.0, anchor.y) + (_e98 * vec3((-(_e102) * eye_2.w), eye_2.z, (_e110 * eye_2.w))));
    float separation = length((normalize((pos_1 - origin_1)) - vec3(-0.7604781, 0.48748598, -0.42898765)));
    float disc = ((1.0 - smoothstep(0.0041, 0.0052, separation)) * (1.0 - smoothstep(0.0, 0.65, moon_1)));
    return mix(horizonSky, vec3(1.18, 1.11, 0.961), disc);
}

vec3 spray(vec2 uv_3, float seed) {
    bool local_28 = false;
    bool local_29 = false;
    vec2 x_6 = ((uv_3 * 2.0) - vec2(1.0));
    vec2 q_7 = vec2(((2.54 * x_6.x) + (0.57 * x_6.y)), ((2.27 * x_6.y) - (0.29 * x_6.x)));
    vec2 cell_3 = floor((q_7 + vec2(0.5)));
    vec2 id = (cell_3 + vec2(seed));
    float _e28 = hash(id);
    float _e32 = hash((id + vec2(31.0)));
    vec2 stem = (cell_3 + (0.52 * (vec2(_e28, _e32) - vec2(0.5))));
    vec2 local_38 = (q_7 - stem);
    vec2 axis = normalize(vec2((0.34 + _e28), (_e32 - 0.44)));
    vec2 pt_3 = vec2(dot(local_38, axis), dot(local_38, vec2(-(axis.y), axis.x)));
    vec2 a_7 = (abs((pt_3 + vec2(((0.32 * pt_3.y) * (_e32 - 0.5)), (0.21 * pt_3.x)))) * vec2((0.88 + (_e32 * 0.28)), (0.71 + (_e28 * 0.57))));
    bool diag = ((0.7071 * (a_7.x + a_7.y)) > max(a_7.x, a_7.y));
    vec2 blade = (diag ? (vec2((a_7.x + a_7.y), abs((a_7.y - a_7.x))) * 0.7071) : vec2(max(a_7.x, a_7.y), min(a_7.x, a_7.y)));
    float _e122 = hash((((id + (sign(pt_3) * vec2(7.0, 23.0))) + vec2((diag ? 3.7 : 0.0))) + vec2(((a_7.x > a_7.y) ? 1.52 : 0.0))));
    float scale = (((0.54 + (0.4 * _e32)) + (0.52 * _e122)) * (1.0 - (0.54 * smoothstep(0.53, 0.98, length(x_6)))));
    vec2 wing = (blade / vec2(scale));
    float _e148 = sq((wing.x - 0.248));
    float halfWidth = ((0.074 + (0.027 * _e28)) - (1.34 * _e148));
    if ((dot(x_6, x_6) > 0.984)) {
        discard;
    }
    if (!((wing.y > halfWidth))) {
        local_28 = (_e122 < 0.095);
    } else {
        local_28 = true;
    }
    bool _e163 = local_28;
    if (_e163) {
        float stemLine = abs(((local_38.x * stem.y) - (local_38.y * stem.x)));
        if (!((dot(local_38, stem) > 0.01))) {
            local_29 = (stemLine > 0.047);
        } else {
            local_29 = true;
        }
        bool _e181 = local_29;
        if (_e181) {
            discard;
        }
        return vec3(0.11, 0.13, 0.15);
    }
    return vec3(_e32, _e122, ((0.87 * smoothstep(0.09, 0.4, wing.x)) + (0.13 * step(wing.y, 0.016))));
}

vec3 awning(vec2 uv_4, float width, vec3 dye) {
    float span_3 = max(0.001, (width * 32.0));
    vec2 ends = (vec2((uv_4.x * 32.0)) + (vec2(-0.5, 0.5) * span_3));
    vec2 wave = abs(((fract((ends * 0.5)) * 2.0) - vec2(1.0)));
    float ivory = (0.5 + (((0.5 * (wave.x - wave.y)) / span_3) * (1.0 - smoothstep(0.35, 1.0, span_3))));
    float gb = roundEven((uv_4.y * 65535.0));
    float g = floor((gb / 256.0));
    vec3 cream_1 = (vec3(255.0, g, (gb - (g * 256.0))) / vec3(255.0));
    float _e54 = clamp01_(ivory);
    return mix(dye, cream_1, _e54);
}

vec3 stone(vec3 p_20, vec3 base_2, uint kind) {
    vec2 tile = vec2(0.0);
    bool asphalt = (kind == 26u);
    bool brick = (kind == 28u);
    vec2 span_4 = (brick ? vec2(0.63, 0.3) : vec2(0.92, 0.58));
    vec2 face_1 = (brick ? vec2((p_20.x + p_20.z), p_20.y) : p_20.xz);
    tile = (face_1 / span_4);
    float _e24 = tile.x;
    float _e26 = tile.y;
    tile.x = (_e24 + (0.45 * floor(_e26)));
    vec2 _e31 = tile;
    vec2 gap_2 = abs((fract(_e31) - vec2(0.5)));
    float seam_1 = smoothstep(0.448, 0.495, max(gap_2.x, gap_2.y));
    float _e54 = noise((((p_20.xz * 39.0) + vec2(0.1)) + vec2((p_20.y * 13.0))));
    float _e59 = noise((face_1 * vec2(0.62, 1.23)));
    float _e64 = noise((face_1 * 4.64));
    float mottled = (((_e59 * 0.52) + (_e64 * 0.22)) + (0.26 * _e54));
    vec3 clay = (base_2 * (0.915 + (0.24 * mottled)));
    if (asphalt) {
        float lip = (1.0 - smoothstep(0.026, 0.223, abs((p_20.z + 26.87))));
        float lane = (p_20.x + (5.5 * smoothstep(32.0, 72.0, -(p_20.z))));
        float rim_2 = (1.0 - smoothstep(0.064, 0.115, abs((abs(lane) - 3.34))));
        float paint_1 = ((p_20.z < -27.0) ? max(lip, rim_2) : lip);
        vec3 tar = ((clay * (0.8 + (0.37 * mottled))) + vec3((0.053 * (_e54 - 0.5))));
        vec3 strip = mix(tar, vec3(0.97, 0.85, 0.65), ((0.53 * paint_1) * step(0.34, mottled)));
        float hillCar = max((abs((lane - 2.36)) - 0.69), (abs((p_20.z + 44.0)) - 1.52));
        float parked = max((abs((p_20.x - 8.0)) - 1.58), (abs(((p_20.z + 25.94) + (0.112 * (p_20.x - 8.0)))) - 0.63));
        float contact_1 = (1.0 - smoothstep(-0.2, 0.43, min(hillCar, parked)));
        return (strip * mix(vec3(1.0), vec3(0.41, 0.46, 0.52), contact_1));
    }
    vec2 _e174 = tile;
    float _e176 = hash(floor(_e174));
    return (clay * ((0.895 + (0.162 * _e176)) - (0.202 * seam_1)));
}

float trafficX(float t_1) {
    return (114.0 - (228.0 * fract(((t_1 + 14.0) / 34.0))));
}

vec3 town(Facet i_5, vec3 normal, vec2 uvWidth_1) {
    vec3 shoots = vec3(0.0);
    bool local_30 = false;
    vec3 base_3 = vec3(0.0);
    vec2 grain_2 = vec2(0.0);
    bool local_31 = false;
    bool local_32 = false;
    bool local_33 = false;
    vec3 lit = vec3(0.0);
    vec3 day_1 = vec3(0.0);
    vec3 night_1 = vec3(0.0);
    bool local_34 = false;
    bool local_35 = false;
    bool local_36 = false;
    bool local_37 = false;
    vec3 p_22 = i_5.pos;
    uint k_1 = i_5.kind;
    float moon_2 = _group_0_binding_0_fs.frame.w;
    if ((k_1 == 31u)) {
        vec3 _e11 = cloudLight(p_22);
        return _e11;
    }
    if ((k_1 == 35u)) {
        return mix(i_5.tint.xyz, vec3(0.042, 0.057, 0.078), moon_2);
    }
    if ((k_1 == 33u)) {
        vec3 _e31 = spray(i_5.uv, (i_5.tint.y * 91.0));
        shoots = _e31;
    }
    if ((k_1 == 24u)) {
        local_30 = (i_5.uv.y > 0.5);
    } else {
        local_30 = false;
    }
    bool _e41 = local_30;
    if (_e41) {
        float _e49 = noise(((p_22.xy + (0.67 * p_22.zz)) * 7.1));
        if ((_e49 < 0.44)) {
            discard;
        }
    }
    bool far_1 = (k_1 == 29u);
    float light_1 = dot(normal, vec3(-0.7604781, 0.48748598, -0.42898765));
    float _e62 = townSun((p_22 + (normal * 0.064)));
    float sun_3 = (far_1 ? 1.0 : _e62);
    float edge_8 = smoothstep(-0.22, 0.18, light_1);
    vec3 direct = vec3(1.19, 1.04, 0.834);
    vec3 fill_2 = vec3(0.601, 0.675, 0.781);
    base_3 = i_5.tint.xyz;
    if ((k_1 == 36u)) {
        vec3 _e83 = base_3;
        vec3 _e84 = awning(i_5.uv, uvWidth_1.x, _e83);
        base_3 = _e84;
    }
    grain_2 = vec2((p_22.x - (p_22.z * 0.315)), (p_22.y + (p_22.z * 0.736)));
    if ((k_1 == 20u)) {
        local_31 = (i_5.tint.w < 100.0);
    } else {
        local_31 = false;
    }
    bool _e106 = local_31;
    if (_e106) {
        local_32 = (abs(normal.x) > 0.8);
    } else {
        local_32 = false;
    }
    bool _e114 = local_32;
    if (_e114) {
        local_33 = (abs(normal.y) < 0.1);
    } else {
        local_33 = false;
    }
    bool _e122 = local_33;
    if (_e122) {
        grain_2 = p_22.zy;
    }
    vec2 _e124 = grain_2;
    float _e127 = noise((_e124 * 4.28));
    float _e136 = hash(floor(((p_22.xy * 42.0) + (p_22.zz * 21.0))));
    vec3 _e137 = base_3;
    vec3 tex = (_e137 * ((0.941 + (0.11 * _e127)) + (0.063 * (_e136 - 0.5))));
    lit = mix(fill_2, direct, (((0.25 + (0.7 * edge_8)) * sun_3) + 0.05));
    vec3 _e157 = lit;
    day_1 = (tex * _e157);
    night_1 = ((tex * vec3(0.176, 0.292, 0.523)) + vec3(0.022, 0.027, 0.047));
    float halo = ((exp((-0.097 * dot((p_22.xz - vec2(15.0, -30.0)), (p_22.xz - vec2(15.0, -30.0))))) + exp((-0.12 * dot((p_22.xz - vec2(23.0, -31.0)), (p_22.xz - vec2(23.0, -31.0)))))) + exp((-0.087 * dot((p_22.xz - vec2(-26.0, -30.0)), (p_22.xz - vec2(-26.0, -30.0))))));
    float lamps = (halo * (1.0 - smoothstep(1.0, 4.86, p_22.y)));
    float _e222 = lightPool(p_22);
    if ((k_1 == 21u)) {
        vec3 _e226 = pigment(i_5.uv);
        vec3 _e227 = base_3;
        vec3 painted = (_e226 * _e227);
        return ((painted * ((0.853 + (0.171 * sun_3)) + (0.031 * (_e136 - 0.5)))) + ((moon_2 * vec3(0.11, 0.045, 0.009)) * lamps));
    } else {
        if ((k_1 == 22u)) {
            night_1 = (vec3(1.0, 0.748, 0.285) + vec3((0.21 * _e127)));
        } else {
            if ((k_1 == 23u)) {
                float _e265 = noise(((p_22.xz * 13.0) + (p_22.yy * 1.7)));
                float _e278 = noise(vec2((((p_22.x * 48.0) + (p_22.z * 28.0)) + _e265), (p_22.y * 1.6)));
                float stripe = ((0.54 + (0.41 * _e265)) + (0.299 * _e278));
                vec3 _e286 = base_3;
                day_1 = ((_e286 * stripe) * mix(vec3(0.61, 0.678, 0.719), vec3(1.55, 1.33, 0.98), (sun_3 * edge_8)));
                vec3 _e299 = night_1;
                night_1 = (_e299 * stripe);
            } else {
                if (!((k_1 == 24u))) {
                    local_34 = (k_1 == 25u);
                } else {
                    local_34 = true;
                }
                bool _e309 = local_34;
                if (!(_e309)) {
                    local_35 = (k_1 == 33u);
                } else {
                    local_35 = true;
                }
                bool _e316 = local_35;
                if (_e316) {
                    bool twig = (k_1 == 33u);
                    bool flower_1 = (k_1 == 25u);
                    vec2 axis_1 = ((abs(normal.y) > 0.69) ? (p_22.xz + (0.34 * p_22.yy)) : (p_22.xy + (0.41 * p_22.zz)));
                    float _e338 = noise((axis_1 * 3.65));
                    float _e345 = noise(((axis_1 * vec2(8.0, 12.0)) + vec2(_e338)));
                    float _e349 = shoots.x;
                    float _e355 = shoots.y;
                    float turned = (twig ? ((0.18 + (0.5 * _e349)) + (0.32 * _e355)) : i_5.uv.x);
                    float _e366 = shoots.x;
                    float _e370 = shoots.y;
                    float _e375 = shoots.z;
                    float pigmentKey = (twig ? (((0.32 * _e366) + (0.51 * _e370)) + (0.17 * _e375)) : ((0.57 * _e338) + (0.43 * _e345)));
                    float sunshaft = smoothstep(0.58, 0.84, ((0.71 * _e338) + (0.29 * _e345)));
                    float sunlit_1 = (((0.41 * max(sun_3, (0.71 * sunshaft))) + (0.19 * turned)) + (0.4 * pigmentKey));
                    float lightWash = smoothstep(0.37, 0.72, sunlit_1);
                    float gilt = smoothstep(0.77, 0.938, sunlit_1);
                    float glint_3 = ((twig ? 0.75 : 0.28) * gilt);
                    vec3 _e409 = base_3;
                    vec3 deep_1 = ((_e409 * vec3(0.42, 0.523, 0.47)) + vec3(0.016, 0.032, 0.042));
                    vec3 _e420 = base_3;
                    vec3 open_1 = ((_e420 * vec3(1.0, 1.079, 0.838)) + vec3(0.029, 0.035, 0.027));
                    float _e440 = base_3.x;
                    float _e442 = base_3.y;
                    vec3 hue = ((_e440 > _e442) ? vec3(1.0, 0.587, 0.126) : vec3(0.99, 0.866, 0.256));
                    vec3 litLeaf = mix(mix(deep_1, open_1, (0.87 * lightWash)), hue, glint_3);
                    day_1 = (litLeaf * ((0.68 + (0.51 * pigmentKey)) + (0.06 * _e136)));
                    night_1 = (((litLeaf * vec3(0.117, 0.315, 0.425)) + vec3(0.017, 0.044, 0.092)) + (glint_3 * vec3(0.134, 0.197, 0.155)));
                    if (flower_1) {
                        vec3 _e473 = base_3;
                        day_1 = (_e473 * ((0.69 + (0.45 * sun_3)) + (0.2 * _e345)));
                    }
                } else {
                    if ((k_1 >= 26u)) {
                        local_36 = (k_1 <= 28u);
                    } else {
                        local_36 = false;
                    }
                    bool _e489 = local_36;
                    if (_e489) {
                        vec3 _e490 = base_3;
                        vec3 _e491 = stone(p_22, _e490, k_1);
                        base_3 = _e491;
                        vec3 _e492 = base_3;
                        day_1 = (_e492 * mix(vec3(0.529, 0.618, 0.751), direct, ((0.15 + (0.85 * sun_3)) * (0.28 + (0.72 * edge_8)))));
                        vec3 _e508 = base_3;
                        night_1 = ((_e508 * vec3(0.204, 0.27, 0.427)) + vec3(0.024, 0.042, 0.088));
                    }
                }
            }
        }
    }
    vec3 _e519 = night_1;
    vec3 _e525 = base_3;
    night_1 = (_e519 + ((vec3(0.851, 0.467, 0.119) * lamps) * (vec3(0.22) + (0.84 * _e525))));
    vec3 _e533 = night_1;
    vec3 _e539 = base_3;
    night_1 = (_e533 + ((vec3(0.94, 0.543, 0.192) * _e222) * (vec3(0.191) + (0.93 * _e539))));
    if ((k_1 == 26u)) {
        float _e554 = _group_0_binding_0_fs.light.w;
        local_37 = (_e554 >= -2.5);
    } else {
        local_37 = false;
    }
    bool _e558 = local_37;
    if (_e558) {
        float _e563 = _group_0_binding_0_fs.frame.x;
        float _e564 = trafficX(_e563);
        vec2 q_8 = abs((p_22.xz - vec2((_e564 + 0.16), -24.09)));
        float contact_2 = (1.0 - smoothstep(0.0, 0.27, length(max((q_8 - vec2(1.45, 0.68)), vec2(0.0)))));
        vec3 _e584 = day_1;
        day_1 = (_e584 * (1.0 - (0.63 * contact_2)));
        vec3 _e590 = night_1;
        night_1 = (_e590 * (1.0 - (0.45 * contact_2)));
    }
    if ((p_22.z > 17.5)) {
        float rim_3 = (smoothstep(0.26, 0.82, light_1) * smoothstep(0.13, 0.87, p_22.y));
        vec3 _e612 = base_3;
        day_1 = (((tex * vec3(0.519, 0.523, 0.585)) + ((_e612 * 0.224) * edge_8)) + (vec3(0.538, 0.364, 0.174) * rim_3));
        night_1 = ((tex * vec3(0.232, 0.339, 0.483)) + (vec3(0.216, 0.42, 0.58) * rim_3));
        if ((k_1 == 32u)) {
            vec3 _e636 = day_1;
            day_1 = (_e636 * (0.72 + (0.62 * smoothstep(0.08, 0.273, p_22.y))));
            vec3 _e646 = night_1;
            night_1 = (_e646 * 0.96);
        }
    }
    float air = ((0.03 + (0.29 * smoothstep(31.0, 97.0, -(p_22.z)))) + (0.37 * smoothstep(84.0, 220.0, -(p_22.z))));
    vec3 cloud = mix(vec3(0.692, 0.796, 0.852), vec3(0.15, 0.218, 0.426), moon_2);
    vec3 _e675 = day_1;
    vec3 _e676 = night_1;
    return mix(mix(_e675, _e676, moon_2), cloud, air);
}

void main() {
    Facet i = Facet(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3, _vs2fs_location4);
    bool local = false;
    bool local_1 = false;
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
    vec3 col = vec3(0.0);
    bool local_13 = false;
    bool local_14 = false;
    bool local_15 = false;
    bool local_16 = false;
    bool local_17 = false;
    bool local_18 = false;
    bool local_19 = false;
    bool local_20 = false;
    vec4 _e5 = _group_0_binding_0_fs.frame;
    vec2 uv_5 = (i.position.xy / _e5.yz);
    float _e11 = _group_0_binding_0_fs.projection.x;
    float _e17 = _group_0_binding_0_fs.frame.y;
    float ppm_4 = (((_e11 * 0.5) * _e17) * i.position.w);
    float _e25 = _group_0_binding_0_fs.light.w;
    bool walking_1 = (_e25 < -2.5);
    float _e28 = focusWeight(i, walking_1);
    uint k_2 = i.kind;
    vec3 dx_1 = dFdx(i.pos);
    vec3 dy_1 = dFdy(i.pos);
    vec2 uvWidth_2 = fwidth(i.uv);
    float moon_3 = _group_0_binding_0_fs.frame.w;
    if ((k_2 == 23u)) {
        local = (i.pos.z > 18.0);
    } else {
        local = false;
    }
    bool _e49 = local;
    if (_e49) {
        local_1 = (i.pos.y < 4.65);
    } else {
        local_1 = false;
    }
    bool _e57 = local_1;
    if (_e57) {
        discard;
    }
    float _e61 = _group_0_binding_0_fs.impact.x;
    if ((_e61 != 0.0)) {
        float _e69 = _group_0_binding_0_fs.option.y;
        local_2 = (_e69 > 0.5);
    } else {
        local_2 = false;
    }
    bool _e73 = local_2;
    if (_e73) {
        if ((k_2 == 12u)) {
            local_3 = (i.tint.w > 1.5);
        } else {
            local_3 = false;
        }
        bool _e83 = local_3;
        if (_e83) {
            local_4 = (i.pos.z > 0.0);
        } else {
            local_4 = false;
        }
        bool _e91 = local_4;
        if (_e91) {
            discard;
        }
        if ((k_2 == 0u)) {
            float _e99 = _group_0_binding_0_fs.impact.y;
            local_5 = (_e99 < 1.81);
        } else {
            local_5 = false;
        }
        bool _e103 = local_5;
        if (_e103) {
            local_6 = (i.pos.z > 3.65);
        } else {
            local_6 = false;
        }
        bool _e111 = local_6;
        if (_e111) {
            float _e119 = _group_0_binding_0_fs.impact.x;
            local_7 = ((i.pos.x * _e119) > 26.0);
        } else {
            local_7 = false;
        }
        bool _e124 = local_7;
        if (_e124) {
            discard;
        }
    }
    float _e128 = _group_0_binding_0_fs.light.w;
    if ((_e128 < -2.5)) {
        local_8 = (k_2 >= 20u);
    } else {
        local_8 = false;
    }
    bool _e136 = local_8;
    if (_e136) {
        local_9 = (k_2 != 31u);
    } else {
        local_9 = false;
    }
    bool _e142 = local_9;
    if (_e142) {
        local_10 = (k_2 != 29u);
    } else {
        local_10 = false;
    }
    bool _e148 = local_10;
    if (_e148) {
        if (!((i.pos.x < -2.5))) {
            local_11 = (i.pos.x >= 27.5);
        } else {
            local_11 = true;
        }
        bool _e161 = local_11;
        if (_e161) {
            discard;
        }
        float _e165 = _group_0_binding_0_fs.eye.x;
        float along_1 = ((_e165 + i.streetShift) - i.pos.x);
        if ((along_1 > 49.0)) {
            float _e178 = hash(floor(i.position.xy));
            local_12 = (_e178 < smoothstep(49.0, 68.0, along_1));
        } else {
            local_12 = false;
        }
        bool _e184 = local_12;
        if (_e184) {
            discard;
        }
    }
    if ((k_2 == 30u)) {
        vec2 d_11 = ((i.uv * 2.0) - vec2(1.0));
        float a_8 = (0.7 * (1.0 - smoothstep(0.03, 0.96, dot(d_11, d_11))));
        if ((a_8 < 0.005)) {
            discard;
        }
        _fs2p_location0 = vec4((i.tint.xyz * a_8), a_8);
        return;
    }
    if ((k_2 == 16u)) {
        vec4 _e210 = leather(i.pos, ppm_4);
        _fs2p_location0 = _e210;
        return;
    }
    if ((k_2 == 12u)) {
        vec4 _e213 = net(i, uvWidth_2);
        _fs2p_location0 = _e213;
        return;
    }
    if ((k_2 == 13u)) {
        vec4 _e216 = airborne(i);
        _fs2p_location0 = _e216;
        return;
    }
    if ((k_2 == 15u)) {
        vec2 xy = ((i.uv * 2.0) - vec2(1.0));
        float r2_ = dot(xy, xy);
        float light_2 = i.tint.x;
        float glow_1 = (light_2 * ((0.4 * exp((-6.0 * r2_))) + (0.45 * exp((-34.0 * r2_)))));
        float core = (smoothstep(0.03, 0.53, light_2) * (1.0 - smoothstep(0.002, 0.021, r2_)));
        vec3 hue_1 = mix(vec3(0.77, 1.0, 0.14), vec3(1.0, 0.81, 0.116), i.tint.y);
        float opacity = (core + ((glow_1 * 0.43) * (1.0 - core)));
        if ((opacity < 0.002)) {
            discard;
        }
        _fs2p_location0 = vec4(mix((hue_1 * glow_1), vec3(1.0, 1.0, 0.68), core), opacity);
        return;
    }
    col = (i.tint.xyz * mix(vec3(0.984, 0.893, 0.711), vec3(0.567, 0.679, 0.808), moon_3));
    if ((k_2 == 1u)) {
        vec3 _e292 = turf(i.pos.xz, uv_5, ppm_4);
        col = _e292;
    } else {
        if ((k_2 >= 20u)) {
            vec3 normal_1 = normalize(cross(dy_1, dx_1));
            vec3 _e297 = town(i, normal_1, uvWidth_2);
            col = _e297;
        } else {
            float _e299 = canopy(i.pos);
            vec3 _e300 = col;
            col = (_e300 * (1.0 - ((0.351 * _e299) * (1.0 - moon_3))));
            vec3 _e309 = col;
            float _e319 = noise(((i.pos.xy * 9.0) + (i.pos.zz * 7.0)));
            col = (_e309 * (0.947 + (0.053 * _e319)));
        }
    }
    float _e328 = _group_0_binding_0_fs.light.w;
    if ((_e328 == -1.5)) {
        local_13 = (k_2 == 0u);
    } else {
        local_13 = false;
    }
    bool _e336 = local_13;
    if (_e336) {
        vec3 _e341 = col;
        col = (vec3(1.0, 0.768, 0.399) * (vec3(0.8) + (0.2 * _e341)));
    }
    if ((moon_3 > 0.0)) {
        local_14 = (i.pos.z < -22.05);
    } else {
        local_14 = false;
    }
    bool _e357 = local_14;
    if (_e357) {
        float _e363 = _group_0_binding_0_fs.light.w;
        if (!((_e363 >= -2.5))) {
            if ((k_2 != 31u)) {
                local_17 = (k_2 != 29u);
            } else {
                local_17 = false;
            }
            bool _e376 = local_17;
            local_16 = _e376;
        } else {
            local_16 = true;
        }
        bool _e378 = local_16;
        local_15 = _e378;
    } else {
        local_15 = false;
    }
    bool _e380 = local_15;
    if (_e380) {
        vec4 eye_3 = _group_0_binding_0_fs.eye;
        float _e393 = _group_0_binding_0_fs.projection.z;
        float _e397 = _group_0_binding_0_fs.angle.y;
        float _e405 = _group_0_binding_0_fs.angle.x;
        vec3 origin_2 = (vec3((eye_3.x + i.streetShift), 0.0, eye_3.y) + (_e393 * vec3((-(_e397) * eye_3.w), eye_3.z, (_e405 * eye_3.w))));
        vec3 pt_4 = (origin_2 + ((i.pos - origin_2) * ((origin_2.z + 22.47) / (origin_2.z - i.pos.z))));
        float dxLamp = min(min(abs((pt_4.x + 35.8)), abs((pt_4.x + 14.27))), min(abs((pt_4.x - 4.62)), min(abs((pt_4.x - 15.93)), abs((pt_4.x - 38.71)))));
        float _e451 = sq((pt_4.y - 3.75));
        float d2_1 = ((dxLamp * dxLamp) + _e451);
        vec3 _e453 = col;
        col = (_e453 + ((moon_3 * vec3(1.0, 0.666, 0.191)) * (((0.59 * exp((-4.8 * d2_1))) + (0.216 * exp((-0.84 * d2_1)))) + (0.054 * exp((-0.147 * d2_1))))));
    }
    float _e481 = _group_0_binding_0_fs.light.w;
    if ((_e481 < -2.5)) {
        local_18 = (k_2 != 31u);
    } else {
        local_18 = false;
    }
    bool _e489 = local_18;
    if (_e489) {
        float metres = (1.0 / i.position.w);
        float air_1 = ((0.32 * smoothstep(9.0, 47.0, metres)) + (0.39 * smoothstep(39.0, 119.0, metres)));
        vec3 _e505 = col;
        col = mix(_e505, mix(vec3(0.807, 0.811, 0.703), vec3(0.111, 0.188, 0.319), moon_3), air_1);
    }
    vec2 r_2 = (uv_5 - vec2(0.5, 0.443));
    vec3 _e520 = col;
    col = (_e520 * (1.0 - (dot(r_2, r_2) * mix(0.216, 0.361, moon_3))));
    vec3 _e529 = col;
    float _e537 = hash(floor(i.position.xy));
    col = (_e529 + (vec3(0.012, 0.011, 0.009) * (_e537 - 0.5)));
    if (!(walking_1)) {
        local_19 = (k_2 == 1u);
    } else {
        local_19 = true;
    }
    bool _e548 = local_19;
    if (_e548) {
        vec3 _e549 = col;
        _fs2p_location0 = vec4(_e549, _e28);
        return;
    }
    if ((k_2 >= 20u)) {
        local_20 = (i.pos.z < -6.0);
    } else {
        local_20 = false;
    }
    bool _e560 = local_20;
    if (_e560) {
        float _e564 = _group_0_binding_0_fs.spin.w;
        if ((_e564 < 0.0)) {
            vec3 _e567 = col;
            _fs2p_location0 = vec4(_e567, 0.0);
            return;
        }
        float _e583 = _group_0_binding_0_fs.projection.y;
        float _e587 = _group_0_binding_0_fs.frame.z;
        float _e592 = _group_0_binding_0_fs.projection.z;
        float blur = ((0.27 + (0.33 * smoothstep(18.0, 76.0, -(i.pos.z)))) + (0.22 * smoothstep(80.0, 177.0, ((_e583 * _e587) / (4.0 * _e592)))));
        vec3 _e602 = col;
        _fs2p_location0 = vec4(_e602, blur);
        return;
    }
    vec3 _e604 = col;
    _fs2p_location0 = vec4(_e604, 1.0);
    return;
}

