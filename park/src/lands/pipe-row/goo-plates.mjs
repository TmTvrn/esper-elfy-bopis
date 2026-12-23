// Canvas and image plates of the Goo Sluice, its small sky reflection map, and sluice-local coordinates (L).
import * as T from 'three'
import {colorTexture} from '../../core/textures.mjs'

export const L = (x, y, z) => [x - 34, y, z + 18]
const imgMats = new Map()

export function imgMat(url, side = T.DoubleSide, alphaTest = 0) {
  const k = url + '|' + side + '|' + alphaTest
  if (!imgMats.has(k)) imgMats.set(k, new T.MeshBasicMaterial({map: colorTexture(url), transparent: alphaTest > 0, alphaTest, side}))
  return imgMats.get(k)
}

// A small sky/softbox cube map so glossy black and chrome have something to reflect. Dark, with bright strips,
// so the goo stays black and only the edges and crests flash.
export function sky() {
  const faces = []
  for (let f = 0; f < 6; f++) {
    const c = document.createElement('canvas')
    c.width = c.height = 96
    const a = c.getContext('2d')
    if (f === 2) {
      a.fillStyle = '#b9d6e0'
      a.fillRect(0, 0, 96, 96)
      a.fillStyle = '#ffffff'
      a.fillRect(20, 20, 56, 56)
    } else if (f === 3) {
      a.fillStyle = '#171126'
      a.fillRect(0, 0, 96, 96)
    } else {
      const g = a.createLinearGradient(0, 0, 0, 96)
      g.addColorStop(0, '#5a8aa0')
      g.addColorStop(0.48, '#e9dcc0')
      g.addColorStop(0.52, '#1b2a35')
      g.addColorStop(1, '#0a0f18')
      a.fillStyle = g
      a.fillRect(0, 0, 96, 96)
      a.fillStyle = '#ffffff'
      a.fillRect(10 + ((f * 13) % 40), 14, 16, 44)
      a.fillStyle = '#46e0cf'
      a.fillRect(62, 22, 10, 30)
    }
    faces.push(c)
  }
  const t = new T.CubeTexture(faces)
  t.colorSpace = T.SRGBColorSpace
  t.needsUpdate = true
  return t
}
// ======================================================================================================================
// Products ( #158-176): canvas artwork helpers. Flat plates only; everything is drawn here, nothing is a copied image.
// ======================================================================================================================
export const PI = Math.PI
const FONT2 = '"Arial Rounded MT Bold","Arial Black","Trebuchet MS",Verdana,Arial,sans-serif'
export const SERIF = 'Georgia,"Times New Roman",serif'
const plateMats = new Map()

export function plateMat(key, cw, ch, draw) {
  if (!plateMats.has(key)) {
    const cv = document.createElement('canvas')
    cv.width = cw
    cv.height = ch
    draw(cv.getContext('2d'), cw, ch)
    const t = new T.CanvasTexture(cv)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    plateMats.set(key, new T.MeshBasicMaterial({map: t, transparent: true, alphaTest: 0.04, side: T.DoubleSide}))
  }
  return plateMats.get(key)
}

export function rng(seed) {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

function shade(hex, k) {
  // k in -1..1, lighten or darken a #rrggbb
  const n = parseInt(hex.slice(1), 16),
    c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))))
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('')
}

// A slime drip: round-capped stem and a bead at the end.
export function drip(a, x, y, len, w, col) {
  a.strokeStyle = col
  a.fillStyle = col
  a.lineCap = 'round'
  a.lineWidth = w
  a.beginPath()
  a.moveTo(x, y)
  a.lineTo(x, y + len)
  a.stroke()
  a.beginPath()
  a.arc(x, y + len, w * 0.85, 0, PI * 2)
  a.fill()
}
// #158 logo LOOK (cream drippy capitals with teal lower halves and drips, an orange sun, ripples on black), drawn on a round slip cover.
// The two words are one constant so the name can be swapped back in one line: ['BLACK','LAGOON'] is the original.
export const TIN_WORDS = ['NIGHT', 'SILK']

