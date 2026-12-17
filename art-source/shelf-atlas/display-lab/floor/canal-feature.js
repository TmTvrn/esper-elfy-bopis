// Both pools, the gate guides and the controls are measured from the
// center of the Canal Races table. Local +Z faces the Splashworks aisle.
export const canalSite={x:24.49,y:0,z:18.29,yaw:Math.PI/2}
const {x,z,yaw}=canalSite
export const channel={
  high:1.012,low:.874,upperGate:-.783,lowerGate:-.063,
  upperDock:-1.154,lowerDock:.416,halfHull:.205
}
export const canalBank={...canalSite,front:.568,reach:2.53,slots:[
  {u:-.748,h:1.006,w:.37,height:.347,label:'Race through the lock'},
  {u:.402,h:1.012,w:.225,height:.187,label:'Boost Cherry'},
  {u:.704,h:1.012,w:.225,height:.187,label:'Boost Gold'},
  {u:1.006,h:1.012,w:.225,height:.187,label:'Call a tie'}
]}
const stop={name:'Splashworks • Canal Races',x:x+2.505,y:0,z:z+.616,yaw:yaw+.068,pitch:-.32}
const view={from:[x+1.374,2.02,z-1.047],to:[x+.18,1.038,z-.31]}
const brief='In Explore store, aim at the red lever and press E. Back a skiff on the matching button before the second gate opens. The blue button calls a tie. Race again to go back through the lock.'
export default {stop,view,brief}
