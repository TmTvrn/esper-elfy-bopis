// The Jewel Stair's eight charms continue around the attic as a midnight
// court. All decoration is wall-mounted or hangs from the two high coves.
export function moonPalace({put,box,ball}){
  const floor=10.8, night='#201637', blue='#30377b', iris='#653894'
  const wine='#741547', ruby='#c92859', rose='#f4638e', lilac='#c195ff'
  const pool='#126c80', aqua='#84f1db', pearl='#fff3d5', gold='#ffc461', brass='#b65c38'
  const {PI,sin,cos}=Math
  const sides=[-1,1]

  // Twelve lancets in a rose window. Build along +X in shallow layers so
  // the gilt leading sits proud of the existing moulding on the west wall.
  const west=-42.4, cy=floor+3.76, cz=41.64
  const coin=(depth,y,z,size,c)=>
    put('rod',west+depth,cy+y,cz+z,size,.012,size,c,0,0,-PI/2)
  const star=(depth,y,z,h)=>{
    put('gem',west+depth,cy+y,cz+z,.019,h,.18*h,pearl)
    put('gem',west+depth+.003,cy+y,cz+z,.019,.18*h,.81*h,gold)
  }
  coin(.023,0,0,5.48,brass)
  coin(.037,0,0,5.31,gold)
  coin(.051,0,0,5.14,night)
  for(let i=0;i<12;i++){
    const a=i*PI/6, dy=cos(a), dz=sin(a)
    const jewel=(d,r,h,w,c)=>put('gem',west+d,cy+r*dy,cz+r*dz,.018,h,w,c,a)
    jewel(.066,1.674,1.563,.834,gold)
    jewel(.081,1.674,1.364,.724,[iris,pool,blue,ruby][i%4])
    jewel(.094,1.815,.708,.349,[lilac,aqua,rose,pearl][i%4])
    const b=a+PI/12
    ball(west+.09,cy+2.24*cos(b),cz+2.24*sin(b),.113,pearl)
  }
  coin(.109,0,0,2.566,gold)
  coin(.122,0,0,2.427,blue)
  coin(.135,0,-.089,1.82,gold)
  coin(.148,.149,.086,1.596,blue)
  star(.162,.15,.255,.75)
  star(.162,.625,-.174,.225)
  star(.162,-.231,.631,.257)
  star(.162,-.279,-.029,.171)
  for(const k of sides){
    const z=cz+3.079*k
    box(west+.051,cy,z,.059,5.93,.103,brass)
    box(west+.087,cy,z,.023,5.95,.037,gold)
    for(const dir of sides)put('gem',west+.094,cy+dir*2.85,z,.079,.589,.313,lilac)
    star(.107,0,z-cz,.748)
    star(.091,2.72,2.5*k,.397)
  }

  // A pair of scalloped silk valances frame the view down the carpet.
  // The chandeliers occupy z 40.24–41.96. Keep the centre open.
  for(const side of sides){
    const z=41.6+side*2.44
    box(-36.28,floor+7.535,z,12.16,.284,.36,night)
    box(-36.28,floor+7.555,z-side*.193,12.16,.056,.044,gold)
    for(let j=0;j<7;j++){
      const x=-41.44+j*1.72
      put('bead',x,floor+7.314,z,1.881,.738,.208,gold)
      put('bead',x,floor+7.34,z,1.867,.688,.256,j%2?wine:iris)
      put('gem',x,floor+7.188,z,.211,.301,.317,j%2?rose:lilac)
      if(j===6)continue
      put('rod',x+.86,floor+7.11,z,.034,.655,.034,gold)
      put('gem',x+.86,floor+6.758,z,.205,.412,.205,j%2?aqua:pearl)
    }
  }
  // Stars and brass ribs occupy the spaces between the light fittings.
  for(const x of [-38.575,-34.125]){
    for(const k of sides)box(x+k*.161,floor+7.658,41.6,.049,.058,4.68,gold)
    for(let j=-2;j<=2;j++)put('gem',x,floor+7.576,41.6+j*.81,.225,.23,.477,j%2?lilac:pearl)
  }

  // Three hanging pennants repeat the charms' faceted gold settings.
  // The first starts beyond the right-hand jewel stair at x -35.6.
  for(const [x,h,silk,stone] of [
    [-34.603,3.17,wine,rose],[-32.938,3.84,blue,aqua],[-31.273,3.17,iris,lilac]
  ]){
    const top=floor+6.16, y=top-h/2
    box(x,y,37.266,1.244,h,.063,gold)
    box(x,y+.023,37.313,1.151,h-.062,.04,silk)
    put('gem',x,top-h,37.275,1.242,1.354,.083,gold)
    put('gem',x,top-h+.042,37.317,1.147,1.277,.051,silk)
    put('rod',x,top,37.341,.086,1.456,.086,brass,0,0,PI/2)
    for(const k of sides)ball(x+k*.721,top,37.341,.145,gold)
    put('gem',x,y,37.379,.873,1.651,.078,gold)
    put('gem',x,y,37.423,.738,1.446,.084,stone)
    put('gem',x,y+.094,37.463,.106,.645,.042,pearl)
    put('gem',x,y+.094,37.466,.459,.109,.041,pearl)
    ball(x,top-h-.652,37.29,.174,gold)
  }
}
