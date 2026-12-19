# Phase 2 Asset Inventory, 59 Recent References & Replacement Audit

> **Baseline:** `origin/main @ be26a345`
> **Owner:** Cloud Neon (Inventory & Replacement Audit for Cloud Astra's `codex/park-draft` Round 1 & Cloud Claude's Biome Placement)
> **Companion Blueprint:** [`phase2-wonka-disney-geometry-blueprint.md`](phase2-wonka-disney-geometry-blueprint.md)

---

## 1. `art-source/studies/` — Full Inventory (133 Files, 0 Unhydrated LFS Pointers)

| Subdirectory | Total Files | Breakdown | Placed in `floor/`? | Phase 2 Notes |
|---|---:|---|---|---|
| `art-source/studies/` (root) | 36 | `README.md` + **16** Meshy T3 GLB + 2048×2048 JPG pairs (`bounder`, `boutique`, `carriage`, `chime`, `console`, `elevator`, `hoist`, `ladder`, `loom`, `loop`, `pickup`, `pipkin`, `post`, `skipfold`, `stamp`, `tumbler`) + **3** JPG-only (`griff.jpg`, `mammoth.jpg`, `oak.jpg`) | **0 / 16 GLBs** (SHA-256 verified distinct from all 20 `scenery/` GLBs) | Ready for Phase 2 landmark/fixture proxies (GLBs 4.3–10.4 MB). |
| `art-source/studies/critters/` | **61** | **23** from `51ccab2b` (59 recent refs) + **37** from `c4ced35f` + **1** (`Bristlehorn.jpg`) from `4ca31220` | **0 / 61** | Includes colorful cave pair (`Bristlebat.jpg` + `Bristlehorn.jpg`), Goo mushroom colony (6), horror drain scenes, Quartzback studies. |
| `art-source/studies/elves/nocturne/` | **2** | `Orbit-Stitch.jpg`, `Prismara.jpg` (`51ccab2b`) | **0 / 2** | Nocturne elf boutique & docking-bay figures. |
| `art-source/studies/sludge/` | **4** | `Gloxnor.jpg`, `Pipe.jpg`, `Rover.jpg`, `Well.jpg` (`51ccab2b`) | **0 / 4** | Neon green sludge pour into Goo mushroom habitat (`Pipe` → `Well` → channel under `Gloxnor` → `Rover`). |
| `art-source/studies/sofubi/` | **30** | **All 30 Sofubi studies** (`51ccab2b`): 21 blister packs, 2 cartons/window boxes, 7 figure studies | **0 / 30** | 29 × 1024×1024 + 1 × 1536×1536 (`Sunbead.jpg`). `Waxpool.jpg` parked (**redesign needed**). |

**59 Recent References (`51ccab2b`) Exact Count:** `23 critters` + `2 elves/nocturne` + `4 sludge` + `30 sofubi` = **59 exact files** (0 LFS pointers).

### Critical Pre-Placement Guards (Do Before Loading Into Explore)
1. **Downsample 8 oversized `critters/` JPEGs to `≤ 512–1024 px` WebP before runtime:** `Mistowl.jpg` (**6144×6144, 20.5 MB**), `Goop-Gasp.jpg` (6144×6144, 5.1 MB), `Emberfin.jpg` (6144×6144, 4.5 MB), plus 5 × 4096×4096 (`Bubblefang`, `Frothjaw`, `Glowworm-Dome`, `Pebblepuff`, `Suds`, 2.2–2.5 MB each).
2. **Resolve Name Collisions With Distinct Stable IDs:**
   - `Honeycap.jpg` exists in **both** `critters/` (Goo mushroom habitat → `critter-honeycap`) and `sofubi/` (Sofubi blister wall → `sofubi-honeycap`).
   - Earlier `critters/Tideglass.jpg` & `Ripple.jpg` collide with live catalog (`Tideglass` drinks, `Stillgrove Ripple`).
