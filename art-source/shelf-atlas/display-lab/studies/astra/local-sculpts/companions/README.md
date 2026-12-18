# Save Sparky companion figures

[Machine-readable index](index.json) · [Trill inside The Soak](the_soak_3d_trill/) · [Lady Gloss reflection](lady_gloss_glass_3d/layers/)

The 68 revised IDs cover 87 placements in this checkout. The other 19 IDs keep all 33 original placements. Match by `extras.model` within a pack. A placement may use the same figure in more than one department. Store layouts, the numbered Gallery and the game archives are unchanged here.

## Choosing a model

1. Find the ID in `slots`. Preserve every `keep` entry. For a `replace` entry use `shelf.file` on display and `full.file` in hand. Paths are relative to this folder. Every file has a byte count and SHA-256 hash for the hydrated GLB.
2. Use one complete tier at a time. Keep each root transform, all named mesh nodes and the supplied signed-short quantization. The figures are static and face +Z with +Y up. Use unlit linear vertex colors. Draw any shell after the solid with depth testing on and depth writes off.
3. IDs marked † have byte-identical tiers and can share one load. The ◇ marks a separate transparent node. Read `handling` for elements that move together or must stay separate if animated.

**The Soak** uses Trill at both distances. The [matched edition](the_soak_3d/) remains in `alternate`. The separately normalized [loose float](the_soak_3d_trill/trill_float.glb) is for individual display. The complete Soak already includes a float.

**Lady Gloss** and **her reflection** use different IDs. The optional [transparent version](lady_gloss_glass_3d/layers/) replaces the solid reflection when the background glint is animated. Use it with the supplied projection and mirror function.

## Triangle counts

Each ID contributes once to the first total. The second weights the same models by their source placement counts across all floors. It does not estimate a single frame. File sizes count one standalone GLB per ID. The packed source shares buffers with scenery.

| Stage | Unique ID total | Across placements | Bytes |
|---|---:|---:|---:|
| Packed source | 442,116 | 556,349 | — |
| After isolation | 439,209 | 550,930 | 8,002,224 |
| Shelf | 513,145 | 641,350 | 9,238,080 |
| In hand | 570,389 | 712,521 | 10,153,820 |

The shelf edition adds 71,029 triangles to the 68 packed sources and costs 57,244 fewer than the in-hand edition. Keep these costs separate from the 19 unchanged IDs. Six IDs can share the same resource at both distances.

**Packed** counts indices in the source GLB divided by three. **Isolated** counts the archive after removing collapsed or repeated faces. These numbers differ in five revised IDs. In individual metrics files, `original` means isolated. The per-ID links below open the handling notes, both GLBs and the visual comparison.

