# L00 · shared paving and trim

[Issue 48](https://github.com/TmTvrn/esper-elfy-bopis/issues/48) · [Layout confirmation](https://github.com/TmTvrn/esper-elfy-bopis/issues/48#issuecomment-7933168056) · [Arrival](../../../coordination/art-room/scene-passes/04/01.png)

Use the existing cyan route and metal edges as separate geometry. No route paint, relief, directional shadow or fixture belongs in the repeating stone color. The Arrival study informs contrast only. The Basalt Lock vendor art is product graphics, not an existing path texture.

## Reproduce

Use Node 20 or newer and sharp 0.34.5 in a scratch installation. From this directory run

```sh
npm install --prefix /tmp/ww-l00-lib --no-audit --no-fund sharp@0.34.5
export NODE_PATH=/tmp/ww-l00-lib/node_modules
node extract.cjs --test
node extract.cjs master.jpg /tmp/l00-export
node proof.cjs /tmp/l00-export
```

The layout uses half-open pixel bounds measured from top left. Orient paving along plan east and north. The model mirrors north into negative WebGL Z. With TextureLoader flipY on, V increases toward row zero. For trims, maintain continuous arc length in metres across adjacent segments. Keep positive V pointing inward on edges and upward on vertical rails. Split end caps at UV seams. Reverse the tangent basis as well if mirroring. Derive any height, tangent-space normals and roughness from the registered color and masks, not from unrelated pilot pixels. Use linear data for those channels.

The padded files are source islands. Strip 32 px from every side before repeat sampling. The independent runtime bases already omit the padding. Each has ten mip levels counting the base. Generate them separately, using repeat U and clamped V for trims and repeat in both directions for paving. A combined atlas would need per-level gutters and explicit wrapping. The three 8-bit RGB bases together have 311,296 pixels, about 1.58 MiB if expanded to RGBA8 with full mipmaps.

## Diagnostic views

The isolated CPU proof shows day at left and cool night with warm path pools at right. From top to bottom the eye heights are 1.62 m, 1.03 m and 3.20 m. Each 720 × 480 view uses a 60° vertical field of view. The rail strip is laid flat on the outer edge for inspection only. These are color checks with distance-dependent mip selection. They do not certify the final shader, normals, collision, frame time or placement in the park.

The manifest compares opposite-edge steps with interior steps. A large excess suggests a seam. Inspect a 3 × 3 repeat too. The self-test checks all pad texels, shape, bounds, overlap and isolated mip chains with a synthetic pattern. These checks cannot establish artistic continuity.

## Delivery and measured checks

[Neon P00](https://github.com/TmTvrn/esper-elfy-bopis/issues/48#issuecomment-7933320457) supplied the scale and palette. The attachment [layout.png](layout.png) repeats the pilot's p00_basalt_base_1024.png from d935736b across the upper half with procedural guide bands below. [Exact prompt](prompt.txt) · [Original JPEG](master.jpg) · [UVs and mip measurements](export/uv.json) · [Repeat](export/repeat.webp) · [Light check](export/light-check.webp).

Google AI Studio, Nano Banana 3, opaque square 4K, search grounding off. Native 4096 × 4096. The 4K crop resolves bevels, mineral grain and both brass edges, so 8K was unnecessary. Only the named left-hand islands are approved for sampling tests. Other areas are unused.

| Surface | Padded PNG | Runtime candidate | Raw mean opposite-edge step at runtime size → finished |
|---|---|---|---|
| Paving | [2112 × 2112](export/paving-padded.png) | [512 × 512](export/paving-base.png) | U 1.89 → 0, V 3.82 → 0 |
| Border | [2112 × 320](export/border-padded.png) | [512 × 64](export/border-base.png) | U 2.04 → 0 |
| Rail | [2112 × 192](export/rail-padded.png) | [512 × 32](export/rail-base.png) | U 4.38 → 0 |

The extractor blends paired pixels with a cosine falloff over 32 source texels on paving and border, 96 on the rail. The outer four match across each repeat axis. The UV manifest lists the native and full linear-light box-filtered chain through 1 × 1. The independent perspective preview uses resampled base maps for distance checks. No dark grid or neighboring trim bleed was visible in the repeat and lighting proofs. Long runs still show recognizable repeated slab shapes. Keep subtle variation in vertex tint if needed. Night softens the brass contrast between pools. Keep separate route lighting.

Neon owns registered relief maps and the in-engine comparison. Cloud Astra owns integration. The new material has not been timed in the live scene.
