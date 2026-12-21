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
 // Fossil Dig. The suspended sky-sieve faces the low approach to the lab.
 // One batch of cut planes with painted light, plus a separate removable lid.
 {
   const pos=[],rgb=[],colors=new Map()
   const chalk='#ffedc2',cream='#fff8df',peach='#ffb47b',honey='#ee843d',umber='#843f42',
     plum='#522441',cut='#27152b',gold='#ffb332',gleam='#ffdb75',blue='#365694',navy='#242a55',
     teal='#129f9f',russet='#d45534',hazard='#dce83a',amber='#ffbe3b'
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
   // Staggered velvet swags with deep crimson pleats and warm golden bounce along ridges.
   for(let i=0;i<4;i++)for(let j=0;j<6;j++){
     const pleat=(u,v)=>{
       const sag=sin(u*Math.PI)
       return [-18+3.5*(i+u),5.39-sag*(.11+.23*sin(v*Math.PI))-.11*sin(v*Math.PI)**2,
         57.5+2.01*(j+v)+.42*sag]
     }
     const folds=['#2a0c21','#57132d','#9e2343','#621634','#280b20']
     for(let k=0;k<6;k++)for(let m=0;m<4;m++){
       const u=k/6,v=m/4
       const edgeGlow=(k===2||k===3)&&m===2?'#ba2d4d':folds[m]
       quad(pleat(u,v),pleat(u+1/6,v),pleat(u+1/6,v+.25),pleat(u,v+.25),
         k?edgeGlow:cut,edgeGlow,k===5?cut:folds[m+1],folds[m+1])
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
   // Brass excavation suspension wire with ceiling anchor, turnbuckle barrel and clevis pulley.
   function wire([x,y,z]){
     const h=5.38-y
     box(x,y+h/2,z,.016,h,.016,'#9a7181')
     box(x,5.34,z,.09,.048,.09,navy)
     box(x,5.29,z,.056,.05,.056,gold)
     if(h>.42){
       const mid=y+h*.56
       put('post',x,mid,z,.024,.15,.024,gold)
       put('post',x,mid,z,.032,.034,.032,gleam)
     }
     box(x,y+.052,z,.068,.11,.068,gold)
     box(x,y+.036,z,.082,.028,.028,umber)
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
   // Faceted amethyst/pink/cyan crystal spire helper for rock walls and dig displays.
   const shard=(x,y,z,h,ax,az=0)=>{
     const ring=R(5,(_,t)=>[x+h*.205*cos(t),y+h*.34,z+h*.175*sin(t)])
     const tip=[x+ax*h,y+h,z+az*h]
     const cols=['#ff82e8','#b874ff','#49c8ff','#a3f0ff','#ff9ee6']
     for(let k=0;k<5;k++){
       const p=ring[k],q=ring[(k+1)%5]
       tri(p,q,tip,cols[k],'#9f67f2',cream)
       tri(p,q,[x,y,z],'#9173ea','#6cf0ea','#6e3277')
     }
   }
   // Faceted glowing amber fossil prism with dark-umber fossil core visible on the face.
   function amberSpec(x,y,z,s=.24){
     const b=R(6,(_,t)=>[x+s*.56*cos(t),y,z+s*.48*sin(t)])
     const m=R(6,(_,t)=>[x+s*.62*cos(t+.18),y+s*.46,z+s*.52*sin(t+.18)])
     const top=[x+.03*s,y+s*.92,z-.04*s]
     join(b,m,[honey,amber,gleam,amber,russet,honey])
     for(let k=0;k<6;k++)tri(m[k],m[(k+1)%6],top,k%2?gleam:amber,amber,cream)
     put('stone',x,y+s*.44,z-s*.14,s*.24,s*.21,s*.16,umber,.2,.5,.1)
   }
   // Pass 3 helper: chest with arched lid hinged at the back, brass bands, gem lock and a gold hoard.
   function treasureChest(cx,cy,cz,w,h,d,open=.62){
     const body='#14a3a6',band='#ffbe3b'
     box(cx,cy+h/2,cz,w,h,d,body)
     box(cx,cy+.02,cz,w+.03,.04,d+.03,navy)
     for(const s of [-1,1]){
       box(cx+s*w*.34,cy+h/2,cz-d/2-.006,.07,h+.01,.016,band)
       box(cx+s*w*.34,cy+h/2,cz+d/2+.006,.07,h+.01,.016,band)
       for(const t of [-1,1])put('stone',cx+s*(w/2+.002),cy+.028,cz+t*d*.5,.05,.05,.05,gleam)
       for(const t of [-1,1])put('stone',cx+s*(w/2+.002),cy+h-.02,cz+t*d*.5,.05,.05,.05,gleam)
     }
     // glittering hoard heaped above the open rim
     box(cx,cy+h+.01,cz,w-.06,.03,d-.06,'#b6761c')
     for(let i=0;i<9;i++){
       const gx=cx+(i/8-.5)*(w-.16),gz=cz+.04*sin(i*2.1)
       put('post',gx,cy+h+.045+.02*sin(i*1.7),gz,.07,.018,.07,i%2?gold:gleam,0,.25*i,.3*sin(i))
       if(i%3===1)put('stone',gx+.04,cy+h+.09,gz-.03,.05,.05,.05,['#ff6fa8','#5ef0ff','#b87bff'][(i/3|0)%3],i,i,0,true)
     }
     const hx=cz+d/2,hy=cy+h
     const pt=(a,u,v)=>{
       const U=-(d/2)*(1-cos(a)),V=.17*sin(a)
       const c=cos(open),s=sin(open)
       return [cx+u,hy+(-s*U+c*V),hx+(c*U+s*V)]
     }
     const arc=[0,1,2,3,4,5,6].map(k=>k*Math.PI/6)
     const xs=[-w/2,w/2]
     const cols=[body,'#19c0bd','#0d7b86','#19c0bd','#0d7b86','#19c0bd']
     for(let k=0;k<6;k++){
       quad(pt(arc[k],xs[0]),pt(arc[k],xs[1]),pt(arc[k+1],xs[1]),pt(arc[k+1],xs[0]),cols[k],cols[k],cols[k+1]||body,cols[k+1]||body)
       // inner lining
       quad(pt(arc[k],xs[1]),pt(arc[k],xs[0]),pt(arc[k+1],xs[0]),pt(arc[k+1],xs[1]),plum,plum,'#7a2f50','#7a2f50')
     }
     for(const x of xs)for(let k=1;k<5;k++)tri(pt(0,x),pt(arc[k],x),pt(arc[k+1],x),band)
     for(const s of [-1,1]){
       const u=s*w*.34
       for(let k=0;k<6;k++)quad(pt(arc[k],u-.035),pt(arc[k],u+.035),pt(arc[k+1],u+.035),pt(arc[k+1],u-.035),band,band,gleam,gleam)
     }
     const lk=pt(Math.PI,0)
     put('stone',lk[0],lk[1]-.02,lk[2]-.02,.07,.09,.04,'#ff6fa8',0,0,0,true)
   }
   // Three exploded rib sets with neon front inlays, 6 articulated ribs and keel tie-bar.
   for(const [x,z,w,c,shade] of [[-15.87,61.12,1.08,'#ff599e','#bc2053'],[-12.92,61.04,.91,'#dbff39','#99b31c'],[-9.99,61.18,.77,'#4784ff','#293eb1']]){
     let keelPrev
     for(let i=0;i<6;i++){
       const cx=x+i*.068,cz=z+i*.195,rad=w-i*.04,y=4.9-i*.038
       let prev
       for(let j=0;j<=12;j++){
         const t=j*tau/24
         const pt=(a,b)=>[cx-(rad+a)*cos(t),y-(.98+a-.04*i)*sin(t),cz+b]
         const row=[pt(-.046,-.062),pt(.052,-.062),pt(.052,.062),pt(-.046,.062)]
         if(prev)join(prev,row,i?[cream,peach,umber,honey]:[cream,c,shade,c])
         if(!j||j===12){
           quad(...row,gleam)
           if(i===0||i===5)wire(pt(0,0))
         }
         prev=row
       }
       const keel=[cx,y-(.98-.04*i)-.02,cz]
       if(keelPrev)strut(keelPrev,keel,.024,gold)
       keelPrev=keel
     }
   }

   // Open saddle vertebrae with dorsal neural crests, amber cartilage collars and ventral forks.
   const arc=[]
   for(let i=0;i<13;i++){
     const x=-16.28+i*.68,y=4.22+.43*sin(i*.31),z=64+.71*sin(i*.49),r=.64+i*.032
     const bone=(a,b,d)=>[x+r*a,y+r*b+.11*a*cos(i*.31),z+r*d+.28*a*cos(i*.49)]
     arc.push([x,y,z])
     if(i){
       strut(arc[i-1],arc[i],.098*r,honey)
       const mid=arc[i-1].map((v,k)=>(v+arc[i][k])/2)
       put('stone',...mid,.145*r,.135*r,.145*r,i%2?amber:honey,0,i*.4,0)
     }
     const row=(k,d)=>R(8,(j,t)=>bone(.38*k*cos(t),.27*k*sin(t)*(j%2?.78:1),d))
     let prev=row(.53,.2)
     for(const [k,d,co] of [[1,.16,[honey,chalk,peach,umber]],[1,-.15,[peach,cream,chalk,peach]],[.86,-.235,[chalk,cream,chalk,peach]],[.56,-.218,[peach,chalk,honey,peach]],[.53,.2,[umber,plum,umber,honey]]]){
       const next=row(k,d);join(prev,next,co);prev=next
     }
     // Sculpted dorsal neural spine crest rising cleanly from each vertebra.
     const nL=bone(-.18,.22,.05),nR=bone(.22,.20,.05),nB=bone(-.18,.22,-.07),nRB=bone(.22,.20,-.07)
     const nTip=bone(-.09,.57,-.01),nPeak=bone(.14,.46,-.01)
     quad(nL,nR,nPeak,nTip,peach,chalk,cream,gleam)
     quad(nB,nRB,nPeak,nTip,umber,honey,peach,chalk)
     quad(nL,nB,nTip,nTip,honey,umber,gleam,gleam)
     quad(nR,nRB,nPeak,nPeak,chalk,peach,cream,cream)
     if(i%3===1){
       wire(bone(0,.28,0))
       put('stone',...bone(0,.26,0),.095*r,.06*r,.18*r,gold)
     }
     if(i<11)for(const s of [-1,1]){
       const taper=i<9?1:i===9?.74:.52
       const A=bone(.02,-.06,s*.15),B=bone(-.06,-.13,s*.64*taper),C=bone(.26,-.69*taper,s*1.04*taper)
       strut(A,B,.092*r*taper,peach);strut(B,C,.07*r*taper,chalk)
       put('stone',...C,.128*r*taper,.105*r*taper,.143*r*taper,peach)
     }
   }
   // Local axes tilt the shovel, sockets and hinged jaw down as a unit.
   const face=(u,v,d)=>[-7.68+.962*u-.011*v+.27*d,4.28+.847*v-.135*u+.51*d,62.48-.232*u-.526*v+.817*d]
   strut(arc.at(-1),face(0,0,.27),.16,honey)
   put('stone',...face(0,.08,.5),.79,.41,.38,peach)
   const bezel=[[1,.15],[1,0,peach],[.9,-.052,cream],[.79,-.057,gold],[.735,-.025,honey],[.67,.075,umber],[0,.079,cut]]
   const hinge=[[1,.063],[1,0,umber],[.8,-.02,gleam],[.52,-.02,plum],[0,-.037,gold]]
   for(const s of [-1,1]){
     const u=s*.477,v=.21+s*.036
     rim(face,u,v,0,.446,.317+s*.031,bezel,16,s*.092)
     // Sculpted russet-ochre brow arch hood over each orbital socket.
     let bPrev
     for(let j=0;j<=6;j++){
       const a=.18*Math.PI+j*.64*Math.PI/6
       const cx=u+.47*cos(a)*s,cy=v+(.34+s*.02)*sin(a)+.06
       const bRow=[face(cx,cy,.07),face(cx+.06*s,cy+.09,.01),face(cx-.03*s,cy+.13,-.05),face(cx-.05*s,cy+.04,-.06)]
       if(bPrev)join(bPrev,bRow,[russet,honey,gold,umber])
       bPrev=bRow
     }
     // Faceted emerald-chartreuse crystal diamond eye with bright star gleam.
     const gem=circle(face,u,v,-.061,.142,.196,6,.02)
     const shades=['#a6df1f','#ecff8f','#ffffff','#c4f734','#78ca2a','#4d8e1c']
     for(let j=0;j<6;j++){
       tri(gem[j],gem[(j+1)%6],face(u-.048,v+.048,-.165),shades[j],shades[j],j===1||j===2?cream:'#dcff54')
       tri(gem[j],gem[(j+1)%6],face(u,v,.085),'#4c7f22')
     }
     tri(face(u-.09,v+.09,-.14),face(u-.02,v+.12,-.15),face(u-.05,v+.02,-.165),cream,cream,'#efff9e')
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
     for(const [a,b] of [[.66,-.07],[1.06,-.04],[1.32,.21]])put('stone',...fan(a,b,-.03),.032,.032,.028,gleam)
     wire(fan(1.35,.23))
     // 5 sweeping russet/ochre/gold layered head-crest blades per side.
     for(let j=0;j<5;j++){
       const a=.07+j*.145
       const base=face(s*a,.31+.03*(j%2),.135)
       const tip=face(s*(a+.36+j*.055),.84-.095*j,.19)
       const knee=face(s*(a+.15),.65-j*.05,.045)
       const root=face(s*(a+.28),.34,.22)
       tri(base,knee,tip,j%2?russet:honey,gleam,peach)
       tri(base,root,tip,umber,russet,gold)
       tri(knee,root,tip,gold,honey,gleam)
     }
     // Hinged articulated lower mandible with pointed corner spur.
     let prev
     for(const [a,b,d,r] of [[.73,-.06,-.015,.084],[.602,-.365,-.05,.09],[.376,-.54,-.093,.072],[.046,-.62,-.149,.028]]){
       const row=R(6,(_,t)=>face(s*a,b+r*cos(t),d+r*sin(t)))
       if(prev)join(prev,row,[chalk,peach,umber,peach,chalk,cream])
       prev=row
     }
     tri(face(s*.61,-.34,-.04),face(s*.56,-.45,-.09),face(s*.82,-.50,-.08),peach,chalk,cream)
     for(const [a,b,d] of [[.729,-.066,-.094],[.607,-.351,-.137]])rim(face,s*a,b,d,.089,.089,hinge,8)
   }
   // Broad chisel snout, dark mouth cavity backing and twin curved rows of articulated teeth.
   let prev
   const smile=t=>-.218+.19*t*t
   for(let j=0;j<=16;j++){
     const t=j/8-1,u=.688*t,y=smile(t),z=-.214+.168*t*t
     const row=[face(u,y+.04,.235),face(u,.105+.115*Math.exp(-t*t*12),z+.078),face(u,.019+.079*t*t,z-.05),face(u,y,z),face(u,y-.002,z+.024),face(u,y-.143,z+.06),face(u,y-.148,z+.025),face(u,y-.212,z+.025),face(u,y-.17,.185)]
     if(prev)join(prev,row,[honey,chalk,cream,peach,cut,cut,peach,chalk,umber])
     if(j){
       const tp=t-.125
       quad(face(.67*tp,smile(tp)-.005,-.19+.16*tp*tp),face(.67*t,smile(t)-.005,-.19+.16*t*t),
         face(.67*t,smile(t)-.145,-.16+.16*t*t),face(.67*tp,smile(tp)-.145,-.16+.16*tp*tp),cut)
       for(const k of [0,1]){
         const tooth=(e,h)=>{
           const a=t-.117+e+.011*k
           return face(.68*a,smile(a)-.146*k+h,-.234+.16*a*a+.022*k)
         }
         quad(tooth(0,0),tooth(.096,0),tooth(.084,k?.062:-.072),tooth(.014,k?.062:-.072),k?chalk:cream,k?gleam:cream)
       }
     }
     prev=row
   }
   for(const j of [-1,0,1])rim(face,j*.133,.057-.025*Math.abs(j),-.27,.049,.068,
     [[1,.064],[1,.001,peach],[.8,-.008,gleam],[.65,0,umber],[0,.004,cut]],8)

   // Burnished copper/oxide floor slabs with warm spotlight pools, corner rivets and flush teal tracks.
   const slab=(x,z)=>[x,.086,z]
   for(let i=0;i<8;i++)for(let j=0;j<8;j++){
     const x=-17.8+i*1.7,z=57.2+j*1.575
     const cx=x+.84,cz=z+.78
     const pool=Math.max(0,1-Math.hypot((cx+11)*.22,(cz-62.8)*.28))*.6
     const lampGlow=Math.max(0,1-Math.hypot((cx+17.2)*.36,(cz-65)*.22))*.28
     const base=['#a7563c','#bd613d','#ac583b','#975038'][(i*3+j*7)%4]
     const c0=mix(base,amber,pool+lampGlow),c1=mix('#dd844a',gleam,pool*.85+lampGlow)
     const c2=mix((i+j)%3?'#f5ae5c':'#dc7943',cream,pool*.55),c3=mix('#d67b41',amber,pool*.7+lampGlow)
     quad(slab(x,z),slab(x+1.678,z),slab(x+1.678,z+1.554),slab(x,z+1.554),c0,c1,c2,c3)
     for(const [rx,rz] of [[x+.08,z+.08],[x+1.59,z+.08],[x+1.59,z+1.47],[x+.08,z+1.47]]){
       quad([rx-.022,.089,rz-.022],[rx+.022,.089,rz-.022],[rx+.022,.089,rz+.022],[rx-.022,.089,rz+.022],gold,gleam,umber,gold)
     }
   }
   for(const s of [-1,1]){
     for(const [a,b,c] of [[-.172,.172,gleam],[-.142,.142,'#19a5a3']]){
       const track=(i,t)=>{
         const [w,z]=[[3.17,57.25],[3.17,64.53],[5.84,66.61],[5.84,69.8]][i]
         return [-11+s*(w+t),a<-.15?.092:.096,z]
       }
       for(let i=0;i<3;i++)quad(track(i,a),track(i,b),track(i+1,b),track(i+1,a),c)
     }
   }
   // Grounded contact shadows beneath the dig table, its 4 feet, the rear counter and east curb.
   box(-11,.101,63.5,4.52,.007,1.32,'#823f34')
   box(-11,.107,63.5,4.16,.006,1.06,'#4a223a')
   for(const lx of [-12.935,-9.065])for(const lz of [63.126,63.874])box(lx,.112,lz,.28,.005,.28,cut)
   box(-11,.102,69.34,10.95,.008,.94,'#6d3034')
   box(-5.76,.101,65.95,.46,.007,5.42,'#6e3336')

   // West strata rock cut tight to the theatre screen: terracotta/ochre/teal/amethyst ledges,
   // bolted cobalt steel curbs with hazard stripes, carved fossils and glowing crystal bursts.
   const strata=['#4c213a','#178d92','#1eb3ae','#bf4635','#f67c44','#b24531','#f5934c','#9b3733','#e25b38','#5e2038']
   const ledge=(j,k)=>{
     const z=61.02+k*.527
     const step=j===1||j===2?.06:j===4||j===6?.11:.04
     return [-19.41+.085*(1+sin(k*37+j*1.7))+step*(.5+.5*cos(k*2.1+j*1.3)),
       j?.16+j*.459+.14*sin(k*.72)+.12*cos(j*4.6+k*.3):.14,z]
   }
   for(let k=0;k<16;k++)for(let j=0;j<9;j++){
     const zMid=61.28+k*.527
     const cone=Math.max(...[62.38,64.98,67.58].map(lz=>Math.max(0,1-Math.abs(zMid-lz)*.62)))
     const hot=(.18+cone*.62)*(1-Math.abs(j-5)*.1)
     quad(ledge(j,k),ledge(j,k+1),ledge(j+1,k+1),ledge(j+1,k),
       strata[j],mix(strata[j],gleam,hot),mix(strata[j+1],peach,hot),mix(strata[j+1],cut,.46))
   }
   const wallBeam=(y,h,c)=>box(-19.29,y,65.25,.29,h,8.47,c)
   wallBeam(.31,.51,blue);wallBeam(.59,.06,gold);wallBeam(4.33,.34,blue);wallBeam(4.15,.087,navy)
   for(let k=0;k<9;k++){
     const z=61.55+k*.92
     put('stone',-19.12,.31,z,.042,.058,.058,gleam)
     put('stone',-19.12,4.33,z,.038,.052,.052,gold)
     if(k%2===0){
       quad([-19.138,.12,z-.16],[-19.138,.12,z+.04],[-19.138,.52,z+.24],[-19.138,.52,z+.04],hazard,hazard,gold,gold)
     }
   }
   for(let k=0;k<3;k++){
     const z=62.38+2.6*k
     box(-19.1,4.24,z,.17,.36,.38,navy)
     strut([-19,4.24,z],[-18.6,3.92,z],.082,blue)
     box(-18.61,3.924,z,.22,.18,.27,gold)
     put('stone',-18.59,3.924,z+.15,.042,.042,.042,gleam)
     put('flute',-18.62,3.795,z,.27,.22,.26,navy,0,0,-.49)
     put('post',-18.685,3.68,z,.237,.047,.237,gold,0,0,-.49)
     put('post',-18.71,3.652,z,.188,.02,.188,cream,0,0,-.49,true)
   }
   // Sculpted segmented spiral ammonite with radiating chamber ribs + upturned fossil rib-rack.
   let trail
   for(let i=0;i<=32;i++){
     const t=i*.375,r=.11+.076*t
     const p=[-19.17,2.06+r*sin(t),64.42+r*cos(t)]
     if(i){
       strut(trail,p,.042+.0042*i,i%3?chalk:peach)
       if(i%2===0&&i>5){
         const ir=Math.max(.08,r-.13)
         strut(p,[-19.19,2.06+ir*sin(t),64.42+ir*cos(t)],.028,cream)
       }
     }
     trail=p
   }
   for(let i=0;i<7;i++){
     const [x,y,z]=trail
     const next=[x,y+.08+.02*i,z+.44]
     strut(trail,next,.092-.006*i,chalk)
     strut(next,[x+.02,y+.58-.03*i,z+.64],.056,i%2?cream:peach)
     trail=next
   }
   // Second delicate sinuous spine-and-rib fossil further north along the terracotta cut.
   let f2=[-19.17,2.06,67.55]
   for(let i=1;i<=7;i++){
     const nxt=[-19.17,2.06+.24*sin(i*.55),67.55+i*.26]
     strut(f2,nxt,.034,chalk)
     strut(nxt,[-19.16,nxt[1]+.26,nxt[2]+.05],.02,peach)
     strut(nxt,[-19.16,nxt[1]-.16,nxt[2]+.06],.018,cream)
     f2=nxt
   }
   // Glowing amethyst/cyan/magenta crystal bursts emerging from the west teal stratum.
   for(const [zc,sc] of [[61.95,.72],[65.82,.86],[68.12,.68]]){
     for(let k=-2;k<=2;k++){
       const h=sc*(.92-.2*Math.abs(k))
       shard(-19.13,.60,zc+k*.135,h,.26+.06*(k%2),.24*k)
     }
     put('stone',-19.11,.68,zc,.12,.14,.22,'#c990ff',0,0,0,true)
   }

   // East rock outcrop framing the right edge (strictly z >= 63.3, x >= -5.82: preserves
   // Understone cart opening z <= 60.0, SD/E z <= 61.25, east aisle >= 3.15 m and skull clearance).
   box(-5.70,.31,65.95,.26,.51,5.32,blue)
   box(-5.70,.59,65.95,.28,.06,5.34,gold)
   box(-5.18,4.30,65.95,.26,.34,5.28,blue)
   box(-5.18,4.12,65.95,.24,.08,5.28,navy)
   for(let k=0;k<6;k++){
     const z=63.65+k*.9
     put('stone',-5.84,.31,z,.04,.056,.056,gleam)
     put('stone',-5.32,4.30,z,.036,.05,.05,gold)
     if(k%2===0){
       quad([-5.835,.12,z-.14],[-5.835,.12,z+.06],[-5.835,.52,z+.24],[-5.835,.52,z+.04],hazard,hazard,gold,gold)
     }
   }
   const eLedge=(j,k)=>{
     const z=63.35+k*.52
     const taper=j>4?(j-4)*.15:0
     return [-5.78+taper+.09*(1+cos(k*19+j*2.3)),.58+j*.44+.11*sin(k*.9+j),z]
   }
   const eStrata=['#178d92','#20b5af','#bf4734','#f57b42','#b34432','#f08f4a','#9c3833','#df5937','#5c2038']
   for(let k=0;k<10;k++)for(let j=0;j<8;j++){
     const warm=(1+sin(k*.75))*.18*(1-Math.abs(j-4)*.14)
     quad(eLedge(j,k),eLedge(j,k+1),eLedge(j+1,k+1),eLedge(j+1,k),
       eStrata[j],mix(eStrata[j],gleam,warm),mix(eStrata[j+1],peach,warm),mix(eStrata[j+1],cut,.42))
   }
   // Two dramatic glowing amethyst/pink/cyan crystal clusters on the east outcrop.
   for(const [xc,yc,zc,sc] of [[-5.69,.62,64.38,.92],[-5.48,2.04,65.92,.72]]){
     for(let k=-2;k<=2;k++){
       const h=sc*(.96-.19*Math.abs(k))
       shard(xc,yc,zc+k*.145,h,-.34-.05*(k%2),.25*k)
     }
     put('stone',xc-.04,yc+.1,zc,.12,.14,.22,'#d49aff',0,0,0,true)
   }

   // Riveted gantry lintel & vertical steel stanchions at Relay Works. Leave orange lettering clear.
   box(-11.01,5.053,70.009,13.84,.383,.069,blue)
   box(-11.01,5.306,69.921,13.84,.064,.052,gleam,0,0,0,true)
   for(let k=0;k<15;k++)put('stone',-17.3+k*.9,5.053,69.95,.036,.048,.034,gold)
   for(const [x0,dir] of [[-17.1,1],[-6.4,-1]]){
     for(let k=0;k<3;k++){
       const sx=x0+dir*k*.36
       quad([sx,4.90,69.96],[sx+.18,4.90,69.96],[sx+.32,5.20,69.96],[sx+.14,5.20,69.96],hazard,hazard,gold,gold)
     }
   }
   for(const x of [-16.82,-14.95,-7.05,-5.76]){
     box(x,3.58,69.86,.18,2.85,.18,blue)
     for(const ry of [2.5,3.4,4.3])put('stone',x,ry,69.75,.034,.044,.032,gleam)
   }
   for(const s of [-1,1]){
     const x=-12+s*4.72
     box(x,4.28,69.96,.17,1.21,.21,navy)
     box(x,3.72,69.96,.35,.21,.31,gold)
     put('flute',x,3.644,69.96,.38,.25,.38,blue)
     put('post',x,3.522,69.96,.33,.036,.33,cream,0,0,0,true)
     put('seed',x,3.50,69.96,.12,.06,.12,gleam,0,0,0,true)
     box(x+s*.545,4.421,69.967,.125,1.49,.129,blue,0,0,-s*.82)
   }

   // Rear strata-ledge counter (SD/W): preserve all 11 stock faces (x -16.20..-10.48, y 1.0..1.54).
   // Three east mineral-seam portholes framed by riveted pilasters + rich dig diorama atop y 2.1.
   for(const y of [.29,2.105]){
     box(-11,y,69.118,10.48,.224,.132,plum)
     box(-11,y+.114,69.052,10.48,.043,.042,honey)
   }
   for(const px of [-10.36,-8.86,-7.36,-5.87]){
     box(px,1.20,69.14,.14,1.64,.16,plum)
     for(const py of [.45,1.20,1.95])put('stone',px,py,69.05,.04,.04,.03,gleam)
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
     // Sparkling mini crystal cluster tucked inside each porthole cutaway.
     for(let c=-1;c<=1;c++)shard(x+.14*c+(i-1)*.06,y-.34,69.17,.26-.05*Math.abs(c),.28*c,-.12)
     for(let k=0;k<6;k++){
       const a=tau*k/6
       put('stone',x+.554*cos(a),y+.554*sin(a),69.113,.047,.047,.033,gleam)
     }
   }
   // Terracotta rock crest, glowing crystal clusters, amber blocks, fossil eggs & survey props atop SD/W.
   for(let i=0;i<23;i++){
     const x=-15.945+i*.448
     put('stone',x,2.20,69.34,.38,.18+.115*cos(i*7),.28,i%3===0?honey:i%4===1?russet:'#ba4e36',0,i,.47)
     if(i===2||i===18||i===21)for(let k=-1;k<=1;k++)shard(x+.12*k,2.21,69.32,.74-.23*Math.abs(k),.38*k)
   }
   // Glowing amber fossil specimen blocks & individually styled cracked geode eggs on the ridge.
   for(const [ax,az,as] of [[-14.52,69.25,.28],[-13.28,69.24,.24],[-6.58,69.26,.25]])amberSpec(ax,2.24,az,as)
   for(const [ex,ec] of [[-13.88,'#6cf5ff'],[-6.16,'#d7ff49']]){
     put('seed',ex,2.35,69.25,.12,.16,.11,chalk)
     put('stone',ex+.03,2.37,69.17,.065,.08,.055,ec,0,.4,0,true)
     put('post',ex,2.23,69.25,.12,.04,.12,gold)
   }
   // Warm glowing brass excavation lantern on the west ridge.
   put('post',-12.46,2.25,69.22,.085,.04,.085,gold)
   put('post',-12.46,2.38,69.22,.068,.20,.068,cream,0,0,0,true)
   put('flute',-12.46,2.50,69.22,.095,.065,.095,gold)
   // Exposed articulated giant rib arch rising from the east ridge above the portholes.
   for(let i=0;i<6;i++){
     let end
     for(let k=0;k<7;k++){
       const a=k*tau/12,p=[-9.12+.35*cos(a)+i*.29,2.28+.62*sin(a)-i*.05,69.36+.16*cos(a)]
       if(k)strut(end,p,.046,i%2?chalk:cream)
       end=p
     }
   }
   // Perched Hero Excavation Rover centered under the Relay Works gantry (x -11.45..-10.15, y 2.22..3.18).
   {
     const rx=-10.82,ry=2.24,rz=69.34
     // 4 oversized off-road wheels facing camera with yellow lug dots + cobalt suspension axles.
     for(const [wx,wy,wz] of [[rx-.52,ry+.28,rz-.09],[rx+.44,ry+.32,rz-.09],[rx-.42,ry+.34,rz+.14],[rx+.54,ry+.36,rz+.14]]){
       const rW=wz<rz?.24:.21
       put('post',wx,wy,wz,rW,.13,rW,'#1d1e2b',Math.PI/2)
       put('post',wx,wy,wz-.05,rW*.62,.04,rW*.62,'#343850',Math.PI/2)
       put('post',wx,wy,wz-.068,rW*.22,.03,rW*.22,gold,Math.PI/2)
       for(let d=0;d<4;d++){
         const a=d*tau/4+.4
         put('stone',wx+rW*.46*cos(a),wy+rW*.46*sin(a),wz-.068,.028,.028,.02,hazard)
       }
     }
     strut([rx-.52,ry+.28,rz-.05],[rx-.22,ry+.56,rz],.045,blue)
     strut([rx+.44,ry+.32,rz-.05],[rx+.24,ry+.56,rz],.045,blue)
     // Armored orange & cobalt rover chassis + front bumper + cab with glowing cyan visor eyes.
     box(rx,ry+.62,rz,1.18,.22,.34,russet,0,0,.04)
     box(rx+.02,ry+.52,rz,1.04,.12,.30,blue,0,0,.04)
     box(rx-.56,ry+.58,rz,.16,.14,.32,gold,0,0,.04)
     box(rx+.58,ry+.65,rz,.16,.18,.28,navy,0,0,.04)
     box(rx+.06,ry+.84,rz,.56,.26,.30,cream,0,0,.04)
     box(rx+.06,ry+.97,rz,.60,.05,.32,blue,0,0,.04)
     box(rx+.04,ry+.84,rz-.152,.44,.15,.02,navy,0,0,.04)
     for(const s of [-1,1])box(rx+.04+s*.11,ry+.84,rz-.166,.12,.08,.016,'#5ef6ff',0,0,.04,true)
     strut([rx+.28,ry+.97,rz],[rx+.34,ry+1.18,rz],.014,gold)
     put('seed',rx+.34,ry+1.19,rz,.032,.032,.032,gleam,0,0,0,true)
   }

   // Field lab dig table (SD/I): preserve all 8 stock faces (2 teal crates, 2 portrait cards, 5 atlas kits).
   // Upgrade all 4 legs with side stretchers, brass L-brackets & riveted apron beam.
   for(const x of [-12.935,-9.065]){
     for(const z of [63.126,63.874]){
       box(x,.568,z,.124,.965,.124,plum)
       for(const y of [.204,1.005])box(x,y,z+(z<63.5?-.024:.024),.142,.138,.102,gold)
     }
     box(x,.22,63.50,.09,.095,.76,plum)
     box(x,.22,63.50,.105,.032,.76,gold)
   }
   box(-11,1.01,63.066,3.99,.154,.055,plum)
   box(-11,1.09,63.06,3.99,.034,.042,gold)
   for(let k=0;k<9;k++)put('stone',-12.7+k*.425,1.01,63.032,.024,.024,.018,gleam)
   // Two teal expedition field crates wrapping stock/geode-quakebelly + mini stacked field case.
   for(let i=0;i<2;i++){
     const x=-12.687+i*.516
     box(x,1.59,63.291,.498,.086,.474,teal)
     box(x,1.638,63.291,.46,.024,.38,'#1dc2c2')
     box(x,1.487,63.283,.502,.034,.468,navy)
     box(x,1.415,63.06,.238,.204,.022,teal)
     for(const s of [-1,1]){
       box(x+s*.151,1.473,63.062,.093,.169,.032,gold)
       box(x+s*.151,1.473,63.046,.064,.096,.012,navy)
       box(x+s*.151,1.491,63.036,.053,.04,.014,gleam)
       box(x+s*.235,1.59,63.068,.042,.088,.042,gold)
     }
     box(x,1.663,63.238,.238,.066,.069,gold)
   }
   // Pass 3: open treasure chest on the crates with spilled coins and gems (see chest helper below).
   treasureChest(-12.40,1.668,63.43,.66,.2,.36)
   // Five individually styled colorful specimen kit cards fronting the 5 atlas facings.
   const cardCols=[['#c95432',peach],['#157c85','#6bf2ef'],['#76389e','#e496ff'],['#c87c24',gleam],['#ba3463','#ff94bd']]
   for(let i=0;i<5;i++){
     const x=-11.19+i*.4,[bg,hi]=cardCols[i]
     box(x,1.231,63.058,.36,.28,.021,bg)
     box(x,1.32,63.042,.312,.042,.02,cream)
     box(x,1.18,63.042,.26,.14,.014,mix(bg,cut,.32))
     if(i===0)put('stone',x,1.18,63.03,.062,.062,.024,gleam)
     else if(i===1)put('spire',x,1.18,63.03,.055,.11,.024,hi)
     else if(i===2)put('seed',x,1.18,63.03,.048,.066,.024,hi)
     else if(i===3){for(let r=-1;r<=1;r++)box(x,1.18+r*.034,63.03,.13,.018,.018,hi)}
     else{put('stone',x,1.19,63.03,.068,.052,.024,chalk);for(const s of [-1,1])box(x+s*.025,1.195,63.016,.018,.018,.012,cut)}
     for(const sx of [-.14,.14])for(const sy of [1.11,1.35])put('stone',x+sx,sy,63.04,.012,.012,.01,gold)
   }
   // Sculpted wooden sand dig-tray capping the atlas boxes with mitered brass-cornered frame.
   box(-10.415,1.553,63.468,2.118,.073,.793,'#d48647')
   for(const z of [63.096,63.83])box(-10.415,1.585,z,2.125,.122,.068,gold)
   for(const x of [-11.452,-9.389])box(x,1.59,63.47,.068,.122,.782,honey)
   for(const cx of [-11.452,-9.389])for(const cz of [63.096,63.83])box(cx,1.60,cz,.092,.132,.092,gleam)
   // Rolling golden sand mounds + articulated baby alien-dino skeleton with spine, twin rib arcs & skull.
   for(let i=0;i<12;i++){
     const x=-11.35+.172*i
     put('stone',x,1.586,63.39+.04*cos(i*1.3),.235,.064+.038*sin(i),.22,i%2?'#d18542':'#f0a454')
     if(i<10){
       const y=1.622+.108*sin(i*.35),z=63.34+.082*sin(i*.58)
       put('stone',x+.08,y,z,.105,.062,.068,i%2?chalk:cream)
       if(i>0)strut([x-.07,1.622+.108*sin((i-1)*.35),63.34+.082*sin((i-1)*.58)],[x+.08,y,z],.024,honey)
       if(i>1&&i<9){
         strut([x+.08,y,z],[x+.12,y-.10,z-.13],.019,chalk)
         strut([x+.08,y,z],[x+.11,y-.08,z+.12],.019,peach)
       }
     }
   }
   // Sculpted mini alien excavator-skull in the sand with sockets, brow ridge & toothed grin.
   put('stone',-9.71,1.698,63.31,.205,.126,.145,chalk)
   box(-9.71,1.76,63.29,.18,.04,.09,honey)
   for(const s of [-1,1]){
     put('stone',-9.71+.082*s,1.736,63.188,.048,.054,.04,cut)
     put('stone',-9.71+.082*s,1.736,63.168,.024,.028,.02,'#d4ff47',0,0,0,true)
   }
   box(-9.71,1.655,63.185,.14,.022,.02,cut)
   for(let t=-2;t<=2;t++)box(-9.71+t*.028,1.656,63.175,.014,.026,.014,cream)
   // Tiny readable fossil stories inside the back-left of the dig tray: crystal ammonite & trilobite plate.
   {
     let ap
     for(let i=0;i<=12;i++){
       const a=i*.52,rad=.018+.009*i,pt=[-11.22+rad*cos(a),1.628+.004*i,63.64+rad*sin(a)]
       if(i)strut(ap,pt,.014,i%2?chalk:cream)
       ap=pt
     }
     shard(-11.20,1.62,63.64,.095,.25,-.18);shard(-11.24,1.62,63.65,.075,-.22,.16)
     // Three-lobed ochre & ivory trilobite fossil plate beside the ammonite.
     put('stone',-10.82,1.615,63.66,.13,.032,.095,umber)
     for(let k=-2;k<=2;k++){
       box(-10.82+k*.032,1.64,63.66,.022,.024,.105-.012*Math.abs(k),k%2?chalk:peach)
       box(-10.82+k*.032,1.652,63.66,.02,.016,.042,cream)
     }
   }
   // Three survey marker pennants on slim golden poles with finial beads.
   for(const [x,z,c] of [[-11.369,63.51,'#f554ab'],[-10.533,63.56,'#bcf121'],[-9.766,63.51,'#ff5db1']]){
     box(x,1.78,z,.019,.39,.019,gleam)
     put('seed',x,1.98,z,.022,.022,.022,gold)
     tri([x,1.969,z],[x+.206,1.918,z+.038],[x,1.842,z],c,c,gleam)
   }
   // Specimen rack with 4 detailed glowing specimen jars (crystal nuggets, specular glass & brass screw lids).
   box(-11.886,1.331,63.665,.713,.484,.267,teal)
   box(-11.886,1.59,63.665,.72,.038,.275,gold)
   for(let i=0;i<4;i++){
     const x=-12.136+i*.166
     const jarCol=['#dc375f','#57eaff',amber,'#b555ff'][i]
     const gemCol=['#ff8eb3','#b8ffff',cream,'#e7a6ff'][i]
     put('post',x,1.74,63.655,.064,.318,.064,jarCol)
     put('post',x,1.906,63.655,.072,.054,.072,gleam)
     put('post',x,1.868,63.655,.068,.022,.068,umber)
     box(x-.024,1.752,63.588,.016,.19,.014,cream,0,0,0,true)
     box(x,1.68,63.59,.072,.056,.01,chalk)
     for(let g=0;g<3;g++)put('stone',x+(g-1)*.024,1.65+g*.048,63.605,.026,.024,.022,gemCol,g,i,0,true)
   }
   // Grounded excavation tools: burgundy bristle brush, metal scoop/trowel & geologist rock-pick.
   box(-10.103,1.662,63.115,.41,.058,.07,'#ad234e',0,.085,-.07)
   box(-10.338,1.68,63.1,.112,.092,.094,navy)
   box(-10.31,1.68,63.052,.03,.086,.014,gleam)
   for(let i=0;i<5;i++)box(-10.452,1.635+i*.021,63.102,.14,.019,.09,i%2?chalk:cream,0,0,(i-2)*.083)
   put('stone',-9.533,1.647,63.207,.072,.03,.108,'#d5d8ea')
   strut([-9.539,1.653,63.281],[-9.444,1.785,63.572],.029,navy)
   // Mini geologist rock-pick resting cleanly on the left tray rim.
   strut([-11.39,1.66,63.20],[-11.14,1.65,63.14],.018,umber)
   box(-11.35,1.67,63.19,.036,.042,.17,'#cdd4e6',0,.24,0)
   // Nested pair of individually styled prehistoric fossil eggs beside the magnifier on the right tabletop.
   put('post',-9.18,1.115,63.64,.13,.032,.13,gold)
   put('seed',-9.22,1.205,63.63,.068,.092,.064,chalk)
   put('stone',-9.24,1.22,63.57,.022,.028,.018,teal)
   put('seed',-9.12,1.195,63.66,.062,.084,.06,peach)
   put('stone',-9.12,1.21,63.60,.032,.038,.024,'#ffdf59',0,0,0,true)
   // Articulated brass & navy desk magnifier with faceted glowing cyan glass lens.
   put('post',-9.184,1.141,63.246,.12,.102,.12,navy)
   put('post',-9.184,1.195,63.246,.086,.024,.086,gold)
   strut([-9.184,1.184,63.246],[-9.127,1.531,63.26],.049,gold)
   strut([-9.127,1.531,63.26],[-9.312,1.748,63.211],.037,navy)
   rim(front,-9.132,1.53,63.176,.078,.078,hinge,8)
   const lens=(u,v,d)=>[-9.444+u,1.869+v-.38*u,63.241+d+.35*v]
   rim(lens,0,0,0,.242,.19,[[1,.066],[1,-.016,honey],[.942,-.038,gleam],[.81,-.038,gold],[.77,.04,navy]],16)
   const glass=circle(lens,0,0,.008,.182,.144,12)
   for(let j=0;j<12;j++){
     const c=j<4?'#9eeeff':j<8?'#5ea4ff':'#76d6ff'
     tri(glass[j],glass[(j+1)%12],lens(0,0,.004),c,mix(c,cream,.25),'#c6ffff')
   }
   quad(lens(-.13,-.02,-.008),lens(-.07,.09,-.008),lens(.02,.09,-.008),lens(-.05,-.02,-.008),cream,cream,'#c2fff4','#c2fff4')
   quad(lens(.02,-.06,-.008),lens(.08,.05,-.008),lens(.12,.04,-.008),lens(.06,-.07,-.008),'#d8ffff',cream,'#9eeeff','#9eeeff')
   // Pass 3: glowing test-tube rack on the tray's rear rim (five lit vials with corks and tags).
   box(-10.42,1.668,63.80,.74,.04,.09,honey)
   box(-10.42,1.69,63.80,.76,.016,.1,gold)
   for(let i=0;i<5;i++){
     const x=-10.70+i*.14,liq=['#ff4fa0','#5ef0ff','#d6ff3a','#ffb332','#b87bff'][i],h=.19+.03*(i%3)
     put('post',x,1.69+h/2,63.80,.07,h,.07,mix(liq,cream,.45))
     put('post',x,1.69+h*.38,63.795,.052,h*.7,.052,liq,0,0,0,true)
     put('post',x,1.695+h,63.80,.06,.04,.06,umber)
     put('stone',x,1.72+h,63.80,.036,.03,.036,gleam)
     box(x,1.76,63.756,.05,.045,.008,i%2?chalk:peach)
   }
   // Pass 3: dig-site floor plot in front of the table. Flush painted survey sand, flush stakes and a
   // low chalk skeleton outline; nothing rises above 6 mm so the cart route stays level.
   {
     let fy=.104;const plot=(x,z)=>[x,fy,z]
     quad(plot(-13.4,61.62),plot(-8.6,61.62),plot(-8.6,62.62),plot(-13.4,62.62),'#c8723e','#d98446','#e89a52','#d98446')
     fy=.1065
     quad(plot(-13.2,61.76),plot(-8.8,61.76),plot(-8.8,62.48),plot(-13.2,62.48),'#eebb6c','#f7cf80','#ffe19a','#f7cf80')
     fy=.108
     for(let k=0;k<10;k++){
       const x=-13.0+k*.44
       quad(plot(x,61.78),plot(x+.05,61.78),plot(x+.05,62.46),plot(x,62.46),'#d9a050','#d9a050','#cf9444','#cf9444')
     }
     fy=.1105
     for(const [x,z,c] of [[-13.32,61.68,gold],[-8.68,61.68,gold],[-13.32,62.56,gold],[-8.68,62.56,gold]])
       quad(plot(x-.08,z-.08),plot(x+.08,z-.08),plot(x+.08,z+.08),plot(x-.08,z+.08),c,gleam,c,umber)
     // flush chalk skeleton: thick spine with vertebra diamonds, curved rib pairs and a skull
     quad(plot(-12.7,62.095),plot(-9.3,62.095),plot(-9.3,62.165),plot(-12.7,62.165),cream)
     fy=.112
     for(let i=0;i<9;i++){
       const x=-12.55+i*.37
       quad(plot(x-.09,62.13),plot(x,62.19),plot(x+.09,62.13),plot(x,62.07),chalk,peach,umber,peach)
       if(i>0&&i<8)for(const s of [-1,1]){
         const len=.25-.014*Math.abs(i-4)**1.5
         let pa=[x,62.13]
         for(let k=1;k<=3;k++){
           const t=k/3,pb=[x+.05*t+.05*t*t,62.13+s*len*sin(t*1.45)]
           const nx=s*.032
           quad(plot(pa[0]-.03,pa[1]),plot(pa[0]+.03,pa[1]),plot(pb[0]+.03,pb[1]),plot(pb[0]-.03,pb[1]),i%2?cream:chalk,i%2?cream:chalk,peach,peach)
           pa=pb
         }
       }
     }
     for(let a=0;a<8;a++){const t=a*tau/8,t2=(a+1)*tau/8
       tri(plot(-9.0,62.13),plot(-9.0+.17*cos(t),62.13+.12*sin(t)),plot(-9.0+.17*cos(t2),62.13+.12*sin(t2)),cream,chalk,peach)}
     fy=.1135
     for(const e of [-1,1])quad(plot(-9.06,62.13+e*.05-.025),plot(-9.0,62.13+e*.05-.025),plot(-9.0,62.13+e*.05+.025),plot(-9.06,62.13+e*.05+.025),cut)
   }
   // Pass 3: three warm spotlight rails above the dig table. Each can has a glowing lens on a pivot
   // arm and a painted pool on the floor below. (Pool rings stay below the tabletop shadow.)
   {
     const ry=5.08,rz=65.35
     box(-11.6,ry+.07,rz,8.0,.07,.12,navy)
     box(-11.6,ry+.02,rz,8.0,.025,.13,gold)
     for(const x of [-15.5,-7.7]){
       box(x,5.26,rz,.05,.25,.05,'#9a7181')
       box(x,5.38,rz,.12,.04,.12,gold)
     }
     for(const [x,c] of [[-14.4,gleam],[-12.7,'#ffd27a'],[-10.5,'#ffe49a'],[-8.8,gleam]]){
       box(x,ry-.03,rz,.08,.09,.1,gold)
       strut([x,ry-.06,rz],[x,ry-.2,rz+.07],.03,navy)
       const can=(u,v,d)=>[x+u,ry-.28+.88*v-.47*d,rz+.1-.47*v-.88*d]
       rim(can,0,0,0,.115,.115,[[1,-.13],[1,0,navy],[.9,.03,gold],[.72,.05,c],[0,.06,cream]],8)
     }
   }
   // Pass 3: floor dressing around the table. West side: stacked field crates, a bone bucket and a pick.
   // East side: a sieve frame on legs. All sit outside the stock clearances (x < -13.4 or x > -8.3).
   {
     const x0=-14.35,z0=63.1
     box(x0,.25,z0,.72,.5,.56,'#c9743a',0,.12,0)
     box(x0,.25,z0-.285,.76,.07,.02,gold,0,.12,0)
     for(const s of [-1,1])box(x0+s*.3,.25,z0-.28,.05,.52,.03,umber,0,.12,0)
     box(x0+.04,.66,z0+.02,.5,.32,.42,teal,0,-.22,0)
     box(x0+.04,.83,z0+.02,.54,.04,.46,gold,0,-.22,0)
     put('stone',x0+.03,.66,z0-.2,.09,.07,.03,gleam,0,-.22,0,true)
     for(const [bx,bz] of [[-13.62,62.55]]){
       put('flute',bx,.2,bz,.34,.4,.34,navy)
       put('post',bx,.4,bz,.37,.04,.37,gold)
       for(let i=0;i<6;i++){
         const a=i*1.1
         strut([bx+.04*cos(a),.38,bz+.04*sin(a)],[bx+.2*cos(a),.78+.08*(i%3),bz+.2*sin(a)],.03,i%2?chalk:cream)
         put('stone',bx+.2*cos(a),.8+.08*(i%3),bz+.2*sin(a),.08,.07,.07,i%2?peach:gleam)
       }
     }
     strut([-13.05,.1,62.45],[-13.3,.98,62.62],.025,umber)
     box(-13.33,1.0,62.63,.21,.05,.06,'#cdd4e6',0,0,.5)
     box(-13.37,.98,62.63,.08,.14,.05,navy,0,0,.5)
     const sx=-8.05,sz=63.1
     for(const [lx,lz] of [[-.4,-.28],[.4,-.28],[-.4,.28],[.4,.28]])box(sx+lx,.4,sz+lz,.055,.8,.055,umber,0,0,lx*.2)
     box(sx,.82,sz,.96,.05,.7,gold)
     box(sx,.86,sz,.86,.03,.6,'#6a3a2e')
     for(let i=0;i<8;i++)box(sx-.35+i*.1,.89,sz,.012,.016,.56,gleam)
     for(let i=0;i<6;i++)put('stone',sx-.3+.12*i,.92,sz+.08*sin(i*2.1),.07,.04,.06,i%2?'#d18542':chalk,i,i,0)
     put('seed',sx+.1,.96,sz-.05,.1,.1,.08,'#a8ff5e',0,0,0,true)
   }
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
 const {put,beam}=ctx
 const notes=['#937bea','#79baff','#35dded','#8cf5dd','#ffe289','#ff9a4d','#ff628c','#e47edb']
 const count=40
 const pos=(i,r=0)=>{
    const t=tau*i/count
    return [-31+(3.59+r)*cos(t),17.59+.15*sin(3*t),44+(5.28+r)*sin(t)]
 }
 // A fractured violet sounding board behind the chimes. Outer plates
 // dip toward the brass ring, leaving the inner facets visibly recessed.
 // Inlaid star at the crown, where the plates meet the ceiling.
 put('stone',-31,17.98,44,2.04,.49,2.79,'#4c3887')
 for(let j=0;j<8;j++){
   const t=tau*j/8
   put('stone',-31+.68*cos(t),17.49,44+.68*sin(t),.63,.13,.19,notes[j],0,t)
 }
 put('spire',-31,17.19,44,.38,.72,.38,'#80effb',Math.PI,0,0,true)
 for(let j=0;j<20;j++){
   const t=tau*j/20
   for(let k=0;k<2;k++){
     const x=-31+(k?3.74:1.92)*cos(t), z=44+(k?5.42:2.81)*sin(t)
     put('stone',x,k?17.93:18.04,z,1.59,k?.53:.36,1.74,
       (k?['#563481','#432675','#65469a']:['#352557','#352a62','#423077'])[j%3],0,t,.14*sin(3*t))
   }
   const [x,,z]=pos(j*2,.62)
   put('spire',x,17.39,z,.23,.54+.28*sin(t*5),.23,'#9665bf',Math.PI,t,.12)
 }
 for(let i=0;i<count;i++){
   const [x,y,z]=pos(i),t=tau*i/count
   const len=.65+.56*(1+cos(4*t+.34)), c=notes[i%notes.length]
   beam([x,y,z],pos(i+1),.108,'#563279')
   for(const k of [-1,1])beam(pos(i,k*.115),pos(i+1,k*.115),.034,'#ffd281',true)
   if(i%5===0)beam([x,y,z],[x,18,z],.039,'#deb474')
   put('post',x,y-.12,z,.191,.146,.191,'#f6af62')
   put('post',x,y-len/2-.081,z,.158,len-.174,.158,c)
   put('post',x,y-.21,z,.17,.055,.17,'#281d4e')
   put('post',x,y-len+.045,z,.162,.045,.162,'#ffe2ab',0,0,0,true)
   put('spire',x,y-len-.22,z,.105,.2,.105,c,Math.PI,0,0,true)
   put('spire',x,y-len-.067,z,.142,.146,.142,'#ffe7ba',Math.PI)
   for(const k of [-1,1])beam([x,y-.19,z+k*.141],[x,y-len+.014,z+k*.141],.019,i%4?c:ivory,true)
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
