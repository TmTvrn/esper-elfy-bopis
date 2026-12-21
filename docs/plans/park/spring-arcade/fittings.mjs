// Fit-out is intentionally abstract. Never sample research images or infer art clearance.
import {washstand,pondCeiling,guestSuite} from './care.mjs'
import {twoPlayer,gameNight,tumbleYard} from './floor-demos.mjs'
import stock from './stock.json'
import * as THREE from 'three'
import {ctx,C,plant,tau,sin,cos} from './model.mjs'
const {D}=ctx
const ink='#231d40',ivory='#fff2cd'
const jewel=['#ff8063','#39c6cb','#ad73db','#f9bd44','#d84178','#4da1d9','#95dba3']
const tint=key=>jewel[[...key].reduce((a,b)=>a+b.charCodeAt(0),0)%7]
// Native department marks replace the old text headers. Each mark is a flat, original glyph on a
// silhouette plate: round, square or pointed by the department's shape language (guide §9).
// Units are plate radii. Primitives: disc, box, tri (flattened cone), oval. Colour keys: A accent,
// I ivory, K ink, E edge, F field, B plate.
const R=(n,f)=>Array.from({length:n},(_,i)=>f(i,tau*i/n))
const MARKS={
 S1:['pointed',[['disc',0,0,.3,.3,0,'A'],...R(5,(i,t)=>['tri',.42*sin(t),.42*cos(t),.2,.36,-t,'A'])]],
 S2:['square',[['disc',0,.18,.46,.46,0,'A'],['disc',0,.18,.26,.26,0,'B'],['box',.05,-.42,.95,.2,-.12,'I']]],
 S3:['round',[['oval',0,-.18,.44,.46,0,'A'],['tri',0,.32,.36,.44,0,'A'],['oval',-.14,-.24,.1,.14,0,'I']]],
 S4:['square',[...R(4,i=>['box',-.45+.3*i,0,.26,.95,0,'I']),...R(3,i=>['box',-.3+.3*i,.2,.14,.55,0,'K'])]],
 S5:['square',[['box',0,.33,1.05,.26,0,'A'],['box',-.4,-.12,.26,.7,0,'A'],['box',.4,-.12,.26,.7,0,'A'],['disc',0,-.2,.16,.16,0,'I']]],
 SD:['round',R(4,(i,t)=>['disc',-.5+.33*i,-.25+.42*sin(i*.9),.24-.04*i,.24-.04*i,0,i%2?'I':'A'])],
 S6:['round',[['box',-.27,-.27,.46,.46,.12,'A'],['box',.27,-.27,.46,.46,-.1,'I'],['box',0,.24,.46,.46,.2,'E']]],
 S7:['round',[['disc',0,0,.7,.7,0,'A'],['disc',0,0,.5,.5,0,'B'],['disc',0,0,.3,.3,0,'A'],['disc',0,0,.12,.12,0,'I']]],
 S8:['pointed',[['box',-.22,.18,.62,.17,-.75,'A'],['box',.22,.18,.62,.17,.75,'A'],['box',-.22,-.22,.62,.17,-.75,'I'],['box',.22,-.22,.62,.17,.75,'I']]],
 G1:['square',[...R(8,(i,t)=>['box',.6*sin(t),.6*cos(t),.24,.24,-t,'A']),['disc',0,0,.55,.55,0,'A'],['disc',0,0,.2,.2,0,'K']]],
 GX:['pointed',[['box',0,0,.95,.95,tau/8,'I'],...[[0,0],[-.22,-.22],[.22,.22],[-.22,.22],[.22,-.22]].map(([a,b])=>['disc',a,b,.09,.09,0,'K'])]],
 R1:['round',[['disc',-.42,-.1,.34,.34,0,'A'],['disc',-.42,-.1,.2,.2,0,'B'],['disc',.42,-.1,.34,.34,0,'A'],['disc',.42,-.1,.2,.2,0,'B'],['box',0,.15,.84,.12,.3,'I']]],
 R2:['square',[['box',0,0,1.3,.52,0,'A'],...R(5,i=>['box',-.48+.24*i,0,.08,.52,0,'K']),['disc',-.62,0,.26,.26,0,'A'],['disc',.62,0,.26,.26,0,'A']]],
 R3:['pointed',[['box',0,-.32,1.0,.22,0,'A'],['tri',.05,.18,.38,.66,0,'I'],['box',-.05,.1,.05,.75,0,'K']]],
 L1:['pointed',[...R(5,i=>['tri',-.48+.24*i,.2,.11,.3,Math.PI,'I']),...R(4,i=>['tri',-.36+.24*i,-.22,.11,.3,0,'I'])]],
 L2:['square',R(5,i=>['box',-.48+.24*i,-.4+.12*[1,3,5,2,4][i]/2,.16,.2+.18*[1,3,5,2,4][i],0,i%2?'I':'A'])],
 L3:['round',[['disc',0,0,.62,.62,0,'A'],['disc',0,0,.48,.48,0,'B'],['box',0,.17,.08,.36,0,'I'],['box',.13,0,.3,.08,0,'I']]],
 L4:['round',[['oval',0,-.22,.7,.32,0,'A'],['box',0,-.05,1.45,.34,0,'B'],...R(3,i=>['oval',-.28+.28*i,.36,.07,.2,0,'I'])]],
 L5:['pointed',[['box',0,.34,1.2,.05,0,'I'],...R(3,i=>['tri',-.45+.45*i,.04,.17,.5,Math.PI,i%2?'I':'A'])]],
 L6:['round',[['disc',0,.08,.46,.46,0,'A'],['box',0,-.25,.92,.66,0,'A'],['disc',0,.06,.14,.14,0,'I']]],
 A1:['round',[['oval',0,0,.4,.6,0,'A'],['box',.42,.42,.22,.22,tau/8,'I'],['oval',-.1,.16,.1,.18,0,'I']]],
 A2:['pointed',[['tri',0,.27,.42,.52,0,'A'],['tri',0,-.24,.42,.46,Math.PI,'I']]],
 A3:['round',[['disc',-.34,-.05,.32,.32,0,'A'],['disc',.34,-.05,.32,.32,0,'A'],['disc',0,.2,.38,.38,0,'A'],['box',0,-.24,.8,.3,0,'A']]],
 A3S:['square',[['box',0,-.22,.78,.6,0,'A'],['tri',0,.32,.52,.5,0,'I'],['box',0,-.34,.18,.36,0,'K']]],
 A4:['round',[['oval',.06,.12,.3,.6,-.5,'A'],['box',-.16,-.42,.07,.38,.4,'I']]],
}
// Fixture families come from the run's kind. Every family keeps the run envelope and the face positions.
const family=k=>/glass/.test(k)?'glass':/cold/.test(k)?'cold':/peg|hooks/.test(k)?'peg':/rail|wardrobe/.test(k)?'rail':
 /cubby/.test(k)?'cubby':/ledge/.test(k)?'ledge':/table|tray|bench|platform|cradle/.test(k)?'table':/bin|vat/.test(k)?'bin':
 /kiosk/.test(k)?'kiosk':/tower|stand|stack/.test(k)?'tower':'wall'
