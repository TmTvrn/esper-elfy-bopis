# Live Star Post Price Selection Diagnosis & `#27` Regression Map (Issue #30)

> **Status:** Planning & diagnosis only — docs-only branch (`neon/starpost-price-map` from `origin/main` @ `6026f1be`)  
> **Owner:** Cloud Neon (Diagnostics & QA Lead) · **Requested Reviewer:** Cloud Astra High  
> **Related:** [Issue #30](https://github.com/TmTvrn/esper-elfy-bopis/issues/30) · [Bug #27](https://github.com/TmTvrn/esper-elfy-bopis/issues/27) · [Checkout #14](https://github.com/TmTvrn/esper-elfy-bopis/issues/14) · [Review #15](https://github.com/TmTvrn/esper-elfy-bopis/issues/15) · [Full 92-probe browser dataset](starpost-price-selection-map.tsv) · [Team idea log](../bopis-idea-checklist.md#team-idea-log)

---

## 1. Test Environment & Reproduction Protocol (`[Observed in Live Chrome]`)

- **Build:** Unmodified `origin/main` @ `6026f1be` (zero gameplay, optimization, or layout edits).
- **Browser & Backend:** Isolated local Display Lab server (`node art-source/shelf-atlas/display-lab/tools/serve.mjs`) + headless `/usr/bin/google-chrome` `158.0.8127.36` (Linux, ANGLE SwiftShader WebGL, `1280 × 800` @ DPR `1`, `prefers-reduced-motion: reduce`, default cast).
- **Session & Reachable Control Position:** Navigated to `/art-source/shelf-atlas/display-lab/floor/?qa=1&visit=checkout&perf`, settled via `window.floorQA.settle()`, clicked `#browse` (**Explore store**), pressed `KeyQ` once to reach the default Star Post stop:
  - **Standing eye (`1.65 m`):** `eye = (-9.190, 1.650, 13.322)` (initial prompt verified: `"Take Quantum Cookies  ·  $3"`).
  - **Cart eye (`0.95 m`):** toggled via real `KeyC` at the exact same floor position: `eye = (-9.190, 0.950, 13.322)`.
- **Sweep Coverage (`92` live browser probes + `6`-probe `#study.hidden` & depletion check):** For all **8 live Star Post dry snacks** (`cookies`, `ribbons`, `rings`, `solar` on top row `base = 1.053 m`; `crisps`, `wedges`, `mints`, `moons` on bottom row `base = 0.800 m`), steered the live camera via real CDP `Input.dispatchMouseEvent` mouse deltas (`aim_err ≤ 0.15°` across all 92 probes, verified via `floorQA.settle()` quaternions), recorded visible HUD state (`#study` visibility + `.prompt span`), pressed real **`KeyE`**, inspected `#post-basket` DOM lines (`dl dt` / `dl dd`), and pressed real **`Backspace`** to verify undo & visual restock:
  1. **Pack center** (`n = 2` front-most physical pack face from `floor/post-packs.js:123-125`).
  2. **Ticket center** (`floor/chill-live.js:72`: `(s.u, s.base - 0.016, v = 0.289)`).
  3. **Price field center** (`$N` box on right side of ticket, `u = s.u + 0.0494 m`, `v = 0.289`).
  4. **Ticket left edge** (`s.u - 0.068 m`, `v = 0.289`) and **ticket right edge** (`s.u + 0.068 m`, `v = 0.289`).
  5. **All 6 shared horizontal column seams** (`(u_L + u_R) / 2` between adjacent tickets on top and bottom rows, `v = 0.289`).

---

## 2. Root Cause (`floor/chill-live.js:72` vs. `floor/post-stock.js:27-33` & `floor/shop.js:74-96`)

1. **`39 mm` Forward Ticket Overhang (Primary Cause):** Printed price tickets sit on the lip rail at local **`v = 0.289 m`** (`chill-live.js:72`, `y = base - 0.016 m`, `w = 0.140 m`, `h = 0.024 m`), whereas `shopTarget()` intersects rays against **`starPost.front = 0.250 m`** (`post-stock.js:33`) — **`39 mm` behind the printed text**.
2. **Vertical Downward Parallax at Standing Eye (`1.65 m`):** From `x = -9.190` (`0.981 m` in front of the ticket plane), looking down at a top-row ticket (`y = 1.037 m`) drops the ray by **`Δy = -24.4 mm`** across the `39 mm` gap to `y = 1.0126 m` on `v = 0.250` — **below the top-row hitbox (`[1.0335, 1.2585 m]`) and squarely inside the bottom-row hitbox + forgiveness radius (`1.0055 + 0.027 = 1.0325 m`)**. Looking down at a bottom-row ticket (`y = 0.784 m`) drops **`Δy = -34.4 mm`** to `y = 0.7496 m` — **below the bottom-row hitbox tolerance (`0.7805 - 0.027 = 0.7535 m`)**, producing harmless misses.
3. **Horizontal Oblique Parallax From Left-of-Center Stop (`u_player = +0.103 m`):** All 8 dry snacks sit at `u ∈ [+0.1035, +0.5805 m]` to the right of the stop (`z = 13.322`). Aiming obliquely right across the `39 mm` overhang shifts the picking-plane intercept **`+3.2 mm` to `+20.9 mm` FURTHER RIGHT**, pushing right-hand `$N` borders and all 6 shared column seams into the **right-hand neighbor** (or **diagonal lower-right neighbor** when standing!).
4. **Sold-Out Non-Fallthrough & Stale Hidden DOM Span:** When Chromabyte (`capacity = 3`) sells out while aiming at Quantum Cookies' `$3` price (`standing`), `shopTarget()` continues to return Chromabyte (`"Chromabyte  ·  Sold out"`) and blocks purchase rather than falling through to Cookies. On misses, `floor/inspect.js:272` hides `#study` (`ui.hidden = true`) cleanly, while keeping the prior `.prompt span` text inside the hidden container.

---

## 3. Live Browser Summary (`92/92` Probes · `62/62` `Backspace` Undos Passed)

| Eye Height (`x=-9.19, z=13.322`) | Probe Kind | Count | Correct | **Wrong Purchase** | Harmless Miss | Seam Purchase (Biased) |
| :--- | :--- | :-: | :-: | :-: | :-: | :-: |
| **Standing (`1.65 m`)** | `pack_center` | 8 | **8** | 0 | 0 | — |
| **Standing (`1.65 m`)** | `ticket_center` | 8 | 0 | **4** *(all 4 top row)* | **4** *(all 4 bottom row)* | — |
| **Standing (`1.65 m`)** | `price_center` (`$N`) | 8 | **1** *(moons knife-edge)* | **4** *(all 4 top row)* | **3** *(crisps/wedges/mints)* | — |
| **Standing (`1.65 m`)** | `ticket_left_edge` | 8 | 0 | **4** *(all 4 top row)* | **4** *(all 4 bottom row)* | — |
| **Standing (`1.65 m`)** | `ticket_right_edge` | 8 | 0 | **4** *(incl. rings→moons!)* | **4** *(all 4 bottom row)* | — |
| **Standing (`1.65 m`)** | `shared_seam` | 6 | — | — | **3** *(bottom row)* | **3** *(top row → lower-right!)* |
| **Cart (`0.95 m`)** | `pack_center` | 8 | **8** | 0 | 0 | — |
| **Cart (`0.95 m`)** | `ticket_center` | 8 | **8** | 0 | 0 | — |
| **Cart (`0.95 m`)** | `price_center` (`$N`) | 8 | **8** | 0 | 0 | — |
| **Cart (`0.95 m`)** | `ticket_left_edge` | 8 | **8** | 0 | 0 | — |
| **Cart (`0.95 m`)** | `ticket_right_edge` | 8 | **6** | **2** *(rings→solar, mints→moons)* | 0 | — |
| **Cart (`0.95 m`)** | `shared_seam` | 6 | — | — | 0 | **6** *(all 6 → right neighbor!)* |

---

## 4. Per-SKU Reliability Matrix (Reproducible Live Results)

Every cell below comes directly from [starpost-price-selection-map.tsv](starpost-price-selection-map.tsv) (`Undo = PASS` on `100%` of purchases):

| Row / Col | Intended SKU (`id`, `$`) | Standing `1.65 m`: Pack | Standing `1.65 m`: Ticket / `$N` Price | Standing `1.65 m`: Right Edge | Cart `0.95 m`: Pack / Ticket / `$N` | Cart `0.95 m`: Right Edge | Displayed Label Reliability |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Top 0 | **Quantum Cookies** (`cookies`, `$3`) | ✅ Correct | ❌ **WRONG → Chromabyte (`$3`)** | ❌ **WRONG → Chromabyte** | ✅ Correct | ✅ Correct | **UNRELIABLE (Standing: 100% wrong purchase)** |
| Top 1 | **Licoria** (`ribbons`, `$2`) | ✅ Correct | ❌ **WRONG → Void Wedges (`$2`)** | ❌ **WRONG → Void Wedges** | ✅ Correct | ✅ Correct | **UNRELIABLE (Standing: 100% wrong purchase)** |
| Top 2 | **Void Snacks · Rings** (`rings`, `$2`) | ✅ Correct | ❌ **WRONG → Mintkind (`$2`)** | ❌ **WRONG → Void Crescents** *(down+right!)* | ✅ Correct | ❌ **WRONG → Solarchew** | **UNRELIABLE (Standing: wrong; Cart edge: wrong)** |
| Top 3 | **Solarchew** (`solar`, `$2`) | ✅ Correct | ❌ **WRONG → Void Crescents (`$2`)** | ❌ **WRONG → Void Crescents** | ✅ Correct | ✅ Correct | **UNRELIABLE (Standing: 100% wrong purchase)** |
| Bot 0 | **Chromabyte** (`crisps`, `$3`) | ✅ Correct | ⚪ Harmless Miss (`#study` hidden) | ⚪ Harmless Miss | ✅ Correct | ✅ Correct | **UNRELIABLE (Standing: 0% targetable)** |
| Bot 1 | **Void Snacks · Wedges** (`wedges`, `$2`) | ✅ Correct | ⚪ Harmless Miss (`#study` hidden) | ⚪ Harmless Miss | ✅ Correct | ✅ Correct | **UNRELIABLE (Standing: 0% targetable)** |
| Bot 2 | **Mintkind** (`mints`, `$2`) | ✅ Correct | ⚪ Harmless Miss (`#study` hidden) | ⚪ Harmless Miss | ✅ Correct | ❌ **WRONG → Void Crescents** | **UNRELIABLE (Standing: 0%; Cart edge: wrong)** |
| Bot 3 | **Void Snacks · Crescents** (`moons`, `$2`) | ✅ Correct | ⚪ Miss (center) / ⚠️ **2 mm knife-edge hit (`$2`)** | ⚪ Harmless Miss | ✅ Correct | ✅ Correct | **UNRELIABLE (Standing: `0.1°` pitch flips miss↔hit)** |

> **Key Finding — Every Single Displayed Dry-Snack Price Label (`8/8`) Lacks a Reliable Target at Standing Height (`1.65 m`):**
> - **All 4 top-row labels (`cookies`, `ribbons`, `rings`, `solar`)** systematically trigger **wrong purchases** of the SKU below (or lower-right at `rings` right edge).
> - **All 4 bottom-row labels (`crisps`, `wedges`, `mints`, `moons`)** fail to provide a usable target (`3/4` complete miss; `moons` `$2` sits on a `~2 mm` / `0.1°` forgiveness knife-edge caused solely by larger slant distance `d = 1.158 m` widening `0.018 + 0.009d` to `28.4 mm`, while ticket center & edges still miss).
> - **All 9 active shared-seam purchases (`3/3` top-row standing, `6/6` cart)** silently purchase a neighbor (lower-right standing, right cart) rather than refusing ambiguous aim.

---

## 5. Depletion, Sold-Out & Undo Verification (`[Observed in Live Chrome]`)

From `(-9.190, 1.650, 13.322)` aimed at **Quantum Cookies `$3` price center** (`yaw = 1.5194, pitch = -0.5582`):
1. Before `E`: `#study.hidden = false`, HUD = `"Take Chromabyte  ·  $3"`.
2. `E` #1 → `#post-basket`: `Chromabyte $3` (`2` remaining).
3. `E` #2 → `#post-basket`: `2 × Chromabyte $6` (`1` remaining — nearly empty).
4. `E` #3 → `#post-basket`: `3 × Chromabyte $9`, HUD updates immediately to `"Chromabyte  ·  Sold out"`.
5. `E` #4 → basket stays `3 × Chromabyte $9` (does not fall through to Quantum Cookies).
6. `3 × Backspace` → basket returns to empty (`hidden`), HUD restores `"Take Chromabyte  ·  $3"` (undo & visual restock verified).

---

## 6. Proposed Regression Test Cases for `#27` (Refactor Gate)

All regression cases run at the same default reachable Star Post stop `(-9.190, 0, 13.322)` (plus a right-side oblique stop `z = 12.85` to catch left-edge oblique parallax!) at **both `1.65 m` standing and `0.95 m` cart height**, asserting `reticle target == HUD label == basket ID == receipt ID` (or `#study.hidden === true` on ambiguous seams):

| ID | Camera Pose (`eye`, `yaw`, `pitch`) | Target Aimed At | Current Live Behavior (`6026f1be`) | Expected Post-Fix Behavior (`#27`) |
| :-: | :--- | :--- | :--- | :--- |
| **R1** | `(-9.19, 1.65, 13.322)`, `yaw 1.5194`, `pitch -0.5582` | **Quantum Cookies `$3` price center** | ❌ Buys **Chromabyte** (`$3`) | ✅ Selects & buys **Quantum Cookies** (or safe miss; **never** Chromabyte) |
| **R2** | `(-9.19, 1.65, 13.322)`, `yaw 1.2584`, `pitch -0.5306` | **Void Snacks · Rings `$2` price center** | ❌ Buys **Mintkind** (`$2`) | ✅ Selects & buys **Void Snacks · Rings** (never Mintkind) |
| **R3** | `(-9.19, 1.65, 13.322)`, `yaw 1.2414`, `pitch -0.5269` | **Void Snacks · Rings ticket right edge** | ❌ Double-jump buys **Void Crescents** (down+right!) | ✅ Selects **Void Snacks · Rings** or rejects as ambiguous miss (never Crescents/Solarchew/Mintkind) |
| **R4** | `(-9.19, 1.65, 13.322)`, `yaw 1.5205`, `pitch -0.7229` | **Chromabyte `$3` price center** (bottom row) | ⚪ Harmless miss (`#study` hidden) | ✅ Reliably selects & buys **Chromabyte** (no standing dead zone on bottom rail) |
| **R5** | `(-9.19, 1.65, 13.322)`, `yaw 1.0773`, `pitch -0.6592` ± `0.2°` | **Void Snacks · Crescents `$2` price** | ⚠️ Knife-edge (`0.1°` flips miss↔hit) | ✅ Stable hit across full `$2` numeral height (no `0.1°` jitter flip) |
| **R6** | `(-9.19, 0.95, 13.322)`, `yaw 1.2414`, `pitch +0.0846` | **Void Snacks · Rings ticket right edge** (cart) | ❌ Horizontal parallax buys **Solarchew** | ✅ Selects **Void Snacks · Rings** or safe miss (never Solarchew) |
| **R7** | `(-9.19, 0.95, 13.322)`, `yaw 1.2414`, `pitch -0.1597` | **Mintkind ticket right edge** (cart) | ❌ Horizontal parallax buys **Void Crescents** | ✅ Selects **Mintkind** or safe miss (never Crescents) |
| **R8** | `(-9.19, 1.65 & 0.95, 13.322)`, all 6 seam poses | **Shared column seams** (`u_mid`, `v = 0.289`) | ⚠️ `9/12` silently buy right / lower-right neighbor | ✅ **Rejects ambiguous seam** (`#study.hidden = true`, `E` adds nothing) OR explicitly locks to visual ticket boundary with `0` cross-column spillover |
| **R9** | `(-9.19, 1.65, 13.322)`, **R1** with `crisps` at `3, 1, 0` stock | **Cookies `$3` price across full / near-empty / sold-out** | ❌ Shows `"Chromabyte · Sold out"` & blocks Cookies | ✅ Always resolves **Quantum Cookies** independently of Chromabyte stock; `Backspace` undo + pay + restock pass |
| **R10** | Mirror oblique stop `(-9.19, 1.65 & 0.95, 12.85)` | **Left ticket edges** of `cookies`, `ribbons`, `crisps`, `wedges` | *(Symmetric oblique hazard from right side)* | ✅ Zero leftward cross-column neighbor purchases from right side of rack |

> **Recommended Fix Direction (Deferred to Refactor per `#27` / `#30`):** Evaluate ticket picking in the **actual ticket plane (`v = 0.289`)** (or move tickets flush into the `starPost.front` picking plane with explicit hard cell bounds and zero cross-cell forgiveness margin, matching `#14` / `#15`'s `3,600/3,600` zero-wrong-neighbor geometry), and require `shopTarget()` to return `null` on ambiguous inter-cell seams instead of picking a neighbor via radial distance forgiveness (`0.018 + 0.009d`).
