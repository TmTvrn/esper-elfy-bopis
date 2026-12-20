"""Build a self-contained private review copy. Requires hydrated concept art."""
from pathlib import Path
import base64
import json
import mimetypes
import sys
from html import escape
from rail import sample, draw
from catalog import HERE, ROOT, read

output = Path(sys.argv[1])
catalog = read(HERE / 'catalog.tsv')
horror = read(HERE / 'horror.tsv')
images = [r for r in catalog if r['source'] == 'image']
holds = sum(r['state'] == 'redesign hold' for r in images)
pages = []


def url(file):
    data = file.read_bytes()
    if data.startswith(b'version https://git-lfs'):
        raise SystemExit('Hydrate ' + str(file))
    return 'data:' + mimetypes.guess_type(file)[0] + ';base64,' + base64.b64encode(data).decode()


def page(name, body):
    pages.append((name, f'<section id="p{len(pages)}">{body}</section>'))


def plan(name, file, alt):
    page(name, f'<img class="plate" alt="{alt}" src="{url(HERE / (file+".svg"))}">')


def art(name, file, color, title, tag, note, alt=None):
    asset = HERE / (file if Path(file).suffix else file + '.png')
    kind = 'art wide' if file=='fern' else 'art'
    page(name, f'<div class="{kind}" style="--accent:{color}"><img src="{url(asset)}" alt="{escape(alt or title)}">'
         f'<div class="caption"><div><b>{tag}</b><h1>{title}</h1></div><p>{note}</p></div></div>')


def ledger(name, heading, strap, cards):
    items = ''.join(f'<article style="--accent:{color}"><b>{key}</b><h2>{title}</h2><p>{detail}</p></article>' for key,title,detail,color in cards)
    page(name, f'<div class="inside"><b>DESIGN REVIEW    /    {name.upper()}</b><h1>{heading}</h1><p>{strap}</p><div class="ledger">{items}</div></div>')


rail = sample()
draw(rail)
plan('Station', 'station', 'Station expands 24 m north with the robot arcade west and ride-ons east.')
plan('Gates', 'gates', 'Two new 5 m gates. Follow the outside of Model Kits and Playsets from P2 and P1, then turn across the glass.')
plan('North', 'north', 'Two transverse aisles and a staff corridor serve the new 18 fixture envelopes.')
plan('Inlays', 'crossing-walks', 'Two paths skirt lifts B and C and return down the middle to a glass stream. Exit via the Garage or Skyway.')
plan('Section', 'sky', 'The Loop blocks the view up at the west gate. The east gate can see the rail across the open span.')
plan('Theatre', 'theatre', 'An optional eight-stop route behind two bends protects the public Loop.')
plan('Villa', 'villa', 'Bubble Villa. A 1.12 m high stone fin hides the table but leaves the roof visible from both approach heights.')

ledger('Checks','What fits on this floor.',
    'A 0.90 × 1.52 m cart fits inside a circle of radius 0.883 m. The margins below are beyond that circle. Test steering and crowds in 3D.', [
('STATION    /    36 cm','Round the shelves','Keep the west shelf and the east Playsets bay. Trim Ink Parade and Gloop Lab at the gates. The narrowest point on the crossing route is the existing P2 portal.','#88ccff'),
('NORTH    /    59 cm','Two ways home','The inlays use the inner lanes. Preserve both outer bypasses. The front gap narrows to 3.3 m at the lifts and the rear to 3 m. Exit south at either gate.','#68f9db'),
('LOOP    /    21 cm','Turn twice','Move the music wall 2.4 m west and rehang six cards in H3. Two 2.2 m doors lead off a 4 m quiet walk. Keep displays and visitors out of the turns.','#ffaf98'),
('SKY HALL    /    40 cm','Hear the train first','Shifting the track north by 0.5 m clears the old Attic wall. At the west gate the deck blocks the line to the stop. Open the roof over the east.','#ffc76e'),
('GOO    /    TWO HEIGHTS','Watch the roof','Keep the shell visible over the fin. Reveal the table at the turn. Rehang the displaced stock before building this case. The full lagoon still needs space.','#ff9dc8'),
('NEXT    /    WALK IT','Bring two carts','Test steering beside a stopped family. Check the staff doors, boarding, light leaks and signs. Hold the exterior ride until the terrain and Starfall conflicts are resolved.','#d8b3ff')])

