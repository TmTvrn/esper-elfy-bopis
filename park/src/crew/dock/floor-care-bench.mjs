// Wet-floor sign, workbench on the cart and the aisle light and markings of the floor-care bay.
import {cos,sin} from '../../core/scene-context.mjs'
import {aroundCircle} from '../../core/lists.mjs'

export function buildFloorCareBench({S,face,marigold,gold,lemon,navy,teal,ink,orb,ice,milk,bar,block,violet,aqua,lilac,pink,mint,brass,paintOn,people,copper,spin,silver,royal,tau,obsidian,glint,sky,hard,pool,disk,graph,steel,quad}){

  // ---- PROTECTED FREESTANDING FOLDED WET-FLOOR SIGN (-3.00, -1.15) --------------------------------------
  for(const s of S){
   const p=(u,h,d=.148)=>[-3+u*cos(.5)+s*d*sin(.5),h-.035,-1.15+u*sin(.5)-s*d*cos(.5)]
   face([p(-.162,.048),p(.162,.048),p(.058,.585),p(-.058,.585)],[marigold,gold,lemon,lemon])
   const f=(u,y)=>p(u,y,.153)
   face([f(-.092,.242),f(.005,.398),f(.058,.235),f(-.018,.192)],[navy,teal,ink,navy])
   for(const u of [-.04,.016])orb(...p(u,.258,.161),.016,.025,.014,ice,milk,5)
   for(const u of [-.062,.036])bar(f(u,.186),f(u+.042,.162),.013,ink)
   bar(f(-.108,.122),f(.114,.122),.01,ink)
  }

  // ---- FOREGROUND WORKBENCH / CART VIGNETTE (grounded cleanly on Cart 2 lid at ly=0.725 = world y=0.865!) -
  // Chamfered lavender/indigo workbench tray rim + warm honey-ochre top surface flush on Cart 2.
  const ty=.742
  block(.10,.733,-3.10,.74,.024,1.14,navy,'#6b5f9e',.018)
  block(.10,.741,-3.10,.65,.012,1.05,'#d9a252','#ffd884',.012)
  for(const sx of [-.25,.45])block(sx,.746,-3.10,.035,.026,1.14,violet,'#8a7cc4',.008)
  for(const sz of [-3.65,-2.55])block(.10,.746,sz,.74,.026,.035,violet,'#8a7cc4',.008)
  // Iridescent soap-bubble helper for Lather & loose tabletop bubble
  function bubble(x,y,z,r,n=8){
   const p=(u,v,d)=>[x+r*u,y+r*v,z+r*d]
   const a=aroundCircle(n,t=>p(.76*cos(t),-.65,.76*sin(t))),b=aroundCircle(n,t=>p(cos(t),.05,sin(t))),c=aroundCircle(n,t=>p(.71*cos(t),.71,.71*sin(t)))
   const sheen=[aqua,lilac,pink,lemon,'#8dadff',pink,mint,lilac,brass,ice]
   for(let i=0;i<n;i++){
    const j=(i+1)%n
    face([p(0,-1,0),a[i],a[j]],[pink,sheen[i],lemon])
    face([a[i],a[j],b[j],b[i]],[sheen[i],sheen[j],lilac,aqua])
    face([b[i],b[j],c[j],c[i]],[lilac,'#8492ed',sheen[j],ice])
    face([c[i],c[j],p(0,1,0)],[mint,sheen[j],ice])
   }
   face([p(.66,.54,-.5),p(.89,.45,-.17),p(.87,.58,-.1),p(.625,.66,-.431)],[ice])
  }
  // Adorable fluffy pearlescent-white/lilac alien service mascot Lather (inside peopleSweep0!)
  const bx=.02,bz=-3.26
  paintOn(people)
  face(aroundCircle(10,t=>[bx+.088*cos(t),ty+.004,bz+.08*sin(t)]),[copper])
  for(const s of S){
   bubble(bx+s*.054,ty+.026,bz+s*.038,.024,6)
   bar([bx+s*.054,ty+.032,bz+s*.038],[bx,ty+.096,bz],.013,pink,ice)
  }
  bubble(bx,ty+.142,bz,.072,9)
  // Crossed aqua utility belt & pleated pearlescent-cream/gold scalloped skirt
  spin(bx,ty+.062,bz,[[0,.088,milk],[.052,.065,silver],[.064,.072,royal],[.075,.07,aqua]],10)
  for(let i=0;i<8;i++)bar([bx+.064*cos(i*tau/8),ty+.122,bz+.064*sin(i*tau/8)],[bx+.092*cos(i*tau/8),ty+.056,bz+.092*sin(i*tau/8)],.012,gold,milk,.02)
  bubble(bx+.018,ty+.268,bz+.008,.10,10)
  for(const s of S){
   const f=(u,v,d)=>[bx+.018+u*.425+d*.906,ty+.268+v,bz+.008+u*.906-d*.425]
   orb(...f(s*.038,.008,.092),.018,.023,.019,obsidian,royal,7)
   orb(...f(s*.038,.017,.108),.007,.007,.007,ice,milk,5)
   orb(...f(s*.062,-.018,.082),.013,.010,.008,pink,'#ffa6c9',5) // rosy bubble blush
   bar(f(s*.01,-.15,.07),f(s*.04,-.086,.042),.007,royal,aqua)
   for(let j=0;j<4;j++)bubble(...f(s*(.066+.022*j),-.128+.014*j,.014*j),.016+j*.002,6)
   glint(bx+.055,ty+.318,bz+s*.064,.014)
  }
  for(let j=-2;j<=2;j++)orb(bx+.108,ty+.242+.0035*j*j,bz-.032+.015*j,.0055,.0055,.0055,pink,ice,4)
  // Extra-fluffy sculpted pearlescent-white & blush-lilac foam hair crown + rising bubbles
  for(let i=0;i<18;i++){
   const a=i*2.39,r=.088*Math.sqrt(i/18)
   orb(bx+.01+r*cos(a),ty+.362-.034*i/18+.028*sin(a),bz+r*sin(a),.036,.035,.035,i%3===0?'#e6d4ff':i%2?milk:'#ffd4e8',ice,6)
  }
  for(let i=0;i<5;i++)bubble(bx+.006+i*.018,ty+.39+.045*sin(i*1.3),bz+.085+i*.022,.021-.003*i,6)
  // Royal-blue & gold polishing cloth held right in Lather's raised right hand against the spare brush disc!
  block(.105,ty+.112,-3.12,.064,.118,.076,royal,sky,.022)
  block(.105,ty+.086,-3.12,.067,.022,.079,gold,lemon,.006)
  paintOn(hard)
  // Workbench props (remain neatly on cart when people toggle is OFF):
  // (a) Spare yellow-and-navy rotary brush disc / keyed wheel hub
  pool(.14,ty+.003,-3.00,.13,.16,ink,.75)
  disk(.14,ty+.118,-3.00,.122,.078,obsidian,violet,0,10)
  disk(.184,ty+.118,-3.00,.098,.016,ink,graph,0,10)
  for(let i=0;i<7;i++)bar([.196,ty+.118,-3.00],[.196,ty+.118+.098*cos(i*tau/7),-3.00+.098*sin(i*tau/7)],.013,marigold,lemon,.013,5)
  disk(.208,ty+.118,-3.00,.034,.046,steel,silver,0,8)
  disk(.234,ty+.118,-3.00,.017,.008,obsidian,brass,0,6)
  // (b) Neat stack of two folded royal-blue & marigold-striped cleaning cloths
  for(let i=0;i<2;i++){
   block(-.02,ty+.021+i*.041,-3.50,.218,.038,.12,royal,sky,.014)
   block(-.02,ty+.021+i*.041,-3.50,.038,.042,.122,marigold,lemon)
  }
  // (c) Keyed spline coupling, brass open-end wrench & faceted socket organizer tray!
  disk(.28,ty+.027,-2.90,.072,.052,navy,silver,1,8)
  disk(.28,ty+.056,-2.90,.042,.009,obsidian,navy,1,8)
  for(const s of S)block(.28+.056*s,ty+.038,-2.90,.022,.066,.042,brass,gold)
  // Brass mechanic wrench lying beside the hub
  bar([.19,ty+.014,-3.24],[.34,ty+.014,-3.12],.014,brass,lemon,.014,6)
  disk(.18,ty+.015,-3.25,.032,.014,gold,lemon,1,6)
  disk(.35,ty+.015,-3.11,.028,.014,gold,lemon,1,6)
  // Compact dark-navy socket tray with 4 graduated gleaming brass/silver sockets
  block(.34,ty+.015,-3.34,.09,.022,.22,obsidian,navy,.01)
  for(let i=0;i<4;i++)disk(.34,ty+.036,-3.41+i*.046,.019-.002*i,.034,i%2?steel:brass,i%2?silver:lemon,1,6)
  bubble(.28,ty+.035,-3.16,.034,7)

  // ---- DAYLIGHT SHAFTS, OPEN STOCK AISLE CHEVRONS & POLISHED TEAL WATER-GLINT REFLECTIONS ---------------
  // Keep complete cart-width stock route (-6.6..-4.0) 100% flat & unobstructed!
  for(let i=0;i<6;i++){
   const a=-5.055+i*.65,b=a+(i%3===1?.17:.534),c=i%3===1?navy:'#ffb860'
   const ray=(x,v,h)=>[x,h,v+.237*(x+6.3)]
   for(const [x,X,h,l,r] of [[-5.78,-4.4,-.007,.48,.49],[-4.4,-1.008,-.031,.49,0]]){
    face([ray(x,a,h),ray(x,b,h),ray(X,b,h),ray(X,a,h)],[c],[l,l,r,r])
   }
  }
  for(const x of [-4.115,-3.887])for(const s of S)
   quad([x,-.026,-2.384],[x+.126,-.026,-2.384],[x+.382,-.026,-2.384+s*.336],[x+.256,-.026,-2.384+s*.336],lemon,brass)
  for(const [x,z,w,d] of [[-2.61,.1,.944,.46],[-3,-1.154,.313,.221],[-1.35,-.55,.42,.36],[-4.819,-.026,.827,.417]])pool(x,x<-4?-.007:-.029,z,w,d)
  // Polished teal bay specular reflections (aqua, warm amber & lilac bounce pools + crisp wet-scrubbed swath)
  for(const [x,z,c] of [[-3.554,-.603,mint],[-2.413,-.69,lemon],[-1.622,-.536,pink],[-.18,-.58,aqua],[.48,-.48,lemon]]){
   pool(x,-.026,z,.30,1.15,c,.30)
   for(let i=0;i<9;i++){
    const u=x+.065*sin(i*11),v=z-i*.068
    face([[u,-.023,v],[u+.15,-.023,v+.019],[u+.068,-.023,v+.028]],[c],[.16,.18,.62])
   }
  }
  // Curving freshly-scrubbed wet specular ribbon sweeping from the rotary brush deck cleanly to the rear squeegee
  for(let i=0;i<20;i++){
   const p=(j,w)=>[.48-j*.068,.007,-.36-.055*sin(j*.26)+w]
   face([p(i,0),p(i+1,0),p(i+1,.11),p(i,.11)],[ice,mint,aqua,lemon],[.72,.34,0,0])
  }
  // Broken specular streaks below the task lamps. Stay inside the wet bay
  // and leave the floor stencil and the threshold markings untouched.
  for(const [x,c] of [[-3.62,aqua],[-2.51,lemon],[-1.69,lilac],[-.24,gold]]){
   for(let i=0;i<17;i++){
    const z=-.74-i*.077,u=x+.15*sin(i*3.12+x)+i*.017,w=.052+.21*cos(i*7.1)**2
    face([[u-w,-.021,z],[u,-.021,z+.023],[u+w,-.021,z+.006],[u,-.021,z-.027]],[c],[0,.39-i*.019,0,.13])
   }
  }
}
