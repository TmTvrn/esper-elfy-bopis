// The postmaster figure of Star Post and the flat packs around it.
import {ctx,sin,cos} from '../../core/scene-context.mjs'
import {TAU,batch,CREAM,INK,face,W,deep,GOLD,teal,PI,shine,amber,compass,PLUM,bronze} from './star-post-shapes.mjs'
import * as T from 'three'
import {requestRedraw} from '../../core/redraw.mjs'
import cookieArt from '../../../assets/logos/quantum-carton.png?inline'
import {dispatchClerk} from './dispatch-clerk.mjs'

// Midnight Mail samples, one 288px WebP from study/post/new-makers.png.
// Six 96 x 144 cells in the source's original order. Leave 2px inside each
// print to keep adjacent inks out of the lower mip levels at grazing angles.
export function pack(b,prints,F,id,w,h,depth){
 const color=['#ffaf24','#8322c4','#215fc6','#f63126','#7ae1e9','#cf179d'][id]
 const lid=['#ffe590','#d08aff','#96e7ff','#ff9548','#eaffff','#ff78de'][id]
 const at=(u,v,d=0)=>F(u*w,v*h,d*depth)
 const fold=id===5||id===3,top=fold?.91:.97
 b.quad(at(-.5,0,-1),at(.5,0,-1),at(.5,top,-1),at(-.5,top,-1),color,.31,.33,.72,.7)
 for(const s of [-.5,.5]){
   b.quad(at(s,0,-1),at(s,0),at(s,top),at(s,top,-1),color,.45,.7,1,.58)
   if(fold)b.tri(at(s,top,-1),at(s,top),at(s,.99,-.48),lid,.5,1,.7)
 }
 if(fold){
   for(const d of [-1,0])b.quad(at(-.5,top,d),at(.5,top,d),at(.5,.99,-.48),at(-.5,.99,-.48),color,1,.7,1.2,1.5)
   b.quad(at(-.51,.975,-.47),at(.51,.975,-.47),at(.51,1,-.47),at(-.51,1,-.47),lid)
 }else{
   b.quad(at(-.5,top),at(.5,top),at(.5,1),at(-.5,1),lid)
   b.quad(at(-.5,1),at(.5,1),at(.5,1,-1),at(-.5,1,-1),lid,1,1,.61,.72)
 }
 prints.quad(at(-.5,0),at(.5,0),at(.5,top),at(-.5,top),'#ffffff',.75,.85,1.1,1)
 const u=id%3/3,v=id<3?.5:0,a=u+2/288,c=u+94/288,d=v+2/288,e=v+142/288
 prints.uv.push(a,d,c,d,c,e,a,d,c,e,a,e)
}
export function postmaster(b,glass,prints){
 const {box,put}=ctx
 const petrol='#103356',lapis='#273c93',rose='#ff5283',peach='#ff9346',mint='#77ffdc'
 const offset=(F,x,y,d)=>(u,v,t=0)=>F(x+u,y+v,d+t)
 const patch=(F,w,h,c,k=.7)=>b.quad(F(-w,-h),F(w,-h),F(w,h),F(-w,h),c,k,k,1.14,1)
 // Tapered cross sections. A single triangle at each pole avoids folded quads.
 function rings(F,rows,n=10){
   const p=([y,r,d,,z=0],i)=>F(r*sin(i*TAU/n),y,z+d*cos(i*TAU/n))
   for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
     const a=rows[j-1],c=rows[j],k=.82+.16*cos(i*TAU/n)+.13*sin(i*1.85)
     if(a[1])b.tri(p(a,i),p(a,i+1),p(c,i),c[3],k*.81,k*.73,k*1.2)
     if(c[1])b.tri(p(c,i),p(a,i+1),p(c,i+1),c[3],k*1.2,k*.73,k)
   }
 }
 const cap=(F,profile,n)=>rings((x,y,z)=>F(y,x,z),profile.map(([y,r,c])=>[y,r,r,c]),n)
 function pebble(F,x,y,d,w,h,t,c,n=7,hi=c){
   rings(offset(F,x,y,d),[[-h,0,0],[-h*.36,w*.88,t*.88,c],[h*.28,w,t,c],[h,0,0,hi]],n)
 }
 // A swept strip of facets. Use the same angular seam all along a curved limb.
 function cord(path,c,n=6){
   const v=path.map(([p])=>new T.Vector3(...p))
   let last,up=new T.Vector3(0,0,1)
   for(let i=0;i<path.length;i++){
     const dir=v[Math.min(v.length-1,i+1)].clone().sub(v[Math.max(0,i-1)]).normalize()
     if(Math.abs(dir.dot(up))>.975)up=new T.Vector3(1,0,0)
     const side=dir.clone().cross(up).normalize()
     up=side.clone().cross(dir)
     const r=path[i][1],row=Array.from({length:n},(_,j)=>v[i].clone()
       .addScaledVector(up,cos(TAU*j/n)*r).addScaledVector(side,sin(TAU*j/n)*r).toArray())
     if(last)for(let j=0;j<n;j++){
       const k=(j+1)%n,f=.83+.37*sin(TAU*j/n)
       b.quad(last[j],last[k],row[k],row[j],path[i][2]||c,f*.84,f,f*1.19,f)
     }
     last=row
   }
 }
 const stitch=(p,q,r,c)=>cord([[p,r],[q,r]],c,4)
 // One 256-square sheet for the small pieces of type, including the existing
 // Quantum Cookies art. The midnight packs still sample the original atlas.
 const cv=document.createElement('canvas')
 cv.width=cv.height=256
 const a=cv.getContext('2d'),labels=batch('Register 8 | prices and woven labels')
 const texture=new T.CanvasTexture(cv)
 texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=4
 function print(F,w,h,x,y,s,t){
   labels.quad(F(-w,-h),F(w,-h),F(w,h),F(-w,h),'#fff',.92,.97,1.12,1)
   const u=(x+1)/256,v=(x+s-1)/256,l=1-(y+t-1)/256,m=1-(y+1)/256
   labels.uv.push(u,l,v,l,v,m,u,l,v,m,u,m)
 }
 function type(str,x,y,w,h,font,fg,bg){
   a.fillStyle=bg;a.fillRect(x,y,w,h)
   a.textAlign='center';a.textBaseline='middle';a.font=font
   a.fillStyle=fg;a.fillText(str,x+w/2,y+h*.54,w*.89)
 }
 type('$28',0,0,144,82,'italic bold 65px serif',CREAM,'#006477')
 for(let i=0;i<2;i++)type('$'+(i+2),144,47*i,112,47,'900 42px sans-serif',INK,'#ffe9bb')
 type('Mintkind',0,82,144,59,'italic bold 38px serif',CREAM,'#08716e')
 a.fillStyle='#16132b';a.fillRect(0,141,132,78)
 for(const [j,line] of ['FUZZY','THEORY'].entries())for(const [i,ch] of [...line].entries()){
   a.font='900 36px sans-serif';a.fillStyle=['#419df7',peach,CREAM,rose,'#51f0df','#fd85ae'][j?[3,4,2,3,1,4][i]:i]
   a.fillText(ch,66+(i-(line.length-1)*.5)*21,162+j*36,19)
 }
 a.fillStyle='#49127e';a.fillRect(132,141,124,115)
 const art=new Image()
 art.onload=()=>{a.drawImage(art,135,143,118,109);texture.needsUpdate=true;requestRedraw()}
 art.src=cookieArt

 // Postal automaton on its original swivel. The cheek planes and the visor
 // dip together so the eye line meets the hood just below the chin.
 const R=face(-18.074,1.235,5.003,W-.24)
 const H=(x,y,d=0)=>R(x,.654+y*.984-d*.178,y*.178+d*.984)
 rings(R,[[0,.19,.19],[.079,.19,.19,deep],[.091,.177,.17,GOLD],[.141,.15,.15,petrol],
   [.327,.214,.181,'#132952'],[.39,.226,.17,petrol],[.45,.114,.112,teal]],12)
 rings(H,[[-.247,0,0],[-.212,.136,.117,'#ffc584'],[-.141,.226,.191,'#66cfbb'],
   [-.055,.269,.227,'#31bcb9'],[.04,.278,.239,'#43dccc'],[.124,.249,.22,mint],
   [.19,.199,.17,'#229aab'],[.229,0,0,teal]],14)
 function expression(F,w,h,d,kid=false){
   for(const s of [-1,1]){
     // Raised almond lenses on tangent planes with cream and blue catchlights.
     const lens=(u,v,t=0)=>F(s*w*.41+u,v-.001,d*.914+t-u*s*.39)
     const p=(i,r,t)=>lens(w*r*.217*sin(i*PI/6),h*r*.321*cos(i*PI/6),t)
     for(let i=0;i<12;i++){
       b.quad(p(i,1,-.008),p(i+1,1,-.008),p(i+1,.87,.014),p(i,.87,.014),'#190e37')
       b.tri(p(i,.87,.014),p(i+1,.87,.014),lens(0,0,.027),kid?'#571567':'#251944',.56,.94,1.35)
     }
     pebble(lens,(kid?.05:-.052)*w,.124*h,.026,w*.057,h*.084,.006,CREAM,6)
     pebble(lens,-.051*w,-h*.167,.022,w*.034,h*.025,.005,'#bbafff',5)
     const cheek=(u,v)=>F(s*w*.619+u,-h*.355+v,d*.718-s*u*.73+v*.41)
     b.quad(cheek(-.029,0),cheek(-.01,.022),cheek(.033,.008),cheek(.01,-.024),kid?'#fc644d':rose)
   }
   const lip=(x,y,t=0)=>F(x*w,y*h,d*(1.115+y*.38)+t)
   b.tri(lip(-.247,-.275),lip(.221,-.275),lip(.096,-.622),'#521029')
   b.tri(lip(-.247,-.275),lip(.151,-.275),lip(-.106,-.339,.001),CREAM)
   b.tri(lip(.096,-.622),lip(-.021,-.509,.002),lip(.144,-.475,.002),'#ff535d')
 }
 expression(H,.268,.24,.234)
 for(const s of [-1,1]){
   const web=[[.238,-.02,.052],[.44,-.082,-.076],[.469,.023,-.037],[.512,.12,-.087],
     [.485,.191,-.048],[.514,.353,-.096]]
   const tip=(i,t=0)=>H(s*web[i][0],web[i][1],web[i][2]+t)
   for(let i=1;i<5;i++){
     b.tri(tip(0),tip(i),tip(i+1),['','#be165c','#ff3097','#b21679','#ff65ad'][i],.44,1,1.32)
     stitch(tip(i),tip(i+1),.008,peach)
   }
   for(const i of [1,3,5])stitch(tip(0,.006),tip(i,.004),.009,shine)
   pebble(H,s*.514,.353,-.096,.016,.032,.016,'#fff17c',5)
   b.tri(R(s*.115,.444,.122),R(s*.176,.376,.137),R(s*.037,.284,.192),GOLD,.77,1,1.42)
   pebble(R,s*.189,.367,.03,.102,.054,.115,amber,8,shine)
 }
 for(const y of [.181,.246,.306])pebble(R,0,y,.18,.015,.016,.012,GOLD,5)
 rings(H,[[.145,0,0],[.155,.269,.264,petrol,.076],[.168,.272,.267,shine,.076],
   [.18,.215,.207,deep],[.201,.217,.207,GOLD],[.235,.225,.215,petrol],
   [.311,.282,.25,'#0b4363',-.021],[.322,.275,.25,'#62b0ba',-.025],[.323,0,0,deep]],14)
 compass(b,offset(H,0,.25,.224),.064,.069,.027)
 const G=face(-18.245,1.285,5.31,W+.345)
 // Arm endpoints are measured on the carton so the hands stay under its rim.
 for(const s of [-1,1]){
   const elbow=s>0?[-18.315,1.458,4.785]:R(-.263,.23,.078)
   const grip=s>0?.088:-.028,hand=G(s*.266,.071,grip)
   const mix=k=>elbow.map((v,i)=>v*(1-k)+hand[i]*k)
   cord([[R(s*.184,.36,.036),.081],[elbow,.078],[mix(.62),.069],[mix(.67),.077,shine],
     [mix(.87),.077,GOLD],[mix(.91),.064,amber],[hand,.052,'#38bebc']],petrol,8)
   pebble(G,s*.259,.066,grip,.052,.062,.07,'#26b9b2',7,mint)
   pebble(G,s*.237,.099,grip+.047,.046,.022,.031,mint)
   for(let j=0;j<2;j++)pebble(G,s*(.228+.009*j),.019+.033*j,grip+.052,.054,.021,.023,'#4bc8c5',6,mint)
 }

 // Shallow, ribboned presentation carton with a folded violet liner.
 const orchid='#b21883'
 box(...G(0,.013),.46,.026,.224,orchid,0,W+.345,0,true)
 patch(offset(G,0,.158,-.11),.228,.158,orchid)
 patch(offset(G,0,.162,-.106),.216,.144,'#411234')
 patch(offset(G,0,.053,.112),.23,.053,orchid)
 patch(offset(G,0,.103,.113),.23,.005,rose)
 patch(offset(G,0,.026,.114),.23,.009,amber)
 for(const s of [-1,1]){
   const e=(y,z)=>G(s*.23,y,z)
   b.quad(e(0,-.112),e(0,.112),e(.106,.112),e(.315,-.112),orchid,.56,.74,1.22,1)
   stitch(e(.106,.112),e(.315,-.112),.005,'#ff88b0')
   patch(offset(G,s*.149,.054,.116),.018,.054,GOLD)
   compass(b,offset(G,s*.149,.061,.12),.029,.035,.01)
 }
 // Two crossed scarf coils, a ribbed cobalt hood and the matching little clip.
 function plush(F,scale,clip){
   const P=(u,y,t=0)=>F(u*scale,y*scale,t*scale)
   const hood=clip?'#dfed26':'#24408d',scarf=clip?'#bbce13':'#7f2857'
   pebble(P,0,.084,0,.155,.076,.089,hood,9)
   pebble(P,0,.197,-.018,.145,.124,.093,hood,12,clip?'#fffb73':'#527cf6')
   pebble(P,0,.199,.04,.098,.084,.046,'#ffe3b2',10,'#fff6db')
   for(const s of [-1,1]){
     pebble(P,s*.047,.205,.081,.017,.02,.011,'#201022',7)
     pebble(P,s*.047-.004,.212,.093,.004,.005,.002,CREAM,5)
   }
   if(!clip)for(let j=0;j<2;j++){
     const r=.113+.017*j
     cord(Array.from({length:9},(_,i)=>[P(r*cos(i*PI/8),.187+r*.933*sin(i*PI/8),.039-j*.016),.009]),j?'#3764c6':'#142e73',4)
   }
   for(const s of [-1,1]){
     const at=(x,y,d)=>P(s*x,y,d+(s===1?.033:0))
     cord([[at(.132,.184,-.017),.034*scale],[at(.138,.157,.045),.039*scale],
       [at(.085,.135,.082),.037*scale],[at(-.074,.074,.087),.037*scale],
       [at(-.142,.084,.025),.032*scale]],s===1?scarf:clip?hood:'#ff6d20',7)
   }
   b.quad(P(.003,.085,.126),P(.099,.025,.127),P(.129,.065,.124),P(.034,.119,.126),clip?lapis:'#ffb0c7')
 }
 plush(offset(G,.012,.018,-.025),1,false)
 const clip=offset(G,.196,-.055,.154)
 plush(clip,.334,true)
 cord([[G(.195,.099,.101),.006],[G(.195,.116,.133),.006],[G(.196,.091,.153),.006],[clip(0,.103),.005]],GOLD)
 patch(offset(G,-.044,.075,.142),.105,.062,GOLD)
 print(offset(G,-.044,.075,.145),.101,.058,0,141,132,78)
 // Gold folded bow set to the left of the face.
 const knot=offset(G,-.168,.297,.065)
 for(const s of [-1,1]){
   const P=(x,y,t)=>knot(x*s,y+x*s*.39,t)
   const loop=[[0,0],[.062,.042],[.096,.023],[.102,-.024],[.061,-.034],[0,0]]
   for(let i=1;i<loop.length;i++){
     const edge=(j,d)=>P(...loop[j],d)
     b.quad(edge(i-1,.026),edge(i,.026),edge(i,-.029),edge(i-1,-.029),i<3?GOLD:amber,1.4,1,.52,.62)
     stitch(edge(i-1,.026),edge(i,.026),.004,shine)
   }
   b.quad(knot(0,0,0),knot(s*.026,0,0),knot(s*.078,-.148,.026),knot(s*.035,-.121,.03),GOLD)
 }
 pebble(knot,0,0,.008,.026,.029,.03,amber,7,shine)

 // A small floating customer leans over the clipped nose. The tapered cape
 // and stamp satchel clear the floor and leave the marked cart path open.
 const K=face(-18.496,1.413,5.862,.282)
 const look=face(-18.496,1.413,5.862,-.047)
 const Q=(u,y,t=0)=>look(u,y+t*.076,t-y*.076)
 rings(Q,[[-.195,0,0],[-.16,.122,.115,'#b03946'],[-.081,.179,.171,'#ee562a'],
   [.026,.201,.194,'#ff8a28'],[.112,.16,.148,'#ffad38'],[.176,.085,.071,'#ffe47e'],[.194,0,0,'#fff3ad']],12)
 expression(Q,.193,.184,.19,true)
 rings(K,[[-.735,0,0],[-.68,.175,.143,'#583682',-.049],[-.668,.178,.144,'#f7954f',-.048],[-.62,.163,.133,'#31266a',-.043],
   [-.337,.103,.096,'#32388c'],[-.24,.124,.109,lapis],[-.197,.098,.1,'#526ce7'],[-.155,.055,.056,deep]])
 rings(K,[[-.302,.128,.113],[-.274,.133,.12,'#1a2258'],[-.206,.127,.11,'#5157df'],[-.177,.067,.076,'#869eff']])
 pebble(K,0,-.241,.115,.044,.041,.018,'#ef2552')
 compass(b,offset(K,0,-.24,.135),.034,.04,.013)
 for(const s of [-1,1]){
   const petal=[[.023,.166,-.025,0],[.103,.196,-.099,.039],[.16,.149,-.168,.054],
     [.195,.044,-.208,.057],[.209,-.075,-.249,.035],[.203,-.102,-.279,.017],[.19,-.077,-.299,0]]
   const P=(i,e)=>{
     const [x,y,d,r]=petal[i],long=s<0?i*.014:0
     return K(s*(x+r*e),y+r*e*.61-long,d+long+(e===0?.022:0))
   }
   for(let j=1;j<petal.length;j++)for(const e of [-1,1]){
     b.quad(P(j-1,e),P(j,e),P(j,0),P(j-1,0),j>4?'#ffeb61':e>0?'#a869fc':'#fa9cff',.58,.89,1.45,1.08)
     if(e===1)stitch(P(j-1,e),P(j,e),.003,CREAM)
   }
   const d=s>0?-.062:.119,wrist=G(-.287,-.024,d)
   const elbow=s<0?[-18.586,1.068,5.724]:K(.105,-.264,.111)
   const join=k=>elbow.map((v,j)=>v*(1-k)+wrist[j]*k)
   cord([[K(s*.088,-.284,0),.059],[elbow,.066],[join(.64),.059],
     [join(.69),.064,'#ffd4cb'],[join(.85),.058,'#ffaaca'],[wrist,.042,peach]],'#9372d7',7)
   pebble(G,-.263,-.009,d,.058,.042,.04,peach,7,'#ffce58')
   for(let j=-1;j<=1;j++)pebble(G,-.236+j*.022,.018-j*.015,d+j*.024,.038,.02,.021,'#ffad35',6,'#ffd16b')
   // Two bright, tapered flight fins curl up behind the hem.
   cord([[K(s*.068,-.663,0),.064],[K(s*.072,-.798,-.026),.058],
     [K(s*.07,-.872,-.103),.041,'#724bac'],[K(s*.083,-.883,-.175),.023,'#c581ff'],
     [K(s*.087,-.831,-.212),.006,shine]],'#372855',7)
   stitch(K(s*.082,-.238,.065),K(s*.097,-.325,-.126),.012,amber)
 }
 const bag=face(-18.586,1.022,5.979,W-.136)
 box(...bag(0,0),.212,.192,.085,'#672051',0,W-.51,0,true)
 patch(offset(bag,0,0,.044),.107,.094,amber)
 patch(offset(bag,0,0,.046),.099,.085,PLUM)
 patch(offset(bag,0,0,.049),.068,.06,CREAM)
 patch(offset(bag,0,0,.051),.052,.046,'#eb3556')
 compass(b,offset(bag,0,0,.053),.052,.052,.016)
 for(const s of [-1,1])for(let j=-3;j<=3;j++)patch(offset(bag,j*.019,s*.061,.05),.006,.004,CREAM)

 // Belt ribs stop at the scanner plate. Raised slats give way to glossy
 // rubber at the swivel's foot, and the two original guide rails stay clear.
 for(let j=0;j<24;j++){
   const z=4.359+j*.066
   if(z>4.74&&z<5.16)continue
   const F=(x,t)=>[-18.05+x,1.214,z+t]
   patch(F,.263,.03,j%2?'#28243f':'#242039',.63)
   patch((x,t)=>F(x,.03+t),.265,.0015,'#494364')
 }
 // Keep both original cyan displays. The customer has an extra, tipped price
 // reader in a narrow hood wrapped round the west edge of the terminal.
 const S=(u,v,t=0)=>[-18.349+.24*v-t,1.485+v+.24*t,4.309-u]
 for(const [w,h,t,c] of [[.179,.132,0,INK],[.165,.117,.007,'#7c648b'],[.153,.107,.01,deep],[.14,.092,.012,GOLD]]){
   patch(offset(S,0,0,t),w,h,c)
 }
 for(const e of [-1,1]){
   b.quad(S(-.179,e*.132),S(.179,e*.132),S(.164,e*.12,-.108),S(-.164,e*.12,-.108),INK,.87,1.25,.62,.54)
   b.quad(S(e*.179,-.132),S(e*.179,.132),S(e*.164,.12,-.108),S(e*.164,-.12,-.108),PLUM,.51,1.07,.88,.42)
   compass(b,offset(S,e*.135,.079,.017),.016,.019,.007)
 }
 print(offset(S,0,0,.014),.135,.088,0,0,144,82)
 pebble(S,0,.115,.019,.029,.009,.009,'#54ff86',6)
 // Curled paper receipt and a brass bezel over the west-facing secondary slot.
 box(-18.304,1.285,4.311,.139,.144,.195,deep)
 box(-18.36,1.302,4.311,.036,.089,.169,amber,0,0,0,true)
 box(-18.378,1.326,4.311,.008,.021,.137,INK)
 const paper=[[.379,1.33],[.392,1.339],[.406,1.324],[.412,1.286],[.413,1.24]]
 for(let i=1;i<paper.length;i++){
   const p=(j,s)=>[-18-paper[j][0],paper[j][1],4.311+s*.059]
   b.quad(p(i-1,-1),p(i-1,1),p(i,1),p(i,-1),CREAM,.92,1,1.13,1.08)
 }
 for(let i=0;i<3;i++)patch(face(-18.415,1.25+i*.011,4.311,W),i===1?.029:.046,.0025,bronze)
 compass(b,face(-18.414,1.299,4.311,W),.024,.018,.004)
 // Ruby scan window and two struck tokens in a shallow copper dish.
 const scan=face(-18.164,1.335,4.732,W+.185)
 box(...scan(0,0,-.042),.136,.221,.108,'#9a1544',0,W+.185,0,true)
 for(const [w,h,d,c] of [[.067,.075,.015,'#ff624e'],[.061,.069,.017,'#380f2e'],[.052,.059,.02,'#d71939']])patch(offset(scan,0,.025,d),w,h,c)
 b.tri(scan(-.051,-.033,.022),scan(.051,-.033,.022),scan(.011,.07,.022),'#ff91a2',1.31,.98,.03)
 patch(offset(scan,0,-.009,.025),.051,.004,'#fff7ed')
 patch(offset(scan,0,-.07,.02),.019,.012,GOLD)
 const dish=(h,x,z)=>[-18.289+x,1.218+h,4.555+z]
 cap(dish,[[0,.075],[.018,.09,amber],[.027,.087,shine],[.026,.079,CREAM],[.008,.065,bronze],[.008,0,PLUM]],10)
 for(const e of [-1,1]){
   const coin=(h,x,z)=>dish(.011+e*.005+h+x*.113,x+e*.027,z+e*.014)
   cap(coin,[[0,.034],[.011,.034,GOLD],[.011,0,e===1?'#e44082':'#9050e1']],8)
   compass(b,(x,z,t)=>coin(.012+t,x,z),.027,.027,.005)
 }

 // Share the swivel joints, miniatures, facial details and the existing
 // label sheet with the clerks at the west end of this bank.
 const kit={patch,offset,rings,pebble,cord,stitch,expression,print}
 for(let k=0;k<4;k++){
   const x=(-32.45)+k*2.4
   dispatchClerk(b,x,k,kit)
 }
 labels.finish({map:texture})
}
