import {BoxGeometry,CircleGeometry,Color,InstancedMesh,Matrix4,MeshBasicMaterial} from 'three'
import {part} from './wonder.js'
import {bead,box,disc,hoop,post,rounded} from './gearbench-parts.js'
import {group,label,line,finish} from './treats-parts.js'
import {smooth} from './toy-workshop.js'
import {silver,steel,ink} from './scentbar-glass.js'
import {apple,leaf,society,chrome,collar,button,amber,black,fuchsia,acid,copper,aubergine} from './atomizers-bottles.js'

const {PI,cos,sin}=Math
function lab(mount){
  const g=group(),pump=group(),needle=group()
  post(g,ink,0,9,0,100,18)
  post(g,acid,0,19,0,91,6)
  apple(group(g,0,22,0))
  line(g,steel,8,[[0,203,0],[-39,207,0],[-89,218,0],[-89,263,0]],9)
  // The pressure pointer rides around the compact bezel. Neither
  // the spindle nor the hand crosses the exposed rubies.
  disc(g,0x404158,-89,263,11,60,31)
  disc(g,acid,-89,263,28,50,5)
  part(g,new CircleGeometry(48,40),0xffffff,-89,263,31).panel=17
  for(let i=-3;i<=3;i++){
    const a=i*.551
    box(g,i>1?0xf43716:silver,-89+54*sin(a),263+54*cos(a),28,3,6,2).rotation.z=-a
  }
  box(needle,0xc31544,0,55,0,11,15,7)
  box(needle,0xffefe0,0,52,4,4,10,2)
  leaf(pump)
  mount(g,'Laboratory flask')
  const pin=mount(needle,'Pressure dial',-89,263,33)
  const stem=mount(pump,'Green leaf',0,237,0)
  return t=>{
    stem.position.y=237-17*smooth(t/.58)
    pin.rotation.z=1.62-3.316*smooth((t-.21)/.79)
  }
}

function battery(mount,root){
  const g=group(),jar=group()
  rounded(g,black,0,14,0,234,28,187,6)
  post(g,fuchsia,0,96,-77,14,169)
  hoop(g,fuchsia,0,157,-77,127,8)
  for(const s of [-1,1]){
    line(g,steel,7,[[s*98,21,-34],[s*124,87,-56],[s*130,159,-66]],11)
    disc(g,silver,s*130,157,-63,13,13)
    disc(g,black,s*130,157,-55,7,6)
  }
  disc(g,black,0,181,-69,29,45)
  society(group(jar,0,-136,0))
  const cells=new InstancedMesh(new BoxGeometry(21,13,3),new MeshBasicMaterial(),6)
  cells.name='Six cells'
  const colors=[0x86ff22,0xc6ff15,0xf4ff15,0xffad1b,0xff521a,0xfe0731]
  for(let i=0;i<6;i++){
    const x=(i-2.5)*34
    const c=group(g,x,14,95)
    const a=i===5?-.46:0
    c.rotation.z=a
    box(c,silver,0,0,0,25,17,2)
    box(c,steel,0,0,1,22,14,2)
    box(c,silver,13,0,0,4,6,2)
    cells.setMatrixAt(i,new Matrix4().makeRotationZ(a).setPosition(x,14,98))
    cells.setColorAt(i,new Color(colors[i]))
  }
  mount(g,'Charging stand')
  root.add(cells)
  const glass=mount(jar,'Plum glass',0,181,0)
  return t=>{
    glass.rotation.z=-.312*smooth(t/.62)
    cells.count=Math.round(6*smooth((t-.17)/.83))
  }
}

function pocket(mount){
  const g=group(),knob=group(),turn=group()
  post(g,black,0,7,0,98,14)
  post(g,fuchsia,0,14,0,88,4)
  chrome(group(g,0,16,0))
  collar(turn)
  button(knob)
  mount(g,'Silver pocket')
  const ring=mount(turn,'Triangular collar',0,234,0)
  const head=mount(knob,'Pocket pump',0,223,0)
  return t=>{
    ring.rotation.y=-PI/8*(1-smooth(t/.613))
    head.position.y=223+62*smooth((t-.63)/.37)
  }
}

function arch(mount){
  const g=group()
  rounded(g,0x56485f,0,12,24,256,24,166,10)
  rounded(g,0x88777e,0,31,11,202,15,151,6)
  post(g,copper,0,40,3,86,4).scale.z=61
  post(g,0xffcb56,0,42,3,79,1).scale.z=55
  disc(g,aubergine,0,207,-61,80,7)
  hoop(g,copper,0,207,-56,77,3)
  amber(group(g,0,42,0))
  const doors=[]
  for(const side of [-1,1]){
    box(g,0x797444,87*side,174,0,13,271,129)
    box(g,copper,86*side,174,66,7,268,5)
    const door=group(),x=-side*39.5
    rounded(door,aubergine,x,0,0,77,270,11,3)
    for(const v of [-1,1])box(door,copper,x,0,v*6,4,244,3)
    for(const v of [-1,1])post(door,copper,0,v*103,0,7,37)
    const art=label(door,7,x,0,8,77,143)
    // The carton opens along the fold between the two copper arches.
    art.geometry=art.geometry.clone()
    const uv=art.geometry.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setX(i,(uv.getX(i)+(side>0?1:0))/2)
    bead(door,copper,-68*side,-99,8,7)
    doors.push(mount(door,side<0?'Left arch':'Right arch',side*79,174,65))
  }
  box(g,aubergine,0,315,0,190,12,130)
  mount(g,'Amber bottle')
  return t=>{
    doors[0].rotation.y=-1.99*smooth(t/.88)
    doors[1].rotation.y=1.99*smooth((t-.12)/.88)
  }
}

const actions=[lab,battery,pocket,arch]
const prompts=[
  ['Press the Bad Apple leaf','Release the Bad Apple leaf'],
  ['Tip the bottle to light six cells','Set the plum bottle upright'],
  ['Align the three blue triangles','Lock the Chrome Fang collar'],
  ['Open the copper arches','Close the copper arches']
]
const sounds=[
  [[16,0,.106,.081,1650],[26,.37,.361,.05,4850]],
  [[8,0,.27,.074,950],...Array.from({length:6},(_,i)=>[15+i*2,.25+i*.101,.12,.032,2900])],
  [[10,0,.356,.086,1490],[18,.527,.089,.091,2570]],
  [[9,0,.155,.075,1090],[14,.21,.362,.076,2030]]
]

export function tester(host,press,i,u,{bus,reduced,cameras}){
  const root=group(host,u,79,i===3?118:151)
  root.name=['Bite gauge','Charging axle','Pocket lock','Arch cabinet'][i]
  function mount(parts,name,x=0,y=0,z=0){
    const piece=finish(press,parts,name)
    piece.position.set(x,y,z)
    root.add(piece)
    return piece
  }
  const move=actions[i](mount,root)
  let clock=0,start=null,on=!!cameras?.fixed
  move(+on)
  return {
    get label(){return prompts[i][+on]},
    demo(){
      if(start!==null)return
      on=!on
      bus?.emit('sound',on?sounds[i]:[[8,0,.21,.075,1440]])
      if(reduced)move(+on)
      else start=clock
    },
    tick(t){
      clock=t
      if(start===null)return
      const progress=Math.min(1,Math.max(0,(clock-start)/.91))
      move(on?progress:1-progress)
      if(progress===1)start=null
    }
  }
}
