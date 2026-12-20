# Neon Agent 2 — Assortment & Fixture Capacity Report

**Wonder Wheel Floor Plan Overhaul · Round 1 (`neon/park-floorplan-overhaul`, base SHA `7b0a0ac946703c3269f92e3d8d3bc2fb9b5ed283`)**  
**Artifacts:** [`build_schedule.py`](../build_schedule.py) · [`placement-schedule.tsv`](../placement-schedule.tsv) (3,629 rows, 0 assertion errors)

---

## 1. Evidence Inspected & Scope Confirmation

All baseline ledgers were read directly from the repository without modifying `game/`, `art-source/`, `docs/plans/park/blockout/`, `docs/plans/park/revision/`, or `coordination/park-review/`:

- Brief & visual rubric: [`coordination/park-review/README.md`](../../../../../coordination/park-review/README.md), [`docs/plans/park/theme-park-visual-design.md`](../../theme-park-visual-design.md) ("Give the whole collection a home" & "Current coverage"), [`docs/esper-elfy-world.md`](../../../../esper-elfy-world.md)
- Canonical catalogues & Study 02/03 outputs: [`docs/plans/park/revision/README.md`](../../revision/README.md), [`docs/plans/park/revision/catalog.tsv`](../../revision/catalog.tsv) (3,629 rows), [`docs/plans/park/blockout/addresses.tsv`](../../blockout/addresses.tsv) (3,629 rows), [`docs/plans/park/blockout/assets.tsv`](../../blockout/assets.tsv), [`docs/plans/park/blockout/plan.mjs`](../../blockout/plan.mjs), [`docs/plans/park/blockout/build.mjs`](../../blockout/build.mjs), [`coordination/park-review/study-03/maps.mjs`](../../../../../coordination/park-review/study-03/maps.mjs)
- Merchandise, fixture, cast & checkout ledgers: [`docs/plans/park/products.tsv`](../../products.tsv) (204 IDs / 690 units), [`coordination/vendor/stock/inventory.tsv`](../../../../../coordination/vendor/stock/inventory.tsv) (204 IDs / 690 units), [`docs/plans/park/bays.tsv`](../../bays.tsv) (47 fixture families), [`docs/plans/park/sets.tsv`](../../sets.tsv) (151 scenes), [`docs/plans/park/cast.tsv`](../../cast.tsv) & [`docs/plans/park/cast.md`](../../cast.md) (454 cast rows), [`docs/plans/park/checkout.md`](../../checkout.md) & [`docs/plans/park/checkout.tsv`](../../checkout.tsv) (Star Post exact slot pitches)

---

## 2. Exact Mathematical Reconciliation Proof (3,629 / 3,629 Rows)

Running `python3 docs/plans/park/neon-floorplan/build_schedule.py` compiles [`placement-schedule.tsv`](../placement-schedule.tsv) and asserts 100% 1:1 `(source, key)` reconciliation across all 16 source ledgers:

