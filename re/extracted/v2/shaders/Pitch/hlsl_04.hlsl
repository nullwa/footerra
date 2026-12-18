struct Lens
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
    float4 marks[4];
    float4 footprint;
    float4 contacts;
};

struct Facet
{
    float4 position;
    float3 pos;
    float2 uv;
    uint kind;
    float4 tint;
    float streetShift;
};

static float4 gl_Position;
static float3 position;
static float4 _packed;

struct SPIRV_Cross_Input
{
    float3 position : TEXCOORD0;
    float4 _packed : TEXCOORD2;
};

struct SPIRV_Cross_Output
{
    float4 gl_Position : SV_Position;
};

float2 sunTown(float3 p)
{
    return (((p.xz + (float2(1.559999942779541015625f, 0.87999999523162841796875f) * p.y)) + float2(0.0f, 19.0f)) / float2(120.0f, 80.0f)) + float2(0.5f, 0.5f);
}

void vert_main()
{
    bool _1026 = false;
    float2 _1030 = sunTown(position);
    float _1033 = round(_packed.w * 255.0f);
    if (_1033 > 28.5f)
    {
        _1026 = _1033 < 100.0f;
    }
    else
    {
        _1026 = false;
    }
    gl_Position = float4((_1030.x * 2.0f) - 1.0f, 1.0f - (_1030.y * 2.0f), _1026 ? 1.2000000476837158203125f : (0.98500001430511474609375f - (0.0419999994337558746337890625f * position.y)), 1.0f);
}

SPIRV_Cross_Output main(SPIRV_Cross_Input stage_input)
{
    position = stage_input.position;
    _packed = stage_input._packed;
    vert_main();
    SPIRV_Cross_Output stage_output;
    stage_output.gl_Position = gl_Position;
    return stage_output;
}
