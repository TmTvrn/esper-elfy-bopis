// Die, two layers of foil and shelf hardware in Cabinet 13 game mm.
// The origin is the middle of the lower front edge. +Z faces shoppers.
import {
  BoxGeometry,BufferGeometry,Color,CylinderGeometry,ExtrudeGeometry,Float32BufferAttribute,
  Group,OctahedronGeometry,Shape,ShapeGeometry,SphereGeometry,Vector2
} from 'three'
import {part} from './wonder.js'

const ink=0x1e0f2d,brass=0x92405a,gilt=0xffc75e,cream=0xfff0ce
const brick=new BoxGeometry(),pin=new SphereGeometry(1,8,4),cutStone=new OctahedronGeometry()
const slab=(g,x,y,z,w,h,d,tint)=>part(g,brick,tint,x,y,z,w,h,d)
const poly=points=>new Shape(points.map(([x,y])=>new Vector2(x,y)))
const solid=(shape,depth)=>new ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:3})
const panel=(w,h,c,y=0)=>poly([[-w/2+c,y],[w/2-c,y],[w/2,y+c],[w/2,y+h-c],
  [w/2-c,y+h],[-w/2+c,y+h],[-w/2,y+h-c],[-w/2,y+c]])
const stud=(g,x,y,z,r,paint)=>part(g,pin,paint,x,y,z,r,r,r*.52)

export function opening({aperture,upper,base}){
  const bottom=Math.max(95,Math.round(base*1000)-35),top=upper?645:573
  return {width:aperture,bottom,top}
}

// Recessed roots give each tooth a split silhouette. The same stamp makes
// the three indicator lamps beneath each box and the slots behind them.
export function tooth(){
  const t=new Shape()
  t.moveTo(-12,9)
  t.bezierCurveTo(-12,19,-5,14,0,15)
  t.bezierCurveTo(8,18,13,15,12,7)
  t.lineTo(7,-13)
  t.quadraticCurveTo(5,-20,2,-10)
  t.quadraticCurveTo(0,-2,-2,-10)
  t.quadraticCurveTo(-5,-20,-7,-13)
  t.closePath()
  return solid(t,1.8)
}
const ivory=tooth()

function crest(g,p,s,x,y,z){
  // The shoulder plates, peering skirt and frill each leave their own
  // identifying shape on the folds. Keep all of them outside the cut.
  const {key,foil,accent}=p
  if(key==='madame-devoura'||key==='gorehusk'){
    part(g,cutStone,accent,x,y,z,27,22,4)
    part(g,pin,gilt,x,y,z+3,19,11,4)
    part(g,cutStone,ink,x,y,z+7,3.5,9,1.3)
    stud(g,x-4,y+4,z+8,1.8,cream)
  }else if(key==='mirebelly'){
    for(let n=-1;n<=1;n++)
      part(g,cutStone,n?accent:foil,x+n*12,y,z,9,22,5).rotation.z=-n*.48
    stud(g,x,y-8,z+4,5,cream)
  }else{
    const angle=s*Math.PI/2
    part(g,cutStone,accent,x,y,z,21,24,3)
    part(g,ivory,foil,x,y,z+2,.95).rotation.z=angle
    stud(g,x+9*s,y+6,z+4,2.6,cream)
  }
}

// A folded concertina radiates out from each character. Its last score
// meets the matching dark board. Keep the wall clear of the largest foot
// (Gorehusk reaches 430.34 mm behind the front).
const disc=new CylinderGeometry(1,1,1,44)
function liner(g,p,bottom,top){
  const {paper,foil,accent,key}=p
  const base=p.base*1000,centre=(top+bottom)/2,h=top-bottom
  for(const s of [-1,1]){
    slab(g,302*s,centre+13,-232,6,h+44,488,paper)
    slab(g,298*s,centre,-14,1,h,4,accent)
  }
  const shade=new Color(ink).lerp(new Color(paper),.42)
  slab(g,0,centre+13,-472,600,h+46,4,shade)
  slab(g,0,top+15,-232,600,3,472,shade)
  const fan=new BufferGeometry(),v=[],c=[]
  const folds=key==='mirebelly'?24:key==='gorehusk'?16:32
  const edge=i=>{
    const a=i*Math.PI*2/folds
    const r=i%2===0?.418:.49
    return [r*574*Math.sin(a),r*h*Math.cos(a),0]
  }
  for(let i=0;i<folds;i++){
    v.push(0,0,9,...edge(i+1),...edge(i))
    c.push(...shade.clone().lerp(new Color(accent),i%2 ? .29 : .14).toArray(),
      ...shade.toArray(),...shade.toArray())
  }
  fan.setAttribute('position',new Float32BufferAttribute(v,3))
  fan.setAttribute('color',new Float32BufferAttribute(c,3))
  fan.computeVertexNormals()
  part(g,fan,null,0,centre,-469)
  // The old trim and stage had coincident tops. A velvet slip over the
  // existing base removes that flicker and leaves the same foot datum.
  if(key!=='hushlurk'){
    part(g,disc,paper,0,base-12,-209,291,24.08,263)
    part(g,disc,foil,0,base-4,-209,292,3,264)
    part(g,disc,ink,0,base+.055,-209,286,.03,258)
    part(g,disc,paper,0,base+.085,-209,262,.03,237)
  }else part(g,disc,foil,0,base-12,-209,291,24.08,263)
}

