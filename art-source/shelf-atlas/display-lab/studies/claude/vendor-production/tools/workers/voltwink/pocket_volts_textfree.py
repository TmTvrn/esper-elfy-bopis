#!/usr/bin/env python3
"""pocket-volts surface with a text-free primary plate (Astra, issue #1, 00:15: keep the cell inserts text-free).

Runs tools/workers/surfaces-D/plates_d.py's own build for 'pocket-volts' with the slug added to its
PRIMARY_TEXTFREE set in this process only (plates_d.py is not edited): plate.png equals plate-textfree.png,
the atlas, game WebPs and proof are built without the lockup, and plate-lockup.png keeps the lettered reference,
which now pairs with the Voltwink mark (derivatives/faces/gear__chargepoint-mini-packs/mark.png).

Regenerate: VP_MASTERS=<checkout of neon/vendor-art or any dir> python tools/workers/voltwink/pocket_volts_textfree.py
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'surfaces-D'))
import plates_d as PD

PD.PRIMARY_TEXTFREE = set(PD.PRIMARY_TEXTFREE) | {'pocket-volts'}
PD.run('pocket-volts')
out = PD.VP / 'derivatives/surfaces/pocket-volts'
pj = json.load(open(out / 'plate.json'))
pj['regenerate'] = f'VP_MASTERS=<checkout of neon/vendor-art or any dir> python {PD.VPR}/tools/workers/voltwink/pocket_volts_textfree.py'
pj['parent_brand'] = {'brand': 'Voltwink', 'product': 'Power Duo', 'parent_job': 'gear/chargepoint-mini-packs',
                      'note': 'Parent renamed from the reference name to Voltwink / Power Duo (Astra, issue #1, 00:15 and 00:17); plate.png is text-free; plate-lockup.png pairs with the Voltwink mark.'}
json.dump(pj, open(out / 'plate.json', 'w'), indent=1, ensure_ascii=False)
print('pocket-volts', pj.get('primary'))