| Dept | Figure | ID | Packed | Isolated | Shelf | In hand | Proof |
|:--|:--|:--|--:|--:|--:|--:|:--|
| 01 | [The Bastion Jaw · Fortress Wall](bastion_wall_3d/README.md) | `bastion_wall_3d` | 4,642 | 4,642 | [4,908](bastion_wall_3d/shelf.glb) | [4,962](bastion_wall_3d/bastion_wall_3d.glb) | [View](bastion_wall_3d/proof_sheet.png) |
| 01 | [Ser Aurelian, the Half-Gilt Duelist](ser_aurelian_3d/README.md) | `ser_aurelian_3d` | 4,112 | 4,112 | [4,384](ser_aurelian_3d/shelf.glb) | [4,504](ser_aurelian_3d/ser_aurelian_3d.glb) | [View](ser_aurelian_3d/proof_sheet.png) |
| 01 | [The Widow Cake](widow_cake_3d/README.md) | `widow_cake_3d` | 12,964 | 12,685 | [15,201](widow_cake_3d/shelf.glb) | [15,721](widow_cake_3d/widow_cake_3d.glb) | [View](widow_cake_3d/proof_sheet.png) |
| 02 | [Anchor Annie](anchor_annie_3d/README.md) | `anchor_annie_3d` | 7,622 | 7,622 | [8,907](anchor_annie_3d/shelf.glb) | [9,025](anchor_annie_3d/anchor_annie_3d.glb) | [View](anchor_annie_3d/proof_sheet.png) |
| 02 | [Anchor Annie · Cannonball](anchor_annie_ball_3d/README.md) | `anchor_annie_ball_3d` | 3,126 | 3,126 | [3,637](anchor_annie_ball_3d/shelf.glb) | [3,690](anchor_annie_ball_3d/anchor_annie_ball_3d.glb) | [View](anchor_annie_ball_3d/proof_sheet.png) |
| 02 | [Captain Sump](captain_sump_3d/README.md) | `captain_sump_3d` | 6,288 | 6,288 | [6,808](captain_sump_3d/shelf.glb) | [9,888](captain_sump_3d/captain_sump_3d.glb) | [View](captain_sump_3d/proof_sheet.png) |
| 02 | [Sever](sever_3d/README.md) | `sever_3d` | 2,536 | 2,536 | [3,313](sever_3d/shelf.glb) | [3,628](sever_3d/sever_3d.glb) | [View](sever_3d/proof_sheet.png) |
| 03 | [Little Mother Drain](mother_drain_3d/README.md) | `mother_drain_3d` | 6,115 | 6,115 | [6,332](mother_drain_3d/shelf.glb) | [6,368](mother_drain_3d/mother_drain_3d.glb) | [View](mother_drain_3d/proof_sheet.png) |
| 03 | [The Proprietress](proprietress_3d/README.md) | `proprietress_3d` | 15,982 | 15,982 | [17,654](proprietress_3d/shelf.glb) | [19,294](proprietress_3d/proprietress_3d.glb) | [View](proprietress_3d/proof_sheet.png) |
| 03 | [The Soak](the_soak_3d_trill/README.md) · Trill ◇ | `the_soak_3d` | 4,587 | 4,587 | [7,229](the_soak_3d_trill/shelf.glb) | [12,635](the_soak_3d_trill/the_soak_3d.glb) | [View](the_soak_3d_trill/proof_sheet.png) |
| 05 | [The Bulwark](bulwark_3d/README.md) | `bulwark_3d` | 3,040 | 3,040 | [3,669](bulwark_3d/shelf.glb) | [3,770](bulwark_3d/bulwark_3d.glb) | [View](bulwark_3d/proof_sheet.png) |
| 05, 24 | [Pilot Quib](pilot_quib_3d/README.md) ◇ | `pilot_quib_3d` | 4,417 | 4,417 | [3,659](pilot_quib_3d/shelf.glb) | [4,624](pilot_quib_3d/pilot_quib_3d.glb) | [View](pilot_quib_3d/proof_sheet.png) |
| 06 | [Lady Gloss](lady_gloss_3d/README.md) | `lady_gloss_3d` | 2,784 | 2,784 | [2,984](lady_gloss_3d/shelf.glb) | [3,304](lady_gloss_3d/lady_gloss_3d.glb) | [View](lady_gloss_3d/proof_sheet.png) |
| 06 | [Lady Gloss · Reflection](lady_gloss_glass_3d/README.md) | `lady_gloss_glass_3d` | 2,784 | 2,784 | [4,730](lady_gloss_glass_3d/shelf.glb) | [6,207](lady_gloss_glass_3d/lady_gloss_glass_3d.glb) | [View](lady_gloss_glass_3d/proof_sheet.png) |
| 06 | [The Tide Countess](tide_contessa_3d/README.md) | `tide_contessa_3d` | 8,430 | 8,430 | [8,683](tide_contessa_3d/shelf.glb) | [8,740](tide_contessa_3d/tide_contessa_3d.glb) | [View](tide_contessa_3d/proof_sheet.png) |
| 08 | [The Pallbearers](pallbearers_3d/README.md) | `pallbearers_3d` | 9,800 | 9,800 | [12,540](pallbearers_3d/shelf.glb) | [13,204](pallbearers_3d/pallbearers_3d.glb) | [View](pallbearers_3d/proof_sheet.png) |
| 08 | [The Plague Puffs](plague_cherubs_3d/README.md) ◇ | `plague_cherubs_3d` | 3,190 | 3,190 | [4,947](plague_cherubs_3d/shelf.glb) | [5,559](plague_cherubs_3d/plague_cherubs_3d.glb) | [View](plague_cherubs_3d/proof_sheet.png) |
| 09 | [The Ion Gremlin](ion_gremlin_3d/README.md) | `ion_gremlin_3d` | 5,066 | 5,066 | [5,794](ion_gremlin_3d/shelf.glb) | [5,906](ion_gremlin_3d/ion_gremlin_3d.glb) | [View](ion_gremlin_3d/proof_sheet.png) |
| 09 | [Thornwire](thornwire_3d/README.md) † | `thornwire_3d` | 7,676 | 7,676 | [8,372](thornwire_3d/shelf.glb) | [8,372](thornwire_3d/thornwire_3d.glb) | [View](thornwire_3d/proof_sheet.png) |
| 10 | [The Harvester](harvester_3d/README.md) | `harvester_3d` | 9,975 | 9,975 | [11,631](harvester_3d/shelf.glb) | [12,183](harvester_3d/harvester_3d.glb) | [View](harvester_3d/proof_sheet.png) |
| 10 | [Rogue Rewind](ronin_rewind_3d/README.md) | `ronin_rewind_3d` | 6,739 | 6,739 | [7,594](ronin_rewind_3d/shelf.glb) | [8,575](ronin_rewind_3d/ronin_rewind_3d.glb) | [View](ronin_rewind_3d/proof_sheet.png) |
| 13 | [The Ash Cartographer](ash_cartographer_3d/README.md) | `ash_cartographer_3d` | 3,250 | 3,250 | [3,748](ash_cartographer_3d/shelf.glb) | [3,884](ash_cartographer_3d/ash_cartographer_3d.glb) | [View](ash_cartographer_3d/proof_sheet.png) |
| 13 | [The Brazier Knight](brazier_knight_3d/README.md) | `brazier_knight_3d` | 6,194 | 6,194 | [6,290](brazier_knight_3d/shelf.glb) | [6,436](brazier_knight_3d/brazier_knight_3d.glb) | [View](brazier_knight_3d/proof_sheet.png) |
| 13 | [The Kiln Warbler](kiln_cantor_3d/README.md) | `kiln_cantor_3d` | 5,006 | 5,006 | [5,620](kiln_cantor_3d/shelf.glb) | [5,862](kiln_cantor_3d/kiln_cantor_3d.glb) | [View](kiln_cantor_3d/proof_sheet.png) |
| 15 | [The Scrivener](scrivener_3d/README.md) | `scrivener_3d` | 7,312 | 7,278 | [8,142](scrivener_3d/shelf.glb) | [8,408](scrivener_3d/scrivener_3d.glb) | [View](scrivener_3d/proof_sheet.png) |
| 15 | [The Spore Elder](spore_abbot_3d/README.md) | `spore_abbot_3d` | 6,611 | 6,611 | [7,377](spore_abbot_3d/shelf.glb) | [8,197](spore_abbot_3d/spore_abbot_3d.glb) | [View](spore_abbot_3d/proof_sheet.png) |
| 15 | [The Weeping Frond](weeping_palm_3d/README.md) | `weeping_palm_3d` | 11,438 | 11,438 | [11,793](weeping_palm_3d/shelf.glb) | [11,829](weeping_palm_3d/weeping_palm_3d.glb) | [View](weeping_palm_3d/proof_sheet.png) |
| 16 | [The Grinning Pyrocumulus](grinning_pyrocumulus_3d/README.md) | `grinning_pyrocumulus_3d` | 17,438 | 17,438 | [20,908](grinning_pyrocumulus_3d/shelf.glb) | [27,429](grinning_pyrocumulus_3d/grinning_pyrocumulus_3d.glb) | [View](grinning_pyrocumulus_3d/proof_sheet.png) |
| 17 | [Dame Clarion](brunhilde_3d/README.md) † | `brunhilde_3d` | 4,772 | 4,772 | [5,172](brunhilde_3d/shelf.glb) | [5,172](brunhilde_3d/brunhilde_3d.glb) | [View](brunhilde_3d/proof_sheet.png) |
| 17 | [The Molten Minstrel](el_dorado_3d/README.md) | `el_dorado_3d` | 5,572 | 5,572 | [6,378](el_dorado_3d/shelf.glb) | [6,519](el_dorado_3d/el_dorado_3d.glb) | [View](el_dorado_3d/proof_sheet.png) |
| 17 | [The Thunderbell](thunderbell_3d/README.md) | `thunderbell_3d` | 7,018 | 7,018 | [7,402](thunderbell_3d/shelf.glb) | [7,612](thunderbell_3d/thunderbell_3d.glb) | [View](thunderbell_3d/proof_sheet.png) |
| 17 | [The Tolling Hollow](tolling_hollow_3d/README.md) † | `tolling_hollow_3d` | 7,330 | 7,264 | [9,861](tolling_hollow_3d/shelf.glb) | [9,861](tolling_hollow_3d/tolling_hollow_3d.glb) | [View](tolling_hollow_3d/proof_sheet.png) |
| 17 | [Brinekeeper Barnacle](abbot_barnacle_3d/README.md) | `abbot_barnacle_3d` | 14,984 | 14,984 | [17,632](abbot_barnacle_3d/shelf.glb) | [17,828](abbot_barnacle_3d/abbot_barnacle_3d.glb) | [View](abbot_barnacle_3d/proof_sheet.png) |
| 19 | [Copycat Mirro](copycat_marcel_3d/README.md) | `copycat_marcel_3d` | 5,726 | 5,726 | [6,808](copycat_marcel_3d/shelf.glb) | [9,201](copycat_marcel_3d/copycat_marcel_3d.glb) | [View](copycat_marcel_3d/proof_sheet.png) |
| 20 | [Novice Nil](acolyte_nil_3d/README.md) | `acolyte_nil_3d` | 2,876 | 2,876 | [3,316](acolyte_nil_3d/shelf.glb) | [5,349](acolyte_nil_3d/acolyte_nil_3d.glb) | [View](acolyte_nil_3d/proof_sheet.png) |
| 20 | [The Attendant](attendant_3d/README.md) | `attendant_3d` | 9,583 | 9,583 | [9,713](attendant_3d/shelf.glb) | [9,735](attendant_3d/attendant_3d.glb) | [View](attendant_3d/proof_sheet.png) |
| 20 | [The Lanternbloom](chochin_3d/README.md) | `chochin_3d` | 3,478 | 3,478 | [3,874](chochin_3d/shelf.glb) | [8,376](chochin_3d/chochin_3d.glb) | [View](chochin_3d/proof_sheet.png) |
| 20 | [The Hollow Courier](hollow_courier_3d/README.md) † | `hollow_courier_3d` | 3,026 | 3,026 | [4,058](hollow_courier_3d/shelf.glb) | [4,058](hollow_courier_3d/hollow_courier_3d.glb) | [View](hollow_courier_3d/proof_sheet.png) |
| 20 | [The Sclera Seer](sclera_magus_3d/README.md) | `sclera_magus_3d` | 6,113 | 6,113 | [6,752](sclera_magus_3d/shelf.glb) | [7,048](sclera_magus_3d/sclera_magus_3d.glb) | [View](sclera_magus_3d/proof_sheet.png) |
| 20 | [The Stitched Sentinel](stitched_seraph_3d/README.md) | `stitched_seraph_3d` | 3,962 | 3,962 | [4,447](stitched_seraph_3d/shelf.glb) | [4,740](stitched_seraph_3d/stitched_seraph_3d.glb) | [View](stitched_seraph_3d/proof_sheet.png) |
| 22 | [The Ladder](the_ladder_3d/README.md) † | `the_ladder_3d` | 9,294 | 9,294 | [10,105](the_ladder_3d/shelf.glb) | [10,105](the_ladder_3d/the_ladder_3d.glb) | [View](the_ladder_3d/proof_sheet.png) |
| 22 | [The Quakewright](quakewright_3d/README.md) | `quakewright_3d` | 7,166 | 7,166 | [9,283](quakewright_3d/shelf.glb) | [9,915](quakewright_3d/quakewright_3d.glb) | [View](quakewright_3d/proof_sheet.png) |
| 23 | [The Brood Heart](brood_heart_3d/README.md) | `brood_heart_3d` | 37,756 | 37,756 | [37,972](brood_heart_3d/shelf.glb) | [38,013](brood_heart_3d/brood_heart_3d.glb) | [View](brood_heart_3d/proof_sheet.png) |
| 26 | [The Cutter Kites · Violet Eye](cutter_kites_twin_3d/README.md) ◇ | `cutter_kites_twin_3d` | 748 | 748 | [2,678](cutter_kites_twin_3d/shelf.glb) | [2,878](cutter_kites_twin_3d/cutter_kites_twin_3d.glb) | [View](cutter_kites_twin_3d/proof_sheet.png) |
| 26 | [Zip Zephyr](zip_zephyr_3d/README.md) | `zip_zephyr_3d` | 3,519 | 3,519 | [4,098](zip_zephyr_3d/shelf.glb) | [4,398](zip_zephyr_3d/zip_zephyr_3d.glb) | [View](zip_zephyr_3d/proof_sheet.png) |
| 27 | [The Cutter Kites · Cyan Eye](cutter_kites_3d/README.md) ◇ | `cutter_kites_3d` | 748 | 748 | [2,678](cutter_kites_3d/shelf.glb) | [2,878](cutter_kites_3d/cutter_kites_3d.glb) | [View](cutter_kites_3d/proof_sheet.png) |
| 27 | [The Gale Warden](gale_warden_3d/README.md) | `gale_warden_3d` | 8,270 | 8,270 | [9,374](gale_warden_3d/shelf.glb) | [9,918](gale_warden_3d/gale_warden_3d.glb) | [View](gale_warden_3d/proof_sheet.png) |
| 27 | [Lady Nimbus](lady_nimbus_3d/README.md) | `lady_nimbus_3d` | 6,356 | 6,340 | [7,259](lady_nimbus_3d/shelf.glb) | [8,105](lady_nimbus_3d/lady_nimbus_3d.glb) | [View](lady_nimbus_3d/proof_sheet.png) |
| 27 | [The Tailbiter Engine](ouroboros_engine_3d/README.md) | `ouroboros_engine_3d` | 1,690 | 1,690 | [1,918](ouroboros_engine_3d/shelf.glb) | [2,008](ouroboros_engine_3d/ouroboros_engine_3d.glb) | [View](ouroboros_engine_3d/proof_sheet.png) |
| 27 | [The Tailbiter Engine · Ring Rail](ouroboros_engine_rail_3d/README.md) † | `ouroboros_engine_rail_3d` | 2,604 | 2,604 | [2,664](ouroboros_engine_rail_3d/shelf.glb) | [2,664](ouroboros_engine_rail_3d/ouroboros_engine_rail_3d.glb) | [View](ouroboros_engine_rail_3d/proof_sheet.png) |
| 30 | [The Drain Wyrm · Head](drain_wyrm_3d/README.md) | `drain_wyrm_3d` | 2,108 | 2,108 | [2,848](drain_wyrm_3d/shelf.glb) | [2,919](drain_wyrm_3d/drain_wyrm_3d.glb) | [View](drain_wyrm_3d/proof_sheet.png) |
| 30 | [Frostbyte](frostbyte_3d/README.md) | `frostbyte_3d` | 4,239 | 4,239 | [5,019](frostbyte_3d/shelf.glb) | [5,590](frostbyte_3d/frostbyte_3d.glb) | [View](frostbyte_3d/proof_sheet.png) |
| 30 | [Grandma Freezerburn](icebox_gran_3d/README.md) ◇ | `icebox_gran_3d` | 2,402 | 2,402 | [3,330](icebox_gran_3d/shelf.glb) | [5,663](icebox_gran_3d/icebox_gran_3d.glb) | [View](icebox_gran_3d/proof_sheet.png) |
| 30 | [Elder Rime](saint_rime_3d/README.md) | `saint_rime_3d` | 6,102 | 6,102 | [9,226](saint_rime_3d/shelf.glb) | [12,415](saint_rime_3d/saint_rime_3d.glb) | [View](saint_rime_3d/proof_sheet.png) |
| 30 | [The Frostglass Oracle](snowglobe_oracle_3d/README.md) ◇ | `snowglobe_oracle_3d` | 6,873 | 6,873 | [10,840](snowglobe_oracle_3d/shelf.glb) | [15,043](snowglobe_oracle_3d/snowglobe_oracle_3d.glb) | [View](snowglobe_oracle_3d/proof_sheet.png) |
| 31 | [Baron Bubblegulp](bishop_bubblegulp_3d/README.md) ◇ | `bishop_bubblegulp_3d` | 5,435 | 5,435 | [7,305](bishop_bubblegulp_3d/shelf.glb) | [7,968](bishop_bubblegulp_3d/bishop_bubblegulp_3d.glb) | [View](bishop_bubblegulp_3d/proof_sheet.png) |
| 33 | [Little Tubbs](little_tubbs_3d/README.md) | `little_tubbs_3d` | 2,496 | 2,496 | [3,375](little_tubbs_3d/shelf.glb) | [4,333](little_tubbs_3d/little_tubbs_3d.glb) | [View](little_tubbs_3d/proof_sheet.png) |
| 33 | [The Lucky Bull](lucky_bull_3d/README.md) | `lucky_bull_3d` | 5,413 | 5,413 | [5,927](lucky_bull_3d/shelf.glb) | [6,022](lucky_bull_3d/lucky_bull_3d.glb) | [View](lucky_bull_3d/proof_sheet.png) |
| 36 | [The Brimdish Brawler](ozeki_kappa_3d/README.md) | `ozeki_kappa_3d` | 6,801 | 6,801 | [8,298](ozeki_kappa_3d/shelf.glb) | [8,315](ozeki_kappa_3d/ozeki_kappa_3d.glb) | [View](ozeki_kappa_3d/proof_sheet.png) |
| 36 | [Pom-Pom Pyra](pompom_pyra_3d/README.md) | `pompom_pyra_3d` | 5,672 | 5,672 | [6,314](pompom_pyra_3d/shelf.glb) | [6,493](pompom_pyra_3d/pompom_pyra_3d.glb) | [View](pompom_pyra_3d/proof_sheet.png) |
| 44 | [Grand Idol Thrum · Hand](idol_hand_3d/README.md) | `idol_hand_3d` | 956 | 956 | [1,348](idol_hand_3d/shelf.glb) | [1,492](idol_hand_3d/idol_hand_3d.glb) | [View](idol_hand_3d/proof_sheet.png) |
| 44 | [Grand Idol Thrum · Head](idol_head_3d/README.md) | `idol_head_3d` | 2,876 | 2,876 | [4,277](idol_head_3d/shelf.glb) | [4,445](idol_head_3d/idol_head_3d.glb) | [View](idol_head_3d/proof_sheet.png) |
| 45 | [The Riddlehoard](sphinxrechaun_3d/README.md) | `sphinxrechaun_3d` | 9,722 | 9,722 | [11,709](sphinxrechaun_3d/shelf.glb) | [12,153](sphinxrechaun_3d/sphinxrechaun_3d.glb) | [View](sphinxrechaun_3d/proof_sheet.png) |
| 45 | [The Eclipse Heart](eclipse_heart_3d/README.md) | `eclipse_heart_3d` | 6,972 | 6,972 | [10,943](eclipse_heart_3d/shelf.glb) | [15,606](eclipse_heart_3d/eclipse_heart_3d.glb) | [View](eclipse_heart_3d/proof_sheet.png) |
| 45 | [Madame Perigee, the Astrolabe Witch](madame_perigee_3d/README.md) | `madame_perigee_3d` | 7,426 | 7,426 | [7,862](madame_perigee_3d/shelf.glb) | [8,121](madame_perigee_3d/madame_perigee_3d.glb) | [View](madame_perigee_3d/proof_sheet.png) |
| 45 | [The Unborn Sun](unborn_sun_3d/README.md) | `unborn_sun_3d` | 8,316 | 5,804 | [6,097](unborn_sun_3d/shelf.glb) | [6,239](unborn_sun_3d/unborn_sun_3d.glb) | [View](unborn_sun_3d/proof_sheet.png) |
| 45 | [The Vesper Maw](vesper_maw_3d/README.md) | `vesper_maw_3d` | 6,170 | 6,170 | [7,369](vesper_maw_3d/shelf.glb) | [8,167](vesper_maw_3d/vesper_maw_3d.glb) | [View](vesper_maw_3d/proof_sheet.png) |
| 47 | [The Decanter](sommelier_3d/README.md) | `sommelier_3d` | 10,422 | 10,422 | [10,762](sommelier_3d/shelf.glb) | [10,820](sommelier_3d/sommelier_3d.glb) | [View](sommelier_3d/proof_sheet.png) |

