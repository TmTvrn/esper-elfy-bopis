// Three product lines share six sample trays. The paper slip on each plinth
// buys a boxed copy. The cast above it always remains available to turn.
import {rainSite} from './sipzip-feature.js'

export const pondEditions=[
  ['dewdrop_minnow','Dewdrop Minnow',15,3,'#11477c','#28d9f1','#ffe6a2','POND'],
  ['drip_harpist','Drizzle Bead',15,2,'#251f69','#a79bff','#01ebdc','HARP'],
  ['drowned_bather_3d','Drowned Bather',21,1,'#3b1443','#f44283','#ffc852','DEEP']
].map(([model,name,price,capacity,paper,trim,foil,seal])=>({
  id:'pond-'+model,model,name,price,capacity,paper,trim,foil,seal,
  portrait:model!=='drowned_bather_3d'
}))
export const pondTrays=[0,1,0,1,0,2].map((edition,i)=>({
  ...pondEditions[edition],u:(i-2.5)*.593,angle:i%2?.19:-.19,hand:i%2?1:-1
}))
export const pondBank={...rainSite,front:1.515,reach:2.48,
  slots:pondTrays.map(({id,u})=>({id,u,w:.527,h:1.067,height:.079}))}
const {x,z,yaw}=rainSite
const stop={name:'Splashworks • Pond Pals',x:x-3.112,y:0,z:z+pondTrays[2].u,yaw,
  pitch:Math.atan2(1.067-1.65,3.112-pondBank.front)}
const view={from:[x-2.592,1.289,z+.775],to:[x-1.261,1.345,z+.449]}
export default {stop,view,
  brief:'Choose Explore store. Press E on a figure to turn it in your hand. Aim at the price strip below the figure and press E to take a boxed set. Look for the little drops that count remaining stock.'}

export function pondTraysOnShelf({box,label,put,figure,ball}){
  const ink='#081534',pearl='#fff5d6',blue='#145088'
  const disk=(x,y,v,w,t,c)=>put('rod',x,y,v,w,t,w,c,Math.PI/2)
  for(const p of pondTrays){
    const {u,model,name,price,paper,trim,foil,angle,hand}=p
    box(u,1.337,.79,.576,.624,.146,paper)
    // A stepped diver's port. The light inner disk silhouettes the sculpt.
    for(const [d,c,v] of [[.526,trim,.864],[.507,ink,.871],[.476,foil,.879],
        [.451,blue,.887],[.423,paper,.895]])disk(u,1.328,v,d,.012,c)
    for(let j=0;j<5;j++){
      const a=(j-2)*.319
      ball(u+.246*hand*Math.cos(a),1.328+.246*Math.sin(a),.881,.022,j%2?foil:pearl)
    }
    for(const s of [-1,1]){
      const x=u+s*.273
      box(x,1.329,.89,.018,.557,.057,trim)
      box(x,1.52,.897,.032,.063,.061,foil)
      box(x,1.591,.947,.034,.079,.182,ink)
    }
    box(u,1.592,1.012,.569,.102,.071,trim)
    box(u,1.592,1.05,.558,.091,.012,ink)
    label(name.toUpperCase(),u,1.591,1.058,0,.543,.083,ink,pearl)
    box(u,1.06,1.188,.571,.076,.598,paper)
    box(u,1.02,1.188,.56,.008,.57,ink)
    figure(model,u,1.098,1.198,.416,angle)
    // A separate front strip, kept below the cast's pickup target.
    box(u,1.066,1.484,.567,.094,.044,trim)
    box(u,1.066,1.507,.553,.078,.006,ink)
    label('TAKE SET   $'+price,u-.015,1.066,1.514,0,.282,.063,ink,pearl)
    box(u+.213,1.064,1.514,.113,.067,.007,paper)
    const card=u+hand*.21
    box(card,1.174,1.451,.133,.163,.016,paper)
    box(card,1.183,1.461,.126,.126,.008,foil)
    box(card,1.183,1.466,.117,.117,.004,ink)
    if(!p.portrait){
      // This boss has no Gallery JPEG. Its insert carries a stamped vortex.
      for(let j=0;j<4;j++){
        disk(card,1.183,1.469+.002*j,.103-.02*j,.003,j%2?ink:foil)
      }
      put('gem',card,1.183,1.48,.032,.063,.009,trim)
    }
    box(card,1.118,1.469,.123,.011,.007,trim)
    box(u-.213,1.066,1.514,.109,.058,.006,paper)
    label(p.seal,u-.213,1.066,1.519,0,.105,.053,paper,foil)
  }
}
