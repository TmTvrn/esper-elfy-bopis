# Combined preview checkpoint: Claude N-study seats + Neon `neon/art-prev3d`

PREVIEW ONLY (`claude/art-preview`). The base is `c29a9fe4` (four Claude N seats) merged with Neon `fc503f29`. Shots are taken from a cart eye at 1.03 m above the floor, except the level G Grin Theatre views, before and after, day and night. Before is `c29a9fe4`.

## Checks
- `node build.mjs` passes. The page loads with 0 errors.
- The stock manifest (75 runs / 1,106 faces) holds: `fittings.mjs` throws on any mismatch, and the page loaded without one.
- `verify.py`: 61 rooms of 61.
- `npm --prefix game test`: 65 pass. `check:repo`: 14/14, plus LFS-hydration warnings only.
- Bundle size (`Sixth-Berth.html`):
  - main `6ae1dc8b`: 3,629,046 B
  - `c29a9fe4`: 4,152,676 B
  - this checkpoint: 4,137,634 B
  - That is +508,588 B against main, and −15,042 B against `c29a9fe4`, because the N48 PNG came out.

## Changes in this checkpoint
- **N48 Phase Core print reverted.** I masked the study to its inner dial (r 0.25 m) so the physical 18 teeth would show. The print's S-seam did not line up with the modelled seam, and a mismatched ring of modelled cog body showed between them, so it did not register cleanly. Per Cloud Astra, the print alone is reverted. The modelled 18-tooth dial and the lower pointer at f .30 are back as they were.

## Neon fc503f29 review (paired views)
| Item | Day | Night | Note |
|---|---|---|---|
| N11 Dirt Angel rider | [before](ckpt-prev3d/before-dirt.jpg) / [after](ckpt-prev3d/after-dirt.jpg) | [before](ckpt-prev3d/before-dirtN.jpg) / [after](ckpt-prev3d/after-dirtN.jpg) | Feet clear the pads with visible clearance. Better than before. |
| N12 Mobile Mechanic bay | [before](ckpt-prev3d/before-mech.jpg) / [after](ckpt-prev3d/after-mech.jpg) | [before](ckpt-prev3d/before-mechN.jpg) / [after](ckpt-prev3d/after-mechN.jpg) | Pod van, gull-wing lids, lit socket shelf and clamp orb all read. Clear improvement. |
| N39 Twinmoon steed + N14/N19 panel | [before](ckpt-prev3d/before-twinmoon.jpg) / [after](ckpt-prev3d/after-twinmoon.jpg) | [before](ckpt-prev3d/before-twinmoonN.jpg) / [after](ckpt-prev3d/after-twinmoonN.jpg) | The steed silhouette reads as alien (crescent sail, ring horns, stilt legs). **Flag:** the N19 dusk lens picture reads as a winged horse, which goes against the no-equine brief. Re-crop or regenerate the lens. |
| N44 Riftwick | [before](ckpt-prev3d/before-riftwick.jpg) / [after](ckpt-prev3d/after-riftwick.jpg) | [before](ckpt-prev3d/before-riftwickN.jpg) / [after](ckpt-prev3d/after-riftwickN.jpg) | Open claw, crest and four eyes read. Better. |
| N45 Rotten Glitch | [N before](ckpt-prev3d/before-glitch.jpg) / [N after](ckpt-prev3d/after-glitch.jpg); [SE before](ckpt-prev3d/before-glitch2.jpg) / [SE after](ckpt-prev3d/after-glitch2.jpg) | [SE before](ckpt-prev3d/before-glitch2N.jpg) / [SE after](ckpt-prev3d/after-glitch2N.jpg) | **Flag:** reads worse than before. The bright pixel figure with its large red smile becomes a darker stepped chip with a small smile, and the night view is weaker. A large stage figure (foreground) hides it from the east and north. |
| N53 Lava Vault | [before](ckpt-prev3d/before-lavacube.jpg) / [after](ckpt-prev3d/after-lavacube.jpg) | [before](ckpt-prev3d/before-lavacubeN.jpg) / [after](ckpt-prev3d/after-lavacubeN.jpg) | The drums and hatch read by day. **Flag:** at night the vault nearly disappears because the old lit amber seams are gone. Brighten the seams and the crystal well. |
| N48 Phase Core (reverted) | [before](ckpt-prev3d/before-pcClose.jpg) / [after](ckpt-prev3d/after-pcClose.jpg) | [before](ckpt-prev3d/before-pcCloseN.jpg) / [after](ckpt-prev3d/after-pcCloseN.jpg) | Modelled dial restored. |

Material cost: Neon's pass adds no new lights and no new runtime textures beyond its three PNGs (86.2 KB). Everything else uses flat-colour primitives.
