// A modeled interpretation of the Chimepuff Picnic plate in Neon's
// 16a0046. The restaurant keeps its live three-pipe namesake on top.
import {chimepuff,steamRing} from './chimepuff.js'

const {sin,cos,PI,hypot,atan2}=Math
const sides=[-1,1]
const coffee='#2e1a2d',plum='#481f44',bronze='#a94f29',honey='#e38120',gold='#ffbc3f'
const cream='#fff5d1',ivory='#fffcf0',mint='#aff6df',jade='#0a7f85'
const lilac='#ca9cff',violet='#7540bc'
const middle=2.695

export function picnicCrest(put,sign){
  const box=(...p)=>put('box',...p)
  const rod=(...p)=>put('rod',...p)
  const oval=(...p)=>put('bulb',...p)
  const button=(x,y,z,w,h,d,c)=>rod(x,y,z,w,d,h,c,PI/2)
  const gem=(x,y,z,w,h,d,c)=>put('gem',x,y,z,w,h,d,c)

  // A double sill spreads the weight of the porcelain over the car roof.
  box(0,2.257,.897,2.193,.141,.324,plum)
  box(0,2.214,.897,2.241,.044,.345,honey)
  // Keep a separate depth at every seam so the brass, porcelain and
  // enamel stay distinct when seen edge-on from either table.
  for(const [h,w,d,c] of [[.764,.468,.208,bronze],[.733,.437,.239,gold],
    [.667,.371,.257,cream],[.547,.265,.286,honey],[.517,.235,.299,gold],[.461,.179,.314,coffee]]){
    box(0,middle,.942,2.224,h,d,c)
    for(const s of sides)button(s*1.109,middle,.942,w,h-.003,d-.007,c)
  }
  sign('CHIMEPUFF PICNIC',0,middle,1.105,2.19,.338,coffee,cream)

  // Rolled cuffs at each end of the sign hang on two scroll brackets.
  function line([x,y],[u,v],z,w,d,c){
    box((x+u)/2,(y+v)/2,z,hypot(u-x,v-y)+.012,w,d,c,0,0,atan2(v-y,u-x))
  }
  for(const s of sides){
    // A pair of gold rules defines the different sheen of the nameplate.
    box(s*.565,middle+.19,1.105,.958,.014,.019,honey)
    box(s*.646,middle-.19,1.105,.796,.014,.019,honey)
    gem(s*.062,middle+.19,1.106,.044,.044,.031,mint)
    const lamp=2.577
    box(s*1.269,lamp,.847,.09,.172,.2,bronze)
    for(const k of sides){
      const y=middle+k*.302
      for(let i=0;i<=10;i++){
        const x=s*(.083+i*.097)
        oval(x,y,1.069,.089,.067,.044,cream)
        if(i%3===1)gem(x,y,1.095,.034,.034,.026,honey)
      }
      const bend=[[1.265,.084],[1.393,.215],[1.47,.238],[1.518,.207],[1.518,.123]]
      for(let i=1;i<bend.length;i++){
        const point=([x,v])=>[x*s,lamp+k*v]
        line(point(bend[i-1]),point(bend[i]),.775,.034,.077,gold)
      }
      const x=1.518*s
      rod(x,lamp+k*.124,.775,.147,.045,.147,honey)
      rod(x,lamp+k*.098,.775,.178,.025,.178,gold)
      oval(x,lamp+k*.158,.775,.063,.054,.063,gold)
    }
    // Frosted glass stays bright in the evening. The little hanging
    // soundstone echoes the ones in the diners' listening bows.
    const x=1.518*s
    oval(x,lamp,.775,.284,.263,.284,'#ff9e3d')
    oval(x,lamp,.775,.289,.223,.291,'#ffcf6a')
    oval(x,lamp+.009,.817,.214,.189,.222,cream)
    oval(x-.055,lamp+.049,.896,.054,.056,.056,ivory)
    gem(x,lamp-.288,.775,.092,.148,.097,jade)
    gem(x,lamp-.281,.804,.05,.089,.062,mint)

    // A raised scroll curls back around the base of the organ.
    const curve=[[1.006,3.044],[.86,3.074],[.663,3.198],[.55,3.243],[.469,3.20],[.476,3.115]]
    for(let i=1;i<curve.length;i++){
      const point=([x,y])=>[x*s,y]
      const a=point(curve[i-1]),b=point(curve[i])
      line(a,b,.927,.159,.196,bronze)
      line(a,b,1.014,.119,.103,gold)
      line(a,b,1.069,.067,.039,cream)
    }
    button(.481*s,3.144,.972,.158,.158,.246,gold)
    button(.481*s,3.144,1.102,.089,.089,.029,plum)
    gem(.481*s,3.144,1.125,.056,.071,.058,mint)
    // Brass ribbon and a folded porcelain fan under each arch.
    for(let i=0;i<7;i++){
      const a=(i-3)*.357
      put('bulb',s*(.394+.17*sin(a)),2.457-.111*cos(a),1.071,
        .101,.128,.059,i%2?cream:'#fed882',0,0,s*a)
    }
    line([0,2.434],[s*.672,2.376],1.086,.099,.063,bronze)
    line([0,2.437],[s*.672,2.379],1.112,.056,.029,gold)
  }
  // Violet Wonder Wheel badge with eight gold ferrules.
  const hub=2.37
  button(0,hub,1.09,.248,.248,.079,gold)
  button(0,hub,1.134,.218,.218,.028,violet)
  for(let i=0;i<8;i++){
    const a=PI*i/4
    if(i<4)box(0,hub,1.152+i*.002,.18,.014,.012,lilac,0,0,a)
    gem(.087*cos(a),hub+.087*sin(a),1.16,.027,.027,.027,gold)
  }
  button(0,hub,1.167,.06,.06,.022,cream)

  // The ceramic coils emerge from the actual bores. A pair of loose
  // rings over the pipes carries the tune toward the window notes.
  const y=3.112,z=.836,size=.922,tilt=.158
  rod(0,3.057,z,.952,.065,.667,bronze)
  rod(0,3.092,z,.887,.061,.632,gold)
  // Tip the cone toward a child at cart height. Its coiled steam and
  // brass cuffs turn with it, all the way up to the third whistle.
  function tip(type,x,v,t,w,h,d,c,rx=0,ry=0,rz=0){
    put(type,x,y+(v-y)*cos(tilt)-(t-z)*sin(tilt),z+(v-y)*sin(tilt)+(t-z)*cos(tilt),
      w,h,d,c,rx+tilt,ry,rz)
  }
  chimepuff(tip,0,y,z,size)
  // A lip under the enamel smile returns the relief to the body.
  tip('bead',0,y+.337*size,z+.262*size,.249,.121,.162,'#36c8ad')
  for(const k of [-1,0,1]){
    const a=.408*k,len=(k<0?.287:k>0?.207:.428)+.058
    const x=(k*.249+sin(a)*len)*size,v=y+(.689+cos(a)*len)*size
    tip('rod',x-.141*sin(a),v-.141*cos(a),z,.181,.056,.181,gold,0,0,-a)
    const dx=k||1,scale=k?.94:1.416
    const coil=[[0,0],[.016,.062],[.094,.11],[.128,.178],[.104,.241],[.038,.257],[-.006,.214],[.027,.17]]
    // The little eddy curls back under the main plume.
    tip('bulb',x+.116*dx*scale,v+.099*scale,z-.01,.115*scale,.092*scale,.075,cream,0,0,.289*dx)
    tip('bulb',x+.155*dx*scale,v+.12*scale,z,.064*scale,.067*scale,.058,cream)
    for(let i=1;i<coil.length;i++){
      const point=([u,h])=>[x+u*dx*scale,v+h*scale]
      const [u,h]=point(coil[i-1]),[m,n]=point(coil[i])
      const angle=atan2(n-h,m-u)
      tip('bulb',(m+u)/2,(h+n)/2,z,hypot(m-u,n-h)+.069,.083,.094,cream,0,0,angle)
      tip('bulb',(m+u)/2,(h+n)/2,z+.038,hypot(m-u,n-h)+.027,.033,.036,mint,0,0,angle)
    }
  }
  steamRing(tip,-.162,4.46,z,.063,mint,1.171)
  steamRing(tip,.294,4.284,z,.044,cream,1.15)
  for(const s of sides)for(let i=0;i<3;i++){
    const x=s*(.664+i*.219),y=3.744-i*.148,c=i===1?mint:gold
    oval(x,y,z,.149,.096,.104,c,0,0,.358)
    box(x+.051,y+.094,z,.026,.195,.043,c)
    oval(x+.091,y+.173,z,.098,.054,.059,c,0,0,-.465)
  }
}
