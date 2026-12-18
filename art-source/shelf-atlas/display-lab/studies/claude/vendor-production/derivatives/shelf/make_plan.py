"""Builds plan.tsv: one row per proposed product line on the 32 department boards.

Usage, from the repository root:
  python3 art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/shelf/make_plan.py

Reads the board tables in studies/astra/packaging/references/README.md and writes
plan.tsv beside this script. All sizes are game millimetres (floor code metres x 1000).
Fixture slot numbers come from the floor code cited in each FX entry; facings are
floor((allotted width + 19) / (pack width + 19)), the 19 mm gap used in floor/stacks.js:84,
and depth rows are floor(shelf depth / pack depth).
"""
import csv, sys, re, os
HERE=os.path.dirname(os.path.abspath(__file__))
REF=os.path.join(HERE,'../../../../astra/packaging/references/README.md')
OUT=os.path.join(HERE,'plan.tsv')
ROWS=[]
section=None
link=lambda c: re.sub(r'\[([^\]]*)\]\([^)]*\)',r'\1',c).strip()
for line in open(REF,encoding='utf-8'):
    if line.startswith('## '): section=line[3:].strip()
    elif line.startswith('| ['):
        cells=[c for c in line.strip().strip('|').split('|')]
        ROWS.append((section,link(cells[0]),link(cells[1]),cells[2].strip()))
