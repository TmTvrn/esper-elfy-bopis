// Art Room (#45) seat: art-cloud. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// A3 Cloud Room, Attic (level 2), x -40..-26, z 17..36, floor finish y 12.08, ceiling 5.8 m. Group names carry the level suffix 2:
// 'cloud2' by day and 'night2' for the lamps and pools the Night button shows.
// Decisions carried here (coordination/art-room/applied/cloud.md):
//   Studio 105 Prismmilk Pellune (salvage-element: the creature only): the 1.6 m hero plush on the rim of the reading pit, facing the south doorway.
//   Products 296 Baby Muscles (keep as drawn): green alien with the flexed arm, hanging card and ring handle, as a big package on a felt panel.
//   Products 312 + 314 Nibbin (style reference): deep-scoop soft rubber bowls in yellow, green, purple and salmon on a purple plinth. Not a toy.
//   Products 303 Fuzzy Theory (crop the creature): the patchwork plush on a felt perch in the plush section.
//   Products 331 Snugbug Home (rework the cushions, explore a pillow fort) and 333 Soft Apocalypse (soft blocks, F fixed so it no longer reads as E):
//     a PILLOW FORT of nap cushions with the soft blocks beside it, in the den near the plush and the reading nooks. 332 and 334 (logos) retired.
// Plus the Opus brief (seat A, Pellune Den): a layered cloud canopy over a reading pit with cushion steps, three child-height nooks on the west
// edge, nest rims along the stock runs and warm low lamps for night.
import {cloudQuilts} from '../../style/land-paintings.mjs'
import * as T from 'three'
import {V,ctx,cos,sin,tau} from '../../core/scene-context.mjs'
import bmLetters from '../../../assets/logos/babymuscles-lettering.jpg?inline'
import {randomAt} from '../../core/random.mjs'
import {times} from '../../core/lists.mjs'
import {mixPoints,addScaled} from '../../core/points.mjs'   // N52, 7:4 cream field with navy BABY / MUSCLES
import {requestRedraw} from '../../core/redraw.mjs'

const FY=12.08
const PI=Math.PI

const add=(name,m)=>ctx.groups[name].add(m)
// Soft palette: every colour here sits between L* 65 and 98 so the room stays lighter and softer than Crystal Choir.
const CREAM='#fff0d6', BLUSH='#f4c7d8', LAV='#cdbdf0', BUTTER='#fae3a0', MINT='#c6ead9', WHITE='#fffaf0'
const PERI='#7352bd', PERI2='#c997d1', AMBER='#ffae24', INK='#3a2a4a', JADE='#6fe0a8'
// Nibbin lower-left palette (Products 314): yellow, green, purple, salmon, plus the cream of the plates.
const NY='#f4c430', NG='#2e9b82', NP='#8a63c9', NS='#f2705d', NC='#f6ecd8'
// Baby Muscles (Products 296).
const BG='#9ac43a', BG2='#7fa82c', CARD='#efe6cc', NAVY='#16224a', IRIS='#7a52a8'

const y0=r=>FY+r
const put=(...a)=>ctx.put(...a)
const blob=(x,y,z,rx,ry,rz,c,lit=false,kind='seed')=>put(kind,x,y,z,rx,ry,rz,c,0,0,0,lit)

// ---- night helpers ---------------------------------------------------------------------------------------------------
const poolMats={}
function poolMat(rgb){
 if(poolMats[rgb])return poolMats[rgb]
 const cv=document.createElement('canvas');cv.width=cv.height=128
 const a=cv.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,`rgba(${rgb},0.8)`);g.addColorStop(.5,`rgba(${rgb},0.3)`);g.addColorStop(1,`rgba(${rgb},0)`)
 a.fillStyle=g;a.fillRect(0,0,128,128)
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
 return poolMats[rgb]=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2})
}
const disc=new T.CircleGeometry(1,24)
function pool(x,y,z,rx,rz,rgb='255,190,110',wallY){
 const m=new T.Mesh(disc,poolMat(rgb));m.position.copy(V(x,y,z))
 if(wallY===undefined){m.rotation.x=-PI/2;m.scale.set(rx,rz,1)}else{m.rotation.y=wallY;m.scale.set(rx,rz,1)}
 add('night2',m)
}
function glow(x,y,z,power,range,color='#ffc98a'){const p=new T.PointLight(color,power,range,2);p.position.copy(V(x,y,z));add('night2',p)}
function spot(from,to,power,angle,range,color='#ffd9a0'){
 const s=new T.SpotLight(color,power,range,angle,.6,2);s.position.copy(V(...from));s.target.position.copy(V(...to));add('night2',s);add('night2',s.target)
}

// ---- soft masses ----------------------------------------------------------------------------------------------------------
// A cloud puff: a cluster of overlapping ellipsoids. r is the overall radius, flat the height ratio.
function puff(cx,cy,cz,r,col,seed,flat=.62,under=null){
 if(under)blob(cx,cy-r*flat*.4,cz,r*1.06,r*flat*.65,r*1.0,under,true)      // lit underbelly: the shaded underside of a cloud stays pale
 const n=5
 for(let i=0;i<n;i++){
    const a=randomAt(seed*7+i)*tau, d=i?r*(.38+.22*randomAt(seed*3+i)):0, s=i?r*(.55+.2*randomAt(seed*5+i)):r
    blob(cx+cos(a)*d,cy+(i?r*flat*.12*randomAt(seed+i*2):0),cz+sin(a)*d,s,s*flat,s*.94,col)
 }
}
// Tube loop through points given as [x,y,z]; used for the ear hoops and the pack ring handle.
const loop=(pts,r,col,smooth=true)=>ctx.tube(pts,r,col,false,smooth)

// ---- geometry of the room --------------------------------------------------------------------------------------------------
const PIT={x:-30.9,z:22.6,rx:2.2,rz:1.8}     // footprint of the reading pit: x -33.1..-28.7, z 20.8..24.4

// Tailored fabric, piping and baked illumination share one indexed mesh. Heights
// are above the finished floor. Keep the plan's north convention until upload.
const GOLD='#ffbf59', PEACH='#ff9777', PLUM='#663459', THREAD='#ffda91'

const along=(n,f)=>times(n+1,i=>f(i/n))

const shade=(c,k)=>new T.Color(c).multiplyScalar(k)
function sewing(){
 const xyz=[],rgb=[],indices=[]
 function pin([x,y,z],c,k=1){
    const {r,g,b}=shade(c,k)
    xyz.push(x,FY+y,-z);rgb.push(r,g,b)
    return xyz.length/3-1
 }
 function sew(a,b,closed=true){
    for(let i=0;i<a.length-(closed?0:1);i++){
       const j=(i+1)%a.length
       if(a[i]!==a[j])indices.push(a[i],b[i],a[j])
       if(b[i]!==b[j])indices.push(a[j],b[i],b[j])
    }
 }
 function panel([a,b,c,d],col,lo=.54,hi=1){
    sew([pin(a,col,lo),pin(b,col,lo)],[pin(d,col,hi),pin(c,col,hi)],false)
 }
 // Sweep the cord with a transported normal, so the spirals have no twist at corners.
 function cord(path,r,c,n=4){
    let prev,axis
    for(let i=0;i<path.length;i++){
       const t=new T.Vector3(...path[Math.min(i+1,path.length-1)]).sub(new T.Vector3(...path[Math.max(i-1,0)])).normalize()
       axis??=Math.abs(t.z)<.85?new T.Vector3(0,0,1):new T.Vector3(0,1,0)
       axis.addScaledVector(t,-axis.dot(t)).normalize()
       const b=new T.Vector3().crossVectors(t,axis)
       const row=times(n,j=>{
          const a=j*tau/n,d=axis.clone().multiplyScalar(cos(a)).addScaledVector(b,sin(a))
          return pin(d.clone().multiplyScalar(r).add(new T.Vector3(...path[i])).toArray(),c,.75+.33*d.y-.14*d.x-.07*d.z)
       })
       if(prev)sew(prev,row)
       prev=row
    }
 }
 // A line of running stitch on a narrow trim. Each dash is just two triangles.
 function hem(path,offset,c=THREAD){
    const shift=p=>p.map((x,i)=>x+offset[i])
    for(let i=1;i<path.length;i++){
       const a=path[i-1],b=mixPoints(a,path[i],.68)
       panel([a,b,shift(b),shift(a)],c,.83,1.15)
    }
 }
 // Cross-stitches along a seam path: crisp hand-sewn 'X' marks in the merged fabric mesh.
 function xstitch(path,sideVec,c=THREAD,thick=.012){
    
    for(let i=1;i<path.length;i++){
       const a=path[i-1],b=mixPoints(a,path[i],.56)
       const seg=b.map((v,j)=>v-a[j]), len=Math.hypot(...seg)||1
       const t=seg.map(v=>v/len*thick)
       for(const sg of [-1,1]){
          const p0=addScaled(a,sideVec,sg),p1=addScaled(b,sideVec,-sg)
          panel([p0,p1,addScaled(p1,t,1),addScaled(p0,t,1)],c,.86,1.16)
       }
    }
 }
 // Two-tone vertically shaded faceted orb (warm glowing underside into soft upper tint).
 function orb([x,y,z],rx,ry,rz,cBot,cTop,n=12){
    const lo=new T.Color(cBot),hi=new T.Color(cTop)
    let prev
    for(const [dy,r,t,k] of [[-1,0,0,1.08],[-.62,.8,.18,1.05],[0,1,.48,.96],[.62,.8,.82,.84],[1,0,1,.74]]){
       const col=lo.clone().lerp(hi,t)
       const row=r?times(n,i=>{
          const a=tau*i/n
          return pin([x+rx*cos(a)*r,y+ry*dy,z+rz*sin(a)*r],col,k+.09*sin(a*3+dy*4)-.08*cos(a))
       }):Array(n).fill(pin([x,y+ry*dy,z],col,k))
       if(prev)sew(prev,row)
       prev=row
    }
 }
 // Plump faceted plush star (facing -z at yaw=0) for pillows, badges and celestial canopy charms.
 function star([x,y,z],r,thick,c,yaw=0,pts=5){
    const cy=cos(yaw),sy=sin(yaw),m=pts*2
    const pt=(u,v,w)=>[x+u*cy-w*sy,y+v,z-u*sy-w*cy]
    const rim=times(m,i=>{
       const a=PI/2+i*tau/m, rad=i%2?r*.46:r
       return pin(pt(cos(a)*rad,sin(a)*rad,0),c,i%2?.76:.98)
    })
    const front=Array(m).fill(pin(pt(0,0,thick),c,1.18))
    const back=Array(m).fill(pin(pt(0,0,-thick),c,.68))
    sew(rim,front);sew(back,rim)
 }
 function bead([x,y,z],rx,ry,rz,c,n=8){
    let prev
    for(const [dy,r,k] of [[-1,0,.25],[-.61,.8,.45],[0,1,.76],[.64,.79,1],[1,0,1.3]]){
       const row=r?times(n,i=>{
          const a=tau*i/n
          return pin([x+rx*cos(a)*r,y+ry*dy,z+rz*sin(a)*r],c,k-.13*cos(a)+.11*sin(3*a))
       }):Array(n).fill(pin([x,y+ry*dy,z],c,k))
       if(prev)sew(prev,row)
       prev=row
    }
 }
 function oval(x,y,z,rx,rz,c,edge,n=16){
    const core=Array(n).fill(pin([x,y,z],c))
    sew(core,times(n,i=>pin([x+rx*cos(tau*i/n),y,z+rz*sin(tau*i/n)],edge)))
 }
 function finish(){
    // Under the park's lamps the pale floor and the cloud ceiling keep their shapes only in a deeper tone.
    for(let i=0;i<xyz.length;i+=3){const y=xyz[i+1],k=y<12.2?.66:y>16.2?.7:y>14.5?.86:1;if(k<1)for(let j=0;j<3;j++)rgb[i+j]*=k}
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    geo.setIndex(indices)
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
    m.name='Cloud Room · stitched quilts and nightlights'
    add('cloud2',m)
 }
 return {pin,sew,cord,hem,xstitch,panel,bead,orb,star,oval,finish}
}

// Faceted crescent with a folded ridge. Its tips meet at the outer arc's endpoints.
function crescent({pin,sew},pt){
 let prev
 for(const [bow,h,c] of [[.86,0,'#ffb238'],[.49,.18,'#fff39b'],[.15,.09,'#ffb531'],[.15,-.03,'#c97028']]){
    const row=along(10,t=>{
       const s=sin(PI*t)
       return pin(pt(.26-bow*s-.21*s*s,-cos(PI*t),h*s),c,.67+.4*t+.1*sin(t*5*PI))
    })
    if(prev)sew(prev,row,false)
    prev=row
 }
}

