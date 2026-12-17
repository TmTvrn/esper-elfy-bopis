import {glassPress} from './scentbar-art.js'
import {goods} from './windveil-feature.js'

export const ink=0x15132c,night=0x222441,chalk=0xf1dcbb,beech=0xdfa961,ochre=0xb47134
export const jade=0x0c4a57,teal=0x0a374b,aqua=0x38f2ee,gold=0xfcb74e,velvet=0x572349
export const editions=[
  ['retail__windveil-makers','face',[0,68,512,376]],
  ['retail__windveil-makers','face-2',[0,38,512,180]],
  ['retail__windveil-makers','mark',[0,0,512,512]],
  ['retail__virelight-grove','face',[0,104,512,304]],
  ['retail__virelight-grove','face-2',[0,50,512,412]],
  ['retail__virelight-grove','mark',[0,5,512,501]]
]
const cells=[
  [8,8,512,376],[8,402,512,180],[536,8,475,475],
  [8,597,512,304],[536,496,474,381],[1024,8,473,463],
  [1024,486,473,89],[1024,585,473,89],[1024,684,473,89],[1024,783,473,89],
  [8,919,562,98]
]
function tickets(type){
  const dark='#0e1324',honey='#ffd075',pale='#ffe8bf'
  for(let i=0;i<6;i++)
    type(i,i===1?'WINDVEIL':i===3?'VIRELIGHT':'',dark,pale,'600 60px serif')
  for(const [i,title] of ['UNFOLD','TURN RIM'].entries()){
    type(6+i,title,honey,dark,'900 67px system-ui')
    type(8+i,(i?'BROOCH':'FAN')+'    $'+goods[i].price,dark,pale,'800 66px system-ui')
  }
  type(10,'V I R E L I G H T',dark,'#f2b756','600 68px system-ui')
}

export const accessoryPrints=(embedded,onReady)=>glassPress({editions,cells,width:1512,height:1030,tickets},embedded,onReady)