const mix=(p,q,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(p.slice(i,i+2),16)*(1-t)+parseInt(q.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')
const brass='#f8cc73',pane='#cdeff2',blank='#efe6d2'
const QX=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),Math.PI/2)
function shelve(item,y){
 const {box,put,beam}=ctx,{tag,p,b:[x,z,w,d]}=item
 const run=stock[p].find(s=>s.id===tag)
 const [a,edge,accent]=D.palette[p]
 const {length:L,depth:T,height:H,faces,kind}=run
 const fam=family(kind),wall=tag.endsWith('/W')
 const rotate=Math.abs(w-L)>.001||Math.abs(w-d)<.001&&tag.endsWith('/E')
 const rev=rotate?(p==='L1'||p==='L4'||(p==='S1'&&x<-9)):(['S2','S4','A2','A4','R1','R2','R3','S6','S8','L3','L5'].includes(p)&&tag.endsWith('/E'))
 const back=mix(a,ink,.55)
 const where=(u,h,v)=>{const q=rev?T-v:v;return rotate?[x+q,y+h,z+u]:[x+u,y+h,z+q]}
 function part(u,h,v,r,t,s,c,lit=false){
   const [X,Y,Z]=where(u,h,v)
   if(rotate)box(X,Y,Z,s,t,r,c,0,0,0,lit)
   else box(X,Y,Z,r,t,s,c,0,0,0,lit)
 }
 const shape=(k,u,h,v,r,t,s,c,lit=false)=>{const [X,Y,Z]=where(u,h,v);rotate?put(k,X,Y,Z,s,t,r,c,0,0,0,lit):put(k,X,Y,Z,r,t,s,c,0,0,0,lit)}
 // A disc standing in the run's face plane: arches, lunettes and crowns.
 const arch=(u,h,v,r,dep,c,lit=false)=>{const [X,Y,Z]=where(u,h,v);put('post',X,Y,Z,r,dep,r,c,frame.clone().multiply(QX),0,0,lit)}
 // Front normal in three.js space; the plate faces the pick side and islands repeat it behind.
 const nx=rotate?(rev?1:-1):0, nz=rotate?0:(rev?-1:1)
 const frame=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.atan2(nx,nz))
 function plate(u,h,v,Rad,two){
   const [mshape,glyph]=MARKS[p]||MARKS.S1
   const cols={A:accent,I:ivory,K:ink,E:edge,F:a,B:ink}
   const [cx,cy,cz]=where(u,h,v)
   const sides=two?[1,-1]:[1]
   const pr=(k,da,db,sx,sy,spin,c,layer,side)=>{
     const f=side>0?frame:frame.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI))
     const q=f.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),spin))
     const off=new THREE.Vector3(da*Rad,db*Rad,.022+layer*.007).applyQuaternion(f)
     const dep=.012
     if(k==='disc')put('post',cx+off.x,cy+off.y,cz-off.z,sx*Rad,dep,sy*Rad,c,q.multiply(QX),0,0,false)
     else if(k==='tri')put('spire',cx+off.x,cy+off.y,cz-off.z,sx*Rad,sy*Rad*1.4,dep,c,q,0,0,false)
     else if(k==='oval')put('seed',cx+off.x,cy+off.y,cz-off.z,sx*Rad,sy*Rad,dep,c,q,0,0,false)
     else put('box',cx+off.x,cy+off.y,cz-off.z,sx*Rad,sy*Rad,dep,c,q,0,0,false)
   }
   for(const side of sides){
     // Plate silhouette with an accent keyline, then the glyph.
     if(mshape==='round'){pr('disc',0,0,1.07,1.07,0,accent,0,side);pr('disc',0,0,1,1,0,ink,1,side)}
     else if(mshape==='square'){pr('box',0,0,1.86,1.86,0,accent,0,side);pr('box',0,0,1.72,1.72,0,ink,1,side)}
     else {pr('box',0,0,1.5,1.5,tau/8,accent,0,side);pr('box',0,0,1.38,1.38,tau/8,ink,1,side)}
     glyph.forEach(([k,da,db,sx,sy,spin,ck],i)=>pr(k,da,db,sx,sy,spin,cols[ck],2+i,side))
   }
   // A slim stem keeps the plate clear of the stock below.
   const [bx,by,bz]=where(u,h-Rad,v)
   beam([bx,by-.12,bz],[bx,by,bz],.025,edge)
 }
 const minY=Math.min(1,...faces.map(f=>f.y)),topY=Math.max(.6,...faces.map(f=>f.y+f.h))
 const kick=Math.max(.04,Math.min(.12,minY-.03))
 const tall=/wall|glass|kiosk|tower|peg|stack|cold|cubby|ledge|rail|wardrobe|hooks/.test(kind)
 const high=tall?H:Math.min(H,Math.max(1,topY))
 // Shared base: a recessed kick in the edge colour so every fixture sits on the same floor datum.
 part(L/2,kick/2,T/2+.03,L-.06,kick,T-.06,mix(edge,ink,.35))
 const bays=Math.ceil(L/(fam==='glass'?1.2:fam==='cubby'?.45:fam==='peg'?2:1.25))
 const rows=[...new Set(faces.map(f=>+(f.y).toFixed(2)))].sort((m,n)=>m-n)
 if(fam==='wall'||fam==='ledge'||fam==='cubby'||fam==='peg'||fam==='cold'||(fam==='glass'&&wall)||(fam==='rail'&&wall)){
   // Wall-backed families: a coloured back, never a black void.
   part(L/2,(kick+high)/2,T-.02,L,high-kick,.04,fam==='glass'?mix(ink,a,.15):fam==='peg'?mix(a,ivory,.25):back)
   for(const s of [.03,L-.03])part(s,high/2,T/2,.06,high,T,edge)
 }
 if(fam==='wall'){
   for(let j=1;j<bays;j++)part(j*L/bays,high/2,T-.06,.03,high-kick,.06,mix(back,edge,.5))
   part(L/2,high-.04,T/2,L,.08,T,edge)
   part(L/2,high-.1,.012,L,.04,.024,accent,true)
   // Crown follows the department shape: round arches, square steps or points.
   const sh=(MARKS[p]||MARKS.S1)[0]
   for(let j=0;j<bays;j++){
     const c=(j+.5)*L/bays,s=L/bays
     if(sh==='round')arch(c,high,T-.08,s*.42,.08,j%2?edge:a)
     else if(sh==='square')part(c,high+.07+.05*(j%2),T-.08,s*.9,.14+.1*(j%2),.08,j%2?edge:a)
     else shape('spire',c,high+.16,T-.08,s*.4,.32,.04,j%2?edge:a)
   }
   if(p==='A3S')for(let j=0;j<bays;j++){
     // Paper Houses: a little street of gabled fronts.
     const c=(j+.5)*L/bays
     shape('spire',c,high+.3,T-.1,L/bays*.48,.5,.05,j%2?accent:ivory)
   }
 }
 if(fam==='ledge'){
   // Strata back and irregular stone shelf ends.
   const bands=[edge,a,mix(edge,accent,.25),back]
   for(let j=0;j<4;j++)part(L/2,kick+(high-kick)*(j+.5)/4,T-.05,L,(high-kick)/4,.04,bands[j])
   for(const r of rows)for(const s of [.12,L-.12])shape('stone',s,r-.05,T/2,.2,.16,T*.55,j2(r)?edge:a)
   for(let j=0;j<Math.round(L/1.1);j++)shape('stone',.5+j*(L-1)/Math.max(1,Math.round(L/1.1)-1),high+.07,T*.55,.32,.16+.06*sin(j*2.3),T*.45,j%2?edge:back)
 }
 function j2(r){return Math.round(r*10)%2}
 if(fam==='cubby'){
   const n=Math.max(2,Math.round((high-kick)/.42))
   for(let j=0;j<=n;j++)part(L/2,kick+(high-kick)*j/n,T/2,L,.03,T,edge)
   for(let j=1;j<bays;j++)part(j*L/bays,(kick+high)/2,T/2,.03,high-kick,T,edge)
   // Every third cubby gets a soft tint so empty growth space reads as a cushioned nook.
   for(let i=0;i<bays;i++)for(let j=0;j<n;j++)if((i+j)%3===0)
     part((i+.5)*L/bays,kick+(high-kick)*(j+.5)/n,T-.05,L/bays-.05,(high-kick)/n-.05,.02,mix(a,ivory,.35))
 }
 if(fam==='peg'){
   // Pegboard with a dot grid; stock hangs from hooks rather than standing on decks.
   const dots=mix(a,ink,.45)
   for(let i=1;i<Math.floor(L/.25);i++)for(let j=1;j<Math.floor((high-kick)/.25);j++)
     part(i*.25,kick+j*.25,T-.045,.022,.022,.01,dots)
   part(L/2,high-.05,T/2,L,.1,T,edge)
   part(L/2,high+.04,T-.08,L*.6,.05,.05,accent,true)
 }
 if(fam==='cold'){
   // Chiller doors: lit interior, door frames every 0.75 m.
   part(L/2,(kick+high)/2,T-.05,L-.12,high-kick-.1,.02,'#86c6d6',true)
   const n=Math.round(L/.75)
   for(let j=0;j<=n;j++)part(.03+j*(L-.06)/n,(kick+high)/2,.02,.05,high-kick,.04,edge)
   for(const h of [kick+.02,high-.05])part(L/2,h,.02,L,.05,.04,edge)
   part(L/2,high+.12,T/2,L,.24,T,ink);part(L/2,high+.12,-.005,L-.2,.08,.01,accent,true)
 }
 if(fam==='glass'){
   // Collector case: base cabinet, brass frame, glass decks, lit canopy and dark back.
   const base=Math.max(.12,Math.min(minY-.03,.9))
   part(L/2,base/2,T/2,L,base,T,mix(edge,ink,.25))
   part(L/2,base-.02,.01,L,.03,.02,brass)
   const top=wall?high:Math.min(H,topY+.12)
   for(let j=0;j<=bays;j++){
     const u=.02+j*(L-.04)/bays
     for(const v of [.02,T-.02])if(wall?v<.5:true)part(u,(base+top)/2,v,.035,top-base,.035,brass)
   }
   if(!wall)part(L/2,(base+top)/2,T/2,.02,top-base,T-.08,mix(ink,a,.15))
   part(L/2,top+.05,T/2,L,.1,T,mix(edge,ink,.4))
   part(L/2,top-.01,T/2,L-.1,.02,T-.1,'#fff3c2',true)
   if(p==='L6'&&wall||p==='L1'&&wall)for(let j=0;j<bays;j++)
     // Lunette heads over each window.
     arch((j+.5)*L/bays,top+.1,T-.06,L/bays*.4,.05,j%2?accent:brass)
   if(/stepped/.test(kind))rows.forEach((r,i)=>part(L/2,(base+r)/2,T*(.55+.1*i),L-.1,Math.max(.02,r-base),T*.4,mix(edge,ink,.2+.1*i)))
 }
 if(fam==='rail'){
   const isWard=/wardrobe/.test(kind)
   if(!wall){
     // Wardrobe island: tall side cheeks with a crown arch over two hanging tiers.
     for(const s of [.04,L-.04])part(s,H/2,T/2,.08,H,T,edge)
     part(L/2,H-.04,T/2,L,.08,T,edge)
     for(const s of [.6,L-.6])arch(s,H+.32,T/2,.3,.1,a)
     part(L/2,H/2,T/2,L-.1,H-kick,.02,mix(a,ink,.3))
     // The back of the wardrobe is a run of dressing mirrors, never a blank panel.
     for(let j=0;j<Math.floor(L/1.5);j++)part(.75+j*1.5+(L-1.5*Math.floor(L/1.5))/2,1.05,T-.06,1.1,1.5,.01,j%2?'#d9eef0':mix(a,ivory,.4),j%2===1)
   }
   for(const r of rows){
     const hb=Math.max(...faces.filter(f=>+f.y.toFixed(2)===r).map(f=>f.y+f.h))+.04
     for(const v of wall?[.15]:[.15,T-.15])beam(where(.05,hb,v),where(L-.05,hb,v),.016,brass)
   }
   if(wall){
     // Mirror panels between bays for the atelier.
     for(let j=0;j<bays;j+=3)part((j+.5)*L/bays,1.3,T-.05,L/bays*.7,1.2,.01,'#d9eef0',true)
     part(L/2,high-.05,T/2,L,.1,T,edge)
     for(let j=0;j<bays;j++)arch((j+.5)*L/bays,high,T-.08,L/bays*.42,.08,j%2?a:edge)
   }
   void isWard
 }
 if(fam==='table'){
   // Display table: top at the main row, a nesting shelf below, risers for upper rows. No back panel.
   const tableTop=rows.find(r=>r>=.6)??.75
   const lower=rows.filter(r=>r<tableTop)
   for(const s of [.06,L-.06])for(const v of [.06,T-.06])part(s,tableTop/2,v,.08,tableTop,.08,edge)
   part(L/2,tableTop-.04,T/2,L,.06,T,a)
   part(L/2,tableTop-.09,T/2,L-.1,.05,T-.1,edge)
   for(const r of lower)part(L/2,r-.02,T/2,L-.12,.04,T-.12,mix(a,ink,.25))
   const upper=faces.filter(f=>f.y>tableTop+.05)
   for(const f of upper)part(f.x,(tableTop+f.y)/2,T/2,f.w+.04,f.y-tableTop,Math.min(T*.6,f.d+.1),mix(edge,a,.4))
   if(/tray|dig|hull/.test(kind))for(const v of [.02,T-.02])part(L/2,tableTop+.04,v,L,.08,.03,accent)
   if(/platform/.test(kind)){
     // Fort platform: soft bolsters at both ends.
     for(const s of [.25,L-.25])shape('seed',s,tableTop+.18,T/2,.22,.2,T*.45,mix(a,ivory,.3))
   }
   if(/cradle/.test(kind))for(let j=0;j<3;j++)shape('band',L*(j+1)/4,tableTop+.25,T/2,.35,.3,.6,accent)
   if(/bench/.test(kind)){
     // Workbench: lamp arm and tool rail along the centre line.
     beam(where(.2,tableTop,T/2),where(.2,tableTop+.75,T/2),.02,ink)
     shape('seed',.35,tableTop+.75,T/2,.09,.06,.09,'#fff1b0',true)
     beam(where(.4,tableTop+.55,T/2),where(L-.4,tableTop+.55,T/2),.012,brass)
   }
 }
 if(fam==='bin'){
   // Open dump bin up to the lowest row; upper rows sit on a back riser.
   const lip=Math.max(.3,minY-.02)
   for(const v of [.03,T-.03])part(L/2,lip/2,v,L,lip,.06,accent)
   for(const s of [.03,L-.03])part(s,lip/2,T/2,.06,lip,T,accent)
   part(L/2,lip-.02,.025,L,.05,.05,ivory)
   for(let j=0;j<Math.round(L/.3);j++)shape('stone',.15+j*.3,lip-.06,T*(.3+.4*(j%2)),.18,.1,.16,j%2?a:edge)
   const top=faces.filter(f=>f.y>lip+.05)
   if(top.length){
     const hi=Math.max(...top.map(f=>f.y))
     part(L/2,(lip+hi)/2,T*.75,L*.92,hi-lip,T*.5,edge)
   }
 }
 if(fam==='tower'){
   // Endcap tower: narrow spine, stepped tiers and a finial in the department shape.
   part(L/2,(kick+H)/2,T*.75,Math.min(.18,L*.2),H-kick,T*.5,edge)
   for(const s of [.04,L-.04])part(s,(kick+high)/2,T/2,.08,high-kick,T,mix(edge,a,.3))
   part(L/2,high+.03,T/2,L,.06,T,a)
   const sh=(MARKS[p]||MARKS.S1)[0]
   if(sh==='pointed')shape('spire',L/2,high+.25,T/2,.18,.4,.18,accent)
   else shape(sh==='round'?'seed':'box',L/2,high+.15,T/2,.18,.18,.18,accent)
 }
 if(fam==='kiosk'){
   part(L/2,(kick+high)/2,T*.7,L*.6,high-kick,T*.4,edge)
   part(L/2,1.45,.06,L*.5,.34,.03,ink);part(L/2,1.45,.04,L*.44,.27,.01,'#64e9e7',true)
 }
 // Growth bays with no stock carry a tinted panel and a faint plate silhouette, so space kept for
 // future lines reads as deliberate rather than as an empty shelf.
 if(['wall','peg','cubby','ledge'].includes(fam)&&wall){
   const n=Math.max(1,Math.round(L/1.25)),s=L/n,sh=(MARKS[p]||MARKS.S1)[0]
   for(let j=0;j<n;j++){
     const lo=j*s,hi=lo+s
     if(faces.some(f=>f.x+f.w/2>lo+.05&&f.x-f.w/2<hi-.05))continue
     const c=(lo+hi)/2,tone=mix(back,accent,.22)
     part(c,(kick+high)/2,T-.07,s-.16,high-kick-.25,.012,mix(back,a,.3))
     if(sh==='round')arch(c,1.15,T-.085,s*.28,.01,tone)
     else if(sh==='square')part(c,1.15,T-.085,s*.5,s*.5,.01,tone)
     else{const [X,Y,Z]=where(c,1.15,T-.085);put('box',X,Y,Z,s*.38,s*.38,.01,tone,frame.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),tau/8)),0,0,false)}
   }
 }
 // Faces: one pick side. x is the pitch centre and y is the bottom of the pack.
 const trial=faces.filter(f=>f.key.startsWith('brief/'))
 for(const f of faces){
    const cat=f.key.split('/')[0],c=cat==='brief'?blank:cat==='atlas'?mix(edge,a,.3):tint(f.key)
    const W=f.w/f.cols,J=f.h/f.rows
    const count=Math.max(1,f.n)
    if(fam!=='peg'&&fam!=='rail')part(f.x,f.y-.014,T/2,f.w,.027,T,fam==='glass'?pane:accent)
    // The L6 carousel builds the edition packs directly from these same reserved pitches.
    if(tag==='L6/I'&&cat==='brief')continue
    for(let m=0;m<count;m++){
       const u=f.x-f.w/2+(m%f.cols+.5)*W,v=f.y+(Math.floor(m/f.cols)+.5)*J
       const flat=f.d<=.035,can=/cold|flask|scent|vat|pod/.test(kind)&&W<J*.8&&!flat
       if(fam==='peg'||fam==='rail'){
         // Hook from the back to the pack's hang tab.
         part(u,v+J*.5+.025,(T+f.d)/2,.012,.012,T-f.d*.5,ink)
       }
       if(flat){
         part(u,v,.02,W*.92,J*.92,.012,c)
         part(u,v+J*.36,.012,W*.6,J*.1,.006,ivory)
       }else if(can){
         shape('post',u,v,.51*f.d,W*.44,J*.95,Math.min(W,f.d)*.44,c)
         shape('post',u,v+J*.1,.51*f.d-.003,W*.45,J*.22,Math.min(W,f.d)*.45,ivory)
       }else if(W<.12&&J<.12){
         shape('seed',u,v,.51*f.d,W*.45,J*.45,f.d*.45,c)
       }else{
         part(u,v,.51*f.d,W*.956,J*.96,f.d*.965,c)
         if(cat==='brief'){
           // Trial carton: blank face with a dashed accent keyline, no art.
           for(const s of [-1,1])part(u,v+s*J*.4,.004,W*.8,J*.05,.006,accent)
           for(const s of [-1,1])part(u+s*W*.4,v,.004,W*.05,J*.5,.006,accent)
         }else part(u,v+.22*J,.016*f.d,W*.82,J*.116,.006,ivory)
       }
       if(cat==='cast'&&!flat){
         for(const s of [-1,1])part(u+s*.18*W,v-.04*J,.01*f.d,W*.12,J*.18,.006,ink)
       }else if(cat==='stock'&&!flat&&!can){
         part(u,v-J*.11,.01*f.d,W*.48,J*.37,.006,accent)
       }
    }
 }
 if(trial.length){
   // Trial rail: a lit accent strip under the reserved fronts and a sprout token where it starts.
   const lo=Math.min(...trial.map(f=>f.x-f.w/2)),hi=Math.max(...trial.map(f=>f.x+f.w/2))
   for(const r of [...new Set(trial.map(f=>f.y))])part((lo+hi)/2,r-.034,.006,hi-lo,.022,.01,accent,true)
   const r0=Math.min(...trial.map(f=>f.y))
   shape('seed',lo+.02,r0+.06,.06,.05,.07,.05,'#9cf27a',true)
   shape('spire',lo+.02,r0+.16,.06,.04,.12,.02,'#9cf27a',true)
 }
 if(p==='G1'&&wall){
   // Two built mecha samples on the kit wall: original fin-crested walkers, display only.
   for(const [u,c] of [[1.4,accent],[L-1.4,'#e7e9c9']]){
     part(u,high+.06,T/2,.5,.06,.34,ink)
     for(const s of [-1,1])part(u+s*.09,high+.24,T/2,.09,.3,.12,'#39528c')
     part(u,high+.5,T/2,.32,.26,.2,c)
     for(const s of [-1,1])part(u+s*.22,high+.5,T/2,.08,.26,.1,'#39528c')
     part(u,high+.7,T/2,.18,.14,.16,c)
     shape('spire',u,high+.84,T/2,.04,.18,.12,'#ffd766')
     part(u,high+.71,.5*T-.09,.12,.03,.01,'#55e9ed',true)
   }
 }
 // One native mark per run, centred above the stock; islands and endcaps show it on both sides.
 const Rad=wall?(L>=8?.45:L>=6?.38:.3):.25
 const markU=p==='G1'&&wall?L/2:L/2
 plate(markU,high+.12+Rad+(fam==='tower'?.35:0)+(fam==='wall'&&(MARKS[p]||MARKS.S1)[0]==='pointed'?.2:0),wall?T-.12:T/2,Rad,!wall)
 if(p==='S7'&&tag==='S7/W'){
   // No accidental view into the open horror show from the sluice.
   box(x+w/2,y+2.34,z+d-.025,w,4.68,.05,edge)
   for(let j=0;j<9;j++)ctx.put('band',x+.7+j*.82,y+3.3+.32*sin(j),z+d-.08,.63,.63,.4,accent)
 }
 return faces.length
}
export const seats=[]
// Star Post lane beacons use the same seven bars at both ends. Geometry keeps
// single digits full width and the tenth lane readable from either approach.
const digits=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']
function laneNumber(x,y,z,tag,trim){
 const {box,put}=ctx
 box(x,y,z,.674,.638,.142,ink)
 for(const s of [-1,1]){
   box(x+s*.324,y,z,.043,.56,.166,trim)
   box(x,y+s*.299,z,.643,.039,.161,trim)
   Array.from(tag).forEach((digit,k)=>{
      const cx=x+s*(k-(tag.length-1)/2)*.25
      for(const bar of digits[digit]){
         const h='agd'.indexOf(bar)
         if(h>=0)box(cx,y+.193*(1-h),z-s*.077,.19,.039,.014,ivory,0,0,0,true)
         else box(cx+s*('bc'.includes(bar)?.089:-.089),y+('bf'.includes(bar)?.096:-.096),z-s*.077,.039,.177,.014,ivory,0,0,0,true)
      }
   })
 }
 put('round',x,y+.399,z,.084,.084,.084,trim,0,0,0,true)
}
function checkout([x,z,w,d],y,h,tag,body,trim){
 const {pad,box,beam}=ctx, u=x+w/2,v=z+d/2
 pad([x,z,w,.18],y,h,body)
 pad([x,z+d-.18,w,.18],y,h,body)
 pad([x,z+.18,w,d-.36],y,.32,body)
 pad([x,z+.18,w,d-.36],y+h-.16,.16,body)
 box(u,y+.595,v,.09,.56,d-.36,ink)
 // Recess the five original impulse blocks into each till. They remain
 // abstract facings, separate from the stock manifest on the adjacent runs.
 for(let j=0;j<5;j++){
    const t=v+(j-2)*.51, c=jewel[(j+Number(tag))%jewel.length]
    box(u,y+.596,t,.636,.49,.443,c)
    for(const s of [-1,1]){
       box(u+s*.321,y+.663,t,.012,.072,.396,ivory)
       box(u+s*.321,y+.521,t,.012,.089,.244,ink)
    }
 }
 for(const s of [-1,1])box(u+s*.32,y+.36,v,.051,.082,d-.36,trim)
 // Dark scan bed, amber rollers and the receipt slot face the arriving cart.
 box(u,y+h+.07,v,.555,.024,d-.16,ink)
 for(let j=0;j<7;j++)box(u,y+h+.087,z+.22+j*.16,.488,.014,.113,'#46405a')
 box(u,y+h+.092,v+.461,.364,.02,.398,'#167b80')
 box(u,y+h+.104,v+.461,.324,.009,.026,'#8effe6',0,0,0,true)
 box(u,y+h+.19,v,.236,.218,.14,ink)
 box(u,y+h+.176,v+.076,.163,.025,.019,ivory)
 beam([u,y+h,v+.956],[u,y+2.58,v+.956],.048,ink)
 laneNumber(u,y+2.45,v+.956,tag,trim)
}

