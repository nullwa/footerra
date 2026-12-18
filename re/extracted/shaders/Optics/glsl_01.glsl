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

void main() {
    uint i = uint(gl_VertexID);
    gl_Position = vec4(((float((i & 1u)) * 4.0) - 1.0), ((float((i & 2u)) * 2.0) - 1.0), 0.0, 1.0);
    gl_Position.yz = vec2(-gl_Position.y, gl_Position.z * 2.0 - gl_Position.w);
    return;
}

