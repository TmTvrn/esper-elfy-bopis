# Round two casting: the 53 cross-line cases, the controller window and the 22 reserves

Claude reviewer 1 (casting), base `69fef82` (branch `claude/wonder-review-2`). Paths are relative to `art-source/shelf-atlas/display-lab`. **V** means verified from code, tool output, GLB node names or a screenshot (file:line given). **P** means a proposal that has not been built or tested. "Roster line" is column 5 of `casting/roster.tsv` (`proposed department`). It is itself a proposal, but it is the only per-toy line record.

## (a) The counts

**V.** `node tools/toy-homes.mjs` prints 432 placed models in 760 placements: 160 repeat (`copies>1`), 77 at several stops (`secondary.length`), 55 in several recorded departments and 53 cross-line (`tools/toy-homes.mjs:181-185`). A secondary stop is "different line" when it is neither a hand-listed `related` stop nor a `special` guest role (`:94-109`, `:138-145`). It is a "borrowed window" when the key matches `front\d+` and "retail overlap" otherwise (`:137,144-145`). The 53 split exactly into **30 retail overlap + 23 borrowed window**. The tool says "counts may overlap", but none do: no ID has both roles (V, from the JSON). The other 24 of the 77 have only same-line or guest secondaries. All 22 unplaced IDs are reserves (16 holds, 6 parts; `node tools/casting.mjs --unused`). Round one counted 768/162/80 on `7cace75`. The five pilot substitutions (`toy-homes.mjs:113-119`) and other recasting since then explain the drop.

The 53-case test is mechanical, so it overcounts in two ways. (1) It compares against the *chosen* home rather than the roster line. Spume, Scrivenfang, Sillage, Lady Gloss, Encore, Nightgrin and Dispensary Kiosk are on their own roster line at the "borrowed" stop. (2) It cannot tell a working role, such as a wand, crane rider or game opponent, from repeat stock.

## (b) All 53 cases

Class: **dup** = true duplicate, or a legitimate role: **own** (own-line demo), **game** (game piece guest), **op** (operating demo), **stage** (part of the same assembly). R = retail overlap, W = borrowed window. Sizes are the largest copy in metres.

