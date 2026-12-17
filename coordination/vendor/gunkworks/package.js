// All dimensions in package millimetres. One rear crease, an independent
// front tongue, two dust flaps and the real four-foot tray from the shelf.
import * as T from 'three'
import {bake,part} from 'floor/wonder.js'
import {carton,film,print,printFaces} from 'floor/gunkworks-kit.js'
import {enamel,linkage,mixingSet} from 'floor/gunkworks-pump.js'

const {PI,sin,cos}=Math
export const smooth=(a,b,v)=>{
  const x=Math.min(1,Math.max(0,(v-a)/(b-a)))
  return x*x*(3-2*x)
}

function hinge(parent,x,y,z,...pieces){
  const joint=new T.Group()
  joint.position.set(x,y,z)
  parent.add(joint)
  for(const piece of pieces){
    joint.add(piece)
    piece.position.sub(joint.position)
  }
  return joint
}

function foldingCarton(){
  const frame=new T.Group(),lid=new T.Group(),tab=new T.Group(),tray=new T.Group()
  const flaps=[new T.Group(),new T.Group()],paper=enamel(),ink=print()
  const panel=g=>bake(g,paper)
  carton(frame,{lid,tab,tray,flaps})
  const box=new T.Group()
  box.name='Reverse tuck carton'
  box.add(panel(frame),new T.Mesh(printFaces('body'),ink),film())
  const top=hinge(box,0,319,-198.3,panel(lid),new T.Mesh(printFaces('lid'),ink))
  top.name='Lid'
  const tongue=hinge(top,0,-.3,195.9,panel(tab))
  tongue.name='Top tongue'
  tongue.children[0].position.sub(top.position)
  const ears=flaps.map((piece,i)=>hinge(box,(i?1:-1)*208,317.55,-100,panel(piece)))
  ears[0].name='Left flap'
  ears[1].name='Right flap'
  function fold(t){
    const lift=smooth(0,.228,t),flap=smooth(.201,.345,t)
    const angle=lift*2.018
    top.rotation.x=-angle
    // Clear all 40 mm before unfolding the tongue or it clips the face.
    tongue.rotation.x=angle*(1-smooth(.24,.98,angle))-1.49*smooth(.24,.98,angle)
    ears[0].rotation.z=1.91*flap
    ears[1].rotation.z=-ears[0].rotation.z
  }
  return {box,fold,tray:panel(tray)}
}

function slideHose(set){
  // Intermediate handles solve for 102.22 mm of tubing at each separation.
  const poses=[set,...[-8.884,-11.674,-14.779,-18.263,-22.226,-26.841,-32.455,-40]
    .map((z,i)=>linkage(41*(i+1)/8,z))]
  const targets=['clear','collars']
  const clips=poses.map(sample=>targets.map(key=>sample[key].geometry))
  for(const key of targets)set[key].geometry=set[key].geometry.clone()
  let prev=-1
  return t=>{
    if(t===prev)return
    prev=t
    const lo=Math.min(7,Math.floor(t*8)),f=t*8-lo
    set.cup.position.x=set.whisk.position.x=119+41*t
    for(const [i,target] of targets.entries()){
      const geometry=set[target].geometry
      for(const name of ['position','normal']){
        const a=clips[lo][i].attributes[name].array,b=clips[lo+1][i].attributes[name].array
        const attr=geometry.attributes[name]
        for(let k=0;k<a.length;k++)attr.array[k]=a[k]+(b[k]-a[k])*f
        attr.needsUpdate=true
      }
      geometry.computeBoundingSphere()
    }
  }
}

function platform(){
  const g=new T.Group()
  const disc=new T.CylinderGeometry(1,1,1,72)
  for(const [r,h,y,c] of [
    [245,19,-14,0x35163b],[243,4,-22,0x170e26],[247,3,-19,0xd07522],
    [246,4,-6,0x84f105],[243,4,-3,0x522369],[241,1,-.5,0x190f25]
  ])part(g,disc,c,0,y,-100,r,h,r)
  const tick=new T.BoxGeometry()
  for(let i=0;i<60;i++){
    const a=i*PI/30,l=i%5?4:10
    part(g,tick,i%5?0xff8a22:0xffde45,232*sin(a),.28,-100+232*cos(a),2.55,.64,l).rotation.y=a
  }
  for(const r of [221,224]){
    part(g,new T.TorusGeometry(r,.86,5,72),0xd54390,0,.12,-100).rotation.x=PI/2
  }
  return bake(g,enamel())
}

function worktop(){
  const table=platform()
  table.scale.set(.91,1,.845)
  table.position.z=-15.5
  for(const [x,z,w,d,color] of [[-56.5,-89,115,91,0x47e9d7],[139.5,-100,64,64,0xc2ff13]]){
    const pad=new T.Mesh(new T.CircleGeometry(1,48),new T.MeshBasicMaterial({vertexColors:true}))
    const tint=new T.Color(),colors=[]
    for(let i=0;i<pad.geometry.attributes.position.count;i++)
      colors.push(...tint.set(i?0x311636:0x02010a).toArray())
    pad.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    pad.rotation.x=-PI/2
    pad.position.set(x/.91,.11,(z+15.5)/.845)
    pad.scale.set(w/.91,d/.845,1)
    const ring=new T.Mesh(new T.RingGeometry(.963,1,48),new T.MeshBasicMaterial({color}))
    ring.position.z=.035
    pad.add(ring)
    table.add(pad)
  }
  return table
}

// The split station raises the tray to the window edge before deploying
// the loose set. A 34 cm lift clears the shell and both side flaps.
export const unboxed=.547
export function station(){
  const root=new T.Group(),deck=platform()
  root.position.z=100
  const {box,fold,tray}=foldingCarton()
  const set=mixingSet(),slide=slideHose(set),rack=new T.Group()
  const toy=new T.Group()
  toy.add(set.body,set.whisk,set.cup,set.clear,set.collars)
  rack.add(box,deck)
  const rails=[]
  for(const s of [-1,1]){
    const rod=new T.Mesh(new T.CylinderGeometry(7,7,1,12),new T.MeshPhongMaterial({color:0xb77d5d,shininess:76}))
    rod.position.set(s*184,0,-103)
    rails.push(rod)
  }
  const table=worktop()
  tray.name='Standing insert'
  root.add(rack,table,tray,toy,...rails)
  function pose(t){
    const lift=smooth(.344,unboxed,t),release=smooth(unboxed,.765,t)
    const split=smooth(.774,1,t),rise=smooth(.666,.814,t)
    const up=lift*80*(1-smooth(.76,1,t))
    fold(t)
    rack.visible=t<.766
    rack.position.y=-260*lift-814*release
    table.visible=t>.665
    table.position.y=up+17.81-680*(1-rise)
    tray.position.y=up-496*smooth(.625,.752,t)
    tray.visible=t<.752
    for(const rod of rails){
      rod.visible=lift>0&&t<.707
      rod.position.y=(tray.position.y+rack.position.y)*.5
      rod.scale.y=tray.position.y-rack.position.y
    }
    toy.position.set(-20.5*split,up,0)
    toy.visible=t<1
    slide(split)
  }
  pose(0)
  return {root,pose}
}
