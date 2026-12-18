struct View
{
    float4 eye;
    float4 projection;
    float4 frame;
    float4 impact;
    float4 angle;
    float4 light;
    float4 ball;
    float4 boots[16];
    float4 option;
    float4 spin;
};

static float4 gl_Position;
static int gl_VertexIndex;
struct SPIRV_Cross_Input
{
    uint gl_VertexIndex : SV_VertexID;
};

struct SPIRV_Cross_Output
{
    float4 gl_Position : SV_Position;
};

void vert_main()
{
    gl_Position = float4((float(uint(gl_VertexIndex) & 1u) * 4.0f) - 1.0f, (float(uint(gl_VertexIndex) & 2u) * 2.0f) - 1.0f, 0.0f, 1.0f);
}

SPIRV_Cross_Output main(SPIRV_Cross_Input stage_input)
{
    gl_VertexIndex = int(stage_input.gl_VertexIndex);
    vert_main();
    SPIRV_Cross_Output stage_output;
    stage_output.gl_Position = gl_Position;
    return stage_output;
}