3. **Redesign / Cleanup Holds:**
   - `sofubi/Waxpool.jpg`: **PARK** until redesigned (silhouette resemblance → earless squat teal figure w/ suspended amber drop).
   - `critters/Daisy-Step.jpg`: omit popcorn when translating; `critters/Roller-Coach.png`: plain black vest already cleared.

---

## 2. Already-Approved Vendor Assets (Do Not Duplicate Art!)

Before creating new art in Round 1, note what is **already produced, approved, and placed** vs. **5 ready-to-drop unplaced assets**:

| Pipeline Root | Delivered | Already Placed in `floor/` | **Ready-to-Drop Unplaced / Holds** |
|---|---:|---:|---|
| `studies/neon/vendor-art/` Lane Masters (9 lanes) | **87** masters (`111` left of `198` in `MANIFEST.json`; `35` flagged `would_benefit_from_2k`) | **87 / 87** marked `placed` in `progress.tsv` | 5 `01-split-grins` construction/ref sheets (`runtime=n/a`); `odd-orchid-apparel` portrait `face/face-2:hold` (`mark.png` used in `knitrail-art.js`). |
| `studies/neon/vendor-art/surfaces/` (12 waves incl. 7 Rooms-on-a-Reel) | **97** masters | **97 / 97** wired in `floor/` (`reelroom-cards.js`, `finders-pages.js`, `riftwick-game.js`, etc.) | **0 unplaced** — do not re-generate! |
| `studies/neon/vendor-art/sculpts/` | **184** GLBs | **180 / 184** wired in `cabinet-casts.js` | **4 ready-to-drop GLBs:** `chandelurk`, `edgewright`, `gourdmaestro`, `husklimit` *(currently procedural placeholders in `attic-walls.js`, `counter-cards.js`/`hero-shelf.js`, `showtime-shelves.js`, `metal-wall.js`)*. Also 4 earlier `FINAL_MANIFEST.json` GLBs (`stripe_grinner`, `vitreel`, `crinkleton`, `thornwail`) remain `not_yet_wired`. |
| `studies/neon/vendor-art/structural/` | **2** kits | **1 / 2** (`crystal-cradle` in `cradle-live.js`) | **1 ready-to-drop kit:** **`goo-wells-kit`** (`goo-wells-kit.glb`, `goo-wells-front.webp`, `dieline.svg`) — drop straight into B4 Goo Terrace! |
| `studies/astra/production/` Hero + Series Masters | **24** hero + **111** series = **135** masters | **135 / 135** represented in `floor/` | Holds/gaps: `packier-expedition-pack.png` (`skipped`, uses `finishing/packier/`), `zoomchews-nectar.png` (`face-2:hold` teeth — use `face.png` only), `night-owl-veyr-scout.png` (`partial`); `gunkworks-kit.glb` exists alongside procedural `gunkworks-kit.js`. |

---

## 3. Third-Party Research Billboards & Reference Roots (Linked Product-Translation Queue)

Per Steven's Phase 2 rule (*keep each reference linked to its product and translate the core mechanism/play value into an original Esper Elfy design via Nano Banana / GPT Image; replace names, characters, logos, packaging & presentation*):