# Display names for renamed vendors (Astra, issue #1). The reference README keeps the reference name in its
# source column; the plan shows the vendor name. Job ids are unchanged.
DISPLAY={'ChargePoint':'Voltwink'}
SLUG={'The snack market':(1,'market'),'The tasting counter':(2,'tasting'),'Sweets and small finds':(3,'treats'),'Nectar and color':(4,'nectar'),'The maker arcade':(5,'makers'),'Aster Duet':(6,'duet'),'Calyx Orbit':(7,'orbit'),'The bohemian room':(8,'grove'),'Pantry and maker stalls':(9,'vendors'),'Burger line and checkout coolers':(10,'food'),'The runaway nursery':(11,'nursery'),'Little Wild canopy':(12,'plants'),'Tabletop landscaping':(13,'garden'),'Bolt Crew salvage yard':(14,'salvage'),'Bolt Crew & building toys':(15,'construction'),'Veyr after dark':(16,'veyr'),'Try a ride and bring it back':(17,'ride'),'Make a track and race it':(18,'track'),'Race the current':(19,'water'),'The hidden workshop':(20,'hideout'),'Portals & pocket games':(21,'portal'),'Cabinet 13 & collectibles':(22,'cabinet'),'Pick a trail, pack a camp':(23,'trail'),'Make a room glow':(24,'workshop'),'Noise Parade':(25,'music'),'The reading fort':(26,'soft'),'Letters you can move':(27,'early'),'From poster to fitting rail':(28,'apparel'),'The charm table':(29,'charms'),'At the fragrance counter':(30,'scent'),'Behind the counters':(31,'facilities'),'Steven Casteel finishes':(32,'materials')}
F='art-source/shelf-atlas/display-lab/floor/'
# key: (fixture id, name, floor, file:line, shelf W, clear H, D, slot note, new?)
FX={
 # ---- proposals (new fixtures; numbers cloned from existing code where stated)
 'MK1':('NEW-MKT-K1','Snack market kiosk K1 (Sunspill + Chromabyte shared footprint)','1 Loop','proposal; counter cloned from snacks.js:19 depth, shelf pitch from snacks.js:101',2100,367,450,'counter 2100x900, top display 2100x600 at y 940; rear wall 3 shelves 2100 W at y 941/1398/1855 (pitch 457), 450 D; top shelf adjustable, held for supplement vendor',True),
 'MK2':('NEW-MKT-K2','Snack market kiosk K2 (tasting counter)','1 Loop','proposal; same footprint as K1',2100,367,450,'as K1',True),
 'MK3':('NEW-MKT-K3','Snack market kiosk K3 (pantry and twists)','1 Loop','proposal; same footprint as K1',2100,367,450,'as K1',True),
 'MK4':('NEW-MKT-K4','Snack market kiosk K4 (visiting confectioner)','1 Loop','proposal; same footprint as K1',2100,367,450,'as K1; counter front has a 2100 W clip strip at y 700',True),
 'MK5':('NEW-MKT-K5','Snack market kiosk K5 (drinks cooler)','1 Loop','proposal; cooler cloned from snacks.js:51',773,345,572,'915 W open cooler, 4 shelves 773 W at y 481/861/1206/1508 (clear 380/345/302/390), 572 D, plus 1185 W counter',True),
 'MK6':('NEW-MKT-K6','Snack market kiosk K6 (Moonmilk tasting + freezer)','1 Loop','proposal; chest cloned from snacks.js:145',1237,233,568,'1237 W frost chest, lid tray 664x568 at y 1027; 860 W tasting counter',True),
 'G1':('NEW-GRD-G1','Thrum nectar stall (garden side)','2 Attic','proposal; K1 footprint + snacks.js:51 cooler',773,345,572,'2100x900 counter + 915 W cooler, same as K5',True),
 'BR':('NEW-GRD-ROOM','Bohemian room (furnished room over stock)','2 Attic','proposal',1800,600,600,'room 6000x3400 on a 700 H platform; stock cubbies under the samples 600 clear x 600 D, 3 bays of 1800 W; rug bin 600x600',True),
 'DT':('NEW-GRD-DUET','Aster Duet / Calyx Orbit demo table','2 Attic','proposal; size after play-tables.js:7',1600,600,400,'1600x1600 table, top y 760; under-table stock shelf 1600 W x 400 D x 600 H; adult case on far side 800 W x 300 D',True),
 'NT':('NEW-GRD-NURSERY','Runaway nursery game table','2 Attic','proposal; size after play-tables.js:7 (3320x1320)',3200,450,400,'4000x1400 table, top y 700; under-table stock shelf 3200 W x 400 D x 450 H, both long sides',True),
 'FB':('NEW-FOOD-BURGER','Plant burger counter (working name Sprout Riot)','1 Loop','proposal; footprint cloned from snacks.js:19 (4180x900)',1200,300,300,'4200x900 counter, register at right end; overhead menu 4000x1000 at y 2200; retail ledge 1200x300x300',True),
 'FM':('NEW-FOOD-MELT','Melt House ice cream counter','1 Loop','proposal',1200,300,300,'3000x900 dipping counter, curved glass case 2000 W; retail ledge 1200x300',True),
 'FP':('NEW-FOOD-POUR','The Daily Pour coffee counter','1 Loop','proposal',800,300,300,'2400x900 counter; ledge 800x300',True),
 'CC':('NEW-CHK-COOLER','Star Post cooler cap (refrigerated endcap)','0 Station','proposal; against checkout.js:7 till',1050,250,600,'2200x700, two 1050 W doors (one per lane), 5 shelves pitch 300, 600 D',True),
 'ST':('NEW-SALVAGE','Bolt Crew salvage yard table','0 Station','proposal; size after play-tables.js:7',2400,450,400,'1220x2600 table, top y 700; under-table stock 2400 W x 400 D x 450 H on the player side',True),
 'RZ':('NEW-RIDE','Ride trial pad (Zone A)','0 Station','proposal',5980,480,490,'7000x7800 pad; return dock against Pit Lane; stock on Motor Pool 25 rear run (stock.js:158) 5980 W x 4 rows x 560, 490 D',True),
 'AR':('NEW-APPAREL','Apparel rail and portrait wall','2 Attic','proposal',1800,1400,600,'two 1800 W double hang rails (hang 1400), 600 D; portrait panel 2400x3000',True),
 # ---- existing fixtures
 'SXC':('Snack Express cooler','Snack Express (train car)','0 Station',F+'snacks.js:51',773,345,572,'4 shelves 773 W at y 481/861/1206/1508, 572 D; 4-5 per shelf; can 113x208, bottle 133x307',False),
 'SXR':('Snack Express rack','Snack Express (train car)','0 Station',F+'snacks.js:101',1678,367,601,'2 shelves 1678 W at y 941/1398 (pitch 457), 601 D; popcorn sill 6 x 263 pitch at y 615 (snacks.js:108)',False),
 'B15':('Bay 15 Crafts','Crafts (Ink Parade fronts)','0 Station',F+'anchors.js:8; flanks '+F+'stock.js:164',1155,573,245,'bay 15: 9 shelf levels, 630 D, median pack 250x169x55; flank ends 1155 W (rear .635+.52), 2x708 or 3x653 rows, 245 D, one column',False),
 'B13':('Bay 13 Model Kits (wall)','Model Kits','0 Station',F+'anchors.js:9',620,390,950,'10 levels, pitch ~390-430, 950 D, median pack 360x75x197',False),
 'B14':('Bay 14 Building Sets','Building Sets / Fold City','0 Station',F+'anchors.js:8',480,317,990,'9 levels, 990 D, median pack 170x330x110',False),
 'B27':('Bay 27 Brickworks','Brickworks (stack gondola)','0 Station',F+'stacks.js:49; '+F+'anchors.js:8',5790,271,630,'gondola: 5790 W run (shop-windows.js:13 rim 2895), 6 rows pitch 355 incl. piles, 630 D; stack pack 323x271x370',False),
 'B28':('Bay 28 Marble Falls','Marble Falls (stack gondola)','0 Station',F+'stacks.js:49; '+F+'anchors.js:8',5790,271,630,'as 27; stack pack 202x271x370',False),
 'B29':('Bay 29 Little Inventors','Little Inventors (kit gondola)','0 Station',F+'stacks.js:49; '+F+'anchors.js:8',5790,330,630,'6 rows pitch 415, clear 330, 630 D; kit pack 242x330x227',False),
 'B25':('Bay 25 Motor Pool','Motor Pool (peg gondola)','0 Station',F+'stacks.js:49; '+F+'anchors.js:6',5790,2490,630,'peg: 1 board 5790 W x 2490 H, cards 303x232x30; rear run faces Zone A (stock.js:158) 5980 W x 4 x 560',False),
 'B26':('Bay 26 Cloud Racers','Cloud Racers (open gondola)','0 Station',F+'stacks.js:49; '+F+'anchors.js:6',5790,330,670,'6 rows pitch 415, clear 330, 670 D tray; pack 361x330x227',False),
 'B30':('Bay 30 Tumble Yard','Tumble Yard (open gondola)','0 Station',F+'stacks.js:49; '+F+'anchors.js:7',5790,538,670,'4 rows pitch 623, clear 538, 670 D; pack 417x538x227',False),
 'B22':('Bay 22 Build & Rescue','Build & Rescue / Bolt Crew','0 Station',F+'anchors.js:6; '+F+'endcaps.js:36 quarry',401,390,900,'5 levels at y 180/410/635/1090/1545, 900 D, pack 318x318x155; quarry endcap 1840x550',False),
 'BC':('Bolt Crew crane wing','Bolt Crew • Crane kits','0 Station',F+'bolt.js:73',3690,661,1240,'2 rows of 4 kits at 880 pitch below the robot (bolt.js:77), pack 707x661x360; ledge 3690x1240 (bolt.js:82)',False),
 'PL':('Motor Pool • Pit Lane wall','Motor Pool • Pit Lane','0 Station',F+'motor-wall.js:89',6950,345,1650,'wall feature 6950 W x 1650 D (walls.js default), faces Zone A; 25 packs, median 415x345',False),
 'SW':('Splashworks wall','Splashworks','0 Station',F+'splash-wall.js:121',11030,624,1650,'wall feature 11030 W x 1650 D; 30 packs, median 468x624',False),
 'CT':('Splashworks canal table','Splashworks · Canal races','0 Station',F+'play-tables.js:7',3320,454,1320,'table 3320x1320 in the right aisle; 10 packs median 493x454',False),
 'BB':('Bath Brigade rear shelf','Bath Brigade (rear of bay 3)','0 Station',F+'rear-shelves.js:40',3990,453,490,'13 packs median 399x453',False),
 'GW':('Gloop Lab wall','Gloop Lab','0 Station',F+'gloop-wall.js:200',12600,418,1650,'wall 12600 W x 1650 D at the rear; tub 428 dia, front label 348x257 (coordination/local-astra.md)',False),
 'GI':('Gloop Lab island','Gloop Lab (mixing bench)','0 Station',F+'islands.js:423',1080,522,1888,'racks 1080x1888 4 rows x 522 (islands.js:423) and 2410x2240 2 rows x 514 (islands.js:424); faces ~550 apart',False),
 'GC':('Goo Crew rear shelf','Goo Crew (rear of bay 31)','0 Station',F+'rear-shelves.js:45',4200,466,490,'10 packs median 539x466',False),
 'IP':('Ink Parade wall','Ink Parade','0 Station',F+'workshop-walls.js:322',12600,426,1650,'wall 12600 W x 1650 D at the rear',False),
 'IPI':('Ink Parade island','Ink Parade (press)','0 Station',F+'islands.js:161',1750,530,1650,'racks 1750x1650 4 rows x 530 and 1740x1130 2 rows x 434 (islands.js:163)',False),
 'CL':('Color Lab rear shelf','Color Lab (rear of bay 16)','0 Station',F+'rear-shelves.js:44',4200,507,490,'10 packs median 449x507',False),
 'NP':('Noise Parade cabinets','Noise Parade','0 Station',F+'stock.js:111; '+F+'parade.js:50',3080,540,240,'two cabinets 3474 W at x +/-5.3 z 31.2; package rows 3080 W, faces 540-667 H, 240 D; organ endcap '+F+'endcaps.js:29',False),
 'CZ':('Cozy Construct island','Cozy Construct','0 Station',F+'islands.js:307',2180,575,2350,'racks 2180x2350 1 row x 575 (islands.js:307) and 1260x1380 4 rows x 530 (islands.js:310)',False),
 'FR':('Frostbound wall','Frostbound','0 Station',F+'frost-wall.js:167',6180,646,1650,'rear wall 6180 W; 7 packs median 703x646',False),
 'CK':('Star Post Checkout','Star Post Checkout','0 Station',F+'checkout.js:7',2200,0,1300,'till 2200x1300 at x -9.6 z 8.8, lanes x -11.3 / -7.9',False),
 'B37':('Bay 37 Adventure Club (wall)','Adventure Club','1 Loop',F+'anchors.js:15; '+F+'stacks.js:49',5790,2490,630,'peg wall: 1 board 5790 W x 2490 H, cards 279x315x30',False),
 'B35':('Bay 35 Hero Hall','Hero Hall (peg gondola)','1 Loop',F+'anchors.js:12',5790,2490,630,'peg: 1 board 5790 W x 2490 H, cards 292x278x30',False),
 'B20':('Bay 20 Collectors','Collectors / Curio Club','1 Loop',F+'anchors.js:14; rear '+F+'rear-shelves.js:38',660,400,720,'8 levels, 720 D, median pack 130x181x25; Curio Club rear shelf',False),
 'CW':('Cabinet 13 wall','Cabinet 13 • Split Grins','1 Loop',F+'cabinet-wall.js:188',659,735,610,'cartons 658.67 W on 677.67 pitch, upper 735 H, lower 667, cap 610 D (coordination/local-astra.md)',False),
 'PA':('Pocket Arcade wall','Pocket Arcade','1 Loop',F+'loop-walls.js:325',10940,549,1650,'wall 10940 W x 1650 D; 46 packs median 597x549; boss battle endcap '+F+'endcaps.js:24',False),
 'B12':('Bay 12 Electronics (wall)','Electronics / Twin Tabletop Games','1 Loop',F+'anchors.js:15',340,440,340,'1 shelf level at y 1520, 340 D, pack 340x206x80',False),
 'VG':('Video Games case fixtures','Video Games (Loop atrium)','1 Loop',F+'stock.js:121',874,389,10,'two fixtures at x +/-5 z 31, 106 flat faces median 260x389',False),
 'B10':('Bay 10 Video Games','Video Games (game gondola)','1 Loop',F+'anchors.js:13',5790,330,460,'5 levels pitch 330, 460 D, pack 58x227x144 (cases)',False),
 'B40':('Bay 40 Cuddle Corner','Cuddle Corner (soft gondola)','2 Attic',F+'anchors.js:18; rear run '+F+'stock.js:158',5980,480,490,'front 6 rows pitch 415, 630 D; rear run faces the right aisle 5980 W x 4 x 560, 490 D',False),
 'B41':('Bay 41 Fluff Parade','Fluff Parade (soft gondola)','2 Attic',F+'anchors.js:18',5790,330,630,'6 rows pitch 415, clear 330, 630 D',False),
 'B42':('Bay 42 Soft Friends','Soft Friends (soft gondola)','2 Attic',F+'anchors.js:18',5790,330,630,'6 rows pitch 415, clear 330, 630 D; Moplurk endcap '+F+'endcaps.js:33',False),
 'B43':('Bay 43 Pocket Pals (wall)','Pocket Pals','2 Attic',F+'anchors.js:21',5790,330,630,'6 rows pitch 415, clear 330, 630 D',False),
 'B44':('Bay 44 Game Night','Game Night (stack gondola)','2 Attic',F+'anchors.js:20; '+F+'stacks.js:49',5790,330,630,'stack: 6 rows pitch 415 with piles, 630 D, pack 258x330x370',False),
 'B45':('Bay 45 Puzzle Palace','Puzzle Palace (stack gondola)','2 Attic',F+'anchors.js:20',5790,330,630,'as 44; decoder endcap '+F+'endcaps.js:26',False),
 'B19':('Bay 19 Pocket Toys','Pocket Toys (jewel)','2 Attic',F+'anchors.js:20',600,380,840,'7 levels, 840 D, median 85x120x30',False),
 'LW':('Little Wild wall','Little Wild (greenhouse)','2 Attic',F+'garden-wall.js:134',5570,622,1650,'wall 5570 W x 1650 D at x 29.98 z 3.4; 12 packs median 765x622',False),
 'MM':('Moss & Moon wall','Moss & Moon','2 Attic',F+'attic-walls.js:555',12540,526,1650,'wall 12540 W x 1650 D; 37 packs median 501x526',False),
 'MW':('Bay 07 Mini Worlds (wall)','Mini Worlds','2 Attic',F+'anchors.js:21',600,222,200,'jewel wall, 363 packs median 170x222x50',False),
 'AF':('Afterlight • Night Lights wall','Afterlight','2 Attic',F+'afterlight-wall.js:270',6180,533,1650,'rear wall 6180 W; packs 428x533',False),
 'MB':('Moon Buddies • Dream room endcap','Moon Buddies','2 Attic',F+'endcaps.js:28',1840,323,550,'endcap 1840x550; 4 packs 400x323',False),
 'PC':('Palace Charms island','Palace Charms (harp)','2 Attic',F+'islands.js:682',2766,513,1366,'racks 2766x1366 3 rows x 513 and 680x2081 4 rows x 485 (islands.js:686); 104 packs median 485x325',False),
 'PCW':('Palace Charms • Jewel Stair wall','Palace Charms (gallery)','2 Attic',F+'charms-wall.js:249',6600,551,1480,'gallery wall 6600 x 1480',False),
 'HM':('Palace Charms • Heart mirror endcap','Palace Charms (bay 6 end)','2 Attic',F+'endcaps.js:27',1840,323,550,'endcap 1840x550',False),
 'B08':('Bay 08 Accessories','Accessories (peg)','2 Attic',F+'anchors.js:19',270,327,40,'2 levels, cards 240x327x40',False),
 'DCV':('Dress Circle island (vanity)','Dress Circle','2 Attic',F+'islands.js:722; scent trio '+F+'islands.js:773',1198,583,1860,'racks 1198x1860 5 rows x 583 and 2175x1934 2 rows x 469 (islands.js:723)',False),
 'PB':('Dress Circle • Perfume bows','Dress Circle (bay 6)','2 Attic',F+'jewel-fronts.js:219',673,315,315,'twin vanity shelves 673 W x 315 D at y 1907, scent trio at y 1541',False),
 'OM':('Otherself Manor wall','Otherself Manor','2 Attic',F+'attic-walls.js:554',12080,633,1650,'wall 12080 W x 1650 D facing the left aisle; 26 packs median 414x633',False),
 'OD':('Orchard Dragons island','Orchard Dragons','2 Attic',F+'islands.js:863',2025,482,1993,'racks 2025x1993 2 rows x 482 and 1343x1247 5 rows x 549',False),
 'B46':('Bay 46 Dress Circle','Dress Circle (jewel gondola)','2 Attic',F+'anchors.js:19',5790,538,630,'3 rows pitch 578, clear ~530, 630 D; pack 379x471x227',False),
 'STAFF':('Crew wing','Staff / holding (not retail)','0 Station',F+'staff.js:256; '+F+'holding.js:109',0,0,0,'service only',False),
}
# rows: (board, product, fixture, alloc_mm, fmt, W,H,D, mode, sight, conflict)
T,A='toy-led','adult side trip'
P={}
def p(board,product,fx,alloc,fmt,w,h,d,mode,sight,conflict='none',why=''):
    P[(board,product)]=(fx,alloc,fmt,w,h,d,mode,sight,conflict,why)
