// Small physical samples for the puzzle shelf. All moving clearances in mm.
import {
  BoxGeometry,CircleGeometry,Color,CylinderGeometry,ExtrudeGeometry,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,
  MeshPhongMaterial,OctahedronGeometry,Path,RingGeometry,Shape,SphereGeometry,TorusGeometry
} from 'three'
import {bake,part} from './wonder.js'
import {rooms} from './lockworks-feature.js'
import {badge,codeWheel,horizon} from './lockworks-art.js'
import {foldPrint} from './insert-prints.js'

const {PI,sin,cos}=Math
const box=new BoxGeometry(),gem=new OctahedronGeometry()
const round=new SphereGeometry(1,10,6),disc=new CylinderGeometry(1,1,1,20).rotateX(PI/2)
const spindle=new CylinderGeometry(1,1,1,20).rotateZ(PI/2)
const ink=0x171624,dark=0x302835,steel=0x818095,silver=0xeee6ce
const red=0xe63028,crimson=0x761c2e,gold=0xffb825,teal=0x067284
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
function place(container,x){
  const group=new Group()
  group.position.set(x,104,0)
  container.add(group)
  return group
}
function press(parent,g,mat,name,x=0,y=0,z=0){
  const m=bake(g,mat)
  m.name=name
  m.position.set(x,y,z)
  parent.add(m)
  return m
}
function lamp(c){return new MeshBasicMaterial({color:c})}
function print(parent,geometry,art,x=0,y=0,z=0){
  const m=new Mesh(geometry,art)
  m.position.set(x,y,z)
  parent.add(m)
  return m
}

// Allow a second tap to reverse the lever in the middle of its arc. At
// reduced motion the toy rests on its next detent immediately.
function lever({bus,posed,reduced},seconds,label,notes,pose){
  let value=posed?1:0,next=value,from=value,clock=0,start=-5
  pose(value)
  function tap(){
    from=value
    next=1-next
    start=clock
    bus.emit('sound',notes(next))
    tick(clock)
  }
  function tick(t){
    clock=t
    if(value===next)return
    const f=reduced||posed?1:smooth((clock-start)/seconds)
    value=f===1?next:from+(next-from)*f
    pose(value)
  }
  return {tap,tick,label:()=>label(next)}
}

// Reuse the already loaded shelf edition, including its material and any
// portrait corrections. The tiny workshop never fetches another copy.
function mountMab(scene,room){
  const id='mab_milktooth'
  function attach({child}){
    if(child?.name!==id||!child.isMesh)return
    scene.removeEventListener('childadded',attach)
    const girl=new Mesh(child.geometry,child.material)
    girl.name='Latch • Mab Milktooth'
    girl.position.set(-11,111,1544)
    girl.rotation.y=.083
    girl.scale.setScalar(136)
    room.add(girl)
  }
  const existing=scene.getObjectByName(id)
  if(existing)attach({child:existing})
  else scene.addEventListener('childadded',attach)
}

