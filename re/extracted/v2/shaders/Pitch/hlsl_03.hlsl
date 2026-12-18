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

uint2 spvTextureSize(Texture2D<float4> Tex, uint Level, out uint Param)
{
    uint2 ret;
    Tex.GetDimensions(Level, ret.x, ret.y, Param);
    return ret;
}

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
    float _1588 = dot(q, q.yzx + float3(33.3300018310546875f, 33.3300018310546875f, 33.3300018310546875f));
    q += float3(_1588, _1588, _1588);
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
    float _1614 = dot(a, a.yxz + float3(33.3300018310546875f, 33.3300018310546875f, 33.3300018310546875f));
    a += float3(_1614, _1614, _1614);
    return frac((a.x + a.y) * a.z);
}

float leafMass(float2 p)
{
    float2 _1633 = floor(p);
    float2 _1634 = frac(p);
    float2 _1638 = (_1634 * _1634) * (float2(3.0f, 3.0f) - (_1634 * 2.0f));
    return lerp(lerp(seedOak(_1633), seedOak(_1633 + float2(1.0f, 0.0f)), _1638.x), lerp(seedOak(_1633 + float2(0.0f, 1.0f)), seedOak(_1633 + float2(1.0f, 1.0f)), _1638.x), _1638.y);
}

float breeze(float2 q, float t)
{
    float _169 = (2.1800000667572021484375f * t) - dot(q, float2(0.2899999916553497314453125f, 0.12999999523162841796875f));
    return (1.15999996662139892578125f * smoothstep(0.180000007152557373046875f, 0.89999997615814208984375f, (0.5f + (0.310000002384185791015625f * sin(_169))) + (0.189999997615814208984375f * sin((1.730000019073486328125f * _169) + (0.60000002384185791015625f * t))))) - 0.23999999463558197021484375f;
}

float boxline(float2 p, float2 e)
{
    float2 _1659 = abs(p) - e;
    return abs(max(_1659.x, _1659.y));
}

float chalk(float2 p)
{
    float d = 0.0f;
    float2 _1685 = abs(p);
    float2 _1686 = float2(26.25f, 17.0f) - _1685;
    float _1688 = length(_1686 - float2(5.5f, 17.0f));
    d = min(max(_1685.x, _1685.y - 17.0f), abs(length(_1685) - 4.57499980926513671875f));
    d = min(d, boxline(_1685, float2(26.25f, 17.0f)));
    d = min(d, boxline(_1686 - float2(4.125f, 17.0f), float2(4.125f, 10.0799999237060546875f)));
    d = min(d, boxline(_1686 - float2(1.375f, 17.0f), float2(1.375f, 5.44999980926513671875f)));
    d = min(d, max(8.25f - _1686.x, abs(_1688 - 4.57499980926513671875f)));
    d = min(d, max(max(-_1686.x, -_1686.y), abs(length(_1686) - 0.63999998569488525390625f)));
    d = min(d, min(_1688 - 0.1019999980926513671875f, length(_1685) - 0.10999999940395355224609375f));
    return 1.0f - smoothstep(0.02099999971687793731689453125f, 0.063000001013278961181640625f, d);
}

bool nearBoots(float2 p)
{
    bool _38 = false;
    if (all(bool2(p.x >= camera_1_m0.footprint.xy.x, p.y >= camera_1_m0.footprint.xy.y)))
    {
        _38 = all(bool2(p.x <= camera_1_m0.footprint.zw.x, p.y <= camera_1_m0.footprint.zw.y));
    }
    else
    {
        _38 = false;
    }
    return _38;
}

float rise(float x, float z)
{
    return (0.790000021457672119140625f * smoothstep(23.0f, 65.0f, promenade(x))) * clamp((z + 23.1499996185302734375f) / 4.25f, 0.0f, 1.0f);
}

