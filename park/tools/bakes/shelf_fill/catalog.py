"""The product lines of the bake: sizes, prices, makers, pack shapes and colours, from data/ and the hand lists here."""
from plan.paths import DATA,REPO as ROOT
from plan.tables import read_json,read_tsv

# prices come from the stock inventory, where the line is in it
PRICE={r['id']:int(r['price']) for r in read_tsv(ROOT/'coordination/vendor/stock/inventory.tsv')}
PROD={r['id']:r for r in read_tsv(DATA/'shelf-fill-products.tsv')}
FILL=read_tsv(DATA/'shelf-fill-plan.tsv')
GRID=16; CELL=4096//GRID
GRID=16; CELL=4096//GRID
# ---------- pack shape per product (names match src/merchandise/pack-shapes.mjs)
SHAPE={}
for shape,ids in {
 'carton':'cookies car-prismelt relax-ripple yard-solutions-turning-tree clearspace-grove kiln-and-line-light-tiles tideform-makers abes-habitat-tiles charmstorm-letter-studio taffy-pod common-scent-gift-set',
 'tall':'junk-ops-cloud-stack bloblight-lamp-pair earth-love-rootlight tom-neff-tile-mist-alcove glass-grove-grove prana-pulse-grove zipzap-camp-goods-foldout',
 'gamebox':'tide-spray tide-triple drop-wall mobile-mechanic cryptid-department-evidence sector-13-puzzle-vault renewal-portal finders-and-keepers arc-forge zoomkin junk-ops-rock-drop nibbin-letter-board oddbean-learning-goods-slider-panel noahs-ark-terrace fern-spiral-grove crown-chimes bramblepop foamline arrowhead-ranch-trail-shelter buck-wild-camp-kitchen coat-field-folding-room pogoform-play-furniture',
 'window':'tide-racer clickle-grabber vendor/toys__dirt-angel-trail-racer vendor/gear__radbug-remote-runner plume-shard grins-frill_gulper grins-maw_maiden grins-ribcage_brute grins-seam_stalker grins-mab_milktooth grins-apron_ghoul matts-latch-hideout peppermoon-crescent-light spartan-pod-guard vibrance-balance-tree plant-room-trail-display campoodle-nesting-flask',
 'blister':'tide-stencil lk-link-kit dirt-angel-14 hazard-berry-charm-set parasite-picnic-pack-comparison-blister nightcrawler-field-lamp wingman-pilot-duo baby-muscles-grip-rattle blinkcase-orbit-charm static-bloom-ear-cuffs crush-protocol-heart-lock ghoul-patrol-searchlight chargepoint-duo fix-flow bunker-boy-trail-beacon windveil-makers',
 'tube':'express-curl express-zoom jireh-updraft root-rising-grove car-sip-0 car-sip-1 car-sip-2 car-sip-3 car-sip-4',
 'headerbag':'ribbons crisps express-braid tide-rings',
 'pouch':'rings wedges moons solar express-sun parasite-picnic-pack-comparison rotten-cherry-arcade-mystery-pack phantom-picnic-pouch velvet-comet-orbit-pouch asphalt-jelly',
 'jar':'express-spark mondomold ember-glass-grove ribbon-vase paintpuddle-studio-roller-pods',
 'bottle':'car-wave-0 car-wave-1 car-wave-2 car-bloom-0 car-bloom-1 car-cap-0 car-cap-1 bad-apple-fragrance dead-battery-society-fragrance chrome-fang-atomizer',
 'can':'petals coil stars sip-blue sip-pink sip-lime',
 'tin':'mints express-truffle tide-tide velvet-chainsaw-scent-trio doodlevolt-stroke-kit scribblepop-star-stamps precision-finish-craft-paints virelight-grove fuzion-core',
 'book':'field-office-press-pocket-guide',
 'plush':'pond-dewdrop_minnow pond-drip_harpist pond-drowned_bather_3d fuzzy-theory-plush-and-clip plushtosh-pillow-wrap snugbug-nook',
 'bucket':'express-corn gunkworks-kit mutation-station sludge-wink',
 'wheel':'rooms-on-a-reel echo-pulse',
 'drum':'express-puff car-ghost rift-drums',
 'hex':'calyx-dawn calyx-tide calyx-dusk riftwick-box',
 'gable':'car-milk-0 car-milk-1 car-milk-2 car-milk-3',
 'clam':'think-drip-makers',
 'garment':'basement-ufo-star-jacket cloudberry-rain-loop-cape odd-orchid-apparel-sorbet odd-orchid-apparel-heart bohemian-blends-hangtag velvet-zip-letter-pockets',
 'backpack':'ravine-club-trail-pack packier-expedition-pack',
 'crate':'mudberry-garden-club-clay-letters garden-eden hanson-field-cart elk-and-bear-garden-kit',
 'capsule':'geode-gazestone geode-quakebelly geode-corona geode-sulkstone',
}.items():
    for i in ids.split(): SHAPE[i]=shape
