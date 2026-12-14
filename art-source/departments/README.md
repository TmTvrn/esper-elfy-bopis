# BOPIS department displays

[See the display ideas](../../docs/index.html#departments). These are static source models for oversized signs and demos. The interactions are proposals. Test one display per department from cart height. At the turn, players should know where they are. At arm’s length, they should discover how the toy works here.

| Department | Reference | Target → exported triangles | Textured GLB |
| --- | --- | ---: | --- |
| Construction Vehicles | [JPG](claw.jpg) · [AI Studio](https://aistudio.google.com/prompts/1rUOe5d1xs4z41mImJQTjv33mce2bHhCz) | 7,500 → 8,196 | [claw](claw.glb) |
| Construction Vehicles · alternate | [JPG](tread.jpg) · [AI Studio](https://aistudio.google.com/prompts/1wauggPGXTIp5ttiNOwmiP1yF2YSqoCcb) | 7,800 → 9,297 | [tread](tread.glb) |
| Video Games | [JPG](gamepad.jpg) · [AI Studio](https://aistudio.google.com/prompts/1I-Y25qsbY2O589FAQ76w66bZq2JHMjOx) | 5,300 → 5,184 | [gamepad](gamepad.glb) |
| Fashion & Styling | [JPG](compact.jpg) · [AI Studio](https://aistudio.google.com/prompts/1BFcWEdxjmPo6mGHE0suDONKD9iviSf-5) | 8,300 → 9,203 | [compact](compact.glb) |
| Robots | [JPG](windup.jpg) · [AI Studio](https://aistudio.google.com/prompts/1EzLH0Nqf0oDlDmF84Is2sOCNHGbKMsnn) | 7,600 → 7,308 | [windup](windup.glb) |
| Building Sets | [JPG](fort.jpg) · [AI Studio](https://aistudio.google.com/prompts/1HE-xmZsOnBp95IfXp4IlZXy_SEiqHJe3) | 5,300 → 5,426 | [fort](fort.glb) |
| Dolls & Dollhouses | [JPG](bookhouse.jpg) · [AI Studio](https://aistudio.google.com/prompts/1dNS3G8_V2TTDIxOy199aEg9xkPXcr0vy) | 11,000 → 12,153 | [bookhouse](bookhouse.glb) |
| Arts & Crafts | [JPG](crayons.jpg) · [AI Studio](https://aistudio.google.com/prompts/10mEmObv_0VoDUkwL51-odQWFQf5iJmEq) | 5,300 → 5,277 | [crayons](crayons.glb) |
| Trains | [JPG](rail.jpg) · [AI Studio](https://aistudio.google.com/prompts/18plwyQjd-JPMp__DGPofBUfCK32mPM8q) | 6,000 → 6,530 | [rail](rail.glb) |
| Wheels & Sports | [JPG](skate.jpg) · [AI Studio](https://aistudio.google.com/prompts/12xcLV5FLUAIgqntMY5qTj_1pML9kohJr) | 8,500 → 8,956 | [skate](skate.glb) |
| Pretend Play | [JPG](oven.jpg) · [AI Studio](https://aistudio.google.com/prompts/1L4iWxd4K6SoqXLlKrI4R6DPRj0UxCxFi) | 6,900 → 5,069 | [oven](oven.glb) |
| Plush | [JPG](softie.jpg) · [AI Studio](https://aistudio.google.com/prompts/1dUZH9CSbN5Zssq9fisSFUZqgKmE0aSbL) | 8,900 → 8,890 | [softie](softie.glb) |

### Before placement

- Use **claw** for the ladder-track display. At 40 px diameter, the front projection has 11 notches 2.2–2.8 px deep. The entire radius of **tread** varies by only 0.29 px. Recheck at an angle with a busy rack behind it.
- Test the controller, robot and brick gate as flat silhouettes before choosing heights. Mount the fort overhead. At 6 m overall height its base and studs block about the first 1.08 m and the arch peaks at 2.5 m. Carts cannot pass through.
- Check the dollhouse interiors, mirrored compact and winding keys from behind. Use separate moving parts, pivots and simple collision for any playable demo.
- Set scale in meters, inspect seams, bake static lighting and measure texture memory before promoting a model to the game. Record rights separately before redistribution.

### Source check · 14 December 2026

Nano Banana 3 in AI Studio, 2K gray-background references. Meshy T3 Preview Smart Topology, private triangles, Meshy 7 texture enabled at 2K, 20 general credits per model. A fresh upload can change the face target. The table reports actual exports.

Run `node tools/check-sculpt.mjs art-source/departments/*.glb` from the repository root after pulling LFS files. Each file passed checks for UVs, normals and three embedded 2048 × 2048 images for base color, metallic/roughness and normals. This check does not assess how the texture wraps or whether a mesh can animate.
