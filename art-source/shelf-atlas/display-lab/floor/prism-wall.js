// Scene 038. A giant kaleidoscope projects the same six-fold pattern
// carried by the little cardboard viewers. The spectrum opens like a fan.
const ink='#181939',violet='#402872',plum='#641762',glass='#a2fffb',paper='#fff3d9'
const colors=['#ff3665','#ff8c26','#ffe641','#50ef9e','#31d7fe','#9d68ff','#ff7ad7']
const {sin,cos,PI}=Math
function gallery({put,box,art,logo,figure,ball,rotor,label}){
  const disk=(x,y,v,r,t,c)=>put('rod',x,y,v,r,t,r,c,PI/2)
  const cylinder=(x,y,v,d,h,c)=>put('rod',x,y,v,d,h,d,c)
  function deck(x,y,w,c){
    box(x,y-.069,.782,w,.138,1.481,ink)
    box(x,y-.036,1.531,w,.037,.023,c)
  }
  function kits(x,y,w,h,list){
    const step=w/list.length
    list.forEach((id,i)=>{
      const u=x+(i+.5-list.length/2)*step,v=1.476-i%2*.057
      box(u,y+h/2,v-.229,step-.023,h,.45,paper)
      art('038-0'+id,u,y+h/2,v,0,step-.039,h-.012)
      box(u,y-.091,1.539,.114,.037,.018,colors[i%7])
    })
  }
  box(0,2.115,.119,5.917,4.229,.155,violet)
  for(let i=0;i<7;i++){
    const x=-2.518+i*.839
    box(x,2.422,.208,.808,3.557,.033,i%2?ink:plum)
    box(x,4.06,.262,.763,.209,.061,colors[i])
  }
  // Overlapping jewel facets catch thin strips of coloured light.
  for(const k of [-1,1]){
    for(let j=0;j<6;j++){
      const x=(2.198+(j%2)*.504)*k,y=2.007+j*.425
      put('gem',x,y,.425,.502,.923,.249,colors[(3*j+(k>0?2:0))%7])
      put('gem',x,y,.559,.055,.528,.032,paper)
    }
  }
  deck(0,.199,5.921,glass)
  kits(0,.207,5.861,.582,[1,1,2,2,3,3,7,7,9,9,4,4])
  deck(0,.937,5.921,colors[6])
  kits(-2.084,.942,1.67,.579,[5,6,6,5])
  kits(2.084,.942,1.67,.579,[8,8,8])
  for(let j=-2;j<=2;j++){
    const x=j*.481
    box(x,1.228,.875,.467,.57,.163,colors[j+2])
    box(x,1.23,.971,.398,.469,.043,ink)
    cylinder(x,.981,1.196,.399,.079,paper)
    figure(j%2?'prism_titan':'gem_grinner',x,1.021,1.225,.396,-j*.093)
    box(x,1.001,1.458,.469,.11,.045,colors[j+2])
  }
  deck(0,1.686,5.921,glass)
  label('LIGHT THEATER',-1.474,1.588,1.557,0,1.845,.155,ink,glass)
  label('COLOUR CREW',1.432,1.588,1.557,0,1.726,.155,ink,paper)
  const u=-1.512,h=2.839
  for(let k=0;k<13;k++){
    const a=PI*(k-6)/18,r=1.259
    box(u+r*sin(a),h+r*cos(a),.393,.097,.605,.075,colors[k%7],0,0,-a)
  }
  // A real revolving lens in a squat fixed telescope mount.
  for(const k of [-1,1])box(u+.382*k,2.12,.917,.146,.944,.386,ink,0,0,k*.389)
  for(const [d,v,t,c] of [[1.98,.77,.67,ink],[2.062,1.108,.126,glass],[1.96,1.192,.116,violet],[1.802,1.26,.045,ink]]){
    disk(u,h,v,d,t,c)
  }
  rotor('lens',u,h,1.321,.855,.354)
  for(let j=0;j<18;j++){
    const a=PI*j/9
    ball(u+.939*cos(a),h+.939*sin(a),1.256,.079,colors[j%7])
  }
  for(const k of [-1,1]){
    const x=k<0?-2.654:-.387
    for(let j=0;j<3;j++){
      const z=.517+j*.346
      cylinder(x,1.942+.073*j,z,.255,.506+.146*j,colors[j+2])
      cylinder(x,2.187+.146*j,z,.267,.072,paper)
      cylinder(x,2.241+.146*j,z,.136,.045,ink)
    }
  }
  // Two jewel podiums at different heights, with a fan of coloured bars.
  for(let i=0;i<7;i++){
    const a=(3-i)*.247
    box(1.118-1.029*sin(a),2.637+1.029*cos(a),.331,.166,1.494,.068,colors[i],0,0,a)
  }
  for(const [x,d,y] of [[.731,1.576,1.91],[2.211,1.099,2.337]]){
    // Stop the pedestal inside the colored band, below the ivory surface.
    cylinder(x,(1.69+y-.114)/2,.848,d*.915,y-1.69-.114,violet)
    cylinder(x,y-.039,.848,d,.078,paper)
    cylinder(x,y-.128,.848,d*.985,.079,x<1?colors[4]:colors[6])
  }
  figure('prism_titan',.739,1.91,.91,1.635,.11)
  figure('gem_grinner',2.189,2.337,.889,1.074,-.282)
  logo('prism',.159,4.084,1.384,4.108,1.324)
}
export const prismWall={name:'Prism Play',key:'prism',ref:38,dept:34,level:1,side:1,z:3.57,width:5.885,build:gallery}
