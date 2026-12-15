# Engine reference

You write a new video by writing one file: `videos/<name>/story.js`. The engine (`engine/web/main.js`) builds every set once. Then, for each frame `f`, it asks `story.js` what the camera, light, world state, characters, props and effects look like. Every story function must be a **pure function of the frame number**: no state and no randomness without a seed.

Frame rate: 25 fps. `TOTAL` is the number of frames, i.e. round(voice seconds × 25). The output frame is 720×1280, upscaled to 1080×1920 in the encode.

## story.js exports

| Export | Returns |
|---|---|
| `FPS`, `TOTAL` | `25`, number of frames |
| `camAt(f)` | `{ pos:[x,y,z], look:[x,y,z], fov:46, roll:0 }`. `fov` is vertical degrees. |
| `envAt(f)` | Light and sky, see below |
| `worldAt(f)` | Set-piece switches, see "World flags" |
| `actorsAt(f)` | Array of characters, see "Characters" |
| `propsAt(f)` | Array of `{ kind, pos? , attach?:{actor, side:0/1}, off?:[x,y,z], rot?:[x,y,z], scale? }` |
| `fxAt(f)` | Array of `{ id, kind, t, pos:[x,y,z], size }` 2D effect cards: `puff stars notes sparkle question spark smoke shadow web`. `t` is 0..1 progress (or seconds for looping kinds). |
| `dofAt(f)` | `{ focus:[x,y,z] \| dist, cInf }`. `cInf` is blur strength in px: 0 = sharp, 4-13 for mediums and close-ups. |
| `mbAt(f)` | Motion blur `[dx, dy]` in px, `[0,0]` = off |
| `flashAt(f)` | Post white flash, 0..~0.07. This is linear light, so anything higher turns black grey. |
| `tintAt(f)` | `{ rgb:[r,g,b] offsets, dark: 0..0.3 }` |
| `satAt(f)` | Saturation, default 1.12 (0.18 gives a sepia flashback together with a warm tint) |
| Optional systems | `stormAt crystalsAt constellationAt macroAt meteorsAt crumbsAt scopeAt`. Leave any of them out and it is off. |

The helpers come copied at the top of every example story: `kf(f, [[frame, value], …], ease)` for smootherstep keyframes, `glide`, `easeOut`, `easeIn`, `U(f,a,b)` (0..1 between two frames), `pulse`, `shake(f, at, amp, len)`, `noise`, `idle(f, seed)` (head bob plus blinks), `talkAt(f)` (mouth), and `SHOTS` with `shotAt(f)`.

### envAt
```js
{ kind: 'earth' | 'space',          // space = black sky + star points, no sky dome
  fog: true, fogCol: '#e6d3b8', fogNear: 60, fogFar: 520,
  sky: ['#3f86d6', '#86baf0', '#efe0c8'],   // sky dome top / mid / horizon
  stars: true,                         // also show stars on 'earth' (night)
  sun: 1.9, dir: [x, y, z], sunCol?, hemi: 0.95, hemiSky: '#cfe4ff', hemiGround: '#a4643c',
  shadowExt: 14, shadowAt: [x, y, z],  // shadow camera size and centre: keep it on the action
  flash: 0..1 }                        // lightning or impact: brightens sky, fog and hemisphere light
```
Ready-made looks to copy: `DAY`, `NIGHT` and `ROOM` in `videos/skylab/story.js`, `storm` in `videos/apollo12-lightning/story.js`, space in all of them.

