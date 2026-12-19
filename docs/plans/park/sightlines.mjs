// Section studies for concept review. The proposed translucent guard faces
// and entrance foliage do not exist in Explore yet.
import assert from 'node:assert/strict'
import {buildFloor} from '../../../art-source/shelf-atlas/display-lab/floor/plan.js'
const {rails}=buildFloor()
const ray=(origin,target,z)=>origin.y+(target.y-origin.y)*(z-origin.z)/(target.z-origin.z)
const eyes={y:9.10,z:17.60}
for(const y of [.95,1.65]) {
  const crossing=[-30,-40].map(z=>ray({z,y},eyes,.19))
  assert.ok(crossing.every(h=>h>=4.4&&h<8.4)) // apron panel above solid façade band
  const hidden=ray({z:1.6,y},eyes,4.87),reveal=ray({z:4.2,y},eyes,4.87)
  assert.ok(hidden>2.40 && reveal<2.40)
  console.log(y,'m • facade rays',crossing.map(h=>h.toFixed(2)), 'pergola',hidden.toFixed(2),'→',reveal.toFixed(2))
}
for(const [level,edge,viewer,target] of [[1,23.15,24.2,{y:6.2,z:21.8}],[2,26,27.2,{y:12.2,z:21.8}]]){
  assert.ok(rails.some(s=>s.level===level&&s.z===edge&&s.Z===edge&&s.x<=0&&s.X>=0))
  const heights=[.95,1.10,1.65].map(y=>ray({z:viewer,y:level*5.4+y},target,edge)-level*5.4)
  assert.ok(heights.every(h=>h>.18 && h<1.7))
  console.log('Level',level,'guard section',heights.map(h=>h.toFixed(3)),'m above floor')
}
let min=Infinity
for(let i=0;i<3600;i++){
  const t=i*Math.PI/1800
  // train ellipse from train.js, nearest point on the tapered box
  const x=9*Math.sin(t),z=16.8-11.7*Math.cos(t)
  min=Math.min(min,Math.hypot(Math.max(0,Math.abs(x)-4.8),Math.max(0,z-22,18-z)))
}
assert.ok(min>2.8)
console.log('Roof train, track axis to crown rectangle',min.toFixed(2),'m')
function luminance(rgb){
  return rgb.match(/../g).reduce((sum,h,i)=>{
    const a=parseInt(h,16)/255
    return sum+[.2126,.7152,.0722][i]*(a<=.04045?a/12.92:((a+.055)/1.055)**2.4)
  },0)
}
const ratio=(a,b)=>(luminance(a)+.05)/(luminance(b)+.05)
for (const [a,b] of [['4083e8','211535'],['7eeae7','211535'],['ffcf5e','211535']]){
  const contrast=ratio(a,b)
  assert.ok(contrast>4)
  console.log(a,'over',b,'nominal swatch contrast',contrast.toFixed(2))
}