function canopy(fabric){
 const {x:cx,z:cz}=PIT,{pin,sew,cord,bead,orb,star,hem,xstitch,panel}=fabric
 // Four tiers, from a lilac field of distant puffs down to the warm central quilt.
 // Each gore's pinched boundaries lift and narrow at the piped perimeter.
 function quilt(x,y,z,rx,rz,h,n,turn,detail){
    const m=n*(detail?6:4)
    function point(a,r,lift=0){
       const puff=(1-cos((a-turn)*n))*.5, width=r*(.91+.09*puff*r)
       return [x+rx*width*cos(a),y+h*(.79*r*r+.21*r*r*r*r-.2*puff*r)+lift,z+rz*width*sin(a)]
    }
    let prev=Array(m).fill(pin([x,y,z],detail===2?'#fff5c4':'#f3d2f2'))
    const colors=detail===2?['#fff7c6','#ffe4ae','#ffc4a0','#eb9bb0','#ffc7bd','#e59ab0']:
       detail?['#ffe2b4','#f7beae','#eab0c6','#bd86be','#ecabc2','#c580ae']:['#e6c8f0','#c9a0d4','#9e6196']
    const radii=detail?[.24,.51,.74,.89,.97,1]:[.43,.82,1]
    for(const [j,r] of radii.entries()){
       const row=times(m,i=>{
          const a=i*tau/m+turn
          return pin(point(a,r),colors[j],.95-.12*cos(n*a-n*turn)+.14*sin(i*73+j*51))
       })
       sew(prev,row);prev=row
    }
    const top=times(m,i=>pin(point(i*tau/m+turn,.93,h*.33),'#995485'))
    sew(prev,top);sew(top,Array(m).fill(pin([x,y+1.15*h,z],'#793861')))
    if(!detail)return
    const edge=along(m,t=>point(t*tau+turn,1))
    cord(edge,detail===2?.043:.031,PEACH,5)
    bead([x,y-.026,z],.135,.092,.135,GOLD)
    for(let i=0;i<n;i++){
       const a=i*tau/n+turn
       cord([ [x,y,z],...radii.map(r=>point(a,r,-.008)) ],.016,'#e69777')
       if(detail===2){
          const seam=along(14,t=>point(a,.12+t*.86,-.025))
          hem(seam,[.015*sin(a),-.004,-.015*cos(a)])
          xstitch(along(6,t=>point(a,.28+t*.68,-.032)),[.028*sin(a),-.003,-.028*cos(a)],'#ffe5a3',.01)
          bead(point(a,1),.084,.073,.084,GOLD)
          const b=a+tau/n
          cord(along(8,t=>point(a+(b-a)*t,1.025,.05+.62*(t-.5)**2)),.016,GOLD)
       }else if(i%2===0){
          hem(along(7,t=>point(a,.2+t*.74,-.022)),[.013*sin(a),-.003,-.013*cos(a)])
       }
    }
 }
 for(let i=0;i<4;i++)for(let j=0;j<5;j++){
    quilt(-38.2+3.42*i,4.66+.21*randomAt(17*i+j),18.95+3.74*j,1.8,1.97,.48,5,i+j,0)
 }
 for(const [radius,count,y,w,h] of [[3.49,8,3.99,1.32,.86],[2.41,7,3.36,1.15,.79]]){
    const track=t=>[cx+radius*cos(t),y+h+.13,cz+radius*sin(t)]
    cord(along(count*6,t=>track(t*tau)),.028,'#f79352',5)
    for(let i=0;i<count;i++){
       const a=tau*i/count+.13, b=a+tau/count
       quilt(cx+radius*cos(a),y+.11*sin(3*a),cz+radius*sin(a),w,w*.94,h,6,a,1)
       const line=along(8,t=>[cx+radius*cos(a+(b-a)*t),y+.45-.66*sin(t*PI),cz+radius*sin(a+(b-a)*t)])
       cord(line,.016,GOLD);bead(line[4],.075,.117,.075,'#7dd6ac')
       // Twinkling pearl drops & ringed celestial stars suspended high from the gold swags.
       if(radius<3&&i%2===0){
          const [sx,sy,sz]=line[4], dropY=sy-.28
          cord([[sx,sy-.09,sz],[sx,dropY,sz]],.008,GOLD,4)
          star([sx,dropY-.04,sz],.105,.034,'#ffe894',(sx-cx)*.18,5)
          cord(along(10,t=>[sx+.135*cos(t*tau),dropY-.04+.035*sin(t*tau),sz+.135*sin(t*tau)]),.01,GOLD,4)
       }else if(i%2===1){
          const [sx,sy,sz]=line[4]
          cord([[sx,sy-.08,sz],[sx,sy-.25,sz]],.007,GOLD,4)
          bead([sx,sy-.28,sz],.042,.058,.042,i%3?'#fff3d6':'#ffd2e0',6)
       }
       cord([track(a),[cx+radius*cos(a),5.54,cz+radius*sin(a)]],.014,GOLD)
    }
 }
 quilt(cx,2.78,cz-.24,2.33,1.89,.87,8,-PI/2,2)
 // Central boss delicate pearl-and-star drop (stays high above 2.52 m, clear of Pellune).
 cord([[cx,2.74,cz-.24],[cx,2.56,cz-.24]],.009,GOLD,4)
 bead([cx,2.63,cz-.24],.038,.044,.038,'#82dcb0',6)
 star([cx,2.52,cz-.24],.072,.024,'#fff2a6',0,5)
 // Pastel vertical ribbon streamers draping behind the central canopy hem (z 25.55, behind Pellune, y 2.15..2.92).
 {
    const rCols=['#ff9cb2','#ffe08a','#8ce0be','#cbb4f2','#ffab84','#6dc9c7','#f7c5dc']
    for(let i=0;i<15;i++){
       const rx=cx-1.35+i*.193, rz=25.52+.08*sin(i*1.7), len=.46+.28*randomAt(i*11+3)
       const yTop=2.92, yBot=yTop-len, col=rCols[i%rCols.length]
       const w=.036
       panel([[rx-w,yBot,rz],[rx+w,yBot,rz],[rx+w,yTop,rz+.03],[rx-w,yTop,rz+.03]],col,.84,1.12)
       bead([rx,yBot-.018,rz],.024,.026,.024,GOLD,5)
    }
 }
 // Two expressive sprout plushes tucked in the near hem.
 for(const s of [-1,1]){
    const x=cx+s*1.09, z=cz-1.77, y=3.64+.07*s
    orb([x,y,z],.185,.185,.165,s<0?'#ff86ba':'#ffbe86',s<0?'#ffc6e0':'#ffebd2',10)
    for(const d of [-1,1]){
       bead([x+.06*d,y+.027,z-.148],.026,.03,.019,'#331c39',6)
       bead([x+.06*d+.008,y+.037,z-.163],.009,.009,.008,WHITE,5)
       bead([x+.105*d,y-.012,z-.132],.028,.018,.015,'#ff7b96',6)
       cord([[x,y+.15,z],[x+.115*d,y+.255,z]],.018,'#8fa844')
       put('round',x+.115*d,y0(y+.245),z,.098,.05,.048,'#c1e466',0,0,d*.46)
    }
    cord(along(5,t=>[x+.05*(t-.5),y-.025-.018*sin(PI*t),z-.158]),.007,INK,4)
 }
 // Little sprout plushies perched on the canopy tier rims (each its own colour, face count and leaf shape), plus faceted hanging moon gems.
 {
    const SPC=[['#ff86ba','#ffc6e0'],['#ffd05a','#fff0b0'],['#8ce0be','#d8f8ea'],['#b9a0f4','#e6dcff'],['#ffab84','#ffe0c8'],['#7fcfe8','#d8f2fb']]
    function sprout(x,y,z,k,r=.17){
       const [lo,hi]=SPC[k%6]
       orb([x,y,z],r,r*.92,r*.88,lo,hi,8)
       const f=z-r*.82
       const eyes=[[[-.28,.12],[.28,.12]],[[0,.1]],[[-.34,.1],[0,.2],[.34,.1]],[[-.26,.16],[.3,.06]]][k%4]
       for(const [u,v] of eyes){
          bead([x+u*r,y+v*r,f-.004],r*.2,r*.23,r*.12,'#331c39',6)
          bead([x+u*r+r*.06,y+v*r+r*.08,f-.018],r*.07,r*.07,r*.05,WHITE,4)
       }
       for(const s of [-1,1])bead([x+s*r*.58,y-r*.16,f-.002],r*.17,r*.1,r*.08,'#ff7b96',5)
       if(k%3===1)cord(along(4,t=>[x+r*.2*(t-.5),y-r*.2-r*.07*sin(PI*t),f-.01]),.006,INK,4)
       else bead([x,y-r*.17,f-.004],r*.1,r*.07,r*.06,'#7a2a4a',5)
       const top=y+r*.88
       if(k%3===0){ // paired round leaves
          for(const d of [-1,1]){cord([[x,top-.02,z],[x+.09*d*r/.17,top+r*.55,z]],.014,'#8fa844',4);put('round',x+.115*d*r/.17,y0(top+r*.68),z,.098*r/.17,.05*r/.17,.048*r/.17,k%2?'#c1e466':'#8fdc78',0,0,d*.46)}
       }else if(k%3===1){ // one big curled leaf
          cord(along(7,t=>[x+.03*sin(t*PI),top-.02+.4*r*t*1.9,z]),.014,'#8fa844',4)
          put('round',x+.06,y0(top+r*.9),z,.12*r/.17,.06*r/.17,.05*r/.17,'#b0e86a',0,0,.5)
       }else{ // bud on a curled stalk
          cord(along(8,t=>[x+.09*sin(t*PI*1.4),top-.02+r*1.2*t,z]),.013,'#8fa844',4)
          bead([x+.09*sin(1.4*PI),top+r*1.2,z],.036,.044,.036,'#ffd2e0',6)
          put('round',x-.07,y0(top+r*.55),z,.07,.035,.04,'#a8e060',0,0,.4)
       }
    }
    // Rim sprouts: on the south-facing edge of the upper tiers, a ring of five and four, each a different colour.
    let n=0
    for(const [radius,count,y,w,h] of [[3.49,8,3.99,1.32,.86],[2.41,7,3.36,1.15,.79]]){
       for(let i=0;i<count;i++){
          const a=tau*i/count+.13
          const th=-PI/2+(i%2?.42:-.38)
          const qx=cx+radius*cos(a),qy=y+.11*sin(3*a),qz=cz+radius*sin(a)
          if(sin(a)>.45)continue                      // keep them on the south and flanks where the eye looks up at the rim
          sprout(qx+w*.9*cos(th),qy+h*.9+.1,qz+w*.94*.9*sin(th),n++,.2+.05*randomAt(n*5))
       }
    }
    for(const [x,z] of [[-34.78,20.9],[-31.36,20.95],[-27.94,20.85]])sprout(x,4.62+.58,z,n++,.22)
    // Faceted hanging moon gems on twin gold cords, clear of the pit, Pellune and the 2.2 m headroom line.
    // Three big moon lanterns at eye-catching height (2.2 m headroom kept): left, centre and right of the throne.
    for(const [mx,my,mz,r,yaw,flip] of [[cx-2.12,2.52,cz-2.1,.31,-.3,1],[cx+1.36,2.52,cz-2.1,.31,.3,-1],[cx-.04,2.53,cz-.95,.32,0,1]]){
       for(const d of [-.05,.05])cord([[mx+d,Math.min(my+r+1.2,4.0),mz],[mx+d*.4,my+r*.95,mz]],.008,GOLD,4)
       bead([mx,my+r*1.02,mz],.028,.04,.028,'#82dcb0',6)
       orb([mx,my,mz],r,r,r,'#fff3c4','#f59a8e',8)
       cord(along(12,t=>[mx+r*1.01*cos(t*tau),my,mz+r*1.01*sin(t*tau)]),.012,GOLD,4)
       bead([mx,my+r*.93,mz],.1,.045,.1,GOLD,8)
       crescent(fabric,(u,v,w)=>{
          const a=flip*(u-.17)*r*.9,b=(w+1.04)*r
          return [mx+a*cos(yaw)-b*sin(yaw),my+v*r*.84,mz-a*sin(yaw)-b*cos(yaw)]
       })
       bead([mx,my-r-.04,mz],.03,.04,.03,GOLD,6)
       star([mx,my-r-.15,mz],.06,.02,'#fff2a6',yaw,5)
    }
 }
 // Original light anchors. Inset the warm crescent into a multi-tone glowing rose-glass orb.
 for(const [x,z,s,flip] of [[-33.6,22,.9,1],[-28,23.2,.75,-1],[-30.9,25.3,.8,1]]){
    const y=2.44,r=.275*s
    cord([[x,4.4,z],[x,y+r,z]],.016,GOLD,5)
    for(const [h,size,col] of [[.028,.075,GOLD],[.145,.08,'#82dcb0'],[.255,.046,GOLD]])bead([x,y+r+h,z],size,size,size,col)
    orb([x,y,z],r,r,r,'#ffdd9e','#d888a0',12)
    bead([x,y-r-.035,z],.034,.045,.034,GOLD,6)
    // Face each lantern into the room, with the front crescent turned toward the door.
    const yaw=(x-cx)*.16
    crescent(fabric,(u,v,w)=>{
       const a=flip*(u-.17)*r*.82,b=(w+.98)*r
       return [x+a*cos(yaw)-b*sin(yaw),y+v*r*.79,z-a*sin(yaw)-b*cos(yaw)]
    })
 }
}

