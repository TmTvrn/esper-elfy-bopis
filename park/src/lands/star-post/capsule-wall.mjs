// Star Post (S1, level 0): the parcel dispatch, the postmaster, the capsule-machine wall with the Comet crank machine, the
// queue lanes and the pin rail. Groups: starpost0 by day, night0 for the night button.
import * as T from 'three'
import atlasURL from '../../../assets/logos/starpost-atlas.webp?inline'
import m14BaseUrl from '../../../assets/materials/star-post-counter/m14-celestial-enamel-base-512.webp?inline'
import m14RoughUrl from '../../../assets/materials/star-post-counter/m14-celestial-enamel-roughness-256.webp?inline'
import m14NormUrl from '../../../assets/materials/star-post-counter/m14-celestial-enamel-normal-gl-256.webp?inline'
import m14LacquerUrl from '../../../assets/materials/star-post-counter/m14-peacock-lacquer-256.webp?inline'
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import {requestRedraw} from '../../core/redraw.mjs'
import {PI,TAU,Y,XB,W,INK,PLUM,GOLD,CREAM,CAP,BODY,teal,deep,amber,shine,batch,face,compass,wings,turn,shadow,gachaGlobe} from './star-post-shapes.mjs'
import {dispatch} from './parcel-dispatch.mjs'
import {postmaster} from './postmaster.mjs'
import {buildQueueAndPayExit} from './queue-and-pay-exit.mjs'
import {buildPinRail} from './pin-rail.mjs'
                      // floor top, as fittings.mjs (level 0 + 0.08)
                   // back plane of the capsule wall, just in front of the cooler face (x -7.85)
                    // sign angle that faces west