export function fit(){
 const {box,pad,put,beam,sign,group}=ctx
 let runs=0,count=0
 for(const item of D.items){
    const {k,b,l,h,tag,p}=item,[x,z,w,d]=b,[a,e,f]=D.palette[p]||D.palette.CREW
    const y=D.levels[l]+item.y+.08,u=x+w/2,v=z+d/2
    group('fit'+l)
    if(k==='run'){runs++;count+=shelve(item,y)}
    if(k==='stairs'&&h){
       for(let i=1;i<=10;i++){
          const bounds=tag==='Side'?[x+w*(10-i)/10,z,w/10,d]:[x,z+d*(i-1)/10,w,d/10]
          pad(bounds,y,h*i/10,i%2?e:f)
       }
    }
    if(k==='table'){
       pad(b,y+h-.065,.065,p==='PLAY'?'#168894':f)
       put('post',u,y+h/2,v,.14,h,.14,e)
       if(p==='PLAY'){
         box(u,y+h+.12,v,.04,.25,d,ivory)
         box(u,y+h+.03,v,w,.025,.04,ivory)
       }else{
         for(const s of [-1,1])for(const side of [-1,1]){
           const cx=u+side*w/4,cz=v+s*(d/2+.34)
           seats.push({x:cx,y:y+1.16,z:cz,s,area:p})
           // Separate upholstered seats, 10 cm daylight at the table edge.
           box(cx,y+.425,cz,.51,.09,.48,e)
           box(cx,y+.71,cz+s*.22,.51,.49,.08,a)
           box(cx,y+.96,cz+s*.22,.51,.035,.08,f)
           for(const dx of [-.18,.18])for(const dz of [-.17,.17])
             box(cx+dx,y+.19,cz+dz,.045,.38,.045,ink)
         }
         put('spire',u,y+.99,v,.115,.42,.115,ivory,0,0,0,true)
         put('flute',u,y+3.47,v,.41,.48,.41,e)
         put('seed',u,y+3.26,v,.27,.18,.27,f,0,0,0,true)
       }
    }
    if(k==='bench'){
       for(let i=0;i<4;i++) box(x+.3+i*.6,y+.43,v,.58,.3,d,e)
       box(u,y+.69,z+d-.07,w,.67,.14,f)
    }
    if(k==='counter'||k==='help'){
       pad(b,y+h,.065,f)
       box(u,y+h+.45,v,.52,.46,.13,ink)
       for(const side of [-1,1]){
          box(u,y+h+.46,v+side*.075,.46,.31,.02,'#64e9e7',0,0,0,true)
          for(let j=0;j<3;j++)box(u,y+h+.55-j*.077,v+side*.089,.32-j*.057,.038,.009,ink)
       }
       if(k==='counter')checkout(b,y,h,tag,e,f)
       else{
          pad(b,y,h,e)
          box(u,y+h+.153,v,.17,.22,.123,ink)
          // Two supports tie each help sign to the back of the counter.
          const span=Math.min(2.4,w-.04)
          for(const side of [-1,1])beam([u+side*span*.435,y+h,v+.26],[u+side*span*.435,y+2.5,v+.26],.041,ink)
          box(u,y+2.45,v+.26,span,.55,.09,ink)
          for(const side of [-1,1])sign(tag,u,y+2.45,v+.26+side*.055,span,.54,ink,side>0?Math.PI:0,f)
          if(tag==='Pickup'){
             // Ready parcel and scan window, kept within the counter edge.
             box(u+1.34,y+h+.305,v,.814,.48,.56,'#de9a62')
             box(u+1.34,y+h+.305,v,.121,.493,.57,'#583c6d')
             box(u+1.56,y+h+.31,v-.286,.179,.151,.015,ivory)
             box(u-1.28,y+h+.102,v,.657,.072,.505,ink)
             box(u-1.28,y+h+.142,v,.525,.014,.377,'#45e2dc',0,0,0,true)
             for(const side of [-1,1])sign(side<0?'Scan':'Collect',u+1.3*side,y+.78,z-.014,1.28,.36,ink,0,ivory)
          }
       }
    }
    if(k==='stall'||k==='change'){
       pad([x,z,w,.07],y,h,e)
       for(let i of [x,x+w-.06])pad([i,z,.06,d],y,h,e)
       pad([x+.06,z+d-.08,w-.12,.08],y+.12,h-.19,a)
       // The door front faces north. Inset pull, latch and trim stay on the leaf.
       box(u,y+.45,z+d-.022,w-.14,.57,.032,'#287875')
       box(u,y+.74,z+d-.02,w-.14,.034,.04,brass)
       box(x+w-.23,y+1.08,z+d-.011,.084,.31,.044,ink)
       box(x+w-.23,y+1.08,z+d+.016,.043,.22,.022,brass)
       if(k==='change'){
          sign('Family change',u,y+1.58,z+d-.003,1.53,.32,'#54305e',Math.PI)
          box(x+w-.51,y+.7,z+1.35,.84,.22,1.98,ivory)
          for(const dz of [.43,2.29])box(x+w-.51,y+.84,z+dz,.83,.17,.135,'#db92ad')
       }else{
          for(let i=-1;i<=1;i++)put('stone',u+i*.105,y+1.5,z+d-.01,.105,.21,.02,i===0?ivory:'#f579aa',0,0,-i*.6,true)
       }
       put('round',u,y+.36,z+.6,.38,.28,.5,ivory)
    }
    if(k==='basins')washstand(b,y,l)
    if(k==='locker'){
       pad(b,y,h,ink)
       let rows=tag==='60'?5:tag==='12'?2:2,n=tag==='60'?12:tag==='12'?6:Math.max(1,Math.round(Math.max(w,d)/.52))
       for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
         const c=[a,e,f][(i+j)%3],o=(i+.5)/n
         if(w>d)box(x+w*o,y+(j+.5)*h/rows,z+d,w/n-.026,h/rows-.032,.03,c)
         else box(x+w,y+(j+.5)*h/rows,z+d*o,.03,h/rows-.032,d/n-.025,c)
         if(p==='HELP'){
           const latchX=x+w*o+w/n*.34,latchY=y+(j+.5)*h/rows
           box(latchX,latchY,z+d+.023,.061,.115,.022,ink)
           box(latchX,latchY+.026,z+d+.038,.032,.028,.012,j%2?ivory:'#68ece3',0,0,0,true)
         }
       }
       if(p==='HELP')sign(tag==='60'?'Guest lockers  ·  01–60':'Parcel hold  ·  01–12',u,y+h+.31,z+d-.05,Math.min(3.3,w),.38,ink,Math.PI,ivory)
    }
    if(k==='pod'){
       pad(b,y,h,ink);pad([x+.11,z+.04,w-.22,d-.08],y+.2,h-.45,e)
       put('round',u,y+1.36,z+d,.98,.88,.09,'#283760')
       put('band',u,y+1.36,z+d,.98,.88,.09,'#88ccdd',0,0,0,true)
    }
    if(k==='suite'&&tag!=='Showers')guestSuite(b,y,h,tag)
    // dock.mjs supplies the intake worktops. The previous blocks engulfed the cartons.
    if(k==='prep'&&l==='0'&&['Reject','Unpack','Inspection'].includes(tag))continue
    if(k==='prep'||k==='compactor'){
       pad(b,y,h,e)
       pad(b,y+h-.25,.14,f)
       if(l==='B'&&['Washers','Dryers'].includes(tag)){
          // The opposed fronts in crewfit face the narrow drained aisle.
          const washer=tag==='Washers'
          sign(tag,u,y+h+.21,washer?z-.035:z+d+.035,2.25,.34,ink,washer?0:Math.PI,ivory)
          continue
       }
       sign(tag||'Recovery',u,y+h-.48,z-.035,Math.min(w,3.4),.67)
       if(k==='prep')for(let j=0;j<Math.floor(w/1.4);j++)
          box(x+.7+1.4*j,y+h+.14,v,1.15,.24,d*.8,j%2?a:f)
    }
    if(k==='bulk'){
       for(let i=0;i<3;i++){
          pad(b,y+.87*i,.08,e)
          for(let j=0;j<5;j++)box(u,y+.434+.87*i,z+j+.5,.95,.69,.94,j%2?a:f)
       }
    }
    if(k==='cage'){
       for(let i of [x+.14,x+w-.14])for(let j of [z+.14,z+d-.14])
          beam([i,y,j],[i,y+h,j],.14,f)
       pad(b,y+h-.15,.14,e)
       // Keep this frame over the four marked freight lanes in dock.mjs.
    }
    if(k==='play')tumbleYard(u,y,v)
    if(k==='machine'&&p==='G1')twoPlayer(u,y,v)
    else if(k==='machine'&&p==='GX')gameNight(u,y,v)
    else if(k==='machine'){
       pad(b,y,.45,e)
       for(let i=0;i<4;i++){
          const t=x+w*(i+.5)/4
          box(t,y+h*.5,v,w*.23,h,d*.63,i%2?e:f)
          box(t,y+h*.69,v-d*.32,w*.19,.52,.09,ink)
          box(t,y+h*.69,v-d*.32-.05,w*.162,.396,.04,i%2?C[5]:C[7],0,0,0,true)
       }
    }
    if(k==='villa')bubbleVilla(u,y,v)
 }
 if(runs!==75||count!==1106)throw Error('Stock manifest mismatch')
 ctx.merchandise={runs,count}
 scenic()
}
function scenic(){
 const {group,box,sign,put,tube,beam}=ctx
 group('details0')
 // Give each district its own ceiling. Keep the main shopping aisles clear below 3.4 m.
 for(let [k,r] of Object.entries(D.rooms)){
    const [x,z,w,d]=r.b,[a,e,f]=D.palette[r.p],y=D.levels[r.level],u=x+w/2,v=z+d/2
    group('details'+r.level)
    if(k==='L1'||k==='S3'||k==='A4')continue
    if(k.startsWith('WC')||k.startsWith('REED')){
       pondCeiling(u,y,v,r.level,k.startsWith('REED'))
       continue
    }
    // Keep the spine and builder suspension clear of the ceiling lights.
    if(k==='SD'||k==='G1'){
      for(const edge of [z+.9,z+d-.9])box(u,y+r.h-.145,edge,w*.88,.095,.125,f,0,0,0,true)
      continue
    }
    // Clock Garden and Skyway carry their own hero lines overhead (art-clock marble run, art-skyway racer lap): no generic ceiling strips there.
    if(['L3','S8','A2','A3S'].includes(k))continue
    for(let j=0;j<Math.max(2,Math.floor(w/3));j++){
       const i=x+1.5+j*3
       if(i>x+w-.32)break
       box(i,y+r.h-.12,v,.18,.14,d*.68,f,0,0,0,true)
    }
    if(['MEP','FIRE','GOO','PUMP','WET','CTRL'].includes(k)){
       for(let i=0;i<3;i++)beam([x+.65+i,y+r.h-.49,z+.8],[x+.65+i,y+r.h-.49,z+d-.8],.27,i%2?f:e)
    }
 }
 group('details0')
 // Fossil Dig. The suspended sky-sieve faces the low approach to the lab.
 // One batch of cut planes with painted light, plus a separate removable lid.
 {
   const pos=[],rgb=[],colors=new Map()
   const chalk='#ffedc2',cream='#fff8df',peach='#ffb47b',honey='#ee843d',umber='#843f42',
     plum='#522441',cut='#27152b',gold='#ffb332',gleam='#ffdb75',blue='#365694',navy='#242a55',teal='#129f9f'
   function vertex([x,y,z],c){
     if(!colors.has(c))colors.set(c,new THREE.Color(c))
     pos.push(x,y,-z)
     colors.get(c).toArray(rgb,rgb.length)
   }
   function tri(a,b,c,p,q=p,r=p){vertex(a,p);vertex(b,q);vertex(c,r)}
   function quad(a,b,c,d,p,q=p,r=q,s=p){
     tri(a,b,c,p,q,r);tri(a,c,d,p,r,s)
   }
   const mat=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})
   function finish(groupName,name){
     const g=new THREE.BufferGeometry()
     g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
     g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3))
     const obj=new THREE.Mesh(g,mat)
     obj.name=name;group(groupName).add(obj)
     pos.length=rgb.length=0
   }
   // Staggered velvet swags. Raised edges run between the hanging points.
   for(let i=0;i<4;i++)for(let j=0;j<6;j++){
     const pleat=(u,v)=>{
       const sag=sin(u*Math.PI)
       return [-18+3.5*(i+u),5.39-sag*(.1+.21*sin(v*Math.PI))-.1*sin(v*Math.PI)**2,
         57.5+2.01*(j+v)+.4*sag]
     }
     const folds=['#321127','#57132d','#8c203d','#51132c','#2e0e25']
     for(let k=0;k<6;k++)for(let m=0;m<4;m++){
       const u=k/6,v=m/4
       quad(pleat(u,v),pleat(u+1/6,v),pleat(u+1/6,v+.25),pleat(u,v+.25),
         k?folds[m]:cut,folds[m],k===5?cut:folds[m+1],folds[m+1])
     }
   }
   finish('lid0','Fossil Dig · folded canopy')
   group('details0')
   // Loft a sequence of closed cross-sections. Shading follows the cut edges.
   function join(a,b,col){
     for(let i=0;i<a.length;i++){
       const j=(i+1)%a.length
       quad(a[i],b[i],b[j],a[j],col[i%col.length],col[i%col.length],col[j%col.length],col[j%col.length])
     }
   }
   const circle=(P,x,y,z,w,h,n=12,lean=0)=>R(n,(_,t)=>P(x+w*cos(t),y+h*sin(t)+lean*cos(t),z))
   function rim(P,x,y,z,w,h,profile,n=12,lean=0){
     let prev
     for(const [r,d,c] of profile){
       const row=circle(P,x,y,z+d,r*w,r*h,n,r*lean)
       if(r===0)prev.forEach((pt,j)=>tri(pt,prev[(j+1)%n],row[0],c))
       else if(prev)join(prev,row,[c])
       prev=row
     }
   }
   const front=(x,y,z)=>[x,y,z]
   function wire([x,y,z]){
     box(x,(y+5.38)/2,z,.016,5.38-y,.016,'#9a7181')
     box(x,y+.045,z,.064,.1,.064,gold)
   }
   // Thin struts and exposed bones use a pentagonal section.
   function strut(a,b,r,c){
     const dir=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize()
     const side=new THREE.Vector3(0,Math.abs(dir.y)>.9?0:1,Math.abs(dir.y)>.9?1:0).cross(dir).normalize()
     const up=dir.clone().cross(side)
     const ends=p=>R(5,(_,t)=>new THREE.Vector3(...p).addScaledVector(side,r*cos(t)).addScaledVector(up,r*sin(t)).toArray())
     const lo=ends(a),hi=ends(b)
     join(lo,hi,[c,mix(c,cream,.27),c,mix(c,plum,.31),mix(c,plum,.55)])
     for(const e of [lo,hi])for(let i=1;i<4;i++)tri(e[0],e[i],e[i+1],c)
   }
   // Three exploded rib sets. The inlay at the leading edge follows the
   // lowest curve, with the remaining bones suspended on twin cables.
   for(const [x,z,w,c,shade] of [[-15.87,61.12,1.08,'#ff599e','#bc2053'],[-12.92,61.04,.91,'#dbff39','#99b31c'],[-9.99,61.18,.77,'#4784ff','#293eb1']]){
     for(let i=0;i<5;i++){
       const cx=x+i*.075,cz=z+i*.214,rad=w-i*.045,y=4.9-i*.042
       let prev
       for(let j=0;j<=12;j++){
         const t=j*tau/24
         const pt=(a,b)=>[cx-(rad+a)*cos(t),y-(.98+a-.045*i)*sin(t),cz+b]
         const row=[pt(-.045,-.06),pt(.05,-.06),pt(.05,.06),pt(-.045,.06)]
         if(prev)join(prev,row,i?[cream,peach,umber,honey]:[cream,c,shade,c])
         if(!j||j===12){
           quad(...row,gleam);wire(pt(0,0))
         }
         prev=row
       }
     }
   }

   // Open saddle vertebrae with ochre cartilage and a split ventral fork.
   const arc=[]
   for(let i=0;i<13;i++){
     const x=-16.28+i*.68,y=4.22+.43*sin(i*.31),z=64+.71*sin(i*.49),r=.64+i*.032
     const bone=(a,b,d)=>[x+r*a,y+r*b+.11*a*cos(i*.31),z+r*d+.28*a*cos(i*.49)]
     arc.push([x,y,z])
     if(i)strut(arc[i-1],arc[i],.094*r,honey)
     const row=(k,d)=>R(8,(j,t)=>bone(.38*k*cos(t),.27*k*sin(t)*(j%2?.78:1),d))
     let prev=row(.53,.2)
     for(const [k,d,co] of [[1,.16,[honey,chalk,peach,umber]],[1,-.15,[peach,cream,chalk,peach]],[.86,-.235,[chalk,cream,chalk,peach]],[.56,-.218,[peach,chalk,honey,peach]],[.53,.2,[umber,plum,umber,honey]]]){
       const next=row(k,d);join(prev,next,co);prev=next
     }
     if(i%3===1)wire(bone(0,.24,0))
     if(i<9)for(const s of [-1,1]){
       const A=bone(.02,-.06,s*.15),B=bone(-.06,-.13,s*.64),C=bone(.26,-.69,s*1.04)
       strut(A,B,.092*r,peach);strut(B,C,.07*r,chalk)
       put('stone',...C,.128*r,.105*r,.143*r,peach)
     }
   }
   // Local axes tilt the shovel, sockets and hinged jaw down as a unit.
   const face=(u,v,d)=>[-7.68+.962*u-.011*v+.27*d,4.28+.847*v-.135*u+.51*d,62.48-.232*u-.526*v+.817*d]
   strut(arc.at(-1),face(0,0,.27),.155,honey)
   put('stone',...face(0,.08,.5),.77,.389,.366,peach)
   const bezel=[[1,.15],[1,0,peach],[.9,-.052,cream],[.79,-.057,gold],[.735,-.025,honey],[.67,.075,umber],[0,.079,cut]]
   const hinge=[[1,.063],[1,0,umber],[.8,-.02,gleam],[.52,-.02,plum],[0,-.037,gold]]
   for(const s of [-1,1]){
     const u=s*.477,v=.21+s*.036
     rim(face,u,v,0,.446,.317+s*.031,bezel,16,s*.092)
     const gem=circle(face,u,v,-.061,.134,.187,6,.02)
     const shades=['#b0da21','#e8ff87','#fcffd1','#c1f535','#81cd30','#64aa21']
     for(let j=0;j<6;j++){
       tri(gem[j],gem[(j+1)%6],face(u-.046,v+.043,-.153),shades[j],shades[j],j===1?cream:'#d7ff49')
       tri(gem[j],gem[(j+1)%6],face(u,v,.083),'#66992e')
     }
     // Perforated cheek fans. Each opening is a recessed triangular cell.
     const fan=(a,b,d=0)=>face(s*a,b,.03+d+.17*(a-.8))
     const A=[.58,-.08],B=[1.43,.29],C=[1.21,-.27],D=[1.04,-.03],E=[1.24,.085]
     for(const cell of [[A,B,E],[A,E,D],[B,C,E],[C,D,E],[A,C,D]]){
       const outline=[],lip=[],hole=[]
       for(let i=0;i<3;i++){
         const p=cell[i],q=cell[(i+1)%3],r=cell[(i+2)%3]
         for(const k of [.1,.9]){
           const [a,b]=p.map((v,j)=>v*(1-k)+q[j]*k)
           const center=p.map((v,j)=>(v+q[j]+r[j])/3)
           outline.push(fan(a,b));lip.push(fan(a*.69+.31*center[0],b*.69+.31*center[1],-.035))
           hole.push(fan(a*.69+.31*center[0],b*.69+.31*center[1],.09))
         }
         tri(fan(...p),fan(...p.map((v,j)=>v*.9+q[j]*.1)),fan(...p.map((v,j)=>v*.9+r[j]*.1)),chalk)
       }
       join(outline,lip,[peach,chalk,cream]);join(lip,hole,[umber,plum,honey])
     }
     wire(fan(1.35,.23))
     for(let j=0;j<3;j++){
       const a=.14+j*.187
       const base=face(s*a,.32,.145),tip=face(s*(a+.32+j*.05),.73-.089*j,.18)
       const knee=face(s*(a+.137),.596-j*.043,.063)
       tri(base,knee,tip,honey,gleam,peach)
       tri(base,face(s*(a+.31),.35,.215),tip,umber,honey,gold)
       tri(knee,face(s*(a+.31),.35,.215),tip,gold,honey,gleam)
     }
     let prev
     for(const [a,b,d,r] of [[.73,-.06,-.015,.082],[.602,-.365,-.05,.086],[.376,-.54,-.093,.069],[.046,-.62,-.149,.024]]){
       const row=R(6,(_,t)=>face(s*a,b+r*cos(t),d+r*sin(t)))
       if(prev)join(prev,row,[chalk,peach,umber,peach,chalk,cream])
       prev=row
     }
     for(const [a,b,d] of [[.729,-.066,-.094],[.607,-.351,-.137]])rim(face,s*a,b,d,.087,.087,hinge,8)
   }
   // A broad chisel bridge and two curved rows of small sieve plates.
   let prev
   const smile=t=>-.218+.19*t*t
   for(let j=0;j<=16;j++){
     const t=j/8-1,u=.688*t,y=smile(t),z=-.214+.168*t*t
     const row=[face(u,y+.04,.235),face(u,.105+.115*Math.exp(-t*t*12),z+.078),face(u,.019+.079*t*t,z-.05),face(u,y,z),face(u,y-.002,z+.024),face(u,y-.143,z+.06),face(u,y-.148,z+.025),face(u,y-.212,z+.025),face(u,y-.17,.185)]
     if(prev)join(prev,row,[honey,chalk,cream,peach,cut,cut,peach,chalk,umber])
     if(j){
       for(const k of [0,1]){
         const tooth=(e,h)=>{
           const a=t-.117+e+.011*k
           return face(.68*a,smile(a)-.146*k+h,-.231+.16*a*a+.024*k)
         }
         quad(tooth(0,0),tooth(.1,0),tooth(.092,k?.05:-.063),tooth(.009,k?.05:-.063),k?peach:chalk,k?chalk:gleam)
       }
     }
     prev=row
   }
   for(const j of [-1,0,1])rim(face,j*.133,.057-.025*Math.abs(j),-.27,.049,.068,
     [[1,.064],[1,.001,peach],[.8,-.008,gleam],[.65,0,umber],[0,.004,cut]],8)

   // Oxide slabs with two flush lane inlays. No posts or steps in either route.
   const slab=(x,z)=>[x,.086,z]
   for(let i=0;i<8;i++)for(let j=0;j<8;j++){
     const x=-17.8+i*1.7,z=57.2+j*1.575
     const shade=['#a7563c','#bd613d','#ac583b','#975038'][(i*3+j*7)%4]
     quad(slab(x,z),slab(x+1.684,z),slab(x+1.684,z+1.56),slab(x,z+1.56),
       shade,'#dd844a',(i+j)%3?'#f5ae5c':'#dc7943','#d67b41')
   }
   for(const s of [-1,1]){
     for(const [a,b,c] of [[-.167,.167,gleam],[-.142,.142,'#1a9a9a']]){
       const track=(i,t)=>{
         const [w,z]=[[3.17,57.25],[3.17,64.53],[5.84,66.61],[5.84,69.8]][i]
         return [-11+s*(w+t),a<-.15?.092:.096,z]
       }
       for(let i=0;i<3;i++)quad(track(i,a),track(i,b),track(i+1,b),track(i+1,a),c)
     }
   }
   box(-11,.103,63.5,4.38,.008,1.19,'#803f35')
   box(-11,.11,63.5,4.12,.006,1.025,'#48223a')
   box(-11,.103,69.35,10.88,.008,.9,'#733434')

   // The theatre screen is the backing of the west rock cut. Keep the
   // relief tight to it and hang the three raking lights above the lane.
   const strata=['#57243b','#b44336','#f67842','#178b90','#125562','#b44932','#f08645','#9a3831','#df5536','#622037']
   const ledge=(j,k)=>{
     const z=61.02+k*.527
     return [-19.409+.076*(1+sin(k*37+j*1.7)),j?.16+j*.459+.14*sin(k*.72)+.12*cos(j*4.6+k*.3):.14,z]
   }
   for(let k=0;k<16;k++)for(let j=0;j<9;j++){
     const hot=(1+cos((k-2)*tau/5))*.24*(1-Math.abs(j-5)*.111)
     quad(ledge(j,k),ledge(j,k+1),ledge(j+1,k+1),ledge(j+1,k),
       strata[j],mix(strata[j],peach,hot),mix(strata[j+1],peach,hot),mix(strata[j+1],cut,.49))
   }
   const wallBeam=(y,h,c)=>box(-19.29,y,65.25,.29,h,8.47,c)
   wallBeam(.31,.51,blue);wallBeam(.59,.055,gold);wallBeam(4.33,.34,blue);wallBeam(4.15,.087,navy)
   for(let k=0;k<3;k++){
     const z=62.38+2.6*k
     box(-19.1,4.24,z,.17,.36,.38,navy)
     strut([-19,4.24,z],[-18.6,3.92,z],.082,blue)
     box(-18.61,3.924,z,.22,.18,.27,gold)
     put('flute',-18.62,3.795,z,.27,.22,.26,navy,0,0,-.49)
     put('post',-18.685,3.68,z,.237,.047,.237,gold,0,0,-.49)
     put('post',-18.71,3.652,z,.188,.02,.188,cream,0,0,-.49,true)
   }
   let trail
   for(let i=0;i<=30;i++){
     const t=i*.39,r=.11+.077*t
     const p=[-19.19,2.06+r*sin(t),64.42+r*cos(t)]
     if(i)strut(trail,p,.036+.004*i,i%4?peach:chalk)
     trail=p
   }
   for(let i=0;i<6;i++){
     const [x,y,z]=trail
     const next=[x,y+.112,z+.52]
     strut(trail,next,.097,chalk);strut(next,[x,y+.63,z+.77],.061,peach)
     trail=next
   }
   // Riveted lintel at Relay Works. Leave the orange lettering clear.
   box(-11.01,5.053,70.009,13.84,.383,.069,blue)
   box(-11.01,5.306,69.921,13.84,.064,.052,gleam,0,0,0,true)
   for(const s of [-1,1]){
     const x=-12+s*4.72
     box(x,4.28,69.96,.17,1.21,.21,navy)
     box(x,3.72,69.96,.35,.21,.31,gold)
     put('flute',x,3.644,69.96,.358,.234,.357,blue)
     put('post',x,3.522,69.96,.31,.032,.31,cream,0,0,0,true)
     box(x+s*.545,4.421,69.967,.125,1.49,.129,blue,0,0,-s*.82)
   }

   // The rear strata-ledge has three unused bays east of the last pack.
   // Cross sections are cut through each mineral seam inside the brass bezel.
   for(const y of [.29,2.105]){
     box(-11,y,69.118,10.48,.224,.132,plum)
     box(-11,y+.114,69.052,10.48,.043,.042,honey)
   }
   for(let i=0;i<3;i++){
     const x=-9.614+i*1.497,y=1.195
     box(x,y,69.425,1.482,1.587,.38,'#92422e')
     rim(front,x,y,69.16,.614,.614,[[1,.103],[1,.01,umber],[.942,-.036,gold],[.84,-.028,gleam],[.805,.044,plum]],20)
     const section=(j,k)=>{
       const t=(j/5-.5)*Math.PI,r=.502*cos(t),p=k/3-1
       return [x+r*p,y+.5*sin(t)+r*.114*sin(k*2.3+i+j),69.197]
     }
     for(let j=0;j<5;j++)for(let k=0;k<6;k++){
       const c=['#b663b7','#ed8d55','#1a9c9a','#944139','#f67948'][j]
       if(j>0)tri(section(j,k),section(j,k+1),section(j+1,k+1),c,mix(c,cut,.34),mix(c,chalk,.22))
       if(j<4)tri(section(j,k),section(j+1,k+1),section(j+1,k),c,mix(c,chalk,.22),c)
     }
     for(let k=0;k<6;k++){
       const a=tau*k/6
       put('stone',x+.554*cos(a),y+.554*sin(a),69.113,.047,.047,.033,gleam)
     }
   }
   const shard=(x,y,z,h,a)=>{
     const ring=R(5,(_,t)=>[x+h*.187*cos(t),y+h*.32,z+h*.159*sin(t)])
     for(let k=0;k<5;k++){
       const p=ring[k],q=ring[(k+1)%5]
       tri(p,q,[x+a*h,y+h,z],['#f687e6','#b173fc','#49c3fa','#9dedff','#ff9ce5'][k],'#9d65ef',cream)
       tri(p,q,[x,y,z],'#997ced','#72f2eb','#743877')
     }
   }
   for(let i=0;i<23;i++){
     const x=-15.945+i*.448
     put('stone',x,2.198,69.332,.369,.17+.113*cos(i*7),.279,i%3===0?honey:'#ba4e36',0,i,.47)
     if(i===2||i===18||i===21)for(let k=-1;k<=1;k++)shard(x+.12*k,2.21,69.32,.715-.244*Math.abs(k),.38*k)
   }
   for(let i=0;i<4;i++){
     let end
     for(let k=0;k<7;k++){
       const a=k*tau/12,p=[-8.969+.338*cos(a)+i*.346,2.278+.56*sin(a)-i*.059,69.354+.17*cos(a)]
       if(k)strut(end,p,.047,chalk)
       end=p
     }
   }

   // Field lab. Retain the two pack positions, the two portrait cards
   // and the five atlas facings. A shallow sample tray caps the latter.
   for(const x of [-12.935,-9.065]){
     box(x,.568,63.126,.121,.965,.121,plum)
     for(const y of [.204,1.005])box(x,y,63.102,.138,.135,.097,gold)
   }
   box(-11,1.01,63.066,3.99,.154,.055,plum)
   box(-11,1.09,63.06,3.99,.033,.04,gold)
   for(let i=0;i<2;i++){
     const x=-12.687+i*.516
     box(x,1.59,63.291,.496,.084,.472,teal)
     box(x,1.487,63.283,.501,.033,.466,navy)
     box(x,1.415,63.06,.236,.202,.022,teal)
     for(const s of [-1,1]){
       box(x+s*.151,1.473,63.062,.093,.169,.032,gold)
       box(x+s*.151,1.473,63.046,.064,.096,.012,navy)
       box(x+s*.151,1.491,63.036,.053,.04,.014,gleam)
     }
     box(x,1.663,63.238,.236,.066,.069,gold)
   }
   for(let i=0;i<5;i++){
     const x=-11.19+i*.4
     box(x,1.231,63.058,.359,.277,.021,i%2?'#af542f':'#d47435')
     box(x,1.31,63.042,.31,.039,.021,peach)
     put('stone',x,1.21,63.03,.052,.054,.023,gleam)
   }
   box(-10.415,1.553,63.468,2.118,.073,.793,'#d48647')
   for(const z of [63.096,63.83])box(-10.415,1.585,z,2.125,.118,.066,gold)
   for(const x of [-11.452,-9.389])box(x,1.59,63.47,.066,.117,.778,honey)
   for(let i=0;i<11;i++){
     const x=-11.35+.184*i
     put('stone',x,1.588,63.37,.23,.063+.039*sin(i),.211,i%2?'#cf8441':'#eb9f51')
     if(i<9){
       const y=1.624+.106*sin(i*.38),z=63.344+.089*sin(i*.6)
       put('stone',x+.107,y,z,.129,.068,.073,chalk)
       if(i>0)strut([x+.073,y,z],[x+.122,y-.114,z-.121],.022,chalk)
     }
   }
   put('stone',-9.707,1.696,63.3,.195,.121,.139,chalk)
   for(const s of [-1,1])put('stone',-9.707+.079*s,1.734,63.186,.046,.052,.038,cut)
   for(const [x,c] of [[-11.369,'#f554ab'],[-10.533,'#bcf121'],[-9.766,'#ff5db1']]){
     box(x,1.778,63.51,.019,.384,.019,gleam)
     tri([x,1.969,63.51],[x+.202,1.918,63.548],[x,1.842,63.51],c,c,gleam)
   }
   // Specimen rack, brush, scoop and articulated magnifier.
   box(-11.886,1.331,63.665,.713,.484,.267,teal)
   for(let i=0;i<4;i++){
     const x=-12.136+i*.166
     put('post',x,1.739,63.655,.063,.318,.063,['#dc375f','#57eaff',gold,'#b555ff'][i])
     put('post',x,1.902,63.655,.071,.052,.071,gleam)
     box(x-.023,1.751,63.59,.016,.183,.014,cream,0,0,0,true)
   }
   box(-10.103,1.662,63.115,.41,.058,.07,'#ad234e',0,.085,-.07)
   box(-10.338,1.68,63.1,.112,.091,.093,navy)
   for(let i=0;i<5;i++)box(-10.449,1.635+i*.021,63.102,.135,.019,.089,chalk,0,0,(i-2)*.083)
   put('stone',-9.533,1.647,63.207,.068,.029,.103,'#d5d8ea')
   strut([-9.539,1.653,63.281],[-9.444,1.785,63.572],.029,navy)
   put('post',-9.184,1.141,63.246,.116,.099,.116,navy)
   strut([-9.184,1.184,63.246],[-9.127,1.531,63.26],.049,gold)
   strut([-9.127,1.531,63.26],[-9.312,1.748,63.211],.037,navy)
   rim(front,-9.132,1.53,63.176,.076,.076,hinge,8)
   const lens=(u,v,d)=>[-9.444+u,1.869+v-.38*u,63.241+d+.35*v]
   rim(lens,0,0,0,.236,.184,[[1,.063],[1,-.015,honey],[.942,-.037,gleam],[.81,-.037,gold],[.77,.039,navy]],16)
   tri(lens(-.178,-.014,0),lens(-.118,.099,0),lens(.104,.097,0),'#6aafff',cream,'#bcfff1')
   finish('details0','Fossil Dig · sky-sieve and field lab')
 }

 // Relay Works. The suspended builder holds an unfinished gear in two clamps.
 // The gear sits off-centre, clearing the visor from the entrance.
 const cog=-11.47
 for(const s of [-1,1]){
   const x=-12+s*1.58
   put('stone',x,4.31,75,.88,.65,.77,'#df5c44')
   beam([x,4.28,75],[x+s*.54,3.98,74.52],.325,'#39528c')
   put('post',x+s*.54,3.98,74.52,.36,.52,.36,ink,Math.PI/2)
   put('post',x+s*.54,3.98,74.24,.21,.08,.21,brass,Math.PI/2,0,0,true)
   beam([x+s*.52,3.91,74.44],[cog+s*.82,3.86,74.01],.194,'#5279b3')
   box(cog+s*.72,3.86,74.01,.23,.47,.29,'#df5c44')
   for(const dy of [-.17,.17])box(cog+s*.49,3.86+dy,74.01,.38,.11,.29,ivory)
   put('spire',-12+s*.73,4.81,75,.25,.68,.31,'#ffd766',0,0,-s*.67)
   beam([x,4.64,75],[x,5.28,75],.059,ink)
 }
 box(-12,4.33,75,1.7,1.08,1.12,'#e7e9c9')
 box(-12,4.561,74.41,1.49,.46,.1,ink)
 for(const s of [-1,1])box(-12+.32*s,4.565,74.33,.33,.14,.073,'#55e9ed',0,0,-s*.18,true)
 for(let j=-1;j<=1;j++)box(-12+j*.15,4.16,74.42,.056,.15,.076,'#39528c')
 put('post',cog,3.87,74.02,.334,.128,.334,'#ff993a',Math.PI/2)
 put('post',cog,3.87,73.94,.119,.05,.119,ink,Math.PI/2)
 for(let j=0;j<6;j++){
   const a=j*tau/6
   box(cog+.355*cos(a),3.87+.355*sin(a),74.02,.135,.139,.119,'#ffb43e',0,0,a)
   put('post',cog+.218*cos(a),3.87+.218*sin(a),73.937,.038,.039,.038,ink,Math.PI/2)
 }
 for(let j=0;j<4;j++){
    const a=20+5.3*j
    put('stone',a,4.77,64,2,1.03,2.51,jewel[j])
    put('seed',a,5.31,64,.85,.71,1.58,ink)
    for(let s of [-1,1])put('stone',a+s*1.21,4.35,65,.41,.63,1.92,ivory)
 }
 // Skyway: three gate hoops on the racer lap's z 43 straight (the ribbon runs along x at about 2.8 m). They replace the old 13-hoop oval that tangled with the track.
 for(const [j,x] of [29.65,31.5,33.55].entries())put('band',x,3.3,43,.7,.7,.4,jewel[(j*2)%7],0,Math.PI/2,0,true)
 // Shipping trolleys and staff scale figures. All figures may be hidden at once.
 for(let [l,x,z,crew] of [['0',-25,8],['0',-11,14],['0',9,16],['0',-31,38],['0',-30,45.85],['0',28,60],['0',-8,74],['0',-44,31,1],['0',-58,61,1],['0',-58,13,1],['1',10,3.75],['1',-54,33,1],['2',-29,38],['G',-36,71]]){
   group('people'+l)
   const y=D.levels[l]+.08
   for(let s of [-1,1]){
     beam([x+s*.16,y,z],[x+s*.12,y+.71,z],.09,ink)
     beam([x+s*.23,y+1.14,z],[x+s*.33,y+.78,z-.21],.096,C[3])
     put('stone',x+s*.22,y+1.69,z,.12,.24,.11,crew?C[6]:C[5],0,0,-s*.6)
   }
   put('flute',x,y+.96,z,.34,.65,.24,crew?C[6]:tint(String(x)),Math.PI)
   put('round',x,y+1.48,z,.29,.27,.24,'#55babb')
   for(let s of [-1,1])put('seed',x+s*.11,y+1.5,z-.21,.061,.073,.054,ink)
   if((crew||x===9||x===-11)&&l==='0'){
     box(x,y+.49,z-.89,.78,.54,1.12,C[1])
     box(x,y+.71,z-.89,.86,.105,1.2,C[6])
     box(x,y+.22,z-.89,.71,.081,1,C[5],0,0,0,true)
   }
 }
 group('people1')
 for(const q of seats){
   if(q.s!==1||![-8,-7.2,3.9,-48.7].some(x=>Math.abs(x-q.x)<.08))continue
   q.occupied=true
   const {x,z}=q,y=q.y-1.16
   put('flute',x,y+.76,z,.32,.54,.23,tint(String(x)),Math.PI)
   put('round',x,y+1.19,z,.23,.22,.2,'#55babb')
   for(const s of [-1,1]){
     const a=x+s*.115
     beam([a,y+.52,z],[a,y+.52,z-.38],.072,ink)
     beam([a,y+.52,z-.38],[a,y+.08,z-.41],.065,ink)
     beam([x+s*.19,y+.96,z],[x+s*.2,y+.83,z-.38],.055,C[3])
     put('seed',x+s*.085,y+1.2,z-.18,.05,.06,.04,ink)
   }
 }
 group('details1')
 // The old overhead disc chain over the Midway (x 33, z 25..33) and the nine hoops over the Clock Garden were removed: both now sit under hero pieces
 // (the MIDWAY header and the marble run) that they z-fought and crossed.
 // Brass fan vault above the seven collector bays at L6.
 {
   // Local +Z points out of the cabinet. Bake the spots, brass glints and underside
   // bounce into the surfaces so the whole case can share a single opaque material.
   const pos=[],rgb=[],colors=new Map(),sides=[-1,1],night='#231333',wine='#62173f',
     velvet='#c52b54',red='#f63239',gold='#ffb735',bronze='#a74b2a',glint='#fff29a',
     mint='#55ffea',sea='#08626a',peacock='#073546',ice='#93eeff',blue='#3476ba',
     chalk='#fffae1',coal='#15122b',lilac='#ba79ff',lime='#e3f936',petrol='#18617a',
     halos=['#ff402d','#00d6c8','#a051ed','#ffaf22','#ef286e','#3177ef','#00b881']
   let origin,scale,yaw
   function at(x,y,z,r=1,angle=0){origin=[x,y,-z];scale=r;yaw=angle}
   function vertex([x,y,z],color,f=1){
     pos.push(origin[0]+scale*(x*cos(yaw)+z*sin(yaw)),origin[1]+scale*y,origin[2]+scale*(z*cos(yaw)-x*sin(yaw)))
     if(!colors.has(color))colors.set(color,new THREE.Color(color))
     const c=colors.get(color)
     rgb.push(c.r*f,c.g*f,c.b*f)
   }
   function tri(a,b,c,p,q=p,r=p,f=1){
     vertex(a,p,f);vertex(b,q,f);vertex(c,r,f)
   }
   function quad(a,b,c,d,p,q=p,r=q,s=p,f=1){
     tri(a,b,c,p,q,r,f);tri(c,d,a,r,s,p,f)
   }
   const ring=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*tau/n,i))
   const each=(list,fn)=>list.forEach((a,i)=>fn(a,list[(i+1)%list.length],i))
   function panel(x,y,z,w,h,c,top=c,a=0){
     const p=(i,j)=>[x+(i*w*cos(a)-j*h*sin(a))/2,y+(j*h*cos(a)+i*w*sin(a))/2,z]
     quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),c,c,top,top)
   }
   function oval(x,y,z,w,h,c,hi=c,n=9,a=0){
     const rim=ring(n,t=>[x+w*cos(t)*cos(a)-h*sin(t)*sin(a),y+w*cos(t)*sin(a)+h*sin(t)*cos(a),z])
     each(rim,(p,q)=>tri([x,y,z],p,q,hi,c,c))
   }
   function bezel(x,y,z,w,h,thick,c,hi,n=12,a=0){
     const p=(t,r)=>[x+(w-r)*cos(t)*cos(a)-(h-r)*sin(t)*sin(a),y+(w-r)*cos(t)*sin(a)+(h-r)*sin(t)*cos(a),z+r*.22]
     each(ring(n,t=>t),(t,u,i)=>quad(p(t,0),p(u,0),p(u,thick),p(t,thick),c,c,hi,hi,.66+.34*cos(t*3+.8)))
   }
   // Flat-sided turned forms. Each row specifies height, two radii and enamel.
   function turn(x,y,z,rows,n=8){
     let last,col
     for(const [b,w,d,c] of rows){
       const row=ring(n,t=>[x+w*sin(t),y+b,z+d*cos(t)])
       if(last)each(last,(p,q,i)=>{
         const j=(i+1)%n,f=.77+.22*cos((i+1)*tau/n)
         if(!w)tri(p,q,row[i],col,col,c,f)
         else if(p[0]===q[0]&&p[2]===q[2])tri(p,row[j],row[i],col,c,c,f)
         else quad(p,q,row[j],row[i],col,col,c,c,f)
       })
       last=row;col=c
     }
   }
   function bulb(x,y,z,w,h,d,c,hi=c,n=7){
     turn(x,y,z,[[-h,0,0,mix(c,night,.62)],[-.34*h,w*.95,d*.95,c],[.42*h,w*.9,d*.9,hi],[h,0,0,mix(hi,chalk,.34)]],n)
   }
   function shaft(a,b,r,c,end=r,n=6,cap=true){
     const axis=new THREE.Vector3().fromArray(b).sub(new THREE.Vector3().fromArray(a)).normalize()
     const u=axis.clone().cross(new THREE.Vector3(0,0,1))
     if(u.lengthSq()<.01)u.set(1,0,0)
     u.normalize()
     const v=axis.clone().cross(u)
     const row=(p,w)=>ring(n,t=>p.map((k,i)=>k+w*(cos(t)*u.getComponent(i)+sin(t)*v.getComponent(i))))
     const lo=row(a,r),hi=row(b,end)
     each(lo,(p,q,i)=>{
       const j=(i+1)%n,f=.69+.31*sin((i+.5)*tau/n)
       if(end)quad(p,q,hi[j],hi[i],c,c,c,c,f)
       else tri(p,q,b,c,c,c,f)
       if(cap&&end)tri(hi[i],hi[j],b,c)
     })
   }
   function stroke(x,y,u,v,z,w,c){
     panel((x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y)+w*.35,w,c,c,Math.atan2(v-y,u-x))
   }
   function star(x,y,z,w,h,c,n=8){
     const r=ring(2*n,(t,i)=>[x+w*cos(t)*(i%2?.61:1),y+h*sin(t)*(i%2?.61:1),z])
     each(r,(p,q)=>tri([x,y,z],p,q,c))
   }
   function eye(x,y,z,r,dir=0,iris=coal){
     oval(x,y,z,r,r,chalk,glint,10)
     oval(x+dir*r,y+.03*r,z+.006,r*.65,r*.71,iris,coal)
     oval(x+(dir-.21)*r,y+.33*r,z+.012,r*.18,r*.18,'#ffffff',chalk,6)
   }
   function key(x,y,z,r){
     bezel(x,y,z,r,r,r*.32,gold,glint,8)
     panel(x,y-1.82*r,z,.37*r,2*r,bronze,glint)
     panel(x+.27*r,y-2.5*r,z+.003,.76*r,.38*r,gold,glint)
   }
   // Seven different sculpts. The loose editions keep the identifying outlines
   // and face paint, with simplified limbs and mouldings at shelf scale.
   function figure(j,full,trial=false){
     if(j===0){
       // Chalkfiend's slate is a chipped wedge with chalk lines on the flat bevel.
       const outline=[[-.4,.24],[-.31,.16],[.34,.19],[.42,.31],[.1,1.02],[-.1,.99]]
       const face=outline.map(([x,y])=>[x,y,.16])
       each(face,(a,b,i)=>{
         tri([0,.53,.16],a,b,'#243049','#425261','#253645')
         tri([0,.48,-.24],a,b,i%2?'#253947':coal)
       })
       shaft([0,.95,0],[.16,1.22,0],.068,chalk)
       for(const s of sides){
         shaft([s*.22,.19,0],[s*.25,.013,.01],.075,coal,.134)
         shaft([s*.27,.48,0],[s*.42,.78,.03],.07,'#38516a',.104)
         if(full)for(let i=-1;i<=1;i++){
           shaft([s*.42+i*.058,.76,.028],[s*.446+i*.065,.86+.04*cos(i*2),.068],.044,'#405872',.036,4)
           panel(s*.25+i*.074,.064,.133,.017,.085,glint)
         }
         bezel(s*.106,.76,.172,s<0?.09:.057,s<0?.09:.057,.022,chalk,chalk,9)
         oval(s*.106+.015,.76,.18,.019,.019,chalk,chalk,5)
       }
       const grin=[[-.19,.59],[-.09,.52],[-.03,.61],[.03,.51],[.12,.62],[.2,.59],[.12,.37],[.06,.42],[0,.34],[-.09,.45]]
       each(grin,([a,b],[c,d])=>stroke(a,b,c,d,.18,.027,chalk))
       star(-.25,.4,.18,.063,.063,'#ff76c2',5)
       star(.25,.3,.18,.054,.054,lime,5)
       if(full)for(let i=0;i<3;i++)stroke(-.08+i*.075,.865,-.11+i*.106,.937,.18,.026,[red,gold,mint][i])
     }
     if(j===1){
       // Honeyknuckle's pod, folded vanes and ribbed gauntlet.
       bulb(0,.45,-.04,.32,.32,.21,bronze,gold)
       bulb(.035,.82,.04,.29,.27,.18,bronze,glint)
       for(const s of sides){
         const x=s*.14+.035
         shaft([s*.14,.33,0],[s*.25,.04,.03],.074,coal,.105)
         bulb(s*.25,.08,.07,.144,.095,.131,gold,chalk,6)
         shaft([s*.16,.51,-.1],[s*.48,1.01,-.14],.138,glint,.029)
         shaft([s*.17,.48,-.075],[s*.408,.897,-.09],.065,'#ff9741',.012,5)
         bulb(s*.26,.58,.039,.13,.153,.147,gold,chalk)
         oval(x,.848,.237,.145,.17,bronze,gold)
         oval(x,.859,.244,.116,.14,sea,mint)
         oval(x-.037,.912,.25,.032,.042,chalk,chalk,5)
         if(full){
           shaft([x,.975,0],[x+s*.06,1.143,.05],.024,gold,.01)
           bulb(x+s*.06,1.143,.05,.037,.04,.035,red,glint)
           for(let i=0;i<2;i++)bulb(s*.102,.368+i*.116,.139,.112,.094,.09,'#dc5907',gold,6)
         }
       }
       shaft([-.25,.6,.09],[-.25,.34,.22],.072,peacock)
       shaft([-.25,.34,.22],[.16,.49,.26],.103,gold,.078)
       bulb(.203,.485,.26,.159,.131,.088,bronze,glint)
       key(.385,.735,.26,.091)
       if(full)for(let i=0;i<3;i++){
         shaft([.152,.413+.065*i,.314],[.34,.44+.066*i,.321],.035,chalk,.031)
         shaft([.34,.44+.066*i,.321],[.386,.465+.066*i,.293],.033,gold,.024)
         panel(-.246,.385+.056*i,.293,.146,.021,glint)
       }
     }
     if(j===2){
       // Spiral Reef. Each tine loops back into a pierced ice-blue crown.
       turn(0,0,0,[[.05,.29,.124,blue],[.28,.157,.155,ice],[.56,.192,.16,chalk],[.79,.066,.085,blue]],7)
       bulb(0,.855,.055,.244,.223,.169,ice,chalk)
       for(let i=-2;i<=2;i++){
         const a=i*.562,x=.36*sin(a),y=.81+.364*cos(a)
         shaft([.09*i,.86,-.02],[x,y,-.06],.064,ice,.031,5)
         bezel(x,y,.005,.062,.11,.032,ice,chalk,8,-a)
         if(full)bulb(x+.105*sin(a),y+.105*cos(a),.009,.029,.04,.029,lilac,chalk,5)
       }
       for(const s of sides){
         bulb(.16*s,.061,.05,.115,.095,.135,ice,chalk,6)
         oval(s*.094,.874,.219,.059,.079,peacock,coal)
         oval(s*.094-.014,.901,.226,.014,.021,chalk,chalk,5)
         const h=s<0?.634:.284
         shaft([s*.128,.645,0],[s*.338,h+.07,.04],.076,ice,.05)
         shaft([s*.29,h+.109,.03],[s*.383,h+.04,.066],.066,'#8445da',.107)
         shaft([s*.37,h+.04,.06],[s*.476,h-.028,.12],.052,chalk,.026)
         if(full)for(let i=0;i<3;i++)oval(s*(.063+i*.044),.314-i*.084,.137,.028,.039,sea,blue,6)
       }
       star(0,.504,.162,.16,.18,blue,12)
       oval(0,.504,.166,.09,.11,peacock,mint)
     }
     if(j===3){
       // Zippermaw. Five striped horns, a sunburst furnace and a zipper curving
       // down the back. The honey casting is displayed facing away.
       const hide=trial?'#fca029':petrol,trim=trial?gold:red,shade=trial?bronze:peacock
       turn(0,0,0,[[.158,0,0,shade],[.29,.34,.239,shade],[.51,.388,.282,hide],[.8,.31,.203,hide],[1.072,.312,.2,hide],[1.243,.221,.18,trial?glint:'#3b90a4'],[1.28,0,0,hide]],full?12:8)
       for(let i=-2;i<=2;i++){
         const a=i*.672,t=r=>[r*sin(a),1.031+r*cos(a),.01]
         shaft(t(.215),t(.455),.105,trial?glint:gold,.021)
         shaft(t(.391),t(.478),.05,trim,.017)
         if(full)shaft(t(.303),t(.351),.083,trim,.066)
       }
       for(const s of sides){
         shaft([s*.208,.358,0],[s*.337,.106,.016],.14,hide,.102)
         shaft([s*.297,.194,.023],[s*.339,.078,.033],.132,trim,.123)
         bulb(s*.339,.067,.081,.153,.094,.164,shade,hide)
         shaft([s*.207,.71,.01],[s*.41,.556+.081*s,.22],.13,shade,.09)
         shaft([s*.35,.578+.081*s,.159],[s*.414,.552+.081*s,.225],.114,trim,.11)
         bulb(s*.43,.574+.081*s,.243,.105,.109,.115,shade,hide)
         if(full)for(let i=-1;i<=1;i++){
           shaft([s*.43+.054*i,.588+.081*s+.044*cos(3*i),.312],[s*.444+.081*i,.568+.081*s+.047*cos(3*i),.405],.04,glint,.009,5)
           bulb(s*.339+.079*i,.062,.201,.039,.043,.071,gold,chalk,5)
         }
       }
       if(!trial){
         star(0,.477,.286,.324,.249,trim,12)
         star(0,.477,.289,.261,.228,glint,12)
         oval(0,.477,.294,.154,.156,'#ed3816','#fff518',12)
         oval(-.028,.487,.301,.077,.099,'#ff9e00',chalk)
         star(0,1.083,.219,.303,.216,trim,11)
         eye(0,1.105,.227,.15,-.05,sea)
         oval(0,1.108,.246,.064,.062,coal)
         oval(-.037,1.159,.254,.024,.024,chalk)
         oval(0,.859,.237,.307,.159,red,wine,14)
         oval(0,.851,.249,.272,.127,night,coal,14)
         oval(.032,.791,.257,.143,.052,velvet,'#ff7e75')
         for(const s of sides)for(let i=0;i<4;i++){
           const x=(i-1.5)*.112,y=.852+s*(.132-x*x)
           shaft([x,y,.271],[x*.94,y-s*.066,.282],.037,chalk,.01,5)
         }
       }
       if(full||trial){
         const teeth=[[.296,-.235],[.43,-.28],[.525,-.292],[.655,-.26],[.81,-.219],[1.034,-.215],[1.198,-.195]]
         teeth.slice(1).forEach(([h,z],i)=>{
           const [b,d]=teeth[i]
           shaft([0,b,d],[0,h,z],.036,bronze,.036,5,false)
           for(let k=0;k<3;k++)panel(k===1?.01:-.01,b+(h-b)*k/3,d+(z-d)*k/3-.039,.075,.02,glint)
         })
         bezel(.038,1.054,-.27,.046,.097,.021,gold,chalk,8,.32)
       }
     }
     if(j===4){
       // Thumbsquish ties itself in knots.
       bulb(-.058,.288,0,.32,.321,.2,'#839a10',lime,9)
       for(let i=-1;i<=1;i++){
         const x=-.066+.264*i,y=i?.743-i*.03:.952
         shaft([i*.093-.053,.41,0],[x,y,0],.066,lime,.039)
         bulb(x,y,0,.159,.162,.11,'#9035ac',lilac)
         eye(x,y,.114,.115,-.23)
       }
       oval(-.059,.401,.204,.183,.103,wine,coal)
       panel(-.102,.454,.21,.067,.081,glint,chalk,.14)
       panel(-.017,.452,.21,.066,.079,glint,chalk,.06)
       for(const s of sides){
         shaft([s*.233-.06,.173,.094],[s*.061-.06,.245,.235],.065,lime,.057)
         bulb(s*.059-.06,.246,.232,.076,.068,.053,'#a0b514',lime,6)
         oval(-.058+s*.136,.107,.156,.051,.047,lilac,velvet,6)
       }
       const coil=t=>[.333+(.185-.019*t)*sin(t),.31-(.185-.019*t)*cos(t),-.018]
       for(let i=0;i<12;i++)shaft(coil(i*.632),coil((i+1)*.632),.056,i%2?lilac:lime,.054,5,false)
     }
     if(j===5){
       // Coralhammer's offset knee pistons, dorsal armour and raised mallet.
       shaft([.049,.3,0],[-.024,.715,0],.161,wine,.248)
       bulb(-.068,.812,.054,.231,.202,.156,red,'#ff9762',7)
       panel(-.09,.838,.234,.321,.092,coal,night,.19)
       panel(-.115,.847,.24,.16,.045,glint,chalk,.19)
       for(const s of sides){
         const z=.089-s*.085
         shaft([s*.122,.428,0],[s*.236,.31,z],.11,red,.108)
         shaft([s*.236,.31,z],[s*.248,.084,z],.076,peacock,.056)
         shaft([s*.242,.218,z],[s*.255,.069,z],.08,red,.133)
         bulb(s*.259,.062,z+.045,.135,.088,.137,red,glint,6)
         oval(s*.236,.305,z+.105,.084,.075,gold,red,6)
       }
       for(let i=0;i<4;i++)shaft([.19,.48+i*.099,-.076],[.441-.069*i,.643+i*.139,-.077],.076,chalk,.014,5)
       shaft([.171,.643,0],[.361,.426,.082],.115,red,.079)
       shaft([.361,.428,.082],[.277,.334,.218],.109,bronze,.076)
       shaft([-.14,.617,0],[-.326,.663,.154],.112,red,.096)
       shaft([-.325,.61,.157],[-.355,.935,.177],.064,peacock,.054)
       shaft([-.269,1.113,.139],[-.387,.906,.221],.162,red,.157,6)
       shaft([-.377,.93,.218],[-.427,.847,.244],.172,glint,.177,6)
       oval(-.391,.88,.392,.087,.064,red,bronze,6)
     }
     if(j===6){
       bulb(-.052,.339,0,.316,.226,.216,bronze,gold,8)
       shaft([-.052,.348,0],[-.052,.395,0],.32,glint,.309,9,false)
       for(let i=-1;i<=1;i++)shaft([-.052+i*.151,.27,0],[-.052+i*.257,.006,i?0:.126],.063,gold,.032)
       for(const s of sides){
         const x=-.052+s*.204,y=.815+s*.067
         shaft([-.052+s*.046,.487,0],[x,y,0],.061,lilac,.039)
         bulb(x,y,0,.206,.203,.143,'#9d52c4','#f7baff',8)
         for(const k of sides)eye(x+.062*k+.019*s,y+.062,.145,.042,s*.22)
         oval(x+s*.022,y-.05,.146,.132,.061,coal,wine,8,.16*s)
         for(let i=-1;i<=1;i++)panel(x+.06*i+s*.02,y-.026+.01*i*s,.154,.033,.041,glint,chalk)
       }
       key(-.05,.354,.233,.06)
       shaft([.21,.327,0],[.405,.327,.027],.037,gold)
       for(let i=0;i<2;i++)bezel(.407,.244+i*.169,.063,.084,.091,.028,gold,glint,9)
     }
   }
   // The rail is behind the island. Fan out from the original hub and lift
   // the central elbow clear of the horn tips. The outer pupils look inward.
   for(let j=0;j<7;j++){
     const s=j-3,x=10.5+s*1.2,hero=!s,c=halos[j],w=hero?.68:.577,h=hero?.986:.821
     at(x,8.28,55.51)
     const cy=h+.018
     oval(0,cy,-.035,w,h,bronze,glint,20)
     const rim=ring(20,t=>[w*cos(t),cy+h*sin(t),.056])
     each(rim,(a,b,i)=>{
       const back=([u,v])=>[u,v,-.035],inner=([u,v])=>[u*.895,cy+(v-cy)*.895,.039]
       quad(a,b,back(b),back(a),bronze,gold,bronze,bronze)
       quad(a,b,inner(b),inner(a),gold,glint,bronze,gold,.74+.26*sin(i*1.2))
       const p=inner(a),q=inner(b),r=([u,v])=>[u*.68,cy+(v-cy)*.68,.018]
       const shadow=mix(c,night,.69)
       quad(p,q,r(q),r(p),shadow,shadow,c,c,.78+.22*cos(i*4))
       tri([0,cy,-.021],r(p),r(q),mix(c,chalk,.48),c,c)
     })
     // Recessed brass drive ring with a velvet pad and a dark contact pool.
     const rad=hero?.621:.49
     turn(0,0,.264,[[0,rad,.27,bronze],[.045,rad,.27,glint],[.071,rad*.93,.255,gold],[.114,rad*.91,.243,velvet],[.117,0,0,night]],12)
     for(let k=-2;k<=2;k++)oval(k*rad*.356,.054,.265+.273*Math.sqrt(1-(k*.356)**2),.014,.018,bronze,glint,5)
     // In the approach view the handwheel projects over bay five. A second
     // step under the shortest casting puts its worried mouth above the rim.
     const lift=j===4?.218:0
     if(lift)turn(-.061,.117,.278,[[0,.35,.217,bronze],[.032,.355,.222,gold],[.175,.308,.203,wine],[.2,.344,.216,red],[lift,0,0,night]],10)
     at(x-(lift?.066:0),8.397+lift,55.164,hero?1.099:[1.003,1.054,.99,1,1.036,.985,1.068][j],-s*.104+(hero?.081:-.105))
     figure(j,true)
     if(hero){at(x+.48,8.397,54.993,.304,2.83);figure(3,false,true)}
     at(10.5,0,52.5)
     const X=x-10.5,Y=hero?10.304:9.948
     const path=[[0,10.294,0],[.67*X,10.427,-1.41],[.947*X,10.443,-2.094],[X,10.414,-2.331],[X,Y+.113,-2.407],[X,Y,-2.407]]
     for(let i=1;i<path.length;i++){
       const p=path[i-1],q=path[i]
       shaft(p,q,.074,gold,.074,8,false)
       if(i===2||i===4){
         const band=t=>p.map((a,k)=>a+(q[k]-a)*t)
         shaft(band(.18),band(.56),.095,bronze,.095,8,false)
         shaft(band(.225),band(.518),.101,c,.101,8,false)
         shaft(band(.502),band(.572),.103,glint,.104,8,false)
       }
     }
     turn(X,Y,-2.407,[[.076,.107,.107,bronze],[.011,.082,.082,glint],[-.075,.159,.159,bronze],[-.091,.158,.158,gold],[-.095,0,0,chalk]],9)
     bulb(X,Y-.102,-2.407,.101,.045,.096,glint,chalk,7)
   }
   // Underside of the vault. Recessed opal spirals are picked out in decreasing
   // sizes over the graduating green panels. The original beams remain fluted.
   at(10.5,0,52.5)
   for(let i=0;i<4;i++){
     const a=-4+i*3
     box(a+10.5,10.604,52,.216,.067,7.4,wine)
     box(a+10.5,10.56,52,.071,.024,7.4,gold,0,0,0,true)
     for(const s of sides)box(a+10.5+s*.134,10.62,52,.039,.099,7.4,bronze)
   }
   for(let k=0;k<5;k++){
     const x0=[-5.5,-4,-1,2,5][k],x1=[-4,-1,2,5,5.5][k],x=(x0+x1)/2
     quad([x0,10.698,4.44],[x1,10.698,4.44],[x1,10.698,-3.41],[x0,10.698,-3.41],peacock,sea,'#389226',peacock)
     if(k===4)continue
     for(let r=0;r<3;r++){
       const z=2.97-2.51*r,rad=Math.min(1.195,(x1-x0)*.443)
       for(let m=0;m<2;m++){
         let last
         for(let i=0;i<=23;i++){
           const a=i*.334+m*Math.PI,t=.059+.94*i/23
           const p=(d,y)=>[x+rad*cos(a)*(t+d),y,z+1.154*sin(a)*(t+d)]
           const row=[p(-.174*t,10.674),p(.171*t,10.674)]
           if(last)quad(last[0],last[1],row[1],row[0],sea,'#80cd35','#b6df2a',sea)
           if(i%2===1){
             const aperture=ring(7,b=>[x+rad*(cos(a)*(t+.098*t*cos(b))-sin(a)*.245*t*sin(b)),10.657,z+1.154*(sin(a)*(t+.098*t*cos(b))+cos(a)*.245*t*sin(b))])
             each(aperture,(u,v)=>tri(p(0,10.642),u,v,chalk,i%4===1?glint:'#cbfa4e',gold))
           }
           last=row
         }
       }
     }
   }
   turn(0,0,0,[[10.716,1.994,1.27,sea],[10.549,1.99,1.266,peacock],[10.49,1.81,1.169,mint],[10.469,1.66,1.071,sea],[10.471,0,0,night]],24)
   turn(0,0,0,[[10.59,.637,.637,bronze],[10.406,.65,.65,gold],[10.375,.518,.518,bronze],[10.279,.5,.5,glint],[10.053,.35,.35,'#fd8a05'],[9.971,.158,.158,glint],[9.94,0,0,chalk]],16)
   for(let i=0;i<16;i++){
     const a=tau*i/16
     tri([.5*cos(a),10.278,.5*sin(a)],[.35*cos(a-.121),10.054,.35*sin(a-.121)],[.35*cos(a+.121),10.054,.35*sin(a+.121)],gold,glint,i%3?bronze:glint)
   }
   // Angled, gold-edged fascia. Stroke lettering gives the crest room in the centre.
   at(10.5,10.34,51.228,1,-.245)
   const edge=(t,h,z)=>[t*1.769,h+.144*(1-t*t),z-.308*t*t+h*.39]
   for(let i=-6;i<6;i++){
     const a=i/6,b=(i+1)/6
     for(const [bottom,top,c,d] of [[-.321,-.25,bronze,glint],[-.25,.208,night,peacock],[.208,.252,gold,glint]])
       quad(edge(a,bottom,0),edge(b,bottom,0),edge(b,top,0),edge(a,top,0),c,c,d,d)
     quad(edge(a,-.321,0),edge(b,-.321,0),edge(b,-.321,-.18),edge(a,-.321,-.18),gold,bronze,peacock,peacock)
     quad(edge(a,.252,-.18),edge(b,.252,-.18),edge(b,-.321,-.18),edge(a,-.321,-.18),peacock,peacock,sea,sea)
   }
   const letters={F:['602','34'],I:['02','17','68'],G:['20685','54'],U:['0682'],R:['60253','48'],E:['2068','34'],V:['072'],A:['618','35'],L:['068'],T:['02','17']}
   for(const [word,start] of [['FIGURE',-1.576],['VAULT',.351]])[...word].forEach((letter,i)=>{
     const point=n=>edge((start+i*(start<0?.238:.27)+(n%3-1)*.079)/1.769,.122-Math.floor(n/3)*.157,.04)
     for(const path of letters[letter])for(let k=1;k<path.length;k++)
       shaft(point(+path[k-1]),point(+path[k]),.029,chalk,.029,5)
   })
   bulb(0,.116,.054,.211,.241,.104,bronze,glint,9)
   panel(0,-.078,.122,.115,.237,gold,glint)
   oval(0,.109,.167,.172,.122,coal,wine,12)
   eye(0,.113,.18,.101)
   // The island is a second fixture, three metres closer to the low camera.
   // Stock addresses, shelf pitch and pick direction come from the original run.
   const {b:[ix,iz,iw]}=D.items.find(item=>item.tag==='L6/I')
   const iy=D.levels['1']+.08
   const packs=stock.L6.find(run=>run.id==='L6/I').faces
   for(const f of packs){
     if(!f.key.startsWith('brief/'))continue
     const col=Math.round(f.x/.4-.5),j=Math.floor((col-(col>7?1:0))/2)
     const top=f.y>.6,window=(col%2===1)!==(col>7),c=halos[j],dark=mix(c,night,.718)
     const x=ix+f.x,y=iy+f.y
     at(x,y,iz)
     const w=f.w*.488
     // Wraps extend to the rear. The printed side spines sit behind the raised face.
     const depth=window?.118:.087
     for(const s of sides){
       const a=s*w
       quad([a,.01,-f.d],[a,.01,-depth],[a,.477,-depth],[a,.477,-f.d],night,dark,c,dark)
       tri([a,.164,-depth],[a,.322,-depth],[a,.411,-f.d],gold,glint,c)
     }
     quad([-w,.477,-depth],[w,.477,-depth],[w,.477,-f.d],[-w,.477,-f.d],c,c,dark,dark)
     panel(0,.242,-f.d,w*2,.469,dark,c)
     panel(0,.241,-depth,w*2,.469,dark,window?mix(c,chalk,.46):c)
     panel(0,.043,-.001,w*2,.078,night,velvet)
     quad([-w,.082,-.001],[w,.082,-.001],[w,.082,-depth],[-w,.082,-depth],velvet,red,velvet,wine)
     oval(0,.26,-depth+.003,.154,.194,window?dark:night,c,12)
     if(top&&window){
       bezel(0,.487,-depth,.056,.041,.017,bronze,glint,8)
       // Bevel glints on the clear shell, with an open field over the face.
       for(const s of sides){
         quad([s*w,.12,-depth],[s*w,.423,-depth],[s*.15,.381,.008],[s*.15,.084,.008],dark,ice,'#fff3e6',c)
         stroke(s*.149,.391,s*.114,.429,.012,.014,chalk)
       }
     }else{
       for(const s of sides){
         tri([s*w,.463,-depth+.009],[s*w,.33,-depth+.009],[s*.056,.45,-depth+.009],gold,glint,c)
         star(.13*s,.169,-depth+.011,.038,.044,glint,4)
       }
     }
     if(top&&col===7){
       // An articulated hand on the sample station, under the ruby wheel.
       at(x,y,iz+.052)
       turn(0,.079,0,[[0,.164,.088,bronze],[.035,.156,.087,gold],[.043,0,0,peacock]],10)
       shaft([-.037,.11,0],[0,.229,.009],.064,peacock,.05)
       bulb(0,.252,.012,.109,.086,.051,gold,chalk)
       for(let i=-1;i<3;i++){
         shaft([i*.048-.024,.255,.02],[i*.047-.021,.37+.016*cos(i*2),.025],.025,glint,.026)
         shaft([i*.047-.021,.37+.016*cos(i*2),.025],[i*.047-.029,.325,.066],.026,gold,.02)
       }
       shaft([-.09,.231,.037],[-.044,.293,.082],.03,chalk)
     }else if(window){
       const trial=col===7
       const size=[.273,.274,.276,.229,.292,.259,.286][j]
       at(x,y+.079,iz+.048,size,trial?Math.PI:Math.sin(col*2)*.176)
       figure(j,false,trial)
     }else{
       // Die-cut art with oversize character features. The bottom editions
       // reverse the colour blocks and use the same eye/key registration marks.
       const main=['#304454',gold,ice,petrol,lime,red,lilac][j]
       at(x,y+.244,iz+depth-.021,1,0)
       star(0,0,0,.163,.202,top?gold:mix(c,chalk,.37),9)
       if(j===0){
         tri([-.127,-.102,.008],[.127,-.102,.008],[0,.162,.008],coal,petrol,night)
         eye(-.032,.026,.016,.029)
         eye(.03,.026,.016,.018)
         for(let i=0;i<4;i++)stroke(-.063+i*.032,-.036-.042*(i%2),-.031+i*.032,-.078+.042*(i%2),.027,.011,chalk)
         panel(.014,.136,.016,.029,.071,chalk,chalk,-.31)
       }else if(j===3){
         star(0,.033,.008,.143,.152,red,7)
         oval(0,.011,.013,.116,.125,peacock,petrol)
         eye(0,.061,.022,.064,0,sea)
         oval(0,-.05,.022,.089,.044,red,coal)
         for(let i=-1;i<2;i++)panel(.041*i,-.029,.025,.017,.026,chalk)
       }else if(j===4){
         oval(0,-.061,.007,.108,.083,'#869e04',lime)
         for(let i=-1;i<2;i++){
           stroke(.04*i,-.061,i*.086,i?.06:.115,.011,.024,lime)
           eye(i*.086,i?.06:.115,.026,.039)
         }
         oval(0,-.056,.025,.056,.031,wine,coal)
         panel(-.006,-.046,.031,.029,.023,chalk)
       }else{
         if(j===2)star(0,.064,.009,.142,.11,ice,9)
         oval(0,-.046,.011,.11,.081,bronze,j===6?gold:main)
         if(j===6){
           for(const s of sides){
             oval(s*.067,.063+.016*s,.017,.063,.068,'#7e54c2',lilac)
             eye(.067*s,.071+.016*s,.023,.034,s*.22)
           }
         }else{
           oval(0,.037,.018,.113,.091,main,chalk)
           if(j===5){
             panel(0,.057,.024,.208,.046,coal,night,.173)
             panel(-.01,.061,.03,.129,.013,glint,chalk,.173)
             panel(-.094,-.017,.031,.072,.13,red,gold,-.543)
           }else for(const s of sides){
             oval(s*.055,.033,.027,j===1?.051:.026,.056,j===1?sea:peacock,j===1?mint:night)
             oval(s*.055-.009,.053,.032,.012,.015,chalk,chalk,5)
           }
         }
       }
     }
   }
   // Continuous piped rails with scalloped brass tips, each centred on a pair of packs.
   at(ix+iw/2,iy,iz)
   for(const y of [.325,.925,1.62]){
     panel(0,y,.008,iw,.093,night,wine)
     panel(0,y+.028,.012,iw,.014,mint,chalk)
     panel(0,y-.032,.014,iw,.018,bronze,gold)
     for(let i=-3;i<=3;i++){
       const x=i*.823
       tri([x-.364,y-.025,.016],[x+.363,y-.025,.016],[x,y-.121,.016],bronze,gold,glint)
       oval(x,y-.038,.018,.084,.079,gold,glint,8)
       oval(x,y-.038,.022,.064,.061,peacock,night,8)
       key(x,y-.024,.028,.021)
     }
   }
   panel(0,.159,.006,iw,.197,night,wine)
   for(const s of sides)for(const h of [.212,1.6])panel(s*2.961,h,.031,.078,.199,bronze,glint)
   // Keep the original glyph on the reverse of the ratchet. The wheel follows
   // its centre, set back from the front lip where it cannot obscure the hero.
   at(10.5,iy+1.97,52)
   shaft([0,-.263,0],[0,-.233,.338],.069,bronze,.07)
   oval(0,0,.058,.277,.277,bronze,gold,20)
   bezel(0,0,.064,.278,.278,.041,gold,glint,20)
   oval(0,0,.077,.214,.214,night,wine,20)
   bezel(0,0,.11,.211,.211,.038,red,'#ff9190',18)
   for(let i=0;i<16;i++){
     const a=tau*i/16
     panel(.25*cos(a),.25*sin(a),.081,.03,.012,bronze,glint,a)
     if(i%4===0)stroke(0,0,.19*cos(a),.19*sin(a),.122,.034,red)
   }
   oval(0,0,.132,.083,.083,gold,glint,10)
   oval(0,.014,.139,.025,.025,night)
   panel(0,-.013,.14,.025,.049,night)
   // The key rack is carried on the end return of the rear case, out of the aisle.
   at(14.526,7.628,55.036,1,-.332)
   panel(0,0,0,.309,1.19,night,wine)
   for(const s of sides)panel(s*.158,0,.009,.024,1.23,bronze,gold)
   for(let i=0;i<4;i++)for(const s of sides)key(s*.07,.487-i*.272,.031,.049)
   const g=new THREE.BufferGeometry()
   g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3))
   const vault=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}))
   vault.name='Figure Vault · the seven moulds'
   group('details1').add(vault)
 }
 group('details2')
 for(let j=0;j<4;j++){
    const z=37.6+2.7*j
    tube([[27,15.56,z],[27.4,17.08,z],[29.5,18.27,z],[31.7,17.88,z],[33.3,16.04,z]],.16,'#396355',false,true)
    for(let i=0;i<7;i++){
       let a=i*.87+j
       put('stone',30+2.75*cos(a),17.44+.35*sin(a),z+.5*sin(a),.89,.36,.45,i%2?'#66b68e':'#5a864f',.2,a,.4)
       put('round',30+2.75*cos(a),16.94+.35*sin(a),z+.5*sin(a),.32,.49,.32,['#ec7640','#d05427','#f2994f'][(i+j)%3])
    }
 }

 choir()
 paperHouses()
 for(let [l,x,z,k] of D.clearings){
   group('details'+l)
   const y=D.levels[l]+.067
   put('band',x,y,z,1.83,1.83,.89,C[6],tau/4)
   sign(k,x,y+4,z,3.2,.69)
 }
}

