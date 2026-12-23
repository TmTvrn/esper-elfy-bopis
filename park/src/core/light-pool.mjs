// The soft round patch of light that a lamp throws on a floor or a wall.
import * as T from 'three'
const mats = {}

/** rgb: '255,190,110'. Lay it on a T.CircleGeometry or a plane of radius 1 and scale that. */
export function lightPoolMaterial(rgb) {
  if (mats[rgb]) return mats[rgb]
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const g = canvas.getContext('2d'),
    glow = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  glow.addColorStop(0, `rgba(${rgb},0.8)`)
  glow.addColorStop(0.5, `rgba(${rgb},0.3)`)
  glow.addColorStop(1, `rgba(${rgb},0)`)
  g.fillStyle = glow
  g.fillRect(0, 0, 128, 128)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return (mats[rgb] = new T.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  }))
}