## World map: sets and where they are
| Set | Where | What's there | Example |
|---|---|---|---|
| Launch site (1960s) | origin | Titan rocket + red gantry (`GX=5.4, GZ=-30`), diner, palms, billboard | sandwich |
| Hearing room | `z = 1000` | Senators' desk, gavel | sandwich |
| Capsule interior | `z = 2000` (`CZ`) | 2-3 seats at x ±0.5, console at `CZ+0.75..1.15`, back-wall windows at x ±1.05 y 2.3. Also a valve with a DUMP lever and hose, a telescope eyepiece, a caution-light strip (`w.cw`), a SCE switch (`w.sce`), storm and glitter window overlays | urion, apollo12 |
| Middeck | `z = 2100` | Shuttle-era middeck | sandwich |
| Gauge insert | `z = 2600` | Close-up panel: 3 dials, noise screen, lamps (`w.gauge`) | apollo12 |
| Mission Control | `z = 3000` (`MCZ`) | 3 tiered console rows (row z = MCZ-6, -2.6, +0.8; floor y 0/0.4/0.8), big screen (`w.mc` modes), ABORT button, gold "TRY SCE TO AUX" plaque (`MCZ+7`, `w.spot`) | apollo12, urion, skylab |
| Interiors | `z = 3600` (`IZ`) | x=40 office (cork board ticket, wall calendar `w.year`), x=80 radio studio (ON AIR, mic, money jar `w.jar`, falling bills `w.bills`), x=120 museum (framed ticket + PAID IN FULL stamp `w.stamp`, debris on a pedestal) | skylab |
| Space | `x = 5000` (`SX`) | Earth (r 540 at SX,-720,-300), Apollo CSM `capsule` at SX (axis +x), Skylab (`w.sky`), ice crystals, toilet constellation, macro droplets at SX+200 | urion, skylab |
| Saturn V pad | `(-250, 0, -250)` | Saturn V + red tower, smoke, flames, rain, clouds, lightning (`stormAt`), VIP stand at pad+(40,0,170) | apollo12 |
| Outback town | `(700, 0, 0)` (`OX`) | Red dirt, a debris chunk at OX+1.5/OZ-2.5, a road and houses to -z, "WELCOME TO ESPERANCE" sign at (OX+6, OZ-34), gum trees, meteors (`meteorsAt`) | skylab |
| Moon | `x = 9000` (`MX`) | Regolith, Earth in the sky, lunar module at MX-10 (`w.lm`) | apollo12 |
| Mars globe | centre `(12000, -400, 0)`, r 360 | Textured Mars, orange halo (hidden automatically when the camera is inside it), crater detail layer for close shots (`w.mars.detail`), altitude rings 80 km / 57 km (`w.alt`). Put the probe path in the z = 0 plane: `MC + (360+alt)(cos θ, sin θ, 0)` | mars-orbiter |
| Mars surface (dusk) | `(14000, 0, 0)` | Butterscotch dirt, rocks, mesas, hills; blue-dusk sky preset `DUSK` in the story; `meteorsAt` streaks work here | mars-orbiter |
| Probe (Mars Climate Orbiter) | anywhere (`w.mco`) | Gold box, single solar wing (`unfold`), dish, thruster `jet`, re-entry `fire` with plume along `trail` | mars-orbiter |
| Hilltop fort (Korea 1593) | `(16000, 12, 0)` | Plateau at y 12 behind a log palisade (z 0.3), slope down to +z (y 0 at z 60.6), river behind at z < -90 with boats (`w.boats`), pine trees, flags, 40 hwacha carts along z ≈ -2.3 (hero cart 20 has 100 full arrows + a fuse), attacker crowd strips (`w.crowd`), ladders (`w.ladders`), labels (`w.lbl`) | hwacha |
| Construction site + town | `(18000, 0, 0)` | Ground slopes down toward +x (1.2 m over 12 m). Ramu's building grows floor by floor (`site.k` 0.25 = ground-floor columns + first slab, 1 = finished), its front-right pillar leans uphill (glows with `site.glow`). Scaffolding, bricks, mixer, sign (`site.props`). Neighbour buildings sway, crack and drop debris (`site.quake`, `site.cracks`, `site.debris`), night mode with lit windows, street lamps and moon (`site.night`), labels `site.lbl.slope/angle` | crooked-pillar |
| Jail corridor (1979) | `(20000, 0, 0)` | Corridor along x (floor z 0..5.5, ceiling y 3.4). Back cells (interior z -3.2..0) at cx = 4.4·i, i 0-6: cell 0 "U.S. NAVY JAIL / SEATTLE · 1979" (clock on the wall at x 2.2, calendar + "VIOLENT INCIDENTS 0" board at x -2.45, paint table with a gallon bucket at x -5.3), cell 4 "COUNTY JAIL / SAN JOSE" (clock inside on the back wall). Front cells (interior z 5.5..8.7) "PINK ROOM" at cx 0 and "GREY ROOM" at cx 4. Benches in cells 0 and 4 and both front cells | pink-cell |
| Team rooms | `z = 3600`, x = 160 / 200 / 240 / 280 | 160 clean room (probe stand, "POUNDS & INCHES" board), 200 navigation room ("METRIC" board, wall screen `w.navScreen`), 240 lesson room ("ALWAYS CHECK YOUR UNITS!"), 280 dark void with two giant rulers (`w.rulers`) | mars-orbiter |

