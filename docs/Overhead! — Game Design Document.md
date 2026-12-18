# Overhead! — Game Design Document

Dec 18, 2026 · @Walee Eddine Sebiiy

## Overview

Overhead! is a 4v4 arcade football game for kids in a sunny park, built around one signature moment: the bicycle kick. It takes the readable, cosy feel of Bicycle Kicks and adds what that game lacks: a reason to keep playing (progression, a season, unlockables) and more ways to make the overhead kick happen.

**Pitch:** street football after school. Short 90-second matches, four kids a side, one button to pass and one to shoot, and the ball can be volleyed in the air at any moment.

**Pillars**

1. **Readable in one glance.** One controlled kid, one ring, one ball. Every action has a single button and a clear animation.
2. **The air is the stage.** Lobs, crosses and bounces create aerial chances; the bicycle kick is the high-skill, high-reward finish.
3. **Cosy, not competitive-toxic.** Warm art, kind feedback, no long menus. A match starts in under 10 seconds.
4. **Plays anywhere.** Keyboard, gamepad and touch are first-class; the same match runs on a phone and a laptop.

| Item | Target |
| --- | --- |
| Audience | Ages 8 and up, casual football fans, families playing 2P on one screen |
| Platforms | Web (prototype), then iOS and Android through React Native |
| Session length | 90-second match, 3 to 5 minutes per sitting |
| Players | 1P vs AI, 2P local co-op or versus, online versus |
| Business model | Open question: free with cosmetics, or premium |

## Reference teardown: Bicycle Kicks

