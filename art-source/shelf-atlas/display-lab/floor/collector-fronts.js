import { turn } from './wing.js'

// Small aisle-facing installations on the returns. Each pair is angled
// toward the aisle centre so the original cards stay in view.
const {PI,cos,sin}=Math
const navy='#161836',ivory='#fff2cc',gold='#ffbc3b',brass='#b7622b',scarlet='#e32940'
const blue='#1755a6',ice='#a2f7ff',aqua='#1dd4dc',lilac='#cb9bff',rose='#ff64a4'

// 01 • Hero Hall. A two-page comic spread sits behind the original pegs.
// The deepest card backs reach z -.546. The liner stops at -.576.
export function actions(kit){
  const rail=turn(kit,0,0,0)
  rail.box(0,.2,-.006,4.756,.196,.035,navy)
  rail.box(0,.195,.017,.126,.126,.018,gold,0,0,PI/4)
  rail.box(0,.195,.029,.081,.081,.012,navy,0,0,PI/4)
  rail.box(0,.195,.038,.048,.048,.012,ivory,0,0,PI/4)
  for(const side of [-1,1]){
    const flame=side<0,base=flame?'#962036':blue,rim=flame?gold:ice,lit=flame?'#ff6328':aqua
    const page=flame?'#572144':'#183674',ray=flame?'#ac2948':'#196aae'
    rail.box(side*1.198,1.333,-.599,2.391,1.916,.014,page)
    const angle=-side*35*PI/180
    rail.box(side*2.684-.058*sin(angle),1.334,-.422-.058*cos(angle),.61,1.916,.011,page,0,angle)
    for(const [u,h,w] of [[.24,1.781,.189],[.656,1.784,.394],[1.24,1.792,.479],
      [2.099,1.791,.659],[2.145,1.016,.477],[2.203,.48,.217]]){
      kit.put('gem',side*(.101+u/2),.459+h/2,-.587,w,Math.hypot(u,h),.022,ray,
        0,0,-side*Math.atan2(u,h))
    }
    // The upper streaks flank the original small department sign.
    for(let i=0;i<3;i++){
      rail.box(side*(1.736-i*.098),2.69+i*.063,-.594,1.132-i*.198,.048,.062,i===1?lit:rim)
      rail.box(side*(2.042-i*.106),.197,.019,.061,.127,.02,i===1?ivory:rim,0,0,side*.491)
    }
    for(const s of [-1,1]){
      rail.line(side*.138,.195,side*.241,.195+s*.066,.022,.022,.026,rim)
      rail.line(side*.239,.195+s*.066,side*1.835,.195+s*.066,.022,.022,.026,lit)
    }
    rail.box(side*2.231,.195,.018,.11,.11,.021,lit,0,0,PI/4)
    rail.box(side*2.231,.195,.035,.063,.063,.016,ivory,0,0,PI/4)
    const {box,put,bead,pad,ball,disc,figure,logo}=turn(kit,side*2.815,.248,-side*.642)
    kit.box(side*2.962,1.792,.198,.15,.102,.094,base)
    box(0,1.812,0,.355,.199,.192,navy)
    box(0,1.729,.1,.363,.027,.02,lit)
    box(0,1.914,0,flame?.372:.451,.042,flame?.206:.402,rim)
    logo('heroes',0,1.824,.114,.344,.124)
    // The foam creature needs a deeper tray. Take the shield supports
    // back to its rear corners and return the ends under the shield.
    const post=flame?-.071:-.203
    for(const s of [-1,1]){
      box(.159*s,2.214,post,.037,.578,.055,base)
      box(.159*s,2.214,post+.03,.019,.578,.012,rim)
      if(!flame)box(.159*s,2.48,-.139,.037,.046,.166,base)
    }
    // Long asymmetric rays carry the insignia beyond the silhouette of
    // the case. Keep the lower half narrow for the original side cards.
    for(let i=-2;i<=2;i++){
      const a=i*.325,reach=i%2?.268:.342
      put('gem',.179*sin(a),2.538+.179*cos(a),-.079,.094,reach,.045,i%2?rim:lit,0,0,-a)
    }
    disc(0,2.537,-.073,.362,.061,rim)
    disc(0,2.537,-.038,.316,.03,navy)
    if(flame){
      // Three tongues of fire above the little ash dancer.
      for(const s of [-1,0,1]){
        put('gem',s*.06,2.54-.025*Math.abs(s),-.007,.092,s?.158:.242,.05,s?lit:gold,0,0,-s*.294)
      }
      ball(0,2.496,.021,.073,ivory)
      for(const s of [-1,1]){
        put('gem',s*.156,1.998,.075,.075,.229,.061,lit,0,0,-s*.18)
        ball(s*.16,2.152,.081,.035,ivory)
        ball(s*.161,2.222,.099,.025,gold)
      }
      figure('cinderling',.002,1.952,.019,.403,-.401)
    }else{
      // A hooked crest on the shield and a bubbling fountain at its foot.
      for(let j=0;j<7;j++){
        const a=j*.601
        ball(-.012+.098*cos(a),2.526+.098*sin(a),-.006,.089-j*.006,j%2?ice:aqua)
      }
      for(const s of [-1,1]){
        for(let j=0;j<4;j++){
          const d=.08-.014*j
          bead(s*(.221+.011*j),1.965+j*.079,-.095,d*.81,d*.81,d*.81,j%2?ice:aqua)
        }
      }
      figure('spume',-.005,1.952,.009,.398,.311)
    }
    if(flame)pad(0,1.941,0,.273,.021,.206,lit)
    else box(0,1.941,0,.424,.022,.387,lit)
  }
}

