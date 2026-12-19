# Four more dolls in Cabinet 13

The columns compare the Gallery portrait, packed toy, Astra study and [installed finish](../../../../art-source/shelf-atlas/display-lab/floor/local-sculpt-finish.js). The carton plates show the samples on the wall at Cabinet 13. The two outer views use a narrow lens from standing and cart heights at the Cabinet stop. Adjacent toys, logos and labels are omitted.

At standing height the bottom row’s printed headers hid the tops of three heads. Lowering all six bases in that row by 33 or 46 mm and trimming the headers opens the view. The dolls keep their original sizes and depths.

## Lank

![Lank leans over a stone suspended above long fingers](lank.webp)

[Lank](../../../../art-source/shelf-atlas/display-lab/studies/astra/local-sculpts/lank/lank.glb) tilts a porcelain mask toward the aisle. One hand grips the ribs. Three bends in the other sleeve bring the long fingers up under the stone. The copper reflection travels over three hollows when the toy turns.

![The floating ore ball and bent knees at both heights and on the rim](lank-carton.webp)

The stone rolls independently into position for a ribbon of clear air above the hand. Both parts then turn together at pickup. The closest point sits 92.7 mm behind the window.

![Four pickup views of Lank with both boots on the ground](lank-turns.webp)

## Madam Lining

![Madam Lining with one vacant setting in a mustard lining](madam-lining.webp)

[Madam Lining](../../../../art-source/shelf-atlas/display-lab/studies/astra/local-sculpts/madam_lining/madam_lining.glb) opens her coat to show eleven watchful eyes and one bare ring. Her opposite glove holds the twelfth on a fine chain. All eleven eyes, the ring and the pendant face the customer from both aisle heights.

![The open coat, pendant and seed beads in Cabinet 13](madam-lining-carton.webp)

The two sides of the mantle turn separately at the shoulders. The folded edge stops 60.8 mm short of the window at its nearest point.

![The reverse of the mantle bears a stitched eye](madam-lining-turns.webp)

## Murmur

![Murmur stands mid-stride with a sweeping black hand and amber eyes](murmur.webp)

[Murmur](../../../../art-source/shelf-atlas/display-lab/studies/astra/local-sculpts/murmur/murmur.glb) looks across a pale collar at five reaching fingers. The 110 raised grains travel with the hood and arm, catching small highlights around the dark silhouette.

![The black hand beside the mustard coat at both heights](murmur-carton.webp)

One boot lands flat. The other stays lifted as the arm sweeps out. The fingers remain within the carton with 63.1 mm to spare in front.

![A quarter turn reveals the depth of the reaching hand](murmur-turns.webp)

## Calla Stare

![Calla Stare carries a book and three floating eyes](calla-stare.webp)

[Calla Stare](../../../../art-source/shelf-atlas/display-lab/studies/astra/local-sculpts/calla_stare/calla_stare.glb) turns the red-edged book forward and lifts the other palm with its three floating eyes. Fourteen coral tips catch the light over a frosted face. The lowest eye at the throat peeks over the collar even at cart height.

![The coat buttons, eyes and corner of the book at the cabinet](calla-stare-carton.webp)

The book and figure form one connected assembly. Each floating eye stays with its own rim, leaving a visible gap above the fingertips at pickup. The nearest point sits 143.2 mm behind the glass.

![Four angles of the book, coat and coral fan](calla-stare-turns.webp)

## Checks

Each figure keeps one opaque material, the four embedded 1,024 px maps and the incoming triangle count. Luma is the mean on a 0–255 scale over front pickup pixels with alpha at least 230.

| Figure | Packed triangles | Fitted triangles | Shells | Packed luma | Astra luma | Lab luma |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Lank | 5,945 | 5,912 | 91 | 122.7 | 106 | 149.9 |
| Madam Lining | 8,820 | 8,814 | 136 | 92.8 | 62.3 | 104.3 |
| Murmur | 3,230 | 3,178 | 150 | 85.8 | 60.5 | 101.5 |
| Calla Stare | 5,278 | 5,272 | 102 | 86.9 | 59 | 96.9 |

From `art-source/shelf-atlas/display-lab`, run `node --test --test-concurrency=1 tools/{local-sculpt-finish,batch-casts,cast-contacts,vendor-sculpt-16-finish,performance-cast,pearl-palace,hero-clearance,window-stock,toy-homes,casting,grins-display,enamel-tide,neon}.test.mjs` in Bash. All 443 tests passed. [The local checks](https://github.com/TmTvrn/esper-elfy-bopis/blob/c192e476cdbf38c3bfe91ddb0dc8faafd181fdbe/art-source/shelf-atlas/display-lab/tools/local-sculpt-finish.test.mjs) cover the three editions, shell contacts, supports, carton clearance, head clearance at the header, visible details and separation of the hovering pieces.

At this review, the installed floor and `&cast=local` each fetched 160 GLBs once across 286 placements. All seven Astra requests used `studies/astra/local-sculpts/`. The local comparison shows the seven Astra inputs alongside the other installed toys. Partial metadata with Madam Lining, Calla Stare and half the Neon pair loaded both selected Astra studies and the previous matched Neon pair. Empty metadata and `&cast=original` fetched zero studies. No requests failed. All sixteen pickup images matched the installed shelf models pixel for pixel.
