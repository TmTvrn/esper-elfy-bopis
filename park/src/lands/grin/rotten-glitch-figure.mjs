// The Rotten Glitch figure on a plinth beside the curio run of Grin Theatre (level G, x -37.5..-36.3, z 70.3..71.5).
// Product 323.
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import * as T from 'three'
import {PI} from '../../core/math.mjs'
import {rrect,frame,localGroup,pmat,extrudeCentered} from '../../props/shop-frame.mjs'

const G=ctx.D.levels['G']+.08
// ================================================================================================================
// ROTTEN GLITCH (#323 centre figure). Studio character from Save Sparky; the pack and the black card are dropped.
// A stepped purple glass chip with orange traces, a dark screen with one yellow pixel eye and a red pixel grin, silver legs.
// ================================================================================================================
function glitch(f){
 const root=localGroup(f), U=.043, TILT=.18, RISER=.12, PIVY=.125
 const mShell=pmat('rg-shell',()=>new T.MeshStandardMaterial({color:'#a84dff',emissive:'#7b2cbf',emissiveIntensity:.85,roughness:.14,metalness:.06,transparent:true,opacity:.70}))
 const mTier=pmat('rg-tier',()=>new T.MeshStandardMaterial({color:'#c06cff',emissive:'#8c32e6',emissiveIntensity:.92,roughness:.15,metalness:.06,transparent:true,opacity:.78}))
 const mCore=pmat('rg-core',()=>new T.MeshStandardMaterial({color:'#d075ff',emissive:'#9d34ff',emissiveIntensity:1.0,roughness:.26,metalness:.04}))
 const mBacklight=pmat('rg-back',()=>new T.MeshBasicMaterial({color:'#d87eff'}))
 const mRim=pmat('rg-rim',()=>new T.MeshStandardMaterial({color:'#d28aff',emissive:'#9333ea',emissiveIntensity:.90,roughness:.16,metalness:.08,transparent:true,opacity:.88}))
 const mScreen=pmat('rg-scr',()=>new T.MeshStandardMaterial({color:'#06040c',roughness:.08,metalness:.20}))
 const mSheen=pmat('rg-sheen',()=>new T.MeshBasicMaterial({color:'#5d4b88',transparent:true,opacity:.22}))
 const mEye=pmat('rg-eye',()=>new T.MeshBasicMaterial({color:'#ffef4a'}))
 const mEyeGlow=pmat('rg-eye-g',()=>new T.MeshBasicMaterial({color:'#ffb81c'}))
 const mRedOut=pmat('rg-red-o',()=>new T.MeshBasicMaterial({color:'#c90e3a'}))
 const mRed=pmat('rg-red',()=>new T.MeshBasicMaterial({color:'#ff2e55'}))
 const mRedHot=pmat('rg-red-h',()=>new T.MeshBasicMaterial({color:'#ff9eb0'}))
 const mIC=pmat('rg-ic',()=>new T.MeshStandardMaterial({color:'#161420',roughness:.54,metalness:.10}))
 const mGold=pmat('rg-gold',()=>new T.MeshStandardMaterial({color:'#ffbe3b',emissive:'#d99b1e',emissiveIntensity:.45,roughness:.22,metalness:.38}))
 const mSilver=pmat('rg-silv',()=>new T.MeshStandardMaterial({color:'#e0e6f0',emissive:'#3b4458',emissiveIntensity:.28,roughness:.22,metalness:.46}))
 const mLedCyan=pmat('rg-led-c',()=>new T.MeshBasicMaterial({color:'#3cf6ff'}))
 const mLedLime=pmat('rg-led-l',()=>new T.MeshBasicMaterial({color:'#a8ff3e'}))
 const mRiserLo=pmat('rg-rlo',()=>new T.MeshStandardMaterial({color:'#141028',emissive:'#221242',emissiveIntensity:.30,roughness:.46,metalness:.18}))
 const mRiserHi=pmat('rg-rhi',()=>new T.MeshStandardMaterial({color:'#1c1636',emissive:'#2e1658',emissiveIntensity:.35,roughness:.38,metalness:.20}))
 const mRiserPad=pmat('rg-rpad',()=>new T.MeshStandardMaterial({color:'#0f0c1e',roughness:.52,metalness:.15}))
 const mRiserGlow=pmat('rg-rglow',()=>new T.MeshBasicMaterial({color:'#b84dff'}))
 const mRiserGlowHi=pmat('rg-rglow2',()=>new T.MeshBasicMaterial({color:'#d470ff'}))

 // Sleek dark stepped arcade pedestal riser (+0.18 m world height inside the existing 0.9 m plinth footprint)
 const riserLo=new T.Mesh(new T.BoxGeometry(.54,.064,.58),mRiserLo); riserLo.position.y=.032; root.add(riserLo)
 const riserTrimLo=new T.Mesh(new T.BoxGeometry(.556,.008,.596),mRiserGlow); riserTrimLo.position.y=.062; root.add(riserTrimLo)
 const riserHi=new T.Mesh(new T.BoxGeometry(.42,.056,.48),mRiserHi); riserHi.position.y=.092; root.add(riserHi)
 const riserTrimHi=new T.Mesh(new T.BoxGeometry(.436,.008,.496),mRiserGlowHi); riserTrimHi.position.y=.118; root.add(riserTrimHi)
 const riserPad=new T.Mesh(new T.BoxGeometry(.40,.004,.46),mRiserPad); riserPad.position.y=.119; root.add(riserPad)

 // Tilted microchip housing sub-group (sly clockwise lean toward viewer's right: +gz)
 const body=new T.Group()
 body.position.set(0,RISER+PIVY,0); body.rotation.x=TILT; root.add(body)

 // Multi-tier chunky stepped translucent-purple microchip housing (real 3D pixel depth)
 const scaleU=pts=>pts.map(([u,v])=>[u*U,v*U])
 const outerPts=scaleU([
  [-3.2,0],[3.4,0],[3.4,1],[4.2,1],[4.2,2.2],[4.8,2.2],[4.8,6.2],[4,6.2],[4,8.2],[3.2,8.2],
  [3.2,12.2],[2,12.2],[2,10.6],[1.2,10.6],[1.2,11.2],[.3,11.2],[.3,9.8],[-2.8,9.8],
  [-2.8,8.8],[-3.8,8.8],[-3.8,7.2],[-4.8,7.2],[-4.8,2.6],[-4,2.6],[-4,1],[-3.2,1]
 ])
 const shell=new T.Mesh(extrudeCentered(outerPts,.126,.008,2),mShell)
 shell.rotation.y=-PI/2; body.add(shell)

 // Bright emissive neon-purple/magenta inner core + self-lit backlight spine so the translucent steps glow vividly day & night
 const innerPts=scaleU([
  [-2.6,.65],[2.8,.65],[2.8,1.5],[3.6,1.5],[3.6,2.7],[4.1,2.7],[4.1,5.7],[3.4,5.7],[3.4,7.7],[2.6,7.7],
  [2.6,11.5],[2.2,11.5],[2.2,9.2],[-2.2,9.2],[-2.2,8.2],[-3.2,8.2],[-3.2,6.6],[-4.1,6.6],
  [-4.1,3.1],[-3.4,3.1],[-3.4,1.5],[-2.6,1.5]
 ])
 const core=new T.Mesh(extrudeCentered(innerPts,.074,.005,1),mCore)
 core.rotation.y=-PI/2; core.position.x=.006; body.add(core)
 const backLit=new T.Mesh(extrudeCentered(innerPts,.044,.003,1),mBacklight)
 backLit.rotation.y=-PI/2; backLit.position.x=.010; backLit.scale.set(.92,.92,1); body.add(backLit)

 // Raised front stepped pixel plateau giving multi-tier 3D face depth
 const tierPts=scaleU([
  [-2.8,.45],[3,.45],[3,1.4],[3.9,1.4],[3.9,6],[3.3,6],[3.3,8],[2.7,8],[2.7,9.5],
  [-2.5,9.5],[-2.5,8.4],[-3.5,8.4],[-3.5,6.8],[-4.3,6.8],[-4.3,2.9],[-3.5,2.9],[-3.5,1.4],[-2.8,1.4]
 ])
 const tier=new T.Mesh(extrudeCentered(tierPts,.018,.004,2),mTier)
 tier.rotation.y=-PI/2; tier.position.x=-.060; body.add(tier)

 // Glossy black recessed screen face + raised glowing purple bezel + enlarged self-lit yellow square pixel eye
 const su=.28*U, sv=5.55*U, sw=4.05*U, sh=4.00*U
 const scrRim=new T.Mesh(extrudeCentered(rrect(-2.28*U,2.28*U,-2.25*U,2.25*U,.30*U),.022,.004,2,[rrect(-2.02*U,2.02*U,-1.98*U,1.98*U,.24*U)]),mRim)
 scrRim.rotation.y=-PI/2; scrRim.position.set(-.068,sv,su); body.add(scrRim)
 const scr=new T.Mesh(extrudeCentered(rrect(-sw/2,sw/2,-sh/2,sh/2,.24*U),.014,.003,2),mScreen)
 scr.rotation.y=-PI/2; scr.position.set(-.064,sv,su); body.add(scr)
 const sheen=new T.Mesh(new T.BoxGeometry(.002,sh*.20,sw*.48),mSheen)
 sheen.position.set(-.0715,sv+sh*.31,su-sw*.10); sheen.rotation.x=-.35; body.add(sheen)
 // 1 enlarged (~1.6x) pure self-lit bright yellow square pixel eye with warm halo bevel on viewer's right inside screen
 const eu=su+.82*U, ev=sv-.05*U
 const eyeGlow=new T.Mesh(new T.BoxGeometry(.006,1.92*U,1.92*U),mEyeGlow); eyeGlow.position.set(-.0725,ev,eu); body.add(eyeGlow)
 const eye=new T.Mesh(new T.BoxGeometry(.007,1.68*U,1.68*U),mEye); eye.position.set(-.0755,ev,eu); body.add(eye)

 // 6-pixel crooked glowing neon-red/coral LED smile (~1.5x bolder & wider) across lower translucent housing
 const smile=[[-2.75,2.72],[-1.68,1.98],[-.58,1.40],[.55,1.38],[1.62,1.94],[2.62,2.62]]
 for(const [u,v] of smile){
  const g0=new T.Mesh(new T.BoxGeometry(.007,1.04*U,1.04*U),mRedOut); g0.position.set(-.0725,v*U,u*U); body.add(g0)
  const g1=new T.Mesh(new T.BoxGeometry(.008,.92*U,.92*U),mRed); g1.position.set(-.0755,v*U,u*U); body.add(g1)
  const g2=new T.Mesh(new T.BoxGeometry(.005,.50*U,.50*U),mRedHot); g2.position.set(-.0782,v*U,u*U); body.add(g2)
 }

 // Surface-mount black IC chips with metallic silver pins on all 4 sides + crisp tiny glowing status LEDs
 const icChip=(u,v,sz,ledMat)=>{
  const g=new T.Group(); g.position.set(-.075,v*U,u*U)
  g.add(new T.Mesh(new T.BoxGeometry(.020,sz*U,sz*U),mIC))
  const top=new T.Mesh(new T.BoxGeometry(.006,sz*.84*U,sz*.84*U),mIC); top.position.x=-.011; g.add(top)
  const led=new T.Mesh(new T.BoxGeometry(.006,sz*.18*U,sz*.18*U),ledMat); led.position.set(-.0145,sz*.24*U,-sz*.24*U); g.add(led)
  for(const k of [-.33,-.11,.11,.33]){
   const pV=new T.Mesh(new T.BoxGeometry(.012,sz*.22*U,.007),mSilver)
   pV.position.set(.003,sz*.56*U,k*sz*U); g.add(pV)
   const pV2=pV.clone(); pV2.position.y=-sz*.56*U; g.add(pV2)
   const pH=new T.Mesh(new T.BoxGeometry(.012,.007,sz*.22*U),mSilver)
   pH.position.set(.003,k*sz*U,sz*.56*U); g.add(pH)
   const pH2=pH.clone(); pH2.position.z=-sz*.56*U; g.add(pH2)
  }
  body.add(g)
 }
 icChip(-2.90,7.75,1.48,mLedCyan)
 icChip(3.62,4.05,1.24,mLedLime)

 // Gold SMD rectangular components above screen + silver SMD capacitor + glowing cyan/lime status LEDs
 for(const [u,v,ledMat] of [[-.45,9.08,mLedCyan],[-.35,8.44,mLedLime]]){
  const smd=new T.Mesh(new T.BoxGeometry(.014,.36*U,1.02*U),mGold); smd.position.set(-.074,v*U,u*U); body.add(smd)
  for(const s of [-1,1]){
   const cap=new T.Mesh(new T.BoxGeometry(.015,.38*U,.14*U),mSilver); cap.position.set(-.074,v*U,(u+s*.48)*U); body.add(cap)
  }
  const led=new T.Mesh(new T.BoxGeometry(.006,.18*U,.24*U),ledMat); led.position.set(-.0815,v*U,u*U); body.add(led)
 }
 const smdS=new T.Mesh(new T.BoxGeometry(.014,.50*U,.50*U),mSilver); smdS.position.set(-.074,1.36*U,2.90*U); body.add(smdS)
 const smdSLed=new T.Mesh(new T.BoxGeometry(.006,.20*U,.20*U),mLedCyan); smdSLed.position.set(-.0815,1.36*U,2.90*U); body.add(smdSLed)

 // Brightened metallic gold PCB circuit traces with 45° routing bends + silver solder beads + glowing status LEDs
 const trace=pts=>{
  const cp=new T.CurvePath()
  for(let i=1;i<pts.length;i++) cp.add(new T.LineCurve3(new T.Vector3(-.0705,pts[i-1][1]*U,pts[i-1][0]*U),new T.Vector3(-.0705,pts[i][1]*U,pts[i][0]*U)))
  body.add(new T.Mesh(new T.TubeGeometry(cp,pts.length*6,.0048,6,false),mGold))
 }
 trace([[-2.90,6.9],[-2.90,6.1],[-3.75,5.2],[-3.75,3.8],[-3.35,3.15],[-3.35,1.25],[-1.95,.82],[-.45,.66]])
 trace([[-2.40,6.9],[-2.40,5.4],[-3.20,4.6],[-3.20,3.8]])
 trace([[-2.55,9.08],[-1.05,9.08],[1.25,9.08]])
 trace([[-2.55,8.44],[-.90,8.44],[2.45,8.44],[3.45,7.45],[3.45,5.0]])
 trace([[3.45,3.25],[2.90,1.36],[2.10,.76],[1.05,.76]])
 for(const [u,v] of [[-2.55,9.08],[-3.20,4.6],[-3.35,2.0],[2.10,.76],[1.20,.76]]){
  const via=new T.Mesh(new T.SphereGeometry(.0095,10,8),mSilver); via.position.set(-.072,v*U,u*U); body.add(via)
 }
 for(const [u,v,ledMat] of [[-3.75,4.55,mLedLime],[3.45,7.45,mLedCyan]]){
  const nodeLed=new T.Mesh(new T.SphereGeometry(.0105,10,8),ledMat); nodeLed.position.set(-.0735,v*U,u*U); body.add(nodeLed)
 }
 for(const [u,v] of [[-.45,.66],[1.25,9.08],[.25,9.08]]){
  const pad=new T.Mesh(new T.TorusGeometry(.0095,.0034,6,12),mGold); pad.rotation.y=PI/2; pad.position.set(-.072,v*U,u*U); body.add(pad)
 }

 // Four sturdy bent metallic silver microchip-pin legs planted cleanly on top of the stepped arcade riser (y = RISER)
 const legs=[[-3.35,.85,-.016,-.10],[-1.55,.10,-.006,-.04],[1.35,.10,.006,.04],[2.85,.10,.016,.10]]
 for(const [ua,va,zOff,yaw] of legs){
  const yTop=PIVY+(va*U)*cos(TILT)-(ua*U)*sin(TILT)
  const zTop=(va*U)*sin(TILT)+(ua*U)*cos(TILT)
  const pinPts=[
   [.018,yTop+.016],[-.044,yTop-.022],[-.050,.016],[-.104,.015],
   [-.104,0],[-.032,0],[-.026,yTop-.036],[.022,yTop-.002]
  ]
  const leg=new T.Mesh(extrudeCentered(pinPts,.030,.0025,2),mSilver)
  leg.position.set(0,RISER,zTop+zOff); leg.rotation.y=yaw; root.add(leg)
 }
}
export function buildRottenGlitchFigure(){
 const x0=-37.5, x1=-36.3, z0=70.3, z1=71.5, cx=(x0+x1)/2, cz=(z0+z1)/2
 ctx.group('art3G')
 ctx.put('box',cx,G+.17,cz,x1-x0,.34,z1-z0,'#14102a',0,0,0,false)
 ctx.put('box',cx,G+.347,cz,x1-x0+.04,.014,z1-z0+.04,'#c040ff',0,0,0,true)
 ctx.put('box',x0+.05,G+1.15,cz,.05,1.6,z1-z0,'#241a4a',0,0,0,false)                  // dark panel behind, so the lit chip reads
 ctx.put('box',x0+.075,G+1.7,cz,.01,.05,z1-z0-.1,'#ff2f4f',0,0,0,true)
 ctx.put('box',x0+.075,G+.62,cz,.01,.03,z1-z0-.1,'#c040ff',0,0,0,true)
 const f=frame(cx+.05,G+.35,cz,PI,1.5,'art3G'); glitch(f)
 ctx.sign('Rotten Glitch',cx,G+.15,z1+.01,.9,.18,'#14102a',PI,'#b6ff3c')
 ctx.sign('Rotten Glitch',cx,G+.15,z0-.01,.9,.18,'#14102a',0,'#b6ff3c')
}
