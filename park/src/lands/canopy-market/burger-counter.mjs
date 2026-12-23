// The Dripburger counter of the Sky Canteen, facing east.
export function buildBurgerCounter(kit){
 const {beam,B,S,burger,CHERRY,PLUM,SOUR,slab,Y,INK2,PINK,CYAN,CREAM,VIOLET,BUN,STEEL,JAM}=kit
 // =========================================================================================================
 // ---- Dripburger counter z 5.7..10.3 ---------------------------------------------------------------------
 {
  slab(-18,5.60,10.40,0,.007,1.08,'#36152f')                             // painted floor contact shadow
  slab(-18,5.72,10.28,0,.123,.78,PLUM)
  slab(-18,5.70,10.30,.007,.032,.81,INK2)                                // recessed plinth shadow toe-kick
  B(-17.61,-17.592,.042,.082,6.04,9.96,'#877696')                        // brushed steel kickplate rail
  slab(-18,5.71,10.29,.104,.022,.86,'#5c0820')                           // body-to-plinth overhang shadow reveal
  slab(-18,5.7,10.3,.12,.87,.92,CHERRY)
  slab(-17.94,5.63,10.37,.99,.13,1.05,CREAM)
  slab(-17.94,5.622,10.378,1.046,.024,1.066,'#dce6eb')                   // sculpted chrome counter bullnose
  slab(-17.94,5.626,10.374,1.028,.018,1.06,'#8d9ca6')                   // lower chrome shadow bevel
  // Recessed checkerboard skirt with molded plum frame & top catchlight
  B(-17.555,-17.522,.118,.134,5.99,10.01,PLUM)
  B(-17.555,-17.522,.414,.440,5.99,10.01,PLUM)
  B(-17.532,-17.518,.436,.448,5.99,10.01,'#d8c8de')
  for(const [z0,z1] of [[5.99,6.022],[9.978,10.01]])B(-17.555,-17.522,.118,.440,z0,z1,PLUM)
  for(let i=0;i<22;i++)for(let j=0;j<2;j++)B(-17.56,-17.53,.13+j*.143,.273+j*.143,6.02+i*.18,6.2+i*.18,(i+j)%2?SOUR:VIOLET)
  B(-17.55,-17.524,.945,.99,5.98,10.02,'#690822')                        // deep shadow cove behind lime zig-zag
  for(let i=0;i<8;i++){
    const z=6.25+i*.5
    for(const [x,h,c] of [[-17.526,.94,'#9c1239'],[-17.49,1,SOUR]])
      S('tri',x,h,z,.51,.16,.058,c,false,0,Math.PI/2,Math.PI)
  }
  B(-17.57,-17.48,.957,.99,6,10,'#99ac10')
  for(let i=0;i<4;i++)slab(-17.96,5.92,6.46,1.12+i*.063,.06,.38,[JAM,PINK,SOUR,BUN][i])
  // Guest-facing readers. Keep the cyan glass proud of its bezel, with a receipt slot below.
  for(const z of [6.67,9.34]){
    B(-18.1,-17.85,1.12,1.2,z,z+.3,INK2)
    B(-18.1,-17.88,1.2,1.42,z+.02,z+.28,INK2)
    B(-17.88,-17.872,1.225,1.395,z+.04,z+.26,CYAN,true)
    B(-17.85,-17.842,1.15,1.17,z+.06,z+.24,STEEL)
    B(-17.842,-17.837,1.155,1.165,z+.07,z+.23,INK2)
  }
  // display: a hero stack on a cake riser, flanked by drink cups
  S('post',-18.08,1.132,9.02,.225,.024,.225,'#cfdce3')                   // chrome pedestal foot
  S('post',-18.08,1.22,9.02,.19,.2,.19,PLUM)
  S('post',-18.08,1.335,9.02,.272,.014,.272,'#e8b954')                   // brass cake plate rim
  S('post',-18.08,1.34,9.02,.26,.045,.26,CREAM)
  burger(-18.08,1.37,9.02,.197)
  for(const [z,c] of [[7.25,SOUR],[7.58,'#ff1974']]){
    S('post',-17.9,1.126,z,.14,.012,.14,PLUM)
    S('flute',-17.9,1.243,z,.12,.23,.12,c,false,Math.PI)
    S('dome',-17.9,1.36,z,.115,.065,.115,CREAM)
    beam([-17.9,Y+1.38,z],[-17.9,Y+1.53,z],.014,CREAM)
  }
 }
 // Melt House & Jelly Milk showcase. Local points below are [across the counter (north), height above L4, east].
}
