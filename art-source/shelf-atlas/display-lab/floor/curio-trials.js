// Three shop samples share the rail. Each retains its position between
// visits, including the visual clues needed to play in silence.
import {
  BoxGeometry,CatmullRomCurve3,CylinderGeometry,Group,Mesh,MeshBasicMaterial,
  MeshPhongMaterial,OctahedronGeometry,Path,Shape,SphereGeometry,TorusGeometry,
  TubeGeometry,Vector3
} from 'three'
import {bake,part,strut} from './wonder.js'
import {cover} from './curio-art.js'
import {puzzles} from './curio-feature.js'
import {relief} from './curio-packs.js'

const {PI,cos,sin}=Math
const brass=0xb56628,gold=0xffcc61,chrome=0xb5a8b9,ivory=0xfff1cd
const ink=0x1a1027,slate=0x3a2945,grape=0x640f99,berry=0xa81056
const teal=0x036251,mint=0x9cfad0,glow=0xeaff36,magenta=0xff1754
const block=new BoxGeometry(),disk=new CylinderGeometry(1,1,1,20)
const pin=disk.clone().rotateX(PI/2),round=new SphereGeometry(1,12,8)
const stone=new OctahedronGeometry(),light=new MeshBasicMaterial({vertexColors:true})
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
function cast(points,r,sides=7){
  return new TubeGeometry(new CatmullRomCurve3(points.map(p=>new Vector3(...p))),points.length*4,r,sides)
}
function mount(root,group,mat,name,x=0,y=0,z=0){
  const m=bake(group,mat)
  m.name=name
  m.position.set(x,y,z)
  root.add(m)
  return m
}
function cut(xy,depth,trim=1){
  const s=new Shape()
  s.moveTo(...xy[0])
  for(const p of xy.slice(1))s.lineTo(...p)
  s.closePath()
  return relief(s,depth,trim)
}

// Each strip carries only one drop. Sliding them to the brass notches
// reproduces the rising perforations in the copper tag on the pack.
function evidence({root,mat}){
  const g=new Group()
  part(g,block,ink,0,14,-49,259,28,207)
  part(g,block,brass,0,31,-49,249,6,196)
  part(g,block,slate,0,167,-58,238,266,92)
  part(g,block,0x062931,0,159,-7,220,226,9)
  for(const s of [-1,1]){
    part(g,disk,brass,116*s,172,5,9,283,9)
    for(const y of [45,264,302])part(g,disk,gold,116*s,y,5,11,10,11)
    part(g,stone,gold,116*s,319,5,11,14,11)
  }
  // The prism splits to leave a jade slit. No silhouette is visible.
  const lens=new Group()
  part(g,block,brass,0,317,-56,55,118,19)
  for(const s of [-1,1]){
    part(g,block,brass,78*s,334,-17,11,94,13)
    for(const y of [306,362])part(g,pin,gold,78*s,y,1,8,8,32)
  }
  part(g,pin,teal,0,334,-18,79,51,24)
  part(lens,pin,mint,0,334,-2,69,32,3)
  part(lens,stone,teal,0,334,3,15,38,6)
  mount(root,lens,light,'Cryptid • gaze')
  const halves=[-1,1].map(s=>{
    const slab=new Group()
    const geom=cut([[-97,2],[4,52],[96,2]],24,1.8)
    part(slab,geom,brass,0,0,11).rotation.z=s<0?PI:0
    part(slab,geom,ink,0,0,18,.91,.865,.9).rotation.z=s<0?PI:0
    part(slab,block,gold,0,7*s,31,160,3,2)
    const rail=mount(root,slab,mat,s<0?'Cryptid • sill':'Cryptid • crown',0,334)
    return rail
  })
  const slides=[]
  for(let i=0;i<3;i++){
    const y=85+i*74,x=-45+i*45
    for(const s of [-1,1]){
      part(g,block,brass,0,y+s*33,16,219,6,36)
      part(g,stone,gold,x,y+s*33,36,5,6,4)
    }
    const slide=new Group()
    part(slide,block,0x0c433f,0,0,6,131,59,15)
    part(slide,block,teal,0,-20,16,124,2,2)
    part(slide,block,mint,0,25,15,121,1.8,2)
    for(const s of [-1,1]){
      part(slide,pin,brass,55*s,-2,18,6,6,8)
      part(slide,pin,gold,55*s,-2,23,3,3,5)
    }
    const r=10+5*i
    part(slide,round,0x1bc18f,0,-6,24,r,r,r*.65)
    part(slide,stone,0x35e59b,0,4,23,r*.75,r*1.15,r*.53)
    part(slide,round,mint,-.37*r,-3,24+r*.56,2.8,4,2)
    slides.push(mount(root,slide,mat,'Cryptid • strip '+(i+1),0,y))
  }
  mount(root,g,mat,'Cryptid • viewer')
  const aim=[-45,0,45],start=[41,-43,-31]
  return {
    steps:3,duration:.63,label:i=>i===3?'A gaze in the stone  ·  Reset':'Slide drop '+(i+1)+' of 3',
    notes:i=>i===3?[[12,0,.24,.2,1600],[19,.23,.65,.18,2200],[24,.32,.72,.11,2750]]
      :[[i*4,0,.28,.23,1100]],
    pose(t){
      for(const [i,m] of slides.entries())m.position.x=start[i]+(aim[i]-start[i])*ease((t-i)*1.54)
      const lift=24*ease((t-2.63)/.37)
      halves[0].position.y=334-lift
      halves[1].position.y=334+lift
    }
  }
}

