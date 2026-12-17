// All lengths are in millimetres. The shelf supplies both the loose toys
// and their printed packages. Only the bonus machine is a new assembly.
import {
  Group,Mesh,MeshPhongMaterial,MeshBasicMaterial,CylinderGeometry,TorusGeometry,SphereGeometry,
  TubeGeometry,CatmullRomCurve3,Vector3
} from 'three'
import shelf from 'floor/monster-live.js'
import {products} from 'floor/monster-feature.js'
import {inhabitants} from 'floor/monster-marsh.js'
import {letterToy} from 'floor/monster-letters.js'

const {PI,sin,cos,min,max}=Math
const pressDyes=[0x04b095,0xff5499,0xff9c10,0x5154ff]
const accent=[0xffa845,0xff78ac,0xc6f93f,0x60ffe4]
const pip=new SphereGeometry(1,11,7)
const solid=color=>new MeshPhongMaterial({color,shininess:47,specular:0x3c3a56})
const light=color=>new MeshBasicMaterial({color})
const post=(r,h)=>new CylinderGeometry(r,r,h,48)
const band=(r,d)=>new TorusGeometry(r,d,7,48).rotateX(-PI/2)
function part(root,geometry,material,x,y,z){
  const p=new Mesh(geometry,material)
  p.position.set(x,y,z)
  root.add(p)
  return p
}

function plinth(root,r,i,shadows){
  const main=solid(0x31194d),ink=solid(0x211034),lit=light(accent[i])
  const base=new Group()
  root.add(base)
  base.scale.setScalar(r)
  part(base,post(.909,.121),main,0,-.097,0)
  part(base,band(.902,.033),ink,0,-.146,0)
  part(base,band(.914,.014),lit,0,-.096,0)
  part(base,post(.963,.046),main,0,-.025,0)
  part(base,band(.939,.034),main,0,-.034,0)
  part(base,band(.891,.005),lit,0,-.003,0)
  for(let j=0;j<30;j++){
    const a=2*PI*j/30
    const m=part(base,pip,j%5?ink:lit,.963*sin(a),-.029,.963*cos(a))
    m.scale.set(j%5?.015:.022,.018,.017)
    m.rotation.y=a
  }
  const shadow=new MeshBasicMaterial({color:0x090511,transparent:true,opacity:.159,depthWrite:false})
  for(const [x,z,w,d] of shadows){
    for(let layer=0;layer<4;layer++){
      const size=1-.132*layer
      const o=part(root,pip,shadow,x,.048+layer*.12,z)
      o.scale.set(size*w,.081,size*d)
    }
  }
}

function mister(root){
  // The shelf nozzle normally hangs from the header, so the portable
  // station carries it on a bent enamel pipe behind the carousel.
  const ink=solid(0x211534),leaf=solid(0x1f9166),mint=light(0x7efedb),lime=solid(0xb5f61b)
  const pipe=new Group()
  pipe.name='Dew line'
  root.add(pipe)
  const points=[[0,0,-224],[0,321,-224],[0,434,-212],[0,503,-125],[0,503,89],[0,487,118],[0,464,118]]
  const rail=new TubeGeometry(new CatmullRomCurve3(points.map(p=>new Vector3(...p))),30,13,12,false)
  part(pipe,rail,leaf,0,0,0)
  for(const y of [18,82,295,339])part(pipe,post(17,13),lime,0,y,-224)
  for(const [r,y,h,m] of [[36,475,22,ink],[32,458,12,lime],[23,448,8,mint],[13,442,5,ink]]){
    part(pipe,post(r,h),m,0,y,118)
  }
  part(pipe,pip,mint,-11,479,152).scale.setScalar(4)
}

