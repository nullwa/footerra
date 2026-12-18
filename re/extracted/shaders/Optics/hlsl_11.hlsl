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

float4 nearDisc(float2 uv, float2 d, float4 center)
{
    return ((((center * 1.75f) + (disc(uv, d * 0.4199999868869781494140625f) * 1.35000002384185791015625f)) + disc(uv, d * 0.85000002384185791015625f)) + (disc(uv, d * 1.37999999523162841796875f) * 0.550000011920928955078125f)) / float4(19.1499996185302734375f, 19.1499996185302734375f, 19.1499996185302734375f, 19.1499996185302734375f);
}

void frag_main()
{
    float2 _598 = gl_FragCoord.xy / view_1_m0.frame.yz;
    bool _600 = _598.y < 0.4900000095367431640625f;
    float _604 = (_600 ? 0.00319999991916120052337646484375f : 0.0052000000141561031341552734375f) * view_1_m0.frame.z;
    float _622 = dot(view_1_m0.ball.xz - view_1_m0.eye.xy, view_1_m0.angle.xy);
    float _632 = dot(view_1_m0.ball.xz - view_1_m0.eye.xy, float2(-view_1_m0.angle.y, view_1_m0.angle.x));
    float _639 = (view_1_m0.eye.w * view_1_m0.ball.y) - (view_1_m0.eye.z * _632);
    float _649 = max(1.0f, (view_1_m0.projection.z - (view_1_m0.eye.w * _632)) - (view_1_m0.eye.z * view_1_m0.ball.y));
    float _685 = (_600 ? 1.0f : smoothstep(0.5f, 0.637000024318695068359375f, _598.y)) * smoothstep(0.0419999994337558746337890625f, 0.11900000274181365966796875f, length((_598 - (float2(0.5f, 0.5f) + (float2((((_622 * view_1_m0.angle.z) - (_639 * view_1_m0.angle.w)) * view_1_m0.projection.x) / _649, (((-((_639 * view_1_m0.angle.z) + (_622 * view_1_m0.angle.w))) * view_1_m0.projection.y) / _649) - view_1_m0.projection.w) * 0.5f))) * float2(view_1_m0.frame.y / view_1_m0.frame.z, 1.0f)));
    if (_685 <= 0.0f)
    {
        _581 = float4(0.0f, 0.0f, 0.0f, 0.0f);
        return;
    }
    _581 = nearDisc(_598, float2(_604, _604) / view_1_m0.frame.yz, readTap(_598)) * _685;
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
