import * as T from 'three'

/** Makes a function (key,width,height,draw) that gives an unlit material with a picture drawn on a canvas, drawn once for each key.
 *  Keep one of these per file: two files may use the same key for different pictures. */
export function canvasMaterials() {
  const mats = new Map()
  return (key, width, height, draw) => {
    if (!mats.has(key)) {
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      draw(canvas.getContext('2d'), width, height)
      const map = new T.CanvasTexture(canvas)
      map.colorSpace = T.SRGBColorSpace
      map.anisotropy = 4
      mats.set(key, new T.MeshBasicMaterial({map}))
    }
    return mats.get(key)
  }
}
