// The reverse of the low rack on Dress Circle’s vanity. Coordinates in
// the workshop are millimetres above its last shelf, facing the aisle.
import {STEP} from './curve.js'

const yaw=-.16,c=Math.cos(yaw),s=Math.sin(yaw)
const x=-14.3-.612*c+.084*s,z=10+.612*s+.084*c,y=2*STEP
export const top=1.1215
export const counter=(u,h,v)=>[x+u*c+v*s,y+h,z-u*s+v*c]
export const scents=[
  ['daytide-scent-pair','Daytide • Twin scents',18,'wave caps frosted travel pair'],
  ['sewer-mermaid-valve-mist','Drainlight',15,'silver pump mist orange valve'],
  ['velvet-chainsaw-scent-trio','Velvet Chainsaw • Miniatures',24,'gold heart drawer miniature trio']
].map(([id,name,price,hints],i)=>({
  id,name,price,capacity:2,job:'retail/'+id,keywords:'scent fragrance perfume gift '+hints,
  center:(i-1)*710
}))
export const demos=scents.map(({center})=>({u:(center-117)/1000,w:.414,h:top+.22,height:.414}))
export const scentBank={x,y,z,yaw,front:.945,reach:2.24,
  slots:scents.map(({id,center})=>({id,u:(center+219)/1000,w:.227,h:top+.185,height:.344}))}
const {u,h}=demos[1],distance=2.536
const [a,b,d]=counter(u,0,distance)
const stop={name:'Dress Circle • Fragrance bar',x:a,y:b,z:d,yaw,pitch:Math.atan2(h-1.65,distance-scentBank.front)}
const view={from:counter(.02,1.446,2.104),to:counter(0,1.619,.873)}
export default {stop,view,
  brief:'Press E at a gold ticket to join the wave, turn the mist valve or pull the heart. Take a gift from the dark ticket beside each sample.'}
