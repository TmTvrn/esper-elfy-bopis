# Agent 3 · Water and goo figures

Read the [shared brief](README.md) first. Branch: `neon/final-03-water`.

![Water and goo figures before](before/03-water-and-goo.jpg)

Nine gallery characters stand at full size on plinths in Agate Lagoon and Pipe Row. The present ones were thinned by a tool to 1,600 or 2,000 triangles. Faces are smeared and the clear, wet look is gone.

**Yours:** `art-source/final-models/<slug>.glb` and `art-source/final-models/src/<slug>.*` for the nine slugs below. Nothing in `park/`.

Fetch Steven's portraits first. They are the authority:

```bash
git lfs pull --include="art-source/shelf-atlas/display-lab/casting/refs/wave_sprite.jpg,art-source/shelf-atlas/display-lab/casting/refs/brine.jpg,art-source/shelf-atlas/display-lab/casting/refs/puddle.jpg,art-source/shelf-atlas/display-lab/casting/refs/geyser.jpg,art-source/shelf-atlas/display-lab/casting/refs/wrack.jpg,art-source/shelf-atlas/display-lab/casting/refs/plasmo.jpg,art-source/shelf-atlas/display-lab/casting/refs/tidebauble.jpg,art-source/shelf-atlas/display-lab/casting/refs/frost_puff.jpg,art-source/shelf-atlas/display-lab/casting/refs/jelly_ballerina.jpg"
```

## The nine

Size is width × height × depth now. Stay inside width and depth, and match the height. Limits are in triangles.

| Slug | Portrait | Size, m | Limit | What must read |
| --- | --- | --- | ---: | --- |
| `geyser` | `geyser.jpg` | 1.33 × 1.50 × 1.18 | 2,400 | Stacked mineral terraces with a pale rim, an orange stain and a blue pool on each step. Grinning face with blushing cheeks under the top pool, raised fist, arched water jet, reed collar, cord with stones. |
| `wrack` | `wrack.jpg` | 1.19 × 1.40 × 0.47 | 2,400 | Long golden kelp blades with a light midrib, streaming to one side. Bark face with round eyes, blue laced bodice, green glass floats at the waist, clear arc of water overhead, sandals. |
| `plasmo` | `plasmo.jpg` | 1.46 × 1.30 × 0.53 | 2,400 | Fan-shaped slime-mold head with branching veins. One arm branches into threads that end in round gold drops. Dark laced vest, short trousers, net shoes. |
| `tidebauble` | `tidebauble.jpg` | 1.00 × 1.30 × 1.39 | 2,600 | Sea-glass body with a bottle-neck snout and a real hole in it. Big amber eyes. Overlapping glass plates on the back, barnacles, one strand of weed, cobalt feet. |
| `isolde_coldfire` | `frost_puff.jpg` | 1.04 × 1.55 × 0.54 | 2,600 | Blue flame hair, one hand holding cold fire. Quilted jacket with a thick soft collar, three toggles, mitten on a cord, chunky boots with ice spikes. A calm sideways look. |
| `drainspout` | `wave_sprite.jpg` | 1.67 × 1.50 × 1.16 | 2,400 | A breaking wave that is also a head: curl over the brow, white foam edge, wide open laugh, two round water eyes. Splash hands and puddle feet. |
| `brine` | `brine.jpg` | 1.73 × 1.50 × 1.30 | 2,400 | Heavy sea-glass brute with one raised fist. Hollow eyes, frown, salt crust on head, shoulders and knuckles. Net vest with rings, rope belt, two round holes in the belly. |
| `countess_driftbell` | `jelly_ballerina.jpg` | 1.70 × 1.65 × 1.16 | 2,600 | Bell-shaped tutu with a scalloped hem, violet to aqua. Petal hair, dark long gloves, five trailing tentacles, two pink barbed ribbons. |
| `puddle` | `puddle.jpg` | 1.38 × 1.20 × 1.37 | 2,400 | Child made of water in a yellow hooded cape, arms up in a splash. Yellow boots. A dark round puddle with two rings and two leaves. |

## How to make clear water with flat color

There is no transparency or shine in these models. Show it with planes:

- three steps of one color: deep at the core, mid on the sides, pale at thin edges
- a few cut white faces where light would catch, always along an edge
- foam and salt as chunky facets, never as scattered points
- drops as six- or eight-sided gems that nearly touch the body, so nothing looks lost in the air

`geyser`, `wrack` and `plasmo` stand in green light on dark ground at Pipe Row. Give them pale edges against the dark, and check them there. Fine threads thinner than 1.5 cm vanish, so make fewer and thicker ones.

`geyser` already loses its face in the stripes. Keep the face area free of stain colors.

## Look

```bash
node park/tools/bakes/figures.mjs geyser wrack plasmo
```

```bash
node park/tools/model-sheet.mjs /tmp/water.jpg src/people/figure-stands.mjs fig_geyser fig_wrack fig_plasmo
```

Views: `frontSluice` (Pipe Row, all three), `artCastSniffle` (Isolde and Tidebauble), `Sluice`, `artLagoon`, `frontMural`. `fig_countess_driftbell` also stands in the front windows, and `fig_puddle` stands again at small size in a glass case, so check both sizes. The model front must face +Z; `artCastSniffle` shows at once if it does not.

Restore the two generated files before you commit, as the shared brief says. Agent 5 commits the bake.

**Order:** as in the table.
