# Neon art against the owner's rule · neon/wonder-pilot b4a397d

Claude reviewer, read-only (nothing under `studies/neon` was edited). I compared each QA sheet with its Gallery plate in `casting/refs/<id>.jpg`; the plates were read from the dd5a7ae checkout, since only `studies/neon/**` was pulled here. The rule: honor the exact plate even when the working ID sounds like an animal, and fail any drift toward a recognisable Earth animal. **[V]** seen in the image, **[J]** judgement.

## Summary
| Item | Working ID / name | Verdict | Drift feature | Restore from the plate |
|---|---|---|---|---|
| Sign · Chimepuff Picnic | round-3/signs-local-life | **Pass** | none | none |
| Sign · Luna Line | round-3/signs-local-life | **Fail [J]** | the "Veyro breathing spiral" is a ribbed, pearly **nautilus or ammonite shell** | see below |
| Batch-2 | moon_harlequin / Lullabane | **Pass** | none toward animals | optional: single curled hood tip |
| Batch-2 | sporelight_drifter | **Pass** | none | none |
| Batch-2 | bin_brawler / Crushbin | **Pass** | none | none |
| Batch-2 | hush_behind / Hush-Behind | **Pass** | none | optional: cloak-back eyes |
| Batch-3 | cone_tusker / Lodecone | **Conditional fail [J]** | silhouette and skin: the cone flattens into a hump, mane plus tusks read as a lion or walrus face | tall bark cone, wooden skin |
| Batch-3 | ranger_gecko / Moplurk | not yet built | none | pre-check below |
| Batch-3 | spout_tortoise / Galltank | not yet built | none | pre-check below |
| Batch-3 | stripe_grinner / Skewshade | not yet built | none | pre-check below |

## Signs (round-3/signs-local-life, `local_life_signs_qa.png`) [V]
- **Chimepuff Picnic: pass.** The crest is a pleated porcelain steam belly with three brass whistle pipes, steam puffs and lanterns. It has no face, ears, wings or paws, and reads as Chimepuff anatomy (bellows and pipes) in colour and grey. The text is legible at 2 m and 8 m.
- **Luna Line: fail [J].** Above the title sits a white-violet spiral with radial ribs and pearl lustre. It reads at once as a **nautilus or ammonite shell**, an Earth mollusc, especially in the grey proof where it is the brightest shape. local-life.md describes Veyro as breathing air through a curl, with a swelling chamber, a pressure needle and three outlets venting in turn. Restore that machine-organ reading:
  - make the curl an open tube or bellows spiral, not a closed ribbed shell;
  - drop the septa ribs and the mother-of-pearl gradient;
  - tie the curl visibly to the gauge and the three aqua vents (they currently sit apart from the shell).
  The gauge, vents, moorings and title all pass.

## Batch-2 (QA 4-view and close-up sheets against the plates) [V images, J reading]
- **Lullabane (moon_harlequin): pass.** It keeps the plate's crescent-moon face, striped spindly limbs, long fingers, bell-hemmed skirt and curled shoes, so nothing reads as an animal. One drift from the plate, a costume detail and not a rule issue: the single curled hood tip became a **two-pronged jester cap with bells**. Restore the one-curl hood and the skirt spirals if you want closer plate fidelity.
- **Sporelight Drifter: pass.** The spotted cap, single violet eye-orb, cyan rim lights and four tentacle legs match the plate. The cap is now smooth cloth rather than faceted. The plate already reads as an original jelly-cap spore creature, and the cleanup doesn't push it toward a real jellyfish. Keep the hooked tip, which is the key non-Earth cue.
- **Crushbin (bin_brawler): pass.** It is a bin body with a lid brow, pink slat teeth, glowing eyes, pink boxing fists and caster feet. It is an object creature with no animal read.
- **Hush-Behind: pass.** It keeps the skeletal body, the grinning ball head on a striped stalk, the claw-fingered cloak and the many yellow eyes on the red lining. The back view is now a plain dark cloak; the original mesh had eyes on the back too. That is a fidelity note only, since the plate shows the front alone.

## Batch-3 · Lodecone (cone_tusker): conditional fail [J]
Evidence: `cone_tusker_4views_compare.png`, `cone_tusker_ref_closeup_cart.png`. The plate's identity is a **tall, pointed, bark-shingled cone** rising behind the head like a living drill bit, a spiky wooden ruff, deep-set blue eyes and two long blue-tipped tusks. The cleanup:
- **Silhouette:** the cone is lowered to a rounded shingled hump that trails back. From the front and in ¾ view the figure becomes "maned quadruped with two tusks", and the cone that made it unlike any Earth animal is lost.
- **Skin:** the bark-wood texture on the head and legs became smooth mint-green skin with a soft muzzle and cartoon brow. With the radial orange ruff, the face now reads as a **lion or walrus** at the close-up stop. At cart height it is a small hedgehog-like lump.

Restore:
- the cone's height and point (about the body's own height, apex up and back, as on the plate);
- bark grain and shingle overlap on the face, legs and tusks;
- the ruff as bark splinters on the cone's leading edge rather than a radial mane around the face.