| Flagged Root (`tools/check-repo.mjs`) | Tracked Files (Images) | Live Refs in `floor/` | Phase 2 Replacement Priority & Linked Product Homes |
|---|---:|---:|---|
| `art-source/shelf-atlas/research/` | **563** (`530` `.webp`) | **37** live refs across `floor/` (incl. `13` in `visitor-prints.js`) | **P0:** Translate & replace all 37 live research billboards first. Specifically: `03-sofubi/` (36 ref photos) → swap directly to the **29 active Sofubi studies** in `art-source/studies/sofubi/`; `05-dolls/` (63) → feminine lines (`Odd Orchid`, `Little Homes`, `Palace Charms`); `07-construction/` (101) → mecha builders (`Model Kits`, `Build & Rescue`, `Robots`); `02-figures/` (59) → adult collector galleries (`Collectors`, `Hero Hall`, `Vinyl Vault`). |
| `art-source/shelf-atlas/display-lab/casting/refs/` | **361** (`361` `.jpg`) | **9** live refs in `floor/` | **P1:** Replace live portrait refs (`bell_crawler`, `brack`, `peony`, `thumbsquish`, `vitreel`, `wax_wailer`) with approved low-poly sculpts (note `vitreel` already has a close-out GLB in `studies/neon/FINAL_MANIFEST.json`!). |
| `art-source/shelf-atlas/display-lab/studies/astra/packaging/references/` | **310** (`305` imgs) | **0** direct live refs | **P2:** Reference archive only (already superseded by Neon/Astra approved vendor masters — do not duplicate!). |
| `art-source/shelf-atlas/pack-study/refs/` | **51** (`50` imgs) | **0** direct (`4` sibling `pack-study/{2k,cutouts,study-02}` refs in `floor/`) | **P2:** Verify the 4 live `pack-study` refs (`2k/039-01.png`, `cutouts/121-01.png`, `study-02/07/026-03.png`, `study-02/08/027-03.png`) are original/cleared or translate. |

---

## 4. Placement Table — All 59 Recent References (`51ccab2b`) + Cave Reveal Pair

