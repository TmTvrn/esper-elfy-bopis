# Neon Wave 2 — N29 & N30 Performance Engineering Plan

- **Seat:** W10 (Neon Wave 2)
- **Branch:** `neon/art-blockout-w2`
- **Scope:**
  - **N29:** Low-cost water & goo shader + instanced foam/ripple upgrade across `art-water.mjs`, `art-lagoon.mjs`, `art-goo.mjs`, and `viewer.mjs`.
  - **N30:** Repeating-mesh geometry sharing & instancing audit on **Pantry Row** (`art-products.mjs` + `art-snacks.mjs`, Loop Level 1 / `L4`).
- **Baseline method:** Exact runtime scene-graph audit executed against Three.js `0.187.0` (`model.mjs` `ctx.finish()` + module builds; VRAM computed as RGBA8 + 1.33× mipmap chain). No `.mjs` files modified in this task.

---

## Executive Summary

| Workstream | Scope | Draw Calls (Before → After) | Triangles (Before → After) | Unique Geos | Unique Mats | Optical / Sign VRAM |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| **N29 (Subsystem)** | Water & goo surfaces (`art-water`, `art-lagoon`, `art-goo`) | **184 → 17** (-90.8%) | **73,892 → 25,738** (-65.2%) | **63 → 17** (-73.0%) | **32 → 14** (-56.3%) | **4,981 → 885 KiB** (-82.2%) |
| **N29 (Full 3 Modules)** | `art-water` + `art-lagoon` + `art-goo` | **320 → 153** (-52.2%) | **237,719 → 189,565** (-20.3%) | **157 → 111** (-29.3%) | **103 → 85** (-17.5%) | **-4,096 KiB** net |
| **N30 (Dense Aisle)** | Pantry Row (`art-products` + `art-snacks`) | **133 → 48** (-63.9%) | **437,000 → 136,276** (-68.8%) | **123 → 24** (-80.5%) | **98 → 30** (-69.4%) | **10.50 → 5.33 MiB** signs (-49.2%) |

*(Reference: `theatre.mjs` `sluice()` renders the entire green goo sluice tunnel in **2 draw calls / 86,668 tris** via merged geometry; `art-goo.mjs` sitting beside it currently burns **220 draw calls / 148,325 tris**.)*

---

## N29 — Low-Cost Water & Goo Technique

### 1. Current Architecture & Bottlenecks

In `docs/plans/park/spring-arcade/model.mjs`, `ctx.put()` batches 12 unit shapes (`box`, `post`, `seed`, `round`, `band`, etc.) into one `THREE.InstancedMesh` per `(group, kind, lit)`. Anything bypassing `ctx.put()` emits an unbatched `THREE.Mesh` draw call:

1. **`art-water.mjs` (77 DC / 53,578 tris total; water/foam subsystem = 31 DC / 932 tris):**
   - Splash Targets basin (`L249–264`): 1 instanced `box` water surface + **4 unbatched `PlaneGeometry` edge strips** + **10 unbatched `crescentGeo()` `BufferGeometry` meshes** (10 unique geos).
   - Puddlepuff tub (`L388–418`): 1 unbatched `CylinderGeometry(24)` water disc + **1 `ovalFoamGeo(32)`** + **7 `ringFoamGeo` collars** (6 float collars + 1 planet collar) + **8 `crescentGeo()` ripples** (8 unique geos).
   - Total water/foam leaks: **30 unbatched foam/ripple meshes** (`foamMat` + `rippleMat`), **26 unique geometries**, flat unshaded colors, zero caustic/specular modulation.
2. **`art-lagoon.mjs` (23 DC / 35,816 tris total; water/optical subsystem = 11 DC / 4,152 tris):**
   - Already proves the instanced foam-strip pattern: `foamStrip()` (`L104–114`) emits **104 instanced boxes** (`lagoon0/box(lit)`, 1 DC, 1,248 tris), plus 5 `band(lit)` rings (`48-seg` torus = 2,880 tris).
   - However, optical planes (`ripplePanel`, `lagoonLightPool`, `lagoonCaustics`, `shelfCaustics`, `lagoonShaft`, plus 4 night duplicates `lagoonWaterGlow`, `shelfWaterGlow`, `ripplePanelGlow`, `nPool`) burn **9 unbatched draw calls** and **4,693 KiB (4.58 MiB)** of large static `CanvasTexture`s (`1024×560` + `512×320` + `512×320`).