The tusks, eyes and legs are fine. This is not yet a literal Earth animal, but it is the one model drifting toward one.

## Batch-3 pre-checks (no renders yet; plates read) [J]
- **Moplurk (ranger_gecko):** the plate is a ranger in a cap and webbing with a fanged grin, a long segmented tail ending in a **mossy green tuft**, and four splayed taloned hands. Risk: cleanup adds **toe pads, scales or a smooth lizard head**. Keep the cap brim, pouch harness, tail tuft and long arm-legs, and give the hands no round adhesive pads.
- **Galltank (spout_tortoise):** the plate is a translucent green **gall dome** veined in red, with a ring of **drip nozzles** around the rim and a hollow **tube-mouth neck with no head**. Risk: a domed shell on four stumpy legs is a tortoise unless the gall glow, the drip nozzles and the open tube end stay prominent. Never add a head, beak or eyes on the neck.
- **Skewshade (stripe_grinner):** the plate is a flat pale mask face with huge eyes and a fixed grin on a long neck, with thin **broken-stick limbs** ending in rake fingers. Risk: rounding the joints and adding more legs makes a **spider or stick insect**. Keep the four limbs, the angular kinks and the mask head, and don't add stripes as body segments.

## Notes
- The Neon QA sheets claim "STRICT ZERO-EARTH-ANIMAL AUDIT PASS" for both signs. That check looks for birds, cats, ears, paws, wings and faces, so it cannot catch a shell or other invertebrate read. Suggest adding shells, tentacled sea life and insect segments to Neon's checklist.
- Batch-2 also has `polish/*/refmatch_compare.png`; I reviewed the QA sheets the brief named, not the polish passes.

## Neon v2 and Vitreel · neon/wonder-pilot 697aad3
Sources: the QA sheets under `batch-3/polish/qa/` and `batch-4/qa/vitreel/` (LFS pulled for those PNGs only), compared with `casting/refs/<id>.jpg`. Read-only. **[V]** seen, **[J]** judgement.

| Model | Rule | Codex's asks | Drift from the plate |
|---|---|---|---|
| **Moplurk v2** (ranger_gecko) | **Fail [J]: sense organs and snout** | grin and teeth ✔, pale lower jaw ✔, splayed clawed fingers ✔, no toe pads ✔; **"little black eye slits" ✘** | see below |
| **Galltank v2** (spout_tortoise) | **Pass** | faceted tank ✔ (glassy gall, with bark only at the base), scalloped brass lip ✔, angular split feet ✔, headless spout ✔ | legs and bark tone (below) |
| **Vitreel B4** (vitreel, G47) | **Pass** | iris at 68.3 % ✔, jewel wings ✔, 7 shards ✔ | minor (below) |

- **Moplurk v2 [V images, J reading]:**
  - **What changed:** the plate's face is a flat, squinting grump. It has heavy lids, small sour yellow eyes under the cap brim, a short muzzle and a frill of cheek spikes. v2 replaces it with a **long rounded snout with nostrils** and **large round bright-yellow eyes with vertical black slit pupils**, and drops the lids and cheek frill. In the close-up and ¾ panels the head reads as a **crocodile or monitor-lizard head** wearing a cap. At cart height the v1 and v2 silhouettes are nearly the same, so the problem shows only at inspection distance.
  - **Restore:**
    - shorten and flatten the muzzle to the plate's depth;
    - narrow the eyes into half-lidded squints, with the slits small inside a dull yellow almond;
    - add the brow ridge under the cap brim and the cheek spike frill;
    - keep the new grin, jaw and hands.
- **Galltank v2 [V]:** No head, five drip nozzles and the open tube mouth, so it does not read as a tortoise. Two drifts from the plate:
  - **Legs:** they are now long, thin pale-tan stilts. The plate has short, rooty, reddish-bark legs splayed low, so v2 stands much taller.
  - **Bark:** the rooty red bark and the pore nodules under the rim became smooth striped tan.
  Restore the low stance and the bark grain on the base and legs. The dome's red-vein network is lighter than on the plate but present.
- **Vitreel B4 [V]:** It is a stained-glass rocket form with a rose-window eye; the iris sits at about 68 % of height on the front view, and there are 7 shards, red, yellow and blue. Minor drift: the wings are shorter and splay less than on the plate, and the eye fills less of the rose. It stays a thin slab in side view, as the original was. No Earth-animal read.
- **Note:** Neon's QA sheets again report passes without an Earth-animal criterion. The Moplurk snout and eye drift is exactly the kind of change a "no toe pads" check alone misses. Add eye shape and snout length to the Moplurk checklist.

**Lead's note on Moplurk v2:** I compared `ranger_gecko_v2_qa.png` with `casting/refs/ranger_gecko.jpg` myself. The plate is itself lizard-like, and Codex has ruled that the Gallery takes precedence over silhouette checklists. So I classify this as **fidelity drift, not a rule fail**. The drift: v2 has large round, bulging yellow eyes with big vertical slits, and a rounder, longer snout. The plate has half-lidded, squinting eyes under the cap brim and a shorter, flatter muzzle. Keep v2's grin, jaw and hands.