| ID | Home | Cross-line stop (file:line) | R/W | Class | Note |
|---|---|---|---|---|---|
| arc_welder | forge | lift 0.53 (`construction-shelves.js:100`) | R | dup | The lift's last pickable figure after the pallet and hook pilot. Keep |
| bubblepox | goo | front39 0.54 (`loop-windows.js:268`) | W | dup | Rimebellow stays |
| chandelurk | dollhouse | front7 0.42 (`jewel-fronts.js:285`) | W | dup | Works as a light fixture. A chandelier prop would do |
| chromadrift | island-skycity | front3 0.42 (`play-fronts.js:38`) | W | dup | Rollergeist stays |
| chrome_splat | front34 | glitch 0.37 (`haunt-ends.js:158`) | R | game | Boss-battle opponent |
| cinderling | front1 | forge 0.49 (`forge-wall.js:144`) | R | dup | The forge has 10 of its own |
| clown_stack | circus | front18 0.48 (`theater-fronts.js:102`) | W | dup | Day half. Plush Theater has no roster line |
| collarvent | metal | crane 0.57 (`bolt.js:30`) | R | op | Rides the crane step. One of only two figures at the crane |
| copycat_marcel_3d | tricks | front34 0.56 (`loop-windows.js:88`) | W | dup | Mercurial stays |
| dame_clast | front2 | charms 0.76 (`charms-wall.js:80`) | R | dup | Rose-geode niche on the vanity |
| deepvein_kol | minerals | relay 0.52 (`relay-wall.js:11`) | R | dup | Named "KOL" relay plate |
| dewdrop_minnow | splash | bubbles 0.60 (`bubbles.js:96`) | R | op | Wand demonstration |
| dispensary_kiosk | caps | front19 0.45 (`front-demos.js:213`) | W | own | Roster line Pocket Toys. front19 is built by `pocketToys` (`show-windows.js:39`) |
| dome_mech | robotShop | front22 0.66 (`original-fronts.js:76`) | W | dup | front22 empties together with Rivet Warden |
| dozer | front42 | afterlight 1.58 sample + box (`afterlight-wall.js:11,151`) | R | dup | **Top ten** |
| drip_harpist | splash | front31 0.63 (`station-windows.js:170`) | W | dup | Tidebauble preview stays |
| encore | choir | front17 0.51 (`theater-fronts.js:61`) | W | own | Roster line Noise Parade. front17 is Noise Parade • Sound check |
| gauge_boiler | invent | front13 0.43 (`maker-fronts.js:85`) | W | dup | front13 empties together with Windup Envoy |
| keybrat | puzzle | front10 0.52 (`electro-fronts.js:110`) | W | dup | front10 empties together with Sporelight |
| knuckle_vesper | front36 | island-gamepad 0.54 (`island-casts.js:175`) | R | game | Two Player opponent |
| lady_gloss_3d | island-compact | vanity 0.82 (`gloss-ends.js:101`) | R | stage | Her glass part `lady_gloss_glass_3d` lives at the vanity. Roster line Palace Charms |
| lampstalker | afterlight | fold 0.46 (`construction-shelves.js:151`) | R | dup | **Top ten** |
| loungelev | front7 | dreams 0.49 (`gloss-ends.js:167`) | R | dup | Sits on an armchair plinth (`:163-167`) |
| lumi_velvet | front41 | charms 0.64 (`charms-wall.js:12`) | R | dup | Boxed doll with a LUMI plate. Roster line Soft Studio, which is neither stop |
| meridian_ask | front37 | rally 0.60 ×2 (`rail-shelf.js:61,65`) | R | dup | **Top ten** |
| midas_jinn_3d | front44 | tricks 1.22 ×2 (`prestige-shelves.js:139,154`) | R | dup | **Top ten** |
| moon_harlequin | afterlight | front18 0.48 (`theater-fronts.js:101`) | W | dup | Night half of front18 (`:79`) |
| nacrelle | front8 | runway 0.56 ×2 (`studio-shelves.js:174`) | R | dup | **Top ten** |
| nebulurk | front24 | afterlight box (`afterlight-wall.js:11`) | R | dup | Roster line Starline |
| nightgrin | afterlight | front38 0.48 (`loop-windows.js:221`) | W | own | Roster line Vinyl Vault. front38 is Vinyl Vault • Monster city |
| orbitot | moonport | front24 0.55 (`original-fronts.js:161`) | W | game | Orbital-game piece beside Nebulurk |
| orbitot | moonport | front40 0.70 (`station-windows.js:217`) | W | dup | **Top ten** (paired with Dozer) |
| papier | afterlight | front14 0.40 (`maker-fronts.js:139`) | W | dup | Paper fits Fold City. front14 empties without it |
| pipkin_wisp | theater | front11 0.34 (`electro-fronts.js:169`) | W | game | Pixel pet in the handheld window |
| pipkin_wisp | theater | front43 0.81 (`attic-windows.js:116`) | W | dup | front43 empties together with Snickerling |
| plumb_deepwell | front28 | relay 0.64 (`relay-wall.js:19`) | R | dup | Named "DEEPWELL" relay plate |
| rivet_warden | robotShop | front22 0.54 (`original-fronts.js:77`) | W | dup | See Dome Mech |
| scoreblaze | synth | front9 0.55 (`electro-fronts.js:47`) | W | dup | See (d) |
| scrivenfang | fold | island-crayons 0.49 ×5 (`island-casts.js:80-83`) | R | own | Roster line Ink Parade = island-crayons. The chosen home is the borrowed stop |
| selene | afterlight | charms 1.16 (`charms-wall.js:160`) | R | dup | **Top ten** |
| sillage | front6 | charms 0.71 (`charms-wall.js:80`) | R | own | Roster line Palace Charms |
| silt_mender | front27 | island-fort 0.35 (`island-casts.js:126`) | R | dup | Small lookout at 4 m on Brick Gate |
| smoulderjaw | front38 | forge 0.45 (`forge-wall.js:84`) | R | dup | Forge product row |
| snickerling | circus | front43 0.74 (`attic-windows.js:116`) | W | dup | See Pipkin |
| sporelight_drifter | island-bookhouse | front10 0.55 (`electro-fronts.js:110`) | W | dup | See Keybrat |
| spume | front1 | bubble-tricks 0.37 (`wet-ends.js:58`) | R | own | Roster line Bubbleworks, which is the Bubbleform department 31 |
| static_prefect | metal | crane 0.64 (`bolt.js:29`) | R | op | Rides the crane basket |
| storm_imp | front26 | choir 0.78 (`choir-wall.js:87`) | R | dup | Roster line Hero Hall, which is neither stop |
| thunderbell_3d | orchestraKits | front21 0.52 (`original-fronts.js:44`) | W | dup | The only figure beside the sailboat prop |
| tundra_belle | front46 | charms 1.97 (`charms-wall.js:116`) | R | dup | **Top ten**, #1 |
| vertex_bruiser | island-gamepad | replay 0.47 (`quest-shelves.js:266`) | R | game | Same department 33 arcade |
| vitreel | optics | fold 0.94 (`construction-shelves.js:153`) | R | dup | **Top ten** |
| voltkin | titans | front9 0.49 (`electro-fronts.js:47`) | W | dup | See (d) |
| windup_envoy | island-windup | front13 0.39 (`maker-fronts.js:59`) | W | dup | See Gauge Boiler |
| zippermaw | front38 | ring 1.03 + box (`ring-shelf.js:84,163`) | R | dup | **Top ten** |

