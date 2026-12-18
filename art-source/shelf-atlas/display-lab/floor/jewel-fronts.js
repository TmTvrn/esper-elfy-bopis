import { turn } from './wing.js'

// Aisle-facing fittings. All three pairs sit inside the returns. Their
// shelves turn toward the center so the original cards keep a clear view.
const pi=Math.PI,cream='#fff4ce',peach='#ffc592',gold='#ffbe4b',bronze='#bd672f'
const red='#e42159',rose='#fa638b',pink='#ffb7bd',berry='#871748',wine='#521a43'
const lilac='#b797f0',iris='#684697',plum='#302044',teal='#0e6975',mint='#7ce9cb'

function wing(kit,x,z,yaw){
  const {put,box,figure,oval,ball}=turn(kit,x,z,yaw)
  const disk=(u,y,v,r,t,col)=>put('rod',u,y,v,2*r,t,2*r,col,pi/2)
  function strip(u,y,U,Y,v,w,d,col){
    box((u+U)/2,(y+Y)/2,v,Math.hypot(U-u,Y-y)+w*.24,w,d,col,0,0,Math.atan2(Y-y,U-u))
  }
  function star(u,y,v,k){
    put('gem',u,y,v,k*.294,k,.028,gold)
    put('gem',u,y,v+.002,k*.831,k*.271,.029,cream)
    ball(u,y,v+.016,.214*k,cream)
  }
  return {put,box,figure,oval,ball,disk,strip,star}
}

// Cast a locket's central jewel as a long pendant under a pearl lamp.
// Each sconce fits the exposed strip of backboard beside the octagon.
function sconce(kit,side,edge,accent){
  const {box,put,disk,strip,ball,star}=wing(kit,side*2.316,-1.814,0)
  const y=1.387
  box(0,y,.012,1.038,2.091,.037,wine)
  for(const k of [-1,1]){
    box(k*.481,y,.038,.023,2.027,.022,bronze)
    for(const t of [-1,1]){
      strip(0,y+t*1.197,k*.487,y+t*.852,.055,.036,.038,gold)
      strip(0,y+t*1.082,k*.394,y+t*.808,.057,.027,.034,accent)
    }
  }
  disk(0,y+.211,.047,.394,.048,bronze)
  disk(0,y+.211,.078,.348,.027,edge)
  disk(0,y+.211,.098,.289,.026,plum)
  // Brass bracket in profile. A fluted skirt cradles the pearl.
  put('rod',0,y-.065,.267,.089,.418,.089,bronze,pi/2)
  put('spire',0,y-.023,.417,.364,.187,.312,gold,pi)
  put('rod',0,y+.063,.417,.406,.041,.352,peach)
  put('bulb',0,y+.226,.417,.348,.399,.348,cream)
  put('rod',0,y+.409,.417,.196,.055,.19,gold)
  ball(0,y+.47,.417,.096,accent)
  star(-.26,y+.44,.361,.153)
  for(const k of [-1,1]){
    strip(0,y-.095,k*.156,y-.453,.414,.034,.032,gold)
    strip(0,y-.788,k*.156,y-.453,.414,.034,.032,gold)
  }
  put('gem',0,y-.452,.415,.238,.522,.194,accent)
  ball(-.043,y-.361,.47,.036,cream)
  ball(0,y-.82,.414,.077,gold)
}

