// Five orders, one night counter on the same balcony as Chimepuff Picnic.
// The ticket strip separates take-home stock from free samples above it.
import {STEP} from './levels.js'

export const stand={x:-7.095,y:STEP,z:0,yaw:0,front:1.409,reach:3.53}
export const sku=[
  ['nutricoven-embercup','Embercup Cocoa','EMBERCUP',7,-2.22,.846,'cocoa tin steam night drinks'],
  ['wildcell-brightseed','Brightseed Drops','BRIGHTSEED',5,-1.332,.866,'ruby seed tart drink mixer pitcher'],
  ['moonmilk-night-shakes','Moonmilk Night Shake','MOONMILK',6,0,1.78,'shake rose stars night little dipper map'],
  ['icespore-nectar','Icespore Slush','ICESPORE',4,1.332,.866,'drink blue ice cap slush nectar'],
  ['petalfast-kiosk','Petalwhip Mousse','PETALWHIP',5,2.22,.846,'dessert petal cap folding scoop blossom']
].map(([id,name,short,price,u,w,keywords],i)=>{
  const positions=[]
  const columns=i===2?4:2
  for(const z of [.856,1.193])for(let k=0;k<columns;k++)
    positions.push([u+(k-(columns-1)/2)*.35,.206,z])
  return {id:'night-'+id,job:'retail/'+id,name,short,price,u,w,keywords,capacity:positions.length,positions}
})
export const levers=[
  ['Open the cocoa tin','Seal the cocoa tin',1.405,.824],
  ['Add Brightseed to the pitcher','Rinse the pitcher',1.379,.766],
  ['Pour a night shake','Pour another night shake',1.674,1.358],
  ['Pull the Icespore tap','Return the tap',1.484,.952],
  ['Find the folding scoop','Close the mousse pot',1.405,.824]
].map(([label,again,h,height],i)=>({label,again,h,height,u:sku[i].u,w:sku[i].w-.035}))
export const bank={...stand,slots:sku.map(({id,u,w})=>({id,u,w,h:.507,height:.643}))}
export const till={u:.685,w:.332,h:.837,height:.167,till:'Moonmilk'}
const stop={name:'Moonmilk • Night shakes',x:stand.x,y:STEP,z:3.874,
  yaw:0,pitch:Math.atan2(.034,2.465)}
const view={from:[stand.x-.306,STEP+1.681,4.617],to:[stand.x,STEP+1.888,.777]}
const brief='Press E on Little Dipper to pour a night shake. Look for a constellation in the sleeve, pull the blue handle or open the mousse pot. Select an order below the counter.'

// Sheet coordinates include the transparent borders on the printed marks.
export const tiles={
  cocoa:['nutricoven-embercup','mark',0,0,512,512],
  seed:['wildcell-brightseed','face',512,0,512,512],
  ice:['icespore-nectar','mark',1024,0,512,512],
  whip:['petalfast-kiosk','mark',1536,0,512,512],
  arch:['moonmilk-night-shakes','face',0,640,1024,256],
  art:['dipper',null,1024,512,512,512],
  jug:['moonmilk-night-shakes','mark',1536,512,512,512]
}

const navy='#181342',berry='#a12c55',cream='#fff0ce',shell='#f99a81',gold='#ffbf5e'
const trim='#71304d',pink='#ffbbbd',pearl='#ffe8b1',plum='#3b194d'
function build({box,put,solid,label}){
  const {x,y}=stand
  solid(stop.name,x-2.76,x+2.76,.125,1.462,y,y+3.66)
  const slab=(u,h,...args)=>box(x+u,y+h,...args)
  const sign=(t,u,h,z,w,H,bg,fg)=>label(t,x+u,y+h,z,0,w,H,bg,fg)
  const light=(u,h,z,r,c)=>put('bulb',x+u,y+h,z,r,r,r,c)
  // A fluted, low, lacquer counter with a broad step in front of the cups.
  slab(0,.456,.261,5.39,.892,.238,navy)
  for(const [h,z,w,H,d,c] of [
    [.07,.764,5.374,.14,1.19,trim],[.148,.77,5.453,.044,1.312,gold],
    [.188,.776,5.46,.036,1.333,cream],[.739,.777,5.404,.033,1.287,trim],
    [.81,.77,5.439,.127,1.294,navy],[.891,.774,5.49,.035,1.292,gold],
    [.946,.785,5.51,.075,1.313,cream],[.989,.785,5.478,.011,1.29,berry]
  ])slab(0,h,z,w,H,d,c)
  const colors=['#4a1122','#6d163e',navy,'#192064','#96123f']
  for(const [i,p] of sku.entries()){
    const {u,w,short,price}=p
    // The supplied 630 × 100 ticket reserves x=524…626 for the live price.
    if(i===2)sign(short+'   $'+price,u-.14,.81,1.424,w-.328,.119,navy,cream)
    else sign('$'+price,u+.312,.81,1.43,.123,.111,colors[i],cream)
    slab(u,.11,1.364,w-.06,.02,.01,i%2?pink:gold)
  }
  sign('PAY',till.u,.811,1.43,.311,.119,cream,navy)
  for(const k of [-1,1]){
    for(const u of [.891,1.777,2.675]){
      slab(k*u,.463,.864,.049,.514,1.1,plum)
      slab(k*u,.464,1.418,.046,.509,.022,gold)
    }
    // Four fluted columns carry two coloured alcoves either side of
    // the planetarium. Gaps around the central arch keep the sky visible.
    slab(k*1.797,1.592,.227,1.828,1.224,.148,cream)
    for(const u of [1.332,2.22]){
      const bg=k<0?(u===2.22?'#67172e':'#ffbe79'):(u===2.22?'#bd375e':'#1d2259')
      slab(k*u,1.625,.312,.823,1.256,.042,bg)
      put('rod',x+k*u,y+2.237,.315,.83,.045,.83,bg,Math.PI/2)
      const tap=k>0&&u===1.332
      const action=k<0?(u===2.22?'LIFT THE LID':'ADD A DROP'):(u===2.22?'FIND THE SCOOP':'PULL TAP')
      const color=k<0&&u===1.332?trim:cream
      // At the menu stop the raised teardrop masks the right of this plaque.
      const plaque=k*u-(tap?.073:0),width=tap?.533:.679
      slab(plaque,1.832,.351,width+.022,.113,.02,color)
      sign(action,plaque,1.832,.363,width,.094,navy,cream)
      for(const side of [-1,1])light(k*u+side*.282,1.943,.352,.046,pearl)
    }
    for(const u of [.895,1.778,2.674]){
      slab(k*u,1.627,.353,.075,1.266,.105,berry)
      for(const j of [-1,1])slab(k*u+j*.023,1.62,.41,.012,1.09,.014,gold)
      for(const h of [1.051,2.205])slab(k*u,h,.363,.12,.096,.14,pearl)
      light(k*u,2.301,.363,.111,gold)
    }
  }
}
export default {stop,view,brief,build}
