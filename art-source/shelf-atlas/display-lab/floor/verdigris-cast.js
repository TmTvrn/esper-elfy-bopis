// Verdigris, Gallery 764. Hammer marks and oxidized seams in the
// copper armour give way to the green crystals in the open hand.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,PI,max,abs}=Math
const plate=0xb36243,bronze=0x87452f,fire=0xda835b,rose=0xef9b74,
  flash=0xffdeb3,umber=0x633321,socket=0x1a110e,oxide=0x477453,fir=0x254a3f,
  malachite=0x279578,reef=0x168179,sea=0x215d55,ice=0x4cd4bd,
  ray=0x92ffe7,heart=0x17947a,tip=0xdefff8,
  cord=0x915b46,sole=0x251817,shale=0x43322a,leather=0x493124,gaiter=0x654431,
  coat=0x71271f,rust=0x55201c,velvet=0x49150e,seam=0x421c12,bias=0xb65f3c,
  belt=0x5d5637,strap=0x46341e,buckle=0xb98154

export function verdigrisCast(){
  const {vertex,sweep,loft,stitch,finish}=sculpt()
  const q=(x,y,z)=>v(x,631-y,z).applyAxisAngle(up,.238)
  const shine=n=>max(0,.71*n.z-.45*n.x+.54*n.y)**9
  const metal=(p,n,c,i,j)=>{
    const k=cos(i*4.1+j*2.6+p.y*.14)*sin(i*1.77+j*2.8+p.x*.08)
    return vertex(p,k>.75?oxide:c,.68+.22*n.z-.23*n.x+.27*n.y+.32*k,.24*shine(n))
  }
  const dry=(p,n,c,i,j)=>vertex(p,c,.72+.23*n.y-.26*n.x+.14*n.z+.21*sin(i*17.2+j*3.62))
  const line=(rows,n=8,u=front,paint=metal)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,u,paint)
  function lathe(rows,n=12,paint=metal){
    loft(rows.map(([x,y,z,w,d,c,k=0,t=0],i)=>w?ring(n,(a,j)=>
      paint(q(x+w*sin(a),y+k*sin(a),z+d*cos(a)),v(sin(a),t,cos(a)).normalize(),c,i,j)):
      [vertex(q(x,y,z),c)]))
  }
  function stud(x,y,z,r){
    loft([[vertex(q(x,y,z-r*1.7),umber)],
      ring(6,a=>vertex(q(x+r*cos(a),y-r*sin(a),z),bronze,.76+.29*sin(a))),
      ring(6,a=>vertex(q(x+.68*r*cos(a),y-.68*r*sin(a),z+r*.56),fire,.95+.5*sin(a))),
      [vertex(q(x,y-.35*r,z+r*.83),flash)]])
  }
  function crystal(A,B,r,n=6){
    const a=q(...A),b=q(...B),axis=b.clone().sub(a).normalize()
    const U=axis.clone().cross(front).normalize(),V=axis.clone().cross(U)
    const at=(t,s,k)=>a.clone().lerp(b,t)
      .addScaledVector(U,r*k*cos(s)).addScaledVector(V,r*k*sin(s))
    loft([[vertex(a,fir)],...[[.23,.73],[.47,1],[.73,.85]].map(([t,k],i)=>
      ring(n,(s,j)=>{
        const c=i===0?[fir,reef,sea]:i===1?[malachite,ray,reef]:[ice,tip,heart]
        return vertex(at(t+(j%2?-.056:.026),s,k),c[j%3],.86+.19*cos(s-1.2))
      })),[vertex(b,ray)]])
  }

  // Boots stand at different angles. Stitch a copper guard over the
  // toe of each one, and lace the greaves with opposing spirals.
  for(const s of [-1,1]){
    const near=s<0,x=near?229:390,z=near?25:-36,h=near?291:382
    const a=near?-.32:.94
    const foot=(u,y,d)=>q(x+u*cos(a)+d*sin(a),y,z-u*sin(a)+d*cos(a))
    const boot=[[vertex(foot(0,631,18),sole)]]
    for(const [i,[y,w,d,b,c]] of [[631,26,45,21,sole],[624,32,51,22,leather],
      [617,33,52,22,sole],[613,32,51,22,gaiter],[602,31,48,20,leather],
      [592,30,45,19,shale],[583,27,34,8,gaiter],[567,25,25,0,leather],
      [558,23,23,-1,shale]].entries()){
      boot.push(ring(16,(t,j)=>{
        const f=cos(t)
        return vertex(foot(w*(.9+.1*f)*sin(t),y+(i>3?6:0)*f,b+d*f),c,
          .79+.23*f-.23*sin(t)+.12*cos(i*4.1+j*3))
      }))
    }
    boot.push([vertex(foot(0,546,0),leather)])
    loft(boot)
    const cap=[[vertex(foot(0,617,43),bronze)]]
    for(const [i,[d,w,h,c]] of [[40,24,18,bronze],[45,30,23,fire],
      [50,30,23,bronze],[59,27,21,plate],[70,21,16,fire],[76,13,11,bronze]].entries()){
      cap.push(ring(12,(t,j)=>metal(foot(w*cos(t),612-h*sin(t)*(.74+.26*sin(t)),d),
        v(cos(t),sin(t),i*.22).normalize(),c,i,j)))
    }
    cap.push([vertex(foot(0,611,80),rose)])
    loft(cap)
    for(const t of [-1,0,1]){
      const u=15*t,y=596+4*t*t
      const pin=(w,h,c)=>ring(5,b=>vertex(foot(u+w*cos(b),y-w*sin(b),h),c))
      loft([[vertex(foot(u,y,45),bronze)],pin(4.5,57,umber),pin(3.6,63,fire),
        [vertex(foot(u,y,66),flash)]])
    }

    const leg=(t,r,u)=>[x+(h-x)*t+r*sin(u),576-147*t,z+(near?7:-4)*t+r*cos(u)]
    const tube=[[vertex(q(...leg(-.11,0,0)),leather)]]
    for(let i=0;i<16;i++){
      const t=i/15
      tube.push(ring(12,(u,j)=>{
        const r=22+t*7+3*sin(u-PI*.84*i)
        return vertex(q(...leg(t,r,u)),i%2?shale:gaiter,.81-.22*sin(u)+.13*cos(u)+.17*sin(i*7.13+j))
      }))
    }
    tube.push([vertex(q(...leg(1.12,0,0)),leather)])
    loft(tube)
    for(const side of [-1,1]){
      const wrap=[[q(...leg(.03,17,.2*side)),0,bronze]]
      for(let i=0;i<32;i++){
        const t=i/31,u=side*t*PI*5+.8*side
        wrap.push([q(...leg(.08+.83*t,24+7*t,u)),2.7,i%4===1?fire:cord])
      }
      wrap.push([q(...leg(.94,19,side*17)),0,bronze])
      sweep(wrap,5,up,metal)
    }
    const knee=leg(1,0,0)
    line([[...leg(.83,0,0),0,umber],[...leg(.92,0,0),30,oxide],
      [...knee,35,bronze],[h-4*s,409,z,37,plate],[h-22*s,377,z,43,gaiter],
      [338+s*17,342,0,40,shale],[341+s,313,0,0,leather]],12)
    for(const [t,w] of [[.21,5],[.57,7],[.65,4],[.92,7]]){
      const p=leg(t,20,s*1.11)
      crystal(p,[p[0]+w*1.97*s,p[1]-w*1.9,p[2]+7],w,5)
    }
  }

  // Exposed knee guard on the lunging leg. The hinge splits at
  // the rivets and the crystal vein reappears above it on the skirt.
  lathe([[289,461,36,0,0,umber],[288,453,36,26,24,bronze,7],
    [287,447,38,32,29,plate,8],[288,438,39,35,29,oxide,9],
    [294,416,38,37,29,bronze,8],[300,399,36,30,26,plate,10],
    [304,396,32,27,20,oxide,10],[312,387,22,0,0,umber]],13)
  for(const [x,y,z,r] of [[284,450,64,4],[302,449,64,4],[313,415,62,4.3],
    [303,410,64,3.8],[278,440,67,3.2]])stud(x,y,z,r)
  for(let j=0;j<15;j++){
    const k=sin(4.7*j),x=271+6*k,y=434-j*3.18
    const r=5.2+1.7*cos(j*3.28)
    crystal([x+9,y,45],[x-9,y-8-2.6*r,62+r+8*k],r,5)
  }

  // A quilted surcoat. The two skirts leave a central slit over the
  // knees. Folds follow the same diagonal at the front and the back.
  const twill=(i,j)=>.6-max(cos(PI*(i+j)/2.5),cos(PI*(i-j)/2.5))
  for(const s of [-1,1]){
    const panel=[]
    for(const [i,[y,x,w,d,k]] of [[451,339,104,79,1],[445,339,103,79,1],
      [430,340,99,76,.92],[415,342,95,75,.81],[400,344,91,72,.69],
      [385,345,82,70,.49],[370,346,77,68,.32],[355,347,69,65,.17],
      [340,348,64,61,0],[324,348,60,58,0]].entries()){
      const row=[]
      for(let j=0;j<38;j++){
        const inner=j>18,t=(inner?37-j:j)/18
        const a=t*(PI-.17*k)+.096*k+(s<0?PI-.047:0)
        const r=twill(i,j),f=2*r+2.3*sin(6*a+.5*i)-(inner?11:0)
        const b=k*(11*cos(a)-14*sin(a)-18*abs(sin(2*a)))
        const c=inner?seam:!i||j===0||j===18?bias:i===1?velvet:j%2?coat:rust
        row.push(vertex(q(x+(w+f)*sin(a),y+b,(d+f)*cos(a)),c,
          (inner?.55:.81)+.28*r+.22*cos(a)-.15*sin(a)+.12*cos(i*7.1+j*2.8)))
      }
      panel.push(row)
    }
    loft(panel)
    for(const edge of [panel[0],panel.at(-1)]){
      const outer=edge.slice(0,19),inner=edge.slice(19).reverse()
      if(edge===panel[0])stitch(inner,outer)
      else stitch(outer,inner)
    }
  }
  // The front edges of the split and the rear vent are bound.
  for(const s of [-1,1]){
    line([[347+s*6,322,39,0,seam],[348+s*2,343,64,4,velvet],
      [346+s*6,371,70,4,rust],[343+s*8,402,74,4.5,coat],
      [340+s*10,441,79,5,bias],[339+s*11,458,78,4,rust],
      [338+s*11,463,65,0,seam]],6,front,dry)
    line([[349+s*11,337,-42,0,seam],[346+s*3,352,-65,4,rust],
      [345+s*5,379,-69,4,coat],[342+s*7,405,-71,4.5,rust],
      [340+s*10,436,-77,3.6,bias],[338+s*11,440,-67,0,seam]],6,front,dry)
  }
  const doublet=[[vertex(q(349,347,0),seam)]]
  for(let i=0;i<=13;i++){
    const y=335-i*11.23,k=sin(i*PI/13)
    doublet.push(ring(32,(a,j)=>{
      const f=twill(i,j),w=57+1.5*i+4*f+8*k,d=53+11*k+4*f
      return vertex(q(348+w*sin(a),y+3*sin(a*2+.54*i),d*cos(a)),
        f<-.74?velvet:i>10?rust:coat,.74+.23*cos(a)-.26*sin(a)+.36*f+.11*cos(i*7.16+j*5.43))
    }))
  }
  doublet.push([vertex(q(348,176,1),rust)])
  loft(doublet)

  // Crossed leather harness, riveted bronze tabs and round belt buckle.
  line([[412,171,-17,0,seam],[419,168,10,9,rust,16],[416,186,37,10,bias,16],
    [401,222,58,10,rust,17],[369,272,70,11,coat,16],[332,315,61,9,rust,17],
    [320,330,51,0,velvet]],9,front,dry)
  line([[275,173,-17,0,seam],[283,165,13,12,coat,14],[305,191,53,10,rust,14],
    [328,238,68,11,rust,15],[361,273,75,10,velvet,16],
    [391,309,48,8,rust,15],[396,329,32,0,velvet]],9,front,dry)
  for(const [x,y,z] of [[310,204,65],[416,187,48]]){
    const tab=(w,d,c)=>ring(4,a=>vertex(q(x+w*cos(a+.49),y-w*sin(a+.49),z+d),c))
    loft([[vertex(q(x,y,z-21),seam)],tab(16,-6,umber),tab(16,1,fire),
      tab(13,3,bronze),[vertex(q(x,y,z+4),plate)]])
    for(const s of [-1,1])for(const u of [-1,1])stud(x+5*s+1.8*u,y+6*u-1.5*s,z+5,3)
  }
  lathe([[346,354,0,0,0,seam],[346,349,0,62,61,strap,-5],
    [346,346,0,69,68,belt,-5],[346,342,0,68,67,strap,-5],
    [346,327,0,68,66,belt,-5],[346,324,0,69,67,buckle,-5],
    [346,321,0,65,66,strap,-5],[346,319,0,0,0,seam]],20,dry)
  loft(ring(18,(t,i)=>ring(6,(u,j)=>{
    const r=16+3.4*cos(u)
    const N=v(cos(t)*cos(u),sin(t)*cos(u),-sin(u))
    return metal(q(379+r*cos(t),333-r*sin(t),61-8*cos(t)-3.4*sin(u)),N,
      i%2?fire:buckle,i,j)
  })),true)
  line([[363,334,56,0,bronze],[364,334,70,3.2,fire],
    [377,333,65,2.8,plate],[386,331,59,0,bronze]],6)
  lathe([[349,223,1,0,0,shale],[349,214,0,47,52,bronze],
    [349,204,0,50,56,oxide],[349,198,0,48,56,bronze],
    [349,191,0,43,51,fire],[349,164,0,41,39,bronze],
    [349,157,0,0,0,socket]],16)

  // Lean the cylindrical helm forward and cant it towards the hand.
  // Keep the slit dark all the way round the back under the brow.
  const helm=(x,y,z)=>[350+x-.172*(y-120),y+.143*x-.14*z,10+z+.097*(y-120)]
  const top=(...p)=>q(...helm(...p))
  const cap=[[vertex(top(0,193,0),socket)]]
  for(const [i,[y,w,d,c]] of [[184,34,33,bronze],[180,38,36,oxide],
    [172,40,40,bronze],[158,41,42,plate],[145,41,43,bronze],
    [137,41,44,plate],[135,42,44,fire],[132,39,41,socket],[124,40,41,socket],
    [121,44,46,bronze],[119,45,46,rose],[109,44,45,plate],
    [97,44,45,bronze],[86,45,46,plate],[75,46,47,bronze],
    [70,47,48,rose],[66,47,48,plate],[62,45,46,bronze],
    [62,38,39,fire],[65,34,35,oxide],[65,20,21,fir]].entries()){
    cap.push(ring(22,(a,j)=>{
      const f=sin(j*1.9+i*2.7)*cos(j*2.28-i*.61),n=v(sin(a),i>17?.9:.19,cos(a)).normalize()
      const k=i>9&&i<17?1.38*f:.3*f
      const c1=i===7||i===8?cos(a)>.3?socket:umber:f<-.53?oxide:c
      return vertex(top((w+k)*sin(a),y+k*.6,(d+k)*cos(a)),c1,
        .73+.25*cos(a)-.38*sin(a)+.32*f,i>9?.31*shine(n):0)
    }))
  }
  cap.push([vertex(top(0,67,0),sea)])
  loft(cap)
  // Raised lip of each eye slit and an emerald cylinder sunk into it.
  for(const s of [-1,1]){
    const orbit=(x,y,z)=>top(s*(22+x),129+y,38+z-.59*x)
    const eye=[[vertex(orbit(0,0,-12),socket)]]
    for(const [r,d,c] of [[7,0,fir],[6,2,reef],[4.3,3,ice],[2.8,4,heart]]){
      eye.push(ring(9,a=>vertex(orbit(r*cos(a),-r*s*sin(a),d),c,1+.24*sin(a)*s)))
    }
    eye.push([vertex(orbit(.2,-1,4.8),ray)])
    loft(eye)
    for(const t of [-1,1]){
      sweep([[orbit(-19,t*6,-9),0,umber],[orbit(-16,t*6,-1),1.8,bronze],
        [orbit(-4,t*7,3),2,fire],[orbit(9,t*8,1),2.1,plate],
        [orbit(16,t*8,-5),2.2,bronze],[orbit(18,t*8,-13),0,umber]],6,front,metal)
    }
  }
  line([[...helm(-1,155,31),0,plate],[...helm(-1,148,45),4,bronze],
    [...helm(-1,115,46),3,fire],[...helm(-1,79,47),3,plate],
    [...helm(-1,68,48),4,rose],[...helm(-1,64,32),0,bronze]],6)
  for(let i=0;i<5;i++)stud(...helm(-1,76+i*15,49),2.6)
  const grille=(w,h,d,c)=>[[-1,1],[-1,-1],[1,-1],[1,1]]
    .reverse().map(([x,y])=>vertex(top(-1+x*w,153+y*h,d),c))
  loft([[vertex(top(-1,153,25),socket)],grille(11,10,43,umber),
    grille(11,10,46,fire),grille(9,8,47,bronze),[vertex(top(-1,153,48),plate)]])
  for(const x of [-5,0,5])for(const t of [-1,1]){
    const hole=(r,d,c)=>ring(6,a=>vertex(top(x-1+r*cos(a),153+3.4*t-r*sin(a),d),c))
    loft([[vertex(top(x-1,153+3.4*t,43),socket)],hole(2.2,48,umber),
      hole(1.8,48.5,socket),[vertex(top(x-1,153+3.4*t,48.6),socket)]])
  }
  line([[...helm(-32,176,16),0,bronze],[...helm(-24,172,35),4,umber],
    [...helm(-13,170,39),4,socket],[...helm(0,170,42),4,socket],
    [...helm(14,170,39),4,socket],[...helm(24,173,32),4,umber],
    [...helm(30,182,21),0,plate]],7)
  for(let j=-2;j<=2;j++){
    const x=j*10
    stud(...helm(x,72,49-j*j*1.21),2.25)
  }

  // One long fault grows out of the right side of the crown. Small
  // splinters trace it down to the collar and over the left shin.
  for(const [x,z,h,w] of [[-37,-4,18,6],[-23,16,21,8],[-14,-4,30,9],
    [-2,18,26,8],[6,-14,39,10],[13,5,45,11],[28,-7,51,12],[36,8,64,14],
    [32,29,22,7],[-29,-19,24,7],[8,32,18,7],[19,-30,25,8]]){
    crystal(helm(x,73,z),helm(x+.23*h,70-h,z+4),w)
  }
  for(const s of [-1,1])for(let j=0;j<7;j++){
    const y=79+j*15+5*sin(j*2.81+s),z=21*sin(j*4.3+s)
    const w=3+(s>0?2:0)+2.1*cos(j*2.07+s)
    crystal(helm(s*24,y,z*.76),helm(s*(47+1.16*w),y-2.85*w,z+6),w,5)
  }

  // Heavy divided pauldrons carry the same mineral crust on the back.
  for(const s of [-1,1]){
    const x=s<0?283:418,y=s<0?215:203
    const arm=(t,h,d)=>[x+s*(.8*t+.6*h),y+.6*t-.8*h,d]
    const shoulder=[[vertex(q(...arm(-51,0,0)),socket)]]
    for(const [i,[t,w,c]] of [[-36,26,oxide],[-26,33,rust],[-23,35,coat],
      [-18,37,velvet],[-13,39,coat],[-10,39,bronze],[1,42,plate],
      [12,46,bronze],[21,48,oxide],[27,49,fire],[31,49,bronze],[33,45,umber],
      [28,38,socket]].entries()){
      shoulder.push(ring(14,(a,j)=>{
        const h=cos(a),d=s*sin(a),k=sin(j*3.76+i*1.64)
        const N=v(.6*s*h,.8*h,d)
        return (i<5?dry:metal)(q(...arm(t,(w+k)*h,(w+k)*d)),N,c,i,j)
      }))
    }
    shoulder.push([vertex(q(...arm(12,0,0)),socket)])
    loft(shoulder)
    for(let j=0;j<17;j++){
      const a=j*.22-1.71,h=cos(a),d=sin(a)
      const w=(s>0?8.4:6.4)+sin(j*2.18)*2.3,t=j%2?-3:19
      crystal(arm(t,32*h,32*d),arm(t+9,(44+w*2.3)*h,(44+w*2.3)*d),w,5)
    }
  }

  // Reach out across the body. Three wide copper rolls and narrow
  // verdigris bands circle the drawn arm above the splayed knuckles.
  line([[289,188,2,0,socket],[270,198,12,38,umber],
    [248,207,30,36,bronze],[234,217,41,33,plate],
    [225,221,51,36,oxide],[216,226,59,35,plate],
    [202,235,76,30,bronze],[190,238,89,26,oxide],
    [171,247,103,22,bronze],[151,252,110,0,umber]],13)
  for(const [x,y,z,w] of [[250,210,27,38],[223,221,53,38],[194,237,83,31]]){
    line([[x+12,y-6,z-13,0,umber],[x+7,y-4,z-7,w-1,oxide],
      [x+3,y-1,z-3,w,fire],[x-2,y+1,z+2,w-1,bronze],
      [x-6,y+3,z+6,w,plate],[x-10,y+5,z+10,w-3,oxide],
      [x-16,y+7,z+15,0,socket]],12)
  }
  lathe([[163,286,108,0,0,umber],[163,280,111,25,21,bronze,-2],
    [165,268,114,38,23,oxide,-4],[163,246,117,43,26,plate,-5],
    [166,229,117,39,26,oxide,-6],[160,221,117,27,21,bronze,-8],
    [155,211,111,0,0,umber]],13)
  const fingers=[
    [[156,256,122],[127,244,126],[103,236,132],[81,239,141],[70,253,149]],
    [[157,247,118],[138,225,123],[123,205,128],[111,194,137],[94,204,147]],
    [[169,246,117],[175,222,121],[173,198,126],[169,176,134],[152,173,148]],
    [[173,255,114],[191,264,122],[207,272,134],[219,281,143],[219,301,151]]]
  for(const [p0,p1,p2,p3,p4] of fingers){
    for(const [j,[a,b]] of [[p0,p1],[p1,p2],[p2,p3],[p3,p4]].entries()){
      const A=q(...a),B=q(...b),dir=B.clone().sub(A).normalize(),r=14-j*1.45
      sweep([[A.clone().addScaledVector(dir,-4),0,umber],
        [A.clone().addScaledVector(dir,1),r*.91,oxide],
        [A.clone().addScaledVector(dir,4),r,fire],
        [A.clone().lerp(B,.66),r*.89,bronze],
        [B.clone().addScaledVector(dir,-2),r*.93,plate],
        [B.clone().addScaledVector(dir,2),r*.76,j===3?rose:umber],
        [B.clone().addScaledVector(dir,4),0,j===3?flash:socket]],8,front,metal)
    }
    stud(p1[0],p1[1],p1[2]+12,4.1)
  }
  // The other gauntlet crosses the chest, leaving the thumb above
  // three curled fingers. Broken ribs of metal peep through the crust.
  line([[411,192,2,0,socket],[427,210,3,32,bronze],
    [450,229,6,31,umber],[462,245,11,29,oxide],[473,257,19,33,plate],
    [482,270,30,36,oxide],[488,277,37,27,bronze],[495,286,44,0,umber]],12)
  line([[495,264,18,0,socket],[482,266,35,31,bronze],[474,269,55,33,oxide],
    [456,269,76,29,plate],[446,266,88,25,bronze],[423,263,94,22,oxide],
    [415,260,94,0,umber]],12)
  for(const [x,y,z] of [[460,268,72],[439,266,89]]){
    line([[x+9,y,z-8,0,bronze],[x+4,y,z-4,30,plate],
      [x+1,y,z-1,32,fire],[x-3,y,z+2,32,bronze],
      [x-7,y,z+5,31,oxide],[x-13,y,z+10,0,umber]],12)
  }
  line([[445,267,88,0,oxide],[426,264,97,24,plate,25],
    [410,257,101,25,bronze,30],[388,249,105,22,oxide,32],
    [375,243,109,17,bronze,31],[359,243,114,0,umber]],11)
  for(let j=0;j<3;j++){
    const x=364-8*sin(PI*j/2),y=228+j*18,z=119+4*j
    line([[x+50,y+17,z-17,0,oxide],[x+36,y+14,z-4,12,bronze],
      [x+29,y+10,z+1,11,fire],[x+22,y+8,z+2,9,umber],
      [x+11,y+3,z+3,11,plate],[x+6,y,z,10,fire],
      [x+2,y,z-4,9,bronze],[x+1,y+2,z-13,8,oxide],
      [x+2,y+5,z-22,0,umber]],8)
    stud(x+9,y+2,z+12,3.8)
  }
  line([[425,251,80,0,socket],[411,239,97,12,bronze],
    [402,225,101,12,oxide],[393,218,99,11,plate],
    [382,219,88,9,bronze],[378,226,78,0,oxide]],8)
  for(let j=0;j<23;j++){
    const a=j*2.41,t=j/24,w=6.7+3.8*sin(j*3.47)
    const x=466+17*cos(a),y=237+t*50,z=34+18*sin(a)
    crystal([469+.47*(x-466),y,24+.35*(z-34)],[x+16+1.3*w,y-11-1.7*w,z+19*sin(a)],w,5)
  }
  for(let j=0;j<16;j++){
    const a=j*1.37,w=5.8+2.5*sin(3.12*j+.42*a),t=j/15
    const x=393+t*29,y=256+17*cos(a),z=110+5*sin(a)
    crystal([x,y,z],[x+6,y-9,z+14+1.6*w],w,5)
  }
  for(let j=0;j<12;j++){
    const a=j*1.62,w=6+2*cos(a*3.1),t=j/11
    const x=436+t*33,y=264+20*sin(a),z=90+9*cos(a)
    crystal([x,264+9*sin(a),z-10],[x+9,y+16*sin(a),z+1.4*w],w,5)
  }
  // Follow the seams around the shoulder and elbow with chipped
  // crystals. A second, smaller vein runs down the left side seam.
  for(const [x,y,z] of [[245,187,23],[257,183,30],[266,174,21],[278,179,31],
    [283,187,33],[243,199,26],[232,209,36],[242,213,46],
    [196,219,89],[207,216,73],[211,205,67]]){
    const w=5+2*sin(x)
    crystal([x+6,y+11,z-7],[x-7,y-1.8*w,z+9],w,5)
  }
  for(let j=0;j<21;j++){
    const a=j*.26,h=sin(a),d=cos(a),w=6.8+3.1*sin(j*2.7)
    crystal([484,270+12*h,36+13*d],[495+2.6*w,263+(23+2*w)*h,36+(27+w)*d],w,5)
  }
  for(const [x,y,z] of [[310,255,48],[300,262,43],[296,274,36],[304,279,48],
    [301,291,43],[305,300,41],[289,312,28],[294,321,33],
    [291,349,31],[293,357,38],[289,364,49],[282,372,48],[277,381,47],
    [404,341,45],[408,351,48],[411,357,49],[414,364,53]]){
    const k=x>350?1:-1,w=4.7+1.8*cos(y)
    crystal([x-11*k,y,z-17],[x+9*k,y-3*w,z+18],w,5)
  }
  for(const [x,y,z] of [[148,242,139],[151,263,134],[164,271,134],
    [126,209,136],[175,210,139],[201,267,145],[188,245,135]]){
    stud(x,y,z,3.6)
  }

  // Seven lengths of patinated wire keep a fan of crystal blades
  // joined to the open palm. Each blade carries a suspended green fire.
  for(const [i,[x,y,r,h,k]] of [[46,286,9,34,16],[70,313,13,45,19],
    [96,338,14,53,16],[132,355,18,60,10],[182,353,15,54,-1],
    [215,338,14,46,-9],[242,319,9,29,-12]].entries()){
    const z=131+14*sin(i*.67-.14)
    const edge=(t,u,d)=>[x+t*k+u*r,y-h*t,z+d*r-t*5]
    const A=i===0?[73,249,146]:i===1?[110,239,133]:[84+i*20,i>4?266:252,132+i*.5]
    line([[...A,0,fir],[...edge(1.12,0,-.24),1.1,reef],
      [...edge(.93,0,-.23),1.4,malachite],[...edge(.39,0,-.15),0,fir]],4)
    const blade=[[vertex(q(...edge(-1,0,-.34)),sea)]]
    for(const [j,[t,w,d,c]] of [[-.72,.31,.34,fir],[-.54,.67,.42,oxide],
      [-.31,.61,.56,sea],[-.09,1,.76,malachite],[.19,.92,.75,oxide],
      [.34,.63,.54,sea],[.57,.52,.39,fir],[.83,.21,.17,oxide]].entries()){
      blade.push(ring(7,(a,b)=>{
        const s=sin(a),m=cos(a),f=.28*sin(i*2.1+j*1.48+b)
        return vertex(q(...edge(t+.053*s,w*(s+f),d*m-.21)),
          b%3?c:reef,.78+.29*m-.18*s+.27*sin(a*3.4+j*1.86))
      }))
    }
    blade.push([vertex(q(...edge(1,0,-.26)),bronze)])
    loft(blade)
    crystal(edge(-.39,-.17,.38),edge(.46,.02,.42),r*.52,6)
    crystal(edge(-.27,.31,.1),edge(.18,.55,.66),r*.18,5)
  }
  return finish(.87185,1,.44142)
}
