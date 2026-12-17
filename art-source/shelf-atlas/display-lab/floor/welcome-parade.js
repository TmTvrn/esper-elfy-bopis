// A relief on the blind section of the Loop. From the lot, right leads
// from the ringed planet towards the public entrance (decreasing X).
const ink='#271938',brass='#b46734',gold='#ffbd49',milk='#fff2c2'
const lake='#116679',jade='#20bca8',mint='#8fffe4',coral='#f75c58'
const plum='#50377e',lilac='#b8abff',amber='#ff9736'
const {atan2,cos,sin,PI,hypot}=Math,sides=[-1,1]

export function welcomeParade({box,put,label}){
  const tile=(u,y,d,w,h,t,c,a=0)=>box(17.5-u,y,-d,w,h,t,c,0,0,-a)
  const cut=(u,y,d,w,h,t,c,a=0)=>put('gem',17.5-u,y,-d,w,h,t,c,0,0,-a)
  const disk=(u,y,d,w,h,t,c)=>put('rod',17.5-u,y,-d,w,t,h,c,-PI/2)
  function line(x,y,X,Y,d,w,t,c){
    tile((x+X)/2,(y+Y)/2,d,hypot(X-x,Y-y)+w*.23,w,t,c,atan2(Y-y,X-x))
  }
  function spark(x,y,d,r,c){
    cut(x,y,d,r,r*.34,.1,c)
    cut(x,y,d+.01,r*.34,r*1.34,.12,c)
  }

  // A scalloped rail leaves the comet's frame and ends above the door.
  const rail=u=>6.08+.19*(1-cos((u-2.85)*.68))
  const path=[[.04,7.69],[.29,7.11],[.72,6.62]]
  for(let i=0;i<=18;i++){
    const x=1.21+i*.736
    path.push([x,rail(x)])
  }
  for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1],[X,Y]=path[i]
    line(x,y,X,Y,.639,.251,.28,ink)
    line(x,y,X,Y,.799,.11,.066,gold)
  }
  spark(14.56,rail(14.56),.9,.66,milk)

  function carriage(u,w,c){
    const y=rail(u)
    tile(u,y+.63,.906,w,.6,.527,ink)
    tile(u,y+.65,1.188,w-.14,.437,.124,c)
    for(const s of sides){
      const x=u+s*(w*.5-.42),h=rail(x)+.292
      disk(x,h,1.193,.612,.612,.247,ink)
      disk(x,h,1.339,.445,.445,.102,gold)
      disk(x,h,1.401,.223,.223,.088,brass)
      cut(u+s*.342,y+.685,1.29,.16,.167,.105,milk)
    }
    tile(u,y+.92,1.12,w+.15,.165,.45,gold)
    tile(u,y+.965,1.372,w+.19,.06,.092,milk)
    spark(u,y+.679,1.362,.326,milk)
    return y
  }

  // Pellune's two listening sails hold soundstones in open air.
  {
    const x=2.79,y=carriage(x,2.71,plum)+1.73
    for(const s of sides){
      const a=s<0?.34:-.91,k=s<0?1:.69
      const pt=(u,v)=>[x+s*.31+k*(u*cos(a)-v*sin(a)),y+.46+k*(u*sin(a)+v*cos(a))]
      const loop=[[0,0],[.36,.68],[.36,1.18],[0,1.54],[-.36,1.18],[-.36,.68],[0,0]]
      for(let i=1;i<loop.length;i++)
        line(...pt(...loop[i-1]),...pt(...loop[i]),.85,.22*k,.31,s<0?coral:gold)
      cut(...pt(0,.94),.871,.31*k,.552*k,.36,s<0?mint:coral,a)
      cut(...pt(0,.99),1.058,.135*k,.27*k,.116,milk,a)
      for(let j=0;j<3;j++)cut(x+s*(.999-j*.146),y-.06-.219*j,.955,.696,.355,.384,j?amber:coral,s*(.37-j*.19))
    }
    disk(x,y,.892,1.84,1.77,.472,amber)
    disk(x,y+.07,1.108,1.39,1.45,.269,milk)
    disk(x+.039,y+.085,1.241,1.178,1.205,.233,jade)
    disk(x+.13,y+.088,1.367,.908,.94,.21,ink)
    spark(x+.162,y+.075,1.498,.492,gold)
    disk(x-.084,y+.312,1.527,.173,.173,.134,milk)
  }

  // Three pressure lenses face the breeze under Vellu's rain curl.
  {
    const x=7.15,y=carriage(x,2.77,lake)+1.78
    const curl=[[-.535,.52],[-.667,1.088],[-.487,1.472],[-.05,1.683],[.423,1.597],[.677,1.304],[.599,1.052],[.329,1.106]]
    for(let i=1;i<curl.length;i++){
      const [u,v]=curl[i-1],[U,V]=curl[i]
      line(x+u,y+v,x+U,y+V,.897,.54-i*.056,.46,jade)
      line(x+u,y+v,x+U,y+V,1.137,.092-i*.009,.046,mint)
    }
    for(const [u,v,r] of [[.884,1.733,.255],[1.137,1.362,.172],[.138,1.987,.124]])
      cut(x+u,y+v,.942,r,r*1.53,.274,mint)
    disk(x,y,.929,2.04,1.84,.542,jade)
    disk(x,y-.364,1.166,1.42,.924,.219,mint)
    disk(x+.055,y-.512,1.275,.451,.258,.123,ink)
    disk(x+.055,y-.56,1.333,.282,.118,.068,coral)
    for(const s of [-1,1,0]){
      const u=x+.86*s,v=y+(s?.032:.201),r=s?.68:1.21,d=s?1.193:1.316
      disk(u,v,d,r,r,.188,ink)
      disk(u,v,d+.109,r*.85,r*.85,.071,gold)
      disk(u,v,d+.159,r*.678,r*.678,.081,lake)
      if(s)disk(u,v,d+.231,.205,.31,.108,mint)
      else for(const k of [-1,0,1])disk(u+k*.174,v,d+.224,.136,k?.36:.572,.117,mint)
    }
  }

  function chime(x,y,k,face){
    for(const s of sides){
      for(const [u,v,w,h,a] of [[.513,.636,.586,1.29,.92],[.895,0,.498,1.27,0],[.52,-.556,.62,1.24,-.94]]){
        cut(x+k*u*s,y+k*v,.97,k*w,k*h,.554,plum,s*a)
        cut(x+k*u*s,y+k*v,1.151,k*w*.648,k*h*.766,.329,lilac,s*a)
      }
      cut(x+1.019*k*s,y+.062*k,1.25,.398*k,.693*k,.335,jade)
      if(k>.7)cut(x+1.022*k*s,y-.48*k,1.243,.237,.469,.239,gold)
    }
    cut(x,y+k*1.09,.972,k*.662,k*.811,.54,amber)
    cut(x,y+k*1.13,1.213,k*.373,k*.57,.233,milk)
    cut(x,y+k*1.593,1.041,k*.301,k*.378,.324,mint)
    disk(x,y,1.037,1.464*k,1.196*k,.433,milk)
    disk(x+.041*face,y,1.25,k*1.278,k*1.015,.218,ink)
    for(const s of sides){
      const u=x+(.285*s+.069*face)*k
      disk(u,y+.056*k,1.387,k*.407,k*.548,.132,gold)
      disk(u+.046*k*face,y+.051*k,1.465,k*.227,k*.365,.086,ink)
      disk(u-.019*k,y+.157*k,1.52,k*.122,k*.122,.06,milk)
    }
    cut(x+.078*k*face,y-.252*k,1.432,k*.276,k*.192,.146,milk)
  }
  const y=carriage(11.96,3.929,plum)
  chime(11.223,y+1.831,1,1)
  chime(13.255,y+1.473,.607,-1)
  spark(13.244,y+2.98,1.092,.397,gold)
  for(const x of [5.012,9.416])spark(x,7.646,.835,.518,gold)

  // A short blade above the transfer walk, in the gap between the two
  // ACCESS markers. Nothing overhangs the open window or the footpath.
  tile(7.9,2.47,.539,3.968,.842,.083,gold)
  tile(7.9,2.47,.593,3.877,.763,.045,ink)
  label('ENTRANCE',9.986,2.47,-.625,PI,2.712,.616,ink,milk)
  tile(9.288,2.47,.633,.732,.114,.048,gold)
  for(const s of sides)line(9.623,2.47,9.375,2.47+s*.235,.633,.113,.049,gold)
}
