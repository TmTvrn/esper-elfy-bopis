// The five brass and enamel automatons of the Clockwork Quintet, each with its instrument.
import {cos,sin} from '../../core/scene-context.mjs'
import {mixPoints,addScaled} from '../../core/points.mjs'
export function buildMaestro(kit){
 const {TAN,PINK,YEL,TEAL,CREAM,gold,sun,ink,bronze,ox,rose,white,berry,jade,lemon,Y,Z,sides,unit,quad,spin,bar,path,gem,star,halo,lamp,shell,jewel,key,dais,limb,grip,PI,tau}=kit
  // Maestro. A pleated cape fans away from a ribbed concertina waist.
  {
   const U=.1,v=2.85,P=(x,y,z=0)=>[U+x,y,v+z]
   dais(U,v,.75,.226)
   halo(P(0,.014),1.15,TAN,Y,.26)
   halo(P(0,.03),2.3,PINK,Y,.34)
   spin(P(0,.226),Y,[[0,.435,ink],[.04,.418,bronze],[.066,.412,sun],[.10,.372,gold],[.422,.214,bronze],[.449,.242,gold],[.48,.228,sun],[.49,.168,ink],[.724,.162,ink]],16)
   for(let i=0;i<14;i++){
    const a=i*tau/14
    gem(P(.37*cos(a),.343,.37*sin(a)),.024,bronze,sun)
    bar(P(.36*cos(a),.27,.36*sin(a)),P(.225*cos(a),.63,.225*sin(a)),.012,bronze,.014,sun,4)
    bar(P(.157*cos(a),.704,.157*sin(a)),P(.173*cos(a),.965,.173*sin(a)),.018,bronze,.02,sun,4)
   }
   for(const s of sides){
    for(let i=0;i<7;i++){
     const tail=(j,t)=>{
      const a=j*.36
      return P(s*(.24+(.24+.11*cos(a))*t)*cos(a*.86),1.43-(.55+.29*sin(.5+a))*t,.055-.24*sin(a)-t*.25+(j%2)*.052)
     }
     quad(tail(i,0),tail(i+1,0),tail(i+1,1),tail(i,1),i%2?rose:berry,i%2?berry:ox)
     quad(tail(i,.94),tail(i+1,.94),tail(i+1,1),tail(i,1),bronze,sun)
    }
    path([P(s*.237,1.42,.065),P(s*.402,1.20,-.05),P(s*.585,.745,-.19)],.019,gold)
    path([P(s*.27,1.34,.02),P(s*.36,1.18,-.06),P(s*.32,1.06,-.11),P(s*.45,.90,-.14)],.012,sun)
   }
   spin(P(0,0),Y,[[.898,.205,bronze],[.946,.212,sun],[1.046,.315,bronze],[1.223,.332,gold],[1.393,.244,'#ffce48'],[1.452,.142,sun],[1.463,.182,bronze],[1.541,.158,ink]],13)
   for(let i=0;i<8;i++){
    const a=(i-.5)*PI/7-PI/2
    if(Math.abs(a)<1.25)gem(P(.328*sin(a),1.21,.328*cos(a)),.02,bronze,sun)
   }
   key(P(0,1.184,-.29),-1,.112)
   jewel(P(0,1.205,.322),.162,rose)
   halo(P(0,1.205,.39),.285,PINK)
   for(const s of sides){
    for(let i=0;i<6;i++){
     const x=.185+.046*i
     const a=P(s*x,1.468,.062),b=P(s*(x+.062+.016*i),1.238+.024*i,.218-.026*i)
     bar(a,b,.039,jade,.053,TEAL,5,true)
     gem(b,.054,CREAM,white,.076,.036)
    }
    shell(P(s*.315,1.458,.023),.198,.065,.17,gold,s*.25)
    shell(P(s*.317,1.484,.024),.182,.05,.162,rose,s*.25)
   }
   star(P(0,1.448,.212),.094,gold,sun)
   const rise=P(.788,1.825,.24)
   limb(P(.32,1.41),P(.595,1.54,.117),rise,rose,gold,.059)
   const tip=P(1.205,2.305,.395)
   bar(mixPoints(rise,tip,-.28),tip,.024,white,.011,sun)
   grip(rise,ink,.092)
   star(tip,.198,YEL,lemon,-.18)
   halo(addScaled(tip,Z,-.1),.3,TAN,Z,.3)

   const palm=P(-.745,1.635,.405)
   limb(P(-.31,1.407),P(-.538,1.488,.208),palm,rose,gold,.06)
   shell(palm,.13,.065,.095,CREAM,-.36)
   for(let i=0;i<4;i++){
    const a=addScaled(palm,[-.072+.048*i,.018,.038*i-.055])
    const b=addScaled(a,[-.11+i*.024,.052+i*.018,.04])
    const d=addScaled(b,[.008+i*.022,.072,-.024])
    bar(a,b,.031,gold,.029,white)
    bar(b,d,.029,white,.022,CREAM,5,true)
    gem(b,.032,bronze,sun)
   }
   bar(addScaled(palm,[.07,.01,.05]),addScaled(palm,[.15,.08,.09]),.028,gold,.022,CREAM,5,true)
   // Expressive glowing magenta cyclops head with brass collar, brow visor & ringmaster hat.
   shell(P(0,1.702,.015),.294,.225,.252,ink)
   spin(P(0,1.56,.03),Y,[[0,.19,bronze],[.03,.22,gold],[.055,.205,sun]],12)
   spin(P(0,1.692,.186),Z,[[-.028,.222,bronze],[.07,.232,gold],[.082,.214,sun],[.084,.18,ink],[.094,.152,berry]],16)
   gem(P(0,1.692,.29),.165,'#e30c75','#ff9ee8',.156,.068,12)
   gem(P(.044,1.73,.352),.038,white)
   gem(P(-.042,1.65,.346),.02,sun)
   halo(P(0,1.682,.355),.27,PINK,Z,.42)
   for(const s of sides)jewel(P(s*.236,1.676,.118),.064,TAN)
   const brim=P(0,1.842,.038),tilt=[-.244,1,-.08]
   spin(brim,tilt,[[-.028,.352,bronze],[0,.372,sun],[.032,.36,gold],[.046,.304,berry],[.375,.058,rose],[.408,.042,gold]],14)
   for(const i of [-1,0,1])bar(P(i*.21,1.88+i*.05,.286-.082*Math.abs(i)),addScaled(brim,unit(tilt),.398),.017,gold,.008,sun,4)
   star(P(-.025,2.008,.216),.122,gold,sun,.22)
   lamp(addScaled(brim,unit(tilt),.424),.088,PINK)
  }
}

