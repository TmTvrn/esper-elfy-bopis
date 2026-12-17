import {
  BoxGeometry,CylinderGeometry,Group,LatheGeometry,Mesh,MeshPhongMaterial,OctahedronGeometry,
  TorusGeometry,Vector2
} from 'three'
import {bake,part,strut} from './wonder.js'
import {pantryPrints,stockPantry} from './pantry.js'
import frost,{deck,express,frostStock,payCar,popLanes,pops,serve,tray,treats} from './frostbox-feature.js'
import {cup,paintFrozen,sellFrozen,swirl} from './frostbox-molds.js'

const {PI,sin}=Math
const chrome=new MeshPhongMaterial({vertexColors:true,shininess:64,specular:0x95acd5,flatShading:true})
const stem=new CylinderGeometry(1,1,1,12)
const powder=0xffe5b2
function marker(){
  const cut=new Group()
  const lathe=(points,color)=>part(cut,
    new LatheGeometry(points.map(([x,y])=>new Vector2(x,y)),6),color,0,0,0)
  lathe([[0,-.142],[.072,-.074],[.063,-.008]],0x74ceff)
  lathe([[.063,-.008],[.061,.022]],0xfff6f0)
  lathe([[.061,.022],[.056,.088],[0,.152]],0xff76a3)
  part(cut,new TorusGeometry(.011,.003,6,14),powder,0,.155,0)
  for(let i=0;i<6;i++){
    const a=i*PI/3
    const corner=(r,y)=>[r*Math.sin(a),y,r*Math.cos(a)]
    strut(cut,corner(.072,-.074),corner(.063,-.008),.0013,0xb9faff)
    strut(cut,corner(.063,-.008),corner(.056,.088),.0015,0xffedf0)
  }
  const crystal=bake(cut,chrome)
  crystal.name='Prismelt • twin ice'
  crystal.position.set(pops.u,1.601,.769)
  return crystal
}

function holder(){
  // A real 36 × 21 mm hole remains when each stick is removed.
  const rack=new Group(),bar=new BoxGeometry()
  for(const z of popLanes){
    for(const s of [-1,1]){
      part(rack,bar,0x386892,pops.u+.042*s,deck+.018,z,.048,.036,.101)
      part(rack,bar,powder,pops.u+.042*s,deck+.038,z,.048,.004,.101)
      part(rack,bar,0x173f66,pops.u,deck+.018,z+.0305*s,.036,.036,.04)
      part(rack,bar,powder,pops.u,deck+.038,z+.0305*s,.036,.004,.04)
    }
  }
  const stock=bake(rack,chrome)
  stock.name='Prismelt • slotted rack'
  return stock
}

const tints=[0xbe91f0,0x8be7ff,0xffb271,0xf6a8de]
const names=['violet','frost','sunset','rose']
export function ghostSample(press){
  const display=new Group(),paper=new Group()
  cup(paper)
  const cone=new Group()
  swirl(cone,0xffffff)
  const crest=bake(cone,new MeshPhongMaterial({vertexColors:true,color:tints[0],
    specular:0x694d78,shininess:35}))
  crest.position.y=.135
  const base=new Group()
  part(base,stem,0x291939,0,.012,0,.102,.024,.102)
  part(base,stem,0xffc05c,0,.025,0,.1,.008,.1)
  part(base,stem,0x9b3886,0,.035,0,.096,.012,.096)
  const plinth=bake(base,chrome)
  plinth.position.set(tray,deck,.782)
  display.position.set(tray,deck+.041,.782)
  display.add(new Mesh(press.mold(paper),press.surface),crest)
  display.name='Ghost Cream • try a swirl'
  const gems=new Group()
  for(let j=0;j<6;j++){
    const angle=PI*j/3
    part(gems,new OctahedronGeometry(),j%2?powder:0xff8fd1,
      .082*sin(angle),.017*sin(3.5*j),.082*Math.cos(angle),.006,.012,.006)
  }
  const spark=bake(gems,chrome)
  spark.visible=false
  display.add(spark)
  return {display,plinth,crest,spark}
}

export default function frostChest({scene,track,bus,shop,reduced}){
  const cart=new Group()
  cart.name='Snack Express • Frost chest'
  cart.position.x=express
  const press=pantryPrints(frostStock,paintFrozen)
  const {display,plinth,crest,spark}=ghostSample(press)
  const prism=marker()
  const post=new Mesh(new CylinderGeometry(.002,.002,.296,8),chrome.clone())
  post.material.vertexColors=false
  post.material.color.set(powder)
  post.position.set(pops.u,1.907,.769)
  cart.add(prism,post,display,plinth,holder())
  const sample={...serve,demo}
  const slots=[...treats.slots,sample,payCar]
  stockPantry(cart,shop,{...treats,slots},frostStock,press,sellFrozen,frost.stop)
  scene.add(cart)
  track(cart,11,.08)
  let t=0,start=-10,taste=0
  function demo(){
    if(!reduced&&t-start<1.42)return
    start=t
    taste=(taste+1)%tints.length
    sample.label='Ghost Cream · '+names[taste]+' · mix again'
    crest.material.color.set(tints[taste])
    bus?.emit('sound',[[8,0,.18,.14,1600],[13,.21,.24,.19,1800],[17,.67,.18,.2,1600],
      [20,.99,.64,.23,2400]])
    pose(t)
  }
  function pose(time){
    t=time
    if(!cart.visible||reduced)return
    const age=t-start,f=Math.min(1,Math.max(0,age/1.024))
    const rise=f*f*(3-2*f)
    crest.scale.y=.009+.991*rise
    crest.rotation.y=-4*PI*(1-rise)
    prism.rotation.y=.37*sin(time*.75)+.134
    spark.visible=age>.78&&age<1.62
    if(spark.visible){
      const step=(age-.78)/.84
      spark.rotation.y=step*2.2
      spark.position.y=.21+step*.185
      spark.scale.setScalar(.08+sin(step*PI))
    }
  }
  pose(0)
  return pose
}