// 02 • Deep Glow. Two ore carts emerge from cut geode tunnels.
// Keep the rails above the two posters and beyond the boxed set wings.
export function sets(kit){
  // A cutaway vein of amethyst above the multipack placard. Each half
  // rises from the same low brass track as its little delivery wagon.
  const mine=turn(kit,0,0,0), rock='#312458'
  mine.box(0,2.701,-.752,2.973,.091,.137,rock)
  mine.box(0,2.684,-.671,2.974,.019,.032,gold)
  mine.put('gem',0,2.84,-.717,.195,.308,.113,lilac)
  mine.put('gem',-.019,2.864,-.666,.071,.196,.032,ivory)
  for(const side of [-1,1]){
    const pink=side<0,vein=pink?rose:'#8c64f7',cut=pink?'#ffd4dc':ice
    const glow=pink?'#fa347e':'#36b5fe'
    for(const [u,h,w] of [[.118,.264,.142],[.247,.173,.115],[1.145,.169,.103],[1.29,.226,.136],[1.401,.139,.117]]){
      mine.put('gem',u*side,2.71+h*.424,-.729,w,h,.146,u===1.29||u===.118?vein:cut,0,0,-side*.319)
    }
    mine.line(side*.331,2.754,side*1.077,2.754,-.728,.04,.049,glow)
    for(let i=0;i<5;i++)mine.ball(side*(.397+i*.15),2.712,-.672,.041,i%2?ivory:cut)
    // Copper edges beside the stepped shelves, set just beyond the tickets.
    mine.box(side*1.45,1.443,-.306,.05,2.506,.066,rock)
    mine.box(side*1.45,1.443,-.266,.022,2.486,.021,vein)
    for(const y of [.505,1.295,2.257]){
      mine.box(side*1.45,y,-.297,.083,.079,.084,brass)
      mine.put('gem',side*1.45,y,-.245,.066,.098,.036,cut)
    }
    mine.box(side*1.45,2.579,-.53,.054,.143,.433,rock)
    const {box,put,ball,disc,figure,logo,line}=turn(kit,2.505*side,.028,-side*.475)
    kit.box(side*2.866,1.752,.073,.311,.067,.159,brass)
    box(0,1.747,0,.809,.066,.454,navy)
    box(0,1.768,.228,.808,.022,.021,gold)
    for(let j=-3;j<=3;j++)ball(j*.109,1.736,.232,.033,j%2?cut:gold)
    // A ring of rough stone and two-tone facets. The two halves of the
    // tunnel are cut at different angles, with a tall centre crystal.
    box(0,2.042,-.237,.695,.555,.075,rock)
    disc(0,2.299,-.229,.726,.077,rock)
    disc(0,2.299,-.188,.624,.036,glow)
    disc(0,2.299,-.168,.544,.023,pink?'#421943':'#18215f')
    // A crest of long spear-shaped crystals catches stray light. Mount
    // it behind the arch so the outstretched hands remain unobstructed.
    for(let i=-2;i<=2;i++){
      const a=.313*i-side*.111,h=i%2?.265:i?.34:.451
      put('gem',.409*sin(a),2.297+.409*cos(a),-.202,.146,h,.124,i%2?glow:vein,0,0,-a)
      if(!(i%2))put('gem',.469*sin(a)-.014,2.297+.469*cos(a),-.141,.052,h*.531,.053,cut,0,0,-a)
    }
    for(let i=-4;i<=4;i++){
      const a=.373*i,x=.33*sin(a),y=2.287+.329*cos(a)
      const t=i===0?.164:i%2?.148:.183
      put('gem',x,y,-.139,.152,t,.129,i%2?vein:'#644398',0,0,-a)
      if(i%2===0)put('gem',x-.015,y+.014,-.084,.051,t*.57,.043,cut,0,0,-a)
      else ball(x*.877,2.287+.284*cos(a),-.079,.037,ivory)
    }
    for(const s of [-1,1]){
      for(let i=0;i<3;i++){
        const h=.17+i*.078,x=s*(.259+i*.046)
        put('gem',x,1.994+h*.31,.031,.108,h,.138,i%2?cut:vein,0,0,-s*.217)
      }
      disc(s*.19,1.845,.151,.137,.052,'#4b4068')
      disc(s*.19,1.845,.181,.09,.018,brass)
      ball(s*.19,1.845,.197,.042,ivory)
    }
    box(0,1.964,.017,.556,.175,.356,'#592355')
    for(const s of [-1,1])line(.261*s,1.889,.304*s,2.049,.196,.033,.031,gold)
    box(0,2.043,.019,.625,.04,.397,brass)
    box(0,2.061,.019,.581,.017,.376,cut)
    logo('geode',0,1.966,.227,.475,.15)
    figure(pink?'dame_clast':'deepvein_kol',0,2.070,.075,pink?.504:.52,pink?-.36:-.379)
  }
}

