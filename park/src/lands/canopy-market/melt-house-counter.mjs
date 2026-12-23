// The Melt House ice-cream showcase with its scoop artist, and the Jelly Milk parfait case.
import * as T from 'three'
import {ctx,cos,sin,tau} from '../../core/scene-context.mjs'
import meltLogo from '../../../assets/logos/melt-house.png?inline'
import conePrint from '../../../assets/logos/melthouse-cone-print.png?inline'
import {aroundCircle} from '../../core/lists.mjs'
export function buildMeltHouseAndJellyMilk(kit){
 const {box,group,B,S,F,decal,CHERRY,PLUM,Y,INK,INK2,PINK,CREAM,STEEL2,JPINK,JLILAC,RUBY,FLAN,JAM}=kit
 {
  // Three tight vertex-color batches: opaque shop/showcase (burger1), expressive scoop artist (people1),
  // and one shared RGBA translucent glass/crystal gleam batch (burger1). Total delta vs Pass 1: +2 draw calls.
  const opaque={p:[],c:[]},cast={p:[],c:[]},glaze={p:[],c:[]},palette=new Map()
  let dst=opaque
  const tint=(c,k=1)=>{
    if(!palette.has(c))palette.set(c,new T.Color(c))
    const {r,g,b}=palette.get(c)
    return [Math.min(1,r*k),Math.min(1,g*k),Math.min(1,b*k)]
  }
  function tri(a,b,c,ca,cb=ca,cc=ca,k=1){
    for(const [p,col] of [[a,ca],[b,cb],[c,cc]]){
      dst.p.push(p[2],Y+p[1],-p[0])
      dst.c.push(...tint(col,k))
    }
  }
  function quad(a,b,c,d,lo,hi=lo,k=1){
    tri(a,b,c,lo,lo,hi,k)
    tri(a,c,d,lo,hi,hi,k*.92)
  }
  function gtri(a,b,c,ca,aa,cb=ca,ab=aa,cc=ca,ac=aa){
    for(const [p,col,al] of [[a,ca,aa],[b,cb,ab],[c,cc,ac]]){
      glaze.p.push(p[2],Y+p[1],-p[0])
      glaze.c.push(...tint(col,1),al)
    }
  }
  function gquad(a,b,c,d,lo,alo,hi=lo,ahi=alo){
    gtri(a,b,c,lo,alo,lo,alo,hi,ahi)
    gtri(a,c,d,lo,alo,hi,ahi,hi,ahi)
  }
  
  function join(a,b,lo,hi=lo,shade=true,lift=0){
    for(let i=0,n=a.length;i<n;i++){
      const j=(i+1)%n,k=shade?.78+.26*cos(i*tau/n+.55)+lift:1
      quad(a[i],a[j],b[j],b[i],lo,hi,k)
    }
  }
  function cap(pts,p,c,k=1){
    pts.forEach((a,i)=>tri(a,pts[(i+1)%pts.length],p,c,c,c,k*(i%2?.95:1.02)))
  }
  // Spun profiles, with optional sideways offsets for the curled tips and tilted cap.
  function spin(u,h,x,n,rows,closed=false,shade=true){
    let prev
    rows.forEach(([dy,r,c,du=0,dx=0,depth=r],i)=>{
      const ring=aroundCircle(n,a=>[u+du+r*sin(a),h+dy,x+dx+depth*cos(a)])
      if(i)join(prev,ring,rows[i-1][2],c,shade)
      if(i===rows.length-1||(!i&&closed))cap(ring,[u+du,h+dy,x+dx],c)
      prev=ring
    })
  }
  function gem([u,h,x],w,t,d,c,shine=c,n=6){
    const ring=aroundCircle(n,a=>[u+w*sin(a),h,x+d*cos(a)])
    cap(ring,[u,h-t,x],c,.88)
    ring.forEach((v,i)=>tri(v,ring[(i+1)%n],[u,h+t,x],c,c,shine,.82+.24*cos(i*tau/n)))
  }
  function star3d([u,h,x],ro,ri,d,c,shine,rot=0){
    const ring=aroundCircle(10,(a,i)=>{const r=i%2?ri:ro;return [u+r*sin(a+rot),h+r*cos(a+rot),x]})
    const front=[u,h,x+d],back=[u,h,x-d]
    ring.forEach((v,i)=>{
      const nxt=ring[(i+1)%10]
      tri(v,nxt,front,i%2?c:shine,i%2?shine:c,shine,i%2?.96:1.08)
      tri(nxt,v,back,c,c,c,.78)
    })
  }
  function sphereFac([u,h,x],ru,rh,rx,cLo,cMid,cHi,segs=10,rings=5,tiltU=0,tiltX=0){
    const cu=cos(tiltU),su=sin(tiltU),cx=cos(tiltX),sx=sin(tiltX)
    const pt=(du,dh,dx)=>{
      const h1=dh*cx-dx*sx,x1=dh*sx+dx*cx
      return [u+du*cu-h1*su,h+du*su+h1*cu,x+x1]
    }
    let prev
    for(let r=0;r<=rings;r++){
      const phi=r*Math.PI/rings,sp=sin(phi),cp=cos(phi)
      const col=r<=1?cHi:r>=rings-1?cLo:cMid
      if(r===0){prev=pt(0,rh,0);continue}
      if(r===rings){cap(prev,pt(0,-rh,0),cLo,.9);break}
      const ring=aroundCircle(segs,a=>pt(ru*sp*sin(a),rh*cp,rx*sp*cos(a)))
      if(r===1)ring.forEach((v,i)=>tri(prev,v,ring[(i+1)%segs],cHi,col,col,.92+.14*cos(i*tau/segs)))
      else join(prev,ring,r===2?cHi:cMid,col)
      prev=ring
    }
  }
  // Parallel-transport the narrow piping around bends to avoid twists at the verticals.
  function pipe(points,r,c,n=5){
    let previous,side
    const pts=points.map(p=>new T.Vector3(...p))
    pts.forEach((v,i)=>{
      const t=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(0,i-1)]).normalize()
      side??=Math.abs(t.z)<.93?new T.Vector3(0,0,1):new T.Vector3(1,0,0)
      side.addScaledVector(t,-side.dot(t)).normalize()
      const up=new T.Vector3().crossVectors(side,t),s=Array.isArray(r)?r[i]:r
      const ring=aroundCircle(n,a=>v.clone().addScaledVector(side,s*cos(a)).addScaledVector(up,s*sin(a)).toArray())
      if(i)join(previous,ring,c)
      if(!i||i===pts.length-1)cap(ring,v.toArray(),c)
      previous=ring
    })
  }
  const brass='#ffb442',brassHi='#ffe896',lemon='#fff49a',rose='#ff4062',wine='#620e36',cocoa='#49182a',aqua='#69efe0',silver='#dce5f3'
  const f=F('e',-17.55,0,0)
  // Closed bullnose counter with stepped brass plinth moldings and crisp faceted crimson body panels.
  const outline=(h,r,x=-18)=>aroundCircle(16,(a,i)=>{
    const t=(i%8)*Math.PI/7+(i<8?0:Math.PI)
    return [(i<8?5.02:3.09)+r*sin(t),h,x+r*cos(t)]
  })
  const body=[[.003,.56,'#340e27'],[.008,.54,'#5c1b39'],[.015,.414,'#210c24'],[.085,.41,'#47163d'],
    [.095,.425,brass],[.106,.43,brassHi],[.118,.46,'#5c0a29'],[.134,.466,'#7d0b2c'],
    [.35,.462,'#9c0b2e'],[.83,.462,'#e9193e'],[.962,.462,'#7c0b2c'],
    [.968,.535,'#932849'],[.987,.563,'#e99983'],[1,.567,'#74547a'],[1.013,.569,'#ffe6c4'],
    [1.042,.569,'#fff4d8'],[1.06,.537,'#ffc999']]
  let prior
  body.forEach(([h,r,c],i)=>{
    const line=outline(h,r,h>.965?-17.98:-18)
    if(i)join(prior,line,body[i-1][2],c,false)
    if(i===body.length-1)cap(line,[4.05,h,-17.98],'#ffe4c8')
    prior=line
  })
  // Back of the dipping fridge. Flush drawers, cool air slots, recessed grips.
  for(let i=0;i<3;i++){
    const z=3.38+i*.67
    B(-18.474,-18.45,.185,.867,z-.31,z+.31,wine)
    B(-18.481,-18.472,.23,.832,z-.28,z+.28,i===2?STEEL2:'#a51739')
    B(-18.49,-18.48,.724,.788,z-.18,z+.18,INK2)
    B(-18.497,-18.49,.768,.79,z-.16,z+.16,brass)
    if(i===2)for(let j=0;j<5;j++)B(-18.486,-18.48,.28+j*.068,.306+j*.068,z-.22,z+.22,INK2)
  }
    // One clean cream scalloped cloth that follows the bullnose: the target's counter has no lettering or relief under it.
    {
      const front=u=>{const d=u<3.09?3.09-u:u>5.02?u-5.02:0;return -17.98+Math.sqrt(Math.max(0,.578*.578-d*d))}
      const n=8,u0=2.58,w=(5.53-u0)/n
      for(let i=0;i<n;i++){
        const mid=u0+(i+.5)*w
        const arc=(drop,k)=>Array.from({length:9},(_,j)=>{const a=j*Math.PI/8,u=mid-w/2*cos(a);return [u,drop-.17*sin(a),front(u)+k]})
        for(const [top,drop,k,c] of [[.93,.895,-.012,'#5c0820'],[1.05,.92,0,'#fff3d6']]){
          const edge=arc(drop,k)
          for(let j=0;j<8;j++)quad([edge[j][0],top,edge[j][2]],edge[j],edge[j+1],[edge[j+1][0],top,edge[j+1][2]],c)
        }
      }
    }
  // Foreground Melt House stanchion jewel finials (z 2.6, 4.2, 5.8) + golden hanging ice-cream spoon charm on close post (z 4.2).
  for(const zs of [2.6,4.2,5.8]){
    sphereFac([zs,.99,-16.05],.093,.093,.093,'#9e0c56','#ff3d9c','#ffbae2',10,5)
    gem([zs,1.032,-15.972],.024,.024,.014,'#ffd8f0','#ffffff',5)
    spin(zs,.858,-16.05,10,[[0,.048,'#b56a1d'],[.018,.053,brass],[.036,.048,brassHi],[.046,.044,'#a86018']])
  }
  // Souvenir seals repeat on each demonstration cuff, the take-home packs and the handoff cup.
  const flavour=['#834fdf','#592028','#db0b43','#009aa4','#ff6e06']
  const sleeve=['#c198ff','#ffda91','#ff76b1','#5debcc','#ffce30']
  function seal(u,h,x,r,i){
    const p=(a,b,d=0)=>[u+a*r,h+b*r,x+d*r]
    cap(aroundCircle(10,t=>p(1.12*sin(t),1.12*cos(t),-.02)),p(0,0,.02),brass)
    cap(aroundCircle(9,t=>p(sin(t),cos(t))),p(0,0,.08),'#fff7d6')
    const c=flavour[i]
    if(i===0||i===3)pipe([[.77,-.1],[.58,.13],[.39,.04],[.28,.46],[-.16,.59],[-.54,.34],[-.61,-.13],[-.34,-.48],[.04,-.4],[.2,-.16],[.03,.11],[-.21,0]].map(([a,b])=>p(a,b,.14)),.125*r,c,3)
    else if(i===1){
      gem(p(0,.21,.1),r*.7,r*.47,r*.22,c)
      gem(p(.17,-.21,.1),r*.24,r*.54,r*.19,c)
    }else if(i===2){
      for(const [a,b] of [[-.36,-.21],[.36,-.21],[0,.36]])gem(p(a,b,.13),r*.37,r*.37,r*.22,c,rose)
    }else for(let j=0;j<6;j++)tri(p(0,0,.13),p(.78*sin(j*tau/6),.78*cos(j*tau/6),.13),p(.78*sin(j*tau/6+.83),.78*cos(j*tau/6+.83),.13),c)
  }
    // Five big soft-serve cones in one simple row: one flat colour per scoop so each reads from the queue.
    const cream=[
      ['#7a3fd0','#b378f5','#d9b6ff'],
      ['#e0a95f','#ffe2a8','#fff6dc'],
      ['#c70f66','#ff4296','#ff8cc4'],
      ['#1f9f8c','#66e0c0','#b9fbe4'],
      ['#e08a00','#ffc414','#ffe566']]
    for(let i=0;i<5;i++){
      const u=2.82+.5*i,x=-17.74,h=1.06,[low,base,high]=cream[i]
      spin(u,h,x,9,[[0,.085,'#b96a08'],[.3,.17,'#f7a91e'],[.31,.195,'#ffd45a'],[.355,.19,'#ffc534']],true)
      let ring,colour
      ;[[.34,.17,low],[.38,.25,base],[.44,.235,high],[.47,.16,low],[.51,.205,base],[.56,.175,high],
        [.59,.105,low],[.63,.14,base],[.68,.09,high],[.76,.004,high]].forEach(([y,r,c],j)=>{
        const next=aroundCircle(12,(a,k)=>{const rad=r*(k%2?.93:1.05),b=a+j*.17;return [u+sin(b)*rad,h+y+(j>8?.0:.012*sin(a*2+i)),x+cos(b)*rad]})
        if(j)join(ring,next,colour,c)
        ring=next;colour=c
      })
    }
    // Plain deep-red Melt House tower: the logo cloud and one framed cone print, nothing crossing them.
    B(-20.19,-20.12,.98,3.55,3.09,5.01,'#5c0a2a')
    B(-20.16,-20,1,3.5,3.15,4.95,CHERRY)
    B(-20,-19.985,1,3.5,4.78,4.95,'#8f0c2c')
    decal(meltLogo,256,211,'e',-20,3.66,4.05,1.74,.09,'melt-house-cloud')
    // Stepped gilded frame around the intact cone advertisement print.
    B(-20,-19.96,1.74,2.82,3.64,4.46,CREAM)
    B(-19.97,-19.945,1.78,2.78,3.68,4.42,'#14807c')
    decal(conePrint,288,512,'e',-20,2.28,4.05,.94,.07,'melt-house-cone-print')
  // Warm backlit arched back-wall tub shelves (top: nested scalloped cups, mid: gable carry cartons, bottom: snap-lid tubs).
  B(-20.19,-20.055,1.095,3.049,5.005,5.817,INK2)
  for(let row=0;row<3;row++){
    const h=1.51+row*.409
    B(-20.06,-19.644,h-.047,h,5,5.831,cocoa)
    B(-19.656,-19.628,h-.036,h+.004,5,5.831,brass,true)
    B(-19.634,-19.622,h-.012,h+.004,5.01,5.82,brassHi,true)
    B(-19.994,-19.698,h-.054,h-.032,5.06,5.77,'#ffd985',true)
    for(let j=0;j<3;j++){
      const z=5.147+j*.264,x=-19.79
      const c=sleeve[j],k=flavour[j]
      spin(z,h+.002,x,7,[[0,.116,wine]])
      if(row===1){
        if(j===2){
          // Vacant sold-out spot with tiny brass shelf tag & subtle coaster mark
          B(-19.634,-19.622,h-.032,h-.010,z-.038,z+.038,CREAM)
          continue
        }
        // Faceted gable-top take-home carry carton with pitched cream flap & arched cut-out handle
        B(x-.102,x+.102,h+.005,h+.215,z-.111,z+.111,c)
        quad([z-.111,h+.215,x+.102],[z+.111,h+.215,x+.102],[z+.092,h+.272,x+.022],[z-.092,h+.272,x+.022],cream[j][2],'#fff9e6')
        quad([z-.111,h+.215,x-.102],[z+.111,h+.215,x-.102],[z+.092,h+.272,x-.022],[z-.092,h+.272,x-.022],c,cream[j][2])
        pipe([[z-.082,h+.255,x],[z-.056,h+.318,x],[z+.056,h+.318,x],[z+.082,h+.255,x]],.020,c,5)
        seal(z,h+.098,x+.105,.065,j)
      }else{
        spin(z,h,x,9,[[.007,.076,k],[.148,.108,c],[.176,.110,CREAM],[.196,.111,k]])
        seal(z,h+.092,x+.101,.059,j)
        if(row===2){
          // Nested pleated scalloped souvenir cups stacked 3-high on the top shelf
          for(let m=0;m<2;m++){
            const ring=aroundCircle(12,(a,i)=>[z+.118*sin(a),h+.230+.058*m+(i%2?.018:0),x+.118*cos(a)])
            join(aroundCircle(12,a=>[z+.094*sin(a),h+.178+.058*m,x+.094*cos(a)]),ring,k,m?c:lemon)
            cap(ring,[z,h+.200+.058*m,x],wine)
          }
        }
      }
    }
  }
  // Recessed stainless dipping deck + 4 steel bain-marie wells + tidy chilled topping bowls + brass waffle-cone dispenser + spoon rinse cup.
  B(-18.42,-18.02,1.055,1.072,2.92,4.96,'#bac8d4')
  B(-18.43,-18.01,1.066,1.076,2.91,4.97,'#e8f1f8')
  for(let j=0;j<4;j++){
    const z=3.15+j*.525,x=-18.239
    spin(z,1.062,x,10,[[0,.219,STEEL2],[.031,.211,silver],[.035,.188,CREAM],[.020,.170,INK2]])
    if(j%2)spin(z,1.082,x,9,[[.001,.161,cream[j][0]],[.018,.156,cream[j][1]],[.052,.076,cream[j][2]]])
    else{
      spin(z,1.093,x,9,[[0,.188,'#9392a4'],[.022,.170,silver],[.036,.038,'#d7dfed']])
      pipe([[z,1.125,x],[z,1.162,x]],.028,brass)
    }
  }
  // Tidy chilled topping bowls (ruby berries, golden mango cubes, dark chocolate crisps) beside the scooper.
  for(let i=0;i<3;i++){
    const z=4.98+i*.14,x=-18.30
    spin(z,1.062,x,9,[[0,.052,STEEL2],[.054,.068,silver],[.064,.064,'#f0f6fc'],[.052,.056,INK2]])
    const topCol=[['#c90e3e','#ff6ba8'],['#eb7a08','#ffe366'],['#451828','#9c4b2d']][i]
    for(let k=0;k<4;k++){
      const a=k*tau/4+i*.6
      gem([z+.024*sin(a),1.124+(k%2)*.010,x+.024*cos(a)],.019,.017,.019,topCol[0],topCol[1],5)
    }
    pipe([[z+.01,1.115,x-.01],[z+.048,1.185,x-.025]],.006,brass,4)
  }
  // Stainless spoon rinse cup with gleaming spoons tucked beside the scooper & behind the till (matching 08.png).
  spin(5.42,1.062,-18.17,9,[[0,.068,STEEL2],[.148,.084,silver],[.162,.074,INK2]])
  for(let i=-1;i<=1;i++){
    const p=[5.42+.055*i,1.318+.036*cos(i*2.6),-18.18+.030*i]
    pipe([[5.42,1.14,-18.18],p],.0085,silver,4)
    gem(p,.022,.038,.014,silver,'#ffffff')
  }
  // Angled checkout till tucked inside the north curved end, facing the queue, with glowing buttons and curling chit.
  B(-18.068,-17.742,1.06,1.151,5.252,5.481,PLUM)
  S('box',-17.926,1.196,5.362,.34,.094,.225,brass,false,0,0,-.5)
  S('box',-17.901,1.228,5.362,.315,.053,.217,INK,false,0,0,-.5)
  for(let i=0;i<3;i++)S('box',-17.853,1.242,5.295+.068*i,.081,.019,.057,[aqua,lemon,rose][i],true,0,0,-.5)
  B(-17.753,-17.729,1.101,1.127,5.3,5.418,INK2)
  const ticket=[[1.115,-17.729],[1.134,-17.672],[1.122,-17.635],[1.081,-17.617],[1.066,-17.57]]
  for(let i=1;i<ticket.length;i++)quad([5.31,...ticket[i-1]],[5.408,...ticket[i-1]],[5.408,...ticket[i]],[5.31,...ticket[i]],'#fff5da')

  // ---- EXPRESSIVE SKY-BLUE ALIEN ICE-CREAM SCOOPER (routed to people1 group!) ----
  dst=cast
  {
    const U=5.282,D=-18.746,skin='#42c4d4',skinHi='#8cf4ee',skinLo='#1e7c96',dark='#173359'
    const p=(a,h,d)=>[U+a,h,D+d]
    // Legs & boots
    for(const s of [-1,1]){
      pipe([p(.086*s,.77,0),p(.105*s,.39,-.045),p(.108*s,.104,.02)],[.078,.059,.047],dark,7)
      spin(U+s*.108,.02,D+.04,8,[[0,.086,PLUM,0,0,.14],[.049,.095,dark,0,0,.149],[.13,.057,skin,0,-.022]])
    }
    // Crisp pastel collared shirt + pleated crimson/berry apron + tie bow + brass spoon clasp
    spin(U,.55,D,10,[[0,.22,wine],[.033,.232,brass],[.087,.220,RUBY],[.44,.148,wine],[.63,.164,rose],[.774,.208,CREAM],[.824,.082,'#fff3d4']],true)
    // Pleated crimson apron front facets & crisp pastel collar lapels
    for(let j=-2;j<=2;j++)tri(p(j*.066,.612,.232-.02*j*j),p(j*.066+.052,.612,.220-.022*j*j),p(j*.047,1.024,.152-.012*j*j),rose,RUBY,wine)
    for(const s of [-1,1]){
      // Crisp pointed pastel cream collar lapels framing the neck
      tri(p(0,1.33,.132),p(s*.138,1.29,.122),p(s*.065,1.22,.166),'#fffaf0',CREAM,'#ffe5c4')
      // Back apron bow & red shoulder straps with crisp cream trim piping
      pipe([p(0,1,-.146),p(s*.112,1.053,-.144),p(s*.06,.971,-.157),p(0,1,-.146),p(s*.084,.794,-.223)],.019,CREAM)
      pipe([p(.158*s,1.318,.067),p(.092*s,1.2,.155),p(.074*s,1.091,.152)],.025,RUBY)
      pipe([p(.144*s,1.314,.078),p(.082*s,1.202,.162),p(.066*s,1.094,.160)],.008,CREAM,4)
    }
    // Gleaming brass spoon clasp pin on the apron bib
    pipe([p(-.038,1.156,.172),p(.044,1.236,.178)],.013,brass)
    gem(p(.048,1.242,.180),.028,.038,.020,brass,lemon)
    pipe([p(0,1.327,.036),p(0,1.508,.071)],.072,skin)
    // Sky-blue dewdrop alien head with twin sculpted side ear-fin lobes
    spin(U,1.397,D+.065,12,[[0,.074,skinLo,.053],[.078,.184,skin,.025],[.208,.256,skin],
      [.330,.242,skinHi,-.034,-.032],[.414,.174,aqua,-.088,-.076],[.468,.086,'#c8fff2',-.166,-.107],[.480,.010,skin,-.258,-.142]],true)
    for(const s of [-1,1]){
      sphereFac(p(.220*s,1.552,.038),.088,.098,.086,skinLo,skin,skinHi,8,4)
      gem(p(.258*s,1.576,.082),.022,.028,.014,skinHi,'#ffffff',4)
    }
    // Midnight crescent face mask sculpted cleanly inside cast (zero burger1 dependency!)
    sphereFac(p(.046,1.578,.244),.184,.154,.094,'#140a26','#211338','#352059',12,6,-.22,.28)
    // Wide sparkling amber-gold almond eyes with luminous irises & twin white star catchlights
    for(const [a,h,d,w,tilt] of [[-.014,1.576,.334,.064,-.26],[.158,1.542,.312,.042,.22]]){
      sphereFac(p(a,h,d),w,.036,.022,'#e68a00','#ffcc14','#fff799',8,4,tilt,.18)
      gem(p(a+.012,h+.010,d+.020),.019,.020,.010,'#fffde0','#ffffff',4)
      gem(p(a-.014,h-.008,d+.018),.010,.010,.008,'#ffffff','#fff49a',4)
    }
    // Hovering glassy freckles & warm welcoming smile
    gem(p(-.174,1.561,.255),.018,.020,.016,lemon,'#ffffff')
    gem(p(-.136,1.531,.259),.012,.013,.012,brass,lemon)
    pipe([p(.032,1.474,.278),p(.078,1.460,.282),p(.118,1.474,.276)],.008,'#ff7fa8',4)
    // Crisp folded pastel ivory soda-jerk service cap with crimson stripe
    spin(U-.125,1.798,D+.031,8,[[0,.114,'#a33829'],[.044,.138,CREAM,-.01],[.062,.132,rose,-.026],
      [.142,.188,'#fffdf0',-.052],[.184,.116,'#ffe1bd',-.070]],true)
    gem(p(-.118,1.862,.146),.016,.016,.012,brass,lemon,5)
    // Welcoming arms, gleaming silver hinged ice-cream scoop with white sparkle star, and berry souvenir cup
    const hand=p(.064,1.352,.397),cup=p(.208,1.171,.44),bowl=p(.202,1.456,.470)
    for(const s of [-1,1]){
      const elbow=p(.243*s,s<0?1.113:1.026,.204)
      pipe([p(.143*s,1.312,.008),p(.21*s,1.216,.091),elbow],[.086,.082,.050],'#ffe6bc',7)
      pipe([elbow,s<0?p(-.174,1.163,.304):p(.266,1.064,.358),s<0?hand:cup],[.043,.045,.032],skin,7)
    }
    pipe([p(.008,1.314,.371),bowl],.015,brass)
    pipe([hand,p(.088,1.404,.416),p(.136,1.434,.442)],.012,silver)
    gem(p(.139,1.412,.455),.031,.031,.022,brass,lemon)
    for(let j=0;j<2;j++)pipe([hand,p(.061+j*.035,1.382,.412),p(.047+j*.04,1.368,.428)],.014,aqua)
    spin(bowl[0],bowl[1],bowl[2],10,[[-.048,.075,'#f5f0ff'],[-.031,.079,'#565071'],[.032,.064,silver],[.052,.030,'#ffffff']],true)
    // Gleaming metallic 4-point highlight sparkle on the silver scoop
    gem(p(.216,1.482,.532),.012,.046,.009,'#ffffff')
    gem(p(.216,1.482,.532),.044,.010,.009,'#fffbe0')
    // Souvenir berry cup held in left hand with freshly scooped pink berry ball
    spin(cup[0],cup[1],cup[2],10,[[0,.066,flavour[2]],[.14,.101,sleeve[2]],[.158,.107,CREAM]],true)
    seal(cup[0],cup[1]+.083,cup[2]+.094,.041,2)
    spin(cup[0],1.358,cup[2]+.026,10,[[0,.052,RUBY],[.020,.074,PINK],[.058,.072,'#ffd0ec'],[.082,.038,rose]],true)
    gem(p(.224,1.414,.510),.012,.016,.008,'#ffe6f5','#ffffff',4)
  }

  // ---- JELLY MILK COUNTER & ILLUMINATED GLASS PASTRY/PARFAIT SHOWCASE (z 1.2..2.5) ----
  // The case is drawn 1.6 m long and pressed to 1.22 m, so the lane past the pans stays 1.2 m wide.
  dst=opaque
  const nz=z=>2.55-(2.55-z)*.76,marks=[opaque.p.length,glaze.p.length]
  {
    const B=(x0,x1,h0,h1,z0,z1,c,lit)=>box((x0+x1)/2,Y+(h0+h1)/2,(nz(z0)+nz(z1))/2,x1-x0,h1-h0,nz(z1)-nz(z0),c,0,0,0,lit)
    B(-18.54,-17.46,0,.007,.82,2.58,'#36152f')                             // painted floor contact shadow
    B(-18.45,-17.55,0,.12,.9,2.5,'#4a2f6a')
    B(-18.46,-17.54,.007,.036,.89,2.51,INK2)                               // recessed plinth toe-kick
    B(-17.55,-17.534,.044,.080,.98,2.42,'#877696')                         // brushed steel kickplate rail
    B(-18.46,-17.54,.108,.126,.89,2.51,brass)                              // gilded counter base molding trim
    B(-18.45,-17.57,.12,.95,.9,2.5,JPINK)
    B(-18.55,-17.4,.95,1.0,.85,2.55,CREAM)
    B(-17.42,-17.392,.962,.986,.85,2.55,'#dce6eb')                         // chrome counter edge rail
    const jq=F('e',-17.55,0,0),jf={...jq,q:(k,u,v,n,w,...r)=>jq.q(k,nz(u),v,n,w*.82,...r),disc:(u,...r)=>jq.disc(nz(u),...r),text:(q,u,v,n,w,...r)=>jq.text(q,nz(u),v,n,w*.82,...r)}
    jf.q('box',1.7,.5,.014,1.55,.38,.034,'#7a4ec2')                        // beveled outer lavender molding
    jf.q('box',1.7,.5,.024,1.5,.34,.03,JLILAC)
    jf.q('box',1.7,.325,.036,1.52,.016,.014,'#d9c4ff')                     // plaque lower catchlight rail
    jf.text('JELLY MILK',1.7,.5,.045,1.1,.24,JLILAC,CREAM)
    // Five glowing brass-bezeled warm sconce bubbles along the pink counter fascia (matching 08.png)
    for(let i=0;i<5;i++){
      const zb=1.06+i*.32
      jf.disc(zb,.845,.026,.076,.024,brass)
      jf.q('seed',zb,.845,.046,.056,.056,.028,'#fff4c2',true)
    }
    // Illuminated brass-framed beveled glass pastry/parfait showcase (z 0.95..2.45, h 1.00..1.98)
    const u0=.95,u1=2.45,xb=-18.39,xf=-17.64,xt=-17.84,h0=1.00,h1=1.78,h2=1.96
    // Warm sunlit peach-to-rose backlit interior back panel + frosted marble base deck
    quad([u0,h0+.04,xb+.01],[u1,h0+.04,xb+.01],[u1,h2-.02,xb+.01],[u0,h2-.02,xb+.01],'#d98aa8','#ffdfc4')
    B(-18.41,-17.62,1.0,1.045,.94,2.46,'#ffe8d4')
    B(-17.63,-17.61,1.005,1.045,.94,2.46,brass,true)
    // Mitered golden brass showcase frame posts, chamfered front-top struts & glowing top cornice
    for(const u of [u0,u1]){
      pipe([[u,h0+.02,xb],[u,h2,xb],[u,h2,xt],[u,h1,xf],[u,h0+.02,xf],[u,h0+.02,xb]],.026,brass,6)
      pipe([[u,h1,xf+.012],[u,h2,xt+.012]],.011,brassHi,4)
    }
    pipe([[u0,h2,xb],[u1,h2,xb]],.026,brass,6)
    pipe([[u0,h2,xt],[u1,h2,xt]],.028,brassHi,6)
    pipe([[u0,h1,xf],[u1,h1,xf]],.024,brassHi,6)
    // Warm glowing top interior LED strip & backlit brass-trimmed shelves
    B(-18.28,-17.90,1.925,1.958,.99,2.41,'#fff2b2',true)
    for(const [hh,fx] of [[1.29,-17.69],[1.56,-17.74]]){
      B(-18.36,fx,hh,hh+.022,.98,2.42,'#ffe9cc')
      B(fx-.02,fx+.006,hh-.004,hh+.024,.97,2.43,brass,true)
      B(-18.30,fx-.04,hh-.016,hh,.99,2.41,'#ffdf96',true)
    }
    // Three delectable showcase rows aligned at the glass (top: layered Jelly Milk parfaits, mid: ruby gummies, bottom: golden flan).
    for(let i=0;i<5;i++){
      const z=1.18+i*.26,xTop=-17.92,xMid=-17.86,xBot=-17.85
      // Top shelf: multi-tier glowing pink/peach layered Jelly Milk parfait cup + ruby pearls + domed lid + striped straw
      spin(z,1.584,xTop,10,[
        [0,.052,'#c71e63'],[.038,.058,'#e6347e'],
        [.044,.060,'#ffb88c'],[.098,.068,'#ffd0a6'],
        [.104,.070,'#ff87be'],[.156,.076,'#ffc4e2'],
        [.162,.079,'#fff8eb'],[.178,.082,CREAM]])
      // Tiny glowing berry jelly pearls peeking through the lower cup face
      for(const du of [-.028,0,.028])gem([z+du,1.612,xTop+.056],.011,.011,.008,'#ff3885','#ffe0f0',4)
      // Domed frosted parfait lid with highlight ring & angled pink-and-cream straw
      spin(z,1.762,xTop,10,[[0,.082,'#ffe4f2'],[.032,.072,'#fff5fb'],[.058,.044,'#ffffff'],[.066,.024,'#e8d4ff']])
      pipe([[z,1.815,xTop],[z+.018,1.868,xTop+.024],[z+.036,1.918,xTop+.048]],.0085,PINK,5)
      pipe([[z+.010,1.844,xTop+.013],[z+.024,1.884,xTop+.032]],.0095,CREAM,5)
      // Middle shelf: tilted jewel ruby gummy cubes on crisp cream-gold mini trays with bright specular facets
      spin(z,1.314,xMid,8,[[0,.084,brass],[.008,.080,CREAM]])
      S('box',xMid,1.405,nz(z),.134,.134,.134,RUBY,false,.38,.72,.28)
      gem([z+.024,1.445,xMid+.074],.020,.026,.012,'#ff7ca0','#ffffff',4)
      gem([z-.022,1.385,xMid+.072],.014,.014,.010,'#ff4a7c','#ffc4d8',4)
      // Bottom shelf: squat golden-caramel puddings (flan) on scalloped cream porcelain plates with glossy ruby caps
      spin(z,1.046,xBot,10,[[0,.108,brass],[.010,.116,CREAM],[.020,.104,'#fffaf0']])
      spin(z,1.064,xBot,10,[[0,.088,'#d6841c'],[.058,.084,FLAN],[.102,.074,'#ffcf59'],[.110,.076,'#a30b29'],[.128,.068,JAM],[.144,.044,'#ff3b5c']])
      gem([z+.024,1.196,xBot+.046],.014,.010,.008,'#ff9eb2','#ffffff',4)
    }
    // Translucent beveled glass enclosure panes + crisp GameCube diagonal specular reflection ribbons (shared glaze batch).
    gquad([u0+.02,h0+.04,xf],[u1-.02,h0+.04,xf],[u1-.02,h1,xf],[u0+.02,h1,xf],'#d8f6ff',.13,'#fff8eb',.18)
    gquad([u0+.02,h1,xf],[u1-.02,h1,xf],[u1-.02,h2,xt],[u0+.02,h2,xt],'#ffffff',.22,'#d4f4ff',.16)
    gquad([u0,h0+.04,xb],[u0,h0+.04,xf],[u0,h1,xf],[u0,h1,xb],'#cceeff',.14,'#fff4e0',.16)
    gquad([u1,h0+.04,xf],[u1,h0+.04,xb],[u1,h1,xb],[u1,h1,xf],'#cceeff',.14,'#fff4e0',.16)
    // Diagonal crisp white/aqua specular glass glints across the front and chamfered top glass
    for(const [ua,ub,al] of [[1.10,1.22,.52],[1.26,1.31,.38],[1.88,1.98,.46],[2.18,2.24,.34]]){
      gquad([ua,h0+.09,xf+.004],[ub,h0+.09,xf+.004],[ub+.16,h1-.03,xf+.004],[ua+.16,h1-.03,xf+.004],'#ffffff',al,'#e0fbff',al*.85)
      gquad([ua+.16,h1+.01,xf-.007],[ub+.16,h1+.01,xf-.007],[ub+.21,h2-.01,xt+.016],[ua+.21,h2-.01,xt+.016],'#ffffff',al*1.1,'#fff9e6',al*.9)
    }
  }
  ;[opaque,glaze].forEach((q,n)=>{for(let i=marks[n]+2;i<q.p.length;i+=3)q.p[i]=-nz(-q.p[i])})
  // the half door of the kitchen stands open against the wall; two marks on the floor show where it swings
  B(-18.05,-17.95,0,1.02,.02,.1,INK2);S('seed',-18,1.06,.06,.06,.06,.06,JPINK)
  B(-19.02,-18.07,.2,.92,.045,.085,JPINK);B(-19.02,-18.07,.9,.95,.03,.1,CREAM);B(-19.02,-18.07,.18,.22,.035,.095,brass)
  S('post',-18.55,.6,.095,.15,.02,.15,brass,false,Math.PI/2);S('post',-18.55,.6,.105,.12,.02,.12,CREAM,false,Math.PI/2)
  for(const x of[-18.44,-17.6])B(x,x+.05,.004,.012,.12,1.1,JPINK)

  // Emit the three tight BufferGeometry meshes: opaque Melt House + showcase, people1 scooper, and RGBA glassware.
  const emit=(batch,targetGroup,name,isGlaze=false)=>{
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(batch.p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(batch.c,isGlaze?4:3))
    const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:isGlaze,depthWrite:!isGlaze})
    if(isGlaze)mat.forceSinglePass=true
    const m=new T.Mesh(g,mat)
    m.name=name
    targetGroup.add(m)
  }
  emit(opaque,ctx.groups.burger1,'Melt House • folded sugar, sample counter and pastry case')
  emit(cast,group('people1'),'Melt House • scoop artist')
  group('burger1')
  emit(glaze,ctx.groups.burger1,'Melt House • showcase glass and crystal gleam',true)
 }
 // dividers between the three stations below the cream slabs
 for(const [z,c] of [[2.6,INK],[5.55,INK]]){B(-18.42,-17.75,0,.93,z-.025,z+.025,c)}
 // =========================================================================================================
 // 3. OVERHEAD MENU GANTRY over Dripburger (h 2.665..4.75, faces east) + the Jelly Milk ad + wordmark
 // =========================================================================================================
}
