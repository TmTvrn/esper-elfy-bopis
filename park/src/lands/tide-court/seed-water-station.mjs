// The bins, bottle-fill station and planter of Seed Court.
import {sin,cos} from '../../core/scene-context.mjs'

export function buildSeedWaterStation({face,surface,plate,gold,sun,bronze,sides,ink,disc,line,cream,gem,leaf,tQuad,lathe,bevelLeaf,wine,berry,star}){

 // =========================================================================
 // 3. RIGHT BINS & WATER STATION + OVERHANGING BLOOMING PLANTER (PL-N1 East)
 // Preserves existing BINS (u=-.65, y=1.28) and WATER (u=.15, y=1.50) signs
 // at v=.012, and keeps the Fire extinguisher at u=.75 completely free.
 // =========================================================================
 face(3.4,50.3,Math.PI/2)
 surface(3.394,.002,5.488,.002,['#063b4c','#0e5d70','#0a6476','#1d7f89','#0b4b60'],7,9)
 for(const y of [.343,1.716,3.083,4.441])plate(0,y,.064,3.396,.122,.064,gold,.018,'#fffbc2')
 // Vertical brass corner guard along the front edge facing Seed Court
 plate(-1.67,2.74,.055,.075,5.42,.055,gold,.016,sun)
 // Beveled bronze & gold brackets framing existing BINS and WATER signs (at v=.008 behind .012)
 for(const [u,y,w,h] of [[-.65,1.28,1.047,.224],[.15,1.5,.851,.21]]){
   plate(u,y,.008,w,h+.04,.004,bronze,.032,gold)
   for(const s of sides)plate(u+s*(w/2+.022),y,.048,.044,h,.046,gold,.016,sun)
 }
 // Clean colorful Plum/Amber Waste Bin (u=-.9) & Olive-Emerald/Lime Recycling Bin (u=-.4)
 for(const i of [0,1]){
   const u=-.9+.5*i,c=i?'#188f62':'#4e2a70',cHi=i?'#26ad7a':'#683a8f',hood=i?'#a6ec4b':'#ff9d22'
   // Dark plinth shadow + faceted bin front panel + recessed lower service door
   plate(u,.03,.455,.49,.055,.04,ink,.01)
   plate(u,.435,.468,.488,.855,.014,c,.026,cHi)
   plate(u,.305,.482,.444,.49,.016,cHi,.022,ink)
   // Chunky chamfered sloped top hood with sunlit ridge
   plate(u,.938,.496,.498,.116,.132,hood,.03,sun)
   plate(u,.995,.435,.465,.052,.345,hood,.02,sun)
   if(i){
     // Recycling bin diamond bottle aperture with deep dark interior
     disc(u,.7,.478,.152,.152,hood,4,true)
     disc(u,.7,.562,.122,.122,'#140a22',4,true)
   }else{
     // Waste bin clean horizontal slot with amber surround
     plate(u,.7,.492,.392,.142,.022,hood,.016,sun)
     plate(u,.7,.498,.362,.112,.014,'#140a22',.018)
   }
   // Crisp ivory cup & bottle pictograms in relief on doors
   const cup=[[-.064,.435],[.064,.435],[.043,.28],[-.043,.28],[-.064,.435],[-.058,.405],[.058,.405]]
   const bottle=[[-.028,.462],[.028,.462],[.028,.408],[.06,.376],[.06,.272],[-.06,.272],[-.06,.376],[-.028,.408],[-.028,.46]]
   line((i?bottle:cup).map(([x,y])=>[x+u,y,.49]),.01,cream)
   // Chunky beveled brass foot pedal & door lock knob
   plate(u,.106,.532,.182,.072,.062,gold,.018,sun)
   gem(u+.178*(i?-1:1),.515,.488,.026,.026,.014,gold,6)
 }
 // Glowing cyan illuminated bottle-fill WATER station (u=.15)
 for(const s of sides)plate(.15+s*.218,.69,.168,.05,1.37,.162,'#a4d4f8',.024,'#eaf4ff')
 plate(.15,.592,.108,.425,1.16,.024,'#0d568c',.042,'#46c4ff')
 // Upper cobalt-blue droplet header panel
 plate(.15,1.275,.174,.452,.175,.138,'#3a7ae0',.034,'#e8f3ff')
 leaf([.15,1.212,.184],[.15,1.355,.186],.052,'#24f0ff','#d4ffff')
 // Glowing backlit cyan bottle-fill alcove (bright cyan-white core + bottle silhouette)
 plate(.15,.98,.118,.32,.25,.012,'#14a8f0',.02,'#70f4ff')
 plate(.15,.985,.124,.22,.2,.008,'#48e4ff',.016,'#c8ffff')
 const fillBottle=[[-.024,1.03],[.024,1.03],[.024,.992],[.048,.968],[.048,.882],[-.048,.882],[-.048,.968],[-.024,.992],[-.024,1.03]]
 line(fillBottle.map(([x,y])=>[x+.15,y,.132]),.009,'#e6ffff')
 // Glowing cyan overhead fill nozzle strip & translucent water shimmer
 plate(.15,1.072,.16,.26,.026,.038,'#98fcff',.006,'#ffffff')
 tQuad([.01,.87,.145],[.29,.87,.145],[.29,1.06,.145],[.01,1.06,.145],'#26e4ff','#26e4ff','#c4ffff','#c4ffff')
 tQuad([.135,.87,.152],[.165,.87,.152],[.16,1.06,.152],[.14,1.06,.152],'#ffffff','#ffffff','#78f8ff','#78f8ff')
 // Stainless drip grate with aqua shimmer glints & brushed metallic basin lip
 plate(.15,.85,.34,.41,.01,.165,'#2cc4e8',.004)
 for(let i=0;i<8;i++)plate(-.02+.049*i,.858,.355,.018,.008,.17,'#2d415e',.002)
 plate(.15,.808,.378,.49,.078,.042,'#cde9ff',.018,'#ffffff')
 // Overhanging sculpted wall planter box & overflowing blooming vines (u∈[-1.55,.32], y>=2.25)
 lathe(-.44,.155,[[2.42,.185,.14,ink],[2.67,.298,.196,'#6a3564'],[2.716,.304,.204,gold],[2.742,.296,.192,'#3e2246']],10)
 for(let i=0;i<5;i++){
   const u=-1.26+i*.395,y=2.48+.39*sin(i*1.47)
   line([[-.41,2.695,.2],[(u-.44)*.5,3.15,.235],[u,3.095,.235],[u-.092,y,.298]],.038,'#9ec630',.02)
   for(const s of sides){
     bevelLeaf([u,3.09,.242],[u+s*(.25+.07*cos(i)),3.4+.34*sin(1.75*i+s),.33],.15,s===1?wine:'#6c8e18',s===1?berry:'#b8de2c',s===1?'#ff648c':'#ecff70',gold,.07*s)
     leaf([u-.06,y+.168,.286],[u+.16*s,y-.14,.418],.112,s===1?'#b4e02a':'#eb265a','#ffbe96',-.06*s)
   }
   // Luminous glowing chartreuse-lime lantern bell-bud at each vine tip
   gem(u-.088,y-.045,.308,.07,.122,.084,'#e8ff42',6)
   star(u-.088,y-.045,.394,.055,cream)
 }
}
