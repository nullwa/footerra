# Overhead! — Rive migration spec

**What this covers:** the exact contract between the game and Rive files, so artists can build `.riv` files that drop straight into the prototype and replace the built-in HUD and callouts with no code changes.

**How it works today:** the game core (`js/core/`) never draws anything. It emits **events** on `Bus` and exposes one flat **snapshot** per frame. The built-in renderer (Three.js + DOM + canvas) listens to these. `js/render/rive-adapter.js` listens to the same events and snapshot and forwards them to any `.riv` slot it finds. A slot whose file is missing keeps its built-in fallback.

## 1. Slots and artboards

| Slot | File | Artboard | State machine | View model | Replaces |
| --- | --- | --- | --- | --- | --- |
| `hud` | `assets/rive/hud.riv` | `HUD` | `HUD` | `HudVM` | `#score`, `#hint` (DOM) |
| `callouts` | `assets/rive/callouts.riv` | `Callouts` | `Callouts` | `CalloutVM` | Canvas banners (KICK OFF, GOAL!…) |
| `touch` | `assets/rive/touch.riv` | `Touch` | `Touch` | `TouchVM` | `#btns` touch buttons |

- Each slot is a full-screen transparent canvas layered over the 3D view. It uses `Fit.Layout`, so build artboards with **layout constraints**: score top-left, utility buttons top-right, hint top-centre, touch cluster bottom-right.
- Design at **1600 × 900 landscape** and check **430 × 900 portrait**. The HUD must keep the centre of the screen clear.
- Names are case-sensitive and must match the table exactly.

## 2. View-model properties (pushed every frame)

The adapter writes these on every live slot. Create only the properties a slot needs; missing ones are skipped.

| Property | Type | Range / values | Meaning |
| --- | --- | --- | --- |
| `aimX` | Number | −1 … 1 | Stick / arrow input, x |
| `aimY` | Number | −1 … 1 | Stick / arrow input, y (down is +) |
| `power` | Number | 0 … 1 | Shot charge. Gold band starts at 0.6 |
| `isCharging` | Boolean | | Shoot is held with the ball |
| `hasBall` | Boolean | | Your kid has the ball (drives PASS ↔ SWITCH labels) |
| `canBicycle` | Boolean | | Bicycle kick available: show the cyan BIKE! cue |
| `ballHeight` | Number | metres | For height meters or cues |
| `slowMo` | Boolean | | Bicycle-kick slow motion is running |
| `time` | Number | seconds left | Match clock (Infinity in practice) |
| `scoreHome` | Number | | Your team (teal) |
| `scoreAway` | Number | | Rivals (orange) |
| `golden` | Boolean | | Golden-goal period |
| `sunMode` | Enum | `day`, `golden`, `dusk` | Current light mode |
| `cameraSide` | Enum | `near` | Reserved for the Side toggle |
| `state` | Enum | `title`, `menu`, `kickoff`, `play`, `goal`, `paused`, `end` | Game state |

Strings set when a callout fires (callouts slot):

| Property | Type | Meaning |
| --- | --- | --- |
| `calloutText` | String | e.g. `GOAL!`, `SAVED!`, `BICYCLE KICK!` |
| `calloutSub` | String | Handwritten sub-line, e.g. `what a bicycle kick` |
| `goalKind` | Enum `normal`, `bicycle`, `golden`, `own` | Set just before `onGoal` fires |

## 3. Triggers (fired from core events)

| Trigger | Core event | Payload worth animating |
| --- | --- | --- |
| `onPass` | `pass` | `lob`, `through` |
| `onShoot` | `shoot` | `power`, `bike` |
| `onBicycleKick` | `bicycleKick` | fires twice: `phase: 'windup'` then `phase: 'contact'` |
| `onGoal` | `goal` | `team`, `bike`, `golden`, `ownGoal` → read `goalKind` |
| `onMiss` | `miss` | shot left play wide or over |
| `onSave` | `save` | `kind: 'catch' \| 'parry'` |
| `onWoodwork` | `woodwork` | `bar: true` for crossbar |
| `onReset` | `reset` | `reason: 'kickoff' \| 'drill'` |
| `onCallout` | `callout` | after `calloutText` / `calloutSub` are set |
| `onMatchEnd` | `matchEnd` | final `score` |

Fallback: if a file has **state-machine inputs instead of a view model**, the adapter uses inputs with the same names. Numbers and booleans become inputs, and triggers are fired. Enums and strings need a view model.

## 4. Motion targets

These are the timings the prototype already uses, so Rive animation should match them.

| Moment | Anticipation | Snap | Follow-through |
| --- | --- | --- | --- |
| Callout banner | — | scale 1.8 → 1.0 in 0.18 s, ease-out cubic | hold, fade over the last 20% of 1.0–2.3 s |
| Score pill change | — | squash 1.3 × 0.78 at 25% | stretch 0.9 × 1.12 at 55%, settle by 0.42 s |
| Bicycle cue | ring pulse at 14 Hz, scale ±15% | — | — |
| Bicycle contact | 0.2 s wind-up (`windup`) | hit-stop 70 ms | slow motion 0.55 s at 0.3× (live: `TUNE`) |
| Shot charge bar | cyan → gold (60%) → red | auto-fires at 100% after 0.8 s | — |

Hit-stop and slow-motion values are tunable in the dev drawer, so read them from the game, not from the file.

## 5. Asset swap checklist

For each slot:

1. [ ] Artboard, state machine and view-model names match section 1 exactly.
2. [ ] View model is set as the artboard's default, so `autoBind` picks it up.
3. [ ] Every property you bind is named as in section 2, with the same type.
4. [ ] Triggers are named as in section 3; animations listen to them, not to timers.
5. [ ] Layout constraints hold at 1600 × 900 and 430 × 900, and the play area stays clear.
6. [ ] Colours use the GDD tokens: teal `#1FA39A`, orange `#EF6B3B`, control yellow `#FFD23F`, bicycle cyan `#5FF0DD`, ink `#14313D`, paper `#FDF6E6`.
7. [ ] Fonts are embedded and OFL-licensed (Barlow Condensed, Kaushan Script), or text runs use them.
8. [ ] File exported to `assets/rive/<slot>.riv`.
9. [ ] Serve the folder over http (Rive files can't load from `file://`) and open `index.html?rive=1`.
10. [ ] The console shows `[rive] <slot>: view model`. The DOM fallback for that slot is hidden automatically.
11. [ ] Play one match and both drills: every trigger in section 3 should visibly fire.
12. [ ] Pin the runtime to an exact 2.x version in `RIVE_CONFIG.runtime` before release.

## 6. What stays outside Rive

The 3D scene (pitch, town, kids, ball, rings, particles) stays in Three.js. Rive owns flat UI: HUD, callouts, touch controls, menus. If menus move to Rive later, add a `menu` slot with triggers `onSelect`, `onBack` and a `menuIndex` number. The flow code in `js/ui/flow.js` already has single functions for each action, ready to call.