The table has 55 rows for 53 IDs because Orbitot and Pipkin each have two borrowed windows. **Tally (P):** 40 dup rows, 15 legitimate (own 6, game 5, op 3, stage 1). Five legitimate cases flip because the *home* choice disagrees with the roster line: Spume, Scrivenfang, Sillage, Encore and Nightgrin. Codex should decide whether to re-home them or add the stop to `related` (`toy-homes.mjs:94`).

## (c) Top ten true duplicates

Ranked by visible size × copies × unrelatedness. Removing any of them leaves its stop with an in-line figure. The packs are named by GLB node names in `scenery/{collectibles,station,loop,attic}.glb` (`floor/cast-packs.js:1`), so each named substitute is a live, pickable mesh (V).

| # | ID / name | Current stops | Rec. | Concrete target | Reason |
|---|---|---|---|---|---|
| 1 | tundra_belle / Tundra Belle | front46 0.87, **charms 1.97** | **REPLACE** at charms | Promote **Nacre** (Palace Charms; already at charms 0.90; attic pack) to the snowflake-arch centerpiece and re-theme the arch to pearls | A 1.97 m Dress Circle centerpiece is the largest cross-line figure (V, screenshot `?shot=charms&eye=cart`). Her carousel window front46 is built on her |
| 2 | dozer / Dozer | front42 0.85, **afterlight 1.58 + box** | **MOVE** | Put the sample at **front40** on the crescent (`station-windows.js:217`). Afterlight keeps the dream-bubble trail and gets an **empty quilted pillow prop** | Roster line Cuddle Corner, which is front40's own line. A bear asleep on the moon reads better than Orbitot (V, screenshot `?shot=front40`) |
| 3 | orbitot / Orbitot | moonport ×3, plush ×4, front24, **front40** | **REPLACE** at front40 | Dozer (item 2) | Most-copied ID (9). Moon Buddies already has two stops |
| 4 | selene / Selene | afterlight box, **charms 1.16** | **REPLACE** at charms | **Nova Twinkle** (boxed at charms; "three moons orbit a pink glove"; attic pack) on the moon perch | Moon Buddies roster. The perch only needs a moon motif, and Nova supplies one inside the line |
| 5 | midas_jinn_3d / The Gilt Wraith | front44 0.88, **tricks 1.22 ×2** | **REPLACE** at tricks | **Stumbleshanks** (Pocket Circus; circus ×6; collectibles pack) in the GILT WRAITH performer box | The Mirror act lists three named performers (`prestige-shelves.js:154`). Two are circus. This makes it three |
| 6 | zippermaw / Zippermaw | front38 0.79, **ring 1.03 + box** | **REPLACE** at ring | **Gorm the Guzzler** for the large sample and **Tonguesling** for the box (both ring stock, loop pack) | Soft-vinyl kaiju in an Odd Squad wrestling ring. The ring keeps Lord Gullet |
| 7 | vitreel / Vitreel | optics 1.04, **fold 0.94** | **MOVE** out | Keep optics. At fold, add a **folded-paper pinwheel prop** | Stained glass is not paper. Fold City keeps Scrivenfang |
| 8 | meridian_ask / Meridian Ask | front37 1.10, **rally 0.60 ×2** | **REPLACE** at rally | **Ouroboros engine** box (`ouroboros_engine_3d`, rally ×3, station pack) in the stock slot (`rail-shelf.js:65`) and drop the 0.60 stand (`:61`) | An explorer surveyor is not train stock. Rail Rally has its own engine |
| 9 | nacrelle / Nacrelle | front8 0.47, island-harp, **runway 0.56 ×2** | **MOVE** out | Remove the pair from `studio-shelves.js:174` and re-space the six remaining diva pairs | A Palace Charms shell in the Dress Circle diva runway, which keeps six of its own pairs |
| 10 | lampstalker / Lampstalker | afterlight box, **fold 0.46** | **MOVE** out | Keep the afterlight box. Remove `construction-shelves.js:151` | A Moss & Moon lamp in a paper city. With item 7, Fold City is all paper |

All are **P**, and each would need the layout check and a walk of both shelf outcomes. Runners-up: the Jewel Stair cluster (Dame Clast and Lumi Velvet; `charms-wall.js:12,80`), front43 (Pipkin and Snickerling, which would empty the window), and Cinderling and Smoulderjaw at the forge.