3. **`art-goo.mjs` (220 DC / 148,325 tris total; goo-surface subsystem = 142 DC / 68,808 tris):**
   - **82 unbatched `SphereGeometry(1,20,14)`** black goo mounds/lumps/beads/drops/endcaps (`520 tris` each = **42,640 tris**, 82 DC) all sharing the exact same `sph` geometry and `gooM` material (`L259, 288–294, 234, 569–584`).
   - **13 `ooze()` calls** (`L221–235`: 12 black + 1 Galltank lime): every call executes `m.material = mat.clone(); m.material.side = T.DoubleSide`, allocating **13 cloned `MeshStandardMaterial`s** + **13 unique `BufferGeometry`s** + **26 unbatched sphere endcaps**.
   - **6 landing ripples** (`L295`): allocates `new T.TorusGeometry(1,.14,6,24)` inside the `for` loop (6 DC, 6 unique geos, 1,728 tris).
   - **31 Asphalt Jelly floor pad lobes** (`L413–421`): 31 unbatched `sph` meshes (**16,120 tris**) across 5 translucent `MeshStandardMaterial`s differing only by `.color`.
   - **8 Galltank lime pour/beaker goo meshes** (`L383–400`, 2,976 tris).
   - `env = sky()` (`L27–45`) is actually very lean: `6 × 96×96` `CubeTexture` = **288 KiB** — worth keeping as the glossy specular reflection source.

---

### 2. Concrete Upgrade Technique (Static-First + Optional Scroll)

#### A. Shared Procedural Tile Pack (Total New VRAM: **597 KiB**)
Generate **once** at init in a tiny shared helper (e.g., `art-fluid-fx.mjs` when implemented) with `RepeatWrapping` + `LinearMipmapLinearFilter`:
1. **`T_WATER_TILE` (`256×256` RGBA8, 341 KiB):**
   - `R`: seamless Worley/Voronoi caustic ridge web (for Layer A).
   - `G`: phase-shifted secondary wave/ripple height field (for Layer B, sampled at rotated UV).
   - `B`: stepped micro-shimmer noise for crisp quantized specular bands.
   - `A`: soft organic foam breakup mask (used to feather instanced foam strips).
2. **`T_RADIAL_MASK` (`128×128` RGBA8, 85 KiB):**
   - Elliptical falloff + subtle edge wobble mask shared by `art-lagoon` `lagoonLightPool` and `ripplePanel` (eliminates the `1024×560` and both `512×320` procedural canvases — saving **4,266 KiB**!).
3. **`T_GOO_TILE` (`256×128` RGBA8, 171 KiB):**
   - `R/G`: slow viscous flow-line height gradients (world-XZ scrolling along the trough `-z` and vertical `-y` along weeping strands).
   - `B`: high-contrast stepped crest sheen mask for Nightsilk's chrome/teal highlight bands.
   - Retain `art-goo.mjs`'s `96×96×6` `sky()` `CubeTexture` (**288 KiB**) for environment reflections.

#### B. Dual-Layer Scrolling UV + Stepped Specular Shader (Water & Goo)
Use a single lightweight `THREE.ShaderMaterial` (for unlit/stylized water in `art-water` & `art-lagoon`) and one `onBeforeCompile` hook on `MeshStandardMaterial` (for env-mapped glossy `gooM` / `pourM` in `art-goo`), both reading **two shared global uniform objects** by reference:

```js
// Shared global uniforms (mutated once in viewer.mjs; zero per-material loops)
export const FLUID_U = {
  uTime:  { value: 0 },   // 0.0 in static/proof mode; advances only when flow animation is enabled
  uNight: { value: 0 },   // 0.0 day, 1.0 night (synced inside viewer.mjs lighting())
}
```

