import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {casting} from './casting.mjs'
import {batchMesh,checkMesh} from './batch-mesh.mjs'
import {castContacts} from './cast-contacts.mjs'
import {buildFloor} from '../floor/plan.js'
import {packs} from '../floor/cast-packs.js'
import {approved,batch2,polished,batch3,batch5,gallery,vendors,studyPath} from '../floor/cabinet-casts.js'
import {tour} from '../floor/tour.js'
import {cartEye} from '../floor/shot-framing.js'
import {inspectionTarget,nearestExhibit} from '../floor/inspect.js'
const hook=registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {createAim}=await import('../floor/figure-aim.js')
const {castGeometry}=await import('../floor/drippet.js')
const {finishCast}=await import('../floor/cast-finish.js')
hook.deregister()

const editions=[['pilot',batch2],['revised',polished],['third group',batch3],['gallery',gallery],['fifth group',batch5],['installed',approved]]
const ids=Object.keys({...batch2,...batch3,...gallery,...batch5,...approved})
const {accents,bays,extras,decorate}=buildFloor()
const byModel=Map.groupBy(accents.filter(p=>p.model&&!p.motion),p=>p.model)
const displays=[...bays,...extras]
const aims=editions.map(()=>createAim(extras))
function placement(p){
  return new T.Matrix4().makeRotationY(p.ry).scale(new T.Vector3().setScalar(p.size)).setPosition(p.x,p.y,p.z)
}
function register(model,geometry,doubleSided=false,targets=aims){
  const items=byModel.get(model)
  if(!items?.length)return
  const material=new T.MeshBasicMaterial({side:doubleSided?T.DoubleSide:T.FrontSide})
  const mesh=new T.InstancedMesh(geometry,material,items.length)
  items.forEach((p,i)=>mesh.setMatrixAt(i,placement(p)))
  for(const target of targets)target.register(mesh,model,items)
}

// The incoming GLBs are only read as data. The loader is used exclusively
// for the installed reference packs and competing figures in the aisle.
const originals=new Map(),glassParts=new Map(),fallbacks=new Map()
for(const pack of packs){
  const b=readFileSync(new URL('../scenery/'+pack+'.glb',import.meta.url))
  const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
  for(const mesh of scene.children){
    const {model,baked}=mesh.userData
    if(ids.includes(model)){
      const parts=mesh.userData.glass?glassParts:originals
      assert.ok(baked&&!parts.has(model),model)
      parts.set(model,mesh.geometry)
      // Puzzle Palace's red cage now travels with the fallback figure.
      if(model==='cube_savant')fallbacks.set(model,castGeometry(mesh))
    }else if(baked){
      const g=castGeometry(mesh)
      if(g===null)assert.ok(mesh.userData.glass,mesh.name)
      else register(model,g)
    }
  }
}
// The bubble legs in Lather's separate glass node reach the floor. Measure
// the original body and shell together, including both in the triangle count.
assert.deepEqual([...glassParts.keys()].sort(),[
  'gullet_chemist','hark_ninefold','jelly_ballerina','jelly_diva','jelly_gardener','jellykeep',
  'lather','matron_clutch','orbit_raver','orbitot','rain_belle','tide_reeler','trice_fulgur','yolk'
])
for(const [id,shell] of glassParts){
  const points=[],v=new T.Vector3()
  for(const g of [originals.get(id),shell]){
    const {position}=g.attributes
    for(let i=0;i<(g.index?.count??position.count);i++){
      v.fromBufferAttribute(position,g.index?.getX(i)??i)
      points.push(v.x,v.y,v.z)
    }
  }
  originals.set(id,new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3)))
}

