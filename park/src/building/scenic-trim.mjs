// Secondary silhouettes, in plan metres. Each pocket is its own culling unit.
// Facet colours and highlights are baked into one opaque draw per pocket.
import * as T from 'three'
import {ctx,cos,sin,tau} from '../core/scene-context.mjs'

const brass='#ec923c',gold='#ffd46b',cream='#fff2c4',bronze='#934634',ink='#352040'
const garnet='#891b4b',pink='#ff5c89',jade='#137877',mint='#7df0cc'
const opals=['#68e7fa','#5294e1','#bb8bf9','#ffa9dc','#ffdf99',cream]
const samples=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
const offset=([x,y,z],a,b,c)=>[x+a,y+b,z+c]
const facing=(x,y,z,angle=0)=>(a,b,d=0)=>[x+a*cos(angle)+d*sin(angle),y+b,z+a*sin(angle)-d*cos(angle)]
const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
const palette=new Map()
function pocket(level,name,build){
 const pos=[],rgb=[]
 function vertex([x,y,z],color){
   if(!palette.has(color))palette.set(color,new T.Color(color))
   const c=palette.get(color)
   pos.push(x,y,-z)
   rgb.push(c.r,c.g,c.b)
 }
 function tri(a,b,c,u,v=u,w=u){vertex(a,u);vertex(b,v);vertex(c,w)}
 function quad(a,b,c,d,u,v=u,w=u,t=v){tri(a,b,c,u,v,w);tri(a,c,d,u,w,t)}
 function gem([x,y,z],rx,ry,rz,hi,lo,n=6){
   const rim=i=>[x+rx*cos(tau*i/n),y,z+rz*sin(tau*i/n)]
   for(let i=0;i<n;i++){
     tri([x,y+ry,z],rim(i),rim(i+1),hi,i%2?lo:hi,hi)
     tri([x,y-ry,z],rim(i+1),rim(i),lo,hi,lo)
   }
 }
 // Diamond-section wire follows a space curve. Parallel transport the
 // transverse axis to avoid flips where a hook passes through vertical.
 function wire(points,r,hi=gold,lo=bronze){
   let prev,side=new T.Vector3(0,0,1)
   for(let j=0;j<points.length;j++){
     const p=new T.Vector3(...points[j])
     const d=new T.Vector3(...points[Math.min(j+1,points.length-1)]).sub(new T.Vector3(...points[Math.max(0,j-1)])).normalize()
     side.addScaledVector(d,-side.dot(d))
     if(side.lengthSq()<1e-6)side.set(1,0,0).cross(d)
     side.normalize()
     const up=new T.Vector3().crossVectors(d,side)
     const row=[side,up,side,up].map((axis,i)=>p.clone().addScaledVector(axis,i<2?r:-r).toArray())
     if(prev)for(let i=0;i<4;i++){
       const k=(i+1)%4
       quad(prev[i],row[i],row[k],prev[k],i<2?hi:lo,i<2?hi:lo,k<2?hi:lo,k<2?hi:lo)
     }
     prev=row
   }
 }
 // A kite cut, with a gold bezel whose edge remains visible from the side.
 function facet(f,x,y,w,h,angle,c,depth=0){
   const p=(a,b,z=0)=>f(x+w*a*cos(angle)+h*b*sin(angle),y+h*b*cos(angle)-w*a*sin(angle),depth+z)
   const ring=(s,z)=>[[0,-1],[.81,-.32],[1,.2],[0,1],[-1,.2],[-.81,-.32]].map(([a,b])=>p(s*a,s*b,z))
   const rim=ring(1,0),inner=ring(.83,.18*w)
   for(let i=0;i<6;i++){
     const k=(i+1)%6
     quad(rim[i],rim[k],inner[k],inner[i],i<3?brass:cream,gold,bronze,gold)
     tri(inner[i],inner[k],p(0,.04,.7*w),c[i%c.length],c[(i+1)%c.length],c[0])
     tri(rim[k],rim[i],p(0,.04,-.42*w),bronze,gold,c[1])
   }
 }
 function star(f,x,y,r,d,hi,lo,n=5){
   const edge=i=>f(x+sin(Math.PI*i/n)*r*(i%2?.57:1),y+cos(Math.PI*i/n)*r*(i%2?.57:1),d)
   for(let i=0;i<2*n;i++){
     tri(edge(i),edge(i+1),f(x,y,d+.31*r),i%2?hi:lo,lo,hi)
     tri(edge(i+1),edge(i),f(x,y,d-.23*r),hi,lo,lo)
   }
 }
 build({tri,quad,wire,gem,facet,star})
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const mesh=new T.Mesh(geo,material)
 mesh.name=name
 ctx.group('trim'+level).add(mesh)
}