**Fragment sketch (stylized 2-layer water with stepped specular bands — 2 texture fetches total):**
```glsl
uniform sampler2D uTile;       // T_WATER_TILE (256x256, RepeatWrapping)
uniform float uTime;           // 0.0 when static
uniform float uNight;          // 0..1
uniform vec3  uDeepCol;        // e.g. #1ba08f (lagoon) or #2f8fd0 (water corner)
uniform vec3  uShallowCol;     // e.g. #3fd4b4 or #52cce8
uniform vec3  uSpecCol;        // e.g. #e8fff9 (day) / #4fe6d4 (night)
uniform vec4  uFlow;           // xy = Layer A vel, zw = Layer B vel (e.g. .035, .02, -.025, .03)
uniform float uScale;          // world-UV repeat factor (e.g. 1.6)
varying vec2 vUv;              // world XZ scaled, or local UV for static strips

void main() {
  // Two counter-drifting, rotated UV layers with built-in non-zero phase offset (+0.37, +0.61)
  // so uTime == 0.0 ALREADY renders layered interference patterns in static/deferred mode.
  vec2 uvA = vUv * uScale + uFlow.xy * uTime;
  vec2 uvB = (mat2(0.8, -0.6, 0.6, 0.8) * vUv) * (uScale * 1.28) + vec2(0.37, 0.61) + uFlow.zw * uTime;

  vec3 sA = texture2D(uTile, uvA).rgb;
  vec3 sB = texture2D(uTile, uvB).rgb;

  // Dual-layer interference caustic + stepped 2-band specular (crisp arcade aesthetic, zero blur)
  float caustic = clamp(sA.r * 0.58 + sB.g * 0.58, 0.0, 1.0);
  float band1   = step(0.62, caustic);                  // wide bright aqua shimmer band
  float band2   = step(0.82, caustic * 0.7 + sA.b * 0.35); // crisp white/teal specular crest

  vec3 col = mix(uDeepCol, uShallowCol, 0.45 + 0.55 * caustic);
  col = mix(col, uSpecCol, band1 * 0.28 + band2 * 0.65);
  col += vec3(0.06, 0.22, 0.19) * uNight * (0.4 + 0.6 * band1); // folds night0 waterGlow into day mesh!
  gl_FragColor = vec4(col, 0.94);
}
```

**Goo variant (`gooSurfaceMat` & `gooM` `onBeforeCompile`):**
- Same 2-layer UV formula using `T_GOO_TILE` at slower viscous speeds (`uFlow = (0.0, -0.014, 0.008, -0.009)`).
- Quantizes the combined crest field into **2 hard specular bands**: an outer `#4fe6d4` teal sheen (`step(0.68, h)`) and an inner `#f2fbfb` chrome flash (`step(0.86, h)`), replacing hand-placed flat paint look on the trough slab & sump while letting `uNight` lift the teal crest intensity.
- **Static-compatible stepped UV strips fallback:** On narrow/non-scrolling surfaces (or if a reviewer disables shaders), vertex-baked stepped UV offsets on instanced foam/specular strips render the exact same 2-tone cel bands with plain `MeshBasicMaterial`.

#### C. Instanced Foam Strips & Stepped Specular Highlight Bands
- **`art-water.mjs`:**
  - Merge Splash Targets water quad (2 tris) + Puddlepuff oval disc (24 tris) into **1 static `BufferGeometry`** using `waterShaderMat` (**1 DC, 26 tris**).
  - Replace 4 basin edge `PlaneGeometry` strips + 1 gun collar + 1 oval shore + 7 ring collars + 17 crescent ripples (**30 unbatched DC**) with **3 `InstancedMesh` batches**:
    1. `foamStripIM` (unit 2-tri quad strip with `T_WATER_TILE.a` alpha cutout, 4 basin edges + optional specular highlight strips: **1 DC, 40 tris**).
    2. `foamRingIM` (shared 16-seg flat ring = 32 tris × 8 oval/float/planet collars: **1 DC, 256 tris**).
    3. `rippleArcIM` (shared 10-seg canonical crescent = 20 tris × 18 arcs: **1 DC, 360 tris**).
- **`art-lagoon.mjs`:**
  - Merge `lagoonCaustics` + `shelfCaustics` + night `lagoonWaterGlow` + `shelfWaterGlow` into **1 mesh (4 tris)** driven by `waterShaderMat` (`uNight` removes both night-only glow planes).
  - Fold `ripplePanelGlow` into `ripplePanel` (via `uNight`) and `nPool` into `lagoonLightPool` (via `uNight` + `T_RADIAL_MASK`), cutting **2 more night DC**.
  - Switch `foamStrip()` from 12-tri 3D `ctx.box` instances (`104 × 12 = 1,248 tris`) to **2-tri flat quad `InstancedMesh`** (`104 × 2 = 208 tris`, **-1,040 tris**), and swap 5 `band(lit)` rings (`5 × 576 = 2,880 tris`) to a **16-seg flat ring `InstancedMesh`** (`5 × 32 = 160 tris`, **-2,720 tris**).
