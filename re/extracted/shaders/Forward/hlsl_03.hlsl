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
};

struct Skeletons
{
    row_major float4x4 joint[120];
    float4 lineup;
    float4 idleWind[2];
    float4 sleeves[4];
    float4 fabric[16];
    float4 bike;
    float4 rolling;
};

struct PackedVertex
{
    float3 position;
    float3 normal;
    float3 weights;
    uint id;
    uint fields;
};

struct Vertex
{
    float4 position;
    float4 normal;
    float4 weights;
    uint id;
};

struct Lit
{
    float4 position;
    float3 normal;
    float3 world;
    float3 local;
    uint2 item;
    float2 uv;
    float2 fold;
};

cbuffer camera : register(b0)
{
    Lens camera_1_m0 : packoffset(c0);
};


static float4 gl_FragCoord;
static float3 normal;
static float3 world;
static float3 local;
static uint2 item;
static float2 uv;
static float2 fold;
static float4 _1840;

struct SPIRV_Cross_Input
{
    float3 normal : TEXCOORD0;
    float3 world : TEXCOORD1;
    float3 local : TEXCOORD2;
    nointerpolation uint2 item : TEXCOORD3;
    float2 uv : TEXCOORD4;
    float2 fold : TEXCOORD5;
    float4 gl_FragCoord : SV_Position;
};

struct SPIRV_Cross_Output
{
    float4 _1840 : SV_Target0;
};

float3 primary(float moon)
{
    return normalize(lerp(float3(-1.559999942779541015625f, 1.0f, -0.87999999523162841796875f), float3(0.637000024318695068359375f, 1.0f, -0.37999999523162841796875f), float3(moon, moon, moon)));
}

float rake(float3 n, float moon)
{
    return max(dot(n, primary(moon)), (moon * dot(n, float3(-0.553588926792144775390625f, 0.790841281414031982421875f, -0.2609776556491851806640625f))) - 0.14000000059604644775390625f);
}

float seedOak(float2 p)
{
    float3 a = float3(0.0f, 0.0f, 0.0f);
    a = frac(p.xyx * float3(0.103100001811981201171875f, 0.10300000011920928955078125f, 0.097300000488758087158203125f));
    float _263 = dot(a, a.yxz + float3(33.3300018310546875f, 33.3300018310546875f, 33.3300018310546875f));
    a += float3(_263, _263, _263);
    return frac((a.x + a.y) * a.z);
}

float leafMass(float2 p)
{
    float2 _285 = floor(p);
    float2 _286 = frac(p);
    float2 _290 = (_286 * _286) * (float2(3.0f, 3.0f) - (_286 * 2.0f));
    return lerp(lerp(seedOak(_285), seedOak(_285 + float2(1.0f, 0.0f)), _290.x), lerp(seedOak(_285 + float2(0.0f, 1.0f)), seedOak(_285 + float2(1.0f, 1.0f)), _290.x), _290.y);
}

float canopy(float3 p)
{
    bool _363 = camera_1_m0.projection.z == 22.0f;
    bool2 _366 = bool2(_363, _363);
    float2 _367 = (p.xz + (float2(1.559999942779541015625f, 0.87999999523162841796875f) * p.y)) + float2(_366.x ? float2(-4.0f, -2.5f).x : float2(0.0f, 0.0f).x, _366.y ? float2(-4.0f, -2.5f).y : float2(0.0f, 0.0f).y);
    float _391 = max(((-_367.y) - 12.69999980926513671875f) + (3.6099998950958251953125f * sin((0.30099999904632568359375f * _367.x) + 0.680000007152557373046875f)), _367.y - ((2.6800000667572021484375f + (3.28999996185302734375f * cos((0.268999993801116943359375f * _367.x) + 1.2999999523162841796875f))) + (0.959999978542327880859375f * cos((0.731000006198883056640625f * _367.x) - 0.800000011920928955078125f))));
    if (_391 < (-4.400000095367431640625f))
    {
        return 0.0f;
    }
    float2 _403 = float2(_367.x - (0.250999987125396728515625f * _367.y), _367.y + (0.31099998950958251953125f * _367.x));
    float _405 = leafMass(_403 * float2(0.64999997615814208984375f, 0.87999999523162841796875f));
    float _407 = leafMass(_403 * float2(1.61000001430511474609375f, 2.21000003814697265625f));
    float _420 = leafMass((_403 * float2(4.599999904632568359375f, 6.13000011444091796875f)) + (float2(sin((1.07000005245208740234375f * camera_1_m0.frame.x) + (19.0f * _405)), cos((1.35000002384185791015625f * camera_1_m0.frame.x) + (21.0f * _407))) * 0.061999998986721038818359375f));
    float _425 = ((0.430000007152557373046875f * _405) + (0.38999998569488525390625f * _407)) + (0.180000007152557373046875f * _420);
    return smoothstep(-0.540000021457672119140625f, 0.560000002384185791015625f, _391 + ((_425 - 0.4799999892711639404296875f) * 9.3999996185302734375f)) * (1.0f - (0.9769999980926513671875f * (1.0f - smoothstep(0.15199999511241912841796875f, 0.2709999978542327880859375f, _425 + (0.263000011444091796875f * (_420 - 0.5f))))));
}