// The same tube follows two hand-shaped spines. Only its lower coils
// extend, so the top eyelet, the face and the real split ring stay rigid.
function spring({root,mat}){
  const base=new Group()
  for(const [y,r,h,c] of [[8,128,16,ink],[20,122,8,grape],[29,119,11,ink]]){
    part(base,disk,c,0,y,-6,r,h,r*.83)
  }
  for(let i=-7;i<=7;i++){
    const a=i*.196
    part(base,block,i%2?gold:grape,118*sin(a),19,-6+99*cos(a),14,14,6).rotation.set(0,a,.285,'YXZ')
  }
  mount(root,base,mat,'Pulse • base')

  const path=[
    [108,86,49,0],[101,103,7,0],[79,87,-18,0],[74,58,9,0],[31,57,51,0],
    [-23,57,61,0],[-67,61,35,.08],[-80,66,-5,.17],[-54,74,-41,.27],
    [-6,80,-55,.37],[47,88,-40,.46],[66,96,-8,.55],[48,99,35,.66],
    [-6,96,59,.77],[-58,100,42,.86],[-79,115,3,.96],[-55,137,-35,1],
    [8,149,-49,1],[56,152,-26,1],[58,162,14,1],[19,171,34,1],
    [-31,164,37,1],[-65,153,18,1],[-66,166,-9,1],[-38,191,-8,1],[-5,201,-3,1]
  ]
  const order=lift=>cast(path.map(([x,y,z,f])=>[x-12+sin(f*PI)*lift*10,y+lift*f*102,z]),18,9)
  const closed=order(0),open=order(1)
  for(const key of ['position','normal'])closed.morphAttributes[key]=[open.attributes[key]]
  const tube=new Mesh(closed,new MeshPhongMaterial({color:0xa716c5,shininess:39,specular:0xf7bcff}))
  tube.name='Pulse • coil'
  root.add(tube)
  const tip=new Group()
  part(tip,pin,berry,96,86,51,18,18,6)
  part(tip,pin,magenta,96,86,55,15,15,3)
  mount(root,tip,mat,'Pulse • loose end')
  const face=new Group()
  part(face,round,0x160821,-11,133,11,59,39,48)
  part(face,round,ivory,15,135,50,17,16,14)
  part(face,round,ink,22,139,62,5.3,6,3.1)
  part(face,round,ivory,23,142,65,1.7)
  for(const s of [-1,1])part(face,block,ivory,-26,133+s*6,62,27,4,6).rotation.z=-s*.39
  part(face,new TorusGeometry(22,12,8,21),grape,-13,216,-2)
  part(face,new TorusGeometry(21,4.7,6,20),chrome,-9,244,-1).rotation.y=1.2
  // Bent gate and eyelet of a clip, carried by the silver ring.
  part(face,pin,chrome,0,269,8,10,10,12)
  for(const [a,b] of [[[2,268,8],[23,272,8]],[[25,261,9],[18,281,9]]])
    strut(face,a,b,3.1,chrome)
  part(face,cast([[20,271,9],[42,265,9],[68,272,9],[74,285,9],
    [51,294,9],[20,278,9]],4.8),chrome,0,0,0)
  const top=mount(root,face,mat,'Pulse • wink')
  return {
    steps:1,duration:.97,label:i=>i?'Wind up Hazard Pulse':'Twist to uncoil Hazard Pulse',
    notes:i=>i?[[1,0,.19,.22,1630],[8,.07,.18,.17,1940],[20,.23,.54,.18,3100],[13,.52,.31,.13,1910]]
      :[[12,0,.16,.2,1370],[5,.12,.2,.16,1400],[0,.23,.27,.16,1140]],
    pose(t,age,i){
      const bounce=age<1?sin(age*PI*4)*.24*(1-age)**2*(i?1:-1):0
      const lift=t+bounce
      tube.morphTargetInfluences[0]=lift
      top.position.y=102*lift
      root.rotation.y=.31*sin(t*PI)
    }
  }
}

