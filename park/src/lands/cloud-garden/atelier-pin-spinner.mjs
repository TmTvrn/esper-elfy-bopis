// The Plume Shard pin spinner (product sheet #38) at the south end of the Opal Atelier jewelry counter, on its own lit pad.
// Plume Shard language, from the sheet: a black card, a fine silver triangle, an overlapping fan of iridescent teal vanes, one
// tall pale opal vane, silver rivets and a single contrasting jewel. Every pin below reuses those parts. The build also draws the
// atelier court round the counter.
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import {turnY,turnZ,turnX} from '../../core/quaternions.mjs'
import {buildAtelierCourt} from './atelier-court.mjs'
const PI=Math.PI
const ink='#14131b',card='#1c1b26',silver='#d2d9df',steel='#8a95a1',opal='#f6e6cf',shadow='#0c0b12'
// Four colourways. Each keeps the teal-to-green family of the card and takes one contrasting jewel.
const WAYS=[
 {back:'#0b4a50',mid:'#127a74',front:'#26a07a',tip:'#3dc4a8',jewel:'#e0308f'},
 {back:'#16385e',mid:'#235c94',front:'#2f86b4',tip:'#4db6d0',jewel:'#f2a93b'},
 {back:'#0d4a3c',mid:'#18805b',front:'#37ad6e',tip:'#8fd98a',jewel:'#ff7a59'},
 {back:'#2c2a66',mid:'#3f58a0',front:'#2b9a96',tip:'#53cdb4',jewel:'#8ff0c8'}
]
export default function buildPinSpinner(){
 const {put,sign,group}=ctx
 group('jewelry2')   // spinner now stands in the Opal Atelier, level 2
 const Y0=12.08                              // level 2 floor finish
 buildAtelierCourt(Y0)
 
 
 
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
 // z 27.75..28.85, on a lit round pad (atelier-jewelry-counter.mjs). 1.3 m of aisle to the knit-rail island end (x 37.5), 0.2 m to the end of the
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
