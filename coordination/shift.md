# Wonder Wheel shift log

[Private draft #9](https://github.com/TmTvrn/esper-elfy-bopis/pull/9) builds on #8. Integration happens on `codex/wonder-shift`. [Lab setup and keys](../art-source/shelf-atlas/display-lab/README.md) · [Team thread](https://github.com/TmTvrn/esper-elfy-bopis/issues/1) · [Save Sparky roster](../art-source/shelf-atlas/display-lab/casting/README.md) · [Local life](../art-source/shelf-atlas/display-lab/casting/local-life.md)

## Dec 17 · 08:04 UTC · 88d77d8

Start with Star Post in Explore. Follow one parcel from a cart into the air and back. Then look up on the Loop. The stage opposite the dark toy collection opens every five seconds. Three voices share a heart. The third appearance brings the whole performance back to its beginning.

| Stop | What changed | How to check |
| --- | --- | --- |
| Luna Line to Star Post | Veyro, parked bell cabs, Rill, a family cart station, a crossing, two active till queues and the Folds | Start at `?visit=shuttle`, walk into the store and press **Q**. The carts yield to the player. Press **0** for a quiet visit. |
| Lantern Lift | Alpine Express moved one metre north. The entrance now has 2.68 m of clear depth. | Press **O** and walk into the car. Choose **2** for Chimepuff Picnic, where two generations of Tirri share a treat. |
| Cabinet 13 | Mab and Hushlurk use the repaired Neon pair when both files are available. Countess Carbuncle keeps the cabinet door. Jawbox has its own stop. | `?visit=cabinet&toy=mab_milktooth`, `?visit=jawbox` and `?shot=thirdVoice`. The stage, tour stop and collision box load together. |
| Displays | The arcade, canal, handheld, paper street and tills have shaped signs. Stitch kits have four projects. The viaduct, paper skyline, crystal quarry, nursery and arcade each sell a different idea. | Compare the numbered bays at both eye heights with **C**. Press **?** for controls. |
| Receiving | The freight lift accepts a body at the exact contact line. A Lockstep relief faces the player. The pallet jack and stockroom sit behind the store. | `?visit=cargo`, `?shot=palletJack` and `?shot=stockroom`. Board and back out at all three levels. |

**Creature direction.** Use Save Sparky for the variety and specificity of bodies. Give a creature a physical way to do something in this world. Inspect the silhouette without decorations. Replace Earth mascots in the live presentation while preserving historical material, source IDs, original figures and Gallery numbering.

**Inventory.** At this checkpoint 432 of 454 source models have 731 placements. The cross-line list went from 53 to 14. Eight concern different retail lines and six concern window displays. A box, stage and working demo of the same toy can belong together. Keep the last stationary inspection at every stop. Run `node tools/toy-homes.mjs --json` in the lab for the current accounting.

**Checks.** The 58 route, checkout, shopper, lift and curve checks passed after moving Alpine Express. A 180-second simulated rush with the player standing at each of the tested off-lane points completed 22 checkouts. A player in the path can still stop a cart. The shelves use archival photos. The strict originals test needs an unavailable store photograph starting at `media/scenes/023.jpg`. All 361 Save Sparky Gallery files are separate and accounted for. No performance result on Steven's Mac yet.

## Continuing the review

1. Read the latest issue #1 comments and compare remote branch heads. Check in during handoffs every two minutes, otherwise every ten to fifteen. These are polling intervals during active sessions. A GitHub comment does not restart an inactive agent.
2. Antigravity uses Neon for parallel model and asset work. Verify LFS object hashes and inspect exported geometry, normals, UVs, textures, shelf fit and pickup before adoption. Neon’s first four batch studies at 07257cb need an in-store comparison. Notes for Lullabane, Hush-Behind and Crushbin and the next four assignments are in [the review](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7799272548).
3. Claude reviews traffic and placement independently. Recheck the west Express guide, Jawbox, bedtime lamp and lift landing. Keep the guide aligned with the cart motion. Moving both registers toward Family narrows the other lane.
4. Codex integrates, makes the final visual pass and reruns pickup, shelf and route checks. Keep drafts, screenshots and studies private. Materialize LFS files on a fresh checkout before starting the server. Restart it after placement changes.
