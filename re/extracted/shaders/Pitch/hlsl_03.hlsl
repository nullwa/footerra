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

cbuffer camera : register(b0)
{
    Lens camera_1_m0 : packoffset(c0);
};

Texture2D<float4> villageDepth : register(t3);
Texture2D<float4> shadowMap : register(t0);
SamplerComparisonState shadowFilter : register(s0);

static float4 gl_Position;
static uint corner;
static uint origin;
static float3 pos;
static float2 uv;
static uint kind;
static float4 tint;
static float streetShift;

struct SPIRV_Cross_Input
{
    uint corner : TEXCOORD0;
    uint origin : TEXCOORD1;
};

struct SPIRV_Cross_Output
{
    float3 pos : TEXCOORD0;
    float2 uv : TEXCOORD1;
    nointerpolation uint kind : TEXCOORD2;
    nointerpolation float4 tint : TEXCOORD3;
    nointerpolation float streetShift : TEXCOORD4;
    float4 gl_Position : SV_Position;
};

uint naga_mod(uint lhs, uint rhs)
{
    return lhs % ((rhs == 0u) ? 1u : rhs);
}

uint naga_div(uint lhs, uint rhs)
{
    return lhs / ((rhs == 0u) ? 1u : rhs);
}

float hash(float2 p)
{
    float3 q = float3(0.0f, 0.0f, 0.0f);
    q = frac(p.xyx * float3(0.103100001811981201171875f, 0.10300000011920928955078125f, 0.097300000488758087158203125f));
    float _1599 = dot(q, q.yzx + float3(33.3300018310546875f, 33.3300018310546875f, 33.3300018310546875f));
    q += float3(_1599, _1599, _1599);
    return frac((q.x + q.y) * q.z);
}

float streetX(float x)
{
    return (frac((x + 2.5f) / 30.0f) * 30.0f) - 2.5f;
}

float promenade(float x)
{
    return ((30.0f * ((smoothstep(-7.099999904632568359375f, 1.89999997615814208984375f, camera_1_m0.eye.x) * 0.5f) + (smoothstep(10.1000003814697265625f, 19.1000003814697265625f, camera_1_m0.eye.x) * 0.5f))) - 15.0f) - x;
}

float bend(float x)
{
    return 10.6000003814697265625f * smoothstep(19.0f, 57.0f, promenade(x));
}

float seedOak(float2 p)
{
    float3 a = float3(0.0f, 0.0f, 0.0f);
    a = frac(p.xyx * float3(0.103100001811981201171875f, 0.10300000011920928955078125f, 0.097300000488758087158203125f));
    float _1625 = dot(a, a.yxz + float3(33.3300018310546875f, 33.3300018310546875f, 33.3300018310546875f));
    a += float3(_1625, _1625, _1625);
    return frac((a.x + a.y) * a.z);
}

float leafMass(float2 p)
{
    float2 _1644 = floor(p);
    float2 _1645 = frac(p);
    float2 _1649 = (_1645 * _1645) * (float2(3.0f, 3.0f) - (_1645 * 2.0f));
    return lerp(lerp(seedOak(_1644), seedOak(_1644 + float2(1.0f, 0.0f)), _1649.x), lerp(seedOak(_1644 + float2(0.0f, 1.0f)), seedOak(_1644 + float2(1.0f, 1.0f)), _1649.x), _1649.y);
}

float breeze(float2 q, float t)
{
    float _180 = (2.1800000667572021484375f * t) - dot(q, float2(0.2899999916553497314453125f, 0.12999999523162841796875f));
    return (1.15999996662139892578125f * smoothstep(0.180000007152557373046875f, 0.89999997615814208984375f, (0.5f + (0.310000002384185791015625f * sin(_180))) + (0.189999997615814208984375f * sin((1.730000019073486328125f * _180) + (0.60000002384185791015625f * t))))) - 0.23999999463558197021484375f;
}

float boxline(float2 p, float2 e)
{
    float2 _1670 = abs(p) - e;
    return abs(max(_1670.x, _1670.y));
}

