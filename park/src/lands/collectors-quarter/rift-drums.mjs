// Rift Echo Drums: three leaf-skin drums split from one stone.
import {cos,sin} from '../../core/scene-context.mjs'
export function buildRiftDrums(kit){
 const {sign,beam,frame,Y1,tau,LIME,AMETH,COB,plate,spiralShell,pt,face,join,wire,gold,silver,PI}=kit
 // RIFT ECHO DRUMS (Studio #67, rebuilt): three inset drums split from one stone. Leaf-membrane skins with lime ripples, an amethyst rim on the
 // centre drum, the wordmark carved into the split stone behind with lime light in the crack. No chrome, no script, nothing like the old lettering.
 // Station at (-10.5, 65.0), facing south. Plinth 1.8 x 0.8 m, x -11.4..-9.6, z 64.6..65.4, top y 6.58. West of the east run L2/E (x -8.2): 1.4 m aisle.
 // Drums tilt back 30 degrees so the skins face a cart at 1.03 m. Centre drum 0.56 m across (1.6x), flanks 0.40 m.
 // =====================================================================================================
 {
  const f=frame(-10.5,Y1,65.0,-PI/2)
  const STONE='#dcd4c6',DSTONE='#9d9491',SLAB='#c4bdd4'
  // Stepped architectural plinth with recessed dark-plum kick and chamfered cream counter lip
  f.part('box',0,.045,0,1.88,.09,.88,'#4e3e58')
  f.part('box',0,.11,0,1.84,.06,.84,DSTONE)
  f.part('box',0,.32,0,1.8,.48,.8,STONE)
  for(const s of [-1,1])f.part('box',s*.86,.32,.39,.1,.48,.05,'#ede6d9')
  f.part('box',0,.545,0,1.76,.024,.76,'#62526d')
  f.part('box',0,.572,0,1.84,.036,.84,'#f3ede1')
  f.part('box',0,.415,.402,1.62,.024,.008,LIME,0,0,true)
  sign('Echo Drums',...f.at(0,.24,.402),1.1,.16,STONE,f.ry,'#3a2f48')
  // the split stone behind: two faceted chamfered slabs leaning apart, a zigzag of lime light in the crack, one word cut across both halves
  for(const s of [-1,1]){
   f.part('box',s*.46,1.3,-.37,.84,1.44,.12,SLAB,-s*.045)
   f.part('box',s*.86,1.28,-.37,.08,1.24,.15,'#d9d2e6',-s*.045)
   f.part('stone',s*.49,2,-.37,.41,s<0?.21:.12,.06,SLAB)
   // Sculpted chamfered rock shoulder & angled crown bevel in baked mesh
   const ou=s*.89,inU=s*.09
   face(pt(f.at(ou,.62,-.31),'#dfd8ec'),pt(f.at(ou*.95,1.86,-.31),'#ede8f6'),pt(f.at(ou*1.04,1.76,-.43),'#7d7392'),pt(f.at(ou*1.04,.62,-.43),'#6a607e'))
   face(pt(f.at(ou*.95,1.86,-.31),'#ede8f6'),pt(f.at(s*.48,2.14,-.31),'#f4f0fa'),pt(f.at(s*.48,2.14,-.43),'#8d82a4'),pt(f.at(ou*1.04,1.76,-.43),'#7d7392'))
   face(pt(f.at(s*.48,2.14,-.31),'#f4f0fa'),pt(f.at(inU,2.04,-.31),'#d8ff72'),pt(f.at(inU,2.04,-.43),'#6a7c4a'),pt(f.at(s*.48,2.14,-.43),'#8d82a4'))
  }
  const crack=[[0,.62],[-.05,.97],[.06,1.22],[-.04,1.43],[.05,1.79],[-.025,2.02]]
  for(let i=1;i<crack.length;i++){
   const [u,h]=crack[i-1],[x,y]=crack[i]
   beam(f.at(u,h,-.305),f.at(x,y,-.305),.026,LIME,true)
   // Soft acid-lime glow spilling from the crack across the inner monolith bevels
   face(pt(f.at(u-.11,h,-.302),'#b6ff1f',1,0),pt(f.at(u,h,-.302),'#dcff66',1,.52),pt(f.at(x,y,-.302),'#dcff66',1,.52),pt(f.at(x-.11,y,-.302),'#b6ff1f',1,0))
   face(pt(f.at(u,h,-.302),'#dcff66',1,.52),pt(f.at(u+.11,h,-.302),'#b6ff1f',1,0),pt(f.at(x+.11,y,-.302),'#b6ff1f',1,0),pt(f.at(x,y,-.302),'#dcff66',1,.52))
  }
  // One whole word on the camera-side slab (the east slab leaves the frame at both eye heights), a bevelled italic cut with a lime under-glow,
  // and a bar-graph of lime pulses carved into the other slab so the crack still divides two finished faces.
  plate(...f.at(-.45,1.6,-.306),.8,.3,f.ry,'rift-word',(a,cw,ch)=>{
   a.font=`italic 900 ${Math.round(ch*.8)}px sans-serif`;a.textAlign='center';a.textBaseline='middle'
   const x=cw/2,y=ch/2+3,mw=cw*.92
   a.fillStyle=LIME;a.fillText('RIFT',x+7,y+9,mw)
   a.fillStyle='#fffdf0';a.fillText('RIFT',x-4,y-4,mw)
   const g=a.createLinearGradient(0,0,0,ch);g.addColorStop(0,'#5a4780');g.addColorStop(1,'#140d26')
   a.fillStyle=g;a.fillText('RIFT',x,y,mw)
   a.strokeStyle='#e8ff7a';a.lineWidth=2;a.strokeText('RIFT',x-1,y-1,mw)
  })
  plate(...f.at(.45,1.6,-.306),.56,.3,f.ry,'rift-bars',(a,cw,ch)=>{
   const hs=[.3,.55,.85,.5,1,.65,.35,.7,.4]
   hs.forEach((k,i)=>{const w=cw/hs.length,h=ch*.78*k
    a.fillStyle='#2a2040';a.fillRect(i*w+w*.2+4,ch*.9-h+4,w*.6,h)
    a.fillStyle=i%3===1?'#ff8ad8':LIME;a.fillRect(i*w+w*.2,ch*.9-h,w*.6,h)})
  })
  f.part('box',-.46,1.03,-.3,.7,.025,.006,DSTONE)
  f.part('box',.46,1.03,-.3,.7,.025,.006,DSTONE)
  // the one stone the drums are split from, then the drums on the 30 degree plane (exact count: 3 drums)
  f.part('stone',0,.6,-.12,.92,.1,.28,DSTONE)
  const y=f.plane(0,.62,.06,-.52)
  // Inset leaf membranes with sculpted polygonal stone cradle housings.
  // The three rings follow the bowl curvature, widening from black centre to violet and lime rims.
  const drum=(a,b,r,rim)=>{
   y.p('round',a,b,-.05,r+.06,.13,r+.06,'#887388',0,false,PI/2)
   // Faceted angular stone bezel collar cradling the drum bowl
   const collar=(rad,d,c)=>Array.from({length:10},(_,i)=>{
    const t=i*tau/10+.18
    return pt(y.P(a+rad*cos(t),b+rad*sin(t),d),c,.78+.18*sin(t))
   })
   join(collar(r*1.26,-.07,'#6e627e'),collar(r*1.16,.04,'#cbc4d8'))
   join(collar(r*1.16,.04,'#cbc4d8'),collar(r*1.06,.065,'#988da6'))
   const loop=(radius,d,c)=>Array.from({length:24},(_,i)=>{
    const t=i*tau/24
    return pt(y.P(a+r*radius*cos(t),b+r*radius*sin(t),d),c,.74+.21*sin(t)+.12*sin(3*t))
   })
   const profile=[[0,.083,'#100f20'],[.29,.087,'#111127'],[.32,.09,'#e5ff3d'],[.35,.092,'#3a3950'],[.53,.1,'#201f32'],[.56,.106,'#c4ff2e'],[.59,.108,'#49454b'],[.76,.117,'#41374d'],[.79,.12,'#dcff22'],[.82,.121,'#2d2136'],[.9,.124,'#100c1d'],[.95,.144,'#f5e4ff'],[1,.138,rim],[1.045,.118,rim],[1.055,.078,'#4b3658'],[1.08,-.014,'#302b40']]
   let prev
   for(const [radius,d,c] of profile){
    const next=loop(radius,d,c)
    if(prev)join(prev,next)
    prev=next
   }
  }
  drum(0,.32,.28,AMETH)
  drum(-.62,.2,.2,'#918194')
  drum(.62,.2,.2,'#918194')
  // Sculpted drumstick rack along the front lip, beyond the tilted drum faces.
  f.part('box',-.34,.598,.31,.72,.024,.18,'#4c3750')
  f.part('box',-.34,.606,.395,.72,.028,.018,'#d69b4e')
  for(let k=0;k<2;k++){
   const v=.27+k*.078
   wire([f.at(-.65,.635,v),f.at(-.04,.635,v)],.015,silver)
   wire([f.at(-.25,.635,v),f.at(-.03,.635,v)],.02,gold)
   f.part('round',-.668,.636,v,.046,.043,.043,LIME)
   f.part('seed',-.668,.658,v,.018,.012,.018,'#eaff8a',0,0,true)
   for(const u of [-.49,-.12])f.part('box',u,.607,v,.042,.052,.075,'#5b4558')
  }
  y.p('box',-.34,.24,-.02,.03,.52,.08,LIME,0,true)
  y.p('box',.34,.24,-.02,.03,.52,.08,LIME,0,true)
  // Tiny brass tuning fork & glowing lime rhythm-stone on the front-right counter corner
  f.part('box',.76,.606,.28,.12,.032,.1,'#3a2848')
  wire([f.at(.76,.62,.28),f.at(.76,.69,.28)],.009,gold)
  wire([f.at(.73,.77,.28),f.at(.735,.7,.28),f.at(.76,.685,.28),f.at(.785,.7,.28),f.at(.79,.77,.28)],.009,gold)
  f.part('stone',.62,.615,.28,.055,.04,.045,'#5e347a')
  f.part('seed',.62,.636,.28,.032,.012,.026,LIME,0,0,true)
  // snap-on dock for Echo Mix on the front right of the plinth, with a mini shell snapped in
  f.part('post',.62,.3,.405,.1,.03,.1,'#8a8aa8',0,PI/2)
  f.part('band',.62,.3,.425,.1,.1,.3,COB,0,0,true)
  const dk=f.plane(.62,.3,.43,0)
  spiralShell(dk,0,0,.01,.5)
 }

 // =====================================================================================================
}
