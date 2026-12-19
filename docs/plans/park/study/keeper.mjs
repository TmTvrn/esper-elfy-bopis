import {Facets,V,sin,cos,sqrt,PI,abs,tau,clamp,fade,mix,ring,random,gold,warm,brass,aqua,cream} from './facets.mjs'
import {makeDrop,setDropPose} from './drop.mjs'

// The facets of a two-sided optical toy. Amber lenses on both sides of
// the same cobalt stone face the entrance and the nursery respectively.
const cx=-1.02,cy=9.14,cz=19.8,rx=2.86,ry=1.86
const surface=(x,y)=>1.71*sqrt(Math.max(.01,1-((x-cx)/rx)**2-((y-cy)/ry)**2))
function head(b){
  const rng=random()
  b.skin(36,20,(u,v,j)=>{
    const a=(u+j%2*.012)*tau,p=PI*(v-.5)
    return V(cx+rx*cos(a)*cos(p),cy+ry*sin(p),cz+1.71*sin(a)*cos(p))
  },(u,v)=>{
    const a=u*tau
    const base=mix('#0eecff','#1756f1',fade(.07,.47,v))
    base.lerp(mix('#312cc9','#829cff',fade(.75,.965,v)),fade(.46,.67,v))
    const fleck=cos(a*6+.55)*.11+sin(a*13+12*v)*.12
    return base.multiplyScalar(.68+rng()*.37+fleck)
  },.5)
  for(const side of [-1,1]){
    const point=(x,y,d=.058)=>{
      const h=cy+y-(side>0?.48:.19)
      return V(cx+x,h,cz+side*(surface(cx+x,h)+d))
    }
    // Smile fitted to the curved surface. A second wedge makes the tongue.
    b.skin(18,3,(u,v)=>point(.83*(u-.5),-.32+.105*(2*u-1)**2-.34*sin(u*PI)*v), '#210c34')
    b.skin(14,2,(u,v)=>point(.435*(u-.5),-.66+.105*(2*u-1)**2+.13*sin(u*PI)*v,.068),'#ff707d')
    for(const s of [-1,1]){
      const p=point(1.74*s,-.51,.06)
      b.ball(...p,.148,.055,.061,'#ffbad9',8,5,s*.23)
      const q=point(1.5*s,-.57,.06)
      b.ball(...q,.041,.032,.02,cream,6,4)
    }
  }
  for(const s of [-1,1]){
    const blade=(t,k)=>{
      const a=PI*(t-.5)*.82
      const width=.042+.525*powSin(t,.8)
      return V(cx+(2.32+cos(a)*(1.56-width*k))*s,cy+2.08*sin(a)+.24*t,cz+.23*cos(4*t)-.24*sin(k*PI))
    }
    for(const [lo,hi] of [[0,.38],[.415,.76],[.79,1]]){
      const p=(u,v)=>blade(lo+(hi-lo)*u,v)
      b.skin(10,4,p,(u,v)=>v<.28?gold:mix('#134ddf',aqua,1-u))
      for(const v of [0,1]) b.line(t=>p(t,v),.029,gold,12)
      for(const u of [0,1]) b.line(t=>p(u,t),.028,warm,5)
      b.line(t=>p(t,.35),.018,warm,12,4)
    }
    const star=blade(.397,.54)
    b.ball(...star,.13,.17,.1,warm,5,3)
  }
}
const powSin=(u,p)=>Math.pow(Math.max(0,sin(PI*u)),p)
function lenses(b,look){
  for(const side of [-1,1])for(const s of [-1,1]){
    const w=s<0?.821:.739,h=s<0?.797:.742
    const x=cx+s*1.30,y=cy+(s<0?.04:-.05)-(side>0?.425:.115)
    const point=(a,r,d,dx=0,dy=0)=>{
      const U=cos(a)*r*w+dx,W=sin(a)*r*h+dy
      const X=x+U-.18*s*W,Y=y+W+.15*s*U
      const rise=.182*clamp(1-(U/w)**2-(W/h)**2)
      return V(X,Y,cz+side*(surface(X,Y)+rise+d))
    }
    const disk=(r,d,c,dx=0,dy=0,m=4)=>{
      b.skin(28,m,(u,v)=>point(u*tau,r*v,d,dx,dy),c,.23)
    }
    disk(1.145,.043,'#262268')
    disk(1.055,.067,'#ffd99a')
    disk(1,.087,(u,v)=>mix('#ff9526','#fffaa5',.5-sin(tau*u)*v*.5))
    const dx=(-s*.154+.113*look),dy=side>0?-.166-.21*look:-.076-.211*look
    disk(.498,.113,'#a64425',dx,dy)
    disk(.409,.136,'#391643',dx,dy+.016)
    disk(.287,.16,'#230b2f',dx,dy+.015,3)
    disk(.118,.17,cream,dx-.145,dy+.213,2)
    disk(.06,.177,'#fffedf',dx+.16,dy+.07,2)
    disk(.071,.14,warm,-.42,.45,2)
  }
}
function trunk(b){
  for(const s of [-1,1]){
    const path=(t,u)=>{
      const a=t*PI*1.95-.26
      const w=(.46+.25*cos(a*2))*(1-.5*t)
      const Y=.32+t*7.74
      return V((cx-1.10*powSin(t,.6))*fade(0,.53,t)+s*(sin(a)*(1.13+.12*t)+w*u*1.6),Y,
        19.7+s*(.73*cos(a)+.18*(1-u*u)))
    }
    b.skin(44,6,(t,u)=>path(t,u*2-1),(t,u)=>mix('#1557d1','#75feff',.18+.53*u+.22*sin(t*24+u*7)))
    for(const u of [-1,-.48,.66,1])b.line(t=>path(t,u),u===1?.028:.017,u===1?cream:aqua,60,4)
  }
  // Floating cut opal inside the upper opening.
  b.ball(cx-.88,6.12,19.82,.557,.918,.45,(u,v)=>mix('#e2ffc7','#55efee',v),8,4,0,.56)
  for(const y of [5.22,7.02])b.line(ring(cx-.88,y,19.79,.26,.26),.023,gold,16)
  // Three swept glass fingers, each blade folded on a long spine.
  for(const [k,h] of [-1,0,1].entries()){
    const wing=(t,v)=>{
      const w=.36*powSin(t,.78)
      return V(-1.97+(3.32-.22*abs(h))*t,6.53-.97*t-.42*sin(PI*t)+.33*h*sin(tau*t)+w*(v-.45)+.26*t**7,
        20.04+(1.22+.48*h)*t+.43*sin(t*PI)-.115*sin(v*PI))
    }
    b.skin(22,4,wing,(t,v)=>mix('#1078c8','#78fff2',.16+.55*v+.28*sin(12*t)))
    for(const v of [0,1])b.line(t=>wing(t,v),.017,gold,25,4)
  }
}

