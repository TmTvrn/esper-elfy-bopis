// Left of Slime Division, in the GUNKWORKS slot under the Squish Press.
// The revised face and lid reuse Claude's six 2048² atlas locations.
// Pixel rectangles start at the upper left, including the clear die-cut.
export const tiles={
  front:[500,8,1001,762],back:[8,786,1001,762],
  left:[8,8,476,762],right:[1517,8,476,762],
  top:[1025,786,1001,476],bottom:[8,1564,1001,476]
}

// Window dimensions in mm from the upper left of the front panel.
// The floor, turntable, plate artwork and dieline share this one cut.
export const opening={x:27,y:68,w:366,h:230.2,r:20}
export const edges=[opening.x-210,320-opening.y-opening.h,opening.x+opening.w-210,320-opening.y]

export const gunkSite={x:-20.5,y:0,z:26.197,yaw:0}
export const sample=-1.743,pump=sample-.095,scale=.00126,cup=pump+scale*196
export const deck=.223,stand=.262,depth=.636
export const columns=[-1.235,-.777],stock=(columns[0]+columns[1])/2
export const rows=[.615,.403]
export const kit={id:'gunkworks-kit',name:'Gunkworks Kit',capacity:columns.length*rows.length,price:19}
export const gunkBank={...gunkSite,reach:2.37,front:depth,slots:[
  {label:'Pump the goo',u:pump,w:.305,h:.318,height:.384},
  {label:'Stir the goo',u:cup,w:.184,h:.318,height:.384},
  {id:kit.id,u:stock,w:.921,h:.342,height:.418}
]}
const {x,z}=gunkSite
const stop={name:'Goo Crew • Gunkworks',x:x+pump,y:0,z:z+depth+1.51,yaw:0,pitch:Math.atan2(.32-1.65,1.51)}
const view={from:[-21.885,.528,27.46],to:[-21.818,.38,26.76]}
const brief='Choose Explore store. Press E on Bubblepox to pump goo into the cup, then E on the paddle to stir it. Pick up a boxed kit on the right. Q visits Star Post.'
export default {stop,view,brief}

export function gunkShelf({box,put,label}){
  const ink='#180e27',plum='#4c164f',rose='#ff3792',mint='#48ffe0',lime='#beff13',gold='#ffbd32'
  const hub=(u,h,v,d,color)=>put('rod',u,h,v,d,.015,d,color,Math.PI/2)
  // The right track reveals the original pack poster when it sells out.
  // Keep a dark backdrop behind the pump so airborne droplets read.
  box(sample,.377,.069,.536,.5,.038,ink)
  box(sample,.38,.091,.367,.464,.012,plum)
  box(sample,.38,.098,.353,.449,.007,ink)
  box(columns[1],.38,.089,.351,.464,.023,rose)
  box(columns[1],.38,.099,.343,.456,.007,ink)
  for(const s of [-1,1]){
    const u=sample+s*.222
    box(u,.38,.1,.042,.455,.026,plum)
    for(let i=0;i<3;i++){
      hub(u,.473+.056*i,.114,.046,ink)
      hub(u,.473+.056*i,.13,.027,[mint,gold,rose][i])
    }
  }
  // Independent pump and paddle pads, with labels that stay visible
  // even when the entire second row of cartons has been sold.
  box(sample,(.124+deck)/2,.378,.536,deck-.124,.537,plum)
  box(sample,(deck+stand-.013)/2,.473,.536,stand-deck-.013,.35,ink)
  for(const [u,w,d,word,c] of [[pump,.318,.299,'PUMP',mint],[cup,.186,.164,'STIR',lime]]){
    box(u,.188,.649,w,.113,.016,c)
    label(word,u,.188,.659,0,w-.018,.09,ink,c)
    for(const [n,h,tint] of [[1,.009,c],[.94,.005,plum],[.874,0,ink]])
      put('rod',u,stand-h-.0025,.497,d*n,.005,d*n,tint)
  }
  // Forward feed tracks hold the last kit under its price.
  box(stock,(.124+deck)/2,.4,.926,deck-.124,.492,plum)
  box(stock,deck-.011,.4,.917,.022,.493,ink)
  for(const u of columns){
    for(const side of [-1,1])box(u+side*.219,deck+.006,.404,.009,.012,.425,rose)
    box(u,deck+.006,.622,.414,.012,.009,ink)
    box(u,deck+.011,.623,.415,.003,.009,gold)
  }
  box(stock,.173,.648,.917,.085,.015,gold)
  label('KIT 01   $'+kit.price,stock-.087,.173,.659,0,.723,.068,ink,'#fff5c9')
  box(stock+.365,.173,.656,.181,.068,.009,ink)
  for(let i=0;i<kit.capacity;i++)hub(stock+.306+i*.04,.174,.659,.029,plum)
}
