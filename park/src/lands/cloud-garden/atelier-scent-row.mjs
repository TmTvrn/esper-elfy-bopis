// The scent row south of the jewelry court: its floor mats and divider trim, and the atomizer, testers and canopy of the salon.
import * as T from 'three'
import {V,ctx,cos,sin} from '../../core/scene-context.mjs'
import {aroundCircle,eachPairAround} from '../../core/lists.mjs'
import {GOLD,GOLD2} from './atelier-palette.mjs'

const PI=Math.PI
export function buildScentRow(FY){
 const {put}=ctx
  const DARK='#1a0f22'
  buildScentSalon(FY)
  // Flush inlaid floor threshold mats (12 mm tall, fully rollable) delineating the opt-in scent bays & Bad Apple frontage corner
  put('box',31.16,FY+.005,25.49,8.36,.01,1.4,GOLD2)
  put('box',31.16,FY+.006,25.49,8.26,.012,1.3,DARK)
  put('box',36.5,FY+.005,24.2,2.08,.01,1.2,GOLD2)
  put('box',36.5,FY+.006,24.2,1.98,.012,1.1,DARK)
  // Low-profile architectural rear divider trim flush along the north back of the four scent pedestals (z 26.14, h 0.56 m)
  put('box',31.16,FY+.28,26.14,8.24,.54,.034,DARK)
  put('box',31.16,FY+.565,26.14,8.28,.028,.048,GOLD2)
  put('box',31.16,FY+.025,26.14,8.28,.035,.042,GOLD2)
  // Five sculpted tapered brass divider stanchions strictly at row ends and inter-pedestal gaps (zero walkway intrusion)
  for(const sx of [27.06,28.95,31.05,33.35,35.26]){
   put('post',sx,FY+.02,26.14,.028,.04,.028,GOLD2)
   put('flute',sx,FY+.37,26.14,.022,.66,.022,GOLD)
   put('flute',sx,FY+.715,26.14,.02,.03,.02,GOLD2,0,0,PI)
   put('stone',sx,FY+.74,26.14,.018,.018,.018,GOLD)
  }
  // Slim parting trim tucked inside the 0.17 m back-to-back seam between Bad Apple (z <= 24.74) and Static Bloom (z >= 24.91)
  put('box',36.5,FY+.28,24.825,1.96,.54,.03,DARK)
  put('box',36.5,FY+.565,24.825,2.0,.026,.044,GOLD2)
  for(const sx of [35.54,37.46]){
   put('flute',sx,FY+.34,24.825,.018,.62,.018,GOLD)
   put('stone',sx,FY+.665,24.825,.016,.016,.016,GOLD2)
  }
}

