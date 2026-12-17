// A Fold grows from a pool of ink. Its trunk is a strip of folded paper.
// It springs up to read a parcel, then compresses as the seal is printed.
import {BoxGeometry,CylinderGeometry,Group,MeshBasicMaterial,OctahedronGeometry,SphereGeometry} from 'three'
import {bake,part} from './wonder.js'
import {till} from './checkout.js'

const {sin,cos,PI}=Math
const ink=0x201337, gold=0xffb02a, light=0xfff3c7, seal=0xe03768, white=0xfffef1
const box=new BoxGeometry(), gem=new OctahedronGeometry(.5)
const round=new SphereGeometry(.5,10,6), coin=new CylinderGeometry(.5,.5,1,12).rotateX(PI/2)
const coat=new MeshBasicMaterial({vertexColors:true})

export function postFold(scene,lane){
  const s=lane.side,paint=s<0?0x7c42b4:0x048997,trim=s<0?0xff7892:0x67fbdf
  const root=new Group(),coil=new Group(),paper=new Group()
  root.name='Fold '+lane.number
  root.position.set(till.x+s*.254,.832,till.z+.184)
  // Opposite pitches on the top and bottom of each pleat. The two
  // exposed edges run continuously into one another when compressed.
  for(let i=0;i<6;i++){
    const sign=i%2?-1:1
    const w=.193+.021*i
    part(coil,box,i%2?paint:light,0,.032+i*.064,0,w,.021,.21).rotation.x=sign*.305
    part(coil,box,i%2?gold:trim,0,i*.064,sign*.099,w+.004,.025,.018)
  }
  // A wedge of folded vellum frames the ink face. The top changes
  // direction where the long, curled writing nib comes through the fold.
  part(paper,box,paint,0,.204,-.012,.389,.37,.174)
  // A length of perforated receipt curls down the back. The free
  // end bends away from the queue so the print stays visible in profile.
  for(let i=0;i<8;i++){
    const a=i*.393
    part(paper,box,i%2?gold:light,0,.34+.142*sin(a),.132*cos(a),.34,.063,.015).rotation.x=-a
  }
  part(paper,box,light,0,.206,-.145,.348,.314,.026)
  for(let j=0;j<3;j++)part(paper,box,paint,0,.278-j*.062,-.161,.223-j*.029,.026,.008)
  part(paper,box,light,0,.215,.044,.382,.286,.203)
  part(paper,box,gold,0,.214,.149,.352,.272,.014)
  part(paper,box,ink,0,.214,.161,.339,.243,.013)
  for(const k of [-1,1]){
    for(let j=0;j<4;j++){
      part(paper,box,paint,k*.148,.13+j*.065,-.163,.022,.03,.008)
      part(paper,box,gold,k*.137,.354+j*.034,.136-j*.008,.027,.017,.012)
    }
    part(paper,box,light,k*.095,.361,.16,.19,.058,.041).rotation.z=s*.125
    part(paper,box,trim,k*.019,.173,.176,.044,.014,.011).rotation.z=k*.43
    part(paper,box,light,k*.092,.077,.171,.226,.09,.023).rotation.z=k*.473
    part(paper,gem,light,k*.187,.212,.088,.113,.316,.173)
    part(paper,gem,trim,k*.198,.21,.123,.066,.197,.118)
    // Round ink flecks collect at the folds of the corners.
    for(let j=0;j<3;j++)part(paper,round,trim,k*(.116-j*.021),.154-j*.004,.172,.018)
    // A curled strip runs down to a pair of nib-like hands at the well.
    part(paper,box,paint,k*.15,.009,.049,.086,.175,.108).rotation.z=k*.48
    part(paper,box,gold,k*.184,-.055,.11,.085,.08,.197).rotation.x=-.24
    for(let j=0;j<3;j++)
      part(paper,gem,trim,k*(.152+.028*j),-.04,.224-j*.009,.042,.077,.132)
  }
  for(const [z,d,c] of [[.194,.137,gold],[.207,.104,seal]])part(paper,coin,c,0,.051,z,d,d,.024)
  part(paper,gem,light,0,.052,.225,.081,.036,.016)
  part(paper,gem,light,0,.052,.225,.031,.084,.018)
  // Their plumes curl outward as a pair. Each grows a different tip.
  for(let i=0;i<7;i++){
    const a=i*.272-.27
    part(paper,box,i%2?gold:paint,s*(.024+.174*(1-cos(a))),.419+.176*sin(a),-.002,
      .079-.003*i,.061,.063).rotation.z=-s*a
  }
  part(paper,gem,trim,s*.165,.596,-.002,.085,.134,.089).rotation.z=-s*1.22
  part(paper,gem,white,s*.165,.596,.046,.026,.081,.021).rotation.z=-s*1.22
  const eyes=new Group()
  // Express squints in a pair of cheerful arcs. Family opens long
  // bracket-shaped eyes rimmed with tiny drops of light.
  for(const k of [-1,1]){
    if(s<0){
      for(const q of [-1,1])part(eyes,box,light,k*.074+q*.021,.006,0,.036,.082,.017).rotation.z=q*.73
    }else{
      part(eyes,round,trim,k*.074,.006,0,.064,.118,.024)
      part(eyes,round,white,k*.074-.005,.027,.01,.034,.057,.014)
    }
  }
  const trunk=bake(coil,coat),head=bake(paper,coat),gaze=bake(eyes,coat)
  gaze.position.set(0,.233,.174)
  head.add(gaze)
  root.add(head,trunk)
  scene.add(root)
  function pose(f=0,clock=0){
    const read=sin(PI*f)**2
    const press=Math.exp(-((f-.555)**2)/.0031)
    const beat=sin(clock*2.9+s)*.014
    const height=.376+beat+.105*read-.181*press
    trunk.scale.y=height/.384
    head.position.y=height
    head.rotation.set(.045+.124*read+.165*press,s*(.048+.184*read),s*(.022+beat-.054*press),'YXZ')
    gaze.scale.y=1-.93*press
  }
  pose()
  return pose
}
