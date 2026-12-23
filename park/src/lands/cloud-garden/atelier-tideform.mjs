// The Tideform table with its three lit rune rings and iron-arm sign, just north of the atelier doorway. Product sheet #193.
import * as T from 'three'
import {V,ctx,cos,sin} from '../../core/scene-context.mjs'
import {requestRedraw} from '../../core/redraw.mjs'
import tideformDial from '../../../assets/logos/tideform-dial.jpg?inline'
import {GOLD,PLUM2,CREAM} from './atelier-palette.mjs'

const PI=Math.PI
export function buildTideformTable(FY){
 const {put}=ctx
  const TX=37.3,TZ=36.3,TY=FY,TB='#6a3f24',TB2='#8a5a34',IRON='#23262c',BRASS='#c9a24a',CY2='#38e6ff'
  const cv=document.createElement('canvas');cv.width=cv.height=256
  const c2=cv.getContext('2d');c2.fillStyle='#14171c';c2.fillRect(0,0,256,256)
  c2.strokeStyle='#38e6ff';c2.fillStyle='#38e6ff';c2.shadowColor='#38e6ff';c2.shadowBlur=10;c2.lineWidth=5;c2.lineCap='round'
  c2.beginPath();c2.moveTo(128,28);c2.bezierCurveTo(100,80,76,104,76,136);c2.bezierCurveTo(76,168,100,190,128,190);c2.bezierCurveTo(156,190,180,168,180,136);c2.bezierCurveTo(180,104,156,80,128,28);c2.stroke()
  c2.beginPath();for(let t=0;t<=4.6*PI;t+=.06){const r=4+t*5.2,x=128+Math.cos(t)*r*.92,y=140+Math.sin(t)*r*.92;t?c2.lineTo(x,y):c2.moveTo(x,y)};c2.stroke()
  c2.shadowBlur=6;c2.font='bold 34px Georgia,serif';c2.textAlign='center';c2.fillText('TIDEFORM',128,236)
  const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshBasicMaterial({map:tx,side:T.DoubleSide})
  // table body: wood top, sculpted tapered iron corner legs with brass ferrules, an open lower shelf
  put('box',TX,TY+.77,TZ,1.2,.06,.8,TB2)
  put('box',TX,TY+.73,TZ,1.14,.04,.74,IRON)
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const lx=TX+sx*.56,lz=TZ+sz*.36
   put('flute',lx,TY+.39,lz,.028,.66,.028,IRON,0,0,PI)                        // tapered leg, wider at apron and slim toward floor
   put('post',lx,TY+.03,lz,.02,.06,.02,BRASS)                                 // brass foot ferrule
   put('post',lx,TY+.715,lz,.03,.025,.03,IRON)                                // top apron collar
  }
  put('box',TX,TY+.22,TZ,1.12,.04,.7,TB);put('box',TX,TY+.5,TZ,1.12,.03,.7,TB)
  put('box',TX,TY+.36,TZ-.35,1.1,.5,.02,'#2a1a10')
  // sloped slate base with brass corners, rising to the north (tilt t)
  const t=.42,ct=cos(t),st=sin(t),BY=TY+.86,e2=[0,st,ct],nrm=[0,ct,-st]
  const qn=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),V(...nrm).normalize())
  put('box',TX,BY+.04,TZ,.98,.03,.66,'#1b1f26',new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),t),0,0)
  const P=(a,b,h)=>[TX+a,BY+.06+b*st+h*ct,TZ+b*ct-h*st]       // a along x, b up the slope, h along the surface normal
  for(const [a,b] of [[-.5,-.34],[.5,-.34],[-.5,.34],[.5,.34]])put('box',...P(a,b,.02),.07,.04,.07,BRASS,0,0,0)
  // N40 (preview): flat top-down dial engraving printed on the slate, natural 1:1 aspect (0.64 m square on the 0.66 m slate depth), sRGB
  {
   const dtx=new T.TextureLoader().load(tideformDial,requestRedraw);dtx.colorSpace=T.SRGBColorSpace;dtx.anisotropy=4
   const dm=new T.Mesh(new T.PlaneGeometry(.64,.64),new T.MeshBasicMaterial({map:dtx}))
   dm.position.copy(V(TX,BY+.04+.0175*ct,TZ-.0175*st));dm.quaternion.setFromAxisAngle(new T.Vector3(1,0,0),t-PI/2)
   ctx.groups.jewelry2.add(dm)
  }
  // N33 (preview): physical ring merchandise on a brass-beveled plum pad with tapered velvet ring cone riser, east edge, clear of the slate
  put('box',TX+.545,TY+.804,TZ+.12,.112,.012,.112,BRASS)
  put('box',TX+.545,TY+.814,TZ+.12,.096,.016,.096,PLUM2)
  put('flute',TX+.545,TY+.838,TZ+.12,.018,.038,.018,CREAM)                    // contrasting tapered cream-velvet cone riser
  put('band',TX+.545,TY+.855,TZ+.12,.03,.03,.012,GOLD,0,PI/2,0)
  put('seed',TX+.545,TY+.888,TZ+.12,.016,.016,.016,CY2,0,0,0,true)
  // three floating lit rune rings, stepping up and shrinking, with rune ticks and a lit drop in the middle
  for(const [R,h,n] of [[.38,.14,18],[.28,.3,14],[.18,.46,9]]){
   const [cx,cy,cz]=P(0,0,h)
   put('band',cx,cy,cz,R,R,R,CY2,qn,0,0,true)
   put('band',cx,cy,cz,R*.9,R*.9,R*.9,BRASS,qn,0,0,false)
   for(let k=0;k<n;k++){const a=k*2*PI/n+h*3;const [x,y,z]=P(R*.95*cos(a),R*.95*sin(a),h);put('seed',x,y,z,.014,.014,.014,k%2?'#ffffff':CY2,0,0,0,true)}
  }
  {const [x,y,z]=P(0,0,.06);put('stone',x,y,z,.05,.09,.05,CY2,0,0,0,true)}
  // sculpted tapered iron sign stanchion on the west side with an arm over the table, and the hanging sign
  put('flute',TX-.66,TY+.1,TZ,.052,.2,.052,IRON)                              // flared iron base foot
  put('post',TX-.66,TY+.205,TZ,.036,.02,.036,BRASS)                           // brass base collar
  put('flute',TX-.66,TY+1.49,TZ,.032,2.56,.032,IRON)                          // tapered wrought-iron shaft
  put('post',TX-.66,TY+2.76,TZ,.03,.04,.03,BRASS)                             // upper brass collar
  put('seed',TX-.66,TY+2.81,TZ,.024,.03,.024,BRASS)                           // top brass finial
  put('box',TX-.2,TY+2.75,TZ,1.0,.042,.042,IRON)
  put('box',TX-.5,TY+2.6,TZ,.034,.28,.034,IRON,0,0,PI/4)
  for(const u of [-.42,.42])put('flute',TX+u,TY+2.66,TZ,.009,.18,.009,IRON)
  const sg=new T.Mesh(new T.PlaneGeometry(.88,.88),mat);sg.position.copy(V(TX,TY+2.15,TZ));ctx.groups.jewelry2.add(sg)
  put('box',TX,TY+2.15,TZ+.021,.94,.94,.03,'#14171c')
  for(const sx of [-1,1])for(const sy of [-1,1])put('seed',TX+sx*.43,TY+2.15+sy*.43,TZ-.04,.014,.014,.01,BRASS)
}