# 1 market
p('market','Sunspill · popcorn drizzle','MK1',1000,'bottle',95,190,95,A+' (family snack)','Yellow drop silhouettes in a row on the K1 counter edge, seen from the Chimepuff Picnic end','Snack Express popcorn (snacks.js:108) is the by-the-popcorn cue; add only a 6-drop clip strip on its gold trim, never on the 263-pitch sill','First-pass pairing with Chromabyte on one counter footprint')
p('market','Sunbraid · toasted twists','MK3',1050,'pouch',240,330,110,A,'Carry loop lifts above the bag tops on the K3 rear wall')
p('market','Curlcrop · spiral crisps','MK3',900,'jar',150,200,150,A,'Gold spiral lid seals read from above on the K3 counter')
p('market','Tideglass · sparkling water','MK5',773,'bottle',120,300,120,A,'Three bottles abreast so the frosted wave runs across them','Snack Express already sells generic bottles (snacks.js:84); keep Tideglass at the market only')
p('market','Prismelt · twin ice','MK6',664,'loose',90,260,30,A,'Hanging prism over the K6 chest','Snack Express ICE POPS chest (snacks.js:145) is the store ice pop; Prismelt stays in the market chest')
p('market','Moonmilk · night shakes','MK6',860,'loose',130,233,130,A,'Painted pour from the floating pitcher onto a parked cup; tasting cups only here, away from pickup')
p('market','Moonmilk · sky sleeve','MK6',860,'carton',160,220,20,A,'Sleeve pack behind the tasting cups')
# 2 tasting
p('tasting','Chromabyte','MK1',2100,'pouch',260,350,110,A,'Wall of bitten-window bags on K1 rear wall middle and lower shelves; disc mix reads even half full','none','Shares K1 footprint with Sunspill')
p('tasting','Rootkind dip','MK2',700,'jar',130,150,130,A,'Plum plain/dipped icon pair at the K2 left end, beside the Chromabyte wall')
p('tasting','Fireroot pickles','MK2',700,'jar',140,230,140,A,'Flame root and orange edge ribbons on the K2 counter')
p('tasting','Sapstone broth','MK2',700,'jar',150,200,150,A,'Wood lid grain on K2 rear wall, mug and coaster sample on counter')
p('tasting','Bluebellion flakes','MK2',1050,'jar',110,180,110,A,'Pale blue band and yellow split seal on K2 rear wall')
p('tasting','Bluebellion spread','MK2',1050,'jar',120,140,120,A,'Indigo jar beside the flakes; toast swipe sample on counter')
p('tasting','Citralore','MK5',773,'bottle',113,290,113,A,'Amber peel ribbon around the wire clasp, cooler shelf 2')
p('tasting','Bloom Tonic','MK5',773,'bottle',113,290,113,A,'Pink label blossom, cooler shelf 3')
# 3 treats
p('treats','Quantum Cookies · complete the portal','MK4',700,'carton',220,220,60,A+' (kid-appealing)','Portal halves meet across two packs on the K4 counter')
p('treats','Ghost Cream','FM',1200,'jar',150,170,150,A,'Pale lavender swirl at the front of Melt House','Needs the food row; until then no home')
p('treats','Cap Fizz','MK5',773,'can',113,208,113,A,'Cap shape on the can top, cooler top shelf')
p('treats','Petalwhip','MK4',700,'pouch',150,200,40,A,'Hang tab on K4 clip strip')
p('treats','Veinlight','MK4',700,'carton',120,160,40,A,'Small pack that opens differently, K4 counter row')
p('treats','Licoria','MK4',700,'hang',130,200,30,A,'K4 clip strip')
p('treats','Solarchew','MK4',700,'carton',140,90,30,A,'K4 counter row, stacked two high')
p('treats','Mintkind','MK4',700,'can',90,60,20,A,'Tin row at the K4 register')
# 4 nectar
p('nectar','Thrum · nectar','G1',1000,'bottle',95,220,95,A+' (with toy pollinator)','Brass-and-amber Thrum sculpture hanging at y 2600 over the stall; same Thrum on each cap','Thrum is the bridge from the nursery game; keep a cap tester at K5 so the food side still sees it')
p('nectar','Prismmilk · cooler flight','G1',773,'bottle',100,230,100,A,'Flights of three on a 360 W tray in the stall cooler')
p('nectar','Sporesip · cloud fizz','G1',773,'can',113,208,113,A,'Cooler shelf below the flights')
p('nectar','Icespore · crushed ice','G1',664,'loose',130,233,97,A,'Cup like Snack Express frost cups (snacks.js:156) in a counter well')
p('nectar','Zoomchews · spiral sours','G1',1000,'hang',140,220,30,A,'Spiral on clip strip at counter front')
p('nectar','Spark Twist · sour centers','G1',1000,'carton',100,160,40,A,'Counter row by the register')
# 5 makers
p('makers','Echo Pulse · wave drum','NP',1540,'carton',420,420,160,T,'Drum demo on the Crafts 15 flank facing Noise Parade; first tap from the aisle','Noise Parade cabinet shelf tops are fixed (parade.js:60); do not add rows, use Crafts 15 flank','Edge of the music toys')
p('makers','Windveil · folding fan','B15',1155,'hang',200,480,40,A,'Fan open on the flank header, folded stock below')
p('makers','Plume Shard · shoulder clasp','PC',2766,'blister',220,300,40,A,'Vanes fanned on the charm table card','Duplicates the Pantry Plume Shard row; place once at Palace Charms')
p('makers','Think Drip · ink maze','B15',1155,'carton',300,300,50,T,'Sleeve half-pulled to show the maze, Crafts 15 flank')
p('makers','Tideform · rune wheel','B15',1155,'carton',300,300,80,T,'Blade sign over a tryout puck; one tester on the flank ledge')
# 6 duet
p('duet','Aster Duet · write and lift','DT',1600,'carton',140,520,70,T,'Two petals glowing, a third blinking, on the Calyx floor flower; no sign','none','Turn into the furnished room')
p('duet','Aster · color finder','DT',1600,'blister',160,360,40,T,'Luminous leaf in the oval, under-table stock')
p('duet','Aster · ribbon baton','DT',1600,'carton',120,560,60,T,'Under-table stock, lying flat')
p('duet','Aster · timekeeper','DT',1600,'carton',200,200,80,T,'Under-table stock')
p('duet','Aster · loop shuttle','DT',1600,'carton',300,160,60,T,'Under-table stock')
p('duet','Aster · ensemble case','DT',1600,'carton',520,380,120,T,'Hero case standing at the table end')
# 7 orbit
p('orbit','Listening flower · floor demo','DT',1600,'loose',900,300,900,T,'The six-petal flower on the table top; carton stock below','none')
p('orbit','Moonrise · open cuff','PC',2766,'carton',120,120,50,A,'Adult case at Palace Charms; one cuff on the Duet table far side')
p('orbit','Two phases · ring pair','PC',2766,'carton',120,120,50,A,'Stacked pair in an open box')
p('orbit','Orrery · rotating stand','DT',800,'carton',220,300,220,A,'Flower pin clipped into the turning orrery on the adult side of the Duet table')
p('orbit','Night bloom · cloak pin','PC',2766,'blister',120,160,25,A,'Pin fastened to a cloak form; blind-embossed card')
# 8 grove
for prod,fmt,w,h,d,mode,s in [
 ('Glowcurl · wall puzzle','carton',600,560,80,T,'Interactive wall spiral on the room back wall at y 600-1400, child height; seen from the throw'),
 ('Root & Rising · play rug','loose',500,500,1400,T,'Rug on the floor; rolled rugs in a 600x600 bin beside it'),
 ('Solweft · throw','pouch',450,350,150,A,'Throw over the bench; folded stock below'),
 ('Solweft · sunrise pair','pouch',450,350,150,A,'Pair folded together on the plinth'),
 ('Pulse Garden · rhythm lamp','carton',300,500,300,T,'Lamp lit on the side table; tap rhythm'),
 ('Halo Stack · color mobile','carton',400,120,400,T,'Mobile hanging over the room at y 2400'),
 ('Lunar Vine · trailing garden','carton',300,300,300,A,'Crescent framing the view to the nursery game; boxed planter stock'),
 ('Glass Grove · light tree','carton',350,550,350,A,'Light tree on the shelf behind the bench'),
 ('Virelight · brooch','blister',120,160,25,A,'Pinned on the throw; stock at Palace Charms'),
 ('Eclipse Atelier · cloak','hang',600,1100,100,A,'Cloak on a wall hook in the room; hang stock on the apparel rail (NEW-APPAREL)'),
 ('Ember Glass · lantern','carton',300,450,300,A,'Warm reading light by the bench')]:
    p('grove',prod,'AR' if 'cloak' in prod else 'BR',1800,fmt,w,h,d,mode,s,'none','First pass: room over stock')