### 4A. All 30 Sofubi Studies (`art-source/studies/sofubi/`) → **B4 / Vinyl Vault Giant Blister Wall (L0 West-Mid / L1 Rear Collector Gallery)**
All 30 are `JPG`, `1024×1024` (except #30 `Sunbead.jpg` `1536×1536`). Pair with giant sculpted blister arches (`FS-EW-SofubiWall`), double-sided peg billboards on stable footprints, and 3D proxies for the 7 figure studies.

| # | Stable ID | Source Path | Format | Status | Recommended Fixture & Representation |
|---:|---|---|---|---|---|
| 1 | `sofubi-mint-mantis` | `art-source/studies/sofubi/Mint-Mantis-Blister.jpg` | Blister | `Ref-Orig` | Giant blister peg lead-in · Billboard + clear dome |
| 2 | `sofubi-emberwing` | `art-source/studies/sofubi/Emberwing-Blister.jpg` | Blister | `Ref-Orig` | Wide peg card (portrait left / toy right) · Billboard |
| 3 | `sofubi-waxpool` | `art-source/studies/sofubi/Waxpool.jpg` | Blister | **`REDESIGN`** | **PARK** until redesigned (earless teal + amber drop) |
| 4 | `sofubi-honeycap` | `art-source/studies/sofubi/Honeycap.jpg` | Blister | `Ref-Orig` | Loose sample + rear-facing peg card · Billboard + 3D Proxy |
| 5 | `sofubi-spiral-reef` | `art-source/studies/sofubi/Spiral-Reef.jpg` | Blister | `Ref-Orig` | Coral-contoured blister peg · Billboard |
| 6 | `sofubi-sunfrill` | `art-source/studies/sofubi/Sunfrill.jpg` | Blister | `Ref-Orig` | Broad gill-fan blister on purple card · Billboard |
| 7 | `sofubi-lumenlynx` | `art-source/studies/sofubi/Lumenlynx.jpg` | Blister | `Ref-Orig` | Pink insert + cyan cutaway card · Billboard |
| 8 | `sofubi-briarbite` | `art-source/studies/sofubi/Briarbite.jpg` | Blister | `Ref-Orig` | Split moonlit panel peg card · Billboard |
| 9 | `sofubi-marrowbat` | `art-source/studies/sofubi/Marrowbat.jpg` | Blister | `Ref-Orig` | Plum card w/ ivory rib highlight · Billboard |
| 10 | `sofubi-lanternwatch` | `art-source/studies/sofubi/Lanternwatch.jpg` | Blister | `Ref-Orig` | Paired front + backward full-moon peg · Billboard |
| 11 | `sofubi-glasswing` | `art-source/studies/sofubi/Glasswing.jpg` | Blister | `Ref-Orig` | Cyan card + loose veined-wing demo · Billboard + 3D Proxy |
| 12 | `sofubi-moonlop` | `art-source/studies/sofubi/Moonlop.jpg` | Blister | `Ref-Orig` | Paired beside `Starlistener` · Billboard |
| 13 | `sofubi-starlistener` | `art-source/studies/sofubi/Starlistener.jpg` | Blister | `Ref-Orig` | Paired beside `Moonlop` · Billboard |
| 14 | `sofubi-ridgehorn` | `art-source/studies/sofubi/Ridgehorn.jpg` | Blister | `Ref-Orig` | Paired black portrait + white blister · Billboard |
| 15 | `sofubi-silkglow` | `art-source/studies/sofubi/Silkglow.jpg` | Blister | `Ref-Orig` | Silhouette-margin peg card · Billboard |
| 16 | `sofubi-cragjaw` | `art-source/studies/sofubi/Cragjaw.jpg` | Blister | `Ref-Orig` | Turquoise front + reversed field-guide back · Billboard |
| 17 | `sofubi-coralhammer` | `art-source/studies/sofubi/Coralhammer.jpg` | Blister | `Ref-Orig` | Teal front + pink-spine rear blister · Billboard |
| 18 | `sofubi-violetfin` | `art-source/studies/sofubi/Violetfin.jpg` | Blister | `Ref-Orig` | Adjacent lime/yellow header pegs · Billboard |
| 19 | `sofubi-emberwatch` | `art-source/studies/sofubi/Emberwatch.jpg` | Blister | `Ref-Orig` | 4-panel story strip peg card · Billboard |
| 20 | `sofubi-ivoryhook` | `art-source/studies/sofubi/Ivoryhook.jpg` | Blister | `Ref-Orig` | Uncoiled-tail card + coiled figure · Billboard |
| 21 | `sofubi-frostplate` | `art-source/studies/sofubi/Frostplate.jpg` | Blister | `Ref-Orig` | 6-angle strip flanked blister · Billboard |
| 22 | `sofubi-orbit-hare` | `art-source/studies/sofubi/Orbit-Hare.jpg` | Hanging box | `Ref-Orig` | Hanging vortex carton end-bay · 3D Box Proxy |
| 23 | `sofubi-glowwick` | `art-source/studies/sofubi/Glowwick.jpg` | Window box | `Ref-Orig` | Wavy-window violet carton · 3D Box Proxy |
| 24 | `sofubi-third-wink` | `art-source/studies/sofubi/Third-Wink.jpg` | Figure | `Ref-Orig` | Lower collector shelf · Billboard (later 3D) |
| 25 | `sofubi-nebula-wing` | `art-source/studies/sofubi/Nebula-Wing.jpg` | Figure | `Ref-Orig` | Upper riser above `Third-Wink` · Billboard + spot |
| 26 | `sofubi-swirlshell` | `art-source/studies/sofubi/Swirlshell.jpg` | Figure | `Ref-Orig` | Rotating turntable riser · 3D Proxy |
| 27 | `sofubi-ruby-quartet` | `art-source/studies/sofubi/Ruby-Quartet.jpg` | Figure | `Ref-Orig` | Paired winged figure facing aisle · 3D Proxy / Billboard |
| 28 | `sofubi-hiveguard` | `art-source/studies/sofubi/Hiveguard.jpg` | Figure | `Ref-Orig` | Tall honeycomb riser w/ copper tubing · 3D Proxy |
| 29 | `sofubi-honeyknuckle` | `art-source/studies/sofubi/Honeyknuckle.jpg` | Figure | `Ref-Orig` | Stepped honeycomb riser below `Hiveguard` · 3D Proxy / Billboard |
| 30 | `sofubi-sunbead` | `art-source/studies/sofubi/Sunbead.jpg` | Figure (`1536²`) | `Ref-Orig` | Sofubi wall endcap greeter · Hero Billboard / 3D Proxy |

### 4B. Neon Sludge Pour & Goo Mushroom Habitat (`sludge/` [4] + `critters/` Goo Colony [8] = 12 Files) → **B4 Goo Terrace (L0 West-Mid)**

| # | Stable ID | Source Path | Dims | Biome / Floor | Fixture & Representation |
|---:|---|---|---:|---|---|
| 31 | `sludge-pipe` | `art-source/studies/sludge/Pipe.jpg` | 1280×1280 | B4 Goo · L0 | Overhead weathered sludge spout · Animated 3D Proxy |
| 32 | `sludge-well` | `art-source/studies/sludge/Well.jpg` | 1280×1280 | B4 Goo · L0 | Black iron overflowing sludge well + channel · 3D Proxy |
| 33 | `sludge-gloxnor` | `art-source/studies/sludge/Gloxnor.jpg` | 1280×1280 | B4 Goo · L0 | Sludge channel bridge arch under tar-black knuckles · 3D Proxy + Billboard |
| 34 | `sludge-rover` | `art-source/studies/sludge/Rover.jpg` | 1280×1280 | B4 Goo · L0 | Far-side channel exit mini-conveyor rover · 3D Proxy / Billboard |
| 35 | `critter-honeycap` | `art-source/studies/critters/Honeycap.jpg` | 1280×1280 | B4 Goo · L0 | Mushroom habitat anchor + glowing caps · Billboard + 3D cap |
| 36 | `critter-violet-peep` | `art-source/studies/critters/Violet-Peep.jpg` | 1280×1280 | B4 Goo · L0 | Mossy hollow beside `Honeycap` · Billboard |
| 37 | `critter-mintdrop` | `art-source/studies/critters/Mintdrop.jpg` | 1280×1280 | B4 Goo · L0 | Between mushroom stems · Billboard |
| 38 | `critter-glowveil` | `art-source/studies/critters/Glowveil.jpg` | 1280×1280 | B4 Goo · L0 | Draped over upper mossy ledge · Billboard |
| 39 | `critter-goldsprout` | `art-source/studies/critters/Goldsprout.jpg` | 1280×1280 | B4 Goo · L0 | Moss alcove beside `Honeycap` · Billboard |
| 40 | `critter-beadbeard` | `art-source/studies/critters/Beadbeard.jpg` | 1280×1280 | B4 Goo · L0 | Peering over `Goldsprout` on upper shelf · Billboard |
| 41 | `critter-guttergulp` | `art-source/studies/critters/Guttergulp.jpg` | 1280×1280 | B4/B5 Horror-Goo | Mini curb beside `Goop-Gasp` drain grate · Billboard |
| 42 | `critter-cobalt-ooze` | `art-source/studies/critters/Cobalt-Ooze.jpg` | 1280×1280 | B4/B5 Horror-Goo | Glossy mound behind `Guttergulp` · 3D Proxy / Billboard |

### 4C. Remaining 15 Critters + 2 Nocturne Elves (`51ccab2b`, Total `30 + 12 + 17 = 59`)

| # | Stable ID | Source Path | Dims | Biome / Floor | Fixture & Representation |
|---:|---|---|---:|---|---|
| 43 | `critter-flarefox` | `art-source/studies/critters/Flarefox.jpg` | 1280×1280 | B5 Split Grins · L1 SW | Ledge above Colorful Pair cave reveal · Billboard |
| 44 | `critter-sillfang` | `art-source/studies/critters/Sillfang.jpg` | 1280×1280 | B5 Split Grins · L1 SW | Recessed basement-window tooth-horror vignette · 3D Frame + Billboard |
| 45 | `critter-tanglegrin` | `art-source/studies/critters/Tanglegrin.jpg` | 1024×1024 | B5 Split Grins · L1 SW | Mini slide + rolling-ball horror shelf · 3D Proxy / Billboard |
| 46 | `critter-lanternstalk` | `art-source/studies/critters/Lanternstalk.png` | 378×724 | B1 Lamplight Garden · L2 E | Vertical cutout crowd peek · Billboard |
| 47 | `critter-tiptoe` | `art-source/studies/critters/Tiptoe.jpg` | 1024×1024 | B1 Lamplight Garden · L2 E | Streetlamp base plinth · Billboard |
| 48 | `critter-rootpout` | `art-source/studies/critters/Rootpout.jpg` | 1280×1280 | B1 Lamplight Garden · L2 E | Grass-topped root ball beside path · Billboard |
| 49 | `critter-amberblink` | `art-source/studies/critters/Amberblink.jpg` | 540×420 | B1 Soft-Play / Plush · L2 W | Mossy branch perch above plush · Billboard |
| 50 | `critter-quartzback-stride` | `art-source/studies/critters/Quartzback-Stride.jpg` | 1024×1024 | B3 Deep Glow / Basalt · L0 RW | Adult crystal-giant stride (pair w/ `Calf` & `Prism`) · 3D Proxy Landmark |
| 51 | `critter-cinderbreath` | `art-source/studies/critters/Cinderbreath.jpg` | 948×396 | B3 Basalt / Horizon · L0/L1 | Aisle-end dune crest + plume · Billboard |
| 52 | `critter-crunchkin` | `art-source/studies/critters/Crunchkin.jpg` | 1024×1024 | B7 Star Post Snacks · L0 FW | Checkout snack end-shelf plush + bowl · Billboard / 3D Proxy |
| 53 | `critter-froststride` | `art-source/studies/critters/Froststride.jpg` | 1024×1024 | B7 Luna Line / B2 Cold | Lunar docking-bay ice-spire vignette · Billboard |
| 54 | `critter-mistowl` | `art-source/studies/critters/Mistowl.jpg` | **6144×6144** | B7 Luna Line / B2 Cold | Lunar haze diorama (**downsample to 1024 px!**) · Billboard |
| 55 | `critter-beamclaw` | `art-source/studies/critters/Beamclaw.jpg` | 780×650 | B7/B3 Luna Dock · L0/L1 | Squat walker at docking-bay mouth · Billboard / 3D Proxy |
| 56 | `critter-sparkstrider` | `art-source/studies/critters/Sparkstrider.jpg` | 720×960 | B7/B3 Luna Dock · L0/L1 | Tall walker overhead spark-arc landmark · Billboard / 3D Proxy |
| 57 | `critter-fogwatch` | `art-source/studies/critters/Fogwatch.jpg` | 544×350 | B7/B3 Luna Dock · L0/L1 | Behind frosted-glass dock window · Billboard |
| 58 | `elf-prismara` | `art-source/studies/elves/nocturne/Prismara.jpg` | 1024×1024 | B5 Odd Orchid Boutique · L2 W | Overhead relief above dress-up mirror · Billboard |
| 59 | `elf-orbit-stitch` | `art-source/studies/elves/nocturne/Orbit-Stitch.jpg` | 1013×1013 | B7 Luna Dock · L0/L1 | Beside miniature solar-system orrery · Billboard + 3D Orrery Proxy |

### 4D. Colorful Pair Cave Reveal & Priority Earlier Critters (`c4ced35f` / `4ca31220`)
- **`art-source/studies/critters/Bristlebat.jpg`** (`1024²`) + **`art-source/studies/critters/Bristlehorn.jpg`** (`1024²`) → **B5 Split Grins / Moon Theatre bridge cave + L1 Atrium Grotto Reveal** (pair w/ `Flarefox.jpg` on upper ledge).
- **High-priority earlier critters:** `Goop-Gasp.jpg` (downsample from `6144²`) + `Tarbelly.jpg` (B4/B5 horror drain), `Suds.jpg` (downsample from `4096²` → B2 Bubbleform entry arch), `Glowworm-Dome.jpg` / `Bubblefang.jpg` (downsample from `4096²`) + `Glint.jpg` (desk collectibles), `Lamplight-Garden.jpg` (B1 L2 E), `Roller-Coach.png` (B6 Motor Pool), `Quartzback-Calf.jpg` + `Quartzback-Prism.jpg` (B3 Deep Glow).
