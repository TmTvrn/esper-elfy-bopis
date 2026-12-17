import { picnicLane } from './picnic-lane.js'
import { STEP } from './levels.js'

export const terraceStop={name:'Lily Pad Picnic',x:-.2,y:STEP,z:5.43,yaw:0,pitch:.044}

export function terrace(api){
  const night='#271a4c', plum='#60349a', mauve='#b585ef', pink='#ff7190', red='#ce3258'
  const sun='#ffbb41', milk='#fff2cf', jade='#36c8ad', leaf='#126675', mint='#aaf5dd'
  const put=(type,x,y,...p)=>api.put(type,x-.2,y+STEP,...p)
  const box=(x,y,...p)=>api.box(x-.2,y+STEP,...p)
  const rod=(...p)=>put('rod',...p)
  const oval=(...p)=>put('bead',...p)
  const sign=(text,x,y,z,w,h,bg=night,fg=milk)=>api.label(text,x-.2,y+STEP,z,0,w,h,bg,fg)
  const solid=(x,z,w,d,h)=>api.solid(terraceStop.name,x-.2-w/2,x-.2+w/2,z-d/2,z+d/2,STEP,STEP+h)
  const sides=[-1,1]

  // The chef, the bun in the steamer and the two plated buns share
  // raised eyes and a smiling mouth, right down to the table scale.
  function frogBun(x,y,z,w){
    const dough='#aad956', crust='#678526'
    const part=(u,v,t,a,b,d,c,angle=0)=>oval(x+u*w,y+v*w,z+t*w,a*w,b*w,d*w,c,0,0,angle)
    rod(x,y+.036*w,z,.766*w,.072*w,.636*w,crust)
    part(0,.314,0,1,.576,.808,dough)
    part(0,.229,.188,.842,.339,.479,milk)
    for(const k of sides){
      part(.254*k,.554,.118,.328,.292,.322,dough)
      part(.254*k,.564,.197,.242,.214,.214,milk)
      part(.258*k,.565,.267,.126,.136,.105,night)
      part(.321*k,.354,.319,.119,.067,.043,pink)
      part(.076*k,.286,.421,.186,.041,.021,night,k*.264)
    }
  }
  // Every tray travels from the counter to either table and fits the
  // return opening. The mint liner sits just above the dark rim.
  function servingTray(x,y,z){
    rod(x,y+.014,z,.49,.028,.336,leaf)
    rod(x,y+.031,z,.463,.012,.31,mint)
  }

  // Floating lotus lamps. The stems miss the existing ceiling coves.
  function lotus(x,y,z,r,c){
    rod(x,(4.9+y)/2,z,.024,4.9-y,.024,sun)
    for(let i=0;i<9;i++){
      const a=2*i*Math.PI/9
      oval(x+r*.51*Math.sin(a),y,z+r*.51*Math.cos(a),r*.49,r*.24,r*.95,i%2?c:milk,-.36,a)
      const v=x+r*.76*Math.sin(a),u=z+r*.76*Math.cos(a)
      rod(v,y-.12,u,.018,.22,.018,sun)
      put('gem',v,y-.29,u,.106,.21,.106,i%2?mint:sun)
    }
    oval(x,y-.1,z,r*1.08,r*.57,r*1.08,sun)
    oval(x,y-.196,z,r*.68,r*.59,r*.68,milk)
  }

  for(const s of sides){
    const x=2.61*s,c=s<0?pink:mauve
    lotus(x,3.29,1.48,.94,c)
    lotus(x-s*.84,2.96,1.08,.46,jade)
    // Two scalloped cushions beneath each window face the big wheel.
    rod(x,.009,1.75,2.32,.018,3,plum)
    rod(x,.019,1.75,2.24,.01,2.91,leaf)
    for(let i=0;i<28;i++){
      const a=i*Math.PI/14
      oval(x+1.038*Math.sin(a),.025,1.75+1.365*Math.cos(a),.073,.01,.073,mint)
    }
    solid(x,.57,1.83,.65,1.08)
    box(x,.194,.57,1.82,.34,.65,night)
    box(x,.31,.57,1.83,.054,.65,sun)
    box(x,.67,.335,1.8,.66,.154,leaf)
    for(const k of sides){
      const u=x+k*.449
      oval(u,.42,.61,.92,.115,.57,milk)
      oval(u,.443,.61,.916,.166,.566,c)
      oval(u,.796,.371,.927,.567,.211,sun)
      oval(u,.796,.402,.905,.514,.24,jade)
      for(const i of [-1,0,1]){
        const d=i?.484:.522
        oval(u+i*.307,.813,d,.052,.052,.022,leaf)
        oval(u+i*.307,.813,d+.01,.03,.03,.012,sun)
      }
    }
    // Central pedestal leaves the front edge open for a rolling seat.
    solid(x,1.66,1.45,.79,.804)
    rod(x,.074,1.66,.48,.12,.48,night)
    rod(x,.39,1.66,.164,.65,.164,sun)
    for(const [y,w,h,d,t] of [[.729,1.45,.066,.79,plum],[.78,1.43,.048,.78,milk]])
      rod(x,y,1.66,w,h,d,t)
    // A bud vase and a small tray, both on the bench half.
    const bud=x+s*.38
    oval(bud,.923,1.61,.164,.254,.164,leaf)
    rod(bud,1.085,1.61,.022,.24,.022,jade)
    for(const k of sides)oval(bud+.052*k,1.19,1.61,.1,.204,.09,c,0,0,-k*.52)
    oval(bud,1.206,1.61,.093,.187,.1,sun)
    // Frog bun, napkin and an iced drink on matching oval trays.
    const tray=x-s*.202
    servingTray(tray,.804,1.565)
    box(tray+s*.064,.846,1.568,.179,.01,.184,milk,0,-s*.17)
    frogBun(tray+s*.064,.851,1.568,.204)
    // A banded paper cup with an orbiting citrus slice.
    const drink=tray-s*.132
    rod(drink,.934,1.565,.119,.186,.119,plum)
    for(const h of [.862,.998])rod(drink,h,1.565,.121,.021,.121,c)
    put('gem',drink,.932,1.623,.069,.102,.021,sun)
    rod(drink,1.036,1.565,.131,.025,.131,milk)
    rod(drink-s*.015,1.101,1.565,.018,.136,.018,c,0,0,s*.225)
    rod(drink+s*.047,1.063,1.576,.081,.015,.081,sun,Math.PI/2)
    rod(drink+s*.047,1.063,1.585,.06,.006,.06,milk,Math.PI/2)
  }

  // Two 86 cm lanes end at the counter. Keep them between the cart
  // parking spaces, outside the clear 2.39 m promenade behind the queue.
  for(const s of sides)picnicLane({box,put},s*.51,0,2.35,s>0)

  // Snack Express satellite car. Recessed tray return and waste slot at right.
  solid(0,.71,2.32,.94,2.47)
  box(0,.58,.691,2.22,.756,.846,red)
  box(0,.951,.705,2.32,.085,.93,sun)
  box(0,.878,.705,2.29,.044,.91,milk)
  for(const s of sides){
    const x=s*1.058
    api.label('SNACK EXPRESS',s*1.114-.2,STEP+.628,.687,s*Math.PI/2,.8,.139,night,milk)
    rod(x,1.526,.645,.075,1.18,.075,sun)
    for(const [w,z,t] of [[.408,1.088,night],[.286,1.131,sun],[.128,1.155,plum]])
      rod(.876*s,.23,z,w,.044,w,t,Math.PI/2)
  }
  box(.652,.61,1.119,.693,.475,.034,leaf)
  box(.652,.676,1.141,.554,.143,.029,night)
  sign('WASTE',.652,.492,1.145,.544,.127,leaf)
  box(-.416,.649,1.119,1.281,.329,.034,night)
  sign('FROG BUN   $4',-.416,.65,1.14,1.235,.273,night)
  // Full-height wall between dirty trays and the hot food shelf.
  for(const s of sides)box(.652+s*.309,1.503,.666,.047,1.018,.738,leaf)
  for(const y of [1.018,1.283,1.546])box(.652,y,.666,.652,.048,.747,leaf)
  box(.652,1.492,.324,.594,.981,.047,night)
  sign('TRAY',.652,1.812,1.047,.686,.214,night)
  sign('RETURN',.652,1.636,1.047,.686,.178,night,mint)
  for(let i=0;i<3;i++)servingTray(.652,1.042+i*.037,.846)

  // A pair of brass steamers with a dark alcove behind the buns. The
  // higher basket sits on a warmer. Leave a cool landing at the front.
  box(-.356,1.47,.294,1.303,.947,.056,night)
  box(-.368,1.811,1,1.302,.228,.076,night)
  sign('ORDER HERE',-.368,1.815,1.041,1.276,.211,night,milk)
  box(-.368,1.695,.998,1.305,.028,.077,sun)
  for(const s of sides){
    const x=-.548+s*.232, y=s>0?1.246:1.154, z=.575
    rod(x,(y+.994)/2,z,.437,y-.994,.437,red)
    for(const [dy,w,h,c] of [[-.108,.466,.048,night],[-.053,.45,.081,sun],[-.011,.462,.026,milk],[.007,.413,.02,leaf]])
      rod(x,y+dy,z,w,h,w,c)
    frogBun(x,y+.017,z,.38)
    for(const k of sides){
      oval(x+k*.193,y+.024,z+.069,.035,.124,.067,jade,0,0,-k*.815)
      oval(x+k*.063,y+.334,z-.141,.035,.127,.031,milk,0,0,k*.336)
      oval(x+k*.063,y+.422,z-.141,.029,.093,.026,milk,0,0,-k*.39)
    }
  }
  // A small tap reader and a pair of clean trays in easy reach.
  box(.143,1.042,.897,.251,.097,.331,night)
  box(.143,1.213,.769,.063,.264,.082,plum)
  box(.143,1.33,.858,.274,.204,.12,night)
  sign('TAP',.143,1.33,.921,.227,.13,mint,night)
  for(let i=0;i<2;i++)servingTray(-.475,.994+i*.037,.986)
  box(0,2.108,.7,2.32,.177,.955,night)
  for(let i=-5;i<=5;i++)oval(i*.205,2.031,1.07,.244,.212,.216,i%2?milk:red)
  box(0,2.35,.8,2.32,.39,.179,plum)
  sign('LILY PAD PICNIC',0,2.353,.894,2.19,.338,plum)
  // A tilted chef's toque rises over the frog on the winged lily pad.
  rod(-.054,3.355,.635,.415,.282,.399,milk,0,0,.125)
  rod(-.061,3.412,.635,.428,.055,.424,red,0,0,.125)
  for(const s of [-1,0,1])oval(-.088+.189*s,3.55-.064*Math.abs(s)+.023*s,.631,.351,.33,.462,milk)
  put('gem',-.062,3.418,.849,.111,.133,.042,sun)
  oval(0,2.635,.71,1.445,.225,.841,leaf)
  oval(0,2.931,.7,.952,.657,.64,jade)
  oval(0,2.835,.874,.662,.389,.346,mint)
  for(const s of sides){
    for(let i=0;i<3;i++)oval(s*(.77+i*.061),2.88+i*.128,.672,.808,.19,.164,i%2?mauve:milk,0,0,s*(.32+i*.128))
    const x=.286*s
    oval(x,3.142,.785,.394,.4,.366,jade)
    oval(x,3.157,.874,.296,.299,.285,milk)
    oval(x,3.16,.978,.175,.185,.134,night)
    oval(x-.028,3.194,1.037,.051,.051,.047,milk)
    oval(x,2.945,.974,.127,.067,.051,pink)
    oval(s*.075,2.857,1.044,.166,.036,.032,night,0,0,s*.244)
    oval(x,2.739,.942,.264,.165,.231,jade)
  }
}
