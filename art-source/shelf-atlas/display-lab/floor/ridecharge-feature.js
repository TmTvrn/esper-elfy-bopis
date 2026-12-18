// The two seams land on the west edge of Vitra's copper circuit. The
// plates and bumper stop short of the old sightline into Fold City.
const half=Math.PI/2
export const marks={
  turbo:[5,5,529,242],power:[550,5,206,231],zoom:[5,258,472,111]
}
export const dock={x:2.43,y:0,z:42.37,yaw:half,front:.491,reach:2.621}
export const laneX=[-390,390]
export const cradles=laneX.map(x=>({u:x*.001,h:.598,w:.759,height:1.131}))
export const medallion={u:0,h:1.382,w:.617,height:.472}
const stop={name:'Orbit League • Power Pro’s',x:dock.x+2.7,y:0,z:42.76,yaw:half,
  pitch:Math.atan2(cradles[0].h-1.65,2.7-dock.front)}
const view={from:[dock.x+2.006,.975,41.834],to:[dock.x+.418,.741,42.438]}
function build({solid}){
  solid(stop.name,dock.x,dock.x+1.122,dock.z-.831,dock.z+.831,0,1.739)
}
const brief='E releases the Zoomkin. Aim at either padded fork to park it. Aim at the plug or complete the Vitra track to charge it.'
export default {stop,view,build,brief}

// The little halfpipe clips to the short end of the original Flick Court.
// It leaves the hoop and the two teams' controls in place.
export const apron={x:7.013,y:0,z:41.63,yaw:-half,front:.054,reach:2.073}
export const trackSlot={u:0,h:.901,w:1.172,height:.436}
export const turboshift={
  stop:{name:'Flick Court • Turbo Shift',x:5.592,y:0,z:41.63,yaw:-half,
    pitch:Math.atan2(trackSlot.h-1.65,apron.x-apron.front-5.592)},
  view:{from:[6.437,1.164,41.677],to:[7.012,.844,41.634]},
  brief:'E sends the fingerboard down the ramp. Press E again on the way up to kickflip past the badge.'
}
