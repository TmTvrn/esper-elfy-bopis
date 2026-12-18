// Atlas 046. Blister cards and garage sets fill the left tower. Follow the
// orange test track down to the starting grid and the open collector stalls.
import {deckRail} from './traildeck-feature.js'

const ink='#171934',blue='#224f99',gold='#ffc437',ember='#d63517',orange='#ff7317'
const mint='#7effdc',red='#f12a4f',ivory='#fff6cf',teal='#09cbbb',half=Math.PI/2

function pitLane({box,put,ball,art,logo,figure,label}){
  const sign=(text,x,y,z,w,h,bg=ink,fg=ivory)=>label(text,x,y,z,0,w,h,bg,fg)
  const print=(n,x,y,z,w,h)=>art('046-0'+n,x,y,z,0,w,h)
  function checks(x,y,z,n,d){
    for(let j=0;j<2;j++)for(let i=0;i<n;i++){
      box(x+(i+.5-n/2)*d,y+(j-.5)*d,z,d,d,.022,(i+j)%2?ink:ivory)
    }
  }
  // Raised edge strips and a gold racing line keep the track legible
  // against both the dark stock and the blue header.
  function track(x,y,u,v){
    const a=Math.atan2(v-y,u-x),len=Math.hypot(u-x,v-y),cx=(x+u)/2,cy=(y+v)/2
    box(cx,cy,.832,len+.033,.137,1.346,ember,0,0,a)
    for(const z of [.168,1.474])box(cx,cy,z,len+.043,.154,.115,orange,0,0,a)
    box(cx,cy,1.537,len+.032,.043,.018,gold,0,0,a)
  }
  box(0,2.335,.05,6.914,4.659,.053,blue)
  box(0,.111,.759,6.901,.217,1.42,ink)
  for(const k of [-1,1])box(k*3.405,2.354,.104,.082,4.699,.108,gold)
  box(0,4.682,.095,6.906,.083,.115,orange)
  for(let j=0;j<3;j++)box(.598,3.623+j*.34,.129,5.268,.117,.074,teal,0,0,.089)
  logo('motor',.81,3.994,.914,4.634,1.382)
  box(-2.498,4.234,.679,1.631,.819,1.205,ink)
  checks(-2.498,4.398,1.291,7,.196)
  sign('PIT  LANE',-2.498,4.024,1.295,1.406,.264)

  // Keep one of each square kit and panoramic city box on either side
  // of the demo rail. All four originals stay at their old shelf height.
  const pitch=.673
  for(const [i,id] of [[0,4],[1,5],[8,8],[9,7]]){
    const x=(i-4.5)*pitch
    box(x,.511,1.068,.659,.576,.611,i%2?orange:blue)
    print(id,x,.511,1.381,.635,.556)
    if(i%2)box(x,.132,1.482,.156,.071,.017,ivory)
  }
  deckRail({box,label})
  box(0,.885,.792,6.826,.152,1.4,ink)
  box(0,.841,1.501,6.837,.039,.027,gold)
  // Deep blue cards hang from silver pins. The colored wheel pairs on
  // the blister lips echo the lanes below each pit number.
  box(-2.256,1.653,.713,2.325,1.423,1.181,ink)
  for(let row=0;row<3;row++)for(let i=0;i<5;i++){
    const x=-3.154+i*.451,y=1.187+row*.439
    box(x,y,1.357,.434,.427,.095,blue)
    print(1,x,y-.018,1.414,.415,.345)
    put('rod',x,y+.181,1.442,.039,.168,.039,ivory,half)
    for(const k of [-1,1])put('rod',x+.112*k,y-.122,1.44,.074,.043,.074,k>0?gold:ink,half)
  }
  box(-2.254,2.414,.783,2.324,.268,1.388,ink)
  sign('TRANSPORT',-2.254,2.404,1.49,1.411,.191,ink,gold)
  track(-3.408,2.614,-1.114,2.614)
  figure('busling',-2.207,2.683,.831,1.561,.089)
  // The launch lights face shoppers entering the aisle.
  box(-3.248,3.174,.716,.274,.917,.38,ink)
  for(const [i,c] of [mint,gold,red].entries())ball(-3.248,2.897+i*.278,.932,.184,c)

  // Bolted trusses support the ramp. Tiny signs follow the same incline.
  box(-.465,1.813,.339,1.473,.095,.127,teal,0,0,-.944)
  box(-.591,1.798,.339,1.123,.095,.127,teal,0,0,.647)
  for(const u of [-1.06,.027,1.123]){
    const h=2.167-u*.4
    box(u,(h+.946)/2,.514,.094,h-.946,.339,ink)
    put('rod',u,h-.127,.693,.089,.029,.089,ivory,half)
  }
  track(-1.114,2.614,1.132,1.731)
  track(1.132,1.731,3.415,1.731)
  for(let i=0;i<3;i++){
    const x=-.683+i*.386
    for(const k of [-1,1])box(x,2.769-.395*x+k*.094,.316,.31,.092,.093,gold,0,0,-k*.721-.371)
  }
  figure('rollergeist',2.345,1.8,.829,1.444,-.204)
  // Each pair parks in a matching garage under the track's return lane.
  for(const [i,car] of ['busling','busling','rollergeist','rollergeist'].entries()){
    const x=-.526+i*1.126,c=i<2?gold:mint
    box(x,1.285,.648,1.085,.643,.301,ink)
    box(x,1.283,1.023,1.044,.607,.042,blue)
    box(x,.987,1.152,1.065,.063,.679,c)
    for(const k of [-1,1])box(x+k*.516,1.301,1.174,.05,.661,.621,ink)
    figure(car,x,1.019,1.281,.448,(1.5-i)*.121)
    box(x,1.576,1.147,1.076,.085,.722,orange)
    sign('0'+(i+1),x,1.565,1.514,.33,.145,ink,c)
    box(x,1.045,1.516,1.024,.062,.035,ink)
  }
  checks(-.196,1.768,1.204,14,.113)
}
export const motorWall={name:'Motor Pool • Pit Lane',key:'motor',ref:46,dept:25,level:0,side:1,z:4.07,width:6.95,build:pitLane}
