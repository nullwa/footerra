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

float3 gleam(float2 uv)
{
    bool _128 = false;
    float4 _132 = readTap(uv);
    if (view_1_m0.spin.w < 0.0f)
    {
        _128 = _132.w > 0.00999999977648258209228515625f;
    }
    else
    {
        _128 = false;
    }
    if (_128)
    {
        return float3(0.0f, 0.0f, 0.0f);
    }
    float3 _147 = _132.xyz;
    return _147 * smoothstep(0.64999997615814208984375f - (0.189999997615814208984375f * view_1_m0.frame.w), 1.0f, dot(_147, float3(0.36000001430511474609375f, 0.540000021457672119140625f, 0.100000001490116119384765625f)));
}

void frag_main()
{
    float2 _595 = gl_FragCoord.xy / ceil(view_1_m0.frame.yz * 0.25f);
    float2 _599 = float2(1.0f, 1.0f) / view_1_m0.frame.yz;
    float2 _603 = float2(_599.x, -_599.y);
    _581 = float4((((gleam(_595 + _599) + gleam(_595 - _599)) + gleam(_595 + _603)) + gleam(_595 - _603)) * 0.25f, 1.0f);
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