export function hideout(ctx){
  const {root,scene,mat,art}=ctx,room=place(root,rooms.latch),g=new Group()
  part(g,box,ink,0,130,1455,213,260,41)
  part(g,box,dark,0,181,1479,178,152,6)
  part(g,box,ink,0,54,1529,225,108,184)
  part(g,box,steel,0,107,1542,205,7,119)
  part(g,box,dark,0,282,1613,215,35,11)
  for(const s of [-1,1])part(g,box,dark,s*98,282,1536,30,36,144)
  for(let j=0;j<5;j++)part(g,box,slate(j),0,300+13*j,1562,209-j*38,12,119)
  function slate(i){return i%2?ink:dark}
  for(const s of [-1,1]){
    part(g,box,dark,s*98,185,1543,45,162,128)
    part(g,box,red,s*83,183,1608,9,160,11)
    for(let j=0;j<6;j++){
      part(g,box,ink,s*105,127+24*j,1608,28,2,2)
      part(g,gem,j%2?0x654537:0x503733,s*(66+j%2*4),122+j*23,1506,17,26,21)
    }
    part(g,box,red,s*62,340,1537,145,11,177).rotation.z=-s*.504
    part(g,box,silver,s*62,335,1628,144,5,5).rotation.z=-s*.504
    part(g,disc,ink,s*102,233,1615,13,13,14)
    part(g,round,gold,s*102,232,1623,10,10,7)
    part(g,box,silver,s*14,333,1624,3,32,4)
  }
  for(const y of [316,334,350])part(g,box,silver,0,y,1624,33,3,4)
  part(g,box,silver,0,333,1624,3,33,4)
  part(g,box,red,0,281,1620,174,42,6)
  for(let j=0;j<4;j++)part(g,box,0xffc457,(j-1.5)*39,282,1624,34,26,5)
  for(const [y,r,h,c] of [[125,10,27,0xa0d62c],[135,10,5,0xd2ef6e],[140,11,6,ink]])
    part(g,disc,c,61,y,1553,r,r,h).rotation.x=PI/2
  part(g,box,crimson,0,25,1623,156,32,6)
  part(g,box,ink,0,25,1627,141,21,3)
  const grip=new Group()
  part(grip,box,red,0,0,0,43,24,12)
  for(let j=-3;j<=3;j++)part(grip,box,silver,j*5,0,7,1.7,16,3)
  const bar=press(room,grip,mat,'Latch • slider',0,25,1634)
  press(room,g,mat,'Latch • workshop')
  print(room,badge(0,0,71,1623,193),art)
  mountMab(scene,room)

  // Guide the white slats around the bend and park them inside the roof.
  const slats=new InstancedMesh(new BoxGeometry(158,11.5,5),lamp(0xfff8e5),13)
  slats.name='Latch • shutter'
  slats.frustumCulled=false
  for(let i=0;i<slats.count;i++)slats.setColorAt(i,new Color(i%2?0xece0d8:0xffffff))
  room.add(slats)
  const pose=new Matrix4()
  return lever(ctx,.91,on=>on?'Close the workshop':'Slide open the workshop',
    on=>[[on?5:12,0,.14,.16,950],[on?12:5,.27,.26,.13,1310],[on?17:0,.61,.45,.16,1800]],
    t=>{
      bar.position.x=-48+96*t
      for(let i=0;i<13;i++){
        const d=111.5+i*12+154*t-262
        const a=Math.min(PI/2,Math.max(0,d/14))
        const y=262+Math.min(0,d)+14*sin(a)
        const z=1597-14*(1-cos(a))-Math.max(0,d-7*PI)
        pose.makeRotationX(-a).setPosition(0,y,z)
        slats.setMatrixAt(i,pose)
      }
      slats.instanceMatrix.needsUpdate=true
    })
}

// The prize starts down in the plinth. A bored opening behind the amber
// lens lets the same stone catch the light before the combination is set.
function porthole(room,g){
  const plate=new Shape(),hole=new Path()
  plate.moveTo(-108,0)
  plate.lineTo(-108,84)
  plate.lineTo(108,84)
  plate.lineTo(108,0)
  plate.closePath()
  hole.absarc(0,43,24,0,2*PI)
  plate.holes.push(hole)
  part(g,new ExtrudeGeometry(plate,{depth:9,bevelEnabled:false}),dark,0,0,1548)
  part(g,box,dark,0,86.5,1552,216,5,14)
  for(const s of [-1,1]){
    part(g,box,dark,s*81,42,1496,58,84,104)
    part(g,box,steel,s*81,81,1496,58,5,110)
    for(let j=0;j<3;j++)part(g,box,gold,s*(47+20*j),43,1559,10,23,3).rotation.z=-.28
  }
  part(g,new TorusGeometry(29,6,9,32),ink,0,43,1558)
  part(g,new TorusGeometry(24,3,9,32),gold,0,43,1563)
  for(let j=0;j<12;j++){
    const a=j*PI/6
    part(g,disc,j%3?dark:steel,31*sin(a),43+31*cos(a),1564,1.7,1.7,2)
  }
  const lens=new Mesh(round,new MeshPhongMaterial({
    transparent:true,opacity:.45,color:0xff8711,shininess:93,specular:0xffe998
  }))
  lens.position.set(0,43,1562)
  lens.scale.set(24,24,9)
  lens.name='Sector • amber glass'
  room.add(lens)
  part(g,round,0xfff8de,-11,54,1569,3)
}

