JOBS = {}

JOBS['toys/baby-muscles-grip-rattle'] = dict(
    faces=[dict(name='face', label='die-cut backer card with rattle', quad=[[100, 136], [766, 136], [766, 1026], [100, 1026]],
                alpha={'cutout': {'mode': 'flat', 'holes': 'keep', 'pad': 0}},
                notes='Card is shot straight on; quad is its bounding box. Alpha follows the die-cut tab and rounded corners.')],
    mark=dict(label='rattle creature (hero)', rect=[118, 195, 622, 790], mode='sat', s_min=85, shrink=2),
    type=dict(font='Inter Display', weight=900, case='upper', fill='#1d2747', round=6, tracking=0.01,
              lines=[{'text': 'Baby', 'size': 124}, {'text': 'Muscles', 'size': 124, 'fit': 520}],
              corrections='Name only; navy chunky caps matched to the card.'),
)

JOBS['toys/fuzzy-theory-plush-and-clip'] = dict(
    faces=[dict(name='face', label='open-front cradle with plush', quad=[[124, 84], [712, 84], [712, 802], [124, 802]],
                alpha={'poly': [[[130, 88], [588, 86], [596, 362], [708, 678], [710, 770], [238, 800], [206, 786], [128, 392]]]},
                notes='Cradle is near frontal; polygon traced by eye around back panel, side wall and tray.'),
           dict(name='face-2', label='hanging card with bag charm', quad=[[792, 205], [1032, 207], [1033, 765], [773, 750]],
                alpha={'poly': [[[792, 205], [1032, 207], [1033, 765], [773, 750]], ['ellipse', [866, 226, 952, 250]]]},
                notes='Euro hang slot punched as an ellipse.')],
    mark=dict(label='bag charm creature with clasp', rect=[778, 360, 222, 372], mode='grabcut'),
    type=dict(font='Inter Display', weight=900, case='upper', round=8, tracking=0.02,
              lines=[{'text': 'Fuzzy', 'size': 110, 'fill': '#ee7c2e'}, {'text': 'Theory', 'size': 110, 'fill': '#2aa6b5'}],
              corrections='Per-letter terry colours simplified to one colour per line (orange, teal); recolour glyphs in type.svg if needed.'),
)

JOBS['gear/bloblight-lamp-pair'] = dict(
    faces=[dict(name='face', label='BlobLight wordmark sign', quad=[[90, 40], [1045, 40], [1045, 410], [90, 410]],
                alpha={'cutout': {'mode': 'grabcut', 'rect': (98, 48, 939, 354), 'pad': 0}},
                notes='Flat department print shot frontal; wordmark blob keyed off the dark plum wall.'),
           dict(name='face-2', label='lamp pair on table (product art)', quad=[[300, 360], [890, 360], [890, 760], [300, 760]],
                notes='Opaque crop of the two lamps on the walnut table, for a shelf-edge or catalog tile.')],
    mark=dict(label='amber lamp body', rect=[300, 360, 335, 335], mode='sat', s_min=90, v_min=150, h_range=[3, 32], hole_max=0.03),
    type=dict(font='Inter Display', weight=800, case='as-is', round=10, tracking=0.0, fill='#f39a2b',
              outline={'color': '#5a2f7a', 'width': 6},
              lines=[{'text': 'BlobLight', 'size': 140}],
              corrections='Capital B and L, L given a clear foot per prompt; multicolour gel simplified to amber with plum outline.'),
)

JOBS['gear/pogoform-play-furniture'] = dict(
    faces=[dict(name='face', label='department sign, felt frame', quad=[[0, 0], [1344, 0], [1344, 756], [0, 756]],
                notes='Flat 2:1 sign fills the master frame; kept whole, opaque.')],
    mark=dict(label='plush Pogoform wordmark', rect=[190, 60, 970, 300], mode='grabcut'),
    type=dict(font='Inter Display', weight=900, case='as-is', round=14, tracking=-0.01, fill='#d8322a',
              outline={'color': '#f4ecdc', 'width': 6},
              lines=[{'text': 'Pogoform', 'size': 150}, {'text': 'modular play furniture', 'size': 40, 'weight': 600, 'fill': '#4a2c63', 'round': 0}],
              corrections='Lowercase plush letters re-set in one red; product line from the prompt.'),
)

