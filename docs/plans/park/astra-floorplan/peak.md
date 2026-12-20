# Ten minutes at the public lifts and Star Post

[Input metres](routes.json) · [Replay](peak.py) · [Access review](audits/04-guest.md)

**Accounting at 600 seconds.** Start empty. Arrivals and service starts at 600 fall outside the window. Completions at 600 count. The last sale projects continued service with no new arrivals. Upstream includes walking and lift delay. A missing route counts separately as blocked. As a negative control, also deleting the Grin-to-north link in the timed double outage blocks 9 purchase attempts under this dispatch rule. This extra deletion tests accounting only. All times in seconds from opening the test window.

| Run | Upstream | Till line | Paying | Paid | Blocked | Last sale |
|---|---:|---:|---:|---:|---:|---:|
| Open | 0 | 0 | 3 | 43 | 0 | 686 |
| PL-W off | 1 | 0 | 4 | 41 | 0 | 786 |
| West shut | 0 | 0 | 3 | 43 | 0 | 686 |
| Both | 1 | 0 | 4 | 41 | 0 | 786 |
| Neon split | 0 | 0 | 5 | 41 | 0 | 756 |
| Still | 1 | 0 | 5 | 40 | 0 | 799 |
| Timed open | 0 | 0 | 3 | 43 | 0 | 680 |
| Timed both | 1 | 0 | 4 | 41 | 0 | 786 |

**One pulse, 46 purchase attempts.** At 150 the east RAIL train arrives with 36 riders and Grin / Midway release 32 / 28. Four per party gives 9 + 8 + 7 baskets. Train parties clear in 12 s across six doors, then travel 23 m from platform approach to the interior east threshold plus the interior route. Allow 12 s boarding and 6 s interlock. Both shows start a party every 4 s, each through its own outlet. Add one family and 21 background arrivals every 25 s from zero. The *Neon split* sensitivity keeps 36 + 60 people and 46 baskets but uses ten train, ten Grin, eight Midway and 18 other parties including family, matching [Round 1](../neon-floorplan/checks-and-decisions.md). Only the party counts and arrival pattern change. Walking speed 0.90 m/s, each leg rounded up. *Still* repeats both outages with effects muted and frozen and a slower 0.70 m/s pace to stress wayfinding. Speed is a sensitivity assumption. No response to signage was measured.

## Lift bottleneck

Each active car runs L0 → L1 → L0, 20 s each way including boarding, one party per leg with cart space. Family boards east up. Of fifteen down slots per car the cells give **used / idle / left behind · peak line / excess over two**, first come first served. Max wait includes projected starts after cutoff. No other riders or L2 calls included. Reserving all cars this way is optimistic.

| Run | PL-W | PL-E | PL-N | Longest down wait |
|---|---|---|---|---:|
| Open | 7/8/0 · 6/4 | 7/8/0 · 6/4 | 2/13/0 · 2/0 | 239 |
| PL-W off | off | 7/8/0 · 6/4 | 9/6/0 · 8/6 | 286 |
| West shut | 7/8/0 · 5/3 | 7/8/0 · 6/4 | 2/13/0 · 2/0 | 239 |
| Both | off | 7/8/0 · 6/4 | 9/6/0 · 8/6 | 286 |
| Neon split | 9/6/0 · 7/5 | 8/7/0 · 7/5 | 2/13/0 · 2/0 | 275 |
| Still | off | 7/8/0 · 6/4 | 9/6/0 · 7/5 | 276 |
| Timed open | 5/10/0 · 1/0 | 7/8/0 · 1/0 | 4/11/0 · 1/0 | 10 |
| Timed both | off | 7/8/0 · 1/0 | 9/6/0 · 1/0 | 10 |

Midway uses east, every fourth Grin party uses north, remaining Grin parties and family use west. At PL-W failure, divert all west demand toward PL-N before leaving the theatre fork. With only the west band shut (L1 x −21…−15, z 38…46), use the remaining PL-W approach (41.8 m vs 37.26 m normally). The alternate route can absorb extra walking time inside an existing wait without changing the dispatch. Both outages together leave the PL-N approach at 31.87 m.

The excess is **uncontrolled spill demand**, measured before staff action. Use timed calls to retain show parties in their original audience seats or standing marks and give the passing family its departure time at Midway. Issue departure times at the show, subtracting the approach walk from each reserved lift slot. Protect the bypass, stair doors and landing turn. If reservations or staff fail, suspend new admissions and reopen after lines drain. Do not hold emergency releases. Two party places per 4 × 4 m lobby require a full-scale companion and unloading test. Idle early slots cannot clear later demand.

### Test the timed call

Reserve lift times from the show roster in outlet order. Midway uses PL-E. Grin books the earliest reachable departure at PL-W or PL-N, breaking ties by shorter walk to checkout. Keep the family in a separate seated pocket at the Grin fork until called. Dispatch each party from its source for a 10 s landing buffer, allowing one late arrival to use the spare cell. The family table below records actual lobby arrivals under this rule. Compare *Timed open* and *Timed both* with their unmetered cases above. The service rate stays fixed. Protect the existing audience places until the last call and delay the next show if necessary.

| Run | Grin groups / max hold s | Midway groups / max hold s | Family groups / max hold s | Max landing wait s |
|---|---|---|---|---:|
| Timed open | 6 / 116 | 6 / 229 | 1 / 103 | 10 |
| Timed both | 7 / 276 | 6 / 229 | 1 / 269 | 10 |

