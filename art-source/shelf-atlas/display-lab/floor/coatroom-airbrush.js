import {Group} from 'three'
import {amber,bead,beam,box,chime,cream,disc,hoop,midnight,mould,panel,post,rounded,step,wire} from './fieldclub-moulds.js'
import {jars} from './coatroom-packs.js'
import {stroke} from './coatroom-stage.js'

const {PI,sin,cos}=Math,blue=0x154087,chrome=0xd1e4ec,gray=0x827e8a,red=0xd82522
const shell=[[-277,-69],[18,117],[102,92],[257,-69]]
export function airbrush(){
  const root=new Group()
  mould(root,'Precision • booth',g=>{
    rounded(g,midnight,0,362,-144,773,702,61,23)
    rounded(g,chrome,0,409,-92,746,612,61,22)
    rounded(g,red,0,409,-58,726,592,24,11)
    rounded(g,blue,0,408,-39,706,569,22,9)
    for(let i=0;i<6;i++)for(let j=0;j<4;j++){
      const x=-291+i*109+54*(j%2),y=214+j*132
      for(let k=0;k<6;k++){
        const a=(k+.5)*PI/3,b=a+PI/3
        beam(g,0x1958bd,x+59*cos(a),y+59*sin(a),x+59*cos(b),y+59*sin(b),-25,6,4)
      }
    }
    rounded(g,midnight,0,47,-8,768,94,408,24)
    rounded(g,chrome,0,96,-8,762,21,402,9)
    for(const [i,c] of jars.entries()){
      const x=(i-2.5)*109
      post(g,c,x,153,151,45,91)
      post(g,chrome,x,187,151,46,11)
      post(g,c,x,207,151,51,28)
      for(let j=-2;j<=2;j++)box(g,midnight,x+49*sin(j*.47),208,151+49*cos(j*.47),6,18,6)
    }
  })
  const toy=mould(root,'Precision • bare resonator',g=>{
    panel(g,gray,shell,25,104,14)
    panel(g,chrome,shell,77,16,7)
    for(const [x,y,a,size] of [[48,174,-.414,91],[171,139,-.602,59]]){
      const loop=hoop(g,chrome,x,y,44,size,23)
      loop.scale.y=1.425
      loop.rotation.z=a
    }
    disc(g,midnight,56,64,96,56,19)
    disc(g,amber,56,64,107,45,17)
    bead(g,cream,43,79,124,17,21,12)
    for(const x of [-181,-139,-97,153,196])box(g,gray,x,-33,86,19,31,6).rotation.z=.354
  })
  toy.position.set(7,314,0)
  const paths=jars.slice(0,5).map((c,i)=>{
    const points=i<2?
      [[-261,250+i*13,121],[-84,331+i*7,125],[-53+i*11,402,105],[-44+i*14,495,78],[24+i*4,601-i*13,79],
        [117-i*9,622-i*12,79],[155-i*15,545,79],[111-i*14,466,85]]:
      [[-254,251+i*15,121],[-123,277+i*14,125],[54,249+i*11,128],[121,317+i*14,121],
        [135+i*11,391,81],[184+i*11,471-i*7,77],[257-i*7,489-i*12,76]]
    return stroke(root,'Precision • lacquer '+(i+1),c,i<2?9:7,points)
  })
  const tool=mould(root,'Precision • silver airbrush',g=>{
    post(g,chrome,-39,0,0,24,246).rotation.z=PI/2
    for(const x of [-92,-82,-72,51,61])post(g,gray,x,0,0,28,7).rotation.z=PI/2
    post(g,midnight,101,0,0,17,63).rotation.z=PI/2
    post(g,chrome,123,0,0,11,56).rotation.z=PI/2
    post(g,gray,57,22,0,13,56)
    post(g,chrome,57,61,0,32,48)
    post(g,gray,57,85,0,27,7)
    post(g,amber,57,88,0,22,4)
    wire(g,gray,9,[[-131,-19],[-163,-45],[-207,-56],[-211,-122]])
  })
  const trigger=mould(tool,'Precision • trigger',g=>{
    post(g,chrome,0,0,0,8,35)
    bead(g,chrome,0,13,0,27,10,15)
  })
  const jet=mould(tool,'Precision • spray',g=>{
    for(const [i,c] of jars.slice(1,5).entries())
      for(let j=0;j<7;j++)bead(g,c,169+j*16,(i-1.5)*(j+3)*3,0,5)
  })
  function pose(s,t){
    const f=step(.175,1.244,t),p=s?f:1-f
    const moving=s?sin(PI*step(0,1.418,t)):0
    tool.position.set(-153+126*moving,648-56*moving,164)
    tool.rotation.z=-.185-.33*moving
    trigger.position.set(-21,38-14*moving,0)
    jet.visible=moving>.173
    for(const [i,path] of paths.entries())path.set(step(i*.067,.734+i*.066,p))
  }
  return {root,pose,preview:1,duration:1.425,notes:s=>chime(s?[349,392,440,523,659]:[349,262],.142,2031)}
}
