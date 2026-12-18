import {passageSolids,recesses} from './workshop-passage-site.js'

export const workbench={x:-24.70,y:0,z:25.54,yaw:0,w:1.45,d:1.235}
export const lookout={from:[-25.58,1.65,38.71],to:[-24.93,2.10,34.95]}
const stop={name:'The hidden workshop',x:-25.061,y:0,z:37.8,
  yaw:Math.atan2(-.361,11.2),pitch:Math.atan2(-.05,11.2)}
function build({solid}){
  passageSolids(solid)
  const {x,z,w,d}=workbench
  solid('Workshop • Riftwick',x-w/2,x+w/2,z,z+d,0,3.24)
}
export default {stop,view:lookout,build,
  brief:'Follow the vein of light through the slate. Look inside the rock on either side of the passage.'}
