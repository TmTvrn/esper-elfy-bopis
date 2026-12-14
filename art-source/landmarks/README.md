# BOPIS set pieces · first review

The [world, cast and first order](../../docs/index.html#world) are proposals. These are source studies, still awaiting scale, collision, bake and release review. Each row links the original [Nano Banana 3](https://blog.google/innovation-and-ai/models-and-research/gemini-models/nano-banana-3/) run, the local reference and the textured model.

| Landmark | Job in the store | Source | T3 target → actual triangles | Textured GLB |
| --- | --- | --- | ---: | --- |
| Sighing Arch | Mark the staff shortcut to surplus | [AI Studio](https://aistudio.google.com/prompts/1qPdMJHCHeyk67LZLqNhEmE_P_zvKcXeO) · [JPG](sighing-arch.jpg) | 7,500 → 8,568 | [Arch](sighing-arch.glb) |
| The Forgotten | Meet beneath the fossilized layers of unclaimed orders | [AI Studio](https://aistudio.google.com/prompts/15eN5jhgC3BDWourvGMWaWdPXxNZN5ac6) · [JPG](the-forgotten.jpg) | 6,500 → 8,868 | [Wave](the-forgotten.glb) |
| The Hushery | The quieter the display, the more you hear inside the pipes | [AI Studio](https://aistudio.google.com/prompts/1HZHS5F5ryH62eYk64mfLbSU8fVV02oxY) · [JPG](hushery.jpg) | 6,200 → 7,304 | [Organ](hushery.glb) |
| Wander Stage | A meeting place for the band and the try-it tables | [AI Studio](https://aistudio.google.com/prompts/1l6GSFsfBeScbJDTLy4i6k9MR1WvApPa6) · [JPG](wander-stage.jpg) | 7,500 → 6,806 | [Stage](wander-stage.glb) |

## Checks on 14 December 2026

Generated in Chrome with 2K isolated reference images, Meshy T3 Preview in private triangle mode and a separate Meshy 7 image-conditioned 2K PBR pass. Each model used 10 + 10 general credits. Recheck the target after every image upload. The service changes the suggested count and the delivered count varies.

Run `node tools/check-sculpt.mjs art-source/landmarks/*.glb` after pulling the Git LFS objects. All four GLBs contain UVs, normals, base color, metallic-roughness and normal maps. At 2K each set could use about 64 MiB if decoded to RGBA8 with mipmaps. Keep these out of the runtime bundle until measured and optimized.

- **Arch** · With Y up, uniformly scaled to 6 m tall, a clearance check against the triangles found 1.77 m of free width up to 2.4 m high. All 221 depth rays through the central 1.6 × 2.4 m cleared the opening. Use side colliders. Test a loaded cart and widen the design for passing.
- **Wave** · The bottom lip spans the base. Keep the walking route outside the recess. Check the overhang from the approach.
- **Organ and stage** · Inspect the rear, undersides, seams and walkable surfaces before placement. Fit a simple independent stage floor. Keep band rigs and real instruments separate.

## Lighting experiment

Compare the same four silhouettes with textures hidden at cart height. Give the stage a broad warm light pool, the organ alternating vertical bands, the arch soft fold shadows and the wave a dark underside with a bright crest. Try vertex color for broad occlusion and bounce, then use a restrained material highlight on lacquer. Reserve lightmaps for the static shell. Check the aisle in grayscale and during a fast turn on both graphics backends.
