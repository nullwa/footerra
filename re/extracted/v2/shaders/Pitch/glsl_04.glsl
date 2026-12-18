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

layout(location = 0) in vec3 _p2vs_location0;
layout(location = 2) in vec4 _p2vs_location2;

vec2 sunTown(vec3 p) {
    return ((((p.xz + (vec2(1.56, 0.88) * p.y)) + vec2(0.0, 19.0)) / vec2(120.0, 80.0)) + vec2(0.5));
}

void main() {
    vec3 position = _p2vs_location0;
    vec4 packed_ = _p2vs_location2;
    bool local = false;
    vec2 _e2 = sunTown(position);
    float tag = roundEven((packed_.w * 255.0));
    if ((tag > 28.5)) {
        local = (tag < 100.0);
    } else {
        local = false;
    }
    bool _e19 = local;
    float z = (_e19 ? 1.2 : (0.985 - (0.042 * position.y)));
    gl_Position = vec4(((_e2.x * 2.0) - 1.0), (1.0 - (_e2.y * 2.0)), z, 1.0);
    gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
    return;
}

