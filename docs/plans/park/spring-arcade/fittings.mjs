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
   // bounce into the surfaces so the case shares a single opaque vertex-color mesh,
   // paired with one soft floor-shadow penumbra mesh and one additive museum-light mesh.
   const pos=[],rgb=[],shPos=[],glPos=[],glRgb=[],colors=new Map(),sides=[-1,1],night='#231333',wine='#62173f',
     plum='#341745',velvet='#c52b54',red='#f63239',gold='#ffb735',bronze='#a74b2a',glint='#fff29a',
     mint='#55ffea',sea='#08626a',peacock='#073546',ice='#93eeff',blue='#3476ba',
     chalk='#fffae1',coal='#15122b',lilac='#ba79ff',lime='#e3f936',petrol='#18617a',
     umbra='#231031',
     halos=['#ff402d','#00d6c8','#a051ed','#ffaf22','#ef286e','#3177ef','#00b881']
   let origin,scale,yaw
   function at(x,y,z,r=1,angle=0){origin=[x,y,-z];scale=r;yaw=angle}
   function colOf(color){
     if(!colors.has(color))colors.set(color,new THREE.Color(color))
     return colors.get(color)
   }
   function pushV(pArr,cArr,[x,y,z],color,f=1){
     pArr.push(origin[0]+scale*(x*cos(yaw)+z*sin(yaw)),origin[1]+scale*y,origin[2]+scale*(z*cos(yaw)-x*sin(yaw)))
     if(cArr){
       const c=colOf(color)
       cArr.push(c.r*f,c.g*f,c.b*f)
     }
   }
   function vertex(pt,color,f=1){pushV(pos,rgb,pt,color,f)}
   function tri(a,b,c,p,q=p,r=p,f=1){
     vertex(a,p,f);vertex(b,q,f);vertex(c,r,f)
   }
   function quad(a,b,c,d,p,q=p,r=q,s=p,f=1){
     tri(a,b,c,p,q,r,f);tri(c,d,a,r,s,p,f)
   }
   function glTri(a,b,c,p,q=p,r=p,f=1){
     pushV(glPos,glRgb,a,p,f);pushV(glPos,glRgb,b,q,f);pushV(glPos,glRgb,c,r,f)
   }
   function glQuad(a,b,c,d,p,q=p,r=q,s=p,f=1){
     glTri(a,b,c,p,q,r,f);glTri(c,d,a,r,s,p,f)
   }
   function floorQuad(arr,x0,x1,z0,z1,y){
     arr.push(x0,y,-z0, x1,y,-z0, x1,y,-z1, x1,y,-z1, x0,y,-z1, x0,y,-z0)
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
   function discXZ(x,y,z,rx,rz,c,hi=c,n=12){
     const rim=ring(n,t=>[x+rx*cos(t),y,z+rz*sin(t)])
     each(rim,(p,q)=>tri([x,y,z],p,q,hi,c,c))
   }
   function bezel(x,y,z,w,h,thick,c,hi,n=12,a=0){
     const p=(t,r)=>[x+(w-r)*cos(t)*cos(a)-(h-r)*sin(t)*sin(a),y+(w-r)*cos(t)*sin(a)+(h-r)*sin(t)*cos(a),z+r*.22]
     each(ring(n,t=>t),(t,u)=>quad(p(t,0),p(u,0),p(u,thick),p(t,thick),c,c,hi,hi,.66+.34*cos(t*3+.8)))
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
     oval(x+(dir-.22)*r,y+.34*r,z+.012,r*.21,r*.21,'#ffffff',chalk,6)
   }
   function key(x,y,z,r){
     bezel(x,y,z,r,r,r*.34,gold,glint,8)
     oval(x,y,z-.002,r*.52,r*.52,coal,night,6)
     panel(x,y-1.82*r,z,.39*r,2*r,bronze,glint)
     panel(x+.27*r,y-2.5*r,z+.003,.78*r,.38*r,gold,glint)
     panel(x+.2*r,y-1.95*r,z+.003,.54*r,.24*r,gold,glint)
   }
   // Seven distinct collector sculpts. The loose shelf editions keep the identifying
   // silhouettes and face paint, while the seven hero moulds carry full sculpted detail.
   function figure(j,full,trial=false){
     if(j===0){
       // 1. Chalkfiend: beveled dark-slate wedge golem with chalk stick, spiral eyes & neon doodles.
       const outline=[[-.41,.23],[-.32,.15],[.35,.18],[.43,.30],[.11,1.03],[-.11,1.0]]
       const face=outline.map(([x,y])=>[x,y,.165])
       const back=outline.map(([x,y])=>[x*.82,y*.96+.03,-.21])
       each(face,(a,b,i)=>{
         const ba=back[i],bb=back[(i+1)%back.length]
         tri([0,.53,.168],a,b,'#24314c','#415568','#26374b')
         quad(a,b,bb,ba,i%2?'#364a60':'#1e2a3c',i%2?'#4f667d':'#283a4e',coal,night)
         tri([0,.5,-.22],bb,ba,coal)
       })
       // Sticking-out white chalk stick with red/gold paper sleeve at base.
       shaft([.01,.93,.01],[.19,1.25,.02],.074,chalk,.068)
       shaft([.01,.93,.01],[.075,1.045,.014],.082,red,.08)
       if(full)shaft([.065,1.025,.013],[.085,1.06,.015],.085,gold,.084)
       for(const s of sides){
         // Chunky legs + stone feet with golden toe-bars.
         shaft([s*.22,.19,0],[s*.26,.012,.02],.082,coal,.14)
         bulb(s*.26,.06,.05,.135,.068,.125,'#253348','#425870',6)
         // Raised blocky rock arms with sculpted 3-claw fists.
         shaft([s*.28,.47,0],[s*.45,.79,.05],.078,'#354d66',.112)
         bulb(s*.45,.79,.055,.108,.102,.092,'#3c5772','#587690',6)
         if(full)for(let i=-1;i<=1;i++){
           shaft([s*.45+i*.056,.80,.04],[s*.48+i*.068,.92+.045*cos(i*2),.092],.045,'#45627d',.032,5)
           panel(s*.26+i*.068,.062,.152,.02,.092,gold,glint)
         }
         // Asymmetric chalk-drawn spiral eyes over dark obsidian sockets for high contrast.
         const er=s<0?.098:.066
         oval(s*.11,.765,.173,er*1.08,er*1.08,coal,night,10)
         bezel(s*.11,.765,.177,er,er,.026,chalk,'#ffffff',10)
         oval(s*.11+.014,.765,.186,.024,.024,'#ffffff',chalk,6)
       }
       // Dark recessed zigzag grin framed by crisp bright chalk teeth-strokes.
       oval(0,.495,.174,.205,.12,coal,night,10)
       const grin=[[-.2,.6],[-.1,.52],[-.03,.615],[.035,.51],[.125,.625],[.21,.585],[.125,.375],[.06,.43],[0,.34],[-.095,.45]]
       each(grin,([a,b],[c,d])=>stroke(a,b,c,d,.185,.03,chalk))
       // Vibrant neon chalk doodles on the slate chest.
       star(-.25,.39,.183,.072,.072,'#ff6ac1',5)
       star(.255,.30,.183,.064,.064,lime,5)
       if(full){
         for(let i=0;i<3;i++)stroke(-.09+i*.08,.875,-.12+i*.11,.955,.183,.028,[red,gold,mint][i])
         // Chalk rainbow swirl & cyan mini-star on lower slab.
         for(let i=0;i<3;i++)stroke(-.28,.22+i*.028,-.14,.28+i*.024,.181,.019,[mint,gold,'#ff6ac1'][i])
         star(.24,.68,.182,.042,.042,mint,4)
         stroke(-.38,.25,-.10,.99,.175,.018,'#6084a0')
         stroke(.40,.31,.10,1.01,.175,.018,'#6084a0')
       }
     }
     if(j===1){
       // 2. Honeyknuckle: golden clockwork bumblebee-bot with huge cyan compound eyes & skeleton key.
       bulb(0,.44,-.04,.325,.325,.22,bronze,gold,8)
       bulb(.03,.82,.04,.295,.275,.19,bronze,glint,8)
       if(full){
         // Segmented dark-amber bumblebee torso stripes & brass chest collar.
         for(let i=0;i<3;i++)shaft([-.24,.28+i*.115,.06],[.24,.28+i*.115,.06],.045,i%2?coal:bronze,.045,6,false)
         turn(.02,.61,.01,[[0,.24,.16,coal],[.045,.25,.17,gold],[.08,.22,.15,glint]],8)
       }
       for(const s of sides){
         const x=s*.142+.03
         shaft([s*.14,.33,0],[s*.255,.04,.03],.076,coal,.108)
         bulb(s*.255,.08,.075,.148,.098,.134,gold,chalk,6)
         // Swept translucent honey-gold bee wings with amber ribs & bright leading edge.
         shaft([s*.15,.52,-.09],[s*.54,1.08,-.15],.155,glint,.032)
         shaft([s*.17,.49,-.07],[s*.45,.95,-.095],.075,'#ff9741',.016,5)
         if(full){
           tri([s*.14,.56,-.11],[s*.53,1.08,-.15],[s*.36,.64,-.18],glint,chalk,gold)
           stroke(s*.22,.64,s*.47,.97,-.12,.024,'#ff9a2e')
         }
         // Jointed bronze/gold shoulder pauldrons.
         bulb(s*.265,.58,.04,.138,.16,.15,gold,chalk,7)
         // Oversized glowing turquoise/cyan compound goggles with bold specular glints.
         oval(x,.85,.236,.156,.182,bronze,gold,10)
         oval(x,.86,.244,.128,.154,sea,mint,10)
         oval(x+.012,.845,.249,.092,.11,'#14969e','#7afff0',8)
         oval(x-.042,.918,.255,.038,.048,'#ffffff',chalk,6)
         oval(x+.035,.815,.254,.018,.022,chalk,mint,5)
         if(full){
           // Curled golden antennae with coral-amber tips.
           shaft([x,.98,.01],[x+s*.07,1.17,.07],.026,gold,.012)
           bulb(x+s*.07,1.17,.07,.044,.046,.042,red,glint,6)
           for(let i=0;i<2;i++)bulb(s*.105,.365+i*.118,.145,.115,.094,.092,'#dc5907',gold,6)
         }
       }
       // Ribbed mechanical forearm & oversized brass skeleton key held proudly forward.
       shaft([-.25,.60,.09],[-.25,.34,.225],.076,peacock)
       shaft([-.25,.34,.225],[.17,.49,.265],.108,gold,.082)
       bulb(.21,.488,.265,.162,.135,.092,bronze,glint,7)
       key(.405,.765,.27,.105)
       if(full)for(let i=0;i<3;i++){
         shaft([.155,.41+.065*i,.318],[.348,.442+.066*i,.325],.037,chalk,.032)
         shaft([.348,.442+.066*i,.325],[.396,.468+.066*i,.295],.034,gold,.025)
         panel(-.248,.385+.056*i,.298,.15,.024,glint)
       }
     }
     if(j===2){
       // 3. Spiral Reef: porcelain-white & ice-blue coral spirit with dramatic branching crown.
       turn(0,0,0,[[.04,.305,.135,blue],[.28,.168,.16,ice],[.56,.202,.165,chalk],[.80,.072,.09,blue]],8)
       bulb(0,.86,.055,.252,.228,.174,ice,'#ffffff',8)
       // Five core pierced coral-antler crown branches (+2 lower side fronds at hero scale).
       const span=full?3:2
       for(let i=-span;i<=span;i++){
         const a=i*(full?.46:.56),len=full&&Math.abs(i)===3?.31:.39
         const x=len*sin(a),y=.82+len*cos(a)
         shaft([.075*i,.86,-.015],[x,y,-.055],.065,ice,.032,5)
         bezel(x,y,.008,.066,.115,.034,ice,'#ffffff',8,-a)
         oval(x,y,.004,.034,.062,'#142d6e',peacock,6,-a)
         if(full){
           bulb(x+.115*sin(a),y+.115*cos(a),.012,.034,.044,.032,lilac,chalk,5)
           if(Math.abs(i)<=1)shaft([x,y,-.02],[x+.12*sin(a+.32),y+.13*cos(a+.32),.015],.028,chalk,.014,4)
         }
       }
       for(const s of sides){
         bulb(.165*s,.062,.052,.118,.098,.138,ice,chalk,6)
         // Large glossy obsidian alien eyes with crisp white catchlights.
         oval(s*.098,.878,.226,.068,.088,coal,'#11244d',8)
         oval(s*.098-.018,.908,.234,.02,.028,'#ffffff',chalk,5)
         oval(s*.098+.016,.845,.233,.01,.013,ice,chalk,5)
         const h=s<0?.635:.295
         shaft([s*.13,.648,0],[s*.348,h+.07,.045],.078,ice,.052)
         shaft([s*.295,h+.11,.035],[s*.395,h+.04,.072],.07,'#8445da',.116)
         shaft([s*.38,h+.04,.065],[s*.49,h-.026,.128],.054,'#ffffff',.028)
         if(full){
           // Lace cobalt gown perforations & lilac sleeve cuff trim.
           for(let i=0;i<4;i++)oval(s*(.055+i*.042),.35-i*.078,.145,.03,.042,'#132e6c',blue,6)
           bezel(s*.39,h+.045,.075,.075,.08,.024,lilac,chalk,7)
         }
       }
       // Luminous spiral heart core on chest.
       star(0,.505,.168,.175,.195,blue,12)
       oval(0,.505,.173,.098,.118,peacock,mint,10)
       oval(0,.505,.178,.044,.052,chalk,mint,6)
     }
     if(j===3){
       // 4. Zippermaw (CENTERPIECE HERO): cobalt-teal striped cyclops kaiju, 5 candy-striped horns,
       // roaring toothy crimson maw, blazing molten belly furnace & brass back zipper.
       const hide=trial?'#fca029':petrol,trim=trial?gold:red,shade=trial?bronze:peacock
       turn(0,0,0,[[.158,0,0,shade],[.29,.345,.245,shade],[.51,.395,.288,hide],[.8,.318,.208,hide],[1.072,.318,.205,hide],[1.245,.226,.184,trial?glint:'#3b98b0'],[1.285,0,0,hide]],full?12:8)
       // Sculpted horizontal body stripes at hero scale for unmistakable kaiju volume.
       if(full&&!trial){
         for(const [ry,rw,rd] of [[.36,.378,.268],[.62,.372,.26],[.74,.335,.226]]){
           turn(0,ry,0,[[0,rw,rd,peacock],[.045,rw*1.01,rd*1.01,'#104358'],[.065,rw*.98,rd*.98,hide]],12)
         }
       }
       // Five bold candy-striped horns radiating around the crown.
       for(let i=-2;i<=2;i++){
         const a=i*.665,t=r=>[r*sin(a),1.032+r*cos(a),.012]
         shaft(t(.21),t(.48),.114,trial?glint:chalk,.02)
         shaft(t(.39),t(.495),.056,trim,.016)
         if(full){
           shaft(t(.285),t(.35),.092,trim,.074)
           shaft(t(.22),t(.265),.108,trial?gold:gold,.098)
         }
       }
       for(const s of sides){
         shaft([s*.21,.36,0],[s*.34,.105,.018],.144,hide,.104)
         shaft([s*.3,.195,.024],[s*.342,.078,.034],.136,trim,.126)
         bulb(s*.342,.068,.082,.156,.096,.168,shade,hide)
         shaft([s*.208,.712,.012],[s*.418,.558+.082*s,.225],.134,shade,.092)
         shaft([s*.352,.58+.082*s,.162],[s*.42,.554+.082*s,.23],.118,trim,.114)
         bulb(s*.435,.576+.082*s,.248,.108,.112,.118,shade,hide)
         if(full)for(let i=-1;i<=1;i++){
           shaft([s*.435+.055*i,.59+.082*s+.045*cos(3*i),.316],[s*.45+.084*i,.57+.082*s+.048*cos(3*i),.415],.042,glint,.01,5)
           bulb(s*.342+.08*i,.062,.206,.042,.045,.074,gold,chalk,5)
         }
       }
       if(!trial){
         // Blazing molten sunburst furnace on the belly.
         star(0,.478,.292,.345,.268,trim,12)
         star(0,.478,.296,.278,.242,glint,12)
         oval(0,.478,.302,.166,.168,'#ed3816','#fff518',12)
         oval(-.024,.49,.31,.092,.112,'#ff9e00','#fffde0',10)
         // Giant emerald cyclops eye with spiky crimson/gold brow.
         star(0,1.086,.222,.325,.23,trim,11)
         if(full)star(0,1.086,.226,.255,.185,gold,11)
         eye(0,1.106,.232,.162,-.04,'#16b888')
         oval(0,1.108,.253,.068,.068,coal,night,8)
         oval(-.042,1.164,.262,.028,.028,'#ffffff',chalk,6)
         // Wide roaring crimson maw packed with gleaming ivory fangs & pink tongue.
         oval(0,.858,.242,.322,.168,red,wine,14)
         oval(0,.85,.254,.285,.134,night,coal,14)
         oval(.03,.788,.262,.155,.058,velvet,'#ff8a80',10)
         for(const s of sides)for(let i=0;i<4;i++){
           const x=(i-1.5)*.114,y=.852+s*(.138-x*x)
           shaft([x,y,.274],[x*.93,y-s*.074,.288],.04,'#ffffff',.011,5)
         }
       }
       if(full||trial){
         const teeth=[[.296,-.235],[.43,-.28],[.525,-.292],[.655,-.26],[.81,-.219],[1.034,-.215],[1.198,-.195]]
         teeth.slice(1).forEach(([h,z],i)=>{
           const [b,d]=teeth[i]
           shaft([0,b,d],[0,h,z],.038,bronze,.038,5,false)
           for(let k=0;k<3;k++)panel(k===1?.012:-.012,b+(h-b)*k/3,d+(z-d)*k/3-.04,.078,.022,glint)
         })
         bezel(.038,1.054,-.27,.048,.1,.022,gold,chalk,8,.32)
       }
     }
     if(j===4){
       // 5. Thumbsquish: vibrant chartreuse-lime 3-eyed eyestalk slug with violet caps & spiral tail.
       bulb(-.058,.288,0,.33,.325,.208,'#7c9808',lime,10)
       for(let i=-1;i<=1;i++){
         const x=-.066+.275*i,y=i?.775-i*.03:.985
         shaft([i*.095-.053,.41,0],[x,y,0],.068,lime,.042)
         bulb(x,y,0,.172,.175,.118,'#8c2eb0',lilac,8)
         if(full)bezel(x,y,.095,.142,.146,.032,'#a842d4',lilac,8)
         eye(x,y,.122,.124,-.22)
       }
       // Worried wide plum mouth with bright square ivory buck teeth & tongue hint.
       oval(-.059,.402,.212,.198,.112,wine,coal,10)
       oval(-.059,.352,.218,.11,.04,velvet,'#ff7ca8',8)
       panel(-.105,.458,.22,.072,.085,glint,'#ffffff',.14)
       panel(-.015,.456,.22,.07,.082,glint,'#ffffff',.06)
       for(const s of sides){
         shaft([s*.236-.06,.175,.096],[s*.062-.06,.246,.242],.068,lime,.06)
         bulb(s*.06-.06,.248,.24,.082,.072,.056,'#9eb612',lime,6)
         oval(-.058+s*.142,.108,.162,.056,.05,lilac,velvet,6)
         if(full)oval(-.058+s*.21,.44,.182,.042,.034,'#c658e8',lilac,6)
       }
       // Bold purple-and-lime curled snail tail on the right.
       const coil=t=>[.345+(.202-.02*t)*sin(t),.315-(.202-.02*t)*cos(t),-.016]
       for(let i=0;i<12;i++)shaft(coil(i*.632),coil((i+1)*.632),.066-i*.0015,i%2?'#9b3ee0':lime,.062-i*.0015,5,false)
       if(full)bulb(...coil(12*.632),.046,.046,.042,lilac,chalk,6)
     }
     if(j===5){
       // 6. Coralhammer: chunky crimson-red & bone-ivory mech-bot with diagonal visor & giant hammer arm.
       shaft([.049,.3,0],[-.024,.72,0],.168,wine,.256)
       bulb(-.068,.818,.055,.242,.21,.162,red,'#ff9762',8)
       // Bone-white brow visor shield + glowing gold cyclops optic slit + antenna.
       if(full){
         panel(-.072,.948,.228,.335,.058,chalk,'#ffffff',.19)
         shaft([.09,.96,.04],[.16,1.16,.02],.022,gold,.012)
         bulb(.16,1.16,.02,.034,.034,.034,red,glint,5)
         for(let i=0;i<3;i++)panel(.02,.52+i*.065,.22,.16,.024,coal,gold)
       }
       panel(-.09,.842,.238,.33,.098,coal,night,.19)
       panel(-.115,.851,.246,.182,.052,glint,'#ffffff',.19)
       for(const s of sides){
         const z=.089-s*.085
         shaft([s*.124,.43,0],[s*.24,.312,z],.114,red,.112)
         shaft([s*.24,.312,z],[s*.252,.084,z],.078,peacock,.058)
         shaft([s*.246,.22,z],[s*.26,.069,z],.084,red,.138)
         bulb(s*.264,.062,z+.048,.14,.092,.142,red,chalk,6)
         oval(s*.24,.308,z+.108,.09,.082,gold,red,6)
         if(full)oval(s*.24,.308,z+.116,.042,.038,coal,glint,5)
       }
       // Bone-ivory dorsal armour fins.
       for(let i=0;i<4;i++)shaft([.19,.48+i*.099,-.076],[.465-.068*i,.65+i*.142,-.077],.082,chalk,.016,5)
       shaft([.172,.645,0],[.368,.428,.085],.118,red,.082)
       shaft([.368,.43,.085],[.282,.335,.222],.112,bronze,.078)
       // Raised boxy red-and-gold pneumatic hammer arm.
       shaft([-.142,.62,0],[-.332,.668,.158],.116,red,.098)
       shaft([-.332,.612,.16],[-.362,.94,.18],.068,peacock,.058)
       shaft([-.268,1.13,.14],[-.395,.906,.226],.174,red,.168,6)
       shaft([-.382,.93,.222],[-.438,.845,.252],.182,glint,.188,6)
       oval(-.402,.882,.408,.098,.074,red,bronze,6)
       if(full){
         bezel(-.402,.882,.404,.14,.11,.024,gold,chalk,6)
         shaft([-.29,1.08,.16],[-.34,1.01,.195],.178,chalk,.176,6,false)
       }
     }
     if(j===6){
       // 7. Twinhead Keybot: gleaming brass clockwork cauldron, giant side wind-up key & twin purple heads.
       bulb(-.052,.34,0,.325,.234,.222,bronze,gold,10)
       shaft([-.052,.342,0],[-.052,.402,0],.332,glint,.32,10,false)
       if(full){
         // Stepped brass rim & riveted waist band.
         turn(-.052,.505,0,[[0,.24,.18,bronze],[.04,.26,.195,gold],[.065,.22,.17,glint]],10)
         for(let i=-2;i<=2;i++)oval(-.052+i*.11,.372,.232-Math.abs(i)*.024,.018,.018,chalk,gold,5)
       }
       for(let i=-1;i<=1;i++)shaft([-.052+i*.155,.27,0],[-.052+i*.265,.006,i?0:.13],.068,gold,.036)
       for(const s of sides){
         const x=-.052+s*.212,y=.825+s*.068
         shaft([-.052+s*.048,.49,0],[x,y,0],.065,lilac,.042)
         if(full)turn(-.052+s*.065,.545,0,[[0,.09,.08,lilac],[.045,.075,.07,'#9d52c4']],7)
         bulb(x,y,0,.216,.212,.15,'#9848c4','#f8c2ff',9)
         // Enlarged expressive twin eyes + wide toothy grin on both lavender heads.
         for(const k of sides)eye(x+.068*k+.018*s,y+.064,.154,.054,s*.2)
         oval(x+s*.022,y-.052,.154,.145,.068,coal,wine,8,.16*s)
         for(let i=-1;i<=1;i++)panel(x+.064*i+s*.02,y-.025+.01*i*s,.162,.038,.045,glint,'#ffffff')
       }
       // Front keyhole-eye medallion on the brass cauldron belly.
       oval(-.052,.36,.234,.112,.092,coal,peacock,10)
       bezel(-.052,.36,.238,.112,.092,.022,gold,glint,10)
       key(-.052,.38,.246,.052)
       // Oversized gleaming brass wind-up butterfly key on the right flank.
       shaft([.21,.335,0],[.445,.335,.03],.044,gold,.042)
       for(let i=0;i<2;i++)bezel(.448,.235+i*.198,.07,.105,.11,.034,gold,glint,10)
     }
   }

   // Architectural dark plum-velvet gallery arch-wall & overhanging brass cove behind the 7 lunettes.
   // Sits cleanly at north=55.555 (in front of shelve() rear discs at 55.565, behind the lunette bowls).
   at(10.5,8.28,55.555)
   {
     const wallL=-4.36,wallR=4.36,hSide=1.86,hMid=2.12
     // Main stepped gallery backing wall with warm overhead cove gradient.
     quad([wallL,-.08,0],[-1.05,-.08,0],[-.92,hSide,0],[wallL+.18,hSide,0],night,plum,mix(plum,wine,.5),plum)
     quad([1.05,-.08,0],[wallR,-.08,0],[wallR-.18,hSide,0],[.92,hSide,0],plum,night,plum,mix(plum,wine,.5))
     quad([-1.05,-.08,0],[1.05,-.08,0],[.92,hMid,0],[-.92,hMid,0],plum,plum,wine,wine)
     // Side architectural wing cheeks & depth return (north=55.555..55.66).
     for(const s of sides){
       const xb=s*4.36,xt=s*4.18
       quad([xb,-.08,0],[xt,hSide,0],[xt,hSide,-.12],[xb,-.08,-.12],wine,plum,night,night)
       quad([xb,-.08,.06],[xt,hSide,.06],[xt,hSide,0],[xb,-.08,0],bronze,gold,wine,plum)
       // Sloped gold cheek trim edge.
       shaft([xb,-.08,.07],[xt,hSide,.07],.032,gold,.028,6)
     }
     // Warm overhanging gallery cornice cove along the top of the arch wall.
     for(const [x0,x1,y0,y1] of [[wallL+.18,-.92,hSide,hSide],[-.92,.92,hMid,hMid],[.92,wallR-.18,hSide,hSide]]){
       quad([x0,y0,0],[x1,y1,0],[x1,y1+.09,.15],[x0,y0+.09,.15],wine,wine,gold,gold)
       quad([x0,y0+.09,.15],[x1,y1+.09,.15],[x1,y1+.14,.16],[x0,y0+.14,.16],bronze,bronze,glint,glint)
       quad([x0,y0+.01,.02],[x1,y1+.01,.02],[x1,y1+.07,.13],[x0,y0+.07,.13],plum,plum,mix(gold,wine,.35),mix(gold,wine,.35))
     }
     // Dark fluted inter-bay pilasters dividing the 7 lunettes.
     for(let i=0;i<6;i++){
       const px=-3.0+i*1.2,ph=i===2||i===3?1.98:1.82
       panel(px,ph/2,.015,.08,ph,night,plum)
       panel(px,ph/2,.024,.024,ph-.08,bronze,gold)
     }
   }

   // Continuous luxury upper showcase gallery rail & deck supporting the 7 hero pedestals (y=8.12..8.28).
   at(10.5,8.28,54.88)
   {
     const hw=4.38
     // Top showcase deck with dark rear shading & warm front gold lip.
     quad([-hw,0,0],[hw,0,0],[hw,0,-.68],[-hw,0,-.68],plum,plum,night,night)
     // Front beveled brass cornice, mint-cyan luminous accent groove & plum fascia.
     panel(0,-.016,.012,hw*2,.034,gold,glint)
     panel(0,-.048,.006,hw*2,.028,mint,chalk)
     panel(0,-.102,.004,hw*2,.088,night,wine)
     panel(0,-.152,.01,hw*2,.026,bronze,gold)
     // Brass rivet studs evenly spaced along the upper showcase fascia.
     for(let i=-6;i<=6;i++)oval(i*.68,-.102,.012,.026,.026,bronze,glint,6)
   }

   // The 7 collector lunette arches, deep jewel-box coves, lit brass/velvet pedestal risers,
   // 7 hero collector figures & overhead fan-vault museum spotlights.
   for(let j=0;j<7;j++){
     const s=j-3,x=10.5+s*1.2,hero=!s,c=halos[j],w=hero?.69:.575,h=hero?.995:.825
     const zFwd=hero?.055:0 // Hero centerpiece arch steps proudly proud of flanking bays.
     at(x,8.28,55.51-zFwd)
     const cy=h+.018
     // Deep multi-stepped brass/gold vault moulding + recessed scalloped jewel-box alcove.
     const nRim=24
     const outer=ring(nRim,t=>[w*1.03*cos(t),cy+h*1.02*sin(t),.095])
     const crown=ring(nRim,t=>[w*.97*cos(t),cy+h*.97*sin(t),.138])
     const groove=ring(nRim,t=>[w*.905*cos(t),cy+h*.905*sin(t),.075])
     const fillet=ring(nRim,t=>[w*.865*cos(t),cy+h*.865*sin(t),.092])
     const cove1=ring(nRim,t=>[w*.76*cos(t),cy+h*.76*sin(t),.012])
     const cove2=ring(nRim,t=>[w*.52*cos(t),cy+h*.52*sin(t),-.022])
     const deepShadow=mix(c,night,.78),midShadow=mix(c,night,.42),brightCore=mix(c,chalk,.58)
     each(outer,(a,b,i)=>{
       const k=(i+1)%nRim,ang=i*tau/nRim
       const backA=[a[0],a[1],-.048-zFwd],backB=[b[0],b[1],-.048-zFwd]
       const spec=.72+.28*sin(ang+1.1)
       // Outer dark bronze casing wall back to the gallery wall.
       quad(a,b,backB,backA,bronze,bronze,night,night)
       // Bold convex stepped outer brushed-gold vault moulding.
       quad(a,b,crown[k],crown[i],bronze,bronze,gold,glint,spec)
       // Dark recessed moulding shadow groove between outer and inner brass steps.
       quad(crown[i],crown[k],groove[k],groove[i],gold,bronze,night,night)
       // Inner champagne-gold stepped fillet rim.
       quad(groove[i],groove[k],fillet[k],fillet[i],bronze,bronze,glint,gold,.76+.24*cos(ang*2))
       // Deep concave jewel-box cove with warm overhead museum spotlight gradation & scalloped pleat ribs.
       const topSpot=Math.max(0,sin(ang))*.48
       const pleat=.82+.18*cos(i*4)
       const rimCol=topSpot>.25?mix(midShadow,gold,topSpot*.65):deepShadow
       const midCol=topSpot>.2?mix(c,glint,topSpot*.75):c
       const inCol=mix(c,chalk,.24+topSpot*.55)
       quad(fillet[i],fillet[k],cove1[k],cove1[i],rimCol,rimCol,midCol,midCol,pleat)
       quad(cove1[i],cove1[k],cove2[k],cove2[i],midCol,midCol,inCol,inCol,.86+.14*cos(i*4))
       tri([0,cy+.08*h,-.034],cove2[i],cove2[k],brightCore,inCol,inCol)
     })
     // Pass-3 painted sunburst rays inside each cove, so every medallion carries its own colour and depth.
     {
       const rr=ring(28,t=>[w*.5*cos(t),cy+h*.5*sin(t),-.014])
       each(rr,(a,b,i)=>{if(i%2===0)tri([0,cy+.04*h,-.014],a,b,mix(c,chalk,.5),mix(c,gold,.2),mix(c,gold,.2))
         else tri([0,cy+.04*h,-.014],a,b,mix(c,night,.45),mix(c,night,.2),mix(c,night,.2))})
     }
     // Decorative gold keystone crown finial at the apex of each lunette arch.
     oval(0,cy+h*.97,.148,.075,.058,gold,glint,8)
     oval(0,cy+h*.97,.154,.032,.028,c,chalk,6)

     // Lit museum pedestal riser: painted deck shadow + dark bronze plinth + warm edge-glow groove
     // + fluted velvet/brass drum + beveled gold top ring + dark contact shadow pool under figure feet.
     at(x,8.28,55.51)
     const rad=hero?.635:.50
     // Painted contact shadow directly on the upper showcase deck under the pedestal.
     discXZ(0,.003,.264,rad*1.12,.325,umbra,night,14)
     turn(0,0,.264,[
       [0,rad*1.03,.29,night],
       [.014,rad*1.02,.288,bronze],
       [.03,rad*.97,.272,glint],       // Warm recessed uplight groove
       [.046,rad*.99,.278,gold],
       [.088,rad*.93,.258,velvet],
       [.106,rad*.97,.272,gold],
       [.116,rad*.95,.264,glint],
       [.119,rad*.86,.238,velvet],
       [.121,0,0,wine]
     ],14)
     // Crisp vertical gold pilaster ribs & jewel rivets around the front velvet drum.
     for(let k=-3;k<=3;k++){
       const u=k*.26,ang=u*1.15
       const rx=rad*.94*sin(ang),rz=.264+.262*cos(ang)
       panel(rx,.068,rz+.004,.022,.056,bronze,glint)
       oval(rx,.068,rz+.009,.015,.017,gold,chalk,5)
     }
     // Painted dark contact shadow pool on top of the velvet turntable pad under the figure's feet.
     const lift=j===4?.218:0
     if(lift){
       turn(-.061,.119,.278,[
         [0,.37,.23,bronze],
         [.022,.36,.224,glint],
         [.04,.372,.232,gold],
         [.172,.318,.208,wine],
         [.198,.356,.222,gold],
         [.212,.345,.216,glint],
         [lift,0,0,velvet]
       ],12)
       for(let k=-2;k<=2;k++)panel(-.061+k*.11,.22,.496-Math.abs(k)*.015,.02,.09,bronze,gold)
       discXZ(-.061,.121+lift,.278,.24,.15,umbra,night,12)
     }else{
       discXZ(0,.124,.264,rad*.62,.18,umbra,night,12)
     }

     // Hero collector character mould.
     at(x-(lift?.066:0),8.399+lift,55.164,hero?1.105:[1.008,1.058,.995,1,1.04,.99,1.072][j],-s*.104+(hero?.081:-.105))
     figure(j,true)
     // Pass-3 silhouette crests: each collector gets one oversized, unmistakable alien appendage that breaks
     // the lunette outline (all flat low-poly shapes, no new materials).
     {
       const spoke=(cx,cy2,r,n,pa,pb,z)=>each(ring(2*n,(t,i)=>[cx+r*cos(t),cy2+r*1.12*sin(t),z]),(a,b,i)=>{if(i%2===0)tri([cx,cy2,z],a,b,pa,pb,pb)})
       if(j===0){
         // Orbiting chalk-star halo and two raw slate shoulder crystals.
         spoke(0,.74,.78,9,'#1e2a3c','#415568',-.3)
         for(let i=0;i<9;i++){const t=i*tau/9+.3;star(.66*cos(t),.74+.74*sin(t),-.27,.07,.07,[mint,'#ff6ac1',lime,gold,chalk][i%5],4)}
         for(const s of sides){shaft([s*.3,.66,-.01],[s*.58,1.12+.05*s,-.04],.085,'#4f667d',.01,5);bulb(s*.58,1.12+.05*s,-.04,.04,.05,.04,s<0?mint:'#ff6ac1',chalk,5)}
       }
       if(j===1){
         // Huge toothed brass clock-cog wings fanned behind the shoulders with a turquoise jewel hub.
         star(0,.68,-.3,.74,.74,bronze,12)
         star(0,.68,-.28,.6,.6,gold,12)
         bezel(0,.68,-.27,.36,.36,.03,glint,chalk,12)
         oval(0,.68,-.26,.24,.24,sea,mint,10)
         for(let i=0;i<6;i++){const t=i*tau/6;shaft([0,.68,-.25],[.34*cos(t),.68+.34*sin(t),-.25],.026,bronze,.02,4,false)}
       }
       if(j===2){
         // Large pierced ice-lace ring halo with lilac gem sockets.
         bezel(0,.9,-.16,.56,.56,.045,ice,'#ffffff',16)
         for(let i=0;i<10;i++){const t=i*tau/10;oval(.43*cos(t),.9+.43*sin(t),-.12,.05,.06,i%2?lilac:'#142d6e',i%2?chalk:peacock,5,t)}
         spoke(0,.9,.38,8,'#a9d8ff','#ffffff',-.19)
       }
       if(j===3){
         // Flaming fin-ears and a gold-and-crimson sunburst behind the star of the vault.
         spoke(0,.8,.98,14,red,gold,-.38)
         spoke(0,.8,.7,14,gold,glint,-.36)
         for(const s of sides){shaft([s*.24,1.16,0],[s*.58,1.46,-.02],.09,red,.012,5);shaft([s*.28,1.2,.01],[s*.46,1.38,-.01],.05,gold,.01,4)}
       }
       if(j===4){
         // Fan of five violet-and-pink frill petals around the eyestalks.
         for(let i=-2;i<=2;i++){const a=i*.5;oval(-.06+.4*sin(a),.78+.42*cos(a),-.09,.1,.26,i%2?'#9b3ee0':'#e04fb0',i%2?lilac:'#ff9ad8',6,-a)}
         for(let i=0;i<3;i++)bulb(.34+i*.1,.2+i*.13,.02,.05,.05,.05,lilac,chalk,5)
       }
       if(j===5){
         // Tall red beacon lamp with a three-ring brass cage and a half-cog backplate.
         shaft([-.07,.96,0],[-.07,1.15,0],.055,coal,.05)
         bulb(-.07,1.28,0,.115,.14,.115,red,'#ffd6a0',7)
         for(let i=0;i<3;i++)turn(-.07,1.18+i*.06,0,[[0,.12-.01*i,.12-.01*i,gold],[.014,.12-.01*i,.12-.01*i,glint]],7)
         star(0,.7,-.34,.62,.62,'#7a2332',10)
         star(0,.7,-.32,.46,.46,chalk,10)
       }
       if(j===6){
         // Spring-coil chimney sprouting from the cauldron with a star-tipped signal rod.
         for(let i=0;i<10;i++){const t=i*.95;shaft([-.05+.14*sin(t),.9+i*.075,.02+.1*cos(t)],[-.05+.14*sin(t+.95),.9+(i+1)*.075,.02+.1*cos(t+.95)],.032,i%2?gold:mint,.03,4,false)}
         bulb(-.05,1.72,.02,.07,.09,.07,mint,chalk,6)
         star(-.05,1.84,.02,.12,.12,glint,5)
         star(0,.7,-.32,.58,.58,'#5a2a8a',9)
         star(0,.7,-.3,.45,.45,lilac,9)
       }
     }
     if(hero){
       // Glowing amber honey trial casting beside Zippermaw on a grounded lit mini brass pedestal.
       at(x+.48,8.28,54.993)
       discXZ(0,.003,0,.19,.19,umbra,night,10)
       turn(0,0,0,[[0,.16,.16,bronze],[.03,.155,.155,glint],[.06,.145,.145,velvet],[.118,.158,.158,gold],[.136,.14,.14,glint],[.14,0,0,chalk]],10)
       at(x+.48,8.42,54.993,.308,2.83)
       figure(3,false,true)
     }

     // Brass fan-vault overhead conduit pipes & flared museum spotlight hoods.
     at(10.5,0,52.5)
     const X=x-10.5,Y=hero?10.304:9.948
     const path=[[0,10.294,0],[.67*X,10.427,-1.41],[.947*X,10.443,-2.094],[X,10.414,-2.331],[X,Y+.113,-2.407],[X,Y,-2.407]]
     for(let i=1;i<path.length;i++){
       const p=path[i-1],q=path[i]
       shaft(p,q,.076,gold,.076,8,false)
       if(i===2||i===4){
         const band=t=>p.map((a,k)=>a+(q[k]-a)*t)
         shaft(band(.16),band(.58),.098,bronze,.098,8,false)
         shaft(band(.21),band(.53),.106,c,.106,8,false)
         shaft(band(.49),band(.58),.109,glint,.109,8,false)
       }
     }
     // Flared museum spotlight shade with colored enamel collar, bright inner reflector & glowing dome.
     turn(X,Y,-2.407,[
       [.088,.115,.115,bronze],
       [.045,.124,.124,c],
       [.014,.105,.105,glint],
       [-.035,.155,.155,bronze],
       [-.085,.192,.192,gold],
       [-.102,.186,.186,glint],
       [-.108,0,0,'#ffffff']
     ],10)
     bulb(X,Y-.112,-2.407,.108,.048,.102,glint,'#ffffff',7)

     // Soft additive museum spotlight cone pouring down from the hood onto the lunette & hero figure.
     const coneTopY=Y-.115,coneBotY=8.36,coneTopR=.13,coneBotR=hero?.78:.62
     const coneTopZ=-2.41,coneBotZ=-2.78
     const spotTint=mix(glint,c,.28)
     const cTop=ring(10,t=>[X+coneTopR*cos(t),coneTopY,coneTopZ+coneTopR*.8*sin(t)])
     const cBot=ring(10,t=>[X+coneBotR*cos(t),coneBotY,coneBotZ+coneBotR*.55*sin(t)])
     each(cTop,(a,b,i)=>{
       const k=(i+1)%10
       glQuad(a,b,cBot[k],cBot[i],spotTint,spotTint,'#000000','#000000',hero?.12:.09)
     })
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
   // Soft warm chandelier underside glow aura.
   {
     const hubRing=ring(14,t=>[1.15*cos(t),10.05,1.15*sin(t)])
     each(hubRing,(a,b)=>glTri([0,9.92,0],a,b,glint,'#000000','#000000',.26))
   }
   // Angled, gold-edged fascia. Stroke lettering gives the crest room in the centre.
   at(10.5,10.34,51.228,1,-.245)
   const edge=(t,h,z)=>[t*1.769,h+.144*(1-t*t),z-.308*t*t+h*.39]
   for(let i=-6;i<6;i++){
     const a=i/6,b=(i+1)/6
     for(const [bottom,top,c,d] of [[-.328,-.25,bronze,glint],[-.25,.208,night,peacock],[.208,.26,gold,glint]])
       quad(edge(a,bottom,0),edge(b,bottom,0),edge(b,top,0),edge(a,top,0),c,c,d,d)
     quad(edge(a,-.328,0),edge(b,-.328,0),edge(b,-.328,-.18),edge(a,-.328,-.18),gold,bronze,peacock,peacock)
     quad(edge(a,.26,-.18),edge(b,.26,-.18),edge(b,-.328,-.18),edge(a,-.328,-.18),peacock,peacock,sea,sea)
   }
   const letters={F:['602','34'],I:['02','17','68'],G:['20685','54'],U:['0682'],R:['60253','48'],E:['2068','34'],V:['072'],A:['618','35'],L:['068'],T:['02','17']}
   for(const [word,start] of [['FIGURE',-1.576],['VAULT',.351]])[...word].forEach((letter,i)=>{
     const point=n=>edge((start+i*(start<0?.238:.27)+(n%3-1)*.079)/1.769,.122-Math.floor(n/3)*.157,.04)
     for(const path of letters[letter])for(let k=1;k<path.length;k++)
       shaft(point(+path[k-1]),point(+path[k]),.03,chalk,.03,5)
   })
   bulb(0,.116,.054,.215,.245,.106,bronze,glint,9)
   panel(0,-.078,.122,.118,.24,gold,glint)
   oval(0,.109,.167,.176,.126,coal,wine,12)
   eye(0,.113,.18,.104)

   // The island is a second fixture, three metres closer to the low camera.
   // Stock addresses, shelf pitch and pick direction come strictly from the L6/I manifest (30 packs).
   const {b:[ix,iz,iw,id]}=D.items.find(item=>item.tag==='L6/I')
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
     const depth=window?.124:.087
     for(const s of sides){
       const a=s*w
       quad([a,.01,-f.d],[a,.01,-depth],[a,.477,-depth],[a,.477,-f.d],night,dark,c,dark)
       tri([a,.164,-depth],[a,.322,-depth],[a,.411,-f.d],gold,glint,c)
       // Crisp dark bay divider contact shadows flanking each pack.
       panel(s*(w+.009),.24,-.006,.016,.47,coal,umbra)
     }
     quad([-w,.477,-depth],[w,.477,-depth],[w,.477,-f.d],[-w,.477,-f.d],c,c,dark,dark)
     panel(0,.242,-f.d,w*2,.469,dark,c)
     panel(0,.241,-depth,w*2,.469,dark,window?mix(c,chalk,.48):c)
     // Recessed velvet plinth riser with dark bottom contact shadow & beveled gold front trim lip.
     panel(0,.008,-.002,w*2+.01,.018,coal,umbra)
     panel(0,.046,-.001,w*2,.072,night,velvet)
     panel(0,.082,.003,w*2,.014,bronze,glint)
     quad([-w,.084,-.001],[w,.084,-.001],[w,.084,-depth],[-w,.084,-depth],velvet,red,velvet,wine)
     // Crisp brass corner standoff pins anchoring each display bay.
     for(const s of sides)oval(s*(w-.018),.044,.005,.011,.011,gold,glint,5)
     oval(0,.26,-depth+.003,.156,.196,window?dark:night,c,12)
     if(window){
       // Painted dark contact shadow pool on the crimson velvet deck beneath the loose figure/hand.
       discXZ(0,.086,-.054,w*.68,.052,umbra,night,10)
       // Crisp 3D beveled blister/clamshell bay frame & top inner warm cove light splash.
       quad([-w,.475,-depth],[w,.475,-depth],[w,.475,.006],[-w,.475,.006],glint,glint,gold,bronze)
       for(const s of sides){
         quad([s*w,.085,-depth],[s*w,.472,-depth],[s*w,.472,.006],[s*w,.085,.006],night,dark,mix(c,chalk,.3),bronze)
         // Clear acrylic shell edge bevel glints, leaving an unobstructed view of the mini sculpt.
         quad([s*w,.118,-depth],[s*w,.428,-depth],[s*.152,.386,.01],[s*.152,.086,.01],dark,ice,'#fff3e6',c)
         stroke(s*.15,.394,s*.112,.434,.014,.016,chalk)
       }
       // Curved acrylic blister top arch glint.
       stroke(-.112,.434,.112,.434,.014,.012,ice)
       if(top)bezel(0,.488,-depth,.058,.043,.019,bronze,glint,8)
     }else{
       // Crisp beveled collector-box frame & embossed standoff drop-shadow for printed card packs.
       for(const s of sides){
         panel(s*(w-.012),.28,-depth+.006,.02,.39,bronze,gold)
         tri([s*w,.465,-depth+.01],[s*w,.332,-depth+.01],[s*.058,.452,-depth+.01],gold,glint,c)
         star(.13*s,.17,-depth+.012,.038,.044,glint,4)
       }
       panel(0,.468,-depth+.008,w*2,.022,gold,glint)
       // Embossed die-cut medallion standoff shadow behind character portrait.
       oval(.01,.236,-depth+.008,.168,.205,coal,umbra,10)
     }
     if(top&&col===7){
       // Articulated collector hand on the center sample station, directly under the ruby handwheel.
       at(x,y,iz+.052)
       turn(0,.082,0,[[0,.168,.092,bronze],[.036,.16,.09,gold],[.045,0,0,peacock]],10)
       shaft([-.037,.112,0],[0,.23,.009],.065,peacock,.052)
       bulb(0,.254,.012,.112,.088,.052,gold,chalk)
       for(let i=-1;i<3;i++){
         shaft([i*.048-.024,.258,.02],[i*.047-.021,.372+.016*cos(i*2),.025],.026,glint,.026)
         shaft([i*.047-.021,.372+.016*cos(i*2),.025],[i*.047-.029,.326,.068],.026,gold,.02)
       }
       shaft([-.09,.232,.038],[-.044,.295,.084],.031,chalk)
     }else if(window){
       const trial=col===7
       const size=[.273,.274,.276,.229,.292,.259,.286][j]
       at(x,y+.082,iz+.048,size,trial?Math.PI:Math.sin(col*2)*.176)
       figure(j,false,trial)
     }else{
       // Die-cut box art with oversize character portraits. The bottom editions
       // reverse the colour blocks and keep crisp eye/key registration marks.
       const main=['#304454',gold,ice,petrol,lime,red,lilac][j]
       at(x,y+.244,iz+depth-.021,1,0)
       star(0,0,0,.165,.204,top?gold:mix(c,chalk,.37),9)
       if(j===0){
         tri([-.127,-.102,.008],[.127,-.102,.008],[0,.162,.008],coal,petrol,night)
         eye(-.032,.026,.016,.03)
         eye(.03,.026,.016,.019)
         for(let i=0;i<4;i++)stroke(-.063+i*.032,-.036-.042*(i%2),-.031+i*.032,-.078+.042*(i%2),.027,.012,chalk)
         panel(.014,.136,.016,.03,.072,chalk,chalk,-.31)
       }else if(j===3){
         star(0,.033,.008,.145,.154,red,7)
         oval(0,.011,.013,.118,.126,peacock,petrol)
         eye(0,.061,.022,.066,0,'#16b888')
         oval(0,-.05,.022,.09,.045,red,coal)
         for(let i=-1;i<2;i++)panel(.041*i,-.029,.025,.018,.027,chalk)
       }else if(j===4){
         oval(0,-.061,.007,.11,.085,'#869e04',lime)
         for(let i=-1;i<2;i++){
           stroke(.04*i,-.061,i*.086,i?.06:.115,.011,.025,lime)
           eye(i*.086,i?.06:.115,.026,.041)
         }
         oval(0,-.056,.025,.058,.032,wine,coal)
         panel(-.006,-.046,.031,.03,.024,chalk)
       }else{
         if(j===2)star(0,.064,.009,.144,.112,ice,9)
         oval(0,-.046,.011,.112,.082,bronze,j===6?gold:main)
         if(j===6){
           for(const s of sides){
             oval(s*.067,.063+.016*s,.017,.065,.07,'#7e54c2',lilac)
             eye(.067*s,.071+.016*s,.023,.036,s*.22)
           }
         }else{
           oval(0,.037,.018,.114,.092,main,chalk)
           if(j===5){
             panel(0,.057,.024,.21,.048,coal,night,.173)
             panel(-.01,.061,.03,.132,.015,glint,chalk,.173)
             panel(-.094,-.017,.031,.074,.132,red,gold,-.543)
           }else for(const s of sides){
             oval(s*.055,.033,.027,j===1?.053:.028,.058,j===1?sea:peacock,j===1?mint:night)
             oval(s*.055-.009,.053,.032,.013,.016,chalk,chalk,5)
           }
         }
       }
     }
   }

   // Continuous piped showcase rails with luminous mint under-trim, scalloped brass key medallions
   // & ivory-and-gold collector edition plaques centred on each character pair.
   at(ix+iw/2,iy,iz)
   for(const y of [.325,.925,1.62]){
     // Under-rail drop shadow reveal for crisp tier separation.
     panel(0,y-.056,.004,iw,.026,coal,umbra)
     panel(0,y,.009,iw,.096,night,wine)
     panel(0,y+.032,.014,iw,.018,mint,chalk)
     panel(0,y-.032,.016,iw,.022,bronze,glint)
     for(let i=-3;i<=3;i++){
       const x=i*.823
       tri([x-.364,y-.025,.018],[x+.363,y-.025,.018],[x,y-.124,.018],bronze,gold,glint)
       oval(x,y-.038,.02,.086,.082,gold,glint,8)
       oval(x,y-.038,.024,.065,.062,peacock,night,8)
       key(x,y-.024,.03,.022)
       // Beveled brass-and-ivory edition number plaque on the middle & lower rails (flanking the key).
       if(y<1.2&&i!==0){
         const px=x+.245
         panel(px,y-.036,.022,.265,.072,bronze,gold)
         panel(px,y-.036,.026,.232,.05,chalk,'#ffffff')
         // Crisp ink edition bar-glyphs reading cleanly from the approach view.
         for(let b=-1;b<=1;b++)panel(px+b*.058,y-.036,.029,.026,.028,coal,night)
       }
     }
   }
   // Grounded dark plum toe-kick plinth & beveled gold base shoe on the island front.
   panel(0,.156,.006,iw,.205,coal,wine)
   panel(0,.028,.012,iw+.04,.044,bronze,gold)
   // Sculpted brass-rimmed sloped end-cheek flanks on left & right of the island cabinet.
   for(const s of sides){
     for(const h of [.212,.925,1.6])panel(s*2.968,h,.033,.086,.204,bronze,glint)
     const ex=s*(iw/2+.014)
     quad([ex,.01,.02],[ex,1.66,.02],[ex,1.66,-id],[ex,.01,-id],night,wine,plum,night)
     quad([ex+s*.018,.01,.026],[ex+s*.018,1.66,.026],[ex,1.66,.026],[ex,.01,.026],gold,glint,bronze,bronze)
     for(let r=0;r<5;r++){
       oval(ex+s*.009,.24+r*.32,.031,.015,.015,bronze,glint,6)
       bulb(ex+s*.005,.24+r*.32,-.18,.012,.018,.018,bronze,glint,5)
     }
   }

   // Keep the original glyph on the reverse of the ratchet. The ruby vault handwheel follows
   // its centre, set back from the front lip where it cannot obscure the hero.
   at(10.5,iy+1.97,52)
   shaft([0,-.263,0],[0,-.233,.338],.072,bronze,.072)
   oval(0,0,.052,.298,.298,umbra,night,20)
   oval(0,0,.058,.282,.282,bronze,gold,20)
   bezel(0,0,.066,.282,.282,.044,gold,glint,20)
   oval(0,0,.078,.216,.216,night,wine,20)
   bezel(0,0,.114,.215,.215,.04,red,'#ff9190',18)
   for(let i=0;i<16;i++){
     const a=tau*i/16
     panel(.252*cos(a),.252*sin(a),.082,.034,.014,bronze,glint,a)
     if(i%4===0)stroke(0,0,.192*cos(a),.192*sin(a),.126,.038,red)
   }
   oval(0,0,.136,.086,.086,gold,glint,10)
   oval(0,.014,.143,.026,.026,night)
   panel(0,-.013,.144,.026,.05,night)

   // The key rack is carried on the end return of the rear case, out of the aisle.
   at(14.526,7.628,55.036,1,-.332)
   panel(0,0,0,.325,1.22,night,wine)
   for(const s of sides)panel(s*.166,0,.01,.028,1.26,bronze,glint)
   for(let i=0;i<4;i++)for(const s of sides)key(s*.072,.487-i*.272,.033,.052)

   // Painted multi-tier floor shadows grounding EVERY showcase in L6 (island, rear vault wall & east case)
   // plus warm dappled gallery floor light pools echoing the vault skylights.
   at(0,0,0)
   for(const item of D.items){
     if(item.p!=='L6')continue
     const [bx,bz,bw,bd]=item.b
     // Tight dark contact umbra directly around each showcase kick plinth (baked into main opaque mesh).
     const uPad=.11
     quad([bx-uPad,iy+.003,-(bz-uPad)],[bx+bw+uPad,iy+.003,-(bz-uPad)],[bx+bw+uPad,iy+.003,-(bz+bd+uPad)],[bx-uPad,iy+.003,-(bz+bd+uPad)],umbra,umbra,night,night)
     // Two-step soft translucent plum penumbra skirt (inner mid-shadow + wider outer ambient falloff).
     const mPad=.26,oPad=.50
     floorQuad(shPos,bx-mPad,bx+bw+mPad,bz-mPad,bz+bd+mPad,iy+.0045)
     floorQuad(shPos,bx-oPad,bx+bw+oPad,bz-oPad,bz+bd+oPad,iy+.004)
   }
   // Warm dappled golden skylight floor pools along the Figure Vault approach & gallery aisle.
   for(const [px,pz,rw,rd] of [
     [8.2,50.3,.68,.46],[10.4,50.1,.85,.52],[12.7,50.4,.72,.48],
     [6.4,52.8,.62,.48],[14.1,52.9,.64,.50],
     [8.4,53.9,.76,.46],[10.5,53.8,.95,.54],[12.6,53.9,.76,.46]
   ]){
     const pr=ring(8,t=>[px+rw*cos(t),iy+.007,-(pz+rd*sin(t))])
     each(pr,(a,b)=>glTri([px,iy+.007,-pz],a,b,gold,'#000000','#000000',.16))
   }

   const g=new THREE.BufferGeometry()
   g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3))
   const vault=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}))
   vault.name='Figure Vault · the seven moulds'
   group('details1').add(vault)

   const shGeo=new THREE.BufferGeometry()
   shGeo.setAttribute('position',new THREE.Float32BufferAttribute(shPos,3))
   const vaultShadow=new THREE.Mesh(shGeo,new THREE.MeshBasicMaterial({color:'#1d0d2c',transparent:true,opacity:.24,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}))
   vaultShadow.name='Figure Vault · showcase floor shadows'
   group('details1').add(vaultShadow)

   const glGeo=new THREE.BufferGeometry()
   glGeo.setAttribute('position',new THREE.Float32BufferAttribute(glPos,3))
   glGeo.setAttribute('color',new THREE.Float32BufferAttribute(glRgb,3))
   const vaultGlow=new THREE.Mesh(glGeo,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}))
   vaultGlow.name='Figure Vault · museum spotlights and floor caustics'
   group('details1').add(vaultGlow)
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