| Metric / Ledger | Baseline Count | Reconciled in Schedule | Key Integrity & Governance Rule |
| --- | ---: | ---: | --- |
| **Total baseline records** | **3,629** | **3,629** | Exact 1:1 `(source, key)` match vs `catalog.tsv` & `addresses.tsv`; 0 blank cells |
| **Sellable stock (`stock`)** | **204 IDs** | **204 IDs** | Exact match vs `products.tsv` & `coordination/vendor/stock/inventory.tsv` |
| **Total stock capacity units** | **690 units** | **690 units** | Non-stock rows carry `capacity_units = 0` to prevent double-counting |
| **Cast records (`cast`)** | **454** | **454** | **423 active** (`410` stand-alone displays + `13` stock-linked) + **31 non-active** (`16` reserve, `9` attached parts, `6` held parts) |
| **Study 03 rack addresses** | **627** | **627** | `204 stock + 423 active cast`; **13 exact character-identity overlaps** (`6` L1 Split Grins, `4` S5 Deep Glow Geodes, `3` S7 Pond Pals) → **614 distinct entities**, `0` duplicate linear width |
| **Fixture families (`bay`)** | **47** | **47** | All 47 anchored; **Bay 14 Building Sets** shifted `S5 → SD` to anchor Fossil Dig |
| **Scenes & sets (`scene`)** | **151** | **151** | `145` keep/move/cameo + `5` `RETIRED_SCENE` holds + `1` `alien_pass` (`island-hatch` Orchard Dragons) |
| **Shelf atlas (`atlas`)** | **1,412** | **1,412** | Includes all **50 front studies** (`48` non-IP/non-alien-pass); private photos excluded |
| **Research families (`research`)** | **237** | **237** | 100% locked as `RESEARCH_ONLY_DO_NOT_STOCK` (`facings = 0`, `capacity_units = 0`) |
| **Study images (`image`)** | **273** | **273** | `84` Esper Elfy (`30` customers, `35` monster studies, `3` Serpent, `2` pose/chamber, `10` T6 scenes, `1` external AI, `3` logos), `61` critters, `57` sofubi, `27` liminal, `19` panoramas, `19` fixtures, `4` sludge, `2` elves |
| **Production & concept lineage** | **851** | **851** | `305` pack art, `214` vendor, `149` master, `109` brief, `37` number (`35` active + `2` holds), `23` note, `6` Star Post samples, `6` batch-01, `2` sketches (`Night Jelly`, `Pocket Weather`) |
| **Unassigned Study 03 refs** | **71** | **71** | Zero silent drops: `45` `FUTURE_SKU_PROPOSAL`, `15` `SCENIC_DIORAMA`, `10` `VISUAL_MOOD_REFERENCE`, `1` `STUDY_ONLY` (`external-ai-night-garden.jpeg`) |
| **Intentional holds preserved** | **5** | **5** | `3` Esper Elfy logos → `ARCHIVE / ARCHIVE_ONLY`; `number 160` → `HOLD / HOLD_REF_160`; `number 175` → `HOLD / HOLD_STORY_175` |
| **Earth-like `alien pass` flags** | **72** | **72** | All 72 (`64` atlas, `3` pack art, `2` vendor, `1` scene, `1` image, `1` note) + `12` image redesign holds carry SipZip-inspired native anatomy replacement notes |
| **Licensed `replace IP` research** | **445** | **445** | `237 research + 208 atlas` (Marvel, Mego, Barbie, Hot Wheels, LEGO, Jurassic World) locked as `RESEARCH_ONLY_DO_NOT_STOCK` |

### Character-Identity Overlap Reconciliation (13 Exact Links)

Study 03 assigned 627 separate rack slots (`204 stock + 423 active cast`). Agent 2 cross-links the 13 exact `cast.tsv ↔ products.tsv` character overlaps (`disposition = LINKED_TO_STOCK_SKU`, `facings = 0` on the cast row) so each character occupies **one** physical shelf footprint:

- **`L1` Grin Theatre (6):** `grins-frill_gulper`, `grins-maw_maiden`, `grins-ribcage_brute`, `grins-seam_stalker`, `grins-mab_milktooth`, `grins-apron_ghoul`
- **`S5` Understone (4):** `geode-gazestone`, `geode-quakebelly`, `geode-corona`, `geode-sulkstone`
- **`S7` Agate Lagoon (3):** `pond-dewdrop_minnow`, `pond-drip_harpist`, `pond-drowned_bather_3d`

---

## 3. Department-by-Department Fixture Capacity & Linear-Metre Budget

Study 03 (`maps.mjs`) stamped **24 uniform `18.55 × 16.40 m` (`304.22 m²`) boxes** plus a `33.0 × 19.0 m` (`627.00 m²`) Star Post (`7,928.28 m²` total, `537.69 linear m` of boilerplate shelving), wasting up to 270 m² per room on empty center floors even in zero-SKU zones (`S4`, `SD`, `S8`, `GX`, `L3`, `L5`, `L6`).

Agent 2 replaces uniform boxes with **variable fixture depths** (`0.15 m` recessed tray, `0.45 m` peg/blister/impulse, `0.50 m` collector showcase, `0.60 m` standard carton, `0.70 m` chilled/frozen/food counter, `0.80 m` oversize playset, `1.20 m` ride-on floor pad), **ergonomic child+adult reach bands** (`0.45–1.55 m`, or `0.00–1.20 m` for floor pads; `0.84 m` Mintkind deck for `0.95 m` cart eye height), **`25–35%` local reserve** (under-deck totes, top-stock above `1.85 m`, or backstage alcoves; exact `checkout.tsv` `36.8%` dry reserve at `S1`), and explicit **`rear-load` vs `front-cart-load`** refill access:

