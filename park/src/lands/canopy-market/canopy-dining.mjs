// The orchard mezzanine. Plan space, with local heights measured from the dining carpet.
import * as T from 'three'
import m10BaseUrl from '../../../assets/materials/canopy-dining/m10-compass-mosaic-base-512.webp?inline'
import m10RoughUrl from '../../../assets/materials/canopy-dining/m10-compass-mosaic-roughness-256.webp?inline'
import m10FieldUrl from '../../../assets/materials/canopy-dining/m10-jade-field-256.webp?inline'
import {ctx,sin,cos} from '../../core/scene-context.mjs'
import {addScaled,mixPoints} from '../../core/points.mjs'
import {requestRedraw} from '../../core/redraw.mjs'
import {tau} from '../../core/math.mjs'
import {seats} from '../../building/fittings/shared.mjs'

export function buildCanopyDining(){
 const Y=ctx.D.levels['1']+.08, both=[-1,1]
 const plum='#401c42',berry='#c41c52',ruby='#d91b4c',coral='#ff6650',pink='#ff51a2',rose='#ff92cf',gold='#ffc158',
       sun='#fff49a',amber='#ffaa33',honey='#ed7f27',bronze='#9c421f',bark='#592433',grape='#281832',ink='#140f29',
       aqua='#68ffe6',teal='#146257',jade='#118f81',emerald='#18a87b',deep='#163549',lime='#d7f541',
       milk='#fff6d9',cream='#ffe8bd',mint='#88e694',lilac='#be8ade'
 const make=()=>({p:[],c:[]}), deck=make(),roof=make(),cast=make(),glaze=make(),chairMesh=make(),chairSites=[],colors=new Map()
 let dst=deck
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i,tau*i/n))
 
 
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
       const section=seq(n,(_,t)=>addScaled(p,u.clone().multiplyScalar(cos(t)).addScaledVector(w,sin(t)).toArray(),r[i]??r))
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
 // Soft vertical/cross halo card in the translucent glaze batch (zero draw-call cost).
 function halo(p,r,c,k,n=7){
    const old=dst;dst=glaze
    for(const [ux,uz] of [[0,1],[1,0]]){
       for(let j=0;j<n;j++){
          const a0=tau*j/n,a1=tau*(j+1)/n
          vertex(p,c,k)
          vertex([p[0]+r*ux*cos(a0),p[1]+r*sin(a0),p[2]+r*uz*cos(a0)],c,0)
          vertex([p[0]+r*ux*cos(a1),p[1]+r*sin(a1),p[2]+r*uz*cos(a1)],c,0)
       }
    }
    dst=old
 }
 function blade(a,b,w,curve,A,B,C){
    let prev=[a,a,a]
    for(const t of [.31,.62,.83,1]){
       const f=t===1?0:sin(t*3.142),m=mixPoints(a,b,t),p=addScaled(m,curve,.52*f)
       const row=[addScaled(p,w,-f),addScaled(m,curve,f),addScaled(p,w,f)]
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
       const w=[.6*s*cos(t),-sin(t),.8*cos(t)],tip=addScaled(v,w,-r*(.5-i*.015))
       const a=mixPoints(prev,v,.7)
       quad(prev,v,addScaled(tip,[0,.038,0]),addScaled(a,w,-r*.18),'#528331',lime,sun,'#83bc20')
       tri(prev,v,addScaled(a,w,r*.19),teal,'#94c525',lime)
       prev=v
    }
 }
 function flower(p,r,t){
    for(let j=0;j<5;j++){
       const a=t+tau*j/5,b=addScaled(p,ray(a,r,.16*r))
       const v=addScaled(p,ray(a+.51,r*.66,.29*r)),m=addScaled(p,ray(a-.38,r*.71,.21*r))
       tri(p,v,b,berry,pink,milk);tri(p,b,m,coral,'#ffd5e4','#fd3896')
    }
    gem(p,r*.27,r*.41,honey,gold,sun,1,5)
 }
 function chandelier(x,y,z,r){
    // Sweeping outer fluted propeller petals curling back around a glowing crystal cluster.
    const shape=[[.08,-.04,.135,0],[.33,.038,.235,.24],[.65,.092,.29,.43],[.92,.018,.265,.66],
                 [1.03,-.124,.21,.87],[.98,-.232,.146,1.04],[.88,-.282,.068,1.16],[.83,-.248,.01,1.19]]
    const stripes=['#690c3c','#ba0e43','#f3395c','#ff765e','#ff9a32','#ffec59','#fffeae']
    for(let i=0;i<9;i++){
       let row
       const angle=i*tau/9
       for(const [j,[d,h,w,twist]] of shape.entries()){
          const a=angle+twist
          const next=stripes.map((_,k)=>{
             const u=k/3-1,t=a+w*u/Math.max(.4,d)
             return [x+r*d*cos(t),y+r*(h-u*w*.45+.026*sin(i*3+j*.63)+.028*cos(k*2+j*.52)),z+r*d*sin(t)]
          })
          if(row)for(let k=0;k<6;k++){
             const A=stripes[k],B=stripes[k+1],s=1.06+.13*cos(i*9+j+k)-.3*Math.abs(3.5-j)/4
             tri(row[k],row[k+1],next[k],A,B,A,s);tri(next[k],row[k+1],next[k+1],A,B,B,s+.13)
          }
          row=next
       }
    }
    const p=[x,y,z]
    // Inner 6-petal luminous rosette cradling the turquoise chandelier crystal core.
    for(let i=0;i<6;i++){
       const a=i*tau/6+.31
       blade(addScaled(p,ray(a,.09*r,-.04*r)),addScaled(p,ray(a+.28,.56*r,-.14*r)),ray(a+1.57,.16*r,.03*r),[0,-.11*r,0],coral,amber,sun)
    }
    // Faceted central turquoise briolette crystal + golden calyx prongs + 4 orbiting aqua shards.
    turn(p,[[-.56*r,0,milk],[-.42*r,.135*r,'#c8ffff'],[-.27*r,.18*r,aqua],[-.11*r,.128*r,'#05d7cd'],
            [.02*r,.155*r,teal],[.08*r,.245*r,gold],[.12*r,.16*r,bronze]],10)
    for(let i=0;i<6;i++){
       const a=i*tau/6
       stem([addScaled(p,ray(a,.12*r,.05*r)),addScaled(p,ray(a,.18*r,-.08*r)),addScaled(p,ray(a,.14*r,-.22*r))],[.018,.014,.009],bronze,sun,4)
    }
    for(let i=0;i<4;i++){
       const a=i*tau/4+.42,q=addScaled(p,ray(a,.25*r,-.35*r-.04*r*sin(i*2)))
       stem([addScaled(p,ray(a,.14*r,-.04*r)),q],.01,gold,sun,3)
       gem(q,.052*r,.115*r,teal,aqua,'#d8ffff',1,6)
    }
    halo(addScaled(p,[0,-.34*r,0]),.46*r,aqua,.28,8)
    halo(addScaled(p,[0,-.28*r,0]),.52*r,sun,.15,8)
    // 18 staggered sweeping golden filaments tipped with glowing apricot pearls.
    for(let i=0;i<18;i++){
       const a=tau*i/18,b=(d,h)=>addScaled(p,ray(a,d*r,h*r)),q=b(.34+.046*sin(i*13),-.56+.11*sin(i*2.38))
       stem([b(.09,-.05),b(.23,-.13),b(.31,-.23),q],[.025,.015,.012,.008],honey,sun,4)
       gem(q,.046,.058,honey,sun,milk)
       if(i%3===0){
          gem(b(.31,-.23),.034,.042,coral,sun)
          halo(q,.13,sun,.22,5)
       }
    }
 }
 // Overlapping peacock fans and pale jade skylight ribs under the 4 m roof datum.
 dst=roof
 for(let i=0;i<12;i++){
    const x=-13.45+i*33.9/12,w=33.9/12
    for(let k=0;k<5;k++){
       const z=.08+1.468*k
       quad([x,3.892,z],[x+w,3.892,z],[x+w,3.892,z+1.468],[x,3.892,z+1.468],deep,'#437e97','#a4f6eb','#297e81')
       quad([x,3.88,z],[x+w,3.88,z],[x+w,3.88,z+.075],[x,3.88,z+.075],teal)
    }
    stem([[x,3.82,.15],[x,3.82,7.38]],.074,deep,aqua,5)
 }
 // Carved botanical trunk pillars along the south facade with gilded buttress veins and copper collars.
 for(const x of [-10.5,-6,6,10.5,15,19.5]){
    dst=deck
    const near=x<0, p=[x,0,.15]
    turn(p,[[0,.734,grape],[.22,.72,plum],[1,.56,'#862e42'],[1.7,.515,plum],[2.49,.69,bark],[3.55,.92,plum],[3.9,.944,bark]],near?10:8,.64)
    // Gilded vertical bark buttress ribs sweeping up the foreground right piers.
    if(near){
       for(const o of [-.52,0,.48]){
          stem([[x+o,.18,.68],[x+o*1.04,1.25,.66],[x+o*.95,2.45,.72],[x+o*1.12,3.55,.86]],[.052,.044,.048,.038],bronze,gold,4)
       }
    }
    // Broad sculpted bark ribs wrapping the stepped portal jambs at x = ±6.
    if(Math.abs(x)===6){
       let last
       for(const [h,r,z] of [[.06,1.01,.93],[.82,.954,.94],[1.5,1.15,1.032],[2.29,1.12,.968],[3.06,.92,.91],[3.65,1.15,.674]]){
          const ribs=seq(13,i=>[x+(i/6-1)*r-.054*cos(i+h),h,z+.092*(i%2)+.074*sin(i*.26)])
          if(last)for(let i=0;i<12;i++){
             const A=i%2?plum:'#7f3543',B=i%2?(x<0&&i%4===1?bronze:'#90404b'):bark
             quad(last[i],last[i+1],ribs[i+1],ribs[i],A,B,B,A,.79+.19*cos(i*7+h))
          }
          last=ribs
       }
       for(const h of [1.24,2.61]){
          stem([[-1,.47],[-1.07,.935],[-.68,1.19],[.36,1.215],[1.04,1.127],[1.09,.48]].map(([u,v])=>[x+u,h+.061*u,v]),.088,bronze,gold,6)
          for(let k=0;k<8;k++){
             const q=[x-.833+.23*k,h+.064,1.097]
             blade(q,addScaled(q,[.284*sin(k),.219+.077*sin(x+k),.193]),[.122,.018,-.016],[0,.143,.104],teal,emerald,lime)
             if(k%2===1){
                const top=addScaled(q,[.152*cos(k),.31+.107*cos(x+k),.15])
                stem([q,top],.017,teal,lime,3)
                flower(top,.14,k)
             }
          }
          curl([x+.825,h+.064,1.033],1,.27)
       }
       if(x===-6)curl([-6.85,2.22,.92],-1,.28)
    }
    for(const h of [.21,1.18,2.56]){
       const r=h<1?.8:h<2?.68:.82
       turn([x,h,.15],[[-.09,r-.09,bronze],[-.05,r,gold],[.058,r,bronze],[.075,r+.019,sun],[.103,r-.16,honey]],near?12:8,.65)
       if(h<1||Math.abs(x)===6)continue
       const count=near?7:5
       for(let j=0;j<count;j++){
          const a=.1+(2.9/(count-1))*j,b=[x+.87*r*cos(a),h+.07,.15+.59*r*sin(a)]
          blade(b,addScaled(b,[.36*cos(a),.27+.24*sin(2*j),.24*sin(a)]),[.1,0,.044],[0,.26,.14],teal,'#69b438',lime)
          if(j%2){
             const c=addScaled(b,ray(a,.15,.25+.075*sin(x+j)))
             stem([b,c],.021,teal,lime,4);flower(c,.17,a+x)
          }
       }
       curl([x-.56,h+.06,.37],-1,.315)
    }
    if(x===-10.5)curl([-9.55,2.62,.82],1,.32)
    dst=roof
    for(let j=0;j<4;j++){
       const s=j%2?1:-1,k=x>18&&s>0?.74:1+(j<2?1.33:0)
       stem([[x+s*.31,1.7,.38],[x+s*.5,2.54,.46],[x+s*.77,3.16,.81],[x+s*k,3.64,1.6],[x+s*k,3.79,3.6]],
         [.13,.31,.286,.19,.06],bark,'#ef8138',near?7:5)
    }
 }
 // Muscular branch reaching from the first stepped pier to the hero overhead blossom chandelier.
 stem([[-6.32,2.43,.53],[-6.72,3.23,.85],[-7.52,3.55,1.26],[-8.43,3.635,2.13],[-8.73,3.53,2.92],[-8.73,3.22,2.92]],
      [.29,.37,.33,.26,.29,.24],bark,honey,9)
 // Secondary golden highlight vine winding along the hero branch.
 stem([[-6.52,2.85,.72],[-7.45,3.44,1.18],[-8.38,3.54,2.04],[-8.73,3.42,2.82]],[.06,.055,.048,.038],bronze,gold,5)
 chandelier(-8.73,3.32,2.92,1.69)
 // Sculptural folded emerald-jade canopy fan leaves (higher density near camera, trimmed far away).
 for(let i=0;i<10;i++){
    const x=-12.18+i*3.31, near=i<6, leaves=near?4:3
    for(let m=0;m<4;m++){
       const z=.67+m*1.99
       const a=i*1.61+m*2.66,p=[x,3.8,z]
       for(let j=0;j<leaves;j++){
          const t=a+(tau/leaves)*j
          const q=addScaled(p,ray(t,1.68+.36*cos(j*7+i),-.38-.285*sin(i+3*j+m)))
          q[2]=Math.min(7.42,Math.max(.38,q[2]))
          q[0]=Math.min(20.4,Math.max(-13.35,q[0]))
          blade(p,q,ray(t+1.57,.63,.066),[.07,-.276,.03],j%2?'#1c5678':deep,j%3?emerald:'#238f86',j%3?'#78d4a8':'#e2d476')
          if(j===1&&i<7){
             const b=addScaled(mixPoints(p,q,.7),[0,-.04,0]),c=addScaled(b,[0,-.6-.14*cos(x),0])
             stem([b,c],.012,honey,gold,3)
             gem(c,.086,.176,berry,pink,'#ffbdfd')
             gem(addScaled(c,[0,-.14,0]),.035,.04,pink,milk)
          }
       }
    }
 }
 // Foreground framing emerald canopy fans and clustered luminous magenta-rose crystal seed drops.
 for(const [bx,by,bz,tx,ty,tz] of [
    [-11.8,3.85,6.9,-10.2,3.18,5.4],[-10.6,3.85,7.2,-8.9,3.26,5.8],
    [-11.6,3.85,1.1,-9.9,3.15,2.2],[-9.2,3.85,.6,-7.7,3.22,1.9]
 ]){
    blade([bx,by,bz],[tx,ty,tz],[.38,.06,.34],[.08,-.22,.05],deep,emerald,lime)
 }
 for(const [cx,cy,cz,s] of [
    [-9.8,3.28,1.55,1.15],[-9.15,3.04,1.22,.95],[-8.55,3.18,1.08,1.05],[-7.55,3.36,1.25,1.0],
    [-10.1,3.12,6.28,.95],[-8.65,2.98,6.55,.88],[-6.6,3.18,6.35,.82]
 ]){
    stem([[cx,3.84,cz],[cx,cy+.16*s,cz]],.011,bronze,gold,3)
    gem([cx,cy,cz],.09*s,.19*s,ruby,rose,'#ffe6ff',1,6)
    gem([cx,cy-.15*s,cz],.036*s,.045*s,pink,milk,milk,1,5)
    halo([cx,cy,cz],.24*s,rose,.24,6)
 }
 // High overhead botanical arch framing the distant east exit (clear above headroom).
 stem([[20.25,2.55,.55],[20.25,3.35,1.5],[20.25,3.72,3.75],[20.25,3.35,6.0],[20.25,2.55,6.95]],[.16,.14,.12,.14,.16],plum,gold,6)
 // Soft sunlit exit glow plane strictly within DIN east boundary.
 dst=glaze
 for(let j=0;j<8;j++){
    const a0=tau*j/8,a1=tau*(j+1)/8
    vertex([20.32,2.05,3.75],aqua,.18)
    vertex([20.32,2.05+1.65*sin(a0),3.75+1.85*cos(a0)],sun,0)
    vertex([20.32,2.05+1.65*sin(a1),3.75+1.85*cos(a1)],sun,0)
 }
 // Subtle angled peach-gold sunlight shafts slanting down through the canopy skylight.
 dst=glaze
 for(const [sx,sz,w,a] of [[-9.6,5.2,.68,.085],[-7.9,4.1,.78,.095],[-5.8,3.5,.72,.08],[-2.6,3.8,.66,.065]]){
    const top=[sx-.45,3.82,sz+.55],bot=[sx+.95,.05,sz-.95]
    quad(addScaled(top,[-w,0,0]),addScaled(top,[w,0,0]),addScaled(bot,[w*1.15,0,0]),addScaled(bot,[-w*1.15,0,0]),sun,sun,amber,amber,a)
    quad(addScaled(top,[-w*1.7,0,0]),addScaled(top,[-w,0,0]),addScaled(bot,[-w*1.15,0,0]),addScaled(bot,[-w*1.85,0,0]),sun,sun,amber,amber,0)
    quad(addScaled(top,[w,0,0]),addScaled(top,[w*1.7,0,0]),addScaled(bot,[w*1.85,0,0]),addScaled(bot,[w*1.15,0,0]),sun,sun,amber,amber,0)
 }
 dst=roof
 function bell(x,z,y,near=true){
    const p=[x,y,z], n=near?8:6
    stem([p,[x,3.89,z]],.022,bronze,sun,near?5:4)
    turn(p,[[.03,.216,honey],[.185,.096,gold],[.22,.082,bronze],[.265,0,sun]],n)
    if(near)for(let j=0;j<4;j++){
       const a=tau*j/4+.4
       tri(addScaled(p,[0,.19,0]),addScaled(p,ray(a,.16,.07)),addScaled(p,ray(a+.55,.16,.07)),bronze,gold,bronze)
    }
    for(let j=0;j<n;j++){
       const a=tau*j/n,hw=Math.PI/n,b=(t,r,h)=>addScaled(p,ray(a+t,r,h))
       const m=b(0,.256,-.242),l=b(-hw,.314,-.322),r=b(hw,.314,-.322),tip=b(0,.378,-.39)
       tri(b(-hw,.134,.1),b(hw,.134,.1),m,bronze,honey,sun)
       tri(b(-hw,.134,.1),m,l,honey,sun,'#ff9234');tri(b(hw,.134,.1),m,r,bronze,sun,gold)
       tri(l,m,tip,gold,sun,milk);tri(m,r,tip,sun,honey,sun)
    }
    gem(addScaled(p,[0,-.356,0]),.196,.192,amber,milk,sun,1,n)
    if(near)halo(addScaled(p,[0,-.36,0]),.46,amber,.21,6)
 }
 // Quiet plain jade tesserae companion floor (M10F #158) with existing aisle-vs-bay vertex shading beneath the flush clockwork & compass medallions.
 const jadeFloor={p:[],c:[],uv:[]}
 {
    const fpt=(x,z,c,k)=>{
       if(!colors.has(c))colors.set(c,new T.Color(c))
       const v=colors.get(c)
       jadeFloor.p.push(x,Y+.004,-z)
       jadeFloor.c.push(v.r*k,v.g*k,v.b*k)
       jadeFloor.uv.push(x/1.12,z/1.12)
    }
    for(let i=0;i<54;i++){
       const x=-13.45+i*.626, x1=x+.626
       for(let j=0;j<12;j++){
          const z=.1+j*.61, z1=z+.61, f=sin(7*i+2*j), bay=j<3||j>8
          const c0=bay?'#8fa4b4':'#c6d8db', c1=bay?'#9bb0be':'#d0e0e2', c2=bay?'#8296a8':'#bccfd4'
          const k1=(bay?.90:.92)+.08*f, k2=(bay?.92:.94)-.07*f
          fpt(x,z,c0,k1);fpt(x1,z,c1,k1);fpt(x1,z1,c2,k1)
          fpt(x,z,c0,k2);fpt(x1,z1,c2,k2);fpt(x,z1,c1,k2)
       }
    }
 }
 dst=deck
 // Ornate brass balcony railing, potted blossoms, curved copper aisle borders, and dappled sunlight pools.
 function planter(x,z,s,near=true){
    bevel(x,z,.52,.17,.045,[[.01,.92,bronze,gold],[.24,1,plum,bark],[.29,1.04,bronze,gold],[.31,.94,deep,teal]])
    const n=near?6:4
    for(let k=0;k<n;k++){
       const q=[x-.38+(k/(n-1))*.76,.31,z]
       blade(q,addScaled(q,[.18*sin(k*2.1),.28+.12*cos(k*1.7),.18*s+.08*cos(k)]),[.09,.015,.03],[0,.14,.05*s],teal,emerald,lime)
       if(k%2===0){
          const top=addScaled(q,[.07*cos(k),.34+.11*sin(k*1.9),.11*s])
          stem([q,top],.013,teal,lime,3)
          flower(top,.125,k*1.3)
       }
    }
 }
 for(let i=0;i<9;i++){
    const x=-11.3+3.7*i, near=i<5
    for(const s of both){
       const border=u=>[x+u,.006,3.75+s*(1.16+.112*cos(1.698*u))]
       for(let j=-3;j<3;j++){
          const a=border(j*.61667),b=border((j+1)*.61667)
          quad(a,b,addScaled(b,[0,0,.038]),addScaled(a,[0,0,.038]),honey,gold,bronze,bronze)
       }
       const z=3.75+s*2.05
       glow([x,.008,z],2.08,1.61,'#ffac60',.48)
       glow([x,.009,z],1.63,1.085,ink,.9)
       // Short ornate brass-and-glass guards behind individual bays keep cross aisles open.
       const v=3.75+s*3.56
       for(const t of both){
          stem([[x+t*.96,.012,v],[x+t*.96,1.05,v]],.044,bronze,gold,near?6:4)
          turn([x+t*.96,.012,v],[[0,.076,bronze],[.05,.064,gold],[.08,.046,bronze]],6)
          gem([x+t*.96,1.08,v],.068,.115,jade,aqua,milk,1,5)
          stem([[x,.11,v],[x+t*.14,.64,v],[x+t*.48,.94,v],[x+t*.96,1.0,v]],.025,bronze,gold,4)
          if(near)stem([[x+t*.5,.11,v],[x+t*.5,1.0,v]],.018,bronze,sun,4)
       }
       stem([[x-1.06,1.022,v],[x+1.06,1.022,v]],.048,bronze,sun,near?6:4)
       stem([[x-.98,.11,v],[x+.98,.11,v]],.028,bronze,gold,4)
       dst=glaze
       quad([x-.98,.12,v],[x+.98,.12,v],[x+.98,1.0,v],[x-.98,1.0,v],jade,deep,aqua,deep,.16)
       dst=deck
    }
    // Low potted botanical blossoms nestled along the south rail & select north bay corners (atrium views stay open).
    if([0,1,2,3,5,7].includes(i))planter(x,.38,1,near)
    if([1,3,5].includes(i))planter(x-.35,7.14,-1,near)
    if(i===0)continue
    glow([x-.55,.007,3.71],1.45,1.52,'#ffa264',.35)
    dst=glaze
    const dapples=near?18:9
    for(let j=0;j<dapples;j++){
       const z=2.45+2.6*(j/dapples),u=x-.97+.34*(z-3.7)+.52*sin(23*j+i*.87)
       const p=[u,.011,z]
       quad(p,addScaled(p,[.31,0,.048]),addScaled(p,[.42,0,.22]),addScaled(p,[.12,0,.17]),gold,sun,'#ff9f4d',coral,.24+.34*(1+cos(j*8))*.5)
    }
    dst=deck
 }
 // A common polar coordinate frame for the brass index ring, ruby pivots, gears, and mint sweep hands in both clocks.
 function dial(x,y,z,r,wall){
    const P=(u,v,h)=>wall?[x+u*r,y+v*r,z-h]:[x+v*r,y+h,z-u*.95]
    const pos=(u,v,s,a,h)=>P(u+s*cos(a),v+s*sin(a),h)
    const arc=wall?Math.PI:tau
    function band(u,v,r1,r2,h,n,A,B,a0=0,end=tau){
       for(let i=0;i<n;i++){
          const t=a0+i*end/n,b=t+end/n
          quad(pos(u,v,r1,t,h),pos(u,v,r1,b,h),pos(u,v,r2,b,h),pos(u,v,r2,t,h),A,A,B,B,dst===glaze?.14:.88+.18*sin(i*2.05))
       }
    }
    function gear(u,v,R,n,h,rubyHub=true){
       const p=(a,q)=>pos(u,v,q*R,a,h)
       if(!wall)band(u,v,R*.58,R*.96,h-.0006,n,ink,grape)
       band(u,v,R*.66,R*.92,h,n,bronze,gold)
       band(u,v,R*.84,R*.92,h+.0003,n,gold,sun)
       for(let i=0;i<n;i++){
          const a=tau*i/n
          quad(p(a,.91),p(a+2.6/n,.91),p(a+2.2/n,1.07),p(a+.2/n,1.07),honey,gold,sun,gold)
          if(i%3===0)quad(p(a,.15),p(a+.46,.15),p(a+.12,.69),p(a,.69),bronze,honey,gold,sun)
       }
       band(u,v,0,R*.23,h+.001,10,rubyHub?ruby:jade,rubyHub?pink:aqua)
       band(u,v,0,R*.1,h+.0013,8,rubyHub?pink:aqua,milk)
       band(u,v,R*.23,R*.31,h+.001,10,bronze,sun)
    }
    if(wall){
       for(let j=0;j<9;j++){
          const a=j*arc/8,p=(q,t)=>pos(0,0,q,a+t,.02)
          quad(p(.14,0),p(.14,.22),p(.84,.038),p(.84,-.008),bronze,gold,sun,honey)
          // Faceted luminous diamond lozenge hour markers along the teal enamel arc.
          const m=p(.925,0)
          tri(m,p(.785,0),p(.925,-.052),milk,sun,gold)
          tri(m,p(.785,0),p(.925,.052),gold,sun,honey)
          tri(m,p(1.005,0),p(.925,-.052),milk,sun,gold)
          tri(m,p(1.005,0),p(.925,.052),gold,sun,honey)
       }
       gear(.41,.27,.27,18,.035,true);gear(-.16,.51,.315,18,.039,true)
    }else{
       // Recessed warm golden-amber pit illusion (strictly flush with floor y <= 0.018!).
       band(0,0,.52,.97,0,42,'#2a1d32','#111a2d')
       band(0,0,0,.52,.0004,32,'#a85622','#2a1d32')
       for(let j=0;j<12;j++){
          const a=j*tau/12
          tri(pos(0,0,0,0,.0008),pos(0,0,.92,a,.0008),pos(0,0,.92,a+.14,.0008),amber,bronze,'#261b30')
       }
       gear(-.33,-.17,.45,22,.0022,true)
       gear(.37,.22,.33,16,.0042,true)
       gear(-.23,.52,.22,12,.0056,false)
       gear(.44,-.36,.19,12,.0034,true)
    }
    for(const [a,b,A,B] of [[.825,.852,sun,honey],[.852,.968,plum,teal],[.968,1.038,gold,bronze],[1.038,1.055,sun,honey]])
       band(0,0,a,b,wall?.009:.0075,44,A,B,0,arc)
    for(let i=0;i<24;i++){
       const a=i*arc/24
       band(0,0,.983,1.015,wall?.014:.0095,1,gold,sun,a,.028)
       if(!wall)band(0,0,.991,1.008,.0105,1,milk,sun,a+.005,.018)
    }
    // Iconic tapered mint-turquoise & gold clock hand sweeping across the dial.
    const h=wall?.074:.011,angle=wall?.45:.78
    const q=(t,s)=>P(t*cos(angle)-s*sin(angle),t*sin(angle)+s*cos(angle),h)
    for(const s of both){
       quad(q(-.31,0),q(-.17,.06*s),q(.7,.048*s),q(.86,0),gold,teal,aqua,sun)
       tri(q(.64,s*.092),q(1.08,0),q(.71,0),gold,sun,aqua)
    }
    if(wall){
       // 3D faceted emerald-turquoise central jewel bearing sculpted directly in the clock plane.
       for(let i=0;i<10;i++){
          const a0=i*tau/10,a1=(i+1)*tau/10
          quad(pos(0,0,.135,a0,h+.002),pos(0,0,.135,a1,h+.002),pos(0,0,.075,a1,h+.045),pos(0,0,.075,a0,h+.045),teal,emerald,aqua,aqua)
          tri(pos(0,0,.075,a0,h+.045),pos(0,0,.075,a1,h+.045),P(0,0,h+.068),aqua,'#c8ffff',milk)
       }
       band(0,0,.135,.185,h+.002,16,gold,sun)
    }else{
       band(0,0,0,.128,h+.0012,14,jade,aqua)
       band(0,0,.128,.168,h+.0012,14,gold,bronze)
       // Glossy flush glass disc + diagonal sunlit glass reflection bands in glaze.
       dst=glaze
       band(0,0,0,.965,.016,40,teal,milk)
       for(const [off,w,al] of [[-.38,.11,.22],[-.08,.18,.26],[.32,.09,.18]]){
          const g=(u,v)=>P(u*.72-v*.69,u*.69+v*.72,.0175)
          const L=Math.sqrt(Math.max(.04,.9-off*off))
          quad(g(-L,off-w),g(L,off-w),g(L,off+w),g(-L,off+w),milk,sun,sun,milk,al)
       }
       dst=deck
    }
 }
 // Flush floor clockwork medallion in the foreground aisle + rising atrium clock arc on the left edge.
 dial(-10.67,.005,3.79,1.14,false)
 dial(-8.97,.39,7.443,1.92,true)
 // Bevelled lacquer tabletops, sculpted jade chairs with golden-veined leaf cutouts, and brass foot caps.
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
       for(const a of both)quad(c(edge[i],a*.024),c(edge[j],a*.024),c(slot[j],a*.024),c(slot[i],a*.024),
            i<3?deep:tone,i>3?'#69b592':tone,tone,i%2?teal:tone)
       quad(c(edge[i],-.024),c(edge[j],-.024),c(edge[j],.024),c(edge[i],.024),teal,tone,i>3?gold:tone,tone)
       quad(c(slot[i],-.024),c(slot[j],-.024),c(slot[j],.024),c(slot[i],.024),bronze,gold,sun,gold)
    }
    // Delicate golden central leaf-rib inside the carved cutout.
    stem([c([-.008,.605]),c([.018,.73]),c([.038,.855])],[.011,.009,.006],bronze,sun,3)
    bevel(x,z,.252,.228,.048,[[.37,.95,bronze,coral],[.445,1.01,coral,'#ff9d5c'],[.472,.99,'#d45238','#ffc778']])
    for(const a of both)for(const b of both){
       const foot=[x+.191*a,.008,z+.181*b],heel=addScaled(foot,[0,.082,0])
       stem([foot,heel],[.043,.041],bronze,sun,4)
       stem([heel,[x+.169*a,.394,z+.159*b]],[.041,.061],grape,plum,3)
    }
 }
 dst=chairMesh
 chair(0,0,1,'#347c62')
 dst=deck
 function napkin(x,z,r){
    const tip=[x,.76+r*1.82,z]
    for(let i=0;i<14;i++){
       const p=j=>addScaled([x,.762,z],ray(j*tau/14,j%2?r:r*.56))
       tri(tip,p(i),p(i+1),milk,i%2?'#ffe2b4':'#f0b87a',milk,i%2?1:.76)
    }
 }
 function votive(x,z){
    // Tiny warm botanical crystal-bud tabletop candle for mid-tables.
    turn([x,.761,z],[[0,.042,bronze],[.018,.046,gold],[.026,.032,bronze]],6)
    gem([x,.82,z],.036,.058,honey,sun,milk,1,6)
    halo([x,.83,z],.15,amber,.24,5)
    glow([x,.764,z],.34,.28,amber,.22,7)
 }
 function table(x,z,i){
    turn([x,0,z],[[.007,.289,bronze],[.075,.272,gold],[.104,.251,bronze],[.356,.087,teal],[.69,.227,jade]],8)
    for(let j=0;j<4;j++){
       const p=(r,y)=>addScaled([x,y,z],ray(tau*(j+.5)/4,r))
       stem([p(.236,.091),p(.081,.37),p(.281,.697)],[.059,.036,.054],bronze,gold,3)
    }
    bevel(x,z,.8,.4,.092,[[.686,.964,plum,berry],[.708,1,berry,coral],[.75,1,coral,gold],[.76,.98,'#fc915b',i%2?'#ffc77d':'#ffb976']])
    for(const a of both)for(const b of both){
       const p=[x+.662*a,.761,z+.254*b]
       turn(p,[[0,.056,bronze],[.002,.044,gold],[0,0,bark]],7)
       const yaw=i>0&&((i+a+b)%5===0)?a*.055:0
       chairSites.push([x+.4*a,z+.74*b,b,i%3,yaw])
       glow([x+.4*a,.008,z+.74*b],.44,.397,ink,.82)
    }
    // Position the foreground right napkin clearly in the lower-right crop; tuck left napkin behind the flan/map.
    if(i===0&&z<4)napkin(x+.06,z+.14,.132)
    else if(i===0&&z>4)napkin(x-.05,z+.16,.11)
    else napkin(x-.526,z+.11*(z>4?1:-1),.11)
    if(i===0)glow([x+.32,.763,z],.52,.36,sun,.16,8)
 }
 // Plant-based lunch feasts (implicit botanical ethic, zero slogans).
 function sprout(p,r){
    const top=addScaled(p,[0,.48*r,0])
    stem([p,top],.011,jade,lime,4)
    for(const s of both)blade(top,addScaled(top,[r*s*.65,r*(.86+.16*s),r*s*.58]),[.25*r,.09*r,-.175*r],[0,r*.35,0],jade,'#8fbd23',lime)
 }
 function burger(x,z,h,hero=false){
    const p=[x,h,z], n=hero?12:10
    turn(p,[[0,.12,honey],[.033,.148,gold],[.051,.149,honey],[.063,.132,gold],[.086,.153,plum],[.116,.148,'#8c2157'],
       [.131,.154,ruby],[.15,.142,berry],[.168,.156,lime],[.186,.168,honey],[.238,.148,'#ff8a20'],[.274,.09,gold],[.282,0,sun]],n)
    for(let i=0;i<n;i++){
       const a=tau*i/n,f=(t,y,r)=>addScaled(p,ray(a+t,r,y))
       // Ruffled chartreuse-lime leaf lettuce skirt.
       tri(f(-.46,.172,.126),f(.42,.158,.127),f(0,.134+.024*sin(i*4),.188),jade,lime,lime)
       if(i%3===1)tri(f(-.4,.07,.13),f(.44,.07,.133),f(0,.04,.182),gold,sun,'#ffa51e')
       // Glossy sesame seeds dotting the faceted orange bun crown.
       gem(f(0,.252,.118),.01,.0065,sun,milk,milk,.65,4)
       if(hero&&i%2===0)gem(f(.26,.222,.148),.009,.006,cream,milk,milk,.65,4)
    }
    sprout([x,h+.272,z],.104)
 }
 function drink(x,z,h,hero=false){
    const n=hero?12:9
    turn([x,h,z],[[0,.076,berry],[.196,.103,'#ff98be'],[.212,.112,milk],[.22,.105,pink],[.272,.076,'#ffc0d7'],[.298,0,milk]],n)
    // Berry-swirl bands & floating faceted ruby jewel cubes visible through the rosy cup.
    for(let i=0;i<n;i++)for(let j=0;j<3;j++){
       const a=(tau/n)*(i+(j%2)*.5),b=(d,v)=>addScaled([x,h,z],ray(a+d,.087+j*.008,.045+j*.058+v))
       quad(b(0,-.025),b(.22,0),b(0,.027),b(-.22,0),ruby,'#e82067',j===2?milk:coral,pink)
    }
    // Bent berry-and-cream striped straw.
    for(let i=0;i<7;i++){
       const b=j=>[x-.015*j,h+.268+.035*Math.min(j,5)+.006*Math.max(0,j-5),z-.018*j]
       stem([b(i),b(i+1)],.0135,i%2?milk:ruby,i%2?milk:pink,5)
    }
 }
 function flan(x,z,h,hero=false){
    const n=hero?14:11
    turn([x,h,z],[[0,.142,berry],[.019,.192,milk],[.031,.2,gold],[.035,.186,milk],[.022,.116,milk],[.042,.126,ruby],
       [.108,.108,pink],[.138,.094,berry],[.146,0,coral]],n)
    for(let i=0;i<7;i++){
       const p=addScaled([x,h+.148,z],ray(i*.9,.059,.013*sin(i)))
       gem(p,.034,.039,'#7a154e',ruby,pink,1,5)
    }
    gem([x,h+.178,z],.062,.052,'#f8b39c',milk,milk,1,8)
    sprout([x+.042,h+.168,z],.088)
 }
 function picnic(){
    // Hero right foreground feast tray (burger, golden twist fries, berry-swirl tall cup).
    const x=-10.83,z=1.78
    bevel(x,z,.255,.302,.067,[[.764,.97,grape,bronze],[.782,1,bronze,gold],[.792,.94,plum,deep]])
    burger(x-.018,z,.792,true)
    drink(x+.024,z-.214,.793,true)
    const p=[x+.068,.793,z+.205]
    turn(p,[[0,.078,plum],[.135,.101,'#9e2878'],[.152,.106,gold]],8)
    // 11 curling golden spiral twist fries rising out of the carton.
    for(let j=0;j<11;j++){
       const a=j*2.38,d=j%2?.059:.025
       stem(seq(5,i=>addScaled(p,ray(a+.36*sin(i*1.9),d+i*.009,.096+i*(.044+.009*cos(j))))),.0155,honey,sun,5)
    }
    // Crisp camera-facing winking twin-antenna emblem on the fry carton.
    const f=(u,v)=>addScaled(p,[-.081-u*.58,v,.064-u*.8])
    gem(f(0,.076),.04,.036,honey,gold,sun,.97,8)
    for(const s of both){
       stem([f(s*.013,.104),f(s*.035,.132)],.0045,sun)
       gem(f(s*.035,.132),.009,.008,gold,sun)
    }
    gem(addScaled(f(-.015,.08),[-.027,0,.018]),.0075,.0095,ink,ink)
    stem([addScaled(f(.008,.081),[-.027,0,.021]),addScaled(f(.028,.083),[-.027,0,.018])],.0045,ink)
    // Hero left foreground feast (repositioned cleanly inside the camera-visible left tabletop corner!).
    flan(-10.68,5.74,.761,true)
    // Wind-up botanical bud souvenir with brass feet and double-loop brass winding key.
    const toy=[-10.74,.838,5.46]
    gem(toy,.07,.086,plum,ruby,pink,1,8)
    turn(addScaled(toy,[0,-.045,0]),[[0,.052,teal],[.02,.06,emerald],[.035,.046,lime]],7)
    stem([toy,addScaled(toy,[0,.154,0])],.01,honey,gold)
    for(const s of both){
       gem(addScaled(toy,[-.04,-.06,.042*s]),.024,.022,teal,gold)
       stem(seq(9,i=>addScaled(toy,[0,.15+.036*sin(i*.785),s*.038+.036*cos(i*.785)])),.0075,honey,sun,4)
    }
    // Folded three-panel Wonder Wheel park map with inlaid golden wheel diagram and cyan rail loop.
    const m=(u,v,k=0)=>[-11.14+u,.771+.034*Math.abs(sin(v*17))+k,5.44+v]
    for(let i=0;i<3;i++){
       const a=i*.108,b=a+.108
       quad(m(0,a),m(.25,a),m(.25,b),m(0,b),milk,'#c79ae8',lilac,cream)
    }
    for(let j=0;j<8;j++){
       const a0=j*tau/8,a1=(j+1)*tau/8
       const p0=m(.125+.072*cos(a0),.162+.072*sin(a0),.007),p1=m(.125+.072*cos(a1),.162+.072*sin(a1),.007)
       stem([p0,p1],.0055,honey,gold,3)
       if(j%2===0)stem([m(.125,.162,.007),p0],.004,gold,sun,3)
    }
    stem([m(.03,.06,.007),m(.11,.25,.007),m(.22,.22,.007)],.005,teal,aqua,3)
 }
 picnic()
 // Cast is isolated in people1 so the viewer's figure toggle leaves table settings intact.
 const fins=[
   ['#22795a','#71e3a0','#caffcc','#f6981b'],['#136577','#3acece','#c7ffe5','#ee3f48'],
   ['#9b3586','#e996e2','#ffd9fa','#a53276'],['#483283','#777cea','#e1c8ff','#edac27'],
   ['#b03862','#ff7687','#ffcda3','#28847f'],['#254287','#59aeef','#aaefff','#b6386a']
 ]
 function guest(q,id,child,hero,angle,action){
    const {x,z,s}=q
    q.occupied=true
    const [dark,skin,light,coat]=fins[id],r=child?.242:.295,y=child?1.14:1.335
    const p=[x,y,z-(hero?.086:.129)*s],n=ray(angle),w=ray(angle+1.571)
    const f=(u,h,d)=>addScaled(addScaled(addScaled(p,w,u*r),[0,h*r,0]),n,d*r)
    dst=cast
    if(child){
       bevel(x,z,.218,.205,.051,[[.47,.97,bronze,honey],[.606,1,bronze,'#fa9745']])
       if(hero){
          const fc=[x-.221,.538,z]
          for(let j=0;j<5;j++){
             const a0=j*tau/5,a1=a0+.55
             tri(fc,[x-.223,.538+.036*sin(a0),z+.036*cos(a0)],[x-.223,.538+.036*sin(a1),z+.036*cos(a1)],bronze,gold,sun)
          }
       }
    }
    for(const t of both){
       const h=child?.661:.543
       const knee=[x+.105*t,h,z-.361*s]
       stem([[x+.105*t,h,z],knee,[x+.105*t,h-.31,z-.408*s]],.068,ink,dark,hero?5:4)
       gem([x+.105*t,h-.32,z-.438*s],.073,.064,ink,skin,gold,1.42,5)
    }
    turn([x,0,z],[[child?.59:.456,.146,ink],[.685,.194,dark],[y-.318,child?.174:.228,coat],[y-.232,.164,coat],[y-.189,.112,light]],hero?9:7,.82)
    // Draped collar, capelet trim, and brass clasp.
    turn([x,y,z],[[-.322,child?.19:.265,coat],[-.288,child?.185:.258,gold],[-.215,.14,coat]],hero?9:7,.82)
    gem(f(0,-1,.36),.04,.052,bronze,gold,sun)
    // Distinct sculpted swept ear-fins & crests per alien silhouette.
    const count=hero?(id===1?5:id===2?4:3):2
    for(const t of both)for(let j=0;j<count;j++){
       const b=count===1?.5:j/(count-1)
       const spread=id===1?1.32:id===0?.96:id===2?1.08:1.12
       const tip=f(t*((hero?.78:.64)*spread+(hero?.44:.24)*sin(b*3)),1.22-1.52*b-.1*id,-(hero?.86:.54)-(hero?.54:.26)*sin(3*b))
       blade(f(t*.38,.66-b,.3),tip,[0,r*.38,0],addScaled(w,n,-.42).map(v=>v*t*r*.36),dark,skin,j%2?light:skin)
    }
    if(hero&&id===1){
       // Iconic upper aqua crown crest fins for the laughing teal parent.
       for(let j=0;j<3;j++)blade(f(0,.78-.12*j,.1),f(0,1.25-.2*j,-1.05-.18*j),[.045,0,.02],[0,.14,0],dark,skin,light)
    }
    turn(p,[[-r*.875,0,light],[-r*.641,r*.71,skin],[-r*.204,r,skin],[r*.417,r*.946,light],[r*.752,r*.61,skin],[r*.853,0,light]],hero?12:7)
    for(const t of both){
       if(action==='laugh'){
          stem([f(.69*t,.069,.723),f(.531*t,.25,.832),f(.39*t,.268,.916),f(.245*t,.15,.962)],[.009,.024,.026,.01],ink,ink,5)
       }else{
          gem(f(t*.433,.102,.85),r*.288,r*.358,dark,ink,ink,.86,hero?10:5)
          if(hero)gem(f(t*.446,.015,1.01),r*.172,r*.212,jade,ink,ink,.87,6)
          gem(f(t*.414-.061,.216,1.058),r*.086,r*.09,milk,milk,milk,1,5)
          if(hero)gem(f(t*.442+.042,-.04,1.045),r*.042,r*.045,aqua,milk,milk,1,4)
       }
       if(hero)for(let j=0;j<3;j++){
          const v=.658+.072*j
          gem(f(t*v,-.234-.082*sin(2*j),.778-j*.064),.02,.012,gold,sun)
       }
    }
    const mouth=action==='laugh'?.435:.282
    for(const t of both){
       quad(f(0,-.334,.99),f(t*mouth,-.272,.953),f(t*mouth*.64,-.581,.841),f(0,-.663,.823),ink,ink,berry,berry)
       tri(f(0,-.513,.933),f(t*mouth*.64,-.572,.864),f(0,-.663,.843),pink,coral,coral)
    }
    for(const t of both){
       const lift=action==='fry'&&t===1,spoon=action==='spoon'&&t===-1,wave=action==='wave'&&t===1,clasp=action==='laugh'&&hero
       const hand=lift?[x+.305,1.16,z-.35*s]:spoon?[x-.241,1.015,z-.445*s]:wave?[x+.335,1.33,z-.189*s]:
          clasp?[x+.09*t,1.02,z-.28*s]:[x+.19*t,.845+.037*sin(id+t),z-.48*s]
       const elbow=[x+.267*t,lift||wave||clasp?.995:.79,z-.19*s]
       stem([[x+.16*t,y-.35,z],elbow,hand],[.087,.067,.046],dark,skin,hero?6:4)
       gem(hand,.067,.078,dark,skin,light,.935,hero?6:4)
       if(lift)stem(seq(17,j=>addScaled(hand,[.078*sin(.73*j),j*.022,.045*cos(j*.73)])),.019,honey,sun,5)
       if(spoon){
          const tip=addScaled(hand,[-.115,.068,.18])
          stem([hand,tip],.0095,bronze,sun)
          gem(tip,.058,.024,honey,gold,milk,.62)
          gem(addScaled(tip,[0,.028,0]),.027,.042,ruby,pink)
       }
    }
    dst=deck
 }
 // Retain exact 18 tables, 72 working seats, and 17 occupied diners.
 for(const item of ctx.D.items){
    if(item.p!=='DIN'||item.k!=='table')continue
    const [u,v,w,d]=item.b,x=u+w/2,z=v+d/2,i=Math.round((x+11.3)/3.7),left=z>4
    table(x,z,i)
    dst=roof
    bell(x,z,3.123+.12*sin(i*4.79+(left?1:0)),i<6)
    dst=deck
    const family=left?[1,3,4,6,8].includes(i):[1,2,4,5,7].includes(i)
    for(const s of both)for(const side of both){
       const seat={x:x+side*w/4,z:z+s*(d/2+.34),y:Y+1.16,s,area:'DIN'}
       seats.push(seat)
       if(!family)continue
       if(i===1){
          // Hero left & right families sit face-to-face across their tables so every silhouette reads clearly.
          if(left&&s===-side)guest(seat,side<0?0:1,side<0,true,side<0?-2.05:2.55,side<0?'fry':'laugh')
          if(!left&&s===-side)guest(seat,side<0?2:3,side<0,true,side<0?2.54:2.41,side<0?'watch':'spoon')
       }else if((i===4&&s===1&&side===1)||(i!==4&&s===(left?1:-1)&&!(side===1&&i===5))){
          guest(seat,(2*i+side+(left?1:2))%6,side<0&&i%2,false,i===4&&!left?-1.75:-s*(2.17+side*.42),i===6?'wave':i===3?'laugh':'')
       }
    }
    if(!family)continue
    if(i>1){
       // Deeper occupied bays have half-finished fruit tarts, rosy drinks, and warm tabletop bud votives.
       const v=[x+.19,.761,z]
       turn(v,[[0,.11,plum],[.026,.187,gold],[.033,.16,milk],[.025,0,milk]],8)
       for(let j=0;j<i%4+1;j++)gem(addScaled(v,ray(j*2.4,.078,.059)),.057,.045,i%2?berry:bronze,i%2?pink:honey,sun,1,4)
       turn([x-.18,.761,z+.19],[[0,.063,berry],[.167,.086,i%2?pink:gold],[.173,0,milk]],7)
       stem([[x-.18,.928,z+.19],[x-.165,1.066,z+.15],[x-.111,1.087,z+.14]],.011,berry,milk,3)
       if([2,3,5,6].includes(i))votive(x-.04,z-.16*(left?1:-1))
       continue
    }
    if(left&&i%2)burger(x+.18,z+.04,.763)
    else flan(x+.044,z,.763)
    drink(x+(left?-.192:.38),z+(left?.128:-.152),.763)
    glow([x+.08,.764,z],.46,.34,amber,.18,7)
 }
 // Tiny distant strolling guest silhouette off-center at the far east exit (clear of central lane, in people1).
 dst=cast
 turn([19.8,0,4.28],[[.02,.12,teal],[.5,.2,emerald],[1.1,.17,gold],[1.32,.11,aqua],[1.66,0,mint]],6)
 dst=deck
 // Enamel CANOPY DINING filigree leaf medallion on the carved right trunk, aligned to the west approach.
 const a=-2.075,p=[-7.16,2.014,1.237],u=[cos(a),0,sin(a)],v=[sin(a),0,-cos(a)]
 function labelPoint(t,r=1,h=0){
    return addScaled(addScaled(addScaled(p,u,.83*r*cos(t)),[0,r*(.44*sin(t)-.078*cos(2*t)),0]),v,h)
 }
 for(let j=0;j<24;j++){
    const t=tau*j/24,b=t+tau/24
    tri(p,labelPoint(t),labelPoint(b),teal,deep,teal)
    quad(labelPoint(t),labelPoint(b),labelPoint(b,1.055),labelPoint(t,1.055),gold,sun,gold,bronze)
    quad(labelPoint(t,1.055),labelPoint(b,1.055),labelPoint(b,1.095),labelPoint(t,1.095),bronze,honey,gold,bronze)
 }
 // Symmetrical golden filigree leaf curls at plaque tips and botanical sprig flourish beneath DINING.
 for(const s of both){
    stem([addScaled(addScaled(p,u,s*.82),v,.012),addScaled(addScaled(p,u,s*.96),[0,.09,0]),addScaled(addScaled(p,u,s*1.04),[0,-.02,0]),addScaled(addScaled(p,u,s*.94),[0,-.11,0])],
         [.022,.018,.014,.01],bronze,sun,4)
    blade(addScaled(addScaled(p,[0,-.29,0]),v,.015),addScaled(addScaled(addScaled(p,u,s*.24),[0,-.24,0]),v,.02),[.02,.038,.01],[0,.03,0],bronze,gold,sun)
 }
 ctx.group('fit1')
 for(const [str,y] of [['CANOPY',.135],['DINING',-.102]])ctx.sign(str,...addScaled(addScaled(p,[0,Y+y,0]),v,.012),1.104,.251,'#11504e',a,'#ffe184')
 const center=addScaled(p,[0,.54,0])
 for(let j=0;j<12;j++){
    const f=(i,q)=>addScaled(addScaled(center,u,q*cos(i*tau/12)),[0,q*sin(i*tau/12),0])
    tri(center,f(j,.214),f(j+1,.214),berry,plum,plum)
    quad(f(j,.214),f(j+1,.214),f(j+1,.248),f(j,.248),sun,gold,honey,bronze)
    // Brass gear teeth ringing the miniature clock crest.
    quad(f(j+.15,.248),f(j+.65,.248),f(j+.55,.286),f(j+.25,.286),bronze,gold,sun,gold)
    stem([addScaled(f(j,.151),v,.009),addScaled(f(j,.216),v,.009)],.009,gold,sun,4)
 }
 stem([addScaled(addScaled(center,u,-.123),v,.022),addScaled(center,v,.022),addScaled(addScaled(addScaled(center,u,.093),v,.022),[0,.132,0])],.016,honey,sun)
 flower(addScaled(center,[0,.198,0]),.154,1.4)
 for(const s of both)flower(addScaled(addScaled(center,u,s*.35),[0,-.05,0]),.14,1.1*s)
 for(const [batch,group,name] of [[chairMesh,'fit1','Dining / jade chairs'],[deck,'fit1','Dining / terrace'],[cast,'people1','Dining / families'],[roof,'lid1','Dining / flowering canopy'],[glaze,'fit1','Dining / glass and penumbra']]){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(batch.p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(batch.c,batch===glaze?4:3))
    const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:batch===glaze,depthWrite:batch!==glaze})
    material.forceSinglePass=true
    const m=batch===chairMesh?new T.InstancedMesh(g,material,chairSites.length):new T.Mesh(g,material)
    if(batch===chairMesh){
       chairSites.forEach(([x,z,s,tone,yaw=0],i)=>{
          m.setMatrixAt(i,new T.Matrix4().makeRotationY((s===1?0:Math.PI)+yaw).setPosition(x,0,-z))
          m.setColorAt(i,new T.Color(['#fff6ed','#ebf6ff','#fff8de'][tone]))
       })
       ctx.instances.push(m)
    }
    m.name=name
    ctx.group(group).add(m)
 }
 // Paired M10F quiet jade tesserae companion floor (256px RepeatWrapping) + single centered M10 compass mosaic medallion (ClampToEdgeWrapping).
 const texLoader=new T.TextureLoader()
 const loadM10=(url,colorSpace,wrap=T.ClampToEdgeWrapping)=>{
    const t=texLoader.load(url,requestRedraw)
    t.colorSpace=colorSpace
    t.wrapS=t.wrapT=wrap
    t.anisotropy=4
    return t
 }
 const applyBounce=mat=>{
    mat.customProgramCacheKey=()=>'diffuse-emissive-v1'
    mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;')}
    return mat
 }
 const floorGeo=new T.BufferGeometry()
 floorGeo.setAttribute('position',new T.Float32BufferAttribute(jadeFloor.p,3))
 floorGeo.setAttribute('color',new T.Float32BufferAttribute(jadeFloor.c,3))
 floorGeo.setAttribute('uv',new T.Float32BufferAttribute(jadeFloor.uv,2))
 floorGeo.computeVertexNormals()
 const floorMat=applyBounce(new T.MeshStandardMaterial({
    map:loadM10(m10FieldUrl,T.SRGBColorSpace,T.RepeatWrapping),
    vertexColors:true,roughness:.62,metalness:0,
    emissive:'#ffffff',emissiveIntensity:.45
 }))
 const floorMesh=new T.Mesh(floorGeo,floorMat)
 floorMesh.name='Dining / jade tesserae floor'
 if(!ctx.P.streets)ctx.group('fit1').add(floorMesh)   // the streets lay the market's fans here
 const medGeo=new T.CircleGeometry(.96,64)
 medGeo.rotateX(-Math.PI/2)
 const medMat=applyBounce(new T.MeshStandardMaterial({
    color:'#cccccc',
    map:loadM10(m10BaseUrl,T.SRGBColorSpace),
    roughnessMap:loadM10(m10RoughUrl,T.NoColorSpace),
    roughness:1,metalness:0,
    emissive:'#ffffff',emissiveIntensity:.45,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
 }))
 const med=new T.Mesh(medGeo,medMat)
 med.position.set(-7.6,Y+.0065,-3.75)
 med.name='Dining / compass mosaic medallion'
 ctx.group('fit1').add(med)
}