export function puzzleVault({root,mat,art,bus,reduced,posed}){
  const room=place(root,rooms.sector),g=new Group()
  part(g,box,ink,0,208,1435,245,416,8)
  for(const s of [-1,1]){
    part(g,box,dark,s*116,208,1496,16,416,122)
    for(const y of [21,395])part(g,disc,steel,s*116,y,1558,7,7,5)
    part(g,box,ink,s*116,358,1558,7,53,4)
  }
  porthole(room,g)
  press(room,g,mat,'Sector • vault')
  const slide=new Group()
  part(slide,box,dark,0,355,1496,216,41,120)
  part(slide,spindle,steel,0,334,1451,223,11,11)
  for(let j=-4;j<=4;j++)part(slide,box,ink,j*19,355,1556,14,6,4)
  for(const s of [-1,1])part(slide,disc,gold,s*116,336,1561,4,4,4)
  const hinge=press(room,slide,mat,'Sector • travelling hinge')
  const lift=new Group(),rams=new Group()
  for(const s of [-1,1])part(rams,box,steel,s*32,.5,1508,7,1,9)
  const posts=press(room,rams,mat,'Sector • pistons')
  part(lift,box,dark,0,100,1508,85,10,20)
  part(lift,box,gold,0,107,1508,88,4,21)
  // The ruby sits on the axis of the amber lens. Its brass carriage
  // clears the bottom of the door by 4 mm before the lift starts.
  part(lift,box,steel,0,123,1508,19,28,15)
  part(lift,disc,ink,0,138,1518,42,42,9)
  part(lift,new TorusGeometry(40,2.4,7,52),gold,0,138,1522)
  for(let i=0;i<13;i++){
    const a=2*PI*i/13
    part(lift,disc,crimson,40*sin(a),138+40*cos(a),1524,1.44,1.44,1.6)
  }
  // Leave the ruby itself clear. Four claws and a glint stand proud
  // of the square facets printed at the center of the iris.
  for(const s of [-1,1])for(const t of [-1,1])
    part(lift,gem,gold,s*4,138+t*4,1524,1.1,1.1,1.6)
  part(lift,box,silver,-2,140,1524,.62,3,.8).rotation.z=-.72
  const prize=press(room,lift,mat,'Sector • prize')
  const iris=foldPrint('vault-iris',new CircleGeometry(38.5,52))
  iris.position.set(0,138,1523)
  prize.add(iris)
  const door=new Group(),frame=new Group()
  door.name='Sector • door'
  door.position.set(0,334,1451)
  room.add(door)
  part(frame,box,ink,0,-124,23,214,241,17)
  part(frame,box,dark,0,-58,39,211,103,17)
  part(frame,box,steel,0,-205,41,202,16,24)
  for(const s of [-1,1]){
    part(frame,box,dark,s*88,-151,42,27,88,24)
    part(frame,disc,0xa8552b,s*91,-158,57,12,12,11)
  }
  press(door,frame,mat,'Sector • bezel')
  print(door,badge(1,0,-58,48,204),art)
  const wheels=[],lamps=[]
  for(const [i,s] of [-1,1].entries()){
    const wheel=print(door,codeWheel(i),art,s*34,-158,59)
    wheel.name='Sector • '+(s<0?'left':'right')
    const ribs=new Group()
    for(const k of [-1,1]){
      part(ribs,spindle,steel,k*29,0,0,6,31,31)
      for(let j=0;j<16;j++){
        const a=j*PI/8
        part(ribs,box,j%2?ink:gold,k*29,31*sin(a),31*cos(a),7,7,4).rotation.x=-a
      }
    }
    press(wheel,ribs,mat,'Sector • thumb tabs')
    wheels.push(wheel)
    const bulb=new Mesh(round,lamp(gold))
    bulb.scale.set(8,8,5)
    bulb.position.set(s*91,-158,65)
    door.add(bulb)
    lamps.push(bulb)
  }
  const targets=[1,3],digits=posed?[1,3]:[0,1],values=digits.slice()
  const ready=()=>digits.every((digit,i)=>digit%4===targets[i])
  let clock=0,start=-5,open=posed?1:0,initial=open
  const previous=values.slice()
  function tick(time){
    clock=time
    const age=reduced||posed?3:clock-start
    const progress=smooth(age/.31)
    for(let i=0;i<wheels.length;i++){
      values[i]=previous[i]+(digits[i]-previous[i])*progress
      lamps[i].material.color.set(digits[i]%4===targets[i]?0xffe548:0x922d17)
    }
    const opening=ready()
    const f=smooth((age-(opening?.32:0))/.51)
    open=initial+((opening?1:0)-initial)*f
    door.rotation.x=-open*.73
    hinge.position.y=open*40
    door.position.y=334+hinge.position.y
    prize.position.y=(smooth((open-.25)/.75)-1)*95
    posts.scale.y=Math.max(.1,95+prize.position.y)
    // The digit wheels stay seated on 13 as the outer cover lifts.
    for(const [i,w] of wheels.entries())w.rotation.x=values[i]*PI/2-door.rotation.x
  }
  function tap(i){
    if(ready())digits.splice(0,2,0,1)
    else digits[i]++
    previous.splice(0,2,...values)
    start=clock
    initial=open
    tick(clock)
    bus.emit('sound',ready()?[[9,0,.17,.19,1160],[18,.32,.51,.2,2310],[25,.45,.57,.12,3410]]
      :[[4+digits[i]%4,0,.17,.16,1260]])
  }
  function label(i){
    if(ready())return 'Vault unlocked  ·  Reset'
    const code=digits.map(n=>n%4).join('')
    return code+'  ·  Turn '+(i?'right':'left')+' dial to '+targets[i]
  }
  tick(0)
  return {tap,tick,label}
}

