# The Wonder Wheel · After Hours

One private HTML file opens with the silent SipZip spot and links nineteen playable exhibits. Select Blueberry Current to watch the sail racer launch, or Moonmilk to see a constellation lift out of a paper cup. Choose **All 19** to open the full collection. Pick any other toy along the bottom or use the arrows. Use **See the aisle** to look up at the in-store screen. The first button under each description opens the real toy. Use **Collection** to return, or the top arrows to switch directly. Each change starts a fresh exhibit.

[Film and character](../marquee/README.md) · [Sail racer](../boatyard/README.md) · [Night shakes](../moonmilk/README.md) · [Six Spoons](../spoons/README.md) · [Zoomkin](../zoomkin/README.md) · [Finders & Keepers](../finders/README.md) · [Patchbay Loop](../patchbay/README.md) · [Riftwick](../riftwick/README.md) · [Calyx Orbit](../calyx/README.md) · [Rooms on a Reel](../reelroom/README.md) · [Nine Worlds](../keepsakes/README.md) · [Luna Line](../postcards/README.md) · [Fan pin](../deepglow/README.md) · [Pump and paddle](../gunkworks/README.md) · [Twin wells](../goowells/README.md) · [Monster Maker](../monster-maker/README.md) · [Canal Races](../canal/README.md) · [The Daily Pour](../../../art-source/shelf-atlas/display-lab/studies/astra/finishing/pour/README.md) · [Nine sculpt comparisons](../turntable/README.md)

The exhibit names in the file also work as bookmarks. For example, open the HTML with `#riftwick` or `#calyx` at the end of its address to start on that cover.

## Make a private copy

Use Node 24, ImageMagick 7, Git LFS and the installed game dependencies. From the repository root, run

```sh
node --test coordination/vendor/showroom/showroom.test.mjs
node coordination/vendor/showroom/build.mjs /tmp/Wonder-Wheel-After-Hours.html
```

The 3D toys use WebGL 2. The picture hunt runs on a 2D canvas. The stamp book and the Luna Line use printed sheets and standard page controls. Each retains its own interaction settings, controls, artwork and software license. Only the current exhibit has a live 3D scene. Opening a different one releases the previous document. The lobby pauses its film when a toy opens, the tab is hidden or another preview replaces it. With reduced motion, the first screen shows the shelf photograph and waits for **Watch the film**.

The builder reads the cropped store **renders** and all three WebM films, then invokes the individual private builders. It excludes the photo archive. Keep the generated file outside Git. All art, scripts, audio and video play offline.

## Check a build

1. With networking disabled, open the exported document. Play and pause SipZip, select Blueberry Current, then swap its film for the aisle view. Choose Moonmilk and switch between the film and the night counter.
2. At desktop width, open SipZip and use the arrows next to its name to try all nineteen exhibits. Check the canvas or printed album appears in each, including the folding room. Return to the collection from Sculpt Studio.
3. On a phone, turn on reduced motion. Open Blueberry Current, switch to the carton and open it. Return to the pool, try a squeeze, and go back to the collection.
4. From **All 19**, open Riftwick and touch the scene. Press Escape once to close the illustration and a second time to return to the collection.
5. Check Safari or Chromium on the destination device when presenting. Video support can vary. The shop capture stays available when the codec cannot play.
