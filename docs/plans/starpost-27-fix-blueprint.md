# Issue #27 Pre-Refactor Engineering Blueprint & Regression Test Spec

**Status:** Planning-only blueprint (zero runtime edits on this branch) · **Base:** `main` (`6026f1be`) + accepted `#30` diagnosis (`b4495674`, [diagnosis](starpost-price-selection-diagnosis.md), [TSV map](starpost-price-selection-map.tsv)) + `#15 revised.md` (`28d407c8`).

---

## 1. Root-Cause Pinpointing (Exact Files & Lines on `main`)

1. **`39 mm` ticket-to-stock depth parallax (`R1–R7`):**
   - `art-source/shelf-atlas/display-lab/floor/chill-live.js:71–72` renders price tickets on the rail lip at local **`v = 0.289 m`** (`y = s.base - 0.016`, `w = 0.140`, `h = 0.024`).
   - `art-source/shelf-atlas/display-lab/floor/post-stock.js:22, 27–33` pins the single picking plane at **`front = 0.250 m`** (`39 mm` behind tickets) and extends dry slots `19.5 mm` below deck (`h: base + .093, height: .225`).
   - `art-source/shelf-atlas/display-lab/floor/shop.js:82–86` projects rays onto `bank.front` only, dropping standing rays by `Δh ≈ -24.4 mm` (top row → bottom neighbor) or `-34.4 mm` (bottom row → miss / `0.1°` `moons` knife-edge).
2. **Symmetric oblique spillover (`R10` mirror), shared-seam bias (`R8`) & close-range rail punch-through:**
   - `shop.js:82, 86` adds horizontal parallax `Δu = -0.039 × tan(angle)` (spilling right edges right at `chill.stop` and left edges left at right-side mirror `(-9.19, 12.6662)`).
   - `shop.js:91` applies radial forgiveness `miss <= 0.018 + d * 0.009` (`27–28 mm` at `d ≈ 1.0–1.15 m`, **13× wider** than the `2 mm` dry inter-column gap), producing `9/12` shared-seam buys.
   - **Close-range rail punch-through (newly caught in Node sweep):** At `d = 0.40–0.70 m` (standing `1.65 m`), rays aimed at the opaque brass shelf rail (`chill-feature.js:47`) between two top-row tickets drop `≥ 35 mm` across the `39 mm` gap and pierce through the shelf board into bottom-row stock (**`24/216` seam buys** unless near-plane rail occlusion is checked).
3. **`6` recessed-pouch `Crescents → Rings` wrong picks (`#15 revised.md`):**
   - `art-source/shelf-atlas/display-lab/floor/post-packs.js:62–63, 125` hides `order >= count` while placing `n = 2` in front (`z = 0.227`) and `n = 0` recessed **`138 mm`** (`z = 0.089`), causing standing downward rays at the last pouch to pierce `front = 0.250` `+75..+146 mm` higher into the upper tier (`6/288` `Crescents → Rings` in `#15 revised.md`, `3/126` `crisps → cookies/ribbons` on live Star Post).
4. **`#study.hidden` stale `.prompt span` text on miss:**
   - `art-source/shelf-atlas/display-lab/floor/inspect.js:170–176, 270–277` sets `ui.hidden = !target` without clearing `.prompt span` or `.touch-scan` in `close()` or the `else` branch of `frame()`. (`shop-view.js` requires **zero edits** once `shopTarget()` resolves the right ID.)

---

## 2. Minimal Line-by-Line Refactor Blueprint (~35 Net Lines · 5 Files · 0 New Draws/Textures)

All 50+ non-`strict` / non-`ticket` banks in `floor/` remain bit-for-bit unchanged.

### 2.1 `art-source/shelf-atlas/display-lab/floor/post-stock.js`
Export shared `ticket` geometry (single source of truth for mesh & picking), bound stock strictly above deck (`[base, base + .206]` dry, `[base, base + .204]` cold), add per-slot `ticket` rects at `v = 0.289`, set `strict: true`, and declare the two opaque shelf rails at `v = 0.289` (`14` slots preserved 1-to-1 for `post-packs.js`, `chill-live.js`, `product-guide.js`, and `post-shop.test.mjs`):

