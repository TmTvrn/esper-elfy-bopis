// The shop front glazing and the lanterns that drift above the Luna Line
// platform. The glazing is open onto the surrounding valley.
import { levels, STEP } from './levels.js'

const gold='#ffbd53', ink='#281e48', cream='#fff5bb'
export function windows(scene,{box,ball,put}) {
  // The seed the lanterns drew after the retired skyline and towers.
  let seed=1615744146
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  // The open land, the mountain and the sky beyond are in surroundings.js.
  const roofs=['#b33357','#d77740','#4eb9b5','#7253c8']
  // Over the platform the lanterns climb and drift west on the updraft.
  for(let i=0;i<8;i++){
    const lane=(i-3.5)*5.37,cruise=11.2+rand()*5.6,z=-35-rand()*12
    const lift=Math.abs(lane)<5?Math.max(0,14.8-(z+37.6)-cruise):0
    const x=lane-.24*lift,y=cruise+lift
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4
      put('bead',x+.46*Math.sin(a),y,z+.46*Math.cos(a),.86,2.06,.86,j%2?gold:roofs[i%4])
    }
    for(const sign of [-1,1]) put('rod',x+sign*.33,y-1.13,z,.04,1,.04,gold)
    put('rod',x,y-1.69,z,1,.48,1,ink)
    put('rod',x,y-1.53,z,1.13,.095,1.13,gold)
    for(const k of [-1,0,1]) ball(x+k*.25,y-1.73,z+.47,.13,cream)
  }
  for(const [l,t] of levels.entries()){
    const y=l*STEP, first=l===2?-4:-3,last=[1,0,4][l]
    const left=first*4.4-2.2,right=last*4.4+2.2
    box((-30+left)/2,y+2.7,-.25,30+left,5.4,.5,t.dark)
    box((30+right)/2,y+2.7,-.25,30-right,5.4,.5,t.dark)
    box((left+right)/2,y+4.9,-.25,right-left,1,.49,t.dark)
    for(const [a,b] of (l?[[left,right]]:[[left,-2.15],[2.15,right]])) box((a+b)/2,y+.38,-.25,b-a,.76,.49,t.dark)
    for(let i=first;i<=last;i++){
      if (!l&&!i) continue
      const x=i*4.4
      box(x,y+.74,-.06,4.4,.14,.4,gold)
      box(x,y+4.35,-.06,4.4,.15,.42,gold)
      for(const side of [-1,1]) {
        const u=x+side*2.1
        box(u,y+2.6,-.19,.2,3.6,.5,t.main)
        box(u,y+2.6,.07,.045,3.85,.04,gold)
        box(x+side*1.69,y+3.995,-.08,.13,1.16,.2,gold,0,0,side*.785)
        ball(u,y+3.58,.075,.23,cream)
      }
      box(x,y+1.04,-.13,4.4,.055,.08,gold)
      put('gem',x,y+4.31,.065,.52,.81,.16,t.light)
      ball(x,y+3.9,.075,.11,cream)
    }
  }
}
