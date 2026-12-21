# Overhead! — prototype

A 4v4 arcade football game in a sunny Mediterranean park, built around the bicycle kick. See the GDD for design and [docs/rive-migration.md](docs/rive-migration.md) for the Rive contract.

## Run it

Open `index.html` in a browser: no build step, no install. The page loads Three.js and fonts from a CDN, so it needs a connection on first load.

To try Rive files, serve the folder over http and open `index.html?rive=1`.

## Controls

| Key | Action |
| --- | --- |
| Arrows | Move |
| S / D / W / A / Space | Pass · shoot (hold) · through ball · lob · dash |
| Esc · M · N | Pause · sound · light mode (day, golden hour, dusk, night) |
| S / D / Space during a replay | Skip the goal replay |
| 1 · 2 · R | Practice: cross drill · bicycle drill · reset |
| ` (backtick) | Dev drawer |

## Project layout

```
index.html              markup and script order
css/style.css           HUD, menus, dev drawer
js/core/config.js       constants, helpers, event Bus, live TUNE values
js/core/game.js         simulation: rules, physics, AI, input handling; emits events, exposes snapshot()
js/render/post.js       renderer, camera, tilt-shift / bloom / colour grade
js/render/environment.js  pitch and park textures, sky, cumulus, street, painted hillside village, dappled leaf shade, night lights, goals
js/render/town-paint-data.js  generated: the painted village strips (day + night) as data URIs, so file:// still works
js/render/characters.js kid models (cel ramp + sun rim)
js/render/megakit.js    places the Stylized Nature MegaKit trees, bushes, plants and rocks
js/render/megakit-data.js  generated: the baked MegaKit models (do not edit, see below)
js/render/props.js      ball, rings, birds, particles buffer
js/render/posing.js     kid animation
js/render/look.js       light modes (day / golden / dusk / night), cross-faded
js/render/render.js     FX, sideline camera with punch-ins, goal replay, overlay, frame render
js/render/vfx.js        anime VFX: speed lines, starbursts, impact frames, shockwaves, SFX words
js/render/rive-adapter.js  optional Rive layers with fallback
js/audio.js             synthesised sound, driven by events
js/input.js             keyboard and touch
js/ui/hud.js            DOM HUD, driven by snapshot() and events
js/ui/flow.js           menus and screens
js/ui/devdrawer.js      live tuning panel
js/main.js              fixed 120 Hz loop
assets/art/             original painted backdrops and village strips (see assets/art/CREDITS.md)
assets/rive/            drop .riv files here
assets/glTF, Textures/  Quaternius Stylized Nature MegaKit source (only read by the bake)
assets/players/kid/     the stylised kid footballer mesh (Higgsfield), baked by tools/bake_players.py
tools/bake_megakit.py   bakes the MegaKit into js/render/megakit-data.js
docs/rive-migration.md  artboards, view models, triggers, swap checklist
```

**Rule:** `js/core/` never touches the DOM, Three.js or audio. It only emits on `Bus` and answers `snapshot()`. That is what lets a Rive HUD, a React Native shell or a server reuse it.

## Dev drawer

Press ` or ⚙. It tunes sun mode, sun angle, warmth, cloud drift, cloud shadows, grass density, leaf dapple, ink outline strength, camera aim, hit-stop, goal slow motion, replay length, bicycle slow motion (length and speed) and the bicycle-kick window. Values persist in this browser; **Copy JSON** puts them on the clipboard to paste into `TUNE` in `js/core/config.js`.

## Nature MegaKit

The park's trees, bushes, plants and rocks come from Quaternius' Stylized Nature MegaKit. So the game still opens from `file://` with no server, the glTF files are baked into one script, `js/render/megakit-data.js` (about 3 MB). It holds quantised meshes and downscaled textures. To change which models are used or their texture sizes, edit the lists at the top of `tools/bake_megakit.py`, then run:

```
python tools/bake_megakit.py
```

