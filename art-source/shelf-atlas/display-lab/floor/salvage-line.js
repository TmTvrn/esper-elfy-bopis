// A single violet-cornered part makes the full circuit. The gantry picks
// it up by its two orange tabs, the leaves fold, the fork unloads onto
// the return truck and the hinged skip tips it back into the dig tray.
import {BoxGeometry,CylinderGeometry,Group,Mesh,MeshBasicMaterial,
  MeshPhongMaterial,TorusGeometry,SphereGeometry} from 'three'
import {bake,part,strut} from './wonder.js'
import {salvageSite} from './salvage.js'

const {PI}=Math
const ink=0x19152d,steel=0x65788b,chrome=0xcadddf,white=0xfff9dc,cyan=0x48eaf5
const amber=0xffad12,lemon=0xffe34f,orange=0xff6529,lime=0xb2ee22,green=0x457620
const violet=0x8830e8,shadow=0x392165,clay=0xc65c2a,sand=0xfda44e
const tile=new BoxGeometry(),wheel=new CylinderGeometry(1,1,1,16).rotateX(PI/2)
const cap=new CylinderGeometry(1,1,1,14),globe=new SphereGeometry(1,10,6)
const hoop=new TorusGeometry(1,.252,5,6)
const box=(g,c,...p)=>part(g,tile,c,...p)
const disc=(g,c,u,y,v,r,d)=>part(g,wheel,c,u,y,v,r,r,d)
const hub=(g,c,u,y,v,r,h)=>part(g,cap,c,u,y,v,r,h,r)
const stud=(g,c,...p)=>part(g,globe,c,...p)
const D=-.772, P=.023, F=.555, front=.231, rear=-.216
const level=.108, base=.95

function wheels(g,xs,r,d,c){
  for(const u of xs)for(const k of [-1,1]){
    disc(g,ink,u,r,d*k,r,.052)
    for(const [t,size,h] of [[c,.62,.029],[steel,.42,.037],[chrome,.21,.043]])
      disc(g,t,u,r,(d+h)*k,r*size,.012)
  }
}

function yard(g){
  // Beside the access lip, the marks in the dig tray are molded treads.
  box(g,clay,-.821,.029,front,.867,.058,.453)
  box(g,sand,-.821,.067,front,.838,.023,.429)
  for(const k of [-1,1]){
    for(let i=0;i<13;i++)
      box(g,clay,-1.183+i*.06,.079,front+k*.168,.026,.004,.064).rotation.y=.291*k
    box(g,amber,-.821,.075,front+k*.217,.858,.038,.019)
  }
  for(let k=-1;k<=1;k++)box(g,steel,D+k*.094,.093,front,.067,.03,.212)
  box(g,orange,-1.206,.34,.071,.014,.488,.014)
  box(g,lemon,-1.14,.529,.071,.144,.079,.015)
  for(let j=0;j<3;j++)box(g,ink,-1.186+j*.043,.529,.082,.024,.076,.011).rotation.z=-.3

  // Crystal guide panels leave the fork slots and the right edge open.
  box(g,steel,P,.031,front,.414,.062,.417)
  box(g,amber,P,.065,front,.403,.017,.415)
  for(const x of [-.161,.161])for(const z of [-.185,.185]){
    hub(g,steel,P+x,.236,front+z,.017,.327)
    hub(g,amber,P+x,.397,front+z,.029,.046)
    hub(g,cyan,P+x,.427,front+z,.015,.013)
  }
  for(const k of [-1,0,1])box(g,amber,P,.091,front+k*.093,.298,.034,.046)
  for(const k of [-1,1]){
    box(g,chrome,P,.386,front+k*.186,.316,.017,.013)
    box(g,chrome,P,.108,front+k*.186,.316,.015,.013)
  }
  // A pair of graphite rails guides the return truck.
  for(const s of [-1,1]){
    box(g,ink,-.076,.005,rear+s*.142,2.322,.01,.079)
    box(g,chrome,-.076,.009,rear+s*.176,2.326,.009,.01)
  }
  for(let i=0;i<17;i++)
    box(g,amber,.302+i*.06,.003,.407,.022,.006,.103).rotation.y=-.58
  // The right lane uses a stop with three amber height indicators.
  box(g,ink,1.246,.157,.071,.063,.314,.069)
  for(let i=0;i<3;i++)stud(g,lemon,1.246,.273-.087*i,.11,.022)
}

