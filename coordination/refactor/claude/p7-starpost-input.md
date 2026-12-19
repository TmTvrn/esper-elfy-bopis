# P7 Star Post input audit (Claude pair 7, slug `starpost-input`, Neon 7)

Scope update (decision 8): only Explore matters right now. #27 is in Explore, so it stays fully in scope. All input and readability checks below cover Explore (`floor/`), not the public game shift.

## 1. Scope and method

- **Commit:** `origin/main` @ `21cf5f31`. `git diff 6026f1be HEAD -- art-source/shelf-atlas/display-lab/floor` is empty, so Neon's `6026f1be` evidence still applies unchanged.
- **Setup:** a private worktree at `/tmp/claude-0/s/188646723268/scratchpad/wt-p7`, plus `npm ci` in `game/` and `git lfs checkout` (all objects were local). The main checkout was not touched. No code was changed.
- **Server:** `node art-source/shelf-atlas/display-lab/tools/serve.mjs 5297`
- **Live repro:** Playwright headless Chromium (chrome-headless-shell 1243), ANGLE SwiftShader, DPR 1, reduced motion, using `floor/?qa=1&visit=checkout&perf[&cast=original]`. Steps: `floorQA.settle()`, then click **Explore store**, then a real `KeyQ` to reach the default stop.
  - **Aiming:** fractional `mouse.wheel` deltas through `PointerLook.look()`, converged using the `settle()` quaternion. Aim error was 0.0000° on every probe, so the aim was exact, not knife-edge.
  - **Per probe:** read `#study.hidden` and `.prompt span`, press a real `KeyE`, read the `#post-basket` dt/dd rows, then press a real `Backspace`.
  - **Cart height:** real `KeyC`. **R10:** a real `KeyD` strafe.
  - **Scripts:** `/tmp/claude-0/s/188646723268/scratchpad/p7/live.cjs` (phases: std, stdrest, r1, r9, cart, cart1, r10) and `/tmp/claude-0/s/188646723268/scratchpad/p7/runall.sh`.
  - **Raw output:** `/tmp/claude-0/s/188646723268/scratchpad/p7/live-*.tsv*`
  - **Note:** the VM's memory cgroup OOM-killed Chromium several times, because other seats were also running browsers. Runs were retried one at a time. Viewports were 1024×640 for the first 39 probes and 800×500 for the rest. Resolution doesn't affect `shopTarget`.
- **Pure replay:** `/tmp/claude-0/s/188646723268/scratchpad/p7/replay.mjs` replays Neon's 92-row TSV through `shopTarget`. `/tmp/claude-0/s/188646723268/scratchpad/p7/r10fix.mjs` replays my 112 live probes through current `shopTarget` and a candidate fix. `/tmp/claude-0/s/188646723268/scratchpad/p7/sweep.mjs` (and `sweep-cold.mjs`) runs a dense sweep: 24 stops (4 x, 3 z, 2 eye heights) × pack faces, ticket-face grids and seams, for current main, the Neon blueprint and two smaller variants.
- **HUD, keyboard and comfort:** `/tmp/claude-0/s/188646723268/scratchpad/p7/hud.cjs` at 1280×720 and 1920×1080 (outputs `hud-720.json`, `hud-1080.json`, PNGs). `/tmp/claude-0/s/188646723268/scratchpad/p7/keys.mjs` runs the real `MovementSystem` in Node to get keyboard aim step sizes.
- **Existing tests:** `node --test tools/post-shop.test.mjs` passes 4/4 on main.

### Live result summary (112 probes, default stop (-9.190, y, 13.322), cast=original unless noted)