def storyboard(name, heading, lead, frames, wide=False):
    kind = 'panoramas' if wide else 'studies'
    tiles = []
    for i,(title, caption) in enumerate(frames,1):
        if name=='Studies':
            title, file=title
            asset=HERE / file
        else:
            r, = [r for r in catalog if r['source'] == 'image' and r['name'] == title]
            asset=ROOT / r['file']
        tiles.append(f'<figure><img src="{url(asset)}" alt="{escape(title)}">'
                     f'<figcaption><b>0{i}　{escape(title)}</b><p>{escape(caption)}</p></figcaption></figure>')
    page(name, f'<div class="inside"><b>CONNECTED WORLDS　/　{escape(name.upper())}</b>'
         f'<h1>{heading}</h1><p>{lead}</p><div class="sequence {kind}">{"".join(tiles)}</div></div>')


ledger('Worlds','How one world leads to another.',
    'A walk from the spring to the north wing and back. These are proposals for Explore. The existing store still ends at the rear wall.', [
('01    /    AHEAD','Hide the giant','Let the mountain cut off the Tidekeeper’s eyes. One drop rises from the spring. Two steps later the rock opens and the creature comes into view.','#68f9db'),
('02    /    UNDERFOOT','Change the stride','A brass seam becomes two plug contacts west of the water. On the east bank, rubber treads sweep under a skiff. Both walks stay level.','#8dccff'),
('03    /    ALL AROUND','Design the edges','Set a workroom in shadow on the canyon rim. Leave a bright gap between the tools to frame a distant bridge. Give onlookers a place off the path.','#ffba6b'),
('04    /    OVERHEAD','Open the roof','Frame three passing lantern cars through a break in the canopy. Keep the middle quiet enough to hear one note arrive before the train.','#b8e775'),
('05    /    IN THE HAND','Change scale','Follow a miniature footbridge inside a bag into a real garden. On the way out, notice that the same view fits through a dollhouse window.','#ff9dc8'),
('06    /    ON RETURN','Find the spring again','Pair a violet spring symbol with words and an arrow at each turn. Check both directions at 0.95 and 1.65 m. Repeat with sound and motion off.','#d8b3ff')])
art('Promenade', 'sky-hall-promenade-v2.webp', '#70e5da', 'Walk above the fish.', 'SKY HALL   /   PAINTED REFERENCE     •     CHATGPT IMAGE',
    'Keep Mycel’s shopping bag, the brass tracks and the glass seams. The painting opens the roof too early. Use the section for the train reveal and run the cars west.',
    'Mycel carries a tiny pink house across glass tiles. Three lantern cars pass overhead.')
storyboard('Horizons', 'Decide where the sky appears.',
    'Four ways to frame a view. Give the busiest displays stretches of quiet on either side.', [
    ('Last Departure','One warm booth and a continuous edge lead into the dark train arches.'),
    ('Rain Garden','Let water and roots overlap in layers. Leave a clear opening for a passing cart.'),
    ('High Viaducts','Stand inside a shaded workshop. Look past the bench to the far canyon bridges.'),
    ('Sky Gardens','Break the overhead canopy into open rings. Let the train pass in and out of view.')], wide=True)
storyboard('Lagoon','The bridge fits inside a bag.',
    'A possible future garden. Only the miniature villa has a measured spot in Goo Falls.', [
    ('Pocket Forest','Start with a tiny bridge wrapped in clear film. Find the full-size span beneath your feet as you enter the garden.'),
    ('Lucky Tree','The coin makes a ring. Follow that same circle around the rail, with room to stop and look upward.'),
    ('Jelly Palm Lagoon','A level boardwalk curves past the cabanas. Its stepping stones are a pattern on the surface. Keep the far view open.'),
    ('Bubble Villa','Two palms frame a house across the water. Round an agate arch to discover the whole waterfront on the playset table.')])
art('Agate', 'agate-lagoon-v3.webp', '#ffaf98', 'The sofa gives it away.', 'JELLY PALM LAGOON   /   NANO BANANA 3     •     REFERENCE',
    'Mycel holds the red sofa beside a pink shell house. Borrow that scale change for the case on Station. The illustrated waterfront would need a separate site.',
    'A banded agate arch frames an alien shopper holding a red sofa beside a pink shell dollhouse. A broad path curves left along the water.')
storyboard('Studies','What survives the turn?',
    'A painted key sets the colour. The measured case determines the silhouette, the reveal and the size of the toy.', [
    (('Approach','lagoon-approach.svg'),'Keep the roof in view. The garden sketches test framing only.'),
    (('Turn','lagoon-turn.svg'),'A small sofa gives away the size of the house.'),
    (('First pass','agate-lagoon.webp'),'The original study established the banded arch.'),
    (('Painted key','agate-lagoon-v2.webp'),'Villa, palms, Mycel, Pocket and the turn guide anchor the final pass.')], wide=True)
