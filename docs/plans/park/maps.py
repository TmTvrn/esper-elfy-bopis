from pathlib import Path
import json,math,html,csv
import subprocess
dest=Path(__file__).resolve().parent
def read(name):
 return list(csv.DictReader((dest/(name+'.tsv')).open(),delimiter='\t'))
zones={r["zone"]:r for r in read("zones")}
routes=json.loads(subprocess.check_output(["node","walk.mjs","--json"],cwd=dest))
names={'S':'Station','L':'Loop','A':'Attic'}
# Positions of labels, not of exhibits. Bay axes are in bays.tsv.
tags={'S1':(204,558),'S2':(509,120),'S3':(236,265),'S4':(115,275),'S5':(154,140),'S6':(92,394),
      'S7':(557,446),'S8':(656,261),'S9':(389,261),'L1':(115,119),'L2':(209,401),
      'L3':(632,113),'L4':(501,600),'L5':(567,369),'L6':(436,133),
      'A1':(149,274),'A2':(300,114),'A3':(673,282),'A4':(487,114)}
def coord(x,z):
 return round(390+12*float(x),2),round(632-12*float(z),2)
def marker(x,z,t,ink='#fdf8de',r=12):
 X,Y=coord(x,z)
 return disk(X,Y,r,'#15142f',ink,1.3)+label(X,Y+4,t,10,ink)
def wall(x0,x1,z0,z1,ink,fill='none',stroke=1.3,extra=''):
 a,b=coord(x0,z1);c,d=coord(x1,z0)
 return line(f'M{a} {b}H{c}V{d}H{a}Z',ink,stroke,fill,extra)
def label(x,y,s,size=14,ink='#fff4db',weight=700,anchor='middle',extra=''):
 return f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" font-weight="{weight}" fill="{ink}" {extra}>{html.escape(s)}</text>'
def disk(x,y,r,c,b='none',w=1):
 return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" stroke="{b}" stroke-width="{w}"/>'
def line(d,c,w=1,f='none',extra=''):
 return f'<path d="{d}" fill="{f}" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'
def crown(x,y,k):
 s=f'<g transform="translate({x} {y}) scale({k})">'
 for a,c in zip([-57,-30,0,31,62],['#209e94','#7949a2','#a9dd82','#64cebf','#b17fcd']):
  s+=f'<g transform="rotate({a})">'+line('M0 0 Q-22 -20 0 -49 Q18 -17 0 0','#1e2544',1.8,c)+line('M0 0 L0 -33','#254267',1.4)+'</g>'
 return s+disk(0,-11,5,'#ffbc78')+'</g>'
