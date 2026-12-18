// Mistral, Gallery 730. Three wisps drift back in the wind while
// the five outstretched fingers turn to hoarfrost.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,max,PI}=Math
const mist=0xb5c1db,haze=0x8a9bb8,frost=0xddeafe,light=0xfffbff,
  glass=0x69809e,cold=0x5e7292,ice=0x98dcff,sky=0x4599d7,
  wool=0x514f60,ash=0x77717f,thread=0x9594a3,night=0x302c3d,
  coal=0x1d1a24,bone=0xe7cda8,pearl=0xffecd8,clove=0x766054

export function mistralCast(){
  const {vertex,sweep,loft,stitch,finish}=sculpt()
  const q=(x,y,z)=>v(x,630-y,z).applyAxisAngle(up,-.094)
  function paint(p,n,c,i,j){
    const f=sin(i*3.87+j*2.91),g=max(0,.6*n.y-.46*n.x+.65*n.z)**10
    const edge=c===mist||c===haze||c===glass
    return vertex(p,edge&&j%3===1?frost:c,.8+.16*n.z-.13*n.x+.14*n.y+.21*f,
      (edge?.64:.055)*g)
  }
  const line=(rows,n=6)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,paint)

  // The tail swells under the sash, then turns back on itself.
  // Its last curl lies flat against the ink of the window box.
  line([[263,275,6,0,cold],[245,335,6,31,haze],
    [235,387,0,48,mist],[217,437,-1,57,frost],[185,473,2,42,haze],
    [147,499,13,26,mist],[127,532,22,17,glass],[132,564,29,14,haze],
    [152,586,31,9,mist],[171,598,34,6,haze],[176,614,36,5,frost],
    [165,624,38,4,glass],[153,628,36,0,light]],9)
  loft([[vertex(q(159,630,37),glass)],
    ring(7,a=>vertex(q(159+10*sin(a),630,37+4*cos(a)),mist)),
    ring(7,a=>vertex(q(162+12*sin(a),627,37+5*cos(a)),frost)),
    [vertex(q(168,621,37),haze)]])
  line([[233,360,-6,0,cold],[242,317,-5,34,haze],[257,275,-3,41,mist],
    [277,239,-1,54,haze],[295,202,1,41,glass],[317,162,4,21,mist],
    [321,143,5,0,frost]],9)

  // Windswept wool, open at the right arm. The back of the cloak
  // bellying out to the left exposes its darker lining.
  const cloak=[]
  for(const [i,[x,y,z,w,d,a]] of [[228,276,-11,126,93,1.14],
    [237,253,-9,115,87,1.03],[263,217,-7,88,69,.85],
    [286,184,-4,67,53,.73],[291,168,-2,55,51,.84]].entries()){
    const row=[]
    for(let j=0;j<26;j++){
      const inside=j>12,t=(inside?25-j:j)/12,b=a+t*(PI-a)*2
      const u=sin(b),f=cos(b),rib=sin(10*b+.14*i)
      const r=4*rib-(inside?14:0)
      const h=y+(i<2?30:9)*u-(i<2?24:16)*f+3*rib
      row.push(vertex(q(x+(w+r)*u,h,z+(d+r)*f),inside?night:
        j%2?ash:wool,(inside?.55:.83)+.25*rib-.13*u))
    }
    cloak.push(row)
  }
  loft(cloak)
  for(const edge of [cloak[0],cloak.at(-1)]){
    const outside=edge.slice(0,13),inside=edge.slice(13).reverse()
    if(edge===cloak[0])stitch(inside,outside)
    else stitch(outside,inside)
  }
  const collar=[[vertex(q(290,216,3),night)]]
  for(const [i,[x,y,r,c]] of [[292,204,61,wool],[293,194,70,ash],
    [294,184,61,night],[295,170,73,wool],[297,155,70,thread],
    [300,151,56,ash]].entries()){
    collar.push(ring(12,(a,j)=>{
      const u=sin(a),f=cos(a),k=4*sin(5*a+.3*i)
      return vertex(q(x+(r+k)*u,y+k+15*f+8*u,(r+k)*.82*f),c,
        .72+.18*f-.17*u+.19*cos(3.7*j+i))
    }))
  }
  collar.push([vertex(q(300,155,-1),wool)])
  loft(collar)
  // An ivory bone secures the cowl just below the chin.
  line([[264,175,31,0,night],[283,185,52,12,wool],
    [311,198,57,11,night],[335,207,47,12,ash],[347,210,20,0,night]],6)
  line([[285,188,60,0,clove],[293,191,63,10,bone],[300,194,65,6,pearl],
    [323,204,61,5,bone],[332,208,56,10,pearl],[340,212,54,0,clove]],6)

  // Crossed sash, loose end and a whistle on a fine cord.
  const sash=[[vertex(q(233,356,-1),night)]]
  for(const [i,[y,w,h,c]] of [[346,49,-10,wool],[338,53,-10,ash],
    [330,46,-5,night],[321,51,2,thread],[313,45,7,wool],
    [305,49,11,ash],[297,45,12,wool]].entries()){
    sash.push(ring(10,(a,j)=>paint(q(236+2*i+w*sin(a),y+h*sin(a),w*cos(a)),
      v(sin(a),0,cos(a)),c,i,j)))
  }
  sash.push([vertex(q(251,282,0),night)])
  loft(sash)
  line([[249,327,4,0,night],[207,351,1,26,wool],[181,392,-4,21,ash],
    [142,415,-11,15,wool],[107,454,-22,17,ash],[85,501,-34,12,wool],
    [80,539,-34,7,ash],[93,565,-28,0,thread]],6)
  line([[252,332,29,0,ash],[242,344,47,4,night],[222,397,51,4,wool],
    [218,409,41,0,night]],4)
  line([[229,387,41,0,clove],[221,400,52,9,bone],[213,426,58,10,pearl],
    [208,440,61,9,bone],[207,443,63,0,night]],7)
  for(const [x,y,z] of [[216,412,62],[210,427,67]]){
    line([[x,y,z-12,0,bone],[x,y,z,3,clove],[x,y,z+2,0,coal]],5)
  }

  // Three tapering fingers trail beneath the dark cuff.
  line([[235,221,-9,0,cold],[202,258,-8,18,glass],[170,294,-5,14,haze],
    [142,318,-4,13,mist],[133,325,-1,17,night],[97,352,3,15,wool],
    [71,372,9,18,ash],[52,393,14,15,wool],[45,400,17,11,mist],
    [36,417,19,13,haze],[26,432,23,0,glass]],7)
  for(const [i,path] of [[[40,400],[17,432],[13,463],[24,498]],
    [[41,404],[28,434],[31,461],[44,489]],[[48,404],[53,422],[54,450],[68,468]]].entries()){
    line(path.map(([x,y],j)=>[x,y,16+i*2+j*5,[0,6,5,0][j],j===3?light:mist]),5)
  }
  // A knitted forearm opens into a bright five-point palm.
  line([[273,212,-11,0,haze],[286,233,14,16,glass],[309,258,44,13,mist],
    [319,262,57,20,wool],[344,251,77,18,night],[359,242,93,23,ash],
    [369,236,100,17,night],[383,231,109,24,wool],[395,231,118,16,mist],
    [413,231,125,26,frost],[430,229,132,18,mist],[446,228,138,0,light]],8)

  // Each quill has a central ridge. Alternate long and short barbs
  // along either side, and taper the entire plume to a thread.
  for(const [i,[x,y,u,h,X,Y]] of [[411,219,441,153,605,42],[423,219,478,198,631,140],
    [430,232,479,236,635,249],[422,243,464,273,600,356],[405,242,419,290,501,402]].entries()){
    const z=119+7*i
    line([[x,y,119,0,haze],[x+5,y+2,128,9,mist],
      [(x+u)/2,(y+h)/2,z,7,haze],[u,h,z+2,5,frost],[u+.12*(X-u),h+.12*(Y-h),z+6,0,mist]],5)
    const a=q(u-2,h,z),b=q(X,Y,z+10)
    const axis=b.clone().sub(a).normalize(),U=axis.clone().cross(front).normalize()
    const V=axis.clone().cross(U)
    const row=[[vertex(q(u-5,h+1,z),glass)]]
    for(let j=0;j<19;j++){
      const t=.052+j*.049,r=(j%2?16+2*sin(j*1.4):8)*sin(t*PI)**.72
      row.push(ring(4,(s,k)=>{
        const f=cos(s),tip=k%2===0&&j%2===1
        const p=a.clone().lerp(b,t+(tip?.039:0)).addScaledVector(U,r*f)
          .addScaledVector(V,4*sin(s))
        return vertex(p,k===3?light:tip?frost:k%2?mist:haze,.91+.12*cos(j*3.33+k))
      }))
    }
    row.push([vertex(b,light)])
    loft(row)
  }

  // Three ribbons of mist curl in different planes behind the head.
  line([[283,63,-26,0,haze],[242,52,-32,22,haze],[204,50,-33,14,glass],
    [165,39,-30,24,mist],[129,19,-23,13,haze],[82,21,-18,7,frost],
    [53,46,-19,4,mist],[26,46,-17,3,haze],[6,57,-14,0,frost]],6)
  line([[267,85,-23,0,haze],[225,92,-21,23,glass],[181,101,-18,17,haze],
    [138,71,-11,14,mist],[107,68,-1,10,haze],[79,87,1,6,frost],
    [34,82,4,4,mist],[10,101,5,0,frost]],6)
  line([[280,104,15,0,mist],[239,111,13,23,haze],[190,137,8,21,mist],
    [152,142,8,11,haze],[119,127,13,7,mist],[87,140,13,5,haze],
    [73,126,16,0,frost]],6)
  const head=[[vertex(q(321,176,1),mist)]]
  for(const [i,[x,y,w,d,c]] of [[304,154,43,42,frost],[294,133,66,58,mist],
    [289,104,82,70,haze],[289,77,81,69,mist],[291,47,70,61,glass],
    [290,26,52,46,mist],[286,15,33,29,frost]].entries()){
    head.push(ring(14,(a,j)=>{
      const u=sin(a),f=cos(a)
      return paint(q(x+w*u,y-7*u,d*f),v(u,(92-y)/69,f).normalize(),c,i,j)
    }))
  }
  head.push([vertex(q(281,10,0),light)])
  loft(head)
  // The eyes are little blades of blue light under silver lids.
  for(const [x,y,z,w,b] of [[283,97,68,23,.07],[351,78,48,15,-1.02]]){
    const lens=[[vertex(q(x,y,z-22),glass)]]
    for(const [r,d,c] of [[1,0,cold],[.84,4,glass],[.68,6,sky],[.39,8,ice]]){
      lens.push(ring(6,a=>vertex(q(x+r*w*cos(a),y-r*(7*sin(a)+.33*w*cos(a)),
        z+d+b*r*w*cos(a)),c)))
    }
    lens.push([vertex(q(x,y,z+10),light)])
    loft(lens)
  }
  line([[300,53,46,0,haze],[312,77,68,5,mist],[322,95,65,5,frost],
    [327,104,52,0,mist]],5)
  line([[310,114,53,0,haze],[321,118,64,2,cold],[335,115,59,2,night],
    [346,109,48,2,wool],[352,101,28,0,glass]],5)
  return finish(1,.839686,.39906)
}
