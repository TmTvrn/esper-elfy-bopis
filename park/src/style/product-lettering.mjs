// Canvas painters for the lettering on product plates and signs: each draws one product name in its own style.
import {cos, sin} from '../core/scene-context.mjs'
import {roundedRectPath} from '../core/canvas.mjs'
import {PI} from '../core/math.mjs'
const FONT = '"Arial Rounded MT Bold","Trebuchet MS",Verdana,Arial,sans-serif'

// a tiny seeded generator so the confetti and fuzz are the same on every build
export function rng(seed) {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

// #43 CHROME FANG: chrome letters with a blue keyline over red slashes.
export function chromeFang(a, cw, ch) {
  a.save()
  a.fillStyle = '#e1241e'
  for (const [x, y, w, h] of [[0.04, 0.22, 0.9, 0.16], [0.1, 0.62, 0.85, 0.16]]) {
    a.beginPath()
    a.moveTo(cw * x, ch * (y + h))
    a.lineTo(cw * (x + w * 0.5), ch * y)
    a.lineTo(cw * (x + w), ch * (y + h * 0.4))
    a.lineTo(cw * (x + w * 0.55), ch * (y + h * 1.5))
    a.closePath()
    a.fill()
  }
  a.restore()
  a.textAlign = 'center'
  a.textBaseline = 'middle'
  a.lineJoin = 'round'
  a.setTransform(1, 0, -0.22, 1, ch * 0.1, 0)
  for (const [txt, y, size] of [['CHROME', 0.34, 0.38], ['FANG', 0.74, 0.42]]) {
    a.font = `900 italic ${ch * size}px Impact,"Arial Black",${FONT}`
    a.strokeStyle = '#1c3bff'
    a.lineWidth = ch * 0.075
    a.strokeText(txt, cw * 0.5, ch * y)
    const g = a.createLinearGradient(0, ch * (y - 0.18), 0, ch * (y + 0.18))
    g.addColorStop(0, '#ffffff')
    g.addColorStop(0.5, '#9aa6bd')
    g.addColorStop(0.55, '#ffffff')
    g.addColorStop(1, '#7a86a0')
    a.fillStyle = g
    a.fillText(txt, cw * 0.5, ch * y)
  }
  a.setTransform(1, 0, 0, 1, 0, 0)
}

// #41 VELVET COMET: crimson and royal-blue script with gold keylines.
export function comet(a, cw, ch) {
  a.textAlign = 'center'
  a.textBaseline = 'middle'
  a.lineJoin = 'round'
  for (const [txt, x, y, col] of [['Velvet', 0.42, 0.32, '#8f1236'], ['Comet', 0.52, 0.72, '#1c2896']]) {
    a.font = `italic 900 ${ch * 0.52}px Georgia,"Times New Roman",serif`
    a.strokeStyle = '#e8b43a'
    a.lineWidth = ch * 0.055
    a.strokeText(txt, cw * x, ch * y)
    a.fillStyle = col
    a.fillText(txt, cw * x, ch * y)
  }
  a.fillStyle = '#e8b43a'
  for (const [x, y, r] of [[0.88, 0.62, 0.05], [0.1, 0.12, 0.03], [0.93, 0.3, 0.025]]) {
    a.beginPath()
    for (let k = 0; k < 8; k++) {
      const rr = k % 2 ? r * ch * 0.3 : r * ch,
        an = (k * PI) / 4
      a.lineTo(cw * x + cos(an) * rr, ch * y + sin(an) * rr)
    }
    a.closePath()
    a.fill()
  }
  a.strokeStyle = '#f06a9a'
  a.lineWidth = ch * 0.03
  a.beginPath()
  a.ellipse(cw * 0.5, ch * 0.55, cw * 0.46, ch * 0.4, -0.15, PI * 0.9, PI * 1.95)
  a.stroke()
}

// #48 VELVET CHAINSAW: fuzzy pink lettering, made of many short strokes.
export function chainsaw(a, cw, ch) {
  const rnd = rng(48)
  a.textAlign = 'center'
  a.textBaseline = 'middle'
  for (const [txt, y, size, font] of [
    ['Velvet', 0.3, 0.5, `italic 900 %px Georgia,serif`],
    ['CHAINSAW', 0.78, 0.3, `900 %px ${FONT}`],
  ]) {
    a.font = font.replace('%', ch * size)
    a.fillStyle = '#b01258'
    a.lineWidth = ch * 0.04
    a.strokeStyle = '#b01258'
    a.lineJoin = 'round'
    a.strokeText(txt, cw * 0.5, ch * y)
    a.fillText(txt, cw * 0.5, ch * y)
    a.fillStyle = '#ff4f9c'
    a.fillText(txt, cw * 0.5, ch * (y - 0.012))
    a.globalCompositeOperation = 'source-atop'
    for (let k = 0; k < 900; k++) {
      a.strokeStyle = ['#ff8fc4', '#ff2f8a', '#ffc2de'][k % 3]
      a.lineWidth = 2.4
      const x = rnd() * cw,
        yy = ch * (y - 0.28) + rnd() * ch * 0.56,
        an = rnd() * 6.3
      a.beginPath()
      a.moveTo(x, yy)
      a.lineTo(x + cos(an) * 10, yy + sin(an) * 10)
      a.stroke()
    }
    a.globalCompositeOperation = 'source-over'
  }
}

// #79 BOHEMIAN BLENDS: wide groovy serif with an iridescent run of violet, rose, orange and gold. Lettering only.
export function bohemian(a, cw, ch) {
  a.fillStyle = '#3a0f2a'
  roundedRectPath(a, 0, 0, cw, ch, ch * 0.12)
  a.fill()
  a.strokeStyle = '#e8b43a'
  a.lineWidth = 5
  roundedRectPath(a, ch * 0.06, ch * 0.06, cw - ch * 0.12, ch - ch * 0.12, ch * 0.08)
  a.stroke()
  a.textAlign = 'center'
  a.textBaseline = 'middle'
  a.lineJoin = 'round'
  for (const [txt, y, size] of [['BOHEMIAN', 0.32, 0.36], ['BLENDS', 0.73, 0.36]]) {
    a.save()
    a.translate(cw / 2, ch * y)
    a.scale(1.18, 1)
    a.font = `900 ${ch * size}px "Palatino Linotype",Georgia,"Times New Roman",serif`
    const w = a.measureText(txt).width
    a.strokeStyle = '#14061a'
    a.lineWidth = ch * 0.07
    a.strokeText(txt, 0, 0)
    const g = a.createLinearGradient(-w / 2, 0, w / 2, 0)
    g.addColorStop(0, '#8a5cf0')
    g.addColorStop(0.3, '#ff6aa8')
    g.addColorStop(0.62, '#ff9a3c')
    g.addColorStop(1, '#ffd23a')
    a.fillStyle = g
    a.fillText(txt, 0, 0)
    a.strokeStyle = 'rgba(255,255,255,.55)'
    a.lineWidth = 3
    a.strokeText(txt, 0, -2)
    a.restore()
  }
}

// #78 SPLIT GRINS: bubble capitals in hot red with a warm highlight, parted to leave room for the mascot.
export function splitGrins(a, cw, ch) {
  a.textBaseline = 'middle'
  a.lineJoin = 'round'
  for (const [txt, x, al] of [['SPLIT', 0.02, 'left'], ['GRINS', 0.98, 'right']]) {
    a.textAlign = al
    let px = ch * 0.62
    a.font = `900 ${px}px ${FONT}`
    const wd = a.measureText(txt).width
    if (wd > cw * 0.36) {
      px *= (cw * 0.36) / wd
      a.font = `900 ${px}px ${FONT}`
    } // keep clear of the mascot
    a.strokeStyle = '#3b0a45'
    a.lineWidth = ch * 0.1
    a.strokeText(txt, cw * x, ch * 0.52)
    const g = a.createLinearGradient(0, ch * 0.15, 0, ch * 0.9)
    g.addColorStop(0, '#ff8a8a')
    g.addColorStop(0.35, '#ff2a63')
    g.addColorStop(1, '#d10f4a')
    a.fillStyle = g
    a.fillText(txt, cw * x, ch * 0.52)
    a.fillStyle = 'rgba(255,201,87,.9)'
    a.save()
    a.beginPath()
    a.rect(0, ch * 0.2, cw, ch * 0.1)
    a.clip()
    a.globalCompositeOperation = 'source-atop'
    a.fillText(txt, cw * x, ch * 0.52)
    a.restore()
  }
}

// #62 MONDOMOLD: each letter a different modelling-compound colour.
export function mondoWord(a, cw, ch) {
  const cols = ['#8b3fc4', '#ff9a3c', '#18b6b0', '#ffd21a', '#ff4a9a', '#2c6fe0', '#ff9a3c', '#ff4a9a', '#ffd21a', '#18b6b0', '#8b3fc4'],
    word = 'Mondomold'
  a.font = `900 ${ch * 0.72}px ${FONT}`
  a.textBaseline = 'middle'
  a.textAlign = 'left'
  a.lineJoin = 'round'
  const w = [...word].map(c => a.measureText(c).width),
    tot = w.reduce((p, q) => p + q, 0),
    k = Math.min(1, (cw * 0.94) / tot)
  a.font = `900 ${ch * 0.72 * k}px ${FONT}`
  let x = (cw - tot * k) / 2
  ;[...word].forEach((c, i) => {
    a.strokeStyle = '#ffffff'
    a.lineWidth = ch * 0.07
    a.strokeText(c, x, ch * 0.52)
    a.fillStyle = cols[i]
    a.fillText(c, x, ch * 0.52)
    x += w[i] * k
  })
}

// #203 BASEMENT UFO: lime bubble script over chunky purple capitals with a silver edge.
export function basementUfo(a, cw, ch) {
  a.textAlign = 'center'
  a.textBaseline = 'middle'
  a.lineJoin = 'round'
  a.font = `italic 900 ${ch * 0.46}px ${FONT}`
  a.strokeStyle = '#0b3a1e'
  a.lineWidth = ch * 0.07
  a.strokeText('Basement', cw / 2, ch * 0.27, cw * 0.92)
  const g = a.createLinearGradient(0, ch * 0.05, 0, ch * 0.5)
  g.addColorStop(0, '#e8ff5a')
  g.addColorStop(1, '#8be020')
  a.fillStyle = g
  a.fillText('Basement', cw / 2, ch * 0.27, cw * 0.92)
  a.font = `900 ${ch * 0.5}px ${FONT}`
  a.strokeStyle = '#d2d9df'
  a.lineWidth = ch * 0.08
  a.strokeText('UFO', cw / 2, ch * 0.74)
  const g2 = a.createLinearGradient(0, ch * 0.5, 0, ch * 0.98)
  g2.addColorStop(0, '#9a5cf0')
  g2.addColorStop(1, '#5a2ab0')
  a.fillStyle = g2
  a.fillText('UFO', cw / 2, ch * 0.74)
}

// #206 blinkcase: bubble "pop" in a rainbow run, and a tall "joy".
export function popWord(a, cw, ch) {
  a.textAlign = 'center'
  a.textBaseline = 'middle'
  a.lineJoin = 'round'
  a.font = `900 ${ch * 0.9}px ${FONT}`
  a.strokeStyle = '#ffffff'
  a.lineWidth = ch * 0.1
  a.strokeText('pop', cw / 2, ch * 0.54)
  const g = a.createLinearGradient(0, 0, cw, 0)
  g.addColorStop(0, '#ff6ac8')
  g.addColorStop(0.4, '#ffd24a')
  g.addColorStop(0.7, '#6ae0ff')
  g.addColorStop(1, '#b78cff')
  a.fillStyle = g
  a.fillText('pop', cw / 2, ch * 0.54)
}

export function joyWord(a, cw, ch) {
  a.save()
  a.translate(cw / 2, ch / 2)
  a.rotate(-Math.PI / 2)
  a.textAlign = 'center'
  a.textBaseline = 'middle'
  a.lineJoin = 'round'
  a.font = `900 ${cw * 0.8}px ${FONT}`
  a.strokeStyle = '#e6e0ff'
  a.lineWidth = cw * 0.07
  a.strokeText('joy', 0, 0)
  const g = a.createLinearGradient(-ch / 2, 0, ch / 2, 0)
  g.addColorStop(0, '#b78cff')
  g.addColorStop(0.5, '#ff8ad6')
  g.addColorStop(1, '#7ad6ff')
  a.fillStyle = g
  a.fillText('joy', 0, 0)
  a.restore()
}

// #207 Bohemian Blends tag: a purple-to-gold spiral on the orange tag (the tag's printed spiral only; the wordmark is #79's plate).
export function bohemianSpiral(a, cw, ch) {
  const g = a.createLinearGradient(0, 0, cw, ch)
  g.addColorStop(0, '#7a3fb8')
  g.addColorStop(1, '#e8c23a')
  a.strokeStyle = g
  a.lineWidth = cw * 0.045
  a.lineCap = 'round'
  a.beginPath()
  for (let t = 0; t <= 6.2 * Math.PI; t += 0.05) {
    const r = cw * 0.03 + t * cw * 0.0145,
      x = cw / 2 + Math.cos(t) * r,
      y = ch / 2 + Math.sin(t) * r
    t ? a.lineTo(x, y) : a.moveTo(x, y)
  }
  a.stroke()
}

// #358 STATIC BLOOM: chrome italic STATIC crossed by a red neon line, lime bubble Bloom, and the comet (coral bead, three lime trails) on a navy patch.
export function staticLogo(a, cw, ch) {
  roundedRectPath(a, 10, 10, cw - 20, ch - 20, 70)
  a.fillStyle = '#0a1030'
  a.fill()
  a.lineWidth = 12
  a.strokeStyle = '#ff2a5a'
  a.stroke()
  a.textAlign = 'center'
  a.textBaseline = 'middle'
  a.lineJoin = 'round'
  a.font = `italic 900 ${ch * 0.3}px ${FONT}`
  const g = a.createLinearGradient(0, ch * 0.2, 0, ch * 0.5)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(0.5, '#aeb6c2')
  g.addColorStop(1, '#e4e8ee')
  a.lineWidth = 14
  a.strokeStyle = '#2a2f4a'
  a.strokeText('STATIC', cw * 0.45, ch * 0.36, cw * 0.78)
  a.fillStyle = g
  a.fillText('STATIC', cw * 0.45, ch * 0.36, cw * 0.78)
  a.fillStyle = '#ff3a4a'
  a.fillRect(cw * 0.06, ch * 0.355, cw * 0.78, 6)
  a.font = `italic 900 ${ch * 0.42}px ${FONT}`
  a.lineWidth = 16
  a.strokeStyle = '#15240a'
  a.strokeText('Bloom', cw * 0.5, ch * 0.72, cw * 0.86)
  a.fillStyle = '#c8ff2a'
  a.fillText('Bloom', cw * 0.5, ch * 0.72, cw * 0.86)
  a.lineCap = 'round'
  a.strokeStyle = '#b8f030'
  a.lineWidth = 9
  for (const [y, l] of [[0.11, 0.2], [0.17, 0.26], [0.23, 0.2]]) {
    a.beginPath()
    a.moveTo(cw * 0.9, ch * 0.15)
    a.quadraticCurveTo(cw * (0.9 - l * 0.5), ch * (y - 0.02), cw * (0.9 - l - 0.12), ch * (y + 0.07))
    a.stroke()
  }
  a.fillStyle = '#ff6a4a'
  a.beginPath()
  a.arc(cw * 0.9, ch * 0.15, ch * 0.055, 0, PI * 2)
  a.fill()
  a.fillStyle = '#ffd0b0'
  a.beginPath()
  a.arc(cw * 0.9 - 5, ch * 0.15 - 6, ch * 0.018, 0, PI * 2)
  a.fill()
}

export function nameWord(str, fg) {
  return (a, cw, ch) => {
    a.font = `900 ${ch * 0.7}px ${FONT}`
    a.fillStyle = fg
    a.textAlign = 'center'
    a.textBaseline = 'middle'
    a.fillText(str, cw / 2, ch * 0.54, cw * 0.94)
  }
}
