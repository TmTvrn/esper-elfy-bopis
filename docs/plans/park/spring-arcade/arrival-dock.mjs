// The lantern launch. Plan coordinates throughout, +z towards the hotel.
import * as T from 'three'
import {ctx, tau, cos, sin} from './model.mjs'

const pi=Math.PI, sides=[-1,1], up=[0,1,0]
const navy='#26183f',ink='#17112e',plum='#55284e',violet='#583687',rose='#df245e',peach='#ff9575'
const brass='#ac5027',gold='#ffac35',sun='#fff685',cream='#fff4bc',white='#ffffff'
const petrol='#144363',teal='#009298',ice='#4bf9ed',mint='#acffe4'
const add=(p,v,r=1)=>p.map((x,i)=>x+r*v[i]),sub=(p,q)=>add(p,q,-1),mix=(p,q,s)=>add(p,sub(q,p),s)
const unit=p=>p.map(x=>x/(Math.hypot(...p)||1)),cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const around=(n,f)=>Array.from({length:n},(_,i)=>f(tau*i/n,i))
const noise=i=>.5+.5*sin(17.61*i+cos(4.53*i))

export function arrivalDock(){
 const site=ctx.group('Site'), people=ctx.group('peopleSite')
 const palette=new Map(),rgb=c=>{
   if(typeof c!=='string')return c
   if(!palette.has(c))palette.set(c,new T.Color(c).toArray())
   return palette.get(c)
 }
 const shade=(c,m)=>rgb(c).map(v=>v*m)
 const pos=[],color=[],glass=[],translucent=[]
 let world=p=>p
 function at(x,y,z,angle,s,fn){
   const parent=world,u=cos(angle),v=sin(angle)
   world=([i,j,k])=>parent([x+s*(i*u-k*v),y+s*j,z+s*(i*v+k*u)])
   fn()
   world=parent
 }
 function tri(a,b,c,A,B=A,C=A){
   pos.push(...world(a),...world(b),...world(c))
   color.push(...rgb(A),...rgb(B),...rgb(C))
 }
 function quad(a,b,c,d,A,B=A,C=A,D=A){tri(a,b,c,A,B,C);tri(c,d,a,C,D,A)}
 function filter(a,b,c,A,B=A,C=A){
   glass.push(...world(a),...world(b),...world(c))
   translucent.push(...A,...B,...C)
 }
 function flush(g,name){
   for(const [points,colors,alpha] of [[pos,color,false],[glass,translucent,true]]){
     if(!points.length)continue
     const geo=new T.BufferGeometry()
     geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
     geo.setAttribute('color',new T.Float32BufferAttribute(colors,alpha?4:3))
     const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:alpha,depthWrite:!alpha})
     m.forceSinglePass=true
     const o=new T.Mesh(geo,m)
     o.name=name+(alpha?' · glass and shadows':'');o.scale.z=-1;g.add(o)
     points.length=colors.length=0
   }
 }
 function shadow(x,y,z,w,d,o=.6,c=navy){
   const ring=around(12,a=>[x+cos(a)*w,y,z+sin(a)*d])
   ring.forEach((p,i)=>filter([x,y,z],p,ring[(i+1)%12],[...rgb(c),o],[...rgb(c),0],[...rgb(c),0]))
 }
 function belt(a,b,c,d=c){
   for(let i=0;i<a.length;i++){
     const j=(i+1)%a.length,f=.77+.24*cos(tau*(i+.5)/a.length+1.4)
     quad(a[i],a[j],b[j],b[i],shade(c,f),shade(c,f*.9),shade(d,f),shade(d,f*1.09))
   }
 }
 function lathe([x,y,z],tbl,n=8){
   let prev,base,lo
   for(const [h,w,d,c,u=0,v=0] of tbl){
     const pt=[x+u,y+h,z+v],row=w?around(n,a=>add(pt,[w*cos(a),0,d*sin(a)])):null
     if(lo){
       if(prev&&row)belt(prev,row,lo,c)
       else (prev||row).forEach((p,i,list)=>tri(p,list[(i+1)%n],prev?pt:base,prev?lo:c,shade(prev?lo:c,.83),prev?c:lo))
     }
     prev=row;base=pt;lo=c
   }
 }
 function gem(p,w,h,d,c,t=shade(c,1.38),n=7){
   if(Math.max(w,h,d)<.069){
     lathe(p,[[-h,0,0,shade(c,.47)],[0,w,d,c],[h,0,0,t]],Math.min(n,5))
     return
   }
   lathe(p,[[-h,0,0,shade(c,.4)],[-.48*h,.85*w,.85*d,shade(c,.7)],[.22*h,w,d,c],[.73*h,.73*w,.73*d,t],[h,0,0,t]],n)
 }
 function box([x,y,z],w,h,d,c,t=shade(c,1.1)){
   const a=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>[x+i*w/2,y-h/2,z+j*d/2]),b=a.map(p=>add(p,up,h))
   belt(a,b,shade(c,.63),c);quad(...a,shade(c,.48));quad(...b,t)
 }
 function wire(pts,r,c,n=4){
   let prev,v
   pts.forEach((p,i)=>{
     const t=unit(sub(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)]))
     const u=unit(cross(t,v||(Math.abs(t[1])>.9?[1,0,0]:up)))
     v=cross(u,t)
     const ring=around(n,a=>add(add(p,u,r*cos(a)),v,r*sin(a)))
     if(prev)belt(prev,ring,c,shade(c,1.25))
     prev=ring
   })
 }
 function blade(a,b,v,c,t=cream,offset=[0,.07,-.04]){
   const center=add(mix(a,b,.42),offset),m=add(center,offset)
   for(const s of sides){
     const q=add(center,v,s),f=shade(c,s===1?.73:1.14)
     tri(a,q,m,shade(c,.45),f,t);tri(m,q,b,c,f,t);tri(a,q,b,c,f,t)
   }
 }
 function lantern(x,y,z,r){
   at(x,y,z,0,r,()=>{
     lathe([0,0,0],[[-.64,0,0,gold],[-.48,.1,.1,brass],[-.43,.12,.12,gold],[.07,.51,.51,sun],[.12,.53,.53,gold],[.35,.12,.12,brass],[.41,0,0,sun]],6)
     for(let i=0;i<6;i++){
       const a=i*tau/6,p=(h,d)=>[cos(a)*d,h,sin(a)*d]
       tri(p(-.42,.13),p(.08,.52),p(.02,.53),peach,white,cream)
       tri(p(-.44,.115),p(.079,.52),[cos(a+tau/6)*.52,.079,sin(a+tau/6)*.52],gold,i%2?cream:white,i%2?sun:gold)
       wire([p(-.46,.1),p(.1,.535),p(.37,.12)],.022,brass)
     }
     gem([0,-.57,0],.08,.12,.08,gold,white,5)
   })
 }
 // Flat enamel on a vertical face, always seen riding in a rose crescent.
 function seal(x,y,z,s){
   at(x,y,z,0,s,()=>{
     let prev
     for(let i=-5;i<=5;i++){
       const u=i/5,a=[u,.68*u*u-.35,0],b=[u,.99*u*u-.66,0]
       if(prev)quad(prev[0],a,b,prev[1],peach,gold,rose,rose)
       prev=[a,b]
     }
     gem([0,.08,-.03],.466,.456,.046,gold,sun,9)
     for(const d of sides)gem([d*.173,.127,-.086],.073,.114,.016,ink,ink,5)
     tri([-.1,0,-.09],[.1,0,-.09],[0,-.113,-.09],plum)
   })
 }
 // Paving meets the diagonal inlay that continues back to the viaduct in arrival.mjs.
 for(let i=0;i<12;i++)for(let j=0;j<10;j++){
   const x=18.2+i*1.65,z=-40+j*1.3,h=.04
   const c=shade(j%4===0?'#cf806e':'#f3ad83',.86+.15*noise(i*17+j))
   quad([x,h,z],[x+1.65,h,z],[x+1.65,h,z+1.3],[x,h,z+1.3],c,shade(c,1.03),c,shade(c,.95))
 }
 for(let i=0;i<24;i++){
   const x=18.2+i*.825
   box([x+.409,-.127,-40.015],.816,.302,.22,i%3?violet:plum)
   box([x+.41,.036,-40.051],.82,.03,.134,gold,sun)
   if(i>3&&i%3===0)gem([x,.093,-40.07],.11,.075,.103,gold,sun,4)
 }
 for(const [u,v,c] of [[0,.045,gold],[.045,.077,navy],[.077,.48,'#12cbcb'],[.48,.51,petrol],[.51,.565,gold]]){
   quad([21,.055,-40+u],[38,.055,-40+u],[38,.055,-40+v],[21,.055,-40+v],c,c,shade(c,1.2),shade(c,1.2))
 }
 // The landing tongue has a square end, a thick apron and a string of pearl studs.
 const end=[21,.056,-40],axis=[-.879,0,.476],right=[.476,0,.879]
 const edge=(u,k,h)=>add(add(add(end,axis,u),right,k),up,h)
 for(let i=0;i<5;i++){
   const a=edge(i,-1.36,0),b=edge(i+1,-1.36,0)
   quad(a,b,add(b,up,-.24),add(a,up,-.24),gold,cream,plum,violet)
   gem(edge(i+.48,-.51,.014),.11,.052,.106,gold,cream,5)
 }
 quad(edge(0,-1.36,0),edge(0,1.36,0),edge(0,1.36,-.22),edge(0,-1.36,-.22),gold,cream,plum,violet)

 // Lifted corners. Each radial panel runs from a high centre ridge to one of
 // sixteen perimeter points. The lower pleats return to the column capital.
 function parasol(x,index){
   const z=-37
   shadow(x,.064,z,3.68,3.9,.59)
   shadow(x,.067,z,.99,.78,.89)
   lathe([x,0,z],[[.04,.46,.46,navy],[.23,.427,.427,plum],[.33,.37,.37,gold],[.42,.35,.35,cream],[.45,.306,.306,petrol],[1.86,.264,.264,teal],[3.24,.27,.27,petrol],[3.29,.357,.357,brass],[3.46,.375,.375,gold],[3.53,.42,.42,cream],[3.58,.44,.44,brass]],10)
   for(const d of sides){
     blade([x,2.71,z+d*.3],[x,3.21,z+d*.3],[.099,0,0],gold,cream,[0,0,d*.032])
   }
   const ribs=[],eaves=[]
   for(let j=0;j<=16;j++){
     const a=j*tau/16+pi/4,k=1/Math.max(Math.abs(cos(a)),Math.abs(sin(a)))
     const u=cos(a)*k,v=sin(a)*k,corner=Math.abs(u*v)
     const pt=(r,y)=>[x+u*r*1.994,y,z+v*(1.21+1.47*r)]
     const rim=pt(1,3.82+.296*corner*corner)
     const roof=[pt(.005,5.02+.34*Math.abs(v)),pt(.19,4.62+.22*Math.abs(v)),pt(.49,4.235+.13*corner),pt(.76,3.974+.157*corner),rim]
     const underside=[[x+.32*cos(a),3.46,z+.32*sin(a)],[x+.62*cos(a),3.68,z+.69*sin(a)],pt(.54,3.86+.06*corner),add(rim,up,-.075),rim]
     const color=[navy,'#542394','#6747c0','#377ddd','#85d8ff']
     if(j){
       const prev=ribs[j-1]
       for(let t=0;t<4;t++){
         const pink=(j%8===6||j%8===7)&&t>0
         const c=pink?rose:color[t],d=pink?peach:color[t+1],m=.67+.45*noise(8*j+t)
         quad(prev.roof[t],roof[t],roof[t+1],prev.roof[t+1],shade(c,m),c,shade(d,m),d)
         quad(prev.underside[t],underside[t],underside[t+1],prev.underside[t+1],
           [plum,'#56234e',navy,brass][t],shade(plum,.6),[violet,navy,plum,gold][t],t===3?gold:'#893953')
       }
     }
     if(j%4===0||j%4===2)wire(roof,.046,gold,5)
     if(j<16&&(!index||j%2===0))wire(underside.slice(0,4),j%2?.019:.036,j%2?'#a65542':gold)
     ribs.push({roof,underside});eaves.push(rim)
   }
   wire(eaves,.045,gold,5)
   wire(eaves.map(p=>add(p,up,-.081)),.031,brass)
   wire([[x,5.36,z-1.21],[x,5.155,z-.58],[x,5.087,z],[x,5.155,z+.58],[x,5.36,z+1.21]],.067,gold)
   for(const s of sides){
     const curl=[]
     for(let j=0;j<=10;j++){
       const a=4.72+j*.515,r=.29-.016*j
       curl.push([x+.012,5.63+r*sin(a),z+s*(1.21+r*cos(a))])
     }
     wire(curl,.066,gold,6);gem(curl[10],.079,.079,.079,sun,white,5)
   }
   const lx=x+.59,lz=z-1.64
   wire([[lx,3.94,lz],[lx,3.455,lz]],.025,brass)
   lantern(lx,3.16,lz,.83)
   const c=[rose,'#126bc9','#f57229','#6e43bd',teal][index],bx=x+.82
   wire([[x,3.04,z],[x+1.23,3.04,z]],.03,gold)
   const flag=[[bx-.33,3.04,z],[bx+.33,3.04,z],[bx+.33,1.81,z],[bx,2.024,z-.04],[bx-.33,1.81,z]]
   quad(flag[0],flag[1],flag[2],flag[3],shade(c,.65),c,c,shade(c,1.14))
   tri(flag[3],flag[4],flag[0],c,c,shade(c,.65))
   wire([...flag,flag[0]],.023,gold);seal(bx,2.528,z-.06,.254)
 }
 for(const [i,x] of [21,25,29,33,37].entries())parasol(x,i)
 // Raised letters on a double-sided tablet. Angled towards boats approaching from the west.
 at(29,3.05,-40,-.36,1,()=>{
   box([0,0,0],3.87,1.01,.164,gold,cream)
   box([0,0,0],3.77,.925,.209,navy)
   for(const s of sides){
     wire([[s*1.38,.477,0],[s*1.38,.707,.07],[s*1.38,.817,1.16]],.04,gold)
     at(0,0,0,s<0?pi:0,1,()=>{
       const glyphs=[
         [[0,0],[0,1],[.44,1],[.74,.77],[.74,.23],[.44,0],[0,0]],
         [[.2,0],[0,.22],[0,.77],[.2,1],[.55,1],[.75,.77],[.75,.22],[.55,0],[.2,0]],
         [[.7,.76],[.51,1],[.2,1],[0,.76],[0,.24],[.2,0],[.51,0],[.7,.24]],
         [[0,1],[0,0],[0,.42],[.65,1],[.185,.58],[.71,0]]
       ]
       glyphs.forEach((pts,i)=>wire(pts.map(([u,v])=>[-1.58+.664*i+u*.56,(v-.5)*.542,-.161]),.066,cream,6))
       seal(1.34,.014,-.13,.391)
     })
   }
 })
 flush(site,'South landing · pennants and lantern parasols')
 // Broken blue facets on the existing twelve-sided lake. The colour goes dark
 // under the launch and shallows again at the landing edge.
 function lake(u,v){
   const x=21+22*u,z=-46+11*v
   const m=Math.max(0,1-Math.hypot((x-23.3)/3.1,(z+42)/2.1))
   const c=mix(rgb('#123974'),rgb('#1ebfc4'),Math.min(1,.36+v*.55+Math.abs(u)*.26))
   return [[x,.034,z],shade(c,(.62+.48*noise(u*13+v*31))*(1-.81*m))]
 }
 let last
 for(let j=0;j<=22;j++){
   const v=2*j/22-1
   let w=1
   for(let i=0;i<12;i++){
     const a=tau*(i+.5)/12
     if(cos(a)>0)w=Math.min(w,(cos(pi/12)-v*sin(a))/cos(a))
   }
   const row=Array.from({length:33},(_,i)=>lake(w*(i/16-1),v))
   if(last)for(let i=0;i<32;i++){
     const [a,b,c,d]=[last[i],last[i+1],row[i+1],row[i]]
     quad(a[0],b[0],c[0],d[0],a[1],b[1],c[1],d[1])
   }
   last=row
 }
 function ripple(x,z,w,d,count,c){
   for(let i=0;i<count;i++){
     const a=tau*i/count,r=.91+noise(i*1.5)*.13
     const p=(k,b)=>[x+w*k*cos(a+b),.047,z+d*k*sin(a+b)]
     tri(p(r,0),p(r+.042,.024),p(r,.25*noise(i)+.036),c,ice,teal)
   }
 }
 for(let j=0;j<6;j++){
   for(let i=0;i<17;i++){
     const x=21+3.31*j+(noise(i+j)-.55)*.49-.24*i,z=-40.25-.283*i+.12*noise(i*2)
     const h=.047+noise(i)*.002,r=.083+.259*noise(i+j)
     quad([x-r,h,z],[x,h,z+.061],[x+r,h,z+.067],[x-.02,h,z-.041],teal,gold,i%2?gold:cream,peach)
   }
 }
 for(const [x,z] of [[32,-46],[37,-48],[39,-44.5]]){
   ripple(x,z,1.025,.67,27,white)
   lathe([x,0,z],[[.03,.38,.38,navy],[.17,.487,.487,brass],[.211,.496,.496,gold],[.274,.386,.386,sun],[.31,.17,.17,plum],[.55,.08,.08,gold]],9)
   lantern(x,.796,z,.517)
   gem([x,1.178,z],.118,.203,.118,rose,cream,6)
 }
 // A shoal of prismatic petals and one little lantern swimmer.
 for(let i=0;i<14;i++){
   const x=19.16+1.63*noise(i),z=-40.89-.6*noise(i+7)
   for(let j=0;j<4;j++)blade([x,.052,z],[x+.076*cos(j*pi/2),.069,z+.076*sin(j*pi/2)],[.026,.006,.029],rose,peach,[0,.01,0])
 }
 at(20.51,.082,-42.42,-.6,.73,()=>{
   gem([0,0,0],.261,.09,.138,'#2161b4',ice)
   for(const s of sides){
     blade([-.15,0,0],[-.4,.088,s*.125],[0,.042,0],teal,mint)
     blade([.085,0,.041*s],[-.126,.066,.22*s],[.049,0,0],violet,ice)
     gem([.157,.053,.08*s],.042,.04,.024,ink,cream,5)
   }
 })
 flush(site,'Glacier shallows and approach beacons')

 // At rest the launch sits diagonally, with the only door and bridge facing the dock.
 const moored=fn=>at(23.25,0,-42.21,-.6435011,1,fn)
 function eye(x,y,z,r){
   gem([x,y,z],r,r*1.24,r*.61,ink,'#3e2757',9)
   gem([x-r*.21,y+r*.51,z-r*.47],r*.341,r*.33,r*.22,white,white,6)
   gem([x+r*.31,y-r*.18,z-r*.61],r*.129,r*.129,r*.1,ice,white,5)
 }
 function smile(x,y,z,w){
   tri([x-w,y,z],[x+w,y,z],[x,y-w*.87,z-.006],ink,ink,rose)
   tri([x-.47*w,y-w*.411,z-.009],[x+w*.35,y-w*.49,z-.009],[x,y-.8*w,z-.008],peach,rose,peach)
 }
 function pilot(x,y,z,r){
   at(x,y,z,0,r,()=>{
     gem([0,0,0],.235,.242,.213,gold,sun,10)
     for(const s of sides){
       eye(s*.09,.041,-.189,.041)
       blade([.036*s,-.166,-.035],[.318*s,.271,-.043],[.049,.063,-.029],rose,cream,[.087*s,.003,-.047])
     }
     smile(0,-.018,-.217,.046);seal(0,-.15,-.207,.18)
   })
 }
 function drive(x,z,w,d,s){
   // Inset annular turbine, pitched outward at the sill. The hanging vanes
   // are actual open fins, with gaps through to the luminous inner rotor.
   const point=(a,r,h)=>[x+w*r*cos(a),h+.116*r*sin(a)*s,z+d*r*sin(a)]
   const bands=[[.47,.245,ice],[.65,.2,white],[.738,.192,ice],[.768,.209,petrol],[.925,.273,ink],[1,.323,gold],[1,.384,teal],[.928,.474,ice],[.671,.546,petrol]]
   for(let i=0;i<16;i++){
     const a=i*tau/16,b=a+tau/16
     for(let j=1;j<bands.length;j++){
       const [r,y,c]=bands[j-1],[q,h,t]=bands[j]
       quad(point(a,r,y),point(b,r,y),point(b,q,h),point(a,q,h),c,shade(c,.83),t,t)
     }
     tri(point(a,.76,.217),point(a+.12,.94,.312),point(a+.31,.84,.277),teal,ice,petrol)
     tri(point(a,.47,.245),point(b,.47,.245),[x,.26,z],ice,mint,white)
   }
   ripple(x,z,w*1.37,d*1.37,32,ice);ripple(x,z,w*1.62,d*1.62,27,white)
   for(let i=0;i<13;i++){
     const a=i*tau/13
     const spray=(b,r,y)=>point(b,r,y-.116*r*sin(b)*s)
     tri(spray(a,1,.049),spray(a+.07,1.21,.082),spray(a+.1,1.26,.08+noise(i)*.109),teal,ice,white)
   }
 }
 function caseBox(x,y,z,s,c){
   at(x,y,z,0,s,()=>{
     box([0,.26,0],.783,.47,.48,c)
     box([0,.48,0],.805,.143,.508,shade(c,1.36))
     box([0,.408,0],.819,.03,.514,gold)
     for(const a of sides){
       box([a*.236,.285,0],.053,.544,.526,plum)
       box([a*.236,.386,-.279],.087,.098,.036,gold)
       for(const b of sides)for(const h of [.069,.49])gem([a*.366,h,b*.211],.066,.058,.057,gold,cream,5)
     }
     wire([[-.096,.55,0],[-.094,.63,0],[-.062,.66,0],[.083,.66,0],[.093,.55,0]],.022,gold)
     seal(0,.237,-.251,.152)
     wire([[.36,.474,-.23],[.437,.44,-.242],[.452,.34,-.274]],.011,gold)
     box([.448,.28,-.275],.087,.14,.017,cream)
     seal(.449,.287,-.29,.041)
   })
 }
 moored(()=>{
   shadow(0,.041,0,3.61,1.83,.93,ink)
   const sections=[[-2.82,.13,1.635,1.543],[-2.975,.194,1.484,1.278],[-2.99,.258,1.288,1.03],[-2.835,.44,1.13,.692],[-2.527,.617,1.015,.471],[-2.015,.799,.916,.336],[-1.512,.922,.867,.295],[-.66,.995,.84,.265],[.51,.989,.839,.265],[1.18,.983,.89,.281],[1.947,.902,1.004,.305],[2.56,.689,1.048,.477],[3.078,.25,1.059,.77],[3.211,.04,1.093,.981]]
   for(const s of sides){
     let last
     const edge=[],rail=[]
     for(const [i,[x,w,h,b]] of sections.entries()){
       const door=s===1&&(i===7||i===8)
       const top=door?.47:h
       const pts=[[x,b,0],[x,b+.026,s*w*.66],[x,b+(top-b)*.31,s*w*.926],[x,top-.053,s*w],[x,top,s*w],[x,top,s*(w-.078)],[x,Math.max(b,.421),s*w*.83]]
       if(last)for(let j=0;j<6;j++){
         const a=[ink,navy,'#781242',brass,gold,'#932648'][j],b=[navy,'#69173a',rose,cream,cream,plum][j]
         quad(last[j],pts[j],pts[j+1],last[j+1],shade(a,.8),a,shade(b,.78+.38*noise(i)),b)
       }
       last=pts;edge.push(pts[4])
       if(i>=5&&i<=11)rail.push(add(pts[4],up,.095))
     }
     wire(edge,.035,gold,6)
     if(s===-1)wire(rail,.021,cream)
     for(const [a,b] of [[-1.94,-.68],[.56,1.85]]){
       wire([[a,.815,.88*s],[a+.069,.957,.881*s],[b-.057,.957,.931*s],[b,.83,.93*s]],.029,cream,5)
     }
     const stripe=[[-2.66,.688,.591],[-2.14,.52,.801],[-1.45,.501,.922],[-1.008,.687,.987],[-.69,.681,1.002]]
     for(let j=1;j<stripe.length;j++){
       const p=([x,y,z])=>[x,y,s*z],a=p(stripe[j-1]),b=p(stripe[j])
       quad(a,b,add(b,up,.068),add(a,up,j===1?.017:.09),gold,cream,cream,gold)
     }
     wire([[1.313,.54,s*.682],[1.385,.458,s*1.003],[1.652,.404,s*1.163]],.083,brass,6)
     drive(1.59,s*1.158,.772,.448,s)
     blade([.618,.442,s*1.234],[2.806,.879,s*1.272],[.026,.166,s*.22],teal,mint,[.187,.159,s*.12])
     wire([[.619,.44,s*1.23],[1.17,.756,s*1.421],[1.83,.893,s*1.509],[2.79,.881,s*1.272]],.032,gold)
   }
   box([-.017,.401,0],4.036,.114,1.68,navy,'#90506f')
   box([2.272,.746,0],.816,.399,1.17,plum)
   caseBox(2.342,.95,-.179,.843,'#8a49a2')
   drive(-1.76,0,.637,.608,0)
   lathe([-2.33,0,-.135],[[.49,.092,.092,navy],[.874,.083,.083,brass],[1,.257,.244,rose],[1.046,.293,.264,gold],[1.056,0,0,sun]])
   pilot(-2.33,1.23,-.135,.934)
   wire([[-2.288,1.073,0],[-2.292,1.33,0],[-2.393,1.574,0],[-2.495,1.576,0]],.031,gold)
   gem([-2.485,1.57,0],.042,.065,.039,sun,white)
   seal(-1.674,.699,-.93,.152)
   // The rear shell seats are staggered to give both passengers a view.
   for(const [x,z] of [[-1.09,-.418],[-1.09,.418],[.922,.418],[1.414,-.418]]){
     box([x,.568,z],.635,.213,.68,plum)
     gem([x,.682,z],.39,.132,.354,'#b53f33',peach,9)
     lathe([x,0,z],[[.61,.157,.333,plum,.273],[1.074,.162,.349,'#ba483f',.387],[1.212,.133,.327,'#ef7448',.433],[1.253,0,0,peach,.433]],8)
     wire([[x+.186,.69,z-.291],[x+.332,1.169,z-.29],[x+.384,1.261,z-.23],[x+.384,1.261,z+.23],[x+.332,1.169,z+.29],[x+.186,.69,z+.291]],.021,gold)
   }
   // Hinged glass roof opens aft. Longitudinal ribs support a coloured strip
   // of transparent, faceted glass with an open view through to the passengers.
   const canopy=(t,v)=>[2.341-2.56*t+.174*v*v,1.026+1.487*(1-(1-t)**2)-.259*v*v*(.15+t)+.036*sin(5*t),v*(.79+.28*sin(pi*t))]
   for(let j=0;j<=8;j++){
     const v=j/4-1,path=[]
     for(let i=0;i<=10;i++){
       const t=i/10,p=canopy(t,v)
       path.push(p)
       if(i&&j){
         const a=canopy(t-.1,v-.25),b=canopy(t-.1,v),c=canopy(t,v-.25)
         const l=[...rgb(j%3?'#2facff':'#9557f1'),.48],k=[...rgb(ice),.259],f=[...rgb(cream),.521]
         filter(a,b,p,l,k,i===10?f:l);filter(p,c,a,k,i===7?f:l,k)
       }
     }
     if(j%4===0)wire(path,j===4?.033:.055,gold,6)
   }
   for(const t of [0,.44,1])wire(Array.from({length:9},(_,i)=>canopy(t,i/4-1)),.034,t===1?cream:gold)
   for(const s of sides){
     gem([2.34,1.035,s*.788],.173,.118,.115,gold,cream)
     wire([[1.64,.941,s*.875],[1.802,1.318,s*.879],canopy(.36,s)],.039,brass,5)
   }
   const a=[-.64,.474,1.006],b=[.495,.474,1.006],c=[.51,.067,3.15],d=[-.63,.067,2.31]
   quad(a,b,c,d,plum,violet,peach,peach)
   for(const [p,q] of [[a,d],[b,c]]){
     wire([p,q],.044,gold);wire([add(p,up,-.092),add(q,up,-.092)],.048,petrol)
   }
   for(let i=1;i<=5;i++)wire([mix(a,d,i/6),mix(b,c,i/6)],.015,cream)
 })
 flush(site,'Cherry lantern · hinged roof and twin ring fans')
 // Foreground luggage glides on individual pucks. A corner of the striped
 // scarf has been shut in the lid of the big trunk.
 function sled(x,z,r,c,hat){
   at(x,.069,z,-.46,r,()=>{
     shadow(0,0,0,.735,.552,.95)
     shadow(0,.002,0,.38,.284,.79,ice)
     lathe([0,0,0],[[.044,0,0,white],[.069,.213,.161,ice],[.106,.247,.184,petrol],[.156,.49,.335,navy],[.219,.581,.391,brass],[.271,.594,.396,gold],[.294,.559,.368,cream],[.297,0,0,plum]],12)
     caseBox(0,.292,0,1.08,c)
     for(let i=0;i<12;i++)gem([.572*cos(i*pi/6),.23,.39*sin(i*pi/6)],.016,.021,.017,sun,cream,4)
     if(!hat)return
     lathe([.027,.891,0],[[0,.185,.17,plum],[.034,.226,.203,gold],[.196,.231,.206,'#a244bd'],[.221,.244,.21,gold],[.258,.234,.209,'#e98cfb'],[.266,0,0,'#bf66d5']],11)
     wire([[-.062,1.15,0],[-.034,1.216,0],[.096,1.216,0],[.117,1.15,0]],.018,gold)
     seal(.02,1.03,-.214,.11)
     const pts=[[-.319,.911,.088],[-.396,.915,-.096],[-.448,.887,-.236],[-.471,.794,-.304],[-.462,.713,-.311],[-.481,.631,-.316],[-.515,.564,-.337]]
     for(let j=1;j<pts.length;j++){
       const a=pts[j-1],b=pts[j],c=j%2?rose:cream
       quad(a,b,add(b,[.117,.014,-.008]),add(a,[.117,.014,-.008]),c,c,shade(c,.72),c)
     }
     for(let i=0;i<7;i++)wire([add(pts[6],[.017*i,0,0]),add(pts[6],[.016*i,-.058,0])],.004,cream,3)
     for(let i=0;i<10;i++){
       const p=a=>[.126*cos(a),.565+.126*sin(a),-.283]
       wire([[0,.565,-.283],p(i*tau/10),p((i+1)*tau/10)],.008,cream,3)
     }
   })
 }
 sled(18.68,-37.105,1.201,teal,true)
 sled(20.133,-34.328,.753,'#f16527',false)
 // Paired open fan leaves are folded at the two jambs. No rails run across the bridge.
 for(const [x,d] of [[23.91,-1],[25.643,1]]){
   box([x,.55,-39.951],.147,1,.133,petrol)
   for(let i=0;i<6;i++)wire([[x,.177,-39.984],[x+d*.721*sin(i*pi/10),.208+.848*cos(i*pi/10),-39.984]],.024,gold)
   wire(Array.from({length:8},(_,i)=>[x+d*.721*sin(i*pi/14),.208+.848*cos(i*pi/14),-39.984]),.045,gold)
   gem([x,1.124,-39.947],.079,.112,.08,gold,cream)
 }
 box([21.769,.62,-38.002],.271,1.129,.241,petrol)
 box([21.769,1.084,-38.002],.367,.403,.296,gold)
 box([21.769,1.084,-38.16],.286,.33,.027,navy)
 seal(21.769,1.084,-38.183,.119)
 // A small hotel key kiosk and crescent waiting benches in the sheltered bays.
 at(23.64,.042,-32.28,-.76,1,()=>{
   shadow(0,.004,0,2.03,1.4)
   lathe([0,0,0],[[0,1.157,.738,navy],[.122,1.19,.76,gold],[.199,1.051,.695,plum],[.807,1.09,.679,'#a64355'],[.861,1.186,.801,gold],[.967,1.199,.814,cream],[.973,0,0,plum]],10)
   for(const s of sides){
     wire([[s*.956,.893,0],[s*.956,2.35,0]],.057,brass,6)
     lantern(s*.769,1.944,0,.351)
   }
   for(let i=0;i<4;i++){
     box([-.3+i*.192,1.108,.077],.149,.241,.071,i%2?gold:teal)
     gem([-.3+i*.192,1.202,.03],.037,.041,.017,sun,cream,5)
   }
   lathe([0,0,0],[[2.217,0,0,plum],[2.237,1.35,.96,brass],[2.312,1.394,.962,gold],[2.451,1.182,.886,rose],[2.73,.546,.479,peach],[2.86,0,0,gold]],10)
   seal(0,2.544,-.88,.269)
 })
 for(const x of [26.9,31.3,35.28]){
   shadow(x,.061,-35.34,1.699,.948)
   for(let i=-2;i<=2;i++)at(x+i*.466,.043,-35.24-.067*i*i,-i*.216,1,()=>{
     box([0,.22,0],.36,.398,.401,plum);box([0,.441,0],.493,.145,.618,gold)
     gem([0,.542,0],.328,.145,.32,'#ad385e',peach)
     gem([0,.847,.217],.331,.473,.169,'#ab244a',peach)
   })
 }
 flush(site,'Porter sleds and hotel key pavilion')

 // Cane-swept fins, jelly stalks or petal gills give each face its own silhouette.
 function face(x,y,z,r,c,t,type,angle=0){
   at(x,y,z,angle,r,()=>{
     if(type===0||type===1){
       for(const s of sides)for(let j=0;j<3;j++){
         const tip=[s*(.694-.09*j),.336-j*.18,.11+.04*j]
         blade([s*.157,.053-j*.049,0],tip,[0,.108,.012],c,type===1?'#ff768e':'#ffca86',[s*.076,.062,-.039])
         if(type===1&&j===0)blade([s*.379,.193,0],[s*.526,.478,.126],[.077,0,0],violet,'#ff7b8e')
       }
     }else if(type===2){
       for(const s of sides){
         wire([[.114*s,.226,0],[.163*s,.393,0],[.268*s,.469,0],[.381*s,.466,0]],.021,gold)
         gem([.381*s,.466,0],.073,.063,.072,gold,sun)
       }
     }else for(let i=0;i<5;i++){
       const a=i*pi/4
       blade([.18*cos(a),.16*sin(a),.013],[.51*cos(a),.472*sin(a),.024],[.082*sin(a),-.091*cos(a),.043],c,'#ffafcf')
     }
     lathe([0,0,0],[[-.278,0,0,shade(c,.83),0,-.053],[-.201,.241,.192,c,0,-.029],[-.043,.338,.268,c],[.122,.364,.275,t],[.226,.268,.178,t],[.294,0,0,t]],12)
     for(const s of sides){
       eye(.144*s,.022,-.247,.085)
       gem([s*.23,-.074,-.207],.047,.018,.017,peach,'#ffcfc5',5)
       wire([[s*.091,.157,-.211],[s*.152,.174,-.206],[s*.201,.161,-.181]],.012,plum,3)
     }
     smile(0,-.083,-.27,.086)
   })
 }
 function arm(points,c,skin,r=.058,wave=false){
   wire(points,r,c,6)
   const p=points.at(-1)
   gem(p,r*1.24,r*1.34,r,skin,shade(skin,1.38))
   if(wave)for(let i=-1;i<=1;i++)wire([add(p,[i*.022,.034,0]),add(p,[i*.065,.14-.019*i*i,-.016])],.019,skin,5)
 }
 function guest(x,z,r,angle,c,t,skin,tip,type,guide=false){
   at(x,.052,z,angle,r,()=>{
     shadow(0,.012,0,.627,.348,.81)
     for(const s of sides){
       const foot=[.167*s,.115,-.069*s]
       wire([foot,[.157*s,.314,.033*s],[.105*s,.518,0]],.074,navy,6)
       gem(add(foot,[.025,-.045,-.066]),.111,.075,.151,ink,plum)
       wire([foot,add(foot,[0,.08,0])],.078,brass,6)
     }
     lathe([0,0,0],[[.313,.261,.214,navy],[.37,.275,.22,gold],[.402,.261,.209,c],[.664,.155,.136,c],[.722,.173,.143,gold],[.76,.154,.147,navy],[1.009,.228,.192,c,.036],[1.115,.113,.116,t,.074]],9)
     for(let j=0;j<6;j++){
       const a=j*pi/5
       const q=u=>[.078+.201*cos(u),1.046,.162*sin(u)],b=u=>[-.127+.477*cos(u),.49+.065*cos(5*u),.382*sin(u)+.136]
       const lo=b(a+.315)
       quad(q(a),q(a+.628),b(a+.628),lo,c,t,c,shade(c,.62))
       tri(q(a),b(a),lo,t,c,c)
       wire([b(a),lo,b(a+.628)],.016,gold,3)
     }
     gem([.083,1.042,0],.242,.108,.221,t,gold)
     gem([.133,.961,-.209],.057,.086,.026,gold,sun)
     face(.118,1.292,-.032,1,skin,tip,type,guide?.19:0)
     if(guide){
       lathe([.112,1.516,-.01],[[0,.219,.217,brass],[.039,.241,.226,gold],[.066,.217,.196,navy],[.174,.259,.234,'#364387'],[.194,.253,.219,gold],[.21,0,0,navy]],9)
       gem([.13,1.556,-.183],.217,.027,.171,navy,gold)
       seal(.13,1.65,-.248,.093)
       arm([[.219,.961,0],[.439,.858,-.121],[.786,1.051,-.302]],'#b34360',skin,.057)
       arm([[-.121,.936,-.051],[-.327,.748,-.155],[-.526,.826,-.295]],navy,skin)
       wire([[.72,1.063,-.284],[.826,1.094,-.328],[.897,1.079,-.387],[.898,.862,-.419]],.017,brass,5)
       lantern(.898,.713,-.419,.382)
     }else for(const s of sides)arm([[s*.19,.936,0],[s*.299,.756,-.04],[s*.29,.693,-.196]],c,skin)
   })
 }
 guest(20.12,-38.146,1.102,.243,'#313b91','#616ece','#52c6a3','#bcffdb',0,true)
 guest(23.597,-32.05,1.016,-.547,rose,gold,'#edf092',sun,2)
 guest(28.103,-34.516,.913,-1.056,'#8857c7',peach,teal,mint,3)
 guest(26.64,-33.688,1.078,.573,teal,ice,'#ff897e',cream,1)
 guest(31.117,-37.87,.834,-.7,rose,peach,'#bb81f6','#fed0ff',0)
 wire([[27.64,.91,-34.47],[27.71,1.103,-34.47],[27.71,2.124,-34.47]],.022,brass)
 for(let j=0;j<12;j++){
   const p=a=>[27.71+.724*cos(a),1.925,-34.47+.724*sin(a)]
   tri(p(j*pi/6),p((j+1)*pi/6),[27.71,2.244,-34.47],j%2?peach:gold,j%2?rose:sun,cream)
 }
 moored(()=>{
   for(const [x,z,r,c,t,skin,cap,type] of [[-1.291,-.292,.845,'#9a297d',peach,'#ffc623',sun,2],[.822,.31,1.044,'#47418b',gold,'#706cd9','#9acaff',1],[1.397,-.417,.768,teal,mint,'#32bcac',mint,3]]){
     at(x,.742,z,-.344,r,()=>{
       for(const s of sides){
         wire([[.084*s,.056,0],[s*.112,.073,-.277],[s*.107,-.18,-.319]],.062,navy)
         gem([s*.106,-.183,-.343],.08,.069,.113,brass,gold)
       }
       lathe([0,0,0],[[0,.203,.169,navy],[.067,.247,.205,c],[.312,.219,.163,c],[.381,.239,.192,t],[.452,.142,.124,t]],9)
       face(0,.644,-.021,.874,skin,cap,type,-.095)
       wire([[-.172,.383,-.136],[.023,.221,-.192],[.196,.067,-.157]],.041,plum)
       gem([.052,.19,-.223],.05,.041,.019,gold,sun)
       const adult=type===1
       arm([[-.183,.334,0],[-.319,.395,-.056],adult?[-.468,.725,-.19]:[-.479,.47,-.181]],c,skin,.054,adult)
       arm([[.18,.321,0],[.258,.207,-.064],[.239,.222,-.259]],c,skin)
       if(type===2)pilot(-.51,.627,-.239,.603)
       if(adult){
         for(let i=0;i<3;i++){
           const x=-.172+.141*i,z=-.304+(i%2)*.047
           quad([x,.102,z],[x+.141,.118,-.265-(i%2)*.052],[x+.141,.409,-.27-(i%2)*.05],[x,.447,z],i%2?mint:ice,cream,cream,'#fcab48')
         }
         wire([[-.134,.309,-.334],[-.028,.252,-.334],[.068,.368,-.334],[.178,.273,-.334]],.014,rose,3)
       }
     })
   }
 })
 flush(people,'The first holiday · lantern exchange')
 ctx.group('Site')
}
