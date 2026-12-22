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
 function glowDisc(f,r,col,k=.42,n=12,d=0){
   const old=out;out=veil
   for(let i=0;i<n;i++){
     vertex(f(0,0,d),col,k)
     for(const j of [i,i+1])vertex(f(r*cos(j*tau/n),r*sin(j*tau/n),d),col,0)
   }
   out=old
 }
 function shadowBand(x,X,y,z,Z,col=ink,k=.46,edge=0){
   const old=out;out=veil
   const m=(z+Z)/2
   if(edge){
     // Gradient from full alpha at z to 0 at Z
     vertex([x,y,z],col,k);vertex([X,y,z],col,k);vertex([X,y,Z],col,0)
     vertex([X,y,Z],col,0);vertex([x,y,Z],col,0);vertex([x,y,z],col,k)
   }else{
     for(const [a,b,A,B] of [[z,m,0,k],[m,Z,k,0]]){
       vertex([x,y,a],col,A);vertex([X,y,a],col,A);vertex([X,y,b],col,B)
       vertex([X,y,b],col,B);vertex([x,y,b],col,B);vertex([x,y,a],col,A)
     }
   }
   out=old
 }
 function footShadow(x,y,z,rx,rz,col=ink){
   for(let i=0;i<10;i++){
     const a=i*tau/10,b=(i+1)*tau/10
     tri([x,y,z],[x+rx*cos(a),y,z+rz*sin(a)],[x+rx*cos(b),y,z+rz*sin(b)],col,'#39345a','#39345a')
   }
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
 // Keep the 1.8 m cart lane (z 41.1..42.9, x -58..-44.2) completely clear.
 const floor=.085, tile=(x,X,y,z,Z,c,C=c)=>quad([x,y,z],[X,y,z],[X,y,Z],[x,y,Z],c,C,C,c)
 for(let i=0;i<10;i++)for(let j=0;j<5;j++){
   const x=-57+1.28*i,z=37.6+1.16*j
   const cool=i>6?'#504b72':i>4?'#58537a':['#615c83','#656387','#645e85'][(3*j+i+j*j)%3]
   const hi=j===3?(i>6?'#6b6288':'#82779b'):(i>6?'#5b557c':'#716a8a')
   tile(x,x+1.278,floor,z,z+1.158,cool,hi)
 }
 // Flush metal threshold sill with recessed fasteners
 tile(-57.01,-56.91,.089,37.8,43.42,steel,chrome)
 tile(-56.91,-56.89,.088,37.8,43.42,navy)
 for(let i=0;i<18;i++)tile(-56.99,-56.966,.091,37.87+i*.31,37.9+i*.31,navy)
 // Bold dashed butter-yellow lane edges (z 41.1 & 42.9) and east-pointing chevrons
 for(const z of [41.1,42.9])for(let x=-56.89;x<-44.9;x+=.82){
   tile(x-.01,x+.48,.09,z-.054,z+.054,'#3e365b')
   tile(x,x+.47,.092,z-.046,z+.046,gold,lemon)
 }
 for(const x of [-56.1,-54.45,-52.8,-50.9,-48.9,-46.9]){
   for(const s of S){
     quad([x+.03,.091,42],[x-.27,.091,42+s*.41],[x-.48,.091,42+s*.41],[x-.18,.091,42],'#393154')
     quad([x,.093,42],[x-.28,.093,42+s*.39],[x-.46,.093,42+s*.39],[x-.18,.093,42],lemon,lemon,gold,gold)
   }
 }
 // Subtle wheel-rub tracks along the clear 1.8 m lane
 for(const z of [41.55,42.41])for(let i=0;i<16;i++){
   const p=(j,b)=>[-56.75+j*.74,.087,z+.16*cos(j*.45)+b]
   quad(p(i,0),p(i+1,0),p(i+1,.022),p(i,.022),'#534b6d')
 }
 // Baked architectural contact shadows & deep-background lighting rhythm on the floor
 shadowBand(-56.95,-46.0,.09,43.52,42.94,ink,.62,1)
 shadowBand(-56.7,-44.4,.09,38.28,39.28,ink,.55,1)
 pool(-51.7,.091,38.49,3.9,1.05,ink,.72);pool(-54.2,.091,38.34,.85,1.25,ink,.75)
 pool(-46.65,.091,38.55,2.2,.95,ink,.68)
 // Receding alternating truss shadow bands & warm overhead pendant light pools down the lane
 for(const x of [-53.1,-49.3,-45.8])shadowBand(x-.65,x+.65,.089,39.4,43.2,ink,.26)
 for(const x of [-54.8,-51.1,-47.35,-44.65])pool(x,.09,42.0,1.15,.95,lemon,x>-48?.18:.14)

 // Hero tangerine/steel SCAN IN portal arch (gx = -55.2).
 // North post boot stays strictly north of z = 42.9; south post stays south of z = 41.1.
 const gx=ctx.P.streets?-53.3:-55.2 // in the park plan it stands before a rack end, clear of the aisle
 for(const s of S){
   const z=s===1?40.155:43.105, mid=z+.027
   pool(gx,.093,z,.82,.64,ink,.82);pool(gx-.34,.094,z,.78,.42,wave,.38)
   // Heavy rubber base pad + flared marigold crash boot (strictly clear of z 41.1..42.9)
   const boot=(u,v,t)=>[gx+u,v,mid+t*(s===1?1:.61)]
   lathe(boot,[[.086,.372,black],[.118,.370,ink],[.168,.362,navy],[.179,.360,copper],
     [.338,.312,gold],[.406,.264,lemon],[.422,.23,orange],[.422,0,copper]],8)
   for(const a of [0,1,2,3])gem(boot(.34*cos(a*tau/4+.4),.13,.34*sin(a*tau/4+.4)),.02,.024,.02,ink,steel,chrome,4)
   // Corrugated dark rubber ribs & inner petrol channel
   for(let i=0;i<16;i++){
     const y=.48+i*.174
     box(gx,y,z+s*.135,.335,.131,.074,i%2?'#413855':'#443950')
     box(gx,y+.054,z+s*.169,.344,.012,.014,steel)
   }
   box(gx,1.81,z-s*.152,.31,2.84,.045,petrol)
   // Inner-aisle diagonal hazard plate on boot
   const inner=frame(gx,0,mid,s===1?0:Math.PI)
   patch(inner,0,.25,.26,.105,s===1?.342:.215,orange,lemon)
   for(let i=-1;i<=1;i++){
     const u=i*.078, dep=s===1?.345:.218
     quad(inner(u-.04,.2,dep),inner(u,.2,dep),inner(u+.04,.3,dep),inner(u,.3,dep),ink,ink,navy,navy)
   }
   for(const dir of S){
     const f=frame(gx,0,z,dir*Math.PI/2)
     patch(f,0,1.84,.295,2.87,.164,navy,petrol)
     patch(f,-s*dir*.13,1.85,.018,2.84,.166,steel)
     for(const y of [.62,2.89])patch(f,0,y,.18,.024,.169,chrome)
     // Upper beveled apricot shoulder & riveted corner knuckle
     casework(f,0,3.36,.14,.48,.36,.066,.086,copper,orange,lemon)
     casework(f,0,3.58,.197,.545,.465,.088,.055,navy,s===1?petrol:orange,gold)
     // Corner amber clearance lamp
     gem(f(-s*dir*.21,3.74,.255),.024,.024,.018,copper,orange,lemon,5)
     if(s===1)stamp(f,0,3.585,.255,.22)
     else{
       for(let i=-1;i<=1;i++)patch(f,.064*i,3.595,.036,.168,.255,ink,plum)
       barcode(f,-.11,3.428,.255,.126,.059)
     }
     // Jointed tangerine/copper fairing cuffs with service latches
     for(const y of [1.19,2.12]){
       casework(f,0,y,.153,.405,.315,.075,.078,copper,orange,lemon)
       for(const u of [-.118,.118])gem(f(u,y,.234),.014,.022,.022,navy,chrome)
     }
     // Large gimballed circular lime-opal laser iris scanner
     const pivot=frame(gx+dir*.24,1.653,z+(s===1?.02:.17),dir*(s===1?2.39:.67))
     const axial=(u,h,v)=>pivot(u,v,h)
     lathe(axial,[[-.105,.29,ink],[.001,.362,petrol],[.053,.355,steel],[.075,.31,ink],
       [.111,.296,copper],[.158,.29,lemon],[.177,.255,orange],[.17,.232,copper],[.197,.214,lemon],
       [.199,.194,ink],[.193,.182,'#61d75d'],[.214,.16,'#d9ff3a'],[.216,.138,'#58c641'],
       [.229,.11,'#ddff68'],[.264,.068,'#ffffbb'],[.275,0,white]],14)
     // Radial neon-lime lens glow halo in veil
     glowDisc(pivot,.46,'#8aff4a',.34,12,.21)
     glowDisc(pivot,.28,'#dcff82',.42,10,.25)
     for(let j=0;j<8;j++){
       const a=tau*j/8
       gem(pivot(.328*cos(a),.328*sin(a),.058),.016,.016,.016,ink,chrome,white,4)
     }
     for(const h of [-1,1]){
       tri(pivot(-.132,h*.3,.064),pivot(.132,h*.3,.064),pivot(0,h*.49,.064),wave,ice,white)
       patch(f,dir*s*.117,1.65+h*.697,.034,.38,.178,wave,ice)
     }
     // Glowing emerald-green checkmark reader on the NORTH (left) post, clear of z 42.9
     if(s===-1){
       const tick=frame(gx+dir*.245,1.65,z+.15,dir*.92)
       casework(tick,0,0,0,.255,.28,.044,.135,ink,'#0a6d48','#26c97a')
       patch(tick,0,0,.19,.215,.137,'#0d8c52','#2ee87c')
       line([tick(-.074,.005,.143),tick(-.022,-.06,.143),tick(.08,.072,.143)],.024,'#c4ff58',white)
       glowDisc(tick,.24,'#4dff88',.28,10,.146)
     }else{
       // Compact telemetry status strip on south post outer flank
       const tel=frame(gx+dir*.235,1.65,z-.16,dir*2.25)
       casework(tel,0,0,0,.18,.22,.032,.1,ink,navy,petrol)
       patch(tel,0,.04,.11,.035,.103,wave,ice)
       patch(tel,0,-.03,.11,.028,.103,gold,lemon)
     }
     // Bold diagonal hazard stripes over amber scuff plate on approach faces
     patch(f,0,.255,.335,.115,.35,orange,lemon)
     for(let i=-1;i<=1;i++){
       const u=i*.096
       quad(f(u-.052,.2,.353),f(u,.2,.353),f(u+.052,.31,.353),f(u,.31,.353),ink,ink,navy,navy)
     }
   }
 }
 // Beveled tangerine & gold header frame centered cleanly on the SCAN IN plaque (z 41.645)
 for(const s of S){
   for(const y of [3.33,3.752])box(gx+s*.211,y,41.645,.022,.058,2.34,orange)
   for(const z of [40.475,42.815])box(gx+s*.211,3.54,z,.022,.42,.058,gold)
 }
 // Chamfered top crown cap & overhead yellow warning beacon
 box(gx,3.808,41.645,.42,.056,2.85,petrol)
 box(gx,3.842,41.645,.34,.024,2.45,copper)
 {
   const bf=frame(gx,3.854,41.645,W)
   lathe(bf,[[0,.12,navy],[.032,.115,steel],[.042,.092,copper],[.052,.088,orange],
     [.115,.084,gold],[.152,.062,lemon],[.172,0,white]],10)
   glowDisc(frame(gx-.11,3.95,41.645,W),.34,lemon,.38,10,0)
   for(const dz of [-.75,.75])box(gx,3.868,41.645+dz,.11,.028,.14,lemon,0,0,0,true)
 }
 // Under-header glowing cyan reader teeth
 box(gx,3.261,41.645,.27,.028,2.46,ink)
 for(let i=0;i<10;i++){
   const z=40.55+i*.243
   box(gx,3.238,z,.195,.034,.198,wave)
   box(gx,3.218,z,.158,.011,.172,ice,0,0,0,true)
 }
 // Layered translucent cyan scan-curtain veil fanning onto the incoming carton
 out=veil
 for(const [d,aScale] of [[-.042,.85],[0,1.0],[.042,.85]]){
   for(const [p,a] of [
     [[gx+d,3.213,42.44],.24*aScale],[[gx+d,3.213,42.84],.52*aScale],[[gx-.54+d,.52,43.18],.06*aScale],
     [[gx+d,3.213,42.44],.24*aScale],[[gx-.54+d,.52,43.18],.06*aScale],[[gx-.54+d,.52,42.66],.16*aScale],
     [[gx+d,3.213,42.72],.48*aScale],[[gx+d,3.213,42.84],.56*aScale],[[gx-.42+d,.66,43.16],.24*aScale],
     [[gx+d,3.213,42.72],.48*aScale],[[gx-.42+d,.66,43.16],.24*aScale],[[gx-.42+d,.66,43.02],.20*aScale]
   ])vertex(p,'#35fff3',a)
 }
 // Subtle inner laser sweep fan from left iris across the carton
 for(const [p,a] of [
   [[gx-.16,1.65,43.02],.44],[[gx-.42,.82,43.14],.22],[[gx-.42,.52,43.14],.18],
   [[gx-.16,1.65,43.02],.44],[[gx-.42,.52,43.14],.18],[[gx-.24,.58,43.06],.12]
 ])vertex(p,'#6cff9c',a)
 out=solid

 // Four screen prints share one atlas (zero extra draw calls). Keep the Daily Pour
 // wordmark, BLUE COFFEE line and hollow ring-foot cup consistent with 03.png.
 function art(){
   const cv=document.createElement('canvas');cv.width=640;cv.height=448
   const a=cv.getContext('2d')
   const oval=(x,y,w,h,c)=>{a.fillStyle=c;a.beginPath();a.ellipse(x,y,w,h,0,0,tau);a.fill()}
   const poly=(c,...pts)=>{a.fillStyle=c;a.beginPath();for(const p of pts)a.lineTo(...p);a.closePath();a.fill()}
   const text=(t,x,y,font,c,w)=>{a.fillStyle=c;a.font=font;a.fillText(t,x,y,w)}
   for(let j=0;j<4;j++){
     a.save();a.translate(j%2*320,Math.floor(j/2)*224)
     const grad=a.createLinearGradient(0,0,100,224)
     grad.addColorStop(0,['#f0ad78','#381054','#da2831','#83ba29'][j])
     grad.addColorStop(.48,['#ffd39e','#7d1e7f','#ff5b39','#d4f64c'][j])
     grad.addColorStop(1,['#eb9e69','#411145','#af1a37','#a5d431'][j])
     a.fillStyle=grad;a.fillRect(0,0,320,224)
     // Crisp kraft tape seam & subtle border framing
     a.fillStyle='rgba(25,22,47,0.14)';a.fillRect(0,0,320,7);a.fillRect(0,217,320,7)
     if(!j){
       text('The',34,50,'italic bold 36px serif',ink,90)
       for(const [t,y] of [['Daily',108],['Pour',164]])text(t,22,y,'bold 82px serif',ink,158)
       text('B L U E   C O F F E E',25,197,'bold 14px sans-serif',ink,165)
       oval(248,195,30,6,blue);oval(248,159,38,38,'#3765a6');oval(248,154,34,33,'#85bcf0')
       oval(248,157,19,20,'#ffbe86')
       oval(248,96,49,38,blue);oval(248,92,46,34,'#93c8f8')
       a.fillStyle='#fec996';a.fillRect(191,43,112,50)
       oval(248,92,49,11,cream);oval(248,91,45,9,copper);oval(248,94,42,6,blue)
       poly('#143596',[224,0],[244,37],[247,96],[251,96],[254,35],[271,0])
       poly('#6fb7ff',[241,0],[248,37],[249,88],[251,37],[257,0])
       for(let i=0;i<2;i++)poly(blue,[265+i*29,224],[279+i*29,224],[320,167+i*31],[320,151+i*31])
     }else if(j===1){
       // CHROMABYTE crystal shard artwork
       poly('rgba(145,255,252,0.12)',[140,224],[235,62],[300,224])
       text('CHROMABYTE',16,62,'italic 900 50px sans-serif',cream,288)
       for(const [x,y,c,C] of [[242,126,blue,ice],[82,130,orange,lemon],[122,82,'#ff4d2e',pink],[182,98,'#1b87e6',ice],[208,68,'#e00071','#ffb5f2']]){
         poly(c,[x,y],[x+18,y+44],[136,212],[x-25,y+46])
         poly(C,[x,y],[x-2,y+46],[136,212],[x-25,y+46])
         poly(cream,[x,y],[x+18,y+44],[x+9,y+37],[x-25,y+46])
       }
       for(const [x,y] of [[32,120],[61,78],[280,104],[222,188],[74,186],[262,158]])poly(lemon,[x-11,y],[x-2,y-2],[x,y-16],[x+2,y-2],[x+13,y],[x+2,y+2],[x,y+16],[x-2,y+2])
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
     vertex(f((u-.5)*w,(v-.5)*h),white,v?.96:.82)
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

 // Left steel racking banks (i = 0..4) receding to the far bay door
 for(let i=0;i<(ctx.P.streets?0:5);i++){ // the park plan has its own racks and open aisles here
   const x=-56.5+2.42*i
   pool(x,.091,43.36,1.12,.56,ink,.82)
   for(const dx of [-.482,.482]){
     box(x+dx,1.35,43.42,.066,2.56,.07,petrol)
     // Base footplate & steel flange bolts
     box(x+dx,.108,43.41,.11,.045,.11,navy)
     if(i<3)for(const y of [.16,1.03,1.90])gem([x+dx,y-.038,43.36],.014,.014,.012,ink,chrome,white,4)
   }
   // Subtle turquoise/amber bay indicator lamp atop far rack ends
   if(i>0)box(x-.482,2.66,43.42,.044,.044,.044,i%2?lemon:ice,0,0,0,true)
   for(let tier=0;tier<3;tier++){
     const y=.16+tier*.87
     box(x,y-.039,43.393,1.03,.1,.056,navy)
     box(x,y-.083,43.363,.995,.011,.018,steel)
     for(const dx of [-.32,.32])box(x+dx,y-.097,43.401,.21,.014,.072,lemon,0,0,0,true)
     // Warm under-shelf light bounce card across top of bins/cartons
     if(tier>0&&i<3)pool(x,y-.17,43.48,.42,.18,lemon,.18)
     if(!i||tier===1)ctx.sign('W-0'+(1+i*2)+'-'+('CBA'[tier]),x-.251,y-.034,43.36,.34,.084,gold,0,ink)
     for(const face of [0,W,Math.PI/2]){
       const f=frame(x,y+.35,43.9,face), d=face?.481:.477
       const pl=(u,v,w,h,dep,a,b)=>patch(f,u,v,w,h,d+dep,a,b)
       const index=(i+tier)%4
       if(tier===0){
         // Bright yellow heavy ribbed storage bins with recessed hand-grip & charcoal latches
         pl(0,0,.943,.694,0,'#b85a10','#ffd23b')
         pl(0,-.31,.943,.075,.002,'#7c3a0b','#a85212')
         pl(0,.208,.944,.04,.002,copper,orange)
         pl(0,.252,.944,.058,.004,gold,lemon)
         for(const u of [-.385,.385,-.18,.18]){
           pl(u,-.065,.042,.54,.003,orange,lemon)
           pl(u-.021,-.065,.012,.54,.005,copper)
         }
         pl(0,.149,.305,.136,.006,copper,gold)
         pl(0,.165,.26,.088,.008,ink)
         for(const u of [-.352,.352]){
           pl(u,.253,.09,.094,.01,navy,steel)
           pl(u,.238,.055,.024,.013,ink)
         }
         barcode(f,.285,-.245,d+.011,.193,.086)
       }else if(tier===1&&i>0){
         // Turquoise pick trays with gleaming blue ring cups & collectible bots peeking out
         pl(0,0,.942,.693,0,petrol,'#185369')
         pl(0,-.155,.923,.389,.002,'#147889',mint)
         pl(0,.029,.94,.04,.005,wave,ice)
         pl(0,-.027,.22,.065,.008,ink)
         barcode(f,0,-.188,d+.006,.264,.084)
         if(face===0||i===1){
           for(const u of [-.28,0,.28]){
             const p=(a,b,c=0)=>f(u+a,.033+b,d+.007+c)
             if(i===1)cup(p,1.24)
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
     // Deep-background top-shelf variety cartons on banks 2..4 for rich receding skyline
     if(tier===2&&i>=1){
       const cTop=[plum,'#e3488a',gold,orange][i-1]
       const hTop=[.36,.44,.32,.40][i-1]
       box(x+.04,y+.7+hTop/2,44.15,.82,hTop,.78,cTop)
       box(x+.04,y+.7+hTop+.01,44.15,.83,.03,.12,lemon)
     }
     if(!i){
       box(x-.5,y-.045,45.88,.044,.098,4.99,petrol)
       for(let j=1;j<5;j++){
         const f=frame(x-.481,y+.353,43.9+j,W)
         if(tier===2||tier===1&&j===2)print(f,.932,.683,(j+tier)%4)
         else if(tier===1&&(j===1||j===3)){
           // Turquoise pick trays with blue ring cups peeking out on foreground west rack face
           patch(f,0,-.15,.925,.385,0,'#147889',mint)
           patch(f,0,.032,.94,.04,.005,wave,ice)
           patch(f,0,-.025,.21,.062,.008,ink)
           barcode(f,0,-.185,.006,.24,.078)
           for(const u of [-.27,0,.27])cup((a,b,c=0)=>f(u+a,.04+b,.02+c),1.15)
         }else{
           patch(f,0,0,.934,.685,0,tier?petrol:copper,tier?mint:gold)
           patch(f,0,.192,.932,.034,.004,lemon)
           patch(f,0,.123,.273,.071,.004,ink)
           barcode(f,.195,-.176,.005,.225,.108)
         }
         box(x-.51,y-.095,43.9+j,.048,.014,.49,lemon,0,0,0,true)
       }
       // Hanging clipboard manifests with metallic spring clip, hook & cast shadow
       if(tier>0){
         const f=frame(x-.522,y-.23,43.46,W)
         patch(f,.014,-.014,.182,.284,-.006,ink)
         patch(f,0,0,.176,.276,0,'#c6a39a',cream)
         patch(f,0,-.006,.152,.222,.002,white)
         patch(f,0,.132,.094,.048,.004,navy,chrome)
         line([f(-.024,.152,.006),f(0,.196,.006),f(.024,.152,.006)],.006,steel,chrome)
         for(let j=0;j<5;j++){
           patch(f,-.016,.076-.036*j,.092,.018,.004,[plum,orange,steel,wave,gold][j])
           patch(f,.048,.076-.036*j,.026,.018,.004,j%2?mint:pink)
         }
       }
     }
   }
 }

 // Distant autonomous flatbed parcel tug staged in the deep north bay past Rack 4.
 // Footprint z ∈ [43.03, 43.53] stays strictly clear of the 1.8 m cart lane (z 41.1..42.9).
 if(!ctx.P.streets){
   const tx=-45.65, tz=43.28, tf=frame(tx,0,tz,0)
   pool(tx,.092,tz,.62,.38,ink,.82)
   pool(tx-.54,.092,tz,.38,.22,ice,.32)
   // Four chunky caster wheels with gold hubs
   for(const sx of [-.32,.32])for(const sz of [-.20,.20]){
     lathe((u,h,v)=>[tx+sx+u,.165+v,tz+sz+h],[[-.035,0,gold],[-.032,.068,ink],[.032,.068,navy],[.035,0,gold]],8)
   }
   // Orange beveled flatbed chassis with petrol bumper trim
   box(tx,.265,tz,.88,.085,.48,orange)
   box(tx,.23,tz,.92,.038,.50,petrol)
   // Glowing cyan front navigation sensor bar & rear push-bar hoop
   box(tx-.465,.265,tz,.022,.042,.36,ice,0,0,0,true)
   line([[tx+.42,.30,tz-.20],[tx+.42,.82,tz-.20],[tx+.42,.82,tz+.20],[tx+.42,.30,tz+.20]],.02,steel,chrome)
   // Amber rear status beacon
   gem([tx+.42,.87,tz],.036,.042,.036,copper,gold,lemon,6)
   // Loaded cargo: printed Daily Pour carton + bright yellow tote + violet parcel
   const cf=frame(tx-.14,.53,tz,W)
   box(tx-.14,.53,tz,.44,.44,.42,'#f2a86f')
   print((u,v)=>cf(u,v,.224),.42,.40,0)
   box(tx+.22,.46,tz,.28,.30,.38,gold)
   box(tx+.22,.62,tz,.29,.032,.40,lemon)
   box(tx+.22,.72,tz,.24,.18,.32,plum)
 }

 // Shutter on the west return of OPS0, leaving the south lift door free.
 for(let j=0;j<23;j++){
   const y=.23+.171*j
   patch(frame(-44.202,y,42,W),0,0,3.38,.17,0,j%2?'#22203d':'#2a264a','#51456a')
 }
 stamp(frame(-44.216,1.93,42,W),0,0,0,1.24)
 // Recessed overhead roller hood & amber bay header beacon
 box(-44.32,4.08,42,.34,.32,3.56,navy)
 box(-44.49,3.96,42,.04,.07,3.38,petrol)
 box(-44.50,4.08,42,.03,.08,1.15,lemon,0,0,0,true)
 // Twin illuminated jamb safety columns with warm amber halos
 for(const s of S){
   const jz=42+s*1.603
   box(-44.22,2.05,jz,.13,3.88,.19,petrol)
   box(-44.27,.38,jz,.14,.58,.22,navy)
   for(const y of [.64,3.24]){
     box(-44.30,y,jz,.048,.48,.115,gold)
     box(-44.325,y,jz,.026,.42,.088,lemon,0,0,0,true)
     glowDisc(frame(-44.34,y,jz,W),.46,orange,.32,10,0)
   }
 }
 pool(-44.74,.091,42,.68,2.24,orange,.30)
 shadowBand(-44.72,-44.20,.09,40.3,43.7,ink,.42)

 // Glowing violet/magenta connecting corridor glimpse south of the bay door (z 38.9..40.0)
 {
   const cz=39.48
   box(-44.22,1.38,cz-.54,.14,2.62,.12,petrol)
   box(-44.22,1.38,cz+.54,.14,2.62,.12,petrol)
   box(-44.24,2.68,cz,.18,.16,1.22,navy)
   patch(frame(-44.19,1.38,cz,W),0,0,.96,2.52,0,'#4f1f6e','#c850d6')
   patch(frame(-44.20,1.42,cz,W),0,0,.58,2.24,0,'#7b2ea3','#ff8cf0')
   box(-44.27,2.56,cz,.04,.06,.92,'#ff9cf4',0,0,0,true)
   pool(-44.65,.091,cz,.68,.62,'#d45cff',.32)
 }

 // Overhead indigo ceiling trusses, purlins & receding warm industrial pendant rows
 for(const x of [-54.9,-51.12,-47.37,-44.59]){
   box(x,4.51,41.4,.124,.112,8.78,'#383364')
   for(let j=0;j<10;j++){
     rod([x,j%2?4.54:5.18,37.1+j*.86],[x,j%2?5.18:4.54,37.96+j*.86],.068,navy,'#433e78',.059,4)
   }
   // Twin industrial linear warm-amber pendant fixtures suspended below each truss
   for(const pz of [39.6,42.3]){
     for(const dz of [-.75,.75])rod([x,4.36,pz+dz],[x,4.52,pz+dz],.018,steel,navy)
     box(x,4.35,pz,.22,.07,1.88,petrol)
     box(x,4.305,pz,.14,.032,1.76,orange)
     box(x,4.285,pz,.10,.022,1.68,lemon,0,0,0,true)
   }
 }
 for(const z of [38,40.7,43.29,45.8])box(-50.6,4.64,z,12.6,.136,.119,navy)
 box(-50.61,4.09,44.8,12.63,.17,.136,petrol)
 box(-50.61,4.034,44.724,12.63,.025,.026,orange)
 for(const x of [-56.1,-53,-49,-45])rod([x,4.12,44.8],[x,5.18,44.8],.05,steel,navy)

 // Pneumatic return tube overhead on the right, from label bench to lift diverter
 for(const z of [37.42,37.744])rod([-54.4,3.21,z],[-44.7,3.21,z],.014,lilac)
 out=veil
 for(let i=0;i<10;i++){
   const a=tau*i/10,b=tau*(i+1)/10
   for(const [x,t] of [[-54.41,a],[-44.7,a],[-44.7,b],[-54.41,a],[-44.7,b],[-54.41,b]])
     vertex([x,3.21+.174*sin(t),37.58+.174*cos(t)],i===1?ice:i===2?'#99b2ff':lilac,i===1?.56:i===2?.24:.15)
 }
 out=solid
 for(let i=0;i<6;i++){
   const x=-54.4+i*1.92
   rod([x,3.21,37.58],[x+.12,3.21,37.58],.196,copper,lemon,.196,9)
   if(i===5)continue
   lathe((u,h,v)=>[x+h,3.21+u,37.58+v],[[.45,0,orange],[.52,.12,lemon],[.6,.12,gold],
     [.61,.122,blue],[.96,.122,i%2?pink:wave],[.97,.12,gold],[1.05,.112,lemon],[1.12,0,orange]],8)
 }
 box(-54.51,3.12,37.528,.32,.58,.45,navy)
 box(-44.545,3.22,37.521,.4,.66,.49,petrol)
 for(const x of [-54.51,-44.545])rod([x,2.08,37.52],[x,3,37.52],.128,petrol,steel)

 // Shaded packing cubbies above the QA return. The STOCK CONTROL plaque stays clear.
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
 // Articulated task lamps with warm translucent downward light cones
 for(const x of [-52.22,-50.26]){
   line([[x,2.18,37.81],[x,2.68,37.84],[x-.252,2.79,38.42],[x-.252,2.67,38.45]],.032,ink,gold)
   gem([x,2.68,37.84],.075,.075,.075,copper,orange)
   lathe(frame(x-.252,2.63,38.45),[[-.146,0,white],[-.146,.191,lemon],[-.12,.2,gold],[.035,.094,petrol],[.065,0,ink]])
   pool(x-.25,1.108,38.28,.54,.34,lemon,.36)
   out=veil
   for(let i=0;i<8;i++){
     const a=i*tau/8,b=(i+1)*tau/8
     vertex([x-.252+.16*cos(a),2.49,38.45+.16*sin(a)],lemon,.24)
     vertex([x-.252+.46*cos(a),1.15,38.30+.34*sin(a)],lemon,0)
     vertex([x-.252+.46*cos(b),1.15,38.30+.34*sin(b)],lemon,0)
   }
   out=solid
 }
 // Dressed counter cabinet fronts
 for(let i=0;i<6;i++){
   const f=frame(-53.09+i*.594,.57,38.455,Math.PI)
   patch(f,0,0,.583,.91,0,navy,'#454267')
   patch(f,0,.31,.217,.032,.002,chrome)
 }
 // Illuminated STOCK CONTROL desktop monitors (dressing crewfit terminals at -52.7, -51.3)
 for(const [mx,accent] of [[-52.7,ice],[-51.3,mint]]){
   // Beveled sun-hood around monitor bezel
   box(mx,1.635,38.07,.62,.028,.12,petrol)
   for(const s of S)box(mx+s*.305,1.41,38.07,.026,.45,.11,petrol)
   // Crisp illuminated screen UI panel & status LEDs
   box(mx,1.41,38.112,.51,.33,.008,'#134866',0,0,0,true)
   box(mx-.12,1.50,38.118,.21,.035,.006,accent,0,0,0,true)
   box(mx+.11,1.50,38.118,.15,.035,.006,lemon,0,0,0,true)
   for(let k=0;k<3;k++)box(mx-.05+k*.03,1.41-.06*k,38.118,.34-.06*k,.022,.006,k===1?gold:accent,0,0,0,true)
   gem([mx+.24,1.235,38.11],.012,.012,.012,mint,white,white,4)
   pool(mx,1.109,38.28,.36,.22,accent,.22)
 }
 // Colorful desktop clipboard, yellow tape dispenser & shipping sticker stack
 {
   const cf=frame(-53.02,1.114,38.34,.24)
   patch((u,v,d)=>cf(u,d,v),0,0,.20,.27,0,copper,'#cf8456')
   patch((u,v,d)=>cf(u,d,v),0,-.006,.165,.22,.005,white)
   patch((u,v,d)=>cf(u,d,v),0,.12,.085,.032,.009,navy,chrome)
   for(let j=0;j<4;j++)patch((u,v,d)=>cf(u,d,v),-.01,.06-.042*j,.115,.018,.008,[wave,pink,gold,mint][j])
   // Yellow tape dispenser & colorful sticker pad
   box(-52.32,1.145,38.37,.13,.075,.062,gold)
   box(-52.27,1.135,38.37,.04,.04,.054,ink)
   for(let k=0;k<3;k++)box(-52.18,1.112+k*.009,38.40,.085,.008,.07,[pink,lemon,ice][k])
 }
 // Red pallet jack (sculpted hydraulic head, chrome piston & forks)
 for(const s of S){
   box(-54.2+s*.205,.146,38.605,.12,.042,.78,steel)
   box(-54.2+s*.205,.169,38.605,.09,.008,.72,chrome)
   rod([-54.2+s*.226,.31,38.115],[-54.2,.65,37.93],.055,copper,'#ff4733')
 }
 box(-54.2,.27,37.96,.52,.22,.36,'#e3362b')
 rod([-54.2,.36,37.96],[-54.2,.58,37.94],.045,steel,chrome)
 // Rejected cracked cup in coral tray & raised glowing dial scale with red needle
 box(-53.233,1.119,38.26,.373,.038,.423,'#e63d55')
 for(const s of S){
   box(-53.233+s*.181,1.155,38.26,.022,.065,.432,pink)
   box(-53.233,1.155,38.26+s*.204,.372,.065,.021,orange)
 }
 cup(frame(-53.227,1.14,38.254,W-.24),1.17,true)
 // Raised scale dial bezel & luminous lemon dial face
 lathe(frame(-52.0,1.145,38.25),[[0,.165,petrol],[.022,.158,navy],[.026,.132,lemon],[.027,0,cream]],12)
 for(let j=0;j<11;j++){
   const a=j*tau/11
   rod([-52+.095*cos(a),1.174,38.25+.095*sin(a)],[-52+.118*cos(a),1.174,38.25+.118*sin(a)],.005,navy)
 }
 rod([-52,1.176,38.25],[-52.061,1.176,38.18],.009,'#dc3230')
 // Open padded shipper with two blue ring cups & waiting sealed order
 {
   const f=frame(-51.665,1.105,38.29,W)
   box(-51.665,1.154,38.29,.42,.104,.394,'#725675')
   for(const s of S){
     box(-51.665+s*.208,1.209,38.29,.026,.207,.416,'#ec9559')
     box(-51.665,1.209,38.29+s*.197,.418,.207,.027,'#ffba73')
     quad(f(s*.205,.2,-.21),f(s*.205,.2,.21),f(s*.31,.294,.21),f(s*.31,.294,-.21),orange,gold,cream,gold)
     cup(frame(-51.665+s*.095,1.203,38.29,W),.92)
   }
   stamp(f,0,.116,.224,.104)
   box(-52.498,1.224,38.302,.35,.248,.328,'#faac65')
   box(-52.498,1.354,38.302,.066,.005,.325,copper)
   print(frame(-52.677,1.224,38.302,W),.326,.241,0)
 }

 // Hovering emerald/copper Tanglefin freight courier on the overhead guide rail
 {
   const f=frame(-55.99,3.48,44.8,-.43)
   // Rail trolley clamp gripping the guide rail at y = 4.09
   box(-55.99,4.06,44.8,.28,.13,.22,navy)
   box(-55.99,4.03,44.71,.22,.05,.04,lemon,0,0,0,true)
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
     glowDisc((u,v,d)=>f(s*(.54+d),v,u),.22,lemon,.32,10,0)
     for(let i=0;i<5;i++)gem(f(s*(.06+i*.066),.079,.444-.024*i),.015,.014,.015,copper,gold,lemon,4)
     const gripper=[f(.083*s,-.084,.386),f(.22*s,-.169,.49),f(.299*s,-.31,.467),f(.244*s,-.385,.43),f(.189*s,-.414,.48)]
     line(gripper,.034,'#c71e7b',pink)
     for(const p of gripper)gem(p,.042,.043,.039,plum,pink,'#ffb7be',5)
   }
   casework(f,0,-.508,.19,.531,.266,.029,.262,'#a55a3a','#f9b577',gold)
   for(const u of [-.169,.169])patch(f,u,-.51,.028,.249,.456,navy)
   stamp(f,0,-.502,.456,.134)
 }

 // Cute autonomous blueberry/yellow one-wheel sorter-bot & incoming Daily Pour carton.
 // Kept in crew/held so figures toggle cleanly, staying clear of z 41.1..42.9.
 out=crew
 if(!ctx.P.streets){
   const f=frame(-55.927,.087,43.179,-.37)
   footShadow(-55.927,.091,43.179,.34,.25,ink)
   const axle=(u,h,v)=>f(h,.197+u,v)
   lathe(axle,[[-.146,0,orange],[-.142,.152,gold],[-.112,.194,navy],[.088,.199,ink],[.129,.176,navy],[.148,.144,gold],[.15,0,copper]],12)
   for(let j=0;j<12;j++){
     const a=tau*j/12
     line([axle(.19*cos(a),-.112,.19*sin(a)),axle(.196*cos(a+.18),0,.196*sin(a+.18)),axle(.19*cos(a),.112,.19*sin(a))],.015,'#504563','#7a7091')
   }
   // Blueberry torso with yellow collar trim
   casework(f,0,.441,-.117,.292,.248,.056,.24,ink,blue,gold)
   casework(f,0,.697,-.095,.52,.382,.092,.226,navy,blue,lilac)
   // Yellow brow trim strip & bright pale-lemon face visor
   patch(f,0,.892,.36,.032,.13,gold,lemon)
   casework(f,0,.699,.127,.448,.31,.072,.048,ink,'#fff562',petrol)
   for(const s of S){
     // Cheeky sideways > < pixel eyes
     line([f(s*.138,.754,.182),f(s*.066,.708,.182),f(s*.118,.656,.182)],.018,ink)
     gem(f(s*.248,.684,-.038),.068,.094,.096,copper,orange,lemon)
     gem(f(s*.300,.684,-.038),.034,.062,.064,petrol,wave,ice)
   }
   // Happy little pixel smile curve
   line([f(-.048,.618,.182),f(0,.602,.182),f(.048,.618,.182)],.012,ink)
   line([f(-.072,.879),f(-.125,1.018),f(-.238,1.026)],.018,copper,gold)
   gem(f(-.238,1.026),.048,.048,.048,gold,lemon,white)
   barcode(f,.022,.858,.148,.154,.074)
   // Held Daily Pour carton angled into the cyan scan curtain
   if(!ctx.P.streets){const carton=frame(-55.595,.655,43.123,-.475)
   casework(carton,0,0,-.103,.38,.286,.018,.202,copper,'#ffa56d',lemon)
   print((u,v)=>carton(u,v,.101),.363,.267,0)
   stamp((u,v,d)=>carton(.192,v,u),0,0,.002,.082)
   barcode((u,v,d)=>carton(u,.144,-v),0,0,0,.187,.091)
   for(const s of S){
     const elbow=f(s*.15,.364,.126), wrist=carton(s*.178,-.072,.052)
     rod(f(s*.14,.453,.05),elbow,.046,navy,lilac)
     rod(elbow,wrist,.048,blue,lilac)
     gem(elbow,.054,.054,.054,ink,steel)
     gem(wrist,.054,.056,.054,copper,orange,lemon)
     line([carton(s*.163,.007,.112),carton(s*.207,-.064,.102),carton(s*.151,-.113,.111)],.02,orange,lemon)
   }}
 }

 // Two separated, expressive alien clerks at the STOCK CONTROL counter (people group):
 // Tall coral/orchid-crested supervisor (east, x -50.68) & squat 3-eyed mint clerk (west, x -52.95).
 for(const tall of [true,false]){
   const x=tall?-50.68:-52.95, z=tall?38.76:38.74
   const f=frame(x,0,z,W), skin=tall?'#ff62b4':mint, shade=tall?'#a12d8e':'#128f83', light=tall?'#ffaddd':'#c1ffd1'
   const y=tall?2.04:1.62, shoulder=tall?1.62:1.32
   footShadow(x,.091,z,.28,.26,ink)
   for(const s of S){
     gem(f(s*.12,.167,.039),.166,.083,.093,ink,petrol)
     rod(f(s*.12,.17),f(s*.105,.86),.062,petrol,navy,.107,6)
   }
   lathe(f,[[.704,.208,ink],[.879,tall?.188:.246,navy],[1.058,.208,petrol],[shoulder-.13,.236,navy],[shoulder,.173,steel],[shoulder+.05,.109,gold]])
   // Bright butter-yellow apron piping, winged badge & personal enamel pins
   for(const s of S)line([f(.083*s,1.12,.186),f(.121*s,shoulder-.13,.19),f(.137*s,shoulder,.099)],.014,gold,lemon)
   stamp(f,0,shoulder-.161,.242,.096)
   gem(f(-.157,shoulder-.099,.195),.022,.034,.032,copper,orange,cream)
   gem(f(.148,shoulder-.115,.198),.018,.024,.024,wave,ice,white)
   rod(f(0,shoulder+.034),f(.06,y-.072,.057),.085,shade,skin,.074)
   gem(f(.053,y,.057),.198,.231,tall?.194:.263,shade,skin,light,9)
   const mouth=f(.13,y-.089,.225)
   gem(mouth,.022,.044,.074,plum,black)
   gem(f(.13,y-.105,.242),.018,.018,.048,orange,pink)
   if(tall){
     // Swept 5-tendril coral/orchid ribbon crest
     for(let j=0;j<5;j++){
       const p=[f(.06,y+.14),f(-.045,y+.315-j*.046,-.078),f(-.228,y+.312-j*.072,-.115),f(-.335,y+.235-j*.105),f(-.402,y+.282-j*.124,.058)]
       for(let k=1;k<5;k++)rod(p[k-1],p[k],[0,.078,.070,.048,.034][k],shade,j%2?'#ff78a2':skin,[0,.070,.048,.034,.005][k])
     }
     for(const s of S){
       const u=.059+s*.097
       gem(f(u,y+.04,.199),.033,.076,.069,shade,cream,white)
       gem(f(u+.024,y+.026,.221),.031,.059,.046,plum,black)
       gem(f(u+.02,y+.042,.251),.012,.015,.015,white)
       line([f(u-.051,y+.096,.215),f(u+.005,y+.123,.213),f(u+.07,y+.104,.209)],.014,plum)
     }
     // Hinged twin-lens brass & glowing amber inspection goggles on brow
     line([f(-.131,y+.025,.068),f(-.105,y+.105,.228),f(.19,y+.095,.275)],.013,copper,gold)
     for(const u of [.03,.175]){
       lathe((a,h,b)=>f(u+a,y+.072+b,h),[[.232,.094,copper],[.254,.102,lemon],[.282,.088,orange],[.296,.074,cream],[.29,.064,gold]],12)
       gem(f(u+.024,y+.105,.302),.011,.02,.018,cream,white)
     }
     // Blue ring-foot cup held aloft for inspection
     cup((u,v,d)=>f(.38+u,1.62+v,.22+d),1.28)
   }else{
     // Sideways tangerine cap with gold brim & star button
     lathe((u,h,v)=>f(u-.045,y+.154+h-.2*u,v-.052),[[0,.246,copper],[.02,.25,gold],[.124,.195,orange],[.174,.076,gold],[.184,0,copper]],9)
     gem(f(.185,y+.122,-.077),.178,.038,.194,copper,orange,gold)
     gem(f(-.045,y+.34,-.052),.03,.024,.03,gold,lemon,white,6)
     for(let i=-1;i<=1;i++){
       const u=i*.155+.036,h=y+(i?.046:.134)
       gem(f(u,h,.218),.092,.109,.107,shade,mint,light)
       gem(f(u+.017,h,.26),.079,.086,.089,plum,ink,black)
       gem(f(u+.005,h+.033,.334),.021,.026,.024,white)
       gem(f(u+.045,h-.024,.331),.009,.011,.013,ice)
     }
     // Desktop label printer feeding a curling white barcode ribbon into the mint clerk's hand
     casework(f,.41,1.19,-.065,.21,.22,.045,.162,navy,petrol,steel)
     const paper=[[.385,1.28,.085],[.375,1.40,.144],[.352,1.445,.234],[.328,1.422,.328],[.312,1.34,.384]]
     for(let j=1;j<paper.length;j++){
       const p=(k,s)=>f(paper[k][0]+s*.065,paper[k][1],paper[k][2])
       quad(p(j-1,-1),p(j-1,1),p(j,1),p(j,-1),cream,cream,white,white)
       rod(p(j,-.69),p(j,.69),.006,navy)
     }
   }
   for(const s of S){
     const a=f(s*.159,shoulder-.049,.047),b=f(s*.201,shoulder-.25,.24)
     const hand=tall?f(s<0?.29:.465,s<0?1.685:1.735,s<0?.28:.16):f(s<0?.295:.39,s<0?1.35:1.275,s<0?.385:.11)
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
