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

vec4 irisTap(vec3 rgb, float weight) {
    float brightness = dot(rgb, vec3(0.298, 0.601, 0.101));
    float hot = smoothstep(0.525, 0.984, brightness);
    return (vec4((rgb * (1.0 + ((hot * 0.115) * weight))), 1.0) * (1.0 + (((hot * hot) * weight) * 4.7)));
}

void main() {
    vec4 p = gl_FragCoord;
    float radius = 0.0;
    float separationAtCentre = 0.0;
    vec4 total = vec4(0.0);
    vec2 v = vec2(0.957826, 0.287348);
    int i = 1;
    vec4 _e4 = _group_0_binding_0_fs.frame;
    vec2 uv_2 = (p.xy / ceil((_e4.yz * 0.25)));
    vec4 _e10 = readTap(uv_2);
    float _e11 = pull();
    float _e15 = _group_0_binding_0_fs.frame.z;
    float _e19 = _group_0_binding_0_fs.frame.y;
    float tall = min(_e15, (_e19 * 1.29));
    float full = mix((0.0016 + (0.0087 * _e10.w)), (0.024 + (0.026 * _e10.w)), _e11);
    float _e37 = _group_0_binding_0_fs.projection.z;
    bool insert = (_e37 < 9.0);
    float _e40 = groundDefocus(uv_2);
    float falloff = mix(smoothstep(0.044, 0.748, _e40), clamp((1.46 * _e40), 0.0, 1.0), 0.4);
    float _e54 = _group_0_binding_0_fs.spin.w;
    bool celebrating = (_e54 > 0.0);
    float _e66 = _group_0_binding_0_fs.light.w;
    radius = ((_e66 < -2.5) ? (0.0058 * _e10.w) : (full * (insert ? 1.0 : falloff)));
    separationAtCentre = _e10.w;
    if (celebrating) {
        if ((_e10.w < 0.117)) {
            vec4 _e78 = _group_0_binding_0_fs.frame;
            vec2 d = (vec2(1.0) / ceil((_e78.yz * 0.25)));
            vec2 b = vec2(d.x, -(d.y));
            vec4 _e91 = readTap((uv_2 + d));
            vec4 _e94 = readTap((uv_2 - d));
            vec4 _e98 = readTap((uv_2 + b));
            vec4 _e101 = readTap((uv_2 - b));
            float far = max(max(_e91.w, _e94.w), max(_e98.w, _e101.w));
            separationAtCentre = max(_e10.w, (far * (1.0 - smoothstep(0.034, 0.117, _e10.w))));
        }
        float _e116 = separationAtCentre;
        radius = ((0.048 * _e11) * smoothstep(0.018, 0.66, _e116));
        float _e124 = _group_0_binding_0_fs.light.w;
        if ((_e124 == -1.5)) {
            float _e127 = separationAtCentre;
            radius = (0.0036 * _e127);
        }
    }
    float _e130 = radius;
    vec4 _e134 = _group_0_binding_0_fs.frame;
    vec2 pupil = (vec2((_e130 * tall)) / _e134.yz);
    float weight_1 = (0.22 + (0.78 * _e11));
    float _e142 = separationAtCentre;
    float near = min(0.17, (0.32 * _e142));
    vec4 _e148 = irisTap(_e10.xyz, weight_1);
    total = _e148;
    float _e150 = radius;
    if ((_e150 == 0.0)) {
        vec4 _e153 = total;
        float _e156 = total.w;
        _fs2p_location0 = vec4((_e153.xyz / vec3(_e156)), 0.0);
        return;
    }
    int n = ((_e11 > 0.12) ? 65 : 14);
    bool loop_init = true;
    while(true) {
        if (!loop_init) {
            int _e215 = i;
            i = (_e215 + 1);
        }
        loop_init = false;
        int _e172 = i;
        if ((_e172 <= n)) {
        } else {
            break;
        }
        {
            float _e175 = v.x;
            float _e179 = v.y;
            float _e184 = v.x;
            float _e188 = v.y;
            v = vec2(((-0.7373689 * _e175) - (0.6754903 * _e179)), ((0.6754903 * _e184) - (0.7373689 * _e188)));
            vec2 _e193 = v;
            int _e195 = i;
            vec4 _e202 = readTap((uv_2 + ((_e193 * pupil) * sqrt((float(_e195) / float(n))))));
            float coverage = (celebrating ? smoothstep(near, (near + 0.045), _e202.w) : 1.0);
            vec4 _e209 = total;
            vec4 _e211 = irisTap(_e202.xyz, weight_1);
            total = (_e209 + (_e211 * coverage));
        }
    }
    vec4 _e217 = total;
    float _e220 = total.w;
    vec3 rgb_1 = (_e217.xyz / vec3(_e220));
    float _e223 = radius;
    _fs2p_location0 = vec4(rgb_1, (_e223 * 16.0));
    return;
}