function resonator({quad,wire,gem}){
 const p=(a,r,y)=>[-14+r*cos(a),6.08+y,66.4+r*sin(a)]
 for(let j=0;j<8;j++){
   const a=tau*j/8,edge=s=>[p(a+s*.38,.405,.465),p(a+s*.29,.304,.56),p(a+s*.28,.226,.69),p(a+s*.28,.17,.86),p(a+s*.38,.145,.997)]
   const ridge=[p(a,.429,.465),p(a,.349,.56),p(a,.279,.69),p(a,.19,.86),p(a,.15,.997)]
   for(const s of [-1,1]){
     const rim=edge(s)
     for(let i=0;i<4;i++)quad(rim[i],rim[i+1],ridge[i+1],ridge[i],ink,garnet,s<0?jade:mint,jade)
     wire(rim,.011,brass,bronze)
   }
   // Swept enamel reeds carry the eye from the flutes to the suspended crown.
   const reed=(t,d)=>p(a+.44*t+d*.13*sin(Math.PI*t),.147+.38*t,.998+.37*sin(t*1.68)-.096*t**3-.08*Math.abs(d)*sin(Math.PI*t))
   for(let i=0;i<6;i++)for(const d of [-1,1]){
     const t=i/6,v=(i+1)/6
     quad(reed(t,0),reed(v,0),reed(v,d),reed(t,d),mint,cream,d>0?jade:'#05535d',jade)
   }
   wire(samples(6,t=>reed(t,0)),.012)
   gem(reed(1,0),.035,.064,.035,cream,brass)
   const scroll=samples(10,t=>p(a+.34,.185+.227*t+.059*sin(t*7),.585+.278*t+.085*sin(t*5)))
   wire(scroll,.032,mint,jade)
   gem(scroll.at(-1),.049,.045,.049,cream,brass)
   gem(p(a,.298,.653),.066,.118,.066,brass,garnet)
   gem(p(a,.322,.661),.048,.09,.048,'#fffacc','#ffac23')
 }
 for(const [r,h] of [[.418,.47],[.146,.998]])wire(samples(24,t=>p(t*tau,r,h)),.018)
}

function tiara({wire,facet,gem}){
 const f=facing(36.72,14.117,28.86,.49)
 for(const s of [-1,1]){
   const arch=samples(14,t=>f(s*.716*cos(t*1.57),.03+.56*sin(t*1.57),.01))
   wire(arch,.045,garnet,ink)
   wire(arch.map(p=>offset(p,.013,.024,-.029)),.013)
   for(let j=0;j<3;j++){
     const u=.16+j*.155,v=.64-j*.12
     facet(f,s*u,v,.094,.207-j*.018,s*(.66+j*.23),j===1?opals:[pink,garnet,'#ff9875'],.055)
   }
   const hook=samples(13,t=>f(s*(.51+.14*t+.085*sin(5*t)),.31+.26*t-.043*cos(t*6),.13))
   wire(hook,.012);gem(hook.at(-1),.038,.045,.038,cream,brass)
 }
 facet(f,0,.7,.146,.243,0,opals,.02)
}

