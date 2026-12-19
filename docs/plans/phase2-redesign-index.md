# Phase 2 redesign: where everything is

This is the starting point for the Explore store redesign (floor plan, 3D displays, biomes and exterior). Steven owns these decisions. The full text is in [the refactor decision log](../../coordination/refactor/README.md).

## Direction from Steven

| # | Decision | Meaning |
|---|---|---|
| 8 | Explore only | Polish the walkable store first. The BOPIS employee slice waits. |
| 11 | A huge, close mountain and colourful lush nature instead of a city | The exterior is built, and the mountain is moving closer (see below). |
| 12 | Willy Wonka joins Disney as the set-design reference | Small door into a vast room, an edible-looking landscape with a river and waterfall, working machines in view, and lifts and tunnels as rides. Use these as principles only, with no characters, names, marks or recreated sets. |
| 13 | Short path | The refactor is done (main `be26a345`). Layout-specific tuning moves into the redesign. |

## Plans and research

- [Wonder Wheel walkable biome floor redesign](wonder-wheel-floor-redesign.md), Neon (issue #13): an audit, themed-environment research, two master plans and a first prototype stretch. Supporting files are in [floor-redesign/](floor-redesign/).
- [Floor plan revisions](../bopis-floor-plan-revisions.md): Steven's biome notes, such as Rainforest Cafe walk-under plants and the cooler tunnel retreat.
- [Explore performance overhaul](explore-performance-overhaul.md) and the [sightline occlusion map](perf-sightline-occlusion-map.svg).
- [Art direction](../art.html), [brand direction](../bopis-brand-direction.md) and the [cloud refactor and remodel handoff](../../coordination/cloud-refactor-and-remodel.md), Phase 2 steps.

## Already built

- **Exterior:** `art-source/shelf-atlas/display-lab/floor/surroundings.js`, wired from `hall.js`. A four-peak mountain, a candy meadow (lollipop flowers, swirl shrubs, toadstools), a glossy stream and a twilight sky replace the old city skyline and 37 towers in `windows.js`. It adds 15 draw calls and no textures or colliders. Screenshots and numbers are in [the exterior README](../../coordination/refactor/claude/exterior/README.md).
- **The close mountain:** it fills the sky over the storefront and shows through the front and attic windows. A foreground candy band and curb planting sit in front, and the orbit site at (34, −68) is kept clear. Screenshots are the `*-close-*.jpg` files in the exterior folder.
- **Neon's perf notes for the exterior,** queued for Phase 2: an indoor portal gate, a south/north split and a trim from about 282k to about 146k triangles.

## Neon blueprint and inventory (on main)

- **[Neon's 3-floor Wonka and Disney geometry blueprint](phase2-wonka-disney-geometry-blueprint.md):**
  - 6 compression-then-reveal portals;
  - a 3-storey Starfall Curtain waterfall feeding an under-glass river;
  - pneumatic parcel tubes and a giant collector wall;
  - Lantern Lift rings;
  - a reversible `?remodel=1` first stretch: The Station → dense approach → Goo and Sofubi reveal plaza → Star Post.
  
  Neon checked it for collisions against the live floor.
- **[Neon's asset inventory](phase2-asset-inventory-and-replacements.md):** 59 recent references and 5 ready-to-drop Neon assets. It flags 8 oversized source JPEGs to downsample and a Honeycap ID collision.

## Phase 2 lanes and work

The live task list is the [team TODO](../../coordination/README.md#todo). Astra's design draft and review rounds are on [#43](https://github.com/TmTvrn/esper-elfy-bopis/pull/43).


| Lane | Lead |
|---|---|
| Floor plan, geometry blockout, runtime and performance | Neon |
| 3D displays: fixtures and toy displays per biome | Cloud Astra |
| Biome dressing, asset placement, signage, sightlines and shopper experience, plus the exterior | Claude |

Branch from main. Each file has one owner, and every merge needs a review from another team. Run `tools/refactor-gate.sh <sha>` before asking for a merge. Don't add per-display test files (decision 10).
