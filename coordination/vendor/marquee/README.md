# SipZip · The rain catcher

[Watch in the store](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=rainfilm) · [Meet the character](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=sipzip) · [Tour and controls](../FLOOR.md) · [Private film](../../../art-source/shelf-atlas/display-lab/prints/motion/sipzip.webm)

![The two-sided rain catcher above the water aisle](../../../art-source/shelf-atlas/display-lab/studies/astra/production/store/rainfilm.webp)

The first film was a motion study for a small screen. Could we read the wink through the visor, follow the falling droplets and recognize the silhouette when the creature turned? Steven suggested using it as a video billboard. We hung the film between two blue siphons across from the SipZip bottles.

The [character study](../../../art-source/shelf-atlas/display-lab/studies/astra/production/series/retail/sipzip-in-use.png) and [lineup](../../../art-source/shelf-atlas/display-lab/studies/astra/production/series/retail/sipzip-bottle-lineup.png) came from ChatGPT Images. The motion comes from the same [modeled figure](../../../art-source/shelf-atlas/display-lab/floor/sipzip-portrait.js) and [bottle geometry](../../../art-source/shelf-atlas/display-lab/floor/sipzip-bottles.js) that sit in Splashworks. The camera, pose and blink are set at each fraction of a loop in [viewer.js](viewer.js). Three.js draws in WebGL. Playwright captures the Chromium viewport. FFmpeg encodes the 308 frames at 24 frames per second. No AI video service is needed.

## Turn the figure or make a film

Use Node 24, the game dependencies and Git LFS assets. Build the offline viewer from the repository root.

```sh
node coordination/vendor/marquee/build.mjs /tmp/SipZip.html
```

Open that file with WebGL 2. Drag to turn the model. The buttons switch between the character, all three bottles, one bottle and the original illustrations. Both illustrations and the Three.js license are embedded. Keep these private review files outside the repository.

The optional film step uses Python 3.10+, Playwright for Python, Chromium and FFmpeg with libx264 or libvpx-vp9. Pass `--chromium /path/to/chromium` to choose a local browser.

```sh
python3 coordination/vendor/marquee/render.py /tmp/SipZip.html /tmp/SipZip.mp4
python3 coordination/vendor/marquee/render.py /tmp/SipZip.html /tmp/sipzip.webm
python3 coordination/vendor/marquee/render.py /tmp/SipZip.html /tmp/bottles.mp4 --take bottles
```

The default take is `catcher`. The other four are `bottles`, `cobalt`, `fuchsia` and `lime`. MP4 output is 1440 × 900. WebM output is 960 × 600. Both are silent and preserve the original 8∶5 frame. The viewer includes the latest wordmark, so a new export can differ slightly from the first clip.

## In the store

The [Blueberry Current launch](../boatyard/README.md) follows SipZip. One muted VP9 player supplies both outward-facing screens, changing clips at the end of each film. If the second clip is missing or damaged, SipZip loops alone. The playback code checks distance, camera visibility, floor, map and tab visibility. Visit another aisle to pause the decoder. Come back to resume. Reduced motion and unsupported codecs keep the printed poster, as does an autoplay failure. The nearby sample still plays the short rain song on request.

Check the Chromium response for a normal request and a single byte range. They should be HTTP 200 and 206 respectively. The server grants access only to the two named movies. Run the geometry, playback, shopping and shelf-loading checks after changing it.

```sh
cd art-source/shelf-atlas/display-lab
node --test tools/rainfilm.test.mjs tools/sipzip-trial.test.mjs tools/sipzip-bottles.test.mjs tools/texture-stream.test.mjs
```
