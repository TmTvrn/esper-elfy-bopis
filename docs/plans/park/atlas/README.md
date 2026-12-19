# The sixth boat · Mountain Park blueprints

[Arrival](site.svg) · [Atrium section](section.svg) · [Station](station.svg) · [Pond](pond.svg) · [Checkout](post.svg) · [Loop](loop.svg) · [Attic](attic.svg)

![Open front concept model with a floating village above the blue Tidekeeper](cutaway.png)

Five skiffs circle the stream outside. The sixth has slipped into the building. Find its outline among the checkout stamps, follow it up the restroom wall, then watch it rise from the spring to a village in the rafters.

This is a proposal for the existing 60 × 46 m public hall, using the Explore launch and geometry at `96a740bc`. The new ChatGPT Images cutaway draws on [Tidekeeper](../tidekeeper.png), [the nursery](../sixth-boat.png), [Goo Falls](../goo-falls.png) and [High Orchard](../high-orchard.png). It exposes all three floors at once. **Follow the plans for placement.** The two registers sit west of the entrance. The horror stage hides behind a turn. The ramp has two successive legs. Keep the shell and roof clearance of the existing building.

## Read the drawings

| Drawing | Where to look | Evidence to compare |
| --- | --- | --- |
| [01 · Arrival](site.svg) | The brass dot on the airship walk gives a long view of the skiffs. A separate west approach carries freight. The garden deck above parking is an option to test. | [Site assumptions](site.md) · [Bridge view](../study/bend.jpg) |
| [02 · Section](section.svg) | A low entrance hides the face. The higher you climb, the smaller the story becomes. At the top a single lit house answers the boat. | [Section notes](section.md) · [Show timing](../show.md) |
| [03 · Station](station.svg) | The long walk visits the rock garage and water bank. The lilac well loop is optional. Cut straight to the registers or the lift from the door. | [The five shell detail](../well.svg) · [Turning tests](../review.md) |
| [04 · Pond](pond.svg) | Trace the pink boat from tap to ceiling without putting a single projecting light in the transfer space. | [Room dimensions and limitations](pond.md) · [All amenities](../amenities.md) |
| [05 · Star Post](post.svg) | Twenty positions hold fourteen current makers and six samples. The slots are numbered separately from the floor bays. The feeding lanes are schematic. | [Shelf model](../study/post/README.md) · [Exact paths and queue limits](../tills.md) |
| [06 · Loop](loop.svg) | Follow the music to the neutral arch. Take the pink spur for the optional theatre. Keep all vinyl sales behind the seven windows. | [Cast ledger](../cast.md) · [Theatre](../grin-theatre.png) |
| [07 · Attic](attic.svg) | The runway leads to a dollhouse. The lock table leads to a village. On the other side the village becomes a room you can sit inside. | [Quiet room approach](../amenities.tsv) · [Runway and orchard revisions](../review.md#second-pass) |

## From the Pond painting to the room

![Pink boat above the original porthole mirror, jade wainscot and glowing flowers](../pond.png)
![Pond plan with clear zones and a south elevation showing how the lighting fits the walls](pond.svg)

The south elevation reverses the painting so the west WC and east changing bed use the current room. Carry the oval light into the ceiling, recess the trail of bubbles and lower the mirror rim to 0.95 m. The 1.80 m circle has 103 mm to spare beside the changing bed in the static check. Verify the reach, transfer, door privacy and companion use in a playable mock-up.

## Three walks

![Station plan with the carousel of display canopies, a west till shortcut and east lift route](station.svg)
![Loop gallery showing the optional theatre, listening shells, food, vinyl, figures and clock garden](loop.svg)
![Attic plan showing the couture, puzzle locks, orchard and reading trail](attic.svg)

| Floor | Brass circuit | Other measured paths |
| --- | ---: | --- |
| Station, entrance to entrance | 151.76 m | 16.09 m to checkout, 10.83 m to the lift. The [short well promenade](../walk.mjs) remains 79.48 m. |
| Loop, lift to lift | 139.28 m | 11.81 m from the west turn to the brass palm, 4.40 m from the gallery to the overlook |
| Attic, lift to lift | 141.49 m | 5.24 m from the quiet door approach to Adventure Club, 19.93 m from the lift to P5 |

[The route script](routes.mjs) calls the game's pedestrian planner on [proposal obstacles](../sketch.mjs). Each stop has to be reached. Vertical travel is excluded. Distances describe one possible walk. Crossings, two-way crowds, filled carts, the last freight cart and the proposed moving pieces need separate playtests.

**Read layers independently.** The subdued rectangles are the retained collision study. The bright edge of a numbered bar faces the visitor. Coloured outlines are overhead scenic ideas whose supports, trim, motion and lighting still need fitting. Fifteen of the [47 families](../bays.tsv) move to a different pad. Keep the existing floor plates and rebuild fronts to suit the products. For each of the [19 destinations](../zones.tsv), the offline guide shows the source painting and the proposed physical change.

## Build the review set

Use a hydrated checkout with the game dependencies installed. Run from the repository root.

```sh
node docs/plans/park/verify.mjs
node docs/plans/park/walk.mjs
node docs/plans/park/sightlines.mjs
node docs/plans/park/check-tills.mjs
node docs/plans/park/atlas/floors.mjs
node docs/plans/park/atlas/atlas.mjs /tmp/Mountain-Park-Blueprints.html
```

Open the local HTML in a desktop browser. Select the floor and a numbered bay to see the old and new addresses. Choose **Pond** for the room study, **Enlarge** for details, or **Print set** for the complete album. All images are embedded. The [interactive 3D studies](../README.md#take-the-guide-offline) remain separate.

[Review index](../../phase2-redesign-index.md) · [Shared TODO](../../../../coordination/README.md#shared-team-todo)