function skipTruck(g){
  wheels(g,[-.326,-.083,.123],.076,.14,chrome)
  box(g,ink,-.1,.102,0,.662,.086,.245)
  box(g,white,-.316,.196,0,.214,.157,.275)
  box(g,white,-.431,.17,0,.057,.104,.238)
  box(g,ink,-.293,.327,0,.16,.124,.254)
  box(g,cyan,-.308,.334,0,.145,.084,.258)
  box(g,white,-.293,.4,0,.187,.033,.282)
  for(let i=-1;i<=1;i++)stud(g,amber,-.343,.431,.086*i,.032,.024,.022)
  for(const k of [-1,1]){
    box(g,amber,-.45,.179,k*.089,.022,.041,.05)
    box(g,steel,-.304,.241,k*.142,.049,.012,.014)
  }
  for(const u of [-.12,.12])box(g,amber,u,.185,0,.038,.092,.241)
}

function skip(g){
  // Two channels in the right sill let the lowered forks back out.
  box(g,green,0,-.048,-.142,.351,.022,.308)
  for(const k of [-1,0,1])box(g,lime,0,-.019,-.143+k*.094,.329,.038,.041)
  box(g,lime,0,.017,-.276,.361,.079,.035)
  box(g,lime,-.164,.082,-.144,.034,.178,.314)
  for(const k of [-1,1])box(g,lime,.164,.082,-.144+k*.121,.034,.178,.048)
  for(const k of [-1,1]){
    disc(g,shadow,.162*k,-.018,.016,.031,.021)
    disc(g,cyan,.162*k,-.018,.031,.013,.014)
  }
  for(let i=0;i<4;i++)box(g,green,-.179,.077,-.036-i*.072,.016,.131,.02)
}

function lifter(g){
  wheels(g,[.266,.512],.083,.127,lemon)
  box(g,amber,.396,.118,0,.405,.109,.248)
  box(g,orange,.512,.214,0,.168,.113,.241)
  box(g,ink,.447,.283,0,.063,.139,.16)
  box(g,ink,.427,.227,0,.131,.037,.155)
  for(const k of [-1,1]){
    box(g,amber,.49,.333,.11*k,.029,.272,.036)
    box(g,ink,.206,.299,.091*k,.051,.569,.047)
    box(g,amber,.202,.302,.111*k,.026,.554,.016)
    strut(g,[.263,.187,.104*k],[.304,.469,.104*k],.016,amber)
  }
  box(g,ink,.206,.576,0,.056,.042,.231)
  box(g,amber,.399,.483,0,.26,.045,.28)
  stud(g,orange,.409,.519,0,.029)
  disc(g,ink,.21,.399,.139,.062,.028)
  disc(g,chrome,.21,.399,.16,.034,.022)
  for(const j of [-1,1])box(g,cyan,.563,.221,j*.118,.058,.031,.019)
}

function claws(g){
  hub(g,ink,0,.111,0,.086,.103)
  hub(g,chrome,0,.087,0,.104,.051)
  hub(g,lime,0,.057,0,.133,.058)
  hub(g,green,0,.018,0,.106,.025)
  for(const k of [-1,1]){
    box(g,amber,.144*k,.018,0,.092,.041,.061)
    disc(g,steel,.169*k,.015,.031,.019,.02)
  }
  for(let k=-2;k<=2;k++)stud(g,white,.049*k,.056,Math.sqrt(.133**2-(.049*k)**2),.012)
}

