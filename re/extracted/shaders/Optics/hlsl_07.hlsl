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

float pull()
{
    if (view_1_m0.light.w == (-1.5f))
    {
        return 0.0f;
    }
    return (view_1_m0.ball.y < (-4.0f)) ? 0.88999998569488525390625f : (max(abs(view_1_m0.impact.x), float(view_1_m0.spin.w > 0.0f)) * smoothstep(0.1089999973773956298828125f, 0.217999994754791259765625f, (0.5f * view_1_m0.projection.y) / view_1_m0.projection.z));
}

float groundDefocus(float2 uv)
{
    return (dot(float2((uv.x * 2.0f) - 1.0f, (1.0f - (uv.y * 2.0f)) - view_1_m0.projection.w) / view_1_m0.projection.xy, float2(-view_1_m0.angle.w, view_1_m0.angle.z)) * view_1_m0.eye.w) / max(0.001000000047497451305389404296875f, view_1_m0.eye.z);
}

float4 irisTap(float3 rgb, float weight)
{
    float _244 = smoothstep(0.52499997615814208984375f, 0.984000027179718017578125f, dot(rgb, float3(0.2980000078678131103515625f, 0.601000010967254638671875f, 0.101000003516674041748046875f)));
    return float4(rgb * (1.0f + ((_244 * 0.115000002086162567138671875f) * weight)), 1.0f) * (1.0f + (((_244 * _244) * weight) * 4.69999980926513671875f));
}

void frag_main()
{
    int i = 1;
    float separationAtCentre = 0.0f;
    float2 v = float2(0.95782601833343505859375f, 0.2873480021953582763671875f);
    float radius = 0.0f;
    float4 total = float4(0.0f, 0.0f, 0.0f, 0.0f);
    uint2 loop_bound = uint2(4294967295u, 4294967295u);
    float2 _636 = gl_FragCoord.xy / ceil(view_1_m0.frame.yz * 0.25f);
    float4 _637 = readTap(_636);
    float _638 = pull();
    float _655 = groundDefocus(_636);
    bool _662 = view_1_m0.spin.w > 0.0f;
    radius = (view_1_m0.light.w < (-2.5f)) ? (0.0057999999262392520904541015625f * _637.w) : (lerp(0.001599999959580600261688232421875f + (0.00870000012218952178955078125f * _637.w), 0.0240000002086162567138671875f + (0.026000000536441802978515625f * _637.w), _638) * ((view_1_m0.projection.z < 9.0f) ? 1.0f : lerp(smoothstep(0.0439999997615814208984375f, 0.74800002574920654296875f, _655), clamp(1.46000003814697265625f * _655, 0.0f, 1.0f), 0.4000000059604644775390625f)));
    separationAtCentre = _637.w;
    if (_662)
    {
        if (_637.w < 0.11699999868869781494140625f)
        {
            float2 _683 = float2(1.0f, 1.0f) / ceil(view_1_m0.frame.yz * 0.25f);
            float2 _687 = float2(_683.x, -_683.y);
            separationAtCentre = max(_637.w, max(max(readTap(_636 + _683).w, readTap(_636 - _683).w), max(readTap(_636 + _687).w, readTap(_636 - _687).w)) * (1.0f - smoothstep(0.034000001847743988037109375f, 0.11699999868869781494140625f, _637.w)));
        }
        radius = (0.048000000417232513427734375f * _638) * smoothstep(0.017999999225139617919921875f, 0.660000026226043701171875f, separationAtCentre);
        if (view_1_m0.light.w == (-1.5f))
        {
            radius = 0.0035999999381601810455322265625f * separationAtCentre;
        }
    }
    float _721 = radius * min(view_1_m0.frame.z, view_1_m0.frame.y * 1.28999996185302734375f);
    float2 _726 = float2(_721, _721) / view_1_m0.frame.yz;
    float _728 = 0.2199999988079071044921875f + (0.7799999713897705078125f * _638);
    float _731 = min(0.17000000178813934326171875f, 0.319999992847442626953125f * separationAtCentre);
    total = irisTap(_637.xyz, _728);
    if (radius == 0.0f)
    {
        _581 = float4(total.xyz / float3(total.w, total.w, total.w), 0.0f);
        return;
    }
    int _746 = (_638 > 0.119999997317790985107421875f) ? 65 : 14;
    for (;; i++)
    {
        if (all(bool2(uint2(0u, 0u).x == loop_bound.x, uint2(0u, 0u).y == loop_bound.y)))
        {
            break;
        }
        loop_bound -= uint2(uint(loop_bound.y == 0u), 1u);
        if (!(i <= _746))
        {
            break;
        }
        v = float2(((-0.737368881702423095703125f) * v.x) - (0.675490319728851318359375f * v.y), (0.675490319728851318359375f * v.x) - (0.737368881702423095703125f * v.y));
        float4 _798 = readTap(_636 + ((v * _726) * sqrt(float(i) / float(_746))));
        total += (irisTap(_798.xyz, _728) * (_662 ? smoothstep(_731, _731 + 0.04500000178813934326171875f, _798.w) : 1.0f));
    }
    _581 = float4(total.xyz / float3(total.w, total.w, total.w), radius * 16.0f);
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
