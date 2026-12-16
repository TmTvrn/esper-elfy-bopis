// Small aisle-facing installations on the returns. Each pair is angled
// toward the aisle centre so the original cards stay in view.
const {PI,cos,sin}=Math
const navy='#161836',ivory='#fff2cc',gold='#ffbc3b',brass='#b7622b',scarlet='#e32940'
const blue='#1755a6',ice='#a2f7ff',aqua='#1dd4dc',lilac='#cb9bff',rose='#ff64a4'

function turn(kit,x,z,angle){
  const c=cos(angle),s=sin(angle)
  const X=(u,v)=>x+c*u+s*v,Z=(u,v)=>z-s*u+c*v
  const put=(type,u,h,v,w,H,d,tint,rx=0,a=0,rz=0)=>
    kit.put(type,X(u,v),h,Z(u,v),w,H,d,tint,rx,angle+a,rz)
  const figure=(id,u,h,v,size,a=0)=>kit.figure(id,X(u,v),h,Z(u,v),size,angle+a)
  const logo=(key,u,h,v,w,H)=>kit.logo(key,X(u,v),h,Z(u,v),w,H,angle)
  const box=(...p)=>put('box',...p)
  const bead=(...p)=>put('bead',...p)
  const pad=(...p)=>put('rod',...p)
  const ball=(u,h,v,d,tint)=>put('bulb',u,h,v,d,d,d,tint)
  const disc=(u,h,v,d,t,tint)=>pad(u,h,v,d,t,d,tint,PI/2)
  function line(u,h,U,H,v,w,d,tint){
    box((u+U)/2,(h+H)/2,v,Math.hypot(U-u,H-h)+.005,w,d,tint,0,0,Math.atan2(H-h,U-u))
  }
  return {put,box,bead,pad,ball,disc,figure,logo,line}
}

// 01 • Hero Hall. The old side cards reach all the way to the header.
// A slim burst of sparks and a plume of foam rise over the floor posters.
export function actions(kit){
  for(const side of [-1,1]){
    const flame=side<0,base=flame?'#962036':blue,rim=flame?gold:ice,lit=flame?'#ff6328':aqua
    const {box,put,bead,pad,ball,disc,figure,logo}=turn(kit,side*2.817,.191,-side*.642)
    kit.box(side*2.966,1.792,.157,.152,.102,.094,base)
    box(0,1.812,0,.391,.199,.208,navy)
    box(0,1.729,.108,.395,.027,.02,lit)
    box(0,1.914,0,.412,.042,.251,rim)
    logo('heroes',0,1.824,.123,.377,.134)
    // The chevrons point up the card to a matching enamel insignia.
    box(0,2.19,-.091,.354,.561,.041,base)
    for(const s of [-1,1]){
      box(.179*s,2.217,-.071,.023,.576,.046,rim)
      for(let i=0;i<3;i++){
        box(s*.08,2.075+.13*i,-.063,.191,.055,.019,i===1?lit:navy,0,0,-.48*s)
      }
    }
    disc(0,2.473,-.073,.379,.061,rim)
    disc(0,2.473,-.038,.327,.03,navy)
    if(flame){
      // Three tongues of fire above the little ash dancer.
      for(const s of [-1,0,1]){
        put('gem',s*.06,2.476-.025*Math.abs(s),-.007,.092,s?.158:.242,.05,s?lit:gold,0,0,-s*.294)
      }
      ball(0,2.432,.021,.073,ivory)
      for(const s of [-1,1]){
        put('gem',s*.156,1.998,.075,.075,.229,.061,lit,0,0,-s*.18)
        ball(s*.186,2.152,.081,.035,ivory)
        ball(s*.161,2.222,.099,.025,gold)
      }
      figure('cinderling',0,1.941,.03,.417,-.401)
    }else{
      // A hooked crest on the shield and a bubbling fountain at its foot.
      for(let j=0;j<7;j++){
        const a=j*.601
        ball(-.012+.098*cos(a),2.462+.098*sin(a),-.006,.089-j*.006,j%2?ice:aqua)
      }
      for(const s of [-1,1]){
        for(let j=0;j<4;j++){
          const d=.088-.014*j
          bead(s*(.137+.016*j),1.967+j*.079,.073,d,d,d,j%2?ice:aqua)
        }
      }
      figure('spume',0,1.943,.034,.425,.311)
    }
    pad(0,1.941,.036,.292,.021,.218,lit)
  }
}

