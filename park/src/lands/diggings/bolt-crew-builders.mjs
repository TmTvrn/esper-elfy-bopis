// The vignettes around the Bolt Crew workshop: two young alien builders with a glowing pedestal, a test-bot stand, an
// inspection booth with its pilot and a sample rack. All stay clear of the aisle.
import {berry,frame,FLOOR,PI,gold,neonPink,fire,C,ink,sun,mint,steel} from './bolt-crew-kit.mjs'
import {eye,sprue} from './bolt-crew-playsets.mjs'
import {sin,cos} from '../../core/scene-context.mjs'

// Foreground-right alien kids admiring a miniature robot on a glowing crystal-base pedestal,
// plus flanking faceted purple-amethyst crystal rock columns and the right inset test-pilot booth.
export function crew(){
 const rock=['#491f4c','#301b3e','#6b2956','#391a3f','#5a295a','#251732','#451941']
 const crystal=(F,x,y,z,r,dir=1)=>{
  for(const [dx,dy,dz,s,c] of [
   [0,2.1,0,.38,'#b830ff'],[dir*.75,1.45,.32,.32,'#e94cff'],[-dir*.68,1.32,-.28,.30,'#9c28eb'],
   [dir*.36,1.68,-.42,.28,'#ff66ea']
  ]){
   const v=[x+dx*r,y+dy*r,z+dz*r]
   F.beam([x,y,z],v,r*s,c,false,'gem')
   F.face([v,[x+r*dx*.42-r*.16,y+.45*r,z+r*dz*.42+.2*r],[x+r*dx*.42+r*.16,y+.55*r,z+r*dz*.42+.24*r]],['#fff6ff','#b12cf2','#ff88fd'])
  }
  F.put('glowSeed',x,y+r*.95,z,r*.88,r*1.12,r*.88,berry)
 }

 // ---- 1. FOREGROUND-RIGHT VIGNETTE: TWO EXCITED ALIEN KIDS + GLOWING CRYSTAL-BASE PEDESTAL + MINI-ROBOT ----
 // Placed cleanly off the wide yellow-dashed aisle (x >= -1.55) and clear of the right rock crag & S5/I (z <= 62.6).
 const V=frame(-.76,FLOOR,62.30,-PI/2-.16,1)
 const {ball,put,box,beam,cyl,face,shadow}=V

 // Glowing crystal-base display pedestal right in front of the two kids (lx=0.02, lz=0.16)
 const px=.02, pz=.16
 shadow(px,.004,pz,.26,.24,'#1a0f26')
 box(px,.04,pz,.38,.08,.36,'#3a2046')                                // dark plum plinth base
 box(px,.085,pz,.36,.02,.34,gold)                                    // lower gold frame trim
 box(px,.44,pz,.38,.06,.36,'#4b2858')                                // beveled top cap
 box(px,.474,pz,.35,.018,.33,'#e6d9e8')                              // light tabletop pad
 box(px,.412,pz,.39,.022,.37,gold)                                   // upper gold trim lip
 // Four corner pillars framing the open glowing crystal vitrine base
 for(const sx of [-1,1])for(const sz of [-1,1]){
  box(px+sx*.162,.25,pz+sz*.152,.052,.34,.052,'#442450')
  box(px+sx*.168,.25,pz+sz*.158,.018,.32,.018,gold)
 }
 // Recessed dark-violet vitrine core packed with glowing faceted purple-amethyst crystals!
 box(px,.25,pz,.26,.31,.24,'#221032')
 crystal(V,px-.05,.10,pz+.04,.11,1)
 crystal(V,px+.06,.10,pz-.01,.095,-1)
 put('glass',px,.25,pz+.155,.28,.29,.008,'#f0b8ff')
 put('glass',px-.165,.25,pz,.008,.29,.26,'#f0b8ff')
 face([[px-.14,.11,pz+.162],[px+.14,.11,pz+.162],[px+.14,.39,pz+.162],[px-.14,.39,pz+.162]],[berry,neonPink,'#8a20d8',berry],'glow')
 // Miniature articulated orange/ivory Bolt Crew robot standing proudly on the pedestal top!
 const rx=px-.02, ry=.486, rz=pz+.01
 shadow(rx,ry+.002,rz,.09,.08,'#7c6788')
 eye(V,rx,ry+.192,rz,.044,fire)
 cyl(rx,ry+.232,rz,.018,.012,'y',gold)
 box(rx,ry+.122,rz,.082,.072,.054,C.ivo)
 box(rx,ry+.126,rz+.029,.052,.042,.010,fire)
 cyl(rx,ry+.126,rz+.036,.014,.008,'z',gold)
 for(const k of [-1,1]){
  // articulated legs & chunky orange boots
  beam([rx+k*.024,ry+.088,rz],[rx+k*.036,ry+.030,rz],.015,ink)
  box(rx+k*.038,ry+.020,rz+.010,.042,.034,.056,fire)
  box(rx+k*.038,ry+.008,rz+.014,.044,.012,.060,gold)
  // left arm fitted, right shoulder waiting for the orange snap-pauldron Kid 2 is attaching!
  beam([rx+k*.048,ry+.142,rz],[rx+k*.074,ry+.096,rz+.02],.013,ink)
  ball(rx+k*.074,ry+.096,rz+.02,.018,.018,.018,k<0?fire:gold)
  if(k<0)ball(rx+k*.052,ry+.146,rz,.026,.024,.026,fire)
 }
 // Loose tiny snap-parts resting on the pedestal beside the mini-robot
 box(px+.10,ry+.016,pz+.09,.036,.024,.028,fire,0,.4,0)
 cyl(px+.12,ry+.016,pz+.03,.020,.022,'y',berry)

 // ---- LEFT ALIEN KID (Turquoise crystal-fin builder in marigold utility smock holding salmon sprue) ----
 const K1=frame(-1.04,FLOOR,62.34,-PI/2+.65,1)
 K1.shadow(0,.005,0,.17,.16,ink)
 for(const k of [-1,1]){
  // chunky boots & trousers
  K1.box(k*.064,.052,.022,.094,.086,.15,ink)
  K1.box(k*.064,.074,.042,.088,.056,.138,'#a8563c')
  K1.beam([k*.062,.092,0],[k*.046,.218,0],.038,'#523564')
 }
 // marigold utility smock, pockets, leather belt, satchel bag
 K1.put('flute',0,.41,0,.145,.34,.118,gold,0,0,-.04)
 K1.box(0,.275,.106,.155,.092,.024,'#f09b18')
 K1.box(0,.33,.108,.215,.026,.030,'#754035')
 K1.box(0,.33,.126,.056,.038,.012,sun)
 K1.box(-.145,.295,-.02,.068,.135,.12,'#c87222',0,0,.16)             // side builder satchel
 K1.box(-.148,.34,-.02,.072,.038,.124,gold,0,0,.16)
 K1.cyl(0,.59,0,.108,.056,'y','#6e2c54')                             // plum collar scarf
 // Expressive turquoise head with swept-back multi-layered crystal fins
 K1.ball(0,.74,0,.165,.162,.142,'#26c6cf')
 for(let i=0;i<6;i++){
  const a=i*.48-.95
  const v=[-.03,-.04+i*.012,-.02]
  const tip=[-.06-.03*(i%2),.76+.17*sin(a)+.08,-.19-.14*cos(a)]
  K1.beam([v[0],.74+v[1],v[2]],tip,.082,i%2?'#4de4e8':'#148ea6',false,'gem')
 }
 // Large glossy dark eye with bright gold iris ring & crisp catchlight
 for(const k of [-1,1]){
  const u=k*.074
  K1.cyl(u,.745,.118,.048,.034,'z',gold)
  K1.cyl(u,.746,.138,.038,.020,'z',ink)
  K1.ball(u-.012,.762,.150,.012,.015,.008,'#ffffff',true,'seed')
  K1.box(u,.688,.124,.026,.011,.012,'#ff8c86',0,0,k*.35)
 }
 K1.ball(0,.672,.132,.028,.015,.018,'#62234c')
 // Articulated arms reaching forward holding up a bright salmon sprue with missing piece!
 for(const k of [-1,1]){
  const sh=[k*.115,.54,.03], el=[k*.105,.46,.16], hd=[k*.052,.535,.275]
  K1.beam(sh,el,.042,gold);K1.beam(el,hd,.032,'#563367')
  K1.ball(...hd,.038,.038,.034,'#26c6cf')
 }
 sprue(K1,0,.62,.295,.092,'#fa704b')

 // ---- RIGHT ALIEN KID (Shorter lilac petal-crest builder in mint apron fitting shoulder piece onto mini-bot) ----
 const K2=frame(-.55,FLOOR,62.46,-PI/2-.72,1)
 K2.shadow(0,.005,0,.15,.14,ink)
 for(const k of [-1,1]){
  K2.box(k*.056,.044,.018,.082,.072,.13,ink)
  K2.box(k*.056,.062,.036,.076,.048,.12,'#a5533a')
  K2.beam([k*.054,.080,0],[k*.040,.182,0],.033,'#5a3b70')
 }
 // violet tunic + cute mint-green craftsman apron with pocket
 K2.put('flute',0,.34,0,.128,.275,.104,'#7a48b8',0,0,.05)
 K2.box(0,.285,.092,.144,.165,.026,'#74e8bc')
 K2.box(0,.235,.108,.112,.064,.016,'#52c69c')
 K2.cyl(0,.49,0,.095,.046,'y','#227179')
 // Expressive lilac head with bell-petal crest, triangular luminous aqua/mint ears & happy smile
 K2.ball(0,.625,0,.152,.148,.128,'#d788ef')
 K2.put('flute',0,.738,0,.158,.128,.118,'#ea9eff')
 for(let i=0;i<5;i++){
  const a=i*.54-1.08
  K2.beam([0,.66,-.02],[sin(a)*.12,.72+.08*cos(a),-.15-.05*cos(a)],.068,i%2?'#e89eff':'#9f55ce',false,'gem')
 }
 for(const s of [-1,1]){
  K2.put('gem',s*.152,.665,.02,.052,.185,.062,'#d788ef',0,0,-s*.72)
  K2.put('gem',s*.156,.665,.042,.030,.128,.032,mint,0,0,-s*.72,true)
 }
 // Joyful squinting eyes & wide delighted smile
 for(const k of [-1,1]){
  const u=k*.058
  K2.box(u,.632,.122,.042,.014,.016,ink,0,0,k*-.36)
  K2.box(u,.642,.122,.042,.014,.016,ink,0,0,k*.36)
  K2.box(u*1.25,.592,.118,.026,.011,.012,'#ff7ca8')
 }
 K2.box(0,.572,.126,.056,.024,.016,'#62234c')
 K2.box(0,.564,.130,.034,.011,.012,'#ff8eb6')
 // Arms reaching eagerly toward the miniature robot's shoulder holding the bright orange pauldron!
 for(const k of [-1,1]){
  const sh=[k*.098,.455,.028], el=[k*.088,.395,.145], hd=[k*.042,.445,.255]
  K2.beam(sh,el,.036,'#7a48b8');K2.beam(el,hd,.028,'#8f5ad0')
  K2.ball(...hd,.033,.033,.030,'#d788ef')
 }
 // Bright orange shoulder piece poised in Kid 2's hands right beside the mini-bot!
 K2.ball(0,.46,.278,.038,.032,.034,fire)
 K2.cyl(0,.46,.298,.016,.012,'z',gold)

 // ---- 2. MINI WORKBENCH TEST-BOT STAND ON WEST END OF S5/I ----
 const G=frame(-.88,1.075,63.65,-PI/2-.38)
 G.box(0,-.024,0,.241,.047,.252,'#48204b')
 G.box(0,.013,0,.242,.027,.241,gold)
 G.box(0,.105,0,.072,.14,.068,'#9a5a32')
 G.box(0,.195,0,.155,.046,.11,gold)
 eye(G,0,.275,.012,.060,fire)
 G.cyl(0,.312,.014,.062,.020,'y',gold)
 for(const d of [-1,1]){
  G.beam([d*.072,.195,.01],[d*.135,.155,.065],.014,C.org)
  G.ball(d*.135,.155,.065,.022,.022,.022,gold)
 }

 // ---- 3. RIGHT FOREGROUND FACETED AMETHYST CRYSTAL COLUMN & GLOWING INSET TEST-PILOT BOOTH ----
 // Hugs the west-facing edge of the right portal rock cheek (x=-1.26, z=60.48), zero aisle intrusion.
 const RB=frame(-1.26,1.46,60.48,-PI/2-.35)
 // Beveled dark-plum & gold inspection booth housing
 RB.box(0,-.26,0,.38,.09,.30,'#44204c')
 RB.box(0,-.205,.02,.39,.03,.32,gold)
 RB.box(0,.28,0,.39,.10,.31,'#44204c')
 RB.box(0,.225,.02,.39,.028,.32,gold)
 RB.box(0,.01,-.12,.34,.44,.04,'#2b163b')
 RB.box(0,.205,.0,.28,.024,.22,sun,0,0,0,true)
 RB.face([[-.15,.19,.10],[.15,.19,.10],[.15,-.18,.10],[-.15,-.18,.10]],['#ffd868','#ffd868','#281408','#281408'],'glow')
 for(const d of [-1,1]){
  RB.box(d*.172,.01,.0,.042,.44,.28,'#4e2658')
  RB.cyl(d*.152,.01,.132,.016,.42,'y',gold)
 }
 RB.put('glass',0,.01,.138,.30,.40,.008,'#d4f4ff')
 // Cheerful waving cyan-faced, orange-helmeted test-pilot inside the glowing booth!
 RB.put('flute',0,-.10,.01,.086,.13,.072,'#6e3ba8')
 RB.box(0,-.08,.048,.076,.06,.02,gold)
 eye(RB,0,.045,.012,.072,C.cyan)
 RB.put('dome',0,.078,.006,.082,.072,.078,fire)
 RB.cyl(0,.108,.012,.084,.018,'y',gold)
 for(const d of [-1,1])RB.cyl(d*.078,.048,.012,.024,.024,'x',gold)
 // Waving thumbs-up arm!
 RB.beam([-.068,-.05,.02],[-.115,-.02,.085],.018,'#6e3ba8')
 RB.ball(-.115,-.02,.085,.026,.026,.024,gold)
 RB.box(-.115,.006,.088,.012,.028,.012,gold)
 // Faceted amethyst rock column & glowing purple-magenta crystal spires above & below the right booth
 const RC=frame(-1.26,0,60.48,-PI/2-.35)
 for(const [y,s,c] of [[.34,.28,rock[0]],[.68,.30,rock[2]],[.98,.26,rock[4]],[1.98,.28,rock[1]],[2.38,.32,rock[2]],[2.78,.28,rock[4]]]){
  RC.put('stone',.06,y,-.08,s*1.2,s*1.3,s,c,.4*y,.3,y*.5)
 }
 crystal(RC,.02,2.08,.06,.19,-1)
 crystal(RC,-.04,2.46,.02,.17,1)
 crystal(RC,-.02,.28,.08,.18,-1)
 crystal(RC,.06,.72,.05,.15,1)

 // ---- 4. LEFT FOREGROUND FACETED AMETHYST CRYSTAL COLUMN & COPPER GAUNTLET SAMPLE RACK ----
 const rack=frame(-3.755,1.27,60.206,-PI/2+.48,.65)
 rack.box(0,0,0,.426,1.57,.042,'#371936')
 for(let j=-1;j<=1;j++){
  const y=j*.471
  for(const d of [-1,1]){
   rack.box(d*.182,y,.026,.026,.436,.032,gold)
   rack.box(0,y+d*.211,.026,.364,.026,.032,gold)
   rack.cyl(d*.097,y+.131,.047,.023,.152,'y',steel)
   rack.box(d*.097,y+.051,.061,.129,.126,.103,fire)
   for(let i=-1;i<=1;i++)rack.box(d*.097+.039*i,y-.048,.089,.031,.106,.065,gold,.32)
  }
 }
 // Faceted purple-amethyst rock column & glowing crystal clusters flanking the left portal edge
 const LC=frame(-3.74,0,60.12,-PI/2+.48,.81)
 for(const [y,s,c] of [[.30,.32,rock[2]],[.65,.28,rock[0]],[.95,.26,rock[4]],[2.32,.30,rock[2]],[2.72,.34,rock[4]],[3.08,.28,rock[1]]]){
  LC.put('stone',-.08,y,-.06,s*1.3,s*1.2,s,c,.5*y,.2,y*.4)
 }
 crystal(LC,.04,2.30,.08,.20,1)
 crystal(LC,-.06,2.68,.06,.18,-1)
 crystal(LC,.04,.24,.08,.18,1)
 crystal(LC,-.04,.64,.06,.15,-1)
}
