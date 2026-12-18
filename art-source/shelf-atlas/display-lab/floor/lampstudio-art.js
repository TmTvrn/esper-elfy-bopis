import {glassPress} from './scentbar-art.js'
import {lights} from './lampstudio-feature.js'

export const shell=0xe8d7bf,ash=0xc4945a,gold=0xedac58,brass=0xab642d
export const sky=0x9ad0dd,night=0x172443,ink=0x141a2b,aqua=0x1ad3cc,coral=0xff6c50
export const editions=[
  ['retail__clearspace-grove','face',[0,30,512,68]],
  ['retail__clearspace-grove','mark',[21,0,469,512]],
  ['retail__glass-grove-grove','face',[34,0,444,512]],
  ['retail__glass-grove-grove','mark',[86,0,340,512]],
  ['retail__prana-pulse-grove','face',[29,0,453,512]],
  ['retail__prana-pulse-grove','face-2',[0,14,512,99]],
  ['retail__prana-pulse-grove','mark',[0,45,512,421]]
]
const cells=[
  [8,416,465,62],[8,8,358,391],[381,8,340,392],[737,8,260,392],
  [1013,8,347,392],[488,416,453,88],[957,416,387,318]
]
for(const y of [516,615])for(const x of [8,322,636])cells.push([x,y,301,81])
cells.push([8,715,450,81],[471,715,467,81],[8,814,820,91])
cells.push([950,746,416,208])
const dark='#14213d',pale='#fff1dc',honey='#ffce75'
function tickets(type){
  for(const i of [0,1,2,3,4,5,6])type(i,i===0?'HALO STACK':i===5?'PULSE GARDEN':'',
    i<4?pale:dark,i<4?dark:pale,'700 54px system-ui')
  for(const [i,word] of ['TURN','SNAP','TAP'].entries()){
    type(7+i,word,honey,dark,'900 67px system-ui')
    type(10+i,'$'+lights[i].price,dark,pale,'900 69px system-ui')
  }
  type(13,'HALO STACK','#f6ead5','#623b2a','600 62px system-ui')
  type(14,'GLASS GROVE','#afd7df','#1d3a55','700 54px system-ui')
  type(15,'NOISE PARADE   •   KEYBOARD',dark,pale,'700 53px system-ui')
}
export const lampPrints=(embedded,onReady)=>
  glassPress({editions,cells,width:1376,height:1024,tickets,insert:'halo-stack'},embedded,onReady)
