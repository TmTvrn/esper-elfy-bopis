// Station, looking north. Local x = 0 is the middle of the Grin stair.
// The moving fabric belongs to doorsG. The fly, ticket fan and bells stay put.
import * as T from 'three'
import {ctx, cos, sin, tau} from './model.mjs'

const plum='#381335',dark='#211632',berry='#940d3b',rose='#cd1644',hot='#ff5160'
const navy='#14354c',sea='#086677',jade='#16b9b4',mint='#92ffdd',iris='#9760cb'
const copper='#8d371f',brass='#ee8a29',gold='#ffbf47',lemon='#fff290',ivory='#fff4cb',silk='#ffd2aa'
const both=[-1,1],pi=Math.PI
const plus=(p,q,s=1)=>p.map((v,i)=>v+s*q[i]), mix=(p,q,t)=>plus(p,plus(q,p,-1),t)
const around=(n,f)=>Array.from({length:n},(_,i)=>f(i*tau/n,i))
const unit=p=>p.map(v=>v/(Math.hypot(...p)||1))
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const offset=(p,z)=>[p[0],p[1],p[2]+z]

export function brightBypass(){
 const shell=ctx.group('shellG'),doors=ctx.group('doorsG'),fit=ctx.group('fit0')
 const pos=[],col=[],palette=new Map()
 function color(c){
   if(typeof c!=='string')return c
   if(!palette.has(c))palette.set(c,new T.Color(c).toArray())
   return palette.get(c)
 }
 const shade=(c,k)=>color(c).map(v=>v*k),blend=(a,b,t)=>mix(color(a),color(b),t)
 // Folded paper, lamp filaments, velvet and enamel use the same baked paint.
 const paint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 let transform=p=>p
 function local(origin,angle,scale,draw){
   const outer=transform
   transform=([x,y,z])=>outer(plus(origin,[x*cos(angle)-z*sin(angle),y,x*sin(angle)+z*cos(angle)],scale))
   draw()
   transform=outer
 }
 function tri(a,b,c,A,B=A,C=A){
   pos.push(...transform(a),...transform(b),...transform(c))
   col.push(...color(A),...color(B),...color(C))
 }
 function quad(a,b,c,d,A,B=A,C=A,D=A){tri(a,b,c,A,B,C);tri(a,c,d,A,C,D)}
 function flush(group,name){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(col,3))
   const o=new T.Mesh(g,paint)
   o.position.x=-30;o.scale.z=-1;o.name=name;group.add(o)
   pos.length=col.length=0
 }
 function edge(a,b,c,d=c,gloss=0){
   for(let i=0;i<a.length;i++){
     const j=(i+1)%a.length,t=tau*(i+.5)/a.length
     const f=.72+.3*cos(t+1)+gloss*Math.pow(Math.abs(sin(t+.27)),12)
     quad(a[i],a[j],b[j],b[i],shade(c,f),shade(c,.9*f),shade(d,f),shade(d,1.1*f))
   }
 }
 function box([x,y,z],w,h,d,c,top=c){
   const a=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([u,v])=>[x+w*u/2,y-h/2,z+d*v/2]),b=a.map(p=>plus(p,[0,h,0]))
   edge(a,b,shade(c,.54),top);quad(...a,shade(c,.42));quad(...b,top)
 }
 function wire(pts,r,c,n=4){
   let last,v
   pts.forEach((p,i)=>{
     const t=unit(plus(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)],-1))
     const u=unit(cross(t,v||(Math.abs(t[1])<.9?[0,1,0]:[1,0,0])))
     v=cross(u,t)
     const row=around(n,a=>plus(plus(p,u,r*cos(a)),v,r*sin(a)))
     if(last)edge(last,row,c,c,.8)
     last=row
   })
 }
 // Rings given as [station, radius, finish], lathed along y, z or x.
 function turned(p,rows,n=8,axis=1){
   const at=(x,y,z)=>plus(p,axis===1?[x,y,z]:axis===2?[x,z,y]:[y,x,z])
   let last,prev,base
   for(const [h,r,c] of rows){
     const row=r?around(n,t=>at(r*cos(t),h,r*sin(t))):null
     const centre=at(0,h,0)
     if(prev){
       if(last&&row)edge(last,row,prev,c,.95)
       else (last||row).forEach((a,i,ring)=>tri(a,ring[(i+1)%n],last?centre:base,last?prev:c,shade(last?prev:c,.8),last?c:prev))
     }
     last=row;prev=c;base=centre
   }
 }
 function jewel(p,r,h,c,t=lemon,n=5){
   turned(p,[[-h,0,shade(c,.5)],[0,r,c],[h,0,t]],n)
 }
 function star([x,y,z],w,h,c=gold,t=ivory){
   const a=around(8,(u,i)=>[x+w*cos(u)*(i%2?.33:1),y+h*sin(u)*(i%2?.33:1),z])
   a.forEach((p,i)=>tri(p,a[(i+1)%8],[x,y,z-w*.33],i%2?c:shade(c,.66),c,t))
 }
 function bell(p,r,n=8){
   local(p,0,r,()=>{
     turned([0,0,0],[[.16,0,copper],[.04,.83,plum],[-.07,1,brass],[0,1.02,lemon],[.1,.89,brass],[.31,.72,copper],[.89,.57,gold],[1.08,.42,lemon],[1.14,0,brass]],n)
     wire([[0,.19,0],[0,-.18,0]],.065,brass)
     jewel([0,-.18,0],.19,.22,gold)
   })
 }
 // A new face on the original entrance plate and a companion blade on the arcade.
 // Keep the lettering on a curved mesh, with room for the fan under the 5.64 m slab.
 const arch=x=>4.27-.067*x*x
 function title(text,x,y,z,w,h,bend,base,source){
   const cv=source?.material.map.image||document.createElement('canvas')
   cv.width=768;cv.height=120
   const g=cv.getContext('2d'),bg=g.createLinearGradient(0,0,0,120)
   bg.addColorStop(0,base);bg.addColorStop(.36,bend?'#552148':'#116273');bg.addColorStop(1,base)
   g.fillStyle=bg;g.fillRect(0,0,768,120)
   g.textAlign='center';g.textBaseline='middle';g.font='bold 91px Georgia, serif'
   for(const [dy,c] of [[6,'#1a0b29'],[3,'#ed8b26'],[0,ivory]]){
     g.fillStyle=c;g.fillText(text,384,62+dy,720)
   }
   const geo=new T.PlaneGeometry(w,h,bend?24:1,1),p=geo.attributes.position
   if(bend)for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+arch(p.getX(i))-y)
   const map=source?.material.map||new T.CanvasTexture(cv)
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.needsUpdate=true
   const o=source||new T.Mesh(geo,new T.MeshBasicMaterial({map}))
   o.geometry=geo;o.position.set(x-30,y,-z);o.name=text;shell.add(o)
 }
 const plate=doors.children.find(o=>o.material?.map&&o.position.x===-30&&o.position.y===5.4)
 title('GRIN THEATRE',0,arch(0),58.808,3.46,.47,true,'#261435',plate)
 title('BRIGHT BYPASS  →',4.82,4.03,59.24,3.4,.47,false,'#093347')
 // Admission curtain. Variable-width knife pleats and directional footlight spill.
 // The twelve original opaque folds remain behind this skin, including at the seam.
 for(const s of both){
   const cols=[0,.18,.41,.77,1],depth=[0,.062,.119,.103,0],power=[.24,.71,1,.49,.24]
   for(let j=0;j<8;j++){
     const v=(k,y)=>[s*(j+cols[k])*.256,y,59.83-depth[k]+.014*sin(j*2+y)]
     const light=(k,y)=>{
       const beam=Math.exp(-((j-6.6)**2)/(1+1.5*(y-1.5))-(y-1.5)*2.6)
       const glow=.48+.34*cos(.6*j+y*1.95)+.11*cos(j*7)
       return blend(shade(blend(berry,hot,glow*.68),power[k]*(y>3.29?.48:1)),gold,beam*(.27+.61*power[k]))
     }
     const rows=[1.51,1.67,1.95,2.52,3.28,3.73,4.36,5.59]
     for(let k=0;k<4;k++){
       for(let i=1;i<rows.length;i++){
         const a=rows[i-1],b=rows[i]
         quad(v(k,a),v(k+1,a),v(k+1,b),v(k,b),light(k,a),light(k+1,a),light(k+1,b),light(k,b))
       }
       for(const [y,h] of [[1.66,.046],[1.75,.014]]){
         const q=(a,b)=>offset(v(a,b),-.014)
         quad(q(k,y),q(k+1,y),q(k+1,y+h),q(k,y+h),shade(gold,power[k]),shade(gold,power[k+1]),shade(lemon,power[k+1]),shade(lemon,power[k]))
       }
     }
     if(j<7){
       star([s*(j+.52)*.256,2.18+.24*(j%3),59.674],.036,.086,gold)
       if(j%2===1)star([s*(j+.52)*.256,2.93+.07*j,59.67],.023,.057,brass)
     }
   }
   wire([[s*.032,1.585,59.708],[s*.032,4.16,59.708]],.014,brass)
 }
 flush(doors,'Admission · weighted silk and bullion')
 // Gathered swags. Shape the folds independently of the moving portière.
 for(const s of both){
   const swag=(t,u)=>[s*t*2.19,4.17-.27*t-.63*sin(pi*t)**.8+u*(.55+.57*sin(pi*t)),59.33+.037*cos(17*u)+.12*t+.065*cos(t*9)]
   for(let i=0;i<16;i++){
     const a=i/16,b=(i+1)/16
     for(let k=0;k<8;k++){
       const c=[berry,rose,plum,berry,hot,berry,plum,rose,plum]
       quad(swag(a,k/8),swag(b,k/8),swag(b,(k+1)/8),swag(a,(k+1)/8),c[k],shade(c[k],.76),c[k+1],shade(c[k+1],.79))
     }
     for(let k=0;k<3;k++){
       const p=swag(a+k/48,0),q=swag(a+(k+1)/48,0)
       quad(p,q,plus(q,[0,-.1,.008]),plus(p,[0,-.1,.008]),brass,copper,gold,lemon)
     }
   }
   wire(Array.from({length:17},(_,i)=>swag(i/16,0)),.026,gold)
   // Billowing returns gathered at the rosette, outside the stair and refuge.
   const layers=[[1.51,2.15,.22,59.7],[1.97,2.19,.24,59.58],[2.43,2.21,.27,59.5],[3.17,2.04,.21,59.49],[3.66,1.98,.14,59.31],[4.07,2.08,.32,59.33],[4.58,2.12,.21,59.53]]
   const side=(j,k)=>{
     const [y,x,w,z]=layers[j],t=k/12
     return [s*(x+(2*t-1)*w),y+.21*sin(pi*t)*(j===2||j===5?1:0),z+.065*cos(pi*k)+.12*cos(t*tau)]
   }
   for(let j=0;j<layers.length-1;j++)for(let k=0;k<12;k++){
     const c=k%2?shade(rose,.09):blend(berry,hot,.22+.14*cos(k+j))
     const d=k%2?rose:plum
     quad(side(j,k),side(j,k+1),side(j+1,k+1),side(j+1,k),c,d,shade(d,.7),shade(c,1.3))
   }
   wire(layers.map((_,i)=>side(i,0)),.025,brass)
   const x=1.98*s
   turned([x,3.66,59.15],[[-.13,0,ivory],[-.11,.08,gold],[-.074,.13,copper],[-.043,.17,lemon],[.05,.16,brass],[.19,0,copper]],10,2)
   wire([[x,3.64,59.08],[x,3.24,59.14]],.029,gold,6)
   turned([x,3.24,59.14],[[-.28,0,copper],[-.28,.112,gold],[-.055,.064,brass],[0,.069,lemon],[.04,0,brass]],10)
   // Recessed brass footlights, mounted on the landing.
   for(let j=0;j<2;j++){
     const o=[s*(1.74+j*.158),1.59,59.63]
     turned(o,[[0,.08,copper],[.078,.092,brass],[.092,.087,lemon],[.107,0,'#fffed6']],7)
   }
 }
 // Each punched ticket has a lacquer face, rolled return and a row of sockets.
 for(let i=-3;i<=3;i++){
   const a=i*.387,r=1.592-.008*Math.abs(i),c=[berry,'#e43939','#ab2561','#e34428'][Math.abs(i)]
   const fan=(u,v,d=0)=>[1.49*(v*sin(a)+u*cos(a)),4+v*cos(a)-u*sin(a),59.11+d+.014*Math.abs(i)]
   const contour=[[-.093,.44],[-.27,r-.08],[-.218,r-.061],[-.196,r],[-.12,r],[-.066,r-.042],[0,r-.024],[.066,r-.042],[.12,r],[.196,r],[.218,r-.061],[.27,r-.08],[.093,.44]]
   const ring=(k,d)=>contour.map(([u,v])=>fan(u*k,(v-1)*k+1,d))
   const p=ring(1,0),q=ring(.83,-.017)
   edge(p,ring(1,.15),brass,plum);edge(p,q,lemon,brass)
   for(let j=0;j<q.length;j++){
     tri(q[j],q[(j+1)%q.length],fan(0,.98,-.05),shade(c,.8),c,shade(c,1.4))
   }
   const back=ring(1,.15)
   back.forEach((b,j)=>tri(b,back[(j+1)%p.length],fan(0,1,.15),plum,berry,plum))
   for(const s of both)for(let j=0;j<5;j++){
     const light=fan(s*(.247-.024*j),r-.087-.141*j,-.035)
     jewel(light,.046,.046,brass,ivory,4)
     jewel(offset(light,-.024),.031,.031,ivory,'#fffff6',4)
   }
   star(fan(0,1.304,-.067),.098,.15,gold)
 }
 // Sunburst and hand-operated house bell.
 for(let j=0;j<24;j++){
   const pt=(k,r)=>[r*cos(k*pi/24),4.44+.86*r*sin(k*pi/24),59.03-.075*(k%2)]
   tri(pt(j,.8),pt(j+1,.8),[0,4.44,58.91],j%2?brass:lemon,j%2?copper:gold,j%2?plum:brass)
 }
 bell([0,4.71,58.82],.351,14)
 wire(Array.from({length:13},(_,i)=>[.497*cos(pi*i/12),4.685+.564*sin(pi*i/12),58.9]),.045,brass,6)
 wire([[0,5.12,58.82],[0,5.21,58.82],[.74,5.13,58.81]],.039,gold,6)
 jewel([.74,5.13,58.81],.094,.1,gold)
 wire([[.74,5.13,58.81],[.728,4.82,58.76],[.763,4.604,58.79]],.021,gold)
 jewel([.763,4.604,58.79],.046,.073,gold)
 for(let j=0;j<24;j++){
   const point=(k,h,z)=>{const x=(k-12)*.161;return [x,arch(x)+h,z]}
   const strip=(y,z,v,w,c,t)=>quad(point(j,y,z),point(j+1,y,z),point(j+1,v,w),point(j,v,w),c,c,t,t)
   strip(-.285,58.85,.285,58.85,dark,plum)
   strip(-.285,59.47,-.285,58.85,plum,copper)
   strip(.285,59.47,.285,58.85,plum,brass)
   for(const s of both){
     strip(s*.236,58.814,s*.253,58.814,brass,gold)
     strip(s*.274,58.85,s*.296,58.797,copper,gold)
     strip(s*.296,58.797,s*.328,58.8,gold,lemon)
     strip(s*.328,58.8,s*.338,58.92,brass,copper)
   }
 }
 for(const s of both){
   star([1.816*s,arch(1.816),58.79],.071,.156)
   box([1.925*s,arch(1.925),59.16],.044,.607,.69,brass,gold)
 }
 flush(shell,'Grin · seven ticket fan, valance and house bell')

 // The existing reveal flat has a tooth motif on its public face. A foil print
 // over that band keeps the secret even when the admission curtain lifts.
 // Keep the original sides and the gold stitch leading around both ends.
 const print=(x,y)=>[x,y,61.737]
 for(let i=0;i<24;i++){
   const x=(i-12)*.222
   quad(print(x,3.22),print(x+.222,3.22),print(x+.222,4.51),print(x,4.51),
     navy,navy,i%2?sea:'#126071',i%2?jade:sea)
 }
 for(const y of [3.25,4.468])wire([[-2.66,y,61.72],[2.66,y,61.72]],.018,gold)
 for(const s of both){
   for(let j=0;j<3;j++){
     const x=s*(1.73+j*.25)
     for(const k of both)quad([x,3.87+.19*k,61.715],[x+.106*s,3.87+.19*k,61.715],
       [x+.238*s,3.87,61.715],[x+.132*s,3.87,61.715],gold,lemon,ivory,gold)
   }
   for(let j=0;j<5;j++)star([s*(.47+.205*j),3.82+.264*sin(j*4.1+s),61.71],.042,j%2?.078:.141)
 }
 for(let j=-4;j<=4;j++){
   const a=j*.213
   const p=(u,v)=>[v*sin(a+u),3.379+v*cos(a+u),61.702]
   quad(p(-.096,.14),p(-.096,.922),p(.096,.922),p(.096,.14),copper,j%2?hot:lemon,j%2?rose:brass,gold)
 }
 flush(shell,'Opening night · foil print on the reveal flat')

 // The blind arcade. The pastel scenery is built in relief over the solid screen.
 function lantern(x,y,z,r,c){
   local([x,y,z],0,r,()=>{
     turned([0,0,0],[[-1.14,0,brass],[-.86,.34,lemon],[-.61,.79,ivory],[.12,.68,c],[.57,.46,c],[.64,0,brass]],9)
     turned([0,0,0],[[.06,.87,copper],[.13,.88,lemon],[.17,.83,brass],[.68,.43,copper],[.73,.37,lemon],[.84,.29,brass],[.9,0,gold]],9)
     for(let k=0;k<5;k++){
       const u=k*tau/5
       wire([[.69*cos(u),.21,.69*sin(u)],[.84*cos(u),-.59,.84*sin(u)],[0,-1.04,0]],.045,brass,3)
     }
     jewel([0,-1.17,0],.173,.24,gold)
   })
 }
 function flight(x,y,r,i){
   local([x,y,59.68],0,r,()=>{
     const line=t=>[cos(t),.19*cos(t)+.25*sin(t),.39*sin(t)]
     const shape=(t,k)=>[cos(t),.19*cos(t)+.419*sin(t)*cos(k),.24*sin(t)*sin(k)]
     for(let j=0;j<10;j++){
       const a=pi*j/10,b=pi*(j+1)/10
       for(let k=0;k<4;k++){
         const c=[lemon,gold,brass,copper,brass]
         const p=(t,n)=>shape(t,-n*pi/4)
         const f=.72+.31*sin(2*j+i)
         quad(p(a,k),p(b,k),p(b,k+1),p(a,k+1),c[k],shade(c[k],f),shade(c[k+1],f),c[k+1])
       }
     }
     wire(Array.from({length:17},(_,j)=>plus(line(j*tau/16),[.184*cos(j*tau/16),0,0])),.037,gold)
     for(const s of both)wire([[.49*s,-.22,.01],[.22*s,-.585,.01]],.022,copper)
     box([0,-.61,.013],.64,.131,.19,copper,gold)
     for(const j of [-1,0,1])box([j*.176,-.594,-.092],.085,.067,.015,lemon)
   })
 }
 for(let i=0;i<3;i++){
   const x=3.576+i*2.48
   box([x,3.54,59.97],2.529,4.04,.052,'#f49a65','#b75b48')
   const sky='#69539d',low='#ffb886',lit='#ffcb83'
   quad([x-1,1.69,59.91],[x+1,1.69,59.91],[x+1,3.03,59.91],[x-1,3.03,59.91],low,low,iris,iris)
   const at=(j,r,z)=>[x+r*cos(pi*j/16),3.03+r*sin(pi*j/16),z]
   for(let j=0;j<16;j++){
     tri(at(j,1,59.91),at(j+1,1,59.91),[x,3.03,59.91],sky,sky,iris)
     const trim=(r,z,t,w,c,d)=>quad(at(j,r,z),at(j+1,r,z),at(j+1,t,w),at(j,t,w),c,c,d,d)
     trim(.97,59.91,.98,59.77,plum,copper)
     trim(.98,59.77,1.056,59.73,'#da5649',lit)
     trim(1.056,59.73,1.135,59.8,brass,sea)
     trim(1.135,59.8,1.19,59.75,sea,jade)
     trim(1.19,59.75,1.246,59.78,brass,lemon)
     trim(1.246,59.78,1.246,59.96,copper,plum)
   }
   for(const s of both){
     box([x+s*1.108,2.35,59.846],.268,1.363,.207,copper,'#e68863')
     box([x+s*1.159,2.35,59.728],.074,1.369,.036,sea,jade)
     box([x+s*.997,2.35,59.726],.055,1.369,.035,brass,gold)
   }
   for(let j=0;j<7;j++){
     const a=2.19+.37*sin(3.7*j+i)
     const u=x-.977+j*.28
     tri([u,1.69,59.85],[u+.15,a,59.816],[u+.28,1.69,59.85],navy,iris,plum)
     tri([u+.15,a,59.816],[u+.28,1.69,59.85],[u+.363,1.96,59.84],silk,'#8b5d96',iris)
   }
   for(const s of both){
     const a=x+s*.56,b=2.23+.18*cos(i+s)
     for(let j=0;j<3;j++){
       const u=a+.21*(j-1),r=j===1?.19:.127
       for(let k=0;k<7;k++){
         const p=t=>[u+r*cos(pi*t/7),b+r*sin(pi*t/7),59.78-.005*j]
         tri(p(k),p(k+1),[u,b,59.77],silk,lit,'#fc8563')
       }
     }
     star([x+.714*s,3.038+.23*cos(i+s),59.81],.044,.088)
     star([x+.423*s,3.52+.112*s,59.81],.029,.058)
   }
   flight(x+.08*sin(2*i),2.89+.11*cos(2*i),[.504,.665,.423][i],i)
   const a=x+1.263
   box([a,2.97,59.696],.151,.4,.158,copper,brass)
   wire([[a,3.04,59.68],[a,3.14,59.418],[a,3.01,59.396]],.041,gold,5)
   lantern(a,2.82,59.396,.218,i===1?jade:hot)
 }
 for(const [y,h,c] of [[1.593,.135,sea],[1.668,.034,lemon],[1.721,.074,brass],[5.38,.239,sea],[5.21,.074,gold],[5.074,.074,copper]]){
   box([6.165,y,59.805],7.6,h,.365,c,gold)
 }
 // Double frame, pendant hooks and the bracket fixed to the wall above the frieze.
 box([4.82,4.03,59.405],3.82,.664,.231,copper,gold)
 box([4.82,4.03,59.273],3.747,.59,.05,navy,sea)
 wire([[2.777,4.722,59.46],[6.85,4.722,59.46]],.058,gold,7)
 for(const s of both){
   const x=4.82+1.48*s
   box([x,4.59,59.773],.16,.5,.352,copper,gold)
   wire([[x,4.35,59.367],[x,4.777,59.407],[x,4.777,59.86]],.036,gold,6)
   star([4.82+1.79*s,4.03,59.225],.056,.114)
   wire([[2.95,4.03+.26*s,59.236],[6.69,4.03+.26*s,59.236]],.015,gold)
 }
 flush(shell,'Bright Bypass · silk cloud regatta and enamel blade')

 // Follow the same ten pad extents as fittings, including the 80 mm datum.
 const stairs=ctx.D.items.find(q=>q.k==='stairs'&&q.l==='0'&&q.tag==='Grin')
 const [,start,width,length]=stairs.b,step=length/10,rise=stairs.h/10
 for(let j=0;j<10;j++){
   const z=start+step*j,y=.08+rise*(j+1)
   const band=(x,w,c,t,v)=>{
     const a=x-w/2,b=x+w/2,front=z-.004-v,top=y+.004+v
     quad([a,y-rise,front],[b,y-rise,front],[b,top,front],[a,top,front],shade(c,.4),shade(c,.5),c,c)
     quad([a,top,front],[b,top,front],[b,top,z+step],[a,top,z+step],t,t,shade(t,.5),shade(t,.66))
   }
   band(0,width,'#a34f45','#ffe0b3',0)
   band(0,2.61,berry,'#d02649',.003)
   for(const s of both){
     for(const x of [1.186,1.253])band(s*x,.018,gold,lemon,.005)
     box([s*1.647,y-.017,z-.009],.695,.044,.04,brass,lemon)
     const u=s*(1.77-.08*cos(j*pi))
     quad([s*1.99,y+.008,z],[s*1.925,y+.008,z],[u-.07*s,y+.008,z+step],[u,y+.008,z+step],'#9c5c59','#dd9b73','#a46a63','#ab6a4b')
   }
 }
 for(const s of both){
   const x=s*1.967,p=t=>[x,1.03+t*rise,start+.083+t*step]
   wire([p(0),p(9.61)],.042,gold,8)
   wire([p(0),p(9.61)].map(q=>plus(q,[0,-.538,0])),.019,brass)
   for(const j of [0,3,6,9.61]){
     const q=p(j)
     wire([q,plus(q,[0,-.811,0])],.031,brass,6)
     turned(plus(q,[0,-.811,0]),[[0,.068,copper],[.099,.062,gold],[.148,.029,lemon]],6)
     jewel(q,.071,.093,gold)
   }
   jewel(plus(p(0),[0,.097,0]),.098,.124,gold,ivory,7)
   for(let i=0;i<3;i++)star(plus(p(i*3+1.5),[0,-.275,0]),.052,.11)
 }
 // Flush stone under the edge of the raised gallery. No new kerb or path fixtures.
 function paving(x0,x1,z0,z1,y,c,d){
   quad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],c,c,d,d)
 }
 for(let j=0;j<9;j++){
   paving(-9,9,52+j,53+j,.032,j%2?'#9d98bb':'#93b5bb',j>=5?'#716688':'#b0b3c8')
   for(let i=-8;i<=8;i++)paving(i,i+.009,52+j,53+j,.034,'#74668e','#716283')
 }
 for(const z of [52.22,55.38,56.83]){
   paving(-9,9,z,z+.11,.036,brass,gold)
   paving(-9,9,z+.083,z+.1,.037,lemon,lemon)
 }
 for(const x of [-6,-3,0,3,6])for(const z of [53.82,55.99]){
   for(let i=0;i<3;i++)for(const s of both){
     const a=x+i*.274
     quad([a,.041,z+s*.327],[a+.139,.041,z+s*.327],[a+.32,.041,z],[a+.181,.041,z],gold,ivory,lemon,lemon)
   }
 }
 box([6,1.298,56.006],7.994,.274,.026,'#a46962','#ffce96')
 box([6,1.173,56.002],7.994,.064,.033,copper,gold)
 box([6,1.476,56.009],7.994,.043,.036,gold,lemon)
 for(let i=0;i<16;i++)star([2.25+i*.5,1.338,55.985],.039,.067,brass)
 flush(fit,'Bright Bypass · amber paving, brocade treads and rails')

 // Recessed ticket press on the east return of GR1. The entire assembly fits
 // between the lift casing and stair stringer, behind the z=56 public line.
 local([-2.17,1.52,56.512],pi/2,1,()=>{
   box([0,.04,0],.971,.096,.178,brass,lemon)
   box([0,.82,.034],.936,1.54,.069,plum,'#532446')
   for(const s of both)box([s*.446,.82,-.014],.037,1.47,.04,copper,gold)
   for(const s of both)box([s*.292,.412,-.054],.075,.644,.118,copper,gold)
   for(const h of [.343,.585]){
     turned([0,h,-.057],[[-.326,0,copper],[-.301,.083,gold],[-.251,.077,brass],[-.219,.075,lemon],[.219,.075,mint],[.25,.073,gold],[.305,.08,brass],[.326,0,lemon]],8,0)
     for(let j=0;j<8;j++){
       const x=(j-3.5)*.046
       wire([[x,h-.035,-.122],[x+.025,h+.035,-.122]],.007,sea,3)
     }
   }
   // Curled double ticket with punched perforation, gilt insets and star foil.
   const strip=[[.52,-.121],[.398,-.14],[.298,-.136],[.164,-.082],[.128,-.104],[.135,-.146]]
   for(let i=1;i<strip.length;i++){
     const pt=(x,k)=>[x,...strip[k]]
     quad(pt(-.167,i-1),pt(.167,i-1),pt(.167,i),pt(-.167,i),mint,mint,ivory,jade)
     for(const s of both)wire([pt(s*.136,i-1),pt(s*.136,i)],.006,brass,3)
   }
   for(let j=-3;j<=3;j++)box([j*.04,.305,-.141],.021,.009,.005,sea)
   star([0,.399,-.143],.053,.069,brass)
   const centre=[-.166,1.054,-.062],wheel=(a,r)=>plus(centre,[r*cos(a),r*sin(a),0])
   wire(Array.from({length:17},(_,i)=>wheel(i*pi/8,.218)),.027,gold,6)
   for(let j=0;j<6;j++)wire([centre,wheel(j*pi/3,.217)],.019,brass)
   turned(centre,[[-.077,0,lemon],[-.052,.059,gold],[.046,.057,copper]],8,2)
   wire([[.246,.705,-.078],[.266,.942,-.079],[.35,1.104,-.077]],.024,gold,5)
   jewel([.35,1.115,-.076],.067,.077,hot,silk,7)
   bell([-.17,1.342,-.069],.079)
   for(let j=-3;j<=3;j++){
     const q=t=>[.161+.138*sin(t*.225),1.33+.137*cos(t*.225),-.069]
     tri([.161,1.33,-.066],q(j-.49),q(j+.49),brass,j%2?rose:hot,gold)
   }
 })
 // Pirouetting paper usher. A floating opal, a pleated ruff and three tickets.
 local([-2.104,1.561,57.784],pi/2,.95,()=>{
   box([0,0,0],1.291,.078,.184,brass,lemon)
   box([0,.076,0],.677,.089,.168,plum,rose)
   for(let j=-2;j<=2;j++)star([j*.123,.073,-.09],.024,.035)
   const ribbon=(path,c,t)=>{
     for(let i=1;i<path.length;i++){
       const p=(j,s)=>{const [x,y,r]=path[j];return [x,y+s*r,s*.017]}
       quad(p(i-1,-1),p(i,-1),p(i,1),p(i-1,1),c,shade(c,.75),t,shade(t,.95))
     }
   }
   ribbon([[-.02,.882,.07],[-.23,.691,.065],[-.47,.747,.044],[-.655,.661,0]],sea,jade)
   ribbon([[-.01,.816,.096],[-.22,.627,.06],[-.444,.562,.023],[-.598,.605,0]],iris,hot)
   for(const s of both){
     const ankle=s>0?[.046,.223,0]:[-.359,.4,0]
     wire([[0,.702,0],[s*.115,.487,0],ankle],.052,silk,5)
     wire([ankle,plus(ankle,[.02*s,-.071,0]),plus(ankle,[.11*s,-.082,0]),plus(ankle,[.129*s,-.049,0])],.035,hot)
     const hand=[s*.462,1.084,-.026]
     wire([[0,.935,0],[s*.277,.877,0],[s*.39,1.01,0]],.048,jade,5)
     jewel(hand,.059,.064,ivory)
     wire([hand,plus(hand,[s*.093,.064,0])],.025,ivory)
   }
   for(let j=0;j<10;j++){
     const x=(k,w,y)=>[(k-5)*w,y,k%2?-.036:.04]
     quad(x(j,.037,.614),x(j+1,.037,.614),x(j+1,.015,.801),x(j,.015,.801),j%2?sea:navy,jade,sea,gold)
     tri(x(j,.015,.801),x(j+1,.015,.801),[(j-4.5)*.029,1.006,0],navy,jade,sea)
     tri([0,.943,-.063],x(j,.044,1.037),x(j+1,.044,1.037),copper,lemon,brass)
   }
   const hub=[-.048,1.215,-.02]
   const opal=around(10,(a,i)=>plus(hub,[(i%2?.093:.184)*cos(a+.19),(i%2?.093:.184)*sin(a+.19),.018]))
   opal.forEach((p,i)=>tri(p,opal[(i+1)%10],offset(hub,-.06),[mint,hot,iris,silk,ivory][i%5],ivory,i%2?iris:mint))
   wire([[-.31,1.317,0],[-.028,1.442,0]],.022,gold)
   quad([-.274,1.316,0],[-.059,1.417,0],[-.122,1.526,0],[-.328,1.435,0],plum,berry,rose,plum)
   for(let j=-1;j<=1;j++){
     const x=j*.366,y=1.842-.172*j*j
     const p=(u,v)=>[x+u+.52*j*v,y+v-.52*j*u,-.035]
     quad(p(-.103,-.059),p(.103,-.059),p(.103,.059),p(-.103,.059),brass,gold,ivory,lemon)
     star([x,y,-.038],.029,.041,berry)
   }
 })
 flush(fit,'GR1 · ticket press and opal pirouette')

 // Soffit, copper ribs and articulated spots. Leave the Grin logo above the
 // slab and the corridor below the flying trim clear.
 for(let j=0;j<6;j++){
   const x=-3.22+j*2.32
   quad([x,5.627,52.16],[x+2.32,5.627,52.16],[x+2.32,5.627,59.993],[x,5.627,59.993],navy,dark,plum,'#442444')
   box([x,5.562,56.03],.132,.124,7.78,navy,sea)
   box([x,5.495,56.03],.057,.018,7.78,copper,gold)
 }
 for(let i=0;i<4;i++){
   const z=53.81+i*1.84
   box([3.7,5.454,z],13.87,.073,.125,navy,sea)
   box([3.7,5.406,z],13.87,.026,.074,brass,gold)
 }
 for(const x of [-.9,1.42,3.74,6.06,8.38]){
   const z=57.49+(x>3?1.84:0)
   wire([[x,5.409,z],[x,5.234,z],[x+.097,5.193,z]],.023,gold)
   turned([x+.097,5.193,z],[[-.149,0,ivory],[-.148,.084,lemon],[-.129,.101,brass],[-.07,.082,navy],[.056,.076,dark],[.076,0,copper]],7)
 }
 for(const [x,y,z,r,c] of [[-2.62,4.434,55.58,.333,hot],[2.69,4.676,56.8,.245,jade],[4.01,4.856,57.39,.213,hot],[6.66,4.786,58.73,.162,jade],[8.62,4.84,58.13,.24,hot]]){
   wire([[x,5.58,z],[x,y+.71*r,z]],.019,gold)
   lantern(x,y,z,r,c)
 }
 const flags=[rose,iris,'#ff7536',sea]
 function garland(start,end,n,sag,width){
   const at=t=>plus(mix(start,end,t),[0,-sag*4*t*(1-t),0])
   wire(Array.from({length:n+1},(_,j)=>at(j/n)),.014,gold)
   for(let i=0;i<n;i++){
     const p=at((i+.5)/n),q=plus(at((i+.94)/n),p,-1)
     const c=flags[i%4],h=width*(1+.113*cos(13*i))
     const pt=(u,v)=>plus(plus(p,q,u),[.099*v*sin(3*i),-h*v,.068*sin(u*3+v+i)])
     quad(pt(-1,0),pt(0,0),pt(0,.726),pt(-1,1),shade(c,.58),c,shade(c,1.23),c)
     quad(pt(0,0),pt(1,0),pt(1,1),pt(0,.726),c,shade(c,.59),c,shade(c,1.35))
     wire([pt(-1,0),pt(-1,1),pt(0,.726),pt(1,1),pt(1,0)],.008,gold,3)
     star(offset(pt(0,.361),-.08),width*.106,width*.174)
     if(i%2===0)bell(plus(pt(-1,1),[0,-.074,0]),.057,5)
   }
 }
 garland([-3.15,5.527,56.27],[1.48,5.496,55.738],9,.661,.482)
 garland([1.42,5.439,57.478],[8.532,5.447,56.219],13,.466,.421)
 flush(fit,'Flying silk · foil bells and lanterns')
}