// 08 · Palace Charms, pearl lockets. References 036 and 044.
// The cases swing out on their own hinges above the two trade posters.
export function accessories(kit){
  for(const side of [-1,1]){
    const shell=side<0,accent=shell?mint:pink,edge=shell?teal:berry
    sconce(kit,side,edge,accent)
    const x=1.806*side,y=2.173,hinge=2.168*side,z=-.156
    const body=wing(kit,x,z,0)
    const {put,ball,disk,figure,box}=body
    // Gold rail, loop and pearl chain. Keep the lowest bead above 1.8 m.
    kit.box(2.331*side,2.671,z,1.395,.049,.064,bronze)
    kit.box(2.332*side,2.678,z+.032,1.396,.019,.017,gold)
    for(let j=-2;j<=2;j++){
      const u=j*.068
      ball(u,2.564+u*u*4,.055,.078,j?cream:gold)
    }
    disk(0,2.502,.035,.081,.062,gold)
    disk(0,2.502,.072,.048,.032,edge)
    for(const [v,r,d,c] of [[0,.355,.166,edge],[.085,.342,.043,gold],[.108,.307,.032,edge],[.125,.282,.022,plum]])
      disk(0,y,v,r,d,c)
    for(let i=0;i<16;i++){
      const a=i*pi/8
      ball(.32*Math.cos(a),y+.32*Math.sin(a),.122,.037,i%4?cream:accent)
    }
    for(let i=-2;i<=2;i++)
      put('rod',hinge-x,y+i*.043,.07,.055,.042,.053,i%2?bronze:gold)
    box(hinge-x,y,.055,.089,.19,.044,bronze)
    const angle=.613,v=z+.079+.343*Math.sin(angle)
    const lid=wing(kit,hinge+.343*side*Math.cos(angle),v,-side*angle)
    for(const [r,V,c] of [[.349,0,edge],[.329,.035,gold],[.303,.055,accent],[.274,.073,shell?teal:iris]])
      lid.disk(0,y,V,r,.04,c)
    // Engraved radial petal pattern in each folded-back cover.
    for(let i=0;i<8;i++){
      const a=i*pi/4,u=.176*Math.sin(a),h=y+.176*Math.cos(a)
      lid.oval(u,h,.103,.059,.153,.041,i%2?accent:cream,-a)
    }
    lid.disk(0,y,.119,.102,.041,gold)
    lid.put('gem',0,y,.151,.139,.169,.104,shell?lilac:red)
    lid.ball(0,y+.033,.199,.029,cream)
    put('rod',0,1.914,.377,.346,.05,.243,gold)
    put('rod',0,1.942,.377,.322,.021,.239,edge)
    if(shell){
      figure('nacrelle',0,1.953,.328,.468,-.222)
    }else{
      put('rod',0,2.031,.402,.055,.168,.054,gold)
      put('bead',0,2.109,.402,.186,.165,.188,pink)
      figure('el_dorado_hat_3d',0,2.112,.401,.469,-.205)
    }
  }
  // A narrow bracelet follows the five visible sides of the plinth.
  const apothem=1.314,w=2*apothem*Math.tan(pi/8)
  for(let i=-2;i<=2;i++){
    const a=i*pi/4
    const {box,put}=turn(kit,apothem*Math.sin(a),-.5+apothem*Math.cos(a),a)
    box(0,.124,0,w,.117,.009,wine)
    for(const h of [.081,.167])box(0,h,.006,w,.014,.009,gold)
    for(const k of [-1,0,1])put('gem',.284*k,.124,.01,.109,.094,.022,k?gold:i%2?mint:pink)
  }
}

// The runner lies on the shop's 2 cm deck. Its hem stops short of
// both brass poster feet. The labels stay on the original plinth above.
function runway({box}){
  box(0,.024,.162,2.304,.008,2.424,wine)
  box(0,.029,.16,2.18,.006,2.323,berry)
  for(const s of [-1,1]){
    box(s*1.112,.032,.158,.026,.006,2.374,gold)
    box(s*1.034,.033,.155,.019,.006,2.342,pink)
    for(let i=0;i<6;i++)box(s*.969,.035,.135+i*.186,.049,.008,.092,peach)
    // A darker diamond inside each pale satin patch leaves a fine seam.
    for(const v of [.272,.775]){
      box(.533*s,.034,v,.121,.008,.121,pink,0,pi/4)
      box(.533*s,.04,v,.078,.006,.078,red,0,pi/4)
    }
  }
  box(0,.033,1.248,2.217,.006,.024,gold)
  for(let i=-2;i<=2;i++)box(i*.16,.035,1.115,.082,.007,.082,i?peach:mint,0,pi/4)
}