function pit(fabric){
 const {x:cx,z:cz}=PIT,{pin,sew,cord,hem,xstitch,bead,orb,star,oval,panel}=fabric
 const P=(x,y,z)=>[cx+x,y,cz+z]
 const orbit=(rx,rz,y,n)=>along(n,t=>P(rx*cos(t*tau),y,rz*sin(t*tau)))
 // Quiet facets in the lilac carpet fade out at the edges of the room.
 let previous
 for(let row=0;row<=10;row++){
    const line=times(15,i=>{
       const x=-39.75+i*13.5/14,z=17.27+row*1.066
       const fade=1-Math.min(1,i/2,(14-i)/2,row/2,(10-row)/2)
       const tint=shade('#bd7fd0',.9+.18*randomAt(i+row*15)).lerp(new T.Color('#c692d8'),fade)
       return pin([x,.003,z],tint)
    })
    if(previous)sew(previous,line,false)
    previous=line
 }
 for(const [x,z,rx,rz,n] of [[cx,cz,3.21,2.705,12],[-37.1,24.1,.97,.94,12],[-36.08,26.48,1.53,.68,12],[-26.9,21.75,.55,1.18,10]]){
    oval(x,.006,z,rx,rz,'#71406a','#c589bd',n)
 }
 // Quilted chamfered golden overlay & running-stitch border atop the Pogoform mat (x -35..-32.5, z 20..21.45, h 0.07).
 {
    const x0=-35.0, x1=-32.5, z0=20.0, z1=21.45, xm=(x0+x1)/2, zm=(z0+z1)/2, ch=.36
    const oct=[[x0+ch,z0],[x1-ch,z0],[x1,z0+ch],[x1,z1-ch],[x1-ch,z1],[x0+ch,z1],[x0,z1-ch],[x0,z0+ch]]
    const topRing=oct.map(([x,z],i)=>pin([x,.076,z],'#f6c453',.92+.1*sin(i*2.3)))
    const edgeRing=oct.map(([x,z])=>pin([x,.012,z],'#d48d36',.75))
    sew(Array(8).fill(pin([xm,.082,zm],'#ffe07d',1.04)),topRing)
    sew(topRing,edgeRing)
    const stitchLoop=oct.map(([x,z])=>[xm+(x-xm)*.91,.081,zm+(z-zm)*.88])
    stitchLoop.push(stitchLoop[0])
    cord(stitchLoop,.009,'#d48938',4)
    for(let i=1;i<stitchLoop.length;i++)hem(along(i%2?8:14,t=>mixPoints(stitchLoop[i-1],stitchLoop[i],t)),[0,.012,.008],'#fff1b8')
 }
 // Low oval mat, with a piped outer selvage and concentrically stitched game board.
 put('post',cx,y0(.02),cz,3.1,.04,2.6,'#c295bd')
 oval(cx,.043,cz,3.1,2.6,'#aa709f','#f4c5d8',12)
 const rim=orbit(2.995,2.513,.049,12)
 cord(rim,.012,'#c58d84')
 for(let i=1;i<rim.length;i++)hem(along(12,t=>mixPoints(rim[i-1],rim[i],t)),[.006,.019,.003])
 put('post',cx,y0(.075),cz,1.85,.11,1.45,'#a66f99')
 oval(cx,.132,cz,1.85,1.45,'#ffdac4','#bd88ab',12)
 for(const r of [.7,1.25]){
    cord(orbit(r,r*.82,.142,36),.015,'#cd8a78',4)
    hem(orbit(r,r*.82,.159,64),[.017,0,.016])
 }
 // Eight-ray stuffed sun with two moons and quilted game counters.
 for(let i=0;i<8;i++){
    const a=i*PI/4
    const pt=(t,r,h)=>P(r*cos(t),h,r*sin(t))
    const tip=pin(pt(a,.465,.16),'#f18e37')
    sew([pin(pt(a-.4,.225,.148),'#d57837'),pin(pt(a,.235,.225),BUTTER),pin(pt(a+.4,.225,.148),'#d57837')],[tip,tip,tip],false)
 }
 bead(P(0,.19,0),.27,.055,.27,'#ffbf42',16)
 bead(P(0,.235,0),.105,.022,.105,'#ffe68a',10)
 cord(orbit(.235,.235,.221,20),.009,'#ffec95')
 for(const s of [-1,1]){
    crescent(fabric,(u,v,w)=>P(s*(.92-u*.26),.154+w*.145,v*.33))
    const z=s<0?-.51:-.62,x=s*.43,c=s<0?'#afd49c':'#d58fc7'
    oval(cx+x,.14,cz+z,.17,.16,'#6a3456','#bd85a1')
    put('post',cx+x,y0(.19),cz+z,.115,.105,.115,c)
    bead(P(x,.242,z),.092,.012,.092,c)
    cord(along(12,t=>P(x+.098*cos(t*tau),.244,z+.098*sin(t*tau))),.007,THREAD,4)
 }
 // Three low themed throw pillows nestled cleanly inside the pit rim (<= 0.34 m, leaving the sun-and-moons game board open).
 {
    // Scalloped cream-and-blush cloud pillow (east inner rim).
    const [kx,ky,kz]=P(1.16,.20,.56)
    oval(kx,.142,kz,.32,.22,'#7a4168','#c996b5',10)
    for(const [dx,dz,rx,ry,rz,col] of [[0,0,.17,.105,.14,'#fff4e0'],[-.14,-.02,.11,.088,.11,'#ffd9e6'],[.14,-.01,.11,.088,.11,'#fff0d6'],[0,.06,.12,.095,.11,'#ffe9d2']]){
       bead([kx+dx,ky+ry*.55,kz+dz],rx,ry,rz,col,8)
    }
    bead([kx-.07,ky+.12,kz-.11],.018,.012,.012,'#ff8ca0',5);bead([kx+.07,ky+.12,kz-.11],.018,.012,.012,'#ff8ca0',5)
    // Plump butter crescent moon pillow (west inner rim).
    const [mx,my,mz]=P(-1.16,.21,.56)
    oval(mx,.142,mz,.30,.24,'#7a4168','#c996b5',10)
    crescent(fabric,(u,v,w)=>[mx+(u-.15)*.28,my+.05+w*.11,mz+v*.28])
    // Lavender starry mini-cushion tucked on the inner west curve.
    const [sx,sy,sz]=P(-1.26,.19,-.16)
    oval(sx,.142,sz,.24,.22,'#7a4168','#c996b5',10)
    orb([sx,sy+.03,sz],.19,.088,.17,'#b596e0','#e0cdf8',10)
    star([sx,sy+.118,sz],.075,.018,'#ffe38a',.3,5)
 }
 // Each stuffed sausage is bent along the ellipse. Contrasting patchwork end caps,
 // seam bands, cross-stitches and paired handles use the same local cross-section.
 const colors=['#f587ab','#a3cd99','#ffce74','#bd83c1','#85c5ae','#ed8a9a']
 const patches=['#ffd6a5','#e4c6f5','#ff9eb8','#a9e0c6','#ffe794','#c5b3ee']
 const roll=(side,i,t,u,r)=>{
    const a=-1.115+(i+t)*.366
    return P(side*(1.91+.33*r*cos(u))*cos(a),.305+.285*r*sin(u),(1.49+.33*r*cos(u))*sin(a))
 }
 cloudQuilts({y:FY,roll})
 for(const side of [-1,1])for(let i=0;i<6;i++){
    const c=colors[(i+(side>0&&i===0?3:0))%6],pc=patches[(i+(side>0?2:0))%6]
    const Ploop=(t,u,r=1)=>roll(side,i,t,u,r)
    const [x,,z]=Ploop(.5,0,0)
    oval(x,.047,z,.44,.42,'#703c67','#ce91ae')
    let prev
    for(const [t,r,k] of [[0,.46,.31],[.057,.84,.71],[.15,.97,.94],[.5,1.02,1],[.83,.98,.94],[.93,.88,.79],[1,.46,.35]]){
       const segCol=(i%2===1&&(t<=.15||t>=.83))?pc:c
       const row=times(10,j=>{
          const a=tau*(j-.5)/10
          return pin(Ploop(t,a,r),segCol,k*(.76+.34*sin(a)+.045*cos(j*17+i)))
       })
       if(prev)sew(prev,row)
       prev=row
    }
    for(const seamT of [.15,.83]){
       cord(along(16,t=>Ploop(seamT,t*tau,.985)),.011,'#8d5363')
       if(seamT===.15)hem(along(22,t=>Ploop(.16,t*tau,1.018)),[.008,.004,.012])
    }
    if(i===0||i===2||i===4){
       const handle=[[.31,1],[.31,1.13],[.38,1.2],[.65,1.2],[.71,1.13],[.71,1]].map(([t,r])=>Ploop(t,.18,r))
       for(const p of [handle[0],handle[5]]){
          bead(p,.046,.047,.046,'#a35b5d',6)
          bead([p[0],p[1]+.012,p[2]],.022,.022,.022,GOLD,5)
       }
       cord(handle,.025,'#faab73',5)
    }
 }
 // Two shallow upholstered landings. Bow the leading edges to echo the rug.
 function cushion(w,start,end,base,h,col,bow){
    function pt(t,d,y){
       return P(t*w,base+h*y,start+(end-start)*d+bow*t*t)
    }
    let prev
    const section=[[0,.08],[0,.61],[.09,.94],[.47,1],[.91,.95],[1,.65],[1,.06],[0,.08]]
    for(let i=0;i<=12;i++){
       const t=i/6-1
       const row=section.map(([d,y])=>pin(pt(t,d,y),col,(.44+.45*y+.22*sin(d*PI))*(1-.19*t*t-.045*(i%2))))
       if(i===0||i===12)sew(row,Array(row.length).fill(pin(pt(t,.5,.45),col,.6)),false)
       if(prev)sew(prev,row,false)
       prev=row
    }
    cord(along(12,t=>pt(t*2-1,.09,.94)),.011,'#e88e69')
    hem(along(32,t=>pt(t*2-1,.09,.99)),[0,.011,.013])
 }
 cushion(1.09,-2.13,-1.29,.045,.124,'#f28e92',.176)
 cushion(.87,-1.65,-.93,.133,.119,'#d4b2e6',.135)
 // Fluted peach headboard. Its rim follows the original cloud-scallop silhouette.
 const arch=t=>P(1.205*cos(t*PI),.65+1.345*sin(t*PI),1.58)
 const cloth=times(15,i=>arch(i/14))
 for(let i=0;i<14;i++){
    const [x,y,z]=cloth[i], [u,v]=cloth[i+1]
    const mid=(x+u)/2
    let prev
    for(const [dy,depth,k] of [[0,0,.37],[.36,.07,.74],[.86,.025,1],[1,-.04,.95]]){
       const row=[x,mid,u].map((xx,j)=>{
          const q=j/2
          return pin([xx,.145+dy*((1-q)*y+v*q-.145),z-depth+(j===1?-.079:0)],i%2?'#ffbc89':'#ffcf9e',k*(j===1?1:.81))
       })
       if(prev)sew(prev,row,false)
       prev=row
    }
    if(i%2===1)hem(along(10,t=>[mid,.35+t*(Math.min(y,v)-.44),z-.095]),[.012,0,0],'#ffe8b0')
    panel([[x,.145,cz+1.83],[u,.145,cz+1.83],[u,v,cz+1.83],[x,y,cz+1.83]],'#ed9b87')
    panel([[x,y,cz+1.62],[u,v,cz+1.62],[u,v,cz+1.83],[x,y,cz+1.83]],'#ffc99a')
 }
 cord(cloth,.049,PEACH,6)
 hem(along(58,t=>{const v=arch(t);v[2]-=.055;return v}),[0,.015,0])
 cushion(.92,.47,1.71,.07,.371,'#ffaf85',.032)
 for(const dx of [-.42,0,.42])bead(P(dx,.26,.47),.032,.032,.018,'#ffdc9c',6)
 oval(cx,.447,cz+.98,.69,.38,'#7a375e','#ed956f')
 for(const s of [-1,1]){
    const scroll=t=>{
       const a=t*2.82*PI,r=.259-.215*t
       return P(s*(1.072-r*cos(a)),.696+r*sin(a),.748)
    }
    const path=[P(s*.815,.157,.748),...along(21,scroll)]
    cord(path,.127,'#ffac83',8)
    cord(path.map(([x,y,z])=>[x,y,z-.12]),.017,'#ffd599',5)
    bead(P(s*1.055,.54,1.17),.287,.4,.541,'#ffb588',10)
    bead(P(s*1.06,.69,.77),.184,.182,.13,'#ffa476')
 }
 // The little sewn satin care label remains clear of Pellune's reaching arm.
 panel([P(.54,.46,.674),P(.65,.54,.675),P(.54,.705,.725),P(.43,.625,.724)],'#ffe4a4')
 cord([P(.54,.55,.685),P(.56,.62,.705)],.008,'#d4834b',4)
 // Warm grounded bedside cloud-cap lanterns at the original Wave 1 rim-lamp anchors.
 for(const [lx,lz] of [[cx-1.92,cz],[cx+1.92,cz]]){
    put('post',lx,y0(.575),lz,.13,.045,.13,'#e7b472')
    bead([lx,.598,lz],.12,.024,.12,GOLD,10)
    orb([lx,.66,lz],.074,.078,.074,'#fff4c2','#ffbe72',10)
    // Sculpted billowy cloud cap + golden star finial perched above the glowing globe.
    for(const [dx,dy,dz,rx,ry,rz,col] of [[0,.722,0,.115,.046,.115,WHITE],[-.075,.715,.02,.072,.04,.072,BLUSH],[.075,.715,-.02,.072,.04,.072,CREAM],[0,.718,-.065,.07,.038,.068,LAV]]){
       bead([lx+dx,dy,lz+dz],rx,ry,rz,col,8)
    }
    star([lx,.785,lz],.042,.014,GOLD,0,5)
 }
}

// Pellune: tall fuzzy periwinkle egg, three stacked amber eyes, hoop ears with dangling jade beads, a lighter belly, a long reaching arm
// and little toed feet. Seated on the throne, facing south (the door). Studio 105 (creature only).
function pellune(px,ty,pz,fabric){
 const base=ty-FY
 const bodyY=ty+.62
 blob(px,bodyY,pz,.55,.62,.48,PERI)                                // body and head in one egg
 blob(px,ty+.433,pz-.333,.345,.298,.179,PERI2)                            // belly patch
 // Expressive plush stitchwork: blanket-stitched belly rim, subtle starry tummy badge, and hip cross-stitches.
 if(fabric){
    const {cord,hem,xstitch,star,bead}=fabric
    const bellyRim=along(18,t=>{
       const a=t*tau, ca=cos(a), sa=sin(a)
       const dz=.184*Math.sqrt(Math.max(.04,1-.81*ca*ca-.79*sa*sa))
       return [px+.31*ca,base+.433+.265*sa,pz-.333-dz]
    })
    hem(bellyRim,[0,.012,-.008],'#ffe7a8')
    star([px,base+.395,pz-.516],.068,.018,'#ffe396',0,5)
    // Plush embroidered cross-stitches along lower right & left hip curves (matching 05.png).
    for(const s of [-1,1]){
       xstitch(along(4,t=>[px+s*(.30+.05*sin(t*PI)),base+.26+t*.28,pz-.435+.05*t]),[.024,0,.008],'#ffe299',.009)
    }
    // Stitched satin paw-pad dot on Pellune's reaching right paw.
    bead([px+.62,base+.25,pz-.92],.038,.032,.018,'#ffd8e4',6)
    // Ear-hoop golden bead collars & stitched stalk cuffs.
    for(const s of [-1,1]){
       const cxr=px+s*.52, cyr=base+1.27, R=.27
       bead([cxr,cyr+R-.03,pz],.028,.028,.028,GOLD,6)
       bead([cxr,cyr+R-.19,pz],.032,.024,.032,GOLD,6)
       cord(along(8,t=>[px+s*.36+.05*cos(t*tau),base+1.03+.055*sin(t*tau),pz+.05*sin(t*tau)]),.012,'#ffe4a0',4)
    }
 }
 // Face: three stacked eyes (one over two), warm amber sheen, twin catchlights, cheek blush and a small smile.
 for(const [ex,ey] of [[0,1.0],[-.17,.84],[.17,.84]]){
    blob(px+ex,ty+ey,pz-.4,.111,.111,.06,'#512c72')                  // lilac socket
    blob(px+ex,ty+ey,pz-.44,.095,.095,.06,AMBER)
    blob(px+ex,ty+ey-.022,pz-.455,.072,.052,.042,'#ffd868')          // warm golden lower-iris glow
    blob(px+ex,ty+ey,pz-.47,.058,.06,.046,'#1d1229')
    blob(px+ex+.02,ty+ey+.025,pz-.514,.019,.019,.01,WHITE,true)
    blob(px+ex-.022,ty+ey-.018,pz-.512,.01,.01,.008,'#fff4cc',true)  // secondary soft catchlight
 }
 blob(px-.27,ty+.722,pz-.407,.062,.055,.036,'#ff8999');blob(px+.27,ty+.722,pz-.407,.062,.055,.036,'#ff8999')
 loop([[px-.1,ty+.62,pz-.43],[px,ty+.58,pz-.46],[px+.1,ty+.62,pz-.43]],.012,'#3a2040')
 // Hoop ears: a curved stalk rises from each side of the head into an open ring, with a jade bead on a thread.
 for(const s of [-1,1]){
    for(const t of [-.1,.07]){
       const x=px+s*.317,z=pz-.416
       for(const d of [-1,1])put('box',x,ty+.447+t,z,.01,.067,.016,BUTTER,0,0,.49*d)
    }
    const cxr=px+s*.52, cyr=ty+1.27, R=.27
    const stalk=[[px+s*.3,ty+1.0,pz],[px+s*.42,ty+1.07,pz],[px+s*.5,ty+1.13,pz]]
    loop(stalk,.058,PERI)
    const ring=[]
    for(let i=0;i<=22;i++){const a=-PI/2+s*(-.05)+i/22*tau*.97*(-s);ring.push([cxr+cos(a)*R,cyr+sin(a)*R,pz])}
    loop(ring,.062,PERI)
    ctx.beam([cxr,cyr+R-.02,pz],[cxr,cyr+R-.2,pz],.011,GOLD)
    blob(cxr,cyr+R-.27,pz,.078,.078,.078,'#2fdaa6',false,'round')
 }
 // Arms: the left rests on the knee, the right reaches forward and down toward the pit.
 blob(px-.55,ty+.5,pz-.1,.13,.3,.14,PERI)
 loop([[px+.5,ty+.72,pz-.1],[px+.7,ty+.55,pz-.42],[px+.62,ty+.28,pz-.8]],.09,PERI)
 blob(px+.62,ty+.26,pz-.83,.1,.08,.1,PERI2)
 // Legs seated cleanly on the throne cushion and front lip, with three toes and soft pad beads on each foot.
 for(const s of [-1,1]){
    blob(px+s*.28,ty+.08,pz-.48,.17,.13,.32,PERI)
    for(const t of [-1,0,1])blob(px+s*.28+t*.07,ty+.045,pz-.78,.05,.045,.055,PERI2)
    blob(px+s*.28,ty+.03,pz-.77,.09,.028,.025,'#f3c0dc')
 }
 // A soft tail curl behind her for the silhouette from the east.
 blob(px,ty+.2,pz+.52,.2,.2,.18,PERI)
}

