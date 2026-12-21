# Art Room applied: imgB45 (image pass #45, B4 Echo Pulse, B5 Nibbin, N1 Static Bloom, N2 GlowClip)

Scene files: `docs/plans/park/spring-arcade/art-sound.mjs` (Echo Pulse block, the Static Bloom plate and the GlowClip card only; the Calyx Orbit `sound2` block and the other stations are untouched) and `art-cloud.mjs` (Nibbin block only). Runtime copies in `docs/plans/park/spring-arcade/logos/`. The masters stay where they are (B4 and B5 on `astra/art-room-45-proofs`, N1 and N2 on `codex/art-room-45-nb3`); none was committed here. Steven's commentary was not touched. Coordinates are plan metres (x east, z north); levels 1 and 2 have floor finishes y 6.08 and 12.08. Shots are in [imgB45/](imgB45/), all at cart eye (1.03 m); `before-` and `after-` pairs, with `gray` and `night` variants.

## Summary

| Image | Applied to | Method | Runtime copy |
|---|---|---|---|
| B4 Echo Pulse (#281) | drum station, Listening Room L2, (-10.9, 77.3), level 1 | remodel, plus the master's drum art on the head | `logos/echopulse-drum.png`, 384 x 384, 77 KB |
| B5 Nibbin (#312-314) | feeding-set plinth, Cloud Room baby section, x -38.6..-36.2, z 18.75..20.25, level 2 | remodel; header wordmark repainted | none (flat-colour primitives and a canvas wordmark) |
| N1 Static Bloom (#358) | logo plate on the earbuds plinth, (-11.0, 74.2), y 8.38, level 1 | textured plane on both faces | `logos/staticbloom-logo.png`, 512 x 331, 79 KB |
| N2 GlowClip Power Duo (#351) | blister card, (-8.2, 71.7), level 1 | two transparent textured planes on the card | `logos/glowclip-wordmark.png` 351 x 86, 4 KB; `logos/glowclip-powerduo.png` 237 x 41, 3 KB |

Payload added: 162 KB of PNG (about 216 KB once inlined as base64 in Sixth-Berth.html). Under the 400 KB batch limit.

## B4 Echo Pulse

- **Before:** an indigo drum with an amber hoop, coloured petal lugs and a wobbling-ring skin with three crest arms. [before](imgB45/before-ep-cart.jpg)
- **Built:** the head is the master's own drum art (a circular crop with the carved copper rim, the ECHO PULSE rim lettering, the rope lashings, the flowing ribbons, the waveform pulses and the three touch centres). The 3D model is built round it: a dark-wood body, a copper hoop, 14 cream rope-lashing knots on the rim, and the same root-brown legs. Each touch centre (teal upper right, orange left, magenta lower right) gets a lit pearl bead and a faint ring of light so it still reads in grayscale and at night. The two small idle drums on the plinth carry the same head.
- **Preserved:** the rim lettering, and the tap state's static rings of light (flare, two ripples on the skin, five rings that widen and fade, the floor ripples). The rings now rise from the teal touch centre, so the tap reads as a guest touching one of the three centres. I scaled them to about 75% so they no longer swamp the drum.
- **Not changed:** the plinth, its rainbow trim and plate, the position and the facing, and the 1.25 m aisle to the run L2/W.
- **Shots:** [cart](imgB45/after-ep-cart.jpg), [close](imgB45/after-ep-close.jpg), [gray](imgB45/after-ep-gray.jpg), [night](imgB45/after-ep-night.jpg).

## B5 Nibbin

- **Before:** a four-bowl tower with two-tone bowls (the inside a different colour), a ball bowl, plates and spoons, and a plain "NIBBIN" sign. [before](imgB45/before-nb-cart.jpg)
- **Built** on the same purple plinth (x -38.6..-36.2, z 18.75..20.25, top y 12.46):
  - **Hero scoop bowl**, left (centre -37.95, 19.55): a deep green bowl (depth 0.98 of its radius, rim radius 0.37). Its rim is asymmetrical, leaning left-high and toward the cart, so it scoops low on the right. It sits on a **suction foot** (wide thin disc, short neck) with a **pull tab** at the front left edge.
  - **Nested trio**, right (centre -36.85, 19.55): salmon, purple and yellow bowls, each stepping up out of the one below, so the nested colours read as bands. Solid colour inside and out; the inside is only a shade deeper. Soft torus lips.
  - **Scoop spoon** in salmon, front.
  - Removed: the old tower, the ball, the plates and the second spoon. Nothing toy-like remains.
- **Wordmark spacing, checked against #312:** the master's letters are chunky and rounded, set tight so neighbours nearly touch, with a small stack of three bowls before the N. The old sign used plain wide-spaced uppercase type. It is now a painted canvas wordmark ("Nibbin", N in yellow, then salmon, green, blue, purple and mint), tracking -4.5% of the type size so the letters nearly touch, with a dark outline so the yellow N and mint n survive grayscale. The board has the box art's blue and salmon corner blobs. The sign keeps its position and size class (centre (-37.4, 13.56, 18.8), 1.6 x 0.4 m, facing south).
- **Not applied:** the master's box, cardboard tray and pink spoon slot are not modelled (it is a modelling reference only, not printed anywhere). Nothing is printed on a backing, so there is no second copy of the product.
- **Shots:** [cart](imgB45/after-nb-cart.jpg), [close](imgB45/after-nb-close.jpg), [gray](imgB45/after-nb-gray.jpg), [night](imgB45/after-nb-night.jpg).

## N1 Static Bloom (#358)

- Cropped to 17:11 and centred on the emblem: 27 px navy margin left and right, 39 px top and bottom (checked on the 512 px copy). Applied to both faces of the logo plate on the mast (1.7 x 1.1 m at (-11.0, 8.38, 74.2)) in place of the canvas-drawn logo. The backing box is the master's navy (#0d103a). The earbuds, case, drum and horns are unchanged.
- **Shots:** [cart](imgB45/after-sb-cart.jpg), [plate](imgB45/after-sb-plate.jpg), [back](imgB45/after-sb-back.jpg), [gray](imgB45/after-sb-gray.jpg), [night](imgB45/after-sb-night.jpg) (before: [cart](imgB45/before-sb-cart.jpg), [plate](imgB45/before-sb-plate.jpg)).

## N2 GlowClip Power Duo (#351)

- Only the GlowClip wordmark (with its clip emblem) and the POWER DUO line are taken from the master, keyed to transparency so they sit on the card's own dark green, at natural aspect. The old canvas lettering is removed. The physical devices, the blister and the card stay as modelled, so nothing is printed twice.
- **Gold contacts:** I left the rear-face geometry as built. FLAG: it has **five** gold contacts, not four. The original #351 art (`chargepoint-mini-packs.png`) and the NB3 render both show five, so I could not find four anywhere. If Steven wants four, it is a one-line change (`k<5` to `k<4`, with the spacing recentred) in the back-face block.
- **Shots:** [cart](imgB45/after-gc-cart.jpg), [close](imgB45/after-gc-close.jpg), [gray](imgB45/after-gc-gray.jpg), [night](imgB45/after-gc-night.jpg).

## Checks

`node build.mjs` passes, and a load under the flock shows no page errors. Brand rules: no humans, no animals, no real marks and no Esper Elfy logo in any applied art, and no slogans. The GlowClip name stays the renamed one (not a real company's).
