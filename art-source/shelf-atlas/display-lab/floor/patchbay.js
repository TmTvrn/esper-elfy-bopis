// Beside the Mini Synths at Noise Parade. Local +Z faces the cross aisle.
import {desk,mixerRail} from './patchjam-feature.js'
export const patchbaySite=desk
const {x,z}=patchbaySite
export const patchbayStop={name:'Patchbay • Bend the beat',x:x-.36,z:z-2.47,yaw:Math.PI,pitch:-.162}
export const patchbayView={from:[x-.24,1.58,z-2.27],to:[x,1.142,z]}

const ink='#151126',deep='#2d1a52',violet='#6633a4',lilac='#b08ce0'
const lime='#afff41',aqua='#71f9ce',gold='#ffb632',silver='#e9edf4'
const posterX=-.75,posterY=1.514,posterZ=-.171
const packs=Array.from({length:6},(_,k)=>(k-2.5)*.454)
const print=(s,u,h,v,w)=>({vendor:'patchbay-mini-synth',x:x-u,y:h,z:z-v,w,h:w*.75,yaw:s>0?Math.PI:0})
export const patchbayPrints=[1,-1].flatMap(s=>[
  print(s,posterX,posterY,posterZ+s*.071,1.248),
  ...(s<0?packs.map(u=>print(s,u,.392,s*.587,.397)):[])
])

export function patchbay({box,put,solid,label}){
  const slab=(u,h,v,w,H,d,c)=>box(x-u,h,z-v,w,H,d,c)
  const disc=(u,h,v,w,H,c)=>put('rod',x-u,h,z-v,w,H,w,c,Math.PI/2)
  solid(patchbayStop.name,x-1.475,x+1.475,z-.68,z+.68,0,2.28)
  // A two-sided speaker cabinet doubles as the stock bin. The silver lip
  // matches the small hovering pitch wheel on the working sample.
  slab(0,.08,0,2.756,.16,1.159,ink)
  slab(0,.152,0,2.898,.044,1.242,lime)
  slab(0,.396,0,2.816,.444,.313,deep)
  for(const s of [-1,1]){
    slab(s*1.395,.396,0,.072,.444,1.23,violet)
    if(s>0)mixerRail(slab,disc,label)
    else for(const [i,u] of packs.entries()){
      slab(u,.393,s*.364,.434,.43,.438,i%2?deep:violet)
      slab(u,.392,s*.578,.412,.316,.012,ink)
      slab(u,.569,s*.583,.321,.018,.007,i%2?lime:silver)
      for(let k=0;k<4;k++)slab(u-.122+k*.081,.206,s*.583,.062,.016,.007,k===i%4?gold:lilac)
    }
  }
  slab(0,.629,0,2.884,.052,1.26,lilac)
  slab(0,.728,0,2.918,.16,1.279,ink)
  slab(0,.819,0,2.94,.033,1.31,violet)
  slab(0,.843,0,2.882,.024,1.265,deep)
  for(const s of [-1,1]){
    const face=(name,u,w,c)=>label(name,x-u,.729,z-s*.645,s>0?Math.PI:0,w,.135,ink,c)
    face('PATCHBAY',posterX,1.048,lime)
    face(s>0?'E  PLAY    •    STEP TO BEND':'MINI SYNTH   /   16 PORTS',.634,1.421,silver)
    slab(posterX+s*.418,.961,posterZ,.082,.219,.086,lilac)
    slab(posterX+s*.418,.872,posterZ,.307,.034,.437,ink)
    for(const end of [-1,1])disc(s*1.401,.729,end*.646,.056,.016,aqua)
  }
  slab(posterX,posterY,posterZ,1.356,1.046,.108,ink)
  slab(posterX,posterY,posterZ,1.279,.965,.136,lime)
  for(let i=0;i<16;i++){
    const u=posterX+(i-7.5)*.078
    const h=.04+.105*Math.sin(.553*i)**2
    slab(u,2.03+h/2,posterZ,.061,h,.079,[violet,lilac,aqua,lime][Math.floor(i/4)])
  }
}