// The east partition is only eight metres long. Keep the cases on its face,
// behind the footprint of A3/E. Their light is sewn into the vertex colours.
function moonCases(fabric){
 const {pin,sew,panel,cord,hem,bead,orb,star}=fabric
 const X=-26.11
 const E=(z,y,d=0)=>[X-d,y,z]
 function strip(z,y,d,w,h,depth,c,lit=false){
    put('box',X-d,y0(y),z,depth,h,w,c,0,0,0,lit)
 }
 // A low relief diamond quilt. The nodes are pulled in towards the wall.
 for(let i=0;i<16;i++)for(let j=0;j<9;j++){
    const z=21+i*.5,y=j*.5
    const edge=[[0,0],[.5,0],[.5,.5],[0,.5]].map(([u,v])=>pin(E(z+u,y+v),PLUM,.56+.09*cos((u+z)*8)))
    sew(edge,Array(4).fill(pin(E(z+.25,y+.25,.035),'#99547f',.67+.2*sin(i*j+1))))
 }
 strip(25,.081,.067,8,.15,.116,'#7a345c')
 strip(25,3.59,.049,8,.035,.043,GOLD,true)
 function arch(z,r,h){
    const curve=(t,d=0)=>E(z+r*cos(t*PI),h+r*.78*sin(t*PI),d)
    const outline=d=>[E(z+r,.092,d),...along(20,t=>curve(t,d)),E(z-r,.092,d)]
    const edge=outline(.049).map(p=>pin(p,'#3a1838'))
    sew(edge,Array(edge.length).fill(pin(E(z,h*.68,.051),'#692744')))
    cord(outline(.133),.127,'#93446d',8)
    cord(outline(.254),.016,'#b25c75')
    const path=outline(.273)
    for(let i=1;i<path.length;i++)hem(along(i===1||i===path.length-1?19:3,t=>mixPoints(path[i-1],path[i],t)),[.005,.014,.008])
    for(const j of [-1,1])bead(E(z+j*r,h,.265),.054,.087,.087,GOLD)
    for(const t of [.25,.5,.75])bead(curve(t,.26),.036,.048,.048,GOLD,6)
    // Enamel cloud cameo at the crown of each deep bay, flanked by twin twinkling gold stars.
    const my=h+r*.41, scale=Math.min(.34,r*.225)
    for(const [d,k,c] of [[.085,1.08,GOLD],[.102,.95,'#351435']]){
       put('post',X-d,y0(my),z,scale*k,.023,scale*k,c,0,0,PI/2)
    }
    for(const j of [-1,0,1])bead(E(z+j*scale*.34,my+scale*(j?-.062:.122),.132),.039,scale*(j?.29:.37),scale*.334,GOLD)
    strip(z,my-scale*.225,.13,scale*.865,scale*.216,.05,GOLD)
    for(const s of [-1,1])star(E(z+s*scale*1.55,my-.04,.135),.062,.02,GOLD,PI/2,5)
 }
 // Lower woven nests hold individually styled smiling & sleeping jelly plushies.
 // Upper shadowboxes house five distinct miniature character plushies.
 const coats=['#9e86e6','#97d7b9','#f494b6','#8eb6ee','#f8a484']
 const inks=['#6c4ea8','#308d87','#ca507e','#5a54a8','#c45d62']
 // Ten original alien plushies: every slot gets its own anatomy (jelly dome, stalk eyes, spiral horns, frill, cyclops, mohawk pear,
 // wing-ears, three lobes, ring with a floating eye, twin heads). Faces look west into the room; u is along the wall, v up, d out.
 const ALC=['#a78df0','#7fd8bd','#f58db0','#ffcf4a','#86d6a0','#ff9a52','#8fb4f5','#f26f8f','#c8e84f','#d9a6f0']
 const ALA=['#e5dcff','#2fb48a','#c8325f','#ff8a2a','#7a3fb0','#2fb8a8','#f58db0','#ffd35a','#5a8a1a','#7a58c8']
 function alien(pt,k,cy){
    const c=ALC[k],a=ALA[k]
    const B=(u,v,d,ru,rv,rd,col,n=8)=>bead(pt(u,v,d),rd,rv,ru,col,n)
    const O=(u,v,d,ru,rv,rd,col,top,n=10)=>orb(pt(u,v,d),rd,rv,ru,col,top,n)
    const eye=(u,v,s=.04,d=.31,iris=GOLD)=>{
       B(u,v,d,s,s*1.12,.02,iris,6);B(u,v,d+.016,s*.62,s*.72,.014,'#221634',6);B(u+s*.22,v+s*.3,d+.03,s*.22,s*.22,.006,WHITE,5)
    }
    const blush=(u,v)=>B(u,v,.3,.03,.02,.014,'#ff7f98',5)
    const smile=(u,v,w=.05,d=.33)=>cord(along(6,t=>pt(u+w*(t-.5)*2,v-.022*sin(PI*t),d)),.009,INK,4)
    switch(k){
    case 0:{ // jelly dome with five trailing tendrils
       O(0,cy+.04,.21,.2,.15,.11,'#cbb9ff','#f1ecff')
       for(let j=-2;j<=2;j++){
          cord(along(6,t=>pt(j*.075+.025*sin(t*6+j),cy-.02-.2*t,.28-.03*t)),.013,c,4)
          B(j*.075,cy-.2,.27,.02,.02,.02,a,5)
       }
       eye(-.065,cy+.05,.036);eye(.065,cy+.05,.036);B(0,cy+.14,.28,.02,.02,.012,GOLD,5);smile(0,cy-.01,.03);blush(-.12,cy);blush(.12,cy)
       break}
    case 1:{ // teal blob on three eyestalks
       O(0,cy,.21,.18,.15,.11,c,'#d5f6e8')
       for(const [u,h,r,du] of [[-.1,.27,.036,-.05],[0,.33,.044,0],[.1,.24,.032,.05]]){
          cord(along(5,t=>pt(u+du*t,cy+.1+h*t*.7,.2+.06*t)),.014,a,4)
          B(u+du,cy+.1+h*.7,.26,r,r*1.1,.04,'#fff4dc',7);B(u+du,cy+.1+h*.7,.298,r*.55,r*.6,.012,'#221634',5)
       }
       smile(0,cy-.04,.06);B(-.09,cy-.15,.25,.05,.03,.06,a,5);B(.09,cy-.15,.25,.05,.03,.06,a,5)
       break}
    case 2:{ // blush alien with curled spiral horns and happy closed eyes
       O(0,cy,.21,.18,.17,.11,c,'#ffd8e6')
       for(const s of [-1,1]){
          cord(along(12,t=>pt(s*(.07+.1*sin(t*PI*1.15)),cy+.12+.2*t,.2+.05*t)),.022,'#f6dc7a',5)
          B(s*.07,cy+.32,.23,.025,.025,.025,'#2fdaa6',5)
          cord(along(5,t=>pt(s*.085+.048*(t-.5),cy+.05+.024*sin(PI*t),.322)),.012,INK,4)
          blush(s*.13,cy-.03)
       }
       B(0,cy-.06,.3,.014,.016,.02,'#ff6f8c',5);cord(along(5,t=>pt(.05*(t-.5),cy-.1-.012*sin(PI*t),.33)),.009,INK,4)
       break}
    case 3:{ // yellow frilled with scalloped skirt and fan crest
       O(0,cy,.21,.16,.16,.1,c,'#fff0a8')
       for(let j=0;j<9;j++){const u=-.18+j*.045;B(u,cy-.13,.24,.04,.03,.06,j%2?'#ff9c3a':'#ff7a52',6)}
       for(let j=-2;j<=2;j++)B(j*.05,cy+.19+.02*(2-Math.abs(j)),.2,.026,.07+.02*(2-Math.abs(j)),.03,j%2?'#ff9c3a':'#ff6f7a',6)
       eye(-.06,cy+.04,.034);eye(.06,cy+.04,.034);B(0,cy-.04,.3,.04,.028,.02,'#8e2a3a',6);B(0,cy-.03,.31,.024,.012,.016,'#ff8aa0',5);blush(-.11,cy-.03);blush(.11,cy-.03)
       break}
    case 4:{ // mint cyclops with a star antenna and tiny arms
       O(0,cy,.21,.17,.16,.11,c,'#e1fbe9')
       B(0,cy+.04,.3,.075,.085,.025,'#fff8ea',8);B(0,cy+.04,.322,.048,.054,.014,'#6f48c8',7);B(0,cy+.04,.334,.026,.03,.01,'#221634',6);B(.014,cy+.06,.342,.01,.01,.006,WHITE,5)
       cord(along(6,t=>pt(.03*sin(t*3),cy+.14+.16*t,.2)),.011,a,4);star(pt(.03*sin(3),cy+.33,.2),.04,.012,GOLD,PI/2,5)
       for(const s of [-1,1]){B(s*.19,cy-.01,.24,.05,.032,.04,c,6);B(s*.23,cy+.03,.24,.03,.03,.03,'#ffd1bf',5);B(s*.09,cy-.17,.27,.05,.025,.06,a,5)}
       smile(0,cy-.07,.045)
       break}
    case 5:{ // orange pear with a teal mohawk and three mismatched eyes
       O(0,cy-.04,.21,.19,.12,.11,c,'#ffd2a2');O(0,cy+.1,.21,.12,.1,.09,c,'#ffd8b0')
       for(let j=-2;j<=2;j++){const h=.09+.04*(2-Math.abs(j));panel([pt(j*.036-.02,cy+.18,.2),pt(j*.036+.02,cy+.18,.2),pt(j*.036+.01,cy+.18+h,.2),pt(j*.036-.01,cy+.18+h,.2)],j%2?'#2fb8a8':'#1f8ea0',.7,1.1)}
       eye(0,cy+.14,.03);eye(-.08,cy+.07,.044);eye(.085,cy+.08,.024)
       cord([pt(-.08,cy-.01,.33),pt(-.045,cy-.04,.335),pt(-.015,cy-.01,.335),pt(.015,cy-.04,.335),pt(.045,cy-.01,.335),pt(.08,cy-.04,.33)],.009,'#6a2e2a',4)
       break}
    case 6:{ // periwinkle with big round wing-ears and fan antennae
       O(0,cy,.21,.14,.16,.1,c,'#e0ebff')
       for(const s of [-1,1]){
          B(s*.19,cy+.06,.18,.09,.12,.02,'#a2bff8',9);B(s*.19,cy+.06,.2,.055,.08,.014,'#f9b4cf',8)
          for(const f of [-1,0,1])cord(along(4,t=>pt(s*(.05+.04*f*t),cy+.15+.16*t+.01*f,.22)),.008,a,4)
          B(s*.09,cy+.3,.22,.02,.02,.02,GOLD,5)
          eye(s*.055,cy+.05,.032);blush(s*.1,cy-.04)
       }
       B(0,cy-.01,.31,.014,.01,.018,a,5);smile(0,cy-.07,.03)
       break}
    case 7:{ // rose three-lobed body with a leaf sprout and a wink
       O(0,cy+.07,.21,.13,.12,.1,c,'#ffc2d0');O(-.1,cy-.07,.22,.1,.1,.09,'#ff8aa6','#ffd0dc',8);O(.1,cy-.07,.22,.1,.1,.09,'#ffa0b6','#ffd8e0',8)
       cord(along(4,t=>pt(.02*sin(t*3),cy+.17+.1*t,.2)),.014,'#8fa844',4)
       for(const s of [-1,1])B(s*.07,cy+.29,.2,.065,.03,.04,'#a8e060',6)
       eye(-.04,cy+.1,.034);cord(along(5,t=>pt(.05+.05*(t-.5),cy+.1+.018*sin(PI*t),.325)),.012,INK,4)
       smile(0,cy+.03,.035);blush(-.1,cy+.04);blush(.1,cy+.04)
       break}
    case 8:{ // lime ring body, an eye floating in the hole on thin spokes
       cord(along(14,t=>pt(.15*cos(t*tau),cy+.01+.15*sin(t*tau),.24)),.055,c,6)
       cord(along(14,t=>pt(.15*cos(t*tau),cy+.01+.15*sin(t*tau),.28)),.012,a,4)
       for(const j of [0,1,2,3])cord([pt(.15*cos(j*PI/2),cy+.01+.15*sin(j*PI/2),.24),pt(0,cy+.01,.26)],.007,a,4)
       B(0,cy+.01,.26,.065,.07,.04,'#fff8ea',8);B(0,cy+.01,.295,.04,.045,.014,'#d94c8a',7);B(0,cy+.01,.307,.02,.024,.008,'#221634',6)
       for(const j of [-1,0,1])B(j*.07,cy+.2+.015*(1-j*j),.24,.02,.045+.02*(1-j*j),.03,'#f08a3a',5)
       break}
    default:{ // lavender twin-head
       O(0,cy-.06,.21,.19,.1,.1,c,'#f0dcff')
       for(const [s,r] of [[-1,.1],[1,.085]]){
          O(s*.09,cy+.08,.22,r,r*1.05,.09,s<0?'#d9a6f0':'#e8b6f4','#f8e8ff',8)
          eye(s*.09,cy+.09,s<0?.04:.03,.31,s<0?GOLD:'#7ae0c8')
          B(s*.09,cy+.02,.31,.016,.012,.014,'#ff7f98',5)
       }
       cord(along(5,t=>pt(.2,cy+.1+.12*t,.2)),.011,a,4);B(.2,cy+.22,.2,.026,.026,.026,'#ffb27a',5)
       star(pt(0,cy+.2,.22),.045,.014,GOLD,PI/2,5);B(-.13,cy-.12,.25,.035,.025,.05,a,5);B(.13,cy-.12,.25,.035,.025,.05,a,5)
       break}
    }
 }
 function sample(z,y,i,boxed){
    const c=coats[i],ink=inks[i]
    const pt=(u,v,d)=>E(z+u,y+v,d)
    if(boxed){
       const profile=[[-.38,0],[.38,0],[.27,.63],[-.27,.63]]
       panel(profile.map(([u,v])=>pt(u,v,.092)),'#4b1d39')
       for(const s of [-1,1]){
          panel([pt(s*.38,0,.092),pt(s*.38,0,.325),pt(s*.28,.63,.325),pt(s*.28,.63,.092)],ink)
          cord([pt(s*.38,0,.327),pt(s*.28,.63,.327)],.014,GOLD)
       }
       cord([pt(-.28,.63,.327),pt(.28,.63,.327)],.015,PEACH)
       strip(z,y+.068,.311,.76,.136,.068,ink)
       for(let j=-2;j<=2;j++){
          const size=j?.042:.072
          put('box',X-.35,y0(y+.064),z+j*.115,.011,size,size,GOLD,PI/4)
       }
       alien(pt,i,.27)
    }else{
       const jCols=['#97d7b9','#ffbe48','#f28fb4','#ab93ed','#f68f73']
       const jInks=['#c49464','#8e68b4','#9c68a4','#6f559e','#b46874']
       const jc=jCols[i], jink=jInks[i]
       // Woven cross-hatched plush nest basket.
       bead(pt(0,.132,.201),.144,.178,.368,jink,12)
       for(let k=-2;k<=2;k++){
          cord(along(6,t=>pt(k*.115+.06*(t-.5),.04+.17*t,.345-.018*k*k)),.009,'#e8be8c',4)
       }
       bead(pt(0,.239,.21),.146,.065,.355,jc,12)
       alien(pt,i+5,.34)
    }
 }
 for(const [z,r,h,count] of [[24.28,1.69,2.36,3],[27.42,1.38,2.16,2]]){
    arch(z,r,h)
    for(const y of [.69,1.452,2.245]){
       strip(z,y-.046,.191,r*2-.16,.09,.34,'#8c4170')
       strip(z,y-.025,.364,r*2-.21,.015,.013,'#dc905c')
       for(let i=0;i<count;i++){
          const zz=z+.94*(i-(count-1)*.5)
          strip(zz,y-.084,.315,.56,.03,.121,'#ffbf43',true)
          strip(zz,y-.099,.347,.468,.018,.034,'#fff4a1',true)
          if(y>.7){
             const yb=y-.707
             panel([E(zz-.445,yb,.065),E(zz+.445,yb,.065),E(zz+.445,y-.095,.065),E(zz-.445,y-.095,.065)],'#963f39',.1,.92)
          }
          if(y<2)sample(zz,y,i+(count===2?3:0),y>.7)
       }
    }
 }
 // Dress the existing low plinth's boxes + add a grounded third coral steamer trunk below the 1.30 m stock row (leaving medallion & stock exposed).
 function trunkTrim(z,y,w,h,d,lidCol){
    strip(z,y+h*.37,d,w,.045,.04,lidCol)
    strip(z,y,d+.014,w*.55,h*.51,.032,'#ffd09a')
    strip(z,y+h*.268,d+.022,w*.17,h*.13,.042,'#8d4737')
    strip(z,y+h*.267,d+.042,w*.128,h*.078,.026,GOLD)
    for(const i of [-1,0,1])bead(E(z+i*.06*w,y+(i?-.025:.024)*h,d+.04),.014,h*.078,w*.068,'#a95648',6)
    for(const j of [-1,1]){
       hem(along(8,t=>E(z+j*.452*w,y+h*(t-.5)*.89,d+.006)),[0,0,.007])
       for(const v of [-1,1])bead(E(z+j*.46*w,y+v*.43*h,d+.018),.02,.034,.034,GOLD,5)
    }
    hem(along(8,t=>E(z+(t-.5)*.88*w,y-h*.42,d+.006)),[0,.008,0])
 }
 for(const [z,y,w,h,lid] of [[21.1,.63,.565,.522,'#fe9e69'],[20.969,1.165,.319,.308,'#7fd4d4']]){
    trunkTrim(z,y,w,h,1.11,lid)
 }
 // Companion coral steamer-trunk chest seated flush on the A3/E plinth north half (y 0.37..0.81, clear below 1.30 m portraits, x >= -27.18).
 put('box',-26.92,y0(.59),21.96,.48,.44,.72,'#e36f7d')
 put('box',-26.92,y0(.82),21.96,.50,.05,.74,'#f7968a')
 trunkTrim(21.96,.59,.72,.44,1.06,'#fe9e69')
}

