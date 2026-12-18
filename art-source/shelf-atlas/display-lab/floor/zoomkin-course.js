// The cutaways on the course all follow the same closed centre line.
// In particular the gate, paint and rails climb the bank together.
import {
  BufferGeometry,Float32BufferAttribute,Group,Mesh,MeshBasicMaterial,MeshPhongMaterial,
  PlaneGeometry,SRGBColorSpace,TextureLoader
} from 'three'
import {bake} from './wonder.js'
import {bead,box,disc,hoop,post,rounded} from './gearbench-parts.js'
import {wire} from './sproutlab-parts.js'
import {gates,laneInk,length,road} from './zoomkin-lap.js'

const {PI,cos,sin}=Math
const night=0x151031,ink=0x1b2552,blue=0x333589,pink=0xff437f
const mint=0x5afad6,orange=0xff672b,cream=0xfff1b8,gold=0xffb02a
const sides=[-1,1]
function painted(parts){
  const mesh=bake(parts,new MeshPhongMaterial({vertexColors:true,shininess:19,specular:0x32314b}))
  mesh.name='Orbit League • paint'
  return mesh
}
function lights(parts){
  const mesh=bake(parts,new MeshBasicMaterial({vertexColors:true}))
  mesh.name='Orbit League • light strips'
  return mesh
}
function ribbon(parts,c,u,y,v,h){
  const position=[],index=[],steps=144
  for(let i=0;i<=steps;i++){
    const d=i*length/steps
    const a=road(d,u),b=road(d,v)
    position.push(a.x,a.y+y,a.z,b.x,b.y+h,b.z)
    const j=2*i
    if(i)index.push(j-2,j-1,j, j,j-1,j+1)
  }
  const geometry=new BufferGeometry().setIndex(index)
  geometry.setAttribute('position',new Float32BufferAttribute(position,3))
  geometry.computeVertexNormals()
  const strip=new Group()
  strip.geometry=geometry
  strip.tint=c
  parts.add(strip)
}

// Make local X point across the road towards the outside rail.
// A visitor driving to the right sees +X on their right too.
function across(g,d,lane=0){
  const p=road(d,lane)
  g.position.set(p.x,p.y,p.z)
  g.rotation.order='YXZ'
  g.rotation.y=p.heading-PI/2
  g.rotation.z=Math.atan(p.bank)
  return g
}

function asphalt(parts,glow){
  // Adjacent ribbons share edge vertices. A separate paint layer on
  // top would cut into the road as its triangles twist into the bank.
  ribbon(parts,0x303967,-.486,0,.486,0)
  for(const side of sides){
    const bright=side>0?orange:mint,deep=side>0?0x94224d:0x087e97
    for(const [x,u,y,v,c,on] of [
      [.486,.51,0,0,0x8288b6],[.51,1.51,0,0,0x24315d],
      [1.51,1.56,0,0,bright,true],[1.56,1.85,0,0,deep],[1.85,1.85,0,.185,ink],
      [1.85,2.09,.185,.185,bright,true],[2.09,2.09,.185,-.26,blue],
      [2.095,2.095,-.05,-.13,bright,true],[2.09,1.85,-.26,-.35,night]
    ]){
      if(side>0)ribbon(on?glow:parts,c,x,y,u,v)
      else ribbon(on?glow:parts,c,-u,v,-x,y)
    }
  }
  for(let i=0;i<84;i++){
    const d=length*i/84,frame=across(new Group(),d)
    parts.add(frame)
    for(const s of sides){
      const color=s>0?orange:mint
      box(frame,i%2?ink:cream,1.72*s,.023,0,.21,.022,.467)
      if(i%3===0)box(frame,color,1.952*s,.243,0,.22,.119,.205)
      if(i%6===0){
        box(frame,night,2.06*s,-.021,0,.28,.73,.135)
        box(frame,color,2.06*s,.32,0,.29,.075,.15)
      }
      if(i%4===2){
        const chevron=box(frame,0x9095c4,.089*s,.018,0,.22,.012,.054)
        chevron.rotation.y=-s*.54
      }
    }
  }
  for(let i=-7;i<=7;i++)for(const s of sides){
    box(parts,(i+(s>0?1:0))%2?cream:ink,s*.1,.386,4.9+i*.197,.194,.019,.194)
  }
}