| Zone | Level | Department | Live SKUs | Live Units | Active Cast | Bays | Facings | Linear m | Fixture m² | Refill Mode | Study 03 m² | Neon N2 m² | Recovered m² |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: | ---: | ---: |
| `S1` | Station | Star Post | 38 | 106 | 0 | 0 | 47 | 6.05 | 3.60 | Rear (cold) / Front (dry) | 627.00 | 340.00 | **287.00** |
| `S2` | Station | Print Shop | 5 | 38 | 9 | 1 | 18 | 5.40 | 2.88 | Front-cart-load | 304.22 | 96.00 | **208.22** |
| `S3` | Station | Goo Falls | 5 | 28 | 13 | 0 | 22 | 9.60 | 5.40 | Rear (north) / Front (dry) | 304.22 | 145.00 | **159.22** |
| `S4` | Station | Vinyl Arches | 0 | 0 | 0 | 0 | 0 | 4.50 | 2.03 | Preview only (0 stock) | 304.22 | 36.00 | **268.22** |
| `S5` | Station | Understone | 16 | 63 | 26 | 2 | 41 | 11.40 | 6.03 | Front-cart-load | 304.22 | 195.00 | **109.22** |
| `SD` | Station | Fossil Dig | 0 | 0 | 0 | 1 | 0 | 7.80 | 7.44 | Front-cart-load | 304.22 | 140.00 | **164.22** |
| `S6` | Station | Tumble Yard | 7 | 16 | 8 | 4 | 16 | 9.60 | 6.48 | Front-cart-load | 304.22 | 170.00 | **134.22** |
| `S7` | Station | Agate Lagoon | 12 | 35 | 52 | 2 | 61 | 14.70 | 7.86 | Rear (reef) / Front (toys) | 304.22 | 215.00 | **89.22** |
| `S8` | Station | Skyway | 0 | 0 | 8 | 3 | 8 | 9.90 | 5.94 | Front-cart-load | 304.22 | 155.00 | **149.22** |
| `G1` | Station | Relay Works | 5 | 23 | 48 | 8 | 55 | 13.80 | 7.92 | Front-cart-load | 304.22 | 230.00 | **74.22** |
| `GX` | Station | Game Night | 0 | 0 | 9 | 1 | 9 | 6.60 | 5.76 | Front-cart-load | 304.22 | 120.00 | **184.22** |
| `R1` | Station | Trail Cycles | 2 | 9 | 0 | 0 | 3 | 3.60 | 4.32 | Front-cart-load (pad) | 304.22 | 150.00 | **154.22** |
| `R2` | Station | Crawler Canyon | 1 | 3 | 10 | 1 | 11 | 6.00 | 5.76 | Front-cart-load (pad) | 304.22 | 185.00 | **119.22** |
| `R3` | Station | Skiff Works | 3 | 11 | 0 | 0 | 4 | 3.60 | 2.88 | Front-cart-load (rack) | 304.22 | 155.00 | **149.22** |
| `L1` | Loop | Grin Theatre | 11 | 37 | 32 | 0 | 38 | 6.00 | 2.70 | Rear-load (backstage) | 304.22 | 210.00 | **94.22** |
| `L2` | Loop | Listening Room | 6 | 18 | 0 | 0 | 7 | 4.20 | 2.25 | Front-cart-load | 304.22 | 110.00 | **194.22** |
| `L3` | Loop | Clock Garden | 0 | 0 | 8 | 2 | 8 | 4.80 | 2.52 | Front-cart-load | 304.22 | 115.00 | **189.22** |
| `L4` | Loop | Sky Canteen | 25 | 96 | 0 | 0 | 32 | 10.80 | 6.96 | Rear-load (kitchen) | 304.22 | 225.00 | **79.22** |
| `L5` | Loop | Cast Parade | 0 | 0 | 43 | 4 | 43 | 8.40 | 4.08 | Front-cart-load | 304.22 | 185.00 | **119.22** |
| `L6` | Loop | Vinyl Vault | 0 | 0 | 27 | 4 | 27 | 15.00 | 7.62 | Rear-load (vault hall) | 304.22 | 195.00 | **109.22** |
| `SHOW` | Loop | The Midway | 0 | 0 | 0 | 0 | 0 | 4.80 | 2.88 | Service panel only | 304.22 | 210.00 | **94.22** |
| `A1` | Attic | Opal Atelier | 21 | 50 | 47 | 5 | 69 | 16.20 | 9.09 | Front-cart-load | 304.22 | 240.00 | **64.22** |
| `A2` | Attic | Crystal Choir | 4 | 10 | 19 | 1 | 23 | 6.00 | 3.06 | Front-cart-load | 304.22 | 125.00 | **179.22** |
| `A3` | Attic | Cloud Room | 10 | 24 | 39 | 6 | 49 | 9.30 | 6.18 | Front-cart-load | 304.22 | 235.00 | **69.22** |
| `A4` | Attic | High Orchard | 33 | 123 | 25 | 2 | 66 | 17.40 | 10.62 | Front-cart-load | 304.22 | 265.00 | **39.22** |
| **TOTAL** | **All** | **25 Retail/Show** | **204** | **690** | **423** | **47** | **657** | **215.45** | **132.26** | — | **7,928.28** | **4,447.00** | **3,481.28 (43.9%)** |

