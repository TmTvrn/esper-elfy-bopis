// Bubbleform, study 035. The front and back both carry the full set.
// All highlights use the hall's existing batches, including the bubble rims.
const pi=Math.PI, half=pi/2, {sin,cos}=Math
const cx=-24.04, cz=20.15
const ink='#194075', ocean='#1779ab', tide='#32c3e2', ice='#8efff4', shell='#fff8f0'
const rose='#ff64b5', peach='#ffad80', gold='#ffdc5f', violet='#ae91f7', lavender='#ecbcff'
const rainbow=[rose,lavender,violet,tide,ice,gold,peach]

// The Suds Organ is a squeeze toy. Brill's ring of pink lenses (52)
// sits below five flared pipes, one for each of Lather's pearls (727).
// The little boxed organ is dry. The big model shows all five notes.
export function sudsOrgan(put,x,y,z,size,turn=0,playing=false){
  const c=cos(turn),s=sin(turn)
  function piece(type,u,v,t,w,h,d,color,rx=0,rz=0){
    put(type,x+size*(u*c+t*s),y+size*v,z+size*(t*c-u*s),
      size*w,size*h,size*d,color,rx,turn,rz)
  }
  const pearl=(u,v,t,d,color)=>piece('bulb',u,v,t,d,d,d,color)
  // Ribbed concertina base, a scalloped ruff and five glass sensors.
  piece('rod',0,.073,0,.36,.146,.36,ink)
  for(let j=0;j<3;j++)piece('rod',0,.019+.052*j,0,.439-.029*j,.038,.394,j?lavender:gold)
  piece('bead',0,.239,0,.56,.302,.45,tide)
  for(let i=-2;i<=2;i++){
    const a=i*.47,u=.275*sin(a),t=.222*cos(a)
    pearl(u,.23,t,.124,rose)
    pearl(u,.225,t+.05,.052,'#4f2068')
    pearl(u-.023,.253,t+.042,.031,shell)
    piece('gem',.111*i,.341,.076,.146,.146,.26,shell,0,-i*.19)
  }
  const notes=[ice,rose,gold,lavender,tide]
  for(let i=-2;i<=2;i++){
    const a=.496*i,u=sin(a),v=cos(a),tone=notes[i+2]
    const pipe=(r,h,w,tint,depth=0,pitch=0)=>
      piece('rod',.038*i+r*u,.355+r*v,depth,w,h,w,tint,pitch,-a)
    pipe(.134,.317,.076,tone)
    pipe(.207,.039,.092,gold)
    // Each bell tips forward to reveal a dark throat, even at cart height.
    pipe(.294,.112,.135,tone,.008,.543)
    pipe(.333,.049,.183,shell,.034,.82)
    pipe(.35,.016,.128,ink,.053,.82)
    if(!playing)continue
    const r=.525-.017*i*i,X=.038*i+r*u,Y=.355+r*v,d=.231-.019*i*i
    pearl(X,Y,.075,d,tone)
    pearl(X+.036*d,Y-.072*d,.075+.122*d,.794*d,i%2?lavender:ice)
    pearl(X-.129*d,Y+.233*d,.075+.378*d,.202*d,shell)
  }
}

