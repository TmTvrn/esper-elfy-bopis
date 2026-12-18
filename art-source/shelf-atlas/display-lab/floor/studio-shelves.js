import { nameplate } from './nameplate.js'

// Rear of the two attic gondolas. The warm baker's counter and the
// jewel-toned catwalk share only the joinery and the small round insets.
const {sin,cos,PI}=Math
const milk='#fff4dc',butter='#ffe290',sugar='#fffefa',honey='#ffb534'
const jam='#b32649',red='#f24136',mint='#88f3c8',teal='#126667',pool='#32cbc0'
const peach='#ffb89b',plum='#59164e',crust='#a85322',chocolate='#552a27'
const velvet='#26113b',wine='#7c1353',rose='#e81567',blush='#ff91b0'
const jade='#07776d',gem='#29e8c0',lilac='#ac6be3',purple='#5b219f',gold='#ffc970'

function counter({put,box},base,trim){
  function shelf(top,h){
    box(0,top-h/2,.319,5.888,h,.628,base)
    box(0,top-.019,.639,5.886,.027,.018,trim)
    box(0,top-h+.018,.64,5.884,.019,.017,trim)
  }
  shelf(.117,.116)
  shelf(1.028,.108)
  box(0,1.357,.019,5.881,2.71,.026,base)
  for(const s of [-1,1]){
    box(s*2.926,1.41,.228,.043,2.598,.41,base)
    box(s*2.925,1.405,.447,.025,2.57,.022,trim)
  }
  const disk=(x,y,z,d,c)=>put('rod',x,y,z,d,.012,d,c,PI/2)
  const oval=(x,y,z,w,h,d,c)=>put('rod',x,y,z,w,h,d,c)
  const bean=(x,y,z,w,h,d,c,a=0)=>put('bead',x,y,z,w,h,d,c,0,0,a)
  return {disk,oval,bean}
}

// Atlas 010, the Pastry Line and the wide play-food cartons. The small
// bakery boxes have folded handles and a strip of gingham at the foot.
const chefs=[
  ['proof',red,peach,.513,.134],
  ['010-03',jam],
  ['curdle',teal,mint,.491,-.1],
  ['brittle',plum,peach,.536,-.18],
  ['dinner_server',teal,butter,.534,-.117],
  ['sommelier_3d',red,butter,.5,-.12],
  ['pith',jam,butter,.527,-.18],
  ['must',teal,mint,.527,-.48]
]

