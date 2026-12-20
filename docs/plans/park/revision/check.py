"""Check the book's evidence and simulate an intake without adding photos."""
from collections import Counter
from unittest.mock import patch
import xml.etree.ElementTree as ET
import catalog as c
import crossing
import connections

rows, issues = c.compile_plan()
assert not issues, issues
by_source = Counter(r[0] for r in rows)
assert by_source['stock'] == 204 and by_source['bay'] == 47
atlas = {r[1]: r for r in rows if r[0] == 'atlas'}
assert len(atlas) == 1412 and sum(' · front ' in r[6] for r in atlas.values()) == 50
for k,z in [('041-03', 'R1'), ('041-04', 'R2'), ('070-03', 'R3'), ('133-01', 'G1')]:
    assert atlas[k][3] == z
assert by_source['cast'] == 454 and by_source['research'] == 237
assert all(r[0] == 'image' and r[5] in {'reference only', 'archive only'}
           for r in rows if r[3] == 'REF')
images = {r[1]: r for r in rows if r[0] == 'image'}
assert set(images) == set(c.photos(c.STUDIES))
logos = [r for k,r in images.items() if k.startswith('esper-elfy/logo/')]
assert len(logos) == 3 and all(r[3] == 'REF' and r[5] == 'archive only' for r in logos)
assert images['esper-elfy/external-ai-night-garden.jpeg'][3:6] == ['REF', 'Reference library', 'reference only']
customers = [r for r in images.values() if r[6].startswith('Customer candidate')]
assert len(customers) == 30 and all(r[3] == 'REF' for r in customers)
for sketch, photo in [('weather-bag', 'Pocket Forest'), ('jelly-bed', 'Jelly Nightlight')]:
    study, = [r for r in rows if r[:2] == ['sketch', sketch]]
    original, = [r for r in images.values() if r[2] == photo]
    assert study[3] == original[3] == 'S3'
    assert photo in study[6] and sketch in original[6]
assert sorted((r[0], r[1]) for r in rows if r[3] == '-') == [('number', '160'), ('number', '175')]
horror = c.read(c.HERE / 'horror.tsv')
assert len({r['id'] for r in horror}) == len(horror)
for r in horror:
    assert (c.ROOT / r['source']).is_file(), r['id']
ids = {r[1] for r in rows if r[0] == 'stock' and r[3] == 'L1'}
assert len(ids) == 11
assert sum(int(r['current_units']) for r in c.read(c.PARK / 'products.tsv') if r['product_id'] in ids) == 37
for r in rows:
    if r[0] == 'cast' and r[3] == 'L1':
        assert any(h['id'] == r[1] for h in horror)
assert [r[1] for r in rows if r[0] == 'bay' and r[3] == 'G1'] == c.GAME
crossing.clearance()
connections.validate()
for plate in ('station', 'north', 'theatre', 'express', 'rail', 'crossing-walks', 'gates', 'villa', 'sky', 'lagoon-approach', 'lagoon-turn', 'sky-hall-view'):
    ET.parse(c.HERE / (plate + '.svg'))

# One repeated byte sequence and 100 novel ones. Do not create, edit or stage real images.
photos, digest = c.photos, c.digest
incoming = [f'inbox/qa/{i:03}.jpg' for i in range(101)]


def virtual_files(directory):
    return photos(directory) + (incoming if directory == c.STUDIES else [])


def virtual_digest(path):
    if path.parent == c.STUDIES / 'inbox/qa':
        return path.stem if path.stem != '100' else '000'
    return digest(path)


with patch.object(c, 'photos', virtual_files), patch.object(c, 'digest', virtual_digest):
    test, warnings = c.compile_plan()
assert len(test) == len(rows) + 101
assert sum(i.startswith('Review image inbox/qa/') for i in warnings) == 101
assert Counter(r[5] for r in test if r[1] in incoming) == {'unassigned': 100, 'duplicate review': 1}
assert all(r[3] == '-' for r in test if r[1] in incoming)
assert [r for r in test if r[1] not in incoming] == rows
print('Sources, image roles, 11 theatre products, nine Relay bays, twelve SVGs and 101 simulated arrivals passed.')