JOBS['studies/snugbug-nook'] = dict(
    faces=[dict(name='face', label='die-cut Pillow Forts sign', quad=[[45, 94], [1108, 94], [1108, 780], [45, 780]],
                alpha={'master_alpha': True},
                notes='Master already carries a die-cut alpha that follows the fabric lobes; sign is frontal, quad is its bounding box.'),
           dict(name='face-2', label='Snugbug Home quilted plaque', quad=[[84, 586], [1064, 586], [1064, 772], [84, 772]],
                alpha={'master_alpha': True}, notes='Name plaque strip; the sleepy cushion overlaps its top edge.')],
    mark=dict(label='sleepy folded cushion', rect=[160, 405, 532, 235], mode='sat', s_min=30, s_max=120, v_min=150, h_range=[95, 118], keep_frac=0.9, hole_max=0.05, close=17, shrink=1),
    type=dict(font='Inter Display', weight=800, case='as-is', round=8,
              lines=[{'text': 'Snugbug', 'size': 120, 'fill': '#283c74'}, {'text': 'Home', 'size': 120, 'fill': '#6c8a52'},
                     {'text': 'Pillow Forts', 'size': 52, 'weight': 700, 'fill': '#c9a23a', 'round': 2}],
              corrections='Snugbug Home set as two stacked colours (navy, sage); Pillow Forts department line added below.'),
)

JOBS['toys/peppermoon-crescent-light'] = dict(
    faces=[dict(name='face', label='open-front carton', quad=[[186, 98], [678, 98], [678, 1070], [186, 1070]],
                notes='Carton shot straight on; opaque rectangle, header die-cut lobes kept inside.'),
           dict(name='face-2', label='carton header panel', quad=[[186, 98], [678, 98], [678, 312], [186, 312]],
                notes='Header rail only, above the window.')],
    mark=dict(label='crescent lamp in velvet shade', rect=[222, 440, 416, 386], mode='grabcut', kw={'rect': (8, 10, 400, 366)}),
    type=dict(font='Caladea', weight=700, case='as-is', fill='#f3e6cf', outline={'color': '#6b1d44', 'width': 5},
              lines=[{'text': 'Peppermoon', 'size': 130}, {'text': 'CRESCENT BEDSIDE LIGHT', 'size': 34, 'tracking': 0.14, 'outline': {'color': '#6b1d44', 'width': 0}, 'fill': '#d6c4a4'}],
              corrections='Swash serifs approximated with Caladea Bold; product line from the prompt, no claims.'),
)

JOBS['toys/phantom-picnic-pouch'] = dict(
    faces=[dict(name='face', label='open-front carton, top-down', quad=[[124, 104], [1036, 104], [1036, 762], [124, 762]],
                alpha={'poly': [[[172, 108], [984, 108], [986, 292], [1034, 690], [1034, 757], [126, 760], [126, 690], [170, 292]]]},
                notes='Carton seen slightly from above; near frontal, so the silhouette is masked inside its bounding box rather than warped.'),
           dict(name='face-2', label='bottom rail (GUESTS FOR TWO)', quad=[[128, 690], [1030, 688], [1032, 755], [128, 758]],
                notes='Flat front rail.')],
    mark=dict(label='Phantom Picnic logo cloud', rect=[248, 118, 612, 250], mode='grabcut', kw={'rect': (8, 6, 596, 238)}),
    type=dict(font='Caladea', weight=700, case='upper', tracking=0.02,
              lines=[{'text': 'Phantom', 'size': 110, 'fill': '#f6e7cf', 'outline': {'color': '#2a1c3a', 'width': 6}},
                     {'text': 'Picnic', 'size': 110, 'fill': '#d93b3f', 'outline': {'color': '#f6e7cf', 'width': 6}},
                     {'text': 'Guests for Two', 'size': 30, 'font': 'Inter', 'weight': 600, 'tracking': 0.12, 'fill': '#e9dcc4'}],
              corrections='PICNIC gingham fill simplified to solid red; GUESTS FOR TWO set as on the bottom rail.'),
)