// The two lower product envelopes double as drawers. All decoration follows
// the original front edges. Leave the narrow portrait row at 1.30 m clear.
function islandTrim(fabric){
 const {pin,sew,cord,hem,panel,bead,orb,star}=fabric
 for(const [x,w,h,c] of [[-36.04,1.68,.56,'#ee9e41'],[-34.34,1.31,.459,'#3d9ea9']]){
    const y=.1+h/2,z=26.044
    const front=(u,v,d=0)=>[x+u*w,y+v*h,z-d]
    const rect=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]
    panel(rect.map(([u,v])=>front(u,v)),c,.56,1.13)
    const border=rect.map(([u,v])=>front(.944*u,.875*v,.014))
    border.push(border[0])
    cord(border,.016,'#845146')
    for(let i=1;i<5;i++)hem(along(i%2?16:5,t=>mixPoints(border[i-1],border[i],t)),[.009,.012,-.009])
    for(const [u,v] of [[-.44,-.4],[.44,-.4],[-.44,.4],[.44,.4]])bead(front(u,v,.018),.026,.026,.018,GOLD,5)
    cord([front(-.125,.06),front(-.105,-.064,.072),front(-.06,-.105,.084),front(.06,-.105,.084),front(.105,-.064,.072),front(.125,.06)],.028,GOLD,5)
    for(const i of [-1,1])bead(front(.125*i,.06,.012),.052,.053,.038,GOLD)
 }
 // Rolled blankets and belted stacks tucked below the picture row.
 for(let j=0;j<2;j++){
    const x=-35.55+j*1.045
    for(let k=0;k<3;k++){
       const y=.975+.103*k,z=26.153
       const col=[['#fbc3a6','#ffcc90','#fff3cb'],['#bf84be','#faabb4','#c2a3e7']][j][k]
       put('box',x,y0(y),z,.84,.103,.24,col)
       for(const s of [-1,1]){
          bead([x+.42*s,y,z],.063,.053,.121,col)
          cord(along(8,t=>[x+.485*s,y+.028*sin(t*tau),z+.06*cos(t*tau)]),.007,'#9f6d74',4)
       }
       cord([ [x-.42,y+.026,z-.124],[x+.42,y+.026,z-.124] ],.009,'#ffe0b1')
    }
    put('box',x,y0(1.075),26.15,.106,.324,.286,'#955346')
    put('box',x,y0(1.075),25.997,.126,.096,.023,GOLD)
    put('box',x,y0(1.075),25.979,.081,.056,.018,'#633447')
    put('box',x,y0(1.075),25.969,.018,.07,.014,GOLD)
 }
 // Illustrated storybooks with distinct spines, gold bands, cream page tops & a leaning cover beside miniature stitched blocks.
 const bookCols=[PERI,'#309c9a','#e47578',AMBER,'#8e5cb8','#59b698','#f08ea8','#e6a944','#4c7ec8','#c45a7a']
 for(let i=0;i<10;i++){
    const x=-33.891+i*.122,h=.275+.058*sin(i*1.45)
    put('box',x,y0(.925+h*.5),26.153,.112,h,.244,bookCols[i%bookCols.length])
    put('box',x,y0(.925+h+.006),26.165,.092,.014,.215,CREAM)
    for(const t of [.09,.78])put('box',x,y0(.925+h*t),26.024,.086,.014,.014,GOLD)
    if(i%3===0)star([x,.925+h*.45,26.018],.028,.008,GOLD,0,5)
 }
 // Leaning picture book + tiny pastel stitched blocks on the shelf right of the book row (stays below 1.26 m).
 put('box',-32.54,y0(1.055),26.16,.11,.27,.24,'#3e9aa0',0,0,-.28)
 put('box',-32.54,y0(1.055),26.032,.075,.18,.012,GOLD,0,0,-.28)
 for(const [bx,by,col] of [[-32.28,.98,'#ffbe8a'],[-32.14,.98,'#a8dbb8'],[-32.21,1.10,'#d7b8f2']]){
    put('box',bx,y0(by),26.15,.12,.12,.12,col)
    hem(along(4,t=>[bx-.05+t*.1,by+.05,26.085]),[0,-.012,0],THREAD)
 }
 // Quilted plum scalloped arch & golden cloud medallion rising above the island back spine (y 1.60..2.75, clear of 1.30 m portraits).
 {
    const ax=-34.6, az=26.76, r=1.18, hb=1.60
    const arcPts=along(16,t=>[ax+r*cos(t*PI),hb+r*.88*sin(t*PI),az])
    const backPts=arcPts.map(p=>pin(p,'#4a1f42'))
    sew(backPts,Array(backPts.length).fill(pin([ax,hb+.42,az+.02],'#6f3158')))
    cord(arcPts,.11,'#8c3e68',8)
    cord(arcPts.map(([x,y,z])=>[x,y,z-.095]),.016,'#c26c84',4)
    hem(along(26,t=>[ax+r*cos(t*PI),hb+r*.88*sin(t*PI),az-.11]),[0,.016,0],THREAD)
    const my=hb+.62, sc=.27
    put('post',ax,y0(my),az-.05,sc*1.08,.025,sc*1.08,GOLD,PI/2,0,0)
    put('post',ax,y0(my),az-.065,sc*.94,.025,sc*.94,'#351435',PI/2,0,0)
    for(const j of [-1,0,1])bead([ax+j*sc*.34,my+sc*(j?-.06:.11),az-.09],sc*.32,sc*(j?.28:.36),.035,GOLD,7)
    put('box',ax,y0(my-sc*.22),az-.085,sc*.84,sc*.20,.04,GOLD)
    for(const s of [-1,1])bead([ax+s*r,hb+.06,az-.1],.065,.065,.055,GOLD,6)
 }
 // Tiny readable shelf stories perched along the island upper crest (y 1.62..1.88, above the 1.30 m portrait row).
 for(const [tx,col,earCol,sleepy] of [[-36.25,'#ff9ec2','#ffd6e6',true],[-35.35,'#9be0c0','#d9f7e8',false],[-33.20,'#ffd482','#fff1c2',true]]){
    orb([tx,1.72,26.52],.12,.14,.11,col,earCol,8)
    for(const s of [-1,1]){
       bead([tx+s*.08,1.84,26.52],.042,.052,.038,col,6)
       if(sleepy)cord(along(4,t=>[tx+s*.042+.028*(t-.5),1.74-.012*sin(PI*t),26.405]),.007,INK,4)
       else bead([tx+s*.042,1.75,26.41],.014,.018,.012,'#2a1830',5)
       bead([tx+s*.075,1.71,26.42],.014,.01,.01,'#ff7f98',5)
    }
 }
 // Far-left tasseled velvet curtain alcove & glowing golden star pillow (west edge z 25.0..27.6, cleanly between Baby section & reading nooks).
 {
    const xw=-39.92, zc=26.3
    // Deep plum recessed velvet backing + warm cubby shelf at y 0.88.
    panel([[xw,.05,25.05],[xw,.05,27.55],[xw,2.95,27.55],[xw,2.95,25.05]],'#481c40',.65,.95)
    put('box',xw+.16,y0(.92),zc,.34,.08,1.55,'#7c3962')
    put('box',xw+.16,y0(1.78),zc,.34,.06,1.65,'#7c3962')
    // Tufted butter & lilac floor-shelf cushion holding a glowing 5-point golden star pillow (matching far-left of 05.png).
    orb([xw+.19,1.03,zc],.15,.085,.34,'#b692d8','#e5d2f8',10)
    orb([xw+.21,1.12,zc],.13,.065,.26,'#f6c972','#ffebb0',10)
    star([xw+.20,1.38,zc],.25,.085,'#ffd34d',-PI/2,5)
    // Scalloped plum velvet theatre drapes & braided gold tiebacks + tassel fringe along top valance.
    for(const s of [-1,1]){
       const zd=zc+s*1.08
       const drape=along(8,t=>[xw+.16+.11*sin(t*PI),2.9-t*2.15,zd-s*.18*sin(t*PI)])
       cord(drape,.14,'#7a2b52',7)
       cord(along(7,t=>[xw+.26,1.58+.06*cos(t*PI),zd-s*(.18-.22*t)]),.022,GOLD,4)
       bead([xw+.29,1.46,zd-s*.08],.04,.075,.04,GOLD,6)
    }
    const valTop=along(12,t=>[xw+.22,2.95,25.0+t*2.6])
    const valBot=along(12,t=>[xw+.26,2.52-.12*Math.abs(sin(t*3*PI)),25.0+t*2.6])
    sew(valTop.map(p=>pin(p,'#5f2247',.85)),valBot.map(p=>pin(p,'#943c65',1.08)),false)
    cord(valBot,.022,GOLD,4)
    for(let i=1;i<12;i+=2)bead([valBot[i][0]+.01,valBot[i][1]-.065,valBot[i][2]],.026,.058,.026,GOLD,5)
 }
 // The same warm thread and quilted drum fluting run round the lilac Fuzzy Theory plinth.
 const ring=along(12,t=>[-37.1+.779*cos(t*tau),.325,24.1+.779*sin(t*tau)])
 cord(ring,.012,GOLD)
 for(let i=1;i<ring.length;i++)hem(along(6,t=>mixPoints(ring[i-1],ring[i],t)),[.005,.022,0])
 for(let i=0;i<12;i++){
    const a=i*tau/12
    cord([[-37.1+.825*cos(a),.02,24.1+.825*sin(a)],[-37.1+.825*cos(a),.32,24.1+.825*sin(a)]],.008,'#a387cf',4)
 }
}

