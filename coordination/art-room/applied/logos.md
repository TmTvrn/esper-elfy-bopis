# Art Room seat "logos": approved logo artwork on the placeholder plates

Module: `docs/plans/park/spring-arcade/art-logos.mjs`. Images: `docs/plans/park/spring-arcade/logos/` (alpha-cropped cut-outs, 256 px long side, PNG, 429 KB on disk, about 573 KB once inlined as base64 data URIs in `Sixth-Berth.html`). Originals in `art-source/` are untouched.

Method: each logo is a thin textured plane (`MeshBasicMaterial`, sRGB, transparent) 1.2 cm in front of the old plate, facing the same way, with a flat dark backing plane at 0.6 cm to hide the old lettering. Nothing else was edited; the old plates stay behind. The images are imported with Vite `?inline`, so the single-file build stays self-contained. Basic material is unlit, so the logos read at night (see `night-sipzipA-melt-dirt.jpg`).

## Placed

| Image | Verdict (Steven) | Where (x, height, north) | Facing | Shot |
|---|---|---|---|---|
| Products #23 Melt House Logo | "Approved as is." | Sky Canteen menu board above the Melt House counter, (-20.04, 9.72, 4.05), 0.95 x 0.78 m, over the cream badge, name sign and ICE CREAM strip | east | applied/logos/melt-before-after.jpg |
| Products #71 Sunpogo Logo | "Use the actual #71 logo." | Sunpogo gondola header, (-20.70, 8.08, 16.145), 0.91 x 0.34 m | north | sunpogo-before-after.jpg |
| Products #62 SipZip Logo | "Retain the #62 logo." | Header A (-17.05, 8.50, 15.015 south face, 15.06 north face), 0.71 x 0.34 m | south and north | sipzipA-before-after.jpg |
| | | Header B (34.563, 14.50, 36.087), 0.71 x 0.34 m | north-west | sipzipB-before-after.jpg |
| Products #83 Void Snacks Logo | "Keep #83's logo." | Void Snacks gondola header, (-22.40, 8.28, 18.868), 0.55 x 0.36 m | south | void-before-after.jpg |
| Products #156 Asphalt Jelly Logo | "Keep the logo" (#155-157) | Goo sluice east-wall header, (-28.17, 2.70, 30.00), 1.5 x 0.76 m | west | asphalt-before-after.jpg |
| Vehicles #15 Dirt Angel Logo | "Integrate the original #15 logo" | R1 Cycles backdrop panel, (15.65, 2.20, 74.00), 3.06 x 1.7 m | east | dirt-before-after.jpg |

## Skipped

- Vehicles #45 Mobile Mechanic Logo: the art shows a real vehicle maker's badge (a gold bowtie on the grille and wheel centres), and Steven only called it "the starting point for a more alien design". Left as the existing sign.
- Products #158 / #159 Black Lagoon: the name needs an original alternative.
- Products #155 is the peel-up course product image, not a logo. The Asphalt Jelly logo is #156, which is the one placed.
- Void Snacks pouch faces (0.2 to 0.3 m, about ten of them): these are pack art. Steven asked for the packs to be cropped and refined from #84 and Studio #30, so they are left for that work.

## Flags for Steven and the director

1. SipZip header A faces south straight into the Spindle Court core wall, so its old plate was never visible (the bottles and colour dots are on the north side). I put the same logo on the 4 cm deep header box's north face, where it can be seen, and on the south face as well in case the fixture is turned later. This is a fixture rotation issue in `art-products.mjs`.
2. 256 px is soft at close range on the 3 m Dirt Angel backdrop. A larger source crop would help if you want it crisper.
3. The Melt House logo is larger than the old name sign and sits in front of the oval badge, which still shows around it.