storyboard('Lava','One river seen four ways.',
    'A possible connection across four world studies. The market, garden and dining room have no fixed positions in this sequence.', [
    ('T6 054 · Desert market','See a ribbon of lava run past the toys. Follow its light where the awning ends.'),
    ('T6 059 · Garden walkway','Let the channel disappear. Glimpse it again through windows in the floor between the benches.'),
    ('T6 017 · Downstairs dining','Lower the view to the height of a seated guest. The blue-inlaid arch now frames the entire fall.'),
    ('T6 023 · Ice cavern and lava river','Look beyond the fall to a forked tower. On the way back, catch the tower again through the canopy.')])

art('Railway', 'fern', '#88e6ca', 'The train floats home.', 'MOUNTAIN PARK   /   STUDY 02     •     GLASS RIVER',
    'From a hollow in the cliff, watch the train emerge out of the mist. Take a cart aboard and ride through the building, or follow the spray to the lower walk. New planting and waterfalls are exploratory.')


page('Route', f'''<img class="plate" src="{url(HERE / 'rail.svg')}" alt="Train around and through Mountain Park. Gold marks proposed rock cuts.">
<svg class="cars" viewBox="0 0 1600 1000" aria-hidden="true">{''.join('<g><rect x="-9" y="-6" width="18" height="12" rx="5" fill="'+col+'" stroke="#061727" stroke-width="2"/><rect x="2" y="-4" width="3" height="8" fill="#ffeccc"/></g>' for col in ['#ff72d5','#ff9008','#42dcff'])}</svg>
<div class="ride"><button id="run">Ride</button><input type="range" min="0" max="{rail['clock']}" step="0.05" value="0" aria-label="Scrub train lap"><output id="lap"></output></div>''')
art('Crossing', 'crossing', '#ffb958', 'Listen for the train.', 'SKY HALL   /   VIEW FROM THE PROMENADE     •     +10.8 m',
    'Keep all five metres open with a flush strip of glass over the river. The five-stop train crosses at Attic height. The Night Circuit still needs a drawing with stops at all three store levels.')
art('Goo', 'sluice', '#bafb36', 'The ceiling leaks.', 'MOUNTAIN PARK   /   DRAFT 02     •     S3   GOO FALLS',
    'Take the dry grate under Gloxnor’s hand. Green ropes fall into the side channels. A brass valve opens the well. The shelf stays dry and the six little monsters look up.')
art('Pocket', 'pocket', '#ffaac5', 'It’s raining in bed.', 'S3   /   A SECOND MOOD     •     SHARED SHELF TEST',
    'Try Pocket Weather and Night Jelly together in one old casting. Tip the bag and the river moves behind the bridge. The last drop lands on the blanket. The sleeper opens one eye.')
art('Robots', 'relay', '#80aaff', 'Click the halves together.', 'G1   /   RELAY WORKS     •     THE WEST GATE',
    'A robot’s rib cage becomes a cartridge tunnel. A player on each side can complete the controller. Mech kits sit by the game table. The old arcade upstairs becomes the Listening Room.')
art('Vehicles', 'canyon', '#ffad57', 'Ride the fault line.', 'R1 – R3   /   DRY CANYON     •     THE EAST GATE',
    'Loopwood and Dirt Angel get a bike wall. A crawler climbs the ladder beside a child-sized 4×4. Follow the moving shadow to the hovercraft wall. The skiff banks above, well out of reach.')
art('Teeth', 'grin-theatre-devoura.webp', '#ff827e', 'The curtain opens.', 'L1   /   GRIN THEATRE     •     THROUGH THE SECOND BEND',
    'Devoura lifts the velvet hem. Mab spins her ring beneath the teeth as Hushlurk peeks out. Beyond the guardian’s fingers the collector aisle glows red.')


