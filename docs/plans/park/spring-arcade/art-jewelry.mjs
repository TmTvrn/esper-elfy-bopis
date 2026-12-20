// Art Room (#45) seat: art-jewelry. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Plume Shard pin spinner (Products #38), in the Opal Atelier jewelry section (A1, level 2) with the Calyx Orbit demo and the jewelry
// counter (art-jewelry2.mjs). Moved here from the L6 release-glass end (15.1, 6, 53.3) by Steven's "one jewelry section" call, then
// (atelier seat) tucked inside A1 as the south bookend of the jewelry counter, on its own lit pad at (39.4, 28.3).
// Plume Shard language, read from #38: a black card, a fine silver triangle, an overlapping fan of iridescent
// teal vanes, one tall pale opal vane, silver rivets and a single contrasting jewel. Every pin below reuses those parts.
import * as T from 'three'
import {V,ctx,cos,sin} from './model.mjs'
const PI=Math.PI
const ink='#14131b',card='#1c1b26',silver='#d2d9df',steel='#8a95a1',opal='#f6e6cf'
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
 const qy=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a)
 const qz=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),a)
 const qx=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),a)
 // A face frame: origin plan (cx,cz) at floor height fy, outward normal at heading th (0 = east, anticlockwise to north).
 // Local u runs left-to-right as seen from outside, h is height above fy, v is out of the face.
 function frame(cx,fy,cz,th){
  const ry=th+PI/2,tx=-sin(th),tz=cos(th),nx=cos(th),nz=sin(th)
  const at=(u,h,v)=>[cx+u*tx+v*nx,fy+h,cz+u*tz+v*nz]
  // part(kind, centre u,h,v, half-extents or size w,h,d, colour, roll in the face plane, tilt about local x, lit)
  const part=(k,u,h,v,w,hh,d,c,roll=0,tilt=0,lit=false)=>{
   const [X,Y,Z]=at(u,h,v)
   if(!roll&&!tilt)put(k,X,Y,Z,w,hh,d,c,0,ry,0,lit)
   else put(k,X,Y,Z,w,hh,d,c,qy(ry).multiply(qz(roll)).multiply(qx(tilt)),0,0,lit)
  }
  return {at,part,ry}
 }

 // ---- Pin vocabulary -------------------------------------------------------------------------------------
 // Pins are drawn in a face frame f at (u,h), s = pin height in metres, layer offset v from the card surface.
 function vane(f,u,h,v,s,len,wid,a,c){          // one ellipsoid vane hanging along angle a from straight down
  const dx=sin(a)*len/2,dy=-cos(a)*len/2
  f.part('seed',u+s*dx,h+s*dy,v,s*wid,s*len/2,s*.035,c,a)
 }
 const rivet=(f,u,h,v,s)=>f.part('seed',u,h,v,s,s,s*.8,silver)
 // The jewel is a flat lit triangle in a small silver bezel, the one contrasting colour on the pin.
 function jewel(f,u,h,v,s,c){
  f.part('tri',u,h-s*.09,v,s*.2,s*.17,s*.06,silver)
  f.part('tri',u,h-s*.075,v+s*.03,s*.14,s*.12,s*.05,c,0,0,true)
 }
 // 1. Fan pin: #38 in miniature. Three tiers of vanes cascade from a top jewel with one tall opal vane.
 function fan(f,u,h,v,s,w){
  const px=u,py=h+s*.42
  for(const [a,l,wd,c] of [[84,.56,.1,w.back],[66,.7,.115,w.mid],[46,.84,.12,w.mid]])for(const sg of [-1,1])vane(f,px,py,v,s,l,wd,sg*a*PI/180,c)
  for(const [a,l,wd,c] of [[24,.9,.125,w.front],[0,1,.13,opal]])for(const sg of (a?[-1,1]:[1]))vane(f,px,py,v+s*.015,s,l,wd,sg*a*PI/180,c)
  vane(f,px,py,v+s*.035,s,.72,.07,0,w.tip)
  rivet(f,px,py-s*.18,v+s*.05,s*.03);rivet(f,px-s*.14,py-s*.1,v+s*.04,s*.025);rivet(f,px+s*.14,py-s*.1,v+s*.04,s*.025)
  jewel(f,px,py+s*.06,v+s*.04,s,w.jewel)
 }
 // 2. Quill pin: one tall opal vane on a silver shaft, with a teal tip and two small base vanes.
 function quill(f,u,h,v,s,w){
  vane(f,u-s*.17,h-s*.32,v,s,.46,.07,-.5,w.mid);vane(f,u+s*.17,h-s*.32,v,s,.46,.07,.5,w.mid)
  f.part('seed',u,h,v+s*.02,s*.15,s*.5,s*.04,opal)
  f.part('seed',u,h+s*.3,v+s*.05,s*.1,s*.2,s*.04,w.tip)
  f.part('box',u,h,v+s*.07,s*.018,s*1.08,s*.02,silver)
  jewel(f,u,h+s*.47,v+s*.07,s*.8,w.jewel)
 }
 // 3. Triangle pin: the fine silver triangle of the card as a frame round a single teal vane.
 function tri(f,u,h,v,s,w){
  const a=.4608
  f.part('box',u,h-s*.4,v,s*.9,s*.026,s*.03,silver)
  f.part('box',u-s*.21,h+s*.02,v,s*.026,s*.95,s*.03,silver,-a)
  f.part('box',u+s*.21,h+s*.02,v,s*.026,s*.95,s*.03,silver,a)
  vane(f,u,h+s*.2,v,s,.6,.11,0,w.mid)
  vane(f,u,h+s*.2,v+s*.012,s,.44,.06,0,w.tip)
  f.part('seed',u,h-s*.12,v+s*.03,s*.05,s*.2,s*.03,opal)
  jewel(f,u,h+s*.44,v+s*.05,s*.8,w.jewel)
 }
 // 4. Orbit pin: a silver crescent and a bead with three vanes hanging from it, after the small crescent hook on the card.
 function orbit(f,u,h,v,s,w){
  f.part('post',u,h+s*.1,v,s*.34,s*.03,s*.34,silver,0,PI/2)
  f.part('post',u+s*.1,h+s*.13,v+s*.02,s*.3,s*.03,s*.3,card,0,PI/2)
  f.part('seed',u+s*.3,h+s*.36,v+s*.02,s*.05,s*.05,s*.04,silver)
  for(const a of [-.34,0,.34])vane(f,u+s*(-.06+a*.25),h-s*.18,v+s*.01,s,.56-Math.abs(a)*.3,.07,a,Math.abs(a)>0?w.mid:w.front)
  rivet(f,u-s*.06,h-s*.2,v+s*.04,s*.03)
 }
 // 5. Wing pin: a wide spread of vanes, the open position of the reversible clasp.
 function wing(f,u,h,v,s,w){
  const py=h+s*.1
  for(const [a,l,wd,c] of [[80,.62,.075,w.back],[62,.58,.08,w.mid],[44,.5,.08,w.front]])for(const sg of [-1,1])vane(f,u,py,v,s,l,wd,sg*a*PI/180,c)
  vane(f,u,py,v+s*.02,s,.46,.1,0,opal)
  jewel(f,u,py+s*.04,v+s*.04,s,w.jewel)
  rivet(f,u-s*.3,py-s*.22,v+s*.05,s*.025);rivet(f,u+s*.3,py-s*.22,v+s*.05,s*.025)
 }
 // 6. Clasp pin: an inverted silver fan plate hanging three vanes, the pink stone set above.
 function clasp(f,u,h,v,s,w){
  for(const [a,l,c] of [[-.45,.55,w.mid],[0,.75,w.front],[.45,.55,w.mid]])vane(f,u+s*a*.25,h+s*.2,v,s,l,.1,a,c)
  f.part('half',u,h+s*.28,v+s*.03,s*.62,s*.34,s*.05,silver,PI)
  for(const k of [-1,0,1])rivet(f,u+s*k*.16,h+s*.22,v+s*.06,s*.028)
  jewel(f,u,h+s*.34,v+s*.07,s*1.1,w.jewel)
 }
 const PINS=[fan,quill,tri,orbit,wing,clasp]

 // ---- The spinner ----------------------------------------------------------------------------------------
 // Stands at the south end of the jewelry counter (x 39.1..40, z 28.9..33.4), centre (39.4, 28.3), footprint about x 38.85..39.95,
 // z 27.75..28.85, on a lit round pad (art-jewelry2.mjs). 1.3 m of aisle to the knit-rail island end (x 37.5), 0.2 m to the end of the
 // A1/E run (z 27.5, so the two read as one wall), and the cards stay inside the open east edge (x 40).
 const CX=39.4,CZ=28.3,TH0=PI+.35
 const base=frame(CX,Y0,CZ,0)
 // plinth: black drum with a silver band and a top collar
 base.part('post',0,.17,0,.4,.34,.4,ink)
 base.part('post',0,.35,0,.43,.035,.43,silver)
 base.part('post',0,.52,0,.34,.05,.34,steel)
 // silver mast up through the four cards
 base.part('post',0,1.24,0,.04,1.45,.04,silver)
 // four card faces round the mast, rotated by 20 degrees so no face looks straight at the glass
 const CW=.5,CH=1.32,CY=.58,ROWS=5
 for(let k=0;k<4;k++){
  const th=TH0+k*PI/2,w=WAYS[k],f=frame(CX,Y0,CZ,th),D=.26
  f.part('box',0,CY+CH/2,D,CW,CH,.03,card)
  // silver keyline frame and a lit jade header strip so the card reads at a distance
  for(const s of [-1,1])f.part('box',s*(CW/2-.008),CY+CH/2,D+.018,.016,CH-.02,.01,silver)
  f.part('box',0,CY+.012,D+.018,CW-.02,.016,.01,silver)
  f.part('box',0,CY+CH-.012,D+.018,CW-.02,.016,.01,silver)
  f.part('box',0,CY+CH-.05,D+.02,CW-.07,.022,.008,w.tip,0,0,true)
  // five peg rows of two pins; a thin silver lip sits under each row
  for(let i=0;i<ROWS;i++){
   const hy=CY+.2+i*.225
   f.part('box',0,hy-.105,D+.03,CW-.06,.012,.035,steel)
   for(let j=0;j<2;j++)PINS[(i*2+j+k*3)%6](f,(j?.12:-.12),hy,D+.025,.19,w)
  }
 }
 // head cap and the #38 hero card: black card on its brushed silver foot, silver triangle, the full fan, the name below
 const top=frame(CX,Y0,CZ,0)
 top.part('post',0,1.93,0,.3,.04,.3,steel)
 top.part('post',0,1.99,0,.04,.12,.04,silver)
 for(const face of [0,1]){
  const f=frame(CX,Y0,CZ,TH0+PI*face)
  if(!face)f.part('box',0,2.03,0,.72,.06,.2,steel)               // brushed silver foot, as under the card in #38
  f.part('box',0,2.51,0,.68,.9,.04,card)
  // fine silver triangle, apex up, with the full fan and its jewel inside it
  f.part('box',0,2.2,.025,.54,.014,.01,silver)
  for(const sg of [-1,1])f.part('box',sg*.13,2.55,.025,.014,.7467,.01,silver,sg*.3555)
  fan(f,0,2.58,.03,.48,WAYS[0])
  if(!face)sign('Plume Shard',...f.at(0,2.12,.026),.5,.1,'#14131b',f.ry,'#d2d9df')
 }
}
