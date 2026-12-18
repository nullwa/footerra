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
Texture2D<float4> sceneDepth : register(t2);

static float4 gl_FragCoord;
static float4 _613;

struct SPIRV_Cross_Input
{
    float4 gl_FragCoord : SV_Position;
};

struct SPIRV_Cross_Output
{
    float4 _613 : SV_Target0;
};

uint2 spvTextureSize(Texture2D<float4> Tex, uint Level, out uint Param)
{
    uint2 ret;
    Tex.GetDimensions(Level, ret.x, ret.y, Param);
    return ret;
}

float4 readTap(float2 uv)
{
    return layer.SampleLevel(linearTap, uv, 0.0f);
}

float4 reduce(float4 p)
{
    float2 _93 = p.xy / ceil(view_1_m0.frame.yz * 0.25f);
    float2 _97 = float2(1.0f, 1.0f) / view_1_m0.frame.yz;
    float2 _101 = float2(_97.x, -_97.y);
    return (((readTap(_93 + _97) + readTap(_93 - _97)) + readTap(_93 + _101)) + readTap(_93 - _101)) * 0.25f;
}

float separation(int2 pixel)
{
    int _123;
    spvTextureSize(sceneDepth, 0u, _123);
    int _126 = int(min(uint(0), uint(int(_123) - 1)));
    uint _127_dummy_parameter;
    float _141 = 1.0f - ((0.5f * view_1_m0.spin.w) * (1.0f - sceneDepth.Load(int3(int2(min(uint2(pixel), uint2(int2(spvTextureSize(sceneDepth, uint(_126), _127_dummy_parameter)) - int2(1, 1)))), _126)).x));
    return clamp((view_1_m0.light.w == (-1.5f)) ? _141 : abs(_141), 0.0f, 1.0f);
}

void frag_main()
{
    _613 = float4(reduce(gl_FragCoord).xyz, separation(int2(clamp((gl_FragCoord.xy * view_1_m0.frame.yz) / ceil(view_1_m0.frame.yz * 0.25f), float2(-2147483648.0f, -2147483648.0f), float2(2147483520.0f, 2147483520.0f)))));
}

SPIRV_Cross_Output main(SPIRV_Cross_Input stage_input)
{
    gl_FragCoord = stage_input.gl_FragCoord;
    gl_FragCoord.w = 1.0 / gl_FragCoord.w;
    frag_main();
    SPIRV_Cross_Output stage_output;
    stage_output._613 = _613;
    return stage_output;
}
