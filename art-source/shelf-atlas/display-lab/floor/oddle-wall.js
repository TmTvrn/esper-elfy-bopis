// 008's adoption counter, giant hatching egg and boxes arranged round
// the nursery. The blanket fort stacks its loose stock like the 025 bins.
const ink='#393163',denim='#515a9c',blue='#92cef7',sky='#c9eaff',ivory='#fff3dd'
const rose='#e35789',pink='#ffa9c1',peach='#ffd6c6',honey='#ffc257',lilac='#c2a5f3'
const moss='mendmoss',moon='lustre_wane',half=Math.PI/2

function nursery({put,box,ball,logo,art,label,figure}){
  const plush=(x,y,v,w,h,d,c,a=0)=>put('bead',x,y,v,w,h,d,c,0,0,a)
  const tag=(s,x,y,v,w,h,bg,fg)=>label(s,x,y,v,0,w,h,bg,fg)
  function star(x,y,v,d){
    put('gem',x,y,v,d*.38,d,.081,honey)
    put('gem',x,y,v,d*.33,d*.77,.083,ivory,0,0,half)
  }
  function deck(x,w,y,c){
    box(x,y-.064,.712,w,.128,1.308,c)
    box(x,y-.106,1.371,w,.032,.024,ivory)
  }
  function cartons(x,w,y,h,ids,c){
    deck(x,w+.025,y,c)
    const pitch=w/ids.length
    for(const [i,id] of ids.entries()){
      const u=x+(i+.5-ids.length/2)*pitch
      if(id==='nod'){
        // A working night light like the one in the bedtime window. The
        // neck and loose cork are printed behind the open-front sample.
        box(u,y+h/2,.746,pitch-.019,h,.071,denim)
        box(u,y+h*.5,.794,pitch-.084,h-.069,.037,ink)
        plush(u,y+.26,.829,.433,.369,.023,lilac)
        box(u,y+.413,.827,.097,.146,.03,sky)
        box(u+.032,y+.472,.859,.071,.069,.032,honey,0,0,-.43)
        for(const k of [-1,1]){
          box(u+k*(pitch/2-.028),y+h/2,1.021,.04,h,.557,pink)
          star(u+k*.213,y+.41,.897,.066)
        }
        box(u,y+.053,1.021,pitch-.025,.106,.558,denim)
        box(u,y+h-.035,1.021,pitch-.026,.07,.558,ivory)
        tag('NOD CORKER',u,y+.054,1.308,pitch-.051,.098,ink,ivory)
        logo('oddle',u,y+h-.035,1.31,.221,.066)
        figure('nod_corker',u,y+.108,1.08,.377,-.111)
        continue
      }
      box(u,y+h/2,.997,pitch-.016,h,.578,ivory)
      art('008-0'+id,u,y+h/2,1.296,0,pitch-.052,h-.031)
      if(!(i%2))box(u,y-.052,1.391,.148,.071,.022,honey)
    }
  }
  // Mix little painted eggs with the live samples. A coloured card insert,
  // pillow, and alternating two-tone shells make the eggs read in silhouette.
  function egg(x,y,v,d,c){
    plush(x,y+.541*d,v,d,1.111*d,d,c)
    plush(x,y+.835*d,v,.84*d,.863*d,.84*d,c)
    for(let i=-1;i<=1;i++)ball(x+i*.232*d,y+(.49+.142*Math.cos(i*3))*d,v+(.487-.068*i*i)*d,.164*d,ivory)
  }
  box(0,.091,.701,12.423,.177,1.307,ink)

  // A small observatory with a button-tufted arch and hanging star mobile.
  const mid=.216
  box(mid,2.073,.113,5.256,4.102,.131,denim)
  for(const [v,w,h,c] of [[.147,5.498,4.414,rose],[.209,5.274,4.191,ivory],[.27,4.946,3.873,ink]])
    put('rod',mid,3.927,v,w,.073,h,c,half)
  for(let j=0;j<=16;j++){
    const a=j*Math.PI/16
    ball(mid+2.567*Math.cos(a),3.936+2.038*Math.sin(a),.382,.124,j%2?peach:honey)
  }
  ball(mid,6.144,.289,.283,honey)
  for(const k of [-1,1]){
    box(mid+k*2.532,2.579,.46,.16,2.97,.772,ivory)
    for(const y of [1.247,3.914])put('rod',mid+k*2.532,y,.486,.33,.161,.814,pink)
  }
  logo('oddle',mid,4.86,.913,4.337,1.328)
  star(mid,5.713,.509,.406)
  box(mid,4.013,.549,5.043,.119,.62,peach)
  for(let i=-5;i<=5;i++)plush(mid+i*.454,3.997,.841,.497,.326,.282,i%2?pink:ivory)
  for(const [i,d] of [.345,.562,.225,.487,.319].entries()){
    const x=mid+(i-2)*.886
    box(x,3.917-d/2,.495,.025,d,.034,ivory)
    star(x,3.917-d,.498,.345)
  }
  // Cubbies and changing baskets face the aisle. The middle egg is unopened.
  box(mid,2.229,.233,4.918,1.408,.178,ink)
  for(let i=-1;i<=1;i++){
    const x=mid+1.569*i,c=i?blue:pink
    box(x,2.151,.381,1.514,1.278,.103,c)
    plush(x,2.536,.399,1.504,.975,.092,c)
    for(const j of [-1,1])star(x+j*.521,2.626,.483,.213)
    plush(x,1.863,.847,1.45,.424,1.063,ivory)
    plush(x,1.926,.847,1.419,.264,1.091,i?pink:blue)
    if(i===0)egg(x,1.951,.857,.724,lilac)
    else figure(i<0?moon:moss,x,1.956,.846,.766,i<0?.67:.18)
    tag(i===0?'HUSH…':i<0?'LUSTRE':'MENDMOSS',x,1.844,1.38,.904,.152,ivory,ink)
  }
  deck(mid,5.076,1.777,rose)
  box(mid,1.559,.776,5.081,.177,1.13,ivory)
  tag('CREATURE  NURSERY',mid,1.555,1.37,3.747,.251,ivory,ink)
  cartons(mid,5.095,.242,.538,[7,7,4,4,4,7,7],denim)
  cartons(mid,5.095,.922,.565,[2,2,3,'nod','nod',3,2,2],blue)

  // Left tower. The pale shell splits around Lustre and the little moon
  // it brought along. Points at the outside leave the face unobstructed.
  const left=-4.306
  box(left,1.512,.18,3.726,3.011,.234,rose)
  cartons(left,3.689,.242,.654,[2,2,3,3,2],pink)
  cartons(left,3.689,1.048,.657,[3,3,2,2,3],rose)
  deck(left,3.714,1.852,pink)
  for(let j=-2;j<=2;j++){
    const x=left+j*.735,c=j%2?blue:pink
    box(x,2.275,.595,.717,.84,.094,ivory)
    box(x,2.251,.659,.647,.731,.072,denim)
    egg(x,1.881,1.012,.538,c)
    box(x,1.919,1.307,.711,.129,.081,ivory)
    logo('oddle',x,1.922,1.355,.421,.124)
  }
  deck(left,3.716,2.846,rose)
  tag('THE  FIRST  CRACK',left,2.823,1.388,2.677,.196,ivory,denim)
  plush(left,4.077,.078,2.915,3.374,.084,ivory)
  plush(left,4.099,.112,2.671,3.183,.073,lilac)
  plush(left,4.099,.147,2.391,3.041,.065,ink)
  for(const k of [-1,1]){
    star(left+1.552*k,4.459+.554*k,.369,.451)
    star(left+k*.738,5.068,.481,.254)
    plush(left+1.114*k,3.398,.783,.384,1.309,.692,ivory,-k*.338)
    put('spire',left+1.345*k,4.032,.794,.442,.799,.643,ivory,0,0,-k*.168)
  }
  star(left-.186,5.321,.488,.31)
  plush(left,3.027,.751,2.919,.583,1.23,blue)
  figure(moon,left-.126,3.132,.785,1.628,.67)
  for(let i=-3;i<=3;i++){
    const h=.253+.047*i*i
    put('spire',left+i*.338,3.013+h/2,1.282,.578,h,.251,ivory,0,0,-i*.092)
  }
  plush(left,3.013,1.199,2.44,.297,.342,ivory)

  // Right wing. Two wedge cushions prop up a blanket roof while a pile
  // of soft packs and pocket-sized adoptees spill over the front of the bin.
  const fort=4.549
  box(fort,1.192,.227,3.283,2.321,.29,denim)
  cartons(fort,3.257,.242,.69,[1,1,1,1],blue)
  deck(fort,3.276,1.078,rose)
  for(let j=-1;j<=1;j++){
    const x=fort+j*1.029
    figure(moss,x,1.134,.86,.791,.31-j*.187)
    plush(x,1.131,.856,1.049,.208,.941,pink)
  }
  box(fort,1.207,1.299,3.272,.287,.117,ivory)
  tag('TAKE  ME  HOME',fort,1.207,1.373,1.984,.213,ivory,ink)
  for(const k of [-1,1])box(fort+k*1.601,1.389,.817,.092,.639,1.076,pink)
  deck(fort,3.257,2.058,blue)
  tag('PLUSH  FORTS',fort,1.989,1.384,1.709,.144,ink,ivory)
  for(let i=0;i<3;i++){
    const y=2.191+i*.209,c=[rose,ivory,blue][i]
    plush(fort+(i%2?.072:-.071),y,.715,3.129,.427,1.265,c,i%2?.05:-.041)
    for(const k of [-1,1])ball(fort+1.419*k,y,.961,.162,c)
  }
  box(fort,3.492,.056,2.8,1.648,.046,denim)
  figure(moss,fort,2.784,.755,1.476,.45)
  for(const k of [-1,1]){
    plush(fort+1.178*k,3.397,.749,.53,1.733,1.15,k>0?pink:blue,k*.203)
    plush(fort+.723*k,4.472,.692,2.113,.496,1.173,ivory,-k*.645)
    plush(fort+.723*k,4.649,.692,2.158,.423,1.223,k>0?blue:pink,-k*.645)
    star(fort+.734*k,4.588,1.314,.236)
  }
  ball(fort,5.341,.744,.307,honey)
}

export const oddleWall={name:'Oddle',key:'oddle',ref:8,dept:40,level:2,side:1,z:19.47,width:12.56,build:nursery}
