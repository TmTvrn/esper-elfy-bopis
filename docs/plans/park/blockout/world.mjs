import {T,Facets,V,cos,sin,tau,scene,group,decks,ticks,sign,finish,solid,line,rack,ink,violet,cream,gold,pink,aqua,steel,rng,palette} from './kit.mjs'
import {keeper} from '../study/keeper.mjs'
import {village} from '../study/village.mjs'
import {rooms,platforms,floors} from './plan.mjs'
import {district,tree,person} from './lands.mjs'
import {operations,checkout,bench,services} from './operations.mjs'
import {passages,railway,actors} from './mobility.mjs'

export const atrium=group(scene)
export const exterior=group(scene)
export const train=railway()
const daylight=new T.HemisphereLight(0xffeedb,0xc3c4fc,2.24)
const warm=new T.DirectionalLight(0xfff3df,2.15);warm.position.set(-30,65,-17)
scene.add(daylight,warm)
scene.fog=new T.FogExp2('#382b50',.014)
scene.background=new T.Color('#83649e')

function floor(l){
  const b=new Facets(),deck=decks[l],y=floors[l],end=l===2?63:l===1?101:108
  const tile=(x,z,w,d)=>b.box(x,y-.34,z,w,.68,d,['#302947','#392846','#313055'][l])
  if(l===0)tile(0,54,96,108)
  else{
    tile(0,6.5,96,13);tile(0,(42+end)/2,96,end-42)
    for(const s of [-1,1]){
      tile(30.5*s,27.5,35,29)
      for(let j=0;j<3;j++){
        const h=y+(j===2?1.14:.19+j*.78),w=j===2?.12:.08
        b.box(13.12*s,h,27.5,w,w,29,gold)
        b.box(0,h,27.5+s*14.61,26,w,w,gold)
      }
      for(let j=0;j<14;j++){
        b.drum(s*13.12,y,13+j*2.21,.07,.07,1.14,gold,5)
        b.drum(-13+j*2,y,27.5+s*14.61,.07,.07,1.14,gold,5)
      }
    }
  }
  for(let x=-46;x<=46;x+=4){
    for(const z of [6.5,(42+end)/2])b.box(x,y+.008,z,.047,.01,z===6.5?13:end-42,'#544661')
  }
  for(const s of [-1,1]){
    b.box(s*23.5,y+.032,end/2,4.25,.037,end,'#424261')
    for(const k of [-1,1])b.box(s*23.5+k*1.9,y+.064,end/2,.068,.02,end,k>0?gold:'#a076df')
    for(const z of [34,57,80]){
      if(z>=end)continue
      const width=z===34?33:48
      b.box((48-width/2)*s,y+.063,z,width,.034,3.84,'#4a4861')
      for(const k of [-1,1])b.box((48-width/2)*s,y+.082,z+k*1.86,width,.01,.08,'#ad8fcd')
    }
    for(let i=0;i<end;i+=11.5){
      b.drum(s*47.8,y,i,.69,.46,7.78,'#241832',9)
      b.drum(s*47.8,y+6.1,i,.9,.9,.19,gold,9)
      if(l!==0||s>0)b.box(s*48,y+2.1,i+.8,.25,4.2,9.48,'#243552')
    }
  }
  for(const z of [10,56,79]){
    if(z>end-4)continue
    const w=z===10?6.7:7.72
    for(const s of [-1,1]){
      b.drum(s*w,y,z,.31,.24,6.91,'#786192',8)
      b.drum(s*w,y+5.58,z,.52,.52,.23,gold,8)
    }
    b.line(t=>V(w*cos(Math.PI*t),y+5.46+1.95*sin(Math.PI*t),z),.3,'#8f65bf',20,6)
    sign(deck,z===10?'WONDER WHEEL':'SPRING   •   TILLS    ↑',0,y+5.88,z,9.21,.92,gold,z===10?'#402360':ink,z===10?Math.PI:0)
  }
  if(l===0){
    b.box(-79,-.37,54,62,.74,108,'#223348')
    b.box(-48,1.75,12,.32,3.5,24,steel);solid(0,-48,12,.38,24)
    for(const [a,d] of [[28,52],[61,81],[87,108]]){
      b.box(-48,2,(a+d)/2,.32,4,d-a,steel);solid(0,-48,(a+d)/2,.38,d-a)
    }
    for(const z of [26,56.5,84])sign(deck,'CREW   /   SERVICE',-48,3.42,z,4.13,.82,aqua,ink,Math.PI/2)
    b.box(-48,-.43,-10,124,.86,20,'#343053')
    for(const k of [-1,1])b.box(32*k,-.44,-10,31,.84,20,steel)
    b.box(0,.04,28,12,.13,10,'#185075')
    for(let j=0;j<3;j++)b.drum(0,.11+j*.095,28,5.95-j*.51,5.92-j*.51,.095,['#3079a7',aqua,'#335ca5'][j],48,.84)
    solid(0,0,28,12,10)
    for(const s of [-1,1]){
      bench(b,s*8,26,'#9674b7');solid(0,s*8,26,2,.95)
      tree(b,s*11,0,31,5.83)
    }
    // A separate rocker-shaped outer track marks a possible future spiral.
    for(let j=0;j<32;j++){
      const a=j*tau/32
      b.ball(9*cos(a),.14,28+9*sin(a),.24,.05,.24,j%2?gold:aqua,6,3)
    }
  }
  finish(deck,b,'Deck '+l)
}

