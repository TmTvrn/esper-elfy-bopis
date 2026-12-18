# Receipt: Neon surface masters

Merged at 2026-12-18T00:16:54Z from `tools/receive_surfaces.py` runs per wave (`origin/neon/vendor-art` up to `ff94f29`) and the worker rows in `_receipt/*.tsv`. Briefs are from `origin/codex/vendor-production:coordination/vendor/nano/surfaces/briefs.tsv`.

**36 masters, 36 plated, 0 layered originals.**

Note: `receive_surfaces.py --slug` rewrites RECEIPT.tsv with only the slugs of that run. Merge rows back by slug (keep the sha256) after a partial run.

The masters stay where Neon committed them, and layered originals (PSD, PSB, multi-page TIFF) are read but never flattened, re-encoded or moved. Plates in `derivatives/surfaces/<slug>/` link each master by its repo path.

| State | Slug | Master | Commit | sha256 | Size | Alpha | Layers | Prompt | Brief | Plate |
|---|---|---|---|---|---|---|---|---|---|---|
| plated | bluebellion | `01-night-market/bluebellion/bluebellion.jpg` | `e4b5c9a` | `4f83b40362a7` | 1344×756 RGB | no | 1 | `prompt.txt` | Paired jar stamps | `bluebellion/` |
| plated | brightseed | `01-night-market/brightseed/brightseed.jpg` | `e4b5c9a` | `ab6ba05f67e1` | 1024×1024 RGB | no | 1 | `prompt.txt` | Mixer bottle medallion | `brightseed/` |
| plated | citralore | `01-night-market/citralore/citralore.jpg` | `53de2b7` | `4c088af2b813` | 1024×1024 RGB | no | 1 | `prompt.txt` | Clasp seal | `citralore/` |
| plated | embercup | `01-night-market/embercup/embercup.jpg` | `e4b5c9a` | `2eee6ca1bc83` | 1024×1024 RGB | no | 1 | `prompt.txt` | Cocoa lid | `embercup/` |
| plated | fireroot | `01-night-market/fireroot/fireroot.jpg` | `53de2b7` | `1112deaa6c18` | 1344×756 RGB | no | 1 | `prompt.txt` | Pickle band | `fireroot/` |
| plated | icespore | `01-night-market/icespore/icespore.jpg` | `f69494f` | `9b8e751059fa` | 1024×1024 RGB | no | 1 | `prompt.txt` | Slush handle | `icespore/` |
| plated | moonmilk | `01-night-market/moonmilk/moonmilk.jpg` | `f69494f` | `ea34d9191d50` | 1344×756 RGB | no | 1 | `prompt.txt` | Folding sleeve | `moonmilk/` |
| plated | petalwhip | `01-night-market/petalwhip/petalwhip.jpg` | `f69494f` | `c126cf3680d4` | 1024×1024 RGB | no | 1 | `prompt.txt` | Mousse lid | `petalwhip/` |
| plated | rootkind | `01-night-market/rootkind/rootkind.jpg` | `53de2b7` | `4ff3ebffbb6b` | 1344×756 RGB | no | 1 | `prompt.txt` | Paired dip stamps | `rootkind/` |
| plated | blue-coffee | `02-first-play/blue-coffee/blue-coffee.jpg` | `ff94f29` | `2e7ec6766a5e` | 1024×1024 RGB | no | 1 | `prompt.txt` | Under the ring cup | `blue-coffee/` |
| plated | daytide-horizon | `02-first-play/daytide-horizon/daytide-horizon.jpg` | `ff94f29` | `6b34f73953ec` | 1344×756 RGB | no | 1 | `prompt.txt` | Inside the travel set | `daytide-horizon/` |
| plated | dirt-angel-track | `02-first-play/dirt-angel-track/dirt-angel-track.jpg` | `ff94f29` | `f0007ec4f62d` | 1344×756 RGB | no | 1 | `prompt.txt` | Race track insert | `dirt-angel-track/` |
| plated | lagoon-depths | `02-first-play/lagoon-depths/lagoon-depths.jpg` | `ff94f29` | `b377e60846f6` | 1024×1024 RGB | no | 1 | `prompt.txt` | Hidden under the tin lid | `lagoon-depths/` |
| plated | pocket-twins | `02-first-play/pocket-twins/pocket-twins.jpg` | `ff94f29` | `e13c94d15029` | 1344×756 RGB | no | 1 | `prompt.txt` | Paired sewn-in patches | `pocket-twins/` |
| plated | riot-liner | `02-first-play/riot-liner/riot-liner.jpg` | `ff94f29` | `3679429bde77` | 1344×756 RGB | no | 1 | `prompt.txt` | Shared tray liner | `riot-liner/` |
| plated | rootlight-underground | `02-first-play/rootlight-underground/rootlight-underground.jpg` | `ff94f29` | `4cb770f3d6df` | 1344×756 RGB | no | 1 | `prompt.txt` | Window box interior | `rootlight-underground/` |
| plated | vault-iris | `02-first-play/vault-iris/vault-iris.jpg` | `ff94f29` | `ce4ca4f5554f` | 1024×1024 RGB | no | 1 | `prompt.txt` | Inside the vault door | `vault-iris/` |
| plated | vitreel-trail | `02-first-play/vitreel-trail/vitreel-trail.jpg` | `ff94f29` | `f38762eb0894` | 1344×756 RGB | no | 1 | `prompt.txt` | Folded field map | `vitreel-trail/` |
| plated | apple-orbit | `03-colour-and-motion/apple-orbit/apple-orbit.jpg` | `680dc9e` | `c61f1c849157` | 1024×1024 RGB | no | 1 | `prompt.txt` | Atomizer compact | `apple-orbit/` |
| plated | blueberry-channel | `03-colour-and-motion/blueberry-channel/blueberry-channel.jpg` | `634a8ce` | `ca3378cb4588` | 1344×756 RGB | no | 1 | `prompt.txt` | Pool floor | `blueberry-channel/` |
| plated | flock-seasons | `03-colour-and-motion/flock-seasons/flock-seasons.jpg` | `7f4d308` | `64baba0788eb` | 1344×756 RGB | no | 1 | `prompt.txt` | Roller swatches | `flock-seasons/` |
| plated | fuzion-phase | `03-colour-and-motion/fuzion-phase/fuzion-phase.jpg` | `634a8ce` | `32fce69a5258` | 1024×1024 RGB | no | 1 | `prompt.txt` | Control dial | `fuzion-phase/` |
| plated | milktooth-shadow | `03-colour-and-motion/milktooth-shadow/milktooth-shadow.jpg` | `634a8ce` | `b7a78950759e` | 1344×756 RGB | no | 1 | `prompt.txt` | Inside the coral carton | `milktooth-shadow/` |
| plated | nibbin-burrow | `03-colour-and-motion/nibbin-burrow/nibbin-burrow.jpg` | `7f4d308` | `33a4667c5811` | 1344×756 RGB | no | 1 | `prompt.txt` | Slider reveal | `nibbin-burrow/` |
| plated | prismmilk-flight | `03-colour-and-motion/prismmilk-flight/prismmilk-flight.jpg` | `680dc9e` | `cf6d8314c627` | 1344×756 RGB | no | 1 | `prompt.txt` | Return tray tags | `prismmilk-flight/` |
| plated | rift-echo | `03-colour-and-motion/rift-echo/rift-echo.jpg` | `7f4d308` | `58fc189e2827` | 1024×1024 RGB | no | 1 | `prompt.txt` | Drum head | `rift-echo/` |
| plated | workshop-threshold | `03-colour-and-motion/workshop-threshold/workshop-threshold.jpg` | `680dc9e` | `69838f103d19` | 1344×756 RGB | no | 1 | `prompt.txt` | Secret threshold | `workshop-threshold/` |
| plated | bloom-finish | `04-last-light/bloom-finish/bloom-finish.jpg` | `ff94f29` | `1c94dad85e49` | 1344×756 RGB | no | 1 | `prompt.txt` | Seed race finish rail | `bloom-finish/` |
| plated | dock-run | `04-last-light/dock-run/dock-run.jpg` | `181050d` | `f90b29e4b350` | 1344×756 RGB | no | 1 | `prompt.txt` | Charging bay rail | `dock-run/` |
| plated | halo-stack | `04-last-light/halo-stack/halo-stack.jpg` | `181050d` | `b47cc6d1b1f4` | 1344×756 RGB | no | 1 | `prompt.txt` | Mobile shadow panel | `halo-stack/` |
| plated | heart-circuit | `04-last-light/heart-circuit/heart-circuit.jpg` | `813c2ae` | `2816cf583fcf` | 1024×1024 RGB | no | 1 | `prompt.txt` | Lock backplate | `heart-circuit/` |
| plated | listening-loop | `04-last-light/listening-loop/listening-loop.jpg` | `ff94f29` | `21852e819e16` | 1024×1024 RGB | no | 1 | `prompt.txt` | Rain cape patch | `listening-loop/` |
| plated | nesting-sky | `04-last-light/nesting-sky/nesting-sky.jpg` | `ff94f29` | `396d02e57f39` | 1344×756 RGB | no | 1 | `prompt.txt` | Flask wrap | `nesting-sky/` |
| plated | pocket-volts | `04-last-light/pocket-volts/pocket-volts.jpg` | `813c2ae` | `5992f426df94` | 1344×756 RGB | no | 1 | `prompt.txt` | Paired power cells | `pocket-volts/` |
| plated | sapstone-rings | `04-last-light/sapstone-rings/sapstone-rings.jpg` | `181050d` | `bec7052f07e4` | 1024×1024 RGB | no | 1 | `prompt.txt` | Mug coaster | `sapstone-rings/` |
| plated | wavecourse | `04-last-light/wavecourse/wavecourse.jpg` | `813c2ae` | `e07edffee55a` | 1344×756 RGB | no | 1 | `prompt.txt` | Water playmat | `wavecourse/` |