// A fixed pipe, a separate obsidian channel and an open ring. Turning
// the knurled wheel changes the scene by revolving only the inner drum.
export function turnGate(ctx){
  const {root,mat,art}=ctx,room=place(root,rooms.renewal)
  const g=new Group(),ember=new Group(),wheel=new Group()
  part(g,box,ink,0,53,1513,241,106,211)
  part(g,box,steel,0,56,1620,235,97,5)
  part(g,box,dark,0,56,1624,226,93,4)
  // A hollow barrel hides the edge of the rotating scenery from a
  // diagonal approach. Reverse the inner winding to see into the bore.
  part(g,new CylinderGeometry(120,120,178,48,1,true).rotateX(PI/2),dark,0,221,1496)
  part(g,new RingGeometry(78,120,48),ink,0,221,1585)
  const inner=new CylinderGeometry(80,66,112,48,1,true).rotateX(PI/2)
  const faces=inner.index.array
  for(let i=0;i<faces.length;i+=3){
    const a=faces[i]
    faces[i]=faces[i+1]
    faces[i+1]=a
  }
  inner.computeVertexNormals()
  part(g,inner,teal,0,221,1548)
  for(const s of [-1,1]){
    part(g,box,dark,s*108,172,1491,19,187,42)
    part(g,disc,steel,s*108,221,1557,12,12,123)
    part(g,disc,0x955037,s*108,221,1614,8,8,12)
  }
  for(const [r,t,z,c] of [[106,14,1587,ink],[112,11,1600,0x874431],
    [102,8,1606,steel],[93,6,1608,ink],[81,6,1597,teal]]){
    const geom=new TorusGeometry(r,t,7,44)
    part(g,geom,c,0,221,z)
  }
  for(const [r,t,z,c] of [[101,1.8,1614,0xff6d23],[84,4,1610,0x48fdff],[80,1.6,1610,0xcbfffc]]){
    part(ember,new TorusGeometry(r,t,6,50),c,0,221,z)
  }
  for(let j=0;j<24;j++){
    const a=j*PI/12
    part(g,box,j%3?ink:dark,102*sin(a),221+102*cos(a),1617,18,j%2?8:6,6).rotation.z=-a-.041
    if(!(j%3))part(g,disc,silver,115*sin(a),221+115*cos(a),1611,4,4,5)
  }
  press(room,g,mat,'Renewal • collar')
  press(room,ember,new MeshBasicMaterial({vertexColors:true}),'Renewal • light rings')
  print(room,badge(2,-17,57,1627,178),art)

  part(wheel,spindle,0xc48746,0,0,0,27,31,31)
  for(let j=0;j<21;j++){
    const a=j*PI*2/21
    part(wheel,box,j%7?0x724326:silver,0,31*sin(a),31*cos(a),29,5,3).rotation.x=-a
  }
  const handle=press(room,wheel,mat,'Renewal • knob',99,54,1608)
  const drum=print(room,horizon(),art,0,221,1486)
  drum.name='Renewal • drum'
  return lever(ctx,1.27,i=>i?'Turn to the salt basin':'Turn to the ribbon arch',
    on=>[[on?3:10,0,.38,.12,1370],[15,.27,.46,.12,1860],[22,.52,.7,.14,2740],[27,.77,.94,.1,3040]],
    t=>{
      drum.rotation.y=t*PI
      handle.rotation.x=t*PI*2
    })
}