// 02 • Deep Glow. Two ore carts emerge from cut geode tunnels.
// Keep the rails above the two posters and beyond the boxed set wings.
export function sets(kit){
  for(const side of [-1,1]){
    const pink=side<0,vein=pink?rose:'#8c64f7',cut=pink?'#ffd4dc':ice
    const {box,put,ball,disc,figure,logo,line}=turn(kit,2.505*side,.028,-side*.475)
    kit.box(side*2.866,1.697,.073,.311,.067,.159,brass)
    box(0,1.692,0,.809,.066,.454,navy)
    box(0,1.713,.228,.808,.022,.021,gold)
    // A ring of rough stone and two-tone facets. The two halves of the
    // tunnel are cut at different angles, with a tall centre crystal.
    box(0,2.014,-.237,.695,.611,.075,'#312458')
    disc(0,2.299,-.229,.726,.077,'#312458')
    disc(0,2.299,-.175,.624,.042,'#13132e')
    for(let i=-4;i<=4;i++){
      const a=.373*i,x=.33*sin(a),y=2.287+.329*cos(a)
      const t=i===0?.212:i%2?.148:.183
      put('gem',x,y,-.139,.152,t,.129,i%2?vein:'#644398',0,0,-a)
      if(i%2===0)put('gem',x-.015,y+.014,-.084,.051,t*.57,.043,cut,0,0,-a)
    }
    for(const s of [-1,1]){
      for(let i=0;i<3;i++){
        const h=.17+i*.078,x=s*(.259+i*.046)
        put('gem',x,1.994+h*.31,.031,.108,h,.138,i%2?cut:vein,0,0,-s*.217)
      }
      disc(s*.19,1.79,.151,.137,.052,'#4b4068')
      disc(s*.19,1.79,.181,.09,.018,brass)
      ball(s*.19,1.79,.197,.042,ivory)
    }
    box(0,1.91,.017,.556,.175,.356,'#592355')
    for(const s of [-1,1])line(.261*s,1.835,.304*s,1.995,.196,.033,.031,gold)
    box(0,1.989,.019,.625,.04,.397,brass)
    box(0,2.007,.019,.581,.017,.376,cut)
    logo('geode',0,1.912,.227,.475,.15)
    figure(pink?'dame_clast':'deepvein_kol',0,2.015,.075,pink?.533:.555,pink?-.36:-.379)
  }
}

// 04 • Vinyl Vault. Match the two capsule machines with transparent-sided
// spiral chutes, a coin dial and an open sample pod at each end.
export function softVinyl(kit){
  for(const side of [-1,1]){
    const left=side<0,base=left?'#9f174c':'#006275',rim=left?'#ff5b82':aqua
    const {box,put,pad,bead,ball,disc,figure,logo,line}=turn(kit,side*(left?2.739:2.802),.108,-side*.579)
    // Two short brackets in the blank outer return. Nothing crosses
    // the catalogue sign on the left or the capsule prices on the right.
    for(const y of [.844,1.692])kit.box(side*2.929,y,.095,.219,.063,.133,base)
    pad(0,.764,0,.423,.129,.338,base)
    pad(0,.842,0,.44,.037,.354,gold)
    pad(0,.944,0,.403,.176,.325,base)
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
    bead(0,1.847,.018,.421,.219,.366,rim)
    pad(0,1.89,.018,.467,.047,.389,ivory)
    pad(0,1.918,.018,.41,.018,.343,base)
    // The lid is hinged upright behind the sample, like a bright halo.
    disc(0,2.139,-.118,.465,.062,rim)
    disc(0,2.139,-.078,.412,.03,left?'#165968':'#f7a022')
    for(let i=-2;i<=2;i++){
      const a=i*.483
      put('gem',.191*sin(a),2.14+.199*cos(a),-.043,.037,.059,.034,ivory,0,0,-a)
    }
    figure(left?'quillbreach':'swarmhusk',0,1.927,.066,left?.442:.466,left?.112:-.212)
  }
}

// 20 • Cabinet 13. A pair of fools on carved wall stages. One side has a
// crescent moon, the other a little sun behind the painted red curtains.
export function collectors(kit){
  for(const side of [-1,1]){
    const left=side<0,velvet='#9d1236',shade='#50102e',teal='#164859',glint='#fb635d'
    const {box,put,bead,pad,ball,disc,figure,logo,line}=turn(kit,side*2.63,.107,-side*.57)
    const sky=left?'#3b2460':teal
    kit.box(side*2.891,1.035,.173,.275,.094,.218,shade)
    kit.box(side*2.935,2.453,.162,.208,.081,.106,brass)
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
      pad(0,1.385,.075,.416,.03,.285,gold)
      figure('stitchmirth',-.017,1.4,.108,.611,-.127)
    }else{
      pad(0,1.377,.049,.431,.216,.33,shade)
      for(let i=-2;i<=2;i++){
        const a=i*.543
        put('gem',.207*sin(a),1.374,.056+.161*cos(a),.067,.139,.023,i%2?scarlet:gold,0,a)
      }
      pad(0,1.482,.049,.48,.037,.361,gold)
      figure('lurkgrin',0,1.501,.117,.526,-.13)
    }
  }
}
