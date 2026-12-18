#version 300 es

precision highp float;
precision highp int;

struct View {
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
};
layout(std140) uniform View_block_0Fragment { View _group_0_binding_0_fs; };

uniform highp sampler2D _group_0_binding_1_fs;

uniform highp sampler2D _group_1_binding_0_fs;

uniform highp sampler2D _group_1_binding_1_fs;

layout(location = 0) out vec4 _fs2p_location0;

float separation(ivec2 pixel) {
    float depth = texelFetch(_group_1_binding_0_fs, ivec2(min(uvec2(pixel), (uvec2(textureSize(_group_1_binding_0_fs, 0).xy) - uvec2(1u)))), 0).x;
    float _e13 = _group_0_binding_0_fs.spin.w;
    float offset = (1.0 - ((0.5 * _e13) * (1.0 - depth)));
    float _e25 = _group_0_binding_0_fs.light.w;
    return clamp(((_e25 == -1.5) ? offset : abs(offset)), 0.0, 1.0);
}

vec4 readTap(vec2 uv) {
    vec4 _e4 = textureLod(_group_0_binding_1_fs, vec2(uv), 0.0);
    return _e4;
}

vec4 disc(vec2 uv_1, vec2 d) {
    vec2 a = (vec2(0.8660254, 0.5) * d);
    vec2 b = vec2(-(a.x), a.y);
    vec2 c = vec2(0.0, d.y);
    vec4 _e14 = readTap((uv_1 + a));
    vec4 _e16 = readTap((uv_1 - a));
    vec4 _e19 = readTap((uv_1 + b));
    vec4 _e22 = readTap((uv_1 - b));
    vec4 _e25 = readTap((uv_1 + c));
    vec4 _e28 = readTap((uv_1 - c));
    return (((((_e14 + _e16) + _e19) + _e22) + _e25) + _e28);
}

vec4 nearDisc(vec2 uv_2, vec2 d_1, vec4 center) {
    vec4 _e7 = disc(uv_2, (d_1 * 0.42));
    vec4 _e13 = disc(uv_2, (d_1 * 0.85));
    vec4 _e17 = disc(uv_2, (d_1 * 1.38));
    return (((((center * 1.75) + (_e7 * 1.35)) + _e13) + (_e17 * 0.55)) / vec4(19.15));
}

float pull() {
    float _e3 = _group_0_binding_0_fs.light.w;
    if ((_e3 == -1.5)) {
        return 0.0;
    }
    float _e10 = _group_0_binding_0_fs.projection.y;
    float _e16 = _group_0_binding_0_fs.projection.z;
    float zoom = ((0.5 * _e10) / _e16);
    float _e21 = _group_0_binding_0_fs.ball.y;
    bool studio = (_e21 < -4.0);
    float _e27 = _group_0_binding_0_fs.impact.x;
    float _e32 = _group_0_binding_0_fs.spin.w;
    float goal = max(abs(_e27), ((_e32 > 0.0) ? 1.0 : 0.0));
    return (studio ? 0.89 : (goal * smoothstep(0.109, 0.218, zoom)));
}

float groundDefocus(vec2 uv_3) {
    vec4 projection = _group_0_binding_0_fs.projection;
    vec2 ray = (vec2(((uv_3.x * 2.0) - 1.0), ((1.0 - (uv_3.y * 2.0)) - projection.w)) / projection.xy);
    float _e22 = _group_0_binding_0_fs.angle.w;
    float _e27 = _group_0_binding_0_fs.angle.z;
    float height = dot(ray, vec2(-(_e22), _e27));
    float _e33 = _group_0_binding_0_fs.eye.w;
    float _e38 = _group_0_binding_0_fs.eye.z;
    return ((height * _e33) / max(0.001, _e38));
}

float apertureGhost(vec2 pt, float scale) {
    vec2 q = (pt / vec2(scale));
    float r = dot(q, q);
    return (((1.0 - smoothstep(0.84, 1.15, r)) * (0.49 + (0.53 * r))) + (0.25 * exp((-(r) * 1.45))));
}

vec3 embers(vec2 point, float seed, float phase) {
    vec2 base = floor(point);
    vec3 a_1 = fract((vec3((base.xyx + vec3(seed))) * vec3(0.1031, 0.103, 0.0973)));
    vec3 b_1 = (a_1 + vec3(dot(a_1, (a_1.yzx + vec3(33.33)))));
    vec3 h = fract(((b_1.xxy + b_1.yxx) * b_1.zyx));
    vec2 pivot = (vec2(0.24) + (0.52 * h.xy));
    vec2 offset_1 = (fract(point) - pivot);
    float r_1 = (0.039 + ((0.171 * h.z) * h.z));
    vec3 color = mix(vec3(0.89, 0.98, 1.0), vec3(1.0, 0.584, 0.145), smoothstep(0.1, 0.4, h.x));
    float spark = (0.5 + (0.5 * sin(((2.94 * phase) + (h.x * 25.0)))));
    float light = ((0.093 + (0.238 * spark)) * smoothstep(0.27, 0.61, fract((h.y * 19.38))));
    float _e79 = apertureGhost(offset_1, r_1);
    return ((color * light) * _e79);
}

