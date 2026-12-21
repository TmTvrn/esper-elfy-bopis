# Set 04

[Team handoff](../README.md) · [Prompts and reference list](prompts.txt)

| File | Scene | Camera |
|---|---|---|
| [01](01.png) | Arrival | Arrival |
| [02](02.png) | Freight Basin | bohTanglefinWater |
| [03](03.png) | VEYR Scouts | artVeyr |
| [04](04.png) | Orchard Station | TREE |
| [05](05.png) | Skiff Works | artVehGear |
| [06](06.png) | Underway | bohUnderwayJunction |
| [07](07.png) | Crew Lounge | bohCrewLounge |
| [08](08.png) | Receiving | roomCage |
| [09](09.png) | Crew Kitchen | roomKitchen |

## Astra pass 1

![WebGL views](built.jpg)

## Concept targets

![GPT Image studies](concepts.jpg)

## Starting views

![Source WebGL captures](screenshots.jpg)

## Review notes

Astra first pass on the entrance, vehicles and crew areas. The nine views were rendered at 896 × 504 from the standalone viewer on the 517aca8e sources, with the final tray placement recaptured from 13b873c0. All stock runs and 1,106 stock units remain. The original scouting shots use a shorter far plane. The first pass includes Neon’s updates to the preceding two sets.

- The express follows the actual falling rail alignment above the portal. It is a static display, as are the carrier and the hanging load. All six boarding bays at 03 TREE remain clear. The guest lot keeps the original VEYR lights and pad positions.
- Check the wave at the waterline and both boarding ramps. The plant at the landing is trimmed so the pilot and cargo have separate sightlines.
- The shelter, tray, loaded cart, dock doors and pantry should remain usable after each pass. All 32 chairs remain, four marked occupied.
- The arrival camera looks across the property. Its frame cost remains the highest. Profile occluded shelves and objects on other levels before adding whole new displays. Counts are submitted scene geometry, not a hardware frame rate.

| Camera | Triangles | Draw calls |
|---|---:|---:|
| roomKitchen | 795460 | 492 |
| bohTanglefinWater | 209450 | 78 |
| TREE | 1229357 | 709 |
| artVeyr | 57232 | 37 |
| roomCage | 812936 | 562 |
| bohUnderwayJunction | 768116 | 1941 |
| artVehGear | 285905 | 177 |
| bohCrewLounge | 631031 | 438 |
| Arrival | 5603873 | 4134 |