// 04 • Vinyl Vault. Match the capsule machines with zigzag chutes, a
// coin dial and an open sample pod at each end.
export function softVinyl(kit){
  const vault=turn(kit,0,0,0)
  // A string of two-colour capsules hops from one lid to the other.
  // The lowest part at the centre clears the header and leaflets.
  const arc=x=>2.808-.08*x*x
  for(let i=-6;i<=6;i++){
    const u=i*.354,h=arc(u),d=i===0?.269:i%2?.137:.191
    const tint=[gold,rose,aqua,'#abf144',lilac,'#ff5049',gold][Math.abs(i)]
    if(i<6)vault.line(u,h,u+.354,arc(u+.354),-.396,.039,.044,i<0?'#f757a8':aqua)
    // The bands stay parallel to the track, even on the steeper ends.
    vault.ball(u,h,-.358,d,tint)
    if(!(i%2)){
      vault.box(u,h,-.358,d*1.054,d*.138,d*.93,ivory,0,0,-u*.16)
      vault.ball(u-d*.129,h+d*.244,-.358+d*.393,d*.127,ivory)
    }
  }
  vault.box(0,.063,.304,2.384,.106,.025,navy)
  for(const side of [-1,1]){
    const left=side<0,base=left?'#9f174c':'#006275',rim=left?'#ff5b82':aqua
    // A glossy two-tone rim on the central peg rack, outside the cards.
    const u=side*1.238
    vault.box(u,1.761,-.141,.069,1.821,.073,base)
    vault.box(u,1.761,-.096,.031,1.815,.019,rim)
    vault.box(u,.477,.289,.069,.769,.067,base)
    vault.box(u,.477,.329,.031,.765,.019,rim)
    vault.box(u,.877,.083,.071,.058,.478,rim)
    vault.box(u,2.651,-.273,.071,.061,.316,rim)
    vault.box(side*.596,.063,.321,1.165,.024,.015,rim)
    for(const y of [.899,2.642])vault.ball(u,y,-.079,.088,gold)
    const {box,put,pad,bead,ball,disc,figure,logo,line}=turn(kit,side*(left?2.739:2.791),.156,-side*.579)
    // Two short brackets in the blank outer return. Nothing crosses
    // the catalogue sign on the left or the capsule prices on the right.
    for(const y of [.844,1.692])kit.box(side*2.929,y,.095,.219,.063,.133,base)
    pad(0,.764,0,.423,.129,.338,base)
    pad(0,.842,0,.44,.037,.354,gold)
    pad(0,.944,0,.403,.176,.325,base)
    for(const s of [-1,1]){
      for(const h of [1.081,1.31,1.54])ball(.171*s,h,.106,.037,ivory)
      disc(.14*s,.937,.117,.061,.042,gold)
      ball(.14*s,.937,.144,.041,rim)
    }
    disc(0,.935,.163,.161,.052,navy)
    disc(0,.935,.192,.132,.025,gold)
    box(0,.935,.216,.122,.035,.032,ivory,0,0,.506*side)
    // One capsule rolls along each switchback.
    box(0,1.355,-.111,.342,.684,.062,navy)
    for(const s of [-1,1])box(s*.171,1.355,.002,.036,.685,.201,rim)
    for(let i=0;i<4;i++){
      const y=1.071+i*.148,s=i%2?-1:1,x=s*.063,c=[aqua,gold,rose,'#b9fa32'][i]
      line(-.149,y-.027*s,.149,y+.027*s,.034,.022,.183,ivory)
      bead(x,y+.079,.062,.121,.121,.121,c)
      pad(x,y+.079,.062,.129,.016,.129,ivory,0,0,s*.293)
      ball(x-.019,y+.11,.113,.021,ivory)
    }
    pad(0,1.696,0,.442,.172,.341,base)
    logo('vinyl',0,1.698,.193,.405,.133)
    bead(0,1.829,.018,.421,.174,.366,rim)
    pad(0,1.89,.018,.467,.047,.389,ivory)
    // An extended lip on the left supports the tripod's outer toe.
    if(left)pad(0,1.918,.058,.525,.018,.47,base)
    else pad(0,1.918,.018,.41,.018,.343,base)
    // The lid is hinged upright behind the sample, like a bright halo.
    const hinge=-.139*side
    box(hinge,1.941,-.166,.126,.047,.152,base)
    // Echo the two monsters' feelers in the antennae on their toy pods.
    // Keep the round tips above their silhouettes and the free catalogs.
    for(const s of [-1,1]){
      line(hinge+.091*s,2.408,hinge+.178*s,2.629,-.22,.033,.046,gold)
      ball(hinge+.178*s,2.629,-.22,.101,rim)
      ball(hinge+.178*s-.012,2.652,-.175,.025,ivory)
    }
    pad(hinge,2.206,-.216,.533,.055,.589,rim,PI/2)
    pad(hinge,2.206,-.188,.469,.026,.525,navy,PI/2)
    pad(hinge,2.206,-.167,.413,.023,.469,left?'#2ebbbd':'#ffab2b',PI/2)
    for(let i=-3;i<=3;i++){
      const a=i*.36
      ball(hinge+.224*sin(a),2.206+.252*cos(a),-.159,.037,i%2?ivory:gold)
    }
    figure(left?'quillbreach':'swarmhusk',0,1.927,.094,left?.442:.466,left?-.3:-.212)
  }
}