float3 airColour(float3 col, float3 world_1)
{
    float _502 = smoothstep(1.2999999523162841796875f, 16.0f, dot(world_1.xz - camera_1_m0.eye.xy, float2(camera_1_m0.angle.y, -camera_1_m0.angle.x))) * (0.134000003337860107421875f + (0.05099999904632568359375f * camera_1_m0.frame.w));
    return lerp(col, lerp(float3(0.808000028133392333984375f, 0.77600002288818359375f, 0.6219999790191650390625f), float3(0.1509999930858612060546875f, 0.361000001430511474609375f, 0.619000017642974853515625f), float3(camera_1_m0.frame.w, camera_1_m0.frame.w, camera_1_m0.frame.w)), float3(_502, _502, _502));
}

void frag_main()
{
    bool _1875 = false;
    bool _1869 = false;
    bool _1873 = false;
    bool _1867 = false;
    bool _1877 = false;
    bool _1871 = false;
    Lit _1821 = { gl_FragCoord, normal, world, local, item, uv, fold };
    float3 _1881 = normalize(_1821.normal);
    float _1903 = 0.550000011920928955078125f + (0.449999988079071044921875f * sin((10.19999980926513671875f * _1821.world.y) - (camera_1_m0.frame.x * 8.0f)));
    float3 _1904 = lerp(float3(1.0f, 0.642000019550323486328125f, 0.06599999964237213134765625f), float3(1.0f, 1.0f, 0.640999972820281982421875f), float3(_1903, _1903, _1903));
    if (_1821.item.y == 1u)
    {
        _1867 = _1821.uv.x == 0.0f;
    }
    else
    {
        _1867 = false;
    }
    if (_1867)
    {
        _1869 = _1821.local.y < 1.5099999904632568359375f;
    }
    else
    {
        _1869 = false;
    }
    if (camera_1_m0.light.w == (-2.0f))
    {
        float _1929 = smoothstep(-0.5099999904632568359375f, 0.4099999964237213134765625f, dot(_1881, float3(0.87999999523162841796875f, 0.4699999988079071044921875f, -0.039999999105930328369140625f)));
        _1840 = float4(lerp(float3(0.114000000059604644775390625f, 0.092000000178813934326171875f, 0.111000001430511474609375f), float3(1.0f, 0.61000001430511474609375f, 0.1920000016689300537109375f), float3(_1929, _1929, _1929)), 1.0f);
        return;
    }
    float _1934 = (smoothstep(0.670000016689300537109375f, 0.79100000858306884765625f, rake(_1881, camera_1_m0.frame.w)) * (1.0f - ((1.0f - camera_1_m0.frame.w) * canopy(_1821.world)))) * (_1869 ? 0.07999999821186065673828125f : 1.0f);
    float3 _1938 = airColour(lerp(float3(0.114000000059604644775390625f, 0.092000000178813934326171875f, 0.111000001430511474609375f), lerp(float3(1.0f, 0.80400002002716064453125f, 0.4920000135898590087890625f), float3(0.25499999523162841796875f, 0.788999974727630615234375f, 1.0f), float3(camera_1_m0.frame.w, camera_1_m0.frame.w, camera_1_m0.frame.w)), float3(_1934, _1934, _1934)), _1821.world);
    if (_1821.item.y < 32u)
    {
        _1871 = float(_1821.item.x) == camera_1_m0.light.w;
    }
    else
    {
        _1871 = false;
    }
    if (_1871)
    {
        _1873 = _1821.item.y != 18u;
    }
    else
    {
        _1873 = false;
    }
    if (_1873)
    {
        _1875 = _1821.item.y != 7u;
    }
    else
    {
        _1875 = false;
    }
    if (_1875)
    {
        _1877 = _1821.item.y != 0u;
    }
    else
    {
        _1877 = false;
    }
    bool3 _1974 = bool3(_1877, _1877, _1877);
    _1840 = float4(float3(_1974.x ? _1904.x : _1938.x, _1974.y ? _1904.y : _1938.y, _1974.z ? _1904.z : _1938.z), 1.0f);
}

SPIRV_Cross_Output main(SPIRV_Cross_Input stage_input)
{
    gl_FragCoord = stage_input.gl_FragCoord;
    gl_FragCoord.w = 1.0 / gl_FragCoord.w;
    normal = stage_input.normal;
    world = stage_input.world;
    local = stage_input.local;
    item = stage_input.item;
    uv = stage_input.uv;
    fold = stage_input.fold;
    frag_main();
    SPIRV_Cross_Output stage_output;
    stage_output._1840 = _1840;
    return stage_output;
}
