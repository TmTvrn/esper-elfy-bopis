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

The isolated CPU proof shows day at left and cool night with warm path pools at right. From top to bottom the eye heights are 1.70 m, 1.03 m and 3.40 m. Each 720 × 480 view uses a 60° vertical field of view. The rail strip is laid flat on the outer edge for inspection only. These are color checks with distance-dependent mip selection. They do not certify the final shader, normals, collision, frame time or placement in the park.

The manifest compares opposite-edge steps with interior steps. A large excess suggests a seam. Inspect a 3 × 3 repeat too. The self-test checks all pad texels, shape, bounds, overlap and isolated mip chains with a synthetic pattern. These checks cannot establish artistic continuity.
