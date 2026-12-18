// A close stop at the existing trial. Only Glidebay registers the stock.
import {bank,trials} from './glidebay-feature.js'
const x=bank.x-trials[2].u,z=42.85
const stop={name:'Zoomkin • Kickturn Circuit',x,y:bank.y,z,yaw:bank.yaw,
  pitch:Math.atan2(.565-1.65,bank.z-bank.front-z)}
const view={from:[x,.854,43.363],to:[x,.565,44.633]}
const brief='Choose Explore store. Press E to lift Zoomkin, then E again to ride. Steer through the glowing gates and finish your lap back at Glide bay.'
export default {stop,view,brief}