float chalk(float2 p)
{
    float d = 0.0f;
    float2 _1696 = abs(p);
    float2 _1697 = float2(26.25f, 17.0f) - _1696;
    float _1699 = length(_1697 - float2(5.5f, 17.0f));
    d = min(max(_1696.x, _1696.y - 17.0f), abs(length(_1696) - 4.57499980926513671875f));
    d = min(d, boxline(_1696, float2(26.25f, 17.0f)));
    d = min(d, boxline(_1697 - float2(4.125f, 17.0f), float2(4.125f, 10.0799999237060546875f)));
    d = min(d, boxline(_1697 - float2(1.375f, 17.0f), float2(1.375f, 5.44999980926513671875f)));
    d = min(d, max(8.25f - _1697.x, abs(_1699 - 4.57499980926513671875f)));
    d = min(d, max(max(-_1697.x, -_1697.y), abs(length(_1697) - 0.63999998569488525390625f)));
    d = min(d, min(_1699 - 0.1019999980926513671875f, length(_1696) - 0.10999999940395355224609375f));
    return 1.0f - smoothstep(0.02099999971687793731689453125f, 0.063000001013278961181640625f, d);
}

bool nearBoots(float2 p)
{
    bool _39 = false;
    if (all(bool2(p.x >= camera_1_m0.footprint.xy.x, p.y >= camera_1_m0.footprint.xy.y)))
    {
        _39 = all(bool2(p.x <= camera_1_m0.footprint.zw.x, p.y <= camera_1_m0.footprint.zw.y));
    }
    else
    {
        _39 = false;
    }
    return _39;
}

float rise(float x, float z)
{
    return (0.790000021457672119140625f * smoothstep(23.0f, 65.0f, promenade(x))) * clamp((z + 23.1499996185302734375f) / 4.25f, 0.0f, 1.0f);
}

float canopy(float3 p)
{
    bool _1798 = camera_1_m0.projection.z == 22.0f;
    bool2 _1800 = bool2(_1798, _1798);
    float2 _1801 = (p.xz + (float2(1.559999942779541015625f, 0.87999999523162841796875f) * p.y)) + float2(_1800.x ? float2(-4.0f, -2.5f).x : float2(0.0f, 0.0f).x, _1800.y ? float2(-4.0f, -2.5f).y : float2(0.0f, 0.0f).y);
    float _1825 = max(((-_1801.y) - 12.69999980926513671875f) + (3.6099998950958251953125f * sin((0.30099999904632568359375f * _1801.x) + 0.680000007152557373046875f)), _1801.y - ((2.6800000667572021484375f + (3.28999996185302734375f * cos((0.268999993801116943359375f * _1801.x) + 1.2999999523162841796875f))) + (0.959999978542327880859375f * cos((0.731000006198883056640625f * _1801.x) - 0.800000011920928955078125f))));
    if (_1825 < (-4.400000095367431640625f))
    {
        return 0.0f;
    }
    float2 _1837 = float2(_1801.x - (0.250999987125396728515625f * _1801.y), _1801.y + (0.31099998950958251953125f * _1801.x));
    float _1839 = leafMass(_1837 * float2(0.64999997615814208984375f, 0.87999999523162841796875f));
    float _1841 = leafMass(_1837 * float2(1.61000001430511474609375f, 2.21000003814697265625f));
    float _1854 = leafMass((_1837 * float2(4.599999904632568359375f, 6.13000011444091796875f)) + (float2(sin((1.07000005245208740234375f * camera_1_m0.frame.x) + (19.0f * _1839)), cos((1.35000002384185791015625f * camera_1_m0.frame.x) + (21.0f * _1841))) * 0.061999998986721038818359375f));
    float _1859 = ((0.430000007152557373046875f * _1839) + (0.38999998569488525390625f * _1841)) + (0.180000007152557373046875f * _1854);
    return smoothstep(-0.540000021457672119140625f, 0.560000002384185791015625f, _1825 + ((_1859 - 0.4799999892711639404296875f) * 9.3999996185302734375f)) * (1.0f - (0.9769999980926513671875f * (1.0f - smoothstep(0.15199999511241912841796875f, 0.2709999978542327880859375f, _1859 + (0.263000011444091796875f * (_1854 - 0.5f))))));
}