vec3 highlightsInAir(vec2 uv_4) {
    vec3 glow = vec3(0.0);
    float time = _group_0_binding_0_fs.frame.x;
    float _e11 = _group_0_binding_0_fs.frame.y;
    float _e15 = _group_0_binding_0_fs.frame.z;
    vec2 pos = ((uv_4 - vec2(0.5)) * vec2((_e11 / _e15), 1.0));
    float _e23 = _group_0_binding_0_fs.angle.y;
    float _e29 = _group_0_binding_0_fs.eye.x;
    float _e36 = _group_0_binding_0_fs.angle.w;
    vec2 offset_2 = vec2(((_e23 * 0.57) + (_e29 * 0.021)), (_e36 * pos.x));
    vec2 field = (pos + offset_2);
    vec3 _e49 = embers(((field * 4.25) + (vec2(-0.105, 0.173) * time)), 13.0, time);
    glow = _e49;
    vec3 _e51 = glow;
    vec3 _e60 = embers(((field * 7.85) + (vec2(0.204, 0.222) * time)), 27.0, time);
    glow = (_e51 + (_e60 * 0.78));
    vec3 _e64 = glow;
    return _e64;
}

vec4 developed(vec4 p_1) {
    bool local = false;
    vec3 rgb = vec3(0.0);
    vec4 _e4 = _group_0_binding_0_fs.frame;
    vec2 uv_5 = (p_1.xy / _e4.yz);
    vec4 _e7 = readTap(uv_5);
    float _e11 = _group_0_binding_0_fs.spin.w;
    if ((_e11 < 0.0)) {
        local = (_e7.w > 0.01);
    } else {
        local = false;
    }
    bool _e20 = local;
    if (_e20) {
        if ((_e7.w > 0.995)) {
            return vec4(_e7.xyz, 1.0);
        }
        float _e30 = _group_0_binding_0_fs.frame.z;
        vec4 _e42 = _group_0_binding_0_fs.frame;
        vec2 d_2 = (vec2((((0.0052 * _e30) * (1.0 - _e7.w)) / 0.95)) / _e42.yz);
        vec4 _e45 = nearDisc(uv_5, d_2, _e7);
        return vec4(_e45.xyz, 1.0);
    }
    float _e49 = pull();
    float _e56 = _group_0_binding_0_fs.frame.z;
    float _e60 = _group_0_binding_0_fs.frame.y;
    float radius = ((_e7.w * 0.0625) * min(_e56, (_e60 * 1.29)));
    rgb = _e7.xyz;
    if ((_e49 > 0.025)) {
        vec4 _e73 = _group_0_binding_0_fs.frame;
        vec4 _e77 = disc(uv_5, (vec2((radius * 0.163)) / _e73.yz));
        rgb = ((_e77.xyz + _e7.xyz) / vec3(7.0));
        float _e84 = groundDefocus(uv_5);
        float _e91 = _group_0_binding_0_fs.projection.z;
        float air = ((_e91 < 9.0) ? 1.0 : smoothstep(0.17, 0.69, _e84));
        vec3 _e96 = highlightsInAir(uv_5);
        vec3 glow_1 = ((_e96 * _e49) * air);
        vec3 _e99 = rgb;
        vec3 _e100 = rgb;
        rgb = (_e99 + (glow_1 * (vec3(1.0) - (0.43 * _e100))));
    }
    vec3 _e108 = rgb;
    vec3 shine = max((_e108 - vec3(0.71, 0.645, 0.51)), vec3(0.0));
    float grain = (fract((52.982 * fract(dot(floor(p_1.xy), vec2(0.06711, 0.00584))))) - 0.5);
    vec3 _e129 = rgb;
    return vec4(((_e129 + (shine * vec3(0.17, 0.122, 0.063))) + vec3((grain * 0.005))), 1.0);
}

void main() {
    vec4 p = gl_FragCoord;
    ivec2 pixel_1 = ivec2(p.xy);
    vec4 _e11 = texelFetch(_group_1_binding_1_fs, ivec2(min(uvec2(pixel_1), (uvec2(textureSize(_group_1_binding_1_fs, 0).xy) - uvec2(1u)))), 0);
    vec3 original = _e11.xyz;
    float _e13 = separation(pixel_1);
    float _e23 = _group_0_binding_0_fs.light.w;
    float fade = ((_e23 == -1.5) ? smoothstep(0.135, 0.81, _e13) : smoothstep(0.032, 0.108, _e13));
    if ((fade <= 0.0)) {
        _fs2p_location0 = vec4(original, 1.0);
        return;
    }
    vec4 _e31 = developed(p);
    _fs2p_location0 = vec4(mix(original, _e31.xyz, fade), 1.0);
    return;
}

