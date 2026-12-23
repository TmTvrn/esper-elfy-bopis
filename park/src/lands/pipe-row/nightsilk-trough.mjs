// The liquid, lamp ports and shop of the black goo trough in the Goo Sluice.
import {PI,L,plateMat,SERIF,TIN_WORDS,drip} from './goo-plates.mjs'
import * as T from 'three'
import {ctx,sin,cos,V} from '../../core/scene-context.mjs'
import {aroundCircle} from '../../core/lists.mjs'

// #80. Sections, folds and highlights share vertices. All positions here are
// sluice-local. No transparent shells or lights are needed to see into the gel.
export function nightsilk(group){
  const ink=0x09071a,black=0x04030c,plum=0x391a44,slate=0x445075,steel=0x728fba,
    sky=0x95e6ff,white=0xfffaff,amber=0xff9822,gold=0xffcc55,cream=0xfff3ac,
    rust=0x91303b,orange=0xf95f1b,pink=0xff2198,violet=0x9a32ff,indigo=0x3028ae,
    mint=0x45ffe4,teal=0x06767e,lime=0xcaff27,sea=0x163e66
  const pos=[],rgb=[],idx=[],colors=new Map(),tau=2*PI
  function pt([x,y,z],c,k=1){
    if(!colors.has(c))colors.set(c,new T.Color(c))
    const a=colors.get(c)
    rgb.push(k*a.r,k*a.g,k*a.b)
    return pos.push(x-34,y,-18-z)/3-1
  }
  function quad(a,b,c,d,A,B=A,C=B,D=A){
    const i=pt(a,A),j=pt(b,B),k=pt(c,C),l=pt(d,D)
    idx.push(i,j,k,i,k,l)
  }
  
  const join=(a,b,wrap=true)=>{
    for(let i=0;i<a.length-(wrap?0:1);i++){
      const j=(i+1)%a.length
      idx.push(a[i],a[j],b[j],b[j],b[i],a[i])
    }
  }
  function rows(list,fn,wrap=true){
    let last
    list.forEach((row,i)=>{
      const next=fn(row,i)
      if(last)join(last,next,wrap)
      last=next
    })
  }
  const box=(x,y,z,w,h,d,c)=>ctx.put('box',...L(x,y,z),w,h,d,c,0,0,0,true)
  const rod=(a,b,r,c)=>ctx.beam(L(...a),L(...b),r,c,true)
  const ball=(x,y,z,w,h,d,c)=>ctx.put('stone',...L(x,y,z),w,h,d,c,0,0,0,true)
  // Local face of a display. Right is south for a west-facing fitting.
  const front=(x,y,z,a=0)=>(u,h,d=0)=>[x+sin(a)*u-cos(a)*d,y+h,z-cos(a)*u-sin(a)*d]
  function oval(f,w,h,d,c,n=9,b=c){
    const mid=pt(f(0,0,d),c),rim=aroundCircle(n,t=>pt(f(w*cos(t),h*sin(t),d),sin(t)>.1?b:c))
    for(let i=0;i<n;i++)idx.push(mid,rim[i],rim[(i+1)%n])
  }
  function panel(f,w,h,d,r,a,b,c){
    const rect=(w,h,e,A,B)=>[[-w+r,-h],[w-r,-h],[w,-h+r],[w,h-r],[w-r,h],[-w+r,h],[-w,h-r],[-w,-h+r]]
      .map(([u,v])=>pt(f(u,v,e),v>0?B:A))
    const edge=rect(w,h,0,ink,slate),rim=rect(w-r*.24,h-r*.24,d,a,b)
    join(edge,rim)
    const face=rect(w-r*.56,h-r*.56,d+.002,c,a)
    join(rim,face)
    for(let i=1;i<7;i++)idx.push(face[0],face[i],face[i+1])
  }
  function star(f,r,c=white){
    const i=pt(f(0,0),c)
    const a=aroundCircle(8,(t,j)=>pt(f(cos(t)*r*(j%2?.21:1),sin(t)*r*(j%2?.21:1.25)),j%2?white:c))
    for(let j=0;j<8;j++)idx.push(i,a[j],a[(j+1)%8])
  }

  // A breaking sheet. Each cross-section joins the long trailing edge to
  // the undercut lip. Three shallow flutes pull the light into the curl.
  const spine=[
    [2.77,.417,9.30,3.19,.416,6.10,.398],
    [2.74,.56,9.04,3.10,.59,6.46,.369],
    [2.68,.69,8.57,2.99,.86,6.84,.325],
    [2.69,.99,8.04,2.94,1.14,6.97,.32],
    [2.73,1.44,7.64,2.98,1.37,6.92,.318],
    [2.81,1.84,7.25,3.03,1.56,6.79,.294],
    [2.94,2.12,6.86,3.12,1.71,6.55,.27],
    [3.10,2.246,6.599,3.19,1.804,6.449,.235],
    [3.223,2.23,6.39,3.22,1.845,6.333,.217],
    [3.344,2.12,6.22,3.26,1.831,6.302,.184],
    [3.402,1.931,6.181,3.265,1.73,6.271,.142],
    [3.386,1.76,6.209,3.287,1.638,6.265,.091],
    [3.35,1.622,6.248,3.321,1.61,6.264,.038]
  ]
  const oil=[indigo,violet,0xf12ec7,0xff5156,amber,lime,0x03edba,0x00eaff,0x1472ff,0x563aff]
  const film=v=>oil[(v+100)%10]
  const stroke=[0,.015,.04,.10,.15,.18,.235,.29,.323,.385,.41,.47,.51,.558,.595,.63,.7,.75,.8,.87,.91,.941,.964,.985,1]
  function fold(i,t,s){
    const [x,y,z,u,h,v,d]=spine[i], bow=4*t*(1-t)
    const f=t+.056*sin(i*1.22+t*5)*bow
    const l=d*Math.sqrt(4*f*(1-f))*(.92+.087*cos(5.9*PI*t+.5*i))*s
    return [x+(u-x)*f-l,y+(h-y)*f+.038*sin(t*6*PI+i*.48)*bow,z+(v-z)*f-l*.27]
  }
  for(const s of [-1,1]){
    rows(spine,(_,i)=>{
      const j=i+(s>0?0:4)
      const palette=[0x271333,0xf687ff,ink,black,0x1f1238,ink,0x14112b,black,
        0x361d69,film(j+5),film(j+2),film(j),0x2b0e53,black,ink,0x151025,black,0x261538,
        0x120923,ink,0x633352,black,0x381120,0xff9724,0x411322]
      if(i===2||i===3||i===8||i===9)palette[9]=0x272275
      if([1,4,5,7,8,10].includes(i))palette[1]=white
      if([2,3,6,7,11].includes(i))palette[5]=i%2?0xffdcfc:0xb5a4ff
      if(i===4||i===5||i===6)palette[19]=i===5?white:pink
      if(i===1||i===2){palette[18]=film(j+4);palette[19]=film(j+7)}
      if(i===7||i===8)palette[14]=i===7?white:violet
      return stroke.map((t,k)=>pt(fold(i,t,s),palette[k]))
    },false)
  }
  // Two loose satin edges peel off the trough and twist into the wave.
  // Join their roots to the skin, leaving a sliver of air behind each fold.
  for(const side of [-1,1]){
    rows(spine.slice(0,10),(_,i)=>{
      const q=i/9, bow=sin(PI*q), t=side<0?.12:.83
      const [x,y,z]=fold(i,t,1)
      const a=side*(q*PI*1.4-.6)
      return [ink,film(i+4),white,film(i+2),indigo,ink].map((c,k)=>{
        const w=(k/5-.5)*.125*bow
        return pt([x-.097*bow+w*sin(a),y+.056*bow+w*cos(a),z+side*.164*bow+w*sin(a)],c)
      })
    },false)
  }
  // Oil trapped in a spiral. The eye follows the bank of the near face.
  const eye=front(2.663,1.713,6.863,.49)
  // Raised lens interfaces the spiral with the fluted body on both sides.
  rows([[.185,-.128,0x211631],[.154,-.023,0x482060],[.142,.001,ink],[.088,.023,black],[.002,.038,ink]],
    ([r,d,c])=>aroundCircle(16,a=>pt(eye(r*cos(a),r*sin(a),d),c)))
  const spiral=t=>.023+t*.108
  rows(Array.from({length:52},(_,i)=>i/51),t=>{
    const a=t*PI*5.4,r=spiral(t)
    return [r,r+.012].map((v,i)=>pt(eye(v*cos(a),v*sin(a),.045-v*v*1.8),i?ink:film(Math.floor(t*19))))
  },false)
  oval(eye,.051,.057,.052,ink,13,teal)
  oval(eye,.032,.037,.055,mint,12,white)
  oval(eye,.013,.022,.057,0x00b7df)
  star(front(...fold(6,.014,1),.7),.075)
  star(front(...fold(3,.18,1),.7),.045)
  star(front(...fold(9,.04,1),.7),.038,cream)

  // Iridescent meridians. Narrow paired lines continue uninterrupted from
  // the root of each drop to the bulb, with a reflected warm horizon below.
  function liquor(x,z,profile,silver=false){
    const hues=silver?[plum,white,sky,slate,black,amber,gold,ink,white,sky,slate,ink]:
      [ink,0x351159,black,0x1c0b3d,violet,ink,black,0x110d22,black,0x804496,ink,black]
    rows(profile,([y,r],i)=>aroundCircle(16,(a,j)=>{
      let c=[ink,amber,black,ink,ink,plum,black,sky,white,ink,violet,black,ink,0xed813e,ink,black][j]
      if(silver&&i>=2)c=hues[(j+Math.floor(i/2))%12]
      if(i===profile.length-2)c=silver||j%3===0?gold:plum
      if(i===profile.length-1)c=white
      return pt([x+r*cos(a),y,z+r*sin(a)],c)
    }))
  }
  function drop(x,y,z,l,r,chrome=false){
    const b=y-l
    liquor(x,z,[[y,r*.87],[y-l*.17,r*.265],[b+1.91*r,r*.19],[b+.98*r,r*.68],
      [b+.33*r,.96*r],[b,r],[b-.57*r,.86*r],[b-.9*r,.44*r],[b-r,.025*r]],chrome)
  }
  drop(3.335,1.69,6.25,.389,.115,true)
  star(front(3.245,1.34,6.184,.65),.063)
  for(const [i,h,r] of [[6,.213,.038],[7,.34,.048],[8,.158,.036],[9,.245,.031]]){
    const [x,y,z]=fold(i,1,1)
    drop(x,y+.036,z,h,r)
  }

  // Oil surface. The outer section vertices stay glued to both steel lips.
  // Leave the original three 0.90 m plates and the casting bench dry.
  const spans=[[2.34,3.845],[4.755,9.445],[10.355,13.145]]
  const swells=[[2.7,2.72,.16],[3.24,3.49,.10],[2.68,5.22,.119],[2.998,5.79,.123],[2.68,6.37,.107],
    [2.608,8.87,.099],[2.97,10.78,.166],[2.66,11.65,.113],[3.06,12.32,.175],[2.62,12.91,.098]]
  function depth(x,z){
    let y=.434
    for(const [a,b,h] of swells)y+=h*Math.exp(-18*(x-a)**2-10*(z-b)**2)
    return y
  }
  const edge=[0,.025,.08,.14,.167,.19,.255,.34,.38,.42,.49,.52,.55,.66,.69,.705,.78,.87,.925,.97,1]
  for(const [start,end] of spans){
    const n=Math.ceil((end-start)*10)
    rows(Array.from({length:n+1},(_,i)=>start+(end-start)*i/n),(z,i)=>{
      const palette=[mint,ink,0x2a1757,black,i%5===2?white:0x8134b7,ink,black,0x110c24,0x251540,
        ink,0x1d1142,film(1+Math.floor(i/4)),0x372561,black,plum,i%7===2?sky:0x554380,black,ink,0x511863,black,violet]
      return edge.map((t,j)=>{
        const x=2.396+1.108*t+Math.sin(t*PI)*(.104*sin(4.7*z+1.65*t)+.056*cos(2.4*z))
        const y=depth(x,z)+.024*sin(12.6*t+z*3)*sin(PI*t)**2
        return pt([x,y,z],palette[j])
      })
    },false)
  }
  // The open throats show a thin dark underflow beneath each steel tread.
  for(const z of [4.3,9.9,13.6])box(2.95,.39,z,1.10,.02,.9,black)
  // Original low waterline beneath the live casting dies at the far end.
  box(2.95,.404,14.60,1.04,.06,1.10,ink)
  function bubble(x,y,z,r,face=0){
    const n=face?20:12
    rows([[0,1],[.4,.93],[.69,.76],[.79,.64],[.91,.437],[.987,.15],[1,0]],([h,w],i)=>aroundCircle(n,(t,j)=>{
      const u=t+.08*i
      let c=[0x7036d9,ink,black,ink,0x140c29,plum,0x2e184e][i]
      if(i===3&&j%6===0)c=violet
      if(i===4&&j%5===0)c=j%2?pink:sky
      if(i===5&&j%4===0)c=white
      if(i===2&&j<n*.35)c=0x883b38
      return pt([x+r*w*cos(u),y+h*r,z+r*w*sin(u)],c)
    }))
    const f=front(x,y,z,.87)
    if(face){
      for(const s of [-1,1]){
        const E=front(...f(s*r*.244,r*.584,r*.774),.87)
        oval(E,.131*r,.144*r,.017,0x34174d)
        oval(E,.08*r,.101*r,.02,mint,8,white)
      }
      if(face>0){
        oval(f,r*.123,r*.169,r*.955,slate)
        oval(f,r*.074,r*.113,r*.97,black)
      }else for(const s of [-1,1])quad(f(0,r*.256,r*.974),f(s*r*.194,r*.363,r*.96),f(s*r*.194,r*.399,r*.955),f(0,r*.31,r*.981),violet,white,plum,ink)
    }
    oval(front(...f(-r*.3,.793*r,.525*r),.895),r*.147,r*.09,.015,white)
  }
  for(const [i,[x,z]] of swells.entries()){
    const r=[.134,.095,.124,.201,.137,.116,.197,.075,.133,.073][i]
    bubble(x,depth(x,z)-.035,z,r,i===3?1:i===6?-1:0)
    bubble(x-.18,depth(x-.18,z+.152)-.018,z+.152,r*.46)
  }
  // Iron returns sit against the existing wall, clear of the Galltank
  // label and the test course. Bright rims pick up the two ceiling lamps.
  for(const z of [3.8,5.38,7.494,8.53,10.45]){
    const f=front(5.832,2.22,z)
    quad(f(-.5,0),f(.5,0),f(.5,1.46),f(-.5,1.46),plum,0x201934,ink,0x292546)
    const path=[[5.716,2.20],[5.716,3.08],[5.576,3.29],[5.39,3.394],[4.91,3.453]]
    for(let i=1;i<path.length;i++){
      const [x,y]=path[i-1],[a,b]=path[i]
      rod([x,y,z],[a,b,z],.105,0x48253e)
      rod([x-.062,y-.049,z-.054],[a-.062,b-.049,z-.054],.036,i===2?rust:0x773252)
    }
  }
  for(const z of [5.5,8,10.5,13]){
    const f=(t,d,h)=>[3.86+d*cos(t),h,z+d*sin(t)]
    rows([[3.69,.167,plum],[3.58,.429,orange],[3.546,.454,amber],[3.511,.448,rust],
      [3.481,.359,gold],[3.422,.271,cream],[3.385,.141,white],[3.38,.005,white]],
      ([y,r,c])=>aroundCircle(12,t=>pt(f(t,r,y),c,.86+.14*cos(t))))
    for(let i=0;i<6;i++){
      const t=i*PI/3
      rod(f(t,.365,3.504),f(t,.264,3.381),.014,0x74312c)
      rod(f(t,.264,3.381),f(t+PI/3,.264,3.381),.013,0x74312c)
    }
    // Claret and indigo compression ribs on the original side mains.
    for(const [x,tint] of [[4.43,0x94153d],[5.41,0x2d328a]]){
      const p=(a,r,q)=>[x+r*cos(a),4.68+r*sin(a),z+q]
      const ribs=[[-.445,.46,plum],[-.401,.473,amber],[-.331,.461,orange],[-.313,.412,plum]]
      for(let j=0;j<4;j++)ribs.push([-.243+.14*j,.445,tint],[-.178+.14*j,.403,ink])
      ribs.push([.311,.449,amber],[.34,.477,orange],[.395,.468,rust])
      rows(ribs,([q,r,c])=>aroundCircle(12,a=>pt(p(a,r,q),c,.65-.35*sin(a))))
    }
  }
  // Black pipettes from the existing overhead main, each at a different
  // stage of separation. Impact ripples follow the local swell.
  const jets=[[3.45,2.9,2.6],[3.45,5,3.1],[3.45,8.1,2.3],[3.3,8.8,0],[3.45,11.4,3.4],[3.45,12.6,2.0]]
  for(const [x,z,h] of jets){
    rows([[4.43,.203,rust],[4.178,.202,orange],[4.157,.244,amber],[4.062,.243,0x8d3719],[4.043,.145,gold],
      [4.02,.136,ink]],([y,r,c])=>aroundCircle(12,a=>pt([x+r*cos(a),y,z+r*sin(a)],c,.64+.36*cos(a-4))))
    if(h){
      drop(x,4.04,z,4.04-h,.105)
      const b=h-.55-.15*sin(z)
      liquor(x,z,[[b+.118,.002],[b+.059,.035],[b,.052],[b-.045,.042],[b-.068,.006]])
    }else liquor(x,z,[[4.04,.128],[3.88,.083],[3.124,.046],[1.54,.036],[.67,.049],[.526,.089],[.45,.18]])
    for(let j=0;j<3;j++){
      const r=.054+j*.064
      rows([r,r+.015],(R,k)=>aroundCircle(18,(a,i)=>{
        const u=x+.92*R*cos(a),t=z+1.23*R*sin(a)
        return pt([Math.min(3.5,u),depth(u,t)+.016+.017*(1-k),t],k?ink:i%4===0?white:[violet,sky,pink][j])
      }))
    }
    bubble(3.49,.43,z,.055)
  }
  // Porthole castings on both banks. Small lenses have a bright lower
  // caustic and a chain of bubbles running up the inside of the glass.
  for(const s of [-1,1])for(const [start,end] of spans){
    const count=Math.round((end-start)/.77)
    for(let i=0;i<count;i++){
      const w=(end-start)/count/2,z=start+(2*i+1)*w
      const f=front(2.95+s*.649,.21,z,s>0?PI:0)
      panel(f,w-.012,.18,.023,.056,0x243961,steel,sea)
      const lamp=i%4===2
      panel((u,v,d)=>f(u,v,d+.027),w-.089,.125,.015,.035,ink,sky,lamp?amber:0x00efd1)
      if(lamp){
        oval(f,.158,.103,.048,amber,10,cream)
        for(const u of [-.119,0,.119])box(...f(u,0,.058),.013,.24,.022,ink)
        box(...f(0,0,.059),.014,.018,w*1.71,plum)
      }else{
        for(let k=0;k<7;k++){
          const u=(k-3)*.072,v=-.035+.061*sin(k*4+i),r=.014+.027*sin(i+k)**2
          oval((a,b,d)=>f(a+u,b+v,d),r,r,.05,mint,7,teal)
          oval((a,b,d)=>f(a+u-.25*r,b+v+.56*r,d),.31*r,.25*r,.052,white,5)
        }
        for(const a of [-.17,.02])quad(f(a,-.086,.054),f(a+.026,-.086,.054),f(a+.14,.086,.054),f(a+.107,.086,.054),teal,mint,white,teal)
      }
      for(const a of [-1,1]){
        ball(...f(a*(w-.056),a*.11,.03),.019,.027,.026,amber)
        quad(f(a*.124,.156,.03),f(a*.209,.155,.03),f(a*.169,.137,.03),f(a*.151,.148,.03),gold,orange,rust,rust)
      }
    }
  }
  // Bolt-on hinge leaves, safety arrows and tread diamonds over the
  // original continuous plates. Flush relief never exceeds 18 mm.
  for(const z of [4.3,9.9,13.6]){
    for(const s of [-1,1]){
      box(2.95,.463,z+s*.409,1.79,.013,.06,amber)
      for(const x of [2.34,3.56]){
        rod([x,.451,z+s*.323],[x,.451,z+s*.14],.035,0xcb6330)
        rod([x,.451,z+s*.278],[x,.451,z+s*.228],.037,gold)
      }
      const p=(u,v)=>[2.95+s*u,.466,z+v]
      for(const side of [-1,1])quad(p(.153,.16*side),p(.268,0),p(.384,0),p(.252,.16*side),gold,amber,gold,gold)
      for(let i=0;i<6;i++)for(const v of [-.268,.268]){
        const x=i*.142+.065
        quad(p(x-.042,v),p(x-.009,v-.019),p(x+.042,v),p(x+.009,v+.019),slate,sky,steel,ink)
      }
    }
  }
  // An articulated pressure dial puts the little scout under the tear.
  const scout=front(3.433,.634,6.188,.599)
  for(const [y,w,c] of [[.468,.154,rust],[.546,.136,sea],[.609,.163,slate],[.635,.155,amber]])
    rod([3.433,y-.063,6.188],[3.433,y,6.188],w,c)
  for(const s of [-1,1]){
    ball(...scout(.065*s,.047,.022),.056,.046,.061,violet)
    rod(scout(.062*s,.054),scout(.04*s,.151),.019,gold)
    rod(scout(.062*s,.19),scout(.13*s,.239+.079*s),.018,gold)
    rod(scout(.03*s,.293),scout(.067*s,.355),.014,amber)
    ball(...scout(.067*s,.355),.029,.029,.029,lime)
  }
  ctx.put('round',...L(...scout(0,.212)),.115,.121,.112,gold,0,0,0,true)
  for(const s of [-1,1]){
    oval((u,v,d)=>scout(u+.042*s,v+.25,d),.022,.026,.105,ink)
    ball(...scout(.042*s,.26,.107),.009,.009,.01,white)
  }
  oval((u,v,d)=>scout(u,v+.19,d),.026,.025,.117,plum)
  rod(scout(.126,.276),scout(.19,.445),.032,sky)
  rod(scout(.126,.276),scout(.159,.366),.034,indigo)
  rod(scout(.18,.425),scout(.19,.445),.044,cream)
  rod([3.46,.42,6.462],[3.46,.719,6.462],.053,rust)
  const valve=aroundCircle(10,t=>[3.46+.112*cos(t),.726,6.462+.112*sin(t)])
  valve.forEach((p,i)=>rod(p,valve[(i+1)%10],.015,orange))
  rod(valve[0],valve[5],.018,gold)

  // Low jelly bodies. Apricot kick at the feet, reflected stripe at the
  // shoulder, narrow pools of white on the crown, no transparency passes.
  const gels=[[0xc40769,0xff269f,0xff8ce8],[0x006452,0x00d598,0xa4ffd3],[0xb94712,0xff9814,0xffec83]]
  function explorer(x,y,z,id){
    const k=id%3,[shade,c,lit]=gels[k]
    const f=front(x,y,z,.27+.36*sin(id*1.19))
    const w=[.174,.152,.142][k],h=[.326,.36,.396][k],a=(u,v,d)=>f(u*w,v*h,d*w)
    const bead=(u,v,d,r,m)=>ball(...f(u,v,d),r,r,r,m)
    const bar=(p,q,r,m)=>rod(f(...p),f(...q),r,m)
    const dot=(u,v,d,w,h,c,b=c)=>oval((p,q,r)=>f(u+p,v+q,r),w,h,d,c,9,b)
    rows([[.08,.45,gold],[.17,.828,c],[.42,1,shade],[.63,.981,c],[.827,.78,c],[.96,.454,lit],[1,.01,c]],
      ([v,r,t],i)=>aroundCircle(12,(b,j)=>pt(a(r*cos(b),v,r*sin(b)),i===4&&j===4?white:t,.86+.14*cos(b))))
    for(const s of [-1,1]){
      const u=w*.636*s
      ball(...f(u,.038,.065),.079,.044,.066,c)
      ball(...f(u,.022,.074),.072,.021,.068,lit)
      ball(...f(u,.066,.099),.033,.013,.028,white)
      if(id!==5){
        const top=h+.053+(id%2?s*.012:0)
        bar([s*.057,h-.027,0],[s*.091,top,.007],.018,c)
        bead(.091*s,top,.007,.04,c)
        bead(.091*s-.009,top+.012,.026,.017,lit)
        bead(.091*s-.013,top+.018,.036,.009,white)
      }
      const reach=id%3===0&&s<0?.186:.142,up=.14+.049*sin(id*2+s)
      bar([s*.113,.114,0],[s*reach,up,.08],.029,c)
      bead(reach*s,up,.08,.041,c)
    }
    const eyes=id===5?3:2
    for(let j=0;j<eyes;j++){
      const u=(j-(eyes-1)*.5)*(eyes===3?.073:.126), v=h*.659+u*.086,d=w*(.97-1.6*u*u/w)
      dot(u,v,d,.037,.045,ink,plum)
      dot(u,v,d+.004,.027,.038,black)
      dot(u-.01,v+.017,d+.007,.011,.012,white)
      dot(u+.012,v-.017,d+.007,.007,.007,mint)
    }
    const m=h*.387
    dot(0,m,w+.003,id%2?.048:.039,id%2?.044:.022,plum,ink)
    dot(.004,m-.014,w+.005,.024,.011,pink)
    dot(-.048,h*.866,w*.747,.027,.01,white)
    if(id===3){ // Pathfinder, three-footed, with brass spyglass
      ball(...f(0,.037,.119),.071,.04,.068,c)
      bar([-.061,.221,.124],[-.112,.258,.271],.036,amber)
      bar([-.099,.247,.238],[-.132,.275,.309],.053,rust)
      bar([-.12,.262,.289],[-.132,.275,.311],.057,gold)
      bar([-.132,.275,.311],[-.136,.278,.32],.043,teal)
      bead(-.14,.291,.326,.017,white)
      bead(-.11,.20,.2,.047,pink)
    }else if(id===4){ // Swimming ring and fin
      rows(aroundCircle(15,a=>a).concat(tau),t=>aroundCircle(6,a=>pt(f((.17+.041*cos(a))*cos(t),.121+.045*sin(a),(.17+.041*cos(a))*sin(t)),cos(5*t)>.62?cream:sin(a)>.3?0xff8461:0xff3040)))
      for(const s of [-1,1])quad(f(.09,.067,.089),f(.182,.025,.15),f(.221,.085+.034*s,.17),f(.156,.091,.118),orange,gold,cream,amber)
    }else if(id===5){ // Triple-eyed pilot with a chrome ladle
      for(let i=-2;i<=2;i++)bead(.021*i,h+.037-.009*i*i,.052*i,.044-.004*i*i,i%2?sky:0x0065ec)
      for(const s of [-1,1]){
        bar([-.125,.25+s*.069,.134],[.125,.272+s*.069,.134],.012,gold)
        bar([s*.122,.193,.134],[s*.122,.326,.134],.015,orange)
      }
      bar([.115,.108,.091],[.203,.251,.146],.012,steel)
      dot(.202,.249,.156,.042,.045,white,slate)
      dot(.205,.257,.158,.034,.031,plum,sky)
    }else if(id===0){ // The atlas has two leaves and a dotted trail
      for(const s of [-1,1]){
        quad(f(0,.048,.229),f(.13*s,.082,.184),f(.13*s,.213,.184),f(0,.18,.229),gold,cream,cream,amber)
        for(let j=1;j<5;j++)bead(s*.026*j,.119+.027*sin(j*2+s),.237-.009*j,.011,j===3?pink:teal)
      }
    }else if(id===1){ // Snorkel
      bar([.147,.164,.038],[.164,.387,.097],.02,violet)
      bar([.164,.387,.097],[.114,.41,.11],.02,white)
      for(const s of [-1,1])bar([-.126,.23+s*.058,.153],[.126,.23+s*.058,.153],.014,sky)
    }else if(id===2){ // Track lamp
      dot(.017,.341,.121,.064,.06,rust)
      dot(.017,.341,.125,.05,.049,amber,white)
      bar([-.125,.301,.09],[.125,.315,.09],.017,indigo)
    }else if(id===6){
      for(const s of [-1,1]){
        bead(.15*s,.214,0,.067,slate)
        bead(.16*s,.22,.034,.052,sky)
        bar([s*.157,.219,0],[s*.103,.348,0],.014,indigo)
      }
      bar([-.108,.34,0],[.108,.34,0],.014,steel)
    }else if(id===7){
      for(const s of [-1,1]){
        const f0=(t,r=.064)=>f(.063*s+r*cos(t),.239+r*.88*sin(t),.149)
        for(let i=0;i<9;i++)rod(f0(i*tau/9),f0((i+1)*tau/9),.009,gold)
      }
    }else if(id===8){
      bar([0,.354,0],[0,.375,0],.207,amber)
      bar([0,.376,0],[0,.432,0],.134,orange)
      bar([0,.382,0],[0,.405,0],.143,indigo)
    }else{
      bead(-.124,.138,-.08,.09,violet)
      bar([-.128,.129,0],[-.063,.054,.113],.021,sky)
      for(const s of [-1,1])bead(.066*s,.062,.126,.032,mint)
    }
  }
  // The two formed trays retain their original lower pitches at the south
  // end. The other ten nests sit under a warm valance on the same shelves.
  for(const [b,z] of [5.02,6.59].entries()){
    box(5.683,1.134,z,.17,2.27,1.56,plum)
    box(5.423,.42,z,.76,.84,1.56,rust)
    box(5.38,.006,z,.82,.01,1.6,black)
    for(const [row,y] of [.84,1.49,2.18].entries()){
      box(5.382,y,z,.754,.093,1.56,rust)
      box(5.382,y+.041,z,.74,.011,1.53,0xe36338)
      panel(front(4.999,y,z),.775,.069,.024,.034,0x92304b,orange,orange)
      for(let j=0;j<3;j++){
        const t=z+(1-j)*.471
        box(4.966,y-.016,t,.027,.07,.326,plum)
        box(4.951,y-.01,t,.012,.044,.276,amber)
        box(4.944,y-.009,t,.006,.026,.247,cream)
        if(row===2)continue
        const f=front(5.525,y+.336,t)
        quad(f(-.231,-.27),f(.231,-.27),f(.231,.278),f(-.231,.278),0xba4222,0x702036,black,plum)
        if(!b&&!row&&j>0){
          box(5.33,y+.127,t,.45,.159,.46,0xfbaf23)
          box(5.33,y+.211,t,.38,.016,.39,0x985524)
          box(5.33,y+.145,t,.40,.13,.026,0xe09618)
          continue
        }
        const socket=[5.262,y+.05,t]
        rod(socket,[5.262,y+.061,t],.217,gold)
        rod([5.262,y+.062,t],[5.262,y+.068,t],.189,plum)
        explorer(5.251,y+.068,t,row?3*b+j:b?6+j:9)
      }
    }
    for(const s of [-1,1]){
      box(5.396,1.503,z+s*.756,.77,1.414,.053,0xc34b40)
      panel(front(4.99,1.524,z+s*.75),.044,.664,.04,.017,0xa42a38,amber,orange)
      for(const v of [.94,1.425,1.587,2.091])ball(4.938,v,z+s*.75,.014,.023,.023,gold)
    }
    // Six small pickup hatches, each with a colour-matched gel in its
    // own illuminated package, and a raised smiling lock under the handle.
    for(let i=0;i<3;i++){
      const t=z+(1-i)*.489,[dark,c,light]=gels[i]
      const f=front(4.996,.411,t)
      panel(f,.238,.357,.026,.043,0x762239,orange,rust)
      panel(front(4.958,.609,t),.194,.151,.031,.036,amber,cream,plum)
      const mote=(u,v,w,h,e,A,B=A)=>oval((x,y,d)=>f(x+u,y+v,d),w,h,e,A,9,B)
      mote(0,.177,.109,.103,.079,c,dark)
      for(const s of [-1,1]){
        mote(.069*s,.276,.025,.028,.081,c,light)
        mote(.041*s,.195,.019,.028,.082,black)
        mote(.041*s-.005,.205,.006,.008,.084,white)
        mote(.047*s,-.209,.016,.021,.049,plum)
        mote(.078*s,-.168,.025,.022,.049,gold)
      }
      mote(0,.135,.028,.019,.083,plum)
      quad(f(-.138,.088,.087),f(-.11,.088,.087),f(.027,.303,.087),f(.017,.303,.087),dark,light,white,c)
      mote(0,-.222,.105,.076,.042,amber,orange)
      mote(0,-.248,.044,.015,.049,rust)
      box(4.932,.391,t,.083,.049,.291,ink)
      box(4.888,.406,t,.031,.042,.241,gold)
      box(4.868,.416,t,.012,.014,.21,cream)
      box(4.929,.624,t-.165,.024,.094,.037,ink)
      ball(4.919,.53,t-.167,.017,.024,.023,amber)
    }
  }
  // Raised enamel sunset and actual chrome clasp; the lettering borrows
  // the cream-and-teal dip of the tin. Leave the S3 drop medallion clear.
  const sign=front(5.13,2.644,6.429)
  for(const z of [5.564,7.262])box(5.286,2.45,z,.364,.521,.064,slate)
  panel(sign,1.058,.335,.082,.128,0x793225,steel,plum)
  panel(front(5.035,2.644,6.429),.988,.281,.035,.102,0x37192b,0x20233b,black)
  for(const u of [-.971,.971])ball(...sign(u,0,.145),.023,.034,.034,amber)
  const mark=plateMat('nightsilk-shop',768,192,(a,w)=>{
    a.textAlign='center';a.textBaseline='alphabetic';a.lineJoin='round'
    a.font='italic 1000 117px '+SERIF
    const word=TIN_WORDS.join(''),scale=696/a.measureText(word).width
    a.translate(w/2,0);a.scale(scale,1)
    for(const [y,c,r] of [[143,'#01020d',14],[138,'#005664',10],[132,'#1bbdb8',7],[129,'#fff6c0',4]]){
      a.strokeStyle=a.fillStyle=c;a.lineWidth=r
      a.strokeText(word,0,y);a.fillText(word,0,y)
    }
    const g=a.createLinearGradient(0,69,0,133)
    g.addColorStop(0,'#fffef9');g.addColorStop(.4,'#ffe7a5');g.addColorStop(.67,'#9effd3');g.addColorStop(1,'#00c794')
    a.fillStyle=g;a.fillText(word,0,129)
    for(let i=0;i<word.length;i++){
      const px=a.measureText(word.slice(0,i)).width-a.measureText(word).width*.5+.21*a.measureText(word[i]).width
      const len=13+13*sin(i*2.14)**2
      drip(a,px,131,len,7,'#009c81');drip(a,px-1,130,len,3,'#37f6c7')
    }
  })
  const letters=new T.Mesh(new T.PlaneGeometry(1.912,.485),mark)
  letters.position.copy(V(...L(...sign(0,-.01,.14))));letters.rotation.y=-PI/2;group.add(letters)
  oval((u,v,d)=>sign(u,v+.239,d),.218,.173,.101,orange,20,amber)
  oval((u,v,d)=>sign(u,v+.217,d),.348,.025,.142,pink,18,orange)
  for(const s of [-1,1]){
    const p=[[0,-.231],[.061,-.337],[.063,-.393],[.032,-.423],[0,-.426]].map(([u,v])=>sign(u*s,v,.156))
    for(let i=1;i<p.length;i++)rod(p[i-1],p[i],.018,i===1?steel:i===2?white:sky)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(idx)
  const display=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
  display.name='Nightsilk • gel, portholes and enamel'
  group.add(display)
}