export function tinyBatch(kit){
  const {put,box,ball,label,logo,art,figure}=kit
  const {disk,oval,bean}=counter(kit,teal,butter)
  for(const [i,[id,c,tint,size,a]] of chefs.entries()){
    const x=(i-3.5)*.718,z=.584+.02*cos(i*2.162)
    if(!size){
      const w=i===1?.508:.671,h=i===1?.727:.56
      box(x,.498,z-.208,w+.026,h+.032,.411,c)
      art(id,x,.498,z+.011,0,w,h)
      if(i!==1)box(x,.16,z-.201,.689,.083,.437,red)
      continue
    }
    box(x,.498,z-.483,.691,.751,.041,c)
    box(x,.529,z-.453,.614,.578,.022,tint)
    for(const s of [-1,1]){
      box(x+s*.322,.466,z-.327,.045,.701,.303,milk)
      box(x+s*.317,.447,z-.169,.036,.643,.027,c)
      box(x+s*.113,.841,z-.311,.024,.104,.058,butter)
    }
    box(x,.896,z-.311,.249,.024,.056,butter)
    box(x,.173,z-.23,.689,.108,.465,c)
    box(x,.833,z-.232,.689,.115,.471,milk)
    for(let j=-3;j<=3;j++)box(x+j*.094,.226,z+.009,.094,.033,.023,j%2?milk:tint)
    label(nameplate(id),x,.17,z+.025,0,.617,.081,c,milk)
    logo('tiny-batch',x,.832,z+.026,.494,.123)
    figure(id,x,id==='proof'||id==='dinner_server'?.227:.231,z-.204,size,a)
  }

  // A cherry-red bread oven frames Proof. Two adjustable dials and
  // an oven timer sit above the black enamel arch and its warm lining.
  const oven=-2.131
  box(oven,1.836,.065,1.488,1.599,.061,jam)
  box(oven,1.843,.106,1.421,1.511,.045,red)
  for(const [z,d,c] of [[.135,1.339,butter],[.15,1.264,chocolate],[.164,1.151,crust]]){
    disk(oven,1.746,z,d,c)
    box(oven,1.458,z,d,.608,.012,c)
  }
  for(const k of [-1,1]){
    box(oven+k*.678,1.728,.262,.064,1.298,.359,red)
    box(oven+k*.676,1.724,.437,.044,1.204,.032,peach)
    disk(oven+k*.52,2.484,.146,.179,jam)
    disk(oven+k*.52,2.484,.164,.139,butter)
    box(oven+k*.52,2.484,.181,.023,.105,.027,crust,0,0,k*.617)
  }
  for(const [z,d,c] of [[.196,.349,teal],[.215,.287,milk]])disk(oven,2.517,z,d,c)
  for(let i=-3;i<=3;i++){
    const a=i*.727
    box(oven+.112*sin(a),2.517+.112*cos(a),.234,.013,.027,.014,crust,0,0,-a)
  }
  box(oven+.022,2.544,.249,.02,.098,.019,jam,0,0,-.665)
  ball(oven,2.517,.27,.037,red)
  box(oven,1.157,.349,1.414,.205,.592,jam)
  box(oven,1.251,.348,1.342,.04,.588,butter)
  label('BREAD  KIT',oven,1.15,.653,0,.913,.131,jam,milk)
  figure('proof',oven,1.271,.409,.918,.08)
  for(const k of [-1,1]){
    const x=oven+.522*k
    bean(x,1.347,.528,.223,.151,.216,honey)
    for(const j of [-1,0,1])bean(x+j*.048,1.389,.603,.021,.067,.021,milk,-.371)
  }

  // A miniature cake line. A spun-sugar dancer balances on a strawberry
  // layer cake while the stack of silver covers serves a matching tart.
  box(-.103,1.86,.072,2.525,1.644,.059,pool)
  for(let i=0;i<10;i++)box(-1.232+.25*i,1.816,.111,.224,1.469,.022,i%2?mint:milk)
  for(const y of [1.128,1.596,2.064,2.532])box(-.104,y,.131,2.521,.019,.021,pool)
  box(-.104,2.374,.179,2.524,.548,.062,teal)
  for(let i=-5;i<=5;i++)bean(-.104+i*.223,2.154,.206,.221,.154,.071,i%2?peach:butter)
  logo('tiny-batch',-.104,2.393,.48,2.277,.66)
  box(-.104,1.104,.342,2.513,.153,.582,teal)
  box(-.104,1.181,.341,2.516,.034,.589,butter)
  for(let j=-6;j<=6;j++){
    const x=-.104+j*.188
    disk(x,1.093,.638,.097,j%2?milk:mint)
    disk(x,1.093,.649,.036,teal)
  }
  function pastry(x,y,z,d){
    oval(x,y+.028*d,z,.826*d,.052*d,.742*d,milk)
    for(const [i,c] of [honey,rose,milk].entries())
      oval(x,y+(.101+.079*i)*d,z,.693*d,.079*d,.624*d,c)
    for(let i=-3;i<=3;i++){
      const a=i*.429
      bean(x+.313*d*sin(a),y+.211*d,z+.278*d*cos(a),.104*d,.109*d,.097*d,milk)
    }
  }
  oval(-.993,1.229,.367,.656,.058,.474,teal)
  figure('curdle',-.993,1.261,.383,.565,-.1)
  pastry(-.254,1.201,.358,.859)
  figure('brittle',-.254,1.459,.362,.598,-.18)
  figure('dinner_server',.642,1.199,.349,.881,-.117)
  // Stand the tart on its own brass foot below the outstretched hand.
  oval(.988,1.217,.49,.229,.038,.204,honey)
  oval(.988,1.314,.49,.048,.156,.048,honey)
  pastry(.988,1.391,.49,.385)
  ball(.988,1.535,.49,.07,red)

  // The fruit stall serves one grape and one lime shake. The cup lids
  // are the figure bases, with striped straws behind the little dolls.
  const fruit=2.039
  box(fruit,1.853,.084,1.699,1.649,.095,jam)
  box(fruit,1.876,.139,1.629,1.522,.034,peach)
  for(let i=-3;i<=3;i++){
    const x=fruit+.231*i,c=i%2?red:milk
    box(x,2.523,.321,.23,.132,.418,c,.189)
    bean(x,2.431,.533,.229,.196,.151,c)
  }
  box(fruit,2.622,.327,1.681,.119,.471,teal)
  label('FRUIT  FIZZ',fruit,2.622,.579,0,1.12,.105,teal,butter)
  for(const k of [-1,1]){
    const x=fruit+k*.392,c=k<0?teal:plum
    const lime=k<0
    for(let i=0;i<8;i++)
      box(x+k*(.138+.026*i),1.588+.105*i,.193,.06,.119,.059,i%2?milk:c,0,0,-.243*k)
    put('spire',x,1.193,.35,.786,.322,.471,c,PI)
    oval(x,1.169,.349,.544,.275,.426,c)
    oval(x,1.354,.35,.705,.068,.533,milk)
    oval(x,1.39,.35,.728,.031,.563,lime?mint:lilac)
    disk(x,1.217,.563,.18,milk)
    if(lime){
      disk(x,1.217,.577,.14,'#90bc35')
      for(let i=0;i<3;i++)box(x,1.217,.593,.123,.009,.009,butter,0,0,i*PI/3)
    }else{
      for(const j of [-1,0,1])ball(x+j*.035,1.197+Math.abs(j)*.047,.586,.063,plum)
    }
    figure(lime?'pith':'must',x,1.408,lime?.4:.361,lime?.855:.818,lime?-.18:-.48)
  }
}

