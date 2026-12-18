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

layout(location = 0) out vec4 _fs2p_location0;

vec4 readTap(vec2 uv) {
    vec4 _e4 = textureLod(_group_0_binding_1_fs, vec2(uv), 0.0);
    return _e4;
}

vec4 reduce(vec4 p_1) {
    vec4 _e4 = _group_0_binding_0_fs.frame;
    vec2 uv_1 = (p_1.xy / ceil((_e4.yz * 0.25)));
    vec4 _e12 = _group_0_binding_0_fs.frame;
    vec2 d = (vec2(1.0) / _e12.yz);
    vec2 b = vec2(d.x, -(d.y));
    vec4 _e22 = readTap((uv_1 + d));
    vec4 _e24 = readTap((uv_1 - d));
    vec4 _e27 = readTap((uv_1 + b));
    vec4 _e30 = readTap((uv_1 - b));
    return (0.25 * (((_e22 + _e24) + _e27) + _e30));
}

float separation(ivec2 pixel) {
    float depth = texelFetch(_group_1_binding_0_fs, ivec2(min(uvec2(pixel), (uvec2(textureSize(_group_1_binding_0_fs, 0).xy) - uvec2(1u)))), 0).x;
    float _e13 = _group_0_binding_0_fs.spin.w;
    float offset = (1.0 - ((0.5 * _e13) * (1.0 - depth)));
    float _e25 = _group_0_binding_0_fs.light.w;
    return clamp(((_e25 == -1.5) ? offset : abs(offset)), 0.0, 1.0);
}

void main() {
    vec4 p = gl_FragCoord;
    vec4 _e4 = _group_0_binding_0_fs.frame;
    vec4 _e9 = _group_0_binding_0_fs.frame;
    ivec2 pixel_1 = ivec2(((p.xy * _e4.yz) / ceil((_e9.yz * 0.25))));
    vec4 _e16 = reduce(p);
    float _e18 = separation(pixel_1);
    _fs2p_location0 = vec4(_e16.xyz, _e18);
    return;
}