*Note: Total linear frontage drops from `537.69 m` in Study 03 to `215.45 m` (**322.24 linear m / 59.9% recovered**), while retaining generous footprints where measured demand warrants it (`A4` 265 m² for 33 SKUs/123 units; `A1` 240 m² for turning runway; `A3` 235 m² for sheltered reading den; `G1` 230 m² for dual-height kiosks; `L1` 210 m² for recessed theatre audience & opt-in bypass).*

### Small-Brand Merging Rules (Where Linear Metres & Area Were Recovered)

1. **`S1` Star Post Shared 50-Maker Impulse Wall (`-11.95 linear m`, `-287.00 m²`):** Consolidates 14 dry makers + 6 rotating sample slots (expandable to 50 micro-makers via 200–270 mm modular dividers on two `1.20 × 0.45 m` decks + `0.40 × 0.15 m` Void tray) alongside `2.45 m` rear-load chilled drink decks and a `1.20 m` isolated frost chest (`6.05 m` total frontage serving all 10 tills).
2. **`S2` Print Shop Merged Dry/Wet Craft Counter (`-15.31 linear m`, `-208.22 m²`):** Combines `waxworks` (3 IDs) and `inkmaze` (2 IDs) onto one `3.00 × 0.60 m` print counter + `2.40 × 0.45 m` peg wall under the Ink Parade ribbon, retiring the redundant entry craft stand.
3. **`L5` Cast Parade & `L6` Vinyl Vault Shared Collector Showcases (`-18.02 linear m`, `-228.44 m²`):** Small sofubi/action-figure releases share modular `0.50 m` deep backlit vitrines (`L5-HERO-CASES` 6.0 m; `L6-EDITION-WIN` 7 × 1.2 m rear-load windows), keeping horror (`L1`), action figures (`L5`), and soft vinyl (`L6`) distinctly shelved without empty single-brand bays.
4. **`A1` Opal Atelier Shared Beauty & Charm Vanity (`-4.51 linear m`, `-64.22 m²`):** Merges 4 micro-stops (`scentbar`, `atomizers`, `charmbar`, `windveil` — 15 IDs, 38 units) into one `4.20 × 0.45 m` vanity bar off the turning runway.
5. **`A4` High Orchard 10-Stop Consolidation (`-3.31 linear m`, `-39.22 m²`):** Merges 10 Attic garden/camp micro-stops (`trailmap`, `updraft`, `sproutlab`, `gardenbench`, `seedgames`, `stillgrove`, `lunarvine`, `lampstudio`, `fieldclub`, `terrain` + `Packier`) into 4 coherent runs (`Trail`, `Camp Pad`, `Garden Bench`, `Lamp Alcove`).
6. **`R1/R2/R3` Ride-On Spine (`-48.93 linear m`, `-422.66 m²`):** Keeps bikes (`R1`), ride-in 4×4s (`R2`), and hovercraft (`R3`) separated by movement mode on `1.20 m` / `0.80 m` pads while sharing ONE return test lane and fitting zone (strictly separated from `S8` miniature die-cast).
7. **`S4` Vinyl Arches Demotion to Preview Portal (`-23.76 linear m`, `-268.22 m²`):** Replaces a full 304 m² room with a `36 m²` five-arch silhouette portal pointing upstairs to `L6`.

