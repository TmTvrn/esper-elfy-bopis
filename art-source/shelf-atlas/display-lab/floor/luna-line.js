// Veyro carries the Luna Line cabin under a curled pressure chamber.
// Wind enters the wide end, swells the ribs and lifts the brass needle.
import {
  BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, Float32BufferAttribute,
  Group, InstancedMesh, MeshBasicMaterial, Object3D, OctahedronGeometry,
  Sphere, SphereGeometry, TorusGeometry, Vector3
} from 'three'
import { bake, part } from './wonder.js'

const {sin,cos,PI}=Math, tau=2*PI
const ink=0x211737, garnet=0x952247, scarlet=0xd43751, glow=0xff6951
const gold=0xffb832, bronze=0xb15a29, silk=0xffefac, white=0xffffee
const deep=0x0d4565, jade=0x17c1bd, mint=0x8dffe5
const globe=new SphereGeometry(1,20,12), stud=new SphereGeometry(1,8,5)
const disk=new CylinderGeometry(1,1,1,40).rotateX(PI/2)
const gem=new OctahedronGeometry(), rim=new TorusGeometry(1,.047,7,40)
const material=new MeshBasicMaterial({vertexColors:true})
const inlet=new Vector3(1.38,2.81,.71)
const axis=new Vector3(.67,.021,.74).normalize()
const forward=new Vector3(0,0,1)

// Each rib swells between two seams. The shared cross sections stay
// upright through the turn and widen in depth to hold the lifting gas.
function chamber(g){
  const path=new CatmullRomCurve3([inlet,inlet.clone().addScaledVector(axis,-.94),
    ...[[-.25,2.99,-.46],[-1.86,2.47,-.6],[-3.22,1.26,-.28],[-3.46,-.29,.04],
      [-2.62,-1.84,.22],[-1.19,-2.64,.18],[.93,-2.65,.15],[2.67,-1.56,.25],
      [3.29,-.25,.23],[3.02,.42,.34],[2.51,.67,.76]].map(p=>new Vector3(...p))])
  const ribs=12, n=16
  const radius=t=>.89+.21*sin(t*PI)-.57*t**4
  function band(a,b,color,steps=1){
    const coords=[],faces=[]
    for(let i=0;i<=steps;i++){
      const t=(a+(b-a)*i/steps)/ribs,p=path.getPointAt(t),v=path.getTangentAt(t)
      const u=new Vector3().crossVectors(v,forward).normalize()
      const w=new Vector3().crossVectors(u,v)
      const r=radius(t)*(1+.119*Math.abs(sin(t*ribs*PI)))
      for(let j=0;j<n;j++){
        const theta=j*tau/n
        const q=p.clone().addScaledVector(u,r*cos(theta)).addScaledVector(w,1.26*r*sin(theta))
        const k=coords.length/3,h=j===n-1?k+1-n:k+1
        coords.push(q.x,q.y,q.z)
        if(i)faces.push(k-n,k,h,h,h-n,k-n)
      }
    }
    const mesh=new BufferGeometry()
    mesh.setAttribute('position',new Float32BufferAttribute(coords,3))
    mesh.setIndex(faces)
    mesh.computeVertexNormals()
    part(g,mesh,color,0,0,0)
  }
  for(let i=0;i<ribs;i++){
    band(i,i+.031,gold)
    band(i+.031,i+.069,garnet)
    band(i+.069,i+.931,[glow,scarlet,0xfc5150][i%3],6)
    band(i+.931,i+.969,garnet)
    band(i+.969,i+1,gold)
    const t=(i+.5)/ribs,v=path.getTangentAt(t)
    const p=path.getPointAt(t).addScaledVector(forward.clone().projectOnPlane(v).normalize(),1.39*radius(t))
    part(g,gem,gold,p.x,p.y,p.z,.21,.33,.12)
    part(g,gem,silk,p.x,p.y,p.z+.085,.105,.23,.062)
  }
  const tip=path.getPoint(1)
  part(g,globe,gold,...tip.toArray(),.39,.4,.48)
  part(g,globe,mint,tip.x-.12,tip.y+.08,tip.z+.26,.28)
}

function horn(g){
  const lip=new Group()
  lip.position.copy(inlet)
  lip.quaternion.setFromUnitVectors(forward,axis)
  g.add(lip)
  // A flared intake, seen edge-on from the arrival road.
  const bell=new CylinderGeometry(1.29,1,.88,32,1,true).rotateX(PI/2)
  part(lip,bell,bronze,0,0,.34)
  for(const [z,r,c] of [[0,1.096,gold],[.19,1.11,ink],[.66,1.24,bronze],[.78,1.28,gold]]){
    part(lip,rim,c,0,0,z,r)
  }
  part(lip,disk,ink,0,0,.733,1.22,1.22,.064)
  part(lip,rim,jade,0,0,.774,1.05)
  part(lip,rim,mint,0,0,.774,.76)
  for(let i=0;i<12;i++)part(lip,stud,silk,.913*cos(i*PI/6),.913*sin(i*PI/6),.785,.052)
}

