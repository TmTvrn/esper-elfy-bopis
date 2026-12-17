import { turn } from './wing.js'

// Working samples on the open side walls of the original hobby bays.
const {PI,cos,sin}=Math
const navy='#161836',ivory='#fff2cc',gold='#ffbc3b',brass='#b7622b',scarlet='#e32940'
const blue='#1755a6',ice='#a2f7ff',aqua='#1dd4dc',rose='#ff64a4'

const teal='#046872',mint='#73edd4',vermilion='#f34831',lemon='#ffdd4c',orange='#ff8126'

// 13 • Two emergency kits. Lift Crew drops a life ring from the air.
// Sky Forge sends the Ash Cartographer overland to survey the fire.
export function modelKits(kit){
  const dark='#10254e',tire='#121329'
  for(const side of [-1,1]){
    const pilot=side<0
    const {put,box,bead,pad,disc,figure,ball,line,logo}=turn(kit,side*2.392,.021,-side*.523)
    // A small steel truss extends over the side shelves. Keep both
    // return signs and the floor poster visible below the rail.
    kit.box(side*2.866,1.673,.17,.34,.079,.138,blue)
    box(0,1.671,0,1.053,.132,.387,dark)
    for(const y of [1.611,1.736])box(0,y,.001,1.056,.024,.396,orange)
    for(const s of [-1,1]){
      for(let i=0;i<3;i++){
        box(s*(.298+.08*i),1.672,.201,.04,.117,.018,lemon,0,0,-s*.507)
      }
    }
    logo(pilot?'lift':'forge',0,1.677,.222,.505,.172)
    if(pilot){
      // Dark indigo display arm behind the aircraft. The sling hangs
      // between the two landing skids, clear of the striped ring.
      box(-.055,2.07,-.153,.052,.653,.064,dark)
      box(-.055,2.401,-.079,.136,.071,.209,dark)
      const axle=.091
      bead(axle,2.414,.007,.626,.316,.31,scarlet)
      bead(.239,2.431,.036,.329,.249,.299,ice)
      bead(.215,2.458,.065,.351,.192,.24,blue)
      // Curved windscreen, cabin door and a clear side porthole.
      box(.191,2.447,.168,.021,.201,.031,ivory,0,0,.164)
      box(-.034,2.407,.139,.192,.17,.035,ivory)
      box(-.03,2.436,.165,.137,.081,.025,teal)
      box(-.073,2.362,.167,.055,.016,.019,scarlet)
      line(-.072,2.408,-.414,2.496,.009,.086,.109,vermilion)
      line(-.391,2.475,-.445,2.599,.007,.065,.078,gold)
      for(let j=0;j<3;j++)box(-.405,2.501,.087,.22,.029,.019,ivory,0,0,j*PI/3+.224)
      ball(-.405,2.501,.109,.052,scarlet)
      pad(axle,2.591,.004,.043,.139,.048,navy)
      box(axle,2.641,.004,.863,.027,.042,ice)
      for(const s of [-1,1])box(axle+s*.402,2.641,.004,.068,.033,.048,orange)
      bead(axle,2.665,.004,.089,.063,.089,scarlet)
      for(const s of [-1,1]){
        const x=axle+s*.192
        line(axle+s*.137,2.338,x,2.25,.071,.023,.038,navy)
        line(x,2.252,axle+s*.242,1.823,.01,.015,.016,gold)
        disc(x,2.253,.074,.057,.037,orange)
      }
      box(axle,2.254,.043,.496,.029,.048,navy)
      box(axle,1.807,.018,.531,.048,.329,gold)
      box(axle,1.825,.022,.484,.021,.289,navy)
      // Four bands of canvas wrap the float. Leave the center open so
      // a visitor can see through it even at the height of the cart.
      const ring=(i,r)=>[axle+r*sin(i*PI/8),2.023+r*cos(i*PI/8)]
      for(let i=0;i<16;i++){
        const a=i*PI/8
        const c=i%4===0?ivory:i%4===1?orange:vermilion
        box(...ring(i,.135),.068,.072,.081,i%4===0?.107:.094,c,0,0,-a)
      }
      for(const s of [-1,1]){
        line(axle+s*.164,1.837,axle+s*.074,1.901,.023,.029,.167,aqua)
        line(axle+s*.176,1.836,axle+s*.142,1.842,.112,.026,.029,lemon)
      }
      ball(.334,2.37,.123,.053,lemon)
    }else{
      for(const j of [-1,0,1]){
        const x=.319*j
        disc(x,1.877,.018,.258,.291,tire)
        disc(x,1.877,.172,.195,.043,brass)
        disc(x,1.877,.198,.151,.026,gold)
        disc(x,1.877,.217,.073,.022,navy)
      }
      box(0,2.002,.007,.948,.111,.297,scarlet)
      box(0,2.022,.166,.961,.037,.026,lemon)
      box(-.313,2.189,.008,.294,.307,.299,scarlet)
      box(-.321,2.243,.169,.234,.141,.024,ice)
      box(-.319,2.242,.187,.185,.113,.019,blue)
      box(-.45,2.234,.014,.034,.151,.26,aqua)
      box(-.318,2.354,.008,.344,.043,.315,ivory)
      box(-.31,2.382,.016,.176,.026,.107,navy)
      for(const s of [-1,1])ball(-.31+s*.052,2.411,.033,.069,s>0?ice:vermilion)
      // The ribbed hoses wind between the pump's two reservoirs.
      for(let j=0;j<2;j++){
        const x=-.016+j*.297
        box(x,2.121,.014,.274,.169,.29,teal)
        for(let i=0;i<3;i++)box(x,2.081+.044*i,.164,.227,.023,.024,i===1?ivory:mint)
      }
      box(.139,2.219,.016,.634,.047,.323,lemon)
      figure('ash_cartographer_3d',.185,2.242,.025,.447,.211)
      // Brass sight on a folding tripod. The pale lens looks over the
      // cab so it reads separately from the surveyor's orange coat.
      for(const s of [-1,1])line(-.124,2.401,-.124+s*.059,2.247,.112,.018,.022,ivory)
      line(-.194,2.431,-.069,2.399,.122,.069,.072,brass)
      disc(-.173,2.426,.167,.103,.055,gold)
      disc(-.173,2.426,.204,.071,.03,teal)
      ball(-.183,2.441,.221,.027,ice)
      box(-.474,2.009,.032,.071,.063,.254,ivory)
      ball(-.465,2.072,.149,.068,lemon)
      put('rod',.469,2.134,.017,.049,.235,.048,brass)
      ball(.469,2.259,.018,.067,scarlet)
    }
  }
}

