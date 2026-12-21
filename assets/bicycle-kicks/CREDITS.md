# Bicycle Kicks assets

Extracted from the published Rive game file `bicycle-kicks.riv` (kept in `re/`) and used in Overhead!
for an internal, educational, non-commercial Rive tutorial, with the authors' permission.
Do not ship or sell these assets without confirming the licence with the authors.

| Folder | Contents | Used by |
|---|---|---|
| `town/` | hillside town mesh (no longer loaded: replaced by the painted village in `assets/art/`) (custom binary: positions, part table, index lists) | `tools/bake_town.py` → `js/render/town-data.js` |
| `kid/` | skinned kid mesh (40-byte vertices, 13 bones) and its index list | `tools/bake_kid.py` → `js/render/kid-data.js` |
| `backdrops/` | `park.jpg`, `floodlit.jpg` painted panoramas | no longer used: replaced by `assets/art/backdrop-*.jpg` |
| `../sfx/` | 47 sound effects and voices | `tools/bake_sfx.py` → `js/audio-data.js` |

The colours of the town and kids are not in the original meshes (the game paints them in shaders);
the toon colours here are Overhead!'s own. Fonts Barlow and Kaushan are SIL OFL: see `re/*-OFL.txt`.
