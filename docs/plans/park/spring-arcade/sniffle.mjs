// The tide-collector. Local X runs north across the cabinet, Z points into the aisle.
// The original cast, chimes, water games, signs and scheduled stock stay in place.
import * as T from 'three'
import {ctx,V,tau,cos,sin} from './model.mjs'

export function sniffle(){
 const floor=ctx.D.levels['0']+.08, group=ctx.group('details0')
 const paint={p:[],c:[],i:[]}, glass={p:[],c:[],i:[]}, guest={p:[],c:[],i:[]}
 let batch=paint, frame=(x,y,z)=>[x,y,z]
 const cache=new Map(), sides=[-1,1], pi=Math.PI
 const gold=0xffb039, sun=0xffee99, copper=0xb35a29, brown=0x66203a, ink=0x190f2c,
       cherry=0xc22b43, berry=0x84183c, plum=0x401239, cream=0xffefcf, pink=0xff7493,
       aqua=0x29f6ff, blue=0x1884b4, mist=0xe2ffff, white=0xffffff, violet=0xa470dc
 function colour(c){
   if(typeof c!=='number')return c
   if(!cache.has(c))cache.set(c,new T.Color(c))
   return cache.get(c)
 }
 const shade=(c,k)=>colour(c).clone().multiplyScalar(k)
 function vertex(point,c){
   const i=batch.p.length/3
   batch.p.push(...frame(...point))
   const {r,g,b}=colour(c)
   batch.c.push(r,g,b)
   return i
 }
 function face(pts,c){
   const n=batch.p.length/3
   pts.forEach((p,i)=>vertex(p,Array.isArray(c)?c[i]:c))
   for(let i=2;i<pts.length;i++)batch.i.push(n,n+i-1,n+i)
 }
 function seeThrough(draw){
   const prev=batch
   batch=glass
   draw()
   batch=prev
 }
 function mount(data,title,parent=group){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(data.p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(data.c,3))
   g.setIndex(data.i)
   const translucent=data===glass
   const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,
     transparent:translucent,opacity:translucent?.28:1,depthWrite:!translucent,forceSinglePass:true}))
   m.name=title
   m.rotation.y=pi/2
   m.position.copy(V(-35,floor,48.3))
   parent.add(m)
 }
 // Flat-sided lathe, with optional offsets for leaning figures and draped sleeves.
 function spin(x,y,z,rows,n=8){
   let last
   for(const [h,r,d,c,dx=0,dz=0] of rows){
     const ring=[]
     for(let i=0;i<n;i++){
       const a=tau*i/n
       ring.push([x+dx+r*cos(a),y+h,z+dz+d*sin(a)])
     }
     if(last)for(let i=0;i<n;i++){
       const j=(i+1)%n, a=tau*(i+.5)/n
       const f=.83-.24*cos(a)+.13*sin(a)+(i===n/4?.18:0)
       const lo=shade(last.c,f),hi=shade(c,f)
       if(last.r===0)face([last.ring[i],ring[i],ring[j]],[lo,hi,hi])
       else if(!r)face([last.ring[i],last.ring[j],ring[i]],[lo,lo,hi])
       else face([last.ring[i],last.ring[j],ring[j],ring[i]],[lo,lo,hi,hi])
     }
     last={ring,c,r}
   }
 }
 function bead(x,y,z,r,h,d,c,tip=c,n=6){
   spin(x,y,z,[[-h,0,0,shade(c,.47)],[-h*.18,r,d,c],[h*.56,r*.8,d*.8,tip],[h,0,0,shade(tip,1.3)]],n)
 }
 function drop(x,y,z,r,c=aqua,tip=mist){
   spin(x,y,z,[[-r,0,0,tip],[-r*.6,r*.83,r*.83,c],[r*.13,r,r,shade(c,.6)],[2.35*r,0,0,tip]],7)
   face([[x-.8*r,y,z+.55*r],[x-.22*r,y+.93*r,z+.59*r],[x-.42*r,y-.26*r,z+.94*r]],white)
 }
 function sparkle(x,y,z,r,c=cream){
   for(const s of sides){
     face([[x,y+r*s,z],[x-r*.15,y,z],[x+r*.15,y,z]],c)
     face([[x+r*.68*s,y,z],[x,y-r*.17,z],[x,y+r*.17,z]],c)
   }
 }
 function box(x,y,z,w,h,d,c,top=c){
   const a=x-w/2,b=x+w/2,l=y-h/2,u=y+h/2,f=z+d/2,k=z-d/2
   const front=[[a,l,f],[b,l,f],[b,u,f],[a,u,f]],back=front.map(([x,y])=>[x,y,k])
   face(front,[c,c,top,top]);face(back,shade(c,.7))
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     face([front[i],front[j],back[j],back[i]],shade(i===2?top:c,[.5,.67,1.25,1.02][i]))
   }
 }
 // A cut-out with actual returns. Used for the scroll, its lettering and brass shoes.
 function cut(points,z,depth,c,edge,tip=c){
   const flat=points.map(([x,y])=>new T.Vector2(x,y))
   const under=points.map(([x,y])=>vertex([x,y,z-depth],edge))
   const front=points.map(([x,y])=>vertex([x,y,z],colour(c).clone().lerp(colour(tip),.5+.45*sin(11*y))))
   for(const [a,b,d] of T.ShapeUtils.triangulateShape(flat,[])){
     batch.i.push(front[a],front[b],front[d],under[a],under[d],under[b])
   }
   for(let i=0;i<points.length;i++){
     const j=(i+1)%points.length
     const [x,y]=points[i],[u,v]=points[j]
     face([[x,y,z-depth],[u,v,z-depth],[u,v,z],[x,y,z]],edge)
   }
 }
 // Sweep five or six flat strips in one continuous bend. No new mesh per hose.
 function pipe(path,r,c,n=5){
   let last,axis
   for(let i=0;i<path.length;i++){
     const p=new T.Vector3(...path[i])
     const dir=new T.Vector3(...path[Math.min(i+1,path.length-1)])
       .sub(new T.Vector3(...path[Math.max(i-1,0)])).normalize()
     if(!axis)axis=Math.abs(dir.z)>.9?new T.Vector3(1,0,0):new T.Vector3(0,0,1)
     const cross=new T.Vector3().crossVectors(dir,axis).normalize()
     axis=new T.Vector3().crossVectors(cross,dir)
     const ring=[]
     for(let j=0;j<n;j++){
       const a=tau*j/n
       ring.push(p.clone().addScaledVector(axis,r*cos(a)).addScaledVector(cross,r*sin(a)).toArray())
     }
     if(last)for(let j=0;j<n;j++){
       const k=(j+1)%n
       face([last[j],ring[j],ring[k],last[k]],Array.isArray(c)?c[j%c.length]:shade(c,.85+.33*cos(tau*(j+.5)/n)))
     }
     last=ring
   }
 }
 const brass=[sun,gold,copper,0x884323,gold]
 function disc(x,y,z,w,d,c,edge=c,n=14){
   const centre=vertex([x,y,z],c)
   for(let i=0;i<n;i++)vertex([x+w*cos(tau*i/n),y,z+d*sin(tau*i/n)],edge)
   for(let i=0;i<n;i++)batch.i.push(centre,centre+i+1,centre+(i+1)%n+1)
 }
 function arc(x,y,z,r,h,start,end,n){
   return Array.from({length:n+1},(_,i)=>{
     const a=start+(end-start)*i/n
     return [x+r*cos(a),y+h*sin(a),z]
   })
 }
 function shell(x,y,z,r,c){
   for(let i=-2;i<=2;i++){
     const a=.5*i,h=r*(1-.17*Math.abs(i))
     const point=(dx,dy,dz)=>[x+sin(a)*dy+cos(a)*dx,y+cos(a)*dy-sin(a)*dx,z+dz]
     const rim=[point(0,0,0),point(-.22*r,.78*h,0),point(-.14*r,h,0),point(.1*r,h,0),point(.22*r,h*.76,0)]
     for(let j=0;j<5;j++)face([rim[j],rim[(j+1)%5],point(0,.6*h,r*.12)],[j<2?cream:c,c,j<2?c:shade(c,.58)])
   }
   bead(x,y,z+.009,r*.25,r*.17,.012,gold,sun)
 }

 // A pool of reflected light inside the walnut case, painted into a single gridded liner.
 for(let i=0;i<=16;i++)for(let j=0;j<=18;j++){
   const x=(i-8)*.0911,y=.082+j*.0951
   const glow=Math.exp(-((x/.32)**2+((y-.56)/.36)**2))
   const c=new T.Color(0x171334).lerp(colour(0x572585),Math.max(0,.8-y*.6))
     .lerp(colour(0x9efff1),glow).lerp(colour(0x4695bc),.52*Math.exp(-((x/.19)**2+((y-1.16)/.34)**2)))
   const a=vertex([x,y,-.231],c)
   if(i&&j)batch.i.push(a-20,a-1,a,a,a-19,a-20)
 }
 box(0,.083,0,1.46,.004,.45,0x502461,violet)
 disc(0,.086,0,.415,.223,ink,0x632873)
 spin(0,0,0,[[.087,.267,.199,plum],[.112,.278,.215,0x8d47bd],[.151,.258,.197,0xd395ee],[.157,.243,.193,gold],[.159,.17,.138,sun]],12)
 for(const x of sides)for(const z of sides){
   spin(x*.209,0,z*.181,[[.089,.033,.031,copper],[.108,.028,.026,gold],[.188,.008,.008,sun],[.211,0,0,gold]],7)
 }
 // The accessories pick out the original fists, eyes, pooling silver and the three little lenses.
 for(const s of sides){
   bead(.051*s,.718,.16,.009,.011,.007,white)
   bead(.087*s,.634,.149,.025,.012,.006,0xe68ac8,pink)
   bead(.111*s,.612,.118,.027,.032,.023,0x807fdf,0xc3dcff)
   pipe([[.117*s,.59,.108],[.111*s,.547,.09],[.09*s,.51,.06]],.021,0x9886df)
   for(let i=0;i<3;i++){
     const x=s*(.012+.033*i)
     face([[x-.025,.511,.116],[x,.42+i*.012,.141-i*.01],[x+.027,.514,.118]],[cream,0xdfaf9c,white])
   }
   pipe([[.025*s,.69,.162],[.053*s,.673,.164],[.08*s,.689,.154]],.004,mist,4)
 }
 bead(0,.523,.13,.018,.018,.01,gold,sun)
 for(const [x,y] of [[.065,.834],[0,1.016],[-.065,1.172]]){
   drop(x,y,.131,.032)
   sparkle(x-.025,y+.012,.159,.018,white)
 }
 spin(0,1.315,0,[[-.033,.118,.079,0x8c9ebe],[-.014,.247,.191,0x8caed6],[.002,.266,.202,mist],[.013,.248,.194,0xdceaff],[.03,.145,.103,white]],14)
 for(const x of [-.17,.14])sparkle(x,1.319,.161,.035,white)
 for(let i=0;i<7;i++){
   const a=-pi*.4+i*pi*.8/6,x=.6*sin(a),y=1.55-.1*cos(a*1.4)
   pipe([[x,1.795,-.038],[x,y,-.038]],.006,brass)
   bead(x,y,-.038,.032,.035,.032,0xbe94e1,cream)
   bead(x-.012,y+.01,-.01,.009,.008,.005,white)
 }
 for(let i=0;i<17;i++){
   const x=(i%2?1:-1)*(.22+.371*(.5+.5*cos(i*8.6)))
   sparkle(x,.34+(i*.413)%1.05,-.221,i%3?.012:.023,i%3?0x79b9df:cream)
 }

 // Brass heels, inlaid stiles, violet recess and a matching finished back on the water side.
 box(0,.935,-.321,1.465,1.732,.021,plum,berry)
 shell(0,.59,-.336,.55,0xe4afd4)
 box(0,.048,.253,1.45,.096,.069,brown,cherry)
 box(0,.106,.262,1.38,.018,.062,copper,sun)
 for(const s of sides){
   box(s*.74,.93,.241,.123,1.73,.081,0x5e122b,cherry)
   box(s*.743,.976,.285,.068,1.61,.013,berry,0xf4593f)
   box(s*.68,.942,.265,.021,1.65,.065,copper,sun)
   box(s*.789,.952,.29,.018,1.66,.016,copper,gold)
   box(s*.724,.928,-.01,.019,1.711,.444,0x542553,0x361d45)
   box(s*.71,.925,-.336,.025,1.716,.018,copper,gold)
   for(const h of [.195,1.725]){
     const sign=h<1?1:-1
     cut([[.56,-.091],[.607,-.125],[.809,-.125],[.809,.106],[.759,.145],[.69,.052],[.65,.015]].map(([x,y])=>[s*x,h+y*sign]),.31,.046,gold,copper,sun)
     bead(s*.744,h-.036*sign,.324,.041,.041,.025,copper,sun,8)
     pipe([[s*.731,h-.049*sign,.348],[s*.757,h-.023*sign,.348]],.005,brown,4)
   }
   for(const z of [-.21,.223])
     spin(s*.723,0,z,[[.002,.124,.115,copper],[.025,.119,.116,gold],[.12,.078,.089,copper],[.155,.093,.098,sun]],6)
   shell(s*.57,.034,.317,.109,0xe698c8)
 }
 // Scallop fan: seven separately folded panes with a dark return and a shared golden light.
 for(let i=-3;i<=3;i++){
   const mid=.366*i,h=.745-.022*Math.abs(i)
   const fan=(k,r,z)=>[.95*sin(mid+k*.183)*r,2.234+cos(mid+k*.183)*r,z]
   const rim=[fan(-1,h-.113,.103),fan(-.75,h-.038,.106),fan(-.36,h-.007,.11),fan(0,h,.116),
     fan(.36,h-.007,.11),fan(.75,h-.038,.106),fan(1,h-.113,.103)]
   const hue=i%2?0xff9b4e:0xfa4e89
   const root=fan(0,.035,.15),peak=fan(0,h*.62,.196)
   for(let k=0;k<6;k++){
     face([rim[k],rim[k+1],peak],[hue,shade(hue,k%2?1.34:.96),k<3?sun:0xffaf7d])
     face([rim[k],rim[k+1],fan(0,.01,.05)],[berry,pink,copper])
   }
   for(const edge of [rim[0],rim[6]])face([root,edge,peak],[white,hue,sun])
   pipe([root,...rim,root],.019,brass)
 }
 const outline=[[0,2.411],[.25,2.393],[.374,2.422],[.488,2.375],[.555,2.313],[.702,2.285],[.787,2.211],[.81,2.086],[.769,1.96],[.692,1.884],[.524,1.882],[.388,1.912],[.295,1.855],[.237,1.82],[0,1.811]]
 const scroll=outline.concat(outline.slice(1,-1).reverse().map(([x,y])=>[-x,y]))
 cut(scroll,.312,.36,0x310e2c,berry,0x6b1741)
 pipe([...scroll,scroll[0]].map(([x,y])=>[x,y,.317]),.024,brass)
 for(const s of sides){
   shell(s*.702,1.917,.336,.136,0xd377da)
   pipe([[s*.025,2.398,.338],...arc(s*.155,2.443,.338,.051,.052,-1.9,.96,6)],.017,brass)
 }
 drop(0,2.513,.317,.145,0x06dced,0xbaffff)
 sparkle(-.104,2.547,.408,.07,white)
 // Hand-cut book serifs. Unit height 10 with separate side bearings, set on a shallow arch.
 const glyph={
   S:[[8,10],[8,6.8],[7,6.8],[6,8.28],[3.2,8.38],[2.63,7.35],[3.26,6.7],[6.5,5.48],[8,4.18],[8,1.89],[6.36,.29],[4.3,-.19],[1.5,.26],[0,0],[0,3.43],[1,3.43],[2.2,1.83],[5,1.75],[5.67,2.72],[5,3.65],[1.39,5.02],[.1,6.55],[.26,8.58],[2,9.92],[4.26,10.22],[6.67,9.71]],
   N:[[0,0],[0,1],[1,1.4],[1,8.55],[0,9],[0,10],[3.3,10],[7,4],[7,8.55],[6,9],[6,10],[10,10],[10,9],[9,8.6],[9,0],[7,0],[3,6.22],[3,1.38],[4,1],[4,0]],
   I:[[0,0],[0,1],[1.3,1.45],[1.3,8.55],[0,9],[0,10],[5,10],[5,9],[3.7,8.55],[3.7,1.45],[5,1],[5,0]],
   F:[[0,0],[0,1],[1,1.42],[1,8.53],[0,9],[0,10],[8,10],[8,6.88],[7,6.88],[6.3,8.34],[3.4,8.34],[3.4,5.9],[4.72,5.9],[5.3,6.5],[6,6.5],[6,3.6],[5.2,3.6],[4.7,4.23],[3.4,4.23],[3.4,1.4],[4.6,1],[4.6,0]],
   L:[[0,0],[0,1],[1,1.38],[1,8.52],[0,9],[0,10],[4.7,10],[4.7,9],[3.4,8.5],[3.4,1.65],[6,1.65],[7,3.3],[8,3.3],[7.7,0]],
   E:[[0,0],[0,1],[1,1.52],[1,8.55],[0,9],[0,10],[8,10],[8,7],[7,7],[6,8.34],[3.35,8.34],[3.35,5.96],[4.8,5.96],[5.26,6.61],[6,6.61],[6,3.5],[5.26,3.5],[4.8,4.22],[3.35,4.22],[3.35,1.67],[6,1.67],[7,3.3],[8,3.3],[8,0]]
 }
 let bx=-31.7
 for(const ch of 'SNIFFLE'){
   const w=Math.max(...glyph[ch].map(([u])=>u))
   const pts=glyph[ch].map(([u,v])=>{
     const x=(bx+u)*.0194
     return [x+.23*x*(v-5)*.019,2.086+v*.0215-.24*x*x]
   })
   cut(pts,.362,.052,0xffdf9f,0xb85731,white)
   bx+=w+1.4
 }
 const emblem=ctx.groups.detailsG?.getObjectByName('Cabinet 13')
 if(emblem){
   const badge=new T.Mesh(new T.PlaneGeometry(.636,.225),emblem.material)
   badge.name='Sniffle · Cabinet 13'
   badge.position.copy(V(-34.619,floor+1.965,48.3))
   badge.rotation.y=pi/2
   group.add(badge)
 }

 // Each metering tower drips into its own catch cup. A narrow coloured core
 // under a wider glass bend keeps the return path readable against the sea.
 const hose=[mist,blue,0x056b9d,0x0954a0,aqua,0x5efded]
 for(const s of sides){
   const x=.975*s, z=.093
   const path=(s<0?[[1.712,.824,-.15],[1.48,.824,-.15],[1.39,.873,-.15],[1.35,1.04,-.15],[1.34,1.47,-.12],[1.29,1.616,-.1],[1.2,1.695,-.07],[.782,1.695,-.07]]:
     [[1.12,.788,-.233],[1.136,1.012,-.233],[1.237,1.174,-.212],[1.341,1.26,-.175],[1.4,1.401,-.122],[1.354,1.57,-.07],[1.224,1.695,-.07],[.782,1.695,-.07]]).map(([u,y,z])=>[s*u,y,z])
   seeThrough(()=>pipe(path,.071,mist,7))
   pipe(path,.047,hose,6)
   for(const [a,y,d] of path.slice(1,-1))bead(a,y+.008,d+.044,.014,.017,.014,mist)
   pipe([[x,2.499,z],[x,2.593,z],[s*.914,2.641,z],[s*.832,2.641,z],[s*.761,2.556,z],[s*.761,2.176,z]],.029,brass)
   for(const h of [1.306,1.706,2.1])pipe([[s*.74,h,.035],[x,h,.08]],.054,brass)
   for(const [y,r] of [[1.167,.13],[1.463,.167],[1.595,.061],[1.792,.177],[2.482,.177]]){
     spin(x,y,z,[[-.041,.8*r,.8*r,copper],[-.022,r,r,gold],[.019,r,r,sun],[.03,.82*r,.82*r,copper]],10)
   }
   spin(x,0,z,[[1.606,.036,.036,copper],[1.699,.061,.061,sun],[1.78,.15,.15,gold]],10)
   seeThrough(()=>spin(x,0,z,[[1.176,.107,.107,mist],[1.455,.149,.149,aqua],[1.481,0,0,aqua],[1.8,.149,.149,mist],[2.48,.149,.149,mist]],10))
   for(const [a,b] of [[1.218,1.419],[1.831,2.45]]){
     pipe([[x-.094,a,z+.088],[x-.105,b,z+.104]],.008,mist,4)
     for(let j=0;j<(a>1.4?8:3);j++)box(x+.063,a+.06+j*.068,z+.142,j%2?.081:.049,.011,.008,cream)
   }
   spin(x,0,z,[[1.182,.085,.085,blue],[1.342,.118,.118,aqua],[1.369,0,0,mist]],9)
   pipe([[x,1.599,z],[x,1.339,z]],.022,hose)
   for(let j=0;j<6;j++)bead(x+.08*cos(j*4.1),1.394+.046*sin(j*1.4),z+.082,.016,.024,.015,aqua,mist)
   const y=s<0?2.205:1.965
   spin(x,0,z,[[1.814,.126,.126,blue],[y-.052,.126,.126,0x39dedc],[y-.04,0,0,mist]],9)
   bead(x,y,z,.126,.129,.126,s<0?berry:0xee671e,s<0?0xff4fbb:gold,8)
   sparkle(x-.067,y+.05,z+.121,.039)
 }
 // Counterweighted lever above the valve box in the gap to the left.
 box(-1.036,.235,.058,.462,.423,.468,brown,berry)
 box(-1.036,.443,.056,.494,.038,.476,gold,sun)
 box(-1.036,.23,.299,.386,.333,.025,plum,cherry)
 shell(-1.036,.121,.325,.21,0xe5a8ef)
 const lever=[-.877,1.016,.227]
 pipe([[-.922,.465,.195],lever],.024,brass)
 bead(...lever,.06,.063,.06,cherry,pink,8)
 // Two screw-driven workers. The round one leans over the existing mango ring.
 for(const right of [false,true]){
   const x=right?1.085:-1.116,y=right?.849:.464,z=right?-.126:.129
   const skin=right?0xffa722:0xf4515c, hi=right?0xffef54:0xff9493
   for(let k=-1;k<=1;k++){
     const u=x+k*.073,d=z+(k?.011:-.052)
     bead(u,y+.021,d,.04,.023,.039,copper,gold)
     pipe(Array.from({length:12},(_,i)=>[u+.022*cos(i*1.6),y+.025+i*.011,d+.022*sin(i*1.6)]),.009,brass,4)
   }
   spin(x,y,z,[[.114,.143,.114,berry],[.141,.15,.118,hi],[.159,.127,.106,skin],[.31,.078,.078,hi,.037],[.326,0,0,hi,.037]])
   const hx=x+.058,hy=y+.348
   bead(hx,hy,z,.133,.13,.132,skin,hi,8)
   if(!right)spin(hx,hy,z,[[.03,.151,.144,skin],[.108,.112,.113,hi,-.036],[.199,0,0,pink,-.192]],7)
   bead(hx+.053,hy,z+.09,.091,.076,.061,ink,plum)
   for(const s of sides){
     bead(hx+.055+s*.036,hy+.01,z+.145,.013,.023,.009,gold,sun)
     const tip=[hx+(right?s*.065:-.128),hy+(right?.179:.202),z+s*.049]
     pipe([[hx,hy+.08,z],tip],.01,brass)
     bead(...tip,.022,.024,.022,gold,sun)
     const hand=right?[1.266+s*.029,.887,-.135+s*.033]:[-.882,.946+s*.034,.218+s*.018]
     pipe([[hx,y+.259,z+s*.08],[x+.113,y+(right?.137:.328),z+s*.127],hand],.031,skin)
     bead(...hand,.042,.039,.037,hi,cream)
     pipe(arc(x-.175,y+.251+s*.04,z,.039,.039,0,tau,7),.01,brass,4)
   }
   pipe([[x-.06,y+.25,z],[x-.142,y+.25,z]],.013,brass)
 }
 // The three original inflatable buttons seat over the new plungers.
 for(const [x,c] of [[1.29,0xffad18],[1.64,0x227be8],[1.99,0xc64ef6]]){
   spin(x,0,-.169,[[.813,.086,.086,ink],[.85,.087,.087,c],[.868,0,0,cream]],10)
 }
 for(let j=0;j<7;j++){
   const a=tau*j/7,t=.21+.099*sin(j*2.48)
   const tip=[1.32+.177*cos(a),.881+t,-.149+.117*sin(a)]
   pipe([[1.303,.862,-.156],[1.327+.09*cos(a),.912,-.149+.08*sin(a)],tip],.012,hose,4)
   bead(...tip,.016,.028,.017,aqua,mist)
 }
 const route=arc(2.074,.897,-.342,.339,.343,.04,2.95,13)
 pipe(route,.024,hose,5)
 seeThrough(()=>pipe(route,.044,mist,6))
 bead(...route[3],.04,.041,.039,gold,sun)
 for(let j=0;j<7;j++){
   const a=.22+.386*j
   const at=(a,r)=>[1.77+cos(a)*r,.883+sin(a)*r,-.303]
   face([at(a,.151),at(a+.367,.151),at(a+.367,.233),at(a,.233)],[ink,ink,[cherry,pink,gold,sun,0xceff54,0x76ec96,aqua][j],white])
 }
 pipe([[1.77,.875,-.288],[1.949,1.008,-.288]],.013,brass)
 bead(1.77,.889,-.28,.034,.034,.027,gold,sun)
 box(1.75,.716,.193,1.657,.029,.023,copper,sun)
 box(1.75,.741,.178,1.665,.025,.033,0x433b95,0x897cff)
 // Recessed art either side of the Puddlepuff legend, behind the knee space.
 for(const s of sides){
   box(1.75+s*.784,.336,.079,.052,.67,.024,0x162058,0x4261c3)
   shell(1.75+s*.782,.472,.098,.084,pink)
 }
 // Caregiver: the tapered skirt fits beside the north end, feet just
 // ahead of the frame and below the shelving. Gestures belong to people0.
 batch=guest
 const ux=2.532,uz=.314
 disc(ux,.009,uz,.174,.151,0x1c1739,0x2b585d)
 for(const s of sides){
   const x=ux+s*.074,z=uz+s*.056
   spin(x,0,z,[[.028,.056,.068,0x201541],[.104,.056,.072,0x4443af],[.327,.066,.071,0x333789],[.336,.072,.072,0x9b9de6],[.345,.06,.067,ink],[.43,.054,.056,cherry],[.617,.078,.081,0xc55049]],8)
   bead(x-.031,.064,z+.029,.093,.061,.078,0x292060,0x6660d0)
 }
 spin(ux,0,uz,[[.492,.169,.146,0x203f59],[.527,.185,.157,0x87dbbd],[.57,.176,.15,0xd2ffc1],
   [.966,.117,.114,0x45bfad],[1.147,.149,.133,0x95eec2,-.034],[1.21,.061,.07,cream,-.056],[1.351,.053,.047,cherry,-.091]],10)
 for(const s of sides){
   face([[ux-.077,1.04,uz+.125],[ux-.077+s*.09,1.185,uz+.096],[ux-.079,1.228,uz+.069]],[0x278f93,cream,sun])
 }
 const grip=[2.23,1.047,.302]
 pipe([[2.393,1.142,.293],[2.333,.963,.293],grip],.055,0x75d7ac,7)
 pipe([[2.621,1.127,.359],[2.656,.935,.439],[2.427,1.008,.454]],.067,0x75d7ac,7)
 for(const [x,y,z] of [[2.325,.982,.299],[2.527,.98,.45]]){
   bead(x,y,z,.079,.074,.071,0x6ea384,cream)
 }
 // Folded towel with two woven stripes over the nearer wrist.
 spin(2.484,0,.477,[[.656,.087,.053,cream],[.681,.087,.053,violet],[.698,.084,.052,cream],
    [.72,.083,.049,violet],[.742,.084,.05,cream],[.953,.067,.041,0xffdfac],[1.06,.071,.051,cream],[1.074,0,0,sun]])
 bead(2.385,1.026,.448,.065,.068,.046,cherry,0xff815d)
 const hx=2.374,hy=1.402
 for(let j=-2;j<=2;j++){
   const a=.524*j+.46,r=.344-.029*Math.abs(j)
   const point=(u,v,w)=>[hx+u*cos(a)+v*sin(a),hy-u*sin(a)+v*cos(a),uz+w]
   const outline=[[0,0],[-.102,r*.629],[-.09,r*.89],[-.041,r],[.048,r],[.095,r*.876],[.107,r*.643]]
   for(let i=0;i<outline.length;i++){
     const p=point(...outline[i],0),q=point(...outline[(i+1)%outline.length],0)
     face([p,q,point(0,r*.69,.086)],[0xff946c,0xff694a,i<3?cherry:0xf74e46])
     face([p,q,point(0,r*.66,-.079)],[pink,berry,cherry])
   }
 }
 bead(hx,hy,uz,.161,.174,.135,berry,0xff6b4b,9)
 bead(hx-.062,hy-.019,uz+.081,.127,.118,.096,ink,0x3d142e,9)
 for(const s of sides)bead(hx-.106+s*.047,hy-.029-s*.012,uz+.165+s*.016,.021,.038,.016,gold,sun)
 // Brass crook actually passes through the mitt, up to a tilted pleated canopy.
 const cap=[1.553,1.793,-.003]
 pipe([[2.213,.917,.311],[2.249,.884,.317],[2.308,.892,.339],[2.328,.932,.342],grip,[2.043,1.445,.143],[1.925,1.626,.058],cap],.014,brass)
 bead(...grip,.058,.066,.054,cherry,0xff765b)
 for(let j=-1;j<=1;j++)bead(2.204,1.048+j*.026,.343,.039,.018,.016,berry,0xff7954)
 const canopy=(a,r,h)=>[cap[0]+r*cos(a),cap[1]+h+r*.222*cos(a),cap[2]+r*sin(a)]
 for(let i=0;i<10;i++){
   const a=tau*i/10,b=tau*(i+1)/10
   const p=canopy(a,.461,-.245),q=canopy(b,.461,-.245),v=canopy((a+b)/2,.448,-.198)
   const u=canopy(a,.301,-.093),w=canopy(b,.301,-.093)
   face([cap,u,w],[cream,i%2?gold:0xffdb19,sun])
   face([u,p,v],[sun,0xef9224,gold])
   face([u,w,v],[sun,0xffed48,0xffbb00])
   face([w,v,q],[sun,gold,0xe88314])
   pipe([cap,u,p,v,q],.006,cream,4)
   if(i%2===0)drop(p[0],p[1]-.067,p[2],.023)
 }
 bead(...cap,.043,.052,.041,gold,sun)
 batch=paint

 // Keep the existing target pivots and shot. Trim the basin and put an abacus
 // on its back edge. The little enamel crown follows the upright cyclops.
 box(-2.75,.882,.49,2.086,.04,.043,0x1b3699,0x6ca8ff)
 box(-2.75,.9,.49,2.083,.009,.047,0xbcdbff,mist)
 pipe([[-3.77,.891,-.281],[-3.77,1.74,-.281],[-3.702,1.82,-.281],[-3.632,1.845,-.281],[-1.851,1.845,-.281],[-1.759,1.77,-.281],[-1.759,.888,-.281]],.016,brass)
 for(let j=0;j<8;j++){
   const x=-3.52+j*.157+(j>4?.326:0)
   bead(x,1.845,-.281,.072,.078,.072,j>4?cherry:copper,j>4?pink:gold,7)
   sparkle(x-.022,1.875,-.208,.023,sun)
 }
 for(const s of sides){
   for(const k of [1,2]){
     const p=[-2.03+.171*s/k,1.732-.102/k,-.229]
     pipe([[-2.03+s*.067,1.513,-.235],p],.023,0x91cf22)
     bead(...p,.039,.039,.037,0x50aa1a,0xe0ff34)
   }
   bead(-2.03+s*.022,1.392,-.12,.011,.011,.012,white)
   box(-2.75+1.114*s,.336,.474,.065,.664,.012,0x201e58,0x3257a9)
 }
 pipe([[-2.75,1.012,.493],[-2.75,1.081,-.014]],.062,[blue,0x164290,0x252055,0x3b62ba,0x3356b4],8)
 for(const z of [.412,.347,.12])pipe([[-2.75,1.084-z*.13,z],[-2.75,1.08-z*.13,z+.035]],.073,0xaeef29,9)
 for(let i=0;i<9;i++){
   const a=i*tau/9,r=.132+.058*sin(i*7)
   pipe([[-2.75,1.065,-.207],[-2.75+r*.65*cos(a),1.097+r*.68*sin(a),-.135],[-2.75+r*cos(a),1.056+r*sin(a),-.096]],.012,hose,4)
 }
 // Under the reserved 1.60 m portrait strip, fit a miniature display on the
 // first 1.1 m of the tide ledge. Leave the atlas cartons below .86 intact.
 frame=(x,y,z)=>[2.75-z,y,.25+x]
 for(const [y,h] of [[.882,.035],[1.232,.034],[1.568,.03],[1.85,.02],[.37,.025],[.122,.02]]){
   box(.603,y,-.169,1.065,h,.352,0x56244c,berry)
   box(.603,y,.014,1.067,h+.009,.03,copper,sun)
   box(.603,y+.019,.023,1.068,.006,.02,cream)
 }
 box(.599,1.22,-.268,1.067,.697,.035,plum,0x903d6c)
 for(let j=0;j<4;j++){
   const u=.207+j*.262
   const hue=[pink,0x6fceff,0xffc044,0xb797ff][j]
   for(let k=0;k<2;k++){
     const y=.903+.349*k
     box(u,y+.13,-.174,.228,.26,.021,berry,plum)
     for(const s of sides){
       box(u+s*.104,y+.131,-.081,.021,.261,.164,berry,0xac255d)
       box(u+s*.101,y+.126,.004,.008,.217,.009,copper,sun)
       box(u,y+.132+s*.112,-.081,.225,.041,.162,plum,0xc23065)
       pipe([[u,y+.26,-.096],[u+s*.044,y+.291,-.095],[u+s*.063,y+.279,-.095],[u,y+.259,-.095]],.009,0xceec44,4)
     }
     // A folded shawl, skirt pleats, wet button eyes, cuffs and a key seal.
     const col=k?[0x9796eb,0x8ebfdc,0xc7a2ec,0x88bbe5][j]:0x9993e8
     spin(u,y,-.087,[[.04,.053,.041,berry],[.064,.057,.047,hue],[.11,.035,.03,hue],[.114,.058,.042,cream],[.142,.034,.027,sun]],6)
     bead(u,y+.161,-.08,.064,.059,.049,col,0xe7dcff,7)
     for(const s of sides){
       bead(u+.023*s,y+.167,-.034,.011,.015,.009,ink)
       bead(u+.057*s,y+.132,-.061,.017,.033,.021,col)
       bead(u+.022*s,y+.04,-.063,.019,.019,.025,0x847e9e)
       face([[u,y+.117,-.033],[u+.025*s,y+.092,-.022],[u+.057*s,y+.135,-.039]],[cream,0xc56c58,white])
     }
     seeThrough(()=>face([[u-.1,y+.04,.003],[u+.1,y+.04,.003],[u+.1,y+.22,.003],[u-.1,y+.22,.003]],0x9c84d9))
     pipe(arc(u+.082,y+.059,.02,.017,.017,0,tau,6),.005,0xeaff67,4)
     box(u+.082,y+.032,.02,.009,.033,.009,0xeaff67)
     box(u+.069,y+.02,.02,.021,.008,.009,0xeaff67)
   }
   // Stoppered storm flasks tucked below the first ledge.
   const v=.219
   seeThrough(()=>bead(u,v,-.083,.082,.087,.082,0xa2dfff,mist,8))
   for(let i=-1;i<=1;i++)bead(u+.038*i,v+.012*(i===0),-.073,.032,.029,.027,hue,white,5)
   for(const s of sides)bead(u+.021*s,v+.008,-.048,.005,.007,.005,ink)
   spin(u,v,-.083,[[.063,.035,.035,blue],[.079,.042,.042,hue],[.093,.026,.026,copper],[.113,.032,.032,sun]],7)
   // Scalloped blister cards with matching miniature umbrella and drop charm.
   box(u,1.956,-.14,.206,.185,.031,0x502045,0x962051)
   shell(u,2.022,-.118,.046,hue)
   spin(u,1.95,-.075,[[.011,.085,.044,hue],[.048,.061,.033,hue],[.067,0,0,sun]],7)
   pipe([[u,1.988,-.056],[u,1.908,-.056],[u+.018,1.902,-.056],[u+.027,1.919,-.056]],.006,brass,4)
   drop(u-.043,1.911,-.063,.015,hue)
 }
 frame=(x,y,z)=>[x,y,z]
 // Counter end, north lip of the hull tray. Nothing extends onto the aisle.
 box(-.855,.992,2.509,.023,.144,1.52,0x45345c,0x219589)
 box(-.859,1.082,2.529,.057,.026,1.55,copper,sun)
 for(let i=0;i<15;i++){
   const z=1.803+i*.092
   face([[-.847,1.043,z],[-.847,1.043,z+.083],[-.837,.954,z+.041]],[cream,0x93ffe1,0x137d92])
   box(-.871,1.096,z,.028,.003,.059,ink)
 }
 for(let i=0;i<6;i++){
   const z=1.911+.013*sin(3*i)
   spin(-1.047,1+i*.031,z,[[0,.083,.083,copper],[.018,.082,.082,i%2?pink:gold],[.027,.085,.085,sun],[.03,0,0,i%2?pink:gold]],10)
 }
 pipe([[-1.02,1.057,2.229],[-1.193,1.038,2.498]],.022,brass)
 bead(-1.016,1.08,2.199,.109,.088,.095,copper,cream,8)
 disc(-1.016,1.138,2.199,.076,.071,plum,pink,8)

 // Painted contact shadows sit just above the deck. The kick plates
 // and deck remain flush beneath wheels and keep both game mats clear.
 const deck=[0x307580,0x357880,0x33737d,0x31757b,0x357981]
 for(let j=0;j<22;j++){
   const z=-.29+j*.25,y=.002
   const left=-3.58,right=2.723
   face([[left,y,z],[right,y,z],[right,y,z+.246],[left,y,z+.246]],[0x2c6878,deck[j%5],deck[j%5],deck[(j+1)%5]])
   box(-.42,.003,z+.247,6.316,.002,.004,0x244f62)
   for(let k=0;k<3;k++){
     const x=-3.1+2.189*k+.42*(j%4)
     box(x,.004,z+.124,.005,.002,.241,0x2a5966)
     disc(x+.039,.006,z+.039,.009,.009,copper,sun,5)
   }
 }
 for(const [x,z,w,d] of [[0,.105,1.119,.41],[-1.04,.14,.36,.35],[1.741,-.008,.931,.331],[-2.7,.17,1.22,.421]]){
   disc(x,.006,z,w,d,0x161938,0x2e5f71,16)
 }
 box(.127,.005,.865,4.714,.006,.091,copper,gold)
 for(let j=0;j<77;j++)box(-2.15+.06*j,.009,.865,.033,.003,.059,0x24344a)
 for(const [x,z,r] of [[-1.404,.594,.202],[1.123,.563,.12],[1.356,.68,.201],[2.016,.503,.171],[.827,1.12,.072]]){
   disc(x,.012,z,r,r*.69,0x4fbacf,0xa6a6de,9)
   disc(x-.016,.013,z,r*.72,r*.5,0x62b9cb,0x6998bd,9)
   disc(x-r*.62,.014,z,r*.19,r*.08,white,mist,6)
 }
 // Two independently hung swags, suspended over the cabinet and games.
 for(const s of sides){
   const line=Array.from({length:21},(_,i)=>{
     const t=i/20
     return [s*(.255+3.35*t),3.41-.642*sin(t*pi)+.11*t,.168-.341*t]
   })
   pipe(line,.014,brass)
   for(const p of [line[0],line[20]])pipe([p,[p[0],4.66,p[2]]],.008,copper,4)
   for(let i=2;i<19;i+=2){
     const p=line[i],q=line[i+1],x=(p[0]+q[0])/2,y=(p[1]+q[1])/2,z=p[2]
     const hue=[0xff5274,0xffdc34,0x3366df,0xff63b5][i/2%4]
     face([p,q,[x+.013,y-.283,z+.027]],[sun,hue,hue])
     face([[x-.039,y-.074,z+.026],[x+.039,y-.074,z+.026],[x,y-.143,z+.029]],cream)
     if(i%4===0){
       const [u,v,d]=q
       pipe([q,[u,v-.127,d]],.009,brass)
       drop(u,v-.166,d,.032,0xffc437,cream)
     }
   }
 }
 mount(paint,'Sniffle · rising tears and prize counter')
 mount(glass,'Sniffle · glassware')
 mount(guest,'Tideworks · umbrella guest',ctx.group('people0'))
}
