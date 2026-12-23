// The open kitchen line behind the counters, against the menu wall: griddle, fryers, assembly, pass window and hood.
export function buildKitchenLine(kit){
 const {box,beam,B,S,F,PLUM,INK,INK2,LIME,PINK,CYAN,CREAM,ORANGE,VIOLET,LILAC,PATTY,LEAF,BEET,MUSH,STEEL,STEEL2,TEAL,JPINK,RUBY,JAM}=kit
 // =========================================================================================================
 // 1. THE KITCHEN LINE (against the east face of the L4/W wall, x -20.2). Open to the guests, over the counter.
 // Nothing between .2 and 2 m stands proud of x -19.6: the aisle behind the counter stays 1.1 m wide for the crew.
 // =========================================================================================================
 {
  // splash-back of the wall, ticket rail, back-bar
  B(-20.2,-20.15,1.25,2.1,5.9,10.3,STEEL)
  B(-20.2,-20.1,.0,2.1,10.0,10.3,INK)                         // wall extension to the counter end
  B(-20.15,-20.0,1.9,1.96,6.0,10.2,ORANGE,true)              // lit ticket rail
  for(let i=0;i<9;i++)B(-20.0,-19.96,1.6,1.9,6.2+i*.44,6.2+i*.44+.26,i%2?CREAM:'#ffe6f0')   // order tickets
  // griddle with eight patties
  B(-20.15,-19.65,0,.86,5.95,7.4,STEEL);B(-20.15,-19.65,.86,.92,5.95,7.4,STEEL2)
  for(let i=0;i<8;i++)S('post',-20.02+.24*(i%2),.97,6.25+.34*Math.floor(i/2),.1,.05,.1,PATTY)
  B(-19.65,-19.6,.2,.6,6.1,7.2,ORANGE,true)                 // flame glow through the cabinet front
  // fryer pair with twisted fries baskets
  for(const z of [7.55,8.1]){
    B(-20.15,-19.65,0,.9,z,z+.48,STEEL)
    B(-20.1,-19.7,.9,.93,z+.04,z+.44,'#ff8a2b',true)
    B(-19.95,-19.75,.95,1.0,z+.1,z+.38,STEEL2)
    for(let i=0;i<4;i++)S('stone',-19.85,1.05,z+.12+i*.07,.09,.05,.04,'#ffd052',false,0,i,0)
  }
  // assembly table with ingredient tubs
  B(-20.15,-19.65,0,.9,8.75,10.0,STEEL);B(-20.15,-19.65,.9,.93,8.75,10.0,CREAM)
  ;[LEAF,BEET,MUSH,'#f4b858','#ff9a8c'].forEach((c,i)=>{B(-20.08,-19.73,.93,1.05,8.82+i*.23,8.82+i*.23+.19,c)})
  // Juice shelf beside the pickup window. Each fruit has a tiny leaf.
  B(-20.16,-20.09,1.12,2.18,5.96,8.08,'#8f7b9e')                         // soft mauve back panel behind juice shelf
  B(-20.08,-19.64,1.385,1.42,5.94,8.02,'#4a2854')                        // baked under-shelf shadow strip
  B(-20.08,-19.6,1.42,1.49,5.91,8.03,CREAM)
  for(const z of [6.05,7.92])B(-20.06,-19.68,1.26,1.42,z-.02,z+.02,STEEL2)
  for(let i=0;i<4;i++){
    const z=6.2+.47*i,c=[JPINK,LILAC,'#ffdc69',LIME][i]
    B(-20.07,-19.63,1.49,1.83,z-.2,z+.2,c)
    S('tri',-19.85,1.83,z,.44,.1,.4,c)
    B(-19.87,-19.83,1.92,1.95,z-.2,z+.2,c)
    S('round',-19.623,1.65,z,.016,.095,.086,[RUBY,VIOLET,ORANGE,JAM][i])
    S('stone',-19.616,1.75,z+.03,.02,.034,.066,TEAL,false,.5)
  }
  // Dark-plum architectural pass pilasters & recessed pass-through window frame behind the cyclops
  for(const [z0,z1] of [[5.80,5.98],[10.18,10.36]]){
    B(-20.15,-19.68,1.12,2.22,z0,z1,PLUM)
    B(-19.72,-19.6,1.12,2.22,z0+.025,z1-.025,'#57265e')
  }
  B(-19.72,-19.62,1.12,2.17,8.08,8.18,'#421d47')                         // pass window left jamb
  B(-19.72,-19.62,1.12,2.17,9.98,10.08,'#421d47')                        // pass window right jamb
  B(-19.72,-19.62,2.07,2.17,8.08,10.08,'#421d47')                        // pass window lintel
  B(-19.66,-19.60,1.12,2.09,8.16,8.20,'#d4cde0')                         // crisp inner window trim
  B(-19.66,-19.60,1.12,2.09,9.96,10.00,'#d4cde0')
  B(-19.66,-19.60,2.05,2.09,8.16,10.00,'#d4cde0')
  // Apron and antennae of the little cyclops in the pass.
  const a=F('e',-19.86,1.55,8.69)
  a.q('round',0,-.34,0,.22,.26,.16,PINK)
  a.q('box',0,-.33,.135,.27,.27,.05,CREAM)
  a.q('round',0,.04,0,.236,.19,.21,CYAN)
  a.q('round',0,.04,.175,.112,.116,.065,CREAM)
  a.q('round',.01,.04,.223,.084,.089,.04,INK2)
  a.q('round',-.016,.075,.26,.022,.022,.012,CREAM,true)
  for(const d of [-1,1]){
    beam(a.W(.08*d,.17,0),a.W(.16*d,.33,0),.019,CYAN)
    a.q('round',.16*d,.33,0,.058,.058,.058,PINK)
    a.q('round',.21*d,-.32,0,.08,.14,.08,CREAM,false,d*.36)
  }
  // hood: stepped brushed-steel & plum cornice, warm under-hood lights in brass bezels, flue to ceiling
  B(-20.2,-18.98,2.26,2.70,5.84,10.34,'#8c879f')
  B(-20.2,-19.04,2.70,2.77,5.90,10.28,'#574e70')                         // chamfered upper hood crown
  B(-19.05,-18.95,2.65,2.705,5.84,10.34,'#d2dae3')                       // brushed chrome top fascia rail
  B(-19.04,-18.95,2.26,2.30,5.84,10.34,'#5d5575')                        // lower hood shadow bevel
  B(-19.55,-18.915,2.19,2.37,5.82,10.36,CREAM)
  B(-18.93,-18.905,2.212,2.242,5.82,10.36,'#dbe5eb')                     // chrome front lip bead
  B(-19.95,-18.96,2.166,2.192,5.92,10.26,'#3a193e')                      // dark recessed under-hood baffle
  for(const z of [6.55,7.95,9.35]){
    B(-19.50,-19.04,2.158,2.174,z-.34,z+.34,'#d4a259')                   // brass trim bezel around each light
    B(-19.45,-19.08,2.152,2.168,z-.3,z+.3,'#fff19c',true)
  }
  B(-20.2,-19.45,2.7,4.8,7.4,8.6,STEEL)
  B(-20.2,-19.45,4.3,4.4,7.4,8.6,LIME,true)
 }
 // =========================================================================================================
 // 2. THE COUNTERS, side by side (south to north): Jelly Milk, Melt House, Dripburger. Faces east, x -18.45..-17.55.
}
