// The left two metres of Little Wild. The two working planes share the
// lip of the existing Attic cabinet. Kit dimensions are dieline millimetres.
import {STEP} from './curve.js'

export const stockY=.433,demoY=.958
export const kits=[
  ['earth-love-rootlight','Rootlight',16,300,360,160,-2.398,.642,'#ff86b9',
    'Earth Love golden roots pink petals trowel','Bury the trowel','DIG • 3 CLICKS'],
  ['spartan-pod-guard','Pod Guard',18,300,380,160,-1.756,.642,'#ffbb45',
    'Spartan Seed Duty folding crest cyclops shield','Press the shield','PRESS THE SHIELD'],
  ['relax-ripple','Stillgrove Ripple',21,360,300,200,-1.054,.762,'#64f6e1',
    'Relax spout peg drop looped leaves','Slide the spout','SLIDE • PRESS']
].map(([id,name,price,w,h,d,u,width,tone,keywords,label,sign])=>{
  const copies=[]
  // Back first. Using the last two copies uncovers the second row.
  for(const row of [1,0])for(const side of [-1,1])
    copies.push([u+side*(w+11)/2000,stockY,1.499-(d/2+row*(d+9))/1000])
  return {id,name,price,w,h,d,u,width,tone,keywords,label,sign,copies,capacity:copies.length}
})
const controls=kits.map(({label,u,width})=>({label,u,w:width-.01,h:1.246,height:.736}))
const sale=kits.map(({id,u,width})=>({id,u,w:width-.01,h:.609,height:.452}))
export const bank={x:29.98,y:2*STEP,z:3.4,yaw:-Math.PI/2,front:1.505,reach:2.5,slots:[...controls,...sale]}

const {x,y,z,yaw,front}=bank
const stop={name:'Little Wild • Sprout lab',x:27.24,y,z:z+kits[1].u,yaw,
  pitch:Math.atan2(controls[1].h-1.65,x-front-27.24)}
const view={from:[27.407,y+1.103,1.699],to:[28.565,y+1.013,1.699]}
const brief='Choose Explore store. Aim at a sample and press E to dig, kick a seed or grow a looped sprout. Aim lower to buy a kit. Q visits Star Post.'
export default {stop,view,brief}

export function sproutShelf({box,label}){
  const deep='#0c2831',pine='#135043',gold='#ffbe50',cream='#fff1cf'
  for(const {u,width,tone,name,price,sign} of kits){
    box(u,1.283,.977,width-.004,.684,.036,deep)
    box(u,1.285,.998,width-.051,.649,.009,pine)
    for(const s of [-1,1]){
      box(u+s*(width/2-.018),1.284,1.022,.016,.67,.05,gold)
      box(u+s*(width/2-.018),1.562,1.052,.015,.091,.01,tone)
    }
    box(u,.946,1.227,width-.008,.01,.548,tone)
    box(u,.9545,1.222,width-.019,.007,.537,deep)
    box(u,.887,1.509,width-.004,.084,.024,tone)
    label(sign,u,.887,1.525,0,width-.046,.067,deep,tone)

    box(u,.395,1.257,width-.004,.076,.528,pine)
    box(u,.396,1.525,width-.004,.071,.017,gold)
    label(name.toUpperCase()+'  $'+price,u,.396,1.537,0,width-.035,.058,deep,cream)
  }
}
