import {milkTags} from './counter-paper.js'
import {CylinderGeometry,Group,LatheGeometry,SphereGeometry,Vector2} from 'three'
import {part} from './wonder.js'
import {drinkLabel} from './cooler-art.js'
import cooler,{bottles,coolerBank} from './cooler-feature.js'
import {pantryPrints,stockPantry} from './pantry.js'

const disc=new CylinderGeometry(1,1,1,16)
const bead=new SphereGeometry(1,8,5)
const white=0xfffcf4,silver=0x9ebfd1

export function bottle(p,i){
  const body=new Group()
  const {kind,color,h,w}=p,r=w/2
  const can=p.id==='car-can'
  function ring(y,rad,d,c){
    part(body,disc,c,0,h*y,0,rad*r,d*h,rad*r)
  }
  function glass(c,outline){
    const points=outline.map(([a,b])=>new Vector2(a*r,b*h))
    part(body,new LatheGeometry(points,16),c,0,0,0)
  }
  function wrap(bottom,top,base,angle=2.76){
    ring((bottom+top)/2,1.005,top-bottom,base)
    const paper=new CylinderGeometry(r*1.012,r*1.012,h*(top-bottom),16,1,true,-angle/2,angle)
    part(body,paper,0xffffff,0,h*(bottom+top)*.5,0).panel=i
  }
  if(can){
    glass(color,[[0,0],[.91,0],[1,.061],[1,.92],[.89,.977],[0,.977]])
    for(const y of [.039,.97])ring(y,.946,.05,silver)
    ring(.982,.866,.025,white)
    part(body,bead,0xff9c00,0,h*.984,.011,.012,.003,.018)
    wrap(.104,.892,0x7ee0f6)
  }else{
    const wave=kind==='wave',milk=kind==='milk',cap=kind==='cap',bloom=kind==='bloom'
    const neck=wave?.5:cap?.331:milk?.633:.511
    const shoulder=cap?.552:milk?.635:.66
    glass(color,[[0,0],[.828,0],[.937,.026],[1,.084],[1,shoulder],
      [.943,shoulder+.049],[neck+.07,.812],[neck,.855],[neck,.946],[0,.946]])
    const lip=cap?0xb17642:wave?silver:0xfde2d4
    ring(.042,.944,.039,lip)
    ring(.88,neck+.024,.035,lip)
    ring(.942,neck+.121,.106,cap?0x563028:white)
    ring(.911,neck+.133,.025,lip)
    ring(.981,neck+.116,.038,cap?0xffc15a:0xe8fcff)
    wrap(milk?.058:.106,shoulder,wave?0xd2f7ff:cap?0xffdda0:bloom?0xffcee1:milk?color:0x57cce2)
    if(bloom){
      for(const s of [-1,0,1]){
        const petal=part(body,bead,s===0?0xfb2d68:0xffbba6,s*.47*r,h*(s===0?.8:.768),r*.696,
          r*.185,h*.092,r*.123)
        petal.rotation.z=-s*.75
      }
    }
    if(cap){
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6
        part(body,bead,0xffdc93,Math.sin(a)*r*.452,h*.948,Math.cos(a)*r*.452,.002,.01,.002)
      }
    }
    // A cool highlight down each blown shoulder and little bubbles.
    for(const s of [-1,1]){
      const mark=part(body,bead,milk?white:0xfff7ea,s*r*.49,h*(shoulder+.067),r*.742,
        .003,h*.04,.003)
      mark.rotation.x=-.72
      mark.rotation.z=.49*s
    }
    if(wave||cap)for(let j=0;j<5;j++){
      const a=j*1.189-2.38,y=shoulder+.018+(j%3)*.036
      const rad=(1-(y-shoulder)*2.2)*r
      part(body,bead,wave?white:0xffb530,Math.sin(a)*rad,h*y,Math.cos(a)*rad,.0027+j*.00063)
    }
  }
  const positions=[.757,.524].map(z=>[p.u,p.base,z])
  return {body,positions}
}
export default function coldDrinks({scene,shop,track}){
  const fridge=new Group()
  fridge.name='Snack Express • Cold drinks'
  fridge.position.x=coolerBank.x
  stockPantry(fridge,shop,coolerBank,bottles,pantryPrints(bottles,drinkLabel),bottle,cooler.stop)
  const tags=milkTags(bottles)
  tags.position.x=coolerBank.x
  scene.add(fridge,tags)
  track(tags,12,.1)
  track(fridge,12,.1)
}