# 9 vendors
p('vendors','Embercup · everyday tin','MK3',1050,'can',150,180,150,A,'Broad lid and pot mark on K3 rear wall')
p('vendors','Embercup · gift tin','MK3',1050,'can',130,260,130,A,'Taller ribbed tin on K3 top shelf, gold lid seen from above')
p('vendors','Brightseed · tart mixer','MK1',2100,'bottle',95,230,95,A,'Held for the reserved adjustable shelf (K1 top, y 1855) if the supplement vendor never arrives','Reserved shelf: no claims, no formulation copy')
p('vendors','Orbit Loom · cord kit','PC',680,'pouch',180,260,40,A,'Drawstring spiral bag on the narrow charm rack; finished cuff hanging')
p('vendors','Daytide · travel scents','PB',673,'carton',200,120,90,A,'Woven drawer half open on the perfume bows shelf')
p('vendors','Plume Shard','PC',2766,'blister',220,300,40,A,'See maker arcade row; one placement','Same product as the maker arcade clasp')
# 10 food
p('food','Plant burger menu','FB',4000,'loose',0,0,0,A+' (family meal)','Full overhead menu over the counter, seen from the lift landing','Needs a new name (working: Sprout Riot)')
p('food','Queue sandwich board','FB',600,'loose',600,1100,400,A,'Board at x 12.9 z 1.6 between burger queue and Melt House')
p('food','Drink and pudding menu','FB',1000,'loose',0,0,0,A,'Jelly Milk side panel at the burger register end')
p('food','House seasoning tin','FB',1200,'can',130,200,130,A,'Retail ledge at the burger register; color study only','Red Mill is a reference name; rename before stock')
p('food','Ice cream counter','FM',2000,'loose',0,0,0,A,'Red lacquer menu topper over a curved case')
p('food','Blue coffee','FP',800,'loose',110,180,110,A,'Cobalt-glazed cup sleeve, blue drink visible through the gap')
p('food','Reusable bottle lineup','B37',1500,'hang',110,330,110,A+' (camp tie-in)','SipZip bottles hung by their loops on Adventure Club pegs, separate from coolers','Adventure Club cards 279 W; 5 pegs of bottles displace ~5 cards')
p('food','Checkout cooler cans','CC',1050,'can',113,208,113,A,'Sunpogo cans at eye height in the Star Post cooler cap, both lanes','Checkout has no cooler today (checkout.js:7)')
p('food','Puffs by shape','MK3',1050,'pouch',220,330,100,A,'Shape window on each bag, K3 lower shelf')
# 11 nursery
for prod,fmt,w,h,d,s in [('Stillgrove · Furrow','carton',420,300,200,'Red hood pushing grooves in the nursery table play soil'),
 ('Pod Guard · Seed Duty','carton',300,380,160,'One-eyed guard kicking a seed back into its cup, table corner'),
 ('Stillgrove · Ripple','carton',360,300,200,'Glassy drop lifts the looped leaves; Thrum hangs above'),
 ('Rootlight','carton',300,360,160,'Golden root branching under a pink petal, clear-sided pot'),
 ('Drifting Terrace','carton',420,300,240,'Upswept handle; the folded wall on the stock shelf')]:
    p('nursery',prod,'NT',3200,fmt,w,h,d,T,s,'Do not stock Hatchwood 23 front: it is the order 4472 pick shelf (plan.js:20)')
