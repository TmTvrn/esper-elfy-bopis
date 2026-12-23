// The Mondomold casting island on the west wall of the Goo Sluice outfall room: a live pour over the trough, the operator,
// the Mutation Station shelves and lamps. u runs south along the trough, v west toward the viewer.
import * as T from 'three'
import {V,cos,sin} from '../../core/scene-context.mjs'
import {aroundCircle} from '../../core/lists.mjs'
import {PI} from '../../core/math.mjs'
import {mondoWord,rng} from '../../style/product-lettering.mjs'
import {displayGroup,frame} from '../../props/product-display.mjs'
export function buildMondomoldIsland(){
  const base=frame(-31.07,0,34.3,PI), tau=PI*2, rand=rng(6207)
  const ink=0x130d2c,black=0x080518,obsidian=0x050310,petrol=0x174470,grape=0x5d3b85,plumHi=0x7a3eb5,slate=0x64789c,
    teal=0x15a8b2,mint=0x5effec,cyan=0x28f6ff,emerald=0x16e896,blue=0x1488ff,ice=0xdcfcff,silver=0xb2c8e4,cream=0xfff0c4,
    orange=0xff7f1e,amber=0xff9c24,honey=0xffd22c,gold=0xffb828,brass=0xde9824,brassLo=0x824c14,peach=0xffb46c,
    coral=0xf54464,pink=0xff1f92,magenta=0xff34cc,lime=0xd8ff1a,violet=0x763cd6,lilac=0xc482ff,orchid=0xe4b8ff,white=0xfffef8
  // Opaque facets share `solid`, translucent lenses/jars share `glass`, and backlit halos/cones share `glow` (+1 draw call).
  const solid={pos:[],rgb:[]},glass={pos:[],rgb:[]},glow={pos:[],rgb:[]},colours=new Map()
  let batch=solid
  const vert=(p,c,k=1)=>{
   if(!colours.has(c))colours.set(c,new T.Color(c))
   const t=colours.get(c)
   batch.pos.push(...p);batch.rgb.push(t.r*k,t.g*k,t.b*k)
  }
  const tri=(a,b,c,A,B=A,C=A,k=1)=>{vert(a,A,k);vert(b,B,k);vert(c,C,k)}
  const quad=(a,b,c,d,A,B=A,C=B,D=A,k=1)=>{tri(a,b,c,A,B,C,k);tri(c,d,a,C,D,A,k)}
  
  const disc=(p,r,c)=>r.forEach((a,i)=>tri(p,a,r[(i+1)%r.length],c))
  const band=(r,s,A,B=A,facets=false)=>r.forEach((a,i)=>{
   const j=(i+1)%r.length,k=facets ? .80+.16*cos((i+.5)*tau/r.length-1.45)+.04*sin(i*4) : 1
   quad(a,r[j],s[j],s[i],A,A,B,B,k)
  })
  const eyePlane=(x,y,z,a=0,b=0)=>(u,h,d=0)=>{
   const l=h*sin(b)+d*cos(b)
   return [x+u*cos(a)+l*sin(a),y+h*cos(b)-d*sin(b),z-u*sin(a)+l*cos(a)]
  }
  const table=(x,y,z)=>(u,h,d=0)=>[x+u,y+d,z-h]
  const oval=(f,w,h,z=0,n=12)=>aroundCircle(n,t=>f(w*cos(t),h*sin(t),z))
  const rect=(f,w,h,z,r)=>[[-w+r,-h],[w-r,-h],[w,-h+r],[w,h-r],[w-r,h],[-w+r,h],[-w,h-r],[-w,-h+r]].map(([u,v])=>f(u,v,z))
  const panel=(f,w,h,z,r,C,K,C2=C)=>{
   const a=rect(f,w,h,0,r),b=rect(f,w,h,z-.006,r),d=rect(f,w-.006,h-.006,z,r)
   band(a,b,K,C,true);band(b,d,C2);disc(f(0,0,z),d,C)
  }
  const lathe=(f,rings,n=12,cover=true)=>{
   let a
   for(const [z,r,h,c] of rings){
    const b=oval(f,r,h,z,n)
    if(a)band(a.pts,b,a.c,c,true)
    else if(cover)disc(f(0,0,z),b,c)
    a={pts:b,c}
   }
   if(cover)disc(f(0,0,rings.at(-1)[0]),a.pts,a.c)
  }
  const egg=(p,x,y,z,C,H=C,K=C,n=8)=>{
   if(n<=5){
    const f=table(...p),rim=oval(f,x,z,0,n)
    for(let i=0;i<n;i++){
     const a=rim[i],b=rim[(i+1)%n]
     tri(f(0,0,y),a,b,H,C,C);tri(f(0,0,-y),a,b,K,C,C)
    }
    return
   }
   const f=table(...p),a=oval(f,x*.83,z*.83,-y*.55,n),b=oval(f,x,z,y*.09,n),d=oval(f,x*.69,z*.69,y*.76,n)
   disc(f(0,0,-y),a,K);band(a,b,K,C,true);band(b,d,C,H,true);disc(f(0,0,y),d,H)
  }
  // Parallel-transported polygon sections for tapered fingers, flexible pipes, curls and resin.
  const sweep=(pts,n=7,twist=0,paint=null)=>{
   const path=pts.map(p=>new T.Vector3(...p.slice(0,3)))
   let prev,axis
   path.forEach((p,i)=>{
    const dir=path[Math.min(path.length-1,i+1)].clone().sub(path[Math.max(0,i-1)]).normalize()
    axis??=Math.abs(dir.z)>.85?new T.Vector3(1,0,0):new T.Vector3(0,0,1)
    axis.addScaledVector(dir,-axis.dot(dir)).normalize()
    const cross=new T.Vector3().crossVectors(dir,axis),r=pts[i][3],C=pts[i][4]
    const next=aroundCircle(n,t=>p.clone().addScaledVector(axis,r*cos(t+i*twist)).addScaledVector(cross,r*sin(t+i*twist)).toArray())
    if(!prev||i===path.length-1)disc(p.toArray(),next,C)
    if(prev){
     if(paint)prev.forEach((a,k)=>{
      const j=(k+1)%n,[A,B]=paint(k,i)
      quad(a,prev[j],next[j],next[k],A,B,B,A)
     })
     else band(prev,next,pts[i-1][4],C,true)
    }
    prev=next
   })
  }
  const rod=(a,b,r,C,H=C,r2=r,n=6)=>sweep([[...a,r,C],[...b,r2,H]],n)
  const coil=(f,r,w,C,z=0,turns=1.48)=>{
   sweep(Array.from({length:19},(_,i)=>{
    const t=i/18,a=turns*t*tau-PI/2,R=r*(1-.87*t)
    return [...f(R*cos(a),R*sin(a),z+t*w*.6),i===18?w*.78:w,C]
   }),5)
  }
  const candy=[[lime,0xf2ff8a],[pink,0xff9ad6],[cyan,ice]]
  const resin=(pts,twist=.55)=>sweep(pts,9,twist,k=>{
   const [A,B]=candy[Math.floor(k/3)]
   return k%3===0?[B,A]:k%3===1?[A,A]:[A,B]
  })

  // ---- 1. CHUNKY BEVELED STEEL-VIOLET INDUSTRIAL PLINTH (12 existing sump faces, exact footprint) ---------------------
  const top=table(0,0,0), bezel=1.7*cos(PI/12)
  for(let i=0;i<12;i++){
   const a=(i+.5)*PI/6,side=eyePlane((bezel+.004)*sin(a),.204,(bezel+.004)*cos(a),a)
   const deck=(u,v,y)=>side(u,y-.204,v-bezel-.004)
   const light=[0x7d4b96,0x9d447c,0x524584,0x3c6f92][i%4]
   const midCol=[0x462a68,0x5c2b6e,0x342a5e,0x274c6b][i%4]
   // Beveled armored side wall with rich violet-indigo to steel-magenta gradient
   quad(side(-.424,-.182),side(.424,-.182),side(.424,.178),side(-.424,.178),ink,midCol,light,grape)
   // Upper & lower chunky beveled steel trim rails + glowing electric-cyan floor-grate under-lip
   quad(side(-.420,-.164,.006),side(.420,-.164,.006),side(.420,-.134,.006),side(-.420,-.134,.006),cyan,teal,mint,cyan)
   quad(side(-.420,.144,.006),side(.420,.144,.006),side(.420,.174,.006),side(-.420,.174,.006),slate,silver,cream,slate)
   // Chamfered top deck plates catching warm amber & cool cyan bounce
   const outer=bezel+.004
   quad(deck(-.424,outer,.382),deck(.424,outer,.382),deck(.270,1,.384),deck(-.270,1,.384),light,i%2?slate:petrol,grape,plumHi)
   // Gleaming corner brass hex bolts & glowing status pips
   for(const s of [-1,1]){
    const q=side(s*.352,.112,.008)
    egg(side(s*.352,.112,.003),.030,.030,.010,slate,silver,ink,6)
    egg(q,.022,.022,.022,brass,cream,brassLo,6)
    egg(side(s*.352,-.098,.006),.018,.018,.016,brass,honey,brassLo,6)
   }
   // Mottled industrial paint flecks (mango-amber, magenta, cyan-steel)
   for(let j=0;j<9;j++){
    const x=rand()*.74-.37,y=rand()*.26-.13
    tri(side(x,y,.005),side(x+.009,y+.016,.005),side(x+.015+rand()*.028,y+.004,.005),[orange,magenta,slate][j%3])
   }
   if(i===1){
    // Hero front face directly toward camera: BRIGHT torn-cream 'Mondomold' plaque + vivid teal spiral mold & pink coil
    const p=side(-.055,.006,.026)
    const plaque=eyePlane(...p,a)
    panel(plaque,.356,.116,.012,.028,0x341650,ink,plumHi)
    panel(eyePlane(...side(-.055,.006,.035),a),.334,.100,.014,.024,cream,peach,white)
    for(let j=0;j<24;j++){
     const x=rand()*.60-.3,s=j%2?-1:1
     tri(plaque(x,s*.098,.024),plaque(x+.014,s*(.082-rand()*.012),.024),plaque(x+.028,s*.104,.024),j%3?white:cream)
    }
    frame(...base.at(...side(-.055,.008,.054)),PI+a).plate('mondoword',760,170,mondoWord,0,0,0,.65,.19)
    // Teal spiral stamp + plump hot-pink extruded clay coil curling beneath the plaque
    const stamp=eyePlane(...side(.336,.016,.026),a)
    lathe(stamp,[[0,.098,.098,ink],[.022,.098,.098,teal],[.034,.090,.090,mint],[.040,.080,.080,0x065c6b]])
    coil(stamp,.070,.019,cyan,.044)
    sweep([[...stamp(0,-.072,.044),.023,teal],[...stamp(-.062,-.082,.050),.025,pink],[...stamp(-.096,-.066,.060),.025,magenta],[...stamp(-.154,-.100,.072),.023,pink],[...stamp(-.142,-.138,.076),.017,coral]])
   }else if(i===0){
    // Front-left face: 3 vivid glowing translucent resin cartridges (hot-pink, neon-lime, electric-cyan) + chrome caps & brass pips
    panel(side,.354,.152,.014,.034,0x221442,ink,silver)
    const vialCols=[[pink,magenta,0xffa6de],[lime,emerald,0xf6ff98],[cyan,blue,ice]]
    for(const k of [-1,0,1]){
     const point=(y,d=.016)=>side(k*.164,y,d)
     const [A,B,H]=vialCols[k+1]
     const pot=(x,h,y)=>side(k*.164+x,y,.014-.65*h)
     lathe(pot,[[-.134,.068,.068,slate],[-.104,.078,.078,silver],[-.088,.066,.066,A],[.084,.066,.066,B],[.098,.078,.078,silver],[.134,.068,.068,white]],10)
     for(let j=0;j<2;j++){
      const arc=t=>pot(.068*cos(t),.068*sin(t),-.086+.082*j+.075*t/PI)
      for(let s=0;s<7;s++){
       const m=arc(-s*PI/7),n=arc(-(s+1)*PI/7)
       m[1]+=.074;n[1]+=.074
       quad(m,n,[n[0],n[1]+.022,n[2]],[m[0],m[1]+.022,m[2]],H,A,white,H)
      }
     }
     rod(point(-.076,.062),point(.082,.062),.008,white,ice,.005,4)
     egg(point(.148,.024),.014,.014,.014,k===0?lime:k<0?pink:cyan,white,brass,5)
    }
   }else if(i!==2){
    // Side industrial diagnostic vents & glowing amber/emerald status pips
    for(let j=-2;j<=2;j++)quad(side(j*.115-.038,-.055,.007),side(j*.115+.017,-.055,.007),side(j*.115+.039,.055,.007),side(j*.115-.017,.055,.007),ink,petrol,j===0?emerald:cyan,teal)
    for(const sx of [-.24,0,.24])egg(side(sx,.112,.010),.014,.014,.012,sx===0?lime:amber,white,brassLo,5)
   }
  }

  // ---- 2. GLEAMING TURQUOISE ROTARY LIVE POUR COLLAR + BACKLIT TEAL-LIME RING + COOLANT COILS -------------------------
  // Seated flush over the near sump (r 0.78..1.14, y 0.38..0.58)
  const ring=(r,h,n=36)=>oval(top,r,r,h,n)
  band(ring(.76,.442),ring(.84,.462),lime,cyan)
  band(ring(.835,.462),ring(.848,.530),teal,mint,true)
  band(ring(.848,.530),ring(.874,.552),white,cyan,true)
  band(ring(.874,.552),ring(1.045,.552),petrol,silver,true)
  // Glowing emerald-to-cyan braided coolant coil wrapped cleanly around the outer base collar groove
  {
   const coilPts=Array.from({length:37},(_,i)=>{
    const a=i*tau/36
    return [1.072*sin(a),.408+.010*sin(a*6),1.072*cos(a),.024,i%3===0?emerald:i%3===1?cyan:mint]
   })
   sweep(coilPts,6)
   for(let i=0;i<12;i++){
    const a=i*PI/6
    egg([1.084*sin(a),.412,1.084*cos(a)],.028,.026,.028,brass,cream,brassLo,6)
   }
  }
  for(let i=0;i<16;i++){
   const a=i*PI/8,point=(t,r,y)=>[r*sin(a+t),y,r*cos(a+t)]
   const enamel=i%2===0?0x1ed4c8:0x149eb0
   const hiTop=i%2===0?mint:ice
   for(let j=0;j<3;j++){
    const t=-.188+j*.125,u=t+.125
    quad(point(t,1.046,.390),point(u,1.046,.390),point(u,1.046,.536),point(t,1.046,.536),petrol,teal,enamel,mint)
    quad(point(t,1.046,.536),point(u,1.046,.536),point(u,1.024,.572),point(t,1.024,.572),enamel,mint,hiTop,enamel)
    quad(point(t,1.024,.572),point(u,1.024,.572),point(u,.874,.572),point(t,.874,.572),hiTop,enamel,silver,i%2?cyan:cream)
    quad(point(t,.874,.572),point(u,.874,.572),point(u,.864,.536),point(t,.864,.536),ice,white,cyan,teal)
    // Bright illuminated amber-gold indicator slots
    if(i%2===0)quad(point(t+.014,1.052,.444),point(u-.014,1.052,.444),point(u-.014,1.052,.506),point(t+.014,1.052,.506),orange,honey,white,cream)
   }
   // Brass perimeter rivets + glowing cyan/lime status pips on the collar crown
   egg(point(.125,.952,.574),.028,.020,.028,gold,cream,brassLo,6)
   if(i%2===1)egg(point(0,.952,.576),.016,.014,.016,i%4===1?lime:cyan,white,emerald,5)
   // Four chunky knurled tangerine-orange & brass grip knobs on dark rubber isolators
   if(i%4===1){
    const f=table(...point(0,1.122,.384))
    lathe(f,[[0,.145,.145,ink],[.028,.138,.138,silver],[.054,.114,.114,black],[.108,.110,.110,plumHi],[.122,.078,.078,ink],[.132,.098,.098,orange],[.214,.100,.100,amber],[.232,.080,.080,honey]],10)
    for(let j=0;j<8;j++){
     const t=j*PI/4
     rod(f(.098*cos(t),.098*sin(t),.138),f(.098*cos(t),.098*sin(t),.214),.013,coral,cream,.011,4)
    }
    egg(f(0,0,.235),.048,.012,.048,honey,white,orange,6)
   }
  }

  // ---- 3. Mondomold pressure crest and chrome pour ----
  // The crest and mirrored drop sit in the existing circular Nightsilk well.
  {
   // Luminous backlit concentric pool surface & specular ripple crests (separates black wave cleanly from dark pool)
   const poolRing=(r,y,n=28)=>oval(top,r,r,y,n)
   band(poolRing(.45,.450),poolRing(.60,.458),obsidian,violet)
   band(poolRing(.60,.458),poolRing(.73,.466),0x160f35,cyan)
   band(poolRing(.73,.466),poolRing(.785,.472),emerald,lime)
   for(let i=0;i<4;i++){
    const t=i*1.62+.2,r=.47+i*.078
    const at=(a,k)=>[r*sin(a),.464+k,r*cos(a)]
    const rimC=[cyan,lime,magenta,white][i]
    for(let j=0;j<10;j++){
     const a=t+j*.19,b=a+.19
     const tip=at(b,.030*sin(PI*(j+1)/10))
     if(j<9)tri(at(a,0),at(b,0),tip,obsidian,ink,rimC)
     if(j>0)tri(at(a,0),tip,at(a,.030*sin(PI*j/10)),ink,rimC,white)
    }
   }
   // Sections follow the rising piston of resin, then turn over toward the
   // casting desk. Bake the smooth union of pressure bulges into this batch.
   const profiles=[
    [.43,.02,.46,0],[.59,.06,.418,-.14],[.84,.11,.392,-.12],
    [1.08,.08,.362,.13],[1.31,.014,.346,.38],[1.52,-.109,.305,.59],
    [1.71,-.252,.27,.84],[1.813,-.4,.253,1.24],[1.821,-.517,.21,1.76],
    [1.73,-.588,.184,2.48],[1.55,-.533,.154,3.42],[1.393,-.452,.076,3.4]
   ]
   // Each pressure pocket has an angular and longitudinal footprint.
   const pockets=[[.6,1,.12,.67,1.4],[-1.25,2,.17,.47,1.52],[1.35,3,.164,.53,1.16],
     [-.34,4,.138,.56,1.13],[-1.68,5,.143,.53,1.43],[1.23,6,.113,.54,1.23],
     [.33,7,.08,.61,1.1],[-1.14,8,.07,.51,1.13]]
   const N=28
   let prior
   for(let j=0;j<=2*(profiles.length-1);j++){
    const t=j/2,i=Math.floor(t)
    const [y,z,r,tilt]=profiles[i].map((a,k)=>j%2?(a+profiles[i+1][k])*.5:a)
    const ring=aroundCircle(N,a=>{
     let radius=r
     for(const [u,v,h,w,d] of pockets){
      const q=2*(1-cos(a-u))/(w*w)+((t-v)/d)**2
      if(q<4) radius+=h*(1-q*.25)**4
     }
     const front=radius*cos(a)
     return [radius*sin(a),y+front*sin(tilt),z+front*cos(tilt)]
    })
    if(prior)for(let k=0;k<N;k++){
     const n=(k+1)%N
     // Long steel reflections separated by broad black planes, amber
     // reflections from the inspection lamps near the turning crest.
     const gloss=(p,v)=>{
      const a=p*tau/N+.21*sin(v*.78+p*.18)
      if(cos(a-.59)>.992)return v>5?cream:ice
      if(cos(a-.59)>.94)return v>5?brassLo:petrol
      if(cos(a+1.03)>.982)return v>6?amber:silver
      if(cos(a-2.44)>.98)return slate
      return cos(a*3+.45*v)>.53?0x142032:obsidian
     }
     quad(prior[k],prior[n],ring[n],ring[k],gloss(k,t-.5),gloss(n,t-.5),gloss(n,t),gloss(k,t))
    }
    prior=ring
   }
   disc([0,1.33,-.452],prior,obsidian)
   // Cast-iron pressure flange keyed to the pool centre, with amber dogs.
   lathe(top,[[.45,.683,.683,ink],[.54,.683,.683,slate],[.59,.635,.635,black],
     [.61,.611,.611,silver],[.61,.541,.541,ink]],24,false)
   for(let j=0;j<12;j++){
    const a=j*tau/12
    lathe(table(.591*cos(a),.608,.591*sin(a)),[[0,.041,.041,black],[.027,.036,.036,j%3?slate:orange],[.034,.029,.029,j%3?silver:honey]],6)
   }
   // Mirrored obsidian hanging teardrop.
   sweep([[0,1.40,-.452,.072,obsidian],[0,1.30,-.450,.052,violet],[0,1.21,-.450,.064,cyan],[0,1.16,-.450,.086,obsidian]],8)
   const dropF=table(0,.98,-.45)
   const dropProf=[[-.25,.012,obsidian],[-.20,.088,0x120b2e],[-.11,.146,obsidian],[.00,.156,0x160e38],[.10,.134,obsidian],[.18,.082,violet],[.24,.044,cyan]]
   let dPrev
   for(const [dy,dr,dc] of dropProf){
    const dNext=oval(dropF,dr,dr,dy,10)
    if(dPrev){
     dPrev.forEach((p,k)=>{
      const j=(k+1)%10
      const A=k===0||k===9?cyan:k===1?white:k===2?ice:k===5?magenta:dc
      const B=k===0||k===9?white:k===1?cream:k===4?violet:dc
      quad(p,dPrev[j],dNext[j],dNext[k],A,B,B,A)
     })
    }else disc(dropF(0,0,-.26),dNext,obsidian)
    dPrev=dNext
   }
   // Hot cream-white specular crescent glint on teardrop belly
   quad([.06,1.06,-.31],[.11,1.08,-.33],[.12,.98,-.32],[.07,.95,-.30],white,ice,cream,cyan)
   // Rising black beads carry the same steel and amber reflections as the crest
   const droplets=[
    [.46,.62,.42,.038,cyan,white],[-.44,.70,.48,.042,lime,white],[.38,.94,.46,.032,magenta,orchid],
    [-.36,1.16,.44,.028,cyan,ice],[.54,.78,-.16,.040,lime,cream],[.44,1.12,-.32,.034,violet,white],
    [-.52,.66,-.28,.036,pink,white],[.28,1.42,.26,.026,ice,white],[-.24,1.54,-.12,.030,cyan,mint],
    [.58,.58,.12,.044,emerald,lime],[.24,.74,-.56,.036,magenta,pink],[-.18,.86,-.58,.032,cyan,white],
    [.18,1.76,-.24,.024,white,ice],[.32,1.26,-.52,.028,lime,white]
   ]
   for(const [dx,dy,dz,dr,dc] of droplets){
    egg([dx,dy,dz],dr,dr*1.45,dr,obsidian,dc===lime?amber:ice,black,6)
   }
   // Additive backlit teal-and-lime pool halo & soft vertical rim-aura behind the black crest (makes crest POP off dark wall!)
   batch=glow
   const gRing=(r,y,n=28)=>oval(top,r,r,y,n)
   band(gRing(.54,.468),gRing(.84,.480),emerald,cyan)
   band(gRing(.84,.480),gRing(1.06,.476),lime,0x000000)
   // Vertical backlit silhouette separation curtain sitting behind the crest (camera-back arc)
   const arcN=14
   const auraLo=Array.from({length:arcN},(_,i)=>{const a=-PI*.75+i*PI*.92/(arcN-1);return [.76*sin(a),.47,.76*cos(a)]})
   const auraHi=Array.from({length:arcN},(_,i)=>{const a=-PI*.75+i*PI*.92/(arcN-1);return [.70*sin(a),1.48+.24*sin(PI*i/(arcN-1)),.70*cos(a)]})
   for(let i=0;i<arcN-1;i++){
    quad(auraLo[i],auraLo[i+1],auraHi[i+1],auraHi[i],i%2?teal:0x10a878,i%2?0x10a878:teal,0x000000,0x000000)
   }
   // Glowing amber collar slot wash
   band(gRing(1.055,.44),gRing(1.13,.48),0x8a4808,0x000000)
   batch=solid
  }

  // ---- 4. THREE LUMINOUS GOO-FEED CONDUITS BRIDGING COLLAR TO CASTING TRAYS -------------------------------------------
  for(let i=0;i<3;i++){
   const z=.14+i*.179,x=Math.sqrt(1.03-z*z)
   sweep([[x,.48,z,.076,ink],[x+.075,.524,z,.076,slate],[x+.155,.582,z,.072,silver],[1.171,.528,z,.076,petrol]],8)
   resin([[x,.512,z,.052,lime],[x+.085,.568,z,.048,pink],[x+.144,.598,z,.048,cyan],[1.171,.560,z,.050,lime]],.26)
   // Specular glass highlight filament along top of each feed conduit
   rod([x+.01,.558,z],[x+.14,.642,z],.008,white,ice,.007,4)
  }

  // ---- 5. UPGRADED MOLDING BENCH & THREE GLOWING TURQUOISE MOLD TRAYS (exact safe footprint, u < 2.25, |v| < 0.65) ----
  panel(table(1.581,.414,.213),.657,.425,.143,.055,0x352458,ink,slate)
  // Chunky beveled violet-steel armor skirt + glowing cyan side trim rails & brass rivets
  quad([.93,.435,.638],[2.23,.435,.638],[2.23,.542,.638],[.93,.542,.638],ink,0x2a1a4e,plumHi,grape)
  quad([.94,.448,.641],[2.22,.448,.641],[2.22,.466,.641],[.94,.466,.641],cyan,mint,white,cyan)
  for(let i=0;i<4;i++)egg([1.02+i*.39,.504,.642],.018,.018,.012,brass,cream,brassLo,6)
  for(const k of [-1,1]){
   rod([.956,.562,.213+k*.399],[2.212,.562,.213+k*.399],.019,cyan,white)
   for(let i=0;i<3;i++){
    const x=1.155+i*.428
    // Gleaming brushed-chrome hinge barrels & front spring-clasp latches with brass pivot pins
    rod([x-.128,.586,.212+k*.375],[x+.128,.586,.212+k*.375],.038,silver,white,.038,8)
    rod([x-.030,.586,.212+k*.375],[x+.030,.586,.212+k*.375],.042,brass,honey)
    if(k>0)panel(eyePlane(x,.568,.605,0),0.056,0.030,.022,.008,silver,slate,white)
   }
  }
  const die=(f,colour,fill)=>{
   panel(f,.206,.337,.056,.071,0x1d1338,black,colour)
   const a=oval(f,.180,.305,.058,24),b=oval(f,.160,.279,.074,24)
   band(a,b,colour,white,true)
   const socket=aroundCircle(24,t=>{
    const w=1+.14*cos(5*t+.6)-.12*sin(t)
    return f(.118*w*cos(t),.188*w*sin(t),.084)
   })
   const bed=socket.map(p=>p.map((x,k)=>x+(f(0,0,.058)[k]-f(0,0,.084)[k])))
   // Vivid glowing turquoise silicone mold liner!
   band(b,socket,0x0b7888,0x3effec,true)
   band(socket,bed,0x1cd4c8,0x094456,true)
   disc(f(0,0,.064),bed,fill)
  }
  const faceEye=(f,r,irisLo=0xb8d408,irisMid=lime,irisHi=0xfff866)=>{
   lathe(f,[[0,r,r,ink],[r*.16,r*.92,r*.92,irisLo],[r*.46,r*.80,r*.79,irisMid],[r*.58,r*.60,r*.60,irisHi]],12)
   const pupil=oval(f,r*.44,r*.46,r*.60,10)
   disc(f(0,0,r*.66),pupil,black)
   egg(f(-r*.20,r*.22,r*.662),r*.18,r*.19,r*.10,white,white,ice,5)
   egg(f(r*.18,-r*.16,r*.656),r*.08,r*.08,r*.05,cream,white,ice,4)
  }
  // Propped-open hinged turquoise upper mold lid on Tray 2
  const lid=eyePlane(2.011,.736,-.162,0,-.27)
  die((x,y,z)=>lid(x*.98,y*.58,z),mint,0x093a4e)
  for(let i=0;i<3;i++){
   const x=1.155+i*.428,f=table(x,.559,.216),c=[cyan,magenta,lime][i]
   die(f,c,i===2?pink:0x0a566a)
   const g=eyePlane(x,.649,.233,-.26,-.12)
   if(i===1){
    // Hero freshly molded TANGERINE mini goo creature: plump pebble body, 3 stubby toes, glowing golden-lime eye & electric-blue 3-part crest
    lathe(table(x,.643,.232),[[0,.126,.096,coral],[.064,.148,.112,orange],[.075,.146,.110,amber],[.14,.128,.098,orange],[.185,.104,.082,honey],[.224,.058,.054,cream]],12)
    for(const k of [-1,0,1]){
     const p=g(k*.084,.028,.068-(k===0?0:.022))
     egg(p,.050,.048,.058,orange,honey,coral)
     egg(g(k*.084,.016,.118-(k===0?0:.022)),.019,.020,.020,white,cream,honey,5)
     const end=g(k*.079,.262-.022*Math.abs(k),-.025)
     rod(g(k*.026,.204,-.021),end,.018,violet,blue,.036)
     egg(end,.038,.040,.035,blue,ice,cyan,6)
    }
    for(const k of [-1,1])for(let j=0;j<3;j++)egg(g(k*(.114-j*.017),.070+j*.04,.058),.018,.020,.018,amber,cream,orange,5)
    faceEye((u,h,d)=>g(u,.136+h,.083+d),.078,gold,honey,0xffff88)
    egg(g(0,.056,.110),.026,.026,.010,ink,black,coral,6)
    // Glossy vinyl catchlight on crown
    egg(g(-.05,.19,.072),.022,.014,.012,white,cream,honey,5)
   }else if(i===0){
    // Half-peeled mint-cyan & hot-pink swirl mini goo creature stretching out of its turquoise negative
    sweep([[x,.625,.089,.040,teal],[x-.019,.670,.118,.050,mint],[x-.033,.720,.214,.078,cyan],[x-.019,.764,.270,.088,mint]],9)
    egg([x-.018,.764,.264],.098,.088,.086,cyan,ice,teal)
    faceEye(eyePlane(x-.033,.779,.334,-.21,-.33),.062,gold,lime,white)
    coil(eyePlane(x-.012,.874,.284,-.15),.044,.014,magenta)
   }else{
    // Tray 2: Glistening NEON-PINK & LIME mini goo creature actively being poured!
    egg([x,.652,.207],.114,.054,.152,pink,0xff96d4,magenta)
    faceEye(eyePlane(x+.028,.688,.268,-.2,-.82),.068,gold,lime,0xffff99)
    for(const k of [-1,1])sweep([[x+k*.052,.668,.128,.024,magenta],[x+k*.080,.724,.127,.026,pink],[x+k*.064,.750,.121,.019,cream],[x+k*.040,.738,.120,.008,lime]],6)
    for(const k of [-1,0,1])egg([x+k*.060,.652,.370-.033*Math.abs(k)],.028,.026,.030,lime,white,emerald,6)
    egg([x,.672,.336],.014,.028,.028,lime,white,cyan,6)
    // Fresh glistening neon-lime ooze drips hugging the mold lip
    for(const [dx,dz,r] of [[-.08,.04,.024],[.09,.06,.022],[.02,-.06,.026]])egg([x+dx,.646,.21+dz],r,r*.7,r,lime,white,emerald,5)
   }
  }

  // ---- 6. EXPRESSIVE PURPLE-AND-AMBER ALIEN OPERATOR (curio0 matching existing group; high-contrast rim pop!) ---------
  // Vibrant lilac skin + warm amber accents, glowing golden cyclops eye, riveted brass goggles on forehead,
  // striped lime/gold/violet sleeve cuffs, speckled teal apron, pouring glistening neon-lime goo from a brass ladle!
  const apron=0x129c9c,apronHi=0x44f0e0,indigo=0x582cc2,berry=0xd43a74,skin=lilac,skinHi=orchid,skinLo=violet
  panel(table(1.964,.432,-.413),.265,.207,.1,.042,0x221642,petrol,plumHi)
  for(const s of [-1,1]){
   egg([1.97+s*.124,.563,-.394],.108,.069,.146,indigo,lilac,ink)
   rod([1.97+s*.126,.573,-.401],[1.97+s*.102,.774,-.376],.085,violet,lilac,.110)
  }
  const body=table(1.97,0,-.35)
  lathe(body,[[.645,.224,.180,petrol],[.713,.248,.200,teal],[.738,.252,.210,apronHi],[.754,.248,.212,apron],[.937,.220,.200,teal],[1.076,.255,.188,apronHi],[1.137,.176,.162,teal],[1.174,.106,.118,orchid]],12)
  // Apron straps with gleaming brass clasps
  for(const s of [-1,1]){
   const x=1.97+s*.134
   sweep([[x,.969,-.196,.038,apron],[x,1.085,-.181,.038,apronHi],[x,1.154,-.294,.039,teal],[x,1.133,-.434,.038,apron],[x,.902,-.485,.037,petrol]],5)
   egg([x,1.036,-.156],.028,.028,.016,gold,white,brassLo,6)
  }
  // Bib pocket + tucked brass-and-chrome squeegee + bright speckled goo drops + hot-pink spiral badge pin
  const bib=eyePlane(1.967,.898,-.15,-.11)
  panel(bib,.126,.074,.022,.018,teal,petrol,apronHi)
  rod(bib(.041,.008,.01),bib(.082,.100,.028),.014,gold,amber)
  rod(bib(-.034,.134,.026),bib(.116,.092,.026),.018,brass,honey)
  rod(bib(-.036,.146,.026),bib(.114,.104,.026),.010,silver,white)
  for(let i=0;i<30;i++){
   const t=rand()*tau,y=.761+.302*rand(),w=.004+.009*rand()
   egg(body(.240*cos(t),.204*sin(t),y),w,w*1.4,w,[lime,honey,magenta,cyan][i%4],white,apron,4)
  }
  coil(eyePlane(2.106,1.062,-.122),.048,.013,magenta)
  // Expressive sculpted lilac head with warm amber-peach cheeks, twin curled violet/amber antennae & striped paddle ears
  const head=eyePlane(1.923,1.312,-.286,-.251,.287)
  egg(head(0,0),.254,.220,.218,skin,skinHi,skinLo,12)
  egg(head(.003,-.126,.094),.166,.090,.128,peach,cream,amber,10)
  // Subtle warm amber rim-catch crown ridge so head silhouette pops cleanly off dark Mutation Station wall
  egg(head(0,.192,-.025),.175,.048,.135,orchid,white,lilac,10)
  for(const s of [-1,1]){
   // Bold amber/coral/lime/gold striped paddle ears
   const l=s===1 ? .80 : 1.02
   let prev
   for(const [u,h,r,C] of [[.171,-.021,.060,violet],[.255,.002,.086,amber],[.294,.021,.100,lime],[.34,.047,.104,coral],[.386,.064,.096,honey],[.426,.076,.078,magenta],[.458,.072,.040,cream],[.467,.069,.004,white]]){
    const next=aroundCircle(8,t=>head(s*(.171+(u-.171)*(s===1 ? .58 : 1)),h*l+r*l*cos(t)+(s<0 ? .039 : 0),.009+r*.59*sin(t)+(s===1 ? .59 : -.24)*(u-.2)))
    if(prev)band(prev,next,C,C,true)
    prev=next
   }
   // Twin curled royal-purple & glowing lilac antennae shoots with golden tip beads
   sweep([[...head(s*.080,.180,-.016),.046,indigo],[...head(s*.096,.282,-.006),.058,violet],[...head(s*.142,.348+(s<0?.016:0),.016),.064,lilac],[...head(s*.206,.366,.030),.066,orchid],[...head(s*.250,.324,.040),.056,lilac],[...head(s*.238,.270,.062),.044,violet],[...head(s*.192,.272,.068),.032,amber]],8)
   // Warm amber cheek freckles
   for(let j=0;j<3;j++)egg(head(s*(.122+.023*j),-.082+.016*(j%2),.166-.012*j),.011,.010,.008,amber,honey,coral,5)
   // Brass goggle side strap & rivet buckles
   rod(head(s*.174,.052,.166),head(s*.252,.092,.016),.040,brassLo,gold)
   egg(head(s*.208,.062,.152),.022,.028,.024,gold,white,brassLo,6)
  }
  // HUGE glowing golden cyclops eye (bright gold-amber to luminous yellow-white with twin specular sparkle glints!)
  faceEye((x,y,z)=>head(x,.026+y,.162+z),.158,amber,gold,0xffff99)
  // Chunky riveted BRASS GOGGLES perched on the forehead brow (clear of the golden cyclops eye so the eye pops!)
  {
   rod(head(-.175,.156,.142),head(.175,.156,.142),.024,brass,honey)
   for(const s of [-1,1]){
    const gog=(u,h,d)=>head(s*.082+u,.166+h,.162+d)
    lathe(gog,[[0,.066,.064,brassLo],[.022,.072,.070,brass],[.044,.070,.068,gold],[.056,.060,.058,cream],[.060,.050,.048,petrol]],10)
    batch=glass
    disc(gog(0,0,.058),oval(gog,.049,.047,.055,10),cyan)
    batch=solid
    tri(gog(-.028,.024,.062),gog(.014,.032,.062),gog(-.032,-.008,.062),white,ice,cyan)
    egg(gog(s*.064,0,.032),.013,.013,.013,cream,white,brassLo,5)
   }
   // Bridge clasp between twin brass goggle rings
   egg(head(0,.166,.206),.026,.020,.022,gold,white,brassLo,6)
  }
  // Sleek translucent protective eye-visor rim framing the golden cyclops eye
  const visor=(w,h,z)=>rect((x,y,d)=>head(x,y+.028,d),w,h,z,.048)
  band(visor(.214,.136,.176),visor(.216,.134,.254),brass,gold,true)
  band(visor(.216,.134,.254),visor(.202,.122,.260),cream,gold)
  band(visor(.202,.122,.260),visor(.192,.116,.256),teal,ice)
  batch=glass
  disc(head(0,.028,.268),visor(.192,.116,.256),ice)
  batch=solid
  tri(head(-.138,.134,.264),head(.045,.134,.264),head(-.184,.074,.264),white,ice,cyan)
  tri(head(.140,-.070,.264),head(.188,-.036,.264),head(.188,.012,.264),ice,cream,white)
  // Expressive determined mouth + cute bitten-lip cream fang
  sweep([[...head(-.086,-.124,.204),.008,berry],[...head(-.019,-.126,.220),.011,ink],[...head(.037,-.113,.219),.010,black],[...head(.082,-.117,.208),.018,ink]],6)
  egg(head(.067,-.138,.219),.026,.028,.018,white,cream,honey)

  // Arms, STRIPED SLEEVE CUFFS (lime/gold/violet/coral), vivid royal-purple 3-fingered gloves & tiny goo curl gag
  for(const s of [-1,1]){
   const left=s<0
   const shoulder=[1.94+s*.191,1.041,-.347],elbow=left?[1.581,.977,-.243]:[2.139,.969,-.294],
     wrist=left?[1.622,1.095,-.013]:[2.135,.981,-.136],palm=left?[1.628,1.108,.083]:[2.129,.958,-.064]
   rod(shoulder,elbow,.100,skin,skinHi,.104,8)
   egg(elbow,.105,.104,.110,skin,skinHi,skinLo)
   rod(elbow,wrist,.094,skinLo,skinHi,.074)
   // Bold multi-band striped workshop sleeve cuffs
   const frac=t=>elbow.map((x,j)=>x+(wrist[j]-x)*t)
   sweep([
    [...frac(.54),.096,indigo],[...frac(.63),.112,amber],[...frac(.72),.114,lime],
    [...frac(.82),.108,magenta],[...frac(.92),.102,honey],[...frac(1.02),.094,lime],[...frac(1.08),.088,violet]
   ],8)
   egg(palm,.096,.076,.086,violet,lilac,indigo)
   for(let k=-1;k<=1;k++){
    const [u,h,d]=palm,x=u+.045*k
    sweep([[x,h+.026,d+.012,.034,violet],[x+.004,h+.015,d+.068,.036,orchid],[x-.005,h-.021,d+.089,.032,lilac],[x-.009,h-.068,d+.082,.026,violet],[x,h-.084,d+.065,.015,indigo]],6)
   }
  }
  coil(eyePlane(2.138,.982,.018),.022,.007,lime)

  // Gleaming HAMMERED-BRASS LADLE / POURING PITCHER + GLISTENING NEON-LIME & CANDY LIVE POUR STREAM
  const cup=(u,h,d=0)=>[1.738+.52*u+.854*h,.953-.854*u+.52*h,.143+d]
  const jug=(u,d,h)=>cup(u,h,d)
  const mouth=oval(jug,.096,.095,.104,12)
  mouth[0]=cup(.102,.166,.005)
  const midRim=oval(jug,.088,.088,.010,12)
  const heel=oval(jug,.074,.074,-.125,12)
  // Hammered-brass ladle bowl lower body + clear glass upper meniscus window so neon-lime goo glows right through!
  band(heel,midRim,brass,gold,true)
  disc(jug(0,0,-.125),heel,brassLo)
  batch=glass
  band(midRim,mouth,lime,ice)
  batch=solid
  const lip=(points,r,c)=>sweep([...points,points[0]].map(p=>[...p,r,c]),5)
  lip(mouth,.009,gold);lip(midRim,.008,cream);lip(heel,.008,brass)
  // Riveted brass ladle handle gripped by the purple glove
  sweep([[...cup(-.078,-.088),.013,brass],[...cup(-.152,-.084),.015,gold],[...cup(-.168,-.022),.013,cream],[...cup(-.148,.062),.014,gold],[...cup(-.090,.074),.012,brass]])
  rod(cup(-.035,-.113,.066),cup(-.046,.084,.082),.008,white,cream,.004)
  // Glistening thick neon-lime (with hot-pink & electric-cyan candy ribbon glints) live pour into the pink mini-creature mold!
  resin([
   [...cup(.008,-.114),.066,lime],[...cup(.024,-.049),.054,lime],[...cup(.048,.024),.042,cyan],
   [...cup(.072,.096),.036,lime],[...mouth[0],.034,lime],[1.948,.916,.155,.030,lime],
   [1.959,.856,.165,.026,pink],[1.959,.792,.170,.024,lime],[1.953,.728,.181,.026,cyan],[1.958,.674,.191,.046,lime]
  ],.65)
  // Luminous neon-lime specular sheen & falling sparkle droplets along the pour stream
  rod([1.936,.920,.166],[1.946,.688,.204],.009,white,lime,.007,4)
  for(let i=0;i<7;i++)egg([1.942-.014*sin(i*1.3),.700+.038*i,.198-.008*i],.007,.012,.007,i%2?white:lime,white,cyan,4)
  batch=glow
  egg([1.96,.685,.198],.095,.055,.095,lime,emerald,0x000000,8)
  batch=solid

  // ---- 7. ENRICHED MUTATION STATION BACKDROP SHELVES, SPECIMEN JARS, BLISTER KITS & MONDOMOLD POTS --------------------
  // Mounted strictly on the east wall (plan x -28.9..-28.18 -> local z -2.17..-2.89, local x -1.72..+1.32),
  // zero collision with existing Mutation Station critters/floor tray, zero intrusion into Nightsilk or north turn.
  {
   const wallZ=-2.822
   // 7a. Chunky neon backlit rainbow header canopy & vertical glowing side trim framing MUTATION STATION
   panel(eyePlane(-.20,2.71,wallZ,0),1.54,.072,.26,.02,0x221642,ink,slate)
   const rb=[violet,blue,emerald,lime,honey,orange,pink]
   rb.forEach((c,i)=>{
    const x0=-1.68+i*(3.00/rb.length),x1=x0+3.00/rb.length
    quad([x0,2.635,wallZ+.24],[x1,2.635,wallZ+.24],[x1,2.675,wallZ+.24],[x0,2.675,wallZ+.24],c,c,white,c)
   })
   for(const sx of [-1.72,1.32]){
    quad([sx-.022,.44,wallZ+.02],[sx+.022,.44,wallZ+.02],[sx+.022,2.64,wallZ+.02],[sx-.022,2.64,wallZ+.02],violet,cyan,magenta,cyan)
   }
   // Three warm amber display spot-hoods along the canopy top
   for(const sx of [-1.05,-.20,.65]){
    const lf=table(sx,2.66,wallZ+.24)
    lathe(lf,[[0,.055,.055,ink],[-.05,.095,.095,brass],[-.085,.088,.088,amber],[-.095,.070,.070,white]],8)
    batch=glow
    band(oval(lf,.075,.075,-.09,8),oval(lf,.48,.22,-.98,8),0x9a5c14,0x000000)
    batch=solid
   }
   // 7b. Vivid neon backlit strip right behind the 8 upper-ledge mutant figurines (pops every figurine silhouette!)
   const backCols=[magenta,violet,cyan,emerald,lime,honey,orange,pink]
   backCols.forEach((c,i)=>{
    const x0=-1.56+i*.34,x1=x0+.32
    quad([x0,1.245,wallZ+.010],[x1,1.245,wallZ+.010],[x1,1.59,wallZ+.010],[x0,1.59,wallZ+.010],c,c,0x1d123a,0x1d123a)
   })
   // Glowing cyan under-lip along the main ledge front
   quad([-1.62,1.16,wallZ+.49],[1.24,1.16,wallZ+.49],[1.24,1.19,wallZ+.49],[-1.62,1.19,wallZ+.49],cyan,mint,white,cyan)
   // 7c. Four glowing glass specimen jars perched cleanly on the flanking ends of the upper ledge (clear of the 8 critters)
   for(const [jx,jc,je] of [[-1.56,lime,magenta],[-1.43,cyan,orange],[1.10,magenta,lime],[1.23,amber,cyan]]){
    const jf=table(jx,1.226,wallZ+.24)
    lathe(jf,[[0,.058,.058,brassLo],[.022,.060,.060,brass],[.032,.050,.050,jc],[.21,.050,.050,white],[.22,.058,.058,brass],[.255,.052,.052,gold]],10)
    egg([jx,1.345,wallZ+.24],.034,.044,.034,je,white,ink,6)
    egg([jx,1.355,wallZ+.282],.014,.014,.010,white,white,black,5)
    batch=glass
    lathe(jf,[[.030,.058,.058,ice],[.215,.058,.058,jc]],10,false)
    batch=solid
   }
   // 7d. Mid-wall backlit blister-pack take-home kit cards (flat on backboard y 0.78..1.10, behind floor hero tray)
   const kitSpecs=[[-1.40,orange,cyan],[-.80,cyan,magenta],[-.20,violet,lime],[.40,lime,orange],[.98,pink,honey]]
   for(const [kx,kc,ka] of kitSpecs){
    const kf=eyePlane(kx,.94,wallZ+.016,0)
    panel(kf,.21,.14,.018,.024,0x1a1236,ink,kc)
    // Glossy window well + tiny sculpted colorful mutant mini-figure inside
    quad(kf(-.17,-.10,.021),kf(.17,-.10,.021),kf(.17,.08,.021),kf(-.17,.08,.021),0x0c2438,0x0c2438,kc,ka)
    egg(kf(0,-.02,.042),.055,.065,.028,kc,white,ink,6)
    egg(kf(0,.01,.068),.024,.024,.012,lime,white,black,5)
    egg(kf(-.09,.04,.038),.024,.028,.018,ka,white,kc,5)
    egg(kf(.09,.04,.038),.024,.028,.018,ka,white,kc,5)
   }
   // 7e. Lower shelf tier tucked cleanly south of floor hero tray (lx +0.72..+1.26) with 3 golden-yellow Mondomold pots!
   panel(table(.98,.46,wallZ+.17),.32,.17,.04,.02,0x241646,ink,pink)
   for(const [px,lidC] of [[.75,pink],[.98,cyan],[1.21,lime]]){
    const pf=table(px,.50,wallZ+.17)
    lathe(pf,[[0,.082,.082,orange],[.03,.092,.092,honey],[.055,.094,.094,cream],[.125,.094,.094,white],[.14,.092,.092,honey],[.185,.088,.088,gold],[.205,.094,.094,lidC],[.235,.076,.076,white]],10)
    coil(eyePlane(px,.742,wallZ+.17,0,-PI/2),.058,.015,lidC)
   }
  }

  // ---- 8. OVERHEAD DRIPPING LIME INSPECTION PIPE & TWO WARM AMBER CAGED WORK LAMPS (high overhead y >= 3.15) ----------
  {
   // Overhead industrial pipe above the Mutation Station aisle with glowing green inspection glass & dripping lime goo
   const py=3.68, pz=-1.92
   rod([-1.75,py,pz],[-.58,py,pz],.22,petrol,magenta,.22,10)
   rod([.58,py,pz],[1.85,py,pz],.22,magenta,petrol,.22,10)
   for(const fx of [-1.62,-.58,.58,1.68]){
    const ff=eyePlane(fx,py,pz,PI/2)
    lathe(ff,[[-.06,.275,.275,ink],[-.04,.282,.282,brass],[.04,.282,.282,gold],[.06,.275,.275,ink]],10)
   }
   // Luminous cut-open neon-lime goo inspection pipe section
   rod([-.56,py,pz],[.56,py,pz],.175,emerald,lime,.175,10)
   rod([-.54,py+.09,pz+.10],[.54,py+.09,pz+.10],.032,white,cream,.032,6)
   batch=glass
   rod([-.56,py,pz],[.56,py,pz],.205,mint,ice,.205,10)
   batch=solid
   // Dripping acid-lime ooze curtains & hanging droplets under the inspection glass
   for(const [dx,len,r] of [[-.42,.38,.055],[-.18,.52,.064],[.08,.44,.058],[.34,.34,.050]]){
    sweep([[dx,py-.16,pz+.05,r,emerald],[dx,py-.16-len*.55,pz+.06,r*.45,lime],[dx,py-.16-len,pz+.06,r*.78,0xf0ff80]],6)
    egg([dx,py-.16-len-.06,pz+.06],r*.68,r*1.15,r*.68,lime,white,emerald,6)
   }
   // Two chunky warm amber caged ceiling lamps illuminating the black crest/machine and operator/pour!
   for(const [lx,ly,lz,coneH] of [[.12,3.26,-.36,1.35],[1.66,3.18,-.82,1.45]]){
    const lf=table(lx,ly,lz)
    rod([lx,ly+.48,lz],[lx,ly+.14,lz],.035,ink,slate,.035,6)
    lathe(lf,[[.16,.11,.11,ink],[.09,.28,.28,brassLo],[.02,.36,.36,brass],[-.02,.34,.34,orange],[-.09,.25,.25,honey],[-.14,.16,.16,white]],12)
    // Iron protective cage ribs around the glowing amber dome
    for(let k=0;k<6;k++){
     const ca=k*PI/3
     rod([lx+.32*cos(ca),ly-.01,lz+.32*sin(ca)],[lx+.15*cos(ca),ly-.15,lz+.15*sin(ca)],.014,ink,slate,.012,4)
    }
    batch=glow
    band(oval(lf,.28,.28,-.12,12),oval(lf,.92,.92,-coneH,12),0x7c4a0e,0x000000)
    batch=solid
   }
  }

  // ---- 9. FLUSH FLOOR CHEVRON & IRIDESCENT GOO-PUDDLE ACCENTS (y <= 0.046, 100% clear of Nightsilk & north turn) ------
  {
   // Luminous cyan under-grate glow arc hugging the camera-facing foot of the Mondomold plinth
   batch=glow
   const flN=14
   const flIn=Array.from({length:flN},(_,i)=>{const a=-.15+i*1.38/(flN-1);return [1.73*sin(a),.022,1.73*cos(a)]})
   const flOut=Array.from({length:flN},(_,i)=>{const a=-.15+i*1.38/(flN-1);return [2.18*sin(a),.022,2.18*cos(a)]})
   for(let i=0;i<flN-1;i++){
    quad(flIn[i],flIn[i+1],flOut[i+1],flOut[i],cyan,teal,0x000000,0x000000)
   }
   // Flush glowing amber-orange floor chevron accents on the left grating foreground (clear of rods, zero walk height)
   for(const cx of [.10,1.55]){
    for(const s of [-1,1]){
     quad([cx-.12,.044,2.92],[cx+.12,.044,2.92],[cx+.52,.044,2.92+s*.58],[cx+.28,.044,2.92+s*.58],orange,honey,0x000000,0x000000)
    }
   }
   batch=solid
   // Three paper-thin glossy iridescent goo-drip puddles tucked right against the sump base (strictly out of walk lanes)
   for(const [px,pz,pr,cA,cB] of [[1.15,1.42,.15,lime,emerald],[.52,1.74,.13,magenta,violet],[1.72,.82,.12,cyan,teal]]){
    const pf=table(px,.018,pz)
    const pRim=aroundCircle(10,t=>{const w=1+.18*sin(3*t+.5);return pf(pr*w*cos(t),pr*w*sin(t),0)})
    disc(pf(0,0,.005),pRim,cA)
    const pIn=aroundCircle(10,t=>{const w=.56+.12*cos(3*t);return pf(pr*w*cos(t),pr*w*sin(t),.007)})
    disc(pf(0,0,.009),pIn,cB)
    egg([px-.02,.026,pz+.02],pr*.22,.006,pr*.16,white,ice,cA,4)
   }
  }

  const finish=(b,alpha,anchor,name,scale=1,additive=false)=>{
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.Float32BufferAttribute(b.pos,3))
   geometry.setAttribute('color',new T.Float32BufferAttribute(b.rgb,3))
   const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:alpha<1||additive,opacity:alpha,depthWrite:alpha===1&&!additive})
   if(additive)mat.blending=T.AdditiveBlending
   const m=new T.Mesh(geometry,mat)
   m.name=name
   m.position.copy(V(...anchor.at(0,0,0)));m.rotation.y=anchor.ry;m.scale.setScalar(scale)
   displayGroup().add(m)
  }
  finish(solid,1,base,'Mondomold • live pour')
  finish(glass,.22,base,'Mondomold • safety lens and pitcher')
  finish(glow,.54,base,'Mondomold • backlit glow & lamp pools',1,true)
  batch={pos:[],rgb:[]}
 // Moved from (-30.4, 36.2) because that spot clipped the Nightsilk pool plinth, the Mutation Station display and the Goo Crew stand,
 // and sat in the walk to the Agate Lagoon door. It now stands on the west wall of the outfall room, facing east, at 0.8 scale:
 // footprint x -39.82..-37.74, z 36.9..39.3. The spiral press and its pink coil (Products #175-176, retired) are gone.
 {
  const K=.8,raw=frame(-38.78,.02,38.1,0)
  const sc=(u,h,v)=>[u*K,h*K,v*K]
  const f={
   box:(u,h,v,w,hh,d,...r)=>raw.box(...sc(u,h,v),w*K,hh*K,d*K,...r),
   ball:(u,h,v,w,hh,d,...r)=>raw.ball(...sc(u,h,v),w*K,hh*K,d*K,...r),
   col:(u,h0,v,r,len,...c)=>raw.col(u*K,h0*K,v*K,r*K,len*K,...c),
   ring:(u,h,v,R,th,c,lit,tilt)=>{
    const rim=oval(eyePlane(u,h,v,0,tilt),R,R,0,9)
    sweep([...rim,rim[0]].map(p=>[...p,.012,c]),4)
   },
   tube:(pts,r,c)=>sweep(pts.map(p=>[...p,r,c]),7),
   plate:(key,cw,ch,draw,u,h,v,w,hh)=>raw.plate(key,cw,ch,draw,...sc(u,h,v),w*K,hh*K)
  }
  const CREAM='#f1e5cc',YEL='#ffc21a',TEAL='#18b6b0',PINK='#ff4a9a',PURP='#4b2a9a',BRICK='#e6a85c'
  f.box(0,.22,0,3.0,.44,2.6,CREAM)
  f.box(0,.46,0,3.04,.04,2.64,'#d8c8a6')
  // three-arc backdrop in the packaging colours
  for(const [u,c] of [[-1.0,YEL],[0,'#6a2aa8'],[1.0,PINK]])f.box(u,1.4,-1.3,1.0,2.4,.08,c)
  f.plate('mondoword',760,170,mondoWord,0,2.4,-1.24,2.6,.58)
  // the tub: yellow pot, compound heaped in the top, torn paper band lettered in colour
  f.col(-.95,.46,.2,.55,.82,YEL)
  f.ball(-.95,1.3,.2,.5,.17,.5,'#e8a90f',false,'dome')
  f.col(-.95,.74,.2,.565,.34,CREAM)
  f.plate('mondoband',620,150,mondoWord,-.95,.91,.78,.95,.26)
  // the right-hand sculpture from #62, built as its own reusable piece: brick-ringed purple island, three curled tentacles
  const island=(u,v,s)=>{
   const h0=.46
   for(let k=0;k<16;k++){const a=k*PI/8;f.box(u+cos(a)*.78*s,h0+.11*s,v+sin(a)*.78*s,.34*s,.22*s,.26*s,BRICK,0)}
   f.ball(u,h0+.12*s,v,.7*s,.42*s,.7*s,PURP,false,'dome')
   for(let k=0;k<9;k++){const a=k*.9,r=(.2+.4*((k*37)%10)/10)*s;f.ring(u+cos(a)*r,h0+.28*s+.1*s*(1-r/s),v+sin(a)*r,.07*s,2.4,[TEAL,YEL,PINK][k%3],false,1.0)}
   const curl=(du,top,c,dir)=>{
    const pts=[[u+du*s,h0+.3*s,v],[u+du*s,h0+(.3+(top-.3)*.4)*s,v],[u+du*s,h0+(.3+(top-.3)*.8)*s,v]]
    const cu=u+du*s+dir*.24*s,ch=h0+top*s
    for(let k=0;k<=9;k++){const a=PI+dir*(k/9)*PI*1.65,rr=(.24-.12*k/9)*s;pts.push([cu+cos(a)*rr,ch+sin(a)*rr+(k===0?0:.0),v])}
    f.tube(pts,.1*s,c)
   }
   curl(-.22,1.0,PINK,1);curl(0,1.5,YEL,-1);curl(.24,1.1,TEAL,1)
  }
  island(.5,.15,1)
  finish(batch,1,raw,'Mondomold • retail curls',K)
 }
 }
