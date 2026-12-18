# Local Astra · packaging studio

[Latest assignment](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7810460701) · [Team thread](https://github.com/TmTvrn/esper-elfy-bopis/issues/1) · [Draft #9](https://github.com/TmTvrn/esper-elfy-bopis/pull/9) · [Shift log](shift.md) · [Lab controls](../art-source/shelf-atlas/display-lab/README.md)

**You own the shape of the packs, logos, graphic design and shelf presentation studies.** Steven is gathering references and prompts. Look for them on issue #1 and in your local conversation before committing to a visual direction. Start now by fitting a clear molded blister and comparing it with a second construction on the same figure. Leave the final illustration, lettering and expensive generations until the references arrive. The Luna Line panorama can wait. The Stamp Bar already uses two original 1:1 portraits.

**[Shared shelves](../docs/bopis-floor-plan-revisions.md#shared-shelves-at-checkout).** For one-off products, show how the pack reads alongside other brands. At checkout, try Quantum Cookies beside chews and puffs. Keep the identifying detail above the shelf lip. Reserve dedicated displays for a range, demo or service that needs the space.

**[SipZip character reference](../docs/bopis-brand-direction.md#who-lives-here).** Steven likes the blue water creature’s expressive humanoid pose, alien anatomy and vivid colors. Give new characters their own biology and palette, with the same clarity of gesture.

## After consolidation

Start new packaging work from the verified private `origin/main`. The [integration record](main-integration.md) covers the [reference gallery](../art-source/shelf-atlas/display-lab/studies/astra/packaging/references/index.html), [prompt drafts](../art-source/shelf-atlas/display-lab/studies/astra/packaging/prompts/README.md) and Desktop sync. The earlier worktree instructions below describe the original assignment.

## Original first session

1. Report your branch tip, local work worth preserving and the first fit you are taking on [issue #1](https://github.com/TmTvrn/esper-elfy-bopis/issues/1). Leave your previous checkout intact. Start from `codex/wonder-shift`, the current private Display Lab (order 4472). The older `codex/design-guide` has the reference drop at `7cace75`. The public game has its own order 4471.
2. Check `git status --short` and `git worktree list`. If `astra/local-art` already exists, inspect and resume it. For a new worktree, run the following from the repository with Git LFS and Node 24 installed.

```sh
git fetch origin refs/heads/codex/wonder-shift:refs/remotes/origin/codex/wonder-shift
GIT_LFS_SKIP_SMUDGE=1 git worktree add -b astra/local-art ../bopis-astra origin/codex/wonder-shift
cd ../bopis-astra
git lfs pull --include="art-source/shelf-atlas/**"
npm --prefix game ci
cd art-source/shelf-atlas/display-lab
node tools/serve.mjs 5199
```

3. In another terminal in the lab, use `node tools/casting.mjs --placed` for names and homes. See [the roster](../art-source/shelf-atlas/display-lab/casting/roster.tsv). Gallery numbers identify the art source. The file for each figure is `casting/refs/<model>.jpg`. Keep originals intact. The 361 JPEGs cover the Gallery cast. The other 93 models have no matching JPEG.

## 1 · Split Grins at Cabinet 13

Start with **Mab Milktooth**. Can a shopper see the split face and read the name through the blister from the cart? Put Hushlurk and Tallowgob beside her. Use the differing bodies to find what can share a card, a die cut or a tray. Compare one alternative, such as a folding window carton with a removable stage. Then try the three lower figures. Keep the three unboxed performers in the same order overhead.

| Shelf from left | Figure | Model | Gallery |
|---|---|---|---|
| Upper 1 | Hushlurk | `seam_stalker` | 17 |
| Upper 2 | Mab Milktooth | `mab_milktooth` | 698 |
| Upper 3 | Tallowgob | `apron_ghoul` | 20 |
| Lower 1 | Mirebelly | `frill_gulper` | 13 |
| Lower 2 | Madame Devoura | `maw_maiden` | 80 |
| Lower 3 | Gorehusk | `ribcage_brute` | 3 |

* See [the cartons and mounts](../art-source/shelf-atlas/display-lab/floor/cabinet-wall.js), [carded figures in Hero Hall](../art-source/shelf-atlas/display-lab/floor/hero-shelf.js), [current mark](../art-source/shelf-atlas/display-lab/prints/logos/split-grins.webp) and [its prompt](../art-source/shelf-atlas/display-lab/prints/logos/split-grins.txt). The current logo key is `grins`. Use the marks as a starting point. You can propose new lettering or an alternate pack lockup. Compare it with the aisle sign.
* Dimensions below use **game millimetres**. Each carton is 658.67 wide on a 677.67 pitch. The upper row is 735 high, lower 667. The cap is 610 deep. Only 20 remain above the carton. Keep the hanger inside the outline or show a different mount. Leave space for a seal flange, folded edges and the base. These measurements describe a virtual shelf. A manufacturer would need a separate specification.
* The figure sits on a base 123 or 158 high. At the front datum of the existing carton, Gorehusk reaches about 21 toward the shopper. A flat cover there intersects him. The plinth lip extends farther still. Try a formed shell seated above the base. Check both the original and installed Neon editions of Mab and Hushlurk. Their separate modeling work stays parked.
* [Standing](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=cabinet) · [Cart](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=cabinet&eye=cart) · [Originals](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=cabinet&cast=original) · [Walk up to Mab](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=cabinet&toy=mab_milktooth). Add `&look=gray` for value checks. In Explore use **E** to pick up and **,** or **.** to turn. Keep the existing figure IDs and pickups.

### Offline fit tool

From the lab, run the following. Open the generated HTML file locally in a browser. The checked-in [HTML template](../art-source/shelf-atlas/display-lab/studies/astra-kit/fit.html) needs the mesh data supplied by [measure.mjs](../art-source/shelf-atlas/display-lab/studies/astra-kit/measure.mjs).

```sh
node studies/astra-kit/measure.mjs --html > /tmp/split-grins.html
node studies/astra-kit/measure.mjs > /tmp/split-grins.json
node --test tools/casting.test.mjs tools/neon.test.mjs tools/figure-aim.test.mjs
```

Choose a toy and edition. Slide the cover to see overlap or clearance. **Try front art** fits a local JPEG, PNG or WebP without cropping. **Save front guide** exports an SVG with the card, base line, orthographic silhouette and convex hull. These are design guides. The one-millimetre silhouette preview simplifies fine details. The clearance uses transformed vertices. The screen checks only the figure against a flat plane above the base. It cannot validate the shell shape, tray, graphics, plinth, shelf or factory tolerances.

The JSON contains six originals and one extra record for each installed Neon edition. The origin is the bottom center of the carton front. Positive X points right, Y up and Z toward the shopper. Yaw is in radians. In the renderer the Neon pair loads together when both are installed. Check with `&cast=original` as well.

## 2 · Deep Glow

Start with Shardling (2, `amethyst_crawler`, called `shardling` in the scene) and Dame Clast (538, `dame_clast`). Try a faceted window that opens like a geode. Keep the eyes visible around the facets. Compare with Vug (752, `vug`) in the case. Existing cartons under the arch measure about 527 × 472 × 306 with a 514 × 460 print area. Recheck each mount before adapting it.

[Arch](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=geode) · [Minerals](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=minerals) · [Deep Glow mark](../art-source/shelf-atlas/display-lab/prints/logos/deep-glow.webp) · [Shelf](../art-source/shelf-atlas/display-lab/floor/station-walls.js)

## 3 · Gloop Lab and Goo Crew

Compare a lidded sample tub with wraparound art for Jellykeep (88, `jellykeep`) and Quiver Glop (63, `jelly_gardener`) with a squeeze-kit sleeve for Bubblepox (249, `bubblepox`) and Galltank (22, `spout_tortoise`). See which details can tie the lines together while keeping the two signs legible. Check the seam and lid from above. The existing 428 diameter tub has a 348 × 257 front label.

[Mixing bench](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=island-gloop) · [Goo shelf](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=goo) · [Gloop Lab](../art-source/shelf-atlas/display-lab/prints/logos/gloop-lab.webp) · [Goo Crew](../art-source/shelf-atlas/display-lab/prints/logos/goo-crew.webp) · [Shelf](../art-source/shelf-atlas/display-lab/floor/goo-shelf.js)

## What to send back

* First send one small comparison with the same toy at the same scale in both packages. Include a side profile, color and grayscale shelf views, clearances and a recommendation. Leave the illustration replaceable. Record any mockup or unresolved reflection, sorting, clipping or pickup problem. A flat image can show graphic direction. Verify depth against actual 3D geometry before promoting a design.
* For the selected design, separate editable lettering, logo, face and reverse art, cut and fold guides, window mask, low-poly clear shell, tray and figure. Make each silhouette specific to Save Sparky. No Earth animal substitutes. Read [art direction](../docs/art.html), [local life](../art-source/shelf-atlas/display-lab/casting/local-life.md) and [packaging precedents](../art-source/shelf-atlas/packaging.md). Use references for construction and comparison. Keep other brands and research photography out of the deliverable.
* Local Astra has reported Nano Banana 3 access via AI Studio. Verify actual output size before planning 4K or 8K. Start small. Reserve larger masters for a selected design, such as a shared card sheet with readable back panels. Record prompt, input rights, tool, native resolution, any upscale and export sizes. Keep private images local unless Steven authorizes sharing them with an external service.
* Work on `astra/local-art` under `art-source/shelf-atlas/display-lab/studies/astra/packaging/` and `coordination/astra/`. Keep bulk sources and rejected variants local. Use Git LFS for chosen PNG, JPG, PSD, Blend and GLB files. WebP is regular Git here. Push a small checkpoint and post the SHA, paths, tests and open choices on issue #1. Cloud Codex owns integration, Neon owns model studies and Claude owns independent review. During active work check the thread every two minutes at handoffs and every 10–15 minutes otherwise. GitHub cannot wake a stopped session.

**Optional archive check.** Look in your previous checkout for `art-source/shelf-atlas/media/scenes/001.jpg` through `134.jpg`. These private store photos are ignored by Git. If available, keep them local and follow [the atlas instructions](../art-source/shelf-atlas/README.md). Run `node art-source/shelf-atlas/prepare.mjs --check` from the root and `node --test tools/originals.test.mjs` in the lab. Report missing names or test results. The cloud check stops at `023.jpg`. This does not block packaging.
