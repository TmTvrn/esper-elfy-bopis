# Agent 2 · Hosts

Read the [shared brief](README.md) first. Branch: `neon/final-02-hosts`.

![Hosts before](before/02-hosts.jpg)

Eight hosts each do one land's job and wave when you greet them. All eight share one egg-shaped body, one ball head and one pair of antennae. Only color, hat and tool tell them apart.

**Yours:** `park/src/people/hosts.mjs`. New body files go beside it, for example `park/src/people/host-bodies.mjs`.

## Eight characters

Keep each host's skin color in `SKIN`, land colors, name, line and tool. Change the body.

| Kind | Where | Final design |
| --- | --- | --- |
| `fitter` | Pipe Row | Short and wide, with four stubby legs and a pipe-collar neck. One big eye behind a brass porthole, one small eye beside it. Huge wrench hand. |
| `keeper` | Agate Lagoon | Tall and thin like a reed. Broad hat like a lily pad, long arms, webbed feet, drops of water hanging from the brim. |
| `steward` | Tumble Yard | A soft beanbag body with stitched panels, springy legs and round padded hands. Holds the hoop. |
| `usher` | Fossil Dig, by the Grin | Narrow, bowed forward, with a tail coat in two points. Lantern held low, lit chin, long sly smile, pillbox hat. |
| `appraiser` | Collectors' Quarter | Pear-shaped with a waistcoat over a proud belly. The eye behind the lens is twice the size of the other. Small precise fingers. |
| `folder` | Paper Lane | Made of folds: flat planes, sharp creases, a paper crane-like crest of no Earth bird, sleeves like fans. |
| `gardener` | Attic orchard | Seed-pod body with a leaf cape, root-like toes and a hat with something growing from it. Watering can. |
| `porter` | Rail station | Broad-chested in a double row of buttons, tall cap, whistle, signal disc. Stands very straight. |

Antennae may stay on two of them at most. Give the others their own crest, feelers or none.

Fix the backs. The apron bow and side bag are now on everyone. Keep each only where the job calls for it.

## Keep exactly

- The rows in `HOSTS`, the `stall` pieces at their places, touch radius and height, and the bell beside the porter.
- Four moving parts, each its own `model`: `body`, `head`, `left`, `right`. The head turns round its neck at y 0.98. Arms swing from the shoulders at x ±0.21, y 0.86. If a new body needs other shoulder or neck points, change those numbers for that kind only, in this file.
- The jobs in `JOB`, the walks in `STEPS` and the greeting wave. Tools must meet the work: the net the water, the wrench the wheel, the can the plant.
- Each host stays under 1.75 m high, hat included, and within 0.45 m of its center, not counting the tool. The usher is a neighbor of a walking route.

## Limits

Now 2,670 to 3,270 triangles a host, with tool and workplace. Limit 3,300 for all of it. A smooth ball head and a 24-sided belt use many of them now, so there is room for better shapes. Hosts are drawn only near the camera.

## Look

Hosts are not kit props, so the sheet tool does not show them. Use the running park. Their places are in `HOSTS` (land, level, x, north). In the console:

```js
study.views.host = ['host', '0', [-17.4, 1.5, 24.4], [-19.4, 0.8, 24], 50, '']
study.choose('host')
```

A view is title, level, camera, target, angle, words. Coordinates are x, height, north. Floors are at about 0, 6 and 12 m. Take front, side, back and greeting pictures for every host. Watch each one work and walk for 30 seconds without `?still`.

**Order:** porter, usher, keeper, fitter, appraiser, gardener, steward, folder.
