import {STEP} from './levels.js'

// The blank end of the Attic front wall, between Cuddle Corner and the
// Little Wild canopy. Local Z is distance from the wall into the aisle.
export const terrainSite={x:23.88,y:2*STEP}
const {x,y}=terrainSite
const stop={name:'Archways • Camp or grove?',x,y,z:3.69,yaw:0,pitch:-.194}
const view={from:[x-.105,y+1.953,3.66],to:[x,y+1.199,1.053]}
const brief='Choose Explore store. Sidestep left to guide the orange scout to camp, then right to the grove. Watch for the flag at each stop.'
const navy='#17234a',denim='#22497b',rust='#c24725',gold='#ffae36'
const pine='#114e50',moss='#6aa83d',ivory='#fff1b0'
const packs=['camp','camp','arch','arch','cart','grove']
const prints=packs.map((id,i)=>({
  vendor:'terrain-'+id,x:x-1.574+i*.673-(i===5?.112:0),y:y+.393,z:1.74,
  w:id==='grove'?.42:.63,h:.42
}))

function build({box,solid,label}){
  solid(stop.name,x-2.08,x+2.08,.12,1.775,y,y+3)
  const board=(u,h,v,w,H,d,c)=>box(x+u,y+h,v,w,H,d,c)
  board(0,.074,.884,4,.148,1.512,navy)
  board(0,.153,.943,4.14,.045,1.621,gold)
  board(0,.39,.505,4.089,.464,.691,pine)
  for(const s of [-1,1])board(s*2.029,.399,.927,.073,.467,1.55,denim)
  for(const [i,p] of prints.entries()){
    const c=[denim,rust,moss,pine,moss,pine][i]
    board(p.x-x,.402,p.z-.404,p.w+.021,.457,.802,c)
    board(p.x-x,.394,p.z-.003,p.w+.008,.433,.003,navy)
  }
  board(0,.704,.937,4.16,.158,1.635,navy)
  board(0,.63,.943,4.143,.023,1.631,gold)
  board(0,.794,.937,4.121,.05,1.655,rust)
  label('SIDESTEP TO STEER',x,y+.704,1.758,0,1.454,.125,navy,ivory)
  for(const s of [-1,1]){
    label(s<0?'‹   CAMP':'GROVE   ›',x+s*1.42,y+.704,1.758,0,.771,.121,navy,gold)
    for(const u of [.813,.904,.995,1.868,1.959])board(u*s,.704,1.757,.057,.017,.005,gold)
  }
}

export default {prints,stop,view,brief,build}
