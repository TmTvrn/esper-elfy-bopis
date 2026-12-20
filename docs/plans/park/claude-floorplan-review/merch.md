# Merchandising seat: independent review of Astra Round 2 (Spring Arcade, a7f16655)

Diagram: [merch.svg](merch.svg). All counts are my own, recomputed with short Python joins over `placement-schedule.tsv`, `fixture-capacity.tsv`, `rooms.tsv`, `plan.py`, `stock.py`, `coordination/vendor/stock/inventory.tsv`, `docs/plans/park/products.tsv`, `research.tsv` and `checkout.tsv`. I ran no submission script that writes files.

## 1. Verdict: not ready (the ledger is ready, the floor is not)

The catalogue bookkeeping is the strongest I have seen in this project. Every one of the 204 sellable IDs appears exactly once, matches the live inventory by name and capacity, and adds up through to the run budget. The physical merchandising plan, though, is a placeholder that the documents make look like a design. `plan.py:86-96` gives each department **one straight run, 0.6 m deep, centred in the room and set 1.45 m off its north wall**. That rule produces 25 near-identical benches across 4,749 m² of sales rooms. Seven rooms covering 1,191 m², including every collector and figure destination, sell nothing. A guest would read this as a gallery with a gift shelf in each room, not as "a believable working toy store inside" a park. The worksheets describe revolving wardrobes, seven vitrine lunettes and stepped collector cases. None of these exists in the geometry (§17: "neighboring areas differ in props but share the same ground…"; here they share the same fixture). Ready for 3D only after a fixture-typology pass and a stock decision for the collector rooms (decisions 1–2 below).

## 2. Preserve

- **Catalogue integrity.** My checks: schedule stock 204/204 against inventory and products.tsv, no duplicates, no orphans, no name mismatches, and 0 of 204 capacity mismatches against `inventory.tsv:capacity`. In every row facings + behind + reserve = capacity_units. Per-zone sums equal `fixture-capacity.tsv` exactly, totalling 177 visible + 213 behind + 300 reserve = 690. No item is wider than its pitch, and no two cells overlap on any deck (I tested every fixture/deck group by centre ± pitch/2).
- **Star Post evidence.** Sweet Mycelia at 351 mm on a 390 mm pitch (`checkout.tsv` B upper 11) is correctly argued against Neon's 340 mm. Variants stay together (Void Snacks tray V1/V2, Sunpogo trio, Sporesip family on deck 3). Frozen stays in its own chest. This follows the design brief's "Food and checkout".
- **The claim system** for large or assisted items (11 claims: six Grins, Pogoform, Fold-out Shelter, Arc Forge, Zoomkin, Root & Rising rug), plus the rule "never bill a second item for a cameo".
- **Sensible moves:** Dirt Angel #14 to S8 Skyway, matching the brief's "die-cast racers on their own looping track at Skyway". Construction joins excavation. The horror family stays together in L1.
- **Measured tails per run** (`tail_mm`). This is the right instrument for growth, even though the amounts are too small (defect 6).
- 7 of 8 `reuse` research links land in the same zone as their approved product (R01-35→Sludge Wink S3, R07-10→Gunkworks S3, R08-32→Triple Spray S7, and so on).

## 3. Critical defects

**1. Critical: one identical bench per room; the store does not read as a store.** *Document defect.*
Evidence: `plan.py:86-96` (`rect((a+c)/2, d-1.45, length, depth)`). In `stock.py:13`, 23 of 25 racks are 0.6 m deep, and 128 of the 204 stock rows sit on the same two decks, at 500 and 1,100 mm. Of the 166 non-checkout SKUs, **130 have exactly one facing and 36 have none**. None is blocked. Density: 149.4 m of run over 4,749 m² of sales rooms is **3.1 m per 100 m²**. Fixture footprint (91.94 m²) covers **1.9 %** of the floor, which gives **one visible product face per 26.8 m²**. For comparison (my assumption, not plan data), a conventional toy floor with 1.2 m gondolas on 3 m centres carries about 33 m of gondola per 100 m². A themed store at a quarter of that would still have about 8 m. Examples: R3 Skiffs has 3 m of run in 317 m² (0.95 m/100 m²), R2 Crawlers 3 m in 229 m², L1 Grin Theatre 7 m in 396 m². The brief asks us to "mix blister cards, sleeves, cartons, capsules, header bags, tins and open trays". The plan has no peg wall, hook bar, vitrine, tower, endcap or dump bin, so blister cards and header bags sit flat on a 600 mm deck. The answer to "too many identical gondolas?" is the reverse problem: too few fixtures, all of them identical. The 47 fixture families exist only as names (knitrail, charmbar, deepglow) laid on one geometry.

