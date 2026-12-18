// Brine, Gallery 723. The two holes in the sea glass go all the
// way through the torso. Its salt-encrusted head is hollow-eyed too.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,sqrt,max,abs,PI}=Math
const green=0x46674f,kelp=0x314f3c,jade=0x74a978,aqua=0xbdf8d3,
  greenlit=0x9defac,mist=0x90ac9d,moss=0x1a3326,deep=0x0f1912,
  milk=0xe7e1d7,salt=0xfffdf3,chalk=0xbdb7bb,rock=0x938993,
  foam=0xdcf7ff,brine=0x5b7577,clear=0x9eb3ba,silver=0xbedbde,
  net=0x2c2624,tar=0x1c1819,twine=0x524139,rope=0x8c6c45,
  hemp=0xba9668,rag=0x796532,gold=0xb69b40,olive=0x44391e,
  rust=0x6e3924,bronze=0xc78249,patina=0x559879,verdigris=0x96b58c

export function brineCast(){
  const {vertex,loft,stitch,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,636-y,z).applyAxisAngle(up,.269)
  function paint(p,n,c,i,j){
    const edge=c===green||c===kelp||c===jade
    const f=sin(i*5.431+j*4.253),light=max(0,.67*n.z+.55*n.y-.45*n.x)**14
    const tone=edge?(n.y<-.67?aqua:abs(n.z)<.28?jade:c):c
    return vertex(p,tone,.75+.2*n.y-.15*n.x+.19*n.z+.16*f,(edge?.77:.13)*light)
  }
  const line=(rows,n=7)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,paint)
  function cord(rows,c=net,r=5,n=5){
    line(rows.map(([x,y,z],i)=>[x,y,z,i&&i<rows.length-1?r:0,c]),n)
  }

  // Leave square windows in the latitude rings and turn the edges
  // into the body. Match the corners to the diagonals of each bore.
  function pierced(at,profile,columns,ports){
    const m=columns.length-1,n=2*m
    const rows=profile.map(([y,w,d,c],i)=>Array.from({length:n},(_,j)=>{
      const k=j>m?n-j:j,back=j>m
      if(ports.some(([a,b,r,s,,,,,,through])=>a<k&&k<b&&r<i&&i<s&&(through||!back)))return
      const x=columns[k],f=(back?-1:1)*sqrt(max(0,1-x*x))
      return paint(at(w*x,y,d*f),v(x,(i/profile.length-.45)*1.4,f).normalize(),c,i,j)
    }))
    for(let i=1;i<rows.length;i++){
      for(let j=0;j<n;j++){
        const k=(j+1)%n
        const a=[rows[i-1][j],rows[i-1][k]],b=[rows[i][j],rows[i][k]]
        if(!a.includes(undefined)&&!b.includes(undefined))stitch(a,b)
      }
    }
    const cap=(i,dy)=>[vertex(at(0,profile[i][0]+dy,0),kelp)]
    loft([cap(0,8),rows[0]])
    loft([rows.at(-1),cap(rows.length-1,-9)])
    for(const [a,b,r,s,x,y,w,h,depth,through] of ports){
      function border(back){
        const curve=[]
        const point=(i,j)=>curve.push(rows[i][back?n-j:j])
        for(let j=a;j<b;j++)point(r,j)
        for(let i=r;i<s;i++)point(i,b)
        for(let j=b;j>a;j--)point(s,j)
        for(let i=s;i>r;i--)point(i,a)
        return curve
      }
      const rim=border(false),wall=[rim]
      const rings=through?
        [[1.18,1,jade],[1,.93,greenlit],[.85,.72,aqua],[.82,.24,greenlit],
          [.86,-.4,jade],[.9,-.86,aqua],[1.05,-1,greenlit]]:
        [[1.13,.98,jade],[1,1.03,mist],[.89,.93,green],[.79,.66,moss],[.39,.56,deep]]
      for(const [i,[r,z,c]] of rings.entries()){
        wall.push(ring(rim.length,(a,j)=>{
          const u=cos(a-PI*.75),f=sin(a-PI*.75)
          const X=x+r*w*u,Y=y-r*h*f
          const d=z*depth*sqrt(max(.16,1-(X/(through?159:114))**2))
          const eyelid=!through&&f>0?f*(10-.06*x*u):0
          return vertex(at(X,Y+eyelid,d),c,.91-.23*f+.09*sin(i*3.5+j*7))
        }))
      }
      wall.push(through?border(true):[vertex(at(x,y,depth*.4),deep)])
      loft(wall)
    }
  }
  pierced((x,y,z)=>q(323+x,y-.093*z,z),[
    [420,107,80,kelp],[401,133,101,green],[381,145,110,kelp],
    [352,151,114,green],[322,154,116,green],[292,153,115,green],
    [257,147,112,kelp],[215,143,101,green],[169,130,84,kelp],[135,94,61,green]],
  [-1,-.91,-.71,-.51,-.3,-.061,.09,.28,.45,.61,.78,.93,1],
  [[1,5,2,6,-56,315,35,36,117,true],[7,11,2,6,92,326,28,32,116,true]])
  function skull(x,y,z){
    return q(382+.948*x-.316*y,148+.316*x+.948*y,z+84)
  }
  pierced(skull,[[64,55,42,jade],[54,81,60,green],[39,98,77,green],
    [23,104,85,green],[8,107,87,kelp],[-10,107,88,green],
    [-32,101,79,green],[-57,88,68,kelp],[-78,58,51,green],[-89,28,33,mist]],
  [-1,-.91,-.75,-.55,-.34,-.15,0,.15,.34,.55,.75,.91,1],
  [[1,5,2,5,-51,14,25,23,88,false],[7,11,2,5,52,14,24,23,88,false]])

  // A curved seam of chipped salt teeth under the brow.
  const face=(x,y,r,c)=>[skull(x,y,74-.0038*x*x),r,c]
  const teeth=[]
  for(let i=-9;i<=9;i++){
    const x=i*7.6,y=41+.0037*x*x
    teeth.push(face(x,y,abs(i)===9?0:6,deep))
    if(abs(i)>7)continue
    const u=i%2?1:-1
    sweep([[skull(x,y+10*u,60-.0038*x*x),0,green],
      [skull(x,y+4*u,78-.0038*x*x),3.7,chalk],
      [skull(x+1,y-1.7*u,81-.0038*x*x),2.8,milk],
      [skull(x+1,y-2.5*u,82-.0038*x*x),0,salt]],5,front,paint)
  }
  sweep(teeth,6,front,paint)
  sweep([[skull(3,-11,66),0,green],[skull(3,-3,87),7,moss],
    [skull(3,3,92),4.1,deep],[skull(3,7,86),0,green]],6,front,paint)

  // Salt gathers into tilted four-sided crystals on the crown.
  function crystal(x,y,z,r,h,dx=0,dz=0){
    const rows=[[vertex(q(x,y+r*.74,z),rock)]]
    for(const [i,[t,w,c]] of [[0,r,chalk],[.72,r*.8,milk],[1,r*.48,salt]].entries()){
      rows.push(ring(4,(a,j)=>{
        const b=a+sin(x*3.74+y)*.47
        return vertex(q(x+dx*t+w*sin(b),y-t*h+.29*w*cos(b),
          z+dz*t+w*cos(b)),c,.9+.12*sin(i*7+j*4))
      }))
    }
    rows.push([vertex(q(x+dx,y-h-r*.23,z+dz),salt)])
    loft(rows)
  }
  for(const data of [[335,79,82,18,37,-4],[364,76,63,24,45,3],
    [398,87,59,21,66,10],[425,89,86,25,79,28,4],
    [453,117,80,20,66,28,-4],[465,135,74,16,49,27],
    [307,77,101,12,19,-7],[379,62,103,14,21,-1]]){
    crystal(...data)
  }
  function crust(path){
    for(const [i,[x,y,z,r]] of path.entries()){
      crystal(x,y,z,r,r*1.07,.43*r,.37*r)
      for(let j=0;j<2;j++){
        const a=2*PI*j/2+.94*i
        crystal(x+.97*r*sin(a),y-.18*r+.56*r*cos(a),z+.86*r*cos(a),
          .6*r,r*(.68+.19*sin(a)),r*.18,.14*r)
      }
    }
  }
  crust([[299,101,118,14],[318,77,132,13],[340,63,136,12],[364,62,130,14],
    [388,64,138,12],[407,74,139,13],[430,85,133,14],[450,98,127,14],
    [467,120,107,14],[479,137,94,11]])

  // Left fist. A branching chain of seven drops is fused to the
  // curled fingertips by the narrow neck of each droplet.
  line([[288,166,-12,0,kelp],[241,162,-6,65,green],[212,169,3,69,kelp],
    [182,186,37,52,green],[141,187,86,53,green],[105,181,129,72,kelp],
    [72,191,162,65,green],[43,207,166,48,green],[31,227,171,0,jade]],12)
  for(const [x,y,z,r] of [[102,137,190,34],[95,175,201,31],
    [85,218,199,28],[61,236,173,26]]){
    line([[49,y+13,z-54,0,kelp],[x-40,y+4,z-21,r,green],
      [x-4,y,z,r+4,green],[x+25,y+4,z+5,r,jade],
      [x+48,y+11,z-6,r*.72,green],[x+58,y+17,z-18,0,greenlit]],9)
  }
  line([[95,133,143,0,green],[143,146,156,29,green],
    [161,169,170,24,jade],[159,194,181,16,greenlit],[149,201,191,0,aqua]],9)
  crust([[35,232,181,12],[31,208,184,14],[32,175,188,16],
    [40,149,185,15],[59,125,185,14],[79,116,181,13],[95,112,174,10],
    [184,133,36,13],[206,117,39,16],[225,116,32,13]])
  function drop(x,y,z,a,h,b){
    const rows=[[vertex(q(a,h,b),clear)]]
    for(const [i,[u,r,c]] of [[.18,3,brine],[.43,4,silver],[.54,13,clear],
      [.71,17,brine],[.85,16,clear],[.97,9,foam]].entries()){
      rows.push(ring(8,(s,j)=>{
        const t=1-u
        return vertex(q(x+(a-x)*t*t+r*sin(s),h+(y+17-h)*u,z+(b-z)*t*t+r*cos(s)),
          j===7&&i===3||j===2&&i===4?salt:j===4?foam:c,.59+.17*abs(cos(s))+.31*sin(s+i),j===7&&i===3?.44:0)
      }))
    }
    rows.push([vertex(q(x,y+17,z),foam)])
    loft(rows.reverse())
  }
  drop(55,315,182,71,236,175)
  drop(87,286,210,90,229,202)
  drop(122,300,195,120,218,192)
  drop(70,356,183,57,321,181)
  drop(103,335,206,88,293,209)
  drop(139,348,186,125,310,192)
  drop(104,384,201,103,341,205)

  // The far arm hangs loose. Its knuckles catch the green light.
  line([[380,179,-13,0,kelp],[440,202,-24,68,green],[476,224,-29,68,kelp],
    [511,260,-34,49,green],[538,297,-23,44,green],[553,342,-10,55,kelp],
    [558,378,4,57,green],[568,420,19,48,green],[567,455,39,63,kelp],
    [570,484,52,51,green],[567,505,57,0,jade]],12)
  for(const [i,[x,y,z,r]] of [[499,490,84,19],[532,539,87,25],
    [570,540,79,24],[602,525,55,21]].entries()){
    line([[555+i*8,421,14,0,kelp],[x+(i?9:25),y-69,z-28,r+5,green],
      [x+9,y-31,z-14,r,kelp],[x,y,z,r-3,greenlit],
      [x-5,y+13,z-1,r*.52,aqua],[x-7,y+17,z-4,0,mist]],8)
  }
  crust([[496,203,16,15],[514,218,10,15],[530,247,5,11],
    [553,327,25,15],[574,337,33,17],[589,354,31,15],
    [591,372,34,16],[605,391,19,11],[165,527,82,12]])

  // Broad bare feet under the ragged kelp skirt.
  for(const s of [-1,1]){
    const near=s<0,x=near?199:420,z=near?43:-68
    line([[x-46*s,386,-4,0,kelp],[x-25*s,443,.4*z,56,green],
      [x-15*s,490,.65*z,52,kelp],[x-8*s,538,z,53,green],
      [x,575,z,54,kelp],[x,604,z,0,green]],11)
    const rows=[[vertex(q(x,636,z+14),jade)]]
    for(const [i,[y,w,d,c]] of [[636,55,57,greenlit],[627,75,78,greenlit],
      [610,84,86,green],[582,79,77,green],[557,64,62,kelp],[542,49,47,green]].entries()){
      rows.push(ring(14,(a,j)=>{
        const u=sin(a),f=cos(a)
        return paint(q(x+u*w+s*f*12,y,z+d*f+16),v(u,(580-y)/65,f).normalize(),c,i,j)
      }))
    }
    rows.push([vertex(q(x,525,z),green)])
    loft(rows)
    loft(ring(25,(a,i)=>ring(5,(b,j)=>{
      const f=cos(a),u=sin(a),k=6*cos(b)
      return vertex(q(x+u*(81+k)+s*f*12,615+7*f-6*sin(b),
        z+16+(84+k)*f),j===1?hemp:rope,.79+.22*sin(b)+.15*sin(i*2.3))
    })).reverse(),true)
    for(const k of [-1,1]){
      cord([[x-19*k,530,z-44],[x+52*k,532,z-9],[x+59*k,536,z+33],
        [x+33*k,534-k*4,z+57],[x-21*k,550-k*3,z+71],
        [x-53*k,575,z+87],[x-58*k,601,z+88],[x-66*k,619,z+69],[x-40*k,624,z+46]],rope,6)
    }
  }
  // The cut kelp flares over the knees. Alternate the thickness,
  // length and direction of the cut all the way round the hem.
  const skirt=[]
  for(const [i,[y,w,d,c]] of [[383,134,96,olive],[447,160,126,rag],
    [492,172,138,gold],[492,190,156,rag],[447,177,142,olive],
    [416,162,127,rag],[379,143,104,olive]].entries()){
    skirt.push(ring(60,(a,j)=>{
      const k=(i===2||i===3?1:i===1||i===4?.29:0)
      const h=(16*sin(6.75*j)+19*sin(3*j)+(j===1?54:0))*k
      const f=cos(a),u=sin(a),r=(j%2?4:-4)*(k+.35)
      return vertex(q(315+(w+r)*u-9*k,y+f*17+14*u+h,(d+r)*f),
        j%3===2?rag:c,.64+.2*f+.36*sin(2.6*j+i*.27))
    }))
  }
  loft(skirt,true)
  // Two diagonal runs of tarred cord. Every other knot straddles
  // the openings so that the light can still pass through both.
  const angles=[.22,-.065,-.401,-.91,-1.43,-1.98,-2.53,
    -3.14,-3.73,-4.28,-4.73,-5.17,-5.62,-5.84]
  const width=[123,145,152,159,155],depth=[85,106,117,120,114]
  const height=[157,208,262,316,377]
  function knot(j,i,lift=0){
    const a=angles[j],f=cos(a),u=sin(a)
    return [323+(width[i]+lift)*u,height[i]+14*u-7*f+(f<0?18:0),(depth[i]+lift)*f]
  }
  for(let j=0;j<14;j++){
    for(const sign of [-1,1]){
      if(j%2&&j!==13)continue
      const first=j===13?1:0
      if(j===0&&sign<0||j===13&&sign>0)continue
      const cordage=[knot(j,first,-31+sign*2)]
      for(let i=first;i<5;i++){
        const k=j+(i-first)*sign
        if(k<0||k>13)break
        const p=knot(k,i)
        if(i>first){
          const other=knot(k-sign,i-1)
          const a=(angles[k]+angles[k-sign])/2
          cordage.push([(p[0]+other[0])*.5+3*sin(a),
            (p[1]+other[1])*.5,(p[2]+other[2])*.5+5*cos(a)])
        }
        cordage.push(p)
        if(k===0&&sign<0||k===13&&sign>0||i===4)cordage.push(knot(k,i,-24+sign*2))
      }
      cord(cordage,sign===1?net:twine,4.4,5)
    }
  }
  for(let j=0;j<14;j++){
    for(let i=0;i<5;i++){
      if((j+i)%2)continue
      const [x,y,z]=knot(j,i,1)
      line([[x,y+9,z-5,0,tar],[x,y+3,z,9,net],
        [x,y-5,z,8,twine],[x,y-10,z+1,0,tar]],4)
    }
  }
  const hem=[]
  for(let i=-1;i<=24;i++){
    const a=i*PI/12.9
    hem.push([323+150*sin(a),381+8*sin(a)+5*cos(a),117*cos(a)])
  }
  cord(hem,net,6,4)
  for(const j of [0,13]){
    const seam=[knot(j,0,-21)]
    for(let i=0;i<5;i++)seam.push(knot(j,i,3))
    seam.push(knot(j,4,-29))
    cord(seam,tar,8)
  }
  for(let i=0;i<4;i++){
    const x=368-4*i,y=243+44*i,z=[113,119,119,115][i]
    const eye=[[x+19,y+7,z-7]]
    for(let j=0;j<11;j++){
      const a=.59+.502*j
      eye.push([x+14*cos(a),y+14*sin(a),z+8-3*cos(a)])
    }
    eye.push([x+19,y-8,z-7])
    line(eye.map(([x,y,z],j)=>[x,y,z,j===0||j===12?0:4.6,
      [patina,bronze,verdigris,patina,rust][j%5]]),5)
    cord([[x-17,y,z-14],[x,y,z+11],[x+22,y+4,z+14],[x+34,y+6,z],
      [x+48,y+9,z-28]],net,6.2)
  }

  // Cross the two strands at the front clasp. Six stone weights
  // on the left hang from individual little loops of hemp.
  for(const s of [-1,1]){
    loft(ring(36,(a,i)=>ring(5,(b,j)=>{
      const u=sin(a),f=cos(a),r=s*6*sin(8*a)+9*cos(b)
      return vertex(q(323+(154+r)*u,391+14*f+12*u+s*6*cos(8*a)-9*sin(b),
        (127+r)*f),j===1?hemp:i%3===0?twine:rope,.83+.24*sin(b)+.11*f)
    })).reverse(),true)
  }
  const clasp=[[377,410,97]]
  for(let i=0;i<14;i++){
    const a=-.39-i*.397
    clasp.push([372+23*cos(a),423+23*sin(a),134-9*cos(a)])
  }
  clasp.push([390,446,141],[409,449,133])
  line(clasp.map(([x,y,z],i)=>[x,y,z,i===0||i===16?0:6,
    [rust,patina,verdigris,bronze][i%4]]))
  for(let i=0;i<6;i++){
    const a=-1.33+i*.216,u=sin(a),f=cos(a)
    const x=322+186*u,y=425+33*f+14*u,z=155*f+12
    cord([[x-60*u,y-59,z-55*f-17],[x-31*u,y-46,z-27*f-8],
      [x-11*u,y-34,z-7*f],[x,y-15,z],[x+1,y-4,z-6]],hemp,4,4)
    loft(ring(9,(a,j)=>ring(5,(b,k)=>{
      const t=10+6*cos(b)
      return vertex(q(x+t*cos(a),y-t*sin(a),z+7*sin(b)),
        k===3?twine:[mist,hemp,chalk,rock,milk,mist][i],.67+.32*sin(a)+.17*sin(b))
    })).reverse(),true)
  }
  return finish(1,.867824,.753807)
}