def gallery():
    by = {r['id']: r for r in horror}
    ids = ['mab_milktooth','tessel_morrow','maw_maiden','critter-stitchglow',
           'critter-sillfang','critter-tanglegrin','critter-goop-gasp','critter-tarbelly',
           'critter-bristlebat','critter-bristlehorn','critter-rimejaw','critter-matchlight']
    cards = ''
    for k in ids:
        r = by[k]
        cap = r['home'].split(' · ')[0] + '    /    ' + ('CAST' if k in ids[:3] else 'STILL')
        cards += f'<figure><img alt="{r["name"]}" src="{url(ROOT / r["source"])}"><figcaption>{cap}<strong>{r["name"]}</strong></figcaption></figure>'
    page('Cast', '<div class="inside"><b>L1   /   THE AUDITION WALL     •     ORIGINAL REFERENCES</b><h1>Look under the slide.</h1>'
         '<p>Three cast members lead into nine stills. Flarefox, the tenth still, needs a new silhouette. The ball reaches Tanglegrin before it lands.</p>'
         '<div class="cards">' + cards + '</div></div>')


gallery()
plan('Cart', 'express', 'The Undertow is a reversible guided cart route beneath the store with four lift tables.')

# Repeating vector tiles demonstrate two texture velocities. No external sprites or render loop.
fluid = '''
<div class="inside"><b>TECHNIQUE STUDY   /   S3 + S7     •     SELECT A MATERIAL</b>
<h1>One current, two worlds.</h1>
<div class="controls"><button id="goo" aria-pressed="true">Goo Falls</button><button id="water" aria-pressed="false">Tideworks</button><button id="pause">Pause motion</button></div>
<svg class="fluid" viewBox="0 0 1480 425" role="img" aria-label="Two scrolling layers under a static iron grate, with freeze and water modes">
<defs>
<pattern id="cells" width="360" height="140" patternUnits="userSpaceOnUse">
<path fill="var(--mid)" d="M0 72Q45 40 90 60T180 55T270 66T360 72V140H0Z"/>
<path fill="var(--deep)" d="M26 112Q30 85 109 116Q188 128 216 95Q249 69 270 109T315 131H26Z"/>
<path fill="var(--mid)" d="M0 0H360V11Q250 7 194 32T0 24Z"/>
</pattern>
<pattern id="bubbles" width="300" height="140" patternUnits="userSpaceOnUse">
<g fill="none" stroke="var(--glow)" stroke-width="6"><ellipse cx="84" cy="67" rx="52" ry="20"/><ellipse cx="150" cy="32" rx="10" ry="6"/><path d="M170 102q44-30 100-19"/></g>
<path fill="var(--glow)" d="M35 99q39 5 61 31-77-6-61-31M198 27q60-22 77 5-46 14-77-5"/>
</pattern>
<pattern id="ribs" width="368" height="425" patternUnits="userSpaceOnUse">
<path fill="#091420" d="M0 0H93L42 41V378L93 425H0Z"/><path fill="#49566a" d="M7 0H33V425H7Z"/>
<path stroke="#192435" stroke-width="10" stroke-dasharray="6 36" d="M20 0V420"/>
<circle cx="190" cy="16" r="6" fill="#fea44f"/><circle cx="190" cy="409" r="6" fill="#fea44f"/>
</pattern>
</defs>
<rect width="1480" height="425" fill="var(--deep)"/>
<g class="slow"><rect x="-360" width="2220" height="425" fill="url(#cells)"/></g>
<g class="fast"><rect x="-300" width="2100" height="425" fill="url(#bubbles)"/></g>
<path stroke="#0d1e2c" stroke-width="60" d="M0 0H1480M0 425H1480"/>
<rect width="1480" height="425" fill="url(#ribs)"/>
</svg>
<div class="columns"><article><b>01    /    TEXTURE</b><p>Pan two tiles at different rates. Flip the highlight direction for water. Keep the grate fixed so the current has a visible speed.</p></article>
<article><b>02    /    GEOMETRY</b><p>In game, use an opaque channel, a few crest vertices and three tapered drip strips. Paint a wet rim into the texture. Skip screen refraction.</p></article>
<article><b>03    /    DISTANCE</b><p>Freeze the furthest channel behind the bend. Stop the UVs for reduced motion. The browser sketch tests the look. Profile a game material separately.</p></article></div></div>'''
page('Current', fluid)

