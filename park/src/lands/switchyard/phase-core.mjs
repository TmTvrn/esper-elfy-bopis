// The Phase Core dial controller at the east end of the Relay Works north wall. Product sheets #380-381.
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import {word,rr,rig,lamp,pool} from '../../props/posed-display-kit.mjs'

const PI=Math.PI
const F0=ctx.D.levels['0']+.08
// #380 nameplate: silver italic on black with a gold border.
const phasePlate=(a,W,H)=>{
 a.fillStyle='#e0a526';rr(a,0,0,W,H,H*.3);a.fill()
 a.fillStyle='#0e0e12';rr(a,H*.08,H*.08,W-H*.16,H-H*.16,H*.24);a.fill()
 const g=a.createLinearGradient(0,H*.2,0,H*.8);g.addColorStop(0,'#ffffff');g.addColorStop(.5,'#b8bcc6');g.addColorStop(1,'#eef0f5')
 a.save();a.transform(1,0,-.22,1,H*.12,0)
 word(a,'PHASE CORE',W*.5,H*.52,H*.56,g,'#050507',H*.06,'italic 900')
 a.restore()
}

//  #380-381 PHASE CORE (the Fuzion badge #381 stays a reference; no wrench, no truck, no maker's name drawn). Level 0, G1 Relay Works,
//  east end of the G1/W north wall run. The refinement is around the dial: a bezel and recess, a split rough/brushed cog, a lit
//  amber seam that runs up the panel to a pair of glowing eyes, gold zigzag side trim, gold pointer triangles, screws and the roll arch.
export function buildPhaseCore(){
  const g=rig('toys40',-6.2,F0,80.1,{yaw:-PI/2})      // forward = south, left = east
  const {K,M,TU,mesh,plate}=g
  const BLK='#1e1d22', GOLD='#f0b429', AMB='#ffa31a', cy=1.25
  K('box',0,.2,0,1.0,.4,1.9,'#14131a');K('box',0,.41,0,1.04,.03,1.94,GOLD)
  K('box',.52,.08,0,.02,.03,1.9,AMB,true)
  K('box',0,1.12,0,.26,1.45,1.5,BLK)                                                   // panel slab u .4 .. 1.85
  for(const sd of [-1,1]){
   K('box',.04,1.2,sd*.88,.46,1.25,.26,'#26252b');K('box',.2,1.27,sd*.88,.06,.9,.2,BLK)   // shoulders
   // zigzag gold trim on the shoulders
   K('box',.28,1.45,sd*.88,.03,.34,.035,GOLD);K('box',.28,1.22,sd*.78,.03,.3,.035,GOLD,false,sd*.9)
   K('box',.28,.98,sd*.9,.03,.3,.035,GOLD,false,-sd*.9)
  }
  K('box',.14,cy,0,.06,1.0,1.0,'#2a292f')                                              // face plate
  // bezel, recess, the split cog
  M([.17,cy,0],[.2,cy,0],.5,'#111116');M([.2,cy,0],[.24,cy,0],.43,'#050507')
  K('half',.27,cy,0,.68,.34,.12,'#3d3c42',false,0,PI/2,PI/2)                          // half-disc seen on the viewer's left (dark, rough): flat edge on the seam
  K('half',.27,cy,0,.68,.34,.12,'#d3d6dc',false,0,PI/2,-PI/2)                         // half-disc on the viewer's right (brushed silver)
  for(let i=0;i<18;i++){const t=i*2*PI/18+.17, silver=cos(t)>0
   K('box',.28,cy+.355*sin(t),.355*cos(t),.13,.1,.12,silver?'#eef0f5':'#46454c',false,t-PI/2)}
  // the amber seam: an S through the dial, continuing as two lit channels up to the eyes and one down to the pointers
  TU([[.33,cy-.4,0],[.35,cy-.22,.06],[.35,cy-.05,-.06],[.35,cy+.12,.07],[.35,cy+.28,-.05],[.33,cy+.42,0]],.032,'#ffb21e',true,true)
  TU([[.31,cy-.4,0],[.33,cy-.22,.06],[.33,cy-.05,-.06],[.33,cy+.12,.07],[.33,cy+.28,-.05],[.31,cy+.42,0]],.052,'#c85a00',true,true)
  for(const sd of [-1,1]){K('box',.27,1.72,sd*.03,.03,.38,.025,AMB,true);K('box',.27,.62,sd*.03,.03,.1,.025,AMB,true)}
  // pointers and screws
  K('tri',.3,cy-.43,0,.17,.17,.04,GOLD,false,0,PI/2,PI);K('tri',.22,.66,0,.14,.1,.04,GOLD,false,0,PI/2,0)
  for(const [l,u] of [[-.46,.55],[.46,.55],[-.46,1.8],[.46,1.8]])K('post',.19,u,l,.04,.03,.04,'#4a4a52',false,0,0,PI/2)
  plate('pcplate',640,128,phasePlate,.19,.5,0,1.0,.16,PI/2)
  // roll arch and the eyes behind it
  TU([[-.03,1.82,-.62],[-.05,2.22,-.5],[-.08,2.5,0],[-.05,2.22,.5],[-.03,1.82,.62]],.065,'#26252b',false,true)
  for(const sd of [-1,1]){K('box',-.03,1.86,sd*.62,.2,.1,.14,GOLD);K('box',-.05,2.2,sd*.5,.17,.05,.15,GOLD,false,0,0,sd*.2)}
  for(const sd of [-1,1]){
   K('seed',.04,2.0,sd*.25,.06,.1,.17,AMB,true);K('seed',.07,2.0,sd*.25,.045,.06,.1,'#fff1c4',true)
   K('box',.08,2.2,sd*.27,.03,.05,.28,'#14131a',false,sd*.38)
  }
  pool('night0',-6.2,F0+.02,80.9,1.6,AMB,.22);lamp('night0',-6.2,F0+1.7,79.4,'#ffa31a',3,5)
}
