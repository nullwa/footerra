# Rive slots

Put exported `.riv` files here. Each one is optional: when a file is missing, the game uses its built-in HUD or callouts.

| File | Artboard | Replaces |
| --- | --- | --- |
| `hud.riv` | `HUD` | Score tiles, clock, hint strip |
| `callouts.riv` | `Callouts` | KICK OFF, GOAL!, SAVED!, BICYCLE KICK! banners |
| `touch.riv` | `Touch` | On-screen touch buttons |

Names, view-model properties and triggers are listed in [../../docs/rive-migration.md](../../docs/rive-migration.md).

To test, serve the `overhead` folder over http (Rive files can't load from `file://`) and open `index.html?rive=1`.
