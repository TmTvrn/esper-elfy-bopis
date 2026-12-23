// Pop Ops Cloud Stack working sample (product 306) in the High Orchard, level 2: one frame mid-release.
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import {roundedRectPath} from '../../core/canvas.mjs'
import {F2,FONT,BLACK,star} from '../../props/wall-display-kit.mjs'
import {tau} from '../../core/math.mjs'

const PI=Math.PI
function poStarTop(a,W,H){a.clearRect(0,0,W,H);a.fillStyle='#8a1010';a.beginPath();a.arc(W/2,H/2,W*.48,0,tau);a.fill();a.fillStyle='#e03030';a.beginPath();a.arc(W/2,H/2,W*.42,0,tau);a.fill();a.fillStyle='#ffd23a';star(a,W/2,H/2,W*.3,W*.12,5);a.fill()}
function poPlacard(a,W,H){
 a.fillStyle='#16224a';roundedRectPath(a,0,0,W,H,H*.12);a.fill();a.strokeStyle='#e03030';a.lineWidth=H*.05;a.stroke()
 a.fillStyle='#efe4cc';a.textAlign='center';a.textBaseline='middle';a.font=`900 ${H*.28}px ${BLACK}`;a.fillText('WORKING SAMPLE',W/2,H*.3,W*.9)
 a.font=`700 ${H*.17}px ${FONT}`;a.fillStyle='#ffd23a';a.fillText('1 CRANK THE STACK DOWN   2 PRESS THE STAR',W/2,H*.6,W*.94)
 a.fillStyle='#8f98ab';a.fillText('STAND CLEAR, IT POPS UP',W/2,H*.83,W*.9)
}

export function buildCloudStack(kit){
 const {box}=ctx
 const {disp,lvl}=kit
 const CLOUD={x:32.85,z:41.2,face:'S'}
 lvl('toys32')
 {
  const d=disp(CLOUD.x,CLOUD.z,CLOUD.face,F2)
  const CH='#43434d', RED='#e02a2a', DRED='#a31717'
  d.b(0,.4,0,.9,.7,.78,'#16224a');d.b(0,.4,.78,.96,.76,.04,'#8f98ab');d.b(0,.04,.04,.9,.04,.7,'#e03030')    // sample table
  d.pl('poplate',768,200,poPlacard,0,.775,.38,.84,.22)
  // base: octagonal steel plinth, star button on the face, crank on the side
  d.p(0,.4,.82,.3,.1,CH);d.p(0,.4,.92,.26,.05,'#2a2a30')
  for(let i=0;i<8;i++){const an=i*tau/8+PI/8;d.s('box',.285*sin(an),.4+.285*cos(an),.86,.12,.1,.08,'#5a5a66',false,[0,-an,0])}
  d.p(0,.67,.82,.085,.165,'#a31717');d.p(0,.67,.975,.07,.025,RED)
  d.fl('postar',128,128,poStarTop,0,.67,1.002,.14,.14)
  d.p(.28,.4,.9,.03,.14,'#2a2a30')
  d.bm(.3,.4,1.0,.43,.4,.9,.014,'#c8ced6');d.s('seed',.44,.4,.9,.035,.035,.035,'#e03030')            // crank arm and knob, mid turn
  // the stack: nine red rings on an inner bellows core, half extended
  d.p(0,.4,.97,.115,.49,'#7a1010')
  for(let i=0;i<9;i++){const y=.99+i*.052;d.p(0,.4,y,.17,.035,i%2?DRED:RED)}
  d.p(0,.4,1.46,.19,.05,'#2a2a30')
  // three glowing rings travelling up the column
  for(const y of [1.18,1.36,1.58]){d.s('band',0,.4,y,.27,.27,.27,'#ffb02a',true,[PI/2,0,0])}
  // frozen burst: dark rock puffs and ember sparks flung up and out, no mushroom cap
  const rock=['#34343c','#46464f','#2a2a30']
  for(let i=0;i<16;i++){const an=i*2.399,r=.1+.5*((i*37)%10)/10,h=1.62+.62*((i*53)%10)/10+.35*(1-r/.6)
   d.s('stone',r*sin(an),.4+r*cos(an),h,.05+.04*((i*7)%4)/4,.045+.03*((i*5)%4)/4,.05,rock[i%3],false,[i,i*.7,0])}
  for(let i=0;i<14;i++){const an=i*2.1+.4,r=.15+.6*((i*29)%10)/10,h=1.55+.8*((i*41)%10)/10
   d.s('seed',r*sin(an),.4+r*cos(an),h,.02,.02,.02,i%3?'#ff9a2a':'#ffd23a',true)}
  for(let i=0;i<6;i++){const an=i*PI/3;d.bm(.12*sin(an),.4+.12*cos(an),1.5,.5*sin(an),.4+.5*cos(an),1.82,.006,'#ffb02a',true)}  // speed streaks
  d.bm(0,.4,1.5,0,.4,2.05,.008,'#ffb02a',true)
 }
}
