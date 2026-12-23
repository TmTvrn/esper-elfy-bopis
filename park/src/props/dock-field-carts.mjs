// Two hover-pad field carts at the dock, the spotter beside them and the trim on the parked truck. Coordinates: x, height, north.
import {cos,sin} from '../core/scene-context.mjs'
import * as T from 'three'
import {randomAt} from '../core/random.mjs'
import {tau} from '../core/math.mjs'

const PI=Math.PI
const QY=new T.Vector3(0,1,0), QZ=new T.Vector3(0,0,1)

export function buildDockFieldCarts({glow,add,sign}){
 // Local enamel, metal and wood are all one faceted mesh per vehicle. The rings
 // below share a profile for turned parts, without the caps between layers.
 {
  const forest='#125344',pine='#092e32',leaf='#cbe42a',lemon='#fff874',iron='#393449',
        smoke='#1a1729',rim='#ffebd4',silver='#b0b3c4',brass='#ffb735',mint='#90ffca'
  const colors=new Map(),shadePos=[],shadeInk=[]
  function batch(cx,cz,a,base){
   const xyz=[],rgb=[],world=([x,y,z])=>[cx+x*cos(a)-z*sin(a),base+y,cz+x*sin(a)+z*cos(a)]
   function vertex(p,c,k=1){
    const [x,y,z]=world(p)
    if(!colors.has(c))colors.set(c,new T.Color(c))
    const v=colors.get(c)
    xyz.push(x,y,-z);rgb.push(v.r*k,v.g*k,v.b*k)
   }
   function tri(p,q,r,c,d=c,e=d,k=1){
    vertex(p,c,k);vertex(q,d,k);vertex(r,e,k)
   }
   function quad(p,q,r,s,c,d=c,k=1){
    tri(p,q,r,c,c,d,k);tri(p,r,s,c,d,d,k)
   }
   function slab(x,y,z,w,h,d,c,top=c){
    const p=(i,v)=>[x+w*(i%4===0||i%4===3?-.5:.5),y+h*v,z+d*(i%4<2?-.5:.5)]
    for(let i=0;i<4;i++)quad(p(i,-.5),p(i+1,-.5),p(i+1,.5),p(i,.5),c,top,[.96,.84,.61,.72][i])
    for(const v of [-.5,.5])quad(p(0,v),p(1,v),p(2,v),p(3,v),v>0?top:c,v>0?top:c,v>0?1.1:.45)
   }
   function turn(x,y,z,rows,n=8,axis='y'){
    let prev
    for(const [h,w,d,c] of rows){
     const points=Array.from({length:n},(_,i)=>{
      const u=w*cos(i*tau/n),v=d*sin(i*tau/n)
      return axis==='y'?[x+u,y+h,z+v]:axis==='x'?[x+h,y+v,z+u]:[x+u,y+v,z+h]
     })
     if(prev)for(let i=0;i<n;i++){
      const j=(i+1)%n,t=(i+.5)*tau/n,k=.78+.22*cos(t+(axis==='y'?1.8:-1.95))
      if(prev.w)tri(prev.points[i],prev.points[j],points[j],prev.c,prev.c,c,k)
      if(w)tri(prev.points[i],points[j],points[i],prev.c,c,c,k*.97)
     }
     prev={points,c,w}
    }
   }
   const jewel=(x,y,z,w,h,d,c,cap=rim,n=6)=>turn(x,y,z,[[-h,0,0,c],[-h*.15,w,d,c],[h*.55,w*.62,d*.62,cap],[h,0,0,cap]],n)
   // Parallel-transport the section around the actual bend to keep elbows closed.
   function pipe(path,r,c,n=5){
    let u,prev
    const pts=path.map(p=>new T.Vector3(...p))
    pts.forEach((p,j)=>{
     const v=(pts[j+1]||p).clone().sub(pts[j-1]||p).normalize()
     if(!u)u=Math.abs(v.y)<.91?QY:QZ
     const w=new T.Vector3().crossVectors(v,u).normalize()
     u=new T.Vector3().crossVectors(w,v)
     const ring=Array.from({length:n},(_,i)=>p.clone().addScaledVector(u,r*cos(i*tau/n)).addScaledVector(w,r*sin(i*tau/n)))
     if(prev)ring.forEach((pt,i)=>{
      const b=(i+1)%n,f=.76+.28*(pt.y-p.y-.38*(pt.z-p.z))/r
      quad(prev[i].toArray(),prev[b].toArray(),ring[b].toArray(),pt.toArray(),c,c,f)
     })
     prev=ring
    })
   }
   // Alpha falloff preserves the pedestrian paint. The white boundary runs above the pool.
   function shadow(x,y,z,w,d,glow=false){
    function point(t,r,c,alpha){
     const [X,Y,Z]=world([x+r*w*cos(t),y,z+r*d*sin(t)]),v=new T.Color(c)
     shadePos.push(X,Y,-Z);shadeInk.push(v.r,v.g,v.b,alpha)
    }
    for(let i=0;i<14;i++){
     const u=i*tau/14,v=(i+1)*tau/14
     const tint=glow?mint:'#1d1437'
     point(u,0,tint,glow?.93:.76);point(u,.62,tint,glow?.78:.58);point(v,.62,tint,glow?.78:.58)
     point(u,.62,tint,glow?.78:.58);point(u,1,tint,0);point(v,1,tint,0)
     point(u,.62,tint,glow?.78:.58);point(v,1,tint,0);point(v,.62,tint,glow?.78:.58)
    }
   }
   const finish=name=>bake(name,xyz,rgb)
   return {tri,quad,slab,turn,jewel,pipe,shadow,finish,world}
  }
  function bake(name,xyz,rgb,transparent=false){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,transparent?4:3))
   const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent,depthWrite:!transparent}))
   m.name=name;add('Site',m)
  }
  function lift(f,x,s,hero){
   const {turn,quad,pipe,shadow,slab}=f,z=.87*s,n=hero?14:10
   shadow(x,.009,z,.73,.56)
   shadow(x,.014,z,.4,.235,true)
   turn(x,0,z,[[.178,0,0,mint],[.178,.35,.23,mint],[.2,.41,.28,'#43dbbc'],
    [.218,.46,.31,smoke],[.269,.55,.36,iron],[.277,.565,.38,'#cb6622'],[.321,.565,.38,brass],
    [.331,.546,.366,lemon],[.338,.542,.362,smoke],[.405,.455,.31,'#48445b'],
    [.44,.325,.205,'#585568'],[.457,.18,.14,iron],[.457,0,0,smoke]],n)
   slab(x,.479,z,.26,.07,.21,smoke,iron)
   pipe([[x,.48,s*.91],[x,.55,s*.91],[x,.641,s*.74],[x,.65,s*.59]],.112,silver,6)
   slab(x,.52,s*1.005,.126,.036,.018,iron)
   const profile=[[-.5,.568],[-.37,.731],[.355,.731],[.5,.568]]
   for(let j=1;j<4;j++){
    const p=(i,t,d)=>[x+profile[i][0],profile[i][1]+t,s*d]
    quad(p(j-1,.062,.72),p(j,.062,.72),p(j,.062,1.08),p(j-1,.062,1.08),silver,rim)
    quad(p(j-1,-.062,1.08),p(j,-.062,1.08),p(j,.062,1.08),p(j-1,.062,1.08),'#818097',silver)
    quad(p(j-1,-.062,.72),p(j,-.062,.72),p(j,-.062,1.08),p(j-1,-.062,1.08),iron)
   }
   if(hero)for(let j=-5;j<=5;j++){
    const u=x+j*.061,a=j%2?.016:-.016
    for(const v of [.699,.753]){
     const p=(dx,dy)=>[u+dx,v+dy,s*1.083]
     quad(p(-a,-.021),p(.008,0),p(a,.021),p(-.008,0),'#777389',rim)
    }
   }
  }
  function badge(f,x,y,z,r,axis='x',s=1){
   const {turn,pipe,tri,jewel}=f
   turn(x,y,z,[[0,r,r,iron],[s*.025,r,r,silver],[s*.04,.86*r,.86*r,rim],[s*.041,.8*r,.8*r,pine],[s*.043,0,0,smoke]],12,axis)
   const p=(u,v)=>axis==='x'?[x+.045*s,y+r*v,z+r*u]:[x+r*u,y+r*v,z+.045*s]
   pipe([p(0,-.45),p(0,.37)],.057*r,leaf,4)
   for(const side of [-1,0,1]){
    const a=p(.12*side,side?-.14:.12),b=p(.55*side,side?.36:.7)
    const u=.36*side,h=side?.09:.4
    tri(a,p(u-.16,h+.1*side),b,'#66a51c',leaf,lemon)
    tri(a,p(u+.16,h-.1*side),b,leaf,lemon,leaf)
   }
   jewel(...p(0,-.48),.113*r,.175*r,.113*r,'#ff831a',lemon,5)
  }
  function cab(f,hero){
   const {pipe,slab,turn,quad,jewel,tri}=f
   slab(1.16,.757,0,1.23,.053,1.42,iron,smoke)
   slab(1.96,.987,0,.27,.5,1.36,pine,forest)
   slab(2.09,.802,0,.126,.132,1.45,'#6c941f',leaf)
   slab(2.16,.8,0,.012,.023,1.19,rim)
   for(const s of [-1,1]){
    const v=s*.69
    slab(1.92,.986,v,.34,.52,.088,'#79a314',leaf)
    slab(2.135,.807,v,.075,.144,.11,silver,rim)
    turn(2.074,.967,s*.472,[[0,.126,.121,smoke],[.049,.126,.121,iron],[.065,.11,.108,brass],
      [.07,.087,.087,'#d9690e'],[.106,.076,.076,'#ffaf21'],[.121,0,0,'#fff7bb']],10,'x')
    jewel(2.18,1.001,s*.472-.025,.012,.025,.021,'#fffec5','#ffffff',4)
    quad([1.75,1.23,v],[2.095,1.23,v],[2.095,1.345,v*.72],[1.75,1.345,v*.72],leaf,'#f5f957')
    for(const x of [1.751,2.096])tri([x,1.228,v],[x,1.228,v*.72],[x,1.345,v*.72],forest,pine,leaf)
    slab(1.188,.787,v,1.12,.045,.125,iron,silver)
    for(let j=0;j<7;j++)slab(.78+j*.136,.815,v,.054,.012,.078,silver,rim)
   }
   slab(1.93,1.277,0,.343,.127,1.01,forest,leaf)
   slab(1.925,1.35,0,.36,.03,.998,leaf,lemon)
   badge(f,2.09,1.15,0,.185)
   // Upholstery bolsters, gold webbing on spruce backing, and lap latch.
   const yolk='#ffcc12',ochre='#d77612'
   slab(.973,.883,0,.58,.18,.609,smoke,iron)
   slab(.979,.983,0,.619,.07,.66,iron,smoke)
   slab(1.025,1.071,0,.559,.135,.515,ochre,yolk)
   for(let j=0;j<4;j++)slab(.855+j*.126,1.143,0,.114,.024,.48,'#ea9915','#ffdb27')
   slab(.718,1.393,0,.11,.633,.52,ochre,yolk)
   for(let j=0;j<4;j++)slab(.795,1.236+j*.126,0,.08,.116,.423,ochre,yolk)
   for(const s of [-1,1]){
    pipe([[1.306,1.067,s*.257],[1.24,1.097,s*.293],[.823,1.097,s*.29],[.765,1.17,s*.29],[.711,1.61,s*.273],[.723,1.677,s*.215]],.084,yolk,7)
    pipe([[.72,1.66,s*.108],[.7,1.84,s*.108]],.019,silver)
    const belt=[[.708,1.72,.177],[.872,1.679,.176],[.89,1.22,.15],[.967,1.165,.123],[1.136,1.164,.04]]
    for(const [r,l,c] of [[.049,0,pine],[.029,.006,'#ffdc1b']]){
     const p=(j,u)=>{const [x,y,z]=belt[j];return [x+l,y+l,(z+u*r)*s]}
     for(let j=1;j<belt.length;j++)quad(p(j-1,-1),p(j-1,1),p(j,1),p(j,-1),c)
    }
    slab(.903,1.465,s*.165,.031,.083,.09,iron,brass)
    slab(.925,1.465,s*.165,.016,.047,.056,yolk,lemon)
    pipe([[1.52,.772,.15*s],[1.566,.91,s*.15]],.018,iron,4)
    slab(1.533,.909,s*.15,.054,.118,.125,iron,silver)
    for(let j=0;j<3;j++)slab(1.502,.866+j*.037,s*.15,.02,.014,.102,smoke)
   }
   slab(1.136,1.189,0,.117,.054,.135,iron,rim)
   slab(1.136,1.22,0,.043,.012,.086,smoke)
   turn(.7,1.842,0,[[-.12,0,0,ochre],[-.094,.113,.193,ochre],[.071,.115,.193,yolk],[.12,.089,.155,lemon],[.12,0,0,yolk]],8)
   // Raked column and steering wheel. The three spokes share its tilted plane.
   const hub=[1.422,1.489,.109],wheel=t=>[hub[0]+.16*sin(t),hub[1]+.124*sin(t),hub[2]+.194*cos(t)]
   pipe([[1.752,.91,.109],hub],.047,smoke,7)
   pipe(Array.from({length:17},(_,j)=>wheel(j*tau/16)),.025,iron,6)
   for(let i=0;i<3;i++)pipe([hub,wheel(i*tau/3-.27)],.018,silver,4)
   jewel(...hub,.066,.054,.065,smoke,iron)
   turn(1.744,1.348,-.32,[[0,.081,.081,iron],[-.061,.081,.081,smoke],[-.069,.065,.065,silver],[-.071,0,0,rim]],9,'x')
   pipe([[1.665,1.333,-.347],[1.665,1.389,-.29]],.007,'#fc3340',4)
   for(const s of [-1,1]){
    const loop=[[.539,.81],[.528,1.92],[.55,2.09],[.606,2.209],[.72,2.32],[.868,2.366],[1.345,2.366],[1.48,2.319],[1.603,2.211],[1.695,2.061],[1.752,1.858],[1.789,1.25]]
    const path=loop.map(([x,y])=>[x,y,s*.652])
    pipe(path,.055,forest,hero?8:6)
    for(const i of [1,5,6,10]){
     const [x,y,z]=path[i],u=i===5||i===6?.039:0,v=u?0:.039
     pipe([[x-u,y-v,z],[x+u,y+v,z]],.067,silver,7)
     jewel(x,y,z+s*.066,.014,.014,.008,iron,rim,4)
    }
    slab(.532,.931,.65*s,.147,.257,.152,pine,forest)
   }
   for(const x of [.863,1.341])pipe([[x,2.356,-.65],[x,2.356,.65]],.038,pine,6)
  }
  function cargo(f,hero){
   const {slab,pipe,turn,quad,tri,jewel}=f
   const wood='#bc6438',honey='#f9ac57',cord='#ffe635',sea='#12c8b0'
   function handle(x,y,z){
    slab(x,y,z,.306,.097,.034,'#9f531b',brass)
    slab(x,y,z-.02,.243,.06,.023,smoke,iron)
   }
   // The tied chest sits behind a tilted open tray. A second crew returns empty.
   if(!hero){
    slab(-1.427,1.024,0,.822,.548,1.39,wood,honey)
    slab(-1.43,1.38,0,.86,.183,1.43,pine,forest)
    handle(-1.43,1.383,-.723)
    turn(-.32,.75,0,[[0,.37,.37,pine],[.66,.33,.33,sea],[.7,.36,.36,leaf],[.724,.3,.3,forest],[.724,0,0,pine]],9)
    return
   }
   for(const [x,z,w,d,h] of [[-1.483,-.4,.691,.716,1.855],[-1.09,.337,1.205,.702,1.999]]){
    slab(x,(h+.75)/2,z,w,h-.75,d,wood,honey)
    slab(x,h-.124,z,w+.023,.23,d+.036,pine,'#326952')
    slab(x,h+.024,z,w+.035,.07,d+.043,pine,forest)
    handle(x,h-.124,z-d*.5-.036)
    for(const side of [-1,1]){
     slab(x+side*(.5*w-.037),h+.012,z,.097,.102,d+.052,'#a46324',brass)
     jewel(x+side*(.5*w-.037),h+.012,z-d*.5-.029,.019,.019,.012,smoke,rim,4)
    }
   }
   slab(-.789,1.179,-.391,.659,.863,.743,wood,'#934331')
   slab(-.789,1.61,-.391,.695,.142,.768,'#783727',honey)
   handle(-.79,1.606,-.77)
   for(let j=0;j<3;j++){
    const z=-.642+j*.185,y=1.66+j*.082
    slab(-.788,y,z,.646,.124,.199,wood,smoke)
    for(let i=0;i<4;i++)jewel(-1.019+i*.154,y+.073,z,.078,.102,.089,i<2?'#04a5ac':'#fa5752',i<2?mint:'#ffca7c',5)
   }
   for(const x of [-1.116,-.79,-.46]){
    const p=(y,z)=>[x,y,z]
    quad(p(1.636,-.761),p(1.636,-.063),p(1.963,-.063),p(1.733,-.761),'#4a2325',honey)
    pipe([p(1.733,-.76),p(1.963,-.063)],.016,honey,4)
   }
   const strap=[[-.928,1.282],[-.928,1.554],[-.76,1.91],[-.036,1.91],[.034,2.062],[.71,2.062],[.922,1.532],[.922,1.303]]
   for(let j=1;j<strap.length;j++){
    const p=(i,u)=>[-1.694+u,strap[i][1],strap[i][0]]
    quad(p(j-1,-.056),p(j-1,.056),p(j,.056),p(j,-.056),'#f4b211',cord)
   }
   slab(-1.694,1.485,-.946,.143,.157,.06,iron,silver)
   slab(-1.694,1.48,-.983,.107,.076,.019,'#ffb817',lemon)
   slab(-1.694,1.39,-.973,.106,.038,.049,iron,rim)
   // Milk-glaze irrigation tank, offset dosing pump and a hose hung on the pump.
   for(const [x,z,h,c,cap] of [[-.206,-.578,1.728,'#c89562','#fff3d1'],[.152,-.353,1.851,'#c53b1c','#ff9224']]){
    turn(x,0,z,[[.76,.191,.191,c],[h-.072,.196,.196,cap],[h,.117,.117,cap],[h+.023,.112,.112,c],[h+.026,0,0,c]],8)
    turn(x,h,z,[[0,.105,.105,smoke],[.072,.105,.105,silver],[.077,.077,.077,rim],[.08,0,0,iron]],7)
   }
   pipe([[.152,1.912,-.353],[.152,2.001,-.353],[.101,2.034,-.353],[-.02,2.034,-.353],[-.02,2.008,-.353]],.021,brass)
   pipe(Array.from({length:16},(_,i)=>[.162+.128*cos(i*.8),1.55+.18*sin(i*.8),-.526-i*.009]),.026,pine)
   // Open vitrified carrier. Brass hoops and bright bevels imply clear sides
   // while leaving the stems visible without a second transparent material.
   const x=.126,z=.349
   turn(x,0,z,[[.752,.21,.21,forest],[1.522,.218,.218,sea],[1.56,.222,.222,brass],[1.57,0,0,forest]],10)
   for(const y of [1.61,1.865]){
    turn(x,y,z,[[0,.194,.194,brass],[0,.243,.243,'#a55820'],[.041,.243,.243,brass],[.047,.211,.211,lemon]],10)
   }
   for(const s of [-1,1]){
    slab(x+s*.221,1.758,z,.033,.245,.056,brass,rim)
    slab(x+s*.123,1.763,z-.181,.012,.251,.013,sea,'#fffde2')
    for(const l of [0,1]){
     const p=(u,v,d=0)=>[x+u*s*.791-d*.63,v,z+u*s*.63+d*.791]
     const points=[[0,1.56],[.02,1.831],[.052,1.952],[.126,2.026],[.215,2.053],[.279,2.045],[.328,2.006],[.342,1.928],[.303,1.861],[.233,1.847],[.187,1.901],[.195,1.952],[.227,1.967]]
     const at=(i,w)=>{const [u,v]=points[i];return p(l?.856*u:u,v+l*.161+w*.77,w+l*.04)}
     for(let j=1;j<points.length;j++){
      const k=j===points.length-1?.006:.046
      quad(at(j-1,-.046),at(j-1,.046),at(j,k),at(j,-k),'#147044',j<6?'#ace924':'#69bf23',j%2?.82:1.02)
      quad(at(j-1,-.047),at(j-1,-.038),at(j,-k+.009),at(j,-k),leaf,lemon)
     }
     if(!l){
      pipe([p(.226,1.965),p(.239,1.903)],.007,brass,3)
      jewel(...p(.239,1.899),.044,.063,.044,'#e37208',lemon)
     }
    }
   }
   pipe([[x,1.55,z],[x,2.182,z]],.018,'#7ab923')
   turn(x,0,z,[[2.076,0,0,'#9b1254'],[2.17,.09,.089,'#fa1779'],[2.258,.061,.06,'#ff7eb2'],[2.334,0,0,'#ffedef']],6)
   tri([x,2.33,z],[x-.017,2.17,z-.084],[x+.06,2.255,z-.05],'#ffffcd','#ff92c8','#fffdf5')
   pipe([[x,1.86,z-.2],[x,1.93,z-.245],[x+.1,1.77,z-.281]],.008,brass)
   slab(x+.095,1.739,z-.282,.147,.186,.014,'#f2c36f',rim)
   for(const s of [-1,1])tri([x+.093,1.695,z-.292],[x+.095+.044*s,1.783,z-.292],[x+.093,1.753,z-.292],pine,forest,forest)
  }
  function bed(f,s,a,hero){
   const {turn,world,slab,pipe,quad,tri,jewel}=f
   slab(-.751,.951,s*.837,2.409,.472,.079,pine,forest)
   slab(-.75,1.19,s*.842,2.39,.033,.09,pine,'#4a8860')
   for(let i=0;i<3;i++){
    const y=1.251+i*.092
    slab(-.75,y,s*.844,2.34,.086,.064,i===1?'#a75529':'#ad6034',i===1?'#dd8c46':'#efa750')
    if(hero)for(let j=0;j<8;j++){
     const x=-1.89+j*.266,h=y+.045*randomAt(i*8+j)-.025
     tri([x,h,s*.878],[x+.14,h+.013,s*.878],[x+.24,h+.005,s*.878],'#753524',j%2?'#d98132':'#ffb55c','#773925')
    }
   }
   slab(-.75,1.514,s*.84,2.44,.068,.091,pine,forest)
   for(const x of [-1.93,-1.034,-.072,.417]){
    const corner=x< -1.4||x>0
    slab(x,corner?1.151:1.366,s*.858,.077,corner?.772:.377,.094,'#739411',leaf)
    for(const y of [1.482,corner?.823:1.235])jewel(x,y,s*.913,.024,.025,.019,iron,rim,4)
   }
   slab(-.403,.805,s*.895,1.363,.188,.059,smoke,pine)
   sign('STILLGROVE',...world([-.403,.812,s*.928]),1.348,.188,pine,s>0?PI+a:a,'#ffeeda')
   badge(f,.243,1.034,.885*s,.123,'z',s)
   for(const x of [-1.837,.364]){
    pipe([[x,1.154,.92*s],[x-.048,.871,.937*s]],.016,silver,4)
    jewel(x,1.154,.929*s,.029,.029,.026,iron,rim,4)
   }
   slab(-.859,1.047,s*.88,1.859,.229,.048,pine,'#124435')
   // A bent roller bail with tufts, pivoted orange secateurs, and three inset markers.
   const p=(x,y,d=.954)=>[x,y,d*s]
   pipe([p(-1.76,1.071),p(-1.76,.954),p(-1.332,.954),p(-1.332,1.071)],.012,silver,4)
   pipe([p(-1.537,.96),p(-1.572,.841,1.003)],.024,'#45926a',5)
   turn(-1.543,1.064,s*.946,[[-.203,0,0,forest],[-.176,.085,.085,'#6e9815'],[-.047,.095,.095,leaf],
    [.027,.08,.08,'#95bf18'],[.181,.092,.092,leaf],[.191,0,0,'#70971a']],7,'x')
   if(hero)for(let j=0;j<12;j++){
    const x=-1.721+j*.027
    tri(p(x,1.01,1.018),p(x+.019,1.084+randomAt(j)*.077,1.043),p(x+.032,1.022,1.023),'#668308',j%2?leaf:lemon,'#9fca1d')
   }
   for(const k of [-1,1]){
    const point=(x,h)=>p(x,1.056+h*k)
    pipe([point(-1.26,.052),point(-1.2,.065),point(-1.125,.041),point(-1.057,0),point(-.99,-.052),point(-.921,-.067),point(-.87,-.051)],.021,silver,4)
    pipe([point(-1.273,.05),point(-1.201,.066),point(-1.145,.05)],.033,'#ff7516',5)
   }
   jewel(...p(-1.057,1.056,.971),.046,.042,.033,iron,rim)
   for(const x of [-.767,-.62,-.473]){
    turn(x,1.056,s*.913,[[0,.071,.094,smoke],[s*.023,.069,.088,brass],[s*.027,.059,.081,pine],[s*.054,.053,.068,'#cd6411'],[s*.074,0,0,lemon]],8,'z')
    jewel(x-.013,1.03,s*.983,.024,.026,.014,brass,'#ffff90',4)
    jewel(x+.016,1.094,s*.97,.011,.014,.009,rim,'#fffbea',4)
   }
   // Stitched grafting sheath, silver hook blade and binding twine.
   pipe([p(-.22,.931),p(-.278,1.076)],.045,'#a9532a',5)
   pipe([p(-.238,.933,1.002),p(-.295,1.075,1.002)],.006,'#ffba6c',3)
   pipe([p(-.28,1.083),p(-.324,1.148),p(-.383,1.149)],.022,silver,4)
   slab(-.266,1.068,s*.957,.098,.024,.088,brass)
   turn(-.03,1.057,s*.966,[[-.099,0,0,iron],[-.09,.087,.067,brass],[-.072,.064,.057,'#d83d45'],
    [.075,.069,.058,'#ff8064'],[.087,.084,.069,rim],[.091,0,0,brass]],7)
   if(hero)for(let i=0;i<5;i++)pipe([p(-.092,1.0+i*.028,1.011),p(.024,1.012+i*.028,1.018)],.006,'#ffb988',3)
  }
  function fieldCart(x,z,a,y,hero){
   const f=batch(x,z,a,y),{slab,pipe,jewel,shadow}=f
   shadow(0,.005,.08,2.682,1.392)
   slab(-.05,.611,0,3.926,.158,1.488,pine,forest)
   slab(-.039,.708,0,3.934,.076,1.644,forest,pine)
   slab(.459,1.136,0,.068,.796,1.616,pine,forest)
   slab(-1.95,.953,0,.086,.469,1.648,pine,forest)
   for(let j=0;j<3;j++)slab(-1.95,1.239+j*.095,0,.07,.084,1.632,'#ac5529','#f9a751')
   slab(-1.95,1.514,0,.095,.071,1.686,pine,forest)
   for(const s of [-1,1]){
    slab(-.059,.606,.739*s,3.903,.098,.071,'#67931a',leaf)
    slab(-.045,.546,.726*s,3.79,.018,.029,mint)
    for(const x of [-1.303,1.252])lift(f,x,s,hero)
    bed(f,s,a,hero)
    slab(-2.001,.809,.621*s,.042,.103,.202,'#d11738','#ff5943')
    slab(-2.003,.814,.429*s,.046,.066,.113,brass,lemon)
    pipe([[-2.003,.95,.741*s],[-2.003,1.384,.741*s]],.027,silver)
    for(const y of [.98,1.354])slab(-2.011,y,.745*s,.081,.074,.114,iron,rim)
   }
   badge(f,-1.994,1.041,0,.15,'x',-1)
   pipe([[-1.95,.685,0],[-2.32,.685,0]],.041,smoke)
   jewel(-2.313,.698,0,.066,.068,.064,silver)
   cab(f,hero)
   cargo(f,hero)
   f.finish(hero?'Stillgrove · propagation run':'Stillgrove · return run')
  }
  fieldCart(-88,58.7,0,.065,true)
  fieldCart(-105.6,71.2,PI/2+.06,.09,false)
  // A spotter just outside the hazard ring, between two beacons. All three
  // feet remain on the apron, clear of the road and the suspended pallet.
  {
   const f=batch(-86.144,64.612,-.29,.04),{turn,jewel,pipe,slab,quad,tri,shadow}=f
   const plum='#722866',lav='#df64ac',lime='#deff31',orange='#ff791b',jade='#1a9e65'
   shadow(0,.009,0,.643,.368)
   for(const [x,z] of [[-.22,-.114],[.22,-.114],[.03,.219]]){
    turn(x,0,z,[[0,.139,.137,smoke],[.092,.122,.146,plum],[.237,.098,.105,lav]],6)
   }
   turn(0,0,0,[[.116,0,0,smoke],[.18,.34,.265,plum],[.335,.396,.309,'#943780'],
    [.58,.36,.299,lav],[.966,.31,.267,plum],[1.257,.276,.259,lav],[1.308,0,0,lav]],10)
   turn(0,0,0,[[.274,.409,.328,'#5e7913'],[.35,.398,.331,lime],[.68,.395,.334,'#aec617'],
     [.844,.342,.301,lime],[.866,.304,.275,lemon]],10)
   turn(0,0,0,[[.408,.421,.362,'#612637'],[.518,.417,.36,'#9b512c']],10)
   slab(.22,.453,-.285,.169,.186,.114,'#873622','#da7b3a')
   slab(.22,.492,-.356,.178,.073,.035,'#9c502e')
   jewel(.22,.467,-.374,.031,.027,.023,brass)
   for(const s of [-1,1]){
    pipe([[.169*s,.835,-.255],[.222*s,.696,-.27],[.244*s,.519,-.263]],.031,rim,4)
    const x=-.073+.141*s
    jewel(x,1.07,-.244,.126,.132,.068,pine,smoke,7)
    jewel(x,1.071,-.288,.096,.108,.061,'#02dab6',mint,7)
    jewel(x-.031,1.103,-.347,.032,.037,.016,'#fffde9','#fff',5)
    pipe([[x-.103,1.181,-.277],[x,1.219,-.301],[x+.109,1.182,-.257]],.019,plum)
   }
   pipe([[-.126,.93,-.264],[-.079,.94,-.271],[-.027,.924,-.276]],.016,smoke)
   turn(0,0,0,[[1.162,.336,.317,'#b73421'],[1.24,.336,.314,orange],[1.35,.254,.239,'#ff9a25'],[1.379,.131,.139,brass]],10)
   turn(-.091,1.19,-.18,[[-.024,.344,.253,'#a43827'],[.026,.348,.249,orange],[.026,0,0,brass]],9)
   for(const s of [-1,0,1]){
    const tip=[.212*s,1.72-.119*Math.abs(s),.06],root=[s*.054,1.34,0]
    tri(root,[s*.136-.092,1.534,.021],tip,forest,jade,lemon)
    tri(root,[s*.136+.092,1.526,.062],tip,forest,leaf,mint)
   }
   pipe([[-.264,.713,0],[-.478,.852,0],[-.616,1.113,.042]],.088,plum,6)
   jewel(-.619,1.111,.043,.111,.135,.089,jade,leaf)
   pipe([[-.625,1.148,.035],[-.688,1.329,.042]],.039,leaf)
   jewel(-.543,1.126,.029,.071,.058,.065,jade,leaf)
   pipe([[.322,.74,-.162],[.205,.534,-.413],[-.178,.645,-.526]],.098,plum,7)
   jewel(-.158,.646,-.537,.121,.099,.079,jade,leaf)
   const screen=(u,v,d=0)=>[-.267+u-.55*v,.786+v,-.577-.08*v+d]
   quad(screen(-.132,-.153),screen(.132,-.153),screen(.132,.129),screen(-.132,.129),brass,lemon)
   tri(screen(-.132,.129),screen(.132,.129),screen(0,.222),leaf,lemon)
   quad(screen(-.105,-.13,-.01),screen(.105,-.13,-.01),screen(.105,.107,-.01),screen(-.105,.107,-.01),pine,forest)
   for(const s of [-1,1])tri(screen(0,-.093,-.017),screen(s*.085,.059,-.017),screen(.009*s,.026,-.017),mint,leaf,mint)
   f.finish('Stillgrove · freight spotter')
  }
  // Garnish the parked #22 only. The carriage, cable and all three truck
  // assemblies stay with their single source of dimensions in art-crew.
  {
   const f=batch(-93.45,58.45,PI,.115),{slab,turn,shadow,pipe,quad,jewel}=f
   shadow(-.091,.009,0,1.921,.987)
   for(const s of [-1,1]){
    slab(-1.469,.889,.644*s,.056,.721,.038,'#dd6618','#ffc332')
    slab(-.61,2.207,.557*s,.126,.151,.037,iron,silver)
    slab(-.166,2.33,.521*s,1.105,.063,.219,smoke,iron)
    slab(-.159,2.37,.595*s,1.109,.017,.087,silver)
    slab(.603,1.023,.906*s,1.12,.047,.022,'#ef7713','#ffdb45')
   }
   for(let j=0;j<3;j++){
    slab(-1.542,1.123+j*.046,0,.036,.024,.796,smoke,silver)
    slab(-1.549,.829-j*.049,0,.042,.023,.796,smoke,silver)
   }
   // Angled rear glazing reflections kept above the counterweight marks.
   slab(-.619,1.815,0,.009,.842,.918,'#1d243b','#457290')
   for(const dz of [-.24,.064]){
    const p=(y,z)=>[-.627,y,z+dz]
    quad(p(1.432,-.173),p(1.432,-.121),p(2.211,.21),p(2.211,.063),'#283b55','#76acc0')
   }
   turn(-.3,2.729,0,[[-.123,.119,.119,iron],[-.062,.124,.124,'#a7551d'],[.054,.113,.113,brass],[.099,0,0,lemon]],8)
   pipe([[-1.545,.68,.42],[-1.595,.68,.42]],.078,iron,6)
   slab(-2.45,.739,.828,.222,.364,.02,forest,pine)
   for(let i=0;i<3;i++)slab(-2.45,.651+i*.085,.843,.124,.039,.019,mint)
   jewel(-2.45,1.258,.781,.071,.073,.073,'#2ebebc',mint)
   f.finish('Stack Shift · charge bay trim')
  }
  bake('Field carts · reflected lift and contact',shadePos,shadeInk,true)
 }
}
