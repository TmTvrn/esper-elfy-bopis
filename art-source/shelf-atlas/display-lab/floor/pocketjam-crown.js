// The blue and gold players each get a three-note call. Five suspended
// plates swing from their own hooks, with the gem clear of its neighbour.
import {Color,Group,InstancedMesh,MeshBasicMaterial,OctahedronGeometry} from 'three'
import {bead,box,disc,merge,panel,rounded,step} from './gearbench-parts.js'
import {instance,jewel,tube} from './pocketjam-parts.js'
import {chime} from './noise-band.js'

const blue=0x0a32b1,night=0x10193e,brass=0xd79021,gold=0xffbf24,cream=0xffef9a
export const gems=[0xff3254,0x21eaff,0xffb72b,0xcd45ff,0x50f360]
const phrases=[[1,3,0],[2,4,1],[3,0,2],[1,2,4],[4,0,3],[2,1,0]]
const peaks=[344,399,449,399,344],span=i=>(i-2)*180
const {sin}=Math
const pattern=keys=>keys.flatMap((key,i)=>chime(key,i*.319))

export function crownGame(band){
  let round=0
  const state={playing:false,hand:0,index:0,keys:[...band.crown],won:false}
  function start(){
    if(!state.playing){
      Object.assign(state,{playing:true,hand:0,index:0,keys:phrases[round],won:false})
    }
    return pattern(state.keys)
  }
  function hit(i){
    const {hand,playing}=state,notes=chime(i)
    band.crown=[...band.crown.slice(1),i]
    if(!playing){
      state.hand=1-hand
      state.keys=[...band.crown]
      state.won=false
      return {notes,hand}
    }
    const ok=i===state.keys[state.index]
    if(!ok){
      state.index=0
      notes.push([-12,.136,.127,.134,526])
      return {notes,hand,ok}
    }
    if(++state.index===3){
      round=(round+1)%phrases.length
      if(!hand){
        Object.assign(state,{hand:1,keys:phrases[round],index:0})
        for(const [s,t,...tail] of pattern(state.keys))notes.push([s,t+.43,...tail])
      }else{
        state.playing=false
        state.won=true
        notes.push([12,.124,.492,.199,3010],[19,.277,.615,.214,3450])
      }
    }
    return {notes,hand,ok}
  }
  return {state,start,hit}
}

function arch(g){
  rounded(g,night,0,51,-6,1013,102,139,19)
  rounded(g,blue,0,58,48,994,74,42,17)
  for(const y of [16,108])rounded(g,gold,0,y,59,1006,12,44,5)
  for(const [z,r,c] of [[-32,23,blue],[-9,7,gold]]){
    tube(g,c,[[-477,96,z],[-475,322,z],[-344,464,z],[0,523,z],
      [346,464,z],[475,322,z],[477,96,z]],r,32)
  }
  for(let i=0;i<5;i++){
    const x=span(i),top=peaks[i],reach=[462,509,524,509,462][i]
    box(g,brass,x,(reach+top)/2,-28,6,reach-top,8)
    bead(g,cream,x,top+10,-28,12,12,12)
  }
  for(const x of [-457,457])jewel(g,gold,x,199,-22,18)
  rounded(g,night,0,63,78,234,75,20,9)
}
function plate(i){
  const g=new Group(),h=peaks[i]-162
  panel(g,brass,[[0,0],[-62,-h],[62,-h]],0,21,3)
  panel(g,gold,[[0,-6],[-58,-h+4],[7,-h+4]],12,5,2)
  panel(g,cream,[[0,-18],[-9,-h+7],[2,-h+7]],16,3,1)
  bead(g,cream,0,0,0,17,17,17)
  const y=-h+55
  jewel(g,night,0,y,22,36)
  jewel(g,gems[i],0,y,36,29)
  bead(g,0xffffff,-7,y+8,50,4,7,3)
  const p=merge('Chime plate '+(i+1),g,74)
  p.position.set(span(i),peaks[i],-28)
  return p
}
function mallet(s){
  const g=new Group(),paint=s<0?0x296aff:gold
  rounded(g,cream,s*91,0,0,154,12,16,5)
  rounded(g,paint,s*141,0,0,61,25,23,7)
  bead(g,paint,0,0,0,32,32,32)
  disc(g,cream,0,0,29,13,6)
  return merge(s<0?'Blue mallet':'Gold mallet',g,53)
}
export function crown(badge){
  const root=new Group(),stand=new Group(),mark=badge('crown',156,84)
  arch(stand)
  const plates=peaks.map((_,i)=>plate(i)),hands=[mallet(-1),mallet(1)]
  mark.position.set(0,491,46)
  const memory=new InstancedMesh(new OctahedronGeometry(21),new MeshBasicMaterial(),3)
  memory.name='Chime call'
  memory.frustumCulled=false
  root.add(merge('Cobalt arch',stand,57),mark,...hands,...plates,memory)
  const stamps=peaks.map(()=>-3)
  let hits=[],last=-3,active=0,target=0,wrong=false
  function strike(key,hand,t,miss=false){
    active=hand;target=key;last=t;stamps[key]=t;wrong=miss
  }
  function sequence(keys,hand,at){
    hits=keys.map((key,i)=>({key,hand,at:at+.319*i}))
  }
  function pose(t,state,reduced){
    while(hits.length&&hits[0].at<=t){
      const {key,hand,at}=hits.shift()
      strike(key,hand,at)
    }
    for(const [i,p] of plates.entries()){
      const dt=t-stamps[i]
      p.rotation.x=reduced?0:sin(27*dt)*.199*Math.exp(-4.3*dt)
      const flash=reduced?Number(target===i&&last>=0):1-step(0,.43,dt)
      p.material.emissive.setHex(target===i&&wrong?0xff1700:gems[i]).multiplyScalar(.25*flash)
    }
    for(const [i,p] of hands.entries()){
      const dt=t-last,hit=i===active&&!reduced?step(0,.089,dt)*(1-step(.128,.307,dt)):0
      const s=i?1:-1
      p.position.set(s*220*(1-hit)+span(target)*hit,61+165*hit,94-36*hit)
      p.rotation.set(-.448*hit,0,-s*1.326*hit)
      p.scale.setScalar(state.playing&&state.hand===i?1.13:1)
    }
    for(const [i,n] of state.keys.entries()){
      const yes=state.won||state.playing&&i<state.index
      instance(memory,i,(i-1)*68,63,104,yes?1.19:1)
      memory.setColorAt(i,new Color(yes?cream:gems[n]))
    }
    memory.instanceColor.needsUpdate=true
  }
  function reset(){
    stamps.fill(-3)
    last=-3
    hits=[]
    wrong=false
  }
  return {root,pose,sequence,strike,reset,cancel:()=>{hits=[]}}
}
