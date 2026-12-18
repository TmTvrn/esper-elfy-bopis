// A cutaway companion to the boxed Latch Pocket Hideout at Lockworks.
// Its spring, casements and roller all follow the same thumb slider.
import {
  CatmullRomCurve3,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,
  OctahedronGeometry,PlaneGeometry,SRGBColorSpace,TextureLoader,TubeGeometry,Vector3
} from 'three'
import {bake,part} from './wonder.js'
import {beam,box,disc,hoop,merge,panel,post,rounded,step} from './gearbench-parts.js'
import {
  ink,lead,copper,bronze,gilt,opal,quartz,lilac,cream,rock,slab,stud
} from './workshop-passage-slate.js'

const red=0xdd2b29,oxide=0x771028,lacquer=0xff6042,gold=0xffce57,silver=0xc6d1ef
const jewel=new OctahedronGeometry()
function type(root){
  // Same approved 331 × 104 badge as the original shelf sample.
  const g=new PlaneGeometry(364,364*104/331),uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,(99+331*uv.getX(i))/512,(54+104*uv.getY(i))/512)
  const mat=new MeshBasicMaterial({visible:false})
  if(typeof document!=='undefined'){
    const file='../studies/claude/vendor-production/derivatives/game/faces/studies__matts-latch-hideout/face-512.webp'
    new TextureLoader().load(new URL(file,import.meta.url).href,map=>{
      map.colorSpace=SRGBColorSpace
      map.anisotropy=8
      mat.map=map
      mat.needsUpdate=mat.visible=true
    })
  }
  const face=new Mesh(g,mat)
  face.name='Latch workshop • Pocket Hideout'
  face.position.set(0,138,175)
  root.add(face)
}