To make a new place, add a block of geometry to `main.js` before `// ---------------- props`, at its own far-away coordinates. Build it with `tbox(min,max,mat,tile,{ink})`, `mk(geo, mat, pos, {rot, ink, parent})`, `plane(w,h,mat,pos,rot)`, `toon({color|map})`, `basic({...})`, `canvasTex(w,h,(g)=>{draw})`, `RNG(seed)`. Then read your switches from `worldAt` inside `renderFrame`.

### World flags (`worldAt`)
- **Capsule:** `capsuleX`, `capsuleY`, `capRot`, `noCapsule`, `lever` (0..1), `hose:{actor,side}`, `eyepiece:{actor,side,dir}|{pos,dir}`, `glitter`, `stormWin`, `cw` (0..1 lit caution lights), `sce` (0 NORM to 1 AUX), `glove:{pos,rot}`, `alarm`.
- **Mission Control:** `mc: 'normal' | 'garbage' | 'ok' | 'practice' | 'where'`, `spot` (plaque glow).
- **Space:** `sunGlow`, `realStar:{pos,size,op}`, `dashes` (planned-path dashes), `sky:{pos,rot,scale,glow,trail,breakup,tag}` (Skylab).
- **Insert, Moon and outback:** `gauge:{crazy}`, `lm:{y,fire,dust,tilt}`, `night` (lit house windows), `noChunk`.
- **Interiors:** `year`, `noBoard`, `jar`, `bills`, `stamp`.
- **Hwacha:** `hw:{fire:[frame per cart 0-39], spark:{u,split}, torch:[x,y,z]}`. A cart fires at its frame: its arrows fly as instanced rockets with fiery trails, land on the slope and smoke. `crowd:{adv,retreat,bob,n}`, `ladders` 0..1, `boats` 0..1, `lbl:{powder,rocket,fuse}` each `{pos,s}`.
- **Mars:** `mars:{pos,scale,spin,detail}` (also usable as a small far planet: `scale: 0.12-0.17`), `mco:{pos,rot,scale,unfold,jet,fire,trail}`, `alt:{r80,r57,l80,l57,l80s,l57s}` (ring opacity, label positions and sizes), `paths:{pos,k,kr,bend}` (green planned vs red actual dashes), `price:{pos,s,rot}` ($125 MILLION tag), `offSign:{pos,s,rot}` ("OFF BY 4.45x"), `rulers:{k,bounce}`, `navScreen: 'ok' | 'lost'`.
- **Jail:** `jail:{cells:[7 pink amounts 0..1], front (pink room), heroWipe 0..1 (pink paint-roller wipe on cell 0's back wall), doors:{b0..b6,f0,f1} open 0..1, clockA/clockB minutes, ringA/ringB:{m, col} (highlight wedge), cal (month float from MARCH 1979, fraction = page flipping), mix 0..1 (bucket white to pink), stir, can:{pos, tilt, pour}, meter:{pos, k, s, rz} (STRENGTH bar), tear 0..1 + tearAt (scratched paint + falling flakes in cell 4), lbl:{rule, bubble, strength, america, m15, m20, h3, swiss, nodiff, pint, gallon, months}: {pos, s}}`.
- **Sandwich legacy:** `stamp`, `steps`, `shuttle`, `orbiter`, `orbiterX`.