```js
// After L22 (export const rows = [.8, 1.053]):
export const ticket={front:.289,offset:-.016,w:.14,height:.024}

// Replace L27-33:
  if(tile<8){
    const u=.342+((tile%4)-1.5)*.159,base=rows[tile<4?1:0]
    slots.push({id,u,base,w:.157,h:base+.103,height:.206,
      ticket:{front:ticket.front,h:base+ticket.offset,w:ticket.w,height:ticket.height}})
  }else{
    for(const base of rows)slots.push({id,u:-.342+(tile-9)*.208,base,w:.207,h:base+.102,height:.204,
      ticket:{front:ticket.front,h:base+ticket.offset,w:ticket.w,height:ticket.height}})
  }
}
const rails=rows.map(base=>({front:ticket.front,u:0,w:1.38,h:base-.015,height:.032}))
export const starPost={...cooler,reach:2.12,front:.25,strict:true,rails,slots}
```

### 2.2 `art-source/shelf-atlas/display-lab/floor/chill-live.js`
- `L9`: `import {assortment,starPost,ticket} from './post-stock.js'`
- `L72`: `panel(s.u,s.base+ticket.offset,ticket.front,ticket.w,ticket.height,x+2,y+2,504,80)`

### 2.3 `art-source/shelf-atlas/display-lab/floor/shop.js` (`L81–94` inside `shopTarget`)
Support optional `bank.strict` (`miss === 0`), optional near-plane `bank.rails` occlusion, and optional `slot.ticket` evaluated on its own depth (`t.front`), winning by nearer distance `p.d` (keeping `shelfPitch()` locked on the ticket across standing↔cart toggles):

```js
  const c=Math.cos(bank.yaw),s=Math.sin(bank.yaw)
  const angle=player.yaw-bank.yaw,cos=Math.cos(angle)
  if(cos<.45)continue
  const sin=Math.sin(angle),tan=Math.tan(player.pitch),strict=!!bank.strict
  const plane=front=>{
    const depth=x*s+z*c-front
    if(depth<.04)return
    const d=depth/cos
    if(d>bank.reach)return
    return {d,u:x*c-z*s-sin*d,h:y+eye+tan*d}
  }
  let occlude=Infinity
  if(bank.rails)for(const r of bank.rails){
    const p=plane(r.front??bank.front)
    if(p&&Math.abs(p.u-r.u)<=r.w/2&&Math.abs(p.h-r.h)<=r.height/2)occlude=Math.min(occlude,p.d)
  }
  const test=(slot,front,ru,rh,rw,rheight)=>{
    const p=plane(front)
    if(!p||p.d>occlude+1e-6)return
    const dx=Math.max(0,Math.abs(p.u-ru)-rw/2)
    const dy=Math.max(0,Math.abs(p.h-rh)-rheight/2)
    const miss=Math.hypot(dx,dy)
    if(miss>(strict?0:.018+p.d*.009))return
    const score=miss*20+p.d
    if(!best||score<best.score)best={...slot,score,distance:p.d,bank}
  }
  for(const slot of bank.slots){
    test(slot,slot.front??bank.front,slot.u,slot.h,slot.w,slot.height)
    if(slot.ticket){
      const t=slot.ticket
      test(slot,t.front??bank.front,t.u??slot.u,t.h,t.w,t.height)
    }
  }
```

### 2.4 `art-source/shelf-atlas/display-lab/floor/post-packs.js` (`L125` — 1-Line Spring-Feed)
Drop rear pouches first (`order >= count`) so the active front pouch always stays flush at `z = 0.227` (front bulge `0.249–0.258 m`, `0 mm` setback):

```js
else{const depth=capacity-1-n;pouch(sheet,item,u,base,.089+depth*.069,.68+.16*depth)}
```

*(Note: `mints` at `L123` stacks vertically at `z = 0.200 - n*0.007` and `cans` at `L124` sit side-by-side at constant `z = 0.206`; keep `Mintkind` on a vertical/gravity stack and verify its final `54 mm` bottom-tin standing aim during refactor.)*

