# Tanglefin freight carrier (seat: tanglefin)

Source: `docs/plans/park/spring-arcade/tanglefin.mjs`. Reference: Critter ref 178.

**What it is.** The store's aerial freight carrier from "Follow a carton". It is a roughly 27 m blockout built from instanced primitives, with each pose's tentacles and eye stalks merged into one vertex-coloured mesh.
- Hull: two overlapping green bulbs with a darker belly and keel. Brass panel bands carry riveted rows, and a flared bow collar is lipped in pink.
- Light: lit amber round windows and portholes, plus orange bulb pods.
- Top: a spired three-drum cabin with pinnacles, three chimneys with steam, a paddle wheel on a trestle, orange eye stalks and aft eye booms.
- Float: strapped gas bladders on the flanks, swept lift fins and a tail fin. The fins fold up in the water pose.
- Lookout: an original alien "peeper" on the foredeck. It has a tripod, a stacked spring neck, three eye stalks, a fin crest, an antenna lamp and a plain pennant. No text, no Earth animals, no real marks.

**Poses.**
1. **Hover-unload** (`tanglefinHover`) over the apron at (-91, 23, 70), bow toward the west-south-west. Three pallets are held in the air by wrapping tentacles, and a fourth is being set down. Earlier pallets sit stacked on the apron. A soft shadow disc sits under the hull and under each pallet. Tentacles are about 22 m long and come down on the open side of the viaduct. At night there are a belly work-light cone, window halos, glow-tipped tentacles and one warm point light.
2. **Water-landed** (`tanglefinWater`) at ANCHOR.water, bow toward the south quay. The hull sits about 2.6 m deep at the waterline, with a foam rim, a dark skirt and concentric ripple rings. About 24 front tentacles lie curled on the water and spill over the quay edge. Two flattened gangway tentacles with brass rails run from port hatches to the east quay (x -116 to -114). Three pallets wait on the quay.
3. **In flight** (`tanglefinFlight`), distant, over the western ridge at about (-166, 47, 63). The front tentacles stream back and curl. It is far from the track.

**Guide sections.** §9 shape language and props that tell stories (pallets, straps, hatches). §7 60/30/10 palette (green hull, pink tentacles, amber and orange accents) with grayscale value separation (dark hull, bright windows, light tentacles). §12 night, with warm windows, a work-light cone and halos. §14 movement, shown as a held and swaying cargo and a streaming approach. §6 water, with rim foam and ripples.

**Integrator notes.**
- The hover uses a local constant HOVER=(-91, 23, 70), per the plan seat, instead of ANCHOR.hover's y of 18. The hull bottom sits at about 17.5, above the train envelope (y 15.5). Every instance and tentacle vertex was checked against the track: all stay at least 4.5 m outside the 2.75 m envelope plus bounding radius wherever they are within the envelope's height band.
- The water pose assumes the south edge of the basin at z 80 (tentacles drape up 0.65 m from water to the quay) and the east quay. The water must sit at -0.6, and the ground must be cut over the basin, otherwise the foam and ripples are hidden.
- The water pose's ripple rings overlap the basin seat's rings centred on ANCHOR.water. Drop mine if they clash.
- Group names are `tanglefinHover`, `tanglefinWater`, `tanglefinFlight` and `nightTanglefin`. They hide in the floor cutaway views.

**Open ideas.** Animated paddle-wheel spin and fin flap. Pallet sway driven by the viewer. A dock-side tether and mooring bollard from the dock seat. A camera view entry for the three poses (look seat).
