import {glassPress} from './scentbar-art.js'
import {bottles} from './atomizers-feature.js'

// Full campaign cards and the separate bottle labels. The amber gift
// keeps its split arch in copper on both the paper sleeve and the glass.
export const editions=[
  ['retail__bad-apple-fragrance','face',[0,85,512,341]],
  ['retail__bad-apple-fragrance','mark',[0,112,512,288]],
  ['retail__dead-battery-society-fragrance','face',[0,85,512,341]],
  ['retail__dead-battery-society-fragrance','mark',[0,88,512,336]],
  ['gear__chrome-fang-atomizer','face',[59,0,393,512]],
  ['gear__chrome-fang-atomizer','mark',[0,87,512,337]],
  ['retail__common-scent-gift-set','face',[118,0,275,512]],
  ['retail__common-scent-gift-set','face-2',[0,21,512,470]],
  ['retail__sunpogo-portrait','face-2',[0,6,512,499]]
]
const cells=[
  [8,8,440,293],[8,324,326,183],[456,8,440,293],[342,324,302,198],
  [904,8,235,306],[652,324,308,204],[1148,8,122,227],[968,324,227,208],
  [1288,8,392,382]
]
for(let i=0;i<4;i++){
  const x=8+636*(i%2),y=i<2?550:653
  cells.push([x,y,408,92],[x+418,y,196,92])
}
cells.push([1296,423,320,320])
function tickets(type){
  type(8,'','#221544','#221544','12px system-ui')
  const titles=['PRESS LEAF','TIP BOTTLE','TURN RING','OPEN ARCH']
  for(const [i,p] of bottles.entries()){
    for(const k of [0,1])type(2*i+k,i===3?'':p.name,'#24112a','#ffecb9','bold 60px serif')
    type(9+2*i,titles[i],'#ffce73','#30172e','900 60px system-ui')
    type(10+2*i,'$'+p.price,'#291b3e','#fff7da','900 76px system-ui')
  }
}
export const pocketPrints=(embedded,onReady)=>
  glassPress({editions,cells,width:1696,height:800,tickets,insert:'apple-orbit'},embedded,onReady)
