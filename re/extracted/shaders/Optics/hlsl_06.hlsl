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

float groundDefocus(float2 uv)
{
    return (dot(float2((uv.x * 2.0f) - 1.0f, (1.0f - (uv.y * 2.0f)) - view_1_m0.projection.w) / view_1_m0.projection.xy, float2(-view_1_m0.angle.w, view_1_m0.angle.z)) * view_1_m0.eye.w) / max(0.001000000047497451305389404296875f, view_1_m0.eye.z);
}

void frag_main()
{
    float2 _598 = gl_FragCoord.xy / view_1_m0.frame.yz;
    if (view_1_m0.light.w < (-2.5f))
    {
        float4 _604 = readTap(_598);
        float _607 = 1.0f - smoothstep(0.115000002086162567138671875f, 0.4189999997615814208984375f, _604.w);
        _581 = float4(_604.xyz * _607, _607);
        return;
    }
    float _613 = 1.0f - smoothstep(0.04500000178813934326171875f, 0.2249999940395355224609375f, groundDefocus(_598));
    if (_613 <= 0.0f)
    {
        _581 = float4(0.0f, 0.0f, 0.0f, 0.0f);
        return;
    }
    _581 = float4(readTap(_598).xyz * _613, _613);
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