# 12 plants
p('plants','Root to canopy','LW',5570,'loose',0,0,0,T,'Gold bloom above the fixtures, roots in a plinth cutaway','Display, not stock')
p('plants','Specimen window','LW',5570,'carton',300,450,300,A,'Dark green clay specimens behind brass framing')
p('plants','Garden Eden terrace','LW',5570,'carton',400,300,400,T,'Small ivory GE by the first shoot, gold name around the terrace')
p('plants','Misting alcove','LW',5570,'loose',0,0,0,T,'Copper arch and teal diamonds around a misting case; dry floor','Display, not stock')
p('plants','Balance tree','LW',5570,'carton',360,480,200,T,'Balancing tree demo at hand height')
p('plants','Bloom Turbo','LW',5570,'carton',300,400,160,T,'Bloom racer on the wall ledge')
p('plants','Four small discoveries','B42',1840,'pouch',120,160,40,T,'Blind packs on the Little Wild Moplurk endcap (endcaps.js:33)','Endcap holds 4 packs today; add a pouch tray')
p('plants','Service wall','STAFF',0,'loose',0,0,0,'service','RH HVAC badge on one access panel','Not retail')
# 13 garden
for prod,fmt,w,h,d,mode,s in [('Stillgrove · Turning Tree','carton',400,400,300,T,'Bonsai tree in a removable bowl under the full-size canopy'),
 ('Stillgrove · Lantern Terrace','carton',400,400,300,T,'Lighted landscape kit at hand height'),
 ('Archways tiles','carton',300,300,80,T,'Stone A arch and trail tiles'),
 ('Reversible flock roller','carton',150,400,150,T,'Roller accessory beside the tiles'),
 ('Field cart','carton',400,300,250,T,'Folding cart accessory'),
 ('Clay letter bed','carton',360,240,120,T,'Letter bed sample'),
 ('Spiral press','carton',300,300,150,T,'Press demo')]:
    p('garden',prod,'MM',12540,fmt,w,h,d,mode,s)