## Characters (`actorsAt`)
```js
{ id: 'officer', outfit: 'officer', h: 2.15, pos: [x, floorY, z],
  expr: 'smug', lookX: 8, blink: 0|1, talk: 0..1, headTilt: 0.1, headDY: 2, roll: 0,
  arms: ['hipL', 'hand'], armK: [1, 0..1],   // [left, right] poses, armK blends from 'hang'
  legs: 'stand' | 'walk' | 'run' | 'sit' | 'wide' | 'dangle', t: f / FPS,
  back: false, noBlob: false }
```
- Cards always turn to face the camera (yaw only). To show someone looking at something, use `back: true` and put the camera behind them.
- Feet sit at `pos.y`. The head centre is about 0.72·h above the feet, and the card is h × 2/3 wide.
- **Outfits:**
  - Astronauts: `apA` (blue), `apB` (red), `apC` (yellow).
  - Mission Control: `ctrl1-3`, `capcom`, `fd` (flight director), `eng` (young engineer).
  - Skylab story: `officer` (bush hat), `nasaA`, `nasaB`, `local1`, `local2` (kid), `host` (radio).
  - Spectators: `pres`, `guard`, `spec1`, `spec2`.
  - Construction site: `ramu` (labourer, orange head wrap), `engr` (engineer, hard hat, tie), `labor2`, `labor3`, townsfolk `town1`, `town2`.
  - Korea 1593: `joseon`, `joseon2`, `joseon3` (Joseon soldiers, black `jeonrip` hat), `jcmd` (commander, red), `ashi`, `ashi2` (attackers, conical `jingasa` hat).
  - Pink cell: `inmate` (big, orange), `inmate2`, `inmate3`, `sailor` (Navy guard, white cap), `sci` (1979 researcher, lab coat), `sci2` (2015 researcher), `deputy` (county deputy), `swiss1`, `swiss2` (blue-grey prisoners). New heads: `buzz` (short hair, colour in `hat`), `sailor`.
  - Mars Orbiter: `builder` and `builder2` (yellow hard hat, coverall), `nav` (navigator, headset), `prof` (teacher).
  - Sandwich: `king`, `strong1-3`, `hero`, `heroGen`, `young`, `gus`, `youngMoon`, `young81`, `cook`, `sen1-3`, `official`.
  - Add new ones in `chars.js` `OUTFITS` (keys: `body, biz, tie, coverall, accent, head: bald|headset|bush|cap|helmet|general|chef|crown|astro, hat, glasses, moustache, build: normal|strong|kid`).
- **Arm poses:** `hang flex up hold hold2 reach point clap shrug salute fall hipL thumb shh eat pocket tube give gavel float stop scope show umb cheer hand`.
- **Expressions:** `neutral smug talk sneaky determined angry worried happy proud shock surprised dizzy whistle yuck chew`.
- **Props in hands:** `propsAt` → `{ kind: 'ticket', attach: { actor: 'officer', side: 1 }, off: [0.02,-0.1,0.12] }`. Prop kinds: `ticket check umb0-6 sandwich tube gavel tray bigCrumb menu stampOK roller mug pinkCard stopwatch clipboard`. Add new ones to `PROPS` in `main.js`.
- **Always set `alarm: 0` (and `stamp: 0`) in `worldAt`**: older engine code multiplies them, and a missing value once turned every light into NaN (all-black frames). The engine now guards `alarm`, but copy the template's base world object anyway.
- **Using the owner's own character images** (for example anime-style PNGs): load each image as a texture and draw it on the card canvas in place of `drawChar`, keeping soles at the card's bottom line (y=585+100 of 700 design units). Ask for transparent PNGs, front view and full body, one per pose.

## Rendering and checking
- `python3 tools/make_video.py videos/<name> stills "0,40,120,…"` renders frames plus a contact sheet. Look at it before the full render.
- `render` is resumable (`RESUME=1`) at about 0.5-1 s per frame. Don't run heavy Python at the same time.
- `final` runs QA: `freezedetect` (any still of 0.4 s or more fails, so add camera drift), `blackdetect`, and loudness.
- Common fixes are listed in `SKILL.md` §4.4 (narrow 9:16 frame, blocked faces, flash greying, glow sprites, invisible clouds, upside-down text).

## Sound (`videos/<name>/audio.py`)
Copy the closest example. The top half holds the synth helpers: `ks` pluck, `kick`, `tick`, `bell`, `ting`, `whoosh`, `thunk`, `hit`, `pop`, `crackle`, `thunder`, `rainbed`, `roar`, `beep`, `glitch`, `sweep`, `applause`, `slide/trombone`, `whistle`, `didge`, `crickets`, `kaching`, `coins`, `paper`, `steps`, `sparkles`. The bottom half holds the music sections and the SFX cue table. Its times are word times from `work/timing.txt`, written as `F(frame)` = seconds. It writes `work/music.wav` and `work/sfx.wav`. Then `tools/mix.py` locks music at −16 dB and SFX at −13 dB under the voice.
