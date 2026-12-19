import {T,V,Facets,PI,tau,cos,sin,gold,brass,cream,warm,ink,curve,mix} from '../facets.mjs'

const peacock='#00515c',lagoon='#087e87',shadow='#28133d',red='#cd1553',amber='#ffb02a'
const berry='#36152d'
const goldRim='#d67a2e'
const oval=(x,y,z,w,h)=>t=>V(x+w*cos(tau*t),y+h*sin(tau*t),z)
function diamond(b,x,y,z,w,h,c=gold){
  const v=[V(x,y+h,z),V(x+w,y,z),V(x,y-h,z),V(x-w,y,z)]
  for(let i=0;i<4;i++)b.tri(v[i],v[(i+1)%4],V(x,y,z+w*.25),i===3?cream:i===1?goldRim:c)
}
function star(b,x,y,z,r,c){
  const at=i=>V(x+r*cos(i*PI/4)*(i%2?.303:1),y+r*sin(i*PI/4)*(i%2?.303:1.25),z)
  for(let i=0;i<8;i++)b.tri(at(i),at(i+1),V(x,y,z+.009),i%2?gold:c)
}
function enamel(b,x,y,z,w,h){
  b.box(x,y,z-.012,w,h,.023,brass)
  b.box(x,y,z,w-.016,h-.014,.004,gold)
  b.box(x,y,z+.004,w-.026,h-.026,.006,peacock)
  for(let j=0;j<8;j++){
    const d=(w-.028)/8,t=x+(j-4)*d
    b.tri(V(t,y-h/2+.014,z+.0075),V(t+d,y-h/2+.014,z+.0075),
      V(t+d*.5,y+h/2-.014,z+.0075),j%2?'#08434f':'#126270')
  }
}
export function cabinet(items){
  const b=new Facets()
  b.box(0,.815,-.438,2.4,1.63,.024,berry)
  b.box(0,.212,-.233,2.38,.424,.416,shadow)
  for(const s of [-1,1]){
    const x=s*.60
    b.box(x,.279,-.18,1.19,.334,.28,lagoon)
    enamel(b,x,.276,-.023,1.189,.35)
    // Envelopes and wax seals pressed into the base of the cabinet.
    for(const dir of [-1,1]){
      b.line([V(x+dir*.571,.416,-.013),V(x,.223,-.013)],.004,amber,1)
      b.line([V(x+dir*.571,.132,-.014),V(x+dir*.182,.281,-.014)],.003,brass,1)
    }
    b.ball(x,.235,-.028,.059,.055,.017,red,12,6)
    b.line(oval(x,.235,-.01,.051,.047),.005,'#ef4e53',22)
    star(b,x,.235,-.010,.033,warm)
    // 20 mm end posts, fully outside the clear width of each row.
    for(const d of [-.59,.59]){
      b.box(x+d,1.048,-.231,.020,1.196,.438,peacock)
      b.box(x+d,1.048,-.007,.019,1.196,.014,goldRim)
      b.box(x+d,1.048,-.002,.007,1.196,.004,gold)
    }
    for(const y of [.84,1.2,1.64]){
      b.box(x,y-.015,-.226,1.16,.03,.448,'#491d3e')
      b.box(x,y-.004,-.207,1.16,.008,.405,'#a95d69')
      b.box(x,y-.015,-.004,1.16,.03,.006,brass)
      for(const v of [-.002,-.028])b.box(x,y+v,-.002,1.16,.003,.002,gold)
    }
    // Inset light bands. The ceiling occupies the bottom 30 mm of each
    // shelf, so the packs still have the full clear height.
    for(const y of [1.2,1.64]){
      const h=y===1.2?.33:.41
      for(const off of [-.274,.274]){
        b.box(x+off,y-.0295,-.274,.457,.002,.035,warm)
        b.box(x+off,y-.0295,-.066,.413,.002,.033,cream)
      }
      b.skin(36,18,(u,v)=>V(x+(u-.5)*1.159,y-.03-h*(1-v),-.425),
        (u,v)=>mix('#210d32','#f26e54',.014+(.44-.32*cos(tau*2*u))*(v**2)),0)
    }
    b.box(x,1.687,-.222,1.20,.094,.441,peacock)
    b.box(x,1.728,-.006,1.20,.009,.012,gold)
    b.box(x,1.636,-.006,1.20,.007,.012,amber)
    for(const o of [-.515,-.398,.398,.515])diamond(b,x+o,1.681,-.0005,.016,.026)
    for(const s of [-1,1]){
      const u=x+s*.226
      b.line([V(u-.158,1.751,-.068),V(u+.158,1.751,-.068)],.036,brass,1,10)
      b.line([V(u-.161,1.749,-.041),V(u+.161,1.749,-.041)],.015,gold,1,10)
      b.line([V(u-.153,1.746,-.026),V(u+.153,1.746,-.026)],.011,cream,1,10)
    }
  }
  b.box(0,.459,-.225,2.398,.022,.445,goldRim)
  // A recessed return for the two extra shapes. The other bays are closed.
  b.box(-.948,.485,-.076,.4,.03,.148,gold)
  b.box(-.948,.654,-.159,.4,.308,.018,ink)
  for(const x of [-1.154,-.742])b.box(x,.654,-.216,.012,.308,.427,peacock)
  for(const [x,w] of [[-.374,.714],[.60,1.16]]){
    b.box(x,.64,-.241,w,.339,.374,peacock)
    enamel(b,x,.64,-.037,w,.322)
    for(const s of [-1,1]){
      b.box(x+s*w*.174,.644,-.028,.031,.039,.019,goldRim)
      b.box(x,.64,-.013,w*.37,.015,.025,gold)
    }
  }
  for(const item of items){
    // Rear stop is removable. A thin brass tongue marks the next slot.
    const {u,pitch,depth,base}=item
    b.box(u,base+.016,-.036-depth,pitch-.034,.032,.01,brass)
    const x=u-pitch/2
    if(x> -1.179&&Math.abs(x-.02)>.001&&item.slot!=='V1')
      b.box(x,base+.006,-.079,.004,.012,.14,'#ecc687')
  }
  // Centre sign and its pinions stay inside the 450 mm deep fixture.
  const top=new Facets()
  top.box(0,1.891,-.393,1.273,.309,.043,peacock)
  for(const s of [-1,1]){
    top.ball(s*.632,1.891,-.39,.155,.154,.021,peacock,18,6)
    top.line(t=>V(s*(.633+.149*sin(PI*t)),1.891+.149*cos(PI*t),-.365),.012,gold,16)
    for(let j=0;j<3;j++){
      const y=1.945-.05*j
      const x=.955-.042*j
      top.quad(V(s*.7,y,-.397),V(s*x,y,-.397),V(s*(x-.035),y-.039,-.397),V(s*.704,y-.039,-.397),j?goldRim:gold)
    }
    top.box(s*.546,1.855,-.411,.023,.33,.025,goldRim)
    for(const delta of [0,.036])top.line([V(.038*s,2.079-delta,-.35),V(.152*s,2.079-delta,-.35)],.009,gold,1)
  }
  for(const y of [1.742,2.04])top.box(0,y,-.364,1.27,.017,.018,gold)
  star(top,0,2.056,-.35,.078,cream)
  // Bring the name and its arms to the front of the cabinet so seated
  // shoppers can read underneath the relay.
  for(let i=0;i<top.pos.length;i+=3)b.pos.push(top.pos[i],top.pos[i+1]+.054,top.pos[i+2]+.313)
  b.rgb.push(...top.rgb)
  return b.mesh('Two-bay post cabinet')
}