function bundle(g){
  box(g,shadow,0,.059,0,.208,.118,.203)
  for(let i=0;i<3;i++){
    const y=.028+.033*i
    box(g,i%2?steel:chrome,0,y,0,.221,.026,.213)
  }
  box(g,violet,.071,.087,.084,.086,.061,.068)
  for(const k of [-1,1]){
    box(g,orange,k*.121,.082,0,.036,.057,.071)
    disc(g,lemon,k*.121,.081,.04,.011,.013)
  }
}

const ease=v=>v<=0?0:v>=1?1:v*v*(3-2*v)
export const cycle=17
export function salvageLine({scene,track,reduced}){
  const paint=new MeshPhongMaterial({vertexColors:true,shininess:24,specular:0x302829})
  const root=new Group()
  root.name='Bolt Crew • Scrap Snap'
  root.rotation.y=PI/2
  root.position.set(salvageSite.x,base,salvageSite.z)
  function mount(draw,x=0,y=0,z=0,parent=root){
    const g=new Group()
    draw(g)
    const o=bake(g,paint)
    o.position.set(x,y,z)
    parent.add(o)
    return o
  }
  mount(yard)
  const shield=new MeshBasicMaterial({color:0x74dbee,transparent:true,opacity:.21,depthWrite:false})
  for(const s of [-1,1]){
    const panel=new Mesh(tile,shield)
    panel.position.set(P,.243,front+s*.185)
    panel.scale.set(.322,.274,.008)
    root.add(panel)
  }
  // Fold the cover back on its real axle, clearing the grabber's path.
  const dig=mount(g=>{
    box(g,ink,.123,0,0,.256,.056,.308)
    box(g,sand,.225,-.011,0,.36,.049,.269)
    for(let i=0;i<4;i++)box(g,ink,.385,.018,(i-1.5)*.073,.103,.052,.049)
    for(const k of [-1,1]){
      box(g,amber,.127,.063,k*.109,.265,.071,.032).rotation.z=.372
      disc(g,steel,.231,.104,k*.136,.041,.038)
      disc(g,white,.231,.104,k*.157,.02,.016)
      disc(g,amber,0,0,k*.14,.055,.061)
    }
  },-1.155,.378,front)
  mount(g=>{
    for(const k of [-1,1]){
      strut(g,[-1.231,.045,k*.133],[-1.155,.378,k*.133],.031,amber)
      disc(g,ink,-1.155,.378,k*.18,.032,.013)
    }
  },0,0,front)

  const shuttle=mount(g=>{
    box(g,amber,0,0,0,.279,.108,.175)
    for(const k of [-1,1]){
      disc(g,ink,k*.084,0,.096,.048,.021)
      disc(g,chrome,k*.084,0,.108,.024,.01)
    }
    hub(g,ink,0,-.064,0,.066,.059)
  },D,1.018,front)
  const stem=mount(g=>hub(g,chrome,0,-.5,0,.036,1),D,.962,front)
  const magnet=mount(claws,D,.744,front)
  const hands=[-1,1].map(k=>mount(g=>{
    box(g,ink,k*.022,-.069,0,.045,.159,.054).rotation.z=k*.245
    box(g,amber,k*.008,-.151,0,.084,.041,.054).rotation.z=k*-.277
    box(g,orange,k*-.038,-.155,0,.045,.041,.061)
    disc(g,chrome,k*.039,-.127,.035,.018,.016)
  },k*.168,.015,0,magnet))

  // The two platens squeeze from front and back, leaving room for the
  // overhead claw and the fork entering from the right.
  const press=[-1,1].map(s=>mount(g=>{
    box(g,amber,0,.029,0,.243,.032,.04)
    for(const k of [-1,1])box(g,steel,k*.114,-.049,0,.022,.16,.038)
    box(g,lemon,0,.038,-s*.008,.259,.037,.042)
    for(let i=-2;i<=2;i++)box(g,ink,.046*i,.038,s*.014,.019,.032,.008).rotation.z=.392
  },P,.231,front+s*.156))
  const truck=mount(skipTruck,F,.012,rear)
  const dump=mount(skip,0,.236,.143,truck)
  const lift=mount(lifter,F,0,front)
  const fork=mount(g=>{
    for(const k of [-1,1]){
      box(g,ink,.026,-.011,k*.048,.318,.022,.035)
      box(g,chrome,.164,.043,k*.048,.024,.112,.033)
    }
    box(g,amber,.159,.094,0,.044,.038,.227)
  },0,level,0,lift)

  const scrap=mount(bundle,D,level,front)
  const loop=mount(g=>{
    part(g,hoop,violet,0,.069,0,.068)
    part(g,hoop,cyan,0,.069,.005,.047)
  },0,.101,0,scrap)
  const flaps=[-1,1].map(k=>mount(g=>{
    box(g,steel,0,.052,0,.192,.103,.027)
    box(g,chrome,0,.054,.014*k,.164,.092,.014)
    box(g,violet,.064,.081,.018*k,.056,.041,.019)
    for(const x of [-.061,.061])disc(g,ink,x,.022,.026*k,.011,.006)
  },0,.113,k*.071,scrap))

  function pose(time){
    const t=(time+2.75)%cycle
    const go=(a,b)=>ease((t-a)/(b-a))
    const pass=(a,b,c,d)=>go(a,b)-go(c,d)
    dig.rotation.z=1.441*pass(0,.82,16,16.88)
    const grip=pass(1.34,1.57,4.26,4.51)
    const travel=pass(2.22,3.46,5.07,6.43)
    const headHeight=.704-.362*(pass(.78,1.34,1.57,2.22)+pass(3.46,4.17,4.51,5.07))
    shuttle.position.x=stem.position.x=magnet.position.x=D+(P-D)*travel
    magnet.position.y=headHeight
    stem.scale.y=.962-headHeight
    hands[0].rotation.z=-.48*(1-grip)
    hands[1].rotation.z=.48*(1-grip)

    const crush=pass(5.12,5.77,6.22,6.57)
    press[0].position.y=press[1].position.y=.327-.114*crush
    const fold=pass(5.08,5.86,15.41,16)
    loop.rotation.x=1.57*fold
    flaps[0].rotation.x=-.431-2.676*fold
    flaps[1].rotation.x=.431+2.676*fold

    const approach=pass(6.15,7.11,7.72,8.84)
    const unload=pass(9.07,9.98,11.65,12.6)
    lift.position.set(F-(F-P)*approach+.191*pass(10.69,11.46,12.7,13.31),0,front+(rear-front)*unload)
    fork.position.y=level+.285*go(7.11,7.72)-.145*go(10.06,10.49)
      -.009*go(10.49,10.67)-.131*go(11.46,11.64)
    truck.position.x=F+(D-F)*pass(11.51,13.74,15.62,16.97)
    dump.rotation.x=.711*pass(13.76,14.34,15.07,15.59)
    const drop=go(14.21,15.07)
    const pickup=pass(1.57,2.22,3.46,4.17)
    scrap.position.x=D+(P-D)*go(2.22,3.46)+(F-P)*go(7.72,8.84)+(D-F)*go(11.51,13.74)
    scrap.position.y=level+.362*pickup+.285*go(7.11,7.72)-.145*go(10.06,10.49)
      +.088*pass(13.76,14.33,14.33,14.69)-.14*go(14.48,15.07)
    scrap.position.z=front+(rear-front)*(go(9.07,9.98)-drop)
    scrap.rotation.x=dump.rotation.x*(1-drop)
  }
  pose(0)
  scene.add(root)
  track(root,21)
  return time=>{if(!reduced&&root.visible)pose(time)}
}