function dreamers({wire,gem,star,facet,quad}){
 // Suspended to the left and right of the pillow throne, not in its sightline.
 for(const s of [-1,1]){
   const f=facing(-30.9+1.7*s,14.59,21.84,-s*.21)
   // A crescent cut from two bowed arcs, hanging clear of the stars.
   const moon=(t,r)=>f(s*(.77+(r?.31:.115)*sin(t*Math.PI)),.14+.68*t-.33,.045+r*.033)
   for(let j=0;j<12;j++){
     const a=j/12,b=(j+1)/12
     quad(moon(a,0),moon(b,0),moon(b,1),moon(a,1),cream,gold,'#ffa75b',cream)
   }
   wire(samples(12,t=>moon(t,1)),.018)
   wire([moon(1,1),f(s*.77,.94,.078)],.009)
   gem(moon(0,0),.043,.083,.043,gold,brass)
   for(let i=-1;i<=1;i++){
     const x=i*.326,y=.038+.125*Math.abs(i)
     wire([f(x,y+.12),f(x,.94)],.008)
     facet(f,x,y+.224,.043,.067,0,opals)
     const color=i===0?'#ffe3a0':i<0?'#ffaecb':'#dab4ff'
     star(f,x,y,.213,0,cream,color)
     for(const k of [-1,1]){
       wire(samples(5,t=>f(x+k*.052+.043*(t-.5),y-.028*sin(t*Math.PI)+.006,.061)),.009,ink,ink)
       gem(f(x+k*.083,y-.031,.044),.024,.014,.016,'#ff92ad','#ee678e')
       facet(f,x+k*.048,y+.195,.035,.071,k*.85,[mint,'#80b541',cream])
     }
     gem(f(x,y-.22),.028,.049,.028,cream,brass)
     if(i<1){
       const beads=samples(8,t=>f(x+.326*t,y-.19-.112*sin(t*3.14)+(i<0?-.125:.125)*t))
       wire(beads,.006)
       for(const b of beads)gem(b,.018,.018,.018,cream,'#e69ca1',4)
     }
   }
 }
}

function wings({quad,wire,gem,star}){
 // Maintain the two doorways beside the existing stage posts.
 for(const s of [-1,1]){
   const f=facing(31.4,6.485,34.13)
   const fold=(u,v)=>{
     const wave=cos(tau*6*u),gather=sin(Math.PI*v)
     const x=s*(3.72-u*(.42+.77*v*v-.22*gather))
     return f(x,.16+3.04*v+.37*u*(1-v),.05+.088*wave+.092*gather+.09*u)
   }
   for(let i=0;i<24;i++){
     const a=i/24,b=(i+1)/24
     for(let j=0;j<5;j++){
       const v=j/5,w=(j+1)/5,bright=i%4===0||i%4===3
       quad(fold(a,v),fold(b,v),fold(b,w),fold(a,w),bright?'#c5385b':ink,bright?'#901246':'#4b0a30',bright?'#fa5168':garnet,bright?garnet:ink)
     }
   }
   wire(samples(24,t=>fold(t,0)),.023)
   wire(samples(16,t=>fold(1,t)),.02)
   for(let i=0;i<2;i++)wire(samples(10,t=>f(s*(3.8-.44*t),1.18+.12*t-.084*sin(Math.PI*t)+i*.05,.36)),.024)
   wire([f(s*3.43,1.28,.36),f(s*3.38,.96,.37)],.019)
   gem(f(s*3.38,.84,.37),.094,.185,.085,gold,bronze)
   // Velvet returns turn the corner towards the audience on both sides.
   const side=(t,u)=>f(s*(3.68+.06*cos(t*tau*8)+u*.056),3.24-.58*sin(Math.PI*t)+u*.44,.19+t*2.14)
   for(let i=0;i<32;i++){
     const a=i/32,b=(i+1)/32
     quad(side(a,0),side(b,0),side(b,1),side(a,1),i%4<2?pink:garnet,garnet,ink,'#54082e')
   }
   wire(samples(32,t=>side(t,0)),.033)
   wire([side(1,1),side(1,0),offset(side(1,0),0,-.42,0)],.032)
   star(f,s*3.74,2.82,.293,2.33,cream,brass)
 }
}