export function buildPulseGardenPlayer(kit){
 const {PINK,YEL,AQUA,VIO,CORAL,TURQ,TEAL,CREAM,gold,sun,ink,bronze,white,berry,jade,mint,navy,X,Y,Z,sides,plane,spin,bar,path,gem,star,halo,lamp,shell,shadowDisc,grin,brow,limb,grip,strike,optic,player,tau}=kit
  // Pulse Garden. Faceted cyan crystal core wrapped in a true 3D helical spring, ten wired arcs, and a smiling jade keeper.
  {
   const p=[-2.92,0,1.84],P=plane(p)
   shadowDisc(p,.98,.94,.009,16)
   halo(addScaled(p,Y,.015),1.15,TURQ,Y,.26)
   spin(p,Y,[[.012,.81,ink],[.043,.818,gold],[.057,.735,navy],[.065,.435,jade],[.204,.312,TEAL],[.245,.176,jade],[.284,.156,gold],[.3,.096,mint],[1.816,.074,TURQ],[1.858,.108,mint]],14)
   for(let i=0;i<8;i++){
    const a=tau*i/8-.08,q=P(.699*cos(a),.035,.699*sin(a))
    shadowDisc(q,.2,.19,.01,10)
    bar(P(.36*cos(a),.05,.36*sin(a)),addScaled(q,Y,.025),.016,bronze,.016,gold,4)
    spin(q,Y,[[0,.166,ink],[.041,.165,gold],[.061,.146,sun],[.065,.13,berry],[.089,.116,i?CORAL:white]],10)
    halo(addScaled(q,Y,.099),.23,i?CORAL:PINK,Y,.6)
   }
   for(const h of [.753,1.386]){
    gem(P(0,h),.184,TEAL,mint,.262,.184,8)
    for(const s of sides)path([P(0,h-.264,.012),P(.22*s,h,.012),P(0,h+.264,.012)],.019,white)
    gem(P(0,h,.164),.074,AQUA,white,.168,.05)
    halo(P(0,h,.19),.28,AQUA,Z,.26)
   }
   // True 3D helical cyan-and-silver coil spring rising around the crystal spine.
   path(Array.from({length:55},(_,i)=>{
    const t=i/54,a=t*tau*7.5
    return P(.146*cos(a),.295+t*1.51,.146*sin(a))
   }),.018,mint,5)
   for(let i=0;i<10;i++){
    const a=i*tau/10+.142,R=.689+.12*(i%2)
    const pt=t=>P(R*cos(a)*t,1.789+.583*t-(.788+.25*(i%2))*t*t,R*sin(a)*t)
    path(Array.from({length:7},(_,j)=>pt(j/6)),.01,CREAM,4)
    for(let j=0;j<5;j++)gem(pt(.23+.155*j),.021+.004*j,j%2?CORAL:CREAM)
    lamp(pt(1),.068,i%2?'#ff7543':'#ffb56d')
   }
   gem(P(0,1.955),.115,VIO,mint,.158)
   // Keeper raised cleanly (+10cm head) so face clears both Pulse tree (artMidwayFront) and Taffy pod (artMidway).
   const shoulder=[-2.24,1.06,1.14],head=[-2.12,1.46,1.26]
   player(-2.36,1.012,.459,[-2.365,.71,1.07],shoulder,jade,TURQ,-1,.195)
   for(const s of sides)bar(addScaled(shoulder,[s*.05,-.05,.15]),addScaled(shoulder,[s*.16,-.22,.14]),.022,CREAM,.018,gold,5)
   bar(shoulder,head,.068,ink,.074,gold)
   shell(head,.224,.266,.212,TEAL,-.28)
   for(const s of sides){
    const ep=addScaled(head,[s*.094,.045-.026*s,.166])
    optic(ep,.098,YEL,.065)
    brow(addScaled(ep,[0,.108,.03]),.082,-s*.22,gold)
    gem(addScaled(head,[s*.205,-.01,.05]),.038,bronze,gold)
    const a=addScaled(head,[s*.06+.045,.185,0]),b=addScaled(a,[s*.065+.055,.14,0])
    bar(a,b,.012,gold)
    if(s<0)star(b,.078)
    else lamp(b,.04,AQUA)
   }
   grin(addScaled(head,[.012,-.082,.186]),.118,.062,-.24,gold,4)
   for(const s of sides)gem(addScaled(head,[.01+s*.132,-.064,.168]),.024,CORAL,PINK)
   const hand=[-2.02,.53,1.56]
   limb(addScaled(shoulder,X,.18),[-2.0,.86,1.34],hand,jade,CREAM,.038)
   strike(hand,P(.699*cos(.08),.196,-.699*sin(.08)),PINK,.072)
   limb(addScaled(shoulder,X,-.18),[-2.62,.87,1.32],[-2.52,.73,1.38],TEAL,gold,.04)
   grip([-2.52,.73,1.38])
  }
}

