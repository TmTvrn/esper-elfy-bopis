// Each ratchet has its own detent. A turn may queue while the other
// one moves, but a passing pair only counts once both have come to rest.
import {editions} from './reelroom-edition.js'

const speed=[.62,.51]
export const wrap=(i,n=editions)=>(i%n+n)%n
export const initial=()=>({furniture:0,window:1,found:[]})
export const same=s=>s.furniture===s.window
export function roomState({start=initial(),count=editions,still=false,change=()=>{},move=()=>{}}={}){
  const axes=['furniture','window'],queue=[[],[]],turning=[null,null]
  const here=[start.furniture,start.window]
  const found=new Set(start.found)
  const state=()=>({furniture:here[0],window:here[1],found:[...found]})
  const active=()=>turning.some(Boolean)
  function stopped(){
    const earned=here[0]===here[1]&&!found.has(here[0])
    if(earned)found.add(here[0])
    change(state(),earned)
  }
  function pose(axis,t){
    const job=turning[axis]
    const eased=t*t*(3-2*t)
    move(axis,here[axis],job.next,job.sign,eased)
    if(t!==1)return
    here[axis]=job.next
    turning[axis]=null
    if(queue[axis].length)turn(axis,queue[axis].shift())
    if(!active())stopped()
  }
  function turn(axis,sign=1){
    if(!axes[axis]||Math.abs(sign)!==1)return false
    if(turning[axis]){
      if(queue[axis].length===2)return false
      queue[axis].push(sign)
      return true
    }
    turning[axis]={next:wrap(here[axis]+sign,count),sign,age:0}
    pose(axis,still?1:0)
    return true
  }
  function step(dt){
    for(const [i,job] of turning.entries()){
      if(!job)continue
      job.age+=dt
      pose(i,Math.min(1,job.age/speed[i]))
    }
  }
  function set(s){
    here[0]=s.furniture
    here[1]=s.window
    found.clear()
    for(const i of s.found)found.add(i)
    for(const i of [0,1]){
      turning[i]=null
      queue[i].length=0
    }
  }
  // A transfer between shelf and close-up can arrive before the next
  // draw. Finish each requested click before handing the position over.
  function finish(){while(active())step(1)}
  return {state,turn,step,active,set,finish}
}
