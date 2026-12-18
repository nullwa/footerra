# Bicycle Kicks

**[▶ Play the GitHub Pages copy](https://leomarston.github.io/bicycle-kicks/)** · [Original Rive release](https://bicycle-kicks-e179jl.uat.rive.to/)

![Official Bicycle Kicks preview](bicycle-kicks-cover.png)

This repository preserves the published Rive game file and includes its own small web player. It is not the creator’s editable Rive project or source history. The game file is unmodified; only the surrounding web player has been replaced. This copy does not use the original publisher’s Rive Cloud namespace or sign-in.

## Files

- `bicycle-kicks.riv` is the published game.
- `index.html` and `player.js` are the standalone web launcher.
- `rive.js`, `rive.wasm`, and `rive_fallback.wasm` are the MIT-licensed [Rive WebGL2 runtime](https://github.com/rive-app/rive-wasm), version 2.60.0. The runtime license is included separately. The bundled fonts have their own notices. No general license is asserted for the game.

## Run locally

Run `python3 -m http.server 8000` from this folder, then open `http://localhost:8000` in a modern WebGL 2 browser.
