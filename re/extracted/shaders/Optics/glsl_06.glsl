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

float groundDefocus(vec2 uv_1) {
    vec4 projection = _group_0_binding_0_fs.projection;
    vec2 ray = (vec2(((uv_1.x * 2.0) - 1.0), ((1.0 - (uv_1.y * 2.0)) - projection.w)) / projection.xy);
    float _e22 = _group_0_binding_0_fs.angle.w;
    float _e27 = _group_0_binding_0_fs.angle.z;
    float height = dot(ray, vec2(-(_e22), _e27));
    float _e33 = _group_0_binding_0_fs.eye.w;
    float _e38 = _group_0_binding_0_fs.eye.z;
    return ((height * _e33) / max(0.001, _e38));
}

void main() {
    vec4 p = gl_FragCoord;
    vec4 _e4 = _group_0_binding_0_fs.frame;
    vec2 uv_2 = (p.xy / _e4.yz);
    float _e10 = _group_0_binding_0_fs.light.w;
    if ((_e10 < -2.5)) {
        vec4 _e13 = readTap(uv_2);
        float focus = (1.0 - smoothstep(0.115, 0.419, _e13.w));
        _fs2p_location0 = vec4((_e13.xyz * focus), focus);
        return;
    }
    float _e23 = groundDefocus(uv_2);
    float fade = (1.0 - smoothstep(0.045, 0.225, _e23));
    if ((fade <= 0.0)) {
        _fs2p_location0 = vec4(0.0);
        return;
    }
    vec4 _e33 = readTap(uv_2);
    _fs2p_location0 = vec4((_e33.xyz * fade), fade);
    return;
}