export function tinLid(a, cw, ch) {
  const R = cw / 2,
    rand = rng(158)
  a.save()
  a.beginPath()
  a.arc(R, R, R, 0, PI * 2)
  a.clip()
  a.fillStyle = '#0b0e13'
  a.fillRect(0, 0, cw, ch)
  for (let i = 0; i < 520; i++) {
    a.fillStyle = `rgba(255,255,255,${0.015 + 0.03 * rand()})`
    a.fillRect(rand() * cw, rand() * ch, 60 + 120 * rand(), 1.5)
  } // brushed metal grain
  // sun on a ripple
  a.fillStyle = '#f4a62a'
  a.beginPath()
  a.arc(R, ch * 0.215, cw * 0.085, PI, PI * 2)
  a.fill()
  a.strokeStyle = '#ff4fa0'
  a.lineWidth = 4
  for (const [w, h] of [[0.15, 0.014], [0.2, 0.02]]) {
    a.beginPath()
    a.ellipse(R, ch * 0.215, cw * w, ch * h, 0, 0, PI * 2)
    a.stroke()
  }
  a.textAlign = 'center'
  a.textBaseline = 'alphabetic'
  a.lineJoin = 'round'
  const rows = [[TIN_WORDS[0], ch * 0.455, cw * 0.22], [TIN_WORDS[1], ch * 0.7, cw * 0.24]]
  for (const [word, base, size] of rows) {
    a.font = `900 ${size}px ${FONT2}`
    let px = size
    const wd = a.measureText(word).width
    if (wd > cw * 0.74) {
      px = (size * cw * 0.74) / wd
      a.font = `900 ${px}px ${FONT2}`
    }
    a.strokeStyle = '#04070a'
    a.lineWidth = px * 0.12
    a.strokeText(word, R, base)
    a.fillStyle = '#f2ecd2'
    a.fillText(word, R, base)
    a.save()
    a.beginPath()
    a.rect(0, base - px * 0.32, cw, px)
    a.clip() // the teal lower third
    const g = a.createLinearGradient(0, base - px * 0.32, 0, base)
    g.addColorStop(0, '#2ec8b8')
    g.addColorStop(1, '#0f8f94')
    a.fillStyle = g
    a.fillText(word, R, base)
    a.restore()
    a.fillStyle = 'rgba(255,170,40,.9)'
    a.fillRect(R - wd * 0.4, base - px * 0.74, px * 0.12, px * 0.045) // an amber glint on the first letter
    // drips off the baseline, with ripples where they land
    const x0 = R - wd / 2,
      n = word.length
    for (let i = 0; i < n; i++) {
      if (rand() < 0.35) continue
      const x = x0 + (wd * (i + 0.3 + 0.4 * rand())) / n,
        len = px * (0.18 + 0.28 * rand())
      drip(a, x, base - px * 0.1, len, px * 0.075, '#1fb9b0')
      a.strokeStyle = 'rgba(120,230,220,.55)'
      a.lineWidth = 2.5
      a.beginPath()
      a.ellipse(x, base - px * 0.1 + len + px * 0.07, px * 0.16, px * 0.04, 0, 0, PI * 2)
      a.stroke()
      a.beginPath()
      a.ellipse(x, base - px * 0.1 + len + px * 0.07, px * 0.26, px * 0.065, 0, 0, PI * 2)
      a.stroke()
    }
  }
  a.strokeStyle = 'rgba(120,230,220,.4)'
  a.lineWidth = 2.5
  for (let i = 0; i < 7; i++) {
    a.beginPath()
    a.ellipse(R + (rand() - 0.5) * cw * 0.5, ch * (0.84 + 0.06 * rand()), cw * (0.03 + 0.04 * rand()), ch * 0.008, 0, 0, PI * 2)
    a.stroke()
  }
  a.restore()
}