// 14 • Fold City. A matching pair of block clock towers. Set back from
// the canisters so the original die-cut stays clear of the left balcony.
export function buildingSets(kit){
  for(const side of [-1,1]){
    const left=side<0,trim=left?teal:blue,brick=left?gold:vermilion
    const {box,bead,pad,disc,figure,ball,line,logo}=turn(kit,2.39*side,-1.082,-side*.433)
    kit.box(2.838*side,1.517,-.985,.389,.068,.154,trim)
    box(0,1.517,.015,.636,.068,.37,trim)
    box(0,1.593,.013,.612,.09,.364,brick)
    box(0,1.729,.002,.6,.184,.304,trim)
    logo('fold',0,1.73,.173,.512,.17)
    for(const s of [-1,1]){
      box(s*.258,1.593,.202,.067,.062,.012,ivory)
      box(s*.119,1.593,.202,.111,.062,.012,navy)
      box(s*.119,1.593,.212,.014,.062,.01,ivory)
    }
    box(0,1.842,.031,.629,.056,.38,ivory)
    // Coloured paper edges behind each sample give the little alcove
    // the depth of a pop-up book.
    box(0,2.059,-.153,.592,.464,.052,navy)
    for(const s of [-1,1]){
      box(s*.216,2.072,-.088,.19,.46,.026,trim,0,-s*.601)
      for(let j=0;j<3;j++){
        box(s*.286,1.935+j*.151,.014,.091,.145,.183,j===1?ivory:brick)
      }
      pad(.286*s,2.33,.013,.063,.067,.121,trim)
      for(let j=0;j<3;j++){
        pad((.09+j*.077)*s,1.873,.204,.049,.027,.051,brick)
      }
    }
    // One dial is near eight, the other is just past four.
    box(0,2.345,.003,.646,.053,.377,trim)
    for(const s of [-1,1]){
      line(0,2.626,.321*s,2.369,.017,.058,.351,brick)
      line(0,2.626,.321*s,2.369,.205,.019,.029,ivory)
      box(s*.113,2.424,-.083,.187,.124,.123,trim)
    }
    disc(0,2.459,.158,.246,.056,gold)
    disc(0,2.459,.196,.195,.029,ivory)
    line(0,2.459,side*.051,2.419,.218,.016,.015,navy)
    line(0,2.459,side*.03,2.532,.218,.012,.015,navy)
    ball(0,2.459,.233,.029,scarlet)
    bead(0,2.655,.018,.081,.09,.081,trim)
    if(left){
      pad(0,2.293,.036,.024,.096,.024,brass)
      figure('scrivenfang',0,1.87,.034,.387,-.141)
    }else{
      // A folded paper bob on a ribbon, just past the bottom of its swing.
      const x=.048,y=2.035
      line(0,2.318,x,y,.062,.034,.022,gold)
      disc(.008,2.273,.084,.063,.027,scarlet)
      for(const [width,z,tint] of [[.202,.082,vermilion],[.175,.101,ivory],[.136,.12,gold]]){
        box(x,y,z,width,width,.019,tint,0,0,PI/4)
      }
      for(const s of [-1,1]){
        line(x,y-.094,x+s*.092,y,.135,.012,.012,brass)
        line(x,y+.094,x+s*.092,y,.135,.012,.012,lemon)
      }
      line(x,y-.119,x,y+.119,.144,.013,.016,ivory)
      disc(x,y,.161,.052,.022,scarlet)
    }
  }
}