function house(root){
  const g=new Group(),lamps=new Group()
  panel(g,ink,[[-347,49],[-197,5],[197,5],[347,49],[347,195],[-347,195]],-6,353,3)
  box(g,lead,0,7,0,386,14,314)
  rounded(g,ink,0,139,169,380,121,10,4)
  for(const y of [81,195])box(g,bronze,0,y,174,369,3,5)
  rounded(g,oxide,0,205,-8,693,18,364,6)
  box(g,gilt,0,209,174,671,4,3)
  // The broad oval clears the rolled door and supports the
  // little locksmith from the back of his den to the front stop.
  post(g,copper,0,216,0,179,6).scale.z=123
  post(g,gold,0,219,0,175,3).scale.z=120
  post(g,lead,0,221,0,166,3).scale.z=115
  box(g,ink,0,426,-196,661,437,17)
  box(g,lead,0,655,-20,660,15,303)
  // Keep both veins at the edges so the star cutout in the raised key
  // frames unbroken stone when viewed from the middle of the aisle.
  const vein=[204,181,216,192,212]
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      const y=214+83*j
      slab(g,[[0,y],[s*232,y],[s*222,y+85],[0,y+75]],-150,40,rock[2+j])
      beam(lamps,j%2?quartz:lilac,s*vein[j],y,s*vein[j+1],y+83,-146,5,13)
    }
    for(let i=0;i<5;i++){
      const x=s*(170+i*14)
      part(g,jewel,[opal,quartz,lilac][i%3],x,234,-106,19,39+i*6,14).rotation.z=s*.46
    }
    box(g,ink,s*282,426,-15,100,432,330)
    // Grooves at both edges capture the ends of the tambour in all
    // three sections of its travel, including the stored position.
    box(g,bronze,s*231,389,132,13,350,24)
    box(g,lead,s*231,635,-61,13,22,255)
    for(let j=0;j<7;j++){
      const a=j*Math.PI/12
      box(g,bronze,231*s,564+69*Math.sin(a),64+69*Math.cos(a),13,21,18).rotation.x=-a
    }
    for(let i=0;i<12;i++){
      const w=i%2?38:61
      box(g,rock[(2+i)%7],s*(332-w/2),230+i*34,151,w-3,31,7)
      box(g,rock[(5+i)%7],s*(241+(91-w)/2),230+i*34,151,89-w,31,7)
    }
    box(g,oxide,s*233,433,146,34,438,27)
    box(g,red,s*233,433,158,23,438,16)
    box(g,lacquer,s*228,433,166,4,438,3)
    // Iron lanterns on both jambs, warm even before the reveal.
    disc(g,ink,s*290,508,155,22,18)
    box(g,bronze,s*290,497,167,15,42,28)
    post(g,copper,s*290,483,174,23,22)
    post(g,ink,s*290,474,174,30,9)
    post(lamps,0xffab40,s*290,456,174,16,28)
    post(g,bronze,s*290,441,174,19,5)
    for(const y of [256,555]){
      box(g,bronze,s*355,y,-68,59,33,43)
      post(g,gilt,s*385,y,-68,21,41)
    }
    // Two escutcheons, one for each wing.
    disc(g,copper,s*256,132,176,43,14)
    disc(g,gold,s*256,132,184,35,6)
    disc(g,ink,s*256,142,188,15,3)
    panel(g,ink,[[s*250,141],[s*262,141],[s*267,108],[s*245,108]],188,3,0)
  }
  // Keep the valance 5 mm ahead of the roller at its closest point.
  rounded(g,oxide,0,605,158,470,98,22,6)
  rounded(g,red,0,605,168,457,90,12,4)
  box(g,ink,0,605,174,435,65,5)
  for(let i=0;i<4;i++){
    const x=105*(i-1.5)
    box(g,copper,x,605,177,100,57,6)
    box(lamps,[0xff963e,0xffdc75,0xffd374,0xffaa35][i],x,605,181,92,49,4)
    box(lamps,cream,x-34,608,184,8,38,2)
  }
  panel(g,ink,[[-345,647],[345,647],[0,863]],-16,361,0)
  for(let i=0;i<7;i++)box(g,rock[6-i],0,665+26*i,167,552-78*i,23,6)
  for(const s of [-1,1]){
    beam(g,oxide,0,865,s*375,628,-6,38,382)
    beam(g,red,0,865,s*375,628,185,36,10)
    beam(g,cream,0,883,s*375,646,190,9,6)
    box(g,cream,s*40,746,174,8,89,10)
    beam(g,cream,0,815,s*52,774,174,10,12)
  }
  box(g,ink,0,748,172,76,85,7)
  box(g,cream,0,756,179,8,106,7)
  box(g,cream,0,740,179,83,8,7)
  box(g,cream,0,703,179,99,10,10)
  root.add(merge('Latch workshop • gable and jambs',g))
  const light=bake(lamps,new MeshBasicMaterial({vertexColors:true}))
  light.name='Latch workshop • four panes'
  root.add(light)
  type(root)
}

function spring(root){
  const fixed=new Group(),slider=new Group(),wire=new Group()
  rounded(fixed,red,0,43,170,335,68,7,3)
  rounded(fixed,ink,0,43,173,321,52,4,1)
  box(fixed,bronze,0,43,188,312,8,10)
  rounded(fixed,gold,144,43,191,18,45,23,5)
  rounded(slider,oxide,0,43,184,89,56,29,7)
  rounded(slider,red,0,43,198,82,49,14,6)
  for(let i=-2;i<=2;i++)rounded(slider,lacquer,i*13,43,205,6,36,6)
  // Twelve turns of steel between the moving tab and the fixed stop.
  // The shortest pitch (90 / 12) still clears the 5.4 mm wire.
  const points=[]
  for(let j=0;j<=120;j++){
    const a=j*Math.PI/5
    points.push(new Vector3(202*j/120,13*Math.sin(a),13*Math.cos(a)))
  }
  part(wire,new TubeGeometry(new CatmullRomCurve3(points),120,2.7,6),silver,0,0,0)
  const coil=merge('Latch workshop • return spring',wire,98)
  const tab=merge('Latch workshop • finger tab',slider)
  root.add(merge('Latch workshop • slide',fixed),coil,tab)
  return x=>{
    tab.position.x=-108+112*x
    coil.position.set(-67+112*x,43,192)
    coil.scale.x=(202-112*x)/202
  }
}