// Match the close-up solids in hall.js and local carton transforms in
// lab/geometry.js. Cull by bounds first, then measure to the actual faces.
const shapes={
  box:new T.BoxGeometry(),rod:new T.CylinderGeometry(.5,.5,1,12),
  bead:new T.SphereGeometry(.5,12,8),bulb:new T.SphereGeometry(.5,8,5),
  spire:new T.CylinderGeometry(.04,.5,1,12),gem:new T.OctahedronGeometry(.5)
}
const parts=[]
function put(type,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
  parts.push({type,center:new T.Vector3(x,y,z),scale:new T.Vector3(w,h,d),rotation:new T.Euler(rx,ry,rz,'YXZ')})
}
decorate({put,box:(...args)=>put('box',...args),ball:(x,y,z,r,c)=>put('bulb',x,y,z,r,r,r,c),label(){}})
for(const b of displays){
  const c=Math.cos(b.ry),s=Math.sin(b.ry)
  for(const p of b.prims)if(['box','pack','card'].includes(p.kind)){
    put('box',b.x+c*p.x+s*p.z,b.y+p.y+p.h/2,b.z-s*p.x+c*p.z,p.w,p.h,p.d||.004,null,p.rx,b.ry+p.ry,p.rz)
  }
}
function clearances(geometry,p){
  const matrix=placement(p),pos=geometry.attributes.position
  const points=Array.from({length:pos.count},(_,i)=>new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(matrix))
  const bounds=new T.Box3().setFromPoints(points)
  assert.ok(Math.abs(bounds.min.y-p.y)<.001,'base offset')
  // The pearl stand faces into the aisle. Check every edition of
  // the shell against the back panel AND the open front. A collision
  // test alone cannot detect an overhang at the unguarded edge.
  if(p.model==='tidebauble'&&p.size>.8){
    const wall=extras.find(e=>e.title===tour.find(t=>t.key==='tide').name)
    const c=Math.cos(wall.ry),s=Math.sin(wall.ry)
    for(const v of points){
      const d=(v.x-wall.x)*s+(v.z-wall.z)*c
      assert.ok(d>.211&&d<1.1,'Tidebauble needs 20 mm at both edges. Found depth '+d)
    }
  }
  const nearby=[],q=new T.Vector3(),range=.1
  for(const {type,center,scale,rotation} of parts){
    if(bounds.distanceToPoint(center)>scale.length()/2+range)continue
    const m=new T.Matrix4().makeRotationFromEuler(rotation).scale(scale).setPosition(center)
    const shape=shapes[type]
    if(!shape.boundingBox)shape.computeBoundingBox()
    const box=shape.boundingBox.clone().applyMatrix4(m)
    const candidates=points.filter(v=>box.distanceToPoint(v)<range)
    if(!candidates.length)continue
    const pos=shape.attributes.position,idx=shape.index?.array,faces=[]
    const point=i=>new T.Vector3().fromBufferAttribute(pos,idx?idx[i]:i).applyMatrix4(m)
    for(let i=0;i<(idx?.length??pos.count);i+=3){
      const face=new T.Triangle(point(i),point(i+1),point(i+2))
      faces.push({face,plane:face.getPlane(new T.Plane())})
    }
    // Every shape here is convex. Negative distance means an embedded
    // vertex, with magnitude equal to the shortest route out of the solid.
    let distance=range
    for(const v of candidates){
      if(box.distanceToPoint(v)>Math.max(0,distance))continue
      let depth=-Infinity,nearest=Infinity
      for(const {face,plane} of faces){
        depth=Math.max(depth,plane.distanceToPoint(v))
        nearest=Math.min(nearest,face.closestPointToPoint(v,q).distanceToSquared(v))
      }
      distance=Math.min(distance,depth<=0?depth:Math.sqrt(nearest))
    }
    if(distance<range)nearby.push({distance,type,center:center.toArray(),height:scale.y,width:scale.x})
  }
  return nearby.sort((a,b)=>a.distance-b.distance)
}