function nooks(fabric){
 // Three nooks along the west edge of the room, openings 1.2 m, each with a back felt panel, a cloud roof and a grounded floor cushion.
 const zs=[28.9,31.2,33.5], bcol=[BLUSH,LAV,MINT]
 const plushCols=[['#9ae0c4','#d8f8ea'],['#ff9ec2','#ffd8e8'],['#bfa4ee','#e8dcfb']]
 for(const [i,z] of zs.entries()){
    const xb=-39.9
    if(fabric){
       const {oval,cord,hem,bead,orb,star}=fabric
       oval(-39.2,.006,z,.68,.88,'#71406a','#c589bd',10)
       // Scalloped quilted arch header trim along the child-height nook opening.
       const archPts=along(10,t=>[-38.52,1.22+.12*sin(t*PI),z-.88+t*1.76])
       cord(archPts,.024,'#e8a8be',5)
       hem(archPts,[.014,.012,0],THREAD)
       // Dream-catcher / crescent-star mobile suspended gently inside the nook opening.
       const mx=-38.76, mz=z+.42, my=1.04
       cord([[mx,1.20,mz],[mx,my+.09,mz]],.006,GOLD,4)
       cord(along(12,t=>[mx,my+.09*sin(t*tau),mz+.09*cos(t*tau)]),.01,GOLD,4)
       star([mx,my,mz],.048,.014,'#ffe58a',-PI/2,5)
       for(const s of [-1,0,1]){
          const dz=s*.055, dy=.14+(s?-.03:0)
          cord([[mx,my-.08,mz+dz],[mx,my-.08-dy,mz+dz]],.005,THREAD,4)
          bead([mx,my-.09-dy,mz+dz],.018,.024,.018,s?BLUSH:MINT,5)
       }
       // Miniature sleepy alien plushie tucked on the floor cushion.
       const [pc,pt]=plushCols[i], px=-39.46, pz=z-.28
       orb([px,.24,pz],.11,.13,.11,pc,pt,8)
       for(const s of [-1,1]){
          bead([px,.35,pz+s*.065],.036,.046,.038,pc,6)
          cord(along(4,t=>[px+.102,.25-.012*sin(PI*t),pz+s*.036+.024*(t-.5)]),.006,INK,4)
          bead([px+.096,.215,pz+s*.062],.012,.012,.016,'#ff7f98',5)
       }
       // Tiny folded knitted blanket draped over the cushion corner.
       put('box',-38.94,y0(.145),z+.34,.28,.055,.32,bcol[(i+2)%3],0,.12,0)
       for(const off of [-.08,0,.08])cord([[-39.06,.176,z+.34+off],[-38.82,.176,z+.34+off]],.007,CREAM,4)
    }
    put('box',xb,y0(1.0),z,.1,2.0,2.0,bcol[i])                                  // back panel, 2.0 tall
    for(const dz of [-1.0,1.0])put('box',-39.2,y0(.6),z+dz*.95,1.4,1.2,.12,CREAM)  // side walls 1.2 high (a 0.1 gap shared between neighbours)
    put('box',-39.2,y0(1.22),z,1.35,.08,1.9,bcol[(i+1)%3])                         // roof board
    puff(-39.2,y0(1.48),z,.76,WHITE,100+i,.32)                                     // roof puff seated cleanly atop roof board (no underside poke-through)
    for(const dz of [-.52,0,.52])blob(-38.52,y0(1.25),z+dz,.14,.11,.30,WHITE)      // gentle cloud valance edge along child-height opening
    // Grounded plush floor mat, backrest bolster and throw pillow.
    put('post',-39.2,y0(.06),z,.56,.12,.62,'#fdf1d6')
    blob(-39.2,y0(.12),z,.55,.07,.61,'#fdf1d6',false,'round')
    blob(-39.72,y0(.28),z,.14,.18,.48,bcol[(i+2)%3],false,'round')
    blob(-39.46,y0(.25),z+.30,.20,.13,.20,BUTTER,false,'round')
    // Stacked illustrated picture books grounded cleanly on the floor beside the cushion.
    put('box',-39.42,y0(.025),z-.72,.30,.05,.22,'#6c9fd4',0,.2,0)
    put('box',-39.42,y0(.070),z-.72,.26,.042,.20,'#e78aa8',0,-.15,0)
    put('box',-39.42,y0(.110),z-.72,.22,.038,.18,'#f2c566',0,.08,0)
    put('box',-39.28,y0(.070),z-.72,.015,.032,.18,GOLD,0,-.15,0)
    // Low reading lamp mounted on a cloud wall-sconce backplate (no floating bulb).
    blob(-39.83,y0(.78),z,.05,.12,.16,WHITE)
    ctx.beam([-39.84,y0(.78),z],[-39.71,y0(.78),z],.014,'#d8c9ee')
    blob(-39.69,y0(.78),z,.085,.085,.085,'#ffe08a',true)
    pool(-39.1,y0(.03),z,1.2,1.0,'255,190,120')
    glow(-39.3,y0(.9),z,2.6,3.2)
 }
}

// Nest rims: a row of cream puffs along the top edge of the north run and the island, nest-shaped end caps on the island.
function nests(fabric){
 for(let x=-38.7;x<=-27.3;x+=.62)blob(x,y0(2.2),34.7,.17,.1,.15,x%1.2<.6?CREAM:BLUSH)    // A3/W top, front edge (run z 35.05..35.65)
 for(let x=-36.7;x<=-29.2;x+=.55)for(const z of [26.15,26.85])blob(x,y0(1.65),z,.15,.09,.14,x%1.1<.55?CREAM:LAV)
 for(const [idx,[x,z]] of [[-37.55,26.5],[-28.5,26.5]].entries()){                          // end-cap nests: a deep bowl of fluff with a trio of pastel plushies
    put('dome',x,y0(1.05),z,.5,.38,.5,'#ead8bd',PI,0,0)
    for(let i=0;i<10;i++){const a=i/10*tau;blob(x+cos(a)*.46,y0(1.05),z+sin(a)*.46,.12,.09,.12,i%2?CREAM:BLUSH)}
    if(fabric){
       const {orb,bead,cord,hem,pin,sew}=fabric
       // Trio of pastel plushie orbs nestled cleanly inside each fluff bowl (matching the pastel bowl beside Pellune in 05.png).
       for(const [dx,dy,dz,r,c1,c2] of [[0,1.26,.04,.20,'#b59be6','#e8dafc'],[-.21,1.14,-.14,.145,'#88d9be','#d6f7ec'],[.21,1.14,-.12,.145,'#ffce78','#fff2c4'],[0,1.12,-.24,.13,'#f698ba','#ffdce8']]){
          orb([x+dx,dy,z+dz],r,r*.92,r,c1,c2,8)
          bead([x+dx-.045,dy+.02,z+dz-r*.92],.014,.016,.012,INK,5)
          bead([x+dx+.045,dy+.02,z+dz-r*.92],.014,.016,.012,INK,5)
       }
       // West end-cap cozy quilted plum storybook arch hood (grounded on the nest rim, echoing far-left island cubby in 05.png).
       if(idx===0){
          const arch=along(14,t=>[x+.48*cos(t*PI),1.28+.62*sin(t*PI),z-.04])
          const back=arch.map(p=>pin(p,'#4e1e44'))
          sew(back,Array(back.length).fill(pin([x,1.42,z+.24],'#72325b')))
          cord(arch,.075,'#8d416a',6)
          hem(along(18,t=>[x+.48*cos(t*PI),1.28+.62*sin(t*PI),z-.115]),[0,.012,0],THREAD)
       }
    }else{
       blob(x,y0(1.06),z,.3,.2,.3,PERI2);blob(x,y0(1.24),z,.2,.19,.2,PERI2)
    }
 }
}

// ---- Products 296: Baby Muscles --------------------------------------------------------------------------------------------
// Authored in a card frame: u to the right, v up, w out toward the guest. The card faces east and hangs on the west felt panel.
function babyMuscles(cx,cy,cz,s){
 const X=(u,v,w)=>[cx+w*s,cy+v*s,cz+u*s]
 const B=(kind,u,v,w,a,b,c,col,lit=false)=>put(kind,...X(u,v,w),a*s,b*s,c*s,col,0,0,0,lit)
 const E=(u,v,w,a,b,c,col,lit=false)=>blob(...X(u,v,w),a*s,b*s,c*s,col,lit)
 B('box',0,0,0,.04,1.34,1.0,CARD)                                         // the hanging card
 B('box',-.37,.64,0,.045,.14,.26,CARD)                                    // the card steps up at the top-left shoulder
 B('box',.0,0,.02,.012,1.2,.9,'#f6efdb')
 // Arm: fist, forearm, bicep with thumb ridge.
 E(-.3,.43,.14,.17,.15,.17,BG)
 for(const [du,dv] of [[-.07,.1],[0,.12],[.07,.1],[.12,.05]])E(-.3+du,.46+dv*.5,.2,.045,.05,.05,BG2)
 B('box',-.31,.17,.1,.21,.46,.25,BG);E(-.31,.17,.12,.12,.25,.14,BG)
 E(-.16,-.03,.13,.31,.14,.17,BG);E(-.12,.06,.2,.12,.045,.07,BG2)
 // Alien body with three eyestalks, one winking, and a wide smile.
 E(.2,-.06,.12,.26,.15,.15,BG)
 for(const [u,v,w2,closed] of [[.09,.15,0,true],[.26,.176,0,false],[.39,.06,0,false]]){
    loop([X(u*.8+.04,-.02,.12),X(u,v-.07,.12)].map(p=>p),.022*s,BG)
    E(u,v,.14,.065,.065,.06,'#fff8e8');E(u,v,.14,.07,.07,.045,IRIS)
    if(closed)loop([X(u-.035,v,.2),X(u,v-.015,.2),X(u+.035,v,.2)],.006*s,'#3a2a50',false)
    else E(u,v,.18,.034,.034,.03,'#1b1b2a')
 }
 E(.3,-.06,.2,.08,.04,.03,'#6b2c43')
 // Ring handle: the lower arc of a loop that tucks behind the arm, cable-tied to the card.
 const arc=[];for(let i=0;i<=20;i++){const a=PI*(1.12+.76*i/20);arc.push(X(cos(a)*.37-0,-.37+sin(a)*.22,.1))}
 loop(arc,.05*s,BG)
 B('box',-.3,-.22,.18,.03,.03,.14,'#fff8e8',false);B('box',.28,-.22,.18,.03,.03,.14,'#fff8e8',false)
 // Title. The sign plane faces +z (south) at angle 0, so turn it to face east.
 {const t=new T.TextureLoader().load(bmLetters,requestRedraw);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  const o=new T.Mesh(new T.PlaneGeometry(.54*s,.54*s*4/7),new T.MeshBasicMaterial({map:t}));o.position.copy(V(...X(.2,.425,.03)));o.rotation.y=PI/2;add('cloud2',o)}
}
function babyPanel(){
 const xb=-39.92, zc=22.6
 // Quilted backing, a stitched cloud for a sign, seven packs on hooks and a shelf of folded blanket rolls under them.
 put('box',xb,y0(1.15),zc,.1,2.3,4.2,'#6d4c96');put('box',xb+.07,y0(2.34),zc,.06,.1,4.2,'#e7a6b8')
 for(let i=0;i<6;i++)for(let j=0;j<3;j++)put('stone',xb+.05,y0(.45+j*.68),zc-1.75+i*.7,.07,.72,.74,(i+j)%2?'#8a65b4':'#7a57a5')
 babyMuscles(-39.8,y0(1.2),21.45,1.0)
 ctx.beam([-39.78,y0(1.66),22.3],[-39.78,y0(1.66),24.6],.014,'#e8ae48');ctx.beam([-39.78,y0(.98),22.3],[-39.78,y0(.98),24.6],.014,'#e8ae48')
 for(const [dz,dy] of [[22.65,1.35],[23.42,1.35],[24.2,1.35],[22.65,.68],[23.42,.68],[24.2,.68]])babyMuscles(-39.78,y0(dy),dz,.47)
 put('box',-39.72,y0(.28),23.42,.34,.05,2.2,'#e7a6b8');for(let i=0;i<8;i++)put('post',-39.7,y0(.4),22.5+i*.265,.1,.3,.1,['#ffd98c','#8fd6d0','#f2b8d8','#9fb4f0'][i%4],0,0,PI/2)
 for(const [z,y,r] of [[22.5,2.02,.24],[22.95,2.14,.32],[23.45,2.18,.36],[23.95,2.12,.31],[24.38,2.02,.23]])put('stone',-39.79,y0(y),z,.09,r*1.9,r*2.1,'#efe0f2')
 for(let i=0;i<13;i++)put('box',-39.71,y0(1.87+.02*(i%2)),22.42+i*.17,.015,.015,.09,'#c07ab0',.2)
 ctx.sign('Baby section',-39.69,y0(2.04),23.45,1.55,.24,'#efe0f2',PI/2,'#5a2f6a')
 pool(-39.0,y0(.03),22.6,1.6,2.2,'255,200,130')
 pool(-39.8,y0(1.2),22.6,1.8,1.4,'255,220,150',PI/2)
 glow(-38.9,y0(2.0),22.6,5,5.5)
}

