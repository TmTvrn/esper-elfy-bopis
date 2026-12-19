// three.js side: merged meshes per bay, streamed photo textures (cropped to the used region, capped size).
import * as THREE from 'three'
import { Buf, addFace, addBox, addBill, lin, mergePrints } from './geometry.js'
import { LabelAtlas } from './labels.js'
import { canTurn, assetUrl } from './api.js'

function toGeo(buf) {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(buf.pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(buf.nor, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(buf.col, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(buf.uv, 2))
  if (buf.extra.center) { g.setAttribute('aCenter', new THREE.Float32BufferAttribute(buf.extra.center, 3)); g.setAttribute('aYaw', new THREE.Float32BufferAttribute(buf.extra.yaw, 2)) }
  g.setIndex(buf.idx); g.computeBoundingSphere()
  if (buf.extra.center) { // bounds from the card centers (positions are card-local offsets)
    // Rotation changes only X/Z. A sphere around the whole gondola can
    // cross several floors and make the shelving below it impossible to cull.
    const bounds = g.boundingBox = new THREE.Box3(), v = new THREE.Vector3()
    for (let i=0;i<buf.pos.length;i+=3) {
      const x=buf.extra.center[i], y=buf.extra.center[i+1]+buf.pos[i+1], z=buf.extra.center[i+2]
      const half=Math.abs(buf.pos[i])
      bounds.expandByPoint(v.set(x-half,y,z-half))
      bounds.expandByPoint(v.set(x+half,y,z+half))
    }
    bounds.getBoundingSphere(g.boundingSphere)
  }
  return g
}

function billboardMaterial(placeholder) {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.45 })
  m.color.set(placeholder)
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aCenter;\nattribute vec2 aYaw;')
      .replace('#include <beginnormal_vertex>', `
        vec3 toCam = cameraPosition - aCenter;
        float dYaw = atan(toCam.x, toCam.z) - aYaw.x; dYaw = atan(sin(dYaw), cos(dYaw));
        float yawA = aYaw.x + clamp(dYaw, -aYaw.y, aYaw.y);
        float cA = cos(yawA), sA = sin(yawA);
        vec3 objectNormal = vec3(sA, 0.0, cA);
        #ifdef USE_TANGENT
        vec3 objectTangent = vec3(1.0, 0.0, 0.0);
        #endif`)
      .replace('#include <begin_vertex>', 'vec3 transformed = aCenter + vec3(position.x * cA, position.y, -position.x * sA);')
  }
  return m
}

