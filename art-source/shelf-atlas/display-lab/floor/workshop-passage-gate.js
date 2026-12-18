import {beam,box,rounded} from './gearbench-parts.js'
import {slab,stone,stud,group,rock,ink,lead,copper,bronze,gilt,quartz,lilac,cream,honey} from './workshop-passage-slate.js'

// Built up from the back of a charcoal roller door. The four amber panes
// share the spacing of the two large and two small eyes in the workshop.
function panes(body,light){
  box(body,ink,0,2804,-252,2316,1048,120)
  for(let j=0;j<8;j++){
    const y=2347+127*j
    box(body,j%2?0x37354b:0x322e47,0,y,-195,2218,115,37)
    box(body,0x585169,0,y+45,-178,2200,10,9)
    box(body,lead,0,y-49,-177,2202,16,14)
  }
  for(const s of [-1,1]){
    box(body,bronze,s*1081,2780,-161,57,983,59)
    box(body,gilt,s*1072,2780,-129,10,978,8)
    for(let j=0;j<5;j++)stud(body,s*1083,2378+j*188,-130,10)
    for(const large of [true,false]){
      const x=s*(large?222:628),y=large?2777:2754
      const w=large?413:338,h=large?334:273
      rounded(body,ink,x,y,-165,w+25,h+27,67,32)
      rounded(body,copper,x,y,-127,w,h,49,23)
      rounded(body,gilt,x,y,-103,w-27,h-27,24,11)
      rounded(body,ink,x,y,-90,w-45,h-46,21,10)
      rounded(light,0xe97518,x,y,-78,w-70,h-70,9,4)
      rounded(light,honey,x,y-4,-72,w-84,h-96,7,3)
      box(light,0xffd353,x,y-h*.161,-66,w-85,h*.197,7)
      box(light,cream,x,y-h*.162,-61,w-85,11,4)
      // Pale oblique reflections and the small brass retaining screws.
      beam(light,0xffef9e,x-102,y+23,x-63,y+61,-65,14,13)
      beam(light,cream,x-71,y+32,x-45,y+58,-64,7,12)
      for(const end of [-1,1])stud(body,x+end*(w/2-15),y,-99,7)
    }
  }
  box(body,bronze,0,2320,-170,2184,64,93)
  box(body,gilt,0,2328,-124,2140,16,8)
  box(body,ink,0,2293,-143,2248,26,69)
  for(let i=-7;i<=7;i++)box(body,copper,i*138,2433,-163,80,9,37)
}

function buttress(body,light,s){
  const outside=s<0?1496:1571
  const levels=[0,362,586,983,1198,1518,1870,2114,2486,2704,3091,3465]
  // Two courses finish differently. At the top the outer shoulder
  // breaks across the lower edge of the shutter track.
  const r=levels.map((h,i)=>[1120+(i*31%85),h,i?h+113*Math.sin(i*2.71+s):0])
  for(let i=0;i<r.length-1;i++){
    const [x,a,b]=r[i],[u,c,d]=r[i+1]
    slab(body,[[s*x,a],[s*outside,b],[s*(outside-i%3*27),d],[s*u,c]],-38-i%3*14,114,rock[(i+2+s)%7],i>6)
  }
  const q=points=>points.map(([x,y])=>[s*x,y])
  slab(body,q([[1129,2305],[1255,2471],[1401,2984],[1191,2835]]),-37,156,rock[4])
  slab(body,q([[1393,2766],[outside,3163],[1404,3590],[1122,3437]]),-23,187,rock[2],true)
  const chain=[[1166,347],[1280,685],[1218,750],[1278,897],[1241,1036],[1380,1275],[1301,1419]]
  for(let i=1;i<chain.length;i++){
    const [x,a]=chain[i-1],[u,b]=chain[i]
    beam(body,ink,s*x,a,s*u,b,-46,29,73)
    beam(light,i%3?quartz:lilac,s*x,a,s*u,b,-9,8,3)
  }
  stone(body,s*1306,1418,-40,90)
  const facets=[[1307,1496],[1216,1735],[1273,1838],[1241,2022],[1410,2245],[1323,2509]]
  for(let i=1;i<facets.length;i++){
    const [x,y]=facets[i-1],[u,v]=facets[i]
    beam(body,copper,s*x,y,s*u,v,-19,22,27)
    beam(light,i%2?gilt:quartz,s*x,y,s*u,v,-10,9,11)
  }
  // Feet of the two rails where the track meets the floor.
  box(body,ink,s*1309,64,-135,388,128,194)
  box(body,copper,s*1309,112,-38,385,18,13)
  box(body,gilt,s*1309,107,-31,381,5,3)
  for(const dx of [-142,142])stud(body,s*1309+dx,52,-38)
}

function crown(body,light){
  // The ridge is asymmetrical, like the chipped rock above the case.
  const foot=[[-1480,3150],[-883,3210],[-268,3090],[208,3202],[788,3137],[1476,3271]]
  const crest=[[-1480,3549],[-864,3812],[-180,3892],[88,3954],[693,3842],[1425,3510]]
  const peaks=[[-1390,3655],[-458,4076],[342,4223],[642,4002],[1068,3930]]
  for(let i=0;i<5;i++){
    slab(body,[foot[i],foot[i+1],crest[i+1],crest[i]],-92,274,rock[i+1],true)
    slab(body,[crest[i],crest[i+1],peaks[i]],-117,286,rock[(i*5+3)%7])
    if(i)slab(body,[peaks[i-1],crest[i],peaks[i]],-158,258,rock[2])
  }
  slab(body,[[-1034,3535],[-406,3647],[72,3914],[-627,3726]],-66,183,rock[2])
  slab(body,[[-371,3691],[92,4073],[336,4205],[30,3840]],-48,208,rock[3])
  slab(body,[[191,3701],[609,3967],[532,3771],[273,3682]],-71,177,rock[5])
  slab(body,[[-298,3712],[119,3930],[208,3951],[-36,3774]],-35,175,quartz)
  beam(light,lilac,-263,3718,175,3937,-35,8,41)
  for(const s of [-1,1]){
    // The lamps sit in metal cowls and face down across the slates.
    const x=862*s
    const frame=group(body,x,3451,-46)
    box(frame,ink,0,30,-40,282,129,117)
    box(frame,copper,0,63,7,261,21,36)
    box(frame,bronze,0,-4,0,258,61,51)
    box(frame,gilt,0,-26,21,247,16,21)
    box(frame,bronze,0,-40,-16,253,38,72)
    for(const k of [-1,1])stud(frame,109*k,12,18,11)
    box(light,0xff9411,x,3394,-63,241,26,79)
    box(light,cream,x,3389,-28,216,20,19)
  }
  for(const s of [-1,1]){
    beam(body,ink,0,3446,s*637,3236,-66,74,100)
    beam(body,copper,0,3446,s*637,3236,-15,33,9)
    beam(light,gilt,0,3446,s*637,3236,-10,8,4)
  }
  stone(body,0,3418,-38,147)
}

export function gate(body,light){
  panes(body,light)
  for(const s of [-1,1])buttress(body,light,s)
  crown(body,light)
}
