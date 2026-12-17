// Short end of Fashion Dolls, opposite the Palace Charms mirror. Keep the
// original seven fronts in two rows and the number board at its old height.
import {STEP} from './curve.js'

export const top=1
export function fashionEnd({box,face,base,pop,trim},edge,z,width){
  const angle=Math.PI/2
  const board=(y,h,paint)=>box(edge-.135,y,z,width,h,.27,paint,angle)
  board(0,.17,base)
  box(edge-.252,.17,z,width,1.549,.036,base,angle)
  for(const [row,count] of [4,3].entries()){
    const bottom=.17+.387*row,step=(width-.07)/count
    board(bottom,.05,trim)
    for(let j=0;j<count;j++){
      const v=z-(j+.5-count*.5)*step
      // The jewel tray lip projects 45 mm past the printed front.
      face(edge-.05,bottom+.05,v,step-.035,row===1&&j===2?.277:.315,.16,angle,'jewel')
    }
  }
  board(.944,top-.944,pop)
  board(1.719,.063,pop)
  return 1.782
}

export const bottles=[
  ['retail/bad-apple-fragrance','Bad Apple',17,'red leaf pressure gauge'],
  ['retail/dead-battery-society-fragrance','Dead Battery Society',19,'pink X six cells'],
  ['gear/chrome-fang-atomizer','Chrome Fang',14,'pocket chrome rotating collar'],
  ['retail/common-scent-gift-set','Amber and stone',21,'unlettered gift amber arch bronze']
].map(([job,name,price,hints],i)=>({
  job,id:job.split('/')[1],name,price,capacity:2,
  keywords:'perfume atomizer fragrance scent '+hints,center:(i-1.5)*500
}))

const x=-21.26,y=2*STEP,z=12.42,yaw=Math.PI
export const bench=(u,h,v)=>[x-u,y+h,z-v]
export const samplers=bottles.map(({center})=>({u:(center-85)/1000,w:.307,h:top+.19,height:.368}))
export const bottleBank={x,y,z,yaw,front:.25,reach:2.24,
  slots:bottles.map(({id,center})=>({id,u:(center+155)/1000,w:.154,h:top+.157,height:.301}))}
const {u,h}=samplers[1],distance=1.914
const stop={name:'Fashion Dolls • Pocket scents',x:x-u,y,z:z-distance,yaw,
  pitch:Math.atan2(h-1.65,distance-bottleBank.front)}
const view={from:bench(.765,1.358,2.113),to:bench(.499,1.506,.13)}
export default {stop,view,
  brief:'Press E on a gold ticket to try a tester. Turn the chrome collar to line up its blue triangles. The dark tickets are for the bottles to take home.'}
