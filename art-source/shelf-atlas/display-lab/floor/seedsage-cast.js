// Seedsage, Gallery 365. A single golden husk folds in around the
// indigo seeds, leaving a deep split above and below the narrow smile.
import {v,front,ring,sculpt} from './cast-loft.js'

const {cos,sin,PI}=Math
const gold=0xc29647,honey=0xebbc69,ochre=0xa17b42,husk=0x875939
const stone=0x6f6060,wood=0x53362e,red=0x995c3d,amber=0xe49b50
const night=0x1c102d,seed=0x35205e,grape=0x574098,violet=0x7855c7
const light=v(-.54,.68,.49),pos=(x,y,z)=>v(x,622-y,z)
const look=.24

export function seedsageCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const patches=[]
  const paint=(p,n,c)=>vertex(p,c,.74+.39*n.dot(light)+.13*n.z,.095*Math.max(0,n.dot(light))**10)

  // Outer arc, angle to the split, then depth of the shadow behind it.
  const shape=[[529,0,0,0],[497,81,.025,39],[465,112,.15,51],
    [422,149,.44,65],[375,173,.49,65],[319,187,.45,61],
    [266,192,.29,57],[222,189,.13,47],[202,186,.04,39],
    [185,181,.018,26],[159,170,.117,43],[121,149,.31,54],
    [86,120,.4,50],[54,78,.51,40],[29,41,.46,23],[14,0,0,0]]
  function sample(y){
    const i=shape.findIndex(([h])=>h<=y)
    const [h,w,a,d]=shape[i],f=i?(y-h)/(shape[i-1][0]-h):0
    if(!f)return {w,a,d}
    const [,W,A,D]=shape[i-1]
    return {w:w+f*(W-w),a:a+f*(A-a),d:d+f*(D-d)}
  }
  function local(x,y,z){
    const X=x*cos(look)+z*sin(look),Z=z*cos(look)-x*sin(look)
    return pos(304+X-Math.max(0,119-y)*.19,y-X*.11,-23+Z)
  }
  function surface(t,y){
    const {w}=sample(y)
    return local(w*sin(t),y,.94*w*cos(t))
  }
  const half=8,N=2*half
  const rows=shape.map(([y,w,a,d],i)=>{
    if(!w)return [vertex(local(0,y,0),i?honey:wood)]
    const arc=[a,a+.065,a+.405,a+.969,1.57,1.91,2.34,2.74,PI]
    const outer=Array.from({length:N+1},(_,j)=>{
      if(i===10&&(j===2||j===N-2))return
      const t=j<=half?arc[j]:-arc[N-j]
      const n=v(sin(t+look),(.43-y/608)*1.81,cos(t+look)).normalize()
      const age=sin(i*1.9+j*2.14)+cos(i*.62-j*1.07)
      const c=age>.76?stone:age<-.79?honey:age<.1?gold:ochre
      return paint(surface(t,y),n,j===0||j===N?honey:c)
    })
    const x=w*sin(a),z=w*.94*cos(a)
    const recess=[[-.98,.25,ochre],[-.9,1,wood],[0,1,night],[.9,1,wood],[.98,.25,husk]]
    return outer.concat(recess.map(([f,h,c])=>vertex(local(f*x,y,z-h*d),c)))
  })

  // Shape the eyelids in the outer skin and close the sockets with a tilted
  // purple lens. The eight points wind around each curved recess.
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i],n=Math.max(a.length,b.length)
    for(let j=0;j<n;j++){
      if((i===10||i===11)&&[1,2,N-3,N-2].includes(j))continue
      const k=(j+1)%n
      if(a.length>1)patches.push(a[j],a[k],b[j%b.length])
      if(b.length>1)patches.push(a[k%a.length],b[k],b[j])
    }
  }
  for(const sign of [-1,1]){
    const j=sign>0?2:N-2
    const rim=[rows[10][j+1],rows[11][j+1],rows[11][j],rows[11][j-1],
      rows[10][j-1],rows[9][j-1],rows[9][j],rows[9][j+1]]
    const outline=[[.876,154],[.911,139],[.62,152],[.405,157],
      [.28,158],[.41,169],[.55,176],[.76,169]]
    function eye(a,y,d){
      const p=surface(sign*a,y)
      return p.add(v(sin(look+sign*a)*d,0,cos(look+sign*a)*d))
    }
    loft([rim,...[[1,-3,ochre],[.91,-6,night],[.63,-8,seed]].map(([f,d,c])=>
      ring(8,(_,k)=>{
        const [a,y]=outline[sign>0?k:(12-k)%8]
        return vertex(eye(.56+(a-.56)*f,162+(y-162)*f,d),c,y>165?1.25:.79)
      })),[vertex(eye(.56,162,-7),seed)]])
  }

  // A thin strip joins the two rims of the pod across the expression.
  loft([[202,0,0,ochre],[198,22,8,gold],[187,39,13,honey],
    [175,25,11,gold],[168,0,0,honey]].map(([y,w,d,c])=>w?
    ring(10,a=>vertex(local(w*sin(a),y,162+d*cos(a)),c)):[vertex(local(0,y,160),c)]))
  sweep([[-43,179,161,0],[-30,185,171,3],[-7,188,175,4],[23,187,173,4],
    [36,184,169,3],[44,178,164,0]].map(([x,y,z,r])=>[local(x,y,z),r,night]),6)

  function kernel(x,y,r){
    const {w,a}=sample(y)
    const z=w*.94*cos(a)-r*.79-(y<150?13:9)
    loft([[-1,0,night],[-.62,.77,seed],[0,1,seed],[.65,.75,grape],[1,0,seed]]
      .map(([h,t,c])=>t?ring(6,b=>{
        const n=v(sin(b),h,cos(b)).normalize()
        const p=local(x+t*r*sin(b),y-h*r*1.22,z+t*r*cos(b))
        return vertex(p,h>0&&n.z>.4?violet:c,.71+.38*n.dot(light),.072*Math.max(0,n.dot(light))**6)
      }):[vertex(local(x,y-h*r*1.22,z),c)]))
  }
  for(const [y,n,r] of [[50,2,17],[81,3,20],[115,3,18],[142,1,20],
    [227,1,21],[264,3,22],[306,4,24],[351,4,24],[395,4,23],[436,3,20],[459,1,17]]){
    for(let i=0;i<n;i++)kernel((i-(n-1)/2)*r*(y<150?1.44:1.60),y+4*sin(i*3.9),r)
  }

  // The near forearm and lower shin pass in front of their partners.
  const limb=(...rows)=>sweep(rows.map(([x,y,z,...r])=>[pos(x,y,z),...r]),8,front,
    (p,n,c,i,j)=>paint(p,n,(j===2&&i===3)||(i===2&&j===1)?stone:c))
  limb([423,260,37,0,wood],[471,279,71,34,ochre],[484,304,94,41,gold],
    [459,328,129,33,husk],[408,325,157,28,ochre],[331,300,174,22,gold],
    [281,294,171,21,stone],[264,303,167,0,wood])
  limb([213,259,64,0,wood],[224,277,115,35,husk],[242,302,156,36,gold],
    [279,335,202,34,ochre],[317,331,219,30,honey],[390,311,209,25,gold],
    [445,290,171,21,ochre],[466,282,149,0,husk])

  // Ten dry pointed sepals alternate over and under the hips.
  for(let j=0;j<10;j++){
    const t=2*PI*j/10-.17,H=j%2?13:0
    const leaf=(x,y,z)=>pos(304+x*cos(t)+z*sin(t),y+H+47*cos(t),-14+z*cos(t)-x*sin(t))
    sweep([[leaf(0,420,72),0,wood],[leaf(0,397,126),12,husk,48],
      [leaf(6,391,179),13,j%2?ochre:red,65],[leaf(14,407,214),10,j%2?red:amber,43],
      [leaf(26,457,242),0,gold]],6,v(0,1,0),paint)
  }
  limb([296,486,11,0,wood],[257,506,8,34,wood],[222,514,9,41,stone],
    [199,524,14,35,ochre],[184,529,18,0,wood])
  limb([189,528,16,0,wood],[209,528,27,36,ochre],[253,540,46,38,gold],
    [331,556,58,29,ochre],[373,570,53,24,stone],[404,572,46,0,wood])
  limb([338,475,11,0,wood],[378,517,21,29,ochre],[417,514,54,41,gold],
    [426,526,97,37,husk],[380,538,121,35,ochre],[309,556,129,31,gold],
    [271,576,120,23,ochre],[247,585,117,16,stone],[233,590,118,0,wood])
  loft([[622,220,0,0,wood],[622,220,16,15,stone],[605,225,34,32,stone],
    [582,243,33,31,ochre],[565,261,20,20,ochre],[548,282,0,0,gold]].map(([y,x,w,d,c])=>w?
      ring(8,a=>paint(pos(x+w*sin(a),y,117+d*cos(a)),v(sin(a),-.15,cos(a)),c)):
      [vertex(pos(x,y,117),c)]))
  const geo=finish(.78784227,1,.7842294)
  geo.setIndex([...geo.index.array,...patches])
  return geo
}