// Look in from the opposite corner to read the hidden portrait. On
// Mab's narrower panel the card ends before the fold in the acetate.
export function pocket(p){
  const side=p.u<1.6?1:-1,hero=p.key==='mab'
  return {side,x:-side*(hero?291.5:299),y:p.upper?390:344,z:hero?-302:-236}
}
function album(g,p){
  const {side,x,y,z}=pocket(p)
  const card=new Group()
  card.position.set(x,y,z)
  card.rotation.y=side*Math.PI/2
  part(card,solid(panel(168,204,7,-102),2),p.foil,0,0,0)
  slab(card,0,0,2.2,160,194,.4,ink)
  for(const s of [-1,1])for(const n of [-1,1]){
    slab(card,s*78,n*88,2.8,7,15,1,p.accent)
    stud(card,s*78,n*88,3.5,2.4,cream)
  }
  g.add(card)
}

export function dress(g,p){
  album(g,p)
  // Mab already has the deeper folded acetate window, brass slider and
  // shoe-wheel liner. A new front there would hide the two secrets.
  if(p.key==='mab'){
    // Fold the wine-coloured end papers over the four exposed ends of
    // the old lime trim. Stay outside the side folds at x ±292.
    for(const s of [-1,1])for(const y of [106,654])
      slab(g,s*310,y,-219,28,39,35,p.paper)
    slab(g,0,650,-190,630,5,410,p.paper)
    part(g,new CylinderGeometry(1,1,1,12),p.paper,0,110,-209,289,22,262)
    return
  }
  const {width,bottom,top}=opening(p)
  const {upper,paper,accent,foil}=p
  liner(g,p,bottom,top)
  const z=upper?32:14
  const portal=d=>panel(width+2*d,top-bottom+2*d,15+d/2,bottom-d)
  const surround=panel(658,top+18,15)
  surround.holes.push(portal(0))
  part(g,solid(surround,5),paper,0,0,z-5)
  for(const [a,b,col] of [[0,3.3,foil],[7,9,accent]]){
    const trim=portal(b)
    trim.holes.push(portal(a))
    part(g,new ShapeGeometry(trim),col,0,0,z+.45)
  }
  // Fold a deep reveal along both sides, leaving the middle completely
  // open. The tallest set of knuckles reaches beyond the old front plane.
  for(const s of [-1,1]){
    const centre=(top+bottom)/2,h=top-bottom
    slab(g,s*317,centre,-96,15,h-20,218,paper)
    slab(g,s*322,centre,z+1,3,h+18,1.8,foil)
    const x=s*(width/4+161)
    for(let i=0;i<3;i++){
      const y=centre+(i-1)*h*.332
      crest(g,p,s,x,y,z+2)
      if(i<2){
        const mid=y+h*.166
        slab(g,x,mid,z+1,2,h*.18,1.6,foil)
        for(const offset of [-1,1])part(g,cutStone,accent,x+offset*5,mid,z+2,5,11,2)
      }
    }
    for(const y of [bottom+4,top-3]){
      stud(g,x,y,z+3,8,foil)
      stud(g,x,y,z+6,4,ink)
    }
  }
  // The vertical stock label sits 59 mm out from the carton. The new
  // plate closes the stock lip and keeps Mirebelly inside the 1520 cap.
  const plate=panel(654,112,14,1)
  part(g,solid(plate,5),paper,0,0,57)
  const lip=panel(652,110,14,2)
  lip.holes.push(panel(644,102,10,6))
  part(g,new ShapeGeometry(lip),foil,0,0,62.7)
  for(const s of [-1,1]){
    const x=s*286
    part(g,cutStone,accent,x,57,62.8,22,32,1.2)
    part(g,ivory,cream,x,57,63.7,1,.99,.45)
    for(const h of [16,98])stud(g,x,h,63,3,gilt)
  }
}

export const drawerY=p=>p.h*1000
export const lampX=i=>214+34*i
export const insertX=i=>-267+17*i
export const insertSize=p=>p.upper?62:88
export const insertDepth=i=>1509+2*i

// Three staggered cards rest in a recess, with a second, matching row of
// tooth lights at the opposite end. Taking any box reveals a dark socket.
export function drawer(root,p){
  const g=new Group()
  g.position.set(p.u*1000,drawerY(p),0)
  const h=p.upper?87:139,back=p.upper?1468:1500
  const {paper,accent,foil}=p
  slab(g,0,0,(back+1505)/2,648,h,1505-back,paper)
  for(const s of [-1,1]){
    slab(g,0,s*(h/2-2.5),1506,648,3,3,foil)
    part(g,cutStone,accent,s*314,0,1506,8,h*.41,5)
    stud(g,s*314,0,1511,4.7,cream)
  }
  const cell=insertSize(p)+7
  slab(g,insertX(1),0,1506,cell+40,cell+3,2,ink)
  slab(g,248,0,1506,108,60,3,ink)
  for(let i=0;i<3;i++)part(g,ivory,brass,lampX(i),0,1508)
  const rim=panel(367,71,11,-35.5)
  rim.holes.push(panel(361,65,8,-32.5))
  part(g,new ShapeGeometry(rim),gilt,0,0,1509)
  slab(g,0,0,1506,359,66,2,ink)
  root.add(g)
}
