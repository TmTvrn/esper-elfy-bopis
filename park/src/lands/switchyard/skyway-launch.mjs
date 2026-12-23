// The launch table corner of the Skyway: the twin launch decks and lap counter, the flag-waving race marshal and the split
// meteor with its speeder bursting out.
import {ctx,sin,cos} from '../../core/scene-context.mjs'
import * as T from 'three'
import {requestRedraw} from '../../core/redraw.mjs'
import skywayRubberBase from '../../../assets/materials/skyway/m09-skyway-rubber-base-256.webp?inline'
import skywayRubberNormal from '../../../assets/materials/skyway/m09-skyway-rubber-normal-gl-256.png?inline'
import {C} from './skyway-track.mjs'
import {PI,v3,norm,UP} from '../../motion/skyway-circuit.mjs'
import {CEIL} from './skyway-race-details.mjs'

export function launchDeck(p){
 const {box,sign}=ctx,{rod,face,plate,oval}=p
 // Apricot sidelight on the west edge, deep cobalt/peacock falloff under the island.
 const edge=[26.19,27.38,28.68,29.93,31.35,32.66,34.04,35.31]
 const color=['#a46266','#824f76','#57457a','#3d3875','#293768','#384184','#29345e','#352350']
 for(let i=0;i<7;i++)for(let j=0;j<13;j++){
  const a=edge[i]+.007,b=edge[i+1]-.007,z=40.19+j*.893,t=.74+.18*sin(2.71*i+1.342*j)
  face([[a,.081,z],[b,.081,z],[b,.081,z+.883],[a,.081,z+.883]],p.tint(color[i],t),p.tint(color[i+1],t),color[i+1],color[i])
 }
 // Dark perforated anti-slip rubber launch mat with crisp cream perimeter frame under the twin launch decks (flush, clear of aisle x>=29.35)
 {
  const mx0=26.62,mx1=29.08,mz0=43.76,mz1=45.62,yM=.084,bw=.055
  face([[mx0-bw,yM,mz0-bw],[mx1+bw,yM,mz0-bw],[mx1+bw,yM,mz1+bw],[mx0-bw,yM,mz1+bw]],'#f5e6c4')
  {
   const y=yM+.0015,u1=(mx1-mx0)/.62,v1=(mz1-mz0)/.62
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute([
    mx0,y,-mz0, mx1,y,-mz0, mx1,y,-mz1, mx0,y,-mz1
   ],3))
   geo.setAttribute('uv',new T.Float32BufferAttribute([
    0,0, u1,0, u1,v1, 0,v1
   ],2))
   geo.setIndex([0,1,2, 0,2,3])
   geo.computeVertexNormals()
   const loader=new T.TextureLoader(),redraw=requestRedraw
   const map=loader.load(skywayRubberBase,redraw)
   map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
   const normalMap=loader.load(skywayRubberNormal,redraw)
   normalMap.colorSpace=T.NoColorSpace;normalMap.wrapS=normalMap.wrapT=T.RepeatWrapping;normalMap.anisotropy=4
   const mat=new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(.7,.7),roughness:.86,metalness:0})
   const rubberMat=new T.Mesh(geo,mat)
   rubberMat.name='Skyway • launch rubber mat'
   ctx.groups.skyway0.add(rubberMat)
  }
  // Soft cyan louver-light bounce pools on the front of the launch mat + subtle pale pit-box corner ticks ahead of mat
  for(const lx of [27.275,28.425]){
   // Fade each reflection into the rubber at the edge of the vent throw.
   for(let k=0;k<10;k++){
    const u=(k-5)*.063,l=1-Math.abs((k-4.5)/5)
    face([[lx+u,.0878,43.77],[lx+u+.063,.0878,43.77],[lx+u+.063,.0878,44.01],[lx+u,.0878,44.01]],
         '#1a152a','#1a152a',p.tint('#26adcc',l),p.tint('#26adcc',l))
   }
  }
  for(const [tx,tz,tw,td] of [[26.62,43.58,.24,.032],[28.84,43.58,.24,.032],[29.34,43.82,.032,.26]]){
   face([[tx,yM,tz],[tx+tw,yM,tz],[tx+tw,yM,tz+td],[tx,yM,tz+td]],'#d9f858')
  }
 }
 const front=(x,y,z,r,c,shade=.42)=>rod([x,y,z],[x,y,z-.019],r,c,r*.93,c,10,true,shade)
 const check=(x,y,z,size)=>{for(let i=0;i<4;i++)for(let j=0;j<2;j++){
  const a=x+(i-2)*size,b=y+j*size
  face([[a,b,z],[a+size,b,z],[a+size,b+size,z],[a,b+size,z]],(i+j)%2?C.ink:C.cream)
 }}
 // Each launcher stands on its own four rubber-booted shoes with chunky beveled indigo/steel/orange console housing.
 for(const [x,y,s] of [[27.275,.6,-1],[28.425,.85,1]]){
  const h=y-.08
  for(const u of [-.45,.45])for(const z of [44.026,45.383]){
   oval(x+u,.089,z,.145,.142,'#100b1e')
   rod([x+u,.089,z],[x+u,.188,z],.118,C.ink,.092,'#4c364e',8)
   rod([x+u,.182,z],[x+u,h,z],.078,'#512354',.094,'#824676',8)
   rod([x+u,.178,z],[x+u,.202,z],.093,'#e08955',.082,C.cream,8)
  }
  plate(x,(h+.2)/2,44.74,.895,h-.176,1.42,'#472556',.044)
  plate(x,h-.064,44.674,1.135,.209,1.55,'#65285f',.048,.02)
  plate(x,y-.048,44.688,1.154,.094,1.6,'#ff6814',.029,.014)
  box(x,y+.002,44.735,1.053,.006,1.523,'#35203e')
  // Finned radiator cassette between the boots, tucked below the enamel nameplate.
  const lo=s<0,base=lo?.193:.197,step=lo?.046:.067,count=lo?3:4
  const v=base+step*(count-1)/2,w=step*count
  plate(x,v,43.983,.677,w+.064,.156,'#512749',.038,.016)
  plate(x,v,43.901,.599,w+.038,.032,'#9d6671',.034,.011)
  plate(x,v,43.882,.575,w+.018,.024,'#100e25',.032,.008)
  for(let i=0;i<count;i++){
   const Y=base+i*step
   rod([x-.211,Y,43.866],[x+.211,Y,43.866],.014,'#00bacd',.014,'#99ffff',6,true,0)
   face([[x-.234,Y+.015,43.856],[x+.234,Y+.015,43.856],[x+.212,Y+.026,43.871],[x-.212,Y+.026,43.871]],
        '#4ec7e8','#6fd6ff','#383853','#26243a')
  }
  for(const side of [-1,1]){
   const col=x+side*.454
   // Sloping kick braces and a continuous bronze return into the shoulder.
   rod([col,.194,43.963],[col-side*.048,h-.08,43.952],.051,'#311631',.066,'#ab5575',6)
   rod([col+side*.047,.204,43.925],[col+side*.009,h-.083,43.906],.012,'#e84b27',.013,'#ffbe4c',5)
   plate(col,h-.128,43.91,.191,.186,.123,'#ac3d32',.033,.015)
  }
  // Sculpted glowing round fascia tail-light housing with blazing core
  const X=x+s*.47
  front(X,h-.134,43.85,.097,C.ink,.4)
  front(X,h-.134,43.837,.088,C.silver,.25)
  front(X,h-.134,43.822,.078,'#ff5814',0)
  front(X,h-.134,43.806,.056,'#ff1a1a',0)
  front(X,h-.134,43.79,.034,'#fff058',0)
  check(X,h-.037,43.844,.044)
  // Crisp illuminated LOW LANE / HIGH LANE front enamel plates (marks preserved unobstructed)
  const lx=x-s*.068
  plate(lx,y-.157,43.876,.867,.212,.052,'#27142f',.021,.007)
  box(lx,y-.056,43.856,.82,.011,.014,s<0?C.cyanH:C.amber,0,0,0,true)
  box(lx,y-.258,43.856,.82,.011,.014,C.amber,0,0,0,true)
  sign(s<0?'LOW LANE':'HIGH LANE',lx,y-.157,43.848,.806,.193,'#28172f',0,'#ffecb0')
  for(const u of [-.412,.412])for(const t of [-.076,.076])front(lx+u,y-.157+t,43.85,.012,C.silver,.2)
  for(const dx of [-.34,.34]){
   box(x+dx,.237,43.991,.069,.071,.027,C.steel)
   box(x+dx,.254,43.975,.035,.024,.017,C.cream)
  }
  // Milk-white wheel-arch pinstripe & bright orange deck edge trim
  for(const side of [-1,1]){
   box(x+side*.573,y-.077,44.739,.012,.024,1.422,C.cream)
   box(x+side*.562,y+.004,44.735,.022,.012,1.52,C.amber,0,0,0,true)
  }
  // Big tactile aqua / rose jewel launch buttons with luminous base halo and white launch arrow
  const Xb=x+.417,z=44.035,button=s<0?'#00f0ff':'#ff2d96',halo=s<0?'#9efffe':'#ff9cd4'
  // Faceted raised palm rest with concentric polished bezel and scalloped grip.
  oval(Xb,y+.007,z,.15,.14,'#10091f',14)
  rod([Xb,y+.01,z],[Xb,y+.046,z],.145,'#351530',.131,C.silver,14)
  for(let j=0;j<7;j++){
   const a=PI*(j+.2)/7
   rod([Xb+.13*cos(a),y+.043,z+.13*sin(a)],[Xb+.149*cos(a),y+.015,z+.149*sin(a)],.009,halo,.012,button,5)
  }
  rod([Xb,y,z],[Xb,y+.042,z],.138,C.ink,.124,'#584257',12)
  rod([Xb,y+.038,z],[Xb,y+.048,z],.124,halo,.118,button,12,false,0)
  rod([Xb,y+.042,z],[Xb,y+.10,z],.112,button,.091,button,12,true,0)
  const arrow=(u,v)=>[Xb+u,y+.103,z+v]
  face([arrow(-.066,.006),arrow(0,.074),arrow(.066,.006)],C.white)
  box(Xb,y+.103,z-.02,.048,.005,.069,C.white,0,0,0,true)
  // Covered spring-loaded starter slider channel + orange-gold T-bar handle
  const xp=x-.462
  box(xp,y+.034,44.243,.106,.062,.636,C.ink)
  box(xp,y+.066,44.243,.052,.008,.568,C.yellow,0,0,0,true)
  for(let k=0;k<4;k++)box(xp,y+.068,44.04+k*.14,.082,.006,.014,C.amber,0,0,0,true)
  rod([xp,y+.05,44.066],[xp,y+.144,43.997],.024,C.silver,.022,C.white,8,true,.3)
  rod([xp-.052,y+.144,43.997],[xp+.052,y+.144,43.997],.038,C.orange,.038,C.amber,8,true,.2)
 }
 // Both front and reverse LAP 13 timing faces have a chunky beveled gantry hood, checkered trim, and side race-light LEDs.
 const x=27.88,z=44.45
 rod([x,.85,z],[x,1.346,z],.042,'#413455',.03,C.silver)
 rod([x,.85,z],[x,.91,z],.068,C.ink,.058,C.steel,8)
 for(const s of [-1,1]){
  rod([x,1.303,z],[x+s*.245,1.517,z],.025,C.steel,.022,C.white)
  // Forked mast stays inside the gap between chutes. Both arms terminate in the clock case.
  rod([x,1.117,z],[x+s*.387,1.513,z],.042,'#572445',.054,'#fd7427',8)
  rod([x,1.117,z-.042],[x+s*.387,1.513,z-.042],.012,'#ff6e3d',.014,C.cream,6)
  plate(x+s*.49,1.712,z+.034,.19,.362,.202,'#692338',.034,.013)
  for(let j=0;j<5;j++)plate(x+s*.551,1.587+j*.061,z,.096,.039,.174,'#bc8690',.011,.007)
 }
 plate(x,1.714,z,1.084,.462,.146,'#ff8113',.052,.019)
 for(const s of [-1,1]){
  const Z=z+s*.082
  box(x,1.714,Z,.96,.372,.03,C.ink)
  sign('LAP 13',x,1.714,Z+s*.017,.948,.365,'#0c1118',s<0?0:PI,'#ceff22')
  for(const u of [-.486,.486])for(const t of [-.182,.182])front(x+u,1.714+t,Z,.018,C.steel,.25)
  // Crisp checkered racing trim tabs flanking the outer vertical rim of the LAP 13 bezel (clear of text)
  for(const side of [-1,1])for(let j=0;j<4;j++){
   const y0=1.57+j*.072,x0=x+side*.516
   face([[x0-.018,y0,Z+s*.014],[x0+.018,y0,Z+s*.014],[x0+.018,y0+.068,Z+s*.014],[x0-.018,y0+.068,Z+s*.014]],(j+(side>0?1:0))%2?C.ink:C.cream)
  }
 }
 box(x,1.95,z,.86,.018,.15,C.amber,0,0,0,true)
 // Twin glowing top gantry beacon pips
 for(const s of [-1,1]){
  box(x+s*.38,1.982,z,.075,.046,.08,C.ink)
  box(x+s*.38,1.986,z-.042,.048,.024,.014,s<0?C.cyanH:C.orangeH,0,0,0,true)
 }
 // Compact 4-LED race-status light pod on east shoulder of LAP 13 (cleanly above high-lane start tree)
 {
  const px=28.65,py=1.718,pz=44.45
  rod([28.41,py,pz],[px-.11,py,pz],.018,C.silver,.018,C.steel)
  plate(px,py,pz,.39,.154,.134,C.ink,.025,.012)
  box(px,py+.08,pz,.39,.018,.144,C.orangeH,0,0,0,true)
  for(const [k,col] of ['#ff2b2b','#ffb81c','#5cff2b','#22f0ff'].entries()){
   const lx=px+(k-1.5)*.088
   front(lx,py,pz-.068,.039,C.steel)
   front(lx,py,pz-.086,.032,col,0)
   front(lx,py,pz+.084,.032,col,0)
  }
 }
}
// Enthusiastic turquoise checkered-flag steward alien (placed in people0 so the People toggle hides/shows cleanly).
// Both feet land on the raised room pad; right hand grips the low-lane launch paddle, left hand waves the flag high.
export function marshal({rod,orb,oval,face,around}){
 const navy='#392456',dark='#19132c',cream='#ffddad',aqua='#11d4c8',gold='#ffa115',red='#ff5517'
 for(const s of [-1,1]){
  const x=26.39+s*.137,z=43.84+s*.164
  oval(x+.03,.085,z-.025,.186,.158,'#2d203f')
  oval(x+.018,.086,z-.033,.139,.13,'#18142d')
  const knee=[x+.07,.44,z-.055]
  rod([26.38+s*.073,.607,43.847],knee,.098,navy,.072,'#603777')
  rod(knee,[x,.218,z],.075,navy,.06,dark)
  orb(x+.103,.428,z-.095,.076,.088,.062,red,gold)
  rod([x,.227,z],[x+.02,.312,z],.091,'#523348',.103,'#967072')
  orb(x+.032,.183,z-.037,.142,.099,.12,red,cream)
  rod([x+.04,.086,z-.036],[x+.04,.136,z-.036],.146,dark,.148,'#433149',9)
  rod([x+.04,.134,z-.036],[x+.04,.148,z-.036],.148,C.cream,.142,gold,9,false,.2)
 }
 // Dynamic forward-leaning torso in high-vis cream, orange, and indigo racer mechanic vest
 const waist=[26.365,.63,43.846],neck=[26.485,.952,43.861]
 rod(waist,neck,.148,'#d98d6d',.174,'#fff2c8',9)
 // High-vis orange racing vest trim & shoulder epaulettes
 for(const s of [-1,1]){
  rod([26.425+s*.075,.67,43.725],[26.50+s*.095,.93,43.745],.024,red,.022,gold,6,true,.15)
  orb(26.465+s*.128,.915,43.82+s*.04,.055,.032,.065,red,gold,6)
  // Folded cream-and-indigo collar lapels
  face([[26.475,.955,43.725],[26.475+s*.075,.965,43.74],[26.475+s*.055,.895,43.70]],navy,'#64438f',cream)
 }
 rod([26.354,.577,43.845],[26.386,.666,43.845],.158,'#a62516',.163,red,10)
 rod([26.426,.678,43.716],[26.536,.936,43.717],.032,navy)
 orb(26.427,.621,43.692,.05,.038,.022,gold,cream,8,0)                  // bright brass belt buckle
 // Hip-mounted tire-pressure dial gauge (white face, dark rim, red needle) + spare orange canister
 rod([26.315,.579,43.715],[26.315,.579,43.641],.078,dark,.081,navy,10)
 rod([26.315,.579,43.64],[26.315,.579,43.628],.06,C.white,.058,cream,10,true,0)
 rod([26.315,.579,43.622],[26.345,.624,43.622],.008,C.red,.006,C.red,5,true,0)
 rod([26.252,.595,43.79],[26.252,.595,43.72],.052,red,.048,gold,8)
 for(const s of [-1,1])face([[26.498,.84,43.69],[26.498+s*.058,.888,43.69],[26.498+s*.014,.876,43.69]],C.silver,C.white,C.cream)
 // Checkered sleeve bands, gauntlets, and gripping 3-fingered gloves
 const near=[26.813,.748,43.998],far=[26.105,1.025,43.639]
 for(const [a,b,h] of [[[26.55,.877,43.897],[26.658,.786,43.94],near],[[26.372,.877,43.742],[26.191,.918,43.655],far]]){
  rod(a,b,.09,'#ffbb85',.083,cream)
  const to=t=>v3(...a).lerp(v3(...b),t).toArray()
  const ring=t=>around(10,u=>v3(...to(t)).addScaledVector(norm(v3(...b).sub(v3(...a)).cross(UP)),.092*sin(u)).addScaledVector(UP,.094*cos(u)).toArray())
  for(let j=0;j<2;j++){
   const m=ring(.49+.22*j),l=ring(.71+.22*j)
   m.forEach((v,i)=>face([v,m[(i+1)%10],l[(i+1)%10],l[i]],(i+j)%2?cream:dark))
  }
  rod(b,h,.074,navy,.046,'#69448c')
  orb(...h,.067,.076,.061,'#db9776',C.cream)
  for(let j=-1;j<=1;j++)orb(h[0]+(h===near?j*.033:0),h[1]+(h===far?j*.031:0),h[2]-.043,.031,.026,.026,'#ffbc94',C.white,6)
 }
 // Crisp faceted black-and-white checkered starting flag held high and clear of LOW LANE & LAP 13
 const flag=(i,j)=>[26.149-.034*j-.092*i,.921+.112*j+.042*i,43.631+.034*sin(i*1.42+.5*j)-.033*i]
 rod(flag(0,0),flag(0,5.35),.015,navy,.011,gold,7)
 orb(...flag(0,5.42),.024,.024,.024,gold,'#fff3a0',6,0)
 for(let j=1;j<5;j++)for(let i=0;i<5;i++)
  face([flag(i,j),flag(i+1,j),flag(i+1,j+1),flag(i,j+1)],(i+j)%2?'#141022':'#fff7dc',(i+j)%2?'#2c1d38':'#ffffff')
 // Tilted turquoise alien head with swept ear-fins, 3 glossy eyes, sporty checkered helmet, goggles, and glowing antenna
 const pt=(u,v,w)=>[26.496+.87*u+.493*w,1.145+v-.095*u,43.828+.493*u-.87*w]
 for(const s of [-1,1])for(let i=0;i<2;i++){
  const a=pt(s*.113,.01+i*.069,-.043),b=pt(s*(.278+i*.042),.032+i*.102,-.145),c=pt(s*(.368+i*.028),.058+i*.142,-.182)
  rod(a,b,.096,'#027a97',.048,aqua,6)
  rod(b,c,.048,'#c8f81c',.003,'#faff94',6,true,0)
 }
 orb(...pt(0,0,0),.226,.202,.197,'#0cc4c0','#7effdb',12)
 for(let i=-1;i<=1;i++){
  const u=i*.108,v=.02-.025*i*i,w=.192-.026*i*i
  orb(...pt(u,v,w),.036,.066,.036,'#141026','#322042')
  orb(...pt(u-.005,v+.024,w+.034),.012,.017,.012,C.white,C.white,6,0)
  if(i)orb(...pt(i*.164,-.049,.132),.039,.015,.02,'#ff7d42',C.yellow,6,0)
 }
 face([pt(-.078,-.065,.191),pt(.061,-.074,.193),pt(.024,-.13,.165),pt(-.036,-.125,.165)],'#271525')
 face([pt(-.053,-.109,.179),pt(.018,-.103,.182),pt(.023,-.13,.172),pt(-.035,-.125,.172)],'#ff4974')
 // Sporty orange-and-indigo racing helmet with checkered cap band and glossy cyan-amber racing goggles
 rod(pt(0,.126,0),pt(0,.198,0),.198,navy,.164,'#ff8735',10)
 orb(...pt(0,.198,0),.166,.056,.162,red,gold,10)
 {
  const bandRing=(v,r)=>around(12,t=>pt(r*cos(t),v,r*sin(t)))
  const lo=bandRing(.136,.202),hi=bandRing(.176,.188)
  lo.forEach((p0,i)=>{
   const j=(i+1)%12
   face([p0,lo[j],hi[j],hi[i]],i%2?'#181224':'#fff4d2')
  })
 }
 // Twin sporty aviator racing goggles resting on the helmet brow
 for(const s of [-1,1]){
  const gx=s*.078,gy=.178,gz=.176
  rod(pt(gx,gy,gz-.014),pt(gx,gy,gz+.018),.048,navy,.044,C.steel,8)
  rod(pt(gx,gy,gz+.015),pt(gx,gy,gz+.024),.036,'#1aefff',.032,'#c8ffff',8,true,0)
 }
 rod(pt(-.036,.178,.182),pt(.036,.178,.182),.011,C.silver,.011,C.white,5)
 orb(...pt(0,.182,.122),.222,.032,.152,red,'#ffba21')
 const ant=[[0,.185,0],[-.038,.275,-.009],[-.094,.335,-.018],[-.174,.345,-.016],[-.226,.325,-.015]]
 ant.slice(1).forEach((b,i)=>rod(pt(...ant[i]),pt(...b),.012,i%2?gold:C.cream,.01,C.cream,5))
 orb(...pt(...ant.at(-1)),.042,.042,.042,'#ff6614','#fff46e',8,0)
}
// Split meteor with glowing amber honeycomb bore + blazing sculpted neon-orange/magenta launching speeder & comet-streak arc.
export function meteor({around,rod,face,band,glowRibbon}){
 const x=27.31,y=3.052,z=45.382
 const shape=(i,r,d)=>[x+r*cos(i*PI/8),y+r*sin(i*PI/8),z+d]
 const bore=(r,d)=>around(16,(_,i)=>shape(i,r,d))
 face(bore(.361,0),'#ff9818','#ffe848')
 let rock
 for(const s of [-1,1]){
  const outer=around(16,(t,i)=>shape(i,.59+.07*sin(i*7.4),s*(.208+.067*cos(t*4))))
  const lip=bore(.376,s*.273)
  band(outer,lip,'#62306f','#ff8436',.55)
  band(lip,bore(.36,s*.225),'#ffd026','#fff8a6')
  band(bore(.36,s*.225),bore(.36,0),'#ff9f14','#ff6111',.18)
  band(bore(.361,s*.032),bore(.352,0),'#ffdf44','#fffbb8')
  if(rock)band(outer,rock,'#8645bf','#3e2162',.36)
  rock=outer
  for(let i=0;i<16;i++){
   const r=(u,v)=>shape(i+u,.352,s*v)
   for(const [a,b,c,d] of [[0,0,0,.088],[0,.088,.5,.156],[.5,.156,1,.088]])
    rod(r(a,b),r(c,d),.005,'#ffe066',.005,'#fff89a',3,false,0)
  }
 }
 for(const [u,v,r] of [[-.89,-.04,.122],[-.722,.274,.056],[.55,.434,.05],[1.52,-.12,.081],[-.76,-.326,.078],[-.48,.48,.048]]){
  ctx.put('stone',x+u,y+v,z-.04,r*1.4,r,r,'#9547ac',0,.6,.4)
 }
 const shelf=[[-.65,-.23,-.34,.1],[-.272,-.38,-.556,.27],[.28,-.357,-.645,.36],[.72,-.258,-.514,.324],[1.237,-.14,-.392,.232],[1.62,-.043,-.16,.093]]
 const rings=shelf.map(([u,h,l,r])=>around(8,t=>[x+u,y+(h+l)/2+(h-l)*.5*cos(t),z-.13+r*sin(t)]))
 for(let i=1;i<rings.length;i++){
  const a=rings[i-1],b=rings[i]
  for(let j=0;j<8;j++){
   const k=(j+1)%8
   face([a[j],b[j],a[k]],['#ffa74d','#9e4880','#56306d','#ff7033','#de4121','#4e215f','#934190','#ff9360'][j],'#612967','#421d58')
   face([b[j],a[k],b[k]],j===4?'#ff9329':'#381945',j===7?'#ee8175':'#8e4193','#603070')
  }
 }
 face(rings[0],'#53255e');face(rings.at(-1),'#773082')
 for(const u of [-.35,1.14])rod([x+u,y+(u>0?-.162:.33),z],[x+u,CEIL,z],.011,C.steel)
 // Blazing sculpted neon-orange/magenta/electric-cyan launching speeder bursting out of the bore (double-sided)
 const p=(u,v,d)=>[x+u,y+v,z-.595+d]
 const hull=[[-.134,-.171],[.38,.234],[.41,.17],[.775,.334],[1.166,.436],[.82,.135],[1.31,.226],[.742,-.058],[.659,-.042],[.48,-.184],[.009,-.285]]
 for(const s of [-1,1]){
  const pt=(u,v,r=0)=>p(u,v,s*(.098+r))
  hull.forEach(([a,b],i)=>{
   const [c,d]=hull[(i+1)%hull.length]
   const blue=i>=3&&i<=7
   const fire=i<=2||i>=9
   face([pt(a,b),pt(c,d),pt(.49,.039,.068)],
    blue?'#9b18ff':fire?'#ff4818':'#ff1498',
    blue?'#14f4ff':fire?'#ff9e24':'#ff79c4',
    blue?'#3517c9':fire?'#ff1e88':'#c70868')
   if(s<0)face([pt(a,b),pt(c,d),p(c,d,.098),p(a,b,.098)],'#571c97','#3d116f')
  })
  const mark=(a,c,d=c,h=.074)=>face(a.map(([u,v])=>pt(u,v,h)),c,d)
  mark([[.039,-.066],[.373,.206],[.321,.108],[.712,.167],[.508,.016],[.198,-.031]],'#3b0f42')
  mark([[.194,.022],[.327,.128],[.298,.074],[.604,.117],[.472,.053],[.269,.021]],'#ffff4a','#ff9819',.079)
  mark([[-.076,-.166],[.642,-.028],[.475,-.16],[.01,-.267]],'#22102d')
  for(let j=0;j<5;j++){
   const a=.012+.107*j,b=-.163+.021*j
   mark([[a,b],[a+.095,b+.018],[a+.033,b-.076]],'#9cf2ff',C.white,.08)
  }
  // Glowing golden speed-dart nose shooting ahead toward the overhead circuit
  mark([[1.278,.35],[1.66,.51],[1.44,.24],[1.445,.365]],'#ffaa00','#fff9a0',.055)
  mark([[.79,.272],[1.445,.355],[1.415,.375]],'#ff4b20','#ffee44',.058)
 }
 // Glowing curved neon-orange -> blazing gold -> hot-magenta comet-streak arc rocketing from meteor bore up toward overhead circuit
 const arcPts=Array.from({length:10},(_,i)=>{
  const t=i/9
  return [x-.12+t*1.76,y-.06+t*.56+.11*sin(t*PI),z-.16-t*.44]
 })
 glowRibbon(arcPts,.13,.014,'#ff4018','#fff67a',v3(0,0,1))
 glowRibbon(arcPts.map(([ax,ay,az],i)=>[ax,ay-.045*(1-i/9),az-.025]),.095,.01,'#ff1e9c','#ffaa1c',UP)
 for(let i=0;i<arcPts.length-1;i++){
  const r0=.036*(1-i/arcPts.length)+.006,r1=.036*(1-(i+1)/arcPts.length)+.006
  rod(arcPts[i],arcPts[i+1],r0,'#ff8c1a',r1,'#fff6a0',5,false,0)
 }
 // Secondary electric-cyan swept plasma spark streaks trailing off the speeder's upper wing tips
 const wingPts=[[x+.42,y+.17,z-.58],[x+.86,y+.31,z-.59],[x+1.34,y+.41,z-.60]]
 glowRibbon(wingPts,.052,.008,'#18f0ff','#d6ffff',v3(0,0,1))
 for(let j=0;j<8;j++)ctx.box(26.57+j*1.18,4.362,46,.114,.075,11.25,'#312044')
}