function stadium(parts,glow){
  // Low, tiered seating and ticket lights wrap the outer bowl. Leave
  // the front open so that the whole tabletop is visible from above.
  for(let i=0;i<62;i++){
    const d=i*length/62,p=road(d,3.56)
    if(p.z>6.4)continue
    const a=p.heading-PI/2
    for(let row=0;row<3;row++){
      const q=road(d,3.57+row*.61),y=1.18+row*.52
      box(parts,row===1?0x342561:0x201940,q.x,y/2-.59,q.z,.72,y+1.12,1.42).rotation.y=a
      box(glow,row===1?0xff609b:0x806cff,q.x,y+.015,q.z,.52,.04,1.41).rotation.y=a
      box(parts,ink,q.x,y+.118,q.z,.58,.18,1.35).rotation.y=a
      for(const j of [-1,0,1]){
        const c=[0xff86be,0x9493fb,0xffbd50,0x38d7e9,0x7f51c4,cream][(33*i+5*row+j+3)%6]
        const delta=j*.28
        box(glow,c,q.x+delta*sin(a),y+.246,q.z+delta*cos(a),.175,.116,.163).rotation.y=a
      }
    }
  }
  // A pocket planet in the open centre of the circuit, mounted like
  // the helmets and cups behind the real green court.
  for(const [r,y,h,c] of [[2.63,-.44,.55,night],[2.45,-.15,.07,orange],
    [2.37,-.03,.18,blue],[2.19,.09,.1,ink],[1.28,.23,.21,night],[1.17,.36,.078,gold]])
    post(parts,c,0,y,0,r,h)
  bead(parts,0x7539ca,0,1.09,0,.85)
  for(const [i,c] of [mint,orange].entries()){
    hoop(glow,c,0,1.09,0,1.31+i*.24,.046).rotation.set(1.05,.31-i*.68,0)
  }
  for(let i=0;i<8;i++){
    const a=i*PI/4
    box(glow,gold,1.89*cos(a),.163,1.89*sin(a),.25,.038,.25).rotation.y=PI/4
  }
}

function scoreboard(scene,parts,glow,url,refresh){
  const w=6.8,h=w/2
  rounded(parts,night,0,4.12,-8.21,w+.48,h+.48,.33,.135)
  const material=new MeshBasicMaterial()
  const print=new Mesh(new PlaneGeometry(w,h),material)
  print.name='Kickturn • arena print'
  print.position.set(0,4.12,-8.025)
  scene.add(print)
  if(typeof document!=='undefined'){
    material.visible=false
    material.map=new TextureLoader().load(url,()=>{material.visible=true;refresh()})
    material.map.colorSpace=SRGBColorSpace
    material.map.anisotropy=4
  }
  for(const s of sides){
    const y=4.12+s*1.77
    box(glow,s<0?orange:mint,0,y,-8.015,6.96,.081,.052)
    post(parts,blue,2.48*s,1.21,-8.19,.17,3.15)
    for(let i=0;i<7;i++)disc(glow,i%2?cream:mint,3.52*s,2.73+i*.45,-8.012,.058,.071)
  }
}

function gate(g,d,lane){
  const light=laneInk(lane),shell=new Group(),lit=new Group(),foot=new Group()
  across(foot,d,lane)
  g.add(foot)
  for(const s of sides){
    box(shell,night,.646*s,.127,0,.134,.256,.328)
    box(lit,light,.646*s,.183,0,.143,.046,.345)
  }
  const path=[[-.644,.224,0],[-.644,1.047,0],[-.515,1.374,0],
    [0,1.566,0],[.515,1.374,0],[.644,1.047,0],[.644,.224,0]]
  wire(shell,ink,.092,path,22)
  wire(lit,light,.057,path.map(([x,y])=>[x,y,.075]),22)
  box(lit,light,0,.03,0,1.22,.028,.124)
  // The diamond stays visible above the lane even on the steep bank.
  box(shell,night,0,1.64,.065,.345,.345,.12).rotation.z=PI/4
  box(lit,light,0,1.64,.146,.214,.214,.06).rotation.z=PI/4
  const frame=painted(shell),rim=lights(lit)
  foot.add(frame,rim)
  foot.name='Kickturn • gate '+d.toFixed(2)
  return {foot,rim}
}

export function circuit(scene,url,refresh){
  const parts=new Group(),glow=new Group()
  asphalt(parts,glow)
  stadium(parts,glow)
  scoreboard(scene,parts,glow,url,refresh)
  scene.add(painted(parts),lights(glow))
  const hoops=gates.map(({at,lane})=>gate(scene,at,lane))
  return (lap,chase)=>{
    for(const [i,{foot,rim}] of hoops.entries()){
      const passed=i<lap.results.length
      foot.visible=!passed||!chase
      const hot=i===lap.results.length
      const intensity=passed?(lap.results[i] ? .7 : .15):hot?1.44:.51
      rim.material.color.setScalar(intensity)
      foot.scale.setScalar(passed ? .23 : 1)
    }
  }
}
