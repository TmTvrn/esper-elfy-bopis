// Wayfinding, guide §2 and §18 "always clear where to go next". Every court gets a name,
// a glyph and a compass letter, and a two-faced finger post pointing to the next landmarks.
// Arrows are computed from the reader's facing direction, so both faces stay correct.
// Signs are self-lit blockout plates (accent layer at night) with at least 60 L* contrast.
import * as T from 'three'
import {ctx,V} from '../core/scene-context.mjs'
const D=ctx.D
const INK='#1d1a33', TEXT='#ffe7b0', COURT='#2c5560', COURT_TEXT='#e9fff4'
// Spindle moved 1.2 m west: the staff trolley and figure at (-11, 13..14) stood against the north face of the old spot.
const post={Spindle:[-12.4,12.3],Sundial:[17.4,11.2],Seed:[4.2,46.2]}
const glyph={Spindle:'✦',Sundial:'☼',Seed:'●'}
// Next landmarks per level, by plan position. Names are the room and show names on the drawings.
const goals={
 '0':[['Tidekeeper',0,28],['Goo Sluice',-34,22],['Grin Theatre',-30,58],['Star Post',-17,1.4],['Fossil Dig',-11,57],['Skiff Works',27,56],['Train',38.6,18],['Exit',0,1.4]],
 '1':[['Tidekeeper',0,28],['Canopy dining',3,4],['Clock Garden',-31,45],['Midway',33,29],['Figure Vault',10,52],['Listening Room',-13,60]],
 '2':[['Tidekeeper',0,28],['High Orchard',30,43],['Crystal Choir',-31,44],['Cloud Room',-33,26],['Opal Atelier',33,29],['Paper houses',0,4]]
}
// Utilities the maps already show. Fingers point along the walk guests actually take (verify.py grid, 1 m body): the lift landings on the
// Tide plaza side of each lift; Pond is entered from the north, round the stair and riser, so its target is that corner (27.3, 15.7)
// and not the stair refuge, which is a dead end behind the stalls; Reed is entered by its east door, between the south screen (z 44.55) and the MEP2 riser (z 48), so its target is (-8, 46).
const utilities={
 WC:[[27.3,15.7],[-8,46]],
 LIFTS:[[-19.9,28],[19.9,28],[0,47.9]]
}
// The same colour and silhouette repeat at each landing. A visitor can follow
// the crown from another approach, then use the small map at child eye level.
const flashes={Spindle:'#ffd07a',Sundial:'#ff9780',Seed:'#81f2cc'}
const landmarks=[
 [['G1','KITS'],['GX','GAMES'],['R1','CYCLES','R'],['R2','CRAWLERS','T'],['SD','DIG'],['S5','CAVE'],['R3','SKIFFS','T'],['S3','GOO'],['S8','RACE'],['S1','CHECKOUT'],['HELP','HELP']],
 [['L2','SOUND'],['L6','VAULT'],['L3','TIME'],['L5','CAST'],['SHOW','SHOW'],['L4','FOOD'],['DIN','CAFE']],
 [['A2','GEMS'],['A4','GROVE'],['A3','CLOUD'],['A1','OPAL'],['A3S','PAPER']]
]
// Rotate the whole plan for the reader, including the locator and the compass.
// Labels stay upright. Points are derived from the layout so changes travel with it.
function courtMap(group,l,px,y,pz,face){
 const cv=document.createElement('canvas')
 cv.width=480;cv.height=560
 const g=cv.getContext('2d'),mint='#86f1cf',gold='#ffcc66'
 const X=x=>240+face*x*5.3,Z=z=>268-face*(z-41)*5.3
 const text=(t,x,z,size,col,max=440)=>{
   g.fillStyle=col;g.font='bold '+size+'px sans-serif';g.textAlign='center'
   g.textBaseline='middle';g.fillText(t,x,z,max)
 }
 const disc=(x,z,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,z,r,0,2*Math.PI);g.fill()}
 g.fillStyle=INK;g.fillRect(0,0,480,560)
 text(['STATION','LOOP','ATTIC'][+l]+'   /   '+(face===1?'N ↑':'N ↓'),240,27,30,TEXT)
 g.fillStyle='#31445a';g.fillRect(22,46,436,444)
 const rooms=[...landmarks[l],['WC'+l,'WC'],['REED'+l,'WC']]
 for(const [id,title,mode] of rooms){
   const [x,z,w,d]=D.rooms[id].b, u=X(x+w/2),v=Z(z+d/2)
   g.fillStyle=title==='WC'?'#116451':'#554577'
   g.fillRect(u-w*2.65,v-d*2.65,w*5.3,d*5.3)
   // Ride-on rooms (R) carry a small RIDE-ONS tag to match the aisle blades; the 8 m wide Cycles room is written down its length.
   if(mode==='R'){
     g.save();g.translate(u,v);g.rotate(-Math.PI/2)
     text(title,0,-8,19,'#ffffff',d*5.3-8);text('RIDE-ONS',0,10,11,gold,d*5.3-8)
     g.restore()
   }else if(mode==='T'){
     text(title,u,v+7,19,'#ffffff',5.3*w-6);text('RIDE-ONS',u,v-11,11,gold,5.3*w-6)
   }else text(title,u,v,23,title==='WC'?mint:'#ffffff',5.3*w-6)
 }
 disc(X(0),Z(28),73,'#267584');disc(X(0),Z(28),61,INK)
 text('TIDE',X(0),Z(28),24,TEXT)
 // The way in, between Star Post and Guest care: first thing a new arrival looks for on the plan.
 {const u=X(0),v=Z(.1),k=face
  g.fillStyle=gold;g.fillRect(u-34,v-4,68,8)
  text('ENTRANCE',u,v-k*14,15,gold,74)}
 for(const item of D.items)if(item.l===l&&item.k==='lift'&&item.tag.startsWith('PL-')){
   const [x,z,w,d]=item.b
   g.fillStyle=mint;g.fillRect(X(x+w/2)-7,Z(z+d/2)-7,14,14)
 }
 const x=X(px),z=Z(pz)
 disc(x,z,15,INK);disc(x,z,11,gold);disc(x,z,4,INK)
 text('●  YOU ARE HERE',151,524,26,gold,235)
 text('■  LIFT',373,524,26,mint)
 const map=new T.CanvasTexture(cv)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const panel=new T.Mesh(new T.PlaneGeometry(.756,.882),new T.MeshBasicMaterial({map}))
 panel.rotation.y=face===1?0:Math.PI
 panel.position.copy(V(px,y+1.125,pz-.111*face))
 group.add(panel)
}
// Reader faces plan north on the south face and plan south on the north face.
// Some offline viewers lack diagonal arrow glyphs. Use a shaft and a
// triangular tip, snapped to sixteen directions in the horizontal plan (at most 11 degrees off).
function arrow(dx,dz,px,h,pz,face){
 const angle=Math.round(Math.atan2(dx,dz)*8/Math.PI)*Math.PI/8
 const x=px-face*.84,z=pz-face*.093
 const vx=Math.sin(angle),vy=Math.cos(angle)*face, rotation=-Math.atan2(vx,vy)
 ctx.box(x-vx*.03,h-vy*.03,z,.036,.135,.012,TEXT,0,0,rotation,true)
 ctx.put('tri',x+vx*.018,h+vy*.018,z,.146,.098,.012,TEXT,0,0,rotation,true)
}
export function signs(){
 const {box,sign,group,put,beam}=ctx
 for(const [l,x,z,name] of D.clearings){
    if(!goals[l])continue
    const court=group('signs'+l)
    const y=D.levels[l]
    // Post positions sit off the court centre, away from the spring's glass edge (14.2 m
    // radius), the turning circle, benches and the north lift doors.
    const [px,pz]=post[name]
    for(const it of D.items)if(it.l===l&&it.solid){
      const [bx,bz,bw,bd]=it.b
      if(px>bx-.4&&px<bx+bw+.4&&pz>bz-.4&&pz<bz+bd+.4)throw Error(`Post ${name}${l} hits ${it.k} ${it.tag||''}`)
    }
    const light=flashes[name]
    const up=name==='Seed'&&l==='0'?.5:0 // the lowest board clears 2.1 m
    box(px,y+1.8+up/2,pz,.16,3.6+up,.16,INK)
    put('post',px,y+.17,pz,.28,.34,.28,COURT)
    put('post',px,y+.34,pz,.265,.045,.265,light,0,0,0,true)
    box(px,y+1.125,pz,.79,.93,.215,light)
    for(const face of [1,-1])courtMap(court,l,px,y,pz,face)
    // Edge-on, the spindle, sun and open seed still have different profiles.
    const cy=y+up+3.99
    if(name==='Spindle'){
      for(const s of [-1,1])put('spire',px,cy+s*.18,pz,.22,.4,.22,light,s<0?Math.PI:0,0,0,true)
      put('band',px,cy,pz,.35,.35,.9,COURT,Math.PI/2,0,.32)
    }else if(name==='Sundial'){
      put('round',px,cy,pz,.23,.23,.23,light,0,0,0,true)
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4,dx=Math.cos(a),dz=Math.sin(a)
        beam([px+dx*.25,cy,pz+dz*.25],[px+dx*.45,cy+.08,pz+dz*.45],.041,light,true)
      }
    }else{
      for(const s of [-1,1])put('stone',px+s*.16,cy,pz,.14,.39,.22,light,0,0,-s*.53,true)
      put('seed',px,cy+.13,pz,.1,.15,.1,TEXT,0,0,0,true)
    }
    box(px,y+up+3.42,pz,2.34,.52,.16,COURT)
    // Court plate: glyph, name and level, read from both sides.
    const head=`${glyph[name]||''} ${name} court · ${'SLA'[+l]}${l}`
    for(const face of [1,-1])sign(head,px,y+up+3.42,pz-face*.09,2.3,.5,COURT,face>0?0:Math.PI,COURT_TEXT)
    // Three nearest landmarks, then the nearest WC and the nearest lifts, always in that order at the bottom.
    // Utilities are never filtered by distance: a lift 4 m away still needs its finger.
    const dist=(gx,gz)=>Math.hypot(gx-px,gz-pz)
    const list=goals[l].map(([n,gx,gz])=>[n,gx-px,gz-pz,dist(gx,gz)])
       .filter(g=>g[3]>6).sort((a,b)=>a[3]-b[3]).slice(0,3)
    for(const [n,targets] of Object.entries(utilities)){
       const [gx,gz]=targets.reduce((a,b)=>dist(...b)<dist(...a)?b:a)
       list.push([n,gx-px,gz-pz,dist(gx,gz)])
    }
    for(const face of [1,-1]){
       list.forEach(([n,dx,dz],i)=>{
          const h=y+up+2.97-i*.3
          if(face===1)box(px,h,pz,2,.28,.155,INK)
          arrow(dx,dz,px,h,pz,face)
          sign(n,px+.22*face,h,pz-face*.09,1.54,.28,INK,face>0?0:Math.PI,TEXT)
       })
    }
 }
 // Errand post just inside the entrance. A pickup guest must turn east to Guest care (counter x 7.4..12.4, z 5.1); the counter sign is
 // hidden behind the rock bank from the hall. The north face tells them on the way back that the exit and guest parking are ahead.
 if(!ctx.P.streets){const court=group('signsErrand'),ex=4.6,ez=2.1,top=3.05
  box(ex,1.8,ez,.16,3.6,.16,INK)
  put('post',ex,.17,ez,.28,.34,.28,COURT)
  put('post',ex,.34,ez,.265,.045,.265,'#ffd07a',0,0,0,true)
  box(ex,top,ez,2.1,.62,.16,COURT)
  sign('Pickup · Guest care  ▶',ex,top,ez-.09,2.04,.56,COURT,0,COURT_TEXT)
  sign('Exit · guest parking ahead',ex,top,ez+.09,2.04,.56,COURT,Math.PI,COURT_TEXT)
 }
}
