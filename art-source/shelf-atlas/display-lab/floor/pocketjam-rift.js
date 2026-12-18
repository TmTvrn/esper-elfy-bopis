// The three rubber membranes share a cradle. A fourth bass switch moves
// the whole silver logo rail. A strike bows the centre of the skin while
// its perimeter stays tensioned under the annular grip.
import {
  BufferGeometry,Float32BufferAttribute,Group,Mesh,MeshBasicMaterial,MeshPhongMaterial,TorusGeometry
} from 'three'
import {ridePrint} from './rideprints.js'
import {box,merge,rounded,step} from './gearbench-parts.js'
import {face,ring} from './pocketjam-parts.js'

const {PI,sin,cos}=Math
const rubber=0x17161e,grip=0x2b3036,chrome=0xc0c9d7,acid=0xcaff24,violet=0x9940ff
function skin(index,r){
  const v=[],indices=[],rings=5,n=32
  for(let i=0;i<=rings;i++)for(let j=0;j<n;j++){
    const phase=j/n*2*PI
    v.push(r*i/rings*cos(phase),r*i/rings*sin(phase),0)
    if(!i)continue
    const p=i*n+j,u=i*n+(j+1)%n
    indices.push(p-n,p,u,p-n,u,u-n)
  }
  const geo=new BufferGeometry()
  const pos=new Float32BufferAttribute(v,3)
  geo.setAttribute('position',pos)
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const material=new MeshPhongMaterial({color:0x353740,specular:0xa4acbb,shininess:24})
  // Centre UVs on the fixed rim and update depth only below. The ink
  // bends with the same skin that catches the light under a hard strike.
  if(index===1){
    const uv=[]
    for(let i=0;i<pos.count;i++)uv.push(.5+pos.getX(i)/r*.5,.5+pos.getY(i)/r*.5)
    geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
    material.name='rift-echo'
    material.color.setHex(0xffffff)
    material.map=ridePrint('rift-echo',geo).map
    material.alphaTest=.24
  }
  const pad=new Mesh(geo,material)
  pad.name='Rift membrane '+(index+1)
  function bow(depth){
    for(let i=0;i<=rings;i++){
      const h=-depth*(1-(i/rings)**2)**2
      for(let j=0;j<n;j++)pos.setZ(i*n+j,h)
    }
    pos.needsUpdate=true
    geo.computeVertexNormals()
  }
  return {pad,bow}
}
function pad(root,g,index){
  const middle=index===1,r=middle?132:110,x=(index-1)*259,y=middle?410:355
  // Leave 33 mm of air behind the head so the dimpling centre and
  // its electric strike never pass through the opaque back of the drum.
  face(g,rubber,x,y,-18,r,46)
  face(g,grip,x,y,0,r+1,17)
  ring(g,grip,x,y,22,r-11,16)
  ring(g,chrome,x,y,38,r-8,5)
  ring(g,middle?violet:rubber,x,y,44,r-17,7)
  ring(g,grip,x,y,43,r-26,4)
  for(let j=0;j<36;j++){
    const a=j*PI/18
    box(g,grip,x+(r-1)*cos(a),y+(r-1)*sin(a),7,9,7,52).rotation.z=a
  }
  const {pad,bow}=skin(index,r-24)
  const echo=new Mesh(new TorusGeometry(r-29,3,6,32),new MeshBasicMaterial({color:acid}))
  echo.name='Lime ripple '+(index+1)
  pad.position.set(x,y,42)
  echo.position.set(x,y,44)
  root.add(pad,echo)
  let prior
  return (dt,reduced,selected)=>{
    const phase=step(0,.426,dt)
    const depth=reduced||dt<0||dt>.735?3:3+sin(dt*34)*Math.exp(-5.8*dt)*34
    if(prior!==depth)bow(depth)
    prior=depth
    const pulse=reduced?Number(selected):dt<0?0:1-phase
    pad.material.emissive.setHex(acid).multiplyScalar(.258*pulse)
    echo.scale.setScalar(pulse?1-.77*pulse:.912)
    echo.material.color.setHex(acid).multiplyScalar(.277+.723*pulse)
  }
}
export function rift(badge){
  const root=new Group(),g=new Group(),button=new Group()
  rounded(g,rubber,0,120,-6,806,240,159,24)
  rounded(g,grip,0,224,-54,689,187,92,24)
  rounded(g,grip,0,349,-59,581,93,52,23)
  for(const x of [-351,351]){
    for(let i=-3;i<=3;i++)box(g,i===0?acid:grip,x,118+i*21,76,58,9,7)
  }
  const pads=[0,1,2].map(i=>pad(root,g,i))
  rounded(button,acid,0,0,0,585,228,42,19)
  rounded(button,rubber,0,0,8,568,214,54,18)
  const bass=merge('Rift bass rail',button,41),logo=badge('rift',440,224)
  logo.position.set(0,0,36)
  bass.add(logo)
  root.add(merge('Rift chassis',g,59),bass)
  let active=-1,last=-4
  function pose(t,reduced){
    const dt=t-last,pressed=active===3
    const first=pressed||active<0?1:active
    const order=first===1?[1,0,2]:[first,1,2-first]
    for(const [i,fn] of pads.entries())fn(dt-[0,.13,.248][order.indexOf(i)],reduced,i===active)
    const punch=pressed&&!reduced?sin(PI*step(0,.24,dt)):0
    bass.position.set(0,121,90-punch*18)
    bass.material.emissive.setHex(acid).multiplyScalar(pressed?(reduced?.12:punch*.223):0)
  }
  return {root,pose,hit(key,t){last=t;active=key},reset(){active=-1;last=-4}}
}