function shutter(root){
  const g=new Group()
  box(g,oxide,0,0,0,454,25,8)
  rounded(g,red,0,1,4,450,21,6,2)
  box(g,lacquer,0,9,8,448,3,2)
  const tongue=new Group()
  rounded(tongue,ink,0,0,8,94,16,4,1)
  rounded(tongue,gold,0,1,10,82,8,5)
  const grip=merge('Latch workshop • shutter pull',tongue)
  grip.matrixAutoUpdate=false
  root.add(grip)
  const slat=merge('',g),count=14
  const slats=new InstancedMesh(slat.geometry,slat.material,count)
  slats.frustumCulled=false
  slats.name='Latch workshop • red roller'
  root.add(slats)
  // After 350 mm of vertical travel the shutter turns through 90°
  // around a 69 mm drum and stores horizontally below the gable.
  const matrix=new Matrix4(),r=69,arc=r*Math.PI/2
  return f=>{
    for(let j=0;j<count;j++){
      const d=(j+.5)*25+350*f-350
      const a=Math.min(Math.PI/2,Math.max(0,d/r))
      const y=564+Math.min(d,0)+r*Math.sin(a)
      const z=64+r*Math.cos(a)-Math.max(0,d-arc)
      slats.setMatrixAt(j,matrix.makeRotationX(-a).setPosition(0,y,z))
      if(j===0){
        grip.matrix.copy(matrix)
        grip.matrixWorldNeedsUpdate=true
      }
    }
    slats.instanceMatrix.needsUpdate=true
  }
}

function wing(root,s){
  const g=new Group()
  post(g,copper,0,405,0,13,392)
  for(const y of [214,591])post(g,gold,0,y,0,18,21)
  rounded(g,bronze,s*105,406,0,200,344,32,7)
  rounded(g,copper,s*106,406,16,196,337,12,4)
  rounded(g,lead,s*106,406,23,178,322,8)
  for(const y of [261,551])for(const x of [32,177])stud(g,s*x,y,27,5)
  if(s<0){
    // Three key blanks cut to different lengths, each on its own peg.
    for(let i=0;i<3;i++){
      const x=-53-52*i,y=460+32*(i%2),c=[gold,silver,gilt][i]
      disc(g,copper,x,y+13,33,8,15)
      hoop(g,c,x,y,39,16,5)
      box(g,c,x,y-70,39,11,118,9)
      for(let j=0;j<i+1;j++)box(g,c,x+9,y-121+19*j,39,21,10,10)
    }
    box(g,gold,-104,297,30,133,6,6)
  }else{
    for(let j=0;j<2;j++){
      const y=287+121*j
      for(let k=0;k<3;k++){
        const x=61+42*k
        post(g,copper,x,y+11,39,14,14)
        part(g,jewel,[quartz,lilac,opal][(k+j)%3],x,y+40,39,17,28+k*7,12)
      }
      box(g,gilt,104,y,39,160,10,31)
      box(g,bronze,104,y-7,39,158,7,31)
    }
  }
  const leaf=merge('Latch workshop • '+(s<0?'key rack':'gem shelf'),g)
  leaf.position.set(385*s,0,-68)
  root.add(leaf)
  return f=>{leaf.rotation.y=-s*(1-f)*Math.PI/2}
}

export function hideout(root,makeRiftwick){
  house(root)
  const slide=spring(root),raise=shutter(root)
  const wings=[wing(root,-1),wing(root,1)]
  const mini=makeRiftwick(),stage=new Group()
  stage.scale.setScalar(315)
  stage.add(mini.root)
  root.add(stage)
  return (phase,time)=>{
    const tab=step(0,.34,phase),open=step(.12,.76,phase),reveal=step(.6,1,phase)
    slide(tab)
    raise(open)
    for(const move of wings)move(step(.11,.81,phase))
    stage.position.set(0,222.5,-39+69*reveal)
    mini.pose({time,wind:1-reveal,turn:step(.68,.98,phase),
      look:-.8+.8*reveal,blink:1-step(.5,.67,phase)})
  }
}
