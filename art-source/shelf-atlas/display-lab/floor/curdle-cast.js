// Curdle, Gallery 742. A little hoop-bound dairy barrel, balanced
// on four wooden clogs with a crown of milk held over one hand.
import {v,front,up,ring,sculpt} from './cast-loft.js'

const {sin,cos,max,abs,PI}=Math
const milk=0xeee7de,cream=0xfff7dd,snow=0xfffcfc,butter=0xf1c67a,
  curd=0xffe9b4,lemon=0xffdc80,custard=0xdfaa61,toffee=0x96643c,
  pearl=0xdedbea,cloud=0xbcb4bc,glaze=0xb6b4d2,lilac=0xe3d7eb,
  oat=0xd7ba87,husk=0x997046,honey=0xd7974f,wood=0xc78c50,
  gold=0xfdce80,linen=0xf5dab0,flax=0xbda17b,umber=0x8c6246,
  wax=0xc13738,red=0x882331,candy=0xf46258

export function curdleCast(){
  const {vertex,loft,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,626-y,z).applyAxisAngle(up,.086)
  function paint(p,n,c,i,j){
    const warm=c===milk||c===pearl||c===cream||c===lilac
    const color=warm?(n.y<-.42?curd:n.x<-.57?glaze:c):c
    const shine=max(0,.68*n.z+.64*n.y-.41*n.x)**16
    return vertex(p,color,.72+.17*n.z+.17*n.y-.14*n.x+.14*sin(i*3.81+j*4.12),
      (warm?.62:.21)*shine)
  }
  const line=(rows,n=7)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,paint)

  // Each clog has a rolled cuff, a pin, a heel and a kicked-up toe.
  for(const [x,z,r,s] of [[62,-39,39,-1],[199,133,46,-1],
    [341,-132,40,1],[451,26,43,1]]){
    line([[x-45*s,393,z*.69,0,cloud],[x-37*s,447,z*.79,57,milk],
      [x-19*s,488,z*.87,53,pearl],[x-12*s,527,z*.94,36,lilac],
      [x-5*s,553,z,25,pearl],[x,573,z,22,curd],[x,596,z,0,husk]],10)
    const shoe=[[vertex(q(x+8,626,z+8),umber)]]
    for(const [i,[y,X,w,d,curve,c]] of [[626,8,.64,.69,0,husk],
      [617,12,.92,.88,2,wood],[601,18,1.11,.98,9,oat],[586,20,1.04,.96,17,wood],
      [584,6,.71,.73,9,husk],[567,0,.71,.66,0,honey],
      [560,0,.76,.7,0,linen],[565,0,.55,.54,0,umber]].entries()){
      shoe.push(ring(12,(a,j)=>{
        const u=sin(a),f=cos(a),t=.88*u+.33*f
        return vertex(q(x+X+r*w*u,y-curve*max(0,t),z+X*.42+r*d*f),c,
          .82+.17*f-.18*u+.14*sin(i*3+j*3.8))
      }))
    }
    shoe.push([vertex(q(x,579,z),husk)])
    loft(shoe)
    line([[x-11,570,z+10,0,husk],[x-17,569,z+r*.58,7,wood],
      [x-19,566,z+r*.73,5,oat],[x-20,563,z+r*.8,0,cream]],6)
  }

  // A lopsided, puffy barrel. The hoop and stave coordinates are
  // drawn from the same bowed wall as the skin between them.
  const body=[[491,251,179,157,cloud],[468,255,212,182,cream],
    [438,258,224,197,milk],[412,261,219,194,pearl],
    [383,266,208,184,milk],[355,271,192,166,pearl],
    [325,276,171,148,milk],[296,281,144,127,pearl],
    [268,286,129,112,milk],[239,294,105,96,cream],[217,303,76,76,cloud]]
  function wall(i,a,r=0){
    const [y,x,w,d]=body[i],u=sin(a),f=cos(a)
    return [x+(w+r)*u,y+.19*d*f+11*u,(d+r)*f]
  }
  const belly=[[vertex(q(254,501,0),cloud)]]
  for(const [i,[y,,,,c]] of body.entries()){
    belly.push(ring(32,(a,j)=>{
      const r=4*sin(7*a-.38*i)+2*cos(11*a+.51*i)
      const n=v(sin(a),(369-y)/148,cos(a)).normalize()
      return paint(q(...wall(i,a,r)),n,c,i,j)
    }))
  }
  belly.push([vertex(q(303,202,0),cloud)])
  loft(belly)
  const stops=[2,5,7]
  for(const i of stops){
    const hoop=ring(34,(a,j)=>ring(6,(b,k)=>{
      const [x,y,z]=wall(i,a,6+9*cos(b))
      return vertex(q(x,y+8*sin(b),z),[wood,honey,husk,umber,oat,linen][k],
        .87+.14*cos(a)-.08*sin(a)+.12*sin(8.73*j))
    }))
    loft(hoop,true)
  }
  for(let j=0;j<8;j++){
    const a=.25+j*PI/4,f=cos(a),u=sin(a)
    const stave=[[vertex(q(...wall(0,a,-18)),husk)]]
    for(let i=1;i<10;i++){
      stave.push(ring(6,(b,k)=>{
        const [x,y,z]=wall(i,a,4+7*cos(b)),w=12*sin(b)
        return vertex(q(x+w*f,y,z-u*w),k===0?oat:k===3?umber:flax,
          .87+.13*f-.09*u+.09*cos(2.98*i+j))
      }))
    }
    stave.push([vertex(q(...wall(10,a,-7)),husk)])
    loft(stave)
    for(const i of stops){
      const [x,y,z]=wall(i,a,14)
      const rivet=[[vertex(q(x-16*u,y,z-16*f),umber)]]
      for(const [w,r,c] of [[14,0,husk],[12,5,linen],[7,9,honey]]){
        rivet.push(ring(5,b=>vertex(q(x+r*u+w*cos(b)*f,y-w*sin(b),z+r*f-w*cos(b)*u),
          c,.85+.19*sin(b)+.11*f)))
      }
      rivet.push([vertex(q(x+15*u,y-2,z+15*f),gold)])
      loft(rivet)
    }
  }
  // A red wax seal adheres to the left flank.
  const seal=[[vertex(q(111,383,84),red)]]
  for(const [i,[w,d,c]] of [[26,0,red],[23,5,wax],[19,8,candy],
    [15,5,red],[10,8,wax]].entries()){
    seal.push(ring(14,(a,j)=>{
      const u=cos(a),f=sin(a),k=w+(i===0?sin(3.78*j)*6:0)
      return vertex(q(90+.65*k*u-.76*d,396-k*f,116+.76*k*u+.65*d),c,.75+.27*f)
    }))
  }
  seal.push([vertex(q(81,396,124),red)])
  loft(seal)

  // One hand droops over the hoop. The other catches a small splash
  // between two fingertips, each pointing toward a different rim.
  line([[270,249,63,0,cloud],[237,262,82,38,cream],[215,282,111,35,lilac],
    [210,307,149,30,pearl],[215,327,174,35,pearl],[236,343,193,32,milk],
    [247,365,207,27,pearl],[258,374,209,26,milk],[261,389,208,0,curd]],10)
  for(const [i,[x,y,z,r]] of [[236,405,213,13],[265,415,216,16],[286,401,196,11]].entries()){
    line([[244+6*i,350,181,0,cloud],[x-6*i,370,z-6,r+3,lilac],
      [x+1,y-14,z,r+2,pearl],[x,y,z+5,r,cream],[x-4,y+9,z+5,0,curd]],8)
  }
  line([[338,232,13,0,cloud],[393,255,19,34,lilac],[440,254,23,29,pearl],
    [468,244,31,31,milk],[486,224,45,27,pearl],[508,196,58,22,curd],
    [525,177,64,24,cream],[542,165,66,0,milk]],11)
  for(const [x,z] of [[518,73],[552,59]]){
    line([[x,197,54,0,curd],[x-6,178,z,15,cream],[x,159,z+4,18,lilac],
      [x,144,z,13,pearl],[x-5,134,z,0,cream]],9)
  }
  const splash=[[vertex(q(535,151,63),curd)]]
  for(const [i,[y,r,tip,c]] of [[143,25,0,curd],[133,48,0,milk],
    [113,64,.36,pearl],[109,66,1,snow],[114,61,.47,lilac],
    [125,48,0,pearl],[133,33,0,milk]].entries()){
    splash.push(ring(40,(a,j)=>{
      const f=cos(a),u=sin(a),h=j%4===0?1:j%2?.11:0
      const H=tip*h*(30-9*f),R=r+tip*h*12
      return vertex(q(535+u*R,y-H+f*12,63+f*R),c,.86+.19*f+.11*sin(i+j))
    }))
  }
  splash.push([vertex(q(535,137,63),snow)])
  loft(splash)
  for(let i=0;i<10;i++){
    const a=i*.2*PI,x=535+78*sin(a),y=79+21*cos(a),z=63+78*cos(a)
    line([[x-7*sin(a),y+19,z-7*cos(a),0,lilac],[x,y+5,z,4,pearl],
      [x,y,z,6,milk],[x,y-5,z,4,snow],[x,y-6,z,0,snow]],6)
  }

  // Twisted cloth gathered in a knot behind the left ear.
  const scarf=[[vertex(q(315,269,43),husk)]]
  for(const [i,[y,w,d,c]] of [[260,91,84,flax],[252,107,93,linen],
    [247,111,97,oat],[241,103,94,husk],[235,109,94,linen],
    [230,112,94,oat],[223,101,87,flax],[216,97,84,linen]].entries()){
    scarf.push(ring(18,(a,j)=>{
      const f=cos(a),u=sin(a),r=4*sin(6*a+.53*i)
      return vertex(q(316+(w+r)*u,y+31*f+18*u+r,41+(d+r)*f),
        c,.8+.21*f-.13*u+.15*sin(4.27*j+i))
    }))
  }
  scarf.push([vertex(q(318,201,43),oat)])
  loft(scarf)
  line([[227,229,21,0,umber],[197,201,16,16,flax],[169,186,4,21,linen],
    [152,169,1,12,oat],[144,153,4,0,cream]],8)
  line([[227,210,7,0,husk],[192,218,8,16,flax],[160,225,13,18,oat],
    [133,241,25,11,linen],[112,259,24,0,flax]],8)
  line([[231,231,18,0,husk],[220,230,43,17,flax],[208,219,49,17,linen],
    [203,202,43,16,oat],[205,186,24,0,flax]],9)

  // A round face, tilted towards the milk crown.
  const head=[[vertex(q(352,263,52),curd)]]
  for(const [i,[x,y,w,d,c]] of [[349,245,53,65,curd],[346,225,89,87,milk],
    [338,201,111,103,milk],[331,174,121,110,pearl],[324,144,119,106,milk],
    [319,122,113,97,cream],[311,99,99,90,curd],
    [307,76,83,71,butter],[299,69,60,48,cream]].entries()){
    head.push(ring(18,(a,j)=>{
      const u=sin(a),f=cos(a),r=3*sin(4*a+i)
      return paint(q(x+(w+r)*u,y-w*u*.35+(i>3?r:0),54+(d+r)*f),
        v(u,(163-y)/105,f).normalize(),c,i,j)
    }))
  }
  head.push([vertex(q(293,56,52),curd)])
  loft(head)
  for(const [x,y,z,r] of [[305,181,157,25],[406,137,129,22]]){
    const eye=[[vertex(q(x-9,y+5,z-32),custard)]]
    for(const [w,d,c] of [[1.26,-11,oat],[1.04,2,curd],[.84,13,lemon],
      [.51,19,curd],[.22,22,cream]]){
      eye.push(ring(12,a=>{
        const u=cos(a),f=sin(a)
        return vertex(q(x+w*r*u,y-w*r*f,z+d-.22*w*r*u),c,.87+.17*f-.07*u)
      }))
    }
    eye.push([vertex(q(x,y,z+23),cream)])
    loft(eye)
    line([[x+4,y-4,z+8,0,husk],[x+7,y-7,z+19,7,honey],
      [x+8,y-8,z+23,6,toffee],[x+6,y-10,z+25,3,oat],
      [x+5,y-11,z+26,0,cream]],8)
  }
  line([[318,228,131,0,cloud],[328,224,149,4,flax],
    [344,211,155,4,husk],[372,199,153,4,oat],[401,180,141,4,husk],
    [418,174,129,5,flax],[430,176,115,4,oat],[434,188,95,0,cloud]],6)
  line([[418,172,113,0,cream],[422,182,129,8,milk],
    [423,200,119,5,cream],[422,210,110,0,curd]],7)
  line([[347,150,145,0,cloud],[358,158,162,9,milk],
    [363,167,165,8,cream],[367,174,151,0,pearl]],6)

  // Each little peak leans back the way the spoon lifted out.
  const swirl=[[vertex(q(309,138,48),butter)]]
  for(const [i,[y,w,d,c]] of [[114,111,102,gold],[107,115,108,curd],
    [94,107,102,cream],[83,93,89,butter],[70,81,75,curd],[66,58,56,cream]].entries()){
    swirl.push(ring(24,(a,j)=>{
      const f=cos(a),u=sin(a),k=sin(6*a-.39*i)
      return vertex(q(308+(w+5*k)*u,y-23*u+9*f+8*k,51+(d+5*k)*f),
        c,.86+.21*f-.12*u+.12*cos(i*4.7+j))
    }))
  }
  swirl.push([vertex(q(299,58,51),cream)])
  loft(swirl)
  for(const [x,y,z,r] of [[298,68,24,37],[346,82,62,35],[255,95,38,33],
    [281,112,119,42],[224,128,91,35],[340,108,117,34],[380,91,81,25]]){
    line([[x,y+19,z-11,0,honey],[x,y,z,r,curd],[x+7,y-14,z,r*.79,cream],
      [x+11,y-30,z+2,r*.54,curd],[x+6,y-44,z+6,r*.31,cream],
      [x-3,y-52,z+8,r*.15,curd],[x-13,y-51,z+9,0,cream]],9)
  }
  return finish(.994415,1,.841884)
}
