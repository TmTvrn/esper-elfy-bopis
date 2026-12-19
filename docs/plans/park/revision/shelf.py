"""Reference filing proposals. Never infer a sale, model, or asset licence from a sighting."""
import json
import re
from html import unescape

# The first forty concept scenes are curated families. Preserve their world even
# when the depicted toy is also a vehicle, a playset, or a piece of furniture.
WORLDS = dict(enumerate("""
S7 S5 L2 A2 A4 S8 L3 G1 L5 A1
S8 S5 S7 A4 L5 S8 A4 S5 A2 S3
S2 S2 G1 A1 S6 A4 S7 L3 A4 G1
S6 L3 S7 S8 S7 A1 A2 A2 A4 S6
""".split(), 1))
# The sign studies, fixture drawings, and alternate character views at the back.
WORLDS.update(enumerate("""
L6 A1 S6 L5 R2 G1 A4 A1 S2 S7
S6 S5 G1 S2 A1 A4 L2 S8 A1 S8
S8 R2 S5 A1 R1 S8 L6 A2 A1 A2
S6 R2 G1 A3 S4 L6 S9 S9 A4 A1
A1 L2 G1 S5 A3 R2 R2 S1 R2 S5
A4 S1 A3 S1 S6 S1 A3 R2 R2 R3
R3 A4 A4
""".split(), 135))
DEPARTMENTS = {
    'A1': 'Dolls|Dress-up|Miniatures|Accessories|Dollhouses|Fashion|Pretend play',
    'A2': 'Magic|Optical toys|Detective|Puzzles|Fantasy goods',
    'A3': 'Plush|Books',
    'A4': 'Outdoor|Garden kits|Nature|Adventure playsets|Expedition',
    'G1': 'Robots|Video games|Board games|Arcade|Electronics|Electronic pets|Games|Electronic games',
    'L2': 'Music',
    'L3': 'Wind-up toys|Marble runs|Marbles|Mechanical toys',
    'L5': 'Figures|Theater|Fantasy playsets|Circus|Fantasy|Castle playsets|Characters|Character toys|Animal figures',
    'L6': 'Collectibles|Boxed toys|Novelty',
    'R2': 'Ride-ons',
    'S1': 'Wishlist|Retail',
    'S2': 'Arts & crafts|Paper craft|Stickers',
    'S3': 'Slime',
    'S5': 'Construction|Dinosaurs|Model kits',
    'S6': 'Sports|Play forts|Infant toys|Balls',
    'S7': 'Water play|Bubbles|Ocean|Bath toys|Science',
    'S8': 'Vehicles|Playsets|Space|Trains|Flight|Rescue playsets',
    'S9': 'Store scenery|Mascots|Display|Decor|Set pieces|Unclear',
}
TYPES = {cat: z for z, cats in DEPARTMENTS.items() for cat in cats.split('|')}


def home(scene, item):
    name = item['name'].casefold()
    cat = item['category']
    if name == 'robot commander' or 'game pack' in name or 'game shelf' in name:
        return 'G1'
    if 'monster high' in name:
        return 'A1'
    if re.search(r'\b(bmx|tricycle|motorcycle|bicycle|bike|bicycles|bikes|roller skates?|scooters)\b', name):
        return 'R1'
    if 'skateboard' in name:
        return 'S6'
    if cat in ('Robots','Electronic games','Video games','Board games','Games','Arcade'):
        return 'G1'
    if cat in ('Vehicles','Ride-ons','Wishlist'):
        if 'hover car' in name or 'hovercraft' in name:
            return 'R3'
        if 'jeep' in name:
            return 'R2'
    if scene == 120 and 'teeth' in name:
        return 'L1'
    return WORLDS.get(scene, TYPES[cat])


def include(root, add):
    atlas = root / 'art-source/shelf-atlas'
    path = atlas / 'data.js'
    scenes = json.loads(path.read_text().split('window.ATLAS = ', 1)[1].strip().rstrip(';'))
    pack = atlas / 'pack-study'
    fronts = dict(re.findall(r'^  \["(\d+-\d+)","([^"]+)"', (pack / 'index.html').read_text(), re.M))
    for scene in scenes:
        n = scene['id']
        for j, item in enumerate(scene['items'], 1):
            k = f'{n:03}-{j:02}'
            z = home(n, item)
            detail = item['category'] + ' · ' + item['pack']
            if k in fronts:
                detail += ' · front ' + unescape(fronts.pop(k))
                if not (pack / 'refs' / (k + '.jpg')).is_file():
                    raise ValueError(k)
            add('atlas', k, item['name'], z, 'sighting · ' + item['kind'], detail, path)
    if fronts:
        raise ValueError('Unlinked package studies ' + str(fronts))