// 20 • Cabinet 13. A pair of fools on carved wall stages. One side has a
// crescent moon, the other a little sun behind the painted red curtains.
export function collectors(kit){
  for(const side of [-1,1]){
    const left=side<0,velvet='#9d1236',shade='#50102e',teal='#164859',glint='#fb635d'
    // Set the sun stage farther back to clear the aisle with its wide apron.
    const recess=left ? 0 : .14
    const {box,put,bead,pad,ball,disc,figure,logo,line}=turn(kit,side*2.619,.084-recess,-side*.57)
    const sky=left?'#3b2460':teal
    kit.box(side*2.891,1.035,.173-recess,.275,.094,.218,shade)
    kit.box(side*2.931,2.453,.162-recess,.208,.081,.106,brass)
    // Turned drops finish the underside like the bells of a fool's cap.
    put('spire',0,.914,.004,.681,.233,.384,velvet,PI)
    pad(0,.848,.004,.198,.037,.132,gold)
    bead(0,.782,.004,.106,.121,.092,brass)
    ball(0,.723,.004,.061,gold)
    box(0,1.129,0,.659,.205,.361,shade)
    for(let row=0;row<2;row++)for(let j=0;j<7;j++){
      box((j-3)*.093,1.08+row*.091,.188,.093,.091,.021,(j+row)%2?scarlet:ivory)
    }
    for(const y of [1.023,1.235])box(0,y,0,.697,.04,.422,gold)
    box(0,1.257,.01,.663,.024,.399,velvet)
    box(0,1.879,-.194,.649,1.23,.064,sky)
    // Light and dark arcs make a crescent. The opposite panel carries
    // a pointed copper sun, with the stars reversed between the pair.
    const mx=-side*.069
    if(left){
      disc(mx,2.195,-.14,.261,.028,ivory)
      disc(mx-.047,2.228,-.118,.211,.022,sky)
    }else{
      for(let i=0;i<4;i++)put('gem',mx,2.195,-.137,.052,.353,.035,gold,0,0,i*PI/4)
      disc(mx,2.195,-.11,.218,.024,glint)
      disc(mx,2.195,-.091,.166,.016,gold)
    }
    for(const [u,h] of [[.124,1.998],[.176,2.131],[-.188,2.033],[-.093,1.923],[.113,2.294]]){
      put('gem',u*side,h,-.106,.037,.073,.029,ivory)
    }
    // Layered folds with a bright stroke on the high edge. The gathered
    // hems are held behind the dolls by tiny looped gilt ropes.
    for(const s of [-1,1]){
      line(.302*s,1.778,.209*s,2.436,-.068,.194,.143,shade)
      line(.299*s,1.79,.17*s,2.416,-.023,.118,.101,velvet)
      line(.273*s,1.79,.122*s,2.412,.023,.018,.025,glint)
      line(.298*s,1.784,.322*s,1.322,-.05,.099,.14,velvet)
      line(.29*s,1.78,.303*s,1.345,.024,.018,.018,glint)
      bead(.295*s,1.789,.013,.111,.054,.118,gold,0,0,s*.272)
      line(.275*s,1.784,.244*s,1.649,.053,.013,.019,gold)
      put('spire',.244*s,1.609,.054,.057,.116,.061,gold)
      bead(.159*s,2.424,-.036,.373,.222,.19,velvet,0,0,s*.186)
      bead(.159*s,2.451,.025,.367,.144,.124,scarlet,0,0,s*.186)
      put('gem',.295*s,2.553,-.069,.092,.196,.096,gold)
    }
    box(0,2.512,-.065,.676,.075,.155,brass)
    box(0,2.553,-.064,.589,.039,.121,gold)
    logo('cabinet',0,2.483,.125,.594,.207)
    if(left){
      pad(0,1.326,.075,.38,.114,.263,brass)
      // Move the ruff and striped breeches clear of the left tassel.
      pad(0,1.385,.079,.451,.03,.33,gold)
      figure('stitchmirth',.005,1.4,.133,.611,-.127)
    }else{
      pad(0,1.377,.049,.431,.216,.33,shade)
      for(let i=-2;i<=2;i++){
        const a=i*.543
        put('gem',.207*sin(a),1.374,.056+.161*cos(a),.067,.139,.023,i%2?scarlet:gold,0,a)
      }
      // The crouched figure rests on its hands as well as its feet.
      box(0,1.482,.19,.59,.038,.438,gold)
      figure('lurkgrin',0,1.501,.156,.526,-.13)
    }
  }
}
