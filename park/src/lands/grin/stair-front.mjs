// Station, looking north. Local x = 0 is the middle of the Grin stair.
// The moving fabric belongs to doorsG. The fly, ticket fan and bells stay put.
import * as T from 'three'
import {ctx, cos, sin, tau} from '../../core/scene-context.mjs'
import m12IvoryWingUrl from '../../../assets/materials/bright-bypass/m12-ivory-wing-base-512.webp?inline'
import m12PlasterFieldUrl from '../../../assets/materials/bright-bypass/m12-plaster-field-256.webp?inline'
import {addScaled,cross} from '../../core/points.mjs'
import {aroundCircle} from '../../core/lists.mjs'
import {requestRedraw} from '../../core/redraw.mjs'

const plum='#381335',dark='#211632',velvet='#640827',berry='#940d3b',rose='#cd1644',hot='#ff5160'
const navy='#14354c',sea='#086677',jade='#16b9b4',mint='#92ffdd',iris='#9760cb',lilac='#b99de0'
const copper='#8d371f',brass='#ee8a29',gold='#ffbf47',lemon='#fff290',ivory='#fff4cb',silk='#ffd2aa'
const cream='#fae0bc',stone='#dfc2a2'
const both=[-1,1],pi=Math.PI
const mix=(p,q,t)=>addScaled(p,addScaled(q,p,-1),t)

