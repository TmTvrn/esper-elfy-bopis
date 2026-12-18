// Deep Glow, scene 002. The shallow case of polished stones continues
// the crystal wall up to the approach to the rear crew door.
import { featureKit } from './feature-kit.js'

const ink='#161833',night='#26143e',plum='#422767',indigo='#59349c'
const violet='#9554d9',lilac='#ccacff',aqua='#60f3ea',lemon='#e4fc7d',snow='#fff4fb'
const {PI,sin,cos}=Math

export function mineralCase(ctx){
  const width=2.84,depth=1.02
  const k=featureKit(ctx,{name:'Deep Glow • Mineral Case',dept:16,level:0,
    x:-29.83,z:37.29,ry:PI/2,width})
  const {put,box,ball,label,logo,figure,art}=k
  k.foot(0,depth/2,width,depth,4.067)
  const gem=(x,y,z,w,h,d,c,a=0)=>put('gem',x,y,z,w,h,d,c,0,0,a)
  const oval=(x,y,z,w,h,d,c)=>put('bead',x,y,z,w,h,d,c)
  const glint=(x,y,z,w,h,d,c)=>put('bulb',x,y,z,w,h,d,c)
  function ledge(y,h,d){
    box(0,y-h/2,d/2+.01,2.824,h,d-.02,ink)
    box(0,y-.021,d+.01,2.824,.036,.023,violet)
    box(0,y-h+.016,d+.01,2.824,.024,.021,plum)
  }

  // Sealed grow kits below four open scoops. Each bin carries a small
  // creature with the same colour as the loose stones in front of it.
  box(0,.834,.078,2.792,1.664,.104,night)
  ledge(.158,.158,.987)
  ledge(.753,.083,.987)
  for(let i=-2;i<=2;i++){
    const x=i*.546,z=.955-.047*Math.abs(i%2)
    box(x,.411,z-.174,.527,.505,.346,ink)
    art('002-01',x,.411,z,0,.514,.489)
    box(x,.087,1.008,.134,.045,.012,snow)
  }
  const finds=[
    ['JADE','gazestone','#1a9678','#8bf2b5',-.4],
    ['LAVA ROCK','quakebelly','#ba4225','#ff9247',.12],
    ['CALCITE','corona','#e28a17','#ffdb56',-.11],
    ['SLATE','sulkstone','#6267b8',lilac,.07]
  ]
  for(const [i,[name,model,dark,light,yaw]] of finds.entries()){
    const x=(i-1.5)*.689
    box(x,.997,.179,.673,.481,.067,dark)
    box(x,.796,.494,.665,.086,.556,ink)
    put('rod',x,.861,.476,.471,.049,.459,light)
    figure(model,x,.886,.482,.417,yaw)
    for(let j=0;j<9;j++){
      const u=x+(j%3-1)*.188+.032*sin(j*11+i),z=.904-.078*Math.floor(j/3)
      const r=.144+.044*cos(j*7+i)
      if((i+j)%3)gem(u,.865,z,r,.212,r,j%2?dark:light,.62*sin(3*j))
      else oval(u,.872,z,r,.124,r,light)
      if(j%3===1)ball(u-.013,.921,z+.012,.029,snow)
    }
    box(x,.807,.965,.681,.103,.049,dark)
    label(name,x,.814,.999,0,.536,.093,ink,light)
  }
  for(let i=-2;i<=2;i++)box(i*.689,.861,.596,.032,.216,.755,plum)
  ledge(1.501,.173,.879)
  label('PICK  YOUR  OWN',0,1.414,.911,0,1.876,.128,ink,lemon)
  for(const s of [-1,1])for(let j=0;j<3;j++)
    gem(s*(1.054+j*.119),1.417,.919,.092,.108,.072,j===1?aqua:lilac)

  // The cut face has three nested mineral bands. Trace each along the
  // same lopsided outline so the turquoise seam follows the purple rock.
  const cy=2.426,n=34
  function rim(i,r){
    const a=i*2*PI/n
    const t=r*(1+.032*sin(a*5)+.027*cos(a*3))
    return [1.113*t*cos(a)+.055*sin(a),cy+1.178*t*sin(a)]
  }
  oval(0,cy,.115,2.533,2.641,.195,night)
  oval(0,cy,.157,2.057,2.255,.171,ink)
  for(let i=0;i<n;i++){
    const a=i*2*PI/n
    const [x,y]=rim(i,1)
    if(y<1.438)continue
    gem(x,y,.249,.361,.469,.392,i%2?plum:indigo,a+.261)
    for(const [r,z,t,c] of [[.944,.351,.148,violet],[.871,.385,.072,lilac],[.813,.372,.032,aqua]]){
      const [u,h]=rim(i,r),[v,g]=rim(i+1,r)
      box((u+v)/2,(h+g)/2,z,Math.hypot(u-v,h-g)+.037,t,.082,c,0,0,Math.atan2(g-h,v-u))
    }
    const [u,h]=rim(i,.754)
    gem(u,h,.373,.157,.183+.125*Math.abs(sin(i*7)),.158,
      [indigo,violet,lilac][i%3],a-PI/2+.171*cos(i))
    if(i%3===0)ball(u,h,.461,.041,i%2?aqua:snow)
  }

  // Vug mirrors the geode above the sorting counter. Two narrow side
  // shelves hold Kol with his headlamp and Lumen Dabb with a light jar.
  function stand(x,y,w,d,model,size,yaw){
    // Stop the dark drum inside the wider band. Its cap used to
    // coincide with the aqua top, flickering under the three figures.
    const z=.712,base=1.501,top=y-.044
    put('rod',x,(top+base)/2,z,w,top-base,d,plum)
    put('rod',x,y-.038,z,w+.014,.04,d+.011,indigo)
    put('rod',x,y-.009,z,w,.018,d,aqua)
    figure(model,x,y,z,size,yaw)
  }
  stand(-.765,1.573,.623,.507,'deepvein_kol',.604,-.185)
  stand(.748,1.626,.568,.486,'lumen_dabb',.67,-.17)
  stand(-.036,1.808,.866,.568,'vug',1.211,.13)
  label('VUG',-.036,1.673,1.006,0,.354,.131,plum,snow)
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const x=s*(1.136+i*.078),h=.22+i*.117,a=-s*(.057+i*.051)
      put('rod',x,1.501+h*.33,.698,.117,h*.67,.106,i%2?violet:indigo,0,0,a)
      put('spire',x-.49*h*sin(a),1.501+.83*h,.698,.117,h*.353,.106,i%2?aqua:lilac,0,0,a)
    }
    const x=s*.553,y=s<0?2.691:2.448
    glint(x,y,.659,.019,.185,.021,snow)
    glint(x,y,.659,.115,.018,.022,aqua)
    ball(x,y,.666,.049,snow)
  }
  logo('geode',0,3.638,.822,2.253,.739)
}
