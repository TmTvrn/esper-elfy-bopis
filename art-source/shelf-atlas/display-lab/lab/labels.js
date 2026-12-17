// Canvas atlas for printed labels and signs. Shelf packing; returns UV rects.
export class LabelAtlas {
  constructor(size = 2048) { this.size = size; this.cache = new Map(); this.pages = []; this.newPage() }
  newPage() { const c = document.createElement('canvas'); c.width = c.height = this.size; this.page = { canvas: c, ctx: c.getContext('2d'), x: 0, y: 0, row: 0 }; this.pages.push(this.page) }
  add(p) {
    // Limit the whole label uniformly. Clamping just its height stretches
    // every tall sign and narrows the letters on the overhead map.
    const key = JSON.stringify([p.text,p.w,p.h,p.bg,p.fg,p.bold])
    if (this.cache.has(key)) return this.cache.get(key)
    const ppm = Math.min(340, 105 / p.h, Math.min(900,this.size) / p.w)
    const H = Math.max(14, Math.round(p.h * ppm)), W = Math.max(16, Math.round(p.w * ppm))
    let pg = this.page
    if (pg.x + W > this.size) { pg.x = 0; pg.y += pg.row + 2; pg.row = 0 }
    if (pg.y + H > this.size) { this.newPage(); pg = this.page }
    const { ctx } = pg, x = pg.x, y = pg.y
    ctx.fillStyle = p.bg; ctx.fillRect(x, y, W, H)
    ctx.fillStyle = p.fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    const lines = String(p.text ?? '').split('\n'), lh = H / lines.length
    let fs = Math.floor(lh * 0.72)
    const font = (s) => `${p.bold === false ? '' : '600 '}${s}px system-ui, sans-serif`
    ctx.font = font(fs); const widest = Math.max(...lines.map(l => ctx.measureText(l).width))
    if (widest > W * 0.92) fs = Math.max(6, Math.floor(fs * W * 0.92 / widest))
    ctx.font = font(fs); lines.forEach((l, i) => ctx.fillText(l, x + W / 2, y + lh * (i + 0.5) + 1))
    pg.x += W + 2; pg.row = Math.max(pg.row, H)
    const s = this.size
    const slot = { page: this.pages.length - 1, uv: [(x + 0.5) / s, 1 - (y + H - 0.5) / s, (x + W - 0.5) / s, 1 - (y + 0.5) / s] }
    this.cache.set(key,slot)
    return slot
  }
}
