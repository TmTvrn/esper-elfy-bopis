// OPS, Station. The cart lane, desk, ten reserve banks and both sign faces
// belong to crewfit and fittings. Dress those same footprints at finished floor.
import * as T from 'three'
import {ctx,tau,sin,cos} from './model.mjs'

export function stockControl(){
 const ink='#19162f', navy='#283253', petrol='#17445d', steel='#687399', chrome='#bdd3dd',
   gold='#ffb327', lemon='#ffe063', cream='#fff6ce', copper='#a4412a', orange='#fb7132',
   pink='#ff6694', plum='#5b275a', mint='#58e4bd', wave='#23b9cf', ice='#91fffc',
   blue='#3855c7', lilac='#a9bcff', white='#fffdf1', black='#110e21', S=[-1,1], W=-Math.PI/2
 const room=ctx.group('stockControl0'), people=ctx.group('peopleStock0')
 ctx.group('stockControl0')
 const batch=()=>({p:[],c:[],uv:[]}), solid=batch(), crew=batch(), veil=batch(), prints=batch(), held=batch()
 let out=solid
 const palette=new Map()
 function vertex([x,y,z],color,k=1){
   if(!palette.has(color))palette.set(color,new T.Color(color))
   const c=palette.get(color)
   out.p.push(x,y,-z)
   if(out===veil)out.c.push(c.r,c.g,c.b,k)
   else out.c.push(c.r*k,c.g*k,c.b*k)
 }
 function tri(a,b,c,A,B=A,C=B,k=1){
   vertex(a,A,k);vertex(b,B,k);vertex(c,C,k)
 }
 function quad(a,b,c,d,A,B=A,C=B,D=C,k=1){
   tri(a,b,c,A,B,C,k);tri(c,d,a,C,D,A,k)
 }
 const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k)
 const frame=(x,y,z,a=0)=> (u,h,d=0)=>[x+u*cos(a)+d*sin(a),y+h,z+u*sin(a)-d*cos(a)]
 const patch=(f,u,v,w,h,d,c,C=c)=>quad(f(u-w/2,v-h/2,d),f(u+w/2,v-h/2,d),f(u+w/2,v+h/2,d),f(u-w/2,v+h/2,d),c,c,C,C)
 const box=(...a)=>ctx.box(...a)
 function pool(x,y,z,w,d,col=ink,k=.78){
   const old=out;out=veil
   for(let i=0;i<12;i++){
     vertex([x,y,z],col,k)
     for(const j of [i,i+1])vertex([x+w*cos(j*tau/12),y,z+d*sin(j*tau/12)],col,0)
   }
   out=old
 }
 // Turn a profile in an arbitrary local frame. The bright planes break up
 // into alternating copper and amber on the corrugated edges of the readers.
 function lathe(f,profile,n=10){
   let prev
   for(const [h,r,c] of profile){
     const ring=Array.from({length:n},(_,i)=>f(r*cos(i*tau/n),h,r*sin(i*tau/n)))
     if(prev)for(let i=0;i<n;i++){
       const j=(i+1)%n, k=.84+.22*sin((i+.5)*tau/n+.6)+.055*cos(i*8)
       if(prev.r)tri(prev.ring[i],prev.ring[j],ring[j],prev.c,prev.c,c,k)
       if(r)tri(ring[j],ring[i],prev.ring[i],c,c,prev.c,k)
     }
     prev={ring,r,c}
   }
 }
 function gem([x,y,z],w,h,d,a,b=a,c=b,n=7){
   lathe((u,v,t)=>[x+u*w,y+v*h,z+t*d],[[-1,0,a],[-.43,.92,a],[.27,1,b],[.8,.66,c],[1,0,c]],n)
 }
 function rod(a,b,r,c,C=c,R=r,n=5){
   const dir=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
   const U=dir.clone().cross(Math.abs(dir.y)>.96?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
   const V=dir.clone().cross(U)
   lathe((u,h,v)=>add(add(h?b:a,U.toArray(),u),V.toArray(),v),[[0,r,c],[1,R,C]],n)
 }
 function line(path,r,c,C=c){
   for(let j=1;j<path.length;j++)rod(path[j-1],path[j],r,c,C,r,4)
 }
 // A chamfered block in the plane of a sign or housing, extruded in d.
 function casework(f,x,y,d,w,h,b,t,base,face,rim=face){
   const ring=(s,k)=>[[-w/2+b,-h/2+s],[w/2-b,-h/2+s],[w/2-s,-h/2+b],[w/2-s,h/2-b],
     [w/2-b,h/2-s],[-w/2+b,h/2-s],[-w/2+s,h/2-b],[-w/2+s,-h/2+b]].map(([u,v])=>f(x+u,y+v,d+k))
   const back=ring(0,0), lip=ring(0,t*.77), front=ring(Math.min(.022,b*.6),t)
   for(let i=0;i<8;i++){
     const j=(i+1)%8
     quad(back[i],back[j],lip[j],lip[i],base,base,rim,rim,.6+.05*i)
     quad(lip[i],lip[j],front[j],front[i],rim,rim,face,face,i<2?.6:1)
     tri(front[i],front[j],f(x,y,d+t),i<2?base:face,face,face)
     tri(back[i],back[j],f(x,y,d),base)
   }
 }
 function stamp(f,x,y,d,r){
   const p=(a,b)=>f(x+a*r,y+b*r,d)
   quad(p(-.89,.27),p(-.26,.05),p(-.26,-.59),p(-.89,-.38),gold,gold,copper,orange)
   quad(p(-.22,.05),p(.28,.26),p(.28,-.35),p(-.22,-.59),lemon,lemon,gold,gold)
   tri(p(-.89,.32),p(.28,.32),p(-.23,.61),gold,lemon,cream)
   for(let i=0;i<3;i++)quad(p(.34,.35-i*.19),p(.99-i*.13,.35-i*.19),p(.91-i*.13,.21-i*.19),p(.34,.21-i*.19),lemon,gold,orange,gold)
   for(let i=0;i<4;i++){
     const a=i*tau/4,star=(u,v)=>f(x+r*(-.24+u*cos(a)-v*sin(a)),y+r*(.24+u*sin(a)+v*cos(a)),d+.004)
     tri(star(0,0),star(.48,0),star(.1,.1),white,cream,lemon)
     tri(star(0,0),star(0,.48),star(.1,.1),navy,navy,petrol)
   }
 }
 function barcode(f,x,y,d,w,h){
   patch(f,x,y,w,h,d,cream)
   for(let i=0;i<12;i++)patch(f,x+w*(i-5.5)/14,y,w*(i%3?.033:.069),h*.7,d+.003,ink)
 }
 // Rubber tiles carry the route paint above the .08 m raised OPS floor.
 const floor=.085, tile=(x,X,y,z,Z,c,C=c)=>quad([x,y,z],[X,y,z],[X,y,Z],[x,y,Z],c,C,C,c)
 for(let i=0;i<10;i++)for(let j=0;j<5;j++){
   const x=-57+1.28*i,z=37.6+1.16*j
   tile(x,x+1.278,floor,z,z+1.158,['#615c83','#656387','#645e85'][(3*j+i+j*j)%3],j===3?'#82779b':'#716a8a')
 }
 tile(-57.01,-56.91,.089,37.8,43.42,steel,chrome)
 for(let i=0;i<18;i++)tile(-56.99,-56.966,.091,37.87+i*.31,37.9+i*.31,navy)
 for(const z of [41.1,42.9])for(let x=-56.89;x<-45.4;x+=.82)tile(x,x+.47,.091,z-.045,z+.045,gold,lemon)
 for(const x of [-56.1,-54.4,-52.7,-49.6,-46.65])for(const s of S)
   quad([x,.092,42],[x-.26,.092,42+s*.37],[x-.44,.092,42+s*.37],[x-.18,.092,42],lemon,lemon,gold,gold)
 for(const z of [41.55,42.41])for(let i=0;i<8;i++){
   const p=(j,b)=>[-56.75+j*.34,.087,z+.24*cos(j*.35)+b]
   quad(p(i,0),p(i+1,0),p(i+1,.014),p(i,.014),'#615779')
 }
 pool(-51.7,.09,38.49,3.9,1.1);pool(-54.2,.09,38.34,.85,1.25)
 // Twin reader heads swivel toward the approach. Keep the noses canted
 // into the same envelope as the rubber stops, especially at the north post.
 const gx=-55.2
 for(const s of S){
   const z=s===1?40.155:43.105, mid=z+.027
   pool(gx,.093,z,.75,.62);pool(gx-.31,.094,z,.74,.39,wave,.35)
   const boot=(u,v,t)=>[gx+u,v,mid+t*(s===1?1:.61)]
   lathe(boot,[[.088,.36,ink],[.164,.36,navy],[.173,.36,copper],[.33,.311,gold],[.4,.264,lemon],[.4,0,orange]],8)
   for(let i=0;i<16;i++){
     const y=.48+i*.174
     box(gx,y,z+s*.135,.335,.131,.074,i%2?'#413855':'#443950')
     box(gx,y+.054,z+s*.169,.344,.012,.014,steel)
   }
   box(gx,1.81,z-s*.152,.31,2.84,.045,petrol)
   for(const dir of S){
     const f=frame(gx,0,z,dir*Math.PI/2)
     patch(f,0,1.84,.295,2.87,.164,navy,petrol)
     patch(f,-s*dir*.13,1.85,.018,2.84,.166,steel)
     for(const y of [.62,2.89])patch(f,0,y,.18,.022,.169,chrome)
     casework(f,0,3.36,.14,.46,.34,.063,.082,copper,orange,lemon)
     casework(f,0,3.574,.197,.524,.447,.083,.05,navy,s===1?petrol:orange,gold)
     if(s===1)stamp(f,0,3.58,.249,.211)
     else{
       for(let i=-1;i<=1;i++)patch(f,.064*i,3.59,.036,.162,.249,ink,plum)
       barcode(f,-.11,3.424,.249,.126,.059)
     }
     for(const y of [1.19,2.12]){
       casework(f,0,y,.153,.39,.305,.072,.073,copper,orange,lemon)
       for(const u of [-.116,.116])gem(f(u,y,.227),.013,.021,.021,navy,chrome)
     }
     const pivot=frame(gx+dir*.24,1.653,z+(s===1?.02:.17),dir*(s===1?2.39:.67))
     const axial=(u,h,v)=>pivot(u,v,h)
     lathe(axial,[[-.105,.285,ink],[.001,.35,petrol],[.053,.346,steel],[.075,.304,ink],
       [.111,.291,copper],[.158,.286,lemon],[.177,.252,orange],[.17,.23,copper],[.197,.21,lemon],
       [.199,.191,ink],[.193,.179,'#61d75d'],[.214,.158,'#d9ff3a'],[.216,.137,'#58c641'],
       [.229,.108,'#ddff68'],[.264,.067,'#ffffbb'],[.272,0,white]],14)
     for(let j=0;j<8;j++){
       const a=tau*j/8
       gem(pivot(.32*cos(a),.32*sin(a),.056),.015,.015,.015,ink,chrome,white,4)
     }
     for(const h of [-1,1]){
       tri(pivot(-.128,h*.295,.062),pivot(.128,h*.295,.062),pivot(0,h*.48,.062),wave,ice,white)
       patch(f,dir*s*.117,1.65+h*.697,.032,.37,.176,wave,ice)
     }
     if(s===1){
       const tick=frame(gx+dir*.232,1.65,z-.14,dir*.95)
       casework(tick,0,0,0,.236,.265,.04,.13,ink,'#08513c',petrol)
       line([tick(-.078,.002,.139),tick(-.024,-.062,.139),tick(.08,.07,.139)],.022,'#9dff42',white)
     }
     // Diagonal rubber inserts over a flat, amber scuff plate.
     patch(f,0,.25,.32,.105,.348,orange,lemon)
     for(let i=-1;i<=1;i++){
       const u=i*.092
       quad(f(u-.05,.2,.351),f(u,.2,.351),f(u+.05,.3,.351),f(u,.3,.351),ink,ink,navy,navy)
     }
   }
 }
 for(const s of S){
   for(const y of [3.333,3.747])box(gx+s*.211,y,41.55,.016,.055,2.31,orange)
   for(const z of [40.425,42.675])box(gx+s*.211,3.54,z,.015,.39,.05,gold)
 }
 box(gx,3.261,41.55,.26,.027,2.43,ink)
 for(let i=0;i<10;i++){
   const z=40.46+i*.241
   box(gx,3.238,z,.192,.032,.196,wave)
   box(gx,3.22,z,.155,.009,.17,ice,0,0,0,true)
 }
 // Cyan light veil. The thin fan only crosses the parcel end of the opening.
 out=veil
 for(const d of [-.033,.032]){
   for(const [p,a] of [[[gx+d,3.213,42.48],.22],[[gx+d,3.213,42.78],.45],[[-55.73+d,.55,43.16],.05],
                        [[gx+d,3.213,42.48],.22],[[-55.73+d,.55,43.16],.05],[[-55.73+d,.55,42.68],.13]])vertex(p,'#35fff3',a)
 }
 out=solid

 // Four screen prints share one atlas. Keep the Daily Pour wordmark and
 // copper-lipped cobalt bowl consistent with the Pantry Row stand.
 function art(){
   const cv=document.createElement('canvas');cv.width=640;cv.height=448
   const a=cv.getContext('2d')
   const oval=(x,y,w,h,c)=>{a.fillStyle=c;a.beginPath();a.ellipse(x,y,w,h,0,0,tau);a.fill()}
   const poly=(c,...pts)=>{a.fillStyle=c;a.beginPath();for(const p of pts)a.lineTo(...p);a.closePath();a.fill()}
   const text=(t,x,y,font,c,w)=>{a.fillStyle=c;a.font=font;a.fillText(t,x,y,w)}
   for(let j=0;j<4;j++){
     a.save();a.translate(j%2*320,Math.floor(j/2)*224)
     const grad=a.createLinearGradient(0,0,100,224)
     grad.addColorStop(0,['#efac79','#40155b','#da2831','#83ba29'][j])
     grad.addColorStop(.48,['#ffd098','#852180','#ff5b39','#d4f64c'][j])
     grad.addColorStop(1,['#efa473','#471449','#af1a37','#a5d431'][j])
     a.fillStyle=grad;a.fillRect(0,0,320,224)
     if(!j){
       text('The',36,52,'italic bold 35px serif',ink,90)
       for(const [t,y] of [['Daily',110],['Pour',166]])text(t,23,y,'bold 82px serif',ink,155)
       text('R I N G   C U P S',25,197,'bold 13px sans-serif',ink,160)
       oval(248,195,29,6,blue);oval(248,159,37,37,'#4173ad');oval(248,154,34,33,'#82b8ea')
       oval(248,157,19,20,'#ffbc83')
       oval(248,96,48,38,blue);oval(248,92,46,34,'#8fc3f4')
       a.fillStyle='#fec793';a.fillRect(191,43,112,50)
       oval(248,92,48,11,cream);oval(248,91,44,9,copper);oval(248,94,42,6,blue)
       poly('#173a9b',[224,0],[244,37],[247,96],[251,96],[254,35],[271,0])
       for(let i=0;i<2;i++)poly(blue,[265+i*29,224],[279+i*29,224],[320,167+i*31],[320,151+i*31])
     }else if(j===1){
       text('CHROMABYTE',18,63,'italic 900 50px sans-serif',cream,283)
       for(const [x,y,c,C] of [[235,128,blue,ice],[82,130,orange,lemon],[122,84,orange,pink],[180,100,blue,ice],[203,71,'#e00071','#ffa4ed']]){
         poly(c,[x,y],[x+17,y+43],[129,211],[x-24,y+45])
         poly(C,[x,y],[x-3,y+45],[129,211],[x-24,y+45])
         poly(cream,[x,y],[x+17,y+43],[x+9,y+37],[x-24,y+45])
       }
       for(const [x,y] of [[32,120],[61,78],[280,104],[222,188],[74,186]])poly(lemon,[x-10,y],[x-2,y-2],[x,y-15],[x+2,y-2],[x+12,y],[x+2,y+2],[x,y+15],[x-2,y+2])
     }else if(j===2){
       poly(lemon,[0,151],[230,32],[166,158],[0,216])
       oval(162,123,83,78,ink);oval(162,118,76,71,cream);oval(162,107,70,67,petrol)
       for(let i=-1;i<=1;i++){
         const x=162+43*i,y=i?102:74
         oval(x,y,22,24,gold);oval(x,y,16,19,black);oval(x+6,y-7,6,7,ice)
       }
       oval(162,133,22,17,ink);oval(162,141,15,7,pink)
       poly(chrome,[220,192],[270,95],[256,58],[281,38],[276,74],[297,76],[307,49],[320,93],[288,106],[243,199])
       oval(245,162,24,21,mint)
     }else{
       for(const [x,y,c] of [[85,144,blue],[239,83,pink]]){
         for(const d of S){oval(x+10*d,y-49,14,13,copper);oval(x+10*d,y-49,7,7,lemon)}
         a.fillStyle=copper;a.fillRect(x-4,y-45,8,23)
         oval(x,y,68,28,ink);oval(x+2,y-6,61,24,c);oval(x+15,y-17,24,14,ice)
         for(const d of S){oval(x+d*35,y+14,20,20,black);oval(x+d*35,y+14,11,11,gold)}
       }
     }
     a.restore()
   }
   const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   return map
 }
 function print(f,w,h,i){
   const save=out;out=out===crew?held:prints
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
     vertex(f((u-.5)*w,(v-.5)*h),white,v?.95:.81)
     out.uv.push((i%2+.007+.986*u)/2,(1-Math.floor(i/2)+.007+.986*v)/2)
   }
   out=save
 }
 function cup(f,scale=1,crack=false){
   const p=(u,v,d=0)=>f(u*scale,v*scale,d*scale)
   lathe(p,[[0,.059,blue],[.012,.064,lilac],[.016,0,blue]],9)
   // An actual hollow foot, with a curved outer profile and shaded bore.
   lathe((u,h,v)=>p(u,.077+v,h),[[-.022,.043,blue],[-.021,.07,lilac],[.008,.077,'#78a1ef'],[.028,.059,lilac],[.023,.038,blue],[-.022,.043,navy]],11)
   lathe(p,[[.138,.031,blue],[.156,.075,'#6694de'],[.189,.093,lilac],[.212,.098,cream],[.212,.09,orange],[.193,.086,blue],[.165,0,navy]],11)
   if(crack)line([p(-.021,.212,.096),p(.01,.184,.093),p(-.01,.177,.087),p(.018,.152,.074)],.005,ink)
 }
 for(let i=0;i<5;i++){
   const x=-56.5+2.42*i
   pool(x,.09,43.36,1.03,.51)
   for(const dx of [-.482,.482])box(x+dx,1.35,43.42,.062,2.54,.066,petrol)
   for(let tier=0;tier<3;tier++){
     const y=.16+tier*.87
     box(x,y-.039,43.393,1.025,.1,.054,navy)
     box(x,y-.083,43.363,.99,.009,.016,steel)
     for(const dx of [-.32,.32])box(x+dx,y-.097,43.401,.19,.013,.071,lemon,0,0,0,true)
     if(!i||tier===1)ctx.sign('W-0'+(1+i*2)+'-'+('CBA'[tier]),x-.251,y-.034,43.36,.34,.084,gold,0,ink)
     for(const face of [0,W,Math.PI/2]){
       const f=frame(x,y+.35,43.9,face), d=face?.481:.477
       const pl=(u,v,w,h,dep,a,b)=>patch(f,u,v,w,h,d+dep,a,b)
       const index=(i+tier)%4
       if(tier===0){
         pl(0,0,.943,.694,0,'#b85a10','#ffcc34')
         pl(0,.208,.944,.038,.002,copper,orange)
         pl(0,.25,.944,.055,.004,gold,lemon)
         for(const u of [-.385,.385,-.18,.18]){
           pl(u,-.065,.04,.54,.003,orange,lemon)
           pl(u-.02,-.065,.011,.54,.005,copper)
         }
         pl(0,.149,.295,.131,.006,copper,gold)
         pl(0,.165,.258,.085,.008,ink)
         for(const u of [-.352,.352])pl(u,.253,.086,.09,.01,navy,steel)
         barcode(f,.285,-.245,d+.011,.193,.086)
       }else if(tier===1&&i>0){
         pl(0,0,.942,.693,0,petrol,'#185369')
         pl(0,-.155,.923,.389,.002,'#147889',mint)
         pl(0,.029,.94,.039,.005,wave,ice)
         pl(0,-.027,.22,.065,.008,ink)
         barcode(f,0,-.188,d+.006,.264,.084)
         if(face===0||i===1){
           for(const u of [-.28,0,.28]){
             const p=(a,b,c=0)=>f(u+a,.033+b,d+.007+c)
             if(i===1)cup(p,1.23)
             else{
               const color=[orange,blue,pink][i-2]
               gem(p(0,.109,.01),.093,.099,.045,navy,color,lemon,5)
               patch(p,0,.12,.137,.065,.055,ink)
               for(const s of S)patch(p,s*.037,.128,.02,.025,.056,ice)
               rod(p(0,.2),p(.05,.257),.008,gold)
               gem(p(.05,.257),.022,.024,.012,orange,lemon)
             }
           }
         }
       }else{
         const idx=i===0?tier-1:face===W?(index+1)%4:index
         if(face===0||face===W&&i===0)print((u,v)=>f(u,v,d+.003),.943,.693,idx)
         else{
           pl(0,0,.943,.693,0,i%2?plum:copper,i%2?'#d6409d':lemon)
           pl(0,.19,.25,.078,.003,ink)
           barcode(f,.25,-.207,d+.004,.251,.103)
           pl(-.31,.291,.131,.108,.003,gold,orange)
         }
       }
     }
     if(!i){
       box(x-.5,y-.045,45.88,.042,.096,4.99,petrol)
       for(let j=1;j<5;j++){
         const f=frame(x-.481,y+.353,43.9+j,W)
         if(tier===2||tier===1&&j===2)print(f,.932,.683,(j+tier)%4)
         else{
           patch(f,0,0,.934,.685,0,tier?petrol:copper,tier?mint:gold)
           patch(f,0,.192,.932,.03,.004,lemon)
           patch(f,0,.123,.273,.071,.004,ink)
           barcode(f,.195,-.176,.005,.225,.108)
         }
         box(x-.51,y-.095,43.9+j,.048,.014,.49,lemon,0,0,0,true)
       }
       if(tier>0){
         const f=frame(x-.518,y-.23,43.46,W)
         patch(f,0,0,.172,.27,0,'#d8b8ad',cream)
         patch(f,0,.129,.09,.044,.003,ink,steel)
         for(let j=0;j<5;j++)patch(f,0,.077-.036*j,.128,.019,.004,[plum,orange,steel,wave,steel][j])
       }
     }
   }
 }

 // Shutter on the west return of OPS0, leaving the south lift door free.
 for(let j=0;j<23;j++){
   const y=.23+.171*j
   patch(frame(-44.202,y,42,W),0,0,3.38,.17,0,'#22203d','#51456a')
 }
 stamp(frame(-44.216,1.93,42,W),0,0,0,1.22)
 for(const s of S){
   box(-44.22,2.05,42+s*1.603,.113,3.86,.17,petrol)
   for(const y of [.62,3.23])box(-44.285,y,42+s*1.603,.032,.43,.104,lemon,0,0,0,true)
 }
 pool(-44.74,.09,42,.54,2.14,orange,.22)
 for(const x of [-54.9,-51.12,-47.37,-44.59]){
   box(x,4.51,41.4,.124,.112,8.78,'#383364')
   for(let j=0;j<10;j++){
     rod([x,j%2?4.54:5.18,37.1+j*.86],[x,j%2?5.18:4.54,37.96+j*.86],.068,navy,'#433e78',.059,4)
   }
 }
 for(const z of [38,40.7,43.29,45.8])box(-50.6,4.64,z,12.6,.136,.119,navy)
 box(-50.61,4.09,44.8,12.63,.17,.136,petrol)
 box(-50.61,4.034,44.724,12.63,.025,.026,orange)
 for(const x of [-56.1,-53,-49,-45])rod([x,4.12,44.8],[x,5.18,44.8],.05,steel,navy)
 // Pneumatic return, from the label bench to the lift diverter.
 for(const z of [37.42,37.744])rod([-54.4,3.21,z],[-44.7,3.21,z],.014,lilac)
 out=veil
 for(let i=0;i<10;i++){
   const a=tau*i/10,b=tau*(i+1)/10
   for(const [x,t] of [[-54.41,a],[-44.7,a],[-44.7,b],[-54.41,a],[-44.7,b],[-54.41,b]])
     vertex([x,3.21+.174*sin(t),37.58+.174*cos(t)],i===1?ice:lilac,i===1?.5:.14)
 }
 out=solid
 for(let i=0;i<6;i++){
   const x=-54.4+i*1.92
   rod([x,3.21,37.58],[x+.11,3.21,37.58],.194,copper,lemon,.194,9)
   if(i===5)continue
   lathe((u,h,v)=>[x+h,3.21+u,37.58+v],[[.47,0,orange],[.53,.118,lemon],[.6,.118,gold],
     [.61,.12,blue],[.96,.12,i%2?pink:wave],[.97,.118,gold],[1.04,.11,lemon],[1.1,0,orange]],8)
 }
 box(-54.51,3.12,37.528,.32,.58,.45,navy)
 box(-44.545,3.22,37.521,.4,.66,.49,petrol)
 for(const x of [-54.51,-44.545])rod([x,2.08,37.52],[x,3,37.52],.128,petrol,steel)
 // Shaded packing cubbies above the QA return. The name plate stays clear.
 box(-51.57,2.51,37.422,4.38,.856,.112,plum)
 for(let j=0;j<3;j++)box(-51.57,2.108+.399*j,37.545,4.38,.05,.39,navy)
 for(let j=0;j<11;j++){
   const x=-53.71+j*.429
   box(x,2.5,37.58,.041,.81,.328,navy)
   if(j===10)break
   for(let k=0;k<2;k++){
     const y=2.28+k*.4, c=['#ad5861','#994778','#49738c','#a8734c'][(j+k*3)%4]
     box(x+.215,y,37.61,.348,.279,.253,c)
     patch(frame(x+.215,y,37.741,Math.PI),0,0,.185,.057,0,chrome)
   }
 }
 for(const x of [-52.22,-50.26]){
   line([[x,2.18,37.81],[x,2.68,37.84],[x-.252,2.79,38.42],[x-.252,2.67,38.45]],.032,ink,gold)
   gem([x,2.68,37.84],.075,.075,.075,copper,orange)
   lathe(frame(x-.252,2.63,38.45),[[-.146,0,white],[-.146,.191,lemon],[-.12,.2,gold],[.035,.094,petrol],[.065,0,ink]])
   pool(x-.25,1.108,38.28,.49,.3,lemon,.32)
 }
 for(let i=0;i<6;i++){
   const f=frame(-53.09+i*.594,.57,38.455,Math.PI)
   patch(f,0,0,.583,.91,0,navy,'#454267')
   patch(f,0,.31,.217,.032,.002,chrome)
 }
 for(const s of S){
   box(-54.2+s*.205,.146,38.605,.12,.039,.756,steel)
   rod([-54.2+s*.226,.31,38.115],[-54.2,.65,37.93],.055,copper,'#ff4733')
 }
 // Rejected cup and raised dial with a fine red needle.
 box(-53.233,1.119,38.26,.373,.038,.423,'#e63d55')
 for(const s of S){
   box(-53.233+s*.181,1.155,38.26,.022,.065,.432,pink)
   box(-53.233,1.155,38.26+s*.204,.372,.065,.021,orange)
 }
 cup(frame(-53.227,1.14,38.254,W-.24),1.17,true)
 for(let j=0;j<11;j++){
   const a=j*tau/11
   rod([-52+.095*cos(a),1.164,38.25+.095*sin(a)],[-52+.118*cos(a),1.164,38.25+.118*sin(a)],.005,navy)
 }
 rod([-52,1.165,38.25],[-52.061,1.165,38.18],.008,'#dc3230')
 // Open padded shipper and waiting sealed order.
 {
   const f=frame(-51.665,1.105,38.29,W)
   box(-51.665,1.154,38.29,.42,.104,.394,'#725675')
   for(const s of S){
     box(-51.665+s*.208,1.209,38.29,.026,.207,.416,'#ec9559')
     box(-51.665,1.209,38.29+s*.197,.418,.207,.027,'#ffba73')
     quad(f(s*.205,.2,-.21),f(s*.205,.2,.21),f(s*.31,.294,.21),f(s*.31,.294,-.21),orange,gold,cream,gold)
     cup(frame(-51.665+s*.095,1.203,38.29,W),.9)
   }
   stamp(f,0,.116,.224,.104)
   box(-52.498,1.224,38.302,.35,.248,.328,'#faac65')
   box(-52.498,1.354,38.302,.066,.005,.325,copper)
   print(frame(-52.677,1.224,38.302,W),.326,.241,0)
 }
 // Hover courier, suspended on the short guide rail over bank one.
 {
   const f=frame(-55.99,3.48,44.8,-.43)
   lathe(f,[[-.271,0,ink],[-.239,.279,petrol],[-.104,.425,'#087361'],[.05,.466,'#16816a'],
     [.135,.427,'#14a97d'],[.22,.31,'#68e5a4'],[.271,0,'#138263']],12)
   lathe(f,[[.216,.123,copper],[.307,.112,lemon],[.324,.07,gold],[.481,.069,copper],[.486,.148,steel],[.544,.159,navy]])
   for(const s of S){
     const eye=f(s*.195,.411,.391)
     line([f(s*.116,.146,.331),f(s*.136,.271,.338),eye],.022,copper,gold)
     gem(eye,.088,.091,.079,copper,orange,lemon)
     gem(f(s*.195,.414,.441),.068,.071,.053,gold,cream,white)
     gem(f(s*.195,.398,.477),.047,.053,.037,ink,black)
     gem(f(s*.195-.014,.421,.511),.015,.015,.015,white)
     for(const t of [-1,1]){
       const a=f(s*.321,.01,t*.051), b=f(s*.62,.115,t*.143), c=f(s*.84,-.036,t*.218), d=f(s*.551,-.019,t*.208)
       tri(a,b,d,copper,lemon,orange);tri(c,d,b,orange,copper,gold)
     }
     const port=(u,h,v)=>f(s*h,v,u)
     lathe(port,[[.352,.183,ink],[.428,.18,copper],[.473,.16,lemon],[.497,.128,orange],[.494,.11,ink],[.508,.085,gold],[.534,0,white]],9)
     for(let i=0;i<5;i++)gem(f(s*(.06+i*.066),.079,.444-.024*i),.015,.014,.015,copper,gold,lemon,4)
     const gripper=[f(.083*s,-.084,.386),f(.22*s,-.169,.49),f(.299*s,-.31,.467),f(.244*s,-.385,.43),f(.189*s,-.414,.48)]
     line(gripper,.034,'#c71e7b',pink)
     for(const p of gripper)gem(p,.042,.043,.039,plum,pink,'#ffb7be',5)
   }
   casework(f,0,-.508,.19,.531,.266,.029,.262,'#a55a3a','#f9b577',gold)
   for(const u of [-.169,.169])patch(f,u,-.51,.028,.249,.456,navy)
   stamp(f,0,-.502,.456,.132)
 }

 // The one-wheel sorter. Keep the held case and brow sticker with the pose
 // when figures are hidden in the viewer.
 out=crew
 {
   const f=frame(-55.927,.087,43.179,-.37)
   const axle=(u,h,v)=>f(h,.197+u,v)
   lathe(axle,[[-.142,0,orange],[-.14,.148,gold],[-.11,.19,navy],[.086,.197,ink],[.127,.174,navy],[.147,.14,gold],[.147,0,copper]],12)
   for(let j=0;j<12;j++){
     const a=tau*j/12
     line([axle(.185*cos(a),-.11,.185*sin(a)),axle(.189*cos(a+.18),0,.189*sin(a+.18)),axle(.185*cos(a),.11,.185*sin(a))],.013,'#504563')
   }
   casework(f,0,.441,-.117,.286,.245,.054,.237,ink,blue,steel)
   casework(f,0,.697,-.095,.515,.377,.09,.224,navy,blue,lilac)
   casework(f,0,.699,.127,.442,.305,.071,.046,ink,'#fff562',petrol)
   for(const s of S){
     line([f(s*.135,.751,.18),f(s*.068,.706,.18),f(s*.115,.655,.18)],.017,ink)
     gem(f(s*.244,.684,-.038),.065,.091,.093,copper,orange,lemon)
     gem(f(s*.293,.684,-.038),.031,.058,.06,petrol,wave,ice)
   }
   line([f(-.072,.879),f(-.125,1.013),f(-.232,1.019)],.017,copper,gold)
   gem(f(-.232,1.019),.044,.044,.044,gold,lemon,white)
   barcode(f,.019,.854,.146,.15,.071)
   const carton=frame(-55.595,.655,43.123,-.475)
   casework(carton,0,0,-.103,.38,.286,.018,.202,copper,'#ffa56d',lemon)
   print((u,v)=>carton(u,v,.101),.363,.267,0)
   barcode((u,v,d)=>carton(u,.144,-v),0,0,0,.187,.091)
   for(const s of S){
     const elbow=f(s*.15,.364,.126), wrist=carton(s*.178,-.072,.052)
     rod(f(s*.14,.453,.05),elbow,.046,navy,lilac)
     rod(elbow,wrist,.048,blue,lilac)
     gem(elbow,.053,.053,.053,ink,steel)
     gem(wrist,.053,.055,.053,copper,orange,lemon)
     line([carton(s*.163,.007,.112),carton(s*.207,-.064,.102),carton(s*.151,-.113,.111)],.019,orange,lemon)
   }
 }
 for(const tall of [true,false]){
   const x=tall?-51.07:-52.27,z=tall?38.79:38.888
   const f=frame(x,0,z,W), skin=tall?'#ff62b4':mint, shade=tall?'#a12d8e':'#128f83', light=tall?'#ffaddd':'#c1ffd1'
   const y=tall?2.042:1.713, shoulder=tall?1.623:1.396
   for(const s of S){
     gem(f(s*.12,.167,.039),.166,.083,.093,ink,petrol)
     rod(f(s*.12,.17),f(s*.105,.884),.062,petrol,navy,.107,6)
   }
   lathe(f,[[.704,.208,ink],[.879,tall?.188:.25,navy],[1.058,.208,petrol],[shoulder-.13,.236,navy],[shoulder,.173,steel],[shoulder+.05,.109,gold]])
   for(const s of S)line([f(.083*s,1.14,.186),f(.121*s,shoulder-.13,.19),f(.137*s,shoulder,.099)],.012,gold,lemon)
   stamp(f,0,shoulder-.161,.24,.094)
   gem(f(-.157,shoulder-.099,.193),.02,.033,.032,copper,orange,cream)
   rod(f(0,shoulder+.034),f(.06,y-.072,.057),.085,shade,skin,.074)
   gem(f(.053,y,.057),.198,.231,tall?.194:.263,shade,skin,light,9)
   const mouth=f(.13,y-.089,.225)
   gem(mouth,.02,.042,.069,plum,black)
   gem(f(.13,y-.105,.24),.017,.017,.046,orange,pink)
   if(tall){
     for(let j=0;j<4;j++){
       const p=[f(.06,y+.14),f(-.048,y+.302-j*.051,-.08),f(-.226,y+.299-j*.078,-.113),f(-.33,y+.227-j*.115),f(-.393,y+.278-j*.133,.056)]
       for(let k=1;k<5;k++)rod(p[k-1],p[k],[0,.081,.074,.05,.036][k],shade,skin,[0,.074,.05,.036,.005][k])
     }
     for(const s of S){
       const u=.059+s*.097
       gem(f(u,y+.04,.199),.033,.076,.069,shade,cream,white)
       gem(f(u+.024,y+.026,.221),.031,.059,.046,plum,black)
       gem(f(u+.02,y+.042,.251),.012,.015,.015,white)
       line([f(u-.051,y+.096,.215),f(u+.005,y+.123,.213),f(u+.07,y+.104,.209)],.014,plum)
     }
     line([f(-.131,y+.023,.068),f(-.105,y+.094,.228),f(.059,y+.07,.291)],.012,copper,gold)
     lathe((u,h,v)=>f(.166+u,y+.056+v,h),[[.243,.114,copper],[.262,.12,lemon],[.288,.106,orange],[.304,.092,cream],[.297,.08,orange]],12)
     gem(f(.201,y+.105,.309),.012,.022,.019,cream,white)
     cup((u,v,d)=>f(.394+u,1.619+v,.21+d),1.28)
   }else{
     lathe((u,h,v)=>f(u-.045,y+.154+h-.2*u,v-.052),[[0,.244,copper],[.02,.247,gold],[.121,.192,orange],[.172,.074,gold],[.182,0,copper]],9)
     gem(f(.18,y+.122,-.077),.173,.037,.191,copper,orange,gold)
     for(let i=-1;i<=1;i++){
       const u=i*.155+.036,h=y+(i?.046:.134)
       gem(f(u,h,.218),.092,.109,.107,shade,mint,light)
       gem(f(u+.017,h,.26),.079,.086,.089,plum,ink,black)
       gem(f(u+.005,h+.033,.334),.021,.026,.024,white)
       gem(f(u+.045,h-.024,.331),.009,.011,.013,ice)
     }
     // A duplicate roll on the back of the near CR terminal feeds the
     // label into this worker's hand, alongside the existing desk printer.
     casework(f,.427,1.212,-.075,.21,.22,.045,.162,navy,petrol,steel)
     const paper=[[.4,1.301,.079],[.39,1.426,.138],[.366,1.475,.229],[.342,1.451,.324],[.326,1.369,.381]]
     for(let j=1;j<paper.length;j++){
       const p=(k,s)=>f(paper[k][0]+s*.065,paper[k][1],paper[k][2])
       quad(p(j-1,-1),p(j-1,1),p(j,1),p(j,-1),cream,cream,white,white)
       rod(p(j,-.69),p(j,.69),.006,navy)
     }
   }
   for(const s of S){
     const a=f(s*.159,shoulder-.049,.047),b=f(s*.201,shoulder-.263,.242)
     const hand=tall?f(s<0?.298:.472,s<0?1.69:1.738,s<0?.276:.158):f(s<0?.309:.403,s<0?1.383:1.304,s<0?.387:.106)
     rod(a,b,.066,skin,shade,.054,7);gem(a,.082,.092,.076,shade,skin,light)
     rod(b,hand,.059,shade,light,.037,6);gem(b,.057,.064,.063,shade,skin)
     gem(hand,.057,.063,.066,shade,skin,light)
     for(let j=-1;j<=1;j++)gem(add(hand,[-.022,j*.03,-s*.039]),.038,.017,.04,skin,light,light,5)
   }
 }
 function flush(group,data,name,map=null){
   const geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute(data.p,3))
   geom.setAttribute('color',new T.Float32BufferAttribute(data.c,data===veil?4:3))
   if(map)geom.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2))
   const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,map,transparent:data===veil,depthWrite:data!==veil})
   mat.forceSinglePass=true
   const mesh=new T.Mesh(geom,mat);mesh.name=name;group.add(mesh)
 }
 flush(room,solid,'Receiving hardware')
 flush(room,veil,'Scan light and floor shading')
 const map=art()
 flush(room,prints,'Reserve carton prints',map)
 flush(people,held,'Incoming shipment',map)
 flush(people,crew,'Inspection and check-in')
}
