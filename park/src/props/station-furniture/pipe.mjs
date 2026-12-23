// Street furniture of Pipe Row at station level: bins, seats, lights, planting, rails, queue posts and the vendor cart, in that
// land's own silhouettes and colours (L is its entry in style/lands.mjs).
import {mix,shade,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {HOLE,HOLE,disc,flat,rod,curl,gem,leaf,vault,openFlap,sorting,cartBase} from './kit.mjs'

export function pipeFurniture(L){
 const [cop,dk2]=L.metal,[wood,wood2]=L.seat.map(c=>mix(c,'#f0c79a',.38)),[dk,brown,rust]=L.wall,glow=L.glow,goo=L.pop,[lf,lf2,bloom]=L.leaf,steel='#6a6c7c',red='#d9542f'
 const flange=(b,x,y,z,r,o={})=>{b.cyl(r,.06,x,y,z,{c:dk2,n:8,...o})}
 const wheel=(b,x,y,z,R,c=red,o={})=>{b.ring(R,R*.14,x,y,z,{c,n:8,m:3,...o});const lv=o.rx?[[R,0,0],[0,0,R]]:[[R,0,0],[0,R,0]];for(const [a,h,d] of lv)rod(b,[x-a,y-h,z-d],[x+a,y+h,z+d],R*.09,c,3);b.ball(R*.2,x,y,z,{c:cop,detail:0})}
 const cage=(b,x,y,z,r,h)=>{const H=Math.max(h,r*1.9);shade(b,x,y,z,[[r*1.25,h/2-H],[r*.85,h/2]],[steel,dk2],glow,{n:8,up:h/2-.02,r:r*.5})   // an upturned bucket
  flat(b,r*1.25,.014,x,y+h/2-H,z,{c:cop,n:8})}
 const drip=(b,x,y,z,l,c=goo)=>{rod(b,[x,y,z],[x,y-l,z],.015,c,3);gem(b,.033,.05,x,y-l,z,{c})}
 return{
 bin(b){
  for(const x of [-.6,.6])b.box(.14,.12,.55,x,.06,0,{c:dk2})
  b.box(1.4,.07,.4,0,.15,0,{c:steel})
  for(const i of [-1,0,1]){const x=i*.49
   b.lathe([[.23,.17],[.24,.98],[.17,1.1],[0,1.14]],x,0,0,{n:8,c:[brown,[cop,rust,brown][i+1]]})
   flat(b,.243,.022,x,.99,0,{c:dk2,n:8})
   b.box(.4,.55,.06,x,.71,-.22,{c:steel})
   for(const sx of [-.17,.17])disc(b,.018,.02,x+sx,.95,-.255,{c:cop,n:4})}
  sorting(b,[-.49,0,.49],.78,-.25,cop,rust)
  curl(b,[[-.49,1.1,0],[-.49,1.2,0],[-.4,1.23,0],[.4,1.23,0],[.49,1.2,0],[.49,1.1,0]],.04,cop,7,5);rod(b,[0,1.1,0],[0,1.21,0],.04,cop,6)
  wheel(b,0,1.23,-.07,.09)
  drip(b,-.3,1.22,-.02,.12)
 },
 bin1(b){
  b.lathe([[.23,0],[.28,.45],[.24,.9],[0,.9]],0,0,0,{n:10,c:[brown,rust]})
  for(const [r,y] of [[.285,.45],[.255,.83]])flat(b,r,.022,0,y,0,{c:dk2})
  curl(b,[[0,.88,.02],[0,1.04,.02],[0,1.1,-.06],[0,1.08,-.17]],.1,cop,5,6);b.ring(.1,.025,0,1.078,-.175,{c:dk2,n:8,m:3,rx:-.18});disc(b,.078,.01,0,1.078,-.18,{c:HOLE})
  openFlap(b,0,.62,-.27,steel,cop,.23);drip(b,.16,.86,-.2,.18)
 },
 bench(b){
  for(const x of [-1,1]){curl(b,[[x,.02,-.24],[x,.3,-.25],[x,.38,-.17],[x,.38,.18],[x,.46,.26],[x,.82,.3]],.055,cop,8,6);rod(b,[x,.02,.24],[x,.38,.18],.055,cop,6)
   for(const z of [-.24,.24])flange(b,x,.025,z,.085,{n:6});gem(b,.08,.08,x,.88,.3,{c:dk2})}
  rod(b,[-1,.88,.3],[1,.88,.3],.055,cop,6);rod(b,[-1,.18,.2],[1,.18,.2],.032,dk2,4)
  for(const x of [-.34,.34])b.cyl(.075,.07,x,.88,.3,{c:dk2,rz:PI/2,n:6})
  for(const z of [-.2,-.03,.14])b.box(2.12,.055,.155,0,.435,z,{c:z===-.03?wood2:wood,bevel:.012})
  b.box(1.94,.2,.045,0,.68,.27,{c:wood,bevel:.012,rx:-.1})
  for(const x of [-.85,.85])disc(b,.022,.02,x,.68,.238,{c:steel,n:4})
  curl(b,[[1.06,.4,-.2],[1.08,.62,-.24],[1.08,.69,-.17],[1.08,.69,.2],[1.03,.66,.28]],.038,cop,8,5);wheel(b,1.08,.55,-.29,.085)
 },
 perch(b){
  flange(b,0,.035,0,.19);b.cyl(.075,.34,0,.22,0,{c:cop,n:8})
  b.lathe([[.08,.36],[.2,.4],[.17,.455],[0,.46]],0,0,0,{n:8,c:wood})
  wheel(b,0,.385,0,.235,red,{rx:PI/2})
 },
 lamp(b){
  flange(b,0,.04,0,.22);flange(b,0,.11,0,.16)
  curl(b,[[0,.05,0],[0,1.2,0],[0,2.6,0],[0,3.1,0],[.12,3.28,0],[.34,3.3,0],[.42,3.18,0]],.065,cop,13,5)
  for(const y of [.62,1.9,2.75])flange(b,0,y,0,.1)
  wheel(b,0,1.25,-.12,.11);rod(b,[0,1.25,0],[0,1.25,-.12],.02,dk2,4)
  rod(b,[0,2.45,0],[.33,3.24,0],.018,dk2,4)
  b.lathe([[.2,-.03],[.13,.07],[.04,.11]],.42,3.11,0,{n:8,c:dk2});cage(b,.42,2.96,0,.13,.22);drip(b,.42,2.83,0,.1)
 },
 pendant(b){
  flange(b,0,-.03,0,.13);rod(b,[0,-.03,0],[0,-.45,0],.05,cop,7);flange(b,0,-.45,0,.085)
  curl(b,[[-.3,-.72,0],[-.26,-.55,0],[0,-.5,0],[.26,-.55,0],[.3,-.72,0]],.038,cop,7,5)
  for(const x of [-.3,.3]){b.lathe([[.13,-.02],[.08,.06],[.03,.08]],x,-.76,0,{n:8,c:dk2});cage(b,x,-.91,0,.11,.2)}
  rod(b,[0,-.5,0],[0,-.74,0],.02,dk2,4);gem(b,.07,.07,0,-.74,0,{c:red});drip(b,0,-.82,0,.2)
 },
 sconce(b){
  disc(b,.13,.035,0,-.08,-.018,{c:dk2,n:8});for(const x of [-.085,.085])disc(b,.018,.02,x,-.08,-.04,{c:cop,n:4})
  curl(b,[[0,-.08,-.02],[0,-.08,-.14],[0,-.04,-.2],[0,.03,-.21]],.035,cop,5,5)
  cage(b,0,.15,-.21,.11,.2);gem(b,.03,.04,0,.3,-.21,{c:dk2})
 },
 planter(b){
  for(const x of [-.6,.6]){b.box(.2,.2,.62,x,.1,0,{c:dk2,bevel:.04})}
  const half=Array.from({length:9},(_,i)=>[cos(PI+PI*i/8)*.33,sin(PI+PI*i/8)*.38])
  b.slab(half,1.64,0,.53,0,{c:rust,ry:PI/2})
  for(const x of [-.84,-.28,.28,.84])b.slab(half.map(([x,y])=>[x*1.07,y*1.07]),.07,x,.54,0,{c:x*x>.5?cop:dk2,ry:PI/2})
  for(const z of [-.335,.335])rod(b,[-.88,.54,z],[.88,.54,z],.03,cop,6)
  b.box(1.64,.03,.6,0,.525,0,{c:'#1d1420'})
  for(const [x,z,h,r,c] of [[-.55,0,1.15,.24,bloom],[.08,.04,1.42,.29,lf2],[.6,-.03,.98,.2,bloom],[-.2,-.13,.8,.12,lf2],[.35,.12,.75,.11,bloom]]){
   curl(b,[[x,.5,z],[x+.05,h*.75,z],[x,h-.04,z]],.035,lf,5,5)
   b.lathe([[0,-.02],[r*.8,-.04],[r,.0],[r*.72,r*.45],[0,r*.6]],x,h-.04,z,{n:8,c:c})
   for(const a of [-1,.9,2.6]){rod(b,[x+sin(a)*r*.85,h-.06,z-cos(a)*r*.85],[x+sin(a)*r*.85,h-.14-r*.2,z-cos(a)*r*.85],.012,goo,3)}}
  drip(b,.28,.55,-.35,.2);drip(b,-.34,.55,-.35,.1)
 },
 tree(b){
  b.lathe([[.68,0],[.68,.36],[.75,.39],[.75,.46],[.58,.46],[.56,.4],[0,.42]],0,0,0,{n:12,c:[brown,rust]})
  for(const y of [.07,.3])flat(b,.69,.03,0,y,0,{c:dk2});flat(b,.75,.025,0,.43,0,{c:cop});b.lathe([[.55,.425],[0,.45]],0,0,0,{n:8,c:mix(goo,dk,.55)})
  b.around(6,()=>disc(b,.024,.025,0,.18,-.67,{c:cop,n:5}),PI/12)
  b.cyl(.13,2.1,0,1.45,0,{c:cop,n:9});for(const y of [.5,1.4,2.45])flange(b,0,y,0,.19)
  wheel(b,0,1.4,-.2,.17)
  for(const [dx,dz,y,r,c] of [[0,0,3.55,.5,bloom],[-.72,.05,2.95,.38,lf2],[.74,-.05,3.15,.4,lf2],[.05,-.5,2.8,.26,bloom],[-.05,.55,2.9,.28,bloom]]){
   curl(b,dx||dz?[[0,2.2,0],[dx*.4,2.42,dz*.4],[dx*.9,2.55,dz*.9],[dx,y-.05,dz]]:[[0,2.4,0],[0,y,0]],.07,cop,5,5)
   b.lathe([[0,-.06],[r*.82,-.09],[r,-.02],[r*.7,r*.42],[0,r*.55]],dx,y,dz,{n:8,c:c});flat(b,r*.93,.02,dx,y-.03,dz,{c:goo,n:8})
   for(const a of [-.8,.9])drip(b,dx+sin(a)*r*.9,y-.05,dz-cos(a)*r*.9,.12+r*.25*(1+sin(a*3)))}
  for(let i=0;i<8;i++){const a=i*tau/8;leaf(b,[cos(a)*.2,.45,sin(a)*.2],[cos(a)*.55,.62,sin(a)*.55],.1,lf)}
 },
 rail(b){
  for(let i=0;i<11;i++)b.cyl(.036,.9,-.83+i*.168,.55,0,{c:i%4===2?cop:steel,n:5,open:true})
  b.box(2,.16,.07,0,.1,0,{c:dk2});for(let i=0;i<5;i++)b.box(.11,.15,.015,-.76+i*.38,.1,-.038,{c:'#f0a12b',rz:-.6})
  rod(b,[-1,1.05,0],[1,1.05,0],.058,cop,6);for(const x of [-.34,.34])b.cyl(.078,.07,x,1.05,0,{c:dk2,rz:PI/2,n:6})
  this.railpost(b,-1)
 },
 railpost(b,x=0){flange(b,x,.03,0,.1);b.cyl(.065,1.04,x,.55,0,{c:cop,n:8});flange(b,x,.92,0,.085);b.ball(.095,x,1.08,0,{c:dk2,detail:0})},
 queue(b){
  b.lathe([[.19,0],[.19,.05],[.07,.08],[0,.08]],0,0,0,{n:8,c:dk2});b.cyl(.04,.82,0,.48,0,{c:cop,n:7});b.ball(.07,0,.9,0,{c:red,detail:0})
  curl(b,[[0,.83,0],[.1,.86,0],[1.4,.86,0],[1.5,.78,0],[1.5,.72,0]],.028,steel,8,5);flange(b,.4,.86,0,.042,{rz:PI/2})
 },
 stall(b){
  cartBase(b,[brown,rust],cop,steel,dk2,'pipe')
  for(const x of [-.55,.55]){disc(b,.17,.04,x,.57,-.59,{c:dk2,n:12});wheel(b,x,.57,-.63,.13)}
  for(const x of [-1.18,1.18]){for(const z of [-.55,.55])b.cyl(.045,1.72,x,1.72,z,{c:cop,n:7})
   curl(b,[[x,2.56,-.55],[x,2.72,-.3],[x,2.78,0],[x,2.72,.3],[x,2.56,.55]],.045,cop,6,5)
   flange(b,x,1.7,-.55,.07)}
  vault(b,2.6,1.44,0,2.6,0,.3,.05,rust,7)
  for(const x of [-.78,0,.78])vault(b,.12,1.5,x,2.6,0,.32,.05,dk2,6)
  for(const z of [-.71,.71])rod(b,[-1.3,2.6,z],[1.3,2.6,z],.045,cop,6)
  for(const [x,l] of [[-.95,.14],[-.4,.08],[.5,.18],[1.05,.1]])drip(b,x,2.58,-.73,l)
  for(const x of [-.55,.55]){rod(b,[x,2.6,-.6],[x,2.5,-.6],.012,dk2,3);cage(b,x,2.39,-.6,.09,.17)}
 }}
}
