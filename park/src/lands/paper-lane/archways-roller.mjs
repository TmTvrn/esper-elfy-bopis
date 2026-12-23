// The Archways roller robot on a plinth (products 294-295) in the Paper Lane houses, level 2.
// Canvas plates are drawn in code; no source image is copied.
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import {roundedRectPath} from '../../core/canvas.mjs'
import {F2,FONT,BLACK} from '../../props/wall-display-kit.mjs'

// ---- Archways (#294): chunky lime lettering, stone outline ----------------------------------------------------------
function awWord(a,W,H){
 a.fillStyle='#2b2f38';roundedRectPath(a,0,0,W,H,H*.2);a.fill()
 a.textAlign='center';a.textBaseline='middle';a.lineJoin='round';a.font=`900 ${H*.66}px ${BLACK}`
 a.strokeStyle='#14161c';a.lineWidth=H*.16;a.strokeText('ARCHWAYS',W/2,H*.52,W*.92);a.fillStyle='#a8dd2a';a.fillText('ARCHWAYS',W/2,H*.52,W*.92)
 a.fillStyle='rgba(255,255,255,.28)';a.fillRect(W*.06,H*.26,W*.88,H*.04)
}
function awTag(a,W,H){a.fillStyle='#e8e4d8';roundedRectPath(a,0,0,W,H,H*.2);a.fill();a.fillStyle='#2b2f38';a.font=`900 ${H*.3}px ${FONT}`;a.textAlign='center';a.textBaseline='middle';a.fillText('ROLLER BOT',W/2,H*.35,W*.9);a.font=`700 ${H*.2}px ${FONT}`;a.fillStyle='#e8751a';a.fillText('follows the path',W/2,H*.7,W*.9)}

export function buildArchwaysRoller(kit){
 const {tube}=ctx
 const {disp}=kit
 const ARCH={x:17.4,z:3.1,face:'N'}
 {
  const d=disp(ARCH.x,ARCH.z,ARCH.face,F2)
  d.b(0,.3,0,.9,.6,.56,'#6e707a');d.b(0,.3,.56,.96,.66,.05,'#4a4c56')                   // stone plinth (body 0..0.56, front d=0.60; cap 0.56..0.61, front d=0.63)
  d.b(0,.3,.61,.9,.58,.02,'#7ab648')                                                      // moss top (0.61..0.63; top surface = 0.63 m)
  d.b(0,.604,.205,.75,.008,.15,'#2b2f38');d.pl('awword',768,160,awWord,0,.612,.28,.8,.17)
  d.b(.22,.604,.058,.27,.008,.084,'#c8c2b4');d.pl('awtag',384,128,awTag,.22,.612,.1,.3,.1)
  // winding stone path across the top (0.63..0.642), staying inside the moss and clear of the grounded wheels
  for(let i=0;i<5;i++){const a=-.32+i*.14,dd=.12+i*.1+sin(i*1.3)*.05;d.b(a,dd+.05,.63,.15,.12,.012,'#d8d2c0')}
  // N50 remodel (geometry, Neon study as the modelling reference; #294 proportions kept): a tall egg-like orange shell on a low belly with a delicate lit
  // amber seam, a small brass monocular lens, a short bulb antenna, and THREE ribbed plum wheels: 1 front, 2 rear (as #294; Neon reversed this).
  // The pod is turned a quarter toward the viewer. Local axes: l across, f forward, y up from the moss (0.63 m top; G=0.628 gives 2 mm tread bite). k scales the whole pod.
  const k=1.1,A=.04,D=.3,G=.628,T=.85,FA=-sin(T),FD=cos(T),RA=cos(T),RD=sin(T)
  const L=(l,f,y)=>[A+k*(l*RA+f*FA),D+k*(l*RD+f*FD),G+k*y]
  const SH='#e8751a', BELLY='#c95f10', BRASS2='#c9a24a', PLUM='#4a2a62', RIB='#6b4688'
  d.s('seed',...L(0,0,.17),.2*k,.075*k,.2*k,BELLY)                                     // belly, clear of the moss
  d.s('dome',...L(0,0,.17),.195*k,.27*k,.195*k,SH)                                      // tall egg-like upper shell
  d.s('seed',...L(-.05,-.03,.33),.09*k,.08*k,.09*k,'#f58a2c')                           // soft shoulder highlight
  d.p(L(0,0,0)[0],L(0,0,0)[1],G+.163*k,.205*k,.014*k,'#ffb830',true)                    // amber seam, lit
  // monocular: slim brass tube set into the front of the shell, dark amber glass at its end
  d.bm(...L(0,.13,.27),...L(0,.25,.29),.04*k,BRASS2);d.bm(...L(0,.225,.285),...L(0,.255,.29),.052*k,'#8a6a22')
  d.s('seed',...L(0,.262,.292),.03*k,.03*k,.018*k,'#3a2410');d.s('seed',...L(0,.272,.294),.019*k,.019*k,.01*k,'#e6a83a',true)
  // antenna: brass collar, springy black stalk, warm bulb
  d.s('seed',...L(.05,-.06,.435),.03*k,.012*k,.03*k,BRASS2)
  d.tb([L(.05,-.06,.44),L(.05,-.05,.5),L(.065,-.03,.545),L(.09,-.01,.57)],.007,'#1c1820',false,true)
  d.s('seed',...L(.09,-.01,.585),.02*k,.02*k,.02*k,'#ffd27a',true)
  // wheels: ribbed plum tyres (core + symmetric raised rings), brass hubs + axle pins, grounded contact shadow collars on the 0.63 m moss deck,
  // and brass struts/fork joining hubs cleanly to the belly. Rear pair at l = +-.21, front single wheel on a braced fork.
  const R=.075
  const wheel=(l,f,w)=>{
    const hw=w/2,[wa,wd]=L(l,f,0),rPad=hw*k+.0055
    d.p(wa,wd,.63,rPad,.0035,'#3f6324')                                                 // outer compressed-moss shadow collar
    d.p(wa,wd,.6305,rPad-.01,.004,'#263c16')                                            // inner tyre contact occlusion pad
    d.bm(...L(l-hw,f,R),...L(l+hw,f,R),R*k*.93,PLUM)
    for(const o of [-.68,-.23,.23,.68])d.bm(...L(l+o*hw-.006,f,R),...L(l+o*hw+.006,f,R),R*k,RIB)
    d.bm(...L(l-hw-.016,f,R),...L(l+hw+.016,f,R),.03*k,BRASS2)
    d.bm(...L(l-hw-.02,f,R),...L(l+hw+.02,f,R),.015*k,'#8a6a22')
  }
  for(const sg of [-1,1]){
    wheel(sg*.21,-.1,.07)
    d.bm(...L(sg*.11,-.09,.145),...L(sg*.162,-.1,R),.013*k,BRASS2)
    d.s('seed',...L(sg*.135,-.095,.122),.022*k,.018*k,.022*k,'#8a6a22')                 // belly strut socket collar
    d.s('seed',...L(sg*.162,-.1,R),.022*k,.022*k,.022*k,BRASS2)                         // inner hub axle knuckle
  }
  wheel(0,.27,.06)
  for(const sg of [-1,1]){
    d.bm(...L(sg*.042,.11,.14),...L(sg*.046,.27,R),.011*k,BRASS2)
    d.s('seed',...L(sg*.046,.27,R),.018*k,.018*k,.018*k,BRASS2)                         // front fork axle boss
  }
  d.bm(...L(-.043,.155,.123),...L(.043,.155,.123),.01*k,BRASS2)                         // front fork cross-brace
 }
}
