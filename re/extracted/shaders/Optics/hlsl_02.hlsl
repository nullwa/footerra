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

cbuffer view : register(b0)
{
    View view_1_m0 : packoffset(c0);
};

Texture2D<float4> layer : register(t0);
SamplerState linearTap : register(s0);

static float4 gl_FragCoord;
static float4 _581;

struct SPIRV_Cross_Input
{
    float4 gl_FragCoord : SV_Position;
};

struct SPIRV_Cross_Output
{
    float4 _581 : SV_Target0;
};

float4 readTap(float2 uv)
{
    return layer.SampleLevel(linearTap, uv, 0.0f);
}

float4 reduce(float4 p)
{
    float2 _91 = p.xy / ceil(view_1_m0.frame.yz * 0.25f);
    float2 _95 = float2(1.0f, 1.0f) / view_1_m0.frame.yz;
    float2 _99 = float2(_95.x, -_95.y);
    return (((readTap(_91 + _95) + readTap(_91 - _95)) + readTap(_91 + _99)) + readTap(_91 - _99)) * 0.25f;
}

void frag_main()
{
    _581 = reduce(gl_FragCoord);
}

SPIRV_Cross_Output main(SPIRV_Cross_Input stage_input)
{
    gl_FragCoord = stage_input.gl_FragCoord;
    gl_FragCoord.w = 1.0 / gl_FragCoord.w;
    frag_main();
    SPIRV_Cross_Output stage_output;
    stage_output._581 = _581;
    return stage_output;
}
