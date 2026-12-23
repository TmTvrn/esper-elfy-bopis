// Rear wall of the floor-care bay: scrubber wall, utility sink, pegboard and detergent shelf.
import {sin,cos} from '../../core/scene-context.mjs'

export function buildFloorCareWall({block,navy,violet,obsidian,copper,S,disk,brass,face,lemon,bar,steel,spin,orb,gold,milk,line,teal,mint,plum,lilac,ice,glint,tau,silver,coral,graph,royal,sky,aqua,crimson,pink}){

  // ---- REAR FLOOR CARE • SV-42 WALL, UTILITY SINK, PEGBOARD & DETERGENT SHELF ---------------------------
  // Keep the RH access panel (lx=+0.15..+1.25, ly=2.11..2.69), FLOOR CARE sign, tube lights, hanging tools
  // and stainless utility sink in art-crew.mjs 100% protected and unobstructed.
  block(-2.59,2.52,.583,7.66,5.12,.026,navy,'#1d4f68')
  for(let i=0;i<8;i++)block(-6.32+i*1.033,2.483,.553,.044,4.974,.042,navy,violet)
  // Sign surround bezel & warm under-sign light fixtures
  block(-3.6,3.16,.529,2.78,.56,.042,obsidian,violet,.07)
  for(const x of [-4.6,-2.2]){
   block(x,2.81,.523,1.62,.14,.08,copper,navy,.042)
   for(const s of S)disk(x+s*.751,2.81,.481,.068,.182,brass,navy,2)
   face([[x-.72,2.76,.39],[x+.72,2.76,.39],[x+1.1,.9,-.08],[x-1.1,.9,-.08]],[lemon],[.14,.14,0,0])
  }
  // Warm overhead industrial hooded work-lamps cleanly above the bay & sign!
  for(const lx of [-4.2,-2.0]){
   bar([lx,4.65,-.30],[lx,3.82,-.30],.024,obsidian,steel)
   spin(lx,3.58,-.30,[[0,.34,obsidian],[.04,.34,brass],[.16,.24,navy],[.24,.10,brass]],10)
   orb(lx,3.55,-.30,.15,.08,.15,gold,milk,8)
   // Soft warm downward lamp cone
   face([[lx-.28,3.55,-.30],[lx+.28,3.55,-.30],[lx+.95,1.15,-.30],[lx-.95,1.15,-.30]],[lemon],[.12,.12,0,0])
  }
  // Heavy recovery riser routed cleanly ABOVE and PAST the RH access panel (turns down at lx=+1.36, clear of panel!)
  line([[-5.71,.22,.241],[-5.71,3.89,.241],[-5.53,4.07,.241],[1.16,4.07,.241],[1.36,3.85,.241],[1.36,1.35,.241]],.116,violet,steel)
  for(let i=0;i<9;i++)disk(-5.26+i*.78,4.07,.241,.144,.082,copper,brass,0,10)
  line([[-2.6,.36,.42],[-3.65,.36,.42],[-3.65,1.84,.42],[-4.61,1.84,.42],[-4.61,1.57,.42],[-5.18,1.57,.42],[-5.36,1.75,.42],[-5.36,3.529,.42],[-5.174,3.715,.42],[-2.25,3.715,.42],[-2.08,3.526,.42],[-2.08,3.423,.42]],.048,copper,brass)
  // Glowing turquoise spiral sight glass & amethyst sediment trap
  for(const [x,y,h,w,c,C] of [[-5.36,2.412,.62,.265,teal,mint],[-4.309,1.85,.305,.168,plum,lilac]]){
   spin(x,y,.334,[[-h,w,obsidian],[-h+.08,w,brass],[-h+.095,w*.83,c],[h-.082,w*.83,c],[h-.06,w,brass],[h,w,steel]],10)
   for(const s of S)bar([x+s*w*.695,y-h+.085,.194],[x+s*w*.695,y+h-.062,.194],.014,C,ice)
   const spiral=Array.from({length:26},(_,i)=>[x+sin(i*.545)*w*.585,y-h+.089+i*(2*h-.166)/25,.105+w*.235*cos(i*.545)])
   line(spiral,.044,C,ice)
   for(let i=0;i<6;i++)orb(x+w*.45*cos(i*8),y+h*(i-2.5)/4,.042,.019,.02,.019,C,ice,4)
   glint(x+.14,y+.12,.044,.062)
  }
  // 3-lobed golden shutoff valves
  for(const [x,y] of [[-5.69,2.62],[-4.6,1.853],[-3.65,1.37]]){
   disk(x,y,.27,.082,.28,navy,gold,2)
   for(let i=0;i<3;i++)disk(x+.086*sin(i*tau/3),y+.086*cos(i*tau/3),.112,.064,.044,gold,lemon,2,6)
   disk(x,y,.082,.038,.022,obsidian,navy,2)
  }
  // Mint-tiled splashback, clean-water header tank & brass pressure dial
  block(-2.638,1.64,.513,1.74,1.98,.086,obsidian,violet,.199)
  for(let i=0;i<5;i++)for(let j=0;j<4;j++)block(-3.26+i*.314,1.15+j*.287,.452,.305,.278,.022,j%2?teal:'#319e9f',j===3?mint:'#54c3b0')
  block(-2.396,2.327,.332,.97,.44,.34,teal,mint,.074)
  block(-2.396,2.379,.155,.854,.03,.022,mint,ice)
  glint(-2.096,2.399,.135,.068)
  disk(-3.175,2.332,.287,.192,.23,brass,obsidian,2,12)
  disk(-3.175,2.332,.159,.148,.036,milk,silver,2,12)
  bar([-3.22,2.247,.122],[-3.109,2.451,.122],.018,obsidian,coral)
  // Deep stainless utility sink apron, folded blue-and-gold towel, sparkling aqua stream, suds & coral soap pump!
  block(-2.60,.697,.264,1.417,.319,.578,graph,silver,.04)
  block(-2.27,.719,-.052,.236,.404,.048,royal,sky,.033)
  block(-2.27,.588,-.081,.234,.045,.009,gold,lemon)
  for(const x of [-3.23,-1.968])block(x,.259,.017,.048,.593,.061,graph,silver)
  block(-2.6,.907,.256,.803,.012,.339,teal,mint)
  line([[-2.6,.889,.472],[-2.6,1.483,.472],[-2.6,1.591,.381],[-2.6,1.591,.274],[-2.6,1.481,.185]],.028,copper,brass)
  for(const s of [-1,0,1])bar([-2.6+s*.011,1.243,.19],[-2.6+s*.054,.914,.191],.008,ice,aqua,.019)
  for(let i=0;i<12;i++)orb(-2.6+.15*cos(i*2.41),.912+.028*(i%3),.209+.088*sin(i),.025,.023,.022,aqua,ice,5)
  // Cute faceted coral-pink soap pump dispenser on left rim of stainless sink
  spin(-3.12,.905,.16,[[0,.048,crimson],[.02,.054,pink],[.12,.052,'#ff8fab'],[.14,.024,milk],[.18,.018,silver]],8)
  bar([-3.12,1.08,.16],[-3.06,1.08,.16],.012,milk,silver)
  block(-2.83,-.032,-.237,.753,.005,.192,navy)
  for(let i=0;i<12;i++)block(-3.174+i*.062,-.027,-.237,.022,.004,.157,steel)
  // Wringer jaws snapped accurately onto art-crew.mjs's yellow mop bucket (-1.637, -0.639)
  block(-1.637,.545,-.639,.315,.046,.382,gold,lemon,.012)
  for(const x of [-1.71,-1.564])disk(x,.612,-.645,.044,.292,navy,steel,2)
  // Organized framed dark-indigo pegboard with brass drip ledge, coiled hose reel, mops, squeegee, broom & star wheel
  block(-.94,1.62,.528,1.88,1.58,.038,obsidian,navy,.06)
  block(-.94,2.45,.425,1.94,.078,.205,obsidian,brass,.018)
  block(-.94,.86,.455,1.86,.055,.15,navy,steel,.014)
  for(const [z,r,c] of [[.38,.308,navy],[.265,.274,aqua],[.172,.252,gold],[.128,.118,brass],[.066,.07,obsidian]])disk(-1.58,2.08,z,r,.096,c,c,2,12)
  line([[-1.535,2.06,.008],[-1.645,1.55,.05],[-1.38,1.34,.072],[-1.24,1.46,.08],[-1.30,2.05,.275]],.023,obsidian,graph)
  for(const x of [-1.14,-.82,-.46,-.16]){
   disk(x,2.34,.35,.054,.145,gold,navy,2)
   line([[x,2.36,.225],[x+.042,2.23,.225],[x-.028,x<-.95?.99:x<-.65?1.18:1.78,.225]],.021,silver,gold)
  }
  // Twisted ivory rope mop
  for(let i=0;i<9;i++)bar([-1.17+.055*cos(i),1.28,.232+.04*sin(i)],[-1.16+.12*sin(i*4),.89+.026*sin(i),.23+.10*cos(i*4)],.019,silver,milk,.026)
  // Colorful angled bristle broom on peg 2
  block(-.85,1.22,.222,.28,.075,.07,obsidian,gold,.015)
  for(let i=0;i<7;i++)bar([-.96+i*.036,1.18,.222],[-.98+i*.042,.95,.222],.018,i%2?coral:gold,i%2?pink:lemon,.022)
  // Broad yellow split-blade squeegee on peg 3
  block(-.48,1.76,.22,.36,.078,.078,steel,gold,.015)
  for(const s of S)block(-.48+s*.092,1.692,.22,.168,.065,.058,obsidian,lilac)
  // Turquoise star-cut scouring wheel on peg 4
  for(let i=0;i<8;i++)bar([-.18,1.675,.236],[-.18+.162*cos(i*tau/8),1.675+.162*sin(i*tau/8),.235],.026,teal,mint,.042)
  disk(-.18,1.675,.208,.082,.088,brass,obsidian,2)
  // Vented dry cubby column beside lockers (cleanly below RH access panel): folded coral/mint cloths + 2 spare rotary brush pads!
  block(.09,1.22,.43,.30,1.56,.26,obsidian,navy,.025)
  for(const sy of [.52,.98,1.44,1.74,1.98])block(.09,sy,.38,.28,.026,.22,steel,silver)
  for(let i=0;i<2;i++){
   block(.09,1.81+i*.06,.34,.22,.048,.16,coral,'#ff9a76',.015)
   block(.09,1.51+i*.06,.34,.22,.048,.16,teal,mint,.015)
  }
  for(const [py,c,C] of [[1.21,teal,mint],[.75,silver,milk]]){
   disk(.09,py,.34,.18,.085,c,C,2,12)
   disk(.09,py,.295,.058,.02,obsidian,brass,2,8)
  }
  // Two arched dry-store lockers below RH access panel with trefoil brass latches
  for(const x of [.48,.976]){
   block(x,1.065,.442,.477,1.793,.211,graph,'#edb597',.104)
   for(let i=0;i<3;i++){
    block(x,.521+i*.064,.328,.212,.029,.018,obsidian,steel)
    disk(x+.056*cos(i*tau/3),1.161+.056*sin(i*tau/3),.299,.053,.041,brass,milk,2,6)
   }
   disk(x,1.161,.277,.041,.027,navy,obsidian,2)
  }
  // Top detergent shelf — stops cleanly at lx=+0.12 (100% clear of RH access panel & duct!)
  // 8 glowing magenta, lime-green, cyan & violet detergent jugs/sprayers with distinct handles & emblems.
  block(-1.03,2.64,.335,2.30,.092,.43,obsidian,silver,.03)
  for(let i=0;i<8;i++){
   const x=-2.02+i*.282,t=i<2?0:i<5?1:i<7?2:3
   const c=[plum,'#4d8c0a',navy,teal][t],C=[pink,'#daff42',lilac,mint][t]
   const h=[.315,.275,.415,.365][t],y=2.69+h
   block(x,2.69+h*.5,.285,.226,h,.205,c,C,.044)
   disk(x-.04,y+.04,.285,.058,.098,C,c)
   if(t===0)line([[x-.054,y+.018,.285],[x+.095,y+.058,.285],[x+.098,y-.168,.285]],.024,pink,'#ff8fab')
   if(t===1)line([[x-.04,y,.285],[x-.052,y+.122,.285],[x-.136,y+.178,.285]],.034,lemon,milk)
   if(t>=2)glint(x,y-.19,.168,.066)
   else for(let j=0;j<(t?1:3);j++)disk(x+.042*sin(j*tau/3),y-.155+.035*cos(j*tau/3),.172,t?.044:.021,.016,milk,ice,2,6)
  }
}
