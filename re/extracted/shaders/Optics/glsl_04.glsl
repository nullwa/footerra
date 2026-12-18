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

vec3 gleam(vec2 uv_1) {
    bool local = false;
    vec4 _e1 = readTap(uv_1);
    float _e5 = _group_0_binding_0_fs.spin.w;
    if ((_e5 < 0.0)) {
        local = (_e1.w > 0.01);
    } else {
        local = false;
    }
    bool _e14 = local;
    if (_e14) {
        return vec3(0.0);
    }
    vec3 c = _e1.xyz;
    float l = dot(c, vec3(0.36, 0.54, 0.1));
    float _e26 = _group_0_binding_0_fs.frame.w;
    return (c * smoothstep((0.65 - (0.19 * _e26)), 1.0, l));
}

void main() {
    vec4 p = gl_FragCoord;
    vec4 _e4 = _group_0_binding_0_fs.frame;
    vec2 uv_2 = (p.xy / ceil((_e4.yz * 0.25)));
    vec4 _e12 = _group_0_binding_0_fs.frame;
    vec2 d = (vec2(1.0) / _e12.yz);
    vec2 b = vec2(d.x, -(d.y));
    vec3 _e22 = gleam((uv_2 + d));
    vec3 _e24 = gleam((uv_2 - d));
    vec3 _e27 = gleam((uv_2 + b));
    vec3 _e30 = gleam((uv_2 - b));
    _fs2p_location0 = vec4((0.25 * (((_e22 + _e24) + _e27) + _e30)), 1.0);
    return;
}