for shape,ids in {'bucket':'melt-cloud melt-vanilla melt-berry','jar':'ring-mint ring-cobalt ring-pearl riot-jelly riot-heart riot-cloud riot-pop',
 'carton':'riot-house riot-double','pouch':'riot-fries riot-loaded'}.items():
    for i in ids.split(): SHAPE[i]=shape
CARD=('night-','spoon-','riot-','melt-','ring-')
# Lines that stand on real shelves of their own get a pack of their own kind (shape, w, h, d in mm).
FOOD={'night-nutricoven-embercup':('tin',100,150,100),'night-wildcell-brightseed':('pouch',130,185,60),'night-moonmilk-night-shakes':('bottle',85,225,85),
 'night-icespore-nectar':('bucket',115,150,115),'night-petalfast-kiosk':('jar',115,120,115),'spoon-bluebellion':('jar',90,135,90),
 'spoon-bluebellion-sugar':('pouch',130,185,60),'spoon-rootkind':('jar',130,100,130),'spoon-fireroot':('headerbag',130,200,45),
 'spoon-citralore':('headerbag',130,200,45),'spoon-sap-soil':('tin',110,150,80),
 'sip-blue':('bottle',110,280,110),'sip-pink':('bottle',110,280,110),'sip-lime':('bottle',110,280,110)}
# Guide notes: Stillgrove makes the Field Cart, the water toys are Drop Trio's, and the garden is no longer "Eden".
MAKER={'hanson-field-cart':'Stillgrove','tide-spray':'Drop Trio','tide-triple':'Drop Trio','garden-eden':'Garden Haven'}
NAME={'garden-eden':'Garden Haven'}
# Some lines grew out of logos of real businesses. Their packs carry the invented names from the briefs (display-lab/studies/astra/packaging/prompts), never the business's own.
MAKER.update({'tom-neff-tile-mist-alcove':'Stillgrove','elk-and-bear-garden-kit':'Stillgrove','yard-solutions-turning-tree':'Stillgrove','noahs-ark-terrace':'Stillgrove',
 'fuzion-core':'Veyr','jireh-updraft':'Updraft','lk-link-kit':'Bolt Crew','matts-latch-hideout':'Latch'})
NAME.update({'jireh-updraft':'Sky Seeds','matts-latch-hideout':'Pocket Hideout'})
# ---------- hand palettes (ground, ink-accent) and motifs for lines with no usable approved print
DRAWN={
 'express-corn':('#c9262e','#ffe27a','puffs'),'express-puff':('#4a2f8f','#ffb8e6','puffs'),'express-curl':('#1f7a5c','#d9ff8a','swirl'),
 'sip-blue':('#1c43c9','#7fe4ff','cup'),'sip-pink':('#c51f7f','#ffd1ee','cup'),'sip-lime':('#3f8f1d','#e8ff6a','cup'),
 'pond-dewdrop_minnow':('#0f6e8c','#9bf6e4','blob'),'pond-drip_harpist':('#31508f','#b9c8ff','harp'),'pond-drowned_bather_3d':('#1c5a55','#c6f26b','bather'),
 'calyx-dawn':('#b4492f','#ffd9a0','prism'),'calyx-tide':('#136a86','#a8f4ff','prism'),'calyx-dusk':('#4b2a7a','#ffb0d8','prism'),
 'geode-gazestone':('#39235f','#6ff2ff','geode'),'geode-quakebelly':('#6a2a1e','#ffb14a','geode'),'geode-corona':('#8a1f5c','#ffe866','geode'),'geode-sulkstone':('#243a4f','#b497ff','geode'),
 'grins-frill_gulper':('#3b1030','#9dfc5c','grin'),'grins-maw_maiden':('#5a0f22','#ff9ad1','grin'),'grins-ribcage_brute':('#1f1a35','#ffb63d','grin'),
 'grins-seam_stalker':('#12302f','#7ff7d4','grin'),'grins-mab_milktooth':('#3a1c52','#fff0a8','grin'),'grins-apron_ghoul':('#43210f','#c8e85a','grin'),
 'riftwick-box':('#261a63','#ff8a3d','rift'),'finders-and-keepers':('#14594a','#ffcf4d','keys'),'rooms-on-a-reel':('#7a2448','#ffe3b0','reel'),
 'odd-orchid-apparel-sorbet':('#e2627b','#fff0c2','garment'),'odd-orchid-apparel-heart':('#7c3fa8','#ffc2d8','garment'),
 'packier-expedition-pack':('#2f5d3a','#ffb347','pack'),'sludge-wink':('#4a1d6b','#9dff3f','blob'),
 'night-wildcell-brightseed':('#b8321f','#ffe9a6','puffs'),
 # their old prints carry the retired names
 'garden-eden':('#2f6b3a','#ffd86b','swirl'),'tide-spray':('#1565a8','#ffd34a','cup'),'tide-triple':('#0f7f86','#ffe27a','puffs'),
}
# Rejected art: draw these instead of loading the print (stock.md, products.tsv art_flag).
MOTIF_FALLBACK={'field-office-press-pocket-guide':('#1f4f6b','#f4d27a','keys'),'buck-wild-camp-kitchen':('#7a4a18','#ffd98a','pan'),
 'campoodle-nesting-flask':('#2c5c4a','#ffc56b','cup'),'coat-field-folding-room':('#43557f','#ff8f5c','prism'),'common-scent-gift-set':('#8a5a1c','#ffe1a8','prism'),
 'velvet-zip-letter-pockets':('#5b2a6e','#8ff0d0','garment'),'phantom-picnic-pouch':('#24305e','#c9a6ff','blob'),'fuzzy-theory-plush-and-clip':('#b8436a','#ffe0ea','blob'),
 'plushtosh-pillow-wrap':('#6a4bb0','#ffd0f0','blob'),'fern-spiral-grove':('#1d6a50','#c8ff9a','swirl'),'nightcrawler-field-lamp':('#2b1550','#b6ff4d','lamp')}
