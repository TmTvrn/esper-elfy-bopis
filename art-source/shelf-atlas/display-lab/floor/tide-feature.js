// The lower shelf under Pond Pals has a race pool and a pocket water mat.
// Its six products all use the existing Splashworks visit and Star Post.
import {rainSite} from './sipzip-feature.js'

const {x,z,yaw}=rainSite
export const berth=-.012
export const tideFront=1.48
export const tubFront=tideFront-.216
export const tideStock=[
  // id, artwork, receipt, price, lane, base, paper size in mm, copies, trim
  ['rings','retail/tumbletub-floating-rings','Float Rings',8,-1.54,.298,399,453,150,3,'#40eef4'],
  ['tide','gear/blue-basin-tide-puzzle','Tide Maze',17,-1.176,.358,200,200,60,4,'#fdd8a1'],
  ['racer','gear/blueberry-current-sail-racer','Sail Racer',23,-.766,.298,468,400,200,3,'#94c2ff'],
  ['spray','gear/three-aces-splash-targets','Splash Targets',14,.684,.298,400,400,150,3,'#c2f645'],
  ['triple','gear/three-aces-water-blaster','Triple Spray',11,1.175,.328,500,300,150,3,'#f59351'],
  ['stencil','retail/sunclub-splash-stencils','Stencils',5,1.609,.386,220,300,40,4,'#ffcc48']
].map(([id,job,name,price,u,base,w,h,d,capacity,trim])=>({
  id:'tide-'+id,job,name,price,u,base,w:w/1000,h:h/1000,d:d/1000,capacity,trim
}))
export const raceDemo={u:berth,h:.529,w:.882,height:.538,label:'Squeeze to set sail'}
export const waveDemo={u:tideStock[0].u,h:.38,w:.396,height:.202}
export const tideBank={...rainSite,front:tideFront,reach:2.45,
  slots:tideStock.map(({id,u,w,h,base})=>id==='tide-rings'?
    {id,u,w,h:.623,height:.267}:{id,u,w,h:base+h/2,height:h+.014})}
const stop={name:'Splashworks • Blueberry Current',x:x-tideFront-1.65,y:0,z:z+berth,yaw,
  pitch:Math.atan2(raceDemo.h-1.65,1.65)}
const view={from:[x-3.148,1.113,z-.105],to:[x-1.382,.861,z+berth]}
export default {stop,view,brief:'Choose Explore store. Press E on the violet sail to squeeze the bulb or on the floating rings at the left to send a wave. Aim above the rings for the boxed set. Q visits Star Post.'}

export function tideCase({box,label,put,ball}){
  const ink='#101539',blue='#174693',pink='#ed397e',ice='#abffff',foam='#fff7d6'
  const rim=(x,h,w,color)=>box(x,h,1.542,w,.014,.012,color)
  box(0,.543,.685,3.565,.673,.06,ink)
  box(0,.237,1.119,3.563,.076,.833,blue)
  box(0,.542,.729,3.53,.615,.028,'#187eac')
  for(let j=0;j<28;j++){
    const u=(j-13.5)*.124
    const h=.721+.047*Math.cos(6*u+.13)+.024*Math.sin(9*u)
    put('bead',u,h,.775,.18,.089,.049,j%2?blue:'#19cae4')
  }
  // A recessed rail leaves the price readable when the last box is gone.
  for(const p of tideStock){
    const {u,w,base,price,trim,name}=p
    const hanging=p.id==='tide-stencil'
    const top=hanging?.298:base
    box(u,(top+.274)/2,1.106,w+.018,top-.274,.821,ink)
    box(u,top-.005,1.161,w+.014,.01,.722,trim)
    box(u,.236,1.539,w+.01,.077,.015,ink)
    rim(u,.282,w+.018,trim)
    label(name.toUpperCase()+'  $'+price,u,.237,1.554,0,w+.003,.065,ink,foam)
    for(const sign of [-1,1]){
      const side=u+sign*(w/2+.007)
      box(side,top+.012,1.115,.008,.024,.81,blue)
    }
  }
  box(berth,.238,1.536,.902,.078,.028,ink)
  rim(berth,.289,.902,pink)
  label('SQUEEZE TO SAIL',berth,.237,1.555,0,.824,.07,ink,ice)
  // The raceway above the pool hides a sign on the back wall from
  // adult eye height. Pin it on the front edge with a pair of flags.
  box(berth,.941,1.573,1.165,.125,.011,blue)
  box(berth,.941,1.582,1.147,.111,.009,ink)
  label('BLUEBERRY CURRENT',berth,.941,1.59,0,.908,.101,ink,foam)
  for(const side of [-1,1]){
    for(let j=0;j<2;j++)for(let k=0;k<2;k++){
      box(berth+side*(.48+.045*j),.918+.046*k,1.59,.044,.045,.006,j===k?pink:ice)
    }
  }
  // An orange rail holds the stencil cards above the dry deck.
  const hook=tideStock.at(-1).u
  box(hook,.67,.951,.072,.149,.431,blue)
  put('rod',hook,.713,1.295,.012,.438,.012,foam,Math.PI/2)
  ball(hook,.713,1.515,.023,'#ffa132')
}