---

## 4. Dedicated Incoming Additions Log (`10 × 1.5 m` Flex Inserts + Oversize Reserve)

All future batches and incoming Local Astra / vendor studies are absorbed without redrawing primary aisles via pre-plumbed modular slots:

| Reserve Pool | Zone Allocation | Linear / Pad Size | Theoretical Capacity | Queued Incoming Candidates |
| --- | --- | --- | --- | --- |
| **Modular Flex Inserts (10)** | `S3` (2), `G1` (2), `L6` (2), `A1` (2), `A3` (1), `S8` (1) | `10 × 1.50 m` (`0.60 m` deep) = **15.00 linear m** | **120 front faces** (2 rows × 6 × 25 cm packs per insert) | `Night Jelly`, `Pocket Weather`, `Fizz`, `Prism Urchin`, `Sparkplug`, `Castle Flyer`, `Skylight Grotto`, `091-cronen-costume` plush, `215–251` Kaiju sofubi, incoming vendor runs |
| **Oversize Pad Reserve (2)** | `R2` Crawler Canyon (1), `SD` Fossil Dig (1) | `2 × 2.40 m × 1.20 m` = **5.76 m²** | **2–4 bulky ride-ons / giant excavation playsets** | Future ride-in vehicles, alien prehistoric playsets, working demonstration rigs |
| **Star Post Sample Slots (6)** | `S1` Dry Bay A (`04, 05`) & Dry Bay B (`14, 15, 19, 20`) | Pre-allocated inside `2.40 m` dry wall (`180–232 mm` pitches) | **6 new impulse makers** (max `145 × 260 × 120 mm` pack) | Rotating micro-maker snack & confectionery briefs (`sample` rows `New 01–06`) |

---

## 5. `#44` Transparent Billboard Prototyping Strategy