DEPT={ # back panel, shelf board, front lip, price rail
 'S1':('#2f5d9e','#e9d9b0','#ffc84d','#f2ead2'),'S2':('#d4533f','#f3e6c8','#2fc3c9','#fff3d6'),'S3':('#3f7d34','#d7c9a2','#b6f23c','#efe9cf'),
 'S4':('#5a3f9a','#eadfc0','#ff9e57','#f6ecd4'),'S5':('#4b3a6e','#d8c6a4','#f6c552','#efe4cc'),'SD':('#8c3f2a','#e5c89b','#36c9b0','#f4e3c0'),
 'S6':('#0e7c80','#f2dfae','#ff6f61','#fff0cd'),'S7':('#1668a0','#e7ddc0','#4fe0d0','#eef7ee'),'S8':('#6b4a9e','#d9d3e6','#ff5c8a','#f4f0fa'),
 'G1':('#2d3f7a','#cfd6e8','#ff7b2e','#eef1fb'),'GX':('#7b2a66','#ecd9b4','#ffd447','#f7ecd2'),'R1':('#1f6f78','#e4d8bd','#ffb12e','#f3ecd6'),
 'R2':('#a4471f','#e8d2a8','#5fd2c4','#f7e8c8'),'R3':('#97355c','#eed9b6','#ffc04a','#fbefd4'),'L1':('#5c1630','#cbb48e','#9dfc5c','#e9dcc0'),
 'L2':('#3a2c6e','#ded3ee','#ffd35a','#f2ecfb'),'L3':('#5d3352','#e0c490','#56e0cf','#f4e6c4'),'L4':('#9a2233','#efe0c0','#ffbe3d','#fff0d0'),
 'L5':('#343c78','#e6dcc8','#ff8f6b','#f4eee0'),'L6':('#8a1f4a','#eed6a6','#ffd766','#fbecc8'),'A1':('#2b2a6b','#e8d6e8','#f6b8ff','#f8eefa'),
 'A2':('#0f5f70','#e2dcc0','#ffd866','#f2efd8'),'A3':('#6e4a86','#f1e2d4','#ffc1a1','#fbf0e6'),'A3S':('#8e3046','#f0dcb8','#c9ef6a','#fbeecf'),
 'A4':('#1f6b3f','#dcc596','#ffd25a','#f1e7c4'),'PR':('#c4572b','#efe2c2','#45c7b8','#fff2d4')}
def hexrgb(h):return tuple(int(h[i:i+2],16) for i in (1,3,5))
def rgbhex(c):return '#%02x%02x%02x'%tuple(max(0,min(255,int(v))) for v in c)
def mix(a,b,t):return tuple(int(a[i]*(1-t)+b[i]*t) for i in range(3))
def lum(c):return .299*c[0]+.587*c[1]+.114*c[2]
def contrast_ink(bg):return (255,247,222) if lum(bg)<150 else (32,24,58)
def title(s):return ' '.join(w if not w else w[0].upper()+w[1:] for w in s.replace('__',' ').replace('-',' ').replace('_',' ').split())
def info(k):
    if k.startswith('vendor/'):
        name={'vendor/toys__dirt-angel-trail-racer':('Trail Racer','Dirt Angel'),'vendor/gear__radbug-remote-runner':('Radbug Runner','Radbug')}[k]
        return dict(name=name[0],maker=name[1],w=300 if 'trail' in k else 420,h=210 if 'trail' in k else 300,d=100 if 'trail' in k else 200,
                    dept='R1' if 'trail' in k else 'R2',src='art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/game/faces/%s/face-512.webp'%k[7:],flag='')
    p=PROD[k]
    return dict(name=NAME.get(k,p['name']),maker=MAKER.get(k) or p['maker'].split(' (')[0].split(' / ')[0],w=int(p['w_mm']),h=int(p['h_mm']),d=int(p['d_mm']),dept=p['dept'],
                src=p['art_source'],flag=p['art_flag'])
def stock_fixtures():
    """The fixtures of the stock plan by id."""
    return {r['id']:r for l in read_json(DATA/'stock.json').values() for r in l}
