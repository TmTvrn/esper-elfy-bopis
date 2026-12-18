import {chimepuff,steamRing} from './chimepuff.js'
// Lily pond under the flying cars. The automatic pocket doors are in privacy.js.
export const guestStop={name:'Family Restroom',x:15.25,z:7.6,yaw:0,pitch:.176}

export function guest(api){
  const ink='#271a4c', violet='#67369f', iris='#aa7be5', pearl='#fff2cf'
  const pool='#126675', jade='#36c8ad', foam='#aaf5dd', gold='#ffc34e', pink='#ff739c'
  const mid=guestStop.x
  const box=(x,...p)=>api.box(mid+x,...p)
  const oval=(x,...p)=>api.put('bead',mid+x,...p)
  const rod=(x,...p)=>api.put('rod',mid+x,...p)
  const sign=(text,x,y,z,w,h,bg=ink,fg=pearl,a=0)=>api.label(text,mid+x,y,z,a,w,h,bg,fg)
  const block=(x,z,w,d,h,c)=>{
    box(x,h/2,z,w,h,d,c)
    api.solid(guestStop.name,mid+x-w/2,mid+x+w/2,z-d/2,z+d/2,0,h)
  }
  const sides=[-1,1]
  block(0,.29,3.8,.18,2.96,pool)
  box(0,2.96,2.33,3.8,.14,4.24,violet)
  box(0,2.6,4.23,3.8,.62,.38,ink)
  api.solid(guestStop.name,mid-1.9,mid+1.9,.21,4.45,2.29,3.45)
  box(0,.008,2.31,3.6,.016,4.04,pool)
  for(let i=-4;i<=4;i++)for(let j=0;j<10;j++)
    box(i*.397,.017,.56+j*.396,.385,.006,.384,(i+j)%2?foam:'#80d8ce')

  for(const s of sides){
    block(1.815*s,2.23,.17,3.7,2.9,violet)
    block(1.4*s,4.26,1,.36,2.3,pool)
    box(1.72*s,1.48,2.22,.035,2.83,3.7,foam)
    sign('FAMILY RESTROOM',s*1.905,2.16,2.35,3.06,.41,ink,pearl,s*Math.PI/2)
    for(const y of [.2,1.88,2.44,2.8])box(1.9*s,y,2.23,.025,.045,3.68,gold)
    // Brass portal with a pair of flowering reeds on either side.
    box(s*.945,1.15,4.45,.09,2.3,.06,gold)
    for(const u of [1.18,1.59]){
      const x=s*u,y=u===1.18?1.24:1.68
      rod(x,y/2,4.455,.038,y,.038,jade)
      for(const k of sides){
        oval(x+k*.082,y*.48,4.46,.145,.54,.07,jade,0,0,-k*.55)
        oval(x+k*.081,y,4.46,.145,.34,.08,pink,0,0,-k*.65)
      }
      oval(x,y+.05,4.46,.16,.32,.08,pearl)
      oval(x,y-.065,4.49,.27,.092,.065,gold)
    }
    for(let i=0;i<4;i++)oval(s*(1.2+i*.14),2.08-i*.08,4.46,.085,.085,.06,foam)
  }
  box(0,2.55,4.43,3.8,.48,.06,violet)
  sign('FAMILY RESTROOM',0,2.57,4.466,3.5,.4,violet,pearl)
  box(0,2.313,4.45,3.8,.036,.045,gold)
  // The three nursery spouts share the Chimepuff's fluted crown. The
  // young ones float on a ring of rising steam, each trying one note.
  for(let i=-4;i<=4;i++)oval(i*.403,2.877,4.28,.59,.21,.44,i%2?jade:pool)
  for(const i of [-1,0,1]){
    const x=mid+i*1.13, w=i?.348:.45, y=i?2.969:2.942
    chimepuff(api.put,x,y,4.288,w)
    if(i)steamRing(api.put,x,y+.045,4.293,.197,i<0?pink:gold,.195)
    for(let j=0;j<3;j++){
      const r=.058-j*.011
      api.put('bead',x+(j%2?.498:.671)*w,y+w*(.835+.164*j),4.417,r,r,r,foam)
    }
  }

  // Tiny steam chords climb the wall toward a clock behind the washstand.
  for(let j=0;j<5;j++){
    const x=-1.36+j*.255,y=1.28+.55*Math.sin(.59*j)
    for(let k=0;k<3;k++){
      const h=[.095,.183,.127][(j+k)%3]
      rod(x+(k-1)*.052,y,.411,.031,h,.032,j%2?gold:foam,0,0,-.172*(k-1))
      oval(x+(k-1)*.064,y+.5*h+.048,.415,.04,.04,.03,pearl)
    }
  }
  for(const [r,c,z] of [[.32,gold,.411],[.29,jade,.426],[.23,pool,.448]]){
    oval(-.79,2.363,z,r*2,r*2,.061,c)
  }
  box(-.79,2.45,.483,.033,.165,.018,pearl)
  box(-.718,2.323,.491,.185,.035,.019,pearl,0,0,-.51)
  oval(-.79,2.363,.509,.074,.074,.021,pink)
  for(const s of sides){
    box(1.62,.36,1.54+s*.78,.104,.712,.103,violet)
    box(1.361,.687,1.54+s*.78,.62,.073,.092,gold)
  }

  // Low washstand and porthole mirror. Clear floor between the WC and sink.
  box(.49,.075,.664,.78,.15,.568,ink)
  box(.49,.45,.5,.66,.61,.21,violet)
  oval(.49,.751,.674,.78,.23,.55,pearl)
  oval(.49,.818,.684,.598,.127,.38,jade)
  rod(.49,.933,.485,.056,.31,.056,gold)
  box(.49,1.074,.565,.059,.053,.2,gold)
  oval(.49,1.62,.394,.96,1.04,.12,gold)
  oval(.49,1.62,.421,.87,.95,.13,'#9edef4')
  block(-1.22,.505,.53,.25,.95,pearl)
  box(-1.22,.802,.651,.16,.066,.05,gold)
  oval(-1.22,.24,.899,.348,.47,.492,pearl)
  oval(-1.22,.39,.945,.478,.195,.646,pearl)
  oval(-1.22,.466,.979,.331,.078,.474,pool)
  for(const s of sides)rod(-1.22+s*.354,.745,.894,.047,.99,.047,gold,Math.PI/2)
  // Full-length padded changing bed and towel rolls.
  box(1.347,.772,1.568,.71,.13,2.02,violet)
  box(1.347,.866,1.568,.676,.076,1.96,pearl)
  for(const s of sides)box(1.347,.936,1.568+s*.945,.679,.134,.083,iris)
  for(let i=0;i<3;i++)rod(1.55,.99,.84+i*.177,.165,.26,.165,i===1?pink:foam,0,0,Math.PI/2)
  sign('CHANGING',1.69,1.54,1.65,1.46,.246,ink,pearl,-Math.PI/2)
  api.solid(guestStop.name,mid-1.73,mid-.84,.38,1.4,0,.98)
  api.solid(guestStop.name,mid+.1,mid+.88,.38,.95,0,1.11)
  api.solid(guestStop.name,mid+.99,mid+1.73,.55,2.59,0,1.1)
}
