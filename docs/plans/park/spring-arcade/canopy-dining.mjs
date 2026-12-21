// The orchard mezzanine. Plan space, with local heights measured from the dining carpet.
import * as T from 'three'
import {ctx, sin, cos, tau} from './model.mjs'
import {seats} from './fittings.mjs'

export function canopyDining(){
 const Y=ctx.D.levels['1']+.08, both=[-1,1]
 const plum='#401c42',berry='#c41c52',coral='#ff6650',pink='#ff51a2',gold='#ffc158',sun='#fff49a',honey='#ed7f27',bronze='#9c421f',
       bark='#592433',grape='#281832',ink='#140f29',aqua='#68ffe6',teal='#146257',jade='#118f81',deep='#163549',lime='#d7f541',
       milk='#fff6d9', mint='#88e694',lilac='#be8ade'
 const make=()=>({p:[],c:[]}), deck=make(),roof=make(),cast=make(),glaze=make(),chairMesh=make(),chairSites=[],colors=new Map()
 let dst=deck
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i,tau*i/n))
 const add=(a,b,f=1)=>a.map((v,i)=>v+b[i]*f)
 const at=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 const ray=(a,r=1,h=0)=>[r*cos(a),h,r*sin(a)]
 function vertex([x,y,z],c,k){
    if(!colors.has(c))colors.set(c,new T.Color(c))
    const v=colors.get(c)
    dst.p.push(x,Y+y,-z)
    if(dst===glaze)dst.c.push(v.r,v.g,v.b,k)
    else dst.c.push(v.r*k,v.g*k,v.b*k)
 }
 function tri(a,b,c,A,B=A,C=B,k=1){
    vertex(a,A,k);vertex(b,B,k);vertex(c,C,k)
 }
 function quad(a,b,c,d,A,B=A,C=B,D=A,k=1){
    tri(a,b,c,A,B,C,k);tri(a,c,d,A,C,D,k)
 }
 // A flared branch, stem or limb. Carry the section across elbows to close the joints.
 function stem(path,r,A,B=A,n=5){
    let u,last
    path.forEach((p,i)=>{
       const v=new T.Vector3(...path[Math.min(path.length-1,i+1)]).sub(new T.Vector3(...path[Math.max(i-1,0)])).normalize()
       if(!u)u=Math.abs(v.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)
       const w=v.clone().cross(u).normalize()
       u=w.clone().cross(v)
       const section=seq(n,(_,t)=>add(p,u.clone().multiplyScalar(cos(t)).addScaledVector(w,sin(t)).toArray(),r[i]??r))
       if(last)for(let j=0;j<n;j++){
          const l=(j+1)%n
          quad(last[j],last[l],section[l],section[j],j===0?B:A,j===n-1?B:A,j===n-1?B:A,j===0?B:A,.82+.2*cos(tau*(j+.4)/n))
       }
       last=section
    })
 }
 function turn([x,y,z],rows,n=8,d=1){
    let prev,R,C
    for(const [h,r,c] of rows){
       const row=seq(n,(_,a)=>[x+r*cos(a),y+h,z+r*sin(a)*d])
       if(prev)for(let i=0;i<n;i++){
          const j=(i+1)%n, k=.82-.18*cos(tau*(i+.5)/n+.48)+.07*cos(i*3)
          if(R)tri(prev[i],prev[j],row[i],C,C,c,k)
          if(r)tri(row[i],prev[j],row[j],c,C,c,k)
       }
       prev=row;C=c;R=r
    }
 }
 function gem(p,r,h,A,B,C=milk,d=1,n=6){
    turn(p,[[-h,0,A],[-h*.21,r,A],[h*.52,r*.8,B],[h,0,C]],n,d)
 }
 function glow([x,y,z],w,d,c,k,n=9){
    const old=dst;dst=glaze
    for(let j=0;j<n;j++){
       vertex([x,y,z],c,k)
       for(const a of [j,j+1])vertex([x+w*cos(tau*a/n),y,z+d*sin(tau*a/n)],c,0)
    }
    dst=old
 }
 function blade(a,b,w,curve,A,B,C){
    let prev=[a,a,a]
    for(const t of [.31,.62,.83,1]){
       const f=t===1?0:sin(t*3.142),m=at(a,b,t),p=add(m,curve,.52*f)
       const row=[add(p,w,-f),add(m,curve,f),add(p,w,f)]
       for(let j=0;j<2;j++){
          const l=j?B:A,r=j?C:B
          if(t>.31)tri(prev[j],prev[j+1],row[j],l,r,l,.58+.55*t)
          if(t<1)tri(row[j],prev[j+1],row[j+1],l,r,r,.67+.45*t)
       }
       prev=row
    }
 }
 // Serrated, rolling terminal frond on a tapering ribbon.
 function curl(p,s,r){
    let prev=p
    for(let i=0;i<=21;i++){
       const t=i*.34,q=r*(1-i/27)
       const v=[p[0]+s*r*.52*(1-cos(t)*q/r),p[1]+r*1.52+q*sin(t),p[2]+.81*(r-q*cos(t))]
       const w=[.6*s*cos(t),-sin(t),.8*cos(t)],tip=add(v,w,-r*(.5-i*.015))
       const a=at(prev,v,.7)
       quad(prev,v,add(tip,[0,.038,0]),add(a,w,-r*.18),'#528331',lime,sun,'#83bc20')
       tri(prev,v,add(a,w,r*.19),teal,'#94c525',lime)
       prev=v
    }
 }
 function flower(p,r,t){
    for(let j=0;j<5;j++){
       const a=t+tau*j/5,b=add(p,ray(a,r,.16*r))
       const v=add(p,ray(a+.51,r*.66,.29*r)),m=add(p,ray(a-.38,r*.71,.21*r))
       tri(p,v,b,berry,pink,milk);tri(p,b,m,coral,'#ffd5e4','#fd3896')
    }
    gem(p,r*.27,r*.41,honey,gold,sun,1,5)
 }
 function chandelier(x,y,z,r){
    // Each fluted blade winds through a quarter turn. Its luminous lip curls back under.
    const shape=[[.08,-.04,.135,0],[.33,.035,.225,.24],[.65,.085,.28,.43],[.9,.016,.255,.66],
                 [1,-.119,.205,.87],[.959,-.226,.142,1.04],[.867,-.273,.066,1.16],[.819,-.242,.009,1.19]]
    const stripes=['#700e3f','#ba0e43','#f3395c','#ff7962','#ff9a32','#ffec59','#fffeae']
    for(let i=0;i<9;i++){
       let row
       const angle=i*tau/9
       for(const [j,[d,h,w,twist]] of shape.entries()){
          const a=angle+twist
          const next=stripes.map((_,k)=>{
             const u=k/3-1,t=a+w*u/Math.max(.4,d)
             return [x+r*d*cos(t),y+r*(h-u*w*.44+.026*sin(i*3+j*.63)+.028*cos(k*2+j*.52)),z+r*d*sin(t)]
          })
          if(row)for(let k=0;k<6;k++){
             const A=stripes[k],B=stripes[k+1],s=1.05+.13*cos(i*9+j+k)-.32*Math.abs(3.5-j)/4
             tri(row[k],row[k+1],next[k],A,B,A,s);tri(next[k],row[k+1],next[k+1],A,B,B,s+.13)
          }
          row=next
       }
    }
    const p=[x,y,z]
    turn(p,[[-.535*r,0,milk],[-.4*r,.127*r,aqua],[-.26*r,.165*r,'#05d7cd'],[-.08*r,.115*r,teal],[.05*r,.23*r,gold]],11)
    for(let i=0;i<18;i++){
       const a=tau*i/18,b=(d,h)=>add(p,ray(a,d*r,h*r)),q=b(.33+.044*sin(i*13),-.55+.1*sin(i*2.38))
       stem([b(.09,-.05),b(.225,-.13),b(.305,-.22),q],[.027,.016,.013,.008],honey,sun,4)
       gem(q,.045,.056,honey,sun,milk)
       if(i%3===0)gem(b(.305,-.22),.033,.04,coral,sun)
    }
 }
 // Overlapping peacock fans under the old 4 m roof datum.
 dst=roof
 for(let i=0;i<12;i++){
    const x=-13.5+i*34/12,w=34/12
    for(let k=0;k<5;k++){
       const z=.08+1.46*k
       quad([x,3.892,z],[x+w,3.892,z],[x+w,3.892,z+1.46],[x,3.892,z+1.46],deep,'#437e97','#a4f6eb','#297e81')
       quad([x,3.88,z],[x+w,3.88,z],[x+w,3.88,z+.075],[x,3.88,z+.075],teal)
    }
    stem([[x,3.82,.15],[x,3.82,7.42]],.074,deep,aqua,5)
 }
 for(const x of [-10.5,-6,6,10.5,15,19.5]){
    // Root sits in the façade jamb, clear of the south chairs.
    dst=deck
    const p=[x,0,.15]
    turn(p,[[0,.734,grape],[.22,.72,plum],[1,.56,'#862e42'],[1.7,.515,plum],[2.49,.69,bark],[3.55,.92,plum],[3.9,.944,bark]],10,.64)
    // Broad ribs fit over the existing stepped portal stones.
    if(Math.abs(x)===6){
       let last
       for(const [h,r,z] of [[.06,1.01,.93],[.82,.954,.94],[1.5,1.15,1.032],[2.29,1.12,.968],[3.06,.92,.91],[3.65,1.15,.674]]){
          const ribs=seq(13,i=>[x+(i/6-1)*r-.054*cos(i+h),h,z+.092*(i%2)+.074*sin(i*.26)])
          if(last)for(let i=0;i<12;i++){
             const A=i%2?plum:'#7f3543',B=i%2?'#90404b':bark
             quad(last[i],last[i+1],ribs[i+1],ribs[i],A,B,B,A,.79+.19*cos(i*7+h))
          }
          last=ribs
       }
       for(const h of [1.24,2.61]){
          stem([[-1,.47],[-1.07,.935],[-.68,1.19],[.36,1.215],[1.04,1.127],[1.09,.48]].map(([u,v])=>[x+u,h+.061*u,v]),.088,bronze,gold,6)
          for(let k=0;k<8;k++){
             const q=[x-.833+.23*k,h+.064,1.097]
             blade(q,add(q,[.284*sin(k),.219+.077*sin(x+k),.193]),[.122,.018,-.016],[0,.143,.104],teal,jade,lime)
             if(k%2===1){
                const top=add(q,[.152*cos(k),.31+.107*cos(x+k),.15])
                stem([q,top],.017,teal,lime,3)
                flower(top,.133,k)
             }
          }
          curl([x+.825,h+.064,1.033],1,.267)
       }
    }
    for(const h of [.21,1.18,2.56]){
       const r=h<1?.8:h<2?.68:.82
       turn([x,h,.15],[[-.09,r-.09,bronze],[-.05,r,gold],[.058,r,bronze],[.075,r+.019,sun],[.103,r-.16,honey]],12,.65)
       if(h<1||Math.abs(x)===6)continue
       for(let j=0;j<7;j++){
          const a=.1+.48*j,b=[x+.87*r*cos(a),h+.07,.15+.59*r*sin(a)]
          blade(b,add(b,[.36*cos(a),.27+.24*sin(2*j),.24*sin(a)]),[.1,0,.044],[0,.26,.14],teal,'#69b438',lime)
          if(j%2){
             const c=add(b,ray(a,.15,.25+.075*sin(x+j)))
             stem([b,c],.021,teal,lime,4);flower(c,.17,a+x)
          }
       }
       curl([x-.56,h+.06,.37],-1,.315)
    }
    dst=roof
    for(let j=0;j<4;j++){
       const s=j%2?1:-1,k=x>18&&s>0?.74:1+(j<2?1.33:0)
       stem([[x+s*.31,1.7,.38],[x+s*.5,2.54,.46],[x+s*.77,3.16,.81],[x+s*k,3.64,1.6],[x+s*k,3.79,3.6]],
         [.13,.31,.286,.19,.06],bark,'#ef8138',7)
    }
 }
 // The reach from the first stepped pier to the single large fruiting flower.
 stem([[-6.32,2.43,.53],[-6.72,3.23,.85],[-7.52,3.55,1.26],[-8.43,3.635,2.13],[-8.73,3.53,2.92],[-8.73,3.22,2.92]],
      [.29,.37,.33,.26,.29,.24],bark,honey,9)
 chandelier(-8.73,3.32,2.92,1.69)
 for(let i=0;i<10;i++){
    const x=-12.18+i*3.31
    for(let m=0;m<4;m++){
       const z=.67+m*1.99
       const a=i*1.61+m*2.66,p=[x,3.8,z]
       for(let j=0;j<4;j++){
          const t=a+1.57*j
          const q=add(p,ray(t,1.65+.36*cos(j*7+i),-.38-.285*sin(i+3*j+m)))
          q[2]=Math.min(7.45,Math.max(.38,q[2]))
          q[0]=Math.min(20.4,Math.max(-13.35,q[0]))
          blade(p,q,ray(t+1.57,.61,.066),[.07,-.276,.03],j%2?'#1e5679':deep,j%3?'#287c7d':'#238f86',j%3?'#6cb8a4':'#e0ce7a')
          if(j===1){
             const b=add(at(p,q,.7),[0,-.04,0]),c=add(b,[0,-.6-.14*cos(x),0])
             stem([b,c],.012,honey,gold,3)
             gem(c,.084,.172,berry,pink,'#ffbdfd')
             gem(add(c,[0,-.14,0]),.035,.04,pink,milk)
          }
       }
    }
 }
 function bell(x,z,y){
    const p=[x,y,z]
    stem([p,[x,3.89,z]],.023,bronze,sun)
    turn(p,[[.03,.214,honey],[.187,.094,gold],[.22,.08,bronze],[.26,0,sun]],8)
    for(let j=0;j<8;j++){
       const a=tau*j/8,b=(t,r,h)=>add(p,ray(a+t,r,h))
       const m=b(0,.253,-.24),l=b(-.39,.31,-.319),r=b(.39,.31,-.319),tip=b(0,.372,-.384)
       tri(b(-.39,.134,.1),b(.39,.134,.1),m,bronze,honey,sun)
       tri(b(-.39,.134,.1),m,l,honey,sun,'#ff9234');tri(b(.39,.134,.1),m,r,bronze,sun,gold)
       tri(l,m,tip,gold,sun,milk);tri(m,r,tip,sun,honey,sun)
    }
    gem(add(p,[0,-.353,0]),.194,.19,gold,milk,sun,1,8)
 }
 // The terrazzo leads continuously over the shallow glazed watch case.
 dst=deck
 for(let i=0;i<54;i++){
    const x=-13.45+i*.626
    for(let j=0;j<12;j++){
       const z=.1+j*.61,f=sin(7*i+2*j)
       const a=[x,.004,z],b=add(a,[.626,0,0]),d=add(a,[0,0,.61]),c=add(b,[0,0,.61])
       const col=j<3||j>8?'#354657':'#386467'
       tri(a,b,c,col,'#3d626a','#344756',.88+.11*f)
       tri(c,d,a,'#384a5a',col,'#446a70',.91-.1*f)
       if(i<30){
          const p=add(a,[.33+.23*sin(i*12+j*58),.001,.3+.21*f])
          tri(p,add(p,[.043,.0,.016]),add(p,[.025,0,-.046]),j%3?'#688e88':'#ce9262')
       }
    }
 }
 for(let i=0;i<9;i++){
    const x=-11.3+3.7*i
    for(const s of both){
       const border=u=>[x+u,.006,3.75+s*(1.16+.112*cos(1.698*u))]
       for(let j=-3;j<3;j++){
          const a=border(j*.61667),b=border((j+1)*.61667)
          quad(a,b,add(b,[0,0,.034]),add(a,[0,0,.034]),honey,gold,bronze,bronze)
       }
       const z=3.75+s*2.05
       glow([x,.008,z],2.08,1.61,'#ffac60',.46)
       glow([x,.009,z],1.63,1.085,ink,.91)
       // Short openwork guards behind individual bays leave the cross aisles open.
       const v=3.75+s*3.56
       for(const t of both){
          stem([[x+t*.95,.012,v],[x+t*.95,1.05,v]],.042,bronze,gold)
          gem([x+t*.95,1.06,v],.065,.109,bronze,gold,sun,1,5)
          stem([[x,.09,v],[x+t*.13,.63,v],[x+t*.47,.93,v],[x+t*.95,1,v]],.024,bronze,gold,4)
       }
       stem([[x-1.05,1.018,v],[x+1.05,1.018,v]],.044,bronze,gold)
       dst=glaze
       quad([x-1,.03,v],[x+1,.03,v],[x+1,1,v],[x-1,1,v],jade,deep,aqua,deep,.15)
       dst=deck
    }
    if(i===0)continue
    glow([x-.55,.007,3.71],1.39,1.47,'#ffa264',.31)
    dst=glaze
    for(let j=0;j<19;j++){
       const z=2.4+2.71*(j/19),u=x-.97+.34*(z-3.7)+.54*sin(23*j+i*.87)
       const p=[u,.011,z]
       quad(p,add(p,[.298,0,.044]),add(p,[.41,0,.21]),add(p,[.12,0,.16]),gold,sun,'#ffa052',coral,.22+.33*(1+cos(j*8))*.5)
    }
    dst=deck
 }
 // A common polar coordinate frame for the brass index ring, pivot, and gears in both clocks.
 function dial(x,y,z,r,wall){
    const P=(u,v,h)=>wall?[x+u*r,y+v*r,z-h]:[x+v*r,y+h,z-u*.95]
    const pos=(u,v,s,a,h)=>P(u+s*cos(a),v+s*sin(a),h)
    const arc=wall?Math.PI:tau
    function band(u,v,r1,r2,h,n,A,B,a0=0,end=tau){
       for(let i=0;i<n;i++){
          const t=a0+i*end/n,b=t+end/n
          quad(pos(u,v,r1,t,h),pos(u,v,r1,b,h),pos(u,v,r2,b,h),pos(u,v,r2,t,h),A,A,B,B,dst===glaze?.128:.86+.2*sin(i*2.05))
       }
    }
    function gear(u,v,R,n,h){
       const p=(a,r)=>pos(u,v,r*R,a,h)
       band(u,v,R*.67,R*.92,h,n,bronze,gold)
       for(let i=0;i<n;i++){
          const a=tau*i/n
          quad(p(a,.91),p(a+2.6/n,.91),p(a+2.3/n,1.06),p(a,1.06),honey,gold,sun,gold)
          if(i%3===0)quad(p(a,.13),p(a+.52,.13),p(a+.12,.69),p(a,.69),honey,bronze,honey,sun)
       }
       band(u,v,0,R*.24,h+.0009,9,berry,pink)
       band(u,v,R*.24,R*.3,h+.0009,9,bronze,sun)
    }
    if(wall){
       for(let j=0;j<9;j++){
          const a=j*arc/8,p=(r,t)=>pos(0,0,r,a+t,.02)
          quad(p(.12,0),p(.12,.24),p(.85,.038),p(.85,-.008),bronze,gold,sun,honey)
          const m=p(.929,0)
          tri(m,p(.796,0),p(.927,-.048),milk,sun,gold)
          tri(m,p(.796,0),p(.927,.048),gold,sun,honey)
          tri(m,p(.995,0),p(.927,-.048),milk,sun,gold)
          tri(m,p(.995,0),p(.927,.048),gold,sun,honey)
       }
       gear(.41,.27,.265,18,.035);gear(-.16,.51,.31,18,.039)
    }else{
       band(0,0,0,.97,0,42,'#192638','#483138')
       gear(-.32,-.16,.443,21,.002);gear(.36,.23,.32,15,.004);gear(-.24,.51,.212,12,.005)
    }
    for(const [a,b,A,B] of [[.83,.85,sun,honey],[.85,.97,plum,teal],[.97,1.035,gold,bronze],[1.035,1.05,sun,honey]])
       band(0,0,a,b,wall?.009:.007,42,A,B,0,arc)
    for(let i=0;i<24;i++){
       const a=i*arc/24
       band(0,0,.983,1.013,wall?.014:.009,1,gold,sun,a,.024)
    }
    const h=wall?.072:.01,angle=wall?.45:.78
    const q=(t,s)=>P(t*cos(angle)-s*sin(angle),t*sin(angle)+s*cos(angle),h)
    for(const s of both){
       quad(q(-.29,0),q(-.17,.057*s),q(.7,.048*s),q(.85,0),gold,teal,aqua,sun)
       tri(q(.65,s*.085),q(1.07,0),q(.71,0),gold,sun,aqua)
    }
    band(0,0,0,.123,h+.001,14,jade,aqua)
    band(0,0,.124,.158,h+.001,14,gold,bronze)
    if(!wall){
       dst=glaze
       band(0,0,0,.965,.015,38,teal,milk)
       dst=deck
    }
 }
 // The shallow inlay's highest point defines the finished aisle surface, with no raised kerb.
 dial(-10.67,.005,3.79,1.14,false)
 dial(-8.97,.39,7.443,1.92,true)
 // Bevelled lacquer, seat backs with an actual leaf aperture, and copper shoe caps.
 function bevel(x,z,w,d,b,rows){
    let prev
    for(const [y,f,A,B] of rows){
       const next=[[-w,-d+b],[-w+b,-d],[w-b,-d],[w,-d+b],[w,d-b],[w-b,d],[-w+b,d],[-w,d-b]].map(([u,v])=>[x+u*f,y,z+v*f])
       if(prev)for(let i=0;i<8;i++){
          const j=(i+1)%8
          quad(prev[i],prev[j],next[j],next[i],A,A,B,B,.89+.14*sin(i*2))
       }
       prev=next
    }
    const [y,,A,B]=rows.at(-1)
    for(let i=0;i<8;i++)tri([x,y,z],prev[i],prev[(i+1)%8],B,i%3?B:A,B)
 }
 function chair(x,z,s,tone){
    const c=([u,y],v=0)=>[x+u,y,z+s*(.161+.08*(y-.44)+v)]
    const edge=[[-.193,.416],[0,.416],[.193,.416],[.249,.783],[.211,.91],[.03,.951],[-.198,.902],[-.246,.768]]
    const slot=[[-.035,.665],[-.012,.588],[.057,.657],[.087,.717],[.08,.773],[.046,.875],[-.027,.8],[-.049,.735]]
    for(let i=0;i<8;i++){
       const j=(i+1)%8
       for(const a of both)quad(c(edge[i],a*.024),c(edge[j],a*.024),c(slot[j],a*.024),c(slot[i],a*.024),i<3?deep:tone,i>3?'#63aa89':tone,tone,i%2?teal:tone)
       quad(c(edge[i],-.024),c(edge[j],-.024),c(edge[j],.024),c(edge[i],.024),teal,tone,i>3?gold:tone,tone)
       quad(c(slot[i],-.024),c(slot[j],-.024),c(slot[j],.024),c(slot[i],.024),bronze,gold,sun,gold)
    }
    bevel(x,z,.25,.227,.048,[[.37,.95],[.47,1,'#bf4432','#ffbf71']])
    for(const a of both)for(const b of both){
       const foot=[x+.191*a,.008,z+.181*b],heel=add(foot,[0,.074,0])
       stem([foot,heel],.042,bronze,gold,3)
       stem([heel,[x+.169*a,.394,z+.159*b]],[.041,.061],grape,plum,3)
    }
 }
 dst=chairMesh
 chair(0,0,1,'#347c62')
 dst=deck
 function napkin(x,z,r){
    const tip=[x,.76+r*1.75,z]
    for(let i=0;i<14;i++){
       const p=j=>add([x,.762,z],ray(j*tau/14,j%2?r:r*.58))
       tri(tip,p(i),p(i+1),milk,i%2?'#ffdcaa':'#f1b97b',milk,i%2?1:.76)
    }
 }
 function table(x,z,i){
    turn([x,0,z],[[.007,.289,bronze],[.075,.272,gold],[.104,.251,bronze],[.356,.087,teal],[.69,.227,jade]],8)
    for(let j=0;j<4;j++){
       const p=(r,y)=>add([x,y,z],ray(tau*(j+.5)/4,r))
       stem([p(.236,.091),p(.081,.37),p(.281,.697)],[.059,.036,.054],bronze,gold,3)
    }
    bevel(x,z,.8,.4,.092,[[.686,.964],[.708,1,berry,coral],[.75,1,coral,gold],[.76,.98,'#fc915b',i%2?'#ffc47b':'#ffb675']])
    for(const a of both)for(const b of both){
       const p=[x+.662*a,.761,z+.254*b]
       turn(p,[[0,.056,bronze],[.002,.044,gold],[0,0,bark]],7)
       chairSites.push([x+.4*a,z+.74*b,b,i%3])
       glow([x+.4*a,.008,z+.74*b],.44,.397,ink,.82)
    }
    napkin(x-(i===0?.09:.526),z+(i===0?.137:.11)*(z>4?1:-1),i? .11:.136)
 }
 // Lunch. A blossom folded down to two leaves is the canteen's recurring garnish.
 function sprout(p,r){
    const top=add(p,[0,.48*r,0])
    stem([p,top],.011,jade,lime,4)
    for(const s of both)blade(top,add(top,[r*s*.63,r*(.83+.16*s),r*s*.58]),[.24*r,.09*r,-.174*r],[0,r*.34,0],jade,'#8fbd23',lime)
 }
 function burger(x,z,h){
    const p=[x,h,z]
    turn(p,[[0,.118,honey],[.032,.145,gold],[.049,.146,honey],[.061,.128,gold],[.083,.149,plum],[.114,.144,'#90255b'],
       [.128,.15,'#ef1a3a'],[.147,.139,berry],[.164,.151,lime],[.181,.162,honey],[.231,.145,'#ff8923'],[.266,.088,gold],[.274,0,sun]],11)
    for(let i=0;i<11;i++){
       const a=tau*i/11,f=(t,y,r)=>add(p,ray(a+t,r,y))
       tri(f(-.45,.169,.124),f(.41,.156,.125),f(0,.135+.021*sin(i*4),.179),jade,lime,lime)
       if(i%3===1)tri(f(-.39,.068,.128),f(.43,.068,.131),f(0,.042,.177),gold,sun,'#ffa51e')
       gem(f(0,.246,.117),.009,.006,sun,milk,milk,.65,4)
    }
    sprout([x,h+.265,z],.098)
 }
 function drink(x,z,h){
    turn([x,h,z],[[0,.073,berry],[.191,.099,'#ff98be'],[.206,.108,milk],[.214,.101,pink],[.264,.074,'#ffb2ce'],[.29,0,milk]],10)
    for(let i=0;i<10;i++)for(let j=0;j<3;j++){
       const a=.628*(i+(j%2)*.5),b=(d,v)=>add([x,h,z],ray(a+d,.084+j*.008,.044+j*.057+v))
       quad(b(0,-.024),b(.216,0),b(0,.026),b(-.216,0),berry,'#e82067',j===2?milk:coral,pink)
    }
    for(let i=0;i<7;i++){
       const b=j=>[x-.015*j,h+.26+.035*Math.min(j,5)+.006*Math.max(0,j-5),z-.017*j]
       stem([b(i),b(i+1)],.013,i%2?milk:berry,i%2?milk:pink,5)
    }
 }
 function flan(x,z,h){
    turn([x,h,z],[[0,.138,berry],[.019,.187,milk],[.031,.194,gold],[.034,.182,milk],[.021,.114,milk],[.04,.123,berry],
       [.106,.104,pink],[.135,.091,berry],[.142,0,coral]],13)
    for(let i=0;i<7;i++){
       const p=add([x,h+.144,z],ray(i*.9,.057,.012*sin(i)))
       gem(p,.033,.038,'#7a154e',berry,pink,1,5)
    }
    gem([x,h+.173,z],.059,.048,'#f8ac97',milk,milk,1,8)
    sprout([x+.041,h+.162,z],.083)
 }
 function picnic(){
    const x=-10.891,z=1.775
    bevel(x,z,.252,.299,.067,[[.764,.97],[.78,1,bronze,gold],[.79,.94,teal,deep]])
    burger(x-.016,z,.79)
    drink(x+.022,z-.211,.791)
    const p=[x+.067,.791,z+.204]
    turn(p,[[0,.076,plum],[.13,.097,'#9e2878'],[.147,.101,gold]],7)
    for(let j=0;j<9;j++){
       const a=j*2.4,d=j%2?.057:.024
       stem(seq(5,i=>add(p,ray(a+.34*sin(i*1.87),d+i*.009,.095+i*(.043+.008*cos(j))))),.015,honey,sun,5)
    }
    // A winking twin-feeler mark stamped onto the front panel.
    const f=(u,v)=>add(p,[-.077-u*.58,v,.062-u*.8])
    gem(f(0,.072),.038,.034,honey,gold,sun,.97,8)
    for(const s of both){
       stem([f(s*.012,.099),f(s*.033,.125)],.004,sun)
       gem(f(s*.033,.125),.008,.007,gold,sun)
    }
    gem(add(f(-.014,.076),[-.026,0,.017]),.007,.009,ink,ink)
    stem([add(f(.008,.077),[-.026,0,.02]),add(f(.026,.079),[-.026,0,.017])],.004,ink)
    flan(-10.78,5.791,.761)
    // Brass winding key and a folded three-panel map.
    const toy=[-10.934,.837,5.526]
    gem(toy,.068,.083,plum,berry,pink)
    stem([toy,add(toy,[0,.149,0])],.009,honey,gold)
    for(const s of both){
       gem(add(toy,[-.038,-.058,.041*s]),.023,.021,teal,gold)
       stem(seq(9,i=>add(toy,[0,.145+.034*sin(i*.785),s*.036+.034*cos(i*.785)])),.007,honey,sun,4)
    }
    const m=(u,v,k=0)=>[-11.435+u,.775+.041*Math.abs(sin(v*15))+k,5.42+v]
    for(let i=0;i<3;i++){
       const a=i*.13,b=a+.13
       quad(m(0,a),m(.211,a),m(.211,b),m(0,b),milk,'#b589d8',plum,gold)
       stem([m(.08,a,.006),m(.16,b,.006)],.006,honey,gold,4)
    }
 }
 picnic()
 // Cast is isolated so the viewer's figure toggle leaves the table settings intact.
 const fins=[
   ['#22795a','#71e3a0','#caffcc','#f6981b'],['#136577','#3acece','#c7ffe5','#ee3f48'],
   ['#9b3586','#e996e2','#ffd9fa','#a53276'],['#483283','#777cea','#e1c8ff','#edac27'],
   ['#b03862','#ff7687','#ffcda3','#28847f'],['#254287','#59aeef','#aaefff','#b6386a']
 ]
 function guest(q,id,child,hero,angle,action){
    const {x,z,s}=q
    q.occupied=true
    const [dark,skin,light,coat]=fins[id],r=child?.239:.291,y=child?1.134:1.328
    const p=[x,y,z-(hero?.086:.129)*s],n=ray(angle),w=ray(angle+1.571)
    const f=(u,h,d)=>add(add(add(p,w,u*r),[0,h*r,0]),n,d*r)
    dst=cast
    if(child)bevel(x,z,.217,.204,.051,[[.47,.97],[.603,1,bronze,'#fa9745']])
    for(const t of both){
       const h=child?.661:.543
       const knee=[x+.105*t,h,z-.361*s]
       stem([[x+.105*t,h,z],knee,[x+.105*t,h-.31,z-.408*s]],.068,ink,dark)
       gem([x+.105*t,h-.32,z-.438*s],.073,.064,ink,skin,gold,1.42,5)
    }
    turn([x,0,z],[[child?.59:.456,.146,ink],[.685,.194,dark],[y-.318,child?.17:.223,coat],[y-.232,.16,coat],[y-.189,.111,light]],8,.82)
    // Cowl and clasp.
    turn([x,y,z],[[-.316,child?.186:.256,coat],[-.286,child?.18:.25,gold],[-.215,.137,coat]],8,.82)
    gem(f(0,-1,.36),.038,.049,bronze,gold)
    const count=hero?5:2
    for(const t of both)for(let j=0;j<count;j++){
       const b=j/(count-1),tip=f(t*((hero?.81:.65)+(hero?.42:.25)*sin(b*3)),1.16-1.55*b-.12*id,-(hero?.83:.54)-(hero?.53:.27)*sin(3*b))
       blade(f(t*.38,.65-b,.32),tip,[0,r*.376,0],add(w,n,-.42).map(v=>v*t*r*.36),dark,skin,j%2?skin:light)
    }
    turn(p,[[-r*.875,0,light],[-r*.641,r*.71,skin],[-r*.204,r,skin],[r*.417,r*.946,light],[r*.752,r*.61,skin],[r*.853,0,light]],hero?12:7)
    for(const t of both){
       if(action==='laugh'){
          stem([f(.69*t,.069,.723),f(.531*t,.24,.826),f(.39*t,.259,.91),f(.245*t,.146,.956)],[.009,.023,.025,.01],ink,ink,5)
       }else{
          gem(f(t*.433,.102,.85),r*.284,r*.353,dark,ink,ink,.86,hero?10:5)
          if(hero)gem(f(t*.446,.015,1.01),r*.171,r*.21,jade,ink,ink,.87,6)
          gem(f(t*.414-.061,.214,1.055),r*.082,r*.086,milk,milk,milk,1,5)
       }
       if(hero)for(let j=0;j<3;j++){
          const v=.658+.072*j
          gem(f(t*v,-.234-.082*sin(2*j),.778-j*.064),.018,.011,gold,sun)
       }
    }
    const mouth=action==='laugh'?.425:.279
    for(const t of both){
       quad(f(0,-.334,.99),f(t*mouth,-.272,.953),f(t*mouth*.64,-.581,.841),f(0,-.663,.823),ink,ink,berry,berry)
       tri(f(0,-.513,.933),f(t*mouth*.64,-.572,.864),f(0,-.663,.843),pink,coral,coral)
    }
    for(const t of both){
       const lift=action==='fry'&&t===1,spoon=action==='spoon'&&t===-1,wave=action==='wave'&&t===1
       const hand=lift?[x+.293,1.135,z-.356*s]:spoon?[x-.241,1.005,z-.432*s]:wave?[x+.335,1.33,z-.189*s]:
         [x+.19*t,.843+.037*sin(id+t),z-.481*s]
       const elbow=[x+.267*t,lift||wave?.992:.789,z-.189*s]
       stem([[x+.16*t,y-.35,z],elbow,hand],[.087,.067,.046],dark,skin,hero?6:4)
       gem(hand,.067,.078,dark,skin,light,.935,hero?6:4)
       if(lift)stem(seq(17,j=>add(hand,[.075*sin(.73*j),j*.021,.043*cos(j*.73)])),.018,honey,sun)
       if(spoon){
          const tip=add(hand,[-.146,.099,.098])
          stem([hand,tip],.009,bronze,sun)
          gem(tip,.058,.024,honey,gold,milk,.62)
          gem(add(tip,[0,.027,0]),.026,.04,berry,pink)
       }
    }
    dst=deck
 }
 for(const item of ctx.D.items){
    if(item.p!=='DIN'||item.k!=='table')continue
    const [u,v,w,d]=item.b,x=u+w/2,z=v+d/2,i=Math.round((x+11.3)/3.7),left=z>4
    table(x,z,i)
    dst=roof
    bell(x,z,3.123+.12*sin(i*4.79+(left?1:0)))
    dst=deck
    const family=left?[1,3,4,6,8].includes(i):[1,2,4,5,7].includes(i)
    for(const s of both)for(const side of both){
       const seat={x:x+side*w/4,z:z+s*(d/2+.34),y:Y+1.16,s,area:'DIN'}
       seats.push(seat)
       if(!family)continue
       if(i===1){
          if(left&&s===1)guest(seat,side<0?0:1,side<0,true,side<0?-1.799:-2.66,side<0?'fry':'laugh')
          if(!left&&s===-side)guest(seat,side<0?2:3,side<0,true,side<0?2.54:2.41,side<0?'watch':'spoon')
       }else if((i===4&&s===1&&side===1)||(i!==4&&s===(left?1:-1)&&!(side===1&&i===5))){
          guest(seat,(2*i+side+(left?1:2))%6,side<0&&i%2,false,i===4&&!left?-1.75:-s*(2.17+side*.42),i===6?'wave':i===3?'laugh':'')
       }
    }
    if(!family)continue
    if(i>1){
       // Deeper bays have half-finished desserts and folded citrus with a little amber juice.
       const v=[x+.19,.761,z]
       turn(v,[[0,.11,plum],[.026,.187,gold],[.033,.16,milk],[.025,0,milk]],8)
       for(let j=0;j<i%4+1;j++)gem(add(v,ray(j*2.4,.078,.059)),.057,.045,i%2?berry:bronze,i%2?pink:honey,sun,1,4)
       turn([x-.18,.761,z+.19],[[0,.063,berry],[.167,.086,i%2?pink:gold],[.173,0,milk]],7)
       stem([[x-.18,.928,z+.19],[x-.165,1.066,z+.15],[x-.111,1.087,z+.14]],.011,berry,milk,3)
       continue
    }
    if(left&&i%2)burger(x+.18,z+.04,.763)
    else flan(x+.044,z,.763)
    drink(x+(left?-.192:.38),z+(left?.128:-.152),.763)
 }
 // Enamel leaf plaque, aligned to the west approach.
 const a=-2.075,p=[-7.16,2.014,1.237],u=[cos(a),0,sin(a)],v=[sin(a),0,-cos(a)]
 function labelPoint(t,r=1,h=0){
    return add(add(add(p,u,.821*r*cos(t)),[0,r*(.436*sin(t)-.075*cos(2*t)),0]),v,h)
 }
 for(let j=0;j<24;j++){
    const t=tau*j/24,b=t+tau/24
    tri(p,labelPoint(t),labelPoint(b),teal,deep,teal)
    quad(labelPoint(t),labelPoint(b),labelPoint(b,1.075),labelPoint(t,1.075),gold,sun,honey,bronze)
 }
 ctx.group('fit1')
 for(const [str,y] of [['CANOPY',.135],['DINING',-.102]])ctx.sign(str,...add(add(p,[0,Y+y,0]),v,.012),1.104,.251,'#11504e',a,'#ffe184')
 const center=add(p,[0,.535,0])
 for(let j=0;j<12;j++){
    const f=(i,r)=>add(add(center,u,r*cos(i*tau/12)),[0,r*sin(i*tau/12),0])
    tri(center,f(j,.214),f(j+1,.214),berry,plum,plum)
    quad(f(j,.214),f(j+1,.214),f(j+1,.246),f(j,.246),sun,gold,honey,bronze)
    stem([add(f(j,.151),v,.009),add(f(j,.216),v,.009)],.009,gold,sun,4)
 }
 stem([add(add(center,u,-.123),v,.022),add(center,v,.022),add(add(add(center,u,.093),v,.022),[0,.132,0])],.016,honey,sun)
 flower(add(center,[0,.195,0]),.154,1.4)
 for(const [batch,group,name] of [[chairMesh,'fit1','Dining / jade chairs'],[deck,'fit1','Dining / terrace'],[cast,'people1','Dining / families'],[roof,'lid1','Dining / flowering canopy'],[glaze,'fit1','Dining / glass and penumbra']]){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(batch.p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(batch.c,batch===glaze?4:3))
    const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:batch===glaze,depthWrite:batch!==glaze})
    material.forceSinglePass=true
    const m=batch===chairMesh?new T.InstancedMesh(g,material,chairSites.length):new T.Mesh(g,material)
    if(batch===chairMesh){
       chairSites.forEach(([x,z,s,tone],i)=>{
          m.setMatrixAt(i,new T.Matrix4().makeRotationY(s===1?0:Math.PI).setPosition(x,0,-z))
          m.setColorAt(i,new T.Color(['#fff6ed','#ebf6ff','#fff8de'][tone]))
       })
       ctx.instances.push(m)
    }
    m.name=name
    ctx.group(group).add(m)
 }
}
