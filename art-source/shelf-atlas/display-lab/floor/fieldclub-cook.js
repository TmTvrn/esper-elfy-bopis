import {Group} from 'three'
import {amber,bead,box,chime,cream,disc,hoop,midnight,mould,orange,panel,post,rounded,rust,step,wire} from './fieldclub-moulds.js'

const {sin,cos,PI}=Math
const pumice=0x463844,stone=0x706270,ember=0xff9926,wood=0x9c4219,dough=0xf5b055
const props=[
  {name:'spoon',print:[33,145,100,31],size:[212,64],at:[-134,4,59],
    draw(g){
      rounded(g,wood,-70,0,0,480,99,56,25)
      disc(g,dough,-296,0,5,50,49)
      disc(g,midnight,-296,0,32,20,9)
      bead(g,wood,204,0,0,135,108,58)
      bead(g,dough,212,0,31,122,96,46)
      bead(g,wood,215,0,56,106,79,35)
      bead(g,rust,224,4,70,85,56,27)
      rounded(g,dough,-134,0,38,222,74,12,5)
    }},
  {name:'jar',print:[316,169,129,49],size:[263,99],at:[0,-31,108],
    draw(g){
      rounded(g,0x572a22,0,-21,0,334,233,173,39)
      for(let i=0;i<6;i++){
        bead(g,wood,-123+49*i,61,79,23,18,16).rotation.z=i-.41
        bead(g,dough,-121+49*i,66,91,12,4,5)
      }
      rounded(g,ember,0,-31,90,294,121,23,9)
      rounded(g,pumice,0,107,0,312,43,148,13)
      rounded(g,amber,0,94,0,317,13,151,5)
    }},
  {name:'loaf',print:[17,400,221,69],size:[351,109],at:[0,-43,124],
    draw(g){
      bead(g,wood,0,-7,0,232,144,101)
      bead(g,dough,0,12,10,226,141,94)
      for(const x of [-92,0,92]){
        wire(g,wood,12,[[x+44,138,24],[x,107,73],[x-39,69,96],[x-59,19,101]])
        wire(g,cream,4,[[x+59,139,25],[x+18,107,75],[x-21,65,101]])
      }
      rounded(g,wood,0,-43,93,381,126,53,23)
    }},
  {name:'skillet',print:[289,396,167,69],size:[284,117],at:[0,-58,117],
    draw(g){
      wire(g,pumice,37,[[134,15],[207,43],[259,119],[315,146]])
      disc(g,wood,310,146,0,54,67)
      disc(g,midnight,310,146,35,25,6)
      panel(g,pumice,[[-228,53],[-154,-143],[151,-143],[228,53]],0,198,16)
      rounded(g,wood,0,51,0,475,39,213,17)
      rounded(g,amber,0,61,0,469,11,215,5)
      for(let i=0;i<4;i++)post(g,i%2?wood:cream,80+i*27,114,14,30,132).rotation.z=-.48
    }}
]
export function cook(plate){
  const root=new Group()
  mould(root,'Flipstone • hearth',g=>{
    post(g,midnight,0,27,0,245,54)
    post(g,wood,0,64,0,216,27)
    post(g,dough,0,86,0,206,19)
    post(g,pumice,0,159,-2,85,151)
  })
  const body=mould(root,'Flipstone • pumice ring',g=>{
    hoop(g,pumice,0,0,0,139,73)
    for(let j=0;j<23;j++){
      const a=j*2.4,r=132+j%4*9
      disc(g,j%2?midnight:stone,r*sin(a),r*cos(a),71,8+j%5,5)
    }
    bead(g,rust,-84,169,43,90,37,44).rotation.z=.23
    bead(g,orange,-139,174,81,34,29,32)
    panel(g,rust,[[-149,178],[-216,212],[-276,152],[-216,165],[-178,140]],49,27)
    panel(g,orange,[[-144,152],[-222,131],[-241,52],[-193,106]],53,15)
  })
  const head=mould(root,'Flipstone • stone wedge',g=>{
    panel(g,0xca8043,[[-138,70],[127,70],[99,-78],[-37,-86]],0,163,22)
    panel(g,cream,[[-127,62],[116,62],[90,-64],[-36,-73]],83,29,12)
    for(const x of [-62,5,72]){
      disc(g,wood,x,8,95,23,14)
      disc(g,ember,x,8,105,16,9)
      disc(g,cream,x-2,11,111,8,5)
    }
  })
  const arms=[-1,1].map(s=>mould(root,'Flipstone • grip '+s,g=>{
    wire(g,pumice,33,[[s*149,47,-47],[s*202,37,21],[s*164,22,104],[s*123,-29,140]])
    bead(g,stone,s*126,-24,141,25,38,22).rotation.z=-s*.599
  }))
  const wares=props.map(({name,print,size,at,draw})=>{
    const item=mould(root,'Flipstone • '+name,draw),seal=plate(print,...size)
    seal.position.set(...at)
    item.add(seal)
    return item
  })
  const notes=s=>chime([[392,523,659],[392,294,330],[523,659,784],[440,330,220]][s],.166,970)
  function pose(stage,t){
    const old=(stage+3)%4,down=step(0,.43,t),up=step(.43,.991,t),f=step(.18,.854,t)
    const curl=stage===3?f:old===3?1-f:0
    const bounce=sin(f*PI)
    for(const [i,item] of wares.entries()){
      const k=i===stage?up:i===old?1-down:0
      item.visible=k>.002
      item.position.set(0,92+k*164,164)
      item.scale.setScalar(.03+.97*k)
      item.rotation.z=(i===0?.135:0)+.307*sin(k*PI)
    }
    head.position.set(34*curl,608-187*curl+26*bounce,-15)
    head.rotation.z=.29-.851*curl-.255*bounce
    body.scale.setScalar(1-curl*.314)
    body.position.set(0,343-89*curl,0)
    const h=[267,357,352,276]
    for(const [i,arm] of arms.entries()){
      const right=i?1:-1
      arm.position.set(0,h[old]+(h[stage]-h[old])*f+49*bounce,60)
      arm.rotation.z=right*bounce*.43
    }
  }
  return {root,pose,notes,duration:1.018,preview:2}
}
