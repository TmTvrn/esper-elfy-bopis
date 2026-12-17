import json, csv, sys
from pathlib import Path
M = Path(sys.argv[1])
REF = "../../../../../astra/packaging/references/"   # from sets/<brand>.md
CAST = "../../../../../../casting/refs/"
rows = list(csv.DictReader(open(M / "merch.tsv"), delimiter="\t"))
S = {
"bohemian-blends": dict(brand="Bohemian Blends", hero="Spiral-cuff knit wrap with the Bohemian Blends hangtag (prompt: `retail/bohemian-blends-hangtag.txt`). The tag's double spiral is stitched into the turned cuff, so the shopper can match garment to sign.",
  who="**Pellune** (local-life.md: two open listening loops, a soundstone in each). Gallery: `twitchbit.jpg`, `vitreel.jpg`.", refs=["twitchbit.jpg","vitreel.jpg"],
  moment="A Pellune turns back the cuff of a deep plum wrap with one hand to show the tangerine spiral, the hangtag swinging on its ochre cord. Both listening loops pass through the bound openings and the soundstones hang clear of the knit. A young Pellune beside them wears the spiral-crown hat, crown spiral facing the camera.",
  materials="Chunky plum knit with tangerine binding stitch and magenta cuff lining; uncoated card hangtag with foil spiral (purple to bronze to gold) and brass eyelet; doubled ochre braided cord; brushed brass for the clasp.",
  use="Tangerine and vermilion carry the tag and binding; the olive-gold pair is the foil; the near black is the photo ground, not a garment colour."),
"sipzip": dict(brand="SipZip", hero="Reusable bottle range with interchangeable grip bands (prompts: `retail/sipzip-bottle-lineup.txt`, `retail/sipzip-in-use.txt`).",
  who="**Vellu** (local-life.md: a curl catches drops above three pressure lenses). Gallery: `bubble_wisp.jpg`, `drip_harpist.jpg`.", refs=["bubble_wisp.jpg","drip_harpist.jpg"],
  moment="A young Vellu sits on the endcap step and stretches a lime grip band over a fuchsia bottle with three flexible pads, the loop cap hooked on one finger. The swapped band is mid-roll, so the gesture reads. Its crest curl tips toward the bottle's spout.",
  materials="Translucent tinted bottle bodies with a visible waterline; frosted silicone-look grip bands; glossy loop caps; peg card in uncoated board; blister in clear PET.",
  use="One body colour per bottle (cyan, pink, orange, violet, lime); orange is the shared accent for caps and the header card."),
"calyx-orbit": dict(brand="Calyx Orbit", hero="The six-petal listening flower at the turn into the bohemian room, with the night bloom pin and orrery stand in the adult case (prompts: `retail/calyx-orbit-flower.txt`, `calyx-orbit-pin.txt`, `calyx-orbit-cuff.txt`).",
  who="**Lumae** (local-life.md: faces inside a hollow crystal chime; the little passenger grows a first prism). Gallery: `sporelight_drifter.jpg`, `amethyst_crawler.jpg`.", refs=["sporelight_drifter.jpg","amethyst_crawler.jpg"],
  moment="An adult Lumae clips the second night bloom pin into the orrery stand and turns the copper ring with one finger, its chime face reflecting in the moonstone. The little passenger leans over the table edge and presses the lit petal of a kids bracelet.",
  materials="White enamel petals, cloudy moonstone, rose-gold copper wire for stems and rings; mauve flocked case with a blind petal impression; kids line in soft-touch translucent plastic with broad rounded petals.",
  use="Ivory and dusty rose are the enamel and metal; the rust tone is the copper stem in shadow; deep plum is the case and backdrop."),
"bloblight": dict(brand="BlobLight", hero="The warm and cool table lamp pair (prompt: `gear/bloblight-lamp-pair.txt`, finish study `studies/finish-bloblight.txt`).",
  who="**Liloon** of Moon Buddies (local-life.md: steers by shifting the weight of a moon along its cradle). Gallery: `selene.jpg`, `nebula.jpg`.", refs=["selene.jpg","nebula.jpg"],
  moment="A Liloon in the reading fort leans to look through the hollow of the blob drop night light, its moon rolled to the near side of its cradle and lit amber by the inner rim. One open book rests in the blob book rest beside it.",
  materials="Thick translucent tinted resin with a milky inner rim; dark bronze foot; walnut tabletop for staging; window carton cut to frame the lamp's hollow.",
  use="Peach and amber for the warm lamp and its pool of light; indigo and cobalt for the cool lamp; orange is the logo's outline highlight."),
"pogoform": dict(brand="Pogoform", hero="Modular play furniture set staged as a sofa and as a fort (prompt: `gear/pogoform-play-furniture.txt`).",
  who="Two young **Tirri** (local-life.md: a single string hangs inside the youngest crest). Gallery: `drip_harpist.jpg`, `prism_heddle.jpg`.", refs=["drip_harpist.jpg","prism_heddle.jpg"],
  moment="One young Tirri tips the saffron arch onto the two red bolsters while the other waits outside with the violet pouf, their crest strings swinging. Under the full-size set, the mini play set repeats the fort in the same colours.",
  materials="Corduroy and short-pile upholstery with cream topstitch; foam cores that compress at the seams; stitched fabric band instead of a box for floor pieces; aubergine trim with oversized running stitch.",
  use="Saffron, red, green and cobalt are the four piece colours, in that logo order; oxblood and navy are shadow tones for seams and the trim edge."),
"zoomkin": dict(brand="Zoomkin", hero="Zoomkin hover scooter with oval lift pads (prompt: `gear/zoomkin-hover-scooter.txt`).",
  who="A young **Veyro** (local-life.md: breathes air through the curl; three outlets vent in sequence). Gallery for the swept silhouette: `chromadrift.jpg`.", refs=["chromadrift.jpg"],
  moment="A young Veyro buckles the Zoomkin helmet at the test path mirror. A rear port leaves its breathing curl free, and the long Z sweeps from blue to orange across the shell. The demo scooter waits behind with its lift pads clear of the floor.",
  materials="Gloss blue helmet shell with orange lower sweep and matte strap; satin metal lift-pad cores with cobalt rings; foam grip covers with one orange pinstripe; open-front carton showing the shell.",
  use="The three oranges run the `kin` and the brushstroke; the blues run `Zoom` and the deck; keep both families separate on each product."),
"gunkworks": dict(brand="Gunkworks", hero="Gloop Lab mixing kit with Bubblepox squeeze pump (prompt: `toys/gunkworks-mixing-kit.txt`).",
  who="A **Fold** (local-life.md: grows from a well of ink; a paper strip reads a parcel and compresses to leave a seal). Gallery: `windup_envoy.jpg`, `springjeer.jpg`. The kit's own toy stays `bubblepox.jpg`.", refs=["windup_envoy.jpg","springjeer.jpg","bubblepox.jpg"],
  moment="A Fold in the Gloop Lab apron presses its paper strip down on a gauge-cap jar of lime goo, leaving a fresh seal on the label. The Bubblepox pump sits beside the mixing cup, hose connected.",
  materials="Wipe-clean coated apron fabric with screen-printed letter machinery; clear PET jars with silver gauge caps; matte black board with selective gloss on fluids; satin silver ink on collars.",
  use="Lime and violet are the two fluids; orange is the number tab and warning plate; near black is the board."),
"precision-finish": dict(brand="Precision Finish", hero="Precision Finish model-paint set with six pots and a half-painted resonator shell (prompt: `gear/precision-finish-craft-paints.txt`).",
  who="**Rill**, off-shift bell-cab driver (local-life.md: hears a curb call with six tuning pins; higher middle lens). Gallery: `antennarch.jpg` for the curling fingers.", refs=["antennarch.jpg"],
  moment="Rill leans over the model painting bench and pulls one curved stripe across the bare grey edge of a resonator shell with the ribbon brush. Its higher middle lens follows the stroke; two fingers steady the shell.",
  materials="Grey resin shell with a deep lustrous painted section; brushes with silver ferrules; six pots with indigo, blue, red, orange, gold and pearl lids; chrome-rim badge on the apron; flat-pack honeycomb rack in cobalt-painted board.",
  use="Pale silver for chrome highlights, red and blue for the emblem rim and honeycomb, deep blue for the footer band."),
"dead-battery-society": dict(brand="Dead Battery Society", hero="Fragrance poster with the preserved lean and layered outfit (prompt: `retail/dead-battery-society-fragrance.txt`).",
  who="The existing casting: **ink-violet pleated face, three amber eyes, soft three-pad grips** from the fragrance prompt. Gallery: `prism_heddle.jpg`, `drip_harpist.jpg`. Preserve the pose Steven singled out.", refs=["prism_heddle.jpg","drip_harpist.jpg"],
  moment="The same model, elbows on the counter, hangs the gold heart charm from the neck of the battery-cap mini spray, wearing the acid-lime heart-scatter long sleeve. The daydream look stays; only the hand position changes.",
  materials="Faceted plum-pink glass, black cap with hot pink X; gold-tone heart charm; lime jersey with tiny black hearts; torn purple and tangerine paper for the display ground; three-bottle strip carton.",
  use="Lime and amber come from the battery row; orange and violet are the torn papers; pink is the bottle; near black is the outline."),
"ravine-club": dict(brand="Ravine Club", hero="Canyon daypack with a meandering river zipper (prompt: `gear/ravine-club-trail-pack.txt`).",
  who="A **Sapwell** on the trail (local-life.md: collects sap in a lantern with a single turning wick). Gallery: `lampstalker.jpg`, `resin.jpg`, `fadefrond.jpg`.", refs=["lampstalker.jpg","resin.jpg","fadefrond.jpg"],
  moment="A Sapwell kneels at the trail patch wall and holds an embroidered river patch against a plant toy to compare the leaf. The river zipper pull swings from the daypack on its back, and its lantern lights the patch.",
  materials="Stepped orange canvas panels with heavy stitching; blue coated zipper and metal pull with cream cord; olive and blue embroidered patches; navy topographic sit pad with raised contours.",
  use="Sandstone orange and rust for the canvas and lettering; olive pair for patches and the CLUB line; cream for cord and paper; near black for outlines."),
}
for slug, s in S.items():
    pal = json.load(open(M / "swatches" / f"{slug}.json"))
    comp = [r for r in rows if r["brand"] == s["brand"]]
    L = [f"# {s['brand']} · merch set", "",
         f"Practice brief by W9. Board: **{comp[0]['board']}**. Reference: [`{Path(comp[0]['reference']).name}`]({REF}{comp[0]['reference'].split('references/')[1]}). Palette card: [`../swatches/{slug}.png`](../swatches/{slug}.png) with provenance in [`{slug}.json`](../swatches/{slug}.json). Names, products and placements are proposals.", "",
         "## Hero product", "", s["hero"], "",
         "## Companions", "", "| Item | Category | Sign | Shopper does | Priority |", "| --- | --- | --- | --- | --- |"]
    for r in comp:
        L.append(f"| {r['item']} | {r['category']}{' · toy-led' if r['toy_led']=='yes' else ''} | {r['sign_line']} | {r['shopper_does']} | {r['priority']} |")
    L += ["", "## In use", "", f"Resident: {s['who']}", "", s["moment"], "",
          "Gallery links: " + ", ".join(f"[`{x}`]({CAST}{x})" for x in s["refs"]) + ". Borrow how the body sees, moves or grasps; no humans, no familiar Earth animals.", "",
          "## Palette", "", "Sampled with Pillow and OpenCV by `../make_swatches.py` (5×5 median at the pixel given; k-means in Lab, fixed seed).", "",
          "| Hex | Name | Source file | x, y |", "| --- | --- | --- | --- |"]
    for w in pal["swatches"]:
        L.append(f"| `{w['hex']}` | {w['name']} | `{Path(w['file']).name}` | {w['x']}, {w['y']} |")
    L += ["", s["use"], "", "## Materials", "", s["materials"], ""]
    (M / "sets" / f"{slug}.md").write_text("\n".join(L))
print("ok", len(S))