// The portrait revisions deliberately correct several flattened or
// truncated silhouettes. Lock the new proportions and still run the
// physical clearances against every original and replacement below.
const portraitBounds={
  cone_tusker:[.591,.779,1],ranger_gecko:[1,.949,.726],
  thornwail:[1,.927,.546],vitreel:[.578,1,.256]
}
const fifthBounds={
  lather:[.707,1,.375],orbit_raver:[.972,1,.402],scoreblaze:[1,.907,.333],
  roe:[.888,1,.392],tundra_belle:[.997,1,.238]
}
const vendorBounds={
  matron_clutch:[1,.940,.677],dame_pitch:[.925,1,.319],granny_tatter:[.799,1,.489],
  lank:[.878,1,.349],madam_lining:[.932,1,.560],murmur:[.762,1,.820],calla_stare:[.376,1,.352],
  magma_boulder:[.951,1,.913],thermal_brute:[.788,.852,1],flask_imp:[.705,1,.607],
  maw_chest:[1,.969,.745],drip_harpist:[.867,1,.596],prism_titan:[.992,1,.439],
  orbitot:[.848,1,.700],
  porthole_golem:[.896,1,.771],jelly_ballerina:[1,.971,.680],jet_knuckle:[.883,1,.328],
  pipkin_wisp:[.798,1,.552],clown_stack:[.832,1,.223],rain_belle:[.637,1,.442],
  maestro:[.754,1,.273],storm_imp:[.988,1,.282],dome_mech:[1,.841,.436],
  petal_piper:[.699,1,.457],chromadrift:[.757,.779,1],rift_brute:[.967,1,.584],
  jellykeep:[1,.922,.987],tail_twins:[1,.918,.512],
  ring_matron:[.802,1,.411],redline_lurker:[1,.806,.453],viper_diva:[.657,1,.207],
  jelly_gardener:[.563,1,.194],wickerwight:[.760,1,.455],jelly_diva:[.709,1,.480],
  apron_ghoul:[.788,1,.440],
  mercury_juggler:[.733,1,.239],zippermaw:[.726,1,.591],gullet_chemist:[.851,1,.394],
  keg_bruiser:[.897,1,.548],tide_reeler:[1,.959,.671],bubble_wisp:[.777,1,.441],
  cinder_imp:[.941,1,.421],spiral_stitcher:[.896,1,.363],gear_widow:[.740,1,.254],
  tracewalker:[1,.938,.627],shadow_twin:[.299,1,.267],scythe_dancer:[1,.947,.182],
  lantern_jackal:[.793,1,.536],spore_piper:[1,.961,.578],
  horned_hulk:[1,.934,.608],tar_glutton:[1,.932,.747],star_gloom:[.891,1,.498],
  maw_maiden:[.866,1,.801],barbel_sage:[.744,1,.650],grin_sack:[.774,1,.626],
  nightgrin:[.910,1,.508],shalegrin:[.834,1,.855],
  frill_gulper:[1,.977,.942],chitinarch:[.838,1,.854],arc_welder:[1,.956,.646],
  cube_savant:[.445,1,.243],strawhollow:[1,.933,.461],scrapjaw:[.987,1,.987],
  shield_hulk:[1,.756,.938],flesh_cabinet:[.424,1,.400],rope_pudding:[1,.934,.809],
  plank_surveyor:[1,.943,.357],slate_porter:[1,.972,.694],hexblight_totem:[.654,1,.429],
  cap_ronin:[1,.950,.715],kintsuga:[1,.980,.891],rivet_warden:[.757,1,.640],
  ribcage_brute:[1,.620,.914],hivelancer:[1,.658,.894],vertex_bruiser:[1,.694,.428],
  tidebauble:[.782,1,.953],nacrelle:[.764,1,.511],dreamdoor:[.702,1,.605],
  wardenmoss:[.931,1,.638],snickerling:[.891,1,.584],boggleflop:[.925,1,.935],
  slyburrow:[.605,1,.478],nebulurk:[1,.808,.612],gutterwick:[.498,1,.626],
  ricketback:[.673,1,.565],palmseer:[1,.866,.518],voidwell:[.887,1,.591],
  hornwhisper:[.892,1,.56],quillbreach:[.953,1,.807],smoulderjaw:[1,.710,.608],
  keening_slab:[.624,1,.641],kilnmouth:[.934,.849,1],polewrack:[1,.938,.900],
  leechbloom:[.923,1,.382],stitchmirth:[.718,1,.738],strutcrest:[.656,1,.681],
  lurkgrin:[1,.824,.900],smogtusk:[1,.916,.689],rimebellow:[1,.863,.846],
  dispensary_kiosk:[1,.963,.714],hark_ninefold:[1,.752,.658],trice_fulgur:[.700,1,.378],
  bijou_elytra:[.720,1,.405],dame_thornveil:[.845,1,.487],frizz_carder:[.865,1,.576],
  plumb_deepwell:[1,.971,.440],wickwarden_tallow:[.885,1,.583],yolk:[1,.963,.705],
  clover_dell:[.790,1,.545],mimeograph:[.932,1,.414],prism_heddle:[.788,1,.515],
  kindlejaw:[.916,1,.945],knotwright_belay:[1,.970,.292],pledge_link:[.919,1,.561],
  dune_riddle:[.978,1,.539],lord_gullet:[1,.952,.518],murk_peddle:[1,.857,.798],
  tendril_plait:[1,.939,.582],gloamstitch:[.909,1,.313],thunder_yob:[.774,1,.546],
  nova_twinkle:[.692,1,.365],senna_prick:[.960,1,.517],cram_yearn:[1,.820,.608],
  tollmaster:[1,.921,.713],gorm_the_guzzler:[1,.828,.755],lumi_velvet:[.946,1,.280],
  tollmother_gong:[1,.979,.683],whorl_soot:[.832,1,.694],deepvein_kol:[.650,1,.690],
  captain_brine_maw:[.853,1,.526],festival_herald:[.881,1,.422],knuckle_vesper:[1,.892,.575],
  wheelward:[.991,1,.177],lantern_vow:[.838,1,.554],swarmhusk:[.733,1,.892],
  lintel_ajar:[.838,1,.285],tithe_magnate:[.999,1,.594],encore:[.793,1,.310],
  ossuary_vane:[.723,1,.379],hushblade:[1,.954,.605],pell_gutterlight:[.565,1,.429],
  kiki_voltage:[.876,1,.295],tessel_morrow:[.589,1,.281],hollow_dray:[.974,1,.681],
  gildgrin:[.869,1,.665],boss_glower:[.949,1,.681],quillon_hush:[.772,1,.276],
  truffle_dot:[.818,1,.594],nod_corker:[.989,1,.573],cinder_voe:[.818,1,.533],
  brother_null:[.921,1,.542],polisher:[1,.789,.569],silt_mender:[1,.779,.586],
  kaiser_unbroken:[.694,1,.733],mudmaw:[.910,1,.892],maul_granite:[.796,1,.435],
  old_fathom:[.814,1,.674],proof:[.956,1,.474],perfumoan:[.753,1,.645],
  tonguesling:[.784,1,.698],antennarch:[.790,1,.370],hoarfrost_pane:[.957,1,.395],
  dame_clast:[.875,1,.601],hexbloom:[.879,1,.378],longsight:[.899,.650,1],
  kuro_one_stroke:[.739,1,.246],dinner_server:[.709,1,.378],abbess_sere:[.931,1,.596],
  prisma_donna:[.660,1,.452],collarvent:[.945,1,.595],triplicant:[.814,1,.507]
}
// Groundkeep's reef, Dahl's lightning and Isolde's snow used to reach
// into the figures. Check the supporting discs as well as the decoration.
const supports={
  porthole_golem:{size:1.446,gap:.025},
  jet_knuckle:{size:.912,gap:.005},
  frost_puff:{size:1.294,gap:.035},
  cube_savant:{size:.431,gap:.004,type:'box'},
  strawhollow:{size:.532,gap:.009,type:'box'},
  scrapjaw:{size:.504,gap:.013,type:'box'},
  plank_surveyor:{size:.418,gap:.007,type:'box'},
  slate_porter:{size:.43,gap:.005,type:'box'},
  hexblight_totem:{size:.43,gap:.018},
  cap_ronin:{size:.399,gap:.062,type:'box'},
  kintsuga:{size:.494,gap:.05,type:'box'},
  rivet_warden:{size:.535,gap:.003},
  hivelancer:{size:.31,gap:.009},
  vertex_bruiser:{size:.552,gap:.019},
  tidebauble:{size:.874,gap:.02},
  nacrelle:{size:.584,gap:.021},
  dispensary_kiosk:{size:.601,gap:.003},
  hark_ninefold:{size:.602,gap:.004},
  trice_fulgur:{size:.724,gap:.015},
  plumb_deepwell:{size:.75,gap:.005,type:'box'},
  yolk:{size:.22,gap:.003},
  mimeograph:{size:.547,gap:.014},
  tendril_plait:{size:.399,gap:.003,type:'box'}
}
const galleryShelves=[vendors.vendor11,vendors.vendor14,vendors.vendor15,vendors.vendor16,vendors.vendor17,vendors.vendor18,vendors.vendor19,vendors.vendor20,vendors.vendor21]
const sizes=g=>{
  g.computeBoundingBox()
  return g.boundingBox.getSize(new T.Vector3()).toArray()
}
const isLfsPointer=b=>b.subarray(0,40).toString('utf8').startsWith('version https://git-lfs.github.com/spec/')
for(const [i,[name,edition]] of editions.entries()){
  const aim=aims[i],label=name+' '
  const studies=new Map(),missingLfs=new Set()
  for(const id of ids){
    if(!Object.hasOwn(edition,id)){
      register(id,originals.get(id),false,[aim])
      continue
    }
    const path='../'+studyPath(edition[id])
    const rawBytes=readFileSync(new URL(path,import.meta.url))
    if(isLfsPointer(rawBytes)){
      missingLfs.add(id)
      register(id,originals.get(id),false,[aim])
      studies.set(id,{lfsPath:edition[id]})
      continue
    }
    const model=batchMesh(rawBytes,id,
      {emissive:!['ranger_gecko','stripe_grinner','thornwail','mab_milktooth','seam_stalker'].includes(id),
        unlitEmission:id==='patchgrowl'})
    const geometry=new T.BufferGeometry().setIndex(model.indices)
    geometry.setAttribute('position',new T.Float32BufferAttribute(model.pos.flat(),3))
    // Include the unfitted comparison on the same mounts as the new
    // edition, including the tilted board, bubble window and pearl stand.
    const compare=[vendors.local,vendors.vendor10,...galleryShelves].some(files=>Object.hasOwn(files,id))
    const raw=edition===approved&&compare?geometry.clone():null
    if(edition===approved){
      geometry.setAttribute('normal',new T.Float32BufferAttribute(model.normals.flat(),3))
      geometry.setAttribute('uv',new T.Float32BufferAttribute(model.uv.flat(),2))
      finishCast(id,edition[id],geometry,new T.MeshStandardMaterial())
      const vectors=a=>Array.from({length:a.count},(_,i)=>new T.Vector3().fromBufferAttribute(a,i).toArray())
      model.pos=vectors(geometry.attributes.position)
      model.normals=vectors(geometry.attributes.normal)
      const uv=geometry.attributes.uv
      model.uv=Array.from({length:uv.count},(_,i)=>[uv.getX(i),uv.getY(i)])
      model.indices=Array.from(geometry.index.array)
    }
    register(id,geometry,model.doubleSided,[aim])
    studies.set(id,{model,geometry,raw})
  }

  for(const [id,{model,geometry,raw,lfsPath}] of studies)test(label+id+' has a clean self-contained cast that fits its live mounts',t=>{
    assert.ok(!lfsPath,'Git LFS pointer not hydrated for '+id+' ('+lfsPath+')')
    const stats=checkMesh(model)
    const source=originals.get(id)
    const oldTris=(source.index?.count??source.attributes.position.count)/3
    // Vitreel replaces a 540-triangle flat stand-in with seven orbiting
    // shards and an iris. Cap this specific study at its reviewed cost.
    const portrait=edition[id]===gallery[id]
    const vendor=Object.values(vendors).some(files=>edition[id]===files[id])
    if(portrait&&id==='vitreel')assert.ok(stats.triangles<=3016)
    // Rimefang restores the crown of snow and individual ice teeth.
    else if(vendor&&id==='ice_maw')assert.ok(stats.triangles<=3242)
    // Periscout's telescoping brass neck, lenses and restored flag.
    else if(vendor&&id==='goggle_strider')assert.ok(stats.triangles<=2608)
    // Chromadrift gains separate interlocking teeth and swept fins.
    else if(vendor&&id==='chromadrift')assert.ok(stats.triangles<=1940)
    // Paired barrels, a rib cage and the block fighter's original expression.
    else if(vendor&&id==='rivet_warden')assert.ok(stats.triangles<=1792)
    else if(vendor&&id==='ribcage_brute')assert.ok(stats.triangles<=2740)
    else if(vendor&&id==='vertex_bruiser')assert.ok(stats.triangles<=672)
    // Quillbreach has ten extended needles and four retracted turrets.
    else if(vendor&&id==='quillbreach')assert.ok(stats.triangles<=1940)
    // Six small packed toys gain detailed faces, feet or crests.
    else if(vendor&&id==='keening_slab')assert.ok(stats.triangles<=1928)
    else if(vendor&&id==='polewrack')assert.ok(stats.triangles<=2092)
    else if(vendor&&id==='leechbloom')assert.ok(stats.triangles<=2152)
    else if(vendor&&id==='strutcrest')assert.ok(stats.triangles<=2016)
    else if(vendor&&id==='smogtusk')assert.ok(stats.triangles<=1716)
    else if(vendor&&id==='rimebellow')assert.ok(stats.triangles<=1680)
    else assert.ok(stats.triangles<oldTris)
    const size=sizes(geometry),old=sizes(source)
    assert.ok(Math.abs(Math.max(...size)-1)<.001)
    const fifth=edition[id]===batch5[id]
    const adjusted=edition===approved&&({crinkleton:[.838,1,.449],roe:[.888,1,.442]})[id]
    const target=adjusted||(vendor&&vendorBounds[id])||(fifth?fifthBounds[id]:portrait&&portraitBounds[id])
    if(edition===approved&&(fifth||vendor||id==='crinkleton'||id==='ranger_gecko')){
      const {groups,crossings}=castContacts(model)
      assert.deepEqual(crossings,[])
      assert.equal(groups.length,({
        orbit_raver:2,roe:8,tundra_belle:5,lank:2,calla_stare:4,chrome_splat:6,
        mercury_juggler:9,bubble_wisp:4,tide_reeler:10,spore_piper:13,tar_glutton:8,arc_welder:10
      })[id]??1)
    }
    if(target)assert.ok(size.every((n,i)=>Math.abs(n-target[i])<.001),'portrait bounds '+target+' vs '+size)
    else assert.ok(size.every((n,i)=>Math.abs(n-old[i])<.04),'packed size '+old+' vs '+size)
    const center=geometry.boundingBox.getCenter(new T.Vector3())
    assert.ok(Math.hypot(center.x,center.z)<.001)
    t.diagnostic(oldTris+' → '+stats.triangles+' triangles, '+stats.welded+' welded vertices, '+stats.shells+' shells, minimum corner dot '+stats.minDot.toFixed(3))
    const gaps=[]
    for(const p of byModel.get(id)){
      // Check both sides of the comparison. Some characters hover so an
      // empty neighbourhood is legal. Small positive values are plinth gaps.
      const variants=[['study',geometry],['packed',source]]
      if(raw)variants.push(['raw study',raw])
      if(fallbacks.has(id))variants.push(['fallback',fallbacks.get(id)])
      for(const [name,g] of variants){
        const nearby=clearances(g,p)
        if(edition===approved&&id==='barbel_sage'){
          assert.equal(nearby[0]?.type,'box')
          assert.ok(Math.abs(nearby[0].distance)<1e-6,'Elder Nub floats over the seed packet')
        }
        if(edition===approved&&id==='shalegrin'){
          const gem=nearby.find(part=>part.type==='gem')
          assert.ok(gem?.distance>.01,'Shalegrin crowds the dig tray')
        }
        if(raw){
          // Existing shelves in the Gallery ranges have up to
          // 1.5 mm of relief. The new mounts below sit exactly on top.
          const relief=galleryShelves.some(files=>Object.hasOwn(files,id)) ? .0015 : 0
          assert.ok(Math.abs(nearby[0]?.distance)<relief+1e-6,id+' '+name+' floats over its stand')
          if(id==='tidebauble'&&p.size===.497){
            assert.equal(nearby[0].type,'rod')
            assert.ok(Math.abs(nearby[0].distance)<1e-6)
            assert.ok(nearby.slice(1).every(n=>n.distance>.017),'Tidebauble touches a bubble')
          }
          if(id==='hivelancer'||id==='trice_fulgur'){
            const cap=nearby[0]
            assert.equal(cap.type,'rod')
            // Every lowest vertex must be inside the apothem of the
            // twelve-sided top coin, including the rear pair of legs.
            const {position}=g.attributes
            for(let i=0;i<position.count;i++){
              if(position.getY(i)>.0001)continue
              const radius=p.size*Math.hypot(position.getX(i),position.getZ(i))
              assert.ok(radius<cap.width*.5*Math.cos(Math.PI/12),name+' foot off coin')
            }
          }
        }
        if(edition===approved&&p.size===supports[id]?.size){
          assert.equal(nearby[0]?.type,supports[id].type??'rod',id+' missing support')
          assert.ok(Math.abs(nearby[0].distance)<1e-6,id+' floats above support')
          assert.ok(nearby.slice(1).every(n=>n.distance>supports[id].gap),id+' blocked by decoration')
        }
        for(const near of nearby){
          if(near.distance>=-1e-6)continue
          // Hushlurk seats its claws in the dark plinth cap, 1.5 mm on
          // the shelf and 2 mm on stage. Only that cap can touch a claw.
          const [depth,height]=p.size<.8?[.0015,.011]:[.002,.01]
          const plinth=id==='seam_stalker'&&near.type==='rod'&&near.height===height
            &&Math.abs(near.center[1]+near.height/2-p.y-depth)<1e-6
          assert.ok(plinth&&near.distance>=-depth-1e-6,id+' '+name+' at '+p.display+' touches '+JSON.stringify(near))
        }
        if(name==='study'&&nearby.length)gaps.push((nearby[0].distance*1000).toFixed(1))
      }
    }
    t.diagnostic('nearest fixture gaps in mm, within 100 mm — '+gaps.join(', '))
  })

  test(label+'all static study stops permit a direct pickup at walking and cart height',t=>{
    const roster=casting()
    for(const id of Object.keys(edition)){
      if(missingLfs.has(id))continue
      const {sites}=roster.find(r=>r.id===id)
      // Moving riders such as Snorkmaw's lift are scenery. Their copies
      // at the static stop still need to be reachable from both heights.
      const stops=sites.filter(site=>site.pickable)
      assert.ok(stops.length,id)
      for(const {key} of stops){
        const stop=tour.find(v=>v.key===key)
        const shots=[]
        for(const eye of [PLAYER.eyeHeight,cartEye]){
          const visible=(pose,h)=>nearestExhibit(inspectionTarget(displays,pose,eye,true),h)===h
          const view=aim.focus(stop,id,eye,visible)
          assert.ok(view,id+' at '+key+' with eye '+eye)
          assert.ok(Math.abs(view.pitch)<=PLAYER.maxPitch)
          const hit=aim.hit({...stop,...view},eye)
          assert.equal(hit?.model,id)
          assert.equal(hit.miss,0)
          const offset=Math.acos(Math.cos(view.yaw-hit.placement.ry))
          assert.ok(offset<Math.PI/2,'back of '+id+' faces '+key)
          shots.push(eye+' m eye, '+hit.distance.toFixed(2)+' m reach, '+Math.round(offset*180/Math.PI)+'° off axis')
        }
        t.diagnostic(id+' at '+key+' — '+shots.join(' / '))
      }
    }
    assert.equal(missingLfs.size,0,'Git LFS pointers not hydrated: '+[...missingLfs].join(', '))
  })
}
