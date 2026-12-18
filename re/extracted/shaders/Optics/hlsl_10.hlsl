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
Texture2D<float4> sharp : register(t3);

static float4 gl_FragCoord;
static float4 _614;

struct SPIRV_Cross_Input
{
    float4 gl_FragCoord : SV_Position;
};

struct SPIRV_Cross_Output
{
    float4 _614 : SV_Target0;
};

uint2 spvTextureSize(Texture2D<float4> Tex, uint Level, out uint Param)
{
    uint2 ret;
    Tex.GetDimensions(Level, ret.x, ret.y, Param);
    return ret;
}

float separation(int2 pixel)
{
    int _124;
    spvTextureSize(sceneDepth, 0u, _124);
    int _127 = int(min(uint(0), uint(int(_124) - 1)));
    uint _128_dummy_parameter;
    float _142 = 1.0f - ((0.5f * view_1_m0.spin.w) * (1.0f - sceneDepth.Load(int3(int2(min(uint2(pixel), uint2(int2(spvTextureSize(sceneDepth, uint(_127), _128_dummy_parameter)) - int2(1, 1)))), _127)).x));
    return clamp((view_1_m0.light.w == (-1.5f)) ? _142 : abs(_142), 0.0f, 1.0f);
}

float4 readTap(float2 uv)
{
    return layer.SampleLevel(linearTap, uv, 0.0f);
}

float4 disc(float2 uv, float2 d)
{
    float2 _49 = float2(0.866025388240814208984375f, 0.5f) * d;
    float2 _53 = float2(-_49.x, _49.y);
    float2 _55 = float2(0.0f, d.y);
    return ((((readTap(uv + _49) + readTap(uv - _49)) + readTap(uv + _53)) + readTap(uv - _53)) + readTap(uv + _55)) + readTap(uv - _55);
}