JOBS['toys/plushtosh-pillow-wrap'] = dict(
    faces=[dict(name='face', label='tray front panel with padded letters', quad=[[38, 688], [1114, 686], [1104, 836], [48, 838]],
                notes='Front of the wooden display tray; letters are raised felt, so a mild perspective remains in their sides.'),
           dict(name='face-2', label='tray with plush (catalog tile)', quad=[[36, 50], [1116, 50], [1116, 840], [36, 840]],
                notes='Opaque crop of the full display tray for catalog use.')],
    mark=dict(label='lavender plush with cushion and heart', rect=[135, 50, 890, 640], mode='sat', s_min=28, h_range=[105, 179], v_min=60, hole_max=0.2),
    type=dict(font='Inter Display', weight=900, case='as-is', round=12, fill='#6f9bd8', outline={'color': '#f6efe2', 'width': 5},
              lines=[{'text': 'Plushtosh', 'size': 140}],
              corrections='Alternating felt colours simplified to blue with a cream stitch-line outline.'),
)

JOBS['toys/nibbin-letter-board'] = dict(
    faces=[dict(name='face', label='open-front carton', quad=[[117, 104], [1033, 104], [1033, 763], [117, 763]],
                notes='Carton square to camera; opaque rectangle.'),
           dict(name='face-2', label='top header panel', quad=[[117, 104], [1033, 104], [1033, 266], [117, 266]],
                notes='Header with the Nibbin mark.')],
    mark=dict(label='Nibbin multicoloured mark', rect=[380, 150, 395, 100], mode='chroma', kw={'holes': 'punch'}),
    type=dict(font='Inter Display', weight=900, case='as-is', round=10,
              lines=[{'text': 'Nibbin', 'size': 130, 'fill': '#2f7d6e'},
                     {'text': 'Rock & Roll', 'size': 40, 'font': 'Inter', 'weight': 600, 'case': 'upper', 'tracking': 0.1, 'fill': '#24584c', 'round': 0}],
              corrections='Multicolour wells simplified to deep teal; ROCK & ROLL set as on the bottom rail.'),
)

JOBS['toys/oddbean-learning-goods-slider-panel'] = dict(
    faces=[dict(name='face', label='activity panel in open tray', quad=[[36, 56], [1308, 56], [1308, 704], [36, 704]],
                alpha={'poly': [[[60, 56], [1284, 56], [1308, 80], [1308, 680], [1284, 704], [60, 704], [36, 680], [36, 80]]]},
                notes='Tray is square to camera; corners chamfered to drop the wood table.')],
    mark=dict(label='Oddbean letter toys', rect=[70, 185, 1205, 330], mode='sat', s_min=95, keep_frac=0.02, hole_max=0.01),
    type=dict(font='Inter Display', weight=900, case='as-is', round=12,
              lines=[{'text': 'Oddbean', 'size': 140, 'fill': '#7a2f86'},
                     {'text': 'Learning Goods', 'size': 46, 'case': 'upper', 'tracking': 0.12, 'fill': '#1f8f86', 'round': 4}],
              corrections='Seven-colour letter toys simplified to plum; LEARNING GOODS rail in teal.'),
)

JOBS['toys/oddsock-club-letter-drawer'] = dict(
    faces=[dict(name='face', label='drawer-box lid (navy textile)', quad=[[155, 60], [868, 182], [712, 760], [16, 612]],
                notes='Lid seen at an angle; perspective-corrected from its four stitched corners. The 3D sock letters keep some lean.')],
    mark=dict(label='sock cuff pair (U)', rect=[880, 250, 490, 610], mode='none', poly=[(935,320),(960,285),(1035,272),(1095,295),(1110,350),(1105,540),(1062,560),(1060,645),(1140,660),(1175,640),(1165,560),(1195,535),(1195,330),(1220,295),(1275,290),(1330,315),(1345,380),(1335,540),(1335,640),(1290,690),(1285,760),(1240,810),(1150,832),(1030,830),(950,800),(915,750),(905,660),(910,560),(935,530)], notes='Polygon traced by eye; cream stripes defeat colour keys.'),
    type=dict(font='Inter Display', weight=900, case='as-is', round=12, fill='#f0623a', outline={'color': '#f6efe2', 'width': 5},
              lines=[{'text': 'Oddsock', 'size': 130}, {'text': 'Club', 'size': 130, 'case': 'upper', 'fill': '#3a7ad8'}],
              corrections='Striped, checked and spotted sock letters simplified to two solid colours.'),
)