// Scent row. The approved figures, cases and printed faces are in art-curio.
// Fit the glass cuts, embroidery and sample mechanisms to those exact mounts.
// Local axes are along the counter, above the floor, and toward its customer.
function buildScentSalon(floor){
 const xyz=[],rgb=[],paints=new Map(),tau=PI*2
 const snow='#fff9ed',cream='#ffeab4',gold='#ffb334',bronze='#a53824',wine='#460d34',ink='#170c2a'
 const metal=[bronze,'#db6821',gold,cream],rose=['#891134','#e61c54','#ff8890','#ffe0c8']
 const ruby=['#560826','#a40028','#f21743','#ff9b88'],grape=['#250831','#610c77','#c139ce','#ffb1ff']
 const sea=['#15496a','#1cacb6','#7af5d9','#f5ffd9'],violet=['#220f70','#4b3ce0','#b485ff','#fff4fb']
 const pearl=['#66369f','#b370ef','#ff97e3','#fff6c2']
 let offset=0
 function point([x,y,z],c){
  if(!paints.has(c))paints.set(c,new T.Color(c))
  const k=paints.get(c)
  xyz.push(x+offset,y,z);rgb.push(k.r,k.g,k.b)
 }
 function tri(a,b,c,A,B=A,C=A){point(a,A);point(b,B);point(c,C)}
 function quad(a,b,c,d,A,B=A,C=A,D=A){tri(a,b,c,A,B,C);tri(c,d,a,C,D,A)}
 function part(k,x,y,z,w,h,d,c,a=0,lit=false){
  ctx.put(k,32.2+x+offset,floor+y,25.5-z,w,h,d,c,0,0,a,lit)
 }
 const box=(...p)=>part('box',...p),bead=(...p)=>part('stone',...p)
 
 
 // Three longitudinal enamel planes with a bright ridge. Retain real depth
 // on return bends, handling curves that run almost directly away from us.
 function cord(path,r,p=metal,closed=false){
  const n=path.length
  const edges=path.map(([x,y,z],i)=>{
   const a=path[i-1]||(closed?path[n-1]:path[0]),b=path[i+1]||(closed?path[0]:path[n-1])
   const dx=b[0]-a[0],dy=b[1]-a[1],f=r/(Math.hypot(dx,dy)||1)
   if(!dx&&!dy)return [[x-r,y-r*.57,z],[x,y+r,z],[x+r,y-r*.57,z]]
   return [[x-dy*f,y+dx*f,z-r*.57],[x,y,z+r],[x+dy*f,y-dx*f,z-r*.57]]
  })
  for(let i=closed?0:1;i<n;i++){
   const [a,b,c]=edges[(i+n-1)%n],[d,e,f]=edges[i]
   quad(a,b,e,d,p[2],p[3],p[2],p[1]);quad(c,b,e,f,p[0],p[2],p[3],p[1])
   if(r>.01)quad(a,d,f,c,p[0],p[1],p[1],p[0])
  }
 }
 // A fluted revolved shell, or a broad tapered stopper. Each profile pair
 // gives its height and waist as fractions of the whole. The helical ridges
 // catch warm and cool highlights on opposite sides of the glass.
 function cut(x,y,z,w,h,d,p,profile,n=8,twist=0,tilt=0){
  let last
  profile.forEach(([t,r],i)=>{
   const row=aroundCircle(n,(a,j)=>{
    const b=a+t*twist,k=r*(twist&&j%2?1.14:1),u=w*k*cos(b),v=h*t
    return [x+u*cos(tilt)-v*sin(tilt),y+v*cos(tilt)+u*sin(tilt),z+d*k*sin(b)]
   })
   if(i)eachPairAround(row,(a,b,j)=>{
    const A=last[j],B=last[(j+1)%n],s=j%2,l=(j+2*i)%7===0
    const rim=i===1||i===profile.length-1
    if(profile[i-1][1])tri(A,B,a,rim?p[2]:p[s],l?p[3]:p[2-s],s?p[2]:p[1])
    if(r)tri(a,b,B,s?p[3]:p[2],rim?p[3]:p[s],l?snow:p[1+s])
   })
   last=row
  })
 }
 const jewel=[[0,0],[.59,1],[.78,.87],[1,0]],orb=[[0,0],[.16,.76],[.48,1],[.78,.87],[1,0]]
 const ferrule=[[0,0],[0,1],[.8,1],[1,.82],[1,0]]
 function stud(x,y,z,r,h=r,p=metal){cut(x,y-h,z,r,h*2,r,p,[[0,0],[.52,1],[1,0]],6)}
 function star(x,y,z,r,n=4,p=metal){
  eachPairAround(aroundCircle(n*2,(a,j)=>[x+r*sin(a)*(j%2?.33:1),y+r*cos(a)*(j%2?.33:1),z]),(a,b,j)=>{
   tri([x,y,z+r*.29],a,b,p[j%2?2:3],p[j%2?0:3],p[1])
  })
 }
 function heart(x,y,z,r,p){
  const outline=[[0,.47],[-.36,.79],[-.78,.72],[-1,.33],[-.89,-.12],[0,-1],[.89,-.12],[1,.33],[.78,.72],[.36,.79]]
  eachPairAround(outline.map(([a,b])=>[x+a*r,y+b*r,z]),(a,b,j)=>{
   tri([x,y,z+r*.32],a,b,p[2],p[j%2?3:1],p[j%3?0:3])
   tri([x,y,z-r*.35],a,b,p[0],p[2],p[1])
  })
 }
 function pad(x,y,z,w,d,c,edge){
  eachPairAround(aroundCircle(12,a=>[x+w*cos(a),y,z+d*sin(a)]),(a,b)=>tri([x,y,z],a,b,c,edge,edge))
 }
 function bow(x,y,z,r,p){
  for(const s of [-1,1]){
   const a=[x,y,z],b=[x+s*r,y+r*.47,z],c=[x+s*.92*r,y-r*.48,z],d=[x+s*.83*r,y,z+r*.34]
   tri(a,b,d,p[0],p[3],p[1]);tri(a,c,d,p[1],p[0],p[2]);tri(d,b,c,p[0],p[2],p[0])
   tri(a,[x+s*.25*r,y-r,z],[x+s*.81*r,y-r*.71,z-r*.15],p[1],p[2],p[0])
  }
  stud(x,y,z+r*.1,r*.25,r*.26,p)
 }
 function tester(x,y,z,r,h,p){
  cut(x,y,z,r,h*.64,r,p,[[0,0],[0,.62],[.36,1],[.91,.48],[1,0]],8,.55)
  cut(x,y+h*.56,z,r*.52,h*.17,r*.52,metal,ferrule,6)
  cut(x,y+h*.72,z,r*.58,h*.29,r*.58,p,jewel,6,.35)
  star(x-r*.36,y+h*.36,z+r*.82,r*.32,4,[p[2],p[3],snow,snow])
 }
 // Fluted brass apothecary cup holding a staggered fan of cream scent-blot paper strips.
 function blotterCup(x,y,z,r=.052,h=.082,tint=rose){
  pad(x,y+.002,z,r*1.38,r*1.22,ink,'#561631')
  cut(x,y,z,r,h,r,metal,[[0,0],[0,.74],[.42,.82],[.88,1],[1,.94],[1,0]],8)
  for(let i=-1;i<=1;i++){
   const tilt=i*.34,bh=h*(1.45+(1-Math.abs(i))*.28),bw=r*.46
   const bx=x+i*r*.24,bz=z+i*.007
   const c=(a,b)=>[bx+a*cos(tilt)-b*sin(tilt),y+h*.72+b*cos(tilt)+a*sin(tilt),bz-b*.08]
   quad(c(-bw,0),c(bw,0),c(bw*.86,bh),c(-bw*.86,bh),cream,snow,snow,tint[3])
   tri(c(-bw*.86,bh),c(bw*.86,bh),c(0,bh+bw*.62),snow,cream,tint[2])
   star(...c(0,bh*.68),bw*.58,4,tint)
  }
 }
 // Brass-beveled miniature velvet tester tray with painted contact shadow and corner studs.
 function velvetTray(x,y,z,w,d,fill=wine,rim=metal){
  pad(x,y+.002,z,w*1.16,d*1.18,ink,'#4e1435')
  const h=.024,hw=w*.9,hd=d*.9
  quad([x-w,y+.004,z+d],[x+w,y+.004,z+d],[x+w,y+h,z+d],[x-w,y+h,z+d],rim[0],rim[1],rim[3],rim[2])
  quad([x-w,y+h,z-d],[x+w,y+h,z-d],[x+w,y+h,z+d],[x-w,y+h,z+d],rim[1],rim[2],rim[3],rim[2])
  quad([x-hw,y+h+.003,z-hd],[x+hw,y+h+.003,z-hd],[x+hw,y+h+.003,z+hd],[x-hw,y+h+.003,z+hd],ink,fill,fill,ink)
  for(const sx of [-1,1])for(const sz of [-1,1])stud(x+sx*w*.92,y+h+.006,z+sz*d*.92,.012,.011,rim)
 }
 // Jewel-toned botanical apothecary crystal sprig: slender stem, faceted petals, lit heart.
 function botanicalSprig(x,y,z,s,p,tilt=0){
  const P=(a,b,c)=>[x+a*cos(tilt)-b*sin(tilt),y+b*cos(tilt)+a*sin(tilt),z+c]
  cord([P(0,0,0),P(.02*s,.46*s,.01*s),P(-.01*s,.84*s,.03*s)],.01*s,metal)
  for(const [u,v,a,r] of [[-.14,.42,-.65,.19],[.16,.5,.58,.18],[-.1,.74,-.42,.16],[.13,.8,.38,.15],[0,.96,0,.17]]){
   const base=P(u*s,v*s,.02*s),tip=P((u+sin(a)*r)*s,(v+cos(a)*r)*s,.06*s)
   const l=P((u+sin(a-.5)*r*.58)*s,(v+cos(a-.5)*r*.58)*s,.03*s)
   const ri=P((u+sin(a+.5)*r*.58)*s,(v+cos(a+.5)*r*.58)*s,.07*s)
   tri(base,l,tip,p[0],p[2],p[3]);tri(base,tip,ri,p[1],snow,p[2])
  }
  stud(...P(0,.88*s,.06*s),.026*s,.026*s,metal)
 }
 // Step bevels, double-brass label framing, toe-kick cove glow and painted contact shadows.
 // Keep every approved label face (including the pending knit-pair name) 100% unobstructed.
 for(const [u,w,tone] of [[-4.3,.9,'#906599'],[-2.2,.9,'#cc568b'],[0,1,'#a01c50'],[2.2,.9,'#9f2655']]){
  offset=u
  const m=w-.124
  // Flush painted dark-plum contact shadow tucked strictly inside the N05b threshold mat, plus warm brass toe-kick cove
  quad([-w-.03,.014,.606],[w+.03,.014,.606],[w+.04,.014,.648],[-w-.04,.014,.648],'#110619','#110619','#241232','#241232')
  quad([-w,.018,.615],[w,.018,.615],[w,.054,.615],[-w,.054,.615],bronze,gold,cream,gold)
  cord([[-w,.056,.622],[w,.056,.622]],.008)
  for(const s of [-1,1]){
   quad([s*m,.109,.61],[s*w,.058,.61],[s*w,.5,.61],[s*m,.405,.61],wine,tone,ink,wine)
   cord([[s*m,.108,.62],[s*m,.412,.62]],.01)
   cord([[s*(w-.022),.062,.62],[s*(w-.022),.496,.62]],.008)
   for(const cy of [.114,.406])stud(s*m,cy,.625,.014,.014)
   star(s*(w-.068),.266,.622,.042)
  }
  for(const h of [.108,.122,.408,.492])cord([[-m,h,.619],[m,h,.619]],h===.108||h===.408?.009:.007)
  // Veined rose-marble cornice nosing + crisp gleaming brass top-edge piping
  for(let i=0;i<12;i++){
   const a=(2*i/12-1)*(w+.04),b=a+2*(w+.04)/12
   quad([a,.501,.643],[b,.501,.643],[b,.56,.643],[a,.56,.643],'#bd7472','#ffc89f',i%3?cream:snow,'#ffb9c2')
  }
  cord([[-w-.038,.562,.644],[w+.038,.562,.644]],.007)
  quad([-w,.561,-.6],[w,.561,-.6],[w,.561,.61],[-w,.561,.61],tone,'#f2ac92',cream,'#ffb8a2')
 }

 // Flush mosaic of tiny enamel diamonds in the aisle floor leading the eye along the counter fronts. Painted only, no relief.
 offset=0
 for(let i=0;i<22;i++){
  const cx=-5.0+i*.4,c=[[ '#c2336a','#ff8aa8'],['#3ec9b4','#bff8ea'],['#f0a22a','#ffe08a'],['#7a4ad8','#cdb0ff']][i%4]
  quad([cx-.17,.012,1.12],[cx,.012,.9],[cx+.17,.012,1.12],[cx,.012,1.34],c[0],c[1],c[0],'#fff4d6')
  tri([cx+.17,.012,1.12],[cx+.23,.012,.94],[cx+.23,.012,1.3],gold,cream,cream)
 }
 cord([[-5.2,.016,.78],[3.35,.016,.78]],.008,[bronze,bronze,gold,gold])
 cord([[-5.2,.016,1.46],[3.35,.016,1.46]],.008,[bronze,bronze,gold,gold])
 // Chrome Fang (far-left bay): grounded collar, faceted sapphire-chrome rim ribs (clear of approved
 // Chrome Fang lettering) and a miniature indigo-velvet tester tray with cobalt vials & blotter cup.
 offset=-4.3
 pad(0,.564,.02,.52,.36,ink,'#5d3c68')
 cut(0,.565,0,.46,.058,.46,[ink,'#434f88','#b8c8ee',snow],ferrule,14)
 for(const s of [-1,1]){
  cord(Array.from({length:11},(_,i)=>{const a=-.85+i*.17;return [s*.618*cos(a),1.14+.618*sin(a),.07]}),.014,[ink,'#5068c8','#b8d2ff',snow])
  star(s*.57,1.42,.15,.034,4,sea)
 }
 star(.16,2.24,.21,.036,4,sea)
 velvetTray(.58,.566,.34,.24,.18,'#1c1746',[bronze,'#6e82c8','#c8d8ff',snow])
 tester(.48,.592,.33,.05,.21,violet)
 tester(.60,.592,.29,.044,.18,sea)
 blotterCup(.69,.592,.38,.044,.072,violet)


 // A giant atomizer hung beneath the Atelier silk. Its spray crosses
 // above the sightline to the lettering one aisle behind the testers.
 offset=0
 const opals=['#f16c94','#ffbc7c','#ffed9f','#91f6ce','#6ddaff','#a288ff','#ed8ff5','#f66fc3']
 function silk(path,n,w,phase){
  const curve=new T.CatmullRomCurve3(path.map(q=>new T.Vector3(...q)))
  let prev
  for(let i=0;i<=n;i++){
   const t=i/n,f=curve.getPoint(t),v=curve.getTangent(t)
   const a=phase+8*t,wide=w*(.085+.915*Math.pow(sin(t*PI),.55))
   const row=[-1,-.42,.21,1].map((s,j)=>{
    const k=wide*s
    return [f.x-v.y*k*cos(a),f.y+v.x*k*cos(a),f.z+k*sin(a)+wide*(j%2?.22:-.16)]
   })
   if(i)for(let j=0;j<3;j++){
    const k=(Math.floor(30*t)+j)%8,m=opals[k],l=opals[(k+1)%8]
    tri(prev[j],prev[j+1],row[j],m,j===1?'#9256cc':l,i%4?l:snow)
    tri(row[j+1],prev[j+1],row[j],l,i%3?m:cream,j===1?m:'#fec2e4')
   }
   if(prev)for(const j of [0,3]){
    const a=prev[j],b=row[j],inner=j===0?1:2
    const hem=(p,q)=>p.map((x,k)=>x+.058*(q[k]-x))
    quad(a,b,hem(b,row[inner]),hem(a,prev[inner]),cream,snow,'#ffe8bd','#ffd568')
   }
   prev=row
  }
 }
 // Overhead jewel-toned coffered apothecary canopy (strictly south of opt-in boundary z_plan <= 26.07).
 // Tilted gently toward the viewer so dark-plum coffers, glowing cyan light ribs and brass valances read cleanly.
 {
  const bx0=-4.95,bx1=4.35,nBays=7,bw=(bx1-bx0)/nBays
  const zB=-.56,zF=1.06,yB=4.46,yF=5.04
  // Quiet dark-plum matte north baffle + hairline brass trim facing the bright Jewelry Court (zero north spill)
  quad([bx0,yB,zB-.014],[bx1,yB,zB-.014],[bx1,yF+.02,zB-.014],[bx0,yF+.02,zB-.014],'#1b0e26','#1b0e26','#150a1e','#150a1e')
  cord([[bx0,yB+.02,zB-.018],[bx1,yB+.02,zB-.018]],.012,[bronze,bronze,gold,gold])
  for(let i=0;i<nBays;i++){
   const x0=bx0+i*bw,x1=x0+bw,xm=(x0+x1)/2,inL=x0+.11,inR=x1-.11
   // Deep plum outer coffer frame & darker recessed inner coffer ceiling
   quad([x0,yB,zB],[x1,yB,zB],[x1,yF,zF],[x0,yF,zF],'#26092d','#360f3d','#1f0827','#2c0c34')
   quad([inL,yB+.05,zB+.12],[inR,yB+.05,zB+.12],[inR,yF-.03,zF-.12],[inL,yF-.03,zF-.12],'#180620','#260b32','#14051c','#22092c')
   // Center warm plum-rose faceted chevron accent inside each coffer
   tri([xm,yB+.045,zB+.12],[inL,yB+.045,zB+.12],[xm,yF-.035,zF-.12],'#3c1348','#22092c','#2e0d3a')
   tri([xm,yB+.045,zB+.12],[xm,yF-.035,zF-.12],[inR,yB+.045,zB+.12],'#4a1752','#2e0d3a','#22092c')
   // Brass coffer divider ribs & recessed glowing cyan apothecary light strips on interior seams
   if(i>0){
    const sB=x0-.036,sR=x0+.036
    quad([sB,yB-.01,zB+.02],[sR,yB-.01,zB+.02],[sR,yF-.01,zF-.02],[sB,yF-.01,zF-.02],'#1a4e64','#6af8ff','#d6ffff','#34d8ee')
    cord([[sB-.012,yB-.012,zB+.02],[sB-.012,yF-.012,zF-.02]],.013)
    cord([[sR+.012,yB-.012,zB+.02],[sR+.012,yF-.012,zF-.02]],.013)
   }
  }
  // Ornate brass-and-plum canopy valance fascia along the rear edge with warm amber downlight domes
  quad([bx0,yB-.06,zB+.006],[bx1,yB-.06,zB+.006],[bx1,yB+.01,zB+.006],[bx0,yB+.01,zB+.006],ink,wine,wine,ink)
  cord([[bx0,yB-.062,zB+.014],[bx1,yB-.062,zB+.014]],.016)
  cord([[bx0,yB+.006,zB+.012],[bx1,yB+.006,zB+.012]],.011)
  for(const lx of [-4.3,-2.2,0,2.2]){
   cut(lx,yB-.055,zB+.28,.075,.042,.075,metal,ferrule,8)
   pad(lx,yB-.058,zB+.28,.056,.056,snow,cream)
  }
 }
 // Hero giant faceted rose-gold crystal atomizer, gleaming stepped collar, quilted squeeze bulb & tassel.
 cut(-2.53,2.69,-.49,.83,.95,.405,['#932758','#f25b70','#ffaf68','#fff3c4'],[[0,0],[.12,.58],[.38,1],[.69,.9],[.88,.41],[1,0]],16,1.05,.26)
 // Luminous specular facet ribs & warm amber internal crystal glint on the giant atomizer
 cord([[-2.98,2.92,-.18],[-2.72,3.18,-.12],[-2.54,3.44,-.24]],.014,[cream,cream,snow,snow])
 cord([[-2.04,3.02,-.22],[-2.26,3.31,-.14],[-2.56,3.48,-.24]],.012,[gold,cream,snow,snow])
 star(-2.78,3.16,-.11,.105,4,[gold,cream,snow,snow])
 star(-2.18,2.94,-.16,.072,4,rose)
 cut(-2.75,3.51,-.49,.207,.24,.16,metal,ferrule,10,0,.26)
 cut(-2.78,3.68,-.49,.235,.065,.185,metal,ferrule,10,0,.26)
 for(let k=0;k<6;k++){const a=k*PI/3;stud(-2.78+.21*cos(a),3.71,-.49+.16*sin(a),.022,.022)}
 cord([[-2.81,3.72,-.49],[-2.87,3.85,-.49],[-3.02,3.87,-.48],[-3.15,3.84,-.47]],.057)
 cut(-3.41,3.6,-.47,.29,.46,.205,['#580b4b','#b02472','#fb5489','#ffbc75'],orb,12,.68,-.28)
 // Quilted diamond highlight ribs & hanging silk tassel on the giant squeeze bulb
 for(let k=-1;k<=1;k++)cord([[-3.58+k*.08,3.96,-.32],[-3.44+k*.09,3.78,-.28],[-3.26+k*.07,3.64,-.33]],.01,[wine,'#d83a88','#ff9ec8',cream])
 cord([[-3.48,3.58,-.42],[-3.56,3.38,-.38],[-3.6,3.2,-.36]],.014)
 cut(-3.6,3.06,-.36,.06,.15,.06,rose,[[0,0],[.15,1],[.75,.52],[1,0]],8)
 cord([[-2.71,3.66,-.49],[-2.48,3.72,-.49],[-2.34,3.81,-.48]],.046)
 cut(-2.34,3.81,-.48,.062,.075,.062,metal,ferrule,8,0,-1.1)
 // Opalescent silk ribbons arching cleanly ABOVE the BOHEMIAN BLENDS sightline so every letter stays 100% clear.
 silk([[-2.37,3.81,-.48],[-1.76,3.96,-.34],[-1.05,4.34,.1],[.12,4.5,.34],[1.24,4.36,.12],[2.25,3.7,-.3],[2.95,3.74,-.18],[3.32,4.24,.04]],44,.2,-1.65)
 silk([[-2.1,3.4,-.41],[-1.84,3.74,-.32],[-1.64,3.44,-.24],[-1.96,3.3,-.4],[-2.18,3.62,-.5],[-1.9,4.0,-.46],[-1.5,4.2,-.4]],28,.105,.6)
 silk([[2.55,3.62,-.26],[2.06,3.52,-.22],[1.85,3.96,-.48],[2.68,4.24,-.46],[3.58,3.78,-.16],[4.18,4.12,-.24]],31,.195,.1)
 // Hanging faceted crystal pendants on beaded brass chains (strictly flanking BOHEMIAN BLENDS; zero text obstruction).
 for(const [x,y,z,r,p] of [[-3.25,2.47,-.49,.088,sea],[-1.55,3.24,-.26,.086,grape],[-1.13,2.84,-.03,.118,pearl],[1.62,3.36,.16,.094,rose],[1.88,2.89,-.05,.14,violet],[2.38,3.28,-.18,.088,pearl],[2.83,2.69,-.35,.099,rose],[3.43,3.13,-.25,.134,sea]]){
  const topY=Math.min(5.02,4.46+(z+.56)*.35)
  cord([[x,y,z],[x,topY,z]],.008)
  for(let cy=y+r*1.5;cy<topY-.14;cy+=.26)stud(x,cy,z,.016,.02)
  cut(x,y+r*.62,z,r*.54,r*.38,r*.54,metal,ferrule,7)
  cut(x,y-r*1.85,z,r,r*2.55,r,p,jewel,8,.42)
  stud(x,y+r*.98,z,r*.38,r*.32)
  stud(x,y-r*1.92,z,r*.24,r*.24)
  star(x-r*.58,y-.16*r,z+r*.66,r*.44,4,[p[2],p[3],snow,snow])
 }
 for(const [x,y] of [[-2.81,3.78],[-1.94,3.25],[2.05,3.63],[3.13,3.81]])cord([[x,y,-.49],[x,4.52,-.49]],.009)
 // Individually shaped hanging flacons on brass chains at staggered heights, each its own silhouette, colour and stopper.
 // They stay beyond the sign's side margins so BOHEMIAN BLENDS keeps a clear read from both eye heights.
 const honey=['#6d2a06','#e8851a','#ffd166','#fff2c4'],coral=['#7e1426','#ff5444','#ffa56c','#ffe6cf'],mint=['#0b4f4a','#2fcfb0','#9ffbe4','#f3fffa']
 const gourd=[[0,0],[.07,.5],[.2,.92],[.38,1],[.52,.78],[.6,.3],[.68,.15],[1,.13]]
 const slab=[[0,0],[0,.92],[.08,1],[.84,1],[.96,.88],[1,.34],[1,0]]
 const vial=[[0,0],[.06,.7],[.14,1],[.8,1],[.9,.66],[1,.5],[1,0]]
 const urn=[[0,0],[.1,.62],[.3,.84],[.46,.5],[.6,.62],[.82,1],[1,.5]]
 function flacon(x,y,z,r,body,p,kind){
  const topY=Math.min(5.02,4.46+(z+.56)*.35)
  cord([[x,y+r*3.3,z],[x,topY,z]],.008)
  for(let cy=y+r*3.9;cy<topY-.14;cy+=.24)stud(x,cy,z,.016,.02)
  cut(x,y+r*3.0,z,r*.5,r*.3,r*.5,metal,ferrule,7)
  if(kind==='gourd'){
   cut(x,y,z,r*1.1,r*2.7,r*1.1,p,body,9,.5)
   cord([[x,y+r*2.6,z],[x+r*.45,y+r*3.3,z+r*.2],[x+r*.1,y+r*3.9,z]],.012,metal)
  }else if(kind==='slab'){
   cut(x,y,z,r*1.15,r*2.4,r*.62,p,body,4)
   cut(x,y+r*2.4,z,r*.5,r*.46,r*.38,metal,ferrule,4)
  }else if(kind==='vial'){
   cut(x,y,z,r*.82,r*2.9,r*.82,p,body,6,.35)
   cut(x,y+r*2.9,z,r*.42,r*.4,r*.42,metal,ferrule,6)
  }else{
   cut(x,y,z,r*1.25,r*2.7,r*1.25,p,body,10,.9)
   cut(x,y+r*2.7,z,r*.36,r*.5,r*.36,metal,ferrule,6)
  }
  star(x-r*.42,y+r*1.3,z+r*.9,r*.4,4,[p[2],p[3],snow,snow])
 }
 for(const [x,y,z,r,body,p,kind] of [
  [-4.55,2.95,-.1,.085,gourd,coral,'gourd'],[-4.0,3.3,.06,.075,slab,mint,'slab'],[-3.85,2.75,-.26,.07,vial,honey,'vial'],
  [-4.95,3.35,-.35,.08,urn,violet,'urn'],[3.7,3.05,.04,.08,urn,honey,'urn'],[4.15,3.4,-.12,.075,gourd,mint,'gourd'],
  [4.45,2.9,-.3,.072,slab,grape,'slab'],[3.9,3.75,-.3,.065,vial,coral,'vial']])flacon(x,y,z,r,body,p,kind)
 // BOHEMIAN BLENDS south-face arched dark-plum & brass cartouche molding + hanging amber spiral charm (zero north spill).
 for(const s of [-1,1]){
  const arc=Array.from({length:15},(_,i)=>[.8+2.05*(i-7)/7,4.25+s*(.613+.135*sin(PI*i/14)),-3.42])
  const base=Array.from({length:15},(_,i)=>[.8+2.05*(i-7)/7,4.25+s*.58,-3.424])
  for(let i=0;i<14;i++)quad(base[i],base[i+1],arc[i+1],arc[i],'#240928','#320d36',wine,'#240928')
  cord(arc,.034)
  cord(Array.from({length:15},(_,i)=>[.8+2.0*(i-7)/7,4.25+s*(.575+.11*sin(PI*i/14)),-3.416]),.014)
  stud(.8+2.04*s,4.88,-3.42,.075,.092)
  stud(.8+2.04*s,3.62,-3.42,.052,.058)
 }
 // Hanging orange-gold swirl medallion charm on the right scroll bracket of BOHEMIAN BLENDS (south face only)
 cord([[2.84,3.62,-3.42],[2.94,3.56,-3.41],[2.94,3.34,-3.41]],.016)
 cut(2.94,3.16,-3.41,.17,.17,.045,['#c43218','#f26a1b',gold,cream],orb,10)
 cord(Array.from({length:14},(_,i)=>{const a=i*.65,rr=.02+.0085*i;return [2.94+rr*cos(a),3.24+rr*sin(a),-3.36]}),.011)


 // Velvet Chainsaw. Tufted lids fold forward just outside the gold rail.
 // Keep the black field around the existing lettering quiet and intact.
 const velvet=['#30072b','#8f003a','#e20c5a','#ff73a4']
 for(const s of [-1,1]){
  const wing=(u,h,v=0)=>[s*(.905+.208*u),h,-.325+.507*u+v]
  quad(wing(0,.8),wing(1,.718),wing(1,1.71),wing(0,1.49),wine,ink,wine,velvet[1])
  for(let i=0;i<4;i++){
   const a=.82+i*.165,b=.746+i*.229
   const knot=wing(.5,(a+b)*.5+.105,.029)
   const rim=[wing(0,a),wing(1,b),wing(1,b+.228),wing(0,a+.165)]
   eachPairAround(rim,(p,q,k)=>tri(p,q,knot,wine,k%2?velvet[2]:velvet[1],velvet[1]))
   stud(...knot,.017)
  }
  cord([wing(0,.8),wing(1,.718),wing(1,1.71),wing(0,1.49)],.018)
  for(const h of [.836,1.36])cut(...wing(0,h),.037,.122,.037,metal,ferrule,6)
  cord([[s*.9,1.14,-.2],[s*.86,1.13,-.04],[s*.86,.81,.22]],.013)
  cord([[s*.905,.81,-.34],[s*.905,2.369,-.34]],.013,velvet)
  for(let j=0;j<7;j++){
   const y=1.36+j*.145
   tri([s*.919,y,-.33],[s*.919,y+.145,-.33],[s*.861,y+.083,-.309],velvet[3],wine,velvet[2])
  }
 }
 for(const h of [1.354,2.383]){
  const s=h>2?-1:1
  for(let j=0;j<13;j++){
   const u=(j-6)*.139
   cord([[u-.07,h,-.329],[u,h+s*.042,-.32],[u+.07,h,-.329]],.016,velvet)
   tri([u-.07,h,-.34],[u+.07,h,-.34],[u,h+s*.042,-.33],velvet[1],wine,velvet[2])
  }
 }
 bow(.686,1.904,-.294,.098,velvet)
 cord([[-.765,2.27,-.315],[-.716,2.174,-.31],[-.618,2.214,-.307]],.009)
 heart(-.718,2.118,-.302,.052,metal)
 // Recessed tray, piping and amber footlights.
 for(const s of [-1,1]){
  box(.305*s,.844,.015,.044,.052,.62,'#a00c40')
  cord([[s*.305,.87,-.27],[s*.305,.856,.02],[s*.305,.856,.298]],.013,velvet)
  box(0,.802,s*.342,1.78,.081,.054,'#931334')
  cord([[-.884,.846,s*.342],[.884,.846,s*.342]],.014,velvet)
  for(const x of [.3,.5,.72,.848]){
   cut(s*x,.826,.368,.037,.042,.036,metal,ferrule,6)
   bead(s*x,.871,.368,.032,.037,.032,'#fff2bf',0,true)
   star(s*x,.874,.402,.046)
   pad(s*x,.823,.26,.085,.075,'#7d2238','#38081e')
  }
 }
 for(const x of [-.6,0,.6]){
  pad(x,.823,.05,.25,.242,ink,'#5a0b2b')
  pad(x,.826,.05,.18,.16,x<0?'#921e46':x>0?'#521576':'#8e0d2e','#34071d')
 }
 // Fluted blush and twisted grape. The slender crests wind in opposite directions.
 for(const s of [-1,1]){
  const u=.6*s,p=s<0?rose:grape
  cut(u,.823,.05,s<0?.216:.199,s<0?.385:.436,.182,p,[[0,0],[.01,.63],[.21,.9],[.48,1],[.74,.95],[.93,.58],[1,0]],16,s*1.23)
  // Curved crystal-glass specular highlight ribs catching the footlight glow
  cord([[u-.11*s,.89,.17],[u-.06*s,1.03,.22],[u+.03*s,1.15,.16]],.008,[p[2],p[3],snow,snow])
  cord([[u+.09*s,.91,.18],[u+.13*s,1.05,.19],[u+.08*s,1.16,.15]],.006,[p[1],p[2],p[3],snow])
  cut(u,s<0?1.164:1.232,.05,.079,.1,.079,metal,ferrule,8)
  for(let k=0;k<6;k++){const a=k*PI/3;stud(u+.075*cos(a),s<0?1.242:1.305,.05+.075*sin(a),.01,.01)}
  if(s<0){
   cut(u,1.233,.05,.132,.178,.114,rose,orb,12,.35)
   cut(u,1.395,.05,.052,.055,.046,rose,jewel,8)
   star(u-.055,1.335,.156,.038,4,[rose[2],cream,snow,snow])
   bow(u,1.208,.223,.142,['#140719','#201123','#43152e','#945574'])
   stud(u,1.208,.246,.024,.024)
  }else{
   cut(u,1.288,.05,.134,.218,.118,grape,[[0,0],[.12,.68],[.32,1],[.52,.92],[.74,.56],[1,0]],12,1.15)
   cut(u,1.49,.05,.038,.055,.038,pearl,jewel,6)
   star(u-.052,1.385,.156,.034,4,[pearl[2],pearl[3],snow,snow])
   const chain=[[u-.104,1.238,.117],[u-.058,1.175,.209],[u,1.133,.263],[u+.073,1.19,.197],[u+.112,1.237,.104]]
   cord(chain,.012)
   for(const pt of chain)stud(...pt,.014,.014)
   cut(u,1.005,.273,.052,.138,.04,rose,[[0,0],[.3,1],[.56,.88],[1,0]],8)
   star(u-.022,1.062,.314,.032,4,[rose[2],cream,snow,snow])
  }
  star(u-.1,1.125,.23,.038,4,s<0?rose:pearl)
 }
 // Ruby's square shoulder has a deep inset table, brass plinth collar and four large step cuts.
 cut(0,.825,.05,.205,.034,.185,metal,ferrule,8)
 cut(0,1.237,.05,.084,.082,.085,metal,ferrule,8)
 for(let k=0;k<6;k++){const a=k*PI/3;stud(.08*cos(a),1.305,.05+.08*sin(a),.011,.011)}
 cut(0,1.274,.05,.174,.208,.148,ruby,orb,10,.15)
 star(0,1.376,.212,.084,5)
 star(-.085,1.415,.186,.036,4,[ruby[3],cream,snow,snow])
 const table=(r,t,z)=>[[-r,1.035-t,z],[r,1.035-t,z],[r,1.035+t,z],[-r,1.035+t,z]]
 const inner=table(.107,.168,.193),outer=table(.188,.222,.166),back=table(.188,.222,-.069)
 eachPairAround(outer,(a,b,i)=>{
  const j=(i+1)%4
  const m=[(a[0]+b[0])*.446,1.035+(a[1]+b[1]-2.07)*.452,.231]
  quad(a,b,back[j],back[i],ruby[2],ruby[3],ruby[1],ruby[0])
  tri(a,b,m,ruby[1],ruby[3],ruby[0])
  tri(a,inner[i],m,snow,ruby[2],ruby[1]);tri(b,inner[j],m,ruby[3],ruby[1],ruby[2])
  tri(inner[i],inner[j],m,ruby[0],ruby[2],ruby[1]);tri(inner[i],inner[j],[0,1.035,.183],ruby[2],ruby[1],ruby[0])
 })
 quad(...back,ruby[0],ruby[2],ruby[1],ruby[0])
 cord([[-.178,.85,.175],[-.178,1.22,.175]],.007,[ruby[2],ruby[3],snow,snow])
 cord([[.178,.85,.175],[.178,1.22,.175]],.006,[ruby[1],ruby[2],ruby[3],cream])
 star(-.156,1.211,.204,.042,4,[ruby[3],cream,snow,snow])
 // Drawer extensions. A slotted velvet sample flight on the left, brass-framed blotter fan on the right.
 for(const s of [-1,1]){
  pad(.671*s,.563,.53,.24,.12,ink,'#4c1330')
  box(.671*s,.621,.53,.412,.102,.183,'#800e36')
  box(.671*s,.679,.53,.396,.029,.18,'#320d2c')
  cord([[.46*s,.659,.626],[.883*s,.659,.626]],.012)
  cord([[.58*s,.616,.632],[.76*s,.616,.632]],.009)
  for(const u of [.58,.76])stud(s*u,.616,.635,.012,.012)
  for(const t of [-1,1])box(.671*s+t*.198,.697,.533,.024,.104,.177,'#a31b47')
 }
 for(const dv of [-.728,-.614])box(dv,.705,.528,.014,.055,.15,'#4f0b2c')
 for(let i=-1;i<=1;i++){
  const u=-.671+.113*i,vp=[rose,metal,grape][i+1]
  cut(u,.69,.523,.045,.124,.044,vp,ferrule,7)
  cord([[u-.022,.708,.566],[u-.022,.795,.566]],.005,[vp[2],vp[3],snow,snow])
  cut(u,.806,.523,.03,.058,.03,metal,ferrule,6)
  stud(u,.868,.523,.016,.016,metal)
 }
 // Brass blotter-cup bezel & staggered 4-strip fan in the right drawer slot
 cut(.672,.682,.535,.135,.068,.075,metal,ferrule,8)
 for(let i=-1;i<=2;i++){
  const j=i-.5,v=.532+.014*j,x=.672+j*.048
  const card=(a,b)=>[x+a+b*j*.26,.692+b,v-b*.23]
  quad(card(-.037,0),card(.037,0),card(.037,.192+(i%2?.018:0)),card(-.037,.192+(i%2?.018:0)),rose[2],cream,snow,cream)
  for(let k=0;k<3;k++){
   const a=-.037+k*.0247
   tri(card(a,.192+(i%2?.018:0)),card(a+.0247,.192+(i%2?.018:0)),card(a+.0123,.21+(i%2?.018:0)),cream,snow,snow)
  }
  star(x+j*.038,.834,v-.026,.021,4,i%2?metal:ruby)
 }
 cord([[-.906,.576,.453],[.906,.576,.453]],.014,velvet)
 // Brass keyhole escutcheon plate, painted heart contact shadow & gleaming padlock links
 cut(0,.678,.525,.058,.064,.024,metal,orb,8)
 stud(0,.678,.55,.018,.024,[ink,ink,wine,ink])
 for(let k=0;k<4;k++){
  const y=.672-k*.045,z=.531+.029*k
  cord(aroundCircle(8,a=>[(k%2?.011:.022)*cos(a),y+.032*sin(a),z-.016*sin(a)]),.008,metal,true)
 }
 heart(.012,.392,.624,.13,[ink,ink,'#2c0824',ink])
 heart(0,.405,.662,.128,metal)
 star(-.055,.47,.696,.036,4,[gold,cream,snow,snow])
 // Subtle gothic ruby-gold botanical buds tucked at outer front wing bases (clear of imp & bottles)
 botanicalSprig(-.98,.57,.38,.28,ruby,-.22)
 botanicalSprig(.96,.57,.42,.24,velvet,.24)
 // The little hinge thief grips the welt with its high hand.
 cut(.973,1.163,.161,.139,.265,.117,velvet,orb,10,0,.156)
 for(const s of [-1,1]){
  tri([.94,1.36,.17],[.94+s*.097,1.319,.18],[.945+s*.168,1.445,.17],wine,velvet[2],velvet[1])
  tri([.963,1.18,.184],[.963+s*.112,1.034,.18],[.966+s*.043,1.066,.22],velvet[3],wine,velvet[2])
 }
 bead(.944,1.34,.272,.073,.057,.033,snow,0,true)
 bead(.929,1.345,.306,.028,.047,.012,ink)
 bead(.919,1.364,.317,.011,.011,.007,snow,0,true)
 for(let k=-4;k<=4;k++){
  const x=.957+k*.021,y=1.23+.003*k*k
  tri([x-.01,y+.012,.286],[x+.01,y+.012,.286],[x,y-.015,.297],gold,cream,bronze)
 }
 bow(.96,1.159,.223,.087,velvet)
 cord([[1.032,1.214,.204],[1.106,1.361,.193],[1.106,1.547,.178]],.021,velvet)
 stud(1.106,1.549,.186,.036,.045,velvet)

 // Two friends trading blotters. A loose coil of sea-glass yarn and a pair
 // of gold needles mount behind them. Feet and hands remain at the doll mounts.
 offset=-2.2
 const sherbet=['#91315d','#ef7294','#ffabb8','#fff2cb'],lime=['#637531','#abc749','#e7ed84','#fffcd0']
 const cobalt=['#101554','#23368c','#416ddb','#89b1ff']
 // Plush layered pastel knit rug with fringed front tassels & painted contact shadow grounding both friends
 quad([-.84,.563,-.22],[.84,.563,-.22],[.84,.563,.54],[-.84,.563,.54],ink,'#581c3a','#4a1834',ink)
 for(let r=0;r<4;r++){
  const z0=-.2+r*.18,z1=z0+.18,col=[sherbet,lime,pearl,sherbet][r]
  quad([-.81,.568+r*.0015,z0],[.81,.568+r*.0015,z0],[.81,.568+r*.0015,z1],[-.81,.568+r*.0015,z1],col[1],col[2],col[3],col[2])
  cord([[-.81,.571+r*.0015,z1],[.81,.571+r*.0015,z1]],.007,col)
 }
 for(let k=-8;k<=8;k++){
  const fx=k*.094
  tri([fx-.022,.57,.52],[fx+.022,.57,.52],[fx,.566,.565],cream,snow,k%2?sherbet[2]:lime[2])
 }
 // Sculpted yarn-ball corner rosettes tucked cleanly below the outer side stars (lettering 100% clear)
 for(const s of [-1,1])cut(s*.832,.132,.628,.038,.068,.034,s<0?sherbet:violet,orb,8,.8)
 // Jewel-colored crystal orchid apothecary sprigs tucked behind the yarn skein & right basket
 botanicalSprig(-.79,.572,-.08,.36,pearl,-.18)
 botanicalSprig(.79,.572,-.12,.34,sea,.2)
 cord([[-.44,.594,-.34],[-.75,.79,-.39],[-.886,1.12,-.365],[-.846,1.49,-.375],[-.655,1.749,-.326],[-.363,1.853,-.29],[-.149,1.679,-.307],[-.182,1.407,-.337],[-.378,1.206,-.37],[-.55,1.055,-.355],[-.526,.905,-.395],[.07,.639,-.38]],.092,sea)
 for(const s of [-1,1]){
  const a=-.2+s*.246,b=-.757+s*.158
  cord([[a,.562,-.24],[b,2.054+s*.137,-.204]],.025)
  stud(b,2.056+s*.137,-.203,.072,.088)
 }
 for(const [x,mint,p] of [[-.42,true,sherbet],[.45,false,cobalt]]){
  pad(x,.574,.061,.304,.196,'#561631','#ffc09e')
  const skin=mint?'#8bdfcd':'#f6ccea'
  for(const s of [-1,1]){
   const u=x+s*.092
   cut(u,.571,.01,.074,.219,.076,mint?[ink,'#221e43','#45446c','#bba3bf']:pearl,[[0,0],[0,.99],[.2,1],[.43,.72],[1,.82]],6)
   box(u,.604,.101,.111,.067,.124,mint?'#352140':'#e9ddff',s*.066)
   star(u,.706,.09,.031)
   const e=x+s*.073
   // Curved lids, star pupils and reflected cheek light.
   const iris=mint?sea:grape
   cord([[e-.046,1.955,.175],[e,1.996,.177],[e+.049,1.972,.173],[e+.064*s,1.984,.165]],.009,[ink,ink,wine,ink])
   bead(e+(mint?.016:-.009),1.936,.175,.033,.042,.013,iris[1],0,true)
   bead(e+(mint?.021:-.014),1.941,.186,.023,.038,.01,ink)
   bead(e+(mint?.011:-.023),1.964,.197,.012,.012,.007,snow,0,true)
   tri([e-.036,1.88,.167],[e+.024,1.901,.165],[e-.003,1.869,.157],skin,'#ff9baf',skin)
   // Split padded sleeves layered over the original straight jumper.
   for(let k=0;k<4;k++){
    const q=mint?(k%2?sherbet:lime):p
    cut(x+s*(.327-.006*k),1.089+k*.115,.024,.093,.121,.114,q,[[0,.92],[.5,1],[1,.89]],6)
   }
   cut(x+s*.337,1.045,.037,.077,.076,.099,mint?lime:cobalt,ferrule,7)
   for(let j=0;j<4;j++){
    const h=1.483-.034*j
    cord([[x+s*(.11+j*.028),h+.035,.15],[x+s*(.104+j*.028),h-.064,.156]],.005,mint?sherbet:pearl)
    stud(x+s*(.104+j*.028),h-.068,.164,.011,.018,mint?lime:pearl)
   }
   if(mint){
    cord([[x+s*.045,2.083,.047],[x+s*.078,2.262,.05],[x+s*.173,2.314,.04],[x+s*.245,2.242,.018],[x+s*.216,2.109,.016],[x+s*.139,2.056,.034]],.022,sea)
    cord([[x+s*.137,2.303,.048],[x+s*.137,2.195,.051]],.006)
    stud(x+s*.137,2.19,.054,.042,.072,pearl)
    const braid=Array.from({length:13},(_,k)=>[x+s*(.16+.064*sin(k*.32)+.009*cos(k*PI)),2.021-k*.064,.074+.13*sin(k*.145)])
    cord(braid,.023,lime)
    cord(braid.map(([a,b,c],k)=>[a+.016*cos(k*PI),b,c+.017]),.01,sherbet)
    const [a,b,c]=braid[12]
    cut(a,b-.143,c,.051,.145,.047,metal,[[0,0],[0,1],[.88,.36],[1,0]],7)
   }else{
    tri([x,1.581,.172],[x+s*.191,1.619,.174],[x+s*.104,1.489,.197],p[3],p[1],p[2])
   }
  }
  cord([[x-.045,1.849,.172],[x-.02,1.834,.179],[x+.014,1.832,.178],[x+.054,1.854,.169]],.009,[wine,wine,'#e24869','#ff9993'])
  cut(x,1.013,0,.319,.126,.206,mint?lime:p,[[0,.88],[.27,1],[.88,.95],[1,.9]],10)
  for(let k=-6;k<=6;k++)cord([[x+k*.036,1.026,.158-.0012*k*k],[x+k*.033,1.104,.175-.0012*k*k]],.006,mint?lime:p)
  if(!mint){
   heart(x,1.28,.17,.107,['#d26a53','#eeac65',cream,snow])
   for(let i=0;i<12;i++){
    const a=i*PI/6
    stud(x+.303*cos(a),1.94+.3*sin(a),.061,.099,.119,pearl)
   }
  }
 }
 // Standing pear atomizer with golden chalice base & glowing core, striped squeeze bulb with tassel, and friend's blotter strip.
 cord([[-.746,1.089,.073],[-.667,1.223,.226],[-.509,1.361,.276]],.061,sherbet)
 cut(-.524,1.31,.29,.114,.196,.08,rose,orb,12,.55,-.64)
 cord([[-.56,1.31,.32],[-.57,1.2,.33]],.009)
 cut(-.57,1.15,.33,.028,.055,.028,metal,[[0,0],[.2,1],[1,0]],6)
 cord([[-.357,1.449,.301],[-.188,1.46,.292],[-.057,1.393,.281],[.006,1.214,.292]],.012)
 cut(-.005,.884,.294,.118,.034,.118,metal,ferrule,8)
 tester(-.005,.902,.294,.138,.384,rose)
 star(-.055,1.04,.418,.044,4,[gold,cream,snow,snow])
 cord([[-.05,1.08,.066],[-.038,1.011,.256]],.045,sea)
 bead(-.04,1.012,.384,.081,.051,.041,'#91efd8',0,true)
 cord([[.117,1.084,.068],[.066,1.319,.216],[.251,1.63,.237]],.068,cobalt)
 bead(.255,1.625,.254,.072,.071,.048,'#fad5ef',0,true)
 quad([.223,1.634,.258],[.294,1.62,.26],[.381,1.843,.211],[.277,1.82,.212],cream,'#f2acb4',snow,cream)
 star(.318,1.781,.245,.031)
 // Woven sample nests with faceted jewel-stopper minis + front brass blotter-strip fan cup on a miniature velvet coaster.
 for(const [u,p] of [[-.474,sherbet],[.694,violet]]){
  pad(u,.575,.394,.228,.182,wine,'#f4a781')
  cut(u,.576,.391,.191,.156,.153,p,[[0,.68],[.64,1],[.98,.9]],12)
  for(let j=0;j<2;j++)cord(aroundCircle(24,(a,k)=>[u+.185*cos(a),.705+.026*sin(a*6+j*PI),.39+.154*sin(a)]),.018,j?lime:p,true)
  pad(u,.731,.39,.15,.117,wine,p[0])
  for(const s of [-1,1])if(u<0||s>0)tester(u+s*.073,.724,.39,.074,.312+(s+1)*.03,s>0?violet:sea)
 }
 velvetTray(.16,.576,.44,.155,.115,wine)
 blotterCup(.11,.602,.44,.044,.074,rose)
 tester(.23,.602,.43,.04,.168,pearl)

 // Velvet Comet. The orbit rises behind the pouch and swoops down to the
 // individual sample cups. Its high arc stays below the script badge.
 offset=2.2
 pad(0,.565,.06,.848,.462,'#421641','#ce7698')
 cut(.015,.567,0,.593,.184,.263,['#240d42','#550e52','#ad3070','#fa9a8a'],ferrule,12)
 // Deep celestial plum & brass arch trim on the south face of the velvet drape (zero north spill)
 cord([[-.84,.58,-.404],[-.84,1.68,-.404],[.84,1.68,-.404],[.84,.58,-.404]],.014)
 for(const [sx,sy] of [[-.68,1.52],[.68,1.52],[-.74,1.18],[.74,1.18]])star(sx,sy,-.398,.032)
 botanicalSprig(-.78,.568,-.18,.34,violet,-.16)
 for(const s of [-1,1]){
  cord([[.712*s,1.646,-.375],[.712*s,2.222,-.386]],.014)
  star(.712*s,2.224,-.354,.059)
 }
 const orbit=aroundCircle(36,a=>[.87*cos(a),1.077+.169*cos(a)-.328*sin(a),.05+.434*sin(a)])
 cord(orbit,.021,metal,true)
 for(const [a,p] of [[2.405,violet],[2.035,rose],[1.681,sea]]){
  const x=.87*cos(a),y=1.077+.169*cos(a)-.328*sin(a),z=.05+.434*sin(a)
  // Grounded brass support stanchion & stepped foot anchoring the orbit track to the marble slab
  pad(x,.564,z,.075,.065,ink,'#4e1842')
  cut(x,.565,z,.052,.024,.052,metal,ferrule,8)
  cord([[x,.585,z],[x,y-.018,z]],.012)
  cut(x,y-.028,z,.102,.054,.088,metal,ferrule,8)
  tester(x,y+.022,z,.081,.284,p)
 }
 // Miniature royal-indigo velvet tester tray & fluted brass blotter-strip fan cup in the clear front-right pocket
 velvetTray(.21,.566,.44,.16,.115,'#191644')
 blotterCup(.16,.592,.44,.045,.074,violet)
 tester(.28,.592,.43,.038,.158,sea)
 // Blue trapunto cushion faceted into padded lozenges; leave the original
 // zipper, inset and cord proud. Tiny alternating stitches catch the light.
 for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
  const x=i*.17+(j%2?.085:0),y=1.14+j*.15
  if((x/.6)**2+((y-1.16)/.42)**2>=.82)continue
  const rhombus=[[x-.08,y,.214],[x,y+.073,.214],[x+.08,y,.214],[x,y-.073,.214]]
  eachPairAround(rhombus,(a,b,k)=>tri([x-.012,y+.012,.236],a,b,k===1?'#565ddd':'#222ba7',k===0?'#4f61ce':'#1c226c','#14155a'))
 }
 cord(aroundCircle(32,a=>[.65*cos(a)-.089*sin(a),1.16+.127*cos(a)+.442*sin(a),.061]),.022,cobalt,true)
 cord(Array.from({length:15},(_,i)=>{const a=.5+.182*i;return [.5*cos(a)-.04,1.168+.4*sin(a),.194]}),.019)
 for(let k=0;k<12;k++){
  const a=PI*(.18+k*.065)
  box(.5*cos(a)-.04,1.16+.4*sin(a),.224,.044,.017,.012,cream,a-PI/2,true)
 }
 cord([[-.59,1.12,.232],[-.46,1.086,.244],[-.31,1.064,.256],[-.11,1.041,.273],[.21,1.05,.281],[.453,1.124,.24],[.649,1.232,.118]],.02,sherbet)
 star(-.48,1.127,.239,.069,5)
 cut(.196,.943,.26,.109,.214,.109,sherbet,orb,9)
 for(let j=0;j<3;j++){
  const p=[.22,1.05,.29],q=[.524-.036*j,1.251-.079*j,.242],m=[.355,1.195-.053*j,.331]
  tri(p,q,m,rose[2],cream,sherbet[2]);tri(p,m,[.326,1.073-.025*j,.31],rose[1],rose[3],rose[2])
 }
 star(.155,1.103,.363,.031)
 cord([[.62,1.25,.077],[.717,1.19,.158],[.763,.966,.192]],.012)
 stud(.758,.967,.194,.03)
 cord([[.722,.843,.184],[.782,.85,.181],[.846,.889,.182]],.009,rose)
 // Gold stitched bevel border framing the leather hang-tag
 cord([[.675,.71,.165],[.875,.73,.165],[.85,.975,.165],[.65,.955,.165]],.006,metal,true)
 // A tiny shooting-star pump at the end of the brass track.
 pad(.513,.564,.421,.15,.12,ink,'#4c183c')
 cut(.513,.566,.421,.118,.04,.104,metal,ferrule,10)
 cut(.513,.602,.421,.095,.078,.082,metal,ferrule,8)
 cord([[.513,.654,.421],[.513,.895,.421],[.412,.937,.421],[.329,.937,.421]],.022)
 star(.513,.837,.455,.128,5)
 star(.475,.865,.49,.036,4,[gold,cream,snow,snow])
 for(let j=0;j<3;j++)silk([[.539,.839,.399],[.694,.912-.063*j,.424],[.822,.867-.076*j,.404],[.908-.029*j,.757-.057*j,.354]],5,.052,.44+j*.21)
 // The perfumer peers through a crescent visor, tuning the miniature orrery.
 cut(.244,1.505,-.034,.108,.243,.104,violet,orb,8)
 for(let i=0;i<3;i++){
  const m=[.489+.04*i,1.696+.048*i,.003],end=[.563+.079*i,1.844-.109*i,.038]
  tri([.312,1.731,.018],m,end,sea[1],pearl[3],violet[2])
  tri([.312,1.731,.018],[.494+.026*i,1.631,.079],end,violet[1],pearl[2],sea[2])
 }
 for(let j=-5;j<5;j++){
  const rim=(k,t)=>[.237+k*.061,1.806-k*.013-.0046*k*k+t*(.161-.0063*k*k),.064+t*.034]
  quad(rim(j,0),rim(j+1,0),rim(j+1,-1),rim(j,-1),violet[2],violet[1],ink,violet[0])
  quad(rim(j,0),rim(j+1,0),rim(j+1,.27),rim(j,.27),violet[1],violet[2],pearl[3],violet[2])
 }
 for(let j=-1;j<=1;j++){
  const x=.228+j*.116,y=1.73-j*.022
  bead(x,y,.089,.045,.037,.021,gold,.12,true)
  bead(x-.014,y,.112,.012,.024,.008,ink)
  bead(x-.02,y+.014,.12,.007,.007,.003,snow,0,true)
 }
 cord([[.163,1.592,.037],[.009,1.578,.1],[-.103,1.678,.154]],.035,violet)
 cord([[-.33,1.539,.158],[-.33,1.838,.158]],.013)
 cord(aroundCircle(20,a=>[-.33+.279*cos(a),1.632-.055*cos(a)+.041*sin(a),.145+.128*sin(a)]),.009,metal,true)
 stud(-.33,1.802,.157,.074,.09,rose)
 stud(-.531,1.693,.231,.036,.043,sea)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 // It takes the room's light like everything else, so every cut stone keeps its shape.
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,roughness:.38,metalness:.08}))
 mesh.position.copy(V(32.2,floor,25.7))
 mesh.name='Bohemian Blends · atomizer, opal spray and scent miniatures'
 ctx.groups.jewelry2.add(mesh)
}
