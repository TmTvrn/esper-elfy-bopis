// Art Room (#45) seat: art-jewelry. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Plume Shard pin spinner (Products #38), in the Opal Atelier jewelry section (A1, level 2) with the Calyx Orbit demo and the jewelry
// counter (art-jewelry2.mjs). Moved here from the L6 release-glass end (15.1, 6, 53.3) by Steven's "one jewelry section" call, then
// (atelier seat) tucked inside A1 as the south bookend of the jewelry counter, on its own lit pad at (39.4, 28.3).
// Plume Shard language, read from #38: a black card, a fine silver triangle, an overlapping fan of iridescent
// teal vanes, one tall pale opal vane, silver rivets and a single contrasting jewel. Every pin below reuses those parts.
import * as T from 'three'
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import {turnY,turnZ,turnX} from '../../core/quaternions.mjs'
import {aroundCircle,eachPairAround} from '../../core/lists.mjs'
const PI=Math.PI
const ink='#14131b',card='#1c1b26',silver='#d2d9df',steel='#8a95a1',opal='#f6e6cf',shadow='#0c0b12'
// Four colourways. Each keeps the teal-to-green family of the card and takes one contrasting jewel.
const WAYS=[
 {back:'#0b4a50',mid:'#127a74',front:'#26a07a',tip:'#3dc4a8',jewel:'#e0308f'},
 {back:'#16385e',mid:'#235c94',front:'#2f86b4',tip:'#4db6d0',jewel:'#f2a93b'},
 {back:'#0d4a3c',mid:'#18805b',front:'#37ad6e',tip:'#8fd98a',jewel:'#ff7a59'},
 {back:'#2c2a66',mid:'#3f58a0',front:'#2b9a96',tip:'#53cdb4',jewel:'#8ff0c8'}
]
export default function build(){
 const {put,sign,group}=ctx
 group('jewelry2')   // spinner now stands in the Opal Atelier, level 2
 const Y0=12.08                              // level 2 floor finish
 atelier(Y0)
 
 
 
 // A face frame: origin plan (cx,cz) at floor height fy, outward normal at heading th (0 = east, anticlockwise to north).
 // Local u runs left-to-right as seen from outside, h is height above fy, v is out of the face.
 function frame(cx,fy,cz,th){
  const ry=th+PI/2,tx=-sin(th),tz=cos(th),nx=cos(th),nz=sin(th)
  const at=(u,h,v)=>[cx+u*tx+v*nx,fy+h,cz+u*tz+v*nz]
  // part(kind, centre u,h,v, half-extents or size w,h,d, colour, roll in face plane, tilt about local x, lit, local yaw)
  const part=(k,u,h,v,w,hh,d,c,roll=0,tilt=0,lit=false,yaw=0)=>{
   const [X,Y,Z]=at(u,h,v)
   // Use the shared low-poly kit for the tiny enamel parts on the four-sided spinner.
   if(k==='seed'&&Math.max(w,hh,d)<.09)k=Math.max(w,hh,d)<.014?'stone':'round'
   if(!roll&&!tilt&&!yaw)put(k,X,Y,Z,w,hh,d,c,0,ry,0,lit)
   else put(k,X,Y,Z,w,hh,d,c,turnY(ry+yaw).multiply(turnZ(roll)).multiply(turnX(tilt)),0,0,lit)
  }
  return {at,part,ry}
 }

 // ---- Pin vocabulary -------------------------------------------------------------------------------------
 // Pins are drawn in a face frame f at (u,h), s = pin height in metres, vCard = front surface of the backing card.
 // Every pin sits on a crisp physical standoff post (shadow gap) + slim metallic backing rim proud of its backing card,
 // with strictly monotonic intra-pin layer depths so no vane, bevel or jewel can merge flat or z-fight.
 const pinGap=s=>Math.max(.011,s*.068)
 function standoff(f,u,h,vCard,gap,r){
  f.part('post',u,h,vCard+.0015,r*1.35,.003,r*1.35,steel,0,PI/2)         // slim clutch washer on backing card
  f.part('post',u,h,vCard+gap*.5,r,gap,r,shadow,0,PI/2)                  // dark standoff post creating physical shadow gap
 }
 function vane(f,u,h,v,s,len,wid,a,c,d=.017){   // one low-relief ellipsoid vane hanging along angle a from straight down
  const dx=sin(a)*len/2,dy=-cos(a)*len/2
  f.part('seed',u+s*dx,h+s*dy,v,s*wid,s*len/2,s*d,c,a)
 }
 const rivet=(f,u,h,v,s)=>f.part('seed',u,h,v,s,s,s*.75,silver)
 // The jewel is a flat lit triangle in a crisp silver bezel, the one contrasting colour on the pin.
 function jewel(f,u,h,v,s,c){
  f.part('tri',u,h-s*.09,v,s*.21,s*.18,s*.028,silver)
  f.part('tri',u,h-s*.075,v+s*.02,s*.14,s*.12,s*.02,c,0,0,true)
 }
 // 1. Fan pin: #38 in miniature. Three tiers of vanes cascade from a top jewel with one tall opal vane.
 function fan(f,u,h,vCard,s,w){
  const gap=pinGap(s),v=vCard+gap,px=u,py=h+s*.42
  standoff(f,u,h+s*.08,vCard,gap,s*.085)
  // metallic bevel rim framing the outer fan silhouette behind the enamel vanes
  f.part('half',px,py-s*.04,v,s*.92,s*.46,s*.014,silver,PI)
  for(const [a,l,wd] of [[84,.60,.115],[66,.74,.125],[0,1.03,.145]])for(const sg of (a?[-1,1]:[1]))vane(f,px,py,v+s*.004,s,l,wd,sg*a*PI/180,silver,.011)
  for(const [a,l,wd,c] of [[84,.56,.1,w.back],[66,.7,.115,w.mid]])for(const sg of [-1,1])vane(f,px,py,v+s*.022,s,l,wd,sg*a*PI/180,c,.016)
  for(const sg of [-1,1])vane(f,px,py,v+s*.038,s,.84,.12,sg*46*PI/180,w.mid,.016)
  for(const sg of [-1,1])vane(f,px,py,v+s*.054,s,.9,.125,sg*24*PI/180,w.front,.016)
  vane(f,px,py,v+s*.070,s,1,.13,0,opal,.017)
  vane(f,px,py,v+s*.086,s,.72,.07,0,w.tip,.014)
  rivet(f,px,py-s*.18,v+s*.100,s*.03);rivet(f,px-s*.14,py-s*.1,v+s*.090,s*.025);rivet(f,px+s*.14,py-s*.1,v+s*.090,s*.025)
  jewel(f,px,py+s*.06,v+s*.096,s,w.jewel)
 }
 // 2. Quill pin: one tall opal vane on a silver shaft, with a teal tip and two small base vanes.
 function quill(f,u,h,vCard,s,w){
  const gap=pinGap(s),v=vCard+gap
  standoff(f,u,h,vCard,gap,s*.065)
  // slim silver metallic backing silhouette proud of the card
  f.part('seed',u,h,v,s*.175,s*.53,s*.014,silver)
  vane(f,u-s*.17,h-s*.3,v+s*.002,s,.48,.082,-.5,silver,.011)
  vane(f,u+s*.17,h-s*.3,v+s*.002,s,.48,.082,.5,silver,.011)
  vane(f,u-s*.17,h-s*.3,v+s*.022,s,.45,.07,-.5,w.mid,.016)
  vane(f,u+s*.17,h-s*.3,v+s*.022,s,.45,.07,.5,w.mid,.016)
  f.part('seed',u,h,v+s*.036,s*.15,s*.5,s*.02,opal)
  f.part('seed',u,h+s*.3,v+s*.056,s*.1,s*.2,s*.016,w.tip)
  f.part('box',u,h,v+s*.072,s*.02,s*1.04,s*.014,silver)
  jewel(f,u,h+s*.45,v+s*.080,s*.8,w.jewel)
 }
 // 3. Triangle pin: the fine silver triangle of the card as a frame round a single teal vane.
 function tri(f,u,h,vCard,s,w){
  const gap=pinGap(s),v=vCard+gap,a=.4608
  standoff(f,u,h-s*.04,vCard,gap,s*.075)
  // brushed steel bevel plate + proud silver triangle frame
  f.part('tri',u,h-s*.41,v,s*.93,s*.87,s*.012,steel)
  f.part('tri',u,h-s*.38,v+s*.009,s*.82,s*.76,s*.008,ink)
  vane(f,u,h+s*.2,v+s*.024,s,.58,.11,0,w.mid,.015)
  vane(f,u,h+s*.2,v+s*.040,s,.43,.06,0,w.tip,.013)
  f.part('seed',u,h-s*.12,v+s*.052,s*.05,s*.19,s*.014,opal)
  f.part('box',u,h-s*.4,v+s*.028,s*.9,s*.028,s*.024,silver)
  f.part('box',u-s*.21,h+s*.02,v+s*.028,s*.028,s*.95,s*.024,silver,-a)
  f.part('box',u+s*.21,h+s*.02,v+s*.028,s*.028,s*.95,s*.024,silver,a)
  jewel(f,u,h+s*.44,v+s*.054,s*.8,w.jewel)
 }
 // 4. Orbit pin: a sculpted silver crescent and bead with three vanes hanging from it (no cutout puck).
 function orbit(f,u,h,vCard,s,w){
  const gap=pinGap(s),v=vCard+gap,cy=h+s*.17,R=s*.27
  standoff(f,u-s*.04,h+s*.02,vCard,gap,s*.065)
  // true 3D crescent built from 11 overlapping tapered metallic segments (open toward upper-right bead)
  for(let m=0;m<11;m++){
   const t=m/10*2-1,ang=(220+t*110)*PI/180,c=cos(t*PI/2),thick=.018+.052*c,seg=.068+.042*c
   const cx=u+R*cos(ang),ch=cy+R*sin(ang)
   f.part('seed',cx,ch,v+s*.006,s*(thick+.012),s*(seg+.01),s*.012,steel,ang)
   f.part('seed',cx,ch,v+s*.024,s*thick,s*seg,s*.018,silver,ang)
  }
  f.part('seed',u+s*.22,cy+s*.18,v+s*.010,s*.06,s*.06,s*.012,steel)
  f.part('seed',u+s*.22,cy+s*.18,v+s*.026,s*.048,s*.048,s*.02,silver)
  for(const a of [-.34,.34]){
   vane(f,u+s*(-.05+a*.25),h-s*.05,v+s*.006,s,.47-Math.abs(a)*.25,.082,a,silver,.01)
   vane(f,u+s*(-.05+a*.25),h-s*.05,v+s*.024,s,.44-Math.abs(a)*.25,.07,a,w.mid,.015)
  }
  vane(f,u-s*.05,h-s*.05,v+s*.014,s,.50,.085,0,silver,.011)
  vane(f,u-s*.05,h-s*.05,v+s*.040,s,.47,.072,0,w.front,.016)
  rivet(f,u-s*.05,h-s*.08,v+s*.060,s*.032)
 }
 // 5. Wing pin: a wide spread of vanes, the open position of the reversible clasp.
 function wing(f,u,h,vCard,s,w){
  const gap=pinGap(s),v=vCard+gap,py=h+s*.12
  standoff(f,u,h+s*.02,vCard,gap,s*.075)
  for(const sg of [-1,1])vane(f,u,py,v+s*.004,s,.60,.095,sg*76*PI/180,silver,.011)
  for(const sg of [-1,1])vane(f,u,py,v+s*.020,s,.56,.075,sg*80*PI/180,w.back,.015)
  for(const sg of [-1,1])vane(f,u,py,v+s*.036,s,.54,.08,sg*62*PI/180,w.mid,.015)
  for(const sg of [-1,1])vane(f,u,py,v+s*.052,s,.48,.08,sg*44*PI/180,w.front,.015)
  vane(f,u,py,v+s*.068,s,.46,.1,0,opal,.017)
  rivet(f,u-s*.28,py-s*.2,v+s*.058,s*.026);rivet(f,u+s*.28,py-s*.2,v+s*.058,s*.026)
  jewel(f,u,py+s*.04,v+s*.084,s,w.jewel)
 }
 // 6. Clasp pin: an inverted silver fan plate hanging three vanes, the jewel set above.
 function clasp(f,u,h,vCard,s,w){
  const gap=pinGap(s),v=vCard+gap
  standoff(f,u,h+s*.1,vCard,gap,s*.075)
  f.part('half',u,h+s*.28,v,s*.68,s*.37,s*.014,steel,PI)
  for(const [a,l] of [[-.45,.52],[0,.68],[.45,.52]])vane(f,u+s*a*.25,h+s*.2,v+s*.004,s,l+.03,.112,a,silver,.01)
  for(const [a,l] of [[-.45,.5],[.45,.5]])vane(f,u+s*a*.25,h+s*.2,v+s*.022,s,l,.1,a,w.mid,.015)
  vane(f,u,h+s*.2,v+s*.038,s,.66,.1,0,w.front,.016)
  f.part('half',u,h+s*.28,v+s*.054,s*.62,s*.34,s*.026,silver,PI)
  for(const k of [-1,0,1])rivet(f,u+s*k*.16,h+s*.22,v+s*.074,s*.028)
  jewel(f,u,h+s*.34,v+s*.078,s*1.05,w.jewel)
 }
 const PINS=[fan,quill,tri,orbit,wing,clasp]

 // ---- The spinner ----------------------------------------------------------------------------------------
 // Stands at the south end of the jewelry counter (x 39.1..40, z 28.9..33.4), centre (39.4, 28.3), footprint about x 38.85..39.95,
 // z 27.75..28.85, on a lit round pad (art-jewelry2.mjs). 1.3 m of aisle to the knit-rail island end (x 37.5), 0.2 m to the end of the
 // A1/E run (z 27.5, so the two read as one wall), and the cards stay inside the open east edge (x 40).
 const CX=39.4,CZ=28.3,TH0=PI+.35
 const base=frame(CX,Y0,CZ,0)
 // Tapered pedestal grounded on level 2 floor (Y0 = 12.08): flared foot -> tapered waist column -> inverted capital flare -> turntable collar
 base.part('post',0,.035,0,.42,.07,.42,ink)                         // grounded anchor base (y = 12.08..12.15, through 0.058 m pad)
 base.part('band',0,.064,0,.422,.422,.422,silver,0,PI/2)            // slim silver foot trim ring seated above the pad
 base.part('flute',0,.145,0,.41,.16,.41,ink)                        // flared tapered foot skirt (r 0.41 -> 0.254)
 base.part('flute',0,.240,0,.27,.034,.27,silver)                    // stepped silver collar bevel (r 0.27 -> 0.167)
 base.part('flute',0,.355,0,.175,.20,.175,ink)                      // gracefully tapered waist column (r 0.175 -> 0.109)
 base.part('band',0,.355,0,.146,.146,.146,silver,0,PI/2)            // slim silver waist ring
 base.part('flute',0,.490,0,.20,.075,.20,steel,0,PI)                // inverted lower capital flare (r 0.124 -> 0.20)
 base.part('flute',0,.550,0,.335,.052,.335,steel,0,PI)              // inverted upper turntable flare (r 0.208 -> 0.335)
 base.part('band',0,.572,0,.338,.338,.338,silver,0,PI/2)            // turntable bearing rim
 base.part('post',0,.578,0,.33,.016,.33,ink)                        // carousel deck plate supporting the four faces at CY = 0.58
 // Tapered central mast segments through the carousel core
 base.part('flute',0,.91,0,.052,.68,.052,silver)
 base.part('post',0,1.25,0,.055,.04,.055,steel)
 base.part('flute',0,1.59,0,.048,.66,.048,silver)
 // Four card faces round the mast, rotated by 20 degrees so no face looks straight at the glass
 const CW=.5,CH=1.32,CY=.58,ROWS=5,D=.255,VBOARD=D+.013,VCARD=.284
 for(let k=0;k<4;k++){
  const th=TH0+k*PI/2,w=WAYS[k],f=frame(CX,Y0,CZ,th)
  // tapered radial spider arms tying each face back to the central mast
  for(const ah of [CY+.06,CY+CH/2,CY+CH-.06])f.part('flute',0,ah,.135,.016,.21,.016,steel,0,PI/2)
  // slim corner stanchion with tapered silver end collars joining adjacent faces cleanly
  const cf=frame(CX,Y0,CZ,th+PI/4)
  cf.part('post',0,CY+CH/2,.362,.014,CH,.014,steel)
  cf.part('flute',0,CY+.025,.362,.022,.05,.022,silver)
  cf.part('flute',0,CY+CH-.025,.362,.022,.05,.022,silver,0,PI)
  // main dark display panel (obsidian slate so individual pin backing cards read crisply in front)
  f.part('box',0,CY+CH/2,D,CW,CH,.026,ink)
  // silver keyline frame and a lit jade header strip so the card reads at a distance
  for(const s of [-1,1])f.part('box',s*(CW/2-.008),CY+CH/2,VBOARD+.005,.014,CH-.02,.01,silver)
  f.part('box',0,CY+.012,VBOARD+.005,CW-.02,.014,.01,silver)
  f.part('box',0,CY+CH-.012,VBOARD+.005,CW-.02,.014,.01,silver)
  f.part('box',0,CY+CH-.048,VBOARD+.006,CW-.07,.022,.008,w.tip,0,0,true)
  // five rows of two pins: angled gallery card ledges with tapered corbel brackets, tapered peg hooks, and individual backing cards
  for(let i=0;i<ROWS;i++){
   const hy=CY+.172+i*.238,ly=hy-.096
   // crisp angled card ledge tilted back slightly + bright silver front retaining lip
   f.part('box',0,ly,VBOARD+.017,CW-.06,.008,.034,steel,0,-.14)
   f.part('box',0,ly+.004,VBOARD+.035,CW-.056,.011,.005,silver)
   // repeated tapered corbel brackets supporting the ends of each ledge
   for(const sg of [-1,1]){
    f.part('saw',sg*(CW/2-.058),ly-.004,VBOARD+.015,.030,.026,.007,steel,PI,0,false,-PI/2)
    f.part('seed',sg*(CW/2-.03),ly+.004,VBOARD+.035,.006,.006,.006,silver)
   }
   for(let j=0;j<2;j++){
    const u=j?.12:-.12
    // individual Plume Shard backing card proud of the display board (10 mm physical shadow gap behind card)
    f.part('box',u,hy+.0015,VCARD-.003,.194,.191,.006,card)
    f.part('box',u,hy-.080,VCARD+.001,.176,.004,.003,silver)             // hairline metallic foot accent visible above ledge lip
    // tapered peg hook with wall escutcheon, card grommet, and spherical finial tip
    f.part('post',u,hy+.089,VBOARD+.0015,.009,.003,.009,steel,0,PI/2)
    f.part('flute',u,hy+.089,VBOARD+.015,.0055,.029,.0055,silver,0,PI/2)
    f.part('seed',u,hy+.089,VBOARD+.031,.0055,.0055,.0055,silver)
    f.part('post',u,hy+.089,VCARD+.0015,.0085,.003,.0085,silver,0,PI/2)
    // enamel pin on physical standoff + metallic bevel rim proud of its backing card
    PINS[(i*2+j+k*3)%6](f,u,hy-.006,VCARD,.152,w)
   }
  }
 }
 // Tapered crown capital, finial stem and the #38 hero card: framed black card on brushed silver stepped foot, silver triangle, full fan
 const top=frame(CX,Y0,CZ,0)
 top.part('post',0,1.908,0,.33,.018,.33,ink)                         // crown seating plate flush on card tops (1.90)
 top.part('band',0,1.917,0,.338,.338,.338,silver,0,PI/2)
 top.part('flute',0,1.945,0,.325,.056,.325,steel)                    // tapered crown cap (r 0.325 -> 0.202)
 top.part('flute',0,1.984,0,.195,.026,.195,silver)                   // tapered silver step collar (r 0.195 -> 0.121)
 top.part('flute',0,2.012,0,.115,.034,.115,steel)                    // tapered finial neck stem (r 0.115 -> 0.071)
 top.part('flute',0,2.036,0,.115,.022,.115,silver,0,PI)              // inverted collar flaring into hero card foot
 for(const face of [0,1]){
  const f=frame(CX,Y0,CZ,TH0+PI*face),HCARD=.018
  if(!face){
   // stepped brushed silver foot with tapered end finials + card slot channel (drawn once to avoid duplicate coplanar faces)
   f.part('box',0,2.054,0,.72,.018,.15,steel)
   f.part('box',0,2.071,0,.695,.018,.10,silver)
   f.part('box',0,2.082,0,.688,.008,.048,ink)
   for(const sg of [-1,1])f.part('flute',sg*.372,2.060,0,.014,.028,.014,silver,-sg*PI/2)
   // single hero card body + slim metallic perimeter trim
   f.part('box',0,2.53,0,.68,.9,.036,card)
   for(const sg of [-1,1])f.part('box',sg*.344,2.53,0,.01,.908,.04,silver)
   f.part('box',0,2.984,0,.698,.01,.04,silver)
  }
  // fine silver triangle cleanly proud of the hero card, with the full fan mounted on physical standoff proud of the triangle
  f.part('box',0,2.22,HCARD+.006,.54,.014,.008,silver)
  for(const sg of [-1,1])f.part('box',sg*.13,2.57,HCARD+.006,.014,.7467,.008,silver,sg*.3555)
  fan(f,0,2.60,HCARD,.48,WAYS[0])
  // subtle faceted opal corner glints on the hero card outer corners (clear of triangle, fan and nameplate)
  for(const sg of [-1,1]){
   f.part('tri',sg*.295,2.925,HCARD+.006,.042,.042,.008,silver)
   f.part('tri',sg*.295,2.930,HCARD+.011,.026,.026,.007,WAYS[0].tip,0,0,true)
  }
  if(!face){
   f.part('box',0,2.14,HCARD+.004,.516,.112,.006,silver)             // silver nameplate bezel
   sign('Plume Shard',...f.at(0,2.14,HCARD+.009),.5,.1,'#14131b',f.ry,'#d2d9df')
  }
 }
 // faceted crystal collar glints around the tapered crown cap
 for(let k=0;k<8;k++){
  const a=k*PI/4+TH0,r=.255
  top.part('stone',r*cos(a),1.955,r*sin(a),.016,.024,.016,k%2?opal:WAYS[k%4].tip,0,0,true,a)
 }
}

