// The pet aisle from scene 060. The handheld becomes a life-size charging
// dock. Its screen opens onto a sunset city, with shallow steps in relief.
const pi=Math.PI, half=pi/2
const midnight='#160e3a', indigo='#322363', purple='#6727a8', lilac='#ad82fc'
const rose='#ff419e', melon='#ff8388', ice='#8afaff', cyan='#16c7ef', blue='#1155bc'
const cream='#fff1c7', sun='#ffc451', violet='#9f4bd5'

function pets({put,box,ball,art,label,figure,logo}){
  const disc=(x,y,z,d,t,c)=>put('rod',x,y,z,d,t,d,c,half)
  const spark=(x,y,z,d,c)=>{
    put('gem',x,y,z,d*.255,d,.041,c)
    put('gem',x,y,z,d*.796,d*.221,.045,c)
    ball(x,y,z+.023,d*.155,cream)
  }
  const trim=(x,y,z,w,h,c)=>box(x,y,z/2+.017,w,h,z-.034,c)
  const tag=(s,x,y,z,w,h,c=midnight,f=ice)=>label(s,x,y,z,0,w,h,c,f)
  const print=(n,...a)=>art('060-'+String(n).padStart(2,'0'),...a)
  const stripe=[rose,'#ff8413',sun]
  function rail(x,y,z,w){
    trim(x,y-.049,z,w,.098,indigo)
    box(x,y-.026,z+.014,w,.029,.021,ice)
  }
  function cartons(x,y,z,w,h,ids){
    const step=(w-.049)/ids.length
    rail(x,y,z+.049,w)
    for(const [i,id] of ids.entries()){
      const u=x+step*(i+.5-ids.length*.5)
      box(u,y+.5*h,z-.167,step-.019,h,.331,i%2?purple:blue)
      print(id,u,y+.5*h,z+.004,0,step-.039,h-.024)
      if(i%2===0)box(u,y-.05,z+.078,.141,.063,.017,cream)
    }
  }

  // The die-cut logo's speed stripes pick up again across the cabinet.
  box(0,2.231,.11,7.394,4.461,.154,midnight)
  trim(0,.076,1.519,7.393,.152,indigo)
  box(0,.092,1.534,7.379,.036,.022,rose)
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      box(s*2.483,3.964+j*.123,.253,2.256,.094,.107,stripe[j],0,0,.112)
    }
    box(3.639*s,1.929,.529,.094,3.795,.98,blue)
    box(3.639*s,1.941,1.041,.031,3.704,.025,cyan)
  }
  box(.438,3.971,.509,3.873,1.11,.599,indigo)
  logo('bit',.438,4.048,1.382,4.037,1.293)

  // The screen is a real recess. Each of the three neon bands has a
  // smaller opening set further back. Reflections continue down the sides.
  const portal=.439
  function gate(w,top,z,t,c){
    const cut=.28
    box(portal,top,z,w-2*cut,t,.089,c)
    for(const s of [-1,1]){
      const x=portal+s*w/2
      box(x,(top-cut+.128)/2,z,t,top-cut-.128,.089,c)
      box(x-s*cut/2,top-cut/2,z,cut*Math.SQRT2+.029,t,.089,c,0,0,-s*pi/4)
    }
  }
  for(const [w,h,z,t,c] of [[3.224,3.618,1.183,.147,blue],[3.227,3.62,1.242,.044,ice],
    [3.033,3.523,.933,.102,violet],[3.033,3.523,.995,.036,rose],[2.889,3.451,.812,.046,lilac]]){
    gate(w,h,z,t,c)
  }
  for(const s of [-1,1]){
    box(portal+s*1.563,1.796,.685,.127,3.3,.976,purple)
    for(let i=0;i<6;i++)ball(portal+s*1.614,.347+i*.561,1.297,.051,cream)
  }

  // Stripes of dusk and a striped, setting sun. The skyline sits between
  // the disc and a trail of foreshortened luminous stepping stones.
  const sky=['#29206b','#4936a5','#7a3fc1','#b550cc','#eb65b8','#ff81b1','#ff94a1']
  for(let i=0;i<sky.length;i++)box(portal,3.34-i*.245,.239,3.037,.249,.078,sky[i])
  disc(.653,2.389,.322,1.634,.066,melon)
  disc(.653,2.389,.378,1.483,.067,sun)
  for(let j=0;j<6;j++){
    const dy=.136*j
    box(.653,2.493-dy,.422,2*Math.sqrt(.55-(.104-dy)**2),.012+.012*j,.013,j<3?melon:rose)
  }
  for(let i=0;i<15;i++){
    const x=-.938+.195*i,h=.25+.32*Math.sin(i*8)**2+.421*Math.abs(i-7)/7
    box(x,1.69+h/2,.481,.199,h,.083,i%3?indigo:midnight)
    if(i%3===0)box(x,1.69+h+.102,.481,.028,.232,.047,indigo)
    for(let j=0;j<3;j++){
      const y=1.69+h-.082-j*.086
      box(x+(j%2 ? .033 : -.033),y,.531,.046,.032,.014,(i+j)%2?ice:rose)
    }
  }
  for(const [x,y,d] of [[-.648,2.938,.234],[-.286,3.133,.129],[1.438,2.958,.25],[1.704,2.715,.099],[1.144,3.204,.117]]){
    spark(x,y,.65,d,cream)
  }
  box(portal,.915,.337,3.015,1.615,.25,purple)
  for(let j=0;j<11;j++){
    const f=j/10,x=-.574+.903*f+.127*Math.sin(f*8),y=.28+1.453*f,z=1.486-.869*f
    const w=.833-.619*f
    box(x,y-.058,z,w,.167,.192,j%2?lilac:violet)
    box(x,y+.026,z+.009,w,.02,.204,j%2?cream:ice)
    box(x,y-.021,z+.1,w,.039,.018,rose)
  }
  spark(-.592,1.516,.968,.242,ice)
  spark(-.287,1.986,.773,.119,cream)
  // A second creature is stepping out of the display onto a clear ledge.
  for(const [y,d,h,c] of [[.316,1.463,.361,blue],[.515,1.512,.046,ice],[.567,1.474,.06,purple]]){
    put('rod',1.092,y,.832,d,h,d,c)
  }
  figure('twitchbit',1.097,.598,.992,1.363,-.089)
  tag('VIRTUAL PETS',1.102,.316,1.573,1.071,.193,blue,cream)

  // The left half is a scaled-up pocket device. Its side buttons and
  // directional keys frame the large Neon Box charging on the plinth.
  const dock=-2.403
  cartons(dock,.179,1.368,2.349,.483,[3,3,4,4,3,3])
  cartons(dock,.785,1.344,2.349,.345,[7,7,7,7])
  trim(dock,1.291,1.492,2.353,.26,blue)
  tag('CHARGING STATION',dock,1.297,1.507,2.226,.194,blue,cream)
  for(const [w,h,z,c] of [[2.271,2.271,.366,violet],[2.138,2.151,.437,ice],[2.018,2.053,.514,blue],[1.862,1.888,.602,midnight]]){
    box(dock,2.58,z,w,h,.121,c)
  }
  for(const s of [-1,1]){
    box(dock+s*1.069,2.561,.484,.171,1.956,.288,lilac)
    disc(dock+s*.878,3.538,.53,.472,.157,ice)
    disc(dock+s*.878,3.538,.627,.335,.091,rose)
  }
  for(let i=0;i<3;i++)disc(dock+(i-1)*.477,1.603,1.348,.257,.103,stripe[i])
  box(dock,1.592,.847,2.088,.342,.869,blue)
  trim(dock,1.798,1.443,2.107,.082,indigo)
  box(dock,1.822,1.455,2.107,.026,.02,rose)
  figure('neon_box',dock,1.84,1.112,1.521,.116)
  for(let i=0;i<3;i++)box(dock-.639+i*.107,3.397,.689,.074,.088,.041,ice)

  // Open-front cartons on the right show the actual toy against its
  // smaller printed portrait. Tiny keychain versions sit on separate feet.
  const rack=2.858
  cartons(rack,.175,1.327,1.436,.548,[2,3,4])
  cartons(rack,.851,1.295,1.436,.547,[10,6,2])
  for(let j=0;j<3;j++){
    const y=1.545+j*.669
    rail(rack,y,1.341,1.445)
    for(const side of [-1,1]){
      const x=rack+.347*side,on=side===(j%2?1:-1),c=on?blue:purple
      box(x,y+.292,.605,.669,.584,.137,c)
      print(on?5:j===1?6:1,x,y+.293,.684,0,.527,.529)
      for(const k of [-1,1])box(x+k*.306,y+.165,.979,.051,.329,.629,c)
      box(x,y+.036,1.269,.671,.072,.067,c)
      put('rod',x,y+.025,.983,.422,.049,.413,midnight)
      figure(on?'neon_box':'twitchbit',x,y+.05,1.016,.452,-side*.111)
    }
  }
  trim(rack,3.603,1.354,1.449,.184,blue)
  tag('POCKET PALS',rack,3.603,1.366,1.393,.165,blue,cream)
  // Pixel heart emerging from the speed stripes.
  const icon=['0110110','1111111','1111111','0111110','0011100','0001000']
  for(const [j,line] of icon.entries())for(const run of line.matchAll(/1+/g)){
    box(rack+.109*(run.index+run[0].length/2-3.5),4.392-j*.109,1.067,run[0].length*.109,.109,.18,j<3?rose:purple)
  }
  box(rack-.202,4.292,1.167,.114,.087,.023,cream)
}
export const bitWall={name:'Bit Parade',key:'bit',ref:60,dept:33,level:1,side:-1,z:4.32,width:7.42,build:pets}
