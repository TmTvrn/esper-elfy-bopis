import { shaft } from './lift-shaft.js'
// The lantern's origin is the standing surface, midway between the gates.
// The lift controller supplies absolute height and both opening fractions.
import {
  BoxGeometry, CircleGeometry, DoubleSide, Group, MeshBasicMaterial,
  OctahedronGeometry, PlaneGeometry, Shape, ShapeGeometry, SphereGeometry,
  TorusGeometry, TubeGeometry, CubicBezierCurve3, Vector3
} from 'three'
import { bake, part } from './wonder.js'

const plum=0x392855, violet=0x754bb0, lilac=0xd5a6ff, pink=0xff91bf
const deep=0x09515f, jade=0x18bca4, mint=0x90ffe5, gold=0xffbd48
const brass=0xc86929, silk=0xfff4c2
const pi=Math.PI, sides=[-1,1]
const block=new BoxGeometry(), bead=new SphereGeometry(1,10,6)
const gem=new OctahedronGeometry(1), disk=new CircleGeometry(1,40)
const ring=new TorusGeometry(1,.022,5,48)
const plane=new PlaneGeometry()
const box=(g,c,...args)=>part(g,block,c,...args)
const dot=(g,c,...args)=>part(g,bead,c,...args)
function scroll(g,c,r,...points){
  const path=new CubicBezierCurve3(...points.map(p=>new Vector3(...p)))
  part(g,new TubeGeometry(path,14,r,5),c,0,0,0)
}

// Two open harp hoops after Twill, each a gold outer rail and a brass
// inner rail bridged by three strings with pulse beads. The rails never
// close, so the crest reads as an instrument, not wings. A single lens
// rides the spool between them. Both faces are finished.
const TILT=.21, SHRINK=.9
function harp(g){
  const crest=new Group()
  crest.position.y=2.59
  g.add(crest)
  const beads=[mint,pink,silk]
  for(const side of sides){
    const hoop=new Group()
    if(side<0)hoop.rotation.y=pi
    // Lean each hoop about 12° outward from its spool end so the pair reads
    // as two harps rather than a pair of spectacles. Stay in the old box.
    // Pivot on the spool end of the rails at (.07,.33) and scale to fit.
    const k=TILT?SHRINK:1,c=Math.cos(TILT),sn=Math.sin(TILT)
    hoop.rotation.z=-TILT
    hoop.scale.setScalar(k)
    hoop.position.set(side*(.07-k*(.07*c+.33*sn)),.33-k*(-.07*sn+.33*c)+(TILT?.065:0),0)
    crest.add(hoop)
    const rail=(c,r,...pts)=>scroll(hoop,c,r,...pts.map(([x,y])=>[x,y,0]))
    // Outer rail: up from the spool, over the top and down to an open end.
    rail(gold,.024,[.07,.36],[.15,.79],[.6,.86],[.74,.62])
    rail(gold,.024,[.74,.62],[.79,.44],[.77,.17],[.66,.08])
    rail(violet,.012,[.08,.37],[.16,.77],[.59,.84],[.72,.61])
    // Inner rail: a shallow neck that stops short of the outer end.
    rail(brass,.018,[.09,.3],[.25,.27],[.46,.35],[.59,.24])
    dot(hoop,gold,.66,.08,0,.038)
    dot(hoop,lilac,.59,.24,0,.032)
    for(const [i,[x0,y0,x1,y1]] of [[.22,.294,.25,.76],[.38,.31,.45,.82],[.53,.29,.66,.72]].entries()){
      rail(silk,.006,[x0,y0],[x0+(x1-x0)*.33,y0+(y1-y0)*.33],[x0+(x1-x0)*.66,y0+(y1-y0)*.66],[x1,y1])
      const t=.45+.08*i, x=x0+(x1-x0)*t, y=y0+(y1-y0)*t
      dot(hoop,gold,x,y,0,.036,.036,.026)
      dot(hoop,beads[i],x,y,0,.028,.028,.034)
    }
  }
  // Spool, cap and the lens, finished on both faces.
  dot(crest,plum,0,.307,0,.084,.214,.089)
  part(crest,gem,gold,0,.325,0,.083,.185,.105)
  dot(crest,gold,0,.499,0,.065)
  dot(crest,silk,0,.105,0,.04,.08,.04)
  for(const face of sides){
    part(crest,ring,gold,0,.36,face*.094,.068,.068,.068)
    const glass=(c,r,z)=>{const o=part(crest,disk,c,0,.36,face*z,r,r,1);o.rotation.y=face<0?pi:0;return o}
    glass(deep,.064,.096)
    glass(mint,.05,.099)
    // An off-centre glint reads as glass, not a pupil.
    glass(silk,.014,.102).position.set(-.024*face,.385,face*.102)
  }
}

