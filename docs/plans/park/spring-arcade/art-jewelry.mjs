// Art Room (#45) seat: art-jewelry. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Plume Shard pin spinner (Products #38), in the Opal Atelier jewelry section (A1, level 2) with the Calyx Orbit demo and the jewelry
// counter (art-jewelry2.mjs). Moved here from the L6 release-glass end (15.1, 6, 53.3) by Steven's "one jewelry section" call, then
// (atelier seat) tucked inside A1 as the south bookend of the jewelry counter, on its own lit pad at (39.4, 28.3).
// Plume Shard language, read from #38: a black card, a fine silver triangle, an overlapping fan of iridescent
// teal vanes, one tall pale opal vane, silver rivets and a single contrasting jewel. Every pin below reuses those parts.
import * as T from 'three'
import {V,ctx,cos,sin} from './model.mjs'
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
 const qy=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a)
 const qz=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),a)
 const qx=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),a)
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
   else put(k,X,Y,Z,w,hh,d,c,qy(ry+yaw).multiply(qz(roll)).multiply(qx(tilt)),0,0,lit)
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
  if(!face){
   f.part('box',0,2.14,HCARD+.004,.516,.112,.006,silver)             // silver nameplate bezel
   sign('Plume Shard',...f.at(0,2.14,HCARD+.009),.5,.1,'#14131b',f.ry,'#d2d9df')
  }
 }
}

