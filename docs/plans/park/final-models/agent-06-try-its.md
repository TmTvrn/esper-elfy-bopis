# Agent 6 · Try-it creatures

Read the [shared brief](README.md) first. Branch: `neon/final-06-try-its`.

![Try-it creatures before](before/06-try-its.jpg)

Every room has one stand where a guest turns, pulls or pushes something. **The creature is the toy.** The idea is strong, but most are still a ball, a cone and two stuck-on eyes. Several have no body you can name. The sheet leaves out the part that moves, so look at each one in the park too.

**Yours:** `park/src/props/try-it-stands.mjs`. You may move the creatures into files beside it, such as `try-it-creatures.mjs`.

## The creatures

Keep each toy's action, land colors, name, words and sound. Improve who does it.

| Key | Toy | Final design |
| --- | --- | --- |
| `post` | Parcel scale | Post creature with four bent legs that sag as the pan loads. The dial is its belly. |
| `collect` | Ticket drum | Eye stalks grow from one ribbed drum body, and tickets come out as a tongue. |
| `ink` | Little press | A squat press with a wide lip-like platen, two roller arms and ink on its fingers. It has no face now. |
| `game` | Dice tumbler | Cup-headed joker with a real open mouth, teeth and folded ears. The dice rattle in its cheeks. |
| `cycle` | Pedal bell | Now only a frame. Make a one-wheeled creature that sits in the frame and pedals. |
| `canyon` | Crawler ramp | A long rock lizard of no Earth kind. Its back is the ramp, with a head at the top and a tail at the foot. |
| `skiff` | Test tank | Puffer creature whose open head is the water tank. Fins hold the rim. |
| `skyway` | Hand propeller | A stub-winged flyer standing to attention, one eye under a flying cap, propeller on top. |
| `grin` | Thunder sheet | Cross storm cloud in stage boots, holding the metal sheet in two fists. |
| `canteen` | Pie spinner | Baker with a glass dome for a hat. The pies turn inside its head. |
| `dining` | Spice mill | Pepper-mill creature with a twisting neck, moustache of leaves and a shelf of small jars. |
| `listen` | Chime bars | Ring-necked creature. The bars hang inside its long curved horns. |
| `vault` | Show turntable | Proud collector beetle of no Earth kind. It holds the case and turntable on its back. |
| `midway` | Marble drop | Showman with the marble run in its round belly. Good already; refine hands, legs and back. |
| `cove` | Rain stick | Long-necked sleeper that tips the rain stick with its tail. |
| `opal` | Light prism | Many-armed crystal polisher. Hands hold the prism up. |
| `orchard` | Sleepy bud | Flower that yawns: petals as lids, one leaf arm covers its mouth. |
| `nook` | Flip book | Reader with folded legs and a tray. Its head floats now, so give it a neck. |
| `stage` | Toy stage | A puppet theater on legs with curtains for hair and a small actor inside. |
| `quiet` | Pebble bowl | Calm seated creature of smooth stacked forms, the bowl in its lap. |
| `trytop_help` | Welcome wheel | Small star creature that holds up its wheel. It is `HELP` in the file. |

Rules for all:

- One continuous body from floor to head. Eyes sit in sockets or on stalks with lids. No plain white balls touching a surface.
- The grips are the creature's hands, ears, tail or tools. Show which part a guest should hold.
- Give each its own feet or base. Many now stand on the same round pad.
- The face looks at the guest at the front of the stand. The back is seen from the aisle, so finish it as well.
- A child of 1.1 m must see the face. Keep one eye or the mouth below 1.2 m where you can.

## Keep exactly

- Keys, prop names, `land`, `name`, `verb`, `say` and `cue`.
- `grips`: kind and position. The high one is at 0.93 m and the low one near 0.68 m. Hands in the game reach for these points.
- `plate` and its size, since lettering is drawn there. Nothing may cover it.
- `move`: the pivot and motion. At rest it must look right, because still pictures show it there. Follow the full motion and check that nothing cuts through the body.
- The mat, the two footprints and the rail. All fit in 1.44 × 1.44 m and stay under 1.6 m. Only change the rail if a creature needs a joint to it.

## Limits

3,200 triangles for each stand with everything that moves. The standing part alone is 1,444 to 2,470 now, and the moving parts and grips add 300 to 1,400. The sheet counts only the standing part.

## Look

```bash
node park/tools/model-sheet.mjs /tmp/try.jpg src/props/try-it-stands.mjs try_post try_collect
```

Places are in `park/data/layout.json`, in rows that start with `try`: name, level, x, north, turn. Make a camera as shown under Look in [plan 2](agent-02-hosts.md#look). Without `?still`, walk up to each stand and press E.

**Order:** the ones with no body or face first: `cycle`, `ink`, `canyon`, `vault`, `opal`, `nook`, `skyway`. Then `skiff`, `post`, `collect`, `listen`, `canteen`, `dining`, `game`, `cove`, `orchard`, `quiet`, `grin`, `stage`, `midway`, `trytop_help`.
