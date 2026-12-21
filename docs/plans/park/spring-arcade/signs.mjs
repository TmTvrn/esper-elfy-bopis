// Wayfinding, guide §2 and §18 "always clear where to go next". Every court gets a name,
// a glyph and a compass letter, and a two-faced finger post pointing to the next landmarks.
// Arrows are computed from the reader's facing direction, so both faces stay correct.
// Signs are self-lit blockout plates (accent layer at night) with at least 60 L* contrast.
import {ctx} from './model.mjs'
const D=ctx.D
const INK='#1d1a33', TEXT='#ffe7b0', COURT='#2c5560', COURT_TEXT='#e9fff4'
const post={Spindle:[-11.2,12.3],Sundial:[17.4,11.2],Seed:[4.2,46.2]}
const glyph={Spindle:'✦',Sundial:'☼',Seed:'●'}
// Next landmarks per level, by plan position. Names are the room and show names on the drawings.
const goals={
 '0':[['Tidekeeper',0,28],['Goo Sluice',-34,22],['Grin Theatre',-30,58],['Star Post',-17,1.4],['Fossil Dig',-11,57],['Skiff Works',27,56],['Train',38.6,18],['Exit',0,1.4]],
 '1':[['Tidekeeper',0,28],['Canopy dining',3,4],['Clock Garden',-31,45],['Midway',33,29],['Figure Vault',10,52],['Listening Room',-13,60]],
 '2':[['Tidekeeper',0,28],['High Orchard',30,43],['Crystal Choir',-31,44],['Cloud Room',-33,26],['Opal Atelier',33,29],['Paper houses',0,4]]
}
// Reader faces plan north on the south face and plan south on the north face.
function arrow(dx,dz,face){
 const ahead=face*dz, right=face*dx
 if(Math.abs(ahead)>=Math.abs(right)*1.7)return ahead>0?'↑':'↓'
 if(Math.abs(right)>=Math.abs(ahead)*1.7)return right>0?'→':'←'
 return ahead>0?(right>0?'↗':'↖'):(right>0?'↘':'↙')
}
export function signs(){
 const {box,sign,group}=ctx
 for(const [l,x,z,name] of D.clearings){
    if(!goals[l])continue
    group('signs'+l)
    const y=D.levels[l]
    // Post positions sit off the court centre, away from the spring's glass edge (14.2 m
    // radius), the turning circle, benches and the north lift doors.
    const [px,pz]=post[name]
    for(const it of D.items)if(it.l===l&&it.solid){
      const [bx,bz,bw,bd]=it.b
      if(px>bx-.4&&px<bx+bw+.4&&pz>bz-.4&&pz<bz+bd+.4)throw Error(`Post ${name}${l} hits ${it.k} ${it.tag||''}`)
    }
    box(px,y+1.6,pz,.16,3.2,.16,INK)
    // Court plate: glyph, name and level, read from both sides.
    const head=`${glyph[name]||''} ${name} court · ${'SLA'[+l]}${l}`
    for(const face of [1,-1])sign(head,px,y+3.05,pz-face*.09,2.3,.5,COURT,face>0?0:Math.PI,COURT_TEXT)
    // Three nearest-first fingers per face, excluding the court it stands in.
    const list=goals[l].map(([n,gx,gz])=>[n,gx-px,gz-pz,Math.hypot(gx-px,gz-pz)])
       .filter(g=>g[3]>6).sort((a,b)=>a[3]-b[3])
    for(const face of [1,-1]){
       list.slice(0,4).forEach(([n,dx,dz],i)=>sign(`${arrow(dx,dz,face)} ${n}`,px,y+2.55-i*.38,pz-face*.09,2,.32,INK,face>0?0:Math.PI,TEXT))
    }
 }
}
