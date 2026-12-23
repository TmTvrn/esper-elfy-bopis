// Peppermoon charm tower (products 291-293) by the backpacks, level 2.
import {tau} from '../../core/scene-context.mjs'
import pmHead from '../../../assets/logos/peppermoon-header.jpg?inline'    // 2:1
import {F2,star,header} from '../../props/wall-display-kit.mjs'

function starTag(a,W,H){
 a.fillStyle='#8a6a2e';a.beginPath();a.arc(W/2,H/2,W*.48,0,tau);a.fill();a.fillStyle='#c9a24a';a.beginPath();a.arc(W/2,H/2,W*.42,0,tau);a.fill()
 a.fillStyle='#8a6a2e';star(a,W/2,H/2,W*.36,W*.08,8);a.fill();a.fillStyle='#e8c870';star(a,W/2,H/2,W*.3,W*.07,8);a.fill()
}

export function buildPeppermoonCharms(kit){
 const {disp,lvl}=kit
 const PEP={x:24.75,z:36.25,face:'S'}
 lvl('toys32')
 {
  const d=disp(PEP.x,PEP.z,PEP.face,F2)
  const VEL='#7a1a3a', CREAM='#f4ead2', BRASS='#c9a24a', NAVY='#16224f'
  d.p(0,.3,0,.3,.05,VEL);d.p(0,.3,.05,.22,.03,'#5a1030')                                 // velvet base disc
  d.p(0,.3,.08,.022,1.645,BRASS)                                                         // brass pole (seated into header at 1.72)
  d.b(0,.3,1.72,.82,.05,.46,NAVY);d.b(0,.3,1.72,.86,.03,.5,'#0c1233')                   // header board (faces the aisle)
  d.pl2(pmHead,0,.34,1.95,.8,.4)
  // tiny daypack on a ledge, with the charm dangling from its zip pull
  d.b(0,.3,.82,.56,.36,.04,'#d8c9a8')                                                    // ledge (0.82..0.86, supports daypack and lower charm)
  d.b(0,.3,.86,.26,.14,.3,'#2c4aa0');d.b(0,.3,.86,.2,.03,.16,'#3a5cc0');d.b(0,.3,.97,.14,.03,.16,'#3a5cc0')
  d.b(-.1,.3,.9,.025,.14,.2,'#0c1233');d.b(.1,.3,.9,.025,.14,.2,'#0c1233')              // straps
  d.b(0,.3,1.12,.08,.03,.02,'#0c1233')
  d.s('seed',0,.38,1.0,.012,.012,.012,BRASS)
  // charm builder: velvet pouch, cream crescent light, brass clip and star medallion on a chain
  const charm=(a,dd,y)=>{
   d.s('seed',a,dd,y-.02,.012,.018,.012,BRASS)                                          // clip
   d.bm(a,dd,y-.03,a,dd,y-.11,.004,BRASS)
   d.s('round',a,dd,y-.2,.075,.085,.075,VEL);d.s('round',a,dd,y-.21,.06,.075,.06,'#a02a52')     // pouch
   // crescent: a cream disc with the pouch colour biting a round bite out of it
   d.s('seed',a,dd+.058,y-.2,.056,.056,.02,'#fff1c4',true);d.s('seed',a+.022,dd+.07,y-.195,.05,.05,.02,'#8a2040')
   d.s('seed',a+.018,dd+.07,y-.2,.016,.016,.01,'#ffd68a',true)                          // warm glow in the hollow
   d.bm(a,dd,y-.28,a,dd,y-.34,.004,BRASS)
   d.pl('pmstar',128,128,starTag,a,dd+.012,y-.39,.1,.1)
  }
  for(const [a,y] of [[-.28,1.52],[.28,1.38],[0,1.22]]){d.bm(0,.3,y+.02,a,.3,y+.02,.012,BRASS);d.s('seed',a,.3,y+.02,.02,.02,.02,BRASS);charm(a,.3,y)}
  d.s('seed',0,.3,1.725,.03,.03,.03,BRASS)
  charm(-.12,.38,.82)
  d.bm(0,.3,.28,0,.495,.28,.01,BRASS)                                                    // standoff rod supporting front placard
  d.pl('pmplate',640,110,(a,w,h)=>header(a,w,h,'BACKPACK CHARMS','#f4ead2','#4a1f4a','#c0305a','MOON LIGHT AND STAR TAG'),0,.5,.28,.6,.1)
 }
}
