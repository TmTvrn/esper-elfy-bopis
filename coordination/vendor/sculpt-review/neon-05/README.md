# Contessa Ballast through Clasp Umber

Nine Save Sparky portraits now have finished figures on the [private floor](../../../../art-source/shelf-atlas/display-lab/README.md). Each sheet compares the square Gallery JPEG, the packed figure, the original Neon GLB and the installed figure with the [Lab finish](../../../../art-source/shelf-atlas/display-lab/floor/vendor-sculpt-5-finish.js). The figure columns come from the in-hand renderer.

## Tallowgob waves back

![Tallowgob in his Split Grins box, first packed, then as delivered by Neon and finally in the restored pose](package.webp)

The raised glove belongs on the viewer’s left. The Lab reflects the figure, reverses the triangle winding, turns out the planted foot and bends the trailing leg at the hip, knee and ankle. The package camera shows his five fingers and the pointed teeth inside his mouth. His portrait stays square in its original slot.

Both the 475 mm boxed figure and the 807 mm stage model use the new pose. The package proof above uses the actual [carton](../../../../art-source/shelf-atlas/display-lab/floor/grins-carton.js), lettering, portrait and price rail. Its camera is close to the window to make the three versions easy to compare. The fitted model clears the opening by 31.5 mm on the side, 12 mm above and 35 mm below. Its nearest point sits 29.1 mm behind the front plane. The raw model has 14.4 mm to spare there.

![Palmscope, Tallowgob and Clasp Umber alongside their portraits](wave.webp)

**Palmscope** now presents the big amber lens on the same side as the portrait. Light on the green edges separates the fingers from the bronze cuff. **Clasp Umber** keeps the padlock under his folded gold hands and six violet-edged arms behind the cloak.

## Gold rings and red wires

![Contessa Ballast, Redline Lurker and Miss Venin compared with their source portraits](runway.webp)

* **Contessa Ballast** wears gold wedges, a quilted bodice and plum trousers. Both wedges had inward caps, like Buzzglow’s boots. The shared [cap repair](../../../../art-source/shelf-atlas/display-lab/floor/cast-boot-caps.js) reverses the 32 triangles and their dedicated normals. The soles stay at the original height.
* **Redline Lurker** keeps the dark wireframe body and red eyes. The low average brightness is deliberate. The red outlines of the claws and the two tooth rows carry the shape.
* **Miss Venin** has gold rings around both wrists and a lit scale pattern on the chest above the raspberry fabric.

## The five bubbles

![Quiver Glop, Wickerwight and Madame Aspic with their Gallery images](jelly.webp)

**Quiver Glop** lifts a forked twig above the curving jelly while the green glove holds the wooden bucket. **Wickerwight** has lighter straw around the eyes and wrists. **Madame Aspic** turns the bell on her sleeve toward the shopper. All five attached bubbles move with it, so the smallest two are now visible from the front. Both jelly figures replace the opaque and transparent packed meshes together.

## Measurements

Luma is the mean over pixels with alpha of at least 230 in each 640 px front pickup. Values run from 0 to 255. The triangle counts compare each packed figure to the installed mesh. The new GLBs keep their four original texture maps, UVs and triangle counts.

| Figure | Packed triangles | Installed triangles | Packed luma | Neon luma | Lab luma | Copies |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Contessa Ballast | 11,834 | 3,386 | 92.9 | 51.3 | 76.2 | 2 |
| Redline Lurker | 8,711 | 2,752 | 45.9 | 26.7 | 31.9 | 2 |
| Miss Venin | 9,126 | 3,424 | 68.4 | 47.5 | 68.7 | 2 |
| Quiver Glop | 6,657 | 3,414 | 108.3 | 53.3 | 79.1 | 1 |
| Wickerwight | 4,389 | 3,152 | 161.2 | 97.1 | 121.2 | 1 |
| Madame Aspic | 6,807 | 3,406 | 67.4 | 57.2 | 71.4 | 2 |
| Palmscope | 2,628 | 2,212 | 111.3 | 67.8 | 93.4 | 2 |
| Tallowgob | 5,816 | 2,854 | 104.8 | 78.7 | 84.0 | 2 |
| Clasp Umber | 10,707 | 3,630 | 76.2 | 57.9 | 67.4 | 1 |

Across nine distinct figures the count falls from 66,675 to 28,230. Across all 15 placements before culling it falls from 111,597 to 46,264.

## Verification

Run `node --test tools/{vendor-sculpt-5-finish,batch-casts,grins-display}.test.mjs` in Bash from `art-source/shelf-atlas/display-lab`. The tests check source fingerprints, inward footwear caps, rigid pose changes, placements, carton fit, and pickup rays at walking and cart height. Each finished figure remains a single connected assembly with no strict self-crossings.

On the 59-figure installation, the browser tested 149 copies. The default and `&cast=vendor5` each requested 59 sculpts once. Partial metadata with Tallowgob, Madame Aspic and half the Cabinet pair requested four files including the previous matched pair. Empty metadata and `&cast=original` requested zero. All five passes completed without failed requests.
