// Zoomkin lifts under the skater. The illuminated upper run of the
// original Orbit League oval rides out on its hub before tipping down.
import {Color,Group,InstancedMesh,Matrix4,MeshBasicMaterial,SphereGeometry,Vector3} from 'three'
import {bank} from './glidebay-feature.js'
import {box,disc,merge,rounded,step} from './gearbench-parts.js'
import {curvedPrint} from './curved-print.js'

const {PI,cos,sin,abs,hypot}=Math
const lime=0xccfa3f,purple=0x8042e8,night=0x241247,coral=0xff601b,mint=0x94ffe4
function frieze(){
  const shell=new Group(),parts=new Group()
  const bend=x=>[x,47*(x/1290)**2]
  const art=curvedPrint('kickturn',new URL('../prints/vendors/glideprints.webp',import.meta.url),
    2580,1290,bend)
  // Bent aluminium lips run outside the two original long edges.
  for(let i=-6;i<6;i++){
    const [x,z]=bend((i+.5)*215)
    for(const s of [-1,1]){
      const lip=box(parts,night,x,s*657,z-6,218,29,25)
      lip.rotation.y=-Math.atan(94*x/1290**2)
      box(parts,s>0?mint:coral,x,s*657,z+8,210,8,3).rotation.y=lip.rotation.y
    }
  }
  for(const s of [-1,1]){
    rounded(parts,night,s*1303,0,43,34,1342,28,6)
    for(let j=-3;j<=3;j++)disc(parts,mint,s*1303,j*199,58,7,5)
  }
  shell.add(merge('Kickturn lip',parts,31),art)
  shell.name='Kickturn bank'
  shell.position.set(1512,2891,184)
  return {shell,ink:art.material}
}

function upperRail(){
  const root=new Group(),track=new Group(),color=new Color(),matrix=new Matrix4()
  const lamps=new InstancedMesh(new SphereGeometry(1,10,6),new MeshBasicMaterial(),17)
  lamps.name='Kickturn chase'
  // The lower seven links stay under the green court. The two ends
  // of the launch rail stay clear of the playing surface throughout.
  for(let i=-6;i<=10;i++){
    const a=i*PI/12,u=1517*cos(a),v=605*sin(a),w=hypot(1517*sin(a),605*cos(a))*.274
    const rail=box(track,i<0?purple:lime,u,v,0,w,107,90)
    rail.rotation.z=Math.atan2(605*cos(a),-1517*sin(a))
    const r=i%3?19:47
    disc(track,night,u,v,47,r+7,12)
    lamps.setMatrixAt(i+6,matrix.makeScale(r,r,r).setPosition(u,v,i%3?56:75))
  }
  root.name='Kickturn rail'
  root.add(merge('Orbit League upper track',track),lamps)
  function pose(lean,t){
    root.rotation.z=.55-.164*lean
    root.position.set(1512,2712,328+42*step(.159,.334,t))
    const mark=step(.083,.96,t)*22-3
    for(let i=0;i<17;i++){
      const glow=1-step(0,2.3,abs(mark-i))
      color.setHex(i%3?night:0xfff6e0).lerp(colorTarget,glow)
      lamps.setColorAt(i,color)
    }
    lamps.instanceColor.needsUpdate=true
  }
  const colorTarget=new Color(0x48ffff)
  return {root,pose}
}

// A sliding strip bridges the joint as link 10 climbs away from the
// fixed return (link 11). Keep both pins in their actual link centres.
function slider(){
  const casing=new Group(),up=new Vector3(0,1,0),span=new Vector3()
  box(casing,night,0,.5,0,92,1,54)
  box(casing,lime,0,.5,26,73,1,9)
  box(casing,mint,0,.5,31,29,1,4)
  const rod=merge('Kickturn slide',casing)
  const pin=i=>new Vector3(1517*cos(i*PI/12),605*sin(i*PI/12),0)
  const tip=pin(10)
  rod.position.copy(pin(11)).applyAxisAngle(new Vector3(0,0,1),.55).add(new Vector3(1512,2712,328))
  function reach(rail){
    span.copy(tip).applyQuaternion(rail.quaternion).add(rail.position).sub(rod.position)
    rod.scale.y=span.length()
    rod.quaternion.setFromUnitVectors(up,span.normalize())
  }
  return {rod,reach}
}

export function kickturn(){
  const root=new Group(),{shell,ink}=frieze(),rail=upperRail(),joint=slider()
  root.name='Zoomkin corner'
  root.position.set(bank.x,bank.y,bank.z)
  root.rotation.y=bank.yaw
  root.scale.setScalar(.001)
  root.add(shell,rail.root,joint.rod)
  function pose(lean,t){
    shell.rotation.z=.092-.164*lean
    rail.pose(lean,t)
    joint.reach(rail.root)
  }
  pose(0,0)
  return {root,pose,ink}
}
