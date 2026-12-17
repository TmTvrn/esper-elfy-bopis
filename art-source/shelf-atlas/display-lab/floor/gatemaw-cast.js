// Gatemaw, Gallery 279. The uprights are part of the smile. A deep
// threshold and a dark chamber run the full length of the throat.
import {v,ring,front,sculpt} from './cast-loft.js'

const {sin,cos}=Math
const chert=0x605b51,granite=0x7e7a70,shale=0x49443f,tuff=0x918b7e
const chalk=0xd8d4ca,limestone=0xbfb7a4,moss=0x5a5b2c,peat=0x3a3926
const root=0x552421,sap=0x843936,clay=0x9b4b3d,earth=0x321c1d
const dark=0x0d0a12,ink=0x05050a

export function gatemawCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x*(1+.112*Math.min(1,(321-Math.abs(x))/150)),446-y,z)
  const stone=(p,n,c,i,j)=>vertex(p,c,.78+.28*n.y-.21*n.x+.21*n.z+.38*sin(7*i-3.75*j))
  const arc=(rows,n=5)=>sweep(rows.map(([x,y,z,r,c,w=r])=>[q(x,y,z),r,c,w]),n,front,stone)

  // Begin on the back wall of the throat. Step out around one side,
  // then the other. The throat folds up at the sill and at the lip.
  const rows=[
    [446,124,40,38,-98,0],[440,124,40,41,-100,0],[395,113,37,54,-105,1],
    [333,105,35,56,-100,2],[281,99,34,61,-95,3],[217,105,35,66,-99,4],
    [151,101,56,70,-109,6],[135,98,59,72,-108,7],
    [105,93,49,67,-105,8],[69,85,41,56,-102,9],[12,71,29,29,-92,10]
  ]
  function side(s,[y,w,g,d,b,k]){
    const cut=k>0&&k<=6
    const at=(x,t,z,c,i)=>vertex(q(s*x,y+t,z),c,.88-.14*s+.3*sin(i*2.9+y*.19+s))
    return [
      at(.89*g,k===6?17:k===7?20:0,cut?-24:d-12,k===0?peat:cut?ink:k===7?chalk:tuff,1),
      at(g,k===6?5:k===7?9:0,d-6,k===0?peat:cut?earth:granite,2),
      at(g+6,k===6?-2:0,d,k===0?moss:k===1?limestone:k<8?chalk:limestone,3),
      at(g+15,k===6?-3:0,d-5,k===0?peat:k<3?moss:k<8?limestone:granite,4),
      at(.72*w+6,k===6?9:0,d-24,k===0?moss:k<2?chert:k<7?root:k<9?shale:moss,5),
      at(.84*w,k===6?13:0,d-29,k>1&&k<7?sap:k===1?granite:moss,6),
      at(.94*w,0,d-27,k===0?peat:k===4?peat:granite,7),
      at(w,0,k>5?7:10,k===1?moss:k===8?tuff:chert,8),
      at(w*.96,0,b*.74,k===3?moss:k===6?sap:shale,9),
      at(w*.75,0,b,k===1?peat:k%2?moss:granite,10)
    ]
  }
  loft([[vertex(q(0,446,-40),shale)],...rows.map(row=>{
    const [y,,,d,b,k]=row
    const aperture=k>0&&k<=6
    const middle=vertex(q(0,y+(k===6?30:k===7?34:k===8?9:0),
      aperture?-25:d+(k===7?6:1)),aperture?ink:k===0?shale:k===7?chalk:k<10?limestone:granite)
    const back=vertex(q(0,y,b-5),k===0?peat:k===10?moss:k%3?shale:granite)
    return [middle,...side(1,row),back,...side(-1,row).reverse()]
  }),[vertex(q(-7,8,-31),tuff)]])

  // Angular bridge, projecting nose and a bevel cut under each lid.
  loft([[vertex(q(0,157,59),shale)],...[
    [153,18,69,20,shale],[146,19,74,21,limestone],[120,10,66,17,chalk],
    [76,9,54,15,limestone],[38,15,35,13,tuff]
  ].map(([y,w,z,d,c])=>ring(5,a=>vertex(q(w*sin(a),y+3*sin(a),z+d*cos(a)),
    c,.91+.14*cos(a)-.23*sin(a)))),[vertex(q(-2,21,24),chert)]])
  arc([[-70,137,53,0,chert],[-63,141,68,5,tuff],[-49,154,73,6,limestone],
    [-30,161,75,6,chalk],[0,165,76,6,limestone],[30,161,75,6,chalk],
    [49,154,73,6,limestone],[63,141,68,5,tuff],[70,137,54,0,chert]],5)
  for(const s of [-1,1]){
    const arm=(rows,n)=>arc(rows.map(([x,...rest])=>[s*x,...rest]),n)
    const eye=[[vertex(q(10*s,118,56),shale)]]
    for(const [x,y,z,h] of [[18,111,67,9],[30,105,66,19],[45,102,64,22],[61,108,59,13],[68,114,54,6]]){
      const lid=[[0,-h*.38,shale],[10,-h,tuff],[18,-h*.35,limestone],
        [16,0,dark],[15,h*.27,ink],[11,h*.48,tuff],[0,h*.53,chert]]
      const section=lid.map(([t,k,c])=>vertex(q(s*x,y+k,z+t),c,.91-.13*s))
      eye.push(s<0?section.reverse():section)
    }
    eye.push([vertex(q(s*76,120,45),shale)])
    loft(eye)

    arm([[43,157,72,0,shale],[55,148,78,2.5,earth],[63,140,75,2.4,ink],
      [66,134,73,2.8,shale],[73,136,66,0,shale]],4)

    // Strands of red root are trapped beneath diagonal masonry ties.
    for(const t of [-1,1]){
      arm([[72,153,23+3*t,0,earth],[76+t*4,191,51,11,sap],
        [70-t*6,224,51,10,t>0?clay:root],[70+t*7,262,49,10,sap],
        [71-t*6,305,44,10,t>0?root:clay],[74+t*8,345,42,11,sap],
        [73-t*9,382,33,10,root],[81,406,17+2*t,0,earth]],3)
      arm([[49,t<0?242:259,26,0,shale],[56,t<0?249:262,55,8,granite],
        [84,t<0?216:300,56,9,chert],[99,t<0?203:317,22,0,moss]],4)
    }

    // The same roots run up the back beneath an old stone arch.
    arm([[13,409,-65,0,shale],[31,365,-100,15,peat],[54,284,-102,16,granite],
      [58,175,-101,17,chert],[41,116,-108,18,tuff],[3,79,-103,13,moss],
      [-13,77,-72,0,shale]],4)

    // The hands open in opposite directions. Both thumbs turn up.
    const left=s<0
    arm([[56,154,-33,0,root],[89,152,-20,49,shale],[112,left?158:183,1,33,granite],
      [156,left?176:234,26,22,chert],[180,left?171:239,39,24,tuff],
      [221,left?154:245,66,17,granite],[246,left?143:250,89,0,shale]],5)
    arm([[72,157,-17,0,root],[96,180,11,14,sap],[117,left?173:209,28,12,root],
      [167,left?181:247,43,0,sap]],3)
    const palm=left?127:268
    arm([[198,palm+(left?40:-26),46,0,shale],[221,palm+(left?23:-15),74,17,granite,22],
      [241,palm,94,21,tuff,37],[258,palm,109,16,granite,37],
      [275,palm-4,114,0,chert]],5)
    arm([[229,palm,78,0,chert],[243,palm-23,101,14,tuff],
      [246,palm-55,121,11,granite],[262,palm-70,131,9,tuff],
      [272,palm-71,135,0,shale]],4)
    for(let i=0;i<4;i++){
      const x=257-(left?0:6)*i,y=palm-21+17*i,t=left?-18+7*i:8+13*i
      const reach=left?7*i-i*i:0
      arm([[x-28,y,86+i,0,chert],[x,y,111+i,9,granite],
        [x+33-5*i+reach,y+t*.76+(left?1:5),left?114:131,8,tuff],[x+56-9*i+2*reach,y+t-5,left?117:149,7,granite],
        [x+61-9*i+2*reach,y+t-10,left?119:157,0,chert]],4)
    }
  }
  return finish(1,.6867,.45424)
}