// #160 Blue Basin: the printed lower panel of the box (the tilt icon at left, serif lettering at right).
export function basinFront(a, cw, ch) {
  a.fillStyle = '#1d3a6b'
  a.fillRect(0, 0, cw, ch)
  a.strokeStyle = 'rgba(235,235,225,.85)'
  a.lineWidth = 5
  a.lineCap = 'round'
  a.lineJoin = 'round'
  a.save()
  a.translate(cw * 0.13, ch * 0.5)
  a.rotate(-0.3) // the tilt icon: a tipped basin outline
  a.beginPath()
  a.ellipse(0, 0, cw * 0.075, ch * 0.26, 0, 0, PI * 2)
  a.stroke()
  a.beginPath()
  a.moveTo(-cw * 0.045, -ch * 0.12)
  a.lineTo(-cw * 0.045, ch * 0.08)
  a.moveTo(0, -ch * 0.2)
  a.lineTo(0, ch * 0.12)
  a.moveTo(cw * 0.04, -ch * 0.12)
  a.lineTo(cw * 0.04, ch * 0.08)
  a.stroke()
  a.restore()
  a.beginPath()
  a.arc(cw * 0.13, ch * 0.5, cw * 0.1, 0.5, 1.9)
  a.stroke() // rocking arrow
  a.beginPath()
  a.moveTo(cw * 0.13 + cw * 0.1 * Math.cos(1.9), ch * 0.5 + cw * 0.1 * Math.sin(1.9))
  a.lineTo(cw * 0.05, ch * 0.8)
  a.stroke()
  a.fillStyle = '#f4efe0'
  a.textAlign = 'center'
  a.textBaseline = 'middle'
  a.font = `bold ${ch * 0.42}px ${SERIF}`
  a.fillText('BLUE BASIN', cw * 0.62, ch * 0.36, cw * 0.5)
  a.fillStyle = '#e8622c'
  a.save()
  a.translate(cw * 0.62, ch * 0.6)
  a.rotate(PI / 4)
  a.fillRect(-7, -7, 14, 14)
  a.restore()
  a.strokeStyle = 'rgba(235,235,225,.7)'
  a.lineWidth = 3
  a.beginPath()
  a.moveTo(cw * 0.4, ch * 0.6)
  a.lineTo(cw * 0.595, ch * 0.6)
  a.moveTo(cw * 0.645, ch * 0.6)
  a.lineTo(cw * 0.84, ch * 0.6)
  a.stroke()
  a.fillStyle = '#f4efe0'
  a.font = `${ch * 0.2}px ${FONT2}`
  a.fillText('TIDE PUZZLE', cw * 0.62, ch * 0.8, cw * 0.36)
}

export function basinHead(a, cw, ch) {
  a.fillStyle = '#10264a'
  a.fillRect(0, 0, cw, ch)
  a.fillStyle = '#f4efe0'
  a.textAlign = 'center'
  a.textBaseline = 'middle'
  a.font = `bold ${ch * 0.52}px ${SERIF}`
  a.fillText('BLUE BASIN', cw / 2, ch * 0.4, cw * 0.88)
  a.strokeStyle = 'rgba(235,235,225,.7)'
  a.lineWidth = 4
  a.beginPath()
  a.moveTo(cw * 0.2, ch * 0.8)
  a.lineTo(cw * 0.46, ch * 0.8)
  a.moveTo(cw * 0.54, ch * 0.8)
  a.lineTo(cw * 0.8, ch * 0.8)
  a.stroke()
  a.fillStyle = '#e8622c'
  a.save()
  a.translate(cw / 2, ch * 0.8)
  a.rotate(PI / 4)
  a.fillRect(-10, -10, 20, 20)
  a.restore()
  a.fillStyle = '#bcd2ee'
  a.font = `${ch * 0.15}px ${FONT2}`
  a.fillText('POCKET TIDE PUZZLE  ·  TILT TO CARRY THE TOKEN HOME', cw / 2, ch * 0.94, cw * 0.85)
}