JOBS['toys/soft-apocalypse-blocks'] = dict(
    faces=[dict(name='face', label='four-block plush set in tray', quad=[[8, 98], [1528, 98], [1528, 940], [8, 940]],
                alpha={'cutout': {'mode': 'grabcut', 'rect': (14, 104, 1508, 828), 'pad': 0}},
                notes='Product shot square to the front; keyed off the green sweep.')],
    mark=dict(label='SOFT block row', rect=[100, 108, 1385, 512], mode='none'),
    type=dict(font='Inter Display', weight=900, case='upper', round=10, tracking=0.02,
              lines=[{'text': 'Soft', 'size': 150, 'fill': '#e8641e', 'outline': {'color': '#1c1c1c', 'width': 6}},
                     {'text': 'Apocalypse', 'size': 92, 'fill': '#c9ccd2', 'outline': {'color': '#1c1c1c', 'width': 6}}],
              corrections='Per-block felt colours simplified to orange; quilted silver APOCALYPSE set solid silver.'),
)

JOBS['gear/basement-ufo-star-jacket'] = dict(
    faces=[dict(name='face', label='full-bleed fashion poster', quad=[[0, 0], [1122, 0], [1122, 1402], [0, 1402]],
                notes='Flat 4:5 poster; kept whole and opaque.'),
           dict(name='face-2', label='Basement UFO logo', quad=[[140, 14], [1010, 14], [1010, 392], [140, 392]],
                alpha={'cutout': {'mode': 'grabcut', 'rect': (150, 22, 852, 362), 'pad': 0}},
                notes='Logo keyed off the dark teal wall.')],
    mark=dict(label='embroidered saucer patch with star', rect=[398, 725, 436, 340], mode='gc', inner=[8, 8, 420, 324]),
    type=dict(font='Inter Display', weight=900, italic=True, case='as-is', round=8,
              lines=[{'text': 'Basement', 'size': 130, 'fill': '#b6ee2a', 'outline': {'color': '#123030', 'width': 6}},
                     {'text': 'UFO', 'size': 130, 'italic': False, 'case': 'upper', 'fill': '#7b45d4', 'outline': {'color': '#c9d0d8', 'width': 6}}],
              corrections='Glossy lime script approximated with Inter Display Black Italic; chrome UFO set solid violet with a silver outline.'),
)

JOBS['gear/cloudberry-rain-loop-cape'] = dict(
    faces=[dict(name='face', label='high-key fashion poster', quad=[[0, 0], [1122, 0], [1122, 1402], [0, 1402]],
                notes='Flat 4:5 poster; kept whole and opaque.'),
           dict(name='face-2', label='Cloudberry Rain logo', quad=[[185, 15], [975, 15], [975, 345], [185, 345]],
                alpha={'sat': {'rect': (188, 18, 784, 324), 's_min': 45, 'close': 11, 'hole_px': 900, 'min_px': 150}, 'poly': [[[188, 18], [972, 18], [972, 342], [340, 342], [340, 200], [188, 200]]]},
                notes='Glossy logo keyed off the white rain backdrop by saturation; white specular highlights filled as holes.')],
    mark=dict(label='cloud pocket with drops', rect=[318, 905, 525, 345], mode='gc', inner=[10, 10, 505, 325]),
    type=dict(font='Inter Display', weight=900, case='as-is', round=12,
              lines=[{'text': 'Cloudberry', 'size': 130, 'fill': '#1f4aa8'}, {'text': 'Rain', 'size': 130, 'fill': '#1fa69c'}],
              corrections='Jelly multicolour letters simplified to navy and teal.'),
)

JOBS['retail/bohemian-blends-hangtag'] = dict(
    faces=[dict(name='face', label='hang tag front', quad=[[226, 216], [887, 216], [887, 1160], [226, 1160]],
                alpha={'poly': [[[312, 221], [762, 221], [880, 330], [882, 1130], [858, 1154], [256, 1154], [232, 1130], [232, 330]]]},
                notes='Tag is square-on; chamfered top corners masked, cord through the eyelet kept.')],
    mark=dict(label='spiral mark on tag ground', rect=[395, 418, 330, 350], mode='none',
              notes='Gradient ink on gradient card defeats keying; kept on its own ground.'),
    type=dict(font='Caladea', weight=700, case='upper', fill='#dcc43c', tracking=0.02,
              lines=[{'text': 'Bohemian', 'size': 110}, {'text': 'Blends', 'size': 110}],
              corrections='Groovy swash caps approximated with Caladea Bold in the tag gold.'),
)

