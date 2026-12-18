# How the kids are animated (from `shaders/Forward/wgsl_01.wgsl`)

Line numbers below refer to `shaders/Forward/wgsl_01.wgsl`.

## The short version

There are no keyframed player animations in the .riv. Each frame the game code (the wasm) computes a skeleton pose for every player and uploads it as matrices. The vertex shader skins the single shared mesh (`blob_Forward` + `blob_Triangles`) with those matrices. On top of that it adds procedural secondary motion: ponytail, shirt, sleeves and wind. The face is painted in the fragment shader from a few emotion values.

So the run, kick, bicycle kick and celebration motions themselves are computed in the wasm. The shader only applies them, plus the cloth and hair follow-through.

## Uniform layout

```
Skeletons (group 0, binding 1)                     lines 13-21
  joint:    mat4x4[120]   = 8 players x 15 slots
  lineup:   vec4          team-line / dropped-bag placement
  idleWind: vec4[2]       one wind value per player (8)
  sleeves:  vec4[4]       per player, left/right sleeve slide (8 x 2)
  fabric:   vec4[16]      per player: drift + lag (shirt inertia)
  bike:     vec4          bike world position
  rolling:  vec4          xy = bike lean (cos, sin), zw = wheel spin (cos, sin)

Lens (camera, group 0, binding 0)                  lines 1-11
  eye, projection, angle  a custom projection (project(), line 97)
  frame.x                 time (drives hair waves, blinking)
  impact                  impact-frame flag (changes depth bias)
  light.w                 mode switch: < -2.5 means "walk" (menu/poster crowd), -2 means portrait
  ball, boots[16]         ball and boot positions (used for contact and shading)
```

## Per-player slots: 14 bones + 1 "channel" matrix

`base = id * 15` (line 333). Slots 0-13 are bone matrices. Slot 14 is not a bone; it packs animation channels the shader reads:

| slot 14 column | Read as | Used for |
|---|---|---|
| `[0]` | `play`: `.x` run (line 1812), `.y` focus (1811) | ponytail swing (`play.x`), smile drops while focused |
| `[1]` | `articulation`: `.x/.y` left/right clavicle | shoulder slack (line 449); arms-up `cheer` on the face (2075) |
| `[2]` | `feeling`: `.x` joy, `.y` shout, `.w` flutter phase | mouth shape and size (1955-2080), cloth flutter (431) |
| `[3]` | `motion`: `.x` trail, `.y` lift, `.z` activity | how far fabric trails and lifts, how "active" cotton looks (430-436) |

## Skinning (lines 333-356)

Each vertex has two bones and one blend weight:

```
boneA = position.w          boneB = weights.x          blend = weights.y
m = jointA * (1 - blend) + jointB * blend      (linear blend, 2 bones)
```

Torso vertices get their blend clamped to 0.96-1.0 so the chest stays rigid.

The packed vertex layout (`PackedVertex`, line 23; unpacked by `expandVertex`, line 93):

```
position  vec3 f32
normal    vec3 f32
weights   vec3 f32      (blend, extra u, extra v)
id        u32           which of the 8 kids the vertex belongs to
fields    u32           byte0 = bone A, byte1 = material id, bytes 2-3 = bone B
```

## Material ids decide behaviour (`mat = normal.w`, line 200)

- `>= 40`: bike (`streetBike`, line 169). Wheels spin around hubs at x = +/-0.47, y = 0.297, then the whole bike leans.
- `32-39`: school bag dropped on the ground (`droppedBag`, line 134), hidden in walk mode.
- `7`, `18`, `21-31`: hair and accessories. Each style is kept only for the kid that owns it and collapsed to a hidden point for the others (lines 300-318). That's how one mesh gives 8 different kids.
- `0` with bones 10/12: shirt body, whose hem rises with sleeve `slide` (lines 509+).

## Procedural secondary motion

- **Ponytail (lines 368-388):** sways with a sine wave over time, and swings back and up with the run channel `play.x`.
- **Shirt and sleeves:** `slide` (from `rig.sleeves`) lifts the hem and shortens sleeves. The hem height uses a per-kid `lengths[8]` table.
- **Fabric inertia:** `rig.fabric` drift and lag push cloth opposite to motion.
- **Wind:** `rig.idleWind` adds idle flutter, combined into `cotton = min(1, activity + 0.57*wind)`.
- **Body shape:** kids 2 and 5 get wider hips and legs below y = 1.09 (lines 392-407).

## Faces (`expression`, line 1780; fragment shader)

There's no face geometry animation. The mouth, brows and cheeks are painted per pixel:

```
smile = base(id) - 0.56*focus + 0.434*cheer + 0.634*joy
corner = 41 + 8*joy + 5*shout            (mouth width)
```

`cheer` comes from the clavicles (arms up), so raising the arms makes the kid smile.

## Other notes

- The bike reuses the same rig buffer: one lean rotation and one wheel rotation, no bones.
- Walk mode (`light.w < -2.5`) replaces the game channels with fixed values (activity 0.43, no wind), which gives the menu and poster crowd a simple walk.
- Outlines come from a separate inflated-hull pass: the `edge` vertex shader (line 2370) and the `line` fragment shader (line 2526), coloured `INK = (0.114, 0.092, 0.111)`.

## Not covered here

- How the wasm builds the 14 bone matrices (the run, kick and bicycle poses). That needs the wasm decompile.
- What the 3 floats in `weights.yzw` mean beyond the blend (hair tip, sleeve u and so on). They're used in many branches.
- The bone hierarchy: which slot is which bone. Only slot 2 (`ribs`, line 947) and slots 4 and 7 (lines 871-873) are named in the shader.