float canopy(float3 p)
{
    bool _1787 = camera_1_m0.projection.z == 22.0f;
    bool2 _1789 = bool2(_1787, _1787);
    float2 _1790 = (p.xz + (float2(1.559999942779541015625f, 0.87999999523162841796875f) * p.y)) + float2(_1789.x ? float2(-4.0f, -2.5f).x : float2(0.0f, 0.0f).x, _1789.y ? float2(-4.0f, -2.5f).y : float2(0.0f, 0.0f).y);
    float _1814 = max(((-_1790.y) - 12.69999980926513671875f) + (3.6099998950958251953125f * sin((0.30099999904632568359375f * _1790.x) + 0.680000007152557373046875f)), _1790.y - ((2.6800000667572021484375f + (3.28999996185302734375f * cos((0.268999993801116943359375f * _1790.x) + 1.2999999523162841796875f))) + (0.959999978542327880859375f * cos((0.731000006198883056640625f * _1790.x) - 0.800000011920928955078125f))));
    if (_1814 < (-4.400000095367431640625f))
    {
        return 0.0f;
    }
    float2 _1826 = float2(_1790.x - (0.250999987125396728515625f * _1790.y), _1790.y + (0.31099998950958251953125f * _1790.x));
    float _1828 = leafMass(_1826 * float2(0.64999997615814208984375f, 0.87999999523162841796875f));
    float _1830 = leafMass(_1826 * float2(1.61000001430511474609375f, 2.21000003814697265625f));
    float _1843 = leafMass((_1826 * float2(4.599999904632568359375f, 6.13000011444091796875f)) + (float2(sin((1.07000005245208740234375f * camera_1_m0.frame.x) + (19.0f * _1828)), cos((1.35000002384185791015625f * camera_1_m0.frame.x) + (21.0f * _1830))) * 0.061999998986721038818359375f));
    float _1848 = ((0.430000007152557373046875f * _1828) + (0.38999998569488525390625f * _1830)) + (0.180000007152557373046875f * _1843);
    return smoothstep(-0.540000021457672119140625f, 0.560000002384185791015625f, _1814 + ((_1848 - 0.4799999892711639404296875f) * 9.3999996185302734375f)) * (1.0f - (0.9769999980926513671875f * (1.0f - smoothstep(0.15199999511241912841796875f, 0.2709999978542327880859375f, _1848 + (0.263000011444091796875f * (_1843 - 0.5f))))));
}

float sq(float x)
{
    return x * x;
}

float2 atlas(float2 q, bool secondary)
{
    float2 _81 = ((q - float2(camera_1_m0.light.x, 0.0f)) / float2(camera_1_m0.light.y, camera_1_m0.light.y)) + float2(0.5f, 0.5f);
    return float2(_81.x, (camera_1_m0.frame.w > 0.004999999888241291046142578125f) ? ((_81.y * 0.5f) + (secondary ? 0.5f : 0.0f)) : _81.y);
}

float meadowVisibility(Texture2D<float4> map, float2 uv_1, float reference)
{
    uint _1877_dummy_parameter;
    int2 _1878 = int2(spvTextureSize(map, uint(0), _1877_dummy_parameter));
    int2 _1879 = _1878 - int2(1, 1);
    float2 _1884 = clamp((uv_1 * float2(_1878)) - float2(0.5f, 0.5f), float2(0.0f, 0.0f), float2(_1879));
    int2 _1890 = int2(clamp(_1884, float2(-2147483648.0f, -2147483648.0f), float2(2147483520.0f, 2147483520.0f)));
    int2 _1892 = min((_1890 + int2(1, 1)), _1879);
    float2 _1893 = frac(_1884);
    int _1894;
    spvTextureSize(map, 0u, _1894);
    int _1896 = int(min(uint(0), uint(int(_1894) - 1)));
    uint _1897_dummy_parameter;
    int _1906;
    spvTextureSize(map, 0u, _1906);
    int _1908 = int(min(uint(0), uint(int(_1906) - 1)));
    uint _1909_dummy_parameter;
    int _1918;
    spvTextureSize(map, 0u, _1918);
    int _1920 = int(min(uint(0), uint(int(_1918) - 1)));
    uint _1921_dummy_parameter;
    int _1927;
    spvTextureSize(map, 0u, _1927);
    int _1929 = int(min(uint(0), uint(int(_1927) - 1)));
    uint _1930_dummy_parameter;
    float4 _1938 = step(float4(reference, reference, reference, reference), float4(map.Load(int3(int2(min(uint2(_1890), uint2(int2(spvTextureSize(map, uint(_1896), _1897_dummy_parameter)) - int2(1, 1)))), _1896)).x, map.Load(int3(int2(min(uint2(int2(_1892.x, _1890.y)), uint2(int2(spvTextureSize(map, uint(_1908), _1909_dummy_parameter)) - int2(1, 1)))), _1908)).x, map.Load(int3(int2(min(uint2(int2(_1890.x, _1892.y)), uint2(int2(spvTextureSize(map, uint(_1920), _1921_dummy_parameter)) - int2(1, 1)))), _1920)).x, map.Load(int3(int2(min(uint2(_1892), uint2(int2(spvTextureSize(map, uint(_1929), _1930_dummy_parameter)) - int2(1, 1)))), _1929)).x));
    return lerp(lerp(_1938.x, _1938.y, _1893.x), lerp(_1938.z, _1938.w, _1893.x), _1893.y);
}

