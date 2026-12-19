// From docs/plans/park/atlas run node floors.mjs. All anchors use the park ledger.
import {loops,solids,route,walks} from './routes.mjs'
import {portals,rows} from '../sketch.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const pages=['station','loop','attic'], bays=rows('bays'), zones=rows('zones')
const ink='#0b1928',mint='#71e6ce',cream='#e7f3f3',gold='#ffcc80',grey='#9eb9c8'
const spec={
 S1:[-4.7,11.5,'A parcel ceiling joins the two tills.'],
 S2:[9,42,'Rollers fold paper into a game.'],
 S3:[-23.2,28.7,'Wet and dry wells share a key.'],
 S4:[-14.1,27.7,'Five blisters become a tunnel.'],
 S5:[-15,42,'A rock shutter hides the pilot.'],
 S6:[-25,4,'Crawl beneath a padded arch.'],
 S7:[24.3,18.7,'A water ribbon carries a racer.'],
 S8:[25,41.5,'A glider banks above the oval.'],
 S9:[0,26.8,'The spring frames a tiny boat.'],
 L1:[-21.8,41.2,'Turn in to wake the nested stage.'],
 L2:[-25,17.3,'Sound stays in listening shells.'],
 L3:[20.6,43,'A marble dives into the clock.'],
 L4:[0,2.8,'A brook threads the picnic tables.'],
 L5:[24.5,20,'Pose beneath a shadow parade.'],
 L6:[3.5,42.2,'Seven cases echo five arches.'],
 A1:[-25,19,'A pearl unfolds into wardrobes.'],
 A2:[-9.5,42.4,'A comb lights the puzzle locks.'],
 A3:[24,22,'Step inside a doll-sized room.'],
 A4:[10,42,'A canopy parts for the peak.']
}
const themes=[
 ['Station','Follow the water','The brass trail starts inside the door.'],
 ['Loop','Choose a performance','Start at the lift. Grin is a side trip.'],
 ['Attic','Find the little village','Start at the lift. Follow the thread west.']
]
const pt=n=>+n.toFixed(2), X=x=>pt(575+17*x), Y=z=>pt(890-17*z)
const t=(x,y,v,n=19,c=cream,w=500,a='start',attrs='')=>`<text x="${x}" y="${y}" font-size="${n}" font-weight="${w}" fill="${c}" text-anchor="${a}" ${attrs}>${v}</text>`
const box=(x,y,w,h,f,s='none',r=0,b=1,attrs='')=>`<rect x="${pt(x)}" y="${pt(y)}" width="${pt(w)}" height="${pt(h)}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${b}" ${attrs}/>`
const circle=(x,y,r,f,s='none',b=1)=>`<circle cx="${pt(x)}" cy="${pt(y)}" r="${pt(r)}" fill="${f}" stroke="${s}" stroke-width="${b}"/>`
const path=(d,c,w=1,f='none',a='')=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" ${a}/>`
const loc=(x,z,g,deg=0)=>`<g transform="translate(${X(x)} ${Y(z)}) rotate(${deg})">${g}</g>`
const line=(p,c,w,a='')=>path('M'+p.map(([x,z])=>X(x)+' '+Y(z)).join('L'),c,w,'none',a)
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const tag=(x,z,v,c,w=v.length*9+22,h=30,size=17)=>loc(x,z,box(-w/2,-h/2,w,h,ink,c,h/2,1.6)+t(0,6,v,size,c,700,'middle'))
const fill=(d,c)=>path(d,c,1.7,c,'fill-opacity=".11" stroke-opacity=".59"')
const bed=(x,z,rx,rz,c,deg=0)=>loc(x,z,`<ellipse rx="${rx*17}" ry="${rz*17}" fill="${c}" fill-opacity=".09" stroke="${c}" stroke-width="1.6"/>`,deg)
const petal=(x,z,l,c,deg)=>loc(x,z,rep(6,i=>`<g transform="rotate(${i*60})">`+fill(`M0 0q${-l*.5} ${-l*.63} 0 -${l}q${l*.49} ${l*.49} 0 ${l}Z`,c)+path('M0 0V-'+l,c,1)+'</g>')+circle(0,0,l*.17,ink,gold,2),deg)
const band=(d,c,n)=>path(d,c,n,'none','stroke-opacity=".17"')+path(d,c,1.5,'none','stroke-dasharray="4 6"')
const gear=(x,z,r,c)=>loc(x,z,circle(0,0,r,'none',c,4)+circle(0,0,r-8,'none',c)+circle(0,0,10,ink,c,3)+rep(24,i=>path('M0 -'+(r+6)+'v11',c,5,'none',`transform="rotate(${i*15})"`)) +rep(8,i=>path('M0 -10V-'+(r-8),c,2,'none',`transform="rotate(${i*45})"`)))
function scenery(k){
 let s=''
 if(k==='S'){
  // Basalt ledges sweep out of the rear wall. Shutter, scalloped blisters, water flume.
  s+=fill('M66 109H548L503 156L451 171L404 213L325 204L286 239L212 245L165 282L111 269L66 320Z','#edb169')
  s+=rep(4,i=>path(`M68 ${290-i*24}l47 -46 65 1 35 -42 81 -6 21 -26 74 4 35 -27`,'#d3a362',1,'none','stroke-opacity=".63"'))
  s+=gear(-24.1,41,38,gold)+rep(5,i=>loc(-21.84+1.32*i,24.87,box(-10,-16,20,31,'#412e57','#dfb3ff',9,2)+circle(0,0,5,ink,'#dfb3ff')))
  s+=bed(-20.3,23.5,1.6,1.1,'#9ae685')+rep(2,i=>circle(220+i*21,491,8,ink,'#9ae685',2))
  s+=rep(3,i=>bed(-24.7,8.6+i*3.8,4.1,3.4,mint,-26))
  s+=band('M107 811C150 849 258 826 253 755S109 665 137 585',mint,26)
  s+=fill('M612 109H899Q841 175 885 236Q843 288 771 248Q740 209 690 217Q639 232 612 109Z','#f2a4dc')
  s+=rep(5,i=>path(`M${633+i*35} 120q8 27 24 45t-8 48`,'#dda5de',3))
  s+=bed(23.8,34.1,5.3,9.2,gold,14)+bed(23.8,34.1,3.9,7.8,gold,14)
  s+=band('M923 791C796 729 1047 679 1009 556S806 543 835 457S1046 382 1043 261','#69daff',42)
  s+=path('M961 650l26 -13 -2 23Z',gold,2,ink)
  s+=rep(2,i=>loc(-11.3+i*3.4,8.8,box(-9,-52,18,103,'none','#ffad94',8,1.6,'stroke-dasharray="5 5"')+t(0,6,i+1,16,cream,700,'middle')))
  s+=band('M387 561V730Q372 763 308 765M401 735C460 743 480 845 552 843','#ffab82',12)
  s+=bed(0,20,5.65,2.5,mint)+rep(4,i=>bed(0,20,1.2+i*.63,1.2,mint,i*34))
  s+=rep(3,i=>petal(-4+i*4,3.2,30+i*3,mint,22))
 }
 if(k==='L'){
  s+=fill('M66 110H263V166Q219 184 214 231L135 250L111 206H66Z','#f584a6')
  s+=rep(2,i=>loc(-25,44,rep(9,j=>`<g transform="rotate(${j*18-72})">`+path('M-7 58L0 39L7 58Z','#ffc8bd',1.5,'#823f59')+'</g>'),i*180).replace('rotate(180)','scale(.68)'))
  s+=rep(4,i=>bed(-25.8,5+i*4.7,3.5,2.7,'#baabff',i*14))
  s+=band('M130 812Q279 767 173 658T152 534Q98 447 205 401','#baabff',20)
  s+=rep(7,i=>loc(-10.5+i*4.2,39,fill('M-32 37V-34Q-31 -83 0 -86Q32 -83 32 -34V37Z','#d9abff')))
  s+=gear(22.3,36,80,gold)+gear(26.8,29,40,gold)+gear(14.6,27,37,gold)
  s+=band('M954 273Q1037 324 1018 408T899 492Q814 538 857 664T1026 804','#7be5cd',37)
  s+=rep(5,i=>loc(26-i*.91,9+i*3.8,fill('M-39 -22L21 -35L47 2L-19 31Z','#90ebcb'),12))
  s+=band('M412 841Q492 797 565 844T747 841','#ffbf82',39)+rep(4,i=>bed(-6+i*3.8,1.2,1.5,.74,'#ffcb86'))
 }
 if(k==='A'){
  s+=band('M193 824C81 760 134 714 201 659S290 545 198 489S88 328 215 203','#ffb0df',32)
  s+=rep(6,i=>loc(-24.8,15.5,fill('M-44 0Q-32 -18 0 0Q-32 18 -44 0Z','#ffabdc'),i*60+20))
  s+=rep(16,i=>loc(-16+i*.99,36+4*Math.sin(i*.235),fill('M-7 -35L0 -42L7 -35V25L0 40L-7 25Z','#a4cfff'),i*3-21))
  s+=bed(-8,33.4,3.9,1.65,'#b9c6ff')
  s+=rep(5,i=>petal(2.7+i*5.5,41+2*Math.sin(i*2),55+i*2,'#acdf97',i*17))
  s+=path('M598 183Q686 216 772 167T1046 173',gold,3,'none','stroke-dasharray="6 5"')
  s+=rep(9,i=>loc(24+1.6*Math.sin(i*.85),7+i*2.69,fill('M-78 0Q-19 -38 83 0Q2 25 -78 0Z','#fae1a9'),i*8-26))
  s+=bed(18.6,14,4.2,4.4,'#ffe9b7')
 }
 return s
}
const detours=[
 [[0,1.6],[-9.6,13.68]],
 [[-24,32],[-27.1,43.4]],
 [[17.9,33.63],[14,36.12]]
]
const extras=[
 [[0,1.6],[6.35,9.47]],
 [[0,31.5],[0,27.1]],
 [[6.35,5],[24.45,5.8]]
]
const labels=[
 ['Express to tills','Lantern Lift'],
 ['Grin side trip','Boat overlook'],
 ['To bay 37','Window shortcut']
]
const arrow=(a,b,c,u=.55)=>loc(a[0]*(1-u)+b[0]*u,a[1]*(1-u)+b[1]*u,path('M-8 -6L6 0L-8 6',c,3.5),Math.atan2(a[1]-b[1],b[0]-a[0])*180/Math.PI)
function trail(p,c,dashed=false){
 return line(p,ink,8)+line(p,c,3.8,dashed?'stroke-dasharray="6 7"':'')+p.slice(1).map((b,i)=>Math.hypot(b[0]-p[i][0],b[1]-p[i][1])>5?arrow(p[i],b,c):'').join('')
}
const guide=[
 ['S',['A low arch hides the eyes until the','second step. At the spring, look up.']],
 ['L',['Line up the cradle on the guard with','the boat to see the seed come alive.']],
 ['A',['The underside is bare rock. Up here,','the roof becomes a village of lights.']]
]
const frame=(k,i)=>{
 let s='',y=5.4*i
 const Z=zones.filter(z=>z.zone.startsWith(k)).sort((a,b)=>a.zone.localeCompare(b.zone))
 const b=bays.filter(a=>a.zone.startsWith(k))
 const [title,desc,start]=themes[i]
 const alt=route(y,detours[i]),branch=route(y,extras[i])
 console.log(title,loops[i].m,alt.m,branch.m,b.length,'bays')
 s+=box(0,0,1600,1000,ink)+t(48,48,'MOUNTAIN PARK    /    '+k+'    +'+y.toFixed(2)+' m',17,mint,700,'start','letter-spacing="3"')+t(48,86,title+'   /   '+desc,32,cream,700)
 s+=t(1085,80,'60 × 46 m     /     5 m grid     /     N ↑',18,grey,600,'end')
 s+='<defs><clipPath id="foot"><rect x="65" y="108" width="1020" height="782"/></clipPath></defs>'
 s+='<g clip-path="url(#foot)">'+box(65,108,1020,782,'#102438')
 for(let x=-30;x<31;x+=5)s+=line([[x,0],[x,46]],'#264154',1)
 for(let z=0;z<46;z+=5)s+=line([[-30,z],[30,z]],'#264154',1)
 // The retained fixture mass is a backdrop. New canopies are elevated and carry no collision.
 s+='<g class="pads">'
 for(const a of solids.filter(o=>o.minY<y+1.8&&o.maxY>y+.01&&o.minX<30&&o.maxX>-30&&o.maxZ>0&&o.minZ<46)){
  if(['Tidekeeper','Rail','Ramp side','Ramp plinth'].includes(a.area))continue
  s+=box(X(a.minX),Y(a.maxZ),(a.maxX-a.minX)*17,(a.maxZ-a.minZ)*17,'#1f394d','#547081',1,.85)
 }
 s+='</g><g class="canopy">'+scenery(k)+'</g>'
 if(i)s+=box(X(-10.8),Y(26),367.2,340,'#081420','#647d96',3,2)+rep(3,j=>bed(0,20,4.8-j,2-j*.35,mint,j*8))
 s+='<g class="spiral" opacity="'+(i?1:.34)+'">'
 for(const dir of [-1,1]){
 const a=dir===-1?'1':'0'
 const g='M'+X(dir*9.05)+' 788V531.3A57.8 57.8 0 0 '+a+' '+X(dir*5.65)+' 473.5H'+X(dir*2)
 s+=path(g,'#918ec4',45.9)+path(g,'#302e53',42)+path(g,'#c6b7ff',1.7,'none','stroke-dasharray="6 6"')
 for(const z of [8,13,18])s+=arrow([9.05*dir,z],[9.05*dir,z+dir],'#d4cafe')
 }
 s+=box(541,Y(25.85),68,45.9,'#302e53','#918ec4',0,2)
 s+='</g>'
 if(i){
 s+=t(575,658,'OPEN TO',17,grey,600,'middle','letter-spacing="3"')+t(575,686,'THE SPRING',20,cream,700,'middle')
 s+=t(575,726,'2.70 m ramp',17,'#d2bbff',500,'middle')
 }
 s+=tag(0,20,i===2?'VILLAGE':i===1?'CRADLE':'SPRING',mint,126)
 for(const a of rows('amenities').filter(a=>a.floor===title&&a.use==='public'&&a.entry_x)){
  const [x,X1,z,Z1,xx,zz]=[a.min_x,a.max_x,a.min_z,a.max_z,a.entry_x,a.entry_z].map(Number)
  const c=a.status==='built'?mint:'#e2c9ff', v=['east','west'].includes(a.entry_side)
  s+=box(X(x),Y(Z1),17*(X1-x),17*(Z1-z),'#172336',c,2,2.2,a.status==='built'?'':'stroke-dasharray="6 3"')+loc(xx,zz,path(v?'M0 -13.6V13.6':'M-13.6 0H13.6','#172336',5))
  s+=t(X((x+X1)/2),Y((z+Z1)/2)+6,a.name==='Lantern Lift'?'↕':a.name.includes('quiet')?'Q':'WC',18,c,700,'middle')
 }
 s+='<g class="walks">'+trail(loops[i].points,gold)+trail(alt.points,'#f99cbc',true)+trail(branch.points,mint,true)
 if(!i)s+=trail([[-15.5,15.7],[-17.45,18.2],[-17.45,21.8],[-17.45,23.55],[-12.5,23.55],[-8.3,23.55],[-8.3,15.7]],'#dcb4ff',true)
 s+='</g>'
 if(k==='S')s+=line([[-10.2,18.2],[-10.2,20.6]],'#ffb888',8)+tag(-13,19.7,'C1','#ffb888')
 if(k==='A')s+=line([[-19.63,19.2],[-19.63,23.2]],'#ffb3d6',7.14)+tag(-14.6,21.2,'Couture','#ffb3d6',83,25,15)
 if(!i)s+=rep(2,j=>loc(-11.3+j*3.4,8.8,circle(0,0,12,ink,'#ffa179',1.5)+t(0,5,j+1,15,cream,700,'middle')))
 s+='<g class="families">'
 for(const a of b){
  const c='#'+Z.find(v=>v.zone===a.zone).color
  const g=box(-52.36,-10.5,104.72,21,ink,c,4,1.8)+path('M-46 -7H46',c,3.4)
  // A positive rotation in plan takes the north-facing shelf toward the east.
  s+='<g data-bay="'+a.bay_id+'" data-address="'+a.address+'"><title>'+a.title.replaceAll('&','&amp;')+' · address '+a.address+'</title>'+loc(+a.proposed_x,+a.proposed_z,g,Math.round(+a.proposed_ry*180/Math.PI))+loc(+a.proposed_x,+a.proposed_z,circle(0,0,15,ink,c,1.8)+t(0,5.7,a.bay_id,16,c,700,'middle'))+'</g>'
 }
 s+='</g>'
 for(const [id,level,x,z,w] of portals.filter(p=>p[1]===y)){
 const a=w*8.5
 s+=loc(x,z,path('M-'+a+' -6v12M'+a+' -6v12M-'+a+' 0H'+a,gold,2),id==='P4'?90:0)+tag(x,z,id,gold,35,23,14)
 }
 Z.forEach(({zone,color})=>{
  const [x,z]=spec[zone]
  s+='<g data-place="'+zone+'">'+tag(x,z,zone,'#'+color,48,34,19)+'</g>'
 })
 s+='</g>'+box(65,108,1020,782,'none','#adc5d1',0,2.6)
 for(const z of [0,10,20,30,40])s+=t(52,Y(z)+5,z,15,grey,500,'end')
 for(const x of [-30,-20,-10,0,10,20,30])s+=t(X(x),914,x,15,grey,500,'middle')
 s+=path('M1118 43V951','#3e596c',1.3)+t(1152,60,'DESTINATIONS   /   '+b.length+' BAYS',17,gold,700,'start','letter-spacing="2"')
 const spacing=[71,89,100][i]
 Z.forEach(({zone,name,color},j)=>{
  const a=109+j*spacing,c='#'+color
  s+='<g data-place="'+zone+'">'+t(1152,a,zone,21,c,700)+t(1197,a,name,23,cream,700)+t(1152,a+27,spec[zone][2],18,grey)+'</g>'
 })
 if(i){
 const a=115+spacing*Z.length
 s+=t(1152,a+13,'AT THE RAIL',16,mint,700,'start','letter-spacing="2"')+t(1152,a+45,guide[i][1][0],19)+t(1152,a+72,guide[i][1][1],19)
 if(i===2)s+=t(1152,641,'Near bay 37, leave 1.74 m between',19,grey)+t(1152,669,'the quiet room and the shopfront.',19,grey)
 }
 s+=path('M1152 738H1550','#3b5367')+t(1152,770,'WALKING ROUTES',17,gold,700,'start','letter-spacing="2"')+t(1152,801,start,18)
 ;[[gold,'Full circuit',loops[i].m],['#f99cbc',labels[i][0],alt.m],[mint,labels[i][1],branch.m]].forEach(([c,l,m],j)=>{
 const h=842+j*36
 s+=path('M1152 '+(h-6)+'h44',c,3,'none',j?'stroke-dasharray="6 6"':'')+t(1214,h,l,19,c,600)+t(1547,h,m.toFixed(2)+' m',19,cream,500,'end')
 })
 s+=t(65,953,'01   Family bay        P   Portal        ↕   Lift        WC   Family room        '+['C1   Snacks     ·     Lilac   Well loop','Violet   Ramp     ·     Pink   Optional show','Q   Quiet room     ·     Pink   Quiet room to 37'][i],17,cream,600)
 s+=t(65,979,'Thin outlines show overhead scenery. The bright edge faces the shopper. Distances follow the pedestrian planner.',16,grey)
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000" font-family="DejaVu Sans, sans-serif" stroke-linejoin="round" stroke-linecap="round"><title>${title} · ${desc}</title>${s}</svg>`
}
assert.equal(new Set(bays.map(b=>b.address)).size,47)
for(const [i,k] of [...'SLA'].entries())writeFileSync(new URL(pages[i]+'.svg',import.meta.url),frame(k,i)+'\n')