export class LabScene {
  constructor(renderer, opts = {}) {
    this.renderer = renderer; this.scene = opts.scene ?? new THREE.Scene(); this.maxTex = opts.maxTex || 1024
    this.range = opts.range ?? (this.maxTex <= 512 ? 10.5 : 12)
    this.bays = []; this.images = new Map(); this.atlas = new LabelAtlas()
    this.loadQueue = []; this.loading = 0; this.mergeDistant = true
    this.boxes = new THREE.Group()
    this.sprites = new THREE.Group()
    this.scene.add(this.boxes, this.sprites)
    this.setBillboards(true)
  }
  setBillboards(enabled) {
    this.sprites.visible = enabled
    this.boxes.visible = !enabled
  }
  async distantArt(file, tiles) {
    // Live-only sheets may supply a tiny fourth entry for a free cell.
    // Load only their preview here. Full prints stay on the normal queue.
    const overlays=[...tiles].filter(([key,tile])=>tile[3]&&this.images.has(key))
    const loader=new THREE.ImageLoader()
    const [base,...art]=await Promise.all([
      loader.loadAsync(assetUrl(file).href),
      ...overlays.map(([,tile])=>loader.loadAsync(assetUrl(tile[3]).href).catch(error=>{
        // Losing one live thumbnail must not blank the entire store.
        console.warn('Missing shelf preview',tile[3],error)
        return null
      })),
    ])
    let source=base
    if(art.some(Boolean)){
      source=document.createElement('canvas')
      source.width=base.width
      source.height=base.height
      const ctx=source.getContext('2d')
      ctx.drawImage(base,0,0)
      overlays.forEach(([, [x,y,w]],i)=>{
        if(art[i])ctx.drawImage(art[i],x+1,y+1,w-2,w-2)
      })
    }
    const shared = new THREE.Texture(source)
    shared.needsUpdate=true
    shared.colorSpace = THREE.SRGBColorSpace
    shared.anisotropy = 4
    for(const m of this.miniMaterials) {
      m.map=shared
      m.needsUpdate=true
    }
    this.previewReady = true
    for(const b of this.bays) this.setDetail(b)
    for (const r of this.images.values()) {
      const entry = tiles.get(r.img)
      if (!entry) continue
      const [x,y,w] = entry
      const [u0,v0,u1,v1] = r.region
      // Clones share one GPU source. Only the UV transform varies.
      const tile = r.preview = shared.clone()
      tile.offset.set((x+1+u0*(w-2))/2048, 1-(y+w-1-v0*(w-2))/2048)
      tile.repeat.set((u1-u0)*(w-2)/2048,(v1-v0)*(w-2)/2048)
      if (!r.tex) this.restore(r)
    }
  }
  restore(r) {
    for (const m of [r.mat, r.billMat]) {
      m.map = r.preview || null
      if (r.preview) m.color.set(0xffffff)
      else m.color.setRGB(...r.side)
      m.needsUpdate = true
    }
  }
  // bay: {id, x, z, ry, prims}
  addBay(bay) {
    const solid = new Buf(), tex = new Map(), bill = new Map(), labels = new Map(), shadow = new Buf()
    const sides = new Buf(), fronts = new Map(), sprites = new Map()
    const getImg = (img, uv) => {
      let r = this.images.get(img)
      if (!r) { r = { img, uvs: [], mat: null, billMat: null, tex: null, state: 'none', bays: new Set(), side: lin('#b8b0a2') }; this.images.set(img, r) }
      r.uvs.push(uv); r.bays.add(bay.id); return r
    }
    const c = Math.cos(bay.ry), s = Math.sin(bay.ry)
    const W = (p) => ({ ...p, y: (bay.y || 0) + p.y, x: bay.x + p.x * c + p.z * s, z: bay.z - p.x * s + p.z * c, ry: (p.ry || 0) + bay.ry, rx: p.rx || 0, rz: p.rz || 0 })
    // Keep price strips at the tail of each index buffer. The floor can
    // trim that suffix without a second copy or an extra close-up draw.
    const fine=p=>p.kind==='label'&&p.h<=.115
    const prims=bay.prims.filter(p=>!fine(p)).concat(bay.prims.filter(fine))
    for (const p0 of prims) {
      const p = W(p0)
      if (p.kind === 'box') addBox(solid, p, p.w, p.h, p.d, lin(p.color))
      else if (p.kind === 'pack' || (p.kind === 'card' && !(p.bill > 0))) {
        const d = p.kind === 'card' ? 0.004 : p.d, face = p.face || 'front', side = lin(p.side || '#d8d2c6')
        const r = getImg(p.img, p.uv), turn = canTurn(p), target = turn ? fronts : tex
        if (!target.has(p.img)) target.set(p.img, new Buf())
        const tb = target.get(p.img), art = [face]; if (p.back) art.push(face === 'top' ? 'bottom' : 'back')
        for (const f of art) addFace(tb, p, p.w, p.h, d, f, [1, 1, 1], p.uv)
        addBox(turn ? sides : solid, p, p.w, p.h, d, side, art)
        if (turn) {
          // The card pivots at the printed face, so the front row stays at the shelf lip.
          if (!sprites.has(p.img)) sprites.set(p.img, new Buf())
          addBill(sprites.get(p.img), { ...p, x: p.x + Math.sin(p.ry) * d / 2,
            z: p.z + Math.cos(p.ry) * d / 2, bill: 35 })
        }
        r.side = side
      } else if (p.kind === 'card') {
        getImg(p.img, p.uv); if (!bill.has(p.img)) bill.set(p.img, new Buf())
        addBill(bill.get(p.img), p)
      } else if (p.kind === 'label') {
        const slot = this.atlas.add(p0); if (!labels.has(slot.page)) labels.set(slot.page, new Buf())
        const d = 0.004
        const buf=labels.get(slot.page)
        if(fine(p)){
          buf.distantCount??=buf.idx.length
          solid.distantCount??=solid.idx.length
        }
        addFace(buf, p, p.w, p.h, d, 'front', [1, 1, 1], slot.uv)
        addBox(solid, p, p.w, p.h, d, lin(p.bg || '#f4f0e6'), ['front'])
      } else if (p.kind === 'shadow') {
        addFace(shadow, { ...p, rx: 0, rz: 0 }, p.w, 0.0005, p.d, 'top', [p.strength, p.strength, p.strength])
      }
    }
    this.bays.push({ ...bay, solid, tex, bill, labels, shadow, sides, fronts, sprites })
  }
  // Called once after all bays are added.
  build(tiles) {
    const miniSolid = new THREE.MeshLambertMaterial({vertexColors:true,alphaTest:.45})
    const miniBill = billboardMaterial(0xffffff)
    this.miniMaterials=[miniSolid,miniBill]
    const group = this.group = new THREE.Group(); this.scene.add(group)
    const solidMat = new THREE.MeshLambertMaterial({ vertexColors: true })
    const grad = document.createElement('canvas'); grad.width = grad.height = 64
    const g2 = grad.getContext('2d'), rg = g2.createRadialGradient(32, 32, 4, 32, 32, 32)
    rg.addColorStop(0, 'rgba(0,0,0,0.55)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = rg; g2.fillRect(0, 0, 64, 64)
    const shadowMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(grad), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
    shadowMat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor = vec4(0.0, 0.0, 0.0, sampledDiffuseColor.a * vColor.r * 1.8);') }
    shadowMat.vertexColors = true
    const labelMats = this.atlas.pages.map(pg => { const t = new THREE.CanvasTexture(pg.canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshLambertMaterial({ map: t, vertexColors: true }) })
    const byId = new Map(this.bays.map(b => [b.id, b]))
    for (const r of this.images.values()) {
      r.locations = Array.from(r.bays, id => byId.get(id))
      // Union of used crops, padded: the texture is cut to this region, UVs remapped below.
      const u0 = Math.max(0, Math.min(...r.uvs.map(u => u[0])) - 0.004), v0 = Math.max(0, Math.min(...r.uvs.map(u => u[1])) - 0.004)
      const u1 = Math.min(1, Math.max(...r.uvs.map(u => u[2])) + 0.004), v1 = Math.min(1, Math.max(...r.uvs.map(u => u[3])) + 0.004)
      r.region = [u0, v0, u1, v1]
      r.uvs = null
      const ph = new THREE.Color().setRGB(...r.side)
      r.mat = new THREE.MeshLambertMaterial({ color: ph, vertexColors: true }); r.billMat = billboardMaterial(ph)
      if (r.img.endsWith('.png')) r.mat.alphaTest = 0.45
    }
    const remap = (buf, r) => {
      const [u0, v0, u1, v1] = r.region, du = u1 - u0, dv = v1 - v0
      if (!du || !dv) return
      for (let i = 0; i < buf.uv.length; i += 2) { buf.uv[i] = (buf.uv[i] - u0) / du; buf.uv[i + 1] = (buf.uv[i + 1] - v0) / dv }
    }
    for (const b of this.bays) {
      const bg = b.group = new THREE.Group(); group.add(bg)
      b.detail=[]
      const fixture=(buf,material,count=buf.distantCount)=>{
        const mesh=new THREE.Mesh(toGeo(buf),material)
        bg.add(mesh)
        if(count!=null)b.detail.push({mesh,count})
        return mesh
      }
      if (b.solid.count) fixture(b.solid,solidMat)
      if (b.shadow.count) fixture(b.shadow,shadowMat,0).renderOrder=1
      for (const [page, buf] of b.labels) fixture(buf,labelMats[page])
      // Merge only groups where doing so saves calls. Near geometry keeps
      // the high-resolution sheet for each product. The two modes share
      // all the solid fixtures, labels and packaging sides.
      b.far=[], b.near=[]
      const prints=(parent, buffers, bill=false, order=0)=>{
        const merged=tiles && buffers.size>1
        if(merged){
          const m=new THREE.Mesh(toGeo(mergePrints(buffers,tiles)),bill?miniBill:miniSolid)
          m.visible=false
          m.renderOrder=order
          parent.add(m)
          b.far.push(m)
        }
        for(const [img,buf] of buffers){
          const r=this.images.get(img)
          remap(buf,r)
          const m=new THREE.Mesh(toGeo(buf),bill?r.billMat:r.mat)
          m.renderOrder=order
          parent.add(m)
          if(merged)b.near.push(m)
        }
      }
      prints(bg,b.tex)
      prints(bg,b.bill,true,2)
      const boxes=new THREE.Group(),sprites=new THREE.Group()
      b.nodes=[bg,boxes,sprites]
      if (b.sides.count) boxes.add(new THREE.Mesh(toGeo(b.sides), solidMat))
      prints(boxes,b.fronts)
      prints(sprites,b.sprites,true)
      if(boxes.children.length)this.boxes.add(boxes)
      if(sprites.children.length)this.sprites.add(sprites)
      for(const root of b.nodes)root.traverse(o=>{o.matrixAutoUpdate=false; o.matrixWorldAutoUpdate=false})
      b.solid = b.shadow = b.labels = b.tex = b.bill = b.sides = b.fronts = b.sprites = null
    }
  }
  setDetail(b) {
    if(!b.far.length || !this.previewReady)return
    const detailed = !this.mergeDistant || b.distance == null || b.distance < this.range + 1
    if(b.detailed===detailed)return
    b.detailed=detailed
    for(const m of b.far)m.visible=!detailed
    for(const m of b.near)m.visible=detailed
  }
  get releaseRange() { return this.range + (this.maxTex <= 512 ? 1.5 : 6) }
  // Stream textures: load images used by bays near the camera (or focused), drop far ones.
  update(camPos, focusId) {
    const release = this.releaseRange
    for (const b of this.bays) {
      const dist = Math.hypot(camPos.x - b.x, camPos.z - b.z, b.y == null ? 0 : ((camPos.y || 0) - b.y) * 2.9)
      // Back-to-back floor displays have a solid divider. Spend the memory
      // on the next visible bay instead of loading the hidden face behind it.
      const behind = b.level != null && !b.wrap && (camPos.z-b.z)*Math.cos(b.ry) + (camPos.x-b.x)*Math.sin(b.ry) < -1
      b.distance = b.id === focusId ? -1 : behind ? Infinity : dist
      this.setDetail(b)
    }
    for (const r of this.images.values()) {
      // Compute once per image, including items on several different displays.
      let d = Infinity
      for (const b of r.locations) d = Math.min(d, b.distance)
      r.distance = d
      // A dropped request may retry nearby after a cooldown. 4xx stays failed.
      if (r.state === 'failed' && !r.permanent && (d >= release || r.tries < 3 && performance.now() - r.failedAt >= 5000)) r.state = 'none'
      if (d >= release && r.state === 'none') r.tries = 0
      if (d < this.range && r.state === 'none') { r.state = 'queued'; this.loadQueue.push(r) }
      if (d >= this.range && r.state === 'queued') r.state = 'none'
      if (d >= release && r.state === 'ready') this.unload(r)
      if (d >= release && r.state === 'loading') r.abort?.abort()
    }
    this.loadQueue = this.loadQueue.filter(r => r.state === 'queued')
    this.loadQueue.sort((a,b) => a.distance - b.distance)
    this.fillSlots()
  }
  // Hand a free decoder to the closest queued image immediately. Waiting
  // for the next draw between batches made initial loading depend on FPS.
  fillSlots() {
    while (this.loading < (this.maxTex <= 512 ? 3 : 6) && this.loadQueue.length) this.load(this.loadQueue.shift())
  }
  async load(r) {
    if (r.state !== 'queued') return
    r.state = 'loading'; this.loading++
    const abort = r.abort = new AbortController()
    let full
    try {
      const response = await fetch(assetUrl(r.img), { signal: abort.signal })
      if (response.status >= 400 && response.status < 500) r.permanent = true
      if (!response.ok) throw Error('HTTP ' + response.status)
      const blob = await response.blob()
      full = await createImageBitmap(blob)
      const [u0, v0, u1, v1] = r.region, W = full.width, H = full.height
      const sx = Math.floor(u0 * W), sy = Math.floor((1 - v1) * H), sw = Math.max(1, Math.ceil((u1 - u0) * W)), sh = Math.max(1, Math.ceil((v1 - v0) * H))
      const limit = r.img.startsWith('display-lab/prints/') ? this.maxTex * 2 : this.maxTex
      const k = Math.min(1, limit / Math.max(sw, sh))
      const bmp = await createImageBitmap(full, sx, sy, sw, sh, { resizeWidth: Math.max(1, Math.round(sw * k)), resizeHeight: Math.max(1, Math.round(sh * k)), resizeQuality: 'high', imageOrientation: 'flipY' })
      if (r.state !== 'loading') { bmp.close(); return }
      if (r.distance >= this.releaseRange) { r.state = 'none'; bmp.close(); return }
      const t = new THREE.Texture(bmp); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true
      t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true
      r.tex = t; for (const m of [r.mat, r.billMat]) { m.map = t; m.color.set(0xffffff); m.needsUpdate = true }
      r.state = 'ready'
    } catch (e) {
      if (e?.name === 'AbortError') { r.state = 'none'; return }
      console.warn('texture failed', r.img, e)
      r.state = 'failed'; r.failedAt = performance.now(); r.tries = (r.tries ?? 0) + 1
    } finally {
      if (r.abort === abort) r.abort = null
      full?.close()
      this.loading--
      this.fillSlots()
      this.invalidate?.()
    }
  }
  unload(r) {
    this.restore(r)
    r.tex.image.close?.(); r.tex.dispose(); r.tex = null; r.state = 'none'
  }
  stats() { const v = [...this.images.values()]; return { images: v.length, ready: v.filter(r => r.state === 'ready').length, failed: v.filter(r => r.state === 'failed').map(r => r.img) } }
}