float4 nearDisc(float2 uv, float2 d, float4 center)
{
    return ((((center * 1.75f) + (disc(uv, d * 0.4199999868869781494140625f) * 1.35000002384185791015625f)) + disc(uv, d * 0.85000002384185791015625f)) + (disc(uv, d * 1.37999999523162841796875f) * 0.550000011920928955078125f)) / float4(19.1499996185302734375f, 19.1499996185302734375f, 19.1499996185302734375f, 19.1499996185302734375f);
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

float apertureGhost(float2 pt, float scale)
{
    float2 _300 = pt / float2(scale, scale);
    float _301 = dot(_300, _300);
    return ((1.0f - smoothstep(0.839999973773956298828125f, 1.14999997615814208984375f, _301)) * (0.4900000095367431640625f + (0.5299999713897705078125f * _301))) + (0.25f * exp((-_301) * 1.4500000476837158203125f));
}

float3 embers(float2 _point, float seed, float phase)
{
    float3 _348 = frac((floor(_point).xyx + float3(seed, seed, seed)) * float3(0.103100001811981201171875f, 0.10300000011920928955078125f, 0.097300000488758087158203125f));
    float _351 = dot(_348, _348.yzx + float3(33.3300018310546875f, 33.3300018310546875f, 33.3300018310546875f));
    float3 _353 = _348 + float3(_351, _351, _351);
    float3 _359 = frac((_353.xxy + _353.yxx) * _353.zyx);
    float _371 = smoothstep(0.100000001490116119384765625f, 0.4000000059604644775390625f, _359.x);
    return (lerp(float3(0.88999998569488525390625f, 0.980000019073486328125f, 1.0f), float3(1.0f, 0.58399999141693115234375f, 0.14499999582767486572265625f), float3(_371, _371, _371)) * ((0.093000002205371856689453125f + (0.2380000054836273193359375f * (0.5f + (0.5f * sin((2.940000057220458984375f * phase) + (_359.x * 25.0f)))))) * smoothstep(0.2700000107288360595703125f, 0.61000001430511474609375f, frac(_359.y * 19.3799991607666015625f)))) * apertureGhost(frac(_point) - (float2(0.23999999463558197021484375f, 0.23999999463558197021484375f) + (_359.xy * 0.519999980926513671875f)), 0.0390000008046627044677734375f + ((0.171000003814697265625f * _359.z) * _359.z));
}

float3 highlightsInAir(float2 uv)
{
    float3 glow = float3(0.0f, 0.0f, 0.0f);
    float2 _422 = (uv - float2(0.5f, 0.5f)) * float2(view_1_m0.frame.y / view_1_m0.frame.z, 1.0f);
    float2 _435 = _422 + float2((view_1_m0.angle.y * 0.569999992847442626953125f) + (view_1_m0.eye.x * 0.02099999971687793731689453125f), view_1_m0.angle.w * _422.x);
    glow = embers((_435 * 4.25f) + (float2(-0.104999996721744537353515625f, 0.17299999296665191650390625f) * view_1_m0.frame.x), 13.0f, view_1_m0.frame.x);
    glow += (embers((_435 * 7.849999904632568359375f) + (float2(0.203999996185302734375f, 0.22200000286102294921875f) * view_1_m0.frame.x), 27.0f, view_1_m0.frame.x) * 0.7799999713897705078125f);
    return glow;
}

float4 developed(float4 p)
{
    bool _510 = false;
    float3 rgb = float3(0.0f, 0.0f, 0.0f);
    float2 _519 = p.xy / view_1_m0.frame.yz;
    float4 _520 = readTap(_519);
    if (view_1_m0.spin.w < 0.0f)
    {
        _510 = _520.w > 0.00999999977648258209228515625f;
    }
    else
    {
        _510 = false;
    }
    if (_510)
    {
        if (_520.w > 0.99500000476837158203125f)
        {
            return float4(_520.xyz, 1.0f);
        }
        float _544 = ((0.0052000000141561031341552734375f * view_1_m0.frame.z) * (1.0f - _520.w)) / 0.949999988079071044921875f;
        return float4(nearDisc(_519, float2(_544, _544) / view_1_m0.frame.yz, _520).xyz, 1.0f);
    }
    float _553 = pull();
    rgb = _520.xyz;
    if (_553 > 0.02500000037252902984619140625f)
    {
        float _567 = ((_520.w * 0.0625f) * min(view_1_m0.frame.z, view_1_m0.frame.y * 1.28999996185302734375f)) * 0.16300000250339508056640625f;
        rgb = (disc(_519, float2(_567, _567) / view_1_m0.frame.yz).xyz + _520.xyz) / float3(7.0f, 7.0f, 7.0f);
        rgb += (((highlightsInAir(_519) * _553) * ((view_1_m0.projection.z < 9.0f) ? 1.0f : smoothstep(0.17000000178813934326171875f, 0.689999997615814208984375f, groundDefocus(_519)))) * (float3(1.0f, 1.0f, 1.0f) - (rgb * 0.430000007152557373046875f)));
    }
    float _606 = (frac(52.981998443603515625f * frac(dot(floor(p.xy), float2(0.067110002040863037109375f, 0.0058400002308189868927001953125f)))) - 0.5f) * 0.004999999888241291046142578125f;
    return float4((rgb + (max(rgb - float3(0.709999978542327880859375f, 0.644999980926513671875f, 0.5099999904632568359375f), float3(0.0f, 0.0f, 0.0f)) * float3(0.17000000178813934326171875f, 0.122000001370906829833984375f, 0.063000001013278961181640625f))) + float3(_606, _606, _606), 1.0f);
}

void frag_main()
{
    int2 _634 = int2(clamp(gl_FragCoord.xy, float2(-2147483648.0f, -2147483648.0f), float2(2147483520.0f, 2147483520.0f)));
    int _635;
    spvTextureSize(sharp, 0u, _635);
    int _637 = int(min(uint(0), uint(int(_635) - 1)));
    uint _638_dummy_parameter;
    float3 _643 = sharp.Load(int3(int2(min(uint2(_634), uint2(int2(spvTextureSize(sharp, uint(_637), _638_dummy_parameter)) - int2(1, 1)))), _637)).xyz;
    float _644 = separation(_634);
    float _650 = (view_1_m0.light.w == (-1.5f)) ? smoothstep(0.13500000536441802978515625f, 0.810000002384185791015625f, _644) : smoothstep(0.0320000015199184417724609375f, 0.108000002801418304443359375f, _644);
    if (_650 <= 0.0f)
    {
        _614 = float4(_643, 1.0f);
        return;
    }
    _614 = float4(lerp(_643, developed(gl_FragCoord).xyz, float3(_650, _650, _650)), 1.0f);
}

SPIRV_Cross_Output main(SPIRV_Cross_Input stage_input)
{
    gl_FragCoord = stage_input.gl_FragCoord;
    gl_FragCoord.w = 1.0 / gl_FragCoord.w;
    frag_main();
    SPIRV_Cross_Output stage_output;
    stage_output._614 = _614;
    return stage_output;
}