// Front elevation with a common scale for package faces, deck heights and pitch.
function post(){
 const pink='#ff9bb6', blue='#aabffe', scale=.394
 const x=u=>Math.round(75+u*scale),y=v=>Math.round(862-v*scale)
 const samples={'04':['Fanfold',131,250],'05':['Cratercake',116,218],'14':['Glimmerglass',141,230],'15':['Bonk!',132,240],'19':['Whistlemint',140,164],'20':['Knotpop',142,225]}
 const goods=rows('checkout').slice(0,20)
 let s=box(0,0,1600,1000,ink)+t(50,52,'STATION    /    S1     +0.00 m',18,mint,700,'start','letter-spacing="3"')+t(50,102,'Twenty makers, two tills',42,cream,700)+t(1550,96,'STAR POST     /     C1',19,gold,700,'end','letter-spacing="3"')
 s+=path('M50 127H1550M1062 157V940','#3c576e',2)
 for(let i=0;i<2;i++){
  const u=i*1200
  s+=t(x(u+600),178,i?'B    /    Sweets and chews':'A    /    Bakery and crunch',22,cream,700,'middle')
  s+=path(`M${x(u)} 201v14m0 -7h472m0 -7v14`,grey,1.5)
  s+=box(x(u+600)-58,194,116,27,ink)+t(x(u+600),214,'1,200 mm',18,grey,500,'middle')
  s+=box(x(u),y(1610),1200*scale,770*scale,'#11283b','#536c7c',4,2)
  for(const d of [0,1180])s+=box(x(u+d),y(1610),7.8,315,'#59717c')
  for(const h of [840,1200,1610])s+=box(x(u),y(h),473,9,'#74909c')
 }
 for(const a of goods){
  const n=+a.slot,ss=samples[a.slot],c=ss?pink:[mint,blue,gold][n%3],u=n>10?1200:0
  const cx=x(u+(+a.center_mm)),base=y(a.fixture.includes('upper')?1200:840)
  const w=scale*(ss?ss[1]:a.width_mm),h=scale*(ss?ss[2]:a.height_mm)
  const top=base-h
  assert.ok(w<scale*a.pitch_mm)
  s+='<g><title>'+(ss?ss[0]:a.product)+'</title>'
  s+=box(cx-w/2,top,w,h,c,c,n%3===0?9:3,2,'fill-opacity=".23"')
  if(h>51){
   s+=path(`M${cx-w/2+3} ${top+7}h${w-6}M${cx-w/2+3} ${base-6}h${w-6}`,c,2)
   s+=circle(cx,base-h/2,15,ink,c,1.5)
  }
  s+=t(cx,base-h/2+6,a.slot,17,c,700,'middle')+'</g>'
 }
 s+=box(75,559,946,32,'#253e50')+t(88,581,'840 mm lower deck     /     1,200 mm upper deck     /     Pink numbers are non-stock samples',18,cream)
 goods.forEach((a,j)=>{
  const cx=75+238*Math.floor(j/5),cy=641+36*(j%5),sample=samples[a.slot]
  s+=t(cx,cy,a.slot,18,sample?pink:mint,700)+t(cx+35,cy,sample?sample[0]:a.product.replace('Void Snacks · Rings','Void Rings'),18,cream)
 })
 s+=path('M75 818H1018','#496376')+t(75,863,'One facing per maker',25,gold,700)
 s+=t(75,901,'Use a tray below A for the two extra Void shapes. Return drinks to the cold cases.',21)+t(75,933,'Keep frozen treats in a separate chest. All six samples share a free stamp hunt.',21)
 s+=t(1100,179,'Feed the queues',26,mint,700)+t(1100,212,'Plan detail   /   north up   /   metres',18,grey)
 const px=a=>pt(1116+(a+13)*49),pz=a=>pt(253+(21-a)*34)
 const map=(arr,c)=>path('M'+arr.map(([a,b])=>px(a)+' '+pz(b)).join('L'),c,4)
 s+=box(1096,236,458,480,'#102438')
 for(let i=0;i<13;i++)s+=path('M1100 '+pz(21-i)+'h449','#274359')
 s+=box(px(-10.44),pz(20.60),22,82,gold)+t(1194,313,'C1',19,gold,700,'end')
 s+=box(px(-5.65),pz(20.75),24.5,51,mint)+t(1536,337,'Seat',17,mint,600,'end')
 s+=map([[-9.15,21],[-9.15,15.69],[-11.90,15.69],[-11.90,12.02],[-11.3,8.8]],gold)
 s+=map([[-7.65,21],[-7.65,18.10],[-7.9,16.5],[-7.9,8.8]],mint)
 s+=path('M1107 '+pz(15.69)+'H1540',pink,4,'none','stroke-dasharray="8 6"')
 s+=t(1529,pz(15.69)-11,'Crossing',18,pink,700,'end')
 for(const [side,c] of [[-1,gold],[1,mint]]){
  for(let j=0;j<3;j++){
   const u=px(side===1?-7.9:-11.3-j*.28),v=pz(8.8+j*1.8)
   s+=box(u-20,v-25,40,50,ink,c,7,2.2)+t(u,v+7,j+1,18,c,700,'middle')
  }
 }
 s+=box(px(-10.7),pz(9.45),107.8,44,ink,grey,6,2)+t(px(-9.6),pz(8.8)+7,'TILLS',19,cream,700,'middle')
 s+=t(1100,756,'01   Express',20,gold,700)+t(1310,756,'02   Family',20,mint,700)
 s+=t(1100,797,'Hold three carts per lane, reader',20)+t(1100,828,'included. Move one at a time past C1.',20)+t(1100,873,'Stop both lines for pedestrians.',20,cream,700)+t(1100,931,'Schematic turns. See tills.md for radii.',17,grey)
 return '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000" font-family="DejaVu Sans, sans-serif"><title>Star Post · C1</title>'+s+'</svg>\n'
}
writeFileSync(new URL('post.svg',import.meta.url),post())