function hybrid(press,catcher){
  const {root,pose}=letterToy()
  root.name='The hitchhiker'
  const cap=root.getObjectByName('Cobalt crest')
  cap.visible=false
  // A round adaptor seats each specimen on the letter's spring. The old
  // crest is the position reference while the bellows rise and fall.
  const seat=new Group()
  seat.name='Rider socket'
  root.add(seat)
  part(seat,post(45,16),solid(0x0b5196),0,8,0)
  part(seat,band(43,3),light(0x6dfde6),0,10,0)
  const riders=inhabitants.map(name=>{
    const rider=catcher.getObjectByName(name).clone()
    rider.position.set(0,16,0)
    rider.rotation.set(0,0,0)
    rider.scale.setScalar(.841)
    seat.add(rider)
    return rider
  })
  const leaves=[]
  const glaze=press.getObjectByName('Three stems').material.clone()
  const clasps=solid(0x1e609b)
  for(const s of [-1,1]){
    const wing=press.getObjectByName('Three stems').clone()
    wing.material=glaze
    wing.position.set(0,0,0)
    wing.scale.setScalar(.897)
    wing.rotation.y=0
    // A rotating rail keeps all three stem ends seated in their sockets
    // while the two wings move. Its centre is pinned to the back shell.
    const carrier=new Group()
    carrier.name=s>0?'Right wing':'Left wing'
    carrier.position.set(s*57,58,-41)
    carrier.add(wing)
    leaves.push(carrier)
    root.add(carrier)
    part(root,pip,clasps,s*57,58,-28).scale.set(26,22,18)
    part(carrier,post(12,94).rotateZ(PI/2),clasps,0,1,0)
    const dots=light(0x99fff4)
    for(let k=-1;k<=1;k++){
      part(carrier,pip,clasps,k*46,1,0).scale.setScalar(13)
      part(carrier,pip,dots,k*46,1,-11).scale.setScalar(4)
    }
  }
  function dress(color,species){
    glaze.color.set(pressDyes[color])
    glaze.emissive.copy(glaze.color).multiplyScalar(.051)
    riders.forEach((r,i)=>{r.visible=i===species})
  }
  function bounce(t){
    const pulse=sin(PI*min(1,t))**2
    const blink=sin(PI*min(1,t*3.7))**2
    const flutter=sin(4*PI*t)*pulse
    pose(33+53*pulse+10*flutter,blink)
    seat.position.copy(cap.position)
    seat.rotation.y=flutter*.524
    leaves[0].rotation.z=.713+.349*flutter
    leaves[1].rotation.z=-leaves[0].rotation.z
  }
  dress(0,2)
  bounce(0)
  return {root,dress,bounce}
}

export const dyes=['Teal','Pink','Gold','Blue']
export const riders=[3,0,1,2].map(i=>inhabitants[i])
export const seconds=1.49
export function workshop(play=()=>{}){
  const scene=new Group()
  let slots
  const tick=shelf({scene,track(){},shop:{register(bank){slots=bank.slots}},
    bus:{emit(_,cue){play(cue)}}})
  const get=name=>scene.getObjectByName(name)
  const samples=['Snap','Press','Catch'].map(name=>{
    const toy=get(name)
    toy.removeFromParent()
    toy.position.set(0,0,0)
    toy.scale.setScalar(1)
    return toy
  })
  const packages=[['parts','print','film'],['tub','print'],['print','seals']].map((layers,i)=>{
    const group=new Group()
    group.name=products[i].name
    for(const layer of layers){
      const original=get(group.name+' '+layer)
      const mesh=part(group,original.geometry,original.material,0,0,i===0?113.5:0)
      mesh.name=original.name
    }
    return group
  })
  mister(samples[2])
  const combo=hybrid(samples[1],samples[2])
  samples.push(combo.root)
  plinth(samples[0],161,0,[[-63,0,67,52],[63,0,67,52]])
  plinth(samples[1],333,1,[[-98,0,161,157],[161,41,122,97]])
  plinth(samples[2],265,2,[[0,0,209,209]])
  plinth(samples[3],224,3,[[-63,0,67,52],[63,0,67,52]])

  let elapsed=0,active=-1,dye=0,rider=2
  const count=[0,0,0,0]
  function unlocked(){return count[0]>0&&count[1]>0&&count[2]>0}
  function dress(c=dye,r=rider){
    dye=c%4
    rider=r%4
    combo.dress(dye,rider)
  }
  function begin(i){
    if(active!==-1||i===3&&!unlocked())return false
    active=i
    count[i]++
    if(i===3)play('complete')
    else{
      tick(elapsed)
      slots[i].demo()
      if(i===1)dress(count[i])
      if(i===2)dress(dye,count[i]+2)
    }
    return true
  }
  // The caller may park the mechanism midway under a held pointer.
  // Finishing a motion consumes exactly the same time on every device.
  function advance(delta){
    if(active===-1)return
    const t=min(seconds,max(0,delta))
    if(active===3)combo.bounce(t)
    else tick(elapsed+t)
    if(t===seconds){
      elapsed+=seconds
      active=-1
    }
  }
  function swapColor(){dress(dye+1,rider)}
  function swapRider(){dress(dye,rider+1)}
  function lift(up){combo.bounce(up ? .5 : 0)}
  return {samples,packages,count,unlocked,begin,advance,swapColor,swapRider,lift,
    get color(){return dye},get passenger(){return rider}}
}