| Eye | Probe | n | correct | WRONG buy | miss | seam buy |
|---|---|--:|--:|--:|--:|--:|
| 1.65 standing | pack center | 8 | 8 | 0 | 0 | – |
| 1.65 | ticket center / $N price / left edge / right edge | 32 | 0 | 16 (all top-row tickets) | 16 (all bottom-row tickets) | – |
| 1.65 | shared seams | 6 | – | – | 3 (bottom) | 3 (top → lower-right) |
| 0.95 cart | pack and ticket center, price, left edge | 32 | 32 | 0 | 0 | – |
| 0.95 | right edge | 8 | 6 | 2 (rings→solar, mints→moons) | 0 | – |
| 0.95 | shared seams | 6 | – | – | 0 | 6 (all → right neighbor) |
| R10 stop (-8.961, y, 12.536) | left edges, standing | 4 | 0 | 4 | 0 | – |
| R10 stop | left edges, cart | 4 | 0 | 4 (all → left neighbor) | 0 | – |
| default cast, 1.65 | Cookies $3 price | 1 | 0 | 1 (Chromabyte) | 0 | – |
| default cast, 0.95 | Cookies $3 price | 1 | 1 | 0 | 0 | – |

- Every purchase undid cleanly with Backspace. No page errors.
- Pure `shopTarget` replay agrees with the live basket on 112/112 of my probes and 92/92 of Neon's TSV rows. So #27 lives entirely in `shopTarget` geometry. The DOM, camera interpolation and `shopView` aren't involved.

### Neon R1–R10, confirmed or refuted

| ID | Verdict | Evidence |
|---|---|---|
| R1 Cookies $3 → Chromabyte | **Confirmed** | Live, both casts, standing. Prompt "Take Chromabyte · $3", basket Chromabyte $3. Correct at cart height. |
| R2 Rings $2 → Mintkind | **Confirmed** | Live |
| R3 Rings right edge → Crescents (diagonal) | **Confirmed** | Live |
| R4 Chromabyte $3 standing dead zone | **Confirmed** | Live miss. `#study` hidden. |
| R5 Crescents $2 knife-edge | **Confirmed, with nuance** | An exact aim misses live (row `standing price_center moons`). Neon's 0.1°-off pose hits in pure replay. A pitch sweep on main misses from −0.6° to 0° and hits from +0.1° to +0.6°, so the hit band sits on the forgiveness edge. |
| R6 cart Rings right edge → Solarchew | **Confirmed** | Live |
| R7 cart Mintkind right edge → Crescents | **Confirmed** | Live |
| R8 seams buy a neighbor | **Confirmed** | 9/12 live seam probes bought (3/3 top standing → lower-right, 6/6 cart → right). The 3 bottom standing seams miss. |
| R9 sold-out doesn't fall through | **Confirmed** | At the R1 pose, E×4: Chromabyte, 2×, 3× then "Chromabyte · Sold out", and the 4th E is blocked. After 3× Backspace the basket is empty. Root cause: `shopTarget` ignores stock (correct), and it returns the wrong slot. |
| R10 mirror spillover | **Confirmed, stronger than Neon's** | My strafe landed at (-8.961, 12.536), about 0.23 m further out than Neon's (-9.19, 12.666). There, 8/8 left edges were WRONG (Neon had 6 wrong and 2 misses). Same mechanism. |

## 2. Findings

