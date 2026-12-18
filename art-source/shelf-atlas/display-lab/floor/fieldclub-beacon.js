import {Group} from 'three'
import {rivet} from './gearbench-parts.js'
import {amber,beam,box,chime,cream,disc,hoop,lime,midnight,mould,orange,panel,rounded,rust,sky,step,wire} from './fieldclub-moulds.js'

const {PI,sin,cos}=Math
const olive=0x727141,slate=0x383d32,iron=0x9aa1a6,navy=0x0c396d,blue=0x1468b4
const shapes=[
  [[-24,18],[24,18],[0,-24],[-24,18]],
  [[0,22],[23,0],[0,-22],[-23,0],[0,22]],
  [[-24,-18],[24,-18],[0,24],[-24,-18]]
]
const body=[[-208,28],[-177,0],[91,0],[129,43],[129,598],[82,656],[-153,656],[-208,596]]

export function beacon(){
  const root=new Group()
  mould(root,'Bunker Boy • clip and rail',g=>{
    panel(g,slate,body,-37,171,12).position.y=12
    panel(g,olive,body,50,38,8).position.y=12
    rounded(g,slate,-209,315,-44,78,412,132,23)
    wire(g,iron,21,[[-171,536,-18],[-246,508,12],[-237,246,21],[-263,152,26]],12)
    for(const x of [-157,78])for(const y of [57,615])rivet(g,x,y,71,23)
    rounded(g,slate,-53,227,76,112,321,15,7)
    rounded(g,midnight,-53,227,88,72,287,12,5)
    rounded(g,navy,91,298,86,109,384,36,12)
    for(const y of [111,483]){
      box(g,iron,102,y,126,124,13,26)
      rivet(g,157,y,132,10)
    }
    rounded(g,slate,232,298,-38,142,394,79,19)
    for(const y of [130,468])rounded(g,iron,229,y,28,128,27,46,10)
    disc(g,slate,-53,492,75,115,29)
    hoop(g,iron,-53,492,94,100,7)
    panel(g,amber,[[-70,619],[-36,619],[-53,596]],101,16)
  })
  const dial=mould(root,'Bunker Boy • compass',g=>{
    disc(g,midnight,0,0,0,92,25)
    disc(g,olive,0,0,11,63,11)
    for(let i=0;i<16;i++){
      const a=i*PI/8
      box(g,i%4?cream:amber,76*sin(a),76*cos(a),16,9,i%4?16:28,7).rotation.z=-a
    }
    panel(g,orange,[[-20,-7],[0,61],[20,-7]],22,7)
    panel(g,cream,[[-20,-7],[0,-62],[20,-7]],22,7)
    rivet(g,0,0,28,13)
  })
  dial.position.set(-53,492,103)
  const line=mould(root,'Bunker Boy • through route',g=>{
    box(g,lime,-53,226,117,8,214,5)
    for(let i=0;i<3;i++)box(g,midnight,-53,315-89*i,126,39,39,5)
  })
  const symbols=shapes.map((shape,i)=>mould(root,'Bunker Boy • symbol '+(i+1),g=>{
    for(let j=0;j<shape.length-1;j++)beam(g,lime,...shape[j],...shape[j+1],0,9,8)
  }))
  function plate(orangeRoute){
    const edge=orangeRoute?rust:navy,face=orangeRoute?orange:blue
    return mould(root,'Bunker Boy • '+(orangeRoute?'orange':'blue')+' route',g=>{
      rounded(g,edge,0,0,0,92,331,38,12)
      rounded(g,face,0,0,21,82,309,17,7)
      for(const s of [-1,1])rivet(g,0,126*s,32,15)
      const points=orangeRoute?[[-4,98],[18,39],[-18,4],[5,-46],[-15,-94]]:[[10,98],[-16,42],[5,4],[-21,-43],[15,-94]]
      for(let j=1;j<points.length;j++)beam(g,orangeRoute?cream:sky,...points[j-1],...points[j],33,10,7)
    })
  }
  const plates=[plate(false),plate(true)]
  function pose(s,t){
    const align=s===1?step(0,.744,t):s===2?1:1-step(.583,1.063,t)
    const swap=s===2?step(.006,1.018,t):s===0?1-step(.006,.619,t):0
    dial.rotation.z=(1-align)*-PI*.69
    for(const [i,p] of symbols.entries()){
      const f=step(i*.25,i*.25+.487,align)
      p.position.set(-53+(1-f)*(i===1?-42:41),315-i*89,133)
      p.rotation.z=(1-f)*PI*.59
    }
    line.visible=align>.987
    for(const [i,p] of plates.entries()){
      const x=i?1-swap:swap
      p.position.set(91+141*x,298,128-54*x+(i?113:-51)*sin(PI*x))
    }
  }
  const notes=s=>chime(s===1?[440,554,659,880]:s===2?[740,987]:[659,440],.177)
  return {root,preview:1,duration:1.075,notes,pose}
}
