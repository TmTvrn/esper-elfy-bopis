import {T,Facets,V,cos,sin,abs,tau,PI,mix,random,fade,gold,warm,cream,ink,rose,grape,brass,aqua} from './facets.mjs'

const wire=(t,h=0)=>V(-2.4+t*1.47,13.64-.19*sin(t*PI)+.08*t,19.8+h)
export function village(root){
  const b=new Facets(),lamps=new Facets(),tram=new Facets()
  const rand=random(721),groups=[]
  function porch(x,y,z,w,theme,light){
    const h=w*.87
    b.box(x,y+h/2,z,w,h,w*.847,theme)
    // Swallowtail roof with a lifted ridge and translucent trim.
    const roof=(u,v)=>V(x+w*1.36*(u-.5),y+h*(1+.43*sin(PI*v)+.82*(u-.5)**2+.154*cos(tau*u)),
      z+w*1.24*(v-.5))
    b.skin(12,8,roof,(u,v)=>mix('#19348e','#5bdadd',.33+.47*sin(7*u+3*v)))
    for(const v of [0,.5,1])b.line(t=>roof(t,v),.024,gold,18,4)
    b.line(t=>roof(.5,t),.02,gold,8,4)
    for(const s of [-1,1]){
      b.box(x,y+h*.4,z+s*w*.429,w*.43,h*.75,.06,'#451c51')
      b.ball(x,y+h*.66,z+s*w*.432,w*.214,h*.219,.03,'#451c51',12,5)
      const i=lamps.rgb.length
      for(const a of [-1,1]){
        lamps.box(x+w*.082*a,y+h*.44,z+s*(w*.43+.038),w*.134,h*.39,.018,warm)
        lamps.ball(x+w*.082*a,y+h*.64,z+s*(w*.43+.038),w*.067,h*.13,.009,gold,8,6)
      }
      groups.push([i,lamps.rgb.length,light])
      b.box(x,y+h*.19,z+s*w*.48,w*.4,.044,.16,gold)
      for(const k of [-1,1])b.box(x+k*w*.389,y+h*.5,z+s*w*.435,.035,h,.04,brass)
    }
  }
  function orchard(x,y,z,h){
    b.arc([[x,y,z],[x+.07,y+.42*h,z-.06],[x-.08,y+.86*h,z]],t=>.053*(1-t*.76),brass)
    for(let i=0;i<5;i++){
      const a=tau*i/5+rand()*.22
      const X=x+h*.24*cos(a),Y=y+h*(.66+rand()*.29),Z=z+h*.28*sin(a)
      b.line([V(x+.04,y+h*.43,z),V(X,Y,Z)],.021,gold)
      b.ball(X,Y,Z,h*.245,h*.213,h*.207,mix('#0b5587','#56fff4',rand()*.78),7,5)
      b.ball(X,Y-h*.167,Z,h*.087,h*.113,h*.086,'#ffad3f',8,5)
      b.ball(X+h*.069,Y-h*.16,Z+.043,.033,.03,.034,cream,5,4)
    }
  }
  // Three separated pieces with contrasting silhouettes. A low, forward
  // window answers first. Each succeeding house is higher up the ridge.
  for(const [x,y,z,w,d] of [[-3.46,12.25,19.94,1.28,1.35],[.32,11.81,20.03,1.788,1.91],[3.52,12.53,19.73,1.17,1.25]]){
    const radii=[.165,.68,1,.934],N=18
    const noise=Array.from({length:N},()=>.94+.06*rand())
    const side=(u,v,j)=>{
      const r=radii[j]*noise[Math.round(u*N)%N],a=u*tau
      return V(x+w*r*cos(a),y-(1-v)*.91+sin(a*4+.5)*.144*(1-v),z+d*r*sin(a))
    }
    b.skin(N,3,side,(u,v)=>mix('#20143b',v>.66?'#714371':'#44337a',rand()))
    b.drum(x,y-.06,z,w*.938,w*.936,.092,'#155170',18,d/w)
    b.line(t=>side(t,1,3),.025,gold,40,4)
    for(let i=0;i<15;i++){
      const a=i*tau/15+.08
      b.ball(x+.81*w*cos(a),y+.058,z+.813*d*sin(a),.205,.122,.19,mix('#16428c','#1bb196',rand()),7,4)
    }
    for(const j of [.09,.27,.69,.86]){
      b.line([side(j,1,3),side(j+.023,.667,2),side(j-.023,.333,1),side(j+.03,0,0)],.014,'#ffae7b',4,4)
    }
  }
  porch(0,11.84,21.40,.85,'#b64441',0)
  porch(.837,11.84,19.98,1.27,'#b35482',1)
  porch(-.637,11.84,19.6,.94,'#7d3584',2)
  porch(3.62,12.55,19.82,1.024,'#914238',3)
  porch(3.14,12.55,20.37,.582,'#694684',4)
  orchard(-3.89,12.26,19.76,1.38)
  orchard(-3.28,12.26,20.38,1.06)
  orchard(-2.92,12.26,19.42,1.283)
  orchard(.79,11.85,18.93,1.19)
  for(const [x,y,z,h] of [[3.72,12.58,19.21,2.28],[4.096,12.55,19.64,1.82],[3.35,12.58,19.02,1.73]]){
    b.drum(x,y,z,.215,.138,h*.62,'#765aae',8)
    b.drum(x,y+.62*h,z,.258,.011,h*.38,'#ff9cc5',8)
    b.ball(x,y+h,z,.033,.08,.033,cream,6,4)
  }
  for(let t=0;t<=1;t++){
    const pt=wire(t)
    b.line([pt,V(pt.x+(t?0:-.19),t?11.84:12.26,19.8)],.036,gold)
    b.ball(...pt,.1,.117,.102,warm,7,4)
  }
  for(const h of [.04,-.04])b.line(t=>wire(t,h),.014,gold,24,4)
  tram.drum(0,-.55,0,.261,.21,.27,'#ffaa48',10,.73)
  tram.drum(0,-.59,0,.188,.281,.083,brass,10,.78)
  tram.drum(0,-.302,0,.292,.06,.159,'#dd446c',10,.8)
  for(let i=0;i<8;i++){
    const a=i*tau/8
    tram.line([V(.237*cos(a),-.53,.19*sin(a)),V(.215*cos(a),-.29,.17*sin(a))],.017,'#982e4d',2,4)
    tram.ball(.229*cos(a),-.385,.175*sin(a),.038,.076,.044,cream,7,4)
  }
  tram.line([V(0,0,0),V(0,-.19,0)],.023,gold)
  tram.ball(0,0,0,.061,.06,.06,brass,6,4)
  const car=tram.mesh('Seed tram'),windows=lamps.mesh('Answering windows')
  root.add(b.mesh('Crescent orchard'),car,windows)
  const attr=windows.geometry.attributes.color
  return t=>{
    car.position.copy(wire(fade(54,61,t)-fade(75,89,t)))
    for(const [i,j,lag] of groups){
      const factor=.087+.913*(fade(59+lag*1.62,61+lag*1.62,t)-fade(73+lag,84+lag,t))
      for(let k=i;k<j;k++)attr.array[k]=lamps.rgb[k]*(lag===4?1:factor)
    }
    attr.needsUpdate=true
  }
}
