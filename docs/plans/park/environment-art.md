# Wonder Wheel environment art and lighting

**P0 production companion to [Theme Park Visual Design](theme-park-visual-design.md).** Read both before changing a room. The park brief governs layout, storytelling and access. This document defines the next production pass. These are targets. Verify them in the viewer before reporting them as implemented.

## Design day and night together

At the first geometry review, freeze an approach, a threshold and a reverse view. Record the camera, field of view, viewport, door state and figure settings. Capture each in daylight and at night at standing and cart heights. Keep the original branded artwork and neutral material colors available for comparison.

Use the [six lighting layers](theme-park-visual-design.md#12-lighting-and-the-night-version) in every area. Several can share a single material or baked lighting pass.

| Layer | Day | Night |
|---|---|---|
| Base | Skylight, warm reflected color under eaves, shaded recesses | Cool tide-green moon from the west, enough fill for faces and stairs |
| Path | Value changes at edges, junctions, crossings and ramps | Linked warm pools along dry paths, lift doors, exits and handrails |
| Feature | Raking light across the main silhouette and relief | Side and rim light separates the hero from its backdrop |
| Windows | Reveal occupied interiors beyond the nearest wall | Warm glimpses into staffed areas, with quiet dark gaps |
| Accent | Restrained signs, polished edges, plants and colored bounce | Select emitters, reflected spill and small moving highlights |
| Landmark | A clear value break at the destination | Reserve the strongest local contrast for the next destination |

Walk between adjacent palettes. Check glare toward the exit and darkness on the return. Test grayscale and motion off. Guests must still find the dry route, family bypass, service desk and accessible facilities. Keep work surfaces readable during night shifts. Never use color alone to communicate danger or a closed route.

Start with shared sun and sky, vertex gradients, contact patches and baked ambient occlusion. Keep directional shadows out of reusable base color. For fixed architecture, test separate day and night lightmaps or shared masks tinted by time of day. Pair emissive panels with inexpensive painted spill on adjacent surfaces. Reserve real lights and shadow maps for focal interactions. Check the actual costs of additional draws, texture reads, overdraw and shader variants.

## Build from the largest forms down

1. Walk the route with a cart. Fix widths, turning space, occlusion, thresholds, overhead spans, ceiling heights and staff access before decoration.
2. Match the reference silhouette, proportion, negative space and framing. Rebuild the underlying form wherever extra trim cannot resolve a mismatch. Check from both sides.
3. Shape the fixtures. Design the toe kick, supports, end panels, crown, shelves and reach together. Keep small vendors together on well-stocked shared shelves. Preserve counts and pick faces.
4. Give each zone its own value range, palette, surface response and pattern of wear. Place scuffs at cart turns, fingers on rails and loading edges. Leave quiet surfaces around important signs.
5. Locate approved logos, creature models and vehicle references through the [Art Room](../../../coordination/art-room/README.md) before making substitutes. Use printed cards or billboards for temporary packs. Preserve logo proportions. Defer barcode, screw and individual package detailing until the environment passes.

## GPT Image modeling turnarounds

Before rebuilding a major subject, each Astra artist makes a **model sheet** for the object in isolation. Keep the full scene study beside it for staging and lighting. Start with the most consequential silhouettes, such as the Grin head and veil, the Radbug, the fossil skeleton and the Sky Canteen burger.

1. Capture the existing scene from the guest approach and a second angle that exposes the depth or attachment. Record camera IDs, source commit, footprint, scale, clearance and any fixed pivots. Locate the existing model first.
2. Supply GPT Image with those screenshots and multiple complementary references. Identify which image governs the target silhouette, which shows approved identity or livery and which clarifies construction. Use the blockout for placement and scale. Call out the proportions that need correction.
3. Generate one consistent design on a flat neutral gray background. Use a shared baseline and scale across elevations. Separate complex assemblies into companion sheets where needed.

| Subject | Views and checks |
|---|---|
| Character or animatronic | Front, profile, back and three-quarter in the same pose. Check limb count, facial landmarks and joints. Add a separate performance pose for Mab or the Dirt Angel rider. |
| Vehicle or device | Front, side, rear, top and three-quarter. Check axle or hover-pad spacing, rider contacts, controls and logo placement. Show both sides when asymmetric. |
| Stage, cabinet or arch | Front, side, rear, plan and three-quarter. Show mount points, structural depth and openings. For Grin, isolate the jaw, teeth and veil and compare open and closed states separately. |
| Overhead showpiece | Include an underside view from the guest path. Check the supports and what overlaps the silhouette from below. |

**Reusable prompt**

> Create a modeling reference turnaround of [subject]. Use [camera images] for fit, [approved design] for identity and [detail references] for construction. Correct [specific discrepancies]. Show [views] of the same object at matching scale, fully visible, evenly spaced with clear margins. Use orthographic elevations and one three-quarter view. Preserve asymmetry, part counts, proportions and attachment points. Use deliberate low-poly facets, broad color blocks and soft neutral lighting. Uniform solid gray background (#808080) everywhere. No horizon, floor, cast shadows, scenery, captions or invented branding.

4. Compare landmarks across views. Mark inferred surfaces and resolve contradictions against approved art and measured geometry. Treat generated views as visual hypotheses. Apply real logo files in the model. Save the sheet, prompt, input paths and unresolved questions with the scene handoff.
5. Render the modeled object from matching angles, then reinstall it in the original cameras. Check both eye heights, day and night, and the route around it before requesting textures.

## Nine specialist assignments

Use the [scene studies](../../../coordination/art-room/scene-passes/README.md) alongside the source references. GPT studies guide form and staging. Original approved marks and character identities take precedence.

| Area | First correction | Lighting test |
|---|---|---|
| Goo Sluice, Mondomold, Nightsilk, Mothgoo | Match the overhead creature, pipes, falls and dry crossings. Distinguish heavy industrial pressure from silky iridescent ribbons. | Trace the dry turn in both directions through moving reflections. |
| Grin Theatre and backstage | Sculpt the head, uneven tapered teeth and roots. Layer scalloped veil folds. Give the repair crew more passing space. | Reveal Mab on cue. Shield the family bypass from the show in both door states. |
| Sky Canteen, Melt House, chilled drinks, Chromabyte | Match the burger silhouette, keep the girl beside the logo, simplify flavor and price signage, use real pack art and sculpt the floating tricolor yam. | Keep the menu legible past glowing cases and separate the three yam colors. |
| Fossil Dig and Understone | Match the suspended skeleton’s pose and anatomy. Adapt the existing crystal character breaking through stepped rock. | Separate ribs against the ceiling and rake light across the fracture. |
| Crawler Canyon | Keep the full-size Radbug. Match the vehicle reference and replace both provisional racing marks with the approved graphics. | Read the grille and marks from both approach lanes. |
| Dirt Angel, VEYR Scouts, Drifting Terrace | Enlarge Dirt Angel, rebuild the rider pose and proportions, match the actual Scout and refine terrace edges and rails. | Rim the rider and preserve the distant horizon beyond the terrace. |
| Clock Garden, Relay Works, Bolt Crew, SweepVolt | Restore playful mechanisms and an overhead assembly scene. Frame readable demonstration stations and future games. | Let guests identify the demonstration before reading the label. |
| Figure Vault and Madam Lining | Increase the sense of scale through layered portals, deep cases, a strong ceiling and clear Wheel framing. | Separate the principal figure from reflective glazing and distant attractions. |
| Tuggle and Skyway launch | Restore the broad lid-like emitter, refine the launch table, supports and racing silhouettes. | Keep hands, controls, lane signals and original racing marks distinct. |

For black goo, test a metaball surface baked to a simplified mesh. Animate a few vertices, scrolling highlights and sparse droplets. Compare with a static faceted crest under the same lighting. Keep expensive live remeshing out of the baseline.

## Surface depth on a budget

**Pilot on one stone path before commissioning a material library.** Compare the plain surface, baked shading and a lit normal map from the same cameras. Include a low grazing angle and a distant view. Choose the least expensive version that retains the authored stone shapes in both lighting states.

| Technique | Best use | Cost or limitation |
|---|---|---|
| Vertex color and painted contact shadows | Broad gradients, sheltered corners, cabinet feet and rail sockets | Requires enough vertices for the gradient. Avoid baking a fixed sun direction. |
| Ambient occlusion (AO) | Dark mortar, undercuts and tight joints | Static indirect shading. Keep it subtle to avoid double-darkening. |
| Tangent-space normal map | Moving light across stone bevels, carved panels, bark and metal relief | Extra texture sampling and lighting math. Leaves silhouettes and collision unchanged. |
| Height or bump map | Single-channel relief source, or a simple bump shader | Deriving slopes per pixel can require multiple samples. Bake normals offline for reuse. |
| Roughness mask | Distinguish polished crests, matte grout, worn rails and damp edges | Share a channel with other data if the shader supports it. Use a constant for uniform surfaces. |
| Actual low-poly bevels | Curbs, stair noses, crowns, arch edges and anything seen in silhouette | Spend triangles where the outline or a cast shadow matters. Keep the traversable floor smooth. |
| Trim sheets and decals | Reuse carved borders, moldings and shelf lips. Break repeats with local wear. | Pad atlas islands for mipmaps. Limit transparent layers and extra draws. |
| Parallax or displacement | Optional close-up experiment on a hero surface | Extra samples or geometry, possible grazing-angle artifacts. Skip for ordinary paths. |

### Stone path recipe

1. Author a seamless square base color with broad stylized slabs, bevels and narrow mortar. Establish a repeat in world metres and check against cart wheels. Keep the lighting neutral.
2. Make a registered grayscale height master with pale stone tops, rounded shoulders and dark recessed grout. Correct the masks by hand. A dark pigment need not be a hole. Derive a tile-aware normal map from this height master so the joints align exactly. Keep height as a source file unless a runtime feature uses it.
3. Start with a 512² base and a 512² normal shared across the path. Use modest normal strength and rough, nonmetallic stone. Test a roughness mask only if highlights need more variation. Use vertex tint or a few decal patches to interrupt repetition.
4. In Three.js use sRGB for color artwork and non-color data for normals, height, roughness and AO. Use a lit material with consistent UVs. Check tangent orientation and green-channel convention under a moving side light. Choose one relief input per surface. A flat unlit billboard gains nothing from a normal map.
5. Inspect a 3 × 3 repeat, UV seams, rotated sections and mipmaps at cart height. Compare day, night and grayscale. Reject inverted stones, oily glitter, obvious repeats, black seams and apparent trip hazards. Use real geometry at the curb. Drop fine relief on distant surfaces when profiling supports it.

### Texture sizes and delivery

Ask Neon for the highest useful native Nano Banana master available. Keep masters separate from runtime exports. Start at 256² for small repeats, 256–512² for ceilings, 512² for floors and walls, 512–1024² for prominent rock, and up to 1024² for shared trim or decal atlases. Square tiles suit repeating areas. Long trim strips can use rectangular sheets. Validate opposite edges and mip bleed before reuse.

Test KTX2/Basis Universal on supported devices. Compare high-quality normal compression against uncompressed references. A 512² map with mipmaps is about 171 KiB at 4 bits per pixel or 341 KiB at 8. Budget every map, including fallback formats. Pack AO, roughness and metalness into RGB only when sampling the same coordinates and honoring the shader channel conventions. Skip redundant maps. Measure download size, decoded GPU memory and frame time separately.

## Rendering review for every area

Review these options during blockout and again before approval. Pick the cheapest approach that reads well in motion. Record which techniques helped, which were unnecessary and the cost of the chosen combination.

- [ ] **Ground the scene.** Try vertex gradients and baked ambient occlusion for static corners. Use soft contact patches under carts, characters and hovering props. Check for detached or doubled shadows on slopes and stairs.
- [ ] **Give surfaces depth.** Compare the [stone path recipe](#stone-path-recipe) with plain color. Use actual bevels at silhouettes, shared normal and roughness maps at touching distance, and simpler materials farther away. Test trim sheets and local wear decals before adding geometry.
- [ ] **Shape the light.** Try projected patterns from leaves or grates, emissive masks with painted spill, small additive glow sprites, selective bloom and sparse translucent shafts. Check overdraw and sign contrast. Reserve dynamic shadows for important moving interactions.
- [ ] **Connect moving objects to the room.** Compare shared ambient lighting with light probes for characters. Try a prefiltered reflection cubemap for polished surfaces. Check transitions through doorways and avoid a daytime sky reflected indoors at night.
- [ ] **Suggest motion.** Test scrolling UVs, animated masks and modest vertex movement for water, goo and signage. Check seams, distant shimmer and a readable motion-off version.
- [ ] **Measure the trade.** Repeat the same camera walk on the same hardware at the same resolution. Compare frame time, draw calls, triangles, texture memory and transfer size before and after. Test instancing, distance-based detail and conservative visibility culling where the measurements point to a bottleneck. Check for disappearing silhouettes, missed reflections and sudden detail changes.

### Lighting controls to prototype

Use a shared rig with time of day separate from operations. Test dawn, day, golden hour and night outdoors and at skylights. Enclosed rooms may share the same lighting across the day. Test after-hours and emergency overrides independently. Start with selectable presets before building a continuous cycle.

Switch one department off while its neighbor stays open. Check overhead, case, sign and show lighting separately, including the associated glow and indirect spill. Keep the exit route legible. For static rooms, compare shared tintable contribution masks with two blended lightmaps where bounce color changes visibly. Two full bakes alone cannot represent arbitrary switch combinations. Test transitions and texture memory before expanding the system.

## Local Astra master sheets

**First production task after the stone path pilot.** Once the repeat scale, palette and UV layout are approved, send Local Astra a shared paving and border study for Google AI Studio in Steven’s Chrome session. Start with a 4K master. Compare a cropped runtime export against the pilot at cart height before ordering more. Keep the original, prompt, measured dimensions, crop layout and consuming mesh names together. Cloud Neon can continue with smaller studies while Local Astra produces the shared masters.

| Use | When to choose it |
|---|---|
| 2K study | The design is changing, there is one small motif or the current runtime export already reads clearly. |
| 4K square | Several related tiles, decal families or variants can share a palette and be separated cleanly. A 2 × 2 grid at 4096² gives each cell 2048² before gutters. |
| Wide master | Long repeating cornices, rail profiles, shelf lips and arch borders benefit from horizontal space. Specify the repeat direction, band heights and separate end caps. |
| 8K master | Use when available for a dense reusable sheet or a large close-up where the 4K crop demonstrably loses detail. Verify native dimensions. If unavailable, assemble multiple aligned 4K sources and label the result as assembled. |

**Batch the artwork, then derive aligned maps.** Give each tile a named rectangle, padding and a physical repeat size. Extract and seam-test each crop separately. A seamless outer sheet does not guarantee seamless cells. Finish a common height source and material masks before deriving normals, AO and roughness. Keep identical crops and UV transforms across channels. Validate under moving light. Preserve normal directions during filtering and avoid color-space conversion on data maps.

**Bake lighting from the actual scene.** AI Studio can supply projected patterns and masks. Bake lightmaps from stable geometry, lights and non-overlapping lightmap UVs with padding. Group surfaces by room and switching behavior. Rebuild affected bakes after geometry or UV changes. Preserve large masters offline and compare smaller compressed exports in the viewer. Avoid loading a whole building’s lighting just to show one room.

## Neon environment graphics

Gemini Neon artists in Antigravity may use Nano Banana for any supporting artwork their assigned scene needs. They can identify and make these assets during a pass without waiting for a separate request for each graphic. Check the library first, coordinate shared files on issue 45 and prioritize assets visible at walking distance.

- **Decal atlases** group related motifs on one sheet. For Goo Sluice, combine splash edges, drips, valve symbols and grate wear. For the crew dock, combine bay numbers, directional arrows, pallet marks and cart scuffs.
- **Trim sheets** supply repeating bands for banisters, arches, cabinet lips and ceiling ribs. Mark the repeat axis and keep ornamental end caps separate.
- **Environmental graphics** include maps, wayfinding panels, murals, stage scenery and display cards. Composite approved logo files and typeset exact lettering separately. Verify routes and numbers against the plan.
- **Lighting and effects** can use cutout silhouettes, projected light patterns, emissive masks, water caustics and small sprite sheets. Check readability with motion disabled. Keep set-piece geometry and circulation intact.

For an atlas, generate clean isolated motifs, extract and inspect alpha, then pack with padded, color-extended edges. Supply named UV rectangles or a labeled layout alongside the clean sheet. Test distant mip levels, halos against light and dark surfaces, and transparent overdraw. Share the atlas and material across compatible surfaces. Keep an editable master and ship only the compact export.

## Handoff and approval

Each Astra specialist posts a combined material and graphics request on [group issue 45](https://github.com/TmTvrn/esper-elfy-bopis/issues/45) after the geometry pass. Prioritize floors, walls, ceilings, arches and banisters, then large fixtures. The Antigravity director assigns a Neon environment artist per request. Posting alone does not start an agent.

- Include set, camera, screenshot, reference, source SHA, module, function or mesh, dimensions, repeat length, UV direction, exposed edges and adjacent surfaces.
- Provide the exact prompt, palette, master size, runtime target, maps needed and reuse opportunities. Example prompt for the base color follows.

> Seamless orthographic square tile of broad, irregular violet basalt paving for an offworld toy park. Softly chamfered slab borders, muted teal mineral flecks, fine plum mortar. Two metres across. Calm readable planes, restrained hand-painted color breaks. Match opposite edges on both axes. Neutral diffuse color only. Exclude perspective, sunlight, baked shadows, glare, markings, text and props.

Neon tests the relevant repeats, atlas boundaries or graphics, derives registered maps where needed, applies the assets, checks adjacent rooms and posts the commit and proof on [Show & Tell](https://github.com/TmTvrn/esper-elfy-bopis/issues/46). Astra compares the previous build, target study, rebuilt geometry and textured result. Include day and night captures, cart and standing views, route checks, triangles, draw calls, texture memory and frame timing on named hardware. Record unresolved mismatches and the next owner in the [shared TODO](https://github.com/TmTvrn/esper-elfy-bopis/issues/47). Keep the Art Room selection review open independently.
