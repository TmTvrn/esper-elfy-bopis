// Floor pavers and the rear wall of lit cubbies with collectible bots behind the Bolt Crew workshop.
import {fire,gold,C,mint,sun,ink,berry,pear,steel,frame,PI} from './bolt-crew-kit.mjs'
import {cos,sin} from '../../core/scene-context.mjs'

// Helper for collectible low-poly mini-bots displayed inside the rear glowing showcase cubbies.
export function showcaseBot(R,x,y,z,style){
 const pal=[
  [fire,gold,C.ivo,mint],[C.cyan,C.bl,C.ivo,sun],[C.red,gold,ink,mint],
  [berry,C.pink,C.cyan,sun],[C.brz,C.lime,C.ivo,pear],[C.teal,C.org,steel,mint],
  [gold,fire,C.navy,sun]
 ][style%7]
 const [c1,c2,c3,glowCol]=pal
 R.box(x,y+.012,z,.24,.024,.18,ink)                                  // dark display plinth
 const k=style%4
 if(k===0){
  // Chunky upright mecha-bot
  R.box(x,y+.15,z,.13,.13,.09,c1)
  R.box(x,y+.15,z+.048,.08,.07,.016,c2)
  R.ball(x,y+.255,z,.056,.052,.050,c3)
  R.box(x,y+.255,z+.046,.054,.020,.014,glowCol,0,0,0,true)
  for(const d of [-1,1]){
   R.box(x+d*.092,y+.15,z,.042,.12,.048,c2,0,0,d*.18)
   R.box(x+d*.046,y+.056,z,.046,.076,.062,c1)
  }
 } else if(k===1){
  // Compact wheeled rover-bot with turret head
  R.box(x,y+.082,z,.20,.068,.11,c1)
  R.box(x-.04,y+.14,z,.09,.064,.095,c3)
  R.box(x+.04,y+.145,z,.075,.075,.075,c2)
  R.box(x+.04,y+.15,z+.042,.042,.024,.014,glowCol,0,0,0,true)
  for(const d of [-1,1])R.cyl(x+d*.068,y+.048,z+.058,.034,.024,'z',ink)
 } else if(k===2){
  // Tall articulated strider-walker
  R.box(x,y+.215,z,.12,.075,.075,c1)
  R.ball(x,y+.285,z,.046,.042,.042,c2)
  R.box(x,y+.285,z+.038,.038,.018,.012,glowCol,0,0,0,true)
  for(const d of [-1,1]){
   R.beam([x+d*.042,y+.185,z],[x+d*.078,y+.11,z],.018,c2)
   R.beam([x+d*.078,y+.11,z],[x+d*.052,y+.028,z],.016,c1)
   R.box(x+d*.052,y+.028,z,.048,.024,.064,c3)
  }
 } else {
  // Twin-claw / stacked tower-bot
  R.box(x,y+.075,z,.16,.075,.10,c1)
  R.box(x,y+.15,z,.12,.070,.09,c2)
  R.box(x,y+.22,z,.09,.065,.08,c3)
  R.ball(x,y+.285,z,.042,.042,.042,glowCol,true,'seed')
  for(const d of [-1,1])R.beam([x+d*.07,y+.14,z],[x+d*.105,y+.23,z+.02],.014,c2)
 }
}
export function shopFinish(){
 const F=frame(0,0,69,-PI/2),{box,face}=F
 // Split hex pavers with a broken line of reflected honey, cyan and violet highlights (wide yellow-dashed aisle stays 100% open).
 const plum=['#392642','#422c4c','#34253f','#452b49','#32233f','#3c2743']
 box(-1.656,.0805,4.348,4.236,.001,8.744,'#251d33')
 for(let i=0;i<14;i++)for(let j=0;j<26;j++){
  const x=-3.61+i*.293,z=.239+.338*j+(i%2)*.169
  if(z>8.555)continue
  const k=(17*i+11*j)%6,p=plum[k]
  const q=i===4&&j%4===1?'#a45f5e':i===7&&j%3===0?'#65588c':i===2&&j%3===1?'#345668':plum[(k+1)%6]
  face(Array.from({length:6},(_,n)=>[x+.191*cos(n*PI/3),.082,z+.191*sin(n*PI/3)]),[p,p,q,q,p,p])
 }
 for(let i=0;i<7;i++){
  F.shadow(-3.306,.083,8.05-i*1.15,.648,.533,'#261831')
  for(let k=0;k<3;k++)box(-2.767+k*.124,.0832,8.15-i*1.15-.077*k,.126,.001,.054,['#2c7e86','#3f5470','#403456'][k],0,-.28)
 }
 // ---- REAR GLOWING SHOWCASE CUBBIES (2 rows x 7 illuminated cubbies packed with collectible bots) ----
 const R=frame(-2,.08,69.08,-PI/2)
 // Dark plum lower storage cabinetry with recessed drawers & brass handles
 R.box(1.78,.42,-.12,3.62,.84,.36,'#2f213b')
 R.box(1.78,.855,-.06,3.64,.045,.42,'#462d54')
 R.box(1.78,.862,.152,3.62,.024,.02,gold)
 for(let i=0;i<7;i++){
  const cx=.28+i*.50
  for(let r=0;r<2;r++){
   const dy=.22+r*.36
   R.box(cx,dy,.068,.43,.29,.02,'#3c2b4a')
   R.box(cx,dy+.04,.082,.14,.024,.014,gold)
  }
 }
 // Two glowing golden-amber showcase cubby rows (y=0.88..1.42 and y=1.44..1.98)
 R.box(1.78,1.45,-.18,3.62,1.18,.06,'#251633')
 for(const sy of [.88,1.43,2.00]){
  R.box(1.78,sy,-.04,3.64,.048,.42,'#6e3040')
  R.box(1.78,sy-.006,.172,3.62,.026,.022,gold)
 }
 for(let i=0;i<=7;i++){
  // the first two places below are one wide shelf, so a divider does not cut through the packs
  const h=i===1?.57:1.14,y=i===1?1.725:1.44
  R.box(.03+i*.50,y,-.04,.042,h,.38,'#42244c')
  R.box(.03+i*.50,y,.154,.018,h-.02,.016,gold)
 }
 for(let row=0;row<2;row++){
  const y0=row?1.455:.905
  for(let i=0;i<7;i++){
   const cx=.28+i*.50
   // Vibrant cubby back card + warm amber overhead LED bar + soft additive golden showcase wash
   const cardCol=['#1f4b9c','#246e8c','#72264e','#2c4c96','#522878','#1f6b6e','#7a3822'][(i+row*3)%7]
   R.box(cx,y0+.24,-.12,.45,.48,.02,cardCol)
   R.box(cx,y0+.465,.02,.41,.022,.05,sun,0,0,0,true)
   R.face([[cx-.21,y0+.45,.04],[cx+.21,y0+.45,.04],[cx+.21,y0+.04,-.08],[cx-.21,y0+.04,-.08]],['#ffd868','#ffd868','#301606','#301606'],'glow')
   // Individually sculpted colorful collectible mini-bot inside every cubby!
   // The first two places of the lower row are for the Clickle packs alone, so their names can be read.
   if(row||i>1)showcaseBot(R,cx,y0,.01,i+row*3)
  }
 }
}
