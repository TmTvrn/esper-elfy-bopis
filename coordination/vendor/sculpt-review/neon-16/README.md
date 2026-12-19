# Tendril Plait through Lumi Velvet

[These nine Neon studies](../../../../art-source/shelf-atlas/display-lab/floor/vendor-sculpt-16-finish.js) appear twelve times across nine stops. The strips below pair each Gallery portrait with the packed figure, Neon study and installed finish. The fixture views show all twelve mounts without the printed faces or neighboring stock.

## A braid, a ribbon and a chain

![Tendril Plait, Gloamstitch and Thunder Yob in four views](tendril-plait.webp)

**Tendril Plait** turns sideways to show the length of the braid, with the eyes and a three-part smile turned back toward the aisle. The old raised disc behind this [seed packet](../../../../art-source/shelf-atlas/display-lab/floor/thimble-wall.js) cut into both the packed toy and the new study. A thin medallion now sits against the card.

**Gloamstitch** turns the tall white mask to show all four violet eyes. The pin cushion lifts as the lower arm reaches across the broad loop of black thread.

**Thunder Yob** leans into a new eight-tooth grin beneath six swept spikes. The wrist chains catch two pale strips of light while the fingers hang over the knees.

![A green medallion, the tailor by the spools and the crouching figure under the clouds](mounts-1.webp)

## Moons, pinheads and a spark

![Nova Twinkle, Senna Prick and Cram Yearn in four views](nova-twinkle.webp)

**Nova Twinkle** tips a ring of three moons over the pink glove. Four little gold buttons follow the curve of the jacket down to the tilted belt.

**Senna Prick** extends the fan of six needles away from the hair. Five bright seed pearls catch the light on the bracelet. Another gold pin sits over the green bow.

**Cram Yearn** looks over the turquoise orb, the beam of the visor now clear of the sphere at cart height. The lower two hands turn an open tin toward the aisle.

![Nova in the gold carton, Senna in the violet carton and Cram holding the orb](mounts-2.webp)

## A ticket, two smiles and four wings

![Tollmaster, Gorm the Guzzler and Lumi Velvet in four views](tollmaster.webp)

**Tollmaster** extends a palm to collect the fare. A paper ticket marked with two dark stripes angles down from the brass slot above the five red lights.

**Gorm the Guzzler** has two smiles. Look just above the violet collar for the smaller one. The little head and gloves have a soft vinyl finish. The dark insert curves up at each corner behind twenty pale teeth. Three raised brown chevrons bring out the pattern of the championship buckle.

**Lumi Velvet** tilts the antennae toward the clasped hands. A pair of tiny cream glints echoes the four green spots on the russet wings. Both boots now rest on the fabric.

![The fare slot, Gorm in the ring and Lumi on the sewing machine](mounts-3.webp)

![Nova on the crescent, the smaller Gorm in the champion bag and Lumi in the wing window](mounts-4.webp)

## Measurements

The packed figures total 60,589 triangles, the incoming set 20,726 and the installed set 21,462. Even with 736 added triangles, each fitted figure costs less than its packed counterpart and keeps one opaque draw with four embedded maps. Luma is the mean on a 0–255 scale over pixels with alpha of at least 230 in each 640 px front pickup.

| Figure | Packed triangles | Installed triangles | Packed luma | Neon luma | Lab luma |
| --- | ---: | ---: | ---: | ---: | ---: |
| Tendril Plait | 7,001 | 2,628 | 130.8 | 110.7 | 160.9 |
| Gloamstitch | 6,596 | 1,938 | 105.4 | 80.1 | 121.5 |
| Thunder Yob | 6,823 | 2,468 | 145.2 | 75 | 125.4 |
| Nova Twinkle | 7,222 | 2,738 | 210.5 | 152.2 | 187.3 |
| Senna Prick | 6,994 | 2,728 | 183 | 130.9 | 166.4 |
| Cram Yearn | 6,804 | 2,426 | 96.8 | 54.5 | 101.8 |
| Tollmaster | 6,484 | 2,144 | 79.8 | 55.3 | 105.7 |
| Gorm the Guzzler | 6,417 | 2,180 | 159.1 | 107.9 | 130.5 |
| Lumi Velvet | 6,248 | 2,212 | 131.8 | 84.5 | 128.5 |

## Verification

From `art-source/shelf-atlas/display-lab`, run `node --test --test-concurrency=1 tools/{vendor-sculpt-16-finish,vendor-sculpt-15-finish,batch-casts,cast-contacts,hero-clearance,island-stories,performance-cast,peony-cast,pearl-palace,atlas-life,casting,treasures-casts,window-stock,toy-homes}.test.mjs` in Bash. All 438 tests passed. Each incoming and installed figure forms one connected assembly without self-crossing shells.

The [mount tests](https://github.com/TmTvrn/esper-elfy-bopis/blob/c192e476cdbf38c3bfe91ddb0dc8faafd181fdbe/art-source/shelf-atlas/display-lab/tools/vendor-sculpt-16-finish.test.mjs) cover all three editions and check details at pickup, cart and walking heights. Tendril, Nova and Lumi originally rested on one vertex each. All three now have a flat patch of at least three distinct points on the mounting surface.

The browser registered 282 copies of 156 figures. Both installed and `&cast=vendor16` fetched each GLB once. Metadata listing Tendril, Lumi and half the Cabinet pair selected four files, including the two fallback partners. Empty metadata and `&cast=original` each fetched zero. No visit produced a failed request. After the final adjustment to Gorm, all eighteen front and quarter-turn pickups matched the installed meshes pixel for pixel.
