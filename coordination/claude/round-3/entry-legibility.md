# Default entry legibility: baseline and recheck

Reviewer 2 (visitor trip). This is a read-only review: the browser runs were serialized under the shared lock.

- **Baseline:** `dcfee6f` on port 5202.
- **Recheck:** `eba82d8` on port 5203.

**Method.** Captures are 1280 × 720 from headless Chromium. In Explore I walked to each position, levelled the view with R and hid the HUD and the Explore bar. Each position was captured at eye height (1.65 m) and with C at cart height (0.95 m). Gray is the lab's own `tone-study` grayscale filter. Fixed shots used `?shot=gate` and `?shot=crossing` with and without `&eye=cart` and `&look=gray`.

Positions:

| View | Position | Facing |
|---|---|---|
| Inside end | Explore spawn: `SPAWN` (0, 0, 1.6), `plan.js:42`, read (0, 0.6) on the HUD | the wheel (+z) |
| Outside end | (0, −8) on the gold guide | the doors |
| Back end | (0, 14) on the compass in front of the wheel | the doors |

Captures:

- dcfee6f: `/tmp/claude-0/s/188646723268/scratchpad/r4/e-{in0,out,wheel}-{eye,cart}-{c,g}.png` and `r4/s-*.png`.
- eba82d8: the same names under `r5/`.

Measurements:

- Cap heights are measured on the 1280 × 720 frame. The 1080p figure is × 1.5.
- Gray contrast is the luminance ratio of text to its panel in the grayscale capture, with sRGB linearized: ≥ 7:1 is strong, < 3:1 is weak.

## Baseline at dcfee6f

| Element | Door (spawn) | Outside (0, −8) | Back from the wheel (0, 14) | If hidden, blocked by |
|---|---|---|---|---|
| CHECKOUT | **No** | No | No. It is about 61° to the left of the view axis, outside the frame. | Bolt Crew's west arm, 4.6 m tall (`bolt.js:18-21`), plus the ticket height of y 3.04 (`checkout.js:21`) |
| LANTERN LIFT | **No.** The car's lintel sign faces the wheel side. | No | No | Bolt Crew's east arm and Alpine Express; the lift's south face is blind on 01 |
| PICKUP | No | Yes: the forecourt bay "PICKUP 03/06" board, partly cut at the right edge. Cap about 30 px (45 at 1080p). | "DRIVE…" board at the left. Cap about 12 px (18). Gray about 8:1. | Inside, the pickup counter is below the Bolt Crew sightline |
| SNACKS / PICNIC | No | No | No ("SNACK EX…" cut at the right edge) | The restroom block and the Alpine Express plinth. The "FROG BUNS · PICNIC ↑ 02" board only reads at the counter. |
| Floor pins (violet) | None at the entry | None | None | — |
| Directory | None physical. Tab shows the map overlay (`directory.js:36`). | — | — | — |
| EXIT | No | — | **No EXIT word.** Over the door is "BOPIS ✦ THE STATION": cap about 11 px (17), gray about 6:1. The only EXIT sign is on the back of the checkout counter (`checkout.js:73`). | — |
| Store identity | The department text "ALPINE EXPRESS" is about 20 px | "THE WONDER WHEEL" marquee, cap about 45 px (68), gray about 9:1 | — | — |

**Verdict at dcfee6f:** a family at the door can see the wheel and two department names, and no service signs at all. The only route to CHECKOUT, LIFT or SNACKS is to know where they are.

## Local life seen from the doorway, dcfee6f and eba82d8 (Explore traffic on)

| Creature | Seen from the door? | Reads as | Suggestion |
|---|---|---|---|
| **Lumae** (crystal chime, prism faces, `star-shoppers.js:301-353`) | Yes. A cart crosses the frame at the spawn (`r5/e-in0-eye-c.png`, left). | **Original.** A faceted chime cluster; nothing Earth-like. | Keep. |
| **Pellune** (single liquid eye, open-loop hearing organs, `star-shoppers.js:146-228`) | Yes. Right foreground at the spawn, and the cart in `r5/s-departures_eye_cart.png`. | **An Earth animal from the front: rabbit or fox ears.** The two upright pink loops above a round face read as ears at 0.95 m. The big single eye helps only up close. | Tilt the loops out to about 60° from vertical, or make them unequal (one large, one small, as the code comment says), so that they read as sails, not ears. Hang the soundstones visibly in each loop. |
| **Vellu** (curl crest, pressure lenses, `star-shoppers.js:229-300`) | Yes, from behind at the outside end (`r4/e-out-eye-c.png`, bottom left). | **An Earth animal from behind: a poodle or sheep fleece.** The teal bobble clusters read as wool. | Replace the round bobbles with one smooth rolled crest that has a glossy free tip, plus 2–3 translucent drops. Show the lens band on the back. |
| **Star Post clerks** (paper Folds, `post-folds.js`) | **No.** They are behind Bolt Crew's west arm at x −9.6. | Not judged from the door. At `?shot=departures` they are hidden behind the CHECKOUT sign. | Recheck with `?shot=post&eye=cart`. Keep the ink face and nib. |
| **Ollo** (bell, not new) | Yes | **Original enough:** a scallop-bell head on a body with feet. It reads like a gramophone, not an animal. | Keep. |