// The same three perfume minis sit in the Dress Circle window and in
// Sillage's take-home case. Scale the bottles and their gold fittings
// together so the fluted middle bottle always clears the top shelf.
export function scentTrio(emit,side,X,Y,Z,scale=1){
  const put=(type,x,y,z,w,h,d,c,rx,ry,rz)=>
    emit(type,X+x*scale,Y+y*scale,Z+z*scale,w*scale,h*scale,d*scale,c,rx,ry,rz)
  const box=(...args)=>put('box',...args)
  const oval=(x,y,z,w,h,d,c,a=0)=>put('bead',x,y,z,w,h,d,c,0,0,a)
  const colors=side<0?[mint,lilac,peach]:[pink,mint,rose]
  for(let i=0;i<3;i++){
    const x=(i-1)*.235*side,b=i*.041,c=colors[i]
    if(i)box(x,b/2,0,.218,b,.263,side<0?rose:lilac)
    put('rod',x,b+.016,0,.194,.032,.172,gold)
    if(i===1){
      for(let j=-2;j<=2;j++)oval(x+.03*j,b+.089,.006,.062,.134,.156,c,-j*.142)
    }else put('gem',x,b+.091,0,.202,.174,.163,c)
    put('rod',x,b+.171,0,.058,.069,.06,gold)
    box(x+side*.044,b+.199,0,.102,.016,.019,gold)
    oval(x+side*.084,b+.198,0,.067,.048,.055,c)
    put('bulb',x-.021,b+.122,.074,.02,.02,.02,cream)
  }
}

// 06 · Dress Circle, perfume bows. Two champagne-gold stepped trays,
// with the different squeeze bulbs and faceted glass from vanity 142.
export function fashion(kit){
  runway(kit)
  const skirt=wing(kit,0,-.059,0)
  const rise=j=>.315-.03*j*(4-j)
  skirt.box(0,.202,0,1.854,.281,.031,wine)
  skirt.box(0,.209,.018,1.823,.234,.018,berry)
  skirt.box(0,.073,.019,1.854,.026,.021,gold)
  for(const side of [-1,1]){
    const left=side<0,base=left?berry:iris,glaze=left?rose:lilac
    // Folded ribbon swags start at the corners and meet in a jade bow.
    for(const i of [0,1,2,3]){
      skirt.strip(side*.222*i,rise(i),side*.222*(i+1),rise(i+1),.039,.05,.027,pink)
    }
    skirt.oval(side*.105,.266,.071,.221,.13,.067,teal,.31*side)
    skirt.oval(side*.126,.272,.096,.132,.056,.034,mint,.31*side)
    skirt.strip(side*.026,.266,side*.121,.117,.054,.058,.029,teal)
    // A satin hem above the six original name strips. The loops stop
    // outside the title and the smaller line of type beneath it.
    kit.box(side*1.719,2.505,-1.955,1.225,.053,.064,base)
    for(let j=0;j<3;j++){
      const u=side*(1.326+j*.39)
      kit.put('bead',u,2.632,-1.963,.413,.187,.047,glaze)
      kit.put('bead',u,2.661,-1.931,.385,.166,.035,base)
      kit.ball(u,2.551,-1.925,.043,cream)
    }
    const yaw=-side*.365
    const {box,put,oval,disk,strip,ball,figure,star}=wing(kit,2.527*side,.021,yaw)
    // Fix the cantilever to the side return well above the two posters.
    kit.box(side*2.865,1.513,.142,.307,.074,.234,wine)
    // Two velvet streamers with a split end under each scent tray.
    for(const k of [-1,1]){
      const u=k*.148,bottom=1.053+.081*k*side
      strip(.042*k,1.471,u,1.228,.008,.111,.04,base)
      strip(u,1.239,u-.049*k,bottom,.008,.107,.042,base)
      strip(.043*k,1.46,u,1.231,.031,.032,.021,glaze)
      put('gem',u-.048*k,bottom,.027,.103,.132,.065,gold)
    }
    ball(0,1.432,.045,.112,peach)
    box(0,1.497,0,.852,.087,.481,base)
    box(0,1.529,.243,.85,.021,.024,gold)
    box(0,1.932,-.199,.779,.808,.076,base)
    disk(0,2.259,-.204,.388,.082,base)
    disk(0,2.259,-.153,.348,.042,gold)
    disk(0,2.259,-.124,.324,.034,left?pink:mint)
    for(const s of [-1,1]){
      strip(s*.367,1.551,s*.367,2.29,-.135,.031,.054,gold)
      star(s*.284,2.267,-.076,.093)
      oval(s*.113,2.528,-.011,.227,.151,.095,red,s*.399)
      oval(s*.119,2.53,.034,.153,.063,.041,berry,s*.399)
      box(s*.112,2.441,-.016,.066,.192,.045,rose,0,0,s*.851)
    }
    ball(0,2.531,.039,.106,peach)
    put('gem',0,2.532,.102,.073,.082,.052,gold)
    // Carry the full train on the perfume tray, clear of its nameplate.
    const lip=left?.136:0
    box(0,1.907,-.034+lip/2,.673,.064,.315+lip,base)
    box(0,1.921,.126+lip,.694,.027,.023,gold)
    figure(left?'perfumoan':'sillage',0,1.939,.094,.469,left?-.557:-.213)
    box(0,1.905,.143+lip,.598,.096,.029,gold)
    kit.label(left?'PERFUMOAN':'SILLAGE',2.527*side+(.161+lip)*Math.sin(yaw),1.905,.021+(.161+lip)*Math.cos(yaw),
      yaw,.572,.075,plum,cream)
    scentTrio(put,side,0,1.541,.109)
  }
  skirt.ball(0,.254,.111,.098,gold)
}