// The pick face and the court share one opaque, vertex-painted batch. Coordinates
// are plan metres relative to the finished floor. Folds and stone cuts have
// discontinuous colours at their ridges, with softer gradients inside a facet.
function atelier(floor){
 const xyz=[],rgb=[],colors=new Map(),tau=2*PI
 const cream='#fff4cd',shine='#fffdf7',gold='#ffbd50',bronze='#a95024',plum='#391638',berry='#8c2554'
 const deepPlum='#270d36',royal='#4f2278',emerald='#28c882',rose='#ff79b8',cyan='#54f5ff'
 const opal=['#7bf9ff','#74b4ff','#b896ff','#ff98e2','#ffca98','#fffcc1']
 const paints=['#cf3986','#ff6585','#ff972a','#42dabb','#14abd3','#8882ff','#c953ec','#fe61b3','#f07940','#922ece']
 const point=(p,c)=>{
  if(!colors.has(c))colors.set(c,new T.Color(c))
  const k=colors.get(c)
  xyz.push(p[0],p[1],-p[2]);rgb.push(k.r,k.g,k.b)
 }
 const tri=(a,b,c,A,B=A,C=A)=>{point(a,A);point(b,B);point(c,C)}
 const quad=(a,b,c,d,A,B=A,C=A,D=A)=>{tri(a,b,c,A,B,C);tri(a,c,d,A,C,D)}
 const box=(x,y,z,w,h,d,col)=>ctx.box(x,floor+y,z,w,h,d,col)
 const bead=(x,y,z,r,h,d,col)=>ctx.put('stone',x,floor+y,z,r,h,d,col,0,0,0,true)
 const rod=(a,b,r,c)=>ctx.beam([a[0],floor+a[1],a[2]],[b[0],floor+b[1],b[2]],r,c)
 
 
 function fan(o,pts,col,rim=col){
  eachPairAround(pts,(a,b)=>tri(o,a,b,col,rim,rim))
 }
 function strip(a,b,c,d=c){
  eachPairAround(a,(p,q,i)=>quad(p,q,b[(i+1)%a.length],b[i],c,c,d,d))
 }
 const circle=(x,y,z,r,d,n=16)=>aroundCircle(n,a=>[x+r*cos(a),y,z+d*sin(a)])
 function base(x,y,z,r,d,h,col,rim=cream){
  const bottom=circle(x,y,z,r,d),top=circle(x,y+h,z,r*.96,d*.96)
  strip(bottom,top,col,rim);fan([x,y+h,z],top,col,rim)
 }
 // Cut bicone with off-axis pavilion highlights. Also used as the faceted
 // enamel in the small blister packs and as the crown's central prism.
 function drop(x,y,z,r,h,c=opal,d=r){
  eachPairAround(aroundCircle(6,a=>[x+r*cos(a),y,z+d*sin(a)]),(a,b,k)=>{
   tri(a,b,[x,y+h,z],c[k],c[(k+1)%6],shine)
   tri(a,b,[x,y-h,z],c[(k+3)%6],c[k],k%2?cream:opal[1])
  })
 }
 function star(p,r,n=4,col=gold){
  const rim=aroundCircle(2*n,(a,k)=>p(sin(a)*r*(k%2?.36:1),cos(a)*r*(k%2?.36:1),0))
  eachPairAround(rim,(a,b,i)=>tri(p(0,0,.008),a,b,i%2?col:cream,col,i%2?bronze:shine))
 }
 // 8-point celestial starburst for court rug focal orbits and hero sign medallions.
 function star8(p,r,col=gold){
  const rim=aroundCircle(16,(a,k)=>p(sin(a)*r*(k%2?.26:k%4===0?1:.62),cos(a)*r*(k%2?.26:k%4===0?1:.62),0))
  eachPairAround(rim,(a,b,i)=>tri(p(0,0,.006),a,b,i%2?col:shine,cream,i%2?bronze:col))
 }
 // Sculpted tapered brass display stanchion reusing existing instanced pools (0 extra draw calls).
 function stanchion(x,y0,y1,z,r=.014){
  const foot=.018,neck=.022,h=Math.max(.02,y1-y0-foot-neck)
  ctx.put('post',x,floor+y0+foot/2,z,r*1.45,foot,r*1.45,bronze)
  ctx.put('flute',x,floor+y0+foot+h/2,z,r,h,r,gold)
  ctx.put('flute',x,floor+y1-neck/2,z,r*1.12,neck,r*1.12,bronze,0,0,PI)
  ctx.put('stone',x,floor+y1+.01,z,r*.95,r*1.15,r*.95,cream,0,0,0,true)
 }
 // Tiny faceted crystal charm vial with tapered gold neck collar and jewel stopper.
 function vial(x,y,z,s,c1,c2=opal[0]){
  const b0=circle(x,y,z,s*.34,s*.34,6),b1=circle(x,y+s*.42,z,s*.42,s*.42,6),b2=circle(x,y+s*.66,z,s*.18,s*.18,6)
  strip(b0,b1,plum,c1);strip(b1,b2,c1,c2)
  base(x,y+s*.66,z,s*.22,s*.22,s*.12,bronze,gold)
  drop(x,y+s*.92,z,s*.19,s*.19,[c2,shine,c1,cream,c2,gold])
 }
 // Miniature beveled velvet ring box (open or closed) with gold clasp and sparkling gem ring.
 function ringBox(x,y,z,s,yaw,body,gemCol,open=true){
  const cy=cos(yaw),sy=sin(yaw)
  const at=(u,h,v)=>[x+u*cy-v*sy,y+h,z+u*sy+v*cy]
  const rect=(h,w,d)=>[at(-w,h,-d),at(w,h,-d),at(w,h,d),at(-w,h,d)]
  strip(rect(0,s,s),rect(s*.52,s*.96,s*.96),deepPlum,body)
  strip(rect(s*.52,s*.96,s*.96),rect(s*.56,s*.99,s*.99),bronze,gold)
  fan(at(0,s*.55,0),rect(s*.55,s*.82,s*.82),cream,'#f2dfb8')
  quad(at(-s*.18,s*.42,-s*1.01),at(s*.18,s*.42,-s*1.01),at(s*.14,s*.58,-s*1.02),at(-s*.14,s*.58,-s*1.02),bronze,gold,cream,gold)
  if(open){
   const lid=(u,b,t)=>at(u,s*.56+b*cos(.35)-t*sin(.35),s*.96-b*sin(.35)-t*cos(.35))
   const o=[lid(-s*.96,0,0),lid(s*.96,0,0),lid(s*.96,s*1.75,0),lid(-s*.96,s*1.75,0)]
   const n=[lid(-s*.84,s*.14,s*.11),lid(s*.84,s*.14,s*.11),lid(s*.84,s*1.6,s*.11),lid(-s*.84,s*1.6,s*.11)]
   quad(...o,deepPlum,body,gold,bronze);quad(...n,cream,'#ffe8cf',shine,cream)
   // miniature gold ring band + faceted gem perched inside velvet slit
   const rp=(a,b,v=0)=>at(a,s*.82+b,v)
   const ro=aroundCircle(10,a=>rp(s*.36*cos(a),s*.36*sin(a),0)),ri=aroundCircle(10,a=>rp(s*.24*cos(a),s*.24*sin(a),0))
   strip(ro,ri,gold,cream)
   drop(...at(0,s*1.18,0),s*.26,s*.24,[gemCol,shine,gemCol,cream,opal[0],gemCol])
  }else{
   strip(rect(s*.56,s*.99,s*.99),rect(s*.88,s*.9,s*.9),body,gold)
   fan(at(0,s*.9,0),rect(s*.88,s*.9,s*.9),body,cream)
   star((u,v,d)=>at(u,s*.91+d,v),s*.46,4,gold)
  }
 }
 const front=(x,y,z)=>(a,b,v=0)=>[x+a,y+b,z-v]
 const wall=(x,y,z)=>(a,b,v=0)=>[x-v,y+b,z-a]
 function hoop(p,r,b,w,angle=0,n=18){
  const loop=(a,k)=>p(r*cos(a)*k*cos(angle)-b*sin(a)*k*sin(angle),r*cos(a)*k*sin(angle)+b*sin(a)*k*cos(angle),-.051*sin(a))
  const outer=aroundCircle(n,a=>loop(a,1)),inner=aroundCircle(n,a=>loop(a,1-w/r))
  strip(outer,inner,gold,cream)
 }
 // Ten individual planets: each card gets its own ring tilt, surface pattern and companions (cheap flat beads, stars, one extra hoop).
 const RING_TILT=[.46,-.5,.9,.18,-.95,.62,-.22,1.25,-.72,.05]
 function planet(x,y,z,r,col,k=0){
  const p=front(x,y,z)
  const rim=aroundCircle(12,a=>p(r*cos(a),r*sin(a)))
  eachPairAround(rim,(a,b,i)=>tri(a,b,p(-.24*r,.34*r,.044),i<6?col:plum,i%2?col:shine,i===3?shine:col))
  star(front(x-.34*r,y+.38*r,z-.046),r*.22,4,shine)
  const zf=z-.05,band=(dy,c,w=.012)=>bead(x,y+dy*r,zf,r*Math.sqrt(Math.max(.04,1-dy*dy))*.9,w,.006,c)
  const dot=(a,b,rr,c)=>bead(x+a*r,y+b*r,zf-.004,rr,rr,.006,c)
  const ang=RING_TILT[k%10]
  if(k!==3&&k!==9)hoop(p,r*1.56,r*.64,.028,ang)
  const sp=paints[(k+5)%10],sp2=paints[(k+7)%10]
  if(k===0){band(.12,plum);band(-.3,cream,.01);bead(x+r*1.28,y+r*.52,z-.04,.019,.019,.016,cream)}
  else if(k===1){bead(x+r*1.3,y+r*.4,z-.04,.02,.02,.016,cream);bead(x-r*1.18,y-r*.5,z-.04,.014,.014,.012,sp);dot(.28,-.28,.018,plum)}
  else if(k===2){dot(.3,.1,.03,plum);dot(-.2,-.3,.022,plum);dot(.15,-.5,.016,plum);bead(x+r*1.3,y-r*.3,z-.04,.017,.017,.014,cream)}
  else if(k===3){hoop(p,r*1.6,r*.4,.026,.12);hoop(p,r*1.32,r*.34,.02,-.5);star(front(x+r*1.45,y+r*.55,z-.045),.03,4,shine)}
  else if(k===4){for(let j=0;j<4;j++){const a=1.2+j*1.5;star(front(x+r*1.45*cos(a),y+r*1.2*sin(a),z-.045),.02+.005*j,4,j%2?shine:sp)}}
  else if(k===5){bead(x+r*.45,y+r*.35,zf-.01,r*.34,r*.34,.006,sp);bead(x+r*.55,y+r*.4,zf-.016,r*.3,r*.3,.006,col);bead(x-r*1.3,y-r*.6,z-.04,.018,.018,.014,cream)}
  else if(k===6){band(.42,sp,.016);band(.05,cream,.01);band(-.32,sp2,.016);bead(x+r*1.25,y-r*.55,z-.04,.018,.018,.014,cream)}
  else if(k===7){star(front(x+r*1.5,y+r*.7,z-.045),.04,4,gold);star(front(x-r*1.4,y-r*.6,z-.045),.028,4,sp);dot(-.1,-.1,.026,sp2)}
  else if(k===8){for(let j=0;j<3;j++)bead(x+r*(1.3-j*.2)*cos(.4+j*2.2),y+r*(.8)*sin(.4+j*2.2),z-.04,.017,.017,.014,[cream,sp,sp2][j]);band(-.12,sp,.014)}
  else {hoop(p,r*1.8,r*.5,.024,.9);hoop(p,r*1.45,r*.42,.02,.9);dot(0,.1,.05,cream);dot(0,.1,.025,sp);bead(x-r*1.3,y+r*.7,z-.04,.016,.016,.014,cream)}
  star(front(x-.32*r,y+.66*r,z-.034),r*.27)
 }

 // Knit rail, south face. The shallow lip at 1.3 m retains the original
 // hanging tab positions. Hooks, cards and pins fit behind the fascia.
 const left=32.38,right=37.5,m=(left+right)/2,L=right-left
 box(m,.79,28.835,L,1.3,.19,berry)
 quad([left,.21,28.736],[right,.21,28.736],[right,1.4,28.736],[left,1.4,28.736],plum,'#5b1033','#b3375b','#78143f')
 box(m,.115,28.767,L,.23,.42,plum)
 box(m,1.451,28.69,L,.302,.272,berry)
 box(m,1.392,28.555,L-.08,.127,.005,'#54132e')
 box(m,1.605,28.997,L,.014,.88,'#bc437c')
 // beveled champagne-gold countertop front edge highlight
 quad([left,1.612,28.555],[right,1.612,28.555],[right,1.612,28.64],[left,1.612,28.64],gold,cream,'#e07fa8','#c44e85')
 for(const y of [.2,1.322,1.574]){
  box(m,y,28.659,L,.064,.21,bronze)
  quad([left,y-.019,28.552],[right,y-.019,28.552],[right,y+.026,28.552],[left,y+.026,28.552],bronze,gold,cream,gold)
  box(m,y+.028,28.557,L,.009,.012,cream)
  box(right-.017,y,29,.04,.064,.9,gold)
 }
 // inner gold keyline framing the pin card recess
 for(const y of [.268,1.258])quad([left+.1,y-.008,28.732],[right-.1,y-.008,28.732],[right-.1,y+.008,28.732],[left+.1,y+.008,28.732],bronze,gold,cream,gold)
 for(const x of [left+.038,right-.038]){
  box(x,.89,28.647,.072,1.38,.19,gold)
  box(x,.06,28.586,.102,.12,.082,bronze)
  box(x,.085,28.582,.084,.11,.072,gold)
  for(const y of [.2,1.55]){
   drop(x,y,28.544,.062,.124,[gold,bronze,gold,bronze,cream,gold],.01)
   drop(x,y,28.534,.048,.094,opal,.012)
   star(front(x,y,28.522),.036,4,shine)
  }
 }
 // Gem set east return panel (strictly <= x 37.52, preserving 1.35 m east aisle).
 quad([37.503,.24,28.59],[37.503,.24,29.41],[37.503,1.53,29.41],[37.503,1.53,28.59],plum,berry,'#b84b77','#701039')
 quad([37.506,.31,28.66],[37.506,.31,29.34],[37.506,1.46,29.34],[37.506,1.46,28.66],deepPlum,'#61183c','#9a295d','#461130')
 for(const z of [28.62,29.38])box(37.505,.88,z,.014,1.32,.024,gold)
 for(const y of [.28,1.49])box(37.505,y,29,.014,.024,.78,gold)
 for(const z of [28.69,29.31])for(const y of [.35,1.42])drop(37.509,y,z,.008,.044,[gold,cream,bronze,gold,cream,gold],.034)
 drop(37.507,.88,29,.01,.29,[gold,bronze,cream,gold,bronze,cream],.17)
 drop(37.511,.88,29,.014,.23,opal,.13)
 star((a,b,v=0)=>[37.516+v,.88+b,29+a],.105,4,shine)
 box(37.506,.065,28.64,.024,.12,.14,gold)

 // 20 hanging jewel-toned blister pin cards (10 x 2).
 const mascots=['#ff5e8c','#2cc7ba','#ffca28','#b876ff','#ff7bb8']
 for(let i=0;i<10;i++){
  const x=m+(i-4.5)*.489
  star(front(x,1.446,28.549),.06)
  for(let row=0;row<2;row++){
   const y=1.041-row*.54,c=paints[(i+row*3)%10]
   const corners=[[-.18,.228],[.18,.228],[.215,.19],[.215,-.19],[.18,-.228],[-.18,-.228],[-.215,-.19],[-.215,.19]]
   const plate=(z,s=1,dx=0,dy=0)=>corners.map(([a,b])=>[x+dx+a*s,y+dy+b*s,z])
   const face=plate(28.651),inner=plate(28.644,.95),trim=plate(28.641,.89)
   fan([x,y,28.732],plate(28.732,1.02,.02,-.036),'#48112b')
   strip(plate(28.674),face,plum,c);strip(face,inner,c,cream)
   fan([x,y+.08,28.644],inner,c,c)
   strip(inner,trim,cream,c)
   const Y=y+.167
   box(x,Y,28.641,.117,.032,.006,plum)
   rod([x,Y,28.76],[x,Y,28.591],.016,gold)
   rod([x,Y,28.591],[x-.026,Y+.057,28.571],.017,gold)
   for(const a of [-1,1])star(front(x+.152*a,y+.118*a,28.637),.034,4,cream)
   const pin=paints[(i+2)%10],h=y-.04
   fan([x,h-.03,28.639],aroundCircle(8,a=>[x+.132*cos(a),h-.03+.122*sin(a),28.639]),plum,'#772554')
   if(!row)planet(x,h,28.618,.125,pin,i)
   else if(i<5){
    // Cute 3-eyed axolotl/alien mascot enamel pins with layered frill gills, rosy cheeks, eye catchlights & gold crown spark
    const mc=mascots[i]
    for(const side of [-1,1])for(let k=0;k<3;k++){
     tri([x,h,28.628],[x+.192*side,h+.088-k*.068,28.617],[x+.074*side,h-.062-k*.03,28.61],mc,cream,shine)
     tri([x+.03*side,h+.005,28.624],[x+.15*side,h+.062-k*.062,28.613],[x+.07*side,h-.042-k*.028,28.609],rose,mc,cream)
    }
    bead(x,h,28.603,.142,.118,.034,mc)
    // each critter has its own eye count and head gear (3 eyes, 2 big, cyclops, 4 eyes, 3 + spots)
    const eyes=[[-1,0,1],[-.8,.8],[0],[-1.5,-.5,.5,1.5],[-1,0,1]][i],eb=[.033,.044,.062,.026,.033][i]
    for(const j of eyes){
     const ex=x+(i===3?.04:.064)*j*(i===1?1.2:1),ey=h+.04-.029*Math.abs(j)*(i===3?.4:1)
     bead(ex,ey,28.57,eb,eb*1.27,.01,cream)
     bead(ex+.004,ey,28.563,eb*.6,eb*.82,.008,plum)
     bead(ex-.008,ey+.012,28.556,.008,.009,.005,shine)
    }
    if(i===1)for(const sd of [-1,1]){rod([x+sd*.05,h+.1,28.6],[x+sd*.1,h+.2,28.59],.008,gold);bead(x+sd*.1,h+.205,28.588,.017,.017,.012,i%2?cyan:rose)}
    if(i===2)for(const sd of [-1,1])tri([x+sd*.03,h+.1,28.6],[x+sd*.09,h+.1,28.6],[x+sd*.08,h+.21,28.585],cream,gold,shine)
    if(i===3){for(const sd of [-1,1])for(const t of [0,1])tri([x+sd*(.08+t*.05),h+.08-t*.01,28.6],[x+sd*(.12+t*.05),h+.08-t*.01,28.6],[x+sd*(.12+t*.05),h+.17-t*.02,28.588],cyan,shine,cream)}
    if(i===4){for(const [a,b] of [[-.07,.06],[.08,-.01],[.02,.095],[-.09,-.04]])bead(x+a,h+b-.02,28.585,.011,.011,.008,cream)}
    for(const s of [-1,1])bead(x+s*.092,h-.032,28.568,.024,.014,.007,'#ff94bd')
    star(front(x,h+.118,28.562),.034,4,gold)
    tri([x-.029,h-.037,28.564],[x+.025,h-.037,28.564],[x,h-.072,28.559],plum,plum,cream)
   }else if(i<8){
    // Faceted crystal crown pins with sculpted curved gold band, gem studs & rainbow opal spires
    // three different crowns: 5-spire, tall 3-spire with jewels, and a 7-point tiara
    const nS=i===5?2:i===6?1:3,sw=i===6?.1:i===7?.044:.064
    for(let k=-nS;k<=nS;k++)drop(x+k*sw,h-.008,28.597,i===7?.03:.042,(i===6?.2-.05*Math.abs(k):.168)-(i===5?.035:i===7?.02:.0)*Math.abs(k),i===6?opal.slice().reverse():opal,.025)
    if(i===6)for(const k of [-1,0,1])bead(x+k*.1,h+.19-.05*Math.abs(k),28.575,.017,.017,.012,paints[(k+4)%10])
    star(front(x,h+.145,28.572),.034,4,shine)
    const band=aroundCircle(9,a=>{const t=a/tau-.5;return [x+t*.31,h-.092+.024*cos(t*PI),28.576]})
    for(let k=0;k<8;k++){
     const a=band[k],b=band[k+1]
     quad(a,b,[b[0],b[1]+.042,b[2]-.008],[a[0],a[1]+.042,a[2]-.008],bronze,gold,cream,gold)
    }
    for(const k of [-1,0,1])bead(x+k*.088,h-.072,28.562,.015,.015,.012,k?cyan:rose)
   }else{
    // Twin shooting-star drop pins with iridescent comet ribbons & gold clasp ring
    bead(x+.042,h+.132,28.606,.024,.024,.016,gold)
    for(const s of [-1,1]){
     const tx=x+s*.088,ty=h-.048
     quad([x+.03,h+.124,28.622],[x+.062,h+.116,28.622],[tx+.025,ty+.02,28.606],[tx-.025,ty+.02,28.606],opal[s>0?0:3],shine,opal[s>0?2:4],cream)
     rod([x+.045,h+.124,28.614],[tx,ty+.01,28.596],.011,gold)
     star(front(tx,ty-.008,28.588),.096,5,gold)
     star(front(tx,ty-.008,28.578),.042,4,shine)
    }
   }
  }
 }

 // Calyx Orbit hero brooch sample. Quilted ruby-plum medallion, pearl filigree blades,
 // 6 golden crown claws cradling the faceted opal heart, and 4 hanging crystal teardrops.
 const brooch=(a,b,d=0)=>[36.72+.88*a+.47*d,2.037+b,28.86+.47*a-.88*d+.16*b]
 const oval=(r,d)=>aroundCircle(24,a=>brooch(.585*r*cos(a),.466*r*sin(a)-.074*r*cos(a),d))
 strip(oval(1,-.035),oval(1,.064),plum,bronze)
 strip(oval(1,.064),oval(.945,.074),gold,cream)
 strip(oval(.945,.074),oval(.89,.066),bronze,gold)
 eachPairAround(oval(.89,.066),(a,b,i)=>tri(brooch(0,0,.038),a,b,i%2?'#441133':'#691844',i%2?'#a22b5b':'#84204a','#c73e73'))
 for(const angle of [0,1.8,-1.8]){
  const petal=(w,l,h)=>brooch(w*cos(angle)+l*sin(angle),l*cos(angle)-w*sin(angle),h)
  const shape=[[0,.025,.148],[.155,.145,.184],[.196,.314,.164],[.124,.485,.188],[0,.64,.234]]
  for(const s of [-1,1]){
   for(let i=0;i<4;i++){
    const [w,a,h]=shape[i],[r,b,k]=shape[i+1]
    const A=petal(s*w,a,h),B=petal(s*r,b,k)
    quad(A,B,petal(s*r*1.11,b,k-.048),petal(s*w*1.11,a,h-.048),cream,gold,bronze,'#77301f')
    const C=petal(0,a,h+.054),D=petal(0,b,k+.054)
    quad(A,B,D,C,s>0?'#d89685':'#ebbad7',cream,shine,i%2?'#ffe8cf':'#ddd3ff')
    tri(C,petal(.008*s,a,h+.056),B,gold,bronze,cream)
    // fine golden filigree side-vein fanning across each pearl blade
    if(i>0&&i<3)rod(C,petal(s*r*.84,b*.96,k+.018),.0045,gold)
   }
  }
 }
 const [bx,by,bz]=brooch(0,.04,.245)
 bead(bx,by,bz,.158,.158,.134,gold)
 drop(bx+.048,by,bz-.088,.138,.164,opal,.126)
 // 6 sculpted gold crown claws hugging the central opal gem
 for(let k=0;k<6;k++){
  const ca=k*tau/6+.3
  const c0=brooch(.145*cos(ca),.04+.145*sin(ca),.255),c1=brooch(.11*cos(ca),.04+.11*sin(ca),.355)
  rod(c0,c1,.011,gold);bead(c1[0],c1[1],c1[2],.016,.016,.014,cream)
 }
 star(front(bx+.032,by+.052,bz-.192),.068,4,shine)
 for(const s of [-1,1])for(const i of [0,1]){
  const a=brooch(s*(.26+i*.14),-.145,.162),b=[a[0],a[1]-.068-i*.038,a[2]]
  bead(a[0],a[1],a[2],.014,.014,.014,gold)
  rod(a,b,.007,gold);drop(b[0],b[1]-.082,b[2],.05,.096)
 }

 // Open hinged velvet brooch case with gold teardrop front clasp & embossed calyx bed.
 base(35.9,1.611,28.79,.312,.184,.028,deepPlum,bronze)
 base(35.9,1.639,28.79,.292,.172,.042,berry,gold)
 // recessed dark-plum interior velvet cushion + 3-petal embossed calyx motif
 fan([35.9,1.684,28.79],circle(35.9,1.684,28.79,.242,.138,16),deepPlum,plum)
 for(const a of [-.9,0,.9]){
  const p0=[35.9,1.687,28.79],p1=[35.9+sin(a)*.12,1.688,28.79-cos(a)*.078]
  tri(p0,[p1[0]-.026,1.688,p1[2]+.012],[p1[0]+.026,1.688,p1[2]-.012],berry,plum,berry)
 }
 // gold teardrop clasp on the front rim + rear hinge beads
 drop(35.9,1.662,28.61,.026,.038,[gold,cream,bronze,gold,cream,gold],.014)
 for(const s of [-1,1])bead(35.9+s*.09,1.68,28.95,.014,.014,.014,gold)
 const lid=(r,d)=>aroundCircle(16,a=>[35.9+.276*r*cos(a),1.812+.182*r*sin(a),28.927+.04*sin(a)-d])
 strip(lid(1,0),lid(.925,.016),gold,cream)
 fan([35.9,1.812,28.917],lid(.925,.016),berry,deepPlum)
 star(front(35.9,1.812,28.882),.094,4,gold)
 star(front(35.9,1.812,28.876),.044,4,cream)

 // Countertop tiny readable shelf stories (between lilac mascot & hinged case, low profile h <= 0.24 m):
 // beveled velvet tray holding 2 mini velvet ring boxes, 3 faceted crystal charm vials & a petite velvet jewelry dome.
 {
  const tx=35.06,tz=28.84,ty=1.612
  box(tx,ty+.008,tz,.78,.016,.32,gold)
  box(tx,ty+.016,tz,.72,.014,.26,deepPlum)
  ringBox(34.81,ty+.023,28.83,.068,.24,berry,rose,true)
  ringBox(34.97,ty+.023,28.86,.062,-.18,royal,emerald,true)
  vial(35.12,ty+.023,28.82,.145,cyan,opal[0])
  vial(35.20,ty+.023,28.87,.165,rose,opal[3])
  vial(35.27,ty+.023,28.81,.135,'#9e7aff',opal[2])
  // petite tiered velvet jewelry dome + brass ring tree
  base(35.38,ty+.022,28.85,.088,.088,.026,bronze,gold)
  base(35.38,ty+.048,28.85,.072,.072,.042,royal,berry)
  stanchion(35.38,ty+.09,ty+.245,28.85,.009)
  rod([35.31,ty+.185,28.85],[35.45,ty+.185,28.85],.006,gold)
  drop(35.32,ty+.15,28.85,.02,.032,[rose,shine,opal[3],cream,rose,gold])
  drop(35.44,ty+.15,28.85,.02,.032,[cyan,shine,opal[0],cream,cyan,gold])
 }

 // Spiral brass candy-link jewelry stand with true 3D interlocking pastel rings & faceted heart-drop charm.
 base(37.277,1.611,28.89,.182,.184,.032,bronze,gold)
 base(37.277,1.643,28.89,.152,.154,.034,gold,cream)
 rod([37.277,1.674,28.89],[37.277,2.165,28.89],.015,gold)
 bead(37.277,2.18,28.89,.024,.024,.024,gold)
 const coil=a=>[37.277+.172*cos(a),1.71+.033*a,28.89+.152*sin(a)]
 for(let i=0;i<38;i++){
  const a=coil(i*.33),b=coil((i+1)*.33)
  quad(a,b,[b[0],b[1]+.018,b[2]],[a[0],a[1]+.018,a[2]],bronze,gold,cream,gold)
 }
 const linkCols=[['#ff4d94','#ffc2df'],['#ff9436','#ffe299'],['#28d8d0','#b3fffc'],['#8b6eff','#dfd4ff'],['#e854c8','#ffc4f4']]
 for(let j=0;j<5;j++){
  const cx=37.155+.066*j,cy=2.115-.052*j,cz=28.75-.016*(j%2)
  const tilt=(j%2?.52:-.48),yaw=(j-2)*.26
  const ct=cos(tilt),st=sin(tilt),cyw=cos(yaw),syw=sin(yaw)
  const lp=(u,v,w)=>[cx+u*cyw-w*syw,cy+v*ct-w*st,cz+u*syw+v*st+w*cyw*ct]
  const lk=(r,w)=>aroundCircle(12,a=>lp(.076*r*cos(a),.054*r*sin(a),w))
  const [lc,lh]=linkCols[j]
  strip(lk(1,.014),lk(.62,.014),lc,lh)
  strip(lk(1,-.014),lk(1,.014),lc,shine)
  strip(lk(.62,.014),lk(.62,-.014),plum,lc)
 }
 bead(37.42,1.875,28.745,.014,.014,.014,gold)
 rod([37.42,1.875,28.745],[37.42,1.84,28.745],.006,gold)
 drop(37.42,1.78,28.745,.054,.084,[opal[2],shine,opal[3],opal[0],cream,opal[2]],.042)
 star(front(37.42,1.795,28.698),.03,4,shine)

 // Overhead iridescent faceted crystal & silk canopy (y = 3.55..5.04, well above head height & signs).
 // Deepened prismatic ridge highlights + sweeping east crystal shards + left cyan cove lights + cornice valances.
 // Each sail keeps one slow pearl gradient down its length (pink to lilac to
 // aqua), lit ridge against shaded valley, so it reads as a broad sheet of
 // opal from the aisle instead of confetti.
 const silk=['#9d4aa9','#ff79b8','#ffb392','#fff2aa','#84eff9','#68acff','#d8acff','#fd8cdc']
 const shade=['#661e68','#b33b7e','#ed738c','#e39067','#45aecd','#5c65b2','#935bc1','#b05bbb']
 const pearl=['#ff8fd0','#d9a2ff','#9fd4ff','#9ff6ec','#fff0d8','#ffb6c8']
 const mix=(a,b,t)=>'#'+new T.Color(a).lerp(new T.Color(b),t).getHexString()
 const sheen=(u,dim)=>{const n=((u%6)+6)%6,k=Math.floor(n),c=mix(pearl[k],pearl[(k+1)%6],n-k);return dim?mix(c,'#7a2c86',dim):c}
 for(let j=0;j<5;j++){
  const axis=j===4?38.73:27.64+3*j
  const width=j===4?1.08:2.18
  function fold(i,k){
   const t=i/8,spread=.37+.63*sin(.46+2.25*t)
   const z=24.98+9.4*t+.22*sin(k*1.58)*sin(PI*t)
   const x=axis+width*(k/4)*spread+.14*sin(2*PI*t+j)
   // The three folds that cross the BOHEMIAN BLENDS sign (z 28.9, x 31..35) lift into the vault there so the lettering is unobstructed (s03-05).
   const lift=j>=1&&j<=3?1-.92*Math.exp(-(((t-.42)/.15)**2)):1
   const y=5.035-(.28+.58*sin(PI*t))*(k%2?.5:1)*sin(PI*t)*lift-.18*sin(PI*k/4)*lift
   return [x,y,z]
  }
  for(let i=0;i<8;i++)for(let k=0;k<4;k++){
   const a=fold(i,k),b=fold(i+1,k),c=fold(i+1,k+1),d=fold(i,k+1)
   const u=j*1.35+i*.42,v=u+.42,dim=k%2?.34:0
   const A=sheen(u,k%2?.04:dim),B=sheen(v,k%2?.04:dim),C=sheen(v,k%2?dim:.04),D=sheen(u,k%2?dim:.04)
   tri(a,b,c,A,B,C);tri(a,c,d,A,C,D)
  }
  // one gold-white piping along each free edge gives the sail its outline
  for(const k of [0,4])for(let i=0;i<8;i++){
   const a=fold(i,k),b=fold(i+1,k)
   quad(a,b,[b[0],b[1]-.045,b[2]],[a[0],a[1]-.045,a[2]],shine,cream,gold,gold)
  }
 }
 // Sweeping diagonal faceted crystal prism canopy shards across the upper-right east bay & center-back (matching 04.png).
 for(const [x0,z0,x1,z1,yLow,yHigh,w,phase] of [
  [38.1,27.8,39.85,33.6,3.72,4.88,.85,0],
  [37.2,28.6,39.75,34.1,3.96,4.96,.95,2],
  [35.4,30.0,38.4,34.4,4.16,5.01,1.05,4],
  [33.8,29.6,36.8,34.2,4.28,5.02,.92,6]
 ]){
  for(let i=0;i<7;i++){
   const t0=i/7,t1=(i+1)/7,tm=(t0+t1)/2
   const p0=[x0+(x1-x0)*t0,yLow+(yHigh-yLow)*sin(t0*PI*.85),z0+(z1-z0)*t0]
   const p1=[x0+(x1-x0)*t1,yLow+(yHigh-yLow)*sin(t1*PI*.85),z0+(z1-z0)*t1]
   const ridge=[x0+(x1-x0)*tm-w*.28,yLow-.22+(yHigh-yLow)*sin(tm*PI*.85),z0+(z1-z0)*tm+.12]
   const outer=[x0+(x1-x0)*tm+w*.52,yLow+.36+(yHigh-yLow)*sin(tm*PI*.85),z0+(z1-z0)*tm-.15]
   const cA=sheen(phase+i*.34),cB=sheen(phase+i*.34+.34),cC=sheen(phase+i*.34,.3)
   tri(p0,p1,ridge,cA,shine,cB)
   tri(p0,ridge,outer,cC,cA,cC)
   tri(p1,outer,ridge,cB,shine,cC)
  }
 }
 // Two glowing cyan/aqua architectural cove light strips on the upper-left dark ceiling soffit (04.png upper-left).
 for(const [y,z0,z1] of [[4.72,28.8,33.4],[4.46,29.4,33.2]]){
  quad([31.5,y,z0],[35.1,y+.18,z1],[35.1,y+.26,z1],[31.5,y+.08,z0],cyan,shine,'#99ffff',cyan)
 }
 // Scalloped dark-plum & gold theater valance framing along the upper north & east atelier cornices.
 for(let k=0;k<7;k++){
  const x0=35.4+k*.64,x1=x0+.64,xm=(x0+x1)/2
  tri([x0,5.02,34.04],[x1,5.02,34.04],[xm,4.58,34.02],deepPlum,deepPlum,berry)
  quad([x0,4.99,34.03],[xm,4.55,34.01],[xm,4.58,34.01],[x0,5.02,34.03],gold,cream,gold,bronze)
  quad([xm,4.55,34.01],[x1,4.99,34.03],[x1,5.02,34.03],[xm,4.58,34.01],cream,gold,bronze,gold)
 }
 for(let k=0;k<7;k++){
  const z0=28.85+k*.74,z1=z0+.74,zm=(z0+z1)/2
  tri([39.92,5.02,z0],[39.92,5.02,z1],[39.89,4.62,zm],deepPlum,deepPlum,berry)
  quad([39.91,4.99,z0],[39.88,4.59,zm],[39.88,4.62,zm],[39.91,5.02,z0],gold,cream,gold,bronze)
  quad([39.88,4.59,zm],[39.91,4.99,z1],[39.91,5.02,z1],[39.88,4.62,zm],cream,gold,bronze,gold)
 }

 // Two ornate gold-and-crystal crown chandeliers sharing the existing suspension points.
 // Upgraded with scalloped golden crown arches, ceiling rosettes, golden chain strands,
 // layered crystal drops, grand central opal prism core, and double pearl festoons.
 for(const [x,z,r,N] of [[37,31.7,1.1,22],[34.65,31.75,.62,16]]){
  const y=3.27,big=r>1
  const rim=(rr,h)=>circle(x,h,z,rr,rr,32)
  strip(rim(r+.044,y-.055),rim(r+.044,y+.058),bronze,gold)
  strip(rim(r+.045,y+.035),rim(r+.045,y+.058),gold,cream)
  strip(rim(r-.045,y-.055),rim(r+.044,y-.055),bronze,cream)
  // Faceted gold-and-opal ceiling rosette medallion + slender golden suspension chains
  base(x,5.01,z,big?.28:.19,big?.28:.19,.042,bronze,gold)
  drop(x,4.96,z,big?.11:.08,big?.12:.09)
  for(let s=0;s<6;s++){
   const sa=s*tau/6+.26
   const topP=[x+(big?.12:.08)*cos(sa),4.99,z+(big?.12:.08)*sin(sa)]
   const botP=[x+r*cos(sa),y+.05,z+r*sin(sa)]
   rod(topP,botP,.0065,gold)
   for(let b=1;b<=4;b++){
    const t=b/5
    bead(topP[0]+(botP[0]-topP[0])*t,topP[1]+(botP[1]-topP[1])*t,topP[2]+(botP[2]-topP[2])*t,.016,.016,.016,b%2?cream:gold)
   }
  }
  // Inner upper crystal drop halo
  for(let k=0;k<8;k++){
   const a=k*tau/8+.2,ir=r*.48
   const ix=x+ir*cos(a),iz=z+ir*sin(a)
   rod([ix,y+.29,iz],[ix,y+.1,iz],.004,gold)
   drop(ix,y+.02-(k%2)*.06,iz,big?.058:.042,big?.11:.082)
  }
  for(let k=0;k<N;k++){
   const a=k*tau/N,an=(k+1)*tau/N,am=(a+an)/2
   const X=x+r*cos(a),Z=z+r*sin(a)
   const len=big?.22+.095*(k%3):.16+.08*(k%3)
   const h=.135+(k%2?.01:.076)
   rod([X,y-.04,Z],[X,y-len,Z],.004,gold)
   drop(X,y-len-(big?.07:.06),Z,big?.086:.064,h)
   // Scalloped golden crown arches between rim settings (matching 04.png royal crown silhouette)
   const pA=[X,y+.055,Z],pB=[x+r*cos(an),y+.055,z+r*sin(an)]
   const pM=[x+r*1.02*cos(am),y+(big?.175:.14),z+r*1.02*sin(am)]
   quad(pA,pM,[pM[0],pM[1]+.026,pM[2]],[pA[0],pA[1]+.022,pA[2]],bronze,gold,cream,gold)
   quad(pM,pB,[pB[0],pB[1]+.022,pB[2]],[pM[0],pM[1]+.026,pM[2]],gold,bronze,gold,cream)
   if(!(k%2)){
    drop(X,y+.175,Z,big?.082:.066,big?.175:.14,[gold,cream,gold,bronze,cream,gold])
    drop(X,y+.175,Z,big?.086:.068,big?.122:.096)
   }
   // Double pearl & blush festoon swags between alternate raised settings
   if(k%2)for(let i=1;i<9;i++){
    const t=i/9,ang=a+(t*2-1)*tau/N
    const B=y-.055-(big?.225:.18)*sin(t*PI)
    bead(x+r*cos(ang),B,z+r*sin(ang),.026,.028,.026,i%2?cream:'#ffbfde')
    if(big&&i===4)drop(x+r*cos(ang),B-.095,z+r*sin(ang),.042,.068)
   }
  }
  // Grand multi-faceted central opal-diamond chandelier core
  drop(x,y-.13,z,r*.135+.052,r*.22+.21)
  star(front(x,y-.13,z-r*.14-.06),big?.13:.09,4,shine)
 }
 // Hanging "JEWELRY & WANDS" double-beveled gold sign frame & end medallions (text 100% unobstructed).
 // Centred on 37.95 so the whole legend clears the hero brooch from the aisle.
 for(const y of [1.952,2.454]){
  box(37.95,y,30.214,2.56,.032,.05,gold)
  box(37.95,y+(y>2?.018:-.018),30.214,2.58,.012,.054,cream)
 }
 for(const s of [-1,1]){
  box(37.95+s*1.25,2.203,30.214,.034,.53,.05,gold)
  for(const y of [1.952,2.454])drop(37.95+s*1.25,y,30.184,.038,.048,[gold,cream,bronze,gold,cream,gold],.014)
  star8(front(37.95+s*1.38,2.205,30.2),.118,gold)
 }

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

 // Center Calyx Orbit pedestal carousel drum & 5 bespoke royal wands.
 // The existing Calyx dish, reversible stylus, six-petal demo & Calyx Orbit nameplate stay completely free.
 for(const y of [.206,.856,1.125])base(37,y,31.7,y>.98?.482:y>.7?.612:.508,y>.98?.482:y>.7?.612:.508,.026,bronze,gold)
 // Royal jeweled carousel drum: 12 sculpted vertical gold ribs & inlaid gold diamond starbursts around the pedestal,
 // cleanly framing the front Calyx Orbit nameplate window (z ~ 31.39, y ~ 0.48..0.60, x ~ 36.75..37.25).
 for(let k=0;k<12;k++){
  const a=k*tau/12,am=(k+.5)*tau/12,R=.312
  const rx=37+R*cos(a),rz=31.7+R*sin(a)
  const frontSign=rz<31.48&&Math.abs(rx-37)<.26
  if(!frontSign)rod([rx,.23,rz],[rx,.85,rz],.011,gold)
  else{
   rod([rx,.23,rz],[rx,.455,rz],.01,gold)
   rod([rx,.625,rz],[rx,.85,rz],.01,gold)
  }
  const mx=37+(R+.006)*cos(am),mz=31.7+(R+.006)*sin(am)
  const midSign=mz<31.48&&Math.abs(mx-37)<.25
  const dp=(u,v,w=0)=>[mx-u*sin(am)+w*cos(am),(midSign?.735:.54)+v,mz+u*cos(am)+w*sin(am)]
  star(dp,midSign?.054:.088,4,gold)
  if(!midSign)star(dp,.038,4,shine)
 }
 // Alternating faceted jewel studs around the dais step perimeter (R = 0.918, flush with marquee bulbs).
 for(let k=0;k<12;k++){
  const a=k*tau/12+PI/12
  drop(37+.918*cos(a),.088,31.7+.918*sin(a),.024,.034,k%2?[rose,shine,opal[3],cream,rose,gold]:[cyan,shine,opal[0],cream,cyan,gold])
 }
 // Beveled gold-and-berry wand holder collar + 5 individually designed royal wands.
 base(37.07,1.14,32.075,.272,.082,.112,berry,gold)
 for(let k=-2;k<=2;k++)drop(37.07+k*.088,1.195,31.992,.022,.034,[gold,cream,opal[(k+3)%6],shine,gold,bronze],.012)
 for(let j=-2;j<=2;j++){
  const X=37.07+.252*j,Y=1.825+.076*(2-Math.abs(j))+.108*(j%2),Z=32.073
  const stick=t=>[37.07+.099*j+.153*j*t,1.23+(Y-1.23)*t,Z]
  rod(stick(0),stick(1),.025,gold)
  // candy-spiral ribbon wrap along each wand shaft
  for(let n=0;n<7;n++){
   const a=stick(n/7),b=stick((n+.52)/7)
   quad([a[0]-.031,a[1],Z-.025],[a[0]+.03,a[1]+.038,Z-.025],[b[0]+.027,b[1]+.032,Z-.026],[b[0]-.027,b[1],Z-.026],paints[4+j],shine,paints[4+j],cream)
  }
  // sculpted gold calyx leaf hilt cup at the base of each wand finial
  const h0=stick(.88)
  for(const s of [-1,1])tri(h0,[h0[0]+s*.065,h0[1]+.068,Z-.01],[h0[0]+s*.02,h0[1]+.092,Z+.01],bronze,gold,cream)
  if(j===-2){
   // Aqua crystal spire wand with crescent guard
   drop(X,Y+.04,Z,.058,.145,[cyan,shine,opal[0],opal[1],cream,cyan])
   hoop(front(X,Y-.01,Z),.095,.055,.018,-.3,12)
  }else if(j===-1){
   // Glowing ringed Saturn-planet wand
   planet(X,Y,Z,.112,'#e47bff')
  }else if(j===0){
   // Grand layered 5-point royal gold star wand with faceted opal core
   star(front(X,Y+.02,Z),.188,5,gold)
   star(front(X,Y+.02,Z-.016),.092,5,cream)
   drop(X,Y+.02,Z-.024,.044,.052)
  }else if(j===1){
   // Sculpted blooming pink-and-opal lotus crystal flower wand
   for(let n=-2;n<=2;n++){
    tri([X,Y-.097,Z],[X+.084*n-.048,Y+.135-.044*Math.abs(n),Z],[X+.084*n+.048,Y+.136-.044*Math.abs(n),Z],cream,opal[n+2],rose)
   }
   drop(X,Y+.02,Z-.022,.042,.068,[rose,shine,opal[3],cream,opal[4],rose])
  }else{
   // Winged rose-quartz diamond prism wand
   for(const s of [-1,1])tri([X,Y-.02,Z],[X+s*.135,Y+.075,Z-.01],[X+s*.095,Y-.055,Z+.01],gold,cream,opal[3])
   drop(X,Y+.02,Z,.062,.128,[rose,shine,opal[3],cream,opal[2],rose])
  }
 }

 // Cute lilac counter mascot perched on a stepped velvet stand.
 // Upgraded with multi-faceted crystal fan crest, sculpted pointed ears, gold tunic trim & cupped hands.
 {
  const x=33.98,z=28.92
  const local=(a,y,d=0)=>[x+.59*a+.807*d,y,z+.807*a-.59*d]
  base(x,1.611,z,.295,.23,.026,deepPlum,bronze)
  base(x,1.637,z,.268,.208,.024,plum,gold)
  const blob=(a,y,d,w,h,r,col,roll=0)=>{
   const [X,Y,Z]=local(a,y,d)
   const q=new T.Quaternion().setFromEuler(new T.Euler(0,.939,roll,'YXZ'))
   ctx.put('round',X,floor+Y,Z,w,h,r,col,q,0,0,true)
  }
  blob(0,1.842,0,.224,.29,.162,'#713068')
  // Gold V-collar tunic trim
  for(const s of [-1,1])rod(local(s*.15,1.98,.115),local(0,1.88,.168),.015,gold)
  // 11-vane multi-faceted iridescent crystal crest flaring behind her head
  for(let k=-5;k<=5;k++){
   const a=k*.363,r=.568+.054*cos(k*2.24)
   const vane=(b,l,d)=>local(sin(b)*l,2.219+cos(b)*l,d)
   const root=vane(a,.155,-.121),mid=vane(a,r*.56,-.092),tip=vane(a,r,-.098)
   const R=vane(a+.206,r*.78,-.144),L=vane(a-.206,r*.78,-.144)
   tri(root,L,mid,'#7866c9',opal[(k+6)%6],shine)
   tri(mid,L,tip,opal[(k+7)%6],opal[(k+6)%6],shine)
   tri(root,mid,R,'#584992',opal[(k+8)%6],'#c2b9ff')
   tri(mid,tip,R,shine,'#d6f8ff',opal[(k+7)%6])
  }
  // Sculpted pointed fairy/alien ears framing her cheeks
  for(const s of [-1,1]){
   tri(local(s*.26,2.20,.02),local(s*.49,2.27,-.04),local(s*.27,2.10,.02),'#b7b0f8','#d8d2ff','#9b90e8')
   tri(local(s*.28,2.19,.035),local(s*.43,2.245,-.01),local(s*.28,2.13,.035),'#e8a8d8','#ffc8e8','#b98be0')
  }
  blob(0,2.209,0,.34,.263,.233,'#c1bcff')
  blob(0,2.123,.047,.265,.187,.197,'#dddcff')
  for(const s of [-1,1]){
   blob(s*.152,2.207,.193,.104,.072,.038,'#51204d',s*.23)
   blob(s*.141,2.205,.226,.044,.055,.018,'#e68550',s*.23)
   blob(s*.135,2.214,.244,.024,.039,.011,plum,s*.23)
   blob(s*.147,2.242,.254,.013,.019,.008,shine)
   blob(s*.124,2.192,.252,.007,.009,.006,cream)
   blob(s*.158,1.799,.075,.075,.163,.081,gold,-s*.28)
   blob(s*.213,1.916,.111,.053,.153,.064,'#adaefa',s*.333)
   blob(s*.216,1.98,.116,.062,.024,.068,gold,s*.333)
   blob(s*.207,2.025,.118,.108,.058,.085,'#c3caff',s*.46)
   blob(s*.201,2.099,.181,.044,.02,.02,'#ffa3cb')
  }
  drop(...local(0,2.382,.202),.046,.078)
  tri(local(-.056,2.109,.249),local(.056,2.107,.249),local(.006,2.072,.248),plum,plum,berry)
  star((a,b,d)=>local(a,1.886+b,.164+d),.086,4,gold)
 }

 // Shards of chandelier light in the cut pink tile + painted floor contact shadows
 // + richly patterned inlaid plum-and-gold celestial court rug (all flush, <= 0.029 m).
 const tile=['#f7a2bb','#f9b5bc','#e984a6','#ffcab2','#efa0b2','#e08bb2']
 for(let i=0;i<16;i++)for(let k=0;k<15;k++){
  const x=32.5+.45*i,z=26.5+.5*k
  if(z>=30&&z<=33&&x<38.7)continue
  const at=(a,b)=>[x+a*.45,.003,z+b*.5]
  const corners=[at(0,0),at(1,0),at(1,1),at(0,1)]
  const n=(k*13+i*5)%6,o=at(.5+.14*sin(k+i),.5+.13*cos(i*3-k))
  const dark=z===28&&x<37.5||x>=38.8&&z>=29
  const glint=(k+i*7)%11===0
  eachPairAround(corners,(a,b,j)=>tri(a,b,o,tile[n],tile[(j+n)%6],dark?'#b2557d':glint?'#fff0d4':(k+i*7+j)%9?'#f799b0':'#ffdfac'))
 }
 // Painted contact-shadow aprons under the foreground knit-rail counter, east jewelry counter & Plume Shard pad.
 quad([left,.005,28.556],[right,.005,28.556],[right,.005,28.34],[left,.005,28.34],'#68284f','#782a46','#d880a3','#d985a2')
 quad([37.503,.005,28.556],[37.72,.005,28.556],[37.72,.005,29.45],[37.503,.005,29.45],'#70284e','#d985a2','#d985a2','#70284e')
 quad([39.11,.006,28.9],[39.11,.006,33.4],[38.90,.006,33.4],[38.90,.006,28.9],'#6e2946','#923d60','#d78098','#e594a3')
 // Subtle flush specular opal diamond glints around the Plume Shard cream pad rim (y = 0.059).
 for(let k=0;k<8;k++){
  const a=k*tau/8+.2,px=39.4+.47*cos(a),pz=28.3+.47*sin(a)
  star((u,v)=>[px+u,.059,pz+v],.038,4,k%2?gold:opal[0])
 }
 // Richly patterned inlaid plum-and-gold court rug (y = 0.025..0.030, sits cleanly above art-jewelry2.mjs rug at 0.022).
 const rug=(x,z,dy=0)=>(a,b,d=0)=>[x+a,.028+dy+d*.15,z+b]
 // Royal plum gradient weave + soft warm golden glow pool beneath the Calyx dais
 quad([33.76,.025,30.09],[38.89,.025,30.09],[38.89,.025,33.41],[33.76,.025,33.41],'#431c68','#4e2276','#3a175c','#491e6e')
 fan([37,.026,31.7],circle(37,.026,31.7,1.42,1.42,24),'#7a3a9c','#4c2072')
 // Scalloped golden sunburst ring framing the Calyx dais runway lights (R = 0.96..1.18)
 const daisOuter=aroundCircle(32,(a,k)=>{const rr=k%2?1.18:1.10;return [37+rr*cos(a),.027,31.7+rr*sin(a)]})
 const daisInner=aroundCircle(32,a=>[37+.95*cos(a),.027,31.7+.95*sin(a)])
 strip(daisInner,daisOuter,'#c8729e',gold)
 // Double ornate gold filigree rug border + 4 corner diamond star medallions
 for(const z of [30.086,33.414]){
  box(36.325,.026,z,5.156,.002,.028,gold)
  box(36.325,.0265,z+(z<31?.062:-.062),5.02,.002,.012,cream)
 }
 for(const x of [33.757,38.893]){
  box(x,.026,31.75,.028,.002,3.327,gold)
  box(x+(x<35?.062:-.062),.0265,31.75,.012,.002,3.19,cream)
 }
 for(const cx of [33.91,38.74])for(const cz of [30.24,33.26])star(rug(cx,cz),.105,4,gold)
 // Sweeping double-line celestial gold orbit ellipses + grand 8-point compass starbursts
 for(const [x,z,r] of [[38.084,30.619,.66],[35.516,32.981,.68]]){
  const P=rug(x,z)
  const loop=s=>aroundCircle(42,a=>P(r*s*cos(a),r*s*(.489*sin(a)+.22*cos(a))))
  strip(loop(1),loop(.974),gold,'#c9839e')
  strip(loop(.84),loop(.825),'#e6a66c','#9b5c98')
  star8(rug(x+.29,z+.055,.0005),.22,gold)
  star(rug(x+.29,z+.055,.002),.09,4,shine)
  star(rug(x-.185,z-.028,.0005),.092,4,cream)
 }
 // Scattered celestial gold stars & pinpoint star-dust across the plum carpet weave
 for(let n=0;n<15;n++){
  star(rug(33.98+n*.335,30.22+.085*sin(n*4)),n%3?.046:.086,4,n%2?gold:cream)
  star(rug(38.52+.145*sin(n*5),30.92+n*.165),n%3?.042:.084,4,n%2?cream:gold)
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 mesh.position.y=floor
 mesh.name='Opal Atelier · cut silk, enamel pins and dress-up gallery'
 ctx.groups.jewelry2.add(mesh)
}
