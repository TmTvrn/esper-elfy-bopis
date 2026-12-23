// The Radbug articulated rock crawler and its basalt rock course in Crawler Canyon.
import * as T from 'three'
import {matTex,rig,GUN,STEEL,PI,INK,canyonMark} from './toy-display-kit.mjs'
import m05BasaltBaseUrl from '../../../assets/materials/crawler-canyon/m05-canyon-basalt-base-512.webp?inline'
import m05BasaltNormUrl from '../../../assets/materials/crawler-canyon/m05-canyon-basalt-normal-gl-512.png?inline'
import {V,cos,sin,ctx} from '../../core/scene-context.mjs'
import m05TrimBaseUrl from '../../../assets/materials/crawler-canyon/m05-tread-trim-base-256x64.webp?inline'
import m05TrimNormUrl from '../../../assets/materials/crawler-canyon/m05-tread-trim-normal-gl-256x64.png?inline'
import radbugMark from '../../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/game/faces/gear__radbug-remote-runner/mark.webp?inline'

// ===== R2 · Radbug articulated rock crawler (Vehicles #6) ===============================================================================
// Ride-in interpretation of the approved #6 buggy on the existing rock terrace.
export function radbug(g){
 const BL='#2349e8', LIME='#b8ff2a', OR='#ff8a1c', RED='#e8212a'
 const CX=34.45, CZ=79.1, YAW=-2.62, BIG=1.2, WIDE=1.08
 // Keep the larger ride at its authored scale. Three equal rises start
 // at the Canyon finish floor. The two treads fit inside the rock notch.
 // Mirror across the buggy’s longitudinal axis. With this yaw the
 // unmirrored door faces the rear wall. Reflect all four local frames
 // together, including M05 trim, without reversing the external signage.
 const boarding={mirror:true}
 const floorY=.082, rise=.16, deck=rise*3, TOP=floorY+deck
 const front=-.91*WIDE, lip=-.46*WIDE, going=(lip-front)/2
 // M05 Crawler Canyon: exposed stepped basalt terrace & companion crags in a dedicated UV-equipped BufferGeometry (1.2 m/repeat).
 {
  const bPts=[],bCols=[],bUvs=[],bIdx=[],R=1.2
  const bQuad=(verts,uvs,col)=>{
   const c=new T.Color(col),base=bPts.length/3
   for(let i=0;i<4;i++){
    bPts.push(verts[i][0],verts[i][1],-verts[i][2])
    bCols.push(c.r,c.g,c.b)
    bUvs.push(uvs[i][0],uvs[i][1])
   }
   bIdx.push(base,base+1,base+2,base,base+2,base+3)
  }
  const basaltBox=(cx,cy,cz,w,h,d,col)=>{
   const x0=cx-w*.5,x1=cx+w*.5,y0=cy-h*.5,y1=cy+h*.5,z0=cz-d*.5,z1=cz+d*.5
   // Top (+Y): U = localX / 1.2, V = localZ / 1.2
   bQuad([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],[[x0/R,z0/R],[x1/R,z0/R],[x1/R,z1/R],[x0/R,z1/R]],col)
   // Bottom (-Y): U = localX / 1.2, V = localZ / 1.2
   bQuad([[x0,y0,z1],[x1,y0,z1],[x1,y0,z0],[x0,y0,z0]],[[x0/R,z1/R],[x1/R,z1/R],[x1/R,z0/R],[x0/R,z0/R]],col)
   // Long faces (-lz / +lz): U = localX / 1.2, V = localY / 1.2
   bQuad([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],[[x0/R,y0/R],[x1/R,y0/R],[x1/R,y1/R],[x0/R,y1/R]],col)
   bQuad([[x1,y0,z1],[x0,y0,z1],[x0,y1,z1],[x1,y1,z1]],[[x1/R,y0/R],[x0/R,y0/R],[x0/R,y1/R],[x1/R,y1/R]],col)
   // End faces & step cheeks (+lx / -lx): U = localZ / 1.2, V = localY / 1.2
   bQuad([[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],[[z0/R,y0/R],[z1/R,y0/R],[z1/R,y1/R],[z0/R,y1/R]],col)
   bQuad([[x0,y0,z1],[x0,y0,z0],[x0,y1,z0],[x0,y1,z1]],[[z1/R,y0/R],[z0/R,y0/R],[z0/R,y1/R],[z1/R,y1/R]],col)
  }
  // Bottom tier (y = 0..0.28), notched at lx in [-0.26, +0.26], lz in [-0.91, -0.66] for the 0.18 m lower climb-on step
  basaltBox(0,.14,.125,2.30,.28,1.57,'#dedae0')
  for(const sx of [-1,1])basaltBox(sx*.705,.14,-.785,.89,.28,.25,'#dedae0')
  // Middle tier (y = 0.27..0.41), notched at lx in [-0.26, +0.26], lz in [-0.86, -0.46] for the 2-riser climb-on landing
  basaltBox(0,.34,.20,2.18,.14,1.32,'#eeebf0')
  for(const sx of [-1,1])basaltBox(sx*.675,.34,-.66,.83,.14,.40,'#eeebf0')
  // Top tier (y = 0.38..0.48, exact top = 0.48), notched cleanly between front & rear tyres so all 4 pods sit dead-flush
  basaltBox(0,.43,.175,2.08,.10,1.27,'#ffffff')
  for(const sx of [-1,1])basaltBox(sx*.65,.43,-.635,.78,.10,.35,'#ffffff')
  // Rugged faceted basalt boulders & stepped canyon rock crags (strictly clear of the local -lz climb-on stair notch & aisles!).
  const ico=new T.IcosahedronGeometry(1,0),icoPos=ico.getAttribute('position')
  const va=new T.Vector3(),vb=new T.Vector3(),vc=new T.Vector3(),e1=new T.Vector3(),e2=new T.Vector3(),fn=new T.Vector3()
  const basaltStone=(cx,cy,cz,rx,ry,rz,col)=>{
   const c=new T.Color(col)
   for(let i=0;i<icoPos.count;i+=3){
    va.set(cx+icoPos.getX(i)*rx,cy+icoPos.getY(i)*ry,-cz+icoPos.getZ(i)*rz)
    vb.set(cx+icoPos.getX(i+1)*rx,cy+icoPos.getY(i+1)*ry,-cz+icoPos.getZ(i+1)*rz)
    vc.set(cx+icoPos.getX(i+2)*rx,cy+icoPos.getY(i+2)*ry,-cz+icoPos.getZ(i+2)*rz)
    e1.subVectors(vb,va);e2.subVectors(vc,va);fn.crossVectors(e1,e2)
    const ax=Math.abs(fn.x),ay=Math.abs(fn.y),az=Math.abs(fn.z),base=bPts.length/3
    for(const v of [va,vb,vc]){
     bPts.push(v.x,v.y,v.z);bCols.push(c.r,c.g,c.b)
     if(ay>=ax&&ay>=az)bUvs.push(v.x/R,-v.z/R)
     else if(az>=ax)bUvs.push(v.x/R,v.y/R)
     else bUvs.push(-v.z/R,v.y/R)
    }
    bIdx.push(base,base+1,base+2)
   }
  }
  const boulders=[
   [-1.02,.18,.68,.42,.22,.36,'#eae6ec'],[1.00,.18,-.64,.40,.22,.34,'#f5f2f7'],
   [-1.00,.16,-.68,.38,.20,.34,'#e0dce3'],[1.02,.16,.66,.40,.20,.36,'#e5e1e8'],
   [0,.15,.92,.56,.18,.22,'#e9e5eb'],                                          // SW mid-side boulder replaced by recessed climb-on step
   [-.62,.20,.90,.34,.24,.24,'#f8f5fa'],[.62,.20,.88,.36,.22,.24,'#eeeaf0'],
   [1.16,.14,.14,.26,.18,.34,'#f2eef4'],[-1.16,.14,.12,.26,.18,.32,'#dcd8e0'],
   [.72,.24,-.84,.24,.18,.18,'#f7f4f9'],[-.72,.22,-.84,.24,.17,.18,'#e5e1e8'],
   [1.06,.34,.42,.22,.14,.22,'#fbf9fc'],[-1.06,.34,.44,.22,.14,.20,'#efeaf1']
  ]
  for(const [x,y,z,rx,ry,rz,c] of boulders)basaltStone(x,y,z,rx,ry,rz,c)
  // Faceted central basalt rock-crest spine on the top deck (low y <= TOP + 0.11, keeping 0.69 m belly daylight!)
  for(const [rx,rz,sw,sh,sd] of [[-.32,0,.38,.10,.30],[.02,.06,.44,.11,.34],[.36,-.02,.36,.09,.28]]){
   basaltStone(rx,deck+sh*.52,rz,sw*.55,sh*.65,sd*.55,'#e4e0e8')
  }
  ico.dispose()
  const bGeo=new T.BufferGeometry()
  bGeo.setAttribute('position',new T.Float32BufferAttribute(bPts,3))
  bGeo.setAttribute('color',new T.Float32BufferAttribute(bCols,3))
  bGeo.setAttribute('uv',new T.Float32BufferAttribute(bUvs,2))
  bGeo.setIndex(bIdx)
  bGeo.computeVertexNormals()
  const bMesh=new T.Mesh(bGeo,new T.MeshStandardMaterial({
   map:matTex(m05BasaltBaseUrl,{srgb:true}),
   normalMap:matTex(m05BasaltNormUrl,{srgb:false}),
   normalScale:new T.Vector2(.75,.75),
   roughness:.83,
   metalness:0,
   vertexColors:true
  }))
  bMesh.position.copy(V(CX,floorY,CZ))
  bMesh.rotation.y=YAW
  bMesh.scale.set(WIDE,1,-WIDE)
  bMesh.name='Radbug · M05 canyon basalt terrace'
  g.add(bMesh)
 }
 const ST=rig(CX,floorY,CZ,YAW,1,boarding)
 for(let i=0;i<2;i++){
  const edge=front+i*going,z=edge+going/2,h=rise*(i+1)
  ST.K('box',0,(h-.012)/2,z,.52,h-.012,going,'#252332')
  ST.K('box',0,h-.006,z,.51,.012,going,'#171620')
  ST.K('box',0,h-.003,edge+.012,.52,.01,.026,LIME)
  ST.K('box',0,h-.023,edge-.002,.48,.014,.012,LIME,true)
  for(const dz of [-.065,.065])ST.K('box',0,h+.001,z+dz,.44,.003,.022,LIME)
 }
 ST.K('box',0,deck+.002,lip+.066,.50,.004,.132,'#171620')
 ST.K('box',0,deck+.004,lip+.012,.50,.004,.024,LIME)
 // Optional M05 scuffed safety-orange climb-on tread-edge trim strips (0.52 m horizontal repeat, V clamped 0..1, zero logos).
 {
  const trPts=[],trUvs=[],trIdx=[],TR=.52
  const trQuad=(verts,uvs)=>{
   const base=trPts.length/3
   for(let i=0;i<4;i++){trPts.push(verts[i][0],verts[i][1],-verts[i][2]);trUvs.push(uvs[i][0],uvs[i][1])}
   trIdx.push(base,base+1,base+2,base,base+2,base+3)
  }
  const trBox=(cx,cy,cz,w,h,d,frontMode=true)=>{
   const x0=cx-w*.5,x1=cx+w*.5,y0=cy-h*.5,y1=cy+h*.5,z0=cz-d*.5,z1=cz+d*.5
   const u0=(x0+.26)/TR,u1=(x1+.26)/TR
   if(frontMode){
    trQuad([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],[[u0,0],[u1,0],[u1,1],[u0,1]])
    trQuad([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],[[u0,.94],[u1,.94],[u1,1],[u0,1]])
    trQuad([[x0,y0,z1],[x1,y0,z1],[x1,y0,z0],[x0,y0,z0]],[[u0,0],[u1,0],[u1,.06],[u0,.06]])
   }else{
    trQuad([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],[[u0,0],[u1,0],[u1,1],[u0,1]])
    trQuad([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],[[u0,0],[u1,0],[u1,.08],[u0,.08]])
    trQuad([[x1,y0,z1],[x0,y0,z1],[x0,y1,z1],[x1,y1,z1]],[[u1,.92],[u0,.92],[u0,1],[u1,1]])
   }
   trQuad([[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],[[u1-.01,0],[u1,0],[u1,1],[u1-.01,1]])
   trQuad([[x0,y0,z1],[x0,y0,z0],[x0,y1,z0],[x0,y1,z1]],[[u0,0],[u0+.01,0],[u0+.01,1],[u0,1]])
  }
  for(let i=0;i<3;i++){
   const edge=front+i*going,h=(i+1)*rise
   trBox(0,h-.063,edge-.0025,.518,.042,.004,true)
   if(i<2)trBox(0,h+.001,edge+going/2,.44,.003,.022,false)
  }
  const trGeo=new T.BufferGeometry()
  trGeo.setAttribute('position',new T.Float32BufferAttribute(trPts,3))
  trGeo.setAttribute('uv',new T.Float32BufferAttribute(trUvs,2))
  trGeo.setIndex(trIdx)
  trGeo.computeVertexNormals()
  const trMesh=new T.Mesh(trGeo,new T.MeshStandardMaterial({
   map:matTex(m05TrimBaseUrl,{srgb:true,wrapS:T.RepeatWrapping,wrapT:T.ClampToEdgeWrapping}),
   normalMap:matTex(m05TrimNormUrl,{srgb:false,wrapS:T.RepeatWrapping,wrapT:T.ClampToEdgeWrapping}),
   normalScale:new T.Vector2(.65,.65),
   roughness:.62,
   metalness:.12
  }))
  trMesh.position.copy(V(CX,floorY,CZ))
  trMesh.rotation.y=YAW
  trMesh.scale.z=-1
  trMesh.name='Radbug · M05 climb-on tread trim'
  g.add(trMesh)
 }
 // Twin handrails seat on the lower tread and the deck. Keep the
 // handhold pitch independent of any subsequent buggy scale changes.
 for(const sx of [-1,1]){
  const x=sx*.25,a=front+.06,b=lip+.045
  for(const [y,z] of [[rise,a],[deck,b]])ST.K('post',x,y+.012,z,.041,.032,.041,GUN)
  ST.TU([[x,rise,a],[x,.68,a],[x,.74,a+.055],[x,1.00,b-.055],[x,.995,b],[x,deck,b]],.022,LIME,false,true)
  ST.M([x,.41,a],[x,.73,b],.014,GUN)
  ST.M([x,.805,a+.145],[x,.935,b-.145],.028,OR)
 }
 const B=rig(CX,TOP,CZ,YAW,BIG,boarding), {K,M}=B
 // Rugged faceted wheel-chock rock cradle & heavy steel skid track locking all 4 tyres onto the basalt terrace
 // Heavy steel longitudinal skid channel rails under left (+lz) & right (-lz) tyre tracks (right outer rail breaks cleanly around step notch)
 for(const sz of [-1,1]){
  // continuous inboard runner rail
  K('box',0,.028,sz*.385,2.06,.056,.052,GUN);K('box',0,.058,sz*.385,2.04,.012,.032,STEEL)
  // outboard runner rail (full-length on rear +lz side; split into fore/aft wheel cradles around the aisle-side climb-on notch on -lz side)
  if(sz>0){
   K('box',0,.028,.735,2.06,.056,.052,GUN);K('box',0,.058,.735,2.04,.012,.032,STEEL)
  }else{
   for(const sx of [-1,1]){
    K('box',sx*.65,.028,-.735,.76,.056,.052,GUN);K('box',sx*.65,.058,-.735,.74,.012,.032,STEEL)
    K('box',sx*.275,.040,-.735,.035,.065,.065,OR)                             // bolted orange end-cap flanking step notch
   }
  }
  // serrated steel skid cross-cleats under each tyre track & faceted steel/orange end skid bumpers
  for(const cx of [-.86,-.66,-.46,.46,.66,.86])K('box',cx,.012,sz*.56,.055,.024,.34,'#3a3c4a')
  for(const ex of [-1,1]){
   K('box',ex*1.03,.042,sz*.56,.055,.084,.42,GUN)
   K('box',ex*1.05,.046,sz*.56,.022,.056,.34,OR)
   for(const dz of [-.17,.17])K('seed',ex*1.02,.072,sz*.56+dz,.024,.024,.024,STEEL)
  }
 }
 // Heavy bolted cross-ties & faceted central basalt/steel rock-crest spine (low y <= 0.11, keeping 0.69 m belly daylight!)
 for(const cx of [-.66,.66]){
  K('box',cx,.022,0,.11,.044,1.46,GUN);K('box',cx,.046,0,.07,.012,1.38,'#4f5466')
 }
 K('box',0,.022,.165,.12,.044,1.17,GUN)                                       // center cross-tie stops cleanly behind step landing
 // Central basalt rock-crest spine stones are batched into 'Radbug · M05 canyon basalt terrace' above.
 // 8 angled faceted wedge wheel-chock pockets (fore & aft of every tyre, hugging R = 0.38 tread cleanly without clipping)
 const chock=(lx,lz,dir)=>{
  const cx=lx+dir*.28, ry=dir>0?0:PI
  K('saw',cx,.012,lz,.20,.19,.36,GUN,false,0,ry,0)                            // rugged faceted steel wedge chock
  K('saw',cx+dir*.012,.024,lz,.16,.15,.375,'#3f4354',false,0,ry,0)            // faceted cheek reinforcement rib
  K('box',cx+dir*.096,.106,lz,.024,.15,.30,OR)                                // high-vis hazard-orange outer vertical chock face
  K('box',cx+dir*.108,.106,lz,.012,.05,.24,LIME)                              // bright lime alignment stripe
  for(const dz of [-.185,.185])K('box',cx+dir*.04,.065,lz+dz,.11,.10,.028,STEEL) // bolted lateral tyre clamp gussets
 }
 // One faceted shell batch for the turned wheel sections and bevelled body panels.
 const pos=[],rgb=[],idx=[],colors=new Map()
 function face(points,tint){
  const base=pos.length/3
  if(!colors.has(tint))colors.set(tint,new T.Color(tint))
  const c=colors.get(tint)
  points.forEach(([x,y,z],i)=>{
   pos.push(x,y,-z)
   rgb.push(c.r,c.g,c.b)
   if(i>=2)idx.push(base,base+i-1,base+i)
  })
 }
 function bridge(a,b,tint){
  a.forEach((p,i)=>{
   const j=(i+1)%a.length
   face([p,a[j],b[j],b[i]],tint)
  })
 }
 // Convex outlines in the local panel plane. A narrow highlight follows the lip.
 function panel(outline,project,depth,paint,edge,side){
  const center=outline.reduce(([a,b],[x,y])=>[a+x/outline.length,b+y/outline.length],[0,0])
  const ring=(scale,z)=>outline.map(([x,y])=>project(x+(center[0]-x)*scale,y+(center[1]-y)*scale,z))
  const back=ring(0,-depth),lip=ring(0,-Math.min(.017,depth*.4)),front=ring(.09,0)
  face(back,side)
  bridge(back,lip,side)
  bridge(lip,front,edge)
  face(front,paint)
 }
 const cobalt=[BL,'#568fff','#122782'],neon=[LIME,'#e8ff70','#679702'],carbon=[GUN,'#57586a',INK]
 const sides=[-1,1]
 for(const s of sides)for(const end of sides){
  const x=end*.66,z=s*.56
  chock(x,z,1);chock(x,z,-1)
  // Shoulder, sidewall, rolled orange bead and deep inset spoke well.
  const circle=(r,d)=>Array.from({length:18},(_,i)=>{
   const a=i*PI/9
   return [x+r*cos(a),.395+r*sin(a),z+s*d]
  })
  let last=circle(.244,-.157)
  face(last,INK)
  for(const [r,d,col] of [[.315,-.15,INK],[.35,-.11,'#282733'],[.35,.11,'#191821'],[.322,.15,'#33313b'],[.26,.17,'#26252f'],[.223,.165,'#191721'],[.217,.174,'#ffad36'],[.192,.174,OR],[.18,.124,'#b13a08']]){
   const next=circle(r,d)
   bridge(last,next,col)
   last=next
  }
  face(last,'#211927')
  for(let i=0;i<6;i++){
   const a=i*PI/3
   K('box',x+.12*cos(a),.395+.12*sin(a),z+s*.144,.16,.049,.035,OR,false,0,0,a)
  }
  K('post',x,.395,z+s*.15,.072,.045,.072,OR,false,PI/2)
  K('post',x,.395,z+s*.18,.047,.028,.047,INK,false,PI/2)
  // Stagger the center row by half a lug for the broken knobby silhouette.
  for(let i=0;i<15;i++)for(const row of [-1,0,1]){
   const a=(i+(row===0?.5:0))*2*PI/15
   K('box',x+.352*cos(a),.395+.352*sin(a),z+row*.099,.052,.096,.088,row?'#34313d':'#282630',false,0,0,a)
  }
  // Splayed double wishbones and continuous helical springs.
  for(const h of [.32,.46]){
   M([end*.52,h+.04,s*.10],[x,h,s*.41],.032,'#414253')
   M([end*.29,h+.12,s*.17],[x,h,s*.41],.026,GUN)
  }
  M([x,.31,s*.384],[x,.47,s*.384],.048,INK)
  const damper=t=>[end*(.70-.09*t),.443+.39*t,s*(.372-.132*t)]
  M(damper(0),damper(1),.043,STEEL)
  for(const t of [0,.87])M(damper(t),damper(t+.13),.069,GUN)
  let previous
  for(let i=0;i<=32;i++){
   const a=i*PI/4,[u,h,v]=damper(.14+.72*i/32)
   const next=Array.from({length:5},(_,k)=>{
    const b=k*2*PI/5,r=.068+.017*cos(b)
    return [u+r*cos(a),h+.017*sin(b),v+r*sin(a)]
   })
   if(previous)bridge(previous,next,RED)
   previous=next
  }
 }
 // The low skid and cockpit follow the boxed #6 vehicle. Keep the step side
 // open above the sill and the roof high enough for the upright ride-in seat.
 K('box',0,.445,0,1.30,.17,.42,INK)
 K('box',0,.55,0,.91,.08,.59,'#383546')
 for(const end of sides){
  K('box',end*.62,.64,0,.27,.35,.33,GUN)
  M([end*.61,.831,-.29],[end*.61,.831,.29],.05,INK)
 }
 const nose=(u,v,d)=>[.94+d,v,u]
 panel([[-.19,.77],[.19,.77],[.13,.56],[-.13,.56]],nose,.24,...carbon)
 for(let i=0;i<3;i++)K('box',.946,.63+i*.047,0,.017,.021,.19+i*.029,INK)
 panel([[-.27,.48],[-.195,.592],[.195,.592],[.27,.48],[.145,.294],[-.145,.294]],(u,v,d)=>[.999+d,v,u],.102,...neon)
 panel([[-.19,.51],[-.16,.55],[.16,.55],[.19,.51],[.15,.475],[-.15,.475]],(u,v,d)=>[1.004+d,v,u],.02,INK,'#64800b',GUN)
 for(const s of sides)K('box',1.005,.383,s*.076,.012,.091,.038,INK,false,s*.21)
 // Wedge hood and paired air intakes.
 const hood=(x,z,d)=>[x,1.123-.33*x+d,z]
 panel([[.32,-.24],[.62,-.31],[.944,-.155],[.944,.155],[.62,.31],[.32,.24]],hood,.125,...cobalt)
 panel([[.405,-.14],[.732,-.108],[.732,.108],[.405,.14]],(x,z,d)=>hood(x,z,d+.031),.042,...cobalt)
 for(const x of [.49,.61])K('box',x,1.159-.33*x,0,.056,.014,.186,INK,false,0,0,-.32)
 for(const s of sides){
  const flank=(x,y,d)=>[x,y,s*(.338+d)]
  const vent=(x,y,d)=>[x,y,s*(.343+d)]
  const top=s>0?.89:.66
  panel([[-.56,top+.065],[-.51,top+.125],[.16,top],[.252,.54],[.21,.489],[-.266,.489]],flank,.066,...cobalt)
  for(const x of [-.25,-.105,.04]){
   const a=s>0?.20:.08
   panel([[x,.549],[x+.08,.549],[x+.08-a*.53,.549+a],[x-a*.53,.549+a]],vent,.026,INK,'#152c88',GUN)
  }
  panel([[-.915,.822],[-.85,.964],[-.57,.992],[-.439,.895],[-.52,.817]], (x,y,d)=>[x,y,s*(.445+d)],.22,...neon)
  panel([[.398,.86],[.436,.99],[.59,1.003],[.826,.873],[.72,.84]],(x,y,d)=>[x,y,s*(.398+d)],.229,...cobalt)
  K('box',.76,.907,s*.289,.072,.084,.159,GUN,false,0,0,-.5)
  for(const offset of [-.032,.032])K('round',.794,.914,s*(.289+offset),.033,.033,.032,'#fff2ae',true)
  K('box',-.821,.82,s*.15,.06,.09,.19,RED,true)
  // Raked A pillars and triangular rear braces, dark joints over bright tubing.
  const a=[.39,.945,s*.277],b=[.096,1.563,s*.244],c=[-.39,1.563,s*.244],d=[-.74,.927,s*.286]
  for(const [p,q] of [[a,b],[b,c],[c,d],[c,[-.38,.883,s*.29]],[d,[-.36,.52,s*.26]],[a,[.275,.52,s*.26]]])M(p,q,.037,'#515361')
  for(const p of [a,b,c,d])K('round',...p,.055,.055,.055,INK)
  K('box',-.268,.855,s*.182,.135,.409,.073,GUN,false,0,0,.145)
  M([.18,.587,s*.19],[.13,.918,s*.19],.018,STEEL)
  K('round',.13,.948,s*.19,.04,.059,.04,OR)
 }
 K('box',-.122,.642,0,.37,.104,.398,INK)
 panel([[-.179,.702],[-.17,1.082],[-.108,1.21],[.108,1.21],[.17,1.082],[.179,.702]],(u,v,d)=>[-.213-.16*(v-.702)+d,v,u],.104,...carbon)
 K('box',.338,.858,0,.154,.196,.475,INK)
 K('box',.258,.901,0,.023,.068,.19,'#2fd8f2',true)
 M([.323,.849,0],[.157,1.028,0],.025,STEEL)
 K('band',.147,1.035,0,.125,.125,.49,INK,false,0,PI/2,.49)
 M([.147,1.035,-.12],[.147,1.035,.12],.015,GUN)
 K('round',.147,1.035,0,.04,.04,.04,LIME)
 for(const x of [.096,-.39])M([x,1.563,-.244],[x,1.563,.244],.035,GUN)
 panel([[-.427,-.14],[.14,-.14],[.14,.14],[-.427,.14]],(x,z,d)=>[x,1.625+d,z],.062,...neon)
 for(const x of [.09,-.376])for(const s of sides)K('post',x,1.629,s*.095,.019,.015,.019,GUN)
 for(const s of sides){
  K('post',.17,1.50,s*.13,.085,.08,.085,'#17151f',false,0,0,PI/2)
  K('post',.215,1.50,s*.13,.066,.02,.066,'#ffb52e',true,0,0,PI/2)
 }
 const shell=new T.BufferGeometry()
 shell.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 shell.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 shell.setIndex(idx)
 shell.computeVertexNormals()
 const crawler=new T.Mesh(shell,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:.54}))
 crawler.position.copy(V(CX,TOP,CZ))
 crawler.rotation.y=YAW
 crawler.scale.set(BIG,BIG,-BIG)
 crawler.name='Radbug · #6 Remote stunt buggy'
 g.add(crawler)
 const GL=rig(CX,floorY,CZ,YAW,WIDE,boarding)
 for(const sz of [-1,1])GL.K('box',0,.03,sz*.80+.125,2.34,.025,.03,'#3ad0ff',true)
 for(const sx of [-1,1])GL.K('box',sx*1.16,.03,.125,.03,.025,1.60,'#3ad0ff',true)
 // The remote: its own tray in front, seated flush at y = 0 and tilted toward the guest
 const R=rig(32.9,0,75.7,-.45,1.35), RK=R.K
 RK('box',0,.058,0,.82,.116,.62,'#17151f')
 RK('box',0,.118,0,.8,.024,.60,BL)
 RK('box',0,.135,0,.765,.015,.565,'#111026')
 RK('round',0,.14,0,.36,.07,.26,'#17151f');RK('round',0,.18,0,.2,.04,.18,'#2349e8')
 RK('box',-.02,.206,0,.05,.012,.14,'#2fd8f2',true)                           // glowing remote telemetry LED bar
 for(const sx of [-1,1]){
  RK('round',-.13,.174,sx*.17,.198,.067,.089,INK,false,0,sx*.28)
  RK('post',.1,.19,sx*.15,.096,.068,.096,BL)
  RK('post',.1,.23,sx*.15,.075,.03,.075,OR);RK('post',.1,.265,sx*.15,.045,.03,.045,'#17151f')
  RK('box',-.22,.18,sx*.2,.06,.04,.2,LIME,false,sx*.5)
  RK('post',-.08,.215,sx*.07,.014,.03,.014,STEEL)                            // micro toggle switches
 }
 RK('box',.2,.22,0,.04,.04,.18,LIME)
 // header board: the rainbow RADBUG on a black bar, at the back wall of the stage
 const bd=rig(35.5,0,80.9,0,1)
 bd.K('box',0,3.1,0,3.8,.2,.1,'#171720')
 canyonMark(g,bd,radbugMark,3.75,-.09,3.46)
 bd.K('box',0,3.75,0,3.6,1.1,.08,'#171720')
 bd.K('box',0,2.1,0,3.6,4.2,.06,'#3a2760')
 for(const sx of [-1,1])for(let i=0;i<5;i++)bd.K('post',sx*1.75,1.5-i*.4+.4,-.1,.2,.14,.2,'#1b1a20',false,PI/2)
 // The nameplate ends west of the stair approach.
 const sg=rig(33.58,0,77.35,0,1)
 sg.K('box',0,.196,.04,2.12,.24,.06,'#171720')
 ctx.sign('Radbug  ·  Remote stunt buggy',33.58,.20,77.33,2.04,.2,'#171720',0,'#b8ff2a')
}
