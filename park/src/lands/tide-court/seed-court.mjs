// Seed Court, Station. Fit around the two original reader-oriented guide maps,
// direction arrows and service fixtures. Distances in plan metres.
import * as T from 'three'
import {ctx,cos,sin,tau} from '../../core/scene-context.mjs'
import m11FriezeBaseUrl from '../../../assets/materials/seed-court/m11-seed-frieze-base-512x256.webp?inline'
import m11FriezeNormUrl from '../../../assets/materials/seed-court/m11-seed-frieze-normal-gl-256x128.webp?inline'
import m11StrawFieldUrl from '../../../assets/materials/seed-court/m11-straw-field-256.webp?inline'
import {requestRedraw} from '../../core/redraw.mjs'

export function seedCourt(){
 const sides=[-1,1], gold='#ffa63d', sun='#fff3a4', bronze='#ad5030', ink='#211632', plum='#56265c',
       violet='#b479e4', mint='#6affd8', jade='#108b83', rose='#f3356b', wine='#9c244c', sea='#124265',
       amber='#ff962e', cream='#fff9d6', aqua='#2ce6ff', deepPlum='#381742', berry='#d42458'
 // A small set of folded and turned profiles. Bake highlights and shadow directly
 // into the facets, including the undersides seen on the return trip.
 const pts=[], colors=[], tPts=[], tColors=[], cache=new Map()
 function finish(group,name){
   if(!pts.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
   mesh.name=name;ctx.group(group).add(mesh)
   pts.length=colors.length=0
 }
 function finishGlass(group,name,opacity=.32){
   if(!tPts.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(tPts,3))
   g.setAttribute('color',new T.Float32BufferAttribute(tColors,3))
   const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}))
   mesh.name=name;ctx.group(group).add(mesh)
   tPts.length=tColors.length=0
 }
 const mix=(a,b,t)=>a.map((v,i)=>v*(1-t)+b[i]*t)
 const tint=(c,k=1)=>{
   if(typeof c==='string'){
     if(!cache.has(c))cache.set(c,new T.Color(c).toArray())
     c=cache.get(c)
   }
   return k===1?c:c.map(v=>v*k)
 }
 let X=0,Z=0,C=1,S=0
 // u goes right as read, v projects away from the face. Zero angle faces north.
 function face(x,z,a=0){X=x;Z=z;C=cos(a);S=sin(a)}
 let UP=y=>0 // lifts part of the signpost
 function vertex([u,y,v],c){
   pts.push(X-C*u+S*v,y+UP(y),-Z-S*u-C*v);colors.push(...tint(c))
 }
 function tVertex([u,y,v],c){
   tPts.push(X-C*u+S*v,y,-Z-S*u-C*v);tColors.push(...tint(c))
 }
 function tri(a,b,c,A,B=A,D=A){vertex(a,A);vertex(b,B);vertex(c,D)}
 function quad(a,b,c,d,A,B=A,D=A,E=A){tri(a,b,c,A,B,D);tri(c,d,a,D,E,A)}
 function tTri(a,b,c,A,B=A,D=A){tVertex(a,A);tVertex(b,B);tVertex(c,D)}
 function tQuad(a,b,c,d,A,B=A,D=A,E=A){tTri(a,b,c,A,B,D);tTri(c,d,a,D,E,A)}
 function fan(loop,o,c,k=1){
   loop.forEach((a,i)=>tri(a,loop[(i+1)%loop.length],o,tint(c,k),tint(c,k),c))
 }
 function join(r,s,c){
   r.forEach((p,i)=>{
     const j=(i+1)%r.length,f=tint(c,.76+.23*cos(i*1.87))
     quad(p,r[j],s[j],s[i],tint(f,.62),f,tint(c,1.18),f)
   })
 }
 function oval(x,y,v,w,h,n=10,vertical=false){
   return Array.from({length:n},(_,i)=>{
     const a=i*tau/n
     return vertical?[x+w*cos(a),y+h*sin(a),v]:[x+w*cos(a),y,v+h*sin(a)]
   })
 }
 function disc(x,y,v,w,h,c,n=12,vertical=false,k=.55){
   fan(oval(x,y,v,w,h,n,vertical),[x,y,v],c,k)
 }
 function tDisc(x,y,v,w,h,c,n=12,vertical=false,k=.55){
   const loop=oval(x,y,v,w,h,n,vertical),o=[x,y,v]
   loop.forEach((a,i)=>tTri(a,loop[(i+1)%loop.length],o,tint(c,k),tint(c,k),c))
 }
 function lathe(x,v,profile,n=10){
   let prev
   for(const [y,w,d,c,u=0,z=0] of profile){
     const r=oval(x+u,y,v+z,w,d,n)
     if(prev)join(prev,r,c)
     else fan(r,[x+u,y,v+z],c)
     prev=r
   }
   const [y,,,c,u=0,z=0]=profile.at(-1)
   fan(prev,[x+u,y,v+z],c)
 }
 function gem(x,y,v,w,h,d,c,n=7){
   const r=oval(x,y-h*.14,v,w,d,n),q=oval(x,y+h*.45,v,w*.78,d*.78,n)
   fan(r,[x,y-h,v],tint(c,.5),1.45);join(r,q,c);fan(q,[x,y+h,v],tint(c,1.57),.65)
 }
 // Chamfered enamel and solid edging, with deep side facets.
 function plate(x,y,v,w,h,d,c,r=.03,rim=c){
   const p=(s,z)=>{
     const a=w/2-s,b=h/2-s,k=Math.min(r,a*.8,b*.8)
     return [[-a,b-k],[-a+k,b],[a-k,b],[a,b-k],[a,-b+k],[a-k,-b],[-a+k,-b],[-a,-b+k]].map(([u,t])=>[x+u,y+t,z])
   }
   const a=p(0,v-d),b=p(0,v-Math.min(d*.5,r*.5)),e=p(Math.min(r*.52,h*.2,w*.2),v)
   fan(a,[x,y,v-d],tint(c,.47));join(a,b,tint(rim,.62));join(b,e,rim);fan(e,[x,y,v],c,.8)
 }
 // Four-sided rails and tapered stalks, with a continuous glint along one fold.
 function line(p,r,c,end=r){
   let ring
   p.forEach((a,i)=>{
     const d=new T.Vector3(...p[Math.min(p.length-1,i+1)]).sub(new T.Vector3(...p[Math.max(i-1,0)])).normalize()
     const n=new T.Vector3(0,0,1)
     if(Math.abs(d.z)>.9)n.set(1,0,0)
     const u=d.clone().cross(n).normalize(),w=u.clone().cross(d)
     const loop=[u,w,u.clone().negate(),w.clone().negate()].map(t=>t.multiplyScalar(r+(end-r)*i/(p.length-1)).add(new T.Vector3(...a)).toArray())
     if(ring)join(ring,loop,c)
     ring=loop
   })
 }
 // Folded leaves with an off-centre keel and a polished selvage.
 function leaf(a,b,w,c,hi=gold,bend=0){
   const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1
   const at=(t,u,v)=>{const [x,y,z]=mix(a,b,t);return [x-u*dy/l,y+u*dx/l,z+v]}
   const e=at(.36,w+bend,0),f=at(.72,w*.7+bend,0),g=at(.59,-w+bend,0),h=at(.25,-w*.73+bend,0)
   const k=at(.48,bend*.96,w*.65),r=at(.5,bend,-w*.45)
   tri(a,e,k,tint(c,.27),c,hi);tri(e,f,k,c,tint(c,1.4),tint(c,.73));tri(f,b,k,c,hi,tint(c,1.4))
   tri(a,k,h,tint(c,.2),c,tint(c,.48));tri(h,k,g,tint(c,.37),tint(c,1.18),c);tri(g,k,b,tint(c,.55),c,hi)
   fan([a,e,f,b,g,h],r,tint(c,.65),.86)
   line([a,k,b],w*.067,hi,.002)
 }
 // Multi-faceted jewel-cut hero leaf for close-up crown & wall prism silhouettes.
 function bevelLeaf(a,b,w,cDark,cMid,cBright,hi=gold,bend=0){
   const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1
   const at=(t,u,v)=>{const [x,y,z]=mix(a,b,t);return [x-u*dy/l,y+u*dx/l,z+v]}
   const p1=at(.24,w*.78+bend*.7,0),p2=at(.52,w+bend,0),p3=at(.78,w*.62+bend*.6,0)
   const q1=at(.22,-w*.72+bend*.7,0),q2=at(.5,-w*.96+bend,0),q3=at(.76,-w*.56+bend*.6,0)
   const k1=at(.34,bend*.85,w*.56),k2=at(.66,bend*.6,w*.48),bk=at(.48,bend,-w*.44)
   // Upper lit jewel half
   tri(a,p1,k1,cDark,cMid,cBright);tri(p1,p2,k1,cMid,cBright,hi)
   tri(p2,k2,k1,cBright,hi,cMid);tri(p2,p3,k2,cMid,cBright,hi);tri(p3,b,k2,cBright,hi,cMid)
   // Lower shaded jewel half
   tri(a,k1,q1,tint(cDark,.7),cMid,cDark);tri(q1,k1,q2,cDark,cMid,tint(cMid,.82))
   tri(q2,k1,k2,tint(cMid,.82),cBright,cMid);tri(q2,k2,q3,cDark,cMid,cBright);tri(q3,k2,b,cMid,cBright,hi)
   fan([a,p1,p2,p3,b,q3,q2,q1],bk,tint(cDark,.75),.8)
   // Raised golden edge rim & central keel vein
   line([a,p1,p2,p3,b],w*.055,hi,w*.022)
   line([a,q1,q2,q3,b],w*.052,tint(hi,.82),w*.02)
   line([a,k1,k2,b],w*.058,sun,w*.018)
 }
 function star(x,y,v,r,c=sun){
   for(const s of sides){
     tri([x-r*.65,y,v],[x,y+r*s,v],[x,y,v+.012],gold,c,c)
     tri([x+r*.65,y,v],[x,y+r*s,v],[x,y,v+.012],c,gold,c)
   }
 }
 function chevron(u,v,du,dv,sz,y,c1=gold,c2=sun){
   const l=Math.hypot(du,dv)||1,fx=du/l,fz=dv/l,rx=-fz,rz=fx
   const tip=[u+fx*sz,y,v+fz*sz],inTip=[u+fx*sz*.18,y,v+fz*sz*.18]
   for(const s of sides){
     const wing=[u-fx*sz*.55+rx*s*sz*.82,y,v-fz*sz*.55+rz*s*sz*.82]
     const inWing=[u-fx*sz*.55+rx*s*sz*.36,y,v-fz*sz*.55+rz*s*sz*.36]
     quad(tip,wing,inWing,inTip,c2,c1,bronze,c2)
   }
 }
 function skiff(x,y,v,k){
   leaf([x-k*.95,y+.12*k,v],[x+k,y+.45*k,v],k*.38,rose,'#ffd8a6',-.24*k)
   gem(x+.08*k,y+.35*k,v+.05*k,.42*k,.24*k,.22*k,'#1c628c',6)
   gem(x+.14*k,y+.42*k,v+.12*k,.26*k,.11*k,.08*k,aqua,6)
   line([[x-.65*k,y-.16*k,v],[x+.48*k,y-.11*k,v]],.058*k,mint)
 }

 // =========================================================================
 // 1. HERO SEED COURT SIGNPOST & INTERACTIVE MAP TOTEM (signs0)
 // Preserves BOTH faces of signs.mjs: SEED COURT · S0 header, exact order
 // (FOSSIL DIG, TIDEKEEPER, SKIFF WORKS, WC, LIFTS), all 16-way arrows, and
 // the real child-height courtMap canvas at u∈[-.378,.378], y∈[.684,1.566].
 // =========================================================================
 face(4.2,46.2)
 // Fluted blackcurrant pedestal with glowing mint collar & flared brass cradle
 lathe(0,0,[[.015,.57,.47,ink],[.07,.575,.46,deepPlum],[.27,.485,.4,'#692c5d'],[.305,.465,.385,gold],[.34,.42,.355,ink],[.385,.435,.37,mint],[.43,.405,.33,aqua],[.475,.365,.27,jade],[.745,.58,.13,'#1c4e66']],14)
 // 14 sculptural vertical flutes around the blackcurrant pedestal base
 for(let i=0;i<14;i++){
   const a=i*tau/14,rx=cos(a),rz=sin(a)
   const b0=[rx*.56,.05,rz*.455],b1=[rx*.475,.285,rz*.39],b2=[rx*.515,.265,rz*.42]
   const a2=a+tau/28,r2x=cos(a2),r2z=sin(a2)
   const m0=[r2x*.52,.05,r2z*.425],m1=[r2x*.445,.28,r2z*.365]
   quad(b0,m0,m1,b1,ink,deepPlum,'#7c396f','#9a4c84')
   tri(b1,m1,b2,gold,bronze,sun)
 }
 const RAISE=()=>.5,BEND=y=>.5*Math.min(1,Math.max(0,(y-1.25)/.45))
 UP=RAISE
 // Radiant sea-glass mint & emerald botanical leaf crown atop the sign
 for(const s of sides){
   bevelLeaf([s*.06,3.63,0],[s*.86,4.34,0],.26,'#095f66','#1bb599','#7affdd',gold,-s*.08)
   leaf([s*.14,3.62,0],[s*.58,4.18,.04],.135,'#0b7e76',mint,s*.04)
   leaf([s*.36,3.66,-.02],[s*.78,3.96,-.04],.115,'#0a6d6e',gold,-s*.05)
 }
 // Hovering faceted golden diamond-seed crystal & petal calyx cup
 lathe(0,0,[[3.69,.22,.14,bronze],[3.77,.28,.18,gold],[3.84,.18,.13,sun]],8)
 gem(0,4.23,0,.175,.31,.175,'#ffbc28',8)
 gem(0,4.27,0,.11,.22,.135,sun,6)
 for(const side of sides){
   face(4.2,46.2,side===1?0:Math.PI);UP=RAISE
   star(0,4.23,.178,.135,cream)
   // Crisp brass framing around the header and five direction blades.
   // All original text sits at v=.090 and arrows at v=.093; keep faces clear!
   for(let i=-1;i<5;i++){
     const top=i===-1,y=top?3.42:2.97-i*.3,w=top?2.46:2.1,h=top?.596:.298
     plate(0,y,.083,w,h,.083,gold,.046,bronze)
     if(top){
       // Stepped outer corner rails strictly outside the 2.30 x 0.50 header text plate
       for(const s of sides){
         plate(s*1.21,y,.097,.055,.52,.022,gold,.012,sun)
         gem(s*1.215,y,.112,.024,.065,.018,sun,6)
       }
       plate(0,y+.282,.094,2.38,.024,.018,gold,.006,sun)
       plate(0,y-.282,.094,2.38,.024,.018,bronze,.006,gold)
     }else{
       // Gold column divider between arrow (u=-.84) and text (u=-.55..+.99)
       plate(-.583,y,.101,.02,.226,.018,gold,.004,sun)
       plate(-.661,y,.085,.625,.273,.008,ink,.018)
       // Tiny brass end studs outside u=±1.00 and slim divider strip between rows
       for(const s of sides)plate(s*1.032,y,.096,.042,.24,.018,gold,.008,sun)
       plate(0,y+.146,.093,2.04,.014,.012,bronze,.003,gold)
     }
   }
   // Sweeping pomegranate-red & amber-gold living seed husk wings flanking both sides
   for(const s of sides){
     UP=BEND;const P=(u,y,v)=>[s*u,y,v]
     const rail=[P(.42,1.21,.018),P(1.19,1.62,.024),P(1.33,2.16,.045),P(1.44,2.71,.032),P(1.34,3.15,.02),P(1.2,3.62,.01)]
     line(rail,.142,wine,.082)
     line(rail.map(([x,y,z])=>[x,y,z+.126]),.038,gold,.016)
     line(rail.map(([x,y,z])=>[x-s*.075,y,z+.055]),.048,ink,.025)
     for(let j=1;j<5;j++){
       const a=rail[j-1],b=rail[j]
       bevelLeaf(a,[b[0]+s*(j===4?-.08:.24),b[1]+.26,.022],.185,wine,j%2?rose:berry,'#ff6e54',gold,-s*.08)
     }
     // Twining emerald botanical vine & luminous faceted amethyst seed kernels
     line([P(.58,1.37,.109),P(1.15,1.58,.125),P(1.22,2.05,.162),P(1.31,2.15,.168),P(1.4,2.08,.168)],.066,jade,.022)
     for(const [x,y,r] of [[1.36,2.04,.112],[1.25,1.81,.098],[1.16,2.46,.082]]){
       gem(s*x,y,.182,r,r*1.14,r*.94,'#c94cf4',7)
       star(s*x-.025*s,y+.02,.182+r*.96,.042,'#fff4fe')
     }
     UP=y=>0
     // Almond-shaped golden map cavity bezel framing the real child-height courtMap
     // (strictly keeping u∈[-.382,.382], y∈[.680,1.570] unobstructed!)
     line([P(.18,.505,.027),P(.59,.655,.046),P(.87,1.03,.038),P(.77,1.41,.042),P(.47,1.605,.04),P(0,1.648,.038)],.098,plum,.054)
     line([P(.18,.505,.128),P(.59,.655,.128),P(.87,1.03,.122),P(.77,1.41,.118),P(.47,1.605,.109),P(0,1.615,.098)],.032,gold,.016)
     plate(s*.58,1.115,.077,.46,.69,.075,'#113c60',.16,'#1f6c88')
     // Lower corner luminous amethyst map crystals (safely outside |u|=.382)
     for(const [cx,cy,ch] of [[.49,.76,.085],[.61,.81,.065]]){
       gem(s*cx,cy,.125,.042,ch,.04,'#c060f5',6)
     }
     // 3D miniature relief park islands flanking the real map (geographic side*s>0)
     const fossil=side*s>0 // Plan west is to the right on the north approach.
     const routeCol=fossil?'#ff9438':'#ef7bff'
     // Glowing route tube bends at |u|=.42 below y=.684 so it never clips courtMap
     line([P(.355,.575,.138),P(.42,.665,.144),P(.61,.87,.146),P(.61,1.01,.148)],.02,routeCol)
     if(fossil){
       // Stepped rust-terracotta cliff island + crisp coiled ivory ammonite fossil
       gem(s*.605,1.07,.135,.195,.075,.115,'#a83c24',7)
       gem(s*.605,1.14,.152,.152,.058,.095,'#e06e34',7)
       gem(s*.605,1.19,.165,.105,.04,.07,'#f8a852',6)
       const sp=Array.from({length:18},(_,i)=>[s*.605+.0072*i*cos(i*.64),1.255+.0072*i*sin(i*.64),.192])
       line(sp,.016,cream,.028)
       gem(s*.71,1.17,.165,.028,.065,.028,gold,5)
     }else{
       // Stepped emerald-jade runway island + coral hover-skiff on glowing mint pad
       gem(s*.605,1.07,.135,.195,.075,.115,'#0b6660',7)
       gem(s*.605,1.14,.152,.155,.056,.095,'#1da484',7)
       disc(s*.605,1.185,.17,.095,.055,mint,8,true)
       skiff(s*.605,1.225,.175,.165)
     }
   }
   UP=y=>0
   // Lower tactile glowing pushbutton console (strictly below courtMap y=.684)
   plate(0,.562,.192,1.18,.224,.175,plum,.088,gold)
   plate(0,.452,.202,1.06,.024,.065,gold,.008,sun)
   for(const s of [-1,0,1]){
     const isCenter=!s, isFossil=side*s>0
     const c=isCenter?aqua:isFossil?amber:rose
     const hi=isCenter?'#b6ffff':isFossil?sun:'#ffc2da'
     const bx=s*.355
     disc(bx,.565,.206,.148,.098,gold,6,true)
     disc(bx,.565,.213,.126,.084,c,6,true)
     disc(bx,.565,.218,.098,.066,isCenter?'#0999c8':ink,6,true)
     if(isFossil&&!isCenter){
       // Crisp coiled fossil spiral icon on the orange button
       const bp=Array.from({length:10},(_,i)=>[bx+.0055*i*cos(i*.85),.565+.0055*i*sin(i*.85),.224])
       line(bp,.009,hi,.013)
     }else if(!isCenter){
       // Crisp mini skiff wing icon on the rose-magenta button
       leaf([bx-.065,.555,.224],[bx+.068,.578,.224],.028,hi,cream,-.012)
       line([[bx-.042,.536,.224],[bx+.045,.542,.224]],.007,mint)
     }
   }
   // Active center Tidekeeper pushbutton: luminous cyan glow bar + smiling face & crown
   plate(0,.666,.168,.064,.032,.042,aqua,.008,'#c8ffff')
   gem(0,.568,.226,.092,.066,.042,'#2288f5',8)
   for(const s of sides){
     gem(.046*s,.582,.256,.02,.024,.01,sun,5)
     leaf([s*.074,.564,.236],[s*.162,.604,.218],.024,jade,mint)
     gem(.022*s,.632,.222,.028,.026,.02,gold,5)
   }
   gem(0,.639,.224,.022,.028,.02,sun,5)
   line([[-.022,.55,.266],[0,.536,.266],[.022,.55,.266]],.007,sun)
 }
 UP=y=>0;finish('signs0','Seed Court • twin enamel husks and relief map')

 // =========================================================================
 // 2. LEFT PURPLE-AND-GOLD FEATURE WALL, SEATING ALCOVE & SEED GUARDIAN
 // =========================================================================
 const surface=(w,y0,y1,v,palette,n=8,m=5)=>{
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){
     const p=(u,t)=>[(u/n-.5)*w,y0+(y1-y0)*t/m,v]
     const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1),e=p(i+.5+.25*cos(j+i*9),j+.5+.2*sin(j*5+i))
     const k=(i*7+j*11)%palette.length
     const t=palette[k],u=palette[(k+1)%palette.length]
     const shade=.78+.32*(j/m)
     tri(a,b,e,tint(t,shade),tint(t,shade),tint(u,shade))
     tri(b,c,e,tint(u,shade),tint(u,.69*shade),tint(t,shade))
     tri(c,d,e,tint(t,.83*shade),tint(u,shade),tint(u,shade))
     tri(d,a,e,tint(u,.62*shade),tint(t,shade),tint(t,shade))
   }
 }
 face(9,45.55)
 // In the park the wall is a low planter back, so the court sees the street and the Switchyard behind it.
 const low=!!ctx.P.streets
 if(low){surface(5.99,.01,1.36,.004,['#49234e','#673165','#85457a','#6d3b72','#4b2955'],12,2);plate(0,.68,-.1,5.99,1.36,.19,'#4a2856',.03,plum);plate(0,1.4,-.08,6.1,.1,.34,gold,.03,sun)}
 else surface(5.99,.01,4.29,.004,['#49234e','#673165','#85457a','#6d3b72','#4b2955'],12,7)
 for(const [y,h,c] of [[.18,.158,plum],[1.42,.064,gold],[3.34,.098,gold],[4.236,.118,bronze]]){
   if(low&&y>1.3)continue
   plate(0,y,.046,5.985,h,.045,c,.018,sun)
 }
 // Recessed dark-aubergine seating alcove so family silhouettes pop crisply
 face(7.67,45.55)
 plate(0,.91,.041,3.34,1.18,.025,'#35153c',.08,plum)
 if(!low)for(const s of sides){
   plate(s*1.63,2.38,.045,.07,1.9,.042,gold,.015,sun)
   // Upper frieze structural ribs framing the central 1.56m x 0.778m (2:1) M11 bay
   plate(s*1.63,3.783,.045,.07,.79,.042,gold,.015,sun)
   plate(s*.815,3.783,.045,.07,.79,.042,gold,.015,sun)
 }
 // M11 (#146): Carved purple-opal & gold seed frieze — one fitted 2:1 repeat recessed
 // 34 mm behind the gold transom/cornice rails & ribs, 8 mm proud of base wall (x∈[6.89,8.45], y∈[3.394,4.172]).
 if(!low){const loader=new T.TextureLoader()
  const friezeTex=(url,cs)=>{
    const t=loader.load(url,requestRedraw)
    t.colorSpace=cs;t.wrapS=T.ClampToEdgeWrapping;t.wrapT=T.ClampToEdgeWrapping;t.anisotropy=4
    return t
  }
  const friezeMat=new T.MeshStandardMaterial({
    color:'#ffffff',
    map:friezeTex(m11FriezeBaseUrl,T.SRGBColorSpace),
    normalMap:friezeTex(m11FriezeNormUrl,T.NoColorSpace),
    normalScale:new T.Vector2(.55,.55),
    roughness:.72,
    metalness:.08,
    emissive:'#ffffff',
    emissiveIntensity:.48
  })
  friezeMat.customProgramCacheKey=()=>'diffuse-emissive-v1'
  friezeMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;')}
  const frieze=new T.Mesh(new T.PlaneGeometry(1.56,.778),friezeMat)
  frieze.position.set(7.67,3.783,-45.562)
  frieze.rotation.y=Math.PI
  frieze.name='Seed Court · carved seed frieze (M11)'
  ctx.group('details0').add(frieze)
  // M11F (#158): Pale woven Seed Court companion field — two fitted lilac-framed straw coffer cells
  // flanking the central M11 frieze (1:2:1 triptych: West x∈[6.075,6.820] & East x∈[8.520,9.265],
  // y∈[3.394,4.172], z=45.560), merged into one albedo-only 256px draw with subtle vertical vertex shading.
  const fPos=[],fNorm=[],fUv=[],fCol=[]
  const lo=[.88,.85,.90],hi=[1,1,1],tz=-45.560,y0=3.394,y1=4.172
  for(const [x0,x1] of [[6.075,6.820],[8.520,9.265]]){
    const pushV=(x,y,u,v,c)=>{fPos.push(x,y,tz);fNorm.push(0,0,-1);fUv.push(u,v);fCol.push(...c)}
    // CCW when viewed from z=-51 looking +Z -> outward normal (0,0,-1)
    pushV(x1,y0,0,0,lo);pushV(x0,y0,1,0,lo);pushV(x0,y1,1,1,hi)
    pushV(x1,y0,0,0,lo);pushV(x0,y1,1,1,hi);pushV(x1,y1,0,1,hi)
  }
  const fGeo=new T.BufferGeometry()
  fGeo.setAttribute('position',new T.Float32BufferAttribute(fPos,3))
  fGeo.setAttribute('normal',new T.Float32BufferAttribute(fNorm,3))
  fGeo.setAttribute('uv',new T.Float32BufferAttribute(fUv,2))
  fGeo.setAttribute('color',new T.Float32BufferAttribute(fCol,3))
  const fMat=new T.MeshStandardMaterial({
    color:'#ffffff',
    vertexColors:true,
    map:friezeTex(m11StrawFieldUrl,T.SRGBColorSpace),
    roughness:.90,
    metalness:0,
    emissive:'#ffffff',
    emissiveIntensity:.48
  })
  fMat.customProgramCacheKey=()=>'diffuse-emissive-v1'
  fMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;')}
  const strawField=new T.Mesh(fGeo,fMat)
  strawField.name='Seed Court · woven straw companion field (M11F)'
  ctx.group('details0').add(strawField)
 }
 // Embossed golden branching tendrils, sapphire side leaves & glowing wall-gems
 if(!low)for(const s of sides){
   for(let j=0;j<3;j++){
     const root=[-.42+s*.03,1.457,.084],k=1.75+j*.49
     const trace=[root,[-.42+s*.24,k-.22,.084],[-.42+s*(.65+j*.088),k,.078],[-.42+s*1.32,k+.05,.078],[-.42+s*1.98,k-.3,.072]]
     line(trace,.044,gold,.014)
     bevelLeaf(trace[2],[-.42+s*(1.52+.08*j),k+.48,.075],.185,'#253478',j===1?'#385bb2':'#8a47b4','#c788ff',gold,-.07*s)
     gem(-.42+1.52*s,k+.24,.118,.062,.115,.055,sun,6)
     star(-.42+1.52*s,k+.24,.175,.07,cream)
   }
 }
 // Hero giant sculpted glowing golden leaf-prism relief!
 if(!low){
 bevelLeaf([-.44,1.46,.105],[-.98,3.26,.085],.33,'#30236b','#5b46a8','#a684eb',gold,.05)
 bevelLeaf([-.42,1.466,.125],[.76,3.18,.135],.52,'#a83d20','#f07e28','#ffdf6e',sun,-.03)
 bevelLeaf([-.36,1.55,.215],[.54,2.98,.235],.34,'#e86f22','#ffae33','#fff9bd',cream,.04)
 for(const [x,y] of [[-.08,2.24],[.16,2.68],[-1.12,2.16],[1.22,2.58]])star(x,y,.42,.115,cream)
 }
 // Two-tier curved inlaid plum-wood slat bench with brass nosing & armrests
 for(let i=0;i<12;i++){
   const x=-1.37+i*.247,d=.68-.079*x*x
   plate(x,.236,d-.049,.253,.395,d-.053,'#5c204e',.021,bronze)
   plate(x,.072,d-.012,.252,.068,.068,gold,.014,sun)
   plate(x,.455,d,.249,.132,d-.01,i%3===1?'#a54472':'#8e2f64',.038,'#f29a8a')
   plate(x,.685,.208,.249,.348,.198,i%3===2?'#692252':'#7d2858',.036,'#ba5d78')
   plate(x,.935,.134,.249,.218,.128,'#561f49',.025,'#c45d72')
   plate(x,1.06,.145,.25,.034,.06,gold,.008,sun)
 }
 for(const s of sides){
   plate(1.5*s,.38,.575,.168,.74,.56,plum,.072,gold)
   plate(1.5*s,.765,.575,.18,.045,.58,gold,.016,sun)
 }
 // Three lush chunky faceted crystal-cushions (pistachio, guava-rose, chartreuse-gold)
 for(const [u,cD,cM,cB,h,ang] of [[-1.12,'#5e8a26','#a2d83c','#e2ff7c',.48,-.16],[-.84,'#b02854','#ff4c78','#ff9cb8',.4,-.1],[-.54,'#9b9e22','#e6db44','#fff99e',.26,-.06]]){
   bevelLeaf([u+.08,.488,.48],[u+ang,.56+h,.21],.195,cD,cM,cB,'#ffe39e',.02)
 }
 // Illustrated folded park brochure helper (used in wall pocket & parent's hand)
 function guide(u,y,z,w){
   for(const s of sides){
     const p=[u,y,z+w*.16],q=[u+s*w*.5,y+w*.08,z]
     quad(p,q,[q[0],q[1]+1.12*w,z],[u,y+w*1.14,p[2]],'#fed18f','#fff3c3','#fffdda','#ffe19e')
     leaf([u,y+.47*w,z+w*.18],[u+s*.394*w,y+w*.926,z+.022],w*.115,jade,'#75ed99')
     line([[u+s*.07*w,y+.296*w,z+w*.18],[u+s*.34*w,y+.333*w,z+.047]],.008,bronze)
   }
 }
 // Brass wall leaflet holder with staggered cream park maps
 plate(1.032,1.202,.132,.44,.345,.124,bronze,.054,gold)
 guide(1.01,1.25,.138,.36)
 guide(1.065,1.23,.158,.375)
 plate(1.032,1.164,.22,.452,.202,.136,gold,.062,sun)
 // Brass hook & hanging plum/terracotta satchel bag with gold star clasp
 gem(.453,1.34,.148,.062,.078,.132,gold,7)
 line([[.309,1.07,.2],[.455,1.325,.208],[.558,1.068,.2]],.018,gold)
 plate(.421,1.021,.222,.315,.25,.142,wine,.054,'#eb895d')
 plate(.421,1.09,.255,.308,.095,.055,'#b8483c',.032,gold)
 star(.423,1.02,.258,.082,sun)
 // Friendly golden seated Seed Guardian statue ("Seed Sage") on the stone plinth
 face(8.478,45.963,.32)
 lathe(0,0,[[.49,.35,.25,ink],[.555,.335,.235,gold],[.964,.295,.215,plum],[1.015,.365,.245,gold],[1.045,.34,.23,sun]],10)
 for(const s of sides){
   // Cross-legged golden husk base & fanned lotus sepal skirt
   line([[.165*s,1.165,-.014],[s*.2,1.098,.08],[-.11*s,1.058,.182+s*.032]],.074,'#c9893d',.048)
   for(let i=0;i<4;i++)leaf([0,1.206,.011],[s*(.14+i*.1),1.135+.042*i,.255-i*.095],.096,'#a85228','#ffd16b')
 }
 gem(0,1.488,0,.31,.365,.268,'#42114e',9)
 // Exposed cluster of glossy faceted purple-grape kernels down the cleft
 for(let i=0;i<5;i++)for(let j=-1;j<=1;j++){
   const x=j*.08+.022*(i%2)
   gem(x,1.275+i*.112,.252-.026*(i-2)**2-.016*j*j,.07,.08,.068,i%2?'#823bb0':'#68289c',6)
 }
 // Angular faceted split golden husk shell, crossed arms & contented dark eyes
 for(const s of sides){
   const shell=[[.135,1.19,.175],[.078,1.292,.2],[.018,1.57,.32],[.092,1.745,.218],[.025,1.895,.055],[.245,1.72,.062],[.33,1.536,.062],[.288,1.342,.108]]
   const p=shell.map(([x,y,z])=>[x*s,y,z])
   const k=[s*.21,1.568,.268]
   p.forEach((a,i)=>tri(a,p[(i+1)%p.length],k,['#b56f32','#cf7c2e','#ffc642','#f29b38','#ffd55a','#d18330','#dc8832','#a6532c'][i],gold,'#f5ab48'))
   fan(p,[0,1.495,-.208],bronze)
   // Contented dark slit eyes angled gently inward
   tri([s*.054,1.64,.324],[s*.212,1.678,.256],[s*.142,1.604,.306],ink)
   // Chunky folded crossed arms across the chest
   line([[s*.236,1.46,.13],[s*.23,1.398,.302],[s*.156,1.38,.34],[-s*.128,1.47,.344+.028*s]],.072,'#dc923c',.048)
 }
 tri([-.072,1.584,.338],[.074,1.584,.338],[0,1.56,.344],ink)

 // =========================================================================
 // 3. RIGHT BINS & WATER STATION + OVERHANGING BLOOMING PLANTER (PL-N1 East)
 // Preserves existing BINS (u=-.65, y=1.28) and WATER (u=.15, y=1.50) signs
 // at v=.012, and keeps the Fire extinguisher at u=.75 completely free.
 // =========================================================================
 face(3.4,50.3,Math.PI/2)
 surface(3.394,.002,5.488,.002,['#063b4c','#0e5d70','#0a6476','#1d7f89','#0b4b60'],7,9)
 for(const y of [.343,1.716,3.083,4.441])plate(0,y,.064,3.396,.122,.064,gold,.018,'#fffbc2')
 // Vertical brass corner guard along the front edge facing Seed Court
 plate(-1.67,2.74,.055,.075,5.42,.055,gold,.016,sun)
 // Beveled bronze & gold brackets framing existing BINS and WATER signs (at v=.008 behind .012)
 for(const [u,y,w,h] of [[-.65,1.28,1.047,.224],[.15,1.5,.851,.21]]){
   plate(u,y,.008,w,h+.04,.004,bronze,.032,gold)
   for(const s of sides)plate(u+s*(w/2+.022),y,.048,.044,h,.046,gold,.016,sun)
 }
 // Clean colorful Plum/Amber Waste Bin (u=-.9) & Olive-Emerald/Lime Recycling Bin (u=-.4)
 for(const i of [0,1]){
   const u=-.9+.5*i,c=i?'#188f62':'#4e2a70',cHi=i?'#26ad7a':'#683a8f',hood=i?'#a6ec4b':'#ff9d22'
   // Dark plinth shadow + faceted bin front panel + recessed lower service door
   plate(u,.03,.455,.49,.055,.04,ink,.01)
   plate(u,.435,.468,.488,.855,.014,c,.026,cHi)
   plate(u,.305,.482,.444,.49,.016,cHi,.022,ink)
   // Chunky chamfered sloped top hood with sunlit ridge
   plate(u,.938,.496,.498,.116,.132,hood,.03,sun)
   plate(u,.995,.435,.465,.052,.345,hood,.02,sun)
   if(i){
     // Recycling bin diamond bottle aperture with deep dark interior
     disc(u,.7,.478,.152,.152,hood,4,true)
     disc(u,.7,.562,.122,.122,'#140a22',4,true)
   }else{
     // Waste bin clean horizontal slot with amber surround
     plate(u,.7,.492,.392,.142,.022,hood,.016,sun)
     plate(u,.7,.498,.362,.112,.014,'#140a22',.018)
   }
   // Crisp ivory cup & bottle pictograms in relief on doors
   const cup=[[-.064,.435],[.064,.435],[.043,.28],[-.043,.28],[-.064,.435],[-.058,.405],[.058,.405]]
   const bottle=[[-.028,.462],[.028,.462],[.028,.408],[.06,.376],[.06,.272],[-.06,.272],[-.06,.376],[-.028,.408],[-.028,.46]]
   line((i?bottle:cup).map(([x,y])=>[x+u,y,.49]),.01,cream)
   // Chunky beveled brass foot pedal & door lock knob
   plate(u,.106,.532,.182,.072,.062,gold,.018,sun)
   gem(u+.178*(i?-1:1),.515,.488,.026,.026,.014,gold,6)
 }
 // Glowing cyan illuminated bottle-fill WATER station (u=.15)
 for(const s of sides)plate(.15+s*.218,.69,.168,.05,1.37,.162,'#a4d4f8',.024,'#eaf4ff')
 plate(.15,.592,.108,.425,1.16,.024,'#0d568c',.042,'#46c4ff')
 // Upper cobalt-blue droplet header panel
 plate(.15,1.275,.174,.452,.175,.138,'#3a7ae0',.034,'#e8f3ff')
 leaf([.15,1.212,.184],[.15,1.355,.186],.052,'#24f0ff','#d4ffff')
 // Glowing backlit cyan bottle-fill alcove (bright cyan-white core + bottle silhouette)
 plate(.15,.98,.118,.32,.25,.012,'#14a8f0',.02,'#70f4ff')
 plate(.15,.985,.124,.22,.2,.008,'#48e4ff',.016,'#c8ffff')
 const fillBottle=[[-.024,1.03],[.024,1.03],[.024,.992],[.048,.968],[.048,.882],[-.048,.882],[-.048,.968],[-.024,.992],[-.024,1.03]]
 line(fillBottle.map(([x,y])=>[x+.15,y,.132]),.009,'#e6ffff')
 // Glowing cyan overhead fill nozzle strip & translucent water shimmer
 plate(.15,1.072,.16,.26,.026,.038,'#98fcff',.006,'#ffffff')
 tQuad([.01,.87,.145],[.29,.87,.145],[.29,1.06,.145],[.01,1.06,.145],'#26e4ff','#26e4ff','#c4ffff','#c4ffff')
 tQuad([.135,.87,.152],[.165,.87,.152],[.16,1.06,.152],[.14,1.06,.152],'#ffffff','#ffffff','#78f8ff','#78f8ff')
 // Stainless drip grate with aqua shimmer glints & brushed metallic basin lip
 plate(.15,.85,.34,.41,.01,.165,'#2cc4e8',.004)
 for(let i=0;i<8;i++)plate(-.02+.049*i,.858,.355,.018,.008,.17,'#2d415e',.002)
 plate(.15,.808,.378,.49,.078,.042,'#cde9ff',.018,'#ffffff')
 // Overhanging sculpted wall planter box & overflowing blooming vines (u∈[-1.55,.32], y>=2.25)
 lathe(-.44,.155,[[2.42,.185,.14,ink],[2.67,.298,.196,'#6a3564'],[2.716,.304,.204,gold],[2.742,.296,.192,'#3e2246']],10)
 for(let i=0;i<5;i++){
   const u=-1.26+i*.395,y=2.48+.39*sin(i*1.47)
   line([[-.41,2.695,.2],[(u-.44)*.5,3.15,.235],[u,3.095,.235],[u-.092,y,.298]],.038,'#9ec630',.02)
   for(const s of sides){
     bevelLeaf([u,3.09,.242],[u+s*(.25+.07*cos(i)),3.4+.34*sin(1.75*i+s),.33],.15,s===1?wine:'#6c8e18',s===1?berry:'#b8de2c',s===1?'#ff648c':'#ecff70',gold,.07*s)
     leaf([u-.06,y+.168,.286],[u+.16*s,y-.14,.418],.112,s===1?'#b4e02a':'#eb265a','#ffbe96',-.06*s)
   }
   // Luminous glowing chartreuse-lime lantern bell-bud at each vine tip
   gem(u-.088,y-.045,.308,.07,.122,.084,'#e8ff42',6)
   star(u-.088,y-.045,.394,.055,cream)
 }

 // =========================================================================
 // 4. GOLDEN VAULTED ATRIUM ARCHES, SKYLIGHTS & WINGED-SEED PENDANTS
 // Strictly y <= 5.62 so nothing pokes into Level 1 (Loop floor at y = 6.0).
 // =========================================================================
 face(0,44)
 surface(5.994,3.154,5.494,1.407,['#42214e','#552049','#7c3856','#3d1840','#782b56'],9,3)
 plate(0,3.211,1.448,6,.106,.048,bronze,.014,gold)
 for(let i=-3;i<=3;i++){
   const u=.85*i
   for(const s of sides){
     line([[u,3.21,1.445],[u+s*.08,3.68,1.444],[u+s*.29,4.1,1.454],[u+s*.42,4.34,1.428]],.072,'#e37254',.022)
     leaf([u,3.495,1.466],[u+.32*s,3.99,1.456],.105,i%2?'#146c7d':'#9d4388',gold)
   }
   gem(u,3.382,1.482,.075,.134,.054,gold,6)
 }
 // Vaulted polygonal seed-case ceiling arches & stained-glass turquoise/chartreuse skylights
 face(0,0)
 for(let i=0;i<8;i++){
   const x=-8.98+i*1.5
   for(let j=0;j<4;j++){
     const z=45.42+j*1.82
     const skylight=(i>=4&&j<=1)||((i+j)%4===0&&i>=2)
     const c=skylight?'#1698a8':['#682850','#4f1d42','#421b4d','#802f52','#401b40'][(i+j*2)%5]
     const p=[x,5.572,z],q=[x+1.5,5.572,z],r=[x+1.5,5.572,z+1.82],t=[x,5.572,z+1.82]
     fan([p,q,r,t],[x+.75,5.298,z+.91],c,skylight?1.45:.62)
     if(skylight){
       // Glowing faceted aquamarine & gold skylight crystal insert
       const m=[x+.75,5.285,z+.91]
       tQuad([x+.28,5.48,z+.32],[x+1.22,5.48,z+.32],[x+1.22,5.48,z+1.5],[x+.28,5.48,z+1.5],aqua,'#8affea',sun,'#75ffda')
       tri([x+.25,5.52,z+.91],[x+.75,5.52,z+.28],m,'#24c6d4','#88fff2',aqua)
       tri([x+1.25,5.52,z+.91],[x+.75,5.52,z+1.54],m,'#a6e844',sun,'#54e8d2')
     }
     for(const s of sides){
       const a=[x+.75,5.085,z+.91],b=[x+.75+s*.75,5.599,z]
       const k=[x+.75+s*.33,5.128,z+.53]
       tri(a,k,b,bronze,'#fa9468',plum)
       tri(a,b,[x+.75+s*.1,5.38,z+.51],gold,plum,wine)
       line([a,k,b],.024,gold,.016)
       if((i+j)%3===0)leaf(a,[x+.75+s*.71,5.439,z+1.76],.22,j===1?'#cee036':'#0892a0',mint)
     }
   }
 }
 // Five suspended winged-seed blossom pendant lanterns (clear of the green crown)
 for(const [x,z,y,r] of [[5.81,45.711,4.218,.315],[5.357,45.912,4.698,.29],[6.174,45.99,4.43,.2],[3.23,46.809,4.431,.385],[2.69,46.734,4.012,.265]]){
   face(x,z,.65)
   line([[0,5.6,0],[0,y,0]],.02,gold)
   gem(0,y+.09,0,r*.34,r*.41,r*.34,gold,6)
   gem(0,y-r*.46,0,r*.38,r*.67,r*.38,'#ffbe14',7)
   gem(0,y-r*.48,0,r*.24,r*.48,r*.24,cream,6)
   star(0,y-r*.466,r*.378,r*.39,cream)
   for(const s of sides)for(const j of sides){
     bevelLeaf([0,y,0],[r*s,y-r*.48,j*r*.36],r*.225,'#7a2fa0',j===1?'#f594ff':'#b44fd0',sun,gold,.085*s)
   }
 }
 finish('details0','Seed Court • vault, rest bay and fountain')

 // =========================================================================
 // 5. WARM SUNLIT FLOOR, DAPPLED LIGHT POOLS, FOOTPRINTS & CHEVRONS
 // Note: under face(0,0), local u maps to plan x = -u, local v maps to plan z = v!
 // =========================================================================
 face(0,0)
 const fields=['#945274','#b3676e','#cc7b6d','#cf8782','#a85a6f','#9d5572','#9f6580','#7a4b69']
 for(let i=0;i<20;i++)for(let j=0;j<13;j++){
   const u=-11+i*.86,v=42.34+j*.884
   const p=[u,.008,v],q=[u+.86,.008,v],r=[u+.86,.008,v+.884],s=[u,.008,v+.884]
   const c=fields[(i*7+j*5+i*j)%8]
   // Warm diagonal sunlit pool across the open right walkway (u∈[-5.5,-1.5], v∈[44,51])
   const sunBand=Math.max(0,1-Math.hypot((u+3.3)*.42,(v-47.2)*.26))
   const k=(.74+.44*cos(i*.72+j*.89))*(1+.22*sunBand)
   tri(p,q,r,tint(c,.78),tint(c,k),c)
   tri(p,r,s,c,tint(c,.72+k*.54),tint(c,.66))
   if((i+2*j)%4===1&&u>-7.5&&u<-.5){
     const a=[u+.08,.0095,v+.14],b=[u+.78,.0095,v+.68]
     tri(a,[u+.31,.0095,v+.24],b,c,'#ffc86e','#f29a76')
     tri(a,b,[u+.5,.0095,v+.6],c,'#ffe288','#f7aa74')
   }
 }
 // Soft translucent sunlit leaf-dapple pools raking across the right walkway
 for(const [du,dv,rx,rz] of [[-2.6,45.8,1.05,.62],[-3.4,47.3,1.2,.68],[-2.1,48.6,.95,.58],[-4.6,49.4,1.15,.55],[-1.8,44.4,.95,.6]]){
   tDisc(du,.011,dv,rx,rz,'#ffe588',8,false,.25)
 }
 // Three-toed glowing visitor footprint inlays leading from foreground to the map
 for(let i=0;i<7;i++){
   const t=i/6,u=-7.56+3.049*t+.082*(-1)**i,v=50.937-4.064*t+.108*(-1)**i
   const c=i<5?'#ffc86a':mint
   disc(u,.012,v,.076,.07,c,7)
   for(let j=-1;j<=1;j++)disc(u+.09*cos(j*.797-.866),.013,v+.09*sin(j*.797-.866),.031,.041,c,6)
 }
 // Sweeping flush golden guide arc & crisp V-shaped directional brass chevrons
 const arcPts=[]
 for(let j=0;j<10;j++){
   const u=-4.18+.36*j,v=46.84-.021*j*j
   arcPts.push([u,.012,v])
   if(j<8)chevron(u,v,.36,-.042*j,.145,.014,gold,sun)
 }
 line(arcPts,.016,gold,.012)
 // Grounded baked contact shadows + glowing mint footlight halo under signpost
 for(const [x,v,r,d] of [[4.21,46.2,.72,.56],[7.624,45.932,1.76,.48],[3.635,49.647,.36,.62]]){
   disc(-x,.015,v,r,d,ink,14,false,2.74)
   disc(-x,.016,v,r*.8,d*.76,'#150d24',12)
 }
 tDisc(-4.2,.0175,46.2,.86,.68,mint,14,false,.15)
 // Sprouting golden-jade finials along the curving helix balcony facing Seed Court
 let prev=null
 for(const [s,x,y,z] of ctx.helix||[]){
   if(z<35||y>3.65){prev=null;continue}
   const a=Math.atan2(z-28,x),u=-13.85*cos(a),v=28+13.85*sin(a)
   const p=[u,y+1.094,v]
   if(prev)line([prev,p],.022,gold)
   prev=p
   if(Math.floor(s*2)%4===0){
     for(const k of sides)leaf([u,y+.938,v],[u+.16*k,y+1.235,v+.035],.052,jade,sun)
     gem(u,y+1.192,v,.044,.086,.048,sun,5)
   }
 }
 finish('details0','Seed Court • path to the spring')
 finishGlass('details0','Seed Court • skylight panes, water glow and sun dapples',.34)

 // =========================================================================
 // 6. CURIOUS ALIEN FAMILY & DISTANT BACKGROUND VISITORS (people0)
 // All portable guest props stay in people0 so Hide guests clears them cleanly.
 // =========================================================================
 function boots(x,y,v,k,c,seat=false){
   for(const s of sides){
     const a=x+s*.11*k,b=v+s*.082*k
     line([[a,y+.091*k,b],[a,y+.329*k,b],[a-s*.045*k,y+.506*k,b-(seat?.18:0)]],.062*k,c,.084*k)
     gem(a+.034*k,y+.081*k,b+.036*k,.125*k,.087*k,.111*k,c)
     disc(a+.036*k,y+.022*k,b+.039*k,.131*k,.105*k,ink)
     gem(a+.106*k,y+.094*k,b+.085*k,.058*k,.034*k,.04*k,gold)
   }
 }
 function eyes(x,y,z,w,c){
   for(const s of sides){
     const u=x+s*.416*w
     gem(u,y,z,.232*w,.352*w,.106*w,ink,8)
     gem(u+.056*w,y+.035*w,z+.09*w,.122*w,.206*w,.05*w,c)
     gem(u+.11*w,y+.15*w,z+.128*w,.06*w,.076*w,.036*w,'#fffce8',5)
   }
   tri([x-.092*w,y-.28*w,z],[x+.18*w,y-.22*w,z],[x+.082*w,y-.425*w,z+.008],ink,ink,rose)
 }
 function hand(x,y,z,c,k=1){
   gem(x,y,z,.076*k,.064*k,.072*k,c)
   gem(x+.022*k,y+.044*k,z+.038*k,.034*k,.05*k,.03*k,c,5)
 }

 // --- Tall Violet Crested Parent ---
 face(6.311,46.43,-.324)
 disc(0,.014,0,.365,.245,ink,10,false,3.13)
 boots(0,.006,0,1.15,plum)
 lathe(0,0,[[.176,.36,.285,plum],[.22,.372,.272,gold],[.285,.345,.25,'#c674b0'],[.78,.202,.188,'#563cb0',.069],[1.14,.258,.186,'#6440bc',.103],[1.23,.115,.105,plum,.129]],10)
 // Embroidered golden chevron hem trim & pleated tunic panels
 for(let j=0;j<5;j++){
   const x=(j-2)*.131
   leaf([.046+x*.546,1.038,.138],[x,.255+.086*cos(j*3),.188+.056*cos(j-2)],.092,'#7c52ac','#ffb452')
   tri([x-.05,.24,.28],[x+.05,.24,.28],[x,.32,.275],gold,gold,sun)
 }
 // Draped lemon-gold scarf & shoulder mantle
 leaf([.165,1.158,0],[-.39,.74,-.035],.115,gold,sun)
 leaf([.15,1.13,.08],[-.22,.82,.16],.095,'#ffd24c',cream)
 gem(.188,1.18,.014,.288,.165,.24,'#ffbe2e',8)
 // Lavender head + 5 swept-back pleated lavender-to-lilac crest fins
 gem(.24,1.435,.031,.306,.286,.238,'#c896ff',10)
 for(let j=0;j<5;j++){
   bevelLeaf([.32,1.56+.012*j,.098],[-.43-j*.035,1.21+j*.145,-.072],.122,'#5e3ea3',['#7650bc','#9668d4','#b588f2','#d6a5ff','#edbfff'][j],'#ffe8f4','#fff0fa',-.11)
 }
 eyes(.32,1.418,.24,.238,sun)
 for(const s of sides){
   line([[.115+s*.177,1.062,.029],[.11+s*.255,.801,.157],[.326+s*.105,.913,.273]],.105,'#8145ad',.074)
   hand(.33+s*.106,.932,.28,violet)
 }
 // Illustrated park brochure in hand + star-stamped woven basket of glowing treasures
 guide(.368,.854,.318,.31)
 lathe(-.173,.284,[[.359,.144,.095,bronze],[.58,.194,.13,'#f47d28'],[.615,.206,.136,gold],[.634,.195,.128,bronze]],8)
 line([[-.325,.602,.279],[-.282,.846,.262],[-.156,.884,.23],[-.024,.778,.27],[.004,.593,.278]],.024,gold)
 for(let j=0;j<3;j++)gem(-.254+j*.076,.646,.282,.062,.094,.05,[aqua,rose,sun][j],6)
 star(-.171,.484,.422,.084,sun)

 // --- Curious Pointing Turquoise-Crowned Kid ---
 face(5.366,46.64,-.18)
 disc(0,.015,0,.29,.195,ink,9,false,3.1)
 boots(0,.004,0,.79,plum)
 lathe(0,0,[[.182,.268,.21,bronze,-.061],[.22,.276,.214,sun,-.058],[.574,.154,.115,'#ff7238',.072],[.645,.136,.12,'#ffc84b',.08]],9)
 // Cozy flared apricot poncho with cream-gold chevron border trim
 leaf([.145,.642,.055],[-.35,.272,.118],.132,'#ff964f',sun)
 for(let j=-2;j<=2;j++)tri([-.06+j*.095,.23,.21],[.0+j*.095,.23,.21],[-.03+j*.095,.3,.2],sun,sun,cream)
 // Periwinkle head + 2 perky turquoise-mint head fins + cheek tufts
 gem(.102,.795,0,.242,.216,.196,'#92cefc',9)
 for(const j of [0,1]){
   bevelLeaf([.126,.842,.034],[-.36+j*.16,.915+.215*j,-.04],.105,'#146a9c',j?'#18b8a0':'#3c9be0',mint,'#c6fff4',-.085)
   leaf([.058,.697,.012],[-.22+j*.048,.55+j*.15,.022],.058,'#388bb2',mint)
 }
 eyes(.2,.818,.148,.172,sun)
 // Extended pointing sleeve & mitten hand aiming eagerly at the map pushbuttons
 line([[.018,.568,.089],[.216,.562,.158],[.402,.636,.096]],.066,'#ffc56e',.04)
 hand(.426,.65,.092,'#aebeff',.86)
 line([[.432,.66,.086],[.566,.658,.032]],.028,'#d4d2ff',.018)

 // --- Seated Companion Kid with Persimmon Spindle Hat & Boxed Hover-Skiff ---
 face(7.035,46.188,-.25)
 boots(0,.207,.096,.734,'#5a2e63',true)
 lathe(0,-.156,[[.518,.228,.16,gold],[.567,.222,.175,'#155e6a'],[.822,.132,.112,'#22a298'],[.852,.138,.115,gold]],8)
 gem(0,1.018,-.138,.216,.226,.194,'#452251',9)
 gem(.046,1.012,-.024,.175,.166,.115,'#120a24',9)
 for(const s of sides){
   // Glowing golden coin-eyes inside the dark hood
   gem(.048+s*.064,1.036,.09,.028,.052,.018,sun,6)
   line([[s*.148,.801,-.112],[s*.186,.676,.018],[s*.162,.661,.121]],.06,jade,.042)
   hand(s*.154,.644,.125,violet,.76)
 }
 // Tall persimmon-coral pointed spindle hat with broad golden brim & finial bead
 lathe(0,-.128,[[1.087,.276,.212,gold],[1.136,.264,.196,'#ff8636'],[1.295,.104,.116,'#f04848',-.07],[1.385,.022,.022,gold,-.122]],9)
 gem(-.124,1.4,-.128,.044,.062,.046,gold,6)
 // Miniature boxed pink hover-skiff on velvet base inside a clear faceted display case
 plate(0,.617,.188,.308,.056,.172,wine,.024,gold)
 line([[-.148,.642,.17],[-.148,.816,.17],[.148,.816,.17],[.148,.642,.17]],.008,'#b4fff2')
 line([[-.148,.642,.085],[-.148,.816,.085],[.148,.816,.085],[.148,.642,.085]],.006,mint)
 for(const s of sides)line([[s*.148,.816,.085],[s*.148,.816,.17]],.007,'#b4fff2')
 skiff(0,.714,.132,.118)
 // Translucent glass display box panes (kept in people0 so Hide guests clears them!)
 tQuad([-.146,.644,.17],[.146,.644,.17],[.146,.814,.17],[-.146,.814,.17],'#b8fff5','#e8ffff','#ffffff','#a8fff0')
 tQuad([-.146,.814,.17],[.146,.814,.17],[.146,.814,.085],[-.146,.814,.085],'#e8ffff','#ffffff','#a8fff0','#b8fff5')
 for(const s of sides)tQuad([s*.146,.644,.085],[s*.146,.644,.17],[s*.146,.814,.17],[s*.146,.814,.085],'#9cf8ee','#d4ffff','#ffffff','#9cf8ee')

 // --- Distant Background Life (visible through the sunny right arch gap) ---
 // 1. Tiny distant visitor pushing a cheerful glowing hover-cart on dry concourse floor
 face(-6.8,42.2,.6)
 disc(0,.015,0,.32,.26,ink,8,false,2.5)
 lathe(0,0,[[.08,.22,.18,plum],[.75,.14,.12,'#6b45b8'],[1.06,.16,.13,gold]],7)
 gem(.05,1.26,.02,.18,.18,.16,'#c290ff',7)
 for(let j=0;j<3;j++)leaf([.1,1.34,.04],[-.26,1.16+j*.11,-.04],.075,'#8d5ed1','#f2c8ff')
 // Little rolling/hovering crate-cart ahead of the distant visitor
 plate(.42,.38,.12,.48,.24,.32,'#268e8a',.03,gold)
 line([[.18,.68,.12],[.22,.48,.12]],.025,gold)
 for(let j=0;j<3;j++)gem(.32+j*.11,.54,.12,.06,.075,.06,[amber,mint,rose][j],5)
 // 2. Pair of tiny distant balcony visitors leaning along the curved helix rail
 const hPt=(ctx.helix||[]).find(([,x,y,z])=>x<-3.2&&x>-6.5&&z>38&&y>2.3&&y<4.6)
 if(hPt){
   const [,hx,hy,hz]=hPt
   for(const [dx,dz,cloak] of [[0,0,'#6e48b8'],[.52,.22,'#54369a']]){
     face(hx+dx,hz+dz,2.5)
     lathe(0,0,[[hy+.04,.2,.16,plum],[hy+.78,.13,.12,cloak],[hy+1.04,.14,.12,gold]],6)
     gem(0,hy+1.22,.02,.16,.16,.14,'#c596ff',6)
     leaf([.05,hy+1.3,.02],[-.24,hy+1.22,-.04],.07,'#9568d6','#f0ccff')
   }
 }
 finish('people0','Seed Court • choosing the next stop')
 finishGlass('people0','Seed Court • skiff display case glass',.26)
}
