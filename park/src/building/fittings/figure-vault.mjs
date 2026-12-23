import {ctx,cos,sin} from '../../core/scene-context.mjs'
import * as THREE from 'three'
import {eachPairAround} from '../../core/lists.mjs'
import {vaultLining} from '../../style/land-paintings.mjs'
import stock from '../../../data/stock.json'
import vaultEnamelUrl from '../../../assets/materials/vault-lining/m08-vault-enamel-base-512x64.webp?inline'
import {tau} from '../../core/math.mjs'
import {mixHex} from '../../core/colors.mjs'
import {loadMap} from '../../core/textures.mjs'
import {default as D} from '../../../data/modelled-rooms.json'

// Brass fan vault above the seven collector bays at L6.
export function figureVault(){
 const {group,box}=ctx
 // Bay centres: the hero takes a wide middle bay and the six flanks step outward.
 const bayX=[-3.75,-2.66,-1.57,0,1.57,2.66,3.75]
 // Local +Z points out of the cabinet. Bake the spots, brass glints and underside
 // bounce into the surfaces so the case shares a single opaque vertex-color mesh,
 // paired with one soft floor-shadow penumbra mesh and one additive museum-light mesh.
 const pos=[],rgb=[],shPos=[],glPos=[],glRgb=[],colors=new Map(),sides=[-1,1],night='#231333',wine='#62173f',
   plum='#341745',velvet='#c52b54',red='#f63239',gold='#ffb735',bronze='#a74b2a',glint='#fff29a',
   mint='#55ffea',sea='#08626a',peacock='#073546',ice='#93eeff',blue='#3476ba',
   chalk='#fffae1',coal='#15122b',lilac='#ba79ff',lime='#e3f936',petrol='#18617a',
   umbra='#231031',
   halos=['#ff402d','#00d6c8','#a051ed','#ffaf22','#ef286e','#3177ef','#00b881']
 let origin,scale,yaw
 function at(x,y,z,r=1,angle=0){origin=[x,y,-z];scale=r;yaw=angle}
 function colOf(color){
   if(!colors.has(color))colors.set(color,new THREE.Color(color))
   return colors.get(color)
 }
 function pushV(pArr,cArr,[x,y,z],color,f=1){
   pArr.push(origin[0]+scale*(x*cos(yaw)+z*sin(yaw)),origin[1]+scale*y,origin[2]+scale*(z*cos(yaw)-x*sin(yaw)))
   if(cArr){
     const c=colOf(color)
     cArr.push(c.r*f,c.g*f,c.b*f)
   }
 }
 function vertex(pt,color,f=1){pushV(pos,rgb,pt,color,f)}
 function tri(a,b,c,p,q=p,r=p,f=1){
   vertex(a,p,f);vertex(b,q,f);vertex(c,r,f)
 }
 function quad(a,b,c,d,p,q=p,r=q,s=p,f=1){
   tri(a,b,c,p,q,r,f);tri(c,d,a,r,s,p,f)
 }
 function glTri(a,b,c,p,q=p,r=p,f=1){
   pushV(glPos,glRgb,a,p,f);pushV(glPos,glRgb,b,q,f);pushV(glPos,glRgb,c,r,f)
 }
 function glQuad(a,b,c,d,p,q=p,r=q,s=p,f=1){
   glTri(a,b,c,p,q,r,f);glTri(c,d,a,r,s,p,f)
 }
 function floorQuad(arr,x0,x1,z0,z1,y){
   arr.push(x0,y,-z0, x1,y,-z0, x1,y,-z1, x1,y,-z1, x0,y,-z1, x0,y,-z0)
 }
 const ring=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*tau/n,i))
 
 function panel(x,y,z,w,h,c,top=c,a=0){
   const p=(i,j)=>[x+(i*w*cos(a)-j*h*sin(a))/2,y+(j*h*cos(a)+i*w*sin(a))/2,z]
   quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),c,c,top,top)
 }
 function oval(x,y,z,w,h,c,hi=c,n=9,a=0){
   const rim=ring(n,t=>[x+w*cos(t)*cos(a)-h*sin(t)*sin(a),y+w*cos(t)*sin(a)+h*sin(t)*cos(a),z])
   eachPairAround(rim,(p,q)=>tri([x,y,z],p,q,hi,c,c))
 }
 function discXZ(x,y,z,rx,rz,c,hi=c,n=12){
   const rim=ring(n,t=>[x+rx*cos(t),y,z+rz*sin(t)])
   eachPairAround(rim,(p,q)=>tri([x,y,z],p,q,hi,c,c))
 }
 function bezel(x,y,z,w,h,thick,c,hi,n=12,a=0){
   const p=(t,r)=>[x+(w-r)*cos(t)*cos(a)-(h-r)*sin(t)*sin(a),y+(w-r)*cos(t)*sin(a)+(h-r)*sin(t)*cos(a),z+r*.22]
   eachPairAround(ring(n,t=>t),(t,u)=>quad(p(t,0),p(u,0),p(u,thick),p(t,thick),c,c,hi,hi,.66+.34*cos(t*3+.8)))
 }
 // Flat-sided turned forms. Each row specifies height, two radii and enamel.
 function turn(x,y,z,rows,n=8){
   let last,col
   for(const [b,w,d,c] of rows){
     const row=ring(n,t=>[x+w*sin(t),y+b,z+d*cos(t)])
     if(last)eachPairAround(last,(p,q,i)=>{
       const j=(i+1)%n,f=.77+.22*cos((i+1)*tau/n)
       if(!w)tri(p,q,row[i],col,col,c,f)
       else if(p[0]===q[0]&&p[2]===q[2])tri(p,row[j],row[i],col,c,c,f)
       else quad(p,q,row[j],row[i],col,col,c,c,f)
     })
     last=row;col=c
   }
 }
 function bulb(x,y,z,w,h,d,c,hi=c,n=7){
   turn(x,y,z,[[-h,0,0,mixHex(c,night,.62)],[-.34*h,w*.95,d*.95,c],[.42*h,w*.9,d*.9,hi],[h,0,0,mixHex(hi,chalk,.34)]],n)
 }
 function shaft(a,b,r,c,end=r,n=6,cap=true){
   const axis=new THREE.Vector3().fromArray(b).sub(new THREE.Vector3().fromArray(a)).normalize()
   const u=axis.clone().cross(new THREE.Vector3(0,0,1))
   if(u.lengthSq()<.01)u.set(1,0,0)
   u.normalize()
   const v=axis.clone().cross(u)
   const row=(p,w)=>ring(n,t=>p.map((k,i)=>k+w*(cos(t)*u.getComponent(i)+sin(t)*v.getComponent(i))))
   const lo=row(a,r),hi=row(b,end)
   eachPairAround(lo,(p,q,i)=>{
     const j=(i+1)%n,f=.69+.31*sin((i+.5)*tau/n)
     if(end)quad(p,q,hi[j],hi[i],c,c,c,c,f)
     else tri(p,q,b,c,c,c,f)
     if(cap&&end)tri(hi[i],hi[j],b,c)
   })
 }
 function stroke(x,y,u,v,z,w,c){
   panel((x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y)+w*.35,w,c,c,Math.atan2(v-y,u-x))
 }
 function star(x,y,z,w,h,c,n=8){
   const r=ring(2*n,(t,i)=>[x+w*cos(t)*(i%2?.61:1),y+h*sin(t)*(i%2?.61:1),z])
   eachPairAround(r,(p,q)=>tri([x,y,z],p,q,c))
 }
 function eye(x,y,z,r,dir=0,iris=coal){
   oval(x,y,z,r,r,chalk,glint,10)
   oval(x+dir*r,y+.03*r,z+.006,r*.65,r*.71,iris,coal)
   oval(x+(dir-.22)*r,y+.34*r,z+.012,r*.21,r*.21,'#ffffff',chalk,6)
 }
 function key(x,y,z,r){
   bezel(x,y,z,r,r,r*.34,gold,glint,8)
   oval(x,y,z-.002,r*.52,r*.52,coal,night,6)
   panel(x,y-1.82*r,z,.39*r,2*r,bronze,glint)
   panel(x+.27*r,y-2.5*r,z+.003,.78*r,.38*r,gold,glint)
   panel(x+.2*r,y-1.95*r,z+.003,.54*r,.24*r,gold,glint)
 }
 // Seven distinct collector sculpts. The loose shelf editions keep the identifying
 // silhouettes and face paint, while the seven hero moulds carry full sculpted detail.
 function figure(j,full,trial=false){
   if(j===0){
     // 1. Chalkfiend: beveled dark-slate wedge golem with chalk stick, spiral eyes & neon doodles.
     const outline=[[-.41,.23],[-.32,.15],[.35,.18],[.43,.30],[.11,1.03],[-.11,1.0]]
     const face=outline.map(([x,y])=>[x,y,.165])
     const back=outline.map(([x,y])=>[x*.82,y*.96+.03,-.21])
     eachPairAround(face,(a,b,i)=>{
       const ba=back[i],bb=back[(i+1)%back.length]
       tri([0,.53,.168],a,b,'#24314c','#415568','#26374b')
       quad(a,b,bb,ba,i%2?'#364a60':'#1e2a3c',i%2?'#4f667d':'#283a4e',coal,night)
       tri([0,.5,-.22],bb,ba,coal)
     })
     // Sticking-out white chalk stick with red/gold paper sleeve at base.
     shaft([.01,.93,.01],[.19,1.25,.02],.074,chalk,.068)
     shaft([.01,.93,.01],[.075,1.045,.014],.082,red,.08)
     if(full)shaft([.065,1.025,.013],[.085,1.06,.015],.085,gold,.084)
     for(const s of sides){
       // Chunky legs + stone feet with golden toe-bars.
       shaft([s*.22,.19,0],[s*.26,.012,.02],.082,coal,.14)
       bulb(s*.26,.06,.05,.135,.068,.125,'#253348','#425870',6)
       // Raised blocky rock arms with sculpted 3-claw fists.
       shaft([s*.28,.47,0],[s*.45,.79,.05],.078,'#354d66',.112)
       bulb(s*.45,.79,.055,.108,.102,.092,'#3c5772','#587690',6)
       if(full)for(let i=-1;i<=1;i++){
         shaft([s*.45+i*.056,.80,.04],[s*.48+i*.068,.92+.045*cos(i*2),.092],.045,'#45627d',.032,5)
         panel(s*.26+i*.068,.062,.152,.02,.092,gold,glint)
       }
       // Asymmetric chalk-drawn spiral eyes over dark obsidian sockets for high contrast.
       const er=s<0?.098:.066
       oval(s*.11,.765,.173,er*1.08,er*1.08,coal,night,10)
       bezel(s*.11,.765,.177,er,er,.026,chalk,'#ffffff',10)
       oval(s*.11+.014,.765,.186,.024,.024,'#ffffff',chalk,6)
     }
     // Dark recessed zigzag grin framed by crisp bright chalk teeth-strokes.
     oval(0,.495,.174,.205,.12,coal,night,10)
     const grin=[[-.2,.6],[-.1,.52],[-.03,.615],[.035,.51],[.125,.625],[.21,.585],[.125,.375],[.06,.43],[0,.34],[-.095,.45]]
     eachPairAround(grin,([a,b],[c,d])=>stroke(a,b,c,d,.185,.03,chalk))
     // Vibrant neon chalk doodles on the slate chest.
     star(-.25,.39,.183,.072,.072,'#ff6ac1',5)
     star(.255,.30,.183,.064,.064,lime,5)
     if(full){
       for(let i=0;i<3;i++)stroke(-.09+i*.08,.875,-.12+i*.11,.955,.183,.028,[red,gold,mint][i])
       // Chalk rainbow swirl & cyan mini-star on lower slab.
       for(let i=0;i<3;i++)stroke(-.28,.22+i*.028,-.14,.28+i*.024,.181,.019,[mint,gold,'#ff6ac1'][i])
       star(.24,.68,.182,.042,.042,mint,4)
       stroke(-.38,.25,-.10,.99,.175,.018,'#6084a0')
       stroke(.40,.31,.10,1.01,.175,.018,'#6084a0')
     }
   }
   if(j===1){
     // 2. Honeyknuckle: golden clockwork bumblebee-bot with huge cyan compound eyes & skeleton key.
     bulb(0,.44,-.04,.325,.325,.22,bronze,gold,8)
     bulb(.03,.82,.04,.295,.275,.19,bronze,glint,8)
     if(full){
       // Segmented dark-amber bumblebee torso stripes & brass chest collar.
       for(let i=0;i<3;i++)shaft([-.24,.28+i*.115,.06],[.24,.28+i*.115,.06],.045,i%2?coal:bronze,.045,6,false)
       turn(.02,.61,.01,[[0,.24,.16,coal],[.045,.25,.17,gold],[.08,.22,.15,glint]],8)
     }
     for(const s of sides){
       const x=s*.142+.03
       shaft([s*.14,.33,0],[s*.255,.04,.03],.076,coal,.108)
       bulb(s*.255,.08,.075,.148,.098,.134,gold,chalk,6)
       // Swept translucent honey-gold bee wings with amber ribs & bright leading edge.
       shaft([s*.15,.52,-.09],[s*.54,1.08,-.15],.155,glint,.032)
       shaft([s*.17,.49,-.07],[s*.45,.95,-.095],.075,'#ff9741',.016,5)
       if(full){
         tri([s*.14,.56,-.11],[s*.53,1.08,-.15],[s*.36,.64,-.18],glint,chalk,gold)
         stroke(s*.22,.64,s*.47,.97,-.12,.024,'#ff9a2e')
       }
       // Jointed bronze/gold shoulder pauldrons.
       bulb(s*.265,.58,.04,.138,.16,.15,gold,chalk,7)
       // Oversized glowing turquoise/cyan compound goggles with bold specular glints.
       oval(x,.85,.236,.156,.182,bronze,gold,10)
       oval(x,.86,.244,.128,.154,sea,mint,10)
       oval(x+.012,.845,.249,.092,.11,'#14969e','#7afff0',8)
       oval(x-.042,.918,.255,.038,.048,'#ffffff',chalk,6)
       oval(x+.035,.815,.254,.018,.022,chalk,mint,5)
       if(full){
         // Curled golden antennae with coral-amber tips.
         shaft([x,.98,.01],[x+s*.07,1.17,.07],.026,gold,.012)
         bulb(x+s*.07,1.17,.07,.044,.046,.042,red,glint,6)
         for(let i=0;i<2;i++)bulb(s*.105,.365+i*.118,.145,.115,.094,.092,'#dc5907',gold,6)
       }
     }
     // Ribbed mechanical forearm & oversized brass skeleton key held proudly forward.
     shaft([-.25,.60,.09],[-.25,.34,.225],.076,peacock)
     shaft([-.25,.34,.225],[.17,.49,.265],.108,gold,.082)
     bulb(.21,.488,.265,.162,.135,.092,bronze,glint,7)
     key(.405,.765,.27,.105)
     if(full)for(let i=0;i<3;i++){
       shaft([.155,.41+.065*i,.318],[.348,.442+.066*i,.325],.037,chalk,.032)
       shaft([.348,.442+.066*i,.325],[.396,.468+.066*i,.295],.034,gold,.025)
       panel(-.248,.385+.056*i,.298,.15,.024,glint)
     }
   }
   if(j===2){
     // 3. Spiral Reef: porcelain-white & ice-blue coral spirit with dramatic branching crown.
     turn(0,0,0,[[.04,.305,.135,blue],[.28,.168,.16,ice],[.56,.202,.165,chalk],[.80,.072,.09,blue]],8)
     bulb(0,.86,.055,.252,.228,.174,ice,'#ffffff',8)
     // Five core pierced coral-antler crown branches (+2 lower side fronds at hero scale).
     const span=full?3:2
     for(let i=-span;i<=span;i++){
       const a=i*(full?.46:.56),len=full&&Math.abs(i)===3?.31:.39
       const x=len*sin(a),y=.82+len*cos(a)
       shaft([.075*i,.86,-.015],[x,y,-.055],.065,ice,.032,5)
       bezel(x,y,.008,.066,.115,.034,ice,'#ffffff',8,-a)
       oval(x,y,.004,.034,.062,'#142d6e',peacock,6,-a)
       if(full){
         bulb(x+.115*sin(a),y+.115*cos(a),.012,.034,.044,.032,lilac,chalk,5)
         if(Math.abs(i)<=1)shaft([x,y,-.02],[x+.12*sin(a+.32),y+.13*cos(a+.32),.015],.028,chalk,.014,4)
       }
     }
     for(const s of sides){
       bulb(.165*s,.062,.052,.118,.098,.138,ice,chalk,6)
       // Large glossy obsidian alien eyes with crisp white catchlights.
       oval(s*.098,.878,.226,.068,.088,coal,'#11244d',8)
       oval(s*.098-.018,.908,.234,.02,.028,'#ffffff',chalk,5)
       oval(s*.098+.016,.845,.233,.01,.013,ice,chalk,5)
       const h=s<0?.635:.295
       shaft([s*.13,.648,0],[s*.348,h+.07,.045],.078,ice,.052)
       shaft([s*.295,h+.11,.035],[s*.395,h+.04,.072],.07,'#8445da',.116)
       shaft([s*.38,h+.04,.065],[s*.49,h-.026,.128],.054,'#ffffff',.028)
       if(full){
         // Lace cobalt gown perforations & lilac sleeve cuff trim.
         for(let i=0;i<4;i++)oval(s*(.055+i*.042),.35-i*.078,.145,.03,.042,'#132e6c',blue,6)
         bezel(s*.39,h+.045,.075,.075,.08,.024,lilac,chalk,7)
       }
     }
     // Luminous spiral heart core on chest.
     star(0,.505,.168,.175,.195,blue,12)
     oval(0,.505,.173,.098,.118,peacock,mint,10)
     oval(0,.505,.178,.044,.052,chalk,mint,6)
   }
   if(j===3){
     // 4. Zippermaw (CENTERPIECE HERO): cobalt-teal striped cyclops kaiju, 5 candy-striped horns,
     // roaring toothy crimson maw, blazing molten belly furnace & brass back zipper.
     const hide=trial?'#fca029':petrol,trim=trial?gold:red,shade=trial?bronze:peacock
     turn(0,0,0,[[.158,0,0,shade],[.29,.345,.245,shade],[.51,.395,.288,hide],[.8,.318,.208,hide],[1.072,.318,.205,hide],[1.245,.226,.184,trial?glint:'#3b98b0'],[1.285,0,0,hide]],full?12:8)
     // Sculpted horizontal body stripes at hero scale for unmistakable kaiju volume.
     if(full&&!trial){
       for(const [ry,rw,rd] of [[.36,.378,.268],[.62,.372,.26],[.74,.335,.226]]){
         turn(0,ry,0,[[0,rw,rd,peacock],[.045,rw*1.01,rd*1.01,'#104358'],[.065,rw*.98,rd*.98,hide]],12)
       }
     }
     // Five bold candy-striped horns radiating around the crown.
     for(let i=-2;i<=2;i++){
       const a=i*.665,t=r=>[r*sin(a),1.032+r*cos(a),.012]
       shaft(t(.21),t(.48),.114,trial?glint:chalk,.02)
       shaft(t(.39),t(.495),.056,trim,.016)
       if(full){
         shaft(t(.285),t(.35),.092,trim,.074)
         shaft(t(.22),t(.265),.108,trial?gold:gold,.098)
       }
     }
     for(const s of sides){
       shaft([s*.21,.36,0],[s*.34,.105,.018],.144,hide,.104)
       shaft([s*.3,.195,.024],[s*.342,.078,.034],.136,trim,.126)
       bulb(s*.342,.068,.082,.156,.096,.168,shade,hide)
       shaft([s*.208,.712,.012],[s*.418,.558+.082*s,.225],.134,shade,.092)
       shaft([s*.352,.58+.082*s,.162],[s*.42,.554+.082*s,.23],.118,trim,.114)
       bulb(s*.435,.576+.082*s,.248,.108,.112,.118,shade,hide)
       if(full)for(let i=-1;i<=1;i++){
         shaft([s*.435+.055*i,.59+.082*s+.045*cos(3*i),.316],[s*.45+.084*i,.57+.082*s+.048*cos(3*i),.415],.042,glint,.01,5)
         bulb(s*.342+.08*i,.062,.206,.042,.045,.074,gold,chalk,5)
       }
     }
     if(!trial){
       // Blazing molten sunburst furnace on the belly.
       star(0,.478,.292,.345,.268,trim,12)
       star(0,.478,.296,.278,.242,glint,12)
       oval(0,.478,.302,.166,.168,'#ed3816','#fff518',12)
       oval(-.024,.49,.31,.092,.112,'#ff9e00','#fffde0',10)
       // Giant emerald cyclops eye with spiky crimson/gold brow.
       star(0,1.086,.222,.325,.23,trim,11)
       if(full)star(0,1.086,.226,.255,.185,gold,11)
       eye(0,1.106,.232,.162,-.04,'#16b888')
       oval(0,1.108,.253,.068,.068,coal,night,8)
       oval(-.042,1.164,.262,.028,.028,'#ffffff',chalk,6)
       // Wide roaring crimson maw packed with gleaming ivory fangs & pink tongue.
       oval(0,.858,.242,.322,.168,red,wine,14)
       oval(0,.85,.254,.285,.134,night,coal,14)
       oval(.03,.788,.262,.155,.058,velvet,'#ff8a80',10)
       for(const s of sides)for(let i=0;i<4;i++){
         const x=(i-1.5)*.114,y=.852+s*(.138-x*x)
         shaft([x,y,.274],[x*.93,y-s*.074,.288],.04,'#ffffff',.011,5)
       }
     }
     if(full||trial){
       const teeth=[[.296,-.235],[.43,-.28],[.525,-.292],[.655,-.26],[.81,-.219],[1.034,-.215],[1.198,-.195]]
       teeth.slice(1).forEach(([h,z],i)=>{
         const [b,d]=teeth[i]
         shaft([0,b,d],[0,h,z],.038,bronze,.038,5,false)
         for(let k=0;k<3;k++)panel(k===1?.012:-.012,b+(h-b)*k/3,d+(z-d)*k/3-.04,.078,.022,glint)
       })
       bezel(.038,1.054,-.27,.048,.1,.022,gold,chalk,8,.32)
     }
   }
   if(j===4){
     // 5. Thumbsquish: vibrant chartreuse-lime 3-eyed eyestalk slug with violet caps & spiral tail.
     bulb(-.058,.288,0,.33,.325,.208,'#7c9808',lime,10)
     for(let i=-1;i<=1;i++){
       const x=-.066+.275*i,y=i?.775-i*.03:.985
       shaft([i*.095-.053,.41,0],[x,y,0],.068,lime,.042)
       bulb(x,y,0,.172,.175,.118,'#8c2eb0',lilac,8)
       if(full)bezel(x,y,.095,.142,.146,.032,'#a842d4',lilac,8)
       eye(x,y,.122,.124,-.22)
     }
     // Worried wide plum mouth with bright square ivory buck teeth & tongue hint.
     oval(-.059,.402,.212,.198,.112,wine,coal,10)
     oval(-.059,.352,.218,.11,.04,velvet,'#ff7ca8',8)
     panel(-.105,.458,.22,.072,.085,glint,'#ffffff',.14)
     panel(-.015,.456,.22,.07,.082,glint,'#ffffff',.06)
     for(const s of sides){
       shaft([s*.236-.06,.175,.096],[s*.062-.06,.246,.242],.068,lime,.06)
       bulb(s*.06-.06,.248,.24,.082,.072,.056,'#9eb612',lime,6)
       oval(-.058+s*.142,.108,.162,.056,.05,lilac,velvet,6)
       if(full)oval(-.058+s*.21,.44,.182,.042,.034,'#c658e8',lilac,6)
     }
     // Bold purple-and-lime curled snail tail on the right.
     const coil=t=>[.345+(.202-.02*t)*sin(t),.315-(.202-.02*t)*cos(t),-.016]
     for(let i=0;i<12;i++)shaft(coil(i*.632),coil((i+1)*.632),.066-i*.0015,i%2?'#9b3ee0':lime,.062-i*.0015,5,false)
     if(full)bulb(...coil(12*.632),.046,.046,.042,lilac,chalk,6)
   }
   if(j===5){
     // 6. Coralhammer: chunky crimson-red & bone-ivory mech-bot with diagonal visor & giant hammer arm.
     shaft([.049,.3,0],[-.024,.72,0],.168,wine,.256)
     bulb(-.068,.818,.055,.242,.21,.162,red,'#ff9762',8)
     // Bone-white brow visor shield + glowing gold cyclops optic slit + antenna.
     if(full){
       panel(-.072,.948,.228,.335,.058,chalk,'#ffffff',.19)
       shaft([.09,.96,.04],[.16,1.16,.02],.022,gold,.012)
       bulb(.16,1.16,.02,.034,.034,.034,red,glint,5)
       for(let i=0;i<3;i++)panel(.02,.52+i*.065,.22,.16,.024,coal,gold)
     }
     panel(-.09,.842,.238,.33,.098,coal,night,.19)
     panel(-.115,.851,.246,.182,.052,glint,'#ffffff',.19)
     for(const s of sides){
       const z=.089-s*.085
       shaft([s*.124,.43,0],[s*.24,.312,z],.114,red,.112)
       shaft([s*.24,.312,z],[s*.252,.084,z],.078,peacock,.058)
       shaft([s*.246,.22,z],[s*.26,.069,z],.084,red,.138)
       bulb(s*.264,.062,z+.048,.14,.092,.142,red,chalk,6)
       oval(s*.24,.308,z+.108,.09,.082,gold,red,6)
       if(full)oval(s*.24,.308,z+.116,.042,.038,coal,glint,5)
     }
     // Bone-ivory dorsal armour fins.
     for(let i=0;i<4;i++)shaft([.19,.48+i*.099,-.076],[.465-.068*i,.65+i*.142,-.077],.082,chalk,.016,5)
     shaft([.172,.645,0],[.368,.428,.085],.118,red,.082)
     shaft([.368,.43,.085],[.282,.335,.222],.112,bronze,.078)
     // Raised boxy red-and-gold pneumatic hammer arm.
     shaft([-.142,.62,0],[-.332,.668,.158],.116,red,.098)
     shaft([-.332,.612,.16],[-.362,.94,.18],.068,peacock,.058)
     shaft([-.268,1.13,.14],[-.395,.906,.226],.174,red,.168,6)
     shaft([-.382,.93,.222],[-.438,.845,.252],.182,glint,.188,6)
     oval(-.402,.882,.408,.098,.074,red,bronze,6)
     if(full){
       bezel(-.402,.882,.404,.14,.11,.024,gold,chalk,6)
       shaft([-.29,1.08,.16],[-.34,1.01,.195],.178,chalk,.176,6,false)
     }
   }
   if(j===6){
     // 7. Twinhead Keybot: gleaming brass clockwork cauldron, giant side wind-up key & twin purple heads.
     bulb(-.052,.34,0,.325,.234,.222,bronze,gold,10)
     shaft([-.052,.342,0],[-.052,.402,0],.332,glint,.32,10,false)
     if(full){
       // Stepped brass rim & riveted waist band.
       turn(-.052,.505,0,[[0,.24,.18,bronze],[.04,.26,.195,gold],[.065,.22,.17,glint]],10)
       for(let i=-2;i<=2;i++)oval(-.052+i*.11,.372,.232-Math.abs(i)*.024,.018,.018,chalk,gold,5)
     }
     for(let i=-1;i<=1;i++)shaft([-.052+i*.155,.27,0],[-.052+i*.265,.006,i?0:.13],.068,gold,.036)
     for(const s of sides){
       const x=-.052+s*.212,y=.825+s*.068
       shaft([-.052+s*.048,.49,0],[x,y,0],.065,lilac,.042)
       if(full)turn(-.052+s*.065,.545,0,[[0,.09,.08,lilac],[.045,.075,.07,'#9d52c4']],7)
       bulb(x,y,0,.216,.212,.15,'#9848c4','#f8c2ff',9)
       // Enlarged expressive twin eyes + wide toothy grin on both lavender heads.
       for(const k of sides)eye(x+.068*k+.018*s,y+.064,.154,.054,s*.2)
       oval(x+s*.022,y-.052,.154,.145,.068,coal,wine,8,.16*s)
       for(let i=-1;i<=1;i++)panel(x+.064*i+s*.02,y-.025+.01*i*s,.162,.038,.045,glint,'#ffffff')
     }
     // Front keyhole-eye medallion on the brass cauldron belly.
     oval(-.052,.36,.234,.112,.092,coal,peacock,10)
     bezel(-.052,.36,.238,.112,.092,.022,gold,glint,10)
     key(-.052,.38,.246,.052)
     // Oversized gleaming brass wind-up butterfly key on the right flank.
     shaft([.21,.335,0],[.445,.335,.03],.044,gold,.042)
     for(let i=0;i<2;i++)bezel(.448,.235+i*.198,.07,.105,.11,.034,gold,glint,10)
   }
 }

 // Architectural dark plum-velvet gallery arch-wall & overhanging brass cove behind the 7 lunettes.
 // Sits cleanly at north=55.555 (in front of shelve() rear discs at 55.565, behind the lunette bowls).
 at(10.5,8.28,55.555)
 {
   const wallL=-4.36,wallR=4.36,hSide=1.9,hMid=2.36
   // Main stepped gallery backing wall with warm overhead cove gradient.
   quad([wallL,-.08,0],[-1.05,-.08,0],[-1.05,hSide,0],[wallL+.18,hSide,0],night,night,night,plum)
   quad([1.05,-.08,0],[wallR,-.08,0],[wallR-.18,hSide,0],[1.05,hSide,0],night,night,plum,night)
   quad([-1.05,-.08,0],[1.05,-.08,0],[1.05,hMid,0],[-1.05,hMid,0],night,night,plum,plum)
   // Side architectural wing cheeks & depth return (north=55.555..55.66).
   for(const s of sides){
     const xb=s*4.36,xt=s*4.18
     quad([xb,-.08,0],[xt,hSide,0],[xt,hSide,-.12],[xb,-.08,-.12],wine,plum,night,night)
     quad([xb,-.08,.06],[xt,hSide,.06],[xt,hSide,0],[xb,-.08,0],bronze,gold,wine,plum)
     // Sloped gold cheek trim edge.
     shaft([xb,-.08,.07],[xt,hSide,.07],.032,gold,.028,6)
   }
   // Warm overhanging gallery cornice cove along the top of the arch wall.
   for(const [x0,x1,y0,y1] of [[wallL+.18,-1.05,hSide,hSide],[-1.05,1.05,hMid,hMid],[1.05,wallR-.18,hSide,hSide]]){
     quad([x0,y0,0],[x1,y1,0],[x1,y1+.09,.15],[x0,y0+.09,.15],wine,wine,gold,gold)
     quad([x0,y0+.09,.15],[x1,y1+.09,.15],[x1,y1+.14,.16],[x0,y0+.14,.16],bronze,bronze,glint,glint)
     quad([x0,y0+.01,.02],[x1,y1+.01,.02],[x1,y1+.07,.13],[x0,y0+.07,.13],plum,plum,mixHex(gold,wine,.35),mixHex(gold,wine,.35))
   }
   // Dark fluted inter-bay pilasters dividing the 7 lunettes.
   for(let i=0;i<6;i++){
     const px=(bayX[i]+bayX[i+1])/2+(i===2?-.19:i===3?.19:0),ph=i===2||i===3?2.1:1.86
     panel(px,ph/2,.015,.08,ph,night,plum)
     panel(px,ph/2,.024,.024,ph-.08,bronze,gold)
   }
 }

 // Continuous luxury upper showcase gallery rail & deck supporting the 7 hero pedestals (y=8.12..8.28).
 at(10.5,8.28,54.88)
 {
   const hw=4.38
   // Top showcase deck with dark rear shading & warm front gold lip.
   quad([-hw,0,0],[hw,0,0],[hw,0,-.68],[-hw,0,-.68],plum,plum,night,night)
   // Front beveled brass cornice, mint-cyan luminous accent groove & plum fascia.
   panel(0,-.016,.012,hw*2,.034,gold,glint)
   panel(0,-.048,.006,hw*2,.028,mint,chalk)
   panel(0,-.102,.004,hw*2,.088,night,wine)
   panel(0,-.152,.01,hw*2,.026,bronze,gold)
   // Brass rivet studs evenly spaced along the upper showcase fascia.
   for(let i=-6;i<=6;i++)oval(i*.68,-.102,.012,.026,.026,bronze,glint,6)
 }

 vaultLining(bayX.map((b,j)=>j===3?{x:10.5+b,y:8.02+1.288,z:55.375,w:.96,h:1.27}:{x:10.5+b,y:8.28+.928,z:55.485,w:.53,h:.91,lift:j?1:1.5}))   // the sizes of the loop below
 // The 7 collector lunette arches, deep jewel-box coves, lit brass/velvet pedestal risers,
 // 7 hero collector figures & overhead fan-vault museum spotlights.
 for(let j=0;j<7;j++){
   const s=j-3,x=10.5+bayX[j],hero=!s,c=halos[j],w=hero?.96:.53,h=hero?1.27:.91
   const zFwd=hero?.11:0 // Hero centerpiece arch steps proudly proud of flanking bays.
   at(x,hero?8.02:8.28,55.51-zFwd)
   const cy=h+.018
   // Deep multi-stepped brass/gold vault moulding + recessed scalloped jewel-box alcove.
   const nRim=24
   const outer=ring(nRim,t=>[w*1.03*cos(t),cy+h*1.02*sin(t),.095])
   const crown=ring(nRim,t=>[w*.97*cos(t),cy+h*.97*sin(t),.138])
   const groove=ring(nRim,t=>[w*.905*cos(t),cy+h*.905*sin(t),.075])
   const fillet=ring(nRim,t=>[w*.865*cos(t),cy+h*.865*sin(t),.092])
   const cove1=ring(nRim,t=>[w*.76*cos(t),cy+h*.76*sin(t),.012])
   const cove2=ring(nRim,t=>[w*.52*cos(t),cy+h*.52*sin(t),-.022])
   const deepShadow=mixHex(c,night,.86),midShadow=mixHex(c,night,.6),brightCore=hero?mixHex(c,chalk,.62):mixHex(c,chalk,.2)
   eachPairAround(outer,(a,b,i)=>{
     const k=(i+1)%nRim,ang=i*tau/nRim
     const backA=[a[0],a[1],-.048-zFwd],backB=[b[0],b[1],-.048-zFwd]
     const spec=.72+.28*sin(ang+1.1)
     // Outer dark bronze casing wall back to the gallery wall.
     quad(a,b,backB,backA,bronze,bronze,night,night)
     // Bold convex stepped outer brushed-gold vault moulding.
     quad(a,b,crown[k],crown[i],bronze,bronze,gold,glint,spec)
     // Dark recessed moulding shadow groove between outer and inner brass steps.
     quad(crown[i],crown[k],groove[k],groove[i],gold,bronze,night,night)
     // Inner champagne-gold stepped fillet rim.
     quad(groove[i],groove[k],fillet[k],fillet[i],bronze,bronze,glint,gold,.76+.24*cos(ang*2))
     // Deep concave jewel-box cove with warm overhead museum spotlight gradation & scalloped pleat ribs.
     const topSpot=Math.max(0,sin(ang))*(hero?.5:.22)
     const pleat=.82+.18*cos(i*4)
     const rimCol=topSpot>.25?mixHex(midShadow,gold,topSpot*.65):deepShadow
     const midCol=hero?mixHex(c,glint,topSpot):mixHex(c,night,.45)
     const inCol=hero?mixHex(c,chalk,.24+topSpot*.55):mixHex(c,night,.12)
     quad(fillet[i],fillet[k],cove1[k],cove1[i],rimCol,rimCol,midCol,midCol,pleat)
     quad(cove1[i],cove1[k],cove2[k],cove2[i],midCol,midCol,inCol,inCol,.86+.14*cos(i*4))
     tri([0,cy+.08*h,-.034],cove2[i],cove2[k],brightCore,inCol,inCol)
   })
   // Pass-3 painted sunburst rays inside each cove, so every medallion carries its own colour and depth.
   {
     const rr=ring(28,t=>[w*.5*cos(t),cy+h*.5*sin(t),-.014])
     eachPairAround(rr,(a,b,i)=>{if(i%2===0)tri([0,cy+.04*h,-.014],a,b,hero?chalk:mixHex(c,chalk,.16),hero?gold:mixHex(c,night,.2),hero?gold:mixHex(c,night,.2))
       else tri([0,cy+.04*h,-.014],a,b,mixHex(c,night,hero?.15:.3),mixHex(c,night,hero?.25:.55),mixHex(c,night,hero?.25:.55))})
   }
   // Decorative gold keystone crown finial at the apex of each lunette arch.
   oval(0,cy+h*.97,.148,.075,.058,gold,glint,8)
   oval(0,cy+h*.97,.154,.032,.028,c,chalk,6)

   // Lit museum pedestal riser: painted deck shadow + dark bronze plinth + warm edge-glow groove
   // + fluted velvet/brass drum + beveled gold top ring + dark contact shadow pool under figure feet.
   at(x,hero?8.02:8.28,hero?55.1:55.51)
   const rad=hero?.84:.49
   // Painted contact shadow directly on the upper showcase deck under the pedestal.
   discXZ(0,.003,.264,rad*1.12,.325,umbra,night,14)
   turn(0,0,.264,[
     [0,rad*1.03,.29,night],
     [.014,rad*1.02,.288,bronze],
     [.03,rad*.97,.272,glint],       // Warm recessed uplight groove
     [.046,rad*.99,.278,gold],
     [.088,rad*.93,.258,velvet],
     [.106,rad*.97,.272,gold],
     [.116,rad*.95,.264,glint],
     [.119,rad*.86,.238,velvet],
     [.121,0,0,wine]
   ],14)
   // Crisp vertical gold pilaster ribs & jewel rivets around the front velvet drum.
   for(let k=-3;k<=3;k++){
     const u=k*.26,ang=u*1.15
     const rx=rad*.94*sin(ang),rz=.264+.262*cos(ang)
     panel(rx,.068,rz+.004,.022,.056,bronze,glint)
     oval(rx,.068,rz+.009,.015,.017,gold,chalk,5)
   }
   // Painted dark contact shadow pool on top of the velvet turntable pad under the figure's feet.
   const lift=j===4?.218:0
   if(lift){
     turn(-.061,.119,.278,[
       [0,.37,.23,bronze],
       [.022,.36,.224,glint],
       [.04,.372,.232,gold],
       [.172,.318,.208,wine],
       [.198,.356,.222,gold],
       [.212,.345,.216,glint],
       [lift,0,0,velvet]
     ],12)
     for(let k=-2;k<=2;k++)panel(-.061+k*.11,.22,.496-Math.abs(k)*.015,.02,.09,bronze,gold)
     discXZ(-.061,.121+lift,.278,.24,.15,umbra,night,12)
   }else{
     discXZ(0,.124,.264,rad*.62,.18,umbra,night,12)
   }

   // Hero collector character mould.
   at(x-(lift?.07:0),(hero?8.14:8.399)+lift,hero?54.86:55.15,hero?1.62:[1.16,1.19,1.14,1,1.17,1.13,1.19][j],-s*.09+(hero?.081:-.105))
   figure(j,true)
   // Pass-3 silhouette crests: each collector gets one oversized, unmistakable alien appendage that breaks
   // the lunette outline (all flat low-poly shapes, no new materials).
   {
     const spoke=(cx,cy2,r,n,pa,pb,z)=>eachPairAround(ring(2*n,(t,i)=>[cx+r*cos(t),cy2+r*1.12*sin(t),z]),(a,b,i)=>{if(i%2===0)tri([cx,cy2,z],a,b,pa,pb,pb)})
     if(j===0){
       // Orbiting chalk-star halo and two raw slate shoulder crystals.
       spoke(0,.74,.78,9,'#1e2a3c','#415568',-.3)
       for(let i=0;i<9;i++){const t=i*tau/9+.3;star(.66*cos(t),.74+.74*sin(t),-.27,.07,.07,[mint,'#ff6ac1',lime,gold,chalk][i%5],4)}
       for(const s of sides){shaft([s*.3,.66,-.01],[s*.58,1.12+.05*s,-.04],.085,'#4f667d',.01,5);bulb(s*.58,1.12+.05*s,-.04,.04,.05,.04,s<0?mint:'#ff6ac1',chalk,5)}
     }
     if(j===1){
       // Huge toothed brass clock-cog wings fanned behind the shoulders with a turquoise jewel hub.
       star(0,.68,-.3,.66,.7,'#5a2a1c',12)
       star(0,.68,-.28,.5,.54,bronze,12)
       bezel(0,.68,-.27,.36,.36,.03,glint,chalk,12)
       oval(0,.68,-.26,.24,.24,sea,mint,10)
       for(let i=0;i<6;i++){const t=i*tau/6;shaft([0,.68,-.25],[.34*cos(t),.68+.34*sin(t),-.25],.026,bronze,.02,4,false)}
     }
     if(j===2){
       // Large pierced ice-lace ring halo with lilac gem sockets.
       bezel(0,.9,-.16,.48,.52,.035,lilac,ice,16)
       for(let i=0;i<10;i++){const t=i*tau/10;oval(.43*cos(t),.9+.43*sin(t),-.12,.05,.06,i%2?lilac:'#142d6e',i%2?chalk:peacock,5,t)}
       spoke(0,.9,.34,8,'#4a1c86',lilac,-.19)
     }
     if(j===3){
       // Flaming fin-ears and a gold-and-crimson sunburst behind the star of the vault.
       spoke(0,.72,.72,14,red,gold,-.2)
       spoke(0,.72,.54,14,gold,glint,-.19)
       for(const s of sides){shaft([s*.24,1.16,0],[s*.58,1.46,-.02],.09,red,.012,5);shaft([s*.28,1.2,.01],[s*.46,1.38,-.01],.05,gold,.01,4)}
     }
     if(j===4){
       // Fan of five violet-and-pink frill petals around the eyestalks.
       for(let i=-2;i<=2;i++){const a=i*.5;oval(-.06+.4*sin(a),.78+.42*cos(a),-.09,.1,.26,i%2?'#9b3ee0':'#e04fb0',i%2?lilac:'#ff9ad8',6,-a)}
       for(let i=0;i<3;i++)bulb(.34+i*.1,.2+i*.13,.02,.05,.05,.05,lilac,chalk,5)
     }
     if(j===5){
       // Tall red beacon lamp with a three-ring brass cage and a half-cog backplate.
       shaft([-.07,.96,0],[-.07,1.15,0],.055,coal,.05)
       bulb(-.07,1.28,0,.115,.14,.115,red,'#ffd6a0',7)
       for(let i=0;i<3;i++)turn(-.07,1.18+i*.06,0,[[0,.12-.01*i,.12-.01*i,gold],[.014,.12-.01*i,.12-.01*i,glint]],7)
       star(0,.7,-.34,.55,.62,'#122a66',10)
       star(0,.7,-.32,.4,.46,'#2456b8',10)
     }
     if(j===6){
       // Spring-coil chimney sprouting from the cauldron with a star-tipped signal rod.
       for(let i=0;i<10;i++){const t=i*.95;shaft([-.05+.14*sin(t),.9+i*.075,.02+.1*cos(t)],[-.05+.14*sin(t+.95),.9+(i+1)*.075,.02+.1*cos(t+.95)],.032,i%2?gold:mint,.03,4,false)}
       bulb(-.05,1.72,.02,.07,.09,.07,mint,chalk,6)
       star(-.05,1.84,.02,.12,.12,glint,5)
       star(0,.7,-.32,.58,.58,'#5a2a8a',9)
       star(0,.7,-.3,.45,.45,lilac,9)
     }
   }
   if(hero){
     // Glowing amber honey trial casting beside Zippermaw on a grounded lit mini brass pedestal.
     at(x+.74,8.28,54.87)
     discXZ(0,.003,0,.19,.19,umbra,night,10)
     turn(0,0,0,[[0,.16,.16,bronze],[.03,.155,.155,glint],[.06,.145,.145,velvet],[.118,.158,.158,gold],[.136,.14,.14,glint],[.14,0,0,chalk]],10)
     at(x+.74,8.42,54.87,.34,2.83)
     figure(3,false,true)
   }

   // Brass fan-vault overhead conduit pipes & flared museum spotlight hoods.
   at(10.5,0,52.5)
   const X=x-10.5,Y=hero?10.6:10.047
   const path=[[0,10.294,0],[.67*X,10.427,-1.41],[.947*X,10.443,-2.094],[X,10.414,-2.331],[X,Y+.113,-2.407],[X,Y,-2.407]]
   for(let i=1;i<path.length;i++){
     const p=path[i-1],q=path[i]
     shaft(p,q,.076,gold,.076,8,false)
     if(i===2||i===4){
       const band=t=>p.map((a,k)=>a+(q[k]-a)*t)
       shaft(band(.16),band(.58),.098,bronze,.098,8,false)
       shaft(band(.21),band(.53),.106,c,.106,8,false)
       shaft(band(.49),band(.58),.109,glint,.109,8,false)
     }
   }
   // Flared museum spotlight shade with colored enamel collar, bright inner reflector & glowing dome.
   turn(X,Y,-2.407,[
     [.088,.115,.115,bronze],
     [.045,.124,.124,c],
     [.014,.105,.105,glint],
     [-.035,.155,.155,bronze],
     [-.085,.192,.192,gold],
     [-.102,.186,.186,glint],
     [-.108,0,0,'#ffffff']
   ],10)
   bulb(X,Y-.112,-2.407,.108,.048,.102,glint,'#ffffff',7)

   // Soft additive museum spotlight cone pouring down from the hood onto the lunette & hero figure.
   const coneTopY=Y-.115,coneBotY=hero?8.1:8.36,coneTopR=.13,coneBotR=hero?.95:.56
   const coneTopZ=-2.41,coneBotZ=-2.78
   const spotTint=mixHex(glint,c,.28)
   const cTop=ring(10,t=>[X+coneTopR*cos(t),coneTopY,coneTopZ+coneTopR*.8*sin(t)])
   const cBot=ring(10,t=>[X+coneBotR*cos(t),coneBotY,coneBotZ+coneBotR*.55*sin(t)])
   eachPairAround(cTop,(a,b,i)=>{
     const k=(i+1)%10
     glQuad(a,b,cBot[k],cBot[i],spotTint,spotTint,'#000000','#000000',hero?.04:.022)
   })
 }

 // Underside of the vault. Recessed opal spirals are picked out in decreasing
 // sizes over the graduating green panels. The original beams remain fluted.
 at(10.5,0,52.5)
 for(let i=0;i<4;i++){
   const a=-4+i*3
   box(a+10.5,10.604,52,.216,.067,7.4,wine)
   // Amber inset glass between the mahogany ribs.
   for(let j=0;j<21;j++){
     const z=-3.2+j*.352
     quad([a-.063,10.555,z],[a+.063,10.555,z],[a+.063,10.555,z+.326],[a-.063,10.555,z+.326],gold,glint,'#ff8515',gold)
   }
   for(const s of sides)box(a+10.5+s*.134,10.62,52,.039,.099,7.4,bronze)
 }
 for(let k=0;k<5;k++){
   const x0=[-5.5,-4,-1,2,5][k],x1=[-4,-1,2,5,5.5][k],x=(x0+x1)/2
   quad([x0,10.698,4.44],[x1,10.698,4.44],[x1,10.698,-3.41],[x0,10.698,-3.41],peacock,sea,'#389226',peacock)
   if(k===4)continue
   for(let r=0;r<3;r++){
     const z=2.97-2.51*r,rad=Math.min(1.195,(x1-x0)*.443)
     for(let m=0;m<2;m++){
       let last
       for(let i=0;i<=23;i++){
         const a=i*.334+m*Math.PI,t=.059+.94*i/23
         const p=(d,y)=>[x+rad*cos(a)*(t+d),y,z+1.154*sin(a)*(t+d)]
         const row=[p(-.174*t,10.674),p(.171*t,10.674)]
         if(last)quad(last[0],last[1],row[1],row[0],sea,'#80cd35','#b6df2a',sea)
         if(i%2===1){
           const aperture=ring(10,b=>[x+rad*(cos(a)*(t+.098*t*cos(b))-sin(a)*.245*t*sin(b)),10.657,z+1.154*(sin(a)*(t+.098*t*cos(b))+cos(a)*.245*t*sin(b))])
           const inner=aperture.map(([px,,pz])=>[px*.74+p(0,0)[0]*.26,10.649,pz*.74+p(0,0)[2]*.26])
           eachPairAround(aperture,(u,v,j)=>{
             const k=(j+1)%inner.length
             quad(u,v,inner[k],inner[j],'#aad737','#7cab14',peacock,sea)
             tri(p(0,10.644),inner[j],inner[k],chalk,i%4===1?glint:'#cbfa4e',gold)
           })
         }
         last=row
       }
     }
   }
 }
 // Three nested ceiling roses. The lateral lobes sit above the swept
 // elbows, with the centre boss proud of both turquoise undercuts.
 // Isolate the three vertical outer enamel skirts into a UV-mapped mesh (M08a).
 const skPos=[],skRgb=[],skUv=[],skIdx=[],skSeams=[]
 function addRoseSkirt(cx,cz,rx,rz,yBot,yTop,n,repeats){
   const base=skPos.length/3
   // Start at local -Z (plan +Z, rear seam) and advance clockwise toward +X viewed
   // from underneath: px = cx + rx*sin(t), pz = cz - rz*cos(t).
   const pts=[],arc=[0]
   for(let i=0;i<=n;i++){
     const t=i*tau/n
     const px=cx+rx*sin(t),pz=cz-rz*cos(t)
     pts.push([px,pz,t])
     if(i)arc.push(arc[i-1]+Math.hypot(px-pts[i-1][0],pz-pts[i-1][1]))
   }
   const total=arc[n]
   for(let i=0;i<=n;i++){
     const [px,pz,t]=pts[i]
     const u=(arc[i]/total)*repeats
     // Lightened/neutralized vertex pigment preserving front-bright/rear-shaded and
     // top-bright/bottom-shaded gradient without double-darkening teal or brass pinstripes.
     const f=.86+.14*(-cos(t))
     const wx=origin[0]+scale*(px*cos(yaw)+pz*sin(yaw))
     const wz=origin[2]+scale*(pz*cos(yaw)-px*sin(yaw))
     skPos.push(wx,origin[1]+scale*yBot,wz)
     skRgb.push(.76*f,.80*f,.82*f)
     skUv.push(u,0)
     skPos.push(wx,origin[1]+scale*yTop,wz)
     skRgb.push(f,f,f)
     skUv.push(u,1)
   }
   for(let i=0;i<n;i++){
     const b0=base+i*2,t0=b0+1,b1=b0+2,t1=b0+3
     skIdx.push(b0,t0,t1, b0,t1,b1)
   }
   skSeams.push([base,base+n*2])
 }
 for(const side of sides){
   addRoseSkirt(side*1.66,-.75,1.25,1.02,10.592,10.69,24,7)
   turn(side*1.66,0,-.75,[
     [10.592,1.25,1.02,peacock],
     [10.553,1.18,.94,'#48b494'],[10.543,1.08,.88,peacock],
     [10.528,.94,.75,night],[10.526,.91,.72,mint],
     [10.524,.866,.68,mint],[10.522,.84,.65,peacock],
     [10.52,0,0,night]
   ],24)
 }
 addRoseSkirt(0,0,2.12,1.34,10.58,10.708,32,11)
 turn(0,0,0,[
   [10.58,2.12,1.34,peacock],
   [10.545,2.04,1.282,'#408e83'],[10.533,1.96,1.23,night],
   [10.489,1.9,1.2,peacock],[10.462,1.68,1.06,night],
   [10.451,1.63,1.02,mint],[10.451,1.55,.964,mint],
   [10.442,1.5,.93,sea],[10.43,.64,.64,night]
 ],32)
 turn(0,0,0,[[10.52,.61,.61,bronze],[10.386,.65,.65,gold],
   [10.333,.61,.61,bronze],[10.324,.53,.53,night],
   [10.29,.51,.51,gold],[10.27,.484,.484,bronze]],20)
 // Staggered rows of triangular amber facets and a pointed glass drop.
 const tiers=[[10.27,.484],[10.117,.436],[9.98,.298],[9.92,.149]]
 const facets=tiers.map(([y,r],i)=>ring(12,t=>[r*cos(t+i*tau/24),y,r*sin(t+i*tau/24)]))
 for(let j=1;j<facets.length;j++)eachPairAround(facets[j-1],(a,b,i)=>{
   const p=facets[j][i],q=facets[j][(i+11)%12]
   tri(a,b,p,bronze,i%3?gold:'#ff7111',glint)
   tri(a,p,q,gold,j===3?chalk:'#ff9212',i%2?glint:gold)
 })
 turn(0,0,0,[[9.925,.158,.158,gold],[9.88,.17,.17,bronze],
   [9.862,.117,.117,glint],[9.827,.098,.098,chalk],[9.704,0,0,gold]],12)
 // Soft warm chandelier underside glow aura.
 {
   const hubRing=ring(14,t=>[1.15*cos(t),10.05,1.15*sin(t)])
   eachPairAround(hubRing,(a,b)=>glTri([0,9.92,0],a,b,glint,'#000000','#000000',.1))
 }
 // Angled, gold-edged fascia. Stroke lettering gives the crest room in the centre.
 at(10.09,10.18,51.15,1,-.332)
 const edge=(t,h,z)=>[t*1.769,h+.144*(1-t*t),z-.308*t*t+h*.26]
 for(let i=-6;i<6;i++){
   const a=i/6,b=(i+1)/6
   for(const [bottom,top,c,d] of [[-.328,-.25,bronze,glint],[-.25,.208,night,peacock],[.208,.26,gold,glint]])
     quad(edge(a,bottom,0),edge(b,bottom,0),edge(b,top,0),edge(a,top,0),c,c,d,d)
   quad(edge(a,-.328,0),edge(b,-.328,0),edge(b,-.328,-.18),edge(a,-.328,-.18),gold,bronze,peacock,peacock)
   quad(edge(a,.26,-.18),edge(b,.26,-.18),edge(b,-.328,-.18),edge(a,-.328,-.18),peacock,peacock,sea,sea)
   quad(edge(a,.26,0),edge(a,.26,-.18),edge(b,.26,-.18),edge(b,.26,0),glint,sea,sea,gold)
 }
 const letters={F:['602','34'],I:['02','17','68'],G:['20685','54'],U:['0682'],R:['60253','48'],E:['2068','34'],V:['072'],A:['618','35'],L:['068'],T:['02','17']}
 for(const [word,start] of [['FIGURE',-1.576],['VAULT',.391]])[...word].forEach((letter,i)=>{
   const point=n=>edge((start+i*(start<0?.238:.27)+(n%3-1)*.079)/1.769,.122-Math.floor(n/3)*.157,.04)
   for(const path of letters[letter])for(let k=1;k<path.length;k++)
     shaft(point(+path[k-1]),point(+path[k]),.03,chalk,.03,5)
 })
 // Enamel end returns and raised eye-and-keyhole escutcheon.
 for(const side of sides){
   quad(edge(side,-.328,0),edge(side,.26,0),edge(side,.26,-.18),edge(side,-.328,-.18),bronze,gold,sea,night)
   for(const h of [-.259,.219])shaft(edge(side*.937,h,.016),edge(side,0,.016),.026,gold)
   bulb(...edge(side*.977,0,.035),.043,.043,.035,bronze,glint)
 }
 bulb(0,.146,.084,.249,.287,.093,bronze,gold,16)
 oval(0,.146,.174,.222,.252,night,plum,16)
 for(let i=-2;i<=2;i++){
   const a=i*.56
   tri([.167*sin(a-.22),.146+.127*cos(a-.22),.18],
     [.167*sin(a+.22),.146+.127*cos(a+.22),.18],
     [.225*sin(a),.146+.236*cos(a),.18],gold,bronze,glint)
 }
 quad([-.119,-.174,.182],[.119,-.174,.182],[.057,.078,.182],[-.057,.078,.182],bronze,gold,glint,gold)
 quad([-.069,-.137,.19],[.069,-.137,.19],[.027,.079,.19],[-.027,.079,.19],night,night,coal,coal)
 for(const side of sides){
   const lid=ring(12,t=>[.212*cos(t),.141+side*.112*sin(t)**2,.2])
   for(let i=0;i<6;i++){
     tri([0,.141,.195],lid[i],lid[i+1],glint,gold,bronze)
     shaft(lid[i],lid[i+1],.014,glint,.014,5,false)
   }
 }
 oval(0,.14,.217,.099,.099,bronze,glint,12)
 oval(0,.14,.222,.062,.078,coal,night,12)
 oval(-.031,.175,.225,.022,.022,chalk,chalk,7)

 // The island is a second fixture, three metres closer to the low camera.
 // Stock addresses, shelf pitch and pick direction come strictly from the L6/I manifest (30 packs).
 const {b:[ix,iz,iw,id]}=D.items.find(item=>item.tag==='L6/I')
 const iy=D.levels['1']+.08
 const packs=stock.L6.find(run=>run.id==='L6/I').faces
 for(const f of packs){
   if(!f.key.startsWith('brief/'))continue
   const col=Math.round(f.x/.4-.5),j=Math.floor((col-(col>7?1:0))/2)
   const top=f.y>.6,window=(col%2===1)!==(col>7),c=halos[j],dark=mixHex(c,night,.718)
   const x=ix+f.x,y=iy+f.y
   at(x,y,iz)
   const w=f.w*.488
   // Wraps extend to the rear. The printed side spines sit behind the raised face.
   const depth=window?.124:.087
   for(const s of sides){
     const a=s*w
     quad([a,.01,-f.d],[a,.01,-depth],[a,.477,-depth],[a,.477,-f.d],night,dark,c,dark)
     tri([a,.164,-depth],[a,.322,-depth],[a,.411,-f.d],gold,glint,c)
     // Crisp dark bay divider contact shadows flanking each pack.
     panel(s*(w+.009),.24,-.006,.016,.47,coal,umbra)
   }
   quad([-w,.477,-depth],[w,.477,-depth],[w,.477,-f.d],[-w,.477,-f.d],c,c,dark,dark)
   panel(0,.242,-f.d,w*2,.469,dark,c)
   panel(0,.241,-depth,w*2,.469,window?night:dark,window?night:c)
   if(window){
     // Arched capsule niche: lit velvet inside a rounded gold rim, black corners above.
     const arch=[[-w*.9,.085],[-w*.9,.3],...Array.from({length:7},(_,i)=>[-w*.9*cos(i*Math.PI/6),.3+.165*sin(i*Math.PI/6)]),[w*.9,.085]]
     for(let i=0;i<arch.length-1;i++){
       const [a,b]=[arch[i],arch[i+1]]
       tri([0,.25,-depth+.002],[a[0],a[1],-depth+.002],[b[0],b[1],-depth+.002],mixHex(c,chalk,.5),mixHex(c,night,.25),mixHex(c,night,.25))
       stroke(a[0],a[1],b[0],b[1],.008,.018,glint)
     }
   }else{
     // Carton art: one repeat motif per collector, so no two neighbouring editions match.
     const ink2=mixHex(c,chalk,.4),z=-depth+.003
     if(j===0)for(let r=0;r<4;r++)for(let k=0;k<4;k++)stroke(-w+k*w/2,.12+r*.1+(k%2)*.05,-w+(k+1)*w/2,.12+r*.1+((k+1)%2)*.05,z,.026,r%2?'#ff6ac1':mint)
     if(j===1)for(let r=0;r<5;r++)for(let k=0;k<3;k++)oval((k-1)*w*.62+(r%2)*w*.3-w*.15,.11+r*.085,z,.043,.043,r%2?gold:bronze,glint,6)
     if(j===2)for(let r=4;r>0;r--)oval(0,.26,z-r*.0004+.002,w*.23*r,.055*r,r%2?ice:'#4a1c86',chalk,14)
     if(j===3)star(0,.26,z,w*1.02,.23,gold,11)
     if(j===4)for(let r=0;r<5;r++)for(let k=0;k<3;k++)oval((k-1)*w*.66+(r%2?w*.3:-w*.05),.12+r*.083,z,.028,.028,r%2?lime:ink2,chalk,7)
     if(j===5)for(let k=0;k<4;k++)quad([-w,.1+k*.09,z],[w,.18+k*.09,z],[w,.215+k*.09,z],[-w,.135+k*.09,z],k%2?gold:chalk)
     if(j===6)for(let r=0;r<4;r++)for(const e of sides){stroke(e*w*.95,.13+r*.1,0,.19+r*.1,z,.024,r%2?mint:lilac)}
   }
   // Recessed velvet plinth riser with dark bottom contact shadow & beveled gold front trim lip.
   panel(0,.008,-.002,w*2+.01,.018,coal,umbra)
   panel(0,.046,-.001,w*2,.072,night,velvet)
   panel(0,.082,.003,w*2,.014,bronze,glint)
   quad([-w,.084,-.001],[w,.084,-.001],[w,.084,-depth],[-w,.084,-depth],velvet,red,velvet,wine)
   // Crisp brass corner standoff pins anchoring each display bay.
   for(const s of sides)oval(s*(w-.018),.044,.005,.011,.011,gold,glint,5)
   if(!window)oval(0,.26,-depth+.004,.13,.165,night,mixHex(c,night,.3),12)
   if(window){
     // Gold puck under the capsule figure.
     turn(0,.082,-.05,[[0,w*.8,.066,bronze],[.02,w*.76,.062,gold],[.026,0,0,glint]],10)
     // Painted dark contact shadow pool on the crimson velvet deck beneath the loose figure/hand.
     discXZ(0,.086,-.054,w*.68,.052,umbra,night,10)
     // Crisp 3D beveled blister/clamshell bay frame & top inner warm cove light splash.
            for(const s of sides){
       quad([s*w,.085,-depth],[s*w,.472,-depth],[s*w,.472,.006],[s*w,.085,.006],night,dark,mixHex(c,chalk,.3),bronze)
       // Clear acrylic shell edge bevel glints, leaving an unobstructed view of the mini sculpt.
       quad([s*w,.118,-depth],[s*w,.428,-depth],[s*.152,.386,.01],[s*.152,.086,.01],dark,ice,'#fff3e6',c)
       stroke(s*.15,.394,s*.112,.434,.014,.016,chalk)
     }
     // Curved acrylic blister top arch glint.
     stroke(-.112,.434,.112,.434,.014,.012,ice)
     if(top)bezel(0,.488,-depth,.058,.043,.019,bronze,glint,8)
   }else{
     // Crisp beveled collector-box frame & embossed standoff drop-shadow for printed card packs.
     for(const s of sides){
       panel(s*(w-.012),.28,-depth+.006,.02,.39,bronze,gold)
       tri([s*w,.465,-depth+.01],[s*w,.332,-depth+.01],[s*.058,.452,-depth+.01],gold,glint,c)
       star(.13*s,.17,-depth+.012,.038,.044,glint,4)
     }
     panel(0,.468,-depth+.008,w*2,.022,gold,glint)
   }
   if(top&&col===7){
     // Articulated collector hand on the center sample station, directly under the ruby handwheel.
     at(x,y,iz+.052)
     turn(0,.082,0,[[0,.168,.092,bronze],[.036,.16,.09,gold],[.045,0,0,peacock]],10)
     shaft([-.037,.112,0],[0,.23,.009],.065,peacock,.052)
     bulb(0,.254,.012,.112,.088,.052,gold,chalk)
     for(let i=-1;i<3;i++){
       shaft([i*.048-.024,.258,.02],[i*.047-.021,.372+.016*cos(i*2),.025],.026,glint,.026)
       shaft([i*.047-.021,.372+.016*cos(i*2),.025],[i*.047-.029,.326,.068],.026,gold,.02)
     }
     shaft([-.09,.232,.038],[-.044,.295,.084],.031,chalk)
   }else if(window){
     const trial=col===7
     const size=[.273,.274,.276,.229,.292,.259,.286][j]
     if(top||trial){
       at(x,y+.082,iz+.048,size,trial?Math.PI:Math.sin(col*2)*.176)
       figure(j,false,trial)
     }else for(const [dx,dz,k] of [[-.118,.012,.66],[.118,.012,.66],[0,.075,.74]]){
       at(x+dx,y+.084,iz+dz,size*k,-dx*1.8)
       figure(j,false)
     }
   }else{
     // Die-cut box art with oversize character portraits. The bottom editions
     // reverse the colour blocks and keep crisp eye/key registration marks.
     const main=['#304454',gold,ice,petrol,lime,red,lilac][j]
     at(x,y+.244,iz+depth-.021,1,0)
     star(0,0,0,.128,.158,top?night:chalk,9)
     if(j===0){
       tri([-.127,-.102,.008],[.127,-.102,.008],[0,.162,.008],coal,petrol,night)
       eye(-.032,.026,.016,.03)
       eye(.03,.026,.016,.019)
       for(let i=0;i<4;i++)stroke(-.063+i*.032,-.036-.042*(i%2),-.031+i*.032,-.078+.042*(i%2),.027,.012,chalk)
       panel(.014,.136,.016,.03,.072,chalk,chalk,-.31)
     }else if(j===3){
       star(0,.033,.008,.145,.154,red,7)
       oval(0,.011,.013,.118,.126,peacock,petrol)
       eye(0,.061,.022,.066,0,'#16b888')
       oval(0,-.05,.022,.09,.045,red,coal)
       for(let i=-1;i<2;i++)panel(.041*i,-.029,.025,.018,.027,chalk)
     }else if(j===4){
       oval(0,-.061,.007,.11,.085,'#869e04',lime)
       for(let i=-1;i<2;i++){
         stroke(.04*i,-.061,i*.086,i?.06:.115,.011,.025,lime)
         eye(i*.086,i?.06:.115,.026,.041)
       }
       oval(0,-.056,.025,.058,.032,wine,coal)
       panel(-.006,-.046,.031,.03,.024,chalk)
     }else{
       if(j===2)star(0,.064,.009,.144,.112,ice,9)
       oval(0,-.046,.011,.112,.082,bronze,j===6?gold:main)
       if(j===6){
         for(const s of sides){
           oval(s*.067,.063+.016*s,.017,.065,.07,'#7e54c2',lilac)
           eye(.067*s,.071+.016*s,.023,.036,s*.22)
         }
       }else{
         oval(0,.037,.018,.114,.092,main,chalk)
         if(j===5){
           panel(0,.057,.024,.21,.048,coal,night,.173)
           panel(-.01,.061,.03,.132,.015,glint,chalk,.173)
           panel(-.094,-.017,.031,.074,.132,red,gold,-.543)
         }else for(const s of sides){
           oval(s*.055,.033,.027,j===1?.053:.028,.058,j===1?sea:peacock,j===1?mint:night)
           oval(s*.055-.009,.053,.032,.013,.016,chalk,chalk,5)
         }
       }
     }
   }
 }

 // Continuous piped showcase rails with luminous mint under-trim, scalloped brass key medallions
 // & ivory-and-gold collector edition plaques centred on each character pair.
 at(ix+iw/2,iy,iz)
 for(const y of [.325,.925,1.62]){
   // Under-rail drop shadow reveal for crisp tier separation.
   panel(0,y-.056,.004,iw,.026,coal,umbra)
   panel(0,y,.009,iw,.096,night,wine)
   panel(0,y+.032,.014,iw,.018,mint,chalk)
   panel(0,y-.032,.016,iw,.022,bronze,glint)
   for(let i=-3;i<=3;i++){
     const x=i*.823
     tri([x-.364,y-.025,.018],[x+.363,y-.025,.018],[x,y-.124,.018],bronze,gold,glint)
     oval(x,y-.038,.02,.086,.082,gold,glint,8)
     oval(x,y-.038,.024,.065,.062,peacock,night,8)
     key(x,y-.024,.03,.022)
     // Beveled brass-and-ivory edition number plaque on the middle & lower rails (flanking the key).
     if(y<1.2&&i!==0){
       const px=x+.245
       panel(px,y-.036,.022,.265,.072,bronze,gold)
       panel(px,y-.036,.026,.232,.05,chalk,'#ffffff')
       // Crisp ink edition bar-glyphs reading cleanly from the approach view.
       for(let b=-1;b<=1;b++)panel(px+b*.058,y-.036,.029,.026,.028,coal,night)
     }
   }
 }
 // Grounded dark plum toe-kick plinth & beveled gold base shoe on the island front.
 panel(0,.156,.006,iw,.205,coal,wine)
 panel(0,.028,.012,iw+.04,.044,bronze,gold)
 // Sculpted brass-rimmed sloped end-cheek flanks on left & right of the island cabinet.
 for(const s of sides){
   for(const h of [.212,.925,1.6])panel(s*2.968,h,.033,.086,.204,bronze,glint)
   const ex=s*(iw/2+.014)
   quad([ex,.01,.02],[ex,1.66,.02],[ex,1.66,-id],[ex,.01,-id],night,wine,plum,night)
   quad([ex+s*.018,.01,.026],[ex+s*.018,1.66,.026],[ex,1.66,.026],[ex,.01,.026],gold,glint,bronze,bronze)
   for(let r=0;r<5;r++){
     oval(ex+s*.009,.24+r*.32,.031,.015,.015,bronze,glint,6)
     bulb(ex+s*.005,.24+r*.32,-.18,.012,.018,.018,bronze,glint,5)
   }
 }

 // Keep the original glyph on the reverse of the ratchet. The ruby vault handwheel follows
 // its centre, set back from the front lip where it cannot obscure the hero.
 at(10.5,iy+1.97,52)
 shaft([0,-.263,0],[0,-.233,.338],.072,bronze,.072)
 oval(0,0,.052,.298,.298,umbra,night,20)
 oval(0,0,.058,.282,.282,bronze,gold,20)
 bezel(0,0,.066,.282,.282,.044,gold,glint,20)
 oval(0,0,.078,.216,.216,night,wine,20)
 bezel(0,0,.114,.215,.215,.04,red,'#ff9190',18)
 for(let i=0;i<16;i++){
   const a=tau*i/16
   panel(.252*cos(a),.252*sin(a),.082,.034,.014,bronze,glint,a)
   if(i%4===0)stroke(0,0,.192*cos(a),.192*sin(a),.126,.038,red)
 }
 oval(0,0,.136,.086,.086,gold,glint,10)
 oval(0,.014,.143,.026,.026,night)
 panel(0,-.013,.144,.026,.05,night)

 // The key rack is carried on the end return of the rear case, out of the aisle.
 at(14.526,7.628,55.036,1,-.332)
 panel(0,0,0,.325,1.22,night,wine)
 for(const s of sides)panel(s*.166,0,.01,.028,1.26,bronze,glint)
 for(let i=0;i<4;i++)for(const s of sides)key(s*.072,.487-i*.272,.033,.052)

 // Painted multi-tier floor shadows grounding EVERY showcase in L6 (island, rear vault wall & east case)
 // plus warm dappled gallery floor light pools echoing the vault skylights.
 at(0,0,0)
 for(const item of D.items){
   if(item.p!=='L6')continue
   const [bx,bz,bw,bd]=item.b
   // Tight dark contact umbra directly around each showcase kick plinth (baked into main opaque mesh).
   const uPad=.11
   quad([bx-uPad,iy+.003,-(bz-uPad)],[bx+bw+uPad,iy+.003,-(bz-uPad)],[bx+bw+uPad,iy+.003,-(bz+bd+uPad)],[bx-uPad,iy+.003,-(bz+bd+uPad)],umbra,umbra,night,night)
   // Two-step soft translucent plum penumbra skirt (inner mid-shadow + wider outer ambient falloff).
   const mPad=.26,oPad=.50
   floorQuad(shPos,bx-mPad,bx+bw+mPad,bz-mPad,bz+bd+mPad,iy+.0045)
   floorQuad(shPos,bx-oPad,bx+bw+oPad,bz-oPad,bz+bd+oPad,iy+.004)
 }
 // Warm dappled golden skylight floor pools along the Figure Vault approach & gallery aisle.
 for(const [px,pz,rw,rd] of [
   [8.2,50.3,.68,.46],[10.4,50.1,.85,.52],[12.7,50.4,.72,.48],
   [6.4,52.8,.62,.48],[14.1,52.9,.64,.50],
   [8.4,53.9,.76,.46],[10.5,53.8,.95,.54],[12.6,53.9,.76,.46]
 ]){
   const pr=ring(8,t=>[px+rw*cos(t),iy+.007,-(pz+rd*sin(t))])
   eachPairAround(pr,(a,b)=>glTri([px,iy+.007,-pz],a,b,gold,'#000000','#000000',.16))
 }

 const g=new THREE.BufferGeometry()
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3))
 const vault=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}))
 vault.name='Figure Vault · the seven moulds'
 group('details1').add(vault)

 const skGeo=new THREE.BufferGeometry()
 skGeo.setAttribute('position',new THREE.Float32BufferAttribute(skPos,3))
 skGeo.setAttribute('color',new THREE.Float32BufferAttribute(skRgb,3))
 skGeo.setAttribute('uv',new THREE.Float32BufferAttribute(skUv,2))
 skGeo.setIndex(skIdx)
 skGeo.computeVertexNormals()
 const skN=skGeo.getAttribute('normal')
 for(const [a,b] of skSeams)for(const o of [0,1]){
   const nx=skN.getX(a+o)+skN.getX(b+o),ny=skN.getY(a+o)+skN.getY(b+o),nz=skN.getZ(a+o)+skN.getZ(b+o)
   const len=Math.hypot(nx,ny,nz)||1
   skN.setXYZ(a+o,nx/len,ny/len,nz/len);skN.setXYZ(b+o,nx/len,ny/len,nz/len)
 }
 const vaultSkirts=new THREE.Mesh(skGeo,new THREE.MeshStandardMaterial({
   vertexColors:true,
   map:loadMap(vaultEnamelUrl,THREE.SRGBColorSpace,THREE.RepeatWrapping,THREE.ClampToEdgeWrapping),
   roughness:0.38,
   metalness:0.12,
   side:THREE.DoubleSide,
 }))
 vaultSkirts.name='Figure Vault · rose enamel skirts'
 group('details1').add(vaultSkirts)

 const shGeo=new THREE.BufferGeometry()
 shGeo.setAttribute('position',new THREE.Float32BufferAttribute(shPos,3))
 const vaultShadow=new THREE.Mesh(shGeo,new THREE.MeshBasicMaterial({color:'#1d0d2c',transparent:true,opacity:.24,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}))
 vaultShadow.name='Figure Vault · showcase floor shadows'
 group('details1').add(vaultShadow)

 const glGeo=new THREE.BufferGeometry()
 glGeo.setAttribute('position',new THREE.Float32BufferAttribute(glPos,3))
 glGeo.setAttribute('color',new THREE.Float32BufferAttribute(glRgb,3))
 const vaultGlow=new THREE.Mesh(glGeo,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}))
 vaultGlow.name='Figure Vault · museum spotlights and floor caustics'
 group('details1').add(vaultGlow)
}
