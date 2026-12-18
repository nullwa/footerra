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


static float4 gl_Position;
static int gl_InstanceIndex;
static float3 p;
static float2 uv;
static float4 c;
static float3 pos;
static float2 uv_1;
static uint kind;
static float4 tint;
static float streetShift;

struct SPIRV_Cross_Input
{
    float3 p : TEXCOORD0;
    float2 uv : TEXCOORD1;
    float4 c : TEXCOORD2;
    uint gl_InstanceIndex : SV_InstanceID;
};

struct SPIRV_Cross_Output
{
    float3 pos : TEXCOORD0;
    float2 uv_1 : TEXCOORD1;
    nointerpolation uint kind : TEXCOORD2;
    nointerpolation float4 tint : TEXCOORD3;
    nointerpolation float streetShift : TEXCOORD4;
    float4 gl_Position : SV_Position;
};

uint naga_mod(uint lhs, uint rhs)
{
    return lhs % ((rhs == 0u) ? 1u : rhs);
}

float promenade(float x)
{
    return ((30.0f * ((smoothstep(-7.099999904632568359375f, 1.89999997615814208984375f, camera_1_m0.eye.x) * 0.5f) + (smoothstep(10.1000003814697265625f, 19.1000003814697265625f, camera_1_m0.eye.x) * 0.5f))) - 15.0f) - x;
}

float rise(float x, float z)
{
    return (0.790000021457672119140625f * smoothstep(23.0f, 65.0f, promenade(x))) * clamp((z + 23.1499996185302734375f) / 4.25f, 0.0f, 1.0f);
}

float trafficX(float t)
{
    return 114.0f - (228.0f * frac((t + 14.0f) / 34.0f));
}

float breeze(float2 q, float t)
{
    float _165 = (2.1800000667572021484375f * t) - dot(q, float2(0.2899999916553497314453125f, 0.12999999523162841796875f));
    return (1.15999996662139892578125f * smoothstep(0.180000007152557373046875f, 0.89999997615814208984375f, (0.5f + (0.310000002384185791015625f * sin(_165))) + (0.189999997615814208984375f * sin((1.730000019073486328125f * _165) + (0.60000002384185791015625f * t))))) - 0.23999999463558197021484375f;
}

float fireflySpace(float3 ray, float3 delta, float clearance)
{
    return smoothstep(clearance * 0.60000002384185791015625f, clearance * 1.39999997615814208984375f, length(cross(ray, delta)));
}

float4 projectPoint(float2 offset, float height)
{
    bool _202 = false;
    bool _204 = false;
    float _214 = dot(offset, camera_1_m0.angle.xy);
    float _219 = dot(offset, float2(-camera_1_m0.angle.y, camera_1_m0.angle.x));
    float _224 = (camera_1_m0.eye.w * height) - (camera_1_m0.eye.z * _219);
    float _231 = (camera_1_m0.projection.z - (camera_1_m0.eye.w * _219)) - (camera_1_m0.eye.z * height);
    if (!(camera_1_m0.light.w < (-2.5f)))
    {
        if (camera_1_m0.impact.x != 0.0f)
        {
            _204 = camera_1_m0.option.y > 0.5f;
        }
        else
        {
            _204 = false;
        }
        _202 = _204;
    }
    else
    {
        _202 = true;
    }
    return float4((((_214 * camera_1_m0.angle.z) - (_224 * camera_1_m0.angle.w)) * camera_1_m0.projection.x) + ((camera_1_m0.light.w == (-2.0f)) ? (camera_1_m0.option.x * _231) : 0.0f), (((_224 * camera_1_m0.angle.z) + (_214 * camera_1_m0.angle.w)) * camera_1_m0.projection.y) + (_231 * camera_1_m0.projection.w), _231 - (_202 ? 0.3400000035762786865234375f : 2.0f), _231);
}

