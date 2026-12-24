# Agent 4 · Night gallery figures

Read the [shared brief](README.md) first. Branch: `neon/final-04-gallery`.

![Night gallery figures before](before/04-night-gallery.jpg)

Ten characters stand in the darker rooms: the Vault, Fossil Dig, the Cast Parade window and the Attic. A tool thinned them, so fine pattern became colored noise. In dark rooms they need clearer shapes and a few well-placed lights.

**Yours:** `art-source/final-models/<slug>.glb` and `art-source/final-models/src/<slug>.*` for the ten slugs below. Nothing in `park/`.

Fetch the portraits first. They are the authority:

```bash
git lfs pull --include="art-source/shelf-atlas/display-lab/casting/refs/scoreblaze.jpg,art-source/shelf-atlas/display-lab/casting/refs/amethyst_crawler.jpg,art-source/shelf-atlas/display-lab/casting/refs/thornwail.jpg,art-source/shelf-atlas/display-lab/casting/refs/chalkfiend.jpg,art-source/shelf-atlas/display-lab/casting/refs/jet_knuckle.jpg,art-source/shelf-atlas/display-lab/casting/refs/quillbreach.jpg,art-source/shelf-atlas/display-lab/casting/refs/moon_harlequin.jpg,art-source/shelf-atlas/display-lab/casting/refs/neon_box.jpg,art-source/shelf-atlas/display-lab/casting/refs/lanterngrin.jpg,art-source/shelf-atlas/display-lab/casting/refs/drip_harpist.jpg"
```

## The ten

Size is width × height × depth now. Stay inside width and depth, and match the height. The limit is 2,600 triangles, except `shardling` with 2,400.

| Slug | Portrait | Size, m | What must read |
| --- | --- | --- | --- |
| `scoreblaze` | `scoreblaze.jpg` | 1.65 × 1.50 × 0.55 | A scoreboard robot flexing. **The white pixel eyes and grin are gone and must come back**, as glowing blocks on a black screen. Lamps on arms, legs and crown as neat rows of glowing squares in red, green and blue. About 90 large lamps beat a thousand specks. |
| `shardling` | `amethyst_crawler.jpg` | 0.99 × 1.20 × 0.90 | Crawler of long violet crystals with clean six-sided points. A geode mouth with a gold rim and two glowing orange eyes inside. Five crystal legs. Each crystal gets a light, middle and dark side. |
| `thornwail` | `thornwail.jpg` | 1.83 × 1.70 × 1.00 | Pale wailing mask in a wreath of thorn vines. Red-tipped spikes in a fan, open rib cage, striped arms, two spiked ball fists. Fewer and thicker vines. |
| `chalkfiend` | `chalkfiend.jpg` | 1.63 × 1.35 × 0.47 | Slate boulder with chalk outlines as raised or inset strips: swirl eye, round eye, zigzag grin, star, small rainbow. Chalk stump on top. Blocky raised arms. |
| `dahl_ironbloom` | `jet_knuckle.jpg` | 1.50 × 1.70 × 0.56 | Strong stance. Blue skin, white crest, orange jacket with cream collar, orange knee plates. One giant gauntlet with three blue jets and two rings. The dark clothes need two or three grays so the legs read. |
| `quillbreach` | `quillbreach.jpg` | 1.37 × 1.45 × 1.32 | Round husk with raised sockets, each with a glowing orange ring and one long bone quill. About sixteen big quills, longer to one side. Cracks as inset dark lines. Four bark legs. |
| `lullabane` | `moon_harlequin.jpg` | 1.34 × 1.75 × 0.91 | Crescent-moon face in profile with a sly smile and heavy lid. Curling striped cap, spiral collar with gold bells, striped limbs, one leg up in a dance. Arms at least 3 cm thick. |
| `buzzglow` | `neon_box.jpg` | 1.26 × 1.30 × 0.44 | Open metal frame round a dark box. Neon tubes as real bent bars: spiral eye, second dimmer spiral, pink zigzag mouth, yellow antler bolts, cyan shoes. Cable tail with a plug. |
| `lanterngrin` | `lanterngrin.jpg` | 1.64 × 1.60 × 0.88 | Paper lantern with ribs and panels. Glowing smile and closed happy eyes, cloud and flame shapes in orange on red, scalloped hem, folded-paper feet, knotted tassels at both sides, curled hook. |
| `drizzle_bead` | `drip_harpist.jpg` | 1.30 × 1.50 × 0.89 | Slate drum body with a woven lid and fringe. Two long arms hold a bow strung with six falling lines of drops. Row of small eyes, five thin legs. Hands need clear fingers. |

## For dark rooms

- Give each figure one light rim color that parts it from the wall behind it.
- Keep glow to the eyes, mouth and one or two accents. Scoreblaze and Buzzglow are the exceptions, since light is what they are made of.
- Lines painted on a body must be real geometry with clean borders. Put them on the big faces, and let the mesh follow them.
- `shardling` stands next to large purple crystals. Its gold mouth has to separate it from them.

## Look

```bash
node park/tools/bakes/figures.mjs scoreblaze shardling
```

```bash
node park/tools/model-sheet.mjs /tmp/night.jpg src/people/figure-stands.mjs fig_scoreblaze fig_shardling
```

Views: `northMech` for Shardling and `loopParade` for the Cast Parade window (Dahl, Chalkfiend, Drizzle Bead, Boggleflop, Quillbreach). For the others, make a camera as shown under Look in [plan 2](agent-02-hosts.md#look). Exact places, in x and north:

| Figure | Level | Place |
| --- | --- | --- |
| scoreblaze | 0 | −6.3, 83.4 |
| buzzglow | 0 | −17.6, 82.8 |
| shardling | 0 | 5.7, 58.9 |
| dahl, chalkfiend, drizzle, quillbreach | 1 | −1.35, 0.23, 1.81 and 4.97, all at 63.93 |
| thornwail | 2 | 17.2, 5.6 |
| lullabane | 2 | −28.4, 20 |
| lanterngrin | 2 | −28.4, 27; also outside in the front window |

Restore the two generated files before you commit, as the shared brief says. Agent 5 commits the bake.

**Order:** as in the table.