export function buildTaffyPlayer(kit){
 const {LIME,COB,PINK,YEL,AQUA,VIO,CORAL,TURQ,fS,gold,sun,ink,bronze,rose,white,berry,navy,X,Y,Z,sides,plane,bar,path,gem,star,halo,shell,key,shadowDisc,grin,brow,limb,grip,optic,player,PI,tau}=kit
  // Taffy Circuit. The player leans cheerfully out to the left of the tilted pod,
  // with clear face from front and side, pleated gold-trimmed skirt, and prominent wind-up key.
  {
   const P=plane([-1.059,.929,1.853],X,[0,cos(.4),-sin(.4)],[0,sin(.4),cos(.4)])
   const shoulder=[-1.52,1.20,1.04],head=[-1.56,1.56,1.19]
   player(-1.42,1.03,.465,[-1.44,.73,1.03],shoulder,rose,CORAL,-1,.285)
   // Pleated gold-trimmed skirt ribs & prominent side wind-up key silhouette.
   for(let i=0;i<8;i++){
    const a=i*tau/8
    bar([-1.44+.15*cos(a),.83,1.03+.15*sin(a)],[-1.44+.288*cos(a),.66,1.03+.288*sin(a)],.013,gold,.016,sun,4)
   }
   key([-1.60,.96,1.01],-1,.112)
   bar(shoulder,head,.074,bronze,.066,sun)
   shell(head,.278,.235,.22,rose,.15)
   for(const s of sides){
    bar(addScaled(head,X,s*.214),addScaled(head,X,s*.308),.092,bronze,.074,gold,9,true)
    gem(addScaled(head,X,s*.315),.038,TURQ,AQUA)
    const ep=addScaled(head,[.025+s*.104,.054+s*.02,.176])
    optic(ep,.104+s*.01,YEL,.11)
    brow(addScaled(ep,[0,.114,.03]),.082,s*.18,gold)
   }
   grin(addScaled(head,[.018,-.072,.198]),.112,.056,.14,gold,4)
   for(const s of sides)gem(addScaled(head,[.018+s*.132,-.056,.174]),.024,PINK,white)
   path([addScaled(head,Y,.185),addScaled(head,[-.048,.31,0]),addScaled(head,[.026,.368,0])],.018,gold)
   star(addScaled(head,[.034,.386,0]),.076)
   shadowDisc([-1.06,0,1.85],.62,.52,.009,12)
   for(const [x,z] of [[-.362,.24],[.356,.24],[0,-.327]]){
    const foot=[-1.059+x,.03,1.853+z]
    shadowDisc(foot,.13,.13,.01,8)
    bar(foot,P(x*.33,-.25,-.02),.036,bronze,.023,sun)
    bar(foot,addScaled(foot,Y,.07),.057,ink,.046,gold,6,true)
   }
   halo([-1.06,.017,1.86],.78,PINK,Y,.45)
   const pl=fS.plane(-1.059,.929,1.853,-.4)
   const plate=(a,b,d,w,h,t,c)=>pl.p('box',a,b,d,w,h,t,c,0,true)
   plate(0,0,0,.896,.794,.23,berry)
   plate(0,0,.108,.868,.766,.061,CORAL)
   plate(0,.109,.15,.823,.46,.048,VIO)
   plate(0,.109,.179,.761,.403,.029,navy)
   for(const sx of sides)for(const sy of sides)gem(P(sx*.41,sy*.355,.142),.024,gold,sun)
   for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    plate((i-2)*.142,.001+j*.115,.201,.114,.087,.018,j<=[0,2,1,0,2][i]?[TURQ,PINK,YEL][j]:'#472254')
   }
   for(const s of sides)plate(-.201,-.232,.182,s<0?.234:.091,s>0?.234:.091,.082,LIME)
   const dial=P(.193,-.222,.228)
   bar(P(.193,-.222,.148),dial,.125,gold,.116,COB,10,true)
   gem(addScaled(dial,Z,.02),.072,COB,AQUA,.042)
   const knob=P(-.184,.255,.24)
   bar(P(-.184,.255,.191),knob,.065,navy,.061,COB,8,true)
   const hand=addScaled(knob,Y,.057)
   limb(addScaled(shoulder,X,-.171),[-1.74,1.26,1.50],hand,rose,gold,.043)
   grip(hand)
   const hand2=P(.227,-.208,.289)
   limb(addScaled(shoulder,X,.168),[-.50,1.19,1.98],hand2,CORAL,gold,.042)
   grip(hand2)
   const bead=t=>P(.435+.46*t,-.159-.276*sin(t*PI),.047)
   path(Array.from({length:9},(_,i)=>bead(i/8)),.015,sun)
   for(let i=0;i<4;i++)gem(bead([.09,.25,.429,.79][i]),.066,[AQUA,YEL,PINK,VIO][i])
  }
}

