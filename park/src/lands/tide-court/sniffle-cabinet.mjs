// The tide-collector. Local X runs north across the cabinet, Z points into the aisle.
// The original cast, chimes, water games, signs and scheduled stock stay in place.
import * as T from 'three'
import {ctx,V,tau,cos,sin} from '../../core/scene-context.mjs'

export function sniffle(){
 const floor=ctx.D.levels['0']+.08, group=ctx.group('details0')
 const paint={p:[],c:[],i:[]}, glass={p:[],c:[],i:[]}, dapples={p:[],c:[],i:[]}, guest={p:[],c:[],i:[]}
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
 function dapple(draw){
   const prev=batch
   batch=dapples
   draw()
   batch=prev
 }
 function mount(data,title,parent=group,opacity=1){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(data.p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(data.c,3))
   g.setIndex(data.i)
   const translucent=opacity<1
   const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,
     transparent:translucent,opacity,depthWrite:!translucent,forceSinglePass:true}))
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
   bead(x,1.786,-.038,.014,.014,.014,gold,sun,6)
   bead(x,y,-.038,.032,.035,.032,0xbe94e1,cream)
   bead(x-.012,y+.01,-.01,.009,.008,.005,white)
 }
 // Gilded chime rail & recessed velvet side liners with mint-violet up-bounce (leaves Sniffle & tears completely clear).
 pipe([[-.61,1.788,-.038],[0,1.796,-.038],[.61,1.788,-.038]],.01,brass)
 for(const s of sides){
   const wx=s*.712
   for(let j=0;j<4;j++){
     const y0=.085+j*.42, y1=y0+.42
     const cLo=[0x4c2f7a,0x362064,0x24194d,0x19123a][j], cHi=[0x362064,0x24194d,0x19123a,0x161032][j]
     face([[wx,y0,-.226],[wx,y0,.218],[wx,y1,.218],[wx,y1,-.226]],[cLo,shade(cLo,1.15),shade(cHi,1.1),cHi])
   }
 }
 // Beveled glass specular diagonal sheen kept strictly on outer corners & perimeter so Sniffle & tears stay 100% readable.
 dapple(()=>{
   face([[-.64,1.38,.256],[-.55,1.38,.256],[-.23,1.75,.256],[-.34,1.75,.256]],[aqua,mist,white,aqua])
   face([[-.64,1.16,.256],[-.60,1.16,.256],[-.40,1.39,.256],[-.44,1.39,.256]],[aqua,white,mist,aqua])
   face([[.34,.14,.256],[.42,.14,.256],[.64,.40,.256],[.64,.49,.256]],[aqua,mist,white,aqua])
   face([[-.655,1.752,.256],[.655,1.752,.256],[.655,1.772,.256],[-.655,1.772,.256]],[mist,white,white,mist])
   face([[-.655,.12,.256],[-.636,.12,.256],[-.636,1.755,.256],[-.655,1.755,.256]],[aqua,mist,white,aqua])
 })
 for(let i=0;i<17;i++){
   const x=(i%2?1:-1)*(.22+.371*(.5+.5*cos(i*8.6)))
   sparkle(x,.34+(i*.413)%1.05,-.221,i%3?.012:.023,i%3?0x79b9df:cream)
 }

 // Brass heels, carved gilded scroll corner pilasters, shell-relief base plinth, and finished lagoon-side back.
 box(0,.935,-.321,1.465,1.732,.021,plum,berry)
 shell(0,.59,-.336,.55,0xe4afd4)
 box(0,.066,.264,1.46,.124,.078,brown,cherry)
 box(0,.076,.304,1.34,.082,.018,plum,berry)
 box(0,.128,.274,1.44,.024,.072,copper,sun)
 box(0,.018,.282,1.46,.022,.078,copper,gold)
 // Hero central pearlescent scallop shell & symmetrical gilded C-scroll filigree along the base plinth.
 shell(0,.028,.324,.145,0xf0b2eb)
 for(const s of sides){
   pipe([[s*.13,.076,.316],[s*.22,.106,.318],[s*.33,.102,.318],[s*.41,.064,.317],[s*.48,.058,.316]],.011,brass)
   pipe(arc(s*.36,.078,.318,.044,.034,-2.4,.9,6),.009,brass)
   bead(s*.49,.074,.322,.022,.022,.014,gold,sun,6)
   // Carved gilded scroll corner pilasters & fluted brass stile ribs.
   box(s*.74,.93,.241,.123,1.73,.081,0x5e122b,cherry)
   box(s*.743,.976,.285,.068,1.61,.013,berry,0xf4593f)
   box(s*.68,.942,.265,.021,1.65,.065,copper,sun)
   box(s*.789,.952,.29,.018,1.66,.016,copper,gold)
   pipe([[s*.706,.30,.296],[s*.706,1.61,.296]],.011,brass)
   pipe([[s*.778,.30,.296],[s*.778,1.61,.296]],.011,brass)
   for(let j=0;j<5;j++){
     const ry=.44+j*.265
     bead(s*.742,ry,.302,.022,.026,.014,copper,sun,6)
     bead(s*.742,ry,.313,.009,.009,.008,cream,white,5)
   }
   for(const [cy,dir] of [[.32,1],[1.59,-1]]){
     pipe(arc(s*.742,cy,.304,.044,.044,0,pi*1.35*dir,7),.012,brass)
     bead(s*.742,cy,.312,.018,.018,.012,gold,sun,6)
   }
   box(s*.724,.928,-.01,.019,1.711,.444,0x542553,0x361d45)
   box(s*.71,.925,-.336,.025,1.716,.018,copper,gold)
   for(const h of [.195,1.725]){
     const sign=h<1?1:-1
     cut([[.56,-.091],[.607,-.125],[.809,-.125],[.809,.106],[.759,.145],[.69,.052],[.65,.015]].map(([x,y])=>[s*x,h+y*sign]),.31,.046,gold,copper,sun)
     pipe(arc(s*.695,h-.01*sign,.32,.056,.056,-.4,2.2,6),.011,brass)
     bead(s*.744,h-.036*sign,.324,.041,.041,.025,copper,sun,8)
     pipe([[s*.731,h-.049*sign,.348],[s*.757,h-.023*sign,.348]],.005,brown,4)
   }
   // Flared faceted brass fishtail feet with sunlit gold bevels.
   for(const z of [-.21,.223])
     spin(s*.723,0,z,[[.002,.146,.132,copper],[.028,.138,.128,gold],[.078,.112,.106,sun],[.124,.082,.092,copper],[.158,.098,.102,sun]],6)
   shell(s*.57,.034,.317,.109,0xe698c8)
 }
 // Scallop fan crest: seven iridescent coral/apricot/gold folded panes with gilded ribs, pearl valleys & backlit halo.
 dapple(()=>{
   const halo=arc(0,2.24,.07,.86,.82,-.12,pi+.12,14)
   for(let k=0;k<halo.length-1;k++)face([[0,2.24,.07],halo[k],halo[k+1]],[sun,0xffbe68,0xff94b8])
 })
 for(let i=-3;i<=3;i++){
   const mid=.366*i,h=.775-.022*Math.abs(i)
   const fan=(k,r,z)=>[.96*sin(mid+k*.183)*r,2.234+cos(mid+k*.183)*r,z]
   const rim=[fan(-1,h-.113,.103),fan(-.75,h-.038,.108),fan(-.36,h-.007,.113),fan(0,h,.12),
     fan(.36,h-.007,.113),fan(.75,h-.038,.108),fan(1,h-.113,.103)]
   const hue=[0xff618c,0xffa64e,0xff749e,0xffbe5c,0xff749e,0xffa64e,0xff618c][i+3]
   const tipHue=i%2?0xffe88c:0xffc2e6
   const root=fan(0,.035,.152),peak=fan(0,h*.62,.206)
   for(let k=0;k<6;k++){
     face([rim[k],rim[k+1],peak],[k===2||k===3?tipHue:hue,shade(hue,k%2?1.28:.96),k<3?sun:0xffc58c])
     face([rim[k],rim[k+1],fan(0,.01,.05)],[berry,pink,copper])
   }
   for(const edge of [rim[0],rim[6]])face([root,edge,peak],[white,hue,sun])
   pipe([root,peak,rim[3]],.011,brass)
   pipe([root,...rim,root],.021,brass)
   if(i<3)bead(...fan(1,h-.11,.135),.024,.024,.02,gold,sun,6)
 }
 const outline=[[0,2.411],[.25,2.393],[.374,2.422],[.488,2.375],[.555,2.313],[.702,2.285],[.787,2.211],[.81,2.086],[.769,1.96],[.692,1.884],[.524,1.882],[.388,1.912],[.295,1.855],[.237,1.82],[0,1.811]]
 const scroll=outline.concat(outline.slice(1,-1).reverse().map(([x,y])=>[-x,y]))
 cut(scroll,.312,.36,0x310e2c,berry,0x6b1741)
 pipe([...scroll,scroll[0]].map(([x,y])=>[x,y,.317]),.025,brass)
 for(const s of sides){
   shell(s*.702,1.917,.336,.142,0xd884e6)
   pipe([[s*.025,2.398,.338],...arc(s*.155,2.443,.338,.051,.052,-1.9,.96,6)],.018,brass)
   // Crown bezel petals cradling the opalescent teardrop jewel.
   pipe([[s*.03,2.365,.334],[s*.12,2.41,.348],[s*.165,2.505,.332]],.016,brass)
   bead(s*.165,2.508,.336,.024,.024,.018,gold,sun,6)
 }
 // Glowing opalescent cyan-aquamarine teardrop jewel at the crest peak.
 spin(0,2.515,.319,[[-.15,0,0,0x40f8ff],[-.085,.135,.108,0x00d4f0],[.02,.152,.118,0x7efaff],[.11,.095,.076,0xccfaff],[.34,0,0,white]],8)
 face([[-.11,2.52,.398],[-.03,2.67,.402],[-.055,2.47,.428]],[white,mist,0x9efcff])
 face([[.04,2.47,.418],[.105,2.54,.388],[.03,2.63,.398]],[0xffb8f2,0x86f6ff,white])
 sparkle(-.098,2.565,.425,.078,white)
 sparkle(.086,2.495,.412,.042,mist)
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

 // Twin flanking glass bubble-tube columns: brass caps, swirling aqua water gradients, rising pearl bubbles & return hoses.
 const hose=[mist,blue,0x056b9d,0x0954a0,aqua,0x5efded]
 for(const s of sides){
   const x=.975*s, z=.093
   const path=(s<0?[[1.712,.824,-.15],[1.48,.824,-.15],[1.39,.873,-.15],[1.35,1.04,-.15],[1.34,1.47,-.12],[1.29,1.616,-.1],[1.2,1.695,-.07],[.782,1.695,-.07]]:
     [[1.12,.788,-.233],[1.136,1.012,-.233],[1.237,1.174,-.212],[1.341,1.26,-.175],[1.4,1.401,-.122],[1.354,1.57,-.07],[1.224,1.695,-.07],[.782,1.695,-.07]]).map(([u,y,z])=>[s*u,y,z])
   seeThrough(()=>pipe(path,.074,mist,7))
   pipe(path,.047,hose,6)
   for(let bi=1;bi<path.length-1;bi++){
     const [a,y,d]=path[bi]
     bead(a,y+.008,d+.048,.017,.021,.016,mist,white,6)
     bead(a-s*.026,y-.018,d+.045,.011,.013,.011,aqua,mist,5)
   }
   pipe([[x,2.505,z],[x,2.605,z],[s*.914,2.652,z],[s*.832,2.652,z],[s*.761,2.556,z],[s*.761,2.176,z]],.03,brass)
   for(const h of [1.306,1.706,2.1])pipe([[s*.74,h,.035],[x,h,.08]],.054,brass)
   for(const [y,r] of [[1.167,.134],[1.463,.172],[1.595,.064],[1.792,.182],[2.482,.184]]){
     spin(x,y,z,[[-.042,.8*r,.8*r,copper],[-.022,r,r,gold],[.019,r,r,sun],[.032,.82*r,.82*r,copper]],10)
   }
   // Ornate stepped brass cap & dome finial crowning each glass bubble tube.
   spin(x,2.505,z,[[0,.165,.165,gold],[.028,.138,.138,sun],[.054,.082,.082,copper],[.075,.046,.046,gold]],10)
   for(let r=0;r<6;r++){
     const a=tau*r/6
     bead(x+.155*cos(a),2.486,z+.155*sin(a),.013,.013,.013,sun,cream,5)
   }
   // Tapered brass funnel + miniature pressure gauge dial on the waist spigot.
   spin(x,0,z,[[1.606,.038,.038,copper],[1.699,.064,.064,sun],[1.78,.154,.154,gold]],10)
   bead(x,1.695,z+.082,.042,.042,.018,copper,gold,8)
   bead(x,1.695,z+.096,.031,.031,.008,cream,white,8)
   pipe([[x,1.695,z+.104],[x+s*.02,1.712,z+.104]],.004,cherry,4)
   seeThrough(()=>spin(x,0,z,[[1.176,.11,.11,mist],[1.455,.152,.152,aqua],[1.481,0,0,aqua],[1.8,.152,.152,mist],[2.48,.152,.152,mist]],10))
   for(const [a,b] of [[1.218,1.419],[1.831,2.45]]){
     pipe([[x-.094,a,z+.088],[x-.105,b,z+.104]],.009,white,4)
     dapple(()=>face([[x-.112,a,z+.106],[x-.076,a,z+.128],[x-.084,b,z+.128],[x-.118,b,z+.106]],[aqua,white,mist,aqua]))
     for(let j=0;j<(a>1.4?8:3);j++)box(x+.063,a+.06+j*.068,z+.142,j%2?.081:.049,.011,.008,cream)
   }
   // Lower catch-cup swirling aqua water gradient & rising pearl bubbles.
   spin(x,0,z,[[1.182,.088,.088,0x0e62a8],[1.26,.106,.106,blue],[1.345,.12,.12,aqua],[1.372,0,0,mist]],10)
   pipe([[x,1.599,z],[x,1.339,z]],.023,hose)
   for(let j=0;j<8;j++){
     const a=j*2.35+s, h=1.22+(j/8)*.21
     bead(x+.078*cos(a),h,z+.078*sin(a),.015+.007*(j%3),.018+.007*(j%3),.015+.007*(j%3),j%2?mist:aqua,white,6)
   }
   // Upper bubble-tube swirling aqua-to-turquoise gradient, helical swirl ribbon, rising pearl bubbles & jewel float.
   const y=s<0?2.215:1.975
   spin(x,0,z,[[1.814,.128,.128,0x0c5c9e],[1.814+(y-1.85)*.55,.128,.128,0x19b8d8],[y-.05,.128,.128,0x5bf7ee],[y-.036,0,0,mist]],10)
   const helix=Array.from({length:13},(_,k)=>{
     const t=k/12, a=t*tau*1.45*s+.4
     return [x+.108*cos(a),1.84+t*(y-1.88),z+.108*sin(a)]
   })
   seeThrough(()=>pipe(helix,.016,[aqua,mist,0x64f2ff,white],5))
   for(let b=0;b<10;b++){
     const a=b*1.95*s+.6, by=1.85+b*.056
     const br=.012+.008*(b%3)
     bead(x+.086*cos(a),by,z+.086*sin(a),br,br*1.12,br,b%3?mist:0x7cfcff,white,6)
   }
   bead(x,y,z,.128,.132,.128,s<0?berry:0xee671e,s<0?0xff5ac4:sun,8)
   sparkle(x-.067,y+.05,z+.124,.044,white)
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
 // The three original inflatable buttons seat over the new plungers with gleaming brass collars.
 for(const [x,c] of [[1.29,0xffad18],[1.64,0x227be8],[1.99,0xc64ef6]]){
   spin(x,0,-.169,[[.806,.106,.106,copper],[.818,.102,.102,gold],[.825,.088,.088,ink],[.854,.089,.089,c],[.874,0,0,cream]],10)
 }
 // Crown splash arcing up from the pressed yellow button toward the umbrella canopy.
 for(let j=0;j<9;j++){
   const a=tau*j/9,t=.22+.12*sin(j*2.48)+(j%3===0?.11:0)
   const tip=[1.32+.19*cos(a),.885+t,-.149+.125*sin(a)]
   pipe([[1.303,.862,-.156],[1.327+.095*cos(a),.925,-.149+.085*sin(a)],tip],.013,hose,4)
   bead(...tip,.017,.03,.018,aqua,mist)
   if(j%2===0)sparkle(tip[0],tip[1]+.04,tip[2]+.02,.024,white)
 }
 const route=arc(2.074,.897,-.342,.339,.343,.04,2.95,13)
 pipe(route,.024,hose,5)
 seeThrough(()=>pipe(route,.044,mist,6))
 bead(...route[3],.04,.041,.039,gold,sun)
 // Rainbow pressure gauge with gilded brass outer bezel arch and bold red-zone needle.
 pipe(arc(1.77,.883,-.296,.246,.246,.16,2.96,12),.016,brass)
 for(let j=0;j<7;j++){
   const a=.22+.386*j
   const at=(a,r)=>[1.77+cos(a)*r,.883+sin(a)*r,-.303]
   face([at(a,.151),at(a+.367,.151),at(a+.367,.233),at(a,.233)],[ink,ink,[cherry,pink,gold,sun,0xceff54,0x76ec96,aqua][j],white])
 }
 pipe([[1.77,.875,-.288],[1.958,1.018,-.288]],.014,cherry)
 bead(1.77,.889,-.28,.038,.038,.029,gold,sun)
 box(1.75,.716,.193,1.657,.029,.023,copper,sun)
 box(1.75,.741,.178,1.665,.025,.033,0x433b95,0x897cff)
 box(1.75,.692,.195,1.64,.014,.014,0x64df2c,0xb8ff4a)
 // Recessed art either side of the Puddlepuff legend, behind the knee space, plus corner brass rosettes.
 for(const s of sides){
   box(1.75+s*.784,.336,.079,.052,.67,.024,0x162058,0x4261c3)
   shell(1.75+s*.782,.472,.098,.088,pink)
   bead(1.75+s*.79,.722,.206,.028,.028,.018,gold,sun,6)
   pipe(arc(1.75+s*.71,.66,.194,.046,.032,0,pi,6),.009,brass)
 }
 // Caregiver & distant sunlit-pier park visitors belong to people0.
 batch=guest
 const ux=2.532,uz=.314
 disc(ux,.009,uz,.174,.151,0x1c1739,0x2b585d)
 for(const s of sides){
   const x=ux+s*.074,z=uz+s*.056
   spin(x,0,z,[[.028,.056,.068,0x201541],[.104,.056,.072,0x4443af],[.327,.066,.071,0x333789],[.336,.072,.072,0x9b9de6],[.345,.06,.067,ink],[.43,.054,.056,cherry],[.617,.078,.081,0xc55049]],8)
   bead(x-.031,.064,z+.029,.093,.061,.078,0x292060,0x6660d0)
   pipe([[x-.042,.11,z+.052],[x-.046,.29,z+.052]],.008,0x95b8ff,4)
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
   const a=.524*j+.46,r=.354-.029*Math.abs(j)
   const point=(u,v,w)=>[hx+u*cos(a)+v*sin(a),hy-u*sin(a)+v*cos(a),uz+w]
   const outline=[[0,0],[-.102,r*.629],[-.09,r*.89],[-.041,r],[.048,r],[.095,r*.876],[.107,r*.643]]
   for(let i=0;i<outline.length;i++){
     const p=point(...outline[i],0),q=point(...outline[(i+1)%outline.length],0)
     face([p,q,point(0,r*.69,.086)],[0xffa276,0xff7452,i<3?0xffc49c:0xf75248])
     face([p,q,point(0,r*.66,-.079)],[pink,berry,cherry])
   }
 }
 bead(hx,hy,uz,.161,.174,.135,berry,0xff6b4b,9)
 bead(hx-.062,hy-.019,uz+.081,.127,.118,.096,ink,0x3d142e,9)
 for(const s of sides)bead(hx-.106+s*.047,hy-.029-s*.012,uz+.165+s*.016,.023,.04,.017,gold,sun)
 // Brass crook actually passes through the mitt, up to a glowing pleated citrus-yellow canopy.
 const cap=[1.553,1.793,-.003]
 pipe([[2.213,.917,.311],[2.249,.884,.317],[2.308,.892,.339],[2.328,.932,.342],grip,[2.043,1.445,.143],[1.925,1.626,.058],cap],.014,brass)
 bead(...grip,.058,.066,.054,cherry,0xff765b)
 for(let j=-1;j<=1;j++)bead(2.204,1.048+j*.026,.343,.039,.018,.016,berry,0xff7954)
 const canopy=(a,r,h)=>[cap[0]+r*cos(a),cap[1]+h+r*.222*cos(a),cap[2]+r*sin(a)]
 for(let i=0;i<10;i++){
   const a=tau*i/10,b=tau*(i+1)/10
   const p=canopy(a,.468,-.245),q=canopy(b,.468,-.245),v=canopy((a+b)/2,.454,-.196)
   const u=canopy(a,.305,-.093),w=canopy(b,.305,-.093)
   face([cap,u,w],[cream,i%2?0xffcc22:0xffe43a,sun])
   face([u,p,v],[sun,0xf49c24,gold])
   face([u,w,v],[cream,0xfff266,0xffc214])
   face([w,v,q],[sun,gold,0xec8b18])
   pipe([cap,u,p,v,q],.006,cream,4)
   if(i%2===0){
     drop(p[0],p[1]-.067,p[2],.024)
     drop(p[0],p[1]-.16-(i%4)*.04,p[2],.016,aqua,white)
   }
 }
 // Splash droplets bouncing off the top of the yellow umbrella canopy.
 for(const [dx,dy,dz] of [[-.14,.04,.12],[-.02,.08,.18],[.11,.05,.09],[-.22,-.03,.04]]){
   bead(cap[0]+dx,cap[1]+dy,cap[2]+dz,.016,.024,.016,aqua,white,5)
 }
 bead(...cap,.045,.055,.043,gold,sun)
 // Miniature colorful alien park visitors strolling along the distant sunlit lagoon pier.
 for(const [px,coat,head,h] of [
   [-3.68,0xff6b96,0x7ce6ff,.175],[-3.42,0x64d6ff,0xffdf6c,.15],
   [-2.82,0xffc842,0xc898ff,.165],[-1.58,0x8df096,0xff9ec4,.16],
   [-1.08,0xb484ff,0xffee88,.17],[1.06,0xff825e,0x8af6ff,.165],[1.96,0x5ec8ff,0xff96c8,.155]
 ]){
   const py=1.655, pz=-.256
   spin(px,py,pz,[[0,.028,.018,ink],[.045,.034,.022,coat],[.105,.024,.018,coat],[.115,0,0,cream]],6)
   bead(px,py+h*.76,pz,.029,.031,.02,head,white,6)
   pipe([[px,py+h*.92,pz],[px+.014,py+h*1.12,pz]],.004,gold,4)
 }
 batch=paint

 // Keep the existing target pivots and shot. Trim the Splash Targets basin, corner bolsters,
 // glowing splash jet, red/green target enamel accents, and overhead amber score abacus.
 box(-2.75,.882,.49,2.086,.04,.043,0x1b3699,0x6ca8ff)
 box(-2.75,.9,.49,2.083,.009,.047,0xbcdbff,mist)
 box(-2.75,.855,.512,2.06,.016,.014,0x6be028,0xb8ff48)
 pipe([[-3.77,.891,-.281],[-3.77,1.74,-.281],[-3.702,1.82,-.281],[-3.632,1.845,-.281],[-1.851,1.845,-.281],[-1.759,1.77,-.281],[-1.759,.888,-.281]],.017,brass)
 for(const s of sides){
   spin(-2.75+s*1.01,1.72,-.281,[[-.025,.032,.032,copper],[0,.038,.038,gold],[.025,.032,.032,sun]],7)
   // Corner brass & lime bumpers framing the basin without touching the SPLASH TARGETS sign.
   box(-2.75+s*1.065,.78,.485,.088,.22,.072,0x1d2b78,0x456ee0)
   box(-2.75+s*1.065,.896,.495,.098,.026,.082,copper,sun)
   bead(-2.75+s*1.065,.76,.526,.024,.024,.014,gold,sun,6)
 }
 for(let j=0;j<8;j++){
   const x=-3.52+j*.157+(j>4?.326:0)
   bead(x,1.845,-.281,.075,.082,.075,j>4?0xe6384d:0xd97418,j>4?0xff94a8:0xffe466,8)
   sparkle(x-.022,1.878,-.204,.028,white)
 }
 for(const s of sides){
   for(const k of [1,2]){
     const p=[-2.03+.171*s/k,1.732-.102/k,-.229]
     pipe([[-2.03+s*.067,1.513,-.235],p],.023,0x91cf22)
     bead(...p,.041,.041,.039,0x58b81a,0xe8ff44)
   }
   bead(-2.03+s*.022,1.392,-.12,.012,.012,.013,white)
   box(-2.75+1.114*s,.336,.474,.065,.664,.012,0x201e58,0x3257a9)
 }
 // Crimson-coral faceted starburst spikes & wet splash sparkle around the left hit target.
 for(let k=0;k<5;k++){
   const a=-.85+k*.42
   pipe([[-3.47,1.34,-.24],[-3.47+.23*sin(a),1.34+.25*cos(a),-.22]],.021,[0xe82a3c,0xff6258,0xffa890],5)
 }
 sparkle(-3.45,1.36,-.16,.048,white)
 pipe([[-2.75,1.012,.493],[-2.75,1.081,-.014]],.062,[blue,0x164290,0x252055,0x3b62ba,0x3356b4],8)
 for(const z of [.412,.347,.12])pipe([[-2.75,1.084-z*.13,z],[-2.75,1.08-z*.13,z+.035]],.073,0xaeef29,9)
 for(let i=0;i<11;i++){
   const a=i*tau/11,r=.14+.062*sin(i*7)
   pipe([[-2.75,1.065,-.207],[-2.75+r*.65*cos(a),1.105+r*.68*sin(a),-.135],[-2.75+r*cos(a),1.06+r*sin(a),-.096]],.013,hose,4)
   if(i%2===0)bead(-2.75+r*cos(a),1.068+r*sin(a),-.088,.014,.018,.014,aqua,white,5)
 }

 // Right-edge prize shelving: lower Cabinet 13 window boxes, eye-level glowing stoppered
 // pastel-water specimen jars, upper pastel vials, scalloped umbrella blister cards & warm underlighting.
 frame=(x,y,z)=>[2.75-z,y,.25+x]
 for(const [y,h] of [[.882,.035],[1.232,.034],[1.568,.03],[1.85,.02],[.37,.025],[.122,.02]]){
   box(.603,y,-.169,1.065,h,.352,0x56244c,berry)
   box(.603,y,.014,1.067,h+.009,.03,copper,sun)
   box(.603,y+.019,.023,1.068,.006,.02,cream)
   // Warm glowing under-shelf LED strip illuminating the merchandise below.
   if(y>.8)box(.603,y-h*.55,-.05,1.02,.009,.032,sun,white)
 }
 // Tiny cream price/category icon tabs mounted on the chamfered brass shelf noses.
 for(const [py,ic] of [[.882,0xffe14a],[1.232,0x34d8ff],[1.568,0xff96c8],[1.85,0xffc83c]]){
   box(.60,.003+py,.034,.11,.052,.012,cream,white)
   bead(.60,.003+py,.043,.017,.017,.008,ic,sun,6)
 }
 box(.599,1.22,-.268,1.067,.96,.035,plum,0x903d6c)
 const jarHues=[0x58f2ff,0xc896ff,0xff8ec8,0x8effc2]
 const cloudHues=[0xf4fbff,0xb2b8d8,0xffccf0,0xe8fff0]
 for(let j=0;j<4;j++){
   const u=.207+j*.262
   const hue=[pink,0x6fceff,0xffc044,0xb797ff][j]
   // Bottom visible tier (y = 0.903): plum Cabinet 13 window boxes with shawl dolls, lime bows & key seals.
   {
     const y=.903
     box(u,y+.13,-.174,.228,.26,.021,berry,plum)
     for(const s of sides){
       box(u+s*.104,y+.131,-.081,.021,.261,.164,berry,0xac255d)
       box(u+s*.101,y+.126,.004,.008,.217,.009,copper,sun)
       box(u,y+.132+s*.112,-.081,.225,.041,.162,plum,0xc23065)
       pipe([[u,y+.26,-.096],[u+s*.044,y+.291,-.095],[u+s*.063,y+.279,-.095],[u,y+.259,-.095]],.009,0xceec44,4)
     }
     const col=[0x9796eb,0x8ebfdc,0xc7a2ec,0x88bbe5][j]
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
   // Eye-level middle tier (y = 1.252..1.55): glowing stoppered pastel-water specimen jars with smiling storm clouds!
   {
     const jy=1.362, jz=-.095, jCol=jarHues[j], cCol=cloudHues[j]
     // Gilded coaster base & glowing pastel-water liquid pool inside the flask.
     spin(u,1.252,jz,[[0,.076,.076,copper],[.016,.072,.072,gold],[.024,.058,.058,sun]],8)
     spin(u,jy,jz,[[-.084,0,0,shade(jCol,.72)],[-.068,.082,.082,jCol],[-.018,.094,.094,shade(jCol,1.18)],[-.012,0,0,white]],9)
     // Smiling miniature storm cloud suspended in the glowing pastel water.
     for(let i=-1;i<=1;i++)bead(u+.034*i,jy+.012+(i===0?.018:0),jz+.014,.032,.028,.026,cCol,white,6)
     for(const s of sides)bead(u+.018*s,jy+.016,jz+.042,.006,.008,.006,ink)
     if(j%2)pipe([[u,jy-.01,jz+.035],[u-.012,jy-.032,jz+.035],[u+.01,jy-.048,jz+.035]],.006,0xffe44a,4)
     else drop(u,jy-.034,jz+.036,.014,aqua,white)
     // Beveled translucent round glass flask shell, curved specular glint, brass neck clamp & cork stopper.
     seeThrough(()=>bead(u,jy,jz,.104,.108,.104,0xb8f0ff,white,9))
     pipe([[u-.068,jy-.032,jz+.076],[u-.076,jy+.018,jz+.078],[u-.052,jy+.058,jz+.072]],.007,white,4)
     spin(u,jy,jz,[[.095,.046,.046,mist],[.116,.042,.042,gold],[.128,.05,.05,sun],[.14,.034,.034,copper],[.168,.038,.038,0xd48e48],[.178,0,0,jCol]],8)
     sparkle(u-.054,jy+.054,jz+.094,.024,white)
   }
   // Upper mid shelf (y = 1.59): slender glowing pastel-water teardrop specimen vials.
   {
     const vy=1.67, vz=-.09, vCol=jarHues[(j+2)%4]
     spin(u,vy,vz,[[-.07,0,0,shade(vCol,.75)],[-.052,.052,.052,vCol],[.015,.044,.044,mist],[.065,.02,.02,gold],[.09,.026,.026,copper],[.102,0,0,sun]],7)
     seeThrough(()=>bead(u,vy-.01,vz,.06,.068,.06,0xc4f6ff,white,7))
     sparkle(u-.032,vy+.012,vz+.055,.018,white)
   }
   // Lower shelf (y = 0.219): matching stoppered pastel storm flasks below the first ledge.
   const v=.219
   spin(u,v,-.083,[[-.068,0,0,shade(jarHues[j],.7)],[-.03,.068,.068,jarHues[j]],[-.005,0,0,mist]],8)
   seeThrough(()=>bead(u,v,-.083,.084,.089,.084,0xa2dfff,mist,8))
   for(let i=-1;i<=1;i++)bead(u+.038*i,v+.012*(i===0),-.073,.032,.029,.027,hue,white,5)
   for(const s of sides)bead(u+.021*s,v+.008,-.048,.005,.007,.005,ink)
   spin(u,v,-.083,[[.063,.035,.035,blue],[.079,.042,.042,hue],[.093,.026,.026,copper],[.113,.032,.032,sun]],7)
   // Top shelf (y = 1.956): scalloped blister cards with brass peg hook, miniature umbrella & drop charm.
   box(u,1.956,-.14,.208,.188,.031,0x502045,0x9c2458)
   box(u,1.956,-.122,.192,.172,.008,copper,gold)
   box(u,1.956,-.117,.176,.156,.008,plum,berry)
   shell(u,2.028,-.114,.048,hue)
   bead(u,2.075,-.12,.015,.015,.018,gold,sun,6)
   spin(u,1.95,-.075,[[.011,.088,.046,hue],[.048,.063,.034,hue],[.069,0,0,sun]],7)
   pipe([[u,1.988,-.056],[u,1.908,-.056],[u+.018,1.902,-.056],[u+.027,1.919,-.056]],.006,brass,4)
   drop(u-.043,1.911,-.063,.016,hue)
 }
 frame=(x,y,z)=>[x,y,z]
 // Counter end, north lip of the hull tray. Nothing extends onto the aisle.
 box(-.855,.992,2.509,.023,.144,1.52,0x45345c,0x219589)
 box(-.859,1.082,2.529,.057,.026,1.55,copper,sun)
 box(-.848,.82,2.509,.028,.18,1.48,plum,0x5a2878)
 for(let i=0;i<15;i++){
   const z=1.803+i*.092
   face([[-.847,1.043,z],[-.847,1.043,z+.083],[-.837,.954,z+.041]],[cream,0x93ffe1,0x137d92])
   box(-.871,1.096,z,.028,.003,.059,ink)
   if(i%3===1)face([[-.832,.82,z],[ -.832,.865,z+.042],[-.832,.82,z+.084],[-.832,.775,z+.042]],[gold,0x9c64ff,pink,0x58e8ff])
 }
 for(let i=0;i<6;i++){
   const z=1.911+.013*sin(3*i)
   spin(-1.047,1+i*.031,z,[[0,.083,.083,copper],[.018,.082,.082,i%2?pink:gold],[.027,.085,.085,sun],[.03,0,0,i%2?0xffa8d4:cream]],10)
 }
 pipe([[-1.02,1.057,2.229],[-1.193,1.038,2.498]],.022,brass)
 bead(-1.016,1.08,2.199,.109,.088,.095,copper,cream,8)
 disc(-1.016,1.138,2.199,.076,.071,0xee55b4,0xffa6e8,8)
 sparkle(-1.022,1.148,2.212,.028,white)

 // Sunlit weathered deck planks with crisp golden/sky-blue sunlight bands, cool cerulean shadow dapples,
 // warm gold bounce pools & scalloped bunting-shadow silhouettes. Everything stays flush & walkable.
 const deckBase=[0x2e7f8c,0x358892,0x2c7a88,0x388e95,0x31838e]
 function deckCol(x,z,j){
   const c=colour(deckBase[j%5]).clone()
   // Subtle weathered wood-grain modulation along plank length.
   const grain=.95+.07*sin(x*2.7+j*1.9)
   c.multiplyScalar(grain)
   // Diagonal sunlit sky-blue & warm golden sunlight bands sweeping from upper-left across the open deck.
   const sunBeam=Math.exp(-(((x+.28-(z-1.25)*.46)/1.68)**2))*Math.min(1,Math.max(0,(z-.05)/.72))
   const stripe=.5+.5*sin((x*.78+z*.66)*3.4)
   c.lerp(colour(0x64d6ea),sunBeam*(.32+.24*stripe))
   c.lerp(colour(0xf0e08e),sunBeam*sunBeam*(.28+.22*(1-stripe)))
   // Cool cerulean shadow dapples cast by the right prize shelves, foreground left counter, and flanking games.
   const rightSh=Math.min(1,Math.max(0,(x-1.28)/1.15))*Math.min(1,Math.max(0,(z-.25)/.7))
   const leftSh=Math.min(1,Math.max(0,(-.58-x)/.95))*Math.min(1,Math.max(0,(z-1.15)/.75))
   const backSh=Math.exp(-(((z+.15)/.48)**2))*(Math.abs(x)>.75?.72:.45)
   c.lerp(colour(0x194b7a),Math.min(.78,rightSh*.62+leftSh*.56+backSh*.48))
   // Warm gold bounce pools in front of the Sniffle brass plinth, along the brass drain & under the yellow umbrella.
   const caseGold=Math.exp(-((x/.92)**2+((z-.52)/.44)**2))
   const drainGold=Math.exp(-(((z-.865)/.26)**2))*Math.exp(-(((x-.05)/1.75)**2))
   const umbGold=Math.exp(-(((x-1.58)/.68)**2+((z-.36)/.48)**2))
   c.lerp(colour(0xe8c468),Math.min(.55,caseGold*.38+drainGold*.24+umbGold*.30))
   return c
 }
 for(let j=0;j<22;j++){
   const z=-.29+j*.25,y=.002
   const left=-3.58,right=2.723, segs=28, dx=(right-left)/segs
   for(let s=0;s<segs;s++){
     const x0=left+s*dx, x1=x0+dx
     face([[x0,y,z],[x1,y,z],[x1,y,z+.246],[x0,y,z+.246]],
       [deckCol(x0,z,j),deckCol(x1,z,j),deckCol(x1,z+.246,j),deckCol(x0,z+.246,j)])
   }
   box(-.42,.003,z+.247,6.316,.002,.004,0x214a5e)
   for(let k=0;k<3;k++){
     const x=-3.1+2.189*k+.42*(j%4)
     box(x,.004,z+.124,.005,.002,.241,0x255264)
     disc(x+.039,.005,z+.039,.009,.009,copper,sun,5)
   }
 }
 // Crisp scalloped bunting-shadow silhouettes & warm golden/sky-blue sunlight dapple ribbons on the deck.
 dapple(()=>{
   const sy=.0055
   // Two sweeping catenary rows of triangular bunting-pennant shadows across the sunlit foreground planks.
   for(const [x0,z0,x1,z1,sag,n] of [[-1.68,1.16,.68,1.72,.20,8],[.68,1.68,2.38,1.38,.16,6]]){
     for(let i=0;i<n;i++){
       const t0=i/n, t1=(i+.86)/n, tm=(t0+t1)/2
       const px0=x0+(x1-x0)*t0, pz0=z0+(z1-z0)*t0+sag*sin(t0*pi)
       const px1=x0+(x1-x0)*t1, pz1=z0+(z1-z0)*t1+sag*sin(t1*pi)
       const tipX=x0+(x1-x0)*tm+.10, tipZ=z0+(z1-z0)*tm+sag*sin(tm*pi)+.31
       face([[px0,sy,pz0],[px1,sy,pz1],[tipX,sy,tipZ]],[0x153a76,0x1d4b8c,0x22569a])
     }
   }
   // Warm sunlit golden & sky-blue light bands catching the planks between shadow swags.
   for(const [x0,z0,w,d,c0,c1] of [
     [-1.35,1.02,1.15,.22,0xffe88c,0xfff6c8],[-.15,1.18,1.35,.26,0x92f4ff,0xffe99c],
     [-.85,1.88,1.45,.28,0xffe68a,0x8ef2ff],[.65,1.98,1.12,.22,0x7eeeff,0xe4fbff]
   ]){
     face([[x0,sy+.0006,z0],[x0+w,sy+.0006,z0+.18],[x0+w+.22,sy+.0006,z0+d+.18],[x0+.22,sy+.0006,z0+d]],[c0,c1,c1,c0])
   }
 })
 for(const [x,z,w,d] of [[0,.105,1.119,.41],[-1.04,.14,.36,.35],[1.741,-.008,.931,.331],[-2.7,.17,1.22,.421]]){
   disc(x,.006,z,w,d,0x161938,0x2e5f71,16)
 }
 // Flush brass drainage channel with sunlit gold lip bevels & dark slate drain slots.
 box(.127,.005,.865,4.714,.006,.095,copper,gold)
 for(const dz of [-.044,.044])box(.127,.0085,.865+dz,4.714,.003,.009,gold,sun)
 for(let j=0;j<77;j++)box(-2.15+.06*j,.009,.865,.033,.003,.059,0x203148)
 // Iridescent pastel wet puddles near the cabinet feet and Puddlepuff water table.
 for(const [x,z,r] of [[-1.404,.594,.205],[-.78,.47,.092],[.82,.49,.088],[1.123,.563,.125],[1.356,.68,.208],[2.016,.503,.175],[.827,1.12,.075]]){
   disc(x,.0115,z,r,r*.69,0xf498df,0x64d6f4,10)
   disc(x-.012,.0125,z,r*.78,r*.54,0x7be6f0,0xb296f6,10)
   disc(x+.014,.0132,z,r*.48,r*.33,0xffcce8,0x94f6ff,8)
   disc(x-r*.52,.014,z,r*.21,r*.09,white,mist,6)
 }

 // Enriched world behind & flanking the vitrine (flush against the west lagoon cutaway at z = -0.286..-0.268,
 // split cleanly left & right of the vitrine so nothing ever intersects the cabinet or foreground games).
 for(const [x0,x1] of [[-4.55,-.79],[.79,2.68]]){
   const w=x1-x0, xm=(x0+x1)/2
   // Sunlit seaside boardwalk railing with turned gilded brass newel post finials.
   box(xm,1.165,-.275,w,.042,.024,0xd9743a,0xffbe68)
   box(xm,1.186,-.274,w,.010,.028,gold,sun)
   box(xm,.97,-.276,w,.026,.020,0xb85a30,0xe69254)
   const posts=Math.max(2,Math.round(w/.32))
   for(let i=0;i<=posts;i++){
     const px=x0+w*i/posts
     const newel=i===0||i===posts||i%3===0
     box(px,1.02,-.276,newel?.046:.024,.31,newel?.024:.016,newel?0xb3562e:0x9e4b2c,newel?0xe88e4e:0xd47642)
     if(newel){
       spin(px,1.19,-.274,[[0,.032,.022,copper],[.02,.038,.026,gold],[.058,.028,.02,sun],[.095,0,0,white]],6)
       sparkle(px-.012,1.25,-.254,.018,white)
     }
   }
   // Shimmering distant sunlit lagoon water ripples & horizon glow band.
   for(let r=0;r<11;r++){
     const t=r/10, ry=.92+t*.71, thick=.012+(1-t)*.014
     const nSeg=5+Math.floor(t*4)
     for(let k=0;k<nSeg;k++){
       const sx=x0+(k+.25+.35*sin(r*3.1+k*5.3))*w/nSeg
       const sw=(.16+.26*(1-t))*(.7+.3*cos(r+k*2))
       if(sx-sw*.5>x0&&sx+sw*.5<x1){
         face([[sx-sw*.5,ry,-.286],[sx+sw*.5,ry,-.286],[sx+sw*.46,ry+thick,-.286],[sx-sw*.46,ry+thick,-.286]],
           r%3===0?[0x9cf8ff,white,mist,0x7cecf6]:r%3===1?[0xffe8a6,0xb6fbff,0x7de8f5,0x58d8e8]:[0x48d2e6,0x94f4ff,0xc8ffff,0x58dce8])
       }
     }
   }
   // Distant sunlit timber walking pier & repeating pier pilings dipping into the lagoon.
   box(xm,1.648,-.266,w,.036,.024,0xbc6d40,0xffc978)
   box(xm,1.666,-.264,w,.008,.026,0xffe4a0,sun)
   const pilings=Math.max(3,Math.round(w/.38))
   for(let i=0;i<=pilings;i++){
     const px=x0+w*i/pilings
     box(px,1.56,-.270,.022,.16,.014,0x763b2a,0xa85a38)
     face([[px-.04,1.46,-.284],[px+.04,1.46,-.284],[px+.025,1.49,-.284],[px-.025,1.49,-.284]],[0x156f88,0x1d89a2,0x34b4c6,0x1d89a2])
   }
 }
 // Broken hot-pink & rose-coral vertical pavilion reflections shimmering on the lagoon water,
 // plus crisp pavilion finial highlights & scalloped cream eave pearls across the distant shoreline.
 for(const [cx,r] of [[-4.2,.46],[-2.0,.32],[-1.3,.24],[1.48,.60]]){
   for(let k=0;k<6;k++){
     const ry=1.08+k*.088, rw=r*(1.35-k*.10)*(.75+.25*cos(k*2.1))
     if(cx+rw<-.79||cx-rw>.79){
       face([[cx-rw,ry,-.285],[cx+rw,ry,-.285],[cx+rw*.9,ry+.032,-.285],[cx-rw*.9,ry+.032,-.285]],
         k%2?[0xff84b8,0xffb4d8,0xff96c6,0xff74ac]:[0xff5c9c,0xff9cc6,0xffc4e0,0xff6ea8])
     }
   }
   // Golden finial & sunlit dome crest highlight on each distant pink-domed pavilion.
   spin(cx,1.67+r*1.40,-.19,[[0,.032,.024,gold],[.045,.046,.032,sun],[.11,0,0,white]],6)
   for(let e=-3;e<=3;e++)bead(cx+e*r*.28,1.67+r*.80,-.185,.024,.022,.02,cream,white,5)
 }
 // Sunlit emerald-lemon palm-frond highlights & soft diagonal upper-left morning sunbeams.
 for(const [px,py,dir,sc] of [[-4.42,2.78,1,.62],[-1.12,2.92,-1,.48],[2.18,2.52,-1,.46]]){
   for(let f=0;f<5;f++){
     const a=(-.55+f*.34)*dir
     const tip=[px+sin(a)*sc,py+cos(a)*sc*.65-.18*sc,-.185]
     face([[px,py,-.195],[px+sin(a)*.45*sc,py+cos(a)*.45*sc+.06,-.185],tip],[0x46b856,0xb8f042,0xfff078])
   }
 }
 dapple(()=>{
   for(const [x0,x1,x2,x3] of [[-4.55,-4.08,-2.45,-3.02],[-3.68,-3.30,-1.65,-2.12],[-2.82,-2.52,-1.05,-1.44]]){
     face([[x0,3.55,-.258],[x1,3.55,-.258],[x2,1.68,-.258],[x3,1.68,-.258]],[0xffebb2,0xfff6d2,0x8ae8f8,0xb8f4ff])
   }
 })

 // Festive overhead seaside bunting pennants: two main swags with punched cream drop emblems,
 // glowing teardrop festoon bulbs with warm amber halos, plus subtle upper-corner background swags.
 for(const s of sides){
   const line=Array.from({length:21},(_,i)=>{
     const t=i/20
     return [s*(.255+3.35*t),3.41-.642*sin(t*pi)+.11*t,.168-.341*t]
   })
   pipe(line,.015,brass)
   for(const p of [line[0],line[20]])pipe([p,[p[0],4.66,p[2]]],.008,copper,4)
   for(let i=1;i<20;i+=2){
     const p=line[i],q=line[i+1],x=(p[0]+q[0])/2,y=(p[1]+q[1])/2,z=p[2]
     const pal=[0xff5274,0xffdc34,0x2e64e6,0xff63b5,0x2ee0f4]
     const hue=pal[((i-1)/2)%pal.length]
     face([p,q,[x+.012,y-.305,z+.028]],[sun,hue,shade(hue,.86)])
     face([p,q,[x,y-.045,z+.012]],[cream,sun,gold])
     face([[x-.042,y-.082,z+.026],[x+.042,y-.082,z+.026],[x,y-.162,z+.031]],cream)
     if(i%4===1){
       const [u,v,d]=q
       pipe([q,[u,v-.132,d]],.009,brass)
       bead(u,v-.132,d,.016,.016,.016,gold,sun,6)
       drop(u,v-.174,d,.034,0xffd248,white)
       dapple(()=>bead(u,v-.176,d,.068,.078,.052,0xffe47a,sun,7))
     }
   }
   // Subtle upper-corner secondary seaside swag framing the sky window cleanly outside the shell crest.
   const backLine=Array.from({length:11},(_,i)=>{
     const t=i/10
     return [s*(1.85+2.35*t),3.52-.28*sin(t*pi),-.16]
   })
   pipe(backLine,.010,brass)
   for(let i=1;i<10;i+=2){
     const p=backLine[i],q=backLine[i+1],x=(p[0]+q[0])/2,y=(p[1]+q[1])/2
     const hue=[0xffdc34,0xff5c8a,0x3474f0,0x48e6f4][((i-1)/2)%4]
     face([p,q,[x,y-.21,-.14]],[sun,hue,hue])
   }
 }
 mount(paint,'Sniffle · rising tears and prize counter')
 mount(glass,'Sniffle · glassware',group,.28)
 mount(dapples,'Sniffle · sunlit dapples and glass sheen',group,.34)
 mount(guest,'Tideworks · umbrella guest',ctx.group('people0'))
}