function mountain(){
  const b=new Facets()
  b.box(0,-1.17,21,510,.83,368,'#244149')
  for(let i=0;i<44;i++){
    const a=i*tau/44,x=205*cos(a)-10,z=173*sin(a)+28,h=25+rng()*77
    b.drum(x,-1,z,31+rng()*26,3,h,'#463a68',7)
    b.drum(x,h*.8,z,12,.17,h*.27,'#ae91b6',7)
  }
  for(let i=0;i<75;i++){
    const a=i*tau/75,x=134*cos(a)-14,z=106*sin(a)+35
    tree(b,x,-1,z,4+rng()*11,i%2?'#9f5993':'#29818b')
  }
  for(let j=0;j<27;j++)tree(b,51+rng()*9,-1,-2+j*4,5+rng()*10)
  for(let i=0;i<13;i++){
    const x=30+45*cos(i*.48),z=-39+4*sin(i*3)
    b.drum(x,-1,z,3,1.24,2+rng()*5,'#4c4168',6)
    tree(b,x,1,z,5+rng()*4)
  }
  b.line(t=>V(172-338*t,-1,-48+4*cos(t*21)),4.32,'#216c90',84,8)
  for(let i=0;i<3;i++)b.line(t=>V(172-338*t,3.33,-48+4*cos(t*21)+i*.5),.1,aqua,84,5)
  for(let i=0;i<20;i++){
    const k=i%2?1:-1,x=k*(11+3.58*Math.floor(i/2))
    b.box(x,-.62,-30,3.18,.51,6.7,'#516069')
    if(i%3===0){
      b.ball(x,.32,-30,1.18,.66,2.32,palette[i%6])
      b.ball(x,.96,-30,.96,.69,1.37,'#4494ad')
    }
  }
  for(let i=0;i<5;i++){
    const ship=group(exterior),f=new Facets()
    f.ball(0,0,0,1.2,.55,2.08,palette[i]);f.ball(0,.44,0,.93,.67,1.17,aqua)
    finish(ship,f,'Flying skiff')
    ticks.push(t=>{const a=t*.19+tau*i/5;ship.position.set(29+17*cos(a),11+7*sin(a),-42+3*cos(a));ship.rotation.z=-.3*cos(a)})
  }
  finish(exterior,b,'Landing garden')
}
export function assemble(){
  for(let l=0;l<3;l++)floor(l)
  const spring=group(atrium,0,0,8)
  const show=keeper(spring),tram=village(spring)
  ticks.push(t=>{show((t+44)%90);tram((t+44)%90)})
  mountain()
  for(const r of rooms){
    if(['S9','TUBE',...platforms].includes(r.id))continue
    const g=group(decks[r.level],r.x,r.y,r.z),b=new Facets()
    g.rotation.y=Math.PI;g.userData.deck=r.level;g.userData.room=r.id
    if(r.id==='S1'){
      checkout(g,b,r)
      const rackGroup=group(g,0,0,2.3);rackGroup.userData.deck=0
      const f=new Facets();rack(rackGroup,f,r);finish(rackGroup,f,'Mixed makers')
    }else if(['DUG','LOCK','CAFE','PLAY','HUSH','OPS','DOCK','HELP','REST','WC','DIN'].includes(r.id)){
      operations(g,b,r)
    }else{
      district(g,b,r)
      if(r.id==='L4')sign(g,'DINING    →',-7,3.3,7,3.4,.67,cream)
    }
    finish(g,b,r.name)
  }
  services();passages();actors()
}