float tuftLight(float2 root, bool fill)
{
    float2 _1961 = atlas(root, fill);
    float2 _1965 = float2(0.0460000000894069671630859375f, 0.02099999971687793731689453125f) / float2(camera_1_m0.light.y, camera_1_m0.light.y);
    float2 _1969 = float2(-_1965.y, _1965.x);
    return 0.20000000298023223876953125f * ((((meadowVisibility(shadowMap, _1961, 0.972999989986419677734375f) + meadowVisibility(shadowMap, _1961 + _1965, 0.972999989986419677734375f)) + meadowVisibility(shadowMap, _1961 - _1965, 0.972999989986419677734375f)) + meadowVisibility(shadowMap, _1961 + _1969, 0.972999989986419677734375f)) + meadowVisibility(shadowMap, _1961 - _1969, 0.972999989986419677734375f));
}

float2 sunTown(float3 p)
{
    return (((p.xz + (float2(1.559999942779541015625f, 0.87999999523162841796875f) * p.y)) + float2(0.0f, 19.0f)) / float2(120.0f, 80.0f)) + float2(0.5f, 0.5f);
}

float4 projectPoint(float2 offset, float height)
{
    bool _206 = false;
    bool _208 = false;
    float _218 = dot(offset, camera_1_m0.angle.xy);
    float _223 = dot(offset, float2(-camera_1_m0.angle.y, camera_1_m0.angle.x));
    float _228 = (camera_1_m0.eye.w * height) - (camera_1_m0.eye.z * _223);
    float _235 = (camera_1_m0.projection.z - (camera_1_m0.eye.w * _223)) - (camera_1_m0.eye.z * height);
    if (!(camera_1_m0.light.w < (-2.5f)))
    {
        if (camera_1_m0.impact.x != 0.0f)
        {
            _208 = camera_1_m0.option.y > 0.5f;
        }
        else
        {
            _208 = false;
        }
        _206 = _208;
    }
    else
    {
        _206 = true;
    }
    return float4((((_218 * camera_1_m0.angle.z) - (_228 * camera_1_m0.angle.w)) * camera_1_m0.projection.x) + ((camera_1_m0.light.w == (-2.0f)) ? (camera_1_m0.option.x * _235) : 0.0f), (((_228 * camera_1_m0.angle.z) + (_218 * camera_1_m0.angle.w)) * camera_1_m0.projection.y) + (_235 * camera_1_m0.projection.w), _235 - (_206 ? 0.3400000035762786865234375f : 2.0f), _235);
}