## (d) Controller window (front9 • Signal Club • Split controller)

**V.** One `consoles()` call builds both shoulder buttons. The left button carries Scoreblaze at 0.546 and the right carries Voltkin at 0.49 (`floor/electro-fronts.js:9-11,47`; screenshot `?shot=front9&eye=cart`). Neither belongs to Signal Club: their roster lines are Noise Parade and Tiny Titans. Their only shared logic is that both are Pixel Play winners (`floor/arcade.js:123`), and Signal Club is not Pixel Play. The pending props (`toy-homes.mjs:122-125`) would make front9 the only entry in `stopsLosingAllModels`.

**Verdict (P): REPLACE with own-line figures, not props.** Signal Club stocks six single-copy figures behind the window (`floor/signal-shelf.js:90,111-112,156`). Two of them have Electronics roster lines and fit the buttons:
- Left/cyan: **Tracewalker** ("walking circuit board with capacitor eyes"; loop pack; 0.606 on the shelf).
- Right/gold: **The Ion Gremlin** ("gold goggle eyes"; loop pack; 0.817 on the shelf).

Then add `signal:['front9']` to `related` and drop both `props` entries. The result: two fewer cross-line cases (53 → 51), `stopsLosingAllModels` empty, and still two pickable figures. The kiosk winner copies stay. The lightning-button and LED-strip props remain good *trim* ideas. Fit check needed: their footprints compared with the 0.09/0.056 button offsets.

## (e) The 22 reserves

**V.** None of the 22 IDs appears as a node in the four live packs. The 16 holds all have `casting/refs/<id>.jpg`. The six parts have no JPEG, but their parent meshes are in the packs (`bastion_wall_3d`, `sommelier_3d`, `pallbearers_3d`, `widow_cake_3d`). **All 22 need a mesh first.** The parts are the cheapest: split them from the parent.

| Reserve (roster line) | Could fill (P) | Note |
|---|---|---|
| plasmorrow (Robot Commander) | front22 Robot lift, if Dome Mech and Rivet Warden leave | Best match. A single lens and heavy feet suit a rescue lift |
| cerebrelle (Hero Hall) | front35 Brainstorm, the undecided slot (`toy-homes.mjs:108`) | The three-eyed brain face fits "Brainstorm" |
| ashpyre (Furnace Beasts) | forge, if Cinderling and Smoulderjaw leave | Not needed: the forge does not empty |
| dreamgnaw (Otherself Manor) | dollhouse or front7 chandelier slot | Same line as Chandelurk |
| rustgnaw (Deep Glow) | Deep Glow only | No Deep Glow slot empties |
| syringeal, ampoulord (Gloop Lab) | goo | Not front39, where Bubblepox is also Gloop Lab |
| ossiflare, doctor_suture (Hero Hall) | none | The first-review holds (clinical, faceless) still apply |
| bogcradle (Moss & Moon) | none | Lampstalker's line, but Fold City should take paper, not moss |
| strop (Dress Circle) | none | Reads as a person beside the dolls |
| pore_golem, spike_heart, bone_cannon, oil_saint, pulse_orderly (Midnight Cabinet) | none | No cabinet slot empties |
| 3 Bastion Jaw parts, Skull Stopper, Seed Casket, Rolling Tier | props for their own sets only | None suits an emptied window |

**P.** Live figures can cover the windows that empty, so no reserve has to be modelled for them:
- front9: Tracewalker and The Ion Gremlin, see (d).
- front40: Dozer, see (c) item 2.
- front11: **Keening Slab** (Pocket Pixels roster, loop pack).
- front21: **Stock Still** (Discovery Lab roster, station pack). This replaces the Thunderbell, whose roster line is Cloud Choir.

front10, 13, 14, 18 and 43 have no live own-line figure. Keep their current guests until a mesh or prop exists.

## (f) Open questions

1. Should the home follow the roster line where they disagree? Spume goes to bubble-tricks and Scrivenfang to island-crayons. Encore stays at choir, and Nightgrin stays at afterlight.
2. Is the Jewel Stair a store-wide showcase that may borrow? If so, Tundra Belle, Selene, Dame Clast and Lumi become a declared "guest" role rather than duplicates.
3. Dozer's window front42 is "Soft Friends", but his roster line is Cuddle Corner (front40). Which brand name wins? Preserve both, per the naming decision.
4. Does the lift need a pickable figure? If not, Arc Welter can become a welding-torch prop to finish the pilot.
5. front18 (Plush Theater) and front43 (Pocket Pals) have no roster line at all. Should they get one, or be declared guest windows?
