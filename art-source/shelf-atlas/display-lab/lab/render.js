// three.js side: merged meshes per bay, streamed photo textures (cropped to the used region, capped size).
import * as THREE from 'three'
import { Buf, addFace, addBox, addBill, lin } from './geometry.js'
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
    const c = new THREE.BufferGeometry(); c.setAttribute('position', g.getAttribute('aCenter')); c.computeBoundingSphere()
    g.boundingSphere = c.boundingSphere; g.boundingSphere.radius += 1.5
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
    this.loadQueue = []; this.loading = 0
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
    const shared = await new THREE.TextureLoader().loadAsync(assetUrl(file).href)
    shared.colorSpace = THREE.SRGBColorSpace
    shared.anisotropy = 4
    for (const r of this.images.values()) {
      const [x,y,w] = tiles.get(r.img)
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
    for (const p0 of bay.prims) {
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
        addFace(labels.get(slot.page), p, p.w, p.h, d, 'front', [1, 1, 1], slot.uv)
        addBox(solid, p, p.w, p.h, d, lin(p.bg || '#f4f0e6'), ['front'])
      } else if (p.kind === 'shadow') {
        addFace(shadow, { ...p, rx: 0, rz: 0 }, p.w, 0.0005, p.d, 'top', [p.strength, p.strength, p.strength])
      }
    }
    this.bays.push({ ...bay, solid, tex, bill, labels, shadow, sides, fronts, sprites })
  }
  // Called once after all bays are added.
  build() {
    const group = this.group = new THREE.Group(); this.scene.add(group)
    const solidMat = new THREE.MeshLambertMaterial({ vertexColors: true })
    const grad = document.createElement('canvas'); grad.width = grad.height = 64
    const g2 = grad.getContext('2d'), rg = g2.createRadialGradient(32, 32, 4, 32, 32, 32)
    rg.addColorStop(0, 'rgba(0,0,0,0.55)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = rg; g2.fillRect(0, 0, 64, 64)
    const shadowMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(grad), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
    shadowMat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor = vec4(0.0, 0.0, 0.0, sampledDiffuseColor.a * vColor.r * 1.8);') }
    shadowMat.vertexColors = true
    const labelMats = this.atlas.pages.map(pg => { const t = new THREE.CanvasTexture(pg.canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshLambertMaterial({ map: t, vertexColors: true }) })
    for (const r of this.images.values()) {
      // Union of used crops, padded: the texture is cut to this region, UVs remapped below.
      const u0 = Math.max(0, Math.min(...r.uvs.map(u => u[0])) - 0.004), v0 = Math.max(0, Math.min(...r.uvs.map(u => u[1])) - 0.004)
      const u1 = Math.min(1, Math.max(...r.uvs.map(u => u[2])) + 0.004), v1 = Math.min(1, Math.max(...r.uvs.map(u => u[3])) + 0.004)
      r.region = [u0, v0, u1, v1]
      const ph = new THREE.Color().setRGB(...r.side)
      r.mat = new THREE.MeshLambertMaterial({ color: ph, vertexColors: true }); r.billMat = billboardMaterial(ph)
      if (r.img.endsWith('.png')) r.mat.alphaTest = 0.45
    }
    const remap = (buf, r) => { const [u0, v0, u1, v1] = r.region; for (let i = 0; i < buf.uv.length; i += 2) { buf.uv[i] = (buf.uv[i] - u0) / (u1 - u0); buf.uv[i + 1] = (buf.uv[i + 1] - v0) / (v1 - v0) } }
    for (const b of this.bays) {
      const bg = b.group = new THREE.Group(); group.add(bg)
      if (b.solid.count) bg.add(new THREE.Mesh(toGeo(b.solid), solidMat))
      if (b.shadow.count) { const m = new THREE.Mesh(toGeo(b.shadow), shadowMat); m.renderOrder = 1; bg.add(m) }
      for (const [page, buf] of b.labels) bg.add(new THREE.Mesh(toGeo(buf), labelMats[page]))
      for (const [img, buf] of b.tex) { const r = this.images.get(img); remap(buf, r); bg.add(new THREE.Mesh(toGeo(buf), r.mat)) }
      for (const [img, buf] of b.bill) { const r = this.images.get(img); remap(buf, r); const m = new THREE.Mesh(toGeo(buf), r.billMat); m.renderOrder = 2; bg.add(m) }
      if (b.sides.count) this.boxes.add(new THREE.Mesh(toGeo(b.sides), solidMat))
      for (const [img, buf] of b.fronts) { const r = this.images.get(img); remap(buf, r); this.boxes.add(new THREE.Mesh(toGeo(buf), r.mat)) }
      for (const [img, buf] of b.sprites) { const r = this.images.get(img); remap(buf, r); this.sprites.add(new THREE.Mesh(toGeo(buf), r.billMat)) }
      b.solid = b.shadow = b.labels = b.tex = b.bill = b.sides = b.fronts = b.sprites = null
    }
  }
  // Stream textures: load images used by bays near the camera (or focused), drop far ones.
  update(camPos, focusId) {
    const near = new Set(), keep = new Set()
    for (const b of this.bays) {
      const dist = Math.hypot(camPos.x - b.x, camPos.z - b.z, b.y == null ? 0 : ((camPos.y || 0) - b.y) * 2.9)
      // Back-to-back floor displays have a solid divider. Spend the memory
      // on the next visible bay instead of loading the hidden face behind it.
      const behind = b.level != null && !b.wrap && (camPos.z-b.z)*Math.cos(b.ry) + (camPos.x-b.x)*Math.sin(b.ry) < -1
      if ((!behind && dist < this.range) || b.id === focusId) near.add(b.id)
      if ((!behind && dist < this.range + (this.maxTex <= 512 ? 1.5 : 6)) || b.id === focusId) keep.add(b.id)
    }
    for (const r of this.images.values()) {
      const want = [...r.bays].some(id => near.has(id))
      if (want && r.state === 'none') { r.state = 'queued'; this.loadQueue.push(r) }
      if (!want && r.state === 'queued') r.state = 'none'
      if (r.state === 'ready' && ![...r.bays].some(id => keep.has(id))) this.unload(r)
    }
    this.loadQueue = this.loadQueue.filter(r => r.state === 'queued')
    this.loadQueue.sort((a, b) => Number(b.bays.has(focusId)) - Number(a.bays.has(focusId)) || this.dist(a, camPos) - this.dist(b, camPos))
    while (this.loading < (this.maxTex <= 512 ? 3 : 6) && this.loadQueue.length) this.load(this.loadQueue.shift())
  }
  dist(r, p) { return Math.min(...[...r.bays].map(id => { const b = this.bays.find(x => x.id === id); return Math.hypot(p.x - b.x, p.z - b.z) })) }
  async load(r) {
    if (r.state !== 'queued') return
    r.state = 'loading'; this.loading++
    try {
      const response = await fetch(assetUrl(r.img))
      if (!response.ok) throw Error('HTTP ' + response.status)
      const blob = await response.blob()
      const full = await createImageBitmap(blob)
      const [u0, v0, u1, v1] = r.region, W = full.width, H = full.height
      const sx = Math.floor(u0 * W), sy = Math.floor((1 - v1) * H), sw = Math.max(1, Math.ceil((u1 - u0) * W)), sh = Math.max(1, Math.ceil((v1 - v0) * H))
      const k = r.img.startsWith('display-lab/prints/') ? 1 : Math.min(1, this.maxTex / Math.max(sw, sh))
      const bmp = await createImageBitmap(full, sx, sy, sw, sh, { resizeWidth: Math.max(1, Math.round(sw * k)), resizeHeight: Math.max(1, Math.round(sh * k)), resizeQuality: 'high', imageOrientation: 'flipY' })
      full.close()
      if (r.state !== 'loading') { bmp.close(); return }
      const t = new THREE.Texture(bmp); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true
      t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true
      r.tex = t; for (const m of [r.mat, r.billMat]) { m.map = t; m.color.set(0xffffff); m.needsUpdate = true }
      r.state = 'ready'
    } catch (e) { console.warn('texture failed', r.img, e); r.state = 'failed' } finally { this.loading--; this.invalidate?.() }
  }
  unload(r) {
    this.restore(r)
    r.tex.image.close?.(); r.tex.dispose(); r.tex = null; r.state = 'none'
  }
  stats() { const v = [...this.images.values()]; return { images: v.length, ready: v.filter(r => r.state === 'ready').length, failed: v.filter(r => r.state === 'failed').map(r => r.img) } }
}
