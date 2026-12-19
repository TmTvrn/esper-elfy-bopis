# The Tidekeeper in the round

[Show direction](../show.md) · [Concept paintings](../gallery.md) · [Park plan](../README.md)

Start outside with [Crescent crossing](crossing.md). Follow the missing boat to the [Star Post shelf and stamp album](post/README.md). Check the [train and pendant clearance study](train.md) before installing the moving show.

Use this scale model to compare what a visitor can see at the entrance, on the ramp and from the two overlooks. It runs offline. The room uses the real [ramp paths](../../../../art-source/shelf-atlas/display-lab/floor/curve.js), storey heights and [atrium opening](../../../../art-source/shelf-atlas/display-lab/floor/envelope.js). The show, new transparent guard sections, lighting, shelves and planting are design studies. The shop here represents sightlines and scale. It omits the roof train, lift equipment, other moving attractions and live store interactions.

## Watch from three places

These frames come directly from the moving model. At 41 seconds look across the spring from the balcony. The small shape in the Tidekeeper’s hand is still hard to identify.

![Blue Tidekeeper holding a crescent boat above the spring, with the ramp and hanging garden behind it](spring.jpg)

At 51 seconds look from the Loop dock. The little passenger is awake. The cut in the rail must stay clear from a seated view.

![The seed opens its eyes in its gold and pink cradle beside the Loop rail](awakening.jpg)

At 65 seconds look from the Attic. Follow the carriage to the three warm lights in the nearest house.

![A little pink carriage travels above the lit village on the Tidekeeper’s crown](village.jpg)

## The droplet

Choose **Terrace**. Compare the [painting](../falls-terrace.png) with the east seat. Look through the teardrop just before the chimes start to rise. The enamel bridge has five little boats. The [hollow drop](drop.mjs) holds the sixth. From the entrance its curved wall conceals the passenger. On the way up it narrows and slips behind the glass ribbons. The edge of the bench warms when the full-size seed wakes.

![Five little boats cross the enamel seat in front of a hollow water droplet carrying the sixth](terrace.jpg)

The [clearance test](check-drop.mjs) covers the outward and return path with 512 enclosing spheres. It bounds the shrinking mesh against the fixed spring, pedestal and glass, with 0.21 m of margin. Decorative spray can pass through the effect. From the east approach (6.65, 20), all six settings and the gold seed are visible at 0.95, 1.10 and 1.65 m in the 33-second pose. Check from the west in a full scene before promising a second sightline.

## Open a local copy

Use the installed game dependencies, Node 24 and a browser with WebGL 2. From the repository root run the commands below, choosing a new filename for each build.

```sh
node docs/plans/park/study/check.mjs
node docs/plans/park/study/check-drop.mjs
node docs/plans/park/study/check-entry.mjs
node docs/plans/park/study/build.mjs /tmp/Tidekeeper.html
```

Open the resulting HTML. The build bundles Three.js with its licence. Keep generated copies outside the repository.

- **Tour** starts at 30 seconds on the ramp and follows the show. Choose any camera to leave the tour. Drag to turn, use the arrow keys while the scene has focus, or scroll over the focused scene to change the field of view. Double-click to recenter.
- **Threshold** hides the lenses. **Spring** takes the next step forward. **Balcony** looks from the opposite end of the atrium to the dock. The gem has a pair of amber lenses on each side, so the same look works from both galleries. Inspect the edge from the ramp before choosing the final optical construction.
- **Loop** places the viewer just behind the dock marks. At the lowest height, check whether the little seat hides the mouth when the seed opens. At the highest, see how far below the centre of the glass the marks move. At **Attic** check the two window panes and the carriage. Step through all three eye heights with the eye button.
- **Chimes** enables a locally synthesised cue track. The first interval follows the rising drop. The three notes in the village answer it. Sound starts off. Reduced motion starts at the still 65-second pose. Use the clock or the named moments to see the other poses without continuous motion.

## What the tests cover

The [entry test](check-entry.mjs) joins the front garden and the interior without the exterior viewer’s short model of the spring. The west post ends at z 1.20. Its overhead return keeps the same silhouette. The brass edges sit at x ±1.74. The tested volumes run from 36 mm above the floor to 2.40 m in the opening and 1.80 m for the buffered carts. It checks 10,346 poses on the shared exit against the triangle surfaces, including low foliage. The inlaid floor and its first 36 mm are out of scope. See the [till test](../tills.md) for the live solid and queue checks.

[The geometry check](check.mjs) measures actual transformed vertices every 0.25 s through a complete cycle. The nine opaque assemblies have 47,476 triangles. One instanced batch supplies the halo effects. The crown ends at 14.94 m. The seed stays within z 21.94 m at the sampled times. The gallery and its clear guards add two more batches in this model.

At 62 seconds the check casts rays through the opaque surfaces of the model from heights 0.95, 1.10 and 1.65 m. It checks the entrance mask from z 1.60 m and reveal from z 4.20 m, both eyes of the seed from the Loop and both lit panes of the first house from the Attic. The middle mullion is deliberately opaque. Transparent caps and glass still need visual review for highlights. Use the [section checks](../sightlines.mjs) for guard lines and train spacing. Test full geometry and performance separately in Explore.