- **`art-goo.mjs`:**
  - Batch all **82 black goo spheres** (`L259, 288–294, 234, 569–584`) into **1 `InstancedMesh`** with `SphereGeometry(1,12,8)` (`168 tris` vs `520 tris` -> **82 DC → 1 DC**, **42,640 → 13,776 tris**).
  - Merge all **12 black `ooze()` tubes** into **1 static `BufferGeometry`** (10-seg ring instead of 14 -> **5,208 → 3,720 tris**) sharing **1 `gooDoubleM`** (**12 DC → 1 DC**, **12 cloned mats → 1 mat**).
  - Merge trough slab + sump disc + specimen goo slab into **1 `gooSurfaceMat` mesh** (60 tris, **3 DC → 1 DC**).
  - Batch **6 landing ripple tori** (`L295`) into **1 `InstancedMesh`** sharing `TorusGeometry(1,.14,5,14)` (`140 tris` × 6 = 840 tris, **6 DC → 1 DC**).
  - Batch all **31 Asphalt Jelly pad spheres** (`L413–421`) into **1 `InstancedMesh`** with `setColorAt()` across the 5 hues + `SphereGeometry(1,12,8)` (**31 DC → 1 DC**, **5 mats → 1 mat**, **16,120 → 5,208 tris**).
  - Merge Galltank lime pour + beaker fill + meniscus collar + 2 rings into **2 meshes** (1 merged pour/meniscus + 1 instanced cap/splash: **8 DC → 2 DC**, **2,976 → 1,100 tris**).

---

### 3. Exact Before / After Estimates (`art-water`, `art-lagoon`, `art-goo`)

#### Subsystem Comparison (Water, Foam, Caustics & Goo Surfaces Only)

| Module | Metric | Before (Verified) | After (Proposed) | Delta |
| :--- | :--- | ---: | ---: | ---: |
| **`art-water.mjs`** | Draw Calls | 31 | **4** | **-27 (-87.1%)** |
| *(Splash Targets + Puddlepuff water/foam)* | Triangles | 932 *(+12 inst box)* | **650** | **-282 (-30.3%)** |
| | Unique Geos / Mats | 27 / 3 | **4 / 3** | **-23 geos / 0 mats** |
| | Water Texture VRAM | 0 KiB | **0 KiB** *(shares `T_WATER_TILE`)* | +0 KiB |
| **`art-lagoon.mjs`** | Draw Calls | 11 *(9 opt + 2 inst)* | **6** *(4 opt + 2 inst)* | **-5 (-45.5%)** |
| *(Lagoon/shelf caustics, panel, pool, foam)* | Triangles | 4,152 | **384** | **-3,768 (-90.8%)** |
| | Unique Geos / Mats | 11 / 7 | **6 / 5** | **-5 geos / -2 mats** |
| | Water Texture VRAM | 4,693 KiB *(3 canvases)* | **427 KiB** *(`256²` + `128²`)* | **-4,266 KiB (-90.9%)** |
| **`art-goo.mjs`** | Draw Calls | 142 | **7** | **-135 (-95.1%)** |
| *(Nightsilk, strands, sump, Jelly, Galltank)* | Triangles | 68,808 | **24,704** | **-44,104 (-64.1%)** |
| | Unique Geos / Mats | 25 / 22 | **7 / 6** | **-18 geos / -16 mats** |
| | Goo Texture VRAM | 288 KiB *(`96²×6` cube)* | **459 KiB** *(cube + `256×128`)* | +171 KiB |
| **N29 COMBINED SUBSYSTEM** | **Draw Calls** | **184** | **17** | **-167 (-90.8%)** |
| | **Triangles** | **73,892** | **25,738** | **-48,154 (-65.2%)** |
| | **Texture VRAM** | **4,981 KiB (4.86 MiB)** | **885 KiB (0.86 MiB)** | **-4,096 KiB (-82.2%)** |
| **FULL 3 MODULES TOTAL** | **Draw Calls / Tris** | **320 DC / 237,719 tris** | **153 DC / 189,565 tris** | **-167 DC (-52.2%) / -48,154 tris (-20.3%)** |