// The foil contains a vinyl circuit and its matching collector card.
// The stepped outline and the square void go all the way through the cast.
function glitch({root,mat,art}){
  const g=new Group(),outline=new Shape()
  part(g,block,ink,0,8,-12,265,16,159)
  part(g,block,magenta,0,14,65,256,4,3)
  for(const s of [-1,1]){
    part(g,block,slate,s*70,216,-52,13,399,13)
    part(g,block,brass,s*66,216,-43,5,399,6)
    part(g,stone,gold,s*70,408,-52,8,14,8)
    for(const z of [-15,22]){
      const x=s*(z<0?38:63)
      for(const [u,y,w,h] of [[0,55,19,26],[s*8,40,33,9],[s*21,29,11,26],[s*27,18,23,6]]){
        part(g,block,chrome,x+u,y,z,w,h,14)
      }
    }
  }
  const loop=[[-99,85],[-99,164],[-84,164],[-84,198],[-66,198],[-66,233],[20,233],[20,251],
    [47,251],[47,269],[69,269],[69,205],[90,205],[90,169],[104,169],[104,82],[90,82],[90,59],
    [63,59],[63,49],[44,49],[44,55],[-26,55],[-26,45],[-51,45],[-51,56],[-86,56],[-86,85]]
  outline.moveTo(...loop[0])
  for(const pt of loop.slice(1))outline.lineTo(...pt)
  outline.closePath()
  const hole=new Path()
  hole.moveTo(-23,117)
  hole.lineTo(61,117)
  hole.lineTo(61,199)
  hole.lineTo(-23,199)
  hole.closePath()
  outline.holes.push(hole)
  // Returning the card uncovers the split heart from the foil seam.
  part(g,block,ink,0,340,-55,133,149,8)
  const cells=['01100110','11101111','11110111','01101110','00110100','00011000']
  const prize=new Group()
  for(const [j,row] of cells.entries())for(const [k,on] of Array.from(row).entries()){
    if(on==='1')part(prize,block,2*k<row.length?magenta:glow,(k-3.5)*13,380-j*13,-48,12,12,4)
  }
  mount(root,prize,light,'Glitch • prize')
  part(g,relief(outline,41,2.5),grape,0,0,0)
  part(g,relief(outline,1,.45),0x38125e,0,0,24)
  for(const s of [-1,1]){
    part(g,block,0x9c38ef,19+s*44,158,26,5,89,3)
    part(g,block,0x9c38ef,19,158+s*43,26,92,4,3)
  }
  function chip(x,y){
    part(g,block,ink,x,y,29,26,24,8)
    for(let k=-1;k<=1;k++)for(const s of [-1,1]){
      part(g,block,chrome,x+7*k,y+s*14,28,3.6,6,4)
      part(g,block,chrome,x+s*15,y+7*k,28,6,3.6,4)
    }
  }
  function trace(...pts){
    for(let i=1;i<pts.length;i++)strut(g,[...pts[i-1],27],[...pts[i],27],1.6,gold)
  }
  chip(-48,191)
  chip(76,106)
  trace([-48,191],[-48,146],[-69,138],[-69,76],[-52,68],[4,68])
  trace([-55,191],[-55,157],[-76,149],[-76,120],[-66,112])
  trace([-45,195],[-45,217],[49,217],[73,182],[73,151],[81,143],[81,104])
  trace([-45,214],[1,214],[22,209],[40,209])
  trace([74,100],[74,76],[55,70],[16,70])
  for(const [x,y] of [[-70,138],[4,68],[-76,120],[16,70],[49,217],[81,143]])
    part(g,round,chrome,x,y,29,4.1)
  for(const y of [208,221])part(g,block,gold,-6,y,29,15,7,3)
  const smile=new Group()
  for(const [i,y] of [102,93,85,84,89,98].entries()){
    part(g,block,ink,-42+i*16,y,27,14,14,3)
    part(smile,block,0xffffff,-42+i*16,y,29,10,10,3)
  }
  const grin=mount(root,smile,new MeshBasicMaterial({color:magenta}),'Glitch • grin')
  const pane=new Mesh(block,new MeshPhongMaterial({color:0xb07cff,transparent:true,
    opacity:.1,depthWrite:false,shininess:89,specular:0xc5a6ff}))
  pane.scale.set(85,84,2)
  pane.position.set(19,158,25)
  root.add(pane)
  const eye=new Mesh(block,new MeshBasicMaterial({color:glow}))
  eye.name='Glitch • lost pixel'
  eye.scale.set(18,18,8)
  root.add(eye)
  const carrier=new Group()
  part(carrier,block,ink,0,88,-2,131,179,4)
  part(carrier,block,magenta,0,176,0,131,3,1)
  const card=mount(root,carrier,mat,'Glitch • match card',4,0,-36)
  card.add(new Mesh(cover('ticket'),art))
  mount(root,g,mat,'Glitch • circuit')
  return {
    steps:1,duration:.78,label:i=>i?'Pixel restored  ·  Eject card':'Slide the card into Rotten Glitch',
    notes:i=>i?[[9,0,.17,.25,1150],[16,.166,.2,.2,1750],[21,.37,.2,.19,2140],[28,.61,.58,.12,3100]]
      :[[12,0,.21,.17,1600],[0,.14,.22,.16,1140]],
    pose(t){
      card.position.y=234-171*t
      eye.position.set(40-21*t,172-14*t-24*sin(t*PI),-1)
      grin.material.color.set(t>.96?glow:magenta)
    }
  }
}

export function trials(ctx){
  return [evidence,spring,glitch].map((build,i)=>{
    const root=new Group()
    root.position.set(puzzles[i].u*1000,0,[846,816,865][i])
    ctx.root.add(root)
    const {steps,duration,label,notes,pose}=build({...ctx,root})
    let index=ctx.posed?steps:0,from=index,position=index,clock=0,start=-5,settled=false
    function tick(time){
      clock=time
      if(settled)return
      const age=ctx.reduced||ctx.posed?1:Math.min(1,(time-start)/duration)
      position=from+(index-from)*ease(age)
      pose(position,age,index)
      settled=age===1
    }
    function tap(){
      index=(index+1)%(steps+1)
      from=position
      start=clock
      settled=false
      ctx.bus.emit('sound',notes(index))
      tick(clock)
    }
    tick(0)
    return {label:()=>label(index),tap,tick}
  })
}
