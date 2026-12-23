// The visiting family and distant guests of Seed Court (people0, so Hide guests clears them).
import {cos,ctx} from '../../core/scene-context.mjs'

export function buildSeedVisitors({sides,line,gem,disc,ink,gold,tri,rose,face,plum,lathe,leaf,sun,cream,bevelLeaf,violet,guide,bronze,aqua,star,mint,jade,plate,wine,skiff,tQuad,amber,finish,finishGlass}){

 // =========================================================================
 // 6. CURIOUS ALIEN FAMILY & DISTANT BACKGROUND VISITORS (people0)
 // All portable guest props stay in people0 so Hide guests clears them cleanly.
 // =========================================================================
 function boots(x,y,v,k,c,seat=false){
   for(const s of sides){
     const a=x+s*.11*k,b=v+s*.082*k
     line([[a,y+.091*k,b],[a,y+.329*k,b],[a-s*.045*k,y+.506*k,b-(seat?.18:0)]],.062*k,c,.084*k)
     gem(a+.034*k,y+.081*k,b+.036*k,.125*k,.087*k,.111*k,c)
     disc(a+.036*k,y+.022*k,b+.039*k,.131*k,.105*k,ink)
     gem(a+.106*k,y+.094*k,b+.085*k,.058*k,.034*k,.04*k,gold)
   }
 }
 function eyes(x,y,z,w,c){
   for(const s of sides){
     const u=x+s*.416*w
     gem(u,y,z,.232*w,.352*w,.106*w,ink,8)
     gem(u+.056*w,y+.035*w,z+.09*w,.122*w,.206*w,.05*w,c)
     gem(u+.11*w,y+.15*w,z+.128*w,.06*w,.076*w,.036*w,'#fffce8',5)
   }
   tri([x-.092*w,y-.28*w,z],[x+.18*w,y-.22*w,z],[x+.082*w,y-.425*w,z+.008],ink,ink,rose)
 }
 function hand(x,y,z,c,k=1){
   gem(x,y,z,.076*k,.064*k,.072*k,c)
   gem(x+.022*k,y+.044*k,z+.038*k,.034*k,.05*k,.03*k,c,5)
 }

 // --- Tall Violet Crested Parent ---
 face(6.311,46.43,-.324)
 disc(0,.014,0,.365,.245,ink,10,false,3.13)
 boots(0,.006,0,1.15,plum)
 lathe(0,0,[[.176,.36,.285,plum],[.22,.372,.272,gold],[.285,.345,.25,'#c674b0'],[.78,.202,.188,'#563cb0',.069],[1.14,.258,.186,'#6440bc',.103],[1.23,.115,.105,plum,.129]],10)
 // Embroidered golden chevron hem trim & pleated tunic panels
 for(let j=0;j<5;j++){
   const x=(j-2)*.131
   leaf([.046+x*.546,1.038,.138],[x,.255+.086*cos(j*3),.188+.056*cos(j-2)],.092,'#7c52ac','#ffb452')
   tri([x-.05,.24,.28],[x+.05,.24,.28],[x,.32,.275],gold,gold,sun)
 }
 // Draped lemon-gold scarf & shoulder mantle
 leaf([.165,1.158,0],[-.39,.74,-.035],.115,gold,sun)
 leaf([.15,1.13,.08],[-.22,.82,.16],.095,'#ffd24c',cream)
 gem(.188,1.18,.014,.288,.165,.24,'#ffbe2e',8)
 // Lavender head + 5 swept-back pleated lavender-to-lilac crest fins
 gem(.24,1.435,.031,.306,.286,.238,'#c896ff',10)
 for(let j=0;j<5;j++){
   bevelLeaf([.32,1.56+.012*j,.098],[-.43-j*.035,1.21+j*.145,-.072],.122,'#5e3ea3',['#7650bc','#9668d4','#b588f2','#d6a5ff','#edbfff'][j],'#ffe8f4','#fff0fa',-.11)
 }
 eyes(.32,1.418,.24,.238,sun)
 for(const s of sides){
   line([[.115+s*.177,1.062,.029],[.11+s*.255,.801,.157],[.326+s*.105,.913,.273]],.105,'#8145ad',.074)
   hand(.33+s*.106,.932,.28,violet)
 }
 // Illustrated park brochure in hand + star-stamped woven basket of glowing treasures
 guide(.368,.854,.318,.31)
 lathe(-.173,.284,[[.359,.144,.095,bronze],[.58,.194,.13,'#f47d28'],[.615,.206,.136,gold],[.634,.195,.128,bronze]],8)
 line([[-.325,.602,.279],[-.282,.846,.262],[-.156,.884,.23],[-.024,.778,.27],[.004,.593,.278]],.024,gold)
 for(let j=0;j<3;j++)gem(-.254+j*.076,.646,.282,.062,.094,.05,[aqua,rose,sun][j],6)
 star(-.171,.484,.422,.084,sun)

 // --- Curious Pointing Turquoise-Crowned Kid ---
 face(5.366,46.64,-.18)
 disc(0,.015,0,.29,.195,ink,9,false,3.1)
 boots(0,.004,0,.79,plum)
 lathe(0,0,[[.182,.268,.21,bronze,-.061],[.22,.276,.214,sun,-.058],[.574,.154,.115,'#ff7238',.072],[.645,.136,.12,'#ffc84b',.08]],9)
 // Cozy flared apricot poncho with cream-gold chevron border trim
 leaf([.145,.642,.055],[-.35,.272,.118],.132,'#ff964f',sun)
 for(let j=-2;j<=2;j++)tri([-.06+j*.095,.23,.21],[.0+j*.095,.23,.21],[-.03+j*.095,.3,.2],sun,sun,cream)
 // Periwinkle head + 2 perky turquoise-mint head fins + cheek tufts
 gem(.102,.795,0,.242,.216,.196,'#92cefc',9)
 for(const j of [0,1]){
   bevelLeaf([.126,.842,.034],[-.36+j*.16,.915+.215*j,-.04],.105,'#146a9c',j?'#18b8a0':'#3c9be0',mint,'#c6fff4',-.085)
   leaf([.058,.697,.012],[-.22+j*.048,.55+j*.15,.022],.058,'#388bb2',mint)
 }
 eyes(.2,.818,.148,.172,sun)
 // Extended pointing sleeve & mitten hand aiming eagerly at the map pushbuttons
 line([[.018,.568,.089],[.216,.562,.158],[.402,.636,.096]],.066,'#ffc56e',.04)
 hand(.426,.65,.092,'#aebeff',.86)
 line([[.432,.66,.086],[.566,.658,.032]],.028,'#d4d2ff',.018)

 // --- Seated Companion Kid with Persimmon Spindle Hat & Boxed Hover-Skiff ---
 face(7.035,46.188,-.25)
 boots(0,.207,.096,.734,'#5a2e63',true)
 lathe(0,-.156,[[.518,.228,.16,gold],[.567,.222,.175,'#155e6a'],[.822,.132,.112,'#22a298'],[.852,.138,.115,gold]],8)
 gem(0,1.018,-.138,.216,.226,.194,'#452251',9)
 gem(.046,1.012,-.024,.175,.166,.115,'#120a24',9)
 for(const s of sides){
   // Glowing golden coin-eyes inside the dark hood
   gem(.048+s*.064,1.036,.09,.028,.052,.018,sun,6)
   line([[s*.148,.801,-.112],[s*.186,.676,.018],[s*.162,.661,.121]],.06,jade,.042)
   hand(s*.154,.644,.125,violet,.76)
 }
 // Tall persimmon-coral pointed spindle hat with broad golden brim & finial bead
 lathe(0,-.128,[[1.087,.276,.212,gold],[1.136,.264,.196,'#ff8636'],[1.295,.104,.116,'#f04848',-.07],[1.385,.022,.022,gold,-.122]],9)
 gem(-.124,1.4,-.128,.044,.062,.046,gold,6)
 // Miniature boxed pink hover-skiff on velvet base inside a clear faceted display case
 plate(0,.617,.188,.308,.056,.172,wine,.024,gold)
 line([[-.148,.642,.17],[-.148,.816,.17],[.148,.816,.17],[.148,.642,.17]],.008,'#b4fff2')
 line([[-.148,.642,.085],[-.148,.816,.085],[.148,.816,.085],[.148,.642,.085]],.006,mint)
 for(const s of sides)line([[s*.148,.816,.085],[s*.148,.816,.17]],.007,'#b4fff2')
 skiff(0,.714,.132,.118)
 // Translucent glass display box panes (kept in people0 so Hide guests clears them!)
 tQuad([-.146,.644,.17],[.146,.644,.17],[.146,.814,.17],[-.146,.814,.17],'#b8fff5','#e8ffff','#ffffff','#a8fff0')
 tQuad([-.146,.814,.17],[.146,.814,.17],[.146,.814,.085],[-.146,.814,.085],'#e8ffff','#ffffff','#a8fff0','#b8fff5')
 for(const s of sides)tQuad([s*.146,.644,.085],[s*.146,.644,.17],[s*.146,.814,.17],[s*.146,.814,.085],'#9cf8ee','#d4ffff','#ffffff','#9cf8ee')

 // --- Distant Background Life (visible through the sunny right arch gap) ---
 // 1. Tiny distant visitor pushing a cheerful glowing hover-cart on dry concourse floor
 face(-6.8,42.2,.6)
 disc(0,.015,0,.32,.26,ink,8,false,2.5)
 lathe(0,0,[[.08,.22,.18,plum],[.75,.14,.12,'#6b45b8'],[1.06,.16,.13,gold]],7)
 gem(.05,1.26,.02,.18,.18,.16,'#c290ff',7)
 for(let j=0;j<3;j++)leaf([.1,1.34,.04],[-.26,1.16+j*.11,-.04],.075,'#8d5ed1','#f2c8ff')
 // Little rolling/hovering crate-cart ahead of the distant visitor
 plate(.42,.38,.12,.48,.24,.32,'#268e8a',.03,gold)
 line([[.18,.68,.12],[.22,.48,.12]],.025,gold)
 for(let j=0;j<3;j++)gem(.32+j*.11,.54,.12,.06,.075,.06,[amber,mint,rose][j],5)
 // 2. Pair of tiny distant balcony visitors leaning along the curved helix rail
 const hPt=(ctx.helix||[]).find(([,x,y,z])=>x<-3.2&&x>-6.5&&z>38&&y>2.3&&y<4.6)
 if(hPt){
   const [,hx,hy,hz]=hPt
   for(const [dx,dz,cloak] of [[0,0,'#6e48b8'],[.52,.22,'#54369a']]){
     face(hx+dx,hz+dz,2.5)
     lathe(0,0,[[hy+.04,.2,.16,plum],[hy+.78,.13,.12,cloak],[hy+1.04,.14,.12,gold]],6)
     gem(0,hy+1.22,.02,.16,.16,.14,'#c596ff',6)
     leaf([.05,hy+1.3,.02],[-.24,hy+1.22,-.04],.07,'#9568d6','#f0ccff')
   }
 }
 finish('people0','Seed Court • choosing the next stop')
 finishGlass('people0','Seed Court • skiff display case glass',.26)
}