// Three dormers line up with the headings on the stepped display.
// The scallops project from the roof edge, above the printed captions.
function roofline(kit){
  const {box,strip,oval,disk,ball}=wing(kit,0,-1.589,0)
  box(0,2.683,-.04,5.676,.048,.157,teal)
  box(0,2.673,.053,5.665,.022,.041,peach)
  for(let i=-1;i<=1;i++){
    const x=i*1.75,top=i?3.089:3.183
    const roof=i?teal:red,wall=i?mint:pink
    // Stepped timber behind the roof leaves its pitched profile clear.
    for(let j=0;j<5;j++){
      const h=(top-2.707)/5
      box(x,2.707+h*(j+.5),-.044,1.513-.346*j,h+.002,.118,wall)
    }
    for(const s of [-1,1]){
      const u=x+s*.867,tilt=Math.atan2(top-2.72,.867)
      for(let j=1;j<4;j++){
        const f=j*.261-.018
        oval(x+s*f*.867,top-(top-2.72)*f-.064,.031,.307,.19,.05,cream,-s*tilt)
      }
      strip(x,top,u,2.72,.018,.109,.195,roof)
      strip(x,top,u,2.72,.12,.029,.025,peach)
    }
    const y=2.836
    disk(x,y,.088,.137,.059,roof)
    disk(x,y,.121,.099,.028,gold)
    for(const a of [0,pi/2])box(x,y,.143,.189,.02,.026,cream,0,0,a)
    ball(x,top,.108,.092,gold)
  }
}

