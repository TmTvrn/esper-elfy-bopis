import {glassPress} from './scentbar-art.js'
import {goods} from './readingroom-feature.js'

export const cedar=0x783d28,oak=0xb66738,bark=0x402621,brass=0xe69946
export const gold=0xffcc59,linen=0xffe8be,olive=0x636739,pine=0x244239,clay=0xbe522e
export const editions=[
  ['retail__fern-spiral-grove','face',[0,0,512,512]],
  ['retail__fern-spiral-grove','mark',[0,0,512,512]],
  ['retail__fern-spiral-grove','face-2',[0,5,512,117]],
  ['retail__fern-spiral-grove','face-3',[0,23,512,209]],
  ['retail__ember-glass-grove','face',[16,0,479,512]],
  ['retail__ember-glass-grove','face-2',[0,33,512,190]],
  ['retail__ember-glass-grove','mark',[88,0,335,512]],
  ['retail__root-rising-grove','face',[30,0,452,512]],
  ['retail__root-rising-grove','mark',[72,0,367,512]]
]
const cells=[
  [8,8,512,512],[8,538,278,278],[301,540,439,100],[301,648,439,179],
  [953,8,301,322],[760,532,451,167],[1262,332,162,248],
  [532,8,410,464],[1264,8,218,304]
]
for(const y of [840,943])for(const x of [8,514,1020])cells.push([x,y,484,92])

function tickets(type){
  const dark='#2d3824',pale='#ffefcf'
  for(const [i,name] of ['Glowcurl','','Glowcurl','Glowcurl','EMBER GLASS','EMBER GLASS','','ROOT & RISING',''].entries())
    type(i,name,i<4?dark:pale,i<4?pale:dark,'bold 68px serif')
  for(const [i,action] of ['TURN RING','ALIGN FLAMES','FOLLOW ROOT'].entries()){
    type(9+i,action,'#ffcc69','#3a2017','900 64px system-ui')
    type(12+i,['PUZZLE','LANTERN','RUG'][i]+'    $'+goods[i].price,dark,pale,'800 64px system-ui')
  }
}

export const roomPrints=(embedded,onReady)=>glassPress({editions,cells,width:1536,height:1100,tickets},embedded,onReady)