// ---- Products 312 and 314: Nibbin soft rubber dishware ----------------------------------------------------------------------
// imgB45 (Local Astra's B5 master, Products 312-314): remodelled to the feeding set in the box art. One big green deep-scoop bowl with the asymmetrical
// rim (high on the left, scooping low to the right, opening toward the shopper) on a wide suction foot with a pull tab, and three nested bowls in
// salmon, purple and yellow stepping up out of each other, with a salmon scoop spoon in front. Soft rubber, solid colour inside and out (the inside only a
// shade deeper), thick rounded lips. Dishware, not a toy. The header wordmark is spaced and coloured after the #312 lettering.
const qx=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),a)
const qz=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),a)
const deeper=c=>new T.Color(c).multiplyScalar(.8)
// A bowl is an upturned hemisphere (the dome flipped over) in two shells. (x, z) is the centre of its rim and yr the height of that centre; tilt is an extra
// rotation (applied after the flip) that leans the opening. The lip is a soft torus on the rim, in the outer colour.
function bowl(x,yr,z,r,col,deep=.85,tilt=null){
 const flip=qx(PI),q=tilt?tilt.clone().multiply(flip):flip,ql=tilt?tilt.clone().multiply(qx(PI/2)):qx(PI/2)
 put('dome',x,yr,z,r,r*deep,r,col,q,0,0)
 put('dome',x,yr+.004,z,r*.94,r*deep*.94,r*.94,deeper(col),q,0,0)
 put('band',x,yr,z,r*.985,r*.985,r*.985,col,ql,0,0)
}
function nibbin(){
 const px=-37.4, pz=19.5
 put('box',px,y0(.17),pz,2.4,.34,1.5,NP)                                    // purple plinth
 put('box',px,y0(.36),pz,2.2,.04,1.3,'#a98ae0')
 const T0=y0(.38)
 // The hero scoop bowl, left. Rim radius .37, depth .98 of it, leaning left-high (rz -.22) and toward the cart (rx +.24).
 {
  const hx=px-.55, hz=pz+.05, r=.37, deep=.98, bottom=T0+.075
  const tilt=qz(-.22).multiply(qx(.24))
  const off=new T.Vector3(0,r*deep,0).applyQuaternion(tilt)                  // from the bowl's lowest point up to the centre of its rim
  bowl(hx+off.x,bottom+off.y,hz-off.z,r,NG,deep,tilt)
  // suction foot: a wide thin disc, a short neck, and a pull tab at the front left edge
  put('post',hx,T0+.012,hz,.3,.024,.3,'#27826d')
  put('post',hx,T0+.05,hz,.16,.055,.16,NG)
  put('box',hx-.2,T0+.012,hz-.26,.09,.022,.06,NG,0,-.55,0)
 }
 // The nested trio, right: each bowl steps up out of the one below. Salmon outermost, purple inside it, yellow inside that.
 {
  const tx=px+.55, tz=pz+.05
  bowl(tx,T0+.27,tz,.31,NS,.88)
  bowl(tx,T0+.35,tz+.015,.245,NP,.88)
  bowl(tx,T0+.42,tz+.03,.185,NY,.88)
 }
 // The scoop spoon in front, salmon: a rounded bowl on a flat soft handle.
 {
  const sx=px-.15, sz=pz-.4
  blob(sx,T0+.026,sz,.1,.024,.125,NS)
  blob(sx,T0+.04,sz,.074,.014,.098,deeper(NS))
  blob(sx+.3,T0+.022,sz,.27,.018,.05,NS)
  blob(sx+.56,T0+.022,sz,.06,.018,.06,NS)
 }
 // Header: the Nibbin wordmark facing south, to the doorway. Chunky rounded letters in the #312 colours, set tight so neighbours nearly touch, on cream
 // with the box art's blue and salmon corner blobs and a small stack of three bowls before the N.
 wordmark(px,y0(1.48),pz-.7,1.6,.4)
 ctx.beam([px-.7,y0(.4),pz-.7],[px-.7,y0(1.28),pz-.7],.02,NY);ctx.beam([px+.7,y0(.4),pz-.7],[px+.7,y0(1.28),pz-.7],.02,NS)
 pool(px,y0(.03),pz,2.0,1.6,'255,205,130')
 glow(px,y0(1.2),pz,4,4.5)
}
function wordmark(x,y,z,w,h){
 const cw=1024,ch=Math.round(cw*h/w),cv=document.createElement('canvas');cv.width=cw;cv.height=ch
 const a=cv.getContext('2d')
 a.fillStyle=NC;a.fillRect(0,0,cw,ch)
 a.fillStyle='#4a86d6';a.beginPath();a.ellipse(0,0,cw*.2,ch*.52,0,0,PI/2);a.lineTo(0,0);a.fill()
 a.fillStyle=NS;a.beginPath();a.ellipse(cw,0,cw*.17,ch*.5,0,PI/2,PI);a.lineTo(cw,0);a.fill()
 a.lineWidth=ch*.03;a.strokeStyle='#2e9b82';a.strokeRect(ch*.03,ch*.03,cw-ch*.06,ch-ch*.06)
 // bowl-stack mark: cream, salmon and green pills
 const bx=cw*.075,by=ch*.62
 for(const [c,k] of [[NG,0],[NS,1],[NC,2]]){a.fillStyle=c;a.strokeStyle='#3a2a4a';a.lineWidth=5;a.beginPath();a.ellipse(bx,by-k*ch*.1,cw*.05-k*4,ch*.07,0,0,PI*2);a.fill();a.stroke()}
 const word=[['N',NY],['i',NS],['b',NG],['b','#4a86d6'],['i',NP],['n','#8fd6b5']]
 const size=ch*.88
 a.font=`900 ${size}px "Arial Rounded MT Bold","Trebuchet MS",Arial,sans-serif`;a.textBaseline='alphabetic';a.lineJoin='round'
 const track=-size*.045,ws=word.map(([c])=>a.measureText(c).width)
 const total=ws.reduce((p,v)=>p+v,0)+track*(word.length-1)
 let px=cw*.57-total/2
 for(let i=0;i<word.length;i++){
  a.lineWidth=size*.07;a.strokeStyle='#3a2a4a';a.strokeText(word[i][0],px,ch*.8)
  a.fillStyle=word[i][1];a.fillText(word[i][0],px,ch*.8);px+=ws[i]+track
 }
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}))
 m.position.copy(V(x,y,z));add('cloud2',m)
}

// ---- Products 303: Fuzzy Theory plush --------------------------------------------------------------------------------------------
// The creature only: a patchwork plush with an orange knit cap, cream face with star eyes, teal and pink ears, a green and a blue arm,
// a big purple belly, a blue leg and an orange leg. 0.9 m tall on a lilac felt perch, facing south.
function fuzzy(px,pz,fabric){
 put('post',px,y0(.16),pz,.82,.32,.82,'#c9b8ee')
 put('post',px,y0(.34),pz,.7,.04,.7,'#e2d6f7')
 const b=y0(.36)
 blob(px-.2,b+.14,pz,.17,.2,.18,'#2a46c0');blob(px+.2,b+.14,pz,.17,.2,.18,'#f2702a')      // legs
 blob(px,b+.42,pz,.34,.32,.28,'#e2d6f7')
 blob(px-.18,b+.45,pz,.17,.28,.26,'#8cc43c');blob(px+.2,b+.45,pz,.17,.28,.26,'#7fb2f0')    // green and blue halves
 blob(px,b+.38,pz-.17,.24,.22,.14,'#6f2cc0')                                              // purple belly
 blob(px-.38,b+.43,pz-.05,.1,.2,.11,'#8cc43c');blob(px+.38,b+.43,pz-.05,.1,.2,.11,'#7fb2f0')
 blob(px,b+.78,pz,.27,.24,.23,'#fff2d8')                                                  // cream face
 blob(px,b+.92,pz+.01,.28,.14,.23,'#f2702a')                                              // knit cap
 for(const i of [-1,0,1])blob(px+i*.1,b+.84,pz-.2,.07,.045,.03,'#f2702a')
 blob(px-.2,b+1.04,pz+.02,.09,.2,.07,'#1e8e9c');blob(px+.2,b+1.0,pz+.02,.09,.19,.07,'#f58fb4')  // teal and pink ears
 for(const [ex,c] of [[-.1,'#a8d84a'],[.1,'#f58fb4']]){
    blob(px+ex,b+.78,pz-.22,.065,.07,.03,'#101018');blob(px+ex,b+.79,pz-.245,.024,.03,.012,c,true)
 }
 if(fabric){
    const {cord,hem,bead}=fabric
    // Chunky knit-cap pom-pom, cuff stitch trim, patchwork belly piping & rosy cheeks.
    bead([px,.36+1.06,pz+.01],.075,.07,.075,'#ff9a42',8)
    hem(along(10,t=>[px-.22+t*.44,.36+.86,pz-.225]),[0,.014,0],'#ffd89c')
    const belly=along(14,t=>{
       const a=t*tau, ca=cos(a), sa=sin(a)
       return [px+.21*ca,.36+.38+.19*sa,pz-.17-.146*Math.sqrt(Math.max(.04,1-.77*ca*ca-.75*sa*sa))]
    })
    cord(belly,.008,'#ffdc9c',4)
    for(const s of [-1,1])bead([px+s*.17,.36+.72,pz-.21],.032,.022,.018,'#ff8ca0',6)
 }
 loop([[px-.07,b+.68,pz-.22],[px,b+.655,pz-.23],[px+.07,b+.68,pz-.22]],.008,'#401a30',false)
 ctx.sign('Fuzzy Theory',px,y0(1.45),pz-.35,1.1,.26,'#f1e6ff',0,'#4a2e8a')
 pool(px,y0(.03),pz,1.2,1.1,'255,205,140')
 glow(px,y0(1.4),pz-.4,3,4)
}


// ---- Products 331: Snugbug Home pillow fort ---------------------------------------------------------------------------------
// Reworked cushions: a low fort of stacked quilted nap cushions (walls 1.1 m, a gingham blanket roof at 1.25 m), a doorway on the south
// face, a small blue corduroy sofa with a yellow arch back inside, and a nest of loose nap cushions at the door. Beside it, the long
// sleepy blue moon pillow from the art. x -35.6..-31.4, z 29.4..32.8, in the den north of the island run and next to the reading nooks.
const SAGE='#a9c49a', SKY='#a9c9ea', GING='#f5d56a', CORAL='#f4a090', CORD='#2f5fb0'
function pillowFort(fabric){
 const x0=-36.2, x1=-32.0, z0=29.4, z1=32.8, xm=(x0+x1)/2, cols=[SAGE,SKY,GING,CORAL,CREAM,LAV]
 let k=0
 const cush=(x,y,z,w,d)=>{blob(x,y,z,w/2,.19,d/2,cols[k++%cols.length],false,'round')}
 // Three tightly-stacked grounded courses of plump quilted cushions (bottom 0.00, top 1.06) so the fort reads as real pillows, not a rigid box.
 for(const row of [0,1,2]){
    const y=y0(.19+row*.34), off=row%2?.24:0
    for(let x=x0+.32+off;x<=x1-.26;x+=.52){                           // north wall
       cush(x,y,z1-.28,.64,.58)
    }
    for(let z=z0+.32+off;z<=z1-.48;z+=.52){                           // west and east walls
       cush(x0+.28,y,z,.58,.64);cush(x1-.28,y,z,.58,.64)
    }
    for(let x=x0+.32+off;x<=xm-.82;x+=.52)cush(x,y,z0+.28,.64,.58)    // south wall, left of the door
    for(let x=xm+.82+off;x<=x1-.26;x+=.52)cush(x,y,z0+.28,.64,.58)    // south wall, right of the door (door gap 1.4 m centred on the fort)
 }
 // Slim interior quilted backing core so the fort feels enclosed without burying the cushion silhouettes.
 const core='#e4d8f8'
 put('box',xm,y0(.48),z1-.30,x1-x0-.42,.96,.20,core)
 put('box',x0+.30,y0(.48),(z0+z1)/2,.20,.96,z1-z0-.42,core)
 put('box',x1-.30,y0(.48),(z0+z1)/2,.20,.96,z1-z0-.42,core)
 put('box',(x0+xm-.72)/2,y0(.48),z0+.30,xm-.72-x0-.18,.96,.20,core)
 put('box',(x1+xm+.72)/2,y0(.48),z0+.30,x1-xm-.72-.18,.96,.20,core)
 // Gingham blanket roof seated cleanly on top of the cushion walls (y 1.06..1.12) with soft draped blanket eaves and pennant.
 put('box',(x0+x1)/2,y0(1.09),(z0+z1)/2,x1-x0+.28,.06,z1-z0+.28,'#f8e08a')
 for(let i=0;i<6;i++)put('box',x0+.35+i*.7,y0(1.126),(z0+z1)/2,.18,.018,z1-z0+.28,'#fff6dc')
 for(let i=0;i<4;i++)put('box',(x0+x1)/2,y0(1.129),z0+.25+i*.8,x1-x0+.28,.018,.14,'#fff6dc')
 for(let x=x0+.1;x<=x1-.1;x+=.52){blob(x,y0(1.07),z0-.12,.28,.055,.10,'#f8e08a');blob(x,y0(1.07),z1+.12,.28,.055,.10,'#f8e08a')}
 for(let z=z0+.1;z<=z1-.1;z+=.52){blob(x0-.12,y0(1.07),z,.10,.055,.28,'#f8e08a');blob(x1+.12,y0(1.07),z,.10,.055,.28,'#f8e08a')}
 ctx.beam([(x0+x1)/2,y0(1.11),(z0+z1)/2],[(x0+x1)/2,y0(1.86),(z0+z1)/2],.02,'#bda88a')
 put('box',(x0+x1)/2+.2,y0(1.77),(z0+z1)/2,.4,.22,.02,CORAL)
 // Inside: grounded blue corduroy sofa (bottom 0.00) with yellow arch back, scatter cushions and hung warm lantern.
 const sx=xm, sz=z1-.95
 put('box',sx,y0(.20),sz,1.5,.40,.60,CORD);put('box',sx-.78,y0(.30),sz,.20,.60,.60,CORD);put('box',sx+.78,y0(.30),sz,.20,.60,.60,CORD)
 put('dome',sx,y0(.40),sz+.25,.82,.56,.12,GING,0,0,0)
 blob(sx-.45,y0(.52),sz-.04,.2,.14,.1,SAGE,false,'round');blob(sx,y0(.52),sz-.04,.2,.13,.1,SKY,false,'round');blob(sx+.45,y0(.52),sz-.04,.2,.14,.1,GING,false,'round')
 ctx.beam([x1-.75,y0(1.07),z0+.9],[x1-.75,y0(.82),z0+.9],.008,'#d8c9ee')
 blob(x1-.75,y0(.81),z0+.9,.11,.045,.11,WHITE)
 blob(x1-.75,y0(.75),z0+.9,.075,.075,.075,'#ffe08a',true)
 pool(sx,y0(.04),(z0+z1)/2,1.7,1.3,'255,195,120');glow(sx,y0(.92),(z0+z1)/2,3,4)
 // Cozy stitched pennant bunting across the doorway arch + folded knitted throw blanket on sofa arm + pastel toy blocks by entry nest.
 if(fabric){
    const {cord,pin,sew,hem}=fabric
    const swag=along(12,t=>[xm-.70+t*1.40,1.04-.09*sin(t*PI),z0-.06])
    cord(swag,.009,GOLD,4)
    const pCols=[CORAL,MINT,GING,LAV,BLUSH,SKY]
    for(let i=0;i<6;i++){
       const a=swag[i*2],b=swag[i*2+2],mid=mixPoints(a,b,.5)
       const tip=[mid[0],mid[1]-.13,mid[2]]
       sew([pin(a,pCols[i],.95),pin(b,pCols[i],.95)],[pin(tip,pCols[i],1.1),pin(tip,pCols[i],1.1)],false)
    }
    put('box',sx+.78,y0(.62),sz,.22,.055,.46,CORAL)
    for(const dz of [-.14,0,.14])cord([[sx+.67,.652,sz+dz],[sx+.89,.652,sz+dz]],.007,CREAM,4)
    for(const [bx,by,bz,col] of [[xm+1.02,.085,28.88,MINT],[xm+1.21,.085,28.92,BLUSH],[xm+1.11,.245,28.90,BUTTER]]){
       put('box',bx,y0(by),bz,.16,.16,.16,col,0,.18,0)
       hem(along(4,t=>[bx-.06+t*.12,by+.07,bz-.085]),[0,-.012,0],THREAD)
    }
 }
 // The nest at the door: nap cushions on a quilted rug, the sleepy moon pillow curled round it.
 blob(xm,y0(.03),28.85,1.5,.03,.5,'#e6dcfa')
 for(const [dx,dz,c] of [[-.4,.1,CORAL],[.4,.2,SAGE],[0,-.2,GING],[-.8,.5,SKY]])blob(xm+dx,y0(.15),28.85+dz*.5,.34,.14,.3,c,false,'round')
 blob(xm-1.8,y0(.2),28.95,.75,.2,.3,SKY,false,'round');blob(xm-1.2,y0(.22),28.7,.45,.2,.28,SKY,false,'round')
 for(const [ex,ez] of [[xm-2.0,29.0],[xm-1.25,28.75]])loop([[ex-.1,y0(.33),ez-.18],[ex,y0(.30),ez-.21],[ex+.1,y0(.33),ez-.18]],.01,'#2a3c66',false)
 // Banner tied to the blanket roof edge on two slender dowel posts (no floating sign).
 ctx.beam([sx-.64,y0(1.10),z0-.12],[sx-.64,y0(1.56),z0-.12],.016,'#bda88a')
 ctx.beam([sx+.64,y0(1.10),z0-.12],[sx+.64,y0(1.56),z0-.12],.016,'#bda88a')
 ctx.sign('Pillow Forts',sx,y0(1.66),z0-.12,1.5,.34,CREAM,0,CORD)
}