Facet projectWorld(uint instance, float3 vertex, float3 attr, float4 tint_1)
{
    bool _534 = false;
    bool _528 = false;
    uint j = 0u;
    float4 material = float4(0.0f, 0.0f, 0.0f, 0.0f);
    bool _508 = false;
    bool _502 = false;
    bool _496 = false;
    bool _490 = false;
    bool _484 = false;
    bool _538 = false;
    float height = 0.0f;
    bool _526 = false;
    float glow = 0.0f;
    bool _512 = false;
    bool _506 = false;
    bool _500 = false;
    bool _494 = false;
    bool _488 = false;
    float3 p_1 = float3(0.0f, 0.0f, 0.0f);
    bool _536 = false;
    bool _530 = false;
    float2 offset = float2(0.0f, 0.0f);
    float shift = 0.0f;
    bool _510 = false;
    bool _504 = false;
    bool _498 = false;
    bool _492 = false;
    bool _486 = false;
    uint2 loop_bound = uint2(4294967295u, 4294967295u);
    p_1 = vertex;
    uint _551 = uint(clamp(round(attr.z), 0.0f, 4294967040.0f));
    bool _554 = camera_1_m0.light.w < (-2.5f);
    if (_554)
    {
        _484 = _551 == 1u;
    }
    else
    {
        _484 = false;
    }
    if (_484)
    {
        _486 = instance > 0u;
    }
    else
    {
        _486 = false;
    }
    if (_486)
    {
        p_1.x = 10.0f - (2.5f * ((float(naga_mod(instance - 1u, 64u)) + 1.0f) - attr.x));
        p_1.z = (instance > 64u) ? lerp(-18.8999996185302734375f, 89.0f, attr.y) : lerp(-23.1499996185302734375f, -18.8999996185302734375f, attr.y);
        p_1.y = rise(p_1.x, p_1.z);
    }
    else
    {
        if (_554)
        {
            _488 = _551 == 1u;
        }
        else
        {
            _488 = false;
        }
        if (_488)
        {
            p_1.x = lerp(10.0f, 160.0f, attr.x);
        }
    }
    if (_554)
    {
        _490 = _551 >= 20u;
    }
    else
    {
        _490 = false;
    }
    if (_490)
    {
        _492 = instance >= 4u;
    }
    else
    {
        _492 = false;
    }
    if (_492)
    {
        if (!(_551 == 23u))
        {
            _494 = _551 == 24u;
        }
        else
        {
            _494 = true;
        }
        if (!_494)
        {
            _496 = _551 == 25u;
        }
        else
        {
            _496 = true;
        }
        if (!_496)
        {
            _498 = _551 == 33u;
        }
        else
        {
            _498 = true;
        }
        if (!(!_498))
        {
            _500 = p_1.z < (-34.0f);
        }
        else
        {
            _500 = true;
        }
        if (!_500)
        {
            _502 = p_1.z > (-11.0f);
        }
        else
        {
            _502 = true;
        }
        if (_502)
        {
            Facet _652 = { float4(0.0f, 0.0f, 2.0f, 1.0f), p_1, attr.xy, _551, tint_1, 0.0f };
            return _652;
        }
    }
    if (_551 == 16u)
    {
        p_1 = camera_1_m0.ball.xyz + (vertex * camera_1_m0.spin.z);
    }
    if (_551 == 12u)
    {
        _504 = tint_1.w < 0.5f;
    }
    else
    {
        _504 = false;
    }
    if (_504)
    {
        _506 = (p_1.x * camera_1_m0.impact.x) > 0.0f;
    }
    else
    {
        _506 = false;
    }
    if (_506)
    {
        float _684 = camera_1_m0.impact.w * 60.0f;
        float _690 = length((p_1.zy - camera_1_m0.impact.yz) * float2(0.772000014781951904296875f, 1.019999980926513671875f));
        float _716 = max(0.0f, ((min(_684, 36.0f) + max(_684 - 58.0f, 0.0f)) - 20.0f) - (8.6000003814697265625f * _690));
        p_1.x += ((camera_1_m0.impact.x * smoothstep(0.0f, 0.4000000059604644775390625f, min(min(p_1.y - 0.0199999995529651641845703125f, 2.0499999523162841796875f - p_1.y), 3.7200000286102294921875f - abs(p_1.z)))) * ((camera_1_m0.option.x * exp((((-1.34000003337860107421875f) * _690) * _690) - (0.37000000476837158203125f * _690))) + (((sin(_716 * 0.569999992847442626953125f) * 0.1019999980926513671875f) * exp((-0.105999998748302459716796875f) * _716)) * smoothstep(0.1599999964237213134765625f, 0.589999973773956298828125f, _690))));
    }
    if (_551 == 20u)
    {
        _508 = tint_1.w >= 100.0f;
    }
    else
    {
        _508 = false;
    }
    if (_508)
    {
        float _746 = 1.769999980926513671875f * tint_1.w;
        float _752 = max(0.0f, camera_1_m0.option.z - (0.085000000894069671630859375f * frac(_746)));
        float _759 = (abs(camera_1_m0.impact.x) * smoothstep(0.0f, 0.3400000035762786865234375f, _752)) * (1.0f - smoothstep(1.10000002384185791015625f, 1.62999999523162841796875f, _752));
        float _766 = frac((camera_1_m0.frame.x * (0.125f + (0.061999998986721038818359375f * frac(_746)))) + (0.310000002384185791015625f * _746));
        float _770 = smoothstep(0.070000000298023223876953125f, 0.1599999964237213134765625f, _766) * (1.0f - smoothstep(0.430000007152557373046875f, 0.589999973773956298828125f, _766));
        float _777 = sin(_746 + (camera_1_m0.frame.x * 10.0f));
        float _780 = attr.y * max(smoothstep(0.189999997615814208984375f, 0.23000000417232513427734375f, _766) * (1.0f - smoothstep(0.3499999940395355224609375f, 0.430000007152557373046875f, _766)), _759);
        float _793 = p_1.z;
        p_1.x += ((attr.x * ((0.0430000014603137969970703125f * sin(_746 + (camera_1_m0.frame.x * (1.16999995708465576171875f + (0.60000002384185791015625f * frac(_746)))))) + (0.111000001430511474609375f * (_770 * ((frac(0.75f * _746) > 0.5f) ? 1.0f : (-1.0f)))))) + ((0.120999999344348907470703125f * _780) * _777));
        p_1.y += ((attr.x * (((0.02500000037252902984619140625f * sin(_746 + (camera_1_m0.frame.x * 2.7599999904632568359375f))) - (0.03599999845027923583984375f * _770)) + (0.1040000021457672119140625f * _759))) + (_780 * (0.086000002920627593994140625f - ((0.041000001132488250732421875f * _777) * _777))));
        p_1.z += (((_793 > 17.0f) ? (-1.0f) : 1.0f) * ((attr.x * ((0.0610000006854534149169921875f * cos(_746 + (1.519999980926513671875f * camera_1_m0.frame.x))) + (0.119999997317790985107421875f * _770))) - (0.06800000369548797607421875f * _780)));
    }
    if (_551 == 34u)
    {
        p_1.x += (trafficX(camera_1_m0.frame.x) - 64.0f);
    }
    if (_551 == 35u)
    {
        float _855 = 6.280000209808349609375f * attr.y;
        p_1.x += (48.0f + (190.0f * (frac((camera_1_m0.frame.x + 9.0f) / 23.0f) - 0.5f)));
        p_1.y += ((0.4600000083446502685546875f * sin((camera_1_m0.frame.x * 1.5299999713897705078125f) + _855)) + (attr.x * lerp(0.026000000536441802978515625f, 0.2700000107288360595703125f * sin((camera_1_m0.frame.x * (24.0f + attr.y)) + _855), smoothstep(-0.5f, 0.1599999964237213134765625f, sin((camera_1_m0.frame.x * 2.3399999141693115234375f) + _855)))));
        p_1.z += (2.2999999523162841796875f * sin((0.63999998569488525390625f * camera_1_m0.frame.x) + (0.300000011920928955078125f * _855)));
    }
    if (!(_551 == 24u))
    {
        _510 = _551 == 25u;
    }
    else
    {
        _510 = true;
    }
    if (!_510)
    {
        _512 = _551 == 33u;
    }
    else
    {
        _512 = true;
    }
    if (_512)
    {
        p_1.x += (smoothstep(0.0900000035762786865234375f, 3.0f, p_1.y) * ((0.076999999582767486572265625f * breeze(p_1.xz, camera_1_m0.frame.x)) + (0.017999999225139617919921875f * cos((2.25f * camera_1_m0.frame.x) + (p_1.z * 0.86000001430511474609375f)))));
        if (_551 == 33u)
        {
            float _937 = p_1.z;
            float _941 = p_1.x;
            float _947 = p_1.x;
            float _952 = (0.02300000004470348358154296875f * sin(((3.1800000667572021484375f * camera_1_m0.frame.x) + (1.7000000476837158203125f * _937)) + _941)) + (0.0089999996125698089599609375f * sin((5.150000095367431640625f * camera_1_m0.frame.x) + (3.7000000476837158203125f * _947)));
            p_1.y += (_952 * attr.y);
            p_1.z += ((0.4600000083446502685546875f * _952) * (attr.x - 0.5f));
        }
    }
    material = tint_1;
    if (_551 == 32u)
    {
        p_1.x += ((p_1.y * 0.13500000536441802978515625f) * sin(((p_1.x * 4.719999790191650390625f) + (camera_1_m0.frame.x * 1.9700000286102294921875f)) + (p_1.z * 2.0899999141693115234375f)));
    }
    if (_551 == 15u)
    {
        float _992 = float(instance) + 1.0f;
        float4 _994 = frac(float4(0.61803400516510009765625f, 0.37339699268341064453125f, 0.849309980869293212890625f, 0.7196300029754638671875f) * _992);
        float _995 = _992 * 17.1700000762939453125f;
        float _1000 = (camera_1_m0.frame.x * (0.680000007152557373046875f + (0.550000011920928955078125f * _994.w))) + _995;
        p_1.x = (57.0f * _994.x) - 28.5f;
        p_1.z = (naga_mod(instance, 6u) == 5u) ? ((_994.y * 18.0f) - 9.0f) : ((naga_mod(instance, 3u) == 1u) ? (9.0f + (_994.y * 9.0f)) : ((-17.700000762939453125f) + (_994.y * 6.69999980926513671875f)));
        p_1.y = 0.37999999523162841796875f + ((_994.z * _994.z) * 1.730000019073486328125f);
        p_1 += float3((0.670000016689300537109375f * sin(_1000 * 0.5299999713897705078125f)) + (0.17000000178813934326171875f * sin(_1000 * 1.89999997615814208984375f)), (0.212999999523162841796875f * sin(_1000)) + (0.064999997615814208984375f * cos(2.7999999523162841796875f * _1000)), 0.449999988079071044921875f * cos(_1000 * 0.87000000476837158203125f));
        if (_554)
        {
            p_1.x = (camera_1_m0.eye.x + 5.0f) - (30.0f * frac(((camera_1_m0.eye.x + 5.0f) - p_1.x) / 30.0f));
            if (naga_mod(instance, 3u) == 1u)
            {
                p_1.z = ((_994.y > 0.5f) ? (-16.7199993133544921875f) : (-20.8299999237060546875f)) + (0.569999992847442626953125f * sin(_995 + (_1000 * 0.540000021457672119140625f)));
                p_1.y *= 0.680000007152557373046875f;
            }
            p_1.y += rise(p_1.x, p_1.z);
        }
        float _1095 = (_995 + (camera_1_m0.frame.x * (1.57000005245208740234375f + (1.37999999523162841796875f * _994.z)))) + (0.62000000476837158203125f * sin((0.910000026226043701171875f * camera_1_m0.frame.x) + _995));
        glow = (smoothstep(-0.4099999964237213134765625f, 0.949999988079071044921875f, sin(_1095)) * (0.7200000286102294921875f + (0.2800000011920928955078125f * sin((_1095 * 1.7000000476837158203125f) + _995)))) * smoothstep(0.1500000059604644775390625f, 0.930000007152557373046875f, camera_1_m0.frame.w);
        float2 _1119 = camera_1_m0.eye.xy + ((float2(-camera_1_m0.angle.y, camera_1_m0.angle.x) * camera_1_m0.eye.w) * camera_1_m0.projection.z);
        float3 _1128 = normalize(p_1 - float3(_1119.x, camera_1_m0.eye.z * camera_1_m0.projection.z, _1119.y));
        glow *= fireflySpace(_1128, p_1 - camera_1_m0.ball.xyz, 0.920000016689300537109375f);
        if (camera_1_m0.light.w >= 0.0f)
        {
            glow *= fireflySpace(_1128, p_1 - float3(camera_1_m0.option.x, 1.11000001430511474609375f, camera_1_m0.option.y), 1.309999942779541015625f);
        }
        for (;; j += 2u)
        {
            if (all(bool2(uint2(0u, 0u).x == loop_bound.x, uint2(0u, 0u).y == loop_bound.y)))
            {
                break;
            }
            loop_bound -= uint2(uint(loop_bound.y == 0u), 1u);
            if (!(j <= 2u))
            {
                break;
            }
            uint _1180 = min(j, 3u);
            if (camera_1_m0.marks[_1180].w > 0.0f)
            {
                glow *= fireflySpace(_1128, p_1 - float3(camera_1_m0.marks[_1180].x, 0.88999998569488525390625f, camera_1_m0.marks[_1180].y), 1.2400000095367431640625f);
            }
        }
        if (_554)
        {
            glow *= (1.0f - smoothstep(15.0f, 24.0f, camera_1_m0.eye.x - p_1.x));
        }
        material = float4(glow, _994.yw, 0.0f);
        if (glow < 0.017999999225139617919921875f)
        {
            Facet _1219 = { float4(0.0f, 0.0f, 2.0f, 1.0f), p_1, attr.xy, _551, material, 0.0f };
            return _1219;
        }
    }
    if (_551 == 13u)
    {
        if (camera_1_m0.light.w < (-2.5f))
        {
            p_1.x = (camera_1_m0.eye.x + 7.0f) - (30.0f * frac(((camera_1_m0.eye.x + 7.0f) - p_1.x) / 30.0f));
        }
        float _1251 = (camera_1_m0.frame.x * (0.634000003337860107421875f + (0.5099999904632568359375f * frac(tint_1.w * 1.35000002384185791015625f)))) + (tint_1.w * 13.72000026702880859375f);
        p_1.x += ((1.40999996662139892578125f * sin(_1251 * 0.5099999904632568359375f)) + (0.56099998950958251953125f * sin(_1251 * 1.37000000476837158203125f)));
        p_1.z += (0.620999991893768310546875f * cos(_1251 * 0.612999975681304931640625f));
        p_1.y += (0.4309999942779541015625f * sin(_1251 + 1.37000000476837158203125f));
        float _1289 = tint_1.w + (0.829999983310699462890625f * cos(2.0f * _1251));
        float2 _1298 = (((attr.xy * 2.0f) - float2(1.0f, 1.0f)) * ((naga_mod(uint(clamp(tint_1.w, 0.0f, 4294967040.0f)), 9u) == 0u) ? (0.108000002801418304443359375f + (0.0350000001490116119384765625f * frac(tint_1.w * 0.910000026226043701171875f))) : (0.041000001132488250732421875f + (0.0240000002086162567138671875f * frac(tint_1.w * 0.263999998569488525390625f))))) * (0.7400000095367431640625f + (0.2599999904632568359375f * sin(_1251 * 1.92999994754791259765625f)));
        p_1.x += dot(_1298, float2(cos(_1289), sin(_1289)));
        p_1.y += dot(_1298, float2(-sin(_1289), cos(_1289)));
    }
    offset = p_1.xz - camera_1_m0.eye.xy;
    if (_554)
    {
        _526 = _551 >= 20u;
    }
    else
    {
        _526 = false;
    }
    if (_526)
    {
        if (!(_551 == 31u))
        {
            _528 = _551 == 29u;
        }
        else
        {
            _528 = true;
        }
        if (_528)
        {
            if (_551 == 31u)
            {
                _530 = instance > 0u;
            }
            else
            {
                _530 = false;
            }
            if (_530)
            {
                Facet _1348 = { float4(0.0f, 0.0f, 2.0f, 1.0f), p_1, attr.xy, _551, material, 0.0f };
                return _1348;
            }
            offset = p_1.xz;
            if (instance > 0u)
            {
                offset = float2(p_1.z * 1.7200000286102294921875f, -p_1.x);
                p_1.y = (p_1.y * 0.769999980926513671875f) - 1.2999999523162841796875f;
            }
        }
        else
        {
            if (instance >= 4u)
            {
                float3 _1370 = p_1;
                float2 _1372 = _1370.xz - float2(23.200000762939453125f, -21.0f);
                float2 _1389 = float2(((5.0f - (30.0f * float(instance - 4u))) + (0.810000002384185791015625f * _1372.x)) + (0.25f * _1372.y), ((-13.80000019073486328125f) - (0.25f * _1372.x)) - (0.810000002384185791015625f * _1372.y));
                offset = _1389 - camera_1_m0.eye.xy;
                p_1.y = (p_1.y * 0.810000002384185791015625f) + rise(_1389.x, _1389.y);
                shift = p_1.x - _1389.x;
            }
            else
            {
                shift = float(instance) * 30.0f;
                offset.x -= shift;
                if (p_1.z > (-22.95999908447265625f))
                {
                    p_1.y += rise(p_1.x - shift, p_1.z);
                }
            }
        }
    }
    height = p_1.y;
    if (!(_551 == 23u))
    {
        _534 = _551 == 24u;
    }
    else
    {
        _534 = true;
    }
    if (!_534)
    {
        _536 = _551 == 33u;
    }
    else
    {
        _536 = true;
    }
    if (_536)
    {
        _538 = p_1.z > 0.0f;
    }
    else
    {
        _538 = false;
    }
    if (_538)
    {
        float _1463 = ((0.561999976634979248046875f - camera_1_m0.projection.w) + (0.829999983310699462890625f * (1.0f - smoothstep(1.2200000286102294921875f, 1.59000003337860107421875f, camera_1_m0.frame.y / camera_1_m0.frame.z)))) / camera_1_m0.projection.y;
        float _1479 = (((camera_1_m0.projection.z * _1463) + ((5.099999904632568359375f - camera_1_m0.eye.y) * (camera_1_m0.eye.z - (camera_1_m0.eye.w * _1463)))) / (camera_1_m0.eye.w + (camera_1_m0.eye.z * _1463))) - 4.840000152587890625f;
        height += (0.5f * (_1479 + sqrt((_1479 * _1479) + 0.039999999105930328369140625f)));
        if (camera_1_m0.impact.x != 0.0f)
        {
            height += (3.2000000476837158203125f * smoothstep(0.0f, 0.2700000107288360595703125f, camera_1_m0.option.z));
        }
    }
    float4 _1500 = projectPoint(offset, height);
    if (_551 == 15u)
    {
        float _1505 = material.z;
        material.x *= smoothstep(2.2000000476837158203125f, 5.5f, _1500.w);
        Facet _1538 = { float4(_1500.xy + ((((attr.xy * 2.0f) - float2(1.0f, 1.0f)) * float2(camera_1_m0.frame.z / camera_1_m0.frame.y, 1.0f)) * min(camera_1_m0.projection.y * (0.2199999988079071044921875f + (0.10999999940395355224609375f * _1505)), max(0.0f, _1500.w) * 0.104999996721744537353515625f)), _1500.zw), p_1, attr.xy, _551, material, 0.0f };
        return _1538;
    }
    Facet _1543 = { _1500, p_1, attr.xy, _551, material, shift };
    return _1543;
}

void vert_main()
{
    float _3743 = round(c.w * 255.0f);
    Facet _3749 = projectWorld(uint(gl_InstanceIndex), p, float3(uv, (_3743 >= 100.0f) ? 20.0f : _3743), float4(c.xyz, _3743));
    gl_Position = _3749.position;
    pos = _3749.pos;
    uv_1 = _3749.uv;
    kind = _3749.kind;
    tint = _3749.tint;
    streetShift = _3749.streetShift;
}

SPIRV_Cross_Output main(SPIRV_Cross_Input stage_input)
{
    gl_InstanceIndex = int(stage_input.gl_InstanceIndex);
    p = stage_input.p;
    uv = stage_input.uv;
    c = stage_input.c;
    vert_main();
    SPIRV_Cross_Output stage_output;
    stage_output.gl_Position = gl_Position;
    stage_output.pos = pos;
    stage_output.uv_1 = uv_1;
    stage_output.kind = kind;
    stage_output.tint = tint;
    stage_output.streetShift = streetShift;
    return stage_output;
}
