// A short run below the Splashworks tap. Work in that fixture's frame, with
// local +Z toward the aisle. Even the front lip fits behind its collision edge.
export const rainSite={x:29.98,y:0,z:20,yaw:-Math.PI/2}
const {x,z,yaw}=rainSite
export const well=2.417,rail=3.64,deck=.9
const cream='#fff5cb',ink='#160e35',berry='#360e47',mint='#78fffb'
const plum='#630d74',pool='#004e7f',lagoon='#00cde2',lime='#d8ff41',coral='#ff357e'

export const drinkware=[
  ['sip-blue','Cobalt Straw',-.38,.46,'#288fff','#68f6ff'],
  ['sip-pink','Fuchsia Sip',0,.39,'#fc1875','#ffbde8'],
  ['sip-lime','Lime Loop',.38,.35,'#92d300',lime]
].map(([id,name,offset,height,tint,edge])=>({
  id,name,keywords:'water bottles reusable straw',u:rail+offset,height,tint,edge,capacity:3,price:12
}))
export const bottleBank={...rainSite,reach:2.58,front:1.49,
  slots:drinkware.map(({id,u,height})=>({id,u,w:.31,h:deck+height/2,height:height+.078}))}
export const catcher={u:well,h:.971,w:1.064,height:1.144,label:'Play the rain song'}
const stop={name:'Splashworks • SipZip',x:26.79,z:z+drinkware[0].u,y:0,yaw,pitch:-.303}
const view={from:[27.22,1.157,23.033],to:[28.66,1.002,23.046]}
const prints=[{vendor:'sipzip-line',x:x-1.503,y:.522,z:z+rail,yaw,w:1.146,h:.573}]

export function sipzipCase({box,put,label,ball}){
  const tube=(u,h,v,w,H,d,tint)=>put('rod',u,h,v,w,H,d,tint)
  // Deep jambs and the scalloped little pool block the bright wall behind the glass.
  box(3.026,.926,.487,2.434,1.492,.176,berry)
  box(well,.982,.711,1.136,1.378,.254,ink)
  for(const u of [1.835,4.238]){
    box(u,.935,.986,.071,1.47,1.031,plum)
    box(u,.935,1.506,.023,1.47,.018,u===1.835?mint:lime)
  }
  tube(well,.272,1.114,1.119,.138,.797,plum)
  tube(well,.345,1.114,1.136,.041,.817,lagoon)
  tube(well,.375,1.114,1.092,.032,.773,pool)
  tube(well,.394,1.114,.961,.012,.637,mint)
  tube(well,.402,1.114,.868,.012,.592,lagoon)
  for(const s of [-1,1])for(let i=0;i<5;i++)
    ball(well+s*(.335+i*.039),.413+.05*Math.sin(i*.93),1.046+.073*Math.sin(i*1.82),.081-.009*i,i%2?mint:cream)
  // The header sits back far enough to see the bend of the straw at cart height.
  box(rail,.509,1.093,1.216,.62,.794,ink)
  box(rail,.522,1.492,1.167,.593,.014,coral)
  box(rail,1.223,.677,1.21,.896,.206,berry)
  box(rail,1.523,1.036,1.209,.291,.389,berry)
  box(rail,.841,1.096,1.239,.088,.906,ink)
  box(rail,.888,1.107,1.235,.016,.859,plum)
  for(const {name,price,u,edge,tint} of drinkware){
    box(u,.896,1.14,.358,.008,.718,tint)
    box(u,.901,1.137,.334,.003,.678,ink)
    for(const side of [-1,1])box(u+side*.176,.914,1.148,.012,.029,.701,edge)
    for(let n=0;n<3;n++){
      const front=1.407-n*.224
      tube(u,.904,front,.217,.004,.194,tint)
      tube(u,.907,front,.19,.002,.168,ink)
    }
    box(u,.844,1.553,.36,.087,.009,edge)
    label(name.toUpperCase()+'   $'+price,u,.844,1.563,0,.341,.068,ink,cream)
  }
  // Overhead strip joins the brand bay to the raceway, where the Pipe
  // Builder kits retain their own section under the listening horn.
  label('CATCH THE RAIN',3.04,1.732,1.577,0,2.341,.115,ink,mint)
}
export default {stop,view,prints,
  brief:'Choose Explore store. Look under the tap for a creature catching rain. Press E on the creature to play a rain song, or on a bottle to take it. Q visits Star Post.'}
