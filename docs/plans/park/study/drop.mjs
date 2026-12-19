import {Facets,V,sin,cos,PI,tau,mix,fade,gold,warm,cream,aqua} from './facets.mjs'

// An optical toy with a sight hole on either side. The boat has a keel and
// two curved rims. Visitors approaching from the front see a water droplet.
export function makeDrop(){
  const b=new Facets()
  function cut(t,v){
    const h=sin(t*tau),w=cos(t*tau)
    const u=.905+(PI-1.81)*v
    const tip=Math.max(0,h)
    return V(.453*cos(u),.43*h*(1+.63*tip**6)*sin(u),.46*w*(1-.61*tip**2)*sin(u))
  }
  b.skin(28,8,cut,(u,v)=>mix('#0064c4','#affffa',.42+.31*sin(tau*u)+.17*cos(tau*v*3)))
  for(const v of [0,1]){
    b.line(t=>cut(t,v),.014,aqua,28,5)
    b.line(t=>cut(.242+.105*t,v),.022,cream,6,4)
    b.line(t=>cut(.014+.08*t,v),.014,warm,6,4)
  }
  b.line(t=>cut(t,.5),.007,cream,28,4)
  for(const t of [.06,.19,.31,.44,.65,.85])b.line(v=>cut(t,v),.006,aqua,8,4)
  const hull=(u,v)=>{
    const z=2*u-1
    return V(.091*cos(PI*v)*sin(u*PI),-.07+.11*z*z-.115*sin(PI*v)*sin(PI*u),.271*z)
  }
  b.skin(15,6,hull,(u,v)=>mix('#d5016e','#ff76ca',sin(PI*v)))
  for(const v of [0,1])b.line(t=>hull(t,v),.009,gold,14,4)
  b.line(t=>hull(t,.5),.008,warm,14,4)
  b.ball(0,.021,0,.071,.104,.08,(u,v)=>mix('#ee5a09',warm,v),8,5)
  for(const s of [-1,1])b.ball(.063*s,.045,.019,.015,.026,.02,cream,6,3)
  return b.mesh('The little crossing')
}

// The return follows the same path more slowly. Hold the silhouette for
// seats on the two banks, then drift south of the twisting ribbons.
export function setDropPose(m,rise){
  const bend=fade(0,.36,rise)
  m.position.set(2.38-1.50*fade(.10,.91,rise),1.21+4.74*rise,19.85-1.26*bend)
  m.scale.setScalar(1-.52*bend)
}
