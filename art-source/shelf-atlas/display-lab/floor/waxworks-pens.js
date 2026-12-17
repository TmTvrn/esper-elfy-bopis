import {Group} from 'three'
import {amber,box,chime,cream,disc,mould,orange,panel,post,rounded,step,wire} from './fieldclub-moulds.js'
import {stroke} from './coatroom-stage.js'

const {PI,sin}=Math,yellow=0xffd415,cobalt=0x125cd5,black=0x171321,white=0xfffce7
const crown=[[-76,-39],[-96,46],[-46,9],[0,75],[38,6],[91,54],[73,-38],[-4,-26],[-76,-39]]
const bolt=[[-82,67],[-68,-5],[-44,-61],[12,7],[87,72]]
const letter=[[-84,7],[-31,25],[29,29],[84,26]]
function crayon(g){
  panel(g,yellow,[[-27,-57],[0,0],[27,-57]],0,37)
  post(g,yellow,0,-162,0,31,213)
  for(const y of [-74,-87,-239,-252])post(g,orange,0,y,0,33,7)
  rounded(g,black,0,-156,31,33,95,7,3)
  panel(g,yellow,[[-12,-166],[-16,-144],[-6,-152],[0,-138],[7,-152],[16,-144],[13,-166]],36,5)
}
function marker(g){
  panel(g,amber,[[-21,-29],[-21,-9],[20,0],[20,-29]],0,17)
  post(g,black,0,-51,0,25,47)
  post(g,amber,0,-166,0,39,199)
  for(const y of [-77,-235])post(g,black,0,y,0,40,12)
  box(g,yellow,-14,-159,36,13,131,6)
}
function brush(g){
  rounded(g,0xc27832,0,-181,0,59,197,41,13)
  rounded(g,0xb5bad5,0,-84,0,86,63,42,16)
  for(let j=-4;j<=4;j++)box(g,j%2?cream:white,8*j,-33,0,9,63+sin(4*j)*11,35)
  for(const y of [-106,-69])box(g,black,0,y,21,71,5,3)
  disc(g,black,0,-245,21,11,4)
}
function swatch(g,x,i){
  panel(g,i===2?cobalt:black,[[-114,-126],[109,-106],[98,-13],[117,118],
    [83,106],[14,118],[-109,96],[-103,42],[-117,-11]],22,22).position.x=x
  if(i===2){
    wire(g,0x069df1,16,[[x-54,71,34],[x+36,72,34],[x+64,-17,34],[x-41,-89,34],[x-58,69,34]],17)
  }
  for(let j=0;j<5;j++)box(g,[0xf22665,amber,white][i],x-78+j*29,-91+j%2*5,34,16,6,6).rotation.z=.37
}
export function pens(){
  const root=new Group(),xs=[-258,0,258]
  mould(root,'Doodlevolt • tool hooks',g=>{
    rounded(g,0x12101f,0,402,-24,829,738,76,17)
    rounded(g,0xee327f,0,75,26,814,8,41,4)
    for(const [i,x] of xs.entries()){
      const patch=new Group()
      patch.position.y=588
      patch.rotation.z=[.04,-.047,.071][i]
      g.add(patch)
      swatch(patch,x,i)
      rounded(g,[yellow,amber,cobalt][i],x,261,23,128,331,17,8)
      rounded(g,black,x,261,37,102,316,15,7)
      for(const s of [-1,1]){
        disc(g,cream,x+s*68,302,32,18,35)
        disc(g,black,x+s*68,302,54,8,11)
      }
      wire(g,amber,7,[[x-69,307,66],[x-44,286,69],[x+44,286,69],[x+69,307,66]])
    }
  })
  const tools=[crayon,marker,brush].map((draw,i)=>mould(root,'Doodlevolt • tool '+(i+1),draw))
  const strokes=[crown,bolt,letter].map((path,i)=>{
    const x=xs[i],y=588,c=[yellow,amber,white][i]
    const fibers=i===2?7:2
    return Array.from({length:fibers},(_,j)=>{
      const points=path.map(([u,v],k)=>[x+u+sin(j*2+k)*6,y+v+(j-fibers/2)*(i===2?6:4),59+j*2])
      return stroke(root,'Doodlevolt • mark '+(i+1)+'.'+j,c,i===2?2+j%3:i===1?13:7,points)
    })
  })
  function pose(s,t){
    for(const [i,tool] of tools.entries()){
      const target=s===i+1,draw=step(.237,.993,t)
      const f=s===0?1-step(.04,.997,t):target?draw:s>i?1:0
      for(const segment of strokes[i])segment.set(f)
      const curve=strokes[i][0].curve
      const lift=target?step(.01,.237,t)*(1-step(.994,1.249,t)):0
      const tip=curve.getPointAt(draw)
      const start=xs[i]
      tool.position.set(start+(tip.x-start)*lift,401+(tip.y-401)*lift,112+68*sin(PI*lift)-34*lift)
      tool.rotation.z=(i===1?.221:-.139)*lift
      tool.rotation.x=-.263*lift
    }
  }
  return {root,pose,preview:3,duration:1.26,notes:s=>chime([[523,392],[440,554,659],[659,784],[523,659,880]][s],.157)}
}