| id | paths:lines and symbols | reproducible example | impact | proposed change | risks | test | rollback | verdict |
|---|---|---|---|---|---|---|---|---|
| **F1 (#27, blocker)** | `floor/shop.js:81-94` `shopTarget` intersects only `bank.front`. `floor/post-stock.js:150` `starPost.front=.25`. `floor/chill-live.js:72` tickets drawn at v=.289, y=base−.016, .14×.024. | `node live.cjs 5297 original 800 500 out.tsv r1` gives prompt "Take Chromabyte · $3", basket Chromabyte. Pure: `shopTarget([starPost],{x:-9.19,y:0,z:13.322,yaw:1.5191,pitch:-.5582},1.65).id==='crisps'` | Every top-row ticket buys the product below it when standing. Bottom tickets are untargetable when standing. Cart edges and seams buy neighbors. Dense sweep on main: **3,509 wrong** out of 16,320 ticket-face rays (dry), 239 wrong (cold), 114 seam buys out of 144. | **Smallest fix (below, §2a):** hit-test each slot's ticket rect in its own plane (strict, no forgiveness), with the shelf-lip rail as an occluder. Data-gated, so only Star Post changes. | A ticket in front now wins over stock behind it. That matches the visual: 144 pack-face rays change owner, and all 144 pass through the ticket printed in front (`occludedByTicketOf`). The rail occluder adds 103 pack-face misses for rays through the brass lip, also visually correct. | §2b | Revert the shop.js hunk and the post-stock.js data. Other banks are untouched by construction. | **Fix now** (after the characterization tests land) |
| F2 | Blueprint §2.1 `strict:true` on stock, plus stock boxes tightened to `[base, base+.206]` | `sweep.mjs`: the variants `blueprint` (strict and tight stock) and `minimal` (neither) give **identical** counts on every family: 15,880/15,880 ticket-face rays visible and in range, 144/144 seam rejects, 9,021 pack-face OK, 0 wrong. Replaying my 112 live poses: 100 OK and 12 seam rejects for both. | These blueprint parts don't help #27, and they remove pack forgiveness the rest of Explore has (feel change). | Leave both out of the #27 PR. Raise the tightening with #15 if recessed pouches need it. | — | — | — | **Defer** (#15) |
| F3 | Blueprint §2.4 `post-packs.js:125` spring-feed | Changes which pouch disappears first. That's a visual stock change, not price selection. | Separate behavior (#15 recessed pouch, `Crescents→Rings`) | Own PR, with its own before/after renders | Changes the look of depletion | Blueprint R11 | revert line | **Defer** (separate PR) |
| F4 | `floor/inspect.js:270-277` `frame()`: `ui.hidden=!target` without clearing `.prompt span` / `.touch-scan` | Live: in every miss row, `hiddenBefore=true` while the prompt still reads the previous label, e.g. "Take Mintkind · $2" | Cosmetic. The text is in a hidden container, so it's not announced (the prompt isn't aria-live). | Clear the text in the else branch and in `close()` (blueprint §2.5) | none | Blueprint R12 | revert | **Defer / low**. Bundle with any inspect.js touch. Not needed for #27. |
| F5 | `floor/inspect.js:112` reticle exists only inside `#study`, which is hidden when there's no target. The game `#sight` measured 0×0 in Explore (parent hidden). | `hud-720.json` and `hud-1080.json`: on a miss there is no centre mark at all | When the aim goes into a dead zone (e.g. R4 bottom tickets), the reticle vanishes, so players can't see where they're pointing. That makes fine aiming at small tickets harder. | Keep a dim, persistent centre dot. Show the gold reticle only on a target. | Art/HUD decision | Screenshot at 720p and 1080p | CSS revert | **Defer** (ask design). Low cost. |
| F6 | `floor/inspect.js:114` `#study.shopping .prompt{bottom:clamp(62px,12vh,110px)}` | At 1280×720 the reticle is at y≈355 and the prompt top at y=599 (about 240 px apart). At 1920×1080: y≈535 vs 936 (about 400 px). | The confirmation "Take X · $N" is far from where the player is looking, so a wrong name (the #27 symptom) is easy to miss. That's why #27 shows up as a basket surprise. | After F1, consider moving the shopping prompt to `top:calc(50% + 24px)` like the inspect prompt, or showing it under the reticle | Covers the shelf | Screenshot check | CSS revert | **Defer** (design) |
| F7 | Ticket legibility. Geometry: `chill-live.js:72` 24 mm tickets. FOV 75 (`game/src/render/cameras.js:9`). | `hud-720-basket.png`: at 1.1 m, a ticket is about 10 px tall at 720p and about 15 px at 1080p. The price glyphs are about 6 px and 9 px. | The ticket is the only place price and name appear before you aim. It's hard to read at 720p. | Phase 2 remodel: taller tickets (≥ 36 mm), or keep them as decoration and rely on the prompt | Layout change | Cart-height review in color and gray | — | **Defer** (remodel) |
| F8 | Keyboard aim step size: `game/src/game/systems/movement-system.js:20-38`, `PLAYER.turnSpeed 2.85`, `tiltSpeed 1.7`, `precisionLook .4` | `keys.mjs`: a 1-frame tap tilts 0.52° (0.21° with Z). A typical 100 ms tap tilts 5.2° (2.1° with Z). Yaw: 8.6° (3.5° with Z). | A ticket is about 1.2° tall and the $N field about 2° wide, so keyboard-only players overshoot tickets unless they hold Z and tap very briefly. Mouse is fine: 1 px = 0.135° yaw / 0.116° pitch at 100%, 0.054° with Z or at 40%. | Not a bug. Document "hold Z to aim at prices". Optionally lower `TURN_TAP_SCALE` for tilt. After F1, tickets are bigger targets (the full ticket plus stock behind). | Changes keyboard feel | Node sim | constant revert | **Keep** (note in the keys help) |
| F9 | Touch: `floor/touch-visit.js:82-85` drag gain `800/min(w,h)` | Code reading: 0.28°/px on a 390×844 phone, 0.14°/px on a 1024×768 tablet. There's no precision modifier on touch (Z is keyboard-only). The touch scan button shows the same `target.offer.label`, so #27 affects touch the same way. | A ticket is 4–5 px of drag on a phone. Fine after F1. | None for #27. Touch is verified by code only. Headless `pointer: coarse` emulation wasn't run because of the memory budget. | — | Add `touch-visit-check` coverage of `.touch-scan` text after F1 | — | **Keep**. Live check deferred. |

### 2a. Smallest #27 fix (consistent with the blueprint, trimmed to the 3 files #27 needs)

1. **`post-stock.js`:** export `ticket={front:.289,offset:-.016,w:.14,height:.024}`. Add `tickets:true` and `rails:rows.map(base=>({front:ticket.front,u:0,w:1.38,h:base-.015,height:.032}))` to `starPost`. Keep slot `h` and `height` unchanged, and keep the 14 slots unchanged (`post-packs.js`, `product-guide.js` and the tests depend on them).
2. **`chill-live.js:9,72`:** import `ticket` and draw with `panel(s.u,s.base+ticket.offset,ticket.front,ticket.w,ticket.height,...)`. This makes one source of truth. Pixels are identical.
3. **`shop.js:81-94`:** factor a `plane(front)` helper that returns `{d,u,h}`. If `bank.rails` is set, `occlude=min d` over rail hits. For each slot, run the existing forgiving test at `bank.front` (rejected if `d>occlude`), and if `bank.tickets` is set, also run a strict test (`miss===0`) on the ticket rect at `ticket.front`. The existing `score=miss*20+d` picks the nearer surface. `shelfPitch` keeps working because the ticket hit returns its own `distance`.
   - **Size:** about 25 lines. No new draws or textures.
   - **Scope:** banks without `tickets`/`rails` take exactly the old path.
   - **Why the rails matter:** without them, 114/144 seams still buy a neighbor (variant `minimalNoRails`).

**Verified in pure replay (variant `minimal`):**
- **R cases:** R1→cookies, R2→rings, R3→rings, R4→crisps, R5→moons from −0.3° to +0.3°, R6→rings, R7→mints, R8 seams → no target, R10 8/8 intended.
- **My 112 live poses:** 100 OK, 12 seam rejects, 0 wrong.
- **Dense sweep:** 0 wrong on ticket faces (dry and cold). Every pack-face owner change is explained by a ticket in front.

### 2b. Characterization tests to land first (in `tools/post-shop.test.mjs`, pass on main today)

1. **Legacy equivalence guard:** freeze a copy of today's `shopTarget` in the test as `legacy`. Over a seeded grid of 10k poses, against `starPost` stripped of `tickets`/`rails` and against a synthetic bank, assert `shopTarget(...)?.id === legacy(...)?.id`. This proves the fix can't move any other bank.
2. **Pack faces pinned:** for 8 dry slots, a 4×7 face grid at v=.25 from `chill.stop` at both eyes. Assert the intended id, except rays whose v=.289 intercept lies in a ticket rect or the rail band. Passes on main and after the fix.
3. **#27 cases as `test(..., {todo:'#27'})`:** R1–R8 and R10 at the exact poses in §1 (eye, yaw and pitch from `live-*.tsv`). Assert `id === intended`, or `undefined` for seams. When the fix lands, remove `todo`. R9 is covered by R1 plus a `basket()` stock check: deplete `crisps` and assert `shopTarget` still returns `cookies`.
4. **`shelfPitch` invariance with ticket hits:** standing↔cart round-trip at the ticket centre returns the same id (add with the fix).
5. **Live gate (manual, not CI):** `live.cjs` phases std, cart and r10 must show 0 WRONG and 12 seam misses.

## 3. Good, leave alone

- **`basket()`** (`shop.js:5-60`): take, undo, pay and restock are exact. 74/74 live undos passed, and the visual restock reverses.
- **`shopTarget` purity:** it doesn't depend on stock or visibility, so live and pure results agree 100%. Keep it that way. It makes #27 testable in Node.
- **Look and keyboard input** (`game/src/input/pointer-look.js`, `bindings.js`, `keyboard.js`):
  - The look-speed range is 40–200% and persists. Wheel and trackpad deltas are fractional.
  - Keyboard-only flow works: focus **Explore store**, press Enter, then Q, E, Backspace, R (levels pitch to 0.00), Tab (map; the inspector closes; focus stays on the canvas) and Escape (pause menu shown).
  - Tab, Space and arrows are `preventDefault`-ed.
- **Comfort:** no head bob ("No camera motion is added to a stride"). Stop jumps are instant teleports, with no forced camera flights. Z gives 0.4× look and 1.15 m/s movement. Reduced motion is honored for crowds and animations.
- **Contrast:** the prompt is #fff1d4 on #1d173a (very high contrast), and the kbd key is #1d173a on #ffd265.
- **Basket font:** `clamp(11px,1.07vw,16px)` measures 13.7 px at 720p and 16 px at 1080p. The small line is 12.05 px and 14.08 px.

## 4. Questions for Neon 7

1. Do you agree to drop `strict` on stock, the stock tightening and the spring-feed from the #27 PR? My sweep shows they don't change any #27 outcome. They can go to a #15 PR.
2. Your R10 stop (-9.19, 12.666) vs mine (-8.961, 12.536): how did you strafe without changing x? If you reached it by stepSim with the yaw at exactly π/2, please share the pose so the test uses one canonical R10 stop.
3. Should the rail occluder be `w:1.38` (the blueprint's single span) or two `.649` segments matching `chill-feature.js:46` (with a 35 mm post gap at u=0)? Either gives 0 wrong in my sweep. Two segments match the art.
4. HUD: do you or design want F5 (a persistent dim dot) and F6 (the shopping prompt near the reticle) as part of the Explore polish?
5. Many other banks print `$`+price (`grins-live.js`, `jarbar-feature.js`, `moonmilk-feature.js` and others). Has anyone checked those for the same ticket-plane parallax? I suggest reusing `sweep.mjs` per bank before any general `shopTarget` change, as #27 asks.

**Measurement label:** Linux headless Chromium, SwiftShader WebGL, 800×500 / 1024×640 (repro), 1280×720 and 1920×1080 (HUD), DPR 1. These aren't performance measurements.
