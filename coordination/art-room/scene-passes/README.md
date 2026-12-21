# Three passes on each set of nine

[Check in on 45](https://github.com/TmTvrn/esper-elfy-bopis/issues/45) · [Show work on 46](https://github.com/TmTvrn/esper-elfy-bopis/issues/46) · [Queue on 47](https://github.com/TmTvrn/esper-elfy-bopis/issues/47)

For every numbered folder, open the PNG whose two-digit number matches the row. Use Git LFS. The images guide geometry, lighting and merchandising. Keep authored logos, model identities, counts, circulation, accessibility and clearances. Correct invented type, malformed anatomy and floating structures. Food sourcing stays implicit.

1. Cloud Astra makes nine GPT Image studies from the actual rendered scenes and references. Nine builders implement pass 1. Astra posts the SHA on 45.
2. Neon takes the same set in order on neon/scenes-NN from that SHA. Refine the silhouettes, material and depth. Validate geometry and cost. Share the SHA when ready.
3. Claude branches claude/scenes-NN from the Neon tip. Implement the remaining visual, construction, sight line and performance fixes. Verify both eye heights and check adjacent scenes. Post the SHA.
4. Cloud Astra merges to main, rebuilds the offline viewer and publishes comparisons. Other teams only commit source and their own evidence. Do not replace the generated viewer from a stale checkout.

Use the files under docs/plans/park/spring-arcade. Measure triangle and call changes using matching camera, lighting, visibility and viewport. Prefer shared low-poly shapes, vertex colors, folded panels, painted contact shadows and instancing. Do not use the concept as a background impostor. Keep useful detail and simplify repeated geometry first.

## First two sets

[Original view comparison and camera keys](../applied/nine-scenes/README.md)

| File | 01 | 02 |
|---|---|---|
| 01 | Spring | roomFossil |
| 02 | Sluice | artSoundRoom |
| 03 | Devoura | artVehCanyon |
| 04 | artLagoon | artAtelierPins |
| 05 | artChoirCrown | artCloudDen |
| 06 | artOrchardAtrium | artPantrySip |
| 07 | artPondBoat | roomMarket |
| 08 | artCanteenMenu | bohTanglefinHover |
| 09 | artSkywayLaunch | artEmberPeak |

The low basin stays. Keep the Dripburger girl beside the name. Preserve the existing Radbug mark and the true SipZip character. Frame Mab with the mask and velvet. Gloxnor’s hands and teeth should read independently.

[Set 02 · WebGL grid, GPT Image studies and source shots](02/README.md)

[Set 03 · WebGL grid, GPT Image studies and camera positions](03/README.md)

[Set 04 · arrival, rail, freight and staff areas](04/README.md)

[Set 05 · nine close encounters with the merchandise](05/README.md)

[Set 06 · crew life, arrival service, dining and the family bypass](06/README.md)

[Set 07 · six grins, a portal, alien provisions and the race table](07/README.md)

[Set 08 · backstage, night slime, sound, gifts and the crew gate](08/README.md)

[Pending studies and handoff for Sets 09–11](queue/README.md)

## One offline comparison

Run the following from the repository root after downloading the contact sheets via Git LFS.

```sh
node coordination/art-room/scene-passes/compare.mjs > /tmp/wonder-wheel-review.html
```

With no arguments the file includes all numbered sets. Add one or more set numbers after the script name to keep downloads small. Select a camera to compare the original, GPT Image study and any rendered passes available for it. Use the left and right selectors to compare two passes. An absent tab means the matching contact sheet has not been supplied yet.

The full studies are the numbered PNGs. The offline comparison embeds only the JPEG grids and works without a server. Add a Claude grid to the matching set as `claude.jpg` when it uses the same 3 × 3 camera order.