export function buildRiftPlayer(kit){
 const {LIME,AMETH,PINK,VIO,fS,gold,sun,ink,bronze,navy,violet,lemon,X,Y,sides,unit,plane,basis,spin,bar,path,band,gem,star,halo,block,jewel,shadowDisc,grin,limb,strike,player,PI}=kit
  // RIFT percussion. Retro-violet synth head with golden grille-grin, sprung crown star, and faceted crystal boulder drums.
  {
   const x=1.533,head=[x,1.52,1.19],sh=[x,1.17,1.09]
   player(x,1.012,.512,[x,.70,1.056],sh,violet,VIO,1,.228)
   bar(sh,head,.099,ink,.096,ink)
   for(let i=0;i<4;i++)band(addScaled(sh,Y,.038+i*.049),Y,.138,.055,gold)
   block(head,.586,.356,.408,violet,-.075)
   // Beveled brass head trim & wide mechanical synth grille-grin below the lime visor.
   for(const s of sides){
    bar(addScaled(head,[s*.285,-.17,.208]),addScaled(head,[s*.285,.17,.208]),.018,bronze,.018,gold,5)
    bar(addScaled(head,[-.285,s*.174,.208]),addScaled(head,[.285,s*.174,.208]),.018,gold,.018,sun,5)
   }
   block(addScaled(head,[0,.058,.22]),.618,.154,.064,ink,-.075)
   for(const s of sides){
    block(addScaled(head,[.138*s,.06-s*.01,.262]),.212,.06,.042,LIME,.15*s)
    block(addScaled(head,[.134*s,.114-.01*s,.276]),.282,.038,.07,gold,.185*s)
    jewel(addScaled(head,[.268*s,-.074,.218]),.04,VIO)
   }
   grin(addScaled(head,[0,-.072,.22]),.185,.052,-.075,gold,5)
   spin(addScaled(head,Y,.175),Y,[[0,.15,violet],[.045,.12,gold]],8)
   path(Array.from({length:13},(_,i)=>addScaled(head,[.044*cos(i*1.45),.205+.011*i,.044*sin(i*1.45)])),.012,sun,4)
   star(addScaled(head,Y,.388),.112,gold,sun)
   const a=[1.02,1.27,1.61],b=[2.09,1.42,1.44]
   limb(addScaled(sh,X,-.21),[.93,1.43,1.31],a,violet,gold,.056)
   limb(addScaled(sh,X,.21),[1.95,1.09,1.27],b,violet,gold,.059)
   strike(a,[1.11,1.70,1.72],LIME,.098)
   strike(b,[1.95,1.82,1.49],PINK,.114)
   shadowDisc([x,0,1.72],.98,.64,.009,14)
   fS.part('stone',x,.201,1.685,.751,.302,.464,'#b98d78')
   for(const s of sides){
    fS.part('stone',x+s*.458,.188,1.73,.227,.207,.282,'#8d6a86')
    gem([x+s*.54,.19,1.98],.22,'#86627f','#d9b59a',.2,.18,5)
   }
   gem([x,.18,2.08],.26,'#9a7480','#e8c6a0',.22,.16,6)
   halo([x,.021,1.775],.96,LIME,Y,.48)
   for(const n of [-1,0,1]){
    const r=n?.244:.378,o=[x+n*.58,n?.565:.73,1.756],ax=unit([n*.106,.591,1])
    spin(o,ax,[[-.34,r*.8,navy],[-.27,r*1.1,violet],[-.07,r*1.17,AMETH],[-.02,r*1.17,gold],[.006,r*1.08,'#7a2fc4'],[.04,r*1.02,'#b25cff'],[.045,r*.84,sun],[.05,r*.78,'#258d64']],14)
    for(let k=0;k<4;k++)band(addScaled(o,ax,.056),ax,r*(.7-k*.165),.016,k%2?'#8bdb3e':LIME,14)
    gem(addScaled(o,ax,.066),r*.11,LIME,lemon)
    const P=plane(o,...basis(ax))
    for(let i=0;i<6;i++){
     const ang=i*PI/3
     bar(P(r*.94*cos(ang),r*.94*sin(ang),-.22),P(r*.98*cos(ang),r*.98*sin(ang),-.02),.015,bronze,.017,gold,4)
     gem(P(r*cos(ang),r*sin(ang),-.052),.034,gold,sun)
    }
   }
  }
}