// #170 crop: the F badge only, redrawn. A shield in steel and orange, the F cut out of a field of foam beads.
export function fBadge(a, cw, ch) {
  const sh = i => {
    a.beginPath()
    a.moveTo(40 + i, 40 + i)
    a.lineTo(cw - 40 - i, 40 + i)
    a.lineTo(cw - 40 - i, ch * 0.66)
    a.lineTo(cw / 2, ch - 40 - i * 1.4)
    a.lineTo(40 + i, ch * 0.66)
    a.closePath()
  }
  sh(0)
  a.fillStyle = '#d8dde2'
  a.fill()
  sh(14)
  a.fillStyle = '#e5461b'
  a.fill()
  sh(30)
  a.fillStyle = '#14181e'
  a.fill()
  // F built from slanted bars
  const F = () => {
    a.beginPath()
    a.moveTo(cw * 0.26, ch * 0.2)
    a.lineTo(cw * 0.8, ch * 0.2)
    a.lineTo(cw * 0.76, ch * 0.34)
    a.lineTo(cw * 0.45, ch * 0.34)
    a.lineTo(cw * 0.43, ch * 0.44)
    a.lineTo(cw * 0.7, ch * 0.44)
    a.lineTo(cw * 0.66, ch * 0.57)
    a.lineTo(cw * 0.39, ch * 0.57)
    a.lineTo(cw * 0.34, ch * 0.8)
    a.lineTo(cw * 0.2, ch * 0.8)
    a.closePath()
  }
  a.save()
  F()
  a.fillStyle = '#e5461b'
  a.fill()
  a.clip()
  const rand = rng(170)
  a.fillStyle = '#f3ead0'
  for (let i = 0; i < 140; i++) {
    const x = cw * (0.2 + 0.6 * rand()),
      y = ch * (0.2 + 0.3 * rand()),
      r = 9 + 10 * rand()
    a.beginPath()
    a.arc(x, y, r, 0, PI * 2)
    a.fill()
  }
  a.fillStyle = 'rgba(255,255,255,.55)'
  for (let i = 0; i < 40; i++) {
    a.beginPath()
    a.arc(cw * (0.2 + 0.6 * rand()) - 3, ch * (0.2 + 0.3 * rand()) - 3, 3, 0, PI * 2)
    a.fill()
  }
  a.restore()
  F()
  a.strokeStyle = '#05070a'
  a.lineWidth = 7
  a.lineJoin = 'round'
  a.stroke()
}