# 14 salvage
for prod,s in [('Cut & Grade','Digging tray at the table near end'),('Scrap Snap','Pickup head over the tray'),('Stack Shift','Forklift by the press'),('Cargo Sling','Cargo sling on the crane side'),('Loop Hauler','Return carrier along the back edge')]:
    p('salvage',prod,'ST',2400,'carton',480,360,240,T,s+'; violet-cornered bundle runs through the whole loop','Shares the Station right aisle with the canal table (play-tables.js:7)')
# 15 construction
p('construction','Bolt Crew · Twin Claws','BC',3520,'carton',707,661,360,T,'Twin arms on the existing yellow crane over the kit rows','Displaces 1 of 8 crane kit facings (bolt.js:77)')
p('construction','Bolt Crew · Salvage Truck','BC',3520,'carton',707,661,360,T,'White and lime skip beside the crane','Displaces 1 of 8 crane kit facings')
p('construction','Fold-out service bay','B22',1840,'carton',400,300,160,T,'Folding bench on the quarry endcap (endcaps.js:36)')
p('construction','Link Kit','B14',960,'carton',170,300,110,T,'Building Sets shelf')
p('construction','Lift Bridge','B27',1000,'carton',323,271,370,T,'Ivory beam with brass pivot, Brickworks stack row')
p('construction','Breakaway wall','B27',1000,'carton',323,271,370,T,'Brickworks stack row')
p('construction','Build a grabber','B29',1000,'carton',242,330,227,T,'Clear C-shaped parts case, Little Inventors')
# 16 veyr
p('veyr','Veyr Scout','PL',1840,'carton',600,345,400,T,'Recessed bay in Pit Lane, two amber beams on the plinth, dimmed','Pit Lane is full width; recess takes ~1840 of 6950')
p('veyr','Phase Core','B25',600,'blister',290,280,30,T,'Peg card on Motor Pool')
# 17 ride
for prod,fmt,w,h,d,mode,s in [('Carving hoverboard','carton',800,300,280,T,'Board in use on the trial pad'),
 ('Pocket power pair','blister',180,260,40,A,'Voltwink Power Duo packs; also clip strip at Video Games bay 10 end'),
 ('Clip-on deck guards','blister',220,300,40,T,'Peg beside hoverboards'),
 ('Loopwood trail cycle','loose',1500,900,500,T,'Cycle at the trial pad entry'),
 ('Charging cradle','loose',0,0,0,'service','Power Pro dock at the return'),
 ('Demo pack return','loose',0,0,0,'service','Reset return rack at the dock'),
 ('Copper turn tile','loose',0,0,0,T,'Turn tile at the pad centre'),
 ('Hover scooter','carton',1000,400,300,T,'Zoomkin scooter riding the trial loop; carton lies flat on the bottom rear-run shelf')]:
    p('ride',prod,'RZ',5980,fmt,w,h,d,mode,s,'Rear run of Motor Pool holds ride cartons; displaces existing rear stock')
