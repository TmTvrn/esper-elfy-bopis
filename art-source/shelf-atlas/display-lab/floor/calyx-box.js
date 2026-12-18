import {Shape,ShapeGeometry,Path} from 'three'
import {group,bead,make,gather,hoop,wire,hub,turn,sin,cos,PI,sixth,full} from './calyx-metal.js'
import {finish} from './calyx-studio.js'

function slot(g,m){
  const aperture=new Path()
  aperture.moveTo(-10,-1.91)
  aperture.lineTo(10,-1.91)
  aperture.absarc(10,0,1.91,-PI/2,PI/2,false)
  aperture.lineTo(-10,1.91)
  aperture.absarc(-10,0,1.91,PI/2,1.5*PI,false)
  const top=new Shape().absarc(0,0,20.35,0,full,false)
  top.holes.push(aperture)
  make(g,m.velvet,new ShapeGeometry(top,36),0,-4.6).rotation.x=-PI/2
  const edge=aperture.getPoints(12).slice(0,-1)
  wire(g,m.night,edge.map(({x,y})=>[x,-4.78,y]),.38,72,true)
  wire(g,m.rose,edge.map(({x,y})=>[x,-4.66,y*1.24]),.13,72,true)
  hub(g,m.night,0,-22.7,0,19,1)
}
function body(m){
  const g=group(null,'Mulberry lacquer')
  turn(g,m.wine,[[0,-23],[16,-23],[19,-22.92],[20.5,-22.3],[21.62,-21.35],
    [22.18,-20.36],[22.52,-18.94],[22.71,-16.52],[22.69,-13.7],[22.42,-12.45],
    [21.82,-10.5],[21.03,-9.14],[20.43,-8.78],[20.33,-4.79],[19.6,-4.56],[19.6,-22],[0,-22]])
  for(const [r,y,w,tint] of [
    [20.2,-4.7,.37,m.copper],[20.61,-5.2,.27,m.gold],[20.46,-6.1,.73,m.rose],
    [20.56,-7,.25,m.gold],[20.64,-8.41,.38,m.shadow],[21.41,-9.7,.37,m.copper],
    [22.74,-14.61,.155,m.rose],[22.75,-15.1,.12,m.shadow],
    [22.02,-20.79,.42,m.copper],[21.26,-21.75,.13,m.gold]
  ])hoop(g,tint,r,w,y)
  // The milled copper band catches narrow vertical reflections.
  const tooth=group(null,'Flute')
  hub(tooth,m.copper,0,-7.84,20.69,.21,1.14)
  for(let k=0;k<168;k++){
    const t=tooth.clone()
    t.rotation.y=k*full/168
    g.add(t)
  }
  slot(g,m)
  for(const y of [13.8,18.9])hoop(g,m.copper,y,.093,-4.55)
  for(let i=0;i<6;i++){
    const leg=group(g,'Copper foot')
    leg.rotation.y=i*sixth
    for(const s of [-1,1]){
      wire(leg,m.copper,[[s*3,-21.26,19.6],[s*1,-22,21.7],[0,-23.98,23.27],
        [s*.7,-24.23,23.56]],.46)
      wire(leg,m.rose,[[s*2.6,-21.96,18.55],[s*1.1,-22.55,20.8],[0,-23.98,23.27]],.62)
    }
    bead(leg,m.gold,0,-24.23,23.54,.94,.45,.84)
    // The ring is indexed on six spring-loaded studs inside the velvet.
    hub(leg,m.shadow,0,-4.37,16.41,1.21,.38)
    hub(leg,m.copper,0,-4.1,16.41,.94,.25)
    bead(leg,m.pearl,0,-3.96,16.41,.55,.18,.55)
  }
  // Two narrow wishbones hold up the outside orbit.
  for(const s of [-1,1]){
    for(const j of [-1,1])
      wire(g,m.copper,[[s*20.82,-11.32,j*2.82],[s*24.13,-9.53,j*1.48],
        [s*28.6,-3.9,j*.72],[s*29.3,-1.25,0]],.41,22)
    hub(g,m.rose,s*29.3,-.2,0,.52,2.69)
    bead(g,m.gold,s*29.3,1.02,0,.77)
  }
  // Pearl and amethyst ends of the writing wand from Aster Duet.
  bead(g,m.shadow,0,-17.74,22.43,7.71,1.59,.59)
  hub(g,m.copper,0,-17.7,23.01,.49,8.71,'x')
  for(const s of [-1,1]){
    hub(g,m.gold,s*3.99,-17.7,23.01,.72,.48,'x')
    bead(g,s===1?finish('pearl',0xb591fa):m.pearl,5*s,-17.7,23,1.41,.76,.74)
  }
  return gather(g)
}
export function jewelBox(m){
  const root=body(m)
  const loop=group(root,'Six moon dial')
  const track=group(loop,'Tilted orbit',0,1,0)
  track.rotation.x=.133
  hoop(track,m.copper,29.3,.41)
  hoop(track,m.gold,29.32,.112,.37)
  for(let i=0;i<36;i++){
    const t=i*PI/18
    bead(track,m.gold,29.3*sin(t),0,29.3*cos(t),i%6?.32:.73)
  }
  gather(track)
  // The travelling peach satellite rides an inside hairline. Its
  // C-shaped clutch passes below the three moon settings as it chimes.
  const runner=group(track,'Follower')
  hoop(runner,m.rose,26.71,.19,-.79)
  for(const x of [-1,1])wire(runner,m.gold,[[x*26.71,-.79,0],[x*28,-.61,0],[x*29.3,0,0]],.19)
  gather(runner)
  const rider=group(track,'Chime hand')
  const ear=hoop(rider,m.copper,.84,.24,-.79,0,26.71,1.61*PI)
  ear.rotation.set(.42,PI/2,0,'YXZ')
  hub(rider,m.rose,0,-1.91,26.71,.26,1.35)
  const moon=finish('pearl',0xff9953)
  bead(rider,moon,0,-3.32,26.71,1.24)
  bead(rider,m.pearl,.53,-2.59,27.43,.23)
  gather(rider)
  return {root,loop,track,rider,moon}
}