export function buildEchoMixPlayer(kit){
 const {COB,TAN,YEL,AQUA,CORAL,CREAM,gold,sun,bronze,rose,white,berry,navy,lemon,X,Y,Z,sides,unit,quad,plane,basis,spin,bar,path,band,gem,star,halo,shell,jewel,cog,shadowDisc,grin,brow,limb,grip,optic,player,PI}=kit
  // Echo Mix. Player raised/left and horn bell angled east so face is 100% unobstructed from both artMidwayFront and artMidway!
  {
   const head=[2.52,1.64,1.44],sh=[2.54,1.24,1.32]
   player(2.52,1.32,.51,[2.53,.76,1.32],sh,navy,COB,1,.235)
   // Uniform brass shoulder pauldrons & double-breasted buttons.
   for(const s of sides){
    shell(addScaled(sh,[s*.22,.02,.01]),.11,.06,.11,gold,s*.22)
    gem(addScaled(sh,[s*.075,-.16,.18]),.022,gold,sun)
    gem(addScaled(sh,[s*.075,-.27,.18]),.022,gold,sun)
   }
   bar(sh,head,.095,bronze,.082,gold)
   shell(head,.228,.295,.218,navy,-.14)
   band(addScaled(head,[0,.145,.02]),Y,.21,.028,gold,12)
   for(const s of sides){
    const ep=addScaled(head,[s*.086,.032+.014*s,.186])
    optic(ep,.088,YEL,.09)
    brow(addScaled(ep,[0,.098,.028]),.074,-s*.16,gold)
    gem(addScaled(head,[s*.218,-.01,.02]),.042,bronze,gold)
   }
   grin(addScaled(head,[.01,-.074,.202]),.115,.058,-.12,gold,4)
   gem(addScaled(head,[-.175,.212,-.02]),.082,COB,AQUA,.152)
   bar(addScaled(head,Y,.232),addScaled(head,[-.068,.372,0]),.014,gold)
   star(addScaled(head,[-.076,.395,0]),.09,gold,sun)
   const o=[3.12,.95,1.98],P=plane(o)
   shadowDisc([3.12,0,1.98],.44,.42,.009,12)
   cog([3.12,.022,1.98],.32,12,Y,.055)
   spin(P(0,-.92),Y,[[0,.245,bronze],[.05,.24,gold],[.08,.085,bronze],[.35,.062,gold],[.41,.152,sun]],10)
   const arc=t=>P(.56*sin(t),-.53*cos(t),-.07)
   path(Array.from({length:15},(_,i)=>arc((i-7)*.243)),.048,gold,7)
   for(const s of sides){
    const p=arc(1.68*s)
    bar(addScaled(p,X,-.175*s),addScaled(p,X,.064*s),.08,bronze,.07,gold,8,true)
    jewel(addScaled(p,Z,.056),.07,AQUA)
   }
   const hL=arc(-1.18),hR=arc(.98)
   limb(addScaled(sh,X,-.2),[2.48,1.02,1.68],hL,navy,CREAM,.064)
   grip(hL,CREAM,.096)
   limb(addScaled(sh,X,.2),[2.96,.94,1.72],hR,navy,CREAM,.064)
   grip(hR,CREAM,.096)
   const whorl=t=>{const r=.445*Math.exp(-.176*t);return P(.997*r*cos(t+.367),r*sin(t+.367),.012)}
   for(let i=0;i<19;i++){
    const a=i*.439,b=a+.461,r=.15*Math.exp(-.127*a)+.025
    bar(whorl(a),whorl(b),r,i%2?'#dfa7bd':'#ffce95',r*.938,white,9,true)
    const p=addScaled(whorl(a),Z,r),q=addScaled(whorl(b),Z,r*.94)
    bar(p,q,.036,i<10?COB:TAN,.035,i<10?AQUA:sun,6)
   }
   halo(P(0,0,.22),.34,AQUA,Z,.24)
   spin(o,Z,[[.108,.154,navy],[.179,.148,'#adc4ef'],[.205,.103,white],[.212,.084,'#6877a6']],12)
   gem(P(0,0,.224),.058,AQUA,white)
   const neck=P(.41,.16),axis=unit([.24,.54,.80]),B=plane(neck,...basis(axis))
   spin(neck,axis,[[0,.158,bronze],[.20,.145,sun],[.305,.192,berry]],12)
   const bell=(i,r,z)=>B(r*cos(i*PI/8),r*sin(i*PI/8),z+.038*(i%2))
   for(let i=0;i<16;i++){
    const j=(i+1)%16
    quad(bell(i,.16,.245),bell(j,.16,.245),bell(j,.398,.62),bell(i,.398,.62),berry,i%2?CORAL:rose)
    quad(bell(i,.398,.62),bell(j,.398,.62),bell(j,.364,.63),bell(i,.364,.63),gold,sun)
    quad(bell(i,.364,.63),bell(j,.364,.63),bell(j,.156,.315),bell(i,.156,.315),i%2?CORAL:rose,lemon)
   }
   gem(B(0,0,.31),.14,TAN,lemon)
   halo(B(0,0,.47),.34,TAN,axis,.42)
  }
}