// ---- Products 333: Soft Apocalypse soft blocks ------------------------------------------------------------------------------
// N49/N04a: a level row of four SEPARATE rounded charcoal felt cubes, 0.70 m each with 0.10 m air gaps (4 x 0.70 + 3 x 0.10 = 3.1 m,
// the plinth length), seated dead flush on the upholstered plinth. High-relief cushion letters S O F T swept from round strokes:
// orange S with embroidered black star, violet O with lime drip and woven eye tag, bright cobalt F (long top bar, SHORTER middle bar,
// empty lower right so it cannot read as E, surface slashed vents) and red T with stitched round button patch and corduroy ribs.
// Soft felt corner cones varied per cube; clean readable 'Soft Apocalypse' plinth front card (preserving held name awaiting Steven).
const FELT='#4d4d5a', LIME='#b6e633'
const curvePts=(pts,n)=>new T.CatmullRomCurve3(pts.map(([u,v])=>new T.Vector3(u,v,0))).getPoints(n).map(p=>[p.x,p.y])
function letterBlock(cx,y,cz,s,ch,k){
 // True rounded soft-play cube: three orthogonal face slabs plus 12 rounded edge rolls and 8 corner cushions (outer size s, flush bottom at y - s/2).
 const r=.055*s, h=s/2-r
 put('box',cx,y,cz,s,s-2*r,s-2*r,FELT);put('box',cx,y,cz,s-2*r,s,s-2*r,FELT);put('box',cx,y,cz,s-2*r,s-2*r,s,FELT)
 for(const a of [-1,1])for(const b of [-1,1]){
    ctx.beam([cx-h,y+a*h,cz+b*h],[cx+h,y+a*h,cz+b*h],r,FELT)
    ctx.beam([cx+a*h,y-h,cz+b*h],[cx+a*h,y+h,cz+b*h],r,FELT)
    ctx.beam([cx+a*h,y+b*h,cz-h],[cx+a*h,y+b*h,cz+h],r,FELT)
    for(const c of [-1,1])put('seed',cx+a*h,y+b*h,cz+c*h,r,r,r,FELT)
 }
 const fz=cz-s/2
 const P=(u,v)=>[cx+u*s,y+v*s,fz]
 const stroke=(pts,rad,c,zo=0)=>{
    const Q=(a,b)=>{const p=P(a,b);p[2]-=zo*s;return p}
    for(let i=0;i<pts.length;i++){
       const [a,b]=pts[i];put('seed',...Q(a,b),rad*s,rad*s,rad*s*.9,c)
       if(i)ctx.beam(Q(...pts[i-1]),Q(a,b),rad*s,c)
    }
 }
 const pd=(u,v,w,ht,c,rz=0,zo=.02)=>{const [x,yy,z]=P(u,v);put('box',x,yy,z-zo*s,w*s,ht*s,.04*s,c,0,0,rz)}
 const st=(u,v,w,ht,c,rz=0,zo=.006)=>{const [x,yy,z]=P(u,v);put('box',x,yy,z-zo*s,w*s,ht*s,.014*s,c,0,0,rz)}
 // Tailored soft-play piping welt and crisp thin whipstitch seams just inside the rounded front face, plus subtle side seams.
 const wCol='#626274'
 ctx.beam(P(-.42,.42),P(.42,.42),.008*s,wCol);ctx.beam(P(-.42,-.42),P(.42,-.42),.008*s,wCol)
 ctx.beam(P(-.42,-.42),P(-.42,.42),.008*s,wCol);ctx.beam(P(.42,-.42),P(.42,.42),.008*s,wCol)
 for(const sg of [-1,1])ctx.beam([cx+sg*h,y+s/2,cz-h],[cx+sg*h,y+s/2,cz+h],.007*s,wCol)
 for(let i=-5;i<=5;i++){
    const u=i*.074
    for(const v of [-.42,.42])st(u,v,.036,.011,'#c6c6d4')
    for(const sg of [-1,1])st(sg*.42,u,.011,.036,'#c6c6d4')
 }
 const R=.085
 if(ch==='S'){
    const C='#f2761f'
    stroke(curvePts([[.2,.27],[.04,.34],[-.14,.29],[-.2,.15],[-.1,.03],[.1,-.05],[.2,-.17],[.13,-.3],[-.05,-.35],[-.22,-.27]],26),R,C)
    for(const [w,ht,ang] of [[.155,.034,0],[.155,.034,Math.PI/2],[.095,.026,Math.PI/4],[.095,.026,-Math.PI/4]])st(-.15,.19,w,ht,'#12121e',ang,.084) // embroidered black four-point star
    stroke([[.19,.33],[.21,.25]],.032,LIME,.065);put('seed',P(.21,.21)[0],P(.21,.21)[1],fz-.065*s,.044*s,.052*s,.038*s,LIME) // subtle lime bead drip
 }else if(ch==='O'){
    const C='#8a3fc4'
    stroke(curvePts([[0,.34],[.19,.26],[.24,0],[.19,-.26],[0,-.34],[-.19,-.26],[-.24,0],[-.19,.26],[0,.34]],30),R,C)
    put('seed',...P(0,-.02),.14*s,.17*s,.07*s,'#b07ae0');put('seed',...P(.04,.03),.08*s,.09*s,.09*s,'#c69cf0');put('seed',...P(-.05,-.07),.07*s,.07*s,.08*s,'#9a5cd0') // crumpled lump in the hole
    pd(-.02,-.23,.13,.07,'#e2d8bc',0,.03)                                                                                                      // small woven tag at the foot of the hole
    st(-.02,-.23,.056,.026,'#3a2a4a',0,.056);st(-.02,-.23,.026,.022,JADE,0,.062)                                                               // embroidered jade eye on woven tag
    stroke([[.15,.33],[.16,.24],[.15,.14]],.04,LIME,.07);put('seed',P(.15,.1)[0],P(.15,.1)[1],fz-.07*s,.065*s,.075*s,.05*s,LIME)               // lime drip over the rim
 }else if(ch==='F'){
    const C='#3a6ff2'                                                                                                                          // punchy cobalt for clear day/night/grayscale contrast
    stroke([[-.19,-.33],[-.19,.33]],R,C);stroke([[-.19,.33],[.24,.33]],R,C)                                                                    // stem and LONG top bar
    stroke([[-.19,.03],[.10,.03]],R,C)                                                                                                         // clearly SHORTER middle bar; lower right completely empty (unambiguously F, never E)
    for(const v of [-.11,-.19,-.27])st(-.19,v,.095,.024,'#12121e',.68,.084)                                                                    // surface embroidered slashed vents on the stem
 }else{
    const C='#d62b2b'
    stroke([[-.25,.3],[.25,.3]],R,C);stroke([[0,.3],[0,-.34]],R,C)
    for(const v of [.10,-.05,-.20])st(0,v,.012,.11,'#961818',0,.082)                                                                           // surface corduroy ribs
    put('seed',P(0,.3)[0],P(0,.3)[1],fz-.068*s,.082*s,.082*s,.042*s,'#101018')                                                                 // round black patch
    for(let i=0;i<10;i++){const a=i*tau/10;st(cos(a)*.098,.3+sin(a)*.098,.028,.020,'#ded8c8',a,.084)}                                           // stitched edge hugging button
 }
 // Soft felt cones sewn into the rounded corners; count, size, lean and tone vary per cube so the row does not look machine-stamped.
 const corners=[[-1,1],[1,1],[-1,-1],[1,-1]]
 corners.forEach(([sx,sy],i)=>{
    if((k===1&&i===3)||(k===3&&i===0))return
    const ht=(.15+.09*randomAt(k*7+i+1))*s, rad=(.052+.026*randomAt(k*3+i+9))*s, lean=(randomAt(k*5+i+2)-.5)*.45, up=.25+.32*randomAt(k*11+i+4)
    const q=.385, shade=['#8f8f9e','#9a9aa8','#85859a','#a2a2b0'][(k+i)%4]
    put('spire',cx+sx*q*s,y+sy*q*s,fz-ht/2+.035,rad,ht,rad,shade,Math.PI/2-sy*up,0,-sx*(.25+lean))
 })
}
function softApocalypse(){
 const cx=-29.2, cz=31.6, s=.7, gap=.1
 // Low charcoal felt plinth (unchanged 3.1 x 1.0 m footprint, top 0.56) on a 5 cm recessed shadow toe-kick, with upholstered welt trim and flush-grounded backstop rail.
 put('box',cx,y0(.025),cz,3.02,.05,.92,'#343442')
 put('box',cx,y0(.305),cz,3.1,.51,1.0,'#4a4a5a')
 ctx.beam([cx-1.55,y0(.558),cz-.50],[cx+1.55,y0(.558),cz-.50],.014,'#646476')
 for(const sg of [-1,1])ctx.beam([cx+sg*1.55,y0(.558),cz-.50],[cx+sg*1.55,y0(.558),cz+.50],.014,'#646476')
 put('box',cx,y0(.62),cz+.39,3.1,.12,.22,'#3c3c4a')                                 // flush on plinth top (y 0.56..0.68), clear behind blocks
 ctx.beam([cx-1.55,y0(.68),cz+.28],[cx+1.55,y0(.68),cz+.28],.014,'#58586a')
 // Subtle stitched colour-accent felt tabs along lower plinth hem echoing the four letters.
 for(const [dx,col] of [[-1.12,'#f2761f'],[-.40,'#8a3fc4'],[.40,'#3a6ff2'],[1.12,'#d62b2b']])put('box',cx+dx,y0(.085),cz-.505,.32,.034,.014,col)
 // Clean readable plinth front card (preserving held name 'Soft Apocalypse' awaiting Steven — no rename).
 put('box',cx,y0(.31),cz-.504,1.32,.31,.016,'#dcd3c2')
 ctx.sign('Soft Apocalypse',cx,y0(.31),cz-.514,1.24,.27,'#f5efe2',0,'#2c253a')
 // Four soft blocks seated DEAD FLUSH on the plinth top (bottom y0(.56), back z 31.83 clear of backstop at 31.88).
 for(let i=0;i<4;i++)letterBlock(cx-1.2+i*(s+gap),y0(.56+s/2),cz-.12,s,'SOFT'[i],i)
 // Quilted pastel floor mat in front of the plinth (unchanged footprint, four display cubes only).
 blob(-29.6,y0(.014),29.0,1.40,.014,.85,'#f4efe2')
 blob(-29.6,y0(.024),29.0,1.34,.022,.79,'#d9ecd2')
 pool(cx,y0(.03),cz-.6,1.6,.9,'255,190,130')
}

// Pellune's den: the stage lights the hero plush from the canopy and a warm pool lifts the pit at night.
function nightPit(){
 const {x:cx,z:cz}=PIT
 pool(cx,y0(.14),cz,2.4,1.95,'255,185,110')
 spot([cx,y0(3.3),cz-1.2],[cx,y0(1.2),cz+1.4],20,.5,9,'#ffd9b0')
 glow(cx,y0(1.1),cz,3.2,5.5)
 spot([-29.2,y0(2.3),28.9],[-29.2,y0(.90),31.4],9,.62,6,'#ffd9b0')                  // soft key light on the four felt cubes and front card
 for(const [x,z] of [[cx-1.92,cz],[cx+1.92,cz]]){
    blob(x,y0(.66),z,.076,.080,.076,'#ffe6a8',true)                                // glowing warm glass inside the grounded bedside cloud-cap lanterns
    glow(x,y0(.79),z,1.4,2.8)
    pool(x,y0(.04),z,1.0,1.0,'255,185,110')
 }
 glow(-39.55,y0(1.38),26.3,1.8,3.0,'#ffd994')                                      // warm glow for far-left star-pillow curtain alcove
 pool(-39.2,y0(.03),26.3,1.1,1.1,'255,195,120')
}

export default function build(){
 const {group}=ctx
 group('night2');group('cloud2')
 const fabric=sewing()
 canopy(fabric)
 pit(fabric)
 moonCases(fabric)
 islandTrim(fabric)
 pellune(PIT.x,y0(.44),PIT.z+1.30,fabric)
 nooks(fabric)
 nests(fabric)
 babyPanel()
 nibbin()
 fuzzy(-37.1,24.1,fabric)
 pillowFort(fabric)
 softApocalypse()
 fabric.finish()
 group('night2');nightPit();group('cloud2')
}
