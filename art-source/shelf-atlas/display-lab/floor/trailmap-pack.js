import {CatmullRomCurve3,Group,Vector3} from 'three'
import {amber,bead,box,chime,cream,disc,hoop,midnight,mould,orange,panel,rounded,rust,sky,step,wire} from './fieldclub-moulds.js'

const ochre=0xf48b19,terra=0xba421a,olive=0x796125,blue=0x0061a0
const valley=new CatmullRomCurve3([[215,183],[185,250],[118,298],[-37,313],[-64,342],
  [0,401],[-112,449],[-132,481]].map(([x,y])=>new Vector3(x,y,140)))
const river=valley.getPoints(24)
export function daypack(plate){
  const root=new Group()
  mould(root,'Ravine • sandstone harness',g=>{
    for(const s of [-1,1]){
      wire(g,0x5d3d20,41,[[214*s,101,-116],[296*s,198,-202],[322*s,435,-221],
        [248*s,582,-163],[143*s,633,-124]],16)
      wire(g,orange,11,[[245*s,571,-120],[287*s,535,-151],[334*s,412,-175],[300*s,205,-173]])
      rounded(g,olive,s*253,173,-15,118,201,155,21)
      rounded(g,midnight,s*274,291,-15,96,74,173,18)
      box(g,amber,s*277,293,78,69,43,17)
      box(g,olive,s*277,293,88,43,19,7)
    }
    wire(g,olive,25,[[-72,622,-67],[-60,713,-61],[0,751,-61],[64,718,-64],[74,622,-67]])
    const body=[[-198,15],[-253,75],[-258,441],[-208,574],[-107,638],[91,654],
      [167,617],[231,532],[255,396],[260,82],[196,15]]
    panel(g,0x512820,body,-66,190,15)
    panel(g,orange,body,32,28,14)
    wire(g,amber,11,[[-245,312,52],[-214,501,52],[-119,585,52],[46,622,52],[177,568,52],[227,442,52]],17)
    disc(g,terra,-106,499,58,102,22)
    disc(g,midnight,-106,499,77,69,23)
    hoop(g,ochre,-106,499,91,70,14)
    disc(g,rust,184,423,65,47,28)
    disc(g,0x442425,184,423,87,28,27)
    wire(g,ochre,21,[[-79,441,94],[46,482,94],[133,511,94],[192,493,94],[225,445,94]])
    wire(g,terra,24,[[32,354,86],[137,403,86],[213,375,86],[241,331,86]])
    wire(g,amber,8,[[41,367,112],[129,411,112],[217,389,112]])
    for(let i=0;i<4;i++)bead(g,ochre,115,529+i*16,62,49-i*12,19,22)
  })
  const pocket=mould(root,'Ravine • canyon pocket',g=>{
    const edge=river.map(p=>[p.x,p.y])
    panel(g,terra,[[-239,65],[-197,18],[197,18],[249,64],[245,130],...edge,
      [-188,444],[-235,357]],108,34,11)
    panel(g,rust,[[-218,87],[-184,184],[-91,221],[155,190],[226,141],[219,92],
      [178,59],[-177,59]],135,23,9)
    wire(g,orange,31,[[-201,322,146],[-156,386,146],[-73,395,146]])
    wire(g,ochre,9,[[-224,351,164],[-152,406,164],[-78,412,164]])
    wire(g,orange,16,[[-221,232,149],[-124,285,149],[43,259,149],[153,241,149]])
    wire(g,cream,4,[[-189,139,158],[-148,192,158],[-73,204,158],[104,172,158],[193,130,158]])
    rounded(g,olive,0,48,114,431,95,91,23)
    const route=river.map(p=>p.toArray())
    wire(g,midnight,29,route,32)
    wire(g,blue,22,route.map(([x,y,z])=>[x,y,z+15]),32)
    wire(g,sky,10,route.map(([x,y,z])=>[x,y,z+28]),32)
    for(const [i,p] of river.entries())if(i%2===0){
      const a=valley.getTangent(i/24)
      box(g,cream,p.x+13*a.y,p.y-13*a.x,176,9,5,7).rotation.z=Math.atan2(a.y,a.x)
    }
    const logo=[[-93,168,169],[-73,151,169],[-111,137,169],[-116,123,169],[-70,114,169]]
    wire(g,amber,13,logo)
    wire(g,blue,8,logo.map(([x,y])=>[x,y,178]))
  })
  const pull=mould(pocket,'Ravine • brass slider',g=>{
    rounded(g,0xc4ab74,0,0,46,42,62,24,9)
    box(g,0x683f23,0,-3,58,15,31,5)
    hoop(g,amber,0,-23,63,15,6)
    wire(g,cream,7,[[0,-41,68],[13,-81,74],[24,-99,77],[21,-123,80]])
    bead(g,amber,20,-108,79,16,15,17)
  })
  const book=mould(root,'Ravine • pocket insert',g=>{
    rounded(g,0x961928,0,0,0,202,292,15,6)
    box(g,cream,0,0,8,187,277,7)
  })
  const cover=plate('cover',178,261,1)
  cover.position.z=13
  book.add(cover)
  function pose(s,t){
    const time=s?t:1.44-t
    const u=step(.025,.926,time),open=step(.758,1.13,time),lift=step(.949,1.417,time)
    valley.getPointAt(u,pull.position)
    const a=valley.getTangentAt(u)
    pull.rotation.z=-Math.atan2(a.x,a.y)*.502
    pocket.rotation.x=.237*open
    book.position.set(-32+118*lift,166+295*lift,65+57*lift)
    book.rotation.z=-.095*lift
  }
  return {root,preview:1,duration:1.45,pose,notes:s=>chime(s?[247,294,349,440,523]:[523,349,294],.172,906)}
}