#### Shader Uniform & Program Budget (Total Across All 3 Modules)
- **Custom Shader Programs:** **3 compiled programs** (`waterSurface`, `waterOpticalPanel`, `gooSurfaceOnBeforeCompile`) — negligible compile cost (<4 ms on SwiftShader).
- **Per-Frame Dynamic Uniforms:** **2 shared floats total** (`FLUID_U.uTime`, `FLUID_U.uNight`), updated once per tick in `viewer.mjs` (0 per-mesh uniform uploads).
- **Static Material Uniforms (set once at build):** `uTile` (1 sampler), `uMask` (1 sampler, lagoon only), `uDeepCol` (`vec3`), `uShallowCol` (`vec3`), `uSpecCol` (`vec3`), `uFlow` (`vec4`), `uScale` (`float`) = **~16 scalar floats + 1–2 texture units per material** (well under WebGL2's minimum 16 fragment texture units & 1024 uniform components).

---

### 4. Honest Note on `viewer.mjs` Deferred Redraw (`dirty = true`) & Clean Gating

In `docs/plans/park/spring-arcade/viewer.mjs`:
- `tick(t)` (`L297–308`) runs on `requestAnimationFrame`, **but only calls `draw()` when `dirty === true`** (`L306`). When the user isn't moving or toggling UI, GPU work is **0 draws/sec**.
- `proof.mjs` (`L39–40`) drives headless SwiftShader renders via synchronous `study.choose(id)` + `study.settings(night, gray, cart)` (`viewer.mjs:362`).

**Why naive continuous UV scrolling breaks this architecture:**
1. Setting `dirty = true` unconditionally in `tick()` turns an idle offline study viewer into a 60 FPS GPU/CPU burn (and slows software WebGL / laptops).
2. Unbounded `uTime` makes `proof.mjs` visual regression screenshots non-deterministic across runs.

**Clean gating design (3 rules):**
1. **Static-by-default determinism:** Default `animate = false` and `FLUID_U.uTime.value = 0`. Because Layer A and Layer B carry baked spatial phase/rotation offsets (`+0.37, +0.61`, 37° rotation) and stepped specular thresholds, **static deferred frames and `proof.mjs` renders display the full layered caustic & goo-sheen upgrade at zero idle cost**.
2. **Visibility-scoped, rate-capped animation opt-in:** Expose a toolbar toggle (`Flow` button) / URL flag (`?anim=1`) / `study.animate(on)` that advances `FLUID_U.uTime` inside `tick(t)` **only when**:
   - `animate && !document.hidden`
   - At least one fluid group (`water0`, `lagoon0`, `goo0`) is currently `.visible === true` (already computed by `show()` at `viewer.mjs:191–199` — zero cost when viewing Attic/Loop/Underway/Grin!).
   - Throttled to **24 Hz** (`if (t - lastFlow >= 41.6) { FLUID_U.uTime.value += dt; dirty = true; }`) — matches the stepped cel-shaded water aesthetic while cutting frame rate cost by **60%** vs. 60 Hz.
3. **Deterministic proof hook:** Inside `study.settings(n, g, c)` (`viewer.mjs:362`), pin `FLUID_U.uTime.value = 0` and sync `FLUID_U.uNight.value = night ? 1 : 0` before calling `draw()`.

---

## N30 — Repeating-Mesh Geometry Sharing Audit: Pantry Row (`art-products.mjs` + `art-snacks.mjs`)

### 1. Target Aisle & Exact Current Allocation Inventory

**Department audited:** **Pantry Row** (`L4`, Loop Level 1, `x -26.4..-18.0`, `z 12.4..19.0`, `details1` group) — built by `docs/plans/park/spring-arcade/art-products.mjs` (drinks coolers, Chromabyte, Quantum Cookies, Mintkind, Solarchew, Sunpogo, Sporesip, SipZip) and `art-snacks.mjs` (Zoomchews, Void Snacks, Thrum, Curl Crop, Spark Twist).

**Exact Three.js `0.187.0` runtime allocation count:**

| Allocation Category | Constructor / Batch | Draw Calls | Instances / Meshes | Unique Geos | Unique Mats | Triangles | Notes |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | :--- |
| **Unbatched `new T.Mesh`** | `new T.PlaneGeometry` | 73 | 73 meshes | 73 | 58 | 146 | 36 `ctx.sign()`, 10 Zoomchews wrappers, 4 Quantum faces, 19 canvas plates, 4 PNG faces |
| | `new T.TorusGeometry` | 21 | 21 meshes | 21 | 21 | 3,648 | 20 `art-snacks.mjs:48` `ring()` calls + 1 `art-products.mjs:339` ring |
| | `new T.TubeGeometry` | 13 | 13 meshes | 13 | 13 | 14,630 | 9 Quantum Cookie spirals (12,950t!) + 4 Zoomchews jaw tubes (1,680t) via `ctx.tube()` |
| | `new T.CylinderGeometry` | 4 | 4 meshes | 4 | 3 | 116 | `art-snacks.mjs:327,346,347,397` (Curl Crop & Spark Twist glass jars + paper wraps) |
| | `new T.BoxGeometry` | 0 | 0 meshes | 0 | 0 | 0 | *All boxes already routed through `ctx.put('box')` InstancedMesh* |
| | *Subtotal Unbatched* | **111** | **111 meshes** | **111** | **95** | **18,540** | **83.5% of Pantry Row draw calls** |
| **`THREE.InstancedMesh`** | `details1/seed` (`std`+`lit`) | 2 | 685 inst | 1 | 2 | 241,120 | `SphereGeometry(1,16,12)` = **352 tris/inst** (`vial`: 324, `sunCan`: 136, other: 225) |
| | `details1/post` (`std`+`lit`) | 2 | 1,645 inst | 1 | 2 | 78,960 | `CylinderGeometry(1,1,1,12)` = 48 tris/inst (`sunCan`: 340, `vial`: 324, `capsule`: 216, `cooler`: 190) |
| | `details1/band` (`std`+`lit`) | 2 | 62 inst | 1 | 2 | 35,712 | `TorusGeometry(1,.034,6,48)` = **576 tris/inst** (`foilCandy`: 60 `std` = 34,560t!) |
| | `details1/dome` (`std`+`lit`) | 2 | 104 inst | 1 | 2 | 28,080 | `SphereGeometry(1,18,8,half)` = **270 tris/inst** (`vial`: 81 = 21,870t) |
| | `curlcrop` custom `InstancedMesh` | 1 | 150 inst | 1 | 1 | 12,000 | `art-snacks.mjs:332` `TorusGeometry(.05,.021,5,8,4.7)` = 80 tris/inst *(good reference pattern!)* |
| | Other `ctx.put` (`box`,`round`,`stone`,`spire`,`flute`,`tri`,`half`) | 13 | 1,100 inst | 7 | *(shared)* | 22,588 | `box` 647 (7,764t), `round` 105 (8,400t), `stone` 208 (4,160t), `spire` 72 (1,152t), `flute` 16 (576t), `tri` 49 (392t), `half` 3 (144t) |
| | *Subtotal Instanced* | **22** | **3,746 inst** | **12** | **3** | **418,460** | **95.8% of Pantry Row triangles** |
| **PANTRY ROW TOTAL** | **All Meshes** | **133** | **3,857 objs** | **123** | **98** | **437,000** | **46 textures (12.71 MiB Canvas + 6 PNGs)** |

*(Cross-park spot check: Pantry Row's leak profile is dominated by unbatched `PlaneGeometry`/`TorusGeometry`/`TubeGeometry` draw calls plus over-tessellated `InstancedMesh` stock props. For the complementary raw `BoxGeometry`/`CylinderGeometry` leak pattern elsewhere in the park, see `art-art3.mjs`: 256 unbatched `new T.Mesh` including **82 `BoxGeometry` [66 unique]**, **75 `ExtrudeGeometry`**, and **34 `CylinderGeometry`**.)*

---

### 2. Top 5 Highest-Leverage Optimization Wins (Ranked)

| Rank | Optimization Target & Code Locations | Current (DC / Tris / uGeo / uMat) | Proposed (DC / Tris / uGeo / uMat) | Net Savings |
| :---: | :--- | :--- | :--- | :--- |
| **#1** | **Atlas Pantry Row signs + batch repeated `PlaneGeometry` wrappers & plates**<br>`art-products.mjs:39,47,52,564,804`; `art-snacks.mjs:42,56,210,235,251–255,357–360`<br>• Pack **36 `ctx.sign()`** `512×112` canvases into **1 runtime `1024×1024` sign atlas** + 1 merged `BufferGeometry` (`36 → 1 DC`, **10.50 → 5.33 MiB** VRAM).<br>• Merge **10 Zoomchews wrappers** (already on 1 `zoomWrappers` atlas PNG!) into **1 static `BufferGeometry` + 1 mat** (`10 → 1 DC`).<br>• Instance **4 Quantum Cookies faces** on 1 unit `Plane(1,1)` + 1 mat (`4 → 1 DC`).<br>• Instance **12 repeated canvas plates** (7 Void Snacks logos, 3 Curl Crop seals, 2 banners) into 3 `InstancedMesh`es (`12 → 3 DC`), and share 1 unit `Plane(1,1)` across the remaining 11 unique plates/PNGs. | **73 DC**<br>146 tris<br>73 uGeo / 58 uMat<br>10.50 MiB signs | **17 DC**<br>146 tris<br>3 uGeo / 17 uMat<br>5.33 MiB signs | **-56 DC (-76.7%)**<br>0 tris<br>**-70 uGeo / -41 uMat**<br>**-5.17 MiB VRAM** |
| **#2** | **Replace high-poly `vial()` (81×) & `sunCan()` (56×) sub-cm `seed`/`dome` clusters with 2 shared low-poly product `InstancedMesh`es**<br>`art-products.mjs:701–741`<br>• Currently 81 Sporesip vials emit **324 `seed` (352t) + 81 `dome` (270t) + 324 `post` + 81 `box` = 152,442 tris** (sub-4 mm cloud blobs on 26 mm vials!).<br>• 56 Sunpogo cans emit **136 `seed` + 340 `post` + 56 `box` + 56 `stone` = 65,984 tris**.<br>• Build **1 merged low-poly Vial `BufferGeometry`** (8-seg cyl + cap + decal strip = **88 tris**) × 81 inst (**7,128 tris**) and **1 merged low-poly Can `BufferGeometry`** (10-seg cyl + rims = **64 tris**) × 56 inst (**3,584 tris**) with vertex-color or per-instance tinting. | *(in shared `ctx.put`)*<br>**218,426 tris**<br>(1,401 inst) | **+2 DC**<br>**10,712 tris**<br>+2 uGeo / +2 uMat<br>(137 inst) | **+2 DC**<br>**-207,714 tris (-95.1%)**<br>*(47.5% of entire aisle!)* |
| **#3** | **Instance `art-snacks` `ring()` tori + replace `foilCandy` `band` crimps**<br>`art-snacks.mjs:47–52` (`ring()`), `art-snacks.mjs:259` (`foilCandy`)<br>• Replace **20 unbatched `new T.TorusGeometry` + 20 `MeshStandardMaterial`** snack rings/curls (`3,360 tris`) with **2 `InstancedMesh`es** (1 closed `5×10` ring + 1 open `5×8` curl arc, matching `curlcrop` `L332`: `1,760 tris`, **20 → 2 DC**).<br>• Replace **60 `foilCandy` `band` instances** (`576 tris` each = **34,560 tris**, the *only* consumer of `details1/band(std)`!) with `ctx.put('post')` collar rings (`48 tris` × 60 = **2,880 tris**), deleting the entire `details1/band(std)` batch (**-1 DC**). | **21 DC** *(20 mesh + 1 `band(std)`)*<br>**37,920 tris**<br>20 uGeo / 20 uMat | **2 DC**<br>**4,640 tris**<br>2 uGeo / 2 uMat | **-19 DC (-90.5%)**<br>**-33,280 tris (-87.8%)**<br>**-18 uGeo / -18 uMat** |
| **#4** | **Share 1 canonical cookie-spiral `TubeGeometry` + merge Zoomchews jaw tubes**<br>`art-products.mjs:571,609,614,622,646`; `art-snacks.mjs:285–286`; `model.mjs:34–40`<br>• 9 Quantum Cookie spirals call `ctx.tube(..., smooth=true)`, generating `21×5 = 105` tubular segs × 7 radial = **~1,440 tris per 5 cm cookie** (**9 DC, 12,950 tris**). Share **1 canonical 2.2-turn spiral (`32×5 = 320 tris`)** across 2 `InstancedMesh`es (lit [3] + std [6] = **2,880 tris**, **9 → 2 DC**).<br>• Merge 4 identical `#8ee02a` Zoomchews jaw/lip/cheek `TubeGeometry`s (**4 DC, 1,680 tris**) into **1 static `BufferGeometry`** (`6` radial, half tubular segs = **980 tris**, **4 → 1 DC**). | **13 DC**<br>**14,630 tris**<br>13 uGeo / 13 uMat | **3 DC**<br>**3,860 tris**<br>2 uGeo / 3 uMat | **-10 DC (-76.9%)**<br>**-10,770 tris (-73.6%)**<br>**-11 uGeo / -10 uMat** |
| **#5** | **Downgrade remaining sub-3 cm `seed` spheres + share jar `CylinderGeometry`**<br>`art-products.mjs` & `art-snacks.mjs` (remaining 225 `seed` inst + 4 `CylinderGeometry`)<br>• Outside `vial`/`sunCan`, 225 small decorative `seed` spheres (cooler caps, sprinkles, Mintkind leaves, Thrum beads) burn **79,200 tris** (`352t` each). Swap ~180 sub-3 cm instances to `round` (`80t`) -> saves **48,960 tris** at 0 DC cost.<br>• Share 1 unit open `CylinderGeometry(1,1,1,14,1,true)` across Curl Crop & Spark Twist glass jars (`1 InstancedMesh`, per-instance color) and merge Curl Crop's 2 identical `wrapM` paper sleeves (`4 → 2 DC`). | **4 DC** *(cyl)* + shared `seed`<br>**79,316 tris**<br>4 uGeo / 3 uMat | **2 DC** *(cyl)* + shared `round`<br>**30,356 tris**<br>2 uGeo / 2 uMat | **-2 DC (-50.0% cyl)**<br>**-48,960 tris (-61.7%)**<br>**-2 uGeo / -1 uMat** |

---

### 3. Pantry Row Combined Before / After Rollup

| Metric | Current (Audited) | After Top 5 Wins | Total Reduction |
| :--- | ---: | ---: | ---: |
| **Draw Calls** | **133** *(22 Inst + 111 Mesh)* | **48** *(29 Inst + 19 Mesh)* | **-85 DC (-63.9%)** |
| **Triangles** | **437,000** *(418,460 Inst + 18,540 Mesh)* | **136,276** | **-300,724 tris (-68.8%)** |
| **Unique `BufferGeometry`s** | **123** | **24** | **-99 geos (-80.5%)** |
| **Unique `Material`s** | **98** | **30** | **-68 mats (-69.4%)** |
| **Sign `CanvasTexture` VRAM** | **10.50 MiB** *(36 × 512×112)* | **5.33 MiB** *(1 × 1024×1024)* | **-5.17 MiB (-49.2%)** |

---

### 4. Implementation Order (When Ready for Wave 3 Code)

1. **Zero-risk infrastructure first:** Add `FLUID_U` + gated 24 Hz `animate` toggle to `viewer.mjs` (pinning `uTime = 0` in `study.settings()` so `proof.mjs` stays 100% deterministic) and a tiny `mergeGeos` / unit-`PlaneGeometry` helper in `model.mjs`.
2. **N29 highest draw-call win first:** Apply `art-goo.mjs` instancing & `ooze()` merge (**-135 DC / -44,104 tris**), then `art-water.mjs` foam/ripple instancing (**-27 DC**), then `art-lagoon.mjs` shared dual-UV shader + radial mask (**-4.2 MiB VRAM / -5 DC**).
3. **N30 highest leverage first:** Land Win #1 (sign atlas + Zoomchews/Quantum/plate batching: **-56 DC**) and Win #2 (`vial`/`sunCan` low-poly instancing: **-207,714 tris**), followed by Wins #3–#5 (**-31 DC / -93,010 tris**).