float sq(float x)
{
    return x * x;
}

float2 atlas(float2 q, bool secondary)
{
    float2 _82 = ((q - float2(camera_1_m0.light.x, 0.0f)) / float2(camera_1_m0.light.y, camera_1_m0.light.y)) + float2(0.5f, 0.5f);
    return float2(_82.x, (camera_1_m0.frame.w > 0.004999999888241291046142578125f) ? ((_82.y * 0.5f) + (secondary ? 0.5f : 0.0f)) : _82.y);
}

float coverage(float2 uv_1, float depth)
{
    return shadowMap.SampleCmpLevelZero(shadowFilter, uv_1, depth);
}

float tuftLight(float2 root, bool fill)
{
    float2 _1890 = atlas(root, fill);
    float2 _1894 = float2(0.0460000000894069671630859375f, 0.02099999971687793731689453125f) / float2(camera_1_m0.light.y, camera_1_m0.light.y);
    float2 _1898 = float2(-_1894.y, _1894.x);
    return 0.20000000298023223876953125f * ((((coverage(_1890, 0.972999989986419677734375f) + coverage(_1890 + _1894, 0.972999989986419677734375f)) + coverage(_1890 - _1894, 0.972999989986419677734375f)) + coverage(_1890 + _1898, 0.972999989986419677734375f)) + coverage(_1890 - _1898, 0.972999989986419677734375f));
}

float2 sunTown(float3 p)
{
    return (((p.xz + (float2(1.559999942779541015625f, 0.87999999523162841796875f) * p.y)) + float2(0.0f, 19.0f)) / float2(120.0f, 80.0f)) + float2(0.5f, 0.5f);
}

float4 projectPoint(float2 offset, float height)
{
    bool _217 = false;
    bool _219 = false;
    float _229 = dot(offset, camera_1_m0.angle.xy);
    float _234 = dot(offset, float2(-camera_1_m0.angle.y, camera_1_m0.angle.x));
    float _239 = (camera_1_m0.eye.w * height) - (camera_1_m0.eye.z * _234);
    float _246 = (camera_1_m0.projection.z - (camera_1_m0.eye.w * _234)) - (camera_1_m0.eye.z * height);
    if (!(camera_1_m0.light.w < (-2.5f)))
    {
        if (camera_1_m0.impact.x != 0.0f)
        {
            _219 = camera_1_m0.option.y > 0.5f;
        }
        else
        {
            _219 = false;
        }
        _217 = _219;
    }
    else
    {
        _217 = true;
    }
    return float4((((_229 * camera_1_m0.angle.z) - (_239 * camera_1_m0.angle.w)) * camera_1_m0.projection.x) + ((camera_1_m0.light.w == (-2.0f)) ? (camera_1_m0.option.x * _246) : 0.0f), (((_239 * camera_1_m0.angle.z) + (_229 * camera_1_m0.angle.w)) * camera_1_m0.projection.y) + (_246 * camera_1_m0.projection.w), _246 - (_217 ? 0.3400000035762786865234375f : 2.0f), _246);
}