JOBS['retail/odd-orchid-apparel'] = dict(
    faces=[dict(name='face', label='2:1 apparel department graphic', quad=[[0, 0], [1344, 0], [1344, 756], [0, 756]],
                notes='Flat edge-to-edge artwork; kept whole.'),
           dict(name='face-2', label='knitwear photo panel', quad=[[585, 28], [1317, 28], [1317, 729], [585, 729]],
                alpha={'poly': [[[607, 28], [1295, 28], [1317, 50], [1317, 707], [1295, 729], [607, 729], [585, 707], [585, 50]]]},
                notes='Rounded photo panel.')],
    mark=dict(label='Odd Orchid logo with crescent', rect=[0, 38, 545, 640], mode='sat', s_min=60, v_min=45, keep_frac=0.02, hole_max=0.004),
    type=dict(font='Caladea', weight=700, case='as-is',
              lines=[{'text': 'Odd', 'size': 120, 'fill': '#e2d43a'}, {'text': 'Orchid', 'size': 120, 'fill': '#e58bc7'}],
              corrections='Mixed-colour flocked letters simplified to yellow and pink.'),
)

JOBS['retail/velvet-zip-letter-pockets'] = dict(
    faces=[dict(name='face', label='suede mounting board demo', quad=[[0, 0], [1122, 0], [1122, 1402], [0, 1402]],
                notes='Board fills the 4:5 plate square to camera; kept whole and opaque.'),
           dict(name='face-2', label='Velvet Zip patch logo', quad=[[180, 14], [868, 14], [868, 420], [180, 420]],
                notes='Opaque crop: silver letters on dark backing defeat keying against the plum suede.')],
    mark=dict(label='pink V initial pocket with clasp', rect=[205, 935, 295, 435], mode='gc', inner=[8, 8, 279, 419]),
    type=dict(font='Inter Display', weight=900, case='as-is', round=10, fill='#ec2a8a', outline={'color': '#1a1020', 'width': 6},
              lines=[{'text': 'Velvet', 'size': 130}, {'text': 'Zip', 'size': 130, 'fill': '#8a3fd8'}],
              corrections='Patchwork letters simplified to hot pink and violet.'),
)

JOBS['gear/blinkcase-orbit-charm'] = dict(
    faces=[dict(name='face', label='square campaign still', quad=[[0, 0], [1254, 0], [1254, 1254], [0, 1254]],
                notes='Flat campaign art; kept whole and opaque.'),
           dict(name='face-2', label='blinkcase logo', quad=[[222, 18], [1022, 18], [1022, 222], [222, 222]],
                alpha={'cutout': {'mode': 'grabcut', 'rect': (230, 24, 784, 192), 'pad': 0}},
                notes='Airbrushed chrome logo keyed off the indigo; the holographic case behind its left edge may leave a sliver.')],
    mark=dict(label='orbit snow-globe zip charm', rect=[455, 600, 600, 520], mode='gc', inner=[10, 10, 580, 500],
              notes='Clear acrylic ring keeps some indigo inside it; that is the product.'),
    type=dict(font='Inter Display', weight=800, case='lower', round=10, fill='#e86ad8', outline={'color': '#d8dbe6', 'width': 5},
              lines=[{'text': 'blinkcase', 'size': 130}],
              corrections='Rainbow chrome simplified to orchid pink with a silver rim; the stray accent over the final e is dropped.'),
)

JOBS['gear/charmstorm-letter-studio'] = dict(
    faces=[dict(name='face', label='maker kit, overhead flat lay', quad=[[0, 0], [1536, 0], [1536, 1024], [0, 1024]],
                notes='Kit board fills the frame square to camera; kept whole.')],
    mark=dict(label='Charmstorm studio bead lettering band', rect=[180, 85, 1320, 535], mode='none',
              notes='Beads sit on a saturated turquoise tray; kept on its ground.'),
    type=dict(font='Inter Display', weight=900, case='as-is', round=10,
              lines=[{'text': 'Charmstorm', 'size': 130, 'fill': '#ec3d9a', 'outline': {'color': '#ffffff', 'width': 5}},
                     {'text': 'studio', 'size': 70, 'font': 'Caladea', 'weight': 700, 'fill': '#2a1a3a', 'round': 0}],
              corrections='Master reads "Charmsiorm": the t is a bead stack. Re-set correctly as Charmstorm; studio from the bead tiles.'),
)