export function addBubbles({box,ball,label,put,solid,art,logo,figure}) {
  const disk=(x,y,z,r,h,c)=>put('rod',x,y,z,r,h,r,c)
  const frame=(x,y,z,w,h,d,c)=>box(cx+x,y,cz+z,w,h,d,c)
  solid('Bubbleform',cx-1.77,cx+1.77,cz-1.71,cz+1.71,0,1.71)
  for(const s of [-1,1])solid('Wand bin',cx-1.055,cx+1.055,cz+s*1.62-.407,cz+s*1.62+.407,0,2.3)

  // A tier of opal shelves and two rounded wand bars at the ends.
  frame(0,.131,0,3.505,.252,3.377,ink)
  frame(0,.169,0,3.527,.051,3.393,ice)
  frame(0,.93,0,2.565,1.42,3.289,ocean)
  for(const y of [.278,.946,1.614]){
    frame(0,y-.055,0,3.511,.11,3.389,shell)
    frame(0,y-.079,0,3.526,.032,3.399,lavender)
  }
  for(const sign of [-1,1]){
    const ry=sign*half
    for(const end of [-1,1])frame(sign*1.509,.889,end*1.648,.471,1.304,.069,lavender)
    const stock=(id,z,y,w,h)=>{
      frame(sign*1.496,y+h/2,z,.302,h,w,id%2?lavender:shell)
      art?.('035-0'+id,cx+sign*1.653,y+h/2,cz+sign*z,ry,w,h)
    }
    // The tallest kit gets a slimmer box so its lid clears the shelf lip.
    for(let j=0;j<8;j++)stock([1,1,2,2,5,5,6,6][j],(j-3.5)*.384,.279,j>5?.279:.364,.574)
    for(let j=0;j<6;j++)stock([3,3,4,4,7,8][j],(j-2.5)*.506,.947,j<4?.479:.393,.559)

    const z=cz+sign*1.627
    for(const [y,d,h,c] of [[.157,.766,.297,ink],[.777,.751,1.12,shell],[1.335,.796,.119,tide],[1.413,.776,.049,ice]]){
      box(cx,y,z,1.37,h,d,c)
      for(const s of [-1,1])disk(cx+s*.654,y,z,d,h,c)
    }
    label('LOOP WANDS',cx,.773,z+sign*.381,sign>0?0:pi,1.205,.283,shell,ink)
    for(let k=-2;k<=2;k++) {
      const x=cx+k*.304, col=rainbow[k+2], h=.678+.216*cos(k*1.91+1), tilt=k*.137
      put('rod',x,1.373+h/2,z,.065,h,.065,col,0,0,-tilt)
      const u=x+(h/2+.143)*sin(tilt),v=1.348+h+.143*cos(tilt)
      // A hollow ring stays readable against the wall of boxed kits.
      for(let j=0;j<12;j++) {
        const a=j*pi/6
        box(u+.138*cos(a),v+.138*sin(a),z,.079,.037,.041,col,0,0,a+half)
      }
    }
  }

  // Model a pearl finish with off-center colored shells and two specular
  // glints. Opposite faces share a single core and stay legible from behind.
  function bubble(x,y,z,d,i) {
    x+=cx;z+=cz
    ball(x,y,z,d,rainbow[(i+1)%7])
    for(const s of [-1,1]){
      put('bulb',x+s*.088*d,y-.017*d,z,.844*d,.935*d,.931*d,rainbow[(i+3)%7])
      put('bead',x+s*.203*d,y+.033*d,z,.639*d,.856*d,.856*d,i%2?'#badeff':'#e3c9ff')
      ball(x+s*.468*d,y+.233*d,z+.12*d,.153*d,shell)
      ball(x+s*.426*d,y+.128*d,z+.25*d,.059*d,shell)
    }
  }
  for(const [y,d,h,c] of [[1.698,2.336,.162,lavender],[1.868,2.16,.22,tide],[1.997,2.239,.064,ice],
    [3.17,2.16,.077,shell],[3.234,2.24,.084,lavender]]) disk(cx,y,cz,d,h,c)
  for(let i=0;i<8;i++){
    const a=pi*(i+.5)/4,x=cx+1.004*cos(a),z=cz+1.004*sin(a)
    disk(x,2.574,z,.033,1.18,i%2?lavender:ice)
    ball(x,3.091,z,.095,shell)
  }
  for(let j=0;j<10;j++){
    const a=2.4*j,r=.278+.41*(j%3)/2
    bubble(r*cos(a),2.232+j*.079,r*sin(a),.243+(j%5)*.063,j)
  }

  // The two sample wands hold little pools of soap film. Dark centres
  // keep Brill's own tiny gold loop clear of the pearls behind the toys.
  function wand(offset,y,d,feet,trim,film,sample){
    const z=cz+offset,x=cx+1.453,stem=cx+1.178
    const collar=y-d*.45
    disk(stem,1.663,z,.323,.098,ink)
    disk(stem,1.723,z,.29,.028,trim)
    disk(stem,(1.734+collar)/2,z,.12,collar-1.734,trim)
    for(const h of [1.782,collar-.093])disk(stem,h,z,.149,.043,gold)
    put('bead',stem,y,z,.094,d,d,trim)
    put('bead',stem+.016,y+.014*d,z,.097,.922*d,.922*d,ice)
    put('bead',stem+.034,y+.016*d,z,.099,.851*d,.851*d,film)
    // Twin glints on the wet rim and a clip for the feet at the bottom.
    put('bead',stem+.063,y+.34*d,z+.276*d,.047,.087*d,.216*d,shell,.676)
    ball(stem+.061,y+.223*d,z+.374*d,.065*d,shell)
    put('rod',x-.045,feet-.051,z,.491,.081,.558*d,trim)
    put('rod',x-.045,feet-.011,z,.493,.022,.521*d,shell)
    sample(x,feet,z)
  }
  wand(.617,2.509,1.071,2.123,rose,ink,
    (x,y,z)=>figure('bubble_wisp',x,y,z,.727,half+.079,'bubbles'))
  wand(-.687,2.499,.964,2.076,gold,'#523777',
    (x,y,z)=>sudsOrgan(put,x,y,z,.638,half,true))

  // Three beads just off the tip of Brill's ring.
  for(const [y,z,d,i] of [[2.887,.978,.099,3],[2.977,1.058,.14,6],[3.094,1.176,.174,0]])
    bubble(1.371,y,z,d,i)
  for(const s of [-1,1]){
    bubble(0,3.548,s*1.316,.722,s+2)
    bubble(.063*s,4.125,s*1.041,.609,s+3)
    bubble(-.019*s,4.374,s*.467,.634,s+5)
    bubble(-.168*s,3.958,s*1.521,.288,s+1)
    bubble(.253*s,2.941,s*1.341,.425,s+2)
  }
  bubble(0,4.47,0,.517,1)
  // Rounded sign sandwich, with a pastel rim, thin white piping and
  // deep blue lettering on both faces.
  for(const [d,h,w,c] of [[1.11,1.392,2.88,rose],[1.188,1.315,2.797,ice],[1.241,1.244,2.741,shell]]){
    put('bead',cx,3.761,cz,d,h,w,c)
  }
  for(const s of [-1,1]){
    frame(s*.518,3.72,0,.234,.478,2.214,shell)
    logo('bubbles',cx+s*.666,3.847,cz,s*half,2.331,.711)
    label('DREAM  IN  BUBBLES',cx+s*.638,3.446,cz,s*half,1.504,.126,shell,ocean)
    label('REAL BUBBLES',cx+s*1.087,1.859,cz,s*half,.939,.148,tide,ink)
  }
}
