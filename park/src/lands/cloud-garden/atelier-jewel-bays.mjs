// Tiara bands on the Calyx boxes, six velvet bays of busts and mirrors, and the arched dress-up alcoves on the north run.
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import {aroundCircle,eachPairAround} from '../../core/lists.mjs'

const PI=Math.PI
export function buildJewelBays(kit){
 const {tau,cream,shine,gold,bronze,plum,berry,deepPlum,royal,emerald,rose,opal,tri,quad,box,bead,rod,fan,strip,circle,base,drop,star,star8,stanchion,vial,ringBox,front,wall,floor}=kit
 // Tiara bands wrap around each of the three Calyx presentation boxes.
 // The rear boxes stay open to view and all three nameplates stay in place.
 const tones=[['#ff712c','#ffb326','#fff58c'],['#139797','#21e2de','#afffee'],['#8738cf','#d87fff','#ffc4ef']]
 for(let k=0;k<3;k++){
  const z=30.11-k*.46,[deep,c,light]=tones[k]
  base(39.247,.958,z,.132,.194,.016,deepPlum,bronze)
  base(39.247,.974,z,.124,.185,.058,'#d49b88','#fff4d8')
  const wrap=(a,h)=>[39.338-.216*cos(a),1.032+h+.027*(1-cos(a)),z-.179*sin(a)]
  for(let j=0;j<12;j++){
   const a=-PI/2+j*PI/12,b=a+PI/12
   const h=i=>.062+.106*Math.abs(cos(i*PI/4))
   quad(wrap(a,0),wrap(b,0),wrap(b,.036),wrap(a,.036),bronze,gold,cream,gold)
   quad(wrap(a,.036),wrap(b,.036),wrap(b,h(j+1)),wrap(a,h(j)),deep,c,light,c)
   quad(wrap(a,h(j)),wrap(b,h(j+1)),wrap(b,h(j+1)+.023),wrap(a,h(j)+.023),bronze,gold,cream,gold)
   if(!(j%4)){
    const u=wrap(a,h(j)+.028)
    drop(...u,.029,.052,[c,light,shine,opal[k*2],cream,c])
   }
   if(j%2===1){
    const u=wrap((a+b)/2,.02)
    bead(u[0]-.008,u[1],u[2],.011,.011,.011,j===5?shine:light)
   }
  }
  // Dramatic triple-spire crystal crown peak (central prism flanked by angled twin crystal shards)
  drop(39.146,1.182,z,.042,.162,[c,light,deep,gold,cream,c],.088)
  drop(39.131,1.192,z,.046,.138,[deep,light,c,cream,shine,c],.064)
  for(const s of [-1,1])drop(39.142,1.148,z+s*.082,.026,.094,[light,shine,c,opal[(k+2)%6],cream,deep],.036)
  star(wall(39.088,1.235,z+.012),.04,4,shine)
 }
 // Accent jewels and brass counter fascia moldings strictly clear of bay nameplates.
 for(const z of [28.99,30.31,30.5,31.8,32,33.3])star(wall(39.079,.51,z),.072)
 box(39.091,.803,31.15,.024,.04,4.5,gold)
 box(39.093,.764,31.15,.016,.04,4.5,plum)
 box(39.091,.22,31.15,.018,.024,4.5,gold)

 // Faceted plum busts, glowing spotlights, arched gold niche frames, brass stanchions,
 // luxury necklaces, miniature shelf ring boxes/vials, and 2 gold-framed vanity mirrors across 6 velvet bays.
 for(let i=0;i<6;i++){
  const z=29.265+i*.751,x=39.685,p=wall(39.874,1.641,z)
  const [deep,c,light]=tones[i%3]
  const corners=[p(-.36,-.39),p(.36,-.39),p(.36,.37),p(-.36,.37)]
  eachPairAround(corners,(a,b)=>tri(a,b,p(0,.22),deepPlum,'#602255','#f0a4b8'))
  // arched gold niche molding framing the top of each velvet bay
  const arch=aroundCircle(9,a=>{const t=a/tau-.5;return p(t*.66,.26+.095*cos(t*PI),.012)})
  for(let k=0;k<8;k++){
   const a=arch[k],b=arch[k+1]
   quad(a,b,[b[0],b[1]+.018,b[2]],[a[0],a[1]+.018,a[2]],bronze,gold,cream,gold)
  }
  box(x,1.312,z,.42,.052,.74,gold)
  box(39.82,1.644,z-.368,.13,.739,.017,gold)
  // sculpted mini brass divider stanchion on the front lip of each bay partition
  stanchion(39.50,1.338,1.98,z-.368,.011)
  box(x,2.015,z,.406,.035,.742,bronze)
  // warm glowing brass showcase spotlight puck
  base(x,1.968,z,.084,.084,.032,cream,gold)
  bead(x,1.958,z,.054,.014,.054,shine)
  base(x,1.339,z,.124,.19,.052,'#935684','#ffd3be')
  const contour=(r,h)=>circle(x,h,z,r*.57,r,8)
  const rings=[[.128,1.389],[.165,1.572],[.23,1.732],[.13,1.831],[.113,1.902]]
  for(let j=1;j<rings.length;j++){
   const A=contour(...rings[j-1]),B=contour(...rings[j])
   eachPairAround(A,(a,b,n)=>quad(a,b,B[(n+1)%8],B[n],plum,'#461735',n===4?'#ad5288':'#66284f','#883566'))
  }
  fan([x,1.902,z],contour(.113,1.902),'#62214e','#d989af')
  // Beaded pearl & gold necklace + second delicate chain on alternate busts + faceted pendant
  for(let t=-8;t<=8;t++){
   const u=t/8
   bead(x-.138+.069*u*u,1.635+.168*u*u,z+u*.176,.017,.021,.019,t%2?gold:light)
   if(i%2===0&&Math.abs(t)<=5)bead(x-.145+.06*u*u,1.585+.145*u*u,z+u*.138,.012,.014,.012,cream)
  }
  drop(x-.149,1.558,z,.044,.114,[deep,c,light,shine,light,gold],.078)
  star(wall(x-.2,1.565,z),.028,4,shine)
  // Tiny readable shelf story flanking each bust: alternating mini velvet ring boxes & crystal vials
  if(i%2===0){
   ringBox(39.62,1.338,z+.245,.046,-PI/2,i===0?berry:royal,i===2?emerald:rose,true)
   vial(39.64,1.338,z-.235,.105,light,c)
  }else{
   vial(39.63,1.338,z+.235,.115,c,shine)
   if(i===5)ringBox(39.63,1.338,z-.24,.044,-PI/2,plum,opal[i%6],false)
  }
 }
 // Symmetric closing brass stanchion on the north edge of bay 5
 stanchion(39.50,1.338,1.98,33.388,.011)
 // Two ornate gold-framed oval tabletop vanity mirrors perched cleanly in bays 1 and 3 (clear of stanchions & busts).
 for(const mz of [29.77,31.27]){
  base(39.63,1.338,mz,.058,.075,.024,bronze,gold)
  rod([39.63,1.36,mz],[39.63,1.43,mz],.01,gold)
  const mp=(a,b,v=0)=>[39.62-v,1.56+b,mz+a]
  const mo=aroundCircle(16,a=>mp(.086*cos(a),.122*sin(a),0)),mi=aroundCircle(16,a=>mp(.068*cos(a),.104*sin(a),.006))
  strip(mo,mi,gold,cream)
  eachPairAround(mi,(a,b,k)=>tri(mp(0,0,.008),a,b,k%3===0?shine:k%2?opal[0]:opal[2],k%2?'#d6f8ff':'#e8d4ff',shine))
  star((u,v,d=0)=>mp(.02+u,.045+v,.012+d),.032,4,shine)
 }
 // Upper JEWELRY sign gold bevel trim rails & flanking stars (clear of JEWELRY lettering).
 for(const y of [2.04,2.54])box(39.88,y,31.15,.03,.026,4.52,gold)
 for(const s of [-1,1])star8(wall(39.856,2.29,31.15+s*1.62),.108,gold)

 // Three gothic-arched dress-up alcoves and jeweled wardrobe boxes on the north stock run.
 // Pointed spire finials, inner gold arch trim, corner velvet drapery swags, warm halos & grounded mannequins.
 const cape=[['#ff675c','#ffba94','#9f3159'],['#42d5c2','#c3ffd0','#1f6385'],['#9780fa','#e1dbff','#584097']]
 for(let j=0;j<3;j++){
  const x=36.1+j*.96,[c,l,d]=cape[j]
  const outline=[[-.465,.16],[-.465,2.172],[-.324,2.406],[0,2.66],[.324,2.406],[.465,2.172],[.465,.16]]
  const P=(a,b,v=0)=>[x+a,b,34.026-v]
  const points=outline.map(([a,b])=>P(a,b))
  eachPairAround(points,(a,b)=>{tri(a,b,P(0,1.608,.002),deepPlum,'#5c2452','#c4769e');rod(a,b,.022,gold)})
  // Inner gold gothic arch border & finial spire crowning the pointed apex
  const innerArch=[[-.395,2.14],[-.268,2.35],[0,2.565],[.268,2.35],[.395,2.14]].map(([a,b])=>P(a,b,.018))
  for(let k=0;k<4;k++)rod(innerArch[k],innerArch[k+1],.011,cream)
  drop(x,2.74,34.01,.045,.095,[gold,cream,shine,gold,bronze,cream])
  // Deep velvet corner drapery swags tucked under the arch shoulders
  for(const s of [-1,1]){
   tri(P(s*.455,2.17,.012),P(s*.18,2.44,.012),P(s*.455,1.88,.026),deepPlum,berry,plum)
   rod(P(s*.18,2.44,.018),P(s*.455,1.88,.03),.008,gold)
  }
  for(const y of [.17,.51,.877,2.135])box(x,y,34,.919,.034,.076,gold)
  // 4 jeweled ribbon-wrapped wardrobe boxes per alcove (12 total)
  for(const y of [.344,.695])for(const s of [-1,1]){
   const X=x+s*.218
   box(X,y,33.99,.389,.296,.072,d)
   quad([X-.18,y-.13,33.95],[X+.18,y-.13,33.95],[X+.18,y+.13,33.95],[X-.18,y+.13,33.95],d,c,l,c)
   // crossed horizontal + vertical gold satin ribbons, tiny bow loops & faceted clasp gem
   box(X,y+.028,33.943,.38,.022,.015,gold)
   box(X,y,33.943,.022,.28,.015,gold)
   for(const b of [-1,1])tri([X,y+.032,33.934],[X+b*.062,y+.068,33.93],[X+b*.054,y+.012,33.93],gold,cream,gold)
   star(front(X,y+.028,33.924),.058,4,cream)
  }
  star8(front(x,2.322,34.012),.162,gold)
  // Grounded miniature gold-trimmed velvet plinth + sculpted fairy mannequin
  base(x,.893,33.92,.145,.085,.036,deepPlum,gold)
  rod(P(0,.91,.084),P(0,1.85,.084),.024,gold)
  bead(x,1.86,33.915,.166,.184,.112,l)
  // Sculpted pointed fairy ears + tiny crystal tiara + eyes with white catchlights
  for(const s of [-1,1]){
   tri([x+s*.13,1.87,33.92],[x+s*.255,1.93,33.93],[x+s*.14,1.815,33.92],l,c,cream)
   ctx.put('stone',x+s*.064,floor+1.856,33.826,.045,.067,.019,plum,0,0,-.53*s,true)
   bead(x+s*.054,1.872,33.808,.012,.014,.008,shine)
  }
  drop(x,2.035,33.885,.034,.055,[c,shine,l,gold,cream,c])
  for(let k=0;k<2;k++)for(let n=-3;n<=3;n++){
   const w=1-k*.24,b=n*.104*w,h=1.024+Math.abs(n)*.064+k*.215
   const a=P(0,1.686,.134),B=P(b-.07,h+.147,.142+.066*k),C=P(b,h,.178+.066*k),D=P(b+.071,h+.147,.142+.066*k)
   tri(a,B,C,l,d,c);tri(a,C,D,cream,l,c)
   // delicate gold scalloped hem piping on outer petal tips
   rod(B,C,.005,gold);rod(C,D,.005,gold)
  }
  drop(x,1.665,33.844,.056,.09,[c,shine,l,opal[j*2],cream,gold])
 }
}
