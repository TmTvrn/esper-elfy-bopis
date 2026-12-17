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
      oval(u,.427,.617,.92,.196,.568,c)
      oval(u,.805,.402,.919,.568,.24,jade)
      oval(u,.831,.513,.087,.087,.034,sun)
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
    rod(x-s*.24,.825,1.565,.411,.041,.321,jade)
    api.prop('can',x-.2-s*.3,STEP+.846,1.565,.113,.198,.113)
    oval(x-s*.17,.91,1.57,.154,.114,.154,pink)
  }

  // Snack Express satellite car. Recessed tray return and waste slot at right.
  solid(0,.71,2.32,.94,2.47)
  box(0,.58,.691,2.22,.756,.846,red)
  box(0,.951,.705,2.32,.085,.93,sun)
  box(0,.878,.705,2.29,.044,.91,milk)
  for(const s of sides){
    const x=s*1.058
    rod(x,1.526,.645,.075,1.18,.075,sun)
    for(const [w,z,t] of [[.408,1.088,night],[.286,1.131,sun],[.128,1.155,plum]])
      rod(.876*s,.23,z,w,.044,w,t,Math.PI/2)
  }
  box(.652,.61,1.119,.693,.475,.034,leaf)
  box(.652,.676,1.141,.554,.143,.029,night)
  sign('WASTE',.652,.492,1.145,.544,.127,leaf)
  sign('SNACK EXPRESS',-.423,.625,1.128,1.248,.214,red)
  for(const s of sides)box(.652+s*.309,1.248,.666,.047,.51,.738,plum)
  for(const y of [1.008,1.283,1.546])box(.652,y,.666,.652,.048,.747,plum)
  sign('TRAY RETURN',.652,1.55,1.047,.67,.118,night)
  for(let i=0;i<3;i++)box(.652,1.059+i*.041,.705,.515,.041,.522,i%2?jade:mint)
  for(let i=0;i<5;i++)for(let j=0;j<2;j++){
    const x=-1.067+i*.241
    api.prop(j?'chips':'drink',x,STEP+.994,j?.524:.902,j?.211:.148,j?.361:.247,.154)
  }
  box(0,2.108,.7,2.32,.177,.955,night)
  for(let i=-5;i<=5;i++)oval(i*.205,2.031,1.07,.244,.212,.216,i%2?milk:red)
  box(0,2.35,.8,2.32,.39,.179,plum)
  sign('LILY PAD PICNIC',0,2.353,.894,2.19,.338,plum)
  // The pond's delivery frog hovers on a winged lily pad.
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
