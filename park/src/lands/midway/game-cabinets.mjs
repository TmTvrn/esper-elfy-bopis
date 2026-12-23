// Three original game cabinets against the east glass of the Midway.
import {cos,sin} from '../../core/scene-context.mjs'
export function buildGameCabinets(kit){
 const {frame,FL,LIME,TAN,PINK,YEL,AQUA,VIO,CORAL,BRASS2,facePlate,marquee,ppl,ink,key,PI,tau}=kit

 // =====================================================================================================
 // THREE ORIGINAL GAME CABINETS against the east glass (back at x 39.94, facing west). Frame fc: u runs south, v runs west (toward the player).
 // Each has a lit marquee, a lit screen on a 12 degree tilt, a swooped control deck with a ball stick and lit buttons. Original names; clear before print.
 // =====================================================================================================
 const screenPaint={
  spore:(a,w,h)=>{a.fillStyle='#173a80';a.fillRect(0,0,w,h);a.fillStyle='#46d6c5';for(let i=0;i<6;i++)a.fillRect(40+i*80,h*.6+(i%2)*30,64,h);a.fillStyle='#ffd43a';a.fillRect(w*.58,h*.35,70,70);a.fillStyle='#ff6a52';a.beginPath();a.arc(w*.3,h*.55,46,Math.PI,0);a.fill();a.fillRect(w*.3-46,h*.55,92,30);a.fillStyle='#fff';a.fillRect(w*.3-20,h*.45,12,14);a.fillRect(w*.3+8,h*.45,12,14)},
  gloop:(a,w,h)=>{a.fillStyle='#2a0d4a';a.fillRect(0,0,w,h);const cs=['#b6ff1f','#ff5fb8','#47e4ff','#ffd43a'];for(let i=0;i<18;i++){a.fillStyle=cs[(i*7+(i>>2))%4];a.beginPath();a.arc(60+(i%6)*72,h-50-Math.floor(i/6)*76,32,0,7);a.fill()}a.fillStyle='#ff6a52';a.beginPath();a.arc(w*.5,60,32,0,7);a.fill()},
  moon:(a,w,h)=>{const g=a.createLinearGradient(0,0,0,h);g.addColorStop(0,'#16165a');g.addColorStop(1,'#5a1a72');a.fillStyle=g;a.fillRect(0,0,w,h);a.fillStyle='#ffd43a';for(const [x,y,r] of [[.3,.3,38],[.68,.28,46],[.5,.55,40],[.25,.72,30],[.75,.72,34]]){a.beginPath();a.arc(w*x,h*y,r,0,7);a.fill();a.strokeStyle='#ff8a1f';a.lineWidth=8;a.stroke()}a.fillStyle='#e8f0ff';a.beginPath();a.arc(w*.5,h*.92,22,0,7);a.fill()}
 }
 function cab(cz,o){
  const f=frame(39.94,FL,cz,PI),W=1.1,Dp=o.depth||.95
  f.part('box',0,.016,Dp/2+.02,W+.18,.006,Dp+.14,'#140a24')
  f.part('box',0,.52,Dp/2,W,1.04,Dp-.05,o.c)
  f.part('box',0,.05,Dp/2+.02,W+.06,.1,Dp,'#1c0f30')
  // Coin door bezel, twin lit amber coin-insert slots & coin-return cup on lower cabinet front
  f.part('box',0,.52,Dp-.01,.44,.42,.03,'#180d2c')
  f.part('box',0,.52,Dp+.008,.38,.36,.016,'#2a1844')
  for(const s of [-1,1]){
   f.part('box',s*.085,.60,Dp+.018,.07,.09,.014,BRASS2)
   f.part('box',s*.085,.60,Dp+.026,.042,.052,.01,'#ff9438',0,0,true)
   f.part('box',s*.085,.43,Dp+.018,.065,.065,.016,'#120820')
  }
  for(const s of [-1,1]){f.part('box',s*(W/2+.02),1.2,Dp*.36,.06,2.3,Dp*.72,o.c2);f.part('box',s*(W/2+.045),1.1,Dp*.25,.02,1.9,.12,o.stripe,0,0,true)}
  // control deck, swooped forward 14 degrees, with a ball stick and six lit buttons
  const dk=f.plane(0,1.06,Dp*.72,-.24)
  dk.p('box',0,0,0,W+.02,.5,.07,o.c2)
  dk.p('post',-.28,.04,.1,.016,.2,.016,'#ddd',0,false,PI/2);dk.p('seed',-.28,.04,.2,.055,.055,.055,'#ff3b4f')
  for(let i=0;i<6;i++)dk.p('seed',.02+(i%3)*.13,-.06+Math.floor(i/3)*.14,.06,.04,.04,.025,[YEL,AQUA,PINK,LIME,CORAL,VIO][i],0,false)
  // screen on a 12 degree back-lean, in a dark bezel
  const sc=f.plane(0,1.58,Dp*.55,-.2)
  sc.p('box',0,0,0,W-.06,.78,.09,'#150d24')
  ppl(f,sc,-.2,0,0,.06,.84,.62,'scr-'+o.key,screenPaint[o.key])
  // speaker grille louver slits beneath marquee
  for(let i=0;i<3;i++)f.part('box',0,1.96+i*.032,.56,W-.32,.012,.02,'#140a24')
  // marquee on top
  if(o.round){
   f.part('post',0,2.28,.5,.58,.05,.58,o.c2,0,PI/2)
   facePlate(f,0,2.28,.54,1.12,1.12,'mq-'+o.key,(a,w,h)=>{a.fillStyle=o.mbg;a.beginPath();a.arc(w/2,h/2,w/2-4,0,7);a.fill();a.strokeStyle=o.rule;a.lineWidth=14;a.stroke();a.fillStyle=o.ink;a.font=`900 ${Math.round(h*.2)}px sans-serif`;a.textAlign='center';a.textBaseline='middle';a.fillText(o.l1,w/2,h*.4,w*.7);a.fillText(o.l2,w/2,h*.62,w*.7)})
   for(let i=0;i<16;i++){const a=i*tau/16;f.part('seed',.56*cos(a),2.28+.56*sin(a),.55,.03,.03,.03,[YEL,PINK,AQUA][i%3],0,0,true)}
  }else{
   f.part('box',0,2.28,.45,W,.42,.3,o.c2)
   facePlate(f,0,2.28,.605,W-.12,.34,'mq-'+o.key,marquee(o.l1+' '+o.l2,o.mbg,o.ink,o.rule))
   for(let i=0;i<9;i++){f.part('seed',-.5+i*.125,2.51,.61,.03,.03,.03,[YEL,PINK,AQUA][i%3],0,0,true);f.part('seed',-.5+i*.125,2.05,.61,.03,.03,.03,[AQUA,YEL,PINK][i%3],0,0,true)}
  }
  o.top(f)
  // lit front kick strip, so the base reads at night
  f.part('box',0,.12,Dp+.02,W-.1,.04,.02,o.stripe,0,0,true)
 }
 cab(25.75,{key:'spore',c:'#157f7a',c2:'#0d5654',stripe:LIME,mbg:'#0d3a3a',ink:'#ffd43a',rule:LIME,l1:'SPORE',l2:'SPRINT',top:f=>{f.part('half',0,2.5,.45,.7,.34,.3,LIME);for(const s of [-1,1])f.part('seed',s*.3,2.78,.45,.05,.05,.05,PINK,0,0,true)}})
 cab(27.0,{key:'gloop',c:'#5a2a9c',c2:'#3a1766',stripe:PINK,mbg:'#2a0d4a',ink:'#b6ff1f',rule:PINK,l1:'GLOOP',l2:'DROP',round:true,top:f=>{f.part('dome',0,2.86,.5,.35,.3,.35,PINK);f.part('seed',0,3.2,.5,.06,.06,.06,YEL,0,0,true)}})
 {
  // Moon Marbles: a low table cabinet with a tilted lit playfield and an upright backbox with a star crown
  const f=frame(39.94,FL,28.25,PI),W=1.1
  f.part('box',0,.016,.6,W+.18,.006,1.22,'#140a24')
  f.part('box',0,.5,.55,W,.98,1.0,'#c9631a')
  f.part('box',0,.05,.6,W+.06,.1,1.1,'#1c0f30')
  // Coin door on Moon Marbles front apron
  f.part('box',0,.48,1.06,.42,.38,.03,'#180d2c')
  for(const s of [-1,1])f.part('box',s*.08,.56,1.08,.044,.054,.012,'#ff9438',0,0,true)
  const pf=f.plane(0,1.0,.75,-1.0)
  pf.p('box',0,0,0,W-.1,1.05,.06,'#150d24')
  ppl(f,pf,-1.0,0,0,.04,.92,.98,'scr-moon',screenPaint.moon)
  for(const [a,b] of [[-.2,.1],[.2,.2],[0,-.2]])pf.p('seed',a,b,.07,.08,.08,.05,CORAL,0,false)
  f.part('box',0,1.7,.1,W,1.35,.3,'#8f420e')
  f.part('box',0,2.0,.26,W-.1,.5,.04,'#150d24')
  facePlate(f,0,2.05,.285,W-.16,.38,'mq-moon',marquee('MOON MARBLES','#16165a','#ffd43a',TAN))
  for(let i=0;i<9;i++){f.part('seed',-.5+i*.125,2.29,.29,.03,.03,.03,[YEL,PINK,AQUA][i%3],0,0,true);f.part('seed',-.5+i*.125,1.81,.29,.03,.03,.03,[AQUA,YEL,PINK][i%3],0,0,true)}
  f.part('spire',0,2.62,.1,.34,.5,.2,YEL,0,0,true)
  for(const s of [-1,1])f.part('seed',s*.4,2.4,.1,.07,.07,.07,PINK,0,0,true)
  f.part('box',0,.12,1.07,W-.1,.04,.02,YEL,0,0,true)
  for(const s of [-1,1]){f.part('post',s*.32,1.05,1.04,.04,.1,.04,'#ddd',0,PI/2);f.part('seed',s*.32,1.05,1.12,.06,.06,.06,s<0?'#ff3b4f':AQUA)}
 }

 // =====================================================================================================
}
