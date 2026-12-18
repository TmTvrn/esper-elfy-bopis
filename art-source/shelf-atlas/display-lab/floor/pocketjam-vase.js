// The ceramic body is fluted all the way around. Three different ribbons
// frame independent strings, each with a damped centre and two fixed ends.
import {
  BufferGeometry,CylinderGeometry,Float32BufferAttribute,Group,Mesh,MeshBasicMaterial,Vector3
} from 'three'
import {part} from './wonder.js'
import {bead,box,disc,ink,merge,panel,post,rounded,step} from './gearbench-parts.js'
import {tube} from './pocketjam-parts.js'

const {sin,cos,PI}=Math
const cobalt=0x1235cb,sky=0x408afd,deep=0x162673,ivory=0xffebc3,brass=0xe29b24,leaf=0x0b4739
const stems=[[-285,244,167,-.35,0xd579fd],[0,277,198,.19,0xff4932],[281,312,210,.39,0xffae19]]
function body(){
  const rows=[[84,65],[92,99],[104,112],[149,136],[183,126],[206,97],[230,92],[240,104]]
  const points=[],indices=[],n=56
  for(const [i,[y,r]] of rows.entries())for(let j=0;j<n;j++){
    const a=j/n*2*PI,twist=a+.18*sin(i*.92)
    const radius=r+(j%4===0?-9:4)
    points.push(radius*cos(twist),y,radius*.77*sin(twist))
    if(!i)continue
    const p=i*n+j,u=i*n+(j+1)%n
    indices.push(p-n,p,u,p-n,u,u-n)
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(points,3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}
function ceramic(g){
  rounded(g,leaf,0,40,-3,1022,80,204,20)
  rounded(g,brass,0,74,0,991,13,206,5)
  post(g,deep,0,84,0,104,12)
  part(g,body(),cobalt,0,0,0)
  for(const s of [-1,1]){
    const handles=[[101,203,0],[164,245,0],[216,222,0],[194,161,0],[111,119,0]]
    tube(g,cobalt,handles.map(([x,y,z])=>[x*s,y,z]),17)
    tube(g,sky,handles.slice(0,3).map(([x,y])=>[s*x,y+6,14]),3,10)
  }
  post(g,deep,0,237,0,106,17)
  post(g,ivory,0,247,0,100,14)
  for(const x of [-72,0,72]){
    post(g,brass,x,261,0,18,22)
    post(g,ivory,x,266,0,15,4)
    box(g,brass,x+17,261,9,11,9,13)
  }
  // A green plinth under all three stems carries the joint play switch.
  for(const k of [-1,1])for(let i=0;i<7;i++){
    const x=k*(182+i*43)
    box(g,0x0b3029,x,39,102,29,47,11)
    box(g,ivory,x,39,110,10,12+31*sin(i*.87)**2,5)
  }
  rounded(g,ink,0,40,102,207,75,25,10)
}
function ribbon(x,y,h,tilt,c){
  const group=new Group()
  const points=[[0,0,-7],[-69,h*.39,-18],[-58,h*.8,2],[0,h,14],
    [63,h*.86,6],[72,h*.51,-12],[0,0,14]]
  const strip=points.map(([u,v,z])=>[u,v,z])
  tube(group,c,strip,19,26).scale.z=.75
  tube(group,ivory,strip.slice(1,5).map(([u,v,z])=>[u,v,z*.75+14]),2,17)
  for(const end of [0,h])bead(group,brass,0,end,13,14,14,11)
  const bow=merge('Ribbon bow',group,44)
  bow.position.set(x,y,0)
  bow.rotation.z=-tilt
  return bow
}
function string(g,index){
  const [x,y,h,tilt,c]=stems[index]
  const arch=ribbon(x,y,h,tilt,c)
  arch.name='Ribbon bow '+(index+1)
  g.add(arch)
  const endpoints=[new Vector3(x,y,18),new Vector3(x+h*sin(tilt),y+h*cos(tilt),18)]
  const up=new Vector3(0,1,0),middle=new Vector3(),axis=new Vector3()
  const material=new MeshBasicMaterial({color:ivory})
  const rods=endpoints.map((_,k)=>{
    const m=new Mesh(new CylinderGeometry(4,4,1,7),material)
    m.name='String '+(index+1)+' end '+k
    g.add(m)
    return m
  })
  return (dt,reduced,selected)=>{
    const phase=reduced||dt>=1?0:sin(dt*41)*Math.exp(-4*dt)
    const a=phase*51
    middle.copy(endpoints[0]).lerp(endpoints[1],.5)
    middle.x+=a*cos(tilt)
    middle.y-=a*sin(tilt)
    middle.z+=a*.31
    for(const [i,r] of rods.entries()){
      r.position.copy(endpoints[i]).lerp(middle,.5)
      axis.subVectors(middle,endpoints[i])
      r.scale.y=axis.length()
      r.quaternion.setFromUnitVectors(up,axis.normalize())
    }
    const bright=reduced?Number(selected):1-step(.093,.689,dt)
    arch.material.emissive.setHex(c).multiplyScalar(.46*bright)
    material.color.setHex(bright?0xffffee:ivory)
  }
}
export function vase(badge){
  const root=new Group(),g=new Group(),switchCap=new Group()
  ceramic(g)
  const strings=stems.map(([x,y],i)=>{
    const sx=(i-1)*72
    tube(g,brass,[[sx,267,0],[(sx+x)*.5,279+i*16,-26],[x,y,0]],8,12)
    return string(root,i)
  })
  rounded(g,leaf,-304,488,-70,373,110,18,8)
  const mark=badge('flower',340,98)
  mark.position.set(-304,488,-58)
  rounded(switchCap,0x25be90,0,0,0,181,55,25,10)
  for(const x of [-51,0,51])panel(switchCap,ivory,[[x-12,-16],[x+15,0],[x-12,16]],14,4,1)
  const button=merge('Ensemble switch',switchCap,42)
  root.add(merge('Wildflower vase and stand',g,64),mark,button)
  let pressed=-3,active=-1
  const last=[-3,-3,-3]
  function pose(t,reduced){
    strings.forEach((s,i)=>s(t-last[i],reduced,active===i))
    button.position.set(0,40,123-(reduced?0:11*sin(PI*step(0,.31,t-pressed))))
  }
  function reset(){active=-1;pressed=-3;last.fill(-3)}
  return {root,pose,reset,pluck(i,t){active=i;last[i]=t},press(t){pressed=t}}
}