To validate shelf silhouettes, aisle sightlines, and cart-height legibility **before** committing 3D art budget (per [Issue #44](https://github.com/TmTvrn/esper-elfy-bopis/issues/44)), every record in [`placement-schedule.tsv`](../placement-schedule.tsv) is assigned an explicit prototyping format:

| `billboard_format` | Rows | Primary Merchandise / Record Class | Prototyping Rule |
| --- | ---: | --- | --- |
| `square_portrait_1x1` | 454 | All Save Sparky `cast` (423 active + 31 reserve/parts) | Strictly **1:1 square aspect ratio**; never stretched to tall blister cards |
| `die_cut_sleeve` | 321 | `pack art` (302), video/handheld sleeves, craft stamps, knit rail, field guides | Alpha-cut card edge over colored low-poly slab (`0.02–0.05 m` thick) |
| `low_poly_volume` | 171 | Ride-ons (`R1/R2/R3`), Pogoform furniture, `146` active `scene` set pieces, fixtures | Colored massing blocks for turning/sightline clearance tests |
| `window_carton` | 153 | Boxed toys, robots, board games, Serpent trio, articulated monster proposals, `47` bay anchors | Transparent front window cutout revealing interior colored tray/figure card |
| `capsule_tube` | 62 | `critters` concepts, `sludge-wink`, `swamp-club`, mystery packs, `Prism Urchin` | Cylindrical/dome silhouette cards for clustered bin/tray density tests |
| `counter_display` | 59 | `S1` snacks/drinks/frost (`38` stock + `6` samples), `L4` Sky Canteen food/shakes (`19`) | Exact `checkout.tsv` mm bounding boxes; check `0.95 m` & `1.65 m` eye lines |
| `header_bag` | 58 | `sofubi` poly-bags (`47`), Kaiju vinyl proposals, plush pouches, `Pocket Weather` | Folded header-card top with alpha-cut poly-bag silhouette on peg hooks |
| `scenic_flat_layer` | 57 | `19` panoramas, `10` T6 world scenes, `12` liminal dioramas, `6` batch-01, `4` sludge | Layered 2.5D flats tested in grayscale & thumbnail before rockwork modeling |
| `roaming_cutout` | 32 | `30` Esper Elfy customer candidates + `2` elves | Bipedal/multi-limbed crowd silhouettes checking tail/wing clearance vs carts |
| `blister_card` | 21 | `L1` Split Grins (6), curio blisters, `S7` Pond Pals (3), pocket power, Cronen crawlers | Hang-tab peg cards (`0.45 m` wall depth) with clear bubble highlight |
| `tin_canister` | 20 | `Mintkind`, `L4` Six Spoons jars (6), `A1` scent/atomizer tins (7), `S5` Calyx prisms (3), camp lamps/flasks | Specular lid/canister cards checked at low-angle cart eye height |
| `open_tray` | 7 | `S1` Void variant tray (2), `S6` soft courses (3) & plush, `T6 033` fruit-stand merchandising study | Tiered open bins with single hero sample lifted clear of heap |
| `hanging_strip` | 7 | `Sunspill` beside popcorn, `A1` charms/ear-cuffs/bracelets (4), `A4` clip-on beacon | Vertical clip-strips reclaiming dead pilaster/endcap widths |
| `ref_sheet_only` | 2,197 | `atlas`, `research` (`replace IP`), `vendor`, `master`, `brief`, `note`, `external-ai-night-garden` | Strictly non-floor catalog/binder reference; never spawned on retail shelves |
| `none_archived` | 10 | `3` archived logos, `number 160` & `175`, `5` retired scenes | Excluded from scene generator entirely |

**Aisle-check gate:** Compare one real modeled bay against its `#44` transparent-billboard neighbor from `2.5 m` at both `0.95 m` (child/cart) and `1.65 m` (adult) eye heights before commissioning final meshes.

---

## 6. Hardest Unresolved Boundary Conflict (Escalation to Director)

### Conflict: Six Zero-SKU Departments (`910 m²`) + `S5 ↔ SD` Construction Ownership (`Bay 14`) vs. Capital Footprint

Audit of all 3,629 records revealed a structural mismatch between **named themed lands** and **live sellable stock**:

1. **Six full departments carry `0` of the 204 live stock IDs today:** `SD` Fossil Dig (`140 m²`), `S8` Skyway (`155 m²`), `GX` Game Night (`120 m²`), `L3` Clock Garden (`115 m²`), `L5` Cast Parade (`185 m²`), and `L6` Vinyl Vault (`195 m²`) = **`910 m²` (20.5% of the entire Neon retail footprint)** — yet they hold **14 of 47 bay families**, **95 of 423 active cast**, and **>65% of the `research`/`atlas` future SKU pipeline** (including all Serpent/Monster/Sofubi proposals).
2. **In Study 03, `SD` Fossil Dig was an empty shell (`0` stock, `0` cast, `0` bays, `0` scenes)** because `Bay 14 Building Sets` sat in `S5` Understone and `Bay 27 Brickworks` sat in `S6` Tumble Yard, contradicting the brief's mandate for Fossil Dig (*"Alien prehistoric giants, excavation kits and construction sets"*). Agent 2 provisionally transferred **Bay 14 Building Sets (`S5 → SD`)** to make `SD` viable, creating a boundary dependency with **Agent 3 (Department Relationships)** and **Agent 1 (Building Footprint)**.
3. **Similarly, `R1/R2/R3` (Ride-On Spine) holds only `6` live SKUs (`23` units)** across **`490 m²`** because the physical return test track and fitting area dictate minimum geometry regardless of SKU count.

### Director Decision Required for Final Consolidated Plan

- **Option A (Recommended — Retain 25-Zone Modular Shell at `4,447 m²`):** Approve the `Bay 14 (S5 → SD)` transfer and keep all six zero-SKU zones at their compact Neon footprints populated with `#44` transparent billboards, `423` active cast displays, interactive demos (dig pit, die-cast loop, tabletop boards, marble gantry, 7 vinyl windows), and `15.0 m` of flex inserts so Phase 2 SKU drops require **zero structural demolition**.
- **Option B (Aggressive Capital Cap — Phase 1 Consolidation to `~3,950 m²`):** Fold `SD` Fossil Dig directly into `S5` Understone (`-140 m²`), fold `GX` Game Night inside `G1` Relay Works (`-120 m²`), and compress `L5 + L6` into one shared Collector Gallery (`-140 m²`) + shrink `R1/R2/R3` test lane (`-95 m²`), saving an additional **`~495 m²`** at the cost of collapsing three distinct themed portals from the visual brief.
