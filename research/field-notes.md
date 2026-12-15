# Field notes: order 4471 test

Each finding is marked **Read** (page read), **Snippet** (search result only, page blocked here) or **Checked** (confirmed in source code). Mechanics are **proposals**, not evidence. Skipped as already in the design guide: products left out of the bake, color paired with shape/text/sound, contrast ratios, the clock-off run and the alternative-or-remove rule.

## 1. Pickup check-in and substitutes (Snippet)
- [Target Drive Up help](https://www.target.com/help/articles/delivery-options/drive-up-order-pickup): the guest taps "I'm on my way", then "I'm here" and enters their parking space number. Target allows one preferred substitute per item chosen in advance.
- Proposal: Tumbo's order card names one pre-approved substitute, possibly the lookalike pack. His check-in names a space, and the clock starts then.
- Counterexample: Safeway's [curbside page](https://www.safeway.com/shop/lp/curbside-pickup.html) snippet mentions marked stalls and calling the number on the sign, with no "I'm here" button.
- Playtest: when the last unit goes, do players read the substitute or grab the lookalike?

## 2. Landmarks that pull, blockers that hide (Read, unofficial translation)
- [Breath of the Wild CEDEC 2017 notes](https://gist.github.com/idbrii/e39fe96279aa1670319bfa521d907399): evenly spaced towers felt linear. Large shapes worked as landmarks, medium ones blocked the view to set up surprises, and heat maps showed players spreading out afterward. Fan translation, not Nintendo's.
- Proposal: let the wind-up department be seen from the court, with a mid-height endcap hiding the two packs until the final turn.
- Counterexample: [Steck & Mallot 2000](https://pure.mpg.de/pubman/item/item_1793557_3/component/file_3195998/pdf129.pdf) (Snippet): when global and local landmarks disagreed, some people used only local cues and others only global ones.
- Playtest: with and without shelf codes, compare time to shelf and paths.

## 3. Clock settings and grab cues (Snippet)
- [XAG 116, time limits](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/116): let players extend or turn off time limits from settings, and warn them in more than one way. [XAG 103](https://learn.microsoft.com/en-gb/gaming/accessibility/xbox-accessibility-guidelines/103) adds haptics and spatial audio as extra cue channels.
- Proposal: a "Relaxed clock" setting, separate from difficulty. Signal Ondevar's reach with spatial sound, caption and rumble.
- Counterexample: XAG 116 exempts timers that are core gameplay. Is the pickup clock one?
- Playtest: run in grayscale with sound muted. Do players still pick the right pack and notice the grab?

## 4. Demo tables hold attention (Snippet)
- Bitgood's [Designing Effective Exhibits](https://archive.informalscience.org/sites/default/files/Designing_Effective_Exhibits.pdf) (blocked; lead): an object set apart from its surroundings draws visitors, and concrete, interactive exhibits hold them longer (Boisvert & Slez 1994, via snippet).
- Proposal: the working wind-up toy runs on a table of its own near the packs, and its motion shows which pack matches.
- Counterexample: these studies measured browsing visitors, not a picker on the clock. Hamleys demonstrator sources found were tourism pages, not first-party.
- Playtest: count wrong-pack picks with and without the running demo.

## 5. Shelf shade on movable boxes (Checked)
- three.js r187 multiplies vertex color by instance color in both [WebGL](https://raw.githubusercontent.com/mrdoob/three.js/r187/src/renderers/shaders/ShaderChunk/color_vertex.glsl.js) and [WebGPU node materials](https://raw.githubusercontent.com/mrdoob/three.js/r187/src/materials/nodes/NodeMaterial.js). `game/src/render/instanced-boxes.js` already stores each product's gray there, with static usage.
- Proposal: write shelf shade into that instance color (product gray × shade). On pickup, ease it back to the plain product gray (needs dynamic usage).
- Counterexample: [Unity light probes](https://docs.unity3d.com/Manual/LightProbes-MovingObjects.html) (Snippet) blend the surrounding probes for moving objects. A coarse grid flattens shelf-level shadow.
- Test: move one box from a deep shelf to the aisle; compare a hard switch with a 0.3 s blend.
