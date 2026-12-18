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

float4 disc(float2 uv, float2 d)
{
    float2 _46 = float2(0.866025388240814208984375f, 0.5f) * d;
    float2 _50 = float2(-_46.x, _46.y);
    float2 _52 = float2(0.0f, d.y);
    return ((((readTap(uv + _46) + readTap(uv - _46)) + readTap(uv + _50)) + readTap(uv - _50)) + readTap(uv + _52)) + readTap(uv - _52);
}

void frag_main()
{
    float2 _599 = gl_FragCoord.xy / ceil(view_1_m0.frame.yz * 0.25f);
    float _603 = max(4.0f, 0.0062000001780688762664794921875f * view_1_m0.frame.z);
    float2 _608 = float2(_603, _603) / view_1_m0.frame.yz;
    _581 = (((disc(_599, _608) * 2.0f) + disc(_599, _608 * 2.4100000858306884765625f)) + (readTap(_599) * 2.0f)) * 0.0500000007450580596923828125f;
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
