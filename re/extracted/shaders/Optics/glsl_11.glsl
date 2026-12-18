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

vec4 nearDisc(vec2 uv_2, vec2 d_1, vec4 center) {
    vec4 _e7 = disc(uv_2, (d_1 * 0.42));
    vec4 _e13 = disc(uv_2, (d_1 * 0.85));
    vec4 _e17 = disc(uv_2, (d_1 * 1.38));
    return (((((center * 1.75) + (_e7 * 1.35)) + _e13) + (_e17 * 0.55)) / vec4(19.15));
}

void main() {
    vec4 p = gl_FragCoord;
    vec4 _e4 = _group_0_binding_0_fs.frame;
    vec2 uv_3 = (p.xy / _e4.yz);
    bool high = (uv_3.y < 0.49);
    float _e16 = _group_0_binding_0_fs.frame.z;
    vec4 _e21 = _group_0_binding_0_fs.frame;
    vec2 d_2 = (vec2(((high ? 0.0032 : 0.0052) * _e16)) / _e21.yz);
    vec4 a_1 = _group_0_binding_0_fs.angle;
    vec4 eye = _group_0_binding_0_fs.eye;
    vec4 lens = _group_0_binding_0_fs.projection;
    vec4 _e35 = _group_0_binding_0_fs.ball;
    float dx = dot((_e35.xz - eye.xy), a_1.xy);
    vec4 _e43 = _group_0_binding_0_fs.ball;
    float dz = dot((_e43.xz - eye.xy), vec2(-(a_1.y), a_1.x));
    float _e56 = _group_0_binding_0_fs.ball.y;
    float up = ((eye.w * _e56) - (eye.z * dz));
    float _e69 = _group_0_binding_0_fs.ball.y;
    float depth = max(1.0, ((lens.z - (eye.w * dz)) - (eye.z * _e69)));
    vec2 ball = (vec2(0.5) + (0.5 * vec2(((((dx * a_1.z) - (up * a_1.w)) * lens.x) / depth), (((-(((up * a_1.z) + (dx * a_1.w))) * lens.y) / depth) - lens.w))));
    float _e103 = _group_0_binding_0_fs.frame.y;
    float _e107 = _group_0_binding_0_fs.frame.z;
    float distance_ = length(((uv_3 - ball) * vec2((_e103 / _e107), 1.0)));
    float weight = ((high ? 1.0 : smoothstep(0.5, 0.637, uv_3.y)) * smoothstep(0.042, 0.119, distance_));
    if ((weight <= 0.0)) {
        _fs2p_location0 = vec4(0.0);
        return;
    }
    vec4 _e127 = readTap(uv_3);
    vec4 _e128 = nearDisc(uv_3, d_2, _e127);
    _fs2p_location0 = (_e128 * weight);
    return;
}