### 2.5 `art-source/shelf-atlas/display-lab/floor/inspect.js` (`L157, 173–175, 273–277`)
Cache `const promptText = ui.querySelector('.prompt span')`; clear `promptText.textContent = scan.textContent = ''` inside `close()` and in the `else` branch of `frame()` when `target` is falsy.

---

## 3. Read-Only Node Verification Matrix (Zero Wrong-Neighbor Purchases)

| Suite | Poses | Before (`6026f1be`) | After (Proposed `#27` Fix) | Wrong Buys |
| :--- | ---: | :--- | :--- | ---: |
| **`#30` Core TSV (`starpost-price-selection-map.tsv`)** | `92` | `47` correct · `18` wrong · `15` miss · `9` seam buys · `3` rejects | **`80/80` correct · `12/12` seam rejects** | **`0`** |
| **`#30` `R10` Right-Side Mirror (`(-9.19, 12.6662)`)** | `8` | `0` correct · `6` wrong · `2` miss | **`8/8` correct** (`4/4` standing, `4/4` cart) | **`0`** |
| **Close-Range Rail Occlusion (`d = 0.40–1.80 m`)** | `216` | *(Without `rails`: `24` seam buys @ `0.40–0.70 m`)* | **`216/216` seam rejects** | **`0`** |
| **Star Post Depleted Pouches (`count = 1`)** | `126` | `117` correct · `3` wrong · `6` miss | **`126/126` correct** (spring-fed flush) | **`0`** |
| **Cold Drinks (`petals`, `coil`, `stars` + 24 seams)** | `120` | — | **`96/96` correct · `24/24` seam rejects** | **`0`** |
| **`shelfPitch()` Standing↔Cart Invariance (14 slots)** | `112` | `28/28` stock | **`28/28` stock + `28/28` ticket + `56/56` `shelfPitch`** | **`0`** |
| **`#15 revised.md` 8-SKU `±2°` Grid (Flush / Recessed)** | `288` | Recessed: `276 / 6 wrong (Crescents→Rings) / 6 miss` | Flush: **`288 / 0 / 0`** (even recessed `138 mm`: `276 / 0 / 12`) | **`0`** |

- **`R1–R7` verified:** `R1→cookies`, `R2→rings`, `R3→rings`, `R4→crisps`, `R5→moons` across `[-0.3°, +0.3°]` (replacing the `0.1°` knife-edge), `R6→rings`, `R7→mints`.

---

## 4. Automated Refactor Regression Gate (`post-shop.test.mjs` + Chrome)

1. **`R1–R7` & 92-Pose Core Matrix:** Assert `80/80` intended SKU hits, `R5` `±0.3°` pitch margin, and `28/28` `shelfPitch()` standing↔cart preservation.
2. **`R8` Shared Seams + Close-Range Rail Occlusion:** Assert `12/12` dry seams, cold seams, and `d = 0.40–0.70 m` rail-seam rays all return `undefined`.
3. **`R10` Right-Side Mirror (`(-9.19, 12.6662)`):** Assert `8/8` left-edge poses select intended SKU.
4. **`R9` Sold-Out Non-Fallthrough & Basket Integrity (`shopView`):** Deplete `crisps` (`3→0`) while verifying `R1` stays `Take Quantum Cookies · $3`; deplete `cookies` (`3→0`) and verify `Sold out`, 4th scan blocked, `Backspace` undo + pay receipt + restock intact.
5. **`R11` Recessed-Pouch Prevention (`post-packs.js`):** Verify active front pouch `maxZ >= 0.248` at `count = 2, 1` for all `7` pouches and `0` wrong picks on `#15 revised.md`'s `288`-pose grid & literal `(0.65, 1.08, 1.65)` pose.
6. **`R12` `#study.hidden` Cleanup (`inspect.js`):** Verify `.prompt span` and `.touch-scan` clear to `''` on miss (`R8`) and `close()`.
7. **Post-Refactor Live Chrome Gate (`floor/?qa=1&visit=checkout`):** Re-run `92 + 8` poses asserting `88/88` intended buys, `12/12` clean empty-prompt misses, `0` wrong-neighbor buys, and `100%` `Backspace` undo pass.
