# Agent 8 · Attic keepers

Read the [shared brief](README.md) first. Branch: `neon/final-08-attic`.

![Attic keepers before](before/08-attic-keepers.jpg)

Five characters keep the upper floor. Two are shop landmarks, one is as big as a room, and two serve at a table. Each needs a real body.

**Yours:**

- `park/src/lands/orchard-trail/trail-giant-and-camp.mjs`, function `giant`
- `park/src/lands/orchard-trail/fuzzwick-camp.mjs`, only the cook ("Fuzzwick fluffy cream-wool explorer host")
- `park/src/lands/cloud-garden/choir-conductor-and-weaver.mjs`, functions `hand`, `conductor` and `weaver`
- `park/src/building/fittings/crystal-choir.mjs`, only the bell keeper and the eight notes on the table

Everything else in those files stays as it is. Issue #139 covers the Crystal Choir ceiling.

## 1. The trail giant · Orchard Trail

At x 28.8, north 30.6. Limit 7,000 triangles.

A seated stone giant holds a small mountain. It is about fifteen faceted balls pushed together, so from the side and back you see a brown heap. `mass()` makes every lump with the same even facets.

- Carve one body from big planes: hips, back, shoulders and thighs that lock together. Use long broken edges with a few deep cracks.
- Make layers in the stone that run through the whole body at one tilt. That ties the parts together.
- Give the head a clear profile: heavy brow, broad nose, small jaw, deep-set gentle eyes.
- Hands with thick separate fingers that hold the mountain with care. The mountain must be a second, brighter shape.
- Keep the mane of slabs along the back and make it the best part of the rear view. Let moss and small plants grow only on top faces.
- Keep its footprint, turn (−0.62) and the paths round it.

## 2. Fuzzwick · camp cook

At x 28.95, north 38.4. Limit 3,200 triangles.

A cream-wool cook with feelers, holding a tray and a spoon. In the park it is burned out to white, and from behind it looks like a stack of marshmallows.

- First find out why it glows. Look at its material and at the lamp near it. Bring the wool down to a warm mid cream with a clear shadow color. If a lamp outside your files causes it, use darker colors and report the lamp.
- Shape the wool as large layered tufts that follow the body, in place of stacked balls. The mint tufts belong on the shoulders and feeler tips.
- The present face has a small orange beak between big eyes and reads as an owl. Give it a soft wide muzzle with a mouth and small side whisker-fronds. Keep the large dark eyes and the kind look.
- Sleeves, apron and belt with thickness, a bow and pan at the back, two sturdy boots.
- Keep the tray, treats and spoon where they are.

## 3. The conductor · Crystal Choir

At x −33.5, north 40.65. Limit 3,600 triangles.

Tall, pale and faceless, a long gown like a lamp stand. Everyone who enters passes its plain back.

- Give the gown a cut: fitted back, high collar, split tails and red lining that shows as it moves. The gown may end in crystal points.
- A neck and a clear head with a face. Make it a calm being whose crest is a fan of tuning forks or crystal reeds.
- Long arms with elbows, one hand raised with the baton and one open to the notes. Rework `hand` with real finger groups. The weaver uses it too.
- A second reading from behind: a spine of seven small crystals in the colors of `NOTES`.
- Keep the table, its toys, the light columns and all timing.

## 4. The weaver · Opal Atelier

At x −21.95, north 2.45. Limit 4,200 triangles.

A veiled weaver with six arms and a loom board. The arms are thin rods and the gown is a cone.

- Three pairs of shoulders that sit one above the other in a believable back.
- Silk wound round the body in broad overlapping bands. The train spreads over the round base.
- Six different hand poses: two hold the loom, four draw threads. Each thread starts at a finger.
- Tall crown, veil and the band of pearls over the eyes stay. Add a mouth and chin.
- It stands with light behind it, so give the outline a darker value than the jewelry around it.

## 5. The chime keeper and its eight notes · Crystal Choir

At about x −30.9, north 46.1. View `artChimeKeeper`. Limit 1,800 triangles for the keeper and 220 for each note.

An upside-down bell with two eyes, on a table with eight little singers made of cones.

- Give the keeper a bell body with a flared lip and a clapper for feet. Three crystal horns, two eyes with lids, a small singing mouth, two arms with hands. One holds the mallet.
- Give the back a cracked and mended seam in gold.
- The notes keep their eight colors, heights and places. Give each one a body cut from a different crystal and its own open mouth. Tall ones sing high, wide ones low.
- Do not move them. Guests touch them to play. Their hop and light must still work.

This part uses `put('flute', …)` and similar shared shapes. Do not change those shapes. Build the new bodies as their own mesh and add it to the same group.

## Look

Views: `artEmberPeak` and `Ridge` for the giant's area, `artOrchardTwinmoon` and `artTwinmoon` for Fuzzwick, `roomCrystal`, `artChoirCrown` and `artChimeKeeper`, `artAtelierPins` and `artAtelierCounter` for the weaver. For a close camera, see Look in [plan 2](agent-02-hosts.md#look). The upper floor is at 12.08 m, so a standing eye is near 13.7. Go all round each one.

**Order:** as numbered.