void vert_main()
{
    float sun = 0.0f;
    bool _3983 = false;
    uint j = 0u;
    float3 root = float3(0.0f, 0.0f, 0.0f);
    float cut = 0.0f;
    bool _3962 = false;
    bool _3956 = false;
    float localX = 0.0f;
    float3 p = float3(0.0f, 0.0f, 0.0f);
    float3 _point = float3(0.0f, 0.0f, 0.0f);
    float weight = 0.0f;
    bool _3972 = false;
    bool _3966 = false;
    bool _3960 = false;
    bool _3954 = false;
    float x = 0.0f;
    bool _3991 = false;
    bool _3985 = false;
    bool _3979 = false;
    float2 press = float2(0.0f, 0.0f);
    bool _3970 = false;
    bool _3964 = false;
    bool _3958 = false;
    bool _3952 = false;
    uint2 loop_bound = uint2(4294967295u, 4294967295u);
    uint _3995 = origin + (corner >> 2u);
    float2 _4001 = float2(float(corner & 1u), float((corner >> 1u) & 1u));
    bool _4010 = camera_1_m0.light.w < (-2.5f);
    Facet _4011 = { float4(0.0f, 0.0f, 2.0f, 1.0f), float3(0.0f, 0.0f, 0.0f), _4001, 14u, float4(0.0f, 0.0f, 0.0f, 0.0f), 0.0f };
    if (_3995 >= 69760u)
    {
        gl_Position = _4011.position;
        pos = _4011.pos;
        uv = _4011.uv;
        kind = _4011.kind;
        tint = _4011.tint;
        streetShift = _4011.streetShift;
        return;
    }
    bool _4021 = _3995 < 7680u;
    uint _4023 = _4021 ? _3995 : (_3995 - 7680u);
    float2 _4028 = float2(float(naga_mod(_4023, 320u)), float(naga_div(_4023, 320u)));
    float _4030 = hash(_4028 + float2(1.190000057220458984375f, 1.190000057220458984375f));
    float _4032 = hash(_4028 + float2(0.7799999713897705078125f, 0.7799999713897705078125f));
    float _4034 = hash(_4028 + float2(31.93000030517578125f, 31.93000030517578125f));
    float _4036 = hash(_4028 + float2(7.71000003814697265625f, 7.71000003814697265625f));
    x = (((_4028.x + _4030) + (0.939999997615814208984375f * (_4034 - 0.5f))) * 0.19599999487400054931640625f) - 31.3600006103515625f;
    float _4052 = (((_4028.y + _4032) + (0.910000026226043701171875f * (_4036 - 0.5f))) * (_4021 ? 0.1739999949932098388671875f : 0.19599999487400054931640625f)) - (_4021 ? 22.7800006866455078125f : 18.6000003814697265625f);
    localX = x;
    if (_4010)
    {
        localX = streetX(x);
        x = ((camera_1_m0.eye.x + 5.0f) - (30.0f * frac(((camera_1_m0.eye.x + 5.0f) - x) / 30.0f))) - ((x > 0.0f) ? 30.0f : 0.0f);
    }
    float2 _4075 = float2(x, _4052) - camera_1_m0.eye.xy;
    float _4086 = camera_1_m0.projection.z - (camera_1_m0.eye.w * dot(_4075, float2(-camera_1_m0.angle.y, camera_1_m0.angle.x)));
    if (!(_4086 < 0.300000011920928955078125f))
    {
        _3952 = (abs(dot(_4075, camera_1_m0.angle.xy)) * camera_1_m0.projection.x) > (_4086 + (1.5f * camera_1_m0.projection.x));
    }
    else
    {
        _3952 = true;
    }
    if (!_3952)
    {
        if (_4010)
        {
            _3956 = abs((_4052 + 18.3799991607666015625f) - bend(x)) < 1.26499998569488525390625f;
        }
        else
        {
            _3956 = false;
        }
        _3954 = _3956;
    }
    else
    {
        _3954 = true;
    }
    if (_3954)
    {
        gl_Position = _4011.position;
        pos = _4011.pos;
        uv = _4011.uv;
        kind = _4011.kind;
        tint = _4011.tint;
        streetShift = _4011.streetShift;
        return;
    }
    float2 _4128 = float2(localX, _4052);
    float _4135 = smoothstep(-2.0f, 0.63999998569488525390625f, max(abs(_4052) - 17.0f, abs(localX) - 26.25f));
    float _4138 = leafMass((_4128 * float2(0.3300000131130218505859375f, 0.430000007152557373046875f)) + float2(27.0f, 27.0f));
    float _4142 = leafMass((_4128 * float2(1.230000019073486328125f, 1.40999996662139892578125f)) + float2(_4138, _4138));
    float _4146 = smoothstep(0.2199999988079071044921875f, 0.810000002384185791015625f, (0.63999998569488525390625f * _4142) + (0.36000001430511474609375f * _4138));
    float _4149 = leafMass((_4128 * float2(0.5099999904632568359375f, 0.62999999523162841796875f)) + float2(13.31000041961669921875f, 13.31000041961669921875f));
    float _4152 = smoothstep(0.4900000095367431640625f, 0.829999983310699462890625f, _4149 + (0.12999999523162841796875f * _4135));
    if (_4030 < (0.115999996662139892578125f + (0.189999997615814208984375f * _4135)))
    {
        _3958 = _4142 > (0.75800001621246337890625f - (0.14000000059604644775390625f * _4135));
    }
    else
    {
        _3958 = false;
    }
    if (!_3958)
    {
        _3960 = _4032 < ((0.0810000002384185791015625f + (0.519999980926513671875f * _4152)) + (0.17000000178813934326171875f * _4135));
    }
    else
    {
        _3960 = false;
    }
    if (_3960)
    {
        _3962 = _4030 < (0.14000000059604644775390625f + (0.20999999344348907470703125f * _4135));
    }
    else
    {
        _3962 = false;
    }
    if (_3962)
    {
        _3964 = _4149 > 0.540000021457672119140625f;
    }
    else
    {
        _3964 = false;
    }
    if (!_3960)
    {
        _3966 = _3958;
    }
    else
    {
        _3966 = true;
    }
    float _4195 = ((0.4600000083446502685546875f * _4152) + (0.319999992847442626953125f * _4135)) + (0.2199999988079071044921875f * float(_3966));
    float _4210 = breeze(_4128, camera_1_m0.frame.x - ((0.0350000001490116119384765625f + (0.1599999964237213134765625f * _4195)) + (0.078000001609325408935546875f * _4034))) + (0.115000002086162567138671875f * sin(((camera_1_m0.frame.x * (3.36999988555908203125f + (0.7200000286102294921875f * _4030))) + (_4034 * 19.0f)) + _4052));
    float _4215 = chalk(_4128);
    cut = (lerp(0.15399999916553497314453125f, 0.2520000040531158447265625f, _4135) * (((0.3440000116825103759765625f + (0.4799999892711639404296875f * _4034)) + (0.670000016689300537109375f * _4146)) + (0.2800000011920928955078125f * _4152))) * lerp(0.23999999463558197021484375f, 1.0f, smoothstep(0.430000007152557373046875f, 1.480000019073486328125f, length((abs(_4128) - float2(25.0f, 0.0f)) * float2(0.519999980926513671875f, 0.2899999916553497314453125f))));
    if (abs(localX) > 25.700000762939453125f)
    {
        _3970 = !_4010;
    }
    else
    {
        _3970 = false;
    }
    if (_3970)
    {
        if (!(_4052 > 0.0f))
        {
            _3972 = camera_1_m0.light.z > 6.0f;
        }
        else
        {
            _3972 = true;
        }
        float2 _4248 = abs(_4128) - float2(26.25f, 4.150000095367431640625f);
        cut *= lerp(0.14000000059604644775390625f, 1.0f, smoothstep(0.14000000059604644775390625f, 0.5099999904632568359375f, length(_4248 - float2(clamp(_4248.x, 0.310000002384185791015625f, _3972 ? 1.17999994754791259765625f : 0.38999998569488525390625f), 0.0f)) + (0.0599999986588954925537109375f * (_4034 - 0.5f))));
    }
    root = float3(x, 0.0f, _4052);
    float _4263 = _4001.y;
    uint _4271 = nearBoots(root.xz) ? uint(clamp(camera_1_m0.contacts.x, 0.0f, 4294967040.0f)) : 0u;
    for (;; j++)
    {
        if (all(bool2(uint2(0u, 0u).x == loop_bound.x, uint2(0u, 0u).y == loop_bound.y)))
        {
            break;
        }
        loop_bound -= uint2(uint(loop_bound.y == 0u), 1u);
        if (j <= _4271)
        {
            _3979 = _4263 > 0.5f;
        }
        else
        {
            _3979 = false;
        }
        if (!_3979)
        {
            break;
        }
        _point = camera_1_m0.ball.xzy - float3(0.0f, 0.0f, camera_1_m0.spin.z);
        if (j < _4271)
        {
            _point = camera_1_m0.boots[min(j, 15u)].xyz;
        }
        float2 _4318 = root.xz - _point.xy;
        float _4319 = dot(_4318, _4318);
        if (_4319 < 0.2899999916553497314453125f)
        {
            _3983 = _point.z < 0.2899999916553497314453125f;
        }
        else
        {
            _3983 = false;
        }
        if (_3983)
        {
            _3985 = _point.z > (-1.0f);
        }
        else
        {
            _3985 = false;
        }
        if (_3985)
        {
            float _4346 = (1.0f - smoothstep(0.010999999940395355224609375f, (j == _4271) ? 0.28799998760223388671875f : 0.17200000584125518798828125f, _4319)) * (1.0f - smoothstep(0.0199999995529651641845703125f, 0.2899999916553497314453125f, _point.z));
            if (_4346 > weight)
            {
                press = _4318 * _4346;
                weight = _4346;
            }
        }
    }
    float _4367 = (cut * (_3958 ? (1.17999994754791259765625f + (0.4600000083446502685546875f * _4032)) : (_3960 ? (1.2200000286102294921875f + (0.4799999892711639404296875f * _4034)) : 1.21000003814697265625f))) * lerp(1.0f, 0.790000021457672119140625f, smoothstep(0.25f, 0.689999997615814208984375f, camera_1_m0.projection.y / camera_1_m0.projection.z));
    float _4378 = _3958 ? (0.579999983310699462890625f * _4367) : (_3960 ? (0.14000000059604644775390625f + (0.86000001430511474609375f * cut)) : (0.18600000441074371337890625f + (cut * (0.769999980926513671875f + (1.38999998569488525390625f * _4030)))));
    float _4386 = (((0.37999999523162841796875f + (0.3400000035762786865234375f * _4195)) + (0.0900000035762786865234375f * _4030)) * _4210) * (1.0f - (0.579999983310699462890625f * _4215));
    float _4390 = dot(camera_1_m0.angle.xy, float2(0.959999978542327880859375f, 0.319999992847442626953125f));
    float2 _4420 = camera_1_m0.angle.xy + (float2(-camera_1_m0.angle.y, camera_1_m0.angle.x) * ((_4032 - 0.5f) * 1.12000000476837158203125f));
    float2 _4424 = (_4420 * (_4001.x - 0.5f)) * _4378;
    float2 _4434 = ((root.xz + _4424) + ((_4420 * ((_4367 * ((((_4036 - 0.5099999904632568359375f) * 0.540000021457672119140625f) + 0.064999997615814208984375f) + (_4386 * (1.0f - weight)))) * _4263)) * _4390)) + ((press * _4263) * 0.62000000476837158203125f);
    p = float3(_4434.x, ((((_4367 * (1.0f - ((0.38999998569488525390625f * _4386) * _4386))) * (1.0f - (0.88999998569488525390625f * weight))) * (1.0f - (0.3499999940395355224609375f * _4215))) * _4263) - 0.0040000001899898052215576171875f, _4434.y);
    if (_4010)
    {
        p.y += rise(x, _4052);
    }
    float _4457 = canopy(float3(localX, 0.0489999987185001373291015625f, _4052));
    float _4468 = clamp(((((0.07500000298023223876953125f + (0.09700000286102294921875f * _4036)) + (0.2700000107288360595703125f * _4146)) + (0.546999990940093994140625f * _4138)) + (0.01400000043213367462158203125f * _4210)) + (0.07400000095367431640625f * _4152), 0.0f, 1.0f);
    float _4497 = clamp(((0.1599999964237213134765625f + (0.62000000476837158203125f * _4468)) + ((0.2700000107288360595703125f * exp(-sq(((_4052 + 1.36000001430511474609375f) + (localX * 0.14200000464916229248046875f)) / 5.36999988555908203125f))) + (0.14000000059604644775390625f * cos((0.504000008106231689453125f * localX) - (0.4339999854564666748046875f * _4052))))) - (0.119999997317790985107421875f * _4457), 0.0f, 1.0f);
    float _4502 = max(camera_1_m0.frame.w, _4457);
    float _4514 = _4215 * 0.17000000178813934326171875f;
    float3 _4515 = lerp(lerp(lerp(lerp(float3(0.300000011920928955078125f, 0.512000024318695068359375f, 0.1780000030994415283203125f), float3(0.856000006198883056640625f, 0.892000019550323486328125f, 0.3869999945163726806640625f), float3(_4468, _4468, _4468)) + (float3(0.11699999868869781494140625f, 0.02300000004470348358154296875f, 0.0350000001490116119384765625f) * (_4149 - 0.449999988079071044921875f)), lerp(float3(0.0579999983310699462890625f, 0.17000000178813934326171875f, 0.16300000250339508056640625f), float3(0.3190000057220458984375f, 0.495999991893768310546875f, 0.287000000476837158203125f), float3(_4468, _4468, _4468)), float3(_4457, _4457, _4457)), lerp(float3(0.046999998390674591064453125f, 0.13500000536441802978515625f, 0.17599999904632568359375f), float3(0.2899999916553497314453125f, 0.545000016689300537109375f, 0.3919999897480010986328125f), float3(_4497, _4497, _4497)), float3(camera_1_m0.frame.w, camera_1_m0.frame.w, camera_1_m0.frame.w)), lerp(float3(1.0f, 0.982999980449676513671875f, 0.8719999790191650390625f), float3(0.69900000095367431640625f, 0.7530000209808349609375f, 0.65100002288818359375f), float3(_4502, _4502, _4502)), float3(_4514, _4514, _4514));
    sun = tuftLight(root.xz, false);
    if (camera_1_m0.frame.w > 0.004999999888241291046142578125f)
    {
        sun *= (0.589999973773956298828125f + (0.4099999964237213134765625f * tuftLight(root.xz, true)));
    }
    if (!(_4052 > 2.0f))
    {
        _3991 = _4052 < (-10.0f);
    }
    else
    {
        _3991 = true;
    }
    if (_3991)
    {
        sun *= (1.0f - (((1.0f - meadowVisibility(villageDepth, sunTown(float3(localX, 0.054999999701976776123046875f, _4052)), 0.980000019073486328125f)) * 0.910000026226043701171875f) * (smoothstep(0.38999998569488525390625f, 0.709999978542327880859375f, _4515.y) * (1.0f - camera_1_m0.frame.w))));
    }
    root = float3(root.x + _4424.x, 0.0f, root.z + _4424.y);
    Facet _4584 = { projectPoint(p.xz - camera_1_m0.eye.xy, p.y), root, _4001, 14u, float4(_4515 * lerp(float3(0.2899999916553497314453125f, 0.439999997615814208984375f, 0.569999992847442626953125f), float3(1.0f, 1.0f, 1.0f), float3(sun, sun, sun)), frac((3.230000019073486328125f * _4034) + (0.589999973773956298828125f * _4036)) + (_3960 ? (_3964 ? 6.0f : 4.0f) : (_3958 ? 2.0f : 0.0f))), (((0.689999997615814208984375f * _4386) * _4390) * _4367) / _4378 };
    gl_Position = _4584.position;
    pos = _4584.pos;
    uv = _4584.uv;
    kind = _4584.kind;
    tint = _4584.tint;
    streetShift = _4584.streetShift;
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