export default function buildCapsuleWall(){
 const {put,box,beam,sign,group}=ctx
 group('starpost0')
 const metal=batch('Post office | enamel and brass'),glass=batch('Post office | pneumatic tubes'),prints=batch('Post office | pack labels')
 dispatch(metal,glass)
 postmaster(metal,glass,prints)
 // Local helpers: f = forward from the wall's back plane (west is forward), z = plan north, y = height above the level origin.
 const P=(k,f,y,z,sx,sy,sz,c,rx=0,ry=0,rz=0,lit=false)=>put(k,XB-f,y,z,sx,sy,sz,c,rx,ry,rz,lit)
 // A disc whose axis runs along x (a face plate on a west-facing surface): radius r, thickness t.
 const disc=(f,y,z,r,t,c,lit=false)=>{
   if(r>.055)return put('post',XB-f,y,z,r,t,r,c,0,0,PI/2,lit)
   turn(metal,(d,u,v)=>[XB-f-d,y+u,z+v],[[-t/2,r],[t/2,r,c],[t/2+.002,0,c]],7)
 }
 // Twenty shaded faces per toy, including two softly tinted polar caps.
 const ico=new T.IcosahedronGeometry(1,0).attributes.position
 function ball(f,y,z,r,c){
   const p=i=>[XB-f+ico.getX(i)*r,y+ico.getY(i)*r,z+ico.getZ(i)*r]
   const k=i=>.86+.31*ico.getY(i)-.09*ico.getX(i)
   for(let i=0;i<ico.count;i+=3)metal.tri(p(i),p(i+1),p(i+2),c,k(i),k(i+1),k(i+2))
 }

 // ---------------- Backing panel and brass architectural framing over the old cooler fronts ----------------
 // The lit chiller panel and the cans of S1/W are food-era leftovers; this panel stands in front and hides them completely.
 const tiers=[Y,Y+.84,Y+1.68], TOP=Y+2.42
 const tint=['#fffaf0','#f4fff8','#faf4ff']
 shadow(metal,XB-.32,6,.72,9.08,.11)
 tiers.forEach((yt,t)=>P('box',.015,yt+.42,6,.03,.84,9.0,tint[t],0,0,0,true))
 P('box',.015,TOP+.03,6,.03,.06,9.0,'#fffaf0',0,0,0,true)
 // Navy-and-brass floor plinth along the capsule wall toe-kick.
 P('box',.26,Y+.028,6,.52,.056,9.06,deep)
 P('box',.525,Y+.032,6,.02,.032,9.08,GOLD,0,0,0,true)
 // Boards: plum shelf with crisp brass front molding and warm under-shelf marquee glow.
 for(const yb of [tiers[1]-.025,tiers[2]-.025,TOP+.03]){
   P('box',.26,yb,6,.5,.05,9.0,PLUM)
   P('box',.51,yb+.005,6,.024,.038,9.04,GOLD,0,0,0,true)
   P('box',.524,yb+.024,6,.014,.014,9.04,shine,0,0,0,true)
   P('box',.34,yb-.032,6,.24,.016,8.88,'#ffe9ad',0,0,0,true)
 }
 // Sculpted navy-and-brass architectural pilasters between blocks and at both ends.
 for(const z of [1.5,5.25,6.75,10.5]){
   P('box',.25,(Y+TOP)/2,z,.52,TOP-Y,.09,deep)
   P('box',.515,(Y+TOP)/2,z,.03,TOP-Y+.04,.065,amber)
   P('box',.53,(Y+TOP)/2,z,.014,TOP-Y,.024,shine,0,0,0,true)
   for(const y of [Y+.1,tiers[1],tiers[2],TOP+.02])P('stone',.535,y,z,.022,.024,.032,GOLD,0,0,0,true)
 }
 // Slim vertical brass bay dividers framing each of the 5 columns per block.
 for(const z0 of [1.55,6.75])for(let k=1;k<5;k++){
   const z=z0+k*.74
   P('box',.26,(Y+TOP)/2,z,.46,TOP-Y,.022,deep)
   P('box',.495,(Y+TOP)/2,z,.018,TOP-Y,.024,amber)
 }

 // ---------------- Thirty small alien machines ----------------
 // Each one: plinth with a face (eyes, blush, crank knob, chute), packed colorful capsules inside a faceted glass gacha dome, and a species cap.
 function machine(zc,yt,n){
   const sp=n%6, set=CAP[(n*5+(n>>2))%6], body=BODY[(n*7+(n>>1))%6]
   const cf=.21, wd=sp===1?.6:.66
   // plinth
   if(sp===1)P('flute',cf,yt+.11,zc,.3,.22,.3,body)
   else if(sp===3)P('post',cf,yt+.11,zc,.32,.22,.32,body)
   else P('box',cf,yt+.11,zc,.42,.22,wd,body)
   P('box',.43,yt+.05,zc,.02,.04,.62,set[1],0,0,0,true)                 // lit trim at the foot
   // face: 1 to 3 eyes with dark pupils + rosy alien cheek pips
   const eyes=[1,2,3,2,3,1][sp], sx=.14
   for(let e=0;e<eyes;e++){
     const z=zc+(e-(eyes-1)/2)*sx
     disc(.435,yt+.15,z,.04,.01,'#ffffff',true)
     disc(.44,yt+.15,z,.02,.01,INK)
   }
   for(const s of [-1,1])disc(.436,yt+.118,zc+s*.21,.018,.008,'#ff8ea8',true)
   // crank knob (with brass lip) and prize chute
   disc(.44,yt+.075,zc+.2,.036,.014,GOLD,true)
   disc(.448,yt+.075,zc+.2,.014,.012,CREAM,true)
   P('box',.43,yt+.06,zc-.12,.03,.08,.2,INK)
   P('box',.442,yt+.085,zc-.12,.012,.018,.16,amber)
   // globe: packed individually colored capsule spheres inside a gleaming faceted transparent glass gacha dome
   const gy=yt+.46, gx=cf
   P('post',gx,yt+.225,zc,.215,.026,.215,GOLD,0,0,0,true)
   P('post',gx,yt+.245,zc,.195,.018,.195,'#f3ecff',0,0,0,true)
   for(let k=0;k<14;k++){
     const ph=Math.acos(1-2*(k+.5)/14), th=k*2.4+n
     ball(gx-sin(ph)*cos(th)*.155,gy+cos(ph)*.155,zc+sin(ph)*sin(th)*.155,.076,set[(k+sp)%4])
   }
   for(let k=0;k<4;k++)ball(gx-.02,gy-.07+k*.055,zc+(k%2?.065:-.065),.068,set[(k+2)%4])
   gachaGlobe(glass,metal,XB-gx,gy,zc,.235,10,4)
   // cap, one of six alien silhouettes with a brass collar
   const cy=yt+.715
   P('post',gx,cy-.028,zc,.165,.022,.165,amber)
   if(sp===0)P('post',gx,cy,zc,.15,.04,.15,set[1],0,0,0,true)
   else if(sp===1)P('spire',gx,cy+.015,zc,.15,.1,.15,set[0],0,0,0,true)
   else if(sp===2)for(const s of [-.1,0,.1])P('box',gx,cy+.01,zc+s,.07,.06+(s?0:.02),.06,set[2],0,0,0,true)
   else if(sp===3)P('dome',gx,cy-.025,zc,.17,.08,.17,set[3],0,0,0,true)
   else if(sp===4){ball(gx,cy+.01,zc,.07,'#ffffff');P('post',gx,cy-.02,zc,.14,.02,.14,set[0],0,0,0,true)}
   else for(const s of [-.1,.1]){P('spire',gx,cy+.015,zc+s,.05,.1,.05,set[2],0,0,.0,true)}
 }
 let n=0
 for(const block of [[1.92,0],[7.12,0]])for(let i=0;i<5;i++)for(let t=0;t<3;t++){
   machine(block[0]+.74*i,tiers[t],n++)
 }

 // ---------------- COMET: the 2.4 m sculptural crank machine centerpiece on the wall centre ----------------
 const zc=6.0
 shadow(metal,XB-.52,zc,1.08,1.52,.12)
 // Celestial star-arch crown backplate + sunburst halo behind the globe so it commands the centre aisle sightline.
 disc(.02,Y+1.7,zc,.98,.01,'#ffb040',true)
 disc(.03,Y+1.7,zc,.76,.012,deep,true)
 put('band',XB-.04,Y+1.7,zc,.88,.88,.4,shine,0,PI/2,0,true)
 for(let r=0;r<12;r++){
   const a=r*TAU/12
   beam([XB-.05,Y+1.7+sin(a)*.74,zc+cos(a)*.74],[XB-.05,Y+1.7+sin(a)*.98,zc+cos(a)*.98],.018,r%2?GOLD:shine,true)
 }
 // Golden pointed celestial arch & raised 4-point brass star peak rising cleanly above the capping board.
 {
   const archF=face(XB-.26,TOP+.05,zc,W)
   metal.tri(archF(-.78,0,0),archF(.78,0,0),archF(0,.52,0),deep,.9,.9,1.1)
   metal.quad(archF(-.82,0,.02),archF(-.72,0,.02),archF(0,.5,.02),archF(0,.6,.02),amber,.85,1.1,1.25,1.15)
   metal.quad(archF(.72,0,.02),archF(.82,0,.02),archF(0,.6,.02),archF(0,.5,.02),shine,1.1,.85,1.15,1.25)
   compass(metal,(u,v,d)=>archF(u,.36+v,.05+d),.24,.24,.04)
 }
 // Beveled brass-and-teal framed violet cabinet: 1.4 wide, 0.95 deep, 1.1 high.
 P('box',.475,Y+.55,zc,.95,1.1,1.4,'#6a2fb0')
 P('box',.485,Y+.11,zc,.98,.22,1.44,teal)
 P('box',.97,Y+.05,zc,.04,.1,1.46,GOLD,0,0,0,true)                      // lit foot strip
 P('box',.972,Y+.12,zc,.02,.04,1.38,'#2a0f4a')
 P('box',.49,Y+.235,zc,.99,.032,1.45,amber)
 P('box',.49,Y+1.09,zc,.99,.042,1.45,amber)
 for(const s of [-1,1]){
   P('box',.955,Y+.56,zc+s*.705,.065,1.12,.065,deep)
   P('box',.978,Y+.56,zc+s*.715,.032,1.12,.038,GOLD)
   for(const y of [Y+.18,Y+.56,Y+.98])P('stone',.992,y,zc+s*.715,.024,.024,.024,shine,0,0,0,true)
   // Star-embossed brass side cheeks facing north & south.
   compass(metal,face(XB-.5,Y+.62,zc+s*.71,s>0?PI:0),.18,.18,.02)
 }
 // plaque: COMET, dark with gold letters (same sign style as the lane numbers)
 sign('Comet',XB-.975,Y+.88,zc,1.2,.28,'#2a1550',W,'#fff0a6')
 // From the lane, read left to right: token, turn, catch. A token waits halfway in the slot.
 const mint='#38efd2', pink='#ff538d'
 P('box',.96,Y+.43,zc,.04,.56,1.33,INK)
 disc(1,Y+.46,zc+.45,.145,.05,GOLD,true)
 disc(1.03,Y+.46,zc+.45,.114,.025,PLUM)
 P('box',1.05,Y+.46,zc+.45,.02,.19,.055,INK,0,0,0,true)
 P('post',1.075,Y+.46,zc+.45,.08,.026,.08,GOLD,PI/2,0,0,true)
 // Clockwise sweep on the wheel. Keep the offset handle below the nameplate.
 disc(1,Y+.43,zc,.235,.05,GOLD,true)
 disc(1.03,Y+.43,zc,.19,.025,'#52268a')
 for(const a of [-1.35,-.95,-.55,-.15])
   disc(1.05,Y+.43+.15*cos(a),zc-.15*sin(a),.019,.02,CREAM,true)
 P('spire',1.06,Y+.565,zc-.058,.047,.085,.047,CREAM,1.18,0,0,true)
 disc(1.105,Y+.43,zc,.06,.13,CREAM,true)
 beam([XB-1.16,Y+.43,zc],[XB-1.16,Y+.33,zc+.135],.033,CREAM,true)
 ball(1.18,Y+.33,zc+.135,.074,pink)
 // Two stalk eyes follow the split-shell prize onto a projecting lower jaw.
 const mouth=zc-.45
 P('box',.995,Y+.415,mouth,.05,.29,.37,mint,0,0,0,true)
 P('box',1.025,Y+.405,mouth,.03,.225,.32,INK,0,0,0,true)
 for(const side of [-1,1]){
   const eye=mouth+side*.085
   disc(1.01,Y+.595,eye,.081,.065,mint,true)
   disc(1.05,Y+.595,eye,.058,.03,CREAM,true)
   disc(1.075,Y+.575,eye-side*.014,.033,.025,INK)
   P('box',1.11,Y+.32,mouth+side*.168,.2,.09,.034,mint)
 }
 P('box',1.1,Y+.27,mouth,.26,.045,.37,mint,0,0,0,true)
 P('dome',1.13,Y+.38,mouth,.089,.089,.089,pink,0,0,0,true)
 P('dome',1.13,Y+.38,mouth,.089,.089,.089,CREAM,PI,0,0,0,true)
 P('post',1.13,Y+.38,mouth,.092,.014,.092,INK)
 // Sculpted brass collar, densely packed vibrant capsules inside a gleaming transparent glass globe, dome lid & star finial.
 const gx=.5,gy=Y+1.7
 P('post',gx,Y+1.13,zc,.56,.06,.56,deep)
 P('post',gx,Y+1.175,zc,.53,.05,.53,GOLD,0,0,0,true)
 P('post',gx,Y+1.21,zc,.49,.03,.49,'#fff1c4',0,0,0,true)
 const hues=[...CAP[0],...CAP[1],...CAP[2],...CAP[3],...CAP[4],...CAP[5]]
 for(let k=0;k<44;k++){
   const ph=Math.acos(1-2*(k+.5)/44), th=k*2.4
   ball(gx-sin(ph)*cos(th)*.38,gy+cos(ph)*.38,zc+sin(ph)*sin(th)*.38,.098,hues[(k*7)%24])
 }
 for(let k=0;k<12;k++){
   const a=k*2.4
   ball(gx-cos(a)*.17,gy+(k-5.5)*.065,zc+sin(a)*.18,.085,hues[(k*5+3)%24])
 }
 gachaGlobe(glass,metal,XB-gx,gy,zc,.51,14,6)
 // Sculpted crown cap & glowing 4-point compass star finial on top of the Comet globe.
 P('post',gx,Y+2.215,zc,.37,.045,.37,GOLD,0,0,0,true)
 P('flute',gx,Y+2.275,zc,.31,.09,.31,'#6a2fb0')
 P('post',gx,Y+2.33,zc,.2,.03,.2,amber)
 P('spire',gx,Y+2.395,zc,.085,.12,.085,GOLD,0,0,0,true)
 compass(metal,face(XB-gx,Y+2.42,zc,W),.15,.15,.03)
 // Dual intersecting glowing orbital rings (gold + cyan-mint) studded with colorful moons & comet sparks.
 put('band',XB-gx,gy,zc,.63,.63,.63,GOLD,0,PI/2-.6,0,true)
 put('band',XB-gx,gy,zc,.71,.71,.71,'#4ef2e0',.38,PI/2+.55,0,true)
 for(const [a,col] of [[.9,'#ff4f87'],[4.1,'#27d6c7'],[2.5,'#ffe26a']]){
   const al=PI/2-.6
   put('seed',XB-gx+.63*cos(a)*cos(al),gy+.63*sin(a),zc+.63*cos(a)*sin(al),.068,.068,.068,col,0,0,0,true)
 }
 for(const [a,col] of [[.4,'#c88aff'],[3.5,'#ff8c42']]){
   const al=PI/2+.55
   put('stone',XB-gx+.71*cos(a)*cos(al),gy+.71*sin(a)*.92,zc+.71*cos(a)*sin(al),.062,.062,.062,col,0,a,0,true)
 }
 // Sculpted brass-and-navy marquee header framing the 'Comet capsules' sign above the wall.
 for(const z of [4.15,7.85]){
   P('box',.3,(TOP+.06+3.38)/2,z,.07,3.38-TOP-.06,.07,deep)
   P('box',.34,(TOP+.06+3.38)/2,z,.024,3.38-TOP-.06,.032,amber)
   compass(metal,face(XB-.35,TOP+.38,z,W),.13,.13,.02)
 }
 P('box',.26,3.8,6,.08,1.02,4.24,deep)
 for(const s of [-1,1]){
   P('box',.31,3.8+s*.49,6,.06,.065,4.3,amber)
   P('box',.33,3.8+s*.51,6,.025,.022,4.32,shine,0,0,0,true)
   P('box',.31,3.8,6+s*2.09,.06,.98,.07,amber)
   for(const t of [-1,1])P('stone',.34,3.8+t*.48,6+s*2.09,.035,.035,.035,shine,0,0,0,true)
 }
 wings(metal,face(XB-.3,3.8,6,W),2.12,.52,.14)
 sign('Comet capsules',XB-.31,3.8,6,4.0,.875,'#2a1550',W,'#fff0a6')
 const {fasciaPos,fasciaUv,fasciaNrm,lacqPos,lacqUv,lacqNrm,lacqRgb}=buildQueueAndPayExit({metal,glass,prints,box,put,beam,sign})
 buildPinRail({metal,put,sign,glass})

 // ---------------- Night: warm pools on the floor in front of the wall, the island and the bottle spot ----------------
 const loader=new T.TextureLoader()
 const atlas=loader.load(atlasURL,requestRedraw)
 atlas.colorSpace=T.SRGBColorSpace
 atlas.anisotropy=4
 metal.finish()
 glass.finish({transparent:true,opacity:.23,depthWrite:false,forceSinglePass:true})
 prints.finish({map:atlas})
 {
   const loadM14=(url,cs)=>{
     const t=loader.load(url,requestRedraw)
     t.colorSpace=cs;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
     return t
   }
   const fGeo=new T.BufferGeometry()
   fGeo.setAttribute('position',new T.Float32BufferAttribute(fasciaPos,3))
   fGeo.setAttribute('normal',new T.Float32BufferAttribute(fasciaNrm,3))
   fGeo.setAttribute('uv',new T.Float32BufferAttribute(fasciaUv,2))
   const fMat=new T.MeshStandardMaterial({
     color:'#e6e6e6',
     map:loadM14(m14BaseUrl,T.SRGBColorSpace),
     roughnessMap:loadM14(m14RoughUrl,T.NoColorSpace),
     normalMap:loadM14(m14NormUrl,T.NoColorSpace),
     normalScale:new T.Vector2(.42,.42),
     emissive:'#ffffff',emissiveIntensity:.42,
     roughness:1,metalness:.06,side:T.FrontSide
   })
   fMat.customProgramCacheKey=()=>'diffuse-emissive-v1'
   fMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;')}
   const fMesh=new T.Mesh(fGeo,fMat)
   fMesh.name='Star Post | celestial counter enamel (M14)'
   ctx.groups.starpost0.add(fMesh)
   // M14F (#158): shared 256px satin peacock lacquer field framing all 20 M14 enamel bays.
   const lGeo=new T.BufferGeometry()
   lGeo.setAttribute('position',new T.Float32BufferAttribute(lacqPos,3))
   lGeo.setAttribute('normal',new T.Float32BufferAttribute(lacqNrm,3))
   lGeo.setAttribute('color',new T.Float32BufferAttribute(lacqRgb,3))
   lGeo.setAttribute('uv',new T.Float32BufferAttribute(lacqUv,2))
   const lMat=new T.MeshStandardMaterial({
     color:'#ffffff',
     vertexColors:true,
     map:loadM14(m14LacquerUrl,T.SRGBColorSpace),
     emissive:'#ffffff',emissiveIntensity:.42,
     roughness:.34,metalness:.08,side:T.FrontSide
   })
   lMat.customProgramCacheKey=()=>'diffuse-emissive-v1'
   lMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;')}
   const lMesh=new T.Mesh(lGeo,lMat)
   lMesh.name='Star Post | peacock lacquer surround (M14F)'
   ctx.groups.starpost0.add(lMesh)
 }

 group('night0')
}
