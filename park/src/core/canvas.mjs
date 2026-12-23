import {tau} from './math.mjs'

// Small strokes for painted panels. `g` is a 2D canvas context.
export function roundedRectPath(g, x, y, w, h, r) {
  g.beginPath()
  g.moveTo(x + r, y)
  g.arcTo(x + w, y, x + w, y + h, r)
  g.arcTo(x + w, y + h, x, y + h, r)
  g.arcTo(x, y + h, x, y, r)
  g.arcTo(x, y, x + w, y, r)
  g.closePath()
}
export const drawText = (g, text, x, y, size, color, align = 'left', weight = '900') => {
  g.fillStyle = color
  g.font = `${weight} ${size}px Inter, Arial, sans-serif`
  g.textAlign = align
  g.textBaseline = 'middle'
  g.fillText(text, x, y)
}
export const drawDisc = (g, x, y, r, color) => {
  g.fillStyle = color
  g.beginPath()
  g.arc(x, y, r, 0, tau)
  g.fill()
}