// A real glass relay and a wider inspection collar. The moving parcels
// are above the stock and do not create selections or change the count.
export function relay(root){
  const copper=new Facets(),glass=new Facets()
  const rail=curve([[-1.077,1.74],[-1.077,1.98],[-1,2.244],[-.751,2.338],
    [-.3,2.299],[.11,2.353],[.555,2.31],[.914,2.279],
    [1.064,2.132],[1.077,1.96],[1.077,1.74]].map(([x,y])=>[x,y,-.18]))
  const path=t=>rail.getPointAt(t)
  const normal=t=>{const d=rail.getTangentAt(t);return V(-d.y,d.x,0)}
  const stripe=(t,a,z)=>path(t).addScaledVector(normal(t),a).add(V(0,0,z))
  glass.line(path,.092,'#8179ec',78,16)
  for(const [a,z,w,c] of [[.069,.061,.004,cream],[.059,.071,.002,'#ff9e90'],
    [-.077,.053,.003,'#dfadfe'],[-.063,.066,.0017,'#66ffff'],[.021,-.09,.005,'#724bc6']])
    copper.line(t=>stripe(t,a,z),w,c,84,4)
  for(const t of [.023,.106,.231,.401,.575,.831,.905,.977]){
    const p=path(t),d=rail.getTangentAt(t),n=normal(t)
    copper.line([p.clone().addScaledVector(d,-.034),p.clone().addScaledVector(d,.034)],.101,brass,1,16)
    for(const s of [-1,0,1])
      copper.line(u=>p.clone().addScaledVector(d,.033*s).addScaledVector(n,.1*sin(u*tau))
        .add(V(0,0,.1*cos(u*tau))),s?.007:.012,s?gold:goldRim,20,5)
    diamond(copper,p.x,p.y,-.065,.011,.015,cream)
  }
  for(const x of [-1.077,1.077]){
    copper.drum(x,1.73,-.18,.117,.106,.151,peacock,16)
    for(const y of [1.746,1.877])copper.drum(x,y,-.18,.112,.112,.009,gold,16)
    star(copper,x,1.803,-.063,.043,warm)
  }
  const at=path(.73)
  for(const [r,c] of [[.152,brass],[.141,gold],[.129,cream],[.118,brass]])
    copper.line(oval(at.x,at.y,-.046,r,r),.01,c,32,5)
  glass.ball(at.x,at.y,-.049,.127,.127,.041,'#49bbff',16,8)
  copper.line(t=>oval(at.x,at.y,-.008,.105,.094)(.275+t*.112),.007,cream,7)
  root.add(copper.mesh('Tube collars'),glass.mesh('Glass relay',.13))
  const group=new T.Group()
  root.add(group)
  const parcels=[]
  for(const tint of ['#fb368e','#04779e','#d8601f','#81329b','#079883']){
    const b=new Facets()
    b.box(0,0,0,.121,.073,.065,tint)
    b.box(0,0,0,.017,.077,.069,gold)
    b.box(0,0,0,.124,.011,.07,gold)
    star(b,0,0,.036,.015,warm)
    for(const s of [-1,1])b.line(t=>V(s*.016*(1-cos(t*tau)),.045+.012*sin(t*tau),.004),.003,gold,12,4)
    const m=b.mesh('Parcel')
    group.add(m)
    parcels.push(m)
  }
  return seconds=>{
    for(let i=0;i<parcels.length;i++){
      const m=parcels[i],t=(i*.2+.13+seconds/12)%1
      m.position.copy(path(t))
      const axis=rail.getTangentAt(t)
      m.rotation.z=Math.atan2(axis.y,axis.x)
      const zoom=Math.max(0,1-Math.abs(.73-t)*29)
      m.scale.setScalar(Math.min(1,19*t,19*(1-t))*(1+.42*zoom))
    }
  }
}
