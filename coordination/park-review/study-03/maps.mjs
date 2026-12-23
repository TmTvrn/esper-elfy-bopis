import {readFileSync as read,writeFileSync as save,existsSync} from 'node:fs'
import {rooms,byID,service,lifted} from '../../../docs/plans/park/blockout/plan.mjs'
import {CatmullRomCurve3,Vector3} from '../../../archive/gray-store/node_modules/three/build/three.module.js'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const out=resolve(process.argv[2] || '.', 'Wonder-Wheel-')
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const base='../../../docs/plans/park/blockout/'
const file=n=>read(base+n,'utf8')
const route=JSON.parse(file('mobility.mjs').split('const path=')[1].split('export const route')[0].trim().replace(/\[\s*\./g,'[0.').replace(/,\./g,',0.'))
const curve=new CatmullRomCurve3(route.map(p=>new Vector3(...p)),true);curve.arcLengthDivisions=8000
const data=file('addresses.tsv').trim().split('\n').slice(1).map(s=>s.split('\t'))
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const ink='#100f23',paper='#fff2d9',muted='#c1bfd9',dim='#8b8aac',teal='#65efcb',gold='#ffd183',coral='#ff9080',violet='#c0a0ff',blue='#7addff',edge='#50496c'
const pages=[]
let s='',S=7.5,X=870,Y=976,p=0,defs=''
const r=n=>Math.round(n*100)/100, x=a=>r(X+a*S), y=b=>r(Y-b*S)
function rect(a,b,w,h,c,rad=0,stroke='none',z=1,att=''){s+='<rect x="'+r(a)+'" y="'+r(b)+'" width="'+r(w)+'" height="'+r(h)+'" rx="'+rad+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+z+'" '+att+'/>'}
function R(a,b,w,h,...args){rect(x(a-w/2),y(b+h/2),S*w,S*h,...args)}
function C(a,b,t,c,stroke='none',w=1,att=''){s+='<circle cx="'+r(a)+'" cy="'+r(b)+'" r="'+r(t)+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'" '+att+'/>'}
function dot(a,b,t,...args){C(x(a),y(b),t*S,...args)}
function P(d,c=paper,w=2,fill='none',att=''){s+='<path d="'+d+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+att+'/>'}
const L=(pts,...args)=>P('M'+pts.map(([a,b])=>x(a)+' '+y(b)).join('L'),...args)
function T(a,b,u,f=19,c=paper,wt=600,ta='start',space=0,ex=''){s+='<text x="'+r(a)+'" y="'+r(b)+'" fill="'+c+'" font-size="'+f+'" font-weight="'+wt+'" text-anchor="'+ta+'" letter-spacing="'+space+'" '+ex+'>'+esc(u)+'</text>'}
const M=(a,b,u,f,c,wt,space,ex)=>T(a,b,u,f,c,wt,'middle',space,ex)
const m=(a,b,...aa)=>M(x(a),y(b),...aa)
const label=(a,b,u,c=muted,f=15)=>T(a,b,u,f,c,700,'start',2)
function para(a,b,lines,f=20,c=muted,gap=28){lines.forEach((u,i)=>T(a,b+gap*i,u,f,c,450))}
function pic(id,a,b,w,h){
  const file=id==='grin'?base+'../revision/grin-theatre-devoura.webp':id==='sluice'?base+'../revision/sluice.png':'views/ww-'+id+'.jpg'
  const type=id==='grin'?'webp':id==='sluice'?'png':'jpeg'
  const uri='data:image/'+type+';base64,'+read(file).toString('base64')
  s+='<image x="'+a+'" y="'+b+'" width="'+w+'" height="'+h+'" href="'+uri+'" preserveAspectRatio="xMidYMid meet"/>'
}
function header(title,tag,z='Open study    ·    Room positions to scale    ·    Fixtures schematic'){
  p++;s='';defs=''
  rect(0,0,1660,1200,ink)
  rect(0,0,1660,1200,'url(#d'+p+')')
  C(71,51,23,'#272046',violet,1.6)
  for(let j=0;j<6;j++)C(71+14*Math.cos(j*Math.PI/3),51+14*Math.sin(j*Math.PI/3),3.65,[teal,gold,coral,blue,violet,gold][j])
  C(71,51,6,gold)
  label(110,57,'WONDER WHEEL     /     MOUNTAIN PARK',paper,17)
  T(45,128,title,57,paper,750,'start',-1.9)
  T(1610,57,'SPATIAL STUDY   03      /      0'+p+'   —   06',16,teal,700,'end',2.5)
  T(1610,122,tag,24,muted,500,'end')
  P('M48 151H1612',edge,1.5)
  P('M48 1138H1612',edge,1.5)
  label(49,1175,'ESPER ELFY   /   BOPIS',dim,14)
  T(1610,1175,z,16,muted,500,'end')
}
function finish(){
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1660 1200" style="font-family:OpenAI Sans,Arial,sans-serif"><defs><pattern id="d'+p+'" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.95" fill="#2e2845"/></pattern>'+defs+'</defs>'+s+'</svg>'
  pages.push(svg)
}
function north(a,b){
  P('M'+a+' '+(b+17)+'l-10 32 10 -7 10 7Z',gold,1,gold)
  M(a,b+7,'N',16,gold,800)
}
function scale(a,b,len=20){
  for(let i=0;i<4;i++)rect(a+S*len*i/4,b,S*len/4,6,i%2?dim:paper)
  T(a,b-9,'0',14);T(a+len*S,b-9,len+' m',14,paper,600,'end')
}
function icon(id,a,b,k,c){
  s+='<g transform="translate('+a+' '+b+') scale('+k+')" stroke="'+c+'" stroke-width="2.45" fill="none" stroke-linecap="round" stroke-linejoin="round">'
  const d={
    G1:'M-14 -8H14V10H-14ZM0 -8V-14M-3 -14H3M-8 -2V1M8 -2V1M-4 6H4M-18 -3V5M18 -3V5',
    GX:'M-6 -9C-15 -12 -16 -6 -18 7Q-18 16 -9 7L-6 4H6L10 8Q19 16 18 6L15 -4Q14 -10 6 -9ZM-12 -2H-5M-8.5 -5.5V1.5M7 -1h.1M11 -4h.1',
    R1:'M-11 12a7 7 0 1 1 .01 0M11 12a7 7 0 1 1 .01 0M-11 5L-5 -5L1 5H-11M1 5L8 -5H-5L-7 -10H-4M11 5L7 -11H12',
    R2:'M-16 7V-1L-11 -3L-7 -10H7L12 -3L16 -1V7H13M5 7H-5M-13 7H-16M-9 11a4 4 0 1 1 .01 0M9 11a4 4 0 1 1 .01 0M-10 -3H10M0 -3V-10',
    R3:'M-17 0H17L10 6H-10ZM-9 0Q0 -18 9 0M-7 11H7M-12 -11H-6',
    S8:'M-1 0C-20 -25 -24 24 -1 0C20 -25 24 24 -1 0M-6 13H6',
    S5:'M-18 11L-12 -5L-3 -12L4 -8L10 -11L18 11ZM-10 11V-2H10V11M-6 3H6M-6 7H6',
    SD:'M-14 7L-18 2L-11 3Q-6 -5 3 -1L7 -12L15 -12L18 -7L10 -6L8 8H5V12H1L0 7H-6V12H-10V7ZM-8 0L-7 -5L-4 -2L-1 -7L2 -1M13 -9h.1',
    S3:'M-16 8V-10H16V5Q13 10 10 5V-3Q5 -6 4 -2V9Q0 16 -4 8V0Q-8 -5 -10 0V8Q-13 14 -16 8Z',
    S2:'M-12 -10H12V-1H-12ZM12 -6H16V2L0 5V12M-14 -2V4M-8 3V8',
    S4:'M-17 12V6Q-16 -12 0 -12Q16 -12 17 6V12M-11 12V6Q-10 -6 0 -6Q10 -6 11 6V12M-5 12V6Q0 -4 5 6V12',
    S7:'M-18 6Q-12 0 -6 6T6 6T18 6M-18 12Q-12 6 -6 12T6 12T18 12M0 -14Q-11 1 0 1Q11 1 0 -14Z',
    S6:'M-15 11V0H-3V11ZM3 11V0H15V11ZM-7 -4L0 -14L7 -4Z',
    HELP:'M-4 -12H4V-4H12V4H4V12H-4V4H-12V-4H-4Z',
    WC:'M-12 0Q0 14 12 0ZM0 0V-10L7 -2H0',
    L1:'M-18 10Q-18 -12 0 -12Q18 -12 18 10M-15 -2L-9 8L-6 -10M15 -2L9 8L6 -10M-5 -5Q0 -11 5 -5Q0 0 -5 -5ZM0 -5v.2',
    L2:'M-9 6V-9L11 -13V3M-9 -4L11 -8M-9 6a5 4 0 1 0 0 1M11 3a5 4 0 1 0 0 1',
    L3:'M0 12a12 12 0 1 1 .01 0M0 -7V0L6 4M-17 -4V4M17 -4V4',
    L4:'M-16 0H16Q13 10 0 10Q-13 10 -16 0ZM-7 -4Q-11 -9 -7 -12M1 -4Q-3 -9 1 -12M9 -4Q5 -9 9 -12',
    L5:'M0 -14L5 -5L16 -4L8 4L10 13L0 8L-10 13L-8 4L-16 -4L-5 -5Z',
    L6:'M0 -13L14 -6V7L0 14L-14 7V-6ZM0 14V0L14 -6M0 0L-14 -6',
    REST:'M6 -13Q-6 -3 4 5Q9 9 15 4A14 14 0 1 1 6 -13ZM11 -9V-3M8 -6H14',
    SHOW:'M-15 -6L-9 -12L-4 -6Q0 -9 4 -6L9 -12L15 -6V4Q0 20 -15 4ZM-10 0H-6M10 0H6M-4 5Q0 9 4 5',
    A1:'M-6 -13L0 -9L6 -13L10 -9L5 -3L13 10Q0 14 -13 10L-5 -3L-10 -9ZM-5 -3H5',
    A2:'M-16 -4L-8 -12H8L16 -4L0 14ZM-16 -4H16M-7 -4L0 14L7 -4L0 -12L-7 -4',
    A3:'M-11 9Q-21 5 -13 -3Q-10 -13 -2 -8Q5 -18 12 -4Q24 5 11 9ZM-4 0V2M4 0V2',
    A4:'M0 13V-4M0 5Q-16 3 -15 -10Q0 -11 0 5ZM0 -1Q2 -14 15 -12Q16 1 0 3',
    PLAY:'M-15 -9H15V9H-15ZM0 -13V13M-10 0H-5M9 4h.1',
    LOCK:'M-14 -12H14V12H-14ZM0 -12V12M-10 -7H-5M5 -7H10M-4 0V4M4 0V4',
    DUG:'M-17 -10H-12L-9 5H10L15 -6H-10M-6 10h.1M8 10h.1M-3 -1H6'
  }
  s+='<path d="'+d[({CAFE:'L4',DIN:'L4',HUSH:'REST',OPS:'L6'})[id]||id]+'"/></g>'
}
const short={S5:'Matt’s garage',R2:'Crawler Canyon',R1:'Trail Cycles',R3:'Skiff Works',SD:'Fossil Dig',S2:'Print Shop',S4:'Vinyl Arches',PLAY:'Crew lounge',WC:'The Pond',S9:'Tidekeeper'}
const desc={S3:'Slime kits',G1:'Mecha + consoles',GX:'Arcade + boards',R1:'Bikes + trikes',R2:'Ride-in trucks',S5:'Geology + kits',SD:'Dinosaurs + builds',S8:'Die-cast racers',R3:'Hovercraft',S2:'Art + stamps',S4:'Collector preview',S7:'Water + SipZip',S6:'Early play',WC:'Family WC',HELP:'Returns + aid',DUG:'Order staging',LOCK:'144 lockers',PLAY:'Ping pong + games',CAFE:'Free food bar',OPS:'Hold + restock',HUSH:'Quiet pods',L1:'Mab + horror toys',L2:'Sound + synths',L3:'Wind-up toys',L4:'Food counters',L5:'Action figures',L6:'Soft vinyl',SHOW:'Band + arcade',REST:'Quiet + nursing',DIN:'Tables + tray return',A1:'Dolls + couture',A2:'Geodes + puzzles',A3:'Plush + books',A4:'Garden + camp'}
function start(id){
  const room=byID[id];s+='<g data-id="'+id+'" tabindex="0" role="button" aria-label="'+esc(room.name)+'"><title>'+esc(room.name+' — '+room.story)+'</title>'
}
function room(d){
  const {id,x:a,z:b,accent:c,base:bg}=d
  if(['RAIL','SKY','TREE','TUBE'].includes(id))return
  start(id)
  if(id==='S9'){
    for(const [t,col] of [[9.2,'#4d327c'],[7.4,'#2c1f55'],[6.1,'#155378'],[4.9,'#123659']])dot(a,b,t,col,t===9.2?violet:blue,1.6)
    for(let i=0;i<24;i++)dot(8.3*Math.sin(i*Math.PI/12),28+8.3*Math.cos(i*Math.PI/12),.25,i%2?gold:blue)
    for(const k of [-1,1]){dot(2*k,30,1.7,blue);dot(2*k,30,.88,ink);dot(2*k-.25,30.3,.34,paper)}
    m(0,25.8,'Tidekeeper',15.5,paper,750);m(0,23.8,'SPRING',10.5,blue,700,1.2)
  }else if(id==='S1'){
    R(-30,12,33,19,bg,17,c,1.7)
    m(-30,18,'Star Post   /   Checkout',18,paper,750)
    for(let j=0;j<4;j++)R(-30+(j-1.5)*5.15,14.9,4.5,1.4,j===3?teal:'#eb839d',2)
    for(let i=0;i<10;i++){
      const xx=-30+(4.5-i)*3.1
      R(xx,9.2,2.22,4.1,i<6?gold:teal,3)
      m(xx,8.66,i+1,11.5,ink,800)
    }
    m(-30,4.25,'4 SELF      /      6 HOSTED',12,paper,700,1.1)
  }else if(id==='DOCK'){
    R(-81,91,46,25,bg,17,gold,2)
    for(let i=0;i<4;i++){
      const u=-81+[-16,-6,6,16][i]
      R(u,100,8.5,4.8,'#584837',6,gold)
      m(u,99.4,'0'+(4-i),15,gold,700)
    }
    m(-81,92,'Air freight',26,paper,700)
    m(-81,88.6,'SCAN    /    OPEN    /    SORT',13.5,gold,700,1)
    for(let i=0;i<5;i++){
      R(-64-8*i,84.8,4.5,1.4,'#8195ad',2)
      R(-60.4-8*i,84.8,2,1.5,gold,2)
    }
    m(-81,80.5,'Five unpacking benches',15,muted,500)
  }else{
    let h=['CAFE','PLAY','HUSH','OPS','LOCK','DUG','REST','HELP','WC','DIN'].includes(id)?13.4:16.4
    const w=18.55,k=S/7.5,f=Math.min(19,15*k),u=short[id]||d.name
    R(a,b,w,h,bg,14,c,1.65)
    if(h>14){
      for(let j=-3;j<4;j++)R(a+1.8*j,b+7.35,1.53,.58,c,1,'none',0,'opacity=".7"')
      R(a+8.14,b,.47,10,c,2,'none',0,'opacity=".6"')
      if(id==='S3'||id==='S7'||id==='S4')for(let q=0;q<5;q++)R(a-8.1,b+q*2-4,.66,1.51,c,1)
    }
    if(id==='OPS'){m(a,b+3.6,'Stock control',15,paper,700) }
    else icon(id,x(a),y(b+h*.205),k*(h<14?.86:1.04),c)
    if(id!=='OPS')m(a,b-h*.12,u,Math.min(f,16.7*S/(u.length*.56)),paper,710)
    if(id!=='OPS')m(a,b-h*.308,desc[id],Math.min(16,12.9*k),c,550)
    if(id==='LOCK')m(a,b-9.4,'Showers + WC',14,muted)
    if(id==='DUG'){
      m(-70,3,'PICKUP   /   8 BAYS',13.5,teal,720,1.4)
      for(let i=0;i<8;i++){
        const xx=-70+(3.5-i)*4.5
        R(xx,-6,4.05,7,'#15405b',4,teal)
        m(xx,-6.6,i+1,15,teal,700)
      }
    }
  }
  s+='</g>'
}
function pad(a,b,crew=false){
  const c=crew?teal:gold
  C(x(a),y(b),15,ink,c,2)
  M(x(a),y(b)+5.4,crew?'F':'L',16,c,800)
}
function aisle(l){
  const end=[108,101,63][l]
  R(0,end/2,96,end,'#24223d',12,'#9184b5',2)
  if(!l){
    R(-79,54,62,108,'#19283b',11,'#4f8e92',1.8)
    R(-31,-8,158,16,'#231f3c',8,edge)
    for(const [lo,hi] of [[0,24],[28,52],[61,81],[87,108]])L([[-48,lo],[-48,hi]],'#78acbf',4)
    for(const b of [26,56.5,84])m(-48,b-.85,'↔',21,teal,750)
    m(-79,105.35,'WEST WING     /     CREW',13.5,teal,700,2)
    m(0,104.4,'NORTH HALL     /     GAMES + RIDES',14,muted,700,2)
  }
  for(const k of [-1,1]){
    for(const b of [34,57,80].filter(b=>b<end)){
      const w=b===34?33:48
      R(k*(48-w/2),b,w,3.84,'#443962')
    }
    R(k*23.5,end/2,4.25,end,'#443962')
    L([[k*23.5,0],[k*23.5,end]],'#a696da',1.6,'none','stroke-dasharray="3 10"')
  }
  if(l){
    R(0,27.5,26,29,ink,6,gold,2.2)
    for(let i=0;i<4;i++)dot(0,27.5,6+i*1.6,'none',['#28557d','#43396b','#68478d','#41365e'][i],2)
    m(0,28.4,'Open to spring',21,paper,700)
    m(0,25.5,l===1?'BOAT REVEAL':'VILLAGE VIEW',14,blue,650,1)
  }
  for(const d of rooms.filter(d=>d.level===l))room(d)
  for(const [a,b] of lifted)pad(a,b)
  for(const [a,b] of service)if(!l||a>-48)pad(a,b,true)
  const z=[-18,103,65][l],id=['RAIL','SKY','TREE'][l]
  start(id)
  R(0,z+(l?-5:5),39,6.05,'#554366',9,blue,1.5)
  m(0,z+(l?-5:5)-.7,['01    Night Circuit','02    North platform','03    Orchard platform'][l],18,paper,700)
  L([[-43,z],[43,z]],'#2c4162',10)
  L([[-43,z],[43,z]],blue,2.5)
  for(let i=-1;i<2;i++){
    R(i*7,z,6.5,3.26,[coral,gold,blue][l===1?1-i:i+1],7)
    for(let j=-1;j<2;j++)R(i*7+j*1.61,z,1.06,1.78,ink,2)
  }
  s+='</g>'
}
function key(a,b){
  for(const [i,c,u] of [[0,gold,'L'],[1,teal,'F']]){
    C(a+14,b+i*42,14,ink,c,2)
    M(a+14,b+i*42+5,u,16,c,800)
    T(a+42,b+i*42+6,i?'Crew freight lift':'Public lift',19,paper,550)
  }
  P('M'+a+' '+(b+85)+'h30',blue,4)
  T(a+42,b+91,'Hover train',19,paper)
  P('M'+a+' '+(b+126)+'h30','#706092',12)
  T(a+42,b+132,'Main aisle',19,paper)
}
header('Station   /   Ground floor','Guest floor  96 × 108 m      ·      West wing  62 × 108 m')
aisle(0)
m(0,3.5,'↑',27,gold,700)
m(0,-1,'MAIN ENTRY',14,gold,700,1.4)
m(0,-4.1,'Forecourt',15,muted,500)

scale(1045,1100)
north(1217,187)
label(50,1106,'PICKUP APRON',teal,14)
P('M1264 178V1118',edge,1.5)
label(1300,211,'01   /   ARRIVAL',gold)
T(1300,257,'Find the spring',32,paper,700)
para(1300,299,['Enter from the south.','Help and the family WC','are on the right. Tills','sit on the left.'],20,muted,28)
pic('S9',1297,415,316,206)
label(1300,673,'02   /   NORTH HALL',gold)
para(1300,715,['Robots face the games.','Beyond the center aisle,','ride-in trucks and bikes','get their own bays.'],20)
P('M1300 841H1604',edge,1)
key(1301,888)
T(1300,1080,'Service doors',17,teal);T(1568,1080,'↔',24,teal,600,'end')
finish()
S=8.78;X=498;Y=1106
header('Loop   /   Shows and dining','Second public floor      ·      8 m above Station')
aisle(1)
m(-11,85.2,'Show spill space',17,muted,550)
m(-11,82.3,'TEST AT RELEASE',12,gold,700,1.15)
m(0,48.5,'Spring overlook',18,muted,600)
m(0,7,'SOUTH GALLERY',14,violet,700,2)
north(894,226);scale(111,1084)
label(985,219,'WEST   /   GRIN THEATRE',coral,17)
T(985,275,'The curtain has teeth',39,paper,720)
pic('L1',985,307,615,399.75)
para(985,755,['Mab takes the stage at the northwest corner.','Test a screened entrance and let families pass','without stepping through the show crowd.'],22,muted,32)
P('M985 864H1600',edge,1)
label(985,910,'EAST   /   THE FAMILY ROUTE',gold,16)
para(985,951,['From the train, turn east for canopy dining.','The canteen faces the shops. The midway','and its roaming performer stay farther south.','The quiet room sits across the spring.'],21,muted,31)
finish()
S=10.9;X=583;Y=940
header('Attic   /   The canopy','Upper public floor      ·      16 m above Station')
aisle(2)
north(1068,286)
m(0,48.2,'Village overlook',20,muted,600)
m(0,6,'SOUTH GALLERY',16,violet,700,2)
scale(65,994)
label(65,1050,'L   /   PUBLIC LIFT',gold)
label(365,1050,'F   /   FREIGHT LIFT',teal)
T(65,1095,'The Orchard platform is the high point of the passenger circuit.',22,muted,500)
label(1160,223,'WEST   /   OPAL ATELIER',coral)
pic('A1',1160,253,450,292.5)
para(1160,589,['Compare the rotating display with','a runway for dolls and tiny homes.'],20)
label(1160,704,'EAST   /   HIGH ORCHARD',teal)
pic('A4',1160,728,450,292.5)
para(1160,1060,['Keep the dragon for scale. Flag its','Earth-like silhouette for redesign.'],20)
finish()
S=4.52;X=625;Y=736
header('Night Circuit   /   Hover train','One continuous ride      ·      1,003 m      ·      3 stops','Track sampled from the 3D path    ·    Landscape schematic')
let seed=209
const rand=()=> (seed=seed*16807%2147483647)/2147483647
for(let i=0;i<5;i++){
 const pts=[]
 for(let j=0;j<=100;j++){
  const t=2*Math.PI*j/100
  pts.push([-17+(129-i*6+5*Math.cos(t*7))*Math.cos(t),26+(93-i*5+5*Math.cos(t*5))*Math.sin(t)])
 }
 L(pts,'#2e4960',1.7,'none')
}
for(let i=0;i<240;i++){
 const t=6.28*rand(),a=-15+(111+15*rand())*Math.cos(t),b=26+(82+13*rand())*Math.sin(t)
 if(a< -125||b>119||b< -69)continue
 dot(a,b,1.4+2.9*rand(),i%3?'#1d444a':'#243c50','#33716b',1)
}
const water=Array.from({length:128},(_,i)=>[-121+1.78*i,-48+4*Math.cos((i*1.78+51)/338*21)])
L(water,'#184d6c',31);L(water,'#4088a5',2)
R(0,54,96,108,'#292744',6,dim)
R(-79,54,62,108,'#193043',6,'#468782')
R(-81,91,46,25,'#28445b',8,'#507888')
m(-81,90,'Air freight',19,paper)
for(const d of rooms.filter(d=>d.level===0&&!['S9','DOCK','RAIL'].includes(d.id)))R(d.x,d.z,17,12,d.base,6,d.accent,1,'opacity=".48"')
dot(0,28,9,'#382455',blue,2);m(0,27,'Spring',16,paper)
m(0,-5,'ENTRY',14,gold,650,1.1)
const stops=[1,9,18,1+route.length]
for(let l=0;l<3;l++){
 const pts=[]
 for(let j=0;j<=400;j++){const t=stops[l]+(stops[l+1]-stops[l])*j/400;const v=curve.getPoint(t/route.length%1);pts.push([v.x,v.z])}
 const c=[blue,gold,coral][l]
 L(pts,ink,13);L(pts,c,6)
 for(const j of [45,131,212,317]){
   const [a,b]=pts[j],[u,v]=pts[j+1],t=Math.atan2(b-v,u-a)
   s+='<g transform="translate('+x(a)+' '+y(b)+') rotate('+t*180/Math.PI+')">'
   P('M-9 -8L7 0L-9 8Z',ink,1.4,c);s+='</g>'
 }
}
for(const [i,b] of [-18,103,65].entries()){
 const c=[blue,gold,coral][i]
 dot(0,b,4.6,c,ink,3)
 m(0,b-1.42,'0'+(i+1),17,ink,750)
}
m(-81,32,'WEST WING',15,teal,700,1.3)
m(-12,-37,'Arrival garden',19,muted)
m(6,-77,'Stream crossing',18,muted)
north(1074,193);scale(80,1106,50)
label(1137,223,'FROM THE FORECOURT',muted,15)
for(const [i,[name,notes]] of [
  ['Station   /   0 m',['Board at the front doors. The line','climbs along the eastern edge.']],
  ['Loop   /   +8 m',['Alight for the theatre and dining,','or ride over the freight wing.']],
  ['Attic   /   +16 m',['Cross above the store. Return via','the treetops and the stream.']]
].entries()){
 const c=[blue,gold,coral][i],b=288+i*171
 C(1157,b-9,21,c);M(1157,b-3,'0'+(i+1),17,ink,750)
 T(1195,b,name,26,paper,700);para(1138,b+47,notes,21)
}
pic('train',1138,789,462,300.3)
finish()
S=9.75;X=838;Y=854
header('Underway   /   Staff express','Service tunnel      ·      6 m below Station','Green shows the tunnel    ·    Dashes show proposed staff walks')
R(-24,57,104,9,'#134346',13,teal,2)
R(-71,40,8,28,'#134346',12,teal,2)
L([[-71,27],[-71,57],[23.5,57]],teal,3)
for(const [i,[a,b]] of service.entries()){
 start(i===0?'TUBE':['OPS','DUG','S3','S7'][i])
 dot(a,b,2,teal,ink,3);m(a,b-.58,'F',17,ink,800)
 s+='</g>'
}
R(-71,67,14,6,'#403452',8,gold)
m(-71,66.4,'Stock control',16,paper)
L([[-71,64],[-71,59.25]],gold,3,'none','stroke-dasharray="4 6"')
m(-23.5,64,'West lift',21,teal);m(23.5,64,'East lift',21,teal)
m(0,58.24,'ALL THREE PUBLIC FLOORS',13,teal,700,1.6)
m(-47,58.24,'SHELF REPLENISHMENT',13,teal,700,1.5)
m(-47,53.98,'47.5 m',15,paper);m(0,53.98,'47 m',15,paper)
L([[-71,25],[-71,20]],gold,3,'none','stroke-dasharray="4 6"')
R(-71,17,16,6,'#403452',8,gold)
m(-71,16.3,'Drive Up & Go',17,paper)
T(204,471,'30 m',18,teal,650);T(204,500,'to pickup staging',18,muted,500)
scale(60,807)
pic('TUBE',452,406,641,416.65)
P('M1125 187V1106',edge,1.5)
label(1164,215,'A CARTON’S JOURNEY',teal)
for(const [i,[title,detail]] of [
 ['Receive',['Four air berths feed five benches.','Scan, inspect and separate returns.']],
 ['Sort',['Transfer clean stock to the west','wing lift. Keep waste on its own run.']],
 ['Ride',['Use the shuttle to reach a shelf lift','or head south for pickup staging.']],
 ['Replenish',['Rise to the chosen floor and park','clear of the guest aisle. Check the','final turn with a loaded cart.']]
].entries()){
 const b=280+158*i
 T(1165,b,'0'+(i+1)+'    '+title,26,paper,680);para(1165,b+39,detail,20,muted,29)
}
P('M50 868H1090',edge,1)
label(55,916,'THE SHIFT CHANGE TEST',gold)
para(55,961,['Run a handoff while a pallet arrives and the crew changes shifts. Can someone reach','the lockers, free kitchen, lounge and sleep garden without crossing a loaded tug’s path?','Test both directions with a lift out of service.'],22,muted,34)
T(1164,981,'Still to test',28,gold,700)
para(1164,1024,['Walking routes above ground,','two-way traffic and dispatch timing','remain open.'],20)
finish()
header('From the aisle   /   Two thresholds','Visual targets above      ·      Current 3D blockout below','Open design questions    ·    No change to playable Explore')
for(const [i,[name,c,ref,shot,lines]] of [
 ['Goo Falls',teal,'sluice','S3',['Curve the approach under the pipes. Keep the grating dry,','then let the slime build up in the seams and spill overhead.']],
 ['Grin Theatre',coral,'grin','L1',['Turn the curtains into Devoura’s mouth. Screen the sightline','from the family route and leave room for a crowd to pass.']]
].entries()){
 let a=52+i*804
 label(a,196,name.toUpperCase()+'    /    '+(i?'LOOP':'STATION'),c,17)
 rect(a,217,747,332,'#1b1930',12)
 pic(ref,a,217,747,332)
 pic(shot,a,564,747,401)
 para(a,1025,lines,21,paper,32)
}
finish()
const template='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Wonder Wheel • Floor plans</title><style>@page{size:1660px 1200px;margin:0}*{box-sizing:border-box}body{margin:0;background:#100f23;color:#fff2d9;font-family:system-ui,sans-serif}svg{display:block;width:100%;height:auto}section{break-after:page}section:last-child{break-after:auto}nav{position:sticky;display:flex;top:0;gap:6px;align-items:center;justify-content:center;flex-wrap:wrap;background:#19152c;padding:12px;z-index:2}button{font:inherit;cursor:pointer;background:#292340;color:#fff2d9;border:1px solid #564e76;border-radius:14px;padding:8px 14px}button:hover,button.on{background:#65efcb;color:#100f23}dialog{background:#201c39;color:#fff2d9;border:1px solid #70619c;max-width:min(490px,96%);border-radius:18px;padding:26px}dialog::backdrop{background:#050510aa}dialog img{max-width:100%;border-radius:10px}dialog p{line-height:1.55}dialog button{float:right}dialog h2{margin:0 0 14px}small{color:#65efcb}#note{margin-left:10px}g[data-id]{cursor:pointer}g[data-id]:hover,g[data-id]:focus-visible{filter:brightness(1.28)}@media screen{section{max-width:1660px;margin:auto}section:not(.open){display:none}}@media print{nav,dialog{display:none!important}}</style><body>'
const content=pages.map((u,i)=>'<section class="'+(i?'':'open')+'">'+u+'</section>').join('')
const detail={}
for(const d of rooms){
 const picID=d.id==='RAIL'?'train':d.id
 const image=existsSync('views/ww-'+picID+'.jpg')?'data:image/jpeg;base64,'+read('views/ww-'+picID+'.jpg').toString('base64'):''
 const list=data.filter(q=>q[4]===d.id&&q[8]!=='-').map(q=>q[8]+'     ·     '+q[2]+'     /     '+q[0])
 const name=short[d.id]||d.name
 detail[d.id]={name,story:d.story,image,list}
}
const walks=[
'M'+[870,1000]+' C870 864 820 839 806 795 S780 735 705 723 Q606 719 608 673 L608 644',
'M498 259 H339 Q292 259 292 299 V387 Q292 404 268 404 H106',
'M583 931 V884 Q583 863 563 863 H385 Q366 863 366 840 V640 Q366 570 315 570 H235 Q202 570 202 537 V489'
]
const overlays=walks.map((d,i)=>'<g class="walk" pointer-events="none" style="display:none"><path d="'+d+'" stroke="#110e28" stroke-width="9" fill="none"/><path d="'+d+'" stroke="#ffeeae" fill="none" stroke-linecap="round" stroke-width="5" stroke-dasharray="6 9"/><circle cx="'+[608,106,202][i]+'" cy="'+[644,404,489][i]+'" r="8" fill="#ffeeae" stroke="#100f23" stroke-width="3"/></g>')
const body=pages.map((u,i)=>'<section class="'+(i?'':'open')+'">'+u.replace('</svg>',(overlays[i]||'')+'</svg>')+'</section>').join('')
const controls='<nav>'+['Station','Loop','Attic','Train','Underway','Art targets'].map((t,i)=>'<button class="tab" data-idx="'+i+'">'+t+'</button>').join('')+'<button id="line">Show walk</button><small id="note"></small></nav><dialog id="pop"><button onclick="this.parentElement.close()">Close</button><div id="inside"></div></dialog>'
const js=`<script>
const rooms=${JSON.stringify(detail).replaceAll('<','\\u003c')};
const tabs=[...document.querySelectorAll('.tab')],panels=[...document.querySelectorAll('section')],pop=document.querySelector('#pop'),inside=document.querySelector('#inside'),line=document.querySelector('#line'),note=document.querySelector('#note');
let page=0,show=false;
function go(n){
 page=n;tabs.forEach((t,i)=>t.classList.toggle('on',n===i));panels.forEach((t,i)=>t.classList.toggle('open',n===i));
 line.hidden=n>2;line.classList.toggle('on',show);line.textContent=show?'Hide walk':'Show walk';
 document.querySelectorAll('.walk').forEach(e=>e.style.display=show?'inline':'none');
 note.textContent=n<3?show?['Proposed walk to Goo Falls','Proposed bypass below Grin Theatre','Proposed walk to Crystal Choir'][n]:'Select a room for details':n===3?'Follow the arrows from stop 01':n===4?'Select a lift for details':'Concepts and in-game studies';
}
line.onclick=()=>{show=!show;go(page)}
tabs.forEach((t,i)=>t.onclick=()=>go(i));
function fill(id){
 const room=rooms[id];inside.replaceChildren();
 function add(tag,v){const el=document.createElement(tag);el.textContent=v;inside.append(el);return el}
 add('small','STOP  /  '+id);add('h2',room.name);add('p',room.story);
 if(room.image){const im=add('img','');im.src=room.image;im.alt='Blockout of '+room.name}
 if(room.list.length){add('h3',room.list.length+' rack positions');add('small','Stock IDs and cast entries may share a character.');for(const txt of room.list)add('div',txt).style.cssText='border-bottom:1px solid #484269;padding:7px 0;font-size:14px'}
 pop.showModal();pop.scrollTop=0;
}
document.querySelectorAll('[data-id]').forEach(g=>{g.onclick=()=>fill(g.dataset.id);g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();fill(g.dataset.id)}}})
document.addEventListener('keydown',e=>{if(pop.open)return;if(e.key==='ArrowLeft')go((page+5)%6);if(e.key==='ArrowRight')go((page+1)%6)})
go(0)
</script>`
save(out+'Plans.html',template+controls+body+js+'</body></html>')