## Keep the existing figures

| Dept | Figure | ID | Pack |
|:--|:--|:--|:--|
| 02 | Siphon | `siphon_3d` | loop |
| 09 | Gigawatt Gail | `gigawatt_gail_3d` | loop |
| 16 | The Clerk of Rime | `clerk_of_rime_3d` | station |
| 17, 08 | The Molten Minstrel · Ring-Moon Hat | `el_dorado_hat_3d` | attic |
| 17 | Conductor Ohm | `maestro_ohm_3d` | station |
| 17 | The Tolling Hollow · Small Bell | `tolling_hollow_small_3d` | station |
| 20 | The Molting Monarch | `molting_saint_3d` | loop |
| 20 | Taper, the Living Wick | `taper_3d` | loop |
| 23 | The Brood Heart · Larva Pod | `brood_pod_3d` | attic |
| 28, 16 | The Drowned Bather | `drowned_bather_3d` | station |
| 30 | Cubey | `icebox_cubey_3d` | station |
| 30 | Papa Fridge | `icebox_papa_3d` | station |
| 33 | The Gravehost | `anubis_3d` | loop |
| 33 | Madame Vesper | `madame_vesper_3d` | loop |
| 35, 10 | The Magnificent Cerebrax | `cerebrax_3d` | loop |
| 44 | The Gilt Wraith | `midas_jinn_3d` | attic |
| 45 | The Riddlehoard · Golden Eggs | `sphinxrechaun_pots_3d` | attic |
| 45 | The Lamplighter | `lamplighter_3d` | attic |
| Moon Buddies, 12 | The Four Phases | `four_phases_3d` | loop |

## Rebuilding

Source pack hashes and the pinned checkout are in the index. Placements reflect that source revision. Read current placements from the target branch when installing. The index records proposed substitutions, so check the separate production branch for adoption.

* [Five initial studies](tools/README.md) cover the dome, globe, masks, disk and bath. [Trill](the_soak_3d_trill/) is an additional change to the bath.
* [Posed geometry](tools/poses/README.md) covers Gale, Hollow, Orbit and Tide.
* [Inlays](tools/inlays/README.md) covers Face, Lantern, Parade and Workshop.
