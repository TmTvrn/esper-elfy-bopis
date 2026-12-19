import {Facets,V,cos,sin,abs,tau,PI,mix,random,fade,gold,warm,ink,grape,aqua,brass,cream,ring} from './facets.mjs'
import {rampPoint,STEP,half,stations} from '../../../../art-source/shelf-atlas/display-lab/floor/curve.js'
import {gardens} from './greenery.mjs'
import {ATRIUM} from '../../../../art-source/shelf-atlas/display-lab/floor/envelope.js'

const violet='#422352',dark='#251435',topaz='#d87a44',wine='#7f3153'
// Starfall in enamel. The bridge arches are the six settings. A child can
// trace the gap in the traffic all the way from the south bend to this seat.
function bridge(b,s){
  const at=(u,v,h)=>V(s*(5.4-v),h,20-s*u)
  const tile=(left,right,near,far,height,tint)=>
    b.quad(at(left,near,height),at(right,near,height),at(right,far,height),at(left,far,height),tint)
  b.box(s*5.4,.4,20,.50,.086,1.50,brass)
  b.box(s*5.4,.443,20,.494,.006,1.494,gold)
  tile(-.733,.733,-.233,.233,.447,'#1c133f')
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.23
    const arch=t=>at(x-.115*cos(t*PI),-.11+.181*sin(t*PI),.451)
    b.line(arch,.006,topaz,12,5)
    for(const v of [-.11,.131]){
      const m=v<0?.015:.024
      tile(x-m,x+m,v-.009,v+.008,.449,gold)
    }
    if(i===5){
      // The falling water runs down the unoccupied sixth socket.
      for(let j=-2;j<=2;j++){
        const u=x+.023*j
        b.line(t=>at(u+.004*sin(PI*t*3+j),.06-.269*t,.451),.008,j%2?aqua:'#278cce',10,4)
      }
    }
    b.line(t=>at(x+.082*(2*t-1),.029-.082*sin(t*PI),.456),.006,warm,12,5)
    if(i<5){
      b.skin(11,2,(t,v)=>at(x+.08*(2*t-1),.029-(.021+.061*v)*sin(t*PI),.455),
         (t,v)=>mix('#ff97b3','#ed226b',v))
      b.ball(...at(x,.009,.456),.024,.004,.021,warm,6,3)
    }
  }
  for(const v of [.092,.126,-.127])
    b.line([at(-.697,v,.452),at(.697,v,.452)],.005,gold)
  for(let i=0;i<4;i++){
    const x=-.63+.131*i
    tile(x,x+.121,.14,.199,.452,i?'#119fb3':wine)
    tile(x-.005,x+.126,.196,.207,.453,gold)
    tile(x,x+.121,.14,.152,.453,topaz)
    for(const u of [.027,.065,.104])tile(x+u-.01,x+u+.01,.161,.187,.454,warm)
    for(const u of [.025,.096]){
      const q=at(x+u,.132,.453)
      b.drum(...q,.015,.015,.002,brass,9)
      b.drum(q.x,.455,q.z,.009,.009,.002,gold,8)
    }
  }
  tile(-.68,-.628,.14,.176,.453,aqua)
  tile(-.673,-.651,.176,.2,.453,topaz)
  tile(-.684,-.64,.194,.208,.455,gold)
  for(const u of [-.706,.706])for(const v of [-.202,.202])
    b.ball(...at(u,v,.452),.013,.005,.017,gold,5,3)
}
function pool(b){
  const on=(t,y,dx=0)=>V((4.82+dx)*cos(t*tau),y,20+(.486*4.82+dx)*sin(t*tau))
  for(const [h,d,r,col] of [[.411,.04,.018,topaz],[.477,.007,.031,gold],[.496,-.09,.011,warm]]){
    b.line(t=>on(t,h,d),r,col,80,5)
  }
  for(let k=0;k<40;k++){
    const point=on(k/40,.443,.026)
    b.ball(...point,.048,.037,.048,k%5===0?warm:gold,4,2)
  }
  for(let k=0;k<6;k++){
    const a=tau*k/6+PI*.5
    const x=3.98*cos(a),z=20+1.92*sin(a)
    b.drum(x,.52,z,.27,.25,.05,'#8a255c',16)
    b.line(ring(x,.57,z,.245,.245),.023,gold,18,4)
    b.ball(x,.566,z,.22,.038,.22,k===4?'#24e7e7':'#ff5295',8,2)
    b.ball(x,.607,z,.055,.008,.057,warm,5,3)
  }
}
export function gallery(root){
  const b=new Facets(),panes=new Facets(),rand=random(633)
  const {minX,maxX,minZ,maxZ}=ATRIUM
  const edge='#b45981'
  b.box(0,-.22,16,47,.42,51,'#30234d')
  // A still river of brass and enamel on the walk to the spring.
  function reach(t,u){
    const wave=sin(t*tau*1.46)
    return V(.72*wave+u*(.175+.17*t),.011,17.6*t)
  }
  b.skin(65,4,reach,(u,v)=>mix('#124672','#42dad9',.46+.31*sin(24*u+9*v)))
  for(const u of [0,1,-.25,1.25])b.line(t=>reach(t,u),.014,gold,55,4)
  // The working envelope is rectangular. Inset the circular waterline.
  b.box(0,.14,20,11.3,.28,5,dark)
  b.box(0,.27,20,11.23,.052,4.93,topaz)
  b.box(0,.328,20,11.21,.09,4.91,grape)
  b.drum(0,.37,20,4.97,4.8,.081,brass,48,.487)
  b.drum(0,.449,20,4.75,4.65,.08,'#126094',48,.486)
  for(const s of [-1,1])bridge(b,s)
  for(const r of [1,1.5,2.46,3.69,4.71]){
    b.line(ring(0,.54,20,r,.479*r),r===4.71?.036:.015,r===4.71?gold:aqua,54,4)
  }
  pool(b)
  // Level floor edges. Do not put a cross member in the 2.4 m viewing aperture.
  function lip(x,y,z,X,Z,aperture=false){
    const d=Math.hypot(X-x,Z-z)
    const n=Math.ceil(d/1.42)
    const p=(t,h)=>V(x+(X-x)*t,y+h,z+(Z-z)*t)
    panes.quad(p(0,0),p(0,1.09),p(1,1.09),p(1,0),'#a3dfea')
    for(const [h,r,c] of [[-.265,.099,wine],[-.162,.042,gold],[.085,.056,brass]])
      b.line([p(0,h),p(1,h)],r,c)
    if(aperture){
      panes.line([p(0,1.075),p(1,1.075)],.035,'#cde8ff')
      return
    }
    b.line([p(0,1.075),p(1,1.075)],.046,gold)
    for(let i=0;i<=n;i++){
      b.line([p(i/n,.08),p(i/n,1.075)],.031,brass)
      if(i<n)b.line(t=>p((i+t)/n,.31+.64*sin(PI*t)),.018,topaz,10,4)
    }
  }
  for(const level of [1,2]){
    const y=level*STEP
    for(const s of [-1,1]){
      b.box(s*16.4,y-.217,16,11.2,.434,44,violet)
      lip(s*10.8,y,6,s*10.8,26)
      b.box(s*6.4,y-.23,32,8.8,.46,12,violet)
      lip(s*2,y,maxZ,s*10.8,maxZ)
    }
    const z=level===1?23.15:maxZ
    b.box(0,y-.23,(z+38)/2,4,.46,38-z,violet)
    lip(-2,y,z,-1.2,z)
    lip(-1.2,y,z,1.2,z,true)
    lip(1.2,y,z,2,z)
    b.box(0,y-.225,0,21.6,.45,12,violet)
    lip(minX,y,minZ,-1.2,minZ)
    lip(-1.2,y,minZ,1.2,minZ,true)
    lip(1.2,y,minZ,maxX,minZ)
  }
  // Match the tiny empty pair on the glass to the full-size lifted hull.
  for(const s of [-1,1]){
    b.arc([[s*.205,6.28,23.15],[s*.324,6.299,23.15],[s*.414,6.368,23.15],[s*.404,6.432,23.15]],.015,gold)
    b.ball(s*.205,6.28,23.15,.024,.024,.019,warm,6,4)
  }
  // Real helical ramps. Two tangent straights and the circular bend on each side.
  for(let i=0;i<2;i++){
    const path=stations(i,.57)
    const at=(s,w,h=0)=>{const p=rampPoint(i,s,w);return V(p.x,p.y+h,p.z)}
    for(const [j,s] of path.entries()){
      if(!j)continue
      const start=path[j-1]
      b.quad(at(s,-half),at(start,-half),at(start,half),at(s,half),'#643763')
      b.quad(at(s,-half,-.29),at(start,-half,-.29),at(start,half,-.29),at(s,half,-.29),dark)
      for(const w of [-half,half]){
        b.quad(at(start,w),at(s,w),at(s,w,-.29),at(start,w,-.29),edge)
        panes.quad(at(start,w),at(s,w),at(s,w,1.08),at(start,w,1.08),'#91bfdc')
        if(j%3===0)b.line([at(s,w,.03),at(s,w,1.076)],.029,gold)
      }
    }
    for(const w of [-half,half])for(const [y,r,c] of [[.051,.043,brass],[1.08,.045,gold],[-.17,.032,gold]])
      b.line(path.map(s=>at(s,w,y)),r,c)
  }
  // Close the threshold in section. A second low garden masks the lens at spawn.
  b.box(0,3.67,2.55,7.83,2.54,4.64,'#28203e')
  for(const s of [-1,1]){
    // The west foot stops early. The overhead return still screens the eyes.
    const end=s<0?1.20:2.30
    b.box(s*1.95,2,(end+.12)/2,.4,4,end-.12,grape)
    b.line([V(s*1.74,.08,end-.04),V(s*1.74,2.42,end-.04)],.037,gold)
    if(s<0)b.box(s*1.925,3.205,1.75,.45,1.59,1.1,grape)
    for(let i=0;i<12;i++){
      const p=i/12
      b.ball(s*(1.91+rand()*.16),2.70+.34*p,.4+rand()*4,.18,.29,.74,
        mix('#16335c','#0d8591',rand()),7,4,s*.32)
    }
  }
  for(let i=0;i<25;i++){
    const a=i*tau/25
    b.ball(3*cos(a),2.69+rand()*.13,2.31+2.04*sin(a),.487,.279,.49,mix('#453174','#347786',rand()),8,5)
  }
  // Carved storefronts and gallery ribs. Dark backgrounds keep the face distinct.
  const tile=['#915280','#d85f77','#4bb9bc','#cd8755','#9b74bf','#ecb591','#6dbd98']
  function arcade(x,z,dir,y){
    const p=(u,h,w=0)=>V(x+u*cos(dir)+w*sin(dir),y+h,z-u*sin(dir)+w*cos(dir))
    const ledge=(h,w,r,c)=>b.line([p(-1.99,h,w),p(1.99,h,w)],r,c)
    b.quad(p(-2.24,0),p(2.24,0),p(2.24,5.4),p(-2.24,5.4),'#301933')
    for(const a of [-1,1]){
      b.line([p(a*2.12,.01,.09),p(a*2.12,4.1,.09)],.184,'#693657')
      b.line([p(a*1.93,.04,.19),p(a*1.93,3.07,.19)],.033,topaz)
    }
    for(const [r,c,d] of [[2.158,grape,.17],[1.97,gold,.022],[1.924,brass,.061]]){
      b.line(t=>p(r*cos(PI*t),3.06+sin(PI*t)*(r-.42),.134),d,c,16)
    }
    b.ball(...p(0,4.12,.07),.162,.37,.145,warm,6,4)
    b.line([p(0,4.81,.1),p(0,4.22,.1)],.024,brass)
    const hanging=y>=STEP&&((Math.abs(x)+Math.floor(z))%3>1.1)
    if(hanging){
      const lantern=p(0,2.23,.23)
      b.ball(...lantern,1.03,1.076,1.03,mix('#322452','#176287',rand()),10,6)
      b.ball(...p(0,2.23,1.18),.235,.43,.235,mix('#ffa661','#f7a6ea',rand()),6,4)
      b.line(t=>p(1.13*cos(t*tau),2.22+1.18*sin(t*tau),.58),.045,gold,22)
    }
    for(const h of hanging?[.58]:[.57,1.39,2.21,3.03]){
      ledge(h,.17,.117,brass)
      ledge(h+.05,.268,.026,gold)
      const count=6+Math.floor(rand()*3)
      for(let n=0;n<count;n++){
        const pt=p(3.51*((n+.5)/count-.5),h+.37,.13)
        const c=tile[Math.floor(rand()*tile.length)]
        b.box(...pt,abs(cos(dir))>.4?.403:.215,.39+rand()*.16,abs(sin(dir))>.4?.403:.215,c)
        const glyph=p(3.51*((n+.5)/count-.5),h+.39,.255)
        b.ball(...glyph,.062,.097,.06,mix(c,warm,.62),4,2)
      }
    }
  }
  for(let level=0;level<3;level++){
    const y=level*STEP
    for(const s of [-1,1]){
      for(let j=0;j<6;j++)arcade(s*14.08,4.9+j*4.48,-s*PI/2,y)
      for(let j=1;j<=2;j++){
        arcade(s*(2.6+4.46*j),30.05,PI,y)
        arcade(s*(2.6+4.46*j),.68,0,y)
      }
    }
    b.box(0,y+2.69,31.05,30,5.42,1.8,dark)
  }
  b.box(0,9.975,-1.2,30,14.25,.7,'#2b1e52')
  for(const s of [-1,1])b.box(8.35*s,1.425,-1.2,13.3,2.85,.7,'#2b1e52')
  b.box(0,6.9,.19,8.2,3,.17,dark)
  for(const s of [-1,1])b.box(s*14.46,8.6,15,.6,18,35,'#33184b')
  // Barrel ribs beneath the night sky. Tiny brass points trace a constellation.
  const roof=(t,z,r=0)=>V(14.63*cos(t*PI),15.69+(2.96+r)*sin(t*PI),z)
  b.skin(28,24,(t,v)=>roof(t,-1+v*33),(t,v)=>mix('#291545','#512d72',sin(t*PI)*.75+rand()*.2))
  for(let z=1;z<33;z+=4)b.line(t=>roof(t,z,-.08),.126,topaz,40,8)
  for(let j=0;j<150;j++){
    const p=roof(.05+.89*rand(),31*rand(),-.19)
    b.ball(...p,.035,.052,.044,warm,4,2)
  }
  gardens(b)
  root.add(b.mesh('Model shop and ramp'),panes.mesh('Clear guards',.083))
}