function inkStamps({tri,wire,gem,star}){
 // The sampler hangs on the west end, keeping the south shelf and lift free.
 const f=facing(-14.003,.51,52.727,-Math.PI/2)
 for(const [i,c] of ['#ff8332','#0ccaae','#fd3168'].entries()){
   const x=(i-1)*.267
   const rim=samples(16,t=>f(x+.126*cos(tau*t),.04+.139*sin(tau*t),.014))
   wire(rim,.013,cream,brass)
   for(let j=0;j<16;j++)tri(f(x,.04,.023),rim[j],rim[j+1],cream,cream,'#ffc888')
   const splat=samples(30,t=>{
     const a=t*tau,r=.069+.021*cos(5*a+i*4)+.009*sin(3*a)
     return f(x+cos(a)*r,.04+sin(a)*r,.033)
   })
   for(let j=0;j<30;j++)tri(f(x,.04,.052),splat[j],splat[j+1],c,c,j%3?c:'#ffddd3')
   gem(f(x-.021,.081,.054),.014,.009,.007,cream,cream)
   wire([f(x,-.15,0),f(x,-.15,.065),f(x,-.073,.069)],.022)
 }
 wire([f(-.396,-.171,.046),f(.396,-.171,.046)],.036,gold,garnet)
 star(f,0,.253,.123,.034,cream,'#ff6832')
 for(const s of [-1,1])for(let k=0;k<3;k++)gem(f(s*(.17+.08*k),.23+.04*sin(k*2),.026),.032,.031,.027,k%2?pink:mint,garnet)
}

function boughs({wire,quad,gem,facet}){
 for(const x of [-16,-10.5,-3.5,3.5,10.5,16]){
   const f=facing(x,15.28,55.87)
   facet(f,0,.39,.151,.44,0,[pink,garnet,brass],.22)
   for(const s of [-1,1]){
     const curve=(t,h=0)=>f(s*(.118+2.55*t),1.16*(1-(1-t)**3)+h,.042+.24*t)
     // Slotted bronze brackets, inlaid ribs and a pendant on the underside.
     for(let i=0;i<10;i++){
       const a=i/10,b=(i+1)/10
       quad(curve(a),curve(b),curve(b,-.16),curve(a,-.16),gold,brass,bronze,ink)
     }
     wire(samples(12,t=>curve(t,-.16)),.024)
     for(let i=0;i<4;i++){
       const u=.15+.18*i
       const base=curve(u),end=offset(base,s*.85,-.35+.07*i,-.27)
       const mid=offset(base,s*.45,.12,-.18)
       for(const k of [-1,1]){
         const rib=offset(mid,k*.07,-.21,k*.19)
         quad(base,rib,end,mid,ink,k===1?'#07836a':'#77c351','#ebd76d',jade)
       }
       wire([base,mid,end],.015,'#dce56a','#416035')
     }
     // Train-side leaves fold out over the platform rather than into the train.
     for(let j=0;j<3;j++){
       const q=curve(.14+.3*j,-.12)
       const leaf=(t,d)=>offset(q,s*(.45*t+.38*d*sin(t*3.14)),.23*sin(t*3.14)-.30*t-.21*Math.abs(d)*sin(t*3.14),-1.8*t)
       for(let n=0;n<6;n++)for(const d of [-1,1]){
         const a=n/6,b=(n+1)/6
         quad(leaf(a,0),leaf(b,0),leaf(b,d),leaf(a,d),jade,'#9bdb48',d===1?'#16695f':'#4fa641',ink)
       }
       wire(samples(6,t=>leaf(t,0)),.019,'#ebed83',jade)
     }
     const stem=curve(.47,-.16),fruit=offset(stem,0,-.38,0)
     wire([stem,offset(fruit,0,.21,0)],.018)
     gem(fruit,.159,.257,.156,'#ffab84','#c21f61',8)
     gem(offset(fruit,0,.17,0),.166,.09,.166,cream,brass)
     for(const a of [-.65,0,.65])gem(offset(fruit,.127*sin(a),-.012,-.127*cos(a)),.044,.102,.042,cream,pink)
   }
 }
}

