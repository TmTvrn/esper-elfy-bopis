import {Facets,V,tau,sin,cos,ink,cream,gold,aqua,pink,violet,steel,group,ticks,finish,line,hoop,arch,sign,print,block,palette,solid,decks} from './kit.mjs'
import {person,cart,tree} from './lands.mjs'
export function bench(b,x,z,c=steel){
  b.box(x,.45,z,2,.47,.91,c)
  b.box(x,.94,z-.34,2,.82,.24,c)
  for(const k of [-1,1])b.box(x+k*.84,.24,z,.16,.48,.71,ink)
}
function counter(b,x,z,w,c){
  b.box(x,.56,z,w,1.12,1.28,c)
  b.box(x,1.16,z,w+.09,.1,1.36,cream)
  b.box(x,.89,z+.66,w,.1,.039,gold)
}
function till(g,b,x,z,i){
  counter(b,x,z,1.2,i<6?'#8a3258':steel)
  b.box(x,1.59,z,.73,.65,.19,ink)
  b.box(x,1.59,z+.108,.57,.44,.04,aqua)
  b.drum(x,1.82,z,.047,.05,1.12,gold,6)
  b.box(x,2.98,z,.76,.71,.13,ink)
  sign(g,String(i+1).padStart(2,'0'),x,3,z+.08,.81,.7,i<6?gold:aqua)
  if(i<6)person(g,x,z+1.32,1)
  block(g,x,z,1.32,1.5)
  for(let j=0;j<4;j++)b.box(x+1.46,.063,z-.9-j*.87,1.06,.023,.07,gold)
}
export function checkout(g,b,r){
  // Local z points toward the street.
  b.box(0,.02,5,33,.035,18,r.base)
  for(let j=0;j<10;j++)till(g,b,(j-4.5)*3.1,7.86,j)
  for(const k of [-1,1]){
    const x=k*6.26
    sign(g,k<0?'01–05   /   HOST':'06 HOST   •   07–10 SELF',x,4.3,10.75,9,.92,r.accent)
    for(let j=0;j<2;j++){
      const pos=x-2.48+j*4.97
      counter(b,pos,2.1,4.49,steel)
      for(let n=0;n<5;n++){
        const px=pos-1.69+n*.84
        b.box(px,1.55,2.17,.69,.66,.57,palette[(j+n+(k<0?1:2))%6])
        b.box(px,1.54,2.5,.52,.21,.07,cream)
      }
      block(g,pos,2.1,4.56,1.44)
    }
  }
  for(let j=0;j<3;j++)print(g,'vendor-'+['chromabyte','post-stock','quantum-cookies'][j],-5+j*5,3.71,2.1,4.54,2.8)
  sign(g,'STAR POST     /     20 FACINGS',0,5.62,2.05,12,1.06,gold)
  for(const k of [-1,1]){
    const x=k*11.6
    counter(b,x,2,2.6,steel)
    b.box(x,1.68,2,2.5,.92,1.18,k===1?'#86d2f7':'#5dbdba')
    sign(g,k===1?'FROZEN':'CHILLED',x,2.52,2,2.47,.54,cream)
    block(g,x,2,2.61,1.37)
  }
}
function pallet(b,x,z,height=2){
  b.box(x,.14,z,2,.23,1.5,'#8c5c43')
  for(let j=0;j<height;j++)for(const k of [-1,1]){
    b.box(x+k*.45,.59+j*.68,z,.87,.64,1.33,'#d78c43')
    b.box(x+k*.45,.61+j*.68,z,.16,.67,1.36,cream)
  }
}
function loading(g,b){
  b.box(0,.03,0,46,.05,25,'#253043')
  for(const x of [-16,-6,6,16]){
    archAt(x)
    for(let j=0;j<4;j++)pallet(b,x+1.1*j-2,-8,2+j%2)
    sign(g,'BERTH '+(1+[-16,-6,6,16].indexOf(x)),x,7.25,-8,5,1,gold)
    block(g,x,-8,7,2)
  }
  function archAt(x){
    for(const k of [-1,1])b.box(x+k*4.3,4.5,-9,.63,9,.66,steel)
    b.box(x,9,-9,9.3,.5,.66,gold)
    for(let j=0;j<8;j++)b.box(x-3.5+j,.126,-5,.64,.034,.29,gold)
  }
  const m=group(g,0,4,0),f=new Facets()
  f.ball(0,0,0,5.8,1.4,2.29,steel,12,6)
  f.ball(0,.23,1.1,2.22,1.21,1.69,aqua,9,5)
  for(const k of [-1,1]){
    f.box(k*4,-.71,0,2.4,1.03,4.75,'#ee8133')
    f.box(k*4,-1.24,0,2.54,.22,4.69,aqua)
    f.box(k*1.55,-1.42,0,.22,2.3,.32,gold)
  }
  f.box(0,-2.07,0,2.8,1.74,1.42,'#bd7137');f.box(0,-2.07,0,.38,1.8,1.47,cream)
  finish(m,f,'Airfreight tug')
  ticks.push(t=>{m.position.set(12*sin(t*.28),4.88+.73*cos(t*.56),-1);m.rotation.z=.09*cos(.28*t)})
  for(let i=0;i<5;i++){
    const x=-17+i*8
    counter(b,x,6,4.5,steel)
    const hand=person(g,x,4.95,1)
    const box=group(g,x,1.59,6),f=new Facets()
    f.box(0,0,0,.75,.7,.8,'#ce8d56');f.box(0,0,0,.15,.74,.83,cream);finish(box,f,'Inbound case')
    ticks.push(t=>{const a=sin(1.1*t+i);hand.rotation.y=a*.74;box.position.x=x+a*1.5;box.position.y=1.59+.31*(1-a*a)})
    block(g,x,6,4.6,1.44)
    pallet(b,x-3.6,6,1);block(g,x-3.6,6,2.04,1.63)
  }
  sign(g,'AIR FREIGHT   /   CHECK   •   OPEN   •   SORT',0,9.65,-7.55,21,1.35,gold)
}
function wash(g,b,crew){
  for(const i of [-1,0,1]){
    const x=4.56*i
    for(const s of [-1,1])b.box(x+s*1.98,1.65,-2,.16,3.3,5.13,steel)
    b.box(x,1.41,.52,3.82,2.82,.15,crew?'#394479':'#196561')
    hoop(b,x,1.91,.64,.66,.65,.07,gold)
    sign(g,['WC','ACCESS','CHANGE'][i+1],x,1.84,.69,1.44,.43,cream)
  }
  block(g,0,-2,13.38,5.3)
  for(const k of [-1,1]){
    counter(b,k*5.67,3,2.6,steel);block(g,k*5.67,3,2.74,1.41)
    b.ball(k*5.67,1.23,3,1.09,.14,.54,aqua)
    b.ball(k*5.67,2.45,2.7,.93,1,.1,'#83c1ca')
    hoop(b,k*5.67,2.45,2.8,.99,1.08,.078,pink)
  }
  for(let i=0;i<19;i++)b.ball(sin(i*1.87)*7,4.13+sin(i)*.46,cos(i*2.4)*4,.18,.27,.18,i%3?pink:cream,6,4)
}
export function operations(g,b,r){
  const {id,accent:c}=r
  if(id==='DOCK'){loading(g,b);return}
  const crew=['CAFE','PLAY','HUSH','LOCK','OPS','DUG'].includes(id)
  b.box(0,.025,0,18.6,.05,13.4,r.base)
  b.box(0,2.51,-6.55,18.6,5.04,.24,ink);block(g,0,-6.55,18.6,.24)
  sign(g,r.name.toUpperCase(),0,4.47,-6.25,11.62,1,c)
  if(id==='WC')wash(g,b,false)
  if(id==='LOCK'){
    for(let i=0;i<36;i++){
      const n=[2,4,6][Math.floor(i/12)]
      for(let j=0;j<n;j++){
        const x=(i-17.5)*.46,y=.19+3.36*(j+.5)/n
        b.box(x,y,-5.7,.44,3.29/n,1.02,i%2?'#395682':'#317998')
        b.box(x+.11,y,-5.17,.056,.15,.06,gold)
      }
    }
    block(g,0,-5.7,16.57,1.1)
    for(const k of [-1,1])bench(b,k*3,-2)
    const side=group(g,0,0,7);side.userData.deck=0;const f=new Facets()
    wash(side,f,true);finish(side,f,'Staff wash')
  }
  if(id==='DUG'){
    for(let i=0;i<3;i++){
      const x=(i-1)*5.7
      sign(g,['AMBIENT','CHILL','FROZEN'][i],x,3.32,-5.64,4.8,.68,[gold,aqua,pink][i])
      for(let a=0;a<4;a++)for(let j=0;j<3;j++){
        b.box(x-1.8+a*1.2,.56+j*.88,-5,1.14,.83,1.14,[steel,'#177aa7','#754690'][i])
        b.box(x-1.8+a*1.2,.59+j*.88,-4.41,.48,.24,.06,cream)
      }
    }
    block(g,0,-5,17,1.25)
    for(const k of [-1,1]){counter(b,4*k,1,5.2,steel);block(g,k*4,1,5.2,1.32);person(g,4*k,0,1)}
    for(let i=0;i<8;i++){
      const x=(i-3.5)*4.5
      b.box(x,.048,21,4.22,.05,7,steel)
      sign(g,'BAY 0'+(i+1),x,2.28,18,3.44,.91,aqua)
      if(i%3===0){
        b.ball(x,1,21,1.6,.67,2.87,violet);b.ball(x,1.5,21,1.22,.62,1.35,aqua);block(g,x,21,3.2,5.65)
      }
    }
  }
  if(id==='OPS'){
    for(const i of [-1,0,1]){
      sign(g,['HOLD','RESTOCK','REPAIR'][i+1],i*5,3.02,-4.87,4,.76,c)
      pallet(b,i*5,-3,3);block(g,i*5,-3,2,1.55)
    }
    print(g,'vendor-gearbench',0,2,1,4,2.45)
  }
  if(id==='HELP'){
    counter(b,0,0,9,steel);person(g,1,-1,1);block(g,0,0,9,1.35)
    sign(g,'RETURNS  /  LOST GUESTS  /  MOBILITY',0,2.71,-2,9,.73,aqua)
    sign(g,'+   FIRST AID',-6,2,0,3,.7,cream,'#902447')
    cart(g,6,1,aqua,false)
  }
  if(id==='REST'||id==='HUSH'){
    for(const k of [-1,1])for(const j of [-1,1]){
      const x=k*5.53,z=j*2.43
      b.ball(x,.67,z,1.61,.64,1.4,'#466e82')
      b.ball(x,1.35,z-.67,1.61,1.43,.67,steel)
      b.ball(x,.97,z+.67,1.32,.35,.75,'#77bdae')
      tree(b,x+k*2,0,z,3.86);block(g,x,z,3.2,3)
    }
    if(id==='REST')sign(g,'FAMILY WC   /   NURSING',0,2.51,-6,6,.72,aqua)
  }
  if(id==='DIN'||id==='CAFE'){
    counter(b,0,-3.5,14,steel);block(g,0,-3.5,14,1.35)
    for(let i=0;i<12;i++)b.ball(i*1.1-6,1.34,-3.5,.46,.26,.48,palette[i%6],7,5)
    sign(g,crew?'FREE   •   PLANT KITCHEN':'ZERO SUFFERING    /    ALLERGEN DESK',0,2.82,-3.62,10,.85,c)
    for(const x of [-5,5])for(const z of [1.4,6.33]){
      b.drum(x,.2,z,.32,.32,1,steel);b.drum(x,1.02,z,1.38,1.38,.15,cream)
      for(let i=0;i<5;i++)b.drum(x+1.88*cos(i*tau/5),0,z+1.88*sin(i*tau/5),.37,.42,.68,palette[i],7)
      block(g,x,z,4.45,4.45)
    }
    print(g,'vendor-pour-coffee',7,2.75,-3.83,2.8,3.24)
  }
  if(id==='PLAY'){
    for(const k of [-1,1]){
      b.box(k*4,1.24,-3,1.62,2.48,1.31,violet)
      b.box(k*4,1.71,-2.32,1.42,.95,.06,aqua)
      block(g,k*4,-3,1.68,1.42)
    }
    sign(g,'E   /   STAFF ARCADE',0,3,-3,5,.65,gold)
    b.box(0,1,0,3.34,.15,1.79,'#31c4a4')
    b.box(0,1.21,0,.05,.42,1.82,cream);block(g,0,0,3.4,1.9)
    for(const x of [-1.4,1.4])b.box(x,.45,0,.1,.92,1.4,steel)
    const orb=group(g),f=new Facets();f.ball(0,0,0,.094,.094,.094,gold);finish(orb,f,'Rally')
    ticks.push(t=>orb.position.set(sin(t*3)*1.86,1.25+.5*Math.abs(cos(t*3)),0))
    for(const i of [-1,1]){bench(b,i*6,4);person(g,2.22*i,0,0,aqua).rotation.y=-i*Math.PI/2}
  }
}
export function services(){
  for(const [l,h] of [[0,0],[1,8],[2,16]]){
    const g=group(decks[l],0,h,0),b=new Facets()
    for(const z of (l===2?[9,35,56]:[9,35,57,80,98])){
      for(const s of [-1,1]){
        const x=45.87*s
        b.drum(x,0,z,.46,.49,1.13,steel,9)
        b.drum(x,1.13,z,.51,.51,.19,aqua,9)
        b.drum(x,1.32,z,.33,.33,.05,ink,9)
        b.drum(x+s,0,z,.15,.15,1.05,'#eb3344',8)
        b.box(x+s,1.15,z,.38,.09,.22,cream)
        sign(g,'FIRE',x+s,1.69,z,.78,.42,cream,'#b01836',Math.PI)
        solid(l,x+.5*s,z,2.04,1.04)
      }
    }
    for(const x of [-18,18]){
      const z=36
      b.box(x,1.34,z,2,2.68,.18,ink)
      sign(g,'MAP    /    M',x,2.42,z-.12,1.9,.44,aqua,ink,Math.PI)
      for(let j=0;j<4;j++)for(let k=0;k<3;k++)b.box(x+(k-1)*.49,.57+j*.44,z-.12,.39,.32,.06,palette[(k+j)%6])
      solid(l,x,z,2,.26)
    }
    finish(g,b,'Maps, bins and fire points')
  }
}
