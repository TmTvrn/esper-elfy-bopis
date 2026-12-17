// Atlas 047. Wide game spines stacked beside a working-model stand
// and two electronic toys on the narrow return at the end of the aisle.
import { STEP } from './levels.js'
const navy='#171e48', red='#d5334d', mint='#55e8ca', milk='#ffedc9', honey='#ffbf38'
const colors=[red,'#267cc8',honey,'#38ae92',milk,'#ff9cb8','#60409a']
export function addTabletop({solid,box,put,art,label,logo,figure}) {
  const y=2*STEP, x=9.26, z=32.66, pi=Math.PI
  solid('Game Night',x-1.58,x+1.58,z-.91,z+.91,y,y+3.82)
  box(x,y+.129,z,3.16,.25,1.82,navy)
  box(x,y+.241,z,3.18,.064,1.84,honey)
  box(x+.56,y+1.78,z,2.03,3,.19,navy)
  for(const side of [-1,1]){
    const rot=side>0?0:pi
    for(let row=0;row<7;row++) {
      const yy=y+.47+.413*row
      for(let col=0;col<2;col++) {
        const a=x+.063+col*.989
        const i=(row+col*7+(side>0?5:0))%14
        const t=z+side*(.832-.024*((row+col*3)%4))
        box(a,yy,t-side*.326,.973,.396,.652,colors[i%7])
        art('047-'+String(i===10?7:i+1).padStart(2,'0'),a,yy,t+side*.012,rot,.912,.348)
      }
      if(row%2===0)box(x+.56,yy+.205,z,2.04,.024,1.71,navy)
    }
    logo('games',x+.55,y+3.526,z+.917*side,rot,2.17,.664)
    for(const j of [0,1]){
      const yy=y+.583+j*.639
      box(x-1,yy,z+side*.378,1.024,.63,.745,red)
      art('047-10',x-1,yy,z+side*.763,rot,.944,.569)
    }
    label('TRY THE RUN!',x-1,y+1.65,z+side*.827,rot,1,.21,navy,mint)
    // The button and twist game are on the outbound face, visible beside R1.
    const h=y+1.27+(side+1)*.72
    box(x+1.597,h,z,.124,1.423,1.637,navy)
    art(side>0?'047-15':'047-16',x+1.672,h+.09,z,pi/2,1.12,.86)
    label(side>0?'TWIST   •   TAP':'PLAY IT BACK',x+1.673,h-.493,z,pi/2,1.42,.242,navy,honey)
  }
  box(x+.55,y+3.51,z,2.1,.546,1.716,honey)
  box(x-1,y+1.65,z,1.1,.24,1.64,navy)
  for(const u of [-.53,.53])for(const v of [-.72,.72])
    box(x-1+u,y+2.44,z+v,.029,1.51,.029,milk)
  for(let j=0;j<4;j++){
    const c=colors[j], dy=y+1.824+j*.285
    const a=x-1+(j%2?.28:-.28)
    put('rod',a,(y+1.77+dy)/2,z,.091,dy-y-1.76,.091,c)
    box(x-1,dy+.07,z,.961,.081,.39,c,0,0,j%2?.21:-.21)
    put('bead',a,dy+.24,z,.141,.141,.141,honey)
  }
  put('spire',x-1.27,y+3.047,z,.408,.282,.426,red)
  box(x-1,y+3.193,z,1.139,.072,1.63,mint)

  // Red and blue race counters. Seat each on a stack of two chips just
  // above the finish line, turned a little towards the other player.
  const center=x-1, row=z-.629, blue='#1576df'
  for(const s of [-1,1]){
    // The near edge of the logo overhangs the leftmost chip in the
    // camera view. Shift both counters towards the open end of the rail.
    const u=center-.06+.246*s, warm=s>0, tint=warm?red:blue
    put('rod',u,y+3.245,row,.479,.032,.479,navy)
    put('rod',u,y+3.276,row,.457,.035,.457,tint)
    put('rod',u,y+3.297,row,.459,.013,.459,milk)
    put('rod',u,y+3.316,row,.423,.026,.423,tint)
    put('rod',u,y+3.333,row,.398,.01,.398,honey)
    figure(warm?'springjeer':'globbo_prime',u,y+3.338,row,warm?.451:.476,pi-(warm?.042:.596),'games')
    // Player colors continue down the light bars on the two sides of
    // the run. Leave the posters and the TRY THE RUN! strip exposed.
    for(const end of [-1,1]){
      const post=center+s*.531
      box(post,y+2.465,z+end*.736,.061,1.358,.042,tint)
      for(let i=0;i<6;i++){
        put('bulb',post,y+1.86+.228*i,z+end*.764,.043,.043,.035,i%2?milk:honey)
      }
    }
  }
  for(const end of [-1,1]){
    const v=z+end*.815
    box(center,y+3.156,v,1.13,.125,.034,navy)
    for(let i=0;i<18;i++){
      const u=center+(i-8.5)*.061
      box(u,y+3.156+(i%2?.029:-.029),v+end*.021,.061,.058,.016,milk)
    }
  }
}
