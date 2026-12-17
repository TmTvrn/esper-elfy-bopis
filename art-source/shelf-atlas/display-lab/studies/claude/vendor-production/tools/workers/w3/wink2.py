from common import *
j = Job('toys/sludge-bunny-local-creature')
finish(j, None, None)
open(f'{j.out}/notes.md', 'w').write("""# Sludge Wink: what this folder holds and why

Astra has already processed this design in `studies/astra/finishing/wink/`: the editable vector wink (`wink.svg`), the collectible card with hanger (`wink-card.svg`), the three tear seals (`wink-seals.svg`) and the decals (`wink.webp`, `wink-front.webp`). Those are not redone here.

This folder adds only what Astra's set does not:

- `face.png`: the native raster die-cut of Neon's master, 1:1 (the master already carries clean alpha). Use it for raster shelf faces and texture tests next to Astra's vector.
- `mark.png`: the folded-plush W creature with its violet wink and pink droplet, cut out alone for shelf-edge headers and ornaments.

No `type.svg`: Astra's `wink.svg` already holds the Sludge Wink lettering as editable paths, so a second lettering set would only drift from it.
""")