Each held party needs four places including mobility spaces. The group maxima count overlapping holds after the scheduled release, excluding parties still awaiting the 4 s outlet interval. Preserve the original 32 and 28 spectator places. A late arrival that misses its slot requires a new booking. Late or missed calls are outside this replay.

## Checkout

| Run and pool | Arrived | Peak waiting @ first time | Excess groups / seconds above capacity | Wait p95 / max | Lane occupancy |
|---|---:|---|---|---|---:|
| Open H | 18 | 2 @ 376 | 0 / 0 | 25 / 25 | 60% |
| Open S | 28 | 8 @ 246 | 0 / 0 | 95 / 114 | 73% |
| PL-W off H | 17 | 0 @ 0 | 0 / 0 | 0 / 0 | 55% |
| PL-W off S | 28 | 8 @ 246 | 0 / 0 | 95 / 114 | 73% |
| West shut H | 18 | 2 @ 376 | 0 / 0 | 25 / 25 | 60% |
| West shut S | 28 | 8 @ 246 | 0 / 0 | 95 / 114 | 73% |
| Both H | 17 | 0 @ 0 | 0 / 0 | 0 / 0 | 55% |
| Both S | 28 | 8 @ 246 | 0 / 0 | 95 / 114 | 73% |
| Neon split H | 18 | 2 @ 376 | 0 / 0 | 25 / 25 | 57% |
| Neon split S | 28 | 9 @ 246 | 1 / 50 | 115 / 124 | 73% |
| Still H | 17 | 0 @ 0 | 0 / 0 | 0 / 0 | 54% |
| Still S | 28 | 9 @ 292 | 1 / 10 | 95 / 95 | 73% |
| Timed open H | 18 | 3 @ 376 | 0 / 0 | 54 / 54 | 62% |
| Timed open S | 28 | 8 @ 246 | 0 / 0 | 95 / 114 | 73% |
| Timed both H | 17 | 0 @ 0 | 0 / 0 | 0 / 0 | 55% |
| Timed both S | 28 | 8 @ 246 | 0 / 0 | 95 / 114 | 73% |

H pools six staffed lanes including both flex, 12 waiting. S pools four self terminals, eight waiting. Background repeats large H, medium S, small S, medium H, small S four times then large H. Grin brings medium H, family large H, train and Midway small S. Service takes 180 / 105 s for large / medium H and 45 / 135 s for small / medium S. Every medium S blocks its terminal for an additional 40 s with one shared assistant, waiting if busy. Each pool serves in arrival order, ties by party ID. Wait includes projected starts for arrivals before cutoff. Occupancy includes assisted stalls. Keep companions beside the party. Meter excess before S1 or stop the impulse demo and release its space. Never store excess on the direct exit. Queue counts alone cannot establish clearance.

## Family with stroller and full cart

| Run | P0 to Pond | East ready / board | Grin bypass reached | Down ready / board / land | S1 arrive / start / finish |
|---|---:|---|---:|---|---|
| Open | 36 | 110 / 120 | 225 | 267 / 460 / 480 | 496 / 496 / 676 |
| PL-W off | 36 | 110 / 120 | 225 | 261 / 540 / 560 | 606 / 606 / 786 |
| West shut | 36 | 110 / 120 | 225 | 272 / 460 / 480 | 496 / 496 / 676 |
| Both | 36 | 110 / 120 | 225 | 261 / 540 / 560 | 606 / 606 / 786 |
| Neon split | 36 | 110 / 120 | 225 | 267 / 540 / 560 | 576 / 576 / 756 |
| Still | 46 | 124 / 160 | 289 | 335 / 540 / 560 | 619 / 619 / 799 |
| Timed open | 36 | 110 / 120 | 225 | 370 / 380 / 400 | 416 / 431 / 611 |
| Timed both | 36 | 110 / 120 | 225 | 530 / 540 / 560 | 606 / 606 / 786 |

Pause 60 s at Pond for directions and water. Take the bright route past Midway, skip the scare and descend without splitting up. This is a short family errand segment. A full WC visit, lift reversal, browsing or a second stroller adds time. If the accessible path disappears, stop before that fork and request assistance.

## Simultaneous crew trips in every run

| Actor | Request / leave | A4 or G1 stage | Return lift request / base | Bay 03 arrive / served / back |
|---|---|---:|---|---|
| Runner | 91 / 91 | 249 | 397 / 468 | 531 / 591 / 621 |
| Stocker | 110 / 131 | 278 | 475 / 550 | — |

Use the same Underway paths in each replay. Allow 40 s per freight transfer, two each way, with shared FL-OPS at departure and return and independent remote cars. Leave DUG at 60 s and receiving at 75 s. Walk to FL-OPS before requesting it. Runner moves at 1 m/s, spends 30 s picking, then at DUG pulls staged items including frozen for 20 s, checks for 15 s, walks 27.5 m to the bay, loads for 60 s and returns via the separate lane (+2 m allowance). Frozen clock starts at pull, giving 123 s to handoff completion. Stocker moves at 0.8 m/s and replenishes for 90 s including the final shelf approach before returning empties. No vehicle queue, other freight calls, shelf conflicts or crowd collisions modeled. Times after 600 are unfinished work.

One synchronized release from empty omits later trains, background lift calls and carryover lines. Repeated pulses may overlap before these queues drain. Compare the [compressed arrivals and slower tills](service.md). These deterministic service queues test timing and capacity under stated assumptions. Verify party footprints, timed call reliability, boarding, crossflows, refuges and egress separately before committing.
