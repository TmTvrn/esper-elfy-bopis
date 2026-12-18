# Separate mirror layers

The [two slot models](../README.md) match the single opaque material of the original mirror figure. They work as supplied. This extra option is for a display with independent ghost opacity and a movable reflection.

[ghost.glb](ghost.glb) is one transparent node with the same positions and indices as the [solid Lady Gloss](../../lady_gloss_3d/), tinted from the game's ghost palette. Its 3,304 triangles include no background stripes or shine. Supply unlit linear vertex RGBA, front faces, depth testing and alpha blending with depth writes off. The character’s original eye color is intentionally muted by the glass palette.

[projection.json](projection.json) gives the static source projection, palette, stripe spacing and shine parameters. [mirror.mjs](mirror.mjs) contains a small pure function for the separate background. Pass a normalized model-local point, animation frame and that JSON object to `mirrorAt`. The returned hex string is the sRGB mirror color at that position behind the translucent figure. For a shader, use the two projection rows with a homogeneous 1 appended to the local point. Evaluate the diagonal band per fragment before blending the ghost. Use the same root transform for shade and silhouette.

Show this assembly **instead of** the opaque reflection in the same slot. The two tiers in the parent folder require none of these extras. There is no rig or baked animation in this study. To re-export, run `node build.mjs` with the same pinned sources as [the other posed studies](../../tools/poses/README.md).
