# Wonder Wheel · environment pass 02

[Before](before.jpg) · [Day](day.jpg) · [Night](night.jpg) · [Cart eye](cart.jpg) · [Offline viewer](../../../docs/plans/park/spring-arcade/Sixth-Berth.html) · [Material claims](https://github.com/TmTvrn/esper-elfy-bopis/issues/48)

![Nine scenes in daylight](day.jpg)

Select a frame below to see the 800 × 450 render. The viewer’s destination menu uses the same cameras. Day and night are WebGL captures. The grey sheets below are modeling references.

| Destination | Change to look for | Frames | Design target |
|---|---|---|---|
| Listening Room · `artSoundRoom` | The bead fountain grows from a fluted root with curved enamel reeds. | [Before](before/01.jpg) · [Day](day/01.jpg) · [Night](night/01.jpg) · [Cart](cart/01.jpg) | [02/02](../scene-passes/02/02.png) |
| Opal Atelier · `artAtelierPins` | Garnet arches, gold scrolls and a fan of opal petals frame the existing brooch. | [Before](before/02.jpg) · [Day](day/02.jpg) · [Night](night/02.jpg) · [Cart](cart/02.jpg) | [02/04](../scene-passes/02/04.png) |
| Cloud Room · `artCloudDen` | Two sleepy star mobiles with crescents hang either side of Pellune. | [Before](before/03.jpg) · [Day](day/03.jpg) · [Night](night/03.jpg) · [Cart](cart/03.jpg) | [02/05](../scene-passes/02/05.png) |
| The Midway · `artMidwayFront` | Pleated curtains turn the corner above the stage. The colored beams have a softer core and fringe. | [Before](before/04.jpg) · [Day](day/04.jpg) · [Night](night/04.jpg) · [Cart](cart/04.jpg) | [03/01](../scene-passes/03/01.png) |
| Print Shop · `artPrint` | Three raised ink samples sit on a brass rest at the west end of the roller press. | [Before](before/05.jpg) · [Day](day/05.jpg) · [Night](night/05.jpg) · [Cart](cart/05.jpg) | [03/04](../scene-passes/03/04.png) |
| Orchard Station · `TREE` | Paired leaf brackets, fruit pendants and folded fronds grow out over the platform. | [Before](before/06.jpg) · [Day](day/06.jpg) · [Night](night/06.jpg) · [Cart](cart/06.jpg) | [04/04](../scene-passes/04/04.png) |
| Tanglefin · `bohTanglefinHover` | Brass ribs, rose undersides and lifted wingtips change the outline in flight. The water pose keeps its lower profile. | [Before](before/07.jpg) · [Day](day/07.jpg) · [Night](night/07.jpg) | [02/08](../scene-passes/02/08.png) |
| Agate Lagoon · `artLagoon` | A deeper banded stone lip with a dark underside, amethyst clusters and hanging stars surrounds the play table. | [Before](before/08.jpg) · [Day](day/08.jpg) · [Night](night/08.jpg) · [Cart](cart/08.jpg) | [01/04](../scene-passes/01/04.png) |
| Pond · `artPondBoat` | Lotus crowns and shell sconces rise above the mirrors. The low basin and knee recess stay in place. | [Before](before/09.jpg) · [Day](day/09.jpg) · [Night](night/09.jpg) · [Cart](cart/09.jpg) | [01/07](../scene-passes/01/07.png) |

## From images to geometry

Each input combines the previous viewer captures on top with earlier concepts underneath. The numbered rows above follow the three sheets in reading order. The concept sheets stay outside the viewer.

| Parts | Process |
|---|---|
| Fountain, tiara, mobiles | [Input](panel0.jpg) · [Prompt](prompt0.txt) · [GPT Image sheet](sheet0.png) |
| Stage, ink samples, platform | [Input](panel1.jpg) · [Prompt](prompt1.txt) · [GPT Image sheet](sheet1.png) |
| Wings, arch, vanity | [Input](panel2.jpg) · [Prompt](prompt2.txt) · [GPT Image sheet](sheet2.png) |

[Scenic trim](../../../docs/plans/park/spring-arcade/scenic-trim.mjs) adds 16,504 triangles in eight separately culled meshes sharing one opaque vertex-color material. The tint changes at night. [Tanglefin](../../../docs/plans/park/spring-arcade/tanglefin.mjs) reuses each pose’s existing mesh builder. The [Midway](../../../docs/plans/park/spring-arcade/art-midway.mjs) keeps the two-layer light cones.

## Material handoff

The viewer includes Neon’s [M01–M09 applications](../../../art-source/materials/neon/scene-proofs/) from `6f8e142c`. The L00 paving comparison is separate. Local Astra’s [12 decorative studies](../../../art-source/environment/nb3/review.webp) at `f1e11ec4` remain source art. Start with these existing masters before requesting new generations.

- **02-02** · Flatten the shaded bands before testing one repeat along the Listening Room acoustic fascia.
- **02-04** · Use one fan per Opal ceiling bay. Keep the pin cards, tiara and existing branding clear.
- **03-04** · Test the paper wrap on the blank return of the Print Shop counter. Preserve the ink sampler and roller graphics.
- **04-04** · Fit the orchard pattern between platform ribs. Check for competition with the new suspended fruit at cart height.

Check the [material queue](../local-materials.md) and claim on #48 first. Verify scale, repeat seams, grazing angles, lower mips and night values before shipping any of these four. Keep 4K sources out of the runtime.

## Reading the evidence

The [camera and draw counts](draws.tsv) come from Chromium with SwiftShader. Both bundles use the same camera positions, lens and output dimensions for the comparison. The before column uses `9f36580a` with the revised views injected for Opal, Print Shop, Orchard, Tanglefin and Lagoon. The input panels preserve the earlier framing.

The capture harness limits distance to 19 m indoors and 145 m for the freight overview. Distant scenery may disappear into blue. The shipped viewer keeps its 750 m range. The cart grid uses a 1.03 m eye in eight walkable scenes and repeats the elevated Tanglefin overview in slot 7. Draw counts cover the entire camera frame, including Neon’s material changes. These checks do not measure target-device frame rate.

The integrated scene has 123 cameras, 75 stock runs and 1,106 items. The two bundles report 6,804,788 and 6,821,258 triangles before culling, including the Neon material edits. The centerline Tidekeeper reveal passed at both heights and all 1,360 Grin side and bypass rays remained screened with doors open and shut. The room check covers layout bounds. It does not certify the clearance of each decorative mesh.

[Claude’s polish pass · #143](https://github.com/TmTvrn/esper-elfy-bopis/issues/143) covers both sets. Recheck Midway glare, the Opal sign behind the display and the side openings at full draw distance.
