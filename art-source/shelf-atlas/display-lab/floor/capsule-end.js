// The Pocket Pixels capsule machine comes to work in person. The two
// doors swing up to reveal the prizes. Follow their colours in the chute.
export function snapEnd({box,put,figure,art,logo,ball}){
  const plum='#381441',ink='#161137',violet='#8d20be',red='#fa265c'
  const green='#cbf423',blue='#18dddf',purple='#cd62ff',yellow='#ffcf26',milk='#fff7da',pool='#066588'
  const {PI}=Math
  const disk=(x,y,z,d,h,c)=>put('rod',x,y,z,d,h,d,c,PI/2)
  const round=(x,y,z,w,h,d,c)=>put('rod',x,y,z,w,h,d,c)
  const back=(x,y,w,h,c)=>box(x,y,.037,w,h,.044,c)
  back(0,1.064,1.765,2.09,ink)
  back(0,.22,1.78,.429,plum)
  for(const y of [.04,.433]){
    box(0,y,.273,1.786,.077,.496,violet)
    box(0,y+.018,.522,1.786,.019,.011,y>.1?blue:yellow)
  }
  for(const [i,id] of ['060-03','060-02','060-04','060-01','060-03','060-02'].entries()){
    const x=(i-2.5)*.284,z=.49-(i%2)*.028
    box(x,.236,z-.147,.278,.313,.286,pool)
    art(id,x,.235,z,0,.265,.298)
    box(x,.031,.528,.12,.027,.008,milk)
  }
  // Bright rim on the machine's coin dial and a twisting handle.
  const dial=(x,y,z,r)=>{
    disk(x,y,z,r,.038,ink)
    disk(x,y,z+.022,r*.885,.045,yellow)
    disk(x,y,z+.048,r*.69,.033,red)
    box(x,y,z+.069,r*.725,.049,.027,milk,0,0,.58)
  }
  const x=-.349
  // Three thin inlays leave the back of the dispenser clear of the dial.
  for(const [z,d,c] of [[.064,1.038,violet],[.074,.987,blue],[.084,.943,pool]])disk(x,1.156,z,d,.01,c)
  for(let i=0;i<14;i++){
    const a=i*PI/7
    ball(x+Math.sin(a)*.484,1.156+Math.cos(a)*.484,.091,.035,i%2?yellow:milk)
  }
  for(const [y,w,h,c] of [[.578,.885,.214,violet],[.675,.951,.043,red],[.707,.911,.022,yellow]])
    round(x,y,.296,w,h,.409,c)
  for(const side of [-1,1]){
    box(x+side*.258,.581,.452,.197,.085,.061,plum)
    box(x+side*.258,.613,.484,.187,.015,.012,blue)
  }
  dial(x,.59,.445,.208)
  figure('dispensary_kiosk',x,.718,.321,.601,.04)
  // Field of prizes and the two samples. Cheeks of a capsule are a
  // matched pair of flattened shells with a contrasting equator.
  function prize(u,h,z,w,c,base){
    put('bead',u,h+w*.101,z,w*.985,w*.784,w*.985,c)
    put('bead',u,h-w*.114,z,w*.991,w*.749,w*.991,base)
    round(u,h,z,w*1.023,w*.107,w*1.023,milk)
    put('bulb',u-w*.183,h+w*.256,z+w*.367,w*.132,w*.078,w*.094,milk)
  }
  for(const [i,[u,h,d,t]] of [[-.688,1.391,.144,red],[-.487,1.485,.18,green],[-.287,1.467,.194,purple],[-.104,1.37,.186,yellow],[-.186,1.544,.096,red],[-.698,.865,.127,blue]].entries())
    prize(u,h,.244,d,t,i%2?red:pool)
  // The drop tube belongs to the matching cabinets on the right.
  box(.48,1.075,.082,.749,1.212,.041,pool)
  for(const s of [-1,1]){
    box(.473+s*.371,1.072,.243,.047,1.201,.419,violet)
    box(.473+s*.371,1.072,.461,.023,1.216,.022,blue)
  }
  for(const y of [.499,1.081,1.664]){
    box(.478,y,.277,.795,.053,.449,red)
    box(.478,y,.507,.795,.018,.017,yellow)
  }
  for(let j=0;j<2;j++){
    const y=.525+j*.582,side=j?1:-1,center=.47+side*.068,c=j?purple:green
    disk(center,y+.25,.119,.472,.021,j?plum:violet)
    round(center,y+.034,.293,.42,.068,.366,c)
    round(center,y+.066,.293,.388,.02,.329,milk)
    // Enlarged samples match the two shells visitors can win.
    const h=y+.271
    prize(center,h,.288,.395,j?purple:red,j?violet:blue)
    disk(center,h,.491,.23,.023,ink)
    if(j){
      for(let i=0;i<5;i++){
        const a=2*PI*i/5
        put('gem',center+.045*Math.sin(a),h+.045*Math.cos(a),.516,.068,.117,.026,yellow,0,0,-a)
      }
    }else {
      for(const i of [-1,0,1])box(center+.059*i,h,.517,.032,i?.117:.169,.023,i?milk:green,0,0,-.36)
      for(const s of [-1,1])round(center,h+s*.083,.288,.359,.019,.359,yellow)
    }
    prize(.47-side*.246,y+.089,.365,.151,j?yellow:red,j?red:blue)
  }
  box(0,1.894,.16,1.726,.399,.175,plum)
  for(const s of [-1,1]){
    box(s*.829,1.896,.26,.047,.38,.047,violet)
    for(let i=0;i<3;i++)ball(s*.828,1.777+i*.119,.302,.069,[red,yellow,blue][i])
  }
  logo('caps',0,1.902,.397,1.485,.438)
}