// The two mask counters are drawn from 036. Tall clear-front boxes echo
// the dolls from 044, with a matching jewel on each doll's stage riser.
const models=[
  ['perfumoan',purple,milk,.524,.132],
  ['jelly_diva',wine,blush,.542,.05],
  ['viper_diva',jade,mint,.544,-.19],
  ['tundra_belle',wine,'#8becfc',.542,.211],
  ['prisma_donna',purple,blush,.536,-.124],
  ['ring_matron',jade,mint,.541,-.222],
  ['dame_thornveil',plum,lilac,.54,-.11]
]

export function dressCircle(kit){
  const {put,box,ball,logo,figure,art,label}=kit
  const {disk,oval,bean}=counter(kit,velvet,gold)
  function jewel(x,y,z,w,c){
    put('gem',x,y,z,w,w*1.363,.041,gold)
    put('gem',x,y,z+.024,w*.733,w*1.056,.039,c)
    ball(x-w*.118,y+w*.17,z+.043,w*.151,sugar)
  }
  function sparkle(x,y,z,d){
    put('gem',x,y,z,.219*d,d,.031,sugar)
    put('gem',x,y,z,.771*d,.173*d,.028,milk)
  }

  // Each window box has a scalloped top, a pair of pearl clasps and
  // a colored medallion that matches the jewel in the front lip.
  for(const [i,[id,paper,tint,size,yaw]] of models.entries()){
    const x=(i-3)*.807,z=.594-.033*(i%2)
    box(x,.512,z-.493,.791,.782,.055,paper)
    disk(x,.553,z-.456,.679,i===3?velvet:tint)
    for(const k of [-1,1]){
      const edge=x+.367*k
      box(edge,.488,z-.369,.041,.73,.266,paper)
      box(edge,.479,z-.236,.021,.671,.022,gold)
      ball(edge,.722,z-.219,.048,milk)
      bean(x+k*.313,.822,z-.217,.134,.105,.416,paper,.308*k)
      jewel(x+.347*k,.174,z+.009,.062,tint)
      sparkle(x+k*.302,.597,z-.428,.093)
      for(const h of [.361,.407,.453])ball(edge,h,z-.219,.027,tint)
    }
    box(x,.169,z-.235,.791,.101,.465,paper)
    box(x,.853,z-.229,.747,.109,.454,paper)
    oval(x,.2305,z-.209,.669,.027,.436,gold)
    logo('dress-circle',x,.845,z+.009,.583,.151)
    label(nameplate(id),x,.17,z+.025,0,.606,.098,paper,milk)
    figure(id,x,.244,z-.218,size,yaw)
  }

  // Mask kits sit under the two vanity mirrors. Perfumoan has a row
  // of scent bottles. Dame Thornveil's vanity blooms around the frame.
  for(const k of [-1,1]){
    const x=2.454*k,c=k<0?purple:jade
    box(x,1.841,.062,.889,1.609,.053,c)
    box(x,1.661,.308,.879,.071,.537,gold)
    // The perfume train extends 14 mm past the old velvet lip.
    box(x,1.681,k<0?.342:.331,.84,.041,k<0?.576:.554,velvet)
    for(const j of [-1,1]){
      const u=x+j*.211
      const id=k<0?(j<0?'036-04':'036-05'):(j<0?'036-13':'036-14')
      const w=id==='036-05'?.297:.385
      box(u,1.332,.375,w+.021,.574,.346,wine)
      art(id,u,1.332,.56,0,w,.548)
    }
    for(const [z,w,t] of [[.093,.861,gold],[.109,.808,velvet],[.127,.734,k<0?mint:blush]])
      disk(x,2.118,z,w,t)
    for(let i=-5;i<=5;i++){
      const a=i*.413
      ball(x+.403*sin(a),2.118+.404*cos(a),.151,.051,milk)
    }
    for(const j of [-1,1]){
      if(k<0){
        const u=x+j*.324
        bean(u,1.781,.529,.136,.15,.111,j<0?rose:jade)
        oval(u,1.862,.529,.053,.073,.061,gold)
        jewel(u,1.924,.533,.071,gem)
      }else{
        for(let i=0;i<4;i++){
          const v=x+j*(.352+.037*cos(i*2.16))
          bean(v,1.745+.116*i,.198,.065,.19,.069,gem,.482*j*(i%2?1:-1))
          if(i%2)ball(v,1.735+.116*i,.246,.114,rose)
        }
      }
    }
    const [id,,,,angle]=models.at(k<0?0:-1)
    figure(id,x-.043*k,1.703,.384,k<0?.607:.772,angle)
    jewel(x,2.554,.313,.183,gem)
  }

  // The high sweep of the curtain frames a mirrored jade fan. The
  // five leading dolls stand in the same order as their window boxes.
  box(0,1.86,.047,3.989,1.685,.026,plum)
  for(let i=-6;i<=6;i++){
    const a=i*.183
    put('gem',.884*sin(a),1.134+.884*cos(a),.072,.322,1.399,.023,i%2?jade:gem,0,0,-a)
  }
  // The mask on the lid matches the two kits at the ends of the stage.
  disk(0,1.628,.102,.962,gold)
  disk(0,1.628,.118,.894,velvet)
  for(const k of [-1,1]){
    bean(.12*k,1.635,.144,.29,.199,.052,gold,k*.246)
    bean(.12*k,1.635,.164,.249,.157,.044,rose,k*.246)
    bean(.12*k,1.636,.192,.143,.068,.021,velvet,k*.246)
    put('gem',k*.23,1.719,.161,.098,.231,.041,gold,0,0,-k*.553)
    for(let i=0;i<3;i++)
      ball(k*(.073+.051*i),1.517+.019*i,.173,.028,milk)
  }
  jewel(0,1.694,.184,.094,gem)
  jewel(0,1.427,.148,.079,blush)
  for(const k of [-1,1]){
    // Raised folds, tiebacks and a line of footlights on the rosette.
    for(let j=0;j<4;j++){
      const x=k*(1.057+j*.255),h=2.597-.032*j
      bean(x,h,.127,.542,.192,.093,j%2?rose:wine,k*.13)
      put('gem',x,h-.161,.148,.114,.207,.046,gold)
      ball(x,h-.238,.18,.047,milk)
    }
    for(const j of [-1,1]){
      const x=k*(1.858+.068*j)
      bean(x,2.219,.148,.144,.918,.121,j<0?rose:wine,-.154*k)
      bean(x,1.396,.148,.133,.729,.095,j<0?rose:wine,.113*k)
    }
    jewel(k*1.899,1.773,.251,.174,gem)
    sparkle(k*1.151,2.253,.113,.18)
    sparkle(k*1.718,2.367,.113,.146)
  }
  logo('dress-circle',0,2.384,.457,2.155,.666)

  function riser(i,x,y,w,d,z){
    const [id,paper,tint,,yaw]=models[i]
    const h=y-1.029
    oval(x,1.029+h/2,.349,w,h,.565,paper)
    oval(x,y-.05,.349,w+.034,.047,.583,gold)
    oval(x,y-.012,.349,w+.048,.028,.592,tint)
    if(h>.227){
      jewel(x,1.026+(h-.058)/2,.596,.11,tint)
    }
    figure(id,x,y+(id==='prisma_donna'?.002:.005),z,d,yaw)
  }
  riser(1,-1.614,1.169,.722,.841,.378)
  riser(2,-.807,1.259,.723,.793,.407)
  riser(3,0,1.317,.733,.707,.409)
  riser(4,.807,1.259,.723,.761,.391)
  riser(5,1.614,1.169,.722,.823,.407)
  // A trail of ice crystals repeats the peppermint carousel's wand and
  // the three cut facets in Tundra Belle's original gallery portrait.
  for(let i=0;i<3;i++){
    const x=.235+i*.048,y=1.74+i*.095
    put('gem',x,y,.307,.05+.017*i,.062+.021*i,.036,'#8becfc',0,0,-.42)
    ball(x-.012,y+.009,.326,.019,sugar)
  }
  for(const k of [-1,1])for(let i=0;i<5;i++)
    ball(k*(1.118+.153*i),1.08,.616,.045,sugar)
  label('JEWEL  RUNWAY',0,.974,.653,0,1.744,.095,velvet,milk)
}