# 18 track
p('track','Peel-up course','B25',1200,'blister',300,280,30,T,'Motor Pool peg')
p('track','Stepping stone trail','B30',1200,'carton',417,538,227,T,'Tumble Yard open tray')
p('track','Number 14 trail racer','B25',600,'blister',300,280,30,T,'Motor Pool peg')
p('track','Snap-together ball run','B28',1000,'carton',300,271,370,T,'FOAMLINE section with two bead bands, Marble Falls stack row')
p('track','Remote stunt buggy','B26',1200,'carton',361,330,227,T,'Cloud Racers tray')
p('track','Speed badge trial','B26',600,'blister',200,300,40,T,'Badge card; name still open (Turbo Fern)')
p('track','Turbo Puff racer','B26',600,'carton',300,250,150,T,'Cloud Racers tray')
# 19 water
p('water','Pocket tide puzzle','CT',1660,'carton',200,200,60,T,'Canal table stock shelf')
p('water','Split-hull sail racer','SW',2000,'carton',468,400,200,T,'Splashworks wall')
p('water','Splash stencils','SW',1000,'blister',220,300,40,T,'Splashworks wall peg')
p('water','Three-jet blaster','SW',2000,'carton',500,300,150,T,'Three sprays on the wall demo')
p('water','Tip-back splash targets','SW',2000,'carton',400,400,150,T,'Targets with matching collars')
p('water','Floating wave rings','BB',1200,'carton',399,453,150,T,'TumbleTub rings at Bath Brigade')
# 20 hideout
p('hideout','Walk-through rock entrance','GW',0,'loose',0,0,0,T,'Full-size architecture; proposal for the corner','New architecture, Astra')
p('hideout','Latch pocket hideout','B20',660,'carton',300,300,150,T,'Working miniature of the entry at hand height, Curio Club')
p('hideout','Layered ridge puzzle','B45',1000,'carton',258,330,200,T,'Puzzle Palace stack row')
p('hideout','Make your own goo','GW',2000,'carton',420,320,200,T,'Boxed Gunkworks kit, green edge light','Gloop Lab wall stock is themed; replace one kit bay')
p('hideout','Ready-made slime','GI',1080,'jar',428,300,428,T,'Translucent tubs on the mixing bench, 428 dia like the existing tub')
p('hideout','Black Lagoon tin','GC',1000,'can',200,120,200,T,'Liquid chrome pull tab on the Goo Crew shelf')
p('hideout','Sludge Wink','GC',1000,'jar',300,300,300,T,'Goo Crew shelf')
# 21 portal
p('portal','Turn Gate','B45',1000,'carton',300,330,200,T,'Puzzle Palace')
p('portal','The crossing','B45',1000,'carton',300,330,200,T,'Puzzle Palace')
p('portal','Updraft · Sky Seeds','B44',1000,'carton',258,330,250,T,'Game Night')
p('portal','Pop Ops · Cloud Stack','B44',1000,'carton',258,330,250,T,'Game Night')
p('portal','Pop Ops · Rock Drop','B44',1000,'carton',258,330,250,T,'Game Night, beside Cloud Stack')
p('portal','Vault 13','HM',920,'carton',300,300,120,T,'Puzzle Palace decoder endcap (endcaps.js:26) shares the vault idea; amber porthole','Decoder endcap holds 5 packs')
p('portal','Ghoul Patrol','AF',1000,'carton',300,300,100,T,'Afterlight night lights')
p('portal','Heart lock','HM',920,'carton',200,200,80,T,'Heart mirror endcap')
# 22 cabinet
p('cabinet','Coral enamel','CW',659,'blister',659,735,610,T,'Treatment test on existing Cabinet 13 cartons','Treatment only: no new stock')
p('cabinet','Opal orbit','CW',659,'blister',659,735,610,T,'Treatment test on existing Cabinet 13 cartons','Treatment only')
p('cabinet','Blind bag or blister','B20',660,'pouch',130,181,25,T,'Parasite Picnic blind bags at Collectors')
p('cabinet','Hazard Pulse','PA',1000,'blister',250,330,40,T,'Pocket Arcade boss battle endcap')
p('cabinet','Rotten Glitch Arcade','PA',1000,'carton',300,330,100,T,'Pocket Arcade wall')
p('cabinet','Wingman pilots','B35',1200,'blister',292,278,30,T,'Hero Hall peg')
p('cabinet','A case of missing footprints','B20',660,'carton',300,250,150,T,'Curio Club rear shelf')
# 23 trail
p('trail','Fold-out shelter','FR',2000,'carton',700,450,300,T,'Frostbound field station')
p('trail','Flipstone camp kitchen','B37',1200,'carton',279,315,150,T,'Adventure Club')
p('trail','Clip-on trail beacon','B37',600,'blister',200,300,40,T,'Adventure Club peg')
p('trail','Map flask and mug','B37',600,'blister',220,315,90,A,'Adventure Club peg')
p('trail','Vitreel pocket guide','B37',600,'carton',150,220,20,T,'Adventure Club peg')
p('trail','After-dark field lamp','B37',600,'carton',200,315,200,T,'Adventure Club')
p('trail','Canyon daypack','B37',1200,'hang',350,450,150,A+' (kid size too)','Ravine Club pack with seed trail patch')
p('trail','Packable campsite','FR',2000,'carton',600,400,300,T,'Frostbound')
# 24 workshop
p('workshop','Folding paint room','IP',2000,'carton',500,400,120,T,'Ink Parade wall')
p('workshop','Three-stroke drawing kit','IPI',1750,'carton',300,300,60,T,'Ink Parade island')
p('workshop','Turning light tiles','CL',1000,'carton',300,300,80,T,'Color Lab')
p('workshop','Roller paint pods','IPI',1750,'carton',200,200,60,T,'Ink Parade island')
p('workshop','Model paint set','B13',620,'carton',360,200,197,A+' (collector)','Model painting at Model Kits; painted toy on the package')
p('workshop','Nested wax stars','IPI',1750,'carton',200,200,60,T,'Ink Parade island')
# 25 music
p('music','Effects dial','NP',3080,'carton',300,300,120,T,'Noise Parade, beside Patchbay')
p('music','RIFT Echo Drums','NP',3080,'carton',540,540,240,T,'Raised silver and lime brush type on drum heads')
p('music','Crown chimes','NP',3080,'carton',300,540,120,T,'Noise Parade')
p('music','Pocket patch synth','NP',3080,'carton',360,300,120,T,'Socket mark beside the keyboard cabinet','Keyboard cabinet rows fixed at y 270/930/1590/2250 (parade.js:60)')
p('music','Silver pitch disc','NP',3080,'carton',300,300,60,T,'Noise Parade')
p('music','Pixel rhythm pod','B12',340,'carton',340,206,80,T,'Electronics wall shelf')
p('music','Sound vase','NP',3080,'carton',300,540,300,A,'Noise Parade top row')
# 26 soft
p('soft','Sofa to hideout','CZ',2180,'loose',1800,600,900,T,'Assembled Pogoform sofa and fort beside Cozy Construct','Needs walk-around space; propose to Astra')
p('soft','Nest of nap cushions','B40',1200,'pouch',338,330,227,T,'Cuddle Corner')
p('soft','Pillow wrap','B40',1200,'pouch',338,330,227,T,'Cuddle Corner')
p('soft','Plush and pocket twin','B41',1200,'carton',329,330,227,T,'Fluff Parade')
p('soft','Guests for Two','B42',1200,'carton',250,330,227,T,'Soft Friends')
p('soft','Pull the little star','MB',920,'carton',400,323,200,T,'Moon Buddies dream room endcap')
p('soft','Two pools of light','AF',2000,'carton',428,533,300,A,'Afterlight night lights')
# 27 early
for prod in ['Big flex rattle','Four noisy blocks','Rock & Roll','Letter sliders','Sock drawer alphabet','Build the A']:
    p('early',prod,'B30',1000,'carton',417,538,227,T,'Tumble Yard try-me tray, letter facing out')
# 28 apparel
p('apparel','Two friends in knits','AR',2400,'loose',2400,3000,50,A,'Odd Orchid portrait panel at the end of the left aisle','New fixture')
p('apparel','Spiral knit tag','AR',1800,'hang',500,900,80,A,'Orange and magenta tags at hand height')
p('apparel','Saucer jacket','AR',1800,'hang',600,1000,100,A,'Rail')
p('apparel','Listening loop cape','AR',1800,'hang',600,1100,100,A,'Rail')
p('apparel','Expedition P','AR',1800,'hang',500,900,100,A,'Rail')
p('apparel','Initial pockets','AR',1800,'hang',500,900,80,A,'Rail')
# 29 charms
p('charms','Letter bead studio','PC',2766,'carton',300,200,80,T,'Charm table')
p('charms','Mix a Chime','PC',2766,'carton',200,200,80,T,'Charm table')
p('charms','Chain and spiral stand','PC',2766,'loose',300,400,200,A,'Charm table stand')
p('charms','Light-up ear cuffs','PC',680,'blister',120,200,30,A,'Narrow rack')
p('charms','Orbit zip charm','PC',680,'blister',120,200,30,T,'Narrow rack, clear charm with settled stars')
p('charms','Hidden orbit pocket','PCW',1000,'hang',200,300,40,A,'Jewel Stair')
# 30 scent
p('scent','The daydream pose','PB',0,'loose',0,0,0,A,'Signage pose only','Not stock')
p('scent','The bitten bottle','PB',673,'bottle',90,150,90,A,'Bad Apple bottle on the perfume bows shelf')
p('scent','Twist atomizer','DCV',1198,'bottle',80,160,80,A,'Dress Circle vanity')
p('scent','Valve mist','DCV',1198,'bottle',90,160,90,A,'Dress Circle vanity')
p('scent','Heart-pull scent trio','DCV',1198,'carton',240,160,80,A,'Beside the existing scent trio (islands.js:773)')
p('scent','Amber and stone','PB',673,'bottle',90,150,90,A,'Perfume bows shelf, palette only')
p('scent','Casting and framing study','PB',0,'loose',0,0,0,A,'Study only','Not stock')
# 31 facilities
for prod in ['Ride return','Air handler','SweepVolt SV-42','SV maker’s plate']:
    p('facilities',prod,'STAFF',0,'loose',0,0,0,'service','Service fixture','Not retail')
