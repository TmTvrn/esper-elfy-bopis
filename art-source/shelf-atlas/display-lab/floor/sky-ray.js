// One clockwork sky ray circles the brass port. The two fins flex from
// their roots. A travelling wave continues along the jointed tail.
import { BufferGeometry, DoubleSide, Float32BufferAttribute, Group, MeshBasicMaterial,
  OctahedronGeometry, Sphere, SphereGeometry, Vector3 } from 'three'
import { part,bake } from './wonder.js'
import { STEP } from './curve.js'

const {sin,cos,PI}=Math
const ink=0x182051, teal=0x0e6095, aqua=0x1bd9dc, gold=0xffb12b, pearl=0xfff7c8
const scale=0x85fff4
// The ray faces +Z. Bands taper into two swept points beside the tail.
function fin(){
  const g=new BufferGeometry(),coords=[],faces=[]
  for(const [x,front,back,y] of [
    [0,.54,-.68,0],[.31,.41,-.59,0],[.54,.22,-.44,.01],
    [.85,.06,-.32,.039],[1.11,-.041,-.25,.07],[1.36,-.139,-.196,.095]
  ]){
    for(const [f,h] of [[0,0],[.14,.042],[.62,.032],[1,0],[.62,-.034],[.14,-.046]]){
      const n=coords.length/3
      coords.push(x,y+h*(1-.54*x),front+(back-front)*f)
      if(n>=6){
        const k=n%6===5?n-5:n+1
        faces.push(n-6,n,k,k,k-6,n-6)
      }
    }
  }
  for(let i=1;i<5;i++)faces.push(30,30+i,31+i)
  g.setAttribute('position',new Float32BufferAttribute(coords,3))
  g.setIndex(faces)
  g.computeVertexNormals()
  return g
}
export function skyRay(scene){
  const group=new Group()
  const bead=new SphereGeometry(1,10,7), gem=new OctahedronGeometry(),wing=fin()
  for(const s of [-1,1]){
    part(group,wing,teal,0,0,0,s,1,1)
    // The scalloped outer edge is lit from below as well as above.
    for(const [x,z,w,d,a] of [[.48,.267,.276,.054,.65],[.843,.06,.209,.04,.47],[1.169,-.076,.225,.031,.324]]){
      part(group,bead,aqua,s*x,(x-.4)*.09,z,w,.048,d).rotation.y=s*a
    }
    for(let i=0;i<4;i++){
      const x=.42+i*.196
      part(group,gem,i%2?scale:gold,s*x,(x-.4)*.09,-.102-.063*i,.07,.086,.168-i*.024)
    }
    part(group,bead,aqua,.257*s,-.012,.57,.093,.091,.252).rotation.y=.23*s
    part(group,bead,gold,.31*s,-.008,.766,.06)
  }
  part(group,bead,ink,0,-.01,.018,.354,.179,.698)
  part(group,bead,aqua,0,-.089,.015,.338,.145,.657)
  part(group,bead,pearl,0,-.152,.068,.26,.118,.487)
  part(group,gem,gold,0,-.235,.064,.132,.063,.227)
  // Visor and luminous eyes sit low so visitors can see them from below.
  part(group,bead,ink,0,-.135,.476,.269,.133,.162)
  for(const s of [-1,1]){
    part(group,bead,pearl,s*.115,-.184,.586,.06,.078,.044)
    part(group,bead,ink,s*.115,-.199,.611,.026,.039,.021)
  }
  for(let i=0;i<8;i++)part(group,bead,i%3?teal:gold,0,0,-.57-.099*i,.062-i*.004,.064-i*.005,.101)
  part(group,gem,scale,0,0,-1.388,.106,.112,.186)
  const ray=bake(group,new MeshBasicMaterial({vertexColors:true,side:DoubleSide}))
  ray.name='Abyss sky ray'
  const g=ray.geometry,p=g.attributes.position,rest=p.array.slice()
  g.boundingSphere=new Sphere(new Vector3(),1.67)
  scene.add(ray)
  function update(time){
    const angle=2*PI*time/22-1.18
    ray.position.set(-37.81+2.38*cos(angle),STEP+3.696+.116*sin(angle*2),42.42+1.36*sin(angle))
    ray.rotation.set(.043*cos(angle*2),Math.atan2(-2.38*sin(angle),1.36*cos(angle)),.082,'YXZ')
    const phase=angle*5
    for(let i=0;i<p.count;i++){
      const x=rest[3*i],y=rest[3*i+1],z=rest[3*i+2]
      const span=Math.max(0,Math.abs(x)-.32),tail=Math.max(0,-z-.61)
      if(span||tail)p.setXYZ(i,x+.19*tail*sin(phase-tail*3),
        y+.31*span**1.5*sin(phase-span*1.74+z*.86)+.12*tail*cos(phase-tail*3),z)
    }
    p.needsUpdate=true
  }
  update(0)
  return update
}