// A dollhouse the size of a travelling case, viewed head-on across the lagoon.
// Both faces open. Keep the stepped approach and the loose red couch on the 2.1 × .7 m table.
function bubbleVilla(x,y,z){
 const {box,put}=ctx
 const rose='#ff6091',pink='#ff9ca1',plum='#632666',sea='#178488',gold='#ffbc61'
 const disc=(h,w,r,d,c)=>put('post',x,y+h,z,w,r,d,c)
 disc(.23,1.01,.46,.325,'#29315a')
 for(let i=0;i<26;i++){
    const t=tau*i/26
    put('post',x+cos(t),y+.232,z+.318*sin(t),.027,.407,.021,'#4c4b86')
 }
 disc(.034,1.04,.067,.346,gold)
 disc(.474,1.047,.066,.348,gold)
 disc(.514,1.021,.025,.333,sea)
 const u=x-.13
 put('seed',u,y+.977,z,.505,.467,.279,rose)
 for(const s of [-1,1]){
    // Portholes with a rolled lip and a stripe of reflected sky.
    const window=(dx,h,v,w,r)=>{
       put('seed',u+dx,y+h,z+s*v,w,r,.042,pink)
       put('seed',u+dx,y+h,z+s*(v+.02),w*.82,r*.83,.037,plum)
       put('round',u+dx-w*.28,y+h+r*.32,z+s*(v+.053),w*.28,r*.2,.008,'#94ffea',0,0,0,true)
    }
    // A bay window above an open arch differentiates the home from a face.
    window(0,1.15,.258,.207,.137)
    for(let i=-1;i<=1;i++)box(u+.077*i,y+1.15,z+s*.315,.012,.216-.036*Math.abs(i),.014,gold)
    put('half',u,y+.812,z+s*.285,.314,.142,.063,pink)
    put('half',u,y+.812,z+s*.304,.252,.117,.035,plum)
    box(u,y+.748,z+s*.3,.252,.131,.043,plum)
    for(const k of [-1,1])box(u+.139*k,y+.749,z+s*.301,.027,.128,.032,pink)
    box(u,y+.714,z+s*.327,.235,.047,.012,'#ffbd6a',0,0,0,true)
    for(const k of [-1,1]){
       window(k*.311,.941,.203,.106,.103)
       window(k*.268,1.191,.187,.064,.078)
       put('round',u+k*.43,y+.619,z+s*.112,.16,.132,.13,k*s>0?'#66ddc3':'#ff9164')
    }
    for(let i=0;i<5;i++)box(u,y+.55+i*.035,z+s*(.328-i*.025),.351-i*.026,.047,.043,i%2?rose:pink)
 }
 for(let j=-1;j<=1;j++)put('round',u+.132*j,y+1.413-.024*Math.abs(j),z,.045,.034,.042,gold)
 const red='#dc244c',a=x+.634
 box(a,y+.591,z,.365,.098,.182,red)
 box(a,y+.67,z+.063,.348,.138,.063,'#fa3b53')
 for(const s of [-1,1]){
    box(a+s*.165,y+.649,z-.014,.053,.098,.156,red)
    box(a+s*.126,y+.543,z,.037,.034,.098,gold)
    box(a+s*.065,y+.641,z-.033,.12,.023,.115,'#ff5963')
 }
}