ledger('Walks','Give each path a season.', 'Use violet to find the store. Let the surroundings change hue, shape and sound as you leave it. These are alternative walks to prototype.', [
('01    /    LUNA GARDEN','A canopy parts','A 4.8 m route skirts the airship. Copper leaves lean overhead, then open toward the heart window. Keep the direct walk and its view of the five skiffs.','#ffb65a'),
('02    /    SKY HALL','A bend in the river','Lead a luminous river under walkable glass. Let the light bend around a wheel print. Blue ribs and saffron stone make the two sides easy to tell apart.','#56e3da'),
('03    /    CROWN FERN','A walk above the roof','Take a 4 m treetop loop past the curled tips. Look down through lime fronds at the show. The brass rail hums just before a train enters the bore.','#a4e574'),
('04    /    GLASS RIVER','Raining upwards','Mist rises through the opening in a giant seed cup. Slip behind the falls or take a dry, sheltered 4 m terrace that meets it on the far bank.','#84caff'),
('05    /    NIGHT MEADOW','A dark return','A 4 m boardwalk descends by lift to a low bridge. Tiny pin lights appear in the ground. Keep the skiff orbit free of tall planting.','#db9eff'),
('06    /    REPEAT VISITS','Let one detail travel','A blue seed catches a ride on the last carriage. At the next stop, find it caught in the ferns. In quiet mode the seed is already there.','#ff97b9')])
ledger('Upstairs','Two different kinds of quiet.', 'Carry over the spiral, Pond, lift and Attic. Extend only the west side of the Loop. Leave a tall roof over the east canyon.', [
('L1     /     WEST • +5.4 m','The hidden yard','Rebuild north of the old theatre. Its former stage becomes the neutral approach. Release the pink light only after both turns.','#ff7569'),
('L2     /     OLD ARCADE','Listening Room','A quiet teal wall ripples with each note. Move all eight digital and tabletop bays plus Robots to G1. Keep drums, synths and Crown Chimes here.','#76e1c6'),
('L3 + L5     /     EAST','Clockwork parade','Wind-up shadows climb the brass arches above Marble Falls. The parade changes scale from life-size heroes to tiny figures inside the trim.','#ffcf64'),
('L4     /     SOUTH','Sky Canteen','Let warm kitchen windows and a red paper canopy lead to tables. Keep both booths and the family room on the calm side of the Loop.','#fa9567'),
('L6     /     COLLECTORS','Seven windows','Keep 30 concept references distinct from 27 temporary display fronts. Moonlop and Starlistener share a peg study. Rework their silhouettes.','#d5acff'),
('A1 – A4     /     +10.8 m','Orchard in the rafters','Pass the coral dollhouse, fractured violet crystal and soft cloud den on the way to a sunlit green village. Keep the overhead sixth boat visible.','#9fdf72')])
ledger('Capacity','Room for the next hundred.', 'The new wing adds 1,440 m² gross at ground level. Allow 300 m² for staff, 30 m² for the wall and gates, and 367.5 m² for two walks. That leaves 742.5 m² including aisles.', [
('204 STOCK IDS    /    47 BAYS','One selling home','Eleven products change department. Keep checkout compact. Twenty dry positions include fourteen stocked makers and six display samples.','#55e9c8'),
('454 CAST ROWS    /    423 ACTIVE','Keep parts with parents','Reserves and parts stay linked to their display. Grin alone has 32 active figures, 12 reserves, two held parts and 11 real product IDs.','#fe8c85'),
(f'{len(images)} STUDY IMAGES    /    {holds} HOLDS','Review the silhouette','Keep the movement, change the anatomy. Start with Flarefox, Mistowl and the ear-led vinyl group. Keep the earlier rocking mount and mammoth in the archive.','#e2acfc'),
('237 RESEARCH FAMILIES','Borrow the idea','530 archive views, plus 1,412 atlas sightings with 50 linked fronts. Borrow the action or the package structure. Keep research art off finished billboards.','#ffc664'),
('10 SHARED RAILS    /    120 FACINGS','Leave expansion room','Two rows of six 25 cm packs on each 1.5 m insert. Try two each in Goo, Relay, Vinyl and Atelier, one in Cloud and one in Skyway. Check actual pack depth.','#bef945'),
('2 UNPLACED    /    3 ART GAPS','Keep the gaps visible','Hold Critter 160 and the Ruffle and Raincurl pair, 175. Twill, Chimepuff and Sliding Ridge have room proposals with no matched master in the crosswalk.','#ffb770')])

data = json.dumps(catalog, ensure_ascii=False, separators=(',', ':')).replace('<',r'\u003c')
template = (HERE / 'book.html.in').read_text()
output.write_text(template.replace('TRAIN_HERE',json.dumps(rail['route'],separators=(',',':'))).replace('PAGES_HERE', ''.join(body for _,body in pages))
                  .replace('NAV_HERE', ''.join(f'<a href="#p{i}">{name}</a>' for i,(name,_) in enumerate(pages)))
                  .replace('CATALOG_HERE',data))