JOBS['gear/clink-club-chime-bracelet'] = dict(
    faces=[dict(name='face', label='blister card with hang slot', quad=[[80, 26], [1176, 26], [1176, 1218], [80, 1218]],
                alpha={'cutout': {'mode': 'flat', 'holes': 'punch', 'pad': 0}},
                notes='Card shot straight down; keyed off the iced-pink ground, hang slot punched.')],
    mark=dict(label='Clink Club strung bead logo', rect=[118, 50, 1020, 345], mode='sat', s_min=0, v_min=150, keep_frac=0.01, hole_max=0.002),
    type=dict(font='Inter Display', weight=900, case='as-is', round=10,
              lines=[{'text': 'Clink Club', 'size': 130, 'fill': '#f03c8c', 'outline': {'color': '#f3c64a', 'width': 4}},
                     {'text': 'Mix a Chime', 'size': 70, 'italic': True, 'case': 'upper', 'fill': '#d6f22a', 'round': 4}],
              corrections='Bead letters simplified to fuchsia with a gold rim; MIX A CHIME brush caps set in Inter Display Black Italic.'),
)

JOBS['retail/velvet-comet-orbit-pouch'] = dict(
    faces=[dict(name='face', label='4:5 display card', quad=[[0, 0], [1122, 0], [1122, 1402], [0, 1402]],
                notes='Flat display card; kept whole.'),
           dict(name='face-2', label='Velvet Comet mark', quad=[[200, 22], [930, 22], [930, 390], [200, 390]],
                alpha={'cutout': {'mode': 'grabcut', 'rect': (208, 30, 714, 352), 'pad': 0}},
                notes='Gold-bevelled script keyed off the plum ground.')],
    mark=dict(label='quilted velvet pouch with comet pull', rect=[25, 375, 1090, 860], mode='gc', inner=[10, 10, 1070, 840]),
    type=dict(font='Caladea', weight=700, italic=True, case='as-is',
              lines=[{'text': 'Velvet', 'size': 130, 'fill': '#8a1538', 'outline': {'color': '#d9a441', 'width': 4}},
                     {'text': 'Comet', 'size': 130, 'fill': '#1c2a8c', 'outline': {'color': '#d9a441', 'width': 4}}],
              corrections='Swash script approximated with Caladea Bold Italic, burgundy over cobalt with gold bevel.'),
)

JOBS['studies/static-bloom-ear-cuffs'] = dict(
    faces=[dict(name='face', label='full-bleed merchandiser poster', quad=[[0, 0], [1122, 0], [1122, 1402], [0, 1402]],
                notes='Wordmark runs edge to edge; kept whole and opaque.')],
    mark=dict(label='light-up ear cuff pair', rect=[25, 820, 1080, 360], mode='gc', inner=[10, 10, 1060, 340]),
    type=dict(font='Inter Display', weight=900, italic=True, case='as-is', round=8,
              lines=[{'text': 'Static', 'size': 140, 'case': 'upper', 'fill': '#cfd3d8', 'outline': {'color': '#ff5a5a', 'width': 5}},
                     {'text': 'Bloom', 'size': 140, 'fill': '#d8f52a', 'outline': {'color': '#2a1a4a', 'width': 6}}],
              corrections='Brushed-silver STATIC and molten chartreuse Bloom set as solid fills.'),
)

JOBS['toys/loopie-charm-stand'] = dict(
    faces=[dict(name='face', label='presentation box, top-down', quad=[[92, 82], [1030, 86], [1046, 1290], [76, 1286]],
                notes='Slight three-quarter angle corrected from the four outer box corners.')],
    mark=dict(label='Loopie chain-link script', rect=[195, 123, 760, 345], mode='sat', s_min=88, keep_frac=0.03, close=5, hole_max=0.01),
    type=dict(font='Caladea', weight=700, italic=True, case='as-is', fill='#ec3d8f',
              lines=[{'text': 'Loopie', 'size': 150}, {'text': 'chain & spiral stand', 'size': 40, 'italic': False, 'fill': '#b07a1e', 'font': 'Inter', 'weight': 600}],
              corrections='Multicolour tube script set in one pink; product line from the queue title.'),
)
