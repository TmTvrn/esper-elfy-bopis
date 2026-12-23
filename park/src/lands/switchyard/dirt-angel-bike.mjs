// The Dirt Angel hover dirt bike and its rider in Cycles (x 15..23, z 70..82).
import {PI,word,rig,STEEL} from './toy-display-kit.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {DIRT_PR,angelPit,DIRT_X,DIRT_A,DIRT_S,DIRT_H} from './dirt-angel-pit.mjs'

export const logoNum=(g,w,h)=>{
 g.fillStyle='#1c1a24';g.fillRect(0,0,w,h)
 g.fillStyle='#f6f3ec';g.fillRect(10,10,w-20,h-20)
 g.strokeStyle='#cfd5e2';g.lineWidth=6;g.strokeRect(14,14,w-28,h-28)
 for(const [rx,ry] of [[28,28],[w-28,28],[28,h-28],[w-28,h-28]]){g.fillStyle='#8c94a8';g.beginPath();g.arc(rx,ry,8,0,PI*2);g.fill()}
 word(g,'14',w*.5,h*.54,h*.74,'#17141d','#f6f3ec',4,'italic 900')
}
export function dirtAngel(g){
 const PINK='#f23d9d', PKHI='#ff86c8', DK='#b81d72', CHECK='#17141d', DARK='#1d1c24', AQUA='#54fce6', TEAL='#1ea89e'
 const f=rig(17.3,0,74.0,0,1)
 const top=.34
 f.K('post',0,.15,0,1.25*DIRT_PR,.3,1.25*DIRT_PR,'#2b2236')
 f.K('post',0,.31,0,1.29*DIRT_PR,.03,1.29*DIRT_PR,'#8a1a5c')
 angelPit(g)
 const B=rig(DIRT_X,top,74.0,DIRT_A,DIRT_S), {K,M,TU}=B
 const y=v=>v+DIRT_H
 // two thick dark hover discs under nose and tail: black rim, silver deck, pink core and underglow
 for(const lx of [.80,-.80]){
  K('post',lx,y(.11),0,.42,.17,.42,'#14111d')
  K('post',lx,y(.205),0,.35,.035,.35,'#c9c4da')
  K('post',lx,y(.23),0,.24,.025,.24,'#e62a80')
  K('post',lx,y(.25),0,.12,.04,.12,'#8f89a6')
  K('band',lx,y(.11),0,.425,.425,.2,'#ff4fa8',true,PI/2)
  K('post',lx,y(.01),0,.35,.03,.35,'#ff66b8',true)
 }
 // twin chrome fork legs and a short swingarm, pink pivot caps
 for(const sx of [-1,1]){
  const z=sx*.17
  M([.84,y(.27),z],[.60,y(.70),z],.052,STEEL);M([.68,y(.27),z],[.46,y(.66),z],.052,'#aeb6ca')
  M([-.80,y(.27),z],[-.32,y(.46),z],.058,STEEL);M([-.72,y(.34),z],[-.36,y(.62),z],.034,'#aeb6ca')
  for(const [x,h,r] of [[.76,.29,.095],[-.77,.30,.085],[-.32,.46,.06]]){
   K('post',x,y(h),sx*.205,r,.06,r,'#c9c4da',false,PI/2);K('post',x,y(h),sx*.243,r*.5,.02,r*.5,PINK,false,PI/2)
  }
  K('post',-.13,y(.36),sx*.17,.15,.05,.15,'#c5ccdc',false,PI/2)
  K('post',-.13,y(.36),sx*.20,.08,.03,.08,'#4e5467',false,PI/2)
 }
 TU([[.30,y(.56),.19],[.27,y(.30),.20],[.06,y(.19),.20],[-.28,y(.20),.20]],.045,'#e28a3c',false,true)
 M([-.28,y(.20),.20],[-.58,y(.30),.20],.062,STEEL)
 // handlebars standing clear above the fairing
 M([.28,y(.94),0],[.20,y(1.09),0],.042,STEEL)
 M([.20,y(1.09),-.38],[.20,y(1.09),.38],.032,'#d9d5e6')
 for(const sx of [-1,1]){K('post',.20,y(1.09),sx*.35,.052,.16,.052,'#15121c',false,PI/2);K('round',.20,y(1.09),sx*.45,.048,.048,.048,'#fff0f8')}
 // rider: seat of the saddle dip, chest rising forward, bent leg with its boot in front of the side panel.
 // A near-black sleeve behind each limb draws the outline against the bodywork.
 const suit='#ff62b0', deep='#d8267e', ink='#190b1c', boot='#f43d98', pipe='#ffffff'
 K('round',-.32,y(.91),0,.18,.14,.17,suit)
 M([-.32,y(.92),0],[-.10,y(1.14),0],.135,suit)
 K('round',-.09,y(1.15),0,.15,.14,.17,suit)
 M([-.07,y(1.20),0],[.02,y(1.30),0],.07,ink)
 M([-.30,y(.91),0],[-.08,y(1.13),0],.03,pipe,true)
 for(const s of [-1,1]){
  const p=(x,h,z)=>[x,y(h),s*z]
  const limb=(a,b,r)=>{M([a[0],a[1],a[2]-s*.05],[b[0],b[1],b[2]-s*.05],r+.026,ink);M(a,b,r,suit);K('round',...b,r*1.08,r*1.08,r*1.08,suit)}
  const sh=p(-.08,1.19,.21), el=p(-.02,.99,.33), ha=p(.17,1.095,.34)
  K('round',...sh,.092,.092,.092,suit);limb(sh,el,.068);limb(el,ha,.058)
  K('round',...ha,.075,.068,.075,ink)
  M(p(-.07,1.19,.30),p(-.015,1.01,.395),.012,pipe,true);M(p(-.015,1.01,.40),p(.12,1.085,.40),.012,pipe,true)
  const hip=p(-.32,.91,.19), knee=p(.02,.84,.30), ankle=p(-.22,.52,.31)
  limb(hip,knee,.092);limb(knee,ankle,.070)
  K('round',...p(.02,.84,.37),.072,.072,.04,deep)
  M(p(-.29,.965,.27),p(.02,.925,.36),.013,pipe,true)
  // tall boot: cuff, two buckles, flat dark sole on a peg
  M(p(-.155,.64,.33),p(-.235,.46,.33),.082,boot)
  K('round',...p(-.19,.43,.33),.135,.07,.075,boot)
  K('box',...p(-.18,.375,.33),.26,.04,.14,ink)
  for(const h of [.51,.60]){const x=-.235+.44*(h-.46);K('box',...p(x,h,.415),.13,.026,.02,pipe,true,0,0,-.42)}
  M(p(-.17,.345,.14),p(-.17,.345,.38),.024,STEEL)
 }
 B.PL(g,'num14',256,256,logoNum,.22,y(.55),.232,.25,.20,PI/2)
 // plinth lettering and the backdrop with the original logo
 ctx.sign('Dirt Angel',17.3,.16,74.0-1.28*DIRT_PR-.02,1.9,.2,'#2b2236',0,'#ff9ccf')
 const bd=rig(15.55,0,74.0,0,1)
 bd.K('box',0,1.9,0,.12,3.8,4.0,'#2b2236');bd.K('box',.07,2.2,0,.04,1.75,3.4,'#120c12')
 bd.K('post',.2,1.1,-1.8,.08,2.2,.08,STEEL)
}
