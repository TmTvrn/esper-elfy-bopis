### M06 · Dirt Angel pit floor
Baseline `1227babd`, camera `artVehDirt` on Station level 0, eye (20.5,1.7,76.5), aim (17.3,1.0,74), 70° FOV. [Approved pit and floor look](https://github.com/TmTvrn/esper-elfy-bopis/blob/1227babd/coordination/art-room/scene-passes/03/08.png).

Target the blue satin pit paving in `docs/plans/park/spring-arcade/art-vehicles.mjs`, function `angelPit(g)`, two-tone satin tile quads. The 7.6 × 11.6 m floor starts at plan (15.2,70.2), y=0.085 m, 10 × 14 tiles. Each exposed face measures 0.752 × 0.82057 m inside 8 mm joints. Map U along +X, V along plan north (Three −Z), one repeat per face. Current mesh is vertex-colored, so plan a dedicated UV batch and keep contact shadow, checker decals and pink lighting separate.

Nano Banana prompt — “Paint one full bleed seamless slab of satin blue-grey ceramic pit-lane flooring for a futuristic hover-bike boutique. Exact top-down orthographic flat albedo. Muted pale desaturated blue, extremely subtle cloudy mineral mottling, scattered pinprick pale aggregate, faint fine cart scuffs. Restrained smooth porcelain finish. Even diffuse color throughout with no gradients, lighting, reflection, shadow, borders, grout lines, text, symbols, vehicles or props. Tile seamlessly in both axes.” Optional separate hairline scuff decal. Runtime 512 × 512 sRGB base color and 256 × 256 linear roughness, optional 256 × 256 tangent normal (+Y). Modulate with the existing vertex tints, keeping the warm pink hover glow out of the source maps.

Please wait for the integration SHA before any direct code patches.