**2. Critical: collector, figure and game destinations sell nothing.** *Document defect.*
`fixture-capacity.tsv` shows 0 stock IDs at GX Game Night (169 m²), SD Fossil Dig (161.5), S4 Vinyl (30), L3 Clock Garden (130.7), L5 Cast Parade (90), L6 Vinyl Vault (252) and A3S Paper houses (358), a total of **1,191 m², 25 % of the sales floor**. The brief's table promises "action figures, collector editions and original soft vinyl distinct shelves". `research.md` §Sofubi rotation says "Put sales and rotating editions at L6 Vinyl Vault". L6 instead holds one 8.4 m bench of portraits (`L6 portraits 27`). Adult collector figures have nowhere to go. No deck sits between 1.2 and 1.7 m, there is no glass, and no lit case exists.

**3. Major: no home for mecha and Japanese-style model builders.** *Document defect.*
G1 Relay Works ("robots, mecha kits, video games") holds five SKUs: Crush Protocol, Ghoul Patrol, Phase Core, Power Duo and Pixel Pod. All are handhelds or consoles. None is a robot or kit. Model Paints and the Folding Paint Room sit in S5 coatroom instead. G1's tail is 2.0 m. Eight sofubi research families go to G1 in the schedule, against research.md's "Robot mechanisms stay with Understone kits".

**4. Major: research billboards are decoupled from products, and approved art is not traceable.** *Document defect.*
All 237 research rows in the schedule have `fixture=off floor`, `link=-`, `facings=0`. The schedule's 33 columns include **no `approved_art`**, although `research.tsv` carries one (32 index rows populated). In 78 of 237 families, the schedule zone differs from the research.tsv zone without a note (27 L2→G1, 16 S8→R2, 13 S2→GX, 8 S5→G1…). Concrete break: **R01-01 Simon** now sits in G1 (L0), but its approved reuse, Crown Chimes, sells in L2 (L1). The billboard and its product are on different floors. Duplication risk: 22 sofubi study paths repeat across rows (Honeyknuckle in 3 rows, Coralhammer, Cragjaw, Frostplate, Swirlshell, Sunfrill and Ridgehorn in 2 each). Without the column, a blockout generated from the schedule would mint a placeholder per row rather than reuse one master.

**5. Major: Star Post has its holes at eye level.** *Document defect; confirm in 3D.*
The 20 dry pitches hold 14 makers and 6 unfilled "New" briefs (`checkout.tsv` A upper 04–05, B upper 14–15, B lower 19–20), one facing each. This matches the guide's "20 dry positions… 14 stocked makers and six samples", but **four of the six holes sit on the upper decks**. That leaves 30 % of the small-brand wall empty, at the 1.2 m deck, on the one fixture every guest passes. "Reject the 50-maker promise" is right, but the plan offers no route from 14 makers to 20.

**6. Major: no growth room for the 100+ incoming references.** *Document defect.*
Astra's rotation claim of 120 faces in ten 1.5 m inserts assumes 200 mm fronts at 240 mm pitch, with **zero units**. At the plan's own mean ordinary pitch of 389 mm (median 370 mm across 130 non-checkout shelf rows), a 1.5 m two-deck insert holds 7 faces, so ten inserts hold about 77. Tails in the three categories Steven named are small: A1 4.52 m and A3 1.65 m (feminine), G1 2.0 m and GX 2.19 m (mecha and games), L5 2.19 m and L6 5.0 m (collector). That is roughly 90 faces in total if all of it went to new lines, with nothing behind. Reserve is already full. My rough end-of-lane estimate (start + (width + 40 mm) × copies) puts the 16 OPS lanes at 3.9–4.9 m of 5.0 m. Astra's own audit gives 4,207 mm maximum, and only 88 IDs hold OPS stock. At this commit `art-source/studies/inbox/` does not exist, and the plan defines no intake lane with dimensions.

**7. Minor: adjacency drift.** *Document defect.*
Game Night (0 SKUs, two 4.4 × 4.8 m board-game tables) sits beside game-like SKUs that live elsewhere: Balance Tree and Bloom Turbo (A4 seedgames), Sector 13 and Finders and Keepers (A2), Tide Maze and Splash Targets (S7). The pocketjam family is split, with Pixel Pod in G1 on L0 and Crown Chimes, Wildflower Frequency and Rift Echo Drums in L2 on L1. Four horror-named fragrances (Velvet Chainsaw, Dead Battery Society, Chrome Fang, Bad Apple) sit in A1 beside knitwear. That could be a deliberate cross-sell to Grin, but it is not stated.