// The pick face and the court share one opaque, vertex-painted batch. Coordinates
// are plan metres relative to the finished floor. Folds and stone cuts have
// discontinuous colours at their ridges, with softer gradients inside a facet.
function atelier(floor){
 const xyz=[],rgb=[],colors=new Map(),tau=2*PI
 const cream='#fff4cd',shine='#fffdf7',gold='#ffbd50',bronze='#a95024',plum='#391638',berry='#8c2554'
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
 const ring=(n,fn)=>Array.from({length:n},(_,i)=>fn(tau*i/n,i))
 const around=(pts,fn)=>pts.forEach((a,i)=>fn(a,pts[(i+1)%pts.length],i))
 function fan(o,pts,col,rim=col){
  around(pts,(a,b)=>tri(o,a,b,col,rim,rim))
 }
 function strip(a,b,c,d=c){
  around(a,(p,q,i)=>quad(p,q,b[(i+1)%a.length],b[i],c,c,d,d))
 }
 const circle=(x,y,z,r,d,n=16)=>ring(n,a=>[x+r*cos(a),y,z+d*sin(a)])
 function base(x,y,z,r,d,h,col,rim=cream){
  const bottom=circle(x,y,z,r,d),top=circle(x,y+h,z,r*.96,d*.96)
  strip(bottom,top,col,rim);fan([x,y+h,z],top,col,rim)
 }
 // Cut bicone with off-axis pavilion highlights. Also used as the faceted
 // enamel in the small blister packs and as the crown's central prism.
 function drop(x,y,z,r,h,c=opal,d=r){
  around(ring(6,a=>[x+r*cos(a),y,z+d*sin(a)]),(a,b,k)=>{
   tri(a,b,[x,y+h,z],c[k],c[(k+1)%6],shine)
   tri(a,b,[x,y-h,z],c[(k+3)%6],c[k],k%2?cream:opal[1])
  })
 }
 function star(p,r,n=4,col=gold){
  const rim=ring(2*n,(a,k)=>p(sin(a)*r*(k%2?.36:1),cos(a)*r*(k%2?.36:1),0))
  around(rim,(a,b,i)=>tri(p(0,0,.008),a,b,i%2?col:cream,col,i%2?bronze:shine))
 }
 const front=(x,y,z)=>(a,b,v=0)=>[x+a,y+b,z-v]
 const wall=(x,y,z)=>(a,b,v=0)=>[x-v,y+b,z-a]
 function hoop(p,r,b,w,angle=0,n=18){
  const loop=(a,k)=>p(r*cos(a)*k*cos(angle)-b*sin(a)*k*sin(angle),r*cos(a)*k*sin(angle)+b*sin(a)*k*cos(angle),-.051*sin(a))
  const outer=ring(n,a=>loop(a,1)),inner=ring(n,a=>loop(a,1-w/r))
  strip(outer,inner,gold,cream)
 }
 function planet(x,y,z,r,col){
  const p=front(x,y,z)
  const rim=ring(10,a=>p(r*cos(a),r*sin(a)))
  around(rim,(a,b,i)=>tri(a,b,p(-.21*r,.33*r,.039),i<5?col:plum,col,i===3?shine:col))
  hoop(p,r*1.53,r*.65,.026,.46)
  star(front(x-.28*r,y+.61*r,z-.032),r*.25)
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
 for(const y of [.2,1.322,1.574]){
  box(m,y,28.659,L,.064,.21,bronze)
  quad([left,y-.019,28.552],[right,y-.019,28.552],[right,y+.026,28.552],[left,y+.026,28.552],bronze,gold,cream,gold)
  box(m,y+.028,28.557,L,.009,.012,cream)
  box(right-.017,y,29,.04,.064,.9,gold)
 }
 for(const x of [left+.038,right-.038]){
  box(x,.89,28.647,.072,1.38,.19,gold)
  box(x,.08,28.586,.084,.12,.068,gold)
  for(const y of [.2,1.55]){
   drop(x,y,28.544,.053,.112,[gold,bronze,gold,bronze,cream,gold],.008)
   drop(x,y,28.536,.044,.085,opal,.01)
  }
 }
 // Gem set end panel.
 quad([37.503,.24,28.59],[37.503,.24,29.41],[37.503,1.53,29.41],[37.503,1.53,28.59],plum,berry,'#b84b77','#701039')
 for(const z of [28.62,29.38])box(37.505,.88,z,.014,1.32,.021,gold)
 drop(37.503,.84,29,.012,.22,opal,.12)
 for(let i=0;i<10;i++){
  const x=m+(i-4.5)*.489
  star(front(x,1.446,28.549),.058)
  for(let row=0;row<2;row++){
   const y=1.041-row*.54,c=paints[(i+row*3)%10]
   const corners=[[-.18,.228],[.18,.228],[.215,.19],[.215,-.19],[.18,-.228],[-.18,-.228],[-.215,-.19],[-.215,.19]]
   const plate=(z,s=1,dx=0,dy=0)=>corners.map(([a,b])=>[x+dx+a*s,y+dy+b*s,z])
   const face=plate(28.651),inner=plate(28.644,.95)
   fan([x,y,28.732],plate(28.732,1.02,.02,-.036),'#48112b')
   strip(plate(28.674),face,plum,c);strip(face,inner,c,cream)
   fan([x,y+.08,28.644],inner,c,c)
   const Y=y+.167
   box(x,Y,28.641,.117,.032,.006,plum)
   rod([x,Y,28.76],[x,Y,28.591],.016,gold)
   rod([x,Y,28.591],[x-.026,Y+.057,28.571],.017,gold)
   for(const a of [-1,1])star(front(x+.153*a,y+.115*a,28.638),.032)
   const pin=paints[(i+2)%10],h=y-.04
   fan([x,h-.03,28.639],ring(8,a=>[x+.132*cos(a),h-.03+.122*sin(a),28.639]),plum,'#772554')
   if(!row)planet(x,h,28.618,.123,pin)
   else if(i<5){
    for(const side of [-1,1])for(let k=0;k<3;k++){
     tri([x,h,28.628],[x+.18*side,h+.085-k*.067,28.618],[x+.072*side,h-.064-k*.031,28.61],pin,cream,pin)
    }
    bead(x,h,28.603,.14,.117,.034,pin)
    for(let j=-1;j<=1;j++){
     const ex=x+.064*j,ey=h+.04-.029*Math.abs(j)
     bead(ex,ey,28.57,.032,.041,.01,cream)
     bead(ex+.005,ey,28.563,.019,.026,.008,plum)
    }
    tri([x-.029,h-.037,28.565],[x+.025,h-.037,28.565],[x,h-.07,28.56],plum,plum,cream)
   }else if(i<8){
    for(let k=-2;k<=2;k++)drop(x+k*.066,h-.017,28.598,.04,.15-.032*Math.abs(k),opal,.024)
    box(x,h-.099,28.578,.312,.039,.031,gold)
   }else for(const s of [-1,1]){
    rod([x+.05,h+.124,28.616],[x+s*.085,h-.04,28.598],.01,gold)
    star(front(x+s*.085,h-.056,28.59),.09,5)
   }
  }
 }

 // Calyx Orbit sample. Its inclined enamel bowl sits over the existing
 // wardrobe finial. Two copper ribs and a raised vein fold each pearl blade.
 const brooch=(a,b,d=0)=>[36.72+.88*a+.47*d,2.037+b,28.86+.47*a-.88*d+.16*b]
 const oval=(r,d)=>ring(24,a=>brooch(.585*r*cos(a),.466*r*sin(a)-.074*r*cos(a),d))
 strip(oval(1,-.035),oval(1,.062),plum,bronze)
 strip(oval(1,.062),oval(.948,.071),gold,cream)
 fan(brooch(0,0,.034),oval(.948,.071),'#3e102f','#9d2855')
 for(const angle of [0,1.8,-1.8]){
  const petal=(w,l,h)=>brooch(w*cos(angle)+l*sin(angle),l*cos(angle)-w*sin(angle),h)
  const shape=[[0,.025,.148],[.15,.145,.18],[.191,.312,.16],[.12,.48,.185],[0,.628,.228]]
  for(const s of [-1,1]){
   for(let i=0;i<4;i++){
    const [w,a,h]=shape[i],[r,b,k]=shape[i+1]
    const A=petal(s*w,a,h),B=petal(s*r,b,k)
    quad(A,B,petal(s*r*1.1,b,k-.047),petal(s*w*1.1,a,h-.047),cream,gold,bronze,'#77301f')
    const C=petal(0,a,h+.052),D=petal(0,b,k+.052)
    quad(A,B,D,C,s>0?'#d89685':'#ebbad7',cream,shine,i%2?'#ffe8cf':'#ddd3ff')
    tri(C,petal(.006*s,a,h+.054),B,gold,bronze,cream)
   }
  }
 }
 const [bx,by,bz]=brooch(0,.04,.245)
 bead(bx,by,bz,.154,.154,.13,gold)
 drop(bx+.045,by,bz-.086,.133,.158,opal,.122)
 star(front(bx+.032,by+.046,bz-.185),.061)
 for(const s of [-1,1])for(const i of [0,1]){
  const a=brooch(s*(.26+i*.14),-.145,.16),b=[a[0],a[1]-.065-i*.038,a[2]]
  rod(a,b,.007,gold);drop(b[0],b[1]-.08,b[2],.047,.091)
 }

 // Hinge case and spiral candy-link stand.
 base(35.9,1.611,28.79,.31,.18,.027,plum)
 base(35.9,1.638,28.79,.288,.17,.041,berry,gold)
 const lid=(r,d)=>ring(16,a=>[35.9+.274*r*cos(a),1.81+.18*r*sin(a),28.927+.04*sin(a)-d])
 strip(lid(1,0),lid(.925,.015),gold,cream)
 fan([35.9,1.81,28.917],lid(.925,.015),berry,plum)
 star(front(35.9,1.81,28.88),.09)
 base(37.277,1.611,28.89,.174,.18,.058,bronze,gold)
 rod([37.277,1.664,28.89],[37.277,2.15,28.89],.014,gold)
 const coil=a=>[37.277+.17*cos(a),1.706+.033*a,28.89+.15*sin(a)]
 for(let i=0;i<38;i++){
  const a=coil(i*.33),b=coil((i+1)*.33)
  quad(a,b,[b[0],b[1]+.016,b[2]],[a[0],a[1]+.016,a[2]],bronze,gold,cream,gold)
 }
 for(let j=0;j<5;j++){
  const p=front(37.16+.066*j,2.1-.05*j,28.74-.018*(j%2))
  const link=r=>ring(10,a=>p(.07*r*cos(a),.048*r*sin(a),0))
  strip(link(1),link(.6),paints[j],cream)
 }
 drop(37.42,1.783,28.74,.046,.078)

 // The silk is gathered at the north end of the court. Alternate high
 // valleys with low ridges. Tint one side of each fold with its adjacent
 // colour so the cyan seams and honey highlights turn across the cloth.
 const silk=['#9d4aa9','#ff79b8','#ffb392','#fff2aa','#84eff9','#68acff','#d8acff','#fd8cdc']
 const shade=['#661e68','#b33b7e','#ed738c','#e39067','#45aecd','#5c65b2','#935bc1','#b05bbb']
 for(let j=0;j<5;j++){
  const axis=j===4?38.73:27.64+3*j
  const width=j===4?1.03:2.14
  function fold(i,k){
   const t=i/12,spread=.37+.63*sin(.46+2.25*t)
   const z=24.98+9.4*t+.22*sin(k*1.58)*sin(PI*t)
   const x=axis+width*(k/6)*spread+.14*sin(2*PI*t+j)
   // The three folds that cross the BOHEMIAN BLENDS sign (z 28.9, x 31..35) lift into the vault there so the lettering is unobstructed.
   const lift=j>=1&&j<=3?1-.92*Math.exp(-(((t-.42)/.15)**2)):1
   const y=5.035-(.28+.56*sin(PI*t))*(k%2?.59:1)*sin(PI*t)*lift-.18*sin(PI*k/6)*lift
   return [x,y,z]
  }
  for(let i=0;i<12;i++)for(let k=0;k<6;k++){
   const a=fold(i,k),b=fold(i+1,k),c=fold(i+1,k+1),d=fold(i,k+1)
   const n=(i+Math.floor(k*.5)+j*3)%8,m=(n+1)%8,l=(n+7)%8
   const P=k%2?shade:silk
   tri(a,b,c,P[n],silk[m],P[l]);tri(a,c,d,P[m],silk[n],shade[l])
  }
 }
 // The new settings share the existing suspension points and surround
 // the two gold hoops and the original crystal pendants.
 for(const [x,z,r,N] of [[37,31.7,1.1,22],[34.65,31.75,.62,16]]){
  const y=3.27
  const rim=(rr,h)=>circle(x,h,z,rr,rr,32)
  strip(rim(r+.041,y-.053),rim(r+.041,y+.056),bronze,gold)
  strip(rim(r+.042,y+.035),rim(r+.042,y+.055),gold,cream)
  strip(rim(r-.043,y-.053),rim(r+.041,y-.053),bronze,cream)
  for(let k=0;k<N;k++){
   const a=k*tau/N,X=x+r*cos(a),Z=z+r*sin(a),big=r>1
   const len=big?.2+.09*(k%3):.16+.08*(k%3)
   const h=.125+(k%2?.006:.072)
   drop(X,y-len-(big?.07:.06),Z,big?.084:.063,h)
   if(!(k%2)){
    drop(X,y+.16,Z,.079,.157,[gold,cream,gold,bronze,cream,gold])
    drop(X,y+.16,Z,.083,.112)
   }
   // Pearl festoons between alternate raised settings.
   if(k%2)for(let i=1;i<9;i++){
    const t=i/9,ang=a+(t*2-1)*tau/N
    const B=y-.055-.202*sin(t*PI)
    bead(x+r*cos(ang),B,z+r*sin(ang),.025,.028,.025,i%2?cream:'#ffbfde')
   }
  }
  drop(x,y-.12,z,r*.116+.046,r*.19+.188)
 }
 for(const s of [-1,1])star(front(36.1+s*1.88,2.205,30.2),.128)
 for(const y of [1.956,2.45])box(36.1,y,30.214,3.53,.028,.046,gold)

 // Tiara bands wrap around each of the three Calyx presentation boxes.
 // The rear boxes stay open to view and all three nameplates stay in place.
 const tones=[['#ff712c','#ffb326','#fff58c'],['#139797','#21e2de','#afffee'],['#8738cf','#d87fff','#ffc4ef']]
 for(let k=0;k<3;k++){
  const z=30.11-k*.46,[deep,c,light]=tones[k]
  base(39.247,.958,z,.13,.19,.015,plum)
  base(39.247,.973,z,.122,.181,.055,'#cf927f','#fff2d2')
  const wrap=(a,h)=>[39.338-.214*cos(a),1.032+h+.027*(1-cos(a)),z-.177*sin(a)]
  for(let j=0;j<12;j++){
   const a=-PI/2+j*PI/12,b=a+PI/12
   const h=i=>.06+.102*Math.abs(cos(i*PI/4))
   quad(wrap(a,0),wrap(b,0),wrap(b,.034),wrap(a,.034),bronze,gold,cream,gold)
   quad(wrap(a,.034),wrap(b,.034),wrap(b,h(j+1)),wrap(a,h(j)),deep,c,light,c)
   quad(wrap(a,h(j)),wrap(b,h(j+1)),wrap(b,h(j+1)+.021),wrap(a,h(j)+.021),bronze,gold,cream,gold)
   if(!(j%4)){
    const u=wrap(a,h(j)+.026)
    drop(...u,.027,.046)
   }
  }
  drop(39.146,1.171,z,.04,.147,[c,light,deep,gold,cream,c],.083)
  drop(39.132,1.18,z,.044,.123,[deep,light,c,cream,'#fffaf1',c],.062)
  star(wall(39.093,1.217,z+.014),.033)
 }
 // Accent jewels are placed beyond the text area of the original fascia.
 for(const z of [28.99,30.31,30.5,31.8,32,33.3])star(wall(39.079,.51,z),.068)
 box(39.091,.803,31.15,.023,.039,4.5,gold)
 box(39.093,.764,31.15,.016,.04,4.5,plum)

 // Faceted plum busts and hanging pendants, six individual velvet bays.
 for(let i=0;i<6;i++){
  const z=29.265+i*.751,x=39.685,p=wall(39.874,1.641,z)
  const [deep,c,light]=tones[i%3]
  const corners=[p(-.36,-.39),p(.36,-.39),p(.36,.37),p(-.36,.37)]
  around(corners,(a,b)=>tri(a,b,p(0,.19),plum,'#602255','#e994ab'))
  box(x,1.312,z,.42,.052,.74,gold)
  box(39.82,1.644,z-.368,.13,.739,.017,gold)
  box(x,2.015,z,.406,.035,.742,bronze)
  base(x,1.968,z,.081,.081,.031,cream,gold)
  base(x,1.339,z,.121,.187,.05,'#935684','#ffd3be')
  const contour=(r,h)=>circle(x,h,z,r*.57,r,8)
  const rings=[[.128,1.389],[.165,1.572],[.23,1.732],[.13,1.831],[.113,1.902]]
  for(let j=1;j<rings.length;j++){
   const A=contour(...rings[j-1]),B=contour(...rings[j])
   around(A,(a,b,n)=>quad(a,b,B[(n+1)%8],B[n],plum,'#461735',n===4?'#ad5288':'#66284f','#883566'))
  }
  fan([x,1.902,z],contour(.113,1.902),'#62214e','#d989af')
  for(let t=-8;t<=8;t++){
   const u=t/8
   bead(x-.138+.069*u*u,1.635+.168*u*u,z+u*.176,.016,.02,.018,t%2?gold:light)
  }
  drop(x-.147,1.561,z,.04,.106,[deep,c,light,c,light,gold],.073)
 }
 for(const s of [-1,1])star(wall(39.856,2.29,31.15+s*1.59),.102)

 // Dress-up alcoves and boxes on the north stock run.
 // Pleats descend in layered scallops from each miniature's gold clasp.
 const cape=[['#ff675c','#ffba94','#9f3159'],['#42d5c2','#c3ffd0','#1f6385'],['#9780fa','#e1dbff','#584097']]
 for(let j=0;j<3;j++){
  const x=36.1+j*.96,[c,l,d]=cape[j]
  const outline=[[-.465,.16],[-.465,2.172],[-.324,2.406],[0,2.66],[.324,2.406],[.465,2.172],[.465,.16]]
  const P=(a,b,v=0)=>[x+a,b,34.026-v]
  const points=outline.map(([a,b])=>P(a,b))
  around(points,(a,b)=>{tri(a,b,P(0,1.608,.002),plum,'#56234a','#a35b86');rod(a,b,.021,gold)})
  for(const y of [.17,.51,.877,2.135])box(x,y,34,.919,.032,.074,gold)
  for(const y of [.344,.695])for(const s of [-1,1]){
   const X=x+s*.218
   box(X,y,33.99,.389,.296,.072,d)
   quad([X-.18,y-.13,33.95],[X+.18,y-.13,33.95],[X+.18,y+.13,33.95],[X-.18,y+.13,33.95],d,c,l,c)
   box(X,y+.031,33.943,.38,.022,.015,gold)
   star(front(X,y+.021,33.927),.06)
  }
  star(front(x,2.322,34.013),.165)
  rod(P(0,.87,.084),P(0,1.85,.084),.026,gold)
  bead(x,1.86,33.915,.165,.182,.111,l)
  for(const s of [-1,1])ctx.put('stone',x+s*.064,floor+1.856,33.826,.045,.067,.019,plum,0,0,-.53*s,true)
  for(let k=0;k<2;k++)for(let n=-3;n<=3;n++){
   const w=1-k*.24,b=n*.104*w,h=1.024+Math.abs(n)*.064+k*.215
   const a=P(0,1.686,.134),B=P(b-.07,h+.147,.142+.066*k),C=P(b,h,.178+.066*k),D=P(b+.071,h+.147,.142+.066*k)
   tri(a,B,C,l,d,c);tri(a,C,D,cream,l,c)
  }
  drop(x,1.665,33.846,.053,.086)
 }

 // The new wand holder clips to the back of the existing Calyx dish.
 // The reversible stylus and original six-petal demonstration stay free.
 for(const y of [.206,.856,1.125])base(37,y,31.7,y>.98?.479:y>.7?.609:.505,y>.98?.479:y>.7?.609:.505,.024,bronze,gold)
 base(37.07,1.14,32.075,.264,.077,.109,berry,gold)
 for(let j=-2;j<=2;j++){
  const X=37.07+.249*j,Y=1.807+.073*(2-Math.abs(j))+.108*(j%2),Z=32.073
  const stick=t=>[37.07+.099*j+.15*j*t,1.23+(Y-1.23)*t,Z]
  rod(stick(0),stick(1),.025,gold)
  for(let n=0;n<7;n++){
   const a=stick(n/7),b=stick((n+.5)/7)
   quad([a[0]-.03,a[1],Z-.024],[a[0]+.029,a[1]+.036,Z-.024],[b[0]+.026,b[1]+.03,Z-.025],[b[0]-.026,b[1],Z-.025],paints[4+j],shine,paints[4+j],cream)
  }
  if(j===-1)planet(X,Y,Z,.108,'#e47bff')
  else if(j===1)for(let n=-2;n<=2;n++){
   tri([X,Y-.097,Z],[X+.08*n-.047,Y+.127-.045*Math.abs(n),Z],[X+.08*n+.047,Y+.128-.045*Math.abs(n),Z],cream,opal[n+2],opal[n+3])
  }
  else star(front(X,Y,Z),j?.1:.177,5,j?opal[2+j]:gold)
 }

 // A small counter mascot perched on a velvet stand. The fan is split
 // into folded opal vanes, with warm colour reflected on the undersides.
 {
  const x=33.98,z=28.92
  const local=(a,y,d=0)=>[x+.59*a+.807*d,y,z+.807*a-.59*d]
  base(x,1.611,z,.28,.22,.033,plum,gold)
  const blob=(a,y,d,w,h,r,col,roll=0)=>{
   const [X,Y,Z]=local(a,y,d)
   const q=new T.Quaternion().setFromEuler(new T.Euler(0,.939,roll,'YXZ'))
   ctx.put('round',X,floor+Y,Z,w,h,r,col,q,0,0,true)
  }
  blob(0,1.842,0,.221,.29,.159,'#713068')
  for(let k=-5;k<=5;k++){
   const a=k*.363,r=.554+.051*cos(k*2.24)
   const vane=(b,l,d)=>local(sin(b)*l,2.219+cos(b)*l,d)
   const root=vane(a,.159,-.121),tip=vane(a,r,-.1),R=vane(a+.204,r*.773,-.144),L=vane(a-.204,r*.773,-.144)
   tri(root,L,tip,'#7866c9',opal[(k+6)%6],shine)
   tri(root,tip,R,'#584992',opal[(k+7)%6],'#c2b9ff')
  }
  blob(0,2.209,0,.34,.263,.233,'#c1bcff')
  blob(0,2.123,.047,.265,.187,.197,'#dddcff')
  for(const s of [-1,1]){
   blob(s*.152,2.207,.193,.102,.07,.038,'#51204d',s*.23)
   blob(s*.141,2.205,.226,.042,.053,.018,'#e68550',s*.23)
   blob(s*.135,2.214,.244,.024,.039,.011,plum,s*.23)
   blob(s*.145,2.238,.252,.011,.017,.007,shine)
   blob(s*.158,1.799,.075,.075,.163,.081,gold,-s*.28)
   blob(s*.213,1.916,.111,.053,.153,.064,'#adaefa',s*.333)
   blob(s*.207,2.021,.114,.106,.056,.083,'#c3caff',s*.46)
   blob(s*.201,2.099,.181,.041,.019,.019,'#ffa3cb')
  }
  drop(...local(0,2.376,.199),.043,.071)
  tri(local(-.056,2.109,.249),local(.056,2.107,.249),local(.006,2.072,.248),plum,plum,berry)
  star((a,b,d)=>local(a,1.886+b,.161+d),.081)
 }

 // Shards of chandelier light in the cut pink tile. The dark inset runs
 // to the toes of the counters. The stars and orbit are flush carpet inlays.
 const tile=['#f7a2bb','#f9b5bc','#e984a6','#ffcab2','#efa0b2','#e08bb2']
 for(let i=0;i<16;i++)for(let k=0;k<15;k++){
  const x=32.5+.45*i,z=26.5+.5*k
  if(z>=30&&z<=33&&x<38.7)continue
  const at=(a,b)=>[x+a*.45,.003,z+b*.5]
  const corners=[at(0,0),at(1,0),at(1,1),at(0,1)]
  const n=(k*13+i*5)%6,o=at(.5+.14*sin(k+i),.5+.13*cos(i*3-k))
  const dark=z===28&&x<37.5||x>=38.8&&z>=29
  around(corners,(a,b,j)=>tri(a,b,o,tile[n],tile[(j+n)%6],dark?'#b85c81':(k+i*7+j)%9?'#f799b0':'#ffdfac'))
 }
 // Darken the leading tile edges under the two counters.
 quad([left,.005,28.556],[right,.005,28.556],[right,.005,28.368],[left,.005,28.368],'#753359','#82324c','#d880a3','#d985a2')
 quad([39.11,.006,28.9],[39.11,.006,33.4],[38.923,.006,33.4],[38.923,.006,28.9],'#79324c','#9b4667','#d78098','#e594a3')
 const rug=(x,z)=>(a,b)=>[x+a,.027,z+b]
 for(const z of [30.086,33.414])box(36.325,.026,z,5.156,.002,.016,'#df975d')
 for(const x of [33.757,38.893])box(x,.026,31.75,.016,.002,3.327,'#df975d')
 for(const [x,z,r] of [[38.084,30.619,.633],[35.516,32.981,.674]]){
  const P=rug(x,z)
  const loop=s=>ring(42,a=>P(r*s*cos(a),r*s*(.489*sin(a)+.22*cos(a))))
  strip(loop(1),loop(.977),'#eeab70','#bb7597')
  star(rug(x+.301,z+.057),.171)
  star(rug(x-.177,z-.024),.084)
 }
 for(let n=0;n<13;n++){
  star(rug(33.997+n*.38,30.218+.08*sin(n*4)),n%3?.044:.082)
  star(rug(38.528+.139*sin(n*5),30.995+n*.187),n%3?.039:.082)
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 mesh.position.y=floor
 mesh.name='Opal Atelier · cut silk, enamel pins and dress-up gallery'
 ctx.groups.jewelry2.add(mesh)
}
