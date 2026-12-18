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
js/render/environment.js  pitch and park textures, sky, cumulus, town, dappled leaf shade, night lights, goals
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
assets/rive/            drop .riv files here
assets/glTF, Textures/  Quaternius Stylized Nature MegaKit source (only read by the bake)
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
