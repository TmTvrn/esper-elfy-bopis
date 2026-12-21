// The split seed. Plan coordinates throughout, including the bent brass edging of the walk.
import * as T from 'three'
import {ctx, tau, sin, cos} from './model.mjs'

const pi=Math.PI, gold='#ed9236', honey='#ffcb54', light='#fff392', bronze='#994632', ink='#291b42', deep='#182d54', teal='#147982', mint='#4ff7da', pearl='#fffadd'
const plus=(p,v,s=1)=>p.map((x,i)=>x+v[i]*s)
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const unit=v=>{const r=Math.hypot(...v)||1;return v.map(x=>x/r)}
const diff=(a,b)=>plus(a,b,-1)
const mid=(a,b,u=.5)=>plus(a,diff(b,a),u)
const up=[0,1,0], seams=[-1,1]
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(tau*i/n,i))

export function arrival(){
 const site=ctx.group('Site')
 const colors=new Map(), rgb=c=>{
   if(typeof c!=='string')return c
   if(!colors.has(c))colors.set(c,new T.Color(c).toArray())
   return colors.get(c)
 }
 const tone=(c,k)=>rgb(c).map(ch=>ch*k)
 // One baked colour stream per visibility group. Narrow piping uses open-ended polygon sweeps.
 const xyz=[], tints=[], shadowPos=[], shadowColor=[]
 function tri(a,b,c,A,B=A,C=A){
   xyz.push(...a,...b,...c);tints.push(...rgb(A),...rgb(B),...rgb(C))
 }
 function quad(a,b,c,d,A,B=A,C=A,D=A){tri(a,b,c,A,B,C);tri(c,d,a,C,D,A)}
 function flush(group,name){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
   const o=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
   o.name=name;o.scale.z=-1;group.add(o)
   xyz.length=tints.length=0
 }
 // Grounded, softly feathered apricot penumbra and tighter violet contact.
 function shade(x,z,w,d,y=.014,opacity=.48,col='#341847'){
   const ring=seq(12,a=>[x+w*cos(a),y,z+d*sin(a)])
   for(let i=0;i<12;i++){
     shadowPos.push(x,y,z,...ring[i],...ring[(i+1)%12])
     shadowColor.push(...rgb(col),opacity,...rgb(col),0,...rgb(col),0)
   }
 }
 function skin(a,b,c,d=c,rim=true){
   for(let j=0;j<a.length;j++){
     let k=(j+1)%a.length, fac=rim?.78+.23*cos(tau*(j+.5)/a.length+1.45):1
     const lo=tone(c,fac),hi=tone(d,fac)
     quad(a[j],a[k],b[k],b[j],lo,lo,hi,hi)
   }
 }
 // Revolve an eccentric section table. Last two entries shift the centres for pose and lean.
 function lathe([x,y,z],table,n=9){
   let prev,last,col
   for(let [h,w,d,c,u=0,v=0] of table){
     const p=[x+u,y+h,z+v],ring=seq(n,a=>plus(p,[cos(a)*w,0,sin(a)*d]))
     if(prev){
       if(!w)prev.forEach((q,i)=>tri(q,prev[(i+1)%n],p,col,tone(col,.72+.24*cos(i*tau/n)),c))
       else if(!last)ring.forEach((q,i)=>tri(q,ring[(i+1)%n],prev[0],c,tone(c,.78),col))
       else skin(prev,ring,col,c)
     }
     prev=ring;last=w;col=c
   }
 }
 function oval(p,w,h,d,c,hi=tone(c,1.35),n=8){
   lathe(p,[[-h,0,0,tone(c,.39)],[-h*.62,w*.79,d*.79,tone(c,.66)],[.06*h,w,d,c],[.73*h,w*.71,d*.71,hi],[h,0,0,hi]],n)
 }
 function pipe(path,r,c,n=5){
   let prev,normal
   for(let i=0;i<path.length;i++){
     const p=path[i],t=unit(diff(path[Math.min(i+1,path.length-1)],path[Math.max(0,i-1)]))
     const u=unit(cross(t,normal||(Math.abs(t[1])>.93?[1,0,0]:up))),v=cross(u,t)
     normal=v
     const ring=seq(n,a=>plus(plus(p,u,cos(a)*r),v,sin(a)*r))
     if(prev)skin(prev,ring,c)
     prev=ring
   }
 }
 function blade(root,tip,span,c,edge=light,bulge=[0,0,-.08]){
   const m=plus(mid(root,tip,.42),bulge), l=plus(m,span),r=plus(m,span,-1),vein=plus(m,bulge)
   for(const [j,b] of [l,r].entries()){
     const side=tone(c,j?.52:.95)
     tri(root,b,vein,tone(c,.36),side,edge)
     tri(b,tip,vein,side,edge,edge)
     tri(root,b,tip,tone(c,.45),side,edge)
   }
 }
 function cutBox([x,y,z],w,h,d,c){
   const v=([a,b,e])=>[x+a*w*.5,y+b*h*.5,z+e*d*.5]
   const a=[[1,-1,1],[1,-1,-1],[-1,-1,-1],[-1,-1,1]].map(v),b=a.map(p=>plus(p,up,h))
   skin(a,b,tone(c,.72),c)
   quad(...a,tone(c,.55));quad(...b,tone(c,1.25))
 }
 function jewel(p,s,c=pearl){oval(p,s,s*1.14,s,c,pearl,5)}
 function eye(p,w,dx=0){
   oval(p,w,1.26*w,w*.82,'#140e28','#382941',10)
   oval(plus(p,[-w*.23+dx,w*.54,-w*.68]),w*.32,w*.36,w*.24,pearl,'#ffffff',6)
   oval(plus(p,[w*.23+dx,-w*.31,-w*.75]),w*.14,w*.14,w*.14,mint,pearl,5)
 }

 // A flush ceramic path running over the Walk, the fire lane and into the actual door.
 for(let j=0;j<24;j++){
   const z=-36+j*1.5
   for(let i=0;i<10;i++){
     const x=-8+1.6*i,p=(u,v)=>[x+u*.8,-.003,z+v*1.5]
     const c=tone('#efaa82',(.98+.032*sin(33*i+9*j))*(j>13?1-(j-13)*.035:1))
     quad(p(0,0),p(2,0),p(2,1),p(0,1),c,tone(c,.962),c,tone(c,1.02))
   }
 }
 const route=new T.CatmullRomCurve3([[0,28],[-3,19],[-3,12],[-3,1],[-3,-14],[-2,-26],[10,-34],[21,-40]].map(([x,z])=>new T.Vector3(x,0,z)))
 let last
 for(let i=0;i<=112;i++){
   const t=(3+4*i/112)/7, {x,z}=route.getPoint(t),n=route.getTangent(t)
   const h=Math.min(.044,Math.max(0,(x-7.5)*.022))
   const p=(d,a=0,v=0)=>[x+d*n.z+n.x*a,.006+h+v,z-d*n.x+n.z*a]
   const row=[-.565,-.52,-.435,0,.435,.52,.565].map(u=>p(u))
   if(last&&x>7.5){
     // Keep the continuation over the dock water supported, with a warm outer rim.
     const q=p(-1.36),b=p(1.36),m=plus(last[0],diff(last[0],last[3]),1.407),e=plus(last[6],diff(last[6],last[3]),1.407)
     quad(...[q,b,e,m].map(a=>plus(a,up,-.009)), '#e9a07b')
     for(const [a,f] of [[q,m],[b,e]])quad(a,f,plus(f,up,-.22),plus(a,up,-.22),gold,honey,bronze,bronze)
   }
   if(last)for(let j=0;j<6;j++){
     const c=[honey,deep,'#20d9d7','#23e8dc',deep,gold][j]
     quad(last[j],row[j],row[j+1],last[j+1],c,c,tone(c,1+.066*cos(i)),tone(c,.94))
   }
   if(i%8===5&&i<88){
     for(const s of seams)tri(p(0,-.16),p(.155*s,.095),p(0,.13,.022),honey,s<0?gold:light,pearl)
     tri(p(-.155,.095),p(0,.18),p(.155,.095),gold,honey,light)
   }
   last=row
 }
 for(const s of seams)for(let j=0;j<25;j++){
   let z=-35.46+j*1.055
   cutBox([s*7.97,.021,z],.13,.066,1.045,j%3?gold:honey)
 }
 // Soft diagonal cast from the elevated track, still transparent over the inlay.
 for(const [a,b,u,v] of [[-.69,-.43,0,.31],[-.43,.43,.31,.31],[.43,.69,.31,0]]){
   for(const [x,t,o] of [[-8,a,u],[8,a,u],[8,b,v],[-8,a,u],[8,b,v],[-8,b,v]]){
     shadowPos.push(x,.011,-23.6-.32*x+t)
     shadowColor.push(...rgb('#36184f'),o)
   }
 }

 // Recessed tunnel ribs. Several arcs recede through the last pair of rock piers.
 function arch(z,rx,ry,depth){
   const point=(a,w,v)=>[(rx+w)*cos(a),.45+(ry+w)*sin(a),z+v]
   let prev
   const profile=[[-.2,depth,'#4b294b'],[-.2,.06,'#97604c'],[-.14,-.09,gold],[0,-.15,light],[.13,-.05,gold],[.17,.02,bronze],[.46,.02,teal],[.58,-.1,honey],[.67,.07,bronze],[.69,depth,deep],[-.2,depth,deep]]
   for(let i=0;i<=30;i++){
     const a=pi*i/30,ring=profile.map(([w,v])=>point(a,w,v))
     if(i)for(let j=1;j<ring.length;j++){
       const c=profile[j-1][2],d=profile[j][2]
       quad(prev[j-1],ring[j-1],ring[j],prev[j],c,c,d,d)
     }
     if(i%2===1)jewel(point(a,.32,-.025),.077)
     prev=ring
   }
   for(const s of seams)cutBox([s*(rx+.2),.28,z+depth/2],.92,.56,depth+.18,bronze)
 }
 for(const [i,z] of [-12.85,-10.05,-1.48].entries()){
   arch(z,[6.48,6.06,4.45][i],[3.22,3.32,3.98][i],i?1.16:2.8)
   const y=3.39+i*.18
   lathe([0,y,z+.3],[[-.5,0,0,light],[-.18,.79,.65,'#fff644'],[-.12,.9,.72,gold],[-.04,.93,.72,light],[.16,.44,.36,bronze],[.34,0,0,gold]],8)
   for(let j=0;j<8;j++)pipe([[0,y-.5,z+.3],[.79*cos(j*pi/4),y-.18,z+.3+.65*sin(j*pi/4)]],.023,gold)
 }
 // Cut pink glass seed petals and a brass frame suspending a miniature crescent.
 function petal(x,y,z,dx,dy,w,empty=false){
   const base=[x,y,z],L=Math.hypot(dx,dy)
   const point=(t,d,h=0)=>[x+t*dx+dy/L*d*w,y+t*dy-dx/L*d*w,z+h]
   const ring=[[0,0],[.22,.85],[.51,1],[.79,.66],[1,0],[.79,-.66],[.51,-1],[.22,-.85],[0,0]].map(([a,b])=>point(a,b))
   pipe(ring,.085,gold,7)
   if(empty)return
   for(let i=0;i<8;i++){
     const a=ring[i],b=ring[i+1],peak=point(.49,0,-.23)
     tri(a,b,peak,'#ca2063',i%3?'#ff4f94':'#ffb8e8','#ffdd92')
     tri(a,b,point(.49,0,.18),'#981c58','#ff5f96',light)
     if(i%2===0)pipe([a,peak],.015,'#ffd5ac',3)
   }
 }
 for(const s of seams){
   petal(.83*s,3.86,-13.35,1.91*s,1.19,.51)
   petal(2.53*s,3.6,-13.24,2*s,1.04,.51)
 }
 petal(0,3.87,-12.9,0,1.64,.92)
 petal(0,3.64,-13.78,0,1.58,.81,true)
 pipe([[0,5.17,-13.79],[0,4.39,-13.79]],.021,honey)
 lathe([0,4.22,-13.82],[[-.16,0,0,gold],[-.05,.39,.18,'#fc677b'],[.04,.49,.19,light],[.07,.38,.14,teal],[.10,0,0,mint]],7)
 for(let i=-1;i<=1;i++)jewel([.27*i,4.34,-13.98],.079,i===0?mint:light)

 // Broken geode interiors recessed behind chipped, bevelled stone. The rock banks stop short of rail and lot walk.
 function fin(s,x,z,w,h,lean){
   const point=(a,b,v=0)=>[s*(x+a*w+lean*b),b*h,z+v]
   const outline=[[-.85,0],[-1,.26],[-.64,.42],[-.97,.68],[-.72,.93],[-.28,1],[.5,.91],[1,.64],[.85,.33],[1,0]]
   const center=point(-.24,.59,.32)
   const ring=outline.map(([a,b],i)=>point(a,b,.16*cos(i*48)))
   const lip=ring.map((q,i)=>plus(mid(q,center,.19),[0,0,-.26-.15*cos(17*i)]))
   const mouth=lip.map(q=>mid(q,center,.34)),pit=mouth.map(q=>plus(mid(q,center,.31),[0,0,.55]))
   const rear=ring.map(q=>plus(q,[0,-.14,2.25]))
   for(let i=0;i<ring.length;i++){
     const k=(i+1)%ring.length
     const a=['#77547c','#483954','#835d96','#9683bd','#b698c2','#ffb184','#8d71ab','#504265','#69568b','#503654'][i]
     quad(ring[i],ring[k],rear[k],rear[i],a,tone(a,.86),'#443759','#362947')
     tri(ring[i],lip[i],lip[k],a,tone(a,1.26),tone(a,.69))
     tri(ring[i],lip[k],ring[k],a,tone(a,.79),tone(a,.9))
     quad(lip[i],lip[k],mouth[k],mouth[i],a,tone(a,.62),'#ffc3d6','#bd8fc3')
     quad(mouth[i],mouth[k],pit[k],pit[i],'#ad71d3','#664290','#39175c','#642071')
     tri(pit[i],pit[k],center,'#49226c','#8025a7','#2a1649')
     tri(rear[i],rear[k],plus(center,[0,0,2]),'#433957')
     if(i<5||i>6){
       let root=mid(pit[i],mouth[i])
       blade(root,plus(mid(root,center,.53),[0,.1,-.6]),[.13*w,.03,0],i%3?'#db63ff':'#39ddfe','#fff4fa',[0,0,-.12])
     }
   }
 }
 function lamp(x,z,h){
   shade(x,z,h*.52,h*.51)
   lathe([x,0,z],[[0,.29,.29,ink],[.11,.25,.25,bronze],[h*.55,.16,.16,deep],[h*.59,.22,.22,honey],[h*.62,.16,.16,light],[h*.87,.26,.26,pearl],[h*.9,.34,.34,honey],[h,.055,.055,gold],[h+.09,0,0,light]],6)
   for(let j=0;j<6;j++)pipe([[x+.16*cos(j*pi/3),h*.61,z+.16*sin(j*pi/3)],[x+.26*cos(j*pi/3),h*.9,z+.26*sin(j*pi/3)]],.026,bronze,4)
   shade(x,z,1.35,.92,.015,.38,honey)
 }
 for(let s of seams){
   fin(s,8.65,-15.69,2.04,5.63,-1.67)
   fin(s,7.37,-16.86,1.16,3.09,-.4)
   fin(s,8.16,-11.86,1.78,6.47,1.4)
   for(let [x,z,h] of [[6.22,-17.34,1.31],[5.54,-15.64,1.03],[6.65,-11.71,1.44],[4.87,-2,1.25]])lamp(s*x,z,h)
 }

 // Finned, brass-shod express used both in the window demonstration and in the child's arms.
 function engine(x,y,z,r,body=teal){
   const p=(a,b,c=0)=>[x+r*a,y+r*b,z+r*c]
   oval(p(0,0),.54*r,.19*r,.205*r,body,mint,9)
   oval(p(0,-.14),.54*r,.056*r,.2*r,ink,bronze,7)
   for(const s of seams){
     for(let i=-1;i<2;i++){
       oval(p(.15+.14*i,.02,s*.183),.088*r,.092*r,.037*r,gold,light,6)
       oval(p(.15+.14*i,.024,s*.206),.053*r,.072*r,.024*r,'#ff5965',light,6)
     }
     blade(p(-.28,.13,s*.09),p(.42,.34,s*.24),[.076*r,-.084*r,s*.028*r],teal,mint,[0,.033*r,-.045*r])
     pipe([p(-.47,-.065,s*.11),p(-.19,-.11,s*.2),p(.42,-.11,s*.18)],.018*r,honey,4)
   }
   oval(p(-.25,.069),.196*r,.121*r,.201*r,ink,'#206799',7)
   oval(p(-.49,.01),.1*r,.135*r,.132*r,gold,honey)
   oval(p(-.535,.018,-.052),.084*r,.094*r,.093*r,light,pearl)
 }
 function parcel(p,w,c){
   const [x,y,z]=p
   cutBox(p,w,w*.73,w*.76,c)
   cutBox(p,w*.16,w*.746,w*.78,honey)
   cutBox(p,w*1.014,w*.113,w*.785,gold)
   for(const s of seams)blade([x,y,z-w*.406],[x+s*w*.27,y,z-w*.41],[0,w*.12,0],honey,pearl,[0,0,-w*.025])
 }
 // Two open shop windows nested in the existing rock line. Neither counter projects onto the crossing to parking.
 for(const s of seams){
   const X=s*9.83,Z=-17.98
   const at=(u,h,v=0)=>[X+u,h,Z+v]
   cutBox(at(0,1.78,1.07),5.7,3.56,.24,'#652d46')
   for(const e of seams){
     cutBox(at(e*2.82,1.75,.25),.24,3.5,1.91,bronze)
     cutBox(at(e*2.82,1.5,-.74),.123,3.03,.12,honey)
   }
   for(let i=0;i<11;i++){
     const u=(i-5)*.548,c=i%2?'#ffa453':'#f55752'
     const corners=[at(u-.27,3.99,1),at(u+.27,3.99,1),at(u+.27,3.38,-1.08),at(u-.27,3.38,-1.08)]
     quad(...corners,c,c,tone(c,1.5),tone(c,1.5))
     const [,,a,b]=corners, m=at(u,3.13,-1.08)
     quad(a,b,plus(b,up,-.17),plus(a,up,-.17),c)
     tri(plus(a,up,-.17),plus(b,up,-.17),m,c,c,honey)
     pipe([plus(b,up,-.17),m,plus(a,up,-.17)],.022,honey,4)
   }
   pipe([at(-3,3.4,-1.08),at(3,3.4,-1.08)],.045,honey)
   cutBox(at(0,.52,.18),5.66,1.04,1.21,bronze)
   for(let y of [.09,.98,2.96])cutBox(at(0,y,-.47),5.6,.098,.23,honey)
   for(let j=0;j<4;j++){
     const u=(j-1.5)*1.36
     cutBox(at(u,.52,-.46),1.25,.72,.11,j%2?'#55217f':'#18546b')
     if(s<0)engine(...at(u,.5,-.62),.88,j%2?'#dd4959':teal)
     else parcel(at(u,.55,-.58),.62,j%2?teal:'#ab4597')
   }
   if(s<0){
     const head=at(-1.15,2.25,-.26)
     oval(at(-1.16,1.4),.52,.73,.51,'#924082','#ea4f69')
     oval(head,.94,.59,.61,'#11a8ac',mint,12)
     for(const j of [-1,0,1]){
       const p=plus(head,[j*.46,.09-j*j*.07,-.55+.11*j*j])
       oval(p,.223,.242,.11,light,pearl);eye(plus(p,[.023,0,-.086]),.126)
     }
     pipe([at(-1.66,2,-.69),at(-1.39,1.89,-.74),at(-1.08,1.86,-.75),at(-.76,2.02,-.69)],.049,ink)
     lathe(head,[[.45,.66,.5,deep],[.54,.72,.58,honey],[.79,.83,.58,'#a73878'],[.91,0,0,'#f4326c']])
     jewel(at(-1.15,2.95,-.82),.118)
     for(const e of seams){
       pipe([at(-1.13+e*.37,1.55),at(-1.09+e*.74,1.33,-.4),at(-.8+e*.62,1.56,-.8)],.124,teal)
       oval(at(-.8+e*.62,1.56,-.8),.188,.159,.16,honey,light)
     }
     pipe([at(-.18,1.56,-.8),at(.13,1.56,-.8),at(.13,1.28,-.8),at(.4,1.28,-.8)],.073,gold)
     engine(...at(1.37,1.55,-.3),1.94,'#db2f6a')
   }else{
     oval(at(-1,1.41,.01),.45,.63,.36,'#325186','#6fb8cc')
     oval(at(-1,2.04,-.13),.57,.51,.44,'#bc5898','#ffa187')
     for(const e of seams){
       eye(at(-1+e*.21,2.11,-.55),.106)
       pipe([at(-1+e*.34,1.59),at(-.68+.49*e,1.54,-.68)],.084,'#db64a6')
     }
     parcel(at(-.67,1.56,-.69),.68,teal)
     for(let j=0;j<4;j++){
       const u=.13+j*.63
       for(let i=0;i<3;i++){
         const y=1.22+i*.136
         lathe(at(u,y),[[0,.21,.19,bronze],[.22,.3,.24,honey],[.24,.32,.27,light]],7)
       }
       pipe(Array.from({length:9},(_,i)=>at(u+.27*cos(i*pi/8),1.68+.37*sin(i*pi/8))),.031,honey)
     }
   }
 }
 // A scalloped spring stepped through rock terraces on the lawn. Gold-tipped folded leaves, fern volutes and nectar cups.
 function tuft(x,y,z,r,kind=0){
   const [shade,tip]=[['#217e68','#bcf43b'],['#166461','#46edb3'],['#9c1858','#ff7d8e']][kind]
   for(let i=0;i<9;i++){
     const a=i*2.4+x,H=(.44+i*.086)*r,b=(1.06-i*.084)*r
     blade([x,y,z],[x+b*cos(a),y+H,z+b*sin(a)],[-.19*r*sin(a),.04*r,.19*r*cos(a)],shade,tip,[0,.145*r,0])
   }
 }
 function cup(x,y,z,r){
   const p=[x+r*.34,y+r*1.05,z]
   pipe([[x,y,z],[x+.11*r,y+.75*r,z],p],.047*r,'#7bb521',4)
   lathe(p,[[-.15*r,0,0,'#aa2249'],[.21*r,.33*r,.33*r,'#f9426b'],[.38*r,.45*r,.45*r,'#ff9757'],[.23*r,0,0,'#9c2456']],7)
   for(let i=0;i<5;i++){
     const a=i*tau/5,top=plus(p,[cos(a)*.25,.48+.11*sin(i),sin(a)*.25],r)
     pipe([p,top],.021*r,honey,3)
     jewel(top,.061*r,honey)
   }
 }
 function fern(x,y,z,r){
   const curl=Array.from({length:21},(_,i)=>{
     const a=-pi+i*.47,b=r*(.59-i*.026)
     return [x+b*cos(a),y+.99*r+b*sin(a),z-.088*r*sin(i*.42)]
   })
   curl.unshift([x-.68*r,y,z])
   pipe(curl,.069*r,'#c1df29')
   for(let i=1;i<curl.length-1;i++){
     const m=mid(curl[i-1],curl[i]),v=unit(diff(curl[i],curl[i-1]))
     blade(m,plus(curl[i],[-v[1],v[0],0],r*(.26-.011*i)),[0,0,r*.21],'#64981d','#f3fd47',[.03,.05,-.04])
   }
 }
 for(const [x,z,k] of [[15.4,-15,3.25],[20.3,-14.8,4.52],[25.6,-13,6.2],[29.7,-15.3,4.97],[14.2,-11.9,4.17],[10.72,-25.98,1.3]]){
   for(let i=0;i<4;i++){
     const r=k*(.36-.055*i)
     lathe([x,k*i*.183,z],[[0,r,r*.83,deep],[r*.27,r*.94,r*.89,'#137b6e'],[k*.41,0,0,i===3?light:'#95cf38']],7)
   }
   jewel([x,k*.97,z],.083*k,light)
 }
 // Broad facets break the cascades into electric and white ribbons.
 for(let i=0;i<3;i++){
   const x=20.67-i*2.68,z=-15.48-i*1.27,y=4.53-1.46*i
   oval([x+.56,y/2-.32,z+.45],3.76,y*.71,2.34,'#59437a','#9283bd',9)
   oval([x,y-.031,z],2.3,.195,1.49,teal,mint,10)
   const row=(j,u)=>[x+j*.205-2*u,y+.1-1.51*u*u,z-1.12-.22*j-.82*u]
   for(let j=-5;j<5;j++){
     for(let k=0;k<4;k++){
       const a=k/4,b=(k+1)/4
       quad(row(j,a),row(j+1,a),row(j+1,b),row(j,b),k===0?pearl:mint,j%3?'#35a9f8':'#e9ffff','#1979cd',k===3?pearl:'#59ddfa')
     }
     jewel(row(j,1),.1+.09*(j%2===0),mint)
   }
 }
 for(let i=0;i<7;i++){
   const x=12.88+sin(i)*.55,z=-18.3-i*1.16
   oval([x,-.103,z],3.36,.23,2.23,'#116ea4','#2cded6',11)
   for(let j=0;j<7;j++){
     const p=[x+2.61*sin(i*19+j),.142,z+1.2*cos(i-j)]
     tri(plus(p,[-.31,0,0]),plus(p,[.26,0,.11]),plus(p,[.03,0,-.13]),pearl,mint,'#77edfd')
   }
 }
 for(let [x,z,w,h] of [[9.1,-25.74,1,1.1],[11.45,-26.35,1.2,1.6],[14.1,-26.56,.98,1.34],[15.85,-24.7,1.29,2.42],[8.74,-28.68,.79,.83],[-4.92,-25.7,.92,.57]]){
   shade(x,z,w*1.8,w*1.34)
   oval([x,.14,z],w,.52*w,.87*w,'#594370','#a889a5',7)
   tuft(x,.37*w,z,w*.84)
   tuft(x-.41*w,.24,z-.37,w*.59,1)
   for(let j=0;j<3;j++)cup(x+.44*w*(j-1),.27,z-.35*w,w*(.59+.31*sin(j*2)))
   if(h>1.1)fern(x+.29,.36,z,h*.74)
 }
 for(const s of seams){
   for(let j=0;j<4;j++){
     const x=s*(9.45+.41*j),z=-14.4+1.58*j
     tuft(x,3.6,z,.93,1);tuft(x-.2,3.81,z-.25,.65)
     cup(x,4,z,.62)
   }
   tuft(s*7.54,.42,-17.11,.85)
   fern(s*7.26,.31,-17.23,.93)
 }
 // Small arcs of water leap over the planter lips and break into droplets.
 for(let j=0;j<7;j++){
   let a=j*pi/6,x=12.44+2.17*cos(a),z=-24.42+1.47*sin(a)
   const jet=Array.from({length:11},(_,k)=>[x-1.39*cos(a)*k/10,.1+sin(pi*k/10)*(.8+.55*sin(a)),z-1.55*k/10])
   pipe(jet,.039,mint,4)
   jewel(jet[9],.064);jewel(jet[10],.13,mint)
 }
 const sprout=[-4.65,.99,-26.12]
 oval(sprout,.27,.24,.23,'#71b425','#caff54')
 for(let s of seams){
   eye(plus(sprout,[.095*s+.081,.038,-.193]),.052)
   blade(plus(sprout,[0,.12,0]),plus(sprout,[.38*s,.47,0]),[0,.098,.04],teal,mint)
 }
 flush(site,'Split seed arch, promenade and terrace springs')

 function softShadows(group){
   const shadows=new T.BufferGeometry()
   shadows.setAttribute('position',new T.Float32BufferAttribute(shadowPos,3))
   shadows.setAttribute('color',new T.Float32BufferAttribute(shadowColor,4))
   const penumbra=new T.Mesh(shadows,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false,forceSinglePass:true}))
   penumbra.name='Contact and dapple on promenade';penumbra.scale.z=-1;group.add(penumbra)
   shadowPos.length=shadowColor.length=0
 }
 softShadows(site)
 // Shopbound travellers. A common articulated boot and flared tunic block gets a different cut, face and crest for each guest.
 function coat(x,z,r,c,hem,dir=-1){
   const p=(a,b,v=0)=>[x+a*r,.018+b*r,z+r*v]
   shade(x,z,.51*r,.38*r,.018,.65)
   shade(x-.41*r,z-.088*r,1.03*r,.28*r,.016,.53)
   for(const s of seams){
     const a=s*.128,v=s*.088
     pipe([p(a,.32),p(a,.16,v),p(a,.069,v)],.053*r,ink)
     oval(p(a+dir*.037,.059,v),.124*r,.064*r,.077*r,'#332136','#532c45',7)
     shade(x+a*r,z+v*r,.16*r,.113*r,.018,.78)
   }
   lathe(p(0,0),[[.175*r,0,0,ink],[.195*r,.334*r,.268*r,hem],[.235*r,.335*r,.27*r,c],[.59*r,.2*r,.193*r,c],[.8*r,.234*r,.217*r,tone(c,1.3)],[.9*r,0,0,hem]],10)
   return p
 }
 function cape(p,r,n,c,l,dir=-1){
   // Overlapping, individually folded mantle petals curl back behind the shoulders.
   for(let i=0;i<n;i++){
     const a=-1.26+i*2.53/(n-1),u=-dir*cos(a),v=sin(a)
     const root=p(.108*u,.86,.114*v),end=p(.615*u,.29+.15*cos(a*2)-.075*(i%2),.46*v)
     const w=[-.147*r*v,0,.15*r*u],bend=[u*.079*r,.057*r,v*.093*r]
     blade(root,end,w,c,l,bend)
     pipe([plus(mid(root,end,.42),plus(bend,w)),end,plus(mid(root,end,.42),plus(bend,w,-1))],.0088*r,l,3)
   }
 }
 // Violet companion with a long split crest, gold-dipped mantle and punched ticket satchel.
 {
   const r=1.38,p=coat(4.91,-31.06,r,'#a32b63','#ff8051')
   cape(p,r,7,'#aa2761','#ffbb41')
   for(let i=0;i<7;i++){
     const a=-1.61+i*.52,u=cos(a),v=sin(a)
     blade(p(.047*u,.875,.082*v),p(.47*u,.537+.057*sin(i*9),.36*v),[-.143*r*v,0,.142*r*u],'#f48926','#ffe467',[u*.055,.133,v*.091])
   }
   const arms=[p(-.118,.774,-.124),p(-.214,.53,-.211),p(-.255,.43,-.22)]
   pipe(arms,.062*r,'#db485e',7)
   oval(arms[2],.091,.132,.079,'#9760bb','#ff9cb1')
   pipe([p(-.116,.801,-.18),p(-.1,.612,-.213),p(-.052,.493,-.26)],.012*r,honey)
   cutBox(p(-.047,.41,-.279),.231,.253,.093,gold)
   cutBox(p(-.047,.444,-.291),.224,.089,.105,'#824056')
   jewel(p(-.047,.428,-.342),.038,mint)
   oval(p(-.057,1,0),.385,.355,.315,'#ac6ccc','#ea9ef8',12)
   for(let j=0;j<5;j++){
     const tip=p(.51+.087*sin(j*2),1.297-.097*j,.11-.046*j)
     blade(p(-.216,1.084-.022*j,-.035*j),tip,[.012,.081,-.08],j%2?'#ba65db':'#cf75d1','#ffc4ef',[.038,.103,-.081])
   }
   oval(p(-.302,1.031,-.053),.103,.143,.11,'#ffb552',light)
   eye(p(-.328,1.043,-.086),.093)
   pipe([p(-.32,.963,-.099),p(-.29,.948,-.137),p(-.267,.966,-.158)],.009,ink)
   for(let j=0;j<3;j++)jewel(p(-.192+j*.031,.98,-.209),.016,'#ffdaad')
 }
 // The matching toy has the same swept fins and amber headlamp as the passing car.
 {
   const r=.869,p=coat(4.014,-30.88,r,'#902657','#ef4c66')
   oval(p(-.034,1.013),.317,.251,.243,'#55d4a4','#c0ff91',11)
   for(const s of seams){
     const stalk=[p(.158*s,1.18),p(.206*s,1.3),p(.222*s,1.44),p(.285*s,1.51)]
     pipe(stalk,.018,honey)
     jewel(stalk[3],.049,'#ff9c49')
   }
   eye(p(-.322,1.105,-.127),.072)
   oval(p(-.298,.963,-.143),.037,.029,.027,'#ad3543','#fb6678',6)
   const arm=[p(-.14,.763,.05),p(-.413,.899,.052),p(-.587,1.083,.026)]
   pipe(arm,.049,teal,6)
   oval(arm[2],.062,.051,.054,'#39d198','#cdff91',7)
   pipe([arm[2],p(-.686,1.204,.023)],.024,'#91ed8e')
   jewel(p(-.686,1.204,.023),.025,mint)
   pipe([p(.169,.754,-.035),p(.31,.594,-.179),p(.26,.528,-.295)],.046,teal)
   engine(...p(-.086,.558,-.275),.517)
   oval(p(.208,.49,-.351),.071,.045,.057,'#57ceb1',mint)
 }
 // A courier in a blue bell coat and a hovering basket of ribboned parcels.
 {
   const r=1.138,p=coat(-1.135,-28.89,r,'#3a4bbb','#fecc49',1)
   cape(p,r,6,'#324bb1',honey,1)
   oval(p(.054,1),.297,.283,.271,'#ff6967','#ffc085',10)
   for(let j=0;j<3;j++)
     blade(p(.083,1.08-.047*j,-.094),p(-.55+.061*j,1.217-.111*j,-.036),[0,.105,.011],'#ed535c','#ffbe83',[0,.067,-.063])
   eye(p(.27,1.025,-.099),.084)
   pipe([p(.133,.747,-.103),p(.28,.577,-.163),p(.37,.664,-.118)],.049,'#89467b')
   oval(p(.375,.66,-.121),.074,.063,.059,'#e65c6b','#ffac74')
   pipe([p(.33,.67,-.113),p(.469,.67,-.109),p(.483,.257,-.09)],.023,honey)
   const q=p(.753,0)
   shade(q[0],q[2],.581,.285,.018,.79)
   lathe(q,[[.071,0,0,pearl],[.117,.177,.131,mint],[.14,.223,.157,teal],[.172,.285,.18,bronze],[.307,.36,.234,gold],[.367,.362,.232,honey],[.38,0,0,ink]],11)
   parcel(plus(q,up,.487),.436,teal)
   parcel(plus(q,up,.757),.303,'#ae5bbe')
   for(let i=0;i<5;i++)jewel(plus(q,[.343*cos(pi*i/4),.299,-.22*sin(pi*i/4)]),.024,honey)
 }
 for(const [i,[x,z,r,c,face]] of [
   [-4.39,-14,1.25,'#278680','#52f7ce'],[3.2,-16.78,1.07,'#7f3b9c','#edafeb'],
   [4.26,-16.1,1.29,'#265486','#ef805c'],[-2,-9.63,.92,'#d25363','#baf560'],
   [1.38,-10.54,1.21,'#334789','#f69276'],[2.35,-9.82,.83,'#3c9b99','#8ffadb'],
   [6.18,-19.79,.86,'#ad4271','#c4f29e'],[-5.42,-19.45,1.13,'#713888','#ffcc94']
 ].entries()){
   const p=coat(x,z,r,c,honey,i%2?1:-1)
   const w=(.207+.049*cos(i*7))*r
   oval(p(0,.979),w,.223*r,.208*r,face,tone(face,1.34),7)
   for(const s of seams){
     pipe([p(s*.16,.716),p(s*.26,.545),p(s*.282,.45,.034)],.044*r,c)
     jewel(p(s*.282,.421,.034),.062*r,face)
     if(i%3===0)blade(p(.055*s,1.11),p(.32*s,1.42),[0,.08,0],c,honey)
     else if(i%3===1)jewel(p(.142*s,1.161),.084*r,honey)
     else blade(p(0,1.097),p(.46*s,1.129,-.041),[0,0,.3*r],honey,light,[0,.104,-.02])
   }
   if(i%2===0)for(let k=0;k<3;k++)jewel(p((k-1)*.113,.484+.073*(k%2),-.232),.037*r,honey)
   else cape(p,r,4,c,honey,i%2?1:-1)
 }
 const people=ctx.group('peopleSite')
 flush(people,'Under the express · travellers')
 softShadows(people)
 ctx.group('Site')
}