// 07 · Little Homes, pocket parlors. Two cutaway rooms behind the deck
// standees and above the playset steps. The top tier stays visible.
export function miniWorlds(kit){
  roofline(kit)
  // Clip the matching furniture box to the post behind the left
  // standee. Its winding mint rings mirror the cushion in the parlor.
  const x=-2.42,z=1.058,angle=.49,carton=turn(kit,x,z,angle)
  kit.box(x,.821,1.01,.041,.474,.047,bronze)
  carton.box(0,1.269,-.178,.491,.456,.039,teal)
  carton.put('rod',0,1.309,-.145,.391,.026,.388,peach,pi/2)
  for(const s of [-1,1])carton.box(s*.227,1.268,-.002,.035,.46,.369,teal)
  carton.box(0,1.098,0,.494,.109,.416,plum)
  kit.label('LOUNGELEV',x+.216*Math.sin(angle),1.098,z+.216*Math.cos(angle),angle,.46,.087,plum,cream)
  for(let j=0;j<3;j++)carton.pad(0,1.159+j*.013,.04,.203+.059*j,.013,.203+.041*j,j===1?teal:mint)
  carton.figure('loungelev',0,1.1915,.04,.296,-.081)
  carton.box(0,1.519,.002,.497,.054,.41,red)
  for(let j=-2;j<=2;j++)carton.ball(j*.093,1.521,.21,.037,cream)
  for(const side of [-1,1]){
    const left=side<0,wall=left?pink:mint,trim=left?red:teal,roof=left?teal:rose
    const {box,put,oval,ball,disk,strip,figure,star}=wing(kit,2.59*side,.084,-side*.42)
    kit.box(2.928*side,1.485,.169,.19,.073,.207,teal)
    box(0,1.494,0,.747,.086,.482,trim)
    box(0,1.511,.245,.743,.032,.018,peach)
    // A little porch-light pendant hangs from each cutaway room.
    put('rod',0,1.403,.063,.036,.119,.036,bronze)
    put('spire',0,1.331,.063,.209,.087,.187,roof)
    put('rod',0,1.287,.063,.216,.026,.192,gold)
    put('bulb',0,1.214,.063,.132,.173,.129,cream)
    put('rod',0,1.131,.063,.102,.032,.102,gold)
    ball(0,1.098,.063,.061,wall)
    for(const s of [-1,1])strip(s*.263,1.455,s*.096,1.314,.067,.033,.036,peach)
    box(0,1.896,-.19,.702,.725,.058,wall)
    for(let j=-3;j<=3;j++)box(j*.097,1.894,-.153,.029,.708,.012,cream)
    // Framed opening and pitched roof with a round attic window.
    box(0,2.207,-.122,.667,.154,.109,trim)
    box(0,2.263,-.147,.447,.447,.064,trim,0,0,pi/4)
    for(const s of [-1,1]){
      box(s*.335,1.889,.037,.052,.714,.394,trim)
      box(s*.335,1.889,.237,.028,.719,.029,peach)
      strip(s*.395,2.217,0,2.581,.013,.097,.468,roof)
      strip(s*.395,2.217,0,2.581,.253,.032,.029,cream)
      ball(s*.382,2.224,.25,.083,gold)
    }
    box(side*.213,2.486,-.029,.112,.234,.125,trim)
    box(side*.213,2.619,-.029,.151,.045,.149,cream)
    disk(0,2.329,.006,.125,.036,peach)
    disk(0,2.329,.035,.095,.029,plum)
    disk(0,2.329,.056,.072,.033,gold)
    for(const a of [0,pi/2])box(0,2.329,.078,.174,.019,.024,cream,0,0,a)
    if(left){
      // A floating wing chair above a circular braided rug.
      put('rod',0,1.554,.042,.569,.033,.356,berry)
      put('rod',0,1.575,.042,.497,.018,.304,peach)
      figure('loungelev',-.019,1.584,.119,.46,-.458)
    }else{
      // The nursery rocker inherits Loungelev's three mint rings and
      // tufted seat (351). Its raised arm holds a nursery mobile of
      // colored crystal leaves inspired by Opaline (722).
      for(const z of [-.036,.148]){
        box(0,1.554,z,.156,.034,.035,berry)
        for(const s of [-1,1]){
          strip(s*.074,1.554,s*.191,1.588,z,.033,.035,berry)
          strip(s*.191,1.588,s*.26,1.657,z,.033,.035,berry)
          ball(s*.257,1.656,z,.047,gold)
        }
      }
      box(0,1.559,.056,.089,.03,.224,bronze)
      put('rod',0,1.634,.056,.114,.147,.118,teal)
      for(let j=0;j<3;j++)put('rod',0,1.594+j*.044,.056,.182+.075*j,.026,.218+.024*j,mint)
      box(0,1.721,.056,.386,.059,.277,bronze)
      box(0,1.847,-.035,.347,.313,.062,berry)
      for(const s of [-1,1]){
        box(s*.16,1.854,-.034,.037,.324,.085,gold,0,0,-s*.1)
        for(let j=0;j<2;j++){
          box(s*.074,1.799+.075*j,.005,.14,.072,.072,red)
          ball(s*.074,1.835,.041,.026,peach)
        }
        oval(s*.074,1.768,.101,.17,.092,.213,rose)
        box(s*.169,1.8,.078,.059,.117,.194,berry)
        box(s*.173,1.86,.079,.067,.034,.218,gold)
        strip(s*.051,1.954,s*.116,1.965,.007,.018,.021,cream)
        strip(0,2.019,s*.163,1.998,-.023,.029,.077,gold)
      }
      box(0,1.925,.011,.072,.021,.017,plum)
      strip(.17,1.861,.216,1.944,.154,.044,.045,berry)
      ball(.218,1.943,.154,.056,gold)
      for(let j=-2;j<=2;j++){
        const a=j*.433-.338
        put('gem',.217+.088*Math.sin(a),1.946+.088*Math.cos(a),.149,
          .048,.137,.044,[rose,gold,cream,mint,lilac][j+2],0,0,-a)
      }
      star(-.218,2.036,-.118,.133)
    }
  }
}