function cradle(b){
  // The north seed eye is 28 mm up and 86 mm forward. The crown curls up at both prows.
  const hull=(u,v)=>{
    const x=2*u-1
    return V(x*1.06,-.165+.47*x*x-.26*powSin(v,.81)*powSin(u,.48),
      -.166+.273*cos(PI*v)*powSin(u,.62))
  }
  b.skin(28,10,hull,(u,v)=>mix('#a30553','#ff75ab',.04+.75*powSin(v,1.7)+.13*cos(22*u)))
  for(const v of [0,1])b.line(t=>hull(t,v),.029,gold,32,6)
  for(const s of [-1,1]){
    b.arc([[s*1.06,.305,-.166],[s*1.055,.39,-.17],[s*.97,.455,-.17],[s*.89,.386,-.17],[s*.95,.34,-.17]],.03,gold)
  }
  b.line(t=>hull(t,.5),.024,warm,32,5)
  b.drum(0,-.33,-.126,.33,.418,.105,brass,20,.5)
}
function seed(b,open,blink){
  b.ball(0,-.015,-.14,.264,.282,.25,(u,v)=>mix('#ef4e21','#ffce65',v),18,12)
  for(const s of [-1,1]){
    for(const dir of [-1,1]){
      const x=s*.107
      b.ball(x,.028,-.14+dir*.226,.045,.061*blink,.026,'#4e1833',10,8)
      b.ball(x-.012,.05,-.14+dir*.25,.012,.013*blink,.007,cream,6,4)
      b.ball(s*.165,-.029,-.14+dir*.196,.031,.015,.016,'#ff793e',8,5)
      if(s>0)b.arc([[-.038,-.039,-.14+.244*dir],[0,-.062,-.14+.248*dir],[.038,-.039,-.14+.244*dir]],.008,'#732349',6,4)
    }
  }
  for(let i=0;i<6;i++){
    const petal=(u,v)=>{
      const a=(i+u-.5)*tau/6
      const rim=abs(sin(a))**1.68
      const p=-1.065+(2.68-(2.11-1.05*rim)*open)*v
      const r=.336*cos(p)+open*.105*v
      return V(r*sin(a),.351*sin(p)-.239*open*v,-.138+.86*r*cos(a))
    }
    b.skin(6,8,petal,(u,v)=>mix(i%2?'#c92845':'#dd5835','#ff9945',v))
    for(const u of [0,1])b.line(t=>petal(u,t),.006,warm,10,4)
  }
}

