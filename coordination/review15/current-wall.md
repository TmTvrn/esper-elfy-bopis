# Eight choices without a new checkout loop

**Keep the current dry half of Cold Snap as the walking control.** It already carries all six makers, including separate Rings, Wedges and Crescents from Void Snacks. A shopper on foot can choose a package and walk straight to either payment lane. Neither this stop nor the alternative below provides an independent cart aisle with protected turns. Keep the price-selection fix in [#27](https://github.com/TmTvrn/esper-elfy-bopis/issues/27) as a release gate.

## What a customer can do today

The [pillar fixture](../../art-source/shelf-atlas/display-lab/floor/chill-feature.js) occupies 1.468 × .389 m. The [eight dry positions](../../art-source/shelf-atlas/display-lab/floor/post-stock.js) use four columns at .159 m pitch and two rows, three units apiece. The 12 cold units stay beside them. No new stock IDs, duplicate sales or extra floor space are needed.

* Stand at (−9.13, 13.083), 1.08 m from the dry interaction plane. Aiming at each slot centre returned all 16 correct IDs across both eye heights. Adding yaw and pitch offsets of −3°, 0° and +3° gave **144/144 correct**. Aiming at the existing [price panel centres](../../art-source/shelf-atlas/display-lab/floor/chill-live.js) with zero jitter instead gave **8 correct, 4 wrong and 4 misses**. The panel sits 39 mm in front of the hit plane. Test a centred ticket and a highlighted name before purchase.
* Walk directly from that stop to (−10.00, 10.42) for Express or (−8.75, 10.42) for Family. Facing −z with pitch −.35 rad, [atRegister](../../art-source/shelf-atlas/display-lab/floor/shop.js) returned 01 and 02 respectively. The smallest pedestrian margins against both live cart circuits were .18 m and .15 m. No added lane or crossover is necessary for these two walks.
* A **parked cart** has different needs. Family passes only 1.23 m from the stop, below the 1.47 m centre spacing. The 4.70 m eastward strip from x −10.167 to −5.467 crosses Family and Ink Parade. The 2.40 m end squares at x −10.167…−7.767, z 10.291…12.691 and 14.159…16.559 both intersect Family. The latter also crosses Express. Do not mark either as parking.

## A second site that looks clear from above

I tested one 1.50 × .45 m dry shelf between Cozy Construct and Gloop Lab at x −16.49…−14.99, z 13.40…13.85, facing +z. The 6.30 × 5.15 m reservation (32.45 m²) runs x −18.89…−12.59, z 13.40…18.55. It includes 2.40 m on each end and 4.70 m in front. No live solid occupies it. Stage 03 and Bay 03 still scan from (−15.50, 3.75) and (−6.70, 1.95). Those endpoints are unchanged for the existing fixture too.

**Reject this position.** Its west edge clears Try Me by just 28 mm. The east edge clears the Express cart’s swept bounding boxes by only 37 mm. The shelf leaves .56 m behind it beside Cozy. Worse, the parked stop at (−15.74, 14.93) places the [Try Me viewing point](../../art-source/shelf-atlas/display-lab/floor/plan.js#L50-L54) (−15.46, 14.55) inside the buffered cart. The nominal turns would consume another department’s shopping space. Splitting snacks from the cold display would also send families around the existing checkout traffic.

## Check scope

Planning probes against `6026f1be` and [Neon’s trial criteria](https://github.com/TmTvrn/esper-elfy-bopis/blob/0d26d28f6bc1394c026a624088f794667d71bd49/docs/plans/wonder-wheel-floor-redesign.md#L264-L276). Used Station solids, [scanTarget](../../archive/gray-store/src/game/stations.js), [shopTarget](../../art-source/shelf-atlas/display-lab/floor/shop.js) on the Star Post bank at .95 and 1.65 m, and [both shopper circuits](../../art-source/shelf-atlas/display-lab/floor/shopper-route.js) sampled every 2 mm. Checked the .50 m square visitor along each walk at 301 positions against the .90 × 1.52 m buffered carts. These are geometry and interaction checks. Live crowd throughput, simultaneous families and rendered ticket readability remain unverified.
