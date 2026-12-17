import { chimepuff,steamRing } from './chimepuff.js'
import { picnicLane } from './picnic-lane.js'
import { firstChord,tastingPlate,pipes } from './picnic-family.js'
import { STEP } from './levels.js'

export const terraceStop={name:'Chimepuff Picnic',x:-.2,y:STEP,z:5.43,yaw:0,pitch:.044}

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

  // Every tray travels from the counter to either table and fits the
  // return opening. The mint liner sits just above the dark rim.
  function servingTray(x,y,z){
    rod(x,y+.014,z,.49,.028,.336,leaf)
    rod(x,y+.031,z,.463,.012,.31,mint)
  }

  // Light spills from bellows above each booth. The three descending
  // brass chimes hang inside rings of steam, well above the diners.
  function chimeLamp(x,y,z,r,c){
    rod(x,(4.9+y)/2,z,.024,4.9-y,.024,sun)
    for(let i=0;i<3;i++){
      const w=(.883+i*.253)*r
      oval(x,y+(.346-i*.146)*r,z,w,.283*r,w,i%2?leaf:c)
      rod(x,y+(.284-i*.146)*r,z,w*.971,.062*r,w*.971,i%2?mint:milk)
    }
    oval(x,y-.062*r,z,.936*r,.336*r,.936*r,milk)
    steamRing(put,x,y-.089*r,z,.822*r,sun,.089)
    for(const k of [-1,0,1]){
      const h=(k<0?.319:k>0?.236:.449)*r, u=x+k*r*.285
      rod(u,y-.186*r-h/2,z,.156*r,h,.156*r,sun)
      rod(u,y-.186*r-h,z,.217*r,.09*r,.217*r,c)
      put('gem',u,y-.288*r-h,z,.126*r,.176*r,.126*r,milk)
    }
  }

  for(const s of sides){
    const x=2.61*s,c=s<0?pink:mauve
    chimeLamp(x,3.29,1.48,.94,c)
    chimeLamp(x-s*.84,2.96,1.08,.46,jade)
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
    // A miniature steam organ and a tray on the bench half.
    const organ=x+s*.38
    rod(organ,.877,1.61,.177,.146,.177,leaf)
    // The left booth's pipes, mallet and listening crests move together
    // in picnic-song.js, including their resting pose for reduced motion.
    if(s>0)pipes(()=>put,organ,c)
    // Chime bun, napkin and an iced drink on matching oval trays.
    const tray=x-s*.202
    servingTray(tray,.804,1.565)
    box(tray+s*.064,.846,1.568,.179,.01,.184,milk,0,-s*.17)
    chimepuff(put,tray+s*.064,.851,1.568,.192,'bun')
    // Three rising notes on a banded cup with a tuning fork stirrer.
    const drink=tray-s*.132
    rod(drink,.934,1.565,.119,.186,.119,plum)
    for(const h of [.862,.998])rod(drink,h,1.565,.121,.021,.121,c)
    for(const k of [-1,0,1])box(drink+k*.024,.93,1.625,.018,k<0?.053:k>0?.042:.082,.013,sun)
    rod(drink,1.036,1.565,.131,.025,.131,milk)
    rod(drink-s*.015,1.101,1.565,.018,.136,.018,c,0,0,s*.225)
    rod(drink+s*.032,1.066,1.565,.014,.051,.014,sun)
    box(drink+s*.032,1.089,1.565,.052,.014,.017,sun)
    for(const k of sides)box(drink+s*.032+k*.019,1.12,1.565,.014,.065,.017,sun)
    if(s<0)firstChord(put,x)
    else tastingPlate(put,x)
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
  sign('CHIME BUN   $4',-.416,.65,1.14,1.235,.273,night)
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
    chimepuff(put,x,y+.017,z,.363,'bun')
    for(const k of sides){
      oval(x+k*.193,y+.024,z+.069,.035,.124,.067,jade,0,0,-k*.815)
    }
    steamRing(put,x,y+.388,z,.073,milk)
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
  sign('CHIMEPUFF PICNIC',0,2.353,.894,2.19,.338,plum)
  // A geyser well over the serving car supplies the whistle. Follow
  // the steam from the pipes up past the rim and across the window.
  rod(0,2.587,.71,1.329,.09,.797,leaf)
  rod(0,2.641,.71,1.253,.028,.792,sun)
  chimepuff(put,0,2.656,.71,1.071)
  for(const [x,y,r] of [[-.47,3.856,.141],[.022,4.034,.119],[.092,4.227,.183],[.443,3.757,.124]]){
    steamRing(put,x,y,.71,r,milk)
  }
  // The notes travel across the sill in the same rising and falling line.
  for(const s of sides)for(let i=0;i<3;i++){
    const x=s*(.731+i*.181),y=3.322-i*.126,c=i%2?milk:sun
    oval(x,y,.689,.149,.096,.104,c,0,0,.358)
    box(x+.051,y+.094,.689,.026,.195,.043,c)
    oval(x+.091,y+.173,.689,.098,.054,.059,c,0,0,-.465)
  }
}
