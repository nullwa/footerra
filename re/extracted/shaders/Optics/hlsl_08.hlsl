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
    float2 _267 = pt / float2(scale, scale);
    float _268 = dot(_267, _267);
    return ((1.0f - smoothstep(0.839999973773956298828125f, 1.14999997615814208984375f, _268)) * (0.4900000095367431640625f + (0.5299999713897705078125f * _268))) + (0.25f * exp((-_268) * 1.4500000476837158203125f));
}

float3 embers(float2 _point, float seed, float phase)
{
    float3 _315 = frac((floor(_point).xyx + float3(seed, seed, seed)) * float3(0.103100001811981201171875f, 0.10300000011920928955078125f, 0.097300000488758087158203125f));
    float _318 = dot(_315, _315.yzx + float3(33.3300018310546875f, 33.3300018310546875f, 33.3300018310546875f));
    float3 _320 = _315 + float3(_318, _318, _318);
    float3 _326 = frac((_320.xxy + _320.yxx) * _320.zyx);
    float _338 = smoothstep(0.100000001490116119384765625f, 0.4000000059604644775390625f, _326.x);
    return (lerp(float3(0.88999998569488525390625f, 0.980000019073486328125f, 1.0f), float3(1.0f, 0.58399999141693115234375f, 0.14499999582767486572265625f), float3(_338, _338, _338)) * ((0.093000002205371856689453125f + (0.2380000054836273193359375f * (0.5f + (0.5f * sin((2.940000057220458984375f * phase) + (_326.x * 25.0f)))))) * smoothstep(0.2700000107288360595703125f, 0.61000001430511474609375f, frac(_326.y * 19.3799991607666015625f)))) * apertureGhost(frac(_point) - (float2(0.23999999463558197021484375f, 0.23999999463558197021484375f) + (_326.xy * 0.519999980926513671875f)), 0.0390000008046627044677734375f + ((0.171000003814697265625f * _326.z) * _326.z));
}

float3 highlightsInAir(float2 uv)
{
    float3 glow = float3(0.0f, 0.0f, 0.0f);
    float2 _389 = (uv - float2(0.5f, 0.5f)) * float2(view_1_m0.frame.y / view_1_m0.frame.z, 1.0f);
    float2 _402 = _389 + float2((view_1_m0.angle.y * 0.569999992847442626953125f) + (view_1_m0.eye.x * 0.02099999971687793731689453125f), view_1_m0.angle.w * _389.x);
    glow = embers((_402 * 4.25f) + (float2(-0.104999996721744537353515625f, 0.17299999296665191650390625f) * view_1_m0.frame.x), 13.0f, view_1_m0.frame.x);
    glow += (embers((_402 * 7.849999904632568359375f) + (float2(0.203999996185302734375f, 0.22200000286102294921875f) * view_1_m0.frame.x), 27.0f, view_1_m0.frame.x) * 0.7799999713897705078125f);
    return glow;
}

float4 developed(float4 p)
{
    bool _477 = false;
    float3 rgb = float3(0.0f, 0.0f, 0.0f);
    float2 _486 = p.xy / view_1_m0.frame.yz;
    float4 _487 = readTap(_486);
    if (view_1_m0.spin.w < 0.0f)
    {
        _477 = _487.w > 0.00999999977648258209228515625f;
    }
    else
    {
        _477 = false;
    }
    if (_477)
    {
        if (_487.w > 0.99500000476837158203125f)
        {
            return float4(_487.xyz, 1.0f);
        }
        float _511 = ((0.0052000000141561031341552734375f * view_1_m0.frame.z) * (1.0f - _487.w)) / 0.949999988079071044921875f;
        return float4(nearDisc(_486, float2(_511, _511) / view_1_m0.frame.yz, _487).xyz, 1.0f);
    }
    float _520 = pull();
    rgb = _487.xyz;
    if (_520 > 0.02500000037252902984619140625f)
    {
        float _534 = ((_487.w * 0.0625f) * min(view_1_m0.frame.z, view_1_m0.frame.y * 1.28999996185302734375f)) * 0.16300000250339508056640625f;
        rgb = (disc(_486, float2(_534, _534) / view_1_m0.frame.yz).xyz + _487.xyz) / float3(7.0f, 7.0f, 7.0f);
        rgb += (((highlightsInAir(_486) * _520) * ((view_1_m0.projection.z < 9.0f) ? 1.0f : smoothstep(0.17000000178813934326171875f, 0.689999997615814208984375f, groundDefocus(_486)))) * (float3(1.0f, 1.0f, 1.0f) - (rgb * 0.430000007152557373046875f)));
    }
    float _573 = (frac(52.981998443603515625f * frac(dot(floor(p.xy), float2(0.067110002040863037109375f, 0.0058400002308189868927001953125f)))) - 0.5f) * 0.004999999888241291046142578125f;
    return float4((rgb + (max(rgb - float3(0.709999978542327880859375f, 0.644999980926513671875f, 0.5099999904632568359375f), float3(0.0f, 0.0f, 0.0f)) * float3(0.17000000178813934326171875f, 0.122000001370906829833984375f, 0.063000001013278961181640625f))) + float3(_573, _573, _573), 1.0f);
}

void frag_main()
{
    _581 = developed(gl_FragCoord);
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
