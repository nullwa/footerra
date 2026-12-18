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
| Esc · M · N | Pause · sound · light mode (day, golden hour, dusk) |
| 1 · 2 · R | Practice: cross drill · bicycle drill · reset |
| ` (backtick) | Dev drawer |

## Project layout

```
index.html              markup and script order
css/style.css           HUD, menus, dev drawer
js/core/config.js       constants, helpers, event Bus, live TUNE values
js/core/game.js         simulation: rules, physics, AI, input handling; emits events, exposes snapshot()
js/render/post.js       renderer, camera, tilt-shift / bloom / colour grade
js/render/environment.js  pitch and park textures, sky, clouds, town, trees, goals, canopy
js/render/characters.js kid models
js/render/props.js      ball, rings, birds, particles buffer
js/render/posing.js     kid animation
js/render/look.js       light modes (day / golden / dusk)
js/render/render.js     FX (particles, callouts, shake), camera follow, overlay, frame render
js/render/rive-adapter.js  optional Rive layers with fallback
js/audio.js             synthesised sound, driven by events
js/input.js             keyboard and touch
js/ui/hud.js            DOM HUD, driven by snapshot() and events
js/ui/flow.js           menus and screens
js/ui/devdrawer.js      live tuning panel
js/main.js              fixed 120 Hz loop
assets/rive/            drop .riv files here
docs/rive-migration.md  artboards, view models, triggers, swap checklist
```

**Rule:** `js/core/` never touches the DOM, Three.js or audio. It only emits on `Bus` and answers `snapshot()`. That is what lets a Rive HUD, a React Native shell or a server reuse it.

## Dev drawer

Press ` or ⚙. It tunes sun mode, sun angle, warmth, cloud drift, cloud shadows, grass density, camera aim, hit-stop, bicycle slow motion (length and speed) and the bicycle-kick window. Values persist in this browser; **Copy JSON** puts them on the clipboard to paste into `TUNE` in `js/core/config.js`.
