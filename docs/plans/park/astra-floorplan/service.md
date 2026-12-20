# Service sensitivity · Round 2

Rebuild with `python3 -B service.py`. See [workforce review](audits/06-workforce.md) for spatial limits and mitigations.

## Checkout · assigned lines

Independent timing test, separate from the walking trace. From empty, send one group every 25 s from 0 to 500 s, repeating large/medium/small/medium/small four times then ending with large. A large family arrives at 300 s. Host all large and the second medium in each cycle. Send other baskets to self. From seconds 180/181/182 respectively, distribute nine small train, eight hosted medium Grin and seven small Midway groups evenly across each indicated span.

Assign each arrival to the earliest predicted free lane of its type, preserving order per lane. Hosted medium/large take 105/180 s. Self small/medium take 45/135 s. One assistant serves every self medium serially for 40 s after scanning. Slow cases increase scan/payment times only. Whole seconds, mean rounded, p95 by nearest rank. No walk-up delay, missed calls, initial backlog or routing error. Demand and times are assumed.

| Wave / lanes / slowdown | Type | Groups | Mean wait s | p95 wait s | Peak waiting | Peak beyond two per lane | Paid by 600 s | Last paid s |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 180 s / 6+4 / +0% | host | 18 | 12 | 56 | 3 | 0 | 17 | 680 |
| 180 s / 6+4 / +0% | self | 28 | 38 | 85 | 6 | 0 | 27 | 645 |
| 45 s / 6+4 / +0% | host | 18 | 26 | 80 | 5 | 0 | 17 | 680 |
| 45 s / 6+4 / +0% | self | 28 | 70 | 155 | 13 | 5 | 27 | 620 |
| 45 s / 5+4 / +25% | host | 18 | 77 | 194 | 7 | 0 | 13 | 825 |
| 45 s / 5+4 / +25% | self | 28 | 109 | 232 | 16 | 8 | 25 | 724 |
| 45 s / 6+3 / +25% | host | 18 | 45 | 119 | 6 | 0 | 16 | 725 |
| 45 s / 6+3 / +25% | self | 28 | 177 | 303 | 17 | 11 | 21 | 849 |

Beyond two counts simultaneous reservations without a physical waiting cell, even when other lines have space. Peak columns can occur at different times. Count from first request through payment, including waiting away from the lanes. A reservation defers a trip to the tills. It cannot create floor area or capacity.

Checkout ledger matched 38 stock keys plus 6 concept rows against Study 03. 47 visible + 20 behind + 39 reserve = 106 units.

## Space and staffing thresholds

Uniform demand and perfect turnover give ceilings only. A partial cycle carries over. Food uses one meal per diner. Pickup assumes prepacked orders.

| Resource | Positions | Minutes per use | Ceiling per hour | Test per hour | Utilization |
|---|---:|---:|---:|---:|---:|
| DIN | 88 | 35 | 150.9 | 120 | 79.5% |
| DIN slow | 88 | 50 | 105.6 | 120 | 113.6% |
| CAFE | 48 | 25 | 115.2 | 64 | 55.6% |
| L4 meal assembly | 2 | 0.75 | 160.0 | 144 | 90.0% |
| L4 single line | 1 | 0.75 | 80.0 | 144 | 180.0% |
| DUG bays | 8 | 5 | 96.0 | 72 | 75.0% |
| DUG late | 8 | 8 | 60.0 | 72 | 120.0% |
| DUG runners | 3 | 2.55 | 70.6 | 72 | 102.0% |
| DUG reserve active | 4 | 2.55 | 94.1 | 72 | 76.5% |
| DUG sustained picking | 4 | 7 | 34.3 | 32 | 93.3% |
| DUG sustained packing | 1 | 1.5 | 40.0 | 32 | 80.0% |
| Berths, mixed batch | 4 | 8.25 | 29.1 | 16 | 55.0% |

## Personal storage by shift

Assumed overlap as in [Neon reviewer 9](../neon-floorplan/agents/agent-09-crew-facilities-challenge.md). Day visitors add four lockers only.

| Team | Open | Mid | Close | Active open + mid | Overlap |
|---|---:|---:|---:|---:|---:|
| Station | 12 | 6 | 12 | 18 | 30 |
| Upper retail | 9 | 5 | 9 | 14 | 23 |
| Tills | 6 | 4 | 7 | 10 | 17 |
| Food | 7 | 5 | 7 | 12 | 19 |
| Pickup | 6 | 3 | 6 | 9 | 15 |
| Receiving | 7 | 2 | 5 | 9 | 14 |
| Transport | 3 | 2 | 3 | 5 | 8 |
| Show | 4 | 3 | 4 | 7 | 11 |
| Facilities | 3 | 2 | 4 | 5 | 9 |
| Care | 3 | 1 | 3 | 4 | 7 |
| Leads | 2 | 1 | 2 | 3 | 5 |
| Total | 62 | 34 | 62 | 96 | 158 |

162 personal lockers required. Shortfall at 144 is 18. At 182, spare capacity is 20. At 15% more demand, shortfall is 5.