Bicycle Kicks nails feel and onboarding but stops at the match: there is nothing to come back for. Notes come from playing the [published Rive build](https://bicycle-kicks-e179jl.uat.rive.to/) on 18 Dec 2026; the [archived copy](https://github.com/leomarston/bicycle-kicks) asserts no license for the game, so we study its design and build our own assets.

| Area | What it does | Keep, change or beat |
| --- | --- | --- |
| Front end | Title screen, then one row: Quick Play, Local 2P, Online, Training (“start here”), Free Practice | Keep the single row and the “start here” nudge |
| Format | 4v4 by default (F key toggles team size), 90-second clock, flip-card score tiles | Keep; add a sudden-death golden goal for draws |
| Difficulty | Three tiers: Just for Kicks, Recess Rivals, School Champs, each described in one line | Keep three tiers; tune AI by named traits, not hidden numbers |
| Training | 9 guided lessons: first touch, short pass, through ball, power shot, chip pass, aimed passes, lob for a bicycle, cross and volley. Skip, restart (T) and jump to drill (1 to 9) | Keep; add a star rating per lesson and a final “overhead” exam |
| Controls | 6 actions, each with an attack and a defence meaning (Pass/Press, Shoot/Poke, Through/Slide, Lob/Switch, Run/Switch, Dash). Rebindable, saved to the cloud | Keep the dual-meaning scheme; it halves what kids must learn |
| Input | Keys, two 2P key sets, gamepad, touch with stick side and button size options | Keep all; add haptics and a one-thumb mode |
| Feedback | “PASS!” bubbles over open teammates, yellow ring and arrow on your kid, power bar that turns gold at the sweet spot | Keep; add a bicycle-kick cue (see Player actions) |
| Options | Day and night (N), sound (M), camera side (V) | Keep; night adds floodlights and fireflies |
| Art | Painted backgrounds, Mediterranean square, 3D-rendered kids with painterly shading | Match the mood with our own art; see Art direction |
| Retention | None found: no profile, unlocks or season | Our main opportunity; see Modes and progression |

## Core loop and match rules

A match is one 90-second loop of win the ball, build, get it in the air, finish; the meta loop turns each match into stickers and progress.

*Diagram: A match loops through four beats; full time feeds the meta loop (core loop · 4 match beats, 3 meta steps)*

Getting the ball in the air is the beat Overhead! adds weight to: it is what makes bicycle kicks and volleys possible.

**Match rules**

- 4v4: one keeper and three outfield kids a side (2v2 and 3v3 selectable).
- 90 seconds of running clock. A shot in flight at zero is allowed to finish.
- Draw after 90 seconds: golden goal for up to 30 seconds, then a draw.
- No throw-ins, corners or offside. Low boards on the sidelines and beside the goals keep the ball in play.
- Kick-off by the team that conceded. All kids start in their own half.
- No fouls in the base game. A slide that wins the ball is clean; one that misses leaves the slider down for 0.6 seconds.

## Controls

Six actions, each with one meaning in attack and one in defence, so a new player learns six buttons, not twelve. The game reads context (who has the ball, how high it is) and picks the right one.

| Action | With the ball | Without the ball | Keys (P1) | Keys (2P Orange) | Gamepad |
| --- | --- | --- | --- | --- | --- |
| Pass | Ground pass to the kid calling “PASS!”, aimed by the stick | Switch to the kid nearest the ball | S | K | A |
| Shoot | Hold to charge, release on gold | Poke tackle; bicycle kick or volley if the ball is in reach in the air | D | L | B |
| Through | Pass into space ahead of a runner | Slide tackle | W | I | RT |
| Lob | Chipped pass or cross | Call the nearest teammate to press | A | J | Y |
| Dash | Knock the ball ahead and sprint | Burst of speed, 1.3 s cooldown | Space | ; | X |
| Move | Arrows |  | Arrows | Numpad or IJKL set | Left stick or D-pad |

System keys: Esc pause, R reset drill, T restart lesson, 1 to 9 jump to drill, V camera side, N day or night, M sound, C swap key sets. On gamepad: RB camera, LB skip, LT practice.

**Touch**

- Floating stick on the left half (side and button size selectable, as in the reference).
- Right cluster: Shoot (largest), Pass, Lob, Through, Dash. Labels change with context: SHOOT becomes POKE or BIKE!, PASS becomes SWITCH.
- New: **one-thumb mode** for small phones. Tap a teammate to pass to them, swipe toward goal to shoot, swipe up to lob.
- New: haptics on kicks, tackles and goals; a strong double pulse when a bicycle kick is available.

## Player actions, ball physics and the bicycle kick

The ball is a real 3D object with height, so every lob, bounce and deflection can become an aerial chance. The bicycle kick is the one move that turns an awkward high ball into the best shot in the game.

**Bicycle kick: the signature move**

*Diagram: A high ball in reach becomes a bicycle kick only if you press Shoot (bicycle kick flow · 1 decision, 3 outcomes)*

Ball height decides the move; the bicycle kick still needs the player to commit with Shoot.

- **Window:** ball between 0.95 m and 3.7 m high, within 2.5 m of the kid, not owned by anyone.
- **Cue:** a pulsing cyan ring on the ball, the Shoot button relabelled BIKE!, and a haptic double pulse. The reference has no cue, so players find it by accident.
- **Assist:** the ball is pulled onto the foot during a 0.2-second wind-up, so timing is forgiving but positioning still matters.
- **Reward:** the hardest shot in the game (about 35 m/s), 0.55 seconds of slow motion, a light trail and a banner. Keepers are 18 points worse at catching it.
- **Risk:** the kid lands and is down for 0.35 seconds; a miss leaves the counter-attack open.
- **Volley:** a lower ball (0.35 m to 0.95 m) gives a standing volley instead: quicker, less powerful.

**Tuning values (prototype)**

| Parameter | Value |
| --- | --- |
| Pitch | 64 × 40 m, goals 7.2 m wide × 2.5 m high |
| Run speed | 7.4 m/s; ×1.55 during dash (0.38 s, 1.3 s cooldown) |
| Ground pass | 9 to 24 m/s, scaled to distance, aimed 0.38 s ahead of the receiver |
| Lob | Arrives at 1.9 m height: chest to head, inside the bicycle window |
| Shot | 17 to 31 m/s; full charge in 0.8 s; release in the gold band for best accuracy |
| Gravity and bounce | 20 m/s² (arcade-floaty); bounce keeps 50% of vertical speed |
| Slide tackle | 11 m/s start, 0.35 s active, 0.6 s recovery |
| Keeper catch chance | 35% + 38% × reach − 3% per m/s over 16, clamped to 8% to 95%; failed catches are parried 55% of the time |

**Other actions**

- **Dribble:** the ball sits 0.55 to 0.9 m ahead of the carrier, further at speed. Opponents win it by poke (55% chance in reach) or slide.
- **Trap:** balls over 23 m/s bounce off outfield players half the time, so hard passes are a risk.
- **Posts and bar:** near misses clang and bounce out, with an “OFF THE POST!” banner.

## AI and difficulty

The AI plays simple, readable football: one kid presses the ball, the others hold a shape that slides with play. Difficulty changes named traits, so designers can tune one behaviour without breaking another.

**Roles**

- **Keeper:** tracks the ball across the goal mouth, steps out when the ball is within 16 m, dives on shots heading for the frame, and distributes after 0.9 s.
- **Defender:** holds the middle and shadows the ball’s side; becomes the presser when nearest.
- **Two forwards:** spread wide in attack and make runs into the box when the ball is wide and advanced. That run is what creates crosses and bicycle-kick chances.
- **Carrier:** dribbles at goal and swerves away from the nearest opponent. Shoots inside 19 m when the angle is open, crosses from wide areas, and passes under pressure.

| Trait | Sunday Kickabout | After-School Derby | Neighbourhood Legends | Your AI teammates |
| --- | --- | --- | --- | --- |
| Run speed (vs. you) | 80% | 90% | 99% | 93% |
| Decision delay | 0.55 s | 0.35 s | 0.20 s | 0.30 s |
| Tackles per second in reach | 0.5 | 1.0 | 1.7 | 1.0 |
| Shot error | High | Medium | Low; aims away from the keeper | Medium |
| Keeper reach | 0.9 | 1.25 | 1.6 | 1.3 |
| Passes under pressure | 45% | 65% | 85% | 70% |
| Tries a bicycle kick | Rarely | Sometimes | Often | Sometimes |

**Improvements over the prototype**

- No hidden rubber-banding: kids notice it and it feels unfair. Any help is visible and opt-in.
- **Offer a visible “Helping hand” toggle on the easiest tier only**: when you trail by two, the AI keeper’s reach drops by 10%.
- Teammates call “PASS!” only when the lane is open, and point to space for a through ball.

## Modes, training and progression

The reference has five good modes and no reason to return. Overhead! keeps the modes and adds a light season, a sticker album and daily challenges, all earned by playing, none sold for power.

| Mode | What it is | Status in prototype |
| --- | --- | --- |
| Quick Play | 1P vs AI, three difficulty tiers, team size 2v2 to 4v4 | Built in v1: 2v2 to 4v4, golden goal |
| Local 2P | Same screen, co-op vs AI or head-to-head, separate key sets or two gamepads | Not built |
| Online | Quick match with a nickname (A-Z, 0-9, 10 characters max), no chat | Not built |
| Training | 10 guided lessons with 1 to 3 stars each | Not built |
| Free Practice | Open pitch with drills on number keys, no clock | Built in v1: cross and bicycle drills, R to reset |
| New: Park Season | 7 matches across park, beach, rooftop and snow pitches, ending in a final; one season takes about 30 minutes | Proposed |
| New: Daily Kick | One fixed challenge a day, the same for everyone (“Score 2 bicycle kicks in 90 s”) | Proposed |

**Training lessons**

1. First touch: dribble two metres.
2. Short pass: pass to the kid calling “PASS!”.
3. Through ball: play into space ahead of a runner.
4. Power shot: release in the gold band.
5. Chip pass: lift the ball over a defender.
6. Aimed pass: steer a pass with up and down.
7. Lob for a bicycle: chip to a teammate at head height.
8. Cross and volley: cross from the wing, finish first time.
9. Defending: poke, slide and switch to win the ball back.
10. New, the exam: score a bicycle kick from a cross in open play. Passing it unlocks the bicycle kick celebration.

**Progression**

- **Sticker album:** each match earns sticker packs (kits, boots, hairstyles, goal celebrations, ball designs). Duplicates trade in for picks. Cosmetic only.
- **Skill badges** for feats: first bicycle kick, a hat-trick, a clean sheet, a goal from your own half.
- **Kid squad:** name and dress your four kids once; they appear in every mode, including online.
- **No energy timers and no loot boxes for money.** The audience includes children.

## Art direction and style guide

The look is a warm late-afternoon memory of playing football after school: painterly light, soft-focus town, crisp readable kids in the foreground. All art is our own; the reference sets the mood, not the assets.

**Principles**

1. **Foreground sharp, background soft.** Kids, ball and lines are crisp with dark outlines; the town and trees are blurred and warmed (tilt-shift depth of field).
2. **Golden hour by default.** Low warm sun from one side, long soft shadows, cool blue rim light from behind. Night mode swaps in floodlights, fireflies and lit windows.
3. **Chunky, friendly kids.** Big heads (about a quarter of body height), big eyes with highlights, simple kits. Each kid has a distinct hair silhouette, so a team reads at a glance.
4. **Hand-made UI.** Menus are notebook pages and tape; banners are bold slanted comic lettering with a dark outline.
5. **Colour means team.** Teal is always you; orange is always them. No other saturated teal or orange in the environment.

| Token | Hex | Use |
| --- | --- | --- |
| Team teal | #1FA39A | Your kits, your score tile, highlights |
| Team orange | #EF6B3B | Rival kits, rival score tile |
| Control yellow | #FFD23F | Ring and arrow on your kid, power bar, menu selection |
| Bicycle cyan | #5FF0DD | Bicycle-kick cue, ball trail |
| Ink | #14313D | Outlines, banner strokes, UI text |
| Paper | #FDF6E6 | Menu cards, HUD chips |
| Pitch greens | #4C8432 and #5A933A | Mowing stripes |
| Plaster | #F1D39C, #EFBF8C, #E7A979 | Town facades |
| Roof terracotta | #C4623E | Roof tiles |
| Shutter green | #2F8A74 | Window shutters |

**Type**

- Display: Barlow Condensed ExtraBold Italic for banners, score and menu labels.
- Handwriting: Kaushan Script for notes, hints and lesson cards.
- Both are under the SIL Open Font License and free to ship.

**Rendering recipe (Three.js prototype)**

- Toon materials with a four-step gradient; inverted-hull outlines, about 1.08×, in ink.
- Post-processing: render to a half-float target, two blur passes, then composite with a tilt-shift mask on the top third, soft bloom, ACES tone mapping, a warm grade, vignette and light grain.
- Instanced grass tufts and flowers off the pitch only; pollen motes in the air.

**Next art step**

Replace the code-built kids with authored, rigged glTF models: run, sprint, idle, pass, shot, slide, bicycle kick, keeper dive and two celebrations. That is the largest single jump in quality.

## Camera, HUD and game feel

A low broadcast camera from the near touchline keeps the town and sky in shot, which is what sells the setting; the HUD stays in the four corners so the middle belongs to play.

**Camera**

- Landscape: 7 m high, 25 m back, 34° field of view, looking slightly down at the play. About 29 m of pitch visible across the middle.
- Follows the ball horizontally, leading 3 m toward the attacking goal when a team has it; follows depth at 60%.
- Portrait phones: higher (11 m), wider lens (58°), plus a “turn your phone” hint.
- Shake on goals and bicycle kicks; never during normal play.
- New: a 2-second replay of every bicycle-kick goal from a low side angle, skippable with any button.

**HUD**

| Position | Element |
| --- | --- |
| Top left | Flip-card score tiles in team colours, match clock |
| Top centre | One contextual hint on a paper strip (changes with possession and ball height) |
| Top right | Sound and pause |
| Over your kid | Yellow ring at the feet, bobbing arrow above, power bar while charging |
| Over teammates | “PASS!” bubble on the best open receiver |
| Over the ball | Cyan ring when a bicycle kick is possible |
| Centre | Banners: KICK OFF, GOAL!, SAVED!, OFF THE POST!, BICYCLE KICK! |

**Game feel checklist**

- [ ] Hit-stop of 60 ms on a strong shot and on a tackle that wins the ball
- [ ] 0.55 s slow motion on a bicycle kick, easing back to full speed
- [ ] Grass and chalk particles on slides and hard kicks
- [ ] Net ripple and bulge when the ball goes in
- [ ] Crowd of watching kids reacts: turn to follow the ball, jump on goals
- [ ] Banner scale-in under 0.2 s, readable for 1.1 to 2.3 s

## Audio

Sound should feel like a real park: birds, distant traffic, kids shouting, and a punchy cartoon layer on top of every touch of the ball. The prototype synthesises all of this live (kick, whistle, cheer, whoosh); production replaces it with recorded sound.

| Layer | Content | Notes |
| --- | --- | --- |
| Ambience | Birds, breeze in trees, distant scooters and church bell; crickets and a fountain at night | Loops, crossfade with day and night |
| Ball | Soft touch, pass, power shot, volley, post clang, net swish | Pitch and volume scale with ball speed |
| Kids | “Pass!”, “Mine!”, “Shoot!”, laughs, celebration whoops | Short and unworded where possible for localisation |
| Crowd | The few watching kids cheer, groan and clap | Never a stadium crowd: this is a park |
| Referee | Short whistle for kick-off, triple whistle at full time |  |
| Stingers | Rising swoosh on bicycle-kick wind-up, drum hit on contact | Ducks other layers for 0.5 s |
| Music | Light acoustic guitar and ukulele for menus; none during play by default | Toggle in options |

## Tech architecture

Keep the match simulation as plain TypeScript with no rendering code in it. Then the same game core runs in the web prototype, in React Native, and on a server for online play.

*Diagram: One TypeScript game core runs on web, mobile and the server (architecture · 4 layers around one game core)*

Only the shells and the presentation layer change per platform; the game core and services are written once.

**Decisions**

- **Fixed 120 Hz simulation**, rendering interpolated. This already holds in the prototype.
- **Deterministic core:** replace every `Math.random()` with a seeded generator, so online play can use rollback and replays can be re-simulated from inputs alone.
- **3D on mobile:** React Three Fiber on `expo-gl` reuses the Three.js scene code. Check performance on a mid-range Android phone before committing. The fallback is a 2.5D Skia renderer over the same core.
- **UI and HUD in Rive:** menus, banners and the paper-note cards as Rive files driven by data binding, through the new `@rive-app/react-native` runtime. This is where Rive is strongest.
- **Assets:** characters as glTF with baked animations; textures in KTX2; total first download under 25 MB.
- **Online:** two players, authoritative relay plus rollback, 3 frames of input delay at most. Nicknames from A to Z and 0 to 9, no chat.

## Improvements over the reference and roadmap

The biggest gains come from giving players a reason to return and from making the bicycle kick learnable rather than accidental. Visual polish matters, but it comes after those two.

| Improvement | Why it matters | Size |
| --- | --- | --- |
| Park Season, sticker album, skill badges | The reference has no retention at all | Large |
| Bicycle-kick cue, BIKE! button label, exam lesson | Turns the signature move from luck into skill | Small |
| Replay of bicycle-kick goals | Shareable moment; the clip is the marketing | Medium |
| One-thumb touch mode and haptics | Phones are the main platform after launch | Medium |
| Golden goal for draws | Ends matches on a high instead of a shrug | Small |
| Multiple pitches (park, beach, rooftop, snow) | Variety without new rules | Medium per pitch |
| Daily Kick challenge | A reason to open the game each day | Small |
| Kid squad customisation | Ownership; feeds cosmetics | Medium |

*Diagram: Four phases from prototype to launch, each opened by a gate (roadmap · 4 phases, 3 gates)*

The prototype phase is nearly done; the first gate is a playtest with real kids.

## Risks and open questions

The two risks that could sink the project are looking too close to the reference and 3D performance on cheap phones; both have clear mitigations.

| Risk | Mitigation |
| --- | --- |
| Looks or reads like a copy of Bicycle Kicks | Original name, characters, kits, town and UI art; distinct features (season, stickers, replays); never ship assets taken from the reference |
| 3D too slow on low-end Android | Profile on a mid-range phone early; merge character meshes; drop outlines and post-processing in a “lite” mode; 2.5D Skia fallback |
| Bicycle kick too easy, so every goal is one | Keep the window narrow, keep keepers stronger against high shots, and only cue it when the ball is really reachable |
| Online cheating or desync | Deterministic core, server relay, input-only messages |
| Child safety and store rules | No chat, preset nicknames or filtered A to Z input, no ads to under-13s, no paid loot boxes |

**Open questions**

- [ ] Free with cosmetics, or premium at a fixed price?
- [ ] Is online in the first release, or a later update?
- [ ] Who makes the character models and animations: in-house, a contractor, or a licensed CC0 pack as a stand-in?
- [ ] Does a season need a story or characters, or just pitches and a trophy?
- [ ] Final name: is “Overhead!” free to use in our target stores?
