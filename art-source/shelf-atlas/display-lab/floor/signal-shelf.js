// Signal Club. A portable TV and radio faces out from behind Consoles.
// The crew and microphone stand inside the deep opening of the screen.
const pi=Math.PI,night='#191038',grape='#481576',violet='#822ad5',pink='#ff228a'
const mint='#53ffcb',lemon='#ffe724',ice='#daffef',sky='#24deff',teal='#157f94'
const butter='#fff3ac',coral='#ff4945',silver='#9faed4'

export function signalClub({box,ball,put,art,figure,label,logo}){
  const disc=(x,y,z,r,d,c)=>put('rod',x,y,z,2*r,d,2*r,c,pi/2)
  const tag=(s,x,y,z,w,h,c,f)=>label(s,x,y,z,0,w,h,c,f)
  const line=(x,y,u,v,z,w,d,c)=>{
    const dx=u-x,dy=v-y
    box((x+u)/2,(y+v)/2,z,Math.hypot(dx,dy)+w*.49,w,d,c,0,0,Math.atan2(dy,dx))
  }
  // Short straight runs between the radiused corners keep the center
  // hollow for the figures and give the television a thick molded lip.
  function rim(x,y,z,w,h,cut,t,d,c){
    const a=w/2,b=h/2
    for(const s of [-1,1]){
      box(x,y+s*b,z,w-2*cut,t,d,c)
      box(x+s*a,y,z,t,h-2*cut,d,c)
      for(const k of [-1,1]){
        line(x+s*(a-cut),y+k*b,x+s*a,y+k*(b-cut),z,t,d,c)
      }
    }
  }
  box(0,1.359,.024,5.908,2.718,.048,night)
  box(0,.055,.326,5.908,.11,.626,grape)
  box(0,.084,.642,5.902,.023,.019,mint)
  box(-.684,.582,.332,4.54,.081,.612,violet)
  box(-.684,.578,.638,4.531,.027,.018,pink)

  // Console, headphones and controls from scene 058, alongside the
  // Megaview carton from 087 and the sampler and microphones from 003.
  let edge=-2.903
  for(const [i,[id,w,c]] of [
    ['003-03',.479,pink],['003-09',.553,lemon],['058-05',.436,sky],
    ['058-01',.621,violet],['087-01',.636,ice],['058-03',.51,pink],
    ['058-01',.621,violet],['058-05',.436,sky]
  ].entries()){
    const x=edge+w/2,z=.584-.029*(i%3)
    box(x,.324,z-.211,w-.011,.428,.422,c)
    art(id,x,.324,z+.009,0,w-.034,.401)
    edge+=w
  }

  // Carry handle, aerials and the bright yellow enamel crest.
  box(-.042,2.322,.109,3.127,.531,.105,lemon)
  box(-.042,2.567,.173,2.537,.164,.202,grape)
  for(const side of [-1,1]){
    const x=-.044+side*1.191
    box(x,2.285,.172,.161,.599,.201,grape)
    line(x-.089*side,2.018,x+.258*side,2.643,.315,.038,.047,silver)
    ball(x+.258*side,2.643,.319,.103,mint)
  }
  logo('signal',-.041,2.367,.416,2.423,.749)

  // An oversized moving-coil meter above the left speaker. The scale
  // begins in the green band and tips into a few red overload ticks.
  const left=-2.221
  box(left,2.327,.217,1.36,.725,.323,pink)
  box(left,2.33,.383,1.277,.633,.112,night)
  box(left,2.328,.443,1.177,.539,.058,butter)
  for(let i=0;i<17;i++){
    const a=(i-8)*.1094,x=Math.sin(a),y=Math.cos(a),r=i%4?.651:.619
    const c=i>12?coral:i>8?grape:teal
    line(left+r*x,1.798+r*y,left+.718*x,1.798+.718*y,.485,.019,.021,c)
    if(i){
      const b=a-.1094
      line(left+.739*Math.sin(b),1.798+.739*Math.cos(b),left+.739*x,1.798+.739*y,.482,.023,.025,c)
    }
  }
  line(left,2.118,left+.316,2.451,.5,.028,.028,coral)
  disc(left,2.109,.518,.064,.044,night)
  tag('VU',left-.387,2.158,.489,.236,.12,butter,night)
  // The rear coil of the circuit-board toy is almost as deep as the
  // figure is tall. Recess the grille to leave room for the entire coil.
  box(left,1.32,.055,1.406,1.386,.012,grape)
  for(const [r,z,c] of [[.678,.064,pink],[.629,.072,violet],[.566,.08,night],[.515,.088,teal]])
    disc(left,1.321,z,r,.01,c)
  for(let j=-5;j<=5;j++){
    const dy=j*.087
    box(left,1.321+dy,.097,2*Math.sqrt(.25-dy*dy),.052,.011,mint)
  }
  put('rod',left,.805,.35,1.135,.357,.584,night)
  put('rod',left,1.002,.35,1.127,.038,.596,lemon)
  for(let i=0;i<5;i++){
    const x=left+(i-2)*.165,z=.636-.023*(i-2)**2
    box(x,.815,z,.115,.155,.035,[pink,violet,sky,mint,lemon][i])
  }
  figure('tracewalker',left,1.021,.354,.606,.212)

  // A candy-colored test pattern continues into the bottom scan lines.
  // The opening is wide enough for two figures and a ribbed studio mic.
  const screen=-.334
  box(-.007,1.331,.078,3.024,1.408,.056,pink)
  rim(-.007,1.331,.264,2.931,1.321,.115,.102,.392,violet)
  rim(-.007,1.331,.465,2.96,1.335,.11,.042,.042,pink)
  const bars=[ice,lemon,mint,'#81dcff','#dc8cff','#ff7a8c',butter]
  for(const [i,c] of bars.entries()){
    const x=screen+(i-3)*.302
    box(x,1.491,.136,.303,.778,.043,c)
    box(x,1.063,.142,.303,.077,.049,bars[6-i])
  }
  box(screen,.951,.136,2.118,.158,.04,teal)
  for(let i=0;i<4;i++)box(screen,.904+.034*i,.162,2.102,.013,.011,mint)
  rim(screen,1.348,.228,2.137,1.057,.128,.138,.197,night)
  rim(screen,1.348,.335,2.126,1.062,.125,.044,.046,sky)
  rim(screen,1.348,.375,2.205,1.142,.155,.041,.044,mint)
  box(screen,.811,.356,2.146,.142,.526,night)
  box(screen,.877,.367,1.946,.022,.527,mint)
  figure('gigawatt_gail_3d',screen-.543,.889,.381,.881,-.04)
  figure('ion_gremlin_3d',screen+.508,.889,.407,.817,.132)
  const mic=screen-.021
  put('rod',mic,.909,.478,.212,.039,.194,night)
  put('rod',mic,1.081,.478,.033,.308,.033,silver)
  put('bead',mic,1.295,.479,.155,.236,.15,night)
  for(let i=0;i<4;i++)box(mic,1.247+i*.038,.549,.135,.014,.022,ice)
  tag('ON AIR',screen,.786,.635,.598,.123,coral,ice)
  for(const side of [-1,1])ball(screen+side*.369,.784,.62,.053,coral)

  // A scalloped tuning dial, volume dial, speaker slots and preset keys.
  const dial=1.105
  box(dial,1.333,.289,.56,1.209,.357,grape)
  for(const [i,y] of [1.699,1.261].entries()){
    const c=i?mint:lemon
    for(const [r,z,t,col] of [[.209,.466,.072,night],[.169,.514,.067,c],[.135,.567,.064,violet]])
      disc(dial,y,z,r,t,col)
    for(let j=0;j<9;j++){
      const a=(j-4)*.532
      ball(dial+.187*Math.sin(a),y+.187*Math.cos(a),.51,.023,ice)
    }
    box(dial,y,.61,.047,.239,.041,c,0,0,i?.707:-.793)
  }
  for(let i=0;i<3;i++){
    box(dial,.947+i*.044,.486,.399,.023,.043,night)
    box(dial+.148*(i-1),.817,.526,.119,.092,.136,[pink,mint,lemon][i])
  }

  // Three boxed experiments. The circuit paths run back to the same
  // colored sockets on each card so the numbered kits read as a family.
  const kits=[
    ['polewrack','MAGNETS',lemon,.469],
    ['thornwire_3d','CIRCUITS',mint,.493],
    ['broadcast_totem','CAMERA',pink,.479]
  ]
  const rack=2.246
  box(rack,1.416,.093,1.39,2.603,.081,violet)
  for(const [i,[id,name,c,size]] of kits.entries()){
    const y=.116+i*.857,x=rack-.204
    box(rack,y+.41,.144,1.277,.819,.027,grape)
    box(rack,y+.417,.16,1.192,.732,.02,c)
    box(x,y+.39,.174,.738,.576,.018,night)
    disc(x,y+.392,.19,.275,.016,i===2?ice:butter)
    box(rack,y+.079,.391,1.282,.152,.51,grape)
    for(const side of [-1,1])box(rack+.607*side,y+.287,.37,.061,.545,.458,grape)
    figure(id,x,y+.155,.428,size)
    const p=rack+.401
    for(let j=0;j<3;j++){
      const h=y+.232+j*.128
      line(p-.237,h,p,h,.265,.018,.02,grape)
      disc(p,h,.285,.056,.06,grape)
      ball(p,h,.32,.057,[mint,pink,lemon][j])
    }
    tag('0'+(i+1),p,y+.628,.264,.245,.166,c,night)
    tag(name,rack,y+.08,.652,.958,.139,grape,ice)
    logo('signal',x,y+.73,.31,.647,.186)
    box(rack,y+.833,.331,1.361,.039,.571,pink)
  }
}
