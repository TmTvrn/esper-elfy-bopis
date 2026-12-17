// The return station sits next to the two peg runs on the reverse of
// the Video Games kiosk. New packs and used demos have separate controls.
import {STEP} from './curve.js'

export const packs=[
  {id:'fuzion-core',name:'Phase Core',keywords:'Fuzion Veyr rover split gear',
    price:13,u:-1.345,width:.39,cols:1,rows:4,w:290,h:280,d:30,bottom:.791,
    slot:[129,6.8,32,11.7],color:'#ffb735',source:'toys__fuzion-phase-core',
    front:[8,8,1045,1008],back:[8,1032,1045,1008]},
  {id:'chargepoint-duo',name:'Power Duo',keywords:'ChargePoint mini packs battery pair',
    price:12,u:-.282,width:.39,cols:2,rows:3,w:180,h:260,d:40,bottom:.808,
    slot:[74,6.8,32,11.7],window:[18,64.8,144,132.9],color:'#78ff55',source:'gear__chargepoint-mini-packs',
    front:[8,8,1008,1457],back:[1032,8,1008,1457]}
]
for(const pack of packs){
  const {cols,rows,w,h,d,slot,u,bottom}=pack
  pack.capacity=rows*cols
  pack.peg=bottom+(h-slot[1]-slot[3]*.5)*.001
  pack.copies=Array.from({length:pack.capacity},(_,i)=>[
    u+(i%cols-(cols-1)/2)*(w+11)*.001,bottom,.935-(d/2+(rows-1-Math.floor(i/cols))*(d+31))*.001
  ])
}
export const stamps={
  reset:[548,8,456,81],returns:[548,108,456,35],cell:[546,162,459,93],
  phase:[546,270,466,53],lid:[1034,736,879,283]
}
export const dock={source:'studies__reset-game-counter',w:900,h:350,d:290,top:[8,1124,1395,449]}
export const trials=[
  {label:'Turn the Phase Core',u:-.816,w:.636,h:.946,height:.427},
  {label:'Flip the power packs',u:.211,w:.555,h:.946,height:.427},
  {label:'Return the demo pack · RESET',u:1.038,w:.996,h:.943,height:.424}
]
export const bank={x:4.75,y:STEP,z:31,yaw:0,front:.957,reach:2.525,
  slots:[...trials,...packs.map(({id,u,width})=>({id,u,w:width,h:.899,height:.448}))]}
const z=33.67
const stop={name:'Video Games • Power bay',x:bank.x+.107,y:STEP,z,yaw:0,
  pitch:Math.atan2(.967-1.65,z-bank.z-.809)}
const view={from:[bank.x,STEP+1.116,33.326],to:[bank.x,STEP+.939,31.865]}
export default {stop,view,
  brief:'Choose Explore store. Turn the amber core, flip the pair or return the sample with E. Use the sealed packs on the pegs to shop. Q visits Star Post.'}

export function powerRail(block,sign){
  const ink='#10182e',metal='#52618c',ice='#d9ffff',trim='#0eb2c6'
  const box=(u,y,z,...p)=>block(bank.x+u,y,bank.z+z,...p)
  box(0,.951,.575,3.169,.422,.015,ink)
  for(const {u,w} of trials){
    box(u,.747,.779,w,.017,.354,metal)
    box(u,1.153,.773,w,.018,.333,metal)
    for(const s of [-1,1])box(u+w*.5*s,.953,.789,.011,.393,.321,ink)
  }
  for(const {u,color,width,name,price,peg} of packs){
    box(u,1.13,.784,width,.046,.352,metal)
    box(u,1.132,.961,width,.042,.005,color)
    box(u,.718,.956,width,.061,.022,ink)
    box(u,.746,.965,width,.009,.007,color)
    sign(name.toUpperCase()+'  $'+price,bank.x+u,.714,31.971,width-.008,.053,ink,ice,0)
    box(u,.764,.794,width,.014,.318,metal)
    box(u,.763,.955,width,.024,.011,ink)
    box(u,peg,.629,width-.016,.034,.048,metal)
  }
  for(const [i,title] of ['TURN','FLIP','RETURN'].entries()){
    const {u,w}=trials[i],tone=packs[i]?.color??'#c4da91'
    box(u,.711,.959,w,.049,.018,ink)
    sign(title,bank.x+u,.711,31.972,i===2?.318:.241,.041,ink,tone,0)
    for(const s of [-1,1]){
      const x=u+s*w*.441
      box(x,.712,.969,.027,.02,.005,tone)
      box(x,1.121,.601,.023,.031,.01,trim)
    }
  }
}