// Three small vents bleed off excess pressure in order. The floating
// crystals above them rise as the air reaches each pipe.
function vents(g){
  const tube=new CylinderGeometry(.294,.184,1.57,10)
  const collar=new CylinderGeometry(1,1,1,10)
  const mounts=[]
  for(let i=0;i<3;i++){
    const pipe=new Group()
    g.add(pipe)
    pipe.position.set(-3.23-.17*i,1.69-.56*i,-.13)
    pipe.rotation.set(.24,0,.34+i*.31)
    part(pipe,tube,deep,0,.785,0)
    part(pipe,collar,gold,0,.93,0,.294,.104,.294)
    part(pipe,collar,jade,0,1.21,0,.282,.367,.282)
    part(pipe,collar,gold,0,1.52,0,.35,.16,.35)
    part(pipe,collar,ink,0,1.608,0,.26,.03,.26)
    pipe.updateMatrix()
    mounts.push(pipe.matrix)
  }
  const crystals=new InstancedMesh(gem,new MeshBasicMaterial({color:mint}),3)
  crystals.name='Pressure vents'
  crystals.boundingSphere=new Sphere(new Vector3(-4.62,2,0),2.72)
  const pin=new Object3D()
  function release(a){
    for(const [i,mount] of mounts.entries()){
      const lift=Math.max(0,sin(a-.71-i*.44))**4
      pin.position.set(0,1.85+.433*lift,0)
      pin.scale.set(.165,.276+.144*lift,.165)
      pin.updateMatrix()
      crystals.setMatrixAt(i,pin.matrix.premultiply(mount))
    }
    crystals.instanceMatrix.needsUpdate=true
  }
  return {crystals,release}
}

function glass(){
  const g=new Group()
  part(g,globe,deep,0,0,-.96,1.67,1.67,.93)
  for(const [r,z,c] of [[1.68,-.32,bronze],[1.65,-.16,gold],[1.57,0,ink],
    [1.52,.09,jade],[1.48,.16,deep],[1.12,.24,gold]]){
    part(g,disk,c,0,0,z,r,r,.18)
  }
  part(g,globe,ink,0,0,.31,1.08,1.08,.53)
  for(let i=-10;i<=10;i++){
    const a=i*PI/13
    part(g,gem,i%2?mint:silk,1.31*sin(a),1.31*cos(a),.27,.071,i%2?.092:.157,.07).rotation.z=-a
  }
  for(const s of [-1,1]){
    part(g,stud,glow,.668*s,-.252,.712,.152,.066,.066)
    part(g,stud,silk,.107*s,-.4,.819,.156,.04,.04).rotation.z=s*.45
  }
  part(g,gem,gold,0,-1.326,.32,.236,.326,.115)
  part(g,gem,mint,0,-1.326,.426,.115,.21,.074)
  return bake(g,material)
}

function pressure(){
  const g=new Group()
  part(g,gem,ink,0,1.4,.388,.286,.631,.079)
  part(g,gem,scarlet,0,1.4,.459,.222,.578,.086)
  part(g,gem,silk,0,1.426,.536,.12,.39,.049)
  part(g,stud,gold,0,1.093,.516,.128)
  return bake(g,material)
}

function eyes(){
  const g=new Group()
  for(const i of [-1,0,1]){
    const x=i*.534,y=i?0:.249,z=i?.734:.841,r=i?.174:.253
    part(g,globe,i?mint:silk,x,y,z,r,r*1.49,.09)
    part(g,stud,ink,x,y,z+.067,r*.64,r,.051)
    part(g,stud,white,x-r*.39,y+r*.54,z+.12,r*.35)
  }
  return bake(g,material)
}

// Small parcels of air trace a tightening helix into the opening.
function stream(root){
  const gust=new InstancedMesh(stud,new MeshBasicMaterial(),14)
  const form=new Object3D()
  for(let i=0;i<gust.count;i++)gust.setColorAt(i,new Color([jade,mint,white][i%3]))
  gust.name='Intake'
  gust.boundingSphere=new Sphere(new Vector3(0,0,2.35),2.4)
  gust.position.copy(inlet)
  gust.quaternion.setFromUnitVectors(forward,axis)
  root.add(gust)
  return (t,swell)=>{
    for(let i=0;i<gust.count;i++){
      const f=1-((i/gust.count+t*2/7)%1),a=tau*(f*1.29+t/7)
      const r=.29+.52*f,s=.157*sin(f*PI)**.6
      form.position.set(r*cos(a),r*sin(a)-.76*f*f,.84+3*f)
      form.scale.set(s,s,s*(1.1+.32*swell))
      form.updateMatrix()
      gust.setMatrixAt(i,form.matrix)
    }
    gust.instanceMatrix.needsUpdate=true
  }
}

export function lunaLine(scene){
  const root=new Group(),g=new Group()
  root.name='Veyro'
  root.position.set(0,7.68,-37.6)
  chamber(g)
  horn(g)
  const {crystals,release}=vents(g)
  const bellows=bake(g,material),dial=glass(),pointer=pressure(),pupils=eyes()
  bellows.name='Chamber'
  dial.name='Pressure glass'
  pointer.name='Needle'
  pupils.name='Eyes'
  dial.add(pointer,pupils)
  bellows.add(crystals)
  root.add(bellows,dial)
  scene.add(root)
  const wind=stream(bellows)
  function tick(time){
    const a=time*tau/7,swell=.5+.5*sin(a)
    bellows.scale.set(1+.016*swell,1+.033*swell,1+.048*swell)
    dial.position.set(-.04+.091*cos(a),.121+.14*sin(a-.53),1.06)
    dial.rotation.set(.37+.03*sin(a),.13*cos(a),.064*sin(a-.7),'YXZ')
    pointer.rotation.z=.16-.96*sin(a-.48)
    pupils.position.y=.042+.035*cos(a)
    pupils.scale.y=1-.93*Math.max(0,cos(a*2+1.44))**110
    wind(time,swell)
    release(a)
  }
  tick(0)
  return tick
}
