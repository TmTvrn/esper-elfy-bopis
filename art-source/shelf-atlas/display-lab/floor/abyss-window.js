// Twill's woven star chart. The port is a shallow, layered relief with
// open harps around a bright amber spindle, like the visitor overhead.
import { STEP } from './curve.js'
import { twillRelief } from './twill-relief.js'

const {sin,cos,PI}=Math
const ink='#101943',brass='#bb6925',gold='#ffc34a',milk='#fff4ca'
const aqua='#41edf1',mint='#91fff3',pink='#ff75ad',lilac='#bb90fa'

export function abyssWindow({put,box,ball}){
  const x=-42.4,y=STEP+2.32,z=41.45
  for(const [r,c,offset] of [[1.931,ink,.016],[1.872,brass,.033],[1.831,gold,.048],
    [1.769,ink,.06],[1.577,aqua,.073],[1.533,'#154275',.085],[1.482,ink,.098]]){
    put('rod',x+offset,y,z,2*r,.015,2*r,c,0,0,PI/2)
  }
  function stamp(type,u,h,layer,w,d,c,a=0){
    put(type,x+.113+.0093*layer,y+h,z-u,.012,d,w,c,-a)
  }
  function trace(u,h,v,k,layer,w,c){
    stamp('box',(u+v)/2,(h+k)/2,layer,w,Math.hypot(u-v,h-k)+w*.4,c,Math.atan2(v-u,k-h))
  }
  for(let i=0;i<24;i++){
    const a=i*PI/12,u=sin(a),h=cos(a)
    stamp('gem',1.66*u,1.66*h,0,i%3?.104:.173,i%3?.135:.27,i%3?mint:gold,a)
    if(!(i%3))stamp('bulb',1.66*u,1.66*h,1,.092,.092,milk)
    if(i%3===1)stamp('gem',1.44*u,1.44*h,0,.048,.173,aqua,a)
  }

  // Two tracks of small inlaid lights cross behind the catcher. A large
  // star at either side feeds the strings through the brass casing.
  for(const s of [-1,1]){
    for(let i=0;i<24;i++){
      const a=(i+.5)*PI/24
      stamp('gem',s*1.377*sin(a),1.377*cos(a),0,.032,.074,i%4?lilac:gold,a*s)
    }
    for(const [u,v,r] of [[.05,1.063,.098],[.644,-.838,.142],[.982,-.233,.067],
      [.435,-1.166,.06],[.243,.668,.054],[.74,.353,.038],[1.138,.548,.065]]){
      stamp('gem',s*u,v,0,r*.58,r*1.82,milk)
      stamp('gem',s*u,v,0,r*1.52,r*.46,pink)
    }
    const lane=t=>[s*(1.873+t*1.917),.41*sin(PI*t*1.5)]
    for(let i=0;i<10;i++){
      const [u,h]=lane(i/10),[v,k]=lane((i+1)/10)
      trace(u,h,v,k,0,.035,aqua)
      trace(u,-h,v,-k,0,.031,lilac)
      if(i===7||i===9)stamp('gem',u,0,1,.074,.207,gold)
    }
    for(const [u,h,r] of [[2.48,0,.62],[3.21,1.024,.24],[2.87,-1.007,.18]]){
      stamp('gem',u*s,h,1,r*.51,r*1.77,brass)
      stamp('gem',u*s,h,2,r*1.24,r*.54,gold)
      stamp('gem',u*s,h,3,r*.34,r*1.43,milk)
      stamp('bulb',u*s,h,4,r*.34,r*.34,mint)
    }
  }
  twillRelief(stamp)
  // The same double strand travels out of the port and through each
  // row of lights. Keep a quiet lane between them for the moving figure.
  for(const depth of [39.17,44.41]){
    for(const side of [-1,1]){
      for(let i=0;i<40;i++){
        const a=i*PI/8,b=(i+1)*PI/8
        const u=-41.45+1.31*i/8
        const z=depth+.401*side*sin(a),dz=.401*side*(sin(b)-sin(a))
        box(u+1.31/16,STEP+4.926,z+dz/2,Math.hypot(1.31/8,dz)+.012,.041,.037,
          side<0?'#754c91':'#117892',0,-Math.atan2(dz,1.31/8))
      }
    }
    for(let i=0;i<5;i++){
      put('gem',-41.45+1.31*(i+.5),STEP+4.914,depth,.161,.117,.368,i%2?gold:aqua)
    }
  }
  for(let j=0;j<6;j++){
    const u=-41.45+1.31*j
    box(u,STEP+4.98,41.51,.078,.12,8.54,j%2?'#105481':'#0c6d8b')
    for(const depth of [39.17,44.41]){
      put('rod',u,STEP+4.89,depth,.225,.13,.225,brass)
      ball(u,STEP+4.79,depth,.211,mint)
    }
  }
}