void vert_main()
{
    float sun = 0.0f;
    bool _4771 = false;
    uint j = 0u;
    float3 root = float3(0.0f, 0.0f, 0.0f);
    float cut = 0.0f;
    bool _4750 = false;
    bool _4744 = false;
    float localX = 0.0f;
    float3 p = float3(0.0f, 0.0f, 0.0f);
    float3 _point = float3(0.0f, 0.0f, 0.0f);
    float weight = 0.0f;
    bool _4760 = false;
    bool _4754 = false;
    bool _4748 = false;
    bool _4742 = false;
    float x = 0.0f;
    bool _4779 = false;
    bool _4773 = false;
    bool _4767 = false;
    float2 press = float2(0.0f, 0.0f);
    bool _4758 = false;
    bool _4752 = false;
    bool _4746 = false;
    bool _4740 = false;
    uint2 loop_bound = uint2(4294967295u, 4294967295u);
    uint _4783 = origin + (corner >> 2u);
    float2 _4789 = float2(float(corner & 1u), float((corner >> 1u) & 1u));
    bool _4798 = camera_1_m0.light.w < (-2.5f);
    Facet _4799 = { float4(0.0f, 0.0f, 2.0f, 1.0f), float3(0.0f, 0.0f, 0.0f), _4789, 14u, float4(0.0f, 0.0f, 0.0f, 0.0f), 0.0f };
    if (_4783 >= 69760u)
    {
        gl_Position = _4799.position;
        pos = _4799.pos;
        uv = _4799.uv;
        kind = _4799.kind;
        tint = _4799.tint;
        streetShift = _4799.streetShift;
        return;
    }
    bool _4809 = _4783 < 7680u;
    uint _4811 = _4809 ? _4783 : (_4783 - 7680u);
    float2 _4816 = float2(float(naga_mod(_4811, 320u)), float(naga_div(_4811, 320u)));
    float _4818 = hash(_4816 + float2(1.190000057220458984375f, 1.190000057220458984375f));
    float _4820 = hash(_4816 + float2(0.7799999713897705078125f, 0.7799999713897705078125f));
    float _4822 = hash(_4816 + float2(31.93000030517578125f, 31.93000030517578125f));
    float _4824 = hash(_4816 + float2(7.71000003814697265625f, 7.71000003814697265625f));
    x = (((_4816.x + _4818) + (0.939999997615814208984375f * (_4822 - 0.5f))) * 0.19599999487400054931640625f) - 31.3600006103515625f;
    float _4840 = (((_4816.y + _4820) + (0.910000026226043701171875f * (_4824 - 0.5f))) * (_4809 ? 0.1739999949932098388671875f : 0.19599999487400054931640625f)) - (_4809 ? 22.7800006866455078125f : 18.6000003814697265625f);
    localX = x;
    if (_4798)
    {
        localX = streetX(x);
        x = ((camera_1_m0.eye.x + 5.0f) - (30.0f * frac(((camera_1_m0.eye.x + 5.0f) - x) / 30.0f))) - ((x > 0.0f) ? 30.0f : 0.0f);
    }
    float2 _4863 = float2(x, _4840) - camera_1_m0.eye.xy;
    float _4874 = camera_1_m0.projection.z - (camera_1_m0.eye.w * dot(_4863, float2(-camera_1_m0.angle.y, camera_1_m0.angle.x)));
    if (!(_4874 < 0.300000011920928955078125f))
    {
        _4740 = (abs(dot(_4863, camera_1_m0.angle.xy)) * camera_1_m0.projection.x) > (_4874 + (1.5f * camera_1_m0.projection.x));
    }
    else
    {
        _4740 = true;
    }
    if (!_4740)
    {
        if (_4798)
        {
            _4744 = abs((_4840 + 18.3799991607666015625f) - bend(x)) < 1.26499998569488525390625f;
        }
        else
        {
            _4744 = false;
        }
        _4742 = _4744;
    }
    else
    {
        _4742 = true;
    }
    if (_4742)
    {
        gl_Position = _4799.position;
        pos = _4799.pos;
        uv = _4799.uv;
        kind = _4799.kind;
        tint = _4799.tint;
        streetShift = _4799.streetShift;
        return;
    }
    float2 _4916 = float2(localX, _4840);
    float _4923 = smoothstep(-2.0f, 0.63999998569488525390625f, max(abs(_4840) - 17.0f, abs(localX) - 26.25f));
    float _4926 = leafMass((_4916 * float2(0.3300000131130218505859375f, 0.430000007152557373046875f)) + float2(27.0f, 27.0f));
    float _4930 = leafMass((_4916 * float2(1.230000019073486328125f, 1.40999996662139892578125f)) + float2(_4926, _4926));
    float _4934 = smoothstep(0.2199999988079071044921875f, 0.810000002384185791015625f, (0.63999998569488525390625f * _4930) + (0.36000001430511474609375f * _4926));
    float _4937 = leafMass((_4916 * float2(0.5099999904632568359375f, 0.62999999523162841796875f)) + float2(13.31000041961669921875f, 13.31000041961669921875f));
    float _4940 = smoothstep(0.4900000095367431640625f, 0.829999983310699462890625f, _4937 + (0.12999999523162841796875f * _4923));
    if (_4818 < (0.115999996662139892578125f + (0.189999997615814208984375f * _4923)))
    {
        _4746 = _4930 > (0.75800001621246337890625f - (0.14000000059604644775390625f * _4923));
    }
    else
    {
        _4746 = false;
    }
    if (!_4746)
    {
        _4748 = _4820 < ((0.0810000002384185791015625f + (0.519999980926513671875f * _4940)) + (0.17000000178813934326171875f * _4923));
    }
    else
    {
        _4748 = false;
    }
    if (_4748)
    {
        _4750 = _4818 < (0.14000000059604644775390625f + (0.20999999344348907470703125f * _4923));
    }
    else
    {
        _4750 = false;
    }
    if (_4750)
    {
        _4752 = _4937 > 0.540000021457672119140625f;
    }
    else
    {
        _4752 = false;
    }
    if (!_4748)
    {
        _4754 = _4746;
    }
    else
    {
        _4754 = true;
    }
    float _4983 = ((0.4600000083446502685546875f * _4940) + (0.319999992847442626953125f * _4923)) + (0.2199999988079071044921875f * float(_4754));
    float _4998 = breeze(_4916, camera_1_m0.frame.x - ((0.0350000001490116119384765625f + (0.1599999964237213134765625f * _4983)) + (0.078000001609325408935546875f * _4822))) + (0.115000002086162567138671875f * sin(((camera_1_m0.frame.x * (3.36999988555908203125f + (0.7200000286102294921875f * _4818))) + (_4822 * 19.0f)) + _4840));
    float _5003 = chalk(_4916);
    cut = (lerp(0.15399999916553497314453125f, 0.2520000040531158447265625f, _4923) * (((0.3440000116825103759765625f + (0.4799999892711639404296875f * _4822)) + (0.670000016689300537109375f * _4934)) + (0.2800000011920928955078125f * _4940))) * lerp(0.23999999463558197021484375f, 1.0f, smoothstep(0.430000007152557373046875f, 1.480000019073486328125f, length((abs(_4916) - float2(25.0f, 0.0f)) * float2(0.519999980926513671875f, 0.2899999916553497314453125f))));
    if (abs(localX) > 25.700000762939453125f)
    {
        _4758 = !_4798;
    }
    else
    {
        _4758 = false;
    }
    if (_4758)
    {
        if (!(_4840 > 0.0f))
        {
            _4760 = camera_1_m0.light.z > 6.0f;
        }
        else
        {
            _4760 = true;
        }
        float2 _5036 = abs(_4916) - float2(26.25f, 4.150000095367431640625f);
        cut *= lerp(0.14000000059604644775390625f, 1.0f, smoothstep(0.14000000059604644775390625f, 0.5099999904632568359375f, length(_5036 - float2(clamp(_5036.x, 0.310000002384185791015625f, _4760 ? 1.17999994754791259765625f : 0.38999998569488525390625f), 0.0f)) + (0.0599999986588954925537109375f * (_4822 - 0.5f))));
    }
    root = float3(x, 0.0f, _4840);
    float _5051 = _4789.y;
    uint _5059 = nearBoots(root.xz) ? uint(clamp(camera_1_m0.contacts.x, 0.0f, 4294967040.0f)) : 0u;
    for (;; j++)
    {
        if (all(bool2(uint2(0u, 0u).x == loop_bound.x, uint2(0u, 0u).y == loop_bound.y)))
        {
            break;
        }
        loop_bound -= uint2(uint(loop_bound.y == 0u), 1u);
        if (j <= _5059)
        {
            _4767 = _5051 > 0.5f;
        }
        else
        {
            _4767 = false;
        }
        if (!_4767)
        {
            break;
        }
        _point = camera_1_m0.ball.xzy - float3(0.0f, 0.0f, camera_1_m0.spin.z);
        if (j < _5059)
        {
            _point = camera_1_m0.boots[min(j, 15u)].xyz;
        }
        float2 _5106 = root.xz - _point.xy;
        float _5107 = dot(_5106, _5106);
        if (_5107 < 0.2899999916553497314453125f)
        {
            _4771 = _point.z < 0.2899999916553497314453125f;
        }
        else
        {
            _4771 = false;
        }
        if (_4771)
        {
            _4773 = _point.z > (-1.0f);
        }
        else
        {
            _4773 = false;
        }
        if (_4773)
        {
            float _5134 = (1.0f - smoothstep(0.010999999940395355224609375f, (j == _5059) ? 0.28799998760223388671875f : 0.17200000584125518798828125f, _5107)) * (1.0f - smoothstep(0.0199999995529651641845703125f, 0.2899999916553497314453125f, _point.z));
            if (_5134 > weight)
            {
                press = _5106 * _5134;
                weight = _5134;
            }
        }
    }
    float _5155 = (cut * (_4746 ? (1.17999994754791259765625f + (0.4600000083446502685546875f * _4820)) : (_4748 ? (1.2200000286102294921875f + (0.4799999892711639404296875f * _4822)) : 1.21000003814697265625f))) * lerp(1.0f, 0.790000021457672119140625f, smoothstep(0.25f, 0.689999997615814208984375f, camera_1_m0.projection.y / camera_1_m0.projection.z));
    float _5166 = _4746 ? (0.579999983310699462890625f * _5155) : (_4748 ? (0.14000000059604644775390625f + (0.86000001430511474609375f * cut)) : (0.18600000441074371337890625f + (cut * (0.769999980926513671875f + (1.38999998569488525390625f * _4818)))));
    float _5174 = (((0.37999999523162841796875f + (0.3400000035762786865234375f * _4983)) + (0.0900000035762786865234375f * _4818)) * _4998) * (1.0f - (0.579999983310699462890625f * _5003));
    float _5178 = dot(camera_1_m0.angle.xy, float2(0.959999978542327880859375f, 0.319999992847442626953125f));
    float2 _5208 = camera_1_m0.angle.xy + (float2(-camera_1_m0.angle.y, camera_1_m0.angle.x) * ((_4820 - 0.5f) * 1.12000000476837158203125f));
    float2 _5212 = (_5208 * (_4789.x - 0.5f)) * _5166;
    float2 _5222 = ((root.xz + _5212) + ((_5208 * ((_5155 * ((((_4824 - 0.5099999904632568359375f) * 0.540000021457672119140625f) + 0.064999997615814208984375f) + (_5174 * (1.0f - weight)))) * _5051)) * _5178)) + ((press * _5051) * 0.62000000476837158203125f);
    p = float3(_5222.x, ((((_5155 * (1.0f - ((0.38999998569488525390625f * _5174) * _5174))) * (1.0f - (0.88999998569488525390625f * weight))) * (1.0f - (0.3499999940395355224609375f * _5003))) * _5051) - 0.0040000001899898052215576171875f, _5222.y);
    if (_4798)
    {
        p.y += rise(x, _4840);
    }
    float _5245 = canopy(float3(localX, 0.0489999987185001373291015625f, _4840));
    float _5256 = clamp(((((0.07500000298023223876953125f + (0.09700000286102294921875f * _4824)) + (0.2700000107288360595703125f * _4934)) + (0.546999990940093994140625f * _4926)) + (0.01400000043213367462158203125f * _4998)) + (0.07400000095367431640625f * _4940), 0.0f, 1.0f);
    float _5285 = clamp(((0.1599999964237213134765625f + (0.62000000476837158203125f * _5256)) + ((0.2700000107288360595703125f * exp(-sq(((_4840 + 1.36000001430511474609375f) + (localX * 0.14200000464916229248046875f)) / 5.36999988555908203125f))) + (0.14000000059604644775390625f * cos((0.504000008106231689453125f * localX) - (0.4339999854564666748046875f * _4840))))) - (0.119999997317790985107421875f * _5245), 0.0f, 1.0f);
    float _5290 = max(camera_1_m0.frame.w, _5245);
    float _5302 = _5003 * 0.17000000178813934326171875f;
    float3 _5303 = lerp(lerp(lerp(lerp(float3(0.300000011920928955078125f, 0.512000024318695068359375f, 0.1780000030994415283203125f), float3(0.856000006198883056640625f, 0.892000019550323486328125f, 0.3869999945163726806640625f), float3(_5256, _5256, _5256)) + (float3(0.11699999868869781494140625f, 0.02300000004470348358154296875f, 0.0350000001490116119384765625f) * (_4937 - 0.449999988079071044921875f)), lerp(float3(0.0579999983310699462890625f, 0.17000000178813934326171875f, 0.16300000250339508056640625f), float3(0.3190000057220458984375f, 0.495999991893768310546875f, 0.287000000476837158203125f), float3(_5256, _5256, _5256)), float3(_5245, _5245, _5245)), lerp(float3(0.046999998390674591064453125f, 0.13500000536441802978515625f, 0.17599999904632568359375f), float3(0.2899999916553497314453125f, 0.545000016689300537109375f, 0.3919999897480010986328125f), float3(_5285, _5285, _5285)), float3(camera_1_m0.frame.w, camera_1_m0.frame.w, camera_1_m0.frame.w)), lerp(float3(1.0f, 0.982999980449676513671875f, 0.8719999790191650390625f), float3(0.69900000095367431640625f, 0.7530000209808349609375f, 0.65100002288818359375f), float3(_5290, _5290, _5290)), float3(_5302, _5302, _5302));
    sun = tuftLight(root.xz, false);
    if (camera_1_m0.frame.w > 0.004999999888241291046142578125f)
    {
        sun *= (0.589999973773956298828125f + (0.4099999964237213134765625f * tuftLight(root.xz, true)));
    }
    if (!(_4840 > 2.0f))
    {
        _4779 = _4840 < (-10.0f);
    }
    else
    {
        _4779 = true;
    }
    if (_4779)
    {
        sun *= (1.0f - (((1.0f - villageDepth.SampleCmpLevelZero(shadowFilter, sunTown(float3(localX, 0.054999999701976776123046875f, _4840)), 0.980000019073486328125f)) * 0.910000026226043701171875f) * (smoothstep(0.38999998569488525390625f, 0.709999978542327880859375f, _5303.y) * (1.0f - camera_1_m0.frame.w))));
    }
    root = float3(root.x + _5212.x, 0.0f, root.z + _5212.y);
    Facet _5373 = { projectPoint(p.xz - camera_1_m0.eye.xy, p.y), root, _4789, 14u, float4(_5303 * lerp(float3(0.2899999916553497314453125f, 0.439999997615814208984375f, 0.569999992847442626953125f), float3(1.0f, 1.0f, 1.0f), float3(sun, sun, sun)), frac((3.230000019073486328125f * _4822) + (0.589999973773956298828125f * _4824)) + (_4748 ? (_4752 ? 6.0f : 4.0f) : (_4746 ? 2.0f : 0.0f))), (((0.689999997615814208984375f * _5174) * _5178) * _5155) / _5166 };
    gl_Position = _5373.position;
    pos = _5373.pos;
    uv = _5373.uv;
    kind = _5373.kind;
    tint = _5373.tint;
    streetShift = _5373.streetShift;
}

SPIRV_Cross_Output main(SPIRV_Cross_Input stage_input)
{
    corner = stage_input.corner;
    origin = stage_input.origin;
    vert_main();
    SPIRV_Cross_Output stage_output;
    stage_output.gl_Position = gl_Position;
    stage_output.pos = pos;
    stage_output.uv = uv;
    stage_output.kind = kind;
    stage_output.tint = tint;
    stage_output.streetShift = streetShift;
    return stage_output;
}