# 32 materials -> cross references
XREF={'Melt House':('food','Ice cream counter'),'Black Lagoon':('hideout','Black Lagoon tin'),'The Daily Pour':('food','Blue coffee'),'Bedrock Structural':('construction','Lift Bridge'),'Clickle Lab':('construction','Build a grabber'),'SipZip':('food','Reusable bottle lineup'),'Oddbean':('early','Letter sliders'),'Mutation Station':('early','Build the A'),'Fuzzy Theory':('soft','Plush and pocket twin'),'FOAMLINE':('track','Snap-together ball run'),'Blinkcase':('charms','Orbit zip charm'),'TumbleTub':('water','Floating wave rings'),'BlobLight':('soft','Two pools of light'),'Renewal':('portal','Turn Gate'),'Sector 13':('portal','Vault 13'),'Slime Division':('hideout','Ready-made slime'),'Jelly Milk':('food','Drink and pudding menu'),'Split Grins':('cabinet','Coral enamel'),'Bohemian Blends':('apparel','Spiral knit tag')}

hdr=['board','board_slug','board_title','source','product_line','fixture_id','fixture_name','floor','file_line','why','slot_mm','package_format','package_mm_WxHxD','facings','qty_per_shelf','fits','toy_or_adult','sightline_first','conflict','new_fixture','proposal_coords']
COORDS={
 'NEW-MKT-K1':'Loop x -7.33..-5.23 z 0.12..1.02 (front wall), 1.5 m left of Chimepuff Picnic (terrace.js:111)',
 'NEW-MKT-K2':'Loop x -9.53..-7.43 z 0.12..1.02','NEW-MKT-K3':'Loop x -11.73..-9.63 z 0.12..1.02',
 'NEW-MKT-K4':'Loop x -13.93..-11.83 z 0.12..1.02','NEW-MKT-K5':'Loop x -16.13..-14.03 z 0.12..1.02',
 'NEW-MKT-K6':'Loop x -18.33..-16.23 z 0.12..1.02 (1.2 m to Bit Parade bay 33 at x -19.54)',
 'NEW-GRD-G1':'Attic x 8.4..10.5 z 0.12..1.02 (right of lift landing keep-clear x 4.6..8.1 z 3.4..6.0)',
 'NEW-GRD-ROOM':'Attic x 10.9..16.9 z 0.12..3.5, open to +z and +x',
 'NEW-GRD-DUET':'Attic centre (18.2, 1.2), 1.6 x 1.6',
 'NEW-GRD-NURSERY':'Attic x 22.0..26.0 z 1.0..2.4 (right aisle mouth; 2.3 m to Little Wild face x 28.33)',
 'NEW-FOOD-BURGER':'Loop x 8.4..12.6 z 0.12..1.02; queue x 9.0..12.2 z 1.6..3.6',
 'NEW-FOOD-MELT':'Loop x 13.2..16.2 z 0.12..1.02','NEW-FOOD-POUR':'Loop x 16.5..18.9 z 0.12..1.02',
 'NEW-CHK-COOLER':'Station x -10.7..-8.5 z 9.47..10.17 (entry end of the till, 20 mm off its collider)',
 'NEW-SALVAGE':'Station centre (24.49, 10.8), 1.22 x 2.6 (x 23.88..25.10 z 9.5..12.1)',
 'NEW-RIDE':'Station x 21.6..28.0 z 0.3..7.7 (Zone A between Motor Pool rear x 21.51 and Pit Lane x 28.33)',
 'NEW-APPAREL':'Attic left aisle x -27.2..-24.8 z 30.0..36.0 (free 4.25 m wide aisle x -28.25..-24.0); portrait at z 38-40',
}
with open(OUT,'w',newline='') as f:
    w=csv.writer(f,delimiter='\t',lineterminator='\n',quoting=csv.QUOTE_NONE,escapechar='\\')
    w.writerow(hdr)
    n=0
    for board,src,prod,_ in ROWS:
        o,slug=SLUG[board]
        if slug=='materials':
            xb,xp=XREF[prod]
            fx,alloc,fmt,pw,ph,pd,mode,sight,conf,why=P[(xb,xp)]
            why=f'Finish study ({src}); placed with {xb} / {xp}'
            sight='Finish carried onto the product at its home: '+sight
        else:
            fx,alloc,fmt,pw,ph,pd,mode,sight,conf,why=P[(slug,prod)]
        fid,fname,floor,fl,SW,SH,SD,note,new=FX[fx]
        if not why: why=f'{fname}: nearest existing home for {board.lower()}' if not new else f'{fname}: no existing fixture suits this use'
        if pw and SW and alloc:
            fac=max(0,(alloc+19)//(pw+19)); deep=max(1,SD//pd) if pd else 1
            if fmt in('hang','blister'): deep=max(1,min(deep,SD//max(pd,40)))
            qty=fac*deep
            fits='n/a (display)' if fmt=='loose' else 'yes' if ph<=SH and pw<=SW else 'no: '+('H %d>%d'%(ph,SH) if ph>SH else 'W')
        else:
            fac,qty,fits='-','-','n/a'
        if fx in('NP',) and slug=='makers' and prod.startswith('Echo'):
            fid,fname,floor,fl,SW,SH,SD,note,new=FX['B15']
            fac=(1155+19)//(420+19); qty=fac*max(1,245//160); fits='yes'
        w.writerow([o,slug,board,DISPLAY.get(src,src),prod,fid,fname,floor,fl,why,f'{SW}x{SH}x{SD}: {note}' if SW else note,fmt,f'{pw}x{ph}x{pd}' if pw else '-',fac,qty,fits,mode,sight,conf,'yes' if new else 'no',COORDS.get(fid,'')])
        n+=1
print(n,'rows')