The script is plain Python with no packages and takes about 20 seconds. The game only needs `assets/glTF` and `assets/Textures` for the bake; the FBX, OBJ and Unity folders aren't used.

## Players

The match players are the two base meshes in `assets/players/` (male and female). The meshes have no skeleton, so `tools/bake_players.py` rigs them automatically and writes `js/render/players-data.js`:

- scales each mesh to height 1 and flattens tiptoe feet
- finds the crotch, armpits, neck, knees and ankles from cross-sections of the mesh
- builds the 13-bone skeleton of the game rig and works out blend weights; the arms are found by a flood fill from the fingertips
- lowers T- and A-pose arms to the sides
- tags every vertex as skin, shirt, shorts, socks, shoes, sole or hair, so the kit can paint it

`js/render/players.js` gives each match player a skinned mesh driven by the existing rig, so every `posing.js` animation applies: running, kicks, tackles, keeper dives, bicycle kicks, cheers and replays. Faces blink and react, and the shirt number sits on the back. Hair is a real mesh, generated to fit each model's skull. `HAIR_STYLES` has `crop`, `ponytail` (with a spring and a scrunchie) and `bob`, and each sets volume, the number of locks, and the hairline at the front, sides and back.

- **Looks:** `PLAYER_SKINS` in `players.js` holds one record per look: model, height, head scale, build (girth of torso, arms, legs and feet, applied around each bone), skin, hair colour, hair style, eyes and lips. Kit colours come from the team. To add a look, add a record and pick it in `PLAYER_LOOK_FOR`. Teams currently alternate male and female; keepers are male.
- **Gait:** the knee folds while the leg swings forward and gives slightly when the foot lands. Toes point as the foot leaves the ground and the heel strikes first. The curves are smooth bumps, and stride size eases over about 0.2 s when starting, stopping or turning. Longer legs take longer, slower strides. Posed moves (kicks, slides, dives, cheers) still ease in softly; see `poseKid` in `posing.js`.
- **Pace:** `TUNE.runSpeed` (dev drawer: Run speed) scales top speed; the default 0.78 gives about 5.8 m/s and 8.7 m/s on a dash. Set it to 1 for the original arcade pace.
- **Switches:** `TUNE.playerStyle` takes 0 (original kids), 1 (Bicycle Kicks kids) or 2 (these players). `TUNE.playerHeight` sets the height in metres; the default is 1.75 and the ball is 0.3 across. Both are in the dev drawer. Reload after changing the style so the ball is resized.

Rebuild after changing a mesh: `python tools/bake_players.py` (pure Python, about 5 seconds; it prints the joints it found).

## Bicycle Kicks assets (tutorial use)

Overhead! uses assets extracted from the Rive game *Bicycle Kicks* for an internal, non-commercial tutorial. Sources, permission and licences are listed in `assets/bicycle-kicks/CREDITS.md`.

- **Sounds:** `assets/sfx/` is baked into `js/audio-data.js`. Kicks, traps, steals, saves, bounces, posts, nets, kid voices and park ambience play with random variants; the whistle is still synthesised.
- **Hillside town:** `js/render/town-data.js` sits behind the street, recoloured in toon colours by `tools/bake_town.py`.
- **Kids:** `js/render/bkkid.js` puts the skinned kid mesh (`js/render/kid-data.js`) on the existing rig, so `posing.js` drives it. Faces blink, frown and shout along with the old face state, ponytails swing on a spring bone, and shirts carry their number on the back. Shown when `TUNE.playerStyle` is 1. `TUNE.strideRate` (dev drawer: Stride rate) sets how quickly the legs cycle.
- **Town windows:** the hillside walls get painted windows in the shader: shutters by day, some lit at night with the street's window light.
- **Backdrops:** the painted park (day) and floodlit (dusk, night) panoramas sit behind the title and menu.

Rebuild any baked file after changing its source:

```
python tools/bake_sfx.py
python tools/bake_town.py
python tools/bake_kid.py
```
