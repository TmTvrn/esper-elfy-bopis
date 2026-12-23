// The kitchen on the west Loop. Heights are relative to the finished floor.
// A folded leaf recurs at three scales, from the split seed to the soup garnish.
import * as T from 'three'
import {ctx, tau, sin, cos} from '../core/scene-context.mjs'
import {seats} from '../building/fittings.mjs'
import {addScaled,mixPoints} from '../core/points.mjs'

export function crewFeast(){
 const Y=6.08, sides=[-1,1], ink='#231831', navy='#24224a', teal='#0d4955', sea='#19847c', aqua='#7ff4d6',
       brass='#f58d27', gold='#ffc449', silk='#fff0ad', cream='#fff7dd', plum='#562c55',
       ember='#db4924', coral='#ff6148', berry='#ff3570', bark='#7b392b', cherry='#9e3d28',
       jade='#2ea66f', lime='#cbef58', periwinkle='#8185d6'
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
 
 
 // Open-sided polygon tubes for ribs, seams, stems and articulated limbs.
 function rod(a,b,r,A,B=A,R=r,n=5){
    const dir=new T.Vector3(...b).sub(new T.Vector3(...a))
    if(dir.lengthSq()<1e-9)return
    dir.normalize()
    const u=dir.clone().cross(Math.abs(dir.y)>.95?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
    const v=dir.clone().cross(u)
    const edge=i=>u.clone().multiplyScalar(cos(tau*i/n)).addScaledVector(v,sin(tau*i/n)).toArray()
    let p=edge(0)
    for(let i=1;i<=n;i++){
       const q=edge(i)
       quad(addScaled(a,p,r),addScaled(a,q,r),addScaled(b,q,R),addScaled(b,p,R),A,A,B,B,.78+.25*p[1]-.17*p[2]+.14*p[0])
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
    const center=addScaled(mixPoints(a,b,.54),bulge)
    let last=[a,a,a]
    for(const [t,s,f] of [[.31,.76,.78],[.59,1,1],[.82,.62,.55],[1,0,0]]){
       const m=addScaled(mixPoints(a,b,t),bulge,f*.5)
       const next=[addScaled(m,w,-s),t===1?b:mixPoints(addScaled(mixPoints(a,b,t),bulge,f),center,.14),addScaled(m,w,s)]
       for(let j=0;j<2;j++){
          const low=j?B:A,hi=j?C:B
          if(t>.31)tri(last[j],last[j+1],next[j],low,hi,low)
          if(t<1)tri(next[j],last[j+1],next[j+1],low,hi,hi)
       }
       last=next
    }
 }
 // Faceted cut-crystal seed lantern: plum crown, hot-pink belly, luminous lemon-cream core & brass caps.
 function lantern(x,y,z,r,h=r*1.46,peach=false){
    const prof=peach
       ?[[-h,0,cream],[-h*.45,r*.82,'#ffcf62'],[h*.05,r,'#ff7f58'],[h*.62,r*.72,'#e34c6b'],[h,0,'#9d2d63']]
       :[[-h,0,'#fff8a8'],[-h*.44,r*.84,'#ff9645'],[h*.04,r,'#ff3c7b'],[h*.58,r*.72,'#ad286d'],[h,0,'#5d1f5d']]
    turn(x,y,z,prof,7)
    // Brass crown cap & tiny lower finial stud.
    turn(x,y+h*.92,z,[[0,r*.28,bark],[h*.12,r*.22,brass],[h*.18,0,silk]],6)
    gem(x,y-h*1.03,z,r*.14,r*.16,r*.14,brass,gold,cream,5)
    // Cut-diamond lemon-cream core window facing +X toward the dining aisle.
    const t=[x+r*.84,y+.42*h,z],b=[x+r*.66,y-.74*h,z],m=[x+r*1.06,y-.16*h,z]
    for(const s of sides){
       const e=[x+r*.92,y-h*.1,z+s*r*.46]
       const u=[x+r*.88,y+.24*h,z+s*r*.26]
       tri(t,u,m,'#ff7aa2','#ffd86b',cream)
       tri(u,e,m,'#ff9d47','#ffea80',cream)
       tri(m,e,b,cream,'#fff6a0','#ffad3b')
    }
    // Crisp specular crystal glint on the upper facet.
    tri([x+.69*r,y+.66*h,z-.2*r],[x+.96*r,y+.16*h,z-.35*r],[x+.91*r,y+.2*h,z-.46*r],cream)
 }

 // ======================================================================================
 // 1. BACK-WALL INDIGO/COPPER SLAT WALL & MONUMENTAL 3D SPLIT-SEED LANTERN
 // ======================================================================================
 const wall=-52.395, axis=3.02
 // Deep indigo-to-plum wall backing with a warm radial amber sunrise bounce behind the seed.
 for(let i=0;i<16;i++){
    const z0=.18+i*.405, z1=z0+.405
    for(let j=0;j<8;j++){
       const h0=.05+j*.62, h1=h0+.62
       const tint=(z,h)=>{
          const d=Math.hypot((z-axis)*.68,(h-2.85)*.82)
          return d<1.25?'#6a294f':d<2.1?'#45204d':d<3.0?'#2e1c47':'#21173b'
       }
       quad([wall-.065,h0,z0],[wall-.065,h0,z1],[wall-.065,h1,z1],[wall-.065,h1,z0],
          tint(z0,h0),tint(z1,h0),tint(z1,h1),tint(z0,h1))
    }
 }
 // Horizontal copper baseboard & cornice trim across the back wall.
 box(-52.42,.12,3.4,.05,.24,6.44,ink,true)
 box(-52.405,.24,3.4,.04,.045,6.44,brass,true)
 box(-52.405,4.96,3.4,.05,.07,6.44,bark,true)
 // 21 vertical copper-and-plum architectural slats with sunlit amber inner bevels.
 for(let i=0;i<21;i++){
    const z=.28+i*.31
    box(-52.435,2.52,z,.038,4.92,.054,i%2?'#99513c':'#6e3447',true)
    box(-52.412,2.52,z+.018,.013,4.92,.014,i%2?'#ffad5c':'#df7d46',true)
 }
 // Soft radiant sunrise halo behind the suspended pearl cluster.
 out=shade
 for(let i=0;i<14;i++){
    const a=tau*i/14, b=tau*(i+1)/14
    tri([wall+.04,2.88,axis],[wall+.04,2.88+1.52*sin(a),axis+1.35*cos(a)],[wall+.04,2.88+1.52*sin(b),axis+1.35*cos(b)],'#ff884a','#ff3e7a','#ff3e7a',.26)
 }
 out=room
 // Central sculpted golden stem calyx anchoring the split-seed shell and sweeping leaves.
 turn(wall+.22,1.22,axis,[[0,.09,bark],[.18,.22,ember],[.38,.36,brass],[.52,.29,gold],[.62,.14,silk]],8,1.18)
 gem(wall+.44,1.56,axis,.12,.22,.16,ember,gold,cream,6)
 // Two deeply carved honey-orange shell halves curling open around the pearl hollow.
 for(const s of sides){
    const rows=[
       [1.14,.05,.035],[1.56,.46,.28],[2.06,1.06,.48],[2.62,1.38,.55],
       [3.16,1.4,.52],[3.7,1.18,.39],[4.14,.8,.22],[4.48,.41,.028]
    ]
    let lastOuter, lastInner
    const lip=[], outerRib=[], midRib=[]
    const outerCols=['#e05819','#ff9d2e','#fff39c','#ffbe3c','#a63317']
    const innerCols=['#5a1d44','#bd3c26','#ff9836','#ffe27a','#fff5b3']
    for(const [j,[h,u,r]] of rows.entries()){
       const ring=[-1,-.64,.04,.64,1].map((v,i)=>[wall+.08+r*[.16,.56,.96,.58,.12][i],h+(i===2?.06:0),axis+s*(u+v*r)])
       // Concave luminous inner wall tucked toward the pearls.
       const inner=[
          ring[0],
          [wall+.12+r*.42,h-.02,axis+s*(u-.56*r)],
          [wall+.18+r*.22,h-.01,axis+s*(u-.34*r)],
          [wall+.09+r*.12,h,axis+s*(u-.12*r)]
       ]
       lip.push(ring[0])
       midRib.push(ring[2])
       outerRib.push(ring[3])
       if(lastOuter){
          for(let i=0;i<4;i++){
             const a=lastOuter[i],b=lastOuter[i+1],c=ring[i+1],d=ring[i]
             // Alternate chiseled facet brightness for crisp GameCube low-poly diamond relief.
             const k1=(.66+.24*sin(j*.55))*(i===2?1.08:1)
             const k2=(.8+.2*sin(j*.55))*(i===1?1.05:.95)
             tri(a,b,c,outerCols[i],outerCols[i+1],outerCols[i+1],k1)
             tri(c,d,a,outerCols[i+1],outerCols[i],outerCols[i],k2)
          }
          for(let i=0;i<3;i++){
             quad(lastInner[i],lastInner[i+1],inner[i+1],inner[i],innerCols[4-i],innerCols[3-i],innerCols[3-i],innerCols[4-i])
          }
       }
       lastOuter=ring; lastInner=inner
    }
    // Beveled golden inner lip + raised copper meridian ribs curving along each shell half.
    line(lip,.042,'#ff9630',cream,5)
    line(midRib,.03,brass,silk,4)
    line(outerRib,.022,bark,gold,4)
    // Five broad overlapping enamel blue-green leaves fanning wide outward with raised brass midribs.
    const fronds=[
       [1.24,1.72,.21,-.24,.54,.84,'#78e0a8'],
       [1.46,2.42,.30,-.14,.48,.52,'#2fb896'],
       [1.72,3.06,.42,-.26,.46,.42,'#36c49b'],
       [1.58,2.62,.28,.22,.42,.34,'#1c9487'],
       [1.22,2.14,.18,.38,.36,.28,'#68cf86']
    ]
    for(const [i,[h,u,dy,dz,bx,by,midCol]] of fronds.entries()){
       const p=[wall+.1,h,axis+s*.14], q=[wall+.16,h+.84+dz,axis+s*u]
       blade(p,q,[.024,dy,-s*.14],[bx,by,.08*s],teal,midCol,i%2?'#b9f492':aqua)
       line([p,addScaled(mixPoints(p,q,.38),[bx*.85,by*.85,0]),addScaled(mixPoints(p,q,.7),[bx*.8,by*.74,0]),q],.022,brass,silk)
    }
 }
 // Six faceted plum-to-hot-pink suspended pearls with lemon hearts on beaded brass rods.
 for(const [u,h,r,dx] of [[-.22,3.96,.29,.31],[.29,3.56,.38,.37],[-.37,2.98,.43,.41],[.56,2.76,.26,.34],[.12,2.24,.30,.36],[-.23,1.88,.16,.31]]){
    rod([wall+.09,h+r*1.3,axis+u],[wall+.09,4.96,axis+u],.013,brass,gold)
    gem(wall+.09,h+r*1.75,axis+u,.034,.034,.034,bark,brass,silk,5)
    lantern(wall+dx,h,axis+u,r)
 }

 // ======================================================================================
 // 2. HONEY TERRAZZO FLOOR, TEAL/BRASS INLAY GUIDES, SUNBEAMS & LEAF SHADOWS
 // ======================================================================================
 const floor=.026
 for(let i=0;i<13;i++){
    const x=-52.36+i*.9, tone=['#ffd994','#ffe3b0','#fff1cf','#f6cba0'][i%4]
    quad([x,floor,.19],[x+.9,floor,.19],[x+.9,floor,5.89],[x,floor,5.89],'#d29284','#ffc986',tone,'#eab9a0')
 }
 // Subtle restrained terrazzo flecks across the central cream walkway.
 for(let i=0;i<44;i++){
    const fx=-52.0+((i*2.37)%10.2), fz=2.48+((i*1.61)%1.08), fr=.025+.025*(i%3)
    const fc=['#e69b74','#c47f78','#f2b578','#89b8a8'][i%4]
    tri([fx-fr,floor+.001,fz],[fx+fr,floor+.001,fz-.018],[fx,floor+.001,fz+fr*1.2],fc)
 }
 // Slim teal & brass edge inlay strips guiding the eye down the central walkway.
 for(const z of [2.37,3.63]){
    box(-47.48,.027,z,9.71,.003,.032,teal,true)
    box(-47.48,.027,z+.028,9.71,.003,.011,gold,true)
 }
 // Warm golden sun pools + cool dappled violet foliage shadows across the floor.
 out=shade
 for(let i=0;i<6;i++){
    const x=-52.36+i*1.8
    // Warm apricot sunlit floor bands between window mullions.
    quad([x+.34,.029,.22],[x+1.48,.029,.22],[x+3.18,.029,5.72],[x+2.12,.029,5.72],'#ffe096','#fff2b8','#ffd68a','#ffca7a',.14)
    // Cool violet mullion & trellis shadow bars.
    quad([x,.03,.2],[x+.31,.03,.2],[x+2.08,.03,5.77],[x+1.55,.03,5.77],plum,plum,plum,plum,.19)
    // Dappled leaf shadows dancing across the central aisle.
    for(let j=0;j<10;j++){
       const h=.031, z=.52+j*.53, xx=x+.27*z+.34*sin(i*7+j), a=.19*sin(j*4)
       quad([Math.max(-52.4,xx-.41),h,z+a],[xx+.03,h,z-.14],[xx+.5,h,z-a],[xx+.22,h,z+.16],plum,plum,plum,plum,.14)
    }
 }
 // Slanting pale-apricot sunbeams pouring down from the upper-left windows.
 for(const sx of [-50.1,-47.2,-44.4]){
    quad([sx,4.45,.18],[sx+.92,4.45,.18],[sx+1.85,.65,3.25],[sx+.65,.65,2.75],'#fff2b2','#ffe69b','#ffca7e','#ffba70',.085)
 }
 out=room

 // ======================================================================================
 // 3. TALL SUNLIT LEFT WINDOW MULLIONS, LAVENDER SPIRES, CURVING PARK RAIL & TRAIN
 // ======================================================================================
 for(let i=0;i<7;i++){
    const x=-52.29+i*1.53
    // Luminous cerulean-to-aquamarine sky grading down to pale apricot-rose mist.
    quad([x,.1,.022],[x+1.53,.1,.022],[x+1.53,4.69,.022],[x,4.69,.022],'#fce2e8','#fff6c8','#7fdcff','#5cc2f8')
    // Slim dark plum-bronze mullions with sunlit warm-gold inner bevels + upper transom bar.
    box(x,2.44,.126,.064,4.74,.072,'#4d3145',true)
    box(x+.028,2.44,.166,.014,4.73,.014,'#ffc982',true)
    box(x+.765,3.82,.126,1.53,.046,.056,'#4d3145',true)
    box(x+.765,3.80,.156,1.53,.012,.012,'#ffc982',true)
    // Layered spiky faceted lavender/violet alien rock spires outside the window.
    for(let j=0;j<2;j++){
       const xx=x+.24+j*.74, h=1.65+1.62*(.5+.5*sin(i*4.3+j*7.9))
       const tip=[xx-.18,h,.046], l=[Math.max(-52.37,xx-.68),.31,.042], r=[xx+.66,.31,.042], m=[xx+.04,h*.64,.078]
       tri(l,tip,m,'#7c52a1','#e4c6ff','#9a8fe8')
       tri(m,tip,r,'#e38ec2','#fff8f2','#8b62a0')
       tri(l,r,m,'#6e4a96','#7653a4','#a870c4')
       // Secondary sunlit lavender crag shoulder.
       const sTip=[xx+.36,h*.72,.05], sM=[xx+.26,h*.44,.068]
       tri(m,sTip,sM,'#c892df','#fff0ea','#9468b4')
       tri(sM,sTip,r,'#9666b3','#e7b4da','#6f4d91')
    }
    // Graceful elevated curving park rail with sunlit golden deck, mint collars & plum piers.
    const arc=u=>[u,1.78+.46*cos((u+48)*.65),.108]
    const a=arc(x), b=arc(x+1.53)
    rod(a,b,.056,'#643278','#ffbf7a',.056,5)
    line([addScaled(a,[0,.095,0]),addScaled(b,[0,.095,0])],.018,silk)
    gem(...mixPoints(a,b,.5),.066,.064,.044,sea,aqua,cream,5)
    rod(a,[x+.11,.26,.108],.042,'#6f4480')
    // Sunlit tropical garden leaves & pink-coral star-blossoms outside the lower sill.
    for(let j=0;j<4;j++){
       const s=j%2?1:-1
       if(i===0&&s<0)continue
       blade([x,.27,.174],[x+s*(.44+.18*j),.92+.28*j,.184],[.17,.17*-s,.01],[.08,.41,0],teal,j%2?jade:'#8fd944',lime)
    }
    for(let f=0;f<2;f++){
       const fx=x+.36+f*.78, fy=.58+.22*f
       gem(fx,fy,.155,.058,.058,.038,berry,'#ff8ab4',cream,5)
       gem(fx+.07,fy+.06,.155,.038,.038,.028,coral,'#ffad84',silk,5)
    }
 }
 // Miniature sunlit jewel-colored express train gliding along the curving park rail outside!
 {
    const tr=u=>[u,1.94+.46*cos((u+48)*.65),.104]
    for(let c=0;c<2;c++){
       const u0=-45.32+c*.54, u1=u0+.47
       const p0=tr(u0), p1=tr(u1)
       // Cream-and-amber articulated car body with bright turquoise passenger windows.
       quad([p0[0],p0[1]-.05,.095],[p1[0],p1[1]-.05,.095],[p1[0],p1[1]+.18,.095],[p0[0],p0[1]+.18,.095],
          brass,gold,cream,silk)
       quad([p0[0],p0[1]+.18,.095],[p1[0],p1[1]+.18,.095],[p1[0]-.04,p1[1]+.26,.095],[p0[0]+.04,p0[1]+.26,.095],
          c?ember:sea,c?gold:aqua,cream,silk)
       for(let w=0;w<3;w++){
          const wx=u0+.08+w*.13, wy=tr(wx)[1]+.07
          quad([wx,wy-.045,.106],[wx+.09,wy-.045,.106],[wx+.09,wy+.055,.106],[wx,wy+.055,.106],teal,sea,aqua,cream)
       }
    }
    // Glowing golden nose lamp on the leading express car.
    gem(-45.34,tr(-45.34)[1]+.06,.106,.042,.042,.03,brass,gold,cream,5)
 }
 // Rich wooden window sill with sunlit copper reveal.
 box(-46.92,.3,.12,10.75,.13,.12,bark)
 box(-46.92,.37,.165,10.75,.024,.032,brass,true)

 // ======================================================================================
 // 4. OVERHEAD PLANTED LEAF RAFTS, SKYLIGHT COFFERS, CORK BAFFLES & PENDANT BELLS
 // ======================================================================================
 // Handsome warm-wood & brass coffer trim around the two central skylight wells.
 for(const sx of [-49,-44.5]){
    for(const s of sides){
       box(sx+s*1.86,4.91,2.9,.11,.22,2.82,'#9c563a',true)
       box(sx+s*1.80,4.80,2.9,.03,.03,2.66,gold,true)
       box(sx,4.91,2.9+s*1.36,3.82,.22,.11,'#9c563a',true)
       box(sx,4.80,2.9+s*1.30,3.66,.03,.03,gold,true)
    }
 }
 // Planted copper/terracotta leaf rafts, dangling peach lantern-fruits, scalloped cork baffles & jade pendant bells.
 for(const s of sides){
    const z=s<0?.79:5.48
    for(let i=0;i<4;i++){
       const x=-51.2+2.85*i, h=4.05+.1*sin(i)
       // Slim brass suspension cables & curved copper/terracotta arched irrigation trellis ribs.
       for(const a of sides){
          rod([x+a,5.08,z],[x+a,h,z],.017,brass,gold)
          rod([Math.max(-52.39,x+a*1.42),h+.22,z],[x,h,z],.105,bark,brass,.105,6)
          rod([Math.max(-52.39,x+a*1.42),h+.13,z],[x,h-.09,z],.024,brass,silk)
          // Curved outer copper rim ring arcing smoothly along the raft edge.
          const p0=[Math.max(-52.39,x+a*1.35),h+.18,z-s*.22], p1=[x+a*.65,h+.04,z-s*.34], p2=[x,h-.04,z-s*.26]
          line([p0,p1,p2],.024,bark,gold,5)
          // Dense overlapping folded jade, emerald & lime leaf fans curling down gracefully.
          for(let k=0;k<5;k++){
             const t=k*1.32+.48*i, u=x+a*(.22+.58*k/5), v=z+.15*cos(t)
             const droop=k===4?-.82:-.58+.36*sin(7*t)
             blade([u,h+.14,v],[Math.max(-52.39,u+.92*cos(t)),h+droop,v+.68*sin(t)],
                [-.31*sin(t),.13,.31*cos(t)],[0,.54,0],
                k%2?teal:'#185a34',k%2?'#2fb083':'#88c437',k%2?aqua:lime)
          }
       }
       // Paired dangling peach-to-coral faceted lantern-fruits at staggered heights.
       for(const j of [0,1]){
          const u=x+.88-.34*j, v=z-s*.16, y=h-.72-.34*j-.15*sin(i*6.7+s)
          rod([u,h+.04,v],[u,y+.15,v],.012,bark)
          // Tiny emerald calyx leaves capping each peach lantern-fruit.
          for(let c=0;c<3;c++){
             const ca=c*tau/3+.4
             tri([u,y+.16,v],[u+.08*cos(ca),y+.19,v+.08*sin(ca)],[u+.05*cos(ca+1.2),y+.13,v+.05*sin(ca+1.2)],teal,jade,lime)
          }
          lantern(u,y,v,.152-j*.032,( .152-j*.032)*1.42,true)
       }
       // On the right side above the serving queue: faceted teal-jade suspended geometric planter pods!
       if(s>0&&i<3){
          const px=x+1.32, py=3.74+.16*(i%2), pz=5.88
          rod([px,5.08,pz],[px,py+.26,pz],.015,brass)
          turn(px,py,pz,[[-.22,0,ink],[-.16,.32,teal],[.05,.46,sea],[.22,.36,'#54c9b2'],[.26,0,teal]],7)
          for(let k=0;k<4;k++){
             const ka=k*tau/4+.5
             blade([px,py+.18,pz],[px+.32*cos(ka),py-.38-.12*(k%2),pz+.32*sin(ka)],
                [.09*sin(ka),.04,-.09*cos(ka)],[0,.14,0],teal,jade,lime)
          }
       }
       // Dark jade faceted pendant bells over all 8 tables with glowing apricot-to-cream interiors.
       const v=3+s*1.7
       rod([x,5.09,v],[x,3.72,v],.018,bark)
       // Decorative brass top crown collar.
       turn(x,3.70,v,[[0,.12,bark],[.05,.15,brass],[.11,.08,gold],[.14,0,silk]],8)
       // Faceted dark petrol-jade fluted bell body + copper-gold lip bezel.
       turn(x,3.235,v,[
          [-.028,.415,teal],[.004,.432,gold],[.025,.435,brass],[.052,.418,'#103d45'],
          [.32,.34,'#1c585c'],[.48,.27,'#34786b'],[.50,.18,teal]
       ],10)
       // Luminous glowing apricot-to-butter-cream interior reflector & warm bulb.
       turn(x,3.245,v,[[-.195,0,cream],[-.13,.25,silk],[-.02,.34,gold],[0,.405,'#b84d20']],10)
       // Soft warm downward glow cone at the bell mouth.
       out=shade
       for(let g=0;g<8;g++){
          const a=tau*g/8, b=tau*(g+1)/8
          quad([x+.36*cos(a),3.22,v+.36*sin(a)],[x+.36*cos(b),3.22,v+.36*sin(b)],
             [x+.52*cos(b),2.86,v+.52*sin(b)],[x+.52*cos(a),2.86,v+.52*sin(a)],'#ffd678','#ffd678','#ff9c42','#ff9c42',.075)
       }
       out=room
       // Warm scalloped cork acoustic baffle clusters (4 overlapping stepped octagonal cork discs per bay).
       for(const [dx,dh,dz,rad] of [[-.52,-.04,-.08,.39],[-.12,.06,.12,.43],[.30,-.02,-.06,.41],[.68,.04,.10,.36]]){
          const u=x+dx, bz=z-s*.56+dz, by=4.68+dh
          rod([u,5.08,bz],[u,by+.15,bz],.011,brass)
          turn(u,by,bz,[[-.13,0,'#a6583c'],[-.13,rad,'#df814c'],[-.02,rad*1.04,'#f8ab5b'],[.09,rad*1.02,'#ffd082'],[.16,rad*.94,'#934735']],8)
       }
    }
 }

 // ======================================================================================
 // 5. NEAR-RIGHT CHERRY/TEAL BOOTH DIVIDER, RADIANT MARQUETRY & HANGING SATCHEL
 // ======================================================================================
 function emblem(x,h,z,r,rays=false){
    const p=(a,b)=>[x+r*a,h+r*b,z]
    const m=p(0,-.34)
    if(rays){
       for(let k=-3;k<=3;k++){
          const ang=k*.39, c=cos(ang), sn=sin(ang)
          tri(p(sn*.95,.12+c*.85),p(sn*1.48,.18+c*1.42),p(sn*1.48+c*.11,.18+c*1.42-sn*.11),brass,gold,cream)
       }
    }
    // Oversized faceted molten-gold steaming bowl.
    for(const s of sides){
       tri(p(s*1.02,-.02),p(0,-.02),m,brass,'#fff398','#ffbe33')
       tri(p(s*1.02,-.02),m,p(s*.6,-.65),'#ff941f',gold,'#d4521e')
       tri(p(0,-.82),m,p(s*.6,-.65),brass,'#ffd87c','#e5721d')
       // Side steaming golden leaf blades.
       blade(p(.14*s,.14),p(.88*s,1.02),[r*.17,r*-.15*s,0],[0,.07*r,-.005],brass,gold,cream)
    }
    line([p(-1.02,.01),p(1.02,.01)],r*.04,cream)
    line([p(-.38,-.82),p(.38,-.82)],r*.075,brass,gold)
    // Tall central golden leaf flame.
    blade(p(0,.28),p(0,1.52),[r*.23,0,0],[0,0,-.007],brass,gold,cream)
 }
 for(const [z,s] of [[3.57,-1],[2.03,1],[1.92,-1],[.38,1]]){
    const face=z+s*.041
    // Chamfered glowing amber-gold top rail & deep cherry molding.
    box(-41.25,1.40,z,2.115,.046,.094,'#ffb554',true)
    box(-41.25,1.36,z,2.112,.034,.089,'#9f3e24',true)
    // Warm vertical cherry/mahogany timber planks with recessed shadow seams.
    for(let i=0;i<14;i++){
       const x=-42.3+.15*i
       quad([x,0,face],[x+.146,0,face],[x+.146,1.34,face],[x,1.34,face],plum,bark,i%2?'#c9542b':'#9c3c27','#7a3028')
       quad([x+.146,0,face],[x+.15,0,face],[x+.15,1.34,face],[x+.146,1.34,face],ink,ink,plum,plum)
    }
    // Brass horizontal wainscot & frieze trim strips.
    for(const y of [.18,.93,1.325])box(-41.25,y,face+s*.007,2.078,.018,.016,gold,true)
    const v=face+s*.013
    // Radiant inlaid semicircular teal-and-copper sunburst marquetry panels with golden steaming bowl.
    for(const x of [-41.72,-40.76]){
       const u=[x,1.03,v], arc=[]
       for(let i=0;i<=12;i++){
          const a=tau*i/24
          arc.push([x+.455*cos(a),.94+.375*sin(a),v])
          if(i){
             const warm=i===3||i===4||i===6||i===7||i===9||i===10
             const c1=warm?(i===6||i===7?'#d95f2a':'#a83f25'):'#0e565e'
             const c2=warm?(i===6||i===7?'#ff983c':'#f27b32'):'#083846'
             tri(u,arc[i-1],arc[i],warm?'#8f3422':teal,c1,c2)
          }
       }
       tri(u,arc[0],arc[12],teal,'#07323f','#0d505c')
       // Raised chamfered brass arch molding + pumpkin piping line.
       line(arc,.014,brass,cream,5)
       line([arc[0],arc[12]],.012,brass,gold,4)
       emblem(x,1.085,v+s*.011,.155,false)
    }
 }
 // Practical curved brass J-hook & plump personal canvas/leather satchel hanging cleanly on the divider.
 for(const [x,z] of [[-42.135,3.48],[-41.05,2.12]]){
    const dir=z>3?-1:1
    const wallZ=z-dir*.054
    // Circular chamfered brass wall escutcheon plate & sculpted J-hook.
    turn(x,1.275,wallZ,[[0,.042,bark],[.015,.046,brass],[.02,.034,gold]],8)
    line([[x,1.275,wallZ],[x,1.265,z+dir*.022],[x,1.23,z+dir*.036],[x,1.268,z+dir*.046]],.016,brass,cream,5)
    gem(x,1.276,z+dir*.048,.026,.026,.024,brass,gold,cream,6)
    // Contact shadow of satchel against the cherry divider.
    out=shade
    quad([x-.115,.87,wallZ+dir*.004],[x+.115,.87,wallZ+dir*.004],[x+.125,1.11,wallZ+dir*.004],[x-.125,1.11,wallZ+dir*.004],ink,ink,plum,plum,.35)
    out=room
    // Twin taut leather straps looping over the hook down to brass side D-ring buckles.
    line([[x-.092,1.055,z],[x-.018,1.258,z+dir*.028],[x+.018,1.258,z+dir*.028],[x+.095,1.055,z]],.013,'#5c212e','#a84d35',5)
    for(const sx of [-.095,.095])gem(x+sx,1.052,z,.021,.025,.022,bark,gold,silk,5)
    // Plump faceted cream-canvas & warm-tan leather satchel body.
    turn(x,.895,z,[
       [0,0,bark],[.015,.108,'#9c4a2e'],[.065,.128,'#c87242'],
       [.165,.126,'#efc18e'],[.205,.105,cream],[.215,0,silk]
    ],8,.42)
    // Folded cream canvas front flap with stitched tan piping & small front brass clasp pocket.
    const fz=z+dir*.054
    quad([x-.092,.965,fz],[x+.092,.965,fz],[x+.106,1.088,fz],[x-.106,1.088,fz],'#f5d2a4','#f5d2a4',cream,cream)
    line([[x-.092,.965,fz+dir*.003],[x+.092,.965,fz+dir*.003]],.006,bark,brass,4)
    box(x,.948,fz+dir*.007,.044,.056,.016,bark,true)
    box(x,.955,fz+dir*.015,.026,.024,.008,gold,true)
    // Coral-orange three-leaf emblem inlaid on the satchel flap.
    const ez=fz+dir*.008
    blade([x,.99,ez],[x,1.078,ez],[.021,0,0],[0,0,dir*.008],bark,coral,gold)
    for(const sx of sides)blade([x,.995,ez],[x+sx*.052,1.052,ez],[.015,-.012*sx,0],[0,0,dir*.007],bark,ember,coral)
 }

 // ======================================================================================
 // 6. CHAIRS, TABLES, SPROUT LAMPS, TABLE PROPS & FOREGROUND LEFT TRAY FEAST
 // ======================================================================================
 // Stamped seed recesses, curved orange grab rails, dark teal padded seat caps & copper foot ferrules.
 for(const q of seats){
    if(q.area!=='CAFE')continue
    const {x,z,s}=q, back=z+s*.22
    shadow(x,.033,z,.49,.41,.59)
    for(const dx of [-.18,.18])for(const dz of [-.17,.17]){
       box(x+dx,.055,z+dz,.052,.09,.052,brass,true)
       box(x+dx,.098,z+dz,.056,.016,.056,gold,true)
       shadow(x+dx,.035,z+dz,.09,.074,.88)
    }
    // Subtle dark forest-teal beveled padded seat cap.
    box(x,.472,z,.48,.024,.45,teal,true)
    // Curved pumpkin-orange grab rail with warm rounded end-caps.
    rod([x-.252,.966,back],[x+.252,.966,back],.049,'#f25e14','#ffbe46',.049,7)
    for(const sx of sides)gem(x+sx*.254,.966,back,.049,.049,.049,ember,brass,gold,5)
    // Three recessed leaf/seed cutouts on both faces of the pistachio chair back.
    for(const a of sides){
       const v=back+a*.043
       for(let k=-1;k<=1;k++){
          const b=.76-.046*Math.abs(k)
          quad([x+k*.046,b,v],[x+k*.062-.024,b+.041,v],[x+k*.084,b+.096,v],[x+k*.062+.024,b+.041,v],brass,bark,'#521e28',bark)
       }
    }
 }
 function steam(x,h,z,s=1){
    const path=Array.from({length:10},(_,i)=>[x+s*.028*sin(i*1.18),h+s*.036*i,z+s*.013*sin(i*1.9)])
    const keep=out;out=shade
    for(let i=1;i<path.length;i++){
       const a=path[i-1], b=path[i], w=s*(.014+.003*sin(i))
       quad(a,b,addScaled(b,[w,0,.007]),addScaled(a,[w,0,.007]),cream,cream,cream,cream,.68-.068*i)
    }
    out=keep
 }
 function soup(x,h,z,r,tallShoots=true){
    // Faceted ivory ceramic bowl filled with bright pumpkin-orange broth.
    turn(x,h,z,[
       [0,r*.54,plum],[r*.11,r*.61,brass],[r*.46,r*.92,'#f7c58c'],
       [r*.84,r,cream],[r*.86,r*.89,silk],[r*.77,r*.85,'#eb7d12'],[r*.77,0,'#ffd224']
    ],12)
    // Ring of glossy ruby seed pearls floating on the golden broth.
    for(let k=0;k<9;k++){
       const t=tau*k/9
       gem(x+r*.47*cos(t),h+r*.8,z+r*.43*sin(t),r*.115,r*.105,r*.11,'#960d36',berry,cream,4)
    }
    // Two exuberant curling spiral jade-lime shoots rising out of the broth.
    if(tallShoots)for(const s of sides){
       const pts=Array.from({length:12},(_,i)=>[
          x+r*.13*cos(i*.58+s*.4),
          h+r*(.83+i*.056+.155*sin(i*.62)),
          z+s*r*(.10+i*.036+.125*cos(i*.62))
       ])
       line(pts,r*.045,sea,lime,4)
       gem(...pts[pts.length-1],r*.055,r*.055,r*.055,jade,lime,cream,4)
    }
    steam(x,h+.13,z,.85)
 }
 // Tall faceted cold turquoise glass tumbler with creamy foam/frost rim.
 function tumbler(x,h,z,r){
    shadow(x,h+.001,z,r*1.65,r*1.55)
    turn(x,h,z,[
       [0,r*.7,teal],[.018,r*.75,aqua],[1.98*r,r*.98,'#0fa3c4'],
       [2.16*r,r,cream],[2.24*r,r*.99,silk],[2.24*r,.86*r,cream],[2.06*r,.85*r,'#66e3d8'],[2.06*r,0,aqua]
    ],9)
    // Geometric faceted crystal diamond panes around the glass exterior.
    for(let i=0;i<9;i++){
       const p=(a,b)=>[x+r*(.76+.13*b)*cos(a*tau/9),h+r*b,z+r*(.76+.13*b)*sin(a*tau/9)]
       tri(p(i,.28),p(i+1,.28),p(i+.5,1.46),aqua,'#24c4e0','#067f96')
       tri(p(i,1.46),p(i+1,1.46),p(i+.5,.28),'#88f7ec','#13a0bd','#0a5d72')
    }
 }
 // Steaming ceramic mug (periwinkle/cobalt or teal) with side loop handle.
 function ceramicMug(x,h,z,r,c1='#4f56a8',c2=periwinkle){
    shadow(x,h+.001,z,r*1.5,r*1.4)
    turn(x,h,z,[[0,r*.82,ink],[.02,r*.88,c1],[1.65*r,r,c2],[1.75*r,r*.98,cream],[1.75*r,r*.84,silk],[1.5*r,r*.82,bark],[1.5*r,0,'#c96f32']],9)
    line([[x+r*.92,h+r*1.35,z],[x+r*1.38,h+r*1.2,z],[x+r*1.36,h+r*.52,z],[x+r*.88,h+r*.42,z]],r*.14,c1,c2,4)
    steam(x,h+r*1.75,z,.55)
 }
 const table=.764
 for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    const x=-51.2+i*2.85, z=1.3+j*3.4
    shadow(x,.033,z,1.16,.84,.64)
    // Beveled honey timber tabletop planks with subtle plank grain variation.
    for(let k=0;k<5;k++){
       const v=z-.397+k*.159
       quad([x-.697,table,v],[x+.697,table,v],[x+.697,table,v+.157],[x-.697,table,v+.157],
          '#de7633','#ffa448','#ffd578',k%2?'#ffbe5c':'#f49438')
    }
    box(x,.714,z,1.412,.03,.812,'#ba5222',true)
    // Tabletop sprout lamp in a faceted terracotta pot.
    shadow(x,.768,z,.29,.235)
    turn(x,.765,z,[[0,.09,bark],[.14,.128,ember],[.158,.13,brass],[.164,.112,gold],[.16,0,'#4f2724']],8)
    for(let k=0;k<5;k++){
       const a=k*tau/5+i*.8
       blade([x,.95,z],[x+.165*cos(a),1.19+.04*sin(a),z+.162*sin(a)],[.052*sin(a),0,-.052*cos(a)],[0,.07,0],sea,'#98dc46',lime)
    }
    lantern(x,1.165,z,.056,.082,true)
    // Individual table stories: steaming mugs, lunch bowls, folded visor, lidded lunch tin.
    if(i===2&&j===0){ // Waving violet alien's table: steaming periwinkle mug + bowl.
       ceramicMug(x-.32,.766,z+.08,.066)
       soup(x+.34,.766,z-.10,.118)
    }else if(i===1&&j===0){ // Distant saffron & sea-glass companions sharing lunch!
       soup(x-.35,.766,z-.10,.124)
       soup(x+.30,.766,z+.12,.114)
       ceramicMug(x+.38,.766,z-.22,.062,teal,sea)
    }else if((i+j)%2===0&&!(i===3&&j===1)){
       ceramicMug(x-.3,.766,z+.1,.064,teal,aqua)
    }
    if(i===2&&j===1){ // Colleague's folded teal-and-orange staff work visor on the near-right table.
       shadow(x+.36,.769,z,.31,.23)
       gem(x+.34,.803,z+.085,.162,.028,.185,teal,sea,aqua)
       turn(x+.34,.787,z,[[0,.162,teal],[.067,.172,ember],[.095,.17,brass],[.128,.135,sea],[.168,0,teal]],9,.89)
       gem(x+.458,.892,z+.095,.038,.034,.02,brass,gold,cream,5)
    }
    if(i===0&&j===1){ // Lidded teal-and-coral lunch tin with brass clasp.
       box(x-.38,.839,z,.386,.136,.27,teal)
       box(x-.38,.919,z,.4,.04,.289,'#fa8760')
       box(x-.38,.9,z+.15,.064,.066,.02,gold,true)
    }
 }
 // HERO FOREGROUND LEFT TRAY FEAST (nearest left table, facing the open seat by the aisle).
 {
    const tx=-43.067, tz=1.45, base=.801
    shadow(tx,.767,tz,.34,.30,.52)
    box(tx,.783,tz,.566,.032,.494,teal,true)
    for(const s of sides){
       box(tx+s*.274,.805,tz,.02,.032,.494,sea,true)
       box(tx,.805,tz+s*.238,.548,.032,.02,sea,true)
    }
    // 1. Ivory pumpkin broth bowl with tall curling jade shoots & ruby seed pearls on a dark saucer.
    disc(tx-.094,base,tz-.026,.132,.132,ink,12)
    soup(tx-.094,base+.003,tz-.026,.121,true)
    // 2. Tall cold faceted turquoise glass tumbler with creamy foam rim.
    tumbler(tx-.192,base,tz+.145,.065)
    // 3. Two-layer folded coral napkin with gleaming brass short spoon resting diagonally across it.
    box(tx+.182,.809,tz+.107,.158,.014,.206,'#e34234',true)
    box(tx+.178,.819,tz+.101,.146,.012,.188,'#ff5e42',true)
    rod([tx+.146,.834,tz+.184],[tx+.196,.836,tz+.062],.009,brass,silk,.007,6)
    gem(tx+.199,.836,tz+.045,.026,.012,.037,bark,gold,cream,7)
    // 4. Scalloped fluted pink-and-apricot dish filled with glossy faceted rose-pink fruit spheres.
    turn(tx+.188,base,tz-.108,[[0,.042,bark],[.054,.07,brass],[.063,.074,silk],[.06,0,'#e03e5c']],10)
    for(let k=0;k<8;k++){
       const a=tau*k/8
       tri([tx+.188+.062*cos(a),base+.056,tz-.108+.062*sin(a)],
           [tx+.188+.076*cos(a+.32),base+.072,tz-.108+.076*sin(a+.32)],
           [tx+.188+.062*cos(a+.64),base+.056,tz-.108+.062*sin(a+.64)],'#f27457','#ffb37c',cream)
    }
    for(let i=0;i<6;i++){
       const a=i*tau/5, rad=i<5?.034:0, dy=i<5?.863:.878
       gem(tx+.188+rad*cos(a),dy,tz-.108+rad*sin(a),.027,.027,.028,berry,'#ff6ea8',cream,5)
    }
    // 5. Toasted golden pinwheel roll with vivid purple spiral layers on a gold-rimmed dark saucer.
    const roll=[tx+.053,.88,tz+.145]
    disc(roll[0],base,roll[2],.098,.094,ink,12)
    disc(roll[0],base+.002,roll[2],.091,.087,gold,12)
    disc(roll[0],base+.004,roll[2],.084,.08,ink,12)
    gem(...roll,.086,.078,.073,'#943742','#f06e28',gold,10)
    // Sliced front face of the pinwheel roll facing the entering worker.
    const cut=(a,r)=>addScaled(roll,[.058-.37*r*sin(a),r*cos(a),r*sin(a)])
    for(let i=0;i<14;i++)tri(cut(0,0),cut(i*tau/14,.073),cut((i+1)*tau/14,.073),brass,silk,brass)
    line(Array.from({length:28},(_,i)=>addScaled(cut(i*.56,i*.00255),[.007,0,0])),.0074,'#6e2178','#c9469a',4)
 }

 // ======================================================================================
 // 7. RIGHT SERVING LINE: FREE MEALS FASCIA, SOUP/HOT/GREENS BOARDS, HOOD, FOOD & BACK BAR
 // ======================================================================================
 // Counter pass deck & sunlit gold nosing.
 box(-45.39,1.57,7.059,9.96,.069,.175,teal,true)
 box(-45.39,1.605,6.969,9.96,.024,.028,gold,true)
 // Unified ink-blue enamel fascia flanking the unobstructed FREE MEALS kit sign (-47.1..-43.7).
 box(-48.75,1.28,7.055,3.3,.54,.024,navy,true)
 box(-42.05,1.28,7.055,3.3,.54,.024,navy,true)
 // Brass top & bottom fascia moldings spanning the entire serving counter.
 box(-45.39,1.525,7.035,9.96,.026,.024,brass,true)
 box(-45.39,1.035,7.035,9.96,.026,.024,brass,true)
 // Radiant golden sprouting-bowl-with-sunburst emblem beside FREE MEALS (in the empty right margin).
 emblem(-44.04,1.25,7.042,.125,true)
 // Copper & teal overhead hood with recessed warm apricot under-hood glow strip.
 box(-45.39,2.89,7.71,10.07,.135,1.35,teal,true)
 box(-45.39,2.831,7.018,10.07,.044,.062,brass,true)
 box(-45.39,2.796,7.048,10.07,.026,.038,silk,true)
 // Double brass tray slide rails on teal-and-brass brackets along the queue side.
 for(const z of [6.64,6.795]){
    rod([-50.43,1.061,z],[-40.37,1.061,z],.025,brass,silk,.025,7)
    for(let k=0;k<9;k++){
       const x=-50.39+1.24*k
       rod([x,.984,z],[x,1.084,z],.033,teal,brass)
       gem(x,1.09,z,.034,.022,.034,brass,gold,silk,6)
    }
 }
 // Four suspended station menu boards (SOUP, HOT, GREENS, BAKES) with 3D color-coded icons,
 // fluted brass heat lamps, angled glass sneeze guards & tidy back-bar kitchen shelves.
 for(let i=0;i<4;i++){
    const x=-49.2+i*2.5
    // Wider beveled brass & dark-teal surround leaves the centered 1.5m kit text 100% clear
    // while giving crisp side margins for 3D color-coded food icons!
    box(x,2.406,7.488,1.98,.54,.048,brass,true)
    box(x,2.41,7.460,1.91,.48,.012,navy,true)
    // 3D sculpted color-coded food icons on the board side margins (z = 7.445).
    const iz=7.445
    if(i===0){ // SOUP: golden steaming bowl on the left margin.
       emblem(x-.78,2.40,iz,.085,false)
    }else if(i===1){ // HOT: vermilion steaming pot with three golden steam curls on left margin.
       for(const s of sides){
          tri([x-.78+s*.09,2.37,iz],[x-.78,2.37,iz],[x-.78+s*.055,2.30,iz],ember,coral,brass)
          tri([x-.78,2.37,iz],[x-.78,2.29,iz],[x-.78+s*.055,2.30,iz],coral,ember,bark)
       }
       for(let k=-1;k<=1;k++)line([[x-.78+k*.036,2.40,iz],[x-.78+k*.036+.015,2.46,iz],[x-.78+k*.036-.012,2.52,iz]],.011,gold,cream,4)
    }else if(i===2){ // GREENS: bright lime & emerald twin folded leaves flanking BOTH margins!
       for(const s of sides){
          const gx=x+s*.80
          blade([gx,2.32,iz],[gx-.055,2.52,iz],[.032,.015,0],[0,0,-.012],teal,jade,lime)
          blade([gx,2.32,iz],[gx+.065,2.48,iz],[.028,-.014,0],[0,0,-.012],sea,'#74cf40',lime)
       }
    }else{ // BAKES: golden swirl roll icon on left margin.
       disc(x-.78,2.40,iz,.085,.085,gold,10)
       disc(x-.78,2.40,iz-.005,.052,.052,plum,8)
    }
    // Copper suspension rods & fluted brass pendant heat lamps.
    for(const s of sides){
       const u=x+s*.82
       rod([u,2.67,7.484],[u,2.897,7.484],.017,bark,brass)
       const a=x+s*.94
       rod([a,2.85,7.198],[a,2.36,7.198],.019,brass,gold)
       turn(a,2.275,7.198,[[-.068,0,cream],[-.04,.20,silk],[-.004,.225,gold],[.082,.092,'#ffbe3b'],[.148,.055,'#9c381c']],10)
    }
    // Clear angled glass sneeze guard with subtle aqua tint & specular diagonal glints.
    const v=6.937
    out=shade
    quad([x-1.2,1.628,v],[x+1.17,1.628,v],[x+1.17,1.948,v],[x-1.2,1.948,v],aqua,aqua,cream,cream,.08)
    for(const dx of [-1.14,-.92,.38]){
       const u=x+dx
       quad([u,1.63,v],[u+.062,1.63,v],[u+.212,1.945,v],[u+.16,1.945,v],cream,cream,cream,cream,.29)
    }
    out=room
    rod([x-1.22,1.61,v],[x-1.22,1.96,v],.014,brass,gold)
    gem(x-1.22,1.965,v,.024,.024,.024,brass,gold,cream,5)
    rod([x-1.22,1.955,v],[x+1.23,1.955,v],.01,silk)
    // Back-bar kitchen shelves, cubbies, stacked cream crockery, herb jars & hanging copper pans.
    for(let j=0;j<3;j++){
       const h=1.888+.287*j
       box(x,h,8.51,2.462,.042,.545,bark)
       box(x,h,8.22,2.462,.018,.026,brass,true)
       if(j===2)box(x,h-.03,8.32,2.2,.016,.024,silk,true)
       box(x-1.184,h+.138,8.48,.082,.279,.545,'#5a3544')
       for(let k=0;k<4;k++){
          const u=x-.827+k*.56
          if((k+j)%3===0){
             box(u,h+.126,8.44,.32,.198,.345,[sea,bark,'#df6743'][j])
             box(u,h+.14,8.26,.12,.06,.02,gold,true)
          }else{
             turn(u,h+.021,8.497,[[0,.132,teal],[.085,.18,cream],[.092,.135,bark],[.154,.175,silk],[.158,0,cream]],8)
          }
       }
    }
    // Hanging copper saucepans on a back brass pot rail.
    rod([x-1.1,2.72,8.14],[x+1.1,2.72,8.14],.014,brass,gold)
    for(const dx of [-.52,.44]){
       rod([x+dx,2.72,8.14],[x+dx,2.58,8.14],.009,gold)
       turn(x+dx,2.46,8.14,[[0,.12,bark],[.04,.135,ember],[.11,.13,brass],[.12,0,gold]],8,.38)
    }
 }
 // Three gleaming golden-yellow pumpkin soup kettles with fitted lids, brass side handles, ladles & steam.
 for(let i=0;i<3;i++){
    const x=-50.08+i*.553, z=7.16
    turn(x,1.613,z,[
       [0,.148,bark],[.03,.188,brass],[.248,.205,gold],
       [.262,.218,silk],[.272,.222,'#cf5d17'],[.328,.125,gold],[.344,0,cream]
    ],10)
    // Domed lid knob + paired brass side loop handles.
    gem(x,1.98,z,.058,.052,.06,bark,gold,cream,6)
    for(const s of sides)line([[x+s*.19,1.82,z],[x+s*.255,1.80,z],[x+s*.245,1.72,z],[x+s*.19,1.72,z]],.013,bark,gold,4)
    // Protruding soup ladle handle with curved hook.
    line([[x+.14,1.87,z],[x+.27,2.04,z],[x+.31,2.03,z]],.018,brass,cream,5)
    steam(x-.11,1.955,z,1.4)
 }
 // Plant-grown food wells:
 //   0..1 HOT (vermilion pans: golden saffron curls + crisp purple dumplings)
 //   2..4 GREENS (emerald bins visible right beside cloche server: ruffled greens, fuchsia starfruit, orange blossoms)
 //   5..7 Continuation bins down the counter.
 const wells=[
    [-47.24,.56,'saffron',ember],
    [-46.60,.56,'dumpling',ember],
    [-45.22,.46,'greens',sea],
    [-44.72,.46,'starfruit',sea],
    [-44.22,.46,'blossoms',sea],
    [-43.18,.54,'greens',sea],
    [-42.31,.54,'blossoms',sea],
    [-41.52,.54,'dumpling',ember]
 ]
 for(const [x,w,kind,panCol] of wells){
    box(x,1.647,7.204,w,.088,.412,panCol,true)
    box(x,1.687,7.199,w+.018,.019,.426,silk,true)
    for(let i=0;i<12;i++){
       const u=x-w*.36+(i%4)*(w*.24)+.012*cos(i), v=7.062+.118*Math.floor(i/4)
       const h=1.734+.046*(i%3===0)+.024*sin(i*1.47)
       if(kind==='greens'){
          for(const s of sides)blade([u,1.694,v],[u+.094*s,h+.145,v+.068],[.022,-.042,.088],[.014,.068,0],teal,'#66cc28',lime)
       }else if(kind==='starfruit'){
          // Vivid fuchsia 5-pointed starfruit slices with creamy-lemon star cores.
          const ring=(k,r)=>[u+r*cos(k*tau/10),h+r*sin(k*tau/10),v+.34*r*sin(k*tau/10)]
          for(let k=0;k<10;k++)quad(ring(k,.025),ring(k,k%2?.046:.094),ring(k+1,k%2?.094:.046),ring(k+1,.025),
             '#d11867','#ff5ea2',cream,'#d11867')
       }else if(kind==='saffron'){
          // Coiled golden saffron curls!
          const ring=(k,r)=>[u+r*cos(k*tau/12),h+r*sin(k*tau/12),v+.34*r*sin(k*tau/12)]
          for(let k=0;k<12;k++)quad(ring(k,.024),ring(k,k%2?.055:.088),ring(k+1,k%2?.088:.055),ring(k+1,.024),
             ember,gold,silk,ember)
       }else if(kind==='dumpling'){
          // Plump pleated amethyst-to-lavender dumplings with cream highlight crests!
          gem(u,h,v,.076,.068,.082,plum,'#ab49de','#ff94d6',6)
          line([[u-.052,h+.04,v],[u,h+.065,v-.01],[u+.052,h+.04,v]],.011,cream,silk,4)
       }else{
          // Orange blossom & tangerine petal clusters!
          gem(u,h,v,.068,.062,.072,ember,'#ff8c32','#ffdd78',5)
          for(const s of sides)blade([u,h,v],[u+.075*s,h+.085,v-.035],[.02,-.02,.04],[0,.03,0],ember,coral,gold)
       }
    }
    if(kind==='saffron'||kind==='dumpling')steam(x,1.84,7.12,1.25)
 }
 // Clean cream tray stacks: far end (-50.13) AND near-right counter edge (-43.78, visible right margin).
 for(let j=0;j<7;j++){
    box(-50.129,1.615+.031*j,7.639,.49,.023,.37,j%2?cream:silk,true)
 }
 for(let j=0;j<11;j++){
    const h=1.615+.029*j
    box(-43.78,h,7.11,.41,.02,.34,j%2?cream:'#f5e2ba',true)
    box(-43.78,h-.011,7.11,.39,.005,.32,bark,true)
 }

 // ======================================================================================
 // 8. EXPRESSIVE ALIEN COOKS & DINERS (staff batch -> peopleFeast1)
 // ======================================================================================
 out=staff
 function face(x,h,z,yaw,r,squint=false){
    const f=(u,y,d)=>[x+r*(d*cos(yaw)-u*sin(yaw)),h+r*y,z+r*(d*sin(yaw)+u*cos(yaw))]
    for(const s of sides){
       gem(...f(.435*s,.024,.81),r*.198,r*(squint?.16:.262),r*.198,ink,ink,'#522444',6)
       gem(...f(.435*s,.082,.995),r*.082,r*.084,r*.082,gold,silk,cream,5)
    }
    line([f(-.22,-.24,.918),f(-.04,-.335,.938),f(.11,-.325,.942),f(.235,-.208,.9)],r*.046,ink)
 }
 function badge(p){
    gem(...p,.044,.048,.048,bark,gold,cream,5)
    gem(...addScaled(p,[.034,0,0]),.02,.024,.02,sea,aqua,cream,4)
 }
 // Seated left-row aliens:
 //  1. Violet leaf-fin alien waving cheerfully over a steaming mug (-45.85, 0.56).
 //  2. Golden saffron conical-crested diner chatting across lunch (-48.0, 0.56).
 for(const [x,z,wave] of [[-45.85,.56,true],[-48,.56,false]]){
    const chair=seats.find(q=>q.area==='CAFE'&&Math.hypot(q.x-x,q.z-z)<.01)
    if(chair)chair.occupied=true
    const skin=wave?['#733396','#c463d4','#ffd0f2']:['#bc4f14','#ffa622','#fff590']
    for(const s of sides){
       const a=x+.129*s
       line([[a,.56,z],[a,.56,z+.414],[a,.113,z+.458]],.074,teal)
       gem(a,.107,z+.491,.093,.09,.156,ink,teal,sea)
    }
    turn(x,.474,z,[[0,.151,ink],[.093,.222,sea],[.372,.198,teal],[.46,.246,sea],[.498,.16,aqua]],8,.803)
    // Pointed saffron/amber uniform shoulder mantle with gold piping & uniform patch.
    turn(x,.885,z,[[0,.284,brass],[.045,.264,ember],[.148,.165,gold],[.195,.166,'#bd391f']],9,.867)
    if(wave){
       // Dramatic folded teal-and-gold triangular front capelet tip!
       tri([x+.26,.90,z-.06],[x+.26,.90,z+.14],[x+.29,.64,z+.04],teal,sea,gold)
    }
    badge([x+.238,.964,z+.048])
    const hx=x-(wave?-.02:.065), hz=z+.075, head=wave?1.225:1.17
    if(wave){
       // Two long sweeping jade/lime leaf fins curving back from the crown + two swept lavender cheek fins!
       for(const s of sides)blade([hx+.03*s,head+.17,hz-.04],[hx-.14+.19*s,head+.53-.10*s,hz-.62],
          [.105,0,.034],[0,.27,0],sea,'#72c92d',lime)
       for(const s of sides)blade([hx+.09*s,head+.12,hz-.039],[hx+.27*s-.13,head-.11,hz-.45],
          [0,.13,0],[.12*s,.11,0],plum,skin[1],skin[2])
    }else{
       // Golden conical hood/crest plates for the saffron colleague.
       for(let i=0;i<3;i++)gem(hx-.18+.157*i,head+.212,hz-.03,.075,.192-.045*i,.128,ember,brass,silk,5,-.24)
    }
    gem(hx,head,hz,.298,.252,.284,...skin,10,.083)
    face(hx,head,hz,wave?.91:2.06,.295)
    for(const s of sides){
       const greeting=wave&&s===1
       const a=[x+s*.196,.878,z+.051], b=[x+s*.291,.832,z+.288],
         c=greeting?[x+.368,1.14,z+.445]:[x+s*.249,.92,z+.499]
       rod(a,b,.093,teal,sea,.079);gem(...b,.067,.066,.071,skin[0],skin[1])
       rod(b,c,.062,...skin.slice(0,2),.042)
       gem(...mixPoints(b,c,.83),.058,.058,.06,brass,gold,silk,5)
       gem(...c,.062,.082,.085,...skin,6)
       // Four expressive spread waving fingers in greeting!
       if(greeting)for(let k=-1.5;k<=1.5;k+=1){
          const d=addScaled(c,[k*.018,.138-.024*Math.abs(k),k*.046])
          rod(addScaled(c,[0,.02,.022*k]),d,.022,skin[1],skin[2],.017)
          gem(...d,.018,.02,.018,...skin,4)
       }
    }
 }
 // Distant seated colleagues leaning toward each other over lunch (sea-glass & sunset-plume aliens).
 for(const z of [2.04,5.44]){
    const x=-48.7
    turn(x,.889,z,[[0,.348,teal],[.041,.358,brass],[.178,.20,z<3?sea:ember]],9,.78)
    for(let i=0;i<3;i++)blade([x,1.33,z],[x-.2+i*.15,1.55+i*.06,z+.14],[.074,.014,.02],[0,.12,.03],teal,z<3?aqua:brass,z<3?lime:silk)
    if(z<3){
       // Sea-glass rounded head & cheerful tilted posture facing their saffron friend across the table.
       gem(x,1.18,z,.245,.235,.23,'#2a8f88','#79d9c8','#d4fff2',9)
    }
    badge([x+.301,.954,z-.033])
    face(x,1.18,z,-.887,.245,true)
 }
 // Right-queue shift workers:
 //  Near (-45.3, 5.95): turquoise crystalline fin-crested worker eagerly reaching for the server's bowl!
 //  Far (-47.9, 5.95): coral/plum worker waiting down the line.
 for(const [x,near] of [[-45.3,true],[-47.9,false]]){
    const z=5.95
    // Vibrant orange/copper mantle collar over dark teal work tunic.
    turn(x,1.227,z,[[0,.412,teal],[.052,.412,near?brass:sea],[.172,.236,near?ember:aqua],[.21,.24,gold]],9,.8)
    if(near){
       // Faceted crystalline turquoise-to-sky-blue head + 5 swept-back translucent aqua fin crests!
       gem(x,1.575,z,.298,.256,.282,'#198ea8','#5ce0eb','#d4ffff',10,.06)
       for(let k=0;k<4;k++)for(const s of sides){
          blade([x+.11*s,1.62+.04*k,z-.04],[x+s*(.27-.04*k),1.52+.16*k,z-.58+.04*k],
             [.062,.092,.012],[.08*s,.112,0],teal,'#45e2eb','#d4fff8')
       }
       // Central swept crown fin crest!
       blade([x,1.76,z-.02],[x-.02,1.98,z-.54],[.025,.085,0],[0,.14,0],sea,aqua,cream)
    }else{
       for(let k=0;k<3;k++)for(const s of sides){
          blade([x+.124*s,1.65,z-.047],[x+s*(.25-.036*k),1.543+.185*k,z-.526+.041*k],
             [.058,.09,.01],[.073*s,.108,0],plum,'#fe7b47',silk)
       }
    }
    face(x,1.572,z,1.071,.296)
    badge([x+.342,1.284,z-.073])
    for(const s of sides){
       const a=[x+.242*s,1.17,z+.055], b=[x+.31*s,1.169,z+.36],
             c=[x+.162*s-.11,near?1.49:1.28,z+.68]
       rod(a,b,.103,teal,sea,.08);gem(...b,.084,.08,.086,teal,sea)
       rod(b,c,.075,sea,aqua,.042)
       gem(...mixPoints(b,c,.77),.064,.063,.065,ember,brass,silk)
       gem(...c,.072,.058,.08,sea,aqua,cream)
    }
 }
 // HERO COOK 1: Buttery-enamel Cloche-Head Dinner Server leaning gently over the pass (-45.15, 7.32).
 {
    const x=-45.15, z=7.318
    // Three telescoping layered buttery-enamel chest bowls with glowing amber seam rings & persimmon leaf stamps.
    for(let i=0;i<3;i++){
       const y=1.608+i*.132, r=.31-i*.022, v=z-i*.054
       turn(x,y,v,[
          [0,r,bark],[.022,r*1.048,brass],[.082,r*.85,'#ffd485'],
          [.106,r*.63,cream],[.11,r*.5,'#ff5e1f'],[.142,r*.535,'#ffa044']
       ],12,.795,-.18)
       // Glowing amber chest stud + persimmon leaf stamp motif.
       gem(x,y+.112,v-.14,.044,.046,.04,ember,gold,cream,6)
       for(const a of [-.66,.13,.91]){
          const p=[x+r*sin(a),y+.026-r*sin(a)*.18,v-r*.818*cos(a)]
          tri(p,addScaled(p,[.028,.052,0]),addScaled(p,[-.028,.056,0]),ember,coral,gold)
       }
    }
    // Wide domed buttery-enamel cloche lid head with segmented seams, copper brim, broad happy smile & arched handle.
    const u=x-.02, h=2.032, v=z-.195
    turn(u,h,v,[
       [0,0,ember],[0,.334,gold],[.024,.358,bark],[.052,.352,brass],
       [.078,.338,silk],[.198,.268,cream],[.272,.128,'#ffe898'],[.284,0,brass]
    ],14,.92,-.225)
    const hood=(a,b)=>[u+.342*sin(a),h+b-.076*sin(a),v-.314*cos(a)]
    // Vertical cloche panel ribs & warm decorative rivets.
    for(const a of [-.92,-.32,.32,.92]){
       line([hood(a,.055),hood(a,.19),hood(a*.5,.26)],.01,bark,brass,4)
       gem(...hood(a,.062),.018,.018,.018,ember,gold,cream,4)
    }
    // Broad friendly curved dark smiling slot!
    const smile=[-.42,-.16,.14,.42,.68,.92].map((a,i)=>hood(a,.102+.0095*(i-2.5)**2))
    line(smile,.022,ink,ink,5)
    // Arched brass cloche lid handle on top.
    line([[u-.085,h+.262,v],[u-.082,h+.348,v],[u+.014,h+.376,v],[u+.075,h+.312,v],[u+.056,h+.255,v]],.027,bark,gold,6)
    // Articulated copper ball-and-socket shoulders & elbows, segmented forearms & 3-fingered hands.
    for(const s of sides){
       const a=[x+s*.278,1.98,z], b=[x+s*.535,1.68,z-.115],
             c=s<0?[x-.435,1.56,6.78]:[x+.645,1.91,6.91]
       for(const p of [a,b]){
          gem(...p,.098,.094,.098,bark,brass,silk,7)
          gem(...addScaled(p,[.022,0,-.072]),.054,.053,.054,plum,ember,gold,5)
       }
       rod(a,b,.069,gold,cream,.051,6);rod(b,c,.052,brass,silk,.078,6)
       gem(...c,.098,.06,.07,bark,brass,silk)
       for(let k=-1;k<=1;k++)rod(addScaled(c,[0,0,k*.04]),addScaled(c,[.132,.048,k*.052-.036]),.022,'#ffd172',cream)
    }
    // Steaming ivory broth bowl offered gently right out over the pass!
    soup(-45.505,1.595,6.77,.158,true)
 }
 // HERO COOK 2: Round basalt Kettle Sen whisking in a russet bowl further down the counter (-48.62, 7.38).
 {
    const x=-48.62, z=7.381
    // Olive-moss leafy wrap & apron over Kettle Sen's rounded torso.
    turn(x,1.599,z,[[0,.415,'#254438'],[.125,.41,'#6f8e36'],[.32,.325,'#a6bc48'],[.39,.195,teal]],9)
    blade([x-.23,1.96,z-.12],[x+.32,1.62,z-.3],[.11,.075,0],[0,0,-.34],teal,'#86af40',lime)
    blade([x+.22,1.94,z-.12],[x-.26,1.64,z-.28],[.09,-.06,0],[0,0,-.3],teal,'#66963a','#b7d95c')
    // Smooth faceted warm-basalt pebble head with tiny glossy eyes & warm amber glints.
    gem(x,2.10,z,.362,.232,.278,'#463542','#756665','#cbb79f',11,.085)
    for(const s of sides){
       gem(x+s*.148+.04,2.10,z-.242,.054,.058,.045,ink,plum,bark,6)
       gem(x+s*.148+.04,2.107,z-.274,.025,.026,.024,brass,silk,cream,5)
       const elbow=[x+.435*s,1.76,z-.18], hand=s>0?[x+.135,1.712,z-.526]:[x-.115,1.97,z-.462]
       rod([x+s*.235,1.875,z],elbow,.108,teal,'#789033',.084)
       rod(elbow,hand,.041,bark,'#cb8959',.054)
       gem(...hand,.061,.063,.068,bark,'#e09352',silk,5)
    }
    // Gentle serene smile on Kettle Sen's basalt face.
    line([[x-.055,2.01,z-.262],[x+.03,1.995,z-.268],[x+.11,2.01,z-.262]],.012,ink)
    // Russet ceramic mixing bowl with golden broth/batter + wire balloon whisk caught mid-turn.
    turn(x+.078,1.685,z-.48,[[0,.094,plum],[.072,.15,bark],[.136,.168,'#d47638'],[.148,.138,gold],[.148,0,'#f29f30']],10)
    steam(x+.078,1.85,z-.48,.95)
    rod([x-.158,2.06,z-.45],[x-.045,1.915,z-.492],.023,bark,gold,.018,5)
    for(const s of [-1,0,1])line([[x-.045,1.915,z-.492],[x+s*.06,1.85,z-.492],[x+.072,1.805,z-.474]],.007,silk,cream,4)
 }

 // ======================================================================================
 // 9. SERVERY SEED-POD CHANDELIER: faceted pod, orbiting fruit lanterns, brass ring, four cables
 // ======================================================================================
 {
    const cx=-46.4, cz=5.55, cy=3.72
    // Four taut cables to ceiling hooks, joined by a brass hoop that carries the satellites.
    const hoop=Array.from({length:13},(_,i)=>[cx+.98*cos(tau*i/12),cy+.5,cz+.98*sin(tau*i/12)])
    line(hoop,.02,brass,gold,4)
    for(let i=0;i<4;i++){
       const a=tau*(i+.5)/4, p=[cx+.98*cos(a),cy+.5,cz+.98*sin(a)]
       rod(p,[cx+.3*cos(a),5.08,cz+.3*sin(a)],.014,brass,gold)
       gem(cx+.3*cos(a),5.04,cz+.3*sin(a),.05,.035,.05,bark,brass,silk,5)
    }
    // Central cut-crystal pod with a crown and finial, hung on a short stem.
    rod([cx,cy+.62,cz],[cx,5.08,cz],.02,brass,gold)
    lantern(cx,cy,cz,.46,.62)
    // Six satellite fruit lanterns on curved arms, alternating peach and hot-pink, with leaf tassels.
    for(let i=0;i<6;i++){
       const a=tau*i/6, x=cx+.98*cos(a), z=cz+.98*sin(a), h=cy-.22-.1*(i%2)
       line([[cx,cy+.26,cz],[cx+.5*cos(a),cy+.5,cz+.5*sin(a)],[x,cy+.5,z],[x,h+.3,z]],.014,brass,silk,4)
       lantern(x,h,z,.17,.25,i%2===0)
       blade([x,h+.4,z],[x+.3*cos(a),h+.02,z+.3*sin(a)],[.02,.05,.02],[0,-.04,0],teal,i%2?'#66cc28':jade,lime)
    }
    // Hanging jewelled drops under the pod.
    for(let i=0;i<5;i++){
       const a=tau*i/5, x=cx+.22*cos(a), z=cz+.22*sin(a)
       rod([x,cy-.62,z],[x,cy-.9-.12*(i%2),z],.008,brass,gold)
       gem(x,cy-1.0-.12*(i%2),z,.06,.08,.06,berry,'#ff8c32',silk,5)
    }
    shadow(cx,.02,cz,.8,.8,.14)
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