// 15 • Ink Parade. The paint pots are mounted outside the bins, with the
// samples cantilevered above the sloped lids. The original Magic card
// still stands out in front of the right return.
export function crafts(kit){
  const raspberry='#c31b54',violet='#763398',paper='#ffe9ba'
  for(const side of [-1,1]){
    const left=side<0,paint=left?raspberry:teal,drip=left?rose:mint
    const pot=turn(kit,side*2.837,.244,-side*.625)
    kit.box(side*2.948,1.451,.196,.159,.056,.148,paint)
    pot.pad(0,1.46,0,.332,.076,.279,paint)
    pot.pad(0,1.603,0,.306,.237,.264,ivory)
    pot.pad(0,1.694,0,.332,.078,.278,paint)
    pot.pad(0,1.736,0,.289,.022,.234,drip)
    // Wet paint dripping past the cream label. Each brush has a cap
    // of turned wood, a broad ferrule and a different shape of bristle.
    for(let i=-1;i<=1;i++){
      const z=i?.098:.132,t=i?.079:.124
      pot.box(i*.091,1.683-t/2,z,.039,t,.032,paint)
      pot.bead(i*.091,1.683-t,z,.039,.054,.034,paint)
      const a=-i*.249,x=.118*i,y=1.987+(i===0?.104:0),col=[lemon,left?aqua:rose,orange][i+1]
      pot.line(i*.058,1.725,x,y,0,.037,.044,col)
      pot.box(x+i*.005,y-.009,.002,.057,.079,.053,ivory,0,0,a)
      if(!i){
        pot.box(x,y+.059,.001,.062,.068,.043,brass)
        pot.box(x,y+.101,.001,.063,.03,.043,col)
      }else{
        pot.bead(x+i*.018,y+.063,.003,.056,.119,.052,brass,0,0,a)
        pot.put('spire',x+i*.032,y+.111,.004,.059,.097,.053,col,0,0,a)
      }
    }
    // A birch palette with a thumb hole at the outer edge. Pin the
    // spring painter and the paper figure above a short fan of swatches.
    const {box,bead,pad,disc,figure,ball,logo}=turn(kit,2.352*side,.011,-side*.423)
    kit.box(side*2.738,2.146,.108,.514,.069,.137,paint)
    box(0,2.143,.015,.709,.08,.33,paint)
    box(0,2.178,.022,.713,.021,.336,lemon)
    pad(0,2.192,.015,.482,.023,.289,paper)
    bead(0,2.421,-.127,.755,.494,.102,brass,0,0,side*.209)
    bead(0,2.425,-.104,.726,.474,.099,paper,0,0,side*.209)
    disc(side*.239,2.484,-.058,.114,.024,brass)
    disc(side*.239,2.484,-.042,.086,.015,paint)
    const swatches=[raspberry,orange,lemon,mint,blue,violet]
    for(const [i,c] of swatches.entries()){
      const a=-.64+i*.57,x=-side*.296*cos(a),y=2.403+.18*sin(a)
      bead(x,y,-.044,.081,.073,.032,c)
      ball(x-.012,y+.015,-.027,.015,ivory)
    }
    logo('printshop',0,2.136,.208,.463,.144)
    figure(left?'gloaming_daub':'blot',0,2.2035,.092,left?.42:.402,left?-.245:.221)
  }
}
