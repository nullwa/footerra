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

layout(location = 0) out vec4 _fs2p_location0;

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

void main() {
    vec4 p = gl_FragCoord;
    vec4 _e4 = _group_0_binding_0_fs.frame;
    vec2 uv_2 = (p.xy / ceil((_e4.yz * 0.25)));
    float _e13 = _group_0_binding_0_fs.frame.z;
    vec4 _e20 = _group_0_binding_0_fs.frame;
    vec2 d_1 = (vec2(max(4.0, (0.0062 * _e13))) / _e20.yz);
    vec4 _e24 = disc(uv_2, d_1);
    vec4 _e29 = disc(uv_2, (d_1 * 2.41));
    vec4 _e31 = readTap(uv_2);
    _fs2p_location0 = ((((_e24 * 2.0) + _e29) + (_e31 * 2.0)) * 0.05);
    return;
}