## Recheck at eba82d8 (port 5203)

**The change:** 49e9ce3 hangs a pair of punched tickets from the Loop lip, labelled LANTERN LIFT ↖ and ↗ CHECKOUT (`bolt.js` `junction()`, y 4.15, z 5.13). It adds violet floor arrows on the compass and re-angles the Bolt Crew wings.

| Element | Door (spawn) | Outside (0, −8) | Back from the wheel (0, 14) | Change from dcfee6f |
|---|---|---|---|---|
| CHECKOUT ticket | **Yes.** Right of the wheel. Cap about 16 px (24) at eye height, about 17 px (26) at cart height near the top edge. Cream on navy, gray **about 11:1**. | Yes through the door, but cap only **about 6 px (9)**, readable at 1080p only. | **No. The back of the ticket is blank:** a navy box with a pin and no text (`r5/e-wheel-eye-c.png`). | **Fixed from the door** |
| LANTERN LIFT ticket | **Yes.** Left of the wheel. Same size and contrast. Arrow ↖ points the correct way, to +x. | Same: about 6 px | **Blank back** | **Fixed from the door** |
| Floor arrows | Yes: two violet discs with chevrons at about z 5.4. Low contrast in gray (about 2:1, violet on teal). | No | Yes, chevrons around the compass | New |
| PICKUP, SNACKS, EXIT, pins, directory | As in the baseline | As in the baseline | As in the baseline. Still no EXIT word. | Unchanged |
| `?shot=gate` still | **The tickets are out of frame.** The camera pitches up from z 3.58 but the tickets hang at z 5.13, so only the floor arrows show (`r5/s-gate.png`). | — | — | Gate is no longer the right still for this question |

### Codex's Ollo change compared with our z 8.95 proposal

| | Ours (`ollo` z 8.95) | Codex 49e9ce3 (`ollo` (−3.2, 9.8), solid ± 1.05) |
|---|---|---|
| Gap to Bolt Crew | 0.70 m | **1.49 m.** Ink Parade side: 1.47 m |
| Re-entry walk from (−0.9, 4.4) to (−6.3, 11.0) | Passes, 0.15 m short of target | Passes, 0.19 m short, 3.22 s |
| Planner door → checkout | 16.1 m | 16.1 m |
| Timed runs, shelf / reserve | 15.51/34.62 s and 44.24/66.84 s | 15.50/34.60 s and 44.24/66.82 s |
| Tests and shopperFlow | Unchanged | route, pickup-route, checkout, front-doors and shopper tests: 40/40. shopperFlow 22 (10/12). |
| `route-sweep` | Same as base | **Routes B1, B1b and B2 BLOCKED at (−2.02, 11):** Ollo's north face is z 10.85. A walker going west along z 11 stops at (−1.90, 11.0). At z 11.3 it passes. |
| CHECKOUT and LIFT from the door | Not addressed | **Legible:** tickets at 16 px with about 11:1 contrast, plus the floor arrows |

**[P]** Codex's change is the better fix. Two follow-ups:

1. Trim Ollo's solid on the north side to about ±0.75 in z, or move the route-sweep aisle waypoint to z 11.5.
2. Print the ticket text on both faces, or add EXIT ↓ / LUNA LINE to the backs, so the view from the wheel back to the door gets an exit cue.

## Open items

- A shopper approaching from outside cannot read the service signs until the threshold, where the text is only about 6 px at (0, −8). **[P]** Add a CHECKOUT · LIFT · PICKUP strip under the marquee at y about 3.4, z −0.6.
- The violet floor arrows are weak in gray. **[P]** Use the cream chevrons from the paper on a darker disc.
- The remote has moved on: `codex/wonder-shift` is now at **45480f9**, past eba82d8.