function cabin(frame,glass){
  // Flush compass inlay, underside lantern and warm ceiling medallion.
  box(frame,plum,0,-.05,0,1.794,.08,2.034)
  box(frame,gold,0,-.036,0,1.798,.026,2.038)
  box(frame,deep,0,-.006,0,1.777,.012,2.012)
  box(frame,plum,0,2.482,0,1.79,.13,2.026)
  box(frame,gold,0,2.513,0,1.798,.04,2.038)
  box(frame,violet,0,2.561,0,1.726,.052,1.96)
  for(const ceiling of [false,true]){
    const y=ceiling?2.414:.002,d=ceiling?-1:1
    const flat=(geo,c,x,b,z,w,h,a=0)=>{
      const o=part(frame,geo,c,x,y+b*d,z,w,h,.1)
      o.rotation.set(-d*pi/2,0,a)
    }
    flat(disk,ceiling?lilac:violet,0,0,0,.664,.664)
    flat(ring,gold,0,.003,0,.664,.664)
    flat(ring,ceiling?silk:mint,0,.003,0,.604,.604)
    for(let i=0;i<12;i++){
      const a=i*pi/6
      flat(disk,i%2?(ceiling?pink:jade):(ceiling?silk:lilac),.372*Math.sin(a),.004,.372*Math.cos(a),.069,.198,d*a)
    }
    flat(disk,gold,0,.006,0,.191,.191)
    flat(disk,ceiling?silk:plum,0,.008,0,.145,.145)
    if(!ceiling)part(frame,gem,mint,0,.012,0,.056,.005,.123)
  }
  for(const s of sides){
    // Clear glass above a low rail. All scrollwork stays out of the eye band.
    part(glass,plane,0xa2f8f9,s*.856,1.226,0,1.906,2.39,1).rotation.y=pi/2
    for(const [y,h,c] of [[.062,.1,violet],[.135,.026,gold],[.716,.044,gold],[2.366,.07,lilac]])
      box(frame,c,s*.859,y,0,.052,h,1.947)
    for(const k of sides){
      const x=s*.857,z=k*.962
      box(frame,plum,x,1.21,z,.079,2.42,.081)
      box(frame,gold,s*.89,1.21,k*.983,.016,2.42,.027)
      box(frame,lilac,s*.84,1.21,k*.999,.023,2.42,.021)
      for(const y of [.14,.7,2.33])box(frame,gold,x,y,z,.085,.071,.11)
      scroll(frame,gold,.013,[x,.152,0],[x,.224,k*.43],[x,.765,k*.76],[x,.511,k*.822])
      scroll(frame,jade,.012,[x,.168,0],[x,.45,k*.27],[x,.136,k*.51],[x,.452,k*.57])
      dot(frame,mint,x,.511,k*.822,.032,.052,.04)
      scroll(frame,gold,.016,[x,2.052,z],[x,2.348,k*.722],[x,2.33,k*.412],[x,2.39,0])
      scroll(frame,brass,.022,[s*.774,2.58,k*.895],[s*.73,2.63,k*.608],[s*.437,2.724,k*.342],[s*.063,2.62,0])
      dot(frame,gold,s*.78,2.594,k*.896,.063,.037,.063)
    }
    for(let i=-4;i<=4;i++)dot(frame,i%2?gold:silk,.179*i,2.456,s*1.012,.023,.023,.007)
  }
  harp(frame)
}

// A flexible glazed gate follows a quarter-circle into each inside pocket.
// Author it flat, then bend only while opening or closing. No panel swings
// into the rider's space or projects onto the landing.
function gate(frame,glass){
  const strip=new BoxGeometry(1,1,1,40,1,1)
  const window=new PlaneGeometry(1,1,40,1)
  for(const s of sides){
    const mid=s*.423
    part(glass,window,0xc7f8ff,mid,1.209,0,.802,2.292,1)
    for(const [y,h,c] of [[.054,.085,violet],[.116,.022,gold],[2.354,.034,gold],[2.398,.036,plum]])
      part(frame,strip,c,mid,y,0,.838,h,.019)
    box(frame,gold,s*.012,1.21,0,.022,2.392,.021)
    box(frame,plum,s*.027,1.21,0,.009,2.39,.019)
    for(const y of [.37,2.106]){
      part(frame,gem,gold,s*.086,y,0,.074,.182,.018)
      part(frame,gem,jade,s*.086,y,0,.051,.137,.0195)
      dot(frame,silk,s*.086,y,0,.022,.046,.0199)
    }
    for(let i=0;i<7;i++)dot(frame,i%2?mint:lilac,s*(.215+i*.088),.2+.072*Math.sin(i*.87),0,.017,.024,.012)
  }
}

function slide(mesh){
  const pos=mesh.geometry.attributes.position, rest=pos.array.slice()
  const radius=.105, straight=.724, arc=radius*pi/2
  let previous
  return fraction=>{
    const gap=Math.min(1,Math.max(0,fraction))*(straight+arc)
    if(gap===previous)return
    previous=gap
    for(let i=0;i<rest.length;i+=3){
      const x=rest[i],u=Math.abs(x)+gap-straight,r=radius+rest[i+2]
      const theta=Math.min(arc,Math.max(0,u))/radius
      pos.array[i]=Math.sign(x)*(straight+Math.min(u,0)+r*Math.sin(theta))
      pos.array[i+2]=r*Math.cos(theta)-radius-Math.max(0,u-arc)
    }
    pos.needsUpdate=true
    mesh.geometry.computeBoundingSphere()
  }
}

export function addLanternCar(scene){
  const car=new Group()
  car.name='Luna lantern'
  car.position.set(shaft.x,0,shaft.z)
  scene.add(car)
  const enamel=new MeshBasicMaterial({vertexColors:true,side:DoubleSide})
  const crystal=new MeshBasicMaterial({vertexColors:true,side:DoubleSide,transparent:true,opacity:.119,depthWrite:false})
  crystal.forceSinglePass=true
  function pair(build,parent){
    const metal=new Group(),glass=new Group()
    build(metal,glass)
    const meshes=[bake(metal,enamel),bake(glass,crystal)]
    parent.add(...meshes)
    return meshes
  }
  pair(cabin,car)
  const gates=[1,-1].map(k=>{
    const portal=new Group()
    portal.position.z=k
    if(k<0)portal.rotation.y=pi
    car.add(portal)
    return pair(gate,portal).map(slide)
  })
  return function update(y,entryOpen,exitOpen){
    car.position.y=y
    for(const move of gates[0])move(entryOpen)
    for(const move of gates[1])move(exitOpen)
  }
}
