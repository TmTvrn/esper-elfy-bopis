// The lantern launch. Plan coordinates throughout, +z towards the hotel.
import * as T from 'three'
import {ctx, tau, cos, sin} from './model.mjs'

const pi=Math.PI, sides=[-1,1], up=[0,1,0]
const navy='#26183f',ink='#17112e',plum='#55284e',violet='#583687',mulberry='#7f1e5a',crimson='#c82055',rose='#df245e',peach='#ff9575'
const brass='#ac5027',gold='#ffac35',amber='#ffc94d',sun='#fff685',cream='#fff4bc',white='#ffffff'
const petrol='#144363',teal='#009298',aqua='#1de4dc',cerulean='#1b7fd4',ice='#4bf9ed',mint='#acffe4'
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
 const shade=(c,m)=>rgb(c).map(v=>Math.min(1,v*m))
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
 // Soft radial translucent pool for cyan hover-drive reflections and warm lantern spill.
 function glowDisc(x,y,z,w,d,cIn,cOut,aIn,aOut=0,n=12){
   const ring=around(n,a=>[x+cos(a)*w,y,z+sin(a)*d])
   const ci=[...rgb(cIn),aIn],co=[...rgb(cOut),aOut]
   ring.forEach((p,i)=>filter([x,y,z],p,ring[(i+1)%n],ci,co,co))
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
 // Faceted wrought-brass hanging lantern with glowing amber-white core and soft halo shell.
 function lantern(x,y,z,r,halo=false){
   at(x,y,z,0,r,()=>{
     lathe([0,0,0],[[-.68,0,0,gold],[-.5,.09,.09,brass],[-.43,.13,.13,gold],[.07,.52,.52,sun],[.13,.55,.55,amber],[.36,.15,.15,brass],[.43,.09,.09,gold],[.49,0,0,sun]],6)
     for(let i=0;i<6;i++){
       const a=i*tau/6,b=a+tau/6,p=(h,d)=>[cos(a)*d,h,sin(a)*d],q=(h,d)=>[cos(b)*d,h,sin(b)*d]
       tri(p(-.42,.13),p(.08,.53),p(.01,.54),amber,white,cream)
       tri(p(-.44,.12),p(.08,.53),q(.08,.53),amber,i%2?white:cream,i%2?sun:amber)
       tri(p(.08,.53),q(.08,.53),p(.35,.15),gold,amber,brass)
       wire([p(-.47,.11),p(.1,.545),p(.37,.14)],.024,brass)
     }
     gem([0,-.59,0],.085,.135,.085,gold,white,5)
     if(halo){
       const ring=around(6,a=>[cos(a)*.86,.04,sin(a)*.86])
       const hi=[...rgb(sun),.24],lo=[...rgb(gold),0]
       ring.forEach((pt,i)=>{
         const nx=ring[(i+1)%6]
         filter([0,.56,0],pt,nx,lo,hi,hi)
         filter([0,-.62,0],nx,pt,lo,hi,hi)
       })
     }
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
 // Sculpted quay-side alien flower planter with hexagonal plum-gold basin and crystal blooms.
 function planter(x,y,z,s=1,angle=0){
   at(x,y,z,angle,s,()=>{
     shadow(0,.01,0,.78,.72,.68)
     lathe([0,0,0],[[0,.44,.44,navy],[.08,.48,.48,gold],[.14,.44,.44,plum],[.46,.56,.56,violet],[.52,.61,.61,gold],[.57,.57,.57,cream],[.58,.46,.46,ink]],6)
     for(let i=0;i<6;i++){
       const a=i*tau/6+.3
       blade([.14*cos(a),.54,.14*sin(a)],[.74*cos(a),.92+.12*(i%2),.74*sin(a)],[.12*sin(a),.07,-.12*cos(a)],i%2?teal:'#27a66e',i%2?mint:'#c6ff75',[0,.09,0])
     }
     for(let i=0;i<5;i++){
       const a=i*tau/5+.15,r=.2+.07*(i%2)
       blade([.08*cos(a),.58,.08*sin(a)],[r*cos(a),1.15+.14*(i%2),r*sin(a)],[.09*sin(a),.05,-.09*cos(a)],i%2?crimson:rose,i%2?'#ffc2d4':sun,[0,.05,0])
       gem([r*cos(a),1.17+.14*(i%2),r*sin(a)],.07,.11,.07,i%2?'#ff6ea8':peach,white,5)
     }
     gem([0,1.02,0],.12,.22,.12,'#ff66b5',cream,6)
   })
 }
 // Paving meets the diagonal inlay that continues back to the viaduct in arrival.mjs.
 for(let i=0;i<12;i++)for(let j=0;j<10;j++){
   const x=18.2+i*1.65,z=-40+j*1.3,h=.04
   const c=shade(j%4===0?'#cf806e':'#f3ad83',.86+.15*noise(i*17+j))
   quad([x,h,z],[x+1.65,h,z],[x+1.65,h,z+1.3],[x,h,z+1.3],c,shade(c,1.03),c,shade(c,.95))
 }
 // Straight quay wall coping starts cleanly at x=21 where the west landing tongue joins the dock,
 // preventing coping blocks from poking up through arrival.mjs's diagonal tongue deck.
 for(let i=0;i<21;i++){
   const x=20.95+i*.812
   box([x+.406,-.135,-40.015],.806,.318,.22,i%3?violet:plum)
   box([x+.406,.038,-40.051],.81,.032,.138,gold,sun)
   // Keep coping studs clear of the boarding gate opening (x 23.6..25.95) so nothing clips the fan-gate jambs.
   if(i>0&&i%3===0&&(x<23.6||x>25.95))gem([x,.093,-40.07],.11,.075,.103,gold,sun,4)
 }
 // Continuous turquoise-and-gold waterfront guide band flush at y=0.055 along the quay edge.
 for(const [u,v,c] of [[0,.045,gold],[.045,.078,navy],[.078,.485,'#19dfd8'],[.485,.515,petrol],[.515,.57,gold]]){
   quad([20.95,.055,-40+u],[38,.055,-40+u],[38,.055,-40+v],[20.95,.055,-40+v],c,c,shade(c,1.18),shade(c,1.18))
 }
 // Flush west landing tongue junction: seamlessly joins arrival.mjs's diagonal approach (y=0.041..0.050)
 // to the quay edge at [21,-40] with solid waterside stonework only (zero vertical blade slicing across the walk).
 const end=[21,.054,-40],axis=[-.879,0,.476],right=[.476,0,.879]
 const edge=(u,k,h)=>add(add(add(end,axis,u),right,k),up,h)
 // Smooth flush top cap over the junction zone (u=0..2.5) at y=0.052..0.055 (above arrival.mjs 0.041/0.050).
 quad(edge(0,-1.36,-.002),edge(2.5,-1.36,-.002),edge(2.5,1.36,-.002),edge(0,1.36,-.002),'#eea47e','#f3ad83','#e99f7b','#f2aa80')
 for(const [k0,k1,c] of [[-.585,-.52,gold],[-.52,-.435,navy],[-.435,.435,'#19dfd8'],[.435,.52,navy],[.52,.585,gold]]){
   quad(edge(0,k0,.001),edge(2.5,k0,.001),edge(2.5,k1,.001),edge(0,k1,.001),c,c,shade(c,1.16),shade(c,1.16))
 }
 // Solid waterside stone foundation + gold coping along the tongue's outer waterside face and waterside corner only.
 for(let i=0;i<5;i++){
   const a=edge(i,-1.36,0),b=edge(i+1,-1.36,0)
   const ai=edge(i,-1.22,0),bi=edge(i+1,-1.22,0)
   quad(a,b,add(b,up,-.032),add(a,up,-.032),sun,gold,gold,amber)
   quad(a,b,bi,ai,sun,gold,amber,gold)
   quad(add(a,up,-.032),add(b,up,-.032),add(b,up,-.31),add(a,up,-.31),i%2?violet:plum,plum,navy,navy)
   gem(edge(i+.48,-1.29,.028),.105,.058,.102,gold,sun,4)
 }
 // Waterside end-return wall from outer corner (k=-1.36, z=-41.19) to quay line (k=0, z=-40.0) only.
 const wa=edge(0,-1.36,0),wb=edge(0,0,0),wai=edge(.14,-1.36,0),wbi=edge(.14,0,0)
 quad(wa,wb,add(wb,up,-.032),add(wa,up,-.032),sun,gold,gold,amber)
 quad(wa,wb,wbi,wai,sun,gold,amber,gold)
 quad(add(wa,up,-.032),add(wb,up,-.032),add(wb,up,-.31),add(wa,up,-.31),violet,plum,navy,navy)
 // Flush quay-side passenger landing apron aligned cleanly between the open brass fan-gate posts (x=23.91..25.643)
 // with its waterside docking lip exactly parallel to the moored hover-gondola doorway (angle -36.87 deg).
 {
   const topY=.062,baseY=.055,footY=-.31
   const qBL=[24.02,topY,-39.46],qBR=[25.54,topY,-39.46]
   const qWL=[24.09,topY,-40.01],qWR=[25.03,topY,-40.70],qWC=[25.54,topY,-40.01]
   // Flush beveled threshold ramp down to the quay walk (y=0.055) on inland and side edges (zero z-fighting).
   quad(qBL,qBR,qWC,qWL,'#f2b28b','#f2b28b','#d89275','#e29a7c')
   tri(qWL,qWC,qWR,'#e29a7c','#d89275','#cf846e')
   // Turquoise inlay continuation strip recessed neatly across the quay apron.
   quad([24.05,topY+.002,-39.96],[25.51,topY+.002,-39.96],[25.51,topY+.002,-39.52],[24.05,topY+.002,-39.52],'#1be3dc','#1be3dc','#2ff2e8','#2ff2e8')
   // Crisp gold bevel trims tapering smoothly onto the quay walk.
   quad(qBL,qBR,[25.56,baseY,-39.41],[24.00,baseY,-39.41],gold,sun,amber,gold)
   quad(qBL,qWL,[24.04,baseY,-40.01],[24.00,baseY,-39.41],gold,sun,amber,gold)
   quad(qBR,qWC,[25.56,baseY,-40.01],[25.56,baseY,-39.41],gold,sun,amber,gold)
   // Solid waterside apron stone foundation + gold docking lip + twin protective bumper pads.
   for(const [p0,p1] of [[qWL,qWR],[qWR,qWC]]){
     quad(p0,p1,add(p1,up,-.038),add(p0,up,-.038),sun,gold,amber,gold)
     quad(add(p0,up,-.038),add(p1,up,-.038),[p1[0],footY,p1[2]],[p0[0],footY,p0[2]],violet,plum,navy,ink)
   }
   // Paired dark-navy and gold docking bumpers on the angled waterside lip.
   for(const f of [.24,.76]){
     const bp=mix(qWL,qWR,f)
     at(bp[0],topY-.02,bp[2],-.6435011,1,()=>{
       box([0,0,-.06],.28,.12,.09,navy,plum)
       box([0,.065,-.055],.31,.025,.1,gold,sun)
     })
   }
 }

 // Lifted scalloped lotus pagoda canopies. Swept concave slopes grade from deep mulberry/crimson
 // through amethyst to cerulean with coral glass inserts, gilded curled corner volutes, and carved teal columns.
 function parasol(x,index){
   const z=-37
   shadow(x,.064,z,3.68,3.9,.55)
   shadow(x,.067,z,.99,.78,.86)
   // Carved teal-and-gold fluted column with stepped plinth and sunburst capital collar.
   lathe([x,0,z],[[.04,.48,.48,navy],[.18,.45,.45,plum],[.26,.41,.41,brass],[.35,.38,.38,gold],[.43,.35,.35,cream],[.47,.31,.31,petrol],[1.86,.268,.268,teal],[3.22,.275,.275,petrol],[3.29,.365,.365,brass],[3.46,.39,.39,gold],[3.54,.44,.44,cream],[3.6,.47,.47,brass]],10)
   // Fluted vertical gold-accented grooves and inlaid gold diamond medallions on the teal shaft.
   for(let k=0;k<4;k++){
     const a=k*pi/2+pi/4
     if(index<3)wire([[x+.285*cos(a),.52,z+.285*sin(a)],[x+.278*cos(a),3.18,z+.278*sin(a)]],.014,petrol,3)
   }
   for(const d of sides){
     blade([x,2.66,z+d*.305],[x,3.22,z+d*.305],[.11,0,0],gold,sun,[0,0,d*.038])
     gem([x,2.94,z+d*.32],.05,.09,.035,sun,white,4)
   }
   const ribs=[],eaves=[],roofPalette=[navy,'#4c1e86','#7234b8','#3572d4','#76d4ff']
   for(let j=0;j<=16;j++){
     const a=j*tau/16+pi/4,k=1/Math.max(Math.abs(cos(a)),Math.abs(sin(a)))
     const u=cos(a)*k,v=sin(a)*k,corner=Math.abs(u*v)
     const scallop=.085*Math.cos(j*pi/2) // subtle lotus-petal edge wave between corners
     const pt=(r,y)=>[x+u*r*(2.02+.09*corner*r),y,z+v*(1.22+(1.50+.09*corner*r)*r)]
     const rim=pt(1,3.80+.41*corner*corner+scallop*.32)
     const roof=[pt(.005,5.04+.35*Math.abs(v)),pt(.19,4.62+.23*Math.abs(v)),pt(.49,4.23+.15*corner),pt(.76,3.96+.21*corner),rim]
     const underside=[[x+.33*cos(a),3.46,z+.33*sin(a)],[x+.64*cos(a),3.69,z+.70*sin(a)],pt(.54,3.86+.07*corner),add(rim,up,-.085),rim]
     if(j){
       const prev=ribs[j-1]
       for(let t=0;t<4;t++){
         const pink=(j%8===6||j%8===7||j%8===2||j%8===3)&&t>0
         const edgeCrimson=t===3
         const c=pink?crimson:edgeCrimson?mulberry:roofPalette[t]
         const d=pink?peach:edgeCrimson?crimson:roofPalette[t+1]
         const m=.72+.38*noise(8*j+t)
         quad(prev.roof[t],roof[t],roof[t+1],prev.roof[t+1],shade(c,m),c,shade(d,m),d)
         quad(prev.underside[t],underside[t],underside[t+1],prev.underside[t+1],
           [mulberry,'#5a1d48',navy,brass][t],shade(plum,.62),[plum,navy,mulberry,gold][t],t===3?sun:'#9e3858')
       }
     }
     if(j%4===0||j%4===2)wire(roof,j%4===0?.054:.042,gold,5)
     if(j<16&&(!index||j%2===0))wire(underside.slice(0,4),j%2?.022:.04,j%2?'#b95f3c':gold)
     // Sweeping gilded curled pagoda corner tips at all 4 outer eaves corners (j=0,4,8,12).
     if(j<16&&j%4===0){
       const dir=unit([u,0,v]),curl=[]
       for(let q=0;q<=8;q++){
         const s=q/8,ang=-.2+s*3.45,rad=.24-.09*s
         curl.push([rim[0]+dir[0]*(.12+.22*sin(s*pi*.75)-rad*cos(ang)*.45),rim[1]+.08+.36*s+rad*sin(ang)*.32,rim[2]+dir[2]*(.12+.22*sin(s*pi*.75)-rad*cos(ang)*.45)])
       }
       wire(curl,.052,gold,5)
       gem(curl[8],.068,.078,.068,sun,white,5)
     }
     // Ornamental gilded lotus eave pendants on the waterside arch edge.
     if(j<16&&v<-.5&&j%2===1)gem(add(rim,up,-.14),.048,.092,.048,gold,sun,4)
     ribs.push({roof,underside});eaves.push(rim)
   }
   wire(eaves,.052,gold,5)
   wire(eaves.map(p=>add(p,up,-.088)),.035,brass)
   wire([[x,5.39,z-1.22],[x,5.17,z-.58],[x,5.10,z],[x,5.17,z+.58],[x,5.39,z+1.22]],.072,gold)
   for(const s of sides){
     const curl=[]
     for(let j=0;j<=10;j++){
       const a=4.72+j*.515,r=.31-.017*j
       curl.push([x+.012,5.66+r*sin(a),z+s*(1.22+r*cos(a))])
     }
     wire(curl,.07,gold,6);gem(curl[10],.085,.085,.085,sun,white,5)
   }
   // Glowing faceted warm amber hanging lantern beneath every parasol arch (with soft halo on near bays).
   const lx=x+.59,lz=z-1.64
   wire([[lx,3.96,lz],[lx,3.44,lz]],.026,brass)
   lantern(lx,3.15,lz,.86,index<3)
   const c=[crimson,'#1276d4','#f57229','#7b44cc',teal][index],bx=x+.82
   wire([[x,3.04,z],[x+1.23,3.04,z]],.032,gold)
   const flag=[[bx-.33,3.04,z],[bx+.33,3.04,z],[bx+.33,1.81,z],[bx,2.03,z-.04],[bx-.33,1.81,z]]
   quad(flag[0],flag[1],flag[2],flag[3],shade(c,.7),c,c,shade(c,1.16))
   tri(flag[3],flag[4],flag[0],c,c,shade(c,.7))
   wire([...flag,flag[0]],.025,gold);seal(bx,2.528,z-.06,.26)
 }
 for(const [i,x] of [21,25,29,33,37].entries())parasol(x,i)
 // Crisp illuminated DOCK plaque with stepped gold bevel, dark aubergine face, high-contrast letters, and crescent emblem.
 at(29,3.05,-40,-.36,1,()=>{
   box([0,0,0],3.94,1.06,.168,gold,sun)
   box([0,0,0],3.82,.94,.214,ink,navy)
   for(const s of sides){
     wire([[s*1.38,.50,0],[s*1.38,.73,.07],[s*1.38,.84,1.16]],.042,gold)
     at(0,0,0,s<0?pi:0,1,()=>{
       const glyphs=[
         [[0,0],[0,1],[.44,1],[.74,.77],[.74,.23],[.44,0],[0,0]],
         [[.2,0],[0,.22],[0,.77],[.2,1],[.55,1],[.75,.77],[.75,.22],[.55,0],[.2,0]],
         [[.7,.76],[.51,1],[.2,1],[0,.76],[0,.24],[.2,0],[.51,0],[.7,.24]],
         [[0,1],[0,0],[0,.42],[.65,1],[.185,.58],[.71,0]]
       ]
       glyphs.forEach((pts,i)=>wire(pts.map(([u,v])=>[-1.59+.668*i+u*.56,(v-.5)*.555,-.166]),.074,white,6))
       seal(1.34,.014,-.132,.405)
     })
   }
 })
 flush(site,'South landing · pennants and lantern parasols')
 // Brightened jewel-faceted turquoise-to-cerulean harbor water on the twelve-sided lake.
 // Each cell splits into crisp individually toned crystal facets with a tight sapphire hull shadow
 // and radiant sunlit aqua shoals near the quay and foreground rocks.
 function lake(u,v){
   const x=21+22*u,z=-46+11*v
   const hullShadow=Math.max(0,1-Math.hypot((x-23.25)/2.4,(z+42.21)/1.35))
   const shoreGlow=Math.max(0,1-Math.abs(z+40.3)/4.6)
   const shallow=Math.min(1,Math.max(0,.34+v*.48+shoreGlow*.42+Math.max(0,-u)*.18))
   let c=mix(rgb(cerulean),rgb(aqua),shallow)
   if(shoreGlow>.45)c=mix(c,rgb(ice),(shoreGlow-.45)*.38)
   const lum=(.88+.22*noise(u*19+v*37))*(1-.46*hullShadow)
   return [[x,.034,z],shade(c,lum)]
 }
 let last
 for(let j=0;j<=24;j++){
   const v=2*j/24-1
   let w=1
   for(let i=0;i<12;i++){
     const a=tau*(i+.5)/12
     if(cos(a)>0)w=Math.min(w,(cos(pi/12)-v*sin(a))/cos(a))
   }
   const row=Array.from({length:35},(_,i)=>lake(w*(i/17-1),v))
   if(last)for(let i=0;i<34;i++){
     const [a,b,c,d]=[last[i],last[i+1],row[i+1],row[i]]
     const f1=.86+.26*noise(i*13+j*29),f2=.88+.24*noise(i*31+j*17+.7)
     const glint1=f1>1.095?mix(b[1],rgb(mint),.36):shade(b[1],f1)
     const glint2=f2>1.095?mix(d[1],rgb(ice),.34):shade(d[1],f2)
     tri(a[0],b[0],c[0],shade(a[1],f1),glint1,shade(c[1],f1*.96))
     tri(c[0],d[0],a[0],shade(c[1],f2),glint2,shade(a[1],f2*.95))
   }
   last=row
 }
 // Extended sparkling far-bay water flowing east to the distant stone arch and cliff waterfall
 // (kept strictly east of x=40 and north of D.site.Air z=-53.5 for x<73 so no site pads overlap).
 for(let ix=0;ix<14;ix++)for(let iz=0;iz<8;iz++){
   const x0=40+ix*4.2,x1=x0+4.2,zMin=x0<73?-53.5:-63.5
   const z0=zMin+iz*((-25-zMin)/8),z1=z0+((-25-zMin)/8)
   const f1=.85+.25*noise(ix*11+iz*23),f2=.87+.23*noise(ix*29+iz*7)
   const cBase=mix(rgb('#1d79d2'),rgb('#26dfd8'),.32+.45*(iz/8))
   tri([x0,.03,z0],[x1,.03,z0],[x1,.03,z1],shade(cBase,f1),shade(cBase,f1*1.08),shade(cBase,f1*.94))
   tri([x1,.03,z1],[x0,.03,z1],[x0,.03,z0],shade(cBase,f2),shade(cBase,f2*1.12),shade(cBase,f2*.95))
 }
 function ripple(x,z,w,d,count,c){
   for(let i=0;i<count;i++){
     const a=tau*i/count,r=.91+noise(i*1.5)*.13
     const p=(k,b)=>[x+w*k*cos(a+b),.047,z+d*k*sin(a+b)]
     tri(p(r,0),p(r+.048,.024),p(r,.24*noise(i)+.038),c,ice,aqua)
   }
 }
 // Crisp faceted shoreline foam ribbon along the quay wall, boarding apron, and west landing tongue.
 for(let i=0;i<34;i++){
   const x0=20.9+i*.505,x1=x0+.505
   const zOut=-40.17-.22*noise(i*5.3),zOut2=-40.17-.22*noise((i+1)*5.3)
   quad([x0,.042,-40.13],[x1,.042,-40.13],[x1,.042,zOut2],[x0,.042,zOut],white,mint,ice,aqua)
   if(i%3===0)tri([x0+.1,.045,zOut-.03],[x1+.15,.045,zOut2-.09],[x0+.25,.045,zOut-.18],white,mint,ice)
 }
 for(let i=0;i<9;i++){
   const u0=i*.52,u1=u0+.52
   const p0=edge(u0,-1.39,-.011),p1=edge(u1,-1.39,-.011)
   const q0=edge(u0,-1.64-.12*noise(i*4),-.011),q1=edge(u1,-1.64-.12*noise((i+1)*4),-.011)
   quad(p0,p1,q1,q0,white,mint,ice,aqua)
 }
 // Sparkling white-and-gold sunlit wave glints across the open turquoise harbor.
 for(let i=0;i<26;i++){
   const x=19.8+24*noise(i*3.7),z=-40.9-7.8*noise(i*7.1+2)
   if(Math.hypot((x-23.25)/2.9,(z+42.21)/1.7)<1)continue
   const r=.14+.22*noise(i*2.3),h=.044
   tri([x-r,h,z],[x+r,h,z+.03],[x,h,z+.11],white,i%3?ice:cream,aqua)
 }
 // Shimmering broken golden-amber vertical water reflections beneath every parasol lantern & greeter lamp.
 for(const [lx,len] of [[20.55,14],[21.59,18],[25.59,18],[29.59,16],[33.59,14],[37.59,12]]){
   for(let i=0;i<len;i++){
     const x=lx+(noise(i*3+lx)-.5)*.46-.18*i,z=-40.28-.28*i+.09*noise(i*2.4)
     const h=.046+noise(i)*.002,r=.11+.26*noise(i*1.7+lx)
     quad([x-r,h,z],[x,h,z+.068],[x+r,h,z+.072],[x-.02,h,z-.045],amber,sun,i%2?white:cream,gold)
   }
 }
 // Glowing harbor channel buoys guiding incoming resort launches.
 for(const [x,z] of [[32,-46],[37,-48],[39,-44.5],[47,-48.5],[50,-43.2]]){
   ripple(x,z,1.08,.7,24,white)
   glowDisc(x,.042,z,1.35,.95,sun,aqua,.34,0,10)
   lathe([x,0,z],[[.03,.38,.38,navy],[.17,.49,.49,brass],[.215,.5,.5,gold],[.28,.39,.39,sun],[.315,.17,.17,plum],[.56,.08,.08,gold]],9)
   lantern(x,.80,z,.53,x<42)
   gem([x,1.19,z],.12,.21,.12,rose,white,6)
   for(let k=0;k<4;k++){
     const rz=z-.38-.24*k,rw=.24-.03*k
     quad([x-rw,.046,rz],[x+rw,.046,rz+.03],[x+rw*.7,.046,rz-.06],[x-rw*.7,.046,rz-.05],gold,white,sun,amber)
   }
 }
 // Distant shimmering resort ferry skiffs gliding across the open harbor channel.
 function skiff(x,y,z,angle,s,hullCol,trimCol){
   at(x,y,z,angle,s,()=>{
     glowDisc(0,.042-y,0,2.2,1.1,ice,aqua,.42,0,12)
     // Swept V-shaped white spray wake fanning behind the distant ferry.
     for(const side of sides){
       for(let k=0;k<5;k++){
         const wx=1.2+k*.85,wz=side*(.45+k*.38)
         tri([wx,.045-y,wz],[wx+.78,.045-y,wz+side*.26],[wx+.22,.045-y,wz+side*.42],white,ice,aqua)
       }
     }
     lathe([0,.08,0],[[0,.65,.42,navy],[.18,1.55,.72,hullCol],[.42,1.72,.82,trimCol],[.52,1.52,.72,gold],[.54,0,0,plum]],10)
     // Translucent curved sapphire-glass dome over the warm illuminated cabin.
     lathe([.05,.52,0],[[0,1.05,.56,gold],[.34,.82,.44,sun],[.56,.42,.24,amber],[.62,0,0,white]],8)
     for(let i=0;i<8;i++){
       const a=i*tau/8,b=a+tau/8
       const p0=[.05+1.16*cos(a),.54,.62*sin(a)],p1=[.05+1.16*cos(b),.54,.62*sin(b)]
       const q0=[.05+.72*cos(a),1.06,.38*sin(a)],q1=[.05+.72*cos(b),1.06,.38*sin(b)]
       const cA=[...rgb('#42b8ff'),.52],cB=[...rgb(ice),.35]
       filter(p0,p1,q1,cA,cB,cB);filter(q1,q0,p0,cB,cA,cA)
       filter(q0,q1,[.05,1.22,0],cB,cA,[...rgb(white),.55])
     }
     wire([[-1.6,.46,0],[-1.88,.84,0],[-1.72,1.04,0]],.06,gold,5)
     gem([-1.72,1.04,0],.08,.09,.08,sun,white,4)
   })
 }
 skiff(44,.16,-46.2,-.34,.92,teal,gold)
 skiff(55,.16,-42.8,-.22,.72,'#199e9b',amber)
 // Foreground left hexagonal amethyst rocks, emerald foliage sprouts, star petals, and glowing swimmer.
 for(const [rx,ry,rz,rw,rh,rd,ang] of [[19.15,.16,-41.02,.52,.34,.44,.4],[18.62,.20,-41.48,.48,.38,.46,1.1],[19.68,.10,-41.52,.36,.22,.34,.2]]){
   at(rx,ry,rz,ang,1,()=>{
     lathe([0,-.22,0],[[0,rw*1.1,rd*1.1,ink],[.22,rw,rd,navy],[.42,rw*.82,rd*.82,violet],[.58,rw*.48,rd*.48,'#8c5cc4'],[.65,0,0,'#b58ce6']],6)
     for(let k=0;k<3;k++){
       const a=k*2.1+.3
       blade([.08*cos(a),.38,.08*sin(a)],[.38*cos(a),.66+.08*k,.38*sin(a)],[.07*sin(a),.04,-.07*cos(a)],'#289c68','#c4ff6e',[0,.05,0])
     }
   })
 }
 for(let i=0;i<14;i++){
   const x=19.25+1.65*noise(i),z=-40.95-.65*noise(i+7)
   for(let j=0;j<4;j++)blade([x,.052,z],[x+.078*cos(j*pi/2),.070,z+.078*sin(j*pi/2)],[.026,.006,.029],rose,'#ffc5d8',[0,.01,0])
 }
 at(20.51,.086,-42.42,-.6,.78,()=>{
   glowDisc(0,-.038,0,.44,.28,ice,aqua,.38,0,10)
   gem([0,0,0],.265,.094,.14,'#2573d6',ice)
   for(const s of sides){
     blade([-.15,0,0],[-.42,.092,s*.13],[0,.044,0],aqua,mint)
     blade([.085,0,.042*s],[-.13,.070,.23*s],[.05,0,0],violet,ice)
     gem([.16,.055,.082*s],.044,.042,.025,ink,white,5)
   }
 })
 // Enriched distant horizon: natural violet stone arch, cascading cliff waterfall with flowering terraces,
 // slender arched viaduct, and sunlit violet alpine peaks — all strictly clear of the overhead monorail track
 // (min clearance > 9m) and positioned behind Wheel 2 [116, 17, -42].
 // 1) Eroded coastal violet stone arch at [92, 0, -45] oriented broadside to the camera so the sunlit sky gap shines through.
 at(92,0,-45,-1.52,1,()=>{
   for(let i=0;i<10;i++){
     const a0=pi*i/10,a1=pi*(i+1)/10
     const rIn=4.2,rOut=6.5+1.1*sin(a0*2),thick=2.2-.45*sin(a0)
     const p=(a,r,z)=>[r*cos(a),Math.max(-.4,r*sin(a)*1.38+.8),z]
     const cLo=i<5?'#50387c':'#6a4a96',cHi=i<5?'#9b6ec2':'#ffab94'
     quad(p(a0,rIn,-thick),p(a1,rIn,-thick),p(a1,rOut,-thick*.8),p(a0,rOut,-thick*.8),cLo,cLo,cHi,cHi)
     quad(p(a0,rOut,-thick*.8),p(a1,rOut,-thick*.8),p(a1,rOut,thick*.8),p(a0,rOut,thick*.8),cHi,shade(cHi,1.08),'#8364b0','#70519c')
     quad(p(a0,rIn,-thick),p(a1,rIn,-thick),p(a1,rIn,thick),p(a0,rIn,thick),navy,plum,violet,navy)
   }
 })
 // 2) Tiered amethyst cliff headland with lush emerald/magenta terraces and cascading cliff waterfall facing the dock.
 at(94,0,-55.5,-1.72,1,()=>{
   for(const [cx,cz,rw,rd,ch,col] of [[0,0,6.6,5.2,14.5,'#5e438f'],[6.8,1.2,6.0,5.0,16.5,'#6b4d9e'],[-6.2,1.6,5.2,4.4,10.5,'#50397d']]){
     lathe([cx,-.4,cz],[[0,rw*1.12,rd*1.12,navy],[ch*.38,rw,rd,col],[ch*.74,rw*.78,rd*.78,'#7c5cb0'],[ch*.94,rw*.58,rd*.58,'#b77eb8'],[ch,0,0,'#ffb69a']],7)
     // Stepped emerald foliage and glowing magenta blossom terraces facing the harbor.
     for(let k=0;k<6;k++){
       const a=-2.35+k*.36,ty=ch*(.34+.11*(k%3))
       gem([cx+rw*.78*cos(a),ty,cz+rd*.78*sin(a)],1.55,.68,1.35,k%2?'#2aa872':'#3cc882','#a8ff78',6)
       gem([cx+rw*.84*cos(a),ty+.48,cz+rd*.84*sin(a)],.62,.42,.58,k%2?'#ff5ba5':'#ff88ba',cream,5)
     }
   }
   // Luminous faceted turquoise-to-white cascading cliff waterfall plunging down the camera-facing cliff wall.
   for(let j=0;j<6;j++){
     const y0=13.5-j*2.25,y1=y0-2.25,w0=.82+j*.16,w1=.82+(j+1)*.16,z0=-4.9-j*.26,z1=-4.9-(j+1)*.26
     quad([-w0,y0,z0],[w0,y0,z0],[w1,y1,z1],[-w1,y1,z1],j%2?white:mint,j%2?ice:white,aqua,ice)
   }
   // Secondary slender waterfall cascade on the right-hand terrace ledge.
   for(let j=0;j<4;j++){
     const y0=10.6-j*2.6,y1=y0-2.6,z0=-4.2-j*.22,z1=-4.2-(j+1)*.22
     quad([5.4,y0,z0],[6.5,y0,z0],[6.9,y1,z1],[5.2,y1,z1],mint,white,ice,aqua)
   }
   // Plunge pool foam crown & luminous turquoise splash mist at lake level.
   glowDisc(0,.05,-6.6,4.5,2.9,white,ice,.58,0,12)
   for(let k=0;k<9;k++){
     const a=k*tau/9,r=1.8+noise(k)*1.4
     tri([r*cos(a),.08,-6.6+r*sin(a)*.7],[r*cos(a+.32),.08,-6.6+r*sin(a+.32)*.7],[r*cos(a+.16)*.7,1.45+noise(k*2)*.9,-6.6+r*sin(a+.16)*.5],white,mint,ice)
   }
 })
 // 3) Slender distant arched stone viaduct spanning behind Wheel 2 (x >= 133, 40m+ clear of monorail track).
 {
   const vPts=[[124,16.8,-18],[132,17.6,-32],[136,18.4,-46],[134,19.2,-60],[129,19.8,-74]]
   for(let i=0;i<vPts.length-1;i++){
     const p0=vPts[i],p1=vPts[i+1]
     quad(p0,p1,add(p1,up,-1.25),add(p0,up,-1.25),'#d8c8f5','#ffe3cc','#8f7ec4','#a896d8')
     for(let s=0;s<3;s++){
       const t=(s+.5)/3,pm=mix(p0,p1,t)
       box([pm[0],pm[1]/2-.6,pm[2]],.95,pm[1]-1.2,.95,'#8778bd','#c9b9ee')
     }
   }
 }
 // 4) Layered sunlit violet alpine peaks with warm coral-apricot ridge faces well behind Wheel 2 and track.
 for(const [px,pz,rw,rd,ph,ang] of [
   [124,-12,14,12,28,.3],[144,-30,18,15,38,.5],[149,-54,20,17,45,.2],[138,-74,17,15,38,.7],[162,-42,22,19,52,.4]
 ]){
   at(px,-.8,pz,ang,1,()=>{
     const base=around(6,a=>[rw*cos(a),0,rd*sin(a)])
     const midR=around(6,a=>[rw*.52*cos(a+.12),ph*.54,rd*.52*sin(a+.12)])
     const tip=[rw*.08,ph,rd*.05]
     for(let i=0;i<6;i++){
       const j=(i+1)%6,litSide=i>=1&&i<=3
       const cBase=litSide?'#9478bc':'#585596',cMid=litSide?'#f59f96':'#6d65ad',cTip=litSide?'#ffe5bd':'#b8a5e0'
       quad(base[i],base[j],midR[j],midR[i],cBase,shade(cBase,.92),cMid,shade(cMid,1.05))
       tri(midR[i],midR[j],tip,cMid,shade(cMid,1.08),cTip)
     }
   })
 }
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
   // Inset annular turbine, pitched outward at the sill, with glowing cyan under-hull hover pools.
   glowDisc(x,.043,z,w*1.62,d*1.62,white,ice,.62,0,14)
   glowDisc(x,.041,z,w*2.15,d*2.15,ice,aqua,.34,0,14)
   const point=(a,r,h)=>[x+w*r*cos(a),h+.116*r*sin(a)*s,z+d*r*sin(a)]
   const bands=[[.47,.245,ice],[.65,.2,white],[.738,.192,ice],[.768,.209,petrol],[.925,.273,ink],[1,.323,gold],[1,.384,aqua],[.928,.474,ice],[.671,.546,petrol]]
   for(let i=0;i<16;i++){
     const a=i*tau/16,b=a+tau/16
     for(let j=1;j<bands.length;j++){
       const [r,y,c]=bands[j-1],[q,h,t]=bands[j]
       quad(point(a,r,y),point(b,r,y),point(b,q,h),point(a,q,h),c,shade(c,.85),t,t)
     }
     tri(point(a,.76,.217),point(a+.12,.94,.312),point(a+.31,.84,.277),aqua,ice,petrol)
     tri(point(a,.47,.245),point(b,.47,.245),[x,.26,z],ice,mint,white)
   }
   ripple(x,z,w*1.38,d*1.38,28,ice);ripple(x,z,w*1.68,d*1.68,24,white)
   for(let i=0;i<12;i++){
     const a=i*tau/12
     const spray=(b,r,y)=>point(b,r,y-.116*r*sin(b)*s)
     tri(spray(a,1,.049),spray(a+.075,1.24,.085),spray(a+.11,1.30,.085+noise(i)*.115),aqua,ice,white)
   }
 }
 function caseBox(x,y,z,s,c){
   at(x,y,z,0,s,()=>{
     box([0,.26,0],.783,.47,.48,c)
     box([0,.48,0],.805,.143,.508,shade(c,1.36))
     box([0,.408,0],.819,.032,.514,gold,sun)
     for(const a of sides){
       box([a*.236,.285,0],.053,.544,.526,plum)
       box([a*.236,.386,-.279],.087,.098,.036,gold,sun)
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
   // Crisp, tight sapphire under-hull shadow so surrounding cyan hover glow pools shine vibrantly.
   shadow(0,.039,0,3.15,1.48,.58,navy)
   const sections=[[-2.82,.13,1.635,1.543],[-2.975,.194,1.484,1.278],[-2.99,.258,1.288,1.03],[-2.835,.44,1.13,.692],[-2.527,.617,1.015,.471],[-2.015,.799,.916,.336],[-1.512,.922,.867,.295],[-.66,.995,.84,.265],[.51,.989,.839,.265],[1.18,.983,.89,.281],[1.947,.902,1.004,.305],[2.56,.689,1.048,.477],[3.078,.25,1.059,.77],[3.211,.04,1.093,.981]]
   for(const s of sides){
     let last
     const edge=[],rail=[]
     for(const [i,[x,w,h,b]] of sections.entries()){
       const door=s===1&&(i===7||i===8)
       const top=door?.47:h
       const pts=[[x,b,0],[x,b+.026,s*w*.66],[x,b+(top-b)*.31,s*w*.926],[x,top-.053,s*w],[x,top,s*w],[x,top,s*(w-.078)],[x,Math.max(b,.421),s*w*.83]]
       if(last)for(let j=0;j<6;j++){
         const a=[ink,navy,'#851548',brass,gold,'#a1234e'][j],cB=[navy,'#7a1842',crimson,sun,cream,mulberry][j]
         quad(last[j],pts[j],pts[j+1],last[j+1],shade(a,.84),a,shade(cB,.82+.34*noise(i)),cB)
       }
       last=pts;edge.push(pts[4])
       if(i>=5&&i<=11)rail.push(add(pts[4],up,.095))
     }
     wire(edge,.038,gold,6)
     if(s===-1)wire(rail,.022,cream)
     for(const [a,b] of [[-1.94,-.68],[.56,1.85]]){
       wire([[a,.815,.88*s],[a+.069,.957,.881*s],[b-.057,.957,.931*s],[b,.83,.93*s]],.029,cream,5)
     }
     const stripe=[[-2.66,.688,.591],[-2.14,.52,.801],[-1.45,.501,.922],[-1.008,.687,.987],[-.69,.681,1.002]]
     for(let j=1;j<stripe.length;j++){
       const p=([x,y,z])=>[x,y,s*z],a=p(stripe[j-1]),b=p(stripe[j])
       quad(a,b,add(b,up,.074),add(a,up,j===1?.02:.095),gold,sun,cream,gold)
     }
     wire([[1.313,.54,s*.682],[1.385,.458,s*1.003],[1.652,.404,s*1.163]],.085,brass,6)
     drive(1.59,s*1.158,.772,.448,s)
     // Sleek glowing cyan-and-gold outboard hover-fin cowlings.
     blade([.618,.442,s*1.234],[2.806,.879,s*1.272],[.028,.175,s*.23],aqua,mint,[.19,.165,s*.125])
     wire([[.619,.44,s*1.23],[1.17,.756,s*1.421],[1.83,.893,s*1.509],[2.79,.881,s*1.272]],.036,gold,5)
     wire([[.72,.50,s*1.25],[1.35,.72,s*1.40],[2.15,.84,s*1.44]],.022,ice,4)
   }
   // Swept sculpted golden prow scroll curling dramatically above the cherry crescent bow.
   {
     const scroll=[]
     for(let q=0;q<=10;q++){
       const t=q/10,ang=-1.05+t*4.25,r=.28-.14*t
       scroll.push([-2.86-.24*sin(t*pi*.8)+r*cos(ang)*.75,1.62+.42*t+r*sin(ang)*.42,0])
     }
     wire(scroll,.058,gold,6)
     gem(scroll[10],.075,.085,.075,sun,white,6)
     blade([-2.92,1.44,0],[-2.95,1.92,0],[0,.04,.14],crimson,gold,[-.07,.06,0])
   }
   box([-.017,.401,0],4.036,.114,1.68,navy,'#90506f')
   box([2.272,.746,0],.816,.399,1.17,plum)
   caseBox(2.342,.95,-.179,.843,'#8a49a2')
   drive(-1.76,0,.637,.608,0)
   lathe([-2.33,0,-.135],[[.49,.092,.092,navy],[.874,.083,.083,brass],[1,.257,.244,rose],[1.046,.293,.264,gold],[1.056,0,0,sun]])
   pilot(-2.33,1.23,-.135,.96)
   wire([[-2.288,1.073,0],[-2.292,1.33,0],[-2.393,1.574,0],[-2.495,1.576,0]],.033,gold)
   gem([-2.485,1.57,0],.048,.072,.044,sun,white)
   seal(-1.674,.699,-.93,.162)
   // Staggered plush terracotta-and-gold shell seats give every passenger an unobstructed view.
   for(const [x,z] of [[-1.09,-.418],[-1.09,.418],[.922,.418],[1.414,-.418]]){
     box([x,.568,z],.635,.213,.68,plum)
     gem([x,.682,z],.39,.132,.354,'#c24436',peach,9)
     lathe([x,0,z],[[.61,.157,.333,plum,.273],[1.074,.162,.349,'#c44b3f',.387],[1.212,.133,.327,'#f27a4c',.433],[1.253,0,0,peach,.433]],8)
     wire([[x+.186,.69,z-.291],[x+.332,1.169,z-.29],[x+.384,1.261,z-.23],[x+.384,1.261,z+.23],[x+.332,1.169,z+.29],[x+.186,.69,z+.291]],.023,gold)
   }
   // Hinged curved sapphire-glass canopy dome with faceted jewel sheen and champagne-gold ribs.
   const canopy=(t,v)=>[2.341-2.56*t+.174*v*v,1.026+1.487*(1-(1-t)**2)-.259*v*v*(.15+t)+.036*sin(5*t),v*(.79+.28*sin(pi*t))]
   for(let j=0;j<=8;j++){
     const v=j/4-1,path=[]
     for(let i=0;i<=10;i++){
       const t=i/10,p=canopy(t,v)
       path.push(p)
       if(i&&j){
         const a=canopy(t-.1,v-.25),b=canopy(t-.1,v),c=canopy(t,v-.25)
         const l=[...rgb(j%3?'#35b8ff':'#8a63f8'),.50],k=[...rgb(ice),.28],f=[...rgb(white),.56]
         filter(a,b,p,l,k,i===10?f:l);filter(p,c,a,k,i===7?f:l,k)
       }
     }
     if(j%2===0)wire(path,j===0||j===8?.056:j===4?.034:.022,j%4===0?gold:amber,j%4===0?6:4)
   }
   for(const t of [0,.33,.66,1])wire(Array.from({length:9},(_,i)=>canopy(t,i/4-1)),t===1?.042:.030,t===1?cream:gold)
   for(const s of sides){
     gem([2.34,1.035,s*.788],.176,.122,.118,gold,sun)
     wire([[1.64,.941,s*.875],[1.802,1.318,s*.879],canopy(.36,s)],.040,brass,5)
   }
   // Aligned 100%-planar solid passenger landing plate (retractable boat step + perpendicular planar gangway)
   // meeting the quay landing apron's parallel docking lip cleanly at k=2.28, y=0.064 (zero twist, gap, or clipping).
   {
     const i0=-.63,i1=.49,kDoor=.99,kStep=1.30,kQuay=2.28,yStep=.465,yQuay=.064,th=.065
     // 1) Horizontal retractable boat boarding step flush with the open doorway sill.
     const s0=[i0,yStep,kDoor],s1=[i1,yStep,kDoor],s2=[i1,yStep,kStep],s3=[i0,yStep,kStep]
     const sb0=add(s0,up,-th),sb1=add(s1,up,-th),sb2=add(s2,up,-th),sb3=add(s3,up,-th)
     quad(s0,s1,s2,s3,plum,violet,'#d68d76','#e29a7f')
     quad(sb0,sb3,sb2,sb1,ink,navy,navy,ink)
     quad(s0,s3,sb3,sb0,gold,amber,plum,navy)
     quad(s1,sb1,sb2,s2,gold,navy,plum,amber)
     wire([mix(s0,s3,.55),mix(s1,s2,.55)],.016,cream,4)
     // 2) 100%-planar solid beveled gangway plate (edges k=1.30 and k=2.28 are strictly parallel).
     const g0=[i0,yStep,kStep],g1=[i1,yStep,kStep],g2=[i1,yQuay,kQuay],g3=[i0,yQuay,kQuay]
     const gb0=add(g0,up,-th),gb1=add(g1,up,-th),gb2=[i1,yQuay-.025,kQuay],gb3=[i0,yQuay-.025,kQuay]
     quad(g0,g1,g2,g3,'#cb7f6d','#be7367','#f2b088','#f4b58d')
     quad(gb0,gb3,gb2,gb1,ink,navy,plum,navy)
     quad(g0,g3,gb3,gb0,gold,amber,plum,navy)
     quad(g1,gb1,gb2,g2,gold,navy,plum,amber)
     // Flush brass threshold hinge lip resting cleanly on the quay landing apron.
     quad(g3,g2,[i1,yQuay-.002,kQuay+.09],[i0,yQuay-.002,kQuay+.09],sun,gold,amber,gold)
     // Raised beveled gold side curbs + underside petrol girders anchored cleanly above the quay edge.
     for(const [p,q,pb,qb] of [[g0,g3,gb0,gb3],[g1,g2,gb1,gb2]]){
       wire([add(p,up,.016),add(q,up,.016)],.038,gold,5)
       wire([[p[0],.34,kDoor+.05],add(pb,up,-.01),add(qb,up,.01)],.036,petrol,5)
       gem(add(p,up,.018),.044,.044,.044,gold,sun,5)
     }
     // Six flush cream non-slip tread ribs sitting strictly +0.01m above the planar gangway deck.
     for(let r=1;r<=5;r++){
       const f=r/6
       wire([add(mix(g0,g3,f),up,.01),add(mix(g1,g2,f),up,.01)],.014,cream,4)
     }
   }
 })
 flush(site,'Cherry lantern · hinged roof and twin ring fans')
 // Foreground luggage glides on individual glowing hover pucks with crisp low-poly silhouettes.
 function sled(x,z,r,c,hat){
   at(x,.069,z,-.46,r,()=>{
     shadow(0,0,0,.74,.56,.88)
     glowDisc(0,.003,0,.52,.38,white,ice,.74,0,12)
     glowDisc(0,.001,0,.74,.54,ice,aqua,.34,0,12)
     lathe([0,0,0],[[.044,0,0,white],[.069,.22,.166,ice],[.106,.25,.186,petrol],[.156,.49,.335,navy],[.219,.581,.391,brass],[.271,.596,.398,gold],[.294,.56,.37,sun],[.297,0,0,plum]],12)
     caseBox(0,.292,0,1.08,c)
     for(let i=0;i<8;i++)gem([.574*cos(i*pi/4),.23,.392*sin(i*pi/4)],.024,.028,.024,sun,cream,4)
     if(!hat)return
     lathe([.027,.891,0],[[0,.185,.17,plum],[.034,.226,.203,gold],[.196,.231,.206,'#a244bd'],[.221,.244,.21,gold],[.258,.234,.209,'#e98cfb'],[.266,0,0,'#bf66d5']],11)
     wire([[-.062,1.15,0],[-.034,1.216,0],[.096,1.216,0],[.117,1.15,0]],.018,gold)
     seal(.02,1.03,-.214,.115)
     const pts=[[-.319,.911,.088],[-.396,.915,-.096],[-.448,.887,-.236],[-.471,.794,-.304],[-.462,.713,-.311],[-.481,.631,-.316],[-.515,.564,-.337]]
     for(let j=1;j<pts.length;j++){
       const a=pts[j-1],b=pts[j],sc=j%2?crimson:cream
       quad(a,b,add(b,[.122,.014,-.008]),add(a,[.122,.014,-.008]),sc,sc,shade(sc,.76),sc)
     }
     for(let i=0;i<3;i++)tri(add(pts[6],[.04*i,0,0]),add(pts[6],[.04*i+.03,0,0]),add(pts[6],[.04*i+.015,-.075,0]),cream,sun,gold)
     for(let i=0;i<8;i++){
       const p=a=>[.13*cos(a),.565+.13*sin(a),-.284]
       wire([[0,.565,-.284],p(i*tau/8),p((i+1)*tau/8)],.01,sun,3)
     }
   })
 }
 sled(18.68,-37.105,1.201,teal,true)
 sled(20.133,-34.328,.753,'#f16527',false)
 // Lush quay-side alien flower planters framing the stone promenade clear of the walking lane.
 planter(19.05,.04,-35.35,.92,.3)
 planter(23.15,.04,-35.65,.84,-.4)
 planter(31.25,.04,-35.65,.82,.5)
 planter(36.05,.04,-35.85,.78,-.2)
 // Paired open brass fan-gate leaves folded at the two jambs flanking the aligned boarding plate.
 for(const [x,d] of [[23.91,-1],[25.643,1]]){
   box([x,.55,-39.951],.147,1,.133,petrol)
   for(let i=0;i<6;i++)wire([[x,.177,-39.984],[x+d*.721*sin(i*pi/10),.208+.848*cos(i*pi/10),-39.984]],.025,gold)
   wire(Array.from({length:8},(_,i)=>[x+d*.721*sin(i*pi/14),.208+.848*cos(i*pi/14),-39.984]),.046,gold)
   gem([x,1.124,-39.947],.082,.115,.082,gold,sun)
 }
 // Illuminated boarding pass reader pedestal beside the near gate jamb.
 box([21.769,.62,-38.002],.271,1.129,.241,petrol)
 box([21.769,1.084,-38.002],.367,.403,.296,gold,sun)
 box([21.769,1.084,-38.16],.286,.33,.027,navy)
 quad([21.68,1.14,-38.18],[21.86,1.14,-38.18],[21.86,1.02,-38.18],[21.68,1.02,-38.18],ice,mint,aqua,ice)
 seal(21.769,1.084,-38.186,.119)
 // A small hotel key kiosk and crescent waiting benches in the sheltered bays.
 at(23.64,.042,-32.28,-.76,1,()=>{
   shadow(0,.004,0,2.03,1.4)
   lathe([0,0,0],[[0,1.157,.738,navy],[.122,1.19,.76,gold],[.199,1.051,.695,plum],[.807,1.09,.679,'#a64355'],[.861,1.186,.801,gold],[.967,1.199,.814,cream],[.973,0,0,plum]],10)
   for(const s of sides){
     wire([[s*.956,.893,0],[s*.956,2.35,0]],.057,brass,6)
     lantern(s*.769,1.944,0,.36)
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

 // Cane-swept fins, jelly stalks or petal gills give each face its own expressive silhouette.
 function face(x,y,z,r,c,t,type,angle=0){
   at(x,y,z,angle,r,()=>{
     if(type===0||type===1){
       for(const s of sides)for(let j=0;j<3;j++){
         const tip=[s*(.72-.09*j),.35-j*.18,.11+.04*j]
         blade([s*.157,.053-j*.049,0],tip,[0,.114,.014],c,type===1?'#ff7696':'#ffd28c',[s*.078,.064,-.039])
         if(type===1&&j===0)blade([s*.379,.193,0],[s*.54,.49,.126],[.08,0,0],violet,'#ff7f96')
       }
     }else if(type===2){
       for(const s of sides){
         wire([[.114*s,.226,0],[.163*s,.393,0],[.268*s,.469,0],[.381*s,.466,0]],.023,gold)
         gem([.381*s,.466,0],.078,.068,.076,gold,sun)
       }
     }else for(let i=0;i<5;i++){
       const a=i*pi/4
       blade([.18*cos(a),.16*sin(a),.013],[.53*cos(a),.49*sin(a),.024],[.085*sin(a),-.094*cos(a),.044],c,'#ffb2d2')
     }
     lathe([0,0,0],[[-.278,0,0,shade(c,.83),0,-.053],[-.201,.241,.192,c,0,-.029],[-.043,.338,.268,c],[.122,.364,.275,t],[.226,.268,.178,t],[.294,0,0,t]],12)
     for(const s of sides){
       eye(.144*s,.022,-.247,.088)
       gem([s*.23,-.074,-.207],.05,.02,.018,peach,'#ffd4ca',5)
       wire([[s*.091,.157,-.211],[s*.152,.174,-.206],[s*.201,.161,-.181]],.013,plum,3)
     }
     smile(0,-.083,-.27,.09)
   })
 }
 function arm(points,c,skin,r=.058,wave=false){
   wire(points,r,c,6)
   const p=points.at(-1)
   gem(p,r*1.26,r*1.36,r,skin,shade(skin,1.38))
   if(wave)for(let i=-1;i<=1;i++)wire([add(p,[i*.023,.036,0]),add(p,[i*.068,.145-.019*i*i,-.016])],.02,skin,5)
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
       wire([b(a),lo,b(a+.628)],.02,gold,3)
     }
     gem([.083,1.042,0],.242,.108,.221,t,gold)
     gem([.133,.961,-.209],.06,.09,.028,gold,sun)
     face(.118,1.292,-.032,1,skin,tip,type,guide?.19:0)
     if(guide){
       // Peaked bellhop cap with gold braid, crescent badge, cape emblem, and glowing welcome lantern.
       lathe([.112,1.516,-.01],[[0,.219,.217,brass],[.039,.244,.228,gold],[.066,.217,.196,navy],[.174,.262,.236,'#364387'],[.194,.255,.221,gold],[.21,0,0,navy]],9)
       gem([.13,1.556,-.183],.22,.028,.175,navy,gold)
       seal(.13,1.65,-.248,.098)
       seal(-.14,.68,-.18,.11)
       arm([[.219,.961,0],[.439,.858,-.121],[.786,1.051,-.302]],'#b34360',skin,.058)
       arm([[-.121,.936,-.051],[-.327,.748,-.155],[-.526,.826,-.295]],navy,skin,.058,true)
       wire([[.72,1.063,-.284],[.826,1.094,-.328],[.897,1.079,-.387],[.898,.862,-.419]],.018,brass,5)
       lantern(.898,.713,-.419,.40,true)
     }else for(const s of sides)arm([[s*.19,.936,0],[s*.299,.756,-.04],[s*.29,.693,-.196]],c,skin)
   })
 }
 guest(20.12,-38.146,1.102,.243,'#313b91','#616ece','#55d6ae','#c4ffe0',0,true)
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
   for(const [x,z,r,c,t,skin,cap,type] of [[-1.291,-.292,.855,'#9a297d',peach,'#ffcf32',sun,2],[.822,.31,1.055,'#47418b',gold,'#7672e6','#a6d2ff',1],[1.397,-.417,.78,teal,mint,'#38d2be',mint,3]]){
     at(x,.742,z,-.344,r,()=>{
       for(const s of sides){
         wire([[.084*s,.056,0],[s*.112,.073,-.277],[s*.107,-.18,-.319]],.062,navy)
         gem([s*.106,-.183,-.343],.08,.069,.113,brass,gold)
       }
       lathe([0,0,0],[[0,.203,.169,navy],[.067,.247,.205,c],[.312,.219,.163,c],[.381,.239,.192,t],[.452,.142,.124,t]],9)
       face(0,.644,-.021,.88,skin,cap,type,-.095)
       wire([[-.172,.383,-.136],[.023,.221,-.192],[.196,.067,-.157]],.041,plum)
       gem([.052,.19,-.223],.052,.044,.02,gold,sun)
       const adult=type===1,kidWave=type===3
       arm([[-.183,.334,0],[-.319,.395,-.056],adult?[-.48,.76,-.19]:kidWave?[-.44,.68,-.18]:[-.48,.48,-.18]],c,skin,.055,adult||kidWave)
       arm([[.18,.321,0],[.258,.207,-.064],[.239,.222,-.259]],c,skin)
       if(type===2)pilot(-.51,.63,-.24,.62)
       if(adult){
         for(let i=0;i<3;i++){
           const mx=-.172+.141*i,mz=-.304+(i%2)*.047
           quad([mx,.102,mz],[mx+.141,.118,-.265-(i%2)*.052],[mx+.141,.412,-.27-(i%2)*.05],[mx,.45,mz],i%2?mint:ice,cream,sun,'#fcab48')
         }
         wire([[-.134,.309,-.334],[-.028,.252,-.334],[.068,.368,-.334],[.178,.273,-.334]],.016,rose,3)
       }
     })
   }
 })
 flush(people,'The first holiday · lantern exchange')
 ctx.group('Site')
}
