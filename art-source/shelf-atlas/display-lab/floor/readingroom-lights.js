import {CylinderGeometry,Mesh,MeshPhongMaterial,RingGeometry,TorusGeometry} from 'three'
import {part} from './wonder.js'
import {bead,box,disc,post} from './gearbench-parts.js'
import {cos,sin,PI,group,wrap,line,turn,finish} from './treats-parts.js'
import {bark,brass,gold,linen,cedar} from './readingroom-art.js'

const radius=302
function ring(g,lo,hi,depth){
  const r=radius/256
  const face=new RingGeometry(lo*r,hi*r,64)
  const {uv,position}=face.attributes
  for(let i=0;i<position.count;i++)
    uv.setXY(i,.5+position.getX(i)/(2*radius),.5+position.getY(i)/(2*radius))
  part(g,face,0xffffff,0,0,depth).panel=0
  const outer=hi*r
  part(g,new CylinderGeometry(outer,outer,depth,64,1,true).rotateX(PI/2),cedar,0,0,depth/2)
  part(g,new TorusGeometry(outer,2.4,4,64),lo?brass:gold,0,0,depth)
}

export function puzzle(root,press,g){
  const p=group(g,-320,1420,334)
  disc(p,bark,0,0,-188,163,192)
  disc(p,cedar,0,0,-91,263,168)
  part(p,new CylinderGeometry(307,307,58,64).rotateX(PI/2),bark,0,0,-26)
  ring(p,185,256,14)
  ring(p,0,27.5,63)
  const offsets=[-2.1,1.61,-1.5]
  const rings=[[102,184],[54,100],[29,52]].map(([lo,hi],i)=>{
    const join=group(),z=25+i*12
    ring(join,lo,hi,z)
    // Three wooden pips meet the fixed bezel mark when solved.
    bead(join,gold,0,-hi*radius/256+8,z,10,10,7)
    const o=finish(press,join,'Glowcurl ring '+(1+i))
    o.position.copy(p.position)
    root.add(o)
    return o
  })
  bead(p,gold,0,-232,16,9,13,6)
  const lamp=group(),curve=[]
  for(let i=0;i<46;i++){
    const a=i*.34,r=1+i*.607
    curve.push([r*cos(a),r*sin(a),69])
  }
  line(lamp,0xffdf58,4.3,curve,51)
  const spark=finish(press,lamp,'Amber spiral')
  spark.position.copy(p.position)
  root.add(spark)
  return (stage,t)=>{
    rings.forEach((ring,i)=>{
      const offset=stage===0?t:i<stage-1?0:i===stage-1?1-t:1
      ring.rotation.z=offsets[i]*offset
    })
    spark.visible=stage===3&&t>.91
  }
}

function nestedGlass(){
  const glass=new MeshPhongMaterial({
    color:0xf58317,emissive:0x421105,transparent:true,opacity:.23,depthWrite:false,
    specular:0xffcc8b,shininess:27
  })
  const inner=new Mesh(new CylinderGeometry(118,118,321,30,1,true),glass)
  const outer=new Mesh(new CylinderGeometry(153,153,317,32,1,true),glass)
  outer.renderOrder=1
  inner.name='Inner amber glass'
  outer.name='Outer amber glass'
  inner.position.set(320,1088,391)
  inner.add(outer)
  return inner
}

export function lantern(root,press,g){
  const body=group(g,320,836,391)
  for(const s of [-1,1]){
    post(body,brass,s*165,241,0,8,399)
    disc(body,gold,s*165,424,0,18,21)
  }
  line(body,cedar,9,[[-165,424,0],[-165,554,0],[-113,643,0],[0,675,0],[113,643,0],[165,554,0],[165,424,0]],25)
  turn(body,bark,[[188,0],[188,34],[177,49],[150,61],[124,86],[0,86]])
  turn(body,brass,[[188,11],[190,12],[190,24],[188,25]])
  turn(body,bark,[[0,417],[164,417],[164,439],[131,453],[107,487],[70,497],[0,497]])
  for(let i=0;i<16;i++){
    const a=PI*i/8
    box(body,brass,110*sin(a),465,110*cos(a),17,26,16).rotation.y=a
  }
  post(body,brass,0,500,0,70,17)
  bead(body,gold,0,514,0,16,21,16)
  // The flame sits on the inner amber cylinder. The travelling drop
  // is a copper wire wound against the outside cylinder.
  post(body,0x8a2d10,0,252,0,108,334).glass=true
  wrap(body,6,120,247,199,1.086)
  root.add(nestedGlass())
  const wheel=group()
  for(const h of [83,413]){
    post(wheel,cedar,0,h,0,159,30)
    post(wheel,brass,0,h,0,160,9)
  }
  const wire=[[0,391],[41,344],[88,277],[96,205],[69,151],[0,123],[-69,151],[-96,205],[-88,277],[-41,344]]
  line(wheel,gold,7,wire.map(([x,y])=>[x,y,Math.sqrt(157**2-x*x)]),35,true)
  for(let j=0;j<17;j++){
    const a=j*2*PI/17
    box(wheel,gold,160*sin(a),83,160*cos(a),12,24,8).rotation.y=a
  }
  const rim=finish(press,wheel,'Copper drop')
  rim.position.copy(body.position)
  const light=group()
  post(light,0xffbe32,0,251,0,116,310)
  for(let i=0;i<12;i++){
    const a=PI*i/6
    bead(light,linen,143*sin(a),449,143*cos(a),8,5,8)
  }
  const glow=finish(press,light,'Golden wick')
  glow.position.copy(body.position)
  root.add(rim,glow)
  return (stage,t)=>{
    const angle=stage?1-t:t
    rim.rotation.y=-1.369*angle
    glow.visible=angle<.13
  }
}
