# Mab Milktooth · two packs at shelf scale

Use [the matched Neon round 3 views](mab-neon3.svg) as input 3 for the [Split Grins construction brief](../../../../../../coordination/vendor/nano/01-mab-construction-comparison.txt). Both projections use the same scale. The dashed profile line is the current front datum. The pale bands mark the 123 base and 102 header. The card is 658.67 × 735 and the reference cap is 610 deep in game millimetres.

## Open the 3D comparison

Build from the Display Lab with its game dependencies and LFS sources installed.

```sh
node studies/astra/fit-review/build.mjs > /tmp/mab.html
```

Open the resulting file in a browser with WebGL 2. The private page contains its renderer, both mesh editions, the Gallery portrait and three complete Neon proposals. It works offline. Keep the generated file out of the public game.

- Drag either pack to rotate both. Use **Front** or **Profile** for a level orthographic view.
- Compare the same mark on each pack with **Aisle**, **Coral**, **Lumina** or **Blank**. The two proposed marks use the central 300 rows of their original 864 × 1152 PNGs on the same 230 × 75 panel. No art is baked into the figure.
- Move the cover to see the signed gap at each shelf pose. Changing the edition updates Mab and Hushlurk together. **Save orthographic pair** exports an SVG of the selected mesh at the existing shelf datum. Scrolling down reveals the [three native proposals](../../neon/vendor-art/01-split-grins-collectibles/) for separate download.
- Rebuild the [projection guide](mab-neon3.svg) after a pose or cast change with `node studies/astra/fit-review/build.mjs --guide=neon3 > studies/astra/fit-review/mab-neon3.svg`. Use `--guide=original` for the original edition.

## First trial

Try the window carton with its side openings and removable plinth. Keep the poster artwork separate until the window and folds are checked in the live scene. Both models fit the proposed −68 front plane at their existing pose. The blister shows more of the hands from the side. Review shell glints at cart height.

| Edition | Figure width × height × depth | Gap at datum | Gap at −68 |
| --- | --- | ---: | ---: |
| Neon round 3 | 416.27 × 510 × 153.87 | 118.23 | 50.23 |
| Original | 418.95 × 510 × 156.34 | 116.46 | 48.46 |

A single front depth would cut into Hushlurk and all three lower figures. At the same −68 plane the Neon Hushlurk overlaps by 21.52. At zero the lower Gorehusk still reaches 20.87 past the plane.

[Measure](../../astra-kit/measure.mjs) supplies the bounds and one-game-millimetre silhouette bands. [Cabinet 13](../../../floor/cabinet-wall.js) supplies the pose. Both preview packs propose a shorter tray within the current cap depth. These are nominal clearances to planes. The running floor, pickups and casts remain unchanged. The shoulder radii, pull tab, support points, hanger and metalwork still need a physical scene check before use. This is a virtual art study.
