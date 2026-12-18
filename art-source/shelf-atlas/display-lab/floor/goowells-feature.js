// A single kit shares the Mix Your Own bench with the Gloop Lab jars.
// Wall coordinates are metres from the back panel. Local +Z faces the aisle.
export const gooSite={x:16,y:0,z:45.98,yaw:Math.PI}
export const wet=4.465,dry=4.97,stock=5.635
export const counter=1.324,plinth=1.418,wellZ=1.237
export const columns=[-.258,-.086,.086,.258].map(d=>stock+d)
export const tiers=[0,1,2].map(n=>({y:plinth+.103*n,z:1.421-.14*n}))
export const kit={id:'sludge-wink',name:'Sludge Wink Kit',capacity:columns.length*tiers.length,price:9}
export const gooBank={...gooSite,reach:2.37,front:1.457,slots:[
  {label:'Pop the wet ooze',u:wet,w:.464,h:1.604,height:.515},
  {label:'Pour the dry beads',u:dry,w:.419,h:1.583,height:.481},
  {id:kit.id,u:stock,w:.732,h:1.542,height:.403}
]}
const {x,z,yaw}=gooSite
const stop={name:'Gloop Lab • Sludge Wink',x:x-wet,y:0,z:z-2.853,yaw:yaw-.032,pitch:-.036}
const view={from:[11.024,1.853,43.70],to:[10.859,1.647,44.822]}
const brief='Choose Explore store. Press E on the wet well to pop Wink up, or on the dry well to pour the beads. Pick up a kit from the steps on the right. Q visits Star Post.'
export default {stop,view,brief}

// The crown, apron and both tear seals come from Neon's structural GLB.
// Use the original vector redraw at shelf scale above the take-home kits.
export const atlas={width:1280,height:1024,tiles:{
  tex_crown_front:[8,8,852,300],tex_collar_front:[8,316,852,324],
  tex_seal_lime:[870,8,192,576],tex_seal_pink:[1072,8,192,576],
  wink:[8,656,520,360]
}}

const dark='#230e32',plum='#491359',grape='#78379c',cream='#ffefd7'
const lime='#c7f81a',pink='#ff62ba',rose='#cc1574',mint='#99ffff'
export function gooSteps({box,put,label}){
  // A pair of bright inlaid sockets and two separate instructions at the
  // tray edge. Neither sample is part of the checkout stock.
  const base=(wet+dry)/2
  box(base,(counter+plinth)/2,1.093,1.017,plinth-counter,.818,plum)
  box(base,plinth-.009,1.093,1.022,.018,.823,grape)
  for(const [u,word,ink] of [[wet,'WET  ·  POP',lime],[dry,'DRY  ·  POUR',pink]]){
    box(u,1.371,1.507,.487,.09,.021,ink)
    label(word,u,1.371,1.523,0,.463,.073,dark,ink)
    if(u===wet){
      for(const [d,h,c] of [[.461,.012,lime],[.442,.014,dark],[.401,.017,plum]])
        put('rod',u,plinth+h/2,wellZ,d,h,d,c)
    }else{
      box(u,plinth+.006,wellZ,.387,.012,.454,pink)
      box(u,plinth+.0135,wellZ,.367,.003,.434,dark)
      // A raised trail under the lifting carton points into the wet well.
      for(let i=0;i<3;i++)for(const side of [-1,1])
        box(u-.103+.107*i,plinth+.016,wellZ+side*.027,.021,.002,.081,i===0?lime:pink,0,side*.73)
    }
  }
  // Three tiers hold real 142 × 80 mm kits. The low stops leave the
  // window open from the aisle and retain the last box at the front.
  box(stock,1.352,.984,.777,.056,.918,dark)
  for(const [j,{y,z}] of tiers.entries()){
    box(stock,(y+counter)/2,z,.766,y-counter,.14,plum)
    box(stock,y-.009,z,.754,.018,.139,dark)
    box(stock,y-.014,z+.071,.771,.009,.006,j===1?pink:lime)
    for(const u of columns){
      box(u,y+.006,z+.046,.155,.012,.008,grape)
      box(u,y+.011,z+.046,.155,.003,.009,j===1?pink:lime)
    }
  }
  box(stock,1.371,1.501,.77,.09,.024,pink)
  label('TWIN WELL KIT    $'+kit.price,stock,1.371,1.519,0,.746,.074,dark,cream)
  // The sign stands clear of the rear row and its removable crown.
  box(stock,1.64,.98,.708,.563,.101,plum)
  for(const [d,v,c] of [[.792,.982,grape],[.762,1.001,mint],[.74,1.019,dark]]){
    put('bead',stock,1.884,v,d,.606*(d/.792),.049,c)
  }
  for(const s of [-1,1]){
    const u=stock+.355*s
    box(u,1.594,1.003,.035,.457,.073,s<0?lime:rose)
    put('bulb',u,1.823,1.003,.062,.062,.062,s<0?lime:pink)
  }
}