def board(floor):
 s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 730" font-family="DejaVu Sans, sans-serif" role="group" aria-label="{names[floor]} plan"><rect width="780" height="730" fill="#171633" rx="24"/>'
 for x,y in [(50,31),(260,62),(195,19),(355,39),(646,16),(691,60),(716,25),(309,27)]:
  s+=line(f'M{x-3} {y}h6 M{x} {y-3}v6','#ffdf9a',1.5)
 s+=disk(512,48,33,'#ffd384')
 for pts,c in [('M66 82L150 38L217 75L313 49L397 79L582 30L692 85','#40336d'),('M247 85L404 42L432 48L490 8L543 57L565 48L656 84','#8162ae'),('M489 8L456 64L423 83L602 85L541 56','#594584'),('M463 27L490 8L514 30L488 23L482 29L474 24','#ffe4d8')]:
  s+=line(pts,'none',0,c)
 s+=label(31,56,'N ↑     MOUNTAIN PARK',12,'#c8bee6',700,'start','letter-spacing="1.5"')
 s+='<rect x="30" y="80" width="720" height="552" fill="#27244b" stroke="#ada0cb" stroke-width="1.5" rx="10"/>'
 for x in range(90,750,60):s+=line(f'M{x} 80v552','#353158')
 for y in range(92,632,60):s+=line(f'M30 {y}h720','#353158')
 s+=line('M48 594Q20 236 77 132Q136 98 263 103L582 103Q730 106 729 231V539Q740 604 577 595H47','#504975',19)
 s+='<rect x="260.4" y="320" width="259.2" height="240" rx="8" fill="#161838" stroke="#a89ac3" stroke-dasharray="4 5"/>'
 for sign in [1,-1]:
  s+=line(f'M{390+sign*109} 560 Q{390+sign*139} 362 {390+sign*24} 338','#695593',21)
  s+=line(f'M{390+sign*109} 560 Q{390+sign*139} 362 {390+sign*24} 338','#b39bdb',1.4,'none','stroke-dasharray="4 6"')
 s+=line('M366 338h48','#9277bb',12)
 if floor=='S':
  s+=line('M275 526H96V314H512V480','#b1a1ff',3,'none','stroke-dasharray="11 8"')
  for width,c in [(19,'#175767'),(8,'#54cfc9'),(2,'#befff6')]:
   s+=line('M738 386 L654 350 Q583 327 511 332 Q464 348 390 346 L269 346 L163 350',c,width)
  s+=line('M56 212Q115 195 151 229T291 250L267 271L122 243L58 260Z','#64537c',3,'#3a3159')
  for x in range(111,186,16):
   s+=line(f'M{x} 337v-6a7 5 0 0 1 14 0v6Z','#ceb0fa',2,'#875ead')
  s+=line('M143 199L96 206L73 188L88 153L161 127L228 167L177 183L161 214Z','#876086',2,'#4d3960')
  s+=line('M78 536Q229 565 232 487L200 434Q127 359 60 410Z','#3e8a83',2,'#224959')
  s+=label(204,607,'Stage 03',11,'#d9fff2')
  s+=wall(-10.44,-9.99,18.2,20.6,'#ffbf9d','#ffbf9d')
  s+=label(236,394,'Snacks',11,'#ffbb94')
  s+=wall(-12.1,-7.25,7,12.4,'#e8938b','#54324a')
  for x in [-11.3,-7.9]:
   a,b=coord(x,9.7)
   s+=line(f'M{a} {b-21}v41','#edb48b',5)
  s+=label(336,291,'Parcel tubes',11,'#b6abe4')
  # Continuous band across the stream for carts and a separate western viewing pocket.
  s+=wall(-18.15,-16.75,22.85,24.35,'none','#514e70')
  s+=wall(-8.95,-7.65,22.85,24.5,'none','#514e70')
  s+=wall(-28.18,-22.85,23.07,24.27,'none','#514e70')
  for key,clr,style in [('promenade','#ffe79b',''),('direct','#ff94a4','stroke-dasharray="5 7"'),('lift','#c3b1ff','stroke-dasharray="2 6"')]:
   path='M'+'L'.join('%s %s'%coord(x,z) for x,z in routes[key]['points'])
   s+=line(path,clr,4.2,'none',f'class="walk" data-route="{key}" data-metres="{routes[key]["m"]:.2f}" '+style)
  for u,v,turn in [(250,444,180),(179,407,-90),(253,349,0),(290,412,90)]:
   s+=line('M-6 -6L5 0L-6 6Z','#ffe79b',2,'#ffe79b',f'class="walk" transform="translate({u} {v}) rotate({turn})"')
  for key in ['west','bypass']:
   path='M'+'L'.join('%s %s'%coord(x,z) for x,z in routes[key]['points'])
   s+=line(path,'#baf0de',3,'none','class="walk" stroke-dasharray="4 4"')
 else:
  tour='M145 290Q190 264 278 274H596Q680 273 679 343M154 320V570' if floor=='L' else 'M201 277Q245 271 278 274H598Q688 274 692 343M204 276V342Q204 352 215 368V391Q215 417 176 429V570'
  s+=line(tour+'Q164 602 263 593H564Q650 596 656 560','#8877ad',4,'none','class="walk" stroke-dasharray="3 10"')
  s+=label(390,459,'ATRIUM VOID',12,'#baa8da',700,'middle','letter-spacing="2"')
 for room in sorted({b['room'] for b in read('bays') if b['zone'][0]==floor}):
  members=[b for b in read('bays') if b['room']==room and b['zone'][0]==floor]
  ink='#'+zones[members[0]['zone']]['color']
  pts=[coord(b['proposed_x'],b['proposed_z']) for b in members]
  if len(pts)>1:
   x,y=coord(members[0]['room_x'],members[0]['room_z'])
   for a,b in pts:s+=line(f'M{a} {b}L{x} {y}',ink+'17',46)
 # Tidekeeper on the spring
 s+=line('M322 362h136v60H322Z','#7dd9e2',1.2,'#202845','stroke-dasharray="3 5"')
 s+=line('M384 417C409 402 354 402 387 380L403 383C368 402 425 399 392 417Z','#78fff5',1.5,'#12b7b8')
 s+=line('M373 385Q348 371 336 396Q349 389 366 404L377 391M399 398Q421 411 434 387Q416 398 404 390','#99f8ea',1.4,'#2398b6')
 s+=line('M366 384C359 356 406 350 415 371C428 395 374 409 366 384Z','#81e4ff',2,'#154ec3')
 for x,y in [(379,382),(406,374)]:s+=disk(x,y,6,'#ffc651','#ffefa5',1.4)+disk(x+2,y-2,2.1,'#fffde4')
 s+=line('M391 385q5 6 9 -2','#231740',2)
 s+=line('M362 358Q382 350 403 351L383 363Z','#ffcf78',1.6,'#9670b8')+crown(380,356,.39)
 s+=line('M422 385q12 14 23 -6Q433 383 422 385Z','#ffd89b',1.8,'#fa73c1')
 s+=label(390,307,'Tidekeeper',13,'#a7f5e9')
 s+=label(536,297,'Starfall',11,'#80f3df')
 for i in range(4):s+=line(f'M{504+5*i} 317v{14+4*(i%3)}','#8aefe4',3)
 if floor!='S':s+=label(390,531,'Spring promenade',13,'#a69ac1')
 if floor=='S':
  s+=line('M230 285L230 301L163 342','#91e9af',1.3,'none','stroke-dasharray="2 4"')
  s+=wall(-21.6,-18.9,22.5,24.65,'#bafd78','#4a883d')
  s+=disk(155,351,5,'#d0fa71')
  s+=label(596,157,'Flight deck',11,'#f5d581')
  s+=label(682,539,'S8 pits',11,'#ffd97e')
 if floor=='L':
  s+=label(177,247,'Co-op',11,'#baa6ff')
  s+=label(98,545,'Listening',11,'#baa6ff')
  s+=line('M36 97H66M36 97V151','#ff8fa7',7)
  s+=line('M157 149H49V113','#ff8fa7',2,'none','class="walk" stroke-dasharray="2 4"')
 if floor=='A':
  for key,ink in [('couture','#ffc6df'),('ridge','#93c68b')]:
   obj=routes[key]
   s+=wall(obj['minX'],obj['maxX'],obj['minZ'],obj['maxZ'],ink,ink)
  s+=label(190,381,'Couture',11,'#ffc6df')
  s+=label(653,128,'Quiet room',11,'#c9f9dd')
  for x in [288,339,444,501]:s+=crown(x,237,.63)
  s+=label(552,598,'Window walk',11,'#c9f9dd')
 # A dashed room is proposed. Show the open side at its real door.
 for a in read('amenities'):
  if a['floor']!=names[floor] or a['use']!='public':continue
  name=a['name']
  x,X,z,Z=[float(a[k]) for k in ['min_x','max_x','min_z','max_z']]
  cx,cy=coord((x+X)/2,(z+Z)/2)
  if 'ledge' in name or 'booth' in name:
   s+=line(f'M{cx-8} {cy-3}v6h16v-6m-14 6v4m12 0v-4','#ffce90',2.8)
   continue
  ink='#c0f4da' if a['status']=='built' else '#e4ccff'
  s+=wall(x,X,z,Z,ink,'#392e58',1.6,'stroke-dasharray="4 3"' if a['status']=='proposed' else '')
  u,v=coord(a['entry_x'],a['entry_z'])
  s+=line(f'M{u-9.6} {v}h19.2' if a['entry_side'] in ['north','south'] else f'M{u} {v-9.6}v19.2','#392e58',3)
  text='↕' if name=='Lantern Lift' else 'Q' if 'quiet' in name else 'WC'
  if text=='Q':s+=line(f'M{u+4} {v}H609V147L623 134','#c9f9dd',1.3)
  s+=label(cx,cy+4,text,14 if text!='WC' else 12,ink)
  if text=='↕':s+=label(cx if floor=='S' else cx+34,cy+32 if floor=='S' else cy+4,'Lift',11,ink)
 for pid,height,x,z,w,h in routes['portals']:
  if height=='SLA'.index(floor)*5.4:s+=marker(x,z,pid,'#ffdc9e')
 for k,item in zones.items():
  if floor!=k[0]:continue
  c='#'+item['color'];x,y=tags[k];name=item['name']
  s+=f'<g class="zone" data-key="{k}" tabindex="0" role="button" aria-label="{k} {name}"><title>{k} · {name}</title>'
  for b in read('bays'):
   if b['zone']!=k:continue
   a,d=coord(b['proposed_x'],b['proposed_z'])
   rotation=round(float(b['proposed_ry'])*180/math.pi)
   s+=f'<g class="bay" data-bay="{b["bay_id"]}" transform="translate({a} {d})"><title>{b["bay_id"]} · {html.escape(b["title"])}</title>'
   s+=f'<g transform="rotate({rotation})"><rect width="73.92" height="17" x="-36.96" y="-8.5" rx="4" fill="#221e42" stroke="{c}" stroke-width="1.3"/>'+line('M-31 6H31',c,3)+'</g>'
   s+=disk(0,0,10.5,'#201d39',c,1.3)+label(0,3.8,b['bay_id'],10.5,c)+'</g>'
  bw=max(83,len(name)*7.8+25)
  s+=f'<rect class="tag" x="{x-bw/2}" y="{y-19}" width="{bw}" height="39" rx="12" fill="#181636" stroke="{c}" stroke-width="1.6"/>'
  s+=label(x,y-4,k,10.5,c)+label(x,y+12,name,13)
  s+='</g>'
 if floor=='S':s+=label(392,655,'▲   PARK ENTRANCE',12,'#ffdf90')
 else:s+=label(390,656,'FRONT GLASS',11,'#c4b8df')
 s+=crown(83,629,.9)+crown(146,633,.63)+crown(676,629,1.08)+crown(732,631,.57)
 s+=line('M37 657v6h120v-6M97 657v6','#d1caec',2)+label(174,665,'10 m',11,'#cdc2e0','bold','start')
 s+=label(741,665,names[floor].upper()+'   /   '+{'S':'0','L':'+5.4','A':'+10.8'}[floor]+' m',12,'#cdc2e0',700,'end')
 s+=line('M32 679H748','#4c4766',1)
 s+=label(33,705,'01   Bay and serving edge  ·  P   Portal     ·     ↕   Lift  ·  WC   Family     ·     Q   Quiet     ·     Dashed room   Proposed',11,'#e0d8f7',500,'start')
 return s+'</svg>\n'