**8. Minor: softness does not get equal space.** *Document defect.*
The brief asks: "Let softness and sparkle occupy as much space as machines." Soft rooms (A1, A3, A3S, S6) total 939.9 m², machine rooms (G1, GX, R1–R3, S5, SD, S8) 1,443.7 m². Run is nearly equal (34 m against 33 m). No fashion-doll SKU is on the floor (research.md's "dome doll goes to Opal Atelier 06" is unplaced), and the dollhouse went to A3S with zero stock.

**9. Minor: claimed items have no floor footprint.** *Test during 3D blockout.*
In 18 rows `vendor_whd_mm` differs from the planning size. Pogoform plans at 240×200×20 against vendor 1800×600×900 (it has its mat). Root & Rising plans at 240×200×20 against 500×500×1400, and Melt Cloud at 260×330×260 against 355×640×255. Display samples of claim items need reserved floor.

## 4. Overlooked opportunities

- **Make the shelf the scenery.** Rock-ledge shelves in Goo Sluice, cast-brass vitrines in Vinyl Vault, a loom-spindle wardrobe carousel in Opal. Each biome's fixture kit is the cheapest way to deliver §9 shape language and fix defect 1 at the same time.
- **Display-only blocking.** Fill faces with the 120 concept fronts and the research billboards as non-sellable "coming soon" faces. The store then looks stocked without new IDs, which the plan's own rule allows ("an attached image… consumes no extra facing").
- **A builder's bench in G1.** It suits Japanese-style kit culture: built samples under glass, a nipper-and-paint counter and box stacks. This gives Relay Works a reason to stop beyond the demo pods.
- **Vinyl Vault as the rotating-release room**, using the 24 sofubi study families already paired. Each lunette holds one drop.
- **The Star Post tail** (2,950 mm) could host a rotating "maker of the month" strip, giving a path from 14 to 20 brands.

## 5. Recommended changes

1. **Replace the one-rack rule** with a per-room fixture kit: a perimeter wall at 1.8–2.1 m with five decks or peg, one feature island, and one endcap facing the door. Target at least 10 m of run per 100 m² in sales rooms, excluding show rooms. Block hero SKUs at 2–3 facings at the 1.0–1.5 m band.
2. **G1 (x −39…−21, z 72…81):** keep the three demo pods (z 73.1–77.9). Turn the north wall (18 m) into a 2.1 m kit wall, and add a 6 × 0.9 m builder counter on the west wall (x −39, z 72–78). Move Model Paints there from S5.
3. **L6 (x −12…8, z 53…66):** seven 1.2 m × 0.45 m glass lunettes along the north wall (z ≈ 64.5), decks at 1.0, 1.35 and 1.7 m. Make it the sofubi and adult-collector sales home. S4 stays scenic.
4. **L5 (x 22…35, z 33…40):** two 6 m stepped glass cases for action figures and collector boxes (about 300×350×120 mm) at 1.2–1.6 m.
5. **GX:** bring in Balance Tree, Bloom Turbo, Sector 13 and Finders and Keepers. Lengthen the run to 8 m along the north wall (z 80.5). Put the pocketjam family back together in one zone.
6. **A1:** add an 11 m doll and fashion wall on the east wall (x 39, z 22–33), and reserve 4.5 m for incoming feminine lines.
7. **Star Post:** move the six briefs to the lower deck ends (B lower 16–20 and A lower 10), so the eye-level decks read full.
8. **Schedule:** add `approved_art`, `billboard_fixture` and `linked_key` columns. Give each research billboard a physical fixture beside its product. Fix R01-01 (move the billboard to L2 or Crown Chimes to G1), and annotate the 78 zone changes.
9. **Growth:** hold explicit growth metres (feminine 6 m, mecha 6 m, collector 8 m), plus a ninth and tenth OPS bank or three tiers per bank. Name an intake path with measured pack dimensions.

## 6. Decisions for Steven and Astra (prioritized)

1. **Store or gallery?** Should sales rooms read as a stocked toy store (blocked facings, full walls, display-only stand-ins) or as a gallery with one face per SKU?
2. **Which collector rooms sell?** L6, L5, GX, SD and S4 currently sell nothing. Choose which receive stock and which stay scenic.
3. **Mecha builders' home:** G1 Relay Works (recommended) or Understone S5?
4. **Star Post:** fill the six briefs now, or keep them as samples, and if so at what height?
5. **Growth budget:** how many of the 100+ new references become SKUs and how many become billboards, and how many metres per category to reserve?
6. **Research billboards:** physical faces beside their products, or texture-only references off the floor?
