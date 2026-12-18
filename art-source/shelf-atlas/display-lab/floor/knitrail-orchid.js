import {Group,Shape,TorusGeometry} from 'three'
import {part} from './wonder.js'
import {ball,group,mold,pin,pip,relief} from './toy-workshop.js'
import {control} from './firstcrack-parts.js'
import {stitch} from './pogoform-cloth.js'
import {brass,cobalt,drape,heart,hook,indigo,ivory,lime,orchid,sorbet,thread} from './knitrail-fabric.js'

const berry=0xce235e,petal=0xffcadc,pool=0x4985f3
function sweater(knitting,fittings,striped){
  const c=striped?[orchid,sorbet,lime,petal,orchid,sorbet,lime,petal,orchid,sorbet]:cobalt
  const shade=striped?berry:indigo
  drape(knitting,c,[[-377,166,57],[-312,179,64],[-271,223,89,0,1,8],
    [-208,227,89,2,2,9],[-134,216,93,0,1,7],[-62,221,93,0,3,6],
    [12,216,92,0,1,8],[82,213,91,0,0,6],[162,221,89,0,0,5],
    [231,218,84,0,0,4],[277,154,49]],28)
  drape(knitting,shade,[[-378,170,57],[-366,174,61],[-357,169,59]])
  drape(knitting,shade,[[-319,179,65],[-306,189,70]])
  for(const s of [-1,1]){
    const x=at=>s*at
    const rows=[[-321,64,49,x(276)],[-255,66,50,x(275)],[-214,74,55,x(280),-5,4],
      [-149,78,62,x(282),-6,3],[-76,81,68,x(276),-8,2],[0,82,69,x(265)],
      [70,78,62,x(257)],[139,79,65,x(247)],[203,79,68,x(226)],
      [239,68,61,x(209)],[277,5,4,x(149)]]
    drape(knitting,c,rows,16)
    drape(knitting,shade,[[-324,65,49,x(276)],[-314,67,51,x(276)]],16)
    drape(knitting,shade,[[-253,67,50,x(275)],[-244,71,54,x(276)]],16)
    thread(knitting,shade,[[x(239),78,64],[x(202),133,61],[x(168),218,65],[x(129),265,44]],4)
    thread(fittings,brass,[[x(194),239,-13],[x(151),283,-15],[x(46),334,-4],[0,343,-2]],10)
  }
  hook(fittings,342)
}

function braid(g,s){
  // Two alternating strands are actually wound together. The smaller
  // thread is visible between the twists, including in the pulled pose.
  for(let j=0;j<2;j++){
    const points=[]
    for(let t=0;t<=50;t++){
      const a=t*.92+j*Math.PI
      points.push([Math.sin(t*.1)*s*12+4*Math.sin(a),-t*6,4*Math.cos(a)])
    }
    thread(g,j?ivory:orchid,points,5,84)
  }
}
export function sorbetKnit(ctx){
  const {root,mat,knit}=ctx
  const body=new Group(),trim=new Group(),pulls=[]
  sweater(body,trim,true)
  drape(body,orchid,[[242,147,75],[263,152,84],[300,152,82],[320,161,82],[334,153,81]])
  drape(body,lime,[[309,155,84],[320,163,86]])
  for(const s of [-1,1]){
    const x=85*s,z=77
    part(trim,pin,berry,x,264,z,21,21,14)
    part(trim,new TorusGeometry(15,4,6,18),brass,x,264,z+9)
    const hanger=group(root,x,264,z+17),cord=new Group(),beads=new Group()
    braid(cord,s)
    const loop=mold(hanger,cord,mat,'Sorbet • braid')
    loop.rotation.x=-.155
    for(const [j,tint] of [brass,lime,sorbet,ivory,orchid,brass].entries())
      part(beads,ball,tint,0,-17*j,0,10+j%3*4,9,10+j%3*4)
    for(let j=-2;j<=2;j++)thread(beads,j%2?ivory:sorbet,[[0,-91,0],[j*4,-109,0],[j*10,-137,2]],5,6)
    part(beads,ball,berry,0,-98,0,15,10,16)
    pulls.push({s,loop,end:mold(hanger,beads,mat,'Sorbet • tassel')})
  }
  stitch(root,body,knit,'Sorbet • alternating stripes',15)
  mold(root,trim,mat,'Sorbet • eyelets')
  return control(ctx,['Pull the sorbet braids','Let the braids slide back'],[[8,0,.18,.11,1150],[12,.17,.19,.1,1340],[17,.41,.23,.1,1500]],.87,(f,phase)=>{
    for(const {s,loop,end} of pulls){
      const angle=s*(.063+.29*f+.044*Math.sin(phase*Math.PI*4)*(1-phase))
      loop.rotation.z=angle
      loop.scale.y=.85+f*.54
      end.position.set(-11*s,-300,0).multiply(loop.scale).applyEuler(loop.rotation)
      end.rotation.z=angle*.57
    }
  },.65)
}

export function heartKnit(ctx){
  const {root,mat,cloth,knit}=ctx
  const body=new Group(),trim=new Group(),panels=[]
  sweater(body,trim,false)
  // A recess of ivory knit, bound in dark blue and finished with beads.
  const panel=heart(),facing=new Group()
  part(body,relief(panel,15,7),indigo,0,-47,95,1.21,1.23,1)
  part(facing,relief(panel,11,4),ivory,0,-47,111,1.079)
  const edge=panel.getSpacedPoints(30).slice(0,-1)
  thread(body,pool,edge.map(p=>[p.x*1.174,p.y*1.174-47,117]),6,40,true)
  for(const [i,p] of edge.entries())part(trim,pip,[sorbet,lime,ivory][i%3],p.x*1.122,p.y*1.122-47,122,5.5)
  stitch(root,facing,knit,'Cobalt • ivory heart',14)
  drape(body,indigo,[[242,138,54],[306,144,63]])
  for(const s of [-1,1]){
    const pivot=group(root,s*137,263,58),collar=new Group()
    const panel=new Shape()
    panel.moveTo(0,52)
    panel.quadraticCurveTo(s*64,-21,s*40,-84)
    panel.quadraticCurveTo(s*30,-129,-s*76,-158)
    panel.quadraticCurveTo(-s*132,-63,-s*130,8)
    panel.lineTo(-s*99,68)
    panel.quadraticCurveTo(-s*32,52,0,52)
    part(collar,relief(panel,28,7),pool,0,0,23)
    thread(collar,ivory,[[s*13,28,46],[s*27,-68,45],[-s*12,-112,47],[-s*76,-142,46]],5)
    for(let j=0;j<4;j++)if(j!==1)part(collar,ball,[sorbet,null,ivory,lime][j],-s*(110-j*6),-j*31,47,11)
    thread(collar,brass,[[-s*114,-26,51],[-s*137,-26,51]],6,4)
    part(collar,pin,brass,-s*117,-26,49,15,15,9)
    part(collar,pin,ivory,-s*117,-26,55,10,10,6)
    stitch(pivot,collar,cloth,'Cobalt • split collar',10)
    panels.push({pivot,s})
  }
  stitch(root,body,cloth,'Cobalt • ribbed sweater',12)
  mold(root,trim,mat,'Cobalt • bead strand')
  return control(ctx,['Unclasp the heart sweater','Close the split collar'],[[15,0,.16,.12,1780],[10,.11,.16,.09,1380]],.73,f=>{
    for(const {pivot,s} of panels){
      pivot.rotation.z=s*.79*f
      pivot.position.x=s*(137+48*f)
      pivot.position.z=90+Math.sin(Math.PI*f)*36
    }
  },.41)
}