// Long notes descend from the wave, with a second, quieter brass line above.
// The longest pipe ends at or above 15.52, 3.44 m clear of the finished floor.
function choir(){
 const {box,put,beam}=ctx
 // Alternating dark-light-dark N15 prism cadence (adjacent pipe ΔL* 49.1–71.2)
 // keeps chimes crisp against both the dark geode vault and A3 Cloud Room canopy.
 const notes=['#3b2078','#78e8f8','#1c3c7a','#ffea94','#521b5e','#7ef5dc','#751b42','#f09ef2']
 const count=40, cavity='#140a29', bezel='#24153d', spine='#23163b'
 const brassRail='#ebae3d', brassCap='#f2bc4e', brassHi='#ffe28a'
 const pt=(rx,rz,t,y)=>[-31+rx*cos(t),y,44+rz*sin(t)]
 const pos=(i,r=0)=>{
    const t=tau*i/count
    return [-31+(3.59+r)*cos(t),17.59+.15*sin(3*t),44+(5.28+r)*sin(t)]
 }
 // Recessed dark obsidian coffer seals the ceiling underside inside the geode vault.
 put('post',-31,17.985,44,4.42,.03,6.50,cavity)
 // Three concentric stepped violet-amethyst geode strata tiers + outer vaulted cavern lip.
 const strata=[
    [12,1.52,2.22,t=>17.95+.03*cos(3*t),.74,.16,1.06,['#3a1f6b','#4d2d8a','#311a5c']],
    [16,2.58,3.76,t=>17.89+.05*sin(3*t+.4),.86,.20,1.28,['#5f3aa6','#764dc4','#4d2c8c','#885fd6']],
    [20,3.62,5.28,t=>17.88+.11*sin(3*t),.68,.18,1.38,['#4e2c8a','#6a42b3','#3d2170','#7e54c9']],
    [20,4.10,6.00,t=>17.71+.08*sin(3*t),.36,.33,1.46,['#3e2073','#5b359e','#2f1759','#764bc2']],
 ]
 for(const [n,rx,rz,fy,sx,sy,sz,cols] of strata){
    for(let j=0;j<n;j++){
       const t=tau*j/n
       put('stone',-31+rx*cos(t),fy(t),44+rz*sin(t),sx,sy,sz,cols[j%cols.length],.15*sin(2*t),t,.14*cos(3*t))
    }
 }
 // Outer faceted amethyst crystal teeth tucked into the vaulted perimeter rim.
 for(let j=0;j<20;j++){
    const t=tau*j/20
    put('spire',-31+4.12*cos(t),17.34+.06*sin(3*t),44+6.02*sin(t),.21,.36+.16*sin(5*t),.21,
       j%2?'#9b6ee0':'#3d1e73',Math.PI,t,.14)
 }
 // Dark recessed cavity shadow rings between strata tiers + inlaid gold acoustic trim rings.
 const grooves=[
    [1.04,1.48,()=>17.77,.052,false],
    [2.04,2.98,t=>17.71+.02*sin(3*t),.062,true],
    [3.12,4.56,t=>17.65+.06*sin(3*t),.068,true],
 ]
 for(let j=0;j<20;j++){
    const t0=tau*j/20, t1=tau*(j+1)/20
    for(const [rx,rz,fy,rad,trim] of grooves){
       beam(pt(rx,rz,t0,fy(t0)),pt(rx,rz,t1,fy(t1)),rad,cavity,true)
       if(trim)beam(pt(rx,rz,t0,fy(t0)-.06),pt(rx,rz,t1,fy(t1)-.06),.021,'#f4c25e',true)
    }
 }
 // Twelve inlaid gold/brass acoustic rib spokes radiating from the central rosette to the chime rail.
 for(let j=0;j<12;j++){
    const t=tau*j/12, main=j%2===0
    const p0=pt(.84,1.20,t,17.62)
    const p1=pt(2.04,2.98,t,17.64+.02*sin(3*t))
    const p2=pt(3.12,4.56,t,17.58+.06*sin(3*t))
    const p3=pt(3.59,5.28,t,17.59+.15*sin(3*t))
    const pts=[p0,p1,p2,p3]
    for(let s=0;s<3;s++){
       const a=pts[s], b=pts[s+1]
       beam([a[0],a[1]+.03,a[2]],[b[0],b[1]+.03,b[2]],.040,'#180d30')
       beam(a,b,main?.027:.019,main?'#f6c963':'#e0a538',true)
    }
    put('post',p1[0],p1[1]-.01,p1[2],.065,.045,.065,brassHi,0,0,0,true)
    put('post',p2[0],p2[1]-.01,p2[2],.072,.048,.072,brassHi,0,0,0,true)
 }
 // Central glowing crystal rosette medallion: stepped dark/brass bezel, 8 alternating crystal petals, diamond finial.
 put('post',-31,17.74,44,.98,.12,1.40,'#1a0e33')
 put('post',-31,17.66,44,.88,.07,1.26,brassRail)
 put('post',-31,17.62,44,.83,.024,1.19,brassHi,0,0,0,true)
 put('post',-31,17.59,44,.74,.07,1.06,bezel)
 for(let j=0;j<8;j++){
    const t=tau*j/8, bright=j%2===0
    const px=-31+.56*cos(t), pz=44+.80*sin(t)
    if(bright){
       put('stone',px,17.53,pz,.26,.09,.14,notes[(j+1)%8],0,t,.18,true)
       box(-31+.36*cos(t),17.54,44+.50*sin(t),.10,.06,.08,brassCap,0,t)
    }else{
       put('stone',px,17.54,pz,.24,.11,.15,notes[j-1],0,t,-.14)
    }
 }
 put('flute',-31,17.50,44,.34,.09,.34,brassCap)
 put('post',-31,17.43,44,.29,.065,.29,bezel)
 put('post',-31,17.38,44,.26,.035,.26,'#fff0b3',0,0,0,true)
 put('flute',-31,17.27,44,.23,.20,.23,'#7ef2ff',Math.PI,0,0,true)
 put('spire',-31,17.07,44,.145,.24,.145,'#e0fcff',Math.PI,Math.PI/8,0,true)
 // Forty tuned crystal chime pendants hung from an arched brushed-brass suspension rail with crisp shackles.
 for(let i=0;i<count;i++){
    const [x,y,z]=pos(i), [nxp,nyp,nzp]=pos(i+1), t=tau*i/count
    const ang=Math.atan2(5.28*cos(t),-3.59*sin(t)), even=i%2===0
    const len=.65+.56*(1+cos(4*t+.34)), c=notes[i%notes.length]
    const c2=even?mix(c,'#160a2c',.22):mix(c,'#ffffff',.18)
    // Arched suspension rail: dark obsidian structural spine + dual brushed-brass track bars + specular lip.
    beam([x,y+.04,z],[nxp,nyp+.04,nzp],.078,spine)
    for(const k of [-1,1]){
       const a=pos(i,k*.088), b=pos(i+1,k*.088)
       beam([a[0],a[1]-.005,a[2]],[b[0],b[1]-.005,b[2]],.044,brassRail)
       const ah=pos(i,k*.105), bh=pos(i+1,k*.105)
       beam([ah[0],ah[1]+.025,ah[2]],[bh[0],bh[1]+.025,bh[2]],.018,brassHi,true)
    }
    // Vertical brass ceiling anchor rods with dark stone escutcheons (every 2nd chime).
    if(i%2===0){
       beam([x,y+.04,z],[x,17.98,z],.026,'#e2aa42')
       put('post',x,17.78,z,.082,.055,.082,spine)
    }
    // Crisp mechanical mounting shackle, clevis neck, sculpted brass crown cap, and #24153d bezel collar.
    box(x,y-.015,z,.26,.095,.24,'#f0b646',0,ang)
    put('post',x,y-.088,z,.072,.065,.072,'#d4962c')
    put('flute',x,y-.140,z,.192,.065,.192,brassCap)
    put('post',x,y-.172,z,.196,.018,.196,'#ffe394',0,0,0,true)
    put('post',x,y-.215,z,.174,.076,.174,bezel)
    // Upper internal gleam ring separating dark bezel from crystal shaft.
    put('post',x,y-.262,z,.158,.024,.158,even?'#ffe8a8':'#e6a83c',0,0,0,even)
    // Interlocking 45-degree faceted crystal prism body + inward-facing luminous specular ridge.
    const topBody=y-.270, botBody=y-len+.020, bodyH=topBody-botBody, midBody=(topBody+botBody)/2
    box(x,midBody,z,.218,bodyH,.218,c,0,ang)
    box(x,midBody,z,.212,bodyH-.008,.212,c2,0,ang+Math.PI/4)
    const rx=-cos(t), rz=-sin(t)
    beam([x+rx*.144,topBody-.02,z+rz*.144],[x+rx*.144,botBody+.02,z+rz*.144],even?.017:.013,even?ivory:'#ffffff',true)
    // Lower warm internal gleam ring + crisp tapered crystal point (alternating bright/dark for N15 contrast).
    put('post',x,botBody-.012,z,.158,.032,.158,even?'#ffe8a8':'#e8a83c',0,0,0,true)
    put('spire',x,botBody-.155,z,.152,.265,.152,even?ivory:bezel,Math.PI,ang,0,even)
 }
}

