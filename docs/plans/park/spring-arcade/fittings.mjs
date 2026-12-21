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
 // An excavator fossil arcs from the kit island toward Understone. Keep the
 // shell below the soffit, the scoops above 3.4 m and the skull west of the cave.
 const arc=[]
 for(let i=0;i<13;i++){
   const x=-16+i*.701,y=4.22+.49*sin(i*.32),z=64+.8*sin(i*.5)
   arc.push([x,y,z])
   put('stone',x,y,z,.54,.34,.44,ivory,0,.18*cos(i*.5),.12*cos(i*.32))
   if(i<8)for(const s of [-1,1]){
     const spread=.97+.63*sin(i*.39)
     const elbow=[x-.07,y+.04,z+s*.83], tip=[x+.18,y-.56,z+s*spread]
     beam([x,y,z],elbow,.104,'#e3bf89')
     beam(elbow,tip,.091,ivory)
     put('stone',...tip,.128,.131,.168,'#edb16d')
   }
   if(i%3===1)beam([x,y+.18,z],[x,5.38,z],.023,ink)
   if(i>1&&i<11)put('stone',x,y+.275,z,.32,.29,.13,'#ffb55a',0,0,.4)
 }
 tube(arc,.158,ink)
 const skull=-7.61
 put('stone',skull,4.24,63.15,1.12,.64,.92,ivory)
 put('stone',skull,3.97,62.4,.75,.32,.62,'#e3bf89')
 for(const s of [-1,1]){
   const socket=skull+s*.49
   put('round',socket,4.29,62.5,.3,.29,.18,'#452c41')
   put('band',socket,4.29,62.35,.287,.264,1.45,brass,0,0,0,true)
   put('round',socket,4.29,62.316,.071,.169,.042,'#caff99',0,0,0,true)
   // Paired digging scoops curl forward under its jaw.
   beam([socket,4.01,62.47],[skull+s*.71,3.66,62.07],.108,ivory)
   put('stone',skull+s*.59,3.66,61.89,.29,.132,.383,ivory,-.28,-s*.46)
   for(let j=0;j<3;j++){
      const t=j*.19
      put('stone',skull+s*(.86+t),4.51-.22*j,63.2,.18,.53-.063*j,.29,ivory,0,0,-s*(.56+j*.46))
   }
 }
 for(let j=-1;j<=1;j++)put('stone',skull+j*.18,4.72,63.08,.12,.52-.14*Math.abs(j),.28,'#ffbb66',-.31,0,-j*.38)
 for(let j=-1;j<=1;j++)put('stone',skull+j*.186,4.01,61.879,.049,.084,.066,ink)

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
 for(let j=0;j<7;j++){
   const x=6.9+1.2*j
   put('band',x,9.05,55.42,.51,.73,.5,'#f8cc73',0,0,0,true)
   put('round',x,9.04,55.52,.48,.69,.12,jewel[j])
   tube([[x,9.35,55.66],[x,10.32,54.36],[10.5,10.56,52.5]],.068,C[3],false,true)
 }
 put('seed',10.5,10.34,52.5,.44,.27,.44,C[6],0,0,0,true)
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
 const gems=['#3f6bff','#ffc21a','#18b9a6','#a05cff','#ff4f8b','#ff8a1f','#2fd17a','#e83a3a'], crystals=[]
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
    const len=.95+.41*(1+cos(4*t+.34))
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
    // One faceted hexagonal crystal per chime (instanced below): saturated hue, pointed lower facet.
    const top=y-.25, h=len-.25-.1*0, r=.1+.05*(h-.7)/.82
    crystals.push([x,top-h,-z,r,h,-ang+Math.PI/6,mix(gems[i%gems.length],i%2?'#1a0c33':'#ffffff',i%2?.16:.05)])
 }
 // Shared hexagonal crystal geometry: tip (0), lower bevel, six-sided shaft, top bevel, flat cap; flat shading
 // plus per-facet vertex tones give each prism six readable faces for 34 triangles.
 const ring=(y,r)=>Array.from({length:6},(_,k)=>[r*cos(tau*k/6),y,r*sin(tau*k/6)])
 const levels=[[0,0],[.2,1],[.88,1],[1,.62]], pos3=[], col3=[]
 const tone=(k,lift)=>{const v=Math.min(1.2,Math.max(.4,.66+.4*cos(tau*(k+.5)/6-.9)+lift));return [v,v,v]}
 const tri=(p,q,w,t)=>{for(const v of [p,q,w]){pos3.push(...v);col3.push(...t)}}
 const rg=levels.map(([y,r])=>r?ring(y,r):null)
 for(let k=0;k<6;k++){
    const k1=(k+1)%6
    tri([0,0,0],rg[1][k1],rg[1][k],tone(k,-.16))
    for(const [p,q] of [[1,2],[2,3]]){
       const a=rg[p][k],b=rg[p][k1],c=rg[q][k],d=rg[q][k1], t=tone(k,q===3?.2:0)
       tri(a,b,c,t);tri(b,d,c,t)
    }
    tri([0,1,0],rg[3][k],rg[3][k1],[1.2,1.2,1.2])
 }
 const cg=new THREE.BufferGeometry()
 cg.setAttribute('position',new THREE.Float32BufferAttribute(pos3,3))
 cg.setAttribute('color',new THREE.Float32BufferAttribute(col3,3))
 cg.computeVertexNormals()
 const cm=new THREE.InstancedMesh(cg,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.35,metalness:.08,emissive:'#1c1c2a',side:THREE.DoubleSide}),crystals.length)
 const o=new THREE.Object3D()
 crystals.forEach(([x,y,z,r,h,ry,c],i)=>{
    o.position.set(x,y,z);o.rotation.set(0,ry,0);o.scale.set(r,h,r);o.updateMatrix()
    cm.setMatrixAt(i,o.matrix);cm.setColorAt(i,new THREE.Color(c))
 })
 // Local hero and collectibles on the A2/I lock-table (top y 13.6, x -31.2..-30.3, z 44.74..47.74): the aisle stays clear.
 {
    const X=-30.75, Y=13.6, Z=46.2
    // Chime Keeper: bell-bodied teal figure, three amber crystal horns, lit pearl eyes, brass mallet. Original alien, no animal.
    put('box',X,Y+.03,Z,.62,.06,.62,'#2b1850')
    put('box',X,Y+.075,Z,.5,.03,.5,'#f2b744',0,.4)
    put('flute',X,Y+.36,Z,.52,.62,.52,'#19b4a3',Math.PI)
    put('flute',X,Y+.17,Z,.6,.14,.6,'#ff8a1f',Math.PI)
    put('stone',X,Y+.78,Z,.3,.26,.3,'#58e0cf',0,.3,0)
    for(const s of [-1,1]){
       put('seed',X+.1,Y+.8,Z+s*.095,.05,.07,.05,'#fff7d1',0,0,0,true)
       put('spire',X-.02,Y+1.0,Z+s*.14,.07,.3,.07,'#ffc21a',0,0,s*.35,true)
       beam([X,Y+.46,Z+s*.26],[X+.22,Y+.5,Z+s*.34],.045,'#0f8f85')
    }
    put('spire',X-.02,Y+1.06,Z,.08,.42,.08,'#ff4f8b',0,0,0,true)
    beam([X+.22,Y+.28,Z+.34],[X+.22,Y+.72,Z+.34],.03,'#f2b744')
    put('stone',X+.22,Y+.76,Z+.34,.09,.09,.09,'#a05cff',0,0,0,true)
    // Eight collectible-scale figures, each its own silhouette, vivid hues, on gold coin bases.
    const row=[
       ['spire','#3f6bff',.14,.34],['flute','#ff4f8b',.17,.3],['stone','#2fd17a',.2,.24],['half','#ffc21a',.22,.2],
       ['spire','#a05cff',.13,.4],['flute','#ff8a1f',.18,.34],['stone','#18b9a6',.19,.26],['half','#e83a3a',.23,.22],
    ]
    row.forEach(([k,c,w,h],j)=>{
       const z=j<4?44.98+.22*j:47.0+.22*(j-4), x=j%2?-30.95:-30.55
       put('post',x,Y+.015,z,.1,.03,.1,'#f2b744')
       put(k,x,Y+.03+(k==='spire'||k==='flute'?h/2:k==='half'?0:h*.5),z,w*.55,h,w*.55,c,0,j,0)
       put('seed',x,Y+.03+h*(k==='half'?.62:.82),z,.022,.022,.022,'#fff7d1',0,0,0,true)
    })
 }
 cm.name='crystals';cm.frustumCulled=false
 ctx.group('details2').add(cm)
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
