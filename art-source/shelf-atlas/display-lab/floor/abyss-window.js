// A bathysphere port at the end of the deep-sea aisle. The little pink
// bells behind the glass repeat the jelly tower beside the boxed toys.
import { STEP } from './curve.js'

const {sin,cos,PI}=Math
const ink='#101943',brass='#bb6925',gold='#ffc34a',milk='#fff4ca'
const aqua='#41edf1',mint='#91fff3',pink='#ff75ad',lilac='#bb90fa'
export function abyssWindow({put,box,ball}){
  const x=-42.4, y=STEP+2.32, z=41.45
  function jewel(u,h,w,d,c,offset=.14){
    put('gem',x+offset,y+h,z+u,.046,d,w,c)
  }
  for(const [r,c,offset] of [[1.87,ink,.025],[1.82,brass,.05],[1.764,gold,.067],[1.69,ink,.083],
    [1.555,aqua,.092],[1.497,'#073864',.106]]){
    put('rod',x+offset,y,z,2*r,.022,2*r,c,0,0,PI/2)
  }
  for(let i=0;i<24;i++){
    const a=i*PI/12
    ball(x+.106,y+1.62*cos(a),z+1.62*sin(a),i%3?.074:.132,i%3?gold:milk)
  }
  // Three jellyfish and the curled tendrils under their skirts.
  for(const [u,h,s,c] of [[-.77,.14,.58,lilac],[-.05,.55,1,pink],[.79,-.08,.55,mint]]){
    put('bead',x+.136,y+h,z+u,.057,.65*s,.945*s,c)
    put('bead',x+.171,y+h-.166*s,z+u,.037,.2*s,1.075*s,ink)
    for(let i=-2;i<=2;i++){
      const v=u+i*.205*s
      put('bead',x+.189,y+h-.17*s,z+v,.047,.2*s,.2*s,i%2?c:milk)
      const len=(.72+.26*sin(i*1.6+1.8))*s
      for(let k=0;k<4;k++){
        const a=.068*sin(k*PI/2)*s,b=.068*sin((k+1)*PI/2)*s
        put('bead',x+.171,y+h-.23*s-len*(k+.5)/4,z+v+(a+b)/2,
          .041,1.38*Math.hypot(len/4,b-a),.067*s,c,-Math.atan2(b-a,len/4))
      }
      jewel(v,h-.238*s-len,.113*s,.218*s,milk,.163)
    }
    for(const sign of [-1,1]){
      put('bead',x+.177,y+h+.014*s,z+u+sign*.168*s,.044,.108*s,.108*s,ink)
      put('bead',x+.2,y+h+.037*s,z+u+sign*.168*s+.012*s,.024,.053*s,.053*s,milk)
    }
  }
  for(let i=0;i<24;i++){
    const a=i*2.399,r=1.21+.174*cos(i*.7)
    jewel(sin(a)*r,cos(a)*r,.045,.11,i%3?aqua:mint)
  }
  for(let j=0;j<6;j++){
    const x=-41.45+1.31*j
    // Shallow ribs below the ceiling leave the full clearance for the fins.
    box(x,STEP+4.98,41.51,.078,.12,8.54,j%2?'#105481':'#0c6d8b')
    for(const z of [39.17,44.41]){
      put('rod',x,STEP+4.89,z,.225,.13,.225,brass)
      ball(x,STEP+4.79,z,.211,mint)
    }
  }
}