// #173 Gunkworks logo, refined: nine plain capitals (the old W and K were hard to read), one porthole O, no hazard trefoil.
export function gunkWord(a, cw, ch) {
  const word = 'GUNKWORKS',
    cols = ['#8cf01f', '#8b3fd6', '#ff7a1a', '#2f8cff', '#c6ff2a', '#8cf01f', '#8b3fd6', '#ff7a1a', '#2f8cff'],
    rand = rng(173)
  const cell = cw / 9.4,
    x0 = cw * 0.02,
    base = ch * 0.8,
    px = ch * 0.78
  a.textAlign = 'center'
  a.textBaseline = 'alphabetic'
  a.lineJoin = 'round'
  a.font = `900 ${px}px ${FONT2}`
  // slime drips first, so the letters sit on top
  for (let i = 0; i < 16; i++) {
    drip(a, x0 + cell * (0.2 + 9 * rand()), base - px * 0.2, px * (0.1 + 0.2 * rand()), px * 0.07, ['#8cf01f', '#8b3fd6', '#c6ff2a'][i % 3])
  }
  ;[...word].forEach((c, i) => {
    const cx = x0 + cell * (i + 0.5) + cell * 0.35 * (i >= 5 ? 0.0 : 0)
    if (c === 'O') {
      a.fillStyle = '#05050a'
      a.beginPath()
      a.arc(cx, base - px * 0.36, px * 0.43, 0, PI * 2)
      a.fill()
      a.fillStyle = '#aab3bd'
      a.beginPath()
      a.arc(cx, base - px * 0.36, px * 0.38, 0, PI * 2)
      a.fill()
      a.fillStyle = '#8cf01f'
      a.beginPath()
      a.arc(cx, base - px * 0.36, px * 0.29, 0, PI * 2)
      a.fill()
      a.fillStyle = 'rgba(255,255,255,.5)'
      a.beginPath()
      a.arc(cx - px * 0.1, base - px * 0.46, px * 0.07, 0, PI * 2)
      a.fill()
      a.fillStyle = '#4aa30f'
      for (const [dx, dy, r] of [[0.08, -0.3, 0.05], [-0.12, -0.2, 0.035], [0.12, -0.12, 0.04]]) {
        a.beginPath()
        a.arc(cx + px * dx, base - px * (0.36 - dy * 1.0), px * r, 0, PI * 2)
        a.fill()
      }
      for (let k = 0; k < 8; k++) {
        a.fillStyle = '#6b7480'
        const t = (k * PI) / 4
        a.beginPath()
        a.arc(cx + Math.cos(t) * px * 0.34, base - px * 0.36 + Math.sin(t) * px * 0.34, px * 0.025, 0, PI * 2)
        a.fill()
      }
      return
    }
    const sx = Math.min(1, (cell * 0.9) / a.measureText(c).width) // squeeze wide letters into their cell
    a.save()
    a.translate(cx, base)
    a.scale(sx, 1)
    a.strokeStyle = '#07050d'
    a.lineWidth = px * 0.13
    a.strokeText(c, 0, 0)
    const g = a.createLinearGradient(0, -px * 0.75, 0, 0)
    g.addColorStop(0, shade(cols[i], 0.35))
    g.addColorStop(0.5, cols[i])
    g.addColorStop(1, shade(cols[i], -0.3))
    a.fillStyle = g
    a.fillText(c, 0, 0)
    a.fillStyle = 'rgba(255,255,255,.4)'
    a.fillRect(-cell * 0.3, -px * 0.66, cell * 0.18, px * 0.05)
    a.restore()
    if ('UNR'.includes(c)) {
      a.fillStyle = '#aab3bd'
      a.strokeStyle = '#07050d'
      a.lineWidth = 5 // a pipe clamp at the cap line
      a.fillRect(cx - cell * 0.3, base - px * 0.74, cell * 0.6, px * 0.05)
      a.strokeRect(cx - cell * 0.3, base - px * 0.74, cell * 0.6, px * 0.05)
    }
  })
}

export function gunkStrip(a, cw, ch) {
  a.fillStyle = '#07050d'
  a.beginPath()
  a.roundRect ? a.roundRect(0, 0, cw, ch, ch * 0.2) : a.rect(0, 0, cw, ch)
  a.fill()
  a.fillStyle = '#e8e2cc'
  a.fillRect(ch * 0.1, ch * 0.12, cw - ch * 0.2, ch * 0.76)
  a.fillStyle = '#ffd51a'
  a.beginPath()
  a.moveTo(ch * 0.5, ch * 0.2)
  a.lineTo(ch * 0.85, ch * 0.8)
  a.lineTo(ch * 0.15, ch * 0.8)
  a.closePath()
  a.fill()
  a.fillStyle = '#07050d'
  a.font = `900 ${ch * 0.5}px ${FONT2}`
  a.textAlign = 'center'
  a.textBaseline = 'middle'
  a.fillText('!', ch * 0.5, ch * 0.58)
  a.fillText('EXPERIMENTAL KIT', cw * 0.5, ch * 0.46, cw * 0.56)
  a.fillStyle = '#ff7a1a'
  a.fillRect(cw * 0.8, ch * 0.2, cw * 0.1, ch * 0.6)
  a.fillStyle = '#07050d'
  a.fillText('01', cw * 0.85, ch * 0.5, cw * 0.08)
  for (let i = 0; i < 22; i++) {
    a.fillStyle = i % 2 ? '#07050d' : '#ff7a1a'
    a.fillRect(cw * 0.2 + i * cw * 0.027, ch * 0.7, cw * 0.0135, ch * 0.14)
  }
}

export function gunkHead(a, cw, ch) {
  gunkWord(a, cw, ch * 0.78)
  a.save()
  a.translate(cw * 0.22, ch * 0.78)
  gunkStrip(a, cw * 0.56, ch * 0.2)
  a.restore()
}
