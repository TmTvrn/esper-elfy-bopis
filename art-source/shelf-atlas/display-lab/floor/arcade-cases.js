// Use the same Z-Pix games, covers and side panels as bay 10. A minus
// sign is a second copy turned spine-out. Glowout has no printed spine.
import {games,gameSheet,publishers} from './game-shelf.js'
import {STEP} from './levels.js'

const volumes=new Map(games.map(g=>[Number(g.key),g]))
const terminals=[
  [[20,19,31,32,-32],[15,19,20,21,32]],
  [[14,-14,15,21,33],[16,18,17,-16,20]],
  [[16,18,17,-18,31],[33,19,31,-31,32]]
]
const releases=[
  [32,31,-31,20,19,17,16,18,-18,21,33,14,15],
  [31,32],
  [16,18,17,33,-33,15,14,-14,21,19,20,31,32],
  [21,14,15,33,20,-20,31,32,19,18,-18,17,16]
]
const handhelds=[
  [16,18,17,20,31,19,32,14,33,15,21],
  [14,15,21,33,16,17,18,31,20,19,32]
]
const ratio=p=>p.crop[2]/p.crop[3]
function edition(number){
  const game=volumes.get(Math.abs(number)),isSpine=number<0
  const panel=isSpine?game.spine:game.cover
  const side=isSpine?game.cover:game.spine
  return {aspect:ratio(panel),depth:side?ratio(side):.129,
    print:{...panel,img:gameSheet,title:game.title,game,isSpine}}
}
export function gameCases({block,face,sign}){
  function row(list,x,shelf,z,dir,span,height,first,labels=false){
    const books=list.map(edition)
    const total=books.reduce((sum,b)=>sum+b.aspect,0)
    const h=Math.min(height,(span-.017*books.length)/total)
    const gap=(span-h*total)/books.length
    let left=-span*.5,start=left
    for(const [i,{aspect,depth,print}] of books.entries()){
      const {ink,foil,name}=publishers[print.game.imprint]
      const w=h*aspect,d=h*depth+.008
      const a=x+dir*(left+(w+gap)*.5),y=shelf+h*.5+.004
      const front=z-dir*[.007,0,.012,.004][(i+first)%4]
      // A separate shell carries the publisher ink all the way to the
      // back. Keep the printed panel mounted when shoppers press B.
      block(a,y,front-dir*d*.5,w+.008,h+.008,d,ink)
      block(a,y+h*.5+.002,front-dir*.006,w+.004,.004,.012,foil)
      face?.(a,STEP+y,front+dir*.0015,dir===1?0:Math.PI,w,h,first+i,print)
      left+=w+gap
      if(labels&&print.game.imprint!==books[i+1]?.print.game.imprint){
        const cx=x+(start+left)*.5
        block(cx,shelf-.027,31.952,left-start-.013,.05,.018,ink)
        sign(name.toUpperCase(),cx,shelf-.027,31.963,.445,.039,ink,foil,0)
        start=left
      }
    }
  }
  function kiosk(k,j,x,y,z){
    row(terminals[k][j],x,y+.0215,z-.421,-1,1.162,.292,10*k+j*5)
  }
  function reverse(j,y){
    if(j===1){
      for(const [i,id] of releases[j].entries())
        row([id],4.75+(i?1:-1)*6*.289,y+.0275,31.922,1,.293,.381,43+12*i)
    }else row(releases[j],4.75,y+.0275,31.922,1,3.814,.386,30+j*13,true)
  }
  function handheld(j,y){
    row(handhelds[j],-4.75,y+.0295,30.045,-1,3.303,.345,82+j*11)
    // Two chunky cartridge bookends flank the smaller cases.
    for(const s of [-1,1]){
      const x=-4.75+s*1.796,c=s<0?'#d8406b':'#1ab2a5'
      block(x,y+.179,30.161,.246,.296,.202,'#181534')
      block(x,y+.203,30.056,.211,.205,.014,c)
      block(x,y+.212,30.047,.172,.165,.008,'#24183e')
      sign('Z-PIX',x,y+.249,30.04,.15,.047,'#24183e','#fff6ce')
      sign('64',x,y+.173,30.04,.113,.071,'#24183e',c)
      for(let k=-2;k<=2;k++)block(x+k*.035,y+.069,30.053,.022,.042,.017,'#f3a748')
    }
  }
  return {kiosk,reverse,handheld}
}