const unit=p=>p.map(v=>v/(Math.hypot(...p)||1))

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
   transform=([x,y,z])=>outer(addScaled(origin,[x*cos(angle)-z*sin(angle),y,x*sin(angle)+z*cos(angle)],scale))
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
   const a=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([u,v])=>[x+w*u/2,y-h/2,z+d*v/2]),b=a.map(p=>addScaled(p,[0,h,0]))
   edge(a,b,shade(c,.54),top);quad(...a,shade(c,.42));quad(...b,top)
 }
 function wire(pts,r,c,n=4){
   let last,v
   pts.forEach((p,i)=>{
     const t=unit(addScaled(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)],-1))
     const u=unit(cross(t,v||(Math.abs(t[1])<.9?[0,1,0]:[1,0,0])))
     v=cross(u,t)
     const row=aroundCircle(n,a=>addScaled(addScaled(p,u,r*cos(a)),v,r*sin(a)))
     if(last)edge(last,row,c,c,.8)
     last=row
   })
 }
 // Rings given as [station, radius, finish], lathed along y, z or x.
 function turned(p,rows,n=8,axis=1){
   const at=(x,y,z)=>addScaled(p,axis===1?[x,y,z]:axis===2?[x,z,y]:[y,x,z])
   let last,prev,base
   for(const [h,r,c] of rows){
     const row=r?aroundCircle(n,t=>at(r*cos(t),h,r*sin(t))):null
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
   const a=aroundCircle(8,(u,i)=>[x+w*cos(u)*(i%2?.33:1),y+h*sin(u)*(i%2?.33:1),z])
   a.forEach((p,i)=>tri(p,a[(i+1)%8],[x,y,z-w*.33],i%2?c:shade(c,.66),c,t))
 }
 // Faceted relief bell emblem for marquee fan panels, bunting pennants and tickets.
 function bellEmblem([x,y,z],s,c=gold,t=ivory){
   const p=(u,v,d=0)=>[x+u*s,y+v*s,z-d*s]
   quad(p(-.52,-.46),p(.52,-.46),p(.36,.36,.14),p(-.36,.36,.14),shade(c,.72),c,t,c)
   quad(p(-.66,-.62),p(.66,-.62),p(.52,-.46,.08),p(-.52,-.46,.08),copper,brass,t,c)
   tri(p(-.36,.36,.14),p(.36,.36,.14),p(0,.78,.08),c,t,lemon)
   tri(p(-.18,-.62),p(.18,-.62),p(0,-.88,.1),brass,gold,lemon)
 }
 function bell(p,r,n=8){
   local(p,0,r,()=>{
     turned([0,0,0],[[.16,0,copper],[.04,.84,plum],[-.08,1.03,brass],[0,1.06,lemon],[.11,.91,gold],[.33,.73,copper],[.89,.58,gold],[1.08,.44,lemon],[1.17,.16,gold],[1.22,0,brass]],n)
     wire([[0,.22,0],[0,-.2,0]],.07,brass)
     jewel([0,-.2,0],.21,.24,gold,ivory,6)
   })
 }
 // A new face on the original entrance plate and a companion blade on the arcade.
 // Keep the lettering on a curved mesh, with room for the fan under the 5.64 m slab.
 const arch=x=>4.27-.067*x*x
 function title(text,x,y,z,w,h,bend,base,source){
   const cv=source?.material.map.image||document.createElement('canvas')
   cv.width=768;cv.height=120
   const g=cv.getContext('2d'),bg=g.createLinearGradient(0,0,0,120)
   bg.addColorStop(0,base)
   bg.addColorStop(.42,bend?'#59214d':'#13687a')
   bg.addColorStop(1,base)
   g.fillStyle=bg;g.fillRect(0,0,768,120)
   // Subtle inner gilt enamel pinstripe for clean crisp framing.
   g.strokeStyle=bend?'#f5b841':'#ffcf6b';g.lineWidth=4
   g.strokeRect(14,10,740,100)
   if(bend){
     g.fillStyle='#ffcf6b'
     for(const cx of [38,730]){
       g.beginPath();g.moveTo(cx,46);g.lineTo(cx+11,60);g.lineTo(cx,74);g.lineTo(cx-11,60);g.closePath();g.fill()
     }
   }
   g.textAlign='center';g.textBaseline='middle'
   g.font=bend?'bold 88px Georgia, serif':'bold 82px Georgia, serif'
   for(const [dy,c] of [[6,'#160724'],[3,'#ee9329'],[0,ivory]]){
     g.fillStyle=c;g.fillText(text,384,62+dy,680)
   }
   const geo=new T.PlaneGeometry(w,h,bend?24:1,1),p=geo.attributes.position
   if(bend)for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+arch(p.getX(i))-y)
   const map=source?.material.map||new T.CanvasTexture(cv)
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.needsUpdate=true
   const o=source||new T.Mesh(geo,new T.MeshBasicMaterial({map}))
   o.geometry=geo;o.position.set(x-30,y,-z);o.name=text;shell.add(o)
 }
 const plate=doors.children.find(o=>o.material?.map&&o.position.x===-30&&o.position.y===5.4)
 title('GRIN THEATRE',0,arch(0),58.808,3.46,.47,true,'#241136',plate)
 title('FAMILY ROUTE  →',4.82,4.03,59.24,3.4,.47,false,'#083246')

 // Admission curtain. Deeply pleated velvet pipe folds and warm directional footlight spill.
 // The twelve original opaque folds remain behind this skin, including at the sealed center seam.
 for(const s of both){
   const cols=[0,.17,.42,.78,1],depth=[0,.076,.152,.118,0],power=[.18,.74,1.06,.46,.18]
   for(let j=0;j<8;j++){
     const v=(k,y)=>[s*(j+cols[k])*.256,y,59.84-depth[k]+.015*sin(j*2.1+y)]
     const light=(k,y)=>{
       const beam=Math.exp(-((j-6.4)**2)/(1.1+1.6*(y-1.5))-(y-1.5)*2.25)
       const glow=.46+.36*cos(.62*j+y*1.9)+.12*cos(j*7)
       const base=blend(velvet,blend(berry,hot,glow*.74),power[k])
       return blend(shade(base,y>3.32?.45:1),gold,beam*(.32+.62*power[k]))
     }
     const rows=[1.51,1.62,1.76,2.04,2.56,3.26,3.76,4.38,5.59]
     for(let k=0;k<4;k++){
       for(let i=1;i<rows.length;i++){
         const a=rows[i-1],b=rows[i]
         quad(v(k,a),v(k+1,a),v(k+1,b),v(k,b),light(k,a),light(k+1,a),light(k+1,b),light(k,b))
       }
       // Double gold bullion hem bands & subtle fringed base trim.
       for(const [y,h,c1,c2] of [[1.51,.058,copper,brass],[1.62,.052,gold,lemon],[1.72,.018,brass,ivory]]){
         const q=(a,b)=>offset(v(a,b),-.015)
         quad(q(k,y),q(k+1,y),q(k+1,y+h),q(k,y+h),shade(c1,power[k]),shade(c1,power[k+1]),shade(c2,power[k+1]),shade(c2,power[k]))
       }
     }
     if(j<7){
       star([s*(j+.52)*.256,2.14+.22*(j%3),59.655],.038,.092,gold,ivory)
       if(j%2===1)star([s*(j+.52)*.256,2.92+.08*j,59.655],.026,.064,brass,lemon)
     }
   }
   wire([[s*.03,1.56,59.695],[s*.03,4.16,59.695]],.016,gold)
 }
 flush(doors,'Admission · weighted silk and bullion')

 // Gathered velvet swags, braided gold tie-backs, valance tassels and scalloped marquee crown.
 for(const s of both){
   const swag=(t,u)=>[s*t*2.19,4.17-.27*t-.65*sin(pi*t)**.8+u*(.55+.58*sin(pi*t)),59.32+.042*cos(17*u)+.12*t+.068*cos(t*9)]
   for(let i=0;i<16;i++){
     const a=i/16,b=(i+1)/16
     for(let k=0;k<8;k++){
       const c=[velvet,rose,plum,berry,hot,berry,velvet,rose,plum]
       quad(swag(a,k/8),swag(b,k/8),swag(b,(k+1)/8),swag(a,(k+1)/8),c[k],shade(c[k],.74),c[k+1],shade(c[k+1],.8))
     }
     // Lush faceted golden bullion fringe tabs along the curved valance hem.
     for(let k=0;k<4;k++){
       const p=swag(a+k/64,0),q=swag(a+(k+1)/64,0),drop=.125+.018*(k%2)
       quad(p,q,addScaled(q,[0,-drop,.012]),addScaled(p,[0,-drop,.012]),gold,brass,k%2?lemon:gold,k%2?copper:brass)
     }
   }
   wire(Array.from({length:17},(_,i)=>swag(i/16,0)),.031,gold,5)
   // Billowing side returns cinched at the brass rosette, outside the stair and refuge.
   const layers=[[1.51,2.16,.24,59.7],[1.97,2.21,.27,59.56],[2.46,2.22,.31,59.47],[3.15,2.04,.22,59.46],[3.66,1.98,.14,59.29],[4.07,2.09,.34,59.31],[4.58,2.12,.22,59.52]]
   const side=(j,k)=>{
     const [y,x,w,z]=layers[j],t=k/12
     return [s*(x+(2*t-1)*w),y+.22*sin(pi*t)*(j===2||j===5?1:0),z+.072*cos(pi*k)+.13*cos(t*tau)]
   }
   for(let j=0;j<layers.length-1;j++)for(let k=0;k<12;k++){
     const c=k%2?shade(rose,.12):blend(velvet,hot,.24+.16*cos(k+j))
     const d=k%2?rose:plum
     quad(side(j,k),side(j,k+1),side(j+1,k+1),side(j+1,k),c,d,shade(d,.7),shade(c,1.32))
   }
   wire(layers.map((_,i)=>side(i,0)),.028,gold)
   // Sunburst brass rosette medallion, wrapped braided tie-back cord & plump multi-tier tassel.
   const x=1.98*s
   turned([x,3.66,59.13],[[-.14,0,ivory],[-.11,.088,lemon],[-.075,.142,copper],[-.042,.184,gold],[.048,.172,brass],[.19,0,copper]],10,2)
   // Braided tie-back belt embracing the cinched velvet waist.
   wire(Array.from({length:9},(_,i)=>{
     const a=pi*i/8
     return [x+s*(.18*sin(a)),3.66-.11*sin(a),59.14+.38*(1-cos(a))*.5]
   }),.032,gold,5)
   wire([[x,3.62,59.06],[x,3.21,59.11]],.033,gold,6)
   turned([x,3.21,59.11],[[-.34,0,copper],[-.34,.132,gold],[-.24,.118,lemon],[-.1,.078,brass],[-.03,.086,gold],[.03,.072,lemon],[.07,0,brass]],10)
   // Recessed brass shell-hood footlights mounted on the landing with warm floor glow.
   for(let j=0;j<2;j++){
     const o=[s*(1.74+j*.158),1.59,59.62]
     turned(o,[[0,.09,copper],[.082,.102,brass],[.096,.092,lemon],[.114,0,'#fffed8']],8)
     quad([o[0]-.11,1.592,59.54],[o[0]+.11,1.592,59.54],[o[0]+.15,1.592,59.72],[o[0]-.15,1.592,59.72],
       blend(cream,gold,.35),blend(cream,gold,.35),lemon,lemon)
   }
 }
 // Seven scalloped theatrical ticket panels with marquee bulbs on all three outer edges
 // and alternating relief golden bells (center & ±2) and diamond stars (±1 & ±3).
 for(let i=-3;i<=3;i++){
   const a=i*.387,r=1.605-.008*Math.abs(i),c=[berry,'#e43939','#ab2561','#e34428'][Math.abs(i)]
   const fan=(u,v,d=0)=>[1.49*(v*sin(a)+u*cos(a)),4+v*cos(a)-u*sin(a),59.1+d+.014*Math.abs(i)]
   const contour=[[-.093,.44],[-.276,r-.08],[-.222,r-.062],[-.198,r+.008],[-.122,r+.008],[-.068,r-.044],[0,r-.022],[.068,r-.044],[.122,r+.008],[.198,r+.008],[.222,r-.062],[.276,r-.08],[.093,.44]]
   const ring=(k,d)=>contour.map(([u,v])=>fan(u*k,(v-1)*k+1,d))
   const p=ring(1,0),q=ring(.83,-.018)
   edge(p,ring(1,.16),brass,plum);edge(p,q,lemon,gold)
   for(let j=0;j<q.length;j++){
     tri(q[j],q[(j+1)%q.length],fan(0,.98,-.052),shade(c,.76),c,shade(c,1.42))
   }
   const back=ring(1,.16)
   back.forEach((b,j)=>tri(b,back[(j+1)%p.length],fan(0,1,.16),plum,berry,plum))
   // Side marquee bulbs.
   for(const s of both)for(let j=0;j<5;j++){
     const light=fan(s*(.252-.024*j),r-.087-.142*j,-.038)
     jewel(light,.047,.047,brass,ivory,4)
     jewel(offset(light,-.025),.033,.033,lemon,'#fffff6',4)
   }
   // Top scalloped crown marquee bulbs matching 07.png's dazzling perimeter lights.
   for(const u of [-.16,0,.16]){
     const light=fan(u,r-.028,-.038)
     jewel(light,.044,.044,brass,ivory,4)
     jewel(offset(light,-.024),.03,.03,lemon,'#fffff6',4)
   }
   if(Math.abs(i)%2===0)bellEmblem(fan(0,1.28,-.068),.145,gold,ivory)
   else star(fan(0,1.304,-.068),.106,.162,gold,ivory)
 }
 // Deeply pleated golden sunburst collar & backstage brass house bell with striker and cord.
 for(let j=0;j<28;j++){
   const pt=(k,rad)=>[rad*cos(k*pi/28),4.44+.88*rad*sin(k*pi/28),59.03-.088*(k%2)]
   tri(pt(j,.84),pt(j+1,.84),[0,4.44,58.89],j%2?brass:lemon,j%2?copper:gold,j%2?plum:ivory)
 }
 bell([0,4.72,58.81],.362,14)
 wire(Array.from({length:13},(_,i)=>[.505*cos(pi*i/12),4.69+.572*sin(pi*i/12),58.89]),.048,gold,6)
 wire([[0,5.14,58.81],[0,5.23,58.81],[.75,5.14,58.8]],.042,gold,6)
 jewel([.75,5.14,58.8],.1,.108,gold,ivory,6)
 wire([[.75,5.14,58.8],[.736,4.82,58.75],[.768,4.58,58.78]],.024,gold,5)
 turned([.768,4.58,58.78],[[-.11,0,copper],[-.11,.052,gold],[-.03,.038,lemon],[.03,0,brass]],6)
 // Double-spun-gold curved cornice arch framing GRIN THEATRE.
 for(let j=0;j<24;j++){
   const point=(k,h,z)=>{const x=(k-12)*.161;return [x,arch(x)+h,z]}
   const strip=(y,z,v,w,c,t)=>quad(point(j,y,z),point(j+1,y,z),point(j+1,v,w),point(j,v,w),c,c,t,t)
   strip(-.288,58.85,.288,58.85,dark,plum)
   strip(-.288,59.47,-.288,58.85,plum,copper)
   strip(.288,59.47,.288,58.85,plum,brass)
   for(const s of both){
     strip(s*.236,58.814,s*.255,58.814,brass,gold)
     strip(s*.274,58.85,s*.298,58.795,copper,gold)
     strip(s*.298,58.795,s*.334,58.798,gold,lemon)
     strip(s*.334,58.798,s*.344,58.92,brass,copper)
   }
 }
 for(const s of both){
   star([1.816*s,arch(1.816),58.785],.076,.165,gold,ivory)
   box([1.928*s,arch(1.928),59.16],.052,.625,.7,brass,gold)
   jewel([1.94*s,arch(1.94)+.34,58.82],.055,.075,gold,ivory,5)
 }
 flush(shell,'Grin · seven ticket fan, valance and house bell')

 // The existing reveal flat has a tooth motif on its public face. A solid foil print
 // over that full band keeps the secret completely even when the admission curtain lifts.
 // Keep the original sides and the gold stitch leading around both ends.
 const print=(x,y)=>[x,y,61.737]
 for(let i=0;i<24;i++){
   const x=(i-12)*.222
   quad(print(x,3.1),print(x+.222,3.1),print(x+.222,4.6),print(x,4.6),
     navy,navy,i%2?sea:'#126071',i%2?jade:sea)
 }
 for(const y of [3.16,3.25,4.468,4.55])wire([[-2.66,y,61.72],[2.66,y,61.72]],.018,gold)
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

 // The blind arcade along the bright bypass. Sunny pastel scenery built in relief over the solid wall.
 function lantern(x,y,z,r,c){
   local([x,y,z],0,r,()=>{
     // Pleated luminous polygonal glass skirt with alternating bright ridges & jewel valleys.
     const n=10
     const rows=[[-1.12,0,brass],[-.84,.36,lemon],[-.56,.82,ivory],[.08,.72,c],[.54,.48,c],[.62,0,brass]]
     for(let j=1;j<rows.length;j++){
       const [h0,r0,c0]=rows[j-1],[h1,r1,c1]=rows[j]
       for(let i=0;i<n;i++){
         const a0=i*tau/n,a1=(i+1)*tau/n
         const pleat=k=>(k%2?1.08:.93)
         const v=(h,rad,a,k)=>[rad*pleat(k)*cos(a),h,rad*pleat(k)*sin(a)]
         const hi=i%2?blend(c1,ivory,.45):c1,lo=i%2?blend(c0,lemon,.35):c0
         if(r0===0)tri([0,h0,0],v(h1,r1,a0,i),v(h1,r1,a1,i+1),c0,hi,c1)
         else if(r1===0)tri(v(h0,r0,a0,i),v(h0,r0,a1,i+1),[0,h1,0],lo,c0,c1)
         else quad(v(h0,r0,a0,i),v(h0,r0,a1,i+1),v(h1,r1,a1,i+1),v(h1,r1,a0,i),lo,c0,c1,hi)
       }
     }
     // Flared golden bell canopy crown with stepped collar rings.
     turned([0,0,0],[[.06,.92,copper],[.14,.94,lemon],[.19,.86,gold],[.54,.58,brass],[.69,.44,copper],[.75,.37,lemon],[.87,.29,gold],[.94,0,ivory]],10)
     for(let k=0;k<5;k++){
       const u=k*tau/5
       wire([[.72*cos(u),.22,.72*sin(u)],[.88*cos(u),-.56,.88*sin(u)],[0,-1.04,0]],.044,gold,3)
     }
     jewel([0,-1.2,0],.185,.26,gold,ivory,6)
   })
 }
 function flight(x,y,r,i){
   local([x,y,59.67],0,r,()=>{
     const line=t=>[cos(t),.19*cos(t)+.26*sin(t),.4*sin(t)]
     const shape=(t,k)=>[cos(t),.19*cos(t)+.425*sin(t)*cos(k),.24*sin(t)*sin(k)]
     for(let j=0;j<10;j++){
       const a=pi*j/10,b=pi*(j+1)/10
       for(let k=0;k<4;k++){
         const c=[ivory,lemon,gold,brass,copper]
         const p=(t,n)=>shape(t,-n*pi/4)
         const f=.74+.3*sin(2*j+i)
         quad(p(a,k),p(b,k),p(b,k+1),p(a,k+1),c[k],shade(c[k],f),shade(c[k+1],f),c[k+1])
       }
     }
     // Sculpted Saturn-like golden planetary halo ring & stern fin.
     wire(Array.from({length:17},(_,j)=>addScaled(line(j*tau/16),[.24*cos(j*tau/16),0,0])),.044,gold,5)
     tri([-.92,.02,0],[-1.32,.36,.03],[-1.18,-.18,.03],gold,lemon,copper)
     for(const s of both)wire([[.49*s,-.22,.01],[.22*s,-.585,.01]],.024,copper)
     box([0,-.61,.013],.66,.138,.195,copper,gold)
     for(const j of [-1,0,1])box([j*.18,-.594,-.095],.09,.07,.016,ivory)
   })
 }
 for(let i=0;i<3;i++){
   const x=3.576+i*2.48
   // Luminous warm butter-cream architectural colonnade surround (solid & opaque).
   box([x,3.54,59.97],2.529,4.04,.052,cream,'#f0c492')
   const sky='#624e9a',mid='#8d68b8',low='#ffca94',lit='#ffda96'
   // Warm sunny apricot-to-lavender mural sky panel.
   quad([x-1,1.69,59.91],[x+1,1.69,59.91],[x+1,3.03,59.91],[x-1,3.03,59.91],low,low,mid,mid)
   const at=(j,r,z)=>[x+r*cos(pi*j/16),3.03+r*sin(pi*j/16),z]
   for(let j=0;j<16;j++){
     tri(at(j,1,59.91),at(j+1,1,59.91),[x,3.03,59.91],sky,sky,mid)
     const trim=(r,z,t,w,c,d)=>quad(at(j,r,z),at(j+1,r,z),at(j+1,t,w),at(j,t,w),c,c,d,d)
     trim(.97,59.91,.98,59.77,plum,copper)
     trim(.98,59.77,1.058,59.725,'#e0584b',lit)
     trim(1.058,59.725,1.138,59.795,gold,sea)
     trim(1.138,59.795,1.196,59.745,sea,jade)
     trim(1.196,59.745,1.252,59.775,brass,lemon)
     trim(1.252,59.775,1.252,59.96,copper,plum)
   }
   for(const s of both){
     box([x+s*1.108,2.35,59.846],.274,1.363,.207,stone,cream)
     box([x+s*1.159,2.35,59.726],.076,1.369,.038,sea,jade)
     box([x+s*.995,2.35,59.724],.058,1.369,.038,brass,gold)
   }
   // Layered faceted lavender & sunlit rose-peach mountain ridges.
   for(let j=0;j<7;j++){
     const a=2.22+.36*sin(3.7*j+i),u=x-.977+j*.28
     tri([u,1.69,59.855],[u+.15,a,59.816],[u+.28,1.69,59.855],'#553c7c',lilac,plum)
     tri([u+.15,a,59.816],[u+.28,1.69,59.855],[u+.363,1.98,59.84],cream,'#986aa8',iris)
   }
   // Plump sunlit peach-and-ivory clouds & twinkling 4-point stars.
   for(const s of both){
     const a=x+s*.56,b=2.25+.18*cos(i+s)
     for(let j=0;j<3;j++){
       const u=a+.21*(j-1),r=j===1?.205:.138
       for(let k=0;k<7;k++){
         const p=t=>[u+r*cos(pi*t/7),b+r*sin(pi*t/7),59.78-.005*j]
         tri(p(k),p(k+1),[u,b,59.77],ivory,lit,'#ff9a6e')
       }
     }
     star([x+.714*s,3.04+.22*cos(i+s),59.81],.048,.094,gold,ivory)
     star([x+.423*s,3.53+.11*s,59.81],.032,.064,lemon,ivory)
   }
   flight(x+.08*sin(2*i),2.91+.11*cos(2*i),[.52,.69,.44][i],i)
   // Wall sconce medallion, curved gooseneck bracket, lantern & warm painted pier halo.
   const a=x+1.263
   quad([a-.36,2.45,59.93],[Math.min(a+.36,9.96),2.45,59.93],[Math.min(a+.36,9.96),3.26,59.93],[a-.36,3.26,59.93],cream,cream,lemon,lemon)
   box([a,2.97,59.696],.16,.42,.16,copper,gold)
   turned([a,2.97,59.61],[[-.06,0,lemon],[-.02,.095,gold],[.04,.075,copper]],8,2)
   wire([[a,3.04,59.66],[a,3.16,59.42],[a,3.02,59.39]],.044,gold,5)
   lantern(a,2.82,59.39,.23,i===1?jade:hot)
 }
 for(const [y,h,c] of [[1.593,.135,sea],[1.668,.036,lemon],[1.724,.076,gold],[5.38,.239,sea],[5.21,.076,gold],[5.074,.074,copper]]){
   box([6.165,y,59.805],7.6,h,.365,c,gold)
 }
 // Framed glowing cream-and-gold BRIGHT BYPASS plaque with wall-mounted scrolled brass bracket.
 box([4.82,4.03,59.405],3.86,.69,.238,copper,gold)
 box([4.82,4.03,59.272],3.76,.6,.052,navy,sea)
 wire([[2.64,4.722,59.46],[6.98,4.722,59.46]],.062,gold,7)
 for(const s of both){
   const x=4.82+1.48*s,endX=4.82+2.17*s
   turned([endX,4.722,59.46],[[-.06,0,copper],[-.04,.095,gold],[.06,.07,lemon],[.14,0,ivory]],8,0)
   box([x,4.59,59.773],.18,.54,.355,copper,gold)
   wire([[x,4.35,59.36],[x,4.78,59.41],[x,4.78,59.86]],.04,gold,6)
   wire([[x,4.52,59.72],[x,4.45,59.56],[x,4.72,59.46]],.026,brass,5)
   star([4.82+1.81*s,4.03,59.22],.06,.122,gold,ivory)
   wire([[2.93,4.03+.27*s,59.234],[6.71,4.03+.27*s,59.234]],.018,gold)
 }
 flush(shell,'Bright Bypass · silk cloud regatta and enamel blade')

 // M12 (#147) — Fitted blush-ivory marble & gilded Art Deco wing wainscot panels (+1 draw, static shellG only).
 // Built directly in world space (X = x - 30, Y = y, Z = -z) at positive unit scale so CCW winding
 // produces verified outward normal (0, 0, +1) toward roomBypass. Strictly off doorsG & Reveal flat.
 {
   const mPos=[],mNorm=[],mCol=[],mUv=[],mIdx=[]
   function wingPanel(x0,x1,y0,y1,z,botShade,topShade){
     const base=mPos.length/3
     const X0=x0-30,X1=x1-30,Z=-z
     mPos.push(X0,y0,Z, X1,y0,Z, X1,y1,Z, X0,y1,Z)
     mNorm.push(0,0,1, 0,0,1, 0,0,1, 0,0,1)
     mUv.push(0,0, 1,0, 1,1, 0,1)
     mCol.push(...botShade,...botShade,...topShade,...topShade)
     mIdx.push(base,base+1,base+2, base,base+2,base+3)
   }
   // 3 upper Bright Bypass colonnade surround bays behind the 3D relief arches (z=59.940; 4 mm in front of surround box, 10-30 mm behind sconces/arches).
   for(let i=0;i<3;i++){
     const x=3.576+i*2.48
     wingPanel(x-1.236,x+1.236,1.762,5.037,59.94,[.93,.91,.90],[1,1,1])
   }
   // 6 lower Bright Bypass undercroft dado wainscot bays under Slab G (z=59.905; subtle soffit-overhang AO gradient).
   for(let k=0;k<6;k++){
     const x0=2.02+k*1.32+.01,x1=2.02+(k+1)*1.32-.01
     wingPanel(x0,x1,.155,1.13,59.905,[.95,.93,.91],[.87,.85,.84])
   }
   const wg=new T.BufferGeometry()
   wg.setAttribute('position',new T.Float32BufferAttribute(mPos,3))
   wg.setAttribute('normal',new T.Float32BufferAttribute(mNorm,3))
   wg.setAttribute('color',new T.Float32BufferAttribute(mCol,3))
   wg.setAttribute('uv',new T.Float32BufferAttribute(mUv,2))
   wg.setIndex(mIdx)
   const wMap=new T.TextureLoader().load(m12IvoryWingUrl,requestRedraw)
   wMap.colorSpace=T.SRGBColorSpace
   wMap.wrapS=T.ClampToEdgeWrapping
   wMap.wrapT=T.ClampToEdgeWrapping
   wMap.anisotropy=4
   const wMat=new T.MeshStandardMaterial({
     color:'#ebe6e0',
     map:wMap,
     vertexColors:true,
     roughness:.46,
     metalness:.06,
     emissive:'#ffeedc',
     emissiveIntensity:.54,
     side:T.FrontSide,
   })
   wMat.customProgramCacheKey=()=>'diffuse-emissive-v1'
   wMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;')}
   const wMesh=new T.Mesh(wg,wMat)
   wMesh.name='Bright Bypass · ivory wing wainscot panels'
   shell.add(wMesh)
 }

 // M12F (#158) — Seamless 256px ivory shell plaster companion field framing M12 wing panels (+1 draw, static shellG only).
 // World-space continuous 1.6 m RepeatWrapping UV with positive unit scale; strictly off doorsG & Reveal flat.
 {
   const pPos=[],pNorm=[],pCol=[],pUv=[],pIdx=[],S=1.6
   function plasterWall(x0,x1,y0,y1,z,botShade,topShade){
     const base=pPos.length/3
     const X0=x0-30,X1=x1-30,Z=-z
     pPos.push(X0,y0,Z, X1,y0,Z, X1,y1,Z, X0,y1,Z)
     pNorm.push(0,0,1, 0,0,1, 0,0,1, 0,0,1)
     pUv.push(X0/S,y0/S, X1/S,y0/S, X1/S,y1/S, X0/S,y1/S)
     pCol.push(...botShade,...botShade,...topShade,...topShade)
     pIdx.push(base,base+1,base+2, base,base+2,base+3)
   }
   function plasterSoffit(x0,x1,z0,z1,y,frontShade,backShade){
     const base=pPos.length/3
     const X0=x0-30,X1=x1-30,Z0=-z0,Z1=-z1
     pPos.push(X0,y,Z0, X0,y,Z1, X1,y,Z1, X1,y,Z0)
     pNorm.push(0,-1,0, 0,-1,0, 0,-1,0, 0,-1,0)
     pUv.push(X0/S,z0/S, X0/S,z1/S, X1/S,z1/S, X1/S,z0/S)
     pCol.push(...frontShade,...backShade,...backShade,...frontShade)
     pIdx.push(base,base+1,base+2, base,base+2,base+3)
   }
   // Broad upper colonnade plaster surround wall behind M12 wing bays, west/east stiles & upper attic frieze.
   plasterWall(2.02,9.98,1.52,5.62,59.942,[.92,.90,.88],[.99,.98,.97])
   // Six blind-arcade architectural pilasters (2.5 mm in front of stone pilaster face, 33 mm behind protruding teal/gold strips).
   for(let i=0;i<3;i++)for(const s of both){
     const px=3.576+i*2.48+s*1.108
     plasterWall(px-.137,px+.137,1.6685,3.0315,59.74,[.91,.89,.87],[.99,.98,.97])
   }
   // Foreground Slab G plaster fascia band (3 mm in front of stone fascia, 6 mm behind 16 gold stars).
   plasterWall(2.005,9.995,1.199,1.458,55.988,[.36,.15,.3],[.46,.2,.36])
   // Slab G underside plaster soffit overhanging the M12 undercroft dado wing bays (normal -Y).
   plasterSoffit(2.02,9.99,56.01,59.904,1.132,[.90,.88,.85],[.82,.80,.78])
   // Undercroft dado plaster backing & framing stiles behind the 6 M12 dado wing bays.
   plasterWall(2.02,9.98,.15,1.135,59.908,[.93,.91,.88],[.85,.83,.81])
   const pg=new T.BufferGeometry()
   pg.setAttribute('position',new T.Float32BufferAttribute(pPos,3))
   pg.setAttribute('normal',new T.Float32BufferAttribute(pNorm,3))
   pg.setAttribute('color',new T.Float32BufferAttribute(pCol,3))
   pg.setAttribute('uv',new T.Float32BufferAttribute(pUv,2))
   pg.setIndex(pIdx)
   const pMap=new T.TextureLoader().load(m12PlasterFieldUrl,requestRedraw)
   pMap.colorSpace=T.SRGBColorSpace
   pMap.wrapS=T.RepeatWrapping
   pMap.wrapT=T.RepeatWrapping
   pMap.anisotropy=4
   const pMat=new T.MeshStandardMaterial({
     color:'#ebe6e0',
     map:pMap,
     vertexColors:true,
     roughness:.78,
     metalness:0,
     emissive:'#ffeedc',
     emissiveIntensity:.5,
     side:T.FrontSide,
   })
   pMat.customProgramCacheKey=()=>'diffuse-emissive-v1'
   pMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;')}
   const pMesh=new T.Mesh(pg,pMat)
   pMesh.name='Bright Bypass · ivory shell plaster field'
   shell.add(pMesh)
 }

 // Follow the same ten pad extents as fittings, including the 80 mm datum.
 const stairs=ctx.D.items.find(q=>q.k==='stairs'&&q.l==='0'&&q.tag==='Grin')
 const [,start,width,length]=stairs.b,step=length/10,rise=stairs.h/10
 for(let j=0;j<10;j++){
   const z=start+step*j,y=.08+rise*(j+1)
   const band=(x,w,c,t,v)=>{
     const a=x-w/2,b=x+w/2,front=z-.004-v,top=y+.004+v
     quad([a,y-rise,front],[b,y-rise,front],[b,top,front],[a,top,front],shade(c,.46),shade(c,.54),c,c)
     quad([a,top,front],[b,top,front],[b,top,z+step],[a,top,z+step],t,t,shade(t,.58),shade(t,.7))
   }
   // Warm cream-apricot marble treads with overhanging bullnose lip.
   band(0,width,'#b8715e',cream,0)
   box([0,y-.006,z-.011],width+.02,.032,.028,stone,ivory)
   // Plush royal-crimson velvet carpet runner with deep riser occlusion & woven double-gold borders.
   band(0,2.66,velvet,'#c81b44',.005)
   quad([-1.08,y+.011,z+.04],[1.08,y+.011,z+.04],[1.08,y+.011,z+step-.04],[-1.08,y+.011,z+step-.04],
     '#dd2951','#dd2951',berry,berry)
   // Cylindrical golden brass stair nosing rod tucked in every riser-tread crease!
   wire([[-1.35,y-rise+.02,z+.015],[1.35,y-rise+.02,z+.015]],.017,gold,6)
   for(const s of both){
     jewel([s*1.365,y-rise+.02,z+.015],.028,.026,gold,ivory,5)
     for(const x of [1.195,1.268])band(s*x,.02,gold,lemon,.007)
     box([s*1.655,y-.012,z-.014],.685,.04,.038,brass,lemon)
     // Clean painted balustrade shadow band along outer terrazzo margins.
     quad([s*1.96,y+.009,z],[s*1.82,y+.009,z],[s*1.79,y+.009,z+step],[s*1.96,y+.009,z+step],
       '#995e60','#cfa089','#8c5258','#a66d68')
   }
 }
 // Flush royal-crimson carpet entry apron spilling smoothly onto the foreground paving.
 quad([-1.33,.04,start-.78],[1.33,.04,start-.78],[1.33,.04,start+.01],[-1.33,.04,start+.01],berry,berry,'#d6224b','#d6224b')
 for(const s of both)for(const x of [1.195,1.268]){
   quad([s*(x-.01),.042,start-.78],[s*(x+.01),.042,start-.78],[s*(x+.01),.042,start+.01],[s*(x-.01),.042,start+.01],gold,lemon,lemon,gold)
 }
 // Ornate brass ball-finial balustrades with sloped peacock-teal & gold inlaid fascia panels.
 // Strictly stays at or below handrail height (y=1.03..2.47) so left ticket press & usher stay 100% clear!
 for(const s of both){
   const x=s*1.965,p=t=>[x,1.03+t*rise,start+.083+t*step]
   const top0=p(0),top1=p(9.65),bot0=addScaled(top0,[0,-.58,0]),bot1=addScaled(top1,[0,-.58,0])
   // Recessed peacock-teal sloped balustrade panel visible on both sides, framed in gold.
   for(const f of both){
     const o=f*.032
     quad(addScaled(bot0,[o,0,0]),addScaled(bot1,[o,0,0]),addScaled(top1,[o,-.05,0]),addScaled(top0,[o,-.05,0]),
       navy,sea,jade,sea)
     wire([addScaled(bot0,[o*1.15,.06,0]),addScaled(bot1,[o*1.15,.06,0])],.015,gold,4)
     wire([addScaled(top0,[o*1.15,-.1,0]),addScaled(top1,[o*1.15,-.1,0])],.015,gold,4)
   }
   // Chunky beveled golden handrail & bottom brass stringer molding.
   wire([top0,top1],.052,gold,8)
   wire([addScaled(top0,[0,.028,0]),addScaled(top1,[0,.028,0])],.024,lemon,5)
   wire([bot0,bot1],.042,brass,6)
   // Four sculpted 4-point golden stars inlaid cleanly along the teal sloped balustrade panel.
   for(let i=0;i<4;i++){
     const q=addScaled(p(i*2.35+1.25),[0,-.295,0])
     for(const f of both)local([q[0]+f*.042,q[1],q[2]],f*pi/2,1,()=>star([0,0,0],.062,.108,gold,ivory))
   }
   // Stout fluted brass newel posts (bottom & top) + intermediate vertical gold pilasters.
   for(const j of [0,3.2,6.4,9.65]){
     const q=p(j),foot=addScaled(q,[0,j===0?-.96:-.82,0])
     const big=j===0||j===9.65
     wire([q,foot],big?.055:.034,big?gold:brass,8)
     turned(foot,[[0,big?.115:.072,copper],[.11,big?.102:.064,gold],[.18,big?.068:.038,lemon]],8)
     jewel(q,big?.092:.068,big?.11:.085,gold,ivory,6)
   }
   // Hero faceted golden diamond-ball finial crowning the foreground bottom newel post.
   turned(addScaled(top0,[0,.095,0]),[[-.09,0,copper],[-.06,.085,brass],[0,.132,gold],[.065,.118,lemon],[.155,0,ivory]],8)
 }
 // Flush sunlit lavender & seafoam paving under the bypass. Zero curb, zero obstacles.
 function paving(x0,x1,z0,z1,y,c,d){
   quad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],c,c,d,d)
 }
 for(let j=0;j<8;j++){
   const c0=j%2?'#a99ec8':'#98b6c4',c1=j>=5?'#8a78ad':'#b8b5d2'
   paving(-9,2,52+j,53+j,.032,c0,c1)
   // Warmer sunlit lavender-cream paving across the right family bypass lane.
   paving(2,10,52+j,53+j,.032,j%2?'#b7a4d2':'#a8b6cf',j>=5?'#9b82bd':'#cab8dc')
   for(let i=-8;i<=9;i++)paving(i,i+.01,52+j,53+j,.034,'#7a6a98','#74638c')
 }
 // Flush brass guidance ribbons (including z=57.95 & z=59.55 clearly visible in roomBypass).
 for(const z of [52.22,55.38,56.83,57.95,59.55]){
   const x0=z>57?2:-9
   paving(x0,10,z,z+.115,.036,brass,gold)
   paving(x0,10,z+.082,z+.102,.037,lemon,ivory)
 }
 // Crisp sunlit ivory-and-gold right-pointing floor chevrons guiding families down the right bypass!
 function chevronRow(xStart,zMid,scale=1){
   for(let i=0;i<3;i++)for(const s of both){
     const a=xStart+i*.34*scale
     quad([a,.042,zMid+s*.36*scale],[a+.16*scale,.042,zMid+s*.36*scale],
       [a+.36*scale,.042,zMid],[a+.2*scale,.042,zMid],gold,ivory,ivory,lemon)
   }
 }
 chevronRow(3.25,58.68,1.08)
 chevronRow(6.15,58.68,1.02)
 for(const x of [-6,-3,0,3,6])for(const z of [53.82,55.99])chevronRow(x,z,.88)
 // Right bypass warm cream-stone dado plinth, brass baseboard & Slab G fascia trim.
 box([6,1.31,56.006],7.994,.29,.03,stone,cream)
 box([6,1.165,56.002],7.994,.068,.038,copper,gold)
 box([6,1.482,56.009],7.994,.048,.04,gold,lemon)
 for(let i=0;i<16;i++)star([2.25+i*.5,1.338,55.982],.042,.072,gold,ivory)
 // Warm sunlit cream-sandstone dado wall under Slab G closing any dark undercroft void cleanly.
 quad([2.02,.03,59.91],[10,.03,59.91],[10,1.16,59.91],[2.02,1.16,59.91],stone,stone,cream,cream)
 quad([2.02,.03,59.89],[10,.03,59.89],[10,.15,59.89],[2.02,.15,59.89],copper,brass,lemon,gold)
 for(let i=1;i<6;i++){
   const x=2.02+i*1.32-.01
   quad([x,.15,59.898],[x+.02,.15,59.898],[x+.02,1.14,59.898],[x,1.14,59.898],'#bda089','#bda089','#caa98f','#caa98f')
 }
 // The landing before the Grin wears the hall's plum star carpet: a dark ground, a brass edge and two sizes of gold stars.
 {
  const y=1.53,deep='#35102f',lit='#4c1742',flat=(x,z,r,c)=>{for(let k=0;k<8;k++){const q=n=>{const R=n%2?r*.36:r;return [x+R*cos(n*pi/4),y+.004,z+R*sin(n*pi/4)]};tri([x,y+.004,z],q(k),q(k+1),c,c,c);tri([x,y+.004,z],q(k+1),q(k),c,c,c)}}
  for(let i=0;i<8;i++)for(let j=0;j<4;j++)paving(2+i,3+i,56+j*.985,56+(j+1)*.985,y,(i+j)%2?deep:lit,(i+j)%2?'#3e1337':'#551b49')
  for(const [z,w] of [[56.1,.07],[59.62,.07]])paving(2.1,9.9,z,z+w,y+.003,'#a8762c','#c08a36')
  for(let i=0;i<13;i++)for(let j=0;j<5;j++)flat(2.55+i*.58+(j%2)*.29,56.55+j*.68,(i*3+j*5)%4?.07:.15,(i+j)%3?'#c08a36':'#d9a7bd')
 }
 // Warm underside soffit beneath overhanging Slab G so no raw grey underside shows.
 quad([2.02,1.135,56.01],[10,1.135,56.01],[10,1.135,59.92],[2.02,1.135,59.92],'#cbb095','#cbb095',stone,stone)
 flush(fit,'Bright Bypass · amber paving, brocade treads and rails')

 // Recessed vintage brass ticket press on the east return of GR1.
 // Strictly inside x=-2.20..-2.01 and behind the z=56.0 public line (clear of GR1 lift door & stairs).
 local([-2.17,1.52,56.512],pi/2,1,()=>{
   // Stepped brass counter lip & underside wall corbels.
   box([0,.042,0],.976,.102,.184,brass,lemon)
   box([0,-.032,.018],.92,.048,.13,copper,brass)
   for(const s of both)box([s*.38,-.072,.026],.07,.06,.1,copper,gold)
   // Recessed dark plum backplate with double-beveled brass frame.
   box([0,.82,.034],.936,1.54,.069,plum,'#56244a')
   for(const s of both)box([s*.448,.82,-.014],.04,1.48,.044,copper,gold)
   box([0,1.56,-.014],.936,.044,.044,brass,lemon)
   // Cast-brass press side cheeks with top bridge arch & brass rivets.
   for(const s of both){
     box([s*.296,.425,-.054],.08,.67,.122,copper,gold)
     for(const ry of [.2,.42,.64])jewel([s*.296,ry,-.118],.02,.018,lemon,ivory,4)
   }
   wire(Array.from({length:9},(_,i)=>{
     const a=pi*i/8
     return [.296*cos(a),.735+.13*sin(a),-.058]
   }),.032,gold,5)
   // Twin knurled brass ticket rollers + meshing 8-tooth side drive gears.
   for(const h of [.345,.588]){
     turned([0,h,-.057],[[-.334,0,copper],[-.308,.088,gold],[-.254,.08,brass],[-.218,.078,lemon],[.218,.078,mint],[.252,.076,gold],[.31,.084,brass],[.334,0,lemon]],10,0)
     // Meshing brass gear teeth on both cheeks.
     for(const s of both){
       for(let g=0;g<8;g++){
         const ga=g*tau/8+(h>.45?pi/8:0)
         box([s*.315,h+.092*cos(ga),-.057+.092*sin(ga)],.028,.026,.026,gold,lemon)
       }
     }
     for(let j=0;j<8;j++){
       const x=(j-3.5)*.046
       wire([[x,h-.036,-.124],[x+.025,h+.036,-.124]],.007,sea,3)
     }
   }
   // Shallow elliptical brass ticket catch tray beneath the lower roller, flush within x=-2.20..-2.01.
   const tray=(r,y,zScale)=>aroundCircle(10,a=>[r*cos(a),y,-.088+r*zScale*sin(a)])
   edge(tray(.2,.094,.32),tray(.22,.135,.33),brass,gold,.9)
   edge(tray(.22,.135,.33),tray(.19,.135,.28),lemon,copper,.9)
   const tBot=tray(.19,.104,.28)
   tBot.forEach((p,i)=>tri(p,tBot[(i+1)%10],[0,.102,-.088],copper,brass,gold))
   // Curling emerald-and-cream printed ticket ribbon with perforations, gilt rules & mini bell icon.
   const strip=[[.535,-.124],[.412,-.144],[.304,-.138],[.175,-.086],[.136,-.11],[.138,-.148]]
   for(let i=1;i<strip.length;i++){
     const pt=(x,k)=>[x,...strip[k]]
     const cA=i%2?mint:ivory,cB=i%2?ivory:mint
     quad(pt(-.174,i-1),pt(.174,i-1),pt(.174,i),pt(-.174,i),cA,cA,cB,jade)
     for(const s of both)wire([pt(s*.142,i-1),pt(s*.142,i)],.007,brass,3)
   }
   for(let j=-3;j<=3;j++)box([j*.042,.308,-.144],.022,.009,.006,sea)
   bellEmblem([0,.406,-.147],.068,brass,gold)
   // Gleaming spoked golden flywheel with beveled rim & copper axle boss.
   const centre=[-.166,1.06,-.062],wheel=(a,r)=>addScaled(centre,[r*cos(a),r*sin(a),0])
   wire(Array.from({length:17},(_,i)=>wheel(i*pi/8,.23)),.031,gold,6)
   wire(Array.from({length:17},(_,i)=>wheel(i*pi/8,.195)),.016,lemon,4)
   for(let j=0;j<6;j++)wire([centre,wheel(j*pi/3,.222)],.021,brass,5)
   turned(centre,[[-.08,0,ivory],[-.056,.064,gold],[.048,.06,copper]],8,2)
   // Vintage brass hand-crank lever with glossy coral ball knob.
   wire([[.248,.705,-.078],[.272,.948,-.08],[.358,1.112,-.077]],.026,gold,6)
   jewel([.358,1.124,-.076],.074,.082,hot,silk,8)
   // Enamel souvenir pins above the press: golden bell & pleated crimson-and-gold fan.
   bell([-.17,1.355,-.069],.086,10)
   for(let j=-4;j<=4;j++){
     const q=t=>[.166+.148*sin(t*.19),1.34+.146*cos(t*.19),-.069]
     tri([.166,1.34,-.065],q(j-.49),q(j+.49),gold,j%2?rose:hot,lemon)
   }
 })
 // Cheerful dancing paper-craft usher on a round banded theatre drum pedestal.
 // Strictly featureless faceted prismatic opal star head (zero eyes/mouth/scares!)
 // and strictly inside x=-2.19..-2.01, z=57.17..58.38 (completely clear of press & stairs).
 local([-2.104,1.561,57.784],pi/2,.95,()=>{
   box([0,0,0],1.291,.078,.184,brass,lemon)
   // Round banded theatre drum plinth with gold hoops & diamond stars.
   turned([0,.042,0],[[0,.085,copper],[.01,.095,gold],[.09,.095,berry],[.11,.098,lemon],[.13,0,rose]],10)
   box([0,.082,0],.64,.092,.168,plum,berry)
   for(const h of [.044,.124])wire([[-.33,h,-.086],[.33,h,-.086]],.011,gold,4)
   for(let j=-2;j<=2;j++)star([j*.124,.084,-.092],.025,.037,gold,ivory)
   const ribbon=(path,c,t)=>{
     for(let i=1;i<path.length;i++){
       const p=(j,s)=>{const [x,y,r]=path[j];return [x,y+s*r,s*.018]}
       quad(p(i-1,-1),p(i,-1),p(i,1),p(i-1,1),c,shade(c,.76),t,shade(t,.98))
     }
   }
   // Swirling double-curved satin coattail ribbons selling playful pirouette motion.
   ribbon([[-.02,.885,.076],[-.235,.695,.07],[-.48,.755,.048],[-.675,.668,0]],sea,jade)
   ribbon([[-.01,.818,.102],[-.225,.628,.066],[-.452,.562,.028],[-.615,.61,0]],iris,hot)
   // Lively en-pointe dancing legs, curled coral slippers & joyfully raised arms with mitten hands.
   for(const s of both){
     const ankle=s>0?[.046,.222,0]:[-.368,.415,0]
     wire([[0,.705,0],[s*.118,.49,0],ankle],.054,silk,6)
     // Curled coral-red theatrical slipper & tiny gold ankle cuff.
     jewel(ankle,.044,.032,gold,lemon,5)
     wire([ankle,addScaled(ankle,[.022*s,-.072,0]),addScaled(ankle,[.118*s,-.084,0]),addScaled(ankle,[.142*s,-.042,0])],.038,hot,5)
     const elbow=[s*.285,.905,0],hand=[s*.485,1.12,-.028]
     wire([[0,.942,0],elbow,[s*.405,1.035,-.01]],.05,jade,6)
     jewel([s*.415,1.045,-.014],.052,.034,gold,lemon,5)
     jewel(hand,.062,.068,ivory,'#ffffff',6)
     wire([hand,addScaled(hand,[s*.098,.072,0])],.026,ivory,4)
   }
   // Flared pleated peacock-teal paper coat skirt & radiant 12-pleat golden concertina ruff collar.
   for(let j=0;j<12;j++){
     const x=(k,w,y)=>[(k-6)*w,y,k%2?-.04:.042]
     quad(x(j,.035,.608),x(j+1,.035,.608),x(j+1,.014,.804),x(j,.014,.804),j%2?sea:navy,jade,sea,gold)
     tri(x(j,.014,.804),x(j+1,.014,.804),[(j-5.5)*.026,1.01,0],navy,jade,sea)
     // Pleated golden ruff fanning around the neck.
     tri([0,.942,-.068],x(j,.041,1.045),x(j+1,.041,1.045),copper,lemon,gold)
   }
   wire([[-.21,.612,-.046],[.21,.612,-.046]],.012,gold,4)
   star([0,.73,-.048],.03,.046,gold,ivory)
   // Featureless 3D faceted prismatic opal star-crystal head (front & back peaks, zero facial features).
   const hub=[-.044,1.225,-.022]
   const opal=aroundCircle(10,(a,i)=>addScaled(hub,[(i%2?.098:.196)*cos(a+.19),(i%2?.098:.196)*sin(a+.19),.02]))
   opal.forEach((p,i)=>{
     const next=opal[(i+1)%10],c1=[mint,hot,iris,silk,ivory][i%5],c2=i%2?iris:mint
     tri(p,next,offset(hub,-.068),c1,ivory,c2)
     tri(next,p,offset(hub,.058),shade(c1,.8),c2,silk)
   })
   // Jaunty tilted plum-velvet pillbox bellhop hat with golden cord & crown stud.
   wire([[-.315,1.328,-.01],[-.025,1.454,-.01]],.025,gold,5)
   quad([-.282,1.326,-.01],[-.056,1.428,-.01],[-.122,1.545,-.01],[-.338,1.45,-.01],plum,berry,rose,plum)
   wire([[-.295,1.356,-.02],[-.07,1.456,-.02]],.011,lemon,4)
   jewel([-.232,1.515,-.012],.028,.032,gold,ivory,5)
   // Three scalloped gold foil tickets juggling cleanly in a joyful arc overhead.
   for(let j=-1;j<=1;j++){
     const x=j*.38,y=1.86-.175*j*j
     const p=(u,v)=>[x+u+.52*j*v,y+v-.52*j*u,-.036]
     quad(p(-.112,-.064),p(.112,-.064),p(.112,.064),p(-.112,.064),brass,gold,ivory,lemon)
     wire([p(-.112,-.064),p(.112,-.064),p(.112,.064),p(-.112,.064),p(-.112,-.064)],.008,gold,3)
     star([x,y,-.04],.032,.045,berry,rose)
   }
 })
 flush(fit,'GR1 · ticket press and opal pirouette')

 // Soffit, copper-gold ribs, articulated stage spots, glowing lotus lanterns & bunting garlands.
 // Leave the Grin logo above the slab and both signs completely clear.
 for(let j=0;j<6;j++){
   const x=-3.22+j*2.32
   quad([x,5.627,52.16],[x+2.32,5.627,52.16],[x+2.32,5.627,59.993],[x,5.627,59.993],navy,dark,plum,'#442444')
   box([x,5.562,56.03],.138,.126,7.78,navy,sea)
   box([x,5.492,56.03],.064,.022,7.78,copper,gold)
 }
 for(let i=0;i<4;i++){
   const z=53.81+i*1.84
   box([3.7,5.454,z],13.87,.076,.13,navy,sea)
   box([3.7,5.404,z],13.87,.028,.078,brass,gold)
 }
 for(const x of [-.9,1.42,3.74,6.06,8.38]){
   const z=57.49+(x>3?1.84:0)
   wire([[x,5.409,z],[x,5.23,z],[x+.097,5.19,z]],.025,gold,5)
   turned([x+.097,5.19,z],[[-.154,0,ivory],[-.152,.088,lemon],[-.132,.106,gold],[-.07,.084,navy],[.056,.078,dark],[.078,0,copper]],8)
 }
 // Hero foreground warm lotus lantern at upper-left plus graduated corridor star-lanterns on right.
 for(const [x,y,z,r,c] of [
   [-2.48,4.52,55.35,.42,hot],
   [2.69,4.68,56.8,.26,hot],
   [4.01,4.86,57.39,.24,jade],
   [6.66,4.79,58.73,.19,hot],
   [8.62,4.84,58.13,.22,jade]
 ]){
   wire([[x,5.58,z],[x,y+.74*r,z]],.021,gold,5)
   lantern(x,y,z,r,c)
 }
 const flags=[rose,iris,'#ff7536',sea]
 function garland(start,end,n,sag,width){
   const at=t=>addScaled(mix(start,end,t),[0,-sag*4*t*(1-t),0])
   wire(Array.from({length:n+1},(_,j)=>at(j/n)),.015,gold,4)
   for(let i=0;i<n;i++){
     const p=at((i+.5)/n),q=addScaled(at((i+.94)/n),p,-1)
     const c=flags[i%4],h=width*(1+.113*cos(13*i))
     const pt=(u,v)=>addScaled(addScaled(p,q,u),[.099*v*sin(3*i),-h*v,.068*sin(u*3+v+i)])
     quad(pt(-1,0),pt(0,0),pt(0,.73),pt(-1,1),shade(c,.6),c,shade(c,1.25),c)
     quad(pt(0,0),pt(1,0),pt(1,1),pt(0,.73),c,shade(c,.6),c,shade(c,1.36))
     wire([pt(-1,0),pt(-1,1),pt(0,.73),pt(1,1),pt(1,0)],.009,gold,3)
     if(i%4===3)bellEmblem(offset(pt(0,.37),-.075),width*.18,gold,ivory)
     else star(offset(pt(0,.365),-.075),width*.112,width*.18,gold,ivory)
     if(i%2===0)bell(addScaled(pt(-1,1),[0,-.074,0]),.059,5)
   }
 }
 garland([-3.15,5.527,56.27],[1.48,5.496,55.738],9,.64,.48)
 garland([1.42,5.439,57.478],[8.532,5.447,56.219],13,.45,.42)
 garland([5.2,5.42,58.9],[9.4,5.44,57.9],9,.36,.32)
 flush(fit,'Flying silk · foil bells and lanterns')
}
