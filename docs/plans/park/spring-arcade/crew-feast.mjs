// The kitchen on the west Loop. Heights are relative to the finished floor.
// A folded leaf recurs at three scales, from the split seed to the soup garnish.
import * as T from 'three'
import {ctx, tau, sin, cos} from './model.mjs'
import {seats} from './fittings.mjs'

export function crewFeast(){
 const Y=6.08, sides=[-1,1], ink='#231831', teal='#0d4955', sea='#19847c', aqua='#7ff4d6',
       brass='#f58d27', gold='#ffc449', silk='#fff0ad', cream='#fff7dd', plum='#562c55',
       ember='#db4924', berry='#ff3570', bark='#7b392b', lime='#cbef58'
 const hall=ctx.group('crewFeast1'), people=ctx.group('peopleFeast1')
 ctx.group('crewFeast1')
 const batch=()=>({p:[],c:[]}), room=batch(), staff=batch(), shade=batch(), colors=new Map()
 let out=room
 function point([x,h,z],col,k=1){
    out.p.push(x,Y+h,-z)
    if(!colors.has(col))colors.set(col,new T.Color(col))
    const c=colors.get(col)
    if(out===shade)out.c.push(c.r,c.g,c.b,k)
    else out.c.push(c.r*k,c.g*k,c.b*k)
 }
 function tri(a,b,c,A,B=A,C=B,k=1){
    point(a,A,k);point(b,B,k);point(c,C,k)
 }
 function quad(a,b,c,d,A,B=A,C=B,D=A,k=1){
    tri(a,b,c,A,B,C,k);tri(a,c,d,A,C,D,k)
 }
 const box=(x,h,z,w,d,l,c,lit=false)=>ctx.box(x,Y+h,z,w,d,l,c,0,0,0,lit)
 const add=(p,q,t=1)=>p.map((v,i)=>v+t*q[i])
 const mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t)
 // Open-sided polygon tubes for ribs, seams, stems and articulated limbs.
 function rod(a,b,r,A,B=A,R=r,n=5){
    const dir=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
    const u=dir.clone().cross(Math.abs(dir.y)>.95?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
    const v=dir.clone().cross(u)
    const edge=i=>u.clone().multiplyScalar(cos(tau*i/n)).addScaledVector(v,sin(tau*i/n)).toArray()
    let p=edge(0)
    for(let i=1;i<=n;i++){
       const q=edge(i)
       quad(add(a,p,r),add(a,q,r),add(b,q,R),add(b,p,R),A,A,B,B,.78+.25*p[1]-.17*p[2]+.14*p[0])
       p=q
    }
 }
 function line(path,r,A,B=A,n=4){
    for(let i=1;i<path.length;i++)rod(path[i-1],path[i],r,A,B,r,n)
 }
 // Turn a short profile with a baked amber key light and cooler reflected light.
 function turn(x,h,z,profile,n=8,aspect=1,tilt=0){
    let prev
    for(const [y,r,C] of profile){
       const ring=Array.from({length:n},(_,i)=>{
          const t=tau*i/n, dx=r*cos(t)
          return [x+dx,h+y+tilt*dx,z+aspect*r*sin(t)]
       })
       if(prev)for(let i=0;i<n;i++){
          const j=(i+1)%n,k=.82+.17*cos(tau*(i+.5)/n+.68)+.055*sin(i*21.1)
          if(prev.r)tri(prev.ring[i],prev.ring[j],ring[j],prev.C,prev.C,C,k)
          if(r)tri(ring[j],ring[i],prev.ring[i],C,C,prev.C,k)
       }
       prev={ring,C,r}
    }
 }
 function gem(x,h,z,w,b,d,A,B=A,C=B,n=7,tilt=0){
    turn(x,h,z,[[-b,0,A],[-b*.32,w*.92,A],[b*.3,w,B],[b*.78,w*.68,C],[b,0,C]],n,d/w,tilt)
 }
 function disc(x,y,z,r,d,c,n=10){
    turn(x,y,z,[[0,r,c],[0,0,c]],n,d/r)
 }
 function shadow(x,h,z,r,d,alpha=.54,c='#371c46',n=8){
    const keep=out;out=shade
    for(let i=0;i<n;i++){
       point([x,h,z],c,alpha)
       for(const j of [i,i+1])point([x+r*cos(j*tau/n),h,z+d*sin(j*tau/n)],c,0)
    }
    out=keep
 }
 // Pleated blade with a projecting spine. Its middle can droop independently of its tip.
 function blade(a,b,w,bulge,A,B,C){
    const center=add(mix(a,b,.54),bulge)
    let last=[a,a,a]
    for(const [t,s,f] of [[.31,.76,.78],[.59,1,1],[.82,.62,.55],[1,0,0]]){
       const m=add(mix(a,b,t),bulge,f*.5)
       const next=[add(m,w,-s),t===1?b:mix(add(mix(a,b,t),bulge,f),center,.14),add(m,w,s)]
       for(let j=0;j<2;j++){
          const low=j?B:A,hi=j?C:B
          if(t>.31)tri(last[j],last[j+1],next[j],low,hi,low)
          if(t<1)tri(next[j],last[j+1],next[j+1],low,hi,hi)
       }
       last=next
    }
 }
 function lantern(x,y,z,r,h=r*1.43){
    turn(x,y,z,[[-h,0,'#fff89f'],[-h*.42,r*.83,'#ff9b37'],[h*.04,r,'#ff4967'],[h*.61,r*.69,'#bb3164'],[h,0,'#752661']],7)
    // A lemon heart, set into the open eastern facet.
    const t=[x+r*.8,y+.37*h,z],b=[x+r*.63,y-.72*h,z],m=[x+r*1.035,y-.2*h,z]
    for(const s of sides){
       const e=[x+r*.89,y-h*.13,z+s*r*.43]
       tri(t,e,m,'#ff974b','#ffd35b',cream);tri(m,e,b,cream,'#fff38a','#ffbd47')
    }
    tri([x+.69*r,y+.63*h,z-.21*r],[x+.95*r,y+.12*h,z-.34*r],[x+.91*r,y+.17*h,z-.44*r],silk)
 }
 // Existing slatted partition. The hull is a series of sculpted, tapering ribs.
 const wall=-52.395,axis=3.02
 for(let i=0;i<13;i++){
    const z=.4+i*.5
    box(-52.435,2.48,z,.034,4.92,.057,i%2?'#ad6248':'#874153',true)
    box(-52.415,2.48,z+.021,.011,4.92,.012,'#ef9958',true)
 }
 for(const s of sides){
    const rows=[[1.16,.035,.025],[1.62,.46,.24],[2.11,1.04,.45],[2.65,1.34,.5],
      [3.13,1.36,.48],[3.67,1.14,.36],[4.11,.76,.18],[4.43,.4,.018]]
    let last
    const lip=[],colors=['#e7651b','#ffb331','#fff4a3','#ffba3c','#b13818']
    for(const [j,[h,u,r]] of rows.entries()){
       const ring=[-1,-.68,.03,.68,1].map((v,i)=>[wall+.07+r*[.13,.48,.82,.54,.09][i],h+(i===2?.05:0),axis+s*(u+v*r)])
       lip.push(ring[0])
       if(last)for(let i=0;i<4;i++){
          const a=last[i],b=last[i+1],c=ring[i+1],d=ring[i]
          tri(a,b,c,colors[i],colors[i+1],colors[i+1],.64+.25*sin(j*.53))
          tri(c,d,a,colors[i+1],colors[i],colors[i],.78+.23*sin(j*.53))
       }
       last=ring
    }
    line(lip,.037,'#ff9231','#fff7bc',5)
    for(const [i,[h,u,dy,dz]] of [[1.32,1.8,.22,-.23],[1.65,2.6,.34,-.12],[1.89,2.93,.44,-.24],[1.52,2.3,.26,.3]].entries()){
       const p=[wall+.08,h,axis+s*.15],q=[wall+.13,h+.82+dz,axis+s*u]
       blade(p,q,[.02,dy,-s*.13],[.48,i===0?.82:.41,.08*s],teal,i===0?'#76d4a1':'#39ad92','#b4ec8e')
       line([p,add(mix(p,q,.4),[.41,i===0?.7:.35,0]),add(mix(p,q,.69),[.4,i===0?.66:.3,0]),q],.02,brass,silk)
    }
 }
 for(const [u,h,r] of [[-.24,3.93,.29],[.31,3.52,.37],[-.39,2.97,.4],[.63,2.73,.24],[.12,2.27,.28],[-.21,1.91,.12]]){
    rod([wall+.06,h,axis+u],[wall+.06,4.96,axis+u],.013,brass)
    lantern(wall+.32,h,axis+u,r)
 }
 // Honey floor with shafts of sun, inlaid guides and the shadow of the trellis.
 const floor=.026
 for(let i=0;i<13;i++){
    const x=-52.36+i*.9,tone=['#ffd994','#ffe0aa','#fff0cc','#f4c89d'][i%4]
    quad([x,floor,.19],[x+.9,floor,.19],[x+.9,floor,5.89],[x,floor,5.89],'#d29284','#ffc683',tone,'#e8b7a1')
 }
 for(const z of [2.37,3.63]){
    box(-47.48,.027,z,9.71,.003,.027,teal,true)
    box(-47.48,.027,z+.026,9.71,.003,.009,brass,true)
 }
 out=shade
 for(let i=0;i<6;i++){
    const x=-52.36+i*1.8
    quad([x,.03,.2],[x+.31,.03,.2],[x+2.08,.03,5.77],[x+1.55,.03,5.77],plum,plum,plum,plum,.18)
    for(let j=0;j<9;j++){
       const h=.031,z=.58+j*.565,xx=x+.27*z+.34*sin(i*7+j),a=.18*sin(j*4)
       quad([Math.max(-52.4,xx-.39),h,z+a],[xx+.03,h,z-.13],[xx+.48,h,z-a],[xx+.23,h,z+.15],plum,plum,plum,plum,.13)
    }
 }
 out=room
 // Window lights. Small-scale relief in the thickness of the outer sill.
 for(let i=0;i<7;i++){
    const x=-52.29+i*1.53
    quad([x,.1,.022],[x+1.53,.1,.022],[x+1.53,4.69,.022],[x,4.69,.022],'#fae4ec','#fff7c9','#82dcff','#68cafa')
    box(x,2.44,.126,.061,4.74,.069,'#513647',true)
    box(x+.025,2.44,.165,.011,4.73,.012,'#ffc482',true)
    for(let j=0;j<2;j++){
       const xx=x+.24+j*.73,h=1.55+1.54*(.5+.5*sin(i*4.3+j*7.9))
       const tip=[xx-.17,h,.048],l=[Math.max(-52.37,xx-.65),.31,.043],r=[xx+.63,.31,.043],m=[xx+.05,h*.65,.076]
       tri(l,tip,m,'#80559b','#dabdfa','#9992e7');tri(m,tip,r,'#d685ba','#fff7f0','#8e669d')
       tri(l,r,m,'#734f9b','#7354a1','#a26abd')
    }
    const arc=u=>[u,1.75+.47*cos((u+48)*.65),.109]
    const a=arc(x),b=arc(x+1.53)
    rod(a,b,.053,'#683578','#ffbe7f',.053,4)
    line([add(a,[0,.1,0]),add(b,[0,.1,0])],.015,silk)
    rod(a,[x+.12,.26,.109],.04,'#734782')
    for(let j=0;j<4;j++){
       const s=j%2?1:-1
       if(i===0&&s<0)continue
       blade([x,.27,.174],[x+s*(.43+.18*j),.88+.28*j,.184],[.16,.17*-s,.01],[.08,.39,0],teal,j%2?sea:'#8cd94a',lime)
    }
 }
 box(-46.92,.3,.12,10.75,.13,.12,bark)
 // Trellises flank the skylights, retaining all eight original pendant bells.
 for(const s of sides){
    const z=s<0?.79:5.48
    for(let i=0;i<4;i++){
       const x=-51.2+2.85*i,h=4.05+.1*sin(i)
       for(const a of sides){
          rod([x+a,5.08,z],[x+a,h,z],.017,brass)
          rod([Math.max(-52.39,x+a*1.42),h+.21,z],[x,h,z],.1,bark,brass,.1,6)
          rod([Math.max(-52.39,x+a*1.42),h+.12,z],[x,h-.09,z],.021,brass,silk)
          for(let k=0;k<4;k++){
             const t=k*1.59+.48*i,u=x+a*(.28+.52*k/4),v=z+.12*cos(t)
             blade([u,h+.13,v],[Math.max(-52.39,u+.86*cos(t)),h-.6+.4*sin(7*t),v+.61*sin(t)],
                [-.29*sin(t),.12,.29*cos(t)],[0,.53,0],k%2?teal:'#185731',k%2?'#32ab86':'#86bd39',k%2?aqua:lime)
          }
       }
       for(const j of [0,1]){
          const u=x+.88-.31*j,v=z-s*.13,y=h-.7-.32*j-.15*sin(i*6.7+s)
          rod([u,h+.03,v],[u,y,v],.012,bark);lantern(u,y,v,.147-j*.03)
       }
       const v=3+s*1.7
       rod([x,5.09,v],[x,3.65,v],.018,bark)
       turn(x,3.235,v,[[-.025,.41,teal],[.006,.422,brass],[.043,.41,'#124048'],[.48,.26,'#38786b'],[.49,.2,teal]],10)
       turn(x,3.25,v,[[-.185,0,cream],[-.125,.24,silk],[-.018,.33,brass],[0,.398,'#a3451f']],10)
       for(let j=0;j<3;j++){
          const u=x-.4+.48*j
          turn(u,4.69,z-s*.56,[[-.14,0,'#b86847'],[-.14,.38,'#e48a52'],[.02,.41,'#f7a452'],[.18,.38,'#934735']],8)
       }
    }
 }
 // Booth marquetry. The leather pouch hangs on the booth side of the corner
 // post, above the table and clear of the approach to both stools.
 function emblem(x,h,z,r){
    const p=(a,b)=>[x+r*a,h+r*b,z]
    const m=p(0,-.38)
    for(const s of sides){
       tri(p(s,-.04),p(0,-.04),m,brass,'#fff186','#ffb72d')
       tri(p(s,-.04),m,p(s*.56,-.64),'#ff921f',gold,'#dd5821')
       tri(p(0,-.8),m,p(s*.56,-.64),brass,'#ffd278','#eb7920')
       blade(p(.12*s,.12),p(.83*s,.92),[r*.145,r*-.14*s,0],[0,.06*r,-.004],brass,silk,gold)
    }
    line([p(-1,0),p(1,0)],r*.035,silk)
    line([p(-.34,-.81),p(.34,-.81)],r*.071,brass)
    blade(p(0,.38),p(0,1.46),[r*.2,0,0],[0,0,-.006],brass,gold,silk)
 }
 for(const [z,s] of [[3.57,-1],[2.03,1],[1.92,-1],[.38,1]]){
    const face=z+s*.041
    box(-41.25,1.392,z,2.108,.044,.09,'#ffac4c',true)
    box(-41.25,1.356,z,2.108,.032,.087,'#a84427',true)
    for(let i=0;i<14;i++){
       const x=-42.3+.15*i
       quad([x,0,face],[x+.15,0,face],[x+.15,1.34,face],[x,1.34,face],plum,bark,i%2?'#cc582b':'#a64529','#83372c')
    }
    for(const y of [.18,.94,1.32])box(-41.25,y,face+s*.006,2.073,.017,.015,brass,true)
    const v=face+s*.012
    for(const x of [-41.78,-40.78]){
       const u=[x,1.08,v],arc=[]
       for(let i=0;i<=10;i++){
          const a=tau*i/20
          arc.push([x+.44*cos(a),.96+.35*sin(a),v])
          if(i)tri(u,arc[i-1],arc[i],teal,i===4||i===7?'#a44125':'#126369',i===4||i===7?'#f68133':'#093947')
       }
       tri(u,arc[0],arc[10],teal,'#073541','#0e5661')
       line(arc,.009,brass,silk)
       emblem(x,1.1,v+s*.009,.123)
    }
 }
 for(const [x,z] of [[-42.135,3.48],[-41.05,2.12]]){
    rod([x,1.27,z+.057],[x,1.27,z-.018],.02,brass)
    gem(x,1.27,z-.018,.029,.029,.018,bark,brass,silk)
    line([[x-.09,1.045,z],[x,1.265,z-.035],[x+.1,1.045,z]],.013,'#602232',brass)
    turn(x,.904,z,[[0,0,bark],[.012,.105,'#a45030'],[.177,.124,'#f09d5a'],[.204,.091,silk],[.205,0,brass]],8,.38)
    quad([x-.084,.958,z-.051],[x+.084,.958,z-.051],[x+.1,1.078,z-.051],[x-.1,1.078,z-.051],'#ffb06b','#ffb06b',silk,silk)
    box(x,.955,z-.056,.037,.053,.014,brass,true)
    blade([x,.977,z-.06],[x+.04,1.065,z-.06],[.022,-.006,0],[0,0,-.01],bark,ember,brass)
 }
 // Stamped seed recesses, brass ferrules and sunlit grab handles.
 for(const q of seats){
    if(q.area!=='CAFE')continue
    const {x,z,s}=q,back=z+s*.22
    shadow(x,.033,z,.48,.4,.59)
    for(const dx of [-.18,.18])for(const dz of [-.17,.17]){
       box(x+dx,.053,z+dz,.05,.087,.05,brass,true)
       shadow(x+dx,.035,z+dz,.089,.072,.89)
    }
    rod([x-.254,.966,back],[x+.254,.966,back],.048,'#f76416','#ffbe46',.048,7)
    for(const a of sides){
       const v=back+a*.042
       for(let k=-1;k<=1;k++){
          const b=.764-.045*Math.abs(k)
          quad([x+k*.043,b,v],[x+k*.058-.022,b+.039,v],[x+k*.078,b+.091,v],[x+k*.058+.022,b+.039,v],brass,bark,'#55202a',bark)
       }
    }
 }
 function steam(x,h,z,s=1){
    const path=Array.from({length:9},(_,i)=>[x+s*.025*sin(i*1.26),h+s*.035*i,z+s*.011*sin(i*2)])
    const keep=out;out=shade
    for(let i=1;i<path.length;i++){
       const a=path[i-1],b=path[i]
       quad(a,b,add(b,[s*.016,0,.006]),add(a,[s*.016,0,.006]),cream,cream,cream,cream,.7-.076*i)
    }
    out=keep
 }
 function soup(x,h,z,r){
    turn(x,h,z,[[0,r*.53,plum],[r*.1,r*.59,brass],[r*.45,r*.91,'#fec182'],[r*.82,r,cream],[r*.84,r*.89,silk],[r*.76,r*.85,'#f08416'],[r*.76,0,'#ffcf22']],12)
    for(let k=0;k<8;k++){
       const t=tau*k/8
       gem(x+r*.48*cos(t),h+r*.8,z+r*.43*sin(t),r*.117,r*.105,r*.11,'#980f37',berry,silk,4)
    }
    for(const s of sides){
       const points=Array.from({length:10},(_,i)=>[x+r*.12*cos(i*.57),h+r*(.83+i*.05+.145*sin(i*.6)),z+s*r*(.105+i*.038+.115*cos(i*.6))])
       line(points,r*.044,sea,lime)
    }
    steam(x,h+.13,z,.8)
 }
 function mug(x,h,z,r){
    shadow(x,h+.001,z,r*1.6,r*1.5)
    turn(x,h,z,[[0,r*.7,teal],[.018,r*.74,aqua],[2.08*r,r,'#0b9cbd'],[2.2*r,r,cream],[2.2*r,.88*r,silk],[2*r,.86*r,bark],[2*r,0,'#9d492b']],9)
    for(let i=0;i<9;i++){
       const p=(a,b)=>[x+r*(.77+.13*b)*cos(a*tau/9),h+r*b,z+r*(.77+.13*b)*sin(a*tau/9)]
       tri(p(i,.33),p(i+1,.33),p(i+.5,1.51),aqua,'#1ebedc','#057f93')
    }
 }
 const table=.764
 for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    const x=-51.2+i*2.85,z=1.3+j*3.4
    shadow(x,.033,z,1.14,.82,.64)
    for(let k=0;k<5;k++){
       const v=z-.397+k*.159
       quad([x-.697,table,v],[x+.697,table,v],[x+.697,table,v+.158],[x-.697,table,v+.158],
          '#e07836','#ffa347','#ffd375',k%2?'#ffbc59':'#f6963a')
    }
    box(x,.714,z,1.407,.029,.808,'#bb5424',true)
    shadow(x,.768,z,.29,.235)
    turn(x,.765,z,[[0,.088,bark],[.14,.124,ember],[.154,.125,brass],[.158,.11,brass]],8)
    for(let k=0;k<4;k++){
       const a=k*1.57+i*.8
       blade([x,.96,z],[x+.157*cos(a),1.17+.035*sin(a),z+.155*sin(a)],[.05*sin(a),0,-.05*cos(a)],[0,.065,0],sea,'#97da48',lime)
    }
    lantern(x,1.155,z,.055,.08)
    if((i+j)%2===0){
       mug(x-.3,.81,z+.1,.07)
       if(i===2)soup(x+.35,.797,z-.1,.118)
    }
    if(i===1&&j===0){soup(x-.36,.766,z-.105,.126);mug(x+.36,.766,z-.21,.069)}
    if(i===2&&j===1){ // A folded visor waiting for the second shift.
       shadow(x+.36,.769,z,.31,.23)
       gem(x+.34,.803,z+.085,.158,.028,.179,teal,sea,aqua)
       turn(x+.34,.787,z,[[0,.16,teal],[.067,.17,ember],[.093,.168,brass],[.125,.133,sea],[.165,0,teal]],9,.89)
       gem(x+.455,.889,z+.093,.035,.033,.019,brass,gold,silk,5)
    }
    if(i===0&&j===1){
       box(x-.38,.839,z,.386,.136,.27,teal);box(x-.38,.919,z,.4,.04,.289,'#fa8760')
       box(x-.38,.9,z+.15,.062,.064,.019,gold,true)
    }
 }
 // The tray faces the open seat by the aisle. The near booth masks the other half.
 const tx=-43.067,tz=1.45
 box(tx,.783,tz,.556,.032,.486,teal,true)
 for(const s of sides){
    box(tx+s*.27,.804,tz,.019,.03,.484,sea,true)
    box(tx,.804,tz+s*.234,.537,.03,.018,sea,true)
 }
 const base=.801
 disc(tx-.094,base,tz-.026,.127,.127,ink)
 soup(tx-.094,base+.003,tz-.026,.117)
 mug(tx-.191,base,tz+.143,.064)
 box(tx+.182,.81,tz+.107,.151,.017,.2,'#ff543a',true)
 rod([tx+.15,.829,tz+.179],[tx+.194,.832,tz+.06],.008,silk)
 gem(tx+.196,.832,tz+.046,.024,.011,.034,bark,brass,silk)
 turn(tx+.188,base,tz-.108,[[0,.039,bark],[.054,.067,brass],[.06,.068,silk],[.059,0,'#db3b55']],9)
 for(let i=0;i<5;i++)gem(tx+.188+.034*cos(i*1.26),.861,tz-.108+.034*sin(i*1.26),.026,.026,.027,berry,'#fa64a0',cream,5)
 const roll=[tx+.053,.879,tz+.145]
 disc(roll[0],base,roll[2],.093,.09,ink)
 gem(...roll,.084,.076,.071,'#963945','#ed6b28',gold,10)
 // Sliced face of the layered roll toward the entering worker.
 const cut=(a,r)=>add(roll,[.056-.37*r*sin(a),r*cos(a),r*sin(a)])
 for(let i=0;i<14;i++)tri(cut(0,0),cut(i*tau/14,.071),cut((i+1)*tau/14,.071),brass,silk,brass)
 line(Array.from({length:26},(_,i)=>add(cut(i*.57,i*.0026),[.006,0,0])),.0067,plum,'#a83267')
 // Pass. The menu, Free Meals board and clean-tray placard are existing kit signs.
 // Keep the central sign opening free below the narrow top shelf.
 box(-45.39,1.57,7.059,9.96,.067,.171,teal,true)
 box(-45.39,1.603,6.971,9.96,.021,.027,gold,true)
 box(-45.39,2.89,7.71,10.07,.131,1.34,teal,true)
 box(-45.39,2.831,7.019,10.07,.041,.059,brass,true)
 box(-45.39,2.798,7.046,10.07,.026,.036,silk,true)
 for(const z of [6.64,6.795]){
    rod([-50.43,1.061,z],[-40.37,1.061,z],.024,brass,silk,.024,7)
    for(let k=0;k<9;k++){
       const x=-50.39+1.24*k
       rod([x,.984,z],[x,1.083,z],.032,teal,brass)
    }
 }
 for(let i=0;i<4;i++){
    const x=-49.2+i*2.5
    box(x,2.406,7.485,1.585,.51,.047,brass,true)
    box(x,2.41,7.457,1.538,.471,.008,teal,true)
    for(const s of sides){
       const u=x+s*.69
       rod([u,2.65,7.484],[u,2.897,7.484],.016,bark)
       const a=x+s*.93
       rod([a,2.85,7.198],[a,2.34,7.198],.018,brass)
       turn(a,2.28,7.198,[[-.064,0,silk],[-.038,.195,cream],[-.004,.21,brass],[.077,.085,'#ffba3b'],[.14,.051,'#9a361c']],8)
    }
    const v=6.937
    out=shade
    quad([x-1.2,1.628,v],[x+1.17,1.628,v],[x+1.17,1.942,v],[x-1.2,1.942,v],aqua,aqua,cream,cream,.075)
    for(const dx of [-1.15,-.94]){
       const u=x+dx
       quad([u,1.63,v],[u+.058,1.63,v],[u+.207,1.94,v],[u+.16,1.94,v],cream,cream,cream,cream,.28)
    }
    out=room
    rod([x-1.22,1.61,v],[x-1.22,1.96,v],.013,brass)
    rod([x-1.22,1.95,v],[x+1.23,1.95,v],.009,silk)
    // Back bar crockery and pigeonholes.
    for(let j=0;j<3;j++){
       const h=1.888+.287*j
       box(x,h,8.51,2.462,.042,.545,bark)
       box(x,h,8.22,2.462,.017,.024,brass,true)
       box(x-1.184,h+.138,8.48,.082,.279,.545,'#5e3947')
       for(let k=0;k<4;k++){
          const u=x-.827+k*.56
          if((k+j)%3===0)box(u,h+.126,8.44,.32,.198,.345,[sea,bark,'#df6743'][j])
          else turn(u,h+.021,8.497,[[0,.129,teal],[.083,.177,cream],[.09,.133,bark],[.149,.172,silk],[.153,0,cream]],7)
       }
    }
 }
 for(let i=0;i<3;i++){
    const x=-50.08+i*.553,z=7.16
    turn(x,1.613,z,[[0,.144,bark],[.028,.18,brass],[.245,.197,gold],[.258,.211,silk],[.268,.217,'#cc5b17'],[.323,.119,gold],[.337,0,silk]],9)
    gem(x,1.97,z,.056,.049,.059,bark,brass,silk)
    rod([x+.159,1.891,z],[x+.276,2.04,z],.018,silk)
    steam(x-.119,1.947,z,1.36)
 }
 for(const [j,x] of [-47.24,-46.6,-44.42,-43.8,-43.18,-42.31,-41.52].entries()){
    box(x,1.647,7.204,.585,.086,.409,j<2?ember:sea,true)
    box(x,1.685,7.199,.602,.018,.423,silk,true)
    for(let i=0;i<12;i++){
       const u=x-.205+i%4*.136+.013*cos(i),v=7.063+.116*Math.floor(i/4),h=1.73+.044*(i%3===0)+.025*sin(i*1.47)
       if(j===2){
          for(const s of sides)blade([u,1.692,v],[u+.089*s,h+.137,v+.065],[.02,-.04,.085],[.012,.063,0],teal,'#6cc52a',lime)
       }else if(j===0||j===3){
          const ring=(k,r)=>[u+r*cos(k*tau/12),h+r*sin(k*tau/12),v+.34*r*sin(k*tau/12)]
          for(let k=0;k<12;k++)quad(ring(k,.027),ring(k,k%2?.057:.089),ring(k+1,k%2?.089:.057),ring(k+1,.027),j?berry:ember,j?'#ff74a7':gold,silk,j?berry:ember)
       }else{
          const a=j===1?[plum,'#ab49d8','#ff80cd']:[bark,brass,silk]
          gem(u,h,v,.076,.068,.08,...a,5)
       }
    }
    if(j<2)steam(x,1.835,7.12,1.25)
 }
 for(let j=0;j<7;j++){
    const h=1.615+.031*j
    box(-50.129,h,7.639,.49,.023,.37,cream,true)
 }
 // Alien colleagues. The extra occupied seats are included in the viewer's Sit logic.
 out=staff
 function face(x,h,z,yaw,r,squint=false){
    const f=(u,y,d)=>[x+r*(d*cos(yaw)-u*sin(yaw)),h+r*y,z+r*(d*sin(yaw)+u*cos(yaw))]
    for(const s of sides){
       gem(...f(.435*s,.022,.81),r*.192,r*(squint?.159:.253),r*.192,ink,ink,'#502442',6)
       gem(...f(.435*s,.075,.991),r*.076,r*.079,r*.076,gold,silk,cream,5)
    }
    line([f(-.22,-.24,.918),f(-.04,-.33,.937),f(.11,-.32,.941),f(.235,-.209,.9)],r*.045,ink)
 }
 function badge(p){
    gem(...p,.04,.044,.044,bark,brass,silk,5)
    gem(...add(p,[.032,0,0]),.018,.023,.019,sea,aqua,cream,4)
 }
 for(const [x,z,wave] of [[-45.85,.56,true],[-48,.56,false]]){
    const chair=seats.find(q=>q.area==='CAFE'&&Math.hypot(q.x-x,q.z-z)<.01)
    if(chair)chair.occupied=true
    const skin=wave?['#763596','#c967d3','#ffc7eb']:['#bd5016','#ffa421','#fff38b']
    for(const s of sides){
       const a=x+.129*s
       line([[a,.56,z],[a,.56,z+.414],[a,.113,z+.458]],.074,teal)
       gem(a,.107,z+.491,.093,.09,.156,ink,teal,sea)
    }
    turn(x,.474,z,[[0,.151,ink],[.093,.222,sea],[.372,.196,teal],[.46,.242,sea],[.498,.157,aqua]],8,.803)
    turn(x,.885,z,[[0,.275,brass],[.045,.258,ember],[.148,.16,gold],[.19,.162,'#bd391f']],9,.867)
    badge([x+.232,.961,z+.048])
    const hx=x-(wave?-.02:.065),hz=z+.075,head=wave?1.221:1.167
    if(wave){
       for(const s of sides)blade([hx+.028*s,head+.17,hz-.042],[hx-.12+.17*s,head+.49-.11*s,hz-.57],
          [.096,0,.032],[0,.25,0],sea,'#71c12d',lime)
       for(const s of sides)blade([hx+.09*s,head+.12,hz-.039],[hx+.26*s-.12,head-.107,hz-.424],
          [0,.125,0],[.116*s,.106,0],plum,skin[1],skin[2])
    }else{
       for(let i=0;i<3;i++)gem(hx-.18+.157*i,head+.208,hz-.03,.072,.184-.045*i,.126,ember,brass,silk,5,-.24)
    }
    gem(hx,head,hz,.294,.249,.28,...skin,10,.083)
    face(hx,head,hz,wave?.91:2.06,.291)
    for(const s of sides){
       const greeting=wave&&s===1
       const a=[x+s*.196,.878,z+.051],b=[x+s*.291,.832,z+.288],
         c=greeting?[x+.364,1.121,z+.438]:[x+s*.249,.92,z+.499]
       rod(a,b,.093,teal,sea,.079);gem(...b,.067,.066,.071,skin[0],skin[1])
       rod(b,c,.062,...skin.slice(0,2),.042)
       gem(...mix(b,c,.83),.057,.057,.058,brass,gold,silk,5)
       gem(...c,.059,.078,.083,...skin,6)
       if(greeting)for(let k=-1;k<=1;k++){
          const d=add(c,[k*.022,.128-.033*Math.abs(k),k*.062])
          rod(add(c,[0,.02,.03*k]),d,.024,skin[1],skin[2],.019);gem(...d,.019,.021,.019,...skin,4)
       }
    }
 }
 // The pair already seated further along wear a ribbed cowl and a sunset plume.
 for(const z of [2.04,5.44]){
    const x=-48.7
    turn(x,.889,z,[[0,.347,teal],[.041,.355,brass],[.175,.198,z<3?sea:ember]],9,.78)
    for(let i=0;i<3;i++)blade([x,1.327,z],[x-.2+i*.15,1.53+i*.057,z+.14],[.072,.012,.019],[0,.117,.03],teal,z<3?aqua:brass,z<3?lime:silk)
    badge([x+.301,.954,z-.033])
    face(x,1.18,z,-.887,.24,true)
 }
 // Existing line workers retain their feet, uniforms and paired antennae.
 for(const [x,near] of [[-45.3,true],[-47.9,false]]){
    const z=5.95
    turn(x,1.227,z,[[0,.408,teal],[.05,.408,near?brass:sea],[.17,.231,near?ember:aqua],[.204,.234,gold]],9,.8)
    for(let k=0;k<3;k++)for(const s of sides){
       blade([x+.124*s,1.65,z-.047],[x+s*(.25-.036*k),1.543+.185*k,z-.526+.041*k],
          [.058,.09,.01],[.073*s,.108,0],near?teal:plum,near?'#3fd5de':'#fe7b47',near?'#c1fff1':silk)
    }
    face(x,1.572,z,1.071,.293)
    badge([x+.34,1.282,z-.073])
    for(const s of sides){
       const a=[x+.242*s,1.17,z+.055],b=[x+.31*s,1.169,z+.359],
             c=[x+.169*s-.106,near?1.458:1.278,z+.674]
       rod(a,b,.103,teal,sea,.08);gem(...b,.084,.08,.086,teal,sea)
       rod(b,c,.075,sea,aqua,.04)
       gem(...mix(b,c,.77),.063,.062,.064,ember,brass,silk)
       gem(...c,.069,.057,.077,sea,aqua,cream)
    }
 }
 // The dinner server's torso telescopes as it leans over the pass.
 {
    const x=-45.15,z=7.318
    for(let i=0;i<3;i++){
       const y=1.613+i*.128,r=.304-i*.022,v=z-i*.051
       turn(x,y,v,[[0,r,bark],[.02,r*1.041,brass],[.08,r*.84,'#ffd182'],[.103,r*.61,silk],[.106,r*.48,'#f5581e'],[.14,r*.527,'#ff9241']],10,.793,-.18)
       gem(x,y+.11,v-.132,.041,.043,.039,ember,gold,cream)
       for(const a of [-.66,.133,.915]){
          const p=[x+r*sin(a),y+.024-r*sin(a)*.18,v-r*.811*cos(a)]
          tri(p,add(p,[.025,.048,0]),add(p,[-.025,.052,0]),ember,ember,brass)
       }
    }
    const u=x-.019,h=2.026,v=z-.19
    turn(u,h,v,[[0,0,ember],[0,.325,gold],[.024,.348,bark],[.049,.343,brass],[.076,.328,silk],[.195,.261,cream],[.266,.123,'#ffe695'],[.277,0,brass]],14,.917,-.227)
    const hood=(a,b)=>[u+.33*sin(a),h+b-.075*sin(a),v-.304*cos(a)]
    const smile=[-.36,-.12,.18,.45,.7,.91].map((a,i)=>hood(a,.106+.008*(i-2.5)**2))
    line(smile,.017,ink)
    line([[u-.078,h+.26,v],[u-.075,h+.338,v],[u+.012,h+.364,v],[u+.068,h+.304,v],[u+.052,h+.252,v]],.025,bark,gold,6)
    for(const s of sides){
       const a=[x+s*.272,1.974,z],b=[x+s*.528,1.677,z-.113],
             c=s<0?[x-.435,1.45,6.795]:[x+.644,1.903,6.912]
       for(const p of [a,b]){
          gem(...p,.094,.09,.094,bark,brass,silk,7)
          gem(...add(p,[.021,0,-.067]),.052,.051,.052,plum,ember,brass,5)
       }
       rod(a,b,.067,gold,cream,.049,6);rod(b,c,.05,brass,silk,.076,6)
       gem(...c,.096,.057,.067,bark,brass,silk)
       for(let k=-1;k<=1;k++)rod(add(c,[0,0,k*.039]),add(c,[.129,.045,k*.05-.035]),.021,'#ffce6f',cream)
    }
    soup(-45.503,1.494,6.776,.154)
 }
 // Kettle Sen holds a mixing bowl just over the pass, whisk caught mid-turn.
 {
    const x=-48.62,z=7.381
    turn(x,1.599,z,[[0,.409,'#28473b'],[.123,.405,'#739038'],[.315,.318,'#a3b846'],[.382,.19,teal]],8)
    blade([x-.22,1.956,z-.123],[x+.31,1.627,z-.29],[.103,.073,0],[0,0,-.337],teal,'#85ac40',lime)
    gem(x,2.096,z,.356,.227,.273,'#473344','#6c5b5a','#c4b097',10,.088)
    for(const s of sides){
       gem(x+s*.147+.04,2.096,z-.238,.052,.056,.043,ink,plum,bark,6)
       gem(x+s*.147+.04,2.102,z-.269,.023,.024,.023,brass,silk,cream,5)
       const elbow=[x+.433*s,1.756,z-.18],hand=s>0?[x+.133,1.709,z-.524]:[x-.115,1.966,z-.461]
       rod([x+s*.233,1.873,z],elbow,.108,teal,'#788d31',.084)
       rod(elbow,hand,.039,bark,'#c88555',.052)
       gem(...hand,.059,.061,.066,bark,'#de9050',silk,5)
    }
    turn(x+.078,1.685,z-.48,[[0,.091,plum],[.07,.146,bark],[.133,.163,'#d17438'],[.144,.134,gold],[.144,0,ember]],9)
    rod([x-.153,2.054,z-.452],[x-.047,1.916,z-.492],.022,brass,silk)
    for(const s of sides)line([[x-.047,1.916,z-.492],[x+s*.055,1.852,z-.492],[x+.07,1.81,z-.474]],.006,silk)
 }
 // One opaque draw each for fittings and workers. Only glass, steam and
 // soft pools of shade need blending. No point lights or additional textures.
 function flush(data,group,name,fade=false){
    const geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(data.p,3))
    geom.setAttribute('color',new T.Float32BufferAttribute(data.c,fade?4:3))
    const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:fade,depthWrite:!fade})
    mat.forceSinglePass=true
    const mesh=new T.Mesh(geom,mat)
    mesh.name=name
    group.add(mesh)
 }
 flush(room,hall,'Crew Kitchen · lantern orchard')
 flush(shade,hall,'Crew Kitchen · glass and dappled light',true)
 flush(staff,people,'Crew Kitchen · midday break')
}