// Reuse the attribute buffers on every change. Only the eyes and the seed
// have changing silhouettes. Everything else uses rigid transformations.
function redraw(batch,build,...args){
  batch.pos.length=batch.rgb.length=0
  build(batch,...args)
  const at=batch.node.geometry.attributes
  for(const [attr,data] of [[at.position,batch.pos],[at.color,batch.rgb]]){
    attr.array.set(data)
    attr.needsUpdate=true
  }
}
export function keeper(root){
  const core=new Facets(),eyes=new Facets(),hull=new Facets(),baby=new Facets()
  head(core);trunk(core);cradle(hull);seed(baby,1,1);lenses(eyes,1)
  const hullNode=hull.mesh('Sixth boat'),seedNode=baby.mesh('Seed')
  hullNode.add(seedNode)
  root.add(core.mesh('Tidekeeper'),eyes.mesh('Amber lenses'),hullNode)
  const drops=new Facets(),lead=makeDrop()
  root.add(lead)
  const rng=random(776)
  rng();rng() // Preserve the original spray sequence after separating the leading drop.
  const motions=[]
  for(let i=0;i<24;i++){
    const from=drops.pos.length
    const radius=.033+rng()**2*.102
    drops.ball(0,0,0,radius,radius*1.43,radius,(u,v)=>mix('#1773cb','#c3fffe',v),7,5)
    drops.ball(-radius*.3,radius*.62,radius*.85,radius*.22,radius*.3,radius*.22,cream,5,3)
    motions.push({from,end:drops.pos.length,a:rng()*tau,y:rng()})
  }
  const falling=drops.mesh('Rising water')
  falling.frustumCulled=false
  root.add(falling)
  let lastLook,lastSeed
  return time=>{
    const move=fade(36,47,time)-fade(76,89,time)
    const wake=fade(44,50,time)-fade(71,82,time)
    const blink=1-.94*(fade(49.8,50.1,time)-fade(50.1,50.39,time))
    if(move!==lastLook){redraw(eyes,lenses,move);lastLook=move}
    const key=wake+blink
    if(key!==lastSeed){redraw(baby,seed,wake,blink);lastSeed=key}
    hullNode.position.set(-.24*(1-move),6.172-.22*(1-move),21.714-.18*(1-move))
    hullNode.rotation.z=-.097*(1-move)
    const pos=falling.geometry.attributes.position
    setDropPose(lead,fade(36,44,time)-fade(73,86,time))
    for(const {from,end,a,y} of motions){
      const t=(y+time/18)%1,theta=a+4.7*t
      const x=cx*t+(1.6+.51*sin(a))*cos(theta),z=19.6+1.475*sin(theta)
      for(let i=from;i<end;i+=3){
        pos.array[i]=drops.pos[i]+x
        pos.array[i+1]=drops.pos[i+1]+.58+t*5.83
        pos.array[i+2]=drops.pos[i+2]+z
      }
    }
    pos.needsUpdate=true
  }
}