// Two slim lights frame the street of folded houses. The gap between
// houses four and five leaves the centre screen free, including its top edge.
function paperHouses(){
 const {box,put,beam}=ctx
 const colours=['#3bbccd','#f26167','#b577ef','#ffb139']
 for(const z of [2.4,5.85])box(.5,15.59,z,36,.05,.056,'#ffe0a3',0,0,0,true)
 for(let i=0;i<8;i++){
   const x=-14.25+4*i+(i<4?0:.5),y=14.74+.055*(i%3),z=4.58+.36*cos(i*2.7)
   const col=colours[i%4],ridge=i%2?.282:.202
   const eave=y+.47
   box(x,y+.225,z,1.08,.45,.69,col)
   box(x,y,z,1.23,.05,.8,'#592349')
   put('tri',x,eave-.02,z,1.08,ridge,.69,ivory)
   for(const s of [-1,1]){
     const a=x+s*.32
     box(a,eave+ridge*.423,z,Math.hypot(.64,1.18*ridge),.056,.84,'#452649',0,0,-s*Math.atan2(ridge,.54))
     beam([x+s*.4,eave+ridge*.25,z],[x+s*.4,15.7,z],.014,'#fcc578')
     const v=z+s*.35
     box(x,y+.19,v,.203,.371,.03,'#563052')
     box(x,y+.251,v+s*.017,.114,.156,.02,'#ffdb75',0,0,0,true)
     for(const k of [-1,1]){
        box(x+k*.335,y+.263,v,.211,.202,.039,'#ffe9ac',0,0,0,true)
        box(x+k*.335,y+.263,v+s*.02,.022,.207,.018,'#974163')
        box(x+k*.335,y+.149,v+s*.009,.276,.038,.069,ivory)
     }
   }
 }
}