for f in names:(dest/(names[f].lower()+'.svg')).write_text(board(f))

def site():
 # A schematic of the south bend. Uniform 4 px per metre. The entrance is (376,130).
 def xy(x,z):return 376+4*x,130-4*z
 def box(x,X,z,Z,fill,edge='none'):
  a,b=xy(x,Z)
  return f'<rect x="{a}" y="{b}" width="{4*(X-x)}" height="{4*(Z-z)}" rx="2" fill="{fill}" stroke="{edge}"/>'
 s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 525" font-family="DejaVu Sans, sans-serif" role="img" aria-label="Southern orbit and crossing, four pixels per metre"><rect width="780" height="525" rx="22" fill="#171633"/>'
 s+=label(34,32,'PARK ARRIVAL    /    NORTH ↑',12,'#ffdb9b',700,'start')
 s+=label(746,32,'01    CROSSING   ·   02    LUNA   ·   03    SOUTH BEND',11,'#bfb7e6',600,'end')
 s+=line('M30 54H750V475H30Z','none',0,'#262948')
 for x in range(56,731,40):s+=line(f'M{x} 54V475','#373655',.7)
 for y in range(90,475,40):s+=line(f'M30 {y}H750','#373655',.7)
 for w,col in [(38,'#215569'),(18,'#308790'),(2,'#b6f2db')]:
  s+=line('M669 56L664 130Q661 245 656 266Q626 322 576 370L448 386L304 370L152 394L34 428',col,w)
 s+=box(-52,-30,0,18,'#392f57','#76648a')+box(-30,30,0,18,'#554776','#a797c9')
 s+=label(376,88,'Mountain store',16)+label(376,108,'P0  •  Entrance',11,'#ebddff')
 s+=label(212,94,'Crew',12,'#d5bee7')
 s+=box(-78,30,-31,0,'#464567')
 for z,first,count in [(-6.84,-76,6),(-24.55,-76,6),(-6.84,-48,4),(-6.84,-28,4),(-6.84,20,3),(-24.55,-48,11),(-24.55,8,6)]:
  for i in range(count):
   x=first+4*i
   s+=box(x-1.65,x+1.65,z-2.875,z+2.875,'#4c4a6b','#907c94')
 for x in [-6.7,-11]:s+=box(x-1.94,x+1.94,-10,-3.8,'#70476a','#ffbf72')
 for x in [-12,-19.8]:
  s+=line('M66 %sH493'%xy(0,x)[1],'#b7a6a2',2,'none','stroke-dasharray="5 7"')
 s+=box(-2.77,2.77,-31,0,'#2b757c','#ffda98')
 s+=label(166,198,'West tunnel   ←   arrivals',12,'#ffe5bf')
 s+=label(180,279,'Staff parking and customer rows',12,'#dddaff')
 s+=line('M265 269L253 244','#bba7ce',1.2)
 s+=label(300,124,'Pickup',11,'#ffdeab')
 s+=line('M296 127L330 144','#ffdeab',1)
 s+=box(-6,6,-41,-31,'#58446d','#ffda98')
 s+=box(-4.38,4.38,-39.68,-35.52,'#c44d77','#ffb076')
 s+=label(338,290,'Luna Line',12,'#f6e2ac',700,'end')
 s+=label(338,304,'Gondola',10,'#e0d4fe',500,'end')
 s+=line('M341 284L359 284','#f8bd8f',1.3)
 s+=label(445,278,'Look southeast',11,'#85ffe6',700,'start')
 s+=label(445,292,'1.50, −32.00',11,'#aedbd5',500,'start')
 s+=line('M382 258L430 273H440','#85ffe6',1.2)
 s+=disk(382,258,4,'#85ffe6','#162034',1.5)
 for i,(x,z) in enumerate([(39,7),(46,13),(54,9),(47,0),(55,-6),(46,-14),(53,-19),(52,-31),(44,-28),(50,-36)]):
  a,b=xy(x,z)
  s+=line(f'M{a-27} {b+18}l8 -38 26 -9 19 29 -9 22Z','#8c719f',1,['#684e89','#594176','#443461'][i%3])
 s+=label(572,158,'Starfall',13)+label(572,176,'cliffs',13)
 s+=line('M376 222.8L696 218','#ec8b99',1.6,'none','stroke-dasharray="4 5"')
 s+=line('M688 210l16 16M704 210l-16 16','#f48190',3)
 s+=label(700,241,'Hidden',11,'#ffb5bd')
 s+=line('M382 258L512 402','#ffdc9f',1.8,'none','stroke-dasharray="6 6"')
 s+=disk(512,402,72,'#502c5866','#9986ba',1.3)
 s+='<ellipse cx="512" cy="402" rx="28" ry="47.49" fill="none" stroke="#ffc47e" stroke-width="5" stroke-dasharray="69 12"/>'
 for i in range(5):
  t=i*math.pi/3
  s+=disk(512+28*math.sin(t),402-47.49*math.cos(t),4.5,'#ff86cd','#fff7ce')
 for x,z,v in [(0,-14.05,'01'),(0,-37.6,'02'),(34,-68,'03')]:
  a,b=xy(x,z);s+=disk(a,b,12,'#311f40','#ffdb9b',1.7)+label(a,b+4,v,11)
 s+=disk(433.6,285.2,4,'#ffbb58','#fcf4af',1.3)
 s+=line('M433.6 285.2L392 325H324','#ffcb8e',1.2)
 s+=label(319,329,'Flower moves 6 m east',11,'#ffd6a8',500,'end')
 s+=label(600,419,'Orbit  •  34, −68',14,'#ffe1b5',700,'start')
 s+=label(600,438,'18 m planting gap',11,'#d5c3e6',500,'start')
 s+=label(199,357,'Stream from the mountain',12,'#aae9df')
 s+=label(98,448,'Meadow',12,'#acd4b3')
 for a,b in [(90,337),(130,350),(160,330),(331,438),(415,433),(704,341),(728,371)]:
  s+=crown(a,b,.7)
 s+=line('M36 493v6h80v-6M76 493v6','#cbc0eb',2)+label(137,501,'20 m',11,'#e4d8ff')
 s+=label(748,501,'Schematic  ·  Facing south toward the orbit, turn back north to enter',11,'#e4d8ff',500,'end')
 return s+'</svg>\n'
(dest/'arrival.svg').write_text(site())
