// Three welded vinyl loops share the small TumbleTub tray. Each crest
// tips up its ring about the wet edge nearest the front of the shelf.
import {
  BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Group,InstancedMesh,
  Matrix4,MeshPhongMaterial,PlaneGeometry,TorusGeometry
} from 'three'
import {bake,part} from './wonder.js'
import {ball,box,cyl,pipe,smooth,tau} from './toy-workshop.js'
import {currentPrint} from './insert-prints.js'
import {waveDemo} from './tide-feature.js'

const {PI,sin,cos}=Math
const ink=0x0c3267,teal=0x00849e,cyan=0x6aeae1,pearl=0xf6ffff,red=0xff3477
const hues=[0xffc532,0xc291fb,0x49baff]
const spots=[[-121,-12],[0,4],[120,42]]
const gloss=()=>new MeshPhongMaterial({vertexColors:true,shininess:53,specular:0x729cb3})

function tray(root){
  const g=new Group()
  part(g,box,ink,0,-14,0,390,16,208)
  part(g,box,teal,0,-4,0,390,7,208)
  for(const s of [-1,1]){
    part(g,box,cyan,189*s,3,0,11,14,207)
    part(g,box,pearl,0,3,s*98,376,14,12)
    for(let j=-2;j<=2;j++)part(g,box,j%2?ink:red,189*s,11,33*j,10,3,16)
  }
  for(let i=0;i<3;i++){
    const x=spots[i][0]
    part(g,box,hues[i],x,-13,104,65,9,5)
    for(const s of [-1,1])part(g,ball,pearl,x+42*s,-13,104,3)
  }
  root.add(bake(g,gloss()))
  const paper=currentPrint('wavecourse',new PlaneGeometry(366,183))
  paper.rotation.x=-PI/2
  root.add(paper)
}

function floatRing(){
  const g=new Group(),shell=new TorusGeometry(35,10.8,12,64)
  const pos=shell.attributes.position,uv=shell.attributes.uv
  // Pinch the material along sixteen little radial folds inside the
  // inflation seam. The crown stays smooth enough to catch a highlight.
  for(let j=0;j<pos.count;j++){
    const a=tau*uv.getX(j),b=tau*uv.getY(j)
    const tuck=Math.max(0,-cos(b))*(.5+.5*cos(a*16))**2
    const r=35+(10.8-1.6*tuck)*cos(b)
    pos.setXYZ(j,r*cos(a),r*sin(a),(10.8-2.4*tuck)*sin(b))
  }
  shell.computeVertexNormals()
  part(g,shell.rotateX(-PI/2),0xfffdfa,0,0,0)
  // Continuous rolled flange outside the tube and a short valve neck.
  const welt=new TorusGeometry(45.9,1.36,5,44).rotateX(-PI/2)
  part(g,welt,0xc3abd2,0,0,0,1,.56,1)
  part(g,cyl,0xc3abd2,29,11,19,4.1,4,4.1)
  part(g,cyl,pearl,29,13.5,19,3.6,1.4,3.6)
  const piece=bake(g,gloss())
  const rings=new InstancedMesh(piece.geometry,piece.material,3)
  rings.name='TumbleTub • welded rings'
  hues.forEach((c,i)=>rings.setColorAt(i,new Color(c)))
  return rings
}

function breaker(){
  // Section of the translucent rising wave in millimetres. The outer
  // columns lag behind the curl and fan out into a pair of soft fins.
  const profile=[[0,-46],[8,-37],[33,-32],[66,-29],[89,-24],[98,-13],[93,-1],[85,3]]
  const g=new Group(),geo=new BufferGeometry(),verts=[],color=[],index=[],lip=[]
  for(let j=0;j<=16;j++){
    const s=j/8-1,h=1-s*s
    for(const [i,[y,z]] of profile.entries()){
      const x=s*(54-6*i/7),v=y*(.19+.81*h),depth=z-(1-h)*22+9*s
      verts.push(x,v,depth)
      color.push(.015+.41*i/7,.46+.48*i/7,1)
      if(i===5)lip.push([x,v+1,depth])
      if(i&&j){
        const b=verts.length/3-1,a=b-profile.length
        index.push(a-1,b-1,b,b,a,a-1)
      }
    }
  }
  geo.setAttribute('position',new Float32BufferAttribute(verts,3))
  geo.setAttribute('color',new Float32BufferAttribute(color,3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  part(g,geo,null,0,0,0)
  part(g,pipe(lip,3.2,20),pearl,0,0,0)
  for(const s of [-1,1]){
    part(g,ball,pearl,24*s,99,-8,4.4,5.9,4.4)
    part(g,ball,cyan,37*s,85,-14,3.2,5,3.2)
  }
  const water=new MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.74,
    side:DoubleSide,depthWrite:false,shininess:79,specular:0x93cfff})
  const cast=bake(g,water)
  const waves=new InstancedMesh(cast.geometry,water,3)
  waves.name='TumbleTub • translucent crests'
  return waves
}

export function tumbleTub({bus,reduced,fixed}){
  const exhibit=new Group(),rings=floatRing(),waves=breaker(),matrix=new Matrix4()
  exhibit.name='TumbleTub • water mat'
  exhibit.position.set(waveDemo.u,.32,1.374)
  exhibit.scale.setScalar(.001)
  tray(exhibit)
  exhibit.add(rings,waves)
  let clock=0,start=0,target=fixed?1:0,value=target,from=value
  function set(t){
    waves.count=0
    for(const [i,[x,z]] of spots.entries()){
      const f=smooth((t-.215*i)/.57),angle=1.043*f+.098*sin(PI*f)
      matrix.makeRotationX(angle).setPosition(x,11+35*sin(angle),z+35*(1-cos(angle)))
      rings.setMatrixAt(i,matrix)
      if(f>.001)waves.setMatrixAt(waves.count++,matrix.makeScale(1,f,1).setPosition(x,.4,z))
    }
    waves.visible=waves.count>0
    for(const group of [rings,waves]){
      group.instanceMatrix.needsUpdate=true
      group.boundingSphere=null
    }
  }
  set(value)
  function pose(t){
    clock=t
    if(value===target)return
    const f=reduced?1:Math.min(1,(t-start)/1.46)
    value=f===1?target:from+(target-from)*f
    set(value)
  }
  function push(){
    target=1-target
    from=value
    start=clock
    pose(clock)
    bus.emit('sound',(target?[7,11,16]:[16,11,7]).map((k,i)=>[k,.32*i,.24,.16,1730+i*330]))
  }
  return {exhibit,pose,push,label:()=>target?'Lower the TumbleTub gates':'Lift the TumbleTub rings'}
}