function grotto({quad,wire,star,facet}){
 // A shallow reveal around the existing 2.78 m inner lip. The two mineral
 // clusters grow inward from the wall above the perimeter display cases.
 const f=facing(-30.53,0,44.16)
 const line=[[-4.58,1.96],[-4.06,2.73],[-3.31,3.06],[-2.79,3.02],[-2.19,2.94],[-1.36,3.14],[-.72,3.01],[.17,3.11],[.87,2.97],[1.58,3.08],[2.28,2.91],[2.87,2.95],[3.67,2.72],[4.37,1.95]]
 const cut=(j,b)=>{const [x,y]=line[j];return f(x*(1+b*.007),y+b*.084,-.35+.073*b+.061*cos(j*3+b*.4)+.051*x*x)}
 const seams=['#075760','#1bb5ab','#81f4df','#ffb168','#f26980','#7d316f','#b760c1','#562c76']
 for(let j=1;j<line.length;j++)for(let b=0;b<seams.length-1;b++){
   quad(cut(j-1,b),cut(j,b),cut(j,b+1),cut(j-1,b+1),seams[b],seams[b+1],seams[b+1],seams[b])
 }
 // Tie the forward lip back into the original arch, including the soffit.
 const back=i=>{const [x,y]=line[i];return f(x,y+.04,-1.45+.061*x*x)}
 for(let j=1;j<line.length;j++){
   quad(cut(j-1,0),cut(j,0),back(j),back(j-1),'#0e333f','#16364c',jade,'#24456a')
 }
 for(const b of [1,3])wire(line.map((_,i)=>offset(cut(i,b),0,0,-.012)),.015,b===1?mint:cream,b===1?jade:brass)
 for(const s of [-1,1]){
   for(let j=0;j<4;j++){
     const x=s*(3.59+j*.184)
     facet(f,x,2.82+.28*sin(j*2),.235,.65+.19*cos(j*2),s*(j-1)*.29,['#e88dfa','#9d47c0','#422272','#ffbdf6'],.53+j*.068)
   }
   const p=t=>f(s*(3.62-1.86*t),2.39+.62*sin(t*1.73),.74-.73*t)
   wire(samples(12,p),.024)
   for(const t of [.18,.52,.83]){
     const tip=offset(p(t),0,-.22-.13*sin(t*6),0)
     wire([p(t),tip],.011)
     star(facing(...tip),0,0,.124,.012,cream,brass)
   }
 }
}

function pond({wire,facet,gem,tri}){
 // Only the original Station east vanity. Cuffs and shell sconces sit above
 // the existing counter, including the 750 mm low basin and its knee recess.
 for(let j=0;j<4;j++){
   const f=facing(32+j,2.292,9.158,Math.PI)
   const arch=samples(16,t=>f(.5-t,.22*sin(Math.PI*t)**.7))
   wire(arch,.033,gold,bronze)
   for(let k=-2;k<=2;k++)facet(f, .103*k,.155-.038*Math.abs(k),.079,.156,k*.57,Math.abs(k)===2?[mint,jade,gold]:['#ffb496',pink,garnet],.058)
   gem(f(0,.057,.117),.07,.07,.06,cream,brass)
   if(j===3)continue
   const p=f(-.5,-.43,.076)
   for(let k=-3;k<3;k++){
     const q=a=>offset(p,.135*sin(a*.36),.217*cos(a*.36),.042)
     tri(p,q(k),q(k+1),gold,k%2?cream:'#ffb394',cream)
   }
   gem(p,.041,.058,.051,gold,bronze)
 }
}

export function scenicTrim(){
 pocket(1,'Listening Room · fluted root collar',resonator)
 pocket(2,'Calyx · garnet tiara',tiara)
 pocket(2,'Pellune · sleepy sprout mobiles',dreamers)
 pocket(1,'Midway · tied velvet wings',wings)
 pocket(0,'Print Shop · ink stamp sampler',inkStamps)
 pocket(2,'Tree · bronze leaf brackets',boughs)
 pocket(0,'Little Lagoon · cut agate arch',grotto)
 pocket(0,'Pond · lotus sconce crowns',pond)
}

// Match the warm highlights in the base art without adding lights or a
// shader variant. Multiplication retains the value hierarchy of each ridge.
export function trimLighting(night){
 material.color.set(night?'#b3aec7':'#ffffff')
}
